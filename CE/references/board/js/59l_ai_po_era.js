// ---- AI: the Aimless band by Era (Dec 3 2026) ----------------------------------------------------------------------------------
// Public Order bands scale with the Era (po_scale_neg): Aimless was Speed -2 in the Founding Era, -4 / -6 / -8 later (Dec 3 2026: now
// -1 / -2 / -3 / -4, q25; this floor still applies at Zenith, where Speed 5 - 4 = 1 <= minSpeed). Every Retinue
// has Speed 5, so from the Ascension Era an Army at Public Order -6 or lower has one Speed or none: it can't Move, so it can't start
// a Battle, even against a camp next to it. The AI's faith floor (AI_FAITH_AVOID) kept the Speed band (-6) only while the plan
// had a Move in it; otherwise it stopped at the economy band (-8). q10-q12: Vorghith spent 70% of its Zenith turns at -6 or
// lower (others 12%); replay q12 game 6: four full Armies beside 9 fostered camps for ten turns, three of them unable to move
// (the fourth Blocked by Sabotage each turn), no Battle, the camps grew to 25 and the seat went broke.
// Now, when this Era's Aimless cut leaves a Retinue with AI_PO_ERA.minSpeed Speed or less, a seat that holds an Army or has a
// camp in its Controlled Territory keeps Aimless as its floor always (aiFaithFloor): the faith priority, aiStable and the
// war-readiness checks all see it.
// Knob: AI_PO_ERA (env AI_PO_ERA as JSON; {"on":0} = off).
const AI_PO_ERA=Object.assign({on:1,minSpeed:1},globalThis.AI_PO_ERA_OVERRIDE||{});
function aiAimless(){const ks=Object.keys(PO).map(Number).filter(k=>k<0).sort((a,b)=>b-a);
  for(const k of ks){const e=POB(k),m=e&&/Speed\s*[-−]\s*(\d+)/i.exec(String(e[1]||""));if(m)return {band:k,n:+m[1]};}return null;}
{const _f=aiFaithFloor;aiFaithFloor=function(p,needs){const k=_f(p,needs);if(!AI_PO_ERA.on||!p||!p.board)return k;const a=aiAimless();if(!a||k>=a.band)return k;
  const b=p.board,live=(b.armies||[]).filter(x=>(+x.count||0)>0||(x.muster&&x.muster.n>0));if(!live.length&&!unrestCamps(p).length)return k;
  const sp=live.length?Math.max(...live.map(x=>+((EQ.retinues[x.retinue]||{}).speed)||0)):Math.max(...Object.values(EQ.retinues).map(r=>+r.speed||0));
  return sp-a.n<=AI_PO_ERA.minSpeed?Math.max(k,a.band):k;};}
