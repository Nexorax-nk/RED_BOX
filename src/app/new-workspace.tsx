import {request,useGithub} from '../lib/github';
import Svg, { Path } from 'react-native-svg';
import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Linking, Platform, View, Text, TextInput, Pressable, Image, useWindowDimensions, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, GitBranch, RefreshCw, Search, SlidersHorizontal, FolderPlus } from 'lucide-react-native';
import { useDemo } from '../lib/demo';
import Surface from '../components/Surface';

const samples = [
  {name:'redbox-web',branch:'main',age:'2h'},
  {name:'api-service',branch:'dev',age:'5h'},
  {name:'docs',branch:'main',age:'1d'},
  {name:'mobile-app',branch:'main',age:'3d'},
];
const red='#ff2438';
const dateFormat=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric'});
const formatAge=(iso:string)=>{const t=Date.parse(iso);return Number.isNaN(t)?'':dateFormat.format(t);};
const row = {flexDirection:'row',alignItems:'center'} as const;
const center = {alignItems:'center',justifyContent:'center'} as const;

type RepoItem = {name:string;branch:string;age:string;visibility?:string;archived?:boolean};
const RepoRow = memo(function RepoRow({item,selected,light,ink,muted,live,onSelect}:{
  item:RepoItem;selected:boolean;light:boolean;ink:string;muted:string;live:boolean;onSelect:(name:string)=>void;
}){
  return <Pressable accessibilityLabel={item.name} accessibilityRole="radio" accessibilityState={{checked:selected}} onPress={()=>onSelect(item.name)}
    style={[{borderRadius:14,borderWidth:selected?1.4:1,borderColor:selected?'#ff4354':light?'#ddd':'#39393c',
      backgroundColor:selected?(light?'#ffe7ea':'#371317'):light?'#fff':'#161618',overflow:'hidden'},row,{minHeight:54,paddingHorizontal:12,paddingVertical:9,gap:10,marginBottom:8}]}>
    {!light&&<Surface selected={selected}/>}
    <View style={[center,{width:34,height:34,borderRadius:9,backgroundColor:selected?'#ff14251c':'#8882'}]}><BookOpen size={18} color={selected?'#ff3349':ink}/></View>
    <View style={{flex:1,gap:2}}>
      <Text numberOfLines={1} style={{fontFamily:'Bold',fontSize:14.5,letterSpacing:-0.29,color:ink}}>{item.name}</Text>
      <View style={[row,{gap:5}]}>
        <GitBranch color={muted} size={12}/>
        <View style={{flex:1}}><Text numberOfLines={1} style={{fontFamily:'Regular',fontSize:11.5,letterSpacing:-0.23,color:muted}}>
          {item.branch+(item.visibility?' · '+item.visibility+(item.archived?' · Archived':''):'')+' · '+item.age+(live?'':' ago')}
        </Text></View>
      </View>
    </View>
    {selected?<View style={[center,{width:22,height:22,borderRadius:12,backgroundColor:'#ef1026'}]}><Check color="white" strokeWidth={3.2} size={13}/></View>:<View style={{width:20,height:20,borderRadius:12,borderWidth:2,borderColor:'#aaa'}}/>}
  </Pressable>;
});

