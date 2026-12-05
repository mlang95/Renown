// ---- Sim experiment: forced Monument (Dec 4 2026; off unless the sim sets AI_FORCE_MON) ------------------------------------------
// A seat whose culture's Monument plan holds one of AI_FORCE_MON.names puts it first in its chain plan (Domain Points, Builds and
// its Monument goal follow the plan), while nobody else has built it. AI seats only.
// Knob: AI_FORCE_MON (env as JSON): {"on":1,"names":["Studium Generale","Senate Hall"]}. Off by default: the board and live play are unchanged.
const AI_FORCE_MON=Object.assign({on:0,names:["Studium Generale","Senate Hall"]},globalThis.AI_FORCE_MON_OVERRIDE||{});
{const _pl=aiPlan;aiPlan=function(p){const L=_pl(p);if(!AI_FORCE_MON.on||!aiOn(p))return L;
  const i=L.findIndex(c=>AI_FORCE_MON.names.includes(c.t));if(i<=0)return L;
  const M=L.slice();const [c]=M.splice(i,1);M.unshift(c);return M;};}
// a forced Monument's chain claims a shared host's rider slot first (59s_ai_host_slot.js)
{const _sr=aiSlotRank;aiSlotRank=function(p,c,r){return AI_FORCE_MON.on&&AI_FORCE_MON.names.includes(c.t)?-1:_sr(p,c,r);};}
