// ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ----------------------------------------------------
// Until now an AI seat skipped every effect that waits for a player's click or pick. This file makes those choices:
//   Empire Phase   one-shot Standing actions (Trade Secrets' endorsed Build, Grand Architect's Settle, Titan of Industry's Expand,
//                  any "Perform … action" Standing or Holding: The Silver Tongues' "Each Empire Phase, perform a … action"),
//                  Studium Generale's Domain, Eureka's Build Timer cut, the Empire Phase Moves (Baggage Train, Beacon Towers),
//                  Exalted Basilica's endorsed Spread Truth, Cipher Chamber (Blocked Army or Timer +N), The Gilded Shield's tribute,
//                  The Black Tithe's Doubt-for-Extort
//   Intrigue       Clandestine Councilor, Courier Network, Senate Hall, Whispering Undercroft, Colossus (Support own Envoys)
//   Tally / Envoy  Forgery Workshop's retry; the Whispering Undercroft declaration when another player picks an AI seat's Envoy
// and build planning values the Holdings / Wonders that carry these effects (aiCandidates: Build / Improve scores).
// Knobs: AI_FX (AI_FX_OVERRIDE / env AI_FX as JSON). The values are AI weights, not rules numbers.
const AI_FX={on:1,
  // what a Holding / Wonder's choice effect is worth to build planning, in aiHoldNet's gold units, before the seat's fit
  val:{start_empire_move:1500,beacon_start_move:800,start_reinforce:1500,immune_state_of_alarm:600,start_empire_spread:1000,
       cipher_block_army:600,cipher_timer_plus:600,courier_auth_minus:600,senate_intervene:600,whisper_declare:300,forge_retry:800,colossus_self:800,empire_build:3000,empire_build_band:1200},   // the band's: Absolving Seminary owners were at 8+ in 43% of turns (big_even_bg)
  studium:2000,     // Studium Generale: a Sovereign effect the seat doesn't have
  scoreDiv:4000,    // a Build / Improve candidate's score is multiplied by 1 + value / scoreDiv
  shieldKeep:3,     // The Gilded Shield: pay only with this many times the tribute in the Treasury after the reserve
  titheMargin:2,    // The Black Tithe: take the Doubt only if Public Order stays at least this far above 0
  colossusShare:0.5 // Colossus: the share of this turn's unspent Influence a seat puts on its own Envoys in the Intrigue Phase
};
function aiFxCfg(){return Object.assign({},AI_FX,globalThis.AI_FX_OVERRIDE||{});}
const AI_FX_KIND={start_empire_move:"war",beacon_start_move:"war",start_reinforce:"war",immune_state_of_alarm:"war",cipher_block_army:"war",
  start_empire_spread:"Piety",cipher_timer_plus:"Cunning",courier_auth_minus:"Cunning",whisper_declare:"Cunning",forge_retry:"Cunning",senate_intervene:"envoy",colossus_self:"envoy",empire_build:"envoy",empire_build_band:"envoy"};
// how much an effect of this kind suits the seat: war effects by temperament, Domain effects by the culture's Domains
function aiFxFit(p,kind){const w=+aiTemper(p).war||0,doms=aiDoms(p);
  if(kind==="war")return w>=3?1.5:w>=1?1:0.5;
  if(kind==="envoy")return 1;
  return doms.includes(kind)?1.5:0.6;}
function aiFxValue(p,n){const C=aiFxCfg();if(!C.on||!n)return 0;let v=0;const keys=["h:"+n,"i:"+n,"w:"+n];
  Object.keys(C.val).forEach(id=>{if(keys.some(k=>efxOf(k,id).length))v+=(+C.val[id]||0)*aiFxFit(p,AI_FX_KIND[id]);});
  if(n==="Studium Generale"&&DOMAINS.some(d=>aiDv(p,d)<SOV))v+=+C.studium||0;
  return Math.round(v);}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!aiTOn()||!aiFxCfg().on||!L.length)return L;const div=+aiFxCfg().scoreDiv||4000;let ch=false;
  L.forEach(c=>{const s=String(c.sub||"");if(!((c.act==="Build"&&s.startsWith("b:"))||(c.act==="Improve"&&s.startsWith("i:"))))return;
    const v=aiFxValue(p,s.slice(2));if(!v)return;const m=1+v/div;c.score*=m;c.why=(c.why||"")+" · choice effects ×"+m.toFixed(2);ch=true;});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}

