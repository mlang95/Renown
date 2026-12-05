// ---- AI: check the Edict leader; held Monument / Wonder Edicts (Dec 3 2026, designer) ------------------------------------------
// Monument and Wonder Edicts are held: each counts for whoever controls its Settlement (a Wonder stands in its builder's capital),
// while it isn't Damaged (50_battle.js edictCount). Industry of Peace stays: an Industry Envoy can only be Opposed At War with its
// sender, or by a seat Immune to it (Grand Vizier, Established Cunning). So the leader is checked by:
//   vote    a rival's Envoys of the leader (ahead by AI_ECHECK.lead+ Edicts) are Opposed where the rules allow (opposeBlock:
//           its Industry Envoys only At War or by a Grand Vizier); no Support for it from a seat that is merely friendly
//   war     a seat that would Declare War declares it on the leader instead, when it can (the same odds and home checks); a war
//           seat with no war offer gets one on the leader
//   siege   among an enemy's Settlements an Army marches on the one holding the most Edicts (Monuments, Wonders); at war with the
//           leader, the leader's Edict Settlements come before other enemies' Settlements
//   repair  a Damaged Monument / Wonder whose Edict was scored is Repaired first (its Edict is off until then)
// Knob: AI_ECHECK (env AI_ECHECK as JSON; {"on":0} = off).
const AI_ECHECK_DEF={on:1,lead:2,vote:1,voteX:2,voteW:2.5,war:1,siege:1,focus:1,repair:1,repairMul:2};
function aiEC(){return Object.assign({},AI_ECHECK_DEF,globalThis.AI_ECHECK_OVERRIDE||{});}
// Edicts a Settlement holds: Monuments there whose Edict was scored (Damaged ones too: a Capture keeps them, Repair restores them)
// and the Wonders standing there
function settEdictVal(q,sid){const b=q.board,s=settById(q,sid);if(!s)return 0;
  const mon=new Set((b.placed||[]).filter(x=>String(x.sid)===String(sid)&&!x.fac&&R[x.name]&&R[x.name].monument&&!(x.bt>0)).map(x=>x.name));
  return [...mon].filter(n=>edictScored("Monument",n)).length+wondersIn(b,sid,!!s.capital).filter(n=>!((b.itimer||{})[n]>0)&&edictScored("Wonder",n)).length;}
function aiEdictLeader(p){const C=aiEC(),L=aiLeader();if(!C.on||!L||sameP(L.q,p)||alliedP(p,L.q)||L.lead<C.lead)return null;return L;}
// vote
{const _vw=aiVoteWant;aiVoteWant=function(p,E){const r=_vw(p,E),C=aiEC();if(!C.vote||!E||!E.owner||sameP(E.owner,p))return r;
  const L=aiEdictLeader(p);if(!L||!sameP(L.q,E.owner))return r;
  if(r&&r.a==="O")return r;
  if(r&&r.a==="S"&&!/^(friend|like-minded)/.test(r.why||""))return r;   // a treaty it signs with, a mercenary's patron: kept
  if(opposeBlock(p,E)||(r&&/^friend/.test(r.why||"")))return {a:"A",x:0,w:0,why:"no Support for the leader "+E.owner.name};
  return {a:"O",x:Math.min(Math.max(1,voteCap(p,E.dom||"Prowess",E.council)),C.voteX),w:C.voteW,why:"check the leader "+E.owner.name+" (+"+L.lead+" Edicts)"};};}
// war and repair
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p),C=aiEC();if(!C.on)return L;const b=p.board,surv=aiSurvival(p).ok;
  if(C.repair)L.forEach(c=>{if(c.act!=="Repair")return;const k=String(c.sub||"");let ed=false;
    if(k.startsWith("h:")){const q=(b.placed||[]).find(x=>"h:"+x.id===k);ed=!!q&&!q.fac&&!!(R[q.name]||{}).monument&&edictScored("Monument",q.name);}
    else if(k.startsWith("i:"))ed=!!(b.wonders||{})[k.slice(2)]&&edictScored("Wonder",k.slice(2));
    if(ed){c.score*=C.repairMul;c.why=(c.why||"")+" · its Edict is off while Damaged ×"+C.repairMul;}});
  const Ld=C.war?aiEdictLeader(p):null;
  if(Ld&&aiTOn()){const q=Ld.q,x=effPair(p.id,q.id),T=aiTemper(p);
    const ok=!x.war&&!x.nap&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length&&aiEraAllows("Declare War")&&aiWarEdge(p,q)>=AI_WAR_EDGE&&aiWarHomeOk(p,q);
    if(ok){const i=L.findIndex(c=>c.act==="Declare War"),why="war on the leader "+q.name+" (+"+Ld.lead+" Edicts, "+Math.round(100*aiWarEdge(p,q))+"% to beat their best)";
      if(i>=0){if(String(L[i].tgt)!==String(q.id))L[i]=Object.assign({},L[i],{tgt:String(q.id),why});}
      else if(T.war>0&&aiWarReady(p,T)){const serves={diplomacy:0.9*T.war/5,edicts:0.6},pc=aiPassChance(p,"Prowess")||{c:1,net:0};
        L.push({dom:"Prowess",act:"Declare War",tgt:String(q.id),cost:0,doubt:0,war:1,serves,score:aiScore(serves,surv)*pc.c,prio:aiTop(serves,surv),net:pc.net,why});}}}
  return L.sort((x,y)=>y.score-x.score);};}
// siege: the enemy Settlement holding the most Edicts
{const _mt=aiMoveTargets;aiMoveTargets=function(p){const T=_mt(p),C=aiEC();if(!C.on||!C.siege)return T;const M=mapState();
  const info=t=>{const c=M.cells[t.k];if(!c||c.type==="Army"||t.n!=null||t.stage)return null;const cs=cellSett(t.k);if(!cs.p||!cs.s)return null;return {q:cs.p,v:settEdictVal(cs.p,cs.s.id)};};
  const I=T.map(t=>({t,i:info(t)})),best={};I.forEach(({i})=>{if(i)best[i.q.id]=Math.max(best[i.q.id]||0,i.v);});
  const Ld=C.focus?aiEdictLeader(p):null,ldOn=Ld&&effPair(p.id,Ld.q.id).war&&(best[Ld.q.id]||0)>0;
  return I.filter(({i})=>!i||(i.v>=(best[i.q.id]||0)&&(!ldOn||sameP(i.q,Ld.q)))).map(({t,i})=>{if(i&&i.v>0)t.why+=" ("+i.v+" Edict"+(i.v>1?"s":"")+")";return t;});};}
