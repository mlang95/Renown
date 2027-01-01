// ---- a Force acts through a Prowess action (Dec 31 2026, designer) -----------------------------------------------------------------
// "I can't move my armies without doing a Lay Siege, Declare War etc … you activate an army and select what you want to do with it based
// on its available options … when you confirm that choice it consumes a Prowess action."
// Pick a Force, then an option it has (a lit hex on the map, or a choice in its panel), then confirm: that performs the Prowess Edict (or
// the other action it comes from) with the Move inside it. Nothing moves before that. An action comes from:
//   env   = a Prowess Edict (or a further action of it) still to perform in the Court Phase
//   emp   = an Empire Phase action of a Standing or Holding (standingPhaseActions)
//   grant = one more Prowess action an effect gives at once (b.tbl.mvg: Baggage Train, Beacon Towers, Sacred War), or a named action whose
//           Force is still to be picked (declared before the vote)
// A Force's option is the action's sub: "mv:<Army>|<hex>[|<target>]"; the hex "=" is a Battle or Siege from where it stands.
// AI seats and the simulator move their Armies themselves (aiMove → moveArmyTo) and never come through here.
const MV_ACTS=["Battle","Lay Siege","March"],MV_TILES=["Battle","Lay Siege","March","Pillage","Declare War","Muster"];
let MVPLAIN=false;    // this Move ends beside an enemy without a Battle or Siege (March, Declare War)
let MV_RUN=false;     // a performed action is moving the Army: a Battle it starts opens once the action is recorded (bqStart)
let MV_ONLY=null;     // the one Army an action is for (Baggage Train)
let MVHAND=false;     // move by hand, without an action: the Duke, or a game on one device
let MVF=null,MVSRC=null;   // the action picked in the panel, and which waiting action it uses
let MVC=null;         // what each Army can reach, kept until the next save or the end of this script run
function mvIs(a){return MV_ACTS.includes(a);}
function mvHexed(a){return mvIs(a)||a==="Declare War";}
function mvKeep(key,f){if(!MVC){MVC={};Promise.resolve().then(()=>{MVC=null;});}return key in MVC?MVC[key]:(MVC[key]=f());}
function mvParse(v){const m=/^mv:([^|]+)\|([^|]+)(?:\|(.+))?$/.exec(String(v||""));return m?{aid:m[1],hex:m[2],tgt:m[3]||""}:null;}
// the Army an option is about: "mv:<id>|…", Muster's "r:<id>", Pillage's "<id>|…"; null = none
function mvSubAid(v){const m=/^mv:([^|]+)\|/.exec(v)||/^r:(.+)$/.exec(v)||/^([^|:]+)\|/.exec(v);return m?m[1]:null;}
function mvArmy(p,aid){return (p.board.armies||[]).find(a=>String(a.id)===String(aid))||null;}
function mvNm(a){return a.label||("Army "+a.id);}
function mvReach(p,a,march){const k=armyHex(p,a);if(!k)return null;
  return mvKeep(["reach",p.id,a.id,k,march?1:0,a.count,a.strained?1:0,MOVEADJ].join("|"),()=>{const was=MOVEMARCH;MOVEMARCH=!!march;try{return moveRange(p,a,k);}catch(e){console.warn("mvReach",e);return null;}finally{MOVEMARCH=was;}});}
