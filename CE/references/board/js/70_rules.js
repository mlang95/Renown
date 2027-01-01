// ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) =====================
// Every rules-text pattern the board acts on is matched once at build time; DATA.efx[source][id] = the hits, one
// [whole, group1, …] array per clause. Sources: h:<Holding> · hm:<Holding Mastery> · i:<Infra> · w:<Wonder> · f:/F:<Faction>.
// Per-clause rows: _once (once-per tracker), _cant (restrictions), _sp / _spo (Speed), _win (timing window).
// active sources of a board, in reading order: [{n, k}] (Holdings, Infrastructure, Wonders, faction)
function srcKeys(b){if(!b)return [];return withBoard(b,()=>{const L=[];
  Object.keys(PC).forEach(n=>L.push({n,k:"h:"+n}));
  Object.keys(S.infra||{}).filter(infraOn).forEach(n=>L.push({n,k:"i:"+n}));
  Object.keys(S.wonders||{}).filter(infraOn).forEach(n=>L.push({n,k:"w:"+n}));
  if(S.faction&&EFX["f:"+S.faction])L.push({n:S.faction,k:"f:"+S.faction});
  return L;});}
// every hit of registry pattern `id` on b's active pieces: [{n, m}] (m = [whole match, group1, …], a fresh copy)
// Nov 30 2026: "In Spring, Extort …" / "In Fall, you may perform Tithe …" fire only in that Season; text with no "In <Season>" always does
function inSeasonOK(t){const s=/\bIn (Spring|Summer|Fall|Winter)\b/i.exec(String(t||""));return !s||s[1].toLowerCase()===String(curSeason()).toLowerCase();}
function srcMatch(b,id){const out=[];srcKeys(b).forEach(x=>efxOf(x.k,id).forEach(m=>out.push({n:x.n,m:m.slice()})));return out;}
function srcHas(b,id){return srcMatch(b,id).length>0;}
// the same for b's active Standing effects (Domain board, earned or via Studium Generale): [{n, m}]; srcMatch leaves Standings out
function standingMatch(b,id){if(!b)return [];return dbActive(b).flatMap(x=>efxOf("s:"+x.dom+":"+x.tier,id).map(m=>({n:x.free?"Studium Generale · "+x.name:x.name,m:m.slice()})));}
function anyMatch(b,id){return srcMatch(b,id).concat(standingMatch(b,id));}
function armyCapOf(a){return +((EQ.retinues[(a||{}).retinue]||{}).max_size)||+RC.ARMY_MAX_RETINUES||+EQ.army_max||25;}
// "Each Empire Phase: one of your Armies Reinforces N Retinues" (High Quartermaster): once a turn per source, any of your Armies, anywhere;
// Retinues of its type, no cost or Muster Timer, up to its cap. Returns the Retinues added (0: used, no such Army, or full)
function startReinforce(p,key,aid,N){const pt=PT(p);pt.holdingActs=pt.holdingActs||{};if(+pt.holdingActs[key]===tTurn())return 0;
  const a=(p.board.armies||[]).find(x=>String(x.id)===String(aid));if(!a)return 0;const add=Math.max(0,Math.min(+N||0,armyCapOf(a)-(+a.count||0)));if(!add)return 0;
  a.count=(+a.count||0)+add;pt.holdingActs[key]=tTurn();noteAdd(p,key.replace(/^reinf:/,"")+": "+(a.label||("Army "+a.id))+" Reinforces "+add+" Retinues");return add;}
// per-clause rows of one kind (_once, _cant, _win) on b's active pieces: [{n, r}]
function srcRows(b,kind){const out=[];srcKeys(b).forEach(x=>efxOf(x.k,kind).forEach(r=>out.push({n:x.n,r})));return out;}

const NUMV=s=>parseInt(String(s).replace(/\s/g,"").replace("−","-"),10);
// players whose Reach is within range 1 of this player's Reach (Border)
function bordersOf(p){const M=mapState(),g=M.grid;if(!g||!p)return [];const own=reachOwners(M,g.width,g.height),mine=new Set(),by={};
  Object.keys(own).forEach(k=>own[k].forEach(id=>{(by[id]=by[id]||new Set()).add(k);if(String(id)===String(p.id))mine.add(k);}));
  return D.players.filter(q=>!sameP(q,p)&&by[q.id]&&[...by[q.id]].some(k=>mine.has(k)||hexNb(k).some(n=>mine.has(n))));}
// ---- Public Order: caps and floors from text ("can't exceed N", "would ever be less than N set it to M") ----
function poCap(b){const c=srcMatch(b,"po_cap").map(x=>+x.m[1]);return c.length?Math.min(...c):null;}
function poTextFloor(b){const f=srcMatch(b,"po_floor");
  return f.length?f.map(x=>({src:x.n,kind:"floor",below:+x.m[1],to:+x.m[2]})).reduce((a,x)=>x.to>a.to?x:a):null;}
// ---- Siege Timer modifiers from text ----
function siegeTextMods(def,att){const rows=[],own=(((DATA.siege||{}).calculus||{})["Lay Siege"]||{}).settlement_sources||[];   // own: counted only in the Settlement it's in (Citadel, unless CITADEL_ALL)
  if(def){srcMatch(def.board,"siege_def_plus").filter(x=>!own.includes(x.n)).forEach(x=>rows.push({src:x.n+" (defender)",val:+x.m[1]}));
    withBoard(def.board,()=>dbActive(def.board).forEach(x=>efxOf("s:"+x.dom+":"+x.tier,"siege_def_plus").forEach(m=>rows.push({src:x.name+" (defender)",val:+m[1]}))));   // Standings: Grand Architect, Titan of Industry (Dec 25 2026)
    srcMatch(def.board,"siege_def_po")
      .forEach(x=>{if((def.board.po||0)>=+x.m[1])rows.push({src:x.n+" (PO "+x.m[1]+"+)",val:+x.m[2]});});
    if(att)srcMatch(def.board,"siege_def_lower").forEach(x=>{const v=q=>+((q.board.domains||{})[x.m[1]])||0;if(v(att)<v(def))rows.push({src:x.n+" ("+att.name+"'s lower "+x.m[1]+")",val:+x.m[2]});});}
  if(att)srcMatch(att.board,"siege_att_minus").forEach(x=>rows.push({src:x.n+" (besieger)",val:-x.m[1]}));
  const noWalls=att?srcMatch(att.board,"siege_ignore_walls").map(x=>x.n):[];
  return {rows,noWalls};}
function siegeWinterOK(t){const by=pById(t.by);return !!by&&srcHas(by.board,"siege_winter");}
function siegeDoubleOK(t){const by=pById(t.by);return !!by&&srcHas(by.board,"siege_double");}   // Battery Park: the besieger's Siege Timers count down twice each turn
// Wavering Devotion: while your Public Order is below FAITH_FICKLE_PO your Piety Envoys (Edicts) may only perform Hold Rites (Immune Wavering
// Devotion: Plague Pit). Dec 12 2026 (designer): it no longer stops Piety Envoys, and touches nothing else (the Piety Phase's action, other
// Envoys' "instead" actions are free); pfHardFlags blocks the other actions. Returns why, or "".
// "You can't send <Domain> Envoys" (Heritage)
function envoyBlocked(p,dom){if(!p)return "";const c=srcMatch(p.board,"cant_send_envoy").find(x=>x.m[1].toLowerCase()===String(dom).toLowerCase());if(c)return c.n+": can't send "+dom+" Envoys";return "";}
const WAVER_ACT="Hold Rites";
function waverBlocks(p,a,E){if(E&&(E.standingAction||E.standingSource||/^BASILICA:/.test(String(E.id))))return false;   // Wavering Devotion limits your Piety Envoys, not an action a Holding or Standing gives (Dec 25 2026, designer: Eternal Sepulchre's free Spread Truth works below 0)
  return (!E||(E.dom==="Piety"&&!E.council))&&actDom(a)==="Piety"&&a!==WAVER_ACT&&!!pietyBlocked(p);}
function pietyBlocked(p){if(RC.FAITH_FICKLE_PO==null||!p||srcHas(p.board,"wavering_immune"))return "";const po=+p.board.po||0;
  return po<+RC.FAITH_FICKLE_PO?"Wavering Devotion: Public Order "+po+" is below "+RC.FAITH_FICKLE_PO+" — "+WAVER_ACT+" only":"";}
// ---- action restrictions & riders (shown as flags; hard restrictions are enforced after game start) ----
function actRestrict(owner,action,target){const a=(DATA.actions||{})[action]||{},out=[];
  if(action==="Declare War"&&typeof isHB==="function"){if(isHB(owner))out.push(HB_NAME+": can't Declare War");if(target&&isHB(target))out.push(target.name+" ("+HB_NAME+"): can't be the target of Declare War");}
  const hit=(c)=>{const lc=c.toLowerCase();return lc.includes(action.toLowerCase())||(a.domain&&new RegExp("\\b"+a.domain+" actions","i").test(c));};
  // each clause of a "can't …" list on its own; "build Holdings that require <Standing>" limits which Holdings (pLegal), not the Build action
  srcRows(owner.board,"_cant").forEach(x=>{String(x.r).split(/,\s*(?:or\s+)?|\s+or\s+(?=(?:perform|build|enter|declare|sign|target)\b)/i).map(c=>c.trim()).filter(Boolean)
    .forEach(c=>{if(/^(?:build|pursue)\s+(?:Holdings|Pursuits)\s+(?:that|which)\s+require/i.test(c))return;if(hit(c))out.push(x.n+": can't "+c);});});
  if(target&&a.domain==="Industry"){const bs=(target.board.settlements||[]).filter(s=>settBesieged(target,s.id));
    if(bs.length)out.push(target.name+": "+bs.map(s=>s.name||s.tier).join(", ")+" besieged — Industry actions can't target "+(bs.length>1?"them":"it"));}
  if(target)srcMatch(target.board,"cant_target").forEach(x=>{if(x.m[1].toLowerCase().includes(action.toLowerCase()))out.push(target.name+" ("+x.n+"): can't be targeted by "+action);});
  if(target){const h=facHit(target.board,"cant_on_you");if(h&&h[1].toLowerCase().includes(action.toLowerCase()))out.push(target.name+" ("+target.board.faction+"): can't be targeted by "+action);}
  D.players.forEach(q=>{if(sameP(q,owner)||!sameAlliance(String(q.id),String(owner.id)))return;const h=facHit(q.board,"ally_cant");
    if(h&&h[1].toLowerCase().includes(action.toLowerCase()))out.push(q.name+" ("+q.board.faction+"): your Alliance can't perform "+action);});
  return out;}
function actRiders(owner,action,target){const a=(DATA.actions||{})[action]||{},dom=a.domain||"",out=[];
  srcMatch(owner.board,"rider_extra").forEach(x=>{if(x.m[2].toLowerCase()===dom.toLowerCase()||/piety actions cause/i.test(x.m[1])&&dom==="Piety")out.push(x.n+": "+x.m[1]);});
  if(dom==="Piety")D.players.forEach(p=>srcMatch(p.board,"piety_extra_doubt").forEach(x=>out.push(x.n+" · "+p.name+": +"+x.m[1]+" Doubt where it gives Doubt")));
  srcMatch(owner.board,"rider_your_extra").forEach(x=>{if(x.m[2].toLowerCase()===dom.toLowerCase())out.push(x.n+": "+x.m[1]);});
  srcMatch(owner.board,"basilica_amp").forEach(x=>{if(x.m[1].toLowerCase()===dom.toLowerCase())out.push(x.n+": Faith +"+x.m[2]+" more where it gives Faith, Doubt +"+x.m[3]+" more where it gives Doubt");});
  srcMatch(owner.board,"no_envoy_cost").forEach(x=>{if(x.m[1].toLowerCase()===dom.toLowerCase())out.push(x.n+": no cost");});
  D.players.forEach(q=>srcMatch(q.board,"doubt_all_plus_t").forEach(x=>out.push(q.name+" · "+x.n+": "+x.m[1])));
  if(/gains? Doubt/.test(String(a.effect||""))||(dom==="Cunning"&&+RC.CUNNING_DOUBT))D.players.forEach(q=>{if(!alliedP(q,owner))srcMatch(q.board,"doubt_absolve_t").forEach(x=>out.push(q.name+" · "+x.n+": "+x.m[1]+" on "+owner.name));});
  if(target){srcMatch(target.board,"doubt_target_minus_t").forEach(x=>{if(!x.m[2]||x.m[2].toLowerCase()===dom.toLowerCase())out.push(target.name+" · "+x.n+": "+x.m[1]);});
    srcMatch(target.board,"doubt_backlash_t").forEach(x=>out.push(target.name+" · "+x.n+": "+x.m[1]));}
  return [...new Set(out)];}

// ===================== ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS =====================
function settById(p,sid){return (p.board.settlements||[]).find(s=>String(s.id)===String(sid))||null;}
// Settlements & allied armies inside them ignore "Settlements being Besieged" restrictions (Office of Works)
function besiegeExempt(p){return srcHas(p.board,"besiege_exempt");}
function settBesieged(p,sid){return sid!=null&&siegeOn(p.id,sid)&&!besiegeExempt(p);}
// the live Siege (or Sack) this Army is conducting
function armySieging(p,a){return realmTimers().find(t=>t.kind==="siege"?siegeHas(t,p.id,a.id):t.kind==="capture"&&siegeLeads(t,{pid:p.id,aid:a.id}))||null;}
// an Army inside (range 0) a Settlement under Siege
function armyBesieged(p,a){return (a.sid!=null&&siegeOn(p.id,a.sid))||(!!a.inAlly&&siegeOn(a.inAlly.pid,a.inAlly.sid));}
function armyStateTags(p,a){const t=[];
  {const x=armyInside(p,a);if(x)t.push({k:"in",txt:"In "+(x.s.name||x.s.tier)+(sameP(x.q,p)?"":" ("+x.q.name+")")});else if(a.sid!=null)t.push({k:"in",txt:"In ?"});}
  const sg=armySieging(p,a);if(sg)t.push({k:"sieging",txt:(sg.kind==="capture"?"Capturing":"Laying Siege")+" — "+(sg.label||"")+
    (srcHas(p.board,"immune_strain_siege")&&sg.kind==="siege"?" · Immune Strained":"")});
  if(armyBesieged(p,a)){t.push({k:"besieged",txt:"Besieged"+(armyBesiegeExempt(p,a)?"":" · Blocked except Sally Forth")});
  }
  {const im=immuneStrainIn(p,a);if(im)t.push({k:"note",txt:im+": Immune Strained"});}
  return t;}
// Held: can't Move at all while it lasts — inside a besieged Settlement (except to Sally Forth). Not Blocked.
function armyHeld(p,a){return armyBesieged(p,a)&&!armyBesiegeExempt(p,a);}
// Blocked (Dec 31 2026, designer): the Army can't Intercept; its next Prowess action fails and so do its others that turn; it ends with that turn
// (on the Army, or its map piece from Sabotage). blockOn = the turn it first made an action fail, as text (two devices' numbers add up).
// "Gain Immune Blocked" (Baggage Train): the player's Armies never have it.
function armyBlocked(p,a){if(immuneBlocked(p))return false;if(a.blocked&&!blockOver(a))return true;const k=armyHex(p,a);return cellBlocked(p,k?mapState().cells[k]:null);}
function immuneBlocked(p){return !!p&&!!p.board&&srcHas(p.board,"immune_blocked");}
function cellBlocked(p,cell){return !!(cell&&cell.type==="Army"&&cell.blocked)&&!immuneBlocked(p);}
function blockOver(x){return !!x.blocked&&x.blockOn!=null&&+x.blockOn<tTurn();}
function blockTried(x){return !!x&&!!x.blocked&&x.blockOn!=null&&+x.blockOn===tTurn();}   // it already made an action fail this turn
function blockEnd(x){delete x.blocked;delete x.blockedT;delete x.blockOn;whyEnd(x,"blocked");}
function blockTxt(x){return "Blocked: can't Intercept; "+(blockTried(x)?"its Prowess actions fail until this turn ends":"its next Prowess action fails, and its others that turn");}
// a turn has ended: Blocked ends on every Army and Bandit Army whose actions it made fail
function blockedEnds(){const M=mapState(),out=[];D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(blockOver(a)){blockEnd(a);out.push(p.name+" · "+(a.label||("Army "+a.id))+": Blocked ends");}}));
  Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k];if(blockOver(cp)){blockEnd(cp);out.push("Bandit Army @ "+k+": Blocked ends");}});return out;}
// a Blocked Army tries a Prowess action: it fails, and Blocked now ends with this turn
function blockedMoveFails(p,a,act){const k=armyHex(p,a),c=k?mapState().cells[k]:null,again=blockTried(a);
  if(c&&c.type==="Army"&&c.blocked){if(!a.blocked&&whyOf(c,"blocked"))(a.why=a.why||{}).blocked=whyOf(c,"blocked");blockEnd(c);}
  a.blocked=true;a.blockOn=String(tTurn());delete a.blockedT;
  const msg=p.name+": "+(a.label||("Army "+a.id))+"'s "+(act||"Move")+" fails (Blocked)"+(again?"":", and so do its other Prowess actions this turn");noteAdd(p,msg);flash(msg);}
