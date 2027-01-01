// ---- Map-first Realm view (Dec 13 2026, designer) --------------------------------------------------------------------------------
// The map fills the screen under the header; the Realm's parts float over it as panels a player can drag or minimise (kept per
// device). The parts are the classic ones, same ids, so every renderer is shared: "Your move" holds #rlMove + the action dock,
// "Phase" the phase card + Season plate, "Players" the player table (compact; "all columns" widens it), "Log & tools" the drawers.
// Below 1100 px wide, or with "Classic layout" chosen, the classic grid is used.
let MF=(()=>{try{return localStorage.getItem("renown_mf")!=="0";}catch(e){return true;}})();
function mfOn(){return MF&&window.innerWidth>=1100;}
const MF_PANELS=[
  {id:"mfMove",t:"Your move",body:'<div id="rlMove"></div><div id="rlDock"></div><div id="mfSince"></div>'},
  {id:"mfPhase",t:"Phase",body:'<div id="rlPhase"></div><div id="rlSeason"></div>',min:true},
  {id:"mfPlayers",t:"Players",body:'<div id="rlTable"></div>',full:true,minC:true},
  {id:"mfLog",t:"Log & tools",body:'<div id="viewRealm"></div>',min:true},
  {id:"mfDiplo",t:"Diplomacy",body:'<div id="viewDash"></div>',min:true}];   // Dec 13 2026 (designer): the Diplomacy table, opens itself each Diplomacy step
// Dec 13 2026 (designer): the default layout is the designer's own (Your move centre-right; Phase, Players stacked on the right;
// Log & tools open bottom right). The key moved to _st2 so every device starts from it once; moves / sizes are kept from then on.
// Dec 31 2026 (designer): _st3. Your move fills the right side of the board, the map fits beside it; Phase and Log & tools start minimised.
let MF_ST=(()=>{try{return JSON.parse(localStorage.getItem(lkey("renown_mf_st3"))||"{}")||{};}catch(e){return {};}})();
function mfSave(){try{localStorage.setItem(lkey("renown_mf_st3"),JSON.stringify(MF_ST));}catch(e){}}
function mfSt(id){const P=MF_PANELS.find(x=>x.id===id)||{};return MF_ST[id]=MF_ST[id]||{min:!!P.min||(!!P.minC&&typeof mfCompact==="function"&&mfCompact())};}
const MF_RZ=["n","s","e","w","ne","nw","se","sw"];   // resize handles on each panel's edges and corners
function mfTemplate(){
  return '<div class="rl mf"><div class="mf-ribbon" id="mfRibbon"><span class="mf-rgrip" data-mfdrag="mfRibbon" title="drag to move · double-click to put back" aria-hidden="true"></span></div><div class="tb-felt rl-felt" id="rlFelt"><div id="rlBar"></div><div class="tb-map" id="rlMap"></div><div class="rl-herald" id="rlHerald"></div><div id="rlCard"></div></div>'+
    MF_PANELS.map(P=>'<section class="mfp" id="'+P.id+'"><header class="mfh" data-mfdrag="'+P.id+'"><span class="mfg" aria-hidden="true"></span><b>'+P.t+'</b><span class="mfs"></span>'+
      (P.full?'<button data-do="mffull" data-p="'+P.id+'" data-nav="1" class="mfbtn" title="all columns">⇔</button>':'')+
      '<button data-do="mfmin" data-p="'+P.id+'" data-nav="1" class="mfbtn" aria-label="Minimise '+P.t+'" title="Minimise">–</button></header><div class="mfbody">'+P.body+'</div>'+MF_RZ.map(d=>'<i class="mfrz mfrz-'+d+'" data-mfrz="'+d+'" aria-hidden="true"></i>').join("")+'</section>').join("")+
    '<div class="mf-foot" id="mfFoot"><div class="mf-tools"><div class="mf-zoom"><button data-do="mfzoom" data-nav="1" data-z="-1" title="zoom out">−</button><button data-do="mfzoom" data-nav="1" data-z="fit" title="whole map">fit</button><button data-do="mfzoom" data-nav="1" data-z="1" title="zoom in (or scroll on the map)">+</button></div><div class="mf-lens" id="mfLens"></div></div><div class="mf-dock" id="mfDock"></div></div><div id="rlHover" class="rl-hover" hidden></div></div>';}
function mfClassicTemplate(){
  return '<div class="rl"><div class="rl-grid"><div class="rl-main"><div id="rlTable"></div>'+
    '<div class="tb-row" style="gap:6px">'+(window.innerWidth>=1100?'<button data-do="mftog" data-nav="1">Map-first layout</button>':'')+'</div>'+
    '<div class="tb-felt rl-felt" id="rlFelt"><div id="rlBar"></div><div class="tb-map" id="rlMap"></div><div class="ph-z"><button data-do="phz" data-d="-1" data-nav="1" title="zoom out">−</button><button data-do="phz" data-d="1" data-nav="1" title="zoom in">+</button></div><div id="rlSeason"></div><div class="rl-herald" id="rlHerald"></div><div id="rlCard"></div></div>'+
    '<div id="viewRealm"></div></div><div class="rl-side"><div id="rlPhase"></div><div id="rlDock"></div></div></div><div id="rlHover" class="rl-hover" hidden></div></div>';}
