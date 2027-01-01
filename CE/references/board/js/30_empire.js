// ---- catalog ----
const TYPES=[...new Set(NAMES.map(n=>R[n].type))].sort();
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{
  tab=t.dataset.k; document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===t));
  document.getElementById("typeFilters").style.display = "none";
  renderList();
});
function buildFilters(){const box=document.getElementById("typeFilters");box.innerHTML="";box.style.display="none";}
// Monument toggle: sits on the Available / All line of the catalog
function monChip(){const t="Monument";if(!TYPES.includes(t))return null;const c=document.createElement("span");c.className="chip"+(activeTypes.has(t)?" on":"");c.textContent=t;
  c.onclick=()=>{activeTypes.has(t)?activeTypes.delete(t):activeTypes.add(t);renderList();};return c;}
// catalog view prefs: grouping (type | root chart) and Available / All
let CAT={group:"domain",mode:"avail"};
try{const c=JSON.parse(localStorage.getItem("renown_cat")||"null");if(c)CAT=Object.assign(CAT,c);}catch(_){}
if(CAT.avail!=null){if(!CAT.mode||CAT.mode==="avail")CAT.mode=CAT.avail?"avail":"all";delete CAT.avail;}   // saved before the Culture mode
CAT.group="domain";                                   // catalog grouped like the rules' Holdings chapter (Roots first); Monument toggle kept
function catSave(){try{localStorage.setItem("renown_cat",JSON.stringify(CAT));}catch(_){}}
// catalog modes: Available (can be built now) · Ambitions (your goals' paths, 35_plan.js) · <Culture> (its build path, once a culture is picked) · All
function catMode(){return CAT.mode==="culture"&&!cultureOf(S)?"all":CAT.mode;}
function catAvail(){return catMode()==="avail";}
function catSeg(fn){const c=cultureOf(S);return seg([["avail","Available"],["plan","Ambitions"]].concat(c?[["culture",c]]:[],[["all","All"]]),catMode(),k=>{CAT.mode=k;catSave();fn();});}
function catCulKeep(n){const m=catMode();if(m==="plan")return planSteps(S).has(n);return m!=="culture"||(R[n]?cultureKeep(n):cultureInfra(cultureOf(S)).has(n));}
const ROOTS=((DATA.tree&&DATA.tree.charts)||[]).map(c=>[c.title,Object.keys(c.nodes||{}).filter(n=>R[n])]).filter(x=>x[0]&&x[1].length);
{const inR=new Set(ROOTS.flatMap(x=>x[1])),rest=NAMES.filter(n=>!inR.has(n));if(ROOTS.length&&rest.length)ROOTS.push(["Other",rest]);}   // nothing drops out of the catalog
// Catalog groups (as the rules' Holdings chapter): Roots (no Mastery Chain requirement; Available still checks Raw Materials
// within Reach) · No Standing · Prowess · Cunning · Piety · Industry (Rising → Sovereign) · Any Domain ("1 Rising", "4 Established").
// A Holding with two Standing requirements is listed under both. DOM_STD[group|name] = the Standing sub-label.
const DOM_STD={};
const DOM_GROUPS=(()=>{const ORD=["Prowess","Cunning","Piety","Industry"],RK={Rising:1,Established:2,Sovereign:3},G={},put=(g,n,lab,rk)=>{(G[g]=G[g]||[]).push([n,rk]);DOM_STD[g+"|"+n]=lab;};
  NAMES.forEach(n=>{const r=R[n]||{};if(r.root){put("Roots",n,"",0);return;}
    const raw=String(r.unlock_raw||"").trim(),toks=raw&&raw!=="-"&&raw!=="\u2014"?raw.split(/\s*[+,]\s*/).filter(Boolean):[];
    if(!toks.length){put("No Standing",n,"",0);return;}
    toks.forEach(t=>{let m;const tc=w=>w[0].toUpperCase()+w.slice(1).toLowerCase();
      if(m=t.match(/^(Rising|Established|Sovereign)\s+(Prowess|Cunning|Piety|Industry)$/i))put(tc(m[2]),n,tc(m[1])+" "+tc(m[2]),RK[tc(m[1])]);
      else if(m=t.match(/^(\d+)\s+(Rising|Established|Sovereign)$/i))put("Any Domain",n,m[1]+" Domain"+(+m[1]===1?"":"s")+" at "+tc(m[2]),RK[tc(m[2])]*10+ +m[1]);
      else put("Other",n,t,99);});});
  const dn=x=>window.dispName?dispName(x):x;
  return ["Roots","No Standing",...ORD,"Any Domain","Other"].filter(g=>G[g]).map(g=>[g,G[g].sort((a,b)=>a[1]-b[1]||dn(a[0]).localeCompare(dn(b[0]))).map(x=>x[0])]);})();
function catGroups(keep){return DOM_GROUPS.map(([t,ns])=>[t,ns.filter(keep)]).filter(g=>g[1].length);}
// rows of one catalog group, with a Standing sub-label wherever it changes
function catRows(t,mem,rowFn,host){let last=null;mem.forEach(n=>{const lab=DOM_STD[t+"|"+n]||"";
  if(lab&&lab!==last){const h=document.createElement("div");h.className="note catstd";h.textContent=lab;host.appendChild(h);}last=lab;host.appendChild(rowFn(n));});}
let WP=null;          // empty-ward picker: {gid, wi, q} while its modal is open
let FOR_SID=null;     // empty-ward click: catalog shows only what that settlement can take; next add goes there
function pAvail(n){return !scopeBlock(n,null)&&(scopeOf(n)!=="Settlement"||!S.settlements.length||S.settlements.some(s=>hamletRepeat(n,s.id)||!occupants(s.id).some(o=>o.name===n)))&&unlockStatus(n).ok;}
// ---- legal to start now (catalog "Available", the empty-Ward picker, the Build action): Scope + Standing (pAvail), a Root or one
// complete line of its Mastery Chain controlled (chainLine), its infrastructure_req, and — a Holding with a 'terrain' list (resource
// nodes mode: a map resource) — that terrain within Reach (of Settlement sid when given; Reach unchecked while there's no map or the player isn't deployed)
function legalCtx(){const have=new Set(Object.keys(PC)),ce=computeEarned(have),me=playerOfBoard(S);
  return {have,craft:ce.craft,tc:ce.tc,own:S.placed.filter(o=>o.sid!=null&&chainOK(o)),me,res:me?reachResources(me):null,sr:{}};}
function rawRes(n){return nodesMode()?Object.values(RES_NODE).includes(n):((R[n]||{}).terrain||[]).length>0;}
function rawInSett(ctx,n,sid){if(!(sid in ctx.sr)){const s=ctx.me?settById(ctx.me,sid):null,hx=s?settReachHexes(ctx.me,s,true):null;
    if(!hx)ctx.sr[sid]=null;else{const M=mapState(),V=decodeGrid(M.grid),set=new Set();hx.forEach(k=>{const h=V.hex[k];if(!h)return;
      if(nodesMode()){if(h.res&&RES_NODE[h.res])set.add(RES_NODE[h.res]);}else (((TREF.terrain||{})[RULE_NAME[h.t]]||{})["Raw Materials"]||[]).forEach(x=>set.add(x));});ctx.sr[sid]=set;}}
  const st=ctx.sr[sid];return st?st.has(n):null;}
function rawOK(n,sid,ctx){if(!rawRes(n)||!ctx.me)return true;if(sid!=null&&sid!=="faction")return rawInSett(ctx,n,sid)!==false;return !(ctx.res&&!ctx.res.has(n));}
function pLegal(n,sid,ctx){ctx=ctx||legalCtx();if(!pAvail(n))return false;const r=R[n]||{};if(r.deprecated)return false;   // deprecated: kept for saved games, never placed
 
  if(!r.root&&!chainLine(n,ctx.own))return false;
  if((r.mreq||[]).length&&!reqStatus(r,ctx.have,ctx.craft,ctx.tc).earned)return false;
  return rawOK(n,sid,ctx);}
// a Holding (Root or with a complete Mastery Chain line) that passes every check but its infrastructure_req: listed (Available, empty-Ward picker, Build) as "requires X", can't be started
function pReqMiss(n,sid,ctx){ctx=ctx||legalCtx();const r=R[n]||{};if(!(r.mreq||[]).length||!pAvail(n)||(!r.root&&!chainLine(n,ctx.own))||!rawOK(n,sid,ctx))return "";
  const st=reqStatus(r,ctx.have,ctx.craft,ctx.tc);return st.earned?"":st.missing.map(x=>String(x).replace(/\s*\[[^\]]*\]/g,"")).join(" + ");}
// Hamlets take auto-placed Holdings from Natural chains only (anything may still be moved there by hand)
function autoHamlet(n){return NATURAL.has(n)||(SIMPLE&&hamletRoot(n));}
function autoOK(n,id){return canPlace(n,id).ok&&(autoHamlet(n)||settTier(id)!=="Hamlet");}
// the Settlement where adding n gains the most efficient pairs (it rides a host there, or something there rides it); null = none
function effSpot(n,prefer){let best=0,sd=null;const ids=S.settlements.map(s=>s.id);if(prefer!=null)ids.sort((a,b)=>(b===prefer)-(a===prefer));
  ids.forEach(id=>{if(!autoOK(n,id))return;const occ=occupants(id),g=exemptionsOf(occ.concat([{id:1e9,name:n}])).size-exemptionsOf(occ).size;if(g>best){best=g;sd=id;}});return sd;}
// Target for the Build action and the empty-Ward picker (prefer = the clicked Settlement): Raw Materials go where the resource is in
// Reach; then an efficient pairing; then a Natural-chain Holding to a Hamlet; then the clicked Settlement; otherwise the Settlement
// with the most empty Wards (ties: largest tier, then newest). Hamlets only take Natural chains. null = no free Ward
const SETT_SIZE=["Hamlet","Village","Town","City","Metropolis"];
// a Holding efficient with a free Faction piece rides it there first (no Ward used)
function facRide(n){return S.placed.some(p=>p.sid==="faction")&&canPlace(n,"faction").ok;}
function smartSid(n,ctx,prefer){ctx=ctx||legalCtx();if(facRide(n)&&rawOK(n,"faction",ctx))return "faction";let C=S.settlements.filter(s=>autoOK(n,s.id));if(!C.length)return null;
  if(rawRes(n)&&ctx.me){const y=C.filter(s=>rawInSett(ctx,n,s.id)===true);if(y.length)C=y;else C=C.filter(s=>rawInSett(ctx,n,s.id)!==false);if(!C.length)return null;}
  const ids=new Set(C.map(s=>s.id)),ef=effSpot(n,prefer);if(ef!=null&&ids.has(ef))return ef;
  if(autoHamlet(n)){const h=C.filter(s=>s.tier==="Hamlet");if(h.length)C=h;}
  if(prefer!=null&&C.some(s=>s.id===prefer))return prefer;
  C.sort((a,b)=>wardUse(b.id).free-wardUse(a.id).free||SETT_SIZE.indexOf(settTier(b.id))-SETT_SIZE.indexOf(settTier(a.id))||(+b.id||0)-(+a.id||0));
  return C[0].id;}
function iAvail(kind,n){const src=kind==="infra"?INFRA:WON,have=kind==="infra"?S.infra:S.wonders;return !have[n]&&!scopeBlock(n,null)&&infraReqStatus(src[n]).ok;}
function catUpkeep(n){if(NATURAL.has(n))return 0;const r=R[n]||{};if(r.upkeep!=null)return r.upkeep;const t=r.type;return (PUP.byType&&t in PUP.byType)?PUP.byType[t]:(PUP.def||0);}
function seg(opts,cur,fn){const w=document.createElement("span");w.className="seg";
  opts.forEach(([k,l])=>{const c=document.createElement("span");c.className="chip"+(k===cur?" on":"");c.textContent=l;c.onclick=()=>fn(k);w.appendChild(c);});return w;}
function renderList(){
  const q=document.getElementById("search").value.toLowerCase();
  const list=document.getElementById("list"); list.innerHTML="";
  const ctl=document.createElement("div");ctl.className="catctl";
  if(tab==="pursuit"){const mc=monChip();if(mc)ctl.appendChild(mc);}
  ctl.appendChild(catSeg(renderList));
  if(tab==="pursuit"&&FOR_SID!=null){if(!S.settlements.some(s=>s.id===FOR_SID))FOR_SID=null;else{
    const c=document.createElement("span");c.className="chip on forsid";c.textContent=settTier(FOR_SID)+" ✕";c.title="clear";
    c.onclick=()=>{FOR_SID=null;renderList();};ctl.appendChild(c);}}
  list.appendChild(ctl);
  if(catMode()==="plan"){planPanel(list);return;}
  if(tab==="pursuit"){
    const searching=q.length>0;
    const lc=catAvail()?legalCtx():null;
    const keep=n=>nameHit(n,q)&&!(activeTypes.size&&!activeTypes.has(R[n].type))&&(!catAvail()||pLegal(n,FOR_SID,lc)||pReqMiss(n,FOR_SID,lc))&&(FOR_SID==null||canPlace(n,FOR_SID).ok)&&catCulKeep(n);
    const groups=catGroups(keep);
    const ctl2=document.createElement("div");ctl2.className="catctl";
    const mk=(txt,fn,gt)=>{const c=document.createElement("span");c.className="chip";c.textContent=txt;if(fn)c.onclick=fn;if(gt)c.dataset.goto=gt;ctl2.appendChild(c);};
    const gk=t=>CAT.group+":"+t;
    mk("expand all",()=>{groups.forEach(g=>catOpen.add(gk(g[0])));renderList();});
    mk("collapse all",()=>{catOpen.clear();renderList();});
    mk("tree ▸",null,"reference#refTree");
    list.appendChild(ctl2);
    if(!groups.length){const e=document.createElement("div");e.className="empty";e.textContent=catAvail()?"None available.":"No match.";list.appendChild(e);return;}
    // Monument toggle on: one flat list of every Monument, no Root grouping
    if(activeTypes.size===1&&activeTypes.has("Monument")){[...new Set(groups.flatMap(g=>g[1]))].sort((a,b)=>{const d=x=>window.dispName?dispName(x):x;return d(a).localeCompare(d(b));})   // by the name players read
      .forEach(n=>list.appendChild(catAvail()&&!pLegal(n,FOR_SID,lc)?reqRow(n,pReqMiss(n,FOR_SID,lc)):pursuitRow(n)));return;}
    groups.forEach(([t,mem])=>{
      const openT=searching||FOR_SID!=null||catOpen.has(gk(t));
      const g=document.createElement("div");g.className="typegroup";
      const th=document.createElement("div");th.className="th";th.style.cursor="pointer";
      th.textContent=(openT?"▾ ":"▸ ")+t+" ("+mem.length+")";
      th.onclick=()=>{catOpen.has(gk(t))?catOpen.delete(gk(t)):catOpen.add(gk(t));renderList();};
      g.appendChild(th);
      if(openT) catRows(t,mem,n=>catAvail()&&!pLegal(n,FOR_SID,lc)?reqRow(n,pReqMiss(n,FOR_SID,lc)):pursuitRow(n),g);
      list.appendChild(g);
    });
  } else {
    const kindOf=n=>WON[n]?"wonder":"infra",srcOf=n=>WON[n]||INFRA[n],haveOf=n=>(WON[n]?S.wonders:S.infra)[n];
    const ns=Object.keys(INFRA).concat(Object.keys(WON)).filter(n=>nameHit(n,q)&&(!catAvail()||iAvail(kindOf(n),n))&&catCulKeep(n));
    if(!ns.length){const e=document.createElement("div");e.className="empty";e.textContent=catAvail()?"None available.":"No match.";list.appendChild(e);return;}
    ns.forEach(n=>{
      const r=srcOf(n);const row=itemRow(n,false,!!haveOf(n));
      const rs=infraReqStatus(r);
      if(!rs.ok||rs.manual){const meta=document.createElement("span");meta.className="meta";meta.textContent=!rs.ok?"🔒":"?";
        meta.title=(!rs.ok?"missing: "+rs.missing.join(", "):"")+(rs.manual?(rs.ok?"":"\n")+"check manually: "+rs.toks.filter(x=>x.ok===null).map(x=>x.tok).join(", "):"");
        if(!rs.ok)meta.style.color="var(--upkeep)";row.querySelector(".rtop").insertBefore(meta,row.querySelector(".addbtn"));}
      const bt=infraBuildTime(n);
      sub(row,[r.tier,UPKEEP()+" "+(r.upkeep||0)+(r.upkeep?infraPer(n):""),"Build Timer "+bt].concat(r.requirement?["req: "+r.requirement]:[]).join(" · "),r.effect_raw);
      tip(row,[r.effect_raw,r.requirement?"Requires: "+r.requirement:""]);
      list.appendChild(row);
    });
  }
}
// ---- empty-ward picker: choose a holding for that settlement in place (catalog filters; Available/All shared) ----
function wardPick(gid,wi){openModal("");WP={gid,wi,q:""};wpRender();
  if(window.innerWidth>700){const i=document.getElementById("wpQ");if(i)i.focus();}}
function wpRender(){if(!WP)return;const gid=WP.gid,card=document.getElementById("inspectCard");
  if(!S.settlements.some(x=>x.id===gid)){closeModal();return;}
  const q=WP.q.toLowerCase(),sc=legalCtx(),lc=catAvail()?sc:null,spot={};
  const fits=n=>{const t=smartSid(n,sc,gid);spot[n]=t;return t!=null||(!catAvail()&&canPlace(n,gid).ok);};
  const keep=n=>nameHit(n,q)&&(!catAvail()||pLegal(n,null,lc)||pReqMiss(n,null,lc))&&catCulKeep(n)&&fits(n);
  const groups=catGroups(keep);
  card.innerHTML='<h3>'+esc(settTier(gid))+' · Ward '+(WP.wi+1)+'<button class="close">×</button></h3>';
  card.querySelector(".close").onclick=closeModal;
  const ctl=document.createElement("div");ctl.className="catctl";
  const inp=document.createElement("input");inp.id="wpQ";inp.placeholder="filter…";inp.value=WP.q;inp.style.flex="1";inp.style.minWidth="0";
  inp.oninput=()=>{const pos=inp.selectionStart;WP.q=inp.value;wpRender();const n=document.getElementById("wpQ");if(n){n.focus();n.setSelectionRange(pos,pos);}};
  ctl.appendChild(inp);
  ctl.appendChild(catSeg(()=>{wpRender();renderList();}));
  card.appendChild(ctl);
  if(!groups.length){const e=document.createElement("div");e.className="empty";e.textContent=catAvail()?"None available.":"No match.";card.appendChild(e);return;}
  groups.forEach(([t,mem])=>{const g=document.createElement("div");g.className="typegroup";
    const th=document.createElement("div");th.className="th";th.textContent=t+" ("+mem.length+")";g.appendChild(th);
    catRows(t,mem,n=>{const miss=catAvail()&&!pLegal(n,null,lc)?pReqMiss(n,null,lc):"";if(miss)return reqRow(n,miss);
      const row=pursuitRow(n),go=e=>{e.stopPropagation();wpPlace(n);};
      if(spot[n]!=null&&spot[n]!==gid){const m=document.createElement("span");m.className="meta";const ef=effSpot(n,gid)===spot[n];
        m.textContent=(ef?"\u26a1 ":"\u2192 ")+settLbl(spot[n]);row.querySelector(".rtop").insertBefore(m,row.querySelector(".addbtn"));}
      row.querySelector(".nm").onclick=go;row.querySelector(".addbtn").onclick=go;return row;},g);
    card.appendChild(g);});}
function wpPlace(n){const gid=WP?WP.gid:null;closeModal();if(gid==null)return;
  const t=smartSid(n,null,gid),to=t!=null?t:gid;
  const pf=FOR_SID,pt=tab;FOR_SID=to;activeSid=to==="faction"?gid:to;tab="pursuit";
  try{addItem(n);}finally{tab=pt;FOR_SID=pf===to?null:pf;}
  renderList();}
function settLbl(id){if(id==="faction")return FAC_TERM;const st=S.settlements.find(x=>x.id===id);return st?(st.name||st.tier):"";}
// Available-list row for a Root whose infrastructure_req is unmet: shown, can't be added
function reqRow(n,miss){const row=pursuitRow(n);row.classList.add("reqmiss");const b=row.querySelector(".addbtn");b.disabled=true;b.onclick=e=>e.stopPropagation();
  row.querySelector(".nm").onclick=null;const m=document.createElement("span");m.className="meta neg";m.textContent="requires "+miss;row.querySelector(".rtop").insertBefore(m,b);return row;}
function pursuitRow(n){
  const r=R[n],row=itemRow(n,r.monument,(PC[n]||0)>0),us=unlockStatus(n);
  if(r.unlock_raw&&r.unlock_raw!=="-"&&r.unlock_raw!=="—"&&(!catAvail()||us.manual)){const m=document.createElement("span");m.className="meta";
    m.textContent=(us.ok?(us.manual?"? ":""):"🔒 ")+r.unlock_raw;m.title=us.toks.map(x=>(x.ok===false?"✗ ":x.ok?"✓ ":"? ")+x.t+" — "+x.why).join("\n");
    if(!us.ok)m.style.color="var(--upkeep)";row.querySelector(".rtop").insertBefore(m,row.querySelector(".addbtn"));}
  const parts=(NATURAL.has(n)?["Natural"]:[]).concat("Build Timer "+pursuitBuildTime(n));
  sub(row,parts.join(" · "),NATURAL.has(n)?(r.innate_raw||"").replace(/^Natural\s*[;,.]\s*/i,""):r.innate_raw);
  tip(row,[r.innate_raw,(r.efficient||[]).length?"Efficient: "+r.efficient.join(", "):"",r.unlock_raw&&r.unlock_raw!=="-"&&r.unlock_raw!=="—"?"Unlock: "+r.unlock_raw:""]);
  return row;
}
function sub(row,cost,fx){const s=document.createElement("div");s.className="rsub";
  s.innerHTML='<span class="rc">'+esc(cost)+'</span>'+(fx?'<span class="rfx">'+esc(fx)+'</span>':'');row.appendChild(s);}
function tip(row,lines){const t=lines.filter(Boolean).join("\n");if(t)row.querySelector(".nm").dataset.tip=t;}
function itemRow(n,mon,have){
  const row=document.createElement("div");row.className="row"+(mon?" mon":"")+(have?" have":"");
  const top=document.createElement("div");top.className="rtop";
  const nm=document.createElement("span");nm.className="nm";nm.textContent=n;nm.onclick=()=>addItem(n);
  const b=document.createElement("button");b.className="addbtn";b.textContent="+";
  b.onclick=(e)=>{e.stopPropagation();addItem(n);};
  top.appendChild(nm);top.appendChild(b);row.appendChild(top);return row;
}
// toast + Inbox notice log (this device, this session)
const FLASHLOG=[];
function flash(msg){const el=document.getElementById("flash");if(el){el.textContent=msg;el.style.opacity=1;clearTimeout(flash._t);flash._t=setTimeout(()=>el.style.opacity=0,2600);}
  FLASHLOG.unshift({msg:String(msg),ts:Date.now()});FLASHLOG.length=Math.min(FLASHLOG.length,25);try{renderInbox();}catch(e){}}
function addInfraByName(kind,n){                   // kind "infra" | "wonder"; same as adding it from the catalog
  kind=WON[n]?"wonder":"infra";                      // Wonders are the Wondrous tier: one catalog list
  {const blk=scopeBlock(n,null);if(blk){flash(blk);return;}}
  const wb=WON[n]?wonderBuilding(S,n):null;
  (kind==="infra"?S.infra:S.wonders)[n]=1;itm();
  let bn="";if(gameStarted()){const t=infraBuildTime(n);if(t>0)S.itimer[n]=t;wonderStart(n,t);bn=buildNote(infraBaseTime(n));}save();render();renderList();flash(n+(bn||" added")+(wb?" · ⚑ "+wb+" is still building (one Wonder at a time)":""));}
// place one Holding on the board S (Scope already checked): best efficient pairing, else pref / capital / any free Ward, else Unplaced
function placeHolding(n,pref,forcedSid){
  // Natural Pursuits fill Hamlets first (the only Pursuits a Hamlet takes); everything else: active settlement, capital, the rest
  const hams=(SIMPLE?hamletRoot(n):hamletOK(n))?S.settlements.filter(x=>x.tier==="Hamlet").map(x=>x.id):[];
  const forced=forcedSid!=null&&(forcedSid==="faction"||S.settlements.some(s=>s.id===forcedSid))&&canPlace(n,forcedSid).ok;
  const order=forced?[forcedSid]:(facRide(n)?["faction"]:[]).concat(hams,[pref],[capitalSett()&&capitalSett().id],S.settlements.map(x=>x.id)).filter((x,i,a)=>x!=null&&a.indexOf(x)===i&&(autoHamlet(n)||settTier(x)!=="Hamlet"));
  let target=null,host=null,note="",hosts=null;
  // 1) efficient pairing first — before a Natural goes solo into a Hamlet: pick the settlement where adding
  //    it creates the most new efficient pairs (it rides a host there, or something already there rides it).
  //    Ties keep the usual order (Hamlets for Naturals, active settlement, capital, the rest).
  {let best=0;
    for(const sd of order){const c=canPlace(n,sd);if(!c.ok)continue;
      const occ=occupants(sd),before=exemptionsOf(occ).size,ex=exemptionsOf(occ.concat([{id:1e9,name:n}]));
      const gain=ex.size-before;if(gain>best){best=gain;target=sd;host=ex.hostOf[1e9]||null;
        hosts=occ.filter(q=>ex.hostOf[q.id]===n).map(q=>q.name);}}}
  // 2) the active settlement, 3) any settlement with an eligible free Ward (capital first)
  if(target==null)for(const sd of order){if(canPlace(n,sd).ok){target=sd;break;}}
  if(target==null)note=" — no eligible free Ward, left Unplaced";
  const np={id:nextId(S.placed),name:n,sid:target};if(S===activeBoard())pid=np.id+1;if(gameStarted()){const t=pursuitBuildTime(n);if(t>0)np.bt=t;}else if(setupOn())np.setup=1;
  if(host){np.rideOn=host;np.ride=1+Math.max(0,...S.placed.map(p=>p.ride||0));}
  S.placed.push(np);
  return {np,target,host,hosts,note,forced};}
function addItem(n){
  if(tab==="infra"||tab==="wonder"){addInfraByName(tab,n);return;}
  // pursuit — Scope: Settlement / Empire / Realm (Principle 14)
  {const blk=scopeBlock(n,null);if(blk){flash(blk);return;}}
  const P_=placeHolding(n,activeSid,FOR_SID),target=P_.target,host=P_.host,hosts=P_.hosts,note=P_.note,forced=P_.forced;
  if(target==null&&gameStarted()){S.placed=S.placed.filter(p=>p!==P_.np);flash(n+": "+noRoomWhy(n));renderList();return;}
  if(forced){FOR_SID=null;const ap=document.getElementById("appBoard");
    if(window.innerWidth<=700&&ap){ap.dataset.mc="board";document.querySelectorAll("#mnav [data-mc]").forEach(x=>x.classList.toggle("on",x.dataset.mc==="board"));}}
  save();render();renderList();
  flash(n+(target!=null?" → "+settTier(target)+(host?" (efficient with "+host+")":(hosts&&hosts.length?" ("+hosts.join(", ")+" efficient with it)":"")):"")+note+(gameStarted()?buildNote(pursuitBaseTime(n)):""));   // after render (it rebuilds the toolbar)
}
function removeInstance(id){S.placed=S.placed.filter(p=>p.id!==id);save();render();renderList();}
function addPursuitByName(n){if(!R[n])return;const t=tab;tab="pursuit";try{addItem(n);}finally{tab=t;}}   // used by card '+' (respects active settlement)
function moveInstance(id,sid){
  const p=S.placed.find(x=>x.id===id);if(!p)return;
  if(sid!=null&&sid!=="faction"&&String(p.sid)!==String(sid)&&scopeOf(p.name)==="Settlement"&&occupants(sid).some(o=>o.name===p.name)){flash("one "+p.name+" per Settlement");render();return;}
  p.sid=sid;save();render();
}

