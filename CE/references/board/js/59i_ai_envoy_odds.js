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
  let net=innateInf(p,dom,false)+aiAuthPlus(p,dom),canOpp=0;const E0={owner:p,dom,council:false},n=Math.max(1,personalEnvoys(p)),opp=[];
  D.players.forEach(q=>{if(sameP(q,p)||!seated().includes(q))return;const cap=Math.max(1,voteCap(q,dom,false)),blk=opposeBlock(q,E0);if(!blk)canOpp++;
    if(aiOn(q)){const v=aiVoteShare(q,p,dom,n);net+=v.a==="S"?v.x:v.a==="O"?-v.x:0;if(v.a==="O"&&v.x>0)opp.push({q,x:v.x});return;}
    if(!blk&&(effPair(p.id,q.id).war||aiRel(p,q)<=-3)){net-=cap;opp.push({q,x:cap});}else if(aiFriend(p,q))net+=1;});
  // Dec 19 2026 (designer): the seat's own tools against that Opposition, which the Envoy choice didn't see before.
  // Clandestine Councilor: one opposer with a lower value in its Domain Abstains (aiIntrigue aims it at that opposer).
  // Jester's Court: the first Oppose on the seat's Envoy is reduced (by its value, at most that Oppose).
  // Execution Dock (short paths): an opposer's first Oppose of the phase counts more; it lands on one Envoy, so 1 in n of this seat's
  opp.forEach(o=>{const u=fxOf(o.q,"oppUp").filter(f=>!f.dom||f.dom===dom).reduce((a,f)=>a+f.val*(f.q||1),0)/n;if(u){net-=u;o.x+=u;}});
  if(opp.length){opp.sort((a,b)=>b.x-a.x);
    const cs=standingHit(p.board,"intrigue_silence");if(cs){const sd=cs.m[1],mine=(p.board.domains||{})[sd]||0,i=opp.findIndex(o=>((o.q.board.domains||{})[sd]||0)<mine);
      if(i>=0){net+=opp[i].x;opp.splice(i,1);}}
    const jv=fxOf(p,"jester").filter(f=>+f.n===1&&(!f.dom||f.dom===dom)).reduce((a,f)=>a+(+f.val||0),0);if(jv&&opp.length)net+=Math.min(jv,opp[0].x);}
  net=Math.round(net*10)/10;
  let c=aiOddsC(net);
  if(!canOpp&&net>=ETH.Passed)c=Math.max(c,1);
  // Forgery Workshop: a Failed Cunning Envoy may be sent again (a Cunning culture takes it, 59e_ai_extras.js): a second chance
  if(dom==="Cunning"&&srcMatch(p.board,"forge_retry").length&&aiDoms(p).includes("Cunning")){const q=Math.min(1,c);c+=(1-q)*q;}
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
// Dec 19 2026 (designer): Dark Scriptorium gives an opposer Doubt +N. An AI voter Opposes such a seat's Envoy only At War (w 4+)
// or while that Doubt keeps its Public Order above 0; otherwise it Abstains.
{const _vw0=aiVoteWant;aiVoteWant=function(p,E){const r=_vw0(p,E);if(!r||r.a!=="O"||!E||!E.owner||(+r.w||0)>=4)return r;
  const n=srcMatch(E.owner.board,"oppose_doubt").reduce((a,x)=>a+(+x.m[1]||0),0);if(!n)return r;
  if((+p.board.po||0)-n>0)return Object.assign({},r,{why:r.why+" (Doubt +"+n+")"});
  return {a:"A",x:0,w:0,why:"Opposing "+E.owner.name+" costs Doubt +"+n+" (Public Order "+(+p.board.po||0)+")"};};}
const aiOutcomeBand=n=>n<=ETH.Condemned?0:n<=ETH.Failed?1:n<ETH.Endorsed?2:3;
let AI_PIVOT_BUSY=false;
{const _vw=aiVoteWant;aiVoteWant=function(p,E){const r=_vw(p,E);
  if(!AI_ENVOY_ODDS.on||!AI_ENVOY_ODDS.pivot||AI_PIVOT_BUSY||!r||r.a!=="O"||!/^default:/.test(r.why||"")||!E||!E.owner||E.council)return r;
  AI_PIVOT_BUSY=true;try{const o=E.owner,dom=E.dom,n=Math.max(1,personalEnvoys(o));let net=innateInf(o,dom,false)+aiAuthPlus(o,dom);
    D.players.forEach(q=>{if(sameP(q,p)||sameP(q,o)||!seated().includes(q)||!aiOn(q))return;const v=aiVoteShare(q,o,dom,n);net+=v.a==="S"?v.x:v.a==="O"?-v.x:0;});
    const x=Math.min(Math.max(1,voteCap(p,dom,false)),Math.ceil((+r.x||0)*aiArch(p).vote));
    if(aiOutcomeBand(net-x)<aiOutcomeBand(net))return r;
    return {a:"A",x:0,w:0,why:"no Oppose: "+x+" wouldn't change "+o.name+"'s "+dom+" Envoy (expected Net "+Math.round(net*10)/10+")"};}
  finally{AI_PIVOT_BUSY=false;}};}
// Kingmaker (Dec 19 2026): with the Edict open to it, an AI that isn't hostile to the owner Supports just enough to carry an Envoy another
// player has Opposed past Failed, and an AI already Opposing adds just enough to Fail one another player Supports — each a token (Dec 28 2026)
{const _vwK=aiVoteWant;aiVoteWant=function(p,E){const r=_vwK(p,E);
  try{if(!EDICTS["Political Mastermind"]||!r||!E||!E.owner||E.council||sameP(p,E.owner)||edictClosed(p.board,"Political Mastermind"))return r;
    const by=a=>(E.votes||[]).some(v=>v.a===a&&+v.eff>0&&v.who&&!sameP(v.who,p));
    const cap=Math.max(1,voteCap(p,E.dom||"Prowess",false)),net=(+E.innate||0)+(+E.sup||0)-(+E.opp||0),tok=+p.board.kingTok||0,need=+EDICTS["Political Mastermind"].tokens||10;
    if(by("O")&&(r.a==="A"||r.a==="S")&&!aiFoe(p,E.owner)&&net<=ETH.Failed){const x=ETH.Failed+1-net;if(x>=1&&x<=cap)return {a:"S",x:Math.max(x,r.a==="S"?+r.x||0:0),w:Math.max(+r.w||0,2),why:"Political Mastermind: carry "+E.owner.name+"'s Edict ("+tok+"/"+need+")"};}
    if(by("S")&&r.a==="O"&&net>ETH.Failed){const x=net-ETH.Failed;if(x<=cap)return Object.assign({},r,{x:Math.max(+r.x||0,x),why:r.why+" · Political Mastermind: Fail it ("+tok+"/"+need+")"});}
  }catch(e){}
  return r;};}
