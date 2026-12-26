// ---- Planner AI (Dec 24 2026, designer: "start the ai") ----------------------------------------------------------------------
// Skill PT(p).aiLevel "planner" = the Hard AI with a build schedule on top. Every other seat plays exactly as before.
// Why (AI_PLANNING_LOG.md): a Hard seat finishes a Monument 6.5 turns (RPG 9.3) after its Standing is met, builds 1.5 Holdings a turn off that
// Monument's line meanwhile and 0.35 on it, fills the Wards its own lines need, and changes its lead Monument about 3 times a game.
//   seq    the Monuments it means to finish, in order: Domain Points, Builds, Wards and Build Timers are counted once across the whole
//          list, so lines that share Holdings or Standings come out nearer together. Rivals nearer a Monument count against it
//   boost  a Holding off the list goes first when the whole list comes out sooner with it: Build Timer cuts and income are re-timed
//   lift   the next open step of that list is Built first; a damaged Holding on it is Repaired first
//   gold   nothing off the list is bought if it would leave the list's next step unpaid
//   holdM  the same for Muster, while no rival at hand would beat what it has
//   guard  a bordering rival's best Army would beat everything it has at home: raise or Reinforce first (0 = off, else the win chance)
//   save   at war (or under that threat) with no Army: raising one comes first, next Winter's bill doesn't hold it back, and nothing else is bought
//          if it leaves less than an Army costs. Without it a seat with 13,500 gold judged it couldn't afford an Army and Built instead
//   insure from turn 3, a seat with no Army within wreach turns' March of a culture of this war temper or more counts as needing one, war or not (0 = off)
//   match  Armies wanted = this times the Retinues of the strongest rival that could March here within wreach turns, in full Armies (the Era's cap holds;
//          raised only while next Winter's bill stays covered)
//   sett   a new Settlement (under the cap, with a site) scores at least this times the best action
//   lwar   with lateN turns or fewer left, a seat of war temper lateWar or more that is at peace declares War, at this times its best action's score, on the
//          rival in reach it should beat (AI_WAR_EDGE, home safe) that holds the most Monuments, foe or not, and raises Armies to the Era's cap (0 = off);
//          at war with such a rival, its march on them scores as much
//   mem    a Domain whose Edicts were voted down 1 / 2 / 3+ turns running passes less often than the vote forecast says (252 games, Dec 25 2026: 0.55 / 0.48 / 0.35
//          of its usual rate at the same forecast; another Domain passes about twice as often): its chance is cut by that, fading 15% a turn (0 = off)
//   king   gold for Wealth is planned to the end of the game: once Treasury + income - what its open lines cost reaches the price, nothing off
//          its lines is bought that would drop it below the price again (what a Holding earns by the end is counted, aiPlnEarn)
//   near   its open steps rank by how few steps their Monument still needs, not by the plan's order
//   dp     Domain Points follow the list: a line's blocked Holding, then the Monument's own Standing, one Monument at a time
//   setup  the starting Holdings are ones the list's first Monuments grow from
// Culture rules stay: one-Domain cultures, Domain caps, seat styles, avoided Monuments, emergencies, home defence.
//   list   1 = the list above; 0 = the seat's own plan (Hard's, or Trained's with its weights), in its own order, and everything else on top of that
//   from   list, lift and gold start on this turn: the seat grows first, then plays to the list
//   tidy   arms chains wait behind the plan unless the culture makes war or Bandits are close
// Knobs: AI_PLN_DEF, RC.AI_PLANNER, then the seat's own (PT(p).aiTW, which may also carry the Trained AI's weights).
const AI_PLN_DEF={on:1,
  // on: what is left after the tests of Dec 25 2026 (AI_PLANNING_LOG.md)
  gold:1,match:1,matchW:1.05,wreach:3,sett:1.05,save:1,guard:0.6,guardLift:1.35,guardN:2,insure:2,lwar:1.1,lateN:13,lateWar:1,
  // off: no gain in those tests, or a loss
  list:0,from:0,tidy:0,lift:0,boost:0,stray:1,repair:0,dp:0,setup:0,setupW:0,cutW:0,ind:0,holdM:0,king:0,kingHold:0.05,near:0,mem:0,
  // how the list and the gold plan are worked out
  rate:1.4,depth:7,tries:6,root:4,reach:5,late:0.6,keep:1.12,sovW:0.8,inc:0.7,gshare:0.6,boostN:6,step:0.05,par:4,edict:1.15,gear:0.9};
