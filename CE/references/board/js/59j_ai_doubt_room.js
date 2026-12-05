// ---- AI: Doubt where it still moves Public Order (Dec 2 2026) -------------------------------------------------------------------
// q8 (112 games, 40 turns): 10,194 Send Missionaries picks aimed at a foe (Doubt 2 on aiSit's first foe); 30% at a seat already at
// Public Order -9 or lower, where Doubt 2 mostly falls off the bottom of the track (PO_MIN) and only holds the seat there.
// Vorghith drew 15% of them, as the "hostile" foe of every Piety seat, and sat at -10 (Uprising) for most of turns 16+: in one
// replay (q8 game 33) three seats sent it 208 Doubt.
// Now a Missionaries pick at a player counts by the Public Order it can still take: x min(1, max(AI_DOUBT_ROOM.min, room / 2)),
// room = the target's Public Order above PO_MIN; and the seat's other foes (aiFoe) are offered as targets too, each at its own
// room, so the Envoy goes where the Doubt lands. The hard AI's subvert play (its Duress mark) is left as it is.
// Knob: AI_DOUBT_ROOM (env AI_DOUBT_ROOM as JSON; {"on":0} = off).
const AI_DOUBT_ROOM=Object.assign({on:1,min:0.25},globalThis.AI_DOUBT_ROOM_OVERRIDE||{});
function aiDoubtRoom(q){const room=(+q.board.po||0)-PO_MIN;return Math.min(1,Math.max(AI_DOUBT_ROOM.min,room/2));}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!AI_DOUBT_ROOM.on||!L.length)return L;
  const isMiss=c=>c.act==="Send Missionaries"&&c.tgt&&!String(c.tgt).startsWith("al:")&&!/subvert/.test(c.why||"");
  const base=L.find(isMiss),bq=base&&pById(base.tgt);if(!bq||aiDoubtRoom(bq)>=1)return L;   // the first foe still has room: as before
  const s0=base.score,foes=seated().filter(q=>!sameP(q,p)&&aiFoe(p,q)&&!actRestrict(p,"Send Missionaries",q).length);
  L.forEach(c=>{if(!isMiss(c))return;const q=pById(c.tgt);if(!q)return;const f=aiDoubtRoom(q);if(f<1){c.score*=f;c.why=(c.why||"")+" · Public Order "+(+q.board.po||0)+": Doubt room ×"+f.toFixed(2);}});
  foes.forEach(q=>{if(L.some(c=>c.act==="Send Missionaries"&&String(c.tgt)===String(q.id)))return;const f=aiDoubtRoom(q);
    L.push(Object.assign({},base,{tgt:String(q.id),score:s0*f,why:"Doubt 2 on "+q.name+" ("+aiFoe(p,q)+")"+(f<1?" · Public Order "+(+q.board.po||0)+": Doubt room ×"+f.toFixed(2):"")+" · more room than "+(pById(base.tgt)||{}).name}));});
  return L.sort((x,y)=>y.score-x.score);};}
