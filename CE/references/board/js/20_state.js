// ---- state: multiplayer dashboard ----
function startDoms(){const u=+ST.Untested||1;return {Industry:u,Prowess:u,Piety:u,Cunning:u};}
// ---- Ages (AGES): starting Year + the Domain every player starts Rising in (null rising = each player picks) ----
const AGE_L=DATA.ages||[];
function ageRec(){return AGE_L.find(a=>a.name===D.age)||null;}
function ageRisingOf(p){const a=ageRec();if(!a)return "";return a.rising||((p&&p.board&&p.board.ageRising)||"");}
function startDomsFor(p){const o=Object.assign({},startDoms()),d=ageRisingOf(p);if(d)o[d]=Math.max(o[d]||0,RIS);return o;}
function startDomTotal(p){return DOMAINS.reduce((a,d)=>a+(startDomsFor(p)[d]||0),0);}
function curYear(){const a=ageRec();if(!a)return null;return (D.year0!=null?+D.year0:a.years[0])+(+D.yearsGone||0);}
// starting Year roll: normal over the Age's years, mean at RC.AGE_YEAR_ROLL_MEAN of the range, sd RC.AGE_YEAR_ROLL_SD of its span
function rollAgeYear(a){const lo=a.years[0],hi=a.years[1],w=hi-lo,z=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
  const m=RC.AGE_YEAR_ROLL_MEAN!=null?+RC.AGE_YEAR_ROLL_MEAN:0.5,sd=RC.AGE_YEAR_ROLL_SD!=null?+RC.AGE_YEAR_ROLL_SD:1/6;
  return Math.max(lo,Math.min(hi,Math.round(lo+w*m+z*w*sd)));}
function applyAgeStart(){D.players.forEach(p=>{p.board.domains=startDomsFor(p);});}
// EMPIRE_START_TIERS; highest tier is the capital
function startSettlements(){const t=(DATA.startTiers&&DATA.startTiers.length)?DATA.startTiers:["Town","Village","Hamlet"];
  const rank=x=>((DATA.settlements||{})[x]||{}).tier||0;let ci=0;t.forEach((x,i)=>{if(rank(x)>rank(t[ci]))ci=i;});
  return t.map((x,i)=>({id:i+1,tier:x,capital:i===ci}));}
function startSig(){return ((DATA.startTiers&&DATA.startTiers.length)?DATA.startTiers:["Town","Village","Hamlet"]).join(",");}
// a board still in its untouched starting state follows EMPIRE_START_TIERS if the data changes
function reseedIfPristine(b){if(!b)return false;const tiers=(b.settlements||[]).map(x=>x.tier).join(",");
  const pristine=!(b.turn>0)&&!(b.placed||[]).length&&!Object.keys(b.infra||{}).length&&!Object.keys(b.wonders||{}).length&&!(b.armies||[]).length
    &&(b.settlements||[]).every(x=>!(x.bt>0))&&(b.startSig==null||b.startSig===tiers);
  if(pristine&&tiers!==startSig()){b.settlements=startSettlements();b.startSig=startSig();return true;}
  if(b.startSig==null&&pristine)b.startSig=tiers;return false;}
function newBoard(){return {startSig:startSig(),placed:[],settlements:startSettlements(),infra:{},wonders:{},armies:[],
  treasury:(DATA.startTreasury||0),turn:0,autoNet:true,expanded:[],po:0,domains:Object.assign({},startDoms()),edicts:{},edictLog:{},edictTimers:{}};}
function newPlayer(i){const p={id:i,name:"Player "+i,color:PLAYER_COLORS[(i-1)%PLAYER_COLORS.length],board:newBoard()};p.board.domains=startDomsFor(p);return p;}
let D={players:[],active:0,view:"table",renown:1,theme:"court",themeV:2,
       map:{seed:"",cols:16,rows:12,markers:[]}};
D.players=[newPlayer(1)];
let S=null;                              // alias to active player's board
let tab="pursuit", activeTypes=new Set(), aid=1, pid=1, sid=1, activeSid=null, catOpen=new Set(), mid=1, mtool="Select";

// a board game page saved before the two games had their own keys: its save is copied over once, if it holds nothing only the RPG has
try{const k=gkey("renown_dash");if(k.endsWith("#bg")&&!WIKI_LOCAL&&localStorage.getItem(k)==null){const o=JSON.parse(localStorage.getItem("renown_dash")||"null");
  if(o&&o.players&&(o.started||o.players.some(p=>((p.board||{}).placed||[]).length))&&o.players.every(p=>{const b=p.board||{};
    return !Object.keys(b.infra||{}).length&&!Object.keys(b.wonders||{}).length&&(b.placed||[]).every(x=>(DATA.records||{})[x.name]);}))localStorage.setItem(k,JSON.stringify(o));}}catch(e){}
try{const d=JSON.parse(localStorage.getItem(gkey("renown_dash"))||"null");if(d&&d.players)D=d;}catch(e){}
// migrate single-board board3 -> player 1
try{
  if(!IS_BG&&D.players.length===1 && !D.players[0].board.placed.length){
    const old=JSON.parse(localStorage.getItem("renown_board3")||"null");
    if(old){D.players[0].board=Object.assign(newBoard(),old);}
  }
}catch(e){}
const RENAMED_INFRA={"Hitching Post":"Town Square","Garrison":"Barracks"};
function normalizeD(){
  try{(D.players||[]).forEach(p=>reseedIfPristine(p.board));}catch(e){}
  delete D.startDomains;                                   // "Starting universe" retired: new players start Untested (STANDING_THRESHOLDS)
  if(D.themeV!==2){if(!D.theme||D.theme==="pixel"||D.themeV!==1){D.theme="court";if(!D.shape||D.shape==="sharp")D.shape="soft";}D.themeV=2;}   // Court is the default look (Dec 31 2026): one-time switch for devices on the old default, Pixel
  D.theme=D.theme||"court"; D.shape=D.shape||"soft"; D.pursuitView=D.pursuitView||"cards";
  D.players=(D.players&&D.players.length)?D.players:[newPlayer(1)];
  D.players.forEach(p=>{p.board=Object.assign(newBoard(),p.board);
    const dm=p.board.domains||{},nd={};
    Object.keys(dm).forEach(k=>{const v=dm[k];nd[k]=typeof v==="number"?v:(STAND_THRESH[v]||0);});
    p.board.domains=nd; p.board.edicts=p.board.edicts||{};
    p.board.edictLog=p.board.edictLog||{}; p.board.edictTimers=p.board.edictTimers||{};
    // migrate legacy status dropdown: "Complete" -> one logged entry
    Object.keys(p.board.edicts).forEach(k=>{if(p.board.edicts[k]==="Complete"&&!(p.board.edictLog[k]||[]).length)p.board.edictLog[k]=[""];});
    p.board.edicts={};
    // renamed Infrastructure: carry saved pieces over to the new name
    (p.board.placed||[]).forEach(x=>{delete x.shut;});delete p.board.ishut;delete p.board.insolvent;delete p.board.insolv;delete p.board.booksLog;   // Shuttered is gone (Dec 24 2026)
    const inf=p.board.infra||{};Object.keys(RENAMED_INFRA).forEach(o=>{if(o in inf){const n=RENAMED_INFRA[o];inf[n]=inf[n]||inf[o];delete inf[o];}});
    dedupeIds(p.board);
    if(Array.isArray(p.board.facInfra))p.board.facInfra=p.board.facInfra.map(n=>RENAMED_INFRA[n]||n);});
  if(typeof D.renown!=="number")D.renown=1;
  if(D.active>=D.players.length)D.active=0;
  D.map=D.map||{seed:"",cols:16,rows:12,markers:[]}; D.map.cells=D.map.cells||{};
}
normalizeD();

// Settlements / Armies / Holdings saved with a repeated id (the old Settle / Muster + Empire "+" counter clash): the first keeps
// the id (and every map link / Holding pointing at it); each later copy gets a fresh one and shows up unlinked
function dedupeIds(b){["settlements","armies","placed"].forEach(f=>{const L=b[f]||[],seen=new Set();
  L.forEach(x=>{if(typeof x.id!=="number")return;if(seen.has(x.id))x.id=nextId(L);seen.add(x.id);});});}
function activeBoard(){return D.players[D.active].board;}
function reindex(){
  S=activeBoard();
  aid=1;pid=1;sid=1;
  S.armies=S.armies||[];S.placed=S.placed||[];S.settlements=S.settlements||[];
  S.armies.forEach(a=>{if(a.id>=aid)aid=a.id+1;});
  S.placed.forEach(p=>{if(p.id>=pid)pid=p.id+1;});
  S.settlements.forEach(s=>{if(s.id>=sid)sid=s.id+1;});
  const cp=S.settlements.find(x=>x.capital);activeSid=cp?cp.id:(S.settlements[0]?S.settlements[0].id:null);
}
(D.map.markers||[]).forEach(m=>{if(m.id>=mid)mid=m.id+1;});
reindex();

let PC={};                              // name -> count (derived, active board)
function pActive(p){return !(p.bt>0)&&!(p.dmg>0);}
// who Damaged a piece: {by,pid,act,camp,t} on a Holding (x.dmgBy) or Infrastructure (b.idmgBy[name]); cleared when Repaired
function dmgMark(src){return Object.assign({t:tTurn(),act:"Raze"},src);}
function dmgSrc(d){if(!d)return "";return (d.camp?"Bandit "+d.act+" (camp @ "+d.camp+")":d.act+" by "+(d.by||"?"))+", T"+d.t;}
function dmgSrcOf(b,x){return typeof x==="string"?dmgSrc((b.idmgBy||{})[x]):dmgSrc(x&&x.dmgBy);}
// can be built onto (Mastery Chain line, Ward rider host): no active Build Timer, and not Damaged unless under a Repair Timer
function chainOK(p){return !(p.bt>0)&&!(p.dmg>0&&!p.rep);}
// ---- ignorable flags: hidden while the same flag persists; shown again if it changes, or clears and returns ----
let IGN_N=0,IGN_DIRTY=false;
// S.ign[key] = [ignored texts]: several live flags may share one key (numbers stripped), so each keeps its own ignore
function ignHas(key,sig){const v=(S.ign||{})[key];return Array.isArray(v)?v.includes(sig):v===sig;}
function flagState(key,active,sig){S.ign=S.ign||{};
  if(!active){if(key in S.ign){delete S.ign[key];IGN_DIRTY=true;}return "off";}
  if(ignHas(key,sig)){IGN_N++;return "ignored";}
  if(key in S.ign&&!Array.isArray(S.ign[key])){delete S.ign[key];IGN_DIRTY=true;}   // changed since it was ignored → show again
  return "on";}
function ignBtn(key,sig){const b=document.createElement("button");b.className="ignb";b.textContent="ignore";
  b.title="Hide this flag until it changes, or clears and comes back";
  b.onclick=e=>{e.stopPropagation();S.ign=S.ign||{};const v=S.ign[key],L=Array.isArray(v)?v:(v!=null?[v]:[]);if(!L.includes(sig))L.push(sig);S.ign[key]=L;save();render();};return b;}
