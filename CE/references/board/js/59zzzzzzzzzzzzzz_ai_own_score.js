// ---- own Renown scoring (Dec 24 2026, designer's trial): RC.ALLIANCE_BONUS_RENOWN > 0 -------------------------------------
// Each player (with their Vassals) scores their own Renown, plus the bonus while in the largest Alliance (50_battle.js sideScores), so an
// ally is also a rival. Off (0): nothing here runs.
//   vote    no Support for an ally who is ahead of this seat; one ahead by `lead`+ is Opposed, unless RC.ALLY_NO_OPPOSE (opposeBlock)
//   ally    a seat with no other reason to ally takes one for the bonus, unless the other is `lead`+ ahead or it means to attack them;
//           it offers first to the seat whose Influence it would least like used against it, less `behind` per Renown they are ahead
//   leave   an ally who leads the table by `lead`+ over this seat, with `turns`+ turns left to do something about it
const AI_OWN={lead:2,behind:2,turns:6};
const aiOwnOn=()=>+RC.ALLIANCE_BONUS_RENOWN>0;
function aiOwnScore(p){const s=sideScores().find(x=>x.k==="solo:"+topSuz(p.id));return s?s.edicts:edictTotal(p);}
{const _v=aiVoteWant;aiVoteWant=function(p,E){const r=_v.apply(this,arguments),o=E&&E.owner;
  if(!aiOwnOn()||!r||r.a!=="S"||!o||sameP(o,p)||!sameAlliance(String(p.id),String(o.id))||String(topSuz(p.id))===String(topSuz(o.id))||(+r.w||0)>=5)return r;
  const gap=aiOwnScore(o)-aiOwnScore(p);if(gap>=AI_OWN.lead&&!opposeBlock(p,E))return {a:"O",x:1,w:2,why:"ally "+o.name+" leads by "+gap+" Renown"};   // RC.ALLY_NO_OPPOSE off: a runaway ally is Opposed
  return gap>0?{a:"A",x:0,w:0,why:"ally "+o.name+" is ahead on Renown"}:r;};}
// would q ally with p for its own score? {ok, why}
function aiOwnAlly(q,p){const gap=aiOwnScore(p)-aiOwnScore(q);if(gap>=AI_OWN.lead)return {ok:false,why:p.name+" is ahead on Renown (+"+gap+")"};
  if(aiMeansWar(q,p,0.6))return {ok:false,why:"means to attack "+p.name};
  return {ok:true,why:"Renown +"+RC.ALLIANCE_BONUS_RENOWN+", and "+p.name+"'s Influence is on its side"};}
function aiOwnWorth(p,q){return withBoard(q.board,()=>influenceTotal(q.board))-AI_OWN.behind*Math.max(0,aiOwnScore(q)-aiOwnScore(p));}
{const _w=aiAllyWelcome;aiAllyWelcome=function(m,q){const a=_w.apply(this,arguments);if(!aiOwnOn()||sameP(m,q))return a;const o=aiOwnAlly(m,q);
  return a.ok?(o.ok?a:o):/no reason to ally/.test(a.why||"")?o:a;};}
{const _a=aiTreatyAccept;aiTreatyAccept=function(q,p,type){const a=_a.apply(this,arguments);if(!aiOwnOn()||!/ Alliance$/.test(type))return a;
  if(!a.ok&&!/no reason to ally/.test(a.why||""))return a;const o=aiOwnAlly(q,p);if(!o.ok||a.ok)return o.ok?a:o;
  if(!allianceOK(type.split(" ")[0]))return a;const no=allyWhyNot(p,q,type);if(no)return {ok:false,why:no};
  const pl=allyPlan(p,q,type);if(sameP(pl.nw,q))for(const m of pl.ask){const w=aiAllyWelcome(q,m);if(!w.ok)return {ok:false,why:"won't ally with "+m.name+": "+w.why};}
  return o;};}
{const _t=aiTreatyType;aiTreatyType=function(p,q){const t=_t.apply(this,arguments);if(!aiOwnOn()||!t||!/ Alliance$/.test(t))return t;if(!aiOwnAlly(p,q).ok)return null;
  const w=aiOwnWorth(p,q),better=D.players.find(r=>!sameP(r,p)&&!sameP(r,q)&&!isVassal(r.id)&&_t(p,r)===t&&aiOwnAlly(p,r).ok&&aiTreatyAccept(r,p,t).ok&&aiOwnWorth(p,r)>w);
  return better?null:t;};}
{const _l=aiAllyLeaves;aiAllyLeaves=function(p){if(_l.apply(this,arguments))return true;if(!aiOwnOn())return false;
  const g=diplo().member[topSuz(p.id)];if(!g||isVassal(p.id)||hbPatron(p)||(+RC.GAME_TURN_LIMIT||0)-tTurn()<AI_OWN.turns)return false;
  const S=sideScores(),me=aiOwnScore(p),top=S[0],M=allianceMembers(g).filter(m=>!sameP(m,p)),x=M.find(m=>top.k==="solo:"+topSuz(m.id));if(!x||top.edicts-me<AI_OWN.lead)return false;
  const DS_=DS();DS_.aiLv=DS_.aiLv||{};if(DS_.aiLv[p.id])return false;DS_.aiLv[p.id]=1;const risk=M.find(m=>aiPunish(m,p).ok&&aiWarEdge(p,m)<0.5);
  if(risk){aiNote(p,"Stays allied with "+x.name+" for now: "+risk.name+" would punish it");return false;}
  const e=dsEnds(p).find(y=>!y.q);if(!e||!dsEnd(p,e))return false;aiNote(p,"Left the Alliance: "+x.name+" leads by "+(top.edicts-me)+" Renown");return true;};}
// ---- "replace any of its actions with actions of any Domain" (a trial Master Conspirator): send the Domain likeliest to pass ----
function aiAnyAct(p){return new Set(fxOf(p,"instead").filter(f=>f.every&&!f.once&&f.from==="Cunning").map(f=>f.to)).size>=3;}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!L.length||!aiAnyAct(p))return L;const P=aiSit(p).pass||{},ds=["Cunning","Prowess","Piety","Industry"].filter(d=>P[d]&&!envoyBlocked(p,d)),best=ds.sort((a,b)=>P[b].c-P[a].c)[0];if(!best)return L;
  L.forEach(c=>{const o=P[c.dom];if(!o||c.dom==="Diplomacy"||c.dom===best||!(P[best].c>o.c))return;c.score*=o.c>0?P[best].c/o.c:1;c.anyDom=c.dom;c.dom=best;c.net=P[best].net;});
  return L.sort((x,y)=>y.score-x.score);};}
