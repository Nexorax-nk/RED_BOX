import {createHash,timingSafeEqual} from 'node:crypto';

export function judgeControls(app,config=process.env){
 const expected=config.REDBOX_INVITE_HASH;
 if(!expected&&!config.REDBOX_JUDGE)return;
 if(!/^[a-f0-9]{64}$/.test(expected||'')||!Number.isFinite(Number(config.REDBOX_EXPIRES)))throw Error('Missing judge configuration');
 const attempts=new Map();
 const quotas=new Map();
 function limit(map,key,max,window){
   const now=Date.now();
   let entry=map.get(key);
   if(!entry||entry.until<=now){
     if(map.size>=2000)for(const [k,v] of map)if(v.until<=now)map.delete(k);
     if(map.size>=2000)return false;
     entry={count:0,until:now+window};map.set(key,entry);
   }
   return ++entry.count<=max;
 }
 app.use('/auth',(req,res,next)=>{
   if(Date.now()>=Number(config.REDBOX_EXPIRES))return res.status(410).json({error:'The Redbox review window has ended.'});
   next();
 });
 return {
  invite(req,res,next){
   const ip=req.get('x-redbox-source')||req.ip;
   if(!limit(attempts,ip,25,600000))return res.status(429).json({error:'Too many attempts. Try again in ten minutes.'});
   const code=typeof req.body?.invite==='string'?req.body.invite.toUpperCase().replace(/[^A-Z0-9]/g,''):'';
   if(!timingSafeEqual(createHash('sha256').update(code).digest(),Buffer.from(expected,'hex')))
    return res.status(403).json({error:'Check your private Redbox invite code.'});
   next();
  },
  quota(req,res,next){
   const action=req.body?.action;
   const kind=['chat','agent','answer','continue'].includes(action)?'agent':['shellStart','run'].includes(action)?'compute':action==='voice'?'voice':null;
   if(!kind)return next();
   if(action==='continue'&&req.isPolling)return next();
   const max=kind==='compute'?4:kind==='voice'?10:20;
   if(!limit(quotas,kind+':'+res.locals.session.owner,max,86400000)||!limit(quotas,'all:'+kind,max*8,86400000))
     return res.status(429).json({error:'The daily review limit for this feature has been reached.'});
   next();
  },
  usage(owner){
   const now=Date.now();
   const stat=(kind,limitMax)=>{
    const entry=quotas.get(kind+':'+owner);
    const active=entry&&entry.until>now;
    const used=active?Math.min(entry.count,limitMax):0;
    return {used,limit:limitMax,remaining:Math.max(0,limitMax-used),resetAt:active?entry.until:null};
   };
   return {
    expires:Number(config.REDBOX_EXPIRES),
    agent:stat('agent',20),
    compute:stat('compute',4),
    voice:stat('voice',10),
   };
  }
 };
}
