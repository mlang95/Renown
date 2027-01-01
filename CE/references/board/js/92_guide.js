// ===================== GUIDED FIRST GAME (Dec 24 2026, designer) =====================
// "Guided first game" opens this page with ?guide: a fixed map, Age and seats (RC.GUIDED_GAME, from the data), the person against AI
// players, in storage of its own (gkey) and off the server. One line stands beside the thing to click, turn 1 to "last_turn"; the line
// is worked out from the state of the game every time (guideNow), so whatever the person does instead, the guide carries on from there.
// Nothing is locked. "End guide" takes the lines away and the game goes on. A game without GUIDED_GAME in its data has no button.
function guideBtnHTML(){if(!RC.GUIDED_GAME||GUIDE_PAGE)return "";let sv=false;try{sv=!!localStorage.getItem("renown_dash#guide");}catch(e){}
  return ' <button data-do="guidestart" data-nav="1">Guided first game</button>'+(sv?' <button data-do="guidestart" data-keep="1" data-nav="1">Resume guided game</button>':'');}
DO.guidestart=el=>{if(!el.dataset.keep)try{Object.keys(localStorage).filter(k=>k.startsWith("renown_")&&k.includes("#guide")).forEach(k=>localStorage.removeItem(k));}catch(e){}
  location.href=location.pathname+"?guide";};
DO.guideleave=()=>{save();location.href=location.pathname;};
let GUIDE_ST=null;   // "on" | "off" (kept beside the game); null: this device has no guided game yet
if(GUIDE_PAGE)try{GUIDE_ST=localStorage.getItem(gkey("renown_guide"));}catch(e){}
function guideSet(v){GUIDE_ST=v;try{localStorage.setItem(gkey("renown_guide"),v);}catch(e){}}
function guideMe(){return (D.players||[])[0]||null;}
function guideOn(){return GUIDE_PAGE&&GUIDE_ST==="on"&&!!D.started&&!setupOn()&&!!guideMe()&&!aiOn(guideMe());}

// ---- the fixed start: Setup done, turn 1 begun. Every roll in it comes from the seed, so it is the same table each time ----
function guideNewGame(){const G=RC.GUIDED_GAME,rnd=Math.random;let s=(+G.seed||1)*7919>>>0;
  Math.random=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};
  try{const n=G.cultures.length,z=BOARD_SIZE[n];
    D.players=G.cultures.map((c,i)=>newPlayer(i+1));D.active=0;D.renown=1;D.started=true;D.view="table";
    D.tbl={seats:n,auto:true,boardEnd:true,skip:{},turn:1,phase:"empire"};
    HOTSEAT=true;try{localStorage.setItem(gkey("renown_hotseat"),"1");}catch(e){}   // one device runs the table, as in Start game
    D.map={seed:"",cols:z[0],rows:z[1],markers:[],cells:{},outlaw:{},camps:{},wards:{}};generateMap(G.map,+G.seed,n,z[0],z[1]);
    D.age=G.age;D.yearsGone=0;D.year0=rollAgeYear(ageRec());
    D.players.forEach((p,i)=>{p.board.culture=G.cultures[i];const x=PT(p);x.seat=i;x.seatTs=i+1;if(i)x.ai=true;});applyAgeStart();
    D.players.forEach(p=>aiDeploy(p));syncMapTiers();
    D.players.forEach((p,i)=>{if(i)aiSetupHoldings(p);else withBoard(p.board,()=>{const c=capitalSett();G.holdings.forEach(h=>placeHolding(h,null,c.id));});});
    D.players.forEach(p=>(p.board.settlements||[]).forEach(x=>nameSett(p,x)));
    TB().host=String(D.players[0].id);TB().hostSet=true;normalizeD();reindex();
    D.players.forEach(p=>{PT(p).checkin={turn:1,fx:[]};});seasonStart();tSetPhase("empire");
  }finally{Math.random=rnd;}
  UNDO.past=[];UNDO.future=[];UNDO.last=undoSnap();undoButtons();actRebase();guideSet("on");save();render();renderList();}