// ---- mastery ----
// ---- infrastructure / wonder requirements ----
// requirement string = '+'-joined tokens. Token kinds:
//   <Infra name>          → that Infrastructure built AND its own requirements met
//   One Tier <Tier>       → any ONE Infrastructure of that tier built and active (ruling)
//   All Infrastructure…   → every Infrastructure built and requirement-valid (Wonders)
//   …Capital City…        → your capital is City tier or higher (City / Metropolis)
//   …Capital…             → you have a capital settlement (every player has one)
//   anything else         → not modelled → manual "?" flag, non-blocking
const INFRA_TIERS=(()=>{const t=(DATA.infraTiers||[]).length?DATA.infraTiers:Object.keys((DATA.buildTimers||{}).Infrastructure||{});return t.length?t:["Primitive","Developed","Sophisticated","Prodigious","Wondrous"];})();
function infraReqToks(rec){const s=((rec&&rec.requirement)||"").trim();
  const toks=(!s||/^none$/i.test(s))?[]:s.split("+").map(t=>t.trim()).filter(Boolean);
  // general rule: every tier needs one active Infrastructure of the tier below (transitive through that piece's own validity)
  const ti=INFRA_TIERS.indexOf(rec&&rec.tier);
  if(ti>0){const prev=INFRA_TIERS[ti-1];if(!toks.some(t=>new RegExp("^One\\s+Tier\\s+"+prev+"$","i").test(t)))toks.unshift("One Tier "+prev);}
  return toks;}
function infraTokStatus(tok,seen){
  let m;seen=seen||new Set();
  if(m=tok.match(/^One\s+Tier\s+(\w+)$/i)){const t=m[1].toLowerCase();
    const all=Object.keys(INFRA).filter(n=>(INFRA[n].tier||"").toLowerCase()===t),have=all.filter(n=>S.infra[n]&&infraValid(n,seen));
    return {tok,ok:have.length>0,missing:have.length?[]:["any one "+cap(t)+" Infrastructure"],why:"one "+cap(t)+(have.length?" ("+have[0]+")":"")};}
  if(/^All\s+Infrastructure/i.test(tok)){const all=Object.keys(INFRA),miss=all.filter(n=>!infraValid(n,seen));
    return {tok,ok:!miss.length,missing:miss,why:"all Infrastructure ("+(all.length-miss.length)+"/"+all.length+")"};}
  if(INFRA[tok]){const built=!!S.infra[tok],ok=built&&infraValid(tok,seen);
    return {tok,ok,missing:ok?[]:[tok+(built?" (req unmet)":"")],why:tok};}
  if(/capital\s+city/i.test(tok)){const c=capitalSett(),ok=!!c&&TIER_CHAIN.indexOf(c.tier)>=TIER_CHAIN.indexOf("City");
    return {tok,ok,missing:ok?[]:[c?"Capital is a "+c.tier+" (needs City)":"a Capital"],why:"Capital is a City+"+(c?" (now "+c.tier+")":" — none set")};}
  if(/capital/i.test(tok)){const c=capitalSett();return {tok,ok:!!c,missing:c?[]:["a Capital"],why:"Capital"+(c?" ("+c.tier+")":" — none set")};}
  return {tok,ok:null,missing:[],why:tok+" — check manually"};
}
function infraReqStatus(rec,seen){
  const st=infraReqToks(rec).map(t=>infraTokStatus(t,seen));
  const bad=st.filter(x=>x.ok===false),man=st.filter(x=>x.ok===null);
  return {ok:!bad.length,manual:man.length>0,toks:st,missing:[].concat(...bad.map(x=>x.missing))};
}
function infraValid(n,seen){               // built + requirements met (manual tokens don't block)
  const src=INFRA[n]?S.infra:S.wonders, rec=INFRA[n]||WON[n];
  if(!rec||!src[n])return false;
  if(((S.itimer||{})[n]>0)||((S.idmg||{})[n]>0))return false;
  seen=seen||new Set(); if(seen.has(n))return true; const s2=new Set(seen);s2.add(n);
  return infraReqStatus(rec,s2).ok;
}
function infraActive(tok){return infraValid(tok);}
function infraReqLinesHTML(rec){
  return infraReqStatus(rec).toks.map(x=>'<div class="ireq"><span class="'+(x.ok===true?'ok':x.ok===false?'no':'mn')+'">'+(x.ok===true?'✓':x.ok===false?'✗':'?')+'</span><span>'+esc(x.why)+'</span>'+(x.ok===false&&x.missing.length?'<span class="why">missing: '+esc(x.missing.join(", "))+'</span>':'')+'</div>').join("");
}
// infra/wonder tokens a pursuit's mastery depends on
function masteryInfraToks(r){return [...new Set([].concat(...r.mreq).map(t=>t.trim()).filter(t=>INFRA[t]||WON[t]))];}
function masteryInfraHTML(r){
  const toks=masteryInfraToks(r);if(!toks.length)return "";
  return '<div class="lbl" style="margin-top:6px">INFRASTRUCTURE REQ</div>'+toks.map(t=>{const rec=INFRA[t]||WON[t],built=!!(INFRA[t]?S.infra:S.wonders)[t],st=infraReqStatus(rec),ok=built&&st.ok;
    return '<div class="ireq"><span class="'+(ok?'ok':'no')+'">'+(ok?'✓':'✗')+'</span><span>'+esc(t)+'</span><span class="why">'+
      (!built?'not built':!st.ok?'built — its req unmet: '+esc(st.missing.join(", ")):'active')+(st.manual?' · ? '+esc(st.toks.filter(x=>x.ok===null).map(x=>x.tok).join(", ")):'')+'</span></div>'+
      (!ok&&rec.requirement&&!/^none$/i.test(rec.requirement)?'<div class="ireq"><span class="why" style="margin-left:14px">'+esc(t)+' needs: '+esc(rec.requirement)+'</span></div>':'');}).join("");
}
function annotReqTok(o){o=o.trim();
  if(INFRA[o]||WON[o]){const built=!!(INFRA[o]?S.infra:S.wonders)[o];
    if(!built)return o+" [infra: not built]";
    const st=infraReqStatus(INFRA[o]||WON[o]);if(!st.ok)return o+" [infra req unmet: "+st.missing.join(", ")+"]";}
  return o;}
function optionMet(tok,have,craft,tc){
  tok=tok.trim();let m;
  if(m=tok.match(/^Craft\s+(\d+)$/i))return craft>=+m[1];
  if(m=tok.match(/^(\d+)\s+(.+)$/))return (tc[m[2].trim()]||0)>=+m[1];
  if(R[tok])return have.has(tok);
  if(DATA.settlements[tok])return S.settlements.some(s=>s.tier===tok);
  return infraActive(tok);
}
function reqStatus(rec,have,craft,tc){
  if(!rec.mreq.length)return{earned:true,missing:[]};
  const missing=[];let ok=true;
  rec.mreq.forEach(g=>{if(!g.some(o=>optionMet(o,have,craft,tc))){ok=false;missing.push(g.map(annotReqTok).join(" / "));}});
  return{earned:ok,missing};
}
// Faction pieces: Mastery always counts as active, regardless of requirements.
function instStatus(inst,r,have,craft,tc){return inst.fac?{earned:true,missing:[]}:reqStatus(r,have,craft,tc);}
// SIMPLE requirements (flags, never blocks):
//   UNLOCK  — you control (anywhere, active) one complete line of its Mastery Chain back to its root, plus its infrastructure_req.
//             Checked when it is started: once met it stays met (a parent lost later changes nothing).
//   FREE RIDE (Ward) — sharing a settlement with that parent; handled by exemptionsOf / the ⚡ badge.
// One complete line of the Mastery Chain: a controlled parent you can build onto (chainOK: built, and not Damaged unless under Repair) whose own line is complete, back to a
// root (a piece with no chain parent — Raw Materials — or a faction piece). Returns the line or null.
function chainLine(name,own,seen){
  seen=seen||new Set();if(seen.has(name))return null;seen.add(name);
  const eff=effList(name),el=effLabel(name);
  if((R[name]||{}).root)return [];                                                // Root: exempt from the chain check
  if(!eff.length&&!el.some(e=>/^natural$/i.test(String(e))))return [];          // no chain parent
  const cands=own.filter(o=>eff.includes(o.name)||(o.fac&&el.some(e=>/^natural$/i.test(String(e)))));
  for(const o of cands){if(o.fac)return [o.name];const up=chainLine(o.name,own,new Set(seen));if(up)return up.concat([o.name]);}
  return null;
}
function simpleReq(inst,r,have,craft,tc){
  if(inst.fac)return {ok:true,unl:true,infra:{earned:true,missing:[]},missing:[],sticky:false};
  const own=S.placed.filter(o=>o.id!==inst.id&&o.sid!=null&&chainOK(o));
  const line=chainLine(inst.name,own),unl=!!line,via=line&&line.length?line.join(" → "):null;
  const infra=reqStatus(r,have,craft,tc),ok=unl&&infra.earned;
  if(ok&&!inst.unl){inst.unl=1;IGN_DIRTY=true;}          // met at start → stays met
  if(inst.unl)return {ok:true,unl:true,via,infra:{earned:true,missing:[]},missing:[],sticky:!ok};
  const missing=[];
  if(!unl)missing.push("control a complete line of its "+CHAINL+": "+effLabel(inst.name).join(" or "));
  if(!infra.earned)missing.push(...infra.missing);
  return {ok:false,unl,via,infra,missing,sticky:false};
}
function simpleReqHTML(inst,sr){
  const L=[];const el=effLabel(inst.name).filter(e=>!/^hamlet$/i.test(String(e)));
  if(el.length&&!(R[inst.name]||{}).root)L.push('<div class="ireq"><span class="'+(sr.unl?'ok':'no')+'">'+(sr.unl?'✓':'✗')+'</span><span>'+esc(CHAINL)+': '+
    el.map(e=>R[e]?quickChip(e):(/^natural$/i.test(String(e))?"any "+kwify("Natural")+" Pursuit":"any "+esc(e)+" Pursuit")).join(" or ")+'</span><span class="why">'+
    (sr.sticky?'met when started':sr.unl?(sr.via?'line: '+esc(sr.via):'met'):'no complete line controlled')+'</span></div>');
  const r=R[inst.name]||{};if(r.mreq_raw)L.push('<div class="ireq"><span class="'+(sr.infra.earned?'ok':'no')+'">'+(sr.infra.earned?'✓':'✗')+'</span><span>infrastructure: '+esc(r.mreq_raw)+'</span>'+(sr.infra.earned||sr.sticky?'':'<span class="why">missing: '+esc(missTxt(sr.infra.missing))+'</span>')+'</div>');
  return L.length?'<div class="lbl">REQUIRES</div>'+L.join(""):"";
}
function computeEarned(have){
  const tc={};Object.keys(PC).forEach(n=>tc[R[n].type]=(tc[R[n].type]||0)+PC[n]);
  let earned={},craft=0;
  for(let it=0;it<4;it++){
    craft=0;
    Object.keys(PC).forEach(n=>{const r=R[n],q=PC[n];
      r.innate.forEach(a=>{if(a.flat&&a.cat==="craft")craft+=a.val*q;});
      if(earned[n])r.mastery.forEach(a=>{if(a.flat&&a.cat==="craft")craft+=a.val*q;});});
    Object.keys(S.infra).filter(infraOn).forEach(n=>INFRA[n].atoms.forEach(a=>{if(a.flat&&a.cat==="craft")craft+=a.val;}));
    Object.keys(S.wonders).filter(infraOn).forEach(n=>WON[n].atoms.forEach(a=>{if(a.flat&&a.cat==="craft")craft+=a.val;}));
    const ne={};Object.keys(PC).forEach(n=>{ne[n]=reqStatus(R[n],have,craft,tc).earned;});
    S.placed.forEach(p=>{if(p.fac&&pActive(p))ne[p.name]=true;});      // faction pieces: always-active Mastery
    earned=ne;
  }
  return{earned,craft,tc};
}

// ---- atom chip ----
function atomEl(a){
  const phase=a.season?"season":(PHASE[a.cat]||"other");const col=cvar(PHASE_COLOR[phase]);
  const el=document.createElement("span");el.className="atom"+(a.cond?" cond":"");
  el.style.borderColor=col;el.style.color=col;
  el.innerHTML=kwify(a.text);
  if(a.season){const s=document.createElement("span");s.className="s";s.textContent="["+a.season+"]";el.appendChild(s);}
  el.title=(a.scale?"scales: +"+a.scale.per+" per "+a.scale.of+" · ":"")+(a.flat?"flat — summed":"conditional/triggered — not summed")+" · "+PHASE_LABEL[phase];
  return el;
}
// One effect display for Holdings and Infrastructure, read from the effect text ("; " between parts): properties
// and plain numbers ("Natural", "Gold +500", "Craft +2") as chips, every other part on its own line. A part that
// starts lower-case continues the one before it.
let FX_CHIP_RE=null;
function FX_CHIP_TEST(p){if(!FX_CHIP_RE)FX_CHIP_RE=new RegExp("^(?:Natural|Can Trade|Can Muster|(?:Gold|Craft|Influence|Authority|Max Influence|Faith|Doubt|Reach|Speed|Siege Timer|Build Timer|Muster Timer|"+UPKEEP()+"|"+SUPPLY()+"|Muster Limit|Tax Income)\\s+[+\\-−]\\s?\\d+(?:\\s+in\\s+(?:Winter|Spring|Summer|Fall))?)$");return FX_CHIP_RE.test(p);}
function fxParts(raw){const out=[];String(raw||"").split(/;\s*/).forEach(p=>{p=p.trim();if(!p||/^[-—]$/.test(p))return;
  if(out.length&&/^[a-z]/.test(p))out[out.length-1]+="; "+p;else out.push(p);});return out;}
function effectView(raw,atoms,hideCombat){
  const wrap=document.createElement("div");wrap.className="fxv";
  const atomOf=p=>(atoms||[]).find(a=>a.text===p)||(atoms||[]).find(a=>p.startsWith(a.text))||{text:p,cat:"other"};
  const parts=fxParts(raw).filter(p=>{const c=atomOf(p).cat;return !(hideCombat&&(c==="combat"||c==="other"||c==="natural"));});
  const chips=document.createElement("div");chips.className="atoms";
  parts.filter(p=>FX_CHIP_TEST(p)).forEach(p=>{const a=atomOf(p);chips.appendChild(atomEl(Object.assign({},a,{text:a.season?p.replace(/\s+in\s+\w+$/,""):p})));});   // the season shows as its tag
  if(chips.children.length)wrap.appendChild(chips);
  parts.filter(p=>!FX_CHIP_TEST(p)).forEach(p=>{const a=atomOf(p),ph=a.season?"season":(PHASE[a.cat]||"other");
    const d=document.createElement("div");d.className="fxl"+(a.cond?" cond":"");d.style.borderLeftColor=cvar(PHASE_COLOR[ph]);d.innerHTML=kwify(p);wrap.appendChild(d);});
  if(!wrap.children.length){const s=document.createElement("span");s.className="note";s.textContent="—";wrap.appendChild(s);}
  return wrap;}
function atomsBlock(atoms,hideCombat){
  const wrap=document.createElement("div");wrap.className="atoms";
  const vis=atoms.filter(a=>!(hideCombat&&(a.cat==="combat"||a.cat==="other"||a.cat==="natural")));
  if(!vis.length){const s=document.createElement("span");s.className="note";s.textContent="—";wrap.appendChild(s);}
  else{ // a clause the parser split at a comma ("…Oppose" | "you may…") is shown as one chip again
    const merged=[];vis.forEach(a=>{const p=merged[merged.length-1];
      if(p&&!a.scale&&!p.scale&&a.val==null&&p.val==null&&a.cat===p.cat&&/^[a-z]/.test(a.text||""))merged[merged.length-1]=Object.assign({},p,{text:p.text+", "+a.text});
      else merged.push(a);});
    merged.forEach(a=>wrap.appendChild(atomEl(a)));}
  return wrap;
}

// ---- render ----
// the Empire screen's tools for correcting things by hand (gold, Public Order, timers, removing and adding pieces) wait behind its Edit button once
// the game is under way (Dec 31 2026, designer). Adding from the catalog stays: "place it by hand" in Your move sends you there
let EMP_EDIT=false;
function empEdit(){return EMP_EDIT||!D.started||setupOn()||(typeof escOn==="function"&&escOn());}
DO.empedit=()=>{EMP_EDIT=!EMP_EDIT;render();};
// a Battle of the game in play opens as a pop-up over the Realm; before a game, and in Escalation, it's a page of its own
function batOver(){return !!D.started&&!setupOn()&&!(typeof escOn==="function"&&escOn());}
function render(){
  if(lockOn())HOTSEAT=false;                // claims replace hot-seat on a server game (the Duke keeps it)
  document.body.classList.toggle("lk-board",lockOn()&&!mine(D.players[D.active]));
  document.body.classList.toggle("lk-spec",lockOn()&&!myClaimP());
  {const tr=document.getElementById("treasury");if(tr)tr.readOnly=(lockOn()&&!mine(D.players[D.active]))||spectating();}
  document.body.classList.toggle("lk-on",lockOn());
  IGN_N=0;setTimeout(ignNote,0);
  reindex();                    // S := active board, ids synced
  try{syncMapTiers();}catch(e){console.warn("map sync",e);}
  applyTheme(D.theme||"court");
  applySkin(D.shape||"soft");
  renderTopBar();
  if(typeof escOn==="function"&&escOn()){escRoute(D.view);return;}   // Escalation: Campaign | Battle | Reference only
  const batOK=!D.started||!!mods().battle;   // Battle sandbox: always before Start game; afterwards with the Battle module
  if(D.view==="battle"&&!batOK)D.view="table";
  {const vb=document.getElementById("vtBattle");if(vb)vb.hidden=!batOK;}
  if(D.view==="dash"||D.view==="renown"||D.view==="realm")D.view="table";
  if(D.view==="map")D.view="table";
  const view=D.view||"table";
  // Battle is its own scene (datasheet A | field | datasheet B); in a game it opens over the map, like the Court (Dec 31 2026, designer)
  const over=view==="battle"&&batOver(),base=over?"table":view;
  document.body.classList.toggle("bat-on",over);document.body.classList.toggle("emp-ro",!empEdit());
  document.body.classList.toggle("spectating",spectating());
  renderTurnStrip();try{renderSetup();}catch(e){console.warn("setup",e);}syncBoardEndBtn();try{renderHUD();}catch(e){console.warn("HUD",e);}
  document.body.dataset.view=base;try{mfChrome();}catch(e){}   // map-first: the turn ribbon and resources float over the map on the Realm view
  document.querySelectorAll(".modcb").forEach(cb=>{cb.checked=!!mods()[cb.dataset.m];
    if(!cb._w){cb._w=1;cb.onchange=()=>{mods()[cb.dataset.m]=cb.checked;save();render();};}});
  document.getElementById("viewBattle").style.display = view==="battle"?over?"flex":"block":"none";
  document.getElementById("appBoard").style.display = base==="board"?"":"none";
  document.getElementById("viewReference").style.display = base==="reference"?"":"none";
  document.getElementById("viewTable").style.display = base==="table"?"":"none";
  phMapSync();document.querySelectorAll(".vtab,#tabbar [data-v]").forEach(t=>t.classList.toggle("on",t.dataset.v===(view==="battle"&&t.closest("#viewTabs")?"battle":base==="table"&&RL_MAP&&t.closest("#tabbar")?"map":base)));
  try{renderInbox();renderChrome();}catch(e){console.warn("inbox",e);}
  setTimeout(aiAfterRender,0);                // AI seats act on what this render shows
  if(view==="battle"){try{renderTable();}catch(e){console.error("realm",e);}
    try{renderBattle();}catch(e){console.error("battle",e);document.getElementById("viewBattle").innerHTML='<div class="bm-card"><div class="bm-h"><h2>Battle</h2><button data-do="battleclose" data-nav="1" title="back to the Realm">✕</button></div><div class="note neg">'+esc(String(e&&e.message||e))+'</div></div>';}
    return;}
  if(base==="reference"){renderReference();return;}
  if(base==="table"){renderTable();return;}

  recomputePC();
  const have=new Set(Object.keys(PC));
  const {earned,craft,tc}=computeEarned(have);
  const hideCombat=document.getElementById("hideCombat").checked;
  renderFaction();
  renderPursuitBoard(earned,craft,tc,hideCombat,have);
  renderInfraSection("infra",INFRA,S.infra,hideCombat);
  renderInfraSection("wonder",WON,S.wonders,hideCombat);
  renderArmy();
  computeTotals(have,earned,tc);
  renderSettlements();
  renderScene();
  renderEsBar();
  renderPO();
  {const sig=JSON.stringify([D.active,S.domains,S.placed.map(p=>p.name+(p.bt||0)),S.infra,S.wonders,curSeason()]);if(sig!==renderList._sig){renderList._sig=sig;renderList();}}
  trIn.value=S.treasury;document.getElementById("turn").textContent=S.turn;document.getElementById("autoNet").checked=!!S.autoNet;
  const total=S.placed.length;
  document.getElementById("poolcount").textContent=total?(total+" placed · "+Object.keys(PC).length+" types"):"";
}

// ---- top bar: view tabs + player switcher ----
document.querySelectorAll(".vtab,#tabbar [data-v]").forEach(t=>t.onclick=()=>{const v=t.dataset.v,tb=!!t.closest("#tabbar");if(tb&&(v==="map"||v==="table"))RL_MAP=v==="map";D.view=v==="map"?"table":v;if(v!=="board")SPECTATE=null;save();render();window.scrollTo(0,0);});
function renderTopBar(){
  const ts=document.getElementById("themeSel");
  if(ts){ts.value=D.theme||"court";if(!ts._wired){ts._wired=1;ts.onchange=()=>{D.theme=ts.value;applyTheme(D.theme);save();render();};}}
  const sh=document.getElementById("shapeSel");
  if(sh){sh.value=D.shape||"soft";if(!sh._wired){sh._wired=1;sh.onchange=()=>{D.shape=sh.value;applySkin(D.shape);save();render();};}}
  const ms=document.getElementById("mapStyleSel");
  if(ms){ms.hidden=!DATA.atlas;ms.value=atlasMapOn()?"atlas":"pixel";if(!ms._wired){ms._wired=1;ms.onchange=()=>setMapStyle(ms.value);}}
  const ps=document.getElementById("pieceStyleSel");
  if(ps){ps.hidden=!DATA.atlas;ps.value=atlasOn()?"atlas":"pixel";if(!ps._wired){ps._wired=1;ps.onchange=()=>setPieceStyle(ps.value);}}
  const bar=document.getElementById("playerBar");bar.innerHTML="";
  const chips=[];
  D.players.forEach((p,i)=>{
    const c=document.createElement("span");c.className="pchip"+(i===D.active?" on":"");
    const cl=claimOf(p);
    c.innerHTML=pTok(p,14)+'<span class="pname">'+esc(p.name)+'</span>'+
      (cl?'<span class="note" title="'+(mine(p)?"claimed by this device":"claimed")+'">'+(mine(p)?" \u2605":" \ud83d\udd12")+'</span>':'')+
      (!D.started&&isReady(p)?'<span class="su-ok" title="ready"> \u2713</span>':'');
    c.onclick=()=>{D.active=i;SPECTATE=null;reindex();render();renderList();};
    bar.appendChild(c);chips.push(c);
  });
  const add=document.createElement("span");add.className="pchip emp-m";add.textContent="+ player";
  add.onclick=()=>{const np=newPlayer(D.players.length+1);np.id=Math.max(Date.now(),1+Math.max(0,...D.players.map(p=>+p.id||0)));D.players.push(np);(np.board.settlements||[]).forEach(s=>nameSett(np,s));D.active=D.players.length-1;reindex();save();render();renderList();};
  if(!escOn())bar.appendChild(add);
  const p=D.players[D.active], chip=chips[D.active];
  const card=document.getElementById("playerCard");if(card)card.innerHTML="";
  const put=el=>(card||bar).appendChild(el);
  const nm=document.createElement("input");nm.value=p.name;nm.style.width="110px";nm.title="rename player";
  nm.oninput=()=>{p.name=nm.value;const l=chip&&chip.querySelector(".pname");if(l)l.textContent=p.name;save();};
  const col=document.createElement("input");col.type="color";col.value=p.color;col.style.width="30px";col.style.padding="0";col.title="player color";
  col.oninput=()=>{p.color=col.value;const d=chip&&chip.querySelector(".ptok");if(d)d.outerHTML=pTok(p,14);};
  col.onchange=()=>{p.color=col.value;save();render();};
  const ed=canEdit(p)&&!spectating();nm.disabled=col.disabled=!ed;nm.classList.add("keepval");
  const gen=document.createElement("button");gen.className="emp-m";gen.textContent="Generate";gen.title="random name ("+(nameCulture(p.board)||"")+")";gen.disabled=!ed;
  gen.onclick=()=>{const n=genPlaceName(nameCulture(p.board));if(!n)return;p.name=n;save();render();renderList();};
  if(HER_ALL.length)put(herPicker(p,ed));   // anyone may pick a charge; a culture only sets the default
  else{const h=heraldOf(p,26);if(h){const w=document.createElement("span");w.className="pc-her";w.innerHTML=h;put(w);}}
  put(nm);put(gen);put(col);
  if(!escOn()){   // Escalation: no culture / Heritage choice
    {const w=document.createElement("span");w.innerHTML=culSelectHTML(p.board);const cs=w.firstChild;cs.disabled=!ed;cs.classList.add("keepval");
      cs.onchange=e=>{setCulture(p,e.target.value||"");save();render();renderList();};put(cs);}
    if(herOn())put(facPicker(ed,v=>{setFaction(v);save();render();renderList();}));}
  {let on=false;try{on=!!SYNC.ready;}catch(e){}
    if(on){const cl=claimOf(p),mc=myClaimP(),b=document.createElement("button");b.dataset.claim="1";
      if(mine(p)){b.textContent="\u2605 yours \u00b7 release";b.onclick=()=>{if(!confirm("Release "+p.name+"?"))return;delete p.board.claim;if(TB().ready)delete TB().ready[p.id];save();render();};}
      else if(cl){b.textContent=ADMIN?"\ud83d\udd12 clear claim":"\ud83d\udd12 claimed";b.disabled=!ADMIN;
        if(ADMIN)b.onclick=()=>{if(!confirm("Clear the claim on "+p.name+"?"))return;delete p.board.claim;if(TB().ready)delete TB().ready[p.id];save();render();};}
      else{b.textContent="claim";if(mc){b.disabled=true;b.title="release "+mc.name+" first";}
        else b.onclick=()=>{p.board.claim={dev:DEV,ts:Date.now()};save();render();flash("you are "+p.name);};}
      put(b);}}
  if(D.players.length>1&&ed){const del=document.createElement("button");del.className="rm";del.textContent="✕ player";
    del.onclick=()=>{D.players.splice(D.active,1);D.active=0;reindex();save();render();renderList();};put(del);}
  if(ed&&(EMP_EDIT||!empEdit())){const eb=document.createElement("button");eb.className="emp-ed"+(EMP_EDIT?" on":"");eb.dataset.do="empedit";eb.dataset.nav="1";eb.setAttribute("aria-pressed",EMP_EDIT);eb.title="correct gold, Public Order, timers and pieces by hand";eb.textContent=EMP_EDIT?"Done":"Edit";put(eb);}
}
function toggleEmpty(k,n){const e=document.getElementById("e-"+k);if(e)e.style.display=n?"none":"block";
  const c=document.getElementById("c-"+k);if(c)c.textContent=n?("· "+n):"";}


