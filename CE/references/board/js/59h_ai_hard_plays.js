// ---- Hard AI: culture plays (Dec 2 2026) -----------------------------------------------------------------------------------------
// A hard seat (56_ai_hard.js) plays toward its culture's own objectives, not only toward the Edict count. Its plays are read from
// AI_TEMPERAMENT and the culture's Domains (so editing the temperament changes them):
//   conquest    war 4+ or a soft_capital target          Vassalize: capitals first (56 aiMoveTargets), wars it can win (58)
//   crusade     piety "crusade"                           Sacred War once it may (Sovereign Piety): war that ignores the target's
//                                                         allies and treaties, and its Army moves on them at once
//   saints      Piety culture, war 0-1, piety insulate / convert   Living Saints: Faith first near Public Order's maximum, Doubt-costing
//                                                         actions wait (56 saints block), Missionaries to its own Alliance
//   subvert     Cunning culture, cunning chaos, or convert + punish  Duress: its Doubt (Cunning and Piety) on one mark until Uprising,
//                                                         then kept there
//   financier   Industry / Cunning culture, war 0-1, cunning profit or a "rich" target   Wealth: gold kept back (56 aiHardReserve)
//   builder     Industry culture, style Engine           Wonders and Monuments (56 wonderFit)
//   check       every hard seat                          the side ahead (victory is by side) is a foe once its lead is big enough
// Knobs: AI_PLAYS (AI_PLAYS_OVERRIDE / env AI_PLAYS as JSON; each play 0/1, on:0 turns the layer off). AI-only: no rule changes.
const AI_PLAYS_DEF={on:1,conquest:1,crusade:1,saints:1,subvert:1,financier:1,builder:1,check:1,
  swLift:1.25,swEdge:0.55,saintsMiss:0.8,subvMiss:0.9,subvSpread:0.7,subvPO:-2,checkLead:2};
function aiPlayCfg(){return Object.assign({},AI_PLAYS_DEF,RC.AI_PLAYS||{},globalThis.AI_PLAYS_OVERRIDE||{});}
// Dec 13 2026: kept in PT as a plain list (a Set saved as {} and crashed every Hard AI seat after a save / reload)
function aiPlaysOf(p){const x=PT(p),c=(p.board||{}).culture||"";if(x.aiPlays&&x.aiPlays.c===c&&Array.isArray(x.aiPlays.v))return new Set(x.aiPlays.v);
  const T=typeof aiTemper==="function"?aiTemper(p):{},ds=aiDoms(p),tg=T.targets||[],war=+T.war||0,v=new Set();
  if(war>=4||tg.includes("soft_capital"))v.add("conquest");
  if(T.piety==="crusade")v.add("crusade");
  if(ds.includes("Piety")&&war<=1&&(T.piety==="insulate"||T.piety==="convert"))v.add("saints");
  if(ds.includes("Cunning")&&(T.cunning==="chaos"||(T.piety==="convert"&&T.cunning==="punish")))v.add("subvert");
  if((ds.includes("Industry")||ds.includes("Cunning"))&&war<=1&&(T.cunning==="profit"||tg.includes("rich")))v.add("financier");
  if(ds.includes("Industry")&&T.style==="Engine")v.add("builder");
  v.add("check");
  x.aiPlays={c,v:[...v]};return v;}
aiHardPlay=function(p,k){if(!p||!aiHard(p))return false;const C=aiPlayCfg();return !!C.on&&!!C[k]&&aiPlaysOf(p).has(k);};

// ---- check: the side ahead ------------------------------------------------------------------------------------------------------
// Victory is by side (an Alliance's Edicts summed, a Vassal on its Suzerain's side). The base AI's leader response (58 aiFoe) looks at
// one player and is softened by friendship, so a runaway engine that trades with everyone is never checked (hb_base, Dec 2 2026: 17%
// of wars went on the Edict leader, under a random pick's 33%; by turn 40 the leader was 3+ Edicts ahead in 35 of 96 games).
// A hard seat not on the side ahead treats that side's players as foes once its lead reaches checkLead + (5 − kingbreak) / 2 Edicts
// (kingbreak 5: 2 ahead; kingbreak 1: 4 ahead): its votes Oppose their Envoys (55 aiVoteWant), and its wars, Sacred War and Cunning
// marks may pick them (aiFoe callers). Friendship no longer shields them; an ally is never a foe.
function aiSideKey(q){const t=topSuz(q.id);return diplo().member[t]||("solo:"+t);}
let AI_SIDE_C={k:null,v:null};
function aiSides(){const now=tTurn()+"|"+tPhase();if(AI_SIDE_C.k===now)return AI_SIDE_C.v;const S={};
  D.players.forEach(q=>{const k=aiSideKey(q);S[k]=(S[k]||0)+edictTotal(q);});AI_SIDE_C={k:now,v:S};return S;}