function ignNote(){const el=document.getElementById("ignNote");if(!el)return;
  el.innerHTML=IGN_N?' · '+IGN_N+' flag'+(IGN_N>1?'s':'')+' ignored <a href="#" id="ignShow">show</a>':'';
  const a=document.getElementById("ignShow");if(a)a.onclick=e=>{e.preventDefault();S.ign={};save();render();};
  if(IGN_DIRTY){IGN_DIRTY=false;save();}}
// ---- Pursuit unlock (Domain Standing) — flags only, never blocks ----
const ST_ORDER=["Untested","Rising","Established","Sovereign"];
function unlockStatus(n,b){b=b||S;const raw=((R[n]||{}).unlock_raw||"").trim();
  if(!raw||raw==="-"||raw==="\u2014")return {ok:true,toks:[],missing:[]};
  const dv=b.domains||{},rank=d=>ST_ORDER.indexOf(domBand(dv[d]||0)),toks=[];
  raw.split(/\s*[+,]\s*/).filter(Boolean).forEach(t=>{let m;
    if(m=t.match(/^(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)$/i)){const need=ST_ORDER.indexOf(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()),d=m[2][0].toUpperCase()+m[2].slice(1).toLowerCase();
      toks.push({t,ok:rank(d)>=need,why:d+" is "+domBand(dv[d]||0)});}
    else if(m=t.match(/^(\d+)\s+(Rising|Established|Sovereign)$/i)){const need=ST_ORDER.indexOf(m[2][0].toUpperCase()+m[2].slice(1).toLowerCase()),have=T_DOMS.filter(d=>rank(d)>=need).length;
      toks.push({t,ok:have>=+m[1],why:have+"/"+m[1]+" Domains at "+m[2]+"+"});}
    else toks.push({t,ok:null,why:"check manually"});});
  return {ok:toks.every(x=>x.ok!==false),manual:toks.some(x=>x.ok===null),toks,missing:toks.filter(x=>x.ok===false).map(x=>x.t+" ("+x.why+")")};}
// catalog search matches the engine id OR its display name (NAME_DISPLAY)
function nameHit(n,q){if(!q)return true;if(n.toLowerCase().includes(q))return true;const d=window.dispName?window.dispName(n):n;return d!==n&&d.toLowerCase().includes(q);}
function missTxt(list){return list.map(n=>{const q=(S.placed||[]).find(x=>x.name===n&&!pActive(x));
  return q?n+(q.bt>0?" (building, "+q.bt+")":" (damaged, "+q.dmg+")"):n;}).join("  +  ");}
function recomputePC(){PC={};S.placed.forEach(p=>{if(pActive(p)&&R[p.name])PC[p.name]=(PC[p.name]||0)+1;});}   // a saved Holding missing from the data (cut or renamed) counts for nothing instead of crashing
const BTM=DATA.buildTimers||{},TMR=DATA.timers||{};
const REPAIR_T=((TMR["Repair Timer"]||{}).default)||BTM.Repair||2;
// "Build Timer ±X" on your active Pursuits (Innate, or Mastery when earned) adjusts the default Build Timer of new
// Pursuits, Infrastructure, Wonders and Settlements (charter / upgrade); they stack; never below 0 (a Timer at 0 resolves immediately).
function buildTimerMod(){return timerMod("build_timer");}
function timerMod(cat){return withBoard(S,()=>{const have=new Set(Object.keys(PC)),{earned}=computeEarned(have);let mod=0;const src=[];
  Object.keys(PC).forEach(n=>{[["h:",true,""],["hm:",!!earned[n]," (M)"]].forEach(([k,on,tag])=>{if(!on)return;
    efxOf(k+n,cat).forEach(x=>{const v=(x[1]==="+"?1:-1)*(+x[2]);mod+=v;src.push(n+tag+" "+(v>0?"+":"\u2212")+Math.abs(v));});});});
  // Infrastructure and Wonders too (Aqueducts: Build Timer -1; Dec 5 2026)
  [["i:",S.infra],["w:",S.wonders]].forEach(([k,o])=>Object.keys(o||{}).filter(infraOn).forEach(n=>efxOf(k+n,cat).forEach(x=>{
    const v=(x[1]==="+"?1:-1)*(+x[2]);mod+=v;src.push(n+" "+(v>0?"+":"−")+Math.abs(v));})));
  return {mod,src};});}
function withBuildMod(base){if(!(base>0))return {t:base||0,base:base||0,mod:0,src:[]};const m=buildTimerMod();return {t:Math.max(0,base+m.mod),base,mod:m.mod,src:m.src};}
function pursuitBaseTime(n){const r=R[n]||{};if(r.build_time!=null)return r.build_time;const t=r.type;return t==="Power"?(BTM["Power Pursuit"]??BTM.Pursuit):t==="Monument"?(BTM["Monument Pursuit"]??BTM.Pursuit):(BTM.Pursuit||0);}
function infraBaseTime(n){if(WON[n])return BTM.Wonder||0;const i=INFRA[n];return i?(((BTM.Infrastructure||{})[i.tier])||0):0;}
// "Repair Timer ±X" stacks the same way on the Repair action's Timer (board b); at 0 the piece is Restored at once
function repairTime(b,base){return withBoard(b,()=>{const m=timerMod("repair_timer");return {t:Math.max(0,(base||REPAIR_T)+m.mod),mod:m.mod,src:m.src};});}
// "The Repair Timer of Holdings you Raze is N" (Syndicate Hub, trial RENOWN_ROOKERY, Dec 26 2026): kept on the Damaged piece (dmgBy.rt), for its owner's Repair
function razeRepair(o){return srcMatch(o.board,"raze_repair").filter(x=>+x.m[1]>REPAIR_T).sort((x,y)=>y.m[1]-x.m[1])[0]||null;}
function razeTime(o){const x=razeRepair(o);return x?+x.m[1]:REPAIR_T;}
function razeMark(o){const x=razeRepair(o);return x?{rt:+x.m[1],rtSrc:x.n}:{};}
function pursuitBuildTime(n){return withBuildMod(pursuitBaseTime(n)).t;}
function infraBuildTime(n){return withBuildMod(infraBaseTime(n)).t;}
function buildNote(base){const b=withBuildMod(base);return b.mod?" · Build Timer "+b.base+" → "+b.t+" ("+b.src.join(", ")+")":"";}
function settBaseTime(t){return BTM[t]??(((DATA.settlements||{})[t]||{}).build_time)??0;}
function settBuildTime(t){return withBuildMod(settBaseTime(t)).t;}
function itm(){S.itimer=S.itimer||{};S.idmg=S.idmg||{};S.facInfra=S.facInfra||[];}
function infraOn(n){itm();return !!(S.infra[n]||S.wonders[n])&&!(S.itimer[n]>0)&&!(S.idmg[n]>0);}
let CHECKIN_ACT=false;   // an action performed at the Turn 1 check-in counts as a Turn 1 action (Build Timers)
function checkinAct(f){CHECKIN_ACT=setupOn();try{return f();}finally{CHECKIN_ACT=false;}}
function gameStarted(){return (S.turn||0)>0||tBegun()||CHECKIN_ACT;}   // Turn 1 counts once its first phase has begun (Builds get Build Timers)
// ---- Gold log (Ledger): every Treasury change with its reason. tGold() records a change; changes made any other way (typing the
// Treasury, the ± buttons, an older client) are picked up by glogSync() as "adjusted" (quick successive ones merge) ----
const GLOG_MAX=150;
function glogTurn(){try{return tTurn();}catch(e){return 0;}}
function glogSea(){try{return curSeason();}catch(e){return "";}}
function glogPush(b,d,why){b.glog=b.glog||[];const t=glogTurn(),last=b.glog[b.glog.length-1],now=Date.now();
  if(why==="adjusted"&&last&&last.why==="adjusted"&&last.t===t&&now-(last.ts||0)<8000){last.d+=d;last.bal=+b.treasury||0;last.ts=now;if(!last.d)b.glog.pop();}
  else b.glog.push({t,s:glogSea(),d,why:String(why||""),bal:+b.treasury||0,ts:now});
  if(b.glog.length>GLOG_MAX)b.glog.splice(0,b.glog.length-GLOG_MAX);b.gseen=+b.treasury||0;}
function glogSync(b){if(!b)return;const t=+b.treasury||0;if(b.gseen==null){b.gseen=t;return;}if(t!==b.gseen)glogPush(b,t-b.gseen,"adjusted");}
// Insolvent (RULES › Insolvency; Dec 24 2026, designer): a Treasury below 0 at the end of the Season step sets Public Order to PO_MIN,
// even past a floor (Supreme Hierophant); the Bandit Mechanics / Insurrection step then finds it there. The Public Order step runs as usual.
function insolvent(b){return (+b.treasury||0)<0;}
function insolvencyCheck(p){const b=p.board;if(!b||!insolvent(b))return "";const p0=b.po||0;b.po=PO_MIN;b.insolvAt=tTurn();if(p0>PO_MIN)poFell(b);
  const owed=+b.treasury||0,wipe=!!RC.INSOLVENCY_WIPES_DEBT;if(wipe)tGold(b,-owed,"Insolvent: debt wiped");   // full game (Dec 24 2026, designer)
  return p.name+": Insolvent (Treasury "+owed.toLocaleString()+") — Public Order "+p0+" → "+PO_MIN+(wipe?", debt wiped":"");}
function tGold(b,d,why){d=Math.round(+d||0);if(!b||!d)return 0;glogSync(b);b.treasury=(+b.treasury||0)+d;glogPush(b,d,why);
  // Direct Recoup credits also trigger Black Market mastery. Envoy cost discounts
  // are handled where the Recoup is calculated because those are not credit entries.
  if(d>0&&/recoup/i.test(String(why||""))&&!/black market/i.test(String(why||""))){const recouper=D.players.find(p=>p.board===b);if(recouper)blackMarketReact(recouper,"Recoup");}
  return d;}
function boardOwnerName(b){const p=(D.players||[]).find(q=>q.board===b);return p?p.name:"";}
// One player's end-of-turn bookkeeping (treasury button and the Table's End turn share this).
// ---- Empire Phase, in rules order (RULES: The Turn › Empire Phase). Stages run per board; empirePhase() runs them
// across every board so realm-wide steps (Siege / Muster / Sack / Capture timers, Bandits, Extort) fall in sequence.
function empTimers(b){b.turn=(b.turn||0)+1;return tickTimers(b);}                        // Build, Repair
function empEconomy(b){const sn=seasonNet(b),net=Math.round(sn.net||0),g0=b.treasury||0;
  if(b.autoNet){const sea=curSeason(),part=[["Season income",Math.round(sn.base||0)],[sea+" (Season)",Math.round(sn.seasonal||0)],["Winter tax",Math.round(sn.tax||0)],["Trade",Math.round(sn.trade||0)],["Decline",-Math.round((sn.decline||0)-(sn.declineSupply||0))],["Decline Supply",-Math.round(sn.declineSupply||0)],["Supply",-Math.round(sn.supply||0)],["Upkeep",-Math.round(sn.upkeep||0)]];   // Dec 17 2026: Supply / Upkeep / Decline Supply named apart
    part[0][1]+=net-part.reduce((t,x)=>t+x[1],0);part.forEach(([k,v])=>tGold(b,v,k));}   // Winter tax, income, trade, upkeep (if auto-apply is on)
  return {sn,net,g0};}
