// ---- joining an Alliance: a Trade Agreement is each member's yes (Dec 24 2026; Nov 26: every member had to agree) ------------------------------------------------------
// A seat joining an Alliance must itself be willing to ally with each member. Offers only go out when they would pass
// (17_diplo_step.js / 55_ai.js offer an Alliance only where aiTreatyAccept says yes), so this covers forming too.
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
  {const no=allyWhyNot(p,q,type);if(no)return {ok:false,why:no};}   // full, a second Alliance, or a missing Trade Agreement (Dec 24 2026)
  const pl=allyPlan(p,q,type),M=pl.ask,nw=pl.nw;   // M: the members besides p and q
  if(sameP(nw,q))for(const m of M){const w=aiAllyWelcome(q,m);if(!w.ok)return {ok:false,why:"won't ally with "+m.name+": "+w.why};}
  return a;};}
// ---- leaving, and punishing the one who left (Dec 24 2026, designer) ------------------------------------------------------
// AI_ALLY (globalThis.AI_ALLY_OVERRIDE overrides): punishAt = the score from which a seat Declares War on the ally who left it.
// Score = the odds of its best Force against theirs (0.5 = even) and its taste for war, less what holds it back: a gentle culture,
// lingering goodwill, no money, low Public Order, wars it is already in. leaveAt: relations at or below this make an ally one to leave.
const AI_ALLY={punishAt:0.6,edge:4,war:0.35,gentle:0.25,rel:0.12,broke:1,unrest:1,inWar:0.8,leaveAt:-3};
const aiAllyK=()=>Object.assign({},AI_ALLY,globalThis.AI_ALLY_OVERRIDE||{});
function aiPunish(m,q){const K=aiAllyK(),e=aiWarEdge(m,q),T=aiTOn()?aiTemper(m):TEMPER_NEUTRAL,wars=D.players.filter(o=>!sameP(o,m)&&!sameP(o,q)&&effPair(m.id,o.id).war).length,R=[];
  const add=(v,w)=>{if(v)R.push([v,w]);};
  add(K.edge*(e-0.5),Math.round(100*e)+"% to win");add(K.war*((+T.war||0)-2),"war "+T.war);add(-K.gentle*Math.max(0,(+T.generosity||0)-3),"gentle");
  add(-K.rel*aiRel(m,q),"relations "+Math.round(aiRel(m,q)));if(!aiCashOutlook(m).ok)add(-K.broke,"short of gold");if((+m.board.po||0)<=-4)add(-K.unrest,"unrest at home");add(-K.inWar*wars,wars+" other war"+(wars===1?"":"s"));
  const s=R.reduce((a,x)=>a+x[0],0);return {ok:e>0&&s>=K.punishAt,s,why:R.map(x=>x[1]).join(", ")};}
function aiAllyLeft(m,q){aiRelAdd(m,q,-3);const r=allyRights(m).find(x=>sameP(x.q,q));
  if(!r){(D.allyLeft||[]).forEach(x=>{if(x.turn===tTurn()&&x.by===String(m.id)&&x.who===String(q.id))x.done=1;});return;}   // already at war with them (an ally's war): answered, or the right comes back when that war ends and the phase waits for it
  const v=aiPunish(m,q);
  if(v.ok&&allyWar(m,q))aiNote(m,"Declared War on "+q.name+" for leaving the Alliance ("+v.why+")");else{r.x.done=1;aiNote(m,"Let "+q.name+" leave the Alliance ("+v.why+")");}}
// p leaves an Alliance with someone it has come to see as hostile, unless one of them would likely punish it and win
function aiAllyLeaves(p){const g=diplo().member[topSuz(p.id)];if(!g||isVassal(p.id)||hbPatron(p))return false;const K=aiAllyK(),M=allianceMembers(g).filter(m=>!sameP(m,p)),bad=M.filter(m=>aiRel(p,m)<=K.leaveAt);
  if(!bad.length)return false;const S=DS();S.aiLv=S.aiLv||{};if(S.aiLv[p.id])return false;S.aiLv[p.id]=1;
  const risk=M.find(m=>aiPunish(m,p).ok&&aiWarEdge(p,m)<0.5);if(risk){aiNote(p,"Stays allied with "+bad[0].name+" for now: "+risk.name+" would punish it");return false;}
  const e=dsEnds(p).find(x=>!x.q);if(!e||!dsEnd(p,e))return false;aiNote(p,"Left the Alliance: "+bad.map(m=>m.name).join(", ")+" turned hostile");return true;}
