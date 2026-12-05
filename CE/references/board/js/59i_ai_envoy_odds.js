// ---- AI: Envoy odds that count the voters' Influence (Dec 2 2026) ---------------------------------------------------------------
// q6 (112 games, 40 turns): Envoys the AI sent at a predicted Net 1 Failed 30% of the time (Vorghith 71%), at 2-3 Failed 12%; a
// Failed Envoy also costs Doubt 1. Trace (board_h14, seed 5, 30 turns): the Net came out 1.5 below the prediction on average,
// 85 of 148 Envoys lower. aiPassChance counted every AI voter's full wanted vote on this Envoy, but aiVoteAll spends a voter's
// Influence on the Envoys it cares most about first (Oppose At War w4, grudges w3, friends w2, like-minded w1) within its pool,
// so the Support it would give a low-priority Envoy is often gone by the time it gets there.
// Now each AI voter's pool is shared out the way aiVoteAll does it, over the Envoys it expects this turn: each seat's declared
// Envoys (aiPlan), its lead Domain while undeclared, and this seat's other Envoys in the same Domain. This Envoy gets what is
// left at its priority; at an equal priority it gets its share (the order among them isn't known). Other voters (human seats)
// keep the memory rule.
// Pass chance by the new predicted Net (8 traced games, 1166 Envoys, board_h15): -3 or less 0% (0 of 94), -2 28%, -1 25%, 0 34%,
// 1 82%, 2 99% (Endorsed 7%), 3 99% (39%), 4 100% (74%), 5+ 100% (97%). The score multiplier follows it (Endorsed counts a bit
// more): an Envoy that can't Pass scores 0, so it isn't sent (sending is optional; a Failed Envoy costs Doubt 1, a Condemned one
// its Domain's penalty). An Envoy that will likely Fail (multiplier under AI_ENVOY_ODDS.hold) isn't sent either when that
// Doubt 1 would take Public Order to the seat's faith floor (aiIntents).
// Knob: AI_ENVOY_ODDS (env AI_ENVOY_ODDS as JSON; {"on":0} = the old prediction and multipliers, and every default Oppose;
// {"pivot":0} = the default Oppose always cast, see the end of this file).
const AI_ENVOY_ODDS=Object.assign({on:1,hold:0.5,pivot:1,low:[0.06,0.18,0.38]},globalThis.AI_ENVOY_ODDS_OVERRIDE||{});
// Dec 3 2026 recalibration (q15, 112 games, board_h23, 6,300 Envoys sent at a predicted Net of -2 to 2): -2 Passed 6% (Condemned 11%), -1 18%,
// 0 38%, 1 80%, 2 96%; the curve gave 0.3 to all of -2 / -1 / 0 (q15 game 2: Voldrastel sent its one Prowess Envoy at Net -2 three
// turns running, every one Failed). AI_ENVOY_ODDS.low = the multipliers for Net Passed-3, Passed-2, Passed-1.
function aiOddsC(net){const k=Math.round(+net||0),lo=AI_ENVOY_ODDS.low||[0.06,0.18,0.38];
  return k>=ETH.Endorsed?1.15:k>=ETH.Endorsed-1?1.05:k>=ETH.Passed+1?1:k>=ETH.Passed?0.8:k>ETH.Condemned+1?(lo[k-ETH.Passed+3]??0):0;}
