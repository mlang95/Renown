// ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ----
// A Convert succeeds only if the target is still at the action's Public Order requirement (-10) when its Timer resolves. While this seat
// has a Convert Timer running, its Doubt actions on that player (Send Missionaries at them, its Cunning actions at them, Spread Truth
// when they aren't allied) count at least AI_CONVERT.keep x their own score, and at least a share of the seat's best candidate:
// AI_CONVERT.risk when the target's Public Order, drifting at its current rate until the Timer ends, would end above the
// requirement less AI_CONVERT.margin, else AI_CONVERT.base. 59j's "Doubt room" cut (Doubt at the bottom of the track) is undone
// for that player: holding them there is the point. A Send Missionaries at them is added when the seat has none.
// Knob: AI_CONVERT (env AI_CONVERT as JSON; {"on":0} = off).
// Concordant Archlavra (trial, Dec 25 2026): the choice when another player's Public Order falls to -10. The Convert is worth its Settlement (tier, Holdings,
// a Monument in it) x the chance that player is still at -10 when its Timer ends, read from the drift of their Public Order; the Extort what
// their Treasury holds, less the Faith it gives a rival. An ally is only Extorted when that costs them little. No Convert with too few turns left.
const AI_FALL=Object.assign({on:1,tier:4000,hold:3000,mon:20000,stay:0.8,drift1:0.45,drift3:0.2,ally:3000,push:1.5,undo:[0.9,0.5,0.2]},globalThis.AI_FALL_OVERRIDE||{});
function aiFallConvert(p,q,run){const st=run?settById(q,run.sid):convertPick(p,q);if(!st)return 0;const n=run?Math.max(1,+run.n||0):+((TMR["Convert Timer"]||{}).default)||1,left=aiGameTurnsLeft();if(left!=null&&left<n)return 0;
  const H=(q.board.placed||[]).filter(x=>String(x.sid)===String(st.id)),mon=H.filter(x=>(R[x.name]||{}).monument).length,d=aiPODrift(q),odds=d<=0?AI_FALL.stay:d<=2?AI_FALL.drift1:AI_FALL.drift3;
  return odds*(AI_FALL.tier*(1+["Village","Town","City","Metropolis"].indexOf(st.tier))+AI_FALL.hold*(H.length-mon)+AI_FALL.mon*mon);}
function aiGameTurnsLeft(){const end=+RC.GAME_YEARS||0;return end?Math.max(0,end*(SEAS_ORDER.length||4)-tTurn()):null;}
// While its own Convert Timer runs on that player, the Extort's Faith lifts them off -10: "" = leave the offer open (it can still be taken after a Timer that
// ends this turn) when what the Convert would lose (its worth x AI_FALL.undo by turns left: 1, 2, more) is more than the Extort brings.
function aiFallPick(p,o){if(alliedP(p,o.q))return o.gold&&o.gold<=AI_FALL.ally?"extort":"none";const run=realmTimers().find(t=>t.kind==="convert"&&String(t.by)===String(p.id)&&String(t.tp)===String(o.q.id));
  if(run&&o.gold){const u=AI_FALL.undo,w=aiFallConvert(p,o.q,run)*u[Math.min(u.length,Math.max(1,+run.n||1))-1];if(w>o.gold-(+o.x.m[3]||0)*(+aiHardCfg().wRivalDoubt||0))return "";}
  const e=o.gold?o.gold-(+o.x.m[3]||0)*(+aiHardCfg().wRivalDoubt||0):0,c=o.convNot?0:aiFallConvert(p,o.q);return c>e&&c>0?"convert":o.gold?"extort":"none";}
{const _t=aiTick;aiTick=function(){let ch=_t();if(!AI_FALL.on||setupOn()||!(D.started||TB().begun)||!aiDriver())return ch;
  seated().filter(aiOn).forEach(p=>{try{fallOffers(p).forEach(o=>{const how=aiFallPick(p,o);if(!how)return;const r=fallTake(p,o.q.id,how);if(r){aiNote(p,r.msg);ch=true;}});}catch(e){console.warn("ai fall",e);}});return ch;};}
// its Doubt actions that would bring a rival down to -10 now count for more
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!AI_FALL.on||!L.length||!srcHas(p.board,"fall_choice"))return L;let ch=false;
  const falls=(q,n)=>q&&!alliedP(p,q)&&(+q.board.po||0)>PO_MIN&&(+q.board.po||0)-n<=PO_MIN;
  L.forEach(c=>{const n=c.act==="Send Missionaries"?2:c.act==="Foster Rebellion"?+((/Doubt \+(\d+)/.exec(((DATA.actions||{})["Foster Rebellion"]||{}).effect||"")||[])[1]||0):c.act==="Spread Truth"?1:0;if(!n)return;
    if(c.act==="Spread Truth"?D.players.some(q=>!sameP(q,p)&&falls(q,n)):falls(pById(c.tgt),n)){c.score*=AI_FALL.push;c.why=(c.why||"")+" · brings Public Order to "+PO_MIN;ch=true;}});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
// Absolving Seminary (trial, Dec 26 2026). Its answer has nothing to choose; these are the AI's weights for owning it and for acting against it
const AI_SEM=Object.assign({on:1,rites:1.5,piety:0.4,cunning:0.8},globalThis.AI_SEM_OVERRIDE||{});
// its own Build needs Public Order 8+ ("While Eureka"): Hold Rites is worth more within 3 of the band, or in it with Doubt to come
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p),x=AI_SEM.on&&L.length?srcMatch(p.board,"empire_build_band")[0]:null;if(!x)return L;
  const k=Object.keys(PO).map(Number).find(v=>POB(v)[0]===x.m[1]),po=+p.board.po||0;if(k==null||po<k-3||po>=PO_MAX)return L;let ch=false;
  L.forEach(c=>{if(c.act==='Hold Rites'){c.score*=AI_SEM.rites;c.why=(c.why||"")+" · Build at "+k;ch=true;}});return ch?L.sort((a,b)=>b.score-a.score):L;};}
// a non-allied player's Seminary: a Doubt action counts for the share of its Doubt that still lands, and costs its player Doubt 2 more, which matters
// less the closer they are to the bottom; most to a Piety action, whose Doubt is the point of it
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!AI_SEM.on||!L.length)return L;let M=0,P=0;
  D.players.forEach(h=>{srcMatch(h.board,"doubt_all_plus").forEach(x=>P+=+x.m[1]);if(!alliedP(p,h))srcMatch(h.board,"doubt_absolve").forEach(x=>M+=+x.m[1]);});if(!M)return L;let ch=false;
  const room=srcHas(p.board,"immune_doubt")?0:Math.min(1,Math.max(0,(+p.board.po||0)-PO_MIN)/2);
  L.forEach(c=>{const cun=c.dom==="Cunning",n=c.act==="Send Missionaries"&&!String(c.tgt||"").startsWith("al:")?2:c.act==="Foster Rebellion"?3+(+RC.CUNNING_DOUBT||0):c.act==="Spread Truth"?1:cun&&c.tgt?+RC.CUNNING_DOUBT||0:0;if(!n)return;
    const f=Math.max(0,n+P-M)/(n+P),w=cun?AI_SEM.cunning:AI_SEM.piety,k=(cun&&c.act!=="Foster Rebellion"?0.7+0.3*f:c.act==="Spread Truth"?Math.max(0.3,f):f)*(1-(1-w)*room);
    if(k<1){c.score*=k;c.why=(c.why||"")+" · Seminary ×"+k.toFixed(2);ch=true;}c.doubt=(+c.doubt||0)+(room?2:0);});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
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