// ---- phone (Dec 31 2026, designer): the bar at the bottom has a Map tab. It is the Realm with only the map, from the header down to the bar ----
function phMapSync(){const c=document.body.classList,was=c.contains("ph-map");c.toggle("ph-map",RL_MAP&&(D.view==="table"||!D.view)&&!c.contains("ng-on")&&!(typeof escOn==="function"&&escOn()));if(!was&&c.contains("ph-map")&&window.innerWidth<=700)window.scrollTo(0,0);}
let PH_Z=1;
DO.phz=el=>{const m=document.getElementById("rlMap"),sv=m&&m.querySelector("svg.rmap");if(!sv)return;const was=PH_Z,p=meP()||D.players[D.active];
  PH_Z=Math.max(1,Math.min(5,PH_Z*(+el.dataset.d>0?1.6:1/1.6)));if(PH_Z<1.2)PH_Z=1;
  const r=sv.getBoundingClientRect(),q=m.getBoundingClientRect(),st=p&&(p.board.settlements||[])[0],k=INSP||(st&&settHex(p,st)),c=was===1&&k&&m.querySelector('[data-cell="'+k+'"]'),e=c&&c.getBoundingClientRect();
  const fx=((e?e.left+e.width/2:q.left+q.width/2)-r.left)/r.width,fy=((e?e.top+e.height/2:q.top+q.height/2)-r.top)/r.height;   // what stays in the middle: the open hex, else your first Settlement, else where you are
  m.style.setProperty("--phz",PH_Z);m.scrollLeft=fx*m.scrollWidth-m.clientWidth/2;m.scrollTop=fy*m.scrollHeight-m.clientHeight/2;};
// place each panel where this device left it (clamped to the window), else where the stylesheet puts it
function mfPlace(host){MF_PANELS.forEach(P=>{const el=host.querySelector("#"+P.id),s=mfSt(P.id);if(!el)return;
  el.classList.toggle("min",!!s.min);el.classList.toggle("full",!!s.full);
  if(s.x!=null&&s.y!=null){const w=el.offsetWidth||300,top0=mfTop();
    el.style.left=Math.max(0,Math.min(s.x,window.innerWidth-Math.min(w,120)))+"px";el.style.top=Math.max(top0,Math.min(s.y,window.innerHeight-40))+"px";
    el.style.right="auto";el.style.bottom="auto";el.style.transform="none";}
  if(s.w&&s.h){el.style.width=Math.min(s.w,innerWidth-10)+"px";el.style.height=Math.min(s.h,innerHeight-mfTop()-10)+"px";el.style.maxHeight="none";}
  else{el.style.width="";el.style.height="";el.style.maxHeight="";}});}
function mfRibbonPlace(){const rib=document.getElementById("mfRibbon");if(!rib)return;const s=MF_ST.mfRibbon;
  if(s&&s.x!=null){rib.style.left=Math.max(0,Math.min(s.x,innerWidth-160))+"px";rib.style.top=Math.max(mfTop(),Math.min(s.y,innerHeight-40))+"px";rib.classList.add("moved");}
  else{rib.style.left="";rib.style.top="";rib.classList.remove("moved");}
  document.documentElement.style.setProperty("--ribh",rib.classList.contains("moved")?"0px":rib.offsetHeight+"px");}
// ---- the left column (Dec 31 2026, designer): the turn box, the click card, and the tools under it. It is as wide as the room a full-height
// map leaves beside it, within limits; with less room than that the whole map ("fit") is drawn a little smaller, so nothing lies over it ----
function mfColFit(){const felt=document.getElementById("rlFelt"),R=document.documentElement.style;if(!felt||!mfOn())return;
  const sv=felt.querySelector("svg.rmap:not(.rmap-open)"),vb=sv&&sv.viewBox.baseVal,W=felt.clientWidth,H=felt.clientHeight;if(!W||!H)return;
  const free=vb&&vb.width?W-H*vb.width/vb.height:W/3,w=Math.round(Math.max(Math.min(336,W*.36),Math.min(540,free-22)));
  R.setProperty("--lcol",w+"px");R.setProperty("--lres",(w+22)+"px");
  const ft=document.getElementById("mfFoot");if(ft)R.setProperty("--footh",ft.offsetHeight+"px");}
