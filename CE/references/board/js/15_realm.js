// ===================== REALM: the play surface =====================
// Left: era line · player table · map (terrain layer kept, pieces redrawn) · drawers (Turn log · Edicts · Tools).
// Right: the phase card (Host controls fold into it for the Host) and the action dock — only what this phase lets you do.
// Rendering is by region: each region's HTML is compared with what is on screen and replaced only when it changed (patch),
// so open <details>, scroll and the map's terrain survive re-renders. Clicks go through one delegated listener per event
// type: an element carries data-do="<name>" (+ data-* arguments) and DO[name](el, event) runs. Nothing is re-wired per render.
const DO={};
function doFire(name,el,e){const f=DO[name];if(!f)return false;f(el,e);return true;}
document.addEventListener("click",e=>{const el=e.target.closest("[data-do]");if(!el||el.matches("select,input,textarea"))return;
  if(el.tagName==="A")e.preventDefault();doFire(el.dataset.do,el,e);});
document.addEventListener("change",e=>{const el=e.target;if(!el.matches||!el.matches("[data-do]")||!el.matches("select,input,textarea"))return;doFire(el.dataset.do,el,e);});
// redraw a panel only when its HTML changed; a <details> the player opened or closed, and the focused control, survive the redraw
// (matched by the summary's text / the control's data-do + data-* keys)
const PATCH_DK=d=>{const s=d.querySelector(":scope > summary");return s?s.textContent.replace(/\d[\d,.]*/g,"#").trim().slice(0,80):"";};
const PATCH_FK=x=>x.tagName+"|"+[...x.attributes].filter(a=>a.name.startsWith("data-")||a.name==="id"||a.name==="name").map(a=>a.name+"="+a.value).join("&");
function patch(el,html){if(!el||el._h===html)return false;
  const st={};el.querySelectorAll("details").forEach(d=>{const k=PATCH_DK(d);if(k)st[k]=d.open;});
  const fa=document.activeElement&&el.contains(document.activeElement)?PATCH_FK(document.activeElement):null;
  el.innerHTML=html;el._h=html;
  el.querySelectorAll("details").forEach(d=>{const k=PATCH_DK(d);if(k in st)d.open=st[k];});
  if(fa){const n=[...el.querySelectorAll("button,select,input,textarea,a")].find(x=>PATCH_FK(x)===fa);if(n)try{n.focus({preventScroll:true});}catch(e){}}
  return true;}
function rlCommit(){save();renderTable();}
function pOf(el,k){return pById(el.dataset[k||"who"]);}
function standingPhaseActions(p){const pt=p&&PT(p),pending=pt&&pt.standingPending||{};Object.keys(pending).forEach(k=>{if(pending[k].due<tTurn())delete pending[k];});return dbActive(p&&p.board).flatMap(x=>{const m=String(x.text||"").match(STANDING_ACT_RE);if(!m)return [];
  const action=m[1]||m[2],source=x.free?"Studium Generale · "+x.name:x.name,key=standingKey(x),id="STANDING:"+key;
  const due=pending[key]?pending[key].due:setupOn()&&+((pt&&pt.holdingActs)||{})[key]!==tTurn()?tTurn():null;if(due!==tTurn())return [];   // a Standing you start with: the Turn 1 check-in
  return [{x,action,fin:m[1]?"Endorsed":"Passed",source,key,id,env:{id,owner:p,dom:x.dom,council:false,votes:[],net:3,out:m[1]?"Endorsed":"Passed",done:true,standingAction:action,standingSource:source}}];}).concat(eurekaAction(p),holdingEpActions(p));}
// "Each Empire Phase, perform a <Domain> action" on an active Holding (Aristocratic Court): once each Empire Phase, any action of that Domain
function holdingEpActions(p){const b=p&&p.board;if(!b||tPhase()!=="empire")return [];const done=PT(p).holdingActs||{};
  return srcMatch(b,"ep_action").map(x=>{const fin=x.m[1]?x.m[1][0].toUpperCase()+x.m[1].slice(1).toLowerCase():"Passed",dom=x.m[2],key="ep:"+x.n,id="EPACT:"+p.id+":"+x.n+":"+tTurn();
    return +done[key]===tTurn()?null:{action:null,fin,source:x.n,tag:"Holding",label:x.n+" · "+fin+" "+dom+" action (each Empire Phase)",key,id,env:{id,owner:p,dom,council:false,votes:[],net:fin==="Endorsed"?3:1,out:fin,done:true,standingSource:x.n}};}).filter(Boolean)
    // "In Spring: you may perform Foster Rebellion" (Outlaw Rookery, Dec 6 2026): that one action, once in that Season's Empire Phase
    .concat(srcMatch(b,"season_action").filter(x=>x.m[1]===curSeason()&&(DATA.actions||{})[x.m[3]]).map(x=>{const a=x.m[3],fin=x.m[2]?x.m[2][0].toUpperCase()+x.m[2].slice(1).toLowerCase():"Passed",dom=DATA.actions[a].domain,key="sa:"+x.n,id="SEASACT:"+p.id+":"+x.n+":"+tTurn();
      return +done[key]===tTurn()?null:{action:a,fin,source:x.n,tag:"Holding",label:x.n+" · "+fin+" "+a+" ("+x.m[1]+")",key,id,env:{id,owner:p,dom,council:false,votes:[],net:fin==="Endorsed"?3:1,out:fin,done:true,standingAction:a,standingSource:x.n}};}).filter(Boolean))
    // "Each Empire Phase: you may perform a Build action" (Serfdom, Dec 24 2026): beside the Era's, one per Holding that says it
    // "Each Empire Phase: While Eureka, you may perform a Build action" (Absolving Seminary, trial, Dec 26 2026): only while that Public Order band is active
    .concat(srcMatch(b,"empire_build").map(x=>({n:x.n,a:x.m[1]})).concat(srcMatch(b,"empire_build_band").filter(x=>poBandOn(p,x.m[1])).map(x=>({n:x.n,a:x.m[2]}))).filter(x=>(DATA.actions||{})[x.a]).map(x=>{const a=x.a,key="eb:"+x.n,id="EMPBUILD:"+p.id+":"+x.n+":"+tTurn();
      return +done[key]===tTurn()?null:{action:a,fin:"Passed",source:x.n,tag:"Holding",label:x.n+" · "+a+" (Empire Phase)",key,id,env:{id,owner:p,dom:DATA.actions[a].domain,council:false,votes:[],net:1,out:"Passed",done:true,standingAction:a,standingSource:x.n}};}).filter(Boolean))
    // the Era's "Each Empire Phase: you may perform a Build or Repair action" (ERAS empire_action; "A or B" = one of them, Dec 23 2026): once each Empire Phase
    .concat((()=>{const era=currentEra(),L=String((ERAS[era]||{}).empire_action||"").split(" or ").filter(x=>(DATA.actions||{})[x]);if(!L.length)return [];const a=L.join(" or "),dom=DATA.actions[L[0]].domain,key="era:"+a,id="ERAACT:"+p.id+":"+tTurn();
      return +done[key]===tTurn()?[]:[{action:L.length>1?null:a,fin:"Passed",source:era,tag:"Era",label:era+" · "+a+" action (Empire Phase)",key,id,env:{id,owner:p,dom,council:false,votes:[],net:1,out:"Passed",done:true,standingAction:a,standingSource:era}}];})());}
// Public Order "Eureka" band ("Select an active Build Timer within a Settlement under your control, reduce that Timer by N"):
// once each Empire Phase while the band is active (Empire Phase effect stack row)
function poBandOn(p,name){const b=p&&p.board;return !!b&&poActiveKeys(+b.po||0,b).some(k=>POB(k)[0]===name);}   // is this Public Order band one of p's active ones
function eurekaKey(){const k=Object.keys(PO).map(Number).find(k=>k>0&&/^Eureka$/i.test(String((POB(k)||[])[0]||"")));return k==null?null:k;}
function eurekaCut(){const k=eurekaKey(),m=k==null?null:/reduce that Timer by (\d+)/i.exec(String((POB(k)||[])[1]||""));return m?+m[1]:0;}
function eurekaOn(p){const k=eurekaKey(),b=p&&p.board;return k!=null&&!!b&&eurekaCut()>0&&poActiveKeys(+b.po||0,b).includes(k);}
// "Each Empire Phase: you may perform Expedite" (board game version, Dec 24 2026): one for each active band that says so
function poExpedites(p){const b=p&&p.board;return b?poActiveKeys(+b.po||0,b).reduce((n,k)=>n+poClauses(k).filter(t=>/\byou may perform Expedite\b/i.test(t)).length,0):0;}
function poExpLeft(p){const n=poExpedites(p);if(!n)return 0;const h=PT(p).holdingActs||{};return Math.max(0,n-(+h.poExpT===tTurn()?+h.poExpN||0:0));}
function expediteBest(p){const T=buildTimersOf(p);return T.filter(x=>x.n===T[0].n);}   // the highest active Build Timer, or those tied for it
function poExpedite(p,ref){if(!poExpLeft(p))return "";const T=expediteBest(p),x=T.find(y=>JSON.stringify(y.ref)===JSON.stringify(ref))||(ref?null:T[0]);if(!x)return "";
  const r=cutBuildTimer(x.ref,1);if(!r)return "";const pt=PT(p),h=pt.holdingActs=pt.holdingActs||{};h.poExpN=(+h.poExpT===tTurn()?+h.poExpN||0:0)+1;h.poExpT=tTurn();return r;}
function eurekaAction(p){return [];}   // Eureka is a Timer pick on the Empire Phase effect stack, not an action
// a player's active Build Timers: Holdings (in a Settlement: sett=true), Settlements (Settle / Expand), Infrastructure / Wonders
function buildTimersOf(p){const b=p.board,out=[],sn=sid=>{const s=(b.settlements||[]).find(x=>String(x.id)===String(sid));return s?(s.name||s.tier):"";};
  (b.placed||[]).forEach(x=>{if(x.bt>0)out.push({ref:{kind:"placed",pid:String(p.id),id:String(x.id),field:"bt"},n:+x.bt,sett:x.sid!=null&&x.sid!=="faction"&&!!sn(x.sid),label:x.name+(sn(x.sid)?" · "+sn(x.sid):"")});});
  (b.settlements||[]).forEach(x=>{if(x.bt>0)out.push({ref:{kind:"settlement",pid:String(p.id),id:String(x.id),field:"bt"},n:+x.bt,sett:true,label:(x.name||x.tier)+" ("+(x.up?"Expand":"Settle")+")"});});
  Object.keys(b.itimer||{}).forEach(n=>{if(b.itimer[n]>0)out.push({ref:{kind:"infra",pid:String(p.id),name:n,field:"itimer"},n:+b.itimer[n],sett:false,label:n});});
  return out.sort((a,c)=>c.n-a.n);}
// reduce a Build Timer by n; one that reaches 0 completes now (as the Empire Phase countdown)
function cutBuildTimer(ref,n){const p=pById(ref.pid);if(!p)return "";const b=p.board;
  if(ref.kind==="placed"){const x=(b.placed||[]).find(y=>String(y.id)===String(ref.id));if(!x||!(x.bt>0))return "";const t0=x.bt;x.bt=Math.max(0,x.bt-n);if(!x.bt)delete x.bt;return x.name+" Build Timer "+t0+" → "+(x.bt||0)+(x.bt?"":" (built)");}
  if(ref.kind==="settlement"){const x=(b.settlements||[]).find(y=>String(y.id)===String(ref.id));if(!x||!(x.bt>0))return "";const t0=x.bt;x.bt=Math.max(0,x.bt-n);let r=(x.name||x.tier)+" Build Timer "+t0+" → "+x.bt;if(!x.bt){const f=settFinish(p,x);r+=f?" ("+f+")":"";}return r;}
  if(ref.kind==="infra"){const o=b.itimer||{},t0=+o[ref.name]||0;if(!(t0>0))return "";o[ref.name]=Math.max(0,t0-n);if(!o[ref.name])delete o[ref.name];const lost=o[ref.name]?[]:wonderTaken(p,ref.name);
    return ref.name+" Build Timer "+t0+" → "+(o[ref.name]||0)+(o[ref.name]?"":" (built)")+(lost.length?" · "+lost.join(" · "):"");}
  return "";}
function activeCipherTimers(){const out=[];realmTimers().forEach((t,i)=>{if(t.n>0)out.push({ref:{kind:"realm",i},key:"realm:"+String(t.id!=null?t.id:[t.type,t.kind,t.by,t.tp,t.sid,t.aid,t.uid,t.label].join("|")),label:(t.label||t.type)+" · "+t.n});});
  D.players.forEach(p=>{const b=p.board;(b.placed||[]).forEach(x=>{if(x.bt>0)out.push({ref:{kind:"placed",pid:String(p.id),id:String(x.id),field:"bt"},key:"placed:"+p.id+":"+x.id+":bt",label:p.name+" · "+x.name+" Build · "+x.bt});
      if(x.dmg>0&&x.rep)out.push({ref:{kind:"placed",pid:String(p.id),id:String(x.id),field:"dmg"},key:"placed:"+p.id+":"+x.id+":dmg",label:p.name+" · "+x.name+" Repair · "+x.dmg});});
    (b.settlements||[]).forEach(x=>{if(x.bt>0)out.push({ref:{kind:"settlement",pid:String(p.id),id:String(x.id),field:"bt"},key:"settlement:"+p.id+":"+x.id,label:p.name+" · "+(x.name||x.tier)+" Build · "+x.bt});});
    Object.keys(b.itimer||{}).forEach(n=>{if(b.itimer[n]>0)out.push({ref:{kind:"infra",pid:String(p.id),name:n,field:"itimer"},key:"infra:"+p.id+":"+n+":itimer",label:p.name+" · "+n+" Build · "+b.itimer[n]});});
    Object.keys(b.idmg||{}).forEach(n=>{if(b.idmg[n]>0&&b.irep&&b.irep[n])out.push({ref:{kind:"infra",pid:String(p.id),name:n,field:"idmg"},key:"infra:"+p.id+":"+n+":idmg",label:p.name+" · "+n+" Repair · "+b.idmg[n]});});});return out;}
function cipherTimerResolve(ref){if(!ref)return null;if(ref.kind==="realm")return realmTimers()[+ref.i]||null;const p=pById(ref.pid);if(!p)return null;let x;
  if(ref.kind==="placed")x=(p.board.placed||[]).find(y=>String(y.id)===String(ref.id));
  else if(ref.kind==="settlement")x=(p.board.settlements||[]).find(y=>String(y.id)===String(ref.id));
  else if(ref.kind==="infra")return {get n(){return +(p.board[ref.field]||{})[ref.name]||0;},set n(v){p.board[ref.field]=p.board[ref.field]||{};p.board[ref.field][ref.name]=v;}};
  if(!x)return null;return {get n(){return +x[ref.field]||0;},set n(v){x[ref.field]=v;}};}
