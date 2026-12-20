import {judgeControls} from './judge.mjs';
import {workspace} from './workspace.mjs';
import {services,jobs,sessionKey} from './services.mjs';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = dirname(fileURLToPath(import.meta.url));

const app = express();
const client_id = process.env.GITHUB_CLIENT_ID;
const slug = process.env.GITHUB_APP_SLUG;
const installUrl = slug && /^[a-z0-9-]+$/i.test(slug)
  ? 'https://github.com/apps/'+slug+'/installations/new'
  : 'https://github.com/settings/installations';
const pending = new Map();
const sessions = new Map();
const cloud=services();
const worker=cloud&&jobs(cloud,workspace);
export function startWorker(){if(worker)void worker.listen();}
const controls=judgeControls(app);
const pass=(_req,_res,next)=>next();
app.get('/health',(_req,res)=>res.json({status:'ready',worker:!!worker}));
app.use('/term',express.static('node_modules/@xterm/xterm'));
app.get('/terminal.html',(req,res)=>res.sendFile('terminal.html',{root:serverDir}));
app.use(express.static('dist'));
app.get(['/new-workspace','/workspace'], (req,res)=>res.sendFile('index.html',{root:'dist'}));
app.use('/auth', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if ((req.get('Origin') && req.get('Origin') !== (process.env.REDBOX_ORIGIN || 'http://127.0.0.1:8190')) || req.get('X-Redbox') !== '1') return res.status(403).json({error:'Origin not allowed.'});
  next();
});

