export function spokenChoice(text:string, choices:string[]){
 const words=text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 if(/\b(no|not|dont|never|instead|except|avoid|cancel|neither|without|or|stop|maybe|unsure|wait|skip|decline|wont|cant|shouldnt|rather)\b/.test(words))return;
 const matches=choices.filter(c=>{
  switch(c){
   case 'Google OAuth':return /\bgoogle\b/.test(words);
   case 'Email and password':return /\b(e ?mail|password)\b/.test(words);
   case 'Both':return /\bboth\b/.test(words);
   case 'Stripe':return /\bstripe\b/.test(words);
   case 'Razorpay':return /\b(razor|razer) ?pay\b/.test(words);
   default:return false;
  }
 });
 return matches.length===1?matches[0]:undefined;
}
