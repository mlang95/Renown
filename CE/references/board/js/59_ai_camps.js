// ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its
// Settlements against their Cunning actions. Levies beat a camp of up to ~20 Retinues before Eminence (aiWinChance), so
// the window is the opening: a Muster Field and a first Army before the first Spring's camps, then Move onto every camp it
// beats — urgently once one nears the Bandit Army threshold. Wooden Walls / Stone Walls (Bolstered 1 each: Authority -1 on Bandit
// Cunning actions targeting you) cut the Razes that otherwise keep a seat's Works actions on Repair.
// Each lift raises a candidate to a share of the seat's best candidate score this turn (never lowers one).
const AI_CAMP={first:2,urgentN:15,top:1.2,move:1.05,reinforce:0.9,walls:0.85};
function aiMyCamps(p){const M=mapState(),own=terrOwners(),mine=new Set(outlawOf(p));
  return Object.keys(M.camps||{}).filter(k=>{const cp=M.camps[k];return cp&&!cp.out&&!cp.home&&(mine.has(k)||(own[k]&&own[k].has(String(p.id))));})
    .map(k=>({k,n:+M.camps[k].n||0}));}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!L.length)return L;
  const b=p.board,cm=aiMyCamps(p);if(!cm.length&&tTurn()<AI_CAMP.first)return L;
  const top=Math.max(0,...L.map(c=>c.score)),lift=(c,f,why)=>{if(!c)return;const v=top*f;if(c.score<v){c.score=v;c.why=(c.why||"")+" · camps: "+why;}};
  const isMF=c=>c.act==="Improve"&&/^i:/.test(c.sub||"")&&/Can Muster/i.test(String((INFRA[String(c.sub).slice(2)]||{}).effect_raw||""));
  const arms=(b.armies||[]).filter(a=>(+a.count||0)>0||(a.muster&&a.muster.n>0));
  // 1. a Muster Field before the first Spring's camps; 2. then the first Army
  if(!canMuster(b))lift(L.find(isMF),AI_CAMP.top,"a Muster Field to raise an Army against the camps");
  else if(!arms.length)lift(L.find(c=>c.act==="Muster"&&/^n:/.test(c.sub||"")),AI_CAMP.top,"an Army to clear the camps");
  // 3. Move onto a camp it beats (aiMove picks the largest one in its Province first); urgent near the Bandit Army threshold
  const mv=aiMovable(p),beat=cm.filter(x=>mv.some(a=>aiHuntOk(a,{kind:"bandit",camp:x.k})));
  if(beat.length)lift(L.find(c=>c.act==="Move"&&!c.shelter&&!c.garrison&&!/^defend/.test(c.why||"")),
    beat.some(x=>x.n>=AI_CAMP.urgentN)?AI_CAMP.top:AI_CAMP.move,"clear a camp ("+beat.map(x=>x.n).join("/")+")");
  // a Garrison that beats a camp (March-Tower) counts the same
  lift(L.find(c=>c.act==="Move"&&c.garrison),AI_CAMP.move,"Garrison clears a camp");
  // 4. camps it can't beat yet: Reinforce an under-strength Army
  if(cm.length&&!beat.length)lift(L.find(c=>c.act==="Muster"&&/^r:/.test(c.sub||"")&&/Reinforce/.test(c.why||"")),AI_CAMP.reinforce,"Reinforce to take on the camps");
  // 5. Walls once camps are big enough to roll Bandit Cunning actions
  if(cm.some(x=>x.n>=(+BAN.cunningMin||10)))lift(L.find(c=>c.act==="Improve"&&/^i:(Wooden|Stone) Walls$/.test(c.sub||"")),AI_CAMP.walls,"Walls against Bandit Cunning");
  return L.sort((x,y)=>y.score-x.score);};}
// a leash: an Army hunts camps in its own Province, or within AI_CAMP.leash hexes of one of its Settlements — not across the map
// while its own camps grow (camps in your Controlled Territory are Local Unrest: Doubt each turn)
AI_CAMP.leash=6;
{const _mt=aiMoveTargets;aiMoveTargets=function(p){const S_=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k));
  return _mt(p).filter(t=>t.n==null||t.mine||S_.some(s=>hexDist(s,hk(t.k))<=AI_CAMP.leash));};}
