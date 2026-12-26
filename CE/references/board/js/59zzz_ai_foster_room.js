// ---- Foster Rebellion needs room (Dec 4 2026, designer): with outlaw_grows off, an AI seat never performs Foster Rebellion against
// a player whose Outlaw Country has no open Territory left (counting the Foster Rebellions already queued for them). Checked when
// the action is performed, so a plan made earlier in the turn, or the "any legal action" fallback, can't slip one through.
// AI behaviour only: a human may still choose it (the board flags, doesn't lock).
function aiFosterRoom(q){if(!q||!banOpt("bandits")||banOpt("outlaw_grows")||!mapState().grid)return true;
  const tg=String(q.id),queued=(BST().foster||[]).filter(x=>x.pid===tg).length;   // Foster Rebellion places its camp at once (Dec 4 2026)
  // ... but every seat picks its actions before the round resolves: Foster Rebellions already chosen against q this turn and not yet
  // resolved hold a Territory each
  const chosen=D.players.reduce((n,pl)=>{const c=tCur(pl),ap=c.applied||{};return n+Object.entries(c.perform||{}).filter(([id,r])=>r&&r.action==="Foster Rebellion"&&String(r.target)===tg&&!ap[id]).length;},0);
  return outlawOf(q).filter(hexFree).length>queued+chosen;}
let AI_PF_ON=0;
{const _pf=pfTargets;pfTargets=function(E,a){const T=_pf(E,a);if(!AI_PF_ON||a!=="Foster Rebellion")return T;
  return T.map(x=>x.ok&&!aiFosterRoom(pById(x.v))?Object.assign({},x,{ok:false}):x);};}
{const _ap=aiPerform;aiPerform=function(){AI_PF_ON++;try{return _ap.apply(this,arguments);}finally{AI_PF_ON--;}};}
{const _ar=aiRecFor;aiRecFor=function(){AI_PF_ON++;try{return _ar.apply(this,arguments);}finally{AI_PF_ON--;}};}
