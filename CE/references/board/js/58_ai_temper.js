// ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ----
// Each culture's personality: who it treats as a foe or a friend and how it uses its power — not which Edicts it chases.
// Every AI seat (normal and hard) rolls its own numbers within its culture's spread the first time it is read.
// Hooks (each falls through to 55_ai.js / 56_ai_hard.js when the layer is off):
//   aiRel              starting relations from likes / dislikes (names, or the groups all / same / different); grudge scales how much remembered harm counts
//   aiLearn            remembers who harms anyone (the "aggressor" target)
//   aiFoe              temperament targets and the leader response (kingbreak, softened by friendship) replace "ahead on Edicts"
//   aiCunningTarget    the mark its Cunning serves: chaos, profit, punish; influence / none only pay back the hostile
//   aiCandidates       Cunning and Piety turned on rivals, wars and who they target, raid vs battle, Bandits, trade, generosity
//   aiTreatyAccept     trade stance, dislikes, generosity
// Experiments: env AI_TEMPER='{"on":0}' turns the layer off.
//   env AI_TEMPER='{"cultures":{"Vorghith":{"targets":["rich"]}}}' overrides one culture's values for a run (troops stay the data's)
const AI_TEMPER_DEF={on:1};
function aiTemperCfg(){return Object.assign({},AI_TEMPER_DEF,globalThis.AI_TEMPER_OVERRIDE||{});}
const aiTOn=()=>!!aiTemperCfg().on&&!!RC.AI_TEMPERAMENT;
const TEMPER_NUM=["war","cunning_harm","piety_harm","generosity","grudge","kingbreak"];
const TEMPER_NEUTRAL={war:2,targets:["leader"],fights:"battle",bandits:"hunt",cunning:"none",cunning_harm:1,piety:"insulate",piety_harm:1,
  trade:"all",generosity:2,grudge:2,kingbreak:2,spread:0,likes:[],dislikes:[]};
function aiTemper(p){const x=PT(p),c=(p.board||{}).culture||"";if(x.aiTemper&&x.aiTemper.c===c)return x.aiTemper.v;
  const base=Object.assign({},TEMPER_NEUTRAL,(RC.AI_TEMPERAMENT||{})[c]||{},(aiTemperCfg().cultures||{})[c]||{}),sp=Math.max(0,Math.round(+base.spread||0)),v=Object.assign({},base);
  TEMPER_NUM.forEach(k=>{v[k]=Math.max(0,Math.min(5,(+base[k]||0)+(sp?Math.floor(Math.random()*(2*sp+1))-sp:0)));});
  // troops_try (Dec 10 2026, designer: Kraghs / Vorghith experiment with Prowess builds): in try_share of games (default half) a seat
  // puts its troops_try Retinues ahead of its usual troops; v.troopsTried records the roll
  if((base.try_keys||[]).length){v.troopsTried=Math.random()<(base.try_share!=null?+base.try_share:0.5);
    if(v.troopsTried)v.troop_keys=base.try_keys.concat((base.troop_keys||[]).filter(r=>!base.try_keys.includes(r)));}
  x.aiTemper={c,v};return v;}
const aiTf=n=>0.2+0.24*n;   // a 0–5 number as a weight: 0 → ×0.2, 5 → ×1.4
// Dec 20 2026 (designer: "cunning players should be performing cunning actions"): for a culture with Cunning among its Domains the
// temperament never scales its Cunning actions below x floor, and drops the "influence" x0.6; "punish" targets someone not hostile at
// x punishOther (was x0.2). Its style still picks which action (chaos / profit / raid / harness). Dec 19 run: Shassolin 6.6,
// Ossensteins 1.5, Cailendroffs 0.9, Astravantheliad 1.0 Cunning Edicts a game. Knob AI_CUN_DOM (env, JSON; {"on":0} = off).
const AI_CUN_DOM=Object.assign({on:1,floor:1,punishOther:0.8,side:1},globalThis.AI_CUN_DOM_OVERRIDE||{});
// a Cunning culture inside an Alliance, or a Vassal under one, still marks a seat outside its side (aiCunningTarget skips the
// Suzerain household and the Alliance); others keep the old rule (no Cunning mark while in an Alliance). Designer Dec 20 2026: "Yes, let them".
function aiCunSide(p){return !!(AI_CUN_DOM.on&&+AI_CUN_DOM.side&&aiDoms(p).includes("Cunning"));}
const aiCult=q=>((q&&q.board)||{}).culture||"";
// who borders whom (cached per turn: the reach map is costly)
const AI_TB={};function aiBorders(p){const k=tTurn()+":"+p.id;if(!AI_TB[k])AI_TB[k]=bordersOf(p).map(q=>String(q.id));return AI_TB[k];}
// the leader on the win condition (Edicts), when someone leads by at least one
function aiLeader(){const L=seated().map(q=>({q,e:edictTotal(q)})).sort((a,b)=>b.e-a.e);if(L.length<2)return null;const lead=L[0].e-L[1].e;return lead>=1?{q:L[0].q,lead}:null;}
// harm a seat has seen each player do to anyone (hostile Cunning / Prowess / Piety actions that passed), fading 20% a turn
function aiHarm(p){const x=PT(p);x.aiHarm=x.aiHarm||{t:tTurn(),by:{},seen:{}};const H=x.aiHarm;
  if(H.t!==tTurn()){const f=Math.pow(0.8,Math.max(0,tTurn()-H.t));Object.keys(H.by).forEach(k=>H.by[k]*=f);H.t=tTurn();
    Object.keys(H.seen).forEach(k=>{if(+k.split(":")[0]<tTurn()-1)delete H.seen[k];});}
  return H;}