// the Empire Phase effect stack: the Empire Phase, and the Turn 1 check-in at the end of Setup (ci: no automatic Faith/Doubt rows)
function empWin(){return tPhase()==="empire"||setupOn();}
function empireHoldingHTML(p,ci){if(!p||!empWin())return "";const pt=PT(p),used=pt.holdingActs||{},out=[],quiet=new Set(),allArmies=D.players.flatMap(q=>(q.board.armies||[]).map(a=>({p:q,a,k:armyHex(q,a)}))).filter(x=>x.k),ownArmies=allArmies.filter(x=>sameP(x.p,p)),territory=terrOwners();
  const moves=srcMatch(p.board,"start_empire_move").map(x=>({src:x.n,key:"move:"+x.n,province:false})).concat(srcMatch(p.board,"beacon_start_move").filter(x=>!x.m[1]||curSeason()===x.m[1]).map(x=>({src:x.n,key:"beacon:"+x.n,province:true})));
  Object.keys(EDICTS).forEach(n=>{const c=edictBuyable(p.board,n);if(c)out.push('<div class="tb-row"><span style="flex:1">'+esc(rnName(n))+'</span><button data-do="edictBuy" data-who="'+p.id+'" data-n="'+esc(n)+'">pay '+c.toLocaleString()+' gold ▸</button></div>');});
  moves.forEach(m=>{if(+used[m.key]===tTurn())return;const avail=ownArmies.filter(x=>!armyHeld(x.p,x.a)&&(!m.province||(territory[x.k]&&territory[x.k].has(String(p.id)))));
    out.push('<div class="tb-row"><span style="flex:1">'+esc(m.src)+(m.province?' · Army in your Reach':' · Move action')+'</span>'+ (avail.length?avail.map(x=>'<button data-do="holdMove" data-who="'+p.id+'" data-key="'+esc(m.key)+'" data-pid="'+x.p.id+'" data-aid="'+esc(x.a.id)+'">'+esc(x.p.name)+' · '+esc(armyName(x.a))+' ▸</button>').join(""):'<span class="note">No eligible unblocked Army on the map.</span>')+'</div>');});
  anyMatch(p.board,"start_reinforce").forEach(m=>{const key="reinf:"+m.n,N=+m.m[1]||0;if(+used[key]===tTurn())return;
    const av=(p.board.armies||[]).filter(a=>(+a.count||0)<armyCapOf(a));
    out.push('<div class="tb-row"><span style="flex:1">'+esc(m.n)+' · an Army Reinforces '+N+' Retinues</span>'+(av.length?av.map(a=>'<button data-do="startReinforce" data-who="'+p.id+'" data-key="'+esc(key)+'" data-n="'+N+'" data-aid="'+esc(a.id)+'">'+esc(armyName(a))+' ▸</button>').join(""):'<span class="note">No Army below its cap.</span>')+'</div>');});
  const cb=srcMatch(p.board,"cipher_block_army"),ct=srcMatch(p.board,"cipher_timer_plus"),c1=srcMatch(p.board,"cipher_choose_one").length>0,
    cUsed=c1&&(+used.cipherArmy===tTurn()||+used.cipherTimer===tTurn());   // "choose one": either row, not both
  if(cb.length&&+used.cipherArmy!==tTurn()&&!cUsed){
    const last=pt.cipherArmy||{},opts=allArmies.filter(x=>!(last.turn===tTurn()-1&&last.id===String(x.p.id)+":"+String(x.a.id)));
    out.push('<div class="tb-row"><span style="flex:1">Cipher Chamber · give an Army Blocked</span>'+ (opts.length?'<select id="cipherArmyPick">'+opts.map(x=>'<option value="'+x.p.id+':'+esc(x.a.id)+'">'+esc(x.p.name)+' · '+esc(armyName(x.a))+'</option>').join("")+'</select><button data-do="cipherArmy" data-who="'+p.id+'">apply</button>':'<span class="note">No different Army from last turn.</span>')+'</div>');}
  if(ct.length&&+used.cipherTimer!==tTurn()&&!cUsed){
    const last=pt.cipherTimer||{},timers=activeCipherTimers().filter(x=>!(last.turn===tTurn()-1&&last.id===x.key));
    out.push('<div class="tb-row"><span style="flex:1">Cipher Chamber · increase an active Timer by '+(+ct[0].m[1]||2)+'</span>'+ (timers.length?'<select id="cipherTimerPick">'+timers.map(x=>'<option value="'+esc(JSON.stringify(x.ref))+'">'+esc(x.label)+'</option>').join("")+'</select><button data-do="cipherTimer" data-who="'+p.id+'" data-n="'+(+ct[0].m[1]||2)+'">increase</button>':'<span class="note">No different active Timer from last turn.</span>')+'</div>');}
  const cd=pt.courierDeferred;if(cd&&cd.due<=tTurn()&&!cd.done)out.push('<div class="tb-row"><span style="flex:1">Courier Network · perform deferred '+esc(cd.act)+(cd.target?' → '+esc(pById(cd.target)?.name||'target'):'')+'</span><button data-do="courierDeferred" data-who="'+p.id+'">perform ▸</button></div>');
  const bs=srcMatch(p.board,"start_empire_spread");if(bs.length&&+used.exaltedSpread!==tTurn())out.push('<div class="tb-row"><span style="flex:1">Exalted Basilica · Endorsed Spread Truth</span><button data-do="basilicaSpread" data-who="'+p.id+'">perform ▸</button></div>');
  const st=(p.board.placed||[]).filter(x=>x.name==="Studium Generale"&&pActive(x)&&!x.fac),chosen=pt.studiumEffects||{};
  st.filter(x=>!chosen[String(x.id)]).forEach(x=>{const avail=T_DOMS.filter(d=>((p.board.domains||{})[d]||0)<SOV&&!Object.keys(chosen).some(k=>chosen[k]===d));
    out.push('<div class="tb-row"><span style="flex:1">Studium Generale · choose one free Sovereign Domain effect</span>'+ (avail.length?'<select id="studiumDomain-'+esc(x.id)+'">'+avail.map(d=>'<option value="'+d+'">'+d+' · '+esc(String((DBOARD[d]||{}).Sovereign||"").split(":").slice(1).join(":").trim())+'</option>').join("")+'</select><button data-do="studiumChoose" data-who="'+p.id+'" data-id="'+esc(x.id)+'">gain effect</button>':'<span class="note">No unselected Sovereign Domain effects available.</span>')+'</div>');});
  {const ts=tributeShieldOf(p);if(ts&&+used.shieldGift!==tTurn()){const others=D.players.filter(q=>!sameP(q,p));
    out.push('<div class="tb-row"><span style="flex:1">'+esc(ts.n)+' · give a player '+(+ts.m[1]).toLocaleString()+' gold (no '+esc(ts.m[2])+' actions on you this turn unless they pay '+(+ts.m[3]).toLocaleString()+')</span><select id="shieldPick">'+others.map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select><button data-do="shieldGift" data-who="'+p.id+'">give</button></div>');}}
  {const de=srcMatch(p.board,"doubt_for_extort").find(x=>x.n===p.board.faction&&inSeasonOK(x.m[0]));if(de&&+used.doubtExtort!==tTurn())
    out.push('<div class="tb-row"><span style="flex:1">'+esc(de.n)+' · gain Doubt +'+de.m[1]+' to Extort '+(+de.m[2]).toLocaleString()+' from each other player</span><button data-do="doubtExtort" data-who="'+p.id+'">take it</button></div>');}
  {const bc=srcMatch(p.board,"bandit_choose")[0];if(bc){const cur=String(p.board.campTarget??""),others=D.players.filter(q=>!sameP(q,p));if(cur!=="")quiet.add(out.length);
    out.push('<div class="tb-row"><span style="flex:1">'+esc(bc.n)+' · Bandit Camps in your Reach'+(bc.m[1]?" & your allies'":'')+' target</span><select data-do="campTarget" data-who="'+p.id+'"><option value=""'+(cur===""?' selected':'')+'>'+(aiOn(p)?'AI choice':'no choice')+'</option>'+others.map(q=>'<option value="'+q.id+'"'+(cur===String(q.id)?' selected':'')+'>'+esc(q.name)+'</option>').join("")+'</select></div>');}}
  {const pc=seasonPacifyOffer(p);if(pc){const L=pacifyCamps(),M=mapState();out.push('<div class="tb-row"><span style="flex:1">'+esc(pc.n)+' · remove one Bandit Camp, then Faith +'+pc.m[2]+'</span>'+(L.length?'<select id="pacifyPick">'+L.map(k=>'<option value="'+esc(k)+'">'+esc(k+' · '+(+M.camps[k].n||0)+' Retinues')+'</option>').join("")+'</select><button data-do="pacify" data-who="'+p.id+'">remove</button>':'<span class="note">no Bandit Camps</span>')+'</div>');}}
  {const sc=seasonCampOffer(p);if(sc)out.push('<div class="tb-row"><span style="flex:1">'+esc(sc.n)+' · place a Bandit Camp in your Outlaw Country</span><button data-do="seasonCamp" data-who="'+p.id+'">place</button></div>');}
  if(eurekaOn(p)&&+used.eureka!==tTurn()){const T=buildTimersOf(p).filter(x=>x.sett),n=eurekaCut();
    out.push('<div class="tb-row"><span style="flex:1">Eureka (Public Order) · reduce a Build Timer in your Settlement by '+n+'</span>'+(T.length?'<select id="eurekaPick">'+T.map(x=>'<option value="'+esc(JSON.stringify(x.ref))+'">'+esc(x.label+" · "+x.n)+'</option>').join("")+'</select><button data-do="eureka" data-who="'+p.id+'" data-n="'+n+'">reduce</button>':'<span class="note">No active Build Timer in your Settlements.</span>')+'</div>');}
  {const n=poExpLeft(p);if(n){const T=expediteBest(p);
    out.push('<div class="tb-row"><span style="flex:1">Public Order · Expedite'+(n>1?' ×'+n:'')+'</span>'+(T.length?'<select id="poExpPick">'+T.map(x=>'<option value="'+esc(JSON.stringify(x.ref))+'">'+esc(x.label+" · "+x.n)+'</option>').join("")+'</select><button data-do="poExpedite" data-who="'+p.id+'">Build Timer −1</button>':'<span class="note">No active Build Timer.</span>')+'</div>');}}
  const skips=empSkips(p);   // quiet: rows with a control that ask nothing now (skipped, no legal option, already set)
  standingPhaseActions(p).forEach(z=>{let control;if(skips[z.key]){quiet.add(out.length);out.push('<div class="tb-row"><span style="flex:1" class="note">'+esc(z.label||(z.source+" · "+z.fin+" "+z.action))+' · skipped</span><button data-do="empskip" data-env="'+esc(z.id)+'" data-who="'+p.id+'">undo</button></div>');return;}
    if(z.action==="Move"){const pick="stMovePick-"+String(p.id).replace(/[^A-Za-z0-9_-]/g,"")+"-"+z.key.replace(/[^A-Za-z0-9_-]/g,"-"),arms=ownArmies.filter(x=>!armyHeld(x.p,x.a));
      control=(arms.length?'<select id="'+pick+'">'+arms.map(x=>'<option value="'+esc(x.a.id)+'">'+esc(x.p.name)+' · '+esc(armyName(x.a))+'</option>').join("")+'</select><button data-do="standingMove" data-who="'+p.id+'" data-key="'+esc(z.key)+'" data-pick="'+pick+'">choose Army ▸</button><button data-do="empskip" data-env="'+esc(z.id)+'" data-who="'+p.id+'">Skip</button>':'<span class="note">No eligible unblocked Army on the map.</span>');
    }else{control=pfForm(z.env,null,"empire");if(envNoLegal(z.env))quiet.add(out.length);}
    out.push('<div class="tb-row"><span style="flex:1">'+esc(z.label||(z.source+' · '+z.fin+" "+z.action+" (Domain Standing)"))+'</span>'+control+'</div>');});
  // your move only while a row can be acted on (Dec 31 2026: "No active Build Timer" alone kept the card, and the pane, asking)
  const acts=out.some((h,i)=>!quiet.has(i)&&/<(button|select)\b/.test(h)),automatic=ci?[]:epRows(p.board).filter(x=>x.auto&&x.n>0);if(automatic.length)out.push('<details class="tb-row"><summary class="note">Automatic Empire Phase Faith/Doubt effects ('+automatic.length+')</summary>'+automatic.map(x=>'<div class="note">'+esc(x.k)+': '+esc(x.side)+" +"+x.n+(x.desc?' · '+esc(x.desc):'')+'</div>').join("")+'</details>');
  const ds=dbActive(p.board);if(ds.length)out.push('<details class="tb-row"><summary class="note">Active Domain Standing effects ('+ds.length+')</summary>'+ds.map(x=>'<div class="note">'+esc(x.free?'Studium Generale · '+x.name:x.name+' ('+x.tier+' '+x.dom+')')+': '+esc(x.text)+'</div>').join("")+'</details>');
  return out.length?dockCard("Start of the phase — "+esc(p.name),out.join(""),acts&&!ci?"now":""):"";}
function whisperGateHTML(R){
  if(R.waiting==="whisper-declare"){const E=R.whisperEnvoy;if(!E)return "";const p=E.owner;if(!canAct(p))return dockCard("Whispering Undercroft",'<div class="note">Waiting for '+esc(p.name)+' to declare '+esc(E.dom)+' action and target.</div>');
    return dockCard("Whispering Undercroft — declaration required",'<div class="note">'+esc(R.whisperBy&&R.whisperBy.name||"A player")+' selected '+esc(p.name)+"'s "+esc(E.dom)+" Envoy. Declare the specific action, target, and sub-action now. If it passes or is endorsed, this choice will be locked in."+'</div>'+pfForm(E,null,"whisper"),"now");}
  return "";}
function fallHTML(p){const L=canAct(p)?fallOffers(p).filter(o=>o.gold||!o.convNot):[];if(!L.length)return "";const b=(o,how,t)=>'<button data-do="fallTake" data-who="'+p.id+'" data-pid="'+esc(o.q.id)+'" data-how="'+how+'">'+t+'</button>';
  return dockCard(esc(L[0].x.n)+" — "+esc(p.name),L.map(o=>'<div class="tb-row"><span style="flex:1">'+esc(o.q.name)+"'s Public Order fell to "+esc(o.x.m[1])+'</span>'+(o.gold?b(o,"extort","Extort "+o.gold.toLocaleString()+", they gain Faith +"+o.x.m[3]):'<span class="note">Nothing to Extort</span>')+
    (o.convNot?'<span class="note">Convert: '+esc(o.convNot)+'</span>':b(o,"convert","Convert"))+b(o,"none","Neither")+'</div>').join(""),"now");}
DO.fallTake=el=>{const p=pOf(el);if(!p||!canAct(p))return;const r=fallTake(p,el.dataset.pid,el.dataset.how);if(!r)return;noteAdd(p,r.msg);save();render();};
function forgeRetryHTML(R,p){if(!p||R.waiting!=="tally-retry"||!sameP(p,R.tallyWho))return "";if(!canAct(p))return dockCard("Tally Phase — retry",'<div class="note">Waiting for '+esc(p.name)+' to decide on a Forgery Workshop retry.</div>');
  const src=srcMatch(p.board,"forge_retry")[0].n;return dockCard("Tally Phase — "+esc(src)+" · "+esc(p.name),'<div class="note">A Cunning Envoy you sent Failed. Send another Cunning Envoy? It is voted on now.</div>'+
    R.retryFailed.map(E=>'<div class="tb-row"><span style="flex:1">'+esc(E.dom)+" Envoy · net "+E.net+' · Failed</span><button data-do="forgeRetry" data-who="'+p.id+'" data-env="'+esc(E.id)+'">send another Cunning Envoy</button></div>').join("")+
    '<div class="tb-row"><button data-do="retryPass" data-who="'+p.id+'">skip</button></div>',"now");}
function courierDeferHTML(R,p){if(!p||tPhase()!=="envoy"||!canAct(p)||!srcMatch(p.board,"courier_defer").length)return "";const pt=PT(p);if((pt.holdingActs||{}).courierDefer===tTurn()||(pt.courierDeferred&&!pt.courierDeferred.done))return "";
  const rows=R.envoys.filter(E=>sameP(E.owner,p)&&!E.council&&E.done&&E.out!=="Failed"&&E.out!=="Condemned").map(E=>{const pe=performEval(E);if(!pe||!(pe.out==="Passed"||pe.out==="Endorsed")||!pe.rec.action)return "";
    const target=pe.tgt?" → "+pe.tgt.name:"";return '<div class="tb-row"><span style="flex:1">'+esc(E.dom)+" · "+esc(pe.rec.action)+esc(target)+"</span><button data-do=\"courierDeferChoose\" data-who=\""+p.id+"\" data-env=\""+esc(E.id)+"\">defer to next Empire Phase</button></div>";}).filter(Boolean);
  return rows.length?dockCard("Courier Network — choose a Performed Envoy",rows.join("")):"";}
DO.holdMove=el=>{const p=pOf(el),q=pById(el.dataset.pid),a=q&&(q.board.armies||[]).find(x=>String(x.id)===String(el.dataset.aid)),key=el.dataset.key;
  if(!p||!q||!a||!canAct(p)||!empWin())return;const pt=PT(p),used=pt.holdingActs||{};if(+used[key]===tTurn())return;
  if(key.startsWith("beacon:")&&!(terrOwners()[armyHex(q,a)]||new Set()).has(String(p.id))){flash(key.slice(7)+" can only move an Army in your Reach");return;}
  if(armyHeld(q,a)){flash("That Army can't Move (besieged)");return;}pt.holdMove={turn:tTurn(),key,aid:String(a.id),armyPid:String(q.id),holderPid:String(p.id)};SEL={pid:String(q.id),aid:String(a.id)};INSP=armyHex(q,a);save();render();flash(p.name+": select a lit hex to perform the Move");};
DO.startReinforce=el=>{const p=pOf(el);if(!p||!canAct(p)||!empWin())return;if(startReinforce(p,el.dataset.key,el.dataset.aid,+el.dataset.n||0)){save();render();}};
DO.cipherArmy=el=>{const p=pOf(el),v=(document.getElementById("cipherArmyPick")||{}).value||"",[pid,aid]=v.split(":"),q=pById(pid),a=q&&(q.board.armies||[]).find(x=>String(x.id)===aid);if(!p||!a||!canAct(p)||!empWin())return;
  const pt=PT(p),last=pt.cipherArmy||{};if(last.turn===tTurn()-1&&last.id===v){flash("Choose a different Army than last turn");return;}whyAdd(a,"blocked","Cipher Chamber of "+p.name);a.blocked=true;a.blockedT=tTurn();pt.cipherArmy={turn:tTurn(),id:v};pt.holdingActs=pt.holdingActs||{};pt.holdingActs.cipherArmy=tTurn();noteAdd(p,"Cipher Chamber: "+armyName(a)+" gains Blocked");save();render();};
DO.cipherTimer=el=>{const p=pOf(el),raw=(document.getElementById("cipherTimerPick")||{}).value;if(!p||!canAct(p)||!empWin())return;let ref;try{ref=JSON.parse(raw);}catch(e){return;}const t=cipherTimerResolve(ref);if(!t||!(t.n>0))return;
  const key=activeCipherTimers().find(x=>JSON.stringify(x.ref)===JSON.stringify(ref))?.key||JSON.stringify(ref),pt=PT(p),last=pt.cipherTimer||{};if(last.turn===tTurn()-1&&last.id===key){flash("Choose a different Timer than last turn");return;}
  const n=Math.max(1,+el.dataset.n||2);t.n+=n;pt.cipherTimer={turn:tTurn(),id:key};pt.holdingActs=pt.holdingActs||{};pt.holdingActs.cipherTimer=tTurn();noteAdd(p,"Cipher Chamber: Timer +"+n);save();render();};
DO.edictBuy=el=>{const p=pOf(el);if(!p||!canAct(p)||!empWin())return;if(edictBuy(p,el.dataset.n)){save();render();}};
DO.shieldGift=el=>{const p=pOf(el),q=pById((document.getElementById("shieldPick")||{}).value),m=p&&tributeShieldOf(p);if(!p||!q||!m||sameP(p,q)||!canAct(p)||!empWin())return;
  const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs.shieldGift===tTurn())return;if((+p.board.treasury||0)<+m.m[1]){flash("Not enough gold");return;}
  tGold(p.board,-(+m.m[1]),m.n+" → "+q.name);tGold(q.board,+m.m[1],m.n+" from "+p.name);p.board.shieldGift={turn:tTurn(),pid:String(q.id)};pt.holdingActs.shieldGift=tTurn();
  noteAdd(p,m.n+": gave "+q.name+" "+(+m.m[1]).toLocaleString()+" gold");save();render();};
DO.doubtExtort=el=>{const p=pOf(el),m=p&&srcMatch(p.board,"doubt_for_extort").find(x=>x.n===p.board.faction&&inSeasonOK(x.m[0]));if(!p||!m||!canAct(p)||!empWin())return;
  const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs.doubtExtort===tTurn())return;gainDoubt(p.board,+m.m[1]);let tot=0;
  D.players.forEach(q=>{if(!sameP(q,p))tot+=extortGold({b:q.board},{b:p.board},+m.m[2],m.n);});pt.holdingActs.doubtExtort=tTurn();
  noteAdd(p,m.n+": Doubt +"+m.m[1]+", Extort "+tot.toLocaleString());save();render();};
DO.eureka=el=>{const p=pOf(el),raw=(document.getElementById("eurekaPick")||{}).value;if(!p||!canAct(p)||!empWin()||!eurekaOn(p))return;let ref;try{ref=JSON.parse(raw);}catch(e){return;}
  const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs.eureka===tTurn())return;const r=cutBuildTimer(ref,Math.max(1,+el.dataset.n||2));if(!r)return;
  pt.holdingActs.eureka=tTurn();noteAdd(p,"Eureka: "+r);save();render();};
DO.poExpedite=el=>{const p=pOf(el),raw=(document.getElementById("poExpPick")||{}).value;if(!p||!canAct(p)||!empWin())return;let ref;try{ref=JSON.parse(raw);}catch(e){return;}
  const r=poExpedite(p,ref);if(!r)return;noteAdd(p,"Expedite (Public Order): "+r);save();render();};
DO.cunningRecoup=el=>{const p=pOf(el),key=el.dataset.key;if(!p)return;const c=tCurW(p),r=(c.cunningRecoups||[]).find(x=>x.key===key);if(!r||r.claimed||r.turn!==tTurn()||!canAct(p))return;
  if(!srcMatch(p.board,"recoup_on_cunning").some(x=>x.n===r.src))return;tGold(p.board,+r.amount,"Thieves' Guild Recoup · "+r.act);r.claimed=true;noteAdd(p,"Thieves' Guild: Recoup "+(+r.amount).toLocaleString()+" gold after "+r.act);save();render();};
DO.basilicaSpread=el=>{const p=pOf(el);if(!p||!canAct(p)||!empWin()||!srcMatch(p.board,"start_empire_spread").length)return;
  const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs.exaltedSpread===tTurn())return;
  const E={id:"BASILICA:"+p.id+":"+tTurn(),owner:p,dom:"Piety",council:false,votes:[],net:3,out:"Endorsed",done:true},res=resolveEnvoy(E,{rec:{action:"Spread Truth",target:""}},"Endorsed"),c=tCurW(p);c.applied=c.applied||{};
  c.applied[E.id]={out:"Endorsed",dom:"Piety · Exalted Basilica",act:"Spread Truth",fx:res.fx,flags:res.flags};pt.holdingActs.exaltedSpread=tTurn();save();render();};
