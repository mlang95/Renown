// ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ----
// It plays for Edicts: the game is won on Edicts (Treasury breaks ties), so what it changes is priced in Edicts it can expect.
// Knobs: AI_HARD_DEF, then RC.AI_HARD in the data, then the simulator's AI_HARD environment JSON.
//   1 Strategy (strat)       Domain Points are the scarce resource (DOMAIN_MAX, and none once Renown is at its maximum), so the
//      seat picks a target Standing per Domain: every split of the points it can still gain is scored by the free Monuments it
//      opens (each Monument's own unlock and the unlocks of the Holdings on its line), each weighted by the chance of finishing
//      before the game ends and before a nearer rival, best first with diminishing weight (build capacity), plus the Sovereign
//      Standing Edicts it can reach first. The strategy is kept unless another scores keep× better.
//   2 Monuments (monuments)  chains: the free Monuments the strategy opens, nearest first (Domain Points vs build steps left),
//      a rival nearer the same Monument pushes it down, chains already worked are kept (stick)
//   3 Domain Points          toward the strategy: a chain's next blocked Holding first, then the Sovereign races, then the rest;
//      Rising Industry for a cash crisis and Rising Prowess against Bandits stay as emergencies
//   4 Wealth (wealth)        from wealthStart × WEALTH_EDICT_GOLD in the Treasury, keep WEALTH_EDICT_GOLD back until the Edict is in
//   5 Holding value (econ)   a Build's economy weight from its gold over a year as it is really paid: flat gold, gold in a
//      Season, the Fall Hamlet payout, scaling gold, Craft as Trade Income, less its Winter Upkeep
//   7 Deficit (deficit)      Destabilize / Intercept Caravan that would put a rival's year net below 0 at Winter (Deficit Doubt);
//      Duress seats pick that rival as their Cunning mark when none is near PO_MIN; cunGold prices the gold they divert
//   8 Doubt Holdings (doubtHold)  Duress seats build Holdings whose effects give rivals Doubt
// defaults = the config that tested best (Nov 24, paired sim, 64 games × 2 seeds: +0.69 Edicts, wins 47% vs 23% for the normal AI
// in the same seat). Off because they tested neutral or worse: wealth, econ, match, expand, saints, Monument culture fit
// (fitMon/fitDom/offMon), Sovereign fit (sovFit/sovOff), lead Domain forced Sovereign (leadSov), Holding worth (worth: −0.12 Edicts
// paired vs off, 64 games; replacing the economy weight −0.23 and fewer Holdings built)
const AI_HARD_DEF={strat:1,horizon:40,stepTurns:1.5,decay:0.8,raceLose:0.25,raceClose:0.6,sovFirst:0.8,sovTie:0.5,sovBehind:0.15,keep:1.2,
  monuments:1,chains:3,stick:3,raceLosePen:8,raceClosePen:3,wealth:0,wealthStart:0.7,econ:0,valFull:3000,valHold:0.3,
  match:0,matchMax:10,matchW:0.25,expand:0,expandSpare:4000,saints:0,saintsGap:2,saintsW:1,
  stand:1,floorInd:1,stdPieR:0.6,stdPieE:0.15,stdPieS:0.5,stdIndE:0.4,stdProE:0.3,
  // Nov 27 2026: the one-shot Standing actions (Trade Secrets' endorsed Build, Grand Architect's Settle, Titan of Industry's Expand)
  // and Clandestine Councilor / Indomitable / High Quartermaster, now that AI seats use them (59e_ai_extras.js)
  stdIndR:0.3,stdIndEa:0.2,stdIndS:0.3,stdCunCC:0.3,stdProR:0.2,stdProS:0.4,
  agenda:1,sack:1,fitMon:1,fitDom:1,offMon:1,sovFit:1,sovOff:1,leadSov:0,fitTurns:4,saintsGapFit:8,wealthStartFit:0.5,wealthStartOff:0.9,wonderFit:1.3,duress:1,duressW:1,duressFrom:-4,stdCunR:0.5,stdCunE:0.5,
  worth:0,worthMode:"max",worthFull:2500,worthHold:0.3,wInfl:2000,wBuild:1500,wSpeed:400,wRivalDoubt:400,
  deficit:0,defW:0.6,defAdd:0.3,defWOff:0.4,defFrom:0,cunGold:1,cunGoldFull:4000,doubtHold:1,dhW:0.6};
// ---- agenda (the culture's play): its own Domains, its listed Monuments and the Edicts of its style — Industry: Wealth and
// Wonders; Prowess: Vassalize (Capture a capital) and Imperium; Piety: Living Saints; Cunning: Duress.
// Edicts off the agenda are still taken when they come cheap.
const AI_HARD_AGENDA={Industry:["Wealth","Wonder","City Founder","Metropolis"],Prowess:["Vassalize","Imperium"],Piety:["Living Saints"],Cunning:["Agent of Chaos"]};   // Dec 20 2026: Duress deprecated
const aiHardFitEdict=(p,e)=>aiDoms(p).some(d=>(AI_HARD_AGENDA[d]||[]).includes(e));
// how well Monument t fits the culture: listed in its profile, else unlocked by one of its Domains, else off its play
function aiHardFit(p,t){const C=aiHardCfg();if(!C.agenda)return 1;if(((aiProfile(p)||{}).monuments||[]).includes(t))return C.fitMon;
  const u=String((R[t]||{}).unlock_raw||"");return aiDoms(p).some(d=>new RegExp("Sovereign\\s+"+d,"i").test(u))?C.fitDom:C.offMon;}
