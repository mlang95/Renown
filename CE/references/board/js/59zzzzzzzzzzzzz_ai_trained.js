// ---- Trained AI and seat styles (Dec 22 2026, designer: "Hard / Trained", "Domain / Culture") -----------------------------------
// Skill   PT(p).aiLevel "hard" = the Hard AI unchanged; "trained" = the Hard AI with learned weights over what it already scores,
//         plus signals that read its opponents. The weights come from simulations (Simulator/learn.py), never from the rules.
// Style   PT(p).aiStyle "domain"  = the planner only aims at splits where an outside Domain stops at Rising until every Domain of the
//                       culture is (or is planned) Sovereign; after that it spends freely
//                       "culture" = the same, and Monuments weigh by fit: on the culture's list, every Domain it needs is the culture's
//                       own (general), or neither (off)
//                       ""        = no style (the simulator's yardstick: the Hard AI as every run before Dec 22 2026 played it)
// A weight w is a power: the value it scales is multiplied by exp(w), so 0 everywhere = the Hard AI. Signals (sig 1) are 0..1 facts
// about rivals; exp(w x signal). A seat's weights: PT(p).aiTW (one seat, the learning runs), else RC.AI_TRAINED.w in the data.
//   s = how far a learning run spreads the weight (standard deviation); set by the analysis, not tuned by hand
const AI_TW_SPACE={
  // the planner (56_ai_hard.js): Domain and Monument strategy
  pStep:{s:0.3},pKeep:{s:0.1},pStick:{s:0.5},pSov:{s:0.4},pStand:{s:0.5},pRace:{s:0.5},pChains:{s:0.35},pDecay:{s:0.12},
  // each Domain's Standings on their own, on top of pStand (Dec 23 2026: Established Prowess is where Parry comes from)
  pStInd:{s:0.4},pStPro:{s:0.4},pStPie:{s:0.4},pStCun:{s:0.4},
  // the same with Standings priced from their rules text (59u, Dec 26 2026); the four above were learned against the old numbers and don't count there
  wInd:{s:0.5},wPro:{s:0.5},wCun:{s:0.5},wPie:{s:0.5},
  // what things are worth in gold
  vInfl:{s:0.5},vPO:{s:0.5},vAuth:{s:0.5},vBuild:{s:0.5},vFx:{s:0.4},
  // priorities (AI_PRIORITIES)
  qEcon:{s:0.25},qFaith:{s:0.25},qDipl:{s:0.25},qHold:{s:0.25},qMon:{s:0.25},qEdict:{s:0.25},
  // kinds of action; the second of a pair is how the weight moves over the game (-1 first turn .. +1 last)
  aMon:{s:0.25},aMonT:{s:0.25},aBuild:{s:0.25},aBuildT:{s:0.25},aRoot:{s:0.3},aSettle:{s:0.35},aSettleT:{s:0.35},aMuster:{s:0.35},aMusterT:{s:0.35},
  aWar:{s:0.45},aPillage:{s:0.4},aCun:{s:0.4},aCunT:{s:0.4},aPiety:{s:0.35},aTrade:{s:0.45},aAlly:{s:0.45},
  // Dec 23 2026: Holdings that arm its Force, ones that unlock a better Retinue, and two kinds of Cunning action
  aGear:{s:0.35},aGearT:{s:0.35},aTroop:{s:0.4},aDestab:{s:0.4},aRaze:{s:0.4},
  // gold kept back before the Winter bill; how early and how hard it saves for Merchant King
  gKeep:{s:0.6},gKing:{s:0.5},
  // nerve: up = it asks for better odds before it fights / before it goes to war; vPush up = Influence only behind its strongest views
  nFight:{s:0.45},nWar:{s:0.25},vPush:{s:0.5},
  // reading opponents
  rHitLead:{s:0.6,sig:1},rHitMon:{s:0.6,sig:1},rWarWeak:{s:0.6,sig:1},rArm:{s:0.6,sig:1},rPactArm:{s:0.6,sig:1},rTradeLead:{s:0.8,sig:1},rBehind:{s:0.4,sig:1},
  rVoteLead:{s:1.6,sig:1},rVoteMon:{s:1.4,sig:1}};
