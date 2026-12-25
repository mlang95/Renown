// ---- the war machine (Nov 26 2026) -------------------------------------------------------------------------------------------
// A war culture (AI_TEMPERAMENT war 3+) builds its Army pipeline before it goes to war, then keeps it running:
//   stage 0  the Holding that unlocks its first troops (troops -> troop_keys: Kraghs / Vorghith / Cailendroffs Warriors via the
//            Coliseum; Drakteni / Sarkopekt Men-at-Arms or Marines; Belvareth White Princes), a Town Ward kept free for it,
//            Muster Field then Garrison, Supply -X Holdings (cheaper Armies), its Army cap filled once the troops are in hand
//   stage 1  war is declared only when the machine is ready: at least AI_WM.readyArmies Armies (or the cap) all full — and for a
//            later-war culture (pace Scaling / Sustained) of its troops or better (aiWarReady below, so Demand Tribute waits too)
//   stage 2  at war: a lost Army is raised again at once (the cap fill), Supply / gear / siege Holdings keep coming
// A Prowess + Industry culture also leans into gear Holdings, war or not. AI-only: no rules text changes.
// Knobs: AI_WM (override per run with AI_WM_OVERRIDE / env AI_WM as JSON). Off by default since Nov 26 2026: in paired 64-game
// A/B runs (ab4_ctrl vs ab4_wm) it lost warlike seats wins (15% vs 19%) — their economy is half a passive seat's and the machine
// spends more of it on the military. holdSiege (end of file) stays on.
// Nov 27 2026: back on with parts "troops" only — the troops' chain to the top, a Ward kept for it, Settle for its Ward; no war gate,
// no Supply / Muster Field / Garrison / Army-cap / siege lifts (parts "all" brings those back). Drakteni filled all 5 Wards with gear
// Holdings by turn 5, so the War College chain's Peat Bog waited for a third Settlement.
const AI_WM={on:1,parts:"troops",gate:"late",readyArmies:2,troopLift:1.25,wardKeep:1,wardCut:0.1,supplyPer:500,gearInd:1.4,
  fieldLift:2,garrisonLift:1.5,raiseLift:1.1,siegeLift:1.5,settleLift:1.5};
const AI_WM_EARLY=new Set(["Pure","Fluid"]);
function aiWMCfg(){return Object.assign({},AI_WM,globalThis.AI_WM_OVERRIDE||{});}
const aiWMOn=p=>aiTOn()&&!!aiWMCfg().on&&(+aiTemper(p).war||0)>=3;
let AI_WM_C={t:null,v:{}};
const aiRetCost=r=>+((EQ.retinues||{})[r]||{}).cost||0;
// the machine's state for seat p, cached per turn and phase: its troops (r), the Holding that unlocks them (hold), whether they are
// unlocked (ready), the Army cap and count, the free Wards outside Hamlets (freeW) and whether it is ready for war (machine)
function aiWM(p){const now=tTurn()+"|"+tPhase()+"|"+((p.board.placed||[]).length)+"|"+((p.board.armies||[]).length);
  if(AI_WM_C.t!==now)AI_WM_C={t:now,v:{}};if(AI_WM_C.v[p.id])return AI_WM_C.v[p.id];
  const b=p.board,K=aiTroopKeys(p);
  const has=(n,x)=>{const t=String((R[n]||{}).innate_raw||(R[n]||{}).innate||"");return t.includes("Unlocks "+x)||(x==="Knight Templar"&&t.includes("Unlocks Knight's Templar"));};
  const holdOf=x=>Object.keys(R).find(n=>has(n,x)&&!(R[n]||{}).deprecated)||null;
  const unl=withBoard(b,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned).retinues);
  // its troops: the first in troop_keys it has, or whose Holding line can be built on this map (aiLineOffMap)
  const r=K.find(x=>{if(unl.has(x))return true;const h=holdOf(x);if(!h)return false;if((b.placed||[]).some(q=>q.name===h))return true;
    return !aiLineOffMap(withBoard(b,()=>planGoal(h,planCtx())));})||K[0]||null;
  const hold=r?holdOf(r):null;
  const ready=!!r&&unl.has(r),placed=!!hold&&(b.placed||[]).some(x=>x.name===hold);
  const cap=withBoard(b,()=>eraCap("armies"))||2;
  const A=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0)),field=A.filter(a=>(+a.count||0)>0);
  const freeW=withBoard(b,()=>S.settlements.filter(s=>!settUnbuilt(s)&&s.tier!=="Hamlet").reduce((t,s)=>t+Math.max(0,wardUse(s.id).free),0));
  const good=a=>aiFull(a)&&aiRetCost(a.retinue||"Levy")>=aiRetCost(r);
  const need=Math.min(cap,aiWMCfg().readyArmies);
  const tc=aiTroopChain(p),chainHasWard=!!tc&&tc.g.h.some(x=>x.st==="done"||x.st==="building");
  // early-war cultures (pace Pure / Fluid) go once their Armies are full; later ones (Scaling / Sustained) wait for their troops
  const early=AI_WM_EARLY.has(aiTemper(p).pace),full=field.filter(aiFull).length>=need;
  const v={r,hold,ready,placed,cap,n:A.length,freeW,chainHasWard,early,machine:early?full:(ready&&field.length>=need&&field.filter(good).length>=need)};
  return AI_WM_C.v[p.id]=v;}
