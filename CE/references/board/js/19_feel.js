// ===================== WHAT JUST HAPPENED, ON THE BOARD (Dec 31 2026, designer) =====================
// Gold, Faith, Doubt and Influence rise from the Wards they come from; the resource box counts the sum in; the turn's lines appear
// beside the map and fade unless pointed at; each Edict's votes and effects play out over the map as it resolves. Display only:
// it reads the Gold log, the acts and the Court after each redraw, and nothing here changes game state.
const FEEL={key:null,turn:0,gold:new Set(),res:{},run:0,seen:new Set(),lines:[],tick:null,hold:false,cq:[],cur:null,ct:null};
const FEEL_CELLS={gold:p=>p.board.treasury||0,infl:p=>{try{const R=tSim();return (R.pool[p.id]??inflPool(p))-(R.spent[p.id]||0);}catch(e){return inflPool(p);}},
  po:p=>p.board.po||0,craft:p=>boardMetrics(p.board).craft||0,edicts:p=>edictTotal(p)};
const FEEL_TXT={gold:v=>fmtG(v),infl:v=>""+v,po:v=>(v>0?"+":"")+v,craft:v=>""+v,edicts:v=>""+v};
const feelNm=n=>window.dispName?dispName(n):n;
function feelStill(){try{return matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){return false;}}
function feelMap(){return document.querySelector("#rlMap svg.rmap");}
function feelLive(){return typeof requestAnimationFrame==="function"&&D.started&&!setupOn()&&!document.hidden&&document.body.dataset.view==="table"&&!document.body.classList.contains("bat-on")&&!!feelMap();}

// ---- where a Holding stands: its Ward's hex, else its Settlement's; p's own first ----
function feelWardHex(p,s,root){const W=mapState().wards||{};return Object.keys(W).find(k=>String(W[k].player)===String(p.id)&&String(W[k].sid)===String(s.id)&&String(W[k].root)===String(root))||null;}
function feelHoldHex(name,p){const own=q=>(q.board.placed||[]).find(x=>x.name===name&&pActive(x));
  const q=[p].concat(D.players).filter(Boolean).find(own);if(!q)return null;const h=own(q),s=settById(q,h.sid);if(!s)return null;
  const w=wardFill(q,s).find(c=>c.chain.some(x=>x.id===h.id));return (w&&feelWardHex(q,s,w.root))||settHex(q,s);}
// the Holding a Gold log line names (the longest name in it), or the Settlement
function feelSrcHex(why,p){const t=String(why||"");let best="";D.players.forEach(q=>(q.board.placed||[]).forEach(h=>{if(h.name.length>best.length&&t.includes(h.name))best=h.name;}));
  if(best)return feelHoldHex(best,p);
  for(const q of D.players)for(const s of (q.board.settlements||[]))if(s.name&&t.includes(s.name))return settHex(q,s);return null;}

