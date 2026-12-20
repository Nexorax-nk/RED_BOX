import { request, useGithub } from '../lib/github';
import Surface from './Surface';
import { Cube } from './ChatArt';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, View, Text, Pressable, TextInput, Modal, Switch, StyleSheet, ScrollView } from 'react-native';
import { Activity, Box, Bell, Palette, Moon, Sun, Monitor, LogOut, Layers, GitPullRequest, GitBranch, Mic, RefreshCw, ShieldCheck, Sparkles, Terminal, Coins, ChevronRight, Pencil, CodeXml, X } from 'lucide-react-native';

type QuotaBucket = { used: number; limit: number; remaining: number; resetAt: number | null };
type JudgeUsage = { expires: number; agent: QuotaBucket; compute: QuotaBucket; voice: QuotaBucket };
const usageCache = new Map<string, JudgeUsage | null>();
const expiryFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export const defaults = {name:'Naveen Kumar', role:'Developer', notifications:true, theme:'Dark', connected:true};
type Props = {
  profile:typeof defaults;
  update:(value:typeof defaults)=>void;
  scale:number;
  light:boolean;
  projects:string[];
  navigate:(tab:string)=>void;
  exit:()=>void;
  dialog:string;
  open:(title:string)=>void;
  art:(x:number,y:number,w:number,h:number)=>React.ReactNode;
};

