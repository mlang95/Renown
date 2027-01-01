// ---- AI: no Siege its Army can't outlast (Dec 5 2026) ----
// Sacristy Redoubt ("Whenever a Siege Timer against a Settlement you Control counts down, the sieging Army gains Fatigue +N"):
// Siege Fatigue Routs an Army outside a Battle (siegeRouts), so an AI seat doesn't Lay Siege where its Army's modified Morale
// would reach the Rout value by the time the Siege Timer reaches 0. Projected at the Siege Timer the calculator gives now.
const AI_SACRISTY={on:1};
function aiSiegeDoomed(p,a,q,st){if(!AI_SACRISTY.on||!p||!a||!q||!st)return false;
  const n=srcMatch(q.board,"siege_fatigue").reduce((s,x)=>s+(+x.m[1]||0),0);if(!n)return false;
  let timer=1;const jn=siegeJoinable(p,q.id,st.id);if(jn)timer=Math.max(1,+jn.n||1);else{const sg=siegeState(),keep=Object.assign({},sg);Object.assign(sg,{mode:"Lay Siege",tp:String(q.id),sid:st.id,by:String(p.id),aid:String(a.id),army:armiesInside(q,st).length>0});
    try{timer=Math.max(1,+siegeCalc().total||1);}catch(e){}Object.keys(sg).forEach(x=>delete sg[x]);Object.assign(sg,keep);}
  // Fatigue +N per count-down step (siegeFatigue): N × the whole Siege Timer by 0, however fast it counts down; each Fatigue worsens Morale by fatigueMorale
  return effMorale(a)+(BT.fatigueMorale??2)*n*timer>=(BT.routThr||11);}
// engageTargets (Lay Siege from beside the Settlement) and moveRange (a Move that ends in a Siege): drop doomed Sieges for AI seats
{const _et=engageTargets;engageTargets=function(p,a){const L=_et(p,a);if(!aiOn(p))return L;
  return L.filter(t=>{if(t.kind!=="siege")return true;const q=pById(t.tp);return !aiSiegeDoomed(p,a,q,q&&settById(q,t.sid));});};}
{const _mr=moveRange;moveRange=function(p,a,k){const r=_mr(p,a,k);if(!r||!r.dest||!aiOn(p))return r;
  Object.keys(r.dest).forEach(h=>{const d=r.dest[h],e=d&&d.engage;if(e&&e.kind==="siege"){const q=pById(e.tp);if(aiSiegeDoomed(p,a,q,q&&settById(q,e.sid)))delete r.dest[h];}});return r;};}   // the whole stop: it may sit in a Presence only to attack
