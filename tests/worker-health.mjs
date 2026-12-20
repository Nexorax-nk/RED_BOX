import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {services} from '../server/services.mjs';

const cloud=services();
if(!cloud)throw Error('Load the deployed service settings before checking the worker.');
const id=randomUUID();
const key='job#'+id;
const unsigned=await fetch(process.env.REDBOX_GATEWAY+'/jobs',{
 method:'POST',body:'{}',signal:AbortSignal.timeout(10000)
});
if(unsigned.status!==403)throw Error('Expected unsigned request to be forbidden');
console.log('Unsigned dispatch rejected (403)');
await cloud.put(key,{status:'probe'},Math.floor(Date.now()/1000)+300);
try{
 await cloud.dispatch(id);
 for(let i=0;i<45;i++){
   await wait(1000);
   if((await cloud.get(key))?.status==='acknowledged'){
     console.log('Live worker acknowledged the API Gateway and SQS probe through CloudWatch and DynamoDB.');
     process.exitCode=0;
     break;
   }
 }
 if(process.exitCode!==0)throw Error('Worker failed to acknowledge the probe in time');
}finally{
 await cloud.remove(key);
}