// ---- shared: a legal action record for an Envoy-like object (an Envoy, a Standing action), the best-scoring candidate first ----
function aiRecFor(p,E,acts){acts=acts||pfActs(E);if(!acts.length)return null;
  const tryAct=(act,tgt,sub)=>{const T=pfTargets(E,act),t=tgt!=null?T.find(x=>x.v===String(tgt)):T.find(x=>x.ok);if(!t||!t.ok)return null;
    let s=sub||"";const sp=pfSpec(act);if(sp.sub&&s){const x=(pfSubs(p,act,t.v)||[]).find(y=>y.v===s);if(x&&x.dis)return null;}
    if(sp.sub&&!s&&!sp.subOpt){const S_=pfSubs(p,act,t.v)||[];const f=S_.find(x=>!x.dis&&x.v!=="hand");if(!f)return null;s=f.v;}
    const pl_=sp.place?(sp.place(p,s)||[]).find(x=>x.auto&&!x.dis)||(sp.place(p,s)||[]).find(x=>!x.dis):null;
    return {action:act,target:t.v,sub:s,place:pl_?pl_.v:"",ts:tnow()};};
  const cash=(+p.board.treasury||0)-(+aiArch(p).reserve||0),fits=(act,sub)=>{const g=+(actCost(act,sub,p)||{}).gold||0;return g<=0||g<=cash;};
  for(const c of aiCandidates(p).filter(c=>acts.includes(c.act)&&fits(c.act,c.sub))){const r=tryAct(c.act,c.tgt,c.sub);if(r)return {rec:r,why:c.why};}
  for(const a of acts.filter(a=>a!=="Sign Treaty"&&a!=="Declare War"&&a!=="Move"&&fits(a))){const r=tryAct(a,null,null);if(r)return {rec:r,why:"any legal "+a};}
  return null;}
// rivals' Envoys in priority: at war with the seat, then the leading rival (most Edicts), Prowess / Cunning first
const aiEdictN=q=>{const e=(q&&q.board&&q.board.edicts)||{};return typeof e==="number"?e:Object.values(e).reduce((t,v)=>t+(typeof v==="number"?v:1),0);};
function aiRivalEnvoys(p,L){return (L||[]).filter(E=>E&&E.owner&&!sameP(E.owner,p)&&!alliedP(p,E.owner)).map(E=>({E,s:(atWarPair(p,E.owner)?10:0)+aiEdictN(E.owner)+(E.dom==="Prowess"||E.dom==="Cunning"?1:0)}))
  .sort((x,y)=>y.s-x.s).map(x=>x.E);}

// ---- Empire Phase ----
function aiFreeMove(p,province,why){const keep=aiMovable;let r="";
  if(province){const prov=provinceOf(p);aiMovable=function(q){const L=keep(q);return sameP(q,p)?L.filter(a=>prov.has(armyHex(q,a))):L;};}
  try{r=aiMove(p);}finally{aiMovable=keep;}aiNote(p,why+": "+r);return r;}