const aiPlnPlan0=aiPlan,aiPlnStrat0=aiHardStrat;   // the seat's own plan, before this file
const aiPln=p=>!!(p&&p.board&&PT(p).aiLevel==="planner");
function aiPlnCfg(p){const C=Object.assign({},AI_PLN_DEF,RC.AI_PLANNER||{},globalThis.AI_PLN_OVERRIDE||{},(p&&PT(p).aiTW)||{});if(tTurn()<(+C.from||0)){C.list=0;C.lift=0;C.gold=0;}return C;}
{const _h=aiHard;aiHard=function(p){return _h(p)||aiPln(p);};}
{const _t=aiTW;aiTW=function(p){return aiPln(p)?PT(p).aiTW||null:_t(p);};}
{const _n=aiChainsN;aiChainsN=function(p){return aiPln(p)&&+aiPlnCfg(p).list?+aiPlnCfg(p).par||4:_n(p);};}
// the arms chain waits behind the list unless the culture makes war or Bandits are close
{const _k=aiSeatKnobs;aiSeatKnobs=function(p,k){const v=_k(p,k);return aiPln(p)&&k==="path"&&+aiPlnCfg(p).tidy&&!((+aiTemper(p).war||0)>=3)?Object.assign({},v,{gearAt:aiPlnCfg(p).gear}):v;};}
{const _g=aiGearFirstOk;aiGearFirstOk=function(p){return _g(p)&&(!aiPln(p)||!+aiPlnCfg(p).tidy||(+aiTemper(p).war||0)>=3||aiBanditThreat(p)>=0.6);};}
{const _x=aiExtraChains;aiExtraChains=function(p){const L=_x(p);return aiPln(p)&&+aiPlnCfg(p).tidy?L.map(x=>x.first&&!aiHomeThreats(p).length?Object.assign({},x,{first:false}):x):L;};}

