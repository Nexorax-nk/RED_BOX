import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,infer,intent,rank,routeModels} from '../server/coding.mjs';
test('task complexity, failed checks and long investigations escalate to 120B',()=>{
 const models=['openai.gpt-oss-20b','openai.gpt-oss-120b'];
 const goal='Fix the README typo';
 assert.equal(routeModels({goal},models)[0],models[0]);
 for(const job of [{goal:'Refactor authentication across modules'},{goal,runs:1},{goal,steps:4}]){
  assert.deepEqual(routeModels(job,models),[models[1],models[0]]);
 }
});
test('explicit publication and repository coverage',()=>{
 assert.equal(intent('create a branch and push it').mode,'push');
 assert.equal(intent('fix math and create a PR').mode,'pr');
 assert.equal(intent('do not push and create a PR').mode,'edit');
 assert.equal(rank([...Array(1500).fill('a'),'src/math.js'],'math')[0],'src/math.js');
});
test('daily throttling falls through to another model',async()=>{
 const result=await infer(['a','b'],'',async model=>{if(model==='a')throw Error('Bedrock 429 tokens per day');return JSON.stringify({action:'done',summary:'ok'})});
 assert.equal(result.model,'b');
 assert.deepEqual(routeModels({goal:'simple'},['a','b']),['b']);
});
test('failure blocks completion until a new edit passes',async()=>{
 let source='a-b';
 const j={goal:'fix',mode:'pr',notes:[],files:{},runs:0};
 const step=s=>advance(j,['math.js'],async()=>source,async b=>{source=b.get('math.js')},async()=>({exit:source==='a+b'?0:1,output:'incorrect sum'}),[],async()=>({step:s}));
 await step({action:'done',summary:'done'});
 assert.ok(!j.done);
 await step({action:'read',paths:['math.js']});
 await step({action:'edit',changes:[{path:'math.js',find:'a-b',replace:'a+b'}]});
 await step({action:'done',summary:'fixed'});
 assert.ok(j.done);
 assert.equal(j.runs,2);
});
test('recovers a wrapped reply and switches models on prose',async()=>{
 const result=await infer(['one','two'],'',async m=>m==='one'?'We need to read':'Here is the action {"action":"read","paths":["add.py"]}');
 assert.equal(result.model,'two');
 assert.deepEqual(result.step.paths,['add.py']);
});

import {decisionFor} from '../server/decisions.mjs';
test('auth decisions use the user request, not unrelated repository names',()=>{
 const paths=['public/google.svg','src/email.ts','src/auth/index.ts'];
 assert.equal(decisionFor('Implement the authentication for thai website',paths)?.kind,'auth');
 assert.equal(decisionFor('Implement Google OAuth login',paths),undefined);
 assert.equal(decisionFor('Add sign up',paths)?.kind,'auth');
});
test('retry escalates and reading another chunk is progress',async()=>{
 const job={goal:'inspect',steps:1,files:{},notes:[],recoveries:1};
 assert.equal(routeModels(job,['small','openai.gpt-oss-120b'])[0],'openai.gpt-oss-120b');
 const read=start=>advance(job,['x.js'],async()=>'abc',null,null,['small'],async()=>({model:'small',step:{action:'read',paths:['x.js'],start}}));
 assert.notEqual(await read(0),await read(1));
});
test('extracts valid action JSON when prose contains braces and supports grep & CRLF edits',async()=>{
 const res=await infer(['m'],'',async()=>'Thinking { some: prose }\n```json\n{"action":"grep","query":"verifyAuth"}\n```');
 assert.equal(res.step.action,'grep');
 assert.equal(res.step.query,'verifyAuth');
 let code='export function login() {\r\n  return false;\r\n}\r\n';
 const job={goal:'Update auth login',steps:1,files:{'auth.ts':code},notes:[],runs:0};
 const note=await advance(job,['auth.ts'],async()=>code,async b=>{code=b.get('auth.ts');},null,['m'],async()=>({model:'m',step:{action:'edit',changes:[{path:'auth.ts',find:'return false;',replace:'return true;'}]}}));
 assert.equal(note,'Edited auth.ts');
 assert.equal(code,'export function login() {\r\n  return true;\r\n}\r\n');
 const grepRes=await advance(job,['auth.ts'],async()=>code,null,null,['m'],async()=>({model:'m',step:{action:'grep',query:'return true'}}));
 assert.match(grepRes,/auth\.ts:2: return true;/);
});
