import {useState} from 'react';
import {Text,TextInput,View,Pressable,ScrollView,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {ArrowRight,KeyRound,ChevronLeft} from 'lucide-react-native';

export default function Invite({onSubmit,back,busy,error}:{onSubmit:(code:string)=>void;back:()=>void;busy:boolean;error:string}){
 const [value,set]=useState('');
 const code=value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16);
 const valid=code.length===16&&!busy;
 return <SafeAreaView style={{flex:1,backgroundColor:'#0d0d10'}}>
  <StatusBar style="light"/>
  <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{flex:1}}>
   <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,width:'100%',maxWidth:480,alignSelf:'center',padding:26}}>
    <Pressable accessibilityLabel="Back" disabled={busy} onPress={back} style={{height:48,width:48,justifyContent:'center'}}><ChevronLeft color="white"/></Pressable>
    <View style={{flex:1,justifyContent:'center',gap:18,paddingBottom:40}}>
     <View style={{backgroundColor:'#42141c',borderColor:'#932136',borderWidth:1,borderRadius:19,width:62,height:62,alignItems:'center',justifyContent:'center'}}><KeyRound size={30} color="#ff364c"/></View>
     <Text style={{fontFamily:'Bold',fontSize:32,color:'white'}}>Enter your invite</Text>
     <Text style={{fontSize:16,lineHeight:24,color:'#c7c2ca'}}>Use the private Redbox code from the submission. GitHub will ask you to approve a separate device code next.</Text>
     <TextInput accessibilityLabel="Redbox invite code" autoCorrect={false} autoCapitalize="characters" maxLength={19} placeholder="XXXX-XXXX-XXXX-XXXX" placeholderTextColor="#968990" editable={!busy} value={value} onChangeText={set} onSubmitEditing={()=>valid&&onSubmit(code)} style={{backgroundColor:'#1e1b20',borderRadius:16,borderWidth:1,borderColor:'#674048',fontSize:18,color:'white',padding:18}}/>
     {!!error&&<Text accessibilityLiveRegion="polite" style={{color:'#ff8890'}}>{error}</Text>}
     <Pressable accessibilityRole="button" disabled={!valid} onPress={()=>onSubmit(code)} style={{opacity:valid?1:.55,flexDirection:'row',justifyContent:'center',gap:12,padding:18,borderRadius:16,backgroundColor:'#da1026'}}>
      <Text style={{color:'white',fontFamily:'Bold',fontSize:17}}>{busy?'Checking invite…':'Continue with GitHub'}</Text><ArrowRight color="white" size={22}/>
     </Pressable>
     <Text style={{color:'#aaa4ac',fontSize:14,lineHeight:21}}>Use a disposable repository with an initial commit. Avoid confidential code and secrets. Selected files go to Amazon Bedrock and workspace edits are stored in S3.</Text>
    </View>
   </ScrollView>
  </KeyboardAvoidingView>
 </SafeAreaView>;
}