DO.studiumChoose=el=>{const p=pOf(el),id=String(el.dataset.id),d=(document.getElementById("studiumDomain-"+id)||{}).value,st=p&&(p.board.placed||[]).find(x=>String(x.id)===id&&x.name==="Studium Generale"&&pActive(x)&&!x.fac);
  if(!p||!st||!T_DOMS.includes(d)||((p.board.domains||{})[d]||0)>=SOV||Object.keys(PT(p).studiumEffects||{}).some(k=>PT(p).studiumEffects[k]===d)||!canAct(p)||!empWin()||((PT(p).studiumEffects||{})[id]))return;
  const fx=(DBOARD[d]||{}).Sovereign;if(!fx)return;const pt=PT(p);pt.studiumEffects=pt.studiumEffects||{};pt.studiumEffects[id]=d;
  if(STANDING_ACT_RE.test(String(fx))){pt.standingPending=pt.standingPending||{};pt.standingPending[standingKey({free:true,id})]={due:tTurn()};}
  noteAdd(p,"Studium Generale: gained "+String(fx).split(":")[0]+" (free Sovereign "+d+" effect)");save();render();};
DO.pacify=el=>{const p=pOf(el),k=(document.getElementById("pacifyPick")||{}).value;if(!p||!canAct(p)||!empWin()||!k)return;if(seasonPacify(p,k))noteAdd(p,"Inquisitorial Palace: Bandit Camp @ "+k+" removed");save();render();};
DO.seasonCamp=el=>{const p=pOf(el);if(!p||!canAct(p)||!empWin())return;const k=seasonCampPlace(p);if(k)noteAdd(p,"Outlaw Rookery: Bandit Camp placed @ "+k);save();render();};
DO.campTarget=el=>{const p=pOf(el);if(!p||!canAct(p))return;p.board.campTarget=el.value||"";save();render();};
DO.standingMove=el=>{const p=pOf(el),key=el.dataset.key,z=p&&standingPhaseActions(p).find(x=>x.key===key),raw=(document.getElementById(el.dataset.pick)||{}).value,a=p&&(p.board.armies||[]).find(x=>String(x.id)===String(raw));
  if(!p||!z||z.action!=="Move"||!a||!canAct(p)||!empWin()||armyHeld(p,a))return;
  const pt=PT(p);if(pt.holdMove&&pt.holdMove.turn===tTurn()){flash("Finish the pending Move action first");return;}
  pt.holdMove={turn:tTurn(),key:z.key,aid:String(a.id),armyPid:String(p.id),holderPid:String(p.id)};SEL={pid:String(p.id),aid:String(a.id)};INSP=armyHex(p,a);save();render();flash(p.name+": select a lit hex to perform the Domain Standing Move");};
// Empire Phase actions a player passes on this turn (Dec 31 2026: one they couldn't pay for held Your move open with no way past it)
function empSkips(p){const x=PT(p).empSkip;return x&&x.turn===tTurn()?x.k||{}:{};}
DO.empskip=el=>{const p=pOf(el),z=p&&standingPhaseActions(p).find(x=>x.id===el.dataset.env);if(!z||!canAct(p))return;const pt=PT(p);if(!pt.empSkip||pt.empSkip.turn!==tTurn())pt.empSkip={turn:tTurn(),k:{}};
  if(pt.empSkip.k[z.key])delete pt.empSkip.k[z.key];else pt.empSkip.k[z.key]=1;delete PF[z.id];save();render();};
// the players at the table with an Empire Phase action still to use: one they could perform and didn't skip
function empOwed(){if(!gameStarted())return [];return seated().filter(p=>{if(aiOn(p))return false;const k=empSkips(p);return standingPhaseActions(p).some(z=>!k[z.key]&&z.action!=="Move"&&!envNoLegal(z.env));});}
DO.standingPerform=el=>{const p=pOf(el),z=p&&standingPhaseActions(p).find(x=>x.id===el.dataset.env);if(!p||!z||!canAct(p)||!empWin())return;
  const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs[z.key]===tTurn())return;const d=PF[z.id]||{},a=d.action||"",sp=pfSpec(a),tg=String(d.target||""),T=pfTargets(z.env,a).find(x=>x.v===tg);
  const subs=pfSubs(p,a,tg),pls=sp.place?sp.place(p,d.sub):null;if((z.action?a!==z.action:!pfActs(z.env).includes(a))||!T||!T.legal||(subs&&!subs.some(x=>x.v===d.sub&&!x.dis))||(pls&&pls.length&&!pls.some(x=>x.v===d.place&&!x.dis))){flash("Choose a legal "+(z.action||z.env.standingAction||z.env.dom)+" action before resolving this "+(z.tag||"Standing")+" effect");return;}
  const rec={action:a,target:tg,sub:d.sub||"",place:d.place||""},res=checkinAct(()=>resolveEnvoy(z.env,{rec},z.fin)),c=tCurW(p);c.applied=c.applied||{};
  c.applied[z.id]={out:z.fin,dom:z.source+" ("+(z.tag||"Domain Standing")+")",act:a,fx:res.fx,flags:res.flags};pt.holdingActs[z.key]=tTurn();delete (pt.standingPending||{})[z.key];noteAdd(p,z.source+": "+z.fin+" "+a+(T.label&&T.label!=="—"?" → "+T.label:""));delete PF[z.id];save();render();};
DO.whisperDeclare=el=>{   // Battle, Lay Siege and March: the Army is chosen when it is performed
  const p=pOf(el),R=tSim(),E=R.whisperEnvoy;if(!p||!E||!sameP(p,E.owner)||R.waiting!=="whisper-declare"||!canAct(p))return;const d=PF[E.id]||{},a=d.action||"",sp=pfSpec(a),tg=String(d.target||""),T=pfTargets(E,a).find(x=>x.v===tg);
  const subs=mvIs(a)?null:pfSubs(p,a,tg),pls=sp.place?sp.place(p,d.sub):null;if(!a||!T||!T.legal||(subs&&!subs.some(x=>x.v===d.sub&&!x.dis))||(pls&&pls.length&&!pls.some(x=>x.v===d.place&&!x.dis))){flash("Choose a legal action, target, and sub-action before declaring");return;}
  const c=tCurW(p);c.perform=c.perform||{};c.perform[E.id]={action:a,target:tg,sub:d.sub||"",place:d.place||"",whisperLock:{by:R.whisperBy&&String(R.whisperBy.id)||"",turn:tTurn()},ts:tnow()};
  const h=R.whisperBy;if(h){const u=PT(h).whisperUse;if(u&&u.turn===tTurn())u.done=true;}delete PT(p).whisperDeclare;delete PF[E.id];save();render();};
DO.forgeRetry=el=>{const p=pOf(el),R=tSim(),E=R.envoys.find(x=>x.id===el.dataset.env&&p&&sameP(x.owner,p));if(!p||!E||!canAct(p)||R.waiting!=="tally-retry"||!sameP(p,R.tallyWho)||E.dom!=="Cunning"||!E.done||E.out!=="Failed"||!srcMatch(p.board,"forge_retry").length||(PT(p).forgeRetry&&PT(p).forgeRetry.turn===tTurn()))return;
  const failedRec=(tCur(p).perform||{})[E.id]||{},old=failedRec.target?String(failedRec.target):R.envoys.filter(x=>sameP(x.owner,p)&&x.dom==="Cunning"&&x.id!==E.id).map(x=>{const z=(tCur(p).perform||{})[x.id];return z&&z.target?String(z.target):"";}).filter(Boolean).pop()||"";
  PT(p).forgeRetry={turn:tTurn(),from:E.id,excludeTarget:old,src:srcMatch(p.board,"forge_retry")[0].n};tCurW(p).retryDec={send:true,ts:tnow()};save();render();};
DO.retryPass=el=>{const p=pOf(el),R=tSim();if(!p||R.waiting!=="tally-retry"||!sameP(p,R.tallyWho)||!canAct(p))return;tCurW(p).retryDec={send:false,ts:tnow()};rlCommit();};
DO.courierDeferChoose=el=>{const p=pOf(el),R=tSim(),E=R.envoys.find(x=>x.id===el.dataset.env&&p&&sameP(x.owner,p)),pe=E&&performEval(E);if(!p||!E||!pe||!pe.rec.action||!canAct(p)||tPhase()!=="envoy"||!srcMatch(p.board,"courier_defer").length)return;
  if(!(pe.out==="Passed"||pe.out==="Endorsed"))return;const pt=PT(p);pt.courierDeferred={due:tTurn()+1,act:pe.rec.action,dom:E.dom,target:pe.rec.target||"",sub:pe.rec.sub||"",place:pe.rec.place||"",src:srcMatch(p.board,"courier_defer")[0].n,from:E.id,done:false};
  const oe=onceEffects(p).find(x=>/Performed next turn|select a Personal Action you performed this turn/i.test(x.c));if(oe)onceUse(p,oe.key,oe.game,true);else{const f=srcMatch(p.board,"envoy_next_fewer")[0];if(f)pt.envNext={turn:tTurn()+1,n:-(+f.m[1]),src:f.n};}
  pt.holdingActs=pt.holdingActs||{};pt.holdingActs.courierDefer=tTurn();save();render();};
DO.courierDeferred=el=>{const p=pOf(el);if(!p||!canAct(p)||!empWin())return;const pt=PT(p),cd=pt.courierDeferred;if(!cd||cd.done||cd.due>tTurn())return;
  const E={id:"COURIER:"+p.id+":"+tTurn(),owner:p,dom:cd.dom,council:false,votes:[],net:1,out:"Passed",done:true},rec={action:cd.act,target:cd.target,sub:cd.sub,place:cd.place},res=resolveEnvoy(E,{rec},"Passed"),c=tCurW(p);c.applied=c.applied||{};
  c.applied[E.id]={out:"Passed",dom:cd.dom+" · Courier Network",act:cd.act,fx:res.fx,flags:res.flags};cd.done=true;save();render();};

// ---- drawers: open state per device; bodies render only while open ----
var RL_OPEN=new Set(["rlLog"]),RL_SHUT=new Set(),RL_MAP=false;
try{const v=localStorage.getItem(lkey("renown_rl_open"));if(v)RL_OPEN=new Set(JSON.parse(v));const w=localStorage.getItem(lkey("renown_rl_shut"));if(w)RL_SHUT=new Set(JSON.parse(w));
  RL_MAP=localStorage.getItem(lkey("renown_rl_map"))==="1";}catch(e){}
function rlOpen(id,def){return def?!RL_SHUT.has(id):RL_OPEN.has(id);}
function rlToggle(d){if(d.open){RL_OPEN.add(d.id);RL_SHUT.delete(d.id);}else{RL_OPEN.delete(d.id);RL_SHUT.add(d.id);}
  try{localStorage.setItem(lkey("renown_rl_open"),JSON.stringify([...RL_OPEN]));localStorage.setItem(lkey("renown_rl_shut"),JSON.stringify([...RL_SHUT]));}catch(e){}
  if(D.view==="table")setTimeout(renderTable,0);}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.dataset&&d.dataset.keep!=null&&d.id){if(rlOpen(d.id,d.dataset.keep==="1")!==d.open)rlToggle(d);}},true);

function renderTable(){
  const host=document.getElementById("viewTable");if(!host)return;
  setupAutoMap();const R=tSim();T_SIG=tSig(R);
  {const mf=mfOn();if(!host.querySelector(".rl")||host._mf!==mf){mfChromeHome();host._mf=mf;host.innerHTML=mf?mfTemplate():mfClassicTemplate();if(mf)requestAnimationFrame(()=>mfPlace(host));}}   // 15b_mapfirst.js
  {const rl=host.querySelector(".rl");rl.classList.toggle("wide",TB_WIDE);rl.classList.toggle("rl-mapon",RL_MAP);phMapSync();}
  const $=id=>host.querySelector("#"+id),M=mapState(),hasMap=!!(M.grid||Object.keys(M.cells).length);
  patch($("rlTable"),realmTableHTML(R));
  try{renderHUD();renderInbox();}catch(e){console.warn("hud",e);}   // the HUD and Inbox follow every Table change (actions, AI, the ticker)
  renderRealmMap($("rlMap"),M,hasMap);
  patch($("rlSeason"),hasMap?seasonPlateHTML():"");seasonHerald($("rlHerald"),$("rlMap"));seasonDock($("rlFelt"));
  const w1=patch($("rlBar"),hasMap?mapBarHTML():""),w2=patch($("rlCard"),inspHTML());
  patch($("rlPhase"),phaseCardHTML(R)+reachRaceHTML()+timerChipsHTML());
  patch($("rlDock"),dockHTML(R));try{ctRender(R);}catch(e){console.warn("court",e);}   // 15e_round_table.js
  {let mv=$("rlMove");if(!mv){mv=document.createElement("div");mv.id="rlMove";$("rlTable").before(mv);}patch(mv,awayHTML()+yourMoveHTML(R,$("rlDock")));awaySeen();}
  diploAutoOpen();
  const w3=patch($("viewRealm"),drawersHTML(R));
  if(rlOpen("rlEdicts",false))try{renderRenown();}catch(e){console.warn("edicts",e);}
  if(mods().diplomacy&&$("viewDash")&&((typeof mfOn==="function"&&mfOn())?!mfSt("mfDiplo").min:rlOpen("rlDiplo",true)))try{renderDash();}catch(e){console.warn("diplomacy",e);}
  if(w1||w2||w3){wireMap(host);wireInsp(host);if(w3){wireBanditAuto(host);wireDashExtras($("viewRealm"));}}
  mfAfter(host);markPhaseStep();try{feelTick(R);}catch(e){console.warn("feel",e);}   // 19_feel.js
  tCountdown(R);}

// ---- Season on the map: a plate (this Season + next, from SEASONS), the map frame in the Season's colour, and a herald when it turns ----
function seasonPlateHTML(){const cs=curSeason(),nx=nextSeason(),L=seaLook(cs),N=seaLook(nx);
  return '<div class="sea-plate" style="--sea:'+L.c+'"><div class="sea-now"><span class="sea-g">'+L.g+'</span><span>'+seaLine(cs)+'</span></div>'+
    '<div class="sea-nx" style="--sea:'+N.c+'"><span class="sea-g">'+N.g+'</span><span>Next turn: '+seaLine(nx)+'</span></div></div>';}
// keep the plate off the hexes: in the margin beside the fitted map when it is wide enough, else in a strip the map gives up at the bottom
function seasonDock(felt){const map=felt&&felt.querySelector("#rlMap"),pl=felt&&felt.querySelector("#rlSeason");if(!map||!pl)return;
  if(!felt._seaRO&&typeof ResizeObserver!=="undefined"){felt._seaRO=new ResizeObserver(()=>seasonDock(felt));felt._seaRO.observe(felt);}
  felt.classList.remove("sea-side","sea-strip");map.style.bottom="";pl.style.width="";
  if(!pl.firstChild||getComputedStyle(pl).position==="static")return;
  const sv=map.querySelector("svg.rmap"),vb=sv&&sv.viewBox&&sv.viewBox.baseVal,r=map.getBoundingClientRect();
  if(MAPZ.fit&&vb&&vb.width&&r.height){const side=(r.width-Math.min(r.width,r.height*vb.width/vb.height))/2;
    if(side>=200){felt.classList.add("sea-side");pl.style.width=Math.min(320,Math.floor(side)-20)+"px";return;}}
  felt.classList.add("sea-strip");map.style.bottom=(pl.offsetHeight+6)+"px";}
let SEA_SEEN=null;
function seasonHerald(el,map){const cs=curSeason(),L=seaLook(cs);if(map)map.style.setProperty("--sea",L.c);
  if(map)SEAS_ORDER.forEach(c=>map.classList.toggle("sea-"+c,c===cs));
  if(!el||SEA_SEEN===cs)return;const first=SEA_SEEN===null;SEA_SEEN=cs;if(first)return;
  const e=SEAS[cs]||{};el.innerHTML='<div style="--sea:'+L.c+'"><span class="sea-g">'+L.g+'</span><b>'+esc(cs)+'</b>'+(e.name?'<i>'+esc(e.name)+'</i>':'')+'</div>';
  el.classList.remove("show");void el.offsetWidth;el.classList.add("show");}
// ---- map region: the terrain layer is rebuilt only when the map itself changes; pieces and overlays every render ----
// Before a game starts the map shows a board (Dec 24 2026, designer): one of the saved AI games at a tense moment (DATA.showcase, made by
// Simulator/make_showcase.js), another each visit; with none, a new map. It's only a picture: the page's own game stays empty.
let OPEN_SC;
function openingScene(){if(OPEN_SC!==undefined)return OPEN_SC;OPEN_SC=null;const L=(DATA.showcase||[]).slice(),keep=D,ks=S;
  const plain=()=>{const n=4,z=BOARD_SIZE[n]||[20,20];D={players:[newPlayer(1)],active:0,renown:1,map:{seed:"",cols:z[0],rows:z[1],markers:[],cells:{},outlaw:{},camps:{},wards:{}}};S=D.players[0].board;
    return generateMap(MP.Default?"Default":Object.keys(MP)[0],Math.floor(Math.random()*100000),n,z[0],z[1])?{cap:"",D}:null;};
  try{OPEN_SC=L.length?L[Math.floor(Math.random()*L.length)]:MG?plain():null;}catch(e){OPEN_SC=null;}finally{D=keep;S=ks;MAPVIEW=null;}
  return OPEN_SC;}
function openingLayers(){const x=openingScene();if(!x)return null;const keep=D,ks=S;
  try{D=x.D;S=D.players[0].board;return mapLayers(mapState());}catch(e){console.warn("opening board",e);OPEN_SC=null;return null;}finally{D=keep;S=ks;MAPVIEW=null;}}
function renderRealmMap(box,M,hasMap){
  box.classList.toggle("zm",!MAPZ.fit);
  document.body.classList.toggle("ng-on",!hasMap&&newGameOn());
  if(!hasMap&&!D.started){const L=openingLayers(),ng=newGameOn();
    if(L){const k="open|"+L.key+"|"+L.W+(ng?"|ng":"");if(box._key!==k){box._key=k;box._h=null;
        box.innerHTML='<svg class="rmap rmap-open" viewBox="0 0 '+L.W.toFixed(0)+' '+L.H.toFixed(0)+'" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block"><defs>'+L.defs+'</defs><g>'+L.base+'</g><g>'+L.over+'</g></svg>'+
          (OPEN_SC.cap?'<div class="rmap-cap">'+esc(OPEN_SC.cap)+'</div>':'')+(ng?'<div class="ng-over"></div>':'');}
      if(ng)patch(box.querySelector(".ng-over"),newGameHTML());return;}}
  if(!hasMap){box._key=null;patch(box,newGameOn()?newGameHTML():'<div class="note" style="padding:12px">'+(D.started&&setupOn()?canHost()?'No map yet: draw one in Setup, step 1.':'No map yet: the Host draws one in Setup.':D.started?'No map yet: open Log &amp; tools, then Map setup, and press generate.':'The map comes in Setup, after Start game.')+(!D.started&&!escOn()&&!(mfOn()&&localGame())?guideBtnHTML():'')+'</div>');return;}
  const L=mapLayers(M);let sv=box.querySelector("svg.rmap");
  if(!sv||box._key!==L.key){box.innerHTML='<svg class="rmap" viewBox="0 0 '+L.W.toFixed(0)+' '+L.H.toFixed(0)+'" style="display:block"><defs>'+L.defs+'</defs><g class="mp-base">'+L.base+'</g><g class="mp-ov"></g></svg>';
    box._key=L.key;box._h=null;sv=box.querySelector("svg.rmap");}
  if(MAPZ.fit){sv.setAttribute("width","100%");sv.setAttribute("height","100%");sv.setAttribute("preserveAspectRatio",document.getElementById("viewTable")._mf?(mfDocked()?"xMaxYMid meet":"xMinYMid meet"):"xMidYMid meet");}   // map-first: against the Your move column, or the right edge with it minimised; with it moved, the left edge
  else{sv.setAttribute("width",(L.W*L.z).toFixed(0));sv.setAttribute("height",(L.H*L.z).toFixed(0));sv.removeAttribute("preserveAspectRatio");}
  mapPut();
  const ov=sv.querySelector(".mp-ov");if(ov._h!==L.over){ov.innerHTML=L.over;ov._h=L.over;if(REACH_LIT!=null)reachLitDraw();}}
