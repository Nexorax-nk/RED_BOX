import {useEffect,useRef,useState} from 'react';
import {View,Text,Pressable,Platform} from 'react-native';
import {WebView} from 'react-native-webview';
import {base,request} from './github';

type EventData={cols?:number;rows?:number;input?:string};
export default function Shell({id,session,output,disconnect}:{disconnect:React.MutableRefObject<null|(()=>Promise<void>)>;id:string;session:string;output:string}){
 const frame=useRef<HTMLIFrameElement>(null);
 const native=useRef<WebView<unknown>>(null);
 const size=useRef({cols:40,rows:15});
 const input=useRef('');
 const [status,set]=useState('Offline');
 const [error,warn]=useState('');
 const [active,start]=useState(false);
 const live=useRef(false);
 const post=(data:object)=>{
   if(Platform.OS==='web')frame.current?.contentWindow?.postMessage(data,location.origin);
   else native.current?.postMessage(JSON.stringify(data));
 };
 const connected=active&&(status==='Connected'||status==='Synced');
 function receive(raw:unknown){
   if(!raw||typeof raw!=='object')return;
   const e=raw as EventData;
   if(e.cols&&e.rows)size.current={cols:e.cols,rows:e.rows};
   if(live.current&&typeof e.input==='string')input.current+=e.input;
 }
 useEffect(()=>{
   if(Platform.OS!=='web')return;
   function listener(e:MessageEvent){if(e.origin===location.origin&&e.source===frame.current?.contentWindow)receive(e.data);}
   window.addEventListener('message',listener);
   return ()=>window.removeEventListener('message',listener);
 },[]);
 useEffect(()=>{
   if(!active)return;
   let stopped=false,seq=0,offset=0;
   let resolveClose!:()=>void;
   const closed=new Promise<void>(resolve=>{resolveClose=resolve;});
   disconnect.current=()=>{stopped=true;set('Syncing…');start(false);return closed;};
   const call=(action:string,data={})=>request('workspace',session,undefined,{id,action,...data});
   async function run(){
    let failures=0;
    try{
     await call('shellStart',size.current);
     while(!stopped){
       const chunk=input.current.slice(0,4096);
       try{
         const r=await call('shellPoll',{offset,seq:seq+1,input:chunk});
         if(stopped)return;
         failures=0;
         if(chunk&&r.seq===seq+1)input.current=input.current.slice(chunk.length);
         seq=r.seq??seq;
         if(r.output)post({output:r.output});
         offset=r.end??offset;
         if(r.done)break;
         if(!r.starting){live.current=true;set(r.rev?'Synced':'Connected');warn(r.warning||'');}
         await new Promise(resolve=>setTimeout(resolve,r.starting?1200:180));
       }catch(e){
         if(++failures>=3)throw e;
         await new Promise(resolve=>setTimeout(resolve,700));
       }
     }
    }catch(e){if(!stopped)warn(e instanceof Error?e.message:'Connection failed');}
    finally{
      live.current=false;
      try{await call('shellStop');}catch{warn('Could not confirm the final sync. Check Review.');}
      if(!stopped)start(false);
      disconnect.current=null;resolveClose();set('Offline');
    }
   }
   void run();
   return ()=>{stopped=true;live.current=false;};
 },[id,session,active,disconnect]);
 const label={color:'#eee',fontSize:13,fontFamily:'Regular'};
 return <View style={{flex:1,gap:10}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <Text style={{...label,color:connected?'#73e3a8':'#ccc'}}>●  {status} · Bash</Text>
    <Pressable disabled={!active&&status!=='Offline'} onPress={()=>{
      if(active){set('Closing…');start(false);}
      else{warn('');input.current='';post({reset:true});set('Starting…');start(true);}
    }} style={{padding:12,borderRadius:14,backgroundColor:'#a80e24'}}><Text style={label}>{active?'Disconnect':'Connect'}</Text></Pressable>
   </View>
   <Text style={{...label,color:'#bbb'}}>Fargate · 30 min max · 5 min idle. Text edits sync to Review. Leaving closes Bash. AWS charges apply.</Text>
   {!!error&&<Text style={{...label,color:'#ff8594'}}>{error}</Text>}
   <View style={{flex:1,borderWidth:1,borderColor:'#3c272e',backgroundColor:'#0d0c10',padding:8,borderRadius:14,overflow:'hidden'}}>
    {Platform.OS==='web'?<iframe title="Bash terminal" ref={frame} src="/terminal.html" style={{width:'100%',height:'100%',border:0}}/>:
     <WebView<unknown> ref={native} style={{flex:1,backgroundColor:'#0d0c10'}} source={{uri:base+'/terminal.html'}} onMessage={e=>{try{receive(JSON.parse(e.nativeEvent.data));}catch{}}}/>}
   </View>
   <View style={{flexDirection:'row',gap:4}}>
    {[['Ctrl+C','\x03'],['Tab','\t'],['↑','\x1b[A'],['↓','\x1b[B'],['↵','\r']].map(([key,data])=><Pressable key={key} disabled={!connected} onPress={()=>{input.current+=data;post({focus:true});}} style={{flex:1,alignItems:'center',paddingVertical:12,borderRadius:10,backgroundColor:'#222025'}}><Text style={label}>{key}</Text></Pressable>)}
   </View>
   {!!output&&!active&&<Text selectable numberOfLines={3} style={label}>{output}</Text>}
 </View>;
}
