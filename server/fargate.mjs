import {gzipSync} from 'node:zlib';
import {ECSClient,RunTaskCommand,DescribeTasksCommand,StopTaskCommand} from '@aws-sdk/client-ecs';
import {GetObjectCommand,PutObjectCommand,DeleteObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';

const cluster=process.env.REDBOX_CLUSTER;
export const ready=!!(cluster&&process.env.REDBOX_TASK&&process.env.REDBOX_GROUP&&process.env.REDBOX_BUCKET);
const ecs=new ECSClient({region:'us-east-2',maxAttempts:1});
const worker=String.raw`
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const {INPUT,OUTPUT}=process.env;
delete process.env.INPUT;delete process.env.OUTPUT;
(async()=>{
 let result;
 try{
 const response=await fetch(INPUT);
 if(!response.ok)throw Error('Cannot download snapshot');
 const job=await response.json();
 fs.mkdirSync('/tmp/work');process.chdir('/tmp/work');
 cp.execFileSync('tar',['-xzf','-','--strip-components=1','--no-same-owner'],{input:Buffer.from(job.archive,'base64')});
 for(const c of job.changes){
   const parts=c.path.split('/');
   if(parts.some(p=>!p||p==='.'||p==='..'))throw Error('Invalid path');
   let current='.';
   for(const part of parts){
     current=path.join(current,part);
     if(fs.lstatSync(current,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Symlink blocked');
   }
   fs.mkdirSync(path.dirname(current),{recursive:true});
   if(c.deleted)fs.rmSync(current,{force:true});else fs.writeFileSync(current,c.content);
 }
 if(job.keys){
  function scan(root,fs,ignore){
 const files=new Map();
 function walk(dir){
  for(const entry of fs.readdirSync(root+'/'+dir,{withFileTypes:true})){
   const p=dir+entry.name;
   if(ignore(p))continue;
   if(entry.isDirectory())walk(p+'/');
   else if(entry.isFile()){
    const name=root+'/'+p;
    if(fs.statSync(name).size>200000)continue;
    const bytes=fs.readFileSync(name);
    if(bytes.includes(0)||!Buffer.from(bytes.toString()).equals(bytes))continue;
    files.set(p,bytes.toString());
   }
  }
 }
 walk('');
 return files;
}
  function ignore(p){
 return /(^|\/)(\.git|\.github\/workflows|\.env[^/]*|node_modules|dist|build|coverage|\.next|\.expo|\.venv|venv|__pycache__|\.aws|\.ssh|id_rsa|credentials|.*\.(key|pem|p12|pyc))(\/|$)/i.test(p);
}
  function delta(base,current){
 const edits=[];
 for(const [path,content] of current)if(base.get(path)!==content)edits.push({path,content});
 for(const path of base.keys())if(!current.has(path))edits.push({path,deleted:true,content:''});
 return edits;
}
  const base=scan('.',fs,ignore);
  let edits=[],last=0,rev=0,idle=Date.now(),warning='';
  const shell=cp.spawn('script',['-qefc','stty rows '+job.rows+' cols '+job.cols+'; exec bash --noprofile --norc -i','/dev/null'],{env:{PATH:process.env.PATH,HOME:'/tmp',TERM:'xterm-256color',PS1:'redbox:~$ '}});
  let text='',end=0,ack=0,closed=false,dirty=true;
  const add=s=>{text=(text+s).slice(-48000);end+=s.length;dirty=true};
  for(const stream of [shell.stdout,shell.stderr])stream.setEncoding('utf8').on('data',add);
  shell.on('error',e=>add(e.message));shell.on('close',()=>{closed=true;dirty=true});
  const deadline=Date.now()+job.duration;
  while(true){
   if(Date.now()>deadline||Date.now()-idle>300000)closed=true;
   if(closed||Date.now()-last>1800){
    try{
     const next=delta(base,scan('.',fs,ignore));
     const json=JSON.stringify(next);
     if(next.length>100||Buffer.byteLength(json)>1200000)throw Error();
     if(json!==JSON.stringify(edits)){edits=next;rev++;dirty=true;}
     if(warning){warning='';dirty=true;}
    }catch{warning='Sync incomplete. Check file sizes or generated files.';dirty=true;}
    last=Date.now();
   }
   if(closed)dirty=true;
   if(dirty){
    dirty=false;
    const done=closed;
    const sent=await fetch(OUTPUT,{method:'PUT',body:JSON.stringify({text,end,ack,done,edits,rev,warning})});
    if(!sent.ok)throw Error('Terminal output failed');
    if(done)process.exit(0);
   }
   const r=await fetch(job.keys);
   if(r.ok){
    const keys=await r.json();
    if(keys.stop)closed=true;
    if(keys.end>ack){idle=Date.now();shell.stdin.write(keys.data.slice(ack-keys.end));ack=keys.end;dirty=true;}
   }
   await new Promise(resolve=>setTimeout(resolve,180));
  }
  process.exit(0);
 }
 const run=cp.spawnSync('/bin/sh',['-c',job.command],{timeout:90000,killSignal:'SIGKILL',maxBuffer:128000,encoding:'utf8',env:{PATH:process.env.PATH,HOME:'/tmp',CI:'true'}});
 result={exit:run.status,output:[run.stdout,run.stderr,run.error?.message].filter(Boolean).join('\n').slice(-32000)};
 }catch(e){result={exit:null,output:e.message}}
 const put=await fetch(OUTPUT,{method:'PUT',body:JSON.stringify(result)});
 process.exit(put.ok?0:1);
})()`;
const shells=new Map();
export async function terminal(storage,w,token,key,body,sync){
 const existing=shells.get(key);
 if(body.action==='shellStart'&&!existing){
   const sh={initial:w.changes,version:w.version,rev:0,rows:Math.min(80,Math.max(4,body.rows|0)),cols:Math.min(200,Math.max(20,body.cols|0)),end:0,data:'',seq:0};
   shells.set(key,sh);
   try{await execute(storage,w,token,'bash',sh);}catch(e){shells.delete(key);throw e;}
   sh.timer=setTimeout(()=>closeShell(key,sh).catch(()=>{}),1900000);
   sh.timer.unref();
   return {starting:true};
 }
 if(!existing)return {done:true};
 const sh=existing;
 if(body.action==='shellStop'&&sh.obj){
   await storage.send(new PutObjectCommand({...sh.obj('.keys'),Body:JSON.stringify({end:sh.end,data:sh.data,stop:true})}));
   for(let i=0;i<12;i++){
    await delay(300);
    const final=await terminal(storage,w,token,key,{action:'shellPoll'},sync);
    if(final.done)return final;
   }
   throw Error('Still syncing. Retry disconnect.');
 }
 if(!sh.obj)return {starting:true};
 if(body.input&&typeof body.input==='string'&&body.seq===sh.seq+1){
   if(sh.data.length+body.input.length>32768)throw Error('Input buffer full');
   const data=sh.data+body.input,end=sh.end+body.input.length;
   await storage.send(new PutObjectCommand({...sh.obj('.keys'),Body:JSON.stringify({data,end})}));
   Object.assign(sh,{data,end,seq:body.seq});
 }
 let response;
 try{response=await storage.send(new GetObjectCommand(sh.obj('.out')));}
 catch(e){if(e.name!=='NoSuchKey')throw e;
   if(Date.now()-sh.start>80000){await closeShell(key,sh);throw Error('Cloud shell failed to start');}
   return {starting:true,seq:sh.seq};
 }
 if(response.ContentLength>1600000)throw Error('Output too large');
 const out=JSON.parse(await response.Body.transformToString());
 if(!Number.isInteger(out.end)){await closeShell(key,sh);throw Error(out.output||'Shell stopped');}
 if(out.rev>sh.rev){
   if(sh.version!==w.version)throw Error('Workspace changed elsewhere. Terminal sync blocked.');
   await sync(sh.initial,out.edits);
   sh.version=w.version;sh.rev=out.rev;
 }
 sh.data=sh.data.slice(Math.max(0,out.ack-sh.end+sh.data.length));
 const result={warning:out.warning,rev:sh.rev,seq:sh.seq,end:out.end,output:out.text.slice(Math.max(0,(body.offset||0)-out.end+out.text.length)),done:out.done||Date.now()-sh.start>1860000};
 if(result.done)await closeShell(key,sh);
 return result;
}
async function closeShell(key,sh){
 if(sh.stop)await sh.stop();
 clearTimeout(sh.timer);
 if(shells.get(key)===sh)shells.delete(key);
}
let running=false;
const tarCache=new Map();
async function getArchive(repo,base,token){
 const cacheKey=repo+'@'+base;
 if(tarCache.has(cacheKey))return tarCache.get(cacheKey);
 const archive=await fetch('https://api.github.com/repos/'+repo+'/tarball/'+base,{headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(30000)});
 if(!archive.ok)throw Error('GitHub archive unavailable: '+archive.status);
 const chunks=[];let size=0;
 for await(const chunk of archive.body){size+=chunk.length;if(size>25000000)throw Error('Compressed repository exceeds 25 MB.');chunks.push(chunk);}
 const base64=Buffer.concat(chunks).toString('base64');
 if(tarCache.size>=4)tarCache.delete(tarCache.keys().next().value);
 tarCache.set(cacheKey,base64);
 return base64;
}
export async function execute(storage,w,token,command,sh){
 if(!ready||!storage)throw Error('Fargate is not configured.');
 if(running&&!sh)throw Error('A cloud task is already running.');
 if(typeof command!=='string'||!command.trim()||command.length>1500)throw Error('Enter a shorter command.');
 if(!sh)running=true;
 const prefix='jobs/'+randomUUID();
 const obj=s=>({Bucket:process.env.REDBOX_BUCKET,Key:prefix+s});
 let task;
 try{
 const keys=sh?await getSignedUrl(storage,new GetObjectCommand(obj('.keys')),{expiresIn:sh?2000:480}):undefined;
 const archiveBase64=await getArchive(w.repo,w.base,token);
 await storage.send(new PutObjectCommand({...obj('.in'),Body:JSON.stringify({archive:archiveBase64,changes:w.changes,command,keys,duration:process.env.REDBOX_TERMINAL_TASK?1770000:165000,rows:sh?.rows,cols:sh?.cols})}));
 const input=await getSignedUrl(storage,new GetObjectCommand(obj('.in')),{expiresIn:sh?2000:480});
 const output=await getSignedUrl(storage,new PutObjectCommand(obj('.out')),{expiresIn:sh?2000:480});
 const start=await ecs.send(new RunTaskCommand({cluster,taskDefinition:(sh&&process.env.REDBOX_TERMINAL_TASK)||process.env.REDBOX_TASK,launchType:'FARGATE',count:1,clientToken:randomUUID(),
 networkConfiguration:{awsvpcConfiguration:{assignPublicIp:'ENABLED',securityGroups:[process.env.REDBOX_GROUP],subnets:['subnet-0d42eda0526068a35','subnet-00d20eec076458af0','subnet-0c9d729f55cff4c72']}},
 overrides:{containerOverrides:[{name:'worker',command:["eval(require('zlib').gunzipSync(Buffer.from('"+gzipSync(worker).toString('base64')+"','base64')).toString())"],environment:[{name:'INPUT',value:input},{name:'OUTPUT',value:output}]}]}}));
 task=start.tasks?.[0]?.taskArn;
 if(!task)throw Error(start.failures?.[0]?.reason||'Fargate task failed to start');
 if(sh){
   sh.start=Date.now();sh.obj=obj;
   sh.stop=async()=>{
    await ecs.send(new StopTaskCommand({cluster,task}));
    await Promise.allSettled(['.in','.out','.keys'].map(s=>storage.send(new DeleteObjectCommand(obj(s)))));
   };
   return;
 }
 for(let i=0;i<75;i++){
   await delay(i<4?1500:i<12?2500:4000);
   const status=(await ecs.send(new DescribeTasksCommand({cluster,tasks:[task]}))).tasks?.[0];
   if(status?.lastStatus!=='STOPPED')continue;
   task=null;
   if(status.containers[0].exitCode!==0)throw Error(status.stoppedReason||'Worker failed');
   const response=await storage.send(new GetObjectCommand(obj('.out')));
   if(response.ContentLength>250000)throw Error('Output too large');
   return JSON.parse(await response.Body.transformToString());
 }
 throw Error('Task timed out');
 }finally{
 if(!sh?.stop){
 if(task)await ecs.send(new StopTaskCommand({cluster,task})).catch(()=>{});
 await Promise.allSettled(['.in','.out'].map(s=>storage.send(new DeleteObjectCommand(obj(s)))));
 if(!sh)running=false;
 }
 }
}


