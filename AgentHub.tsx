
import {useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,ActivityIndicator,Animated,ScrollView,useWindowDimensions,AppState,Modal,Platform,Pressable,Text,View,StyleSheet,Switch} from 'react-native';
import {Phone,PhoneOff,Volume2,ChevronRight,Zap,Layers,History,RefreshCw} from 'lucide-react-native';
import {router} from 'expo-router';
import * as Speech from 'expo-speech';
import * as store from 'expo-secure-store';
import * as notifications from 'expo-notifications';
import {spokenChoice} from './spoken';
import {create} from 'zustand';
import {request} from './github';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Cube,Glow} from './ChatArt';
import Surface from './Surface';

export type Decision={question:string;id:string;choices:string[]};
type Project={id:string;name:string;task?:string;decision?:Decision;last?:string;updated:number;changed:number;call?:{answer:string;question:string}};
const preference='redbox.agent.calls';
let changed=false;
const calls=create<{on:boolean;set:(on:boolean)=>void}>(set=>({on:false,set:on=>{
 changed=true;
 set({on});
 if(Platform.OS!=='web')void store.setItemAsync(preference,on?'on':'off').catch(()=>{});
}}));
if(Platform.OS!=='web')void store.getItemAsync(preference).then(async value=>{
 if(value!=='on')return;
 const n=notifications;
 if((await n.getPermissionsAsync()).granted&&!changed)calls.setState({on:true});
}).catch(()=>{});
const alerted=new Set<string>();
let tone:AudioContext|undefined;
function ring(){
 if(!tone||tone.state!=='running')return;
 const ctx=tone;
 for(const offset of [0,.25,1.5,1.75]){
 const start=ctx.currentTime+offset;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=offset%1.5?660:523;
 gain.gain.setValueAtTime(.0001,start);
 gain.gain.exponentialRampToValueAtTime(.07,start+.02);
 gain.gain.exponentialRampToValueAtTime(.0001,start+.22);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.24);
 }
}
async function setupChannel(n:typeof import('expo-notifications')){
 n.setNotificationHandler({handleNotification:async event=>{
   const call=!!event.request.content.data?.decisionId;
   return {shouldShowBanner:call,shouldShowList:call,shouldPlaySound:call,shouldSetBadge:false};
 }});
 if(Platform.OS==='android')await n.setNotificationChannelAsync('red-calls-v3',{name:'Agent calls',importance:n.AndroidImportance.MAX,audioAttributes:{usage:n.AndroidAudioUsage.NOTIFICATION_RINGTONE,contentType:n.AndroidAudioContentType.SONIFICATION},enableVibrate:true,vibrationPattern:[0,400,220,400],sound:'redcall.wav'});
}
async function allow(){
 if(Platform.OS==='web'&&typeof AudioContext!=='undefined'){
 tone??=new AudioContext();void tone.resume();
 }
 if(Platform.OS==='web'){if('Notification' in window)await Notification.requestPermission().catch(()=>{});if('serviceWorker' in navigator)await navigator.serviceWorker.register('/call-worker.js').catch(()=>{});return true;}
 const n=notifications;
 await n.setNotificationCategoryAsync('decision',[
 {identifier:'answer',buttonTitle:'Answer',options:{opensAppToForeground:true}},
 {identifier:'later',buttonTitle:'Decline',options:{opensAppToForeground:false}}]);
 await setupChannel(n);
 return (await n.requestPermissionsAsync()).granted;
}
function Settings(){
 const {on,set}=calls();
 const [error,warn]=useState('');
 return <View style={s.panel}><View style={s.row}><Phone size={20} color="#ff4859"/><Text style={[s.bold,{flex:1}]}>Agent calls</Text>
 <Switch value={on} trackColor={{true:'#eb1836'}} onValueChange={async v=>{
 warn('');if(!v)return set(false);
 if(await allow().catch(()=>false))set(true);else warn('Enable notifications on this device to receive alerts.');
 }}/></View><Text style={s.sub}>{error||'One alert per decision when minimized. Speak or tap an option to continue.'}</Text></View>;
}
const dashboardCache=new Map<string,Project[]>();
export function AgentHub({session,light}:{session:string;light:boolean}){
 const cached=dashboardCache.get(session);
 const [items,set]=useState<Project[]>(cached||[]);
 const [status,msg]=useState(cached?'':'Loading workspaces…');
 const [pick,choose]=useState(false);
 const [refresh,reload]=useState(0);
 useEffect(()=>{
 let alive=true;
 request('workspace',session,undefined,{action:'dashboard'}).then(r=>{
 if(alive){
  const sorted=(r.projects as Project[]).sort((a,b)=>b.updated-a.updated);
  dashboardCache.set(session,sorted);
  set(sorted);msg('');
 }
 }).catch(e=>{if(alive&&!dashboardCache.has(session))msg(e.message);});
 return ()=>{alive=false;};
 },[session,refresh]);
 const ink=light?'#111':'white';
 const pending=items.filter(p=>p.task);
 const open=(p:Project)=>router.push({pathname:'/workspace',params:{name:p.name}});
 function tile(p:Project,subtitle:string){
 return <Pressable key={p.id} style={[s.panel,s.row]} onPress={()=>open(p)}>
 {p.decision?<Phone color="#ff5060" size={22}/>:<Cube size={27}/>}
 <View style={{flex:1,gap:4}}><Text style={s.bold}>{p.name}</Text><Text numberOfLines={2} style={s.sub}>{subtitle}</Text></View><ChevronRight size={18} color="#bbb"/></Pressable>;
 }
 return <View style={{gap:11}}>
 <View style={s.row}><Text style={[s.bold,{fontSize:27,color:ink,flex:1}]}>Agents</Text>
 <Pressable accessibilityLabel="Refresh activity" hitSlop={12} onPress={()=>{msg('Refreshing…');reload(refresh+1);}}><RefreshCw size={19} color={ink}/></Pressable></View>
 <Text style={[s.sub,{color:light?'#555':'#c9c4c7'}]}>Start a task or pick up where you left off.</Text>
 <View style={{height:3,width:40,backgroundColor:'#ff1732',borderRadius:4,marginBottom:8}}/>
 <Pressable style={[s.panel,s.row,{backgroundColor:'#9e1020',borderColor:'#fc3447',paddingVertical:19}]} onPress={()=>items.length?choose(!pick):router.push('/new-workspace')}>
 <Surface red/><Zap size={26} color="white"/><View style={{flex:1}}><Text style={[s.bold,{fontSize:18}]}>Ask Redbox Agent</Text><Text style={{color:'#ffe5ea',marginTop:4}}>{items.length?'Choose a workspace':'Create a workspace'}</Text></View><ChevronRight color="white"/></Pressable>
 {!!status&&<View style={s.row}><ActivityIndicator size="small" color="#ff4859"/><Text style={{color:ink}}>{status}</Text></View>}
 {pick&&items.map(p=>tile(p,p.changed+' saved edits'))}
 <View style={[s.row,{marginTop:12}]}><Layers color="#ff2840" size={21}/><Text style={[s.bold,{color:ink,fontSize:19}]}>Open tasks · {pending.length}</Text></View>
 {pending.length?pending.map(p=>tile(p,p.decision?'Needs you · '+p.decision.question:p.task!)):<Text style={{color:ink}}>No tasks waiting.</Text>}
 <Settings/>

 <View style={[s.row,{marginTop:12}]}><History color="#ff2840" size={21}/><Text style={[s.bold,{color:ink,fontSize:19}]}>Recent activity</Text></View>
 {items.filter(p=>p.last||p.call).map(p=>tile(p,[p.last,p.call&&'Decision · '+p.call.answer].filter(Boolean).join(' · ')))}
 {!items.some(p=>p.last||p.call)&&<Text style={{color:ink}}>Completed tasks will appear here.</Text>}
 </View>;
}

