// ---- Grudges over what a player does to someone else (Dec 25 2026, designer) ------------------------------------------------
// "General grudge level of that culture according to lore. Grudge level according to approval of what the player did to another."
// Off unless RC.AI_GRUDGE_ON (RENOWN_AI_GRUDGE=1 when the page is built): nothing here changes a seat then. Data: AI_GRUDGE (lore ties per culture).
//   deeds   how much a deed weighs for a seat that really dislikes it: a capital taken, another Settlement taken, a Sack, a war declared,
//           a Pillage, a hostile Cunning / Piety action (block: 59zzzzzzzzzzzzzzzzzzz_ai_alike.js). Times care / 3 (aiCare: 3 really dislikes .. -2 glad)
//   self    care of the victim itself
//   keep    share kept each turn: keep + keepStep x its grudge number (5: never fades)
//   Remembered through aiRel (the temperament's scale for harm: x0.4 + 0.24 per grudge point), so every choice that reads relations answers it:
//   votes against the player's Edicts, no Treaties or Alliances with them, leaving an Alliance with them, the Cunning mark.
//   warAt   a grudge this strong makes the player a war target for a seat that ever goes to war (war 1+): odds of `edge` are enough while
//           someone else is at war with them, and everyone at war with them counts toward the Retinues it wants to be ahead by
//   lift    that Declare War scores this times the seat's best other action, times its chance to pass
//   rival   designer: "if another player improves their board position & it hurts other players board positions, they're not gonna like that".
//           race: a Renown only the first player can score (a Monument, a Domain's first Sovereign, Living Saints ...) that the seat was working
//           toward, times its progress (0..1); land: each Territory of its Reach a rival's new or bigger Settlement makes Contested (at most landMax
//           a turn); gold: per 5,000 Extorted from it. Half for an ally; fades faster than a deed (rivalFade less kept each turn)
//   vassal  a Vassal with a grudge against its Suzerain Opposes its Edicts (0: Supports or Abstains, as before)
const AI_GR_DEF={on:null,deeds:{capital:6,settlement:3,sack:3,war:1,pillage:0.5,scheme:0.25,faith:0.25,block:0.15},self:4,keep:0.8,keepStep:0.04,cap:12,warAt:6,edge:0.5,lift:1.25,vassal:1,rival:1,race:3,land:0.1,landMax:1.5,gold:1,rivalFade:0.1};
const aiGrK=()=>Object.assign({},AI_GR_DEF,globalThis.AI_GRUDGE_OVERRIDE||{});
const aiGrOn=()=>{const o=aiGrK().on;return (o==null?!!RC.AI_GRUDGE_ON:!!+o)&&!!RC.AI_GRUDGE&&aiTOn();};
const AI_GR_CARE={really_dislikes:3,dislikes:2,minds:1,pleased:-1,glad:-2},AI_GR_KIND={scheme:"schemes",faith:"faith"};   // the other deeds are "conquest"
// the culture's level here stands in for AI_TEMPERAMENT's (the seat's own roll around it is kept)
{const _t=aiTemper;aiTemper=function(p){const v=_t(p);if(v.gr0==null&&aiGrOn()){const c=aiCult(p),R=RC.AI_GRUDGE[c],B=(RC.AI_TEMPERAMENT||{})[c];v.gr0=v.grudge;
  if(R&&B)v.grudge=Math.max(0,Math.min(5,v.grudge+(+R.grudge||0)-(+B.grudge||0)));}return v;};}
function aiGrMem(p,riv){const m=aiMem(p),k0=riv?"grv":"grd",G=m[k0]=m[k0]||{t:tTurn(),by:{}};if(G.t!==tTurn()){const K=aiGrK(),f=Math.min(1,K.keep+K.keepStep*aiTemper(p).grudge)-(riv?K.rivalFade:0),n=Math.max(0,tTurn()-G.t);
  Object.keys(G.by).forEach(k=>{G.by[k]*=Math.pow(f,n);if(Math.abs(G.by[k])<0.05)delete G.by[k];});G.t=tTurn();}return G;}