DO.cell=el=>mapCellClick(el.dataset.cell);

// ---- player table: one row per seat. Click a row: view that Empire (read-only unless it's yours). Hover: a mini card ----
function domCells(b){const dv=b.domains||{};
  return DOMAINS.map(d=>{const v=+dv[d]||0,st=domBand(v),i=["Untested","Rising","Established","Sovereign"].indexOf(st);
    const A=dbActive(b).filter(x=>x.dom===d),F=standingFxOf(dv).filter(x=>x.d===d);   // empire-side + battle (STANDING_EFFECTS)
    const L=[d+" "+v+" · "+st].concat(["Rising","Established","Sovereign"].flatMap(t=>A.filter(x=>x.tier===t).map(x=>"  "+t+": "+x.text)
      .concat(F.filter(x=>x.t===t).map(x=>"  "+t+" · Battle: "+x.text))));
    return '<td class="num rt-d st'+i+'" data-tipl="'+esc(L.join("\n"))+'">'+v+'</td>';}).join('');}
// Players row (designer, Dec 14 2026): your relations with this player, as Diplomacy-table chips; and a year's gold in / out
function relTags(me,p){if(!me||!p||sameP(me,p))return [];const d=diplo(),a=String(me.id),b=String(p.id),x=effPair(a,b),st=dStatus(x),c=[];
  const chip=(k,lab,tip)=>c.push({k,lab,tip});
  if(st==="W")chip("war",x.sacredWar?"Sacred War":"War","At War with you");else if(st==="TR")chip("tru","Truce "+x.truce,"Truce Timer "+x.truce);
  if(x.trade)chip("tra","Trade","Trade Agreement");
  if(String(d.suzerain[b])===a)chip("vas","Vassal","Your Vassal");else if(String(d.suzerain[a])===b)chip("vas","Suzerain","Your Suzerain");
  else if(sameAlliance(a,b))chip("all","Ally",allianceLabel(d.member[topSuz(a)])||"same Alliance");
  return c;}
function relChips(me,p,peace){const c=relTags(me,p);if(!c.length&&peace&&me&&p&&!sameP(me,p))c.push({k:"pea",lab:"Peace",tip:"At Peace with you"});
  return c.length?' <span class="rel-cs">'+c.map(o=>'<span class="rel-c '+o.k+'" title="'+esc(o.tip)+'">'+esc(o.lab)+'</span>').join("")+'</span>':"";}
// where you stand with a piece's owner (Dec 31 2026, designer): beside the name on the map's click cards, and as tags on the map itself
function relCard(p){return relChips(mySeat(),p,true);}
const REL_FILL={war:"#a3231a",tru:"#7d5a10",tra:"#1d6271",all:"#2c6b2f",vas:"#5a2a80"},REL_RANK=["war","tru","vas","all","tra"];
function relTagW(L,fs){return L.reduce((a,o)=>a+o.lab.length*fs*.6+fs*.85,0);}
function relTagSVG(L,x,y,fs){return L.map(o=>{const w=o.lab.length*fs*.6+fs*.6,h=fs*1.3,s='<g><rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" rx="'+(fs*.25).toFixed(2)+'" fill="'+REL_FILL[o.k]+'" stroke="#fff" stroke-opacity=".75" stroke-width="'+(fs*.07).toFixed(2)+'"/>'+
    '<text x="'+(x+w/2).toFixed(2)+'" y="'+(y+h*.76).toFixed(2)+'" text-anchor="middle" font-family="ui-sans-serif,Segoe UI,sans-serif" font-size="'+fs.toFixed(2)+'" font-weight="700" fill="#fff">'+esc(o.lab)+'</text></g>';x+=w+fs*.25;return s;}).join("");}
// on a Force, or a Settlement drawn without its name plate: the weightiest tag, on the piece's top edge
function relMark(p,cx,cy,R){const L=relTags(mySeat(),p).sort((a,b)=>REL_RANK.indexOf(a.k)-REL_RANK.indexOf(b.k)).slice(0,1);if(!L.length)return "";const fs=R*.33;
  return '<g class="relm" pointer-events="none">'+relTagSVG(L,cx-(relTagW(L,fs)-fs*.25)/2,cy-R*.98,fs)+'</g>';}
function yearFlow(b){let i=0,o=0;const now=goldBreak(b);(SEAS_ORDER.length&&seasonEcon()?SEAS_ORDER:[curSeason()]).forEach(s=>{const g=goldBreak(b,s);g.inc.forEach(x=>i+=x[1]);g.cost.forEach(x=>o+=x[1]);});
  return {i,o,ni:now.inc.reduce((a,x)=>a+x[1],0),no:now.cost.reduce((a,x)=>a+x[1],0),sea:now.sea};}
function realmTableHTML(R){const sm=seatMap(),n=tSeats(),me=meP(),hp=hostP(),sp=R.ord[0]||null,cw=R.cur?R.cur.who:null,ph=tPhase(),E=R.curEnvoy,EE=ERAS[currentEra()]||{};
  const bst=Math.max(0,...D.players.map(edictTotal)),sg=v=>(v>0?"+":v<0?"−":"")+Math.abs(v).toLocaleString(),sl=seatsLocked();
  let rows='';
  for(let i=0;i<n;i++){const p=sm[i];
    if(!p){rows+='<tr class="rt-empty"><td class="num">'+(i+1)+'</td><td colspan="16"><span class="note">empty seat</span> '+(sl||!me?'':'<button data-do="sit" data-i="'+i+'" class="tb-mini">sit here</button>')+'</td></tr>';continue;}
    const h=hudData(p),pool=R.pool[p.id]??inflPool(p),left=pool-(R.spent[p.id]||0),dv=p.board.domains||{};
    // Domain values allowed: start + 1 per Renown gained; the Rest Phase's Domain Point is spent before End turn raises Renown
    const dsum=DOMAINS.reduce((a,d)=>a+(+dv[d]||0),0),dmax=startDomTotal(p)+dpGained(p);
    const tp=hudTips(p,h),tl=k=>' data-tipl="'+esc(tp[k])+'"';
    let st='';
    if(ph==="envoy"&&TB().phaseTs){const dc=tCur(p).decl||{};
      if(R.waiting==="declare")st=dc.lock?'<span class="pos">declared ✓</span>':'<span class="note">declaring…</span>';
      else{const nn=dc.n||{};st=T_ALL.filter(d=>+nn[d]>0).map(d=>d.slice(0,3)+" ×"+nn[d]).join(" · ");}}
    if(ph==="council"&&TB().phaseTs&&!R.councilDom){const lv=R.log.find(l=>l.kind==="cvote"&&sameP(l.who,p));
      st=lv?(lv.dom?'voted <b>'+lv.dom+'</b>':'no vote'):sameP(p,cw)?'<b>voting…</b> <span class="tbcd"></span>':'';}
    if(E){if(sameP(E.owner,p))st='sending <b>'+esc(E.dom)+'</b>';
      else{const v=E.votes.find(q=>sameP(q.who,p));st=v?tVoteTxt(v):sameP(p,cw)?'<b>to act</b> <span class="tbcd"></span>':'<span class="note">…</span>';}}
    const cls=["rt-row"];if(sameP(p,cw))cls.push("act");if(sameP(p,me))cls.push("me");
    rows+='<tr class="'+cls.join(" ")+'" data-do="spectate" data-who="'+p.id+'"><td class="num">'+(i+1)+'</td>'+
      '<td class="rt-p" data-hov="'+p.id+'">'+tName(p)+
        (sameP(p,hp)?' <span class="tb-b h" title="Host — goes first">♔ Host</span>':'')+(sameP(p,me)?' <span class="tb-b">you</span>':'')+relChips(me,p)+statChips(p)+
        ((!sl&&sameP(p,me))||ADMIN?' <button data-do="stand" data-who="'+p.id+'" class="tb-mini">stand</button>':'')+
        (aiOn(p)||!lockOn()||ADMIN?' <select class="tb-b" title="who plays this seat ('+esc(p.board.culture||"no culture")+')" data-do="ailevel" data-who="'+p.id+'"'+((!lockOn()||ADMIN)?'':' disabled')+'>'+[["","Player"],["ai","AI"],["hard","Hard AI"],["trained","Trained AI"]].map(([v,l])=>'<option value="'+v+'"'+((aiOn(p)?(PT(p).aiLevel||"ai"):"")===v?' selected':'')+'>'+l+'</option>').join("")+'</select>'+(aiOn(p)&&PT(p).aiLevel?' <select class="tb-b" title="what this seat plays toward" data-do="aistyle" data-who="'+p.id+'"'+((!lockOn()||ADMIN)?'':' disabled')+'>'+(PT(p).aiStyle?[]:[["","Any"]]).concat([["domain","Domain"],["culture","Culture"]]).map(([v,l])=>'<option value="'+v+'"'+((PT(p).aiStyle||"")===v?' selected':'')+'>'+l+'</option>').join("")+'</select>':''):'')+'</td>'+
      '<td class="num"'+tl("gold")+'>'+fmtG(h.gold)+' <span class="'+(h.net<0?"neg":"pos")+'">'+sg(h.net)+'</span></td>'+
      (yf=>'<td class="num" data-tipl="'+esc(yf.sea+": in "+sg(yf.ni)+" · out "+sg(yf.no))+'"><span class="pos">'+sg(yf.i)+'</span></td>'+
        '<td class="num" data-tipl="'+esc(yf.sea+": out "+sg(yf.no))+'"><span class="'+(yf.o<0?"neg":"note")+'">'+sg(yf.o)+'</span></td>')(yearFlow(p.board))+
      '<td class="num"'+tl("infl")+'>'+left+'<span class="note">/'+pool+'</span></td>'+
      '<td class="num"'+tl("env")+'>'+personalEnvoys(p)+'</td>'+
      '<td class="num"'+tl("po")+'>'+(h.po>0?"+":"")+h.po+'</td>'+
      '<td class="num"'+tl("armies")+'>'+h.armies+(h.armyCap!=null?'<span class="note">/'+h.armyCap+'</span>':'')+'</td>'+
      '<td class="num"'+tl("setts")+'>'+h.setts+(h.settCap!=null?'<span class="note">/'+h.settCap+'</span>':'')+'</td>'+
      '<td class="num"'+tl("edicts")+(h.edicts===bst&&bst>0?' style="color:var(--income);font-weight:700"':'')+'>'+h.edicts+(h.edicts===bst&&bst>0?' ★':'')+'</td>'+
      domCells(p.board)+
      '<td class="rt-st">'+((n=>n&&n.turn===tTurn()?'<div class="note" title="'+esc(n.txt)+'">🤖 '+esc(n.txt)+'</div>':'')(aiOn(p)&&aiNoteShown(p)))+(dsum>dmax?'<span class="neg" title="Domain values '+dsum+' > '+dmax+' allowed">⚠ '+dsum+'/'+dmax+'</span> ':'')+st+'</td></tr>';}
  const unl=EE.unlocks&&EE.unlocks!=="—"?esc(EE.unlocks):'—',unseated=D.players.filter(p=>!Object.values(sm).includes(p));
  return '<div class="rt-wrap"><div class="rt-era note"><b>'+esc(currentEra())+'</b>'+(+RC.ERA_REWORK?'':' · Cities <b>'+(EE.cities??'?')+'</b>')+' · Unlocks: '+unl+
      (unseated.length?' · <span>Not seated: '+unseated.map(p=>esc(p.name)).join(", ")+'</span>':'')+'</div>'+
    '<div class="rt-scroll"><table class="dtable rtable"><thead><tr><th>#</th><th>Player</th><th>Gold</th><th title="gold in over a year (the four Seasons)">Yield / yr</th><th title="bills over a year (the four Seasons)">Spend / yr</th><th title="Influence left / this turn">Infl</th><th>Envoys</th><th title="Public Order">PO</th><th>Armies</th><th title="Settlements">Setts</th><th>Renown</th>'+
    DOMAINS.map(d=>'<th class="rt-dh" style="--dc:'+DOMC[d]+'" title="'+d+'">'+d.slice(0,3)+'</th>').join('')+'<th>Status</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';}
DO.sit=el=>{const p=meP();if(!p)return;const x=PT(p);x.seat=+el.dataset.i;x.seatTs=tnow();rlCommit();};
DO.stand=(el,e)=>{e.stopPropagation();const p=pOf(el)||meP(),x=PT(p);delete x.seat;delete x.seatTs;rlCommit();};
// spectate: open that player's Empire; read-only unless it's yours (or you act for everyone: hot-seat / the Duke)
let SPECTATE=null,SPEC_FROM=null;
function spectating(){return SPECTATE!=null&&D.view==="board"&&String((D.players[D.active]||{}).id)===String(SPECTATE);}
DO.spectate=(el,e)=>{if(e.target.closest("button,select,input,a"))return;const p=pOf(el);if(!p)return;
  const me=meP();SPEC_FROM=me?String(me.id):null;SPECTATE=(sameP(p,me)||HOTSEAT||ADMIN)?null:String(p.id);D.active=D.players.indexOf(p);D.view="board";reindex();render();renderList();window.scrollTo(0,0);};
DO.unspectate=()=>{SPECTATE=null;const me=pById(SPEC_FROM)||meP();if(me)D.active=D.players.indexOf(me);reindex();render();renderList();};
// hover mini card
document.addEventListener("mouseover",e=>{const tr=e.target.closest&&e.target.closest("#viewTable [data-hov]"),box=document.getElementById("rlHover");if(!box)return;
  if(!tr){if(!e.target.closest||!e.target.closest("#rlHover"))box.hidden=true;return;}
  const p=pById(tr.dataset.hov);if(!p){box.hidden=true;return;}
  if(box._p!==tr.dataset.hov){box.innerHTML=miniCardHTML(p);box._p=tr.dataset.hov;}
  const r=tr.closest("tr").getBoundingClientRect(),hr=document.getElementById("viewTable").querySelector(".rl").getBoundingClientRect();
  if(document.getElementById("viewTable")._mf){box.style.left=Math.max(8,Math.min(r.left+180,window.innerWidth-310))+"px";box.style.top=Math.min(r.bottom+4,window.innerHeight-260)+"px";box.hidden=false;return;}
  box.style.left=Math.max(8,Math.min(r.left-hr.left+180,hr.width-300))+"px";box.style.top=(r.bottom-hr.top+4)+"px";box.hidden=false;});
document.addEventListener("mouseleave",e=>{if(e.target&&e.target.id==="viewTable"){const b=document.getElementById("rlHover");if(b)b.hidden=true;}},true);
function miniCardHTML(p){const b=p.board,S_=b.settlements||[],cul=b.culture||"";
  const hold=sid=>(b.placed||[]).filter(q=>String(q.sid)===String(sid)&&!q.fac).map(q=>q.name+(q.bt>0?" ("+q.bt+")":q.dmg>0?" ✕"+(q.dmgBy?" ("+dmgSrc(q.dmgBy)+")":""):""));
  return '<div class="mc-h">'+heraldOf(p,20)+'<b>'+esc(p.name)+'</b> <span class="note">'+esc(b.faction||"")+(cul?' · '+esc(cul):'')+'</span></div>'+mcRelHTML(p)+
    S_.map(s=>{const L=hold(s.id);return '<div class="mc-s"><b>'+(s.capital?'★ ':'')+esc(s.name||s.tier)+'</b> <span class="note">'+esc(s.tier)+'</span>'+
      (L.length?'<div class="mc-l">'+L.map(esc).join(' · ')+'</div>':'')+'</div>';}).join("")+
    (Object.keys(b.infra||{}).length?'<div class="mc-s"><span class="note">Infrastructure</span> '+Object.keys(b.infra).map(esc).join(' · ')+'</div>':'')+
    (Object.keys(b.wonders||{}).length?'<div class="mc-s"><span class="note">Wonders</span> '+Object.keys(b.wonders).map(esc).join(' · ')+'</div>':'')+
    '<div class="mc-s">'+((b.armies||[]).length?(b.armies||[]).map(a=>esc((a.label||"Army "+a.id)+" · "+(a.retinue||"")+" ×"+(a.count||0))).join('<br>'):'<span class="note">no Armies</span>')+'</div>';}

// ---- phase card (Host controls fold in here for the Host; hidden for everyone else) ----
// Phase panel extras (designer, Dec 14 2026). Every player's Territories in Reach, most first, for the Renown scored when the game ends
// (EDICTS[*].end "reach", Lord of the Realm; Dec 30 2026, designer: was a tug of war over the sides' uncontested land)
function reachRaceHTML(){const nm=EDICT_NAMES.find(n=>EDICTS[n].end==="reach");if(!nm||!D.started||setupOn()||!mapState().grid)return "";
  if(TB().over!==tTurn()&&D.players.some(p=>edictDone(p.board,nm)))return "";
  const n=reachCounts(),L=D.players.map(p=>({p,n:n[String(p.id)]||0})).sort((a,b)=>b.n-a.n),top=L[0].n;if(!top)return "";
  return '<div class="imp-box"><div class="imp-h"><b>'+esc(rnName(nm))+'</b><span class="note">Territories in Reach · scored when the game ends</span></div>'+
    L.map(x=>'<div class="rr-r"><span class="rr-n">'+tName(x.p)+'</span><span class="rr-b"><i style="width:'+(x.n*100/top).toFixed(1)+'%;background:'+(x.p.color||"#888")+'"></i></span><b>'+x.n+'</b></div>').join("")+'</div>';}
// Realm Timers by kind, and Duress in progress; hover lists each one
function timerChipsHTML(){const T=realmTimers(),by={};T.forEach(t=>{(by[t.type]=by[t.type]||[]).push(t);});const ic=DATA.icons||{},L=edictTimerLen(EDICTS.Duress||{});
  const ch=Object.keys(by).map(k=>'<span class="tm-c" title="'+esc(by[k].map(t=>t.type+" "+t.n+(t.label?" · "+t.label:"")).join("\n"))+'">'+(ic[/siege|sack/i.test(k)?"siege_timer":"timer"]||'')+' '+by[k].length+' '+esc(k.replace(/ Timer$/,""))+'</span>');
  D.players.forEach(v=>Object.keys((v.board||{}).duress||{}).forEach(id=>{const q=pById(id);if(q)ch.push('<span class="tm-c" title="'+esc("Duress on "+v.name+" by "+q.name)+'">'+(ic.timer||'')+' Duress '+(+v.board.duress[id]||0)+'/'+L+' on '+esc(v.name)+'</span>');}));
  return ch.length?'<div class="tm-cs">'+ch.join("")+'</div>':"";}