// 1 · the list
const AI_PLN_C={};
const aiPlnBuilt=b=>(b.placed||[]).filter(x=>!x.setup&&!x.fac&&x.sid!=null).length;
function aiPlnSeq(p){const b=p.board,key=[tTurn(),(b.placed||[]).map(q=>q.name+(q.bt>0?"*"+q.bt:"")+(q.dmg?"!":"")).join(","),JSON.stringify(b.domains||{}),b.dp||0,(b.settlements||[]).map(s=>s.tier).join(","),D.players.map(q=>(q.board.placed||[]).length).join(",")].join("|"),c0=AI_PLN_C[p.id];
  if(c0&&c0.key===key)return c0.v;
  const C=aiPlnCfg(p),cur=aiHardCur(p),G=aiHardGoals(p),left=aiHardDPLeft(p),dp0=+b.dp||0,TL=aiHardTurnsLeft(),t=tTurn(),rate=(6*C.rate+aiPlnBuilt(b))/(6+Math.max(0,t-1)),free=aiFreeWards(p);
  const mine=new Set((b.placed||[]).map(x=>x.name)),solo=aiSoloDom(p),own=solo&&+aiSoloCfg().mons&&aiSoloOpen(solo)?solo:null,avoid=aiMonPrefs(p).avoid,styled=aiStyled(p),HC=aiHardCfg();
  const rivals=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)),bt={},gc={},gcost=s=>gc[s.n]!=null?gc[s.n]:gc[s.n]=+actCost(s.k==="h"?"Build":"Improve",(s.k==="h"?"b:":"i:")+s.n,p).gold||0,tr=Math.max(0,+b.treasury||0),income=aiTurnIncome(b),time=n=>bt[n]!=null?bt[n]:bt[n]=withBoard(b,()=>+pursuitBuildTime(n)||0);
  const items=aiHardMons().map(m=>{const x=G[m];if(!x||mine.has(m)||x.taken||x.noRaw||avoid.includes(m)||(own&&!aiOwnMon(m,own)))return null;
    const st=x.g.h.concat(x.g.i).filter(s=>s.st!=="done").map(s=>({n:s.n,st:s.st,k:s.k,bt:s.st==="building"?+((/(\d+)/.exec(s.why||"")||[])[1])||1:s.k==="h"?time(s.n):2,cost:s.st==="building"?0:gcost(s),root:s.k==="h"&&!!(R[s.n]||{}).root&&s.st!=="building",reach:/in Reach/.test(s.why||"")}));
    const rv=Math.min(99,...rivals.map(q=>aiHardRival(q,m)).filter(v=>v!=null));
    return {t:m,g:x.g,nd:x.nd,st,fit:aiHardFit(p,m),rv};}).filter(Boolean);
  // Sovereign first in a Domain pays Renown once: worth it while nobody holds it and this seat gets there no later than the nearest rival
  const sovOpen=d=>cur[d]<SOV&&!D.players.some(q=>((q.board.edictLog||{})["Sovereign Standing"]||[]).includes(d)||(!sameP(q,p)&&aiDv(q,d)>=SOV)),near=Object.fromEntries(DOMAINS.map(d=>[d,Math.min(99,...rivals.map(q=>SOV-aiDv(q,d)))]));
  const need=(A,nd)=>{const B=Object.assign({},A);Object.keys(nd.need).forEach(d=>B[d]=Math.max(B[d],nd.need[d]));
    nd.any.forEach(x=>{const h=DOMAINS.filter(d=>B[d]>=x.th).length;if(h<x.n)DOMAINS.filter(d=>B[d]<x.th&&aiDomCap(p,d)>=x.th).sort((u,v)=>B[v]-B[u]).slice(0,x.n-h).forEach(d=>B[d]=x.th);});return aiHardMet(B,nd)?B:null;};
  const E={cut:0,inc:0};
  const step=(S0,m)=>{const A=need(S0.A,m.nd);if(!A||DOMAINS.some(d=>A[d]>S0.A[d]&&A[d]>aiDomCap(p,d))||(styled&&!aiShapeOk(p,A,cur)))return null;
    const dp=DOMAINS.reduce((s,d)=>s+A[d]-cur[d],0);if(dp>left)return null;
    const nw=m.st.filter(s=>!S0.have.has(s.n)),n=S0.n+nw.filter(s=>s.st!=="building").length,roots=S0.roots+nw.filter(s=>s.root).length,mon=nw.find(s=>s.n===m.t),tm=x=>x.st==="building"?x.bt:Math.max(0,x.bt-E.cut),lat=nw.reduce((s,x)=>s+(x===mon?0:tm(x)),0),gold=S0.gold+nw.reduce((s,x)=>s+x.cost,0);
    const wait=Math.max(0,dp-dp0),gw=Math.max(0,gold-tr)/Math.max(500,(income+E.inc)*C.gshare),fin=Math.max(wait,n/rate,gw,lat)+(mon?tm(mon):0)+(roots>free&&nw.some(s=>s.root)?C.root:0)+(nw.some(s=>s.reach)?C.reach:0);if(fin>TL-1)return null;
    const est=Math.max(wait,n*HC.stepTurns),race=m.rv<est-2?HC.raceLose:m.rv<=est+2?HC.raceClose:1;
    let w=m.fit*race;DOMAINS.forEach(d=>{if(A[d]>=SOV&&S0.A[d]<SOV&&sovOpen(d))w+=C.sovW*(wait<near[d]?1:wait===near[d]?0.6:0.2);});
    const bn=Math.max(wait,n/rate,gw),v=w*(1-C.late*fin/TL);
    return {A,n,roots,bn,gold,have:new Set([...S0.have,...nw.map(s=>s.n)]),L:S0.L.concat([{t:m.t,g:m.g,nd:m.nd,A,fin:Math.round(fin*10)/10,v}]),v:S0.v+v,r:v/Math.pow(Math.max(0.5,bn-S0.bn),C.inc)};};
  const st0={A:cur,n:0,roots:0,bn:0,gold:0,have:new Set(),L:[],v:0},next=S_=>items.filter(m=>!S_.L.some(x=>x.t===m.t)).map(m=>step(S_,m)).filter(Boolean).sort((x,y)=>y.r-x.r);
  const run=S_=>{let s=S_;for(let i=s.L.length;i<C.depth;i++){const x=next(s)[0];if(!x)break;s=x;}return s;};
  const old=((PT(p).aiPlnL)||[])[0],F=next(st0),T=F.slice(0,C.tries);{const o=F.find(x=>x.L[0].t===old);if(o&&!T.includes(o))T.push(o);}
  let best=null;
  if(!+C.list){let z=st0;const A0=(aiPlnStrat0(p)||{}).A||cur;aiPlnPlan0(p).slice(0,C.depth).forEach(c=>{const m=items.find(x=>x.t===c.t),y=m&&step(z,m);if(y)z=y;else if(G[c.t]&&c.g)z=Object.assign({},z,{L:z.L.concat([{t:c.t,g:c.g,nd:G[c.t].nd,A:A0,fin:0,v:0}])});});best={v:0,s:Object.assign({},z,{A:A0})};}
  else T.map(run).forEach(s=>{const v=s.v*(s.L[0].t===old?C.keep:1);if(!best||v>best.v)best={v,s};});
  const s=best?best.s:st0,v={L:s.L,A:s.A,n:s.n,rate,boost:null};
  // a Holding it could Build now, off the list: the list re-timed with it Built first
  if(C.boost>0&&s.L.length){const ord=s.L.map(x=>items.find(m=>m.t===x.t)).filter(Boolean),on=new Set(ord.flatMap(m=>m.st.map(x=>x.n))),timed=S_=>{let z=S_;ord.forEach(m=>{const y=step(z,m);if(y)z=y;});return z.v;},base=timed(st0);if(base>0){
    const opt=buildOpts(p).filter(o=>o.v.startsWith("b:")&&!o.dis&&!on.has(o.v.slice(2))&&!(R[o.v.slice(2)]||{}).monument).map(o=>{const n=o.v.slice(2);let cut=0;((R[n]||{}).innate||[]).forEach(a=>{if(a.cat==="build_timer"&&!a.cond)cut+=Math.abs(+a.val||0);});
      return {n,cut,inc:withBoard(b,()=>aiHardYearGold(p,n))/Math.max(1,SEAS_ORDER.length),cost:gcost({n,k:"h"}),ward:aiNeedsWard(p,"b:"+n)?1:0};}).filter(o=>o.cut>0||o.inc>0).sort((x,y)=>(y.cut-x.cut)||(y.inc-x.inc));
    const pick=opt.filter(o=>o.cut>0).concat(opt.filter(o=>!o.cut).slice(0,C.boostN));let bx=null;
    pick.forEach(o=>{E.cut=o.cut;E.inc=o.inc;const z=timed(Object.assign({},st0,{n:1,roots:o.ward,gold:o.cost}));if(z>base*C.boost&&(!bx||z>bx.z))bx={z,o};});E.cut=0;E.inc=0;
    if(bx)v.boost={n:bx.o.n,gain:Math.round((bx.z/base-1)*100)};}}
  PT(p).aiPlnL=s.L.map(x=>x.t);AI_PLN_C[p.id]={key,v};return v;}
