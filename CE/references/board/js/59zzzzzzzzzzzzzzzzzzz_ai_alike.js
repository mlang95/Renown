// ---- Who works together: by what players do and to whom, not by culture (Dec 25 2026, designer) --------------------------------
// "more about sequences of behaviours and targets rather than strictly cultures. Like players who behave similarly should work together and oppose
// those who obstruct that". Runs only with RC.AI_GRUDGE_ALIKE (RENOWN_AI_GRUDGE=2); it takes the place of the cultures' likes / dislikes, of
// "like-minded" (shared Domains) and of AI_GRUDGE's ties. Everything it reads is public: Edicts, votes, targets, wars, Captures, Sacks.
//   keep     share of what was seen kept each turn
//   style    weight of acting alike: each player's mix of actions against the table's average (AI_AL_KIND)
//   target   weight of treating the same other players the same way: both against one, or both for one
//   like     alignment (-1..1) from which another player counts as like-minded: Supported, and a welcome ally
//   serial   turns a Capture, Sack or declared war stays on a player's record: from the second on, even players with no stake in it mind the next
//   block    Opposing someone's Edict is a small deed against them, so whoever works with them resents it (deeds.block per Influence)
//   ally     what full alignment is worth, in Influence, when it picks whom to offer an Alliance
//   capital  how much (0..3) a player with no stake minds someone taking a capital, the first included: with four players a second one leaves
//            a single free player to do anything about it
const AI_AL_DEF={keep:0.85,style:0.4,target:0.6,like:0.4,serial:10,ally:8,capital:2};
const aiAlK=()=>Object.assign({},AI_AL_DEF,globalThis.AI_ALIKE_OVERRIDE||{});
const aiAlOn=()=>aiGrOn()&&!!RC.AI_GRUDGE_ALIKE;
const AI_AL_KIND={conquest:["Declare War","Sacred War","Pillage","Lay Siege"],schemes:[...AI_HARM_CUN],preach:[...AI_HARM_PIE],arms:["Muster","Reinforce","Move","March","Battle"],rites:["Hold Rites"],
  build:["Build","Improve","Repair","Expedite"],grow:["Settle","Expand"]},AI_AL_W={conquest:3,schemes:2,preach:1.5};
const aiAlKind=a=>Object.keys(AI_AL_KIND).find(k=>AI_AL_KIND[k].includes(a))||"";
// the table's memory: act = what each player does, st = how each treats each other player (+ help, - harm), con = turns of its conquests
function aiObs(){const O=D.aiObs=D.aiObs||{t:tTurn(),n:0,act:{},st:{},con:{},seen:{}};if(O.t!==tTurn()){const f=Math.pow(aiAlK().keep,Math.max(0,tTurn()-O.t));
  [O.act,O.st].forEach(M=>Object.keys(M).forEach(p=>Object.keys(M[p]).forEach(k=>{M[p][k]*=f;if(Math.abs(M[p][k])<0.02)delete M[p][k];})));Object.keys(O.con).forEach(p=>{O.con[p]=O.con[p].filter(t=>tTurn()-t<aiAlK().serial);});
  Object.keys(O.seen).forEach(k=>{if(+k.split(":")[0]<tTurn()-1)delete O.seen[k];});O.t=tTurn();O.n++;}return O;}
const aiObsAdd=(M,p,k,x)=>{const r=M[String(p)]=M[String(p)]||{};r[k]=(+r[k]||0)+x;};
function aiObsLearn(R){const O=aiObs();withSlots(R.envoys||[]).forEach(E=>{const key=tTurn()+":"+E.id;if(!E.done||O.seen[key]||!E.owner)return;const o=E.owner,ok=E.out==="Passed"||E.out==="Endorsed",x=((tCur(o).perform)||{})[E.id];
    if(ok&&!x)return;O.seen[key]=1;O.n++;   // a Passed Edict is read once it has been performed
    (E.votes||[]).forEach(v=>{if(!v.who||v.self||v.auto||sameP(v.who,o)||!(+v.x>0))return;const s=v.a==="S"?1:v.a==="O"?-1:0;if(!s)return;aiObsAdd(O.st,v.who.id,String(o.id),0.5*s*v.x);
      if(s<0)seated().forEach(w=>{if(!sameP(w,o))aiFeel(w,v.who,o,"block",null,+v.x);});});
    if(!ok)return;const k=aiAlKind(x.action);if(k)aiObsAdd(O.act,o.id,k,AI_AL_W[k]||1);
    const q=x.target&&!String(x.target).startsWith("al:")?pById(x.target):null;if(q&&!sameP(q,o)&&/^(conquest|schemes|preach)$/.test(k)&&!/War$/.test(x.action))aiObsAdd(O.st,o.id,String(q.id),alliedP(o,q)?1:-1);});}
{const _l=aiLearn;aiLearn=function(p,R){if(aiAlOn())aiObsLearn(R);return _l(p,R);};}
{const _d=aiDeed;aiDeed=function(a,v,kind){if(a&&v&&!sameP(a,v)&&aiAlOn()){const O=aiObs(),k=String(a.id);O.n++;(O.con[k]=O.con[k]||[]).push(tTurn());aiObsAdd(O.act,k,"conquest",3);aiObsAdd(O.st,k,String(v.id),-(+aiGrK().deeds[kind]||1)/2);}return _d.apply(this,arguments);};}
// how alike p and q are, -1..1: the same whichever of the two asks
const AI_AL_C={k:"",v:{}};
function aiAlign(p,q){if(!p||!q||sameP(p,q)||!aiAlOn())return 0;const O=aiObs(),K=aiAlK(),key=tTurn()+":"+O.n+":"+(D.gid||D.seed||"");if(AI_AL_C.k!==key||AI_AL_C.o!==O){AI_AL_C.k=key;AI_AL_C.o=O;AI_AL_C.v={};}
  const id=[String(p.id),String(q.id)].sort().join("|");if(AI_AL_C.v[id]!=null)return AI_AL_C.v[id];
  const cos=(a,b)=>{let d=0,x=0,y=0;a.forEach((v,i)=>{d+=v*b[i];x+=v*v;y+=b[i]*b[i];});return x>0&&y>0?{c:d/Math.sqrt(x*y),m:Math.sqrt(Math.sqrt(x*y))}:{c:0,m:0};};
  const ks=Object.keys(AI_AL_KIND),P=seated(),sum=r=>ks.reduce((t,k)=>t+(+(O.act[String(r.id)]||{})[k]||0),0),mix=r=>{const s=sum(r);return ks.map(k=>s?(+(O.act[String(r.id)]||{})[k]||0)/s:0);};
  const M=P.filter(r=>sum(r)>0).map(mix),avg=ks.map((k,i)=>M.length?M.reduce((t,m)=>t+m[i],0)/M.length:0),dev=r=>mix(r).map((v,i)=>v-avg[i]);
  const st=sum(p)&&sum(q)?cos(dev(p),dev(q)).c*Math.min(1,Math.min(sum(p),sum(q))/6):0;
  const to=(a,r)=>{const x=effPair(a.id,r.id);return (+(O.st[String(a.id)]||{})[String(r.id)]||0)+(x.war?-3:0)+(x.trade?1:0)+(alliedP(a,r)?2:0);},R=P.filter(r=>!sameP(r,p)&&!sameP(r,q)),t=cos(R.map(r=>to(p,r)),R.map(r=>to(q,r)));
  return AI_AL_C.v[id]=Math.max(-1,Math.min(1,K.style*st+K.target*t.c*Math.min(1,t.m/2)));}
