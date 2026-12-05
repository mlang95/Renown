// ---- AI: targets for Extort slots (Dec 3 2026) ---------------------------------------------------------------------------------
// A bare "Extort N" (or "In <Season>: Extort N", "Extort N twice") on a Holding is a slot whose target its owner picks
// (b.exTo, Empire Phase ▸ Extort; 70_rules.js extortSlots / exTargets). Only the UI set it, so AI seats never Extorted:
// q25 (112 games): 75 Spring seat-turns holding Court Artists or Interrogation Chambers, no Extort from either.
// Now, at the Extort step, every slot of an AI seat targets a rival: one it's At War with first, else a non-allied one,
// else anyone, the richest first (an Extort takes only gold that exists), chosen again each Extort step.
// Knob: AI_EXTORT_TGT (env AI_EXTORT_TGT as JSON; {"on":0} = off).
const AI_EXTORT_TGT=Object.assign({on:1},globalThis.AI_EXTORT_TGT_OVERRIDE||{});
function aiExtortTarget(p){const O=seated().filter(q=>!sameP(q,p)),tr=q=>+q.board.treasury||0,rich=L=>L.slice().sort((a,b)=>tr(b)-tr(a))[0]||null;
  return rich(O.filter(q=>effPair(p.id,q.id).war&&tr(q)>0))||rich(O.filter(q=>!alliedP(p,q)))||rich(O);}
function aiSetExtortTargets(){if(!AI_EXTORT_TGT.on)return;
  D.players.forEach(p=>{if(!aiOn(p))return;const L=extortSlots(p.board);if(!L.length)return;const b=p.board;b.exTo=b.exTo||{};
    const q=aiExtortTarget(p);if(!q)return;L.forEach(x=>{b.exTo[x.key]=String(q.id);});});}
{const _r=runAutoExtort;runAutoExtort=function(dry){if(!dry)aiSetExtortTargets();return _r.apply(this,arguments);};}
