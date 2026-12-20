import {useGithub} from '../lib/github';
import { router } from 'expo-router';
import { useDeferredValue, useMemo, useState, type ReactNode } from 'react';
import { View, Pressable, Text, TextInput, Image, StyleSheet, Modal } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Search, Funnel, ArrowUpDown, Plus, Ellipsis, ExternalLink, Cpu, Keyboard, X, GitBranch, CodeXml } from 'lucide-react-native';
import Surface from './Surface';

export type Workspace = {id?:string;name:string; branch:string; running:boolean; archived?:boolean; source?:string|null};
type Props = {
  projects:Workspace[];
  update:(projects:Workspace[])=>void;
  scale:number;
  light:boolean;
  art:(x:number,y:number,w:number,h:number)=>ReactNode;

};
const filters = ['All','Running','Stopped','Archived'];
const orders = ['Default','Name A–Z','Name Z–A','Running first'];
function status(p:Workspace) {
  return p.archived?'Archived':p.running?'Running':'Stopped';
}

export default function Workspaces({projects,update,scale:s,light,art}:Props) {
  const account=useGithub(state=>state.account);
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('All');
  const [branch,setBranch] = useState('All branches');
  const [order,setOrder] = useState('Default');
  const [menu,setMenu] = useState('');
  const selected = projects.find(p=>(p.id||p.name)===menu);
  const branches = useMemo(() => ['All branches',...new Set(projects.map(p=>p.branch))], [projects]);
  const ink = light?'#161619':'#fff';
  const muted = light?'#54545a':'#c8c8cc';
  const red = '#ff202e';
  const card = {borderWidth:1,borderColor:light?'#ddd':'#39393b',backgroundColor:light?'#fff':'#151517',
    borderRadius:15,overflow:'hidden' as const};
  const deferredSearch = useDeferredValue(search);
  const visible = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = projects.filter(p=>
      (filter==='All'||filter===status(p)) && (branch==='All branches'||p.branch===branch) &&
      ((p.source===null?'Blank workspace':p.source?.includes('/')?p.source:'redbox/'+(p.source??p.name))+' '+p.branch).toLowerCase().includes(q));
    if (order==='Name A–Z') list.sort((a,b)=>a.name.localeCompare(b.name));
    if (order==='Name Z–A') list.sort((a,b)=>b.name.localeCompare(a.name));
    if (order==='Running first') list.sort((a,b)=>Number(b.running)-Number(a.running));
    return list;
  }, [projects, filter, branch, deferredSearch, order]);

  function reset() {
    setSearch('');
    setBranch('All branches');
    setFilter('All');
  }
  function change(patch:Partial<Workspace>) {
    update(projects.map(p=>p===selected?{...p,...patch}:p));
    setMenu('');
  }
  function text(value:string,size:number,bold=false,color=ink,lines=1) {
    return <Text numberOfLines={lines} style={{fontFamily:bold?'Bold':'Regular',color,fontSize:size,letterSpacing:-size*0.02}}>{value}</Text>;
  }
  function iconButton(title:string,icon:ReactNode) {
    return <Pressable accessibilityRole="button" accessibilityLabel={title} hitSlop={4} onPress={()=>setMenu(title)}
      style={[card,styles.center,{width:46,height:46,borderRadius:12}]}>
      {!light && <Surface/>}{icon}
    </Pressable>;
  }
  function option(title:string,action:()=>void,active=false) {
    return <Pressable key={title} accessibilityRole="button" onPress={action}
      style={[styles.center,{minHeight:46,paddingHorizontal:14,borderRadius:12,backgroundColor:active?'#c4111f':'#8882'}]}>
      {text(title,14.5,true,active?'white':ink)}
    </Pressable>;
  }
  const cubeH = Math.max(76, Math.round(154 * s));
  const cubeScale = cubeH / 154;
  return <>
    {text('Workspaces',24,true)}
    <View style={{marginTop:4}}>{text('Manage and access your development workspaces.',13.5,false,muted,2)}</View>
    <View style={{height:3.5,width:38,borderRadius:6,backgroundColor:red,marginTop:12,marginBottom:16}}/>
    <View style={[styles.row,{gap:10,marginBottom:14}]}>
      <View style={[styles.row,card,{flex:1,minHeight:46,paddingHorizontal:12,gap:10,borderRadius:12}]}>
        {!light && <Surface/>}
        <Search size={18} color={muted}/>
        <TextInput accessibilityLabel="Search workspaces" placeholder="Search workspace..." placeholderTextColor={muted}
          value={search} onChangeText={setSearch} autoCapitalize="none" style={{flex:1,color:ink,fontSize:15,fontFamily:'Regular',paddingVertical:8}}/>
        {!!search && <Pressable accessibilityLabel="Clear search" hitSlop={8} onPress={()=>setSearch('')}><X size={18} color={ink}/></Pressable>}
      </View>
      {iconButton('Filter by branch',<Funnel color={branch==='All branches'?ink:red} size={18}/>)}
      {iconButton('Sort workspaces',<ArrowUpDown color={order==='Default'?ink:red} size={18}/>)}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="New Workspace" onPress={()=>router.push('/new-workspace')}
      style={[styles.row,card,{minHeight:76,borderColor:red,paddingVertical:14,paddingLeft:16,paddingRight:86,gap:12}]}>
      <Surface red/>
      <View pointerEvents="none" style={{position:'absolute',right:0,bottom:0,width:188*cubeScale,height:154*cubeScale,overflow:'hidden'}}>
        <Image fadeDuration={0} source={require('../../assets/workspaces.png')} style={{position:'absolute',width:941*cubeScale,height:1672*cubeScale,left:-707*cubeScale,top:-471*cubeScale}}/>
        <View style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="wsCubeFade" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0" stopColor="#9f121b" stopOpacity="1"/>
                <Stop offset="0.32" stopColor="#9f121b" stopOpacity="0"/>
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#wsCubeFade)"/>
          </Svg>
        </View>
      </View>
      <View style={[styles.center,{backgroundColor:'#fb172450',borderWidth:1,borderColor:'#ff4449',borderRadius:12,width:44,height:44}]}>
        <Plus size={24} color="white"/>
      </View>
      <View style={{flex:1,borderLeftWidth:1,borderColor:'#fff5',paddingLeft:12,gap:2}}>
        {text('New Workspace',16,true,'white')}
        {text('Import a GitHub repo or start from scratch',12.5,false,'#ffe4e5',2)}
      </View>
    </Pressable>
    <View style={[styles.row,{flexWrap:'wrap',gap:8,marginVertical:18}]}>
      {filters.map(f=><Pressable key={f} accessibilityRole="button" accessibilityState={{selected:filter===f}}
        onPress={()=>setFilter(f)} style={[card,styles.center,{borderRadius:24,minHeight:38,paddingHorizontal:16,borderColor:f===filter?red:card.borderColor}]}>
        {(filter===f||!light) && <Surface red={filter===f}/>}{text(f,13,filter===f,filter===f?'white':muted)}
      </Pressable>)}
    </View>
    {visible.map(p=>{
      const key=p.id||p.name;
      const openWs=()=>p.running?router.push({pathname:'/workspace',params:p.id?{name:p.name,id:p.id}:{name:p.name}}):setMenu(key);
      return <View key={key} style={[card,styles.row,{padding:14,gap:12,marginBottom:12,alignItems:'flex-start'}]}>
      {!light && <Surface/>}
      {p.name==='redbox-web'?art(73,1012,100,97):p.name==='api-service'?art(74,1237,100,97):
        <View style={[styles.center,{width:100*s,height:97*s,borderRadius:11,backgroundColor:'#37373a'}]}><CodeXml size={22} color="white"/></View>}
      <View style={{flex:1,gap:10}}>
        <View style={{gap:4}}>
          <View style={[styles.row,{gap:8}]}>
            <Pressable accessibilityRole="button" accessibilityLabel={p.name} style={[styles.row,{flex:1,gap:8}]} onPress={openWs}>
              <View style={{flex:1}}>{text(p.name,15.5,true)}</View>
              <View style={[styles.row,{paddingHorizontal:9,minHeight:28,borderRadius:20,borderWidth:1,
                borderColor:p.running?'#19b67055':card.borderColor,backgroundColor:p.running?'#1cba6520':'#8881',gap:6}]}>
                <View style={{height:7,width:7,borderRadius:p.running?6:2,backgroundColor:p.running?'#22ce76':ink}}/>
                {text(account&&p.running?'Open':status(p),11.5,true)}
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={'Manage '+p.name} hitSlop={10} style={[styles.center,{minWidth:30,minHeight:34}]} onPress={()=>setMenu(key)}><Ellipsis color={ink} size={20}/></Pressable>
          </View>
          <Pressable accessibilityRole="button" onPress={openWs} style={[styles.row,{gap:6}]}>
            {light?<GitBranch size={13} color={ink}/>:art(215,1062,33,33)}
            <View style={{flex:1}}>{text((p.source===null?'Blank workspace':p.source?.includes('/')?p.source:'redbox/'+(p.source??p.name))+'  •  '+p.branch,12,false,muted)}</View>
          </Pressable>
        </View>
        {!account && p.running && <View style={[styles.row,{borderTopWidth:1,borderColor:card.borderColor,paddingTop:10,gap:8}]}>
          <Cpu size={14} color={muted}/>{text('CPU 24%',12,false,muted)}
          <View style={{width:1,height:14,marginHorizontal:6,backgroundColor:card.borderColor}}/>
          <Keyboard size={15} color={muted}/>{text('RAM 1.2 GB',12,false,muted)}
          <Pressable accessibilityRole="button" accessibilityLabel={'Open '+p.name} hitSlop={8} style={{marginLeft:'auto',minWidth:32,minHeight:32,alignItems:'flex-end',justifyContent:'center'}} onPress={()=>router.push({pathname:'/workspace',params:p.id?{name:p.name,id:p.id}:{name:p.name}})}>
            <ExternalLink size={17} color={ink}/>
          </Pressable>
        </View>}
      </View>
    </View>;})}
    {!visible.length && option('No matches · Clear filters',reset)}
    <Modal visible={!!menu} transparent animationType="fade" onRequestClose={()=>setMenu('')}>
      <View style={styles.overlay}>
        <View style={[card,{width:'90%',maxWidth:420,padding:20,gap:12}]}>
          <View style={[styles.row,{justifyContent:'space-between'}]}>
            {text(selected?selected.name:menu,18,true)}
            <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={()=>setMenu('')}><X color={ink}/></Pressable>
          </View>
          {menu==='Filter by branch' && branches.map(b=>
            option(b,()=>{setBranch(b);setMenu('');},b===branch))}
          {menu==='Sort workspaces' && orders.map(o=>option(o,()=>{setOrder(o);setMenu('');},o===order))}
          {selected && <>
            {text((selected.source===null?'Blank workspace':selected.source?.includes('/')?selected.source:'redbox/'+(selected.source??selected.name))+' · '+selected.branch,13,false,muted,2)}
            {!selected.archived && option(selected.running?'Stop workspace':'Start workspace',()=>change({running:!selected.running}),true)}
            {option(selected.archived?'Restore workspace':'Archive workspace',()=>change({archived:!selected.archived,running:false}))}
          </>}
        </View>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center'},
  center:{alignItems:'center',justifyContent:'center'},
  overlay:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#000a'},
});


