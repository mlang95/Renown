// ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other
// aiCandidates layer (55 base, 56 hard, 58 temperament, 59 camps), so the lifts below are not out-bid by a later "share of the
// top score" lift (59_ai_camps lifts a camp hunt to 1.05–1.2× the top, which buried Declare War every turn).
// Order, highest first:
//   1. sheltering from / defending home against a Bandit Army (left as scored)
//   1b. at Public Order −6 or below: whatever raises Public Order (and nothing below runs that turn)
//   2. raising a better Retinue than an Army the seat fields (retUp) — "use the gear"
//   3. a war culture (temperament war 3+) declaring a war it can win: top × (0.8 + 0.1 × war) — war 3 ×1.1, 4 ×1.2, 5 ×1.3
//   4. a war culture at war: Move before Build
const AI_ORDER={retUp:1.1,warBase:0.8,warStep:0.1,moveOverBuild:1.1,poAlarm:-6,poLift:1.15};
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!L.length)return L;
  const home=c=>c.act==="Move"&&(c.shelter||/^defend/.test(c.why||"")),best=f=>Math.max(0,...L.filter(f).map(c=>+c.score||0));
  const lift=(c,v,why)=>{if((+c.score||0)<v){c.score=v+0.01;c.why=(c.why||"")+" · "+why;}};
  // 2. a better Retinue first: a full Army can't change its Retinue (Muster's text) unless it can afford the automatic upgrade
  //    (aiOutfit), so raising the better one is the way up
  {const up=L.filter(c=>c.retUp);if(up.length){const t=best(c=>!c.retUp&&!home(c));up.forEach(c=>lift(c,t*AI_ORDER.retUp,"better Retinue first"));}}
  // 1b. Public Order alarm (Nov 26 2026): at AI_ORDER.poAlarm or below, what raises Public Order outranks everything but home
  //     defence — Holdings / Infrastructure that give the seat Faith, Missionaries to its own Alliance, and a Move onto a camp in its
  //     own Province it beats (ends Local Unrest, Restored Order Faith). Seats used to sit at the floor a median 7 turns picking
  //     Move / Repair / Muster. War and Move-before-Build wait while it lasts
  if((+p.board.po||0)<=AI_ORDER.poAlarm){
    const mv=aiMovable(p),hunt=typeof aiMyCamps==="function"&&aiMyCamps(p).some(x=>mv.some(a=>aiHuntOk(a,{kind:"bandit",camp:x.k})));
    const raises=c=>{const sub=String(c.sub||"");
      if(c.act==="Build"&&sub.startsWith("b:"))return aiHoldPO(sub.slice(2))>0;
      if(c.act==="Improve"&&sub.startsWith("i:"))return /Faith \+/i.test(String((INFRA[sub.slice(2)]||{}).effect_raw||""));
      if(c.act==="Send Missionaries")return String(c.tgt||"").startsWith("al:");
      return c.act==="Move"&&hunt&&c.bandit&&!c.shelter&&!c.garrison&&!/^defend/.test(c.why||"");};
    const t=best(c=>!home(c));L.filter(raises).forEach(c=>lift(c,t*AI_ORDER.poLift,"Public Order "+(+p.board.po||0)+": raise it first"));
    return L.sort((x,y)=>y.score-x.score);}
  const war=typeof aiWarmonger==="function"&&aiWarmonger(p)?+aiTemper(p).war||0:0;
  // 3. Declare War (the temperament layer offers it only on a rival it should beat: AI_WAR_EDGE)
  if(war){const dw=L.filter(c=>c.act==="Declare War");if(dw.length){const t=best(c=>c.act!=="Declare War"&&!c.retUp&&!home(c));
    dw.forEach(c=>lift(c,t*(AI_ORDER.warBase+AI_ORDER.warStep*war),"war "+war+": declare"));}}
  // 4. at war: Move before Build
  if(war&&D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war)){const bld=best(c=>c.act==="Build");
    L.forEach(c=>{if(c.act==="Move"&&c.war&&!c.shelter&&(+c.score||0)>0)lift(c,bld*AI_ORDER.moveOverBuild,"at war: Move before Build");});}
  return L.sort((x,y)=>y.score-x.score);};}
