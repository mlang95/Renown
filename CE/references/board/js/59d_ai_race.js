// ---- Domain race (Nov 27 2026) -----------------------------------------------------------------------------------------------
// A culture with AI_RACE.minDoms+ Domains orders its lean (aiLean: the Domain it pushes first, second …) by the Sovereign races it can
// win, in place of a random order fixed at the start of the game. Sovereign Standing scores only for the first player to reach it
// in a Domain, so a point put towards a Sovereign a rival reaches first buys no Edict. hu1 (3260 heads-up games): 3-4 Domain
// cultures sank 2.5-5.3 points a game into Domains the rival reached 10 in first (Sarkopekt 1.2 races lost a game); Trusteki
// reached Sovereign Industry first in 40 of 40 games against Voldrastel.
//   race   for each of its Domains, its turns to Sovereign (its gap, after the Domains ordered before it) against the nearest rival's
//          (that rival's gap over its rate: 1 for the highest of its culture's Domains still below Sovereign — the one it is
//          visibly pushing; 1/k for its other k culture Domains; AI_RACE.offRate outside them; 0 once a rival is Sovereign there)
//   order  Domains it wins, soonest first (the lead it is already pushing stays first while it still wins it), then those already
//          Sovereign, then those it would lose (closest race first)
//   lost   a Domain it would lose isn't pushed past Established for the Sovereign Edict or "culture Domains"; the Standings a
//          Monument chain needs (aiChainStand, the troops' chain, the next Monument) still go on, Sovereign included
// The lean feeds the rest of the AI: aiPlan weighs each Monument's Domain points by lean (a Monument in Domains it wins comes
// sooner), 59c's lead Domains to Established, the Council vote, "N Established" picks. Public information only: culture Domains and
// Domain values. Hard seats (56_ai_hard.js) keep their own strategy. Knobs: AI_RACE (AI_RACE_OVERRIDE / env AI_RACE as JSON).
// Nov 27 2026: minDoms 3. mon_on vs mon_off (420 paired heads-up games, minDoms 2): 3-4 Domain cultures gained (Ossensteins +16 pts
// win, Astravantheliad +12, Cailendroffs +5, Sarkopekt +5; races lost about halved) but Madekites -14 and Belvareth -12 lost wins.
const AI_RACE={on:1,mode:"mon",minDoms:3,offRate:0.35};
function aiRaceCfg(){return Object.assign({},AI_RACE,globalThis.AI_RACE_OVERRIDE||{});}
const aiRaceOn=p=>!!aiRaceCfg().on&&!!aiProfile(p)&&aiDoms(p).length>=(+aiRaceCfg().minDoms||2)&&!(typeof aiHard==="function"&&aiHard(p));
// a rival's turns to Sovereign in Domain d
function aiRivalETA(q,d){const g=Math.max(0,SOV-aiDv(q,d));if(!g)return 0;const ds=aiDoms(q);
  if(!ds.includes(d))return g/(+aiRaceCfg().offRate||0.35);
  const lead=ds.filter(x=>aiDv(q,x)<SOV).sort((x,y)=>aiDv(q,y)-aiDv(q,x))[0];return d===lead?g:g*Math.max(1,ds.length);}
let AI_RACE_C={};
function aiRace(p){const b=p.board,key=tTurn()+"|"+tPhase()+"|"+JSON.stringify(b.domains||{});const c=AI_RACE_C[p.id];if(c&&c.key===key)return c.v;
  const ds=aiDoms(p),gap=d=>Math.max(0,SOV-aiDv(p,d)),riv=D.players.filter(q=>!sameP(q,p));
  const eta=d=>riv.length?Math.min(...riv.map(q=>aiRivalETA(q,d))):Infinity;
  const done=ds.filter(d=>!gap(d)),left=ds.filter(d=>gap(d)>0),win=[],prev=(PT(p).aiRaceV||{}).win||[];let t=0;
  // the lead it is already pushing stays first while it still wins it
  const pl=prev[0];if(pl&&left.includes(pl)&&gap(pl)<=eta(pl)){win.push(pl);t=gap(pl);left.splice(left.indexOf(pl),1);}
  for(;;){const w=left.map(d=>({d,me:t+gap(d),them:eta(d)})).filter(x=>x.me<=x.them).sort((x,y)=>x.me-y.me)[0];if(!w)break;
    win.push(w.d);t=w.me;left.splice(left.indexOf(w.d),1);}
  const lost=left.sort((x,y)=>(gap(x)-eta(x))-(gap(y)-eta(y)));
  const v={order:win.concat(done,lost),win,lost:new Set(lost),why:Object.fromEntries(ds.map(d=>[d,{me:gap(d),them:+eta(d).toFixed(1)}]))};
  PT(p).aiRaceV={win:win.slice(),lost:lost.slice()};AI_RACE_C[p.id]={key,v};return v;}