export function DecisionCard({d,name,answer}:{d:Decision;name:string;answer:(v:string)=>void}){
 const on=calls(x=>x.on);
 const [mode,set]=useState<'inline'|'ring'|'talk'>('inline');
 const [soundError,reportSound]=useState('');
 const [caption,describe]=useState('');
 const ringNow=useRef<(()=>void)|undefined>(undefined);
 const answered=useRef(false);
 const cancel=useRef<()=>void>(()=>{});
 const [listening,listen]=useState(false);
 async function voice(){
   cancel.current();
   if(listening){describe('Tap an option or try speaking again.');return;}
   let active=true;
   const dispose:(()=>void)[]=[];
   function end(){
     if(!active)return;
     active=false;
     dispose.forEach(fn=>fn());
     listen(false);
   }
   cancel.current=end;
   listen(true);describe('Starting microphone…');
   try{
     await Speech.stop();
     const {ExpoSpeechRecognitionModule:mic}=require('expo-speech-recognition') as typeof import('expo-speech-recognition');
     if(!active)return;
     const permission=await mic.requestPermissionsAsync();
     if(!active)return;
     if(!permission.granted)throw Error();
     const fail=()=>{if(active){end();describe('Try speaking again or tap an option.');}};
     const timer=setTimeout(fail,15000);
     dispose.push(()=>clearTimeout(timer));
     const subs=[
       mic.addListener('start',()=>describe('Listening… Say one option.')),
       mic.addListener('result',event=>{
         if(!active||!event.isFinal)return;
         const choice=spokenChoice(event.results[0]?.transcript||'',d.choices);
         if(!choice)return fail();
         end();submit(choice);
       }),
       mic.addListener('error',fail),mic.addListener('end',fail)
     ];
     dispose.push(()=>subs.forEach(x=>x.remove()),()=>{try{mic.abort();}catch{}});
     mic.start({lang:'en-US',interimResults:false,continuous:false,contextualStrings:d.choices});
   }catch{if(active){end();describe('Microphone unavailable. Tap an option below.');}}
 }
 function dismiss(){
   if(Platform.OS!=='web')void Promise.resolve(notifications).then(n=>n.dismissNotificationAsync('red-'+d.id)).catch(()=>{});
 }
 function stop(){
   cancel.current();
   dismiss();
   void Speech.stop().catch(()=>{});
 }
 function submit(choice:string){
   if(answered.current)return;
   answered.current=true;
   stop();set('inline');answer(choice);
 }
 function speak(){
   cancel.current();
   set('talk');
   describe('Tap a choice or speak your answer.');
   dismiss();
   void Speech.stop().then(()=>Speech.speak(d.question+' '+d.choices.join(', or ')+'.',{language:'en-US'})).catch(()=>{});
 }
 const speakRef=useRef(speak);
 speakRef.current=speak;
 useEffect(()=>{
   if(Platform.OS==='web'){
     const open=(e:MessageEvent)=>{if(e.data?.redboxCall===d.id)set('ring');};
     navigator.serviceWorker?.addEventListener('message',open);
     return ()=>navigator.serviceWorker?.removeEventListener('message',open);
   }
   let mounted=true;
   let remove:(()=>void)|undefined;
   void Promise.resolve(notifications).then(n=>{
     if(!mounted)return;
     const sub=n.addNotificationResponseReceivedListener(e=>{
       if(e.notification.request.content.data?.decisionId!==d.id)return;
       if(e.actionIdentifier==='answer')speakRef.current();
       else if(e.actionIdentifier==='later')set('inline');
       else set('ring');
     });
     remove=()=>sub.remove();
   });
   return ()=>{mounted=false;remove?.();};
 },[d.id]);
 useEffect(()=>{
 if(!on)return;
 let cancelled=false;
 let notification:Notification|undefined;
 function trigger(){
 if(alerted.has(d.id))return;
 alerted.add(d.id);set('ring');ring();
 const title='Red is calling · '+name;
 if(Platform.OS==='web'){
 try{notification=new Notification(title,{body:d.question,tag:d.id});notification.onclick=()=>{window.focus();set('ring');};}catch{if('serviceWorker' in navigator)void navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body:d.question,tag:d.id,data:{url:location.href,id:d.id}})).catch(()=>{});}
 }else void Promise.resolve(notifications).then(async n=>{await setupChannel(n);if(answered.current||cancelled)return;return n.scheduleNotificationAsync({identifier:'red-'+d.id,content:{title,body:d.question,categoryIdentifier:'decision',data:{decisionId:d.id},sound:'redcall.wav',priority:n.AndroidNotificationPriority.MAX},trigger:Platform.OS==='android'?{channelId:'red-calls-v3'}:null});}).catch(()=>{alerted.delete(d.id);reportSound('Call alert failed. Check Redbox notification settings.');});
 }

 ringNow.current=trigger;
 const check=()=>{if(document.hidden)trigger();};
 if(Platform.OS==='web'){document.addEventListener('visibilitychange',check);check();}
 const sub=AppState.addEventListener('change',state=>{if(state==='background')trigger();});
 if(AppState.currentState==='background')trigger();
 return ()=>{cancelled=true;ringNow.current=undefined;notification?.close();sub.remove();if(Platform.OS==='web')document.removeEventListener('visibilitychange',check);};
 },[on,d.id,d.question,name]);
 useEffect(()=>()=> {
   cancel.current();
   if(Platform.OS!=='web')void Promise.resolve(notifications).then(n=>n.dismissNotificationAsync('red-'+d.id)).catch(()=>{});
   void Speech.stop().catch(()=>{});
 },[d.id]);
 const options=d.choices.map(c=><Pressable key={c} style={s.choice} onPress={()=>submit(c)}><Text style={s.bold}>{c}</Text></Pressable>);
 return <View style={s.panel}><Text style={{color:'#ff6173'}}>Decision needed</Text><Text style={s.bold}>{d.question}</Text>{options}
 <Pressable style={s.row} onPress={()=>{if(on)ringNow.current?.();set('ring');}}><Volume2 color="white" size={19}/><Text style={s.sub}>Open call screen</Text></Pressable>
 {!!soundError&&<Text style={s.sub}>{soundError}</Text>}
 {!on&&<Settings/>}
 <Modal visible={mode!=='inline'} presentationStyle="fullScreen" animationType="fade" onRequestClose={()=>{stop();set('inline');}}>
   {mode!=='inline'&&<CallScreen name={name} question={soundError||d.question} talking={mode==='talk'} caption={caption}
    answer={speak} decline={()=>{alerted.add(d.id);stop();set('inline');}}>
    <Pressable accessibilityRole="button" onPress={voice} style={[s.choice,{backgroundColor:listening?'#9b1026':'#41121d',borderColor:'#ff4054',borderWidth:1}]}>
      <Text style={s.bold}>{listening?'Stop listening':'Speak answer'}</Text>
    </Pressable>{options}</CallScreen>}
 </Modal></View>;
}