function aiEmpireExtras(p){const b=p.board,pt=PT(p);pt.holdingActs=pt.holdingActs||{};const used=pt.holdingActs,t=tTurn();let n=0;const C=aiFxCfg();
  if(aiMerchPay(p)&&edictBuy(p,"Wealth"))   // Merchant King (NEW_ECON): 59zzzzzzzzzzzz_ai_merchant.js
{aiNote(p,rnName("Wealth")+": bought");n++;}
  // Studium Generale: the Sovereign effect that suits the seat best, among Domains it isn't Sovereign in
  (b.placed||[]).filter(x=>x.name==="Studium Generale"&&pActive(x)&&!x.fac).forEach(x=>{const id=String(x.id);pt.studiumEffects=pt.studiumEffects||{};if(pt.studiumEffects[id])return;
    const taken=new Set(Object.values(pt.studiumEffects)),w=+aiTemper(p).war||0,doms=aiDoms(p);
    const sc=d=>d==="Prowess"?(w>=3?2:1)+((b.armies||[]).length?0.5:0):d==="Piety"?((+b.po||0)<=2?2:0.8):d==="Cunning"?(doms.includes("Cunning")?1.5:0.7):1.2+(doms.includes("Industry")?0.3:0)+(aiMetroOpen(p,1)?1.5:0);   // Titan of Industry: the way to the Metropolis Renown
    const L=DOMAINS.filter(d=>aiDv(p,d)<SOV&&!taken.has(d)&&(DBOARD[d]||{}).Sovereign).sort((a,c)=>sc(c)-sc(a));if(!L.length)return;const d=L[0];
    pt.studiumEffects[id]=d;if(STANDING_ACT_RE.test(String(DBOARD[d].Sovereign))){pt.standingPending=pt.standingPending||{};pt.standingPending[standingKey({free:true,id})]={due:t};}
    aiNote(p,"Studium Generale → Sovereign "+d);n++;});
  // Inquisitorial Palace: the Spring Bandit Camp removal (its own Province first)
  if(seasonPacifyOffer(p)){const k=aiPacifyPick(p);if(k&&seasonPacify(p,k)){aiNote(p,"Inquisitorial Palace: Bandit Camp @ "+k+" removed");n++;}}
  // Outlaw Rookery: the Winter camp in its own Outlaw Country first (before the Foster Rebellion it may also perform)
  if(seasonCampOffer(p)){const k=seasonCampPlace(p);aiNote(p,"Outlaw Rookery: Bandit Camp placed"+(k?" @ "+k:" — no open Territory"));n++;}
  // one-shot Standing actions and "Each Empire Phase, perform a … action" Holdings / Factions
  standingPhaseActions(p).forEach(z=>{if(+used[z.key]===t)return;
    if(z.action==="Move"){used[z.key]=t;delete (pt.standingPending||{})[z.key];aiFreeMove(p,false,z.source+" (Move)");n++;return;}
    const r=aiRecFor(p,z.env);used[z.key]=t;delete (pt.standingPending||{})[z.key];if(!r){aiNote(p,z.source+": no legal "+(z.action||z.env.standingAction||z.env.dom)+" action");return;}
    const res=checkinAct(()=>resolveEnvoy(z.env,{rec:r.rec},z.fin)),c=tCurW(p);c.applied=c.applied||{};
    c.applied[z.id]={out:z.fin,dom:z.source+" ("+(z.tag||"Domain Standing")+")",act:r.rec.action,fx:res.fx,flags:res.flags};
    aiNote(p,z.source+": "+z.fin+" "+r.rec.action+" ("+String(r.why||"").slice(0,80)+")");n++;});
  // Eureka: the Build Timer the cut finishes now (the longest of those), else the longest
  if(eurekaOn(p)&&+used.eureka!==t){const k=eurekaCut(),T=buildTimersOf(p).filter(x=>x.sett);
    const pick=T.filter(x=>x.n<=k).sort((a,c)=>c.n-a.n)[0]||T[0];if(pick){const r=cutBuildTimer(pick.ref,k);if(r){used.eureka=t;aiNote(p,"Eureka: "+r);n++;}}}
  while(poExpLeft(p)){const r=poExpedite(p);if(!r)break;aiNote(p,"Expedite (Public Order): "+r);n++;}
  // Empire Phase Moves
  srcMatch(b,"start_empire_move").forEach(m=>{const key="move:"+m.n;if(+used[key]===t||!aiMovable(p).length)return;used[key]=t;aiFreeMove(p,false,m.n+" (Move)");n++;});
  srcMatch(b,"beacon_start_move").forEach(m=>{const key="beacon:"+m.n;if(+used[key]===t||(m.m[1]&&curSeason()!==m.m[1]))return;const prov=provinceOf(p);if(!aiMovable(p).some(a=>prov.has(armyHex(p,a))))return;
    used[key]=t;aiFreeMove(p,true,m.n+" (Move in your Reach)");n++;});
  // Exalted Basilica: an endorsed Spread Truth (as DO.basilicaSpread)
  if(srcMatch(b,"start_empire_spread").length&&+used.exaltedSpread!==t){
    const E={id:"BASILICA:"+p.id+":"+t,owner:p,dom:"Piety",council:false,votes:[],net:3,out:"Endorsed",done:true},res=resolveEnvoy(E,{rec:{action:"Spread Truth",target:""}},"Endorsed"),c=tCurW(p);
    c.applied=c.applied||{};c.applied[E.id]={out:"Endorsed",dom:"Piety · Exalted Basilica",act:"Spread Truth",fx:res.fx,flags:res.flags};used.exaltedSpread=t;aiNote(p,"Exalted Basilica: Endorsed Spread Truth");n++;}
  // Cipher Chamber: Blocked on the nearest hostile Army in or near the Province; else +N on a Siege laid on the seat, else on the leading rival's longest Build
  {const cb=srcMatch(b,"cipher_block_army"),ct=srcMatch(b,"cipher_timer_plus"),one=srcMatch(b,"cipher_choose_one").length>0,done=one&&(+used.cipherArmy===t||+used.cipherTimer===t);
    if((cb.length||ct.length)&&!done){const prov=provinceOf(p),last=pt.cipherArmy||{},capK=(()=>{const s=(b.settlements||[])[0];return s?settHex(p,s):null;})();
      const foes=D.players.filter(q=>!sameP(q,p)&&!alliedP(p,q)).flatMap(q=>(q.board.armies||[]).filter(a=>(+a.count||0)>0).map(a=>({q,a,k:armyHex(q,a)}))).filter(x=>x.k&&!(last.turn===t-1&&last.id===String(x.q.id)+":"+String(x.a.id)))
        .map(x=>({...x,war:atWarPair(p,x.q),inP:prov.has(x.k),d:capK?hexDist(hk(x.k),hk(capK)):99})).filter(x=>x.inP||(x.war&&x.d<=6)).sort((x,y)=>(y.inP-x.inP)||(y.war-x.war)||(x.d-y.d));
      if(cb.length&&+used.cipherArmy!==t&&foes.length){const f=foes[0];hitArmy(f.q,p,"Cipher Chamber",f.a,"Blocked");whyAdd(f.a,"blocked","Cipher Chamber of "+p.name);f.a.blocked=true;f.a.blockedT=t;pt.cipherArmy={turn:t,id:String(f.q.id)+":"+String(f.a.id)};used.cipherArmy=t;
        aiNote(p,"Cipher Chamber: "+f.q.name+"'s "+(f.a.label||("Army "+f.a.id))+" gains Blocked");n++;}
      else if(ct.length&&+used.cipherTimer!==t&&!(one&&+used.cipherArmy===t)){const N=+ct[0].m[1]||2,lastT=pt.cipherTimer||{},rt=realmTimers();
        const L=activeCipherTimers().filter(x=>!(lastT.turn===t-1&&lastT.id===x.key)).map(x=>{let s=0;
          if(x.ref.kind==="realm"){const r=rt[+x.ref.i]||{};if(r.kind==="siege"&&String(r.tp)===String(p.id)&&!sameP(pById(r.by)||{},p))s=10;}
          else{const q=pById(x.ref.pid);if(q&&!sameP(q,p)&&!alliedP(p,q)&&x.ref.field!=="dmg")s=1+aiEdictN(q)+((((q.board.placed||[]).find(y=>String(y.id)===String(x.ref.id))||{}).name&&R[((q.board.placed||[]).find(y=>String(y.id)===String(x.ref.id))||{}).name]||{}).monument?5:0);}
          return {x,s};}).filter(y=>y.s>0).sort((a,c)=>c.s-a.s);
        if(L.length){const tm=cipherTimerResolve(L[0].x.ref);if(tm&&tm.n>0){hitTimer(p,"Cipher Chamber",L[0].x.ref,N);tm.n+=N;pt.cipherTimer={turn:t,id:L[0].x.key};used.cipherTimer=t;aiNote(p,"Cipher Chamber: "+L[0].x.label+" +"+N);n++;}}}}}
  // The Gilded Shield: pay the tribute to the strongest rival at war with the seat, when the Treasury can spare it
  {const m=tributeShieldOf(p);if(m&&+used.shieldGift!==t){const g=+m.m[1]||0,war=D.players.filter(q=>!sameP(q,p)&&atWarPair(p,q)).sort((a,c)=>aiEdictN(c)-aiEdictN(a))[0];
    if(war&&(+b.treasury||0)-(+aiArch(p).reserve||0)>=g*(+C.shieldKeep||3)){tGold(b,-g,m.n+" → "+war.name);tGold(war.board,g,m.n+" from "+p.name);b.shieldGift={turn:t,pid:String(war.id)};used.shieldGift=t;
      aiNote(p,m.n+": paid "+war.name+" "+g.toLocaleString());n++;}}}
  // The Black Tithe: Doubt for Extort, when Public Order can take it
  {const de=srcMatch(b,"doubt_for_extort").find(x=>x.n===b.faction&&inSeasonOK(x.m[0]));if(de&&+used.doubtExtort!==t&&(+b.po||0)-(+de.m[1]||0)>=(+C.titheMargin||2)){
    gainDoubt(b,+de.m[1]);let tot=0;D.players.forEach(q=>{if(!sameP(q,p))tot+=extortGold({b:q.board},{b},+de.m[2],de.n);});used.doubtExtort=t;aiNote(p,de.n+": Doubt +"+de.m[1]+", Extort "+tot.toLocaleString());n++;}}
  return n>0;}
{const _t=aiTick;aiTick=function(){
  // Envoy Phase: every auto AI seat records its Intrigue / Tally choices before any seat performs an Envoy this tick (aiEnvoyPre, below)
  let pre=false;if(aiFxCfg().on&&!setupOn()&&tPhase()==="envoy"&&TB().phaseTs&&(D.started||TB().begun)&&aiDriver()&&typeof aiEnvoyPre==="function"){const R=tSim();
    seated().filter(p=>aiOn(p)&&PT(p).auto).forEach(p=>{try{if(aiEnvoyPre(p,R))pre=true;}catch(e){console.warn("ai envoy pre",e);}});}
  let ch=_t()||pre;
  if(!aiFxCfg().on||setupOn()||tPhase()!=="empire"||!(D.started||TB().begun)||!aiDriver())return ch;
  seated().filter(aiOn).forEach(p=>{try{if(aiEmpireExtras(p))ch=true;}catch(e){console.warn("ai extras",e);}});return ch;};}

