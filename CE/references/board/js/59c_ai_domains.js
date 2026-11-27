// ---- Domain points go to the culture's main Domains first (Nov 26 2026) --------------------------------------------------------
// big3: the largest single use of Domain points by war cultures was matching a rival's Piety against One True Gospel ("each other
// non-allied player with a lower Piety value gains Doubt +2"), the AI's top Standing goal — every seat chased Piety towards 10 once
// one Piety culture reached Established, and late-war cultures waited ~20 turns for their troops (the War College's University
// needs two Domains at Established). New order of Standing goals:
//   1. economy (Rising Industry while the Treasury runs short) and Bandits (Rising Prowess) — as before
//   2. the troops' chain (war 3+): the Standings its Holdings need (War College: Established Prowess + 2 Established, …)
//   3. the culture's Domains (AI_PROFILES domains) up to AI_DOM.mainTo
//   4. everything else as before; a Doubt match (One True Gospel …) waits until 3 is done, unless Public Order is at or below
//      AI_DOM.matchPO
// Nov 27 2026 (big5): 3- and 4-Domain cultures (Sarkopekt, Astravantheliad, Cailendroffs, Ossensteins) spent 18-24 points on
// step 3 before any Monument chain Standing: Sarkopekt Public Order -6.8 at turn 25 (big3 2.6), Monument Edicts 1.17 -> 0.10.
// Now step 3 is the AI_DOM.mainN lead Domains only (aiLean order), and the next step of each Monument chain (aiChainStand) comes
// before it when AI_DOM.chainFirst.
// Knobs: AI_DOM (AI_DOM_OVERRIDE / env AI_DOM as JSON). AI-only.
const AI_DOM={on:1,mainTo:"Established",matchPO:-4,mainN:2,chainFirst:1};
function aiDomCfg(){return Object.assign({},AI_DOM,globalThis.AI_DOM_OVERRIDE||{});}
const aiDomMatchGoal=g=>/^stop /.test(String(g&&g.why||""));
function aiDomMainSteps(p){const C=aiDomCfg(),D_=aiDoms(p).slice().sort((x,y)=>aiLeanIdx(p,x)-aiLeanIdx(p,y)).slice(0,C.mainN||99);return D_.flatMap(d=>aiStandSteps(C.mainTo+" "+d,p));}
function aiDomTroopSteps(p){if((+aiTemper(p).war||0)<3)return [];const tc=aiTroopChain(p);if(!tc)return [];
  return tc.g.h.filter(s=>s.st!=="done").flatMap(s=>aiStandSteps((R[s.n]||{}).unlock_raw||"",p));}
{const _g=aiStandGoals;aiStandGoals=function(p){const G=_g(p),C=aiDomCfg();if(!aiTOn()||!C.on||!aiProfile(p))return G;
  const b=p.board,main=aiDomMainSteps(p),mainDone=main.every(s=>aiHas(b,s)),po=+b.po||0,urgent=g=>/^(economy|Bandits)/.test(String(g.why||""));
  // Public Order at or below AI_DOM.matchPO: a Doubt match goes first, as in the base order (dom2: Sarkopekt / Vorghith PO -8 to -9
  // at turn 15 while the match waited behind the troops' chain and Monument chains; big3 -5 / -2)
  const crisis=po<=C.matchPO,out=G.filter(g=>urgent(g)||(crisis&&aiDomMatchGoal(g))),troop=aiDomTroopSteps(p),tc=troop.length?aiTroopChain(p):null;
  if(troop.length&&!troop.every(s=>aiHas(b,s)))out.push({why:"troops: "+tc.t+" ("+tc.troops+")",steps:troop});
  const chainG=g=>/^chain to /.test(String(g.why||""));if(C.chainFirst)G.forEach(g=>{if(chainG(g))out.push(g);});
  if(!mainDone)out.push({why:"culture Domains to "+C.mainTo,steps:main});
  G.forEach(g=>{if(urgent(g)||(C.chainFirst&&chainG(g))||(crisis&&aiDomMatchGoal(g)))return;if(aiDomMatchGoal(g)&&!mainDone&&po>C.matchPO)return;out.push(g);});
  return out;};}
// a Standing already being worked on for a Doubt match is dropped while the culture's Domains come first
{const _pk=aiPickDomain;aiPickDomain=function(p){const C=aiDomCfg(),tg=PT(p).aiDP;
  if(aiTOn()&&C.on&&tg&&/^stop /.test(String(tg.why||""))&&(+p.board.po||0)>C.matchPO&&!aiDomMainSteps(p).every(s=>aiHas(p.board,s)))delete PT(p).aiDP;
  return _pk(p);};}