// Extort step, after every Extort effect: check the Treasury for the Wealth Edict
function empEdicts(b){edictTick(b,"Wealth");}
function empPO(b,done){const m=boardMetrics(b),p0=b.po||0,fd=m.po||0,pm=poModTotal(b);let dpo=fd+pm;
  epRows(b).filter(r=>r.auto&&r.n>0).forEach(r=>done.push(r.k+": "+r.side[0].toUpperCase()+r.side.slice(1)+" +"+r.n+(r.desc?" ("+r.desc+")":"")));
  // each Doubt source (each Holding, each modifier) is one instance; it draws on the same per-turn first-Doubt slots as Doubt from actions (gainDoubt)
  const inst=(m.doubtL||[]).concat(poModRows(b).filter(r=>r.side==="doubt").map(r=>r.n)).filter(n=>n>0),fr=firstDoubtRed(b),sl=fdState(b,tTurn()).slots;
  let cut=0;const left=inst.map(n=>{const c=sl.length?Math.min(n,sl.shift()):0;cut+=c;return n-c;});
  if(cut>0){dpo+=cut;done.push("first Doubt −"+cut+" ("+fr.src.join(", ")+")");}
  b.po=applyPOFloor(b,Math.max(PO_MIN,Math.min(PO_MAX,p0+dpo)));edictTick(b,"Living Saints");
  doubtGold(b,left);
  {const L=(m.doubtL||[]).filter(n=>n>0).length;poModRows(b).filter(r=>r.side==="doubt"&&r.n>0).forEach((r,i)=>doubtGoldOwn(b,left[L+i],r.by));}
  duressMark(b,poModRows(b).filter(r=>r.side==="doubt"&&r.n>0&&r.by).flatMap(r=>r.by));   // Duress: who gave Doubt this step
  if(p0>PO_MIN&&(b.po||0)<=PO_MIN)poFell(b);duressTick(b);
  // "Gain +N per Faith|Doubt|Influence": this step's Faith and Doubt (after first-Doubt cuts), and the turn's Influence, every Season (designer, Dec 22 2026)
  const fg=(m.faith||0)+poModRows(b).filter(r=>r.side==="faith"&&r.n>0).reduce((a,r)=>a+r.n,0),dg=inst.reduce((a,n)=>a+n,0)-cut;
  [["faith",fg],["doubt",dg],["influence",influenceTotal(b)]].forEach(([k,n])=>{const g=fdGold(b,k,n);if(g)done.push(k[0].toUpperCase()+k.slice(1)+" +"+n+": +"+g.toLocaleString()+" gold");});
  return {fd,pm,p0};}
// "Armies and Garrisons within your Settlements gain Immune Strained" (Granary): an Army inside one of its owner's Settlements, or a Garrison
// "Immune Strained" on its own (Royal Pavilion): every Army and Garrison of its owner, everywhere (Dec 23 2026: it only saved the Initiative)
function immuneStrainIn(p,a){if(!p||!a)return null;{const m0=p.board&&srcMatch(p.board,"immune_strained")[0];if(m0)return m0.n;}const x=a.garrison?{q:p}:armyInside(p,a);if(!x)return null;   // whose Settlement it is decides
  const m=srcMatch(x.q.board,"immune_strain_home")[0];return m?m.n+(sameP(x.q,p)?"":" · "+x.q.name):null;}
// a Settlement under Siege gives its Armies and Garrison Strained (ruling); Granary-type Immune Strained, or a faction not affected by
// Besieged restrictions, prevents it. effStrained = what Strained means right now (Battle Init, Endurance regain, display).
function siegeStrains(p,a){if(!p||!a||besiegeExempt(p)||armyBesiegeExempt(p,a))return false;return a.garrison?(a.sid!=null&&siegeOn(p.id,a.sid)):armyBesieged(p,a);}
// an Army's Endurance never exceeds its Retinue's Endurance (no data effect raises that maximum yet)
function endMax(a){const rt=EQ.retinues[a&&a.retinue]||{};return rt.endurance!=null?+rt.endurance:Infinity;}
function capEnd(a){if(a)a.endurance=Math.min(endMax(a),a.endurance||0);return a;}
function effStrained(p,a){if(!a||immuneStrainIn(p,a))return false;return !!a.strained||siegeStrains(p,a);}
function empArmies(b){let regained=0,cleared=0;const pl=playerOfBoard(b),isc=!!pl&&srcHas(b,"immune_strain_siege");
  (b.armies||[]).forEach(a=>{if(isc&&a.strained){const sg=armySieging(pl,a);if(sg&&sg.kind==="siege")a.strained=false;}
    if(a.strained&&pl&&immuneStrainIn(pl,a))a.strained=false;
    if(pl&&siegeStrains(pl,a)&&!immuneStrainIn(pl,a))a.strained=true;if(!a.strained){a.endurance=(a.endurance||0)+EQ.endurance_regain;capEnd(a);regained++;}else cleared++;a.strained=false;
    delete a.sgStr;if(pl&&siegeStrains(pl,a)&&!immuneStrainIn(pl,a)){a.strained=true;a.sgStr=1;}});   // sgStr: Strained only by its Siege
  if(pl)garrisonsOf(pl).forEach(g=>{if(effStrained(pl,g))return;g.endurance=(g.endurance||0)+EQ.endurance_regain;capEnd(g);});   // Garrisons are Armies: they regain Endurance too
  return {regained,cleared};}
function endRow(b,done,ec,po,ar){return {turn:b.turn,net:ec.net,tax:ec.sn.tax,seasonal:ec.sn.seasonal,trade:ec.sn.trade,season:curSeason(),applied:!!b.autoNet,
  g0:ec.g0,g1:b.treasury||0,fd:po.fd,pm:po.pm,p0:po.p0,p1:b.po,done,regained:ar.regained,regain:EQ.endurance_regain,cleared:ar.cleared};}
// one board on its own (board view "End turn")
function boardEndTurn(b){const ar=empArmies(b),done=empTimers(b);{const p=playerOfBoard(b);if(p)musterTick(p).forEach(x=>done.push(x));}   // Rest Phase Recover, then the next Empire Phase
  const ec=empEconomy(b);empEdicts(b);const po=empPO(b,done);return endRow(b,done,ec,po,ar);}
// realm timers of the given types count down (Siege Timers don't in Winter)
// one realm-timer step: Siege Timers skip Winter (unless the besieger counts down in Winter) and count down twice for a siege_double besieger
function stepRealmTimer(x,w){if(x.type==="Convert Timer"&&x.tp!=null&&siegeOn(x.tp,x.sid))return;   // a Convert Timer waits while its Settlement is besieged (Dec 5 2026, designer)
  if(x.type==="Siege Timer"){if(w&&!siegeWinterOK(x))return;const n0=+x.n||0;if(x.n>0)x.n=Math.max(0,x.n-(siegeDoubleOK(x)?2:1));siegeFatigue(x,n0-(+x.n||0));siegeIncome(x,n0-(+x.n||0));return;}if(x.n>0)x.n--;}
// Siege income (Dec 20 2026, designer; Lay Siege text): each count-down step of a player's Siege Timer Extorts the besieged
// Settlement's Holding Income (its Pillage amount) for the besieger. Siege Works' Winter steps and Battery Park's double steps each collect.
// Dec 26 2026 (designer): with SEASONAL_ECONOMY siege_income_seasons (Board Game: Summer), only the count-downs of those Seasons do.
function siegePays(sea){const S=(seasonEcon()||{}).siege_income_seasons;return !S||S.includes(sea);}
const SG_INC=[];
function siegeIncome(t,steps){if(!(steps>0)||t.bandit||t.by==null||!siegePays(curSeason()))return;const q=pById(t.tp),by=pById(t.by),s=q&&settById(q,t.sid);if(!q||!by||!s)return;
  const nm=s.name||s.tier;for(let i=0;i<steps;i++){const amt=Math.max(0,Math.floor((settEcon(q,s)||{}).pillageBase||0));if(!amt)break;
    const g=extortGold({b:q.board},{b:by.board},amt,"Siege of "+nm);SG_INC.push(by.name+" besieges "+nm+" ("+q.name+"): extort "+g.toLocaleString()+(g<amt?" (of "+amt.toLocaleString()+")":""));}}
// Sacristy Redoubt: each count-down step of a Siege Timer on the defender's Settlement gives the sieging Army Fatigue +N
function siegeFatigue(t,steps){const q=pById(t.tp);if(!(steps>0)||!q)return;const n=srcMatch(q.board,"siege_fatigue").reduce((s,x)=>s+(+x.m[1]||0),0);if(!n)return;
  const hit=(a,pid)=>{if(a){a.fatigue=(a.fatigue||0)+n*steps;SG_ROUT.push({t,a,pid});}};
  if(t.bandit){const M=mapState(),ck=Object.keys(M.camps||{}).find(k=>M.camps[k].uid===t.bandit);hit(ck?banditArmy(M.camps[ck]):null);}
  else siegeForces(t).forEach(f=>hit(sideArmy(f).a,f.pid));}   // every Army in the Siege
// Dec 5 2026 (designer): Siege Fatigue Routs an Army outside a Battle once its modified Morale reaches the Rout value. A Routed
// Army is destroyed (Rout: Casualties equal to its remaining Retinues) and its Siege is broken, as in endBattle.
let SG_ROUT=[];
function siegeRouts(){const L=SG_ROUT;SG_ROUT=[];const out=SG_INC.splice(0),T=realmTimers(),M=mapState();   // Siege income messages first
  L.forEach(({t,a,pid})=>{if(!isRouted(a))return;const mv=effMorale(a),q=pById(t.tp),st=q&&settById(q,t.sid),where=st?(st.name||st.tier):(t.label||"a Settlement");
    if(t.bandit){const ck=Object.keys(M.camps||{}).find(k=>M.camps[k].uid===t.bandit);if(ck==null)return;const cp=M.camps[ck],hk=cp.home,home=hk&&M.camps[hk]&&M.camps[hk].out===cp.uid?M.camps[hk]:null;
      delete M.camps[ck];if(home)delete home.out;
      for(let i=T.length-1;i>=0;i--)if(T[i].bandit&&String(T[i].bandit)===String(t.bandit))T.splice(i,1);
      const msg="Siege Fatigue: the Bandit Army besieging "+(q?q.name+"'s ":"")+where+" Routs (Morale "+mv+"+) and is destroyed"+(home?"; its camp @ "+hk+" re-musters":"");
      bLog(msg,ck);if(q)noteAdd(q,msg);out.push(msg);return;}
    const by=pById(pid!=null?pid:t.by);if(!by||!(by.board.armies||[]).includes(a))return;const last=siegeForces(t).length<2;
    Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type==="Army"&&String(c.player)===String(by.id)&&String(c.aid)===String(a.id))delete M.cells[k];});
    by.board.armies=by.board.armies.filter(x=>x!==a);
    if(RC.WAR_WEARINESS_SIEGES&&q&&last){by.board.lossStreak=(+by.board.lossStreak||0)+1;q.board.lossStreak=0;}   // trial: the besieger lost the Siege
    D.bqueue=bq().filter(o=>![o.A,o.B].some(s=>s&&String(s.pid)===String(by.id)&&String(s.aid)===String(a.id)));
    siegeLeave(by.id,a.id);
    if(SEL&&String(SEL.pid)===String(by.id)&&String(SEL.aid)===String(a.id))SEL=null;
    const msg="Siege Fatigue: "+by.name+"'s "+armyName(a)+" besieging "+(q?q.name+"'s ":"")+where+" Routs (Morale "+mv+"+) and is destroyed — "+(last?"Siege broken":"the Siege goes on");
    noteAdd(by,msg);if(q)noteAdd(q,msg);out.push(msg);});
  return out;}
