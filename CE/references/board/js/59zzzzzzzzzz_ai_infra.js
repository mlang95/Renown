// ---- AI: the builders' lean on Infrastructure and Wonders (Dec 18 2026, designer) ----
// "Make sure all infrastructure is considered by all players, but realistically it should favour those who build towards the
// Office of Works at least because of all the build timer reductions." Every seat already scores every Infrastructure it can
// Improve, and (55_ai.js, same day) every Wonder it can start. This lifts those Improve candidates for the builders:
// x (1 + perCut x the Build Timer the seat cuts now: "Build Timer -N" on its active Holdings, Infrastructure and Wonders)
// x (1 + planLift while Office of Works is one of its Monument chains or already placed), at most maxLift in all.
// Knob: AI_INFRA (env AI_INFRA as JSON; {"on":0} = off).
const AI_INFRA=Object.assign({on:1,perCut:0.12,planLift:0.25,maxLift:1.8,works:"Office of Works"},globalThis.AI_INFRA_OVERRIDE||{});
function aiBuilderLean(p){const b=p&&p.board;if(!AI_INFRA.on||!b)return {m:1,cut:0,plan:false};
  const cut=Math.max(0,-(+withBoard(b,()=>buildTimerMod().mod)||0));
  const plan=(b.placed||[]).some(x=>x.name===AI_INFRA.works)||aiChains(p).some(c=>!c.gear&&c.t===AI_INFRA.works);
  return {m:Math.min(AI_INFRA.maxLift,(1+AI_INFRA.perCut*cut)*(plan?1+AI_INFRA.planLift:1)),cut,plan};}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!AI_INFRA.on||!L.length)return L;
  const lean=aiBuilderLean(p);if(!(lean.m>1))return L;let ch=false;
  L.forEach(c=>{if(c.act!=="Improve"||!/^[iw]:/.test(String(c.sub||"")))return;c.score*=lean.m;ch=true;
    c.why=(c.why||"")+" · builder ×"+lean.m.toFixed(2)+(lean.cut?" (Build Timer −"+lean.cut+")":"")+(lean.plan?" ("+AI_INFRA.works+" plan)":"");});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
// ---- gold sink (Dec 20 2026, designer: "I want the ai using infrastructure as a gold sink") ----
// Spare gold = the lower of its Treasury and its cash outlook's low point, less the bill margin and its archetype reserve.
// Above sinkFrom, every Infrastructure / Wonder Improve it can afford scores x (1 + sinkLift x ramp), the ramp running 0 -> 1
// from sinkFrom to sinkFull; the dearer tiers a little more (x (1 + sinkTier x tier index / 4)). Late-game Treasuries sat at
// 120k-250k with Infrastructure finished around turn 35 (Dec 19 2-7 player run). Knobs in AI_INFRA (sink:0 = off).
Object.assign(AI_INFRA,{sink:1,sinkFrom:15000,sinkFull:60000,sinkLift:1.2,sinkTier:0.5},globalThis.AI_INFRA_OVERRIDE||{});
function aiSpareGold(p){const b=p&&p.board;if(!b)return 0;const E=seasonEcon(),t=+b.treasury||0;
  return (E?Math.min(t,aiCashOutlook(p).low):t)-aiCashMargin(p)-(+aiArch(p).reserve||0)-aiWarReserve(p);}
{const TI=["Primitive","Developed","Sophisticated","Prodigious","Wondrous"];
 const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!AI_INFRA.on||!+AI_INFRA.sink||!L.length)return L;
  const sp=aiSpareGold(p);if(!(sp>AI_INFRA.sinkFrom))return L;
  const ramp=Math.min(1,(sp-AI_INFRA.sinkFrom)/Math.max(1,AI_INFRA.sinkFull-AI_INFRA.sinkFrom));let ch=false;
  L.forEach(c=>{const v=String(c.sub||"");if(c.act!=="Improve"||!/^[iw]:/.test(v)||(+c.cost||0)>sp)return;const n=v.slice(2);
    const ti=WON[n]?4:Math.max(0,TI.indexOf((INFRA[n]||{}).tier));const m=(1+AI_INFRA.sinkLift*ramp)*(1+AI_INFRA.sinkTier*ti/4);
    c.score*=m;ch=true;c.why=(c.why||"")+" · gold sink ×"+m.toFixed(2)+" (spare "+Math.round(sp/1000)+"k)";});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