// ---- relations ----
// likes / dislikes: a named culture ±3, overriding the groups; "same" (shares a Domain) / "different" (shares none) ±2; "all" ±1
function aiAffinity(p,q){const T=aiTemper(p),qc=aiCult(q),L=T.likes||[],X=T.dislikes||[];
  if(L.includes(qc))return 3;if(X.includes(qc))return -3;
  const g=aiDoms(p).some(d=>aiDoms(q).includes(d))?"same":"different";let a=0;
  if(L.includes(g))a+=2;if(X.includes(g))a-=2;if(L.includes("all"))a+=1;if(X.includes("all"))a-=1;return a;}
{const _rel=aiRel;aiRel=function(p,q){const r=_rel(p,q);if(!aiTOn()||!q||!p)return r;const T=aiTemper(p);
  return (r<0?r*(0.4+0.24*T.grudge):r)+aiAffinity(p,q);};}
{const _learn=aiLearn;aiLearn=function(p,R){const out=_learn(p,R);if(!aiTOn())return out;const H=aiHarm(p);
  withSlots(R.envoys||[]).forEach(E=>{const key=tTurn()+":"+E.id;if(!E.done||H.seen[key]||!(E.out==="Passed"||E.out==="Endorsed")||!E.owner)return;H.seen[key]=1;
    const x=((tCur(E.owner).perform)||{})[E.id];if(!x||!x.target||String(x.target).startsWith("al:")||String(x.target)===String(E.owner.id))return;
    const A=(DATA.actions||{})[x.action]||{};
    if(/Cunning|Prowess|Piety/.test(A.domain||"")&&!/Sign Treaty|Negotiate|Muster|Move/.test(x.action)){const k=String(E.owner.id);H.by[k]=(H.by[k]||0)+1;}});
  return out;};}

// ---- targets: why q is a mark for p, in the order p's culture lists them ----
function aiTargetWhy(p,q,T){const me=aiMil(p),them=aiMil(q),others=seated().filter(r=>!sameP(r,p)&&!sameP(r,q));
  for(const t of T.targets||[]){
    if(t==="weaker"&&me>0&&them<me*0.8)return "weaker ("+them+" vs "+me+" Retinues)";
    if(t==="in_the_way"&&aiBorders(p).includes(String(q.id)))return "in the way (borders us)";
    if(t==="aggressor"){const h=aiHarm(p).by[String(q.id)]||0;if(h>=2||(h>=1&&others.some(r=>effPair(q.id,r.id).war)))return "aggressor (harms others)";}
    // faithless: clearly less devout (Piety 2+ below), or a Cunning culture without Piety. Not low Public Order: that would pile
    // Doubt on whoever is already sinking
    if(t==="faithless"&&aiDv(q,"Piety")<aiDv(p,"Piety")&&(aiDv(q,"Piety")<=aiDv(p,"Piety")-2||(aiDoms(q).includes("Cunning")&&!aiDoms(q).includes("Piety"))))return "faithless";
    if(t==="leader"){const L=aiLeader();if(L&&sameP(L.q,q))return "the leader ("+L.lead+" Renown ahead)";}
    if(t==="rich"){const top=seated().filter(r=>!sameP(r,p)).sort((a,b)=>(+b.board.treasury||0)-(+a.board.treasury||0))[0];
      if(top&&sameP(top,q)&&(+q.board.treasury||0)>(+p.board.treasury||0))return "the richest";}
    if(t==="refusers"&&aiRel(p,q)<=-1)return "turned us away";
    if(t==="opportune"){const r=others.find(r=>effPair(q.id,r.id).war&&aiMil(r)>them);if(r)return "the losing side of a war with "+r.name;}
    if(t==="soft_capital"){const o=aiCapitalOdds(p,q);if(o.k&&o.win>=AI_WAR_EDGE)return "soft capital ("+Math.round(100*o.win)+"% vs its defenders, "+o.d+" hexes, Siege Timer "+o.timer+")";}}
  return "";}