function tickRealm(types){const w=curSeason()==="Winter";realmTimers().forEach(x=>{if(types.includes(x.type))stepRealmTimer(x,w);});return siegeRouts();}
const TIMER_ORDER=["Build Timer","Repair Timer","Truce Timer","Siege Timer","Muster Timer","Sack Timer","Capture Timer"];
// Sabotage: "gains Blocked until the end of next turn" — set in turn T, gone when turn T+2's Empire Phase begins
// Blocked is one-shot (spent by the next Move), so nothing expires here any more; kept as the Empire Phase hook
function expireBlocks(){return [];}
function expireBlocksTimed(){const M=mapState(),out=[];Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.blocked&&c.blockedT!=null&&tTurn()-c.blockedT>=2){delete c.blocked;delete c.blockedT;out.push("Army @ "+k+": Blocked (Sabotage) ends");}});
  D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(a.blocked&&a.blockedT!=null&&tTurn()-a.blockedT>=2){delete a.blocked;delete a.blockedT;out.push(p.name+" · "+(a.label||("Army "+a.id))+": Blocked (Sabotage) ends");}}));
  Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k];if(cp.blocked&&cp.blockedT!=null&&tTurn()-cp.blockedT>=2){delete cp.blocked;delete cp.blockedT;out.push("Bandit Army @ "+k+": Blocked (Sabotage) ends");}});return out;}
// ar: each player's Rest Phase Recover result (restArmies, run by tEndTurn before the Season advances), for the turn report
function restArmies(){const ar={};D.players.forEach(p=>ar[p.id]=empArmies(p.board));return ar;}
// a Siege that ended at the Timers step frees its Armies: Strained set only by that Siege at the Rest Phase is removed
function unstrainLifted(){D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(a.sgStr&&!siegeStrains(p,a)){a.strained=false;delete a.sgStr;}}));}
function empirePhase(ar){ar=ar||{};const P=D.players,done={},log=[];P.forEach(p=>done[p.id]=[]);expireBlocks().forEach(x=>log.push(x));
  // 1. Timers, in order: Build, Repair (boards) · Truce, Siege (realm) · Muster (Armies) · Sack, Capture (realm) · any other realm timer
  P.forEach(p=>empTimers(p.board).forEach(x=>done[p.id].push(x)));wonderRace(done,log);tickRealm(["Build Timer","Repair Timer"]);
  // Truce Timers live on the treaty pairs (Peace Treaty): RULES › Timers counts them down here too
  // (Dec 2 2026: they only moved by the Realm panel's button, so a truce never ended on its own)
  Object.keys(diplo().pairs).forEach(k=>{const x=diplo().pairs[k];if(+x.truce>0){x.truce--;if(!x.truce){const nm=k.split("|").map(i=>(pById(i)||{}).name||("Player "+i));log.push("Truce ends: "+nm.join(" and "));}}});
  siegeTidy();tickRealm(["Truce Timer","Siege Timer"]).forEach(x=>log.push(x));
  P.forEach(p=>musterTick(p).forEach(x=>done[p.id].push(x)));tickRealm(["Muster Timer"]);
  tickRealm(["Sack Timer","Capture Timer"]);
  tickRealm(Object.keys(TMR).filter(k=>!TIMER_ORDER.includes(k)));
  // ... then resolve timers that reached 0
  resolveRealm().forEach(x=>log.push(x));
  // 2. Effects: Standing effects are live; its choices are made on the boards (Nov 30 2026: Endurance, Strained and
  // Sally Forth are the Rest Phase's, restOpen); a Siege that just ended frees its Armies; Sack keeps its Army Strained
  unstrainLifted();sackLocks();
  // 3. Season (Nov 30 2026: before the Bandits): this Season's income (in Winter, tax then the Winter bill; trade inside), its
  // Extorts, then the Edict check. Diverted gold (Destabilize / Intercept Caravan) is measured before income, credited after
  if(banditAuto())BST()._t=tTurn();
  const skims=banditSkims();   // Destabilize (bandit or player) / Intercept Caravan settle every Empire Phase, auto or not
  const ec={};P.forEach(p=>ec[p.id]=empEconomy(p.board));
  // "Whenever a player who isn't your Trade Partner receives Trade Income, they gain Doubt +N" (Corsair Haven)
  P.forEach(h=>srcMatch(h.board,"trade_doubt").forEach(x=>P.forEach(q=>{if(sameP(q,h)||tradeOpen(h.id,q.id)||!(Math.round(ec[q.id].sn.trade||0)>0))return;
    const g=gainDoubt(q.board,+x.m[1],undefined,[{pid:String(h.id),kind:srcKind(x.n)}]);log.push(q.name+": Doubt +"+x.m[1]+" ("+x.n+" · "+h.name+")"+(g<+x.m[1]?" — "+(+x.m[1]-g)+" reduced":""));})));
  // Sacred War (Dec 19 2026, designer): "While a Sacred War is active, the other player gains Doubt +2 in each Empire Phase"
  {const swN=(()=>{const a=(DATA.actions||{})["Sacred War"]||{},m=/the other player gains Doubt \+(\d+) in each Empire Phase/.exec((a.notes||[]).join(" "));return m?+m[1]:0;})();
  if(swN)P.forEach(h=>swDeclared(h).forEach(q=>{const n=swN,g=gainDoubt(q.board,n,undefined,[{pid:String(h.id),kind:"piety"}]);
    log.push(q.name+": Doubt +"+n+" (Sacred War · "+h.name+")"+(g<n?" — "+(n-g)+" reduced":""));}));}
  // 3 (cont.). Negotiate gold owed per turn (in Winter, the bill's last item: then the Suzerain's Extort), before the Extorts and the
  // Edict check, so the Wealth check counts gold already paid (Dec 5 2026, designer; was after the whole Empire Phase)
  negPayments();
  // 3 (cont.). Extorts ("In Spring: …" only in their Season; one effect resolving = one Extort: Black Market / Extort bonuses fire once per effect, when the step closes)
  extortGroup(()=>{runAutoExtort().forEach(x=>log.push(x));runLoans().forEach(x=>log.push(x));runPillage().forEach(x=>log.push(x));if(skims.length)creditSkims(skims).forEach(x=>log.push(x));provinceCampExtort().forEach(x=>log.push(x));});
  P.forEach(p=>empEdicts(p.board));   // ... then the Edict check
  P.forEach(p=>{const m=insolvencyCheck(p);if(m)log.push(m);});   // ... and the end of the Season step: a Treasury below 0 is Insolvent
  // 4. Host resolves Bandit Mechanics (after income: Bandits act on this Season's Treasuries)
  if(banditAuto())runBanditMechanics();
  delete BST()._t;
  // 5. Influence & Envoys: computed live from the new Era / Season
  // 6. innate Public Order modifiers (first Doubt reductions)
  const po={};P.forEach(p=>po[p.id]=empPO(p.board,done[p.id]));
  return {rows:P.map(p=>Object.assign({pid:String(p.id),name:p.name,color:p.color},endRow(p.board,done[p.id],ec[p.id],po[p.id],ar[p.id]))),log};}
function tickTimers(b){const done=[],pl=playerOfBoard(b),bs=sid=>!!pl&&settBesieged(pl,sid);
  (b.placed||[]).forEach(p=>{if(bs(p.sid))return;if(p.bt>0){p.bt--;if(!p.bt)done.push("built "+p.name);}if(p.dmg>0&&p.rep){p.dmg--;if(!p.dmg){delete p.rep;delete p.dmgBy;done.push("repaired "+p.name);}}});
  ["itimer","idmg"].forEach(k=>{const o=b[k]||{},rp=b.irep||{};Object.keys(o).forEach(n=>{if(k==="idmg"&&!rp[n])return;o[n]--;if(o[n]<=0){delete o[n];if(k==="idmg"){delete rp[n];if(b.idmgBy)delete b.idmgBy[n];}done.push((k==="itimer"?"built ":"repaired ")+n);}});});
  (b.settlements||[]).forEach(s=>{if(bs(s.id))return;if(s.bt>0){s.bt--;if(!s.bt)done.push(settFinish(pl,s));}});
  return done;}
// pursuit upkeep: PURSUIT_UPKEEP_BY_TYPE, else PURSUIT_UPKEEP_DEFAULT; faction pieces pay none
const PUP=DATA.pursuitUpkeep||{byType:{},def:0};
// faction "Your <Type>[ & <Type>] Pursuits|Holdings have Craft +N[ and cost no Upkeep]" (Luminous Court)
// or "Your Holdings which require <Domain> have Craft +N[ and cost no Upkeep]" (Luminous Court, current wording); has(name) = the bonus applies
function facTypeBonus(b){const fk="f:"+((b||{}).faction||""),m=hitOf(fk,"fac_type_bonus");
  if(m){const types=m[1].split(/\s*(?:&|,|\band\b)\s*/).map(x=>x.trim()).filter(Boolean);return {types,has:n=>types.includes((R[n]||{}).type),craft:+m[2],free:!!m[3]};}
  const d=hitOf(fk,"fac_dom_bonus");return d?{dom:d[1],has:n=>holdDom(n).toLowerCase()===d[1].toLowerCase(),craft:+d[2],free:!!d[3]}:null;}
function pursuitUpkeep(p){if(p.fac||!pActive(p)||NATURAL.has(p.name))return 0;   // faction, inactive (building / Damaged / repairing), or Natural
  {const tb=facTypeBonus(S);if(tb&&tb.free&&tb.has(p.name))return 0;}
  const r=R[p.name]||{};if(r.upkeep!=null)return r.upkeep;const t=r.type;return (PUP.byType&&t in PUP.byType)?PUP.byType[t]:(PUP.def||0);}
function withBoard(b,fn){const pS=S,pPC=PC;S=b;pcOf(b);const r=fn();S=pS;PC=pPC;return r;}
// a board's Holding counts, kept until its list of active Holdings changes (withBoard runs thousands of times a turn; nothing writes to PC)
const PC_KEEP=new WeakMap();
function pcOf(b){const L=b.placed,k=PC_KEEP.get(b);if(k&&k.n.length===L.length){let i=L.length;while(i--){const p=L[i];if(k.n[i]!==p.name||k.a[i]!==pActive(p))break;}if(i<0){PC=k.pc;return;}}
  recomputePC();PC_KEEP.set(b,{n:L.map(p=>p.name),a:L.map(pActive),pc:PC});}