let AI_SEAT=null;   // the seat whose decision is being worked out: the seat-less value tables (aiHardCfg, aiBWCfg, aiPrioW) read its weights
const aiTrained=p=>!!(p&&p.board&&PT(p).aiLevel==="trained");
{const _h=aiHard;aiHard=function(p){return _h(p)||aiTrained(p);};}
function aiTW(p){if(!aiTrained(p))return null;return PT(p).aiTW||(RC.AI_TRAINED||{}).w||null;}
const aiTwX=(W,k)=>W&&+W[k]?Math.exp(+W[k]):1;
// run the seat's own decisions with its weights in force (the innermost seat counts: a rival's worth is always read the same way)
for(const _wrap of [()=>{const f=aiCandidates;aiCandidates=function(p){const k=AI_SEAT;AI_SEAT=p;try{return f(p);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiHardPlan;aiHardPlan=function(p){const k=AI_SEAT;AI_SEAT=p;try{return f(p);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiHardStrat;aiHardStrat=function(p){const k=AI_SEAT;AI_SEAT=p;try{return f(p);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiPickDomain;aiPickDomain=function(p){const k=AI_SEAT;AI_SEAT=p;try{return f(p);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiBoardWorth;aiBoardWorth=function(p,n){const k=AI_SEAT;AI_SEAT=p;try{return f.apply(this,arguments);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiIntents;aiIntents=function(p){const k=AI_SEAT;AI_SEAT=p;try{return f(p);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiPerform;aiPerform=function(p,E){const k=AI_SEAT;AI_SEAT=p;try{return f.apply(this,arguments);}finally{AI_SEAT=k;}};},
  ()=>{const f=aiVoteAll;aiVoteAll=function(p,R){const k=AI_SEAT;AI_SEAT=p;try{return f.apply(this,arguments);}finally{AI_SEAT=k;}};}])_wrap();
// 1 · the value tables, scaled by the weights
{const _c=aiHardCfg;aiHardCfg=function(){const C=_c(),W=aiTW(AI_SEAT),st=AI_SEAT&&PT(AI_SEAT).aiStyle;
  if(st==="culture"){const F=aiStyleCfg();C.fitMon=F.fitMon;C.fitDom=F.fitDom;C.offMon=F.offMon;}
  if(!W)return C;const m=(k,...L)=>{const x=aiTwX(W,k);if(x!==1)L.forEach(f=>C[f]=(+C[f]||0)*x);};
  m("pStep","stepTurns");m("pStick","stick");m("pSov","sovFirst","sovTie","sovBehind");m("pRace","raceLosePen","raceClosePen");
  m("pStand","stdPieR","stdPieE","stdPieS","stdIndE","stdProE","stdIndR","stdIndEa","stdIndS","stdCunCC","stdProR","stdProS","stdCunR","stdCunE");
  m("pStInd","stdIndR","stdIndE","stdIndEa","stdIndS");m("pStPro","stdProR","stdProE","stdProS");m("pStPie","stdPieR","stdPieE","stdPieS");m("pStCun","stdCunR","stdCunE","stdCunCC");
  if(+W.pKeep)C.keep=Math.max(1,C.keep*aiTwX(W,"pKeep"));if(+W.pChains)C.chains=Math.max(1,Math.round(C.chains*aiTwX(W,"pChains")));
  if(+W.pDecay)C.decay=Math.min(1,C.decay*aiTwX(W,"pDecay"));
  if(+W.pRace){const x=aiTwX(W,"pRace");C.raceLose=Math.pow(C.raceLose,x);C.raceClose=Math.pow(C.raceClose,x);}
  m("vInfl","wInfl");m("vBuild","wBuild","wSpeed");return C;};}
{const _c=aiBWCfg;aiBWCfg=function(){const C=_c(),W=aiTW(AI_SEAT);if(!W)return C;const x=aiTwX(W,"vAuth"),y=aiTwX(W,"vFx");
  if(x!==1){C.wAuth*=x;C.wEnvoyPower*=x;C.wEnvoyRival*=x;}if(y!==1)C.scoreDiv/=y;return C;};}
// Public Order in gold: the difference from the shared value goes on top of what the board-worth layer returns
{const _w=aiBoardWorth;aiBoardWorth=function(p,n){const v=_w.apply(this,arguments),x=aiTwX(aiTW(p),"vPO");return x===1||!v||!+v.po?v:Object.assign({},v,{po:v.po*x});};}
{const Q={economy:"qEcon",faith:"qFaith",diplomacy:"qDipl",holdings:"qHold",monuments:"qMon",edicts:"qEdict"},_q=aiPrioW;
 aiPrioW=function(k,surv){const v=_q(k,surv),W=aiTW(AI_SEAT);return W&&Q[k]?v*aiTwX(W,Q[k]):v;};}
{const _s=aiSpine;aiSpine=function(p){const C=_s(p),W=aiTW(p),x=aiTwX(W,"gKeep"),y=aiTwX(W,"nFight");if(x!==1)C.cashMargin=(+C.cashMargin||0)*x;
  if(y!==1)["winHunt","winDefend","pillageEngage"].forEach(k=>C[k]=Math.min(0.9,(+C[k]||0)*y));return C;};}
{const _e=aiWarEdge;aiWarEdge=function(p,q){const v=_e(p,q),x=aiTwX(aiTW(p),"nWar");return x===1?v:v/x;};}   // read against AI_WAR_EDGE
{const _m=aiMerchCfg;aiMerchCfg=function(){const C=_m(),x=aiTwX(aiTW(AI_SEAT),"gKing");if(x!==1){C.near=Math.min(1,C.near/x);C.from=Math.round(C.from/x);C.hold=Math.min(1,Math.pow(C.hold,x));}return C;};}
{const _v=aiVoteAll;aiVoteAll=function(p,R){const x=aiTwX(aiTW(p),"vPush"),k=AI_VPUSH.minW;if(x===1)return _v(p,R);AI_VPUSH.minW=k*x;try{return _v(p,R);}finally{AI_VPUSH.minW=k;}};}

// 2 · reading opponents, from what everyone at the table can see: Renown, boards, Standings, Armies
// read(p) = {lead: who is on course to win, by q id: {proj, up, mon, arm, near, weak}}, once a turn per seat
//   mon   0..1 how close its nearest Monument under way is (1 = next turn, 0 = 12+ turns off or none under way)
//   proj  its Renown and what it is about to add; up = 0..1 how far that is ahead of the reader's own
//   arm   0..1 Retinues gained over the last 4 turns, counted only beside the reader (near)
//   weak  0..1 how much smaller its Armies are than the reader's
const AI_READ={};
const aiReadArms=q=>(q.board.armies||[]).reduce((t,a)=>t+(+a.count||0)+(a.muster&&+a.muster.n>0?5:0),0);
function aiReadMon(q){const e=[];aiHardMons().forEach(t=>{const x=aiHardEst(q,t);if(x&&x.x.g.done>0)e.push({t,est:x.est});});
  if(!e.length)return {v:0,t:null};e.sort((a,b)=>a.est-b.est);return {v:Math.pow(Math.max(0,Math.min(1,(13-e[0].est)/12)),2),t:e[0].t};}
function aiRead(p){const k=tTurn()+"|"+p.id,c=AI_READ[p.id];if(c&&c.k===k)return c.v;
  const by={},my=aiReadArms(p),proj=q=>edictTotal(q)+2*aiReadMon(q).v,mine=proj(p);let lead=null;
  const bord=aiBorders(p);
  D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const n=aiReadArms(q),x=PT(q);
    // Armies seen turn by turn: the reader keeps its own tally, so nothing hidden is used
    const H=(PT(p).aiSeen=PT(p).aiSeen||{}),h=H[q.id]=(H[q.id]||[]).filter(z=>z[0]>=tTurn()-4&&z[0]<tTurn());const was=h.length?h[0][1]:n;h.push([tTurn(),n]);
    const M=aiReadMon(q),pr=edictTotal(q)+2*M.v,near=bord.includes(String(q.id))?1:0,ally=alliedP(p,q);
    const r=by[q.id]={q,proj:pr,mon:M.v,monT:M.t,near,ally,arm:near&&!ally?Math.max(0,Math.min(1,(n-was)/20)):0,weak:Math.max(0,Math.min(1,(my-n)/Math.max(10,my))),up:Math.max(0,Math.min(1,(pr-mine)/6))};
    if(!ally&&(!lead||r.proj>lead.proj))lead=r;});
  const v={by,lead,mine,behind:lead?lead.up:0,arm:Math.max(0,...Object.values(by).map(x=>x.arm)),ahead:!lead||lead.proj<mine};
  AI_READ[p.id]={k,v};return v;}
const aiTPhase=()=>Math.max(-1,Math.min(1,2*tTurn()/Math.max(1,+aiHardCfg().horizon||40)-1));
const aiHostile=c=>c.dom==="Cunning"||c.war||/^(Declare War|Pillage|Sacred War|Convert|Tithe|Demand Tribute)$/.test(c.act)||(/^(Send Missionaries|Spread Truth)$/.test(c.act)&&!String(c.tgt||"").startsWith("al:"));
// 3 · the learned layer: every candidate the Hard AI scored, times exp(sum of weight x feature). It never revives a candidate the
// Hard AI ruled out (score 0 or less) and leaves home defence as it was scored.
function aiTwFeat(p,c,Rd,t){const F={},sub=String(c.sub||""),n=sub.startsWith("b:")?sub.slice(2):"",q=c.tgt!=null?Rd.by[c.tgt]:null;
  if(c.act==="Build"){const mon=(R[n]||{}).monument||/^chain to/.test(c.why||"");
    if(mon){F.aMon=1;F.aMonT=t;}else{F.aBuild=1;F.aBuildT=t;}
    if((R[n]||{}).root)F.aRoot=1;
    if(c.gear){F.aGear=1;F.aGearT=t;}
    if(/Unlocks [^;]* for Muster/.test(String((R[n]||{}).innate_raw||"")))F.aTroop=1;}
  else if(c.act==="Settle"||c.act==="Expand"){F.aSettle=1;F.aSettleT=t;}
  else if(c.act==="Muster"){F.aMuster=1;F.aMusterT=t;if(Rd.arm)F.rArm=Rd.arm;}
  else if(c.act==="Declare War"||(c.act==="Move"&&c.war)||c.act==="Sacred War")F.aWar=1;
  else if(c.act==="Pillage")F.aPillage=1;
  else if(c.dom==="Cunning"){F.aCun=1;F.aCunT=t;if(c.act==="Destabilize")F.aDestab=1;else if(c.act==="Raze"||c.act==="Sabotage")F.aRaze=1;}
  else if(c.dom==="Piety")F.aPiety=1;
  if(q&&aiHostile(c)){if(q.up)F.rHitLead=q.up;if(q.mon)F.rHitMon=q.mon;if(c.act==="Declare War"||c.war||c.act==="Pillage")F.rWarWeak=q.weak;if(Rd.behind)F.rBehind=Rd.behind;}
  return F;}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p),W=aiTW(p);if(!W||!L.length)return L;
  const Rd=aiRead(p),t=aiTPhase();let ch=false;
  L.forEach(c=>{if(!((+c.score||0)>0)||c.shelter||/^defend/.test(c.why||""))return;const F=aiTwFeat(p,c,Rd,t);let e=0;for(const k in F)e+=(+W[k]||0)*F[k];
    if(c.act==="Declare War"&&e<AI_TW_WAR){c.score=0;c.why=(c.why||"")+" · trained: not worth a war";ch=true;return;}   // the board declares any war scored above 0, so a low weight has to call it off
    if(e){c.score*=Math.exp(Math.max(-3,Math.min(3,e)));c.why=(c.why||"")+" · trained ×"+Math.exp(e).toFixed(2);ch=true;}});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
// votes: v = weight x signal for whoever is on course to win, or (its Industry Edicts) about to finish a Monument. Positive: a friend's
// Support is held back from 0.5 and turned to Oppose from 1, an Edict it had no view on is Opposed from 0.5, and an Oppose it wanted gets
// more Influence and goes first. Negative: an Oppose that isn't a war's is dropped from -0.5. War votes, treaty votes and patrons stay
const AI_TW_WAR=-0.4;
{const _v=aiVoteWant;aiVoteWant=function(p,E){const r=_v.apply(this,arguments),W=aiTW(p);if(!W||!r||!E||!E.owner||E.council||sameP(E.owner,p)||alliedP(p,E.owner)||(+r.w||0)>=4)return r;
  const q=aiRead(p).by[E.owner.id];if(!q)return r;const v=(+W.rVoteLead||0)*q.up+(+W.rVoteMon||0)*(E.dom==="Industry"?q.mon:0);if(Math.abs(v)<0.5)return r;
  const cap=Math.max(1,voteCap(p,E.dom||"Prowess",false)),n=Math.min(cap,Math.max(1,Math.floor(v+0.5))),why=" · trained: "+E.owner.name+(v>0?" is on course to win":" isn't the one to stop");
  if(r.a==="O")return v>0?Object.assign({},r,{x:Math.min(cap,(+r.x||0)+n),w:Math.min(3.9,(+r.w||0)+v/2),why:r.why+why}):{a:"A",x:0,w:0,why:r.why+why};
  if(v<0)return r;if(r.a==="S"&&v<1)return {a:"A",x:0,w:0,why:r.why+why};
  return opposeBlock(p,E)?{a:"A",x:0,w:0,why:r.why+why}:{a:"O",x:n,w:1.5,why:r.why+why};};}
// treaties: v = the kind of treaty + who it is with (trade with whoever is on course to win; an Alliance with a neighbour that is
// arming or stronger). From -0.5 the seat neither offers nor takes it; from 0.5 it takes one it only lacked a reason for
function aiTwTreaty(p,q,type){const W=aiTW(p),r=W&&aiRead(p).by[q.id];if(!r||type==="Peace Treaty")return 0;
  return type==="Trade Agreement"?(+W.aTrade||0)+(+W.rTradeLead||0)*r.up:(+W.aAlly||0)+(+W.rPactArm||0)*(r.near?Math.max(r.arm,1-r.weak):0);}
{const _a=aiTreatyAccept;aiTreatyAccept=function(q,p,type){const a=_a.apply(this,arguments);if(!a||!aiTW(q))return a;const v=aiTwTreaty(q,p,type);
  if(a.ok&&v<=-0.5)return {ok:false,why:"trained: not worth it"};
  if(!a.ok&&v>=0.5&&/no reason to ally|is ahead|wants war|means to attack|trades only with friends/.test(a.why||"")&&!(/Alliance/.test(type)&&!allyPlan(p,q,type)))return {ok:true,why:"trained: worth it"};
  return a;};}
{const _t=aiTreatyType;aiTreatyType=function(p,q){const t=_t.apply(this,arguments);return t&&aiTW(p)&&aiTwTreaty(p,q,t)<=-0.5?null:t;};}

// 4 · styles
const AI_STYLE_DEF={fitMon:1.5,fitDom:1,offMon:0.75};   // Culture: a listed Monument counts as 2 turns nearer (fitTurns 4 x 0.5), an off-fit one 1 turn further
function aiStyleCfg(){return Object.assign({},AI_STYLE_DEF,RC.AI_SEAT_STYLE||{},globalThis.AI_STYLE_OVERRIDE||{});}
const aiStyled=p=>!!(p&&p.board&&(PT(p).aiStyle==="domain"||PT(p).aiStyle==="culture"));
// a target split keeps the culture's shape: an outside Domain above Rising only once every own Domain is Sovereign in the split
function aiShapeOk(p,A,cur){const own=aiDoms(p);if(own.length>=4||own.every(d=>(A[d]||0)>=SOV))return true;return DOMAINS.every(d=>own.includes(d)||(A[d]||0)<=Math.max(RIS,cur[d]||0));}
// general fit: every Domain the Monument's unlock names is one of the culture's ("N Established" fits a culture with N Domains)
{const _f=aiHardFit;aiHardFit=function(p,t){if(!p||PT(p).aiStyle!=="culture")return _f(p,t);const C=aiStyleCfg();if(((aiProfile(p)||{}).monuments||[]).includes(t))return C.fitMon;
  const nd=aiHardNeeds((R[t]||{}).unlock_raw),own=aiDoms(p);return Object.keys(nd.need).every(d=>own.includes(d))&&nd.any.every(x=>own.length>=x.n)?C.fitDom:C.offMon;};}
// the last word on a styled seat's Domain Point
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p);if(!aiStyled(p)||!c||!c.dom)return c;const cur=aiHardCur(p),own=aiDoms(p);
  if(own.includes(c.dom)||cur[c.dom]+1<=RIS||own.every(d=>cur[d]>=SOV))return c;
  const d=own.filter(x=>cur[x]<SOV).sort((x,y)=>cur[y]-cur[x])[0];return d?{dom:d,why:"own Domains first: "+d+" · not "+c.dom+": "+c.why}:c;};}