// Dec 31 2026 (designer): "blocked should stop the next prowess action", a Battle, Siege, Pillage or Reinforce from where it stands too
// (was: only an action that Moved it), and all its others that turn. c = the action being performed. True = it failed
function blockedFails(c,a,act){if(!a||!armyBlocked(c.o,a))return false;blockedMoveFails(c.o,a,act);c.log((a.label||("Army "+a.id))+"'s "+act+" fails (Blocked)");return true;}
// ---- Garrisons: local Armies inside each Settlement while Garrison Infrastructure is active ----
// sizes: each Settlement tier's Garrison value (SETTLEMENTS garrison)
function garrisonSizes(){const SET=DATA.settlements||{},o={};Object.keys(SET).forEach(t=>{if(+SET[t].garrison>0)o[t]=+SET[t].garrison;});return o;}
function hasGarrisons(b){if(RC.INFRA_ON===false)return !!RC.INFRA_GARRISONS;return withBoard(b,()=>Object.keys(S.infra||{}).some(n=>infraOn(n)&&!!hitOf("i:"+n,"garrison")));}
// all Garrisons share one Retinue type and equipment
function garrisonGear(b){b.garrison=b.garrison||{retinue:"Levy",weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None"};return b.garrison;}
// Dec 31 2026 (designer): "new armies / garrisons should default to currently existing loadouts you're using rather than bare bones" — the
// loadout most of the player's Armies carry (a tie: the larger Army, then the newer one), else the Garrisons'; null = only the starting gear so far
const KIT_KEYS=["weapon","ranged","armor","shield","weapon2h","ranged2","b2h"];
function kitOf(a){const k={retinue:a.retinue||"Levy"};KIT_KEYS.forEach(x=>{if(a[x]!==undefined&&a[x]!==null)k[x]=a[x];});return k;}
function kitBare(a){return (a.retinue||"Levy")==="Levy"&&(a.weapon||"Farm Tools")==="Farm Tools"&&(a.armor||"Cloth")==="Cloth"&&["ranged","shield","weapon2h","ranged2"].every(x=>!a[x]||a[x]==="None"||a[x]==="null");}
function kitInUse(b){const G={};(b.armies||[]).forEach((a,i)=>{if(kitBare(a))return;const z=kitOf(a),id=["retinue"].concat(KIT_KEYS).map(x=>{const v=z[x];return !v||v==="null"?"None":String(v);}).join("|"),g=G[id]=G[id]||{z,n:0,big:0,i};g.n++;g.big=Math.max(g.big,+a.count||0);g.i=i;});
  const g=Object.values(G).sort((x,y)=>y.n-x.n||y.big-x.big||y.i-x.i)[0];return g?Object.assign({},g.z):b.garrison&&!kitBare(b.garrison)?kitOf(b.garrison):null;}
// a person's Garrisons carry that loadout until they're equipped by hand (own); AI seats equip their own
function garrisonFollow(p){const b=p.board,g=garrisonGear(b);if(RC.ONE_RETINUE||SG||aiOn(p)||g.own||(!g.auto&&!kitBare(g))||(D.battle&&D.battle.id))return;
  const k=(b.armies||[]).some(a=>!kitBare(a))?kitInUse(b):null;if(!k)return;KIT_KEYS.forEach(x=>{if(k[x]===undefined)delete g[x];});Object.assign(g,k);g.auto=1;}
// ONE_RETINUE (Dec 23 2026, designer): all of a player's Armies and Garrisons share one Retinue type and the same equipment (kept on the Garrison gear)
function shareKit(b,from){if(!RC.ONE_RETINUE||!b||!from)return;[garrisonGear(b)].concat(b.armies||[]).forEach(a=>{if(a!==from)["weapon","ranged","armor","shield","weapon2h","ranged2","b2h"].forEach(x=>{if(from[x]===undefined)delete a[x];else a[x]=from[x];});});}
function oneRet(b){return RC.ONE_RETINUE?garrisonGear(b).retinue:null;}
function setOneRet(b,rn){garrisonGear(b).retinue=rn;(b.armies||[]).concat(Object.values(b.garrisons||{})).forEach(a=>{a.retinue=rn;capEnd(a);});}
// EQUIP_PHASE (Dec 24 2026, designer; board game): both are chosen in the Empire Phase's Equip step, seen by everyone, and last until the next
function equipOn(){return !!(RC.EQUIP_PHASE&&RC.ONE_RETINUE);}
function equipKit(b){const g=garrisonGear(b);return [g.retinue,g.weapon,g.weapon2h,g.ranged,g.ranged2,g.armor,g.shield].filter(x=>x&&x!=="None"&&x!=="null");}
function equipLock(){if(equipOn()&&D.players)D.players.forEach(p=>{p.board.eqKit={t:tTurn(),k:equipKit(p.board)};});}
function equipFlag(b){if(!equipOn()||!b||!b.eqKit||tPhase()==="empire"||setupOn()||!gameStarted())return "";const k=equipKit(b);
  return k.join("|")===b.eqKit.k.join("|")?"":"Equipment changed after the Equip step (it was "+b.eqKit.k.join(", ")+")";}
function equipListHTML(){if(!equipOn()||!atTable().length)return "";
  return '<div class="tb-check">'+atTable().map(p=>'<div>'+pTok(p,12)+esc(p.name)+' <span class="note">'+esc(equipKit(p.board).join(", "))+'</span></div>').join("")+'</div>';}
function garrisonOf(p,sid){const b=p.board,s=settById(p,sid);if(!s||!hasGarrisons(b)||settUnbuilt(s))return null;const sz=garrisonSizes()[s.tier];if(!sz)return null;
  garrisonFollow(p);
  b.garrisons=b.garrisons||{};let g=b.garrisons[s.id];
  if(!g){const rt=EQ.retinues[garrisonGear(b).retinue]||{};g=b.garrisons[s.id]={id:"g"+s.id,count:RC.GARRISON_GROWS?0:sz,endurance:rt.endurance||0,fatigue:0};}
  Object.assign(g,garrisonGear(b),{label:"Garrison · "+(s.name||s.tier),garrison:true,sid:s.id,size:sz});return g;}
// GARRISON_GROWS (Dec 23-24 2026, designer; both games since Dec 31 2026): with the Muster Timers, each Garrison returns to its Settlement's
// Garrison value, unless that Settlement is under Siege; a new Garrison musters in that step too
function garrisonTick(p){if(!RC.GARRISON_GROWS)return [];const out=[];
  garrisonsOf(p).forEach(g=>{const s=settById(p,g.sid);g.count=Math.min(+g.count||0,g.size);if(siegeOn(p.id,s.id)&&!srcHas(p.board,"muster_besieged"))return;
    const n=g.size-g.count;if(n>0){g.count+=n;out.push(g.label+": +"+n+" ("+g.count+" / "+g.size+")");}});
  return out;}
function garrisonsOf(p){return (p.board.settlements||[]).map(s=>garrisonOf(p,s.id)).filter(Boolean);}
function garrisonCard(u){const b=S,p=playerOfBoard(b);if(!p||!hasGarrisons(b))return null;const gs=garrisonsOf(p),G=garrisonGear(b);
  const card=document.createElement("div");card.className="acard";
  card.innerHTML='<div class="top"><b>Garrisons</b> <span class="note">shared Retinue &amp; equipment · no upkeep · can’t be targeted</span></div>';
  const lo=loadoutFields(G,u,RC.ONE_RETINUE?{onRetinue:()=>setOneRet(b,G.retinue)}:undefined);
  lo.addEventListener("change",()=>{G.own=1;delete G.auto;},true);   // equipped by hand from now on
  card.appendChild(lo);
  const tb=document.createElement("div");tb.className="status";
  gs.forEach(g=>{const row=document.createElement("div");row.className="bcrow";row.style.margin="2px 0";
    const sb=settBesieged(p,g.sid);
    row.innerHTML='<span style="min-width:150px">'+esc(g.label.replace("Garrison · ",""))+'</span>';
    const inp=document.createElement("input");inp.type="number";inp.min="0";inp.max=String(Math.max(EQ.army_max||25,g.size));inp.value=String(g.count||0);inp.style.width="56px";
    inp.onchange=()=>{g.count=Math.max(0,Math.round(+inp.value)||0);save();render();};row.appendChild(inp);
    row.appendChild(document.createTextNode(" / "+g.size+" "));
    const rf=document.createElement("button");rf.textContent="reform";rf.title="set to "+g.size;rf.onclick=()=>{g.count=g.size;g.fatigue=0;save();render();};row.appendChild(rf);
    if(sb){const bd=document.createElement("span");bd.className="badge noearn";bd.textContent="Besieged";row.appendChild(bd);}
    tb.appendChild(row);});
  card.appendChild(tb);return card;}
// ---- once-per-turn / "may" effects on a player's active pieces: a used-this-turn toggle each (no automation) ----
// rows from the registry (_once): c = the limited part of the clause ("Reach +1, 3x/turn: …" → the per-turn part),
// ph = the phase it belongs to ("turn" = any phase, resets when the turn ends), x = an exchange's numbers, w = its timing window
// Active Domain Standings add their "Once per <Phase>" rows (s:<Domain>:<Standing>), except those the Table already
// tracks itself (domainBoardFx "instead": Master Conspirator)
function standingOnceRows(b){const out=[];dbActive(b).forEach(x=>{if((((DATA.domainBoardFx||{})[x.dom]||{})[x.tier]||[]).some(f=>f.k==="instead"))return;
  efxOf("s:"+x.dom+":"+x.tier,"_once").forEach(r=>out.push({n:x.free?"Studium Generale · "+x.name:x.name,r}));});return out;}
function onceEffects(p){return srcRows(p.board,"_once").concat(standingOnceRows(p.board)).map(({n,r})=>({n,c:r.c,full:r.full||r.c,key:(n+"|"+r.c).slice(0,90),game:r.game,x:r.x,ph:r.ph,w:r.w}));}
function onceState(p,game){const t=PT(p);if(game){t.onceG=t.onceG||{};return t.onceG;}
  if(!t.once||t.once.turn!==tTurn())t.once={turn:tTurn(),u:{}};return t.once.u;}
// Once-per / "may" card for the action dock: rows whose window is this phase, or any phase ("turn"); rows without a window
// (standing permissions) fold under "always". ph = the phase shown (default: the current one).
function onceWindowNow(e,ph){return !!e.ph&&(e.ph===ph||e.ph==="turn");}
// Dec 13 2026 (designer): a standing "may" (Joinery's Buckler with a 2H weapon, a Battle option, a Court option…) is not a decision
// to tick each phase. Rows with no window are sorted by where they apply and shown there, read-only: Battle (battle screen),
// Court (Court Phase), Diplomacy (Diplomacy steps), Armies & Muster (the Army card and the Muster Phase), the rest under Standing rules
// (Log & tools). "In <Season>: you may …" rows are choices in that Season (any phase of it); per-game rows keep their checkbox.
const ONCE_SEA=/^In (Spring|Summer|Fall|Winter):/;
function onceWhere(e){if(e.ph)return "window";if(e.game)return "game";const c=e.c||"",m=ONCE_SEA.exec(c);if(m)return "season:"+m[1];
  if(/Skirmish|Tactic|Fall Back|\bBattle\b/i.test(c))return "battle";
  if(/Envoy|Condemn|Endorse|\bvote/i.test(c))return "court";
  if(/Declare War|Treat|Alliance|Trade Agreement|Default|Sacred War/i.test(c))return "diplo";
  if(/Equip|Shield|Weapon|Muster|Retinue|\bArm(y|ies)\b|Pillage|\bMove\b/i.test(c))return "army";
  return "standing";}
const ONCE_WHERE_T={battle:"Battle",court:"Court",diplo:"Diplomacy",army:"Armies & Muster",standing:"Standing rules"};
function onceSeasonNow(e){const w=onceWhere(e);return w.startsWith("season:")&&w.slice(7)===curSeason();}
function onceRuleRow(e){const nm=R[e.n]?'<span class="kwlink" role="button" tabindex="0" data-nav="1" data-holdn="'+esc(e.n)+'">'+esc(e.n)+'</span>':'<b>'+esc(e.n)+'</b>';
  return '<div class="tb-row"><span style="flex:1">'+nm+': '+kwify(e.full||e.c)+'</span></div>';}
function onceRulesHTML(p,kinds,title,open){if(!p)return "";const L=onceEffects(p).filter(e=>kinds.includes(onceWhere(e)));if(!L.length)return "";
  return '<details class="tot dock"'+(open?' open':'')+'><summary class="dk-h">'+esc(title)+' <span class="note">'+esc(p.name)+' · '+L.length+'</span></summary>'+L.map(onceRuleRow).join("")+'</details>';}
function onceAllRulesHTML(p){return Object.keys(ONCE_WHERE_T).map(k=>onceRulesHTML(p,[k],ONCE_WHERE_T[k])).join("")||'<div class="note">None.</div>';}
// effects the board runs itself or gives their own control (Start of the phase card, Diplomacy step, loans, an Army's next action): no box to tick (Jan 1 2027)
const ONCE_OWN=["season_action","season_place_camp","season_remove_camp","tithe_lower","tithe_all","start_empire_move","beacon_start_move","start_empire_spread","empire_build","empire_build_band","ep_action","cipher_block_army","cipher_timer_plus","follow_move","loan_once","embassy_fail"];
function onceOwn(b,e){const c=String(e.full||e.c)+" "+e.c;return ONCE_OWN.some(id=>(id!=="embassy_fail"||RC.PHASE_REFORM)&&srcMatch(b,id).some(x=>x.n===e.n&&c.includes(String(x.m[0]).trim())));}
function onceHTML(p,ph){ph=ph||tPhase();const L=onceEffects(p).filter(e=>!onceOwn(p.board,e));if(!onceEffects(p).length)return "";
  const tag=e=>{const w=onceWhere(e);if(w.startsWith("season:"))return ' <span class="ph-tag now">'+esc(w.slice(7))+'</span>';
    return e.ph?' <span class="ph-tag'+(onceWindowNow(e,ph)?' now':'')+'">'+esc(e.ph==="turn"?"Any phase":phShort(e.ph))+'</span>':'';};
  const row=e=>{const st=onceState(p,e.game),u=+st[e.key]||0;
    if(e.x){const mx=+e.x[1];return '<div class="tb-row"><span style="flex:1">'+esc(e.n)+': '+esc(e.c)+tag(e)+'</span><b>'+u+'/'+mx+'</b>'+
      '<button data-do="xch" data-k="'+esc(e.key)+'" data-who="'+p.id+'"'+(u>=mx||!canAct(p)?' disabled':'')+'>exchange</button></div>';}
    return '<div class="tb-row"><label style="flex:1"><input type="checkbox" data-do="once" data-k="'+esc(e.key)+'" data-game="'+(e.game?1:0)+'" data-who="'+p.id+'"'+(u?' checked':'')+(canAct(p)?'':' disabled')+'> '+
      esc(e.n)+': '+esc(e.c)+(e.game?' <span class="note">(per game)</span>':'')+tag(e)+'</label></div>';};
  const now=L.filter(e=>onceWindowNow(e,ph)||onceSeasonNow(e)),game=L.filter(e=>onceWhere(e)==="game");
  const ctx=(ph==="envoy"&&!springDiplo()?onceRulesHTML(p,["court"],"Court permissions"):"")+(typeof dsOn==="function"&&dsOn()?onceRulesHTML(p,["diplo"],"Diplomacy permissions"):"")+
    (ph==="council"&&councilActNow()==="Muster"?onceRulesHTML(p,["army"],"Armies & Muster permissions"):"");
  if(!now.length&&!game.length)return ctx;
  return '<div class="tot dock"><div class="dk-h">Once per · '+esc(phShort(ph))+' — '+esc(p.name)+'</div>'+(now.length?now.map(row).join(''):'<div class="note">Nothing limited to this phase.</div>')+
    (game.length?'<details><summary class="note">once per game ('+game.length+')</summary>'+game.map(row).join('')+'</details>':'')+'</div>'+ctx;}
function onceUse(p,key,game,on){const st=onceState(p,game);
  if(on){st[key]=1;noteAdd(p,key.split("|")[0]+" used");flash(p.name+": "+key.split("|")[0]+" used");}else delete st[key];
  const oe=onceEffects(p).find(x=>x.key===key),nm=oe?oe.n:"",fw=oe&&/Performed next turn|select a Personal Action you performed this turn/i.test(oe.c)?srcMatch(p.board,"envoy_next_fewer").find(x=>x.n===nm):null;
  if(fw){if(on)PT(p).envNext={turn:tTurn()+1,n:-(+fw.m[1]),src:nm};else delete PT(p).envNext;}}
DO.once=el=>{const p=pById(el.dataset.who);if(!p)return;onceUse(p,el.dataset.k,el.dataset.game==="1",el.checked);save();render();};
DO.xch=el=>{const p=pById(el.dataset.who);if(!p)return;const e=onceEffects(p).find(x=>x.key===el.dataset.k);if(!e||!e.x)return;
  const st=onceState(p,false),u=+st[e.key]||0,gold=+e.x[2],inf=+(e.x[3]||e.x[4]);if(u>=+e.x[1])return;
  if((p.board.treasury||0)<gold){flash(p.name+": not enough gold");return;}
  tGold(p.board,-gold,e.n+": exchange for Influence +"+inf);const c=tCurW(p);c.inflAdj=(+c.inflAdj||0)+inf;st[e.key]=u+1;flash(p.name+": −"+gold+" gold → +"+inf+" Influence");noteAdd(p,e.n+": −"+gold+" gold → +"+inf+" Influence");save();render();};
function noteAdd(p,msg){const c=tCurW(p);c.notes=(c.notes||[]).concat([msg]).slice(-20);}
// ---- Recoup on a performed action ("Passed / Endorsed <Domain> envoys Recoup N Gold"); capped at the gold cost paid ----
function recoupNote(owner,action,out){const a=(DATA.actions||{})[action]||{},dom=a.domain||"",cm=/(\d+)\s*gold/i.exec(a.cost||""),cost=cm?+cm[1]:0;
  const hits=srcMatch(owner.board,"recoup_envoy").filter(x=>x.m[2].toLowerCase()===dom.toLowerCase());
  const pick=(out==="Endorsed"&&hits.find(x=>x.m[1]==="Endorsed"))||hits.find(x=>x.m[1]==="Passed");if(!pick||!(out==="Passed"||out==="Endorsed"))return "";
  const r=Math.min(+pick.m[3],cost);return pick.n+": Recoup "+r.toLocaleString()+(cost?"":" (no gold cost)");}

// ===================== RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement =====================
const RC=DATA.rulesConst||{};
function UPKEEP(){return RC.UPKEEP_TERM||"Upkeep";}   // what Holdings and Infrastructure cost
function SUPPLY(){return RC.SUPPLY_TERM||"Supply";}   // what Armies cost
// Black Market: p Extorted or Recouped Gold → every other player with "black_market" Extorts its flat fee from p.
// That Extort is tagged "Black Market", so it never triggers Black Market again (it may still pay its taker's Extort bonus).
function blackMarketReact(p,kind){if(!p)return [];const out=[];
  D.players.forEach(h=>{if(sameP(h,p))return;srcMatch(h.board,"black_market").forEach(x=>{
    const paid=Math.min(+x.m[1]||0,Math.max(0,+p.board.treasury||0));
    if(paid){tGold(p.board,-paid,"Black Market "+kind+" reaction · "+x.n);tGold(h.board,paid,"Black Market "+kind+" reaction · "+x.n);hitAdd(p,h,x.n,{g:paid});
      out.push(h.name+" extorts "+paid.toLocaleString()+" from "+p.name+" ("+x.n+")");extortReact(h,paid,"Black Market").forEach(y=>out.push(y));}
  });});return out;}
// p made one Extort of t in total (one effect resolving): Black Market reactions, then p's "Extort N or more, Gold +M" bonus
function extortReact(p,t,why){const out=[];if(!p||t<=0)return out;
  if(!/black market/i.test(String(why||"")))blackMarketReact(p,"Extort").forEach(x=>out.push(x));
  srcMatch(p.board,"extort_bonus").forEach(x=>{if(t<+x.m[1])return;tGold(p.board,+x.m[2],x.n+" · Extort "+t.toLocaleString());
    out.push(p.name+": Gold +"+(+x.m[2]).toLocaleString()+" ("+x.n+")");});
  out.forEach(x=>noteAdd(p,x));return out;}
// "Whenever any player or Bandit performs a Cunning action, it Extorts N more from its target" (Rogue Network): every copy in play adds up
function cunningExtortMore(){return D.players.reduce((a,p)=>a+srcMatch(p.board,"cunning_extort_more").reduce((s,x)=>s+(+x.m[1]||0),0),0);}
// Extort X: one effect resolving is one Extort of the total it takes. Inside extortGroup, transfers to the same player for the
// same reason add up, and that player's reactions fire once when the group closes; outside a group each transfer is its own Extort.
let EXG=null;
function extortGroup(fn){if(EXG)return fn();EXG=new Map();let r;
  try{r=fn();}finally{const g=EXG;EXG=null;g.forEach(x=>extortReact(x.p,x.t,x.why));}return r;}
// ---- Extort: always a transfer of gold that exists; never takes the source below 0 ----
// from / to: {b:board} or {camp:banditCamp}. Returns the amount moved.
function extortGold(from,to,amt,why,opt){
  // Forgotten Catacombs: "Whenever you are the target of an Extort, reduce the Extort amount by N" (each such clause; not below 0).
  // opt.pay: a payment the rules don't call an Extort (a tribute's "unless they pay you N") is not reduced
  if(from&&!from.camp&&from.b&&!(opt&&opt.pay)){const r=srcMatch(from.b,"extort_reduce").reduce((a,x)=>a+(+x.m[1]||0),0);if(r)amt=Math.max(0,(+amt||0)-r);}
  const have=Math.max(0,from.camp?(+from.camp.gold||0):(+from.b.treasury||0)),t=Math.max(0,Math.min(Math.round(+amt||0),have));
  const nm=x=>!x?"":x.camp?"Bandits":(x.name||boardOwnerName(x.b)),w=why?" ("+why+")":"";
  if(to&&to.camp&&typeof campDivert==="function"){const H=campDivert(campKeyOf(to.camp));if(H)to={b:H.board,name:H.name};}   // Syndicate Hub: the camp's Extort goes to you
  if(from.camp)from.camp.gold=have-t;else tGold(from.b,-t,"Extorted"+(to?" by "+nm(to):"")+w);
  if(to){if(to.camp)to.camp.gold=(+to.camp.gold||0)+t;else tGold(to.b,t,"Extort from "+nm(from)+w);}
  if(!(opt&&opt.pay))hitGold(from,to,t,why);   // 67_hits.js
  if(t&&to&&!to.camp&&to.b){const extorter=D.players.find(p=>p.board===to.b);if(extorter){
    if(EXG){const k=String(extorter.id)+"|"+String(why||"");const g=EXG.get(k)||{p:extorter,t:0,why};g.t+=t;EXG.set(k,g);}
    else extortReact(extorter,t,why);}}
  return t;}
// Danegeld: "While At War, your Armies in the Reach of at-war Settlements Extort their upkeep from that Settlement's owner".
// One row per Army standing in Territory reached by an at-war player's Settlements; that player pays the Army's upkeep
// (the first such player if several reach the hex).
function danegeldRows(me){if(!me||!mapState().grid||!srcHas(me.board,"danegeld"))return [];const pid=String(me.id),g=mapState().grid,own=reachOwners(mapState(),g.width,g.height),rows=[];
  (me.board.armies||[]).forEach(a=>{const k=armyHex(me,a);if(!k||!own[k])return;const id=[...own[k]].find(x=>String(x)!==pid&&effPair(pid,x).war);
    const from=id!=null?pById(id):null,amt=armyUpkeep(a);if(from&&amt)rows.push({from,amt,army:a});});
  return rows;}
// "Extort N per player without X" on active pieces → the players without X pay (auto, Empire Phase)
// ---- Loans ("Once per Empire Phase, you may loan money to another player at N per M/turn interest (minimum K); on Default: you may Declare War on them") ----
// Empire Phase only. A lender offers a loan, or a player requests one from a lender (the lender lends or declines). Interest is paid
// automatically each Empire Phase (runLoans); from the Empire Phase after a loan is made, the borrower may repay any part of it in steps of LOAN_STEP.
const LOAN_STEP=100;
function loans(){D.loans=D.loans||[];return D.loans;}
function loanReqs(){D.loanReqs=(D.loanReqs||[]).filter(r=>r.turn===tTurn());return D.loanReqs;}   // requests last one turn
function loanTerms(b){const x=srcMatch(b,"loan_terms")[0];
  if(!x)return null;const d=srcMatch(b,"loan_default").find(y=>y.n===x.n);
  return {any:/another player/i.test(x.m[1]),per:+x.m[2],of:+x.m[3],min:+x.m[4],src:x.n,def:d?d.m[1].trim():"Declare War on them"};}
function loanInterest(L){const lp=pById(L.from),t=lp?loanTerms(lp.board):null;if(!t)return 0;return Math.max(t.min,Math.floor(L.amt/t.of)*t.per);}
// may lp lend to bp under lp's terms: any other player, or Trade Partners only
function loanOK(lp,bp){const t=loanTerms(lp.board);return !!t&&!sameP(lp,bp)&&(t.any||tradeOpen(lp.id,bp.id));}
function loanSeasonOff(b){const x=srcMatch(b,"loan_once")[0],s=x&&/\bIn (Spring|Summer|Fall|Winter)\b/i.exec(x.m[0]);return s&&s[1]!==curSeason()?s[1]:null;}   // "In Spring: you may loan" (Dec 19 2026): the Season it's limited to, when it isn't now
function lentThisTurn(lp){return loans().some(L=>String(L.from)===String(lp.id)&&L.turn===tTurn());}
function runLoans(){const out=[];loans().forEach(L=>{const lp=pById(L.from),bp=pById(L.to);if(!lp||!bp)return;const t=loanTerms(lp.board);
  if(!t){out.push("Loan "+lp.name+" → "+bp.name+": no active lending Holding — no interest");return;}
  const due=loanInterest(L),pay=Math.min(due,Math.max(0,+bp.board.treasury||0));tGold(bp.board,-pay,"Loan interest to "+lp.name);tGold(lp.board,pay,"Loan interest from "+bp.name);
  if(pay<due){lp.board.loanDefaults=(lp.board.loanDefaults||[]).concat([{turn:tTurn(),pid:String(bp.id),short:due-pay}]).slice(-10);
    out.push(bp.name+" defaults on "+lp.name+"'s loan (paid "+pay.toLocaleString()+" of "+due.toLocaleString()+") — "+lp.name+": Perform "+t.def);}
  else out.push(bp.name+" pays "+lp.name+" "+pay.toLocaleString()+" interest ("+t.src+")");});return out;}
function loanAmtIn(id,max){return '<input id="'+id+'" type="number" min="'+LOAN_STEP+'" step="'+LOAN_STEP+'"'+(max!=null?' max="'+max+'"':'')+' value="'+(max!=null?Math.min(max,1000):1000)+'" style="width:84px">';}
function loansHTML(qp){if(tPhase()!=="empire")return "";
  const k=qp.id,t=loanTerms(qp.board),mine=loans().filter(L=>String(L.from)===String(k)||String(L.to)===String(k)),RQ=loanReqs();
  const inReq=RQ.filter(r=>String(r.from)===String(k)),outReq=RQ.filter(r=>String(r.to)===String(k));
  const lenders=D.players.filter(q=>!sameP(q,qp)&&loanOK(q,qp)),act=canAct(qp);let b="";
  if(t){const tp=D.players.filter(q=>loanOK(qp,q));
    b+='<div class="note">'+esc(t.src)+': '+t.per+' per '+t.of+'/turn interest (min '+t.min+') · on Default: '+esc(t.def)+'</div>';
    if(srcHas(qp.board,"loan_once")&&lentThisTurn(qp))b+='<div class="flagbox">⚑ '+esc(t.src)+': once — already lent this turn</div>';
    {const so=loanSeasonOff(qp.board);if(so)b+='<div class="flagbox">⚑ '+esc(t.src)+': lends in '+so+' only</div>';}
    if(act)b+=tp.length?'<div class="tb-row"><span class="note">Lend to</span><select id="lnTo-'+k+'">'+tp.map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select>'+
        loanAmtIn("lnAmt-"+k)+'<button data-do="lend" data-who="'+k+'">lend</button></div>':'<div class="note">'+(t.any?'No other players':'No Trade Partners')+' to lend to.</div>';
    b+=inReq.map(r=>{const bp=pById(r.to);return '<div class="tb-row"><span style="flex:1">'+esc(bp?bp.name:"?")+' requests <b>'+(+r.amt).toLocaleString()+'</b></span>'+
      (act?'<button data-do="lnaccept" data-rq="'+r.id+'" class="pos">lend</button><button data-do="lndecline" data-rq="'+r.id+'">decline</button>':'')+'</div>';}).join("");}
  if(lenders.length&&act)b+='<div class="tb-row"><span class="note">Request a loan from</span><select id="lnFrom-'+k+'">'+lenders.map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select>'+
    loanAmtIn("lnReq-"+k)+'<button data-do="lnrequest" data-who="'+k+'">request</button></div>';
  b+=outReq.map(r=>{const lp=pById(r.from);return '<div class="tb-row"><span style="flex:1">Requested <b>'+(+r.amt).toLocaleString()+'</b> from '+esc(lp?lp.name:"?")+' <span class="note">awaiting answer</span></span>'+
    (act?'<button data-do="lndecline" data-rq="'+r.id+'">withdraw</button>':'')+'</div>';}).join("");
  b+=mine.map(L=>{const lp=pById(L.from),bp=pById(L.to),borrower=!!bp&&sameP(bp,qp),tr=Math.max(0,+(bp&&bp.board.treasury)||0),mx=Math.min(+L.amt,Math.floor(tr/LOAN_STEP)*LOAN_STEP);
    const rp=!borrower||!act?'':L.turn>=tTurn()?'<span class="note">repay from next Empire Phase</span>':
      mx>=LOAN_STEP?loanAmtIn("lnPay-"+L.id,mx)+'<button data-do="lnrepay" data-ln="'+L.id+'">repay</button>':'<span class="note">no gold to repay</span>';
    return '<div class="tb-row"><span style="flex:1">'+esc(lp?lp.name:"?")+' → '+esc(bp?bp.name:"?")+' <b>'+(+L.amt).toLocaleString()+'</b> <span class="note">interest '+loanInterest(L).toLocaleString()+'/turn</span></span>'+
      rp+(lp&&sameP(lp,qp)&&act?'<button data-do="lnforgive" data-ln="'+L.id+'">forgive</button>':'')+'</div>';}).join("");
  return b?dockCard("Loans — "+esc(qp.name),b,inReq.length?"now":""):"";}
function lendNow(lp,bp,amt){amt=Math.floor(Math.max(0,+amt||0)/LOAN_STEP)*LOAN_STEP;if(!lp||!bp||!amt)return false;
  if((+lp.board.treasury||0)<amt){flash(lp.name+": not enough gold");return false;}
  if(srcHas(lp.board,"loan_once")&&lentThisTurn(lp))flash("Flag: "+lp.name+" already lent this turn");
  {const so=loanSeasonOff(lp.board);if(so)flash("Flag: "+lp.name+" lends in "+so+" only");}
  tGold(lp.board,-amt,"Loan to "+bp.name);tGold(bp.board,amt,"Loan from "+lp.name);loans().push({id:"ln"+Date.now().toString(36),from:String(lp.id),to:String(bp.id),amt,turn:tTurn()});
  noteAdd(lp,"lent "+amt.toLocaleString()+" to "+bp.name);noteAdd(bp,"borrowed "+amt.toLocaleString()+" from "+lp.name);return true;}
DO.lend=el=>{const k=el.dataset.who;if(lendNow(pById(k),pById(document.getElementById("lnTo-"+k).value),document.getElementById("lnAmt-"+k).value)){save();render();}};
DO.lnrequest=el=>{const k=el.dataset.who,bp=pById(k),lp=pById(document.getElementById("lnFrom-"+k).value),amt=Math.floor(Math.max(0,+document.getElementById("lnReq-"+k).value||0)/LOAN_STEP)*LOAN_STEP;
  if(!bp||!lp||!amt)return;loanReqs().push({id:"lq"+Date.now().toString(36),from:String(lp.id),to:String(bp.id),amt,turn:tTurn()});
  noteAdd(lp,bp.name+" requests a loan of "+amt.toLocaleString());save();render();};
DO.lnaccept=el=>{const r=loanReqs().find(x=>x.id===el.dataset.rq);if(!r)return;if(!lendNow(pById(r.from),pById(r.to),r.amt))return;
  D.loanReqs=loanReqs().filter(x=>x!==r);save();render();};
DO.lndecline=el=>{const r=loanReqs().find(x=>x.id===el.dataset.rq);if(!r)return;D.loanReqs=loanReqs().filter(x=>x!==r);
  const lp=pById(r.from),bp=pById(r.to);if(bp&&lp)noteAdd(bp,lp.name+" declined the loan of "+(+r.amt).toLocaleString());save();render();};
DO.lnrepay=el=>{const L=loans().find(x=>x.id===el.dataset.ln);if(!L)return;const lp=pById(L.from),bp=pById(L.to);if(!lp||!bp)return;
  if(L.turn>=tTurn()){flash("Repay from the next Empire Phase, after interest is paid");return;}
  const amt=Math.min(+L.amt,Math.floor(Math.max(0,+(document.getElementById("lnPay-"+L.id)||{}).value||0)/LOAN_STEP)*LOAN_STEP);if(!amt)return;
  if((+bp.board.treasury||0)<amt){flash(bp.name+": not enough gold to repay");return;}
  tGold(bp.board,-amt,"Loan repaid to "+lp.name);tGold(lp.board,amt,"Loan repaid by "+bp.name);L.amt=+L.amt-amt;
  if(L.amt<=0)D.loans=loans().filter(x=>x!==L);noteAdd(bp,"repaid "+amt.toLocaleString()+" to "+lp.name+(L.amt>0?" ("+L.amt.toLocaleString()+" still owed)":" — loan cleared"));save();render();};
DO.lnforgive=el=>{const L=loans().find(x=>x.id===el.dataset.ln);if(!L)return;D.loans=loans().filter(x=>x!==L);noteAdd(pById(L.from),"forgave the loan to "+((pById(L.to)||{}).name||"?"));save();render();};
function autoExtortRows(b){const me=playerOfBoard(b);if(!me)return [];
  return withBoard(b,()=>{const rows=[],have=new Set(Object.keys(PC)),earned=SIMPLE?{}:computeEarned(have).earned;
    const scan=(atoms,q,src)=>(atoms||[]).forEach(a=>{if(a.cat==="extort"&&a.val&&a.without&&inSeasonOK(a.text)){
      const nm=String(a.without).replace(/\.$/,"").trim();
      D.players.filter(o=>!sameP(o,me)&&!holdsActive(o.board,nm)).forEach(o=>rows.push({from:o,amt:a.val*q,src}));}});
    Object.keys(PC).forEach(n=>{const r=R[n]||{};scan(r.innate,PC[n],n);if(earned[n])scan(r.mastery,PC[n],n+" (Mastery)");});
    Object.keys(S.infra||{}).filter(infraOn).forEach(n=>scan((INFRA[n]||{}).atoms,1,n));
    return rows;});}
// one slot per Extort: "Extort 500 twice" = two slots of 500. Targets are kept on the board (b.exTo) and carry over turn to turn.
function extortSlots(b){return withBoard(b,()=>{const L=[];Object.keys(PC).forEach(n=>{
    efxOf("h:"+n,"extort_slot").filter(m=>inSeasonOK(m[0])).forEach(m=>{for(let i=0;i<PC[n]*(m[2]?2:1);i++)L.push({key:n+"#"+i,src:n,amt:+m[1]});});});return L;});}
// each Extort picks its own target; an unset slot defaults to the target of the Extort before it
function exTargets(b){const T=b.exTo||{},o={};let last=null;extortSlots(b).forEach(x=>{const v=T[x.key]!=null&&T[x.key]!==""?T[x.key]:last;o[x.key]=v;if(v!=null&&v!=="")last=v;});return o;}
// Dec 28 2026: End turn runs the Extort step in the NEXT Season, so the card and the HUD's Extort cell look at that one. (They looked at the
// current Season: an "In Winter: Extort" only asked for its target once Winter's Extorts were over, and took nothing its first Winter.)
function nextSea(){const i=SEAS_ORDER.indexOf(curSeason());return i<0?curSeason():SEAS_ORDER[(i+1)%SEAS_ORDER.length];}
function asNextSea(fn){const s=curSeason();D.season=nextSea();try{return fn();}finally{D.season=s;}}
// Extorts that came up this turn with no target chosen (a Holding finished as its Season began): choosing one now takes the gold at once
function exOwed(b){const O=b.exOwed;return O&&O.turn===tTurn()?O.slots:[];}
function exOwedRows(qp){return exOwed(qp.board).map(x=>'<div class="tb-row"><span style="flex:1">'+esc(x.src)+' · '+x.amt.toLocaleString()+'</span>'+
    '<select data-do="extonow" data-exto="'+esc(x.key)+'" data-who="'+qp.id+'"'+(canAct(qp)?'':' disabled')+'><option value="">— choose —</option>'+D.players.filter(q=>!sameP(q,qp)).map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select></div>').join("");}
DO.extonow=el=>{const p=pOf(el),q=pById(el.value);if(!p||!canAct(p)||!q||sameP(q,p))return;const L=exOwed(p.board),i=L.findIndex(x=>x.key===el.dataset.exto);if(i<0)return;
  const x=L.splice(i,1)[0];p.board.exTo=p.board.exTo||{};p.board.exTo[x.key]=String(q.id);
  extortGroup(()=>{const t=extortGold({b:q.board},{b:p.board},x.amt,x.src),m=p.name+" extorts "+t.toLocaleString()+(t<x.amt?" (of "+x.amt.toLocaleString()+")":"")+" from "+q.name+" — "+x.src;[p,q].forEach(z=>noteAdd(z,m));
    srcMatch(p.board,"extort_target_faith").filter(y=>y.n===x.src).forEach(y=>{addFaith(q.board,+y.m[2]);hitAdd(q,p,x.src,{f:+y.m[2]});});});
  save();render();};
function extortTargetRows(qp){const L=extortSlots(qp.board),T=exTargets(qp.board);
  return L.map(x=>'<div class="tb-row"><span style="flex:1">'+esc(x.src)+' · '+x.amt.toLocaleString()+'</span>'+
    '<select data-do="exto" data-exto="'+esc(x.key)+'" data-who="'+qp.id+'"'+(canAct(qp)?'':' disabled')+'><option value="">— choose —</option>'+D.players.filter(q=>!sameP(q,qp)).map(q=>'<option value="'+q.id+'"'+(String(T[x.key])===String(q.id)?' selected':'')+'>'+esc(q.name)+'</option>').join("")+'</select></div>').join("");}
// Empire Phase Extort card: what qp collects and pays in the Extort step at End turn (runAutoExtort run dry, Pillage, Destabilize /
// Intercept Caravan, Bandit Camps in the Province), the Extort targets to choose, and qp's Extorts that fire at other moments
const EXTORT_TRIGGERS=["toll_extort","forge_oppose_extort","black_market","extort_bonus","cunning_extort_more","trade_doubt","syndicate_camp_extort","diplo_extort"];
// what qp collects (in) and pays (out) at the Extort step: {dir,who,t,of,src} (also the HUD Extort cell, Dec 14 2026)
function extortFlows(qp){return asNextSea(()=>extortFlowsNow(qp));}
function extortFlowsNow(qp){const id=String(qp.id),rows=[],add=(dir,who,t,of,src)=>rows.push({dir,who,t,of,src});
  let dry=[];try{dry=runAutoExtort(true);}catch(e){console.warn("extort preview",e);}
  dry.forEach(x=>{if(!x.from||!x.to)return;if(String(x.to.id)===id)add("in",x.from.name,x.t,x.amt,x.why);else if(String(x.from.id)===id)add("out",x.to.name,x.t,x.amt,x.why);});
  if(pillageMult(true))D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(!a.pillage||pillageCheck(p,a))return;const q=pById(a.pillage.tp),s=q&&settById(q,a.pillage.sid);if(!s)return;
    const amt=Math.max(0,Math.floor(settEcon(q,s).pillageBase)),t=Math.min(amt,Math.max(0,+q.board.treasury||0)),src="Pillage of "+(s.name||s.tier);
    if(sameP(p,qp))add("in",q.name,t,amt,src);else if(sameP(q,qp))add("out",p.name,t,amt,src);}));
  banditSkims().forEach(x=>{const nm=(x.kind==="dest"?"Destabilize":"Intercept Caravan")+" · "+x.what,by=x.by!=null?pById(x.by):null;
    if(by&&sameP(by,qp))add("in",x.p?x.p.name:"?",x.amt,x.amt,nm);else if(x.p&&sameP(x.p,qp))add("out",by?by.name:"Bandits @ "+x.camp,x.amt,x.amt,nm);});
  if(mapState().grid)srcMatch(qp.board,"province_camp_extort").filter(x=>inSeasonOK(x.m[0])).forEach(x=>{const pv=provinceOf(qp);Object.keys(mapState().camps||{}).forEach(k=>{const cp=mapState().camps[k];
    if(!cp.home&&pv.has(k)&&+cp.gold>0)add("in","Bandit Camp @ "+k,+cp.gold,+cp.gold,x.n);});});
  return rows;}
function extortCardHTML(qp){const rows=extortFlows(qp),fmt=n=>(+n||0).toLocaleString();
  const tr=EXTORT_TRIGGERS.flatMap(k=>srcMatch(qp.board,k).map(x=>({src:x.n,txt:x.m[0]})));{const f=facHit(qp.board,"raze_extort");if(f)tr.push({src:qp.board.faction,txt:f[0]});}
  const line=r=>'<div class="tb-row"><b class="'+(r.dir==="in"?'pos':'neg')+'" style="min-width:64px">'+(r.dir==="in"?'+':'−')+fmt(r.t)+'</b><span style="flex:1">'+(r.dir==="in"?'from ':'to ')+esc(r.who)+
    (r.t<r.of?' <span class="note">(of '+fmt(r.of)+')</span>':'')+'</span><span class="note">'+esc(r.src)+'</span></div>';
  const net=rows.reduce((a,r)=>a+(r.dir==="in"?r.t:-r.t),0),tg=asNextSea(()=>extortTargetRows(qp)),ow=exOwedRows(qp),need=asNextSea(()=>extortSlots(qp.board).some(x=>!exTargets(qp.board)[x.key]));
  if(!rows.length&&!tg&&!ow&&!tr.length)return "";
  return dockCard("Extort — "+esc(qp.name)+' <span class="note">End turn ('+esc(nextSea())+')'+(rows.length?' · net '+(net<0?'−':'+')+fmt(Math.abs(net)):'')+'</span>',
    (ow?'<div class="note">Now: choose who each Extorts</div>'+ow:'')+rows.map(line).join("")+(tg?'<div class="note" style="margin-top:4px">Targets</div>'+tg:'')+
    (tr.length?'<div class="note" style="margin-top:4px">When triggered</div>'+tr.map(x=>'<div class="tb-row"><span style="flex:1">'+kwify(x.txt)+'</span><span class="note">'+esc(x.src)+'</span></div>').join(""):''),
    need||ow?"now":"");}
// dry: nothing moves; each Extort is recorded in rows ({from,to,amt,why}, capped at what the source holds) for the Empire Phase Extort card
function runAutoExtort(dry){const rows=[],XG=dry?(from,to,amt,why)=>{const t=Math.max(0,Math.min(Math.round(+amt||0),Math.max(0,+from.b.treasury||0)));rows.push({from:playerOfBoard(from.b),to:playerOfBoard(to.b),amt:Math.round(+amt||0),t,why});return t;}:extortGold,out=[],treasuryAtStart=new Map(D.players.map(p=>[String(p.id),Math.max(0,+p.board.treasury||0)]));
  {const tm=/Extort (\d+)% of their Treasury/i.exec(((DATA.actions||{}).Tithe||{}).effect||""),pct=tm?+tm[1]:0;
   if(pct)D.players.forEach(p=>srcMatch(p.board,"tithe_lower").concat(srcMatch(p.board,"tithe_all")).filter(x=>inSeasonOK(x.m[0])).forEach(x=>{const every=!x.m[1],metrics=(x.m[1]||"").split(/\s+or\s+/i).map(m=>m.toLowerCase()),metricValue=(q,m)=>m==="public order"?(+q.board.po||0):(+((q.board.domains||{})[m.replace(/^\w/,c=>c.toUpperCase())])||0);
     D.players.forEach(q=>{if(sameP(q,p)||!(every||metrics.some(m=>metricValue(q,m)<metricValue(p,m))))return;
       const amt=Math.floor(Math.max(0,q.board.treasury||0)*pct/100/100)*100,t=XG({b:q.board},{b:p.board},amt,x.n);
       if(t)out.push(p.name+" tithes "+t.toLocaleString()+" from "+q.name+" — "+x.n);});}));}
  // "Extort N from each [non-allied] player with a lower <Treasury | Domain | Public Order>": Treasuries as they stood when Extort began
  const lowerVal=(q,k)=>k==="treasury"?(treasuryAtStart.get(String(q.id))||0):k==="public order"?(+q.board.po||0):(+((q.board.domains||{})[k.replace(/^\w/,c=>c.toUpperCase())])||0);
  D.players.forEach(p=>srcMatch(p.board,"extort_lower_treasury").forEach(x=>D.players.forEach(q=>{const k=String(x.m[3]||"Treasury").toLowerCase();
    if(sameP(q,p)||(x.m[2]&&alliedP(p,q))||lowerVal(q,k)>=lowerVal(p,k))return;
    const t=XG({b:q.board},{b:p.board},+x.m[1],x.n);
    if(t)out.push(p.name+" extorts "+t.toLocaleString()+" from "+q.name+" — "+x.n);
  })));
  D.players.forEach(p=>srcMatch(p.board,"extort_half_trade").forEach(x=>D.players.forEach(q=>{
    if(sameP(q,p)||tradeOpen(p.id,q.id))return;const amt=Math.floor(tradeIncome(q.board).total/2/100)*100;if(amt<=0)return;
    const t=XG({b:q.board},{b:p.board},amt,x.n);out.push(p.name+" extorts "+t.toLocaleString()+" from "+q.name+" — "+x.n);})));
  D.players.forEach(p=>danegeldRows(p).forEach(x=>{const t=XG({b:x.from.board},{b:p.board},x.amt,"army upkeep");
    out.push(p.name+" extorts "+t.toLocaleString()+(t<x.amt?" (of "+x.amt.toLocaleString()+")":"")+" army upkeep from "+x.from.name+" — "+p.board.faction);}));
  D.players.forEach(p=>{const T=exTargets(p.board),hit={};extortSlots(p.board).forEach(x=>{const q=pById(T[x.key]);
      if(!q||sameP(q,p)){if(!dry){const O=p.board.exOwed&&p.board.exOwed.turn===tTurn()?p.board.exOwed:(p.board.exOwed={turn:tTurn(),slots:[]});O.slots.push({key:x.key,src:x.src,amt:x.amt});}   // still to be taken this Empire Phase (exOwedRows)
        out.push(p.name+": "+x.src+" Extort "+x.amt.toLocaleString()+" — no target chosen");return;}
      const t=XG({b:q.board},{b:p.board},x.amt,x.src);out.push(p.name+" extorts "+t.toLocaleString()+(t<x.amt?" (of "+x.amt.toLocaleString()+")":"")+" from "+q.name+" — "+x.src);(hit[x.src]=hit[x.src]||[]).push(q);});
    Object.keys(hit).forEach(n=>srcMatch(p.board,"extort_target_faith").filter(x=>x.n===n).forEach(x=>hit[n].forEach(q=>{if(!dry){addFaith(q.board,+x.m[2]);hitAdd(q,p,n,{f:+x.m[2]});}out.push(q.name+": Faith +"+x.m[2]+" ("+n+")");})));});
  D.players.forEach(p=>autoExtortRows(p.board).forEach(x=>{const t=XG({b:x.from.board},{b:p.board},x.amt,x.src);
    out.push(p.name+" extorts "+t.toLocaleString()+(t<x.amt?" (of "+x.amt.toLocaleString()+")":"")+" from "+x.from.name+" — "+x.src);}));
  return dry?rows:out;}

// ---- First Doubt each turn: "First Doubt each Empire Phase reduced by N" / "First two Doubt each Empire Phase reduced by N" /
// "Reduce the first instance of Doubt … by N". Each instance of Doubt uses up one slot: "first two … by 1" = two slots of 1.
function firstDoubtRed(b){return withBoard(b,()=>{let r=0;const src=[],slots=[];
  Object.keys(PC).forEach(n=>{const m=hitOf("h:"+n,"first_doubt");if(!m)return;
    const cnt=m[1]?(NUMWORD[m[1].toLowerCase()]||+m[1]||1):1,v=+(m[2]||m[3]);for(let i=0;i<cnt*PC[n];i++)slots.push(v);r+=v*cnt*PC[n];src.push(n);});
  return {r,src,slots};});}
function fdState(b,turn){if(!b.fd||b.fd.turn!==turn)b.fd={turn,slots:firstDoubtRed(b).slots};
  if(!Array.isArray(b.fd.slots))b.fd.slots=(+b.fd.left>0)?[+b.fd.left]:[];return b.fd;}
// apply Doubt n to board b now; the turn's first Doubt instance(s) are reduced, whatever the phase (slots reset each turn)
// by: who caused it, [{pid, kind}] — kind "cunning" | "holding" | "action" | "standing" | "faction" | "war" (the Duress Edict)
function gainDoubt(b,n,turn,by){n=Math.max(0,+n||0);if(!n)return 0;if(srcMatch(b,"immune_doubt").length)return 0;turn=turn??tTurn();   // Immune Doubt (Inquisitorial Palace, Bandits off)
  const st=fdState(b,turn);if(st.slots.length){const cut=Math.min(n,st.slots.shift());n-=cut;}
  const p0=b.po||0;b.po=applyPOFloor(b,Math.max(PO_MIN,Math.min(PO_MAX,(b.po||0)-n)));fdGold(b,"doubt",n);doubtGold(b,[n]);doubtGoldOwn(b,n,by);
  if(by&&n>0){duressMark(b,by);hitDoubt(b,n,by);}if(p0>PO_MIN&&(b.po||0)<=PO_MIN)poFell(b);return n;}
// "Whenever another player gains Doubt +N or more, Gold +M" (Pardoner's Hall): b gained Doubt in instances of these sizes (after reductions)
function doubtGold(b,L){const q=D.players.find(p=>p.board===b);if(!q)return 0;let t=0;
  D.players.forEach(p=>{if(sameP(p,q))return;srcMatch(p.board,"doubt_gold").forEach(x=>{const k=L.filter(n=>n>0&&n>=+x.m[1]).length;
    if(k)t+=tGold(p.board,k*+x.m[2],x.n+" · "+q.name+" gained Doubt"+(k>1?" ×"+k:""));});});return t;}
// "Whenever an action or effect of yours makes other players gain Doubt, Gold +N per player" (Inquisitorial Palace, trial): b gained n Doubt from by. (an action's Doubt lands as one hit, resolveEnvoy)
function doubtGoldOwn(b,n,by){if(!(n>0)||!by||!by.length)return 0;const q=playerOfBoard(b);if(!q)return 0;let t=0;
  new Set(by.map(x=>String(x&&x.pid))).forEach(id=>{const p=pById(id);if(!p||sameP(p,q))return;srcMatch(p.board,"doubt_gold_own").forEach(x=>{t+=tGold(p.board,+x.m[1],x.n+" · "+q.name+" gained Doubt");});});return t;}
// "Gain +N per Faith|Doubt|Influence" (Exalted Basilica, Serfdom): N gold for each one b gains
function fdGold(b,side,n){if(!(n>0))return 0;let t=0;
  srcMatch(b,"gold_per_fd").forEach(x=>{if(x.m[2].toLowerCase()===side)t+=tGold(b,(+x.m[1])*n,x.n+" · "+x.m[2]+" +"+n);});return t;}

// ---- Sieges (realm timers with kind:"siege"): besieged Settlements, Capture, Sack ----
function siegeOn(pid,sid){return realmTimers().some(t=>t.kind==="siege"&&String(t.tp)===String(pid)&&String(t.sid)===String(sid));}
// no one can Lay Siege to a Settlement under a Siege, Capture or Sack Timer (a Sacked Settlement: until its Sack Timer resolves)
// Dec 4 2026 (designer): a Hamlet can't be targeted by Lay Siege or Convert; it goes with its capital (captureTransfer)
function hamletSett(pid,sid){const q=pById(pid),s=q&&settById(q,sid);return !!s&&s.tier==="Hamlet";}
// p: that player may join the Siege there (siegeJoinable), so it doesn't block them
function siegeBlocked(pid,sid,p){if(hamletSett(pid,sid))return true;const L=realmTimers().filter(t=>(t.kind==="siege"||t.kind==="capture"||t.kind==="sack")&&t.tp!=null&&String(t.tp)===String(pid)&&String(t.sid)===String(sid));
  return L.length>0&&!(L.length===1&&siegeJoinable(p,pid,sid));}
// ---- SIEGE_JOIN (Dec 31 2026, designer): any number of the besieger's own and allied Armies may join a Siege. The Siege, its gold, deals and
// Capture or Sack stay the besieger's (t.by) and its Timer doesn't change. t.aid = the Army that fights now, t.ap = its owner when that's an ally;
// t.join = [{pid,aid}], the Armies that joined, in order; t.a0 = the Army that began the Siege once another has taken over (keys stay the same)
function siegeLead(t){return {pid:String(t.ap!=null?t.ap:t.by),aid:String(t.aid)};}
function siegeForces(t){return !t||t.bandit||t.by==null||t.aid==null?[]:[siegeLead(t)].concat(t.join||[]);}
function siegeIs(f,pid,aid){return f.pid===String(pid)&&f.aid===String(aid);}
function siegeHas(t,pid,aid){return siegeForces(t).some(f=>siegeIs(f,pid,aid));}
function siegeLeads(t,sd){return !!sd&&!t.bandit&&t.by!=null&&t.aid!=null&&siegeIs(siegeLead(t),sd.pid,sd.aid);}
function siegeLine(t,L){if(!siegeIs(L[0],siegeLead(t).pid,t.aid)){if(t.a0==null)t.a0=String(t.aid);delete t.sbq;if(+t.n<=0)t.negDone=true;}   // at Timer 0 the next Army Battles at once: no new offers
  t.aid=L[0].aid;if(L[0].pid===String(t.by))delete t.ap;else t.ap=L[0].pid;if(L.length>1)t.join=L.slice(1);else delete t.join;}
// an Army leaves this Siege: the next one takes it over; false = nobody is left in it
function siegeDrop(t,pid,aid){const L=siegeForces(t).filter(f=>!siegeIs(f,pid,aid));if(!L.length)return false;siegeLine(t,L);return true;}
function siegeOnTxt(t){return "The Siege goes on: "+(t.label||"")+" · "+bqSideName(siegeLead(t));}
// an Army leaves every Siege it is in; one with nobody left ends. Returns [{t, on}]
function siegeLeave(pid,aid){const T=realmTimers(),out=[];for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.kind!=="siege"||!siegeHas(t,pid,aid))continue;const on=siegeDrop(t,pid,aid);if(!on)T.splice(i,1);out.push({t,on});}return out;}
// Armies that are gone, or whose player is no longer the besieger's ally or At War with the besieged player, leave (never the besieger's last)
function siegeTidy(){realmTimers().forEach(t=>{if(t.kind!=="siege"||(!t.join&&t.ap==null))return;const by=pById(t.by),q=pById(t.tp);if(!by||!q)return;
  const L=siegeForces(t).filter(f=>{const o=pById(f.pid),a=o&&sideArmy(f).a;return !!a&&(+a.count||0)>0&&(sameP(o,by)||(alliedP(o,by)&&!!effPair(o.id,q.id).war));});
  if(L.length)siegeLine(t,L);});}