// what AI voter q is expected to put on owner o's Envoy of dom this turn: {a, x} (x may be fractional: an expectation)
function aiVoteShare(q,o,dom,nOwn){const E0={owner:o,dom,council:false},v=aiVoteOk(q,E0,aiVoteWant(q,E0));if(v.a==="A")return {a:"A",x:0};
  const vm=aiArch(q).vote,xOf=(vv,d)=>vv.a==="A"?0:Math.min(Math.max(1,voteCap(q,d,false)),Math.ceil((+vv.x||0)*vm));
  const want=xOf(v,dom);if(want<1)return {a:"A",x:0};
  let hi=0,tie=0;
  D.players.forEach(r=>{if(sameP(r,q)||!seated().includes(r))return;const pl=PT(r).aiPlan;
    const L=sameP(r,o)?Array(Math.max(0,nOwn-1)).fill(dom):pl&&pl.turn===tTurn()?pl.list.map(x=>x.dom):Array(personalEnvoys(r)).fill(aiDoms(r)[0]||"Industry");
    L.forEach(d=>{const E1={owner:r,dom:d,council:false},w=aiVoteOk(q,E1,aiVoteWant(q,E1)),x=xOf(w,d);if(!x)return;if(w.w>v.w)hi+=x;else if(w.w===v.w)tie+=x;});});
  const room=Math.max(0,inflPool(q)-hi),x=room>=tie+want?want:room*want/(tie+want);
  return {a:v.a,x:x<0.5?0:x};}
{const _pc=aiPassChance;aiPassChance=function(p,dom){if(!AI_ENVOY_ODDS.on)return _pc(p,dom);
  let net=innateInf(p,dom,false),canOpp=0;const E0={owner:p,dom,council:false},n=Math.max(1,personalEnvoys(p));
  D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const cap=Math.max(1,voteCap(q,dom,false)),blk=opposeBlock(q,E0);if(!blk)canOpp++;
    if(aiOn(q)){const v=aiVoteShare(q,p,dom,n);net+=v.a==="S"?v.x:v.a==="O"?-v.x:0;return;}
    if(!blk&&(effPair(p.id,q.id).war||aiRel(p,q)<=-3))net-=cap;else if(aiFriend(p,q))net+=1;});
  net=Math.round(net*10)/10;
  let c=aiOddsC(net);
  if(!canOpp&&net>=ETH.Passed)c=Math.max(c,1);
  return {net,c};};}
{const _int=aiIntents;aiIntents=function(p){const out=_int(p);if(!AI_ENVOY_ODDS.on)return out;const po=+p.board.po||0;
  return out.filter(x=>{if(x.net==null)return true;const c=aiOddsC(x.net);if(c>=AI_ENVOY_ODDS.hold||po-1>(x.floor??-99))return true;
    aiNote(p,"Envoy held back: "+x.dom+" "+x.act+" would likely Fail (Net "+x.net+") and its Doubt 1 would reach the faith floor "+x.floor,true);return false;});};}
// ---- the default Oppose only where it changes the outcome ----
// aiVoteWant's last rule Opposes 1 on any non-friend's Cunning or Piety Envoy (w 0.5). Traces (8 games, board_h16): 168 such
// Opposes of 1, 30 of them (18%) changed the outcome; every one costs the voter standing with the Envoy's owner (aiLearn: -1
// each), and a seat at -3 is "hostile" (aiFoe) and gets Doubt 2 from Send Missionaries each turn (q8: Vorghith, no Piety,
// Opposed the Piety seats' Envoys and drew 15% of all Missionaries). Now that Oppose is cast only when the Envoy's expected Net
// without this voter (its Authority plus the other AI voters' shares, aiVoteShare) would drop to a lower outcome with it:
// Endorsed to Passed, or Passed to Failed. AI_ENVOY_ODDS.pivot: 0 = always cast it, as before.
const aiOutcomeBand=n=>n<=ETH.Condemned?0:n<=ETH.Failed?1:n<ETH.Endorsed?2:3;
let AI_PIVOT_BUSY=false;
{const _vw=aiVoteWant;aiVoteWant=function(p,E){const r=_vw(p,E);
  if(!AI_ENVOY_ODDS.on||!AI_ENVOY_ODDS.pivot||AI_PIVOT_BUSY||!r||r.a!=="O"||!/^default:/.test(r.why||"")||!E||!E.owner||E.council)return r;
  AI_PIVOT_BUSY=true;try{const o=E.owner,dom=E.dom,n=Math.max(1,personalEnvoys(o));let net=innateInf(o,dom,false);
    D.players.forEach(q=>{if(sameP(q,p)||sameP(q,o)||!seated().includes(q)||!aiOn(q))return;const v=aiVoteShare(q,o,dom,n);net+=v.a==="S"?v.x:v.a==="O"?-v.x:0;});
    const x=Math.min(Math.max(1,voteCap(p,dom,false)),Math.ceil((+r.x||0)*aiArch(p).vote));
    if(aiOutcomeBand(net-x)<aiOutcomeBand(net))return r;
    return {a:"A",x:0,w:0,why:"no Oppose: "+x+" wouldn't change "+o.name+"'s "+dom+" Envoy (expected Net "+Math.round(net*10)/10+")"};}
  finally{AI_PIVOT_BUSY=false;}};}
