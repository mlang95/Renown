// ===================== WHERE MOVES AND BATTLES HAPPENED, ON THE MAP (Dec 31 2026, designer) =====================
// "some way to know where on the map the pending battles are and where they were after they resolve ... because the armies move instantly".
// D.mlog, shared with every device: a Move {id, t, k:"m", s (whose: bqSideKey), pid, p: [Territories]} and a resolved Battle {id, t, k:"b", at, from, kind,
// win, sp, fr, A, B}, each side {s, pid, n, c0, c1, f}. Moves are kept for this turn and the last, Battles for the turns the Turn log shows.
// The map draws this turn's, and last turn's Battles faded. Display only: no rule reads it.
const MLOG_BATTLES=6;
let MLOG_N=0;   // ids without Math.random: the simulator seeds it, and a record must not change the game that follows
function mlogAdd(e){const T=tTurn();e.id=Date.now().toString(36)+"."+(D.active||0)+"."+(++MLOG_N);e.t=T;
  D.mlog=(D.mlog||[]).filter(x=>x.t<=T&&x.t>=T-(x.k==="b"?MLOG_BATTLES:1));D.mlog.push(e);return e;}
function mlogMove(s,pid,path){const p=(path||[]).filter((k,i,L)=>k&&k!==L[i-1]);if(p.length>1&&!setupOn())mlogAdd({k:"m",s,pid:pid==null?"":String(pid),p});}
function mlogPlace(k){const c=mapState().cells[k],s=c&&c.type!=="Army"?cellSett(k).s:null;return s?s.name||s.tier:"";}
const mlogMoves=(s,t)=>(D.mlog||[]).filter(e=>e.k==="m"&&e.t===t&&e.s===s);
// a Battle about to be settled (endBattle, before Spoils of War and before anything leaves the map)
function mlogBattle(win){const B=battle(),q=B.qid&&bq().find(x=>x.id===B.qid),from=sideHex(B.A),at=sideHex(B.B)||from;if(!at)return null;
  const rep=B.endRep&&B.endRep.sk===B.sk?B.endRep.rows:[],side=X=>{const sd=B[X],sa=sideArmy(sd),a=sa&&sa.a,r=rep.find(x=>x.X===X)||{};if(!a)return null;const c1=+a.count||0,gar=String(sd.aid||"").startsWith("g:");
    return {s:bqSideKey(sd),pid:sd.kind==="bandit"?"":String(sd.pid),n:sd.kind==="bandit"?"":gar?bqSideName(sd).split(" · ").pop():a.label||("Army "+a.id),g:gar?1:0,c0:Math.max(c1,+(B.start||{})[X]||0),c1,f:!c1?"wiped out":r.rout?"Routed":r.fb&&r.tac==="Fall Back"?"Fell Back":""};};
  const A=side("A"),Z=side("B");if(!A||!Z)return null;const mv=mlogMoves(A.s,tTurn()),src=String((q||{}).src||"");
  return {k:"b",at,from:from||at,kind:q&&q.kind==="siege"?"Siege Battle":q&&q.kind==="sally"?"Sally Forth":src.startsWith("Intercept")?"Intercept":"Battle",win:win==="A"||win==="B"?win:"",fr:mv.length?mlogPlace(mv[0].p[0]):"",A,B:Z};}

// ---- in words: the Turn log, the lines beside the map, the hover card and the hex's panel ----
function mlogSide(x){const p=x.pid&&pById(x.pid);return (p?tName(p):"Bandits")+(x.n?' '+(x.g?'Garrison of ':'')+esc(x.n):'')+' ('+x.c0+' → '+x.c1+(x.f?', '+x.f:'')+')';}
function mlogText(e){const w=e.win&&e[e.win],p=w&&w.pid&&pById(w.pid);
  return '<b>'+esc(e.kind)+'</b> · '+mlogSide(e.A)+(e.fr?' from '+esc(e.fr):'')+' attacked '+mlogSide(e.B)+' · <b>'+(w?(p?tName(p):"Bandits")+' won':'no winner')+'</b>'+(e.sp?' · Spoils of War '+(+e.sp).toLocaleString():'');}
function mlogGo(k){return ' <button class="tb-mini" data-do="mlgo" data-k="'+esc(k)+'" data-nav="1">map</button>';}
DO.mlgo=el=>{const k=el.dataset.k;if(mtool!=="Select"||(SEL&&D.players.some(q=>PT(q).holdMove)))return;INSP=k;SEL=null;D.view="table";render();setTimeout(()=>{mapShowCell(k);mlogRing(k);},30);};
function mlogLogItems(add,turns){(D.mlog||[]).filter(e=>e.k==="b"&&turns.includes(e.t)).forEach(e=>add(e.t,"battles",[e.A.pid,e.B.pid],mlogText(e)+mlogGo(e.at)));}
// Battles still to resolve: [{o, on, from, at}], the one being fought first
function mlogDue(){const B=battle(),L=(B.id?[{A:B.A,B:B.B,on:1,id:B.qid}]:[]).concat(bq().filter(o=>!B.id||o.id!==B.qid));
  return L.map(o=>{const from=sideHex(o.A),at=sideHex(o.B);return {o,on:o.on,from:from||at,at:at||from};}).filter(x=>x.at);}