// ---- what each Ward and Settlement gives in this Season's Empire Phase: [{k, hex, gold, faith, doubt, infl}]; a Settlement's own row
// holds what no Ward shows, and its bill (its Upkeep and its Holdings') or Winter tax. The gold adds up to goldBreak's: a Hamlet's Holdings
// pay again in the Season that says so, gold per Craft rises from the Holding that gives it, and the capital holds what is left ----
function feelYield(p){const sea=curSeason(),SE=seasonEcon(),hs=!SE||sea===SE.holding_season,out=[];
  withBoard(p.board,()=>{const have=new Set(Object.keys(PC)),E=computeEarned(have),again=SEASON_DBL_TIER(sea),craft=boardMetrics(p.board).craft||0;
    const perC={};srcMatch(p.board,"gold_per_craft").forEach(x=>{const m=/\bIn (Spring|Summer|Fall|Winter)\b/i.exec(x.m[0]);if(m?m[1]===sea:hs)perC[x.n]=(+x.m[1])*craft;});
    const of=(L,s)=>{const pay=hs||(again&&s.tier===again),F=settFx(L,have,E.craft,E.tc),a=F.acc,g=F.net.filter(o=>o.grp==="Seasonal"&&o.label==="Gold in "+sea).reduce((t,o)=>t+o.val,0);
      const pc=L.filter(pActive).reduce((t,q)=>t+(perC[q.name]||0),0);
      return {gold:(pay?a.gold||0:0)+g+pc,faith:a.faith||0,doubt:a.doubt||0,infl:a.influence||0};};
    (p.board.settlements||[]).forEach(s=>{const occ=(p.board.placed||[]).filter(q=>String(q.sid)===String(s.id)),all=of(occ,s),hx=settHex(p,s);
      wardFill(p,s).forEach(w=>{const k=feelWardHex(p,s,w.root);if(!k)return;const y=of(w.chain,s);["gold","faith","doubt","infl"].forEach(r=>all[r]-=y[r]);out.push(Object.assign({hex:k,w:1},y));});
      const e=settEcon(p,s),bill=e.net-(hs?e.gold:0)-e.seas;if(SE)all.bill=bill;if(hx)out.push(Object.assign({hex:hx,cap:s.capital?1:0},all));});});
  const inc=goldBreak(p.board).inc.filter(r=>r[0]!=="Winter tax"&&r[0]!=="Trade").reduce((t,r)=>t+r[1],0),left=inc-out.reduce((t,y)=>t+(y.gold||0),0),cap=out.find(y=>y.cap)||out.find(y=>!y.w);if(left&&cap)cap.gold+=left;
  return out.filter(y=>y.gold||y.faith||y.doubt||y.infl||y.bill);}