// camps first: a seat with a camp near the Bandit Army threshold in its Province that one of its Armies beats doesn't march on
// a war target first
{const _wf=aiWarFirst;aiWarFirst=function(p){if(!_wf(p))return false;const mv=aiMovable(p);
  return !aiMyCamps(p).some(x=>x.n>=AI_CAMP.urgentN&&mv.some(a=>aiHuntOk(a,{kind:"bandit",camp:x.k})));};}
// ---- wear them down: a full Army attacks the camps in its own Province (and Bandit Armies within its leash) even when it
// likely loses — Bandit losses stick (the camp's Retinues are the Army's count; a Bandit Army goes home with only its
// survivors), and a smaller camp has less Authority (Standing from its size) and stops rolling Cunning actions under
// BANDIT_CUNNING_MIN. The Army Falls Back when losing (aiTacticStance), then Reinforces at home. Largest camp first.
AI_CAMP.soften=10;
function aiSoftenTargets(p){const M=mapState(),S_=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k)),T=new Set();
  aiMyCamps(p).filter(x=>x.n>=AI_CAMP.soften).forEach(x=>T.add(x.k));
  Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k];if(cp&&cp.home&&S_.some(s=>hexDist(s,hk(k))<=AI_CAMP.leash))T.add(k);});   // Bandit Armies out near home
  return T;}
function aiSoften(p,dry){const T=aiSoftenTargets(p);if(!T.size)return "";const M=mapState(),n=k=>+((M.camps[k]||{}).n)||0,nm=a=>a.label||("Army "+a.id);
  const ok=t=>t&&t.kind==="battle"&&t.B&&t.B.kind==="bandit"&&T.has(String(t.B.camp));
  for(const a of aiMovable(p).filter(a=>aiFull(a)&&!armyBlocked(p,a)).sort((x,y)=>(+y.count||0)-(+x.count||0))){
    const E=engageTargets(p,a).filter(ok).sort((x,y)=>n(y.B.camp)-n(x.B.camp))[0];
    if(E){if(dry)return "y";bqAdd({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:E.B,seize:E.seize,src:E.src});return nm(a)+": wears down "+E.label+" ("+n(E.B.camp)+")";}
    const k=armyHex(p,a),mi=k&&moveRange(p,a,k);if(!mi||!mi.dest)continue;
    const d=Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h])).filter(d=>ok(d.engage)).sort((x,y)=>n(y.engage.B.camp)-n(x.engage.B.camp)||x.cost-y.cost)[0];
    if(d){if(dry)return "y";const c=n(d.engage.B.camp);if(aiMoveTo(p,a,d.h))return nm(a)+" → "+d.h+": wears down "+d.engage.label+" ("+c+")";}}
  return "";}
{const _mv=aiMove;aiMove=function(p){const r=_mv(p);if(/^no target$|no Army can reach a target/.test(r)){const s=aiSoften(p,false);if(s)return s;}return r;};}
// offer the Move when only a wear-down attack is open; Rogue Network and Chandlery answer the camps too
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!L.length)return L;const cm=aiMyCamps(p);if(!cm.length)return L;
  const top=Math.max(0,...L.map(c=>c.score)),lift=(c,f,why)=>{if(!c)return;const v=top*f;if(c.score<v){c.score=v;c.why=(c.why||"")+" · camps: "+why;}};
  if(!L.some(c=>c.act==="Move"&&!c.shelter&&!c.garrison)&&aiSoften(p,true)){const big=Math.max(...cm.map(x=>x.n));
    const serves={bandits:1},c={dom:"Prowess",act:"Move",cost:0,doubt:0,bandit:true,soften:true,serves,score:top*(big>=20?1.0:0.8),prio:"bandits",net:0,why:"wear down a camp ("+big+") — a full Army that would otherwise stand idle"};
    L.push(c);}
  lift(L.find(c=>c.act==="Build"&&c.sub==="b:Rogue Network"),AI_CAMP.top,"Rogue Network: the camps in its Province turn on others");   // Dec 6 2026: the redirect moved from Outlaw Rookery
  if(cm.some(x=>x.n>=(+BAN.cunningMin||10)))lift(L.find(c=>c.act==="Build"&&c.sub==="b:Chandlery"),AI_CAMP.walls,"Chandlery: Bolstered 1");
  return L.sort((x,y)=>y.score-x.score);};}