// the Siege on a Settlement that p may join: p's own or an ally's, still counting down, p At War with its owner; or null
function siegeJoinable(p,pid,sid){if(!RC.SIEGE_JOIN||!p)return null;const t=realmTimers().find(t=>t.kind==="siege"&&!t.bandit&&t.by!=null&&t.aid!=null&&+t.n>0&&String(t.tp)===String(pid)&&String(t.sid)===String(sid)),by=t&&pById(t.by);
  return by&&(sameP(by,p)||alliedP(by,p))&&effPair(p.id,pid).war?t:null;}
// Siege Camp (Dec 31 2026, designer): a besieging Army is Immune Strained in Battles with the Garrison or an Army inside the Settlement it besieges,
// not with an attacker from outside. o = the other side of the Battle; returns the Holding's name, or ""
function siegeStrainImm(p,a,o){const m=p&&a&&o&&o.pid!=null&&srcMatch(p.board,"immune_strain_siege")[0];if(!m)return "";
  const t=realmTimers().find(t=>t.kind==="siege"&&siegeHas(t,p.id,a.id));if(!t)return "";const g=String(o.aid||"");
  if(g.startsWith("g:"))return String(o.pid)===String(t.tp)&&g.slice(2)===String(t.sid)?m.n:"";
  const x=sideArmy(o),i=x.p&&x.a&&armyInside(x.p,x.a);return i&&String(i.q.id)===String(t.tp)&&String(i.s.id)===String(t.sid)?m.n:"";}