// ---- settlement Σ: flat totals as header chips; the rest netted where parseable, clause text otherwise ----
// active pieces only, Mastery when earned (Infrastructure is empire-wide: not counted)
const SFX_NET=new Set(["envoy","act","defend","bandit","pool","cap","jester","oppUp"]);
const SFX_GRP=["Seasonal","Envoys & Influence","Extort","Timers & Speed","Combat & Unlocks","Conditional & Other"];
const SFX_SEAS=/\bin (Winter|Spring|Summer|Fall)\b/i;
function sfxNorm(t){return String(t||"").toLowerCase().replace(/[^a-z0-9+\-]+/g," ").trim();}
function sfxLabel(f){const dm=f.dom&&f.dom!=="All"?f.dom:"";
  if(f.k==="envoy")return SCORE+" on "+(dm?dm+" Envoys":f.scope==="council"?"Council Envoys":f.scope==="personal"?"Envoys":"all Envoys")+(f.noSpring?" (not Spring)":"");
  if(f.k==="act")return SCORE+" on your "+(dm?dm+" ":"")+"actions"+(f.tgtPOabove!=null?" vs Public Order above "+f.tgtPOabove:"");
  if(f.k==="defend")return SCORE+" on "+(f.dom||f.action||"")+" actions targeting you";
  if(f.k==="bandit")return SCORE+" on Bandit actions targeting you";
  if(f.k==="pool")return "Influence "+({Rising:"per Rising Domain",Established:"per Established Standing",others:"per other player",war:"while At War",holdings:"per "+f.n+" Holdings"}[f.per]||f.per);
  if(f.k==="cap")return "Max Influence";
  if(f.k==="oppUp")return "Your first Oppose "+(dm?"on "+(dm==="Industry"?"an ":"a ")+dm+" Envoy ":"")+"each Envoy Phase increased by";
  if(f.k==="jester")return (f.n===1?"1st":"2nd")+" Oppose on your Envoy reduced by";
  return f.k;}
function settFx(occ,have,craft,tc){const acc={},net={},txt={};
  const add=(grp,label,val,src)=>{const k=grp+"|"+label,o=net[k]=net[k]||{grp,label,val:0,src:new Set()};o.val+=val;o.src.add(src);};
  const addT=(grp,t,src)=>{const k=grp+"|"+t,o=txt[k]=txt[k]||{grp,text:t,n:0,src:new Set()};o.n++;o.src.add(src);};
  occ.filter(pActive).forEach(p=>{const r=R[p.name];if(!r)return;const em=!!instStatus(p,r,have,craft,tc).earned;
    contribAcc(r,em,acc);
    const cov=[],tl=[];
    (r.innate_fx||[]).concat(em?(r.mastery_fx||[]):[]).forEach(f=>{if(!SFX_NET.has(f.k)||f.val==null)return;
      add("Envoys & Influence",sfxLabel(f),+f.val,p.name);cov.push(sfxNorm(f.t));});
    (r.innate||[]).concat(em&&r.mastery_raw?(r.mastery||[]):[]).forEach(a=>{if(a.cat==="natural")return;
      if(a.flat&&!a.season&&["gold","craft","faith","doubt","influence","upkeep"].includes(a.cat))return;      // header chips
      const nt=sfxNorm(a.text);if(nt&&cov.some(c=>c&&c.includes(nt)))return;                                  // netted from Envoy fx
      if(a.season&&a.val!=null&&a.cat==="gold"){add("Seasonal","Gold in "+a.season,a.val,p.name);return;}
      const sm=SFX_SEAS.exec(a.text||""),sx=sm?" in "+sm[1][0].toUpperCase()+sm[1].slice(1).toLowerCase():"";
      if(!a.cond&&a.val!=null){
        if(a.cat==="extort"&&a.every){add("Extort",a.season?"Extort in "+a.season:"Extort each Empire Phase",a.val,p.name);return;}
        if(a.cat==="build_timer"){add(sx?"Seasonal":"Timers & Speed","Build Timer"+sx,a.val,p.name);return;}
        if(a.cat==="siege_timer"){add(sx?"Seasonal":"Timers & Speed","Siege Timer"+sx,a.val,p.name);return;}
        if(a.cat==="speed"){add(sx?"Seasonal":"Timers & Speed","Speed"+sx,a.val,p.name);return;}}
      const t=dispScore(a.text||""),rw=dispScore((r.innate_raw||"")+" "+(r.mastery_raw||""));
      if(tl.length&&rw.includes(tl[tl.length-1].t+", "+t)){tl[tl.length-1].t+=", "+t;return;}   // comma-split tail ("…, to a minimum of 0") stays with its clause
      tl.push({g:a.cat==="combat"?"Combat & Unlocks":"Conditional & Other",t});});
    tl.forEach(x=>addT(x.g,x.t,p.name));});
  return {acc,net:Object.values(net).filter(o=>o.val),txt:Object.values(txt)};}
function settFxPanel(F){const el=document.createElement("div");el.className="sfx";
  const fv=(l,v)=>(v>0?"+":"\u2212")+(/^(Gold|Extort)/.test(l)?Math.abs(v).toLocaleString():Math.abs(v));
  const row=(a,b,src)=>'<div class="sfx-r"><span>'+esc(a)+'</span><b>'+b+'</b><i>'+esc([...src].join(", "))+'</i></div>';
  el.innerHTML=SFX_GRP.map(g=>{const n=F.net.filter(o=>o.grp===g),t=F.txt.filter(o=>o.grp===g);if(!n.length&&!t.length)return "";
    return '<div><div class="sfx-h">'+esc(g)+'</div>'+n.map(o=>row(o.label,fv(o.label,o.val),o.src)).join("")+
      t.map(o=>row(o.text,o.n>1?"\u00d7"+o.n:"",o.src)).join("")+'</div>';}).join("");
  return el;}
function renderPursuitBoard(earned,craft,tc,hideCombat,have){
  const host=document.getElementById("board-pursuit");host.innerHTML="";
  // settlement builder toolbar
  const tb=document.createElement("div");tb.className="settbuild";
  const sel=document.createElement("select");
  Object.keys(DATA.settlements).forEach(t=>{const o=document.createElement("option");o.value=t;
    o.textContent=t+" ("+DATA.settlements[t].wards+"w)";
    sel.appendChild(o);});
  const addB=document.createElement("button");addB.textContent="+ settlement";
  addB.onclick=()=>{
    const id=nextId(S.settlements);sid=id+1;const ns={id,tier:sel.value};if(gameStarted()){const t=settBuildTime(sel.value),o=playerOfBoard(S);if(t>0){ns.bt=t;ns.why={bt:"new "+sel.value+" · "+whenTxt()};}if(o)ns.stl=String(o.id);}S.settlements.push(ns);activeSid=id;autoFill();save();render();if(gameStarted()){const bn=buildNote(settBaseTime(sel.value));if(bn)flash(sel.value+bn);}};
  sel.className=addB.className="emp-m";tb.appendChild(sel);tb.appendChild(addB);
  const exAll=document.createElement("button");exAll.textContent="expand all";exAll.dataset.nav="1";
  exAll.onclick=()=>{S.expanded=S.placed.map(p=>p.id);S.folded=[];save();render();};
  const colAll=document.createElement("button");colAll.textContent="collapse all";colAll.dataset.nav="1";
  colAll.onclick=()=>{S.expanded=[];S.folded=S.placed.map(foldKey);save();render();};
  tb.appendChild(exAll);tb.appendChild(colAll);
  const vt=document.createElement("button");vt.textContent=(D.pursuitView==="table")?"▤ cards":"▦ table";vt.dataset.nav="1";
  vt.title="toggle card / dense table view";
  vt.onclick=()=>{D.pursuitView=(D.pursuitView==="table")?"cards":"table";save();render();};
  tb.appendChild(vt);
  host.appendChild(tb);
  // board flags live in the top-bar Inbox (renderInbox)
  const facP=S.placed.filter(p=>p.sid==="faction");
  if(facP.length){const grp=document.createElement("div");grp.className="sgroup";
    const hd=document.createElement("div");hd.className="sgroup-hd";hd.innerHTML='<span class="stitle">'+FAC_TERM+' <span class="note">'+esc(S.faction||"")+'</span></span>';grp.appendChild(hd);
    const bd=document.createElement("div");bd.className="board";facP.forEach(p=>bd.appendChild(pursuitCard(p,earned,craft,tc,hideCombat,have)));grp.appendChild(bd);host.appendChild(grp);}
  const groups=[...S.settlements.map(s=>s.id), null];
  let any=false;
  groups.forEach(gid=>{
    const occ=S.placed.filter(p=>p.sid===gid);
    const unpEmpty=(gid==null&&!occ.length);
    any=any||occ.length>0||gid!=null;
    // Settlements and Unplaced start open (S.settClosed lists the ones closed by hand)
    const key=(gid==null?"unplaced":gid),closed=(S.settClosed||[]).includes(key);
    let SFX=null;
    const grp=document.createElement("div");grp.className="sgroup"+(gid===activeSid?" active":"")+(unpEmpty?" unp-empty":"");
    grp.dataset.dropSid=(gid==null?"none":gid);
    const hd=document.createElement("div");hd.className="sgroup-hd";
    const car=document.createElement("span");car.className="pcaret";car.style.cursor="pointer";car.textContent=closed?"▸":"▾";
    car.onclick=(e)=>{e.stopPropagation();const L=S.settClosed=S.settClosed||[],i=L.indexOf(key);
      if(i<0)L.push(key);else L.splice(i,1);save();render();};
    hd.appendChild(car);
    if(gid!=null){
      const tier=settTier(gid),wu=wardUse(gid);
      const t=document.createElement("span");t.className="stitle";t.style.cursor="pointer";
      t.onclick=()=>{activeSid=gid;render();};
      const isCap=!!(S.settlements.find(x=>x.id===gid)||{}).capital;
      t.innerHTML=(gid===activeSid?"● ":"")+(isCap?"★ ":"")+tier+(((S.settlements.find(x=>x.id===gid)||{}).up)?" → "+S.settlements.find(x=>x.id===gid).up.to:"")+(isCap?' <span class="badge earn">Capital</span>':'')+' <span class="note">wards '+wu.used+'/'+wu.cap+(wu.free>0?' · <b style="color:var(--income)">'+wu.free+' empty</b>':'')+(wu.free<0?' · <b style="color:var(--upkeep)">'+(-wu.free)+' over</b>':'')+' · '+occ.length+(occ.length===1?' Holding':' Holdings')+(wu.typeBad?' · <span style="color:var(--upkeep)">type!</span>':'')+(tier==="Hamlet"?' · Natural only':'')+'</span>';
      hd.appendChild(t);
      {const wc=document.createElement("span");wc.className="wchips";const W=wardChains(gid),fr=Math.max(0,wu.free);   // one chip per Ward: its front Holding (+ riders sharing it), or open
        wc.innerHTML=W.map(w=>'<span class="wchip'+(w.front.bt>0||w.front.dmg>0?' off':'')+'" title="'+esc(w.chain.map(x=>x.name+(x.dmg>0&&x.dmgBy?" (Damaged · "+dmgSrc(x.dmgBy)+")":"")).join(" ← "))+'">'+esc(w.front.name)+(w.chain.length>1?' <i>+'+(w.chain.length-1)+'</i>':'')+'</span>').join("")+
          Array.from({length:fr},()=>'<span class="wchip open" data-nav="1">open</span>').join("");
        wc.querySelectorAll(".wchip.open").forEach((c,i)=>c.onclick=e=>{e.stopPropagation();wardPick(gid,W.length+i);});
        hd.appendChild(wc);}
      {const so=S.settlements.find(x=>x.id===gid),ni=document.createElement("input");ni.className="snm keepval";{const pb=playerOfBoard(S);ni.readOnly=(pb?!canEdit(pb):false)||spectating();}ni.placeholder="name";ni.value=(so&&so.name)||"";ni.title="Settlement name";
        ni.onclick=e=>e.stopPropagation();ni.onchange=()=>{if(so){so.name=ni.value.trim()||undefined;if(!so.name)delete so.name;save();render();}};hd.appendChild(ni);
        {const pb=playerOfBoard(S);if(so&&pb&&typeof mapLinkEl==="function")hd.appendChild(mapLinkEl(pb,"sett",so));}
        if(so&&PN){const gb=document.createElement("button");gb.className="shb emp-m";gb.textContent="Generate";gb.title="random name ("+(nameCulture(S)||"")+")";
          gb.onclick=e=>{e.stopPropagation();const nm=genPlaceName(nameCulture(S));if(nm){so.name=nm;save();render();}};hd.appendChild(gb);}}
      {const so=S.settlements.find(x=>x.id===gid);if(so&&so.bt>0)hd.appendChild(timerCtl("build",so.bt,d=>{so.bt=Math.max(0,so.bt+d);if(!so.bt)settFinish(playerOfBoard(S),so);save();render();}));}
      SFX=settFx(occ,have,craft,tc);
      {const ch=accChips(SFX.acc);if(ch.children.length){const w=document.createElement("span");w.className="stot";
        const l=document.createElement("span");l.className="lbl";l.textContent="\u03a3";w.appendChild(l);w.appendChild(ch);hd.appendChild(w);}}
      {const nx=SFX.net.length+SFX.txt.length;if(nx){const op=(S.settFx||[]).includes(gid),fb=document.createElement("button");fb.className="shb";fb.dataset.nav="1";
        fb.textContent=(op?"\u25be":"\u25b8")+" effects "+nx;
        fb.onclick=e=>{e.stopPropagation();S.settFx=S.settFx||[];const i=S.settFx.indexOf(gid);if(i<0)S.settFx.push(gid);else S.settFx.splice(i,1);save();render();};
        hd.appendChild(fb);}}
      if(ADMIN){const cb=document.createElement("button");cb.className="shb";cb.style.marginLeft="auto";cb.textContent=isCap?"★ capital":"☆ capital";   // moving the capital: the Duke only
        if(isCap)cb.style.color="var(--income)";
        cb.onclick=(e)=>{e.stopPropagation();if(isCap){flash("every player has a capital — set another to move it");return;}
          setCapital(gid);save();render();};
        hd.appendChild(cb);}
      else{const sp=document.createElement("span");sp.style.marginLeft="auto";hd.appendChild(sp);}   // keeps the row's buttons right-aligned
      const nt=(S.settlements.find(x=>x.id===gid)||{}).up?null:nextTier(tier);
      if(nt&&!(nt==="Metropolis"&&metroWhy(gid))&&!expandEraWhy()){   // Dec 5 2026: no Metropolis without your capital + Sovereign Industry
        const ex=document.createElement("button");ex.className="shb emp-m";ex.textContent="▲ "+nt;ex.title="expand to "+nt;
        ex.onclick=(e)=>{e.stopPropagation();
          const s=S.settlements.find(x=>x.id===gid);settExpand(playerOfBoard(S),s,nt);autoFill();save();render();if(gameStarted()){const bn=buildNote(settBaseTime(nt));if(bn)flash(nt+bn);}};
        hd.appendChild(ex);
      }
      const del=document.createElement("button");del.className="rm shb";del.textContent="✕";del.title="remove settlement";
      del.onclick=(e)=>{e.stopPropagation();occ.forEach(p=>p.sid=null);S.settlements=S.settlements.filter(s=>s.id!==gid);
        if(activeSid===gid)activeSid=S.settlements[0]?S.settlements[0].id:null;save();render();};
      hd.appendChild(del);
    } else {
      const t=document.createElement("span");t.className="stitle";
      t.innerHTML='Unplaced <span class="note">('+occ.length+')</span>';
      hd.appendChild(t);
    }
    grp.appendChild(hd);
    if(!closed&&gid!=null&&SFX&&(SFX.net.length+SFX.txt.length)&&(S.settFx||[]).includes(gid))grp.appendChild(settFxPanel(SFX));
    if(!closed){
      if((D.pursuitView||"cards")==="table"){
        grp.appendChild(pursuitTable(occ,earned,craft,tc,hideCombat,have));
      } else if(gid!=null){
        grp.appendChild(wardGrid(gid,occ,earned,craft,tc,hideCombat,have));
      } else {
        const board=document.createElement("div");board.className="board";
        occ.sort((a,b)=>holdCmp(a.name,b.name));
        occ.forEach(p=>board.appendChild(pursuitCard(p,earned,craft,tc,hideCombat,have)));
        grp.appendChild(board);
      }
    }
    host.appendChild(grp);
  });
  document.getElementById("e-pursuit").style.display=S.placed.length?"none":"block";
  document.getElementById("c-pursuit").textContent=S.placed.length?("· "+S.placed.length):"";
}

// piles: each ward-consuming pursuit is a pile root; its efficient rider chain stacks on top (chains, not branches)
function wardPiles(occ){
  const exempt=exemptionsOf(occ), riderOf={};
  occ.forEach(o=>{if(exempt.has(o.id))riderOf[exempt.hostOf[o.id]]=o;});
  const used=new Set(), piles=[];
  occ.filter(o=>!exempt.has(o.id))
     .sort((a,b)=>holdCmp(a.name,b.name))
     .forEach(root=>{const pile=[root];used.add(root.id);let cur=root;
       while(riderOf[cur.name]&&!used.has(riderOf[cur.name].id)){cur=riderOf[cur.name];used.add(cur.id);pile.push(cur);}
       piles.push(pile);});
  occ.filter(o=>!used.has(o.id)).forEach(o=>piles.push([o]));   // safety: orphaned riders
  return piles;
}
function wardGrid(gid,occ,earned,craft,tc,hideCombat,have){
  const wu=wardUse(gid), piles=wardPiles(occ), n=Math.max(wu.cap,piles.length);
  const grid=document.createElement("div");grid.className="wards";
  for(let i=0;i<n;i++){
    const w=document.createElement("div");w.className="ward";w.dataset.dropSid=gid;const pile=piles[i];
    const lbl=document.createElement("div");lbl.className="ward-lbl";
    lbl.innerHTML='<span>Ward '+(i+1)+(i>=wu.cap?' · over cap':'')+'</span>'+(pile&&pile.length>1?'<span>⚡ '+(pile.length-1)+' stacked</span>':'');
    w.appendChild(lbl);
    if(i>=wu.cap)w.classList.add("over");
    if(!pile){
      w.classList.add("empty");
      const e=document.createElement("div");e.className="emp";e.textContent="+";w.appendChild(e);
      w.onclick=()=>wardPick(gid,i);
    } else {
      const pl=document.createElement("div");pl.className="pile";
      pile.forEach((p,j)=>{const pc=document.createElement("div");pc.className="pc"+(j<pile.length-1?" buried":"");
        pc.style.zIndex=j+1;pc.dataset.pid=p.id;pc.appendChild(pursuitCard(p,earned,craft,tc,hideCombat,have,j===pile.length-1));pl.appendChild(pc);});
      w.appendChild(pl);
    }
    grid.appendChild(w);
  }
  return grid;
}
// ---- drag & drop (pointer events: mouse + touch) ----
// grab a pile's root → whole pile moves; grab any other card → just that card.
// drop on a card → ride it (must be efficient with it; replaces its current rider).
// drop on a ward / settlement → move in.  Riders that lose their stack keep a ward if free, else → Unplaced.
function unitFor(inst){
  if(inst.sid==null)return [inst];
  const pl=wardPiles(occupants(inst.sid)).find(p=>p[0].id===inst.id);
  return pl?pl.slice():[inst];
}
function tryMove(unit,t,commit){
  const snap=S.placed.map(p=>[p,p.sid,p.ride,p.rideOn]);
  const restore=()=>snap.forEach(([p,sd,r,ro])=>{p.sid=sd;p.ride=r;p.rideOn=ro;});
  const ids=new Set(unit.map(u=>u.id)),root=unit[0],src=root.sid;
  let onto=null,displaced=null,tsid;
  if(t.kind==="card"){
    onto=S.placed.find(p=>p.id===t.pid);
    if(!onto||ids.has(onto.id)||onto.sid==null)return {ok:false,why:""};
    if(!effList(root.name).includes(onto.name))return {ok:false,why:root.name+" is not efficient with "+onto.name};
    if(onto.bt>0)return {ok:false,why:onto.name+" is still being built (Build Timer "+onto.bt+")"};
    tsid=onto.sid;
    const ex=exemptionsOf(occupants(tsid));
    displaced=occupants(tsid).find(o=>ex.has(o.id)&&ex.hostOf[o.id]===onto.name&&!ids.has(o.id))||null;
  } else {
    tsid=t.sid==="none"?null:+t.sid;
    if(tsid===src)return {ok:false,why:""};
  }
  const before={};[src,tsid].forEach(x=>{if(x!=null)before[x]=exemptionsOf(occupants(x));});
  unit.forEach(u=>u.sid=tsid);
  if(onto){root.ride=1+Math.max(0,...S.placed.map(p=>p.ride||0));root.rideOn=onto.name;if(displaced){displaced.ride=0;delete displaced.rideOn;}}
  else{root.ride=(tsid==null?0:-1);delete root.rideOn;}           // plain move never steals an existing rider's slot
  const evicted=[];
  for(const x of [tsid,src]){if(x==null)continue;let guard=200;
    while(wardUse(x).free<0&&guard--){
      const ex=exemptionsOf(occupants(x));
      const c=occupants(x).filter(o=>!ex.has(o.id)&&!ids.has(o.id));
      const pick=c.find(o=>displaced&&o.id===displaced.id)||c.find(o=>before[x]&&before[x].has(o.id));
      if(!pick){restore();return {ok:false,why:"no free ward in "+settTier(x)};}
      pick.sid=null;pick.ride=0;evicted.push(pick.name);
    }}
  if(!commit)restore();
  return {ok:true,evicted,displaced:displaced?displaced.name:null,to:tsid==null?"Unplaced":settTier(tsid)};
}
let DRAG=null;
function scrollHost(el){for(let e=el;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight)return e;}return null;}
function dropTargetAt(x,y){
  const el=document.elementFromPoint(x,y);if(!el)return null;
  const pc=el.closest(".ward [data-pid]");
  if(pc)return {kind:"card",pid:+pc.dataset.pid,el:pc.firstElementChild||pc};
  const w=el.closest("[data-drop-sid]");
  if(w)return {kind:"sett",sid:w.dataset.dropSid,el:w};
  return null;
}
function clearDropHL(){document.querySelectorAll(".drop-ok,.drop-bad").forEach(e=>e.classList.remove("drop-ok","drop-bad"));}
function armDrag(handle,inst,threshold){
  handle.addEventListener("pointerdown",ev=>{
    if(ev.button!==0)return;
    if(threshold&&ev.pointerType!=="mouse")return;           // header drag = mouse only; touch uses the grip
    if(ev.target.closest("button,select,input")||(threshold&&ev.target.closest(".grip")))return;
    const sx=ev.clientX,sy=ev.clientY;let started=false;
    if(!threshold){ev.preventDefault();}
    const move=e=>{
      if(!started){if(Math.hypot(e.clientX-sx,e.clientY-sy)<threshold)return;started=true;beginDrag(inst,handle,e);}
      e.preventDefault();dragMove(e.clientX,e.clientY);};
    const up=e=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",cancel);
      if(started){handle._suppressClick=true;setTimeout(()=>handle._suppressClick=false,0);dragEnd(true);}};
    const cancel=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",cancel);if(started)dragEnd(false);};
    window.addEventListener("pointermove",move,{passive:false});window.addEventListener("pointerup",up);window.addEventListener("pointercancel",cancel);
    if(!threshold){started=true;beginDrag(inst,handle,ev);dragMove(ev.clientX,ev.clientY);}
  });
}
function beginDrag(inst,handle,ev){
  const unit=unitFor(inst);
  const ghost=document.createElement("div");ghost.className="dragghost";
  ghost.innerHTML=unit.map((u,i)=>'<div class="gl"'+(i?' style="margin-left:'+(i*8)+'px"':'')+'>'+esc(u.name)+'</div>').join("")+'<div class="gw"></div>';
  document.body.appendChild(ghost);document.body.classList.add("dnd");
  const srcEl=handle.closest(".pile")&&unit.length>1?handle.closest(".pile"):(handle.closest(".pc")||handle.closest(".card"));
  if(srcEl)srcEl.classList.add("dragging");
  DRAG={unit,ghost,srcEl,t:null,res:null,x:ev.clientX,y:ev.clientY,sc:scrollHost(document.getElementById("board-pursuit")),raf:0};
  const loop=()=>{if(!DRAG)return;const h=DRAG.sc,y=DRAG.y,E=60,sp=14;
    if(h){const r=h.getBoundingClientRect();if(y<r.top+E)h.scrollTop-=sp;else if(y>r.bottom-E)h.scrollTop+=sp;}
    if(y<E)window.scrollBy(0,-sp);else if(y>window.innerHeight-E)window.scrollBy(0,sp);
    DRAG.raf=requestAnimationFrame(loop);};
  DRAG.raf=requestAnimationFrame(loop);
}
function dragMove(x,y){
  if(!DRAG)return;DRAG.x=x;DRAG.y=y;
  DRAG.ghost.style.left=(x+12)+"px";DRAG.ghost.style.top=(y+10)+"px";
  const t=dropTargetAt(x,y),key=t?(t.kind+":"+(t.pid||t.sid)):"";
  if(key===(DRAG.key||""))return;DRAG.key=key;DRAG.t=t;clearDropHL();
  const gw=DRAG.ghost.querySelector(".gw");
  if(!t){DRAG.res=null;gw.textContent="";return;}
  const r=tryMove(DRAG.unit,t,false);DRAG.res=r;
  t.el.classList.add(r.ok?"drop-ok":"drop-bad");
  gw.textContent=r.ok?("→ "+(t.kind==="card"?"ride "+(S.placed.find(p=>p.id===t.pid)||{}).name:r.to)+(r.displaced?" · "+r.displaced+" bumped":"")+(r.evicted.length?" · to Unplaced: "+r.evicted.join(", "):"")):r.why;
  gw.className="gw "+(r.ok?"ok":"bad");
}
function dragEnd(drop){
  if(!DRAG)return;const d=DRAG;DRAG=null;cancelAnimationFrame(d.raf);
  d.ghost.remove();document.body.classList.remove("dnd");clearDropHL();if(d.srcEl)d.srcEl.classList.remove("dragging");
  if(drop&&d.t&&d.res&&d.res.ok){const r=tryMove(d.unit,d.t,true);save();render();
    if(r.ok&&(r.evicted.length||r.displaced))flash((r.displaced?r.displaced+" bumped":"")+(r.evicted.length?(r.displaced?" · ":"")+"to Unplaced: "+r.evicted.join(", "):""));}
  else if(drop&&d.res&&!d.res.ok&&d.res.why)flash(d.res.why);
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&DRAG)dragEnd(false);});
// Heraldry: anyone picks any charge (board.heraldry); choosing a culture resets it to that culture's charge
function herPicker(p,ed){const w=document.createElement("span");w.className="herpick";const b=document.createElement("button");b.type="button";b.className="herbtn";b.disabled=!ed;
  b.title="heraldry";b.innerHTML=heraldOf(p,22)||'<span class="note">heraldry ▾</span>';w.appendChild(b);
  const close=()=>{const m=w.querySelector(".hermenu");if(m)m.remove();document.removeEventListener("mousedown",out,true);},out=e=>{if(!w.contains(e.target))close();};
  b.onclick=()=>{if(w.querySelector(".hermenu")){close();return;}const m=document.createElement("div");m.className="hermenu";
    const G=(SPR&&SPR.herGroups)||{},seen=new Set(),cul=cultureOf(p.board),cc=cul&&HER[cul],
      btn=a=>'<button type="button" data-h="'+esc(a)+'" title="'+esc(a)+(a===cc?' ('+esc(cul)+')':'')+'"'+(herName(p)===a?' class="on"':'')+'>'+
        '<svg width="26" height="26" viewBox="0 0 '+herN("her:"+a)+' '+herN("her:"+a)+'">'+herPaths("her:"+a,p.color)+'</svg></button>',
      sec=(t,L)=>{L=L.filter(a=>HER_ALL.includes(a)&&!seen.has(a));L.forEach(a=>seen.add(a));return L.length?'<div class="hm0 note">'+esc(t)+'</div>'+L.map(btn).join(""):"";};
    m.innerHTML=Object.keys(G).map(t=>sec(t,G[t])).join("")+sec(Object.keys(G).length?"Other":"Heraldry",HER_ALL);
    m.onclick=e=>{const x=e.target.closest("[data-h]");if(!x)return;p.board.heraldry=x.dataset.h;close();save();render();renderList();};
    w.appendChild(m);document.addEventListener("mousedown",out,true);};
  return w;}