function phaseCardHTML(R){
  const t=TB(),ph=tPhase(),me=meP(),hp=hostP(),cw=R.cur?R.cur.who:null,E=R.curEnvoy,hc=canHost(),su=!D.started||setupOn();   // su: no phase is running yet, so no phase name, no Begin
  let h='<div class="tot tb-phase rl-phase"><div class="note">Turn '+tTurn()+' · '+esc(curSeason())+' · '+esc(currentEra())+'</div><h2>'+(su?D.started?'Setup':'Before the game':T_PHL[ph])+'</h2>'+
    '<div class="tb-hostline'+(hp&&sameP(hp,me)?' me':'')+'">'+(hp?(sameP(hp,me)?'♔ You are the Host':'♔ Host: '+tName(hp)):'No Host seated')+'</div>';
  if(R.waiting==="seat")h+='<div class="note">Take a seat to begin.</div>';
  else if(su)h+=hc||!D.started?'':'<div class="note">Waiting for the Host to finish Setup.</div>';
  else if(R.waiting==="start")h+='<div class="note">Waiting for the Host to begin.</div>';
  else if(R.waiting==="diplomacy")h+='<div>Diplomacy — '+dsWho().filter(dsDone).length+'/'+dsWho().length+' done</div>';
  else if(R.waiting==="declare")h+='<div>Declare Envoys — '+(R.ord.length-R.declPending.length)+'/'+R.ord.length+' submitted</div>';
  else if(R.waiting==="tie")h+='<div>Council vote tied — <b>'+R.tieCands.join(" / ")+'</b><br><span class="note">'+(hostP()?"the Host's vote isn't one of them — Host breaks the tie":"no Host — break the tie")+'</span></div>';
  else if(ph==="council"&&!R.councilDom&&cw)h+='<div>Council vote: '+tName(cw)+' <span class="tbcd tb-timer"></span></div>';
  if(E){const net=E.council?Math.max(1,E.innate+E.sup-E.opp):E.innate+E.sup-E.opp,o=tOutcome(net);
    h+='<div class="tb-env">'+tName(E.owner)+' → <b>'+esc(E.dom)+'</b>'+(E.council?' <span class="tb-b">'+cTag()+'</span>':'')+(E.mission?' <span class="tb-b">Mission</span>':'')+(envActions(E)>1?' <span class="tb-b">×'+envActions(E)+' actions</span>':'')+
      '<div class="note">'+innateTxt(E)+' · <span class="pos">+'+E.sup+'</span> · <span class="neg">−'+E.opp+'</span></div>'+
      (envBadges(E)?'<div>'+envBadges(E)+'</div>':'')+
      '<div>net <b>'+net+'</b> → <b class="'+tOutCls(o)+'">'+o+'</b> <span class="note">(so far)</span></div>'+
      (cw?'<div class="note">'+tName(cw)+' to act</div><div class="tbcd tb-timer"></div>':'')+'</div>';}
  else if(R.done&&(ph==="council"||ph==="envoy")&&t.phaseTs)h+='<div class="pos">'+(R.spring?'Diplomacy done.':ph==="council"&&RFM?councilDomNow()+' actions ready.':'All Envoys resolved.')+'</div>';
  if(R.councilDom&&!RFM)h+='<div class="note">Council Domain: <b>'+R.councilDom+'</b>'+(R.tieBy?' — tie ('+R.tieBy.cands.join(" / ")+') broken by the Host’s vote ('+esc(R.tieBy.who.name)+')':'')+'</div>';
  if(ph==="council"&&councilOff())h+='<div>Spring — no Council Phase.</div>';
  if(ph==="rest")h+='<div class="note">Unused Envoys & Influence are discarded · Season +1 ('+(RC.YEAR_TRACK?'a new Year in '+esc(RC.AGE_YEAR_SEASON||'Spring'):'Season count +1')+') · spend a Domain Point · Host passes clockwise.</div>'+
    '<div class="sea-next" style="--sea:'+seaLook(nextSeason()).c+'"><span class="sea-g">'+seaLook(nextSeason()).g+'</span><span>Next turn: '+seaLine(nextSeason())+'</span></div>'+
    (dpOwed().length?'<div>Domain Points to spend: <b>'+dpOwed().map(p=>esc(p.name)+' '+p.board.dp).join(', ')+'</b></div>':'<div class="pos">Domain Points spent.</div>');
  if(hc){const nx=tNext(ph),vt=(ph==="council"&&!councilOff())||ph==="envoy";
    if(!su)h+='<div class="rl-hostbar">'+(vt?'<button data-do="begin">'+(t.phaseTs?'Restart Phase':'Begin')+'</button>':'')+
      (vt&&R.cur?'<button data-do="add30" title="Give the current voter 30 more seconds; if the timer is off, start a 30-second timer for this vote">Add 30s</button>':'')+
      (R.cur?'<button data-do="skip" title="current voter abstains">Skip current</button>':'')+
      '<button data-do="phase" data-ph="'+nx+'">'+esc(phShort(nx))+' ▸</button>'+
      (ph==="rest"?'<button data-do="endturn"'+(TB().over===tTurn()?'>':' class="on">')+endTurnLabel()+'</button>':'')+'</div>';
    h+='<details class="rl-hostset" id="rlHostSet" data-keep="0"'+(rlOpen("rlHostSet",false)?' open':'')+'><summary class="note">Host settings</summary>'+
      (su?'':'<div class="tb-row"><span class="note" style="flex:1">Phase</span>'+T_PH.filter(p2=>!(p2==="council"&&councilOff())).map(p2=>'<button data-do="phase" data-ph="'+p2+'"'+(p2===ph?' class="on"':'')+'>'+phShort(p2)+'</button>').join("")+'</div>')+
      '<div class="tb-row"><span style="flex:1">Host</span><select data-do="host">'+seated().map(p=>'<option value="'+p.id+'"'+(sameP(p,hostP())?' selected':'')+'>'+esc(p.name)+'</option>').join("")+'</select></div>'+
      '<div class="tb-row"><span style="flex:1">Seats</span><input data-do="seats" type="number" min="'+seatFloor()+'" max="12" value="'+tSeats()+'" style="width:60px"></div>'+
      '<div class="tb-row"><span style="flex:1">Vote timer (s, 0 = off)</span><input data-do="timer" type="number" min="0" max="300" value="'+tTimer()+'" style="width:60px"></div>'+
      '<div class="tb-row"><label><input type="checkbox" data-do="boardend"'+(boardEndOn()?" checked":"")+'> End turn also runs every board\'s end turn (timers, net gold if auto-apply is on, Public Order, Endurance)</label></div>'+
      '<div class="tb-row"><label><input type="checkbox" data-do="autores"'+(autoRes()?" checked":"")+'> Auto-resolve actions (costs, Faith / Doubt, effects)</label></div>'+
      '<div class="tb-row"><button data-do="autoseat"'+(seatsLocked()?' disabled':'')+'>Auto-seat unseated players</button></div></details>';}
  {const sk=ph==="council"?({"Diplomacy Phase":"diplomacy","Muster Phase":"muster","Cunning Phase":"cunning","Piety Phase":"piety"})[T_PHL.council]:null;   // each Season's own phase rules
   const pr=(DATA.phaseRules||{})[(ph==="envoy"&&springDiplo())?"diplomacy":(sk&&(DATA.phaseRules||{})[sk]?sk:ph)];if(pr&&!su)h+='<details class="tb-rules"><summary class="note">Rules — '+esc(T_PHL[ph])+'</summary><div class="note" style="text-align:left;margin-top:4px">'+mdLite(pr)+'</div></details>';}
  h+='<div class="rl-you note">You: '+(me?tName(me):'—')+(lockOn()?'':' · <label><input type="checkbox" data-do="hotseat"'+(HOTSEAT?" checked":"")+'> hot-seat (act for anyone)</label>')+'</div>';
  return h+'</div>';}
DO.begin=()=>{if(TB().phaseTs)tRestartPhase();else tSetPhase(tPhase());};
DO.add30=()=>tAdd30();
// the current voter may take 20 more seconds once per vote
DO.voteMore=el=>{const R=tSim(),p=pById(el.dataset.who);if(!R.cur||!p||!sameP(R.cur.who,p)||!canAct(p))return;const t=TB(),key=R.cur.key;t.moreUsed=t.moreUsed||{};if(t.moreUsed[key])return;
  t.moreUsed[key]=1;t.extraTime=t.extraTime||{};t.extraTime[key]=(+t.extraTime[key]||0)+20000;save();renderTable();};
DO.phase=el=>{if(el.dataset.ph===tPhase()&&TB().phaseTs){tRestartPhase();return;}
  if(el.dataset.ph!==tPhase())clashTick(true);   // an undone choice shows up as still to perform
  const owe=perfOwed(tSim());if(owe.length&&!confirm("Still to Perform: "+owe.map(p=>p.name).join(", ")+". Leave the "+T_PHL[tPhase()]+" anyway?"))return;tSetPhase(el.dataset.ph);};
DO.skip=()=>{const R=tSim();if(R.cur){TB().skip[R.cur.key]=Math.max(tnow(),R.cur.start);rlCommit();}};
DO.endturn=()=>{const t=TB();if(t.over===tTurn()){if(!confirm("The game is over. Play another turn anyway?"))return;t.playOn=1;delete t.over;}tEndTurn();};
DO.autoseat=()=>tAutoSeat();
DO.host=el=>{TB().host=el.value;TB().hostSet=true;rlCommit();};
DO.seats=el=>{const want=+el.value,n=setSeats(want);if(want<n)flash("Seats can't go below "+n+" (players in the game)");rlCommit();};
DO.timer=el=>{TB().timer=Math.max(0,Math.min(300,+el.value||0));rlCommit();};
DO.boardend=el=>{TB().boardEnd=el.checked;rlCommit();};
DO.autores=el=>{TB().auto=el.checked;rlCommit();};
DO.hotseat=el=>{HOTSEAT=el.checked;try{localStorage.setItem(gkey("renown_hotseat"),HOTSEAT?"1":"0");}catch(e){}renderTable();};

// ---- action dock: what this phase lets you do, in the order you do it ----
// Empire Summary (Empire Phase dock, before the Works Phase): what this Empire Phase did for you — builds finished, what is still
// building (and what lands next Empire Phase), Treasury and Public Order moves, and this turn's Bandit Mechanics
function empireSummaryHTML(p){if(!p)return "";const t=TB(),H=(t.hist||{})[tTurn()-1]||null,row=H&&(H.rows||[]).find(r=>String(r.pid)===String(p.id)),b=p.board,out=[];
  const all=(row&&row.done||[]).filter(Boolean).map(String),isB=x=>/^(built|repaired|finished|upgraded|expanded) |Muster|mustered|Reinforce/i.test(x),done=all.filter(isB),oth=all.filter(x=>!isB(x));
  out.push('<div class="es-sec"><div class="es-h">Completed</div>'+(done.length?'<div class="es-chips">'+done.map(x=>'<span class="es-chip ok">✓ '+esc(x.replace(/^built /,""))+'</span>').join("")+'</div>':'<div class="note">Nothing finished this Empire Phase.</div>')+'</div>');
  if(oth.length)out.push('<div class="es-sec"><div class="es-h">Effects</div>'+oth.map(x=>'<div class="es-row note">'+esc(x)+'</div>').join("")+'</div>');
  const T=buildTimersOf(p);
  out.push('<div class="es-sec"><div class="es-h">Under construction</div>'+(T.length?T.map(x=>'<div class="es-row"><span style="flex:1">'+esc(x.label)+'</span><span class="es-pips" title="Build Timer '+x.n+'">'+"●".repeat(Math.min(x.n,8))+'</span><b class="'+(x.n<=1?'pos':'')+'">'+(x.n<=1?'next Empire Phase':x.n+' turns')+'</b></div>').join(""):'<div class="note">No active Build Timers.</div>')+'</div>');
  {const rp=(b.placed||[]).filter(x=>x.dmg>0);if(rp.length)out.push('<div class="es-sec"><div class="es-h">Damaged</div>'+rp.map(x=>'<div class="es-row"><span style="flex:1">'+esc(x.name)+'</span><b class="neg">'+(x.rep?'Repair · '+x.dmg:'awaiting Repair')+'</b></div>').join("")+'</div>');}
  if(row){const g=(+row.g1||0)-(+row.g0||0),po=(+row.p1||0)-(+row.p0||0),sg=v=>(v>0?"+":"")+v.toLocaleString();
    out.push('<div class="es-sec es-num"><div><span class="note">Treasury</span> '+(+row.g0||0).toLocaleString()+' → <b>'+(+row.g1||0).toLocaleString()+'</b> <span class="'+(g>=0?'pos':'neg')+'">'+sg(g)+'</span></div>'+
      '<div><span class="note">Public Order</span> '+(+row.p0||0)+' → <b>'+(+row.p1||0)+'</b> <span class="'+(po>=0?'pos':'neg')+'">'+sg(po)+'</span></div></div>');}
  {const tag="T"+tTurn()+" ",L=(BST().log||[]).filter(x=>String(x).startsWith(tag)).map(x=>String(x).slice(tag.length).replace(/^\w+ · /,""));
    if(L.length){const mine=x=>x.includes(p.name);
      out.push('<details class="es-sec"'+(L.some(mine)?' open':'')+'><summary class="es-h">Bandit Mechanics <span class="note">'+L.length+' event'+(L.length>1?'s':'')+(L.some(mine)?' · '+L.filter(mine).length+' about you':'')+'</span></summary>'+
        L.map(x=>'<div class="es-row'+(mine(x)?' es-me':'')+'">'+esc(x)+'</div>').join("")+'</details>');}}
  if(H&&(H.realm||[]).length)out.push('<details class="es-sec"><summary class="es-h">Realm <span class="note">'+H.realm.length+'</span></summary>'+H.realm.map(x=>'<div class="es-row">'+esc(x)+'</div>').join("")+'</details>');
  return dockCard("Empire Summary — "+esc(p.name),out.join(""),"esum");}