function mfColWatch(){if(typeof ResizeObserver==="undefined")return;["rlFelt","mfFoot"].forEach(id=>{const el=document.getElementById(id);if(el&&!el._colRO){el._colRO=new ResizeObserver(mfColFit);el._colRO.observe(el);}});}
// Your move where the stylesheet puts it is a column down the right side: the map ends where it begins
function mfDockW(){const el=document.getElementById("mfMove"),s=MF_ST.mfMove||{},w=el&&!s.min&&s.x==null&&getComputedStyle(el).display!=="none"?el.offsetWidth:0,R=document.documentElement;
  document.body.classList.toggle("insp-on",!!document.getElementById("inspPanel")&&(MF_ST.mfPlayers||{}).x==null&&(MF_ST.inspPanel||{}).x==null);   // Players steps aside for the inspect card
  mfColFit();mfColWatch();
  document.body.classList.toggle("mv-ph",[...(el?el.querySelectorAll('#rlMove [data-do="phase"],#rlMove [data-do="endturn"]'):[])].some(b=>b.offsetParent));   // Your move has the next-phase button: the turn box needs none
  if(R.style.getPropertyValue("--mvw")===w+"px")return;R.style.setProperty("--mvw",w+"px");setTimeout(renderTable,0);}
function mfDocked(){return mfOn()&&(MF_ST.mfMove||{}).x==null;}
function mfTop(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tbh"))||0;}
let MF_HOT="";
function mfAfter(host){document.body.classList.toggle("mf-on",mfOn());document.body.classList.toggle("mf-nodiplo",!mods().diplomacy);mfChrome();if(!host._mf)return;inspPlace();
  const dock=host.querySelector("#rlDock"),now=[...(dock?dock.querySelectorAll(".dock.now > .dk-h, details.dock.now > summary"):[])].map(e=>e.textContent.replace(/\s+/g," ").trim()).filter(Boolean);
  const mv=host.querySelector("#mfMove");if(mv){mv.classList.toggle("hot",now.length>0);
    const sub=mv.querySelector(".mfs");if(sub)sub.textContent=now.length?now[0]+(now.length>1?" +"+(now.length-1):""):"";
    const key=now.join("|");if(key&&key!==MF_HOT&&mfSt("mfMove").min){mfSt("mfMove").min=false;mfSave();mv.classList.remove("min");}MF_HOT=key;}
  const dk=host.querySelector("#mfDock");if(dk){const h=MF_PANELS.filter(P=>mfSt(P.id).min).map(P=>'<button data-do="mfrestore" data-p="'+P.id+'" data-nav="1" class="mfchip'+(P.id==="mfMove"&&now.length?' hot':'')+'">'+P.t+'<span class="up"> ▴</span></button>').join("")+
    '<details class="mf-view"><summary class="mfchip">View<span class="up"> ▴</span></summary><div><button data-do="mftog" data-nav="1" class="mfchip">Classic layout</button>'+mfDockExtra()+'</div></details>';patch(dk,h);}
  mfUpgrades(host,now);mfDockW();}
DO.mfmin=el=>{const id=el.dataset.p,s=mfSt(id);s.min=true;mfSave();const p=document.getElementById(id);if(p)p.classList.add("min");renderTable();};
DO.mfrestore=el=>{const id=el.dataset.p,s=mfSt(id);s.min=false;mfSave();const p=document.getElementById(id);if(p)p.classList.remove("min");renderTable();};
DO.mffull=el=>{const id=el.dataset.p,s=mfSt(id);s.full=!s.full;delete s.w;delete s.h;mfSave();const q=document.getElementById(id);if(q){q.style.width="";q.style.height="";q.style.maxHeight="";}const p=document.getElementById(id);if(p)p.classList.toggle("full",s.full);};
DO.mftog=()=>{MF=!MF;try{localStorage.setItem("renown_mf",MF?"1":"0");}catch(e){}renderTable();};
// drag a panel by its header
let MF_DRAG=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("[data-mfdrag]");if(!h||e.target.closest("button,select,input,a")||e.button!==0)return;
  const p=document.getElementById(h.dataset.mfdrag);if(!p)return;const r=p.getBoundingClientRect();
  MF_DRAG={p,id:p.id,dx:e.clientX-r.left,dy:e.clientY-r.top};p.classList.add("drag");try{h.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
document.addEventListener("pointermove",e=>{if(!MF_DRAG)return;const {p,dx,dy}=MF_DRAG,w=p.offsetWidth;if(MF_DRAG.id==="inspPanel")p.style.position="fixed";
  const x=Math.max(0,Math.min(e.clientX-dx,window.innerWidth-Math.min(w,120))),y=Math.max(mfTop(),Math.min(e.clientY-dy,window.innerHeight-40));
  p.style.left=x+"px";p.style.top=y+"px";p.style.right="auto";p.style.bottom="auto";p.style.transform="none";MF_DRAG.x=x;MF_DRAG.y=y;});
document.addEventListener("pointerup",()=>{if(!MF_DRAG)return;const {p,id,x,y}=MF_DRAG;p.classList.remove("drag");
  if(x!=null){const s=mfSt(id);s.x=x;s.y=y;mfSave();if(id==="mfRibbon")mfRibbonPlace();if(id==="mfMove")mfDockW();}MF_DRAG=null;});
// a click on a panel brings it to the front
document.addEventListener("pointerdown",e=>{const p=e.target.closest&&e.target.closest(".mfp,#mfRibbon");if(!p)return;document.querySelectorAll(".mfp.front,#mfRibbon.front").forEach(x=>x!==p&&x.classList.remove("front"));p.classList.add("front");},true);
{let t=null;window.addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>{const host=document.getElementById("viewTable");if(!host)return;
  if(host.querySelector(".rl")&&!!host._mf!==mfOn())renderTable();else if(host._mf){mfPlace(host);mfDockW();}document.body.classList.toggle("mf-on",mfOn());},150);});}

