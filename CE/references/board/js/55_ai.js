// ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ----
// Priorities and per-culture profiles come from the data (AI_PRIORITIES, AI_PROFILES, AI_FAITH_AVOID, AI_DIPLOMACY,
// AI_DOMAIN_POINTS). Each decision returns its choice plus a one-line reason, kept on the seat (PT(p).aiNote) for tuning.
// Decisions: Domain Points (Rest Phase), Council vote, Envoy placement, Perform (incl. Army Moves and AI-to-AI treaties),
// and Support / Oppose with Influence sized by memory (PT(p).aiMem).
function aiOn(p){return !!(p&&p.board&&PT(p).ai);}
function aiProfile(p){return ((RC.AI_PROFILES||{})[(p.board||{}).culture||""])||null;}
// the client that acts for AI seats: offline / hot-seat, the admin, or the Host's own device
// the device that runs AI seats: the Host's; with an AI Host, the device of the first seated human with a claim
function aiHumanDriver(){return seated().find(q=>!aiOn(q)&&claimOf(q))||null;}
function aiDriver(){if(!lockOn()||ADMIN)return true;const h=hostP();if(h&&!aiOn(h))return sameP(meP(),h);const d=aiHumanDriver();return !!d&&mine(d);}
// sec: the note shows hidden information (an Envoy declaration, a pre-vote, a Tactic pick): players see it only once that phase or
// Battle has moved on (the Duke always); until then the Status column keeps the last public note
function aiNote(p,txt,sec){const pt=PT(p),n={turn:tTurn(),txt};if(sec)n.sec={ph:tPhase(),ts:+TB().phaseTs||0,bid:(D.battle&&D.battle.id)||null};else pt.aiNotePub=n;pt.aiNote=n;}
function aiNoteHidden(n){const s=n&&n.sec;if(!s||ADMIN)return false;return (s.bid&&D.battle&&D.battle.id===s.bid)||(!s.bid&&s.ph===tPhase()&&s.ts===(+TB().phaseTs||0));}
function aiNoteShown(p){const pt=PT(p),n=pt.aiNote;return aiNoteHidden(n)?pt.aiNotePub:n;}

// ---- economy: cash positive until next Winter ----
// projected Treasury after each turn from the next Season up to and including Winter, with `extra` more upkeep per turn and
// `spend` paid once now; ok = income covers costs to Winter, low = the lowest the Treasury gets
// the cushion is kept only when the next Empire Phase pays the Winter bill: that is when an unforeseen Extort or new Upkeep tips it below 0
// war chest (Dec 21 2026, designer: defenders can't answer a war; batch_dec21e: 70% of war targets had Treasury 0 or less, and a seat
// at 0 builds ~0.5 a turn against 1-2 with 2,000+, so more income alone goes into Holdings): while a rival could beat it — at war
// with it, or not allied and AI_WAR_CHEST.lead+ live Retinues ahead — and that rival's biggest Army would likely beat p's best
// (aiWinChance AI_WAR_EDGE+, or p has none), p keeps the raise cost of its best Retinue unspent. Only Muster may spend it
// (aiIntents, aiPerform, the gold sink in 59zzzzzzzzzz_ai_infra.js). Knob: AI_WAR_CHEST (env as JSON; {"on":0} = off). AI-only.
const AI_WAR_CHEST=Object.assign({on:1,lead:10},globalThis.AI_WAR_CHEST_OVERRIDE||{});
function aiWarReserve(p){if(!AI_WAR_CHEST.on||!p||!p.board)return 0;const b=p.board,live=x=>(x.board.armies||[]).filter(a=>(+a.count||0)>0).sort((u,v)=>(+v.count||0)-(+u.count||0));
  const mine=live(p)[0],ret=x=>live(x).reduce((t,a)=>t+(+a.count||0),0),edge=typeof AI_WAR_EDGE==="number"?AI_WAR_EDGE:0.6;
  const thr=D.players.some(q=>{if(sameP(q,p)||!seated().includes(q))return false;const war=!!effPair(p.id,q.id).war;
    if(!war&&(alliedP(p,q)||ret(q)-ret(p)<AI_WAR_CHEST.lead))return false;const o=live(q)[0];if(!o)return false;return !mine||aiWinChance(o,mine)>=edge;});
  if(!thr)return 0;const r=aiKit(p).retinue||"Levy";try{return Math.max(0,+raiseCost(b,r)||0);}catch(e){return 0;}}
function aiCashMargin(p){const E=seasonEcon();return E&&nextSeason()===E.bill_season?(+aiSpine(p).cashMargin||0):0;}
function aiCashOutlook(p,extra,spend){const b=p.board,i0=SEAS_ORDER.indexOf(curSeason()),g0=(+b.treasury||0)-(+spend||0);let g=g0,low=g;
  for(let k=1;k<=SEAS_ORDER.length;k++){const s=SEAS_ORDER[(i0+k)%SEAS_ORDER.length];g+=Math.round(seasonNet(b,s).net||0)-(extra||0);low=Math.min(low,g);if(s==="Winter")break;}
  return {ok:g>=g0,low,end:g,flow:g-g0};}   // cash positive: up to and including next Winter's tax, income covers costs (other turns may bleed)

// ---- memory: how each other player has treated this bot (votes on its Envoys, actions aimed at it, war, treaties) ----
function aiMem(p){const x=PT(p);x.aiMem=x.aiMem||{rel:{},seen:{}};return x.aiMem;}
function aiRel(p,q){return +(aiMem(p).rel[String(q.id)]||0);}
function aiRelAdd(p,q,n){const m=aiMem(p),k=String(q.id);m.rel[k]=Math.max(-20,Math.min(20,(+m.rel[k]||0)+n));}
// read this phase's resolved Envoys once each
function aiLearn(p,R){const m=aiMem(p);
  withSlots(R.envoys||[]).forEach(E=>{const key=tTurn()+":"+E.id;if(!E.done||m.seen[key])return;m.seen[key]=1;
    if(sameP(E.owner,p))(E.votes||[]).forEach(v=>{if(v.self||sameP(v.who,p))return;if(v.a==="S")aiRelAdd(p,v.who,+v.x||1);if(v.a==="O")aiRelAdd(p,v.who,-(+v.x||1));});
    else{const r=((tCur(E.owner).perform)||{})[E.id];if(r&&String(r.target)===String(p.id)&&(E.out==="Passed"||E.out==="Endorsed")){
      const A=(DATA.actions||{})[r.action]||{},hostile=/Cunning|Prowess|Piety/.test(A.domain||"")&&!/Sign Treaty|Negotiate/.test(r.action);
      aiRelAdd(p,E.owner,hostile?-2:+1);}}});
  Object.keys(m.seen).forEach(k=>{if(+k.split(":")[0]<tTurn()-1)delete m.seen[k];});}

// ---- Domain Points: one Standing at a time ----
const AI_TIERS=[["Rising",RIS],["Established",EST],["Sovereign",SOV]];
// Standings named in an unlock text ("Sovereign Cunning + Established Piety"), each expanded to the Standings below it
// "N Established" (any N Domains at that Standing): with a seat p, its lean's Domains first, then the highest others
function aiStandSteps(txt,p){const out=[],re=/(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)/gi,T=String(txt||"");let m;
  const push=(dom,t)=>{for(let j=0;j<=t;j++)out.push({dom,tier:AI_TIERS[j][0],th:AI_TIERS[j][1]});},ti=w=>AI_TIERS.findIndex(x=>x[0].toLowerCase()===w.toLowerCase());
  while((m=re.exec(T)))push(m[2][0].toUpperCase()+m[2].slice(1).toLowerCase(),ti(m[1]));
  const any=/(\d+)\s+(?:Domains?\s+at\s+)?(Rising|Established|Sovereign)/i.exec(T);
  if(any){const dv=d=>p?+((p.board.domains||{})[d])||0:0,lean=p?aiLean(p):[];
    DOMAINS.slice().sort((x,y)=>((lean.indexOf(x)+1||99)-(lean.indexOf(y)+1||99))||dv(y)-dv(x)).slice(0,+any[1]).forEach(d=>push(d,ti(any[2])));}
  return out;}
const aiHas=(b,s)=>(+((b.domains||{})[s.dom])||0)>=s.th;
// ---- path tree (AI_PATH): a Root takes a Ward and each later Holding rides its parent free, so a seat's Wards are its chains.
// Each game a seat ranks its culture's Domains in a random order (its lean: lead, second …; Rising Industry stays open to every
// culture), aims its chains at the culture Monuments its lean reaches soonest, and walks each chain with the board's own Ambitions
// path (planGoal: the cheapest Holding line back to a Root, the Infrastructure it needs, the Standing each step unlocks at)
//   chains  Monument chains worked at once      leadW  weight of a lead-Domain point (the lead goes Sovereign anyway)
//   offW    weight of a point outside the culture's Domains (Rising Industry counts 1)
//   gearAt  aiGearNeed at which the gear branch opens (Prowess cultures always keep one)
const AI_PATH_DEF={chains:2,leadW:0.5,offW:2,gearAt:0.3};
function aiPathCfg(p){return Object.assign({},AI_PATH_DEF,RC.AI_PATH||{},globalThis.AI_PATH_OVERRIDE||{},aiSeatKnobs(p,"path"));}
function aiSeatKnobs(p,k){return {};}   // one seat's own AI_PATH / AI_SPINE values (56_ai_hard.js: hard seats)
const aiArmyOwner=a=>D.players.find(q=>((q.board||{}).armies||[]).includes(a));
function aiLean(p){const x=PT(p),c=(p.board||{}).culture||"";if(x.aiLean&&x.aiLean.c===c)return x.aiLean.d;
  const L=aiDoms(p).slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
  x.aiLean={c,d:L};return L;}
const aiLeanIdx=(p,d)=>{const i=aiLean(p).indexOf(d);return i<0?99:i;};
function aiDPCost(p,steps){const b=p.board,need={},C=aiPathCfg(p);steps.forEach(s=>{need[s.dom]=Math.max(need[s.dom]||0,s.th);});
  return Object.keys(need).reduce((t,d)=>{const gap=Math.max(0,need[d]-(+((b.domains||{})[d])||0)),k=aiLeanIdx(p,d);
    return t+gap*(k===0?C.leadW:k<99?1+0.25*k:d==="Industry"&&need[d]<=RIS?1:C.offW);},0);}
// the seat's Monument chains, best first: [{t, g (planGoal), dp, score}]; cached until its Holdings, Domains or the turn change
const AI_PLAN_C={};
function aiPlan(p){const b=p.board,key=[tTurn(),b.culture,(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(","),JSON.stringify(b.domains||{}),aiLean(p).join("")].join("|");
  const c=AI_PLAN_C[p.id];if(c&&c.key===key)return c.L;
  const mine=n=>(b.placed||[]).some(x=>x.name===n),pr=aiProfile(p)||{};
  const L=(pr.monuments||[]).filter(t=>R[t]&&!mine(t)).map(t=>{const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken)return null;
    const dp=aiDPCost(p,aiStandSteps(R[t].unlock_raw,p));return {t,g,dp,score:dp+0.7*g.left};}).filter(Boolean).sort((x,y)=>x.score-y.score);
  AI_PLAN_C[p.id]={key,L};return L;}