// stage 1: a war-machine seat is ready for war only when its machine is
// gate "late" (Nov 27 2026): only later-war cultures (pace Scaling / Sustained) wait for their troops; early ones (Pure / Fluid) go
// when they like. dom3 vs dom3g (84 paired games, gate 0 vs 1): warlike win share .172 vs .175, first war Drakteni T12 -> T25,
// Vorghith T8 -> T20; troops no sooner. Same wins either way, so the gate follows the design: later-war cultures build up first.
{const _wr=aiWarReady;aiWarReady=function(p,T){if(!_wr(p,T))return false;const G=aiWMCfg().gate;if(!aiWMOn(p)||!G)return true;
  if(typeof aiEarlyWar==="function"&&aiEarlyWar(p,T))return true;   // early war (58_ai_temper.js): no hold-back in the first Years
  if(G==="late"&&AI_WM_EARLY.has(aiTemper(p).pace))return true;return aiWM(p).machine;};}
// stage 0 / 2: what it builds and raises
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!aiTOn()||!L.length)return L;const C=aiWMCfg(),b=p.board,doms=aiDoms(p);
  const mul=(c,m,why)=>{if(m===1)return;c.score*=m;c.why=(c.why||"")+" · "+why+" ×"+m.toFixed(2);};
  const proInd=doms.includes("Prowess")&&doms.includes("Industry");
  if(!aiWMOn(p)){if(proInd)L.forEach(c=>{if(c.act==="Build"&&c.gear)mul(c,C.gearInd,"Prowess + Industry arms");});return proInd?L.sort((x,y)=>y.score-x.score):L;}
  const W=aiWM(p),top=Math.max(0,...L.map(c=>c.score)),gc=aiGearChain(p),CN=aiChainNow(p),sup=new RegExp(SUPPLY()+"\\s*-\\s*(\\d+)","i");
  L.forEach(c=>{const sub=String(c.sub||"");
    if(c.act==="Build"&&sub.startsWith("b:")){const n=sub.slice(2),txt=String((R[n]||{}).innate_raw||(R[n]||{}).innate||"");
      if(W.hold&&n===W.hold&&!W.placed){if(c.score<top*C.troopLift){c.score=top*C.troopLift;}c.why=(c.why||"")+" · war machine: unlocks "+W.r;return;}
      // a step of the troops' chain that can be built now (tested on the chain itself: aiChainNow keeps the first chain that
      // lists a Holding, so Academy / University under a Monument chain hid it — big5 Drakteni built the Academy ~5 turns late)
      if(!W.ready&&gc&&gc.troops===W.r){if(gc.g.h.some(s=>s.n===n&&s.st==="now")){if(c.score<top*C.troopLift)c.score=top*C.troopLift;c.why=(c.why||"")+" · war machine: chain to "+gc.t+" ("+W.r+")";return;}}
      if(W.hold&&!W.placed&&W.freeW<=C.wardKeep){const takes=withBoard(b,()=>{const sd=smartSid(n);if(sd==null||sd==="faction")return false;if(canPlace(n,sd).rider)return false;return settTier(sd)!=="Hamlet";});
        if(takes)mul(c,C.wardCut,"war machine: keeps a Ward for "+W.hold);}
      if(C.parts==="troops")return;
      const m=txt.match(sup);if(m)mul(c,1+(+m[1])/C.supplyPer,"war machine: "+SUPPLY()+" -"+m[1]+" per Army");
      if(c.gear&&proInd)mul(c,C.gearInd,"Prowess + Industry arms");
      if(W.ready&&/Siege Timer\s*-|count down twice|ignore Wooden/i.test(txt))mul(c,C.siegeLift,"war machine: siege");
      return;}
    if(C.parts==="troops"&&!(c.act==="Settle"||c.act==="Expand"))return;
    if(c.act==="Improve"&&sub.startsWith("i:")){const n=sub.slice(2);if(n==="Muster Field")mul(c,C.fieldLift,"war machine: Muster Limit");if(n==="Barracks")mul(c,C.garrisonLift,"war machine: Muster Limit, Garrisons");return;}
    // no Ward left for the troops' chain (a starting Town's two Wards are often full on turn 1): Settle a Village first (1 Ward,
    // Build Timer 2); Expanding the Town (Build Timer 4+) helps less
    if(c.act==="Settle"&&W.hold&&!W.placed&&W.freeW<=0&&!W.chainHasWard){if(c.score<top*C.troopLift)c.score=top*C.troopLift;c.why=(c.why||"")+" · war machine: a Ward for "+W.hold+"'s chain";return;}
    if(c.act==="Expand"&&W.hold&&!W.placed&&W.freeW<=0&&!W.chainHasWard){mul(c,C.settleLift,"war machine: a Ward for "+W.hold+"'s chain");return;}
    if(c.act==="Muster"&&/^n:/.test(sub)&&W.n<W.cap&&(W.ready||W.n===0)){if(c.score<top*C.raiseLift)c.score=top*C.raiseLift;c.why=(c.why||"")+" · war machine: fill the Army cap ("+W.n+"/"+W.cap+")";}});
  return L.sort((x,y)=>y.score-x.score);};}
