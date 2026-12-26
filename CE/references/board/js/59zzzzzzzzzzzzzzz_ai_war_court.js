// ---- Declare War in Court, and War Weariness costing Renown (Dec 24 2026, designer's trial) ----------------------------------
// Runs only while Declare War is a Prowess action (warInCourt) or RC.WAR_WEARINESS_RENOWN > 0. Off: nothing here runs.
//   declare  a war culture (war `war`+) values the Edict at `lift` x its best other action, times its chance to pass. It Moves its largest fit
//            Army as near the target's Settlements (or an Army it should beat) as its Speed allows, then declares (aiWarMove)
//   vote     the target Opposes it in full. A Military ally, who would be drawn in, Supports a war on someone it would fight or should
//            beat and Opposes any other. Someone else Supports 1 against a player ahead of them on Renown
//   fight    a weary seat that should beat an enemy (aiWarEdge `edge`+) values its Move and Battle `fight` x more: a win ends it
//   peace    a weary seat that should lose asks for peace even while it could still rebuild; the winner doesn't let a rival within 1
//            Renown of it (or ahead) off for nothing, only for gold (aiNegPrice)
const AI_WCOURT=Object.assign({war:3,lift:1.25,edge:0.55,fight:1.5},globalThis.AI_WCOURT_OVERRIDE||{});
function aiWarMove(p,q){const G=(q.board.settlements||[]).map(s=>settHex(q,s)).filter(Boolean),keep=aiDefKeep(p),near=(h,L)=>Math.min(...L.map(g=>hexDist(hk(h),hk(g))));
  for(const a of aiMovable(p).filter(a=>!armyBlocked(p,a)&&!keep.has(a)&&aiWarFit(p,a)).sort((x,y)=>(+y.count||0)-(+x.count||0))){
    const k=armyHex(p,a),T=G.concat((q.board.armies||[]).filter(e=>(+e.count||0)>0&&armyHex(q,e)&&aiWinChance(a,e)>=AI_WAR_EDGE).map(e=>armyHex(q,e)));if(!T.length)return "";
    const d0=near(k,T),nm=a.label||("Army "+a.id);if(d0<=1)return nm+" is already beside "+q.name;const mi=moveRange(p,a,k);if(!mi||!mi.dest)continue;const Dg=aiDangerCamps(p,a);
    const c=Object.keys(mi.dest).map(h=>Object.assign({h},mi.dest[h])).filter(d=>!d.engage&&!d.enter&&!aiHexDanger(Dg,d.h)).sort((x,y)=>near(x.h,T)-near(y.h,T)||x.cost-y.cost)[0];
    if(!c||near(c.h,T)>=d0)continue;const view=D.view;SEL={pid:String(p.id),aid:String(a.id)};let ok=false;try{ok=moveArmyTo(c.h);}finally{SEL=null;D.view=view;}
    if(ok)return nm+" Moves to "+c.h+", "+near(c.h,T)+" from "+q.name;}
  return "";}
const aiWearyOn=()=>+RC.WAR_WEARINESS_RENOWN>0;
function aiScoreNow(p){return typeof aiOwnOn==="function"&&aiOwnOn()?aiOwnScore(p):edictTotal(p);}
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!L.length||!(warInCourt()||aiWearyOn()))return L;let ch=false;
  if(warInCourt()&&aiTOn()&&aiTemper(p).war>=AI_WCOURT.war){const w=L.find(c=>c.act==="Declare War");
    if(w){const top=Math.max(0,...L.filter(c=>c!==w&&!c.shelter&&!/^defend/.test(c.why||"")).map(c=>+c.score||0)),pc=aiPassChance(p,"Prowess")||{c:1},v=top*AI_WCOURT.lift*pc.c;if(v>w.score){w.score=v;ch=true;}}}
  if(aiWearyOn()&&warWeary(p)){const q=seated().find(q=>!sameP(q,p)&&effPair(p.id,q.id).war&&aiWarEdge(p,q)>=AI_WCOURT.edge);
    if(q)L.forEach(c=>{if(c.act==="Move"||c.act==="Battle"){c.score*=AI_WCOURT.fight;c.why=(c.why||"")+" · War Weariness: beat "+q.name;ch=true;}});}
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
{const _v=aiVoteWant;aiVoteWant=function(p,E){const r=_v.apply(this,arguments),o=E&&E.owner;if(!warInCourt()||!o||sameP(o,p)||!aiOn(o))return r;
  const pl=aiPlanFor(o,E.dom),q=pl&&pl.act==="Declare War"?pById(pl.tgt):null;if(!q||(r&&r.w>=9))return r;const cap=Math.max(1,voteCap(p,E.dom,E.council)),no=opposeBlock(p,E);
  if(sameP(q,p)||String(topSuz(q.id))===String(topSuz(p.id)))return no?r:{a:"O",x:cap,w:6,why:o.name+" means to Declare War on "+q.name};
  if(sameAlliance(String(p.id),String(o.id))){const g=diplo().member[topSuz(p.id)];if((diplo().alliances[g]||{}).type!=="Military")return r;
    if(aiFoe(p,q)||aiWarEdge(p,q)>=AI_WCOURT.edge)return r&&r.a!=="A"?r:{a:"S",x:1,w:3,why:"war on "+q.name+" with "+o.name};
    return no?r:{a:"O",x:Math.min(cap,2),w:4,why:"won't be drawn into a war on "+q.name};}
  if(sameAlliance(String(p.id),String(q.id)))return no?r:{a:"O",x:Math.min(cap,2),w:4,why:"war on its ally "+q.name};
  return r&&r.a==="A"&&aiScoreNow(q)>aiScoreNow(p)?{a:"S",x:1,w:2,why:"war on "+q.name+", who is ahead on Renown"}:r;};}
{const _t=aiTreatyType;aiTreatyType=function(p,q){const t=_t.apply(this,arguments);if(t||!aiWearyOn()||!warWeary(p))return t;const x=effPair(p.id,q.id);
  return x.war&&!x.sacredWar&&aiWarEdge(p,q)<0.5?"Peace Treaty":t;};}
{const _a=aiTreatyAccept;aiTreatyAccept=function(q,p,type){const a=_a.apply(this,arguments);if(!a.ok||type!=="Peace Treaty"||!aiWearyOn()||!warWeary(p)||warWeary(q))return a;
  return aiScoreNow(p)+(+RC.WAR_WEARINESS_RENOWN)>=aiScoreNow(q)?{ok:false,why:"peace gives "+p.name+" their Renown back"}:a;};}
// a rival becomes a Vassal only with no Settlement left (VASSAL_CAPITAL_ONLY false): a seat that holds its capital Captures the rest, past its cap too
{const _sc=aiSiegeChoice;aiSiegeChoice=function(p,t){const q=t&&pById(t.tp);
  return RC.VASSAL_CAPITAL_ONLY===false&&p&&q&&(p.board.settlements||[]).some(x=>x.capOf!=null&&String(x.capOf)===String(q.id))?"capture":_sc.apply(this,arguments);};}