function mvTKey(t){return t.kind==="siege"?"s:"+t.tp+":"+t.sid:t.B&&t.B.kind==="bandit"?"c:"+t.B.camp:t.B?"a:"+t.B.pid+":"+t.B.aid:"";}
// what an Army can do with an action that Moves it: [{v, hex, cost, stay, tgt, tl (the target), d (its Move), label}]
function mvOpts(p,a,act){if(!p||!a||!((+a.count||0)>0)||armyHeld(p,a))return [];const k=armyHex(p,a);if(!k)return [];
  return mvKeep(["opts",act,p.id,a.id,k,a.count,a.strained?1:0,MOVEADJ].join("|"),()=>{const out=[],id="mv:"+a.id+"|",nm=mvNm(a);
    if(act==="March"||act==="Declare War"){const R_=mvReach(p,a,act==="March"),D_=(R_&&R_.dest)||{};
      Object.keys(D_).forEach(h=>{const d=D_[h].engage?D_[h].plain:D_[h];if(d)out.push({v:id+h,hex:h,cost:d.cost,d,label:nm+" → "+(d.enter?d.enter.name:h)});});return out;}
    const kind=act==="Battle"?"battle":"siege";
    engageTargets(p,a).filter(t=>t.kind===kind).forEach(t=>out.push({v:id+"=|"+mvTKey(t),hex:k,stay:true,cost:0,tgt:mvTKey(t),tl:t.label,join:!!t.join,t,label:nm+" → "+t.label}));
    const R_=mvReach(p,a,false),D_=(R_&&R_.dest)||{};
    Object.keys(D_).forEach(h=>{const e=D_[h].engage;if(!e||e.kind!==kind)return;const tk=mvTKey(e);
      out.push({v:id+h+"|"+tk,hex:h,cost:D_[h].cost,tgt:tk,tl:e.label,join:!!e.join,d:D_[h],label:nm+" → "+e.label+" (from "+h+")"});});
    return out.sort((x,y)=>x.cost-y.cost);});}
// the options of Battle / Lay Siege / March for every Army of o (an action's sub list; AI seats keep the old one)
function mvSubs(o,act){const old=AA.Move.sub(o);if(aiOn(o))return old;
  return (o.board.armies||[]).flatMap(a=>mvOpts(o,a,act)).concat(act==="Battle"?(old||[]).filter(x=>x.v!=="mv"):[]);}
function mvWarSubs(o,q){return [{v:"none",label:"No Move"}].concat(aiOn(o)||!warInCourt()?[]:(o.board.armies||[]).flatMap(a=>mvOpts(o,a,"Declare War")));}
function mvSubText(o,v){const x=mvParse(v),a=x&&mvArmy(o,x.aid);if(!x)return v==="none"?"No Move":v;
  const t=/^a:([^:]+):(.+)$/.exec(x.tgt),s=/^s:([^:]+):(.+)$/.exec(x.tgt),q=pById((t||s||[])[1]);
  return (a?mvNm(a):"Army "+x.aid)+" → "+(q?(t?q.name+" · "+mvNm(mvArmy(q,t[2])||{id:t[2]}):q.name+" · "+settName(q,s[2])):/^c:/.test(x.tgt)?"Bandits @ "+x.tgt.slice(2):x.hex);}
// ---- doing it: the Move and what it starts are part of the action (called from the action's run, on the acting player's device) ----
function mvDo(p,a,h,act){const was=[SEL,MVPLAIN,MOVEMARCH,MV_RUN];SEL={pid:String(p.id),aid:String(a.id)};MOVEMARCH=act==="March";MVPLAIN=!mvIs(act)||act==="March";MV_RUN=true;
  try{return moveArmyTo(h);}finally{[SEL,MVPLAIN,MOVEMARCH,MV_RUN]=was;SEL=null;MVC=null;}}
function mvRun(c,act){const o=c.o;MVC=null;
  if(aiOn(o)){followMove(c);if(String(c.sub||"").startsWith("gb:"))return AA.Move.run(c);c.flag(act+": move the Army on the map");return;}
  if(String(c.sub||"").startsWith("gb:"))return AA.Move.run(c);
  const x=mvParse(c.sub);if(!x){mvGrant(o,{src:act,acts:[act]});c.log(act+": choose the Army on the map");return;}
  const a=mvArmy(o,x.aid),z=a&&mvOpts(o,a,act).find(y=>y.v===c.sub);
  if(!z){mvGrant(o,{src:act,acts:[act]});c.flag(act+": that can't be done from here now, choose again");return;}
  followMove(c);const nm=mvNm(a),from=armyInside(o,a)?armyInside(o,a).s.name||armyInside(o,a).s.tier:z.stay?z.hex:armyHex(o,a);
  if(z.stay){MV_RUN=true;try{
      if(z.t.kind==="siege"){const q=pById(z.t.tp),n=laySiegeStart(o,a,q,q&&settById(q,z.t.sid));c.log(nm+" · "+siegeStartTxt(o,a,z.tl,n));}
      else{bqStart({kind:"battle",A:{pid:String(o.id),aid:String(a.id)},B:z.t.B,seize:z.t.seize,src:z.t.src});c.log(nm+" Battles "+z.tl);}
    }finally{MV_RUN=false;MVC=null;}prowessEndTriggers(c,a);return;}
  if(armyBlocked(o,a)){blockedMoveFails(o,a);c.log(nm+"'s Move fails (Blocked), Blocked removed");return;}
  if(!mvDo(o,a,z.hex,act)){c.flag(act+": "+nm+" can't Move to "+z.hex);return;}
  c.log(nm+": "+from+" → "+(z.d&&z.d.enter&&act==="March"?z.d.enter.name:z.hex)+(z.tl?" · "+(act==="Lay Siege"?"Lay Siege: ":"Battle: ")+z.tl:""));}