function dockCard(title,body,cls){return body?'<div class="tot dock'+(cls?' '+cls:'')+'"><div class="dk-h">'+title+'</div>'+body+'</div>':"";}
function dockHTML(R){
  const t=TB(),ph=tPhase(),me=meP(),E=R.curEnvoy,cw=R.cur?R.cur.who:null,qp=HOTSEAT?(cw||me):me,vt=(ph==="council"||ph==="envoy")&&t.phaseTs;
  if(!me)return dockCard("Spectating",'<div class="note">Claim a player to act.</div>');
  let h="";
  if(!D.started&&!tBegun()&&!escOn()&&localGame())h+=dockCard("Before the game",'<div class="tb-row"><button data-do="handstart" class="on">Start game ▸</button>'+guideBtnHTML()+'</div>',"now");
  // Put once-per controls at the top of the action dock, before the current response/action prompts.
  h+=whisperGateHTML(R);
  h+=onceHTML(qp,ph);
  h+=allyRightsHTML(qp)+diploStepHTML(qp);
  h+=siegeWonHTML(qp)+sallyHTML(qp)+icptHTML(qp)+negDockHTML(qp,ph);
  h+=turnDeltaHTML(qp,ph);   // what changed this turn (gold with reasons, Public Order)
  // Negotiate: offers, Siege and Ally forms, Agreements (18_negotiate.js)
  const CTS=ctOn()&&!!ctStep(R);if(CTS)h+=ctDock(R);   // the Court's own moves are made on the round table (15e_round_table.js)
  if(!CTS)h+=intrigueHTML(R)+tallyHTML(R);
  h+=courierDeferHTML(R,qp);
  if(!CTS)h+=forgeRetryHTML(R,qp);
  h+=fallHTML(qp);
  h+=mvGrantHTML(qp);   // one more Prowess action (65_force_act.js)
  {const RCP=(tCur(qp).cunningRecoups||[]).filter(x=>x.turn===tTurn()&&!x.claimed);if(RCP.length)h+=dockCard("Thieves' Guild — Recoup",RCP.map(x=>'<div class="tb-row"><span style="flex:1">'+esc(x.src)+': after '+esc(pById(x.from)?.name||"another player")+"'s "+esc(x.act)+' Cunning action</span><button data-do="cunningRecoup" data-who="'+qp.id+'" data-key="'+esc(x.key)+'">recoup '+(+x.amount).toLocaleString()+'</button></div>').join(""));}
  // 1. Council vote
  if(ph==="council"&&t.phaseTs&&!R.councilDom&&R.waiting!=="tie"){const who=(cw&&canAct(cw)&&R.cur.key.startsWith("CV:"))?cw:me;
    if(!R.resolved.has("CV:"+who.id)&&tOrder().some(p=>sameP(p,who))){const cv=tCur(who).council;
      h+=dockCard("Council vote — "+esc(who.name)+(sameP(who,cw)?' <b>(your turn)</b>':' <span class="note">(queued, applies on your turn)</span>'),
        '<div class="tb-row">'+T_DOMS.map(d=>'<button data-do="cvote" data-dom="'+d+'" data-who="'+who.id+'"'+(cv&&cv.dom===d?' class="on"':'')+'>'+d+'</button>').join("")+
        (cv?'<button data-do="cvote" data-dom="" data-who="'+who.id+'">clear</button>':'')+'</div>',"now");}}
  if(R.waiting==="tie"&&canHost())h+=dockCard("Break the tie (Host)",'<div class="tb-row">'+R.tieCands.map(d=>'<button data-do="tie" data-dom="'+d+'">'+d+'</button>').join("")+'</div>',"now");
  // 2. Envoy declaration
  if(!CTS&&ph==="envoy"&&t.phaseTs&&R.waiting==="declare"){
    const targets=HOTSEAT?R.declPending:(R.declPending.some(p=>sameP(p,me))?[me]:[]);
    targets.slice(0,1).forEach(p=>{const dc=tCur(p).decl||{},nn=dc.n||{},tot=T_ALL.reduce((a,d)=>a+(+nn[d]||0),0),mx=personalEnvoys(p);
      h+=dockCard("Declare Envoys — "+esc(p.name)+' <span class="note">'+tot+'/'+mx+'</span>',(isSpring()||RC.PHASE_REFORM?T_DOMS:T_ALL).map(d=>'<div class="tb-row" style="flex-wrap:wrap"><span style="min-width:80px" title="'+esc(declActs(p,d,true))+'">'+d+'</span>'+
        '<button data-do="decl" data-dom="'+d+'" data-dv="-1" data-who="'+p.id+'">−</button><b style="min-width:16px;text-align:center">'+(+nn[d]||0)+'</b>'+
        '<button data-do="decl" data-dom="'+d+'" data-dv="1" data-who="'+p.id+'"'+(tot>=mx||(envoyBlocked(p,d)&&!ADMIN)?' disabled':'')+'>+</button>'+
        '<span class="note" style="flex-basis:100%;margin-left:80px">'+esc(declActs(p,d))+' <span class="note">· Authority '+innateInf(p,d,false)+'</span></span>'+(envoyBlocked(p,d)?'<span class="note neg">'+esc(envoyBlocked(p,d))+'</span>':d==="Piety"&&pietyBlocked(p)?'<span class="note neg" title="'+esc(pietyBlocked(p))+'">'+kwify("Wavering Devotion")+': '+esc(WAVER_ACT)+' only</span>':'')+'</div>'+declInviteHTML(p,d,+nn[d]||0,dc.inv||{})).join("")+
        '<div class="tb-row"><button data-do="declock" data-who="'+p.id+'" class="on">Submit</button><span class="note">Hidden until everyone submits.</span></div>',"now");});
    if(!HOTSEAT&&(tCur(me).decl||{}).lock)h+=dockCard("Declare Envoys",'<div class="tb-row"><span class="pos">Submitted.</span><button data-do="declunlock" data-who="'+me.id+'">edit</button></div>');}
  // 3. vote on the current Envoy
  if(!CTS&&E&&cw&&canAct(cw)){const room=Math.max(0,(R.pool[cw.id]||0)-(R.spent[cw.id]||0)),capv=Math.min(voteCap(cw,E.dom,E.council),room);
    const cur=+(document.getElementById("tbAmt")||{}).value||1,amt=Math.max(1,Math.min(cur,capv||1)),blk=opposeBlock(cw,E);
    h+=dockCard(esc(cw.name)+" — respond to "+esc(E.owner.name)+"'s "+esc(E.dom)+' Envoy <span class="tbcd"></span>',
      '<div class="tb-row"><button data-do="vote" data-a="A" data-who="'+cw.id+'">Abstain</button>'+
      (R.cur&&isFinite(R.cur.deadline)&&!((TB().moreUsed||{})[R.cur.key])?'<button data-do="voteMore" data-who="'+cw.id+'" title="once per vote: 20 more seconds to decide">+20s</button>':'')+
      (capv>0?'<select id="tbAmt">'+Array.from({length:capv},(_,i)=>'<option'+(i+1===amt?' selected':'')+'>'+(i+1)+'</option>').join("")+'</select>'+
        '<button data-do="vote" data-a="S" data-who="'+cw.id+'" class="pos">Support</button>'+(blk?'<span class="note">'+esc(blk)+'</span>':'<button data-do="vote" data-a="O" data-who="'+cw.id+'" class="neg">Oppose</button>'):'<span class="note">no Influence available</span>')+'</div>'+
      (envBadges(E,R,cw)?'<div>'+envBadges(E,R,cw)+'</div>':'')+
      '<div class="note">Cap '+voteCap(cw,E.dom,E.council)+' ('+(E.dom==="Diplomacy"?currentEra():tStand(cw,E.dom))+') · '+room+' Influence left</div>',"now");}
  // 4. Perform: your Passed / Endorsed Envoys still waiting for their action
  if(vt)(q=>withSlots(R.envoys).sort((a,b)=>(q.indexOf(a.id)+999)%999-(q.indexOf(b.id)+999)%999))(resolveQueue(R).map(x=>x.id)).filter(E2=>(E2.out==="Passed"||E2.out==="Endorsed")&&resolveOpen(R,E2)&&canAct(E2.owner)&&(HOTSEAT||sameP(E2.owner,me))).forEach(E2=>{
    const rec=((tCur(E2.owner).perform)||{})[E2.id]||{},ap=(tCur(E2.owner).applied||{})[E2.id];
    if(ap&&!rec.edit&&E2.dom!=="Diplomacy")return;          // performed: shown in the Envoy queue and the Turn log (Diplomacy stays for "declined")
    const bf=E2.council?null:resolveBefore(R,E2);   // a flag, not a lock; a contested Monument / Wonder waits (checked on the chosen option, contestWait)
    h+=dockCard(E2.council&&councilDomNow()?cTag()+" action — "+esc(E2.owner.name)+slotLabel(E2):"Perform — "+esc(E2.owner.name)+" · "+esc(E2.dom)+(E2.council?" ("+cTag()+")":"")+slotLabel(E2)+' <b class="'+tOutCls(E2.out)+'">'+E2.out+'</b>',
      (bf?'<div class="note neg">⚑ '+esc(bf.name)+' resolves first</div>':'')+tPerformHtml(E2),"now");});
  // 5. Diplomatic Mission (RULES › Rule: Diplomatic Mission)
  if(ph==="envoy"&&t.phaseTs)R.envoys.filter(E2=>E2.dom==="Diplomacy"&&E2.done&&missionWhy(E2)&&canAct(E2.owner)&&(HOTSEAT||sameP(E2.owner,me))).forEach(E2=>{
    const ms=(tCur(E2.owner).mission||{})[E2.id],open=T_DOMS.filter(d=>!domStarted(R,d));
    h+=dockCard("Diplomatic Mission — "+esc(E2.owner.name)+' <span class="note">('+esc(missionWhy(E2))+')</span>','<div class="tb-row">'+
      (ms?'<span>Mission: <b>'+esc(ms)+'</b></span>'+(domStarted(R,ms)?'':'<button data-do="mission" data-dom="" data-src="'+esc(E2.id)+'" data-who="'+E2.owner.id+'">cancel</button>'):
        open.length?open.map(d=>'<button data-do="mission" data-dom="'+d+'" data-src="'+esc(E2.id)+'" data-who="'+E2.owner.id+'">'+d+'</button>').join(""):'<span class="note">every Domain has started voting</span>')+'</div>');});
  // 6. Envoys: the phase's queue, resolved and upcoming, with your pre-votes inline
  if(vt&&!(CTS&&ctOpen(R))&&!(ph==="council"&&councilDomNow()==="Diplomacy")&&tOrder().some(p=>sameP(p,qp)))h+=envoyQueueHTML(R,qp,ph);   // Spring's Diplomacy Phase: no Works actions
  // 6b. Actions: who did what to whom (this turn once Envoys perform; the turn before during the Empire and Council Phases)
  if(ph!=="envoy"||allActs(tTurn()).length)h+=realmActsHTML(qp);
  // 7. Influence & Envoys (Council and Envoy Phases)
  if((ph==="council"&&!RFM)||(ph==="envoy"&&!springDiplo()))h+=inflPaneHTML(qp,ph==="council");   // Works actions and the Diplomacy Phase use no Influence
  if(ph==="envoy"&&ADMIN)h+=inflCardHTML(qp);   // manual Influence / Envoy adjusts and modifiers: the Duke only
  // 8. Empire Phase: checklist, every Extort this player collects / pays / triggers
  if(ph==="empire"){h+=empireSummaryHTML(qp);h+=empireHoldingHTML(qp);h+=dockCard("Empire Phase",empireChecklistHTML());h+=extortCardHTML(qp);}
  // 9. Battles and Sieges to resolve: any phase (a Battle resolves when its action or Timer does); one with your Force in it is your move
  {const B=battle(),Q=(B.id&&!bq().some(o=>o.id===B.qid)?[{kind:"battle",A:B.A,B:B.B}]:[]).concat(bq()),sg=realmTimers().filter(x=>x.kind==="siege"&&(Q.length||[x.tp,x.by].concat(siegeForces(x).map(f=>f.pid)).some(i=>String(i)===String(qp.id)))),mine=Q.some(o=>[o.A,o.B].some(x=>x&&x.kind!=="bandit"&&String(x.pid)===String(qp.id)));
   if(Q.length||sg.length)h+=dockCard("Battles & Sieges",(Q.length?Q.map(o=>'<div class="tb-row">'+stIcon(o.kind==="sally"?"besieged":o.kind==="siege"?"sieging":"battle",14)+' <span style="flex:1">'+esc(bqSideName(o.A))+' <span class="note">vs</span> '+esc(bqSideName(o.B))+'</span>'+
        (k=>k?mlogGo(k):'')(sideHex(o.B)||sideHex(o.A))+(mods().battle?'<button data-do="battleopen" data-q="'+(o.id||"")+'">open ▸</button>':'')+'</div>').join(""):'')+
      sg.map(x=>'<div class="tb-row">'+stIcon("sieging",14)+' <span style="flex:1">'+esc(x.label||"Siege")+'</span><span class="note">'+(siegeForces(x).length>1?siegeForces(x).length+' Forces · ':'')+'Siege Timer '+x.n+(sallyDue(x)?' · Sally Forth due':'')+'</span></div>').join("")+
      (mods().battle||!Q.length?'':'<div class="note">Battle module is off (⋯ ▸ modules).</div>'),mine&&mods().battle?"now":"");}
  // 10. Rest Phase: Domain Points
  if(ph==="rest"){h+=gameOverHTML();{const N=TB().edictNews;if(N&&N.turn===tTurn()&&N.list.length)
      h+=dockCard("Renown earned",N.list.map(n=>'<div class="tb-row"><b>'+esc(n.p)+'</b><span style="flex:1">'+esc(rnName(n.name)+(n.lab?" ("+n.lab+")":""))+'</span>'+'</div>').join(""),"news");}
    const L=(HOTSEAT||ADMIN?D.players:[me]).filter(p=>p&&(p.board.dp||0)>0);
    L.forEach(p=>{h+=dockCard("Domain Point — "+esc(p.name),'<div class="tb-row" style="flex-wrap:wrap">'+dpButtons(p,D.players.indexOf(p))+'</div>',"now");});}
  // 11. Loans
  h+=loansHTML(qp);
  return (h||dockCard("Nothing to do",'<div class="note">Waiting on other players.</div>'))+lastCourtHTML();}
// the Envoy queue: every Envoy of this phase in resolution order; resolved ones show their result (expand for the votes),
// the current one is highlighted, upcoming ones carry your pre-vote (applied when its turn comes, hidden until then)
function envoyQueueHTML(R,qp,ph){const plan=R.plan.length?R.plan:tPlan(ph,R.ord,R.councilDom),pool=R.pool[qp.id]??inflPool(qp),room=Math.max(0,pool-(R.spent[qp.id]||0));
  if(!plan.length)return dockCard("Envoys",'<div class="note">'+(R.waiting==="declare"?"Envoys appear once everyone has declared.":R.waiting==="tie"?"Waiting for the Council tie-break.":"No Envoys this phase.")+'</div>');
  let planned=0;const done=new Map(R.envoys.map(E=>[E.id,E]));
  const rows=plan.map((E0,i)=>{const E=done.get(E0.id)||E0,cur=R.curEnvoy&&R.curEnvoy.id===E.id,mineE=sameP(E.owner,qp);
    let st="",pv="";
    if(E.done){const pe=performEval(E);st=(E.council&&RFM?'':courtSumHTML(courtRec(E)))+'<b class="'+tOutCls(pe?pe.out:E.out)+'">'+(pe?pe.out:E.out)+'</b>'+(pe&&pe.rec&&pe.rec.action?' · '+esc(pe.rec.action):pe&&pe.skip?' · <span class="note">skipped</span>':'')+(E.saved?' <span class="tb-b">'+esc(E.saved)+'</span>':'');}
    else if(cur||(E.votes&&R.session===E.dom))st='<span class="note">net</span> '+(E.innate+E.sup-E.opp)+(cur?' <b>voting</b> <span class="tbcd"></span>':'');
    if(!E.done&&!E.council&&!mineE&&!R.resolved.has(E.id+">"+qp.id)&&!(R.cur&&R.cur.key===E.id+">"+qp.id)){
      const v=tCur(qp).votes[E.id],a=v?v.a:"",x=v&&(a==="S"||a==="O")?(+v.x||1):0,capv=voteCap(qp,E.dom||"Prowess",E.council),blk=E.dom?opposeBlock(qp,E):"";planned+=x;
      const bt=(k,l,cl,dis)=>'<button data-do="pv" data-env="'+esc(E.id)+'" data-a="'+k+'" data-who="'+qp.id+'" class="'+(a===k?'on ':'')+cl+'"'+(dis?' disabled title="'+esc(dis)+'"':'')+'>'+l+'</button>';
      pv='<span class="pvb">'+bt("","—","")+bt("A","A","")+bt("S","S","pos")+bt("O","O","neg",blk)+'</span>'+
        ((a==="S"||a==="O")?' <button data-do="pvx" data-env="'+esc(E.id)+'" data-dv="-1" data-who="'+qp.id+'">−</button><b class="pvn">'+x+'</b><button data-do="pvx" data-env="'+esc(E.id)+'" data-dv="1" data-who="'+qp.id+'"'+(x>=capv?' disabled':'')+'>+</button><span class="note">/'+capv+'</span>':'');}
    const head='<span class="eq-n">'+(i+1)+'</span>'+tName(E.owner)+' <b>'+esc(E.dom||cTag())+'</b>'+(E.council?' <span class="note">('+cTag()+')</span>':'')+(E.mission?' <span class="note">(Mission)</span>':'');
    const detail=E.done?'<div class="note">'+innateTxt(E)+(E.votes.length?'; '+E.votes.map(v=>esc(v.who.name)+' '+tVoteTxt(v)).join(', '):'')+'</div><div class="note">'+kwify(outText(E.dom,E.out))+'</div>':"";
    return '<div class="eq'+(cur?' cur':'')+(E.done?' done':'')+(mineE?' mine':'')+'">'+(detail?'<details><summary>'+head+'<span class="eq-st">'+st+'</span></summary>'+detail+'</details>':'<div class="eq-r">'+head+'<span class="eq-st">'+st+'</span></div>')+
      (!E.council&&E.dom!=="Diplomacy"&&E.votes?courtSideHTML(courtRec(E),E.done):'')+
      (pv?'<div class="eq-pv">'+pv+'</div>':'')+'</div>';}).join("");
  if(ph==="council"&&RFM)return dockCard(councilDomNow()+" actions",rows,"eqcard");   // no votes or Influence: just who does what
  return dockCard("Envoys"+' <span class="note">'+(planned>room?'<b class="neg">pre-votes '+planned+' / '+room+' Influence</b>':'pre-votes '+planned+' / '+room+' Influence')+'</span>',
    rows+'<label class="note"><input type="checkbox" data-do="autoab" data-who="'+qp.id+'"'+(PT(qp).auto?" checked":"")+'> Auto-abstain when nothing is set</label>'+
      (PT(qp).auto?' <b class="neg">— on: you abstain on every vote you haven\'t pre-voted</b>':''),"eqcard");}
// Influence pane: each player's Influence and Envoys, the innate Influence of their Envoys by Domain, and the most Influence
// they can put on one Envoy (± Support / Oppose; + when they can't Oppose that Envoy). qp's row first; "you → / → you" read against qp.
function inflPaneHTML(qp,council){const doms=isSpring()||RC.PHASE_REFORM?T_DOMS:T_ALL,P=(tOrder().length?tOrder():D.players).slice().sort((a,b)=>sameP(a,qp)?-1:sameP(b,qp)?1:0);
  const tip=(q,d)=>innateParts(q,d,council).map(x=>x.src+" "+sgn(x.val)).join(" · ");
  const capS=(v,blk)=>(blk?'+':'±')+v;
  const cell=(q,d)=>{const env='<b title="'+esc(tip(q,d))+'">'+innateInf(q,d,council)+'</b>';
    if(sameP(q,qp))return env+'<br><span class="note" title="your most per vote">±'+voteCap(qp,d,council)+'</span>';
    const youBlk=opposeBlock(qp,{dom:d,owner:q}),themBlk=opposeBlock(q,{dom:d,owner:qp});
    return env+'<br><span class="'+(youBlk?'note':'pos')+'" title="you → '+esc(q.name)+"'s "+d+' Envoy'+(youBlk?' · '+esc(youBlk):'')+'">'+capS(Math.min(voteCap(qp,d,council),inflPool(qp)),youBlk)+'</span>'+
      '<span class="note">/</span><span class="'+(themBlk?'note':'neg')+'" title="'+esc(q.name)+' → your '+d+' Envoy'+(themBlk?' · '+esc(themBlk):'')+'">'+capS(Math.min(voteCap(q,d,council),inflPool(q)),themBlk)+'</span>';};
  return dockCard("Influence — "+esc(qp.name)+' <span class="note">'+(council?"Council ":"")+'Envoys</span>',
    '<div class="ifp-w"><table class="ifp"><thead><tr><th></th><th title="Influence">Inf</th><th title="Envoys">'+(window.dispName?dispName("Envoys"):"Envoys").slice(0,3)+'</th>'+doms.map(d=>'<th title="'+d+'">'+d.slice(0,3)+'</th>').join("")+'</tr></thead><tbody>'+
    P.map(q=>'<tr'+(sameP(q,qp)?' class="me"':'')+'><td class="tb-nm">'+tName(q)+'</td><td><b>'+inflPool(q)+'</b></td><td>'+personalEnvoys(q)+'</td>'+doms.map(d=>'<td>'+cell(q,d)+'</td>').join("")+'</tr>').join("")+
    '</tbody></table></div><div class="note">Envoy · <span class="pos">you →</span> / <span class="neg">→ you</span></div>');}
function inflCardHTML(qp){const c=tCur(qp),md=PT(qp).mods,afx=boardFx(qp);
  let b='<div class="tb-row"><span style="flex:1">Influence this turn</span><b>'+inflPool(qp)+'</b></div>'+
    '<div class="tb-row"><span style="flex:1" class="note">gain '+inflGained(qp)+' + adjust</span><button data-do="adj" data-k="inflAdj" data-dv="-1" data-who="'+qp.id+'">−</button><b>'+(+c.inflAdj||0)+'</b><button data-do="adj" data-k="inflAdj" data-dv="1" data-who="'+qp.id+'">+</button></div>'+
    '<div class="tb-row"><span style="flex:1">Envoys</span><b>'+personalEnvoys(qp)+'</b></div>'+
    '<div class="tb-row"><span style="flex:1" class="note">Era + adjust</span><button data-do="adj" data-k="envAdj" data-dv="-1" data-who="'+qp.id+'">−</button><b>'+(+c.envAdj||0)+'</b><button data-do="adj" data-k="envAdj" data-dv="1" data-who="'+qp.id+'">+</button></div>'+
    '<details><summary class="note">Influence breakdown</summary>'+influenceRows(qp.board).filter(r=>r.val||r.cnt).map(r=>'<div class="tb-row"'+(r.tip?' title="'+esc(r.tip)+'" style="cursor:help"':'')+'><span style="flex:1">'+kwify(r.k)+(r.tip?' <span class="note">('+esc(r.tip.split("\n").join(", "))+')</span>':'')+(r.cnt>1?' <span class="note">×'+r.cnt+'</span>':'')+'</span><b>'+(r.val>0?'+':'')+r.val+'</b></div>').join('')+'</details>'+
    '<details><summary class="note">From Holdings'+(RC.INFRA_ON===false?"":" &amp; Infrastructure")+' ('+afx.length+')</summary>'+(afx.length?afx.map(f=>'<div class="tb-row"><span style="flex:1">'+esc(fxLabel(f))+'</span><span class="note">'+esc(f.src)+(f.q>1?' ×'+f.q:'')+'</span></div>').join(""):'<div class="note">None active.</div>')+'</details>'+
    '<details><summary class="note">Manual modifiers ('+Object.keys(md).length+')</summary>'+Object.keys(md).map(k=>{const m=md[k];return '<div class="tb-row">'+
      '<input data-do="mod" data-mk="'+k+'" data-mf="label" data-who="'+qp.id+'" value="'+esc(m.label||"")+'" placeholder="source" style="flex:1;min-width:80px">'+
      '<select data-do="mod" data-mk="'+k+'" data-mf="kind" data-who="'+qp.id+'"><option value="envoy"'+(m.kind==="envoy"?" selected":"")+'>own Envoys</option><option value="cap"'+(m.kind==="cap"?" selected":"")+'>Max Influence</option></select>'+
      '<select data-do="mod" data-mk="'+k+'" data-mf="scope" data-who="'+qp.id+'"><option value="all"'+(!m.scope||m.scope==="all"?" selected":"")+'>all Envoys</option><option value="council"'+(m.scope==="council"?" selected":"")+'>Council</option><option value="personal"'+(m.scope==="personal"?" selected":"")+'>Personal</option></select>'+
      '<select data-do="mod" data-mk="'+k+'" data-mf="dom" data-who="'+qp.id+'">'+["All"].concat(T_ALL).map(d=>'<option'+(m.dom===d?" selected":"")+'>'+d+'</option>').join("")+'</select>'+
      '<input data-do="mod" data-mk="'+k+'" data-mf="val" data-who="'+qp.id+'" type="number" value="'+(+m.val||0)+'" style="width:52px">'+
      '<button data-do="moddel" data-mk="'+k+'" data-who="'+qp.id+'">✕</button></div>';}).join("")+
    '<div class="tb-row"><button data-do="modadd" data-who="'+qp.id+'">+ modifier</button></div></details>';
  return dockCard("Influence &amp; Envoys — "+esc(qp.name)+' <span class="note">Duke</span>',b);}
