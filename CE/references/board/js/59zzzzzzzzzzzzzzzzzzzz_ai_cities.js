// ---- City Founder (trial, Dec 25 2026): the first player to Control N Cities they Settled scores a Renown ----------------------------
// A seat that can still get there in time lifts Settle and Expand while the Renown is open. The lift grows as fewer actions are left, is
// smaller for a culture whose Domains aren't Industry, and is gone once a rival is clearly closer or there are too few turns left.
// It only does anything while EDICTS has a Renown with "cities" (RENOWN_CITY_RENOWN=1).
const AI_CITY=Object.assign({on:1,k:1.25,pow:0.35,max:1.15,off:0.85,late:2,behind:3,share:0.6},globalThis.AI_CITY_OVERRIDE||{});
const AI_CITY_R=["Village","Town","City"];
function aiCityName(){return Object.keys(EDICTS).find(n=>+EDICTS[n].cities>0)||"";}
// p's best way there: the Settlements it would use, actions left, turns the longest one still needs, new Settlements it must found
function aiCityWay(p){const n=aiCityName();if(!n)return null;const N=+EDICTS[n].cities,b=p.board,bt=t=>withBoard(b,()=>settBuildTime(t));
  const T={Town:bt("Town"),City:bt("City"),Village:bt("Village")};
  const L=(b.settlements||[]).filter(s=>s.stl!=null&&String(s.stl)===String(p.id)).map(s=>{const at=s.up?s.up.to:s.tier,i=Math.min(2,AI_CITY_R.indexOf(at)<0?2:AI_CITY_R.indexOf(at));
    let turns=+s.bt>0?+s.bt:0;for(let j=i+1;j<=2;j++)turns+=T[AI_CITY_R[j]];return {s,acts:2-i,turns,busy:!!(s.up||+s.bt>0)};}).sort((x,y)=>x.acts-y.acts||x.turns-y.turns).slice(0,N);
  const miss=N-L.length;return {n,N,L,miss,acts:L.reduce((a,x)=>a+x.acts,0)+3*miss,turns:Math.max(0,...L.map(x=>x.turns),miss?T.Village+T.Town+T.City:0)};}
function aiCityPlan(p){if(!+AI_CITY.on||!p||!p.board||isVassal(p.id))return null;const W=aiCityWay(p);if(!W||edictClosed(p.board,W.n)||!W.acts)return null;
  const left=Math.max(0,(+RC.GAME_TURN_LIMIT||40)-tTurn());if(W.turns+(+AI_CITY.late)>left||W.acts>left*(+AI_CITY.share)+1)return null;   // no longer in time
  const rival=Math.min(99,...D.players.filter(q=>!sameP(q,p)&&!isVassal(q.id)).map(q=>{const x=aiCityWay(q);return x?x.acts:99;}));
  if(W.acts-rival>=+AI_CITY.behind&&rival<=2)return null;                                                                             // someone else is nearly there
  const fit=aiHardFitEdict(p,W.n)||aiDv(p,"Industry")>=SOV;W.w=Math.min(+AI_CITY.max,+AI_CITY.k/Math.pow(Math.max(1,W.acts),+AI_CITY.pow))*(fit?1:+AI_CITY.off);W.fit=fit;return W;}
// a function that lifts one Industry action to the worth w (1 = as good as the seat's best action now), if the seat can pay for it
function aiRenLift(p,L,w){const b=p.board,top=Math.max(0.1,...L.filter(c=>!(c.act==="Move"&&(c.shelter||/^defend/.test(c.why||"")))).map(c=>+c.score||0));
  const odds=typeof AI_PLN_DECL!=="undefined"&&AI_PLN_DECL?Math.min(1,+(aiPassChance(p,"Industry")||{c:1}).c||0):1,v=top*w*odds;
  return (act,sub,why)=>{const cost=+(actCost(act,sub,p)||{}).gold||0;if(cost>(+b.treasury||0)||(cost>0&&aiCashOutlook(p,0,cost).low<0))return false;
    let c=L.find(x=>x.act===act&&(act==="Settle"||x.sub===sub));if(!c){c={dom:"Industry",act,sub,cost,doubt:0,serves:{economy:0.4,holdings:0.4},prio:"edicts",net:0,score:0.01,why:""};L.push(c);}
    c.serves=Object.assign({},c.serves,{edicts:Math.max(+(c.serves||{}).edicts||0,0.9)});if(c.score<v){c.score=v;c.prio="edicts";}c.why=(c.why?c.why+" · ":"")+why;return true;};}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!aiCityName()||!L.length)return L;const W=aiCityPlan(p);if(!W)return L;
  const lift=aiRenLift(p,L,W.w),say=W.n+": "+W.acts+" action"+(W.acts===1?"":"s")+" from "+W.N+" Cities it Settled";let ch=false;
  if(W.miss>0&&aiSettleNow(p))ch=lift("Settle","",say)||ch;
  // the one with the longest way to go first: Build Timers run side by side
  const x=W.L.filter(x=>x.acts>0&&!x.busy).sort((a,c)=>c.turns-a.turns)[0];
  if(x&&!expandEraWhy()){const o=expandOpts(p).find(o=>o.v==="x:"+x.s.id&&!o.req&&!o.dis&&!/⚑/.test(o.label));if(o)ch=lift("Expand",o.v,say)||ch;}
  return ch?L.sort((a,c)=>c.score-a.score):L;};}