// ---- persistence: server API (same-origin) with localStorage fallback ----
const API={online:null};
let TOKEN="";try{TOKEN=localStorage.getItem("renown_token")||"";}catch(e){}
async function apiFetch(method,path,body){
  try{
    const h={};if(body!==undefined)h["Content-Type"]="application/json";if(TOKEN)h["X-Renown-Token"]=TOKEN;
    const r=await fetch(API_BASE+path,{method,headers:h,body:body!==undefined?JSON.stringify(body):undefined});noteServerDate(r);
    if(r.status===401){setOnline(false);const t=document.getElementById("srvStat");if(t)t.textContent="unauthorized — check access token";return null;}
    if(!r.ok)throw 0;
    setOnline(true);
    const ct=r.headers.get("content-type")||"";
    return ct.includes("json")?await r.json():await r.text();
  }catch(e){setOnline(false);return null;}
}
function setOnline(ok){if(API.online===ok)return;API.online=ok;
  const el=document.getElementById("srvDot");if(el){el.style.background=ok?cvar("--income"):cvar("--dim2");}
  const t=document.getElementById("srvStat");if(t)t.textContent=ok?"server connected":"local cache (no server)";}
// ---- multi-client sync ----
// State splits into parts: "shared" (everything but per-browser UI keys + roster) and
// "board:<id>" per player. Only changed parts are written, each against the version it
// was based on; a stale write gets 409 and is 3-way merged. Polling pulls others' edits.
const LOCAL_KEYS=new Set(["active","view","theme","themeV","shape","pursuitView"]);
const POLL_MS=2500;
const SYNC={ready:false,rev:0,base:{},ver:{},pushing:false,dirty:false};
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function jeq(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function isObj(o){return o!==null&&typeof o==="object"&&!Array.isArray(o);}
// 3-way merge: keep local edits, take remote edits, numeric fields combine deltas
function merge3(b,l,r){
  if(jeq(l,b))return clone(r);
  if(jeq(r,b))return clone(l);
  if(isObj(l)&&isObj(r)){const out={},bb=isObj(b)?b:{};
    new Set([...Object.keys(l),...Object.keys(r),...Object.keys(bb)]).forEach(k=>{
      const v=merge3(bb[k],l[k],r[k]);if(v!==undefined)out[k]=v;});return out;}
  if(typeof l==="number"&&typeof r==="number"&&typeof b==="number")return r+(l-b);
  if(idList(l)&&idList(r)&&(b==null||idList(b))&&(l.length||r.length))return mergeIdList(b||[],l,r);
  return clone(l);
}
// Dec 13 2026: lists whose entries all carry an id (offers, deals, Armies…) merge entry by entry, so two devices adding at once keep
// both (before, the local list won whole: a Diplomacy offer sent from one device vanished). An id new on both sides with different
// contents keeps the local one, as before; an entry removed on one side and untouched on the other is removed.
// ids must be unique in the list: board.tbl.acts repeats an Envoy's id turn after turn, and merging it by id copied the last entry over
// the earlier ones (bug hunt, Dec 13 2026) — such a list merges the old way (the local list wins)
function idList(a){if(!Array.isArray(a)||!a.every(x=>isObj(x)&&x.id!=null))return false;const s=new Set(a.map(x=>String(x.id)));return s.size===a.length;}
function mergeIdList(b,l,r){const key=x=>String(x.id),B=new Map(b.map(x=>[key(x),x])),L=new Map(l.map(x=>[key(x),x])),Rm=new Map(r.map(x=>[key(x),x])),out=[];
  const ids=[...l.map(key),...r.map(key).filter(k=>!L.has(k))];
  ids.forEach(k=>{const bb=B.get(k),ll=L.get(k),rr=Rm.get(k);
    if(bb!==undefined){if(ll===undefined&&rr!==undefined){if(!jeq(rr,bb))out.push(clone(rr));return;}
      if(rr===undefined&&ll!==undefined){if(!jeq(ll,bb))out.push(clone(ll));return;}
      out.push(stMerge(bb,ll,rr,merge3(bb,ll,rr)));return;}
    out.push(clone(ll!==undefined?ll:rr));});
  return out;}
// Dec 13 2026 (two-device test): an offer accepted on one device while the other withdrew, declined or accepted the crossing one kept
// whichever status pushed last, though the accept had already applied its treaty / gold. When both sides change an entry's status at
// once, the one with effects wins: failed (Embassy) > accepted > anything else; otherwise the local side, as before.
const ST_RANK={failed:2,accepted:1};
function stMerge(b,l,r,m){if(!isObj(m)||!isObj(b)||!isObj(l)||!isObj(r))return m;const sb=b.status,sl=l.status,sr=r.status;
  if(sl===sr||sl===sb||sr===sb)return m;if((ST_RANK[sr]||0)>(ST_RANK[sl]||0))m.status=sr;return m;}
function splitD(){
  const parts={},shared={roster:{}};
  Object.keys(D).forEach(k=>{if(!LOCAL_KEYS.has(k)&&k!=="players")shared[k]=D[k];});
  D.players.forEach(p=>{shared.roster[String(p.id)]={name:p.name,color:p.color};parts["board:"+p.id]=p.board;});
  parts.shared=shared;return clone(parts);
}
function joinD(parts){
  const act=(D.players[D.active]||{}).id,sh=parts.shared||{};
  const preAct={};(D.players||[]).forEach(p=>{try{preAct[p.id]=actSnap(p.board);}catch(e){}});
  const preSh=JSON.stringify([D.renown,D.season]),preB=(D.battle||{}).id;
  Object.keys(D).forEach(k=>{if(!LOCAL_KEYS.has(k))delete D[k];});
  Object.keys(sh).forEach(k=>{if(k!=="roster")D[k]=clone(sh[k]);});
  const ids=Object.keys(sh.roster||{}).sort((a,b)=>(+a)-(+b));
  D.players=ids.map(id=>({id:isNaN(+id)?id:+id,name:sh.roster[id].name,color:sh.roster[id].color,
    board:clone(parts["board:"+id])||newBoard()}));
  normalizeD();
  if(preB&&D.view==="battle"&&!(D.battle||{}).id&&!(D.bqueue||[]).length)D.view="table";   // the other device finished the last Battle: back to the Realm page here too (Dec 28 2026)
  const ix=D.players.findIndex(p=>p.id===act);D.active=ix>=0?ix:Math.min(D.active||0,D.players.length-1);
  actJoin(preAct,preSh);
  undoRebase();
}
async function apiRaw(method,path,body){
  try{
    const h={};if(body!==undefined)h["Content-Type"]="application/json";if(TOKEN)h["X-Renown-Token"]=TOKEN;
    const r=await fetch(API_BASE+path,{method,headers:h,body:body!==undefined?JSON.stringify(body):undefined});noteServerDate(r);
    if(r.status===401){setOnline(false);const t=document.getElementById("srvStat");if(t)t.textContent="unauthorized — check access token";return null;}
    setOnline(true);
    return {status:r.status,json:await r.json().catch(()=>null)};
  }catch(e){setOnline(false);return null;}
}
// save() commits a mutation: chronicle diff, undo step, activity log, localStorage, debounced server push.
// render() never saves. A handler that changes D without calling save() is caught by saveIfDirty after the event.
let _saveT=null,_savedSig=null;
function save(){MVC=null;
  try{chronTick();}catch(e){}
  try{edictWatch();}catch(e){}
  try{dsAuditStale();}catch(e){}
  try{(D.players||[]).forEach(p=>glogSync(p.board));}catch(e){}
  undoRecord();if(!ACT.saving)actSchedule();
  try{_savedSig=JSON.stringify(D);localStorage.setItem(gkey("renown_dash"),_savedSig);}catch(e){}
  clearTimeout(_saveT);_saveT=setTimeout(push,400);
}
function saveIfDirty(){let s=null;try{s=JSON.stringify(D);}catch(e){return;}if(s!==_savedSig)save();}
{let t=null;const later=()=>{clearTimeout(t);t=setTimeout(saveIfDirty,60);};
  ["click","change","input","pointerup","keyup","drop"].forEach(ty=>document.addEventListener(ty,later));}
async function push(){
  if(!SYNC.ready)return;
  if(SYNC.pushing){SYNC.dirty=true;return;}
  SYNC.pushing=true;SYNC.dirty=false;
  try{
    for(let attempt=0;attempt<5;attempt++){
      const parts=splitD();let conflict=false;
      const keys=new Set([...Object.keys(parts),...Object.keys(SYNC.base)]);
      for(const k of keys){
        const del=!(k in parts);
        if(!del&&jeq(parts[k],SYNC.base[k]))continue;
        const res=del?await apiRaw("DELETE","/api/part/"+encodeURIComponent(k),{base:SYNC.ver[k]||0})
                     :await apiRaw("PUT","/api/part/"+encodeURIComponent(k),{data:parts[k],base:SYNC.ver[k]||0});
        if(!res)return;                                   // offline: localStorage still holds it
        if(res.status===200){
          if(del){delete SYNC.base[k];delete SYNC.ver[k];}
          else{SYNC.base[k]=parts[k];SYNC.ver[k]=res.json.version;}
        }else if(res.status===409){                       // someone wrote first: merge, retry
          const srv=res.json.data===null?undefined:res.json.data;
          const merged=mergePart(k,SYNC.base[k],del?undefined:parts[k],srv);
          if(merged&&srv&&k.startsWith("board:")&&srv.claim&&!jeq(srv.claim,(SYNC.base[k]||{}).claim))merged.claim=clone(srv.claim);   // first claim wins
          SYNC.base[k]=srv;SYNC.ver[k]=res.json.version;
          if(srv===undefined){delete SYNC.base[k];delete SYNC.ver[k];}
          const cur=splitD();if(merged===undefined)delete cur[k];else cur[k]=merged;
          joinD(cur);conflict=true;
        }
      }
      if(!conflict)break;
      reindex();render();
    }
  }finally{SYNC.pushing=false;if(SYNC.dirty)push();}
}
function editing(){const a=document.activeElement;
  return a&&!a.closest("#chatDock")&&(a.tagName==="TEXTAREA"||a.tagName==="SELECT"||(a.tagName==="INPUT"&&!["button","checkbox","radio","color","file"].includes(a.type)));}
async function poll(){
  if(!SYNC.ready||SYNC.pushing||editing())return;
  const res=await apiRaw("GET","/api/state?since="+SYNC.rev);
  if(!res||res.status!==200||!res.json||!res.json.changed)return;
  if(SYNC.pushing||editing())return;                  // user acted while request was in flight
  const j=res.json,cur=splitD();let touched=false;
  Object.keys(j.parts).forEach(k=>{const srv=j.parts[k];
    if(SYNC.ver[k]===srv.version)return;
    const m=mergePart(k,SYNC.base[k],cur[k],srv.data);
    SYNC.base[k]=clone(srv.data);SYNC.ver[k]=srv.version;
    if(!jeq(m,cur[k])){cur[k]=m;touched=true;}});
  Object.keys(SYNC.base).forEach(k=>{if(!j.keys.includes(k)){          // removed remotely
    const unchanged=jeq(cur[k],SYNC.base[k]);delete SYNC.base[k];delete SYNC.ver[k];
    if(unchanged&&k in cur){delete cur[k];touched=true;}}});
  SYNC.rev=j.rev;
  if(touched){joinD(cur);reindex();render();renderList();}
  if(!jeq(splitD(),SYNC.base))save();
}
function cvar(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim();}
function fmt(n){return (n>0?"+":"")+(Math.round(n)||0).toLocaleString();}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}