// Declare War: the Move comes first
function mvWarMove(c){const x=mvParse(c.sub),a=x&&mvArmy(c.o,x.aid);if(!a)return;MVC=null;followMove(c);
  if(armyBlocked(c.o,a)){blockedMoveFails(c.o,a);c.log(mvNm(a)+"'s Move fails (Blocked), Blocked removed");return;}
  const from=armyHex(c.o,a);if(mvOpts(c.o,a,"Declare War").some(y=>y.v===c.sub)&&mvDo(c.o,a,x.hex,"Declare War"))c.log(mvNm(a)+": "+from+" → "+x.hex);else c.flag(mvNm(a)+" can't Move to "+x.hex+" now");}
// ---- one more Prowess action ----
function mvGrant(p,g){const pt=PT(p);pt.mvg=(pt.mvg||[]).filter(x=>x.turn===tTurn());pt.mvgN=(+pt.mvgN||0)+1;
  pt.mvg.push(Object.assign({id:"MVG:"+p.id+":"+tTurn()+":"+pt.mvgN,turn:tTurn()},g));MVC=null;}
function mvGrants(p){return (PT(p).mvg||[]).filter(g=>g.turn===tTurn()&&!g.done);}
function mvGrantEnv(p,g){return {id:g.id,owner:p,dom:"Prowess",council:false,votes:[],net:1,out:"Passed",done:true,slot:1,slots:1,standingAction:(g.acts||actionsOf("Prowess")).join(" or "),mvg:g};}
function mvGrantHTML(p){if(!p||aiOn(p)||!canAct(p)||!gameStarted())return "";
  return mvGrants(p).map(g=>dockCard(esc(g.src)+" — "+esc(p.name),'<div class="tb-row"><span style="flex:1">'+(g.acts?esc(g.acts.join(" / ")):"One more Prowess action")+(g.aid?" · "+esc(armyName(mvArmy(p,g.aid)||{id:g.aid})):"")+'</span>'+pfForm(mvGrantEnv(p,g),null,"grant")+'</div>',"now")).join("");}
DO.mvgPerform=el=>{const p=pOf(el),g=p&&mvGrants(p).find(x=>x.id===el.dataset.env);if(!g||!canAct(p))return;const E=mvGrantEnv(p,g),d=PF[g.id]||{},a=d.action||"",tg=String(d.target||""),T=pfTargets(E,a).find(x=>x.v===tg);
  MV_ONLY=g.aid!=null?String(g.aid):null;let subs,pls;try{subs=pfSubs(p,a,tg);pls=pfSpec(a).place?pfSpec(a).place(p,d.sub):null;}finally{MV_ONLY=null;}
  if(!pfActs(E).includes(a)||!T||!T.legal||(subs&&!subs.some(x=>x.v===d.sub&&!x.dis))||(pls&&pls.length&&!pls.some(x=>x.v===d.place&&!x.dis))){flash("Choose what the Army does first");return;}
  g.done=1;const c=tCurW(p),rec={action:a,target:tg,sub:d.sub||"",place:d.place||""},ap={out:"Passed",dom:g.src,act:a,sub:d.sub?pfSubLabel(p,a,tg,d.sub):"",fx:[],flags:[]};if(tg)ap.tgt=tg;
  c.applied=c.applied||{};c.applied[g.id]=ap;delete PF[g.id];const r=resolveEnvoy(E,{rec},"Passed");ap.fx=r.fx;ap.flags=r.flags;recAct(p,E,ap);MVC=null;save();render();};
