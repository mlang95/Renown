// ---- AI prudence (Dec 10 2026, from the hard_dec10 lore audit: "see where cultures can improve their logic") ----------------
// Three habits cost seats games in every culture, whatever its temperament:
//   decline  it walked into the Decline (DECLINE_TABLE: Upkeep and Supply per Army rising every turn) with no savings and went
//            Insolvent. From `lead` turns before the Collapse Era, every aiCashOutlook check counts a reserve as already spent:
//            the most the seat would fall behind over the rest of the Decline, at its current income and Army count, ramped
//            in over the lead turns
//   thin     in the Decline every Army costs Supply X per turn on top of its Retinue's: once the Decline has begun, a seat not at
//            war, with no Bandit Army at its door and no stronger rival in reach, keeps only `keep` Armies (disbands its weakest).
//            Dec 17 2026 (designer): a culture whose AI_TEMPERAMENT war is `aggrWar` or more keeps its Armies (no thinning)
//   defend   rich seats lost their capital while holding 75,000–97,000 gold with a third of the attacker's Retinues: a seat whose
//            Treasury covers the reserve plus `richX` raises, facing a war or a stronger non-allied Prowess seat (aiWarThreat),
//            weights raising and Reinforcing Armies by `defendMul`
// env AI_PRUDENCE='{"decline":0}' (or thin / defend / on) turns a part off. The values are AI weights, not rules numbers.
const AI_PRUD_DEF={on:1,decline:1,lead:8,thin:1,keep:1,aggrWar:3,defend:1,richX:3,defendMul:1.8};
function aiPrudCfg(){return Object.assign({},AI_PRUD_DEF,globalThis.AI_PRUDENCE_OVERRIDE||{});}
// the base income of one turn (every Season's net with this turn's Decline added back), averaged over the Seasons
function aiTurnIncome(b){const S=SEAS_ORDER.length?SEAS_ORDER:[curSeason()];let t=0;S.forEach(s=>{const n=seasonNet(b,s);t+=(+n.net||0)+(+n.decline||0);});return t/S.length;}
const AI_DRES={};
function aiDeclineReserve(p){const C=aiPrudCfg();if(!C.on||!C.decline||!+RC.DECLINE)return 0;const e=declineEra();if(!e)return 0;
  const T=RC.DECLINE_TABLE||{},rows=Object.keys(T).map(Number).sort((x,y)=>x-y);if(!rows.length)return 0;
  const k=tTurn()+"|"+curSeason()+"|"+p.id,c=AI_DRES[p.id];if(c&&c.k===k)return c.v;
  let n=declineTurn(),ramp=1;
  if(D.collapseT==null){const toC=Math.max(0,(+ERAS[e].renown||0)-(D.renown||1));if(toC>C.lead){AI_DRES[p.id]={k,v:0};return 0;}ramp=1-toC/(C.lead+1);n=0;}
  const b=p.board,A=declineArmies(b),inc=aiTurnIncome(b);let cum=0,worst=0;
  rows.filter(d=>d>n).forEach(d=>{const r=T[String(d)]||{};cum+=(+r.upkeep||0)+(+r.supply||0)*A-inc;worst=Math.max(worst,cum);});
  const v=Math.round(worst*ramp);AI_DRES[p.id]={k,v};return v;}
{const _co=aiCashOutlook;aiCashOutlook=function(p,extra,spend){const r=p&&p.board?aiDeclineReserve(p):0;return _co(p,extra,(+spend||0)+r);};}
// rich enough to arm: the Treasury covers the Decline reserve and richX raises of its best Retinue
function aiRichArm(p){const C=aiPrudCfg(),b=p.board;const rc=raiseCost(b,aiKit(p).retinue||"Levy");return (+b.treasury||0)>=aiDeclineReserve(p)+C.richX*Math.max(1000,rc);}
{const _wa=aiWantArmies;aiWantArmies=function(p){const C=aiPrudCfg();if(C.on&&C.defend&&aiWarThreat(p)>=0.6&&aiRichArm(p))return true;return _wa(p);};}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p),C=aiPrudCfg();if(!C.on||!C.defend)return L;
  if(!(aiWarThreat(p)>=0.6&&aiRichArm(p)))return L;
  L.forEach(c=>{if(c.act==="Muster"){c.score*=C.defendMul;c.why=(c.why||"")+" · rich and threatened: arm ×"+C.defendMul;}});return L;};}
// Decline: thin the Armies to `keep` when nothing calls for more (each one pays the Decline's Supply every turn)
function aiThinForDecline(p){const C=aiPrudCfg();if(!C.on||!C.thin||!declineTurn())return 0;const b=p.board;
  if(C.aggrWar!=null&&typeof aiTemper==="function"&&(+(aiTemper(p)||{}).war||0)>=+C.aggrWar)return 0;   // aggressive temperament: keep the Armies
  const live=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0));if(live.length<=C.keep)return 0;
  const war=D.players.some(q=>!sameP(q,p)&&seated().includes(q)&&effPair(p.id,q.id).war);
  if(war||aiWarThreat(p)>=0.6||aiHomeThreats(p).length||aiBanditThreat(p)>=0.6)return 0;
  const B=battle(),busy=a=>!!B.id&&["A","B"].some(X=>B[X]&&String(B[X].pid)===String(p.id)&&String(B[X].aid)===String(a.id));
  const str=a=>(+a.count||0)*(1+(+((EQ.retinues[a.retinue]||{}).cost)||0)/1000);
  const weak=live.filter(a=>!busy(a)&&!(a.siege||a.pillage)).sort((x,y)=>str(x)-str(y))[0];if(!weak)return 0;
  aiDisband(p,weak);aiNote(p,"Decline: disband "+(weak.label||("Army "+weak.id))+" ("+weak.retinue+"), no war or threat to keep it for");return 1;}
{const _ex=aiEmpireExtras;aiEmpireExtras=function(p){let ch=_ex(p);try{if(aiThinForDecline(p))ch=true;}catch(e){console.warn("ai thin",e);}return ch;};}