// ---- factions ----
const FAC=DATA.factions||{};
function factionFree(fn){const f=FAC[fn];if(!f)return [];const out=[],re=/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward|no upkeep)/gi;let m;
  while((m=re.exec(f.mechanic))){const n=m[1].trim().replace(/\s+Raw-Material (?:Pursuit|Holding)$/i,"").replace(/\s+(?:Pursuit|Holding)$/i,"");
    if(R[n])out.push({kind:"pursuit",name:n});else if(INFRA[n])out.push({kind:"infra",name:n});else if(WON[n])out.push({kind:"wonder",name:n});}
  return out;}
function herOn(){return !!RC.HERITAGES;}   // Dec 17 2026: Heritages toggle (renown_data HERITAGES); off = no Heritage is set
function setFaction(fn){if(fn&&!herOn())fn="";itm();
  S.placed=S.placed.filter(p=>!p.fac);
  S.facInfra.forEach(n=>{delete S.infra[n];delete S.wonders[n];});S.facInfra=[];
  S.faction=fn||"";
  factionFree(fn).forEach(x=>{if(x.kind==="pursuit")S.placed.push({id:nextId(S.placed),name:x.name,sid:"faction",fac:true});
    else{(x.kind==="infra"?S.infra:S.wonders)[x.name]=1;S.facInfra.push(x.name);}});
}
// Faction gear rules read from the mechanic text (flags, never blocks): "must always equip a ranged weapon",
// "can't equip <armor>[ or <armor>]", "can't use shields".
function facGearFlags(a){const f=FAC[S.faction||""];if(!f)return [];const t=String(f.mechanic||""),out=[],lc=t.toLowerCase();
  if(/must always (?:equip|have) a ranged weapon/i.test(t)&&(!a.ranged||a.ranged==="None"))out.push(S.faction+": must equip a Ranged weapon");
  const m=t.match(/can't equip ([^.;]+)/i),ban=m?m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map(x=>x.trim().toLowerCase()).filter(Boolean):[];
  if(a.armor&&a.armor!=="Cloth"&&ban.some(x=>x!=="shields"&&x.includes(String(a.armor).toLowerCase())))out.push(S.faction+": can't equip "+a.armor);
  if((/can't use shields/i.test(t)||ban.includes("shields"))&&a.shield&&a.shield!=="None")out.push(S.faction+": can't use Shields");
  return out;}
// a Holding you have (in the current board) whose text grants army token tok (holding_combat_tags, e.g. "dual-equip", "Florentine")
function armyTokHolder(tok){return Object.keys(PC).find(n=>(PC[n]||0)>0&&((ARMYSRC[n]||{}).innate||[]).includes(tok))||"";}
function armyTokNamed(tok){return Object.keys(ARMYSRC).filter(n=>(ARMYSRC[n].innate||[]).includes(tok)).join(" or ")||"?";}
function factionFlags(){const f=FAC[S.faction];if(!f)return [];const out=[];{const k=cultureFactions(S);if(k&&!k.has(S.faction))out.push(S.faction+" isn't one of the "+S.culture+" factions");}
  const types=[...new Set(Object.values(R).map(r=>r.type))];
  f.mechanic.split(/(?<=[.;])\s+/).forEach(sen=>{
    // "can't … build Holdings that require <Domain>[ or <Domain>] Standing": flag Holdings whose unlock names that Domain
    const sd=sen.match(/(?:can't|cannot)\b[^.]*\bbuild (?:Holdings|Pursuits) (?:that|which) require (\w+)(?:,? or (\w+))? Standing/i);
    if(sd){const ds=[sd[1],sd[2]].filter(Boolean);S.placed.filter(p=>!p.fac).forEach(p=>{const u=(R[p.name]||{}).unlock_raw||"";
      if(ds.some(d=>u.includes(d)))out.push(S.faction+": "+p.name+" — "+sen.trim());});return;}
    if(!/(?:can't|cannot) (pursue|build)/i.test(sen))return;
    S.placed.filter(p=>!p.fac).forEach(p=>{const r=R[p.name];
      if(sen.includes(p.name)||types.some(t=>t===r.type&&new RegExp("\\b"+t+" (?:Pursuits|Holdings)","i").test(sen)))out.push(S.faction+": "+p.name+" — "+sen.trim());});});
  {const dv=S.domains||{},u=+ST.Untested||1,nr=facHit(S,"no_renown_into"),mx=facHit(S,"domain_max");    // Renown → Domain limits
    if(nr&&(+dv[nr[1]]||0)>u)out.push(S.faction+": no Domain Points into "+nr[1]+" ("+nr[1]+" "+dv[nr[1]]+")");
    if(mx&&(+dv[mx[2]]||0)>+mx[1])out.push(S.faction+": "+mx[2]+" "+dv[mx[2]]+" > "+mx[1]);}
  if(facHit(S,"max_armies")){const cap=eraCap("armies"),n=(S.armies||[]).length;if(cap!=null&&n<cap)out.push(S.faction+": "+n+" / "+cap+" Armies — send all of your Prowess Envoys this Envoy Phase");}
  return out;}
// Factions offered by a culture come only from its mechanic_name list (the legacy CULTURES[*]['factions'] list is not used).
// Self-made, or a culture with no list = every faction. The current pick always stays listed.
const CULTURE_MECHANIC_ALIASES={"fiends in low places":"friends in low places"};
function cultureFactions(b){const c=cultureOf(b||S),row=c&&CUL[c];if(!row)return null;const L=row.mechanics||[];if(!L.length)return null;
  const norm=x=>CULTURE_MECHANIC_ALIASES[String(x).trim().toLowerCase()]||String(x).trim().toLowerCase(),want=new Set(L.map(norm)),out=new Set();
  Object.keys(FAC).forEach(n=>{if(want.has(norm(FAC[n].mname||"")))out.add(n);});
  return out.size?out:null;}
// only final-cut factions (FACTIONS[*].final_cut) are offered; a non-final current pick stays listed
// FAC_ALL (per device): offer every final-cut faction whatever the culture
let FAC_ALL=false;try{FAC_ALL=localStorage.getItem("renown_facall")==="1";}catch(_){}
let FAC_DRAFT=false;try{FAC_DRAFT=localStorage.getItem("renown_facdraft")==="1";}catch(_){}   // also offer factions not in the final cut (tinkering)
function facOffered(){const keep=FAC_ALL?null:cultureFactions(S);return Object.keys(FAC).filter(n=>n===S.faction||((FAC[n].final||(FAC_DRAFT&&!FAC[n].deprecated))&&(!keep||keep.has(n)||(FAC_DRAFT&&!FAC[n].final))));}
// faction picker: a list (not a native select) so each faction's summary shows on hover / focus
function facPicker(ed,onPick){const w=document.createElement("span");w.className="facpick";const f=FAC[S.faction];
  const btn=document.createElement("button");btn.type="button";btn.className="facsel facbtn";btn.disabled=!ed;btn.title="faction";
  btn.innerHTML=f?'<b>'+esc(S.faction)+'</b>':'— faction —';btn.innerHTML+=' <span class="note">▾</span>';w.appendChild(btn);
  const close=()=>{const m=w.querySelector(".facmenu");if(m)m.remove();document.removeEventListener("mousedown",out,true);};
  const out=e=>{if(!w.contains(e.target))close();};
  btn.onclick=()=>{if(w.querySelector(".facmenu")){close();return;}const L=facOffered(),m=document.createElement("div");m.className="facmenu";m.setAttribute("role","listbox");
    m.innerHTML=(cultureOf(S)?'<label class="fmall note"><input type="checkbox"'+(FAC_ALL?' checked':'')+'> all cultures</label>':'')+'<label class="fmdraft note"><input type="checkbox"'+(FAC_DRAFT?' checked':'')+'> drafts (not final cut)</label>'+
      '<div class="fmi" data-f="" tabindex="0" role="option"><b>— none —</b></div>'+(L.length?L.map(n=>'<div class="fmi'+(n===S.faction?' on':'')+'" data-f="'+esc(n)+'" tabindex="0" role="option"><b>'+esc(n)+'</b>'+
      (FAC[n].final?'':' <span class="note">(not final cut)</span>')+(FAC[n].summary?'<div class="fms note">'+esc(FAC[n].summary)+'</div>':'')+'</div>').join(''):'<div class="note fmi0">no final-cut factions for '+esc(S.culture||"")+'</div>');
    m.onclick=e=>{const it=e.target.closest(".fmi");if(!it)return;close();onPick(it.dataset.f);};
    {const cb=m.querySelector(".fmdraft input");if(cb)cb.onchange=()=>{FAC_DRAFT=cb.checked;try{localStorage.setItem("renown_facdraft",FAC_DRAFT?"1":"0");}catch(_){}close();btn.click();};}
    {const cb=m.querySelector(".fmall input");if(cb)cb.onchange=()=>{FAC_ALL=cb.checked;try{localStorage.setItem("renown_facall",FAC_ALL?"1":"0");}catch(_){}close();btn.click();};}
    m.onkeydown=e=>{const it=e.target.closest(".fmi");if(e.key==="Escape"){close();btn.focus();}else if(it&&(e.key==="Enter"||e.key===" ")){e.preventDefault();close();onPick(it.dataset.f);}
      else if(it&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();const n=e.key==="ArrowDown"?it.nextElementSibling:it.previousElementSibling;if(n&&n.classList.contains("fmi"))n.focus();}};
    w.appendChild(m);document.addEventListener("mousedown",out,true);(m.querySelector(".fmi.on")||m.querySelector(".fmi")).focus();};
  return w;}
// ---- Culture (view filter, no game effect) + generated Settlement names ----
const CUL=DATA.cultures||{},CUL_SELF=DATA.cultureSelf||"Self-made",PN=DATA.placeNames||null,CUL_DOMS=["Industry","Prowess","Cunning","Piety"];
function culSelectHTML(b){const by={};Object.keys(CUL).forEach(n=>{const t=CUL[n].type||"";(by[t]=by[t]||[]).push(n);});
  const cur=(b&&b.culture&&CUL[b.culture])?b.culture:"";
  const st=cur?' style="background-image:'+domStripe(CUL[cur].domains)+';background-size:100% 3px;background-repeat:no-repeat;background-position:top"':'';
  return '<select id="culSel" class="facsel"'+st+' title="'+esc(cur?cur+" · "+CUL[cur].domains.join(" / ")+" — ":"")+'culture — focuses the Holding catalog and tree; no game effect"><option value="">'+esc(CUL_SELF)+'</option>'+
    Object.keys(by).map(t=>'<optgroup label="'+esc(t)+'">'+by[t].map(n=>'<option value="'+esc(n)+'"'+(n===cur?' selected':'')+'>'+esc(n)+(CUL[n].arch?' · '+esc(CUL[n].arch):'')+'</option>').join("")+'</optgroup>').join("")+'</select>';}
// a culture's Domain colours as equal bands, left to right (the culture selector's top edge)
function domStripe(ds){ds=(ds||[]).filter(d=>DOMC[d]);if(!ds.length)return "none";const w=100/ds.length;
  return "linear-gradient(90deg,"+ds.map((d,i)=>DOMC[d]+" "+(i*w).toFixed(2)+"% "+((i+1)*w).toFixed(2)+"%").join(",")+")";}
function cultureOf(b){return b&&b.culture&&CUL[b.culture]?b.culture:null;}
function holdDom(n){const u=(R[n]||{}).unlock_raw||"";return CUL_DOMS.find(d=>u.includes(d))||"";}
// the Holdings a culture focuses on: Domain-free Holdings (Raw Materials, Common Land…), unlocks wholly in its Domains,
// Sovereign <its Domain> + Rising <another Domain>, and its listed Monuments
const CUL_SET={};
function cultureSet(c){if(!c||!CUL[c])return null;if(CUL_SET[c])return CUL_SET[c];const C=CUL[c],ds=new Set(C.domains),out=new Set();
  NAMES.forEach(n=>{const req=[...((R[n]||{}).unlock_raw||"").matchAll(/(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)/g)],off=req.filter(m=>!ds.has(m[2]));
    if(!off.length||(off.every(m=>m[1]==="Rising")&&req.some(m=>m[1]==="Sovereign"&&ds.has(m[2]))))out.add(n);});
  C.monuments.filter(n=>R[n]).forEach(n=>out.add(n));
  return CUL_SET[c]=out;}
function cultureKeep(n,b){const c=cultureOf(b||S);if(!c)return true;return cultureSet(c).has(n);}
// a culture's Infrastructure path: its Wonders and every Infrastructure its Holdings / Wonders need, through each requirement chain
const CUL_INF={};
function cultureInfra(c){if(!c||!CUL[c])return new Set();if(CUL_INF[c])return CUL_INF[c];const out=new Set();
  const add=t=>{if(out.has(t)||!(INFRA[t]||WON[t]))return;out.add(t);infraReqToks(INFRA[t]||WON[t]).forEach(add);};
  (CUL[c].wonders||[]).forEach(add);cultureSet(c).forEach(n=>{if(R[n]&&R[n].mreq)masteryInfraToks(R[n]).forEach(add);});
  return CUL_INF[c]=out;}
// Self-made names follow the culture its Domain Standings match: the Domains at its highest value
function derivedCulture(b){const dv=(b&&b.domains)||{},mx=Math.max(...CUL_DOMS.map(d=>+dv[d]||0)),top=CUL_DOMS.filter(d=>(+dv[d]||0)===mx).sort().join("|");
  return Object.keys(CUL).find(n=>CUL[n].domains.slice().sort().join("|")===top)||null;}
function nameCulture(b){return cultureOf(b)||derivedCulture(b)||Object.keys(CUL).find(n=>CUL[n].type==="centre")||Object.keys(PN?PN.banks:{})[0];}
// every name on show (Settlement names on every board, player names): the generator never repeats one
function usedSettNames(){const s=new Set();(D.players||[]).forEach(p=>{if(p.name)s.add(p.name);(p.board.settlements||[]).forEach(x=>{if(x.name)s.add(x.name);});});return s;}
function genPlaceName(cul){if(!PN||!PN.banks)return "";const ex=new Set((PN.exclude||[]).concat([...usedSettNames()])),pick=L=>L[Math.floor(Math.random()*L.length)];let nm="";
  for(let t=0;t<60;t++){let B=PN.banks[cul]||PN.banks[pick(Object.keys(PN.banks))],pat=pick(B.patterns);
    if(pat==="@borrow"){B=PN.banks[pick(B.borrow)]||B;pat=pick(B.patterns.filter(x=>x!=="@borrow"));}
    nm=pat.replace(/\{(\w+)\}/g,(_,k)=>pick(B[k]||[""]));nm=(nm.charAt(0).toUpperCase()+nm.slice(1)).replace(/s's\b/g,"s'");
    if(!ex.has(nm))return nm;}
  return nm;}
function nameSett(p,s){if(!s||s.name||!PN)return;const nm=genPlaceName(nameCulture(p.board));if(nm)s.name=nm;}
// default names for every unnamed Settlement on the boards this device may change (setup, reset, new player, new map piece)
function nameAllSetts(){let ch=false;(D.players||[]).forEach(p=>{if(!canEdit(p))return;(p.board.settlements||[]).forEach(s=>{if(!s.name){nameSett(p,s);if(s.name)ch=true;}});});return ch;}
function renderFaction(){const box=document.getElementById("facBox");if(!box)return;const f=FAC[S.faction];
  box.style.display=f?"":"none";
  const was=box.querySelector("details"),open=was?was.open:false;
  box.innerHTML=f?'<details'+(open?' open':'')+'><summary><b>'+esc(S.faction)+'</b> <span class="note">Difficulty '+esc(f.difficulty)+' · Strength '+esc(f.strength)+'</span>'+
    (f.summary?'<div class="fsum">'+esc(f.summary)+'</div>':'')+'</summary>'+
    '<div class="fm">'+esc(f.body||f.mechanic)+'</div><div class="fk">'+(f.feel?esc(f.feel):'')+
      (f.pair?'<br>Pair: '+esc(f.pair):'')+(f.complement?'<br>Complement: '+esc(f.complement):'')+'</div></details>':'';
}
// manual piece controls (type label, location mover, timer −/+, build timer / damage): the Duke, or anyone before the game starts —
// once it runs, Build / Repair Timers and placement are automatic
function dukeCtl(){return ADMIN||!gameStarted();}
function timerCtl(kind,n,step){
  const w=document.createElement("span");w.className="badge noearn tmr";w.onclick=e=>e.stopPropagation();
  if(!dukeCtl()){w.textContent=kind+" "+n;return w;}
  const m=document.createElement("button");m.textContent="−";m.onclick=e=>{e.stopPropagation();step(-1);};
  const pl=document.createElement("button");pl.textContent="+";pl.onclick=e=>{e.stopPropagation();step(1);};
  w.appendChild(document.createTextNode(kind+" "));w.appendChild(m);w.appendChild(document.createTextNode(" "+n+" "));w.appendChild(pl);return w;}
function placementSelect(inst){
  const n=inst.name, psel=document.createElement("select");psel.style.fontSize="11px";
  const uo=document.createElement("option");uo.value="";uo.textContent="Unplaced";psel.appendChild(uo);
  // SIMPLE: each faction pursuit is its own Ward — efficient pursuits can be built onto it (riders only)
  if(SIMPLE&&S.placed.some(p=>p.fac)){const fo=document.createElement("option");fo.value="faction";
    const c=canPlace(n,"faction");fo.textContent=FAC_TERM+(c.ok||inst.sid==="faction"?"":" (not efficient with a "+FAC_TERM.toLowerCase()+" piece)");psel.appendChild(fo);}
  S.settlements.forEach(s=>{const c=canPlace(n,s.id);const o=document.createElement("option");
    o.value=s.id;const wu=wardUse(s.id);
    o.textContent=(s.capital?"★ ":"")+s.tier+" ("+wu.used+"/"+wu.cap+")";
    psel.appendChild(o);});
  psel.value=inst.sid==null?"":String(inst.sid);
  psel.onchange=()=>moveInstance(inst.id, psel.value===""?null:psel.value==="faction"?"faction":+psel.value);
  return psel;
}
// flat, unconditional, non-seasonal atoms only (the same rule as the headline totals)
function contribAcc(r,masteryEarned,acc){acc=acc||{};
  const addA=(atoms,act)=>{if(!act)return;atoms.forEach(a=>{if(a.flat&&!a.season&&["gold","craft","faith","doubt","influence","upkeep","dues"].includes(a.cat))acc[a.cat]=(acc[a.cat]||0)+a.val;});};
  addA(r.innate,true); if(r.mastery_raw)addA(r.mastery,masteryEarned);return acc;}
function contribChips(r,masteryEarned){return accChips(contribAcc(r,masteryEarned));}
function accChips(acc){
  const wrap=document.createElement("div");wrap.className="atoms";
  ["gold","upkeep","dues","craft","influence","faith","doubt"].forEach(catk=>{
    if(!acc[catk])return;const ph=PHASE[catk],col=cvar(PHASE_COLOR[ph]);
    const s=document.createElement("span");s.className="atom";s.style.borderColor=col;s.style.color=col;
    s.textContent=(catk==="dues"?UPKEEP():catk==="upkeep"?SUPPLY():cap(catk))+" "+(acc[catk]>0?"+":"")+acc[catk];wrap.appendChild(s);});
  return wrap;
}
function pursuitDetail(r,hideCombat,me,inst,have,craft,tc){
  const wrap=document.createElement("div");
  const bi=document.createElement("div");bi.className="block";bi.innerHTML='<div class="lbl">'+(SIMPLE?"EFFECT":"INNATE")+'</div>';
  bi.appendChild(effectView(r.innate_raw,r.innate,hideCombat));
  wrap.appendChild(bi);
  if(SIMPLE&&inst){const rh=simpleReqHTML(inst,simpleReq(inst,r,have,craft,tc));if(rh){const b=document.createElement("div");b.className="block";b.innerHTML=rh;wrap.appendChild(b);}}
  const bm=document.createElement("div");bm.className="block mastery"+(r.mastery_raw?(me.earned?" on":" off"):"");
  const badge=r.mastery_raw?('<span class="badge '+(me.earned?"earn":"noearn")+'">'+(me.earned?"earned ✓":"not earned ✗")+'</span>'):'<span class="badge nomast">none</span>';
  bm.innerHTML='<div class="lbl">MASTERY<span class="sp"></span>'+badge+'</div>';
  if(r.mastery_raw){
    const ab=atomsBlock(r.mastery,hideCombat);if(!me.earned)ab.style.opacity=".5";bm.appendChild(ab);
    if(r.mreq_raw){const rq=document.createElement("div");rq.className="req";rq.innerHTML="req: "+kwify(r.mreq_raw,r.name);bm.appendChild(rq);}
    {const ih=masteryInfraHTML(r);if(ih){const d=document.createElement("div");d.innerHTML=ih;bm.appendChild(d);}}
    if(!me.earned){const mm=document.createElement("div");mm.className="miss";mm.textContent="missing: "+missTxt(me.missing);bm.appendChild(mm);}
  }
  if(!(SIMPLE&&!r.mastery_raw))wrap.appendChild(bm);
  const bl=nextLinksHTML(r);if(bl){const b=document.createElement("div");b.className="block";b.innerHTML=bl;wrap.appendChild(b);}
  return wrap;
}
// "builds into" / "Mastery for" chips: ✓ built, 🔒 unlock not met (flags only)
let NX_OPEN=true;try{NX_OPEN=localStorage.getItem("renown_nx_open")!=="0";}catch(e){}
document.addEventListener("click",e=>{const sm=e.target.closest("details.nxd > summary");if(!sm)return;NX_OPEN=!sm.parentElement.open;
  try{localStorage.setItem("renown_nx_open",NX_OPEN?"1":"0");}catch(_){}
  document.querySelectorAll("details.nxd").forEach(d=>{if(d!==sm.parentElement)d.open=NX_OPEN;});});
function quickChip(n){const have=(PC[n]||0)>0,us=unlockStatus(n);
  if(have)return '<span class="qchip have" title="on your board">\u2713 '+esc(n)+'</span>';
  return '<button class="qchip'+(us.ok?'':' lock')+'" data-addp="'+esc(n)+'" title="add '+esc(n)+' to your board'+
    (us.ok?'':'\nUnlock not met: '+esc((R[n]||{}).unlock_raw||""))+'">+ '+esc(n)+'</button>';}
function buildsIntoRow(r){const bi=r.builds_into||[];if(!bi.length)return "";
  return '<div class="qrow"><span class="lbl">BUILDS INTO</span>'+bi.map(quickChip).join("")+'</div>';}
function nextLinksHTML(r){const chip=n=>{const have=(PC[n]||0)>0,us=unlockStatus(n),i=GK_BY[esc(n)];
    return '<span class="nx'+(have?' have':'')+'"'+(us.ok?'':' title="Unlock not met: '+esc((R[n]||{}).unlock_raw||"")+'"')+'>'+(have?'✓ ':(us.ok?'':'🔒 '))+
      (i!=null?'<span class="gk" data-gk="'+i+'">'+esc(n)+'</span>':esc(n))+(have?'':' <button class="nxadd" data-addp="'+esc(n)+'" title="add '+esc(n)+' to your board">+</button>')+'</span>';};
  const bi=r.builds_into||[],mf=(r.mastery_for||[]).filter(x=>!bi.includes(x));
  if(!bi.length&&!mf.length)return "";
  return '<div class="lbl">BUILDS INTO</div>'+(bi.length?'<div class="nxrow">'+bi.map(chip).join("")+'</div>':'<div class="note">—</div>')+
    (mf.length?'<div class="lbl" style="margin-top:4px">MASTERY NEEDED BY</div><div class="nxrow">'+mf.map(chip).join("")+'</div>':'');}
// dense row-per-pursuit table for one settlement group
function pursuitTable(occ,earned,craft,tc,hideCombat,have){
  occ.sort((a,b)=>holdCmp(a.name,b.name));
  const tbl=document.createElement("table");tbl.className="dtable ptable";
  tbl.innerHTML='<thead><tr><th>Holding</th><th>Needs</th><th>Contribution</th><th>'+(SIMPLE?"Req":"Mastery")+'</th><th>Ward</th><th>Place</th><th></th></tr></thead>';
  const tb=document.createElement("tbody");
  occ.forEach(inst=>{
    const n=inst.name,r=R[n],me=instStatus(inst,r,have,craft,tc),open=S.expanded.includes(inst.id);
    const tr=document.createElement("tr");
    const c1=document.createElement("td");c1.style.cursor="pointer";
    c1.innerHTML='<span class="pcaret">'+(open?"▾":"▸")+'</span> '+esc(n)+(r.monument?' <span class="badge mon">M</span>':'')+(NATURAL.has(n)?' <span class="badge nat" title="Natural">N</span>':'');
    c1.onclick=()=>{const i=S.expanded.indexOf(inst.id);if(i<0)S.expanded.push(inst.id);else S.expanded.splice(i,1);save();render();};
    const c2=document.createElement("td");c2.className="note";c2.textContent=holdNeed(n)||"\u2014";
    const c3=document.createElement("td");c3.appendChild(contribChips(r,me.earned));
    const c4=document.createElement("td");
    if(SIMPLE){const sr=simpleReq(inst,r,have,craft,tc);c4.innerHTML='<span class="badge '+(sr.ok?"earn":"noearn")+'">'+(sr.ok?"✓":"✗")+'</span>';if(!sr.ok)c4.title=sr.missing.join("\n");}
    else c4.innerHTML=r.mastery_raw?('<span class="badge '+(me.earned?"earn":"noearn")+'">'+(me.earned?"✓":"✗")+'</span>'):'<span class="note">—</span>';
    if(!SIMPLE&&!me.earned&&me.missing.length)c4.title="missing: "+missTxt(me.missing);
    const c5=document.createElement("td");c5.innerHTML=(inst.sid!=null&&isFreeRider(inst))?'<span class="badge earn" title="'+CHAINL+' rider">⚡</span>':'<span class="note">·</span>';
    const c6=document.createElement("td");if(dukeCtl()||inst.sid==null)c6.appendChild(placementSelect(inst));else c6.textContent=settLbl(inst.sid);
    const c7=document.createElement("td");const rm=document.createElement("button");rm.className="rm";rm.textContent="✕";rm.onclick=()=>removeInstance(inst.id);c7.appendChild(rm);
    [c1,c2,c3,c4,c5,c6,c7].forEach(td=>tr.appendChild(td));tb.appendChild(tr);
    if(open){const dr=document.createElement("tr");const dc=document.createElement("td");dc.colSpan=7;
      dc.appendChild(pursuitDetail(r,hideCombat,me,inst,have,craft,tc));dr.appendChild(dc);tb.appendChild(dr);}
  });
  tbl.appendChild(tb);return tbl;
}

// the Holding on top of a Ward's stack starts open (S.folded lists the ones closed by hand); the others start closed (S.expanded)
function foldKey(i){return i.id+"|"+i.name;}
function holdOpen(inst,top){return top?!(S.folded||[]).includes(foldKey(inst)):S.expanded.includes(inst.id);}
function holdToggle(inst,top){const o=holdOpen(inst,top),k=foldKey(inst);
  if(top){S.folded=(S.folded||[]).filter(x=>x!==k);if(o)S.folded.push(k);}
  if(o)S.expanded=S.expanded.filter(x=>x!==inst.id);else if(!top)S.expanded.push(inst.id);}
function pursuitCard(inst,earned,craft,tc,hideCombat,have,top){
  const n=inst.name, r=R[n], me=instStatus(inst,r,have,craft,tc);
  const open=holdOpen(inst,top);
  const card=document.createElement("div");card.className="card";
  card.style.borderLeftColor=cvar(PHASE_COLOR[PHASE[(r.innate[0]||{}).cat]||"other"]);
  const h=document.createElement("h3");h.style.cursor="pointer";h.dataset.nav="1";
  if(!inst.fac){const grip=document.createElement("span");grip.className="grip";grip.textContent="⋮⋮";
    grip.onclick=e=>e.stopPropagation();h.appendChild(grip);armDrag(grip,inst,0);armDrag(h,inst,6);}
  const car=document.createElement("span");car.className="pcaret";car.textContent=open?"▾":"▸";h.appendChild(car);
  const nm=document.createElement("span");nm.className="nm";nm.textContent=n;h.appendChild(nm);
  if(r.monument){const b=document.createElement("span");b.className="badge mon";b.textContent="Monument";h.appendChild(b);}
  if(NATURAL.has(n)){const b=document.createElement("span");b.className="badge nat";b.textContent="Natural";b.title=GLOSS["Natural"]||"";h.appendChild(b);}
  const mFlag=r.mastery_raw?flagState("m:"+inst.id,!me.earned,(me.missing||[]).join("|")):"off";
  if(r.mastery_raw&&mFlag!=="ignored"){const b=document.createElement("span");b.className="badge "+(me.earned?"earn":"noearn");b.textContent=me.earned?"✓":"✗";h.appendChild(b);}
  if(!inst.fac){const us=unlockStatus(n),uf=flagState("u:"+inst.id,!us.ok,us.missing.join("|"));
    if((!us.ok&&uf==="on")||(us.ok&&us.manual)){const b=document.createElement("span");b.className="badge "+(us.ok?"":"noearn");
    b.textContent=us.ok?"unlock ?":"unlock ✗";b.title="Unlock: "+r.unlock_raw+"\n"+us.toks.map(x=>(x.ok===false?"✗ ":x.ok?"✓ ":"? ")+x.t+" — "+x.why).join("\n");h.appendChild(b);
    if(!us.ok)h.appendChild(ignBtn("u:"+inst.id,us.missing.join("|")));}}
  inst._mFlag=mFlag;
  if(!inst.fac&&rawRes(n)){const _p=D.players.find(pp=>pp.board===S),rs=(rawClaims(_p)[inst.id])||{ok:true},rf=flagState("r:"+inst.id,!rs.ok,"reach");
    if(rs.ok&&rs.terr)h.title=(h.title?h.title+"\n":"")+"Claims "+rs.terr;
    if(!rs.ok&&rf==="on"){const b=document.createElement("span");b.className="badge noearn";b.textContent="reach ✗";b.title=n+": "+(rs.why||"none in Reach")+(nodesMode()?" (resource nodes)":" (terrain)")+" — this Settlement's Reach";h.appendChild(b);h.appendChild(ignBtn("r:"+inst.id,"reach"));}}
  let sFlag="off";
  if(SIMPLE&&!inst.fac){const sr=simpleReq(inst,r,have,craft,tc),sf=flagState("s:"+inst.id,!sr.ok,sr.missing.join("|"));
    sFlag=sf;if(!sr.ok&&sf==="on"){const b=document.createElement("span");b.className="badge noearn";b.textContent="req ✗";b.title=sr.missing.join("\n");h.appendChild(b);h.appendChild(ignBtn("s:"+inst.id,sr.missing.join("|")));}}
  if(inst.sid!=null && !inst.fac && isFreeRider(inst)){const b=document.createElement("span");b.className="badge earn";b.textContent="⚡";b.title=CHAINL+" rider";h.appendChild(b);}
  if(inst.fac){const b=document.createElement("span");b.className="badge earn";b.textContent=FAC_TERM;h.appendChild(b);}
  if(!inst.fac){const rm=document.createElement("button");rm.className="rm";rm.textContent="✕";rm.onclick=(e)=>{e.stopPropagation();removeInstance(inst.id);};
    h.appendChild(rm);}
  h.onclick=()=>{if(h._suppressClick)return;holdToggle(inst,top);save();render();};
  card.appendChild(h);

  // secondary row: Monument / Natural · location · build / repair timers (and, when open, the timer / damage buttons)
  const sec=document.createElement("div");sec.className="sub psec";
  const dk=dukeCtl();
  if(dk&&holdTag(inst.name)){const ty=document.createElement("span");ty.className="note";ty.textContent=holdTag(inst.name);sec.appendChild(ty);}
  if(!inst.fac&&(dk||inst.sid==null))sec.appendChild(placementSelect(inst));   // an Unplaced Holding keeps its mover
  if(inst.bt>0)sec.appendChild(timerCtl("build",inst.bt,d=>{inst.bt=Math.max(0,inst.bt+d);save();render();}));
  if(inst.dmg>0)sec.appendChild(timerCtl("repair",inst.dmg,d=>{inst.dmg=Math.max(0,inst.dmg+d);save();render();}));
  if(inst.dmg>0&&inst.dmgBy){const ds=document.createElement("span");ds.className="neg";ds.textContent=dmgSrc(inst.dmgBy);sec.appendChild(ds);}
  if(open&&dk){const bb=document.createElement("button");bb.textContent="build timer";
      bb.onclick=e=>{e.stopPropagation();const t=pursuitBuildTime(n);if(t>0){inst.bt=t;save();render();flash(n+" Build Timer "+t+buildNote(pursuitBaseTime(n)));}else flash(n+": Build Timer 0 — builds immediately"+buildNote(pursuitBaseTime(n)));};
    const db=document.createElement("button");db.textContent=inst.dmg>0?"repaired":"damage";
      db.onclick=e=>{e.stopPropagation();inst.dmg=inst.dmg>0?0:REPAIR_T;delete inst.dmgBy;save();render();};
    if(!(inst.bt>0))sec.appendChild(bb);sec.appendChild(db);}
  if(!pActive(inst))card.classList.add("inactive");
  const biRow=()=>{const h=buildsIntoRow(r);if(!h)return null;const d=document.createElement("div");d.innerHTML=h;return d.firstChild;};

  if(!open){   // cursory view: builds into, then effect, then type / location / timers
    {const q=biRow();if(q)card.appendChild(q);}
    const sum=contribChips(r,me.earned);sum.style.marginTop="5px";
    if(sum.children.length)card.appendChild(sum);
    if(sec.children.length)card.appendChild(sec);
    return card;
  }

  // expanded view: EFFECT first
  const bi=document.createElement("div");bi.className="block";bi.innerHTML='<div class="lbl">'+(SIMPLE?"EFFECT":"INNATE")+'</div>';
  bi.appendChild(effectView(r.innate_raw,r.innate,hideCombat));
  card.appendChild(bi);
  // MASTERY
  const bm=document.createElement("div");bm.className="block mastery"+(r.mastery_raw?(me.earned?" on":" off"):"");
  const badge=r.mastery_raw?('<span class="badge '+(me.earned?"earn":"noearn")+'">'+(me.earned?"earned ✓":"not earned ✗")+'</span>'):'<span class="badge nomast">none</span>';
  bm.innerHTML='<div class="lbl">MASTERY<span class="sp"></span>'+badge+'</div>';
  if(r.mastery_raw){
    const ab=atomsBlock(r.mastery,hideCombat);if(!me.earned)ab.style.opacity=".5";bm.appendChild(ab);
    if(r.mreq_raw){const rq=document.createElement("div");rq.className="req";rq.innerHTML="req: "+kwify(r.mreq_raw,r.name);bm.appendChild(rq);}
    {const ih=masteryInfraHTML(r);if(ih){const d=document.createElement("div");d.innerHTML=ih;bm.appendChild(d);}}
    if(!me.earned&&inst._mFlag!=="ignored"){const mm=document.createElement("div");mm.className="miss";mm.textContent="missing: "+missTxt(me.missing)+" ";
      mm.appendChild(ignBtn("m:"+inst.id,(me.missing||[]).join("|")));bm.appendChild(mm);}
  }
  if(r.mastery_raw&&me.earned&&!hideCombat&&(r.combo_parts||[]).length){
    // Mastery met: one summed row (colour shows the origin), the separate blocks folded underneath
    const cb=document.createElement("div");cb.className="block combo";
    cb.innerHTML='<div class="lbl">INNATE + MASTERY<span class="sp"></span><span class="badge earn">earned ✓</span></div>'+
      '<div class="atoms">'+r.combo_parts.map(([t,o])=>'<span class="atom cmb o-'+o+'" title="'+({i:"Innate",m:"Mastery",im:"Innate + Mastery, summed"}[o]||"")+'">'+(o==="im"?'<b class="cmbS">Σ</b> ':o==="m"?'<b class="cmbM">M</b> ':'')+kwify(t)+'</span>').join("")+'</div>'+
      '<div class="note cmbL"><span class="o-i-k">innate</span> · <span class="o-m-k">M mastery</span> · <span class="o-im-k">Σ both, summed</span></div>';
    card.appendChild(cb);
    const det=document.createElement("details");det.className="block sep";det.innerHTML='<summary class="note">innate / mastery separately</summary>';
    det.appendChild(bi);det.appendChild(bm);card.appendChild(det);
  } else if(!(SIMPLE&&!r.mastery_raw)) card.appendChild(bm);
  // BUILDS INTO (add chips) + MASTERY NEEDED BY
  {const q=biRow();if(q){const b=document.createElement("div");b.className="block";b.appendChild(q);
    const mf=(r.mastery_for||[]).filter(x=>!(r.builds_into||[]).includes(x));
    if(mf.length){const d=document.createElement("div");d.className="qrow";d.innerHTML='<span class="lbl">MASTERY NEEDED BY</span>'+mf.map(quickChip).join("");b.appendChild(d);}
    card.appendChild(b);}}
  // REQUIRES (mastery chain with add chips, infrastructure): only while it's a flag
  if(SIMPLE&&sFlag==="on"){const rh=simpleReqHTML(inst,simpleReq(inst,r,have,craft,tc));if(rh){const b=document.createElement("div");b.className="block";b.innerHTML=rh;card.appendChild(b);}}
  if(sec.children.length)card.appendChild(sec);
  return card;
}

function renderInfraSection(kind,src,have,hideCombat){
  const box=document.getElementById("board-"+kind);box.innerHTML="";
  const keys=Object.keys(have);
  if(kind==="infra"&&keys.length)box.appendChild(infraSummaryEl(keys));
  const mk=n=>{
    const open=(S.eqOpen||[]).includes(n);
    const r=src[n];const card=document.createElement("div");card.className="card";
    card.style.borderLeftColor=cvar(PHASE_COLOR[PHASE[(r.atoms[0]||{}).cat]||"other"]);
    const h=document.createElement("h3");h.style.cursor="pointer";
    const car=document.createElement("span");car.className="pcaret";car.textContent=open?"▾":"▸";h.appendChild(car);
    const nm=document.createElement("span");nm.className="nm";nm.textContent=n;h.appendChild(nm);
    const tb=document.createElement("span");tb.className="badge tier";tb.textContent=r.tier;h.appendChild(tb);
    const rs=infraReqStatus(r),rf=flagState("i:"+kind+":"+n,!rs.ok,rs.missing.join("|"));
    if(rf==="on"){const qb=document.createElement("span");qb.className="badge noearn";qb.textContent="req ✗";qb.title=r.requirement;h.appendChild(qb);}
    if(!rs.ok&&rf==="on")card.classList.add("illegal");
    itm();const isFac=S.facInfra.includes(n);
    if(isFac){const fb=document.createElement("span");fb.className="badge earn";fb.textContent=FAC_TERM;h.appendChild(fb);}
    if(r.upkeep&&!isFac){const ub=document.createElement("span");ub.className="badge";ub.style.borderColor="var(--upkeep)";ub.style.color="var(--upkeep)";ub.textContent=UPKEEP()+" "+r.upkeep*(WON[n]?1:infraMult(S));h.appendChild(ub);}
    if(S.itimer[n]>0)h.appendChild(timerCtl("build",S.itimer[n],d=>{S.itimer[n]=Math.max(0,S.itimer[n]+d);if(!S.itimer[n])delete S.itimer[n];save();render();}));
    if(S.idmg[n]>0)h.appendChild(timerCtl("repair",S.idmg[n],d=>{S.idmg[n]=Math.max(0,S.idmg[n]+d);if(!S.idmg[n])delete S.idmg[n];save();render();}));
    if(S.idmg[n]>0&&dmgSrcOf(S,n)){const ds=document.createElement("span");ds.className="neg";ds.textContent=dmgSrcOf(S,n);h.appendChild(ds);}
    if(!isFac){const rm=document.createElement("button");rm.className="rm";rm.textContent="✕";
      rm.onclick=(e)=>{e.stopPropagation();delete have[n];delete S.itimer[n];delete S.idmg[n];save();render();renderList();};h.appendChild(rm);}
    h.onclick=()=>{S.eqOpen=S.eqOpen||[];const i=S.eqOpen.indexOf(n);if(i<0)S.eqOpen.push(n);else S.eqOpen.splice(i,1);save();render();};
    card.appendChild(h);
    if(!rs.ok&&rf==="on"){const mm=document.createElement("div");mm.className="miss";mm.textContent="missing: "+rs.missing.join(", ")+" ";
      mm.appendChild(ignBtn("i:"+kind+":"+n,rs.missing.join("|")));card.appendChild(mm);}
    if(!open){const sum=accChips(contribAcc({innate:r.atoms},false));sum.style.marginTop="5px";if(sum.children.length)card.appendChild(sum);}   // as a Holding's cursory view
    if(open){
      const sub=document.createElement("div");sub.className="sub";
      sub.textContent=UPKEEP()+" "+(isFac?0:r.upkeep+(r.upkeep?infraPer(n):""));card.appendChild(sub);
      if(dukeCtl()){const tl=document.createElement("div");tl.className="sub";
        const bb=document.createElement("button");bb.textContent="build timer";bb.onclick=e=>{e.stopPropagation();const t=infraBuildTime(n);if(t>0){S.itimer[n]=t;save();render();flash(n+" Build Timer "+t+buildNote(infraBaseTime(n)));}else flash(n+": Build Timer 0 — builds immediately"+buildNote(infraBaseTime(n)));};
        const db=document.createElement("button");db.textContent=S.idmg[n]>0?"repaired":"damage";db.onclick=e=>{e.stopPropagation();if(S.idmg[n]>0)delete S.idmg[n];else{S.idmg[n]=REPAIR_T;}if(S.idmgBy)delete S.idmgBy[n];save();render();};
        if(!(S.itimer[n]>0))tl.appendChild(bb);tl.appendChild(db);card.appendChild(tl);}
      if(rf==="on"){const rq=document.createElement("div");rq.className="block";rq.innerHTML='<div class="lbl">REQUIREMENTS</div>'+infraReqLinesHTML(r);card.appendChild(rq);}
      const bi=document.createElement("div");bi.className="block";bi.innerHTML='<div class="lbl">EFFECT</div>';
      bi.appendChild(effectView(r.effect_raw,r.atoms,hideCombat));
      card.appendChild(bi);
    }
    return card;};
  // stacks by requirement path (Dirt Roads → Stone Roads, Muster Field → Garrison → March-Tower …): the most advanced piece
  // on top, the ones it was built on folded under it (click the fold to open the stack)
  infraStacks(keys,src).forEach(st=>{if(st.length===1){box.appendChild(mk(st[0]));return;}
    const top=st[st.length-1],open=(S.istackOpen||[]).includes(top),w=document.createElement("div");w.className="istack"+(open?" open":"");
    const lb=document.createElement("div");lb.className="istack-lbl";lb.innerHTML='<span>'+st.map(esc).join(" → ")+'</span><span>⚡ '+(st.length-1)+' stacked '+(open?'▾':'▸')+'</span>';
    lb.onclick=()=>{S.istackOpen=S.istackOpen||[];const i=S.istackOpen.indexOf(top);if(i<0)S.istackOpen.push(top);else S.istackOpen.splice(i,1);save();render();};
    w.appendChild(lb);w.appendChild(mk(top));
    st.slice(0,-1).reverse().forEach(n=>{if(open){const c=mk(n);c.classList.add("under");w.appendChild(c);}
      else{const u=document.createElement("div");u.className="istack-under";u.textContent=n;u.title=(src[n]||{}).effect_raw||"";w.appendChild(u);}});
    box.appendChild(w);});
  toggleEmpty(kind,keys.length);
}
// requirement paths among the pieces you hold: each stack runs root → … → the piece nothing you hold requires (branches split off)
function infraStacks(keys,src){const has=new Set(keys),parent={},kids={};
  keys.forEach(n=>{const r=String((src[n]||{}).requirement||"").trim(),p=keys.find(k=>k!==n&&r&&new RegExp("(^|[^\\w])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^\\w]|$)").test(r));
    if(p){parent[n]=p;(kids[p]=kids[p]||[]).push(n);}});
  const out=[],used=new Set();
  keys.filter(n=>!parent[n]).forEach(root=>{const walk=(n,path)=>{const ch=(kids[n]||[]).filter(x=>has.has(x));if(!ch.length){out.push(path);path.forEach(x=>used.add(x));return;}
      walk(ch[0],path.concat(ch[0]));ch.slice(1).forEach(c=>walk(c,[c]));};walk(root,[root]);});
  keys.filter(n=>!used.has(n)).forEach(n=>out.push([n]));
  return out;}
// what the Infrastructure you hold is doing: active pieces with their effect, then the summed chips; building / damaged listed apart
function infraSummaryEl(keys){const d=document.createElement("details");d.className="tot isum";d.open=!!S.isumOpen;
  d.ontoggle=()=>{if(!!S.isumOpen!==d.open){S.isumOpen=d.open;save();}};
  const on=keys.filter(n=>infraOn(n)),off=keys.filter(n=>!infraOn(n));
  const st=n=>S.itimer[n]>0?"building · "+S.itimer[n]:S.idmg[n]>0?"damaged":"inactive";
  d.innerHTML='<summary><b>Infrastructure effects</b> <span class="note">'+on.length+' active'+(off.length?' · '+off.length+' not':'')+'</span></summary>'+
    '<table class="dtable isumt"><tbody>'+on.map(n=>'<tr><td><b>'+esc(n)+'</b></td><td>'+kwify((INFRA[n]||{}).effect_raw||"")+'</td></tr>').join("")+
    off.map(n=>'<tr class="dim"><td>'+esc(n)+' <span class="note">('+st(n)+')</span></td><td class="note">'+esc((INFRA[n]||{}).effect_raw||"")+'</td></tr>').join("")+'</tbody></table>';
  const tot=accChips(contribAcc({innate:[].concat(...on.map(n=>(INFRA[n]||{}).atoms||[]))},false));
  if(tot.children.length){const l=document.createElement("div");l.className="note";l.style.marginTop="4px";l.textContent="Totals:";d.appendChild(l);d.appendChild(tot);}
  return d;}

// ---- army: aggregate unlocks/modifiers from pool (innate always, mastery if mastered) ----
function armyUnlocks(earned){
  const active=[];               // {tok, node, via}
  Object.keys(PC).forEach(n=>{
    const src=ARMYSRC[n]; if(!src)return;
    src.innate.forEach(t=>active.push({tok:t,node:n,via:"innate"}));
    if(earned[n]) src.mastery.forEach(t=>active.push({tok:t,node:n,via:"mastery"}));
  });
  const tset=new Set(active.map(a=>a.tok));
  const wTiers=new Set(["Crude"]), armors=new Set(["Cloth"]);
  let shields=false, cavalry=false;const weaponsUnl=new Set(),anyTier=new Set(),rangedUnl=new Set();
  const shieldTiers=new Set();let shieldByTier=SIMPLE;     // SIMPLE: shield tier from "X armor & shield" (plus Joinery for Shields)
  const retinues=new Set(["Levy"]); const mods=[],impSeen=new Set();
  active.forEach(a=>{
    const t=a.tok;
    // "Import <X> Supply +Y": one tag per Holding and Y, not one per unlock token behind it (an Army pays one import Supply)
    if(t.startsWith("import:")){const y=+t.slice(7,t.indexOf(":",7))||0,k=a.node+"|"+y;if(!impSeen.has(k)){impSeen.add(k);mods.push(Object.assign({},a,{tok:"Import "+SUPPLY()+" +"+y.toLocaleString()}));}}
    else if(t.startsWith("tier:")){
      const x=t.slice(5);
      if(TIER_RANK.hasOwnProperty(x)) wTiers.add(x);
      else if(ARMOR_TAG[x]) armors.add(ARMOR_TAG[x]);
      else if(x==="Shields") shields=true;
    } else if(t.startsWith("armor:")){const x=t.slice(6);Object.keys(EQ.armors).forEach(k=>{if(EQ.armors[k]&&EQ.armors[k].tier===x)armors.add(k);});}
    else if(t.startsWith("shield:")){shieldByTier=true;shieldTiers.add(t.slice(7));}
    else if(t.startsWith("ranged:")) rangedUnl.add(t.slice(7));   // a Holding names this Ranged Weapon ("Unlocks Hunting Bow")
    else if(t==="cavalry") cavalry=true;
    else if(t.startsWith("weapon:")){weaponsUnl.add(t.slice(7));cavalry=true;}
    else if(t.startsWith("anytier:")){const [x,y]=t.slice(8).split("@");if(!y||(PC[y]||0)>0)anyTier.add(x);}   // "Unlocks X" ignores X's tier; "Unlocks X with Y" only while Y is built
    else if(t.startsWith("retinue:")) retinues.add(t.slice(8));
    else mods.push(a);           // keyword / modifier
  });
  // armor also implied by weapon tiers? no — armor unlocked only by explicit armor tags.
  Object.keys(EQ.reqAlias||{}).forEach(al=>{if((PC[EQ.reqAlias[al]]||0)>0)tset.add(al);});   // legacy alias in "requires" (e.g. ABF)
  Object.keys(PC).forEach(n=>{if(PC[n]>0)tset.add(n);});                                      // or the Holding's own name
  const RCp=DATA.rulesConst||{};if(RCp.PROOF&&mods.some(m=>m.tok===RCp.ARTICULATED))for(let i=mods.length-1;i>=0;i--)if(mods[i].tok===RCp.GUSSETED)mods.splice(i,1);   // Proof X: the lowest X applies
  return {set:tset,wTiers,armors,shields,shieldTiers,shieldByTier,ranged:rangedUnl.size>0,rangedUnl,cavalry,weaponsUnl,anyTier,retinues,mods,active};
}
function unlockedShieldTiers(u){ // Shields (Joinery) + tier: SIMPLE = "X armor & shield" Holdings; legacy = weapon-tier progression
  return u.shields ? (u.shieldByTier?u.shieldTiers:u.wTiers) : new Set();
}

function tierOK(tier,tiers){ return tier==null || tiers.has(tier); }
// an effect that isn't a keyword of its own shows what it does (renown_data.TOKEN_TEXT; empty in the full game)
function tokText(t){return ((DATA.rulesConst||{}).TOKEN_TEXT||{})[t]||t;}
function gloss(k){ const g=GLOSS[k]||GLOSS[String(k).replace(/ \+\d+$/,"")];return g?(k+": "+g):k; }   // "Parry +1" reads Parry's entry (it defines +X)

// ---- inspector ----
const TAG2SRC={};
Object.keys(ARMYSRC).forEach(n=>{
  (ARMYSRC[n].innate||[]).forEach(t=>{(TAG2SRC[t]=TAG2SRC[t]||[]).push({node:n,via:"innate"});});
  (ARMYSRC[n].mastery||[]).forEach(t=>{(TAG2SRC[t]=TAG2SRC[t]||[]).push({node:n,via:"mastery"});});
});
const SYN={"Strain":"Strained"};
function glossLookup(tok){
  if(GLOSS[tok]) return {term:tok,def:GLOSS[tok]};
  let base=tok.replace(/\s*[:+].*$/,"").replace(/\s+\d+$/,"").trim();
  base=SYN[base]||base;
  if(base && GLOSS[base]) return {term:base,def:GLOSS[base],mod:tok};
  if(base && GLOSS[base+" X"]) return {term:base+" X",def:GLOSS[base+" X"],mod:tok};   // "Hook 2" → "Hook X"
  let m=tok.match(/^(Immune|Negate)\s+(.+)$/i);
  if(m){let x=SYN[m[2]]||m[2]; if(!GLOSS[x]&&GLOSS[x+" X"])x+=" X"; if(GLOSS[x]) return {term:x,def:GLOSS[x],mod:tok,prefix:m[1]};}
  return {term:tok,def:null};
}
function openModal(html){
  document.getElementById("inspectCard").innerHTML=html;
  document.getElementById("inspect").style.display="flex";
}
function closeModal(){WP=null;document.getElementById("inspect").style.display="none";}
// keyword bundles (display only; items keep the separate tags): DATA.rulesConst.KEYWORD_BUNDLES, ranged_only = RANGED items
function dispTags(tags,ranged){const B=(DATA.rulesConst||{}).KEYWORD_BUNDLES||{};let t=[...(tags||[])];const lead=[];
  for(const nm in B){const b=B[nm];if(b.ranged_only&&!ranged)continue;if(b.parts.every(p=>t.includes(p))){lead.push(nm);t=t.filter(x=>!b.parts.includes(x));}}
  return lead.concat(t);}
function kwChipHTML(tok,cls){return '<span class="kw '+(cls||"")+'" data-tok="'+esc(tok)+'">'+esc(tok)+'</span>';}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function inspectKeyword(tok){
  const g=glossLookup(tok);
  let h='<h3>'+esc(tok)+'<button class="close" onclick="closeModal()">✕</button></h3>';
  if(g.mod && g.term!==tok) h+='<div class="note">base keyword: <b>'+esc(g.term)+'</b>'+(g.prefix?(" ("+g.prefix+")"):"")+'</div>';
  if(g.def) h+='<div class="def">'+kwify(g.def,g.term)+'</div>';
  // sources: engine-tag grants + any node whose innate/mastery text names the keyword
  const seen=new Set(), srcs=[];
  (TAG2SRC[tok]||[]).forEach(s=>{const k=s.node+"|"+s.via;if(!seen.has(k)){seen.add(k);srcs.push(s);}});
  const base=(g.term||tok);
  [tok,base].forEach(term=>{
    let re;try{re=new RegExp("\\b"+term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");}catch(e){return;}
    NAMES.forEach(n=>{["innate","mastery"].forEach(via=>{
      const txt=R[n][via+"_raw"]||"";if(re.test(txt)){const k=n+"|"+via;if(!seen.has(k)){seen.add(k);srcs.push({node:n,via});}}});});
  });
  if(srcs.length){
    h+='<div class="lbl2">DEFINED / GRANTED BY</div>';
    srcs.slice(0,6).forEach(s=>{const r=R[s.node];const txt=(s.via==="mastery"?r.mastery_raw:r.innate_raw)||"";
      h+='<div class="note"><b>'+esc(s.node)+'</b> ('+s.via+')'+(txt?': '+esc(txt):"")+'</div>';});
  }
  if(!g.def && !srcs.length) h+='<div class="def nodef">No glossary entry — see rulebook.</div>';
  openModal(h);
}
function inspectItem(kind,name){
  const src={weapon:EQ.weapons,ranged:EQ.ranged,armor:EQ.armors,shield:EQ.shields,retinue:EQ.retinues}[kind];
  const it=src&&src[name]; if(!it){openModal('<h3>'+esc(name)+'<button class="close" onclick="closeModal()">✕</button></h3>');return;}
  let h='<h3>'+esc(name);
  if(it.tier)h+=' <span class="badge tier">'+(it.tier_label||it.tier)+'</span>';
  h+='<button class="close" onclick="closeModal()">✕</button></h3>';
  openModal(h+itemBodyHtml(kind,it));
}
// stats, keywords and notes of one item (the inspector modal and the hover card in rules text)
function itemBodyHtml(kind,it){let h="";
  const S_=[];
  const push=(k,v)=>{if(v!==undefined&&v!==null&&v!=="")S_.push('<span class="stat"><span class="k">'+k+'</span><b>'+v+'</b></span>');};
  if(kind==="retinue"){push("TO-STRIKE",it.to_hit+"+");push("ENDURANCE",it.endurance);push("SHAKING",it.shaking+"+");push("SPEED",it.speed);push("MAX",it.max_size);if(eraArmyCost()==null)push("COST",it.cost);}
  if(kind==="weapon"||kind==="ranged"){push("AP",it.ap);push("INIT",(it.init>=0?"+":"")+it.init);}
  if(kind==="armor"){push("SAVE",it.save+"+");}
  if(kind==="shield"){push("SAVE +",it.save_bonus);push("INIT",(it.init>=0?"+":"")+it.init);}
  if(S_.length)h+='<div class="sgrid">'+S_.join("")+'</div>';
  if(it.tags&&it.tags.length){h+='<div class="lbl2">'+(it.profile2h?'1H PROFILE — ':'')+'KEYWORDS (tap for detail)</div><div class="atoms">'+dispTags(it.tags,kind==="ranged").map(t=>kwChipHTML(t)).join(" ")+'</div>';}
  if(kind==="weapon"&&it.profile2h){const q=it.profile2h;
    h+='<div class="lbl2">2H PROFILE — chosen each Skirmish with your Tactic (no Shield while 2H)</div><div class="sgrid"><span class="stat"><span class="k">AP</span><b>'+q.ap+'</b></span><span class="stat"><span class="k">INIT</span><b>'+((q.init>=0?"+":"")+q.init)+'</b></span></div>'+
      '<div class="atoms">'+dispTags(q.tags).map(t=>kwChipHTML(t)).join(" ")+'</div>';}
  if(it.requires)h+='<div class="note">Requires: '+it.requires.map(esc).join(", ")+'</div>';
  if(it.tactics_allowed)h+='<div class="note">Tactics: '+it.tactics_allowed.map(esc).join(", ")+'</div>';
  if(it.tactics_banned)h+='<div class="note">Can\'t use: '+it.tactics_banned.map(esc).join(", ")+'</div>';
  if(it.note)h+='<div class="note">'+esc(it.note)+'</div>';
  return h;}

function optionList(sel, items, tierset, u, chosen, extra){
  // items: {name:record}; build <option>s, marking locked
  sel.innerHTML="";
  Object.keys(items).forEach(name=>{
    const it=items[name]; const o=document.createElement("option"); o.value=name;
    let ok = tierOK(it.tier, tierset) || !!(u&&u.anyTier&&u.anyTier.has(name));
    if(extra) ok = ok && extra(name,it);
    o.textContent=(ok?"":"🔒 ")+name+(it.tier?(" ["+(it.tier_label||it.tier)+"]"):"");
    if(!ok) o.className="locked";
    sel.appendChild(o);
  });
  sel.value = chosen && items[chosen] ? chosen : sel.querySelector("option")?.value;
}

// Secondary: one slot for what is carried beside the Main weapon: a Ranged weapon, or (Guige Strap) a 2H weapon, or
// (Guige Strap + Florentine) a 1H pair to Dual Wield. Stored as obj.ranged / obj.weapon2h (one of them set). Options the
// unlocks don't allow are marked 🔒 (flags, not locks), as in the other slots.
function secondaryOptions(obj,u){const L=[],tierOk=(it,n)=>tierOK(it.tier,u.wTiers)||!!(u.anyTier&&u.anyTier.has(n)),
    guige=(u.mods||[]).some(m=>m.tok==="Guige Strap"),flor=guige&&(u.mods||[]).some(m=>m.tok==="Florentine"),
    host=!((EQ.weapons[obj.weapon]||{}).tags||[]).includes("2H")&&obj.shield&&obj.shield!=="None";   // Guige: beside a 1H weapon + Shield
  L.push({v:"None",t:"None",ok:true});
  Object.keys(EQ.ranged).forEach(n=>{const it=EQ.ranged[n];L.push({v:"r:"+n,t:n,g:"Ranged",it,ok:tierOk(it,n)&&u.rangedUnl.has(n)&&reqMet(it,u)&&!weaponForbids(obj.weapon,"ranged")});});
  const G2=[],PR=[];
  if(guige)Object.keys(EQ.weapons).forEach(n=>{const it=EQ.weapons[n],t=it.tags||[],two=t.includes("2H")&&!EQ.prof2hOf[n],pair=!two&&flor&&canDualWield(n);
    if(two||pair)(two?G2:PR).push({v:"w:"+n,t:n+(pair?" ×2":""),g:two?"2H Weapon (Guige Strap)":"Florentine pair (Guige Strap)",it,ok:host&&tierOk(it,n)&&reqMet(it,u)&&weaponUnlockMet(n,u)});});
  return L.concat(G2,PR);}
function secondaryValue(o){return o.weapon2h&&o.weapon2h!=="None"?"w:"+o.weapon2h:o.ranged&&o.ranged!=="None"?"r:"+o.ranged:"None";}
function setSecondary(o,v){o.ranged=v.startsWith("r:")?v.slice(2):"None";o.weapon2h=v.startsWith("w:")?v.slice(2):"None";}
function secondaryField(obj,u){const f=document.createElement("div");f.className="fld";f.innerHTML='<label>Secondary</label>';
  const sel=document.createElement("select"),L=secondaryOptions(obj,u),cur=secondaryValue(obj);let grp=null,host=sel;
  L.forEach(x=>{if(x.g&&x.g!==grp){grp=x.g;host=document.createElement("optgroup");host.label=grp;sel.appendChild(host);}
    const o=document.createElement("option");o.value=x.v;o.textContent=(x.ok?"":"🔒 ")+x.t+(x.it&&x.it.tier?" ["+(x.it.tier_label||x.it.tier)+"]":"");if(!x.ok)o.className="locked";host.appendChild(o);});
  const has=v=>L.some(x=>x.v===v),pick=[cur,"r:"+obj.ranged].find(has)||"None";   // a second set no longer offered falls back to the Ranged weapon
  sel.value=pick;if(pick!==cur)setSecondary(obj,pick);
  sel.onchange=()=>{setSecondary(obj,sel.value);shareKit(S,obj);save();render();};f.appendChild(sel);return f;}
// Shared loadout builder (Army cards and the Garrison card): Retinue · Weapon · Ranged · Armor · Shield selects bound to obj,
// locked options marked by the owner's unlocks u. opts.onRetinue runs after a Retinue change; opts.bastard folds a "2H…" profile entry into its weapon.
function loadoutFields(obj,u,opts){opts=opts||{};const lo=document.createElement("div");lo.className="loadout";
  const field=(labelTxt,key,items,tierset,extra,after)=>{const f=document.createElement("div");f.className="fld";f.innerHTML='<label>'+labelTxt+'</label>';
    const sel=document.createElement("select");optionList(sel,items,tierset,u,obj[key],extra);if(!obj[key]||!items[obj[key]])obj[key]=sel.value;
    sel.onchange=()=>{obj[key]=sel.value;if(after)after();if(key!=="retinue")shareKit(S,obj);save();render();};f.appendChild(sel);lo.appendChild(f);return sel;};
  const retItems={};Object.keys(EQ.retinues).forEach(k=>retItems[k]={tier:null});
  field("Retinue","retinue",retItems,new Set(Object.keys(EQ.retinues)),name=>u.retinues.has(name),opts.onRetinue);
  if(SG){if(SGP)sgFields((D.players||[]).find(q=>q.board===S)||null,obj,lo);return lo;}   // simple equipment: the Retinue is the only choice, plus the weapon and Tower Shield with packages; the kit comes from Holdings
  if(opts.bastard)fixBastard(obj);
  fixWeaponNotes(obj);
  field("Main","weapon",EQ.weapons,u.wTiers,(name,it)=>reqMet(it,u)&&weaponUnlockMet(name,u)&&lanceOnlyOK(name,u,opts.army),()=>fixWeaponNotes(obj));
  lo.appendChild(secondaryField(obj,u));
  if((u.mods||[]).some(m=>m.tok==="Advanced Ranger")){const ri={None:{tier:null}};   // Advanced Ranger (Archery Butts): a second Ranged Weapon
    Object.keys(EQ.ranged).forEach(n=>{if(!(EQ.ranged[n].tags||[]).includes("One-Shot"))ri[n]=EQ.ranged[n];});
    field("Second Ranged","ranged2",ri,new Set(EQ.tiers),name=>name==="None"||(u.rangedUnl.has(name)&&reqMet(EQ.ranged[name],u)));}
  else if(obj.ranged2&&obj.ranged2!=="None")obj.ranged2="None";
  if(!(u.mods||[]).some(m=>m.tok==="Guige Strap")&&obj.weapon2h)obj.weapon2h="None";
  field("Armor","armor",EQ.armors,new Set(EQ.tiers),name=>u.armors.has(name)||name==="Cloth");
  const shieldItems={};Object.keys(EQ.shields).forEach(k=>shieldItems[k==="null"?"None":k]=EQ.shields[k]);
  field("Shield","shield",shieldItems,unlockedShieldTiers(u),name=>name==="None"||(u.shields&&!(name==="Tower Shield"&&weaponForbids(obj.weapon,"tower"))));
  return lo;}
// Dual Wield (Florentine): two of the same 1H Melee Weapon — not a 2H weapon, not one whose note rules out Dual Wield
function canDualWield(name){const w=EQ.weapons[name];return !!w&&name!=="Farm Tools"&&!(w.tags||[]).includes("2H")&&!/Dual Wield|Florentine/i.test(w.note||"");}
// a weapon's note ruling out other gear: "no Tower Shield", "no … Ranged weapon" (Lance, Cavalry Spear)
function weaponForbids(name,what){const n=String((EQ.weapons[name]||{}).note||"");
  return what==="ranged"?/\bno\b[^.]*\bRanged\b/i.test(n):what==="tower"?/\bno\b[^.]*\bTower Shield\b/i.test(n):false;}
function fixWeaponNotes(obj){if(weaponForbids(obj.weapon,"ranged")&&obj.ranged&&obj.ranged!=="None")obj.ranged="None";
  if(weaponForbids(obj.weapon,"tower")&&obj.shield==="Tower Shield")obj.shield="None";}
const MUSTER_DEFAULT=25;   // Retinues a Muster asks for by default
function renderArmy(){
  recomputePC();const have=new Set(Object.keys(PC));
  const {earned}=computeEarned(have);
  const u=armyUnlocks(earned);u.mods=u.mods.concat(facCombat(S));   // faction army mechanics shown with the Holding ones


  // top unlocks panel — everything the army can pull, in one place
  const up=document.getElementById("armyUnlocks");
  const g=(h,body)=>'<div class="grp"><span class="h">'+h+'</span>'+body+'</div>';
  const wt=[...u.wTiers].sort((a,b)=>TIER_RANK[a]-TIER_RANK[b]).join(", ");
  const modChips=u.mods.length
    ? u.mods.map(m=>'<span class="kw mod" data-tok="'+m.tok.replace(/"/g,"&quot;")+'" title="'+gloss(m.tok).replace(/"/g,"&#39;")+'">'+tokText(m.tok)+' <span style="opacity:.6">('+m.node+(m.via==="mastery"?"·M":"")+')</span></span>').join(" ")
    : '<span class="note">none</span>';
  up.className="block unlocks";
  const unlOpen=!!(up.querySelector("details")||{}).open;
  up.innerHTML='<details'+(unlOpen?' open':'')+'><summary class="lbl" style="cursor:pointer">ARMY UNLOCKS &amp; MODIFIERS <span class="note" style="text-transform:none;letter-spacing:0">'
    + esc([wt,[...u.armors].join(", "),[...u.retinues].join(", ")].filter(Boolean).join(" · ")+(u.mods.length?" · "+u.mods.length+" mod"+(u.mods.length>1?"s":""):""))+'</span></summary>'
    + g("Weapon tiers", wt)
    + g("Ranged", u.rangedUnl.size?[...u.rangedUnl].join(", "):"no") + g("Cavalry", u.weaponsUnl&&u.weaponsUnl.size?[...u.weaponsUnl].join(", "):(u.cavalry?"yes":"no"))
    + g("Armor", [...u.armors].join(", "))
    + g("Shields", u.shields?("yes ("+[...unlockedShieldTiers(u)].sort((a,b)=>TIER_RANK[a]-TIER_RANK[b]).join(", ")+")"):"no")
    + g("Retinues", [...u.retinues].join(", "))
    + '<div class="grp"><span class="h">Modifiers</span></div><div class="kwrow">'+modChips+'</div></details>';

  // army cards
  const list=document.getElementById("armyList"); list.innerHTML="";
  S.armies.forEach(a=>list.appendChild(armyCard(a,u)));
  {const gc=garrisonCard(u);if(gc)list.appendChild(gc);}
  const tot=S.armies.reduce((s,a)=>s+armyUpkeep(a,S),0);
  document.getElementById("armyTotal").textContent=fmt(-tot);
  document.getElementById("c-army").textContent=S.armies.length?("· "+S.armies.length):"";
}

function armyCard(a,u){
  if(a.open===undefined)a.open=true;
  const routed=isRouted(a);
  const card=document.createElement("div");card.className="acard"+(routed?" routed":"");

  // header: caret, label, morale summary, upkeep, remove
  const top=document.createElement("div");top.className="top";
  const car=document.createElement("span");car.className="pcaret";car.style.cursor="pointer";car.textContent=a.open?"▾":"▸";
  car.onclick=()=>{a.open=!a.open;save();render();};top.appendChild(car);
  const lab=document.createElement("input");lab.className="lab";lab.placeholder="army label";lab.value=a.label||"";
  lab.oninput=()=>{a.label=lab.value;save();};top.appendChild(lab);
  const mor=document.createElement("span");mor.className="badge "+(routed?"noearn":"tier");
  {const ms=moraleStanding(a),mp=moralePO(a);mor.textContent="morale "+effMorale(a)+"+"+(a.fatigue||ms||mp?(" ("+moraleBase(a)+"+"+(a.fatigue?" +"+((BT.fatigueMorale??2)*a.fatigue):"")+(mp?" +"+mp.n+" "+mp.src:"")+(ms?" −"+ms.n+" "+ms.src:"")+")"):"");}top.appendChild(mor);
  {const pb=playerOfBoard(S);if(pb&&typeof mapLinkEl==="function")top.appendChild(mapLinkEl(pb,"army",a));}
  const upL=document.createElement("span");upL.className="note";upL.textContent=SUPPLY().toLowerCase();top.appendChild(upL);
  const up=document.createElement("b");up.textContent=fmt(-armyUpkeep(a));{const iy=armyImportSupply(a,S);up.title=a.retinue+" Army cost"+(iy?" (Import "+SUPPLY()+" +"+iy.toLocaleString()+" included)":"");}top.appendChild(up);
  const rm=document.createElement("button");rm.className="rm";rm.textContent="✕";
  rm.onclick=()=>{S.armies=S.armies.filter(x=>x!==a);save();render();};top.appendChild(rm);
  card.appendChild(top);

  {const p=playerOfBoard(S),ms=document.createElement("div");ms.className="bcrow";ms.style.margin="4px 0";
    const L=p?musterLimit(p,a):{lim:0,src:[],paused:[],onMap:false},m=a.muster;
    if(m&&m.n>0){ms.innerHTML='<span class="badge tier">Muster Timer '+(m.t||0)+'</span> <span class="note">'+(musterFull()?"to "+(EQ.army_max||25)+(L.lim?"":" · paused"):"+"+L.lim+"/turn · "+m.n+" to go")+''+(L.paused.length?' · besieged: '+esc(L.paused.join(", ")):'')+(L.onMap?'':' · not on the map: all Settlements count')+'</span> ';
      const x=document.createElement("button");x.className="emp-m";x.textContent="cancel";x.onclick=()=>{delete a.muster;save();render();};ms.appendChild(x);}
    else{const room=Math.max(0,(EQ.army_max||25)-(a.count||0));ms.classList.add("emp-m");
      ms.innerHTML='<span class="note">Muster</span> ';const inp=document.createElement("input");inp.type="number";inp.min="1";inp.max=String(room);inp.value=String(Math.min(room,MUSTER_DEFAULT));inp.style.width="56px";
      const go=document.createElement("button");go.textContent="start";
      const nt=document.createElement("span");nt.className="note";const upd=()=>{const n=Math.max(0,Math.min(room,+inp.value||0));nt.textContent=musterFull()?" Muster Timer 1":L.lim?" Muster Timer "+Math.ceil(n/L.lim)+" (limit "+L.lim+(L.src.length?": "+L.src.join(", "):"")+")":" no muster limit in reach";};
      inp.oninput=upd;upd();go.onclick=()=>{const n=Math.max(0,Math.min(room,+inp.value||0));if(!n)return;delete a.muster;whyAdd(a,"muster","Muster, set by hand");a.muster=musterFull()?{n:room,t:1}:{n,t:L.lim?Math.ceil(n/L.lim):0};save();render();};
      if(!musterFull())ms.appendChild(inp);ms.appendChild(go);ms.appendChild(nt);}
    card.appendChild(ms);
    if(p){const st=document.createElement("div");st.className="bcrow";st.style.margin="2px 0";st.style.flexWrap="wrap";
      const lab=document.createElement("span");lab.className="note emp-m";lab.textContent="Inside";st.appendChild(lab);
      const sel=document.createElement("select");sel.className="emp-m";sel.innerHTML='<option value="">— field —</option>'+(S.settlements||[]).map(x=>{const cur=String(a.sid)===String(x.id),ec=cur?{ok:true}:enterCheck(p,a,p,x);
        return '<option value="'+x.id+'"'+(cur?' selected':'')+(ec.ok?'':' disabled')+'>'+esc(x.name||x.tier)+(ec.ok?(ec.kick?' (ally pushed out)':''):' (occupied)')+'</option>';}).join('');
      sel.onchange=()=>{const M=mapState();if(sel.value){const k=armyHex(p,Object.assign({},a,{sid:null}));if(k&&M.cells[k]&&M.cells[k].type==="Army")delete M.cells[k];{const st=settById(p,sel.value),ec=st?enterCheck(p,a,p,st):null;if(ec&&ec.kick)kickOut(p,st,ec.kick);}a.sid=+sel.value;delete a.inAlly;}else{delete a.sid;delete a.inAlly;}save();render();};
      st.appendChild(sel);
      armyStatus(p,a,armyHex(p,a)).filter(x=>x.st!=="muster"&&x.st!=="routed").forEach(x=>{const bd=document.createElement("span");bd.className="badge "+(x.st==="endurance"?"tier":"noearn");bd.style.cursor="help";bd.innerHTML=stIcon(x.st,12)+" ";bd.appendChild(document.createTextNode(x.txt));bd.dataset.tipl=stTip(x);st.appendChild(bd);});
      card.appendChild(st);}}
  if(routed){const b=document.createElement("div");b.className="routebar";
    b.textContent="ROUTED — morale ≥ 11+, retinues drop to 0";card.appendChild(b);}
  if(!a.open) return card;

  // loadout selects
  const lo=loadoutFields(a,u,{army:true,onRetinue:()=>{if((DATA.rulesConst||{}).ONE_RETINUE){setOneRet(S,a.retinue);return;}const rt=EQ.retinues[a.retinue];if(rt)a.endurance=rt.endurance;const d=retinueSwapCharge(S,a);if(d)flash("Muster: paid "+d.toLocaleString()+" for the costlier Retinue");},bastard:true});
  card.appendChild(lo);
  const gf=[equipFlag(S)].filter(Boolean).concat(facGearFlags(a)).concat(a.ranged2&&a.ranged2!=="None"&&((a.weapon&&a.weapon!=="Farm Tools")||!((EQ.ranged[a.ranged]||{}).tags||[]).includes("One-Shot"))?["Advanced Ranger: the second Ranged Weapon goes with a One-Shot Ranged Weapon and no Melee Weapon"]:[]).concat(g2h(a)&&((EQ.weapons[a.weapon]||{tags:["2H"]}).tags||[]).includes("2H")||g2h(a)&&(!a.shield||a.shield==="None")?["Guige Strap: the 2H Weapon is carried beside a 1H Weapon and Shield"]:[]);if(gf.length){const fb=document.createElement("div");fb.className="flagbox";fb.style.marginTop="4px";fb.textContent="⚑ "+gf.join(" · ");card.appendChild(fb);}

  card.appendChild(armyStats(a,u));

  // clickable loadout chips
  const loch=document.createElement("div");loch.className="lochips";
  [["Retinue","retinue",a.retinue],["Main","weapon",a.weapon],["Secondary","weapon",a.weapon2h],["Secondary","ranged",a.ranged],["Second Ranged","ranged",a.ranged2],
   ["Armor","armor",a.armor],["Shield","shield",a.shield]].forEach(([lbl,kind,val])=>{
    if(!val||val==="None")return;
    const c=document.createElement("span");c.className="lochip";c.dataset.kind=kind;c.dataset.item=val;
    c.innerHTML=eqSVG(val,16,kind==="retinue"?"army":"eq")+'<span class="k">'+lbl+'</span>'+esc(val);loch.appendChild(c);
  });
  card.appendChild(loch);

  // counters: retinues, endurance, fatigue
  const line=document.createElement("div");line.className="status";
  const cnt=document.createElement("div");cnt.className="endr";
  cnt.innerHTML='<span class="stat"><span class="k">RETINUES</span></span>';
  const cin=document.createElement("input");cin.type="number";cin.min="0";cin.max=EQ.army_max;cin.style.width="52px";
  cin.readOnly=!empEdit();cin.classList.add("emp-v");cin.value=a.count||0;cin.oninput=()=>{a.count=Math.max(0,Math.min(EQ.army_max,+cin.value||0));up.textContent=fmt(-armyUpkeep(a));save();};cin.onchange=()=>computeAll();
  cnt.appendChild(cin);cnt.insertAdjacentHTML("beforeend",'<span class="note">/'+EQ.army_max+'</span>');
  line.appendChild(cnt);
  const end=document.createElement("div");end.className="endr";
  end.innerHTML='<span class="stat"><span class="k">ENDURANCE</span></span>';
  const eminus=document.createElement("button");eminus.textContent="−";eminus.onclick=()=>{a.endurance=(a.endurance||0)-1;save();render();};
  const eval_=document.createElement("span");eval_.textContent=(a.endurance!=null?a.endurance:0);
  const eplus=document.createElement("button");eplus.textContent="+";eplus.onclick=()=>{a.endurance=(a.endurance||0)+1;capEnd(a);save();render();};
  end.appendChild(eminus);end.appendChild(eval_);end.appendChild(eplus);line.appendChild(end);
  const fat=document.createElement("div");fat.className="endr";
  fat.innerHTML='<span class="stat"><span class="k">FATIGUE</span></span>';
  const fminus=document.createElement("button");fminus.textContent="−";
  fminus.onclick=()=>{a.fatigue=Math.max(0,(a.fatigue||0)-1);save();render();};
  const fval=document.createElement("span");fval.textContent=(a.fatigue||0);
  const fplus=document.createElement("button");fplus.textContent="+";
  fplus.onclick=()=>{whyAdd(a,"fatigue","set by hand");a.fatigue=(a.fatigue||0)+1; if(isRouted(a))a.count=0; save();render();};
  fat.appendChild(fminus);fat.appendChild(fval);fat.appendChild(fplus);line.appendChild(fat);
  card.appendChild(line);

  // status toggles
  const st=document.createElement("div");st.className="status";
  [["strained","Strained"],["blunder","Blunder"]].forEach(([key,lbl])=>{
    const c=document.createElement("span");c.className="stog emp-v"+(key==="blunder"?" blunder":"")+(a[key]?" on":"");
    c.textContent=lbl;c.onclick=()=>{if(!a[key])whyAdd(a,key,"set by hand");a[key]=!a[key];save();render();};st.appendChild(c);
  });
  card.appendChild(st);
  return card;
}

function reqMet(it,u){ if(!it.requires)return true; return it.requires.every(r=>u.set.has(r)); }
// weapons that some pursuit explicitly unlocks ("Unlocks Cavalry Spear" / "Unlocks Lance") need that unlock active
const WEAPON_GATED=new Set(Object.values(ARMYSRC||{}).flatMap(v=>[].concat(v.innate||[],v.mastery||[])).filter(t=>String(t).startsWith("weapon:")).map(t=>t.slice(7)));
// "Armies must be equipped with Lance" (Marshal Tiltyard): an Army's weapon can only be the Lance (Garrisons aren't Armies)
function lanceOnlyOK(name,u,army){return !army||!u.set.has("Lance only")||name==="Lance";}
function weaponUnlockMet(name,u){return !WEAPON_GATED.has(name)||(u.weaponsUnl&&u.weaponsUnl.has(name));}
// morale characteristic = retinue Shaking + 2 per Fatigue token; >=11 = instant rout
function moraleBase(a){const rt=EQ.retinues[a.retinue];return rt?rt.shaking:0;}
// "Import <X> Supply +Y" (Nov 23 2026; Holding tokens "import:<Y>:<token>" beside X's unlock tokens): the current board's imports,
// and every unlock token it has from a non-import source (Holding innate text)
function importRules(){const imp=[],home=new Set();
  Object.keys(PC).forEach(n=>{if(!((PC[n]||0)>0))return;const L=(ARMYSRC[n]||{}).innate||[],mine=new Set();
    L.forEach(t=>{if(t.startsWith("import:")){const i=t.indexOf(":",7);imp.push({y:+t.slice(7,i)||0,tok:t.slice(i+1),n});mine.add(t.slice(i+1));}});
    L.forEach(t=>{if(!t.startsWith("import:")&&!mine.has(t))home.add(t);});});
  return {imp,home};}
// what an Army's kit relies on, one group per piece (any token in a group unlocks it): its Retinue; each weapon's tier (or the named
// "Unlocks X"); its armour's and Shield's tier. Crude gear and Cloth need nothing.
function armyKitToks(a){const out=[["retinue:"+a.retinue]],W=EQ.weapons||{},RG=EQ.ranged||{},AR=EQ.armors||{},SH=EQ.shields||{},hi=t=>t&&t!=="Crude";
  [a.weapon,a.weapon2h].forEach(n=>{const it=W[n];if(it&&hi(it.tier))out.push(["tier:"+it.tier,"anytier:"+n]);});
  [a.ranged,a.ranged2].forEach(n=>{const it=RG[n];if(it&&hi(it.tier))out.push(["tier:"+it.tier,"anytier:"+n]);});
  {const it=AR[a.armor];if(it&&hi(it.tier))out.push(["armor:"+it.tier]);}
  {const it=a.shield&&a.shield!=="None"?SH[a.shield]:null;if(it&&hi(it.tier))out.push(["shield:"+it.tier]);}
  return out;}
// an Army's import Supply: the highest Y among the imports its kit uses; nothing for a piece it also has from a non-import source.
// b = the owner's board (found from the Army when left out; none for Bandits)
function armyImportSupply(a,b){if(!a)return 0;b=b||(D.players||[]).map(p=>p.board).find(bb=>(bb.armies||[]).includes(a));if(!b)return 0;
  const f=()=>{const {imp,home}=importRules();if(!imp.length)return 0;let y=0;
    armyKitToks(a).forEach(g=>{if(g.some(t=>home.has(t)))return;imp.forEach(x=>{if(g.includes(x.tok)&&x.y>y)y=x.y;});});return y;};
  return withBoard(b,f);}   // always recount: PC can be stale for the current board outside withBoard
// Dec 20 2026 (designer): the Era's Army cost (DATA.seasonEcon.army_cost), the same for every Retinue type; older data: the Retinue's cost
function eraArmyCost(){const c=((DATA.seasonEcon||{}).army_cost||{})[currentEra()];return c==null?null:+c;}
function armyUpkeep(a,b){const rt=EQ.retinues[a.retinue]||{},ec=eraArmyCost();return (ec!=null?ec:(+rt.cost||0))+armyImportSupply(a,b);}   // per Army: its Retinue type's cost + its import Supply
// an Army's worth: its Retinue type's Supply plus every "Supply +X" its owner has (reductions don't count) — what Spoils of War Extort
function armySupplyGross(b,a){return armyUpkeep(a,b)+(b?(+(boardMetrics(b)||{}).supplyPlus||0):0);}
// Muster (Nov 22 2026): raising an Army pays its Supply (Retinue type + every "Supply +X") up front; Reinforcing costs nothing.
// Changing the Retinue type while the Muster Timer runs pays the difference when the new type costs more (no refund).
// seasonal economy: Muster pays the "muster" value instead (plus import Supply and every Supply +X)
// Dec 15 2026 (designer): one sum for Muster and the Winter bill: Retinue cost + import Supply + Supply +X - Supply -X, never below 0 (Supply -X off Muster was High Quartermaster only)
function musterSupply(b,a){const E=seasonEcon();if(!E||!(E.muster||E.army_cost))return armySupplyGross(b,a);const m=b?boardMetrics(b)||{}:{};
  const ec=eraArmyCost(),g=(ec!=null?ec:(+(E.muster||{})[a.retinue]||0))+armyImportSupply(a,b);return b?Math.max(0,g-(+m.reduce||0)):g;}   // reduce = every flat Supply -X less every Supply +X: the Winter sum
function raiseCost(b,ret){return musterSupply(b,{retinue:ret});}
function retinueSwapCharge(b,a){if(!b||!a||!(a.muster&&a.muster.n>0)||eraArmyCost()!=null)return 0;   // Dec 20 2026: free with the Era Army cost
  const g=musterSupply(b,a),paid=+a.paidSupply||0;
  if(g<=paid)return 0;tGold(b,-(g-paid),"Muster: "+(a.label||("Army "+a.id))+" → "+a.retinue+" (difference)");a.paidSupply=g;return g-paid;}
// Faction "Armies' Morale can't be modified beyond N+" (The Undying Flame): Morale is capped, so it never reaches the Rout value
function moraleCap(a){const b=(D.players||[]).map(p=>p.board).find(bb=>(bb.armies||[]).includes(a));const f=b&&FAC[b.faction||""];
  const m=f&&hitOf("F:"+b.faction,"morale_cap");return m?+m[1]:null;}
// Standing "Morale +N" (STANDING_EFFECTS, Piety Rising): read as N steadier (lower Morale value), like Combatv4's "Shake +1"
function moraleStanding(a){const b=(D.players||[]).map(p=>p.board).find(bb=>(bb.armies||[]).includes(a));if(!b)return null;
  const x=standingFxOf(b.domains||{}).find(f=>/Morale\s*\+(\d+)/i.test(f.text));return x?{n:+x.text.match(/Morale\s*\+(\d+)/i)[1],src:x.t+" "+x.d}:null;}
// Public Order band "Morale -N" (Shaken) on the owner's board: N worse (higher Morale value), like a Fatigue token
function moralePO(a){const b=(D.players||[]).map(p=>p.board).find(bb=>(bb.armies||[]).includes(a));if(!b)return null;
  for(const k of poActiveKeys(Math.max(PO_MIN,Math.min(PO_MAX,b.po||0)),b)){const e=POB(k),m=e&&/Morale\s*-\s*(\d+)/i.exec(e[1]);if(m)return {n:+m[1],src:e[0]};}return null;}
function effMorale(a){const ms=moraleStanding(a),mp=moralePO(a),v=moraleBase(a)+(BT.fatigueMorale??2)*(a.fatigue||0)-(ms?ms.n:0)+(mp?mp.n:0),c=moraleCap(a);return c!=null?Math.min(c,v):v;}
function isRouted(a){return effMorale(a)>=(BT.routThr||11);}

// modified Army stats (shared by the Army card, map plate, hover title and Move panel)
function armyVals(a,u){
  const rt=EQ.retinues[a.retinue]||{}, w=EQ.weapons[a.weapon]||{},
        r=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,
        ar=EQ.armors[a.armor]||{}, shKey=(a.shield==="None"||!a.shield)?"null":a.shield,
        sh=EQ.shields[shKey]||{save_bonus:0,init:0,tags:[]};
  const strikePlus=u.mods.filter(m=>m.tok==="Strike +1").length,initPlus=u.mods.filter(m=>m.tok==="Init +1").length,wpn=r||w;
  return {toStrike:(rt.to_hit!=null?rt.to_hit:0)-strikePlus,save:(ar.save!=null?ar.save:0)-(sh.save_bonus||0),
    init:(wpn.init||0)+(sh.init||0)+initPlus,ap:(wpn.ap!=null?wpn.ap:0),morale:effMorale(a),routed:isRouted(a)};}
function armyStats(a,u){
  const box=document.createElement("div");box.className="stats";
  const rt=EQ.retinues[a.retinue]||{}, w=EQ.weapons[a.weapon]||{},
        r=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,
        ar=EQ.armors[a.armor]||{}, shKey=(a.shield==="None"||!a.shield)?"null":a.shield,
        sh=EQ.shields[shKey]||{save_bonus:0,init:0,tags:[]};
  const V=armyVals(a,u),toStrike=V.toStrike,save=V.save,init=V.init,wpn=r||w;
  const stat=(k,v)=>{const s=document.createElement("span");s.className="stat";s.innerHTML='<span class="k">'+k+'</span><b>'+v+'</b>';box.appendChild(s);};
  stat("TO-STRIKE",toStrike+"+");
  stat("SAVE",save+"+");
  stat("INIT",(init>=0?"+":"")+init);
  stat("AP",(wpn.ap!=null?wpn.ap:0));
  stat("SPEED",rt.speed!=null?rt.speed:"—");
  stat("MORALE",effMorale(a)+"+"+(isRouted(a)?" ⚠":""));
  stat("BASE END",rt.endurance!=null?rt.endurance:"—");
  // keywords: weapon + ranged + shield + armor + army modifiers
  const kws=new Set([...(w.tags||[]),...(r?r.tags:[]),...(sh.tags||[]),...(ar.tags||[])]);
  const kwrow=document.createElement("div");kwrow.className="kwrow";
  [...kws].forEach(k=>{const s=document.createElement("span");s.className="kw";s.dataset.tok=k;s.title=gloss(k).replace(/"/g,"'");s.textContent=k;kwrow.appendChild(s);});
  // an Army shows the one import Supply it pays (the highest its kit uses), not every Holding's import
  const impTok=/^Import /,iy=armyImportSupply(a),mods=u.mods.filter(m=>!/^(Strike|Init) \+1$/.test(m.tok)&&!impTok.test(m.tok));
  if(iy>0)mods.push({tok:"Import "+SUPPLY()+" +"+iy.toLocaleString()});
  mods.forEach(m=>{
    const s=document.createElement("span");s.className="kw mod";s.dataset.tok=m.tok;s.title=gloss(m.tok).replace(/"/g,"'");s.textContent=tokText(m.tok);kwrow.appendChild(s);});
  const wrap=document.createElement("div");wrap.appendChild(box);
  if(SG){const gr=document.createElement("div");gr.className="kwrow";   // simple equipment: the gear its kit stands for
    [a.ranged!=="None"&&a.ranged,a.weapon!=="Farm Tools"&&a.weapon,a.armor,(EQ.shields[a.shield]||{}).tags&&(EQ.shields[a.shield].tags||[]).length?a.shield:""].map(n=>String(n||"").replace(/ \(.*$/,""))
      .filter(n=>n&&n!=="false"&&!/^(Arms|Armour|Shield)$/.test(n)).forEach(n=>{const s=document.createElement("span");s.className="kw";s.textContent=n;gr.appendChild(s);});
    if(gr.children.length)wrap.appendChild(gr);}
  if(kwrow.children.length)wrap.appendChild(kwrow);
  return wrap;
}

// ---- totals ----
function noUpkeepTiers(){const out={};Object.keys(PC).forEach(n=>{if(!(PC[n]>0))return;
  efxOf("h:"+n,"no_upkeep_tier").forEach(m=>{out[m[1]]=n;});});return out;}
function holdsActive(b,name){return withBoard(b,()=>(PC[name]||0)>0);}
// other players (not this board's owner) without an active <name>
function playersWithout(name){const me=playerOfBoard(S);if(!me)return 0;const nm=String(name).replace(/\.$/,"").trim();
  return D.players.filter(q=>!sameP(q,me)&&!holdsActive(q.board,nm)).length;}
// Seasonal economy Winter values (DATA.seasonEcon: holding_upkeep {Holding, Monument}, infra_upkeep {name}, supply {Retinue});
// null data = d10 board. Holdings pay none since Dec 23 2026 (holding_upkeep 0); each Settlement pays its tier's (settUp).
function winterHoldUp(q){const W=(DATA.seasonEcon||{}).holding_upkeep||{};if(!(pursuitUpkeep(q)>0))return 0;return +W[(R[q.name]||{}).type==="Monument"?"Monument":"Holding"]||0;}
// Dec 23 2026 (designer): each built Settlement pays its tier's Upkeep in the Winter bill (one being Expanded pays its old tier's, as its tax)
function settUp(s){return settUnbuilt(s)?0:+(((DATA.settlements||{})[s.tier]||{}).upkeep)||0;}
// Dec 24 2026 (designer, RPG): Infrastructure costs its tier's gold, and its Winter Upkeep, for each Settlement its owner Controls (built
// ones, Hamlets aside); it still works once for the whole empire. A Wonder is one building: once
function infraMult(b){return RC.INFRA_PER_SETTLEMENT?Math.max(1,((b||S).settlements||[]).filter(s=>s.tier!=="Hamlet"&&!settUnbuilt(s)).length):1;}
function infraPer(n){return RC.INFRA_PER_SETTLEMENT&&!WON[n]?" per Settlement":"";}
function winterInfraUp(n,b){return (+(((DATA.seasonEcon||{}).infra_upkeep||{})[n])||0)*(WON[n]?1:infraMult(b));}
function winterSupply(ret){const ec=eraArmyCost();if(ec!=null)return ec;return +(((DATA.seasonEcon||{}).supply||{})[ret])||0;}
function calcMetrics(have,earned,tc){
  let supplyPlus=0,gold=0,reduce=0,dues=0,craft=0,infl=0,faith=0,doubt=0,scale=0,infraUp=0,extort=0,extTrig=0;
  const seasonAdd={Spring:0,Summer:0,Fall:0,Winter:0};
  const phaseCount={};
  const naturalCount=Object.keys(PC).filter(n=>NATURAL.has(n)).reduce((a,n)=>a+PC[n],0)
    +(SIMPLE?S.placed.filter(p=>p.fac&&pActive(p)&&!NATURAL.has(p.name)).length:0);   // SIMPLE: faction pursuits are Natural
  const hamS=new Set((S.settlements||[]).filter(s=>s.tier==="Hamlet").map(s=>String(s.id))),hamletCount=S.placed.filter(p=>pActive(p)&&!p.fac&&hamS.has(String(p.sid))).length;   // Manor House
  const inflSrc=[],dSrc={},dAdd=(src,v)=>{const k=src||"";dSrc[k]=(dSrc[k]||0)+v;};   // Doubt per copy of each Holding: every Holding is its own gain of Doubt (designer, Dec 23 2026)
  function eat(atoms,active,q,src){
    atoms.forEach(a=>{
      const ph=a.season?"season":(PHASE[a.cat]||"other");phaseCount[ph]=(phaseCount[ph]||0)+q;
      if(!active)return;
      if(a.scale){const cnt=a.scale.of==="natural"?naturalCount:a.scale.of==="hamlet"?hamletCount:(tc[cap(a.scale.of)]||0);if(a.season&&seasonAdd[a.season]!=null)seasonAdd[a.season]+=a.scale.per*cnt*q;else scale+=a.scale.per*cnt*q;return;}   // Dec 17 2026: a Season lead-in pays scaling gold in that Season only
      if(a.cat==="extort"){if(a.season&&a.season!==curSeason()){extTrig+=q;return;}if(a.val&&(a.every||/^Extort\s*\d+\.?$/i.test((a.text||"").trim())))extort+=a.val*q;   // bare "Extort N" (or "twice") = every Empire Phase
        else if(a.val&&a.without)extort+=a.val*q*playersWithout(a.without);                                        // "Extort N per player without X"
        else extTrig+=q;return;}
      if(!a.flat)return;
      if(a.season&&(a.cat==="faith"||a.cat==="doubt")){if(a.season===curSeason()){if(a.cat==="faith")faith+=a.val*q;else{doubt+=a.val*q;dAdd(src,a.val);}}return;}   // Dec 20 2026: "Faith +1 in Fall" counts in its Season only
      if(a.season){seasonAdd[a.season]+=a.val*q;return;}
      if(a.cat==="gold")gold+=a.val*q;
      else if(a.cat==="upkeep"){reduce+=(-a.val)*q;if(a.val>0)supplyPlus+=a.val*q;}   // "Supply +X" also counts toward Spoils of War (supplyPlus)
      else if(a.cat==="dues")dues+=(-a.val)*q;            // "Dues -X": Holding / Infrastructure costs only
      else if(a.cat==="craft")craft+=a.val*q;else if(a.cat==="influence"){infl+=a.val*q;if(src)inflSrc.push([src,a.val*q]);}
      else if(a.cat==="faith")faith+=a.val*q;else if(a.cat==="doubt"){doubt+=a.val*q;dAdd(src,a.val);}
    });
  }
  Object.keys(PC).forEach(n=>{const r=R[n],q=PC[n];
    eat(r.innate,true,q,n); if(r.mastery_raw)eat(r.mastery,!!earned[n],q,n);});
  if(srcHas(S,"fall_twice"))seasonAdd.Fall*=2;   // Manor House (NEW_ECON): only Holdings' "In Fall" Gold is in there so far
  itm();
  // Infrastructure / Wonders pay upkeep only while active (not building, Damaged or under repair)
  const freeT=noUpkeepTiers();   // "No Upkeep on <Tier> Infrastructure" (Masonry / Trade Guild / College of Engineering)
  let winterInfra=0;
  Object.keys(S.infra).forEach(n=>{const on=infraOn(n);eat(INFRA[n].atoms,on,1,n);if(on&&!S.facInfra.includes(n)&&!freeT[INFRA[n].tier]){infraUp+=INFRA[n].upkeep*infraMult(S);winterInfra+=winterInfraUp(n);}});
  Object.keys(S.wonders).forEach(n=>{const on=infraOn(n);eat(WON[n].atoms,on,1,n);if(on){infraUp+=WON[n].upkeep;winterInfra+=winterInfraUp(n);}});
  {const me=playerOfBoard(S);if(me)S.placed.forEach(q=>{if(!pActive(q)||!settBesieged(me,q.sid))return;
     ((R[q.name]||{}).innate||[]).forEach(a=>{if(a.cat==="craft"&&a.flat&&!a.season)craft-=a.val;});});}   // besieged: no Craft X
  {const tb=facTypeBonus(S),me=playerOfBoard(S);if(tb)S.placed.forEach(q=>{if(q.fac||!pActive(q)||!tb.has(q.name))return;
     if(me&&settBesieged(me,q.sid))return;craft+=tb.craft;});}
  {const me=playerOfBoard(S),pid=me?String(me.id):null,war=playerAtWar(pid),cpg=[];
   srcMatch(S,"faith_war").forEach(x=>{if(!!x.m[2]!==war)faith+=+x.m[1];});
   if(me&&D.players.some(q=>!sameP(q,me)&&effPair(me.id,q.id).war&&effPair(me.id,q.id).sacredWar))
     srcMatch(S,"faith_sacred_war").forEach(x=>{faith+=+(x.m[1]||x.m[2]);});
   srcMatch(S,"faith_per_standing").forEach(x=>{faith+=(+x.m[1])*T_DOMS.filter(d=>(+(S.domains||{})[d]||0)>=STAND_THRESH[x.m[2]]).length;});   // University (Dec 16 2026)
   srcMatch(S,"faith_per_war").forEach(x=>{faith+=(+x.m[1])*D.players.filter(q=>pid&&String(q.id)!==pid&&effPair(pid,q.id).war).length;});
   // "Faith +N per Army" (Castle Hall, Dec 18 2026): every Army you have with Retinues, wherever it is
   srcMatch(S,"faith_per_army").forEach(x=>{faith+=(+x.m[1])*(S.armies||[]).filter(a=>(+a.count||0)>0).length;});
   // "Faith +N per Army within Settlement" (former Castle Hall wording): each active copy counts your own Armies (with Retinues; not Garrisons) inside its Settlement
   if(me)S.placed.forEach(q=>{if(!pActive(q))return;efxOf("h:"+q.name,"faith_army_inside").forEach(m=>{const st=settById(me,q.sid);
     if(st)faith+=(+m[1])*armiesInside(me,st).filter(x=>sameP(x.p,me)&&(+x.a.count||0)>0).length;});});
   srcMatch(S,"gold_per_craft").forEach(x=>{const sm=/\bIn (Spring|Summer|Fall|Winter)\b/i.exec(x.m[0]);cpg.push([+x.m[1],sm&&seasonAdd[sm[1]]!=null?sm[1]:null]);});   // Dec 20 2026: "In Spring: Gold +100 per Craft" (Crossroads Market) pays in its Season
   if(pid)D.players.forEach(q=>{if(String(q.id)===pid||!tradeOpen(pid,q.id))return;
     srcMatch(q.board,"partner_craft").forEach(x=>{craft+=+x.m[1];});});
   cpg.forEach(([v,sea])=>{if(sea)seasonAdd[sea]+=v*craft;else scale+=v*craft;});
   srcMatch(S,"gold_per_treasury").forEach(x=>{if(!(+x.m[2]>0))return;const v=Math.floor(Math.max(0,+S.treasury||0)/+x.m[2])*+x.m[1],sm=/\bIn (Spring|Summer|Fall|Winter)\b/i.exec(x.m[0]);if(sm&&seasonAdd[sm[1]]!=null)seasonAdd[sm[1]]+=v;else scale+=v;});   // Esteemed Bank: per N in the Treasury; "In <Season>:" pays in that Season
   if(me&&mapState().grid)danegeldRows(me).forEach(x=>{extort+=x.amt;});}   // Danegeld: upkeep still owed here; the at-war controller pays it (Extort, Empire Phase)
  // Standing "Upkeep -N" (High Quartermaster), earned or via Studium Generale
  dbActive(S).forEach(x=>{const m=String(x.text).match(new RegExp(SUPPLY()+"\\s*[−-]\\s*([\\d,]+)","i"));if(m)reduce+=+m[1].replace(/,/g,"");});
  const pursUp=S.placed.reduce((a,p)=>a+pursuitUpkeep(p),0),winterHold=DATA.seasonEcon?S.placed.reduce((a,p)=>a+winterHoldUp(p),0):0;
  // Army Supply, per Army (Nov 22 2026): each Army pays its Retinue type's Supply, plus every "Supply +X", minus every "Supply -X"
  // (reduce: the flat ones, applying to every Army), never below 0 for that Army; the conditional ones only for the Armies that meet them —
  // "Armies do not pay Supply while in your Reach" / "Supply -X while not in Province" / "Supply -X while an Army is within Range 0 of a
  // Settlement you Control" (in one of your Settlements)
  let armyGross=0,netArmy=0,unusedReduce=0,winterArmy=0,winterArmyGross=0;const supplySurplus=[];   // supplySurplus: per Army (count>0), Supply -X beyond its own Supply, which offsets its Decline Supply (Dec 18 2026, designer)   // winter*: the seasonal economy's Winter Supply (its own values)
  {const me=playerOfBoard(S),onMap=!!(me&&mapState().grid),prov=onMap?provinceOf(me):new Set(),free=srcMatch(S,"army_free_province").length,sfree=srcMatch(S,"army_free_siege").length,
     out=srcMatch(S,"army_upkeep_outside").reduce((t,x)=>t+(+x.m[1]||0),0),home=srcMatch(S,"army_upkeep_home").reduce((t,x)=>t+(+x.m[1]||0),0);
   S.armies.forEach(a=>{const c=armyUpkeep(a,S),wc=winterSupply(a.retinue)+(DATA.seasonEcon?armyImportSupply(a,S):0),k=onMap?armyHex(me,a):null;armyGross+=c;winterArmyGross+=wc;
     {let cut0=reduce;if(k&&out&&!prov.has(k))cut0+=out;if(k&&home&&(S.settlements||[]).some(s=>settHex(me,s)===k))cut0+=home;if((+a.count||0)>0)supplySurplus.push(Math.max(0,cut0-(DATA.seasonEcon?wc:c)));}
     if(k&&free&&prov.has(k))return;                                                   // pays nothing inside the Province
     if(sfree&&me&&armySieging(me,a))return;                                        // Dec 15 2026 (designer): Siege Camp, "Armies do not pay Supply while laying Siege"
     if(DATA.seasonEcon&&DATA.seasonEcon.pillage_no_supply&&me&&a.pillage&&!pillageCheck(me,a))return;   // Dec 25 2026 (designer), trial: "While it Pillages, the Army pays no Supply"
     let cut=reduce;if(k&&out&&!prov.has(k))cut+=out;if(k&&home&&(S.settlements||[]).some(s=>settHex(me,s)===k))cut+=home;
     netArmy+=Math.max(0,c-cut);winterArmy+=Math.max(0,wc-cut);if(cut>c)unusedReduce+=cut-c;});}
  const duesCut=Math.max(0,Math.min(dues,infraUp+pursUp));   // never below 0
  const poUp=poUpkeepMod(S.po||0,S).mod,poDues=dues+Math.max(0,-poUp);   // Public Order band Upkeep -X joins the Holdings' Upkeep -X; Upkeep +X adds to the bill
  const winterSett=DATA.seasonEcon?(S.settlements||[]).reduce((a,s)=>a+settUp(s),0):0,winterGross=winterHold+winterInfra+winterSett;
  const winterDues=Math.max(0,Math.min(poDues,winterGross+Math.max(0,poUp))),winterUp=winterGross+Math.max(0,poUp)-winterDues;   // seasonal: Upkeep -X once against the Winter bill, Upkeep +X (Impoverished) included (Dec 28 2026, designer; it was added after the stop at 0)
  const baseNet=gold+scale-infraUp-pursUp+duesCut-netArmy;
  if(doubt>0&&srcHas(S,"immune_doubt"))doubt=0;   // Immune Doubt (Inquisitorial Palace): none from its own Holdings either
  return {supplyPlus,duesCut,gold,reduce,craft,infl,inflSrc,faith,doubt,doubtL:doubt>0?Object.keys(dSrc).flatMap(k=>Array(PC[k]||1).fill(dSrc[k])).filter(n=>n>0):[],scale,infraUp,pursUp,up:infraUp+pursUp-duesCut,winterHold,winterInfra,winterSett,winterGross,duesX:poDues,winterDues,winterUp,winterArmyGross,armyGross,netArmy,winterArmy,unusedReduce,supplySurplus,baseNet,seasonAdd,phaseCount,extort,extTrig};
}
function computeTotals(have,earned,tc){
  const m=calcMetrics(have,earned,tc);
  set("t_gold",fmt(m.gold));set("t_scale",fmt(m.scale));set("t_upkeep",fmt(-m.infraUp));set("t_pupkeep",fmt(-(m.winterSett||0)));
  set("t_reduce",m.reduce?((m.reduce>0?"−":"+")+Math.abs(m.reduce).toLocaleString()+" per Army"+(m.unusedReduce?(" · "+fmt(-m.unusedReduce)+" unused"):"")):"0");
  set("t_army",fmt(-m.netArmy));set("t_craft",fmt(m.craft));
  set("t_ext",fmt(m.extort)+(m.extTrig?" · "+m.extTrig+" triggered":""));
  set("t_trade",fmt(m.craft*DATA.tradePerCraft)+" g");set("t_infl",fmt(m.infl));set("t_po",fmt(m.faith-m.doubt+poModTotal(S)));
  const cs0=curSeason(),sa0=((m.seasonAdd||{})[cs0]||0)+seasonDblGold(S,cs0),wt=winterTax(S),tx0=cs0==="Winter"?wt.total:0,tr0=tradeIncome(S,cs0),net0=seasonBase(m,cs0)+sa0+tx0+tr0.total-declineGold(S);
  const ng=document.getElementById("netgold");ng.textContent=fmt(net0);
  ng.className="n "+(net0<0?"neg":net0>0?"pos":"");
  treasLive();{const tp=document.getElementById("treasPT");if(tp)tp.textContent=fmt(net0)+" / turn";}
  document.getElementById("netnote").innerHTML=[
    (()=>{const nb=(S.placed||[]).filter(q=>q.bt>0).length;return nb?nb+" building":"";})(),
    sa0?cs0+" "+fmt(sa0):"",
    cs0==="Winter"?"Winter tax "+fmt(wt.base)+(wt.adj?" "+(wt.adj>0?"+":"−")+Math.abs(wt.adj)+" Tax":""):"",
    tr0.total?"trade "+fmt(tr0.total)+" ("+tr0.lines.join(", ")+"; Host "+(hostP()?hostP().name:"?")+")":""].filter(Boolean).join(" · ");
  const sg=document.getElementById("seasons");sg.innerHTML="";
  const cse=curSeason();
  SEASONS.forEach(s=>{const v=seasonBase(m,s)+m.seasonAdd[s]+seasonDblGold(S,s)+(s==="Winter"?wt.total:0)+tradeIncome(S,s).total;const c=document.createElement("div");c.className="scell"+(s===cse?" cur":"");
    c.title=s+": "+fmt(v)+" gold";c.innerHTML='<div class="sn">'+s+'</div><div class="sv" style="color:'+(v<0?cvar("--upkeep"):v>m.baseNet?cvar("--income"):cvar("--ink"))+'">'+fmtK(v)+'</div>';sg.appendChild(c);});
  const leg=document.getElementById("legend");leg.innerHTML="";
  Object.keys(PHASE_LABEL).forEach(ph=>{const li=document.createElement("div");li.className="li";
    li.innerHTML='<span class="sw" style="background:'+cvar(PHASE_COLOR[ph])+'"></span>'+PHASE_LABEL[ph]+(m.phaseCount[ph]?(" ("+m.phaseCount[ph]+")"):"");leg.appendChild(li);});
  {const gi=document.getElementById("goldItems");if(gi)gi.innerHTML=goldBreakHTML(goldBreak(S));}
  renderGlog();
  window._net=net0;
  renderInfluence();renderPOMods();renderMiniStand();
}
// Winter tax (rules: "gain Tax Income equal to your Settlements' tiers, adjusted by any modifiers"):
// SETTLEMENTS[tier].tax_income for each Settlement, plus every Tax +X / Tax -X (keyword, Dec 4 2026): the Public Order band at the
// board's PO level and active Holdings / Infrastructure / Wonders (tax_plus). Applied to each Settlement that pays tax; never below 0.
function poTaxMod(v,b){let mod=0;const src=[],dbl=poDoubled();poActiveKeys(v||0,b).forEach(k=>{const e=POB(k),txt=Array.isArray(e)?e.join(" "):String(e||"");
    const m=txt.match(/\bTax\s*([+\-\u2212]\s?\d+)/i);
    if(m){const bn=Array.isArray(e)?e[0]:String(k),x=parseInt(m[1].replace(/\s/g,"").replace("\u2212","-"),10)*(dbl[bn]?2:1);mod+=x;src.push(bn+" "+(x>0?"+":"")+x+(dbl[bn]?" (×2)":""));}});
  return {mod,src};}
// Public Order "Upkeep +X" / "Upkeep -X" (Impoverished / Prosperous, Dec 4 2026) at the board's PO level: {mod, src}; +mod adds to the
// Winter bill, -mod lowers it (never below 0), like a Holding's Upkeep -X
function poUpkeepMod(v,b){let mod=0;const src=[],dbl=poDoubled(),re=new RegExp("^\\s*"+UPKEEP()+"\\s*([+\\-\u2212]\\s?\\d+)","i");poActiveKeys(v||0,b).forEach(k=>poClauses(k).forEach(t=>{const e=POB(k),m=re.exec(t);if(m){const bn=Array.isArray(e)?e[0]:String(k),x=parseInt(m[1].replace(/\s/g,"").replace("−","-"),10)*(dbl[bn]?2:1);mod+=x;src.push(bn+" "+(x>0?"+":"")+x+(dbl[bn]?" (×2)":""));}}));
  return {mod,src};}
// Tax +X / Tax -X on active pieces (Castle Hall, Magistrate's Hall): {mod, src}
function taxPlus(b){let mod=0;const src=[];srcMatch(b,"tax_plus").forEach(x=>{const v=(x.m[1]==="+"?1:-1)*(+x.m[2]||0);mod+=v;src.push(x.n+" "+(v>0?"+":"")+v);});return {mod,src};}
function winterTax(b){const sets=b.settlements||[],pm=poTaxMod(b.po||0,b),tp=taxPlus(b),mod=pm.mod+tp.mod;let base=0,adj=0;
  const pl=playerOfBoard(b),dest=(D.bandit||{}).dest||{};let destab=0;
  const occT=occupyTaxOnly(b),outside=[];
  sets.forEach(s=>{const t=settUnbuilt(s)?0:((((DATA.settlements||{})[s.tier]||{}).tax_income)||0);if(!t)return;
    if(occT&&!settInside(b,s)){outside.push(s.name||s.tier);return;}
    if(pl&&((dest[pl.id+":"+s.id]&&destClaims(dest[pl.id+":"+s.id]).length)||blackHoldBy(pl,s))){destab+=t+Math.max(-t,mod);return;}base+=t;adj+=Math.max(-t,mod);});
  return {base,mod,adj,src:pm.src.concat(tp.src).concat(outside.length?[(b.faction||"Occupy")+": not inside "+outside.join(", ")]:[]),destab,outside,total:base+adj};}
// faction "to collect taxes … end your turn inside it" (The Squatters' Crown): a Settlement pays tax only with one of your Armies inside
function occupyTaxOnly(b){return !!hitOf("F:"+((b||{}).faction||""),"occupy_tax");}
function settInside(b,s){return (b.armies||[]).some(a=>String(a.sid)===String(s.id));}
function settTax(b,s){if(settUnbuilt(s))return 0;const t=(((DATA.settlements||{})[s.tier]||{}).tax_income)||0;if(occupyTaxOnly(b)&&!settInside(b,s))return 0;return t?t+Math.max(-t,poTaxMod(b.po||0,b).mod+taxPlus(b).mod):0;}
// Trade Income (rules): for each active Trade Agreement, both players gain income_per_craft × the Host's Craft X —
// only on turns when one of the two is the Host; both need active Dirt Roads (or a Can Trade effect); none in TRADE_RULES.no_trade_season (Spring).
function tradeIncome(b,season){return tradeOwn(b,season);}   // Dec 2 2026: no Vassal split (the Suzerain Extorts in Spring instead: negPayments)
function tradeOwn(b,season){const sea=season||curSeason(),out=tradeRaw(b,sea),me=D.players.find(p=>p.board===b);if(!me)return out;
  {const ex=srcMatch(b,"trade_extra").reduce((a,x)=>a+(+x.m[1]),0);
    const E=seasonEcon(),hostNow=E?sea===E.trade_season:(sameP(hostP(),me)&&!(DATA.noTradeSeason&&sea===DATA.noTradeSeason));   // seasonal: as though Host, in trade_season
    if(ex&&hostNow&&hasRoad(me.id)){const g=ex*(DATA.tradePerCraft||100)*(boardMetrics(b).craft||0);
      if(g){out.total+=g;out.lines.push("+"+ex+" partners (Host) +"+g);}}}
  {const r=srcMatch(b,"trade_rate")[0];if(r&&out.total&&+r.m[2]>0){const add=Math.round(out.total*(+r.m[1]/+r.m[2]-1));out.total+=add;out.lines.push(r.n+" "+r.m[1]+" per Craft +"+add);}}   // Dec 20 2026
  {const m=srcMatch(b,"trade_mult")[0];if(m&&out.total){const k=m.m[1].toLowerCase()==="thrice"?3:2,add=out.total*(k-1);out.total+=add;out.lines.push(m.n+" ×"+k+" +"+add);}}
  const icp=((D.bandit||{}).ic||{})[me.id];if(icp&&out.total&&(seasonEcon()?sea===seasonEcon().trade_season:sameP(hostP(),me))){out.lines.push("Intercept Caravan ("+(icp.by!=null?pname(icp.by):"bandits")+") −"+out.total);out.intercepted=out.total;out.total=0;}
  return out;}
// Seasonal economy: only in trade_season, no Host; each Agreement pays as though each partner were the Host once
// (income_per_craft x your Craft + income_per_craft x theirs).
function tradeRaw(b,season){const sea=season||curSeason(),out={total:0,lines:[]},E=seasonEcon();
  if(E?sea!==E.trade_season:(DATA.noTradeSeason&&sea===DATA.noTradeSeason))return out;
  const me=D.players.find(p=>p.board===b),h=hostP();if(!me||(!h&&!E))return out;
  const rate=DATA.tradePerCraft||100;
  // "No player may trade unless they first hold a Trade Agreement with you, or are At War with you" (Heart of Trade)
  const gates=D.players.filter(g=>facHit(g.board,"trade_gate")),
    gateFor=(p,g)=>{if(sameP(g,p))return true;const y=effPair(p.id,g.id);return !!y.trade||(!!facHit(g.board,"trade_gate")[1]&&!!y.war);},
    gateOK=p=>gates.every(g=>gateFor(p,g));
  if(!gateOK(me)){const miss=gates.filter(g=>!gateFor(me,g));out.lines.push("no trade: no Trade Agreement with "+miss.map(g=>g.name+" ("+g.board.faction+")").join(", "));return out;}
  D.players.forEach(q=>{if(sameP(q,me))return;const x=effPair(me.id,q.id);if(x.household||!x.trade||x.war)return;if(!tradeOpen(me.id,q.id)){out.lines.push(q.name+": no trade route");return;}if(!gateOK(q))return;
    if(!E&&!(sameP(h,me)||sameP(h,q)))return;if(!hasRoad(me.id)||!hasRoad(q.id))return;
    let g=E?Math.round(rate*((boardMetrics(me.board).craft||0)+(boardMetrics(q.board).craft||0))):rate*(boardMetrics(h.board).craft||0);
    {const rp=srcMatch(q.board,"trade_rate_partner")[0],rr=rp&&srcMatch(q.board,"trade_rate")[0];if(rr&&+rr.m[2]>0)g=Math.round(g*(+rr.m[1])/(+rr.m[2]));}   // Dec 20 2026: The Center of Commerce: its holder's Trade Partners collect its rate on their Agreement with it
    out.total+=g;out.lines.push(q.name+" "+(g>=0?"+":"")+g);});
  return out;}
// income / costs by source for any board, this Season (Ledger, HUD Gold popover, player table): rows [label, gold]
function goldBreak(b,season){return withBoard(b,()=>{const have=new Set(Object.keys(PC)),ce=computeEarned(have),m=calcMetrics(have,ce.earned,ce.tc),sea=season||curSeason();
  const inc=[],cost=[],gAt=(atoms,q)=>(atoms||[]).reduce((a,x)=>a+(x.cat==="gold"&&x.flat&&!x.season&&!x.scale?x.val*q:0),0);let it=0;
  Object.keys(PC).forEach(n=>{const r=R[n]||{},g=gAt(r.innate,PC[n])+(ce.earned[n]&&r.mastery_raw?gAt(r.mastery,PC[n]):0);if(g){inc.push([n,g]);it+=g;}});
  Object.keys(S.infra||{}).filter(infraOn).forEach(n=>{const g=gAt(INFRA[n].atoms,1);if(g){inc.push([n,g]);it+=g;}});
  Object.keys(S.wonders||{}).filter(infraOn).forEach(n=>{const g=gAt(WON[n].atoms,1);if(g){inc.push([n,g]);it+=g;}});
  if(m.gold-it)inc.push(["Other",m.gold-it]);if(m.scale)inc.push(["Variable gold",m.scale]);
  const E=seasonEcon();if(E){const k=sea===E.holding_season?1:0;inc.forEach(r=>{r[1]*=k;});for(let i=inc.length-1;i>=0;i--)if(!inc[i][1])inc.splice(i,1);}   // seasonal: Holding gold only in its Season
  const sa=((m.seasonAdd||{})[sea]||0)+seasonDblGold(S,sea),tx=sea==="Winter"?winterTax(S).total:0,tr=tradeIncome(S,sea).total;
  if(sa)inc.push([sea,sa]);if(tx)inc.push(["Winter tax",tx]);if(tr)inc.push(["Trade",tr]);
  const nh=S.placed.filter(q=>pursuitUpkeep(q)>0).length,ni=Object.keys(S.infra||{}).concat(Object.keys(S.wonders||{})).filter(infraOn).length;
  if(m.pursUp)cost.push(["Holdings ×"+nh,-m.pursUp]);if(m.infraUp)cost.push(["Infrastructure & Wonders ×"+ni,-m.infraUp]);
  if(m.armyGross)cost.push(["Armies ×"+S.armies.length,-m.armyGross]);if(m.duesCut)cost.push([UPKEEP()+" −X",m.duesCut]);if(m.armyGross&&m.armyGross!==m.netArmy)cost.push([SUPPLY()+" ±X",m.armyGross-m.netArmy]);
  if(E){cost.length=0;   // seasonal: every bill in bill_season, at its Winter values
    if(sea===E.bill_season){if(m.winterSett)cost.push(["Settlements ×"+(S.settlements||[]).filter(s=>settUp(s)>0).length+" (Winter)",-m.winterSett]);if(m.winterHold)cost.push(["Holdings ×"+nh+" (Winter)",-m.winterHold]);if(m.winterInfra)cost.push(["Infrastructure & Wonders ×"+ni+" (Winter)",-m.winterInfra]);
      if(m.winterDues)cost.push([UPKEEP()+" −X",m.winterDues]);
      {const pu=(m.winterUp||0)-(m.winterGross||0)+(m.winterDues||0);   // Public Order band Upkeep +X (Impoverished), already in winterUp (Dec 14 2026)
        if(pu>0){const ps=poUpkeepMod(S.po||0,S).src.filter(s=>/\s\+\d/.test(s)).map(s=>s.replace(/\s+\+\d.*$/,"")).join(", ");cost.push([UPKEEP()+" +X"+(ps?" ("+ps+")":""),-pu]);}}
      if(m.winterArmyGross)cost.push(["Armies ×"+S.armies.length+" (Winter)",-m.winterArmyGross]);if(m.winterArmyGross!==m.winterArmy)cost.push([SUPPLY()+" ±X",m.winterArmyGross-m.winterArmy]);}}
  const dc=declineGold(S,tTurn()+(sea!==curSeason()?1:0));if(dc)cost.push(["Decline"+(declineArmies(S)?" (Armies ×"+declineArmies(S)+")":""),-dc]);
  return {inc,cost,sea,net:seasonBase(m,sea)+sa+tx+tr-dc};});}
const gbV=v=>(v>0?"+":v<0?"\u2212":"")+Math.abs(v).toLocaleString();
// Treasury figure in the Ledger header + the Gold log (also after typing / ± buttons, which don't re-render)
function treasLive(){const ts=document.getElementById("treasS");if(ts){const tv=+S.treasury||0;ts.textContent=tv.toLocaleString();ts.className="n"+(tv<0?" neg":"");}renderGlog();}
// compact gold for tight cells: 4,500 → +4.5k
function fmtK(n){n=Math.round(+n||0);const a=Math.abs(n);if(a<1000)return fmt(n);const k=(a/1000).toFixed(a%1000?1:0).replace(/\.0$/,"");return (n<0?"\u2212":"+")+k+"k";}
// Gold log: this board's Treasury changes, newest first, grouped by turn
function renderGlog(){const box=document.getElementById("glog");if(!box)return;const L=(S.glog||[]).slice().reverse(),sum=document.getElementById("glogS");
  if(sum)sum.textContent=L.length?L.length+" entries":"";
  if(!L.length){box.innerHTML='<div class="note">No Treasury changes yet.</div>';return;}
  let h="",t=null;L.forEach(e=>{if(e.t!==t){t=e.t;const tin=L.filter(x=>x.t===t&&x.d>0).reduce((a,x)=>a+x.d,0),tout=L.filter(x=>x.t===t&&x.d<0).reduce((a,x)=>a+x.d,0);
      h+='<div class="glt">Turn '+t+(e.s?' · '+esc(e.s):'')+'<span class="note">in '+fmt(tin)+' · out '+fmt(tout)+'</span></div>';}
    h+='<div class="kv glr"><span class="k">'+esc(e.why||"")+'</span><span class="val '+(e.d<0?"neg":"pos")+'">'+fmt(e.d)+'</span><span class="val note">'+(+e.bal||0).toLocaleString()+'</span></div>';});
  box.innerHTML=h;}
function goldBreakHTML(g){const row=([k,v])=>'<div class="kv"><span class="k">'+esc(k)+'</span><span class="val '+(v<0?"neg":"pos")+'">'+gbV(v)+'</span></div>';
  return '<div class="lbl">INCOME · '+esc(g.sea)+'</div>'+(g.inc.length?g.inc.map(row).join(""):'<div class="note">none</div>')+
    '<div class="lbl">COSTS</div>'+(g.cost.length?g.cost.map(row).join(""):'<div class="note">none</div>')+
    '<div class="kv tot"><span class="k">Net</span><span class="val '+(g.net<0?"neg":"pos")+'">'+gbV(g.net)+'</span></div>';}
function goldBreakTxt(g){return ["Gold "+g.sea+": net "+gbV(g.net)].concat(g.inc.map(([k,v])=>"  "+k+" "+gbV(v))).concat(g.cost.map(([k,v])=>"  "+k+" "+gbV(v))).join("\n");}
function seasonNet(b,season){const m=boardMetrics(b),sea=season||curSeason(),sa=((m.seasonAdd||{})[sea]||0)+seasonDblGold(b,sea),tx=sea==="Winter"?winterTax(b).total:0,tr=tradeIncome(b,sea).total;
  const dc=declineGold(b,tTurn()+(sea!==curSeason()?1:0));   // Decline: this turn's Upkeep + Supply per Army (next Season = next turn)
  const E=seasonEcon(),bill=!!E&&sea===E.bill_season,dr=declineRow(tTurn()+(sea!==curSeason()?1:0)),dsup=dr?declineSupplyGold(b,dr):0;
  // Dec 17 2026: the parts the ledger names apart (empEconomy): the Winter bill's Supply and Upkeep, the Decline's Supply
  const bs=seasonBase(m,sea);return {net:bs+sa+tx+tr-dc,base:bs,seasonal:sa,tax:tx,trade:tr,decline:dc,declineSupply:dsup,supply:bill?(m.winterArmy||0):0,upkeep:bill?(m.winterUp||0):0,m};}
// ---- Decline (renown_data_d10.py DECLINE / DECLINE_TABLE, Dec 4 2026): each Empire Phase of a listed turn, every player gains its
// Doubt, pays its Upkeep once and its Supply once per Army held (on top of the Winter bill)
// Dec 5 2026 (designer): the Decline begins with the Era whose unlocks name it (Collapse). D.collapseT = the first turn of that Era;
// DECLINE_TABLE rows are turns of the Decline, 1 = the turn after it (syncCollapse runs whenever Renown changes)
function declineEra(){return Object.keys(ERAS).find(e=>/Decline/i.test(ERAS[e].unlocks||""))||null;}
function syncCollapse(firstT){const e=declineEra();if(!e)return;
  if((D.renown||1)>=(+ERAS[e].renown||Infinity)){if(D.collapseT==null)D.collapseT=firstT;}else delete D.collapseT;}
function declineTurn(t){if(D.collapseT==null||!+RC.DECLINE)return 0;const n=(t==null?tTurn():t)-(+D.collapseT)+(+RC.DECLINE_FROM_COLLAPSE?1:0);return n>=1?n:0;}   // DECLINE_FROM_COLLAPSE (Dec 15 2026): turn 1 is the Collapse turn itself
function declineRow(t){if(!+RC.DECLINE)return null;const n=declineTurn(t);return n?(RC.DECLINE_TABLE||{})[String(n)]||null:null;}
function declineArmies(b){return ((b||{}).armies||[]).filter(a=>(+a.count||0)>0).length;}
// Decline Supply per Army, less that Army's Supply -X surplus (Dec 18 2026, designer: Supply -X beyond an Army's own Supply offsets its Decline Supply)
function declineSupplyGold(b,r){if(!r)return 0;const per=+r.supply||0,n=declineArmies(b);if(!per||!n)return 0;const sur=(boardMetrics(b)||{}).supplySurplus||[];
  let t=0;for(let i=0;i<n;i++)t+=Math.max(0,per-(+sur[i]||0));return t;}
function declineGold(b,t){const r=declineRow(t);return r?(+r.upkeep||0)+declineSupplyGold(b,r):0;}
// ---- Seasonal economy (renown_data_d10.py SEASONAL_ECONOMY; DATA.seasonEcon): always on when the data has it. Without it (an older
// data file), every function below passes straight through to the per-turn economy.
function seasonEcon(){return DATA.seasonEcon||null;}   // Nov 27 2026: the seasonal economy is the only economy (no Setup toggle)
// this Season's Seasonal Yields (metrics from calcMetrics / boardMetrics). Per-turn: the net every turn. Seasonal: Holding,
// Infrastructure and Wonder gold (+X and scaling, as written) in holding_season; the Winter values in bill_season (Holding /
// Infrastructure / Wonder Upkeep less Upkeep -X once, and each Army's Winter Supply less its Supply -X); nothing otherwise.
function seasonBase(m,sea){const E=seasonEcon();if(!E)return m.baseNet!=null?m.baseNet:m.net;
  return (sea===E.holding_season?(m.gold||0)+(m.scale||0):0)-(sea===E.bill_season?(m.winterUp||0)+(m.winterArmy||0):0);}
// a year's Seasonal Yields per turn (the AI's books: what pieces cost or earn on average, not this Season's swing)
function yearBase(b){if(!seasonEcon())return seasonNet(b).base;const m=boardMetrics(b);return (SEAS_ORDER.reduce((t,s)=>t+seasonBase(m,s),0)+winterTax(b).total)/(SEAS_ORDER.length||1);}   // the tax its Settlements' Upkeep comes out of
// Setup → turn 1: the seasonal economy's start_season, and its start_phase (Works / Diplomacy names accepted); returns the phase to open on, or null
function seasonStart(){const E=seasonEcon();if(!E)return null;if(E.start_season&&SEAS[E.start_season])D.season=E.start_season;
  const ph=String(E.start_phase||"").toLowerCase(),map={works:"council",diplomacy:springWorksDiplo()?"council":"envoy"};return E.start_phase?(map[ph]||ph):null;}
// Season text: the seasonal economy's wording while it is on
function seaFx(s){const E=seasonEcon(),t=(E&&(E.effects||{})[s])||((SEAS[s]||{}).effect)||"";
  return s===curSeason()&&eraRec().diplomacy_agreements===0?t.replace(/Diplomacy Phase\.?\s*/,""):t;}   // no Diplomacy Phase in the Founding Era
// metrics for any board (used by dashboards)
// direct gold income from active Husbandry Holdings (SEASONS: "<Type> Income is doubled")
function husbandryGoldFor(b,sea){const t=SEASON_DBL_TYPE(sea);if(!t)return 0;return withBoard(b,()=>{let g=0;const earned=SIMPLE?{}:computeEarned(new Set(Object.keys(PC))).earned;
  Object.keys(PC).forEach(n=>{const r=R[n]||{};if(r.type!==t)return;const eat=at=>(at||[]).forEach(a=>{if(a.cat==="gold"&&a.flat&&!a.season&&!a.scale)g+=a.val*PC[n];});eat(r.innate);if(earned[n])eat(r.mastery);});return g;});}
// SEASONS "Income from Holdings in <Settlement tier>s is doubled" (Fall: Hamlets): each active Holding placed in a Settlement of
// that tier earns its unconditional gold (+X, Innate and earned Mastery) once more; its "Gold +X in <Season>" pays once, as usual (designer,
// Dec 4 2026: the doubling is the Summer value paid again in Fall; was: the Season line twice). Scaling gold (Gold +X per …) repeats too (designer, Dec 4 2026).
// Dec 4 2026: the Season text may open with its Phase ("Works Phase. Income from Holdings in Hamlets is doubled."), so a clause
// matches at the start of the text or of a sentence (the ^ anchor alone missed it: no Fall Hamlet repeat since the phase reform)
function SEASON_DBL_TIER(sea){const m=/(?:^|\.\s+)Income from Holdings in (\w+?)s? (?:(?:are|is) doubled|collected again)/i.exec(((SEAS[sea]||{}).effect)||"");if(!m)return null;
  const t=m[1].charAt(0).toUpperCase()+m[1].slice(1).toLowerCase();return (DATA.settlements||{})[t]?t:null;}
function tierGoldFor(b,sea){const t=SEASON_DBL_TIER(sea);if(!t)return 0;return withBoard(b,()=>{const ce=computeEarned(new Set(Object.keys(PC))),earned=SIMPLE?{}:ce.earned,tc=ce.tc||{};let g=0;
  const nat=Object.keys(PC).filter(n=>NATURAL.has(n)).reduce((a,n)=>a+PC[n],0)+(SIMPLE?S.placed.filter(p=>p.fac&&pActive(p)&&!NATURAL.has(p.name)).length:0);   // counts as calcMetrics
  const hamS=new Set((S.settlements||[]).filter(s=>s.tier==="Hamlet").map(s=>String(s.id))),ham=S.placed.filter(p=>pActive(p)&&!p.fac&&hamS.has(String(p.sid))).length;
  const cnt=s=>s.of==="natural"?nat:s.of==="hamlet"?ham:(tc[cap(s.of)]||0);
  const gAt=at=>(at||[]).reduce((a,x)=>a+(x.cat!=="gold"||x.season?0:x.scale?x.scale.per*cnt(x.scale):x.flat?x.val:0),0);
  (S.placed||[]).forEach(p=>{if(p.fac||!pActive(p)||p.sid==null)return;const st=(S.settlements||[]).find(x=>String(x.id)===String(p.sid));if(!st||st.tier!==t)return;
    const r=R[p.name]||{};g+=gAt(r.innate)+(earned[p.name]&&r.mastery_raw?gAt(r.mastery):0);});return g;});}
function seasonDblGold(b,sea){return husbandryGoldFor(b,sea)+tierGoldFor(b,sea);}
function SEASON_DBL_TYPE(sea){const m=/(?:^|\.\s+)(\w[\w ]*?) Income is doubled/i.exec(((SEAS[sea]||{}).effect)||"");return m?m[1]:null;}
function boardMetrics(b){
  return withBoard(b,()=>{const have=new Set(Object.keys(PC));const {earned,tc}=computeEarned(have);
    const m=calcMetrics(have,earned,tc);
    return {net:m.baseNet,scale:m.scale,up:m.up,winterUp:m.winterUp,winterSett:m.winterSett,winterGross:m.winterGross,duesX:m.duesX,winterArmy:m.winterArmy,gold:m.gold,craft:m.craft,infl:m.infl,inflSrc:m.inflSrc,po:m.faith-m.doubt,faith:m.faith,doubt:m.doubt,doubtL:m.doubtL,netArmy:m.netArmy,armyGross:m.armyGross,supplyPlus:m.supplyPlus,reduce:m.reduce,seasonAdd:m.seasonAdd,supplySurplus:m.supplySurplus};});
}

// ---- Public Order tracker ----
// current band: the deepest band reached from Neutral (values between bands sit in the band nearer Neutral)
function poCurKey(v){const L=Object.keys(PO).map(Number).filter(k=>v<0?(k<=0&&k>=v):(k>=0&&k<=v));return L.length?(v<0?Math.min(...L):Math.max(...L)):null;}
function poBandName(v){const k=poCurKey(v);return k!=null?POB(k):null;}
// Public Order is cumulative in both directions: at +4 bands 1..4 are all active; at −3 bands −1..−3 are all active.
function poActiveKeys(v,b){if(b&&poImmune(b))return [];
  const im=b&&v<0?poBandImmune(b):[];
  return Object.keys(PO).map(Number).filter(k=>v>0?(k>=1&&k<=v):v<0?(k<=-1&&k>=v)&&!im.includes(POB(k)[0]):k===0).sort((a,b)=>Math.abs(a)-Math.abs(b));}
// "Immune <Band>": the one Public Order band that doesn't touch b (Dec 25 2026)
function poBandImmune(b){return anyMatch(b,"immune_po_band").map(x=>x.m[1]);}
function poActiveEffects(v,b){const dbl=poDoubled();return poActiveKeys(v,b).map(k=>POB(k)).filter(x=>x&&!/^no effect$/i.test(x[1]))
  .map(x=>dbl[x[0]]?[x[0],x[1]+" ×2 ("+dbl[x[0]]+")"]:x);}
// Holdings that change Public Order effects: "No longer affected by all Public Order effects" (this board) and
// "<Band>, <Band>, & <Band> effects are doubled for all players" (any player's active Holding).
const PO_IMM=Object.keys(R).filter(n=>!!hitOf("h:"+n,"po_immune"));
const PO_DBL={};Object.keys(R).forEach(n=>{const m=hitOf("h:"+n,"po_band_double");
  if(m)PO_DBL[n]=m[1].split(/\s*(?:,|&|\band\b)\s*/).map(x=>x.trim()).filter(Boolean);});
function poImmune(b){const n=PO_IMM.find(x=>holdsActive(b,x));return n||null;}
function poDoubled(){const out={};Object.keys(PO_DBL).forEach(n=>{const q=(D.players||[]).find(p=>holdsActive(p.board,n));
  if(q)PO_DBL[n].forEach(bn=>out[bn]=n+" · "+q.name);});return out;}
function renderPO(){
  const v=Math.max(PO_MIN,Math.min(PO_MAX,S.po||0));S.po=v;
  set("poVal",v);const band=poBandName(v);
  document.getElementById("poBand").textContent=band?band[0]:"";
  {const bs=document.getElementById("poBandS");if(bs)bs.textContent=band?band[0]:"";const ps=document.getElementById("poS");if(ps){ps.textContent=(v>0?"+":"")+v;ps.className="n"+(v<0?" neg":v>0?" pos":"");}}
  const act=poActiveEffects(v,S),imm=poImmune(S);
  document.getElementById("poEffect").textContent=imm?("no effects — "+imm):act.length?("active ("+act.length+"): "+act.map(b=>b[1]).join(" · ")):"no active effects";
  const on=new Set(poActiveKeys(v,S)), curK=poCurKey(v);
  const lad=document.getElementById("poLadder");
  const ks=Object.keys(PO).map(Number).sort((a,b)=>b-a),near=k=>PO_FULL||Math.abs(k-curK)<=2||(on.has(k)&&k!==0);
  lad.innerHTML=ks.filter(near).map(k=>{const b=POB(k);
    return '<div class="pr'+(on.has(k)?' on '+(k<0?'neg':'pos'):'')+(k===curK?' cur':'')+'"><span class="v">'+(k>0?'+':'')+k+'</span><span>'+esc(b[0])+'</span><span>'+esc(b[1])+'</span></div>';}).join("")+
    (ks.some(k=>!near(k))||PO_FULL?'<div class="more" id="poMore">'+(PO_FULL?'▴ less':'▾ full track')+'</div>':'');
  {const mo=document.getElementById("poMore");if(mo)mo.onclick=()=>{PO_FULL=!PO_FULL;renderPO();};}
}

let PO_FULL=false;
