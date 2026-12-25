// ===================== ALLIANCES: joining and leaving (Dec 24 2026, designer) =====================
// RULES › Alliance Rules: to form or join one, a player already has a Trade Agreement with every member, and that
// Agreement is the member's yes (Dec 24 2026, evening: no separate vote); one Alliance at a time; at most allianceMax() members. A member may leave alone (End Treaty); an Alliance of two then
// ends. Each member left behind may at once Declare War on the one who left, using none of their agreements (allyRights).
// The Highest Bidder's Spring bid is outside these limits (dsTreaties), as it was.
// who joins whom if p and q sign an Alliance of `type`: {g, nw (the newcomer), M (members there now), ask (members besides p and q)}; null = neither can join the other
function allyPlan(p,q,type){const t=String(type).split(" ")[0],d=diplo(),gp=d.member[topSuz(p.id)],gq=d.member[topSuz(q.id)];
  if(gp&&gq)return null;if(!gp&&!gq)return {g:null,nw:q,M:[p],ask:[]};
  const g=gp||gq;if((d.alliances[g]||{}).type!==t)return null;
  const M=allianceMembers(g);return {g,nw:gp?q:p,M,ask:M.filter(m=>!sameP(m,p)&&!sameP(m,q))};}
// "" = they may sign it now, else why not
function allyWhyNot(p,q,type){const pl=allyPlan(p,q,type);if(!pl)return "already in an Alliance";
  if(pl.M.length+1>allianceMax())return "the Alliance is full ("+allianceMax()+" members at most)";
  const no=pl.M.filter(m=>!sameP(m,pl.nw)&&!effPair(m.id,pl.nw.id).trade);
  return no.length?pl.nw.name+" needs a Trade Agreement with "+no.map(m=>m.name).join(" and "):"";}
function allyJoin(p,q,type){const t=String(type).split(" ")[0],d=diplo(),pl=allyPlan(p,q,type);
  if(pl&&pl.g){d.member[topSuz(pl.nw.id)]=pl.g;return;}
  let g=pl?null:d.member[topSuz(p.id)];   // no plan: the Highest Bidder's bid (it leaves whatever it was in)
  if(!g||(d.alliances[g]||{}).type!==t){let n=1;while(d.alliances[String(n)])n++;g=String(n);d.alliances[g]={type:t};d.member[topSuz(p.id)]=g;}
  d.member[topSuz(q.id)]=g;allyTidy();}
// an Alliance with fewer than two members ends
function allyTidy(){const d=diplo();Object.keys(d.alliances).forEach(k=>{const M=Object.keys(d.member).filter(id=>d.member[id]===k);if(M.length<2){M.forEach(id=>delete d.member[id]);delete d.alliances[k];}});}
// p leaves its Alliance: the members left behind, each with a war right on p this turn
function allyLeave(p){const d=diplo(),id=topSuz(p.id),g=d.member[id];if(!g)return [];
  const lab=(d.alliances[g]||{}).type+" Alliance",L=allianceMembers(g).filter(m=>String(m.id)!==String(id));
  delete d.member[id];allyTidy();
  D.allyLeft=(D.allyLeft||[]).filter(x=>x.turn===tTurn()).concat(L.map(m=>({turn:tTurn(),who:String(id),by:String(m.id),lab})));
  return L;}
// the players who left m's Alliance this turn and whom m may still Declare War on
function allyRights(m){return (D.allyLeft||[]).filter(x=>x.turn===tTurn()&&x.by===String(m.id)&&!x.done).map(x=>({x,q:pById(x.who)})).filter(r=>r.q&&!alliedP(m,r.q)&&!effPair(m.id,r.q.id).war);}
function allyRightsDue(){return D.players.filter(m=>allyRights(m).length);}
function allyWar(m,q){const r=allyRights(m).find(x=>sameP(x.q,q));if(!r)return false;r.x.done=1;return warBreach(m,q,"left the "+r.x.lab);}
function allyRightsHTML(me){if(!me||!canAct(me))return "";const L=allyRights(me);if(!L.length)return "";const id=String(me.id);
  return dockCard("Your Alliance",L.map(r=>'<div class="tb-row"><span style="flex:1">'+esc(r.q.name)+' left the '+esc(r.x.lab)+'</span><button data-do="allyWar" data-who="'+id+'" data-q="'+r.q.id+'">Declare War on '+esc(r.q.name)+'</button><button data-do="allyLet" data-who="'+id+'" data-q="'+r.q.id+'">let them go</button></div>').join(""),"now");}
DO.allyWar=el=>{const p=pById(el.dataset.who),q=pById(el.dataset.q);if(!p||!q||!canAct(p))return;if(!allyWar(p,q)){flash("No war to declare");return;}rlCommit();};
DO.allyLet=el=>{const p=pById(el.dataset.who),q=pById(el.dataset.q);if(!p||!q||!canAct(p))return;const r=allyRights(p).find(x=>sameP(x.q,q));if(r)r.x.done=1;rlCommit();};
// the Alliance an offer would sign, if any
function allyOffered(o){const s=o.deal?(o.deal.sign||[]):o.ai&&o.ai.treaty?[o.ai.treaty]:[o.type];return s.find(t=>/ Alliance$/.test(t))||"";}