DO.mvgSkip=el=>{const p=pOf(el),g=p&&mvGrants(p).find(x=>x.id===el.dataset.env);if(!g||!canAct(p))return;g.done=1;delete PF[g.id];save();render();};
// ---- the actions a player can use on an Army now ----
function mvSources(p){if(!p||aiOn(p)||!gameStarted()||setupOn()||!canAct(p))return [];
  return mvKeep("src|"+p.id+"|"+tPhase(),()=>{const out=[],may=E=>pfActs(E).some(a=>MV_TILES.includes(a));
    mvGrants(p).forEach(g=>out.push({E:mvGrantEnv(p,g),kind:"grant",label:g.src,only:g.aid!=null?String(g.aid):null}));
    if(empWin()){const sk=empSkips(p);standingPhaseActions(p).forEach(z=>{if(!sk[z.key]&&z.action!=="Move"&&may(z.env))out.push({E:z.env,kind:"emp",label:z.source});});}
    const ph=tPhase();if(ph==="envoy"||ph==="council"){const R_=tSim();withSlots(R_.envoys||[]).forEach(E=>{if(!sameP(E.owner,p)||!(E.out==="Passed"||E.out==="Endorsed")||(tCur(p).applied||{})[E.id]||!resolveOpen(R_,E))return;
      const r=(tCur(p).perform||{})[E.id];if((r&&!r.edit)||!may(E))return;out.push({E,kind:"env",label:E.dom+" "+(E.council?cTag():"Envoy")+(E.slot?slotLabel(E):" · "+E.out)});});}
    return out;});}
// how an Army can be moved now: "act" (an action is waiting), "hold" (a Holding's Move), "free" (by hand), "none"
function mvHandOK(){return ADMIN||!lockOn();}
function mvMode(p,a){if(!p||!a)return "none";if(!gameStarted()||setupOn())return "free";
  if(D.players.some(q=>{const h=PT(q).holdMove;return h&&h.turn===tTurn()&&String(h.armyPid)===String(p.id)&&String(h.aid)===String(a.id);}))return "hold";
  if(MVHAND&&mvHandOK())return "free";
  return mvSources(p).some(s=>s.only==null||s.only===String(a.id))?"act":"none";}
// everything one Army can do with action act
function mvActOpts(p,a,act){if(act==="Muster"){const x=(musterOpts(p)||[]).find(y=>y.v==="r:"+a.id&&!y.dis);return x?[{v:x.v,tp:"",label:x.label}]:[];}
  if(act==="Pillage")return D.players.flatMap(q=>sameP(q,p)||!pillageOK(p,q)?[]:pillageOpts(p,q,[a]).map(x=>({v:x.v,tp:String(q.id),tl:String(x.label).replace(/^.*? → /,"")+" · "+q.name,label:x.label})));
  if(act==="Declare War")return D.players.filter(q=>!sameP(q,p)&&!AA["Declare War"].elig(p,q)).map(q=>({v:"none",tp:String(q.id),tl:q.name,label:q.name}));
  return mvOpts(p,a,act);}