// ---- soft_capital (Nov 26 2026): the rival capital this seat can most likely Capture (= Vassalize). Odds: its best Army against
// the strongest defender there (the capital's Garrison, or one of their Armies within AI_CAP.near hexes) or their best force anywhere
// (aiWarEdge), whichever is worse, discounted by the march
// (hexes from that Army) and the Siege Timer it would face (siegeCalc); a rival down to its capital and no Armies counts more.
// Cached per turn and phase.
const AI_CAP={march:8,timer:4,lone:1.25,near:2};
const aiCapHunt=p=>aiTOn()&&(aiTemper(p).targets||[]).includes("soft_capital");
let AI_CAP_C={t:null,v:{}};
function aiCapitalOdds(p,q){const now=tTurn()+"|"+tPhase();if(AI_CAP_C.t!==now)AI_CAP_C={t:now,v:{}};const key=p.id+"|"+q.id;if(AI_CAP_C.v[key])return AI_CAP_C.v[key];
  const out={win:0,d:99,timer:9,score:0,k:null},s=capitalOfP(q),k=s&&settHex(q,s);
  const mine=(p.board.armies||[]).filter(a=>(+a.count||0)>0).sort((x,y)=>(+y.count||0)-(+x.count||0))[0];
  if(k&&mine){const ak=armyHex(p,mine),d=ak?hexDist(hk(ak),hk(k)):99;
    const near=(q.board.armies||[]).filter(a=>{if(!((+a.count||0)>0))return false;const h=armyHex(q,a);return !!h&&hexDist(hk(h),hk(k))<=AI_CAP.near;});
    const g=garrisonOf(q,s.id),def=near.concat(g?[g]:[]).sort((x,y)=>(+y.count||0)-(+x.count||0))[0];
    const win=Math.min(def?aiWinChance(mine,def):1,aiWarEdge(p,q),RC.SIEGE_BOTH?aiSiegeWin(p,mine,q,s):1);   // their field Armies can meet the march too: the worse of the two
    let timer=1;{const sg=siegeState(),keep=Object.assign({},sg);Object.assign(sg,{mode:"Lay Siege",tp:String(q.id),sid:s.id,by:String(p.id),army:near.length>0});
      try{timer=Math.max(1,+siegeCalc().total||1);}catch(e){}Object.keys(sg).forEach(x=>delete sg[x]);Object.assign(sg,keep);}
    const lone=(q.board.settlements||[]).length===1&&!(q.board.armies||[]).some(a=>(+a.count||0)>0);
    Object.assign(out,{win,d,timer,k,score:win/(1+d/AI_CAP.march)/(1+(timer-1)/AI_CAP.timer)*(lone?AI_CAP.lone:1)});}
  return AI_CAP_C.v[key]=out;}