function CallScreen({name,question,talking,caption,answer,decline,children}:{
 name:string;question:string;talking:boolean;caption:string;answer:()=>void;decline:()=>void;children:React.ReactNode
}){
 const {height,width}=useWindowDimensions();
 const pulse=useRef(new Animated.Value(0)).current;
 const [reduceMotion,setReduceMotion]=useState(false);
 const size=Math.min(width*.52,height*(talking?.19:.31),240);
 useEffect(()=>{
   let mounted=true;
   const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);
   AccessibilityInfo.isReduceMotionEnabled().then(enabled=>{if(mounted)setReduceMotion(enabled);}).catch(()=>{});
   return ()=>{mounted=false;sub.remove();};
 },[]);
 useEffect(()=>{
   if(reduceMotion){pulse.setValue(0.35);return;}
   const loop=Animated.loop(Animated.timing(pulse,{toValue:1,duration:1900,useNativeDriver:Platform.OS!=='web'}));
   loop.start();return ()=>loop.stop();
 },[pulse,reduceMotion]);
 function control(label:string,color:string,fn:()=>void,Icon:typeof Phone){
   return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={fn}
     style={({pressed})=>({alignItems:'center',gap:11,minWidth:100,opacity:pressed?.72:1,transform:[{scale:pressed?.94:1}]})}>
     <View style={{width:72,height:72,borderRadius:36,alignItems:'center',justifyContent:'center',backgroundColor:color,borderWidth:1,borderColor:'#ffffff40',boxShadow:'0px 6px 28px '+color+'44'}}>
       <Icon size={29} color="white" strokeWidth={2.2}/>
     </View><Text style={{fontFamily:'Regular',color:'white',fontSize:15}}>{label}</Text>
   </Pressable>;
 }
 return <SafeAreaView style={{flex:1,backgroundColor:'#080506'}}>
   <View pointerEvents="none" style={StyleSheet.absoluteFill}><Glow/></View>
   <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow:1,alignItems:'center',paddingHorizontal:24,paddingVertical:26}}>
    <View style={{width:'100%',maxWidth:440,flexGrow:1,alignItems:'center',justifyContent:'space-between',gap:20}}>
     <View style={[s.row,{gap:8}]}><Cube size={19}/><Text style={{color:'#f3dfe2',fontFamily:'Bold',fontSize:13,letterSpacing:2}}>REDBOX</Text></View>
     <View style={{alignItems:'center',gap:12,width:'100%'}}>
       <View style={{width:size,height:size,justifyContent:'center',alignItems:'center'}}>
        <View style={StyleSheet.absoluteFill}><Glow cube/></View>
        <Animated.View style={{position:'absolute',width:size,height:size,borderRadius:size/2,borderWidth:1,borderColor:'#ff4054',opacity:pulse.interpolate({inputRange:[0,1],outputRange:[.55,0]}),transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[.78,1.24]})}]}}/>
        <View style={{position:'absolute',width:size*.8,height:size*.8,borderRadius:size,borderWidth:1,borderColor:'#ff466044',backgroundColor:'#ff20200a'}}/>
        <Cube size={size*.46}/>
       </View>
       <Text style={{color:'#ff7180',fontFamily:'Bold',fontSize:12,letterSpacing:1.7}}>{talking?'CONNECTED':'INCOMING CALL'}</Text>
       <Text style={[s.bold,{fontSize:talking?30:36,letterSpacing:-1}]}>{talking?'Red':'Red is calling'}</Text>
       <Text numberOfLines={1} style={[s.sub,{fontSize:16}]}>{name} · Coding agent</Text>
       <Text style={{fontSize:17,fontFamily:'Regular',color:'#fff1f2',textAlign:'center',lineHeight:24,marginTop:10}}>{question}</Text>
       {talking&&<View style={{width:'100%',gap:8}}>
        <Text accessibilityLiveRegion="polite" style={[s.sub,{textAlign:'center',marginBottom:6}]}>{caption}</Text>{children}
       </View>}
     </View>
     <View style={{width:'100%',gap:26,paddingBottom:12}}>
      <View style={[s.row,{justifyContent:'space-around'}]}>
       {control(talking?'End call':'Decline','#e2213a',decline,PhoneOff)}
       {control(talking?'Replay':'Answer',talking?'#43343a':'#159c56',answer,talking?Volume2:Phone)}
      </View>
      <Text style={[s.sub,{textAlign:'center'}]}>{talking?'Your choice resumes the task.':'Decline to answer later in chat.'}</Text>
     </View>
    </View>
   </ScrollView>
 </SafeAreaView>;
}
const s=StyleSheet.create({
 panel:{borderRadius:18,borderWidth:1,borderColor:'#383439',backgroundColor:'#18171a',padding:15,gap:10,overflow:'hidden'},
 row:{flexDirection:'row',gap:12,alignItems:'center'},
 bold:{fontFamily:'Bold',fontSize:16,color:'white'},
 sub:{fontFamily:'Regular',fontSize:13,lineHeight:19,color:'#c7c4ca'},
 choice:{borderRadius:15,padding:13,alignItems:'center',backgroundColor:'#ac1026'}
});


