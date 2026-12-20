import { useState, type ReactNode } from 'react';
import { View, Text, Pressable, Modal, ScrollView, TextInput, Switch, StyleSheet, useWindowDimensions } from 'react-native';
import { Terminal, CodeXml, GitBranch, Layers, Zap, ArrowRight, Clock, Settings, Play, EllipsisVertical, ChevronRight, CircleCheck, Sparkle, X, Box } from 'lucide-react-native';
import Surface from './Surface';
import type { Workspace } from './Workspaces';

const tools = [['Terminal',Terminal],['Code Editor',CodeXml],['Git & PRs',GitBranch],['Logs',Layers]] as const;
const initialSessions = [
  {name:'redbox-web',task:'Implementing new dashboard',paused:false},
  {name:'api-service',task:'Running tests',paused:false},
];
const history = [
  {title:'Opened PR',detail:'redbox-web  •  Add dashboard layout',time:'2m ago'},
  {title:'Tests passed',detail:'api-service  •  12/12 tests',time:'8m ago'},
  {title:'Task completed',detail:'redbox-web  •  Fix API error handling',time:'15m ago'},
  {title:'Session started',detail:'api-service  •  Running tests',time:'20m ago'},
];
export function useAgentDemo() {
  const [sessions,setSessions] = useState(initialSessions);
  const [activity,setActivity] = useState(history);
  const [settings,setSettings] = useState({'Ask before edits':true,'Allow terminal':true,'Decision calls':true});
  const [model,setModel] = useState('Auto');
  const [dialog,open] = useState('');
  return {sessions,setSessions,activity,setActivity,settings,setSettings,model,setModel,dialog,open};
}

