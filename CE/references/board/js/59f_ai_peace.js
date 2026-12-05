// ---- AI: war weariness (Dec 2 2026) ---------------------------------------------------------------------------------------------
// Sims q1 (56 games, 40 turns): the median war lasted 16 turns and 124 of 161 war spells were still on at the end. At War, every
// Oppose on a seat's Envoy and every hostile action lowers its memory of the enemy (aiRel), so after a few turns of war it
// "remembers <enemy> as hostile" and refuses every Peace Treaty (aiTreatyAccept), Negotiate included, for the rest of the game,
// even when the war is shutting down both sides' Envoys.
// Here a seat accepts a Peace Treaty it would refuse once it has been At War with the offerer for long enough and the war isn't
// going its way (aiWarGoing: stronger Army, Treasury holding, Public Order above -4, Bandits in hand). How long scales with the
// culture's grudge (AI_TEMPERAMENT): AI_PEACE.base + AI_PEACE.grudge x grudge turns. The offer side is unchanged: a seat offers
// peace only when its own war isn't going its way (aiTreatyType).
// Knobs: AI_PEACE (AI_PEACE_OVERRIDE). The values are AI weights, not rules numbers.
const AI_PEACE=Object.assign({on:1,base:4,grudge:2},globalThis.AI_PEACE_OVERRIDE||{});
function aiWarSince(p){const m=aiMem(p);m.warSince=m.warSince||{};return m.warSince;}
// turns At War with q, counted from the first turn this seat saw the war
function aiWarLen(p,q){const t=aiWarSince(p)[String(q.id)];return t==null?0:tTurn()-t;}
{const _learn=aiLearn;aiLearn=function(p,R){const out=_learn(p,R),W=aiWarSince(p);
  D.players.forEach(q=>{if(sameP(q,p))return;const k=String(q.id);if(effPair(p.id,q.id).war){if(W[k]==null)W[k]=tTurn();}else delete W[k];});
  return out;};}
{const _acc=aiTreatyAccept;aiTreatyAccept=function(q,p,type){const a=_acc(q,p,type);
  if(a.ok||type!=="Peace Treaty"||!AI_PEACE.on||!effPair(q.id,p.id).war)return a;
  const g=+((typeof aiTemper==="function"?aiTemper(q):{}).grudge??2),need=AI_PEACE.base+AI_PEACE.grudge*g,len=aiWarLen(q,p);
  if(len>=need&&!aiWarGoing(q,p))return {ok:true,why:"tired of the war ("+len+" turns)"};
  return a;};}