function mlogRecent(){const T=tTurn();return (D.mlog||[]).filter(e=>e.k==="b"&&e.t>=T-1&&e.t<=T);}
function mlogAtHTML(k){const T=tTurn(),due=mlogDue().filter(x=>x.at===k||x.from===k),old=mlogRecent().filter(e=>e.at===k||e.from===k).reverse();
  return due.map(x=>'<div class="ml-row"><b>Battle to resolve</b> · '+esc(mlogDueName(x.o.A))+' <span class="note">vs</span> '+esc(mlogDueName(x.o.B))+(mods().battle?' <button class="tb-mini" data-do="battleopen" data-q="'+esc(x.o.id||"")+'">open ▸</button>':'')+'</div>').join("")+
    old.map(e=>'<div class="ml-row">'+(e.t===T?'':'<span class="note">Last turn</span> ')+mlogText(e)+'</div>').join("");}
function mlogDueName(sd){return sd.kind==="bandit"?"Bandits":bqSideName(sd);}

// ---- on the map: trails under the pieces, Battles over them ----
const mlogCol=pid=>{const p=pid&&pById(pid);return p?p.color:"#7a1414";};
function mlogOn(){return mapState().showTrace!==false;}
function mlogTrails(XY,R){if(!mlogOn())return "";const T=tTurn(),fought=new Set(mlogRecent().filter(e=>e.t<T).map(e=>e.A.s));
  return (D.mlog||[]).filter(e=>e.k==="m"&&(e.t===T||e.t===T-1&&fought.has(e.s))).map(e=>{const P=e.p.map(XY),n=P.length,c=mlogCol(e.pid),a=P[n-2],z=P[n-1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,u=[(z[0]-a[0])/l,(z[1]-a[1])/l],
      E=[z[0]-u[0]*R*.72,z[1]-u[1]*R*.72],f=v=>v.toFixed(1),h=R*.4,line=P.slice(0,-1).concat([[E[0]-u[0]*h*.8,E[1]-u[1]*h*.8]]).map(q=>f(q[0])+" "+f(q[1])).join("L"),
      tip=f(E[0]+u[0]*h*.5)+","+f(E[1]+u[1]*h*.5)+" "+f(E[0]-u[0]*h-u[1]*h*.8)+","+f(E[1]-u[1]*h+u[0]*h*.8)+" "+f(E[0]-u[0]*h+u[1]*h*.8)+","+f(E[1]-u[1]*h-u[0]*h*.8),o=P[0];
    return '<g pointer-events="none" class="ml-trail"'+(e.t===T?'':' opacity=".5"')+'><path d="M'+line+'" fill="none" stroke="#fff3d6" stroke-opacity=".85" stroke-width="'+f(R*.34)+'" stroke-linejoin="round" stroke-linecap="round"/>'+
      '<path d="M'+line+'" fill="none" stroke="'+c+'" stroke-width="'+f(R*.21)+'" stroke-linejoin="round" stroke-dasharray="'+f(R*.46)+' '+f(R*.2)+'"/>'+
      '<circle cx="'+f(o[0])+'" cy="'+f(o[1])+'" r="'+f(R*.26)+'" fill="'+c+'" stroke="#fff3d6" stroke-width="'+f(R*.07)+'"/><polygon points="'+tip+'" fill="'+c+'" stroke="#14100a" stroke-width="'+f(R*.07)+'" stroke-linejoin="round"/></g>';}).join("");}
const MLOG_SWORDS='<path d="M-5 4.6L5 -5.4M5 4.6L-5 -5.4M-5.8 1.4L-1.8 5.4M5.8 1.4L1.8 5.4" fill="none" stroke-width="1.7" stroke-linecap="round"/>';
function mlogMarks(XY,R){if(!mlogOn())return "";const T=tTurn(),used={},f=v=>v.toFixed(1);
  const spot=(from,at)=>{const a=XY(at),b=XY(from),near=from!==at&&hexDist(hk(from),hk(at))<=1,up=Math.abs(a[0]-b[0])>R*.5,x=near?(a[0]+b[0])/2+(up?0:R*1.05):a[0],y=near?(a[1]+b[1])/2-(up?R*.95:0):a[1]-R*.1,q=f(x)+","+f(y),i=used[q]=(used[q]??-1)+1;return [x+i*R*1.15,y,b[0]>a[0]];};
  const disc=(x,y,r,fill,ring,ink,cls)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r+R*.07)+'" fill="#14100a"/><circle'+(cls?' class="'+cls+'"':'')+' cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+fill+'" stroke="'+ring+'" stroke-width="'+f(R*.13)+'"/><g transform="translate('+f(x)+' '+f(y)+') scale('+(r/9.5).toFixed(3)+')" stroke="'+ink+'">'+MLOG_SWORDS+'</g>';
  let s=mlogDue().map(x=>{const [cx,cy]=spot(x.from,x.at);return '<g class="ml-b" data-cell="'+x.at+'" style="cursor:pointer">'+disc(cx,cy,R*.58,"#ffd54f","#b3261e","#14100a","ml-now")+'</g>';}).join("");
  const old=mlogRecent().sort((a,b)=>b.t-a.t);
  s+=old.map(e=>{const [cx,cy,flip]=spot(e.from,e.at),w=e.win&&e[e.win],c=w?mlogCol(w.pid):"#9a9a9a",h=R*.56,fs=R*.46,wd=R*.86,y=cy>R*1.7?cy-R*.36-h:cy+R*.42;
    const pill=(X,i)=>{const d=e[X],x=cx+(i?0:-wd);return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(wd)+'" height="'+f(h)+'" fill="'+mlogCol(d.pid)+'" stroke="'+(e.win===X?"#ffd54f":"#14100a")+'" stroke-width="'+f(R*(e.win===X?.1:.06))+'"/>'+
      '<text x="'+f(x+wd/2)+'" y="'+f(y+h*.74)+'" text-anchor="middle" font-size="'+f(fs)+'" font-weight="700" fill="#fff" stroke="#14100a" stroke-width="'+f(fs*.2)+'" paint-order="stroke" stroke-linejoin="round">'+(d.c1<=0||d.f==="Routed"?"✕":d.c0>d.c1?"−"+(d.c0-d.c1):"0")+'</text>';},
      L=flip?["B","A"]:["A","B"],o=e.win?L.slice().sort((a,b)=>(a===e.win)-(b===e.win)):L;   // the winner's box last: its gold frame stays whole
    return '<g class="ml-b" data-cell="'+e.at+'" style="cursor:pointer"'+(e.t===T?'':' opacity=".6"')+'>'+o.map(X=>pill(X,L.indexOf(X))).join("")+disc(cx,cy,R*.44,"#f3e9d2",c,"#2b2118")+'</g>';}).join("");
  return s;}