async function github(path, fields) {
  const response = await fetch('https://github.com/login/' + path, {
    method: 'POST', headers: { Accept: 'application/json' },
    body: new URLSearchParams({ client_id, ...fields }), signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('GitHub request failed');
  return response.json();
}

async function read(path, token) {
  const response = await fetch('https://api.github.com/' + path, {
    headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) {
    const message = response.status===401 ? 'GitHub authorization expired. Sign in again.'
      : response.status===403 || response.status===429 ? 'Check GitHub permissions or rate limits, then retry.'
      : response.status===404 ? 'Repository or path unavailable. Check app access.' : 'GitHub API request failed.';
    throw Object.assign(new Error(message),{statusCode:response.status});
  }
  return response.json();
}

app.post('/auth/start',express.json({limit:'1kb'}),controls?.invite||pass, async (req,res) => {
  if (!client_id) return res.status(503).json({error:'GitHub sign-in needs a registered Redbox client ID. Demo is available.'});
  const data = await github('device/code', {});
  if (!data.device_code) return res.status(400).json({error:'Check the GitHub client ID and enable Device Flow.'});
  const id = randomUUID();
  const interval = data.interval || 5;
  pending.set(id, { code:data.device_code, interval, next:Date.now()+interval*1000 });
  setTimeout(() => pending.delete(id), data.expires_in * 1000).unref();
  res.json({id, code:data.user_code, interval});
});

app.post('/auth/poll', async (req,res) => {
  const id = req.get('Authorization');
  const flow = pending.get(id);
  if (!flow) return res.status(410).json({error:'Code expired. Please try again.'});
  if (flow.next > Date.now()) return res.json({interval:flow.interval});
  flow.next = Date.now()+15000;
  const result = await github('oauth/access_token', {
    device_code:flow.code, grant_type:'urn:ietf:params:oauth:grant-type:device_code'
  });
  if (['authorization_pending','slow_down'].includes(result.error)) {
    if (result.error === 'slow_down') flow.interval += 5;
    flow.next = Date.now() + flow.interval * 1000;
    return res.json({interval:flow.interval});
  }
  pending.delete(id);
  if (!result.access_token) return res.status(401).json({error:'Authorization declined or expired. Please try again.'});
  const user = await read('user',result.access_token);
  const session = randomUUID();
  const ttl=Math.min(3600,result.expires_in || 3600);
  const expires=Math.floor(Date.now()/1000)+ttl;
  if(cloud)await cloud.put(sessionKey(session),{owner:user.id},expires);
  sessions.set(session, {token:result.access_token, owner:user.id, allowed:new Set(),expires});
  setTimeout(() => sessions.delete(session),ttl*1000).unref();
  res.json({session, login:user.login, name:user.name || user.login, avatar:user.avatar_url, installUrl});
});

async function pages(path,key,token) {
  const first=await read(path+'?per_page=100&page=1',token);
  const items=[...first[key]];
  if(!first[key].length || items.length>=first.total_count) return items;
  if(first[key].length===100 && Number.isFinite(first.total_count)){
    const totalPages=Math.ceil(first.total_count/100);
    for(let start=2;start<=totalPages;start+=4){
      const batch=Array.from({length:Math.min(4,totalPages-start+1)},(_,i)=>read(path+'?per_page=100&page='+(start+i),token));
      const results=await Promise.all(batch);
      for(const data of results) items.push(...data[key]);
    }
    return items;
  }
  for(let page=2;;page++){
    const data=await read(path+'?per_page=100&page='+page,token);
    items.push(...data[key]);
    if(!data[key].length || items.length>=data.total_count) return items;
  }
}

app.use(['/auth/repos','/auth/files','/auth/workspace','/auth/usage'],async(req,res,next)=>{
  res.locals.session=sessions.get(req.get('Authorization'));
  if(!res.locals.session)return res.status(401).json({error:'Session expired. Sign in again.'});
  if(cloud&&(await cloud.get(sessionKey(req.get('Authorization'))))?.owner!==res.locals.session.owner)
    return res.status(401).json({error:'Session expired. Sign in again.'});
  next();
});

app.post('/auth/usage',(req,res)=>{res.json({judge:controls?controls.usage(res.locals.session.owner):null});});
app.post('/auth/workspace',express.json({limit:'1mb'}),(req,res,next)=>{req.isPolling=worker?.isPolling(res.locals.session.owner,req.body?.id);next();},controls?.quota||pass,worker?.route||workspace);
app.post('/auth/repos', async (req,res) => {
  const session=res.locals.session;
  session.allowed.clear();
  const installs=await pages('user/installations','installations',session.token);
  const active=installs.filter(installation=>!installation.suspended_at);
  const groups=await Promise.all(active.map(installation=>pages('user/installations/'+installation.id+'/repositories','repositories',session.token)));
  const found=new Map();
  for(const repos of groups){
    for(const r of repos){
      found.set(r.id,{name:r.full_name,branch:r.default_branch,updated:r.updated_at,
        visibility:r.visibility || (r.private?'private':'public'),archived:r.archived});
    }
  }
  const repos=[...found.values()].sort((a,b)=>b.updated.localeCompare(a.updated));
  session.allowed=new Set(repos.map(r=>r.name));
  res.json({repos});
});

app.post('/auth/files',async(req,res)=>{
  const {repo,path=''}=req.query;
  const {allowed,token}=res.locals.session;
  if(!allowed.has(repo))return res.status(403).json({error:'Refresh GitHub access in New Workspace.'});
  if(typeof path!=='string'||path.split('/').some(part=>part==='.'||part==='..'))
    return res.status(400).json({error:'Invalid file path.'});
  const base='repos/'+repo;
  const suffix=path?'/'+path.split('/').map(encodeURIComponent).join('/'):'';
  let result;
  try {
    result=await read(base+'/contents'+suffix,token);
  } catch(error) {
    if(error.statusCode!==404)throw error;
    if(path)return res.status(404).json({error:'This path is unavailable on the default branch. Return to the parent folder and refresh.'});
    const metadata=await read(base,token);
    const branch=encodeURIComponent(metadata.default_branch);
    try {
      const tree=await read(base+'/git/trees/'+branch,token);
      if(tree.truncated)return res.status(413).json({error:'This directory is too large to display.'});
      return res.json({files:tree.tree.map(entry=>({
        name:entry.path,path:entry.path,type:entry.type==='tree'?'dir':'file'
      }))});
    } catch(treeError) {
      if(treeError.statusCode===409)return res.status(409).json({error:'GitHub reported a conflict. If the repository is empty, add an initial commit and retry.'});
      if([403,404].includes(treeError.statusCode))return res.status(treeError.statusCode).json({
        error:'GitHub lists this repository but cannot read '+metadata.default_branch+'. Check that the branch has a commit and Redbox has Contents read access for this repository.'
      });
      throw treeError;
    }
  }
  if(Array.isArray(result)){
    return res.json({files:result.map(({name,path,type})=>({name,path,type}))});
  }
  if(result.encoding!=='base64'||result.size>200000)
    return res.status(413).json({error:'Preview supports text files up to 200 KB.'});
  const content=Buffer.from(result.content,'base64').toString('utf8');
  if(content.includes('\0'))return res.status(415).json({error:'Binary files cannot be previewed.'});
  res.json({content});
});

app.post('/auth/logout', async(req,res) => {
  const id=req.get('Authorization');
  const session=sessions.get(id);
  if(session)session.revoked=true;
  sessions.delete(id);
  if(session&&cloud)await cloud.remove(sessionKey(id));
  res.json({});
});
app.use((error,req,res,next) => {
  if(error.statusCode)return res.status(error.statusCode).json({error:error.message});
  if(req.path==='/auth/workspace')return res.status(502).json({error:'Workspace service unavailable ('+(error.name||'Error')+'). Check AWS/backend status and retry.'});
  res.status(502).json({error:'Could not reach GitHub. Please retry.'});
});
export default app;


