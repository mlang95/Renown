// ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ----
// A Convert succeeds only if the target is still at the action's Public Order requirement (-10) when its Timer resolves. While this seat
// has a Convert Timer running, its Doubt actions on that player (Send Missionaries at them, its Cunning actions at them, Spread Truth
// when they aren't allied) count at least AI_CONVERT.keep x their own score, and at least a share of the seat's best candidate:
// AI_CONVERT.risk when the target's Public Order, drifting at its current rate until the Timer ends, would end above the
// requirement less AI_CONVERT.margin, else AI_CONVERT.base. 59j's "Doubt room" cut (Doubt at the bottom of the track) is undone
// for that player: holding them there is the point. A Send Missionaries at them is added when the seat has none.
// Knob: AI_CONVERT (env AI_CONVERT as JSON; {"on":0} = off).
const AI_CONVERT=Object.assign({on:1,keep:1.5,base:0.6,risk:1.05,margin:0},globalThis.AI_CONVERT_OVERRIDE||{});
function aiPODrift(q){try{const b=q.board;return (+(boardMetrics(b).po)||0)+(+poModTotal(b)||0);}catch(e){return 0;}}
// one per target player (the Convert resolving soonest), so two Converts on one player don't boost twice
function aiConvertsOf(p){const by={};realmTimers().forEach(t=>{if(t.kind!=="convert"||String(t.by)!==String(p.id)||!pById(t.tp))return;const k=String(t.tp);if(!by[k]||(+t.n||0)<(+by[k].n||0))by[k]=t;});return Object.values(by);}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!AI_CONVERT.on)return L;const T=aiConvertsOf(p);if(!T.length)return L;
  const top=L.length?L[0].score:0,N=convertNums();
  T.forEach(t=>{const q=pById(t.tp),po=+q.board.po||0,proj=po+Math.max(0,aiPODrift(q))*Math.max(1,+t.n||0),hot=proj>N.need-AI_CONVERT.margin;
    const floor=top*(hot?AI_CONVERT.risk:AI_CONVERT.base),tag=" · keep "+q.name+" down (Convert Timer "+(+t.n||0)+", Public Order "+po+(hot?", at risk":"")+")";
    const hits=c=>(String(c.tgt)===String(q.id)&&(c.act==="Send Missionaries"||c.dom==="Cunning"))||(c.act==="Spread Truth"&&!alliedP(p,q));
    L.forEach(c=>{if(!hits(c))return;
      if(c.act==="Send Missionaries"&&/Doubt room ×/.test(c.why||"")&&typeof aiDoubtRoom==="function"){const f=aiDoubtRoom(q);if(f>0&&f<1)c.score/=f;}
      c.score=Math.max(c.score*AI_CONVERT.keep,floor);c.why=(c.why||"")+tag;});
    if(!L.some(c=>c.act==="Send Missionaries"&&String(c.tgt)===String(q.id))&&!actRestrict(p,"Send Missionaries",q).length){
      const pc=L.find(c=>c.dom==="Piety")||{};
      L.push({dom:"Piety",act:"Send Missionaries",tgt:String(q.id),cost:0,doubt:1,serves:{diplomacy:0.5},score:floor,prio:"diplomacy",net:pc.net||0,arch:1,why:"Doubt 2 on "+q.name+tag});}});
  return L.sort((x,y)=>y.score-x.score);};}