// the seat's weights (aiTW) are in force for everything worked out here, as in 59zzzzzzzzzzzzz_ai_trained.js
const aiPlnIn=(p,f)=>{const k=AI_SEAT;AI_SEAT=p;try{return f();}finally{AI_SEAT=k;}};
{const _q=aiPlnSeq;aiPlnSeq=function(p){return aiPlnIn(p,()=>_q(p));};}
// the Domains it aims at: what the list needs, then the Hard AI's own aim with the points left over
{const _s=aiHardStrat;aiHardStrat=function(p){const x=_s(p);if(!aiPln(p)||!+aiPlnCfg(p).on||!+aiPlnCfg(p).list)return x;const Q=aiPlnSeq(p);if(!Q.L.length)return x;
  const cur=aiHardCur(p),A=Object.assign({},Q.A);let room=aiHardDPLeft(p)-DOMAINS.reduce((s,d)=>s+A[d]-cur[d],0);
  DOMAINS.slice().sort((u,v)=>(x.A[v]||0)-(x.A[u]||0)).forEach(d=>{const g=Math.min(room,Math.max(0,(x.A[d]||0)-A[d]));if(g>0){A[d]+=g;room-=g;}});
  return {t:x.t,v:x.v,A};};}
{const _p=aiPlan;aiPlan=function(p){const L=_p(p);if(!aiPln(p)||!+aiPlnCfg(p).on||!+aiPlnCfg(p).list)return L;const Q=aiPlnSeq(p);if(!Q.L.length)return L;
  const cur=aiHardCur(p),by=new Map(L.map(c=>[c.t,c]));
  return Q.L.map((m,i)=>Object.assign({},by.get(m.t)||{t:m.t,g:m.g,dp:aiHardGapTo(cur,m.nd)},{g:m.g,score:i-100})).concat(L.filter(c=>!Q.L.some(m=>m.t===c.t)));};}

// 2 · what the list wants now: name → {rank, k, mon}; the Monument itself first, then line by line
function aiPlnOpen(p){const m=new Map(),C=aiPlnCfg(p),bx=aiPlnSeq(p).boost,left=c=>c.g.h.concat(c.g.i).filter(s=>s.st!=="done").length,row=aiPlnSeq(p).L.slice(0,+C.near?20:C.par);if(+C.near)row.sort((x,y)=>left(x)-left(y));if(bx)m.set(bx.n,{rank:0,k:"h",t:"the whole list (+"+bx.gain+"%)"});row.forEach((c,i)=>c.g.h.concat(c.g.i).forEach(s=>{if(s.st==="now"&&!m.has(s.n))m.set(s.n,{rank:s.n===c.t?-1:i+1,k:s.k,t:c.t});}));return m;}
// gold the list needs by next turn: its first open step, or one that opens next turn (its parent done by then, its Standing met or a point away)
function aiPlnDue(p){const b=p.board,cur=aiHardCur(p);let need=0;
  aiPlnSeq(p).L.slice(0,2).forEach((c,i)=>{if(need)return;const h=c.g.h.filter(s=>s.st!=="done"),s=h.find(x=>x.st!=="building"),k=h.indexOf(s);if(!s)return;
    const soon=s.st==="now"||(k===0||(k===1&&/Timer 1\b/.test(h[0].why||"")))&&aiHardGapTo(cur,aiHardNeeds((R[s.n]||{}).unlock_raw))<=1+(+b.dp||0);
    if(soon)need=actCost("Build","b:"+s.n,p).gold||0;});return need;}
// the best Army of a bordering rival outside its Alliance (no Truce) against the best of what it has: {q, w}
const AI_PLN_T={};
function aiPlnThreat(p){const k=[tTurn(),tPhase(),(p.board.armies||[]).map(a=>a.count+"/"+((a.muster||{}).n||0)).join(",")].join("|"),c=AI_PLN_T[p.id];if(c&&c.k===k)return c.v;
  const mine=aiLiveArmies(p.board).concat(garrisonsOf(p)),Rd=aiRead(p).by;let v={w:0,q:null,war:false};
  D.players.forEach(q=>{if(sameP(q,p)||alliedP(p,q)||!seated().includes(q))return;const x=effPair(p.id,q.id),r=Rd[q.id];if(+x.truce>0||(!x.war&&!(r&&r.near)))return;
    if(!x.war&&!((+aiTemper(q).war||0)>=2))return;const a=aiLiveArmies(q.board)[0];if(!a)return;
    const w=mine.length?Math.min(...mine.map(d=>aiWinChance(a,d))):1;if(w>v.w||(x.war&&!v.war&&w>0.4))v={w,q,war:!!x.war};});
  AI_PLN_T[p.id]={k,v};return v;}
// Armies short of the strongest rival in reach
const AI_PLN_S={};
function aiPlnShort(p){const C=aiPlnCfg(p);if(!(+C.match>0)||tTurn()<3)return 0;const A=(p.board.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0)),k=[tTurn(),tPhase(),A.length].join("|"),c=AI_PLN_S[p.id];if(c&&c.k===k)return c.v;
  let m=0;D.players.forEach(q=>{if(sameP(q,p)||alliedP(p,q)||!seated().includes(q)||isVassal(q.id)||aiPlnMarch(q,p)>C.wreach)return;m=Math.max(m,(q.board.armies||[]).reduce((n,a)=>n+(+a.count||0)+((a.muster||{}).n||0),0));});
  const cap=withBoard(p.board,()=>eraCap("armies")),v=Math.max(0,Math.min(cap==null?99:cap,Math.ceil(C.match*m/(+EQ.army_max||25)))-A.length);AI_PLN_S[p.id]={k,v};return v;}