// the gear branch: while the seat's best kit falls short of this Era's Bandit Army (aiGearNeed) — or it is a Prowess culture — one
// chain aims at the Holding that upgrades its kit soonest (a Retinue counts most: Coliseum, War College …)
// troops (58_ai_temper.js): the Retinues a culture prefers, by rank (0 = first choice; 9 = not preferred); the gear chain's score
// is multiplied by aiTroopChainBias (lower = sooner) for a chain that unlocks a Retinue
function aiTroopRank(p,n){return 9;}
// another Army wanted beyond the Bandit / war-threat reasons (58_ai_temper.js: a war culture fills its Era's Army cap)
function aiWantArmies(p){return false;}
// at war, does this seat march on its war targets before Bandit camps? (a Prowess culture with Bandits in hand; 58_ai_temper.js:
// a war culture always). On that march a Bandit fight is taken only at AI_WAR_DETOUR odds or better
function aiWarFirst(p){return !!(aiProfile(p)||{}).prowess_coded&&aiBanditThreat(p)<0.6;}
const AI_WAR_DETOUR=0.6;
function aiTroopChainBias(p,n){return 1;}
function aiGearChain(p){const b=p.board,key=[tTurn(),b.culture,(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(","),JSON.stringify(b.domains||{})].join("|"),c=AI_PLAN_C["g"+p.id];
  if(c&&c.key===key)return c.v;let v=null;
  if(aiGearNeed(p)>=+aiPathCfg(p).gearAt||(aiProfile(p)||{}).prowess_coded){const kit=aiKit(p),mine=n=>(b.placed||[]).some(x=>x.name===n);
    v=Object.keys(ARMYSRC||{}).filter(n=>R[n]&&!mine(n)&&aiGearGain(p,n,kit)).map(t=>{const g=withBoard(b,()=>planGoal(t,planCtx()));if(g.taken)return null;
      // what the upgrade buys: the fight value against this Era's Bandit Army with that piece, over the current kit's
      const gain=aiGearGain(p,t,kit),ref=aiBanditRef(),me=Object.assign({count:+EQ.army_max||25},kit),fv0=aiFightValue(me,ref);
      const rm=gain.match(/Man-at-Arms|Sergeant|Marines|Knight Templar/),up=rm?aiFightValue(Object.assign({},me,{retinue:rm[0]}),ref)/Math.max(0.05,fv0):1.15;
      const dp=aiDPCost(p,aiStandSteps(R[t].unlock_raw,p));return {t,g,gear:true,dp,score:(dp+0.7*g.left)/Math.max(0.1,up-1)*aiTroopChainBias(p,rm?rm[0]:null)};})
      .filter(Boolean).sort((x,y)=>x.score-y.score)[0]||null;}
  AI_PLAN_C["g"+p.id]={key,v};return v;}
function aiChainsN(p){return aiPathCfg(p).chains;}   // Monument chains a seat works at once (56_ai_hard.js: per seat)
const aiChains=p=>{const L=aiPlan(p).slice(0,aiChainsN(p)),g=aiGearChain(p);
  if(g&&!L.some(c=>c.t===g.t))L.splice((aiBanditThreat(p)>=0.4&&aiGearFirstOk(p))||aiGearNeed(p)>=+aiPathCfg(p).gearAt?0:L.length,0,g);   // behind the Bandits' kit: the gear chain goes first
  aiExtraChains(p).forEach(x=>{if(!L.some(c=>c.t===x.t))L.splice(x.first?0:L.length,0,x);});return L;};
// may Bandit threat put the gear chain first? (59zzzzzz_ai_identity_chains.js: war cultures only)
function aiGearFirstOk(p){return true;}
// Holding goals beside the Monument plan and the gear chain ({t, g, score, first}); later layers add them (59p_ai_unrest_path.js)
function aiExtraChains(p){return [];}
// steps the chains can take now: name → {t, rank, frac (share of the chain done), k ("h" Holding / "i" Infrastructure)}
function aiChainNow(p){const m=new Map();aiChains(p).forEach((c,rank)=>{const fr=c.g.total?c.g.done/c.g.total:0;
  c.g.h.concat(c.g.i).forEach(s=>{if(s.st==="now"&&!m.has(s.n))m.set(s.n,{t:c.t,rank,frac:fr,k:s.k});});});return m;}
// the Standings the next blocked step of each chain needs
function aiChainStand(p){const out=[];aiChains(p).forEach(c=>{const s=c.g.h.find(x=>x.st!=="done"&&x.st!=="building");
  if(s&&s.st==="blocked"){const st=aiStandSteps((R[s.n]||{}).unlock_raw,p).filter(x=>!aiHas(p.board,x));if(st.length)out.push({why:"chain to "+c.t+": "+s.n,steps:st});}});return out;}
// free Wards across built Settlements, and chains not yet started (their Root still to place)
function aiFreeWards(p){return withBoard(p.board,()=>S.settlements.filter(s=>!settUnbuilt(s)).reduce((t,s)=>t+Math.max(0,wardUse(s.id).free),0));}
const aiUnrooted=p=>aiChains(p).filter(c=>c.g.h.length&&c.g.h[0].st!=="done"&&c.g.h[0].st!=="building").length;
// Holdings in a chain's line whose one rider slot the chain's next step needs (a host carries one rider)
function aiReserved(p){const R_=new Set();aiChains(p).forEach(c=>{const h=c.g.h;for(let i=0;i<h.length-1;i++)if(h[i].st==="done"&&h[i+1].st!=="done"&&h[i+1].st!=="building")R_.add(h[i].n);});return R_;}
// the culture's next Monument: the head of its chain plan; with no plan, the first in its profile nobody has placed (one per game)
function aiNextMonument(p){const pr=aiProfile(p);if(!pr)return null;const c=aiPlan(p)[0];if(c)return c.t;
  return (pr.monuments||[]).find(n=>R[n]&&!D.players.some(q=>(q.board.placed||[]).some(x=>x.name===n)))||null;}
// a rival's effect that gives this player Doubt each turn while its Domain value is lower ("each other non-allied player with a
// lower Piety value gains Doubt +2"): the Domain value that stops it, while that Doubt is at least AI_SPINE.matchDoubt a turn
function aiDoubtMatch(p){const b=p.board,dv=d=>+((b.domains||{})[d])||0;let best=null;
  // a once-only source (Righteous Zealot: one a player each Empire Phase) stops only at the highest value among its holders
  const top={};D.players.forEach(q=>{if(sameP(q,p)||alliedP(p,q))return;epSources(q.board).filter(x=>x.once).forEach(x=>{top[x.src]=Math.max(top[x.src]||0,+((q.board.domains||{})[x.dom])||0);});});
  D.players.forEach(q=>{if(sameP(q,p)||alliedP(p,q))return;
    epSources(q.board).filter(x=>x.kind==="lower"&&x.side==="doubt").forEach(x=>{const dom=x.dom,n=x.season?x.val/4:x.val,th=x.once?top[x.src]:+((q.board.domains||{})[dom])||0;
      if(n>=aiSpine(p).matchDoubt&&dv(dom)<th&&th<=SOV&&(!best||n>best.n))best={dom,th,n,why:"stop "+q.name+"'s "+x.src+" (Doubt +"+n+"): match "+dom+" "+th};});});
  return best;}
// goals in priority order, each a list of Standing steps; the first unmet step (lowest tier first within a goal) is the target
function aiStandGoals(p){const pr=aiProfile(p),G=[];
  const cash=aiCashOutlook(p);
  if(!cash.ok)G.push({why:"economy (Treasury "+cash.low.toLocaleString()+" before Winter)",steps:aiStandSteps("Rising Industry")});
  if(aiBanditThreat(p)>=0.4)G.push({why:"Bandits (Prowess Envoys pass)",steps:aiStandSteps("Rising Prowess")});
  {const m=aiDoubtMatch(p);if(m)G.unshift({why:m.why,steps:[{dom:m.dom,tier:"match",th:m.th}]});}
  aiChainStand(p).forEach(x=>G.push(x));                                                 // the next step of each Monument chain
  if(aiSurvival(p).ok&&pr&&!edictDone(p.board,"Sovereign Standing")){const dv=d=>+((p.board.domains||{})[d])||0;
    const d=aiLean(p).filter(x=>dv(x)<SOV)[0];                                             // the lead first
    if(d)G.push({why:"Renown: Sovereign "+d,steps:aiStandSteps("Sovereign "+d)});}
  const mon=aiNextMonument(p);if(mon)G.push({why:"Monument "+mon,steps:aiStandSteps(R[mon].unlock_raw,p)});
  if(pr)G.push({why:"culture Domains",steps:aiLean(p).flatMap(d=>aiStandSteps("Sovereign "+d))});
  return G;}
function aiPickDomain(p){const b=p.board,tg=PT(p).aiDP;
  if(tg&&!aiHas(b,tg)&&(+((b.domains||{})[tg.dom])||0)<SOV)return {dom:tg.dom,why:"working on "+tg.tier+" "+tg.dom+" ("+tg.why+")"};   // finish the Standing in progress
  for(const g of aiStandGoals(p)){const st=g.steps.slice().sort((x,y)=>x.th-y.th).find(s=>!aiHas(b,s));
    if(st){PT(p).aiDP={dom:st.dom,tier:st.tier,th:st.th,why:g.why};return {dom:st.dom,why:st.tier+" "+st.dom+" for "+g.why};}}
  const left=DOMAINS.filter(d=>(+((b.domains||{})[d])||0)<SOV);
  return left.length?{dom:left[0],why:"nothing needed — "+left[0]}:{dom:null,why:"every Domain at its maximum"};}
function aiSpendDP(p){let n=0;while((p.board.dp||0)>0){const c=aiPickDomain(p);if(!dpSpend(p,c.dom))break;aiNote(p,"Domain Point → "+(c.dom||"skip")+": "+c.why);n++;}return n;}

// ---- Council vote: the Domain that serves the top unmet priority ----
function aiCouncilPick(p){const b=p.board,pr=aiProfile(p),dv=d=>+((b.domains||{})[d])||0;
  if(!aiCashOutlook(p).ok)return {dom:"Industry",why:"economy"};
  {const th=aiBanditThreat(p);if(th>=0.4)return {dom:"Prowess",why:"Bandits (threat "+th.toFixed(2)+"): a sure Prowess action to Muster or Move"};}
  const tg=PT(p).aiDP;if(tg&&!aiHas(b,tg)&&T_DOMS.includes(tg.dom))return {dom:tg.dom,why:tg.tier+" "+tg.dom+" ("+tg.why+")"};
  const ds=(pr?aiLean(p):T_DOMS).filter(d=>T_DOMS.includes(d));
  const d=ds[0]||T_DOMS[0];return {dom:d,why:"lead Domain this game"};}

// ---- shared reads ----
const aiDv=(p,d)=>+(((p.board||{}).domains||{})[d])||0;
const aiMil=p=>(p.board.armies||[]).reduce((t,a)=>t+(+a.count||0),0);
let aiLike=(p,q)=>{const a=aiProfile(p),b=aiProfile(q);return !!(a&&b&&a.domains.some(d=>b.domains.includes(d)));};
const aiDoms=p=>(aiProfile(p)||{}).domains||[];
function aiEraAllows(txt){const ce=ERAS[currentEra()]||{};return Object.keys(ERAS).some(e=>(ERAS[e].renown||0)<=(ce.renown||0)&&new RegExp(txt,"i").test(ERAS[e].unlocks||""));}
// a rival worth hurting: at war, outpacing this bot on Edicts, or remembered as hostile
function aiFoe(p,q){if(effPair(p.id,q.id).war)return "at war";if(alliedP(p,q))return "";
  if(edictTotal(q)>edictTotal(p))return "ahead on Renown ("+edictTotal(q)+" vs "+edictTotal(p)+")";if(aiRel(p,q)<=-3)return "hostile ("+aiRel(p,q)+")";return "";}
function aiFriend(p,q){const x=effPair(p.id,q.id);return alliedP(p,q)||x.trade||aiRel(p,q)>=3;}
// gold a Holding makes each turn (flat innate gold) less its upkeep
// Dec 4 2026: + Upkeep -X off the Winter bill, + Tax +X on each of the seat's tax-paying Settlements (b: the seat's board, default
// the current one), + AI_HOLD_BAIT[n] (env as JSON, e.g. {"Castle Hall":3000}): extra gold a bot sees in a Holding, for bait tests
const AI_HOLD_BAIT=Object.assign({},globalThis.AI_HOLD_BAIT_OVERRIDE||{});
function aiHoldNet(n,b){const r=R[n]||{};let g=0;(r.innate||[]).forEach(a=>{if(a.flat&&!a.season&&!a.scale){if(a.cat==="gold")g+=+a.val||0;else if(a.cat==="dues")g-=+a.val||0;}});
  b=b||S;const tp=efxOf("h:"+n,"tax_plus");if(tp.length&&b){const k=(b.settlements||[]).filter(s=>settTax(b,s)>0).length;tp.forEach(x=>{g+=(x[1]==="+"?1:-1)*(+x[2]||0)*k;});}
  const up=r.upkeep!=null?r.upkeep:NATURAL.has(n)?0:((PUP.byType||{})[r.type]??PUP.def??0);return g-up+(+AI_HOLD_BAIT[n]||0);}
// Public Order a Holding moves each turn (flat innate Faith − Doubt); its value in gold for a bot is that × AI_PO_GOLD
// only its own Faith / Doubt: a clause like "they gain Doubt +1" or "it gains Faith +1 more" is another player's
function aiHoldPO(n){let v=0;((R[n]||{}).innate||[]).forEach(a=>{if(!a.flat||a.season||a.scale||!/^(Faith|Doubt)\s*\+/i.test(String(a.text||"").trim()))return;if(a.cat==="faith")v+=+a.val||0;if(a.cat==="doubt")v-=+a.val||0;});return v;}
// Dec 22 2026: a Holding's own Doubt costs little while the seat's Faith income still covers it (Public Order above 0 and not falling with it built)
function aiDoubtCovered(p,n){const b=p.board,d=aiHoldPO(n);if(d>=0||(+b.po||0)<=0)return false;const m=boardMetrics(b);return (+m.faith||0)-(+m.doubt||0)+poModTotal(b)+d>=0;}
function aiHoldValue(n){return aiHoldNet(n)+aiHoldPO(n)*(+RC.AI_PO_GOLD||0);}
// a Build candidate's gold a turn ({net, val}) and the monuments priority of a Monument off the culture's list (59t_ai_board_worth.js: from the board)
function aiBuildEcon(p,n){return {net:aiHoldNet(n),val:aiHoldValue(n)};}
function aiMonOff(p,n){return 0;}
// Public Order band the plan must stay above (AI_FAITH_AVOID), given what the plan needs
function aiFaithFloor(p,needs){let k=-Infinity;(RC.AI_FAITH_AVOID||[]).forEach(([band,when])=>{if(when==="always"||when==="economy"||needs[when])k=Math.max(k,band);});return k;}
function aiBuildPick(p,econ){const L=buildOpts(p).filter(o=>o.v.startsWith("b:")&&!o.dis).map(o=>o.v.slice(2));if(!L.length)return null;
  const pr=aiProfile(p),mon=aiNextMonument(p),doms=pr?pr.domains:[];
  if(!econ&&mon&&L.includes(mon))return {sub:"b:"+mon,why:"Monument "+mon};
  const sc=n=>aiBuildEcon(p,n).val+(doms.includes(holdDom(n))?(econ?0:500):0);
  const n=L.slice().sort((a,b)=>sc(b)-sc(a))[0];return {sub:"b:"+n,why:(econ?"income: ":"Holding: ")+n+" (net "+aiHoldNet(n)+"/turn)"};}
function aiImprovePick(p){const L=improveOpts(p).filter(o=>o.v!=="hand");if(!L.length)return null;
  const walls=Object.keys(mapState().camps||{}).length?L.find(o=>/Walls/i.test(o.v)):null;
  const o=walls||L.find(x=>x.v.startsWith("i:"))||L[0];return {sub:o.v,why:(walls?"Bandits: ":"Infrastructure: ")+o.v.slice(2)};}

// ---- treaties: only between two AI seats, and only when the target would accept ----
function aiTreatyType(p,q){const x=effPair(p.id,q.id),pp=aiProfile(p)||{};
  if(x.sacredWar)return null;   // Sacred War: no Treaty between them, Peace included
  if(x.war)return aiWarGoing(p,q)?null:"Peace Treaty";   // a war still going its way isn't given up at the first Diplomacy Phase
  const trOK=!x.trade&&!tradeNo(p,q);
  if(trOK&&aiTend(p).trade>=0.5)return "Trade Agreement";   // a high-Craft seat wants trade first
  if(pp.prowess_coded&&(aiProfile(q)||{}).prowess_coded&&!alliedP(p,q)){
    if(allianceOK("Military")&&!allyWhyNot(p,q,"Military"))return "Military Alliance";}   // Dec 24 2026: needs their Trade Agreement first, so that is what it offers next
  if(trOK)return "Trade Agreement";   // Trade Agreement: both need Can Trade (and, with TRADE_BORDER, a Border or a shared Trade Partner)
  if(!alliedP(p,q)&&allianceOK("Defensive")&&!allyWhyNot(p,q,"Defensive"))return "Defensive Alliance";
  return null;}
// a war worth keeping: clearly the stronger side (Retinues), the Treasury holds, and Public Order isn't sliding into the bands that hurt
// p's best Army against q's best Army (or, with none, q's largest Garrison): p's chance to win (aiWinChance); 0 with no Army
function aiWarEdge(p,q){const mine=(p.board.armies||[]).filter(a=>(+a.count||0)>0).sort((x,y)=>(+y.count||0)-(+x.count||0))[0];if(!mine)return 0;
  const theirs=(q.board.armies||[]).filter(a=>(+a.count||0)>0).concat(garrisonsOf(q)).sort((x,y)=>(+y.count||0)-(+x.count||0))[0];
  return theirs?aiWinChance(mine,theirs):1;}
// ---- Demand Tribute between AI seats (the action's text: negotiate terms; agree -> an Alliance, the target
// picking among the offered terms; refuse -> Declare War at once). The demander asks AI_TRIBUTE_SHARE of the target's Treasury
// ... the target gives in when clearly outmatched or friendly (58_ai_temper.js: by its best force)
const AI_TRIBUTE_SHARE=0.25;
function aiTributeAsk(o,q){return Math.floor(Math.max(0,+q.board.treasury||0)*AI_TRIBUTE_SHARE/100)*100;}
function aiTributeYield(q,o){return aiMil(o)>=1.5*Math.max(1,aiMil(q))||aiRel(q,o)>=3;}
function aiTributeResolve(c){const o=c.o,q=c.q,g=aiTributeAsk(o,q);
  if(aiTributeYield(q,o)){if(g>0){tGold(q.board,-g,"Tribute to "+o.name);tGold(o.board,g,"Tribute from "+q.name);}
    aiRelAdd(q,o,-1);
    c.log(q.name+" agrees to "+o.name+"'s terms: "+(g?g.toLocaleString()+" gold":"nothing"));aiNote(q,"Paid tribute to "+o.name+(g?" ("+g.toLocaleString()+")":""));return;}
  aiRelAdd(q,o,-3);c.log(q.name+" refuses "+o.name+"'s terms ("+(g?g.toLocaleString()+" gold":"nothing")+"): War");warOn(c,o,q,true);warOnFac(c);}
// ---- Negotiate (Diplomacy Phase) between AI seats: gold for a Treaty. aiNegPrice = what q wants from p for it;
// aiNegOffer = what p will pay (null: not worth buying); aiNegAccept = q's answer to {treaty, gold, payer}
function aiNegPrice(q,p,t){const e=aiWarEdge(q,p);
  if(t==="Peace Treaty")return 3000+Math.round(10000*Math.max(0,e-0.5)/100)*100;          // the side winning the war wants more
  return 1000;}
function aiNegOffer(p,q,t){const g=+p.board.treasury||0,x=effPair(p.id,q.id),need=t==="Peace Treaty"?(x.war&&!aiWarGoing(p,q)?0.4:0)
    :t==="Trade Agreement"?(!aiCashOutlook(p).ok?0.1:0):0;
  if(!need)return null;const price=aiNegPrice(q,p,t);return price<=g*need?price:null;}
function aiNegAccept(q,p,terms){const t=terms.treaty,b=aiTreatyAccept(q,p,t);if(b.ok)return b;
  if(/hostile|distrusts|already in an Alliance|needs Can Trade|needs a Border|keeps to itself/.test(b.why||""))return b;
  const pr=aiNegPrice(q,p,t);return (+terms.gold||0)>=pr?{ok:true,why:"paid "+(+terms.gold).toLocaleString()+" for it"}:{ok:false,why:"wants "+pr.toLocaleString()+" for a "+t};}
function aiWarGoing(p,q){return aiMil(p)>=aiMil(q)*(1.3-0.3*aiTend(p).Prowess)&&aiCashOutlook(p).ok&&(+p.board.po||0)>-4&&aiBanditThreat(p)<0.6;}
// would AI q accept `type` from p? Reasons: desire for war, income from trade, like-minded cultures, memory
function aiTreatyAccept(q,p,type){const dq=aiDoms(q),rel=aiRel(q,p),like=aiLike(q,p),wantsWar=(aiProfile(q)||{}).prowess_coded&&aiMil(q)>aiMil(p);
  if(rel<=-3)return {ok:false,why:"remembers "+p.name+" as hostile ("+rel+")"};
  if(type==="Peace Treaty")return wantsWar?{ok:false,why:"winning the war"}:{ok:true,why:aiCashOutlook(q).ok?"war isn't paying":"economy"};
  if(type==="Trade Agreement"){const no=tradeNo(p,q);if(no)return {ok:false,why:no};if(dq.some(d=>d==="Industry"||d==="Piety"))return {ok:true,why:"Trade Income"};
    if(!aiCashOutlook(q).ok)return {ok:true,why:"needs income"};if(dq.includes("Cunning"))return edictTotal(p)>edictTotal(q)?{ok:false,why:p.name+" is ahead"}:{ok:true,why:"useful for now"};
    return {ok:true,why:like?"like-minded":"Trade Income and Influence"};}   // trade pays both sides (gold, Influence per Trade Partner)
  if(type==="Military Alliance"||type==="Defensive Alliance"){if(!allyPlan(p,q,type))return {ok:false,why:"already in an Alliance"};
    if(like||rel>=3)return {ok:true,why:like?"like-minded":"trusted ("+rel+")"};
    if(dq.includes("Cunning")&&aiMil(p)>aiMil(q))return {ok:true,why:"side with the stronger"};return {ok:false,why:"no reason to ally"};}
  return {ok:false,why:"unknown treaty"};}
function aiApplyTreaty(p,q,type){const x=pairOf(p.id,q.id),d=diplo();
  if(type==="Peace Treaty"){x.war=false;x.sacredWar=false;x.truce=TRUCE_LEN;peaceEndSieges(p,q);}
  else if(type==="Trade Agreement")x.trade=true;
  else allyJoin(p,q,type);
  aiRelAdd(p,q,2);aiRelAdd(q,p,2);}

// ---- Armies: outfit with the best Retinue and gear unlocked (AI_MUSTER); offensive = 2H, defensive = 1H + Shield ----
function aiOffensive(p){return !!(aiProfile(p)||{}).prowess_coded||D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war);}
// Import Supply (Nov 23 2026): an imported Retinue or gear piece costs Supply +Y on each Army that uses it, unless also unlocked at home
function aiImportY(rules,toks){if(toks.some(t=>rules.home.has(t)))return 0;return rules.imp.reduce((y,x)=>toks.includes(x.tok)&&x.y>y?x.y:y,0);}
// Nov 25 2026: use the best of what the seat's Holdings unlock. Every unlocked Retinue x weapon (a 1H weapon with the best unlocked
// Shield, a 2H weapon without one) is scored by its chance against this Era's Bandit Army at full strength (aiWinChance) and the best
// one is taken; the culture's troop preference (aiTroopRank) only breaks ties. Armour: the best Save unlocked. Was: preferred
// Retinue first (a "Warriors, Levies" culture kept Levies with Oathsworn Knights unlocked) and 1H-only unless Prowess / at war.
// the short gear list (RENOWN_TIER_GEAR=1): the best weapon, Shield and Ranged Weapon the seat may Equip, by the combat lab's win rates (TIER_GEAR_WORTH)
const NG=!!(DATA.rulesConst||{}).TIER_GEAR;
function ngBest(u){const st=unlockedShieldTiers(u),T=(DATA.rulesConst||{}).TIER_GEAR_WORTH||{},rg=u.set.has("dual-equip");let b={weapon:"Farm Tools",shield:"None",ranged:"None",v:0};
  for(const k in T){const [w,s,r]=k.split("|");if(!(T[k]>b.v))continue;
    if(w!=="Farm Tools"&&!u.anyTier.has(w)&&!(EQ.weapons[w]&&u.wTiers.has(EQ.weapons[w].tier)&&!/^(Cavalry Spear|Lance)$/.test(w)))continue;if(s&&!(u.shields&&EQ.shields[s]&&st.has(EQ.shields[s].tier)))continue;
    if(r&&(!u.rangedUnl.has(r)||(w!=="Farm Tools"&&!rg)))continue;b={weapon:w,shield:s||"None",ranged:r||"None",v:+T[k]};}
  return b;}
const NG_C={};
function ngU(p){const k=withBoard(p.board,()=>Object.keys(PC).filter(n=>PC[n]>0).sort().join(","));let c=NG_C[p.id];
  if(!c||c.k!==k)c=NG_C[p.id]={k,u:withBoard(p.board,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned))};return c.u;}
// what Holding n would add to the seat's gear: a better weapon set, armour or Retinue ("" = nothing)
function ngGain(p,n){const src=ARMYSRC[n],u=ngU(p),out=[],L=[].concat(src.innate||[],src.mastery||[]).map(String),of=x=>L.filter(t=>t.startsWith(x)).map(t=>t.slice(x.length));
  const v=Object.assign({},u,{anyTier:new Set([...u.anyTier,...of("anytier:")]),wTiers:new Set([...u.wTiers,...of("tier:")]),rangedUnl:new Set([...u.rangedUnl,...of("ranged:")]),shields:u.shields||L.includes("tier:Shields"),
    shieldByTier:u.shieldByTier||of("shield:").length>0,shieldTiers:new Set([...u.shieldTiers,...of("shield:")]),set:new Set([...u.set,...L])}),a=ngBest(u),b=ngBest(v);
  if(b.v>a.v)out.push([b.ranged,b.weapon,b.shield].filter(x=>x!=="None"&&x!=="Farm Tools").join(" + "));
  const sv=S=>Math.min(...[...S].map(k=>+(EQ.armors[k]||{}).save||99)),mine=sv(u.armors);
  of("armor:").forEach(t=>Object.keys(EQ.armors).forEach(k=>{if(EQ.armors[k].tier===t&&+EQ.armors[k].save<mine)out.push(k);}));
  const rc=x=>+((EQ.retinues[x]||{}).cost)||0,top=Math.max(...[...u.retinues].map(rc));of("retinue:").forEach(r=>{if(rc(r)>top)out.push(r);});return out.join(", ");}
const AI_KIT_C={};
function aiKit(p){const key=[tTurn(),currentEra(),withBoard(p.board,()=>Object.keys(PC).sort().join(",")),Math.round(yearBase(p.board)||0)].join("|"),c=AI_KIT_C[p.id];
  if(c&&c.key===key)return sgAiKit(p,Object.assign({},c.v));
  const v=withBoard(p.board,()=>{const have=new Set(Object.keys(PC)),u=armyUnlocks(computeEarned(have).earned),T=EQ.tiers||[],ti=t=>t==null?-1:T.indexOf(t);
  // the bot takes an imported piece only while its per-turn net (yearBase) covers that piece's import Supply
  const IR=importRules(),net=IR.imp.length?(yearBase(p.board)||0):0,impOK=toks=>{const y=aiImportY(IR,toks);return !(y>0)||y<=net;};
  const rets=Object.keys(EQ.retinues).filter(n=>u.retinues.has(n)&&impOK(["retinue:"+n]));if(!rets.length)rets.push("Levy");
  const wOK=n=>{const it=EQ.weapons[n];return !EQ.prof2hOf[n]&&(tierOK(it.tier,u.wTiers)||u.anyTier.has(n))&&reqMet(it,u)&&weaponUnlockMet(n,u)&&lanceOnlyOK(n,u,true)&&impOK(["tier:"+it.tier,"anytier:"+n]);},is2H=n=>(EQ.weapons[n].tags||[]).includes("2H");
  const ng=NG?ngBest(u):null,W=ng?[ng.weapon]:Object.keys(EQ.weapons).filter(wOK);if(!W.length)W.push("Farm Tools");
  const armor=Object.keys(EQ.armors).filter(n=>n==="Cloth"||(u.armors.has(n)&&impOK(["armor:"+EQ.armors[n].tier]))).sort((a,b)=>((+EQ.armors[a].save||99)-(+EQ.armors[b].save||99))||((EQ.tiers||[]).indexOf(EQ.armors[b].tier)-(EQ.tiers||[]).indexOf(EQ.armors[a].tier)))[0]||"Cloth";   // ties: the higher Tier (Articulated Plate over Full Plate, Dec 18 2026)
  const st=unlockedShieldTiers(u),bestSh=ng?ng.shield:(Object.keys(EQ.shields).filter(k=>k!=="null"&&u.shields&&tierOK(EQ.shields[k].tier,st)&&impOK(["shield:"+EQ.shields[k].tier]))
    .sort((a,b)=>(+EQ.shields[b].save_bonus||0)-(+EQ.shields[a].save_bonus||0)||ti(EQ.shields[b].tier)-ti(EQ.shields[a].tier))[0]||"None");
  const ref=aiBanditRef(),full=+EQ.army_max||25;let best=null;
  rets.forEach(r=>W.forEach(w=>{const sh=is2H(w)?"None":bestSh,k={retinue:r,weapon:w,armor,shield:sh,ranged:ng?ng.ranged:"None",count:full},sc=aiWinChance(k,ref);
    const better=!best||sc>best.sc+1e-6||(Math.abs(sc-best.sc)<=1e-6&&(aiTroopRank(p,r)<aiTroopRank(p,best.k.retinue)||(aiTroopRank(p,r)===aiTroopRank(p,best.k.retinue)&&(+EQ.retinues[r].cost||0)>(+EQ.retinues[best.k.retinue].cost||0))));
    if(better)best={k,sc};}));
  const k=best.k;return {retinue:k.retinue,weapon:k.weapon,armor,shield:k.shield,ranged:k.ranged,off:is2H(k.weapon)};});
  AI_KIT_C[p.id]={key,v};return sgAiKit(p,Object.assign({},v));}
// strength of Retinue n in the seat's kit: its chance against this Era's Bandit Army at full strength
function aiRetStrength(p,n){const k=aiKit(p);return aiWinChance({retinue:n,weapon:k.weapon,armor:k.armor,shield:k.shield,count:+EQ.army_max||25},aiBanditRef());}
// a newly raised Army (not yet outfitted) takes the kit; its Endurance starts at the new Retinue's
function aiGearRank(kind,n){const T=EQ.tiers||[],ti=t=>t==null?-1:T.indexOf(t);
  if(kind==="weapon"){const w=EQ.weapons[n]||{};return ti(w.tier)*100-(+w.ap||0);}
  if(kind==="armor"){const a=EQ.armors[n]||{};return (100-(+a.save||99))*100+ti(a.tier);}   // ties: the higher Tier
  const sh=EQ.shields[n==="None"?"null":n]||{};return n==="None"?-1:(+sh.save_bonus||0)*100+ti(sh.tier);}
