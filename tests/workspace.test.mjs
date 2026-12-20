import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('snapshot edits are isolated and publication uses only a new draft branch',async t=>{
  const cwd=process.cwd();
  const dir=await mkdtemp(join(tmpdir(),'redbox-'));
  process.chdir(dir);
  t.after(async()=>{process.chdir(cwd);await rm(dir,{recursive:true,force:true});});
  delete process.env.REDBOX_BUCKET;
  process.env.REDBOX_MODEL='openai.fixture';
  process.env.AWS_BEARER_TOKEN_BEDROCK='test';
  process.env.AWS_ACCESS_KEY_ID='fixture';
  process.env.AWS_SECRET_ACCESS_KEY='fixture';
  const {workspace}=await import('../server/workspace.mjs');
  const writes=[];
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url.includes('/chat/completions'))return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({action:'search',query:'test'})}}]});
    if(url.includes('bedrock-mantle.'))return Response.json({status:'completed',output:[{type:'message',content:[{text:JSON.stringify({content:'edited',summary:'updated'})}]}]});
    const path=new URL(url).pathname.slice('/repos/user/project'.length);
    if(opts.body)writes.push(JSON.parse(opts.body));
    const routes={'':{default_branch:'main'},'/commits/main':{sha:'base',commit:{tree:{sha:'root'}}},'/git/trees/newtree':{sha:'newtree',tree:[{type:'blob',mode:'100644',path:'a.txt',sha:'edited',size:6}]},'/git/blobs/edited':{content:'ZWRpdGVk'},'/git/trees/root':{sha:'root',tree:[{type:'blob',mode:'100644',path:'a.txt',sha:'file',size:3}]},'/git/blobs/file':{content:'b2xk'},'/git/trees':{sha:'newtree'},'/git/commits':{sha:'newcommit'+writes.length},'/git/refs':{},'/pulls':opts.body?{html_url:'https://github.com/user/project/pull/1'}:[]};
    assert.ok(path in routes,path);
    return Response.json(routes[path]);
  });
  const repo='user/project';
  async function run(body,owner=1){
    return workspace({body},{locals:{session:{owner,token:'fixture',allowed:new Set([repo])}},json:data=>data});
  }
  const {id}=await run({action:'create',repo});
  await assert.rejects(run({action:'list',id},2),/unavailable/);
  await assert.rejects(run({action:'read',id,path:'../file'}),/Invalid/);
  await run({action:'edit',id,path:'new.txt',content:'new',version:0});
  await run({action:'agent',id,path:'a.txt',task:'edit',version:1});
  assert.match((await run({id,action:'review'})).diff,/\+edited/);
  assert.equal(writes.length,0);
  await assert.rejects(run({action:'publish',id,version:1,title:'Stale'}),/changed/);
  const pushed=await run({action:'chat',id,version:2,task:'create a branch and push it'});
  assert.ok(pushed.pushed);
  assert.equal(writes.length,3);
  assert.equal(pushed.pr,undefined);
  const published=await run({action:'chat',id,version:2,task:'create a pull request'});
  assert.match(published.pr,/pull\/1$/);
  assert.equal(writes[0].base_tree,'root');
  assert.equal(writes[0].tree.length,2);
  assert.match(writes[2].ref,/^refs\/heads\/redbox\//);
  assert.equal(writes.at(-1).draft,true);
  assert.equal(writes.at(-1).base,'main');
  const next=await run({action:'edit',id,version:published.version,path:'a.txt',content:'second edit'});
  assert.equal(next.pr,undefined);
  assert.match((await run({action:'review',id})).diff,/-edited/);
  const second=await run({action:'chat',id,version:next.version,task:'push to github'});
  assert.notEqual(second.pushed,pushed.pushed);
  assert.equal(writes.at(-2).parents[0],'newcommit2');
  const count=writes.length;
  await run({action:'chat',id,version:second.version,task:'yeah push it'});
  assert.equal(writes.length,count);
  const project=await run({action:'create',repo});
  const paused=await run({action:'chat',id:project.id,version:0,task:'Inspect the project'});
  assert.equal(paused.activeTask,'Inspect the project');
  let stopped=paused;
  for(let attempt=0;attempt<5;attempt++){
    assert.equal(stopped.pending,true);
    stopped=await run({action:'continue',id:project.id,version:stopped.version});
  }
  assert.equal(stopped.pending,false);
  assert.match(stopped.history.at(-1),/two retries/);
  assert.equal(writes.length,count);
  assert.equal(stopped.history[0],paused.activeTask);
  const question=await run({id:project.id,version:stopped.version,action:'chat',task:'Add authentication to my dashboard'});
  assert.equal(question.decision.kind,'auth');
  const wait=await run({id:project.id,action:'continue',version:question.version});
  assert.equal(wait.decision.id,question.decision.id);
  const answer={action:'answer',id:project.id,version:question.version,decisionId:question.decision.id,choice:'Google OAuth'};
  const result=await run(answer);
  assert.equal(result.decision,undefined);
  assert.equal(result.pending,true);
  await assert.rejects(run(answer),/changed/);
  const dashboard=await run({action:'dashboard'});
  assert.equal(dashboard.projects.find(p=>p.id===project.id).call.answer,'Google OAuth');
});