// Edicts voted down, per Domain: {n: turns running, t: last turn tried, b: turns running before that turn}
{const _ra=recAct;recAct=function(p,E,a){const x=_ra.apply(this,arguments);if(a&&aiOn(p)&&aiPln(p)&&DOMAINS.includes(a.dom)){const M=PT(p).aiMem=PT(p).aiMem||{},T=tTurn(),m=M[a.dom]||{n:0,t:0,b:0},ok=/^(Passed|Endorsed)$/.test(a.out||""),b=m.t===T?m.b:m.n;
    M[a.dom]={t:T,b,n:ok||(m.t===T&&m.n===0)?0:b+1};}return x;};}
const AI_PLN_MEM=[1,0.55,0.48,0.35];
function aiPlnMem(p,dom){const k=+aiPlnCfg(p).mem||0,m=((PT(p)||{}).aiMem||{})[dom];if(!k||!m||!(m.n>0))return 1;return 1-k*(1-AI_PLN_MEM[Math.min(3,m.n)])*Math.pow(0.85,Math.max(0,tTurn()-m.t-1));}
{const _pc=aiPassChance;aiPassChance=function(p,dom){const x=_pc.apply(this,arguments);if(!x||!aiPln(p)||!+aiPlnCfg(p).on)return x;const f=aiPlnMem(p,dom);return f<1?Object.assign({},x,{c:x.c*f}):x;};}
// the late war: whom p would declare on
function aiPlnLate(p){if(!aiPln(p))return false;const C=aiPlnCfg(p);return !!+C.on&&+C.lwar>0&&aiHardTurnsLeft()<=C.lateN&&!isVassal(p.id)&&(+aiTemper(p).war||0)>=C.lateWar;}
const aiPlnMons=q=>(q.board.placed||[]).filter(h=>(R[h.name]||{}).monument&&!(+h.bt>0)).length;
function aiPlnPrey(p){if(!aiPlnLate(p)||aiAtWarAny(p)||!aiEraAllows("Declare War")||!aiLiveArmies(p.board).length||(+p.board.po||0)-1<=aiFaithFloor(p,{}))return null;
  return D.players.filter(q=>{if(sameP(q,p)||alliedP(p,q)||!seated().includes(q)||isVassal(q.id))return false;const x=effPair(p.id,q.id);return !x.war&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length&&aiWarEdge(p,q)>=AI_WAR_EDGE&&aiWarHomeOk(p,q);})
    .map(q=>({q,m:aiPlnMons(q),e:aiWarEdge(p,q)})).sort((x,y)=>y.m*y.e-x.m*x.e||y.e-x.e)[0]||null;}
{const _wa=aiWantArmies;aiWantArmies=function(p){return _wa.apply(this,arguments)||aiPlnLate(p);};}
// Wealth by the end: Treasury + every Season's net to come - the unpaid steps of its first lines covers the price
const AI_PLN_K={};
// gold a Holding brings in by the end of the game, its Build Timer counted: every Season's net with it on the board less without it
const AI_PLN_E={};
function aiPlnEarn(p,n){const b=p.board,TL=aiHardTurnsLeft(),k=[tTurn(),tPhase(),(b.placed||[]).length].join("|");let m=AI_PLN_E[p.id];if(!m||m.k!==k)m=AI_PLN_E[p.id]={k,v:{}};if(n in m.v)return m.v[n];
  const sum=from=>{let g=0;const i0=SEAS_ORDER.indexOf(curSeason());for(let j=from;j<TL;j++)g+=Math.round(seasonNet(b,SEAS_ORDER[(i0+j)%SEAS_ORDER.length]).net||0);return g;};
  const pl=b.placed,mem=AI_MEMO,pd=pid;let v=0;try{AI_MEMO=null;b.placed=(pl||[]).slice();const x=withBoard(b,()=>placeHolding(n)).np,j=1+(+x.bt||0);delete x.bt;const w=sum(j);b.placed=pl;v=w-sum(j);}catch(e){console.warn("ai planner",e);}finally{b.placed=pl;AI_MEMO=mem;pid=pd;}
  return m.v[n]=v;}
function aiPlnKing(p){const b=p.board,c=+(EDICTS.Wealth||{}).buy||0,TL=aiHardTurnsLeft(),k=[tTurn(),tPhase(),(b.placed||[]).length,b.treasury].join("|"),o=AI_PLN_K[p.id];if(o&&o.k===k)return o.v;let v=-1;
  if(c&&TL>0&&!edictDone(b,"Wealth")){let g=+b.treasury||0;const i0=SEAS_ORDER.indexOf(curSeason());for(let j=1;j<TL;j++)g+=Math.round(seasonNet(b,SEAS_ORDER[(i0+j)%SEAS_ORDER.length]).net||0);
    const seen=new Set();aiPlnSeq(p).L.forEach(m=>{const s=m.g.h.concat(m.g.i).filter(x=>x.st!=="done"&&x.st!=="building");if(s.length+1>TL)return;s.forEach(x=>{if(!seen.has(x.n)){seen.add(x.n);g-=+actCost(x.k==="h"?"Build":"Improve",(x.k==="h"?"b:":"i:")+x.n,p).gold||0;}});});
    v=g-c;}
  AI_PLN_K[p.id]={k,v};return v;}