export default function Profile({profile,update,scale:s,light,projects,navigate,exit,dialog,open,art}:Props) {
  const [name,setName] = useState(profile.name);
  const [role,setRole] = useState(profile.role);
  const ink = light?'#18181b':'#fafafa';
  const muted = light?'#52525b':'#c1c1c7';
  const line = light?'#d8d8dd':'#39393d';
  const card = {backgroundColor:light?'#fff':'#19191b',borderColor:line,borderWidth:1,borderRadius:16,overflow:'hidden' as const};
  const red = light?'#c41022':'#ff293b';
  const initials = profile.name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase() || '?';
  const {account,repos,refresh,loading,error}=useGithub();
  const isJudgeBuild = process.env.EXPO_PUBLIC_JUDGE === '1';
  const [usageState, setUsageState] = useState<{ session: string; data: JudgeUsage | null }>();
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageError, setUsageError] = useState('');
  const syncUsage = useCallback(async () => {
    if (!account) return;
    setUsageLoading(true);
    setUsageError('');
    try {
      const data = await request('usage', account.session);
      const next: JudgeUsage | null = data?.judge ?? null;
      usageCache.set(account.session, next);
      setUsageState({ session: account.session, data: next });
    } catch (e) {
      setUsageError(e instanceof Error ? e.message : 'Could not load quotas.');
    } finally {
      setUsageLoading(false);
    }
  }, [account]);
  useEffect(() => {
    if (!account) return;
    const controller = new AbortController();
    request('usage', account.session, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const next: JudgeUsage | null = data?.judge ?? null;
        usageCache.set(account.session, next);
        setUsageState({ session: account.session, data: next });
        setUsageError('');
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setUsageError(e instanceof Error ? e.message : 'Could not load quotas.');
        }
      });
    return () => controller.abort();
  }, [account]);
  const usage = account
    ? (usageState?.session === account.session ? usageState.data : usageCache.get(account.session))
    : undefined;
  const repositories = account?repos.map(r=>r.name): [...new Set([...projects,'demo-app','mobile-ui','docs','cli','design-system','worker'])];
  const pullRequests = [
    'Update dashboard layout', 'Handle API timeouts', 'Improve onboarding', 'Add profile settings',
    'Document setup', 'Fix CLI output', 'Refine color tokens', 'Retry failed jobs',
    'Align workspace cards', 'Validate requests', 'Add sample data', 'Fix tab icons',
  ];
  const balance = '$260.00';
  const text = (value:string,size:number,bold=false,color=ink,lines=1) =>
    <Text numberOfLines={lines} style={{fontFamily:bold?'Bold':'Regular',fontSize:size,color}}>{value}</Text>;
  const close = ()=>open('');
  const heading = (title:string)=><View style={{marginTop:20,marginBottom:8}}>{text(title,16,true)}</View>;
  function button(title:string, action:()=>void) {
    return <Pressable accessibilityRole="button" onPress={action} style={({pressed})=>[styles.button,{opacity:pressed?0.65:1}]}>
      <Text style={styles.white}>{title}</Text>
    </Pressable>;
  }
  function toggle() {
    return <Switch accessibilityLabel="Notifications enabled" value={profile.notifications}
      trackColor={{true:'#f62034',false:'#777'}} thumbColor="#ffffff"
      onValueChange={notifications=>update({...profile,notifications})}/>;
  }
  function themes() {
    return <View style={[styles.row,{width:'100%',padding:4,gap:4,borderRadius:12,backgroundColor:light?'#eee':'#232326'}]}>
      {([['Dark',Moon],['Light',Sun],['System',Monitor]] as const).map(([theme,Icon])=>{
        const active = profile.theme===theme;
        return <Pressable key={theme} accessibilityRole="radio" accessibilityLabel={theme}
          accessibilityState={{checked:active}} onPress={()=>update({...profile,theme})}
          style={[styles.row,{flex:1,minHeight:40,borderWidth:1,borderRadius:10,
            borderColor:active?red:'transparent',backgroundColor:active?'#ef142520':'transparent',gap:6}]}>
          <Icon color={ink} size={15}/><Text style={{fontFamily:active?'Bold':'Regular',fontSize:13,color:ink}}>{theme}</Text>
        </Pressable>;
      })}
    </View>;
  }
  function row(title:string,subtitle:string,icon:React.ReactNode,control?:React.ReactNode) {
    const content = <>
      <View style={[styles.row,{width:32}]}>{icon}</View>
      <View style={{flex:1,gap:2}}>{text(title,14.5,true)}{text(subtitle,12.5,false,muted)}</View>
      {control || <ChevronRight color={ink} size={18}/>}
    </>;
    const style = [styles.row,{minHeight:58,paddingVertical:10,gap:12}];
    return control ? <View style={style}>{content}</View> :
      <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={()=>open(title)} style={style}>{content}</Pressable>;
  }
  const divider = <View style={{height:1,backgroundColor:line}}/>;
  const edit = ()=>{
    setName(profile.name);
    setRole(profile.role);
    open('Edit Profile');
  };
  return <>
    {text('Profile',24,true)}
    <View style={{marginTop:4}}>{text('Manage your account and preferences.',13.5,false,muted,2)}</View>
    <View style={{backgroundColor:red,height:3.5,width:38,borderRadius:6,marginTop:10,marginBottom:18}}/>
    <View style={[card,{borderColor:'#99323a',borderRadius:18,backgroundColor:light?'#fff5f5':'#1b1215'}]}>
      <View pointerEvents="none" style={{position:'absolute',right:-10,top:-10,opacity:light?0.16:0.42}}>
        {light?<Box size={95} color={red}/>:<Cube size={92}/>}
      </View>
      <View style={{padding:16,gap:12}}>
        <View style={[styles.row,{justifyContent:'space-between',alignItems:'flex-start',gap:12}]}>
          <View style={[styles.row,{gap:12,flex:1}]}>
            <View style={[styles.row,{width:56,height:56,borderRadius:28,borderWidth:2,borderColor:red,backgroundColor:'#47151a'}]}>
              {account?.avatar?<Image source={{uri:account.avatar}} style={{width:'100%',height:'100%',borderRadius:28}}/>:text(initials,19,true,'white')}
            </View>
            <View style={{flex:1,gap:4}}>
              {text(profile.name,17.5,true)}
              <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
                {light?<GitBranch size={14} color={ink}/>:art(215,1062,33,33)}
                <View style={{flex:1}}>{text(account?.login??(profile.connected?'naveen-dev':'Disconnected'),13,false,muted)}</View>
              </View>
              <View style={[styles.row,{alignSelf:'flex-start',paddingHorizontal:10,minHeight:26,gap:6,borderRadius:14,backgroundColor:'#88888830',marginTop:2}]}>
                <CodeXml color={red} size={14}/><View style={{flexShrink:1}}>{text(profile.role,12,true)}</View>
              </View>
            </View>
          </View>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={edit}
            style={[styles.row,{minHeight:36,gap:6,paddingHorizontal:10,borderWidth:1,borderColor:'#826769',borderRadius:10,backgroundColor:card.backgroundColor}]}>
            <Pencil size={13} color={ink}/>{text('Edit',12.5,true)}
          </Pressable>
        </View>
      </View>
      {divider}
      <View style={[styles.row,{minHeight:64}]}>
        {([['Workspaces',Layers,projects.length],['Repositories',GitBranch,profile.connected?repositories.length:0],['Pull Requests',GitPullRequest,account?'↗':profile.connected?pullRequests.length:0]] as const).map(([title,Icon,count],i)=>
          <Pressable key={title} accessibilityRole="button" accessibilityLabel={title} style={[styles.row,{flex:1,paddingVertical:10,paddingHorizontal:6,gap:8,borderLeftWidth:i?1:0,borderColor:line}]}
            onPress={()=>title==='Workspaces'?navigate(title):open(profile.connected?title:'Connected Accounts')}>
            {title==='Repositories' && !light ? art(215,1062,33,33) : <Icon color={ink} size={17}/>}
            <View style={{flexShrink:1}}>
              {text(String(count),15,true)}
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{fontFamily:'Regular',fontSize:11,color:muted}}>{title}</Text>
            </View>
          </Pressable>)}
      </View>
    </View>
    {account && (usage !== null || isJudgeBuild) && <>
      <View style={[styles.row,{justifyContent:'space-between',marginTop:20,marginBottom:8}]}>
        {text('Daily Review Quotas',16,true)}
        <Pressable accessibilityRole="button" accessibilityLabel="Refresh review quotas" hitSlop={8} disabled={usageLoading}
          onPress={()=>void syncUsage()} style={[styles.row,{gap:5,paddingHorizontal:10,minHeight:30,borderRadius:16,backgroundColor:light?'#ececef':'#232327',opacity:usageLoading?0.6:1}]}>
          {usageLoading?<ActivityIndicator size="small" color={red}/>:<RefreshCw size={12.5} color={red}/>}
          {text(usageLoading?'Syncing':'Refresh',12,true,red)}
        </Pressable>
      </View>
      <View style={[card,{padding:15,gap:12,borderColor:light?'#e2d4d6':'#44262b'}]}>
        <View style={[styles.row,{justifyContent:'space-between',gap:10}]}>
          <View style={[styles.row,{gap:9,flex:1,justifyContent:'flex-start'}]}>
            <View style={[styles.row,{width:34,height:34,borderRadius:10,backgroundColor:light?'#fee2e4':'#3a141a'}]}>
              <Activity size={18} color={red}/>
            </View>
            <View style={{flex:1,gap:1}}>
              {text('Per-Account Limits',14.5,true)}
              {text(usage?.expires?'Access until '+expiryFmt.format(usage.expires):'24h rolling allowance per GitHub user',11.5,false,muted)}
            </View>
          </View>
          <View style={[styles.row,{paddingHorizontal:9,minHeight:24,borderRadius:14,gap:5,backgroundColor:light?'#dcfce7':'#0d3a22',borderWidth:1,borderColor:light?'#86efac':'#1f7a48'}]}>
            <View style={{width:6,height:6,borderRadius:3,backgroundColor:'#22c55e'}}/>
            {text('Active',11,true,light?'#166534':'#86efac')}
          </View>
        </View>
        {divider}
        {usage ? <>
          {([
            ['AI Agent Runs', Sparkles, usage.agent],
            ['Compute & Bash', Terminal, usage.compute],
            ['Voice Prompts', Mic, usage.voice],
          ] as const).map(([label, Icon, stat]) => {
            const pct = stat.limit > 0 ? Math.min(100, Math.round((stat.used / stat.limit) * 100)) : 0;
            const low = stat.remaining === 0;
            const warn = !low && stat.remaining <= Math.ceil(stat.limit * 0.25);
            const barColor = low ? '#ef4444' : warn ? '#f59e0b' : red;
            const pillBg = low ? (light?'#fee2e2':'#431418') : warn ? (light?'#fef3c7':'#3d2b0d') : (light?'#dcfce7':'#0f3520');
            const pillFg = low ? (light?'#b91c1c':'#fca5a5') : warn ? (light?'#b45309':'#fcd34d') : (light?'#15803d':'#86efac');
            return <View key={label} style={{gap:6}}>
              <View style={[styles.row,{justifyContent:'space-between',gap:8}]}>
                <View style={[styles.row,{gap:8,flex:1,justifyContent:'flex-start'}]}>
                  <View style={[styles.row,{width:26,height:26,borderRadius:8,backgroundColor:light?'#f4f4f6':'#26262a'}]}>
                    <Icon size={14} color={ink}/>
                  </View>
                  <View style={{flex:1}}>{text(label,13.5,true)}</View>
                </View>
                <View style={[styles.row,{gap:7}]}>
                  {text(stat.used+' / '+stat.limit,12.5,true,ink)}
                  <View style={{paddingHorizontal:7,paddingVertical:2,borderRadius:10,backgroundColor:pillBg}}>
                    <Text style={{fontFamily:'Bold',fontSize:11,color:pillFg}}>{stat.remaining+' left'}</Text>
                  </View>
                </View>
              </View>
              <View style={{height:6,borderRadius:6,backgroundColor:light?'#e5e7eb':'#28282d',overflow:'hidden'}}>
                <View style={{height:'100%',width:pct+'%',borderRadius:6,backgroundColor:barColor}}/>
              </View>
              {!!stat.resetAt && text('Resets at '+timeFmt.format(stat.resetAt),11,false,muted)}
            </View>;
          })}
          {divider}
          {text('Quotas are isolated per GitHub account so your tests never use another reviewer’s allowance.',11.5,false,muted,2)}
        </> : usageError ? <View style={{gap:8}}>
          {text(usageError,12.5,false,red,2)}
          {button('Retry quota check',()=>void syncUsage())}
        </View> : <View style={[styles.row,{gap:8,paddingVertical:6,justifyContent:'flex-start'}]}>
          <ActivityIndicator size="small" color={red}/>
          {text('Loading review quotas…',12.5,false,muted)}
        </View>}
      </View>
    </>}
    {heading('Account')}
    <View style={[card,{paddingHorizontal:14}]}>
      {row('Connected Accounts',account?'GitHub · '+account.login:profile.connected?'GitHub · naveen-dev (demo)':'Connect a demo account',light?<GitBranch size={20} color={ink}/>:art(215,1062,33,33))}
      {divider}
      {!account&&row('Credits Remaining',balance+' · Demo credits',<Coins color={red} size={21}/>)}
      {!account&&divider}
      {row('Security','Manage your active session',<ShieldCheck color={ink} size={21}/>)}
    </View>
    {heading('Preferences')}
    <View style={[card,{paddingHorizontal:14}]}>
      <View style={{paddingVertical:12,gap:12}}>
        <View style={[styles.row,{gap:12}]}>
          <View style={[styles.row,{width:32}]}><Palette color={ink} size={21}/></View>
          <View style={{flex:1,gap:2}}>{text('Theme',14.5,true)}{text('Choose your app theme',12.5,false,muted)}</View>
        </View>
        {themes()}
      </View>
      {divider}
      {row('Notifications','Workspace and agent updates',<Bell color={ink} size={21}/>,toggle())}
    </View>
    <Pressable accessibilityRole="button" onPress={()=>open('Log Out')} style={[styles.row,card,{marginTop:18,minHeight:50,gap:8,borderColor:'#ec2430',backgroundColor:'#700d12'}]}>
      <Surface red/>
      <LogOut color='white' size={19}/>{text('Log Out',15,true,'white')}
    </Pressable>
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <ScrollView keyboardShouldPersistTaps="handled" style={[card,{width:'94%',maxWidth:420,maxHeight:'85%',flexGrow:0}]} contentContainerStyle={{padding:20,gap:16}}>
          <View style={[styles.row,{justifyContent:'space-between'}]}>
            {text(dialog,18,true)}<Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={close}><X color={ink}/></Pressable>
          </View>
          {dialog==='Edit Profile' && <>
            <TextInput accessibilityLabel="Display name" value={name} maxLength={24} onChangeText={setName} style={[styles.field,{color:ink}]}/>
            <TextInput accessibilityLabel="Role" value={role} maxLength={16} onChangeText={setRole} style={[styles.field,{color:ink}]}/>
            {name.trim() && role.trim()?button('Save changes',()=>{update({...profile,name:name.trim(),role:role.trim()});close();}):text('Enter a name and role.',14,false,muted)}
          </>}
          {dialog==='Settings' && <>{themes()}{row('Notifications',account?'Workspace alerts':'Demo alerts',<Bell color={ink} size={20}/>,toggle())}{button('Edit Profile',edit)}</>}
          {dialog==='Connected Accounts' && <>
            {text(account?'GitHub · '+account.login:profile.connected?'GitHub · naveen-dev (demo)':'No demo account connected',14.5,false,ink,2)}
            {account?<>{button('Manage repository access',()=>Linking.openURL(account.installUrl))}{button('Sign out of Redbox',exit)}</>:button(profile.connected?'Disconnect demo account':'Connect demo account',()=>{update({...profile,connected:!profile.connected});close();})}
          </>}
          {dialog==='Credits Remaining' && <>{text(balance,26,true,red)}<Text style={{color:muted,fontSize:14,lineHeight:20}}>Sample balance for the demo workspace. Live AWS credits are unavailable.</Text></>}
          {dialog==='Security' && <>{text(account?'Current device · GitHub':'Current device · Demo session',14.5)}{button('End session',()=>open('Log Out'))}</>}
          {dialog==='Log Out' && <>{text(account?'Sign out? Saved repository workspaces will be available when you reconnect.':'Leave this demo session?',14.5,false,ink,3)}{button('Log Out',exit)}{button('Cancel',close)}</>}
          {dialog==='Pull Requests' && account && button('View pull requests on GitHub',()=>Linking.openURL('https://github.com/pulls'))}
          {dialog==='Pull Requests' && !account && pullRequests.map((title,index)=>
            <View key={title} style={{gap:2}}>
              {text(title,14.5,true)}
              {text('redbox/'+repositories[index % repositories.length]+' #'+(index+1)+' · Demo',12.5,false,muted)}
            </View>)}
          {dialog==='Repositories' && account && <>{button(loading?'Loading…':'Refresh repositories',refresh)}{error?text(error,13.5,false,red,2):null}{button('Manage access',()=>Linking.openURL(account.installUrl))}{repos.map(r=><View key={r.name}>{button(r.name+' · '+r.visibility,()=>Linking.openURL('https://github.com/'+r.name))}</View>)}</>}
          {dialog==='Repositories' && !account && (profile.connected?repositories.map(r=><Text key={r} style={{color:ink,fontSize:14}}>redbox/{r}</Text>):button('Connect GitHub demo',()=>open('Connected Accounts')))}
        </ScrollView>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',justifyContent:'center'},
  backdrop:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#000a'},
  button:{backgroundColor:'#c31224',borderRadius:13,minHeight:46,padding:13,alignItems:'center',justifyContent:'center'},
  white:{fontFamily:'Bold',color:'white',fontSize:15},
  field:{borderWidth:1,borderColor:'#777',padding:12,borderRadius:12,fontSize:15,minHeight:44},
});