// ---- text that rises off a hex like smoke ----
function feelFloat(hex,icon,txt,cls,delay){const sv=feelMap(),pl=sv&&hexPoly(sv,hex);if(!pl)return;let g=sv.querySelector(".mp-feel");
  if(!g){g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","mp-feel");g.setAttribute("pointer-events","none");sv.appendChild(g);}
  const [x,y,h]=hexMid(pl),z=(sv.getScreenCTM()||{a:1}).a||1,fs=Math.max(h*.95,15/z),ic=(DATA.icons||{})[icon],w=ic?fs*1.15:0,tw=String(txt).length*fs*.56,x0=-(w+tw)/2;
  const e=document.createElementNS("http://www.w3.org/2000/svg","g");const y0=Math.max(y-h*.4,fs*1.9);e.setAttribute("transform","translate("+x.toFixed(1)+" "+y0.toFixed(1)+")");   // the top row keeps its text on the map
  e.innerHTML='<g class="fl '+cls+'" style="animation-delay:'+Math.round(delay||0)+'ms;--rise:'+(-Math.min(h*3.4,Math.max(0,y0-fs*1.4))).toFixed(1)+'px;--sway:'+((hStr(hex+txt)%7-3)*h*.09).toFixed(1)+'px">'+
    (ic?ic.replace("<svg ",'<svg x="'+x0.toFixed(1)+'" y="'+(-fs*.95).toFixed(1)+'" width="'+(fs*1.15).toFixed(1)+'" height="'+(fs*1.15).toFixed(1)+'" '):'')+
    '<text x="'+(x0+w).toFixed(1)+'" y="0" font-size="'+fs.toFixed(1)+'" stroke-width="'+(fs*.2).toFixed(2)+'">'+esc(txt)+'</text></g>';
  g.appendChild(e);setTimeout(()=>e.remove(),(delay||0)+(feelStill()?1500:2700));}
// a ring on the hex of a Holding whose effect just applied, with its name
function feelProc(name,p){const hex=feelHoldHex(name,p),sv=feelMap(),pl=hex&&sv&&hexPoly(sv,hex);if(!pl)return;feelFloat(hex,"",feelNm(name),"proc",0);
  const r=document.createElementNS("http://www.w3.org/2000/svg","polygon");r.setAttribute("points",pl.getAttribute("points"));r.setAttribute("class","fl-ring");sv.querySelector(".mp-feel").appendChild(r);setTimeout(()=>r.remove(),1700);}
const feelNum=v=>(v>0?"+":"−")+Math.abs(Math.round(v)).toLocaleString();
// a new turn: this Season's income, Ward by Ward; then whatever else the Gold log names a Holding or Settlement for
function feelIncome(p,G,turned){const byHex={},add=(hex,icon,v,cls)=>{if(hex&&v)(byHex[hex]=byHex[hex]||[]).push([icon,icon==="gold"?kfmt(v):feelNum(v),cls||(v<0?"neg":"pos")]);};
  if(turned)feelYield(p).forEach(y=>{if(G.some(e=>e.why==="Season income"||e.why==="Upkeep"||e.why==="Winter tax")){add(y.hex,"gold",y.gold);add(y.hex,"gold",y.bill);}
    add(y.hex,"faith",y.faith,"faith");add(y.hex,"doubt",y.doubt,"neg");add(y.hex,"influence",y.infl,"infl");});
  G.forEach(e=>{if(e.why!=="adjusted")add(feelSrcHex(e.why,p),"gold",e.d);});
  const H=Object.keys(byHex);H.forEach((k,i)=>byHex[k].forEach((f,j)=>feelFloat(k,f[0],f[1],f[2],(H.length>1?i*Math.min(110,1300/H.length):0)+j*420)));
  return H.length>0;}

// ---- the resource box: +X beside the figure, then the figure counts up to its new value ----
function feelRes(p,ramp){const now=performance.now();if(ramp&&FEEL.res.infl)FEEL.res.infl={v:0};   // a new turn's Influence starts from nothing
  Object.keys(FEEL_CELLS).forEach(k=>{let v;try{v=FEEL_CELLS[k](p);}catch(e){return;}
    const r=FEEL.res[k];if(!r){FEEL.res[k]={v};return;}if(r.v===v)return;
    const from=r.t0!=null?r.from:r.v;r.v=v;if(from===v){delete r.t0;return;}r.from=from;r.t0=now;r.ramp=ramp?1500:0;r.hold=r.ramp+(ramp?800:1100);});
  if(Object.values(FEEL.res).some(r=>r.t0!=null)&&!FEEL.run)FEEL.run=requestAnimationFrame(feelFrame);}
function feelFrame(){FEEL.run=0;feelHud();if(Object.values(FEEL.res).some(r=>r.t0!=null))FEEL.run=requestAnimationFrame(feelFrame);}
const FEEL_MERGE=550;
function feelHud(){const now=performance.now();Object.keys(FEEL.res).forEach(k=>{const r=FEEL.res[k];if(r.t0==null)return;const el=document.querySelector('#hud .hc[data-pop="'+k+'"]'),hv=el&&el.querySelector(".hv"),t=now-r.t0,d=r.v-r.from,end=t>=r.hold+FEEL_MERGE;
    if(!hv){if(end)delete r.t0;return;}
    const m=Math.max(0,Math.min(1,(t-r.hold)/FEEL_MERGE)),still=feelStill(),q=r.ramp&&!still?Math.max(.02,Math.min(1,t/r.ramp)):1,shown=end||still?r.v:Math.round(r.from+d*m);
    const tn=hv.firstChild&&hv.firstChild.nodeType===3?hv.firstChild:hv.insertBefore(document.createTextNode(""),hv.firstChild),tail=/\s$/.test(tn.data)?" ":"";tn.data=FEEL_TXT[k](shown)+tail;
    let c=el.querySelector(".hplus");if(end){if(c)c.remove();el.classList.remove("hgain");delete r.t0;return;}
    if(!c){c=document.createElement("span");c.className="hplus "+(d<0?"neg":"pos");el.appendChild(c);el.classList.add("hgain");}
    c.textContent=feelNum(k==="gold"&&q<1?Math.ceil(d*q/100)*100:d*q);c.style.opacity=(1-m).toFixed(2);c.style.transform="translateY("+(m*14).toFixed(1)+"px)";});}

// ---- the turn's lines beside the map: each stays a while, then fades. Pointing at them keeps them as they are; pointing at Log brings the
// last ones back, a click on it keeps them open. They let go FEEL_GRACE after the mouse leaves them and any card they opened ----
const FEEL_STAY=13000,FEEL_KEEP=40,FEEL_GRACE=900;
function feelBox(){let b=document.getElementById("feelLog");if(!b){b=document.createElement("div");b.id="feelLog";b.innerHTML='<button class="mfchip fg-h" data-nav="1">Log</button><div class="fg-l"></div>';document.body.appendChild(b);
    b.addEventListener("mouseenter",()=>feelHold(b));b.addEventListener("mouseleave",()=>feelLeave(b));
    const h=b.querySelector(".fg-h");h.addEventListener("mouseenter",()=>feelOpen(b,true));
    h.onclick=()=>{FEEL.pin=!FEEL.pin;h.classList.toggle("on",FEEL.pin);feelOpen(b,FEEL.pin);};}return b;}
function feelHold(b){clearTimeout(FEEL.ht);FEEL.hold=true;b.classList.add("hold");}
function feelLeave(b){clearTimeout(FEEL.ht);FEEL.ht=setTimeout(()=>{
    if(GK_PIN||["gkTip","holdPop"].some(id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.matches(":hover");})){feelLeave(b);return;}
    FEEL.hold=false;b.classList.remove("hold");FEEL.lines.forEach(x=>{if(x.left>-2000){x.left=Math.max(x.left,4000);x.e.classList.remove("out");}});
    if(!FEEL.pin)feelOpen(b,false);},FEEL_GRACE);}