function aiSideLead(p){const S=aiSides(),mine=aiSideKey(p),top=Object.keys(S).sort((a,b)=>S[b]-S[a])[0];
  return top&&top!==mine?{k:top,lead:S[top]-(S[mine]||0)}:null;}
{const _foe=aiFoe;aiFoe=function(p,q){const r=_foe(p,q);if(r||!aiHardPlay(p,"check")||sameP(p,q)||alliedP(p,q))return r;
  const L=aiSideLead(p);if(!L||aiSideKey(q)!==L.k)return r;
  return L.lead>=aiPlayCfg().checkLead+(5-(+aiTemper(p).kingbreak||0))/2?"the side ahead (+"+L.lead+" Renown)":r;};}
// deny the Endorse: a Sovereign player's own Envoy starts at its Standing rank (4) = the Endorsed threshold, so an unopposed Industry
// Envoy is Endorsed and Recoups 2000 (hb_base: Trusteki 83% of 59 Industry actions a game, ~97k back). One Oppose drops it to Passed.
// A hard seat with nothing at stake on a rival's Industry Envoy Opposes it with 1 when that rival is ahead of it on Edicts and
// starts at Endorsed on its own; never an ally's, and not when the base vote already has a stake (a treaty, a friend: kept as is).
// Dec 2 2026: under Industry of Peace (no Oppose on an Industry Envoy unless At War, and At War the base vote already Opposes) it acts
// only for a seat Immune Industry of Peace (Grand Vizier), or in a rules variant without the rule.
{const _vw=aiVoteWant;aiVoteWant=function(p,E){const r=_vw(p,E);if(!aiHardPlay(p,"check")||!E||!E.owner||E.dom!=="Industry"||sameP(E.owner,p)||alliedP(p,E.owner))return r;
  if(r&&r.a!=="A"&&!(r.a==="S"&&/^like-minded/.test(r.why||"")))return r;
  const o=E.owner;if(opposeBlock(p,E))return r;   // Industry of Peace: only an enemy At War (or a Grand Vizier) may Oppose an Industry Envoy
  if(edictTotal(o)>edictTotal(p)&&innateInf(o,"Industry",!!E.council)>=ETH.Endorsed)return {a:"O",x:1,w:1.5,why:"deny "+o.name+"'s Endorse (ahead on Renown)"};
  return r;};}

// ---- crusade: Sacred War --------------------------------------------------------------------------------------------------------
// the Sacred War this seat declared and is still on (one at a time; the pair keeps who declared it)
function aiSWOn(p){return D.players.find(q=>!sameP(q,p)&&(()=>{const x=effPair(p.id,q.id);return x.war&&x.sacredWar&&String(x.swBy||"")===String(p.id);})())||null;}
function aiSWMay(p){return !actReqFlag(p,"Sacred War")&&!actRestrict(p,"Sacred War",null).length;}
// its mark: a rival its temperament names (aiFoe: faithless, in the way, the leader …) that its best Army should beat
function aiSWTarget(p){const C=aiPlayCfg(),T=aiTemper(p),hunt=aiCapHunt(p);
  return seated().filter(q=>!sameP(q,p)&&!AA["Sacred War"].elig(p,q)&&!actRestrict(p,"Sacred War",q).length&&!isVassal(q.id))
    .map(q=>{const o=hunt?aiCapitalOdds(p,q):null,e=aiWarEdge(p,q);return {q,why:aiFoe(p,q),e:o?Math.max(e,o.win):e,s:o?o.score:e};})
    .filter(x=>x.why&&x.e>=C.swEdge&&aiWarHomeOk(p,x.q)).sort((x,y)=>y.s-x.s)[0]||null;}   // home holds (59g_ai_war_effort.js)
{const _run=AA["Sacred War"].run;AA["Sacred War"].run=function(c){_run(c);const x=topPair(c.o,c.q);if(x)x.swBy=String(c.o.id);
  // "then immediately perform a Prowess action with one of your Armies": an AI seat moves on its new enemy at once
  if(aiOn(c.o)){let m="";try{m=aiMove(c.o);}catch(e){m="";}if(m&&!/^no /.test(m))c.log(c.o.name+" (Sacred War): "+m);}};}