// ---- as it happens: a counter slides along each new Move, and a new result rises from its hex ----
let MLOG_SEEN=null;
function mlogRing(k){const sv=feelMap(),pl=sv&&hexPoly(sv,k);if(!pl)return;const g=mlogFx(sv),r=document.createElementNS("http://www.w3.org/2000/svg","polygon");r.setAttribute("points",pl.getAttribute("points"));r.setAttribute("class","fl-ring");g.appendChild(r);setTimeout(()=>r.remove(),1700);}
function mlogFx(sv){let g=sv.querySelector(".mp-feel");if(!g){g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","mp-feel");g.setAttribute("pointer-events","none");sv.appendChild(g);}return g;}
function mlogSlide(e){const sv=feelMap(),P=sv&&e.p.map(k=>hexPoly(sv,k)).filter(Boolean).map(hexMid);if(!P||P.length<2||feelStill())return;
  const c=document.createElementNS("http://www.w3.org/2000/svg","circle"),h=P[0][2],ms=Math.min(1600,450+P.length*170),t0=performance.now();c.setAttribute("r",(h*.42).toFixed(1));c.setAttribute("fill",mlogCol(e.pid));c.setAttribute("stroke","#fff");c.setAttribute("stroke-width",(h*.1).toFixed(1));mlogFx(sv).appendChild(c);
  const step=now=>{const q=Math.max(0,Math.min(1,(now-t0)/ms))*(P.length-1),i=Math.min(P.length-2,Math.floor(q)),u=q-i;c.setAttribute("cx",(P[i][0]+(P[i+1][0]-P[i][0])*u).toFixed(1));c.setAttribute("cy",(P[i][1]+(P[i+1][1]-P[i][1])*u).toFixed(1));
    if(q<P.length-1&&c.isConnected)requestAnimationFrame(step);else c.remove();};step(t0);}
function mlogFeel(first){const L=D.mlog||[];if(first||!MLOG_SEEN){MLOG_SEEN=new Set(L.map(e=>e.id));return;}
  const N=L.filter(e=>!MLOG_SEEN.has(e.id));N.forEach(e=>MLOG_SEEN.add(e.id));if(!mlogOn())return;
  N.filter(e=>e.t>=tTurn()-1).slice(-10).forEach((e,i)=>setTimeout(()=>{try{if(!feelLive())return;if(e.k==="m")mlogSlide(e);
    else{const w=e.win&&e[e.win],p=w&&w.pid&&pById(w.pid);mlogRing(e.at);feelFloat(e.at,"",w?(p?p.name:"Bandits")+" won":"No winner","proc",0);}}catch(x){console.warn("trace",x);}},i*260));}