function feelOpen(b,on){if(!!FEEL.open===on)return;FEEL.open=on;b.classList.toggle("open",on);const l=b.querySelector(".fg-l");feelRoom(b,l);l.scrollTop=l.scrollHeight;}
// the lines end above the Players panel, or above the zoom buttons
function feelRoom(b,l){const q=document.getElementById("mfPlayers"),r=q&&getComputedStyle(q).display!=="none"?q.getBoundingClientRect():null,t=l.getBoundingClientRect(),end=r&&r.height&&r.left<t.right&&r.right>t.left&&r.top>t.top?r.top-8:((document.querySelector("#mfFoot")||b).getBoundingClientRect().top||innerHeight-100)-8;
  l.style.maxHeight=Math.max(FEEL.open?180:70,Math.round(end-t.top))+"px";}
function feelLine(html,cls){const b=feelBox(),l=b.querySelector(".fg-l"),e=document.createElement("div"),end=!FEEL.open||l.scrollHeight-l.scrollTop-l.clientHeight<30;e.className="fg "+(cls||"");e.innerHTML=html;l.appendChild(e);FEEL.lines.push({e,left:FEEL_STAY});
  while(FEEL.lines.length>FEEL_KEEP&&!FEEL.hold)FEEL.lines.shift().e.remove();feelRoom(b,l);if(!FEEL.hold&&end)l.scrollTop=l.scrollHeight;
  if(!FEEL.tick)FEEL.tick=setInterval(feelAge,500);}
function feelAge(){if(FEEL.hold||document.hidden||document.body.classList.contains("insp-on"))return;let live=0;
  FEEL.lines.forEach(x=>{if(x.left<=-2000)return;x.left-=500;x.e.classList.toggle("out",x.left<=0);x.e.classList.toggle("gone",x.left<=-2000);if(x.left>-2000)live++;});
  if(!live){clearInterval(FEEL.tick);FEEL.tick=null;}}
// what the lines are made of: [key, html, class]. An Edict's line comes when its votes close, its action's when it's performed
function feelNews(R){const T=tTurn(),me=mySeat(),mine=who=>me&&who.includes(String(me.id))?"mine":"",out=[];
  (R.envoys||[]).filter(E=>E.done&&!E.council&&E.dom!=="Diplomacy").forEach(E=>{const c=courtRec(E);out.push(["E|"+T+"|"+E.id,tName(E.owner)+' <b>'+esc(E.dom)+'</b> '+courtSumHTML(c)+'<b class="'+tOutCls(E.out)+'">'+esc(E.out)+'</b>'+courtSideHTML(c,false),mine([c.p].concat(c.v.map(v=>v.p)))]);});
  [T-1,T].forEach(t=>allActs(t).forEach(x=>out.push(["A|"+t+"|"+x.key,actLine(x)+((x.fx||[]).length?'<div class="note">'+x.fx.map(kwify).join(" · ")+'</div>':''),mine([String(x.pid),String(x.tgt)])])));
  logNow().filter(x=>x.type!=="envoys"&&x.type!=="edits"&&x.t>=T-1).forEach(x=>out.push(["L|"+x.t+"|"+x.html,x.type==="story"?x.html.replace(/^<span class="tb-b">.*?<\/span> /,""):x.html,mine(x.who)]));
  return out;}