// ---- a Settlement's Holdings, Ward by Ward: each chain from its root along the Holdings built onto it (the inspect card) ----
// a Holding's color: the Domain of the highest Standing it needs (ties: the first listed), as in the Reference tree. The data's groups aren't shown (Dec 28 2026, designer)
const HOLD_COL={"No Standing":"#7cb37f",Prowess:"#c0463d",Cunning:"#8d8d9c",Piety:"#d4b23a",Industry:"#4a7fc0","Any Domain":"#b58bd6"};
function holdCat(n){const u=String((R[n]||{}).unlock_raw||"");let best="",bk=-1;
  for(const m of u.matchAll(/(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)/g)){const k=ST_ORDER.indexOf(m[1]);if(k>bk){bk=k;best=m[2];}}
  return best||(/\d\s+(?:Rising|Established|Sovereign)/.test(u)?"Any Domain":"No Standing");}
function holdCol(n){return HOLD_COL[holdCat(n)];}
function holdTag(n){return [(R[n]||{}).monument?"Monument":"",NATURAL.has(n)?"Natural":""].filter(Boolean).join(" · ");}
function holdNeed(n){const u=String((R[n]||{}).unlock_raw||"").trim();return /^[-\u2014]?$/.test(u)?"":u;}
function holdCmp(a,b){const O=Object.keys(HOLD_COL),d=x=>window.dispName?dispName(x):x;return O.indexOf(holdCat(a))-O.indexOf(holdCat(b))||d(a).localeCompare(d(b));}
function holdLegend(ds){return Object.keys(HOLD_COL).filter(d=>!ds||ds.includes(d)).map(d=>'<span style="--gc:'+HOLD_COL[d]+'"><i></i>'+d+'</span>').join("");}
function settChains(p,s){const L=(p.board.placed||[]).filter(q=>String(q.sid)===String(s.id)&&!q.fac),names=new Set(L.map(q=>q.name));
  const kids=n=>L.filter(q=>q.rideOn===n),roots=L.filter(q=>!q.rideOn||!names.has(q.rideOn)),out=[];
  for(let i=0;i<roots.length&&i<60;i++){const ch=[];let cur=roots[i],g=0;while(cur&&g++<30){ch.push(cur);const k=kids(cur.name);cur=k[0];k.slice(1).forEach(x=>roots.push(x));}out.push(ch);}   // a branch (two Holdings built on one) is its own chain
  return out;}
function holdChipHTML(q,pid){const r=R[q.name]||{};
  return '<span class="hchip" role="button" tabindex="0" data-nav="1" data-hold="'+esc(pid+"|"+q.id)+'" style="--gc:'+holdCol(q.name)+'" title="'+esc([holdTag(q.name),holdNeed(q.name),r.innate_raw].filter(Boolean).join(" · "))+'"><i></i>'+esc(q.name)+(r.monument?' ◆':'')+
    (q.bt>0?' <span class="note">Build '+q.bt+'</span>':q.dmg>0?' <span class="neg">Damaged</span>':'')+'</span>';}
function settChainsHTML(p,s){const C=settChains(p,s);if(!C.length)return '<div class="note">no Holdings</div>';
  return C.map((ch,i)=>'<div class="hchain"><span class="note">'+(i+1)+'</span>'+ch.map(q=>holdChipHTML(q,p.id)).join('<span class="hsep">›</span>')+'</div>').join("")+
    '<div class="hlegend">'+holdLegend(C.flat().map(q=>holdCat(q.name)))+'</div>';}