{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!aiHard(p)||!aiPlayCfg().on)return L;
  const C=aiPlayCfg(),b=p.board,surv=aiSurvival(p).ok,T=aiTemper(p),po=+b.po||0,mul=(c,m,why)=>{c.score*=m;c.why=(c.why||"")+" · "+why+" ×"+m.toFixed(2);};
  const top=f=>Math.max(0,...L.filter(f).map(c=>+c.score||0));
  // crusade: a Sacred War in place of Declare War once the seat may wage one
  if(aiHardPlay(p,"crusade")&&aiSWMay(p)&&!aiSWOn(p)&&aiWarReady(p,T)){const w=aiSWTarget(p),atWar=seated().some(q=>!sameP(q,p)&&effPair(p.id,q.id).war);
    if(w&&(!atWar||T.war>=4)){for(let i=L.length-1;i>=0;i--)if(L[i].act==="Declare War")L.splice(i,1);   // the war comes as a Sacred War (any Envoy turn)
      const serves={diplomacy:Math.max(0.6,0.9*T.war/5),edicts:0.5,faith:0.3},pc=aiPassChance(p,"Piety")||{c:1,net:0};
      const c={dom:"Piety",act:"Sacred War",tgt:String(w.q.id),cost:0,doubt:1,war:1,serves,net:pc.net,prio:aiTop(serves,surv),
        why:"Sacred War on "+w.q.name+" ("+w.why+", "+Math.round(100*w.e)+"% to beat their best) · crusade"};
      c.score=Math.max(aiScore(serves,surv)*pc.c,top(x=>!x.shelter&&!/^defend/.test(x.why||""))*C.swLift*pc.c);L.push(c);}}
  // saints: Missionaries to its own Alliance (Faith 2 to each other member, and Influence with them) while short of the maximum
  if(aiHardPlay(p,"saints")&&!edictClosed(b,"Living Saints")&&po<PO_MAX)L.forEach(c=>{if(c.act==="Send Missionaries"&&String(c.tgt||"").startsWith("al:"))
    {c.serves.faith=Math.max(c.serves.faith||0,C.saintsMiss);c.score=Math.max(c.score,aiScore(c.serves,surv));c.why+=" · saints: Faith to the Alliance";}});
  // subvert: every Doubt it sends goes on its Duress mark (aiCunningTarget, 56): Missionaries on them, Spread Truth when they're low
  if(aiHardPlay(p,"subvert")&&EDICTS.Duress&&!edictClosed(b,"Duress")){const ct=aiCunningTarget(p),q=ct&&ct.q;
    if(q&&!alliedP(p,q)){const qpo=+q.board.po||0,hold=((q.board.duress||{})[p.id]!=null),near=hold||qpo<=C.subvPO;
      L.forEach(c=>{const t=String(c.tgt||"");if(c.dom==="Cunning"&&t&&t!==String(q.id))mul(c,0.6,"subvert: not the mark "+q.name);});
      if(aiDoms(p).includes("Piety")&&!pietyBlocked(p)){const ms=L.find(c=>c.act==="Send Missionaries"&&String(c.tgt||"")===String(q.id));
        const sv={edicts:near?C.subvMiss:0.5*C.subvMiss,diplomacy:0.5},pc=aiPassChance(p,"Piety")||{c:1,net:0};
        if(ms){ms.serves=Object.assign(ms.serves,sv);ms.score=Math.max(ms.score,aiScore(ms.serves,surv)*pc.c);ms.why+=" · subvert: Doubt on the mark";}
        else L.push({dom:"Piety",act:"Send Missionaries",tgt:String(q.id),cost:0,doubt:1,serves:sv,score:aiScore(sv,surv)*pc.c,prio:aiTop(sv,surv),net:pc.net,
          why:"Doubt 2 on "+q.name+" (subvert: Duress mark, Public Order "+qpo+")"});
        if(near&&!hold){const st=L.find(c=>c.act==="Spread Truth");if(st){st.serves.edicts=Math.max(st.serves.edicts||0,C.subvSpread);st.score=Math.max(st.score,aiScore(st.serves,surv)*pc.c);st.why+=" · subvert: "+q.name+" near Uprising";}}}}}
  return L.filter(c=>c.score>0).sort((x,y)=>y.score-x.score);};}