// a soft_capital seat's Demand Tribute is remembered (tribT): the capital stays open to invasion
{const _tr=aiTributeResolve;aiTributeResolve=function(c){if(!aiCapHunt(c.o))return _tr(c);const o=c.o,q=c.q,g=aiTributeAsk(o,q);PT(o).tribT=tTurn();
  if(aiTributeYield(q,o)){if(g>0){tGold(q.board,-g,"Tribute to "+o.name);tGold(o.board,g,"Tribute from "+q.name);}aiRelAdd(q,o,-1);
    c.log(q.name+" agrees to "+o.name+"'s terms: "+(g?g.toLocaleString()+" gold":"nothing"));aiNote(q,"Paid tribute to "+o.name+(g?" ("+g.toLocaleString()+")":""));return;}
  aiRelAdd(q,o,-3);c.log(q.name+" refuses "+o.name+"'s terms ("+(g?g.toLocaleString()+" gold":"nothing")+"): War");warOn(c,o,q,true);warOnFac(c);};}
{const _foe=aiFoe;aiFoe=function(p,q){if(!aiTOn())return _foe(p,q);
  if(effPair(p.id,q.id).war)return "at war";if(alliedP(p,q))return "";
  const T=aiTemper(p),rel=aiRel(p,q);if(rel<=-3)return "hostile ("+Math.round(rel)+")";
  // the leader: every seat leans against them by its kingbreak, less the friendlier it is (allies feed them: alliedP above)
  const L=aiLeader();if(L&&sameP(L.q,q)){const f=Math.max(0,Math.min(1,(rel+5)/10)),k=T.kingbreak/5*(1-f);
    if(k>=((T.targets||[]).includes("leader")?0.15:0.3))return "the leader ("+L.lead+" Renown ahead)";}
  return aiTargetWhy(p,q,T);};}

// ---- the Cunning mark ----
{const _ct=aiCunningTarget;aiCunningTarget=function(p){const r=_ct(p);if(!aiTOn())return r;if(r&&/^(Duress|keep)/.test(r.why||""))return r;   // a hard seat's Duress mark stands
  const T=aiTemper(p),O=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q));if(!O.length)return null;
  const worst=O.slice().sort((x,y)=>aiRel(p,x)-aiRel(p,y))[0];
  if(T.cunning==="none"||T.cunning==="influence"||T.cunning==="punish"){if(worst&&aiRel(p,worst)<=(T.cunning==="punish"?-2:-3))return {q:worst,why:"pay back "+worst.name};
    return AI_CUN_DOM.on&&aiDoms(p).includes("Cunning")?r:null;}   // Dec 20 2026: a Cunning culture with no one hostile keeps its usual mark
  if(T.cunning==="profit"){const q=O.slice().sort((x,y)=>(tradeRaw(y.board).total+(+y.board.treasury||0)/4)-(tradeRaw(x.board).total+(+x.board.treasury||0)/4))[0];return {q,why:"profit: "+q.name+" has the most to take"};}
  const f=O.map(q=>({q,why:aiFoe(p,q)})).filter(x=>x.why).sort((x,y)=>aiRel(p,x.q)-aiRel(p,y.q))[0];   // chaos: its most disliked mark first, else whoever is ahead
  if(f)return {q:f.q,why:"chaos: "+f.q.name+" ("+f.why+")"};return r||{q:O[Math.floor(Math.random()*O.length)],why:"chaos"};};}

// ready for war: cash and Public Order hold (as aiStable); the Bandit threat it will leave behind grows with its war number —
// war 2 or less as aiStable (under 0.75), each point above adds 0.15, so war 4 and 5 go to war whatever the Bandits do
// ---- ready for conquest (Dec 21 2026; replaces the Year 1-3 early-war window of Dec 20) ----
// batch_dec20d, 356 wars: 46% ended in a Capture. With the attacker's live Retinues AI_EARLY_WAR.lead+ ahead of the target's and
// its home Bandit threat (aiBanditThreat) at most AI_EARLY_WAR.bthreat, 65% (162 wars, none of them declared in Year 2). Year-2
// wars failed (19%) because Bandit Camps arrive then and the attacker's Public Order fell to -10, not because of the Year; cash and
// Public Order gates added nothing on top. So every war target needs both (aiWarFoe: Declare War, the war-reach staging), and a
// Prowess culture with war temperament minWar+ that passes them counts any non-allied rival as a target ("expansion"); the
// war-machine hold-back (59a) doesn't apply to it then. Votes and treaties still read aiFoe.
// Knob: AI_EARLY_WAR (env AI_EARLY_WAR as JSON; {"on":0} = off: no gates, no expansion).
const AI_EARLY_WAR=Object.assign({on:1,minWar:3,lead:10,bthreat:0.3},globalThis.AI_EARLY_WAR_OVERRIDE||{});
const aiGameYear=()=>(+D.yearsGone||0)+1;
const aiLiveRet=p=>(p.board.armies||[]).reduce((t,a)=>t+Math.max(0,+a.count||0),0);
const aiConquestReady=p=>aiBanditThreat(p)<=AI_EARLY_WAR.bthreat;
function aiEarlyWar(p,T){T=T||aiTemper(p);return !!AI_EARLY_WAR.on&&(+T.war||0)>=AI_EARLY_WAR.minWar&&aiDoms(p).includes("Prowess")&&aiConquestReady(p);}
function aiWarFoe(p,q,T){const lead=aiLiveRet(p)-aiLiveRet(q);if(AI_EARLY_WAR.on&&(!aiConquestReady(p)||lead<AI_EARLY_WAR.lead))return "";
  const f=aiFoe(p,q);if(f)return f;return aiEarlyWar(p,T)&&!alliedP(p,q)?"expansion ("+lead+" Retinues ahead)":"";}