// ---- the header's resource strip as icons in map-first (the label moves to the hover; the hover text is unchanged) ----
const HUD_ICON={
  gold:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  infl:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15 L13 3 L15 5 L5 15 Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  env:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><rect x="3" y="2" width="12" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 7h6M6 11h6" stroke="currentColor" stroke-width="1.5"/></svg>',
  po:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2 L15 4 V9 C15 13 12 15 9 16 C6 15 3 13 3 9 V4 Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  craft:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 14 L11 7 M9 3 h6 v4 h-6 z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  armies:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 16 V2 M4 3 h10 l-3 3 3 3 H4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  setts:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9 L9 3 L15 9 V15 H3 Z M7 15 V11 H11 V15" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  edicts:'<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2 L11 7 L16 7 L12 10 L13.5 15 L9 12 L4.5 15 L6 10 L2 7 L7 7 Z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'};

// the card pixel icons (card_icons.py) replace the line icons; Edicts, Armies, Settlements, Renown and Public Order picked Dec 13 2026
function hudIconsFromData(){const I=DATA.icons||{};[["gold","gold"],["infl","influence"],["po","public_order"],["craft","craft"],["env","edict"],["armies","army"],["setts","settlement"],["edicts","renown"],["extort","extort"]].forEach(([k,n])=>{if(I[n])HUD_ICON[k]=I[n];});}
hudIconsFromData();   // Dec 15 2026: a function, so the Atlas map style can swap the icon set (61_atlas.js)
function domIcon(d){return (DATA.icons||{})[d]||"";}

// ---- the turn ribbon (Turn, Season, Era, Host, phase and its steps) and the resource strip float over the map in map-first ----
function mfChromeHome(){const tb=document.getElementById("topbar");if(!tb)return;["turnStrip","hud"].forEach(id=>{const el=document.getElementById(id);if(el&&el.parentElement!==tb)tb.appendChild(el);});}
function mfChrome(){const rib=document.getElementById("mfRibbon"),want=!!rib&&mfOn()&&document.body.dataset.view==="table";
  if(!want){mfChromeHome();return;}
  ["turnStrip","hud"].forEach(id=>{const el=document.getElementById(id);if(el&&el.parentElement!==rib)rib.appendChild(el);});
  if(!rib._ro&&typeof ResizeObserver!=="undefined"){rib._ro=new ResizeObserver(()=>document.documentElement.style.setProperty("--ribh",rib.classList.contains("moved")?"0px":rib.offsetHeight+"px"));rib._ro.observe(rib);}
  mfRibbonPlace();}
// the step of this phase the table is on (index into DATA.phaseSteps[phase]); -1 when the phase has no tracked steps
function phaseStepIdx(){if(tPhase()!=="envoy"||!TB().phaseTs)return -1;let R;try{R=tSim();}catch(e){return -1;}
  if(R.spring)return -1;
  const N=((DATA.phaseSteps||{}).envoy||[]).map(s=>s[0]),at=re=>N.findIndex(x=>re.test(x));   // by name: the rules list five steps now, not six
  if(R.waiting==="declare"||R.waiting==="tie")return at(/^issue/i);
  if(R.waiting==="diplomacy")return at(/diplomacy|forum/i);
  return {intrigue:at(/^intrigue/i),vote:at(/^vote/i),tally:at(/^tally/i),resolve:at(/^resolve/i)}[R.stage]??(R.done?N.length-1:-1);}

// a vote or a submit redraws the table, not the ribbon: move the ribbon's step mark along with it
function markPhaseStep(){const nw=document.querySelector("#turnStrip .ts-now"),L=document.querySelectorAll("#turnStrip .ts-step");if(!nw)return;const cs=phaseStepIdx(),st=((DATA.phaseSteps||{})[tPhase()]||[])[cs],t=st?window.dispName?dispName(st[0]):st[0]:"";if(nw.textContent!==t)nw.textContent=t;L.forEach((e,k)=>{e.classList.toggle("on",k===cs);e.classList.toggle("done",cs>k);});}

// ---- Eras: what the next one changes and how many turns away it is (the Season count rises by renownPerTurn each turn) ----
function eraNext(key){if(key==="cities"&&RC.ERA_REWORK)return null;const L=Object.keys(ERAS).sort((a,b)=>ERAS[a].renown-ERAS[b].renown),cur=currentEra(),i=L.indexOf(cur);
  for(let j=i+1;j<L.length;j++){const d=(+ERAS[L[j]][key]||0)-(+ERAS[cur][key]||0);if(!d)continue;
    const per=+(DATA.renownPerTurn??1)||1,n=Math.max(1,Math.ceil((ERAS[L[j]].renown-(D.renown||1))/per));return {era:L[j],d,turns:n};}
  return null;}
function eraNextTxt(key){const x=eraNext(key);return x?(x.d>0?"+":"")+x.d+" in "+x.turns+" turn"+(x.turns===1?"":"s")+" ("+x.era+" Era)":"";}


// ---- a Holding's card: click a Holding chip (or a name under Builds into) — what it is, what it does, its state ----
function holdCardHTML(p,q,name,bodyOnly){const n=q?q.name:name,r=R[n];if(!r)return "";const c=holdCol(n);
  const lines=t=>String(t||"").split(/;\s*/).filter(Boolean).map(x=>'<div>'+kwify(x)+'</div>').join("");
  let earned=null;if(p&&q&&r.mastery_raw){try{earned=q.fac||withBoard(p.board,()=>!!computeEarned(new Set(Object.keys(PC))).earned[n]);}catch(e){}}
  const st=q&&p?settById(p,q.sid):null,chip=x=>'<span class="hchip" role="button" tabindex="0" data-nav="1" data-holdn="'+esc(x)+'" style="--gc:'+holdCol(x)+'"><i></i>'+esc(x)+((R[x]||{}).monument?' ◆':'')+'</span>';
  const cost=[r.build_cost?(+r.build_cost).toLocaleString()+" gold":"",r.build_time?"Build Timer "+r.build_time:"",r.upkeep?"Upkeep "+(+r.upkeep).toLocaleString():""].filter(Boolean).join(" · ");
  const dm=q&&q.dmg>0?(q.dmgBy?(q.dmgBy.act||"")+(q.dmgBy.t?" (turn "+q.dmgBy.t+")":""):""):"";
  return (bodyOnly?'':'<div class="hp-h" style="border-left:4px solid '+c+';padding-left:8px"><b>'+esc(n)+'</b> <span class="note">'+holdTag(n)+'</span>'+
      '<button class="tb-mini" data-holdx="1" data-nav="1">✕</button></div>')+'<div class="hp-body hold-c">'+
    (q?(bodyOnly?'':'<div class="note">'+esc(p.name)+(st?' · '+esc(st.name||"")+'':'')+(q.rideOn?' · built on '+esc(q.rideOn):'')+'</div>')+
      (q.bt>0?'<div><b>Build Timer '+q.bt+'</b></div>':'')+(q.dmg>0?'<div class="neg"><b>Damaged</b>'+(dm?' · '+esc(dm):'')+'</div>':''):'')+
    '<div class="lbl">Innate</div>'+(r.innate_raw?lines(r.innate_raw):'<div class="note">—</div>')+
    (r.mastery_raw?'<div class="lbl">Mastery'+(earned===true?' <b class="pos">✓</b>':earned===false?' <b class="neg">✗</b>':'')+'</div>'+lines(r.mastery_raw)+(r.mreq_raw?'<div class="note">needs '+kwify(r.mreq_raw)+'</div>':''):'')+
    (r.unlock_raw&&r.unlock_raw!=="-"?'<div class="lbl">Unlock</div><div>'+kwify(r.unlock_raw)+'</div>':'')+
    (cost?'<div class="lbl">Cost</div><div>'+esc(cost)+'</div>':'')+
    (r.terrain&&r.terrain.length?'<div class="lbl">Terrain</div><div>'+esc(r.terrain.join(", "))+'</div>':'')+
    ((r.builds_into||[]).length?'<div class="lbl">Builds into</div><div class="hchain">'+r.builds_into.map(chip).join("")+'</div>':'')+'</div>';}
function holdPopShow(html,anchor){let pop=document.getElementById("holdPop");if(!pop){pop=document.createElement("div");pop.id="holdPop";pop.className="hudpop holdpop";document.body.appendChild(pop);}
  if(!html){pop.hidden=true;return;}pop.innerHTML=html;pop.hidden=false;
  const r=anchor.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;let x=r.right+8,y=r.top-8;
  if(x+w>innerWidth-8)x=Math.max(8,r.left-w-8);if(y+h>innerHeight-8)y=Math.max(8,innerHeight-h-8);pop.style.left=x+"px";pop.style.top=y+"px";}
document.addEventListener("click",e=>{const a=e.target.closest("[data-hold],[data-holdn]");
  if(a){e.preventDefault();e.stopPropagation();let html="";
    // clicking the Holding that opened the card closes it (designer, Dec 14 2026)
    const src=a.dataset.hold?"h:"+a.dataset.hold:"n:"+a.dataset.holdn,cur=document.getElementById("holdPop");
    if(cur&&!cur.hidden&&cur.dataset.src===src&&!a.closest("#holdPop")){cur.hidden=true;return;}
    if(a.dataset.hold){const [pid,qid]=a.dataset.hold.split("|"),p=pById(pid),q=p&&(p.board.placed||[]).find(x=>String(x.id)===qid&&String(x.sid)!=null);html=q?holdCardHTML(p,q):"";}
    else html=holdCardHTML(null,null,a.dataset.holdn);
    holdPopShow(html,a.closest("#holdPop")?document.getElementById("holdPop"):a);document.getElementById("holdPop").dataset.src=src;return;}
  const pop=document.getElementById("holdPop");if(pop&&!pop.hidden&&(!e.target.closest("#holdPop")||e.target.closest("[data-holdx]")))pop.hidden=true;},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const pop=document.getElementById("holdPop");if(pop&&!pop.hidden){pop.hidden=true;e.stopImmediatePropagation();}}});