DO.cvote=el=>{if(isSpring()){flash("Spring — no Council Phase");return;}const c=tCurW(pOf(el));if(el.dataset.dom)c.council={dom:el.dataset.dom,ts:tnow()};else delete c.council;rlCommit();};
DO.tie=el=>{TB().councilTie={dom:el.dataset.dom,turn:tTurn(),ts:tnow()};rlCommit();};
DO.decl=el=>{const why=+el.dataset.dv>0&&!ADMIN?envoyBlocked(pOf(el),el.dataset.dom):"";if(why){flash(why);return;}const c=tCurW(pOf(el));c.decl=c.decl||{};c.decl.n=c.decl.n||{};const d=el.dataset.dom;c.decl.n[d]=Math.max(0,(+c.decl.n[d]||0)+(+el.dataset.dv));rlCommit();};
// aim a declared Envoy at a player whose Holding invites it (inviteHolders): one select per Envoy of that Domain
function declInviteHTML(p,d,n,inv){const H=n?inviteHolders(p,d):[];if(!H.length)return "";let h="";
  for(let k=0;k<n;k++)h+='<div class="tb-row"><span class="note" style="min-width:80px">'+d+(n>1?" "+(k+1):"")+' aimed at</span><select data-do="declinv" data-key="'+d+":"+k+'" data-who="'+p.id+'"><option value="">— no one —</option>'+
    H.map(x=>'<option value="'+x.q.id+'"'+(String(inv[d+":"+k]||"")===String(x.q.id)?' selected':'')+'>'+esc(x.q.name)+' · Authority +'+x.val+' ('+esc(x.src)+')</option>').join("")+'</select></div>';
  return h;}
DO.declinv=el=>{const c=tCurW(pOf(el));c.decl=c.decl||{n:{}};c.decl.inv=c.decl.inv||{};if(el.value)c.decl.inv[el.dataset.key]=el.value;else delete c.decl.inv[el.dataset.key];rlCommit();};
DO.declock=el=>{const c=tCurW(pOf(el));c.decl=c.decl||{n:{}};c.decl.lock=tnow();rlCommit();};
DO.declunlock=el=>{const c=tCurW(pOf(el));if(c.decl)delete c.decl.lock;rlCommit();};
DO.vote=el=>{const p=pOf(el),E=tSim().curEnvoy;if(!E)return;const x=el.dataset.a==="A"?0:+(document.getElementById("tbAmt")||{}).value||1;tCurW(p).votes[E.id]={a:el.dataset.a,x,ts:tnow()};
  rlCommit();};
DO.pv=el=>{const c=tCurW(pOf(el)),id=el.dataset.env,a=el.dataset.a,old=c.votes[id];if(!a)delete c.votes[id];else c.votes[id]={a,x:a==="A"?0:Math.max(1,+(old&&old.x)||1),ts:tnow()};rlCommit();};
DO.pvx=el=>{const p=pOf(el),c=tCurW(p),v=c.votes[el.dataset.env];if(!v||v.a==="A")return;
  const E2=tPlan(tPhase(),tOrder(),tSim().councilDom).find(x=>x.id===el.dataset.env),capv=E2?voteCap(p,E2.dom||"Prowess",E2.council):99;
  c.votes[el.dataset.env]={a:v.a,x:Math.max(1,Math.min(capv,(+v.x||1)+(+el.dataset.dv))),ts:tnow()};rlCommit();};
DO.autoab=el=>{PT(pOf(el)).auto=el.checked;rlCommit();};
DO.mission=el=>{const c=tCurW(pOf(el));c.mission=c.mission||{};if(el.dataset.dom)c.mission[el.dataset.src]=el.dataset.dom;else delete c.mission[el.dataset.src];rlCommit();};
DO.adj=el=>{const c=tCurW(pOf(el));c[el.dataset.k]=(+c[el.dataset.k]||0)+(+el.dataset.dv);rlCommit();};
DO.modadd=el=>{PT(pOf(el)).mods["m"+Date.now()]={label:"",kind:"envoy",scope:"all",dom:"All",val:1};rlCommit();};
DO.mod=el=>{const m=PT(pOf(el)).mods[el.dataset.mk];if(!m)return;m[el.dataset.mf]=el.dataset.mf==="val"?(+el.value||0):el.value;rlCommit();};
DO.moddel=el=>{delete PT(pOf(el)).mods[el.dataset.mk];rlCommit();};
DO.exto=el=>{const p=pOf(el);if(!p)return;p.board.exTo=p.board.exTo||{};if(el.value)p.board.exTo[el.dataset.exto]=el.value;else delete p.board.exTo[el.dataset.exto];rlCommit();};
DO.battleopen=el=>{const o=bq().find(x=>x.id===el.dataset.q);if(o&&!bqLoad(o))return;D.view="battle";save();render();};
// Perform (stage 2): picker, Perform, accept a fail, edit, pending done, declined at the table (Diplomatic Mission)
DO.pf=el=>{const [id,k]=el.dataset.pf.split("|");PFM=id;if(D.players.some(p=>(tCur(p).perform||{})[id]?.whisperLock)){flash("Whispering Undercroft locked this declared action and target");return;}const d=PF[id]=PF[id]||{};d[k]=el.value;if(k==="action"){delete d.target;delete d.sub;MVF=MV_TILES.includes(el.value)?el.value:null;}if(k==="target")delete d.sub;if(k!=="place")delete d.place;if(setupOn())render();else renderTable();};
DO.pfmu=el=>{const [id,k]=el.dataset.pf.split("|"),p=pOf(el),v=el.value;if(!p)return;if(D.players.some(q=>(tCur(q).perform||{})[id]?.whisperLock)){flash("Whispering Undercroft locked this declared action and target");return;}   // the Muster card's dropdowns
  PFM=id;const d=PF[id]=PF[id]||{},pt=musterPart(d.sub),L=musterOpts(p);
  if(k==="force")d.sub=v==="n"?musterPick(L,d.mu||{ret:(kitInUse(p.board)||{}).retinue}):v;else if(k==="sett")d.sub=musterPick(L,{sid:v,ret:pt.ret});else if(k==="ret")d.sub=musterPick(L,{sid:pt.sid,ret:v});
  else{const kit=musterKit(d,p.board);if(k==="weapon")delete kit.b2h;if(k==="second")setSecondary(kit,v);else kit[k]=v;d.kit=kit;}
  if(musterPart(d.sub).sid!=null)d.mu=musterPart(d.sub);if(setupOn())render();else renderTable();};
DO.pfnot=el=>{const d=PF[el.dataset.env]=PF[el.dataset.env]||{};d.notOpen=!d.notOpen;PFM=el.dataset.env;if(setupOn())render();else renderTable();};   // the Perform picker's "Not yet" list
DO.perf=el=>{const p=pOf(el),c=tCurW(p),id=el.dataset.env;c.perform=c.perform||{};
  const R0=tSim(),d=PF[id]||{},old=c.perform[id]||{},E=withSlots(R0.envoys||[]).find(x=>x.id===id),tg=old.lock?String(old.lock.target||""):old.keep&&old.target?old.target:(d.target||"");if(old.whisperLock&&(d.action!==old.action||tg!==String(old.target||"")||String(d.sub||"")!==String(old.sub||"")||String(d.place||"")!==String(old.place||""))){flash("Whispering Undercroft locked this declared action and target");return;}
  if(E&&!resolveOpen(R0,E)){flash("Resolve begins once the Tally Phase ends");return;}
  {const q=E&&!old.whisperLock?clashAhead(E,d.action,d.sub):null;if(q){const n=String(d.sub).slice(2);flash((window.dispName?dispName(n):n)+": "+q.name+" has it");return;}}
  const blocked=E&&d.action?pfHardFlags(E,d.action,tg):[];
  if(blocked.length){flash("Action blocked: "+blocked.join("; "));return;}
  const ev=E&&d.action?comboEval(E,d.action,tg):null;
  if(ev&&!ev.ok){const L=old.lock||{target:tg,tried:[],out:ev.out,net:ev.adj};if(!L.tried.includes(d.action))L.tried.push(d.action);c.perform[id]={lock:L,ts:tnow()};delete PF[id];rlCommit();return;}
  c.perform[id]={action:d.action||"",target:tg,sub:d.sub||"",place:d.place||"",ts:tnow()};delete PF[id];rlCommit();};
DO.pffail=el=>{const c=tCurW(pOf(el));c.perform=c.perform||{};const L=(c.perform[el.dataset.env]||{}).lock||{};
  c.perform[el.dataset.env]={failAccept:1,target:L.target||"",failOut:L.out||"Failed",failNet:L.net,tried:L.tried||[],ts:tnow()};rlCommit();};
DO.perfskip=el=>{const p=pOf(el);if(!p||!canAct(p))return;const c=tCurW(p),id=el.dataset.env;c.perform=c.perform||{};
  if((c.perform[id]||{}).whisperLock){flash("Whispering Undercroft locked this declared action and target");return;}
  c.perform[id]={skip:1,ts:tnow()};delete PF[id];rlCommit();};
DO.pendone=el=>{const p=pOf(el);if(p){p.board.pending=(p.board.pending||[]).filter(x=>x.id!==el.dataset.env);rlCommit();}};
DO.perfedit=el=>{const c=tCurW(pOf(el));if((c.applied||{})[el.dataset.env]){renderTable();return;}c.perform=c.perform||{};const r=c.perform[el.dataset.env]||{};if(r.whisperLock){flash("Whispering Undercroft locked this declared action and target");return;}
  const E=withSlots(tSim().envoys||[]).find(x=>x.id===el.dataset.env),pe=E&&performEval(E),keep=!!pe&&!(pe.out==="Passed"||pe.out==="Endorsed");   // would fail: another action, the same target; otherwise both are free (Dec 28 2026)
  c.perform[el.dataset.env]=Object.assign({},r,{edit:1,keep:keep?1:0});rlCommit();};
DO.declined=el=>{const c=tCurW(pOf(el));c.perform=c.perform||{};const r=c.perform[el.dataset.env]||{};if(r.whisperLock){flash("Whispering Undercroft requires the declared action if the Envoy passes");return;}
  if(r.declined)delete r.declined;else r.declined=tnow();c.perform[el.dataset.env]=r;rlCommit();};

// ---- drawers: Turn log · Edicts · Tools ----
function drawersHTML(R){
  const dr=(id,title,body,sub)=>{const dk=id==="rlLog"||id==="rlDiplo",op=rlOpen(id,dk);return '<details class="rl-dr" id="'+id+'" data-keep="'+(dk?1:0)+'"'+(op?' open':'')+'><summary><b>'+title+'</b>'+(sub?' <span class="note">'+sub+'</span>':'')+'</summary><div class="rl-db">'+(op?body():'')+'</div></details>';};
  const bst=Math.max(0,...D.players.map(edictTotal));
  return dr("rlLog","Turn log",()=>turnLogHTML(R))+
    (mods().diplomacy&&!(typeof mfOn==="function"&&mfOn())?dr("rlDiplo","Diplomacy",()=>'<div id="viewDash"></div>',"relations · treaties · alliances"):"")+
    dr("rlEdicts","Renown",()=>'<div id="viewRenown"></div>',bst?"most "+bst:"")+
    dr("rlRules","Permissions",()=>onceAllRulesHTML(D.players[D.active]),"standing “may” rules, by where they apply")+
    dr("rlTools","Tools",()=>'<div class="tb-tools">'+mapToolsHTML()+'</div>'+banditPanelHTML()+
      '<div class="tot">'+timerAddHTML()+'</div>'+activeTimersHTML(),banditsOff()?"map · timers":"map · bandits · timers");}
// the Diplomacy table opens itself once per Diplomacy step on this device (map-first panel / classic drawer), Dec 13 2026 (designer)
let DIPLO_KEY=null;try{DIPLO_KEY=localStorage.getItem(lkey("renown_diplo_key"));}catch(e){}
function diploAutoOpen(){if(typeof mfOn==="function"&&mfOn()&&mfSt("mfDiplo").auto&&!dsOn()){const s=mfSt("mfDiplo"),el=document.getElementById("mfDiplo");delete s.auto;s.min=true;mfSave();if(el)el.classList.add("min");}
  if(!mods().diplomacy||typeof dsOn!=="function"||!dsOn())return;const k=location.pathname+"|"+dsKey();if(k===DIPLO_KEY)return;
  DIPLO_KEY=k;try{localStorage.setItem(lkey("renown_diplo_key"),k);}catch(e){}
  if(typeof mfOn==="function"&&mfOn()){const s=mfSt("mfDiplo");if(s.min)s.auto=true;s.min=false;mfSave();const el=document.getElementById("mfDiplo");
    if(el){el.classList.remove("min");document.querySelectorAll(".mfp.front,#mfRibbon.front").forEach(x=>x.classList.remove("front"));el.classList.add("front");}}
  else if(RL_SHUT.has("rlDiplo")){RL_SHUT.delete("rlDiplo");try{localStorage.setItem(lkey("renown_rl_shut"),JSON.stringify([...RL_SHUT]));}catch(e){}}}
// Turn log: one list for the turn (Envoys, Empire Phase, timers, bandits, notices, edits, story), newest turn first; filter chips per device
let LOGF="all";try{LOGF=localStorage.getItem("renown_logf")||"all";}catch(e){}
DO.logf=el=>{LOGF=el.dataset.f;try{localStorage.setItem("renown_logf",LOGF);}catch(e){}renderTable();};
DO.chronmd=()=>{const md="# Chronicle\n\n"+(D.chron||[]).map(x=>"- **"+chronDate(x)+"** — "+x.txt).join("\n")+"\n",a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download="chronicle.md";document.body.appendChild(a);a.click();a.remove();};
function turnLogItems(R){const T=tTurn(),H=TB().hist||{},out=[],me=meP(),idOf=name=>{const p=D.players.find(q=>q.name===name);return p?String(p.id):null;};
  const add=(t,type,who,html)=>out.push({t,type,who:who.filter(Boolean).map(String),html});
  // this phase: live Envoy lines (votes, outcome, action)
  const live=new Set();
  R.log.forEach(l=>{if(l.kind==="cvote"){add(T,"envoys",[l.who.id],tName(l.who)+' Council vote: '+(l.dom?'<b>'+l.dom+'</b>':'<span class="note">'+(l.timeout?"timeout":l.forced?"skipped":"none")+'</span>'));return;}
    const E=l.E,pe=performEval(E),ap=(tCur(E.owner).applied||{})[E.id];live.add(E.id);
    add(T,"envoys",[E.owner.id].concat(pe&&pe.tgt?[pe.tgt.id]:[]),tName(E.owner)+' <b>'+esc(E.dom)+'</b>'+(E.council?' ('+cTag()+')':'')+(E.mission?' (Diplomatic Mission)':'')+(E.council&&RFM?' → ':' → net <b>'+E.net+'</b> ')+'<b class="'+tOutCls(pe?pe.out:E.out)+'">'+(pe?pe.out:E.out)+'</b>'+
      (pe&&pe.rec&&pe.rec.action?' · '+esc(pe.rec.action)+(pe.tgt?' → '+esc(pe.tgt.name):''):'')+(E.votes.length?'<div class="note">'+E.votes.map(v=>esc(v.who.name)+' '+tVoteTxt(v)).join(', ')+'</div>':'')+(ap?apLines(ap):''));});
  // earlier this turn and past turns: applied Envoys, Empire Phase, timers, bandits, notices, Domain Points
  const sumOf=t=>t===T?summaryLines(T):((H[t]||{}).sum||[]);
  const turns=[T].concat(Object.keys(H).map(Number).filter(k=>k<T).sort((a,b)=>b-a).slice(0,6));
  turns.forEach(t=>{
    D.players.forEach(p=>{const c=PT(p).cur;if(t===T&&c&&c.turn===T)Object.keys(c.applied||{}).forEach(id=>{if(live.has(id))return;const a=c.applied[id];
      add(t,"envoys",[p.id].concat(a.tgt&&!String(a.tgt).startsWith("al:")?[a.tgt]:[]),esc(p.name)+' · '+esc(a.dom||cTag())+' · <b class="'+tOutCls(a.out)+'">'+esc(a.out)+'</b>'+(a.act?' · '+esc(a.act)+(a.sub?' ('+esc(a.sub)+')':''):'')+(courtOf(t,id)?courtSideHTML(courtOf(t,id),true):'')+((a.fx||[]).length?'<div class="note">'+a.fx.map(kwify).join(' · ')+'</div>':''));});});
    sumOf(t).forEach(x=>{if(x.k==="Envoy"&&t===T)return;const ty=x.k==="Bandits"?"bandits":x.k==="Timers"||x.k==="Empire"?"timers":x.k==="Envoy"?"envoys":"notice";
      const who=D.players.filter(p=>String(x.t).includes(p.name)).map(p=>p.id);add(t,ty,who,'<span class="tb-b">'+esc(x.k)+'</span> '+kwify(x.t));});
    const h=H[t];if(h&&h.rows)h.rows.forEach(r=>add(t,"timers",[r.pid],pTok(pById(r.pid)||r,12)+'<b>'+esc(r.name)+'</b> end of turn: Gold '+(r.net<0?'':'+')+(+r.net||0).toLocaleString()+' · PO '+r.p0+' → '+r.p1+((r.done||[]).length?' · '+r.done.map(kwify).join(' · '):'')));});
  (D.chron||[]).filter(e=>turns.includes(e.t)).forEach(e=>add(e.t,"story",[],'<span class="tb-b">'+esc(chronDate(e))+'</span> '+esc(e.txt)));
  mlogLogItems(add,turns);
  D.players.forEach(p=>(p.board.act||[]).filter(e=>turns.includes(e.turn)).forEach(e=>add(e.turn,"edits",[p.id],'<span class="note">'+new Date(e.ts).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+' · '+esc(p.name)+(e.by?' (by '+esc(e.by)+')':'')+'</span> '+e.lines.map(kwify).join(' · '))));
  return out;}
