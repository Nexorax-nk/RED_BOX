import {AgentHub} from './AgentHub';
import {useGithub} from '../lib/github';
import { router } from 'expo-router';
import { useDemo } from '../lib/demo';
import Agents, { useAgentDemo } from './Agents';
import Workspaces from './Workspaces';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, useColorScheme, View, Text, Pressable, Image, ScrollView, StyleSheet, Modal, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Surface from './Surface';
import Profile from "./Profile";
import { Box, Settings, Bell, User, ArrowRight, Plus, CodeXml, MonitorPlay, GitPullRequest, Phone, Layers, ChevronRight, Cpu, Keyboard, House, Sparkles, Play, Square, X } from 'lucide-react-native';

const shortcuts = [
  ['Run Agent', CodeXml], ['Preview', MonitorPlay], ['Create PR', GitPullRequest], ['Agent Call', Phone],
] as const;
const tabs = [['Home', House], ['Workspaces', Layers], ['Agents', Sparkles], ['Profile', User]] as const;

const descriptions: Record<string,string> = {
  'Run Agent':'Review the latest changes in redbox-web and run its tests.',
  Preview:'redbox-web  /  main\nLocal demo · No live deployment connected.',
  'Create PR':'Draft pull request\nredbox-web · demo-fix → main',
  'Agent Call':'Incoming decision · redbox-web\nShould the agent preserve existing sessions?',
  Notifications:'redbox-web is running on main.',
};