// ---- map zoom in map-first: the wheel zooms about the pointer, − / fit / + on the map; the middle button drags the map from any zoom, the left
// one when zoomed. Zoomed or moved, the map sits wherever it was put (MAPZ.cx, cy: the spot of the map at the middle of the view, 0 to 1), past
// its own edges too, until "fit" (Dec 29 2026, designer: "such that the board isn't always centered") ----
const MAP_KEEP=90;   // px of the map that stay in view however far it is dragged
function mapPut(){const box=document.getElementById("rlMap"),sv=box&&box.querySelector("svg.rmap");if(!sv||sv.classList.contains("rmap-open"))return;
  if(MAPZ.fit||!document.getElementById("viewTable")._mf){if(sv.style.position){sv.style.position=sv.style.left=sv.style.top="";}return;}
  const w=box.clientWidth,h=box.clientHeight,W=+sv.getAttribute("width"),H=+sv.getAttribute("height"),lim=(c,v,M)=>{const r=Math.max(0,(v/2-Math.min(MAP_KEEP,M))/M);return Math.max(-r,Math.min(1+r,c));};
  if(!Number.isFinite(MAPZ.cx)||!Number.isFinite(MAPZ.cy))MAPZ.cx=MAPZ.cy=.5;
  if(w&&h){MAPZ.cx=lim(MAPZ.cx,w,W);MAPZ.cy=lim(MAPZ.cy,h,H);}
  sv.style.position="absolute";sv.style.left="calc(50% - "+(MAPZ.cx*W).toFixed(1)+"px)";sv.style.top="calc(50% - "+(MAPZ.cy*H).toFixed(1)+"px)";}