// what p holds against q now: above 0 a grudge, below 0 approval
// a Trade Agreement is judged on deeds alone: a lost race, a lost vote or lost land is no reason to stop trading
let AI_GR_DEEDS_ONLY=false;
function aiGrudge(p,q){if(!p||!q||!aiGrOn())return 0;const k=String(q.id),v=(+aiGrMem(p).by[k]||0)+(+aiGrK().rival&&!AI_GR_DEEDS_ONLY?+aiGrMem(p,1).by[k]||0:0);return Math.round((v>0?v*(0.4+0.24*aiTemper(p).grudge):v)*10)/10;}
{const _r=aiRel;aiRel=function(p,q){const r=_r(p,q);if(!p||!q||!aiGrOn())return r;const g=aiGrudge(p,q);return g?Math.round((r-g)*10)/10:r;};}
// how w takes this kind of harm done to v; a trade partner or ally: really dislikes it; an enemy, or someone it holds a real grudge against: pleased
function aiCare(w,v,kind,a){if(sameP(w,v))return aiGrK().self;const R=(RC.AI_GRUDGE||{})[aiCult(w)]||{},c=aiCult(v),cls=AI_GR_KIND[kind]||"conquest",k=Object.keys(AI_GR_CARE).find(k=>(R[k]||[]).includes(c));let n=k?AI_GR_CARE[k]:0;
  if(n>0&&(R.fair||[]).includes(cls))n--;if(n>=0&&(R.foul||[]).includes(cls))n=Math.min(3,n+1);
  if(effPair(w.id,v.id).trade||alliedP(w,v))return 3;return effPair(w.id,v.id).war||aiGrudge(w,v)>=3?Math.min(n,-1):n;}
// seat w sees a do it to v
function aiFeel(w,a,v,kind,what,times){if(!aiOn(w)||sameP(w,a)||sameP(a,v)||(!sameP(w,v)&&String(topSuz(w.id))===String(topSuz(a.id))))return;
  const K=aiGrK(),n=aiCare(w,v,kind,a),x=(+K.deeds[kind]||0)*n/3*(times||1);if(!x)return;const G=aiGrMem(w,kind==="block"),k=String(a.id);G.by[k]=Math.max(-K.cap,Math.min(K.cap,(+G.by[k]||0)+x));
  if(what)aiNote(w,(x>0?"Resents ":"Approves of ")+a.name+": "+what);}
function aiDeed(a,v,kind,what){if(a&&v&&!sameP(a,v)&&aiGrOn())seated().forEach(w=>aiFeel(w,a,v,kind,what));}
// ---- the deeds ----
{const _c=captureTransfer;captureTransfer=function(t,ret){const a=pById(t.by),v=pById(t.tp),s=!ret&&a&&v&&aiGrOn()?settById(v,t.sid):null,cap=!!(s&&s.capital),own=!!(s&&((s.capOf!=null&&String(s.capOf)===String(a.id))||(s.chartered!=null&&String(s.chartered)===String(a.id)))),nm=s&&(s.name||s.tier),r=_c.apply(this,arguments);
  if(s&&!own&&!(v.board.settlements||[]).includes(s))aiDeed(a,v,cap?"capital":"settlement","took "+(cap?v.name+"'s capital":nm+" from "+v.name));return r;};}   // its own Settlement taken back is no deed
{const _d=captureDestroy;captureDestroy=function(t){const a=pById(t.by),v=pById(t.tp),s=a&&v&&aiGrOn()?settById(v,t.sid):null,nm=s&&(s.name||s.tier),cap=!!(s&&s.capital),r=_d.apply(this,arguments);if(s&&!cap)aiDeed(a,v,"settlement","destroyed "+v.name+"'s "+nm);return r;};}
{const _s=sackApply;sackApply=function(i){const t=realmTimers()[i],a=t&&pById(t.by),v=t&&pById(t.tp),s=a&&v&&aiGrOn()?settById(v,t.sid):null,nm=s&&(s.name||s.tier),r=_s.apply(this,arguments);if(s)aiDeed(a,v,"sack","Sacked "+v.name+"'s "+nm);return r;};}
{const _w=warOn;warOn=function(c,o,q){const was=!!effPair(o.id,q.id).war,r=_w.apply(this,arguments);if(!was&&effPair(o.id,q.id).war)aiDeed(o,q,"war","declared war on "+q.name);return r;};}
{const A=AA["Sacred War"];if(A){const _r=A.run;A.run=function(c){const o=c.o,q=c.q,was=!!(q&&effPair(o.id,q.id).war),r=_r.apply(this,arguments);if(q&&!was&&effPair(o.id,q.id).war)aiDeed(o,q,"war","declared a Sacred War on "+q.name);return r;};}}
// hostile actions aimed at someone else (one aimed at this seat is remembered in 55_ai.js already)
{const _l=aiLearn;aiLearn=function(p,R){const out=_l(p,R);if(!aiGrOn())return out;const m=aiMem(p),S=m.grSeen=m.grSeen||{};
  withSlots(R.envoys||[]).forEach(E=>{const key=tTurn()+":"+E.id;if(!E.done||S[key]||!E.owner||!(E.out==="Passed"||E.out==="Endorsed"))return;S[key]=1;
    const x=((tCur(E.owner).perform)||{})[E.id];if(!x||!x.target||String(x.target).startsWith("al:"))return;const v=pById(x.target);if(!v||sameP(v,p)||alliedP(E.owner,v))return;
    const kind=x.action==="Pillage"?"pillage":AI_HARM_CUN.has(x.action)?"scheme":AI_HARM_PIE.has(x.action)?"faith":"";if(kind)aiFeel(p,E.owner,v,kind);});
  Object.keys(S).forEach(k=>{if(+k.split(":")[0]<tTurn()-1)delete S[k];});return out;};}