function siegeStartTxt(p,a,label,n){const t=n==null?null:armySieging(p,a);return "Lay Siege: "+label+(n==null?" — already besieged":(t&&!siegeLeads(t,{pid:p.id,aid:a.id})?" · joins the Siege":"")+" · Siege Timer "+n);}
// Lay Siege: fill the Siege calculator and start the Siege Timer at its total (the Timer row's ± adjusts it); null if already besieged
function laySiegeStart(p,a,q,st){if(!p||!a||!q||!st||siegeBlocked(q.id,st.id,p))return null;
  {const t=siegeJoinable(p,q.id,st.id);if(t){if(siegeHas(t,p.id,a.id))return null;siegeLeave(p.id,a.id);(t.join=t.join||[]).push({pid:String(p.id),aid:String(a.id)});whyAdd(t,"j"+p.id+"|"+a.id,p.name+"'s Army joined the Siege");hitAdd(q,p,"+Join",hitSett(q,st));   // it joins that Siege; its Timer stays
    const by=pById(t.by);if(!sameP(by,p))noteAdd(by,p.name+"'s "+armyName(a)+" joins your Siege of "+q.name+"'s "+(st.name||st.tier));return t.n;}}
  Object.assign(siegeState(),{mode:"Lay Siege",tp:String(q.id),sid:st.id,by:String(p.id),aid:String(a.id),army:armiesInside(q,st).length>0,att:0,def:0});
  const c=siegeCalc();realmTimers().push({type:"Siege Timer",label:p.name+" → "+q.name+" · "+(st.name||st.tier),n:c.total,kind:"siege",tp:q.id,sid:st.id,by:String(p.id),aid:String(a.id),why:{on:"Lay Siege by "+p.name+", Siege Timer "+c.total+" · "+whenTxt()}});
  hitAdd(q,p,"Lay Siege",Object.assign(hitSett(q,st),{x:["Siege Timer "+c.total]}));return c.total;}
// ---- Siege Timer at 0 (RULES › Siege Timer): an Army or Garrison inside → the Siege Battle is queued (AI-only ones are fought at
// once, aiAutoBattle); none inside, or the besieger won it (t.won) → Capture or Sack: Bandits Sack, an AI besieger chooses
// (aiSiegeChoice), a player uses the Timer row. Run by the AI driver (aiTick); the simulator resolves Sieges itself (AI_AUTO_BATTLE off).
// SIEGE_BOTH (Dec 25 2026, designer): an Army inside must Sally Forth before the Siege Timer reaches 0, then the Garrison Battles at 0 (after
// an Army that never did). t.beat: the defenders this Siege already beat; they don't Battle again
function siegeDefenders(q,st,t){const beat=(RC.SIEGE_BOTH&&t&&t.beat)||[],g=garrisonOf(q,st.id);
  return armiesInside(q,st).filter(x=>(+x.a.count||0)>0).map(x=>({pid:String(x.p.id),aid:String(x.a.id)})).concat(g&&(+g.count||0)>0?[{pid:String(q.id),aid:"g:"+st.id}]:[]).filter(B=>!beat.includes(B.pid+"|"+B.aid));}
function siegeDefender(q,st,t){return siegeDefenders(q,st,t)[0]||null;}
// the next Timers step brings this Siege Timer to 0, so its owner's Army inside must Sally Forth in this Rest Phase: that Army, or null
function sallyDue(t){if(!RC.SIEGE_BOTH||!t||t.kind!=="siege"||!(+t.n>0))return null;const by=t.by!=null?pById(t.by):null;if(by&&srcHas(by.board,"no_sally_forth"))return null;
  const w=nextSeason()==="Winter";if((w&&!siegeWinterOK(t))||+t.n>(siegeDoubleOK(t)?2:1))return null;
  const q=pById(t.tp),st=q&&settById(q,t.sid),x=st&&armiesInside(q,st).find(x=>sameP(x.p,q)&&(+x.a.count||0)>0&&!(t.beat||[]).concat(t.sal||[]).includes(String(x.p.id)+"|"+String(x.a.id)));return x?x.a:null;}   // t.sal: it Sallied Forth already and won
// the besieger beat B in this Siege: the next defender it has to Battle, or null (the Siege is won)
function siegeNext(t,B){if(!RC.SIEGE_BOTH||!t||!B)return null;const q=pById(t.tp),st=q&&settById(q,t.sid);(t.beat=t.beat||[]).push(B.pid+"|"+B.aid);return st?siegeDefender(q,st,t):null;}
function siegeBattleQueued(t){return !!t.sbq&&bq().some(o=>o.id===t.sbq);}
// a player's Siege at 0 that can't be Captured or Sacked yet: an Army or Garrison is inside and the besieger hasn't won the Siege Battle
function siegeDefenderHolds(t){if(!t||t.kind!=="siege"||t.bandit||t.won)return false;const q=pById(t.tp),st=q&&settById(q,t.sid);return !!(st&&siegeDefender(q,st,t));}
function siegeCaptureAt(i,t){siegeLost(t);const by=pById(t.by),ch=by&&typeof aiSiegeChoice==="function"?aiSiegeChoice(by,t):"capture";
  if(ch&&ch.sack!=null){sackApply(i,ch.sack);if(by)aiNote(by,"Sacked "+(t.label||""));return;}
  realmTimers().splice(i,1,Object.assign({type:"Capture Timer",kind:"capture",tp:t.tp,sid:t.sid,by:t.by,aid:t.aid,label:t.label,n:+((TMR["Capture Timer"]||{}).default)||1,why:{on:"the Siege was won · "+whenTxt()}},t.ap!=null?{ap:t.ap}:{},t.beat?{beat:t.beat}:{}));
  hitWon(t);if(by)aiNote(by,"Siege won — Capture Timer: "+(t.label||""));}
// the Siege is won: the Settlement changes hands when its Capture Timer runs out
function hitWon(t){const q=pById(t.tp),n=+((TMR["Capture Timer"]||{}).default)||1;if(q)hitAdd(q,t.by,"+Won",Object.assign(hitSett(q,settById(q,t.sid)),{x:["Capture Timer "+n]}));}
function boardSiegesDue(){if(!AI_AUTO_BATTLE)return false;siegeTidy();const T=realmTimers();let ch=false;
  for(let i=T.length-1;i>=0;i--){const t=T[i];if(!t||t.kind!=="siege"||+t.n>0||siegeBattleQueued(t))continue;
    const q=pById(t.tp),st=q&&settById(q,t.sid);if(!q||!st){T.splice(i,1);ch=true;continue;}
    if(t.bandit){const M=mapState(),ck=Object.keys(M.camps).find(k=>M.camps[k].uid===t.bandit);if(!ck){T.splice(i,1);ch=true;continue;}
      const B=siegeDefender(q,st,t);
      if(B)t.sbq=bqStart({kind:"siege",A:{kind:"bandit",camp:ck},B,seize:"",src:"Bandit Siege"}).id;
      else{bLog(banditSack(t),ck);endSettlementSieges(t.tp,t.sid);banditReturn(ck);}
      ch=true;continue;}
    const by=t.by!=null?pById(t.by):null;if(!by)continue;
    if(t.aid!=null&&!(+(sideArmy(siegeLead(t)).a||{}).count>0)){T.splice(i,1);ch=true;continue;}   // its besieging Army is gone: the Siege is broken
    if(!t.won&&negSiegeDue(t))continue;   // Siege Timer 0: one more Negotiate before it resolves (18_negotiate.js)
    if(!t.won){const B=t.aid!=null?siegeDefender(q,st,t):null;
      if(B){t.sbq=bqStart({kind:"siege",A:siegeLead(t),B,seize:"",src:"Siege resolution"}).id;ch=true;continue;}
      t.won=true;ch=true;}
    if(aiOn(by)){siegeCaptureAt(i,t);ch=true;}}
  return ch;}
// ---- Convert (Piety action; ACTIONS.Convert): a realm timer with kind:"convert" on the target's closest non-capital Settlement.
// Its length is fixed: TIMERS["Convert Timer"].default (Dec 4 2026, designer: 4, one year; was the Settlement's size + Citadel). At 0 (Dec 4 2026, designer): if the target's
// Public Order is still at the action's requirement or lower, the Settlement joins the converter (captureTransfer, as a Capture);
// otherwise the Convert fails. It isn't a Siege Timer: it counts down in Winter and doesn't make the Settlement besieged.
function convertNums(){const A=(DATA.actions||{}).Convert||{},m=/Public Order must be (-?\d+) or lower/i.exec(A.effect||"");
  return {need:m?+m[1]:PO_MIN};}
function convertOn(pid,sid){return realmTimers().some(t=>t.kind==="convert"&&String(t.tp)===String(pid)&&String(t.sid)===String(sid));}
// the target's non-capital Settlement closest to the converter's Province (Dec 5 2026, designer; was: to its nearest Settlement), skipping
// one already being converted or besieged (Convert can't happen during a Siege); no Province: hexes from its Settlements; no map: the first
function convertPick(o,q){const L=(q.board.settlements||[]).filter(s=>!s.capital&&s.tier!=="Hamlet"&&!convertOn(q.id,s.id)&&!siegeOn(q.id,s.id));if(!L.length)return null;
  const pv=[...provinceOf(o)],mine=pv.length?pv:(o.board.settlements||[]).map(s=>settHex(o,s)).filter(Boolean);if(!mine.length)return L[0];
  const d=s=>{const k=settHex(q,s);return k?Math.min(...mine.map(m=>hexDist(hk(m),hk(k)))):1e9;};
  return L.slice().sort((x,y)=>d(x)-d(y))[0];}
function convertWhyNot(o,q){if(!o||!q)return "no target";if(srcHas(q.board,"convert_immune"))return q.name+" has Immune Convert";
  const N=convertNums();if((+q.board.po||0)>N.need)return "Public Order "+(+q.board.po||0)+" (needs "+N.need+" or lower)";
  return convertPick(o,q)?"":"no Settlement to Convert (not a capital, a Hamlet or besieged; one Convert at a time)";}
function convertStart(o,q){const why=convertWhyNot(o,q);if(why)return {err:why};const st=convertPick(o,q);
  const n=Math.max(1,+((TMR["Convert Timer"]||{}).default)||1);realmTimers().push({type:"Convert Timer",kind:"convert",label:o.name+" converts "+q.name+" · "+(st.name||st.tier),n,tp:String(q.id),sid:st.id,by:String(o.id),why:{on:"Convert by "+o.name+", Convert Timer "+n+" · "+whenTxt()}});
  return {n,st};}
function convertResolve(T,i,out){const t=T[i],q=pById(t.tp),st=q&&settById(q,t.sid),by=pById(t.by);
  if(!q||!st||!by){T.splice(i,1);out.push("Convert ends: "+(t.label||"")+" (the Settlement changed hands)");return;}
  if(+t.n>0)return;const N=convertNums();
  if((+q.board.po||0)>N.need){T.splice(i,1);out.push("Convert fails: "+(t.label||"")+" — "+q.name+"'s Public Order is "+(+q.board.po||0)+" (needs "+N.need+" or lower)");return;}
  const hit0=hitOpen(by,"+Convert");hitAdd(q,by,"+Convert",hitSett(q,st));const r=captureTransfer(t);T.splice(i,1);const cd=+RC.CONVERT_DOUBT||0;if(cd){gainDoubt(q.board,cd,undefined,[{pid:String(by.id),kind:"action"}]);if(!anyMatch(by.board,"no_convert_doubt").length)gainDoubt(by.board,cd);}   // Dec 20 2026: both gain Doubt
  hitShut(hit0);out.push("Converted: "+(t.label||"")+" · "+r+(cd?" · Doubt +"+cd+(anyMatch(by.board,"no_convert_doubt").length?" on "+q.name:" each"):""));}
