// ---- A seat fights for its capital (Dec 25 2026, designer: "the ai prioritised taking its own capital back & nullifying threat right away") ----
// Off by default (on:0): then every seat plays exactly as before. The simulator's AI_RECLAIM environment JSON turns it on.
//   siege  a rival's Army laying Siege to one of its Settlements is its first target, the capital's besieger before the others
//   cap    a capital it lost (VASSAL_CAPITAL_ONLY false: it isn't a Vassal yet) is the next: the holder's Armies beside it, then the Settlement
//   win    chance to win (aiWinChance) an Army needs against that Army, or against whoever defends the Settlement
//   lift   the march on it, or the Muster when nobody is strong enough yet, scores this times the seat's best action
const AI_RECLAIM=Object.assign({on:0,siege:1,cap:1,win:0.45,lift:1.3},globalThis.AI_RECLAIM_OVERRIDE||{});
// what it fights for: [{k: hex, foe: the Army to beat or null, q: the rival, sid: the Settlement to besiege, home: a capital, war}]
function aiHomeFight(p){const C=AI_RECLAIM,out=[];if(!+C.on||!p||!p.board||isVassal(p.id))return out;
  if(+C.siege)realmTimers().forEach(t=>{if(t.kind!=="siege"||t.bandit||t.by==null||String(t.tp)!==String(p.id))return;const q=pById(t.by),s=settById(p,t.sid),a=q&&(q.board.armies||[]).find(x=>String(x.id)===String(t.aid)),k=a&&armyHex(q,a);
    if(k&&s)out.push({k,foe:a,q,aid:a.id,home:!!s.capital,war:!!effPair(p.id,q.id).war,why:q.name+"'s Army besieging "+(s.name||s.tier)});});
  if(+C.cap)D.players.forEach(q=>{if(sameP(q,p))return;(q.board.settlements||[]).forEach(s=>{if(s.capOf==null||String(s.capOf)!==String(p.id))return;const k=settHex(q,s);if(!k)return;const war=!!effPair(p.id,q.id).war;
    aiLiveArmies(q.board).forEach(a=>{const h=armyHex(q,a);if(h&&h!==k&&hexDist(hk(h),hk(k))<=2)out.push({k:h,foe:a,q,aid:a.id,home:true,war,why:q.name+"'s Army beside its lost capital"});});
    if(!siegeBlocked(q.id,s.id)){const d=siegeDefender(q,s);out.push({k,foe:d?sideArmy(d).a:null,q,sid:s.id,home:true,war,why:"its lost capital, held by "+q.name});}});});
  return out.some(g=>g.home)?out.filter(g=>g.home):out;}
const aiHomeWin=(a,g)=>RC.SIEGE_BOTH&&g.sid!=null?aiSiegeWin(aiArmyOwner(a),a,g.q,settById(g.q,g.sid)):g.foe&&(+g.foe.count||0)>0?aiWinChance(a,g.foe):1;
const aiHomeCan=(a,g)=>g.war&&(+a.count||0)>=5&&aiHomeWin(a,g)>=AI_RECLAIM.win;
const aiHomeHits=p=>{if(!+AI_RECLAIM.on)return [];const G=aiHomeFight(p);if(!G.length)return G;const A=aiMovable(p);return G.filter(g=>A.some(a=>aiHomeCan(a,g)));};
{const _t=aiMoveTargets;aiMoveTargets=function(p){const H=aiHomeHits(p);if(!H.length)return _t.apply(this,arguments);return H.map(g=>({k:g.k,why:g.why,army:g.sid==null?{pid:String(g.q.id),aid:String(g.aid)}:null}));};}
{const _f=aiWarFit;aiWarFit=function(p,a,t){const H=aiHomeHits(p);if(!H.length)return _f.apply(this,arguments);
  return H.some(g=>(t&&t.tp!=null?String(t.tp)===String(g.q.id)&&String(t.sid)===String(g.sid):true)&&aiHomeCan(a,g));};}
{const _w=aiWarFirst;aiWarFirst=function(p){return aiHomeHits(p).length>0||_w.apply(this,arguments);};}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments),G=aiHomeFight(p);if(!G.length)return L;
  const b=p.board,v=Math.max(0.1,...L.map(c=>+c.score||0))*AI_RECLAIM.lift,up=(c,w)=>{if(!L.includes(c))L.push(c);if(!(c.score>=v))c.score=v;c.why=(c.why||"")+" · "+w;},H=aiHomeHits(p);
  if(H.length)up(L.find(c=>c.act==="Move"&&!c.retUp)||{dom:"Prowess",act:"Move",cost:0,doubt:0,war:1,siege:1,serves:{diplomacy:1},score:0,prio:"diplomacy",net:0,why:"march"},"home: "+H[0].why);
  else{
    const f=G.find(g=>!g.war&&!(+effPair(p.id,g.q.id).truce>0)&&aiEraAllows("Declare War")&&!actRestrict(p,"Declare War",g.q).length&&aiMovable(p).some(a=>aiHomeWin(a,g)>=AI_RECLAIM.win));
    if(f)up(L.find(c=>c.act==="Declare War"&&String(c.tgt)===String(f.q.id))||{dom:"Prowess",act:"Declare War",tgt:String(f.q.id),cost:0,doubt:0,war:1,serves:{diplomacy:0.9,edicts:0.6},score:0,prio:"edicts",net:0,why:"war on "+f.q.name},"home: "+f.why);
    else if(canMuster(b)){const gold=+b.treasury||0,cap=withBoard(b,()=>eraCap("armies")),n=(b.armies||[]).length;let m=L.filter(c=>c.act==="Muster").sort((x,y)=>y.score-x.score)[0];
      if(!m){const r=aiFallbackMuster(p),o=r||(cap!=null&&n>=cap)?null:aiPlnPlaces(p).filter(o=>!o.dis&&raiseCost(b,o.v.split(":")[2])<=gold).sort((x,y)=>aiRetStrength(p,y.v.split(":")[2])-aiRetStrength(p,x.v.split(":")[2]))[0],sub=r||(o&&o.v);
        if(sub)m={dom:"Prowess",act:"Muster",sub,cost:o?raiseCost(b,o.v.split(":")[2]):0,doubt:0,serves:{diplomacy:1},score:0,prio:"diplomacy",net:0,why:r?"Reinforce":"raise an Army of "+o.v.split(":")[2]};}
      if(m)up(m,"home: too weak yet for "+G[0].why);}}
  return L.sort((x,y)=>y.score-x.score);};}
// no peace with the player holding its capital (Dec 25 2026, designer: "why would peace be signed if it doesn't want it"): neither offered nor accepted
const aiHomeHeld=(p,q)=>+AI_RECLAIM.on&&+AI_RECLAIM.cap&&p&&q&&!isVassal(p.id)&&(q.board.settlements||[]).some(s=>s.capOf!=null&&String(s.capOf)===String(p.id));
{const _t=aiTreatyType;aiTreatyType=function(p,q){const t=_t.apply(this,arguments);return t==="Peace Treaty"&&aiHomeHeld(p,q)?null:t;};}
{const _a=aiTreatyAccept;aiTreatyAccept=function(q,p,type){return type==="Peace Treaty"&&aiHomeHeld(q,p)?{ok:false,why:p.name+" holds its capital"}:_a.apply(this,arguments);};}
