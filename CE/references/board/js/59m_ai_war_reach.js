// ---- AI: war only on a rival its Armies can reach (Dec 3 2026) -----------------------------------------------------------------
// q13 (112 games, 40 turns, 187 declared wars): a war declared with the seat's nearest Army 0-10 hexes from the target's nearest
// Settlement captured 1.17 Settlements per war (51% at least one) and lost 0.05; one declared from 11+ hexes captured 0.27 (19%)
// and lost 0.46 (the target may now Capture the declarer's Settlements, and At War costs Influence). Vorghith declared half its
// wars from 10+ hexes (median 10); Ithiss, Lenavorites, Shassolin, Prezish and Ossensteins from 11-23, capturing ~0.
// The temperament layer picks the target by aiFoe and the odds of beating its best Army (aiWarEdge), not by distance. Now a
// target counts only when one of the seat's Armies (with Retinues) is within AI_WAR_REACH.moves Moves of the target's nearest
// Settlement: Moves x the Army's Speed hexes. Applied through aiWarHomeOk, the last check on a war target (58_ai_temper.js,
// 59h_ai_hard_plays.js), so the next-best target in reach is taken instead.
// Knob: AI_WAR_REACH (env AI_WAR_REACH as JSON; {"on":0} = off).
const AI_WAR_REACH=Object.assign({on:1,moves:2},globalThis.AI_WAR_REACH_OVERRIDE||{});
function aiWarReach(p,q){let d=Infinity,sp=0;
  (p.board.armies||[]).filter(a=>(+a.count||0)>0).forEach(a=>{const h=armyHex(p,a);if(!h)return;
    (q.board.settlements||[]).forEach(s=>{const k=settHex(q,s);if(!k)return;const x=hexDist(hk(h),hk(k));if(x<d){d=x;sp=+((EQ.retinues[a.retinue]||{}).speed)||0;}});});
  return {d,reach:AI_WAR_REACH.moves*sp,ok:d<=AI_WAR_REACH.moves*sp};}
const aiWarHomeOk0=aiWarHomeOk;   // 59g's home check alone
aiWarHomeOk=function(p,q){return aiWarHomeOk0(p,q)&&(!AI_WAR_REACH.on||aiWarReach(p,q).ok);};
// ---- staging: march into reach first, then declare ----
// q18 (board_h24, the reach check alone) vs q15: Edicts a seat 3.65 -> 3.92, captures a war near 2.2, but wars a game 1.65 -> 0.41
// and At War 38-40% -> 7-10% of turns for Kraghs / Vorghith: a war culture whose foes all sit out of reach never fought.
// Now a seat that would declare war (temperament war AI_WAR_REACH.stageWar+, war-ready, the Era allows it, not At War) on a foe it
// should beat (aiFoe, aiWarEdge >= AI_WAR_EDGE, home holds) that is out of reach, with no such foe in reach, Moves toward that
// foe's nearest Settlement (a Move target, aiMoveTargets) until an Army is in reach; the war is declared from there.
// The staging Move scores AI_WAR_REACH.stageW of the Declare War offer. AI_WAR_REACH.stage: 0 = off.
Object.assign(AI_WAR_REACH,Object.assign({stage:1,stageWar:3,stageW:0.6},globalThis.AI_WAR_REACH_OVERRIDE||{}));
const AI_WSTG_C={};
function aiWarStage(p){if(!AI_WAR_REACH.on||!AI_WAR_REACH.stage||!aiTOn()||!p||!p.board)return null;
  const key=tTurn()+"|"+tPhase()+"|"+(p.board.armies||[]).map(a=>a.id+":"+(armyHex(p,a)||"")).join(","),c=AI_WSTG_C[p.id];if(c&&c.key===key)return c.v;
  let v=null;const T=aiTemper(p);
  if(T.war>=AI_WAR_REACH.stageWar&&aiEraAllows("Declare War")&&!seated().some(q=>!sameP(q,p)&&effPair(p.id,q.id).war)&&aiWarReady(p,T)){
    const W=seated().filter(q=>{if(sameP(q,p))return false;const x=effPair(p.id,q.id);return !alliedP(p,q)&&!x.nap&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length&&aiFoe(p,q)&&aiWarEdge(p,q)>=AI_WAR_EDGE&&aiWarHomeOk0(p,q);})
      .map(q=>({q,r:aiWarReach(p,q),e:aiWarEdge(p,q)}));
    if(W.length&&!W.some(x=>x.r.ok)){const w=W.sort((x,y)=>x.r.d-y.r.d||y.e-x.e)[0],mine=(p.board.armies||[]).filter(a=>(+a.count||0)>0).sort((x,y)=>(+y.count||0)-(+x.count||0))[0],h=mine&&armyHex(p,mine);
      let k=null,d=Infinity;if(h)(w.q.board.settlements||[]).forEach(s=>{const sk=settHex(w.q,s);if(sk){const x=hexDist(hk(h),hk(sk));if(x<d){d=x;k=sk;}}});
      if(k)v={q:w.q,k,d:w.r.d,why:"stage toward "+w.q.name+"'s Settlement ("+w.r.d+" hexes; war in reach at "+w.r.reach+")"};}}
  AI_WSTG_C[p.id]={key,v};return v;}
{const _mt=aiMoveTargets;aiMoveTargets=function(p){const T=_mt(p),g=aiWarStage(p);if(g&&!T.some(t=>t.k===g.k))T.push({k:g.k,why:g.why,stage:1});return T;};}
// the Move that stages scores as a share of the war it leads to (58_ai_temper.js's Declare War serves)
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p),g=aiWarStage(p);if(!g)return L;const T=aiTemper(p),surv=aiSurvival(p).ok;
  const serves={diplomacy:AI_WAR_REACH.stageW*0.9*T.war/5},pc=aiPassChance(p,"Prowess")||{c:1,net:0},sc=aiScore(serves,surv)*pc.c;
  const ok=aiMovable(p).some(a=>(aiFull(a)||((aiProfile(p)||{}).prowess_coded&&(+a.count||0)>=15))&&aiCanGo(p,a));if(!ok)return L;
  const m=L.find(c=>c.act==="Move");
  if(m){if(m.score<sc){m.score=sc;m.serves=Object.assign({},m.serves,serves);m.why=(m.why||"")+" · "+g.why;}}
  else L.push({dom:"Prowess",act:"Move",cost:0,doubt:0,war:0,serves,score:sc,prio:aiTop(serves,surv),net:pc.net,arch:1,why:g.why});
  return L.sort((x,y)=>y.score-x.score);};}