// turnLogItems, worked out once per redraw
let LOG_NOW=null;
function logNow(){if(LOG_NOW)return LOG_NOW;LOG_NOW=turnLogItems(tSim());Promise.resolve().then(()=>{LOG_NOW=null;});return LOG_NOW;}

// ---- an Edict resolving: its Authority, each effect and vote as it moves the number, then the outcome ----
// steps [{t: "auth"|"fx"|"S"|"O", html, d (what it moves the number by), src (the Holding or effect behind it)}]; they add up to c.net
function courtSteps(c){if(c.fix)return c.n.map(x=>({t:"fx",html:esc(x),d:0,src:x.split(/ \(|: /)[0]}));
  const fx=c.n.map(x=>{const a=/Authority ([+\-−])(\d+)/.exec(x),v=/^(.*?): (.+)'s (Support|Oppose) \d+ counts \d+/.exec(x);
    return {x,src:x.split(/ \(|: /)[0],d:a?(a[1]==="+"?1:-1)*+a[2]:0,v:v?{n:v[2],a:v[3][0]}:null};});
  const auth=fx.filter(f=>f.d),out=[{t:"auth",html:"Authority",d:c.b-auth.reduce((t,f)=>t+f.d,0)}];auth.forEach(f=>out.push({t:"fx",html:esc(f.src),d:f.d,src:f.src}));
  ["S","O"].forEach(a=>c.v.filter(v=>v.a===a&&v.x>0).forEach(v=>{const p=pById(v.p),on=fx.filter(f=>f.v&&f.v.a===a&&p&&f.v.n===p.name);
    out.push({t:a,html:(p?tName(p):"?")+(a==="S"?" Supports":" Opposes")+on.map(f=>' <span class="cv-n">✦ '+esc(f.src)+'</span>').join(""),d:a==="S"?v.e:-v.e,src:on.length?on[0].src:""});}));
  fx.filter(f=>!f.d&&!f.v).forEach(f=>out.push({t:"fx",html:esc(f.x),d:0,src:f.src}));
  const rest=c.net-out.reduce((t,s)=>t+s.d,0);if(rest&&!c.fix)out.push({t:"auth",html:"",d:rest});return out;}
function feelPic(n){const A=DATA.atlas;if(!atlasOn()||!A||!A.hold||!A.hold[n])return "";return '<svg class="fc-pic" viewBox="-24 -24 48 48" aria-hidden="true">'+atlasWard(n,0,1.5,34,"#c9a24a")+'</svg>';}
// the middle of the part of the map in view
function feelMid(){const m=document.querySelector("#rlMap .mp-base"),r=m&&m.getBoundingClientRect(),w=innerWidth-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mvw"))||0);
  return (r&&r.width?Math.max(Math.min(200,w/2),Math.min((Math.max(0,r.left)+Math.min(w,r.right))/2,w-200)):w/2).toFixed(0)+"px";}
function feelCourt(){if(FEEL.cur||!FEEL.cq.length)return;const c=FEEL.cur=FEEL.cq.shift(),p=pById(c.p),q=FEEL.cq.length,L=courtSteps(c),still=feelStill(),ms=still?0:q>5?230:q>2?340:520,stay=still?1500:q>5?650:q>2?950:1500;
  let b=document.getElementById("feelCourt");if(!b){b=document.createElement("div");b.id="feelCourt";document.body.appendChild(b);b.onclick=()=>feelCourtEnd();}
  b.style.left=feelMid();
  b.className="on";b.innerHTML='<div class="fc-h">'+(p?tName(p):"?")+' <span class="fc-d">'+(domIcon(c.dom)||"")+esc(c.dom)+'</span><b class="fc-n">0</b></div><div class="fc-l"></div>';
  const l=b.querySelector(".fc-l"),num=b.querySelector(".fc-n");let i=0,n=0;
  const step=()=>{if(FEEL.cur!==c)return;if(b.matches(":hover")&&i>=L.length){FEEL.ct=setTimeout(step,400);return;}
    if(i<L.length){const s=L[i++];n+=s.d;if(s.html){const e=document.createElement("div");e.className="fc-s "+s.t;e.innerHTML=(s.src?feelPic(s.src)||(s.t==="fx"?'<i>✦</i>':''):'')+'<span>'+s.html+'</span>'+(s.d||s.t!=="fx"?'<b class="'+(s.d<0?"neg":s.t==="auth"?"":"pos")+'">'+(s.t==="auth"?s.d:s.d?feelNum(s.d):"0")+'</b>':'');l.appendChild(e);}
      if(!c.fix)num.textContent=n;num.classList.remove("hit");void num.offsetWidth;num.classList.add("hit");
      if(s.src&&feelMap())try{feelProc(s.src,p);}catch(e){}
      if(i===L.length){const o=document.createElement("div");o.className="fc-o "+tOutCls(c.out);o.textContent=c.out;b.appendChild(o);if(c.fix)num.textContent="";FEEL.ct=setTimeout(step,stay);}
      else FEEL.ct=setTimeout(step,ms);return;}
    feelCourtEnd();};
  if(!L.length)L.push({t:"auth",html:"Authority",d:c.net});FEEL.ct=setTimeout(step,still?0:220);}
function feelCourtEnd(){clearTimeout(FEEL.ct);FEEL.cur=null;const b=document.getElementById("feelCourt");if(!b)return;b.className="";FEEL.ct=setTimeout(feelCourt,FEEL.cq.length?120:0);}

// ---- after every redraw: what's new since the last one. A new game, another player's view or a page just opened starts from what is there ----
function feelTick(R){if(typeof document.createElementNS!=="function"||!D.started)return;const p=D.players[D.active];if(!p||setupOn())return;
  const T=tTurn(),key=location.pathname+"|"+p.id+"|"+((D.map||{}).seed||"")+"|"+(D.players||[]).length,first=FEEL.key!==key||T<FEEL.turn||T>FEEL.turn+1,turned=!first&&T===FEEL.turn+1;
  if(!first&&!feelLive())return;   // on the Battle page or another tab: shown on the way back
  const G=(p.board.glog||[]).filter(e=>e.t>=T-1),gk=e=>[e.t,e.ts,e.d,e.why,e.bal].join("|"),fresh=G.filter(e=>!FEEL.gold.has(gk(e)));FEEL.gold=new Set(G.map(gk));
  const news=feelNews(R),add=news.filter(x=>!FEEL.seen.has(x[0]));add.forEach(x=>FEEL.seen.add(x[0]));if(FEEL.seen.size>3000)FEEL.seen=new Set(news.map(x=>x[0]));
  FEEL.key=key;FEEL.turn=T;
  mlogFeel(first);
  if(first){FEEL.cq=[];if(FEEL.cur)feelCourtEnd();FEEL.res={};feelRes(p,false);return;}
  const rose=(turned||fresh.length)&&feelIncome(p,fresh,turned);feelRes(p,turned&&rose);feelHud();
  add.slice(-14).forEach(x=>feelLine(x[1],x[2]));
  const ids=new Set(add.filter(x=>x[0].startsWith("E|")).map(x=>x[0].split("|").slice(2).join("|")));
  (R.envoys||[]).filter(E=>ids.has(E.id)).forEach(E=>FEEL.cq.push(courtRec(E)));if(turned||ctOpen(R)){FEEL.cq=[];if(FEEL.cur&&!turned)feelCourtEnd();}feelCourt();}   // the round table shows them itself
if(document.addEventListener)document.addEventListener("visibilitychange",()=>{try{if(FEEL.key&&feelLive())feelTick(tSim());}catch(e){console.warn("feel",e);}});