// ---- Intrigue Phase, Forgery retry, Whispering Undercroft declarations ----
function aiIntrigue(p,R){const t=tTurn(),pt=PT(p),c=tCurW(p),plan=R.plan||[],riv=aiRivalEnvoys(p,plan);pt.holdingActs=pt.holdingActs||{};
  // Dec 19 2026 (designer): Aristocratic Court — up to its uses, while the cash outlook to next Winter (its bill included) stays at or above zero: Support its own
  // Envoys, then Oppose a foe's / an At War player's, with 1 of the Influence of the player who has the most left (not the owner)
  {const h=srcMatch(p.board,"puppet_vote")[0];if(h&&typeof puppetAdd==="function"&&!c.puppetDone){c.puppetDone={ts:tnow()};
    const want=[];plan.forEach(E=>{if(!E.owner||E.council||E.fixed)return;if(sameP(E.owner,p))want.push({E,a:"S",w:3});
      else if(effPair(p.id,E.owner.id).war||aiFoe(p,E.owner))want.push({E,a:"O",w:2});else if(aiFriend(p,E.owner))want.push({E,a:"S",w:1});});
    want.sort((x,y)=>y.w-x.w).forEach(x=>{if(puppetUses(p).length>=puppetMax(h))return;
      const gold=+h.m[2]||0;if((+p.board.treasury||0)<gold||aiCashOutlook(p,0,gold).low<0)return;   // the cash outlook to next Winter, after this spend, stays at or above zero
      const left=q=>Math.max(0,(R.pool[q.id]??inflPool(q))-(R.spent[q.id]||0));
      const q=seated().filter(q=>!sameP(q,p)&&!sameP(q,x.E.owner)&&left(q)>=1&&!(x.a==="O"&&opposeBlock(q,x.E))).sort((a,b)=>left(b)-left(a))[0];
      if(q&&puppetAdd(p,x.E.id,q,x.a))aiNote(p,h.n+": 1 of "+q.name+"'s Influence "+(x.a==="S"?"Supports ":"Opposes ")+envLabel(x.E));});}}
  // Dec 19 2026 (designer): Clandestine Councilor first protects the seat's own Envoy: the biggest expected Oppose on it from a
  // player with a lower value in the Domain (an AI voter's aiVoteWant, a human seat at war or holding a grudge) Abstains instead
  {const s=standingHit(p.board,"intrigue_silence");if(s&&!c.clandestine){const dom=s.m[1],mine=(p.board.domains||{})[dom]||0;let best=null;
    plan.filter(E=>E.owner&&sameP(E.owner,p)&&!E.council&&!E.fixed).forEach(E=>D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q)||((q.board.domains||{})[dom]||0)>=mine||opposeBlock(q,E))return;
      const cap=Math.max(1,voteCap(q,E.dom,false));let x=0;
      if(aiOn(q)){const v=aiVoteOk(q,E,aiVoteWant(q,E));if(v&&v.a==="O")x=Math.min(cap,Math.max(1,+v.x||0));}
      else if(effPair(p.id,q.id).war||aiRel(p,q)<=-3)x=cap;
      if(x&&(!best||x>best.x))best={E,q,x};}));
    if(best){silenceHit(p,best.E.id,best.q,s.src);c.clandestine={envoy:best.E.id,target:String(best.q.id),src:s.src,ts:tnow()};aiNote(p,s.src+": "+best.q.name+" Abstains on "+envLabel(best.E)+" (own Envoy)");}}}
  // Clandestine Councilor: else the biggest expected Support on a rival's Envoy, from a player with a lower value in the Domain (Dec 25
  // 2026: was the Envoy's own owner, who can't vote on it); no one would Support one: not used
  {const s=standingHit(p.board,"intrigue_silence");if(s&&!c.clandestine){const dom=s.m[1],mine=(p.board.domains||{})[dom]||0;let best=null;
    riv.forEach(E=>D.players.forEach(q=>{if(sameP(q,p)||sameP(q,E.owner)||!seated().includes(q)||((q.board.domains||{})[dom]||0)>=mine)return;
      let x=0;if(aiOn(q)){const v=aiVoteOk(q,E,aiVoteWant(q,E));if(v&&v.a==="S")x=Math.min(Math.max(1,voteCap(q,E.dom,false)),Math.max(1,+v.x||0));}else if(alliedP(q,E.owner))x=1;
      if(x&&(!best||x>best.x))best={E,q,x};}));
    if(best){silenceHit(p,best.E.id,best.q,s.src);c.clandestine={envoy:best.E.id,target:String(best.q.id),src:s.src,ts:tnow()};aiNote(p,s.src+": "+best.q.name+" Abstains on "+envLabel(best.E));}}}
  // Indomitable Warmonger, with two or more Envoys of its Domain: the first one planned (the seat's top pick)
  {const own=authPlusOwn(p,R.plan),h=authPlusOf(p);if(own.length>1&&!c.authPlus){c.authPlus=own[0].id;aiNote(p,h.src+": Authority +"+h.n+" on "+envLabel(own[0]));}}
  // Courier Network, Star Chamber: Authority -N, the largest on the top rival Envoy, the next on the one after it
  if(riv.length)courierSources(p).sort((x,y)=>y.n-x.n).forEach((h,i)=>{if(courierUses(p).some(x=>x.src===h.src))return;const E=riv[i]||riv[0];courierUse(p,h,E.id);aiNote(p,h.src+": Authority -"+h.n+" on "+envLabel(E));});
  // Senate Hall: Condemn an Envoy of a player at war with the seat, else Endorse an ally's
  {const h=srcMatch(p.board,"senate_intervene")[0];if(h&&+pt.holdingActs.senateHall!==t){const w=plan.find(E=>E.owner&&atWarPair(p,E.owner)),a=!w&&plan.find(E=>E.owner&&!sameP(E.owner,p)&&alliedP(p,E.owner));
    const E=w||a;if(E){hitEnv(p,E.id,h.n,e=>e+" is "+(w?"Condemned":"Endorsed"));pt.senateChoice={turn:t,envoy:E.id,out:w?"Condemned":"Endorsed",src:h.n};pt.holdingActs.senateHall=t;aiNote(p,h.n+": "+(w?"Condemned ":"Endorsed ")+envLabel(E));}}}
  // Whispering Undercroft: the top rival's eligible Envoy must declare its action and target
  {if(srcMatch(p.board,"whisper_declare").length&&!(pt.whisperUse&&pt.whisperUse.turn===t)){const el=new Set(whisperEligibleEnvoys(R).map(E=>E.id)),E=riv.find(E=>el.has(E.id));
    if(E){hitEnv(p,E.id,"Whispering Undercroft",e=>"Declare the action and target of "+e+" now");pt.whisperUse={turn:t,envoy:E.id,done:false};PT(E.owner).whisperDeclare={turn:t,envoy:E.id,by:String(p.id)};aiNote(p,"Whispering Undercroft: "+envLabel(E)+" must declare");}}}
  // Colossus: put part of this turn's unspent Influence on the seat's own Envoys (the Domain the effect names, if any)
  {const h=srcMatch(p.board,"colossus_self")[0];if(h){const dom=DOMAINS.includes(h.m[2])?h.m[2]:null,room=Math.floor(Math.max(0,(R.pool[p.id]||0)-(R.spent[p.id]||0))*(+aiFxCfg().colossusShare||0.5));
    let left=room;c.selfSup=c.selfSup||{};plan.filter(E=>sameP(E.owner,p)&&!E.council&&(!dom||E.dom===dom)).forEach(E=>{if(left<=0)return;const x=Math.min(left,voteCap(p,E.dom,false));if(x>0){c.selfSup[E.id]=x;left-=x;}});
    if(room>left)aiNote(p,h.n+": Support "+(room-left)+" on own Envoys",true);}}}