// ---- settlement / ward helpers ----
// a new Settlement under construction has no effects until built; an upgrade keeps its old tier (s.up = {to}) until its Build Timer ends
function settUnbuilt(s){return !!s&&s.bt>0&&!s.up;}
function unbuiltMeta(t){return Object.assign({},(DATA.settlements||{})[t]||{},{wards:0,tax_income:0,upkeep:0,muster_limit:0,reach:0,aura:0});}
function settMeta(sid){const s=S.settlements.find(x=>x.id===sid);if(!s)return null;if(settUnbuilt(s))return unbuiltMeta(s.tier);const m=DATA.settlements[s.tier],x=capWards(s);return x?Object.assign({},m,{wards:m.wards+x}):m;}
// NEW_ECON (Dec 23 2026): a capital, held by its charterer or captured, has CAPITAL_EXTRA_WARDS more Wards than its tier
function capWards(s){return s&&(s.capital||s.capOf!=null)?+RC.CAPITAL_EXTRA_WARDS||0:0;}
function hamletOn(){return !!(DATA.settlements||{}).Hamlet;}   // false with NEW_ECON: the game has no Hamlet
function pinSettCell(p,s){if(!p||!s)return;const k=settHex(p,s);if(k){const c=mapState().cells[k];if(c&&c.sid==null)c.sid=s.id;}}
function settExpand(p,s,nt){const t=gameStarted()?settBuildTime(nt):0;pinSettCell(p,s);if(t>0){s.up={to:nt};s.bt=t;}else s.tier=nt;}
function settFinish(p,s){if(!s.up)return "finished "+(s.name||s.tier||"settlement");
  const k=p?settHex(p,s):null,from=s.tier;s.tier=s.up.to;delete s.up;
  if(k){const c=mapState().cells[k];if(c){c.type=s.tier;c.sid=s.id;}}return "upgraded "+(s.name||from)+" → "+s.tier;}
function settTier(sid){const s=S.settlements.find(x=>x.id===sid);return s?s.tier:null;}
function occupants(sid){return S.placed.filter(p=>p.sid===sid);}
function hamletOK(name){return NATURAL.has(name);}   // Hamlets take Natural Pursuits only (riders included: a rider must be Natural too)
// SIMPLE: a Hamlet is started only by a Pursuit whose efficient list names "Hamlet"; anything else in a
// Hamlet must have one of its efficient parents there. Faction pursuits count as Natural.
function hamletRoot(name){return effLabel(name).some(e=>/^hamlet$/i.test(String(e)));}
// …and each Hamlet may hold RC.HAMLET_NATURAL_ROOTS other Natural Root (e.g. a Raw Material in its region; Nov 26 2026)
const hamNatRoot=n=>{const r=R[n]||{};return !!r.root&&NATURAL.has(n)&&!hamletRoot(n);};
function hamletFits(name,present){return hamletRoot(name)||effList(name).some(h=>present.has(h))||(hamNatRoot(name)&&[...present].filter(hamNatRoot).length<(+RC.HAMLET_NATURAL_ROOTS||0));}
// efficient forms CHAINS not branches: each pursuit hosts at most ONE efficient rider.
// exemptionsOf(occ): set of occupant ids that ride free (one rider per source), for an explicit occupant list.
// "efficient" may list several sources (efficient with ANY one of them). Each source hosts at most one rider;
// riders claim hosts newest-drop first (then oldest id), preferring the host they were dropped onto.
// A host with an active Build Timer carries no rider (a Damaged host under Repair still does); a Holding being added now
// (the id 1e9 placeholder) can't ride a Damaged host awaiting Repair (no Repair Timer) — one under a Repair Timer is fine.
// entries may name a Pursuit, or a group: "Natural" (any Natural Pursuit) or a Pursuit type ("Husbandry", "Raw Materials"…)
const EFF_CACHE={};
function effList(n){if(EFF_CACHE[n])return EFF_CACHE[n];const e=(R[n]||{}).efficient,raw=Array.isArray(e)?e:(e?[e]:[]),out=[];
  raw.forEach(x=>{if(R[x])out.push(x);
    else if(/^natural$/i.test(x))NAMES.filter(k=>NATURAL.has(k)).forEach(k=>out.push(k));
    else NAMES.filter(k=>R[k].type===x).forEach(k=>out.push(k));});
  return EFF_CACHE[n]=out.filter((x,i,a)=>x!==n&&a.indexOf(x)===i);}
function effLabel(n){const e=(R[n]||{}).efficient;return (Array.isArray(e)?e:(e?[e]:[]));}
function exemptionsOf(occ){
  const present=new Set(occ.filter(o=>!(o.bt>0)).map(o=>o.name)),unrep=new Set(occ.filter(o=>o.dmg>0&&!o.rep).map(o=>o.name)),taken={__by:{}},free=new Set();free.hostOf={};
  occ.filter(o=>effList(o.name).some(h=>h!==o.name&&present.has(h)))
     .sort((a,b)=>(b.ride||0)-(a.ride||0)||a.id-b.id)
     .forEach(o=>{const loops=h=>{let c=h,g=64;while(c&&g--){if(c===o.name)return true;const rid=taken.__by[c];c=rid!=null?free.hostOf[rid]:null;}return false;};
       const hs=effList(o.name).filter(h=>h!==o.name&&present.has(h)&&!taken[h]&&!loops(h)&&!(o.id===1e9&&unrep.has(h)));   // no riding something that (transitively) rides you
       const h=(o.rideOn&&hs.includes(o.rideOn))?o.rideOn:hs[0];if(!h)return;taken[h]=o.id;taken.__by[o.name]=o.id;free.add(o.id);free.hostOf[o.id]=h;});
  return free;
}
function wardExemptions(sid){ return exemptionsOf(occupants(sid)); }
function isFreeRider(p){ return p.sid!=null && wardExemptions(p.sid).has(p.id); }
// Dec 15 2026: a Settlement's Ward count, capped by its room on the map (wardRoomCap: Grassland within Range 1)
function wardCapOf(sid,n){const r=typeof wardRoomCap==="function"?wardRoomCap(sid):null;return r==null?n:Math.min(n,r);}
function wardUse(sid){ // {cap, used, free, typeBad}
  const meta=settMeta(sid), cap=meta?wardCapOf(sid,meta.wards):0, occ=occupants(sid), tier=settTier(sid);
  const exempt=exemptionsOf(occ);
  let typeBad=false;const badNames=[];
  if(SIMPLE){const present=new Set(occ.map(o=>o.name));occ.forEach(p=>{if(tier==="Hamlet"&&!hamletFits(p.name,new Set([...present].filter(x=>x!==p.name)))){typeBad=true;badNames.push(p.name);}});}
  else occ.forEach(p=>{ if(tier==="Hamlet"&&!hamletOK(p.name)){typeBad=true;badNames.push(p.name);} });
  const used=occ.filter(o=>!o.fac&&!exempt.has(o.id)).length;   // faction pieces take no Ward
  return {cap, used, free:cap-used, typeBad,badNames};
}
// a Holding that must ride a Mastery Chain parent (not a Root, and it names a chain parent the data knows)
function needsChain(n){const r=R[n]||{};return !r.root&&effList(n).length>0;}
// can pursuit `name` be placed into settlement sid?  simulate the resulting ward count,
// so adding a PARENT later (which lets an existing tile ride it) is allowed even when full.
function canPlace(name, sid){
  if(sid==null)return {ok:true};
  if(sid!=="faction"&&scopeOf(name)==="Settlement"&&!hamletRepeat(name,sid)&&occupants(sid).some(o=>o.name===name))return {ok:false,why:"one "+name+" per Settlement"};
  if(sid==="faction"){const sim=occupants("faction").concat([{id:1e9,name}]),ex=exemptionsOf(sim);
    return ex.has(1e9)?{ok:true,rider:true}:{ok:false,why:"not efficient with a free faction piece"};}
  const tier=settTier(sid);
  if((R[name]||{}).hamlet_only&&tier!=="Hamlet")return {ok:false,why:name+" can only be built in a Hamlet"};   // data HAMLET_ONLY (Manor House)
  const meta=settMeta(sid), cap=meta?wardCapOf(sid,meta.wards):0;
  const sim=occupants(sid).concat([{id:1e9,name}]);   // hypothetical (high id → existing riders keep their slot)
  const exempt=exemptionsOf(sim);
  if(tier==="Hamlet"){
    if(SIMPLE){if(!hamletFits(name,new Set(occupants(sid).map(o=>o.name))))return {ok:false,why:"Hamlets start with "+(NAMES.filter(hamletRoot).join(" / ")||"efficient-Hamlet Pursuits")+(+RC.HAMLET_NATURAL_ROOTS?" or "+RC.HAMLET_NATURAL_ROOTS+" other Natural Root":"")+"; others need an efficient parent there"};}
    else if(!hamletOK(name))return {ok:false,why:"Hamlets hold Natural Pursuits only"};}
  // only a Root takes an empty Ward: any other Holding must ride a free Mastery Chain parent in this Settlement
  if(needsChain(name)&&!exempt.has(1e9))return {ok:false,why:"no free "+(DATA.chainTerm||"Mastery Chain")+" parent here ("+effLabel(name).join(" / ")+") — only Roots take an empty Ward"};
  const used=sim.filter(o=>!o.fac&&!exempt.has(o.id)).length;
  if(used<=cap)return {ok:true, rider:exempt.has(1e9)};
  return {ok:false, why:"no free ward slot (efficient slot taken — chains, can't branch)"};
}

