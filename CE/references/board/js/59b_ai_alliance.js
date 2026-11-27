// ---- Alliance membership needs every member's agreement (Nov 26 2026) ------------------------------------------------------
// Rules (ALLIANCE_RULES): "New alliance members are added by unanimous agreement." A seat joining an Alliance (the offer's
// target q joins the offerer p's Alliance: applyTreaty) must be welcomed by every existing member, and must itself be willing to
// ally with each of them — the same test when the Alliance is first formed (then p is its only member). Offers only go out when
// they would pass (17_diplo_step.js / 55_ai.js offer an Alliance only where aiTreatyAccept says yes), so this covers forming too.
// A member who isn't an AI seat answers at the table: the board doesn't decide for them.
// aiAllyWelcome(m, q): would m ally with q? The Alliance part of aiTreatyAccept without its "already in an Alliance" check.
function aiAllyWelcome(m,q){if(sameP(m,q))return {ok:true,why:"self"};const x=effPair(m.id,q.id),rel=aiRel(m,q);
  if(x.war)return {ok:false,why:"at war with "+q.name};
  if(rel<=-3)return {ok:false,why:"remembers "+q.name+" as hostile ("+Math.round(rel)+")"};
  if(aiTOn()&&aiAffinity(m,q)<=-2)return {ok:false,why:"distrusts the "+aiCult(q)};
  if(aiLike(m,q)||rel>=3)return {ok:true,why:aiLike(m,q)?"like-minded":"trusted ("+Math.round(rel)+")"};
  if(aiDoms(m).includes("Cunning")&&aiMil(q)>aiMil(m))return {ok:true,why:"side with the stronger"};
  if(aiTOn()&&aiTemper(m).generosity>=4&&(aiHarm(m).by[String(q.id)]||0)<2)return {ok:true,why:"keeps the peace"};
  return {ok:false,why:"no reason to ally with "+q.name};}
{const _acc=aiTreatyAccept;aiTreatyAccept=function(q,p,type){const a=_acc(q,p,type);if(!a.ok||!/ Alliance$/.test(type))return a;
  if(!allianceOK(type.split(" ")[0]))return {ok:false,why:"no Alliances now ("+(+RC.TWO_PLAYER_NO_ALLIANCES&&(D.players||[]).length===2?"two-player game":"Era")+")"};
  if(!allianceRoom(p,q,type))return {ok:false,why:"the Alliance is full ("+allianceMax()+" members at most)"};
  const g=diplo().member[topSuz(p.id)],M=(g?allyGroup(g):[p]).filter(m=>!sameP(m,q));
  for(const m of M){if(sameP(m,p))continue;if(!aiOn(m))continue;const w=aiAllyWelcome(m,q);if(!w.ok)return {ok:false,why:m.name+" won't have "+q.name+": "+w.why};}
  for(const m of M){if(sameP(m,p))continue;const w=aiAllyWelcome(q,m);if(!w.ok)return {ok:false,why:"won't ally with "+m.name+": "+w.why};}
  return M.length>1?{ok:true,why:a.why+" · every member agrees ("+M.length+")"}:a;};}