// a newly raised Army takes the full kit (its Retinue, Endurance and upkeep included); an existing Army is re-equipped whenever
// better gear of its kind is unlocked — weapon, armour and Shield only, never its Retinue type, and never mid-Battle
// Dec 24 2026 (designer): with an Equip step (EQUIP_PHASE) only in the Empire Phase; an Army raised later has the kit all of them share
function aiOutfit(p){if(equipOn()&&!setupOn()&&tPhase()!=="empire"&&p.board.eqKit)return 0;let n=0,PV=null;const B=battle(),inBattle=a=>!!B.id&&["A","B"].some(X=>B[X]&&String(B[X].pid)===String(p.id)&&String(B[X].aid)===String(a.id));
  // Dec 23 2026 (designer): one Retinue type for all its Armies and Garrisons, changed for all at once, not during its Battle
  const one=oneRet(p.board);if(one&&!["A","B"].some(X=>B.id&&B[X]&&String(B[X].pid)===String(p.id))){const r=aiKit(p).retinue;
    if(r&&EQ.retinues[r]&&(r!==one||(p.board.armies||[]).some(a=>a.retinue!==r))){setOneRet(p.board,r);n++;if(r!==one)aiNote(p,"Retinue type: "+one+" → "+r);}}
  (p.board.armies||[]).forEach(a=>{if(inBattle(a))return;const k=aiKit(p);if(one)k.retinue=oneRet(p.board);else if(!a.aiKit&&PT(p).aiRaiseRet&&EQ.retinues[PT(p).aiRaiseRet])k.retinue=PT(p).aiRaiseRet;const rt=EQ.retinues[k.retinue]||{};
    if(!a.aiKit){Object.assign(a,{retinue:k.retinue,weapon:k.weapon,armor:k.armor,shield:k.shield,ranged:k.ranged,aiKit:k.off?"offensive":"defensive"});
      if(!(+a.count>0)||a.endurance==null||(+a.endurance||0)<(+rt.endurance||0))a.endurance=+rt.endurance||a.endurance;a.upkeep=+rt.cost||a.upkeep;n++;retinueSwapCharge(p.board,a);
      aiNote(p,(a.label||("Army "+a.id))+" outfitted ("+a.aiKit+"): "+[k.retinue,k.weapon,k.armor,k.shield!=="None"?k.shield:""].filter(Boolean).join(", "));return;}
    const up=[];
    // Mustering (Nov 27 2026): an Army in your Reach may change equipment (not in a Battle); a dearer Retinue type pays the
    // Muster-cost difference. Outside the Province only an active Muster Timer allows a Retinue change (Muster's text)
    const inProv=(()=>{if(!mapState().grid)return true;const h=armyHex(p,a);return !h||(PV||(PV=provinceOf(p))).has(h);})(),mustering=!!(a.muster&&a.muster.n>0);
    // while it has an active Muster Timer an Army may change its Retinue type, paying the difference (Muster's text): to the
    // Retinue this seat prefers (troops) or a stronger one, when the Treasury can pay it and stay above 0
    // Nov 26 2026 (Matt): an Army upgrades its Retinue automatically whenever the seat can afford it: it pays the Muster-cost
    // difference now and the higher Supply from then on, and the Treasury must stay above 0 through next Winter. Nov 27 2026: the
    // rules now give every player this, within their Province (or with an active Muster Timer)
    if((inProv||mustering)&&k.retinue!==a.retinue&&EQ.retinues[k.retinue]&&aiRetStrength(p,k.retinue)>aiRetStrength(p,a.retinue)){
      const paid=+a.paidSupply||musterSupply(p.board,{retinue:a.retinue}),diff=eraArmyCost()!=null?0:Math.max(0,musterSupply(p.board,{retinue:k.retinue})-paid);   // Dec 20 2026: changing Retinue type is free
      const nrt=EQ.retinues[k.retinue]||{},more=eraArmyCost()!=null?0:Math.max(0,(+nrt.cost||0)-(+((EQ.retinues[a.retinue]||{}).cost)||0));   // Dec 20 2026: Era Army cost, no difference
      if(diff<=(+p.board.treasury||0)&&aiCashOutlook(p,more,diff).low>=0){const was=a.retinue;a.retinue=k.retinue;a.upkeep=+nrt.cost||a.upkeep;
        if(diff)tGold(p.board,-diff,"Retinue upgrade: "+(a.label||("Army "+a.id))+" → "+k.retinue+" (difference)");a.paidSupply=paid+diff;
        up.push(was+" → "+k.retinue+(diff?" (pays "+diff.toLocaleString()+")":""));}}
    if(NG){const G=["weapon","armor","shield","ranged"].filter(x=>(a[x]||"None")!==k[x]);if(G.length){G.forEach(x=>{a[x]=k[x];});a.weapon2h="None";a.ranged2="None";up.push(G.map(x=>k[x]).filter(x=>x!=="None").join(", ")||"no Shield");}
      if(up.length){n++;aiNote(p,(a.label||("Army "+a.id))+" re-equipped: "+up.join(", "));}return;}   // equipment is chosen at the start of each Battle: the best it may Equip, wherever it is
    if(!inProv){if(up.length){n++;aiNote(p,(a.label||("Army "+a.id))+" re-equipped: "+up.join(", "));}return;}   // weapon / armour / Shield: only within the Province
    if(aiGearRank("weapon",k.weapon)>aiGearRank("weapon",a.weapon)){a.weapon=k.weapon;up.push(k.weapon);}
    if(aiGearRank("armor",k.armor)>aiGearRank("armor",a.armor)){a.armor=k.armor;up.push(k.armor);}
    if(k.shield!==a.shield&&(k.shield==="None"?(EQ.weapons[a.weapon]||{}).tags&&EQ.weapons[a.weapon].tags.includes("2H"):aiGearRank("shield",k.shield)>aiGearRank("shield",a.shield))){a.shield=k.shield;up.push(k.shield==="None"?"no Shield (2H)":k.shield);}
    if(up.length){n++;aiNote(p,(a.label||("Army "+a.id))+" re-equipped: "+up.join(", "));}});
  // Dec 23 2026 (designer): Garrisons use the Retinue types and equipment Armies use
  if((DATA.rulesConst||{}).GARRISON_GROWS&&hasGarrisons(p.board)&&!["A","B"].some(X=>B.id&&B[X]&&String(B[X].pid)===String(p.id)&&String(B[X].aid||"").startsWith("g:"))){
    const k=aiKit(p),g=garrisonGear(p.board),G=(one?[]:["retinue"]).concat(["weapon","armor","shield","ranged"]).filter(x=>(g[x]||"None")!==(k[x]||"None"));
    if(G.length){G.forEach(x=>{g[x]=k[x]||"None";});garrisonsOf(p);n++;aiNote(p,"Garrisons equipped: "+[k.retinue,k.weapon,k.ranged,k.armor,k.shield].filter(x=>x&&x!=="None").join(", "));}}
  return n;}
// ---- Armies: Move like a Bandit Army (Battle > Lay Siege > March), toward Bandits and players at war ----
function aiMoveTargets(p){const M=mapState(),own=terrOwners(),T=Object.keys(M.camps||{}).filter(k=>!M.camps[k].out).map(k=>({k,n:+M.camps[k].n||0,mine:!!(own[k]&&own[k].has(String(p.id))),why:(banArmyAt(M.camps[k].n)?"Bandit Army":"Bandit Camp")+" ("+(+M.camps[k].n||0)+") @ "+k}));
  // Dec 21 2026: no Settlement it can't Lay Siege to (siegeBlocked: a Hamlet, or one already under a Siege, Capture or Sack Timer).
  // batch_dec21e: 59% of "no Army can reach a target" at war were Armies beside their own Siege (the Vassalize agenda keeps only the
  // enemy capital), the rest mostly beside a Hamlet or a Settlement already taken
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k],q=cellPlayer(c);if(q&&c.type!=="Army"){const cs=cellSett(k);if(cs.s&&siegeBlocked(q.id,cs.s.id,p))return;if(cs.s){const t=siegeJoinable(p,q.id,cs.s.id);if(t&&!aiJoinWant(t))return;}}
    if(q&&!sameP(q,p)&&effPair(p.id,q.id).war)T.push({k,why:q.name+(c.type==="Army"?"'s Army":"'s Settlement"),army:c.type==="Army"?{pid:String(q.id),aid:String(c.aid)}:null});});return T;}
function aiMovable(p){return (p.board.armies||[]).filter(a=>!(blockTried(a)&&armyBlocked(p,a))&&(+a.endurance||0)>0&&!(a.muster&&a.muster.n>0)&&!armyHeld(p,a)&&armyHex(p,a)&&(+a.count||0)>0);}
// an Army hunts only at full strength (Muster to EQ.army_max first) and only engages what it outnumbers
const aiFull=a=>(+a.count||0)>=(+EQ.army_max||25);
// fit to Lay Siege or march on a war target: full, a Prowess culture's 15+, or (Dec 21 2026, designer: at war, Armies should fight)
// huntMin+ Retinues that should beat every war enemy's biggest live Army and the Garrison of the Settlement it would besiege
// (aiWinChance AI_WAR_FIT.win+). batch_dec20d: "no Army can reach a target" 1,234 times in wars, mostly an Army beside its target
// short of 25 (15) after a Bandit fight on the way, with no Muster in the field. Knob: AI_WAR_FIT (env as JSON; {"on":0} = off).
const AI_WAR_FIT=Object.assign({on:1,win:0.5},globalThis.AI_WAR_FIT_OVERRIDE||{});
// SIEGE_BOTH (Dec 25 2026): the chance that Army a beats every defender inside q's Settlement, one Battle after the other. Each Battle won
// is taken to cost it 0.3 Retinues per Retinue it faced (batch pln4: 22 against 25 leaves 16, 24 against 12 leaves 19)
const AI_SIEGE_BOTH={loss:0.3,win:0.4};
function aiSiegeWin(p,a,q,st,t){const L=siegeDefenders(q,st,t);let w=1,n=+a.count||0;for(const B of RC.SIEGE_BOTH?L:L.slice(0,1)){const o=sideArmy(B).a;if(!o)continue;
  w*=aiWithSelf(p,()=>aiWinChance(n===(+a.count||0)?a:Object.assign({},a,{count:n}),o));n=Math.max(1,Math.round(n-AI_SIEGE_BOTH.loss*(+o.count||0)));}return w;}
// Joining a Siege (Dec 31 2026, designer: any number of own and allied Armies): an AI seat adds an Army while the Siege may still fail: the
// Armies in it win it with less than need (siegeLoseP), fewer than max are in it, and this one has win+ of its own. Knob: AI_SIEGE_JOIN (env as JSON)
const AI_SIEGE_JOIN=Object.assign({on:1,need:0.85,win:0.25,max:4},globalThis.AI_SIEGE_JOIN_OVERRIDE||{});
function aiJoinWant(t){return !!+AI_SIEGE_JOIN.on&&siegeForces(t).length<AI_SIEGE_JOIN.max&&siegeLoseP(t)<AI_SIEGE_JOIN.need;}
function aiJoinFit(p,a,t){const q=pById(t.tp),st=q&&settById(q,t.sid);return !!st&&(+a.count||0)>=aiSpine(p).huntMin&&aiJoinWant(t)&&aiSiegeWin(p,a,q,st,t)>=AI_SIEGE_JOIN.win;}
function aiWarFit(p,a,t){if(t&&t.tp!=null){const j=siegeJoinable(p,t.tp,t.sid);if(j)return aiJoinFit(p,a,j);}
  if(RC.SIEGE_BOTH&&t&&t.tp!=null){const q=pById(t.tp),st=q&&settById(q,t.sid);if(st&&siegeDefenders(q,st).length>1&&aiSiegeWin(p,a,q,st)<AI_SIEGE_BOTH.win)return false;}   // no Siege it would likely lose to the two of them
  if(aiFull(a)||((aiProfile(p)||{}).prowess_coded&&(+a.count||0)>=15))return true;
  if(!AI_WAR_FIT.on||(+a.count||0)<aiSpine(p).huntMin)return false;
  const foes=D.players.filter(q=>!sameP(q,p)&&effPair(p.id,q.id).war);if(!foes.length)return false;
  const O=foes.map(q=>(q.board.armies||[]).filter(x=>(+x.count||0)>0).sort((x,y)=>(+y.count||0)-(+x.count||0))[0]).filter(Boolean);
  if(t&&t.tp!=null){const q=pById(t.tp),g=q&&garrisonOf(q,t.sid);if(g&&(+g.count||0)>0)O.push(g);}
  return O.every(o=>aiWinChance(a,o)>=AI_WAR_FIT.win);}
// ---- opening spine (AI_SPINE): the rules a strong opening follows, each a knob so it can be loosened ----
//   engage     (unused since Nov 24: winHunt) fight value an Army needed before it attacked
//   winHunt    chance to win (aiWinChance) an Army needs before it attacks; winDefend the same to fight a threat to home
//   cashMargin gold kept back beyond next Winter's projected bill (seasonal economy): Bandit Extorts and new Upkeep the
//              projection doesn't see would otherwise put the Treasury below 0 at the bill
//   huntMin    Retinues an Army needs before it hunts (it need not be full)
//   faithPO    while Bandit camps are out and Public Order is at or below this, Faith Holdings serve the faith priority fully
//   expandGold (unused since Nov 24 2026: Settle / Expand need no Rising Industry)
//   matchDoubt a rival's "lower Domain value gains Doubt" effect this strong a turn is matched with Domain Points (a Season-only one counts a quarter)
//   defend     a Bandit Army this many hexes from one of the seat's Settlements is met before any hunt (0 = off)
//   pillageEngage  fight value an Army needs to Battle a Bandit Army Pillaging one of the seat's Settlements
//   retire     1 = raise Armies of a better Retinue as it unlocks and disband the weakest once the new one is full
//   gearWin    (Nov 25 2026) chance a full Army in the seat's best kit should have against this Era's Bandit Army: below it the gear
//              climb (aiGearNeed) switches on. Was measured against winHunt (0.2), so the climb almost never switched on
//   huntFull   1 = an Army hunts Bandits only at full strength, except camps half its size or smaller (clean-up)
const AI_SPINE_DEF={engage:1.3,winHunt:0.2,winDefend:0.35,cashMargin:2000,huntMin:10,faithPO:0,expandGold:4000,matchDoubt:2,defend:4,pillageEngage:0.6,retire:1,gearWin:0.6,huntFull:1};
function aiSpine(p){return Object.assign({},AI_SPINE_DEF,RC.AI_SPINE||{},globalThis.AI_SPINE_OVERRIDE||{},aiSeatKnobs(p,"spine"));}
// fight value of Army a against Army b: Lanchester square law on expected casualties per Skirmish. Each side's rate is its
// front line (10 at most) × chance to Strike (to-Strike after the target's Shielded, less Hook) × chance the target's Save
// fails (armour after AP and Shield bonus), scaled by its whole size. Above 1 = a favours itself.
// the weapon profile actually swung: a "2H…" name (a Bandit loadout's 2HBastard) is its weapon's 2H profile, as is a weapon with b2h set
function aiKitOf(a){const n0=a.weapon||"Farm Tools",base=EQ.prof2hOf[n0]||n0,two=!!EQ.prof2hOf[n0]||(!!a.b2h&&!!prof2h(base));
  return {ret:a.retinue||"Levy",w:base,wo:((SG||NG)&&n0==="Farm Tools"&&a.ranged&&a.ranged!=="None"&&EQ.ranged[a.ranged])||(two?prof2h(base):EQ.weapons[base])||{},ar:a.armor||"Cloth",sh:a.shield&&a.shield!=="None"&&!two?a.shield:"null",n:+a.count||0,fl:aiProofOf(a)};}
// Proof X (Dec 23 2026): the Save floor an Army's Holdings give it (0 = none); versions without PROOF read Articulated off the armor
function aiProofOf(a){const RC=DATA.rulesConst||{};if(!RC.PROOF)return 0;const t=aiWinSide(a).tok;return t.has(RC.ARTICULATED)?+RC.ARTICULATED_SAVE:t.has(RC.GUSSETED)?(BT.faces||10):0;}
function aiHitRate(x,y){const r=EQ.retinues[x.ret]||{},w=x.wo||EQ.weapons[x.w]||{},ys=EQ.shields[y.sh]||{},F=BT.faces||10;
  const tag=(L,re)=>{for(const t of L||[]){const m=String(t).match(re);if(m)return m[1]!=null?+m[1]:1;}return 0;};
  const shielded=(ys.tags||[]).includes("Shielded")?+BT.shielded||1:tag(ys.tags,/^Shielded (\d+)$/),hook=(ys.tags||[]).includes("Immune Hook")?0:tag(w.tags,/^Hook (\d+)$/);
  const toHit=Math.min(F,(+r.to_hit||6)+Math.max(0,shielded-hook));
  const yA=EQ.armors[y.ar]||{},RCx=DATA.rulesConst||{},need0=(+yA.save||F)-(+w.ap||0)-(+ys.save_bonus||0),need=y.fl&&!(w.tags||[]).includes(RCx.NEGATE_GUSSETED)?Math.min(need0,y.fl):RCx.ARTICULATED&&(yA.tags||[]).includes(RCx.ARTICULATED)?Math.min(need0,+RCx.ARTICULATED_SAVE||8):need0;   // Articulated: Save floor           // AP is negative: it raises what the Save needs
  return Math.max(0,Math.min(1,(F+1-toHit)/F))*(1-Math.max(0,Math.min(1,(F+1-need)/F)));}
function aiFightValue(a,b){const x=aiKitOf(a),y=aiKitOf(b),fx=Math.min(x.n,10),fy=Math.min(y.n,10);
  return (aiHitRate(x,y)*fx*x.n+1e-9)/(aiHitRate(y,x)*fy*y.n+1e-9);}
// would Army a take on side B (a Bandit camp {kind:"bandit",camp} or a player's Army {pid,aid})?
// chance Army a wins against Army b: a logistic fit on 985 simulated player-vs-Bandit Battles (Nov 24 2026, 81% of outcomes
// called right) — the fight value above, the size ratio, and the ratio of each side's chance to pass a Break check
// (its Retinue's Morale, worsened by Fatigue tokens). Size and Morale decide far more than gear.
function aiWinChance(a,b){const F=BT.faces||10,x=aiKitOf(a),y=aiKitOf(b),mp=q=>{const r=EQ.retinues[q.retinue||"Levy"]||{},m=(+r.shaking||6)+(+q.fatigue||0)*(+(DATA.rulesConst||{}).FATIGUE_MORALE||1);
    return Math.max(0.05,Math.min(1,(F+1-m)/F));};
  const z=-0.11+0.58*Math.log(Math.max(1e-3,aiFightValue(a,b)))+5.48*Math.log(Math.max(0.05,x.n/Math.max(1,y.n)))+4.25*Math.log(mp(a)/mp(b));
  return 1/(1+Math.exp(-z));}
// a hunt: aiBeats, and (AI_SPINE.huntFull) only at full strength unless the camp is half the Army's size or smaller
function aiHuntOk(a,B){if(!aiBeats(a,B))return false;const p=aiArmyOwner(a);if(!p||!+aiSpine(p).huntFull||aiFull(a))return true;
  const o=B&&sideArmy(B).a;return !o||(+o.count||0)*2<=(+a.count||0);}
function aiBeats(a,B){const o=B&&sideArmy(B).a,p=aiArmyOwner(a);if(!o||!(+o.count>0))return !!o;return (+a.count||0)>=aiSpine(p).huntMin&&aiWinChance(a,o)>=aiSpine(p).winHunt;}
// gold cost of an action, read from its Cost text ("4000 gold")
// a once-per-phase "you may instead perform …" (Master Conspirator) this seat already used this turn
function aiInstUsed(p,E,a){const f=pfInsteadSrc(E,a),k=aiPicked(p);return !!(f&&f.once&&(instSpent(p,f,E)||(k.inst[f.src]&&!(f.every&&k.inst[f.src]===envRoot(E)))));}
// what this seat already chose this turn: once-per-phase "instead" sources, Settlements it raises an Army in
function aiPicked(p){const x=PT(p).aiPick;return x&&x.t===tTurn()?x:{inst:{},raise:[],wards:0};}
// a Build that takes a Ward (one that rides another Holding takes none)
function aiNeedsWard(p,sub){const n=String(sub||"").startsWith("b:")?String(sub).slice(2):"";if(!n)return false;
  return withBoard(p.board,()=>{const sd=smartSid(n);return !(sd!=null&&!!canPlace(n,sd).rider);});}
// Nov 27 2026: Battle / Lay Siege / March are the old Move's modes; the AI plans one "Move" and records the action its move turned out to be
const AI_MV_ACTS=new Set(["Battle","Lay Siege","March"]);
const aiPfActs=(p,E)=>{const L=pfActs(E).filter(a=>!aiInstUsed(p,E,a));return L.some(a=>AI_MV_ACTS.has(a))?L.filter(a=>!AI_MV_ACTS.has(a)).concat(["Move"]):L;};
function aiMoveAct(msg){msg=String(msg||"");return /Lay Siege/.test(msg)?"Lay Siege":/Battle/.test(msg)?"Battle":"March";}
function aiActCost(act){const m=String(((DATA.actions||{})[act]||{}).cost||"").match(/(\d[\d,]*)\s*gold/i);return m?+m[1].replace(/,/g,""):0;}
// ---- gear climb: this Era's Bandit Army (its loadout at BANDIT_ARMY_THRESHOLD Retinues) against the seat's best full Army ----
function aiBanditRef(){const lo=(banLO()||{})[currentEra()]||{},rn=lo.retinue&&EQ.retinues[lo.retinue]?lo.retinue:BANDIT_DEFAULT_RETINUE;
  return {retinue:rn,weapon:lo.weapon||"",armor:lo.armor||"",shield:lo.shield||"None",count:BAN.armyThreshold||25};}
// 0 = a full Army in the best kit already wins against it at AI_SPINE.winHunt; 1 = far short (gear Holdings and Retinues gain weight)
function aiGearNeed(p){const k=aiKit(p),v=aiWinChance({retinue:k.retinue,weapon:k.weapon,armor:k.armor,shield:k.shield,count:+EQ.army_max||25},aiBanditRef()),e=+aiSpine(p).gearWin||0.6;
  return Math.max(0,Math.min(1,2*(e-v)/e));}
// ---- home defence: Bandit Armies within AI_SPINE.defend hexes of the seat's Settlements, nearest first ----
function aiHomeThreats(p){const M=mapState(),cap=BAN.armyThreshold||25,r=+aiSpine(p).defend||0,out=[];if(!r)return out;
  const S_=mapSetts().filter(x=>String(x.cell.player)===String(p.id));
  Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k];if(!banArmyAt(cp.n))return;
    S_.forEach(x=>{const d=hexDist(hk(x.k),hk(k)),pill=!!(cp.pillage&&String(cp.pillage.tp)===String(p.id)&&String(cp.pillage.sid)===String(x.cell.sid));
      if(d<=r||pill)out.push({k,n:+cp.n,sk:x.k,sid:x.cell.sid,d,pill});});});
  return out.sort((a,b)=>b.pill-a.pill||a.d-b.d||b.n-a.n);}
// a Pillage runs "until it fights a Battle or leaves": a Battle ends it even if lost, so a Pillaging Bandit Army is engaged at the
// lower bar AI_SPINE.pillageEngage
// this Army can do something with a Move: it is beside a Battle target already, or has somewhere to go (Speed 0 in Winter: nowhere)
function aiCanGo(p,a){if(engageTargets(p,a).length)return true;const k=armyHex(p,a),mi=k&&moveRange(p,a,k);return !!(mi&&mi.dest&&Object.keys(mi.dest).length);}
// Armies aiDefend holds at home: inside a Settlement a Bandit Army threatens (no side effects, for the Move offer)
function aiDefKeep(p){const T=aiHomeThreats(p),keep=new Set();if(!T.length)return keep;
  (p.board.armies||[]).forEach(a=>{const x=armyInside(p,a);if(x&&T.some(t=>String(x.s.id)===String(t.sid)))keep.add(a);});return keep;}
const aiDefBeats=(a,t)=>{const B={kind:"bandit",camp:t.k},o=sideArmy(B).a,p=aiArmyOwner(a);if(!t.pill)return aiBeats(a,B);
  return !!o&&(+a.count||0)>=aiSpine(p).huntMin&&aiWinChance(a,o)>=aiSpine(p).winDefend;};
function aiMoveTo(p,a,h){const view=D.view;SEL={pid:String(p.id),aid:String(a.id)};let ok=false;try{ok=moveArmyTo(h);}finally{SEL=null;D.view=view;}return ok;}
// meet the nearest threat: an Army that beats it Battles it (now, or Moves to engage); if none can, the nearest Army not already
// inside goes into the threatened Settlement (it then fights the Siege with the Walls). keep = Armies holding a threatened Settlement
// ---- Army discipline: Bandit Armies attack Armies standing on the map (not Armies inside a Settlement). The Bandit Armies within
// AI_BANDIT_REACH hexes (a Bandit march and a step) that would likely beat Army a (below AI_SPINE.winDefend) are its danger
// A camp within AI_BANDIT_SOON Retinues of the threshold sends its Army out next Empire Phase — before this seat's next Envoys —
// and that Army can March and attack in the same step, so it counts as a full Bandit Army already
const AI_BANDIT_REACH=6,AI_BANDIT_SOON=5;
function aiDangerCamps(p,a){const M=mapState(),cap=BAN.armyThreshold||25,out=[];if(!a||(+a.count||0)<=0)return out;
  Object.keys(M.camps||{}).forEach(ck=>{const cp=M.camps[ck];if(!(+cp.n>=cap-AI_BANDIT_SOON))return;const b=sideArmy({kind:"bandit",camp:ck}).a;if(!b)return;
    const o={retinue:b.retinue,weapon:b.weapon,armor:b.armor,shield:b.shield,count:Math.max(+b.count||0,cap),fatigue:0};
    const w=aiWinChance(a,o);if(w<aiSpine(p).winDefend)out.push({k:ck,w});});return out;}