export default function Home({exit}:{exit:()=>void}) {
  const {width} = useWindowDimensions();
  const frameW = Math.min(width, 540);
  const s = Math.min(Math.max(frameW / 941, 0.38), 0.48);
  const pad = width < 360 ? 14 : 18;
  const compact = frameW < 350;
  const {tab,setTab,projects,setProjects,profile,setProfile,revision,reset} = useDemo();
  const [panel,setPanel] = useState('');
  const account=useGithub(state=>state.account);
  const demo = useAgentDemo();
  const [unread,setUnread] = useState(true);
  const [dialog,open] = useState('');
  const systemTheme = useColorScheme();
  const light = profile.theme==='Light' || (profile.theme==='System' && systemTheme==='light');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [tab, revision]);
  function navigate(destination:string) {
    if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
    open('');
    setTab(destination);
  }
  const selected = projects.find(p=>(p.id||p.name)===panel);
  const red = '#ff202e';
  const bg = light ? '#f4f4f6' : '#0d0d0f';

  function label(value:string,size:number,bold=false,color='#fafafa') {
    return <Text numberOfLines={1} style={{fontSize:size, fontFamily:bold?'Bold':'Regular',
      letterSpacing:-size*0.02,color}}>{value}</Text>;
  }
  function art(x:number,y:number,a:number,b:number) {
    return <View style={{width:a*s,height:b*s,overflow:'hidden'}}>
      <Image fadeDuration={0} accessible={false} source={require('../../assets/dashboard.png')}
        style={{position:'absolute',left:-x*s,top:-y*s,width:941*s,height:1672*s}}/>
    </View>;
  }
  function tile(name:string,content:ReactNode,action:()=>void,tileStyle:object,active=false) {
    return <Pressable key={name} accessibilityRole="button" accessibilityLabel={name} onPress={action}
      style={({pressed})=>[styles.tile,tileStyle,{
        borderColor:active?'#ec2430':'#414144',opacity:pressed?0.72:1}]}>
      <Surface red={active}/>{content}
    </Pressable>;
  }
  const renderActions = () => <View style={[styles.shortcuts,{flexWrap:compact?'wrap':'nowrap'}]}>
    {shortcuts.map(([name,Icon],i)=>tile(name,<>
      <Icon size={i===0?25:22} strokeWidth={1.8} color={i===0?red:'white'}/>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}
        style={{fontSize:11.5,fontFamily:'Bold',color:'#fafafa',textAlign:'center'}}>{name}</Text>
    </>,()=>{if (name==="Run Agent") {navigate("Agents");demo.open("Ask Redbox Agent");} else setPanel(name);},
    [compact?styles.shortcutHalf:styles.shortcutFlex],false))}
  </View>;

  return <SafeAreaView style={[styles.screen,{backgroundColor:bg}]}>
    <StatusBar style={light?'dark':'light'}/>
    <View style={styles.shell}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:pad,paddingTop:8,paddingBottom:20}}>
        <View style={[styles.row,{marginBottom:tab==='Profile'?10:18}]}>
          {light?<View style={styles.brandRow}><Box color={red} size={26}/>{label(' red',21,true,'#151515')}{label('box',21,true,red)}</View>:art(49,99,265,85)}
          <View style={[styles.brandRow,{gap:10}]}>
            {tile('Notifications',<>
              <Bell color="white" size={20}/>
              {!account && profile.notifications && unread && <View style={styles.unreadDot}/>}
            </>,()=>{setUnread(false);setPanel('Notifications');},{width:44,height:44,borderRadius:13})}
            {tab==='Profile'?tile('Settings',<Settings color='white' size={20}/>,()=>open('Settings'),{width:44,height:44,borderRadius:13}):tile('Account',<User color="white" size={20}/>,()=>setTab('Profile'),{width:44,height:44,borderRadius:13})}
          </View>
        </View>
        {tab==='Home' && <>
          <View style={styles.greetingBox}>
            <View pointerEvents="none" style={{position:'absolute',right:-pad,top:0}}>
              {light?<Box color={red} size={86}/>:art(499,226,441,225)}
            </View>
            <View style={{paddingRight:128}}>
              {label('Hey, '+profile.name.split(' ')[0].slice(0,10)+' 👋',26,true,light?'#151515':'white')}
              <View style={{marginTop:2}}>{label('Ready to build?',15,false,light?'#555':'#bababc')}</View>
              <View style={[styles.accentBar,{backgroundColor:red}]}/>
            </View>
          </View>
        </>}
        {tab==='Home' && tile('New Workspace',
          <View style={styles.ctaInner}>
            <View style={[styles.plus,{width:44,height:44,borderRadius:12}]}><Plus size={24} color="white"/></View>
            <View style={styles.ctaText}>
              {label('New Workspace',17,true)}
              {label('Import a repo & start coding',12.5,false,'#ffe1e2')}
            </View>
            <View style={[styles.plus,{width:36,height:36,borderRadius:11}]}><ArrowRight size={20} color="white"/></View>
          </View>,()=>router.push('/new-workspace'),styles.ctaTile,true)}
        {tab==='Home' && !account && renderActions()}
        {tab==='Agents' && account && <AgentHub session={account.session} light={light}/>}
        {tab==='Agents' && !account && <Agents demo={demo} projects={projects} scale={s} light={light} art={art}/>}
        {tab==='Home' && <>
          <View style={[styles.row,{marginTop:24,marginBottom:12}]}>
            <View style={[styles.brandRow,{gap:8}]}>
              <Layers color={red} size={20}/>{label('Workspaces',18,true,light?'#151515':'white')}
            </View>
            {tab==='Home' && <Pressable accessibilityRole="button" hitSlop={10} style={[styles.brandRow,{minHeight:36}]} onPress={()=>setTab('Workspaces')}>
              {label('View All ',13,true,red)}<ArrowRight color={red} size={15}/>
            </Pressable>}
          </View>
          {account&&!projects.some(p=>!p.archived)&&<Text style={{fontSize:13,fontFamily:'Regular',color:light?'black':'#ccc'}}>Choose New Workspace to open a repository.</Text>}
          {projects.filter(p=>!p.archived).slice(0,2).map(p=><View key={p.id||p.name} style={{marginBottom:10}}>
            {tile(p.id||p.name,<View style={styles.wsOuter}>
              <View style={styles.wsTop}>
                {p.name==="redbox-web"?art(73,1012,100,97):p.name==="api-service"?art(74,1237,100,97):<View style={styles.wsFallbackIcon}><CodeXml color={red} size={24}/></View>}
                <View style={{flex:1,gap:4}}>
                  <View style={styles.row}>
                    <View style={{flex:1,paddingRight:8}}>{label(p.name,15.5,true)}</View>
                    <View style={[styles.brandRow,{gap:6}]}>
                      <View style={styles.pill}>
                        {p.running?<Play fill="white" color="white" size={10}/>:<Square fill="white" color="white" size={9}/>}
                        {label(p.running?(account?'Open':'Running'):'Stopped',11.5,true)}
                      </View>
                      <ChevronRight color="white" size={18}/>
                    </View>
                  </View>
                  <View style={[styles.brandRow,{gap:6}]}>
                    {art(215,1062,33,33)}
                    <View style={{flex:1}}>{label((p.source===null?'Blank workspace':p.source?.includes('/')?p.source:'redbox/'+(p.source??p.name))+'  •  '+p.branch,12,false,'#d2d2d5')}</View>
                  </View>
                </View>
              </View>
              {!account && p.running && <View style={styles.metrics}>
                <Cpu color="#ddd" size={15}/>{label('CPU 24%',12,false,'#ddd')}
                <View style={styles.metricDivider}/>
                <Keyboard color="#ddd" size={15}/>{label('RAM 1.2 GB',12,false,'#ddd')}
              </View>}
            </View>,()=>p.running?router.push({pathname:'/workspace',params:p.id?{name:p.name,id:p.id}:{name:p.name}}):setPanel(p.id||p.name),styles.wsTile)}
          </View>)}
        </>}
        {tab==='Workspaces' && <Workspaces projects={projects} update={setProjects} scale={s} light={light} art={art}/>}
        {tab==='Profile' && <Profile profile={profile} update={setProfile} light={light} scale={s}
          projects={projects.map(p=>p.name)} navigate={navigate} exit={()=>{reset();exit();}} dialog={dialog} open={open} art={art}/>}
      </ScrollView>
      <View style={[styles.nav,{marginHorizontal:pad}]}>
        {tabs.map(([name,Icon])=><Pressable key={name} accessibilityRole="tab" accessibilityState={{selected:tab===name}}
          style={[styles.tile,styles.navTab,{borderColor:tab===name?red:'transparent'}]} onPress={()=>navigate(name)}>
          {tab===name && <Surface red/>}
          <Icon size={20} color="white"/>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.navLabel}>{name}</Text>
        </Pressable>)}
      </View>
      <Modal visible={!!panel} transparent animationType="fade" onRequestClose={()=>setPanel('')}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.row}>
              {label(selected?selected.name:panel,19,true)}
              <Pressable accessibilityLabel="Close" hitSlop={15} onPress={()=>setPanel('')}><X size={24} color="white"/></Pressable>
            </View>
            <Text style={styles.copy}>{selected ? (selected.source===null?'Blank workspace':selected.source?.includes('/')?selected.source:'redbox/'+(selected.source??selected.name))+' · '+selected.branch :
              panel==='Notifications' && !profile.notifications?'Notifications are turned off.':account?'No new notifications.':descriptions[panel]}</Text>
            {selected && <Pressable style={styles.action} onPress={()=>{
              setProjects(projects.map(p=>p===selected?{...p,running:!p.running}:p));
              setPanel('');
            }}>{label(selected.running?'Stop workspace':'Start workspace',15,true)}</Pressable>}
          </View>
        </View>
      </Modal>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen:{flex:1},
  shell:{flex:1,width:'100%',maxWidth:540,alignSelf:'center'},
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  brandRow:{flexDirection:'row',alignItems:'center'},
  unreadDot:{position:'absolute',top:8,right:9,width:8,height:8,borderRadius:8,backgroundColor:'#ff202e'},
  greetingBox:{minHeight:92,justifyContent:'center',marginBottom:14},
  accentBar:{width:38,height:3.5,borderRadius:4,marginTop:10},
  tile:{borderWidth:1,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  ctaTile:{width:'100%',minHeight:72,padding:14,borderRadius:16},
  ctaInner:{width:'100%',flexDirection:'row',alignItems:'center',gap:12},
  ctaText:{flex:1,borderLeftWidth:1,borderColor:'#ffffff44',paddingLeft:12,gap:2},
  plus:{backgroundColor:'#f21b263f',borderColor:'#ff556066',borderWidth:1,alignItems:'center',justifyContent:'center'},
  shortcuts:{flexDirection:'row',gap:10,marginTop:16},
  shortcutFlex:{flex:1,minHeight:74,borderRadius:14,paddingHorizontal:4,paddingVertical:10,gap:6},
  shortcutHalf:{width:'48%',flexGrow:1,minHeight:72,borderRadius:14,paddingHorizontal:8,paddingVertical:10,gap:6},
  wsTile:{width:'100%',padding:14,borderRadius:15,alignItems:'stretch'},
  wsOuter:{width:'100%'},
  wsTop:{flexDirection:'row',alignItems:'center',gap:12},
  wsFallbackIcon:{width:40,height:40,borderRadius:10,backgroundColor:'#262629',alignItems:'center',justifyContent:'center'},
  pill:{flexDirection:'row',alignItems:'center',justifyContent:'center',height:28,paddingHorizontal:10,borderRadius:20,borderWidth:1,borderColor:'#434345',backgroundColor:'#ffffff10',gap:5},
  metrics:{borderTopWidth:1,borderColor:'#383839',flexDirection:'row',alignItems:'center',marginTop:12,paddingTop:10,gap:8},
  metricDivider:{width:1,height:14,backgroundColor:'#494949',marginHorizontal:8},
  nav:{flexDirection:'row',alignItems:'center',padding:6,marginTop:4,marginBottom:8,gap:6,borderRadius:20,backgroundColor:'#121214',borderWidth:1,borderColor:'#38383a'},
  navTab:{flex:1,minHeight:54,borderRadius:15,paddingVertical:6,paddingHorizontal:4,gap:4},
  navLabel:{fontSize:11.5,fontFamily:'Regular',color:'#fafafa'},
  overlay:{flex:1,backgroundColor:'#000b',alignItems:'center',justifyContent:'center'},
  sheet:{width:'90%',maxWidth:420,padding:24,borderRadius:24,backgroundColor:'#202023',gap:18},
  copy:{color:'#ddd',fontFamily:'Regular',fontSize:15,lineHeight:22},
  action:{backgroundColor:'#c7101c',marginTop:8,borderRadius:14,minHeight:48,padding:14,alignItems:'center',justifyContent:'center'},
});