// save: what the cheapest Army costs while p needs one, has none and may raise one; 0 = nothing to save for
const AI_PLN_B={};let AI_PLN_BUSY=false;
// where it may raise one now: a Settlement of its own with no Army inside, not besieged
const aiPlnPlaces=p=>musterOpts(p).filter(o=>o.v.startsWith("n:")&&!/· occupied/.test(o.label)&&(!settBesieged(p,o.v.split(":")[1])||srcHas(p.board,"muster_besieged")));
function aiPlnMarch(q,p){const f=(q.board.settlements||[]).map(s=>settHex(q,s)).concat(aiLiveArmies(q.board).map(a=>armyHex(q,a))).filter(Boolean),to=(p.board.settlements||[]).map(s=>settHex(p,s)).filter(Boolean);if(!f.length||!to.length)return 99;
  const a=aiLiveArmies(q.board)[0],sp=Math.max(1,+((EQ.retinues[(a||{}).retinue||"Levy"]||{}).speed)||1);return Math.ceil(Math.min(...f.flatMap(x=>to.map(y=>hexDist(hk(x),hk(y)))))/(2*sp));}   // turns a March of q's needs to reach p
function aiPlnWary(p){const C=aiPlnCfg(p),n=+C.insure;if(!(n>0)||tTurn()<3)return false;return D.players.some(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q)&&!isVassal(q.id)&&(+aiTemper(q).war||0)>=n&&aiPlnMarch(q,p)<=C.wreach);}
function aiPlnBare(p){if(!aiPln(p)||AI_PLN_BUSY)return 0;const C=aiPlnCfg(p);if(!+C.on||!+C.save)return 0;const b=p.board,A=b.armies||[],k=[tTurn(),tPhase(),A.map(a=>a.count+"/"+((a.muster||{}).n||0)).join(","),D.players.filter(q=>!sameP(q,p)&&effPair(p.id,q.id).war).length].join("|"),o=AI_PLN_B[p.id];
  if(o&&o.k===k)return o.v;let v=0;AI_PLN_BUSY=true;
  try{const cap=withBoard(b,()=>eraCap("armies"));
    if(!A.some(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0))&&!isVassal(p.id)&&canMuster(b)&&!(cap!=null&&A.length>=cap)&&(aiAtWarAny(p)||aiPlnWary(p)||(+C.guard>0&&aiPlnThreat(p).w>=+C.guard))&&aiPlnPlaces(p).length)v=Math.max(1,Math.min(...Object.keys(EQ.retinues).map(n=>raiseCost(b,n)).filter(x=>x>=0)));}
  finally{AI_PLN_BUSY=false;}
  AI_PLN_B[p.id]={k,v};return v;}
// an action the plan won't pay for: it leaves less than an Army costs (save), or it takes gold meant for Wealth (king)
function aiPlnDeny(p,act,sub,c){const g=+(actCost(act,sub,p)||{}).gold||0;if(g<=0)return false;const keep=aiPlnBare(p),b=p.board,o=/^[bi]:/.test(String(sub||""))?aiPlnOpen(p).get(String(sub).slice(2)):null;
  if(keep)return act!=="Muster"&&!(o&&o.rank<0)&&(+b.treasury||0)-g<keep;
  const over=+aiPlnCfg(p).king?aiPlnKing(p):-1;if(over<0||o||act==="Repair")return false;if(act==="Muster"){const T=aiPlnThreat(p);return !(T.w>=0.5||T.war||(+aiTemper(p).war||0)>=3);}
  if(c&&(+(c.serves||{}).edicts||0)>0)return false;return over-g+(act==="Build"&&/^b:/.test(String(sub||""))?aiPlnEarn(p,String(sub).slice(2)):0)<0;}
{const _o=aiCashOutlook;aiCashOutlook=function(p,d,g){const x=_o.apply(this,arguments);if(!aiPlnBare(p))return x;const low=Math.max(x.low,(+p.board.treasury||0)-(+g||0));return Object.assign({},x,{low,ok:low>=0});};}
{const _m=aiCashMargin;aiCashMargin=function(p){return aiPlnBare(p)?0:_m.apply(this,arguments);};}
{const _w=aiWarReserve;aiWarReserve=function(p){return Math.max(_w.apply(this,arguments),aiPlnBare(p));};}
{const _a=aiArch;aiArch=function(p){const a=_a.apply(this,arguments);if(aiPlnBare(p))a.reserve=0;return a;};}
// the "any legal action" fallbacks don't buy what the plan won't pay for
{const _r=aiRecFor;aiRecFor=function(p,E,acts){const r=_r.apply(this,arguments);return r&&aiPln(p)&&(+aiPlnCfg(p).save||+aiPlnCfg(p).king)&&/^any legal /.test(r.why||"")&&aiPlnIn(p,()=>aiPlnDeny(p,r.rec.action,r.rec.sub))?null:r;};}
{const _f=aiPerform;aiPerform=function(p,E){const x=_f.apply(this,arguments);if(aiPln(p)&&(+aiPlnCfg(p).save||+aiPlnCfg(p).king)){const c=tCurW(p),r=(c.perform||{})[E.id];
  if(r&&r.action&&r.action!=="Move"&&aiPlnIn(p,()=>aiPlnDeny(p,r.action,r.sub,{serves:{}}))&&!aiPlnIn(p,()=>aiCandidates(p)).some(z=>z.act===r.action&&z.sub===r.sub&&z.score>0)){c.perform[E.id]={skip:1,ts:tnow()};aiNote(p,E.dom+" Envoy: skipped, the plan keeps its gold");}}return x;};}