const aiHexDanger=(D,h)=>D.some(d=>hexDist(hk(h),hk(d.k))<=AI_BANDIT_REACH);
// an Army out on the map in danger: into one of its own Settlements with no Army inside, else as far from the danger as it can
function aiShelter(p,keep){const nm=a=>a.label||("Army "+a.id);
  for(const a of aiMovable(p)){if((keep&&keep.has(a))||armyInside(p,a)||armyBlocked(p,a))continue;const k=armyHex(p,a);if(!k)continue;
    const Dg=aiDangerCamps(p,a);if(!aiHexDanger(Dg,k))continue;
    const mi=moveRange(p,a,k);if(!mi||!mi.dest)continue;const D_=Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h]));
    const inn=D_.filter(d=>d.enter&&String(d.enter.pid)===String(p.id)&&!armiesInside(p,settById(p,d.enter.sid)).length).sort((x,y)=>x.cost-y.cost)[0];
    if(inn&&aiMoveTo(p,a,inn.h))return nm(a)+" → "+inn.h+": shelters in "+(inn.enter.name||"its Settlement")+" from a Bandit Army it can't beat";
    const far=D_.filter(d=>!d.engage&&!d.enter).map(d=>({d,m:Math.min(...Dg.map(x=>hexDist(hk(d.h),hk(x.k))))})).sort((x,y)=>y.m-x.m)[0];
    if(far&&far.m>Math.min(...Dg.map(x=>hexDist(hk(k),hk(x.k))))&&aiMoveTo(p,a,far.d.h))return nm(a)+" → "+far.d.h+": pulls back from a Bandit Army it can't beat";}
  return "";}
const aiInDanger=p=>aiMovable(p).some(a=>!armyInside(p,a)&&!armyBlocked(p,a)&&armyHex(p,a)&&aiHexDanger(aiDangerCamps(p,a),armyHex(p,a)));
function aiDefend(p){const T=aiHomeThreats(p),keep=new Set();if(!T.length)return {msg:"",keep};const A0=aiMovable(p),A=A0.filter(a=>!armyBlocked(p,a)),nm=a=>a.label||("Army "+a.id);
  T.forEach(t=>A0.forEach(a=>{const x=armyInside(p,a);if(x&&String(x.s.id)===String(t.sid))keep.add(a);}));
  for(const t of T){const B={kind:"bandit",camp:t.k},o=sideArmy(B).a;
    for(const a of A.filter(a=>aiDefBeats(a,t)).sort((x,y)=>aiFightValue(y,o)-aiFightValue(x,o))){
      const E=engageTargets(p,a).find(e=>e.kind==="battle"&&e.B&&e.B.camp===t.k);
      if(E){bqAdd({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:E.B,seize:E.seize,src:E.src});return {msg:nm(a)+": defend "+t.sk+" — Battle "+E.label,keep};}
      const k=armyHex(p,a),mi=k&&moveRange(p,a,k),d=mi&&mi.dest?Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h])).filter(d=>d.engage&&d.engage.kind==="battle"&&d.engage.B&&d.engage.B.camp===t.k).sort((x,y)=>x.cost-y.cost)[0]:null;
      if(d&&aiMoveTo(p,a,d.h))return {msg:nm(a)+" → "+d.h+": defend "+t.sk+" — Battle Bandit Army ("+t.n+")",keep};
      // Bandits project no Presence, so moveRange marks no Battle hex beside them: end the Move on a free hex adjacent, then Battle
      const adj=!d&&mi&&mi.dest?Object.keys(mi.dest).filter(h=>hexDist(hk(h),hk(t.k))===1&&!mi.dest[h].enter&&!mi.dest[h].engage).sort((x,y)=>mi.dest[x].cost-mi.dest[y].cost)[0]:null;
      if(adj&&aiMoveTo(p,a,adj)){const E2=engageTargets(p,a).find(e=>e.kind==="battle"&&e.B&&e.B.camp===t.k);
        if(E2)bqAdd({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:E2.B,seize:E2.seize,src:E2.src});
        return {msg:nm(a)+" → "+adj+": defend "+t.sk+(E2?" — Battle Bandit Army ("+t.n+")":""),keep};}}
    if(A0.some(a=>keep.has(a))||t.pill)continue;                                           // already held; walls don't stop a Pillage
    for(const a of A.slice().sort((x,y)=>hexDist(hk(armyHex(p,x)),hk(t.sk))-hexDist(hk(armyHex(p,y)),hk(t.sk)))){if(armyInside(p,a))continue;
      const k=armyHex(p,a),mi=k&&moveRange(p,a,k);if(!mi||!mi.dest)continue;const D_=Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h]));
      const inn=D_.find(d=>d.enter&&String(d.enter.pid)===String(p.id)&&String(d.enter.sid)===String(t.sid));
      if(inn&&aiMoveTo(p,a,inn.h)){keep.add(a);return {msg:nm(a)+" → "+inn.h+": holds "+(inn.enter.name||"Settlement")+" against a Bandit Army ("+t.n+")",keep};}
      const d0=hexDist(hk(k),hk(t.sk)),c=D_.filter(d=>!d.engage&&!d.enter).sort((x,y)=>hexDist(hk(x.h),hk(t.sk))-hexDist(hk(y.h),hk(t.sk))||x.cost-y.cost)[0];
      if(c&&hexDist(hk(c.h),hk(t.sk))<d0&&aiMoveTo(p,a,c.h))return {msg:nm(a)+" → "+c.h+": back to defend "+t.sk,keep};}}
  return {msg:"",keep};}
// an AI seat Disbands an Army (Insurrection, retire, thin)
function aiDisband(p,a){const M=mapState();Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type==="Army"&&String(c.player)===String(p.id)&&String(c.aid)===String(a.id))delete M.cells[k];});
  p.board.armies=(p.board.armies||[]).filter(x=>x!==a);D.bqueue=bq().filter(o=>![o.A,o.B].some(s=>s&&String(s.pid)===String(p.id)&&String(s.aid)===String(a.id)));}
// retire: once an Army of a better Retinue is at full strength, the weakest-Retinue Army is disbanded (its Supply pays for the new one);
// at the Era's Army cap, with no Bandit Army at the door and the better Army affordable, the weakest is disbanded first to make room
function aiRetire(p){if(!+aiSpine(p).retire)return 0;const b=p.board,A=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0)),rc=a=>+((EQ.retinues[a.retinue]||{}).cost)||0;
  if(!A.length)return 0;const B=battle(),busy=a=>!!B.id&&["A","B"].some(X=>B[X]&&String(B[X].pid)===String(p.id)&&String(B[X].aid)===String(a.id));
  const weak=A.slice().sort((x,y)=>rc(x)-rc(y))[0];if(!weak||busy(weak))return 0;
  if(A.some(a=>a!==weak&&rc(a)>rc(weak)&&aiFull(a))&&A.length>=2){aiDisband(p,weak);aiNote(p,"Retire "+(weak.label||("Army "+weak.id))+" ("+weak.retinue+"): replaced by a full Army of a better Retinue");return 1;}
  const best=aiKit(p).retinue,capA=withBoard(b,()=>eraCap("armies"));
  if(capA!=null&&(b.armies||[]).length>=capA&&(+((EQ.retinues[best]||{}).cost)||0)>rc(weak)&&!A.some(a=>a.retinue===best)&&!aiHomeThreats(p).length
     &&aiCashOutlook(p,eraArmyCost()!=null?0:(+((EQ.retinues[best]||{}).cost)||0)-rc(weak)).ok){aiDisband(p,weak);aiNote(p,"Retire "+(weak.label||("Army "+weak.id))+" ("+weak.retinue+") to raise "+best+" (Army cap)");return 1;}
  return 0;}
function aiEngageSize(o){if(!o||!o.B)return Infinity;if(o.B.kind==="bandit"){const cp=mapState().camps[o.B.camp];return cp?+cp.n||0:Infinity;}
  const q=pById(o.B.pid),a=q&&(q.board.armies||[]).find(x=>String(x.id)===String(o.B.aid));return a?+a.count||0:Infinity;}
function aiMove(p){const df=aiDefend(p);if(df.msg)return df.msg;
  {const sh=aiShelter(p,df.keep);if(sh)return sh;}
  const T=aiMoveTargets(p);if(!T.length)return "no target";
  const engage=(a)=>{const E=engageTargets(p,a).filter(t=>t.kind==="battle"&&(t.B&&t.B.kind==="bandit"?aiHuntOk(a,t.B):aiBeats(a,t.B)));   // RULES: end adjacent, then Battle
    const t=E.sort((x,y)=>aiEngageSize(x)-aiEngageSize(y))[0];if(!t)return null;bqAdd({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:t.B,seize:t.seize,src:t.src});return t.label;};
  const MV=aiMovable(p).filter(a=>!df.keep.has(a)),blk=MV.filter(a=>armyBlocked(p,a));
  for(const a of MV.filter(a=>!armyBlocked(p,a)).sort((x,y)=>(+y.count||0)-(+x.count||0))){
    {const e=engage(a);if(e)return (a.label||("Army "+a.id))+": Battle "+e;}                    // already beside something it can beat
    // already beside an enemy Settlement it may attack (engageTargets: the rules allow it from here): Lay Siege now, as a
    // player would — the march below can't, since an Army inside a non-allied Presence may only leave it or attack
    {const t=engageTargets(p,a).find(e=>e.kind==="siege"&&aiWarFit(p,a,e));
      if(t){const q=pById(t.tp),st=q&&settById(q,t.sid),n=laySiegeStart(p,a,q,st);
        if(n!=null)return (a.label||("Army "+a.id))+": "+(t.join?"Lay Siege, joining the Siege of ":"Lay Siege to ")+q.name+"'s "+(st.name||st.tier)+" · Siege Timer "+n;}}
    const k=armyHex(p,a),mi=moveRange(p,a,k);if(!mi||!mi.dest)continue;const D_=Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h]));
    // at war and marching on the enemy (aiWarFirst): a Bandit fight on the way only at good odds (AI_WAR_DETOUR), so the Army arrives whole
    const wf=aiWarFirst(p)&&T.some(t=>t.n==null),okB=B=>{if(!wf||B.kind!=="bandit")return B.kind==="bandit"?aiHuntOk(a,B):aiBeats(a,B);const o=sideArmy(B).a;return !!o&&aiWinChance(a,o)>=AI_WAR_DETOUR;};
    const eng=t=>D_.filter(d=>d.engage&&d.engage.kind===t&&(t!=="battle"||okB(d.engage.B))&&(t!=="siege"||aiWarFit(p,a,d.engage))).sort((x,y)=>x.cost-y.cost)[0];
    let pick=eng("battle"),why=pick?"Battle: "+pick.engage.label:"";
    if(!pick){pick=eng("siege");why=pick?"Lay Siege: "+pick.engage.label:"";}
    // a war target only for an Army fit to take it on (full, or a Prowess culture's 15+ — as for a Siege)
    const strong=aiWarFit(p,a);
    if(!pick){const huntable=T.filter(t=>(t.n==null&&strong)||(t.n!=null&&aiHuntOk(a,{kind:"bandit",camp:t.k})));
      const warFirst=aiWarFirst(p),isWar=t=>t.n==null;   // war targets carry no camp size
      // Nov 26 2026: a Bandit camp outside the seat's own Province ranks below every war target; its own camps keep their place
      // (before war targets unless aiWarFirst)
      const tier=t=>isWar(t)?(warFirst?0:1):t.mine?(warFirst?1:0):2;
      const capT=t=>/capital: Vassalize/.test(t.why||"")?1:0;
      // Dec 21 2026 (designer: "Armies should try and fight each other"): an enemy Army it should beat (aiWinChance AI_WAR_EDGE+)
      // before the enemy's Settlements
      const seek=t=>{if(!t.army)return 0;const o=sideArmy(t.army).a;return o&&(+o.count||0)>0&&aiWinChance(a,o)>=AI_WAR_EDGE?1:0;};   // an enemy capital (56_ai_hard.js tags it) before the enemy's other targets
      const tg=huntable.slice().sort((x,y)=>tier(x)-tier(y)||seek(y)-seek(x)||capT(y)-capT(x)||((x.n||0)-(y.n||0))||hexDist(hk(k),hk(x.k))-hexDist(hk(k),hk(y.k)))[0];   // cheapest wins first (Nov 25 2026: was biggest first)
      if(tg){const d0=hexDist(hk(k),hk(tg.k));
        // never into a dangerous Bandit Army's reach — except a war culture marching on the enemy with no safe step: it advances
        // through the step with the fewest such Armies in reach
        const Dg=aiDangerCamps(p,a),near=h=>Dg.filter(d=>hexDist(hk(h),hk(d.k))<=AI_BANDIT_REACH).length,byGoal=(x,y)=>hexDist(hk(x.h),hk(tg.k))-hexDist(hk(y.h),hk(tg.k))||x.cost-y.cost;
        let c=D_.filter(d=>!d.engage&&!d.enter&&!aiHexDanger(Dg,d.h)).sort(byGoal)[0];
        if(!c&&wf&&tg.n==null)c=D_.filter(d=>!d.engage&&!d.enter).sort((x,y)=>near(x.h)-near(y.h)||byGoal(x,y))[0];
        if(c&&hexDist(hk(c.h),hk(tg.k))<d0){pick=c;why="Move toward "+tg.why;}
        // a war target out of this Move's reach: March instead (up to 2x Speed; Nov 27 2026: no Endurance cost)
        if(tg.n==null&&!(pick&&hexDist(hk(pick.h),hk(tg.k))<=1)){let m2=null;MOVEMARCH=true;try{m2=moveRange(p,a,k);}finally{MOVEMARCH=false;}
          const D2=m2&&m2.dest?Object.keys(m2.dest).map(h=>Object.assign({h},m2.dest[h])):[],cm=D2.filter(d=>!d.engage&&!d.enter&&!aiHexDanger(Dg,d.h)).sort(byGoal)[0]
            ||(wf?D2.filter(d=>!d.engage&&!d.enter).sort((x,y)=>near(x.h)-near(y.h)||byGoal(x,y))[0]:null);
          if(cm&&hexDist(hk(cm.h),hk(tg.k))<(pick?hexDist(hk(pick.h),hk(tg.k)):d0)-1){pick=Object.assign({},cm,{march:true});why="March (2x Speed) toward "+tg.why;}}}}
    if(!pick)continue;
    const view=D.view;SEL={pid:String(p.id),aid:String(a.id)};if(pick.march)MOVEMARCH=true;let ok=false;try{ok=moveArmyTo(pick.h);}finally{MOVEMARCH=false;SEL=null;D.view=view;}
    if(ok&&pick.engage&&pick.engage.kind==="siege"){   // Lay Siege: the Move starts its Siege Timer (laySiegeStart)
      const t=realmTimers().find(x=>x.kind==="siege"&&String(x.tp)===String(pick.engage.tp)&&String(x.sid)===String(pick.engage.sid)&&siegeHas(x,p.id,a.id));
      if(t)return (a.label||("Army "+a.id))+" → "+pick.h+": "+why+" · Siege Timer "+t.n;}
    if(ok){const e=pick.engage?null:engage(a);return (a.label||("Army "+a.id))+" → "+pick.h+": "+why+(e?" · Battle "+e:"");}}
  if(blk.length){const a=blk[0];blockedMoveFails(p,a);return (a.label||("Army "+a.id))+": Move fails (Blocked)";}   // nothing else moves: Blocked then ends with this turn
  return "no Army can reach a target";}

// Baggage Train (follow_move): once per turn, after one of its Prowess actions, the Army that just moved may act again
function aiFollowMove(p,afterBattle){const hit=srcMatch(p.board,"follow_move")[0],pt=PT(p);if(!hit||pt.followMoveT===tTurn())return;
  const last=(p.board.armies||[]).filter(a=>a.movedT===tTurn()).sort((x,y)=>(+y.movedN||0)-(+x.movedN||0))[0];if(!last)return;
  // its Battle is fought first (Battles resolve with their action): the same Army goes again only once that Battle is over
  if(!afterBattle&&bq().some(o=>["A","B"].some(X=>o[X]&&String(o[X].pid)===String(p.id)&&String(o[X].aid)===String(last.id)))){pt.followPend=tTurn();return;}
  if(!aiMovable(p).includes(last))return;
  pt.followMoveT=tTurn();const keep=aiMovable;let r="";aiMovable=function(q){const L=keep(q);return sameP(q,p)?L.filter(a=>a===last):L;};try{r=aiMove(p);}finally{aiMovable=keep;}aiNote(p,hit.n+" (same Army again): "+aiMoveAct(r)+" · "+r);}
// Baggage Train follow-ups held for a Battle: run once no Battle is queued (the sim calls this after fighting); returns how many ran
function aiFollowPending(){if(bq().length)return 0;let n=0;D.players.forEach(p=>{const pt=PT(p);if(pt.followPend==null)return;const due=pt.followPend===tTurn();delete pt.followPend;
  if(due&&aiOn(p)){aiFollowMove(p,true);n++;}});return n;}
// Sally Forth (Rest Phase step 3, after Recover; Host first, then clockwise): an AI with an Army inside a besieged Settlement breaks
// out when that Army is likely to beat the besieger. Sieges at 0 resolve in step 1 (their own Battle), so only running Timers count.
const AI_SALLY_WIN=0.6;
function aiSallies(log){const M=mapState();tOrder().filter(aiOn).forEach(q=>realmTimers().filter(t=>t.kind==="siege"&&String(t.tp)===String(q.id)&&+t.n>0).forEach(t=>{
  const st=settById(q,t.sid),def=st&&armiesInside(q,st).find(x=>sameP(x.p,q)&&(+x.a.count||0)>0);if(!def)return;
  let att=null;if(t.bandit){const ck=Object.keys(M.camps||{}).find(k=>M.camps[k].uid===t.bandit);att=ck?{kind:"bandit",camp:ck}:null;}
  else if(t.by!=null&&t.aid!=null){const bp=pById(t.by);if(!bp||srcHas(bp.board,"no_sally_forth"))return;att=siegeLead(t);}
  const o=att&&sideArmy(att).a;if(!o||!(+o.count>0))return;
  if(aiWinChance(def.a,o)<AI_SALLY_WIN&&sallyDue(t)!==def.a)return;   // at even odds or worse it waits for its last Rest Phase, when it must
  bqAdd({kind:"sally",A:{pid:String(q.id),aid:String(def.a.id)},B:att,seize:"",src:"Sally Forth"});
  const msg=q.name+": Sally Forth from "+(st.name||st.tier)+" vs "+(t.bandit?"Bandits":pById(t.by).name);if(log)log.push(msg);aiNote(q,msg);}));}
// a fallback Muster: Reinforce (or hurry) an under-strength Army within a Settlement's Muster range — never one out of range,
// whose Muster Timer could never count down (Muster limit 0)
function aiFallbackMuster(p){const a=(p.board.armies||[]).find(a=>(+a.count||0)>0&&!aiFull(a)&&musterLimit(p,a).lim>0);
  return a&&musterOpts(p).some(o=>o.v==="r:"+a.id)?"r:"+a.id:"";}
// ---- Envoys: every action of every Domain is scored against the priorities it serves ----
// weight of a priority = its place in AI_PRIORITIES (first = highest); an action's value for a priority is 0..1 (how much it
// helps × how much that priority is needed now). score = best weighted value + a third of the others.
// Edicts stay last while survival is in question; once it's met (aiSurvival) they rise to the top
function aiPrioW(k,surv){const L=(RC.AI_PRIORITIES||[]).map(x=>x[0]),i=L.indexOf(k);if(i<0)return 0;return k==="edicts"&&surv?L.length+0.5:L.length-i;}
function aiScore(serves,surv){const v=Object.keys(serves).map(k=>aiPrioW(k,surv)*serves[k]).filter(x=>x>0).sort((a,b)=>b-a);return v.length?v[0]+v.slice(1).reduce((t,x)=>t+x/3,0):0;}
const aiTop=(serves,surv)=>Object.keys(serves).sort((a,b)=>aiPrioW(b,surv)*serves[b]-aiPrioW(a,surv)*serves[a])[0]||"";
// survival: cash positive to Winter, Public Order clear of its floor, no war, and Bandits answered (no camps, or an Army)
function aiSurvival(p){const b=p.board,why=[];if(!aiCashOutlook(p).ok)why.push("economy");
  if((+b.po||0)-1<=aiFaithFloor(p,{}))why.push("faith");
  if(D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war))why.push("war");
  if(aiBanditThreat(p)>=0.4)why.push("bandits");
  else if(aiGearNeed(p)>=0.5&&unrestCamps(p).length)why.push("bandits");   // camps at home and a kit that can't take this Era's Bandit Army
  return {ok:!why.length,why};}
// chance an Envoy of `dom` passes: the bot's innate Influence plus how each other player is expected to vote on it
// (AI seats: their actual vote rule; others: this bot's memory of them)
function aiAuthPlus(p,dom){const h=authPlusOf(p);return h&&h.dom===dom?h.n:0;}   // Indomitable Warmonger's Authority +N on one Envoy of its Domain
function aiPassChance(p,dom){let net=innateInf(p,dom,false)+aiAuthPlus(p,dom),canOpp=0;const E0={owner:p,dom,council:false};
  D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const cap=Math.max(1,voteCap(q,dom,false)),blk=opposeBlock(q,E0);if(!blk)canOpp++;
    if(aiOn(q)){const v=aiVoteOk(q,E0,aiVoteWant(q,E0));net+=v.a==="S"?v.x:v.a==="O"?-v.x:0;return;}
    if(!blk&&(effPair(p.id,q.id).war||aiRel(p,q)<=-3))net-=cap;else if(aiFriend(p,q))net+=1;});
  let c=net>=ETH.Endorsed?1.15:net>=ETH.Passed+1?1:net>=ETH.Passed?0.75:net>ETH.Condemned?0.35:0.1;
  if(!canOpp&&net>=ETH.Passed)c=Math.max(c,1);   // nobody may Oppose it (Industry of Peace, "No Oppose" effects): it Passes
  return {net,c};}
// ---- Archetype (AI_ARCHETYPE): "<pace> <style>" words merged into one set of multipliers ----
function aiArch(p){const A=RC.AI_ARCHETYPE||{},w=String((aiProfile(p)||{}).archetype||"").split(/\s+/),out={prio:{},tags:{},reserve:0,lead:1,need_amp:1,vote:1,name:w.join(" ")};
  w.forEach(k=>{const e=A[k];if(!e)return;Object.entries(e.prio||{}).forEach(([x,v])=>out.prio[x]=(out.prio[x]||1)*v);Object.entries(e.tags||{}).forEach(([x,v])=>out.tags[x]=(out.tags[x]||1)*v);
    out.reserve+=+e.reserve||0;out.lead*=+e.lead||1;out.need_amp*=+e.need_amp||1;out.vote*=+e.vote||1;});return out;}
