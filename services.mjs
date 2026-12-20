import {randomUUID,createHash} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';
import {DynamoDBClient,PutItemCommand,GetItemCommand,DeleteItemCommand} from '@aws-sdk/client-dynamodb';
import {SQSClient,ReceiveMessageCommand,DeleteMessageCommand,ChangeMessageVisibilityCommand} from '@aws-sdk/client-sqs';
import {CloudWatchClient,PutMetricDataCommand} from '@aws-sdk/client-cloudwatch';
import {SignatureV4} from '@smithy/signature-v4';
import {Sha256} from '@aws-crypto/sha256-js';

const hash=value=>createHash('sha256').update(value).digest('hex');
const now=()=>Math.floor(Date.now()/1000);
export function services(env=process.env){
 const {REDBOX_TABLE:TableName,REDBOX_QUEUE:QueueUrl,REDBOX_GATEWAY:url}=env;
 if(!TableName&&!QueueUrl&&!url)return null;
 if(!TableName||!QueueUrl||!url)throw Error('Incomplete Redbox service configuration');
 const region=env.AWS_REGION||'us-east-2';
 const endpoint=new URL(url);
 if(endpoint.protocol!=='https:'||!endpoint.hostname.endsWith('.execute-api.'+region+'.amazonaws.com'))throw Error('Invalid job gateway');
 const db=new DynamoDBClient({region}), queue=new SQSClient({region}), metrics=new CloudWatchClient({region});
 const signer=new SignatureV4({credentials:db.config.credentials,region,service:'execute-api',sha256:Sha256});
 const key=pk=>({TableName,Key:{pk:{S:pk}}});
 async function put(pk,value,expires=now()+3600){
   await db.send(new PutItemCommand({TableName,Item:{pk:{S:pk},data:{S:JSON.stringify(value)},expires:{N:String(expires)}}}));
 }
 async function get(pk){
   const {Item}=await db.send(new GetItemCommand({...key(pk),ConsistentRead:true}));
   return Item&&Number(Item.expires.N)>now()?JSON.parse(Item.data.S):undefined;
 }
 async function dispatch(jobId){
   const signed=await signer.sign({method:'POST',hostname:endpoint.hostname,protocol:'https:',path:'/jobs',
    headers:{host:endpoint.hostname,'content-type':'application/json'},body:JSON.stringify({jobId})});
   const response=await fetch(url+'/jobs',{method:'POST',body:signed.body,headers:signed.headers,signal:AbortSignal.timeout(10000)});
   if(!response.ok)throw Error('Job dispatch failed ('+response.status+')');
 }
 async function metric(name,value=1,Unit='Count'){
   await metrics.send(new PutMetricDataCommand({Namespace:'Redbox/Agent',MetricData:[{MetricName:name,Value:value,Unit}]}));
 }
 async function receive(handle,seconds=15){
   const {Messages=[]}=await queue.send(new ReceiveMessageCommand({QueueUrl,WaitTimeSeconds:seconds,MaxNumberOfMessages:1}));
   for(const {Body,ReceiptHandle} of Messages){
     const ref={QueueUrl,ReceiptHandle};
     const timer=setInterval(()=>queue.send(new ChangeMessageVisibilityCommand({...ref,VisibilityTimeout:120})).catch(()=>console.warn('Queue heartbeat failed')),40000);
     try{
       if(!/^[a-f0-9-]{36}$/.test(Body))throw Error('Invalid job ID');
       await handle(Body);
       await queue.send(new DeleteMessageCommand(ref));
     }finally{clearInterval(timer);}
   }
   return Messages.length;
 }
 return {get,put,dispatch,receive,metric,remove:pk=>db.send(new DeleteItemCommand(key(pk)))};
}