// ---- Metropolis (RENOWN_METROPOLIS, Dec 26 2026): every player whose capital becomes one scores a Renown, once --------------------------
// It takes Titan of Industry: 10 Industry, or Studium Generale's free Sovereign effect. A seat that has it, or is on its way there with an
// Industry culture or Established Industry, lifts Expand on its capital while it can still finish in time. Titan of Industry is worth more to
// a seat's choice of Domains while the Renown can be had (59u_ai_stand_worth.js), and so is taking it from Studium Generale (59e_ai_extras.js).
// Knob: AI_METRO (AI_METRO_OVERRIDE). sov: the Renown a Sovereign Industry seat can expect from it (big_even_bg and big_sem3_bg: 648 of 1,360 such seats built one, 0.48, unaimed).
const AI_METRO=Object.assign({on:1,k:1.25,pow:0.35,max:1.15,off:0.85,early:0.7,sov:0.6},globalThis.AI_METRO_OVERRIDE||{});
function aiMetroName(){return Object.keys(EDICTS).find(n=>EDICTS[n].capital_tier)||"";}
// p's way there: actions left, turns until it could stand (points still missing for Titan of Industry, then the Expand; or the Expands themselves)
function aiMetroWay(p,free){const n=aiMetroName(),s=n&&p&&p.board?capitalOfP(p):null;if(!s)return null;const goal=TIER_CHAIN.indexOf(EDICTS[n].capital_tier),i=TIER_CHAIN.indexOf(s.up?s.up.to:s.tier),bt=t=>withBoard(p.board,()=>settBuildTime(t));
  const titan=!!free||withBoard(p.board,()=>!metroWhy(s.id)),gap=titan?0:Math.max(0,SOV-aiDv(p,"Industry"));let turns=+s.bt>0?+s.bt:0;for(let j=i+1;j<goal;j++)turns+=bt(TIER_CHAIN[j]);
  return {n,s,acts:Math.max(0,goal-i),titan,gap,turns:i>=goal?turns:Math.max(turns,gap)+bt(TIER_CHAIN[goal]),busy:!!(s.up||+s.bt>0)};}
function aiMetroOpen(p,free){if(!+AI_METRO.on||!p||!p.board||!aiMetroName()||isVassal(p.id))return null;const W=aiMetroWay(p,free);if(!W||edictClosed(p.board,W.n)||!W.acts)return null;
  return W.turns>Math.max(0,(+RC.GAME_TURN_LIMIT||40)-tTurn())||W.gap>aiHardDPLeft(p)?null:W;}                                  // null: no longer in time
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!L.length||!aiMetroName())return L;const W=aiMetroOpen(p);if(!W||W.busy||expandEraWhy())return L;
  const fit=aiHardFitEdict(p,W.n)||aiDv(p,"Industry")>=SOV;if(!W.titan&&!fit&&aiDv(p,"Industry")<EST)return L;
  const o=expandOpts(p).find(o=>o.v==="x:"+W.s.id&&!o.req&&!o.dis&&!/⚑/.test(o.label));if(!o)return L;
  const w=Math.min(+AI_METRO.max,+AI_METRO.k/Math.pow(Math.max(1,W.acts),+AI_METRO.pow))*(fit?1:+AI_METRO.off)*(W.titan?1:+AI_METRO.early);
  return aiRenLift(p,L,w)("Expand",o.v,W.n+": "+W.acts+" Expand"+(W.acts===1?"":"s")+" away"+(W.titan?"":", "+W.gap+" Industry short"))?L.sort((a,c)=>c.score-a.score):L;};}