// where the map is on screen now: its scale, its top left corner, the view, and the scale "fit" gives
function mapView(){const box=document.getElementById("rlMap"),sv=box&&box.querySelector("svg.rmap");if(!sv||sv.classList.contains("rmap-open"))return null;
  const vb=sv.viewBox.baseVal,br=box.getBoundingClientRect(),sr=sv.getBoundingClientRect();let s,ox=sr.left,oy=sr.top;
  if(MAPZ.fit){s=Math.min(sr.width/vb.width,sr.height/vb.height);if(mfDocked())ox=sr.right-vb.width*s;oy=sr.top+(sr.height-vb.height*s)/2;}else s=sr.width/vb.width;
  return {box,vb,br,s,ox,oy,mid:[br.left+br.width/2,br.top+br.height/2],fitS:Math.min((br.width-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lres"))||0))/vb.width,br.height/vb.height)};}
function mfZoomAt(dir,cx,cy){const v=mapView();if(!v)return;const {vb,s,fitS,mid}=v;if(cx==null)[cx,cy]=mid;
  const mx=(cx-v.ox)/s,my=(cy-v.oy)/s,ns=dir==="fit"?0:s*(Math.abs(dir)<1?(dir>0?1+dir:1/(1-dir)):(dir>0?1.25:0.8));
  const cross=!MAPZ.free&&((s<fitS*.98&&ns>fitS*1.02)||(s>fitS*1.02&&ns<fitS*.98));   // zooming past fit stops on it once; below fit the map shrinks inside a margin (Dec 15 2026). Not once it has been dragged
  if(dir==="fit"||cross||!MAPZ.free&&Math.abs(ns/fitS-1)<=.02){MAPZ.fit=true;MAPZ.free=false;}
  else{MAPZ.fit=false;MAPZ.z=Math.max(Math.round(fitS*30)/100,Math.min(4,Math.round(ns*100)/100));MAPZ.cx=(mx+(mid[0]-cx)/MAPZ.z)/vb.width;MAPZ.cy=(my+(mid[1]-cy)/MAPZ.z)/vb.height;}
  render();mapzSave();}
{let acc=0,t=0;document.addEventListener("wheel",e=>{if(!document.body.classList.contains("mf-on")||document.body.dataset.view!=="table")return;
  const box=e.target.closest&&e.target.closest("#rlMap");if(!box)return;e.preventDefault();acc+=e.deltaY;const now=Date.now();if(now-t<90&&Math.abs(acc)<100)return;
  t=now;const d=acc<0?0.15:-0.15;acc=0;mfZoomAt(d,e.clientX,e.clientY);},{passive:false});}
{let P=null;const onMap=e=>document.body.classList.contains("mf-on")&&e.target.closest&&e.target.closest("#rlMap");
  document.addEventListener("pointerdown",e=>{if(P||(e.button!==1&&(e.button!==0||MAPZ.fit)))return;const box=onMap(e);if(!box||!mapView())return;
    P={box,b:e.button,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};if(P.b===1)try{box.setPointerCapture(e.pointerId);}catch(_){}});
  document.addEventListener("mousedown",e=>{if(e.button===1&&onMap(e))e.preventDefault();});   // no browser auto-scroll under the middle button
  document.addEventListener("pointermove",e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;
    if(!P.moved){if(Math.hypot(dx,dy)<(P.b===1?3:5))return;const v=mapView();if(!v){P=null;return;}
      const cx=(v.mid[0]-v.ox)/v.s/v.vb.width,cy=(v.mid[1]-v.oy)/v.s/v.vb.height;P.moved=true;MAPZ.free=true;MAPZ.cx=cx;MAPZ.cy=cy;
      if(MAPZ.fit){MAPZ.fit=false;MAPZ.z=v.s;render();}   // from "fit": the same size, now free to move
      P.cx=cx;P.cy=cy;P.W=v.vb.width*v.s;P.H=v.vb.height*v.s;P.box.classList.add("panning");}
    MAPZ.cx=P.cx-dx/P.W;MAPZ.cy=P.cy-dy/P.H;mapPut();});
  const end=e=>{if(!P||e.pointerId!==P.id)return;const was=P.moved,b=P.b;P.box.classList.remove("panning");P=null;if(!was)return;mapzSave();
    if(b===0){const stop=ev=>{ev.stopPropagation();ev.preventDefault();};document.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener("click",stop,true),50);}};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);}
// a Territory named elsewhere: with the map zoomed or moved, bring it to the middle of the view
function mapShowCell(k){const v=!MAPZ.fit&&document.getElementById("viewTable")._mf&&mapView(),el=v&&v.box.querySelector('[data-cell="'+k+'"]');if(!el)return false;const r=el.getBoundingClientRect();
  MAPZ.cx=(r.left+r.width/2-v.ox)/v.s/v.vb.width;MAPZ.cy=(r.top+r.height/2-v.oy)/v.s/v.vb.height;mapPut();mapzSave();return true;}
DO.mfzoom=el=>mfZoomAt(el.dataset.z==="fit"?"fit":+el.dataset.z);

// ---- the Settlement / Army / Bandit camp card (map inspect) moves like the panels: drag it by any part that isn't a control; the spot is kept ----
const INSP_NODRAG="button,select,input,textarea,a,label,summary,[data-hold],[data-holdn],[data-gk],.kw,[contenteditable]";
document.addEventListener("pointerdown",e=>{if(e.button!==0||!document.body.classList.contains("mf-on"))return;const p=e.target.closest&&e.target.closest("#inspPanel");
  if(!p||e.target.closest(INSP_NODRAG))return;const r=p.getBoundingClientRect();MF_DRAG={p,id:"inspPanel",dx:e.clientX-r.left,dy:e.clientY-r.top};p.classList.add("drag");});
function inspPlace(){const p=document.getElementById("inspPanel"),s=MF_ST.inspPanel;if(!p||!mfOn()||!s||s.x==null)return;
  const x=Math.max(0,Math.min(s.x,innerWidth-120)),y=Math.max(mfTop(),Math.min(s.y,innerHeight-60));
  p.style.position="fixed";p.style.left=x+"px";p.style.top=y+"px";p.style.right="auto";p.style.bottom="auto";p.style.maxHeight=(innerHeight-y-10)+"px";}

// ---- resize a panel like a window: drag any edge or corner; double-click its title bar to put it back where and how big it started ----
let MF_RS=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("[data-mfrz]");if(!h||e.button!==0)return;const p=h.closest(".mfp");if(!p)return;
  const r=p.getBoundingClientRect();p.style.left=r.left+"px";p.style.top=r.top+"px";p.style.right="auto";p.style.bottom="auto";p.style.width=r.width+"px";p.style.height=r.height+"px";p.style.maxHeight="none";
  MF_RS={p,d:h.dataset.mfrz,x:e.clientX,y:e.clientY,r};p.classList.add("drag");try{h.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();e.stopPropagation();},true);