// ---- a rival's gain that costs this seat something ----
function aiRivalHurt(p,q,x,what){if(!p||!q||!aiOn(p)||sameP(p,q)||!(x>0)||String(topSuz(p.id))===String(topSuz(q.id)))return;const K=aiGrK();if(!+K.rival)return;if(alliedP(p,q))x/=2;
  const G=aiGrMem(p,1),k=String(q.id);G.by[k]=Math.min(K.cap,(+G.by[k]||0)+x);if(what&&x>=1)aiNote(p,"Resents "+q.name+": "+what);}
const aiReachSum=p=>(p.board.settlements||[]).reduce((t,s)=>t+(+((DATA.settlements||{})[s.tier]||{}).reach||0),0);
// what p is working toward (its progress, 0..1), what each rival has scored first, and the land each shares with it
function aiGrStock(p){const b=p.board,want={},ed={},land={},rs={};aiChains(p).forEach(c=>{want["Monument|"+c.t]=c.g.total?c.g.done/c.g.total:0;});
  DOMAINS.forEach(d=>{const v=+((b.domains||{})[d])||0;if(v>=EST&&v<SOV)want["Sovereign Standing|"+d]=v/SOV;});
  EDICT_NAMES.forEach(n=>{if(!(EDICTS[n]||{}).unique)return;const x=edictProgress(n,p);if(x&&x.pct>=0.5)want[n]=x.pct;});
  D.players.forEach(q=>{const L=q.board.edictLog||{};ed[q.id]=Object.keys(L).flatMap(n=>(EDICTS[n]||{}).unique?((L[n]||[]).length?[n]:[]):(L[n]||[]).map(l=>n+"|"+l));rs[q.id]=aiReachSum(q);land[q.id]=0;});
  const O=terrOwners(),me=String(p.id);Object.keys(O).forEach(h=>{const s=[...O[h]].map(String);if(s.length>1&&s.includes(me))s.forEach(x=>{if(x!==me)land[x]=(land[x]||0)+1;});});
  return {t:tTurn(),want,ed,land,rs};}
function aiGrWatch(p){const m=aiMem(p),o=m.grS;if(o&&o.t===tTurn())return;const n=m.grS=aiGrStock(p),K=aiGrK();if(!o||!+K.rival)return;
  D.players.forEach(q=>{if(sameP(q,p))return;const was=new Set(o.ed[q.id]||[]);
    (n.ed[q.id]||[]).forEach(e=>{const w=+o.want[e]||0;if(!was.has(e)&&w>0)aiRivalHurt(p,q,K.race*w,"got "+(e.split("|")[0]==="Sovereign Standing"?"Sovereign "+e.split("|")[1]:e.split("|").pop())+" first ("+Math.round(100*w)+"% there)");});
    const d=(+n.land[q.id]||0)-(+o.land[q.id]||0);if(d>0&&n.rs[q.id]>(+o.rs[q.id]||0)&&n.rs[p.id]<=(+o.rs[p.id]||0))aiRivalHurt(p,q,Math.min(K.landMax,K.land*d),"grew into "+d+" of its Territories");});}
{const _l=aiLearn;aiLearn=function(p,R){const out=_l(p,R);if(aiGrOn())aiGrWatch(p);return out;};}
{const _x=extortGold;extortGold=function(from,to){const on=from&&to&&from.b&&to.b&&from.b!==to.b&&aiGrOn(),g0=on?+from.b.treasury||0:0,r=_x.apply(this,arguments);
  if(on){const p=D.players.find(x=>x.board===from.b),q=D.players.find(x=>x.board===to.b);if(p&&q)aiRivalHurt(p,q,aiGrK().gold*Math.max(0,g0-(+from.b.treasury||0))/5000);}return r;};}