function aiHardCfg(){const C=Object.assign({},AI_HARD_DEF,RC.AI_HARD||{},globalThis.AI_HARD_OVERRIDE||{});C.horizon=Math.min(+C.horizon||40,+RC.GAME_TURN_LIMIT||40);return C;}   // the plan never looks past the game's last turn
function aiHard(p){return !!(p&&p.board&&PT(p).aiLevel==="hard");}
// a hard seat's culture play (59h_ai_hard_plays.js: conquest, crusade, saints, subvert, financier, builder); none until that layer loads
function aiHardPlay(p,k){return false;}
const AI_HARD_C={},AI_HARD_TH={rising:RIS,established:EST,sovereign:SOV};
const aiHardDom=w=>w[0].toUpperCase()+w.slice(1).toLowerCase();
// Domain Points this seat can still gain (DOMAIN_MAX less those gained; none once Renown is at its maximum), plus any unspent
function aiHardDPLeft(p){const b=p.board,cap=Math.max(0,(+RC.DOMAIN_MAX||99)-dpGained(p)),ren=Math.max(0,(+RC.RENOWN_MAX||30)-(D.renown||1));
  return Math.min(cap,ren)+(+b.dp||0);}
const aiHardTurnsLeft=()=>Math.max(1,(+aiHardCfg().horizon||40)-tTurn());
// an unlock text as needs: {need:{Domain: value}, any:[{n, th}]} ("Sovereign Cunning + Established Piety", "3 Established", "1 Rising")
function aiHardNeeds(u,acc){acc=acc||{need:{},any:[]};const T=String(u||""),re=/(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)/gi;let m;
  while((m=re.exec(T))){const d=aiHardDom(m[2]),th=AI_HARD_TH[m[1].toLowerCase()];acc.need[d]=Math.max(acc.need[d]||0,th);}
  const a=/(\d+)\s+(?:Domains?\s+at\s+)?(Rising|Established|Sovereign)\b/i.exec(T);if(a)acc.any.push({n:+a[1],th:AI_HARD_TH[a[2].toLowerCase()]});
  return acc;}
const aiHardMet=(A,nd)=>Object.keys(nd.need).every(d=>(A[d]||0)>=nd.need[d])&&nd.any.every(x=>DOMAINS.filter(d=>(A[d]||0)>=x.th).length>=x.n);
// Domain Points a set of needs still takes from the seat's current values
function aiHardGapTo(cur,nd){let g=0;Object.keys(nd.need).forEach(d=>{g+=Math.max(0,nd.need[d]-(cur[d]||0));});
  nd.any.forEach(x=>{const have=DOMAINS.filter(d=>(cur[d]||0)>=x.th||(nd.need[d]||0)>=x.th).length;
    if(have<x.n)g+=DOMAINS.filter(d=>(cur[d]||0)<x.th&&!((nd.need[d]||0)>=x.th)).map(d=>x.th-(cur[d]||0)).sort((a,b)=>a-b).slice(0,x.n-have).reduce((t,v)=>t+v,0);});
  return g;}
const aiHardCur=p=>Object.fromEntries(DOMAINS.map(d=>[d,aiDv(p,d)]));
const aiHardMons=()=>Object.keys(R).filter(t=>R[t].monument&&!R[t].deprecated);
// every Monument's path on board b, with its needs (its unlock + each Holding still to build on its line) and steps left; per turn
function aiHardGoals(q){const b=q.board,k="g"+tTurn()+"|"+q.id+"|"+(b.placed||[]).length+"|"+JSON.stringify(b.domains||{});if(AI_HARD_C[k])return AI_HARD_C[k];
  const out={};withBoard(b,()=>{const ctx=planCtx();aiHardMons().forEach(t=>{const g=planGoal(t,ctx),nd=aiHardNeeds(R[t].unlock_raw);
    g.h.forEach(s=>{if(s.st!=="done"&&s.st!=="building")aiHardNeeds((R[s.n]||{}).unlock_raw,nd);});
    const steps=g.h.concat(g.i).filter(s=>s.st!=="done").length,noRaw=g.h.some(s=>s.st==="blocked"&&/none on the map/.test(s.why||""));
    out[t]={t,g,nd,steps,noRaw,taken:!!g.taken};});});
  return AI_HARD_C[k]=out;}
// turns this seat needs for Monument t from now, or null if it can't (taken, no Raw Material, more points than it can gain)
function aiHardEst(q,t){const x=aiHardGoals(q)[t];if(!x||x.taken||x.noRaw)return null;const gap=aiHardGapTo(aiHardCur(q),x.nd);
  if(gap>aiHardDPLeft(q))return null;return {gap,est:Math.max(gap,x.steps*aiHardCfg().stepTurns),x};}
// a rival counts as racing for t when it can get there and is on its way (some of the line held, or the Standing near)
function aiHardRival(q,t){const e=aiHardEst(q,t);if(!e||!(e.x.g.done>0||e.gap<=3))return null;return e.est;}
function aiHardRace(p,t,mine){let f=1;D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const rt=aiHardRival(q,t);if(rt==null)return;
  const C=aiHardCfg();f=Math.min(f,rt<mine-2?C.raceLose:rt<=mine+2?C.raceClose:1);});return f;}