// the picked Army with the action it would use, its options per action, and the choice made so far (kept in PF, as on the Perform card)
function mvView(){const x=selArmy();if(!x||mvMode(x.p,x.a)!=="act")return null;const L=mvSources(x.p).filter(s=>s.only==null||s.only===String(x.a.id)),src=L.find(s=>s.E.id===MVSRC)||L[0];if(!src)return null;
  const E=src.E,d=PF[E.id]=PF[E.id]||{},acts=MV_TILES.filter(a=>pfActs(E).includes(a)),O={};acts.forEach(a=>{O[a]=mvActOpts(x.p,x.a,a);});
  const f=acts.includes(MVF)&&O[MVF].length?MVF:null,war=d.action==="Declare War"&&acts.includes("Declare War")&&(!f||f==="Declare War");let pick=null;
  if(war){const q=O["Declare War"].find(y=>y.tp===String(d.target||"")),m=mvParse(d.sub);if(q){const mv=m&&m.aid===String(x.a.id)?mvOpts(x.p,x.a,"Declare War").find(y=>y.v===d.sub):null;pick={act:"Declare War",tp:q.tp,v:mv?mv.v:"none",hex:mv?mv.hex:null,tl:q.tl,label:q.tl};}}
  else if(d.action&&O[d.action]&&(!f||f===d.action)&&String(mvSubAid(d.sub||""))===String(x.a.id)){const y=O[d.action].find(z=>z.v===d.sub&&(!z.tp||z.tp===String(d.target||"")));if(y)pick=Object.assign({act:d.action},y);}
  // the hexes to light: the picked action's, else every one it can Move to
  const hx=(f?(mvHexed(f)?[f]:[]):MV_ACTS.filter(a=>acts.includes(a))).flatMap(a=>(a==="Declare War"?mvOpts(x.p,x.a,a):O[a]).filter(y=>!y.stay).map(y=>Object.assign({act:a},y)));
  return {p:x.p,a:x.a,src,L,E,d,acts,O,f,pick,hx};}
function mvPick(k){const V=mvView();if(!V)return false;const L=V.hx.filter(y=>y.hex===k);if(!L.length)return false;
  const i=L.findIndex(y=>y.act===V.d.action&&y.v===V.d.sub),y=L[(i+1)%L.length];   // a hex with two uses: click again for the other
  if(y.act==="Declare War"){if(V.d.action!==y.act)V.d.target="";V.d.action=y.act;V.d.sub=y.v===V.d.sub?"none":y.v;}else{V.d.action=y.act;V.d.target="";V.d.sub=y.v;}
  delete V.d.place;PFM=V.E.id;render();return true;}
DO.mvact=el=>{const V=mvView();if(!V)return;const a=el.dataset.act;MVF=MVF===a?null:a;const O=V.O[a]||[],T=new Set(O.map(y=>y.tgt||y.tp||""));
  if(MVF){V.d.action=a;V.d.target="";V.d.sub="";delete V.d.place;if(O.length&&a!=="March"&&T.size===1){V.d.sub=O[0].v;V.d.target=O[0].tp||"";}}   // one thing to aim at: picked
  PFM=V.E.id;render();};
DO.mvopt=el=>{const V=mvView();if(!V)return;V.d.action=el.dataset.act;V.d.target=el.dataset.tp||"";if(el.dataset.act!=="Declare War"||!mvParse(V.d.sub))V.d.sub=el.value;delete V.d.place;PFM=V.E.id;render();};
DO.mvsrc=el=>{MVSRC=el.value;MVF=null;render();};
DO.mvhand=el=>{MVHAND=!!el.checked;if(!MVHAND){MOVEADJ=0;MOVEMARCH=false;}render();};
DO.mvgo=()=>{const V=mvView();if(!V||!V.pick)return;const el={dataset:{env:V.E.id,who:String(V.p.id)}},was=SEL,k=V.src.kind,id=V.E.id;
  PF[id]={action:V.pick.act,target:V.pick.tp||"",sub:V.pick.v};SEL=null;MVC=null;
  (k==="env"?DO.perf:k==="emp"?DO.standingPerform:DO.mvgPerform)(el);
  if(PF[id])SEL=was;else{MVF=null;MVSRC=null;}   // still there: it was refused (the message says why)
  MVC=null;render();};