// ---- Domain styles (AI_STYLE): which ways of meeting economy / faith / bandits this culture uses ----
function aiStyle(p,k){const S_=((RC.AI_STYLE||{})[k])||{},out=new Set();aiDoms(p).forEach(d=>(S_[d]||[]).forEach(t=>out.add(t)));return out;}
// would Holding n upgrade this bot's Army kit? (ARMYSRC tokens: tier:<weapon tier>, armor:<tier>, retinue:<name>) — the gear path
function aiGearGain(p,n,kit){const src=ARMYSRC[n];if(!src)return "";if(NG)return ngGain(p,n);const T=EQ.tiers||[],ti=t=>T.indexOf(t),out=[];
  const wt=ti((EQ.weapons[kit.weapon]||{}).tier),at=ti((EQ.armors[kit.armor]||{}).tier),rc=+((EQ.retinues[kit.retinue]||{}).cost)||0;
  [].concat(src.innate||[],src.mastery||[]).map(String).forEach(t=>{const [k,v]=t.split(":");
    if(k==="tier"&&ti(v)>wt)out.push(v+" weapons");if(k==="armor"&&ti(v)>at){const nm=Object.keys(EQ.armors||{}).filter(x=>(EQ.armors[x]||{}).tier===v);out.push(nm.length?nm.join(" / "):v+" armour");}
    if(k==="retinue"&&(+((EQ.retinues[v]||{}).cost)||0)>rc)out.push(v);});
  return out.join(", ");}
// a Holding's style tags, read from its own text
function aiHoldTags(n){const r=R[n]||{},t=String(r.innate_raw||""),T=new Set(),net=aiHoldNet(n),up=r.upkeep!=null?+r.upkeep:0;
  if(net>0){T.add("holding_income");if(r.root)T.add("hamlet_income");}
  if(/infrastructure[^.;]*upkeep|upkeep[^.;]*infrastructure/i.test(t))T.add("infra_upkeep");
  if(new RegExp(SUPPLY()+"\\s*-\\s*\\d","i").test(t))T.add("army_upkeep");
  if(/Extort/i.test(t))T.add("extort");
  if(/Can Trade|Trade Income|Trade Partner/i.test(t))T.add("trade");
  if(/Doubt[^.;]*(reduced|Immune)|Immune[^.;]*Doubt/i.test(t))T.add("po_insulate");
  if((r.innate||[]).some(a=>a.cat==="faith"&&(+a.val||0)>0)||/Faith \+\d/i.test(t))T.add("faith_gain");
  if(/Bandit/i.test(t))T.add("harness");
  if(/Siege/i.test(t))T.add("ignore_siege");
  if((r.innate||[]).some(a=>a.cat==="combat"))T.add("equip_armies");
  if(up<=100)T.add("low_costs");
  return T;}
// an action's style tags
function aiActTags(c){const T=new Set();const A=c.act;
  if(A==="Build"&&c.sub){aiHoldTags(c.sub.slice(2)).forEach(t=>T.add(t));if(c.gear)T.add("equip_armies");}
  if(A==="Sign Treaty"&&c.treaty==="Trade Agreement")T.add("trade");
  if(A==="Tithe")T.add("tithe");
  if(A==="Pillage")T.add("pillage");
  if(A==="Declare War"){T.add("battle");T.add("war_lowers");T.add("martial_lowers");}
  if(A==="Move"){if(c.bandit)T.add("bandit_hunt");if(c.siege)T.add("sack");if(c.war){T.add("battle");T.add("martial_lowers");}}
  if(A==="Pillage")T.add("martial_lowers");
  if(c.dom==="Cunning"&&c.tgt)T.add("cunning_lowers");
  if(A==="Muster"){T.add("train");T.add("basic_armies");if(c.bandit)T.add("bandit_hunt");}
  if(c.dom==="Cunning")T.add("extort");
  if(/Raze|Sabotage|Intercept Caravan|Destabilize/.test(A))T.add("damage");
  if(A==="Foster Rebellion")T.add("harness");
  if(A==="Spread Truth"||(A==="Send Missionaries"&&!String(c.tgt||"").startsWith("al:"))){T.add("po_control");T.add("war_lowers");}
  if(A==="Improve"&&/Walls/i.test(c.sub||""))T.add("walls");
  return T;}
// how much this bot needs Public Order work, by its faith style
function aiFaithNeed(p,st){const po=+p.board.po||0,gap=Math.max(0,PO_MAX-po)/Math.max(1,PO_MAX-PO_MIN),rv=Math.max(-99,...D.players.filter(q=>!sameP(q,p)&&seated().includes(q)).map(q=>+q.board.po||0));let n=0;
  if(st.has("po_saints")&&po<PO_MAX)n=Math.max(n,0.5+gap);                          // Piety: all the way to Living Saints
  if(st.has("po_cheap")&&po<PO_MAX)n=Math.max(n,0.3+gap);                           // Industry: as high as it goes, cheaply
  if(st.has("po_above_rivals"))n=Math.max(n,po<=rv?0.9:0.2);                        // Prowess / Cunning: stay above the rivals
  if(st.has("po_insulate")&&po<0)n=Math.max(n,0.7);
  if(st.has("po_control"))n=Math.max(n,0.3);                                         // Piety uses Public Order as leverage
  return Math.min(1,n);}
// Bandit threat to this player, 0..1 — kill camps before they become Armies: each camp in its Province or Outlaw Country counts
// more the closer it is to BANDIT_ARMY_THRESHOLD; then Bandit Armies within reach of its Settlements (Range 6) and Bandit Sieges on them
function aiBanditThreat(p){const M=mapState(),own=terrOwners(),mine=new Set(outlawOf(p)),setts=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k)),cap=BAN.armyThreshold||25,
    eraW=1+0.25*Math.max(0,Object.keys(ERAS).indexOf(currentEra()));   // Founding ×1 … Zenith ×1.75
  let local=0,near=0;Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k],n=+cp.n||0;
    if(!cp.out&&!cp.home&&(mine.has(k)||(own[k]&&own[k].has(String(p.id)))))local+=(0.25+0.5*Math.min(1,n/cap))*eraW;
    if(banArmyAt(n)&&setts.some(s=>hexDist(s,hk(k))<=6))near++;});
  const sieges=realmTimers().filter(t=>t.kind==="siege"&&t.bandit&&String(t.tp)===String(p.id)).length+Object.values(M.camps||{}).filter(c=>c.pillage&&String(c.pillage.tp)===String(p.id)).length;   // Bandit Sieges or Pillages on its Settlements
  return Math.min(1,local+0.4*near+0.8*sieges);}
function aiBanditNear(p){const M=mapState(),cap=BAN.armyThreshold||25,setts=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k));
  return Object.keys(M.camps||{}).some(k=>banArmyAt(M.camps[k].n)&&setts.some(s=>hexDist(s,hk(k))<=6));}
// ---- tendencies (0..1), from the culture and from what the seat has built up, so they reinforce themselves:
//   Prowess  — Prowess culture, Prowess Standing, Prowess Holdings: war appetite (and readiness to defend when war comes)
//   trade    — Craft: Trade Agreements pay 100 × the Host's Craft, so a high-Craft seat wants trade
//   Piety    — spare Faith (Public Order above Motivated) and Piety Standing: spend it on Piety actions
//   Cunning  — Cunning culture / Standing, damped inside an Alliance: punish the leader, keep wars balanced
function aiTend(p){const b=p.board,dv=d=>+((b.domains||{})[d])||0,pr=aiProfile(p)||{},cl=x=>Math.max(0,Math.min(1,x));
  const held=(b.placed||[]).filter(x=>pActive(x)),hd=d=>held.filter(x=>holdDom(x.name)===d).length,craft=+(boardMetrics(b).craft||0),po=+b.po||0;
  const allied=!!diplo().member[topSuz(p.id)];
  return {Prowess:cl(0.35*(pr.prowess_coded?1:0)+0.35*dv("Prowess")/10+0.3*Math.min(1,hd("Prowess")/6)),
    trade:cl(craft/20),
    Piety:cl(0.6*Math.max(0,po-3)/(PO_MAX-3)+0.4*dv("Piety")/10),
    Cunning:cl((0.5*(aiDoms(p).includes("Cunning")?1:0)+0.5*dv("Cunning")/10)*(allied?0.6:1)),
    Industry:cl(dv("Industry")/10)};}
// the seat keeps itself up: income covers costs to next Winter, Public Order above its Faith floor, Bandits in hand.
// Every offensive tendency (war, Cunning/Piety harassment beyond the culture) waits for this; defence doesn't.
function aiStable(p){const b=p.board;return aiCashOutlook(p).low>=0&&(+b.po||0)-1>aiFaithFloor(p,{})&&aiBanditThreat(p)<0.75;}   // threat 0.75: one small camp next door already scores ~0.45
// war coming to this seat: already at war, or a stronger, war-minded rival with no Alliance holding it back
function aiWarThreat(p){let t=0;D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const x=effPair(p.id,q.id);
  if(x.war)t=1;else if(!alliedP(p,q)&&aiTend(q).Prowess>=0.6&&aiMil(q)>aiMil(p))t=Math.max(t,0.6);});return t;}
// the Cunning seat's target outside an Alliance: the stronger side of a war between two others (keep it balanced), else the Edict leader
function aiCunningTarget(p){const O=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q));let best=null;
  O.forEach(a=>O.forEach(c=>{if(a.id<c.id&&effPair(a.id,c.id).war){const s=aiMil(a)>=aiMil(c)?a:c;if(!best||aiMil(s)>aiMil(best))best=s;}}));
  if(best)return {q:best,why:"keep the war balanced: "+best.name+" is the stronger side"};
  const ld=O.slice().sort((x,y)=>edictTotal(y)-edictTotal(x))[0];return ld&&edictTotal(ld)>edictTotal(p)?{q:ld,why:"punish the leader "+ld.name}:null;}
// the situation every scorer reads, computed once per decision
function aiSit(p){const b=p.board,others=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)),cash=aiCashOutlook(p),h=hudData(p);
  const foes=others.map(q=>({q,why:aiFoe(p,q)})).filter(x=>x.why).sort((x,y)=>(effPair(p.id,y.q.id).war?1:0)-(effPair(p.id,x.q.id).war?1:0)||edictTotal(y.q)-edictTotal(x.q));
  const pass={};T_ALL.forEach(d=>pass[d]=aiPassChance(p,d));
  const W=+RC.WEALTH_EDICT_GOLD||0;
  return {b,others,cash,econ:cash.ok?(aiDoms(p).includes("Industry")?0.6:0.3):1,doms:aiDoms(p),pr:aiProfile(p)||{},foes,war:others.filter(q=>effPair(p.id,q.id).war),
    camps:Object.keys(mapState().camps||{}).length,bthreat:aiBanditThreat(p),h,po:+b.po||0,surv:aiSurvival(p),pass,
    wealth:W>0?Math.min(1,Math.max(0,+b.treasury||0)/W):0,saints:Math.max(0,+b.po||0)/PO_MAX,
    spare:Math.min(1,Math.max(0,+b.treasury||0)/15000),                                 // gold sitting idle wants investing
    gearNeed:aiGearNeed(p),                                                              // the best kit can't take this Era's Bandit Army
    wardFull:(()=>{const L=buildOpts(p).filter(o=>o.v.startsWith("b:"));return L.length?L.filter(o=>/no free Ward/.test(o.label)).length/L.length:0;})(),
    tn:aiTend(p),threat:aiWarThreat(p),stable:aiStable(p)};}
// candidates: {dom, act, tgt, sub, treaty, serves:{priority:value}, cost, doubt, why}
// a Pillage's gold over the next Year against one that pays every Season (1): only in its Seasons (pillage_seasons_player), plus the
// Supply its Army doesn't pay in Winter (pillage_no_supply). keep = the chance it's still running a Season later (614 played Pillages)
const AI_PILLAGE={keep:0.65};
function aiPillageWorth(p,a,amt){const E=seasonEcon();if(!E||!(amt>0))return 1;const on=E.pillage_seasons_player||[E.pillage_season];if(on.length>3&&!E.pillage_no_supply)return 1;
  let k=1,got=0,all=0,i=SEAS_ORDER.indexOf(curSeason());for(let n=0;n<4;n++){i=(i+1)%SEAS_ORDER.length;const sea=SEAS_ORDER[i];all+=k*amt;if(on.includes(sea))got+=k*amt;if(E.pillage_no_supply&&sea===E.bill_season)got+=k*(+armyUpkeep(a||{},p.board)||0);k*=AI_PILLAGE.keep;}
  return Math.min(1,got/all);}
