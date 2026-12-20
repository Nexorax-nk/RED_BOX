import {useEffect,useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import {request,useGithub} from './github';

type Entry={name:string;path:string;type:string};
type Result={files?:Entry[];content?:string;error?:string};

export default function GithubFiles({repo}:{repo:string}){
  const session=useGithub(s=>s.account?.session);
  const [path,open]=useState('');
  const [version,retry]=useState(0);
  const [result,set]=useState<Result>();
  useEffect(()=>{
    if(!session)return;
    const controller=new AbortController();
    set(undefined);
    request('files?repo='+encodeURIComponent(repo)+'&path='+encodeURIComponent(path),session,controller.signal)
      .then(data=>{if(!controller.signal.aborted)set(data);})
      .catch(e=>{if(!controller.signal.aborted)set({error:e.message});});
    return ()=>controller.abort();
  },[repo,path,session,version]);
  const label={color:'#eee',fontSize:15,lineHeight:23};
  function link(title:string,action:()=>void){
    return <Pressable accessibilityRole="button" key={title} onPress={action} style={{paddingVertical:12}}>
      <Text style={{...label,color:'#ffa7af'}}>{title}</Text>
    </Pressable>;
  }
  return <View>
    <Text style={label}>{repo}/{path}</Text>
    {!!path&&link('← Parent folder',()=>open(path.split('/').slice(0,-1).join('/')))}
    {!result&&<Text style={label}>Loading from GitHub…</Text>}
    {!!result?.error&&<><Text style={label}>{result.error}</Text>{link('Retry',()=>retry(version+1))}</>}
    {result?.files?.map(f=>link(f.name+(f.type==='dir'?'/':''),()=>open(f.path)))}
    {result?.content!==undefined&&<Text selectable style={label}>{result.content||'Empty file'}</Text>}
  </View>;
}