// pick an Army (its chip on the Perform card, a Settlement's Move out button): the map shows it with everything it can do
function mvSelect(p,a,act,eid){const x=armyInside(p,a),k=x?settHex(x.q,x.s):armyHex(p,a);SEL={pid:String(p.id),aid:String(a.id)};MVF=act||null;if(eid)MVSRC=eid;D.view="table";mtool="Select";if(k){INSP=k;MAPSEL=k;}if(!RL_MAP)RL_MAP=true;render();if(k)setTimeout(()=>mapShowCell(k),60);}
DO.mvsel=el=>{const p=pOf(el),a=p&&mvArmy(p,el.dataset.aid);if(a&&canMoveArmy(p))mvSelect(p,a,el.dataset.act,el.dataset.env);};
// a player's own Army inside the Settlement on hex k, when it can be moved from this device
function mvInside(k){const c=mapState().cells[k];if(!c||c.type==="Army")return null;const cs=cellSett(k);if(!cs.s)return null;
  const L=armiesInside(cs.p,cs.s).filter(o=>canMoveArmy(o.p)&&!aiOn(o.p));return L.find(o=>canAct(o.p))||L[0]||null;}
// ---- the panel ----
function mvGoText(V){const y=V.pick;if(!y)return "Confirm";const n=V.O[y.act]&&y.hex&&!y.stay?" to "+(y.d&&y.d.enter&&y.act==="March"?y.d.enter.name:y.hex):"";
  return y.act==="March"?"March"+n:y.act==="Battle"?"Battle "+y.tl:y.act==="Lay Siege"?(y.join?"Join the Siege: ":"Lay Siege: ")+y.tl:y.act==="Declare War"?"Declare War on "+y.tl:y.act==="Pillage"?"Pillage "+y.tl:y.act;}
// what an action can be aimed at (one chip per target, its nearest hex first), or the hex picked so far
function mvAimHTML(act,L,d,chip,lbl){if(act==="March"||act==="Muster"){const y=L.find(z=>z.v===d.sub);return act==="Muster"?"":'<div class="mv-to">'+(y?'→ <b>'+esc(y.d&&y.d.enter?y.d.enter.name:y.hex)+'</b> · cost '+y.cost:'Click a lit hex on the map')+'</div>';}
  const seen={},T=[];L.forEach(y=>{const k=y.tgt||y.tp+"|"+y.v;if(!seen[k]){seen[k]={y,on:null};T.push(seen[k]);}if(d.action===act&&(act==="Declare War"?y.tp===String(d.target||""):y.v===d.sub&&(!y.tp||y.tp===String(d.target||""))))seen[k].on=y;});
  let h=(lbl&&T.length?'<div class="pf-lbl">Target</div>':'')+'<div class="pf-chips">'+T.map(z=>{const y=z.on||z.y;return chip(y,!!z.on,y.tl||y.label,act==="Declare War"?"":act==="Pillage"?"":y.stay?"from where it stands":"from "+y.hex+" · cost "+y.cost);}).join("")+'</div>';
  if(act==="Declare War"){const m=mvParse(d.sub);h+='<div class="mv-to">'+(m?'Move first → <b>'+esc(m.hex)+'</b>':'Click a lit hex to Move first')+'</div>';}
  return h;}
function mvActHTML(V){const p=V.p,a=V.a,fl=[],busy=bq().some(o=>["A","B"].some(X=>o[X]&&String(o[X].pid)===String(p.id)&&String(o[X].aid)===String(a.id)));
  if(armyHeld(p,a))fl.push("Can’t Move while besieged (Sally Forth only)");else if(armyBlocked(p,a))fl.push("Blocked: its next Move fails, then Blocked is removed");
  if(busy)fl.push("It has a Battle to fight first");
  const chip=act=>(y,on,t,sub)=>'<button class="pf-chip'+(on?' on':'')+'" data-do="mvopt" data-act="'+esc(act)+'" data-tp="'+esc(y.tp||"")+'" value="'+esc(y.v)+'" data-nav="1"><span><b>'+esc(t)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>';
  const cur=V.f||(V.pick&&V.pick.act)||null;
  let h=(V.L.length>1?'<label class="fld mv-src"><span>Uses</span><select data-do="mvsrc" data-nav="1">'+V.L.map(s=>'<option value="'+esc(s.E.id)+'"'+(s===V.src?' selected':'')+'>'+esc(s.label)+'</option>').join("")+'</select></label>':'<div class="note">Uses: '+esc(V.src.label)+'</div>')+
    fl.map(x=>'<div class="flagbox">⚑ '+esc(x)+'</div>').join("")+
    '<div class="pf-tiles mv-tiles">'+V.acts.map(act=>{const L=V.O[act],n=act==="March"||act==="Muster"?0:new Set(L.map(y=>y.tgt||y.tp+"|"+y.v)).size,rq=actReqFlag(p,act);
      return '<button class="pf-tile'+(act===cur?' on':'')+'" data-do="mvact" data-act="'+esc(act)+'" data-nav="1"'+(L.length?'':' disabled')+'><b>'+esc(act)+(n?' <small>'+n+'</small>':'')+'</b>'+(rq&&L.length?'<small class="why">⚑ requires '+esc(rq)+'</small>':'')+'</button>';}).join("")+'</div>';
  if(cur)h+=mvAimHTML(cur,V.O[cur],V.d,chip(cur));
  return h+'<div class="pf-go"><button class="pf-perform" data-do="mvgo" data-nav="1"'+(V.pick?'':' disabled')+'>'+esc(mvGoText(V))+'</button><button id="mvCancel" data-nav="1">cancel</button></div>';}