function aiWarReady(p,T){return aiCashOutlook(p).low>=0&&(+p.board.po||0)-1>aiFaithFloor(p,{})&&aiBanditThreat(p)<0.75+0.15*Math.max(0,T.war-2);}
const AI_WAR_EDGE=0.6;   // war only on a rival it should beat (aiWarEdge, 55_ai.js)
// Demand Tribute aimed at this seat: it gives in when the demander's best force would likely beat its own (proud war cultures,
// war 4+, only when it's near certain), or when they're friends
{const _ty=aiTributeYield;aiTributeYield=function(q,o){if(!aiTOn())return _ty(q,o);const T=aiTemper(q);
  return aiRel(q,o)>=3||aiWarEdge(o,q)>=(T.war>=4?0.8:0.6);};}
// Fall Back below this chance to win: raiders evade early, defenders save their Armies, battle cultures stand; each war point
// above 2 stands longer (retreat is taboo to the warrior cultures)
{const _fb=aiFallBackAt;aiFallBackAt=function(p){if(!aiTOn())return _fb(p);const T=aiTemper(p);
  return Math.max(0.1,({raid:0.5,defend:0.45,proxy:0.45,battle:0.3,siege:0.3}[T.fights]??0.3)-0.03*Math.max(0,T.war-2));};}
// war cultures choose good fights: +0.05 to the Bandit-hunt threshold per war point above 2
{const _sp=aiSpine;aiSpine=function(p){const s=_sp(p);if(!aiTOn()||!p)return s;const T=aiTemper(p);
  if(T.war>2)s.winHunt=Math.min(0.9,(+s.winHunt||0)+0.05*(T.war-2));return s;};}
// a war worth keeping, for a war culture (war 3+): its best Army still has even odds against theirs, cash and Public Order
// hold — Bandits don't call it off. Others as 55_ai.js (clearly stronger, Treasury holds, Bandits in hand)
{const _wg=aiWarGoing;aiWarGoing=function(p,q){if(!aiTOn())return _wg(p,q);const T=aiTemper(p);if(T.war<3)return _wg(p,q);
  return aiWarEdge(p,q)>=0.5&&aiCashOutlook(p).low>=0&&(+p.board.po||0)-1>aiFaithFloor(p,{});};}
// a war culture always wants better arms: it arms for rivals, not only for this Era's Bandits (gear need at least 0.2 per war
// point above 2, plus 0.3: war 3 -> 0.5, war 5 -> 0.9)
{const _gn=aiGearNeed;aiGearNeed=function(p){const v=_gn(p);if(!aiTOn())return v;const T=aiTemper(p);return T.war>=3?Math.max(v,Math.min(1,0.3+0.2*(T.war-2))):v;};}
// troops: the culture's preferred Retinues (AI_TEMPERAMENT troops -> troop_keys), first choice first. It raises and outfits them
// whenever unlocked, works toward their unlock first (gear chain score x0.4) and toward another Retinue's last (x3)
{const _tr=aiTroopRank;aiTroopRank=function(p,n){if(!aiTOn()||!p)return _tr(p,n);const K=aiTemper(p).troop_keys||[];const i=K.indexOf(n);return i<0?9:i;};}
{const _tb=aiTroopChainBias;aiTroopChainBias=function(p,n){if(!aiTOn()||!p||!n)return _tb(p,n);const K=aiTemper(p).troop_keys||[];if(!K.length)return 1;
  return K.includes(n)?0.4:3;};}
// a war culture (war 3+) at war marches on the enemy first, whatever the Bandits are doing
{const _wf=aiWarFirst;aiWarFirst=function(p){if(!aiTOn())return _wf(p);const T=aiTemper(p);
  return T.war>=3&&D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war)?true:_wf(p);};}