function aiCandidates(p){const s=aiSit(p),b=s.b,C=[],add=(dom,act,o)=>C.push(Object.assign({dom,act,cost:0,doubt:0},o));
  const like=d=>Math.max(s.doms.includes(d)?1:0.6,s.stable?0.6+0.6*(s.tn[d]||0):0),foe=s.foes[0],foeQ=foe&&foe.q,fp=foe?(effPair(p.id,foeQ.id).war?"diplomacy":edictTotal(foeQ)>edictTotal(p)?"edicts":"diplomacy"):"";   // like: the culture, or what the seat has grown into
  // Industry
  const CN=aiChainNow(p),scarce=aiFreeWards(p)<=aiUnrooted(p),RSV=aiReserved(p),have=new Set((b.placed||[]).map(x=>x.name));   // chain steps open now; Wards left only for the chains' own Roots
  {const L=buildOpts(p).filter(o=>o.v.startsWith("b:")&&!o.dis).map(o=>o.v.slice(2)),mons=new Set(aiChains(p).filter(c=>!c.gear).map(c=>c.t)),mon=aiNextMonument(p),kit=aiKit(p);
    L.forEach(n=>{const be=aiBuildEcon(p,n),net=be.net,po=aiHoldPO(n),val=be.val,dm=s.doms.includes(holdDom(n)),gear=aiGearGain(p,n,kit),cs=CN.get(n);
      const rides=withBoard(b,()=>{const sd=smartSid(n);return sd!=null&&!!canPlace(n,sd).rider;}),opens=((R[n]||{}).builds_into||[]).filter(x=>R[x]).length;
      const armyCut=s.pr.prowess_coded&&new RegExp(SUPPLY()+"\\s*-\\s*\\d","i").test(String((R[n]||{}).innate_raw||""))&&(b.armies||[]).length>0;   // Prowess: cheaper Armies
      // a Holding that adds Doubt every turn counts against the faith priority — harder the lower Public Order already is
      let pen=po<0?aiPrioW("faith")*0.5*(-po)*(s.po<=0?1:aiDoubtCovered(p,n)?0.1:0.6):0;
      if((R[n]||{}).root&&!cs&&!rides&&scarce)pen+=aiPrioW("holdings")*0.6;               // a stray Root would take a chain's Ward
      {const hs=effList(n).filter(h=>have.has(h));if(!cs&&hs.length&&hs.every(h=>RSV.has(h)))pen+=aiPrioW("holdings")*0.8;}   // nor ride a host the chain needs
      // a Holding that upgrades the Army kit answers Bandits (and war): Bandit gear climbs with the Era
      add("Industry","Build",{sub:"b:"+n,cost:actCost("Build","b:"+n,p).gold,pen,gear:!!gear,serves:{faith:po>0&&s.po<=aiSpine(p).faithPO?1:0,economy:val>0&&net>0?Math.max(0.5,s.econ)*Math.min(1,val/1000):0,holdings:Math.min(1,(dm?0.8:0.5)*like("Industry")+0.5*s.spare+(rides?0.3:0)+Math.min(0.2,0.05*opens)+(armyCut?0.4:0)+(cs?0.6-0.2*cs.rank:0)+(gear?0.3*s.gearNeed:0)),
          monuments:mons.has(n)||n===mon?1:cs?Math.max(0.4,0.7+0.3*cs.frac-0.15*cs.rank):aiMonOff(p,n),
          bandits:gear||(cs&&(aiGearChain(p)||{}).t===cs.t)?Math.min(1.3,(s.pr.prowess_coded?0.6:0.4)+0.6*s.bthreat+0.8*s.gearNeed):0,diplomacy:gear&&(s.war.length||s.pr.prowess_coded)?0.6:0},
        why:(mons.has(n)?"Monument ":cs?"chain to "+cs.t+": ":"Build ")+n+" (net "+net+"/turn"+(po?", PO "+(po>0?"+":"")+po+"/turn":"")+(gear?", unlocks "+gear:"")+(rides?", rides free":"")+(armyCut?", cuts Army upkeep":"")+")"});});}
  {const L=improveOpts(p).filter(o=>o.v!=="hand"),ip=aiImprovePick(p);
    // every Wonder it can start (one at a time; Dec 18 2026, designer: was only the first in the list): Renown, plus what its text does
    L.filter(o=>o.v.startsWith("w:")&&!o.wb).forEach(o=>{const n=o.v.slice(2),t=String((WON[n]||{}).effect_raw||(WON[n]||{}).effect||""),e={edicts:1,infra:0.8};
      const fl=efxOf("w:"+n,"po_floor")[0];if(fl)e.faith=Math.min(1.2,Math.max(0,(+fl[1]||0)-(+s.po||0))/4);   // a Public Order floor: worth the gap under it
      if(/Trade Partner|Tax|Craft/i.test(t)||new RegExp(UPKEEP()+"\\s*-","i").test(t))e.economy=s.econ*0.7;
      if(/Influence|Envoy|Endorse/i.test(t))e.diplomacy=0.4;
      if(/Speed|Siege Timer|Immune Panic/i.test(t))e.diplomacy=Math.max(e.diplomacy||0,s.war.length?0.6:0.2);
      add("Industry","Improve",{sub:o.v,cost:actCost("Improve",o.v,p).gold,serves:e,why:"Wonder "+n+" (Renown"+(e.faith?", Public Order floor "+fl[1]:"")+")"});});
    // every Infrastructure option, scored by what its own text does: Garrisons / Keeps / Walls / Bandit Authority answer the
    // Bandit threat; Craft / tax / trade / upkeep the economy; Faith; Influence and Envoys
    L.filter(o=>o.v.startsWith("i:")).forEach(o=>{const n=o.v.slice(2),t=String((INFRA[n]||{}).effect_raw||""),e={infra:0.6},ci=CN.get(n);
      if(ci)e.monuments=Math.max(0.3,0.5+0.4*ci.frac-0.15*ci.rank);                           // Infrastructure a Monument chain needs
      const bd=/Garrison/i.test(t)?1:/Muster/i.test(t)&&/Keep/i.test(n)?0.8:/Walls/i.test(n)?0.7:/Bandit/i.test(t)?0.6:/Can Muster/i.test(t)?0.5:0;
      if(bd)e.bandits=bd*Math.max(s.camps?0.3:0,s.bthreat);
      if(!canMuster(b)&&/Can Muster/i.test(t)){const A_=(b.armies||[]).filter(a=>(+a.count||0)>0);   // Muster needs an active Muster Field (MUSTER_NEEDS_FIELD)
        if(!A_.length?(s.camps||s.war.length||s.pr.prowess_coded||s.threat>=0.6):A_.some(a=>!aiFull(a))){e.bandits=Math.max(e.bandits||0,s.camps?0.8:0,s.bthreat);e.economy=Math.max(e.economy||0,s.camps?0.5:0);   // Bandit camps are income (their Treasury, Spoils of War) and a threat
          e.diplomacy=Math.max(e.diplomacy||0,s.war.length?1:s.threat);}}
      if(/Craft|Tax Income|Can Trade/i.test(t)||new RegExp(SUPPLY()+"\\s*-|"+UPKEEP()+"\\s*-","i").test(t))e.economy=s.econ*0.7;
      // the first Can Trade opens Trade Agreements (Trade Income, Influence per Trade Partner): measured worth ~1 Edict a game
      if(/Can Trade/i.test(t)&&!hasRoad(p.id)&&s.stable){e.economy=Math.max(e.economy||0,0.6+0.6*s.tn.trade);e.diplomacy=0.6;}
      if(/Faith \+/i.test(t))e.faith=0.6;
      if(/Influence|Envoy/i.test(t))e.diplomacy=0.4;
      add("Industry","Improve",{sub:o.v,cost:actCost("Improve",o.v,p).gold,serves:e,why:"Improve "+n+" ("+t.slice(0,60)+")"});});}
  if(!expediteWhy(p))add("Industry","Expedite",{serves:{holdings:0.3,economy:s.econ*0.15},why:"Expedite: nothing else to do in Industry"});
  // Repair: the three damaged pieces that matter most, not just the first on the list — a Holding that unlocks a Retinue or
  // better gear first (it is Inactive while Damaged, so its unlock is lost), then a Monument, then by its gold
  {const L=repairOpts(p).filter(o=>o.v!=="hand"),kit=aiKit(p),pl=b.placed||[];
    const val=o=>{if(!o.v.startsWith("h:"))return {arms:false,mon:false,econ:0.6};const q=pl.find(x=>"h:"+x.id===o.v)||{},n=q.name||"";
      return {arms:!!aiGearGain(p,n,kit)||/Unlocks (Man-at-Arms|Sergeant|Marines|Knight)/.test(String((R[n]||{}).innate_raw||"")),mon:!!(R[n]||{}).monument,econ:Math.min(1,Math.max(0.3,aiHoldValue(n)/1000))};};
    L.map(o=>Object.assign({o},val(o))).sort((x,y)=>(y.arms-x.arms)||(y.mon-x.mon)||(y.econ-x.econ)).slice(0,3).forEach(x=>
      add("Industry","Repair",{sub:x.o.v,serves:{holdings:1,economy:s.econ*x.econ,bandits:x.arms?Math.max(0.8,s.bthreat):0,monuments:x.mon?0.8:0},why:"Repair "+x.o.label+(x.arms?" (arms)":x.mon?" (Monument)":"")}));}
  {   // Settle / Expand: open to every seat (no Standing requirement since Nov 24 2026)
    if((s.h.settCap==null||s.h.setts<s.h.settCap)&&aiHasSettleSite(p))add("Industry","Settle",{cost:actCost("Settle","",p).gold,serves:{economy:s.econ*0.7,holdings:Math.min(1,0.6+0.6*s.wardFull+0.3*s.spare)},why:"new Settlement ("+s.h.setts+"/"+(s.h.settCap??"?")+")"});
    const x=!expandEraWhy()&&expandOpts(p).find(o=>o.v!=="hand"&&!o.req&&!/⚑/.test(o.label));if(x)add("Industry","Expand",{sub:x.v,cost:actCost("Expand",x.v,p).gold,serves:{economy:s.econ*0.8,holdings:Math.min(1,0.5+0.6*s.wardFull+0.3*s.spare)},why:"Expand "+x.label});}
  // Piety (each costs Doubt 1)
  {const rich=s.others.slice().sort((x,y)=>(+y.board.treasury||0)-(+x.board.treasury||0))[0];
    const drastic=!s.cash.ok&&(+b.treasury||0)<2000;                                   // Industry Tithes only when something is badly wrong
    if(rich&&(+rich.board.treasury||0)>=1000&&(!s.doms.includes("Industry")||drastic))add("Piety","Tithe",{tgt:String(rich.id),doubt:1,serves:{economy:s.econ*Math.min(1,(+rich.board.treasury||0)/20000)},why:"Tithe "+rich.name});}
  add("Piety","Hold Rites",{doubt:1,serves:{faith:s.po<=0?0.8:s.po<=3?0.5:0.25},why:"Faith 2 (Public Order "+s.po+")"});   // Dec 6 2026: Faith 2 for Doubt 1, more wanted as Public Order falls
  if(foeQ)add("Piety","Send Missionaries",{tgt:String(foeQ.id),doubt:1,serves:{[fp]:like("Piety")},why:"Doubt 2 on "+foeQ.name+" ("+foe.why+")"});
  {const g=diplo().member[topSuz(p.id)];if(g&&s.po<=0)add("Piety","Send Missionaries",{tgt:"al:"+g,doubt:1,serves:{faith:0.3},why:"Faith 2 to the Alliance"});}
  {const non=s.others.filter(q=>!alliedP(p,q));if(non.length&&s.foes.length>=non.length)add("Piety","Spread Truth",{doubt:1,serves:{diplomacy:0.6*like("Piety")},why:"Doubt on every non-ally"});}
  if(aiDv(p,"Piety")>=(srcHas(b,"convert_rising")?RIS:SOV))s.others.forEach(q=>{if(alliedP(p,q)||convertWhyNot(p,q))return;const st=convertPick(p,q);   // Dec 4 2026: any non-ally in Uprising (was: the main foe, at war)
    add("Piety","Convert",{tgt:String(q.id),doubt:1,serves:{edicts:0.8,diplomacy:0.5,holdings:0.8,economy:s.econ*0.6},why:"Convert "+q.name+"'s "+(st.name||st.tier)+" (Public Order "+(+q.board.po||0)+")"});});
  // Cunning (each costs its ACTIONS cost; Passed Extorts CUNNING_EXTORT back from the target)
  // a Cunning seat outside an Alliance picks its own mark: the stronger side of someone else's war (keep it balanced), else the leader
  const ct=s.stable&&s.tn.Cunning>=0.5&&(!diplo().member[topSuz(p.id)]||aiCunSide(p))?aiCunningTarget(p):null,cq=ct?ct.q:foeQ,cwhy=ct?ct.why:(foe?foe.why:""),cfp=ct?(edictTotal(ct.q)>edictTotal(p)?"edicts":"diplomacy"):fp;
  if(cq){const q=cq,war=effPair(p.id,q.id).war,ex=+RC.CUNNING_EXTORT||0,lc=like("Cunning");
    if((war||ct)&&(q.board.armies||[]).length)add("Cunning","Sabotage",{tgt:String(q.id),cost:actCost("Sabotage","",p).gold,serves:{diplomacy:lc},why:"Block "+q.name+"'s Army"+(ct?" ("+cwhy+")":"")});
    if((q.board.placed||[]).length&&!srcHas(q.board,"immune_raze"))add("Cunning","Raze",{tgt:String(q.id),cost:actCost("Raze","",p).gold,serves:{[cfp]:0.9*lc},why:"Raze "+q.name+" ("+cwhy+")"});
    add("Cunning","Intercept Caravan",{tgt:String(q.id),cost:actCost("Intercept Caravan","",p).gold,serves:{[cfp]:0.6*lc,economy:s.econ*(tradeRaw(q.board).total>ex?0.6:0.2)},why:"Intercept "+q.name+"'s trade"});
    add("Cunning","Destabilize",{tgt:String(q.id),cost:actCost("Destabilize","",p).gold,serves:{[cfp]:0.5*lc,economy:s.econ*0.4},why:"Destabilize "+q.name+" (Winter tax)"});
    // the Board Game's Foster Rebellion (Dec 24 2026): Doubt on the target
    {const fd=/gain Doubt \+(\d+)/.exec(String(((DATA.actions||{})["Foster Rebellion"]||{}).effect||""));if(fd&&!alliedP(p,q)&&aiDv(p,"Cunning")>=SOV&&!srcHas(q.board,"immune_doubt"))add("Cunning","Foster Rebellion",{tgt:String(q.id),cost:actCost("Foster Rebellion","",p).gold,serves:{[cfp]:0.9*lc},why:"Doubt "+fd[1]+" on "+q.name+" ("+cwhy+")"});}
    // Foster Rebellion grows Outlaw Country when it's full: only a Cunning culture harnesses it, and only while Bandits aren't on its own doorstep
    // (outlaw_grows off: only while the target has an open Outlaw Country Territory not already claimed by a queued Foster Rebellion)
    const frRoom=typeof aiFosterRoom!=="function"||aiFosterRoom(q);
    if(frRoom&&banOpt("bandits")&&s.camps&&s.doms.includes("Cunning")&&s.bthreat<0.3)add("Cunning","Foster Rebellion",{tgt:String(q.id),cost:actCost("Foster Rebellion","",p).gold,serves:{[cfp]:0.7*lc},why:"Bandits on "+q.name});}
  // Prowess
  {const arms=b.armies||[],up=eraArmyCost()!=null?eraArmyCost():+((EQ.retinues[aiKit(p).retinue]||EQ.retinues.Levy||{}).cost)||0,mt=aiMoveTargets(p),mv=aiMovable(p);
    // raise an Army: the first when Bandits, war or a Prowess culture call for one; another (up to the Era's cap) when the Bandit threat
    // is high and every Army already raised is full or still mustering
    const mf=canMuster(b),live=arms.filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0)),capA=withBoard(b,()=>eraCap("armies")),
      wantMore=live.length>0&&(s.bthreat>=0.6||s.pr.prowess_coded||s.threat>=0.6||aiWantArmies(p))&&live.every(a=>aiFull(a)||(a.muster&&a.muster.n>0))&&(capA==null||arms.length<capA);
    // a better Retinue unlocked than the weakest Army's: raise one of it (aiRetire then disbands the weak Army once the new one is full)
    const rc=a=>+((EQ.retinues[a.retinue]||{}).cost)||0,bestR=aiKit(p).retinue,weakA=live.slice().sort((x,y)=>rc(x)-rc(y))[0],
      upg=+aiSpine(p).retire&&weakA&&(+((EQ.retinues[bestR]||{}).cost)||0)>rc(weakA)&&!live.some(a=>a.retinue===bestR);
    const rz=aiPicked(p).raise;
    if(((!live.length&&(s.camps||s.war.length||s.pr.prowess_coded||s.threat>=0.6||aiHomeForce(p)))||wantMore||upg)&&mf&&(capA==null||arms.length+rz.length<capA)){
      const rets=oneRet(b)?[oneRet(b)]:Object.keys(EQ.retinues).filter(n=>withBoard(b,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned).retinues.has(n)))
        .sort((x,y)=>aiRetStrength(p,y)-aiRetStrength(p,x)||aiTroopRank(p,x)-aiTroopRank(p,y)),afford=rets.find(n=>raiseCost(b,n)<=(+b.treasury||0)&&aiCashOutlook(p,0,raiseCost(b,n)).low>=0);   // raising pays its cost once, up front: the Treasury must stay above 0 to Winter after it
      const mo=afford?musterOpts(p).find(o=>o.v.startsWith("n:")&&o.v.endsWith(":"+afford)&&!o.dis&&!/· occupied/.test(o.label)&&!rz.includes(o.v.split(":")[1])):null;   // one Army per Settlement (besides its Garrison)
      const onlyUpg=upg&&live.length&&!wantMore;   // raised only to replace a weaker Army: worth it only as the better Retinue
      if(mo&&afford&&(!onlyUpg||afford===bestR)){PT(p).aiRaiseRet=afford;add("Prowess","Muster",{sub:mo.v,why2:afford,retUp:!!(upg&&afford===bestR),serves:{bandits:Math.max(s.camps?0.4:0,s.bthreat,onlyUpg?0.75+0.5*s.gearNeed:0),diplomacy:Math.max(s.war.length?1:0.4*like("Prowess"),s.threat)},why:"raise an Army of "+afford+(onlyUpg?" (replaces "+(weakA.label||("Army "+weakA.id))+", "+weakA.retinue+")":"")});}}
    // Muster first: an under-strength Army (or an exhausted one) is Reinforced before it goes anywhere
    const tired=arms.find(a=>(+a.count||0)>0&&(!aiFull(a)||!((+a.endurance||0)>0))&&!(a.muster&&a.muster.n>0)&&musterLimit(p,a).lim>0),ro=tired&&mf&&musterOpts(p).find(o=>o.v==="r:"+tired.id);
    // in danger from a Bandit Army, or under strength at war: Reinforcing comes first
    // an Army already mustering: Reinforcing it hurries it (Muster Timer −1, gains its Retinues now) — what an Endorsed Envoy's
    // extra Prowess action can do when nothing else can move
    {const hu=arms.find(a=>a.muster&&a.muster.n>0&&!aiFull(a)&&musterLimit(p,a).lim>0),ho=hu&&mf&&musterOpts(p).find(o=>o.v==="r:"+hu.id);
      if(ho)add("Prowess","Muster",{sub:ho.v,bandit:!!s.camps,serves:{bandits:0.5,diplomacy:s.war.length?0.7:0.2},why:"hurry "+(hu.label||("Army "+hu.id))+"'s Muster"});}
    const urgent=!!tired&&((aiDangerCamps(p,tired).length>0)||(s.war.length>0&&!aiFull(tired)));
    if(ro)add("Prowess","Muster",{sub:ro.v,bandit:!!s.camps,serves:{bandits:urgent?1:Math.min(1,Math.max(s.camps?0.75:0,s.bthreat)*(aiBanditNear(p)?1.4:1)),diplomacy:s.war.length?0.8:0.3},why:"Reinforce "+(tired.label||("Army "+tired.id))+" to full strength ("+(+tired.count||0)+"/"+(+EQ.army_max||25)+")"});
    const hunt=mt.some(t=>t.mine&&t.n!=null&&mv.some(a=>aiHuntOk(a,{kind:"bandit",camp:t.k})));
    // offered on the same tests aiMove uses: an Army that beats a Bandit Army threatening home (aiDefend), or one not held home
    // with a war target or a camp it beats (a Blocked Army: the Move only clears Blocked)
    const kept=aiDefKeep(p),mvG=mv.filter(a=>armyBlocked(p,a)||aiCanGo(p,a)),mvF=mvG.filter(a=>!kept.has(a));
    if(mt.length&&(aiHomeThreats(p).some(t=>mvG.some(a=>aiDefBeats(a,t)))||mvF.some(a=>armyBlocked(p,a)||mt.some(t=>t.n==null||aiHuntOk(a,{kind:"bandit",camp:t.k})))))add("Prowess","Move",{bandit:!!s.camps,war:s.war.length>0,siege:s.war.length>0,pen:hunt?-aiPrioW("bandits")*0.6:0,serves:{bandits:s.camps?Math.min(1,Math.max(hunt?0.9:0.5,s.bthreat)*(1+0.5*Math.max(0,...mt.filter(t=>t.mine&&!t.home).map(t=>(t.n||0)/(BAN.armyThreshold||25))))):0,diplomacy:s.war.length?0.9:0,edicts:s.war.length?0.4:0},why:"Move toward "+mt[0].why});
    if(aiInDanger(p))add("Prowess","Move",{bandit:true,shelter:true,serves:{bandits:1},why:"shelter an Army from a Bandit Army it can't beat"});
    {const ht=aiHomeThreats(p);if(ht.length&&(ht.some(t=>mvG.some(a=>aiDefBeats(a,t)))||mvG.some(a=>!kept.has(a))))   // aiDefend can act: an Army that beats a threat, or one free to go in
      add("Prowess","Move",{bandit:true,serves:{bandits:1},why:"defend "+ht[0].sk+" against a Bandit Army ("+ht[0].n+") "+ht[0].d+" hexes off"});}
    // March-Tower: "Instead of performing a Move action, you may have a Garrison Battle a Bandit Camp, Bandit Army … within its
    // Presence" — the camp a Garrison is likeliest to beat (AI_SPINE.winHunt), worth its Treasury; a seat with few Armies clears camps this way
    {let best=null;garrisonTargets(p).filter(t=>t.B.kind==="bandit").forEach(t=>{const g=sideArmy(t.A).a,o=sideArmy(t.B).a;if(!g||!o||!(+o.count>0))return;
        const w=aiWinChance(g,o);if(w>=aiSpine(p).winHunt&&(!best||w>best.w))best={t,w};});
      if(best){const cp=mapState().camps[best.t.B.camp]||{};
        add("Prowess","Move",{sub:best.t.v,bandit:true,garrison:true,serves:{bandits:Math.max(0.9,s.bthreat),economy:s.econ*Math.min(1,(+cp.gold||0)/4000)},why:"Garrison Battle: "+best.t.label+" ("+Math.round(100*best.w)+"% to win)"});}}
    // Pillage (Dec 5 2026): the richest Settlement any free Army can Pillage across every war, with its Move; a Pillage pays its
    // Holding Income every Season, so it is worth more the richer the target (AI weight, not a rules number: 1 at 10,000 a Season)
    if(s.war.length&&mv.length){const kept=aiDefKeep(p),free=mv.filter(a=>!kept.has(a)&&!armySieging(p,a)&&!armyBlocked(p,a));let best=null;
      if(free.length)s.war.forEach(q=>{const o=pillageOpts(p,q,free)[0];if(o&&o.amt>0&&(!best||o.amt>best.o.amt))best={q,o};});
      if(best){const a=(p.board.armies||[]).find(x=>String(x.id)===best.o.v.split("|")[0]),w=aiPillageWorth(p,a,best.o.amt);
        add("Prowess","Pillage",{tgt:String(best.q.id),sub:best.o.v,serves:{economy:s.econ*w*Math.min(1.2,0.5+best.o.amt/10000),diplomacy:0.4*w},why:"Pillage "+best.q.name+": "+best.o.label+" · "+best.o.amt.toLocaleString()+(w<1?" each Summer":" a Season")});}}
    if(s.stable&&(s.doms.includes("Prowess")||s.tn.Prowess>=0.5)&&aiEraAllows("Declare War")){   // Prowess culture, or a seat grown into Prowess (Nov 27 2026: no Rising Prowess needed; declared in the Diplomacy Phase)
      const weak=s.others.filter(q=>{const x=effPair(p.id,q.id);return !alliedP(p,q)&&!x.war&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length&&aiMil(q)<aiMil(p);}).sort((x,y)=>aiMil(x)-aiMil(y))[0];   // a Truce or restriction: no war to declare
      if(weak)add("Prowess","Declare War",{tgt:String(weak.id),serves:{diplomacy:0.9*(0.6+0.6*s.tn.Prowess),edicts:0.6},why:"war on weaker "+weak.name+" ("+aiMil(weak)+" vs "+aiMil(p)+" Retinues)",war:1});}
    if(!s.cash.ok&&s.pr.prowess_coded){const q=s.others.filter(q=>{const x=effPair(p.id,q.id);return !alliedP(p,q)&&!x.war&&aiMil(q)<aiMil(p);}).sort((x,y)=>(+y.board.treasury||0)-(+x.board.treasury||0))[0];
      if(q)add("Prowess","Demand Tribute",{tgt:String(q.id),serves:{economy:0.8},why:"Tribute from weaker "+q.name});}}
  // Diplomacy: treaties only with AI seats that would accept (and aren't already proposing to us)
  if(!RC.PHASE_REFORM)s.others.filter(aiOn).forEach(q=>{const t=aiTreatyType(p,q);if(!t)return;const theirs=aiPlanFor(q,"Diplomacy");
    if(theirs&&theirs.act==="Sign Treaty"&&String(theirs.tgt)===String(p.id))return;const ac=aiTreatyAccept(q,p,t);if(!ac.ok)return;
    const tr=t==="Trade Agreement",pc=t==="Peace Treaty";
    add("Diplomacy","Sign Treaty",{tgt:String(q.id),treaty:t,serves:{diplomacy:1,economy:tr?s.econ*0.7:pc&&!s.cash.ok?0.6:0},why:t+" with "+q.name+" ("+q.name+": "+ac.why+")"});});
  if(s.doms.includes("Cunning")&&!RC.PHASE_REFORM)s.others.forEach(q=>{const x=effPair(p.id,q.id);if(x.trade&&aiFoe(p,q))add("Diplomacy","End Treaty",{tgt:String(q.id),serves:{diplomacy:0.7},why:"turn on "+q.name+" ("+aiFoe(p,q)+")"});});
  // Domain styles: an action done the culture's way serves that priority (economy / faith / bandits) and counts ×1.3
  const ST={economy:aiStyle(p,"economy"),faith:aiStyle(p,"faith"),bandits:aiStyle(p,"bandits")},need={economy:s.econ,faith:aiFaithNeed(p,ST.faith),bandits:Math.max(s.camps?0.3:0.1,s.bthreat)};
  C.forEach(c=>{const T=aiActTags(c);c.tags=[...T];
    if(T.has("faith_gain")&&need.faith>0&&(!ST.faith.has("po_cheap")||T.has("low_costs")||T.has("holding_income")))c.serves.faith=Math.max(c.serves.faith||0,need.faith*0.8);
    ["economy","faith","bandits"].forEach(k=>{const hit=[...T].filter(t=>ST[k].has(t));if(!hit.length)return;
      c.serves[k]=Math.max(c.serves[k]||0,need[k]*0.6)*1.3;c.style=(c.style||[]).concat(hit);});});
  // Edicts reached through the other priorities: Monument (Build), Wonder (Improve), Wealth (gold), Living Saints (Faith), Vassalize (war)
  C.forEach(c=>{const e=c.serves;
    if(c.act==="Build"&&e.monuments)e.edicts=Math.max(e.edicts||0,1);
    if(e.economy>0&&s.wealth>=0.5)e.edicts=Math.max(e.edicts||0,0.6*s.wealth);
    if(e.faith>0&&s.saints>=0.6)e.edicts=Math.max(e.edicts||0,0.6*s.saints);});
  // archetype: priority and tag multipliers, the lead Domain, and the most pressing need
  const AR=aiArch(p),top=["economy","faith","bandits"].sort((x,y)=>need[y]-need[x])[0];
  C.forEach(c=>{const e=c.serves;Object.keys(e).forEach(k=>{e[k]*=(AR.prio[k]||1)*(k===top?AR.need_amp:1);});
    const tm=Math.max(1,...(c.tags||[]).map(t=>AR.tags[t]||1));c.arch=(tm>1?tm:1)*(c.dom===s.doms[0]?AR.lead:1);});
  if(!s.doms.includes("Cunning")&&!(s.stable&&s.tn.Cunning>=0.5))for(let i=C.length-1;i>=0;i--)if(C[i].dom==="Cunning")C.splice(i,1);   // Cunning cultures, or seats grown into Cunning   // only Cunning cultures act through Cunning
  // too noticed: when this bot's own Cunning or Piety Envoys are expected to be Opposed down (pass chance < 50%), it lies low —
  // those actions count half, and Industry (Build / Improve / Settle / Expand / Repair) counts more
  const noticed=["Cunning","Piety"].filter(d=>s.doms.includes(d)&&(s.pass[d]||{c:1}).c<0.5);
  if(noticed.length)C.forEach(c=>{if(noticed.includes(c.dom))c.lieLow=0.5;
    else if(c.dom==="Industry"){c.serves.holdings=Math.min(1,(c.serves.holdings||0)+0.3);c.serves.economy=Math.max(c.serves.economy||0,0.4);c.lieLow=1.15;}});
  C.forEach(c=>{const pc=s.pass[c.dom]||{net:0,c:1};c.score=Math.max(0,aiScore(c.serves,s.surv.ok)-(c.pen||0))*pc.c*c.arch*(c.lieLow||1);c.prio=aiTop(c.serves,s.surv.ok);c.net=pc.net;});
  return C.filter(c=>c.score>0).sort((x,y)=>y.score-x.score);}
// the plan: highest-scoring candidates the bot can pay for; Doubt-costing ones only above its faith floor; one per action+target
// seasonal economy: what an action adds to next Winter's bill — a built Holding's / Infrastructure's / Wonder's Winter Upkeep,
// (0 with the seasonal economy off). Muster is left out: Armies keep Bandits off the Summer income (a Winter charge on raising
// left seats with ~0.5 Armies and Pillage up).
function aiWinterAdd(p,c){const E=seasonEcon();if(!E||!c||!c.sub)return 0;const v=String(c.sub),b=p.board,W=E.holding_upkeep||{};
  if(c.act==="Build"&&v.startsWith("b:")){const n=v.slice(2),r=R[n]||{};if(NATURAL.has(n))return 0;return +W[r.type==="Monument"?"Monument":"Holding"]||0;}
  if(c.act==="Improve"&&v.startsWith("i:")){const n=v.slice(2),I=INFRA[n];if(!I||withBoard(b,()=>noUpkeepTiers()[I.tier]))return 0;return winterInfraUp(n,b);}
  if(c.act==="Improve"&&v.startsWith("w:"))return winterInfraUp(v.slice(2));
  return 0;}
function aiIntents(p){const b=p.board,C=aiCandidates(p),out=[],needs={};let gold=(seasonEcon()?Math.min(+b.treasury||0,aiCashOutlook(p).low)-aiCashMargin(p):(+b.treasury||0))-aiArch(p).reserve,po=+b.po||0,WR=aiWarReserve(p);   // seasonal economy: spend only what next Winter's bill leaves
  C.forEach(c=>{if(c.act==="Move"||c.war){needs.speed=true;needs.battle=true;}if(c.dom==="Diplomacy")needs.influence=true;});
  const floor=aiFaithFloor(p,needs);
  const hostileTo=(x,t)=>String(x.tgt||"")===String(t)&&(x.war||x.act==="Declare War");
  const noPiety=!!pietyBlocked(p);   // Wavering Devotion
  const envoyAct=c=>c.act==="Move"||((DATA.actions||{})[c.act]||{}).domain===(c.anyDom||c.dom);   // Nov 27 2026: Declare War is a Diplomacy Phase action; Demand Tribute is retired
  C.forEach(c=>{if(!envoyAct(c))return;const wa=aiWinterAdd(p,c);const wr=c.act==="Muster"?0:WR;if(c.cost&&c.cost>gold-wr)return;if(wa&&(+c.cost||0)+wa>gold-wr)return;if(c.dom==="Piety"&&noPiety&&c.act!==WAVER_ACT)return;if(envoyBlocked(p,c.dom)||actRestrict(p,c.act,c.tgt?pById(c.tgt):null).length)return;if(c.doubt&&po-c.doubt<=floor)return;if(out.some(x=>x.act===c.act&&String(x.tgt||"")===String(c.tgt||"")&&x.sub===c.sub))return;
    if(c.act==="Sign Treaty"&&out.some(x=>hostileTo(x,c.tgt)))return;if(c.act==="Declare War"&&out.some(x=>x.act==="Sign Treaty"&&String(x.tgt)===String(c.tgt)))return;   // war or a treaty with someone, not both
    gold-=c.cost;if(wa)gold-=wa;po-=c.doubt;out.push(Object.assign({},c,{floor,why:c.why+" ["+c.prio+" "+c.score.toFixed(1)+", net "+c.net+(c.style?", style: "+[...new Set(c.style)].join("/"):"")+(c.arch>1?", "+aiArch(p).name+" ×"+c.arch.toFixed(2):"")+"]"}));});
  return out;}