// the Force's choices on the Perform card: which Army, then what it is aimed at
function mvFormHTML(E,d,subs){const o=E.owner,act=d.action,id=E.id,x=selArmy(),pk=mvParse(d.sub),F=(o.board.armies||[]).filter(a=>MV_ONLY==null||String(a.id)===MV_ONLY).map(a=>({a,L:act==="Declare War"?mvOpts(o,a,act):mvActOpts(o,a,act)})).filter(y=>y.L.length);
  const cur=F.find(y=>pk?pk.aid===String(y.a.id):x&&x.a===y.a),gb=(subs||[]).filter(y=>/^gb:/.test(y.v));if(!F.length&&!gb.length)return act==="Declare War"?"":'<div class="note">nothing eligible</div>';
  let h=F.length?'<div class="pf-lbl">'+(act==="Declare War"?"Move first":"Army")+'</div><div class="pf-chips">'+(act==="Declare War"?pfChip(id,"sub",{v:"none",label:"No Move"},!pk,false,""):"")+F.map(y=>{const n=y.a,ins=armyInside(o,n);
    return '<button class="pf-chip'+(cur===y?' on':'')+'" data-do="mvsel" data-who="'+o.id+'" data-aid="'+esc(n.id)+'" data-act="'+esc(act)+'" data-env="'+esc(id)+'"><span><b>'+esc(armyName(n))+'</b>'+(ins?'<small>inside '+esc(ins.s.name||ins.s.tier)+'</small>':'')+'</span></button>';}).join("")+'</div>':"";
  if(cur)h+=act==="Declare War"?'<div class="mv-to">'+(pk?'→ <b>'+esc(pk.hex)+'</b>':'Click a lit hex on the map')+'</div>':
    mvAimHTML(act,cur.L,d,(y,on,t,sub)=>'<button class="pf-chip'+(on?' on':'')+'" data-do="pf" data-pf="'+esc(id)+'|sub" value="'+esc(y.v)+'"><span><b>'+esc(t)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>',true);
  if(gb.length)h+='<div class="pf-chips">'+gb.map(y=>pfChip(id,"sub",y,y.v===d.sub,false,"")).join("")+'</div>';
  return h;}
// the Perform card's tile: how many targets are in reach (Battle, Lay Siege), or why there is nothing to do
function mvTile(o,act){const A=(o.board.armies||[]).filter(a=>(+a.count||0)>0&&(MV_ONLY==null||String(a.id)===MV_ONLY)),L=A.flatMap(a=>mvOpts(o,a,act)),g=act==="Battle"?(AA.Move.sub(o)||[]).filter(x=>x.v!=="mv").length:0;
  if(!L.length&&!g)return {none:true,why:A.length?(act==="March"?"no Army can Move":"none in reach"):"no Army",line:""};
  return {none:false,why:"",line:act==="March"?"":new Set(L.map(y=>y.tgt)).size+g+" in reach"};}
// ---- the map: an Army's options, and a confirm label beside the picked hex; a ring on every Army that can act now ----
function mvOverlay(V,R_,dx,dy,pts){const by={};V.hx.forEach(y=>{if(!by[y.hex]||(y.act!=="March"&&by[y.hex].act==="March"))by[y.hex]=y;});if(V.pick&&V.pick.hex&&!V.pick.stay)by[V.pick.hex]=V.pick;
  const XY=k=>{const [c,r]=hk(k);return [R_+c*dx,dy/2+r*dy+(c%2?dy/2:0)];},r0=mvReach(V.p,V.a,false),sp=r0&&r0.speed?r0.speed.speed:0;let s="";
  Object.keys(by).forEach(k=>{const y=by[k],[cx,cy]=XY(k),on=!!V.pick&&V.pick.hex===k,red=y.act==="Battle"||y.act==="Lay Siege",gold=!red&&y.d&&y.d.enter,far=y.act==="March"&&y.cost>sp;
    s+='<polygon class="mv-hex" data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="'+(red?'#ef5350':gold||on?'#f3d38a':'#ffffff')+'" fill-opacity="'+(on?'.5':red?'.28':gold?'.22':far?'.2':'.38')+'" stroke="'+(on||gold?'#f3d38a':red?'#ef5350':'#111')+'" stroke-width="'+(on?4:red||gold?2.5:1.4)+'" style="cursor:pointer"><title>'+esc(y.act+" · "+(y.tl||(gold?"enter "+y.d.enter.name:k))+" · cost "+y.cost+(y.d&&y.d.w===2?" · after Water: move ends":"")+(y.d&&y.d.strain?" · Barrens: Strained":""))+'</title></polygon>'+
      '<text x="'+cx.toFixed(1)+'" y="'+(gold?cy-R_*.55:cy+3).toFixed(1)+'" text-anchor="middle" font-size="8"'+(red||gold||on?' font-weight="700"':'')+' fill="'+(red?'#fff':gold?'#f3d38a':'#111')+'"'+(red||gold?' stroke="#111" stroke-width=".4"':'')+' pointer-events="none">'+(red?(y.act==="Battle"?"⚔ ":"siege "):gold?"enter ":"")+y.cost+'</text>';});
  const k=armyHex(V.p,V.a);if(k){const [cx,cy]=XY(k);s+='<polygon points="'+pts(cx,cy)+'" fill="none" stroke="#f3d38a" stroke-width="3" pointer-events="none"/>';}
  return s;}
function mvTopLayer(XY,pts,R,W){const V=mvView();
  if(V){if(!V.pick||!V.pick.hex)return "";const [cx,cy]=XY(V.pick.hex),t=mvGoText(V)+" ✓",f=R*.42,w=t.length*f*.56+f*1.4,xr=cx+R*.95,x0=xr+w>W&&cx-R*.95-w>0?cx-R*.95-w:xr,y0=cy-f*1.05;   // on the other side near the map's edge
    return '<g class="mv-go" data-do="mvgo" data-nav="1" style="cursor:pointer"><rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(f*2.1).toFixed(1)+'" rx="'+(f*.4).toFixed(1)+'" fill="#f3d38a" stroke="#1a1408" stroke-width="1.5"/>'+
      '<text x="'+(x0+f*.7).toFixed(1)+'" y="'+(y0+f*1.42).toFixed(1)+'" font-size="'+f.toFixed(1)+'" font-weight="700" fill="#1a1408" pointer-events="none">'+esc(t)+'</text></g>';}
  if(SEL||mtool!=="Select")return "";let s="";const seen={};
  D.players.forEach(p=>{const L=mvSources(p);if(!L.length)return;(p.board.armies||[]).forEach(a=>{if(!((+a.count||0)>0)||armyHeld(p,a)||!L.some(z=>z.only==null||z.only===String(a.id)))return;
    const k=armyHex(p,a);if(!k||seen[k])return;seen[k]=1;const [cx,cy]=XY(k);s+='<polygon class="pf-lit mv-can" points="'+pts(cx,cy)+'" fill="#f3d38a" fill-opacity=".12" stroke="#f3d38a" stroke-width="3" pointer-events="none"/>';});});
  return s;}
