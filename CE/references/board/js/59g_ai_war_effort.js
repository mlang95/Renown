// ---- AI: the war effort (Dec 2 2026) --------------------------------------------------------------------------------------------
// Sims q2 (56 games, 40 turns): Vorghith declared 1.2 wars a seat (all seats 0.42) on rivals its best Army should beat
// (AI_WAR_EDGE), won 6 of the 9 Battles it started and lost 13 of the 17 its targets started: they hit its Settlements back.
// Its Treasury fell from 9.4k to 3.8k in five turns, Public Order to -8, and late in the game it had no Army in 60% of turns.
// And a seat At War sent one Army, lost it, and asked for peace (aiWarGoing reads the Armies it has, not the ones it can raise).
// Designer (Dec 2 2026): a player At War keeps mustering and sending new Armies while they can afford them, uses the Spoils of War
// to raise more, and uses Supply -X, which every Army it holds pays less (more Armies, more saved).
//   1. home: a seat picks a war target (Declare War, Sacred War) only when the target's best Army would likely not beat what it
//      leaves at home (its next-best Army or a Garrison, whichever holds best: aiWinChance below AI_WAR_EFFORT.counter; nothing
//      at home = 1), and its Treasury at its lowest through next Winter (aiCashOutlook) still covers raising a new Army of its
//      field Army's Retinue (raiseCost x AI_WAR_EFFORT.cash).
//   2. rebuild: a war is still going its way (aiWarGoing: no Peace Treaty offered, none accepted) while the seat can raise a new
//      Army it can afford (the Muster offer's own test: the Treasury stays above 0 through next Winter), has a free Army slot and a
//      place to Muster, Public Order above AI_WAR_EFFORT.po, and that Army in its best kit would beat the enemy's best Army at
//      AI_WAR_EFFORT.rebuildWin or better.
//   3. muster: At War, every seat wants Armies up to its cap (aiWantArmies: another is raised once the others are full or
//      mustering, when it can afford it); with fewer than AI_WAR_EFFORT.armies Armies, raising one is lifted to the top offer
//      x AI_WAR_EFFORT.raiseLift.
//   4. Supply: a Build whose Holding has Supply -X counts the Winter Supply it would save on the Armies the seat holds (each Army's
//      Winter Supply after the reductions it has, never below 0), one more while it wants another: score x (1 + saved /
//      AI_WAR_EFFORT.supplyPer), at most AI_WAR_EFFORT.supplyMax.
// Knobs: AI_WAR_EFFORT (env AI_WAR_EFFORT as JSON; AI_WAR_HOME is read too). The values are AI weights, not rules numbers.
const AI_WAR_EFFORT=Object.assign({on:1,home:1,counter:0.5,cash:1,rebuild:1,rebuildWin:0.45,po:-4,muster:1,armies:2,raiseLift:1.05,
  supply:1,supplyPer:1000,supplyMax:2.5},globalThis.AI_WAR_HOME_OVERRIDE||{},globalThis.AI_WAR_EFFORT_OVERRIDE||{});
const aiWE=k=>!!AI_WAR_EFFORT.on&&!!AI_WAR_EFFORT[k];
const aiAtWarAny=p=>D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war);
const aiLiveArmies=b=>(b.armies||[]).filter(a=>(+a.count||0)>0).sort((x,y)=>(+y.count||0)-(+x.count||0));
// 1. home
function aiWarHome(p,q){
  const mine=aiLiveArmies(p.board),field=mine[0],theirs=aiLiveArmies(q.board)[0],home=mine.slice(1).concat(garrisonsOf(p));
  const counter=!theirs?0:!home.length?1:Math.min(...home.map(d=>aiWinChance(theirs,d)));
  const low=aiCashOutlook(p).low,need=field?Math.round(raiseCost(p.board,field.retinue||"Levy")*AI_WAR_EFFORT.cash):0;
  return {counter,low,need,ok:counter<AI_WAR_EFFORT.counter&&low>=need};}