document.addEventListener("pointermove",e=>{if(!MF_RS)return;const {p,d,r}=MF_RS,dx=e.clientX-MF_RS.x,dy=e.clientY-MF_RS.y,MW=220,MH=110,top0=mfTop();
  let L=r.left,T=r.top,W=r.width,H=r.height;
  if(d.includes("e"))W=Math.min(innerWidth-L,Math.max(MW,r.width+dx));
  if(d.includes("s"))H=Math.min(innerHeight-T,Math.max(MH,r.height+dy));
  if(d.includes("w")){const nl=Math.max(0,Math.min(r.left+dx,r.right-MW));W=r.right-nl;L=nl;}
  if(d.includes("n")){const nt=Math.max(top0,Math.min(r.top+dy,r.bottom-MH));H=r.bottom-nt;T=nt;}
  Object.assign(p.style,{left:L+"px",top:T+"px",width:W+"px",height:H+"px"});MF_RS.out={x:L,y:T,w:W,h:H};});
document.addEventListener("pointerup",()=>{if(!MF_RS)return;const {p,out}=MF_RS;p.classList.remove("drag");
  if(out){const s=mfSt(p.id);Object.assign(s,out);mfSave();}MF_RS=null;});
document.addEventListener("dblclick",e=>{if(e.target.closest&&e.target.closest(".mf-rgrip")){delete MF_ST.mfRibbon;mfSave();mfRibbonPlace();return;}
  const h=e.target.closest&&e.target.closest(".mfh[data-mfdrag]");if(!h||e.target.closest("button"))return;
  const id=h.dataset.mfdrag,s=mfSt(id),p=document.getElementById(id);["x","y","w","h"].forEach(k=>delete s[k]);mfSave();
  if(p)["left","top","right","bottom","width","height","maxHeight","transform"].forEach(k=>p.style[k]="");});
