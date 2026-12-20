import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import {jobs,services} from '../server/services.mjs';

const cloud=services();
if(!cloud||!process.env.REDBOX_TABLE.startsWith('redbox-svc-check-'))throw Error('Use a disposable stack');
delete process.env.REDBOX_BUCKET;
process.env.REDBOX_MODEL='openai.fixture';
const {workspace}=await import('../server/workspace.mjs');
const id=randomUUID(), repo='fixture/example', owner=123;
const file='.redbox/'+owner+'-'+id+'.json';
const session={owner,allowed:new Set([repo]),expires:Date.now()/1000+300};
const worker=jobs(cloud,workspace);
const run=body=>worker.route({body:{id,...body}},{locals:{session},json:x=>x});
const http=globalThis.fetch;
let calls=0;
globalThis.fetch=async(url,options)=>{
 if(String(url).startsWith('https://bedrock-mantle.')){
  calls++;
  const content=JSON.stringify({action:'done',summary:'Fixture processed'});
  return Response.json({choices:[{message:{content}}]});
 }
 assert.ok(String(url).startsWith(process.env.REDBOX_GATEWAY+'/'));
 return http(url,options);
};
await mkdir('.redbox',{recursive:true});
await writeFile(file,JSON.stringify({repo,version:0,files:[],changes:[],history:[]}),{flag:'wx'});
try{
 const unsigned=await fetch(process.env.REDBOX_GATEWAY+'/jobs',{method:'POST',body:'{}'});
 assert.equal(unsigned.status,403);
 console.log('Unsigned API access denied');
 const prompt=await run({action:'chat',version:0,task:'Implement authentication'});
 assert.equal(prompt.decision.kind,'auth');
 const key='workspace#'+owner+'/'+id;
 assert.equal((await cloud.get(key)).status,'decision');
 await run({action:'answer',version:prompt.version,decisionId:prompt.decision.id,choice:'Google OAuth'});
 const {jobId}=await cloud.get(key);
 assert.equal((await cloud.get('job#'+jobId)).status,'queued');
 assert.equal(await cloud.receive(async value=>{
  assert.equal(value,jobId);
  await worker.handle(value);
  await worker.handle(value);
 }),1);
 assert.equal(calls,1);
 assert.equal((await cloud.get('job#'+jobId)).status,'complete');
 assert.equal((await run({action:'list'})).pending,false);
 await cloud.metric('Verification');
 console.log('PASS: IAM Gateway -> SQS -> workspace decision resume -> DynamoDB, duplicate suppression, CloudWatch PutMetricData');
}finally{await unlink(file);}