let AI_PLN_DECL=false;
{const _i=aiIntents;aiIntents=function(p){const k=AI_PLN_DECL;AI_PLN_DECL=true;try{return _i(p);}finally{AI_PLN_DECL=k;}};}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!aiPln(p)||!L.length)return L;const C=aiPlnCfg(p);if(!+C.on||!(+C.lift||+C.gold||+C.repair||+C.guard||+C.stray!==1||+C.save||+C.king||+C.match||+C.sett||+C.lwar))return L;return aiPlnIn(p,()=>aiPlnRank(p,L,C));};}
function aiPlnRank(p,L,C){
  const b=p.board,Q=aiPlnSeq(p);if(!Q.L.length)return L;const open=aiPlnOpen(p),home=c=>c.act==="Move"&&(c.shelter||/^defend/.test(c.why||"")),name=c=>/^[biw]:/.test(String(c.sub||""))?String(c.sub).slice(2):"";
  const alarm=(+b.po||0)<=AI_ORDER.poAlarm,safe=!alarm&&aiSurvival(p).ok,lift=(AI_PLN_DECL?C.edict:C.lift)*(safe?1:alarm?0.8:0.95);
  // a damaged Holding on the list: Repair it (the Hard AI offers only three Repairs)
  if(C.repair>0){const on=new Map();Q.L.slice(0,3).forEach((c,i)=>c.g.h.forEach(s=>{if(/^Damaged/.test(s.why||"")&&!on.has(s.n))on.set(s.n,i);}));
    if(on.size)repairOpts(p).forEach(o=>{if(!/^h:/.test(o.v)||o.dis)return;const q=(b.placed||[]).find(x=>"h:"+x.id===o.v);if(!q||!on.has(q.name))return;
      let c=L.find(x=>x.act==="Repair"&&x.sub===o.v);if(!c){c={dom:"Industry",act:"Repair",sub:o.v,cost:0,doubt:0,serves:{holdings:1,monuments:0.8},prio:"monuments",net:0,score:0.01,why:"Repair "+q.name};L.push(c);}c.plnR=on.get(q.name);});}
  const top=Math.max(0.1,...L.filter(c=>!home(c)&&!c.retUp).map(c=>+c.score||0));
  if(aiPlnBare(p)&&!L.some(c=>c.act==="Muster"&&String(c.sub||"").startsWith("n:"))){const o=aiPlnPlaces(p).filter(o=>!o.dis).sort((x,y)=>aiRetStrength(p,y.v.split(":")[2])-aiRetStrength(p,x.v.split(":")[2]))[0];
    if(o)L.push({dom:"Prowess",act:"Muster",sub:o.v,cost:raiseCost(b,o.v.split(":")[2]),doubt:0,serves:{diplomacy:1},prio:"diplomacy",net:0,score:0.01,why:"raise an Army of "+o.v.split(":")[2]});}
  const odds=d=>AI_PLN_DECL?Math.min(1,+(aiPassChance(p,d)||{c:1}).c||0):1;   // a lift counts the chance to pass while Edicts are being chosen
  if(!aiPlnBare(p)&&aiPlnShort(p)>0){let m=L.filter(c=>c.act==="Muster"&&String(c.sub||"").startsWith("n:")).sort((x,y)=>y.score-x.score)[0];
    if(!m){const o=aiPlnPlaces(p).filter(o=>!o.dis&&aiCashOutlook(p,0,raiseCost(b,o.v.split(":")[2])).low>=0).sort((x,y)=>aiRetStrength(p,y.v.split(":")[2])-aiRetStrength(p,x.v.split(":")[2]))[0];
      if(o){m={dom:"Prowess",act:"Muster",sub:o.v,cost:raiseCost(b,o.v.split(":")[2]),doubt:0,serves:{diplomacy:1},prio:"diplomacy",net:0,score:0.01,why:"raise an Army of "+o.v.split(":")[2]};L.push(m);}}
    const v=top*C.matchW*odds("Prowess");if(m&&m.score<v){m.score=v;m.why+=" · plan: "+aiPlnShort(p)+" short of the strongest rival";}}
  if(aiPlnLate(p)){const v=top*C.lwar*odds("Prowess"),w=aiPlnPrey(p);if(w){let c=L.find(c=>c.act==="Declare War"&&String(c.tgt)===String(w.q.id));if(!c){for(let i=L.length-1;i>=0;i--)if(L[i].act==="Declare War")L.splice(i,1);
      c={dom:"Prowess",act:"Declare War",tgt:String(w.q.id),cost:0,doubt:0,war:1,serves:{diplomacy:0.9,edicts:0.6},prio:"edicts",net:0,score:0.01,why:"war on "+w.q.name+" ("+Math.round(100*w.e)+"% to beat their best)"};L.push(c);}
    if(c.score<v){c.score=v;c.why+=" · plan: late war, "+w.m+" Monuments";}}
    if(D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war&&aiWarEdge(p,q)>=AI_WAR_EDGE&&aiWarHomeOk0(p,q)))L.forEach(c=>{if(c.act==="Move"&&c.war&&c.siege&&c.score<v){c.score=v;c.why+=" · plan: late war, march";}});}
  if(+C.sett>0)L.forEach(c=>{const v=c.act==="Settle"?top*C.sett*odds("Industry"):0;if(c.score<v){c.score=v;c.why+=" · plan: more Settlements";}});
  const due=+C.gold?aiPlnDue(p):0,gold=+b.treasury||0,inc=due?Math.max(0,Math.round(seasonNet(b,nextSeason()).net||0)):0;
  const roots=Q.L.slice(0,C.par).reduce((n,c)=>n+c.g.h.filter(s=>(R[s.n]||{}).root&&s.st!=="done"&&s.st!=="building").length,0),scarce=roots>0&&aiFreeWards(p)<=roots;
  const Th=+C.guard||+C.holdM||+C.save?aiPlnThreat(p):null,arms=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0)).length;
  const need=!!Th&&+C.guard>0&&Th.w>=+C.guard&&(arms<(Th.war?+C.guardN:1)||!(b.armies||[]).some(a=>(+a.count||0)+((a.muster||{}).n||0)>=(+EQ.army_max||25))),calm=!!Th&&!need&&!Th.war&&!((+aiTemper(p).war||0)>=3);
  const keep=aiPlnBare(p),bare=keep>0,king=!bare&&!need&&+C.king>0&&aiPlnKing(p)>=0;
  L.forEach(c=>{const n=name(c),o=n&&open.get(n);
    if(need&&c.act==="Muster"){const v=top*C.guardLift;if(c.score<v){c.score=v;c.why+=" · plan: "+Th.q.name+" could take its capital ("+Math.round(100*Th.w)+"%)";}return;}
    if(bare){if(c.act==="Muster"){const v=top*C.guardLift;if(c.score<v){c.score=v;c.why+=" · plan: no Army, raise one first";}return;}
      if(!home(c)&&aiPlnDeny(p,c.act,c.sub,c)){c.score=0;return;}}
    if(king&&!home(c)&&c.plnR==null&&aiPlnDeny(p,c.act,c.sub,c)){c.score=0;return;}
    if(c.plnR!=null){const v=top*(C.repair-C.step*c.plnR);if(c.score<v){c.score=v;c.why+=" · plan: on "+Q.L[c.plnR].t+"'s line";}return;}
    if(o&&+C.lift>0&&(c.act==="Build"||c.act==="Improve")){const v=top*(lift-C.step*Math.min(8,o.rank));if(c.score<v){c.score=v;c.why+=" · plan: "+(o.rank>=0?"next for ":"")+o.t;}return;}
    if(c.act==="Build"&&scarce&&(R[n]||{}).root&&aiNeedsWard(p,c.sub)){c.score*=C.stray;c.why+=" · plan: its Ward is wanted";}
    if(due&&(+c.cost||0)>0&&!home(c)&&c.act!=="Settle"&&c.act!=="Expand"&&(c.act!=="Muster"||(+C.holdM&&calm))&&gold-c.cost+inc<due){c.score*=0.1;c.why+=" · plan: saving "+due;}});
  return L.filter(c=>c.score>0).sort((x,y)=>y.score-x.score);}

