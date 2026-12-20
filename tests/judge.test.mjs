import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {judgeControls} from '../server/judge.mjs';

test('judge controls verify invite codes, expiry and per-user quotas',()=>{
  const middlewares=[];
  const app={use:(path,fn)=>middlewares.push({path,fn})};
  const code='ABCD2345EFGH6789';
  const hash=createHash('sha256').update(code).digest('hex');
  const controls=judgeControls(app,{REDBOX_INVITE_HASH:hash,REDBOX_EXPIRES:String(Date.now()+60000)});
  assert.equal(middlewares.length,1);

  const res=()=>({code:200,body:null,status(c){this.code=c;return this;},json(b){this.body=b;return this;}});
  let passed=false;
  const r1=res();
  controls.invite({get:()=>'1.2.3.4',ip:'1.2.3.4',body:{invite:'abcd-2345-efgh-6789'}},r1,()=>{passed=true;});
  assert.equal(passed,true);

  passed=false;
  const r2=res();
  controls.invite({get:()=>'1.2.3.4',ip:'1.2.3.4',body:{invite:'WRONG'}},r2,()=>{passed=true;});
  assert.equal(passed,false);
  assert.equal(r2.code,403);

  for(let i=0;i<20;i++){
    let ok=false;
    controls.quota({body:{action:'chat'},isPolling:false},Object.assign(res(),{locals:{session:{owner:77}}}),()=>{ok=true;});
    assert.equal(ok,true);
  }
  let over=true;
  const rq=res();
  controls.quota({body:{action:'chat'},isPolling:false},Object.assign(rq,{locals:{session:{owner:77}}}),()=>{over=false;});
  assert.equal(rq.code,429);

  let pollOk=false;
  controls.quota({body:{action:'continue'},isPolling:true},Object.assign(res(),{locals:{session:{owner:77}}}),()=>{pollOk=true;});
  assert.equal(pollOk,true);

  const u77=controls.usage(77);
  assert.equal(u77.agent.used,20);
  assert.equal(u77.agent.remaining,0);
  assert.equal(u77.compute.used,0);
  assert.equal(u77.compute.remaining,4);
  const u88=controls.usage(88);
  assert.equal(u88.agent.used,0);
  assert.equal(u88.agent.limit,20);
});
