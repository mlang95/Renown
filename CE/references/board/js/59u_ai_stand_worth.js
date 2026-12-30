// ---- What each Standing is worth to a hard / Trained seat's strategy (Dec 25 2026) ----
// aiHardStratEval (56_ai_hard.js) picked Domains with hand-set numbers that no longer matched the rules: Righteous Zealot at its old
// every-turn size, Supreme Hierophant at a guess, and no worth at all for Influence, which Cunning gets most of. 70% of players ended
// at Sovereign Piety and 33% at Sovereign Cunning, with each Domain on 8 of the 15 cultures' lists.
// Now every Standing is priced from its own rules text (DATA.domainBoard), clause by clause, in the gold a year Holding effects are
// priced in (59t_ai_board_worth.js), and turned into Renown at one rate: Faith +1 a turn = stdPieR. One-time endorsed actions, the
// extra Settlement / Army and the vote powers keep the tested weights they had (stdInd…, stdPro…, stdCunCC).
// The Authority / Max Influence step every Standing gives in its own Domain is left out: it's the same for all four.
// A Trained seat scales each Domain's total by its own weight (wInd, wPro, wCun, wPie in AI_TW_SPACE); the older pSt… weights were learned
// against the old numbers, so they're taken out again here.
// Knob: AI_STAND (AI_STAND_OVERRIDE / env AI_STAND as JSON); {"on":0} = the old numbers. One seat: "stand":0 among its weights (sim_runner --variants).
const AI_STAND_DEF={on:1,
  endAct:0.21,      // Supreme Hierophant's extra Industry action, times a turn (big_hd_bg: 3 used a game over about 14 turns)
  act:3000,         // one extra Industry action, in gold (AI_FX empire_build: a Build each Empire Phase)
  immune:0.3,       // an "Immune <band>": the share of a Faith +1 it's worth when the band isn't the seat's now
  peace:0.2};       // a "while at War" effect, when the seat is at peace
function aiStandCfg(){return Object.assign({},AI_STAND_DEF,RC.AI_STAND||{},globalThis.AI_STAND_OVERRIDE||{});}
// one clause of a Standing: {g: gold a year} or {r: Renown, a tested weight}, {} = nothing to price, {un:1} = not read
function aiStandClause(p,X,t,dom,tier){const S=aiStandCfg(),C=aiHardCfg(),B=aiBWCfg(),PG=+RC.AI_PO_GOLD||0,T=X.T;let m;
  const w=+aiTemper(p).war||0,wf=w>=3?1.5:w>=1?1:0.5,cf=aiDoms(p).includes("Cunning")?1.5:0.6,low=d=>X.rivals.filter(q=>X.dv(q,d)<Math.max(ST[tier]||SOV,X.dv(p,d)));
  if(/^\w+ Authority \+\d+$|^(Industry|Prowess|Cunning|Piety) Max Influence \+\d+$/i.test(t))return {};
  if((m=/^Max Influence \+(\d+) on your (?:Envoys|Edicts) in every other Domain$/i.exec(t)))return {g:+m[1]*C.wInfl*0.4*0.6};   // the other three's share
  if((m=/^Influence \+(\d+)$/i.exec(t)))return {g:+m[1]*C.wInfl};
  if((m=/^Influence \+(\d+) while At War$/i.exec(t)))return {g:+m[1]*C.wInfl*(X.war?1:S.peace)};
  if(/^No longer lose Influence while at War$/i.test(t))return {g:C.wInfl*(X.war?1:S.peace)};
  if(/^Perform endorsed (Build|Settle|Expand)$/i.test(t))return {r:+C[{b:"stdIndR",s:"stdIndEa",e:"stdIndS"}[t.slice(17,18).toLowerCase()]]||0};
  if(/^Max Settlements \+\d+$/i.test(t))return {r:+C.stdIndE||0};
  if(/^Max Armies \+\d+$/i.test(t))return {r:+C.stdProE||0};
  if(/^Your capital may Expand to a Metropolis$/i.test(t))return {r:aiMetroOpen(p)?+AI_METRO.sov:0};   // the Renown for a Metropolis, while it can still be had
  if(/^In addition, may use the Sacred War action$|^A player gains this Doubt from only one /i.test(t))return {};
  if((m=/^Intrigue Phase: Authority \+(\d+) on one of your Prowess Envoys$/i.exec(t)))return {r:(+C.stdProR||0)*wf};
  if(/^Intrigue Phase: target an Envoy and a player with a lower Cunning value/i.test(t))return {r:(+C.stdCunCC||0)*cf};
  if(/^Players may not Oppose your Industry Envoys if your Prowess value is higher$/i.test(t))return {g:B.wEnvoyPower*low("Prowess").length/Math.max(1,X.rivals.length)};
  if(/^Players may not target you with Cunning actions if your Cunning value is higher$/i.test(t))return {g:B.wPrepared*low("Cunning").filter(q=>X.dv(q,"Cunning")>=RIS).length};
  if(/^Once per Envoy Phase, if your non-Cunning Envoy passes/i.test(t))return {g:B.wEnvoyPower};
  if(/^Immune /i.test(t))return {g:PG*T*S.immune};
  if((m=/^Faith \+(\d+) each Empire Phase$/i.exec(t)))return {g:+m[1]*PG*T};
  // once a year; a player already under another Zealot gains nothing from this one
  if((m=/^In Spring: each other non-allied player with a lower Piety value gains Doubt \+(\d+)$/i.exec(t)))return {g:+m[1]*C.wRivalDoubt*low("Piety").filter(q=>!X.rivals.some(z=>!sameP(z,q)&&X.dv(z,"Piety")>=EST&&X.dv(z,"Piety")>X.dv(q,"Piety"))).length};
  if(/^Whenever a Piety Envoy you send is Endorsed, you may also perform an Industry action$/i.test(t))return {g:S.endAct*T*S.act};
  if((m=/^If your Public Order would be set below (-?\d+), set it to/i.exec(t)))return {g:Math.max(0.5,+m[1]-(+p.board.po||0))*0.5*PG*T};
  const b=aiBWClause(p,X,t,{});return b.unpriced?{un:1}:{g:(b.gold||0)+(b.po||0)+(b.fx||0)};}
// {Industry:{Rising,Established,Sovereign}, …} in Renown over a full horizon; list (optional) collects each clause's worth
function aiStandWorth(p,list){const X=aiBWSit(p),C=aiHardCfg(),W=aiTW(AI_SEAT||p),PG=(+RC.AI_PO_GOLD||0)*X.T||1,rate=(+C.stdPieR||0)/aiTwX(W,"pStPie")/PG,out={};
  DOMAINS.forEach(d=>{out[d]={};const s=d.slice(0,3),x=aiTwX(W,"w"+s),un=1/aiTwX(W,"pSt"+s);["Rising","Established","Sovereign"].forEach(t=>{let v=0;
    String(((DATA.domainBoard||{})[d]||{})[t]||"").replace(/^[^:]+:\s*/,"").split(/;\s*|\.\s+(?=[A-Z])/).map(s=>s.trim().replace(/\.$/,"")).filter(Boolean).forEach(c=>{const z=aiStandClause(p,X,c,d,t),r=((+z.r||0)*un+(+z.g||0)*rate)*x;v+=r;if(list)list.push([d,t,c,z.un?"not read":+r.toFixed(3)]);});
    out[d][t]=v;});});return out;}
