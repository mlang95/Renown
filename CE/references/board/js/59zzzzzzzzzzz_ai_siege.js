// ---- Siege culture AI (Dec 18 2026, designer): "cheaper, better equipped Companies that sack, pillage and capture" ----
// Only seats whose AI_TEMPERAMENT fights is "siege" (Drakteni). Sims (dec18_p47_infra): Drakteni took 30k a game from rivals
// (Spoils 10k, Pillage 4k, Sack 0.8k) against Kraghs 91k / Belvareth 140k, and sat out wars: aiWarReady held a war-5 seat back
// whenever its cash outlook dipped below 0, which for them was most of the mid-game. Three levers:
//   war      a war culture (war >= minWar) with fights "siege" is war-ready on a short cash outlook (the war is what pays);
//            the Public Order and Bandit checks stay
//   acts     Pillage x pillage; at war, Moves that march on an enemy (siege) x siege
//   sack     a won Siege of a non-capital Settlement is Sacked (SACK_EXTORT_PER_TIER per tier) when its cash outlook is short
const AI_SIEGE=Object.assign({on:1,minWar:4,war:1,pillage:1.6,siege:1.3,sack:1},globalThis.AI_SIEGE_OVERRIDE||{});
function aiSiegeSeat(p){if(!+AI_SIEGE.on||!p||typeof aiTemper!=="function"||!aiTOn())return null;const T=aiTemper(p);return T&&T.fights==="siege"?T:null;}
{const _wr=aiWarReady;aiWarReady=function(p,T){if(_wr(p,T))return true;const S=aiSiegeSeat(p);if(!S||!+AI_SIEGE.war||(+T.war||0)<+AI_SIEGE.minWar)return false;
  return (+p.board.po||0)-1>aiFaithFloor(p,{})&&aiBanditThreat(p)<0.75+0.15*Math.max(0,T.war-2);};}
{const _ac=aiCandidates;aiCandidates=function(p){const L=_ac(p);const T=aiSiegeSeat(p);if(!T)return L;
  L.forEach(c=>{let m=1,w="";if(c.act==="Pillage"){m=+AI_SIEGE.pillage||1;w="siege culture: Pillage";}
    else if(c.act==="Move"&&c.siege&&c.war){m=+AI_SIEGE.siege||1;w="siege culture: march on the enemy";}
    if(m!==1){c.score=(+c.score||0)*m;c.why=(c.why||"")+" · "+w+" ×"+m.toFixed(2);}});return L;};}
{const _sc=aiSiegeChoice;aiSiegeChoice=function(p,t){const r=_sc(p,t);if(r!=="capture"||!+AI_SIEGE.sack||!aiSiegeSeat(p))return r;
  const q=pById(t.tp),s=q&&settById(q,t.sid);if(!s||s.capital)return r;
  let low=0;try{low=+aiCashOutlook(p).low||0;}catch(e){}if(low>=0)return r;
  const W=sackWards(q,s);if(!W||!W.length)return r;let k=0;W.forEach((w,i)=>{if(w.length>W[k].length)k=i;});return {sack:k};};}