const aiRaceSov=p=>aiTOn()&&aiRaceOn(p)&&aiRaceCfg().mode==="sov";
{const _lean=aiLean;aiLean=function(p){const L=_lean(p);if(!aiRaceSov(p))return L;const o=aiRace(p).order;
  const x=PT(p);if(x.aiLean)x.aiLean.d=o.slice();return o;};}
// a lost race isn't pushed past Established for the Edict or "culture Domains"; Monument / troop chain Standings are kept
{const _g=aiStandGoals;aiStandGoals=function(p){const G=_g(p);if(!aiRaceSov(p))return G;const lost=aiRace(p).lost;if(!lost.size)return G;
  return G.filter(g=>{const m=/^Edict: Sovereign (\w+)/.exec(String(g.why||""));return !(m&&lost.has(m[1]));})
    .map(g=>/^culture Domains/.test(String(g.why||""))?Object.assign({},g,{steps:g.steps.filter(s=>!(lost.has(s.dom)&&s.th>EST))}):g)
    .filter(g=>g.steps.length);};}
// the Standing in progress is dropped when it pushes a lost Domain past Established for one of those goals
{const _pk=aiPickDomain;aiPickDomain=function(p){const tg=PT(p).aiDP;
  if(aiRaceSov(p)&&tg&&tg.th>EST&&aiRace(p).lost.has(tg.dom)&&/^(Edict: Sovereign|culture Domains)/.test(String(tg.why||"")))delete PT(p).aiDP;
  return _pk(p);};}
// ---- mode "mon" (Nov 27 2026): the Monuments it can win choose the Domains ------------------------------------------------------
// race_on vs race_off (mode "sov" above, 424 paired heads-up games): Voldrastel / Belvareth / Madekites won more, but 3-4 Domain
// cultures lost Monument Edicts (Astravantheliad 1.77 -> 1.20, Ossensteins 1.91 -> 1.41) — the Domains were picked by points to
// Sovereign and the Monument plan followed. User: it should assess which Monument of a Domain it can / should build. Mode "mon" uses
// the hard AI's planner (56_ai_hard.js 1-3) for these seats: every split of the points it can still gain is scored by the Monuments
// it opens (each one's unlock and the Holdings on its line), weighted by the chance of finishing before the game ends and before a
// rival nearer the same Monument, and by culture fit (its listed Monuments first), plus the Sovereign Standing Edicts it reaches first;
// the strategy is kept unless another scores AI_HARD.keep x better. Then:
//   Monument chains  aiHardPlan: the Monuments the strategy opens, nearest first; a rival nearer the same one pushes it down
//   lean             the strategy's Domains, highest target first (Council vote, "N Established" picks, 59c's lead Domains)
//   Domain Points    first the urgent goals (economy, Bandits, a Public Order crisis Doubt match, the troops' chain: 59c), then the
//                    strategy (a chain's next blocked Holding, the Sovereign races, the rest of its targets), then 55_ai.js's goals
// The rest of the seat (temperament, war, Envoys, Builds) is the normal AI.
const aiRaceMon=p=>aiTOn()&&aiRaceOn(p)&&aiRaceCfg().mode==="mon"&&typeof aiHardStrat==="function";
{const _plan=aiPlan;aiPlan=function(p){return aiRaceMon(p)?aiHardPlan(p):_plan(p);};}
// a Sovereign race is judged at the rate the rival is visibly pushing that Domain (aiRivalETA), not its gap alone: hard-AI scoring
// tied Voldrastel with Trusteki for Sovereign Industry at 9 points each, and Trusteki puts every point there
// (less half a turn: a tie with a rival pushing that Domain counts as behind — split points lose a tie)
{const _sr=aiHardSovRival;aiHardSovRival=function(p,q,d){return aiRaceMon(p)?aiRivalETA(q,d)-0.5:_sr(p,q,d);};}
{const _lean=aiLean;aiLean=function(p){if(!aiRaceMon(p))return _lean(p);const A=aiHardStrat(p).A;
  const o=DOMAINS.slice().sort((x,y)=>(A[y]||0)-(A[x]||0)||aiDv(p,y)-aiDv(p,x)),x=PT(p);if(!x.aiLean||x.aiLean.c!==p.board.culture)_lean(p);if(x.aiLean)x.aiLean.d=o.slice();return o;};}
{const _pk=aiPickDomain;aiPickDomain=function(p){if(!aiRaceMon(p))return _pk(p);const b=p.board;
  const urgent=aiStandGoals(p).filter(g=>/^(economy|Bandits|stop |troops: )/.test(String(g.why||"")));
  for(const g of urgent){if(/^stop /.test(String(g.why||""))&&(+b.po||0)>aiDomCfg().matchPO)continue;
    const st=g.steps.slice().sort((x,y)=>x.th-y.th).find(s=>!aiHas(b,s));if(st){PT(p).aiDP=null;return {dom:st.dom,why:st.tier+" "+st.dom+" for "+g.why};}}
  const c=aiHardPickDomain(p);if(c){PT(p).aiDP=null;return c;}return _pk(p);};}
