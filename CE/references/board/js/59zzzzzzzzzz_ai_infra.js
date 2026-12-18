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