// "Whenever a non-allied player's action causes Doubt, reduce it by 1, then perform Send Missionaries targeting them" (Absolving Seminary, trial
// RENOWN_SEMINARY, Dec 25-26 2026, designer). The reduction is in actDoubt; this answers each such action once, whoever it gave Doubt to, as soon as it has
// resolved (nothing to choose). It isn't Endorsed, so its owner pays the action's cost. Doubt from a Holding, a war, a cost or a finished Convert isn't
// counted, and an answer is never answered.
function absolveSend(h,o,x){const t=tTurn(),pt=PT(h),k=(pt.absolved&&+pt.absolved.t===t?+pt.absolved.n||0:0)+1,fin=x.m[2]?"Endorsed":"Passed";pt.absolved={t,n:k};
  const E={id:"SEMINARY:"+h.id+":"+t+":"+k,owner:h,dom:"Piety",council:false,votes:[],net:x.m[2]?3:1,out:fin,done:true,standingAction:"Send Missionaries",standingSource:x.n},
    r=resolveEnvoy(E,{rec:{action:"Send Missionaries",target:String(o.id)}},fin),c=tCurW(h);c.applied=c.applied||{};c.applied[E.id]={out:fin,dom:"Piety · "+x.n,act:"Send Missionaries",fx:r.fx,flags:r.flags};return r;}
function absolveAll(o,E,fx){if(/^SEMINARY:/.test(String(E.id)))return;
  D.players.forEach(h=>{if(!alliedP(h,o))srcMatch(h.board,"doubt_absolve").forEach(x=>{const r=absolveSend(h,o,x);r.fx.concat(r.flags).forEach(z=>fx.push(x.n+": "+z));});});}
// "Whenever another player's Public Order falls to -10, you may choose one: Extort N from them and they gain Faith +M, or perform Convert targeting them"
// (Concordant Archlavra, trial RENOWN_ARCHLAVRA, Dec 25 2026, designer). Each fall is marked on the player who fell (b.poFell {t: turn, n: which
// fall}); each owner answers it once, that turn. The Extort takes what the Treasury holds; one that takes nothing gives no Faith. The Convert is the
// action, Passed and paid as usual (Doubt +1).
function poFell(b){duressStart(b);if(!D.players.some(p=>p.board!==b&&srcMatch(p.board,"fall_choice").length))return;b.poFell={t:tTurn(),n:(+(b.poFell||{}).n||0)+1};}
function preparedWhy(q,a,E){return typeof E.net!=="number"?[]:fxOf(q,"prepared").filter(f=>{const w=String(f.action).toLowerCase();return (!w||w===String(a).toLowerCase()||w===String(actDom(a,E)).toLowerCase())&&!(E.net>f.val);})   // "" = every action (Black Hold)
  .map(f=>q.name+" ("+f.src+"): Prepared "+(f.action?f.action+" ":"")+f.val+" (Net Authority "+E.net+" isn't higher than "+f.val+")");}
function fallOffers(p){const x=p&&srcMatch(p.board,"fall_choice")[0];if(!x)return [];const done=PT(p).fallDone||{};
  return D.players.filter(q=>!sameP(q,p)&&q.board.poFell&&+q.board.poFell.t===tTurn()&&+done[q.id]!==+q.board.poFell.n).map(q=>({q,x,gold:Math.min(+x.m[2],Math.max(0,+q.board.treasury||0)),convNot:convertWhyNot(p,q)||preparedWhy(q,"Convert",{dom:"Piety",net:1})[0]||""}));}
function fallTake(p,pid,how){const o=fallOffers(p).find(z=>String(z.q.id)===String(pid));if(!o||(how==="convert"&&o.convNot)||(how==="extort"&&!o.gold))return null;
  const pt=PT(p),q=o.q,n=+q.board.poFell.n;(pt.fallDone=pt.fallDone||{})[q.id]=n;
  if(how==="extort"){const t=extortGold({b:q.board},{b:p.board},+o.x.m[2],o.x.n);if(t){addFaith(q.board,+o.x.m[3]);hitAdd(q,p,o.x.n,{f:+o.x.m[3]});}return {how,t,msg:o.x.n+": Extort "+t.toLocaleString()+" from "+q.name+(t?"; "+q.name+" gains Faith +"+o.x.m[3]:"")};}
  if(how==="convert"){const E={id:"FALL:"+p.id+":"+q.id+":"+n+":"+tTurn(),owner:p,dom:"Piety",council:false,votes:[],net:1,out:"Passed",done:true,standingAction:"Convert",standingSource:o.x.n};
    const res=resolveEnvoy(E,{rec:{action:"Convert",target:String(q.id)}},"Passed"),c=tCurW(p);c.applied=c.applied||{};c.applied[E.id]={out:"Passed",dom:"Piety · "+o.x.n,act:"Convert",fx:res.fx,flags:res.flags};
    return {how,msg:o.x.n+": Convert "+q.name};}
  return {how:"none",msg:o.x.n+": "+q.name+", nothing"};}
function endSettlementSieges(pid,sid){const T=realmTimers();for(let i=T.length-1;i>=0;i--)if(T[i].kind==="siege"&&String(T[i].tp)===String(pid)&&String(T[i].sid)===String(sid))T.splice(i,1);}
function besiegedCount(p){return (p.board.settlements||[]).filter(s=>siegeOn(p.id,s.id)).length;}
function pById(id){return D.players.find(q=>String(q.id)===String(id))||null;}
function nextId(list){return list.reduce((m,x)=>typeof x.id==="number"&&x.id>=m?x.id+1:m,1);}
// s.chartered: the player who chartered it (kept through every capture); s.capOf: it is that player's capital, held by someone else
// (Vassalization reads both at the end of the Rest Phase, vassalizeDue). ret: true = handing it back to its charterer, "deal" = given in a
// Negotiate (18_negotiate.js); neither logs a capture
// Dec 20 2026 (designer): a Capture or Sack: its owner gains CONQUEST_DOUBT once; a Capture also gives the player who took it CONQUEST_ATTACKER_DOUBT (none for Bandits; Dec 21: none on a Sack)
function conquestFD(from,to){const d=+RC.CONQUEST_DOUBT||0,f=+RC.CONQUEST_ATTACKER_DOUBT||0,o=[];
  if(from&&d){conquestFD.d=gainDoubt(from.board,d,undefined,to?[{pid:String(to.id),kind:"war"}]:undefined);o.push(from.name+" Doubt +"+d);}
  if(to&&f){if(!anyMatch(to.board,"no_capture_doubt").length){gainDoubt(to.board,f);o.push(to.name+" Doubt +"+f);}}return o.join(" · ");}
function captureTransfer(t,ret){const from=pById(t.tp),to=pById(t.by);if(!from||!to)return "Capture: player missing";
  const fb=from.board,tb=to.board,s=(fb.settlements||[]).find(x=>String(x.id)===String(t.sid));if(!s)return "Capture: Settlement gone";
  tb.settlements=tb.settlements||[];tb.placed=tb.placed||[];
  const nid=nextId(tb.settlements),old=s.id,wasCap=!!s.capital;let pid0=nextId(tb.placed);
  const wonHere=wondersIn(fb,old,wasCap);
  if(s.chartered==null)s.chartered=String(from.id);if(wasCap&&s.chartered===String(from.id))s.capOf=String(from.id);
  fb.settlements=fb.settlements.filter(x=>x!==s);s.id=nid;s.capital=false;tb.settlements.push(s);
  if(s.capOf!=null&&String(s.capOf)===String(to.id)){s.capital=true;delete s.capOf;}   // back with its charterer: their capital again
  wondersMove(fb,tb,wonHere,s.capital?null:nid);
  const moved=(fb.placed||[]).filter(q=>q.sid===old);fb.placed=(fb.placed||[]).filter(q=>q.sid!==old);
  const rid={};moved.forEach(q=>{rid[String(q.id)]=String(pid0);q.id=pid0++;q.sid=nid;if(ret===true)delete q.captured;else q.captured=true;tb.placed.push(q);});   // captured: may exceed Empire scope (Dec 1 2026)
  const M=mapState();Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type!=="Army"&&String(c.player)===String(from.id)&&String(c.sid)===String(old)){c.player=to.id;c.sid=nid;}});
  // its map Wards go with it (their root Holdings were renumbered above)
  Object.keys(M.wards||{}).forEach(k=>{const w=M.wards[k];if(String(w.player)===String(from.id)&&String(w.sid)===String(old)){w.player=to.id;w.sid=nid;if(rid[String(w.root)]!=null)w.root=rid[String(w.root)];}});
  // a capital goes with its charterer's Hamlet(s) (Dec 4 2026, designer): Captured, handed back, or given in a deal
  let ham="";if(wasCap||s.capital||s.capOf!=null){const cid=String(s.chartered);
    (fb.settlements||[]).filter(h=>h.tier==="Hamlet"&&String(h.chartered!=null?h.chartered:from.id)===cid).forEach(h=>{
      captureTransfer({tp:from.id,sid:h.id,by:to.id},ret||"follow");ham+=" with its Hamlet"+(h.name?" "+h.name:"");});}
  if(D.players.indexOf(from)===D.active||D.players.indexOf(to)===D.active)reindex();
  if(ret==="follow")return "";
  if(ret)return (s.name||s.tier)+ham+(ret==="deal"?" passes to "+to.name+" by agreement":" returns to "+to.name);
  chron("capture",{player:to.name,other:from.name,settlement:s.name||s.tier});
  return to.name+" captures "+(s.name||s.tier)+ham+" from "+from.name+" ("+moved.length+" Holding"+(moved.length===1?"":"s")+(wonHere.length?", "+wonHere.join(", "):"")+")";}
// Wonders stand in their builder's capital (Dec 3 2026, designer: the Wonder Edict is held with it). b.wonSid[n]: the Settlement a
// Wonder taken by Capture stands in (none = this board's capital). A Captured Settlement takes its Wonders, their timers and Damage.
function wondersIn(b,sid,isCap){return Object.keys(b.wonders||{}).filter(n=>b.wonders[n]&&!(b.facInfra||[]).includes(n)&&
  ((b.wonSid||{})[n]!=null?String(b.wonSid[n])===String(sid):isCap));}
function wondersMove(fb,tb,L,sid){L.forEach(n=>{tb.wonders=tb.wonders||{};tb.wonders[n]=fb.wonders[n];delete fb.wonders[n];
  ["itimer","idmg","idmgBy","wstart"].forEach(f=>{if(fb[f]&&fb[f][n]!=null){(tb[f]=tb[f]||{})[n]=fb[f][n];delete fb[f][n];}});
  if(fb.wonSid)delete fb.wonSid[n];if(sid==null){if(tb.wonSid)delete tb.wonSid[n];}else (tb.wonSid=tb.wonSid||{})[n]=sid;});}
// Vassalization (RULES › Vassalization; Dec 1 2026, was: capturing a capital Vassalized at once): at the end of the Rest Phase, a
// player whose capital another player Controls, while they Control no Settlement (VASSAL_ARMIES_COUNT: and no Army), becomes that player's Vassal; every
// Settlement the Suzerain Controls that the Vassal chartered goes back to the Vassal. Run from tEndTurn (the board and the simulator).
// VASSAL_CAPITAL_ONLY (Dec 4 2026 toggle): Controlling the capital is enough; the Vassal keeps its other Settlements and Armies.
function vassalizeDue(){const out=[],capOnly=!!+RC.VASSAL_CAPITAL_ONLY;
  // VASSALS_FREED_WEARY (off, Dec 25 2026): a Suzerain that gained War Weariness this turn (a Battle or Siege lost to a player) loses its Vassals
  if(RC.VASSALS_FREED_WEARY)D.players.forEach(S=>{if(S.board.lossT!==tTurn()||!warWeary(S))return;const d=diplo();
    vassalsOf(S.id).forEach(q=>{delete d.suzerain[String(q.id)];out.push(q.name+" is no longer a Vassal: "+S.name+" has War Weariness");noteAdd(q,"No longer a Vassal");noteAdd(S,q.name+" is no longer your Vassal");});});
  D.players.forEach(v=>{if(isVassal(v.id)||(!capOnly&&((v.board.settlements||[]).length||(RC.VASSAL_ARMIES_COUNT&&(v.board.armies||[]).length))))return;
    const S=D.players.find(q=>!sameP(q,v)&&(q.board.settlements||[]).some(x=>x.capOf!=null&&String(x.capOf)===String(v.id)));if(!S)return;
    (S.board.settlements||[]).filter(x=>x.chartered!=null&&String(x.chartered)===String(v.id)).forEach(x=>out.push(captureTransfer({tp:S.id,by:v.id,sid:x.id},true)));
    const had=RC.VASSALS_FREED?vassalsOf(v.id):[];vassalizeBy(v,S);out.push(v.name+" becomes "+S.name+"'s Vassal");had.forEach(q=>{out.push(q.name+" is no longer a Vassal");noteAdd(q,"No longer a Vassal");});noteAdd(v,"Vassal of "+S.name);noteAdd(S,v.name+" is your Vassal");});
  return out;}
// Vassalize: the Vassal's Treaties end, it leaves its Alliance, its own Vassals follow (the Diplomacy tab's Vassal choice);
// the Suzerain scores its Vassalize Edict.
function vassalizeBy(from,to){const d=diplo(),me=String(from.id),v=String(to.id);if(me===v||String(d.suzerain[v])===me||String(d.suzerain[me])===v)return;
  hitAdd(from,to,"+Vassal");d.suzerain[me]=v;Object.keys(d.pairs).forEach(k=>{if(k.split("|").includes(me))delete d.pairs[k];});
  delete d.member[me];allyTidy();
  Object.keys(d.suzerain).forEach(q=>{if(String(d.suzerain[q])===me){if(RC.VASSALS_FREED)delete d.suzerain[q];else d.suzerain[q]=v;}});   // VASSALS_FREED: a vassalized Suzerain's own Vassals go free
  // one Vassalize Edict for each player Vassalized for the first time (Nov 26 2026)
  if(EDICTS.Vassalize&&!from.board.wasVassal)edictPend(to.board,"Vassalize",from.name);from.board.wasVassal=true;
  // Vassalized while in debt (RULES › Insolvency): the debt is forgiven; the Suzerain pays the Vassal's Treasury up to 0
  {const debt=-(+from.board.treasury||0);if(debt>0){tGold(to.board,-debt,"Vassal "+from.name+"'s debt");tGold(from.board,debt,"Debt forgiven (Vassal of "+to.name+")");}}
  }   // the Chronicle records it from the Suzerain change (chronTick: {player: Vassal, other: Suzerain})
// Heritage "When you Capture a Settlement, you may instead destroy it": the Settlement, its Holdings and its Wards leave play
function captureDestroy(t){const from=pById(t.tp),to=pById(t.by);if(!from)return "Destroy: player missing";const fb=from.board,s=(fb.settlements||[]).find(x=>String(x.id)===String(t.sid));if(!s)return "Destroy: Settlement gone";
  if(s.capital&&to)return captureTransfer(t);   // a capital can't be destroyed: it is Captured
  const old=s.id,n=(fb.placed||[]).filter(q=>String(q.sid)===String(old)).length;fb.settlements=fb.settlements.filter(x=>x!==s);
  wondersIn(fb,old,false).forEach(w=>{delete fb.wonders[w];["itimer","idmg","idmgBy","wstart"].forEach(f=>{if(fb[f])delete fb[f][w];});delete fb.wonSid[w];});   // a captured Wonder's Settlement destroyed: it leaves play
  fb.placed=(fb.placed||[]).filter(q=>String(q.sid)!==String(old));
  (fb.armies||[]).forEach(a=>{if(String(a.sid)===String(old))delete a.sid;});D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(a.inAlly&&String(a.inAlly.pid)===String(from.id)&&String(a.inAlly.sid)===String(old))delete a.inAlly;}));
  const M=mapState();Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type!=="Army"&&String(c.player)===String(from.id)&&String(c.sid)===String(old))delete M.cells[k];});
  Object.keys(M.wards||{}).forEach(k=>{const w=M.wards[k];if(String(w.player)===String(from.id)&&String(w.sid)===String(old))delete M.wards[k];});
  reindex();chron("capture",{player:to?to.name:"",other:from.name,settlement:(s.name||s.tier)+" (destroyed)"});
  return (to?to.name:"The besieger")+" destroys "+(s.name||s.tier)+" ("+from.name+", "+n+" Holding"+(n===1?"":"s")+") — removed from play";}
// a Settlement's Wards: each Ward is the Holding in its slot plus the chain riding it (bottom → top); faction pieces take no Ward
function sackWards(p,s){return withBoard(p.board,()=>{const occ=occupants(s.id),ex=exemptionsOf(occ),host=ex.hostOf||{},on={};
  occ.forEach(o=>{if(ex.has(o.id)){const h=host[o.id];(on[h]=on[h]||[]).push(o);}});
  return occ.filter(o=>!o.fac&&!ex.has(o.id)).map(b=>{const ch=[b];let c=b,g=64;while(g--){const r=(on[c.name]||[]).find(x=>!x.fac&&!ch.includes(x));if(!r)break;ch.push(r);c=r;}return ch;});});}
// Sack: raze (Damage) the top-most Holding of each Ward; the controller removes every Holding of one Ward the sacker chooses,
// then that Ward leaves play; extort SACK_EXTORT_PER_TIER per tier; the Settlement drops a tier; Sack Timer (no new Siege there);
// the Army gains Blocked and Strained once (Dec 23 2026, designer: was Strained and unable to Move until the Sack Timer resolved)
// a Sack's Raze of the top-most Holding of each Ward, as the Raze action does it: active, it becomes Damaged until Repaired; under a
// Build Timer, that Build Timer gains +N (Dec 28 2026: it was Damaged as well as still being built)
function sackRaze(q0,L,n,by,log){if(srcHas(q0.board,"immune_raze")){if(L.length)log.push(q0.name+": Immune Raze");return;}   // Dec 28 2026 (designer): a Sack doesn't Raze them either
  const built=[],hit=[];L.forEach(q=>{if(q.bt>0&&!(q.dmg>0)){q.bt+=razeTimerPlus();built.push(q.name+" (Build Timer +"+razeTimerPlus()+" → "+q.bt+")");}
    else{q.dmg=n;delete q.rep;q.dmgBy=dmgMark(Object.assign({},by));hit.push(q.name);}});
  if(hit.length+built.length)log.push("razed "+hit.concat(built).join(", "));}
function sackFloor(){return Math.max(0,TIER_CHAIN.indexOf(RC.SACK_CAPITAL_FLOOR));}   // Dec 29 2026 (designer): a Sack never brings a capital below a Town
function sackApply(i,wardIdx){const T=realmTimers(),t=T[i];if(!t)return;const from=pById(t.tp),to=pById(t.by);if(!from||!to)return;
  const fb=from.board,s=(fb.settlements||[]).find(x=>String(x.id)===String(t.sid));if(!s)return;siegeLost(t);const hs=hitSett(from,s),hit0=hitOpen(to,"+Sack");
  const tierN=+((DATA.settlements||{})[s.tier]||{}).tier||0,log=[];chron("sack",{player:to.name,other:from.name,settlement:s.name||s.tier});
  const W=sackWards(from,s),gone=W[+wardIdx]||[],rm=new Set(gone.map(q=>String(q.id)));
  const razed=W.filter((w,k)=>k!==+wardIdx&&w.length).map(w=>w[w.length-1]);
  sackRaze(from,razed,razeTime(to),Object.assign({act:"Sack",by:to.name,pid:String(to.id)},razeMark(to)),log);
  fb.placed=(fb.placed||[]).filter(q=>!rm.has(String(q.id)));                                            // the chosen Ward's Holdings leave play
  if(gone.length)log.push("Ward removed: "+gone.map(q=>q.name).join(" + "));
  const ti=TIER_CHAIN.indexOf(s.tier),keep=s.capital&&ti<=sackFloor(),gone0=ti===0&&!s.capital;   // a Sacked Village is Destroyed (Dec 5 2026, designer); a capital can't be
  if(ti>0&&!keep){log.push(s.tier+" → "+TIER_CHAIN[ti-1]);s.tier=TIER_CHAIN[ti-1];}else if(!gone0)log.push(s.tier+" stays "+s.tier);
  hitAdd(from,to,"+Sack",Object.assign(hs,{x:log.map(hitCap).concat(gone0?["Destroyed"]:[])}));
  const x=extortGold({b:fb},{b:to.board},(+RC.SACK_EXTORT_PER_TIER||0)*tierN*spoilsMul(to.board),"Sack");log.push("extort "+x.toLocaleString());
  log.push(conquestFD(from,null));hitAdd(from,to,"+Sack",{d:conquestFD.d});hitShut(hit0);   // Dec 21 2026 (designer): the owner gains Doubt; the sacker gains none
  const ao=pById(siegeLead(t).pid)||to,a=(ao.board.armies||[]).find(z=>String(z.id)===String(t.aid)),uid="sk"+Date.now(),lab=to.name+" · sacked "+from.name+"'s "+(s.name||s.tier);
  if(a){delete a.sgStr;const im=immuneStrainIn(ao,a),ib=immuneBlocked(ao);if(!im){whyAdd(a,"strained","it Sacked "+(s.name||s.tier));a.strained=true;}if(!ib){whyAdd(a,"blocked","it Sacked "+(s.name||s.tier));a.blocked=true;delete a.blockedT;}
    if(!im||!ib)log.push(ao.name+"'s Army gains "+[ib?"":"Blocked",im?"":"Strained"].filter(Boolean).join(" and "));}
  endSettlementSieges(t.tp,t.sid);
  if(gone0)log.push(captureDestroy({tp:t.tp,by:to.id,sid:s.id}));   // Destroyed: nothing left to protect, no Sack Timer
  else T.push({type:"Sack Timer",kind:"sack",uid,by:to.id,aid:t.aid,tp:t.tp,sid:s.id,label:lab,n:+((TMR["Sack Timer"]||{}).default)||1,why:{on:"Sacked by "+to.name+" · "+whenTxt()}});
  flash("Sack: "+log.join(" · "));}