// Hamlets › special rule: a Hamlet may hold more than one of RC.HAMLET_REPEATABLE (exception to Settlement Scope)
function hamletRepeat(n,sid){return sid!=null&&settTier(sid)==="Hamlet"&&(RC.HAMLET_REPEATABLE||[]).includes(n);}
// Setup › Starting Holdings (pieces placed before Turn 1 carry .setup): RC.SETUP_CAPITAL_PICKS eligible Raw Material
// Holdings in the capital, RC.SETUP_HAMLET_PICKS in the Hamlet: a Holding efficient into a Hamlet while RC.SETUP_HAMLET_STARTER, else RC.SETUP_HAMLET_HOLDINGS
function setupHamletOK(n,sid){const r=R[n]||{};return !r.deprecated&&hamletRoot(n)&&canPlace(n,sid).ok&&pLegal(n,sid,legalCtx());}
function setupHamletOpts(ham){return !ham?[]:RC.SETUP_HAMLET_STARTER?NAMES.filter(n=>setupHamletOK(n,ham.id)):(RC.SETUP_HAMLET_HOLDINGS||[]).slice();}
const setupHamletLbl=()=>RC.SETUP_HAMLET_STARTER?"Hamlet Holding":(RC.SETUP_HAMLET_HOLDINGS||[]).join(" / ");
const setupPickLbl=()=>(RC.SETUP_PICK_TYPES||[]).length>1?"Root":"Raw Material";   // the Board Game takes every Root but SETUP_PICK_NOT
function setupRawOK(n,sid){const r=R[n]||{};return !r.deprecated&&(RC.SETUP_PICK_TYPES||["Raw Materials"]).includes(r.type)&&!!r.root&&canPlace(n,sid).ok&&pLegal(n,sid,legalCtx());}
function setupHoldFlags(){const f=[],HL=RC.SETUP_HAMLET_HOLDINGS||[],cap=capitalSett(),ham=S.settlements.find(s=>s.tier==="Hamlet");
  const nCap=+RC.SETUP_CAPITAL_PICKS||0,nHam=+RC.SETUP_HAMLET_PICKS||0,sp=S.placed.filter(q=>q.setup&&!q.fac&&q.sid!=null);
  const eligible=(q,sid)=>{const i=S.placed.indexOf(q);S.placed.splice(i,1);try{return setupRawOK(q.name,sid);}finally{S.placed.splice(i,0,q);}};   // as if it weren't there yet
  const eligibleH=(q,sid)=>{const i=S.placed.indexOf(q);S.placed.splice(i,1);try{return setupHamletOK(q.name,sid);}finally{S.placed.splice(i,0,q);}};
  sp.forEach(q=>{const s=S.settlements.find(x=>x.id===q.sid);if(!s)return;
    if(s.tier==="Hamlet"){if(RC.SETUP_HAMLET_STARTER?!eligibleH(q,s.id):!HL.includes(q.name))f.push("Setup: "+q.name+" in the Hamlet (starting Hamlet Holdings: "+setupHamletLbl()+")");}
    else if(s.capital){if(!eligible(q,s.id))f.push("Setup: "+q.name+" in "+(s.name||s.tier)+" isn't an eligible "+setupPickLbl()+" Holding");}
    else f.push("Setup: "+q.name+" outside the capital"+(hamletOn()?" and Hamlet":""));});
  const nc=cap?sp.filter(q=>q.sid===cap.id).length:0,nh=ham?sp.filter(q=>q.sid===ham.id).length:0;
  if(cap&&nc!==nCap)f.push("Setup: "+nc+"/"+nCap+" starting "+setupPickLbl()+" Holding"+(nCap===1?"":"s")+" in "+(cap.name||cap.tier));
  if(ham&&nh!==nHam)f.push("Setup: "+nh+"/"+nHam+" starting "+setupHamletLbl()+" in the Hamlet");
  return f;}
// ---- uniqueness + tier progression ----
const TIER_CHAIN=["Village","Town","City","Metropolis"];
function capitalSett(){return S.settlements.find(s=>s.capital)||null;}
function setCapital(id){S.settlements.forEach(s=>{s.capital=(s.id===id);});}
// ---- era / legality flags (ERAS caps; SETTLEMENTS notes) ----
function isCityPlus(t){return TIER_CHAIN.indexOf(t)>=TIER_CHAIN.indexOf("City");}
function dbActive(b){b=b||S;const out=[],dv=b.domains||{};[["Rising",RIS],["Established",EST],["Sovereign",SOV]].forEach(([t,th])=>
  DOMAINS.forEach(d=>{const e=DBOARD[d];if(e&&typeof e==="object"&&e[t]&&(dv[d]||0)>=th)out.push({dom:d,tier:t,name:String(e[t]).split(":")[0].trim(),text:String(e[t])});}));
  (b.placed||[]).filter(x=>x.name==="Studium Generale"&&pActive(x)&&!x.fac).forEach(x=>{const d=((b.tbl||{}).studiumEffects||{})[String(x.id)],e=DBOARD[d];if(d&&e&&e.Sovereign&&(dv[d]||0)<SOV&&!out.some(y=>y.dom===d&&y.tier==="Sovereign"))out.push({dom:d,tier:"Sovereign",name:String(e.Sovereign).split(":")[0].trim(),text:String(e.Sovereign),free:true,via:"Studium Generale",id:String(x.id)});});return out;}
// One-shot Standing actions ("Perform endorsed Build", "Perform a Muster or Reinforce Action" = the Muster action, which raises or Reinforces): armed when the Standing is reached,
// offered in the next Empire Phase, cleared when performed (standingPending[key] = {due: turn})
const STANDING_ACT_RE=/\bPerform endorsed (Build|Improve|Settle|Expand)\b|\bPerform (?:a )?(Move|Muster)(?: or Reinforce)? Action\b/i;
function standingKey(x){return "standing:"+(x.free?"studium:"+x.id:x.dom+":"+x.tier);}
function armStanding(p,d,old,next){if(!p||!(next>old))return;[["Rising",RIS],["Established",EST],["Sovereign",SOV]].forEach(([tier,th])=>{
  if(old>=th||next<th||!STANDING_ACT_RE.test(String((DBOARD[d]||{})[tier]||"")))return;
  const pt=PT(p);pt.standingPending=pt.standingPending||{};pt.standingPending[standingKey({dom:d,tier})]={due:tTurn()+1};});}
// Dec 12 2026: a Standing you start with (the Age's Rising Domain: Trade Secrets in the Age of Plenty) was offered only in the setup
// check-in, so a game begun straight away never got it. The first Empire Phase now arms any Standing action not yet used (once a game).
function armStartStandings(){(D.players||[]).forEach(p=>{const pt=PT(p);if(pt.startStandArmed)return;pt.startStandArmed=tTurn();
  const done=pt.holdingActs||{};dbActive(p.board).forEach(x=>{if(x.free||!STANDING_ACT_RE.test(String(x.text||"")))return;const k=standingKey(x);
    if(+done[k]||(pt.standingPending||{})[k])return;pt.standingPending=pt.standingPending||{};pt.standingPending[k]={due:tTurn()};});});}
// DOMAIN_BOARD "Max Settlements +1" / "Max Armies +1" (Dec 13 2026 wording; before: "May have an additional …") → +1 to the Era cap
const DB_CAP={cities:/additional City|Max Cities \+1/i,max_settlements:/additional Settlement|Max Settlements \+1/i,armies:/additional Army|Max Armies \+1/i};
function capBonus(k,b){const re=DB_CAP[k];return re?dbActive(b).filter(x=>re.test(x.text)):[];}
function eraCapBase(k){if(k==="cities"&&RC.ERA_REWORK)return null;const E=ERAS[currentEra()]||{};return typeof E[k]==="number"?E[k]:null;}   // ERA_REWORK: no City cap
function eraCap(k){const c=eraCapBase(k);return c==null?null:c+capBonus(k).length;}
// Settlements counted against Max Settlements: a Hamlet is part of its capital and doesn't count (Dec 5 2026, designer)
function settCount(b){return ((b||S).settlements||[]).filter(s=>s.tier!=="Hamlet").length;}
function capSrc(k){const b=capBonus(k);return b.length?" (+"+b.length+" "+b.map(x=>x.name).join(", ")+")":"";}
function cityCount(exceptId){return S.settlements.filter(s=>isCityPlus(s.up?s.up.to:s.tier)&&s.id!==exceptId).length;}
// can a settlement (id, or new when id==null) become tier t under the current Era?
function eraAllows(t,id){
  if(isCityPlus(t)&&!(id!=null&&isCityPlus(settTier(id)))){const c=eraCap("cities");
    if(c!=null&&cityCount(id)+1>c)return {ok:false,why:currentEra()+" allows "+c+" Cit"+(c===1?"y":"ies")+capSrc("cities")+(c===0?" — reach Ascension (Season "+((ERAS.Ascension||{}).renown||"?")+") first":"")};}
  if(t==="Metropolis"){const w=metroWhy(id);if(w)return {ok:false,why:w};}
  return {ok:true};
}
// SETTLEMENTS.Metropolis: "Capital only, requires Sovereign Industry" (Titan of Industry: "Your capital may Expand to a Metropolis").
// Dec 2 2026: only the after-the-fact check flagged it, so Expand offered Metropolis on every City and the AI took it (hb_base: Trusteki 3.1 a seat).
// Dec 5 2026 (designer): without them a Metropolis Expand can't be started at all ("" = allowed)
function metroWhy(id){
  if(((S.domains||{}).Industry||0)<SOV&&!dbActive(S).some(x=>x.dom==="Industry"&&x.tier==="Sovereign"&&x.free))return "Metropolis requires Sovereign Industry";
  if(id!=null){const s=S.settlements.find(x=>String(x.id)===String(id));if(s&&!s.capital)return "Metropolis: capital only";}
  return "";}
