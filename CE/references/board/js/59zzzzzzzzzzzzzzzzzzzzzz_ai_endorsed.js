// ---- An extra action when an Envoy is Endorsed (Supreme Hierophant, trial RENOWN_PIETY_INDUSTRY, Dec 25 2026) ----
// Nothing here acts unless the Sovereign Piety text gives it. What the AI does with it:
//   plan   its Piety candidates are worth their own score + the chance to be Endorsed x its best Industry candidate, less for each further one
//   aim    Sovereign Piety is worth sov x what it was with the Public Order floor
//   deny   a rival ahead on Renown whose Piety Envoy starts at Endorsed is Opposed with 1, as an Industry Envoy already is (59h_ai_hard_plays.js)
const AI_ENDACT=Object.assign({on:1,next:0.7,sov:2.5,deny:1},globalThis.AI_ENDACT_OVERRIDE||{});
const aiEndText=()=>(((DATA.domainBoardFx||{}).Piety||{}).Sovereign||[]).some(f=>f.k==="endorseAct");
function aiSovActW(){return +AI_ENDACT.on&&aiEndText()?AI_ENDACT.sov:1;}
const aiEndP=net=>net>=5?0.97:net>=4?0.74:net>=3?0.39:net>=2?0.07:0;   // Endorsed by expected net Authority (59i_ai_envoy_odds.js, measured)
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!+AI_ENDACT.on||!L.length)return L;const F=fxOf(p,"endorseAct").concat(fxOf(p,"endorseMore").map(f=>({from:f.dom,to:f.dom})));if(!F.length)return L;
  const P=aiSit(p).pass||{};F.forEach(f=>{const own=P[f.to]&&P[f.to].c>0?P[f.to].c:1,best=Math.max(0,...L.filter(c=>c.dom===f.to).map(c=>(+c.score||0)/own)),pe=aiEndP((P[f.from]||{}).net);if(!(best*pe>0))return;
    let w=best*pe;L.filter(c=>c.dom===f.from).sort((a,b)=>b.score-a.score).forEach(c=>{c.score=(+c.score||0)+w;c.why=(c.why||"")+" · + "+f.to+" action if Endorsed";w*=AI_ENDACT.next;});});
  return L.sort((x,y)=>y.score-x.score);};}
{const _v=aiVoteWant;aiVoteWant=function(p,E){const r=_v.apply(this,arguments);if(!+AI_ENDACT.on||!+AI_ENDACT.deny||!E||!E.owner||E.council||sameP(E.owner,p)||alliedP(p,E.owner)||!aiHardPlay(p,"check"))return r;
  if(r&&r.a!=="A"&&!(r.a==="S"&&/^like-minded/.test(r.why||"")))return r;const o=E.owner;if(!fxOf(o,"endorseAct").concat(fxOf(o,"endorseMore")).some(f=>(f.from||f.dom)===E.dom)||opposeBlock(p,E))return r;
  return edictTotal(o)>edictTotal(p)&&innateInf(o,E.dom,false)>=ETH.Endorsed?{a:"O",x:1,w:1.5,why:"deny "+o.name+"'s Endorse (ahead on Renown)"}:r;};}