// ---- Domain Point budget (Nov 27 2026; every AI seat) --------------------------------------------------------------------------
// A player gains DOMAIN_MAX Domain Points over the game (none once Renown is at RENOWN_MAX, one per turn), and a Domain value only
// does something at a Standing (Rising / Established / Sovereign) or where it is compared with another player's ("a player with a
// lower Cunning value", Grand Vizier's "if your Cunning value is higher", One True Gospel's lower Piety). smoke_race: Voldrastel's
// last point took Industry 3 -> 4 towards an Established it had no points left to reach. Now:
//   - a Standing step (or a Doubt match) the remaining points can't reach isn't started (aiStandGoals) or kept (aiPickDomain)
//   - a point no Standing can use goes where a value comparison is in play (any player's active Domain effect or Holding naming
//     "lower / higher <Domain> value"): the Domain with the smallest gap up to a rival at or above this seat's value
AI_RACE.budget=1;
function aiDPLeft(p){const b=p.board,have=+b.dp||0;if((D.renown||1)>=(+RC.RENOWN_MAX||30))return have;
  const turnsLeft=Math.max(0,(+RC.GAME_TURN_LIMIT||50)-tTurn()),per=DATA.dpPerTurn??1;
  return have+Math.max(0,Math.min((+RC.DOMAIN_MAX||Infinity)-dpGained(p),turnsLeft*per));}
const AI_CMP_RE=/(?:lower|higher) (Industry|Prowess|Cunning|Piety) value|(Industry|Prowess|Cunning|Piety) value is (?:higher|lower)/gi;
function aiCmpDomains(){const S_=new Set(),scan=t=>{let m;AI_CMP_RE.lastIndex=0;while((m=AI_CMP_RE.exec(String(t||""))))S_.add(m[1]||m[2]);};
  D.players.forEach(q=>{dbActive(q.board).forEach(x=>scan(x.text));(q.board.placed||[]).forEach(x=>{if(!x.fac)scan((R[x.name]||{}).innate_raw||(R[x.name]||{}).innate);});});
  return S_;}
function aiCmpPick(p){const C=aiCmpDomains(),me=d=>aiDv(p,d);let best=null;
  C.forEach(d=>{if(me(d)>=SOV)return;D.players.forEach(q=>{if(sameP(q,p))return;const g=aiDv(q,d)-me(d);if(g<0)return;
    if(!best||g<best.g)best={dom:d,g,why:"value check: "+d+" "+me(d)+" vs "+q.name+" "+aiDv(q,d)};});});
  return best;}
{const _g=aiStandGoals;aiStandGoals=function(p){const G=_g(p);if(!aiTOn()||!aiRaceCfg().budget)return G;const left=aiDPLeft(p);
  return G.map(g=>Object.assign({},g,{steps:g.steps.filter(s=>(+s.th||0)-aiDv(p,s.dom)<=left)})).filter(g=>g.steps.length);};}
{const _pk=aiPickDomain;aiPickDomain=function(p){if(!aiTOn()||!aiRaceCfg().budget)return _pk(p);const tg=PT(p).aiDP;
  if(tg&&(+tg.th||0)-aiDv(p,tg.dom)>aiDPLeft(p))delete PT(p).aiDP;
  const c=_pk(p);if(!/^nothing needed/.test(String(c.why||"")))return c;
  const k=aiCmpPick(p);return k?{dom:k.dom,why:k.why+" (no Standing within the "+aiDPLeft(p)+" points left)"}:c;};}