function turnLogHTML(R){const F=[["all","All"],["mine","Mine"],["envoys","Envoys"],...(banditsOff()?[]:[["bandits","Bandits"]]),["battles","Battles"],["timers","Timers"],["story","Story"]],me=meP(),f=F.some(x=>x[0]===LOGF)?LOGF:"all";
  const keep=x=>f==="all"?true:f==="mine"?!!me&&x.who.includes(String(me.id)):x.type===f;
  const L=turnLogItems(R).filter(keep),by={};L.forEach(x=>{(by[x.t]=by[x.t]||[]).push(x);});
  const ks=Object.keys(by).map(Number).sort((a,b)=>b-a);
  return '<div class="lgf">'+F.map(([k,l])=>'<button data-do="logf" data-f="'+k+'" data-nav="1"'+(k===f?' class="on"':'')+'>'+l+'</button>').join("")+
      ((D.chron||[]).length?'<button data-do="chronmd" data-nav="1" style="margin-left:auto">chronicle .md</button>':'')+'</div>'+
    (f==="timers"||f==="all"?realmTimersBrief():'')+
    (ks.length?ks.map((t,i)=>{const body=by[t].map(x=>'<div class="tb-lg lg-'+x.type+(me&&(x.type==="envoys"||x.type==="bandits")&&x.who.includes(String(me.id))&&(x.type==="bandits"||x.who[0]!==String(me.id))?' lg-hit':'')+'">'+x.html+'</div>').join("");
      return i===0?'<div class="lg-turn"><div class="lg-th">Turn '+t+(t===tTurn()?' · '+esc(curSeason()):'')+'</div>'+body+'</div>':'<details class="lg-turn"><summary class="lg-th">Turn '+t+' <span class="note">'+by[t].length+'</span></summary>'+body+'</details>';}).join(""):'<div class="note">Nothing yet.</div>');}
function realmTimersBrief(){const T=realmTimers();if(!T.length)return "";
  return '<div class="lg-tm">'+T.map(t=>'<span class="tb-b">'+esc(t.type)+' '+t.n+'</span> '+esc(t.label||"")).join('<br>')+'</div>';}

// ---- "Your move": one line above the player table saying what this phase needs from you, with a jump to it (the dock's "now"
// cards); otherwise who or what the table is waiting on ----
function yourMoveHTML(R,dock){if(!D.started||setupOn())return "";const me=meP();if(!me||!seated().some(p=>sameP(p,me)))return "";
  const now=[...(dock?dock.querySelectorAll(".dock.now > .dk-h, details.dock.now > summary"):[])].map(e=>e.textContent.replace(/\s+/g," ").trim()).filter(Boolean);
  let msg,go=false;const ph=tPhase(),nx=tNext(ph),owe=now.length?[]:perfOwed(R),adv=canHost()&&(ph==="empire"||ph==="rest"||!!R.done)?(ph==="rest"?(TB().over===tTurn()?'':'<button data-do="endturn">'+endTurnLabel()+' ▸</button>'):'<button data-do="phase" data-ph="'+nx+'">'+esc(T_PHL[nx])+' ▸</button>'):'';
  if(now.length){msg="<b>Your move:</b> "+esc(now[0])+(now.length>1?' <span class="note">+'+(now.length-1)+' more</span>':'');go=true;}
  else if(R.cur&&R.cur.who)msg='<span class="note">Waiting on</span> '+tName(R.cur.who);
  else if(owe.length)msg='<span class="note">Waiting on</span> '+owe.map(tName).join(", ")+' <span class="note">— Perform</span>';
  else if(R.waiting==="declare")msg='<span class="note">Waiting for Envoys to be declared</span>';
  else if(R.waiting==="diplomacy")msg='<span class="note">Waiting for offers to be made and answered</span>';
  else msg='<span class="note">'+esc(T_PHL[tPhase()])+' — '+(canHost()?'nothing left to do':'the Host moves the phase on')+'</span>';
  return '<div class="tot dock ym'+(go?' now':'')+(adv?'':' ym-bare')+'" style="margin:0 0 6px;padding:6px 10px"><div class="tb-row">'+'<span class="ym-msg" style="flex:1">'+msg+'</span>'+(go?'<button data-do="moveJump" data-nav="1">go ▸</button>':'')+adv+'</div></div>';}
DO.moveJump=()=>{const R=tSim();if(ctOn()&&ctStep(R)&&ctAsk(R,ctStep(R))&&!ctOpen(R)){DO.ctShow();return;}const c=document.querySelector("#rlDock .dock.now");if(c)c.scrollIntoView({behavior:"smooth",block:"start"});};

// the actions an Envoy of Domain d could perform for p now (requirements met, cost affordable); all=true: every action of d
function declActs(p,d,all){const A=DATA.actions||{},tr=+p.board.treasury||0;
  const L=Object.keys(A).filter(a=>A[a]&&A[a].domain===d&&!A[a].deprecated&&(typeof actDom!=="function"||true)).filter(a=>all||(!actReqFlag(p,a)&&!waverBlocks(p,a)&&!(actCost(a).gold>tr)));
  return (L.length?L.join(" · "):"nothing you can perform now");}

// ---- "Since you were away": this device remembers where your player stood when you last looked (per game); coming back a turn or
// more later, or after 6+ hours, a panel sums up what changed, the Story since, what targeted you, and your Inbox ----
let AWAY_PREV=(()=>{try{return JSON.parse(localStorage.getItem(gkey("renown_seen"))||"null");}catch(e){return null;}})(),AWAY_T=0,AWAY_ON=null;
function awaySnap(me){return {turn:tTurn(),gold:Math.round(+me.board.treasury||0),po:+me.board.po||0,renown:+D.renown||1,ts:Date.now(),pid:String(me.id)};}
function awaySeen(){const me=meP();if(!D.started||setupOn()||!me||!seated().some(p=>sameP(p,me))||Date.now()-AWAY_T<5000)return;AWAY_T=Date.now();
  try{localStorage.setItem(gkey("renown_seen"),JSON.stringify(awaySnap(me)));}catch(e){}}
function awayHTML(){const P=AWAY_PREV,me=meP();if(!P||!me||!D.started||String(P.pid)!==String(me.id))return "";
  const hrs=(Date.now()-(+P.ts||0))/36e5;if(AWAY_ON==null)AWAY_ON=tTurn()>P.turn||hrs>=6;if(!AWAY_ON)return "";
  const n=awaySnap(me),dg=n.gold-P.gold,dp=n.po-P.po,sgn=v=>(v>0?"+":v<0?"−":"±")+Math.abs(v).toLocaleString();
  const ago=hrs>=48?Math.round(hrs/24)+" days ago":hrs>=1?Math.round(hrs)+" hours ago":"earlier";
  const T=[];for(let t=P.turn;t<=tTurn();t++)T.push(t);
  const story=(D.chron||[]).filter(e=>e.t>P.turn).slice(-8),hits=actsAt(me,T).slice(-6);
  const ib=(()=>{try{return inboxItems().length;}catch(e){return 0;}})();
  return '<div class="tot dock" style="margin:0 0 6px;padding:8px 10px;border-color:var(--order)"><div class="tb-row"><b style="flex:1">Since you were away</b>'+
    '<span class="note">Turn '+P.turn+' → '+tTurn()+' · last here '+ago+'</span><button data-do="awayClose" data-nav="1" class="tb-mini">✕</button></div>'+
    '<div class="note">Gold '+n.gold.toLocaleString()+' ('+sgn(dg)+') · Public Order '+n.po+' ('+sgn(dp)+') · Season '+n.renown+(n.renown!==P.renown?' ('+sgn(n.renown-P.renown)+')':'')+
      ' · '+esc(curSeason())+', '+esc(T_PHL[tPhase()])+(ib?' · <a href="#" data-do="awayInbox" data-nav="1">Inbox '+ib+'</a>':'')+'</div>'+
    (hits.length?'<div class="lbl">Targeted you</div>'+hits.map(x=>'<div class="note">Turn '+x.t+' · '+esc(x.who+" · "+x.act+(x.sub?" ("+x.sub+")":"")+" · "+x.out)+'</div>').join(""):'')+
    (story.length?'<div class="lbl">Story</div>'+story.map(e=>'<div class="note">'+esc(chronDate(e))+' — '+esc(e.txt)+'</div>').join(""):'')+'</div>';}
DO.awayClose=()=>{AWAY_PREV=null;renderTable();};
DO.awayInbox=()=>{const b=document.getElementById("inboxBtn");if(b)b.click();};
// ---- "This turn": every gold change this turn with its reason, and Public Order (open in the Empire Phase) ----
function turnDeltaHTML(me,ph){if(!me||!D.started||setupOn())return "";const b=me.board,T=tTurn();
  const G=(b.glog||[]).filter(x=>+x.t===T);const act=(b.act||[]).filter(a=>+a.turn===T).flatMap(a=>a.lines||[]).filter(l=>/^Public Order /.test(l));
  if(!G.length&&!act.length)return "";const sum=G.reduce((a,x)=>a+(+x.d||0),0);
  return '<details class="tot dock"'+(ph==="empire"?' open':'')+'><summary class="dk-h">This turn <span class="note">gold '+(sum>=0?'+':'−')+Math.abs(sum).toLocaleString()+(act.length?' · '+esc(act[act.length-1]):'')+'</span></summary>'+
    G.map(x=>'<div class="tb-row note"><span style="flex:1">'+esc(x.why||"")+'</span><b class="'+((+x.d)>=0?'pos':'neg')+'">'+((+x.d)>=0?'+':'−')+Math.abs(+x.d).toLocaleString()+'</b></div>').join("")+
    act.map(l=>'<div class="note">'+esc(l)+'</div>').join("")+'</details>';}

// how far p is with an Edict, in words and as a share (the Renown pop-up below, the AI's grudges)
function edictProgress(name,p){const e=EDICTS[name]||{},b=p.board,f=(v,n,lab)=>({pct:Math.max(0,Math.min(0.99,n?v/n:0)),txt:lab});
  if(name==="Wealth"&&+RC.WEALTH_EDICT_GOLD>0){const g=+b.treasury||0,n=+RC.WEALTH_EDICT_GOLD;return f(g,n,g.toLocaleString()+" / "+n.toLocaleString()+" gold");}
  if(name==="Living Saints")return f(+b.po||0,PO_MAX,"Public Order "+(+b.po||0)+" / "+PO_MAX);
  if(+e.cities>0){const n=foundedCities(p).length;return f(n,+e.cities,n+" / "+e.cities+" Cities you Settled");}
  if(e.capital_tier){const s=(b.settlements||[]).find(s=>s.capital);return s?f(TIER_CHAIN.indexOf(s.tier)+1,TIER_CHAIN.indexOf(e.capital_tier)+1,"capital: "+(s.up?s.tier+" → "+s.up.to:s.tier)):f(0,1,"no capital");}
  if(name==="Agent of Chaos"){const need=chaosNeed(p),h=need.filter(x=>(b.chaosOn||{})[x.id]).length;return f(h,need.length,h+" / "+need.length+" players"+(h?" · left: "+need.filter(x=>!(b.chaosOn||{})[x.id]).map(x=>x.name).join(", "):""));}
  if(name==="Political Mastermind"&&+e.tokens>0)return f(+b.kingTok||0,+e.tokens,(+b.kingTok||0)+" / "+e.tokens+" Mastermind tokens");
  if(e.type==="Standing"){const v=Math.max(...DOMAINS.map(d=>+((b.domains||{})[d])||0));return f(v,SOV,"best Domain "+v+" / "+SOV+" (Sovereign)");}
  if(/monument/i.test(name)){const bld=withBoard(b,()=>S.placed.filter(q=>R[q.name]&&R[q.name].monument&&!q.fac&&(q.bt>0)).map(q=>q.name));return bld.length?f(3,4,"building "+bld.join(", ")):null;}
  if(/wonder/i.test(name)){const w=Object.keys(b.wonders||{}).find(n=>(b.itimer||{})[n]>0);return w?f(3,4,"building "+w+" (Build Timer "+b.itimer[w]+")"):null;}
  return null;}
// ---- the Renown pop-up's list (Dec 30 2026, designer): the Renown p is part-way to. A streak shows once its timer runs or is about to start,
// a count once it is halfway (tokens and Endorsed players: from the first), a Monument or Wonder while it is an Ambition or being built
const rnPips=(t,len)=>'<em class="rn-pips">'+Array.from({length:len},(_,j)=>'<u'+(j<t?' class="on"':'')+'></u>').join("")+'</em>';
function rnState(name,q){const e=EDICTS[name]||{},b=q.board;if(edictPer(name)||e.end||edictClosed(b,name))return null;
  const len=edictTimerLen(e),t=+((b.edictTimers||{})[name])||0;
  if(len&&(t>0||edictCond(name,b))){const at=tTurn()+len-t,lim=TB().playOn?0:+RC.GAME_TURN_LIMIT||0;
    return {pct:1+t,run:t,html:rnPips(t,len)+" "+(lim&&at>lim?"the game ends first":"scores turn "+at)};}
  const pr=edictProgress(name,q);return pr&&pr.pct>=(name==="Agent of Chaos"||+e.tokens>0?0.01:0.5)?{pct:pr.pct,run:0,html:esc(pr.txt)}:null;}
// what would end p's streak at the next Empire Phase, as things stand
function rnRisk(name,p){const b=p.board;
  if(name==="Living Saints"){const h=hudData(p),n=Math.min(PO_MAX,(+b.po||0)+h.faith-h.doubt);return n<PO_MAX?"Ends at the next Empire Phase: Public Order "+(n>0?"+":"")+n:"";}
  if(name==="Wealth"){const g=Math.round((+b.treasury||0)+seasonNet(b,nextSeason()).net);return g<+RC.WEALTH_EDICT_GOLD?"Ends at the next Empire Phase: "+g.toLocaleString()+" gold":"";}
  return "";}
function rnBuildRows(p){const b=p.board,dn=n=>window.dispName?dispName(n):n,L=[],seen=new Set();
  const big=n=>!!WON[n]||!!(R[n]||{}).monument;
  planGoals(b).filter(g=>big(g.t)).forEach(g=>{seen.add(g.t);const all=g.h.concat(g.i),own=all.find(s=>s.n===g.t)||{};if(own.st==="done")return;
    if(g.taken){L.push([dn(g.t),"",g.taken]);return;}
    if(own.st==="building"){L.push([dn(g.t),esc(own.why)]);return;}
    const nx=all.find(s=>s.st==="now")||all.find(s=>s.st==="building")||all.find(s=>s.st!=="done");
    L.push([dn(g.t),g.done+" / "+g.total+(nx&&nx.n!==g.t?" · "+(nx.st==="building"?esc(dn(nx.n)+": "+nx.why):"next: "+esc(dn(nx.n))):""),nx&&nx.st==="blocked"?nx.why.replace(/^n/,"N"):"",1]);});
  (b.placed||[]).forEach(q=>{if(q.fac||!big(q.name))return;
    if(q.dmg>0)L.push([dn(q.name),"","Damaged: no Renown until Repaired"]);else if(q.bt>0&&!seen.has(q.name))L.push([dn(q.name),"Build Timer "+q.bt]);});
  Object.keys(b.wonders||{}).forEach(n=>{if((b.itimer||{})[n]>0&&!seen.has(n))L.push([dn(n),"Build Timer "+b.itimer[n]]);});
  return L;}
function renownListHTML(p){if(!D.started||setupOn())return "";const b=p.board,oth=D.players.filter(q=>!sameP(q,p)),dn=n=>window.dispName?dispName(n):n;
  const row=x=>'<div class="hp-r"><span>'+esc(x[0])+'</span><span class="rn-v">'+x[1]+'</span></div>'+(x[2]?'<div class="rn-x'+(x[3]?' dim':'')+'">'+esc(x[2])+'</div>':'');
  const sec=(t,L)=>L.length?'<div class="rn-h">'+esc(t)+'</div>'+L.map(row).join(""):"",lab=(n,l)=>EDICTS[n].type==="Standing"||!l?rnName(n)+(l?" ("+l+")":""):EDICTS[n].type==="Conquest"?rnName(n)+" ("+l+")":dn(l);
  const got=EDICT_NAMES.flatMap(n=>((EDICTS[n]||{}).held?edictHeldNow(b,n).filter(l=>edictScored(n,l)):((b.edictLog||{})[n]||[])).map(l=>lab(n,l)));
  const way=(b.edictPending||[]).map(x=>[lab(x.name,x.lab),"scores this turn"]),riv=[];
  EDICT_NAMES.forEach(n=>{const me=rnState(n,p);if(me)way.push([rnName(n),me.html,me.run?rnRisk(n,p):""]);
    if(!(EDICTS[n]||{}).unique||edictClosed(b,n))return;
    const q=oth.map(q=>({q,s:rnState(n,q)})).filter(x=>x.s&&x.s.pct>=0.5&&(!me||x.s.pct>me.pct)).sort((x,y)=>y.s.pct-x.s.pct)[0];if(q)riv.push([q.q.name+" · "+rnName(n),q.s.html]);});
  const dv=q=>d=>+((q.board.domains||{})[d])||0,sov="Sovereign Standing",open=EDICTS[sov]?DOMAINS.filter(d=>!edictScored(sov,d)&&!edictSpent(sov,d)&&!D.players.some(q=>edictIsPending(q.board,sov,d))):[];
  const par=open.map(d=>{const v=dv(p)(d),q=oth.slice().sort((x,y)=>dv(y)(d)-dv(x)(d))[0];return [d,v+" / "+SOV+(q&&dv(q)(d)>v?" · "+esc(q.name)+" "+dv(q)(d):"")];});
  const end=EDICT_NAMES.filter(n=>EDICTS[n].end==="reach"&&mapState().grid&&!D.players.some(q=>edictDone(q.board,n))).map(n=>{const c=reachCounts(),v=c[String(p.id)]||0,
    q=oth.slice().sort((x,y)=>c[String(y.id)]-c[String(x.id)])[0],o=q?c[String(q.id)]||0:0;
    return [rnName(n),v+" in Reach"+(q?" · "+(o>v?"behind ":o===v?"tied with ":"ahead of ")+esc(q.name)+(o===v?"":" ("+o+")"):"")];});
  return (got.length?'<div class="rn-got">Scored: '+got.map(esc).join(", ")+'</div>':'')+sec("Under way",way.concat(rnBuildRows(p)))+sec(rnName(sov)+" (still open)",par)+sec("When the game ends",end)+sec("Rivals ahead",riv);}

// the hover card's line about you: War / Truce / Treaties / Alliance / Vassal / mercenary, and what they did to you lately
function mcRelHTML(p){const me=meP();if(!me||sameP(me,p))return "";const x=effPair(me.id,p.id),L=[];
  if(x.household)L.push(isVassal(p.id)?"your Vassal":"your Suzerain");
  if(x.war)L.push('<b class="neg">At War</b>');if(+x.truce>0)L.push("Truce "+x.truce);if(x.trade)L.push(tradeOpen(x.ra,x.rb)?"Trade Agreement":"Trade Agreement (no route)");
  if(sameAlliance(String(me.id),String(p.id)))L.push("same Alliance");
  if(typeof hbPatron==="function"){if(sameP(hbPatron(p),me))L.push("your mercenary");if(sameP(hbPatron(me),p))L.push("your patron");}
  const hits=actsAt(me,[tTurn()-1,tTurn()]).filter(a=>a.pid===String(p.id)).slice(-3);
  return '<div class="mc-s"><span class="note">With you:</span> '+(L.length?L.join(" · "):'<span class="note">no Treaties</span>')+
    (hits.length?'<div class="mc-l">'+hits.map(a=>esc("Turn "+a.t+": "+a.act+" → you · "+a.out)).join("<br>")+'</div>':'')+'</div>';}