type Props = {
  demo:ReturnType<typeof useAgentDemo>;
  projects:Workspace[];
  scale:number;
  light:boolean;
  art:(x:number,y:number,w:number,h:number)=>ReactNode;
};
export default function Agents({demo,projects,scale:s,light,art}:Props) {
  const {width} = useWindowDimensions();
  const {sessions,setSessions,activity,setActivity,settings,setSettings,model,setModel,dialog,open} = demo;
  const available = projects.filter(p=>!p.archived);
  const active = sessions.filter(item=>available.some(p=>p.name===item.name));
  const [workspace,select] = useState(available[0]?.name || '');
  const selectedWorkspace = available.some(p=>p.name===workspace)?workspace:(available[0]?.name || '');
  const [task,setTask] = useState('');
  const [index,setIndex] = useState(0);
  const [event,setEvent] = useState(history[0]);
  const [code,setCode] = useState('export const app = "Redbox";');
  const [command,setCommand] = useState('');
  const [output,setOutput] = useState('Demo shell · Try pwd or ls');
  const ink = light?'#18181b':'white';
  const muted = light?'#52525b':'#c8c8cc';
  const red = light?'#c91422':'#ff2635';
  const session = active[index];
  const card = {borderWidth:1,borderRadius:15,borderColor:light?'#ddd':'#414144',
    backgroundColor:light?'white':'#141416',overflow:'hidden' as const};
  const background = !light && <Surface/>;
  const close = ()=>open('');
  function text(value:string,size:number,bold=false,color=ink,lines=1) {
    return <Text numberOfLines={lines} style={{fontFamily:bold?'Bold':'Regular',color,fontSize:size,letterSpacing:-0.02*size}}>{value}</Text>;
  }
  function record(title:string,detail:string) {
    setActivity([{title,detail,time:'Just now'},...activity].slice(0,30));
  }
  function submit() {
    if (!selectedWorkspace || !task.trim()) return;
    const next = {name:selectedWorkspace,task:task.trim(),paused:false};
    setSessions([next,...sessions.filter(item=>item.name!==selectedWorkspace)]);
    record('Task assigned',selectedWorkspace+'  •  '+next.task);
    setTask('');
    close();
  }
  function heading(title:string,Icon:typeof Clock) {
    return <View style={[styles.row,{marginTop:20,marginBottom:10,gap:10}]}>
      <Icon color={red} size={20}/>
      <View style={{flex:1}}>{text(title,17,true)}</View>
      <Pressable accessibilityRole="button" accessibilityLabel={'View all '+title} hitSlop={9} onPress={()=>open(title)} style={[styles.row,{minHeight:36}]}>
        {text('View All ',13,false,red)}<ArrowRight size={15} color={red}/>
      </Pressable>
    </View>;
  }
  function sessionRow(item:typeof initialSessions[number],i:number) {
    return <Pressable key={item.name} accessibilityRole="button" accessibilityLabel={'Manage '+item.name}
      onPress={()=>{setIndex(i);open('Session');}} style={[card,styles.row,{paddingHorizontal:14,paddingVertical:11,minHeight:62,gap:10,marginBottom:10}]}>
      {background}
      <View style={{width:40,alignItems:'center'}}>
        {item.name==='redbox-web'?art(73,1012,100,97):item.name==='api-service'?art(74,1237,100,97):<CodeXml color={ink} size={24}/>}
      </View>
      <View style={{flex:1,gap:4}}>
        <View style={[styles.row,{gap:8}]}>
          <View style={{flex:1}}>{text(item.name,15,true)}</View>
          <View style={[styles.row,{backgroundColor:item.paused?'#8883':'#0aad6233',borderRadius:24,paddingHorizontal:9,minHeight:26,gap:5}]}>
            {!item.paused && <Play fill={ink} color={ink} size={9}/>}{text(item.paused?'Paused':'Running',11.5,true)}
          </View>
          <EllipsisVertical color={ink} size={18}/>
        </View>
        <View style={[styles.row,{gap:6}]}>
          {light?<GitBranch color={ink} size={13}/>:art(215,1062,33,33)}
          <View style={{flex:1}}>{text('redbox/'+item.name+'  •  '+item.task,12,false,muted)}</View>
        </View>
      </View>
    </Pressable>;
  }
  function activityRow(item:typeof history[number],i:number) {
    const Icon = item.title==='Opened PR'?GitBranch:item.title==='Tests passed'?CircleCheck:Sparkle;
    return <Pressable key={i} accessibilityRole="button" onPress={()=>{setEvent(item);open('Activity details');}}
      style={[styles.row,{paddingHorizontal:14,gap:12,minHeight:56}]}>
      <View style={[styles.icon,{width:36,height:36,borderRadius:10}]}><Icon size={18} color={ink}/></View>
      <View style={[styles.row,{flex:1,minHeight:56,paddingVertical:8,borderTopWidth:i?1:0,borderColor:'#8885',gap:8}]}>
        <View style={{flex:1,gap:2}}>{text(item.title,14,true)}{text(item.detail,12,false,muted)}</View>
        {text(item.time,11.5,false,muted)}<ChevronRight size={16} color={ink}/>
      </View>
    </Pressable>;
  }
  function action(title:string,fn:()=>void,disabled=false) {
    return <Pressable accessibilityRole="button" disabled={disabled} onPress={fn}
      style={[styles.icon,{minHeight:46,borderRadius:13,opacity:disabled?0.5:1,backgroundColor:'#c21322'}]}>
      {text(title,15,true,'white')}
    </Pressable>;
  }
  const field = [styles.field,{color:ink}];
  const twoCol = width < 460;
  return <>
    <View style={{minHeight:82,justifyContent:'center',marginBottom:14}}>
      <View pointerEvents="none" style={{position:'absolute',right:-18,top:-8}}>
        {light?<Box size={68} color={red}/>:<View style={{overflow:'hidden',height:84*s/0.4,width:140*s/0.4}}>
          <View style={{transform:[{scale:0.74}],marginTop:-14,marginLeft:-26}}>{art(500,226,441,225)}</View>
        </View>}
      </View>
      <View style={{paddingRight:112}}>
        {text('Agents',24,true)}
        <View style={{marginTop:4}}>{text('Run, collaborate, and control the Redbox coding agent.',13,false,muted,2)}</View>
        <View style={{backgroundColor:red,width:38,height:3.5,borderRadius:8,marginTop:10}}/>
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Ask Redbox Agent" onPress={()=>open('Ask Redbox Agent')}
      style={[card,styles.row,{minHeight:72,borderColor:red,padding:14,gap:12}]}>
      <Surface red/>
      <View style={[styles.icon,{width:42,height:42,borderRadius:12,backgroundColor:'#ff202965'}]}><Zap size={22} color="white"/></View>
      <View style={{flex:1,paddingLeft:12,borderLeftWidth:1,borderColor:'#fff5',gap:2}}>
        {text('Ask Redbox Agent',16,true,'white')}{text('Give a task, fix an issue, or build a feature.',12.5,false,'#ffe1e2',2)}
      </View>
      <ArrowRight size={22} color="white"/>
    </Pressable>
    <View style={[styles.row,{flexWrap:'wrap',marginTop:16,gap:10}]}>
      {tools.map(([tool,Icon])=><Pressable key={tool} accessibilityRole="button" onPress={()=>open(tool)}
        style={[card,styles.icon,{flexBasis:twoCol?'47%':'22%',flexGrow:1,minHeight:70,paddingHorizontal:8,paddingVertical:10,gap:8,borderColor:tool==='Terminal'?red:card.borderColor}]}>
        {background}<Icon size={22} color={ink} strokeWidth={1.7}/>{text(tool,13,true)}
      </Pressable>)}
    </View>
    {heading('Active Sessions',Layers)}
    {active.slice(0,2).map(sessionRow)}
    {!active.length && text('No active sessions',13,false,muted)}
    {heading('Recent Activity',Clock)}
    <View style={[card,{paddingVertical:4}]}>{background}{activity.slice(0,3).map(activityRow)}</View>
    <Pressable accessibilityRole="button" accessibilityLabel="Agent Settings" onPress={()=>open('Agent Settings')}
      style={[card,styles.row,{marginTop:16,minHeight:64,paddingHorizontal:14,paddingVertical:10,gap:12}]}>
      {background}
      <View style={[styles.icon,{width:40,height:40,borderRadius:11}]}><Settings color={ink} size={20}/></View>
      <View style={{flex:1,gap:2}}>{text('Agent Settings',14.5,true)}{text('Model, permissions, tools, and call preferences',12,false,muted)}</View>
      <ChevronRight color={ink} size={18}/>
    </Pressable>
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <ScrollView keyboardShouldPersistTaps="handled" style={[card,{width:'94%',maxWidth:460,maxHeight:'85%',flexGrow:0}]}
          contentContainerStyle={{padding:18,gap:14}}>
          <View style={[styles.row,{justifyContent:'space-between'}]}>
            {text(dialog,18,true)}<Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={close}><X color={ink}/></Pressable>
          </View>
          {dialog==='Ask Redbox Agent' && <>
            {text('Demo workspace',14)}
            {available.map(p=><Pressable key={p.id||p.name} onPress={()=>select(p.name)} style={[styles.field,{borderColor:selectedWorkspace===p.name?red:'#8886'}]}>
              {text((p.name===selectedWorkspace?'✓  ':'')+p.name,14.5)}
            </Pressable>)}
            {!available.length && text('Restore a workspace to assign a task.',14,false,muted,2)}
            <TextInput value={task} onChangeText={setTask} multiline accessibilityLabel="Task" placeholder="Describe a task…" placeholderTextColor="#888" style={field}/>
            {action('Assign demo task',submit,!selectedWorkspace||!task.trim())}
          </>}
          {dialog==='Active Sessions' && (active.length?active.map(sessionRow):text('No active sessions',14,false,muted))}
          {dialog==='Session' && session && <>
            {text(session.name,17,true)}<Text style={{color:ink,fontSize:14.5}}>{session.task}</Text>
            {action(session.paused?'Resume':'Pause',()=>{
              setSessions(sessions.map(item=>item===session?{...item,paused:!item.paused}:item));
              record(session.paused?'Session resumed':'Session paused',session.name);
              close();
            })}
            {action('End session',()=>{
              setSessions(sessions.filter(item=>item!==session));
              record('Session ended',session.name);
              close();
            })}
          </>}
          {dialog==='Recent Activity' && activity.map(activityRow)}
          {dialog==='Activity details' && <>{text(event.title,16,true)}<Text style={{color:ink,fontSize:14.5}}>{event.detail}</Text>{text(event.time,13,false,muted)}</>}
          {dialog==='Logs' && activity.map((item,i)=><Text key={i} style={{color:ink,fontSize:13.5,lineHeight:20}}>{item.time} · {item.title} · {item.detail}</Text>)}
          {dialog==='Git & PRs' && activity.filter(item=>item.title==='Opened PR').map(activityRow)}
          {dialog==='Terminal' && (settings['Allow terminal']?<>
            <Text style={{color:ink,fontSize:14}}>{output}</Text>
            <TextInput accessibilityLabel="Demo command" value={command} onChangeText={setCommand} style={field}/>
            {action('Run demo command',()=>{
              setOutput(command.trim()==='pwd'?'/demo/redbox-web':command.trim()==='ls'?'index.ts':'Available commands: pwd, ls');
              setCommand('');
            })}
          </>:text('Terminal disabled in Agent Settings',14,false,muted))}
          {dialog==='Code Editor' && <>
            {text('redbox-web / index.ts · Demo',14)}
            <TextInput style={[field,{minHeight:120,textAlignVertical:'top'}]} multiline value={code} onChangeText={setCode}/>
            {action('Save demo file',()=>{record('Saved file','redbox-web  •  index.ts');close();})}
          </>}
          {dialog==='Agent Settings' && <>
            {text('Demo model',14)}
            {['Auto','Claude Sonnet 4.6','Amazon Ergo 1.0'].map(value=><Pressable key={value} style={styles.field} onPress={()=>setModel(value)}>
              {text((model===value?'✓  ':'')+value,14.5)}
            </Pressable>)}
            {Object.entries(settings).map(([key,value])=><View key={key} style={[styles.row,{justifyContent:'space-between',minHeight:44}]}>
              {text(key,14.5)}<Switch accessibilityLabel={key} value={value} onValueChange={enabled=>setSettings({...settings,[key]:enabled})}/>
            </View>)}
          </>}
        </ScrollView>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center'},
  icon:{justifyContent:'center',alignItems:'center',backgroundColor:'#8882'},
  overlay:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#000a'},
  field:{borderWidth:1,borderColor:'#8886',padding:12,borderRadius:12,fontSize:15,minHeight:44},
});