function aiDeclare(p){const n=personalEnvoys(p),I=aiIntents(p),pick=I.slice(0,n),c=tCurW(p);
  while(pick.length<n&&pick.length)pick.push(Object.assign({},pick[0]));                    // spare Envoys follow the top intent
  c.decl={n:{},lock:tnow()};pick.forEach(x=>c.decl.n[x.dom]=(c.decl.n[x.dom]||0)+1);
  PT(p).aiPlan={turn:tTurn(),list:pick.map(x=>Object.assign({},x,{used:false}))};
  aiNote(p,"Envoys → "+(pick.map(x=>x.dom+" ("+x.why+")").join(" · ")||"none"),true);}
// this bot's planned intent for one of its Envoys (by Domain), not yet used
function aiPlanFor(p,dom){const P=PT(p).aiPlan;return P&&P.turn===tTurn()?P.list.find(x=>!x.used&&x.dom===dom):null;}
// Perform: the planned intent for this Envoy's Domain, else any action of the Domain that passes against some target
function aiPerform(p,E){const c=tCurW(p);c.perform=c.perform||{};
  // seasonal economy: an unplanned action must leave next Winter's bill covered (its cost + the Upkeep it adds); off: no check
  const SE=seasonEcon(),bud=SE?Math.min(+p.board.treasury||0,aiCashOutlook(p).low)-aiArch(p).reserve-aiCashMargin(p):Infinity,fits=(act,sub)=>(act!=="Settle"||aiSettleNow(p))&&(act!=="Build"||!aiNeedsWard(p,sub)||aiPicked(p).wards<aiFreeWards(p))&&(!SE||(g=>g<=0||g<=bud-(act==="Muster"?0:aiWarReserve(p)))(actCost(act,sub,p).gold+aiWinterAdd(p,{act,sub})));   // Wards already promised to this turn's Builds; an action that costs no gold always fits
  const tryAct=(act,tgt,sub)=>{const T=pfTargets(E,act),t=tgt!=null?T.find(x=>x.v===String(tgt)):T.find(x=>x.ok);if(!t||!t.ok)return null;
    let s=sub||"";const sp=pfSpec(act);if(sp.sub&&s){const x=(pfSubs(p,act,t.v)||[]).find(y=>y.v===s);if(x&&x.dis)return null;}   // e.g. a Build that no longer has a free Ward
    if(sp.sub&&!s&&!sp.subOpt){const S_=pfSubs(p,act,t.v)||[];const f=S_.find(x=>!x.dis&&x.v!=="hand");if(!f)return null;s=f.v;}
    const pl_=sp.place?(sp.place(p,s)||[]).find(x=>x.auto&&!x.dis)||(sp.place(p,s)||[]).find(x=>!x.dis):null;
    return {action:act,target:t.v,sub:s,place:pl_?pl_.v:"",ts:tnow()};};
  // a planned action was budgeted when declared; other actions may have spent since, so it must still fit next Winter's bill
  const it=aiPlanFor(p,E.dom);let rec=it&&aiPfActs(p,E).includes(it.act)&&fits(it.act,it.sub)?tryAct(it.act,it.tgt,it.sub):null,why=it?it.why:"",pick=it;
  if(it)it.used=true;
  // otherwise the best-scoring candidate among the actions this Envoy may perform, then any other action that passes
  if(!rec){const acts=aiPfActs(p,E);for(const c of aiCandidates(p).filter(c=>acts.includes(c.act)&&fits(c.act,c.sub))){rec=tryAct(c.act,c.tgt,c.sub);if(rec){why=c.why+" ["+c.prio+" "+c.score.toFixed(1)+"]";pick=c;break;}}}
  const cun=aiDoms(p).includes("Cunning");
  if(!rec)for(const a of aiPfActs(p,E).filter(a=>a!=="Sign Treaty"&&a!=="Declare War"&&(a!=="Muster"||canMuster(p.board))&&(cun||actDom(a,E)!=="Cunning")&&(a!=="Move"||(()=>{const k=aiDefKeep(p);return aiMovable(p).some(x=>!k.has(x)&&aiCanGo(p,x));})())&&(a!=="Muster"||aiFallbackMuster(p)))){rec=tryAct(a,null,a==="Muster"?aiFallbackMuster(p):null);if(rec&&!fits(rec.action,rec.sub))rec=null;if(rec){why="fallback";pick=null;break;}}   // no unplanned treaties or wars
  if(!rec&&!cun&&actDom(pfActs(E)[0]||"",E)==="Cunning"){c.perform[E.id]={action:"",declined:tnow(),ts:tnow()};aiNote(p,E.dom+" Envoy: declined — not a Cunning culture");return;}
  // simulator diagnostics (globalThis.AI_DEBUG): why every option was turned down when an Envoy does nothing
  if(!rec&&globalThis.AI_DEBUG){const acts=aiPfActs(p,E),why=[];
    aiCandidates(p).slice(0,10).forEach(c=>why.push(c.act+": "+(!acts.includes(c.act)?"not an action of this Envoy":!fits(c.act,c.sub)?"budget":!tryAct(c.act,c.tgt,c.sub)?"no legal target / sub":"?")));
    pfActs(E).forEach(a=>{if(acts.includes(a)&&why.some(w=>w.startsWith(a+":")))return;
      why.push(a+" (fallback): "+(!acts.includes(a)?"once-per-phase source used":a==="Sign Treaty"||a==="Declare War"?"never a fallback":a==="Muster"&&!canMuster(p.board)?"no Muster Field":
        !cun&&actDom(a,E)==="Cunning"?"not a Cunning culture":a==="Move"&&!aiMovable(p).some(x=>aiCanGo(p,x))?"no Army can move":(r=>!r?"no legal target / sub":!fits(r.action,r.sub)?"budget":"?")(tryAct(a,null,null))));});
    (globalThis.AI_REJECTS=globalThis.AI_REJECTS||[]).push({t:tTurn(),pid:p.id,dom:E.dom,out:E.out,bud:SE?Math.round(bud):null,why});}
  if(!rec){c.perform[E.id]={skip:1,ts:tnow()};aiNote(p,E.dom+" Envoy: nothing worth performing — skipped");return;}   // Dec 23 2026: as a player's Skip button; was "let it fail" (Doubt +1), also on Works and Muster actions, which never Fail
  c.perform[E.id]=rec;let extra="";
  {const T_=PT(p),t=tTurn();if(T_.aiPick&&T_.aiPick.t!==t)T_.aiPick=null;const P_=T_.aiPick=T_.aiPick||{t,inst:{},raise:[],wards:0};
    if(rec.action==="Build"&&aiNeedsWard(p,rec.sub))P_.wards=(P_.wards||0)+1;
    const f=pfInsteadSrc(E,rec.action);if(f&&f.once)P_.inst[f.src]=envRoot(E);
    if(rec.action==="Muster"&&String(rec.sub||"").startsWith("n:"))P_.raise.push(String(rec.sub).split(":")[1]);}
  if(rec.action==="Move"){const gb=String(rec.sub||"").startsWith("gb:"),m=gb?"":aiMove(p);rec.action=gb?"Battle":aiMoveAct(m);extra=gb?" · Garrison Battle (instead of moving)":" · "+m;}
  if(String(actDom(rec.action,E))==="Prowess")aiFollowMove(p);
  if(rec.action==="Sign Treaty"&&pick&&pick.treaty){const q=pById(rec.target);if(q&&aiOn(q)){aiApplyTreaty(p,q,pick.treaty);extra=" · "+pick.treaty+" signed";}}
  aiNote(p,E.dom+" Envoy "+E.out+" → "+rec.action+(rec.target?" → "+(pById(rec.target)||{}).name:"")+" ("+why+")"+extra);}
// Support / Oppose another player's Envoy: {a, x wanted, w priority, why}. A treaty partner backs it fully; friends get more
// Influence the better they've treated this bot; foes are Opposed harder the worse it is.
function aiVoteWant(p,E){if(typeof hbPatron==="function"&&sameP(hbPatron(p),E.owner))return {a:"S",x:1,w:9,why:"mercenary of "+E.owner.name};const o=E.owner,cap=Math.max(1,voteCap(p,E.dom||"Prowess",E.council)),rel=aiRel(p,o),pl=aiOn(o)?aiPlanFor(o,E.dom):null;
  if(pl&&pl.act==="Sign Treaty"){const tq=pById(pl.tgt);
    if(tq&&sameP(tq,p))return {a:"S",x:cap,w:5,why:"treaty "+pl.treaty+" with "+o.name};
    if(tq&&(aiFoe(p,o)||aiFoe(p,tq)))return {a:"O",x:Math.min(cap,2),w:3,why:"block "+o.name+"–"+tq.name+" treaty"};
    return {a:"A",x:0,w:0,why:"not my treaty"};}
  if(effPair(p.id,o.id).war)return {a:"O",x:cap,w:4,why:"at war with "+o.name};
  if(E.dom==="Prowess"&&aiBanditThreat(o)>=0.4)return {a:"A",x:0,w:0,why:o.name+" is dealing with Bandits"};   // Bandits are everyone's problem
  const foe=aiFoe(p,o);if(foe&&!opposeBlock(p,E))return {a:"O",x:Math.min(cap,1+Math.max(0,Math.floor(-rel/3))+(edictTotal(o)>edictTotal(p)?1:0)),w:3,why:o.name+" "+foe};
  if(aiFriend(p,o))return {a:"S",x:Math.min(cap,1+Math.max(0,Math.floor(rel/3))),w:2,why:"friend "+o.name+(rel?" ("+rel+")":"")};
  if(aiLike(p,o))return {a:"S",x:1,w:1,why:"like-minded "+o.name};
  // Dec 19 2026 (designer): no default Oppose on a non-friend's Cunning / Piety Envoy (it was 1 Influence, w 0.5): Oppose only with a
  // reason (war, a foe, a treaty to block) — sims showed Cunning Envoys below Sovereign almost never sent against it
  return {a:"A",x:0,w:0,why:"no stake"};}
// an Oppose the board would turn into Abstain (opposeBlock: Industry of Peace, "No Oppose" effects) reserves no Influence: Abstain instead
function aiVoteOk(p,E,v){if(v&&v.a==="O"&&E&&E.owner){const b=opposeBlock(p,E);if(b)return {a:"A",x:0,w:0,why:"can't Oppose ("+b+")"};}return v;}
// set pre-votes on every Envoy still to come, highest priority first, within the Influence left this phase
// Tally Support (Indomitable: "Tally Phase: you may Support one of your own Prowess Envoys") comes after every vote, so a seat that
// spends its whole pool voting has nothing left for it (Dec 2 2026 trace: 0.1 Influence left at the Tally on Prowess Envoys sent
// At War). Keep back what one own Envoy of that Domain needs to Pass against the players who may Oppose it and want to (At War, or a
// grudge), when that fits within this seat's Max Influence; nothing when it can't be saved or no one would Oppose it.
function aiTallyReserve(p,R){const o=tallySupportOf(p);if(!o)return 0;const dom=String(o.dom).toLowerCase(),cap=voteCap(p,o.dom,false);
  let best=0;(R.plan||[]).filter(E=>sameP(E.owner,p)&&!E.council&&!E.fixed&&String(E.dom).toLowerCase()===dom).forEach(E=>{
    const opp=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!opposeBlock(q,E)&&(effPair(p.id,q.id).war||aiRel(p,q)<=-3))
      .reduce((a,q)=>a+Math.max(1,voteCap(q,E.dom,false)),0);
    const need=ETH.Passed-(innateInf(p,E.dom,false)-opp);if(opp&&need>0&&need<=cap)best=Math.max(best,need);});
  return best;}
function aiVoteAll(p,R){const pool=Math.max(0,(R.pool[p.id]??inflPool(p))-(R.spent[p.id]||0)),c=tCurW(p),vm=aiArch(p).vote;let room=pool-aiTallyReserve(p,R),ch=false;
  Object.keys(c.votes).forEach(id=>{const v=c.votes[id];if(v&&(v.a==="S"||v.a==="O")&&!(R.envoys||[]).some(E=>E.id===id&&voteCast(E,p)))room-=+v.x||0;});
  const W=(R.plan||[]).filter(E=>!E.council&&!sameP(E.owner,p)&&!voteCast(E,p)&&!c.votes[E.id]).map(E=>({E,v:aiVoteOk(p,E,aiVoteWant(p,E))})).sort((x,y)=>y.v.w-x.v.w);
  W.forEach(({E,v})=>{let a=v.a,x=v.a==="A"?0:Math.min(Math.max(1,voteCap(p,E.dom||"Prowess",E.council)),Math.ceil(v.x*vm),room);if(a!=="A"&&x<1){a="A";x=0;}room-=x;c.votes[E.id]={a,x,ts:tnow()};ch=true;
    if(a!=="A")aiNote(p,(a==="S"?"Support ":"Oppose ")+x+" on "+E.owner.name+"'s "+E.dom+" Envoy: "+v.why,true);});
  return ch;}

// ---- Battle Tactics: read from the battle state, not the culture ----
// Every pairing (my Tactic × theirs) is worked out with the board's own sideCalc, so Steady (a −I Tactic costs nothing),
// Unwieldy (a +I Tactic gains nothing), Blunder at low Initiative and Shields all count as they would in play.
// Utility of a pairing: Initiative edge (striking first / tying / behind) + expected hits landed − expected casualties taken,
// weighted by stance: aggressive (Prowess culture, an offensive 2H build, or out-trading the enemy) leans on damage,
// otherwise on staying in shape. Fall Back only when the battle is being lost badly. The opponent's pick is modelled the same way.
function aiTacticEval(X,tX,tO){const B=battle(),O=X==="A"?"B":"A",keep=B.rev;
  B.rev={sk:B.sk,A:X==="A"?tX:tO,B:X==="A"?tO:tX,eqA:eqCode("A"),eqB:eqCode("B")};
  let c,oc;try{c=sideCalc(X);oc=sideCalc(O);}finally{B.rev=keep;}
  const cell=(TMX[(X==="A"?tX:tO)+"|"+(X==="A"?tO:tX)]||[])[X==="A"?0:1]||{};return {c,oc,cell};}
const aiPHit=t=>Math.max(0,Math.min(1,((BT.faces||10)+1-t)/(BT.faces||10)));
const aiPFail=sv=>Math.max(0,Math.min(1,(sv-1)/(BT.faces||10)));
function aiTacticU(X,tX,tO,st){const {c,oc,cell}=aiTacticEval(X,tX,tO);if(!c||!oc)return 0;
  const dealt=c.front*aiPHit(c.toStrike)*aiPFail(oc.save),taken=oc.front*aiPHit(oc.toStrike)*aiPFail(c.save),n=Math.max(1,c.front);
  let u=st.wI*Math.sign(c.I-oc.I)+st.wD*dealt/n-st.wT*taken/n;
  if(c.blunder)u-=0.5;if(cell.strain)u-=0.3;
  if(cell.end)u+=st.losing?1.5+4*(st.esc||0):-2;                                            // Fall Back: to escape a Battle going badly (the worse, the more)
  return u;}
// the chance to win below which a side Falls Back (58_ai_temper.js sets it by culture)
function aiFallBackAt(p){return 0.3;}
function aiTacticStance(X){const B=battle(),O=X==="A"?"B":"A",{p,a}=sideArmy(B[X]),oa=sideArmy(B[O]).a,c=sideCalc(X),oc=sideCalc(O);
  const base=c&&oc?{dealt:c.front*aiPHit(c.toStrike)*aiPFail(oc.save),taken:oc.front*aiPHit(oc.toStrike)*aiPFail(c.save)}:{dealt:1,taken:1};
  const off=(p&&(aiProfile(p)||{}).prowess_coded)||((EQ.weapons[(a||{}).weapon]||{}).tags||[]).includes("2H")||base.dealt>base.taken*1.2;
  // losing: the Battle is going badly enough to Fall Back — keep the Retinues and make the attacker spend another action.
  // Bandits never Fall Back
  // the attacker (side A) chose this fight at its starting odds: it Falls Back only once the Battle goes worse than that (below
  // 70% of its starting chance, or its culture's limit if lower); a defender at its culture's limit
  const bandit=(B[X]||{}).kind==="bandit",pw=a&&oa&&(+oa.count||0)>0?aiWinChance(a,oa):1;
  B.aiP0=B.aiP0&&B.aiP0.id===B.id?B.aiP0:{id:B.id};if(B.aiP0[X]==null)B.aiP0[X]=pw;
  const fb0=p?aiFallBackAt(p):0.3,fb=X==="A"?Math.min(fb0,0.7*B.aiP0[X]):fb0;
  const losing=!bandit&&!!(a&&oa&&(((+a.count||0)*2<(+oa.count||0)&&base.taken>base.dealt)||pw<fb));
  const behind=c&&oc&&c.I<oc.I;                                                            // lower Initiative: chasing a tie or the edge matters more
  return {wI:behind?1.2:0.8,wD:off?1.3:0.8,wT:off?0.7:1.2,losing,off,esc:losing?Math.max(0,fb-pw):0};}
function aiPickTactic(X){const B=battle(),O=X==="A"?"B":"A",T=(BT.tactics||[]).filter(t=>tacOK(X,t)),TO=(BT.tactics||[]).filter(t=>tacOK(O,t));
  if(!T.length)return null;const me=aiTacticStance(X),them=aiTacticStance(O),ob=(B[O]||{}).kind==="bandit";
  // their likely pick: Bandits draw at random from their pool (never Fall Back); a player, softmax of its own utility
  // against our uniform pick — so a side that is losing is expected to Fall Back, and we pick the Tactics that stop it
  const TO_=ob?randomTacticPool(O):TO;
  const ou=TO_.map(o=>ob?0:T.reduce((t,x)=>t+aiTacticU(O,o,x,them),0)/T.length),mx=Math.max(...ou),ew=ou.map(u=>Math.exp((u-mx)/0.6)),sw=ew.reduce((a,b)=>a+b,0),pw=ew.map(e=>e/sw);
  const eu=T.map(t=>TO_.reduce((sum,o,i)=>sum+pw[i]*aiTacticU(X,t,o,me),0));
  const order=T.map((t,i)=>({t,u:eu[i]})).sort((a,b)=>b.u-a.u);
  let pick=order[0];if(Math.random()<0.25&&order.length>1){const m2=order[0].u,e2=order.map(x=>Math.exp((x.u-m2)/0.5)),s2=e2.reduce((a,b)=>a+b,0);let r=Math.random()*s2;pick=order.find((x,i)=>(r-=e2[i])<=0)||order[0];}
  const likely=TO_.map((o,i)=>({o,w:pw[i]})).sort((a,b)=>b.w-a.w)[0];
  return {t:pick.t,why:(me.off?"aggressive":"steady")+(me.losing?", losing":"")+" · expects "+likely.o+" ("+Math.round(likely.w*100)+"%) · "+order.slice(0,3).map(x=>x.t+" "+x.u.toFixed(2)).join(", ")};}
// pick for any AI side in the open Battle that hasn't picked this Skirmish
function aiBattleTick(){const B=battle();if(!B||!B.id||(B.rev&&B.rev.sk===B.sk))return false;let ch=false;B.aiPk=B.aiPk||{};
  ["A","B"].forEach(X=>{const sd=B[X];if(!sd||sd.kind==="bandit")return;const p=pById(sd.pid);if(!p||!aiOn(p)||(PICKS.key===B.id+":"+pickKey()&&(PICKS[X]||{}).picked)||B.aiPk[X]===B.id+":"+pickKey())return;
    const r=aiPickTactic(X);if(!r)return;B.aiPk[X]=B.id+":"+pickKey();blog(X+" (AI "+p.name+") picks a Tactic");aiNote(p,"Battle Tactic → "+r.t+": "+r.why,true);pickTactic(X,r.t);ch=true;});
  return ch;}