// 1 · strategy: the target Standing per Domain worth most Edicts
// a rival's distance to Sovereign in d, in points (59d_ai_race.js: turns at the rate it is visibly pushing d, for race seats)
function aiHardSovRival(p,q,d){return SOV-aiDv(q,d);}
function aiHardStratEval(p){const C=aiHardCfg(),cur=aiHardCur(p),left=aiHardDPLeft(p),TL=aiHardTurnsLeft(),G=aiHardGoals(p);
  const mons=aiHardMons().map(t=>{const e=aiHardEst(p,t);if(!e)return null;const pm=Math.max(0,1-e.est/TL)*aiHardRace(p,t,e.est)*aiHardFit(p,t);return pm>0?{t,nd:e.x.nd,pm}:null;}).filter(Boolean);
  const rivals=D.players.filter(q=>!sameP(q,p)&&seated().includes(q));
  const sov=d=>{if(D.players.some(q=>((q.board.edictLog||{})["Sovereign Standing"]||[]).includes(d)||aiDv(q,d)>=SOV&&!sameP(q,p)))return 0;
    const mine=SOV-cur[d],best=Math.min(...rivals.map(q=>aiHardSovRival(p,q,d)),99);if(mine>TL)return 0;return (mine<best?C.sovFirst:mine===best?C.sovTie:C.sovBehind)*(!C.agenda?1:aiDoms(p).includes(d)?C.sovFit:C.sovOff);};
  const lead=C.agenda&&(C.leadSov||(typeof aiSoloDom==="function"&&aiSoloDom(p)&&+aiSoloCfg().sov))?aiDoms(p).find(d=>cur[d]<SOV&&SOV-cur[d]<=left):null;   // the culture's lead Domain goes Sovereign
  const lv=d=>[...new Set([cur[d],RIS,EST,SOV].filter(v=>v>=cur[d]))];
  // rivals' "a lower <Domain> value gains Doubt +n" effects: matching the value stops n Doubt a turn
  const matches=[];D.players.forEach(q=>{if(sameP(q,p)||alliedP(p,q))return;
    epSources(q.board).filter(x=>x.kind==="lower"&&x.side==="doubt").forEach(x=>{const th=aiDv(q,x.dom),o=x.once&&matches.find(m=>m.once===x.src);
      if(o){o.th=Math.max(o.th,th);return;}matches.push({dom:x.dom,th,n:(+x.val||0)/(x.season?4:1),once:x.once?x.src:null});});});   // a once-only source (Righteous Zealot) stops only at the highest holder's value
  const SW=C.stand&&typeof aiStandWorth==="function"&&+aiStandCfg().on&&(aiTW(p)||{}).stand!==0?aiStandWorth(p):null;   // 59u: every Standing priced from its rules text (Dec 25 2026)
  let best=null;const val=A=>{const pm=mons.filter(m=>aiHardMet(A,m.nd)).map(m=>m.pm).sort((a,b)=>b-a);
    let v=pm.reduce((t,x,i)=>t+x*Math.pow(C.decay,i),0);DOMAINS.forEach(d=>{if(A[d]>=SOV&&cur[d]<SOV)v+=sov(d);});
    matches.forEach(m=>{if(cur[m.dom]<m.th&&A[m.dom]>=m.th)v+=C.matchW*m.n;});
    if(SW){const k=Math.min(1,TL/20);DOMAINS.forEach(d=>[["Rising",RIS],["Established",EST],["Sovereign",SOV]].forEach(([t,th])=>{if(cur[d]<th&&A[d]>=th)v+=SW[d][t]*k;}));
      if(C.duress&&EDICTS.Duress&&aiHardFitEdict(p,"Duress")&&!edictClosed(p.board,"Duress")){if(cur.Cunning<RIS&&A.Cunning>=RIS)v+=C.stdCunR*k;if(cur.Cunning<EST&&A.Cunning>=EST)v+=C.stdCunE*k;}}
    else if(C.stand){const k=Math.min(1,TL/20),up=(d,th)=>cur[d]<th&&A[d]>=th;   // Standing effects, worth less as the game runs out
      if(up("Piety",RIS))v+=C.stdPieR*k;                                                    // Divine Mandate: Faith +1 a turn
      if(up("Piety",EST))v+=C.stdPieE*k*rivals.filter(q=>aiDv(q,"Piety")<EST).length*2;     // One True Gospel: Doubt +2 a turn on each lower rival
      if(up("Piety",SOV))v+=C.stdPieS*k*(typeof aiSovActW==="function"?aiSovActW():1);                                                    // Supreme Hierophant: Public Order never below 0 (Dec 20 2026; was 4)
      if(C.duress&&EDICTS.Duress&&aiHardFitEdict(p,"Duress")&&!edictClosed(p.board,"Duress")){if(up("Cunning",RIS))v+=C.stdCunR*k;if(up("Cunning",EST))v+=C.stdCunE*k;}
      if(up("Industry",EST))v+=C.stdIndE*k;if(up("Prowess",EST))v+=C.stdProE*k;             // an extra Settlement / Army
      {const w=+aiTemper(p).war||0,wf=w>=3?1.5:w>=1?1:0.5,cf=aiDoms(p).includes("Cunning")?1.5:0.6;
       if(up("Industry",RIS))v+=(+C.stdIndR||0)*k;if(up("Industry",EST))v+=(+C.stdIndEa||0)*k;if(up("Industry",SOV))v+=(+C.stdIndS||0)*k;   // free endorsed Build / Settle / Expand
       if(up("Cunning",RIS))v+=(+C.stdCunCC||0)*k*cf;                                       // Clandestine Councilor: a rival abstains
       if(up("Prowess",RIS))v+=(+C.stdProR||0)*k*wf;if(up("Prowess",SOV))v+=(+C.stdProS||0)*k*wf;}}   // Indomitable; High Quartermaster
    return v;};
  const L=DOMAINS.map(lv),styled=typeof aiStyled==="function"&&aiStyled(p);
  for(const a of L[0])for(const b_ of L[1])for(const c of L[2])for(const e of L[3]){const A={[DOMAINS[0]]:a,[DOMAINS[1]]:b_,[DOMAINS[2]]:c,[DOMAINS[3]]:e};
    const gap=DOMAINS.reduce((t,d)=>t+A[d]-cur[d],0);if(gap>left||(lead&&A[lead]<SOV)||(styled&&!aiShapeOk(p,A,cur)))continue;
    if(C.stand&&C.floorInd&&A.Industry<RIS&&gap+RIS-A.Industry<=left)continue;               // Rising Industry: income Holdings, endorsed Build
    const v=val(A)-0.001*gap;if(!best||v>best.v)best={A,v};}
  return {best:best||{A:cur,v:0},val};}
