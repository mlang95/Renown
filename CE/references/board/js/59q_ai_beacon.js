// ---- AI: Beacon Towers' reactive Prowess action (Dec 3 2026; at-War March trigger since the designer's rewrite) ------------------
// "Whenever an at-War player performs a March action, you may perform a Prowess action" (marchTriggers; the older "non-allied Army
// ends a Prowess action within your Province" wording goes through moveEndTriggers): the board
// only posted a note (moveEndTriggers -> BEACON_Q), so an AI holder never took it. After each Army move (and Pillage / Muster) an AI
// seat whose Beacon Towers fired performs one Prowess action now with aiMove (defend: attack the intruder if the odds hold, else
// position). Once per turn per seat (its choice: the "may"), and never from inside another Beacon reaction (no ping-pong).
// Knob: AI_BEACON (env AI_BEACON as JSON; {"on":0} = off).
const AI_BEACON=Object.assign({on:1,perTurn:1},globalThis.AI_BEACON_OVERRIDE||{});
let AI_BEACON_BUSY=false;
function aiBeaconDrain(){if(AI_BEACON_BUSY){BEACON_Q.length=0;return;}
  const ids=[...new Set(BEACON_Q.splice(0))];if(!AI_BEACON.on)return;
  AI_BEACON_BUSY=true;try{ids.forEach(id=>{const q=pById(id);if(!q||!aiOn(q))return;const pt=PT(q),t=tTurn();
    if(pt.beaconT===t&&(+pt.beaconN||0)>=AI_BEACON.perTurn)return;if(pt.beaconT!==t){pt.beaconT=t;pt.beaconN=0;}
    let r="";try{r=aiMove(q);}catch(e){r="";}if(!r||/^no /.test(r))return;pt.beaconN=(+pt.beaconN||0)+1;aiNote(q,"Beacon Towers (Prowess action): "+r);});}
  finally{AI_BEACON_BUSY=false;}}
{const _m=moveArmyTo;moveArmyTo=function(dk){const r=_m(dk);if(BEACON_Q.length)aiBeaconDrain();return r;};}
{const _p=prowessEndTriggers;prowessEndTriggers=function(c,a){_p(c,a);if(BEACON_Q.length)aiBeaconDrain();};}