// 3 · Domain Points
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p);if(!aiPln(p))return c;const C=aiPlnCfg(p);if(!+C.on||!+C.dp)return c;
  if(c&&/^(economy|Bandits)/.test(String(c.why||"")))return c;const cur=aiHardCur(p),solo=aiSoloDom(p);if(solo&&+aiSoloCfg().sov&&cur[solo]<SOV)return c;
  if(+C.ind&&cur.Industry<RIS&&aiHardDPLeft(p)>=RIS)return {dom:"Industry",why:"plan: Rising Industry first"};
  const own=aiDoms(p),ok=d=>cur[d]<SOV&&cur[d]+1<=aiDomCap(p,d)&&(!aiStyled(p)||own.includes(d)||cur[d]+1<=RIS||own.every(x=>cur[x]>=SOV));
  for(const m of aiPlnSeq(p).L){
    for(const s of m.g.h){if(s.st==="done"||s.st==="building")continue;const nd=aiHardNeeds((R[s.n]||{}).unlock_raw),d=Object.keys(nd.need).filter(d=>cur[d]<nd.need[d]&&ok(d)).sort((x,y)=>(nd.need[x]-cur[x])-(nd.need[y]-cur[y]))[0];if(d)return {dom:d,why:"plan: "+s.n+(s.n===m.t?"":" for "+m.t)};}
    const d=DOMAINS.filter(d=>cur[d]<m.A[d]&&ok(d)).sort((x,y)=>(m.A[x]-cur[x])-(m.A[y]-cur[y]))[0];if(d)return {dom:d,why:"plan: "+m.t};}
  return c;};}

// 4 · starting Holdings: what the list grows from, on top of a Holding's own worth
{const _v=aiSetupValue;aiSetupValue=function(p,n){const v=_v(p,n);if(!aiPln(p))return v;const C=aiPlnCfg(p);if(!+C.on||!+C.setup||!(+C.setupW||+C.cutW))return v;
  let w=0;try{aiPlnSeq(p).L.slice(0,3).forEach((c,i)=>{if(c.g.h.some(s=>s.n===n&&s.st!=="done"))w=Math.max(w,1-0.3*i);});}catch(e){console.warn("ai planner setup",e);}
  let cut=0;((R[n]||{}).innate||[]).forEach(a=>{if(a.cat==="build_timer"&&!a.cond)cut+=Math.abs(+a.val||0);});
  return v+w*C.setupW+cut*C.cutW;};}
