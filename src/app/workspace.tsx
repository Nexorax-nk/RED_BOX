import Studio from '../components/Studio';
import {useGithub} from '../lib/github';
import GithubFiles from '../components/GithubFiles';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowUp, AudioLines, Equal, Folder, House, Mic, Plus, Sparkle, Terminal, X } from 'lucide-react-native';
import { Cube, Glow } from '../components/ChatArt';
import { useDemo } from '../lib/demo';

const tabs=[['Chat',House],['Terminal',Terminal],['Files',Folder]] as const;
type Tab=typeof tabs[number][0];
const serif=Platform.select({ios:'Georgia',web:'Georgia, serif',default:'serif'});
const white='#fffafa';

export default function Workspace(){
  const {name,id}=useLocalSearchParams<{name:string;id?:string}>();
  const {projects,chats,append,setTab}=useDemo();
  const project=(id?projects.find(p=>p.id===id):undefined)??projects.find(p=>p.name===name);
  const workspaceName=typeof name==='string'&&name?name:(project?.name||'');
  const {width,height}=useWindowDimensions();
  const pad=width<360?14:18;
  const account=useGithub(state=>state.account);
  const [page,change]=useState<Tab>(account?'Files':'Chat');
  const [panel,show]=useState('');
  const [draft,write]=useState('');
  const [cmd,command]=useState('');
  const [history,log]=useState<string[]>([]);
  const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
  const messages=Object.hasOwn(chats,workspaceName)?chats[workspaceName]:[];
  const liveRepo=project?.source?.includes('/')?project.source:null;
  const files=liveRepo||project?.source===null?[]:['README.md','src/'];
  const terminal=page==='Terminal';
  const value=terminal?cmd:draft;
  const leave=()=>{
    setTab('Workspaces');
    if(router.canGoBack())router.back();
    else router.replace('/');
  };
  function send(){
    const q=value.trim();
    if(!q)return;
    if(terminal){
      const output=q==='ls'?files.join('  ')||'Empty directory':q==='pwd'?'/workspace/'+workspaceName:'Demo commands: ls, pwd, clear';
      log(q==='clear'?[]:[...history,'$ '+q,output]);
      command('');
    }else{
      const reply=/branch/i.test(q)?'Current branch: '+project?.branch:
        /files|list/i.test(q)?liveRepo?'Open Files to browse '+liveRepo:files.join(', ')||'Your workspace is empty.':
        'This is a demo of '+workspaceName+'. I can list files or show your branch. Code editing needs a connected agent.';
      append(workspaceName,q,reply);
      write('');
    }
    show('');
  }
  function action(label:string,fn:()=>void){
    return <Pressable key={label} accessibilityRole="button" onPress={fn} style={{paddingVertical:13}}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>;
  }
  if(!project)return <SafeAreaView style={[styles.center,{flex:1,backgroundColor:'#090405'}]}>
    <StatusBar style="light"/>
    <Text style={styles.label}>This demo workspace is unavailable.</Text>{action('Back to Redbox',leave)}
  </SafeAreaView>;
  if(account&&project.id)return <Studio key={project.id} id={project.id} session={account.session} name={workspaceName} leave={leave}/>;
  if(account&&project)return <SafeAreaView style={{flex:1,backgroundColor:'#090608',width:'100%'}}>
    <StatusBar style="light"/>
    <View style={{width:'100%',maxWidth:540,alignSelf:'center',flex:1,paddingHorizontal:20}}>
      {action('‹  Workspaces',leave)}
      <Text style={[styles.label,{fontFamily:'Bold',fontSize:21}]}>{workspaceName}</Text>
      <Text style={{color:'#c2babc',marginVertical:12}}>{project.branch} · {liveRepo?'GitHub · Read only':'Local workspace'}</Text>
      <ScrollView>{liveRepo?<GithubFiles repo={liveRepo}/>:<Text style={styles.label}>No repository connected.</Text>}</ScrollView>
    </View>
  </SafeAreaView>;
  const cubeSize=Math.min(width*0.21,height*0.11,84);
  return <View style={{flex:1,backgroundColor:'#050304'}}>
    <StatusBar style="light"/>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}><Glow/></View>
    <SafeAreaView style={{flex:1,width:'100%',maxWidth:540,alignSelf:'center'}}>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1}}>
        <View style={[styles.row,{justifyContent:'space-between',paddingHorizontal:pad,paddingTop:8}]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Workspace menu" onPress={()=>show(panel?'':'Menu')} style={styles.circle}>
            {panel?<X size={21} color={white}/>:<Equal size={22} color={white} strokeWidth={1.7}/>}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Voice mode" style={styles.circle} onPress={()=>show('Voice mode')}>
            <AudioLines color={white} size={20}/>
          </Pressable>
        </View>
        {page==='Chat'&&!messages.length?
          <View style={[styles.center,{flex:1,overflow:'hidden',paddingHorizontal:pad,paddingBottom:Math.min(80,height*.08)}]}>
            <View style={styles.center}>
              <View pointerEvents="none" style={{position:'absolute',width:cubeSize*2.6,height:cubeSize*2.3}}><Glow cube/></View>
              <Cube size={cubeSize}/>
            </View>
            <View style={[styles.row,{gap:8,marginTop:8}]}>
              <Text style={{fontFamily:serif,color:white,fontSize:Math.min(30,Math.max(24,width*0.072))}}>Hey there</Text>
              <View><Sparkle size={20} fill="#f51932" color="#f51932" strokeWidth={1}/>
                <View style={{position:'absolute',right:-4,top:-4}}><Sparkle size={10} color="#ff1a34" fill="#ff1a34"/></View>
              </View>
            </View>
            <Text style={{fontFamily:serif,fontSize:Math.min(18,Math.max(15,width*0.044)),color:'#c4bebe',marginTop:8,textAlign:'center'}}>What would you like to work on?</Text>
          </View>:
          <ScrollView key={page} ref={scroll} style={{flex:1}} contentContainerStyle={{padding:pad,gap:14}}
            onContentSizeChange={()=>page!=='Files'&&scroll.current?.scrollToEnd()}>
            <Text style={styles.label}>{workspaceName} · {page} · {liveRepo&&page==='Files'?'GitHub · Read only':'Demo'}</Text>
            {page==='Chat'&&messages.map((message,i)=><View key={i} style={{alignSelf:i%2?'flex-start':'flex-end',backgroundColor:i%2?'#211519':'#790e1d',padding:14,borderRadius:18,maxWidth:'90%'}}>
              <Text selectable style={styles.label}>{message}</Text>
            </View>)}
            {terminal&&<Text selectable style={[styles.label,{fontFamily:Platform.OS==='ios'?'Menlo':'monospace'}]}>{['Try ls, pwd or clear',...history].join('\n')}</Text>}
            {page==='Files'&&liveRepo&&<GithubFiles repo={liveRepo}/>}
            {page==='Files'&&!liveRepo&&<>{files.map(f=>action(f,()=>show(f)))}{!files.length&&<Text style={styles.label}>No files yet</Text>}</>}
          </ScrollView>}
        {page!=='Files'&&<View style={[styles.row,styles.composer,{marginHorizontal:pad}]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Suggestions" onPress={()=>show('Suggestions')} style={[styles.center,{backgroundColor:'#ffffff0b',borderRadius:13,width:38,height:38}]} hitSlop={6}>
            <Plus size={21} color={white}/>
          </Pressable>
          <View style={{width:1,height:26,backgroundColor:'#ffffff22',marginHorizontal:10}}/>
          <TextInput accessibilityLabel={terminal?'Command':'Message'} style={{flex:1,fontSize:16,fontFamily:serif,color:white,paddingVertical:10}}
            placeholderTextColor="#cabec0" placeholder={terminal?'Enter command...':'Ask Redbox Agent...'} value={value} onChangeText={terminal?command:write}
            returnKeyType="send" onSubmitEditing={send}/>
          <Pressable accessibilityRole="button" accessibilityLabel={value.trim()?'Send':'Microphone'} hitSlop={8} onPress={value.trim()?send:()=>show('Voice mode')} style={[styles.center,{width:40,height:42}]}>
            {value.trim()?<ArrowUp color={white} size={21}/>:<Mic color={white} size={21}/>}
          </Pressable>
        </View>}
        <View style={[styles.row,{justifyContent:'space-evenly',paddingHorizontal:24,paddingTop:10,paddingBottom:8}]}>
          {tabs.map(([title,Icon])=><Pressable key={title} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{selected:page===title}} onPress={()=>{change(title);show('');}}
            style={[styles.center,{width:72,height:44},page===title&&styles.active]}>
            <Icon size={21} strokeWidth={1.8} color={white}/>
          </Pressable>)}
        </View>
        {!!panel&&<View style={[StyleSheet.absoluteFill,styles.overlay]}>
          <Pressable accessibilityLabel="Dismiss" style={StyleSheet.absoluteFill} onPress={()=>show('')}/>
          <View style={styles.sheet}>
            <View style={[styles.row,{justifyContent:'space-between',marginBottom:12}]}>
              <Text style={[styles.label,{fontFamily:'Bold'}]}>{panel==='Menu'?workspaceName+' · '+project.branch:panel}</Text>
              <Pressable accessibilityLabel="Close" hitSlop={12} onPress={()=>show('')}><X color={white}/></Pressable>
            </View>
            {panel==='Menu'&&<>{action('All workspaces',leave)}{action('New workspace',()=>router.replace('/new-workspace'))}</>}
            {panel==='Suggestions'&&(terminal?['ls','pwd','clear']:['List files','Show my current branch']).map(q=>action(q,()=>{(terminal?command:write)(q);show('');}))}
            {panel==='Voice mode'&&<Text style={styles.label}>Voice input is unavailable in the local demo.</Text>}
            {panel==='README.md'&&<Text style={styles.label}># {project.source??workspaceName}</Text>}
            {panel==='src/'&&<Text style={styles.label}>Empty demo folder</Text>}
          </View>
        </View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  </View>;
}

const styles=StyleSheet.create({
  center:{alignItems:'center',justifyContent:'center'},
  row:{flexDirection:'row',alignItems:'center'},
  label:{fontFamily:'Regular',fontSize:16,lineHeight:23,color:white},
  circle:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:22,backgroundColor:'#ffffff09',borderWidth:1,borderColor:'#ffffff1a'},
  composer:{minHeight:52,paddingHorizontal:12,paddingVertical:4,borderWidth:1,borderColor:'#fc293f',borderRadius:30,backgroundColor:'#ffffff0d',boxShadow:'0 -3px 18px #fe092732, inset 0 2px 7px #fa152729'},
  active:{backgroundColor:'#fa1b3017',borderRadius:22,borderWidth:1,borderColor:'#511019',borderBottomColor:'#c20f25'},
  overlay:{backgroundColor:'#0009',justifyContent:'flex-end',padding:18},
  sheet:{backgroundColor:'#201416',borderRadius:22,padding:22,borderWidth:1,borderColor:'#69242e'},
});

