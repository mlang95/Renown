// ---- AI: a path out of a Public Order spiral (Dec 3 2026) ------------------------------------------------------------------------
// q29 (112 games): Vorghith took Local Unrest 2.14 a turn without Rogue Network ("Immune Local Unrest"), 0 with it (mean Public
// Order -4.2 vs -0.3), but 5 of 30 seats reached it (median turn 15). Its Holdings and Herald of Faith gave it ~2.3 Faith a turn
// at -6 or lower, against ~5 Doubt. Holdings come only from the Monument plan (aiPlan, ranked by distance) and the gear chain;
// aiHoldTags counted a Holding as Public Order insulation only when its text names Doubt, so the immunity counted for nothing.
// Now (1) a Holding with Immune Local Unrest is tagged po_insulate (the Cunning faith style uses it); (2) a seat that has had
// AI_UNREST_PATH.min+ Bandit Camps in its Controlled Territory (unrestCamps) at Public Order AI_UNREST_PATH.po or lower works one
// more chain (aiExtraChains, as the gear chain does), while it has camps there or its Public Order is AI_UNREST_PATH.stopPO or
// lower: to the Holding of its own Domains (or no Domain), or the Infrastructure (any; Stone Walls -> Chapel -> Cathedral is Faith
// +2 with no Doubt on the way), with the most Public Order per plan cost (Infrastructure: no Domain points). Gain, summed over every Holding
// of the line still to build (a step's Doubt counts against the target's Faith: Workyard + Villein Hovels nets 0) = for Immune
// Local Unrest the camps there now, at least AI_UNREST_PATH.luMin + flat Faith (aiHoldPO) + half of a Faith while (not) at War
// (Grand Tournament, Coliseum); cost = Domain points to its Standing + 0.7 x Holdings left (planGoal), at most
// AI_UNREST_PATH.maxScore. The target holds until it is placed (or can't be had). The chain goes first among the seat's chains
// while its Public Order is AI_UNREST_PATH.firstPO or lower, last otherwise.
// q31s (28 games) with any Domain, a target re-picked each turn and the chain first whenever camps were there: Vorghith's chain
// hopped Bakery -> Grand Tournament -> Festival & Games, Rogue Network built by 3 of 8 seats (unchanged), Edicts 4.38 -> 4.04.
// Knob: AI_UNREST_PATH (env AI_UNREST_PATH as JSON; {"on":0} = off).
const AI_UNREST_PATH=Object.assign({on:1,min:1,po:-2,stopPO:0,firstPO:-4,luMin:2,maxScore:6,ownDoms:1,cunActs:0.5},globalThis.AI_UNREST_PATH_OVERRIDE||{});
const AI_UP_C={};
function aiImmUnrest(n){return !!hitOf("h:"+n,"immune_local_unrest");}
function aiPOGain(n,u){let v=aiHoldPO(n);((R[n]||{}).innate||[]).forEach(a=>{if(a.cat==="faith"&&a.cond&&!a.season&&/while (not )?at War/i.test(String(a.text||"")))v+=0.5*(+a.val||0);});   // Inn's per-Trade-Partner Faith: no
  {const m=hitOf("h:"+n,"cunning_act_faith");if(m)v+=AI_UNREST_PATH.cunActs*(+m[1]||0);}   // Smuggler's Nook: Faith per Cunning action, ~cunActs a turn
  return v+(aiImmUnrest(n)?Math.max(AI_UNREST_PATH.luMin,u):0);}
{const _t=aiHoldTags;aiHoldTags=function(n){const T=_t(n);if(AI_UNREST_PATH.on&&aiImmUnrest(n))T.add("po_insulate");return T;};}
// Infrastructure (designer, Dec 3 2026: "Infrastructure only" beside the Holdings): flat Faith / Doubt in its effect (Chapel, Cathedral)
function aiInfraPO(n){let v=0;((INFRA[n]||{}).atoms||[]).forEach(a=>{if(!a.flat||a.season||a.scale)return;if(a.cat==="faith")v+=+a.val||0;if(a.cat==="doubt")v-=+a.val||0;});return v;}
function aiUnrestCand(p,t,u){const b=p.board;if((INFRA[t]?aiInfraPO(t):aiPOGain(t,u))<=0)return null;
  const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken)return null;
  const todo=L=>(L||[]).filter(s=>s.st!=="done"&&s.st!=="building");
  const gain=todo(g.h).reduce((a,s)=>a+aiPOGain(s.n,u),0)+todo(g.i).reduce((a,s)=>a+aiInfraPO(s.n),0);if(gain<=0)return null;
  const cost=(R[t]?aiDPCost(p,aiStandSteps(R[t].unlock_raw,p)):0)+0.7*g.left;if(cost>AI_UNREST_PATH.maxScore)return null;
  return {t,g,cost,gain,score:cost/gain,unrest:u};}
function aiUnrestChain(p){const b=p&&p.board;if(!AI_UNREST_PATH.on||!b)return null;
  const u=unrestCamps(p).length,po=+b.po||0;if(u>=AI_UNREST_PATH.min&&po<=AI_UNREST_PATH.po)b.aiUnrestPath=1;
  if(!b.aiUnrestPath||!(u>0||po<=AI_UNREST_PATH.stopPO))return null;
  const key=tTurn()+"|"+tPhase()+"|"+u+"|"+po+"|"+(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(",")+"|"+JSON.stringify(b.domains||{}),c=AI_UP_C[p.id];
  if(c&&c.key===key)return c.v;
  const mine=n=>(b.placed||[]).some(x=>x.name===n),D_=aiDoms(p),ok=n=>!AI_UNREST_PATH.ownDoms||!holdDom(n)||D_.includes(holdDom(n));
  let v=null;
  if(b.aiUnrestT&&(R[b.aiUnrestT]||INFRA[b.aiUnrestT])&&!mine(b.aiUnrestT))v=aiUnrestCand(p,b.aiUnrestT,u);   // the target holds until placed (built)
  if(!v){v=Object.keys(R).filter(n=>R[n]&&!R[n].deprecated&&!R[n].monument&&!mine(n)&&ok(n)).concat(Object.keys(INFRA||{}).filter(n=>aiInfraPO(n)>0))
      .map(t=>aiUnrestCand(p,t,u)).filter(Boolean).sort((x,y)=>x.score-y.score)[0]||null;
    b.aiUnrestT=v?v.t:"";}
  if(v)v=Object.assign({},v,{first:po<=AI_UNREST_PATH.firstPO});
  AI_UP_C[p.id]={key,v};return v;}
{const _x=aiExtraChains;aiExtraChains=function(p){const L=_x(p),c=aiUnrestChain(p);return c?L.concat([c]):L;};}
