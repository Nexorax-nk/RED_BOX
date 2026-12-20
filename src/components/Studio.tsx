import {DecisionCard,type Decision} from './AgentHub';
import Shell from './Shell';
import {memo,useCallback,useDeferredValue,useEffect,useMemo,useState,useRef} from 'react';
import {FlatList,Modal,ActivityIndicator,View,Text,Pressable,TextInput,ScrollView,Linking,StyleSheet,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {ChevronLeft,FileCode2,Equal,Folder,House,Terminal,GitPullRequest,ArrowUp,Sparkle,Activity,X,ChevronDown} from 'lucide-react-native';
import {request} from '../lib/github';
import {Cube,Glow} from './ChatArt';

const serif=Platform.select({ios:'Georgia',web:'Georgia, serif',default:'serif'});
const pages=[['Agent',House],['Files',Folder],['Editor',FileCode2],['Terminal',Terminal],['Review',GitPullRequest]] as const;
const duration=(n:number)=>n<60?n+'s':Math.floor(n/60)+'m '+n%60+'s';
const EMPTY_STRINGS:string[]=[];
const DIFF_PREVIEW_LIMIT=140;

const LiveStatus=memo(function LiveStatus({running,busy,id,session,progress,freeze}:{running:boolean;busy:boolean;id:string;session:string;progress:string[];freeze:()=>void}){
  const [phase,report]=useState('');
  const [seconds,tick]=useState(0);
  useEffect(()=>{
    if(!running)return;
    const start=Date.now();
    const controller=new AbortController();
    let polling=false;
    const timer=setInterval(async()=>{
      tick(Math.floor((Date.now()-start)/1000));
      if(polling)return;
      polling=true;
      try{
        const status=await request('workspace',session,controller.signal,{id,action:'activity'});
        if(!controller.signal.aborted)report(status.phase);
      }catch{}finally{polling=false;}
    },1200);
    return ()=>{clearInterval(timer);controller.abort();};
  },[running,id,session]);
  const shownPhase=running?phase:'';
  const shownSeconds=running?seconds:0;
  return <Timeline live={busy} label={busy?(shownPhase||'Planning')+' · '+duration(shownSeconds):'Task paused'} lines={progress} freeze={freeze}/>;
});

const FileRow=memo(function FileRow({path,changed,onOpen}:{path:string;changed:boolean;onOpen:(p:string)=>void}){
  return <Pressable onPress={()=>onOpen(path)} style={[styles.row,{paddingVertical:13,borderBottomWidth:1,borderColor:'#29292a'}]}>
    <FileCode2 color={changed?'#ff3041':'#999'} size={18}/><Text numberOfLines={1} style={[styles.text,{flex:1}]}>{path}</Text>
  </Pressable>;
});

const StudioButton=memo(function StudioButton({label,onPress,disabled=false,primary=false,busy}:{label:string;onPress:()=>void;disabled?:boolean;primary?:boolean;busy:boolean}){
  return <Pressable accessibilityRole="button" disabled={disabled||busy} onPress={onPress}
    style={[styles.button,{alignItems:'center'},primary&&{backgroundColor:'#c31123'},(disabled||busy)&&{opacity:.45}]}>
    <Text style={styles.text}>{label}</Text></Pressable>;
});

type Snapshot={decision?:Decision;lastPr?:string;timelines?:({seconds:number;lines:string[]}|null)[];worked?:{seconds:number;lines:string[]};activeTask?:string;pending?:boolean;progress?:string[];pushed?:string;result?:{output:string;exit:number|null};cloud:boolean;history:string[];paths:string[];changed:string[];version:number;storage:string;model?:string;pr?:string;diff?:string};
export default function Studio({id,session,name,leave}:{id:string;session:string;name:string;leave:()=>void}){
  const [state,set]=useState<Snapshot>();
  const [page,go]=useState('Agent');
  const [path,choose]=useState('');
  const [query,search]=useState('');
  const deferredQuery=useDeferredValue(query);
  const [draft,edit]=useState('');
  const [saved,sync]=useState('');
  const [task,ask]=useState('');
  const [title,rename]=useState('Update '+name);
  const [notice,say]=useState('');
  const [busy,wait]=useState(false);

  const [output,print]=useState('');
  const chat=useRef<React.ComponentRef<typeof ScrollView>>(null);
  const lock=useRef(false);
  const [sending,send]=useState('');
  const active=state?.activeTask||sending;
  const [opened,openFile]=useState<string>();
  const [fullDiff,setFullDiff]=useState('');
  const parsedPatches=useMemo(()=>{
    const map=new Map<string,{lines:string[];added:number;removed:number}>();
    const raw=state?.diff?.split(/^Index: /m).slice(1)||[];
    const paths=state?.changed||[];
    for(let i=0;i<paths.length;i++){
      const lines=(raw[i]||'').split('\n').slice(4);
      let added=0,removed=0;
      for(const l of lines){
        if(l.startsWith('+'))added++;
        else if(l.startsWith('-'))removed++;
      }
      map.set(paths[i],{lines,added,removed});
    }
    return map;
  },[state?.diff,state?.changed]);
  const follow=useRef(true);
  const alive=useRef(true);
  const [menu,show]=useState(false);
  const [expanded,toggle]=useState(false);
  const running=!!active&&busy;
  const freezeFollow=useCallback(()=>{follow.current=false;},[]);
  const trimmedQuery=query.trim();
  const filteredPaths=useMemo(()=>{
    const list=state?.paths||[];
    const q=deferredQuery.trim().toLowerCase();
    return q?list.filter(p=>p.toLowerCase().includes(q)):list;
  },[state?.paths,deferredQuery]);
  const disconnect=useRef<null|(()=>Promise<void>)>(null);
  async function navigate(p:string){
    if(Platform.OS!=='web')void Haptics.selectionAsync().catch(()=>{});
    show(false);
    if(busy||dirty&&p!=='Editor')return;
    say('');
    follow.current=true;
    if(page==='Terminal'&&p!==page){
      wait(true);
      try{
        await disconnect.current?.();
        set(await request('workspace',session,undefined,{id,action:'list'}));
        choose('');sync('');edit('');
      }catch{say('Could not refresh files. Retry navigation.');return;}
      finally{wait(false);}
    }
    if(p==='Exit'){leave();return;}
    if(p==='Review')void run('review');else go(p);
  }
  const dirty=draft!==saved;
  useEffect(()=>{
    alive.current=true;
    const controller=new AbortController();
    request('workspace',session,controller.signal,{id,action:'list'}).then(data=>{if(alive.current)set(data);}).catch(e=>{if(alive.current&&!controller.signal.aborted)say(e.message);});
    return ()=>{alive.current=false;controller.abort();};
  },[id,session]);
  const stateVersion=state?.version;
  const decisionId=state?.decision?.id;
  const run=useCallback(async(action:string,target=path)=>{
    if(lock.current)return;
    lock.current=true;
    toggle(false);follow.current=true;
    if(action==='chat'){
      if(Platform.OS!=='web')void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(()=>{});
      send(task);ask('');
    }
    wait(true);say('');
    try{
      let data=await request('workspace',session,undefined,{id,action,path:target,version:stateVersion,
        ...(action==='edit'?{content:draft}:action==='chat'?{task}:action==='answer'?{choice:target,decisionId}:{title})});
      if(!alive.current)return;
      set(data);send('');
      if(action==='chat'||action==='continue'||action==='answer'){
        while(alive.current&&data.pending&&!data.decision){
          data=await request('workspace',session,undefined,{id,action:'continue',version:data.version});
          if(!alive.current)return;
          set(data);
        }
        if(data.result)print(data.result.output);
      }
      if(action==='chat'||action==='continue'||action==='answer'){ask('');choose('');sync('');edit('');}
      if(action==='run')print(data.result.output+'\nExit: '+(data.result.exit??'stopped'));
      if(['edit','read'].includes(action)){
        choose(target);sync(data.content);edit(data.content);go('Editor');
        say(data.summary||(action==='edit'?'Saved to workspace':''));
        
      }else if(action==='discard'){
        choose('');sync('');edit('');openFile(undefined);setFullDiff('');const next=await request('workspace',session,undefined,{id,action:'review'});if(alive.current)set(next);
      }else if(action==='publish'){go('Agent');say('Draft PR opened. You can keep editing.');}else if(action==='review'){openFile(data.changed.length===1?data.changed[0]:undefined);setFullDiff('');go('Review');}
     }catch(e){
      if(!alive.current)return;
      if(action==='chat'||action==='continue'||action==='answer'){
        const fresh=await request('workspace',session,undefined,{id,action:'list'}).catch(()=>null);
        if(fresh&&alive.current)set(fresh);
        if(action==='chat'&&!fresh?.pending&&fresh?.version===stateVersion)ask(task);
      }
      if(alive.current)say(e instanceof Error?e.message:'Request failed');}finally{lock.current=false;if(alive.current){send('');wait(false);}}
  },[id,session,path,draft,task,stateVersion,decisionId,title]);
  const registerDisconnect=useCallback((fn:null|(()=>Promise<void>))=>{disconnect.current=fn;},[]);
  const runRef=useRef(run);
  const navRef=useRef(navigate);
  useEffect(()=>{
    runRef.current=run;
    navRef.current=navigate;
  });
  const openPath=useCallback((p:string)=>{void runRef.current('read',p);},[]);
  const answerChoice=useCallback((choice:string)=>{void runRef.current('answer',choice);},[]);
  const reviewChanged=useCallback(()=>{void navRef.current('Review');},[]);
  const changedSet=useMemo(()=>new Set(state?.changed||[]),[state?.changed]);
  const renderFileItem=useCallback(({item}:{item:string})=><FileRow path={item} changed={changedSet.has(item)} onOpen={openPath}/>,[changedSet,openPath]);
  return <SafeAreaView style={{flex:1,backgroundColor:'#060304',alignItems:'center'}}>
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{width:'100%',maxWidth:600,flex:1,padding:16,gap:12}}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><Glow/></View>
      <View style={[styles.row,{justifyContent:'space-between'}]}>
        <Pressable accessibilityLabel="Workspace menu" onPress={()=>show(true)} style={styles.circle}><Equal color="white" size={23}/></Pressable>
        {page!=='Agent'&&<Text style={[styles.text,{fontFamily:'Bold',fontSize:18}]}>{page}</Text>}
        <Pressable accessibilityLabel="Workspace activity" style={styles.circle} onPress={()=>toggle(!expanded)}><Activity color={expanded?'#ff4054':'white'} size={21}/></Pressable>
      </View>
      {expanded&&<View style={{padding:12,gap:5,borderRadius:16,backgroundColor:'#211719'}}>
        <Text style={styles.text}>{name} · {state?.storage} · {state?.model?.replace('openai.','')}</Text>
        <Text style={styles.meta}>Selected files go to Bedrock. Tests run on AWS.</Text>
        <Text style={styles.meta}>/push saves a branch · /pr opens a draft PR</Text>
      </View>}
      <Modal transparent visible={menu} animationType="fade" onRequestClose={()=>show(false)}>
        <View style={{flex:1,backgroundColor:'#000a',flexDirection:'row'}}>
          <SafeAreaView style={{width:'78%',maxWidth:325,backgroundColor:'#100d10',padding:18,gap:8}}>
            <View style={[styles.row,{paddingVertical:16}]}><Cube size={32}/><Text numberOfLines={1} style={[styles.text,{flex:1,fontFamily:'Bold',fontSize:18}]}>{name}</Text>
              <Pressable accessibilityLabel="Close menu" hitSlop={12} onPress={()=>show(false)}><X color="white"/></Pressable></View>
            {pages.map(([p,Icon])=><Pressable key={p} disabled={busy||dirty&&p!=='Editor'} onPress={()=>navigate(p)} style={[styles.row,{gap:16,padding:15,borderRadius:16,backgroundColor:p===page?'#59121c':'transparent'}]}>
              <Icon color={p===page?'#ff5563':'#ddd'} size={21}/><Text style={[styles.text,{fontSize:16}]}>{p}</Text>
            </Pressable>)}
            <View style={{flex:1}}/>
            <Pressable disabled={busy||dirty} onPress={()=>navigate('Exit')} style={[styles.row,{paddingVertical:18}]}><ChevronLeft color="white"/><Text style={styles.text}>All workspaces</Text></Pressable>
          </SafeAreaView>
          <Pressable accessibilityLabel="Dismiss menu" style={{flex:1}} onPress={()=>show(false)}/>
        </View>
      </Modal>
      {!!(notice||(busy&&page!=='Agent')||dirty)&&<View style={styles.row}>{busy&&page!=='Agent'&&<ActivityIndicator size="small" color="#ff4357"/>}<Text style={styles.meta}>{busy?'Working…':notice||'Unsaved edits · Save before switching tabs'}</Text></View>}
      {page==='Files'&&<>
        <TextInput placeholder="Search files or enter a new path" placeholderTextColor="#aaa" style={styles.input} autoCapitalize="none" autoCorrect={false} value={query} onChangeText={search}/>
        {!!trimmedQuery&&!state?.paths.includes(trimmedQuery)&&<StudioButton busy={busy} label={'New file · '+trimmedQuery} onPress={()=>run('read',trimmedQuery)}/>}
        {!state?<View style={[styles.row,{paddingVertical:20,justifyContent:'center'}]}><ActivityIndicator size="small" color="#ff4357"/><Text style={styles.meta}>Loading files…</Text></View>:
        <FlatList
          data={filteredPaths}
          keyExtractor={p=>p}
          extraData={state.changed}
          style={{flex:1}}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          windowSize={7}
          removeClippedSubviews={Platform.OS!=='web'}
          renderItem={renderFileItem}
        />}
      </>}
      {page==='Editor'&&!path&&<View style={{flex:1,justifyContent:'center'}}><StudioButton busy={busy} label="Choose a file to edit" onPress={()=>navigate('Files')}/></View>}
      {page==='Editor'&&!!path&&<>
        <Text style={styles.meta}>{path}</Text>
        <TextInput multiline editable={!busy} style={[styles.input,styles.code,{flex:1,textAlignVertical:'top'}]} autoCorrect={false} autoCapitalize="none" value={draft} onChangeText={edit}/>
        <View style={styles.row}><StudioButton busy={busy} label="Reset" onPress={()=>edit(saved)} disabled={!dirty}/><StudioButton busy={busy} label="Save changes" onPress={()=>run('edit')} disabled={!dirty} primary/></View>
      </>}
      {page==='Agent'&&<>
        <ChatThread
          chatRef={chat}
          followRef={follow}
          history={state?.history||EMPTY_STRINGS}
          active={active}
          timelines={state?.timelines}
          worked={state?.worked}
          decision={state?.decision}
          busy={busy}
          running={running}
          id={id}
          session={session}
          name={name}
          progress={state?.progress||EMPTY_STRINGS}
          changedCount={state?.changed.length||0}
          firstChanged={state?.changed[0]}
          pr={state?.pr}
          lastPr={state?.lastPr}
          pushed={state?.pushed}
          freezeFollow={freezeFollow}
          onAnswer={answerChoice}
          onReview={reviewChanged}
        />
        {state?.pending&&!busy&&<View style={styles.row}>
          {!state.decision&&<StudioButton busy={busy} label="Resume task" onPress={()=>run('continue')} primary/>}
          <StudioButton busy={busy} label="Stop & keep edits" onPress={()=>run('stop')}/>
        </View>}
        {<View style={{flexDirection:'row',alignItems:'center',gap:10,borderRadius:32,borderWidth:1.3,borderColor:'#d42c40',padding:7,backgroundColor:'#211114',boxShadow:'0px -4px 22px #f0102928'}}>
          <TextInput multiline numberOfLines={1} accessibilityLabel="Message Redbox" editable={!busy&&!state?.pending} placeholder={running?'Working…':state?.decision?'Choose an option above':state?.pending?'Task paused':'Ask Redbox Agent…'} placeholderTextColor="#c6b9bc" value={task} onChangeText={ask}
            style={{color:'white',fontFamily:serif,fontSize:17,flex:1,minHeight:40,maxHeight:110,padding:9,paddingLeft:14,outlineWidth:0}}/>
          <Pressable accessibilityRole="button" accessibilityLabel="Send to agent" disabled={busy||!task.trim()||!state?.model||!!state.pending} onPress={()=>run('chat')} style={[styles.circle,{backgroundColor:task.trim()?'#dc162c':'transparent',borderWidth:0}]}>
            <ArrowUp size={23} color={task.trim()?'white':'#bc9fa4'}/>
          </Pressable>
        </View>}
      </>}
      {page==='Terminal'&&<Shell onDisconnect={registerDisconnect} id={id} session={session} output={output||state?.result?.output||''}/>}
      {page==='Review'&&<>
        <Text style={styles.meta}>{state?.pr?'Draft PR opened':state?.pending?'Task paused · Return to Agent to resume or stop':state?.pushed?'Last push · '+state.pushed:'Workspace edits · No branch pushed'}</Text>
        <ScrollView style={{flex:1}} contentContainerStyle={{gap:10}} showsVerticalScrollIndicator={false}>
          <Text style={[styles.text,{fontFamily:'Bold',fontSize:17}]}>{state?.changed.length||0} {state?.changed.length===1?'file':'files'} changed</Text>
          {state?.changed.map((p)=>{
            const patch=parsedPatches.get(p)||{lines:EMPTY_STRINGS,added:0,removed:0};
            const expandedFile=opened===p;
            const expandedLines=expandedFile?(fullDiff===p?patch.lines:patch.lines.slice(0,DIFF_PREVIEW_LIMIT)):EMPTY_STRINGS;
            return <View key={p} style={{borderRadius:16,borderWidth:1,borderColor:expandedFile?'#65303a':'#342e31',overflow:'hidden',backgroundColor:'#151416'}}>
              <Pressable accessibilityRole="button" accessibilityState={{expanded:expandedFile}} onPress={()=>{setFullDiff('');openFile(expandedFile?undefined:p);}} style={[styles.row,{padding:14,minHeight:54}]}>
                <FileCode2 color="#ff596d" size={18}/><Text numberOfLines={2} ellipsizeMode="middle" style={[styles.text,{flex:1}]}>{p}</Text>
                <Text style={{color:'#83dca5'}}>+{patch.added}</Text>
                <Text style={{color:'#ff8797'}}>−{patch.removed}</Text>
                <ChevronDown color="#bbb" size={17} style={{transform:[{rotate:expandedFile?'180deg':'0deg'}]}}/>
              </Pressable>
              {expandedFile&&<>
                <View style={{backgroundColor:'#0e0e10',paddingVertical:8}}>
                  {expandedLines.map((l,k)=><Text selectable key={k} style={[styles.code,{paddingHorizontal:10,fontSize:12,color:l.startsWith('+')?'#98edb8':l.startsWith('-')?'#ffa2aa':l.startsWith('@@')?'#9ba9cb':'#ccc',backgroundColor:l.startsWith('+')?'#112d21':l.startsWith('-')?'#37161c':'transparent'}]}>{l}</Text>)}
                  {patch.lines.length>DIFF_PREVIEW_LIMIT&&fullDiff!==p&&<Pressable accessibilityRole="button" onPress={()=>setFullDiff(p)} style={{padding:10,alignItems:'center'}}><Text style={{color:'#ff7f8b',fontFamily:'Bold',fontSize:13}}>Show all {patch.lines.length} lines</Text></Pressable>}
                </View>
                {!state.pr&&!state.pending&&<Pressable disabled={busy} onPress={()=>run('discard',p)} style={{padding:14,alignSelf:'flex-end'}}><Text style={{color:'#ff7f8b'}}>Discard file changes</Text></Pressable>}
              </>}
            </View>;
          })}
        </ScrollView>
        {state?.pr?<StudioButton busy={busy} label="Open draft PR" onPress={()=>Linking.openURL(state.pr!)}/>:state?.pending?<StudioButton busy={busy} label="Back to Agent" onPress={()=>go('Agent')}/>:!!state?.changed.length&&<>
          <TextInput accessibilityLabel="Pull request title" style={styles.input} value={title} onChangeText={rename} maxLength={120}/>
          <Text style={[styles.meta,{fontSize:12}]}>Continue editing after publishing. Your next push creates a new branch.</Text>
          <StudioButton busy={busy} label="Push branch & create draft PR" onPress={()=>run('publish')} disabled={!title.trim()||!state.diff} primary/>
        </>}
      </>}
      <View style={{flexDirection:'row',justifyContent:'space-evenly',paddingVertical:3}}>
        {pages.filter(([p])=>['Agent','Files','Review'].includes(p)).map(([p,Icon])=>
          <Pressable accessibilityRole="button" accessibilityLabel={p} accessibilityState={{selected:page===p}} key={p} disabled={busy||dirty} onPress={()=>navigate(p)} style={{width:76,height:44,borderRadius:24,alignItems:'center',justifyContent:'center',backgroundColor:page===p?'#37070e':'transparent',borderWidth:1,borderColor:page===p?'#881325':'transparent'}}>
            <Icon color="white" size={23} strokeWidth={1.8}/>
            {p==='Review'&&!!state?.changed.length&&<View style={{position:'absolute',right:17,top:7,width:8,height:8,borderRadius:5,backgroundColor:'#ff263e'}}/>}
          </Pressable>)}
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  circle:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:24,backgroundColor:'#ffffff09',borderWidth:1,borderColor:'#ffffff18'},
  row:{flexDirection:'row',alignItems:'center',gap:7,flexWrap:'wrap'},
  button:{padding:8,borderRadius:13,backgroundColor:'#262629',minHeight:42,justifyContent:'center'},
  input:{borderWidth:1,borderColor:'#48484c',borderRadius:14,padding:13,backgroundColor:'#17171a',color:'white'},
  text:{fontFamily:'Regular',color:'white',fontSize:14},
  meta:{fontFamily:'Regular',color:'#ccc',fontSize:13},
  code:{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',color:'#eee',fontSize:13,lineHeight:20},
});
const Timeline=memo(function Timeline({label,lines,live=false,freeze}:{label:string;lines:string[];live?:boolean;freeze:()=>void}){
  const [open,setOpen]=useState(false);
  const steps=useMemo(()=>lines.map(l=>l.split(' For long files')[0].replace(/\s*\(\d+ chars\)/g,'')).filter((l,i,a)=>l&&l!==a[i-1]),[lines]);
  return <View>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>{freeze();setOpen(!open);}} style={{flexDirection:'row',alignItems:'center',gap:9,minHeight:40}}>
      {live?<ActivityIndicator size="small" color="#ff4357"/>:<Terminal color="#ff5267" size={17}/>}
      <Text numberOfLines={2} style={[styles.meta,{flexShrink:1,color:'#d2bfc3',lineHeight:20}]}>{label}</Text>
      <ChevronDown color="#d17b86" size={15} style={{transform:[{rotate:open?'0deg':'-90deg'}]}}/>
    </Pressable>
    {open&&<View style={{marginLeft:8,borderLeftWidth:1,borderColor:'#67212e',paddingLeft:16,gap:13,paddingVertical:8}}>
      {(steps.length?steps:[live?'Waiting for the first step…':'No recorded file operations.']).map((l,k)=>
        <View key={k} style={{flexDirection:'row',gap:10}}>
          <Terminal color="#d55364" size={15} style={{marginTop:3}}/>
          <Text selectable style={[styles.meta,{flex:1,lineHeight:21,color:'#c2b7b9'}]}>{l}</Text>
        </View>)}
    </View>}
  </View>;
});
const Answer=memo(function Answer({text}:{text:string}){
  const parsedLines=useMemo(()=>{
    const message=text.replace('Saved for review. No Node.js tests detected.','Tests were not run.').replace('Stopped before publishing. No tests discovered. Use Run to verify manually.','No tests were found. Check your edits in Review.');
    return message.trim().split(/\n+/).map(line=>{
      const bullet=/^[-*•]\s+/.test(line);
      const note=/^(Tests were not run|Tests passed)/.test(line);
      const parts=line.replace(/^[-*•]\s+/,'').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
      return {bullet,note,parts};
    });
  },[text]);
  return <View style={{gap:7}}>{parsedLines.map((line,i)=>
    <View key={i} style={{flexDirection:'row',gap:10}}>
      {line.bullet&&<Text style={{color:'#ff5267',lineHeight:23}}>•</Text>}
      <Text selectable style={[styles.text,{flex:1,lineHeight:23,fontSize:line.note?13:15,color:line.note?'#bcaeb2':'#f2edef'}]}>
        {line.parts.map((part,k)=>part.startsWith('**')?<Text key={k} style={{fontFamily:'Bold'}}>{part.slice(2,-2)}</Text>:part.startsWith('`')?<Text key={k} style={{color:'#ff95a0',fontFamily:styles.code.fontFamily}}>{part.slice(1,-1)}</Text>:part)}
      </Text>
    </View>
  )}</View>;
});
const ChatThread=memo(function ChatThread({chatRef,followRef,history,active,timelines,worked,decision,busy,running,id,session,name,progress,changedCount,firstChanged,pr,lastPr,pushed,freezeFollow,onAnswer,onReview}:{
  chatRef:React.RefObject<React.ComponentRef<typeof ScrollView>|null>;
  followRef:React.MutableRefObject<boolean>;
  history:string[];active:string;timelines?:({seconds:number;lines:string[]}|null)[];worked?:{seconds:number;lines:string[]};
  decision?:Decision;busy:boolean;running:boolean;id:string;session:string;name:string;progress:string[];
  changedCount:number;firstChanged?:string;pr?:string;lastPr?:string;pushed?:string;
  freezeFollow:()=>void;onAnswer:(choice:string)=>void;onReview:()=>void;
}){
  const items=useMemo(()=>[...history,...(active?[active]:[])],[history,active]);
  return <ScrollView ref={chatRef} style={{flex:1}} showsVerticalScrollIndicator={false}
    nativeID="agent-thread" scrollEventThrottle={64}
    onScroll={({nativeEvent:e})=>{followRef.current=e.contentSize.height-e.layoutMeasurement.height-e.contentOffset.y<60;}}
    onContentSizeChange={()=>{if(followRef.current)chatRef.current?.scrollToEnd({animated:false});}}
    contentContainerStyle={{flexGrow:1,justifyContent:history.length||active?'flex-start':'center',gap:22,paddingVertical:16}}>
    {!history.length&&!active&&<View style={{alignItems:'center',gap:12}}>
      <View pointerEvents="none" style={{width:230,height:210,position:'absolute',top:-60}}><Glow cube/></View>
      <Cube size={82}/>
      <View style={[styles.row,{marginTop:-10}]}><Text style={{fontSize:31,fontFamily:serif,color:'white'}}>Hey there</Text><Sparkle fill="#ff1935" color="#ff1935" size={22}/></View>
      <Text style={{fontFamily:serif,fontSize:19,color:'#c8c1c3'}}>What would you like to work on?</Text>
    </View>}
    {items.map((line,i)=>{
      const work=timelines?.[(i-1)/2]??(!timelines&&!active&&i===history.length-1?worked:null);
      if(i%2===0)return <View key={i} style={{alignSelf:'flex-end',paddingHorizontal:16,paddingVertical:12,borderRadius:20,backgroundColor:'#43131c',maxWidth:'87%',marginTop:i?10:0}}>
        <Text selectable style={[styles.text,{fontSize:15,lineHeight:22}]}>{line}</Text>
      </View>;
      return <View key={i} style={{gap:9,paddingHorizontal:3}}>
        {work&&<Timeline label={'Worked for '+duration(work.seconds)} lines={work.lines} freeze={freezeFollow}/>}
        <Answer text={line}/>
      </View>;
    })}
    {decision&&!busy&&<DecisionCard key={decision.id} d={decision} name={name} answer={onAnswer}/>}
    {!!active&&!decision&&<LiveStatus running={running} busy={busy} id={id} session={session} progress={progress} freeze={freezeFollow}/>}
    {!!changedCount&&!active&&!pr&&<Pressable onPress={onReview} style={[styles.row,{backgroundColor:'#1c1619',padding:14,borderRadius:16,borderWidth:1,borderColor:'#3b282c'}]}>
      <FileCode2 size={19} color="#ff5164"/><Text numberOfLines={1} style={[styles.text,{flex:1}]}>{changedCount===1?firstChanged:changedCount+' files changed'}</Text><Text style={{color:'#ff7281',fontFamily:'Bold'}}>Review →</Text>
    </Pressable>}
    {!!pushed&&<Text selectable style={styles.meta}>Pushed branch · {pushed}</Text>}
    {!!(pr||lastPr)&&<Pressable accessibilityRole="button" disabled={busy} onPress={()=>Linking.openURL((pr||lastPr)!)} style={[styles.button,{alignItems:'center'},busy&&{opacity:.45}]}>
      <Text style={styles.text}>{pr?'Open draft PR':'Open previous PR'}</Text>
    </Pressable>}
  </ScrollView>;
});
