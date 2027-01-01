// 15c_upgrades.js — Dec 13 2026 (designer): map-first upgrades. Settlement badges on the map plates, map lenses (Holdings / Income /
// Monuments), a "since your last turn" card, keyboard shortcuts, hover cards on map pieces, turn alerts (tab title + optional
// sound), layout presets. Display only: nothing here changes game state.

// ---- a Settlement's economy for plates / lenses / hover (settEcon is heavy: cached for a moment) ----
let SE_CACHE={t:0,m:{}};
function settEconC(p,s){const now=Date.now();if(now-SE_CACHE.t>1500)SE_CACHE={t:now,m:{}};const k=p.id+"|"+s.id;
  if(!(k in SE_CACHE.m)){try{SE_CACHE.m[k]=settEcon(p,s);}catch(e){SE_CACHE.m[k]=null;}}return SE_CACHE.m[k];}
function kfmt(n){n=+n||0;const a=Math.abs(n),s=n<0?"−":"+";return s+(a>=1000?(Math.round(a/100)/10).toString().replace(/\.0$/,"")+"k":a);}
// a Ward's root Holding (wards[k].root = the placed root Holding's id)
function wardRootQ(w){const p=w&&pById(w.player);return p?(p.board.placed||[]).find(q=>String(q.id)===String(w.root))||null:null;}
// …and the Holding on top of that Ward's chain
function wardTopQ(w){const p=w&&pById(w.player),st=p&&settById(p,w.sid),f=st&&wardFill(p,st).find(x=>x.root===String(w.root));return f?f.chain[0]:wardRootQ(w);}
function settHoldings(p,s){return (p.board.placed||[]).filter(q=>String(q.sid)===String(s.id)&&!q.fac);}
// the badge line under a Settlement's name: Holdings count, a Monument star (☆ while it's being built), Holding gold (the card's GOLD)
function settBadge(p,s){const H=settHoldings(p,s),mon=H.filter(q=>(R[q.name]||{}).monument),e=settEconC(p,s);
  return (H.length+" Hld")+(mon.length?" "+(mon.some(q=>!(q.bt>0))?"★":"☆")+(mon.length>1?mon.length:""):"")+(e?" · "+kfmt(e.gold).replace(/^\+/,"")+" gold":"");}

// ---- map lenses: colour the hexes by Domain (each Ward by the top Holding of its chain), by Settlement income, or by Monuments ----
let LENS="";try{LENS=localStorage.getItem("renown_lens")||"";}catch(e){}
const LENSES=[["","Off"],["holdings","Holdings"],["income","Income"],["monuments","Monuments"]];
DO.lens=el=>{LENS=LENS===el.dataset.l?"":el.dataset.l;try{localStorage.setItem("renown_lens",LENS);}catch(e){}renderTable();};
function lensBarHTML(){return '<span class="mf-lab">Show</span>'+LENSES.slice(1).map(([k,l])=>'<button data-do="lens" data-nav="1" data-l="'+k+'" title="show '+esc(l)+' on the map"'+(LENS===k?' class="on"':'')+'>'+l+'</button>').join("");}   // the Atlas / Pixel map style sits in the ⋯ menu beside the visual style and shape (Dec 15 2026, designer)
function lensLegendHTML(){if(LENS==="holdings")return holdLegend();
  if(LENS==="income")return '<span style="--gc:#59c26a"><i></i>Holding gold (brighter = more)</span><span style="--gc:#d84a3a"><i></i>below 0</span>';
  if(LENS==="monuments")return '<span style="--gc:#ffb300"><i></i>Monument built</span><span style="--gc:#a77b1a"><i></i>being built</span>';return "";}
function hexPoly(sv,k){return sv.querySelector('.mp-base polygon[data-cell="'+k+'"]');}
// a hex's centre and a label size for it (a third of its width)
function hexMid(poly){const P=poly.getAttribute("points").trim().split(/\s+/).map(x=>x.split(",").map(Number)),X=P.map(q=>q[0]);
  return [X.reduce((a,b)=>a+b,0)/P.length,P.reduce((a,b)=>a+b[1],0)/P.length,(Math.max(...X)-Math.min(...X))*.3];}