// ---- the troops chain: until its preferred Retinue (troops) is unlocked, a seat's gear chain is the chain to that Retinue's unlock
// Holding (Coliseum, War College, Ropewalk, Sacred Preceptory); Levies need none. Cached per turn and board state, as aiGearChain
const AI_TROOP_C={};
// a Holding line whose Root needs a Raw Material none of the map's terrain yields (big5: no Wetlands on Bleak Highlands, so no
// Peat Bog -> Alchemy -> Academy -> University -> War College, and Drakteni / Sarkopekt never had Men-at-Arms there): its troops
// are skipped for the next in troop_keys
const aiLineOffMap=g=>!!g&&g.h.some(s=>/none on the map/.test(String(s.why||"")));
// troops to try in order: troop_keys, then Warriors (Man-at-Arms, the Coliseum) when none of those can be built on this map
const aiTroopKeys=p=>{const K=(aiTemper(p).troop_keys||[]).filter(r=>r!=="Levy");return K.length&&!K.includes("Man-at-Arms")?K.concat(["Man-at-Arms"]):K;};
function aiTroopChain(p){if(!aiTOn())return null;const b=p.board,K=aiTroopKeys(p);if(!K.length)return null;
  const key=[tTurn(),(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(","),JSON.stringify(b.domains||{})].join("|"),c=AI_TROOP_C[p.id];if(c&&c.key===key)return c.v;
  let v=null;const unl=withBoard(b,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned).retinues);
  for(const r of K){if(unl.has(r))break;                                          // its first choice is in hand: no troops chain
    const has=n=>{const x=String((R[n]||{}).innate_raw||(R[n]||{}).innate||"");return x.includes("Unlocks "+r)||(r==="Knight Templar"&&x.includes("Unlocks Knight's Templar"));};
    const t=Object.keys(R).find(n=>has(n)&&!(b.placed||[]).some(x=>x.name===n));
    if(!t)continue;const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken||aiLineOffMap(g))continue;
    v={t,g,gear:true,dp:aiDPCost(p,aiStandSteps(R[t].unlock_raw,p)),score:0,troops:r};break;}
  AI_TROOP_C[p.id]={key,v};return v;}
{const _gc=aiGearChain;aiGearChain=function(p){return aiTroopChain(p)||_gc(p);};}
// a war culture (war 3+) raises Armies up to its Era's cap, one at a time (each new one once the others are full): a home
// guard and a field Army
{const _wa=aiWantArmies;aiWantArmies=function(p){if(!aiTOn())return _wa(p);return aiTemper(p).war>=3||_wa(p);};}
// ---- candidates ----
const AI_HARM_CUN=new Set(["Raze","Sabotage","Intercept Caravan","Destabilize","Foster Rebellion"]);
const AI_HARM_PIE=new Set(["Send Missionaries","Spread Truth","Convert","Tithe"]);
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!aiTOn())return L;const T=aiTemper(p),b=p.board,surv=aiSurvival(p).ok;
  const mul=(c,m,why)=>{if(m===1)return;c.score*=m;c.why=(c.why||"")+" · "+why+" ×"+m.toFixed(2);};
  // war: who to declare on comes from the temperament; the 55_ai.js "war on the weaker" offer is replaced
  for(let i=L.length-1;i>=0;i--)if(L[i].act==="Declare War")L.splice(i,1);
  if(T.war>0&&aiWarReady(p,T)&&aiEraAllows("Declare War")){const hunt=aiCapHunt(p);
    const W=seated().filter(q=>{if(sameP(q,p))return false;const x=effPair(p.id,q.id);return !alliedP(p,q)&&!x.war&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length;})
      .map(q=>{const o=hunt?aiCapitalOdds(p,q):null,e=aiWarEdge(p,q);return {q,why:aiWarFoe(p,q,T),e:o?Math.max(e,o.win):e,s:o?o.score:e,o};}).filter(x=>x.why&&x.e>=AI_WAR_EDGE&&aiWarHomeOk(p,x.q))   // and home holds while it marches (59g_ai_war_effort.js)
      .sort((x,y)=>y.s-x.s);   // a soft_capital seat: the capital it can most likely take first
    if(W.length){const w=W[0],police=/aggressor|hostile/.test(w.why),soft=(T.fights==="defend"||T.fights==="proxy")&&!police;
      const serves={diplomacy:0.9*T.war/5*(soft?0.3:1),edicts:0.3},pc=aiPassChance(p,"Prowess")||{c:1,net:0};
      L.push({dom:"Prowess",act:"Declare War",tgt:String(w.q.id),cost:0,doubt:0,war:1,serves,score:aiScore(serves,surv)*pc.c,prio:aiTop(serves,surv),net:pc.net,
        why:"war on "+w.q.name+" ("+w.why+", "+Math.round(100*w.e)+"% to beat their best"+(w.o&&w.o.k?"; capital "+Math.round(100*w.o.win)+"%, "+w.o.d+" hexes":"")+") · war "+T.war});}}
  // a war culture (war 3+) without an Army raises one first and saves for it: other gold spending that would leave it short of
  // the cheapest raise counts half
  const noArmy=T.war>=3&&!(b.armies||[]).some(x=>(+x.count||0)>0||(x.muster&&x.muster.n>0));
  const raiseAt=noArmy?Math.min(...Object.keys(EQ.retinues).map(n=>raiseCost(b,n)).filter(x=>x>=0),Infinity):0;   // a free raise (High Quartermaster) counts: nothing to save for
  if(noArmy)L.forEach(c=>{if(c.act==="Muster"&&String(c.sub||"").startsWith("n:"))mul(c,1+0.4*T.war,"war "+T.war+": raise an Army first");
    else if((+c.cost||0)>0&&(+b.treasury||0)-(+c.cost||0)<raiseAt)mul(c,0.5,"saving for an Army");});
  // a war culture arms first: a Build that improves its Army kit, or is a step on its gear chain, counts more; when such a
  // Holding is listed but has no free Ward, Settle / Expand make room
  {const gc=aiGearChain(p),CN=aiChainNow(p),arms=n=>{const cs=CN.get(n);return !!(gc&&cs&&cs.t===gc.t);};
    // the troops chain comes first (x1.6) for war cultures (war >= AI_IDENT.gearFirstWar; Dec 7 2026, was everyone); a war culture arms harder (x1 + 0.2 per war point)
    L.forEach(c=>{if(c.act!=="Build"||!c.sub)return;const n=c.sub.slice(2),tc=!!(gc&&gc.troops&&arms(n));
      if(tc&&!(typeof AI_IDENT!=="undefined"&&AI_IDENT.on&&(+T.war||0)<AI_IDENT.gearFirstWar))mul(c,Math.max(1.6,1+0.2*T.war),"troops: "+gc.troops+" ("+gc.t+")");else if(T.war>=3&&(c.gear||arms(n)))mul(c,1+0.2*T.war,"war "+T.war+": arms");});
    const blocked=buildOpts(p).some(o=>o.v.startsWith("b:")&&/no free Ward/.test(o.label||"")&&(arms(o.v.slice(2))||(T.war>=3&&aiGearGain(p,o.v.slice(2),aiKit(p)))));
    if(blocked)L.forEach(c=>{if(c.act==="Settle"||c.act==="Expand")mul(c,1.5,"Wards for arms");});}
  L.forEach(c=>{const A=c.act,q=c.tgt&&!String(c.tgt).startsWith("al:")?pById(c.tgt):null,dq=q&&!sameP(q,p);
    if(AI_HARM_CUN.has(A)){const cd=AI_CUN_DOM.on&&aiDoms(p).includes("Cunning");   // Dec 20 2026: a Cunning culture performs Cunning actions
      let m=cd?Math.max(AI_CUN_DOM.floor,aiTf(T.cunning_harm)):aiTf(T.cunning_harm);
      if(T.cunning==="chaos"&&/Raze|Foster|Sabotage/.test(A))m*=1.2;
      if(T.cunning==="profit"){if(/Intercept|Destabilize/.test(A))m*=1.4;else if(A==="Raze")m*=0.6;}
      if(T.cunning==="punish"&&!(q&&aiRel(p,q)<=-2))m*=cd?AI_CUN_DOM.punishOther:0.2;
      if(!cd){if(T.cunning==="influence")m*=0.6;if(T.cunning==="none")m*=0.3;}
      if(T.fights==="raid"&&/Intercept|Sabotage/.test(A))m*=1.3;
      if(T.bandits==="harness"&&A==="Foster Rebellion")m*=1.4;
      mul(c,m,"Cunning "+T.cunning);}
    else if(AI_HARM_PIE.has(A)&&dq){let m=aiTf(T.piety_harm);if(T.piety==="convert"&&/Missionaries|Convert/.test(A))m*=1.3;mul(c,m,"Piety "+T.piety);}
    else if(A==="Send Missionaries"&&String(c.tgt||"").startsWith("al:"))mul(c,(0.6+0.2*T.generosity)*(T.piety==="ally"?1.4:1),"generosity "+T.generosity);
    else if(A==="Pillage")mul(c,T.fights==="raid"?1.5:(T.fights==="defend"||T.fights==="proxy")?0.6:1,"fights "+T.fights);
    else if(A==="Demand Tribute"){const weak=!!q&&aiWarEdge(p,q)<0.5;   // a refusal starts a war: only demand what it can enforce
      mul(c,aiTf(T.war)*((T.fights==="defend"||T.fights==="proxy")?0.5:1)*(weak?0.1:1),"war "+T.war+(weak?", a refusal means a war it can't win":""));}
    else if(A==="Move"&&c.shelter){}
    else if(A==="Move"&&c.war&&T.war>0)mul(c,0.8+0.3*T.war,"war "+T.war+" (march on the enemy)");
    else if(A==="Move"&&c.garrison)mul(c,{wall:1.3,police:1.2,hunt:1.1,harness:0.8}[T.bandits]||1,"Bandits "+T.bandits+" (Garrison)");
    else if(A==="Move"&&c.bandit&&!/^defend/.test(c.why||"")){   // wall / harness still clear camps inside their own lands ("fights them only at home")
      const home=(T.bandits==="wall"||T.bandits==="harness")&&aiMoveTargets(p).some(t=>t.mine&&t.n!=null);
      mul(c,home?1:({hunt:1.2,police:1.1,harness:0.7,wall:0.7}[T.bandits]||1),"Bandits "+T.bandits+(home?" (camp at home)":""));}
    else if(A==="Improve"&&/Walls|Garrison/.test(c.why||""))mul(c,T.bandits==="wall"?1.3:1,"Bandits "+T.bandits);
    else if(A==="Sign Treaty"&&q){const t=c.treaty||"",dis=aiAffinity(p,q)<=-2;
      if(t==="Trade Agreement")mul(c,T.trade==="all"?1.2:T.trade==="insular"?0.4:T.trade==="friends"&&!aiFriend(p,q)&&aiRel(p,q)<1?0.3:1,"trade "+T.trade);
      else if(/Alliance/.test(t))mul(c,(0.7+0.12*T.generosity)*(dis?0.2:1),"generosity "+T.generosity+(dis?", distrusts the "+aiCult(q):""));}
    if(c.tags&&c.tags.includes("faith_gain")&&T.piety==="insulate")mul(c,1.2,"Piety insulate");});
  // a soft_capital seat demands Tribute only when it is ready for the war a refusal brings, and once a turn (a broke seat's Tribute
  // asks started three wars at once in testing)
  if(aiCapHunt(p)&&(!aiWarReady(p,T)||PT(p).tribT===tTurn()))for(let i=L.length-1;i>=0;i--)if(L[i].act==="Demand Tribute")L.splice(i,1);
  return L.filter(c=>c.score>0).sort((x,y)=>y.score-x.score);};}