// Bandit sieges always sack after winning their resolution battle; use the first Ward as the automatic choice.
function banditSack(t){if(!t||!t.bandit)return "";const from=pById(t.tp),s=from&&(from.board.settlements||[]).find(x=>String(x.id)===String(t.sid));
  const M=mapState(),camp=Object.values(M.camps||{}).find(c=>String(c.uid)===String(t.bandit));if(!from||!s||!camp)return "Bandit Sack: target or camp missing";
  const hs=hitSett(from,s),hit0=hitOpen("b","+Sack"),fb=from.board,tierN=+((DATA.settlements||{})[s.tier]||{}).tier||0,log=[],W=sackWards(from,s),gone=W[0]||[],rm=new Set(gone.map(q=>String(q.id)));
  const razed=W.slice(1).filter(w=>w.length).map(w=>w[w.length-1]),ck=Object.keys(M.camps||{}).find(k=>M.camps[k]===camp);sackRaze(from,razed,REPAIR_T,{act:"Sack",camp:ck||"?"},log);
  fb.placed=(fb.placed||[]).filter(q=>!rm.has(String(q.id)));if(gone.length)log.push("Ward removed: "+gone.map(q=>q.name).join(" + "));
  const ti=TIER_CHAIN.indexOf(s.tier),gone0=ti===0&&!s.capital;if(ti>0&&!(s.capital&&ti<=sackFloor())){log.push(s.tier+" → "+TIER_CHAIN[ti-1]);s.tier=TIER_CHAIN[ti-1];}
  hitAdd(from,"b","+Sack",Object.assign(hs,{x:log.map(hitCap).concat(gone0?["Destroyed"]:[])}));
  const extorted=extortGold({b:fb},{camp},(+RC.SACK_EXTORT_PER_TIER||0)*tierN,"Bandit Sack");log.push("extort "+extorted.toLocaleString()+" to Bandit Treasury");
  log.push(conquestFD(from,null));hitAdd(from,"b","+Sack",{d:conquestFD.d});hitShut(hit0);   // Dec 20 2026: the owner gains Doubt once
  if(gone0){endSettlementSieges(t.tp,t.sid);log.push(captureDestroy({tp:t.tp,by:null,sid:s.id}).replace(/^The besieger/,"Bandits"));}   // a Sacked Village is Destroyed
  else camp.sackTarget=String(t.tp)+":"+String(t.sid);
  const a=banditArmy(camp),uid="bsk"+Date.now();whyAdd(a,"strained","it Sacked "+(s.name||s.tier));whyAdd(camp,"blocked","it Sacked "+(s.name||s.tier));a.strained=true;a.strainT=tTurn();camp.blocked=true;delete camp.blockedT;
  if(!gone0)realmTimers().push({type:"Sack Timer",kind:"sack",uid,bandit:t.bandit,label:"Bandits · sacked "+from.name+"'s "+(s.name||s.tier),n:+((TMR["Sack Timer"]||{}).default)||1});
  return "Bandit Sack: "+log.join(" · ");}
function resolveRealm(){const T=realmTimers(),out=[];
  for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.kind==="convert"){convertResolve(T,i,out);continue;}if(t.n>0)continue;
    if(t.kind==="capture"){
      // an Army or Garrison inside when the Capture Timer resolves: back to the Siege at 0, so its Siege Battle is fought first
      const q=pById(t.tp),st=q&&settById(q,t.sid);
      if(AI_AUTO_BATTLE&&st&&siegeDefender(q,st,t)&&t.by!=null){T.splice(i,1,Object.assign({type:"Siege Timer",kind:"siege",tp:t.tp,sid:t.sid,by:String(t.by),aid:t.aid!=null?String(t.aid):null,label:t.label,n:0},t.ap!=null?{ap:t.ap}:{},t.beat?{beat:t.beat}:{}));out.push((t.label||"Capture")+": a defender is inside — Siege Battle first");continue;}
      const cq=pById(t.tp),cb=t.by!=null?pById(t.by):null,ha=t.destroy?"+Destroy":"+Capture",hit0=hitOpen(cb,ha);if(st)hitAdd(cq,cb,ha,hitSett(cq,st));
      const cr=t.destroy?captureDestroy(t):captureTransfer(t);out.push(cr+(cq?" · "+conquestFD(cq,cb):""));hitShut(hit0);T.splice(i,1);}
    else if(t.kind==="sack"){out.push("Sack Timer resolved: "+t.label);T.splice(i,1);}}
  return out;}
// games saved before Dec 23 2026 held a sacking Army by its Sack Timer (sackT); a Bandit Army's Strained from a Sack lasts one turn
function sackLocks(){D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{delete a.sackT;}));
  Object.values(mapState().camps||{}).forEach(c=>{const a=c.army;if(!a)return;if(a.sackT){delete a.sackT;a.strained=false;}if(a.strainT!=null&&tTurn()>a.strainT){a.strained=false;delete a.strainT;}});}

// ---- Muster: timer = ceil(Retinues ÷ combined muster limit); each tick the Army gains up to the limit ----
// MUSTER_FULL (Dec 24 2026, designer; board game): a Timer of 1 to a full Army, counting down only while the Army is in the Reach of
// one of its owner's Settlements that isn't under Siege. musterLimit then only says whether it counts down (lim = a full Army, or 0)
function musterFull(){return !!RC.MUSTER_FULL;}
function armyHex(p,a){{const x=armyInside(p,a),k=x?settHex(x.q,x.s):null;if(k)return k;}const M=mapState();return Object.keys(M.cells).find(k=>{const c=M.cells[k];return c.type==="Army"&&String(c.player)===String(p.id)&&cellArmy(k).a===a;})||null;}
function settHex(p,s){const M=mapState();return Object.keys(M.cells).find(k=>{const c=M.cells[k];return c.type!=="Army"&&String(c.player)===String(p.id)&&cellSett(k).s===s;})||null;}
function musterLimit(p,a){const k=armyHex(p,a),rb=reachBonus(p),out={lim:0,src:[],paused:[],onMap:!!k};
  if(RC.SIEGE_NO_MUSTER&&a&&armyHeld(p,a)&&!srcHas(p.board,"muster_besieged")){const x=armyInside(p,a);out.paused.push(x?x.s.name||x.s.tier:"Settlement");return out;}   // Dec 25 2026
  const each=srcMatch(p.board,"muster_plus_each"),eb=each.reduce((n,x)=>n+(+x.m[1]||0),0);   // "Each of your Settlements gains Muster Limit +X" (Garrison)
  (p.board.settlements||[]).forEach(s=>{if(settUnbuilt(s))return;const st=(DATA.settlements||{})[s.tier]||{},ml=musterFull()?+EQ.army_max||25:(srcMatch(p.board,"muster_set_each").length?+srcMatch(p.board,"muster_set_each")[0].m[1]:(+st.muster_limit||0))+eb;if(!ml)return;   // "Each of your Settlements has a Muster Limit of N" (Heritage) sets the base
    let ok=!k;if(k){const sk=settHex(p,s);ok=!!sk&&hexDist(hk(sk),hk(k))<=(+st.reach||0)+capReach(s)+reachPlus(s,rb)&&reachHeld(p,k);}
    if(!ok)return;if(siegeOn(p.id,s.id)&&!srcHas(p.board,"muster_besieged")){out.paused.push(s.name||s.tier);return;}
    out.lim+=ml;out.src.push(musterFull()?(s.name||s.tier):(s.name||s.tier)+" "+ml+(eb?" (incl. +"+eb+" "+each.map(x=>x.n).join(", ")+")":""));});
  if(musterFull()){out.lim=out.lim?+EQ.army_max||25:0;return out;}
  if(out.lim)srcMatch(p.board,"muster_plus").forEach(x=>{out.lim+=+x.m[1];out.src.push(x.n+" +"+x.m[1]);});   // "Muster Limit +X": once, on the combined limit
  return out;}
function musterFrom(p,a){const L=musterLimit(p,a);return L.lim?(musterFull()?"in the Reach of "+L.src.join(", "):"Muster Limit "+L.lim+": "+L.src.join(", ")):"paused: "+(L.paused.length?L.paused.join(", ")+" is under Siege":"not in the Reach of its Settlements");}
function musterTick(p){const out=[];(p.board.armies||[]).forEach(a=>{const x=musterStep(p,a);if(x)out.push(x);});return out.concat(garrisonTick(p));}
// one step of an Army's Muster: it gains Retinues up to the combined muster limit and its Muster Timer drops by 1 (the Empire
// Phase count-down, a Reinforce of an Army already mustering, the Keep's "When you Muster" rush). Returns a log line, or "".
function musterStep(p,a){const m=a.muster;if(!m||!(m.n>0))return "";
  const L=musterLimit(p,a),room=Math.max(0,(EQ.army_max||25)-(a.count||0)),g=musterFull()?(L.lim?room:0):Math.min(L.lim,m.n,room);
  if(musterFull()&&g)m.n=g;
  if(g>0){a.count=(a.count||0)+g;m.n-=g;}
  if(!room)m.n=0;
  m.t=m.n>0&&musterFull()?1:m.n>0&&L.lim>0?Math.ceil(m.n/L.lim):0;
  const s=(a.label||("Army "+a.id))+": mustered +"+g+(m.n>0?" ("+m.n+" left"+(L.lim?"":musterFull()?" — paused":" — paused, no muster limit")+")":" — done")+(L.paused.length?" · besieged: "+L.paused.join(", "):"");
  if(!(m.n>0))delete a.muster;return s;}
// may this board Muster: always, unless MUSTER_NEEDS_FIELD (then an active Muster Field)
function canMuster(b){return !(DATA.rulesConst||{}).MUSTER_NEEDS_FIELD||hasMusterField(b);}
function hasMusterField(b){return withBoard(b,()=>Object.keys(S.infra||{}).some(n=>infraOn(n)&&!!hitOf("i:"+n,"muster_field")));}

// ---- Settle placement (flags): Grassland (a Hill is Grassland too), Province or Army Presence (checked when placed), Outlaw buffer, Hamlet range from the capital ----
function charterFlags(p){const M=mapState(),g=M.grid,f=[];if(!g)return f;const V=decodeGrid(g);
  const mine=mapSetts().filter(x=>String(x.cell.player)===String(p.id)),all=mapSetts(),cap=(p.board.settlements||[]).find(s=>s.capital);
  const capK=cap?settHex(p,cap):null;
  // the Hamlet range rule is checked on your own Hamlet only: the one nearest the capital that you chartered (not a captured one)
  const ownHamK=(()=>{const H=mine.filter(x=>x.cell.type==="Hamlet"&&(()=>{const s=settById(p,x.cell.sid);return !s||s.chartered==null||String(s.chartered)===String(p.id);})());
    return capK&&H.length?H.sort((a,b)=>hexDist(hk(a.k),hk(capK))-hexDist(hk(b.k),hk(capK)))[0].k:null;})();
  mine.forEach(x=>{const h=V.hex[x.k],nm=x.cell.type+" @ "+x.k;
    if(h&&(h.t==="mountain"||h.t==="water"))f.push("Settle: "+nm+" is on "+(RULE_NAME[h.t]||h.t));
    else if(h&&x.cell.type==="Village"&&h.t!=="plains")f.push("Settle: "+nm+" is not on Grassland (Villages are settled on Grassland only)");
    if(x.cell.settleWhy)f.push("Settle: "+nm+" "+x.cell.settleWhy);
    if(x.cell.type==="Hamlet"&&x.k===ownHamK){if(capK&&RC.HAMLET_RANGE!=null&&hexDist(hk(x.k),hk(capK))!==+RC.HAMLET_RANGE)f.push("Settle: Hamlet @ "+x.k+" is range "+hexDist(hk(x.k),hk(capK))+" from the capital (must be "+RC.HAMLET_RANGE+")");}
    if(RC.OUTLAW_BUFFER_RANGE!=null)Object.keys(M.outlaw).forEach(o=>{const d=hexDist(hk(x.k),hk(o));if(d<+RC.OUTLAW_BUFFER_RANGE)f.push("Settle: "+nm+" is range "+d+" from Outlaw Country @ "+o+" (min "+RC.OUTLAW_BUFFER_RANGE+")");});});
  // Setup › Deploy (checked on Turn 1): capital near the board edge; Outlaw Country seeded off the capital, clear of the Hamlet
  if(tTurn()===1&&capK){const ca=hk(capK),ob=+RC.OUTLAW_BUFFER_RANGE;
    if(V.hex[capK]&&!V.hex[capK].hill)f.push("Setup: capital @ "+capK+" is not on a Hill");   // Dec 15 2026 (designer): a starting Town goes on a Hill
    if(RC.CAPITAL_EDGE_RANGE!=null&&+g.width&&+g.height){const ed=mapEdgeDist(g,capK);
      if(ed>+RC.CAPITAL_EDGE_RANGE)f.push("Setup: capital @ "+capK+" is range "+ed+" from the board edge (max "+RC.CAPITAL_EDGE_RANGE+")");}
    const oc=outlawOf(p).filter(o=>!isWild(o));
    if(oc.length&&RC.OUTLAW_BUFFER_RANGE!=null){
      if(!oc.some(o=>hexDist(hk(o),ca)===ob))f.push("Setup: no Outlaw Country is exactly range "+ob+" from the capital @ "+capK);
      mine.filter(x=>x.cell.type==="Hamlet").forEach(x=>oc.forEach(o=>{const d=hexDist(hk(o),hk(x.k));
        if(d<=ob)f.push("Setup: Outlaw Country @ "+o+" is range "+d+" from Hamlet @ "+x.k+" (must be more than "+ob+")");}));}}
  return [...new Set(f)];}

// ---- Movement: Speed from data, legal hexes by terrain (Speed −X per Territory, Impassable, Water stop) ----
let SEL=null,MOVEMARCH=false,MOVEADJ=0;
function selArmy(){if(!SEL)return null;const p=pById(SEL.pid),a=p&&(p.board.armies||[]).find(x=>String(x.id)===String(SEL.aid));if(!a){SEL=null;return null;}return {p,a};}
function canMoveArmy(p){return !lockOn()||ADMIN||(!!myClaimP()&&String(myClaimP().id)===String(p.id));}
// Office of Works protects allied Armies while they occupy one of its protected Settlements.
function armyBesiegeExempt(p,a){const inside=armyInside(p,a);return !!inside&&besiegeExempt(inside.q);}
// Settlements an Army may enter (ruling): its owner's, or an Alliance member's / same household
function canEnterSett(p,q){if(!p||!q)return false;if(sameP(p,q))return true;const x=effPair(p.id,q.id);return !!x.household||sameAlliance(String(p.id),String(q.id));}
// the Settlement an Army is inside: own (a.sid) or allied (a.inAlly = {pid, sid})
function armyInside(p,a){if(a.sid!=null){const s=settById(p,a.sid);return s?{q:p,s}:null;}
  if(a.inAlly){const q=pById(a.inAlly.pid),s=q&&settById(q,a.inAlly.sid);return s?{q,s}:null;}return null;}
// one Army per Settlement (ruling): enter if empty; the controller's own Army may enter one an ally holds — the ally is pushed out (range 1)
function enterCheck(p,a,q,s){if(!canEnterSett(p,q))return {ok:false};const occ=armiesInside(q,s).filter(o=>o.a!==a);if(!occ.length)return {ok:true};
  if(sameP(p,q)&&occ.every(o=>!sameP(o.p,q)))return {ok:true,kick:occ.map(o=>({pid:String(o.p.id),aid:String(o.a.id)}))};return {ok:false,why:"occupied"};}
function freeHexNear(k){const M=mapState(),V=decodeGrid(M.grid),seen=new Set([k]);let ring=[k];
  for(let r=0;r<6&&ring.length;r++){const nx=[];for(const x of ring)for(const n of hexNb(x)){if(seen.has(n))continue;seen.add(n);const h=V.hex[n];if(!h)continue;
      if(!terrBlocked(h.t)&&!terrWaterStop(h.t)&&!M.cells[n]&&!M.camps[n])return n;nx.push(n);}ring=nx;}return null;}
function kickOut(q,s,list){const M=mapState(),sk=settHex(q,s),out=[];(list||[]).forEach(o=>{const p=pById(o.pid),a=p&&(p.board.armies||[]).find(x=>String(x.id)===String(o.aid));if(!a)return;
  delete a.inAlly;
  const k=sk?freeHexNear(sk):null;if(k){M.cells[k]={type:"Army",player:p.id,aid:a.id};mlogMove("p:"+p.id+":"+a.id,p.id,[sk,k]);}out.push((a.label||("Army "+a.id))+" ("+p.name+")"+(k?" → "+k:" — no free hex: off the map"));});return out;}
function armiesInside(q,s){const out=[];D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{const x=armyInside(p,a);if(x&&sameP(x.q,q)&&String(x.s.id)===String(s.id))out.push({p,a});}));return out;}
const T_EFF=Object.fromEntries(Object.entries(TREF.terrain||{}).map(([k,v])=>[k,String(v.Effect||"")]));
function terrPen(t){const m=/Speed\s*[-−](\d+)\s*per Territory/i.exec(T_EFF[RULE_NAME[t]]||"");return m?+m[1]:0;}
function terrBlocked(t){return /Impassable/i.test(T_EFF[RULE_NAME[t]]||"");}
function terrWaterStop(t){return /Must end move/i.test(T_EFF[RULE_NAME[t]]||"");}
function terrStrain(t){return /gains? Strained/i.test(T_EFF[RULE_NAME[t]]||"");}

function provinceOf(p){const M=mapState(),g=M.grid;if(!g)return new Set();const own=reachOwners(M,g.width,g.height),id=String(p.id);
  if(!REACH_C.prov[id]){const s=new Set();Object.keys(own).forEach(k=>{if(own[k].has(id))s.add(k);});REACH_C.prov[id]=s;}   // cached with reachOwners (60_map.js)
  return new Set(REACH_C.prov[id]);}
function moveTraits(p){return withBoard(p.board,()=>{const ks=Object.keys(PC).map(n=>"h:"+n).concat(Object.keys(S.infra||{}).filter(infraOn).map(n=>"i:"+n)),fk="F:"+(S.faction||"");
  const any=id=>ks.some(k=>efxOf(k,id).length);
  return {shipyard:any("shipyard"),bridges:any("bridges"),ignoreTerrain:!!hitOf(fk,"ignore_terrain"),mtnGrass:!!hitOf(fk,"mountain_grass"),fk};});}
// Move / Battle / Lay Siege / March when every Army on the map has Speed 0 (e.g. Winter): a flag, not a lock
const MOVE_ACTS=new Set(["Move","Battle","Lay Siege","March"]);
function moveSpeedFlag(p,action,sub){if(!p||!MOVE_ACTS.has(action)||String(sub||"").startsWith("gb:"))return "";
  const A=(p.board.armies||[]).map(a=>[a,armyHex(p,a)]).filter(x=>x[1]);if(!A.length)return "";
  return A.some(([a,k])=>speedOf(p,a,k).speed>0)?"":"Speed 0: no Army can move";}
function speedOf(p,a,startK,season){const parts=[],notes=[],b=p.board,sea=season||curSeason(),base=+((EQ.retinues[a.retinue]||{}).speed)||0;
  parts.push([a.retinue+" Speed",base]);
  const tr=moveTraits(p),prov=provinceOf(p),inProv=!!startK&&prov.has(startK);
  const sm=/All Armies gain Speed\s*([+\-−])\s?(\d+)/i.exec((SEAS[sea]||{}).effect||"");
  if(sm)parts.push([sea,(sm[1]==="+"?1:-1)*(+sm[2])]);
  withBoard(b,()=>{
    // registry Speed rows (_sp): k = startProv (only starting in your Reach) | others (other players' Armies) | season | cond | plain
    const scan=(key,src)=>efxOf(key,"_sp").forEach(r=>{const c=r.c,v=r.v;
      if(r.k==="startProv"){if(inProv)parts.push([src,v]);else notes.push(src+" "+(v>0?"+":"")+v+" (only starting in your Reach)");return;}
      if(r.k==="others")return;                                                                             // affects other players' Armies
      if(r.k==="season"){if(r.s===sea)parts.push([src,v]);else notes.push(src+" "+(v>0?"+":"")+v+" in "+r.s);return;}
      if(r.k==="cond"){notes.push(src+": "+c.trim()+" (not applied)");return;}
      parts.push([src,v]);});
    Object.keys(PC).forEach(n=>scan("h:"+n,n));
    Object.keys(S.infra||{}).filter(infraOn).forEach(n=>scan("i:"+n,n));
    Object.keys(S.wonders||{}).filter(infraOn).forEach(n=>scan("w:"+n,n));   // Dec 4 2026: Wonders (Colossus Speed +2)
    if(S.faction)scan(tr.fk,S.faction);});
  // other players' "Speed −X to non-allied / Enemy Armies in your Reach" where this Army starts
  const M=mapState(),g=M.grid;
  if(startK&&g){const own=reachOwners(M,g.width,g.height)[startK]||new Set();
    own.forEach(id=>{if(String(id)===String(p.id))return;const o=pById(id);if(!o)return;
      const war=!!effPair(p.id,o.id).war,ally=sameAlliance(p.id,o.id);
      withBoard(o.board,()=>{const scanO=(key,kind,src)=>efxOf(key,kind).forEach(r=>{if(!r.yp)return;
          if(r.en&&!war)return;if(r.na&&ally)return;parts.push([o.name+": "+src,r.v]);});
        Object.keys(PC).forEach(n=>scanO("h:"+n,"_sp",n));if(S.faction)scanO("F:"+S.faction,"_spo",S.faction);});});}
  // Public Order "Speed ±N" bands (cumulative, Era-scaled; Plague Pit-style doubling applies)
  {const dbl=poDoubled(),po=Math.max(PO_MIN,Math.min(PO_MAX,b.po||0));poActiveKeys(po,b).forEach(k=>poClauses(k).forEach(t=>{const e=POB(k),m=t.match(/^Speed\s*([+\-\u2212]\s?\d+)$/i);if(!m)return;const v=parseInt(m[1].replace(/\s/g,"").replace("\u2212","-"),10)*(dbl[e[0]]?2:1);
    parts.push(["Public Order: "+e[0]+(dbl[e[0]]?" ×2":""),v]);}));}
  if(MOVEADJ)parts.push(["adjust",MOVEADJ]);
  let sp=Math.max(0,parts.reduce((s,x)=>s+x[1],0));
  if(MOVEMARCH){sp*=(+RC.MARCH_MULTIPLIER||2);notes.unshift("March ×"+(+RC.MARCH_MULTIPLIER||2));}
  return {speed:sp,parts,notes,tr,prov};}
