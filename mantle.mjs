import {SignatureV4} from '@smithy/signature-v4';
import {Sha256} from '@aws-crypto/sha256-js';
import {BedrockRuntimeClient} from '@aws-sdk/client-bedrock-runtime';
const region='us-east-2';
const host='bedrock-mantle.'+region+'.api.aws';
const client=new BedrockRuntimeClient({region});
export async function mantle(model,input,max_output_tokens=8192){
 const body=JSON.stringify({model,temperature:0,messages:[{role:'system',content:'You are an expert software engineer. Return a single compact valid JSON object matching the requested action schema. Do not output markdown prose outside the JSON object.'},{role:'user',content:input}],max_completion_tokens:max_output_tokens});
 const signer=new SignatureV4({credentials:client.config.credentials,region,service:'bedrock',sha256:Sha256});
 const path='/v1/chat/completions';
 const headers={'content-type':'application/json',host};
 const signed=await signer.sign({method:'POST',protocol:'https:',hostname:host,path,headers,body});
 const response=await fetch('https://'+host+path,{method:'POST',headers:signed.headers,body,signal:AbortSignal.timeout(90000)});
 const data=await response.json();
 if(!response.ok)throw Error('Bedrock '+response.status+' '+(data.error?.message||data.message||'').slice(0,240));
 const choice=data.choices?.[0];
 if(!choice)throw Error('Incomplete model response: empty choices');
 if(choice.finish_reason&&choice.finish_reason!=='stop'&&choice.finish_reason!=='tool_calls')throw Error('Incomplete model response: '+choice.finish_reason);
 const msg=choice.message;return msg?.content||msg?.tool_calls?.[0]?.function?.arguments||'';
}