// an Army laying a Siege holds it until the Siege resolves (big1: 49% of the 336 sieges an Army walked away from ended because it
// left to Battle a player, others because it moved on to lay another Siege). Every AI seat; AI_WM.holdSiege 0 turns it off.
AI_WM.holdSiege=1;
const aiSieging=(p,a)=>realmTimers().some(t=>t.kind==="siege"&&String(t.by)===String(p.id)&&String(t.aid)===String(a.id)&&!!settById(pById(t.tp)||{board:{}},t.sid));
{const _mv=aiMovable;aiMovable=function(p){const L=_mv(p);if(!aiWMCfg().holdSiege)return L;return L.filter(a=>!aiSieging(p,a));};}
// Settle towards the Raw Material the troops' chain Root needs when none is in Reach (Wheat Fields / Dreadwood: Wetlands on the map,
// none in Reach for 15-28% of War College seats in big5): a site on or next to a hex that yields it scores AI_WM.rawSettle more
AI_WM.rawSettle=4;
{const _sw=aiSettleWant;aiSettleWant=function(p,V,k){let v=_sw(p,V,k);if(!aiWMOn(p)||!aiWMCfg().rawSettle)return v;const W=aiWM(p);if(W.ready||W.placed)return v;
  const tc=aiTroopChain(p);if(!tc)return v;const s0=tc.g.h[0];if(!s0||s0.st!=="blocked"||!/in Reach/.test(String(s0.why||"")))return v;
  const n=s0.n,yields=h=>!!h&&(nodesMode()?RES_NODE[h.res]===n:((((TREF.terrain||{})[RULE_NAME[h.t]]||{})["Raw Materials"])||[]).includes(n));
  if(hexNb(k).concat([k]).some(x=>yields(V.hex[x])))v+=+aiWMCfg().rawSettle;return v;};}