function hexNb(k){const [c,r]=hk(k);return [[0,-1],[0,1],[1,c%2?0:-1],[1,c%2?1:0],[-1,c%2?0:-1],[-1,c%2?1:0]].map(([oc,orr])=>(c+oc)+","+(r+orr));}
// Dijkstra over (hex, water state): 0 = land, 1 = on Water (must land next), 2 = landed after Water (move ends)
// ---- Presence (PRESENCE_RANGE): Territory within that Range of a non-allied Settlement, Army or Bandit Army can't be entered or
// passed through — except by a Move that ends adjacent to that Settlement / Army to Battle or Lay Siege (its own Presence is lifted for that Move).
// Dec 5 2026 (designer): the Presence of a player At War with the mover is open (o.open) — it may be entered, crossed and ended in, at the risk of Intercept
// Dec 19 2026 (designer): every player's Presence is open (Intercept for any non-allied player, o.icpt, no war needed); only Bandit Armies still block
function auraSources(p){const M=mapState(),out=[],PR=presR();
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k],q=cellPlayer(c);if(!q||sameP(q,p)||canEnterSett(p,q))return;const war=!!effPair(p.id,q.id).war;
    if(c.type==="Army"){const x=cellArmy(k),r=PR;
      out.push({k,r,kind:"battle",war:war&&!!x.a,icpt:!!x.a,open:true,label:q.name+" · "+(x.a?(x.a.label||("Army "+x.a.id)):"Army"),B:x.a?{pid:String(q.id),aid:String(x.a.id)}:null});}
    else{const cs=cellSett(k),r=cs.s&&settUnbuilt(cs.s)?0:presRof(q);
      const o={k,r,grp:k,kind:"siege",war:war&&!!cs.s&&!siegeBlocked(q.id,cs.s.id,p),join:war&&!!cs.s&&!!siegeJoinable(p,q.id,cs.s.id),icpt:!!cs.s&&!siegeBlocked(q.id,cs.s.id),open:true,label:q.name+" · "+(cs.s?(cs.s.name||cs.s.tier):c.type),tp:q.id,sid:cs.s?cs.s.id:null};
      const ph=presHexes(k);ph.forEach(h=>out.push(o));   // Garrison: the Settlement's hex
      if(!ph.length&&o.war&&!settUnbuilt(cs.s))out.push(Object.assign(o,{r:0,icpt:false,tgt:true}));}});   // Dec 23 2026: no Presence, still a target: Lay Siege moves and besieges in one action (it took a Move and then a second action)
  Object.keys(M.camps).forEach(k=>{const cp=M.camps[k];if(!banArmyAt(cp.n))return;
    out.push({k,r:PR,kind:"battle",war:true,bandit:true,open:true,label:"Bandit Army @ "+k,B:{kind:"bandit",camp:k}});});   // Dec 19 2026: open — it Intercepts instead (banditIntercept)
  return out.filter(o=>o.r>0||o.tgt);}
// the map hexes of a Settlement's Wards
function settWardHexes(pid,sid){const W=mapState().wards||{};return Object.keys(W).filter(k=>W[k]&&String(W[k].player)===String(pid)&&String(W[k].sid)===String(sid));}
function moveRange(p,a,startK){const M=mapState(),g=M.grid;if(!g||!startK)return null;const V=decodeGrid(g),S_=speedOf(p,a,startK),tr=S_.tr;
  const waterOK=k=>tr.shipyard||(tr.bridges&&S_.prov.has(k));
  const AS=auraSources(p),cov={},hexes=Object.keys(V.hex);
  AS.forEach((o,i)=>{const c=hk(o.k);o.set=new Set(hexes.filter(h=>hexDist(c,hk(h))<=o.r));if(!o.open)o.set.forEach(h=>{(cov[h]=cov[h]||[]).push(i);});});   // At War Presence doesn't block (Intercept instead)
  // ex = Presence(s) lifted for a run: a number or a Set. Starting inside non-allied Presence (ruling): it may be crossed, but the Move must end outside every Presence
  // lifting a Settlement's Presence lifts its Wards' too (same grp)
  const grp=i=>AS.map((o,j)=>j).filter(j=>j===i||(AS[i].grp!=null&&AS[j].grp===AS[i].grp));
  const startIn=new Set(cov[startK]||[]),lift=(...a)=>new Set([...startIn,...a.flatMap(grp)]);
  const blockedX=(h,ex)=>{const L=cov[h];if(!L)return false;const E=ex instanceof Set?ex:new Set([ex]);return L.some(i=>!E.has(i));};
  // one Dijkstra over (hex, water state): 0 land, 1 on Water (must land next), 2 landed after Water (move ends); ex = the Presence lifted for this run
  const run=ex=>{const key=(k,w)=>k+"|"+w,best={},prev={},Q=[[0,startK,0]],reach={};best[key(startK,0)]=0;
    while(Q.length){Q.sort((x,y)=>x[0]-y[0]);const [d,k,w]=Q.shift();if(d>best[key(k,w)])continue;
      if(k!==startK&&w!==1&&(!reach[k]||reach[k].cost>d))reach[k]={cost:d,w,from:key(k,w)};
      if(w===2)continue;
      hexNb(k).forEach(nk=>{const h=V.hex[nk];if(!h)return;const ht=tr.mtnGrass&&h.t==="mountain"?"plains":h.t;   // Tunnellers: mountain moves as grassland
        if(terrBlocked(ht))return;if(nk!==startK&&blockedX(nk,ex))return;
        const water=terrWaterStop(ht)&&!waterOK(nk),pen=tr.ignoreTerrain?0:terrPen(ht);
        let nw;if(w===1){if(water)return;nw=2;}else nw=water?1:0;
        const nd=d+1+pen;if(nd>S_.speed)return;const kk=key(nk,nw);
        if(best[kk]===undefined||nd<best[kk]){best[kk]=nd;prev[kk]=key(k,w);Q.push([nd,nk,nw]);}});}
    const fin=(k,x)=>{const path=[];let cur=x.from;while(cur){path.unshift(cur.split("|")[0]);cur=prev[cur];}
      return Object.assign({},x,{path,strain:path.some(z=>{const h=V.hex[z];return h&&terrStrain(tr.mtnGrass&&h.t==="mountain"?"plains":h.t)&&!tr.ignoreTerrain;})});};
    return {reach,fin};};
  const foe=k=>{const w=M.wards[k];return !!w&&String(w.player)!==String(p.id);};   // another player's Ward: no Move ends there
  // Dec 24 2026 (designer): Lay Siege from beside the Settlement or beside any of its Wards; no Move ends on another player's Ward, a siege's included
  const dest={},base=run(lift());
  Object.keys(base.reach).forEach(k=>{const x=base.reach[k];
    if(startIn.size&&cov[k])return;                                                  // started inside a Presence: end outside all of them
    if(!M.cells[k]&&!M.camps[k]&&!foe(k))dest[k]=base.fin(k,x);
    else if(M.cells[k]&&M.cells[k].type!=="Army"&&!M.camps[k]){const cs=cellSett(k),ent=cs.s?enterCheck(p,a,cs.p,cs.s):null;
      if(ent&&ent.ok)dest[k]=Object.assign(base.fin(k,x),{enter:{pid:String(cs.p.id),sid:cs.s.id,name:cs.s.name||cs.s.tier,kick:ent.kick||null}});}});
  // "If your Army begins a Move [on or] adjacent to a Body of Water, it may end that Move adjacent to any Territory of that Body of Water"
  // (Corsair Fleet; old Fleet Anchorage wording too): every land hex beside the Water connected to the start is a destination, whatever
  // the Speed; its path runs over that Water. An Army standing on Water (Sea Lanes) starts from that Water as well
  if(srcHas(p.board,"sail_water")){const isW=k=>{const h=V.hex[k];return !!h&&terrWaterStop(h.t);},prevW={},Q=hexNb(startK).concat([startK]).filter(isW);
    Q.forEach(k=>prevW[k]=null);while(Q.length){const k=Q.shift();hexNb(k).forEach(n=>{if(isW(n)&&!(n in prevW)){prevW[n]=k;Q.push(n);}});}
    Object.keys(prevW).forEach(w=>hexNb(w).forEach(k=>{const h=V.hex[k];if(!h||isW(k)||k===startK||dest[k]||terrBlocked(h.t)||M.cells[k]||M.camps[k]||foe(k)||cov[k])return;
      const path=[];let c=w;while(c){if(c!==startK)path.unshift(c);c=prevW[c];}dest[k]={cost:0,w:2,path:[startK].concat(path,[k]),strain:false,sail:true};}));}
  // Battle / Lay Siege: end adjacent to the target, through its own Presence (other non-allied Presence still blocks). The end hex
  // can't be within any other non-allied Presence, one the Move began in included: two Presences covering each other protect both
  // two passes: beside the target itself, then beside a Settlement's Wards (a Battle or a nearer Settlement keeps a shared hex)
  const RL={},sg0=a?armySieging(p,a):null;[0,1].forEach(pass=>AS.forEach((o,i)=>{if(o.ward||!o.war||(o.kind==="battle"&&!o.B))return;
    if(o.kind==="siege"&&sg0&&String(sg0.tp)===String(o.tp)&&String(sg0.sid)===String(o.sid))return;   // it is in that Siege already
    const near=pass?(o.kind==="siege"?settWardHexes(o.tp,o.sid):[]):[o.k];if(!near.some(c=>hexDist(hk(startK),hk(c))<=S_.speed+1))return;
    const R_=RL[i]||(RL[i]=run(lift(i))),own=new Set(grp(i));
    near.forEach(c=>hexNb(c).forEach(k=>{const x=R_.reach[k];if(!x||k===startK||M.cells[k]||M.camps[k]||foe(k)||blockedX(k,own))return;   // already adjacent: use Engage in the panel
      if(dest[k]&&dest[k].engage)return;dest[k]=Object.assign(R_.fin(k,x),{engage:o,plain:dest[k]||null});}));}));
  return {speed:S_,dest,aura:cov,inAura:startIn.size>0};}
// "your Harbor's Body of Water" (glossary Body of Water): every Water Territory within Reach of a Settlement where p has an active Harbor,
// and every Water Territory connected to one of those (Water touching Water)
function harborWaters(p){const M=mapState(),out=new Set();if(!p||!M.grid)return out;const V=decodeGrid(M.grid),isW=k=>{const h=V.hex[k];return !!h&&terrWaterStop(h.t);},Q=[];
  (p.board.placed||[]).forEach(q=>{if(q.name!=="Harbor"||!pActive(q))return;const s=settById(p,q.sid),k=s?settHex(p,s):null;if(!k)return;const r=settReach(p,s),c=hk(k);
    Object.keys(V.hex).forEach(w=>{if(isW(w)&&!out.has(w)&&hexDist(c,hk(w))<=r&&reachHeld(p,w)){out.add(w);Q.push(w);}});});
  while(Q.length){const k=Q.shift();hexNb(k).forEach(n=>{if(isW(n)&&!out.has(n)){out.add(n);Q.push(n);}});}
  return out;}
// Army a of p is on or adjacent to p's Harbor's Body of Water (Beachhead Assault)
function byHarborWater(p,a){const k=armyHex(p,a);if(!k)return false;const W=harborWaters(p);return W.has(k)||hexNb(k).some(n=>W.has(n));}
function moveInfo(){const x=selArmy();if(!x)return null;const k=armyHex(x.p,x.a);if(!k)return {p:x.p,a:x.a,k:null,err:"Army is not on the map"};
  return Object.assign({k,p:x.p,a:x.a},moveRange(x.p,x.a,k)||{});}
// an Army that actually moves ends its Muster Timer, its Pillage and the Siege it is laying
function moveStops(p,a){const out=[];if(a.muster&&a.muster.n>0){delete a.muster;out.push("Muster");}else delete a.muster;
  if(a.pillage){delete a.pillage;out.push("Pillage");}
  siegeLeave(p.id,a.id).forEach(({t,on})=>out.push((on?"its part in the Siege":"Siege")+(t.label?" ("+t.label+")":"")));
  return out;}
// ---- a Siege that ends without a win (Dec 24 2026, designer; Dec 5–23 the Army marched home): the besieging Army stays where it is.
// It may be Intercepted there as any Army (interceptSweep in the Rest Phase).
function siegeRetreat(p,a,why){if(!p||!a||!(p.board.armies||[]).includes(a)||!((+a.count||0)>0))return "";
  const m=p.name+"'s "+armyName(a)+" breaks off the Siege"+(why?" ("+why+")":"")+" and stays where it is";noteAdd(p,m);return m;}
// ---- Intercept (Dec 5 2026, designer): an Army that moves into the Presence of a player At War with it (one of their Armies, or a
// Settlement's Garrison) lets that player perform a Battle action targeting it at once, free. A Presence it started in isn't
// entered; the target of its own Battle / Lay Siege doesn't Intercept (that fight happens anyway). One per player. Queued; an AI
// seat takes it only at its hunting odds. path: the Territories entered, in order; ex: {pid,aid} or {tp,sid} of its target.
// Dec 19 2026 (designer): "A Bandit Army Intercepts each Army that comes within its Presence (the Host resolves it)." Entered = a
// Territory of path within its Presence when the start (k0) wasn't; the Army's own Battle target doesn't Intercept it.
function banditIntercept(p,a,path,k0,ex){const M=mapState(),PR=presR(),out=[];path=icptPath(p,a,path);if(!PR||!path.length)return out;
  Object.keys(M.camps).forEach(k=>{const cp=M.camps[k];if(!banArmyAt(cp.n)||cp.blocked||(ex&&ex.camp===k))return;const c=hk(k),inR=h=>hexDist(c,hk(h))<=PR;
    if((k0&&inR(k0))||!path.some(inR))return;
    bqAdd({kind:"battle",A:{kind:"bandit",camp:k},B:{pid:String(p.id),aid:String(a.id)},seize:"A",src:"Intercept (Bandit Army)"});
    const m="Intercept: the Bandit Army @ "+k+" Battles "+armyName(a)+" — queued";out.push(m);noteAdd(p,m);});
  return out;}
// Dec 19 2026 (designer): an Army in a Settlement can't be Intercepted (Battle: "not in a Settlement"): entering the Settlement isn't
// coming within a Presence, but a Presence it crossed on the way still counts
function icptPath(p,a,path){const x=armyInside(p,a),sk=x?settHex(x.q,x.s):null;return sk?path.filter(h=>h!==sk):path;}
function interceptMove(p,a,path,k0,ex,AS0){const out=[];path=icptPath(p,a,path);if(!path.length)return out;
  interceptWho(p,a,path,k0,ex,AS0).forEach(({q,x,A,what})=>{
    if(!aiOn(q)){icptOffer(q,A,{pid:String(p.id),aid:String(a.id)});out.push(q.name+"'s "+what+" may Intercept it");noteAdd(q,"Intercept: your "+what+" may Battle "+p.name+" · "+armyName(a)+" (once this turn)");return;}   // "may": a person chooses (Dec 28 2026: it was queued for them)
    if(typeof aiWinChance==="function"){const sp=typeof aiSpine==="function"?aiSpine(q):{};if(aiWinChance(x,a)<(sp.winHunt??0.55))return;}
    icptMark(q,A.aid);bqAdd({kind:"battle",A,B:{pid:String(p.id),aid:String(a.id)},seize:"A",src:"Intercept"});
    out.push("Intercept: "+q.name+"'s "+what+" Battles it — queued");noteAdd(q,"Intercept: "+p.name+"'s "+armyName(a)+" is within your "+what+"'s Presence — Battle queued");});
  return out;}
// ---- Intercept (Dec 19 2026, designer): once per turn — in the Rest Phase or when an Army comes within Presence — each of your Armies (Garrisons with March-Tower) may perform a
// Battle action (Seize the Initiative) that targets a non-allied Army (March-Tower Garrisons: or a Bandit Camp) within its Presence
// that is in Territory you Control or no one Controls. No war needed. Checked along each Move (interceptWho), then swept in the
// Rest Phase after Sally Forth (restOpen; Dec 24 2026, was the Empire Phase; every pair), and after a Move (only pairs with the Army that moved: focus): AI seats take it at their hunting odds; a human seat gets a note once per turn.
function icptCtrlOk(q,h){const M=mapState(),g=M.grid;if(!g)return false;const own=reachOwners(M,g.width,g.height)[h];return !own||!own.size||own.has(String(q.id));}
function icptUsed(q,aid){const u=(q.board.icT||{})[String(aid)];return u===tTurn();}
function icptMark(q,aid){(q.board.icT=q.board.icT||{})[String(aid)]=tTurn();}
// ex: what the Army that moved is attacking ({pid,aid} or {tp,sid}). "A Force that is the target of a Battle or Lay Siege action can't Intercept
// the Force performing it" (Dec 28 2026: the sweep queued a second Battle between the same two)
function interceptSweep(focus,ex){const M=mapState(),exA=ex?(ex.sid!=null?String(ex.tp)+":g:"+ex.sid:ex.aid!=null?String(ex.pid)+":"+ex.aid:null):null,isEx=s=>!!exA&&String(s.pid)+":"+String(s.aid)===exA;const fk=focus?String(focus.pid)+":"+String(focus.aid):null,isF=s=>!!fk&&String(s.pid)+":"+String(s.aid)===fk;if(!M.grid||!gameStarted()||(typeof setupOn==="function"&&setupOn()))return;const PR=presR();
  (typeof tOrder==="function"&&tOrder().length?tOrder():D.players).forEach(q=>{const gi=srcHas(q.board,"garrison_intercept"),srcs=[];   // clockwise from the Host
    (q.board.armies||[]).forEach(x=>{const k=armyHex(q,x);if(k&&+x.count>0&&!armyHeld(q,x)&&!armyBlocked(q,x))srcs.push({x,A:{pid:String(q.id),aid:String(x.id)},hx:[hk(k)],r:PR,what:"Army"});});
    if(gi)(q.board.settlements||[]).forEach(s=>{const g=garrisonOf(q,s.id),sk=g&&settHex(q,s);if(sk&&+g.count>0)srcs.push({x:g,A:{pid:String(q.id),aid:"g:"+s.id},hx:presHexes(sk).map(hk),r:presRof(q),what:"Garrison",camps:srcHas(q.board,"garrison_icpt_camps")});});
    srcs.forEach(S_=>{if(icptUsed(q,S_.A.aid))return;const near=k=>S_.hx.some(c=>hexDist(c,hk(k))<=S_.r);let T=[];
      Object.keys(M.cells).forEach(n=>{const c=M.cells[n];if(!c||c.type!=="Army"||!near(n)||!icptCtrlOk(q,n))return;const y=cellArmy(n);
        if(y.p&&y.a&&!sameP(y.p,q)&&!canEnterSett(q,y.p)&&+y.a.count>0&&!armyInside(y.p,y.a))T.push({B:{pid:String(y.p.id),aid:String(y.a.id)},o:y.a,label:y.p.name+" · "+armyName(y.a)});});
      Object.keys(M.camps).forEach(n=>{const cp=M.camps[n];if(cp.out||!near(n)||!icptCtrlOk(q,n))return;if(!(S_.camps||banArmyAt(cp.n)))return;
        const B={kind:"bandit",camp:n},o=sideArmy(B).a;if(o&&+o.count>0)T.push({B,o,label:(banArmyAt(cp.n)?"Bandit Army":"Bandit Camp")+" @ "+n});});
      if(isEx(S_.A))return;if(fk&&isF(S_.A))T=T.filter(t=>!isEx(t.B));if(fk&&!isF(S_.A))T=T.filter(t=>isF(t.B));   // after a Move: only the Army that moved, as Interceptor or target
      if(!T.length)return;
      if(aiOn(q)&&typeof aiWinChance==="function"){const thr=(typeof aiSpine==="function"?aiSpine(q):{}).winHunt??0.55;let best=null;
        T.forEach(t=>{let w=0;try{w=aiWinChance(sideArmy(S_.A).a||S_.x,t.o);}catch(e){}if(w>=thr&&(!best||w>best.w))best={t,w};});
        if(best){icptMark(q,S_.A.aid);bqAdd({kind:"battle",A:S_.A,B:best.t.B,seize:best.t.B.kind==="bandit"?"":"A",src:"Intercept"});
          noteAdd(q,"Intercept: your "+S_.what+" Battles "+best.t.label+" ("+Math.round(100*best.w)+"% to win)");}}
      else{T.forEach(t=>icptOffer(q,S_.A,t.B));const pt=PT(q),key=S_.A.aid+"@"+tTurn();pt.icNote=pt.icNote||{};if(pt.icNote[key])return;pt.icNote[key]=1;
        noteAdd(q,"Intercept: your "+S_.what+" may Battle "+T.map(t=>t.label).join(" / ")+" (once this turn)");}});});}
// ---- a person's Intercepts and Sally Forths, asked on their own cards (Dec 28 2026: a note without a button, and the map's Settlement card) ----
function icptOffer(q,A,B){const b=q.board,k=JSON.stringify([A.aid,B.kind==="bandit"?"c:"+B.camp:B.pid+":"+B.aid]);b.icO=(b.icO||[]).filter(x=>x.t===tTurn());if(!b.icO.some(x=>x.k===k))b.icO.push({id:tTurn()+":"+k,k,A,B,t:tTurn()});}
function icptOffers(q){const live=s=>{const o=sideArmy(s);return !!(o&&o.a&&+o.a.count>0);};
  return (q.board.icO||[]).filter(x=>{if(x.t!==tTurn()||x.no||icptUsed(q,x.A.aid)||!live(x.A)||!live(x.B))return false;
    const m=sideArmy(x.A),y=sideArmy(x.B);if(!String(x.A.aid).startsWith("g:")&&(armyHeld(q,m.a)||armyBlocked(q,m.a)))return false;
    return x.B.kind==="bandit"||!(canEnterSett(q,y.p)||armyInside(y.p,y.a));});}