function lensApply(){const sv=document.querySelector("#rlMap svg.rmap");if(!sv)return;let g=sv.querySelector(".mp-lens");
  if(!LENS||!mfOn()){if(g)g.remove();return;}
  if(!g){g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","mp-lens");g.setAttribute("pointer-events","none");sv.appendChild(g);}
  const M=mapState(),out=[],fill=(k,c,op,lab)=>{const pl=hexPoly(sv,k);if(!pl)return;out.push('<polygon points="'+pl.getAttribute("points")+'" fill="'+c+'" fill-opacity="'+op+'" stroke="'+c+'" stroke-width="1.5"/>');
    if(lab){const [x,y,fs]=hexMid(pl);out.push('<text x="'+x.toFixed(1)+'" y="'+(y+fs*.35).toFixed(1)+'" text-anchor="middle" font-size="'+fs.toFixed(1)+'" font-weight="700" fill="#fff" stroke="#000" stroke-width="'+(fs*.18).toFixed(2)+'" paint-order="stroke">'+esc(lab)+'</text>');}};
  const setts=[];D.players.forEach(p=>(p.board.settlements||[]).forEach(s=>{const k=settHex(p,s);if(k)setts.push({p,s,k});}));
  if(LENS==="holdings")Object.keys(M.wards||{}).forEach(k=>{const q=wardTopQ(M.wards[k]);if(q)fill(k,holdCol(q.name),.55);});
  if(LENS==="income"){const V=setts.map(x=>({...x,e:settEconC(x.p,x.s)})),mx=Math.max(1,...V.map(x=>x.e?Math.abs(x.e.gold):0));
    V.forEach(x=>{if(!x.e)return;const n=x.e.gold,c=n<0?"#d84a3a":"#59c26a",op=.25+.5*Math.min(1,Math.abs(n)/mx);
      wardsOf(x.p,x.s).forEach(w=>fill(w,c,op*.6));fill(x.k,c,op,kfmt(n));});}
  if(LENS==="monuments")setts.forEach(x=>{const mon=settHoldings(x.p,x.s).filter(q=>(R[q.name]||{}).monument);if(!mon.length)return;const built=mon.some(q=>!(q.bt>0));
    wardsOf(x.p,x.s).forEach(w=>fill(w,built?"#ffb300":"#a77b1a",.35));fill(x.k,built?"#ffb300":"#a77b1a",.6,(built?"★":"☆")+mon.length);});
  const h=out.join("");if(g._h!==h){g.innerHTML=h;g._h=h;}}

// ---- since your last turn: what touched you, from the turn log, until you dismiss it (per device, per game) ----
// the seat this device plays: the claimed seat when seats are locked, else the active one (hotseat); a spectator has none
function mySeat(){return lockOn()?(myClaimP()||null):meP();}
function seenKey(){const me=mySeat();return "renown_seen:"+location.pathname+(GUIDE_PAGE?"#guide":"")+":"+(me?me.id:"");}
// what was seen: {t: the turn of the last "got it", h: hashes of that turn's items already shown} (an old plain turn number still reads)
function seenGet(){let v=null;try{v=localStorage.getItem(seenKey());}catch(e){}if(v==null)return null;try{const o=JSON.parse(v);return typeof o==="number"?{t:o,h:null}:o;}catch(e){return null;}}
function seenSet(o){try{localStorage.setItem(seenKey(),JSON.stringify(o));}catch(e){}}
function seenHash(x){let h=0;const s=x.t+"|"+x.html;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h;}
function sinceItems(){const me=mySeat(),seen=seenGet();if(!me||!seen)return [];let L=[];
  try{L=logNow().filter(x=>x.who.includes(String(me.id))&&x.type!=="edits");}catch(e){return [];}
  const H=new Set(seen.h||[]);return L.filter(x=>x.t>seen.t||(x.t===seen.t&&(seen.h?!H.has(seenHash(x)):true)));}
DO.seenok=()=>{const T=tTurn();let L=[];try{L=sinceItems();}catch(e){}const prev=seenGet(),H=prev&&prev.t===T&&prev.h?prev.h.slice():[];
  L.filter(x=>x.t===T).forEach(x=>H.push(seenHash(x)));seenSet({t:T,h:H.slice(-200)});renderTable();};
function sinceHTML(){const me=mySeat();if(!me||!D.started)return "";const seen=seenGet();
  if(!seen){seenSet({t:tTurn(),h:null});return "";}
  if(!(tTurn()>seen.t)&&!seen.h)return "";const L=sinceItems();if(!L.length)return "";
  return '<details class="tot dock since"><summary class="dk-h">Since your last turn <span class="note">turn '+seen.t+' → '+tTurn()+' · '+L.length+'</span>'+
    '<button class="tb-mini" data-do="seenok" data-nav="1" style="margin-left:auto">got it</button></summary>'+
    L.slice(0,6).map(x=>'<div class="tb-lg lg-'+x.type+'"><span class="note">T'+x.t+'</span> '+x.html+'</div>').join("")+
    (L.length>6?'<div class="note">'+(L.length-6)+' more in Log & tools → Turn log (Mine)</div>':'')+'</details>';}

// ---- hover cards on the map: a Settlement, Army, Bandit camp or Ward at a glance ----
function mapHoverHTML(k){const M=mapState(),c=M.cells[k],cp=(M.camps||{})[k],w=(M.wards||{})[k];let h="";
  if(c&&c.type==="Army"){const {p,a}=cellArmy(k);if(!p||!a)return "";let sp="";try{sp=speedOf(p,a,k).speed;}catch(e){}
    h='<b>'+esc(a.label||("Army "+a.id))+'</b><div>'+pTok(p,11)+esc(p.name)+relCard(p)+'</div><div>'+esc(a.retinue||"")+' ×'+(a.count||0)+(sp!==""?' · Speed '+sp:'')+' · Endurance '+(a.endurance??0)+'</div>'+
      (armyGear(a).length?'<div class="note">'+esc(armyGear(a).join(", "))+'</div>':'')+stHoverHTML(armyStatus(p,a,k).filter(o=>o.st!=="endurance"));}
  else if(c){const {p,s}=cellSett(k);if(!p||!s)return "";const H=settHoldings(p,s),e=settEconC(p,s),g=garrisonOf(p,s.id),st=settStatus(p,s);
    h='<b>'+(s.capital?"★ ":"")+esc(s.name||s.tier)+'</b><div>'+pTok(p,11)+esc(p.name)+relCard(p)+' · '+esc(s.tier)+'</div>'+
      '<div>'+H.length+' Holdings'+(e?' · gold '+kfmt(e.gold).replace(/^\+/,"")+' · Craft '+e.craft:'')+(g&&g.count?' · Garrison '+g.count:'')+'</div>'+
      (H.length?'<div class="note">'+esc(H.map(q=>q.name+(q.bt>0?" (building)":q.dmg>0?" (Damaged)":"")).join(", "))+'</div>':'')+
      stHoverHTML(st);}
  else if(cp)h='<b>Bandit '+(typeof banArmyAt==="function"&&banArmyAt(cp.n)?"Army":"Camp")+'</b><div>Strength '+cp.n+'</div>'+stHoverHTML(campStatus(k));
  else if(w){const p=pById(w.player),s=p&&settById(p,w.sid);if(!p||!s)return "";
    h='<b>Ward of '+esc(s.name||s.tier)+'</b><div>'+pTok(p,11)+esc(p.name)+relCard(p)+'</div>'+(wardRootQ(w)?'<div>'+esc(wardRootQ(w).name)+' chain</div>':'')+stHoverHTML(wardStatus(p,s,w));}
  const t=c&&c.type==="Army"?"":cellTitle(k),ml=mlogAtHTML(k);return h||ml?h+(h&&t?'<div class="note">'+esc(t)+'</div>':'')+ml.replace(/<button[^>]*>.*?<\/button>/g,""):"";}
{let T=null,K=null;const box=()=>{let b=document.getElementById("mapHover");if(!b){b=document.createElement("div");b.id="mapHover";b.className="maphover";b.hidden=true;document.body.appendChild(b);}return b;};
  document.addEventListener("pointermove",e=>{if(!document.body.classList.contains("mf-on")||document.body.dataset.view!=="table")return;
    const el=e.target.closest&&e.target.closest("#rlMap [data-cell]"),k=el?el.dataset.cell:null,b=box();
    if(k!==K){K=k;clearTimeout(T);b.hidden=true;if(k)T=setTimeout(()=>{const h=mapHoverHTML(k);if(!h)return;b.innerHTML=h;b.hidden=false;place();},280);}else if(!b.hidden)place();
    function place(){const w=b.offsetWidth,hh=b.offsetHeight;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-12;if(y+hh>innerHeight-8)y=e.clientY-hh-12;b.style.left=x+"px";b.style.top=y+"px";}});
  document.addEventListener("pointerdown",()=>{clearTimeout(T);const b=document.getElementById("mapHover");if(b)b.hidden=true;K=null;},true);}
// the hexes' own tooltips (<title>) would double the hover card in map-first: their text is in the card's last line
function mfStripTitles(){const sv=document.querySelector("#rlMap svg.rmap");if(sv)sv.querySelectorAll("title").forEach(t=>t.remove());}

// ---- turn alerts: the tab title says when a decision waits on you; an optional chime when one arrives while you're away ----
let ALERT_SND=false;try{ALERT_SND=localStorage.getItem("renown_alert_snd")==="1";}catch(e){}
DO.alertsnd=()=>{ALERT_SND=!ALERT_SND;try{localStorage.setItem("renown_alert_snd",ALERT_SND?"1":"0");}catch(e){}if(ALERT_SND)chime();renderTable();};
let ALERT_WAS=false;
function chime(){try{const C=chime.c=chime.c||new (window.AudioContext||window.webkitAudioContext)(),t=C.currentTime;[660,880].forEach((f,i)=>{const o=C.createOscillator(),g=C.createGain();
  o.frequency.value=f;o.type="sine";g.gain.setValueAtTime(0,t+i*.16);g.gain.linearRampToValueAtTime(.18,t+i*.16+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.16+.3);o.connect(g).connect(C.destination);o.start(t+i*.16);o.stop(t+i*.16+.32);});}catch(e){}}
["pointerdown","keydown"].forEach(t=>document.addEventListener(t,()=>{if(!ALERT_SND)return;try{const C=chime.c=chime.c||new (window.AudioContext||window.webkitAudioContext)();if(C.state==="suspended")C.resume();}catch(e){}},true));
function turnAlert(hot){const base=document.title.replace(/^▶ Your move · /,"");document.title=hot?"▶ Your move · "+base:base;
  if(hot&&!ALERT_WAS&&ALERT_SND&&(document.hidden||!document.hasFocus()))chime();ALERT_WAS=hot;}

// ---- layout presets: Standard (the designer's), Compact (laptops: Phase and Log & tools start minimised, Players under Your move);
// "auto" = Compact under 1500 px wide. Reset puts every panel and the ribbon back. ----
let MF_PRESET="auto";try{MF_PRESET=localStorage.getItem("renown_mf_preset")||"auto";}catch(e){}
function mfCompact(){return MF_PRESET==="compact"||(MF_PRESET==="auto"&&innerWidth<1500);}
DO.mfpreset=()=>{MF_PRESET=mfCompact()?"standard":"compact";try{localStorage.setItem("renown_mf_preset",MF_PRESET);}catch(e){}DO.mfreset(true);};
DO.mfreset=keepPreset=>{Object.keys(MF_ST).forEach(k=>delete MF_ST[k]);mfSave();
  document.querySelectorAll(".mfp,#mfRibbon").forEach(p=>["left","top","right","bottom","width","height","maxHeight","transform"].forEach(k=>p.style[k]=""));
  document.body.classList.toggle("mf-compact",mfCompact());MF_PANELS.forEach(P=>{const el=document.getElementById(P.id);if(el)el.classList.toggle("min",mfSt(P.id).min);});mfSave();renderTable();};
function mfDockExtra(){return '<button data-do="mfpreset" data-nav="1" class="mfchip" title="switch the panel layout (positions reset)">Layout: '+(mfCompact()?"Compact":"Standard")+'</button>'+
  '<button data-do="mfreset" data-nav="1" class="mfchip" title="every panel and the ribbon back to where they start">Reset layout</button>'+
  '<button data-do="alertsnd" data-nav="1" class="mfchip'+(ALERT_SND?' on':'')+'" title="a chime when a decision waits on you while this tab is in the background">'+(ALERT_SND?"🔔 sound on":"🔕 sound off")+'</button>'+
  '<button data-do="keyhelp" data-nav="1" class="mfchip" title="keyboard shortcuts">⌨ Shortcuts</button>';}

// ---- keyboard shortcuts (map-first, Realm view): Esc closes cards · F fits the map · + / − zoom · 1–4 show or hide the panels ·
// Space presses the only button of the decision waiting on you when it's a skip / pass / done · ? lists them ----
const KEY_HELP="Esc close cards · F fit map · + / − zoom · 1 Your move · 2 Phase · 3 Players · 4 Log & tools · Space skip/pass when that's the only choice · ? this list";
DO.keyhelp=()=>flash(KEY_HELP);
document.addEventListener("keydown",e=>{if(!document.body.classList.contains("mf-on")||document.body.dataset.view!=="table"||document.body.classList.contains("bat-on"))return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]"))return;
  const k=e.key;
  if(k==="Escape"){const hp=document.getElementById("holdPop");if(hp&&!hp.hidden){hp.hidden=true;return;}if(hitShown()){DO.hitOk();return;}if(INSP){INSP=null;SEL=null;render();}return;}
  if(k==="f"||k==="F"){mfZoomAt("fit");e.preventDefault();return;}
  if(k==="+"||k==="="){mfZoomAt(1);e.preventDefault();return;}
  if(k==="-"||k==="_"){mfZoomAt(-1);e.preventDefault();return;}
  if(/^[1-4]$/.test(k)){const id=MF_PANELS[+k-1].id,s=mfSt(id);s.min=!s.min;mfSave();const el=document.getElementById(id);if(el)el.classList.toggle("min",s.min);renderTable();e.preventDefault();return;}
  if(k==="?"){flash(KEY_HELP);return;}
  if(k===" "){const card=document.querySelector("#rlDock .dock.now");if(!card)return;const B=[...card.querySelectorAll("button")].filter(b=>!b.disabled&&b.offsetParent);
    if(B.length===1&&/skip|pass|abstain|done|continue|no offer|^ok$/i.test(B[0].textContent.trim())){e.preventDefault();B[0].click();}}});

// ---- after each Realm render in map-first ----
function mfUpgrades(host,now){const s=host.querySelector("#mfSince");if(s)patch(s,sinceHTML());
  const lb=host.querySelector("#mfLens");if(lb)patch(lb,lensBarHTML()+(LENS?'<div class="hlegend mf-lleg">'+lensLegendHTML()+'</div>':''));
  lensApply();mfStripTitles();turnAlert(now.length>0&&!!mySeat());document.body.classList.toggle("mf-compact",mfCompact());}