function aiHardStrat(p){const x=PT(p),t=tTurn();if(x.aiHardStrat&&x.aiHardStrat.t===t)return x.aiHardStrat;
  const C=aiHardCfg(),cur=aiHardCur(p),E=aiHardStratEval(p),old=x.aiHardStrat&&x.aiHardStrat.A;
  let A=E.best.A,v=E.best.v;
  if(old){const O=Object.fromEntries(DOMAINS.map(d=>[d,Math.max(old[d]||0,cur[d])])),gap=DOMAINS.reduce((t,d)=>t+O[d]-cur[d],0);
    if(gap<=aiHardDPLeft(p)){const ov=E.val(O);if(ov*C.keep>=v){A=O;v=ov;}}}
  x.aiHardStrat={t,A,v};return x.aiHardStrat;}
// 2 · the seat's Monument chains, best first (same shape as aiPlan: {t, g, dp, score})
function aiHardPlan(p){const b=p.board,key=[tTurn(),(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(","),JSON.stringify(b.domains||{}),D.renown].join("|"),c=AI_HARD_C[p.id];
  if(c&&c.key===key)return c.L;const C=aiHardCfg(),A=aiHardStrat(p).A,prev=new Set(PT(p).aiHardChains||[]);
  const L=aiHardMons().map(t=>{const e=aiHardEst(p,t);if(!e||!aiHardMet(A,e.x.nd))return null;const rf=aiHardRace(p,t,e.est);
    const score=e.est+(rf<=C.raceLose?C.raceLosePen:rf<1?C.raceClosePen:0)-(prev.has(t)?C.stick:0)-(aiHardFit(p,t)-1)*C.fitTurns;return {t,g:e.x.g,dp:e.gap,score};}).filter(Boolean).sort((x,y)=>x.score-y.score);
  PT(p).aiHardChains=L.slice(0,+C.chains||3).map(c=>c.t);AI_HARD_C[p.id]={key,L};return L;}
// 3 · Domain Points
function aiHardPickDomain(p){const b=p.board,A=aiHardStrat(p).A,cur=aiHardCur(p),inA=s=>(A[s.dom]||0)>=s.th;
  if(!aiCashOutlook(p).ok&&cur.Industry<RIS)return {dom:"Industry",why:"economy (Rising Industry)"};
  if(aiBanditThreat(p)>=0.4&&cur.Prowess<RIS)return {dom:"Prowess",why:"Bandits (Rising Prowess)"};
  {const m=aiHardCfg().match?aiDoubtMatch(p):null;if(m&&m.th-cur[m.dom]<=+aiHardCfg().matchMax)return {dom:m.dom,why:m.why};}   // a rival's per-turn Doubt on lower values
  for(const x of aiChainStand(p)){const st=x.steps.filter(s=>!aiHas(b,s)&&inA(s)).sort((u,v)=>u.th-v.th)[0];if(st)return {dom:st.dom,why:st.tier+" "+st.dom+" for "+x.why};}
  const short=DOMAINS.filter(d=>cur[d]<(A[d]||0));
  if(short.length){const race=d=>A[d]>=SOV&&!D.players.some(q=>!sameP(q,p)&&aiDv(q,d)>=SOV)?0:1,
      d=short.sort((x,y)=>race(x)-race(y)||(A[x]-cur[x])-(A[y]-cur[y]))[0];
    return {dom:d,why:"strategy: "+d+" to "+A[d]+(race(d)===0?" (Sovereign race)":"")};}
  return null;}
// 4 · gold kept back for the Wealth Edict
function aiHardReserve(p){const C=aiHardCfg(),W=+RC.WEALTH_EDICT_GOLD||0,b=p.board;if(!(C.wealth||aiHardPlay(p,"financier"))||!(W>0)||edictClosed(b,"Wealth"))return 0;
  const st=!C.agenda?C.wealthStart:aiHardFitEdict(p,"Wealth")?C.wealthStartFit:C.wealthStartOff;
  return (+b.treasury||0)>=W*st||((b.edictTimers||{}).Wealth>0)?W:0;}
// 5 · a Holding's gold over a year as it is paid (seasonal economy: once a year; per-turn economy: every turn)
function aiHardYearGold(p,n){const r=R[n]||{},E=seasonEcon(),k=E?1:SEAS_ORDER.length,b=p.board;let flat=0,sea=0,fall2=0,scale=0,craft=0;
  const held=(b.placed||[]).filter(x=>pActive(x)),nat=held.filter(x=>NATURAL.has(x.name)).length+1;
  (r.innate||[]).forEach(a=>{if(a.cat==="craft"&&a.flat&&!a.season)craft+=+a.val||0;if(a.cat!=="gold")return;
    if(a.scale){const hs=new Set((b.settlements||[]).filter(s=>s.tier==="Hamlet").map(s=>String(s.id)));scale+=a.scale.per*(a.scale.of==="natural"?nat:a.scale.of==="hamlet"?held.filter(x=>hs.has(String(x.sid))).length+1:held.filter(x=>(R[x.name]||{}).type&&R[x.name].type.toLowerCase()===a.scale.of).length);return;}
    if(!a.flat)return;if(a.season)sea+=+a.val||0;else flat+=+a.val||0;if(a.season==="Fall")fall2+=+a.val||0;});
  if(srcHas(b,"fall_twice"))sea+=fall2;   // Manor House (NEW_ECON): "In Fall" Gold twice
  if(efxOf("h:"+n,"fall_twice").length)sea+=held.reduce((t,x)=>t+((R[x.name]||{}).innate||[]).reduce((u,a)=>u+(a.cat==="gold"&&a.flat&&a.season==="Fall"?+a.val||0:0),0),0);
  const fall=SEASON_DBL_TIER("Fall"),hamlet=fall&&hamletRoot(n)&&(b.settlements||[]).some(s=>s.tier===fall)?flat:0;   // Fall: Hamlet Holdings pay again
  const partners=D.players.filter(q=>!sameP(q,p)&&tradeOpen(p.id,q.id)).length,tr=craft*(+DATA.tradePerCraft||100)*Math.max(partners,hasRoad(p.id)?1:0.5);
  const up=E?(NATURAL.has(n)?0:+((E.holding_upkeep||{})[r.monument?"Monument":"Holding"])||0):k*(r.upkeep!=null?+r.upkeep:NATURAL.has(n)?0:((PUP.byType||{})[r.type]??PUP.def??0));
  return (flat+scale)*k+sea+hamlet+tr*k-up;}

// 6 · Holding worth (worth): a Holding's value in gold over a year, from everything the board's parser reads in its text —
//   its gold as paid (flat, in a Season, scaling, the Fall Hamlet payout) and Craft as Trade Income, less its Upkeep (aiHardYearGold);
//   its own Faith / Doubt (AI_PO_GOLD a turn); Upkeep −N; Supply −N (full with Armies); Influence (wInfl); Extort; Build Timer −N
//   (wBuild); Speed (wSpeed, full with Armies); Tax Income is Doubled; No Upkeep on <tier> Infrastructure (what this seat's pays);
//   Gold +N per Faith / Doubt / Craft (this seat's now); Doubt it gives rivals (wRivalDoubt each). Conditional clauses count nothing.
//   Army gear and Monument chains are weighed elsewhere (aiGearGain, aiChains).
function aiHardWorth(p,n){const r=R[n]||{},b=p.board,C=aiHardCfg(),T=SEAS_ORDER.length||4,arm=(b.armies||[]).length>0,m=boardMetrics(b),SE=seasonEcon();
  let g=aiHardYearGold(p,n)+aiHoldPO(n)*(+RC.AI_PO_GOLD||0)*T;
  (r.innate||[]).forEach(a=>{const v=Math.abs(+a.val||0),tx=String(a.text||"").trim();if(a.cond)return;
    if(a.cat==="dues")g+=v;
    else if(a.cat==="upkeep")g+=arm?v:0.3*v;
    else if(a.cat==="influence")g+=v*C.wInfl;
    else if(a.cat==="extort")g+=v*T*0.7;
    else if(a.cat==="build_timer")g+=v*C.wBuild;
    else if(a.cat==="speed")g+=v*C.wSpeed*(arm?1:0.3);
    else if(a.cat==="other"){const x=/^Gold \+(\d+) per (Faith|Doubt|Craft|Influence)\b/i.exec(tx);if(x){const k=x[2].toLowerCase();
      g+=+x[1]*(k==="craft"?(+m.craft||0)+1:k==="influence"?influenceTotal(b)*T:Math.max(0,+m[k]||0)*T);}}});
  efxOf("h:"+n,"tax_plus").forEach(x=>{g+=(x[1]==="+"?1:-1)*(+x[2]||0)*(b.settlements||[]).filter(s=>settTax(b,s)>0).length;});   // Tax +X a year per tax-paying Settlement
  efxOf("h:"+n,"no_upkeep_tier").forEach(x=>{const t=String(x[1]).toLowerCase();
    Object.keys(b.infra||{}).forEach(i=>{if(b.infra[i]&&INFRA[i]&&String(INFRA[i].tier||"").toLowerCase()===t)g+=SE?winterInfraUp(i,b):(+INFRA[i].upkeep||0)*T;});});
  const rivals=D.players.filter(q=>!sameP(q,p)&&seated().includes(q));
  {const x=hitOf("h:"+n,"trade_doubt");if(x)g+=+x[1]*C.wRivalDoubt*rivals.filter(q=>!tradeOpen(p.id,q.id)).length;}
  {const x=hitOf("h:"+n,"fd_others_without");if(x&&/doubt/i.test(x[3]))g+=+x[4]*(x[1]?1:T)*C.wRivalDoubt*rivals.filter(q=>!holdsActive(q.board,String(x[2]).trim())).length;}
  return Math.round(g);}

// 7 · Deficit (deficit) — OFF since Nov 28 2026: the Deficit modifier was folded into Insolvent (Treasury, not the year's net): Destabilize takes one Settlement's tax at the next Winter, Intercept Caravan the Trade Income of the next
//   trade Season; either can turn the target's year net negative at the Winter check (bill_season), which is Deficit: Doubt every
//   Season, one more each Winter it lasts. Projected from the target's year so far plus every Season's net up to that Winter, as its
//   board stands (gold already diverted is out of it). Without the seasonal economy: the next Empire Phase's net.
//   {proj: year net without this action, cut: gold it diverts, tip: proj ≥ 0 and proj − cut < 0}
function aiHardDefCut(q,act){const b=q.board,SE=seasonEcon(),B=BST(),S=[];let s=nextSeason();
  if(SE){for(let i=0;i<SEAS_ORDER.length;i++){S.push(s);if(s===SE.bill_season)break;s=SEAS_ORDER[(SEAS_ORDER.indexOf(s)+1)%SEAS_ORDER.length];}}else S.push(s);
  const proj=(SE?(+b.yearNet||0):0)+S.reduce((t,x)=>t+Math.round(seasonNet(b,x).net||0),0);let cut=0;
  if(act==="Destabilize"&&S.includes("Winter"))cut=Math.max(0,...(b.settlements||[]).filter(st=>!B.dest[q.id+":"+st.id]).map(st=>settTax(b,st)));
  if(act==="Intercept Caravan"&&!B.ic[q.id]&&SE&&S.includes(SE.trade_season))cut=Math.round(tradeRaw(b,SE.trade_season).total||0);
  return {proj,cut,tip:proj>=0&&proj-cut<0};}
// 8 · Doubt Holdings (doubtHold): Doubt a Holding's own effect gives a rival each turn, or adds to this seat's Cunning actions —
//   the Doubt Duress counts (Corsair Haven, Pilgrimage Site, Toxicarium, Inquisitorial Palace, Imperial Palace …)
function aiHardRivalDoubt(p,n){const k="h:"+n,rivals=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q));if(!rivals.length)return 0;let v=0;
  {const x=hitOf(k,"trade_doubt");if(x&&rivals.some(q=>!tradeOpen(p.id,q.id)))v+=+x[1];}
  {const x=hitOf(k,"fd_others_without");if(x&&/doubt/i.test(x[3])&&rivals.some(q=>!holdsActive(q.board,String(x[2]).trim())))v+=+x[4]/(x[1]?4:1);}
  {const x=hitOf(k,"border_fd");if(x&&/doubt/i.test(x[1]))v+=0.5*(+x[2]);}
  {const x=hitOf(k,"ep_lower");if(x&&/doubt/i.test(x[2]))v+=0.5*(+x[3]);}
  {const x=hitOf(k,"cunning_extra_doubt");if(x)v+=(x[1]?0.4:1)*(+x[2]);}
  {const x=hitOf(k,"doubt_all_plus");if(x)v+=+x[1];}
  return v;}

