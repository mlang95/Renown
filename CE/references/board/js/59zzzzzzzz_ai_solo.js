// ---- AI: one-Domain cultures play their Domain (Dec 10 2026, designer) ----
// "The solo domains should be reaching sovereign in that domain. They should be building that domain's monuments almost
// exclusively. Same for Lenavorites. If they're being threatened they need to use the Sacristy Redoubt."
//  1 Domain Points  a one-Domain culture (Trusteki, Kraghs, Ithiss, Lenavorites) puts its Domain Points into its Domain until
//                   Sovereign; the cash-crisis Rising Industry and the Rising Prowess against Bandits stay as emergencies.
//                   The hard AI's strategy targets that Sovereign too (56_ai_hard.js lead). Order: its Domain to Rising, then Rising
//                   Industry (indFloor: Improve and the income Holdings; without it Ithiss sat at Industry 2 and 2 Settlements), then Sovereign.
//  2 Monuments      while a Monument its Domain's Sovereign Standing unlocks ("Sovereign <Domain>…") is unbuilt, the seat's chain
//                   plan keeps only those, and it doesn't Build another Domain's Monument.
//  3 threat_mon     AI_TEMPERAMENT: once the seat is threatened (At War, a stronger non-allied Prowess seat beside it, or Bandits at
//                   home) its listed Monument chain goes first for the rest of the game.
//  4 mon_prefer / mon_avoid  AI_TEMPERAMENT (Dec 10 2026, designer: "Can't they make better choices?" — Ithiss): preferred
//                   Monuments lead the chain plan in their listed order (the first open one not on the plan is added ahead), avoided
//                   ones leave the plan and aren't Built while anything else is open.
// AI behaviour only; the rules don't forbid any of it. Knobs: RC.AI_SOLO, then the simulator's AI_SOLO environment JSON.
const AI_SOLO_DEF={on:1,sov:1,indFloor:1,mons:1,threat:1,threatWar:0.6,prefs:1};
function aiSoloCfg(){return Object.assign({},AI_SOLO_DEF,RC.AI_SOLO||{},globalThis.AI_SOLO_OVERRIDE||{});}
function aiSoloDom(p){const d=aiDoms(p);return +aiSoloCfg().on&&p&&aiOn(p)&&d.length===1?d[0]:null;}
function aiOwnMon(t,d){return new RegExp("^\\s*Sovereign\\s+"+d,"i").test(String((R[t]||{}).unlock_raw||""));}
function aiMonTaken(t){return D.players.some(q=>(q.board.placed||[]).some(x=>x.name===t));}
function aiSoloOpen(d,skip){return Object.keys(R).some(t=>R[t].monument&&!R[t].deprecated&&aiOwnMon(t,d)&&!aiMonTaken(t)&&!(skip||[]).includes(t));}
function aiMonPrefs(p){if(!p||!aiOn(p)||!aiTOn()||!+aiSoloCfg().prefs)return {pre:[],avoid:[]};const T=aiTemper(p);return {pre:T.mon_prefer||[],avoid:T.mon_avoid||[]};}
// 1 · Domain Points: the culture's Domain until Sovereign
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p),d=aiSoloDom(p);if(!d||!+aiSoloCfg().sov)return c;
  const dv=x=>+((p.board.domains||{})[x])||0;if(dv(d)>=SOV)return c;
  if(c&&c.dom&&/^(economy|Bandits)/.test(String(c.why||"")))return c;   // emergencies
  if(+aiSoloCfg().indFloor&&d!=="Industry"&&dv(d)>=RIS&&dv("Industry")<RIS)return c&&c.dom==="Industry"?c:{dom:"Industry",why:"Rising Industry before Sovereign "+d+" (one-Domain culture)"};
  if(c&&c.dom===d)return c;
  return {dom:d,why:"Sovereign "+d+" (one-Domain culture)"+(c&&c.dom?" · not "+c.dom+": "+c.why:"")};};}
// 2 · Monuments: the culture's Domain's while one is open
{const _pl=aiPlan;aiPlan=function(p){const L=_pl(p),d=aiSoloDom(p);if(!d||!+aiSoloCfg().mons)return L;
  const own=L.filter(c=>aiOwnMon(c.t,d));return own.length?own:L;};}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p),d=aiSoloDom(p);if(!d||!+aiSoloCfg().mons||!aiSoloOpen(d))return L;
  return L.filter(c=>{if(c.act!=="Build")return true;const n=String(c.sub||"").replace(/^b:/,"");return !(R[n]&&R[n].monument&&!aiOwnMon(n,d));});};}
