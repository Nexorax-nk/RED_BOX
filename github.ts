import {create} from 'zustand';
import {Platform} from 'react-native';

export type Account={session:string;login:string;avatar:string;name:string;installUrl:string};
export type Repository={name:string;branch:string;updated:string;visibility:string;archived:boolean};
export const base=Platform.OS==='web'?'':process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8190';

export async function request(path:string,id='',signal?:AbortSignal,body?:object): Promise<any>{
  if(Platform.OS!=='web'&&process.env.EXPO_PUBLIC_JUDGE==='1'&&!base.startsWith('https://'))throw Error('Missing HTTPS judge endpoint.');
  const controller=new AbortController();
  const ms=path.startsWith('workspace')?120000:20000;
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;controller.abort();},ms);
  const onAbort=()=>controller.abort();
  signal?.addEventListener('abort',onAbort,{once:true});
  try{
    if(signal?.aborted)throw new Error('Request cancelled.');
    const response=await fetch(base+'/auth/'+path,{
      method:'POST',
      body:body===undefined?undefined:JSON.stringify(body),
      headers:{'Content-Type':'application/json','X-Redbox':'1',Authorization:id},
      signal:controller.signal,
    });
    const text=await response.text();
    let data:any={};
    if(text){
      try{data=JSON.parse(text);}catch{data={};}
    }
    if(!response.ok)throw new Error(data.error || ('Request failed ('+response.status+').'));
    return data;
  }catch(e){
    if(timedOut)throw new Error('Server request timed out. Make sure the backend is running.');
    throw e;
  }finally{
    clearTimeout(timer);
    signal?.removeEventListener('abort',onAbort);
  }
}

const empty={account:null as Account|null,repos:[] as Repository[],loading:false,error:''};
export const useGithub=create<typeof empty & {
  connect:(account:Account)=>Promise<void>;
  refresh:()=>Promise<void>;
  logout:()=>void;
}>((set,get)=>({
  ...empty,
  connect:async account=>{set({...empty,account});await get().refresh();},
  refresh:async()=>{
    const {account,loading}=get();
    if(!account||loading)return;
    set({loading:true,error:''});
    try{
      const data=await request('repos',account.session);
      if(get().account===account)set({repos:data.repos,loading:false});
    }catch(e){
      if(get().account===account)set({repos:[],loading:false,error:e instanceof Error?e.message:'Repository sync failed.'});
    }
  },
  logout:()=>{
    const {account}=get();
    set(empty);
    if(account)void request('logout',account.session).catch(()=>{ /* Server sessions expire automatically. */ });
  },
}));