// ---- AI-only Battles (every side an AI seat or Bandits): fought at once with the board's dice, one per tick ----
// Mirrors the Battle tab's Start (Seize, arm Bandits, Pillage ends) and the simulator's fight loop; no hidden-pick round trip
// (no human is picking). A human's Battle sitting in the Battle tab is set aside and put back. The simulator runs its own loop.
// (AI_AUTO_BATTLE / AUTO_FIGHT are declared in 50_battle.js, which reads them first)
function bqSideAI(sd){if(!sd)return false;if(sd.kind==="bandit")return true;const p=pById(sd.pid);return !!p&&aiOn(p);}
function bqAiOnly(o){return !!o&&bqSideAI(o.A)&&bqSideAI(o.B);}
function aiAutoBattle(){if(!AI_AUTO_BATTLE||setupOn())return false;const o=bq().find(x=>!x.autoFail&&bqAiOnly(x));if(!o)return false;
  const keep=D.battle,name=X=>bqSideName(o[X]);D.battle=null;AUTO_FIGHT=true;let msg="";
  try{bqLoad(o);const B=battle();
    if(!sideCalc("A")||!sideCalc("B")){D.bqueue=bq().filter(x=>x!==o);msg=name("A")+" vs "+name("B")+": an Army is gone — Battle dropped";return true;}
    const sf=seizeForced()||seizeDefault();B.seize=sf!=null?sf:(o.seize||"");B.seizeSet=true;
    ["A","B"].forEach(X=>{if(B[X].kind==="bandit"){const cp=mapState().camps[B[X].camp];if(cp)armBandits(cp);}});
    ["A","B"].forEach(X=>{const sa=sideArmy(B[X]);if(sa&&sa.a&&!sa.bandit)delete sa.a.pillage;});
    B.id="ai"+Date.now().toString(36);B.sk=1;B.round=0;B.rev=null;B.rolls={};B.strk={};B.par={};B.sv={};B.rip={};B.pendCas={};B.svd={};B.pnk={};B.ripCas={};B.brk={};B.shDest={};B.clv={};B.eq1={};B.log=[];B.endRep=null;B.dice=true;
    B.start={A:sideCalc("A").a.count||0,B:sideCalc("B").a.count||0};B.A.cas=0;B.B.cas=0;B.A.rcv=0;B.B.rcv=0;blog("Battle begins (AI)");
    const alive=X=>{const a=sideArmy(B[X]).a;return !!a&&(+a.count||0)>0&&!(a.retinue&&isRouted(a));};
    const pick=X=>{let t;if(B[X].kind==="bandit")t=dieLookup(BAN.tacticTable,1+Math.floor(Math.random()*(BAN.faces||10)));else t=(aiPickTactic(X)||{}).t;
      if(!t||!tacOK(X,t)){const pool=randomTacticPool(X);t=pool.length?pool[Math.floor(Math.random()*pool.length)]:(BT.tactics||[])[0];}return t;};
    let end=null,fbWin=null;
    for(let sk=0;sk<15&&!end;sk++){
      B.rev={sk:B.sk,A:pick("A"),B:pick("B"),eqA:eqCode("A"),eqB:eqCode("B")};if(B.sk===1)B.eq1={A:B.rev.eqA,B:B.rev.eqB};
      blog("Tactics revealed — A: "+B.rev.A+" ("+B.rev.eqA+"), B: "+B.rev.B+" ("+B.rev.eqB+")");
      const cell=TMX[B.rev.A+"|"+B.rev.B]||[{},{}];
      if(!cell[0].no_combat&&!cell[1].no_combat){
        const strike=(X,O)=>{roll(X,"Strike");while(cleaveN(X))roll(X,"Cleave");const oc=sideCalc(O);if(!oc)return;if(oc.canParry)roll(O,"Parry");
          roll(O,"Save");if(oc.recThr!=null)roll(O,"Recover");if(ripN(X)){if(sideCalc(X).canParry)roll(X,"RipParry");roll(X,"RipSave");}};
        const land=()=>["A","B"].forEach(X=>{const n=pendCas(X);if(n)applyCas(X,n);});
        if(B.sk===1)["A","B"].forEach(X=>{if(alive(X)&&sideFear(X==="A"?"B":"A")){roll(X,"Fear");land();}});   // Fear: before any Strikes
        const cA=sideCalc("A"),cB=sideCalc("B"),iA=cA?cA.I:0,iB=cB?cB.I:0;
        if(iA===iB){strike("A","B");strike("B","A");land();}
        else{const [F,S2]=iA>iB?["A","B"]:["B","A"];strike(F,S2);land();if(alive(S2)){strike(S2,F);land();}}
        const pt=BT.panicThreshold||5;
        ["A","B"].forEach(X=>{const sd=B[X],c=sideCalc(X);if(!c||c.immunePanic)return;const pn=(sd.cas||0)+(c.enduring?0:(sd.rcv||0));
          if(pn>=pt&&alive(X)){roll(X,"Morale");const n=pendCas(X);if(n)applyCas(X,n);}});}
      const fb=cell[0].end||cell[1].end,fbA=B.rev.A==="Fall Back",fbB=B.rev.B==="Fall Back";
      endSkirmish();
      const aA=alive("A"),aB=alive("B");
      if(!aA||!aB)end=!aA&&!aB?"mutual":aA?"A":"B";
      else if(fb){end="fall back";fbWin=fbA===fbB?null:fbA?"B":"A";}}
    const win=end==="A"||end==="B"?end:end==="fall back"?fbWin:null,left=X=>{const a=sideArmy(B[X]).a;return a?+a.count||0:0;};
    const lost={A:Math.max(0,(B.start.A||0)-left("A")),B:Math.max(0,(B.start.B||0)-left("B"))};
    endBattle(win);
    msg=name("A")+" vs "+name("B")+": "+(win?name(win)+" wins":"no winner")+" (losses "+lost.A+" / "+lost.B+")";
    return true;}
  catch(e){o.autoFail=1;throw e;}   // left in the queue for the Battle tab, not retried every tick
  finally{AUTO_FIGHT=false;D.battle=keep;
    if(msg){["A","B"].forEach(X=>{const p=o[X]&&o[X].kind!=="bandit"?pById(o[X].pid):null;if(p)aiNote(p,"Battle "+msg);});
      const ck=[o.A,o.B].find(s=>s&&s.kind==="bandit");if(ck)bLog("Battle "+msg,ck.camp);}
    if(keep&&keep.id)loadPicks();}}

// ---- Intrigue & Tally Phase slots: answer this seat's turn so the timer doesn't run down ----
// Intrigue: pass. Tally Support (Indomitable): the cheapest Support that lifts an own Envoy to Passed or Endorsed, else pass.
// Tally Endorse (High Chancery): Endorse an own Envoy that Passed. Forgery retry: pass.
function aiSlotTurn(p,R){const c=tCurW(p),me=q=>q&&sameP(q,p);
  if(R.waiting==="intrigue"&&me(R.intrigueWho)&&!c.intrigue){c.intrigue={ts:tnow()};return true;}
  if(R.waiting==="tally-support"&&me(R.tallyWho)&&!c.tallySup){const room=Math.max(0,(R.pool[p.id]||0)-(R.spent[p.id]||0));let best=null;
    (R.tallyOpt.own||[]).forEach(E=>{const cap=Math.min(voteCap(p,E.dom,false),room);
      [ETH.Passed,ETH.Endorsed].forEach(t=>{const need=t-E.net;if(need>0&&need<=cap&&(!best||need<best.x))best={E,x:need,t};});});
    c.tallySup=best?{envoy:best.E.id,x:best.x,ts:tnow()}:{ts:tnow()};
    if(best)aiNote(p,R.tallyOpt.src+": Support "+best.x+" on own "+best.E.dom+" Envoy",true);return true;}
  if(R.waiting==="tally-endorse"&&me(R.tallyWho)&&!c.tallyEnd){const E=(R.tallyOpt.own||[]).find(x=>x.out==="Passed");
    c.tallyEnd=E?{envoy:E.id,ts:tnow()}:{ts:tnow()};if(E)aiNote(p,R.tallyOpt.src+": Endorsed "+envLabel(E));return true;}
  if(R.waiting==="tally-retry"&&me(R.tallyWho)&&!c.retryDec){c.retryDec={send:false,ts:tnow()};return true;}
  return false;}

// ---- Setup: an AI seat does its own Setup steps (Rising, faction, Deploy, Starting Holdings, check-in) ----
function aiEdgeDist(g,k){return mapEdgeDist(g,k);}
function aiClearOutlaw(p){const M=mapState(),own=terrOwners();Object.keys(M.outlaw||{}).forEach(k=>{if(M.outlaw[k]===true&&own[k]&&own[k].has(String(p.id)))delete M.outlaw[k];});}
// the Town (Dec 15 2026): on a Hill within CAPITAL_EDGE_RANGE of the edge - the map's starting-zone Hills first (they have room for the
// whole setup), as far as it can get from the Towns already placed; zones aren't seats. Then autoDeploy's Hamlet + Outlaw Country;
// a layout that raises a Setup flag is undone and the next spot tried
function aiDeploy(p){const M=mapState(),g=M.grid;if(!g)return false;const V=decodeGrid(g);
  const land=k=>{const h=V.hex[k];return !!h&&h.t!=="water"&&h.t!=="mountain"&&!terrBlocked(h.t);};
  const others=mapSetts().filter(x=>x.cell.type==="Town"&&String(x.cell.player)!==String(p.id)).map(x=>hk(x.k));
  const ce=RC.CAPITAL_EDGE_RANGE!=null?+RC.CAPITAL_EDGE_RANGE:99,tw=f=>new Set((g.start_zones||[]).filter(f).flatMap(z=>(z.towns||[]).map(x=>x.join(",")))),towns=tw(()=>true),corner=tw(z=>z.corner);   // corner: a shaped map's own corners before its spare zones
  const gap=k=>others.length?Math.min(99,...others.map(a=>hexDist(hk(k),a))):12,sm=+RC.SETTLE_MIN_RANGE||4;
  let cand=Object.keys(V.hex).filter(k=>V.hex[k].hill&&land(k)&&hexFree(k)&&aiEdgeDist(g,k)<=ce&&gap(k)>=sm)
    .map(k=>({k,s:(towns.has(k)?4:0)+(corner.has(k)?4:0)+Math.min(gap(k),12)*0.5-aiEdgeDist(g,k)*0.2+Math.random()*0.6})).sort((a,b)=>b.s-a.s);
  if(!cand.length)cand=Object.keys(V.hex).filter(k=>land(k)&&hexFree(k)&&aiEdgeDist(g,k)<=ce)   // no free Hill: the best open spot, flagged
    .map(k=>({k,s:Math.min(gap(k),12)*0.5-aiEdgeDist(g,k)*0.2+Math.random()*0.1})).sort((a,b)=>b.s-a.s);
  const bad=()=>charterFlags(p).filter(f=>/^(Setup|Settle)/.test(f)).length>0;
  const undo=k=>{const h=mapSetts().find(x=>String(x.cell.player)===String(p.id)&&x.cell.type==="Hamlet");aiClearOutlaw(p);if(h)delete M.cells[h.k];delete M.cells[k];syncMapTiers();};
  for(const c of cand.slice(0,12)){M.cells[c.k]={type:"Town",player:p.id};pinNewCell(p,c.k);syncMapTiers();
    if(!autoDeploy(p)&&!bad()){aiNote(p,"Setup: Town @ "+c.k);return true;}undo(c.k);}
  const c=cand[0];if(!c)return false;M.cells[c.k]={type:"Town",player:p.id};pinNewCell(p,c.k);syncMapTiers();autoDeploy(p);   // nothing clean: best spot, flags shown
  aiNote(p,"Setup: Town @ "+c.k+" (flagged)");return true;}
function aiSetupValue(p,n){return aiHoldValue(n);}   // a starting Holding's worth to seat p (the planner adds what its Monuments grow from)
function aiSetupHoldings(p){let ch=false;withBoard(p.board,()=>{const cap=capitalSett(),ham=S.settlements.find(s=>s.tier==="Hamlet");
    const best=L=>L.sort((a,b)=>aiSetupValue(p,b)-aiSetupValue(p,a)||Math.random()-0.5)[0];
    const fill=(s,n,opts)=>{if(!s)return;for(let got=S.placed.filter(q=>q.setup&&q.sid===s.id).length;got<n;got++){const x=best(opts().filter(o=>canPlace(o,s.id).ok&&!S.placed.some(q=>q.setup&&q.sid===s.id&&q.name===o)));if(!x)break;placeHolding(x,null,s.id);ch=true;}};
    fill(cap,+RC.SETUP_CAPITAL_PICKS||0,()=>NAMES.filter(n=>setupRawOK(n,cap.id)));
    fill(ham,+RC.SETUP_HAMLET_PICKS||0,()=>setupHamletOpts(ham));});
  return ch;}
function aiSetupTick(p){const b=p.board,a=ageRec();let ch=false;
  if(!b.culture){const used=new Set(D.players.map(q=>q.board.culture).filter(Boolean)),L=Object.keys(RC.AI_PROFILES||{}).filter(c=>!used.has(c));
    if(L.length){b.culture=L[Math.floor(Math.random()*L.length)];ch=true;}}
  if(a&&!a.rising&&!b.ageRising){const d=aiLean(p)[0]||"Industry";b.ageRising=d;ch=true;}
  if(herOn()&&!b.faction&&b.culture){const fs=[...(cultureFactions(b)||Object.keys(FAC))],fn=fs[Math.floor(Math.random()*fs.length)];
    if(fn){const pS=S;S=b;try{setFaction(fn);}finally{S=pS;}aiNote(p,"Setup: faction "+fn);ch=true;}}
  if(!setupOn())return ch;
  const st=mapSetts().filter(x=>String(x.cell.player)===String(p.id));
  if(mapState().grid&&!st.some(x=>x.cell.type==="Town")){if(aiDeploy(p))ch=true;}
  else if(mapState().grid&&hamletOn()&&!st.some(x=>x.cell.type==="Hamlet")){autoDeploy(p);ch=true;}
  const down=mapSetts().some(x=>String(x.cell.player)===String(p.id)&&x.cell.type===(hamletOn()?"Hamlet":"Town"));
  if(down&&aiSetupHoldings(p))ch=true;
  if(a&&!checkedIn(p)&&!withBoard(b,setupHoldFlags).length&&down){   // Dec 28 2026: once the Age is chosen (before it, a Rising Piety Age's Faith +1 was lost); Begin Turn 1 checks in whoever is left
    const rows=checkinFD(p);rows.forEach(r=>{if(r.side==="faith")addFaith(r.q.board,r.n);else gainDoubt(r.q.board,r.n);});
    PT(p).checkin={turn:tTurn(),fx:rows.map(checkinTxt)};ch=true;}
  return ch;}

// ---- Settle: a new Settlement the seat has no hex for yet goes on the map (RULES › Chartering Settlements: in your Reach,
// Villages on Grassland, clear of Outlaw Country). Prefers terrain none of its Settlements touch yet (new Raw Materials),
// then near the capital and away from Outlaw Country.
function aiSettleWant(p,V,k){return 0;}   // extra site score (59a_ai_warmachine.js: the troops' chain Raw Material)
// Dec 4 2026: a legal Village site under the Settle rule — Grassland, free, outside and Range OUTLAW_BUFFER_RANGE+ from Outlaw Country,
// not Mountains / Water, Range SETTLE_MIN_RANGE+ from every Settlement, in the Province or an Army's Presence (settleWhere)
function aiSettleOK(p,V,k){const M=mapState(),h=V.hex[k];if(!h||h.t!=="plains"||!hexFree(k)||M.outlaw[k]||terrainBlock(p,k,"settle"))return false;
  if(!hexNb(k).some(n=>{const x=V.hex[n];return !!x&&x.t==="plains"&&hexFree(n);}))return false;   // Dec 15 2026: room for its Ward (Grassland within Range 1)
  const ob=+RC.OUTLAW_BUFFER_RANGE||0;if(ob>0&&Object.keys(M.outlaw).some(o=>hexDist(hk(o),hk(k))<ob))return false;return !settleWhere(p,k);}
// Dec 10 2026: a Settle planned at Declare (or a spare Envoy copying it) is checked again when performed: under the Era cap now,
// no Village of this seat still waiting for its hex, and a legal site free (was: a second Settle went over the cap or found no site)
function aiSettleNow(p){const b=p.board,cap=withBoard(b,()=>eraCap("max_settlements"));if(cap!=null&&settCount(b)>=cap)return false;
  if(mapState().grid&&(b.settlements||[]).some(s=>s.tier!=="Hamlet"&&!settHex(p,s)))return false;return aiHasSettleSite(p);}
// does the seat have any legal Village site now (cached per turn, phase and map pieces): no site, no Settle action
const AI_SSITE={};
function aiHasSettleSite(p){const M=mapState(),g=M.grid;if(!g)return true;const key=[tTurn(),(D.tbl||{}).phase,p.id,Object.keys(M.cells).length,mapArmies().map(x=>x.k).join("|")].join(":");
  if(AI_SSITE[key]!=null)return AI_SSITE[key];const V=decodeGrid(g);return AI_SSITE[key]=Object.keys(V.hex).some(k=>aiSettleOK(p,V,k));}
function aiPlaceSetts(p){const M=mapState(),g=M.grid;if(!g)return false;const b=p.board;
  const un=(b.settlements||[]).filter(s=>!settHex(p,s));if(!un.length)return false;
  const V=decodeGrid(g),cap=(b.settlements||[]).find(s=>s.capital),capK=cap?settHex(p,cap):null,OL=Object.keys(M.outlaw);
  let ch=false;
  un.forEach(s=>{const mine=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>x.k);
    const seen=new Set();mine.forEach(k=>hexNb(k).concat([k]).forEach(n=>{const h=V.hex[n];if(h)seen.add(h.t+(h.hill?"+hill":""));}));
    let best=null;
    Object.keys(V.hex).forEach(k=>{if(!aiSettleOK(p,V,k))return;
      M.cells[k]={type:s.tier,player:p.id,sid:s.id};const bad=charterFlags(p).some(f=>f.indexOf("@ "+k+" ")>=0||f.endsWith("@ "+k));delete M.cells[k];if(bad)return;
      const fresh=new Set();hexNb(k).concat([k]).forEach(n=>{const h=V.hex[n];if(!h)return;const t=h.t+(h.hill?"+hill":"");if(!seen.has(t))fresh.add(h.t);});
      const ol=OL.length?Math.min(...OL.map(o=>hexDist(hk(o),hk(k)))):99;
      const sc=[...fresh].reduce((t,x)=>t+(x==="mountain"?3:x==="plains"?0:2),0)-(capK?hexDist(hk(k),hk(capK))*0.3:0)-(ol<=3?1.5:0)+aiSettleWant(p,V,k)+Math.random()*0.05;
      if(!best||sc>best.sc)best={k,sc};});
    if(best){M.cells[best.k]={type:s.tier,player:p.id,sid:s.id};clashHex(p,s.id,best.k);syncMapTiers();aiNote(p,(s.name||s.tier)+" placed @ "+best.k);ch=true;}});
  return ch;}
// High Quartermaster ("Each Empire Phase: one of your Armies Reinforces N Retinues"): the fielded Army furthest below its cap, the
// dearer Retinue on a tie; an Army still mustering only when none is fielded
function aiStartReinforce(p){let n=0;anyMatch(p.board,"start_reinforce").forEach(m=>{const key="reinf:"+m.n,N=+m.m[1]||0;
  const gap=a=>armyCapOf(a)-(+a.count||0),cost=a=>+((EQ.retinues[a.retinue]||{}).cost)||0,A=(p.board.armies||[]).filter(a=>gap(a)>0);
  const pick=(A.some(a=>(+a.count||0)>0)?A.filter(a=>(+a.count||0)>0):A).sort((x,y)=>gap(y)-gap(x)||cost(y)-cost(x))[0];
  if(pick){const k=startReinforce(p,key,pick.id,N);if(k){aiNote(p,m.n+": "+(pick.label||("Army "+pick.id))+" Reinforces "+k);n++;}}});return n>0;}
// ---- the tick: run whatever the AI seats owe in the current phase; true if anything changed ----
function aiTick(){if(!D.started&&!TB().begun)return false;if(!aiDriver())return false;
  const ph=tPhase();let ch=false;
  if(setupOn())seated().filter(aiOn).forEach(p=>{try{if(aiSetupTick(p))ch=true;}catch(e){console.warn("ai setup",e);}});
  seated().filter(aiOn).forEach(p=>{
    if(!setupOn()&&ph==="empire"&&aiStartReinforce(p))ch=true;
    if(!setupOn()&&aiPlaceSetts(p))ch=true;
    if(!setupOn()&&ph==="rest"&&aiRetire(p))ch=true;
    if(aiOutfit(p))ch=true;
    if(ph==="rest"&&(p.board.dp||0)>0&&aiSpendDP(p))ch=true;
    if(ph==="council"&&!councilDomNow()&&TB().phaseTs&&!isSpring()&&!tCur(p).council){const c=aiCouncilPick(p);tCurW(p).council={dom:c.dom,ts:tnow()};aiNote(p,"Council vote → "+c.dom+": "+c.why,true);ch=true;}
    if(ph==="envoy"&&TB().phaseTs&&!springDiplo()&&!(tCur(p).decl||{}).lock){aiDeclare(p);ch=true;}
    if(TB().phaseTs&&dsOn()&&aiDiploStep(p))ch=true;});
  try{if(aiBattleTick())ch=true;}catch(e){console.warn("ai battle",e);}
  try{if(aiNegTick())ch=true;}catch(e){console.warn("negotiate",e);}
  try{if(boardSiegesDue())ch=true;}catch(e){console.warn("sieges due",e);}
  try{if(aiAutoBattle())ch=true;}catch(e){console.warn("ai auto battle",e);}
  if((ph==="envoy"||ph==="council")&&TB().phaseTs){const R=tSim();
    seated().filter(aiOn).forEach(p=>{aiLearn(p,R);
      if(aiVoteAll(p,R))ch=true;
      if(aiSlotTurn(p,R))ch=true;
      });
    // Each AI Envoy performs in resolve order, after the earlier ones of its Domain (resolveBefore, Dec 24 2026); one whose Build is a
    // Monument / Wonder that an earlier Envoy still to perform could also build waits for it (AI_CWAIT: until that Envoy has performed)
    for(let g=0;g<80;g++){if(autoRes())tApply(R);
      const E=resolveQueue(R).find(E=>{const p=E.owner;if(!aiOn(p)||!(E.out==="Passed"||E.out==="Endorsed")||((tCur(p).perform||{})[E.id]))return false;
        const ahead=resolveBefore(R,E);if(ahead&&!aiOn(ahead)&&atTable().some(q=>sameP(q,ahead)))return false;   // a person with the higher Standing goes first
        const w=AI_CWAIT[E.id];if(!w)return true;const E1=resolveQueue(R).find(x=>x.id===w);return !(E1&&!((tCur(E1.owner).perform||{})[E1.id]));});
      if(!E)break;const p=E.owner;aiPerform(p,E);ch=true;delete AI_CWAIT[E.id];
      const rec=(tCur(p).perform||{})[E.id],cw=rec&&rec.action?contestWait(R,E,rec.action,rec.sub):null;
      if(cw){delete tCurW(p).perform[E.id];AI_CWAIT[E.id]=cw.E.id;aiNote(p,contestMsg(cw));}}
    if(ch&&autoRes())tApply(R);}
  return ch;}
let AI_BUSY=false;const AI_CWAIT={};
function aiAfterRender(){if(AI_BUSY||ctReading())return;AI_BUSY=true;try{if(aiTick()){save();setTimeout(()=>{AI_BUSY=false;render();},0);return;}}catch(e){console.warn("ai",e);}AI_BUSY=false;}
// seat control: Player / AI / Hard AI / Trained AI (PT.aiLevel; 56_ai_hard.js, 59zzzzzzzzzzzzz_ai_trained.js) and its style, Domain / Culture (PT.aiStyle)
DO.ailevel=(el,e)=>{if(e)e.stopPropagation();const p=pOf(el);if(!p)return;const v=el.value;PT(p).ai=!!v;PT(p).aiLevel=v==="hard"||v==="trained"?v:"";PT(p).aiStyle=PT(p).aiLevel?PT(p).aiStyle||"domain":"";if(!PT(p).ai)delete PT(p).aiDP;rlCommit();};
DO.aistyle=(el,e)=>{if(e)e.stopPropagation();const p=pOf(el);if(!p)return;PT(p).aiStyle=el.value==="culture"?"culture":"domain";PT(p).aiHardStrat=null;rlCommit();};
DO.aiseat=(el,e)=>{if(e)e.stopPropagation();const p=pOf(el);if(!p)return;PT(p).ai=el.checked;if(!el.checked)delete PT(p).aiDP;rlCommit();};
