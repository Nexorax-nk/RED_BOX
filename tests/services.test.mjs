import test from 'node:test';
import assert from 'node:assert/strict';
import {jobs,services,sessionKey} from '../server/services.mjs';
function rig(){
 const records=new Map(),sent=[],steps=[];
 const cloud={get:async k=>records.get(k),put:async(k,v)=>records.set(k,v),
   remove:async k=>records.delete(k),dispatch:async id=>sent.push(id),metric:async()=>{}};
 const session={owner:4,expires:Date.now()/1000+60,token:'fixture-secret'};
 const worker=jobs(cloud,async({body},res)=>{
   steps.push(body.action);
   return res.json({pending:body.action==='chat',version:steps.length});
 });
 const run=(action,s=session)=>worker.route({body:{action,id:'workspace',task:'private prompt'}},{locals:{session:s},json:x=>x});
 return {worker,run,steps,session,records,sent,cloud};
}
test('cloud configuration is opt-in and rejects missing settings',()=>{
 assert.equal(services({}),null);
 assert.throws(()=>services({REDBOX_QUEUE:'x'}));
 assert.notEqual(sessionKey('abc'),'session#abc');
});
test('one delivery advances once and job metadata excludes private inputs',async()=>{
 const {run,steps,sent,session,worker,records}=rig();
 await run('chat');
 await assert.rejects(run('list',{...session}),/another session/);
 await worker.handle(sent[0]);
 await worker.handle(sent[0]);
 assert.deepEqual(steps,['chat','continue']);
 assert.doesNotMatch(JSON.stringify([...records]),/fixture-secret|private prompt/);
});
test('queued stop and logout prevent execution',async()=>{
 for(const action of ['stop','logout']){
   const {run,steps,sent,session,worker,records}=rig();
   await run('chat');
   if(action==='stop')await run('stop');else session.revoked=true;
   await worker.handle(sent[0]);
   assert.equal(steps.includes('continue'),false);
   assert.equal(records.get('job#'+sent[0]).status,action==='stop'?'stopped':'failed');
 }
});
test('gateway failure releases workspace for explicit resume',async()=>{
 const {run,cloud}=rig();
 cloud.dispatch=async()=>{throw Error('timeout')};
 await assert.rejects(run('chat'),/Resume/);
 assert.equal((await run('list')).pending,false);
});