// ---- hooks: each falls through to 55_ai.js for normal seats ----
{const _plan=aiPlan;aiPlan=function(p){return aiHard(p)&&aiHardCfg().monuments?aiHardPlan(p):_plan(p);};}
{const _k=aiSeatKnobs;aiSeatKnobs=function(p,k){return p&&aiHard(p)?Object.assign({},_k(p,k),aiHardCfg()[k]||{}):_k(p,k);};}   // AI_HARD.spine / AI_HARD.path: a hard seat's own knob values
{const _n=aiChainsN;aiChainsN=function(p){return aiHard(p)&&aiHardCfg().monuments?+aiHardCfg().chains||_n(p):_n(p);};}
// the lead: the strategy's Domains, highest target first (Council vote, Sovereign goal, "N Established" picks)
{const _lean=aiLean;aiLean=function(p){if(!aiHard(p)||!aiHardCfg().strat)return _lean(p);const A=aiHardStrat(p).A;
  return DOMAINS.slice().sort((x,y)=>(A[y]||0)-(A[x]||0)||aiDv(p,y)-aiDv(p,x));};}
{const _pick=aiPickDomain;aiPickDomain=function(p){if(!aiHard(p)||!aiHardCfg().strat)return _pick(p);const c=aiHardPickDomain(p);
  if(c){PT(p).aiDP=null;return c;}return _pick(p);};}
{const _arch=aiArch;aiArch=function(p){const a=_arch(p);if(aiHard(p))a.reserve+=aiHardReserve(p);return a;};}
// Candidates, re-weighted; each score is rescaled by the same factors 55_ai.js applied (pass chance, archetype, lie-low)
//   Build: economy (and a share of holdings) from the year's gold
//   Settle / Expand (expand): Wards are what Holdings need; with gold to spare and Builds held up for want of a Ward, they come first
//   Living Saints (saints): within saintsGap of Public Order's maximum, Faith counts toward the Edict and Doubt-costing actions wait
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!aiHard(p))return L;
  const C=aiHardCfg(),b=p.board,surv=aiSurvival(p).ok,econ=aiCashOutlook(p).ok?(aiDoms(p).includes("Industry")?0.6:0.3):1;
  const rescore=(c,f)=>{const base=Math.max(0,aiScore(c.serves,surv)-(c.pen||0));if(!(base>0))return;const m=c.score/base;f(c);
    c.score=Math.max(0,aiScore(c.serves,surv)-(c.pen||0))*m;c.prio=aiTop(c.serves,surv);};
  if(C.econ)L.forEach(c=>{if(c.act!=="Build"||!c.sub)return;rescore(c,c=>{const yv=aiHardYearGold(p,c.sub.slice(2)),f=Math.max(0,Math.min(1,yv/C.valFull));
    c.serves.economy=yv>0?Math.max(0.3,econ)*f:0;c.serves.holdings=Math.min(1,(c.serves.holdings||0)+C.valHold*f);c.why+=" · "+Math.round(yv)+"/yr";});});
  if(C.worth)L.forEach(c=>{if(c.act!=="Build"||!c.sub||c.gear||(c.serves.monuments||0)>0)return;const w=aiHardWorth(p,c.sub.slice(2)),f=Math.max(0,Math.min(1,w/C.worthFull));
    rescore(c,c=>{const e=Math.max(0.3,econ)*f;c.serves.economy=C.worthMode==="max"?Math.max(c.serves.economy||0,e):e;
      c.serves.holdings=Math.min(1,(c.serves.holdings||0)+C.worthHold*f);c.why+=" · worth "+w+"/yr";});});
  if(C.expand){const spare=Math.min(+b.treasury||0,aiCashOutlook(p).low)-aiHardReserve(p),
      L_=buildOpts(p).filter(o=>o.v.startsWith("b:")),full=L_.length?L_.filter(o=>/no free Ward/.test(o.label)).length/L_.length:0,roots=aiUnrooted(p)>aiFreeWards(p);
    if(full>=0.3||roots)L.forEach(c=>{if((c.act!=="Settle"&&c.act!=="Expand")||spare<(+c.cost||0)+C.expandSpare)return;
      rescore(c,c=>{c.serves.holdings=1;c.serves.economy=Math.max(c.serves.economy||0,0.6);if(roots)c.serves.monuments=Math.max(c.serves.monuments||0,0.7);c.why+=" · Wards for "+(roots?"a chain's Root":"Builds");});});}
  // Agent of Chaos (Dec 20 2026): a Sovereign-Cunning seat with it open aims its Cunning actions at players not yet ticked off
  if(EDICTS["Agent of Chaos"]&&!edictClosed(b,"Agent of Chaos")&&aiDv(p,"Cunning")>=SOV&&(!C.agenda||aiHardFitEdict(p,"Agent of Chaos")))
    L.forEach(c=>{if(c.dom!=="Cunning"||!c.tgt)return;const q=pById(c.tgt);if(!q||(b.chaosOn||{})[q.id])return;
      rescore(c,c=>{c.serves.edicts=Math.max(c.serves.edicts||0,0.6);c.why+=" · Agent of Chaos on "+q.name;});});
  // Duress (duress): a Cunning action whose Doubt would put a rival at PO_MIN starts the Edict's timer — a seat whose agenda has it goes for it
  if(C.duress&&EDICTS.Duress&&!edictClosed(b,"Duress")&&(!C.agenda||aiHardFitEdict(p,"Duress"))){const dz=+RC.CUNNING_DOUBT||1;
    L.forEach(c=>{if(((DATA.actions||{})[c.act]||{}).domain!=="Cunning"||c.tgt==null)return;const q=pById(c.tgt);if(!q||sameP(q,p))return;const po=+q.board.po||0;
      const mine=((q.board.duress||{})[p.id]!=null);   // under this seat's Duress Timer: keep the Doubt coming so they stay at PO_MIN
      if(mine){rescore(c,c=>{c.serves.edicts=Math.max(c.serves.edicts||0,C.duressW);c.why+=" · keep "+q.name+" under Duress";});return;}
      if(po>PO_MIN&&po<=C.duressFrom){const w=C.duressW*(po-dz<=PO_MIN?1:0.5+0.5*(C.duressFrom-po)/Math.max(1,C.duressFrom-PO_MIN-dz));
        rescore(c,c=>{c.serves.edicts=Math.max(c.serves.edicts||0,w);c.why+=" · Duress on "+q.name+" (Public Order "+po+")";});}});}
  // Deficit (deficit) and the gold a Destabilize / Intercept Caravan diverts (cunGold): a seat chasing Duress weighs Deficit as Edict
  // progress (on top of the Duress weight when the target is near or at PO_MIN); other hard seats as harm to a rival
  {const fitD=C.duress&&EDICTS.Duress&&!edictClosed(b,"Duress")&&(!C.agenda||aiHardFitEdict(p,"Duress"));
    if(C.deficit||C.cunGold)L.forEach(c=>{if((c.act!=="Destabilize"&&c.act!=="Intercept Caravan")||c.tgt==null)return;const q=pById(c.tgt);if(!q||sameP(q,p))return;
      const x=aiHardDefCut(q,c.act),po=+q.board.po||0,near=((q.board.duress||{})[p.id]!=null)||(po>PO_MIN&&po<=C.duressFrom);
      if(!(C.cunGold&&x.cut>0)&&!(C.deficit&&x.tip&&(fitD?po<=C.defFrom||near:true)))return;
      rescore(c,c=>{if(C.cunGold&&x.cut>0)c.serves.economy=Math.max(c.serves.economy||0,econ*Math.min(1,x.cut/C.cunGoldFull));
        if(C.deficit&&x.tip){if(fitD&&(po<=C.defFrom||near))c.serves.edicts=Math.max(c.serves.edicts||0,near?C.duressW+C.defAdd:C.defW);
          else c.serves.diplomacy=Math.max(c.serves.diplomacy||0,C.defWOff);
          c.why+=" · Deficit on "+q.name+" (year "+x.proj+" → "+(x.proj-x.cut)+")";}});});
    if(C.doubtHold&&fitD)L.forEach(c=>{if(c.act!=="Build"||!c.sub)return;const rv=aiHardRivalDoubt(p,c.sub.slice(2));if(!(rv>0))return;
      rescore(c,c=>{c.serves.edicts=Math.max(c.serves.edicts||0,Math.min(1,rv)*C.dhW);c.why+=" · Doubt on rivals "+rv+"/turn (Duress)";});});}
  if(C.agenda&&aiHardFitEdict(p,"Wonder"))L.forEach(c=>{if(c.act==="Improve"&&String(c.sub||"").startsWith("w:"))c.score*=C.wonderFit;});
  if((C.saints||aiHardPlay(p,"saints"))&&!edictClosed(b,"Living Saints")&&(+b.po||0)>=PO_MAX-(C.agenda&&aiHardFitEdict(p,"Living Saints")?C.saintsGapFit:C.saintsGap)){const po=+b.po||0;
    L.forEach(c=>{const fg=(c.tags||[]).includes("faith_gain");if(fg)rescore(c,c=>{c.serves.faith=Math.max(c.serves.faith||0,C.saintsW);c.serves.edicts=Math.max(c.serves.edicts||0,0.7*C.saintsW);c.why+=" · Living Saints";});
      if(c.doubt>0||(c.act==="Build"&&aiHoldPO(String(c.sub||"").slice(2))<0&&!aiDoubtCovered(p,String(c.sub||"").slice(2))))c.score*=po>=PO_MAX?0.2:0.5;});}
  return L.filter(c=>c.score>0).sort((x,y)=>y.score-x.score);};}