// ---- the step the person is on, from the state of the game: {id, line, at: selectors for the thing to click, first match wins; row: mark its whole row of choices} ----
const GPICK={};   // what the person picked for themselves in an action form (the guide stops suggesting there): "<form>|action" / "<form>|sub"
const gq=v=>String(v).replace(/["\\]/g,"\\$&"),gN=v=>(+v||0).toLocaleString();
function gA(n){const d=window.dispName?dispName(n):n;return (/^[aeiou]/i.test(d)?"an ":"a ")+d;}
// the next click in an action form that suggests `act` (and the Holding `n` for a Build)
function guideForm(E,go,act,n){const id=E.id,me=E.owner,d=PF[id]||{},pick=(k,v)=>['.pform [data-pf="'+gq(id+"|"+k)+'"][value="'+gq(v)+'"]'],
    done=['.pform [data-do="'+go+'"][data-env="'+gq(id)+'"]'],mine=GPICK[id+"|action"]&&d.action!==act;
  if(act&&!mine&&d.action!==act&&pfActs(E).includes(act))return {act,at:pick("action",act),n};
  if(mine||act!=="Build")return {act:d.action||act,at:done};
  const open=(pfSubs(me,"Build","")||[]).filter(x=>!x.dis).map(x=>x.v),want="b:"+n,cur=pfOptName(d.sub);
  if(n&&open.includes(want)&&!GPICK[id+"|sub"])return d.sub===want?{act,n,at:done}:{act,n,at:pick("sub",want)};
  return {act,n:R[cur]?cur:"",at:done};}
// where a new Holding goes: "on your Furnace", "on your last empty Ward", or nothing to add
function guideOnto(me,n){const st=settById(me,buildTarget(me,"b:"+n,"")),h=st?pfBuildHost(me,n,st.id):"";if(h)return " on your "+h;
  return st&&withBoard(me.board,()=>wardUse(st.id).free)===1?" on your last empty Ward":"";}
function guideBuildLine(me,f){return f.act!=="Build"?"Perform "+f.act+".":f.n?"Build "+gA(f.n)+guideOnto(me,f.n)+".":"Build a Holding.";}
// the Empire Phase's gold this turn, by what it was for (the player's gold log)
function guidePaid(me){const L=(me.board.glog||[]).filter(x=>+x.t===tTurn());return L.reduce((a,x)=>a+(+x.d||0),0);}
function guideNews(me){const sea=curSeason(),E=seasonEcon()||{},x=seasonNet(me.board);
  if(sea===E.bill_season)return sea+": "+gN(x.tax)+" tax, less "+gN(x.upkeep)+" "+UPKEEP()+(x.supply?" and "+gN(x.supply)+" "+SUPPLY():"")+". ";
  const g=guidePaid(me);return tTurn()>1&&g>0?sea+" paid "+gN(g)+" gold. ":"";}
function guidePhaseTo(ph){const nx=tNext(ph);return {id:"go"+tTurn()+ph,line:"Go to the "+T_PHL[nx]+".",
  at:['#phPill [data-do="phase"]','#rlMove [data-do="phase"]','#turnStrip [data-ts="ph"]','.rl-hostbar [data-do="phase"]']};}
function guideNow(){if(!guideOn())return null;const G=RC.GUIDED_GAME,me=guideMe(),id=String(me.id),t=tTurn(),ph=tPhase(),B=(G.builds||{})[t]||{};
  if(t>+G.last_turn)return {id:"end",line:"The guided turns are done. The game goes on from here.",end:true,at:[]};
  const lost=ph!=="rest"&&mapUnplaced(me)[0];   // a Settlement with no hex yet
  const place=lost&&(()=>{const on=PLACE_PIN&&String(PLACE_PIN.id)===String(lost.id)&&String(PLACE_PIN.pid)===id;
    return {id:"place"+t+(on?"b":""),line:on?"Click a lit hex to place it.":"Place your "+lost.tier+" on the map.",
      at:on?guideSites(me).map(k=>'#rlMap [data-cell="'+k+'"]').concat('#tabbar [data-v="map"]'):['[data-mpin="'+gq(lost.id)+'"]','#tabbar [data-v="map"]'],area:on};})();
  if(ph==="empire"){const rows=standingPhaseActions(me),st=rows.find(z=>z.action&&!z.tag),era=rows.find(z=>z.tag==="Era");
    if(st){const go=st.action==="Move"?"standingMove":"standingPerform",f=guideForm(st.env,go,st.action,B.standing),cut=st.fin==="Endorsed"?+(/-(\d+)/.exec(((DATA.actions||{})[st.action]||{}).endorsed||"")||[])[1]||0:0;
      let line=st.source+": perform "+(st.fin==="Endorsed"?"an Endorsed ":"a Passed ")+st.action+".";
      if(st.action==="Build"&&f.n){const b=pfTimerOf(me,"Build","b:"+f.n).t,n=Math.max(0,b-cut);
        line=(t===1?"You start "+tStand(me,st.x.dom)+" in "+st.x.dom+", which performs one "+st.fin+" Build. ":"")+"Build "+gA(f.n)+": Build Timer "+b+(cut?" − "+cut+" = "+n:"")+(n?"":", so it's finished now")+".";}
      else if(st.action==="Settle")line=guideNews(me)+"Settle a Village.";
      return {id:"st"+t+st.action,line,at:f.at.concat('.pform [data-do="'+go+'"]')};}
    if(place)return place;
    if(t===+G.last_turn){const i=inflPool(me),e=personalEnvoys(me),nx=guidePhaseTo(ph);nx.line="Year "+Math.ceil((D.renown||1)/(+RC.SEASONS_PER_YEAR||4))+": you now get "+i+" Influence and "+e+" Envoy"+(e===1?"":"s")+" a turn. Build again, or go to the "+T_PHL[tNext(ph)]+".";return nx;}
    if(era){const f=guideForm(era.env,"standingPerform","Build",B.era);
      let line=(t<4?guideNews(me):"")+guideBuildLine(me,f);
      if(t===1&&f.act==="Build"&&f.n)line=line.replace(/\.$/,"")+": "+gN(actCost("Build","b:"+f.n,me).gold)+" gold, Build Timer "+pfTimerOf(me,"Build","b:"+f.n).t+".";
      return {id:"era"+t,line,at:f.at};}
    return guidePhaseTo(ph);}
  if(ph==="rest"){const dp=+me.board.dp||0,dom=G.domain,v=+(me.board.domains||{})[dom]||0,up=domBand(v+1);
    if(dp>0&&t<4&&v<SOV)return {id:"dp"+t,line:up!==domBand(v)?"Raise "+dom+" to "+(v+1)+": you become "+up+".":"Raise "+dom+" by 1.",at:['.dpsp[data-pi="0"][data-dom="'+dom+'"]']};
    if(dp>0)return {id:"dp"+t,line:"Raise a Domain by 1.",at:['#rlDock .dpask']};
    return {id:"turn"+t,line:"End the turn.",at:['#phPill [data-do="endturn"]','#rlMove [data-do="endturn"]','#turnStrip [data-ts="end"]','.rl-hostbar [data-do="endturn"]']};}
  if(dsOn()){if(dsDone(me))return guidePhaseTo(ph);
    const L=DS().offers.filter(o=>o.to===id&&o.status==="open"&&pById(o.from)&&!dsDone(pById(o.from))&&!dsPartner(me,pById(o.from))),tr=L.find(o=>o.type==="Trade Agreement"),o=tr||L[0];
    if(o)return {id:"ds"+(tr?"t":"o"),line:tr?"Accept a "+o.type+". It pays gold in "+((seasonEcon()||{}).trade_season||"Spring")+".":"Accept or decline "+pname(o.from)+"'s offer.",at:['[data-do="dsAcc"][data-o="'+gq(o.id)+'"]'],row:!tr};
    return {id:"dsp",line:"No offer to accept. Make one, or pass.",at:['[data-do="dsPass"][data-who="'+gq(id)+'"]']};}
  const S0=tSim(),rec=E=>((tCur(me).perform)||{})[E.id]||{},ap=E=>(tCur(me).applied||{})[E.id];
  const open=withSlots(S0.envoys||[]).filter(E=>sameP(E.owner,me)&&(E.out==="Passed"||E.out==="Endorsed")&&resolveOpen(S0,E)&&(rec(E).edit||!ap(E)&&!rec(E).action&&!rec(E).skip&&!rec(E).failAccept));
  if(open.length){const E=open[0];
    if(ph==="council"){const mu=pfActs(E).includes("Muster"),f=guideForm(E,"perf",mu?"Muster":"Build",B.works),sea=curSeason();
      const rs=/^n:[^:]+:(.+)$/.exec((PF[E.id]||{}).sub||""),c=mu&&rs?raiseCost(me.board,rs[1]):0;
      return {id:"wk"+t,at:f.at,line:mu?(f.act==="Muster"?"Raise an Army"+(c?": "+gN(c)+" gold now, and its "+SUPPLY()+" every "+((seasonEcon()||{}).bill_season||"Winter"):"")+".":"Perform "+f.act+".")
        :sea+" gives "+open.length+" more "+E.dom+" action"+(open.length===1?"":"s")+". "+guideBuildLine(me,f)};}
    return {id:"pf"+E.id,line:"Your "+E.dom+" Envoy "+(E.out==="Endorsed"?"is ":"")+E.out+". Choose an action and perform it.",at:guideForm(E,"perf","","").at};}
  if(place)return place;
  if(ph==="envoy"){const who=S0.cur&&S0.cur.who,E=S0.curEnvoy;
    if(S0.waiting==="declare"&&S0.declPending.some(p=>sameP(p,me))){if(!sameP(S0.declPending[0],me))return {id:"wait",line:"Waiting for the other players.",at:[]};
      const nn=(tCur(me).decl||{}).n||{},tot=Object.keys(nn).reduce((a,k)=>a+(+nn[k]||0),0),w='[data-who="'+gq(id)+'"]';
      return tot<personalEnvoys(me)?{id:"decl",line:"Issue an "+G.domain+" Envoy. Its Authority is "+innateInf(me,G.domain,false)+".",at:['[data-do="decl"][data-dom="'+G.domain+'"][data-dv="1"]'+w]}
        :{id:"declock",line:"Submit it.",at:['[data-do="declock"]'+w]};}
    if(E&&who&&sameP(who,me))return {id:"v"+E.id,line:"Vote on "+E.owner.name+"'s "+E.dom+" Envoy: Support, Oppose or Abstain.",at:['.ct-foot [data-do="ctCast"]','[data-do="vote"]','#rlDock [data-do="ctShow"]'],row:true};   // any of the three
    if(!S0.done)return {id:"wait",line:"Waiting for the other players.",at:[]};}
  return guidePhaseTo(ph);}
// the hexes a Settlement can go on now, as the map lights them
function guideSites(me){const g=mapState().grid;if(!g)return [];const hx=decodeGrid(g).hex;
  return Object.keys(hx).filter(k=>hexFree(k)&&!settleBlock(me,k));}

// ---- the line and the mark on the page (guided page only) ----
let GSTEP=null,GKEY="",GMARK=null,GHOLD=false;   // GHOLD: the person moved the page since this step began, so it stays where they put it
const gSeen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;};
function guideTarget(g){const all=s=>[...document.querySelectorAll(s)];
  if(document.body.classList.contains("bat-on"))return g.at.length?all('#viewTabs [data-v="table"],#tabbar [data-v="table"]').find(gSeen)||null:null;   // a Battle is open over the Realm
  for(const s of g.at){const e=all(s).find(gSeen);if(e)return g.row&&e.closest(".tb-row")||e;}
  if(!g.at.length)return null;
  if(document.body.dataset.view!=="table")return all('#viewTabs [data-v="table"],#tabbar [data-v="table"]').find(gSeen)||null;   // away from the Realm view: its tab
  if(document.body.classList.contains("ph-map")){const t=all('#tabbar [data-v="table"]').find(gSeen);if(t)return t;}   // phone, on the Map tab: what to click is on the Realm tab
  for(const s of g.at){const p=all(s).map(e=>e.closest(".mfp.min")).find(Boolean);if(p)return all('#mfDock [data-p="'+p.id+'"]').find(gSeen)||null;}   // in a minimised panel: its button
  return null;}
function guideBox(){let el=document.getElementById("guideBox");if(!el){el=document.createElement("div");el.id="guideBox";el.className="guidebox";el.setAttribute("role","status");document.body.appendChild(el);}return el;}
function guideDraw(){const g=GSTEP,el=guideBox();
  if(!g){el.hidden=true;if(GMARK)GMARK.classList.remove("gd-on");GMARK=null;return;}
  el.hidden=false;const h='<span class="gd-l">'+esc(g.line)+'</span><span class="gd-b">'+(g.end?'<button data-do="guideend" data-nav="1">Carry on</button><button data-do="guideleave" data-nav="1">Leave</button>':'<button data-do="guideend" data-nav="1">End guide</button>')+'</span>';
  if(el._h!==h){el.innerHTML=h;el._h=h;}
  const e=guideTarget(g),svg=!!(e&&e.closest("svg"));
  if(GMARK&&GMARK!==e)GMARK.classList.remove("gd-on");GMARK=e;if(e&&!svg)e.classList.add("gd-on");
  const key=g.id+"|"+(e?(e.dataset.pf||"")+(e.getAttribute("value")||"")+(e.dataset.do||e.dataset.ts||e.dataset.dom||""):"");
  if(key!==GKEY){GKEY=key;GHOLD=false;}
  if(e&&!svg&&!GHOLD){const r=e.getBoundingClientRect(),n=y=>{const a=document.elementFromPoint(r.left+r.width/2,y);return !!a&&(e.contains(a)||a.contains(e));};
    if(!n(r.top+4)||!n(r.bottom-4))e.scrollIntoView({block:"center",inline:"nearest"});}
  if(svg&&g.area&&!GHOLD&&!mfOn()){const a=guideArea(g),d=a?Math.round((a.top+a.bottom-innerHeight)/2):0;   // the map is part of the page here: bring the lit hexes to the middle
    if(a&&(a.top<innerHeight*.2||a.bottom>innerHeight*.8)&&Math.abs(d)>4)window.scrollBy(0,d);}
  guidePut(el,e,g);}
// the lit hexes together, as one box
function guideArea(g){const L=g.at.flatMap(s=>[...document.querySelectorAll(s)]).filter(x=>x.closest("svg")&&gSeen(x)).map(x=>x.getBoundingClientRect());
  return L.length?{left:Math.min(...L.map(q=>q.left)),right:Math.max(...L.map(q=>q.right)),top:Math.min(...L.map(q=>q.top)),bottom:Math.max(...L.map(q=>q.bottom))}:null;}
// beside the target: clear of the choices around it, always on the screen
function guidePut(el,e,g){const W=innerWidth,H=innerHeight,phone=W<=700,w=el.offsetWidth,h=el.offsetHeight,m=8,top0=phone?m:Math.min(mfTop(),H/3)+m,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const put=(x,y)=>{el.style.left=Math.round(clamp(x,m,W-w-m))+"px";el.style.top=Math.round(clamp(y,top0,H-h-m-(phone?112:0)))+"px";};
  if(!e){put((W-w)/2,H-h-m-60);return;}
  let r=e.getBoundingClientRect();
  if(g.area)r=guideArea(g)||r;
  const grp=e.closest(".pf-chips,.pf-tiles,.dpask,.tb-row,.pf-go,.phpill,.ts-ph")||e,q=g.area?r:grp.getBoundingClientRect(),pan=e.closest(".mfp,.rl-side .dock,.rl-side .tot"),p=pan&&!phone?pan.getBoundingClientRect():null;
  if(p&&p.left-w-m>=m)return put(p.left-w-m,r.top+(r.bottom-r.top-h)/2);          // left of the panel the button is in
  if(p&&p.right+w+2*m<=W)return put(p.right+m,r.top+(r.bottom-r.top-h)/2);
  if(g.area&&r.right+w+2*m<=W)return put(r.right+m,(r.top+r.bottom-h)/2);
  const x=r.left+(r.right-r.left-w)/2,up=q.top-h-m,dn=q.bottom+m,upOk=up>=top0,dnOk=dn+h+m<=H-(phone?112:0);   // above or below its row
  put(x,(phone||q.top>H/2)?(upOk||!dnOk?up:dn):(dnOk||!upOk?dn:up));}
function guideRefresh(){try{GSTEP=guideNow();}catch(e){console.warn("guide",e);GSTEP=null;}guideDraw();}
DO.guideend=()=>{guideSet("off");guideRefresh();};
if(GUIDE_PAGE){
  const rt=renderTable;renderTable=function(){const x=rt.apply(this,arguments);guideRefresh();return x;};   // the step follows every redraw
  const rn=render;render=function(){const x=rn.apply(this,arguments);guideRefresh();return x;};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-do="pf"]');if(!b)return;const i=b.dataset.pf.lastIndexOf("|"),id=b.dataset.pf.slice(0,i),k=b.dataset.pf.slice(i+1);
    if(k==="action"){GPICK[id+"|action"]=1;delete GPICK[id+"|sub"];}else GPICK[id+"|sub"]=1;},true);
  {const f=pfMapPick;pfMapPick=function(k){const x=f(k);if(x&&PFM)GPICK[PFM+"|sub"]=1;return x;};}   // picked on the map
  setInterval(()=>{if(GSTEP)guideDraw();},250);
  ["wheel","touchmove","pointerdown","keydown"].forEach(ty=>document.addEventListener(ty,()=>{GHOLD=true;},{capture:true,passive:true}));
  ["scroll","resize"].forEach(ty=>window.addEventListener(ty,()=>{if(GSTEP)guideDraw();},{capture:true,passive:true}));
  {const m=document.getElementById("appMenu"),d=document.createElement("div");d.innerHTML='<button data-do="guideleave" data-nav="1">Leave guided game</button>';m.insertBefore(d,m.firstChild);}
  if(!GUIDE_ST)guideNewGame();else render();}