function icptHTML(p){if(!p||!canAct(p))return "";const L=icptOffers(p);if(!L.length)return "";
  return dockCard("Intercept",L.map(x=>'<div class="tb-row"><span style="flex:1">'+esc(bqSideName(x.A))+' <span class="note">vs</span> '+esc(bqSideName(x.B))+'</span><button data-do="icptGo" data-who="'+p.id+'" data-k="'+esc(x.k)+'">Intercept ▸</button><button data-do="icptNo" data-who="'+p.id+'" data-k="'+esc(x.k)+'">pass</button></div>').join(""),
    L.some(x=>x.B.kind!=="bandit"&&effPair(p.id,x.B.pid).war)?"now":"");}
DO.icptNo=el=>{const p=pOf(el);if(!p||!canAct(p))return;(p.board.icO||[]).forEach(x=>{if(x.k===el.dataset.k)x.no=1;});rlCommit();};
DO.icptGo=el=>{const p=pOf(el),x=p&&canAct(p)&&icptOffers(p).find(x=>x.k===el.dataset.k);if(!x)return;icptMark(p,x.A.aid);bqStart({kind:"battle",A:x.A,B:x.B,seize:x.B.kind==="bandit"?"":"A",src:"Intercept"});};
// Rest Phase: "The besieged player may Sally Forth with a Force or Garrison inside"
function sallies(p){const M=mapState(),out=[];realmTimers().filter(t=>t.kind==="siege"&&String(t.tp)===String(p.id)&&+t.n>0).forEach(t=>{const st=settById(p,t.sid);if(!st)return;let att=null;
    if(t.bandit){const ck=Object.keys(M.camps||{}).find(k=>M.camps[k].uid===t.bandit);att=ck?{kind:"bandit",camp:ck}:null;}
    else if(t.by!=null&&t.aid!=null){const bp=pById(t.by);if(bp&&!srcHas(bp.board,"no_sally_forth"))att=siegeLead(t);}
    const o=att&&sideArmy(att).a;if(!o||!(+o.count>0)||bq().some(b=>b.kind==="sally"&&bqSideKey(b.B)===bqSideKey(att)))return;
    const due=sallyDue(t);siegeDefenders(p,st,t).filter(B=>B.pid===String(p.id)).forEach(B=>out.push({A:B,B:att,t,due:!!due&&String(due.id)===B.aid}));});return out;}
function sallyHTML(p){if(!p||!canAct(p)||tPhase()!=="rest")return "";const L=sallies(p);if(!L.length)return "";
  return dockCard("Sally Forth",L.map((x,i)=>'<div class="tb-row"><span style="flex:1">'+esc(bqSideName(x.A))+' <span class="note">vs</span> '+esc(bqSideName(x.B))+' <span class="note">Siege Timer '+x.t.n+(x.due?' · due':'')+'</span></span><button data-do="sallyGo" data-who="'+p.id+'" data-k="'+esc(bqSideKey(x.A)+">"+bqSideKey(x.B))+'">Sally Forth ▸</button></div>').join(""),L.some(x=>x.due)?"now":"");}
DO.sallyGo=el=>{const p=pOf(el),x=p&&canAct(p)&&tPhase()==="rest"&&sallies(p).find(x=>bqSideKey(x.A)+">"+bqSideKey(x.B)===el.dataset.k);if(x)bqStart({kind:"sally",A:x.A,B:x.B,seize:"",src:"Sally Forth"});};
// the pieces that may Intercept a Move along path (one per player, with Retinues): [{q, x (Army / Garrison), A (Battle side), what}]
function interceptWho(p,a,path,k0,ex,AS0){if(!p||!a||!path||!path.length)return [];
  const AS=(AS0||auraSources(p)).filter(o=>!o.bandit&&o.icpt),cov=h=>AS.filter(o=>hexDist(hk(o.k),hk(h))<=o.r),start=new Set(k0?cov(k0):[]),met=[],seen=new Set();
  path.forEach(h=>cov(h).forEach(o=>{if(start.has(o))return;
    if(o.kind==="battle"&&o.B){if(ex&&ex.aid!=null&&String(ex.pid)===String(o.B.pid)&&String(ex.aid)===String(o.B.aid))return;
      const q=pById(o.B.pid),x=q&&(q.board.armies||[]).find(z=>String(z.id)===String(o.B.aid));if(x&&!seen.has(String(q.id))&&!icptUsed(q,String(x.id))&&!armyBlocked(q,x)&&icptCtrlOk(q,h)){seen.add(String(q.id));met.push({q,x,A:{pid:String(q.id),aid:String(x.id)},what:"Army"});}}
    else if(o.kind==="siege"&&o.tp!=null&&o.sid!=null){if(ex&&ex.sid!=null&&String(ex.tp)===String(o.tp)&&String(ex.sid)===String(o.sid))return;
      const q=pById(o.tp),x=q&&garrisonOf(q,o.sid);if(x&&!seen.has(String(q.id))&&srcHas(q.board,"garrison_intercept")&&!icptUsed(q,"g:"+o.sid)&&icptCtrlOk(q,h)){seen.add(String(q.id));met.push({q,x,A:{pid:String(q.id),aid:"g:"+o.sid},what:"Garrison"});}}}));
  return met.filter(m=>(+m.x.count||0)>0);}
// Peace Treaty (Dec 5 2026, designer): ends every Siege between the two players; the besieging Armies stay where they are (siegeRetreat)
function peaceEndSieges(p,q){if(!p||!q)return [];const T=realmTimers(),out=[],ret=[],ids=[String(p.id),String(q.id)];
  for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.kind!=="siege"||t.bandit||t.by==null)continue;const by=String(t.by),tp=String(t.tp);
    const F=siegeForces(t),give=f=>{const o=pById(f.pid),a=o&&(o.board.armies||[]).find(x=>String(x.id)===f.aid);if(a)ret.push([o,a]);};
    if(ids.includes(tp)&&!ids.includes(by)){F.filter(f=>ids.includes(f.pid)).forEach(f=>{if(siegeDrop(t,f.pid,f.aid))give(f);});continue;}   // an ally's Siege goes on without them
    if(!(ids.includes(by)&&ids.includes(tp)&&by!==tp))continue;T.splice(i,1);out.push("Siege of "+(t.label||"")+" ends (Peace Treaty)");F.forEach(give);}
  ret.forEach(([b,a])=>{const m=siegeRetreat(b,a,"Peace Treaty");if(m)out.push(m);});
  out.forEach(m=>[p,q].forEach(x=>noteAdd(x,m)));return out;}
// an Army ended a Move action at hex k: other players' "ends a Move action in your Reach" effects (Toll House, Beacon Towers)
function moveEndTriggers(p,k){const own=terrOwners()[k],out=[];if(!own)return out;
  D.players.forEach(q=>{if(sameP(q,p)||!own.has(String(q.id)))return;const ally=alliedP(p,q);
    if(!ally)srcMatch(q.board,"toll_extort").forEach(x=>{const t=extortGold({b:p.board},{b:q.board},+x.m[1],x.n);
      const m=q.name+" extorts "+t.toLocaleString()+" from "+p.name+" ("+x.n+")";out.push(m);noteAdd(q,m);});
    srcMatch(q.board,"toll_diplomacy").forEach(x=>{
      const m=x.n+" ("+q.name+"): may Perform a Diplomacy action targeting "+p.name+" (once per turn)";out.push(m);noteAdd(q,m);});
    if(!ally)srcMatch(q.board,"beacon_move").forEach(x=>{
      const m=x.n+" ("+q.name+"): may immediately perform a Prowess action";out.push(m);noteAdd(q,m);if(aiOn(q))BEACON_Q.push(String(q.id));else mvGrant(q,{src:x.n});});});
  return out;}
// a player performed a March action: "Whenever an at-War player performs a March action, you may perform a Prowess action" (Beacon Towers)
function marchTriggers(p){const out=[];D.players.forEach(q=>{if(sameP(q,p)||!atWarPair(p,q))return;
  srcMatch(q.board,"march_war_act").forEach(x=>{const m=x.n+" ("+q.name+"): "+p.name+" Marched · may perform a Prowess action";out.push(m);noteAdd(q,m);if(aiOn(q))BEACON_Q.push(String(q.id));else mvGrant(q,{src:x.n});});});
  return out;}
const BEACON_Q=[];   // seats whose Beacon Towers fired (the AI layer takes the Prowess action, 59q_ai_beacon.js)
// an Army ended a Prowess action that isn't a Move (Pillage, Muster) where it stands: the same Province effects (Toll House, Beacon Towers)
function prowessEndTriggers(c,a){const k=a&&armyHex(c.o,a);if(!k)return;moveEndTriggers(c.o,k).forEach(m=>c.log(m));}
// "Non-allied Armies that Move onto a Water Territory in your Reach gain Blocked" (False Lights): who catches this path
function waterBlockers(p,path,from){const M=mapState();if(!M.grid||!path.length)return [];const V=decodeGrid(M.grid),own=terrOwners(),out=[];
  D.players.forEach(q=>{if(alliedP(p,q))return;srcMatch(q.board,"water_blocked").forEach(x=>{
    if(path.some(z=>{const h=V.hex[z];return !!h&&terrWaterStop(h.t)&&!!own[z]&&own[z].has(String(q.id));})){out.push(x.n+" · "+q.name);if(!immuneBlocked(p))hitAdd(p,q,x.n,{x:["Your Army gains Blocked"]});noteAdd(q,x.n+": "+p.name+"'s Army gains Blocked");}});
    // "The first at-War Army to enter your Reach each turn gains Blocked" (Caravanery): entering = the path steps from outside it to inside
    if(atWarPair(p,q)&&srcHas(q.board,"first_war_blocked")){const inQ=z=>!!own[z]&&own[z].has(String(q.id));
      if(q.board.warBlockT!==tTurn()&&path.some((z,i)=>inQ(z)&&!inQ(i?path[i-1]:from))){q.board.warBlockT=tTurn();srcMatch(q.board,"first_war_blocked").slice(0,1).forEach(x=>{out.push(x.n+" · "+q.name);if(!immuneBlocked(p))hitAdd(p,q,x.n,{x:["Your Army gains Blocked"]});noteAdd(q,x.n+": "+p.name+"'s Army gains Blocked");});}}});
  return out;}
function moveArmyTo(dk){const mi=moveInfo();if(!mi||!mi.dest||!mi.dest[dk]||(MVPLAIN&&mi.dest[dk].engage&&!mi.dest[dk].plain))return false;
  if(armyHeld(mi.p,mi.a)){flash("This Army can't Move while besieged (Sally Forth only)");return false;}
  if(armyBlocked(mi.p,mi.a)){blockedMoveFails(mi.p,mi.a);SEL=null;save();render();return false;}const M=mapState(),d=MVPLAIN&&mi.dest[dk].engage?mi.dest[dk].plain:mi.dest[dk],p=mi.p,a=mi.a;a.movedT=tTurn();a.movedN=(D.mvSeq=(+D.mvSeq||0)+1);   // when it last moved (Baggage Train: that Army acts again)
  const was=armyInside(p,a),from=was?(was.s.name||was.s.tier):mi.k;
  const ck=Object.keys(M.cells).find(k=>{const c=M.cells[k];return c.type==="Army"&&String(c.player)===String(p.id)&&cellArmy(k).a===a;});
  const old=ck?M.cells[ck]:null;if(ck)delete M.cells[ck];
  delete a.inAlly;delete a.sid;
  let kicked=[];if(d.enter){const eq=pById(d.enter.pid),es=eq&&settById(eq,d.enter.sid);if(d.enter.kick&&es)kicked=kickOut(eq,es,d.enter.kick);
    if(String(d.enter.pid)===String(p.id))a.sid=d.enter.sid;else a.inAlly={pid:d.enter.pid,sid:d.enter.sid};}
  else if(dk!==ck||!old)M.cells[dk]=Object.assign({},old||{},{type:"Army",player:p.id,aid:a.id});else M.cells[dk]=old;
  mlogMove("p:"+p.id+":"+a.id,p.id,[mi.k].concat((d.path||[]).filter(h=>h!==mi.k&&h!==dk),[dk]));
  if(d.strain){whyAdd(a,"strained","it Moved through Barrens");a.strained=true;}
  const stopped=(d.enter||dk!==ck)?moveStops(p,a):[],trig=(d.enter||dk!==ck)?moveEndTriggers(p,dk):[];
  if(MOVEMARCH)marchTriggers(p).forEach(m=>trig.push(m));
  const fl=waterBlockers(p,d.path||[],mi.k);if(fl.length){whyAdd(a,"blocked",fl.join(", "));a.blocked=true;a.blockedT=tTurn();trig.push("Blocked ("+fl.join(", ")+")");}
  const owner=pById(PT(p).holdMove&&PT(p).holdMove.holderPid),hp=owner&&PT(owner).holdMove;if(hp&&hp.turn===tTurn()&&String(hp.aid)===String(a.id)){
    if(String(hp.key).startsWith("standing:"))delete (PT(owner).standingPending||{})[hp.key];
    else{PT(owner).holdingActs=PT(owner).holdingActs||{};PT(owner).holdingActs[hp.key]=tTurn();}
    delete PT(owner).holdMove;noteAdd(owner,hp.key.split(":")[1]+": Move performed by "+armyName(a));}
  flash((a.label||("Army "+a.id))+" moved "+from+" → "+(d.enter?"inside "+d.enter.name:dk)+" ("+d.cost+" of "+mi.speed.speed+")"+(d.strain?" · Strained (Barrens)":"")+(d.sail?" · sailed":d.w===2?" · Water: move ends":"")+(kicked.length?" · pushed out: "+kicked.join(", "):"")+(stopped.length?" · ends "+stopped.join(", "):"")+(trig.length?" · "+trig.join(" · "):""));
  SEL=null;INSP=dk;
  if(d.engage){const o=d.engage;if(o.kind==="siege"){const q=pById(o.tp),n=laySiegeStart(p,a,q,q&&settById(q,o.sid));
      flash(siegeStartTxt(p,a,o.label,n));}
    else bqStart({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:o.B,seize:o.bandit?"":"A",src:o.bandit?"vs Bandits":"Battle action"});}
  const o=d.engage,ex=o?(o.kind==="siege"?{tp:o.tp,sid:o.sid}:o.B&&o.B.pid!=null?{pid:o.B.pid,aid:o.B.aid}:null):null;   // Intercept along the path
  {
    const pth=(d.path||[]).filter(h=>h!==mi.k).concat(d.path&&d.path.includes(dk)?[]:[dk]);
    interceptMove(p,a,pth,mi.k,ex).forEach(m=>flash(m));banditIntercept(p,a,pth,mi.k,o&&o.B&&o.B.kind==="bandit"?o.B:null).forEach(m=>flash(m));}
  interceptSweep({pid:String(p.id),aid:String(a.id)},ex);   // Dec 19 2026: the Army that moved, now within a Presence or bringing one into range
  return true;}
function moveOverlay(R_,dx,dy,pts){const V=mvView();if(V)return mvOverlay(V,R_,dx,dy,pts);const mi=moveInfo();if(!mi||!mi.dest)return "";let s="";
  if(mvMode(mi.p,mi.a)==="none"){Object.keys(mi.dest).concat([mi.k]).forEach(k=>{const [c,r]=hk(k),cx=R_+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0),me=k===mi.k;   // no action to use: only how far it reaches
      s+='<polygon points="'+pts(cx,cy)+'" fill="#ffffff" fill-opacity="'+(me?0:.12)+'" stroke="'+(me?'#f3d38a':'#fff')+'" stroke-opacity="'+(me?1:.4)+'" stroke-width="'+(me?3:1)+'"'+(me?'':' stroke-dasharray="3 3"')+' pointer-events="none"/>';});return s;}
  Object.keys(mi.aura||{}).forEach(k=>{if(mi.dest[k])return;const [c,r]=hk(k),cx=R_+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0);
    s+='<polygon points="'+pts(cx,cy)+'" fill="#b3392f" fill-opacity=".16" stroke="#b3392f" stroke-opacity=".35" stroke-width=".8" pointer-events="none"/>';});
  Object.keys(mi.dest).forEach(k=>{const [c,r]=hk(k),cx=R_+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0),d=mi.dest[k];
    if(d.engage){s+='<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="#ef5350" fill-opacity=".28" stroke="#ef5350" stroke-width="2.4" style="cursor:pointer"><title>'+k+' · '+(d.engage.kind==="siege"?(d.engage.join?"Join the Siege":"Lay Siege"):"Battle")+': '+esc(d.engage.label)+' · cost '+d.cost+'</title></polygon>'+
        '<text x="'+cx.toFixed(1)+'" y="'+(cy+3).toFixed(1)+'" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff" stroke="#111" stroke-width=".4" pointer-events="none">'+(d.engage.kind==="siege"?"siege ":"⚔ ")+d.cost+'</text>';return;}
    if(d.enter){s+='<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="#f3d38a" fill-opacity=".22" stroke="#f3d38a" stroke-width="2.6" style="cursor:pointer"><title>'+k+' · enter '+esc(d.enter.name)+' · cost '+d.cost+'</title></polygon>'+
        '<text x="'+cx.toFixed(1)+'" y="'+(cy-R_*.55).toFixed(1)+'" text-anchor="middle" font-size="8" font-weight="700" fill="#f3d38a" stroke="#111" stroke-width=".4" pointer-events="none">enter '+d.cost+'</text>';return;}
    s+='<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="#ffffff" fill-opacity=".38" stroke="#111" stroke-width="1.4" style="cursor:pointer"><title>'+k+' · cost '+d.cost+(d.w===2?' · after Water: move ends':'')+(d.strain?' · Barrens: Strained':'')+'</title></polygon>'+
       '<text x="'+cx.toFixed(1)+'" y="'+(cy+3).toFixed(1)+'" text-anchor="middle" font-size="8" fill="#111" pointer-events="none">'+d.cost+'</text>';});
  const [c,r]=hk(mi.k),cx=R_+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0);
  s+='<polygon points="'+pts(cx,cy)+'" fill="none" stroke="#f3d38a" stroke-width="3" pointer-events="none"/>';
  return s;}
function movePanelHTML(){const mi=moveInfo();if(!mi)return "";
  if(mi.err)return '<div class="flagbox">⚑ '+esc(mi.err)+'</div>';
  const S_=mi.speed,blk=armyBlocked(mi.p,mi.a),held=armyHeld(mi.p,mi.a);
  const md=mvMode(mi.p,mi.a),V=md==="act"?mvView():null,hand=gameStarted()&&!setupOn()&&mvHandOK()?'<label class="note mv-hand"><input type="checkbox" data-do="mvhand" data-nav="1"'+(MVHAND?' checked':'')+'> by hand</label>':'';
  if(V||md==="none")return '<div class="sec">'+(V?'Act':'Move')+'</div><div class="mv-box"><div><b>'+esc(armyName(mi.a))+'</b> — Speed <b>'+S_.speed+'</b> <span class="note">('+S_.parts.map(x=>esc(x[0])+' '+(x[1]>0?'+':'')+x[1]).join(' · ')+')</span></div>'+
    (S_.notes.length?'<div class="note">'+S_.notes.map(esc).join(' · ')+'</div>':'')+(V?mvActHTML(V):(held?'<div class="flagbox">⚑ Can’t Move while besieged (Sally Forth only)</div>':'<div class="note">No Prowess action to use now</div>')+'<div class="pf-go"><button id="mvCancel" data-nav="1">cancel</button></div>')+hand+'</div>';
  const v=armyVals(mi.a,armyUFor(mi.p));
  return '<div class="sec">Move</div><div><b>'+esc(armyName(mi.a))+'</b> — Speed <b>'+S_.speed+'</b> <span class="note">('+S_.parts.map(x=>esc(x[0])+' '+(x[1]>0?'+':'')+x[1]).join(' · ')+')</span>'+
    (S_.notes.length?'<div class="note">'+S_.notes.map(esc).join(' · ')+'</div>':'')+
    (held?'<div class="flagbox">⚑ Can’t Move while besieged (Sally Forth only)</div>':blk?'<div class="flagbox">⚑ Blocked: this Move will fail</div>':'')+
    '<div class="bcrow"><label class="note"><input type="checkbox" id="mvMarch" data-nav="1"'+(MOVEMARCH?' checked':'')+'> March</label> adjust <input id="mvAdj" data-nav="1" type="number" value="'+MOVEADJ+'" style="width:46px"> <button id="mvCancel" data-nav="1">cancel</button>'+hand+
    ' <span class="note">'+Object.keys(mi.dest).length+' reachable · click a lit hex'+(Object.values(mi.dest).some(d=>d.enter)?' · gold = enter Settlement':'')+(Object.values(mi.dest).some(d=>d.engage)?' · red = Battle / Lay Siege':'')+(Object.keys(mi.aura||{}).length?' · shaded = non-allied Presence':'')+'</span>'+(mi.inAura?'<div class="note">Inside a non-allied Presence: may only move out of it'+(Object.keys(mi.dest).length?'':' — no exit in reach, can\u2019t move')+'.</div>':'')+'</div></div>';}

let MAPSEL=null;
function set(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}
function computeAll(){recomputePC();const have=new Set(Object.keys(PC));const {earned,craft,tc}=computeEarned(have);computeTotals(have,earned,tc);renderArmy();}