// Prowess agenda (Vassalize = Capture a player's capital): at war, a hard Prowess seat's (or a soft_capital seat's) Armies march on the enemy's capital —
// that enemy's other Settlements drop out of the March targets (its Armies stay targets)
{const _mt=aiMoveTargets;aiMoveTargets=function(p){const T=_mt(p);if(!(aiHard(p)&&aiHardCfg().agenda&&aiHardFitEdict(p,"Vassalize"))&&!aiCapHunt(p))return T;   // also a soft_capital seat (58_ai_temper.js)
  const M=mapState(),capOf=q=>{const s=capitalOfP(q);return s?settHex(q,s):null;};
  const hard=aiHard(p)&&aiHardCfg().agenda&&aiHardFitEdict(p,"Vassalize");   // a soft_capital seat keeps the other targets: its capital sorts first (55_ai.js aiMove)
  return T.filter(t=>{if(!hard)return true;const c=M.cells[t.k],q=c&&cellPlayer(c);if(!q||c.type==="Army"||!effPair(p.id,q.id).war)return true;const k=capOf(q);return !k||k===t.k;})
    .map(t=>{const c=M.cells[t.k],q=c&&cellPlayer(c);if(q&&c.type!=="Army"&&capOf(q)===t.k)t.why+=" (capital: Vassalize)";return t;});};}