// ---- a seat means to attack q when it is a war culture (war 3+), q is one of its marks, and its best force likely beats q's (edge at least `at`)
function aiMeansWar(p,q,at){const T=aiTemper(p);return T.war>=3&&!!aiFoe(p,q)&&aiWarEdge(p,q)>=at;}
const aiWarmonger=p=>aiTOn()&&(+aiTemper(p).war||0)>=3;
// ---- treaties offered to an AI seat ----
{const _acc=aiTreatyAccept;aiTreatyAccept=function(q,p,type){if(!aiTOn())return _acc(q,p,type);const T=aiTemper(q),dis=aiAffinity(q,p)<=-2;
  if(/Alliance/.test(type)&&dis)return {ok:false,why:"distrusts the "+aiCult(p)};
  if(type==="Trade Agreement"&&!tradeNo(p,q)){
    if(T.trade==="insular"&&aiCashOutlook(q).ok)return {ok:false,why:"keeps to itself"};
    if(T.trade==="friends"&&aiRel(q,p)<0&&!aiFriend(q,p))return {ok:false,why:"trades only with friends"};
    if(T.trade==="all"&&!dis&&aiRel(q,p)>-3)return {ok:true,why:"trades with everyone"};}
  if(type==="Defensive Alliance"&&T.generosity>=4&&!dis&&(aiHarm(q).by[String(p.id)]||0)<2&&allyPlan(p,q,type))
    return {ok:true,why:"keeps the peace"};
  return _acc(q,p,type);};}