// Single backend instance owns credentials, workspace locks and terminal processes.
export function jobs(cloud,workspace){
 const active=new Map(), deliveries=new Map();
 const monitor=(...args)=>cloud.metric(...args).catch(()=>console.warn('Redbox metric unavailable'));
 const invoke=(session,body,defer=false)=>workspace({body,defer},{locals:{session},json:value=>value});
 async function handle(id){
   const job=deliveries.get(id);
   if(!job){
     const stored=await cloud.get('job#'+id);
     if(stored?.status==='probe'){
       await cloud.metric('WorkerHealthCheck');
       await cloud.put('job#'+id,{status:'acknowledged'},now()+300);
       return;
     }
     if(stored&&['queued','running'].includes(stored.status))throw Error('No live session for job');
     return;
   }
   if(job.processing)throw Error('Already processing');
   job.processing=true;
   const start=Date.now();
   try{
     const {session,meta}=job;
     await cloud.put('job#'+id,{...meta,status:'running'});
     while(job.snapshot.pending&&!job.snapshot.decision){
       if(session.revoked||session.expires<=now())throw Error('Session expired');
       job.snapshot=await invoke(session,{id:meta.workspace,action:job.stop?'stop':'continue',version:job.snapshot.version});
     }
     const status=job.snapshot.decision?'decision':job.stop?'stopped':'complete';
     await cloud.put('job#'+id,{...meta,status,version:job.snapshot.version});
     await monitor(job.stop?'JobsStopped':'JobsCompleted');
   }catch(error){
     job.error=error;
     await monitor('JobsFailed');
     await cloud.put('job#'+id,{...job.meta,status:'failed'});
   }finally{
     active.delete(job.key);
     deliveries.delete(id);
     await monitor('JobDuration',Date.now()-start,'Milliseconds');
   }
 }
 async function route(req,res){
   const session=res.locals.session;
   const {action,id,version}=req.body||{};
   const key=session.owner+'/'+id;
   const current=active.get(key);
   if(current){
     if(current.session!==session)throw Object.assign(Error('Workspace busy in another session'),{statusCode:409});
     if(action==='stop'){
       current.stop=true;
       if(!current.processing){
         // Don't wait behind unrelated tasks for a queued cancellation.
         await handle(current.id);
       }
       while(active.get(key)===current)await sleep(100);
       if(current.error)throw current.error;
       return res.json(current.snapshot);
     }
     if(action==='continue'){
       const snapshot=current.snapshot;
       for(let i=0;i<20&&active.has(key)&&current.snapshot===snapshot;i++)await sleep(100);
       if(current.error)throw current.error;
       return res.json(current.snapshot);
     }
     if(action==='list')return res.json(current.snapshot);
     if(action!=='activity')throw Object.assign(Error('Job in progress'),{statusCode:409});
   }
   if(!['chat','answer','continue'].includes(action))return workspace(req,res);
   const snapshot=await invoke(session,action==='continue'?{id,action:'list'}:req.body,true);
   if(action==='continue'&&(!snapshot.pending||snapshot.version!==version))return res.json(snapshot);
   const meta={owner:session.owner,workspace:id,version:snapshot.version};
   if(!snapshot.pending||snapshot.decision){
     await cloud.put('workspace#'+key,{...meta,status:snapshot.decision?'decision':'idle',decisionId:snapshot.decision?.id});
     return res.json(snapshot);
   }
   if(active.has(key))return res.json(active.get(key).snapshot);
   const jobId=randomUUID();
   const job={id:jobId,key,session,meta,snapshot};
   active.set(key,job);deliveries.set(jobId,job);
   try{
     await cloud.put('job#'+jobId,{...meta,status:'queued'});
     await cloud.put('workspace#'+key,{...meta,jobId});
     await cloud.dispatch(jobId);
   }catch{
     if(!job.processing){
       active.delete(key);deliveries.delete(jobId);
       await cloud.remove('job#'+jobId).catch(()=>{});
       throw Object.assign(Error('Dispatch unavailable. Resume the saved task.'),{statusCode:503});
     }
   }
   return res.json(snapshot);
 }
 async function listen(){
   for(;;){
     try{await cloud.receive(handle);}
     catch{console.warn('Redbox queue receive failed. Retrying.');await sleep(5000);}
   }
 }
 return {handle,route,listen,isPolling:(owner,id)=>active.has(owner+'/'+id)};
}
export const sessionKey=id=>'session#'+hash(id);