function capitalOfP(q){return ((q.board||{}).settlements||[]).find(s=>s.capital)||null;}
// a won Siege (the Host's Capture / Sack choice, made for an AI besieger): "capture" or {sack: Ward index}. Normal seats Capture.
// Hard seats Capture a capital (Vassalize) and anything while under their Era's Settlement cap; past it they Sack, and the Ward
// that leaves play is the one carrying most Holdings
function aiSiegeChoice(p,t){if(!aiHard(p)||!aiHardCfg().sack)return "capture";const q=pById(t.tp),s=q&&settById(q,t.sid);if(!s||s.capital)return "capture";
  const h=hudData(p);if(h.settCap==null||h.setts<h.settCap)return "capture";
  const W=sackWards(q,s);let k=0;W.forEach((w,i)=>{if(w.length>W[k].length)k=i;});return {sack:k};}

// a seat chasing Duress picks its Cunning mark: a rival under its Duress Timer (keep them down), else the non-allied rival nearest
// PO_MIN (from duressFrom down, not yet there);
// otherwise the normal mark (the stronger side of someone else's war, or the leader)
{const _ct=aiCunningTarget;aiCunningTarget=function(p){const C=aiHardCfg();
  if(aiHard(p)&&C.duress&&EDICTS.Duress&&!edictClosed(p.board,"Duress")&&(!C.agenda||aiHardFitEdict(p,"Duress"))){
    const O=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q)),held=O.find(q=>((q.board.duress||{})[p.id]!=null));
    if(held)return {q:held,why:"Duress: keep "+held.name+" at Public Order "+PO_MIN};
    const q=O.filter(q=>(+q.board.po||0)>PO_MIN&&(+q.board.po||0)<=C.duressFrom).sort((x,y)=>(+x.board.po||0)-(+y.board.po||0))[0];
    if(q)return {q,why:"Duress: "+q.name+" at Public Order "+(+q.board.po||0)};
    // none near PO_MIN yet: the lowest-Public-Order rival a Destabilize or Intercept Caravan would put into Deficit
    if(C.deficit){const d=O.filter(q=>(+q.board.po||0)>PO_MIN&&(+q.board.po||0)<=C.defFrom&&(aiHardDefCut(q,"Destabilize").tip||aiHardDefCut(q,"Intercept Caravan").tip))
        .sort((x,y)=>(+x.board.po||0)-(+y.board.po||0))[0];
      if(d)return {q:d,why:"Duress: Deficit on "+d.name+" (Public Order "+(+d.board.po||0)+")"};}}
  return _ct(p);};}