export default function NewWorkspace(){
  const {width}=useWindowDimensions();
  const frameW=Math.min(width,540);
  const s=Math.min(Math.max(frameW/941,0.38),0.48);
  const pad=width<360?14:18;
  const {projects,profile,setProfile,add}=useDemo();
  const system=useColorScheme();
  const light=profile.theme==='Light'||(profile.theme==='System'&&system==='light');
  const ink=light?'#17171a':'white';
  const muted=light?'#50505a':'#dadadd';
  const [blank,setBlank]=useState(!profile.connected);
  const [query,setQuery]=useState('');
  const [name,setName]=useState('');
  const github=useGithub();
  const live=github.account;
  const repos=useMemo<RepoItem[]>(()=>live?github.repos.map(r=>({...r,age:formatAge(r.updated)})):samples,[live,github.repos]);
  const branches=useMemo(()=>['All',...new Set(repos.map(r=>r.branch))],[repos]);
  const [choice,select]=useState('');
  const [filters,showFilters]=useState(false);
  const [branch,filter]=useState('All');
  const [account,showAccount]=useState(false);
  const deferredQuery=useDeferredValue(query);
  const visible=useMemo(()=>{
    const q=deferredQuery.trim().toLowerCase();
    return repos.filter(r=>(branch==='All'||branch===r.branch)&&r.name.toLowerCase().includes(q));
  },[repos,branch,deferredQuery]);
  const pickRepo=useCallback((value:string)=>{
    if(Platform.OS!=='web')void Haptics.selectionAsync().catch(()=>{});
    select(value);
  },[]);
  const keyRepo=useCallback((item:RepoItem)=>item.name,[]);
  const exists=(n:string)=>projects.some(p=>p.name===n);
  const repo=visible.find(r=>r.name===choice)??visible[0];
  const renderRepo=useCallback(({item}:{item:RepoItem})=><RepoRow item={item} selected={item.name===repo?.name} light={light} ink={ink} muted={muted} live={!!live} onSelect={pickRepo}/>,[repo?.name,light,ink,muted,live,pickRepo]);
  const base=repo?.name.split('/').pop()??'';
  let candidate=base;
  for(let i=2;exists(candidate);i++) candidate=base+'-'+i;
  const valid=blank?/^[a-z0-9][a-z0-9-]{0,19}$/.test(name)&&!exists(name):profile.connected&&!!repo&&!github.loading;
  const back=()=>router.canGoBack()?router.back():router.replace('/');
  const [creating,setCreating]=useState(false);
  const [failure,fail]=useState('');
  async function submit(){
    if(!valid||creating)return;
    let id;
    if(live&&!blank){
      setCreating(true);fail('');
      try{id=(await request('workspace',live.session,undefined,{action:'create',repo:repo.name,name:candidate})).id;}
      catch(e){fail(e instanceof Error?e.message:'Could not open repository');return;}
      finally{setCreating(false);}
    }
    const targetName=blank?name:candidate;
    add({id,name:targetName,branch:blank?'main':repo.branch,running:true,source:blank?null:repo.name});
    router.replace({pathname:'/workspace',params:id?{name:targetName,id}:{name:targetName}});
  }
  function text(value:string,size:number,bold=false,color=ink,lines?:number){
    return <Text numberOfLines={lines} style={{fontFamily:bold?'Bold':'Regular',fontSize:size,letterSpacing:-size*.02,color}}>{value}</Text>;
  }
  function art(x:number,y:number,w:number,h:number,k=1){
    const unit=s*k;
    return <View pointerEvents="none" style={{width:w*unit,height:h*unit,overflow:'hidden'}}>
      <Image fadeDuration={0} accessible={false} source={require('../../assets/dashboard.png')} style={{position:'absolute',width:941*unit,height:1672*unit,left:-x*unit,top:-y*unit}}/>
    </View>;
  }
  function card(active=false){
    return {borderRadius:14,borderWidth:active?1.4:1,borderColor:active?'#ff4354':light?'#ddd':'#39393c',
      backgroundColor:active?(light?'#ffe7ea':'#371317'):light?'#fff':'#161618',overflow:'hidden' as const,
      boxShadow:active?'0px 2px 15px #ff142733':'0px 4px 9px #00000012'};
  }
  const fill=(active=false)=>!light&&<Surface selected={active}/>;
  const input={color:ink,fontFamily:'Regular',fontSize:15,paddingVertical:8,flex:1};
  return <SafeAreaView style={{flex:1,backgroundColor:light?'#f5f5f7':'#0d0d0f'}}>
    <StatusBar style={light?'dark':'light'}/>
    <View style={{width:'100%',maxWidth:540,alignSelf:'center',flex:1,minHeight:0,paddingHorizontal:pad,paddingTop:4,paddingBottom:10}}>
      {!light&&<View pointerEvents="none" style={{position:'absolute',right:0,top:4}}>{art(507,226,431,223,0.78)}</View>}
      <View style={[row,{minHeight:38,gap:8}]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={12} style={{width:34,height:38,justifyContent:'center'}} onPress={back}><ChevronLeft size={24} color={ink}/></Pressable>
        {light?text('redbox',20,true,red):art(49,99,265,85,0.84)}
      </View>
      <View style={{marginTop:4,gap:2}}>
        {text('New Workspace',21,true,ink,1)}
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{fontFamily:'Regular',fontSize:12.5,color:muted}}>
          Set up a workspace to start building with Redbox.
        </Text>
        <View style={{marginTop:5,height:3,width:34,borderRadius:5,backgroundColor:red}}/>
      </View>
      <View style={[row,{marginTop:10,gap:8,alignItems:'stretch'}]}>
        {['From GitHub','Blank Workspace'].map((title,i)=>{
          const active=blank===!!i;
          return <Pressable key={title} accessibilityRole="radio" accessibilityLabel={title} accessibilityState={{checked:active}} onPress={()=>setBlank(!!i)}
            style={[card(active),{flex:1,paddingVertical:9,paddingHorizontal:11,gap:4}]}>
            {fill(active)}
            <View style={[row,{gap:7}]}>
              <View style={[center,{width:26,height:26,borderRadius:13,backgroundColor:i?'#8882':'#0003'}]}>
                {i?<FolderPlus color={ink} size={15} strokeWidth={1.85} fill="#8882"/>:<Github size={15} color={ink}/>}
              </View>
              <View style={{flex:1}}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{fontFamily:'Bold',fontSize:13.5,color:ink}}>{title}</Text>
              </View>
              {active&&<View style={[center,{width:18,height:18,borderRadius:9,backgroundColor:'#ef1026'}]}><Check color="white" strokeWidth={3.2} size={11}/></View>}
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{fontFamily:'Regular',fontSize:11.5,color:muted}}>
              {i?'Start from scratch':'Existing repository'}
            </Text>
          </Pressable>;
        })}
      </View>
      {blank?<View style={{marginTop:18,gap:10}}>
        {text('Workspace name',15.5,true)}
        <View style={[card(),row,{paddingHorizontal:14,minHeight:46}]}>{fill()}
          <TextInput accessibilityLabel="Workspace name" placeholder="my-project" placeholderTextColor={muted} value={name} onChangeText={setName} maxLength={20} autoCapitalize="none" autoCorrect={false} style={input}/>
        </View>
        {text(exists(name)?'That workspace name is already taken.':'Use up to 20 lowercase letters, digits or hyphens. Start with a letter or digit.',12.5,false,muted)}
      </View>:<>
        <Pressable accessibilityRole="button" accessibilityState={{expanded:account}} onPress={()=>showAccount(!account)}
          style={[card(),row,{marginTop:9,minHeight:44,paddingHorizontal:12,paddingVertical:7,gap:10}]}>
          {fill()}<Github size={19} color={ink}/>
          <Text numberOfLines={1} style={{flex:1,fontFamily:'Bold',fontSize:13.5,color:ink}}>
            {live?'GitHub · '+live.login:profile.connected?'GitHub · naveen-dev':'GitHub Account'}
          </Text>
          <View style={[row,{gap:4,borderRadius:20,paddingHorizontal:9,minHeight:24,backgroundColor:profile.connected?'#095a20':'#92202a'}]}>
            {profile.connected&&<Check color="white" size={11}/>}{text(profile.connected?'Connected':'Connect',11,true,'white')}
          </View>
          <ChevronRight color={ink} size={16}/>
        </Pressable>
        {live&&(account||!repos.length)&&<Pressable accessibilityRole="button" style={[center,{minHeight:36}]} onPress={()=>Linking.openURL(live.installUrl)}>{text('Manage GitHub repository access',13,true,red)}</Pressable>}
        {!live&&(account||!profile.connected)&&<Pressable accessibilityRole="button" style={[center,{minHeight:38}]} onPress={()=>{setProfile({...profile,connected:!profile.connected});showAccount(false);}}>
          {text(profile.connected?'Disconnect demo account':'Connect demo account',13.5,true,red)}
        </Pressable>}
        {profile.connected&&<>
          <View style={[row,{justifyContent:'space-between',marginTop:10}]}>
            {text('Select a Repository',15.5,true,ink,1)}
            {live&&<Pressable accessibilityRole="button" accessibilityLabel="Refresh repositories" hitSlop={8} onPress={()=>{filter('All');void github.refresh();}}
              style={[row,{gap:5,minHeight:30,paddingHorizontal:6}]}>
              {github.loading?<ActivityIndicator size="small" color={red}/>:<RefreshCw size={13} color={red}/>}
              {text(github.loading?'Loading…':'Refresh',12.5,true,red)}
            </Pressable>}
          </View>
          <View style={[row,{gap:8,marginTop:6}]}>
            <View style={[card(),row,{flex:1,minHeight:42,paddingHorizontal:12,gap:8}]}>
              {fill()}<Search color={muted} size={16}/>
              <TextInput accessibilityLabel="Search repositories" value={query} onChangeText={setQuery} placeholder="Search repositories..." placeholderTextColor={muted} autoCapitalize="none" autoCorrect={false} style={{color:ink,fontFamily:'Regular',fontSize:14,paddingVertical:6,flex:1}}/>
            </View>
            <Pressable accessibilityLabel="Filter repositories by branch" accessibilityRole="button" accessibilityState={{expanded:filters}} hitSlop={6} onPress={()=>showFilters(!filters)}
              style={[card(branch!=='All'),center,{width:42,height:42}]}>{fill(branch!=='All')}<SlidersHorizontal size={17} color={ink}/></Pressable>
          </View>
          {filters&&<View style={[row,{flexWrap:"wrap",marginTop:8,gap:6}]}>{branches.map(b=><Pressable key={b} accessibilityRole="button" accessibilityState={{selected:b===branch}} onPress={()=>filter(b)} style={[card(b===branch),center,{paddingHorizontal:11,minHeight:34}]}>{text(b,12.5,true)}</Pressable>)}</View>}
          <FlatList
            data={visible}
            keyExtractor={keyRepo}
            extraData={repo?.name}
            style={{flex:1,minHeight:0,marginTop:8}}
            contentContainerStyle={{paddingBottom:8}}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={Platform.OS!=='web'}
            renderItem={renderRepo}
            ListEmptyComponent={!github.loading?text(github.error||(live&&!repos.length?'Install Redbox on GitHub, choose repositories, then refresh.':'No repositories match your search or branch.'),13,false,muted):<View style={[row,{gap:8,paddingVertical:12}]}><ActivityIndicator size="small" color={red}/>{text('Loading repositories…',13,false,muted)}</View>}
          />
        </>}
      </>}
      <View style={{height:8}}/>
      {!!failure&&text(failure,13,false,red)}
      <Pressable accessibilityRole="button" accessibilityLabel="Create Workspace" disabled={!valid||creating} onPress={()=>{if(Platform.OS!=='web')void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(()=>{});void submit();}}
        style={({pressed})=>[card(true),center,{minHeight:48,borderRadius:14,opacity:valid?pressed?.8:1:.45}]}>
        <Surface red/>
        <View style={[row,{gap:8}]}>{creating&&<ActivityIndicator size="small" color="white"/>}{text(creating?'Opening repository…':'Create Workspace',15.5,true,'white')}</View>
        <View style={{position:'absolute',right:16}}><ArrowRight color="white" size={19}/></View>
      </Pressable>
    </View>
  </SafeAreaView>;
}

function Github({size,color='white'}:{size:number;color?:string}){
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill={color} d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.754-1.335-1.754-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.303-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z"/>
  </Svg>;
}