// The simulator marks AI seats auto (PT.auto), so the board skips their Intrigue / Tally slots at once (runSlot: no record → auto) and
// R.waiting never names them. tSim replays every slot from the records each call, so a record made later still counts (rec.ts <=
// deadline): an AI seat records its Intrigue choices once the Envoys are declared, its Tally Support / Endorse once the votes are in,
// and a Forgery retry once its Cunning Envoy has Failed. On a live board (no PT.auto) the R.waiting branches below answer the slot.
function aiEnvoyPre(p,R){const c=tCurW(p),st=R.stage||"",ok=["intrigue","vote","tally","resolve"].includes(st);let ch=false;if(R.ph!=="envoy"||!ok)return false;
  if(!c.intrigue&&intrigueKinds(p,R.plan).length){try{aiIntrigue(p,R);}catch(e){console.warn("ai intrigue",e);}c.intrigue={ts:tnow()};ch=true;}
  if(st==="tally"||st==="resolve"){const main=(R.plan||[]).filter(E=>!E.retry);
    {const o=tallySupportOf(p);if(o&&!c.tallySup){const own=main.filter(E=>sameP(E.owner,p)&&!E.council&&!E.fixed&&E.dom.toLowerCase()===o.dom.toLowerCase());
      const room=Math.max(0,(R.pool[p.id]||0)-(R.spent[p.id]||0));let best=null;
      own.forEach(E=>{const cap=Math.min(voteCap(p,E.dom,false),room);[ETH.Passed,ETH.Endorsed].forEach(t=>{const need=t-E.net;if(need>0&&need<=cap&&(!best||need<best.x))best={E,x:need};});});
      c.tallySup=best?{envoy:best.E.id,x:best.x,ts:tnow()}:{ts:tnow()};if(best)aiNote(p,o.src+": Support "+best.x+" on own "+best.E.dom+" Envoy",true);ch=true;}}
    {const src=tallyEndorseOf(p);if(src&&!c.tallyEnd){const E=main.find(E=>sameP(E.owner,p)&&!E.council&&!E.fixed&&E.out==="Passed");c.tallyEnd=E?{envoy:E.id,ts:tnow()}:{ts:tnow()};if(E)aiNote(p,src+": Endorsed "+envLabel(E));ch=true;}}
    {const src=srcMatch(p.board,"forge_retry")[0];if(src&&!c.retryDec&&!(PT(p).forgeRetry&&PT(p).forgeRetry.turn===tTurn())){const E=main.find(E=>sameP(E.owner,p)&&E.dom==="Cunning"&&E.out==="Failed");
      if(E){if(aiDoms(p).includes("Cunning")){const fr=(tCur(p).perform||{})[E.id]||{};PT(p).forgeRetry={turn:tTurn(),from:E.id,excludeTarget:fr.target?String(fr.target):"",src:src.n};c.retryDec={send:true,ts:tnow()};aiNote(p,src.n+": another Cunning Envoy");}
        else c.retryDec={send:false,ts:tnow()};ch=true;}}}}
  return ch;}
{const _s=aiSlotTurn;aiSlotTurn=function(p,R){const c=tCurW(p),me=q=>q&&sameP(q,p);
  if(aiFxCfg().on){
    if(PT(p).auto&&aiEnvoyPre(p,R))return true;
    if(R.waiting==="intrigue"&&me(R.intrigueWho)&&!c.intrigue){try{aiIntrigue(p,R);}catch(e){console.warn("ai intrigue",e);}}
    // Forgery Workshop: a Cunning culture sends another Cunning Envoy for one that Failed (as DO.forgeRetry)
    if(R.waiting==="tally-retry"&&me(R.tallyWho)&&!c.retryDec&&aiDoms(p).includes("Cunning")&&!(PT(p).forgeRetry&&PT(p).forgeRetry.turn===tTurn())){
      const E=(R.retryFailed||[])[0],src=srcMatch(p.board,"forge_retry")[0];
      if(E&&src){const fr=(tCur(p).perform||{})[E.id]||{};PT(p).forgeRetry={turn:tTurn(),from:E.id,excludeTarget:fr.target?String(fr.target):"",src:src.n};c.retryDec={send:true,ts:tnow()};aiNote(p,src.n+": another Cunning Envoy");return true;}}
    // Whispering Undercroft picked this seat's Envoy: declare its action now (locked if it passes)
    if(R.waiting==="whisper-declare"&&R.whisperEnvoy&&me(R.whisperEnvoy.owner)){const E=R.whisperEnvoy,r=aiRecFor(p,E);c.perform=c.perform||{};
      c.perform[E.id]=Object.assign(r?r.rec:{action:"",target:"",sub:"",place:"",ts:tnow()},{whisperLock:{by:R.whisperBy&&String(R.whisperBy.id)||"",turn:tTurn()}});
      const h=R.whisperBy;if(h){const u=PT(h).whisperUse;if(u&&u.turn===tTurn())u.done=true;}delete PT(p).whisperDeclare;aiNote(p,"Whispering Undercroft: declared "+(r?r.rec.action:"nothing"));return true;}}
  return _s(p,R);};}
