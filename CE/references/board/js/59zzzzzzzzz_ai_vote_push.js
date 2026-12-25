// ---- AI votes: back friends and oppose foes with everything (Dec 17 2026, designer) ----
// "AI needs logic to support friends and oppose enemies, regardless of outcome. If more players are opposing then more players
// will need to support in order to counteract it." After aiVoteAll's first pass, an AI seat tops up every vote it holds for a
// reason (friend, ally, treaty partner, patron: Support; foe, At War, blocked treaty: Oppose; aiVoteWant weight 2+) to its Max
// Influence on that Edict, out of the Influence it has left. Edicts where the other side has more Influence committed go first, so
// Opposes on a friend's Edict draw Supports, and the other way round. Likes (weight 1) and default Opposes (0.5) stay as they are.
// With wants still unfilled on a contested Edict (the other side at least level) in the Envoy Phase, it buys Influence with its
// gold-for-Influence exchanges (Aristocratic Court: "Up to three times in the Intrigue Phase: spend 2000 gold for Influence +1"),
// one use at a time, only while its cash outlook to next Winter stays at or above zero.
const AI_VPUSH={on:true,minW:2,buy:true};
function aiVoteSides(E,skip){let s=0,o=0;seated().forEach(q=>{if(skip&&sameP(q,skip))return;const v=(tCur(q).votes||{})[E.id];
  if(v&&v.a==="S")s+=+v.x||0;else if(v&&v.a==="O")o+=+v.x||0;});return {s,o};}
function aiPushRoom(p,R){const c=tCurW(p);let room=Math.max(0,(R.pool[p.id]??inflPool(p))-(R.spent[p.id]||0))-aiTallyReserve(p,R);
  Object.keys(c.votes||{}).forEach(id=>{const v=c.votes[id];if(v&&(v.a==="S"||v.a==="O")&&!(R.envoys||[]).some(E=>E.id===id&&voteCast(E,p)))room-=+v.x||0;});
  return room;}
// the Edicts this seat wants to push: [{E,a,gap,press,w,why}], contested first
function aiPushWants(p,R){const c=tCurW(p);c.votes=c.votes||{};
  return (R.plan||[]).filter(E=>!E.council&&E.owner&&!sameP(E.owner,p)&&!voteCast(E,p)).map(E=>{const v=aiVoteOk(p,E,aiVoteWant(p,E));
    if(!v||(v.a!=="S"&&v.a!=="O")||!(+v.w>=AI_VPUSH.minW))return null;
    const cur=c.votes[E.id],have=cur&&cur.a===v.a?+cur.x||0:0,cap=Math.max(1,voteCap(p,E.dom||"Prowess",E.council)),sd=aiVoteSides(E,p);
    return {E,a:v.a,have,gap:cap-have,press:v.a==="S"?sd.o-sd.s:sd.s-sd.o,w:+v.w,why:v.why};})
    .filter(x=>x&&x.gap>0).sort((x,y)=>(y.press>0)-(x.press>0)||y.press-x.press||y.w-x.w);}
function aiPushSpend(p,R){let room=aiPushRoom(p,R),ch=false;const c=tCurW(p);
  aiPushWants(p,R).forEach(x=>{if(room<1)return;const add=Math.min(x.gap,Math.floor(room));if(add<1)return;room-=add;
    c.votes[x.E.id]={a:x.a,x:x.have+add,ts:tnow()};ch=true;
    aiNote(p,(x.a==="S"?"Support ":"Oppose ")+(x.have+add)+" on "+x.E.owner.name+"'s "+x.E.dom+" Envoy: "+x.why+(x.press>0?" (countering "+x.press+")":""),true);});
  return ch;}
// one exchange use (the board's DO.xch, without the screen): gold out, Influence in
function aiExchangeOnce(p){if(tPhase()!=="envoy")return false;
  const st=onceState(p,false),e=onceEffects(p).find(e=>e.x&&(+st[e.key]||0)<+e.x[1]);if(!e)return false;
  const gold=+e.x[2],inf=+(e.x[3]||e.x[4])||0;if(!inf||(+p.board.treasury||0)<gold)return false;
  if(aiCashOutlook(p,0,gold).low<0)return false;
  tGold(p.board,-gold,e.n+": exchange for Influence +"+inf);const c=tCurW(p);c.inflAdj=(+c.inflAdj||0)+inf;st[e.key]=(+st[e.key]||0)+1;
  aiNote(p,e.n+": −"+gold.toLocaleString()+" gold → +"+inf+" Influence",true);return inf;}
{const _va=aiVoteAll;aiVoteAll=function(p,R){let ch=_va(p,R);if(!AI_VPUSH.on)return ch;
  if(aiPushSpend(p,R))ch=true;
  if(AI_VPUSH.buy)for(let k=0;k<6;k++){const w=aiPushWants(p,R).filter(x=>x.press>=0);if(!w.length||aiPushRoom(p,R)>=1)break;
    const inf=aiExchangeOnce(p);if(!inf)break;R.pool[p.id]=(R.pool[p.id]??0)+inf;ch=true;if(aiPushSpend(p,R))ch=true;}
  return ch;};}