function aiWarHomeOk(p,q){return !aiWE("home")||aiWarHome(p,q).ok;}
// 2. rebuild: the Army p can raise now against q's best (null: none it can afford, no slot, no Muster place, or it would lose)
function aiWarRebuild(p,q){const b=p.board;if((+b.po||0)<=AI_WAR_EFFORT.po||!canMuster(b))return null;
  const cap=withBoard(b,()=>eraCap("armies"));if(cap!=null&&(b.armies||[]).length>=cap)return null;
  const unl=withBoard(b,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned).retinues),k=aiKit(p);
  const r=Object.keys(EQ.retinues).filter(n=>unl.has(n)).sort((x,y)=>aiRetStrength(p,y)-aiRetStrength(p,x))
    .find(n=>raiseCost(b,n)<=(+b.treasury||0)&&aiCashOutlook(p,0,raiseCost(b,n)).low>=0);if(!r)return null;
  const theirs=aiLiveArmies(q.board)[0];
  const w=theirs?aiWinChance({retinue:r,weapon:k.weapon,armor:k.armor,shield:k.shield,count:+EQ.army_max||25},theirs):1;
  return w>=AI_WAR_EFFORT.rebuildWin?{r,w}:null;}
{const _wg=aiWarGoing;aiWarGoing=function(p,q){return _wg(p,q)||(aiWE("rebuild")&&!!aiWarRebuild(p,q));};}
// 3. muster
{const _wa=aiWantArmies;aiWantArmies=function(p){return _wa(p)||(aiWE("muster")&&aiAtWarAny(p));};}
// 4. Supply: Winter Supply a Supply -X Holding would save p (its Armies, plus one it wants)
function aiSupplySaved(p,x){const b=p.board,cut=+(boardMetrics(b)||{}).reduce||0,arms=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0));
  const pay=a=>Math.max(0,winterSupply(a.retinue)+armyImportSupply(a,b)-cut);let s=arms.reduce((t,a)=>t+Math.min(x,pay(a)),0);
  const cap=withBoard(b,()=>eraCap("armies"));if(aiWantArmies(p)&&(cap==null||arms.length<cap))s+=Math.min(x,Math.max(0,winterSupply(aiKit(p).retinue||"Levy")-cut));
  return s;}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!AI_WAR_EFFORT.on||!L.length)return L;
  const mul=(c,m,why)=>{if(m===1)return;c.score*=m;c.why=(c.why||"")+" · "+why+" ×"+m.toFixed(2);};
  if(aiWE("supply")){const sup=new RegExp(SUPPLY()+"\\s*[-\u2212]\\s*([\\d,]+)","i");
    L.forEach(c=>{if(c.act!=="Build"||!String(c.sub||"").startsWith("b:"))return;const n=String(c.sub).slice(2),m=String((R[n]||{}).innate_raw||(R[n]||{}).innate||"").match(sup);
      if(!m)return;const sv=aiSupplySaved(p,+m[1].replace(/,/g,""));if(sv>0)mul(c,Math.min(AI_WAR_EFFORT.supplyMax,1+sv/AI_WAR_EFFORT.supplyPer),SUPPLY()+" -"+m[1]+" saves "+sv+" a Winter");});}
  if(aiWE("muster")&&aiAtWarAny(p)&&aiLiveArmies(p.board).length<AI_WAR_EFFORT.armies){
    const home=c=>c.act==="Move"&&(c.shelter||/^defend/.test(c.why||"")),top=Math.max(0,...L.filter(c=>!home(c)).map(c=>+c.score||0));
    L.forEach(c=>{if(c.act==="Muster"&&String(c.sub||"").startsWith("n:")&&(+c.score||0)<top*AI_WAR_EFFORT.raiseLift){c.score=top*AI_WAR_EFFORT.raiseLift+0.01;c.why=(c.why||"")+" · at war: raise an Army";}});}
  return L.sort((x,y)=>y.score-x.score);};}