// 3 · threat_mon: the listed Monument's chain first once threatened (kept from then on: b.aiThreatT)
function aiThreatChain(p){const C=aiSoloCfg(),b=p&&p.board;if(!+C.threat||!b||!aiOn(p)||!aiTOn())return null;const L=aiTemper(p).threat_mon||[];if(!L.length)return null;
  if(!b.aiThreatT){if(!(aiWarThreat(p)>=+C.threatWar||aiHomeThreats(p).length))return null;b.aiThreatT=tTurn();}
  // Dec 11 2026: the list is worked in order; a Monument anyone holds, a Holding this seat holds, or a closed / off-map line is skipped
  for(const t of L){if(!R[t]||(R[t].monument?aiMonTaken(t):(b.placed||[]).some(x=>x.name===t)))continue;
    const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken||aiLineOffMap(g))continue;
    return {t,g,score:0,first:true,dp:aiDPCost(p,aiStandSteps(R[t].unlock_raw,p))};}
  return null;}
{const _x=aiExtraChains;aiExtraChains=function(p){const L=_x(p),c=aiThreatChain(p);return c?L.filter(x=>x.t!==c.t).concat([c]):L;};}   // last in, so it lands first
// 4 · mon_prefer / mon_avoid (outside the one-Domain filter: it sees the plan that filter left)
{const _pl=aiPlan;aiPlan=function(p){let L=_pl(p);const {pre,avoid}=aiMonPrefs(p);if(!pre.length&&!avoid.length)return L;
  if(avoid.length){const k=L.filter(c=>!avoid.includes(c.t));if(k.length)L=k;}
  if(pre.length){const ix=t=>{const i=pre.indexOf(t);return i<0?pre.length:i;};L=L.map((c,i)=>[c,i]).sort((x,y)=>ix(x[0].t)-ix(y[0].t)||x[1]-y[1]).map(x=>x[0]);}
  return L;};}
const AI_PREF_C={};
function aiPrefChain(p){const b=p&&p.board,{pre}=aiMonPrefs(p);if(!b||!pre.length)return null;
  const key=tTurn()+"|"+(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(",")+"|"+JSON.stringify(b.domains||{})+"|"+D.players.map(q=>(q.board.placed||[]).length).join(","),c=AI_PREF_C[p.id];if(c&&c.key===key)return c.v;
  let v=null;const plan=aiPlan(p).map(c=>c.t),d=aiSoloDom(p);
  for(const t of pre){if(!R[t]||aiMonTaken(t)||(d&&!aiOwnMon(t,d)))continue;if(plan.includes(t))break;   // the plan already leads with it
    const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken||aiLineOffMap(g))continue;v={t,g,score:0,first:true,dp:aiDPCost(p,aiStandSteps(R[t].unlock_raw,p))};break;}
  AI_PREF_C[p.id]={key,v};return v;}
{const _x=aiExtraChains;aiExtraChains=function(p){const L=_x(p),c=aiPrefChain(p);if(!c||L.some(x=>x.t===c.t))return L;
  const k=L.findIndex(x=>aiTemper(p).threat_mon&&(aiTemper(p).threat_mon||[]).includes(x.t));return k<0?L.concat([c]):L.slice(0,k).concat([c],L.slice(k));};}   // ahead of the rest, behind a threat chain
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p),{avoid}=aiMonPrefs(p);if(!avoid.length)return L;const d=aiSoloDom(p);
  const open=d?aiSoloOpen(d,avoid):Object.keys(R).some(t=>R[t].monument&&!R[t].deprecated&&!aiMonTaken(t)&&!avoid.includes(t));if(!open)return L;
  return L.filter(c=>!(c.act==="Build"&&avoid.includes(String(c.sub||"").replace(/^b:/,""))));};}
// 5 · room for the plan (Dec 10 2026): a seat whose next Monument-line Holding is ready to Build but has no free Ward Settles or
//     Expands before anything else (Ithiss sat on 2 Settlements and 266k gold: Duress actions outscored growth on its one Envoy)
AI_SOLO_DEF.room=1;
const AI_ROOM_C={};
function aiWardBlocked(p){if(!+aiSoloCfg().room||!aiOn(p))return false;const b=p.board,key=tTurn()+"|"+(D.tbl||{}).phase+"|"+(b.placed||[]).length+"|"+(b.settlements||[]).map(s=>s.tier).join(",");
  const c0=AI_ROOM_C[p.id];if(c0&&c0.key===key)return c0.v;
  const now=new Set();aiChains(p).forEach(c=>c&&c.g&&(c.g.h||[]).forEach(s=>{if(s.st==="now")now.add(s.n);}));
  // the Build option itself says where it can go (a Hamlet's free Ward only takes Natural chains): "no free Ward" = no room for it
  const v=now.size>0&&(buildOpts(p)||[]).some(x=>now.has(String(x.v).replace(/^b:/,""))&&/no free Ward/.test(String(x.label||"")));
  AI_ROOM_C[p.id]={key,v};return v;}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!L.length||!aiWardBlocked(p))return L;
  const top=Math.max(...L.map(c=>+c.score||0));let hit=false;
  L.forEach(c=>{if(c.act==="Settle"||c.act==="Expand"){c.score=top+1+(c.act==="Settle"?0.1:0);c.why=(c.why||"")+" · room for the Monument line (no free Ward)";hit=true;}});
  return hit?L.slice().sort((x,y)=>(+y.score||0)-(+x.score||0)):L;};}