// ---- votes: a Vassal against its Suzerain; a war Edict judged by who it is aimed at ----
{const _v=aiVoteWant;aiVoteWant=function(p,E){const r=_v.apply(this,arguments),o=E&&E.owner;if(!o||sameP(o,p)||!aiGrOn()||(r&&(+r.w||0)>=5))return r;const cap=Math.max(1,voteCap(p,E.dom||"Prowess",E.council)),no=opposeBlock(p,E);
  if(+aiGrK().vassal&&String((diplo().suzerain||{})[String(p.id)])===String(o.id)){const g=aiRel(p,o);return g<=-3?(no?{a:"A",x:0,w:0,why:"no love for its Suzerain"}:{a:"O",x:Math.min(cap,1+Math.floor(-g/3)),w:3,why:"its Suzerain "+o.name+" ("+Math.round(g)+")"}):r;}
  if(r&&r.a==="S"&&aiGrudge(p,o)>0&&aiRel(p,o)<=-3)return {a:"A",x:0,w:0,why:"no Support for "+o.name+", whom it resents"};   // an Edict it can't Oppose
  if(!warInCourt()||!aiOn(o)||(r&&r.a!=="A"))return r;const pl=aiPlanFor(o,E.dom),q=pl&&pl.act==="Declare War"?pById(pl.tgt):null;if(!q||sameP(q,p))return r;const g=aiGrudge(p,q),n=aiCare(p,q,"war",o);
  if(g>=3)return {a:"S",x:Math.min(cap,Math.floor(g/3)),w:3,why:"war on "+q.name+", whom it resents"};
  return n>=2&&!no?{a:"O",x:Math.min(cap,n-1),w:3,why:"won't see "+q.name+" attacked"}:r;};}
// ---- war on the player it resents ----
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!L.length||!aiGrOn()||isVassal(p.id))return L;const K=aiGrK(),T=aiTemper(p);if(!(T.war>0)||!aiEraAllows("Declare War")||!aiWarReady(p,T))return L;
  const W=seated().filter(q=>{if(sameP(q,p)||isVassal(q.id)||alliedP(p,q)||aiGrudge(p,q)<K.warAt)return false;const x=effPair(p.id,q.id);return !x.war&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length;}).map(q=>{
      const J=D.players.filter(r=>!sameP(r,p)&&!sameP(r,q)&&effPair(r.id,q.id).war&&aiLiveRet(r)>=10),lead=aiLiveRet(p)+J.reduce((t,r)=>t+aiLiveRet(r),0)-aiLiveRet(q);return {q,g:aiGrudge(p,q),e:aiWarEdge(p,q),n:J.length,lead};})
    .filter(x=>x.lead>=(AI_EARLY_WAR.on?AI_EARLY_WAR.lead:0)&&x.e>=(x.n?K.edge:AI_WAR_EDGE)&&aiWarHomeOk(p,x.q)).sort((a,b)=>b.g-a.g||b.e-a.e);
  if(!W.length)return L;const w=W[0],why="war on "+w.q.name+" (a grudge of "+Math.round(w.g)+", "+Math.round(100*w.e)+"% to beat their best"+(w.n?", "+w.n+" already at war with them":"")+")",pc=aiPassChance(p,"Prowess")||{c:1,net:0};
  let c=L.find(x=>x.act==="Declare War");if(!c){c={dom:"Prowess",act:"Declare War",cost:0,doubt:0,war:1,serves:{diplomacy:0.9,edicts:0.3},score:0,prio:"diplomacy",net:pc.net};L.push(c);}
  c.tgt=String(w.q.id);c.why=why;const v=Math.max(0.1,...L.filter(x=>x!==c&&!x.shelter&&!/^defend/.test(x.why||"")).map(x=>+x.score||0))*K.lift*pc.c;if(!(c.score>=v))c.score=v;
  return L.sort((x,y)=>y.score-x.score);};}