// flags that point at a rules section (rulebook anchors use the same slug as rules_payload)
const FLAG_RULE=[[/^Treasury negative|^Insolvent|^INSOLVENT/,"Insolvency"],[/^Settle:/,"Settling a Village"],[/Muster Field/,"Prowess Actions"]];
function rslug(t){return "rb-"+String(t).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
// Dec 13 2026 (designer): two devices accepting each other's crossing offers at once both stand (see stMerge) — flagged for the Duke,
// not undone: over the step's agreement limit, or two agreements with the same player.
function dsOverList(st,id,cap){const f=[];id=String(id);
  const ag=(st.offers||[]).filter(o=>(o.status==="accepted"||o.status==="failed")&&(o.from===id||o.to===id)),used=ag.length+(st.acts||[]).filter(a=>a.pid===id).length;
  if(used>cap)f.push(used+" agreements ("+cap+" allowed)");
  const by={};ag.forEach(o=>{const q=o.from===id?o.to:o.from;by[q]=(by[q]||0)+1;});
  Object.keys(by).forEach(q=>{if(by[q]>1)f.push(by[q]+" agreements with "+pname(q)+" (1 allowed)");});
  return f;}
// live, while the step is open (reads D.dstep: DS() would reset it)
function dsOverFlags(p){const st=D.dstep,me=String(p.id),out=[];
  if(st&&st.key===dsKey())dsOverList(st,me,st.cap!=null?st.cap:dsCap()).forEach(x=>out.push("Diplomacy: "+x+" this step"));
  (D.dsAudit||[]).filter(a=>a.pid===me&&a.t>=tTurn()-3).forEach(a=>out.push(a.msg));   // the end-of-step check, kept 4 turns
  return out;}
// the end-of-step check (designer, Dec 13 2026): once the step is over, look for duplicate / over-limit agreements once, note them to the
// players and keep them in D.dsAudit for the Duke's Inbox. Runs from DS() before a new step replaces it and from save() after the phase moves on.
function dsAudit(st){if(!st||st.audited||!(st.offers||[]).some(o=>o.status==="accepted"||o.status==="failed"))return;st.audited=true;
  const t=+String(st.key).split(":")[0]||tTurn(),cap=st.cap!=null?st.cap:dsCap(),L=[];
  D.players.forEach(p=>dsOverList(st,p.id,cap).forEach(x=>{const msg="Diplomacy check (turn "+t+"): "+p.name+" — "+x;L.push({t,pid:String(p.id),msg});noteAdd(p,"⚑ "+msg);}));
  if(L.length)D.dsAudit=(D.dsAudit||[]).concat(L).slice(-20);}
function dsAuditStale(){const st=D.dstep;if(st&&!st.audited&&st.key!==dsKey())dsAudit(st);}
function boardFlags(){
  const f=[],era=currentEra();
  const cc=cityCount(),cCap=eraCap("cities");if(cCap!=null&&cc>cCap)f.push("Cities "+cc+" / "+cCap+" allowed in "+era+capSrc("cities"));
  // Max Settlements (Dec 5 2026, designer): a Capture may take you over it, so being over isn't flagged here; Settle flags it (runSettle)
  {const pl=playerOfBoard(S);if(pl)(S.settlements||[]).forEach(st=>{const n=armiesInside(pl,st).length;if(n>1)f.push((st.name||st.tier)+": "+n+" Armies inside (1 allowed)");});}
  pendingOf(S).forEach(x=>f.push(x.act+" performed (turn "+x.turn+") — "+x.msg));
  const aCap=eraCap("armies");if(aCap!=null&&S.armies.length>aCap)f.push("Armies "+S.armies.length+" / "+aCap+" allowed in "+era+capSrc("armies"));
  if(!capitalSett())f.push("No capital set");
  {const me=playerOfBoard(S);if(me)dsOverFlags(me).forEach(x=>f.push(x));}
  if((S.treasury||0)<0)f.push("INSOLVENT (Treasury "+(+S.treasury).toLocaleString()+"): can't spend gold; below 0 at the end of the Season step sets Public Order to "+PO_MIN);
  {const me=playerOfBoard(S);if(me){charterFlags(me).forEach(x=>f.push(x));
    {const m=equipFlag(S);if(m)f.push(m);}
  if((S.armies||[]).some(a=>a.muster&&a.muster.n>0)&&!canMuster(S))f.push("Mustering without an active Muster Field");
    srcMatch(S,"no_alliance").forEach(x=>{if(D.players.some(q=>sameAlliance(String(q.id),String(me.id))))f.push(x.n+": can't be in an Alliance");});}}
  if(S.settlements.filter(s=>s.tier==="Metropolis").length>1)f.push("More than one Metropolis");
  {const nm=[...new Set(S.placed.filter(q=>scopeOf(q.name)==="Realm").map(q=>q.name).concat(Object.keys(S.wonders||{})))];
    nm.forEach(n=>{const h=realmHolder(n);if(h)f.push(n+": "+h.name+" also has it (Realm — one per game)");});
    S.settlements.forEach(s=>{const c={};occupants(s.id).forEach(o=>{if(scopeOf(o.name)==="Settlement"&&!hamletRepeat(o.name,s.id))c[o.name]=(c[o.name]||0)+1;});
      Object.keys(c).forEach(n=>{if(c[n]>1)f.push((s.name||s.tier)+": "+c[n]+"× "+n+" (one per Settlement)");});});
    const cnt={};S.placed.filter(q=>scopeOf(q.name)!=="Settlement"&&!(q.captured&&scopeOf(q.name)==="Empire")).forEach(q=>{cnt[q.name]=(cnt[q.name]||0)+1;});   // a captured copy may exceed Empire scope
    Object.keys(cnt).forEach(n=>{if(cnt[n]>1)f.push(cnt[n]+"× "+n+" (one per "+(scopeOf(n)==="Realm"?"game":"player")+")");});}
  factionFlags().forEach(x=>f.push(x));
  if(setupOn())setupHoldFlags().forEach(x=>f.push(x));
  {const n=exOwed(S).length+asNextSea(()=>{const T=exTargets(S);return extortSlots(S).filter(x=>!T[x.key]).length;});if(n)f.push("Extort: "+n+" target"+(n>1?"s":"")+" not chosen (Empire Phase ▸ Extort)");}
  (S.loanDefaults||[]).forEach(x=>{const t=loanTerms(S);f.push("Loan default (turn "+x.turn+"): "+pname(x.pid)+" — "+(t?t.def:"Declare War on them"));});
  {const me=playerOfBoard(S),pend=me?(PT(me).standingPending||{}):{};   // one-shot Standing actions: flagged only until performed or expired
    dbActive(S).forEach(x=>{const m=/(?:^|[.:]\s*)(Perform [^.]+)\./.exec(x.text),k=pend[standingKey(x)];if(m&&k&&k.due>=tTurn())f.push(x.name+" ("+x.tier+" "+x.dom+"): "+m[1]+(k.due>tTurn()?" (next Empire Phase)":""));});}
  {const pf=poFloor(S);if(pf&&(S.po||0)<pf.below)f.push("Public Order "+(S.po||0)+" below "+pf.src+" floor "+pf.to);}
  const m=S.settlements.find(s=>s.tier==="Metropolis");
  if(m&&!m.capital)f.push("Metropolis is not the capital (capital only)");
  if(m&&((S.domains||{}).Industry||0)<SOV&&!dbActive(S).some(x=>x.dom==="Industry"&&x.tier==="Sovereign"&&x.free))f.push("Metropolis without Sovereign Industry");
  S.settlements.forEach(s=>{const wu=wardUse(s.id);if(wu.typeBad)f.push(s.tier+": "+wu.badNames.join(", ")+(wu.badNames.length>1?" aren't":" isn't")+" Natural — Hamlets hold Natural Pursuits only");});
  S.settlements.forEach(s=>{const w=wardUse(s.id);if(w.free<0)f.push(s.tier+": "+(-w.free)+" ward(s) over cap");});
  Object.keys(S.infra).forEach(n=>{const st=infraReqStatus(INFRA[n]);if(!st.ok)f.push(n+": req unmet ("+st.missing.join(", ")+")");});
  Object.keys(S.wonders).forEach(n=>{const st=infraReqStatus(WON[n]);if(!st.ok)f.push(n+": req unmet ("+st.missing.length+" infra missing/invalid)");});
  planGoals(S).forEach(g=>{if(g.taken)f.push("Ambitions: "+g.taken);});   // a goal another player took (Realm Scope; this device's plan)
  {const wb=Object.keys(WON).filter(n=>wonderRacing(S,n));if(wb.length>1)f.push("Wonders "+wb.join(", ")+" building at once (one Wonder at a time)");}
  return f;
}
function onBoard(name){return S.placed.some(p=>p.name===name);}      // one of each name, anywhere
// Scope (rarity): Settlement = one per Settlement · Empire = one per player · Realm = one per game (placed or building counts)
function scopeOf(n){return ((R[n]||INFRA[n]||WON[n]||{}).scope)||"Empire";}
function realmHolder(n,b){b=b||S;return D.players.find(q=>q.board!==b&&!wonderRacing(q.board,n)&&((q.board.placed||[]).some(x=>x.name===n)||!!(q.board.infra||{})[n]||!!(q.board.wonders||{})[n]))||null;}
// Wonder races (Principle 14.3): a Wonder under its Build Timer doesn't take it, so several players may build it at once
function wonderRacing(b,n){return !!WON[n]&&!!(b.wonders||{})[n]&&(b.itimer||{})[n]>0&&!(b.facInfra||[]).includes(n);}
// one Wonder at a time per player: the Wonder of b (other than `except`) under its Build Timer, else null
function wonderBuilding(b,except){b=b||S;return Object.keys(WON).find(n=>n!==except&&(b.wonders||{})[n]&&(b.itimer||{})[n]>0&&!(b.facInfra||[]).includes(n))||null;}
function wonderStart(n,t){if(WON[n]&&t>0)(S.wstart=S.wstart||{})[n]=tTurn();}
// after Build Timers: of the builds that resolved, the earliest-started takes the Wonder and every other build of it is lost;
// if the earliest started on the same turn, each of those holds at Build Timer 1
// a Wonder finished outside the Timers step (a Build Timer cut to 0: Expedite, Eureka; Dec 18 2026): it finished first, so every
// other build of it is lost now (the sims found the same Wonder finished by up to four players this way)
function wonderTaken(p,n){if(!WON[n])return [];const out=[];D.players.forEach(q=>{if(sameP(q,p))return;const b=q.board;if(!(b.wonders||{})[n]||(b.facInfra||[]).includes(n))return;
  delete b.wonders[n];if(b.itimer)delete b.itimer[n];if(b.wstart)delete b.wstart[n];out.push(q.name+" · "+n+": build lost — "+p.name+" built it first");});
  if(p.board.wstart)delete p.board.wstart[n];return out;}
function wonderRace(done,log){Object.keys(WON).forEach(n=>{
  const P=D.players.filter(p=>(p.board.wonders||{})[n]&&!(p.board.facInfra||[]).includes(n)),fin=P.filter(p=>done[p.id].includes("built "+n));
  if(P.length<2||!fin.length)return;
  const st=p=>+((p.board.wstart||{})[n])||0,t0=Math.min(...fin.map(st)),lead=fin.filter(p=>st(p)===t0),sw=(a,x,y)=>{const i=a.indexOf(x);if(i>=0)a[i]=y;};
  if(lead.length>1){lead.forEach(p=>{p.board.itimer[n]=1;sw(done[p.id],"built "+n,n+": tied — Build Timer stays at 1");});
    log.push(n+": "+lead.map(p=>p.name).join(", ")+" tie — Build Timers stay at 1");}
  // a winner ends every other build; a tie ends only the later-started builds that also resolved
  (lead.length>1?fin:P).filter(p=>!lead.includes(p)).forEach(p=>{const b=p.board;delete b.wonders[n];if(b.itimer)delete b.itimer[n];if(b.wstart)delete b.wstart[n];
    const m=n+": build lost — "+(lead.length>1?lead.map(q=>q.name).join(", ")+" began first":lead[0].name+" built it first");sw(done[p.id],"built "+n,m);if(!done[p.id].includes(m))done[p.id].push(m);log.push(p.name+" · "+m);});
  if(lead.length===1&&lead[0].board.wstart)delete lead[0].board.wstart[n];});}
function scopeBlock(n,sid){const sc=scopeOf(n);
  if(sc==="Realm"){const h=realmHolder(n);if(h&&!clashFree(n))return n+": "+h.name+" has it (Realm — one per game)";}
  if(sc==="Settlement")return sid!=null&&!hamletRepeat(n,sid)&&occupants(sid).some(o=>o.name===n)?n+": already in this Settlement (one per Settlement)":"";
  if(R[n]&&onBoard(n))return n+" already on board (one per "+(sc==="Realm"?"game":"player")+")";
  return "";}
function nextTier(t){const i=TIER_CHAIN.indexOf(t);return i>=0&&i<TIER_CHAIN.length-1?TIER_CHAIN[i+1]:null;}
// place any Unplaced pursuits into free ward slots (called after adding/expanding a settlement)
function autoFill(){
  let moved=true;
  while(moved){
    moved=false;
    const unplaced=S.placed.filter(p=>p.sid==null);
    for(const p of unplaced){
      for(const s of S.settlements){
        const c=canPlace(p.name,s.id);
        if(c.ok){p.sid=s.id;moved=true;break;}
      }
    }
  }
}