// ---- in place of the cultures' ties ----
{const _a=aiAffinity;aiAffinity=function(p,q){return aiAlOn()?Math.round(30*aiAlign(p,q))/10:_a(p,q);};}
{const _k=aiLike;aiLike=function(p,q){return aiAlOn()?aiAlign(p,q)>=aiAlK().like:_k(p,q);};}
{const _c=aiCare;aiCare=function(w,v,kind,a){if(!aiAlOn())return _c(w,v,kind,a);if(sameP(w,v))return aiGrK().self;const foe=effPair(w.id,v.id).war||aiGrudge(w,v)>=3;
  if(!foe&&(effPair(w.id,v.id).trade||alliedP(w,v)))return 3;const x=aiAlign(w,v);let n=foe?-1:x>=0.6?3:x>=0.35?2:x>=0.1?1:x<=-0.5?-1:0;
  if(n>0&&a&&aiAlign(w,a)>=aiAlK().like)n--;   // one of its own did it
  if(!foe&&a&&kind!=="block"&&!AI_GR_KIND[kind]){const s=(aiObs().con[String(a.id)]||[]).length;n=Math.max(n,Math.min(3,s-1),kind==="capital"&&!alliedP(w,a)?+aiAlK().capital||0:0);}   // a serial conqueror is everyone's problem
  return n;};}
{const _w=aiOwnWorth;aiOwnWorth=function(p,q){return _w(p,q)+(aiAlOn()?aiAlK().ally*aiAlign(p,q):0);};}
{const _t=aiTreatyAccept;aiTreatyAccept=function(q,p,type){if(type!=="Trade Agreement"||!aiAlOn())return _t(q,p,type);const o=AI_GR_DEEDS_ONLY;AI_GR_DEEDS_ONLY=true;try{return _t(q,p,type);}finally{AI_GR_DEEDS_ONLY=o;}};}
{const f=a=>a&&!a.ok&&/^distrusts the /.test(a.why||"")&&aiAlOn()?Object.assign({},a,{why:"works against it"}):a,_t=aiTreatyAccept,_w=aiAllyWelcome;aiTreatyAccept=function(){return f(_t.apply(this,arguments));};aiAllyWelcome=function(){return f(_w.apply(this,arguments));};}
// a player it works with isn't prey: no "weaker", "soft capital", "in the way", "richest" ... for one it is aligned with. At war, hostile and the leader still count
const aiPartner=(p,q)=>aiAlOn()&&!!p&&!!q&&aiAlign(p,q)>=aiAlK().like&&aiRel(p,q)>-3&&!effPair(p.id,q.id).war;
{const _f=aiFoe;aiFoe=function(p,q){const r=_f(p,q);return r&&!/^(at war|hostile|the leader)/.test(r)&&aiPartner(p,q)?"":r;};}
{const _f=aiWarFoe;aiWarFoe=function(p,q,T){const r=_f(p,q,T);return r&&!/^(at war|hostile|the leader)/.test(r)&&aiPartner(p,q)?"":r;};}
{const _c=aiCunningTarget;aiCunningTarget=function(p){const r=_c.apply(this,arguments);if(!r||!r.q||!aiPartner(p,r.q)||/^(Duress|keep)/.test(r.why||""))return r;
  const q=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q)&&!aiPartner(p,q)).sort((x,y)=>aiRel(p,x)-aiRel(p,y))[0];return q?{q,why:"works against "+q.name}:r;};}
