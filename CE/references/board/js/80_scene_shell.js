// ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ----
// Each settlement is a skyline (sky:core + tiled sky:fill) behind its holdings, faded toward the sky. The player's
// infrastructure is placed per sprites.SKYLINE (slot / edge / band / ground / gap / link / front); INFRA_SUPERSEDES
// hides the replaced piece; PLATE_NO_INFRA tiers get no slot/edge/band/front pieces (the shared road, bridge and
// aqueduct still pass them). The aqueduct is the farthest layer: only the sky is behind it. Each ward shows only its frontmost holding, with the
// raw material at the root of its chain as a terrain strip at its feet. Wonders stand on the capital's skyline.
// Ground = the loaded map's Grassland colour (hexstyle climate / map swatch), snow in Winter.
const SPR=DATA.sprites||null;
const SPR_RAW=new Set((SPR&&SPR.raw)||[]);
const SCN_STYLE=Object.assign({fade:0.2,sil:0,halo:0,lift:0,head:0},(SPR&&SPR.style)||{});   // skyline fade, silhouette strength, holding halo, skyline rise, extra sky
const SCN={sky:{Winter:["#5a6a88","#7a88a4","#9aa6bc","#b8c2d2"],Spring:["#4a8ad8","#6aa4e4","#8abcee","#b0d4f4"],
               Summer:["#1e6ad0","#3a86e0","#5aa2ea","#86c0f2"],Fall:["#3a3060","#7a4a6a","#c8705a","#e8a060"]},
           ground:{Winter:["#c8d4e2","#e8eef5"]},leaf:{Spring:"#7cc44e",Summer:"#2f7a26",Fall:"#d8742a"}};
function sceneInfra(){   // built infrastructure names, minus anything an upgrade replaces
  const on=n=>!!(S.infra||{})[n],sup=SPR.supersedes||{},hidden=new Set(Object.keys(sup).filter(on).map(k=>sup[k]));
  const out={};Object.keys(SPR.skyline||{}).forEach(n=>{if(on(n)&&!hidden.has(n))out[n]={kind:SPR.skyline[n][0],pos:SPR.skyline[n][1],
    bt:((S.itimer||{})[n]>0)||((S.idmg||{})[n]>0)};});
  return out;
}
function wardChains(sid){   // [{front, chain:[front..root], root}] using the board's own ward-sharing rule
  const occ=occupants(sid),ex=exemptionsOf(occ),byName={};occ.forEach(o=>{byName[o.name]=o;});
  const ridden=new Set(occ.filter(o=>ex.has(o.id)).map(o=>ex.hostOf[o.id]));
  return occ.filter(o=>!ridden.has(o.name)).map(f=>{const chain=[f];let cur=f,g=32;
    while(ex.has(cur.id)&&g--){const h=byName[ex.hostOf[cur.id]];if(!h)break;chain.push(h);cur=h;}
    return {front:f,chain,root:cur};});
}
function sceneLots(){
  const ord=S.settlements.filter(s=>s.capital).concat(S.settlements.filter(s=>!s.capital)),noInf=new Set(SPR.noInfra||[]);
  return ord.map(s=>{const items=[];
    wardChains(s.id).forEach(w=>{const k=SPR.key[w.front.name];if(!k)return;
      const ft=SPR_RAW.has(w.root.name)&&SPR.S["feet:"+w.root.name]?"feet:"+w.root.name:null;
      items.push({key:k,name:w.chain.map(x=>x.name).join(" ← "),bt:w.front.bt>0,ft});});
    for(let i=0,f=Math.max(0,wardUse(s.id).free);i<f;i++)items.push({key:"scenery:plot",name:"Open ward"});
    const wonders=s.capital?Object.keys(S.wonders||{}).filter(n=>S.wonders[n]&&SPR.key[n]).map(n=>({key:SPR.key[n],name:n,bt:(S.itimer||{})[n]>0})):[];
    return {s,items,wonders,bare:noInf.has(s.tier)};});
}
let ES_TAB="all";try{ES_TAB=localStorage.getItem("renown_es")||"all";}catch(e){}
// Empire filter bar: All / Holdings / Infrastructure / Armies filters the board sections AND the catalog (Holdings → the Holdings
// list, Infrastructure → the Infrastructure list, Armies → no catalog); "hide combat" hides combat / other effect chips
function renderEsBar(){const bar=document.getElementById("esBar"),col=document.getElementById("boardcol"),ap=document.getElementById("appBoard");if(!bar||!col)return;col.dataset.es=ES_TAB;if(ap)ap.dataset.es=ES_TAB;
  const n={h:S.placed.length,i:Object.keys(S.infra||{}).length+Object.keys(S.wonders||{}).length,a:(S.armies||[]).length},hc=document.getElementById("hideCombat");
  bar.innerHTML=[["all","All"],["h","Holdings "+n.h],...(RC.INFRA_ON===false?[]:[["i","Infrastructure "+n.i]]),["a","Armies "+n.a]].map(([k,l])=>'<button data-nav="1" data-es="'+k+'"'+(ES_TAB===k?' class="on"':'')+'>'+l+'</button>').join("")+
    '<button data-nav="1" data-hc="1" class="chipb'+(hc&&hc.checked?' on':'')+'" title="hide combat / other effect chips on cards">hide combat</button>';
  bar.querySelectorAll("[data-es]").forEach(b=>b.onclick=()=>{ES_TAB=b.dataset.es;try{localStorage.setItem("renown_es",ES_TAB);}catch(e){}
    const want=ES_TAB==="h"?"pursuit":ES_TAB==="i"?"infra":null,t=want&&document.querySelector('#tabs .tab[data-k="'+want+'"]');if(t&&tab!==want)t.click();renderEsBar();});
  const hb=bar.querySelector("[data-hc]");if(hb&&hc)hb.onclick=()=>{hc.checked=!hc.checked;render();};}
// Armies in the scene: on the grass right of the Settlement they're inside, or of the Settlement nearest them on the map
function sceneArmies(SL){const p=playerOfBoard(S),out=SL.map(()=>[]);if(!p)return out;
  (S.armies||[]).forEach(a=>{let i=-1;const x=armyInside(p,a);
    if(x&&sameP(x.q,p))i=SL.findIndex(L=>L.s.id===x.s.id);
    else{const k=armyHex(p,a);if(k){let bd=1e9;SL.forEach((L,j)=>{const sk=settHex(p,L.s);if(!sk)return;const d=hexDist(hk(k),hk(sk));if(d<bd){bd=d;i=j;}});}}
    if(i>=0)out[i].push(a);});
  return out;}
const WON_GAP=12;   // px between the core and the first Wonder on each side (clears the left / right slot pieces)
function renderScene(){
  const box=document.getElementById("sceneBox");if(!box)return;
  const on=!!(SPR&&S.settlements.length);box.hidden=!on;if(!on){box.innerHTML="";return;}
  const sea=SCN.sky[curSeason()]?curSeason():"Summer",LIFT=SCN_STYLE.lift||0,SG=38+(SCN_STYLE.head||0),G=SG+LIFT,H=G+10,pal=Object.assign({},SPR.P),sky=SCN.sky[sea];
  pal.l=sea==="Winter"?null:SCN.leaf[sea];let gl=G;   // gl: ground line draw() stands art on (SG for the skyline on the rise)
  const INF=sceneInfra(),has=n=>!!INF[n],SW=k=>(SPR.S[k]||[""])[0].length;
  // ---- layout: lot width from its holdings and its skyline core
  const lots=[],placed=[],gapW=has("Bridges")?18:12;let x=12;
  const SL=sceneLots(),AR=sceneArmies(SL),GW=SL.map((L,i)=>Math.max(gapW,(AR[i]||[]).length*18+6));
  SL.forEach((L,i)=>{if(i)x+=GW[i-1];
    const core="sky:core:"+L.s.tier,cw=SW(core)||16,hw=L.items.reduce((a,it)=>a+SW(it.key)+2,0)-2;
    // Wonders stand outward of the core and its left / right slot pieces, alternating left, right, left …, 26 px apart
    const wn=L.wonders.length,wside=Math.ceil(wn/2);
    // a right-hand front piece (Road Wardens) stands clear of the holdings, to the right of the rightmost one
    const fr=L.bare?0:Object.keys(INF).filter(n=>INF[n].kind==="front"&&INF[n].pos==="right"&&SPR.S["inf:"+n]).reduce((a,n)=>Math.max(a,SW("inf:"+n)+2),0);
    const Lw=Math.max(hw+6+2*fr,cw+(L.bare?12:28)+(wn?2*(WON_GAP+wside*26):0),40),x0=x;let hx=x0+Math.floor((Lw-hw)/2);
    L.items.forEach(it=>{const rows=SPR.S[it.key];if(!rows)return;placed.push({rows,x:hx,w:rows[0].length,it});hx+=rows[0].length+2;});
    lots.push({x0,x1:x0+Lw-1,Lw,L});x+=Lw;});
  const W=Math.max(x+(SL.length?Math.max(12,GW[SL.length-1]):12),120),cv=document.createElement("canvas");cv.width=W;cv.height=H;
  const c=cv.getContext("2d");let seed=W*31+sea.length*977+placed.length;const R=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const px=(a,b,col)=>{c.fillStyle=col;c.fillRect(a,b,1,1);};
  const rgb=h=>h[0]==="#"?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h.match(/\d+/g).map(Number);
  const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return "rgb("+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(",")+")";};
  const skyAt=y=>sky[Math.max(0,Math.min(3,Math.floor(y/(G/4))))];
  for(let y=0;y<G;y++){const i=Math.min(3,Math.floor(y/(G/4))),b0=Math.floor(i*G/4);
    for(let q=0;q<W;q++)px(q,y,(i>0&&y===b0&&(q+y)%2)?sky[i-1]:sky[i]);}
  if(sea==="Summer"){c.fillStyle="#fff4b0";c.fillRect(W-24,5,6,6);c.fillRect(W-25,6,8,4);c.fillRect(W-23,4,4,8);}
  if(sea==="Fall"){c.fillStyle="#ffe8b0";c.fillRect(W-20,6,3,3);}
  if(sea==="Spring"){c.fillStyle="#ffffff";for(let q=18;q<W;q+=70){c.fillRect(q,6,10,2);c.fillRect(q+4,5,5,1);}}
  const occ=[];
  const SHADE="#141a2a",DARK=new Set(["k","K","d","u"]);
  pal.L=pal.l?mix(pal.l,pal.d,.3):null;
  // everything is drawn opaque, back to front, so nearer pieces hide whatever is behind them; a piece under
  // construction or damaged (alpha<1) is drawn paler (more sky in it), never see-through
  const draw=(rows,ox,alpha,tint,track,oyOverride)=>{if(!rows)return;const oy=oyOverride!=null?oyOverride:gl-(rows.length-1);
    if(alpha<1)tint=Math.min(.8,(tint||0)+.45);
    rows.forEach((row,y)=>{for(let q=0;q<row.length;q++){const ch=row[q];if(ch==="."||ch==="g"||((ch==="l"||ch==="L")&&!pal.l))continue;
      let col=pal[ch]||"#f0f";if(ch==="l"&&sea==="Spring"&&R()<.15)col="#f4a8c8";
      if(tint){if(SCN_STYLE.sil)col=mix(col,mix(skyAt(oy+y),SHADE,DARK.has(ch)?.55:.32),SCN_STYLE.sil);col=mix(col,skyAt(oy+y),tint);}
      px(ox+q,oy+y,col);if(track)(occ[ox+q]=occ[ox+q]||[]).push(oy+y);}});};
  const halo=(rows,ox)=>{const oy=G-(rows.length-1);c.fillStyle=pal.k;
    rows.forEach((row,y)=>{for(let q=0;q<row.length;q++){const ch=row[q];if(ch==="."||ch==="g"||((ch==="l"||ch==="L")&&!pal.l))continue;
      [[1,0],[-1,0],[0,-1]].forEach(([dx,dy])=>c.fillRect(ox+q+dx,oy+y+dy,1,1));}});};
  const al=n=>INF[n]&&INF[n].bt?0.45:1,T=SCN_STYLE.fade;
  // ---- gaps between settlements: which one carries the single bridge
  const gaps=[];for(let i=0;i<=lots.length;i++)gaps.push({i,x0:i?lots[i-1].x1+1:0,x1:i<lots.length?lots[i].x0-1:W-1,between:i>0&&i<lots.length});
  const between=gaps.filter(g=>g.between),bridgeGap=has("Bridges")?(between.length?between[Math.floor((between.length-1)/2)]:gaps[gaps.length-1]):null;
  // ---- span: one aqueduct, the farthest layer. It joins the first and last settlement that carries infrastructure
  // (not PLATE_NO_INFRA), ends hidden behind their cores; with only one such settlement it runs off the right edge.
  if(LIFT){const g0=sea==="Winter"?SCN.ground.Winter[1]:((mapPal((D.map||{}).grid)||{}).plains||"#7fa452");
    c.fillStyle=mix(g0,skyAt(SG),.35);c.fillRect(0,SG+1,W,G-SG);gl=SG;}                // the rise the skyline stands on
  const anchors=lots.filter(o=>!o.L.bare);
  if(has("Market Hall")&&anchors.length){const k="inf:Market Hall",w=SW(k),mid=o=>o.x0+Math.floor(o.Lw/2);
    const a0=mid(anchors[0]),a1=anchors.length>1?mid(anchors[anchors.length-1]):W;
    for(let q=a0;q<=a1;q+=w)draw(SPR.S[k],q,al("Market Hall"),Math.min(.6,T+.2),false);}
  // ---- skylines
  lots.forEach(o=>{const t=o.L.s.tier,core="sky:core:"+t,fill="sky:fill:"+t,cw=SW(core),cx=o.x0+Math.floor((o.Lw-cw)/2),bare=o.L.bare,sa=settUnbuilt(o.L.s)?0.45:1;
    const inf=n=>!bare&&has(n);
    for(let q=o.x0,fw=SW(fill);fw&&q<=o.x1-fw+1;q+=fw+1)draw(SPR.S[fill],q,sa,T,true);
    const by=(kd,ps)=>Object.keys(INF).filter(n=>INF[n].kind===kd&&(ps==null||INF[n].pos===ps)&&inf(n)&&SPR.S["inf:"+n]);
    by("slot","left").forEach(n=>{const k="inf:"+n;draw(SPR.S[k],Math.max(o.x0,cx-SW(k)+3),al(n),T,true);});
    by("slot","right").forEach(n=>{const k="inf:"+n;draw(SPR.S[k],Math.min(o.x1-SW(k)+1,cx+cw-3),al(n),T,true);});
    o.L.wonders.forEach((wd,i)=>{const w=SW(wd.key),j=Math.floor(i/2),wx=i%2?cx+cw+WON_GAP+j*26:cx-WON_GAP-w-j*26;
      draw(SPR.S[wd.key],Math.max(o.x0,Math.min(o.x1-w+1,wx)),wd.bt?0.45:1,T,true);});
    draw(SPR.S[core],cx,sa,T,true);
    // centre slot (Chapel, then the Cathedral that replaces it) stands in front of the core, so a Chapel shorter than the core shows
    by("slot","center").forEach(n=>{const k="inf:"+n;draw(SPR.S[k],o.x0+Math.floor((o.Lw-SW(k))/2),al(n),T,true);});
    {let ex=o.x0;by("edge","left").forEach(n=>{draw(SPR.S["inf:"+n],ex,al(n),T,true);ex+=SW("inf:"+n)+1;});}   // left edge pieces side by side (March-Tower, Muster Field)
    by("edge","right").forEach(n=>draw(SPR.S["inf:"+n],o.x1-SW("inf:"+n)+1,al(n),T,true));
    by("band").forEach(n=>{const k="inf:"+n,w=SW(k);for(let q=o.x0;q<=o.x1-w+1;q+=w)draw(SPR.S[k],q,al(n),T,true);
      const tw="inf:"+n+":tower";if(SPR.S[tw]){draw(SPR.S[tw],o.x0,al(n),T,true);draw(SPR.S[tw],o.x1-SW(tw)+1,al(n),T,true);}});});
  gl=G;
  // ---- ground, roads, gaps (trees or stream + bridge)
  const grass=(mapPal((D.map||{}).grid)||{}).plains||"#7fa452";
  const gr=sea==="Winter"?SCN.ground.Winter:[mix(grass,"#ffffff",.18),grass];
  c.fillStyle=gr[0];c.fillRect(0,G,W,1);c.fillStyle=gr[1];c.fillRect(0,G+1,W,H-G-1);
  const road=Object.keys(INF).find(n=>INF[n].kind==="ground");
  if(road&&lots.length){const stone=INF[road].pos==="stone",r0=lots[0].x0,r1=lots[lots.length-1].x1,rg=al(road)<1?.45:0,pv=col=>rg?mix(col,grass,rg):col;   // one road joining every settlement
    for(let q=r0;q<=r1;q++)for(let y=G+2;y<=G+4;y++)px(q,y,pv(stone?((q+y)%3?pal.t:pal.u):((q*7+y)%5?pal.b:pal.d)));}
  gaps.forEach(g=>{const mid=Math.floor((g.x0+g.x1)/2);
    if(g===bridgeGap){const wc=al("Bridges")<1?mix(pal.e,grass,.45):pal.e;for(let q=mid-5;q<=mid+5;q++)for(let y=G;y<H;y++)px(q,y,wc);
      draw(SPR.S["inf:Bridges"],mid-Math.floor(SW("inf:Bridges")/2),al("Bridges"),0,true);}
    else if(!(g.i>0&&(AR[g.i-1]||[]).length))draw(SPR.S["scenery:tree"],mid-Math.floor(SW("scenery:tree")/2),1,0,true);});
  // ---- holdings, then the terrain at their feet, then foreground pieces
  if(SCN_STYLE.halo)placed.forEach(p=>halo(p.rows,p.x));
  placed.forEach(p=>draw(p.rows,p.x,p.it.bt?0.45:1,0,true));
  placed.forEach(p=>{if(p.it.ft){const f=SPR.S[p.it.ft];draw(f,p.x+Math.floor((p.w-f[0].length)/2),1,0,true);}});
  const SCA=[];{const own=playerOfBoard(S),keepP=pal.p,keepPs=pal.P;if(own){pal.p=own.color;pal.P=mix(own.color,"#000000",.3);}
    lots.forEach((o,i)=>{let ax=o.x1+3;(AR[i]||[]).forEach(a=>{const rows=SPR.S["army:"+(a.retinue||BANDIT_DEFAULT_RETINUE)];if(!rows)return;
      draw(rows,ax,1,0,true);SCA.push({x:ax,w:rows[0].length,h:rows.length,name:(a.label||("Army "+a.id))+" · "+(a.retinue||"")+" ×"+(a.count||0)});ax+=rows[0].length+2;});});
    pal.p=keepP;pal.P=keepPs;}
  lots.forEach(o=>{if(o.L.bare)return;Object.keys(INF).filter(n=>INF[n].kind==="front"&&SPR.S["inf:"+n]).forEach(n=>{const k="inf:"+n;
    draw(SPR.S[k],INF[n].pos==="right"?o.x1-SW(k)+1:o.x0,al(n),0,true);});});
  if(sea==="Winter"){occ.forEach((ys,q)=>{if(!ys)return;const t=Math.min(...ys);px(q,t,"#ffffff");});
    for(let i=0;i<W/2;i++)px(Math.floor(R()*W),Math.floor(R()*G),"#ffffff");}
  if(sea==="Spring")for(let i=0;i<W/10;i++)px(Math.floor(R()*W),G+2+Math.floor(R()*6),R()<.5?"#f4e04a":"#f4a8c8");
  if(sea==="Summer")for(let i=0;i<W/14;i++)px(Math.floor(R()*W),G+2+Math.floor(R()*6),"#2a6a1e");
  if(sea==="Fall")for(let i=0;i<W/8;i++)px(Math.floor(R()*W),Math.floor(R()*G),R()<.5?"#d8742a":"#b8432f");
  const avail=box.clientWidth||600,z=Math.max(2,Math.min(4,Math.floor((avail-4)/W)));
  cv.style.width=(W*z)+"px";cv.style.height=(H*z)+"px";
  const hit=e=>{const q=Math.floor(e.offsetX/z),y=Math.floor(e.offsetY/z),h=placed.find(p=>q>=p.x&&q<p.x+p.w&&y>=G-p.rows.length);
    {const ah=SCA.find(a=>q>=a.x&&q<a.x+a.w&&y>=G-a.h);if(ah)return ah.name;}
    if(h)return h.it.name;const L=lots.find(l=>q>=l.x0&&q<=l.x1);return L?(L.L.s.name||L.L.s.tier):"";};
  cv.onmousemove=e=>{const t=hit(e);cv.title=window.dispName?window.dispName(t):t;};   // display names (NAME_DISPLAY), e.g. Castle Yard
  cv.onclick=e=>{const q=Math.floor(e.offsetX/z),L=lots.find(l=>q>=l.x0&&q<=l.x1);if(L&&L.L.s.id!==activeSid){activeSid=L.L.s.id;render();}};
  const lb=document.createElement("div");lb.className="scnlabels";lb.style.width=(W*z)+"px";
  lots.forEach(o=>{const s=o.L.s,sp=document.createElement("span");sp.textContent=s.name||s.tier;sp.className=s.id===activeSid?"on":"";
    {const pl=playerOfBoard(S),SL=pl?settStatus(pl,s):[],L=[...new Set(SL.map(o=>o.st))];if(L.length){sp.insertAdjacentHTML("afterbegin",L.map(t=>stIcon(t,12)).join("")+" ");sp.dataset.tipl=SL.map(o=>[o.txt].concat(stFrom(o)).join("\n")).join("\n");}}
    sp.style.left=(o.x0*z)+"px";sp.style.width=(o.Lw*z)+"px";sp.onclick=()=>{activeSid=s.id;render();};lb.appendChild(sp);});
  box.innerHTML="";box.appendChild(cv);box.appendChild(lb);
}
window.addEventListener("resize",()=>{renderScene();});
// the header follows the page; past the first screen-top it drops its secondary rows so the Table stays usable
// header: no scroll-driven resizing (a header that shrinks on scroll shortens the page, which un-scrolls it, which grows the
// header again — the flicker). Its height is measured whenever its own size changes and published as --tbh.

// ---- settlements overview (read-only; build/place happens in the Pursuits section) ----
function renderSettlements(){
  const grid=document.getElementById("setGrid");grid.innerHTML="";const SET=DATA.settlements;
  const byTier={};S.settlements.forEach(s=>byTier[s.tier]=(byTier[s.tier]||0)+1);
  let avail=0,used=0,tax=0;
  const wtx=winterTax(S),tmod=t=>{const b=SET[t].tax_income||0;return b?b+Math.max(-b,wtx.mod):0;};
  S.settlements.forEach(s=>{const wu=wardUse(s.id);avail+=wu.cap;used+=wu.used;});tax=wtx.total;
  Object.keys(byTier).forEach(t=>{
    const lbl=document.createElement("div");
    lbl.innerHTML=t+' ×'+byTier[t]+' <span class="note">('+SET[t].wards+'w'+(SET[t].tax_income?', '+(wtx.mod?'<s>'+SET[t].tax_income+'</s> ':'')+tmod(t)+'g':'')+')</span>';
    const sp=document.createElement("div");sp.className="note";sp.textContent="";
    grid.appendChild(lbl);grid.appendChild(sp);
  });
  if(!S.settlements.length){const d=document.createElement("div");d.className="note";d.textContent="no settlements — add them in the Pursuits section";grid.appendChild(d);grid.appendChild(document.createElement("div"));}
  const unplaced=S.placed.filter(p=>p.sid==null).length;
  document.getElementById("wards").textContent=used+" / "+avail+(unplaced?("  ("+unplaced+" unplaced)"):"");
  {const ws=document.getElementById("wardsS");if(ws)ws.textContent=used+" / "+avail;}
  document.getElementById("tax").textContent=fmt(tax)+(wtx.src.length?" ("+wtx.src.join(", ")+")":"");
  const bar=document.getElementById("wardbar");bar.innerHTML="";const pct=avail?Math.min(100,used/avail*100):0;
  const f=document.createElement("span");f.style.width=pct+"%";f.style.background=used>avail?cvar("--upkeep"):cvar("--income");
  const rest=document.createElement("span");rest.style.width=(100-pct)+"%";rest.style.background=cvar("--barbg");
  bar.appendChild(f);bar.appendChild(rest);
}

// ---- treasury ----
const trIn=document.getElementById("treasury");
trIn.value=S.treasury;document.getElementById("turn").textContent=S.turn;
document.getElementById("autoNet").checked=S.autoNet;
trIn.oninput=()=>{S.treasury=+trIn.value||0;save();treasLive();};
document.getElementById("autoNet").onchange=e=>{S.autoNet=e.target.checked;save();};
document.getElementById("endturn").onclick=()=>{
  boardEndTurn(S);trIn.value=S.treasury;document.getElementById("turn").textContent=S.turn;save();render();
};
document.getElementById("poMinus").onclick=()=>{S.po=Math.max(PO_MIN,(S.po||0)-1);save();render();};
document.getElementById("poPlus").onclick=()=>{S.po=Math.min(PO_MAX,(S.po||0)+1);save();render();};
document.querySelectorAll("[data-gold]").forEach(b=>b.onclick=()=>{S.treasury=(S.treasury||0)+(+b.dataset.gold);trIn.value=S.treasury;save();treasLive();});

// ---- toolbar ----
document.getElementById("clear").onclick=()=>{const b=activeBoard();b.placed=[];b.settlements=startSettlements();b.startSig=startSig();b.infra={};b.wonders={};b.armies=[];nameAllSetts();reindex();save();render();renderList();};
document.getElementById("export").onclick=()=>{const b=new Blob([JSON.stringify(D,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="renown_build.json";a.click();};
document.getElementById("import").onclick=()=>document.getElementById("file").click();
document.getElementById("file").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{try{const j=JSON.parse(rd.result); if(j&&j.players){D=j;}else{D={players:[newPlayer(1)],active:0,view:D.view,renown:1,map:D.map};D.players[0].board=Object.assign(newBoard(),j);} normalizeD(); D.active=0; reindex();
    trIn.value=S.treasury;document.getElementById("turn").textContent=S.turn;document.getElementById("autoNet").checked=S.autoNet;
    save();render();renderList();}catch(err){alert("bad json");}};rd.readAsText(f);};
document.getElementById("addArmy").onclick=()=>{const kU=oneRet(S)?null:kitInUse(S),rn=oneRet(S)||(kU||{}).retinue||"Levy",L=EQ.retinues[rn]||{};S.armies.push(Object.assign({id:nextId(S.armies),label:"",upkeep:L.cost||0,retinue:rn,count:0,endurance:L.endurance||0,fatigue:0,weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None",strained:false,blunder:false,open:true},kU||{}));shareKit(S,garrisonGear(S));save();render();};
document.getElementById("hideCombat").onchange=render;
document.getElementById("search").oninput=renderList;

document.getElementById("ver").textContent=DATA.version;
if(DATA.draftNote)document.getElementById("draftNote").textContent="Renown v"+DATA.version+" · "+DATA.draftNote;   // Dec 26 2026 (designer): the alpha note
if(DATA.warnings&&DATA.warnings.length)document.getElementById("assump").innerHTML="<span class='warn'>"+DATA.warnings.join("<br>")+"</span>";
else document.getElementById("assump").closest("details").remove();

// ---- top bar ⋯ (phones): modules, theme, shape ----
document.getElementById("tbMore").onclick=()=>{document.body.classList.toggle("tbopen");mnavSync();};
// ---- claim lock, enforced at the event level (capture phase, before any handler): on a server game you change only
// your claimed player's board; spectators (no claim) can't act at the Table, turn strip or Realm. Browsing stays free.
const LK_NAV='summary,.pcaret,.caret,.stitle,[data-nav],#export,#tabs .tab,#search,#typeFilters,#typeFilters *,#hideCombat,.kw,[data-tok],[data-goto],[data-mc],.vtab,.pchip,[data-claim]';
const LK_EDIT='button,input,select,textarea,[draggable="true"]';
// shared Table state: Duke only (Renown moves by Edicts and End turn; Season by End turn); Bandit controls: Host (or Duke)
const LK_DUKE='[data-ts="sea-"],[data-ts="sea+"],[data-ts="rn-"],[data-ts="rn+"],#rnMinus,#rnPlus,#rnVal,.sdbtn,#applyStart';
const LK_MAPSETUP='#mGen,#mCodeGo,#mImp,#mFile,#mClear,#mPreset,#mSeedN,#mPl,#mW,#mH,#mShape,#mCode';   // Host during setup, Duke always
const LK_HOST='.bcn,.bct,.bcx,.bcr,.bcv,.bcm,#bGrow,#bSpawn,.bAuto';
function lockTarget(el){if(!lockOn())return null;
  if(el.closest(LK_DUKE))return "duke";
  if(el.closest(LK_MAPSETUP))return (firstHostOpen()&&canHost())?null:"duke";
  if(el.closest(LK_HOST)&&!canHost())return "host";
  if(el.closest("[data-claim],#viewTabs,#tbMore,#appMenu,.tbextra,#hud,.modalcard,#mnav,#chatDock"))return null;
  const rp=el.closest("#viewRealm [data-pi]");if(rp){const q=D.players[+rp.dataset.pi];return q&&!mine(q)?q:null;}
  if(el.closest("#appBoard,#playerBar")){const q=D.players[D.active];return q&&!mine(q)?q:null;}
  if(!myClaimP()&&el.closest("#viewTable,#turnStrip,#setupPanel,#viewRealm,#viewBattle"))return "spectator";
  return null;}
function lockBlock(e){const el=e.target;if(!(el instanceof Element))return null;const t=lockTarget(el);if(!t)return null;
  if(t==="spectator"&&(e.type==="pointerdown"&&el.closest("#rlMap")||e.type==="click"&&(el.closest("[data-insp-x]")||mtool==="Select"&&el.closest("#rlMap [data-cell]"))))return null;   // spectators inspect anything (designer, Dec 15 2026)
  const hit=el.closest(LK_EDIT+","+LK_NAV);if(hit&&hit.matches(LK_NAV))return null;return t;}
["pointerdown","click","change","input","keydown","dragstart","drop"].forEach(ty=>document.addEventListener(ty,e=>{
  if(ty==="keydown"&&(e.key==="Tab"||e.key==="Escape"))return;
  const t=lockBlock(e);if(!t)return;
  e.stopImmediatePropagation();if(ty!=="pointerdown")e.preventDefault();
  if(ty==="click")flash(t==="spectator"?"claim a player to act":t==="duke"?"Duke only":t==="host"?"Host only":"\ud83d\udd12 "+t.name+"'s board");
  if(ty==="change"||ty==="input")setTimeout(render,0);},true));
document.addEventListener("click",e=>{if(document.body.classList.contains("tbopen")&&!e.target.closest("#appMenu,#tbMore,.tbextra"))document.body.classList.remove("tbopen");});
document.addEventListener("click",e=>{const v=e.target.closest("#viewTable [data-mz]");if(v){mapZoom(v.dataset.mz==="fit"?"fit":+v.dataset.mz);}
  const b=e.target.closest("[data-bs]");if(b&&b.closest(".bside-nav")){BSIDE=b.dataset.bs;render();}});
let BSIDE="";   // phone Battle view: which side card to show (per device, not synced)
// ---- admin unlock ----
function adminUI(){const st=document.getElementById("adminState");if(st)st.innerHTML=ADMIN?'<b style="color:var(--order)">ON</b>':'off';
  document.body.classList.toggle("is-admin",ADMIN);}
async function adminSet(on){
  if(!on){ADMIN=false;try{sessionStorage.removeItem(gkey("renown_admin"));sessionStorage.removeItem(gkey("renown_pin"));}catch(e){}adminUI();render();flash("the Duke steps down");return;}
  const pin=(document.getElementById("adminPin")||{}).value||"";
  if(API.online){let ok=false,open=false;
    try{const h={"Content-Type":"application/json"};if(TOKEN)h["X-Renown-Token"]=TOKEN;
      const r=await fetch(API_BASE+"/api/admin",{method:"POST",headers:h,body:JSON.stringify({pin})});const j=await r.json().catch(()=>({}));ok=!!j.ok;open=!!j.open;}catch(e){}
    if(!ok){flash("wrong Duke PIN");return;}if(open)flash("Duke unlocked (server has no PIN set)");}
  ADMIN=true;try{sessionStorage.setItem(gkey("renown_admin"),"1");if(pin)sessionStorage.setItem(gkey("renown_pin"),pin);}catch(e){}const pi=document.getElementById("adminPin");if(pi)pi.value="";
  adminUI();render();if(API.online)flash("the Duke presides");else flash("Duke unlocked (offline)");}
document.getElementById("adminOn").onclick=()=>adminSet(true);document.getElementById("adminOff").onclick=()=>adminSet(false);
document.getElementById("adminPin").onkeydown=e=>{if(e.key==="Enter")adminSet(true);};
adminUI();
// ---- turn strip: Turn · Season · Renown/Era · Phase · Host · End turn (one place for all turn state) ----
// first Host (setup): any seated player can take the Host token, or hand it back, until the first turn gets going
function firstHostOpen(){return !tBegun()&&!TB().phaseTs;}
function firstHostBtn(){if(!firstHostOpen())return "";const me=meP(),hp=hostP(),t=TB();
  if(!me||!seated().some(p=>sameP(p,me)))return ' <span class="note">(sit at the Table to claim Host)</span>';
  if(t.hostSet&&sameP(hp,me))return '<button data-ts="host-off" title="hand the Host token back">give up Host</button>';
  if(t.hostSet)return "";                                   // someone has claimed it; they can give it up
  return '<button data-ts="host-on" title="take the Host token for the first turn">take first Host</button>';}
// ---- HUD: the active player's numbers in one condensed row (label over value); click a cell to jump to its panel ----
function hudSign(v){return (v>0?"+":v<0?"\u2212":"\u00b1")+Math.abs(Math.round(v)).toLocaleString();}
function hudData(p){const b=p.board,sn=seasonNet(b),m=sn.m,rows=poModRows(b,true),po=b.po||0,dbl=1;
  const wu=withBoard(b,()=>(b.settlements||[]).reduce((a,s)=>{const w=wardUse(s.id);a.u+=w.used;a.c+=w.cap;return a;},{u:0,c:0}));
  const caps=withBoard(b,()=>({a:eraCap("armies"),s:eraCap("max_settlements")}));
  const fRows=rows.filter(r=>r.side==="faith"&&r.n),dRows=rows.filter(r=>r.side==="doubt"&&r.n);
  return {gold:b.treasury||0,net:sn.net,infl:inflGained(p),env:personalEnvoys(p),po,
    faith:(m.faith||0)+fRows.reduce((a,r)=>a+r.n,0)*dbl,doubt:(m.doubt||0)+dRows.reduce((a,r)=>a+r.n,0)*dbl,pieceF:m.faith||0,pieceD:m.doubt||0,fRows,dRows,dbl,
    craft:m.craft||0,band:(poBandName(po)||[])[0]||"",armies:(b.armies||[]).length,armyCap:caps.a,
    setts:settCount(b),settCap:caps.s,wu,dom:b.domains||{},edicts:edictTotal(p),flags:p===D.players[D.active]?boardFlags().length:0};}
// descriptor lines per HUD value for any player (HUD title, player table hover)
function hudTips(p,h){h=h||hudData(p);const b=p.board,sg=v=>(v>0?"+":"")+v;
  const po=["Public Order "+h.po+" · "+h.band,"Faith +"+h.faith+" / Doubt +"+h.doubt+" at the next Empire Phase"+(h.dbl>1?" (modifiers ×2)":""),
    "  pieces: Faith +"+h.pieceF+" / Doubt +"+h.pieceD].concat(h.fRows.map(r=>"  Faith +"+r.n+" · "+r.k)).concat(h.dRows.map(r=>"  Doubt +"+r.n+" · "+r.k));
  let infl=[];try{infl=influenceRows(b).filter(r=>r.val||r.cnt).map(r=>"  "+r.k+(r.cnt>1?" ×"+r.cnt:"")+" "+sg(r.val)+(r.tip?"\n"+r.tip.split("\n").map(x=>"    · "+x).join("\n"):""));}catch(e){}
  const W=withBoard(b,()=>(b.settlements||[]).map(s=>{const w=wardUse(s.id);return "  "+(s.capital?"★ ":"")+(s.name?s.name+" · ":"")+s.tier+" · Wards "+w.used+"/"+w.cap;}));
  return {gold:goldBreakTxt(goldBreak(b)),
    infl:["Influence this turn "+inflPool(p)].concat(infl).join("\n"),
    env:["Envoys "+h.env,"  "+currentEra()+" (Era) "+(+eraRec().personal_envoys||1)].join("\n"),
    po:po.join("\n"),
    armies:["Armies "+h.armies+(h.armyCap!=null?" / "+h.armyCap+" ("+currentEra()+")":"")+(eraNextTxt("armies")?" · "+eraNextTxt("armies"):"")].concat((b.armies||[]).map(a=>"  "+(a.label||("Army "+a.id))+" · "+(a.retinue||"")+" ×"+(a.count||0))).join("\n"),
    setts:["Settlements "+h.setts+(h.settCap!=null?" / "+h.settCap:"")+(eraNextTxt("max_settlements")?" · "+eraNextTxt("max_settlements"):"")+" · Wards "+h.wu.u+"/"+h.wu.c].concat(W).join("\n"),
    edicts:"Renown "+h.edicts,
    dom:DOMAINS.map(d=>d+" "+(+(h.dom[d])||0)+" · "+domBand(+(h.dom[d])||0)).join("\n")};}
function renderHUD(){const el=document.getElementById("hud");if(!el)return;const p=D.players[D.active];if(!p){el.innerHTML="";return;}
  const h=hudData(p),cls=v=>v>0?"up":v<0?"dn":"";
  let left=null;try{const R=tSim();const pool=R.pool[p.id]??inflPool(p);left=pool-(R.spent[p.id]||0);}catch(e){}
  const cell=(col,lab,val,pop,tip)=>{const [cv,cx]=col.split(" ");return '<div class="hc'+(cx?' '+cx:'')+(HPOP===pop?' on':'')+'" style="--hcol:var('+cv+')" data-pop="'+pop+'" title="'+esc(tip||"")+'">'+(HUD_ICON[pop]?'<span class="hi">'+HUD_ICON[pop]+'</span>':'')+'<span class="hl">'+lab+'</span><span class="hv">'+val+'</span></div>';};
  const ST=["Untested","Rising","Established","Sovereign"],dom=DOMAINS.map(d=>{const v=h.dom[d]||0,i=ST.indexOf(domBand(v)),rk=(DBOARD.innate_influence_own_envoys||{})[domBand(v)];
    return '<span title="'+esc(d+" "+v+" · "+domBand(v)+(rk!=null?" · Rank "+rk+" (Authority "+rk+", vote up to "+rk+")":""))+'" class="st'+i+'">'+(domIcon(d)?'<span class="hi">'+domIcon(d)+'</span>':'')+'<em>'+d.slice(0,3)+'</em>'+v+(rk!=null?'<sup>'+rk+'</sup>':'')+'</span>';}).join("");
  const poTip=["Public Order "+h.po+" · "+h.band,"Faith +"+h.faith+" / Doubt +"+h.doubt+" at the next Empire Phase"+(h.dbl>1?" (modifiers ×2)":""),
    "  pieces: Faith +"+h.pieceF+" / Doubt +"+h.pieceD].concat(h.fRows.map(r=>"  Faith +"+r.n+" · "+r.k)).concat(h.dRows.map(r=>"  Doubt +"+r.n+" · "+r.k)).join("\n");
  const bst=Math.max(0,...D.players.map(edictTotal)),lead=bst>0&&h.edicts===bst;
  el.innerHTML='<div class="hrow">'+
    cell("--order","Gold",fmtG(h.gold)+' <small class="'+cls(h.net)+'">'+hudSign(h.net)+'</small>',"gold","Treasury · this Season's net (income, Winter tax, trade, upkeep) — click for the breakdown")+
    cell("--influence","Influence",(left!=null?left:hudSign(h.infl).replace("\u00b1","")),"infl","Influence you have this turn"+(left!=null?" (gain "+h.infl+")":""))+
    cell("--envoy","Envoys",h.env+(h.env?' <span class="note">× '+eraActions(false)+'</span>':''),"env","Envoys this turn × the actions each one performs")+
    cell("--income wide","Public Order",(h.po>0?"+":"")+h.po+' <small>'+esc(h.band)+'</small> <small class="up">Faith '+h.faith+'</small> <small class="dn">Doubt '+h.doubt+'</small>',"po",poTip)+
    '<span class="hbr"></span><div class="hc wide'+(HPOP==="dom"?' on':'')+'" style="--hcol:var(--build)" data-pop="dom" title="Domain values (colour = Standing)"><span class="hl">Domains</span><span class="hv hdom">'+dom+'</span></div>'+
    cell("--battle","Armies",h.armies+(h.armyCap!=null?"/"+h.armyCap:""),"armies","Armies / Era cap")+
    cell("--season","Settlements",h.setts+(h.settCap!=null?"/"+h.settCap:"")+' <small>Wards '+h.wu.u+'/'+h.wu.c+'</small>',"setts","Settlements / Era cap · Wards used / available")+
    cell("--order","Renown",h.edicts+(lead?" ★":""),"edicts","Renown earned"+(bst?" · most "+bst:""))+'</div>'+hudMoneyRow(p,h);feelHud();}
// HUD third row (designer, Dec 14 2026): each Season's gold under its tree (current outlined, next tinted, Winter's bill), the year,
// Craft and Extort (what you collect / pay at the Extort step). Click a Season for its lines.
function hudSeasons(b){const E=seasonEcon(),cur=curSeason(),O0=SEAS_ORDER.length?SEAS_ORDER:SEASONS,ci=Math.max(0,O0.indexOf(cur)),O=O0.slice(ci).concat(O0.slice(0,ci)),nx=O[1%O.length];   // from this Season on
  return O.map(s=>{const g=goldBreak(b,s);return {s,g,net:g.net,bill:g.cost.reduce((a,x)=>a+x[1],0),cur:s===cur,next:s===nx&&!!E};});}
function hudMoneyRow(p,h){const b=p.board,I=DATA.icons||{},cls=v=>v>0?"up":v<0?"dn":"",K=v=>v?fmtK(v):"0";   // compact (4k, 5.5k); exact figures in the hover
  const c=(col,x,lab,val,pop,tip,ico)=>'<div class="hc'+(x?' '+x:'')+(HPOP===pop?' on':'')+'" style="--hcol:var('+col+')" data-pop="'+esc(pop)+'" title="'+esc(tip||"")+'">'+(ico?'<span class="hi">'+ico+'</span>':'')+'<span class="hl">'+lab+'</span><span class="hv">'+val+'</span></div>';
  let out="";
  if(seasonEcon()){const S4=hudSeasons(b),yr=S4.reduce((a,x)=>a+x.net,0);
    out+=S4.map(x=>c("--season","hsea"+(x.cur?" cur":"")+(x.next?" nx":""),x.s,'<b class="'+cls(x.net)+'">'+K(x.net)+'</b>'+(x.bill?' <small class="dn"><i>bill </i>'+K(x.bill)+'</small>':''),
        "sea:"+x.s,goldBreakTxt(x.g)+(x.cur?"\n(this Season)":x.next?"\n(next Season)":""),I[x.s.toLowerCase()])).join("")+
      c("--order","","Year",'<b class="'+cls(yr)+'">'+K(yr)+'</b>',"year","The four Seasons' gold together: "+hudSign(yr),I.gold);}
  let ex={i:0,o:0};try{extortFlows(p).forEach(r=>{if(r.dir==="in")ex.i+=+r.t||0;else ex.o+=+r.t||0;});}catch(e){}
  out+=c("--craft","","Craft",h.craft,"craft","Craft X",I.craft)+
    c("--craft","","Extort",K(ex.i-ex.o)+(ex.i&&ex.o?' <small>in '+fmtK(ex.i)+' · out '+fmtK(-ex.o)+'</small>':''),"extort","Extort at the next Extort step: collected "+fmtG(ex.i)+" / paid "+fmtG(ex.o),I.extort);
  return '<div class="hrow hmoney">'+out+'</div>';}
// Turn · (Year) · Age — Age, starting Year and (Age of Renown) each player's Rising are picked during setup
function ageStripHTML(){const a=ageRec(),y=curYear(),edit=firstHostOpen()&&canHost(),me=meP();
  let h='<span class="ts-i"><span class="note">Turn</span> <b>'+tTurn()+'</b>'+(y!=null?' <span class="note ts-yr">(Year '+y+')</span>':'');
  if(edit){h+=' <select data-ts-age title="Age"><option value="">— Age —</option>'+AGE_L.map(x=>'<option'+(x.name===D.age?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>';
    if(a)h+=' <input type="number" data-ts-year min="'+a.years[0]+'" max="'+a.years[1]+'" value="'+(D.year0!=null?D.year0:a.years[0])+'" style="width:64px" title="starting Year '+a.years[0]+'–'+a.years[1]+'">';}
  else if(a)h+=' <b class="ts-age">'+esc(a.name)+'</b>';
  if(a&&!a.rising&&firstHostOpen()&&me&&canAct(me))h+=' <span class="note">Rising</span> <select data-ts-rise><option value="">—</option>'+
    DOMAINS.map(d=>'<option'+(d===me.board.ageRising?' selected':'')+'>'+d+'</option>').join('')+'</select>';
  return h+'</span>';}
document.addEventListener("change",e=>{const el=e.target;if(!el.closest||!el.closest("#turnStrip,#setupPanel"))return;
  if(el.hasAttribute("data-ts-age")){if(el.value)D.age=el.value;else delete D.age;delete D.year0;D.yearsGone=0;{const a=ageRec();if(a)D.year0=rollAgeYear(a);}applyAgeStart();save();render();}
  else if(el.hasAttribute("data-ts-year")){const a=ageRec();if(!a)return;D.year0=Math.max(a.years[0],Math.min(a.years[1],Math.round(+el.value||a.years[0])));save();render();}
  else if(el.hasAttribute("data-ts-rise")){const me=meP();if(!me)return;if(el.value)me.board.ageRising=el.value;else delete me.board.ageRising;
    me.board.domains=startDomsFor(me);save();render();}});
// ---- Setup Order (RULES › Setup): shown from Start game until the Host begins Turn 1's first phase ----
function setupOn(){return !!D.started&&firstHostOpen();}
// a game kept in this browser (no server): anyone at the device may start it
function localGame(){try{return !SYNC.ready;}catch(e){return true;}}
// "Before the game" card: the table as it stands goes into Setup
DO.handstart=()=>{if(D.started)return;if(!seated().length)D.players.forEach((p,i)=>{const x=PT(p);x.seat=i;x.seatTs=i+1;});
  HOTSEAT=true;try{localStorage.setItem(gkey("renown_hotseat"),"1");}catch(e){}   // one device runs the table: AI seats take their turn as Host too
  D.started=true;if(!mapState().grid)mapState().auto=-1;setupAutoMap();SETUP_STEP=null;save();render();};
// Setup opens on a map (Dec 24 2026), drawn again when players join or leave until the Host draws one or a piece is placed
function setupAutoMap(){const M=D.map||{};if(!M.auto||!MG||!setupOn()||!canHost()||Object.keys(M.cells||{}).length)return;
  const n=Math.max(2,Math.min(7,atTable().length));if(M.auto===n)return;const z=boardFor(n);
  if(generateMap(MP.Default?"Default":Object.keys(MP)[0],Math.floor(Math.random()*100000),n,z.w,z.h,z.shape)){M.auto=n;save();}}
const shapeName=x=>x[0].toUpperCase()+x.slice(1)+": a corner each";
// Setup, Select Map: the Host draws it here, for the players at the table
DO.sumap=()=>{const s=document.getElementById("suMap");if(!s||!canHost()||!setupOn())return;const M=mapState(),n=Math.max(2,Math.min(7,atTable().length)),sh=document.getElementById("suShape"),z=boardFor(n,sh?!!sh.value:null);
  if(Object.keys(M.cells||{}).length&&!confirm("Draw a new map? The pieces placed on this one are removed."))return;
  if(sh)M.shaped=!!sh.value;
  if(!generateMap(s.value,Math.floor(Math.random()*100000),n,z.w,z.h,z.shape))return;
  Object.assign(M,{cells:{},outlaw:{},camps:{},markers:[]});delete M.auto;save();render();};
// Setup, Determine Host: who is Host first
DO.suhost=el=>{if(!el.value)return;TB().host=el.value;TB().hostSet=true;save();render();};
function renderSetup(){const el=document.getElementById("setupPanel");if(!el)return;document.body.classList.toggle("setup-on",setupOn());
  if(!setupOn()){el.hidden=true;el.innerHTML="";return;}el.hidden=false;
  const M=mapState(),g=M.grid,a=ageRec(),hp=hostP(),P=atTable(),need=banOpt("bandits")?+BAN.outlawStart||0:0,HO=hamletOn();
  const ok=v=>v?'<b class="su-ok">\u2713</b>':'<b class="su-no">\u00b7</b>',dot=p=>'<span class="pdot" style="background:'+p.color+'"></span>';
  const rise=a&&!a.rising?P.map(p=>({p,d:p.board.ageRising||""})):null;
  const dep=P.map(p=>{const st=mapSetts().filter(x=>String(x.cell.player)===String(p.id));
    return {p,town:st.some(x=>x.cell.type==="Town"),ham:!HO||st.some(x=>x.cell.type==="Hamlet"),oc:outlawOf(p).filter(o=>!isWild(o)).length,fl:charterFlags(p).length};});
  const rows=[
    ["Select Map",!!g,(g?esc(g.preset)+' · seed '+g.seed+' · '+gridSize(g):canHost()?'':'the Host picks the map')+
      (canHost()&&MG?'<div class="tb-row"><select id="suMap" aria-label="Map">'+mapOptions(g)+'</select>'+(q=>q.shape?'<select id="suShape" aria-label="Map shape"><option value="">Rectangle</option><option value="1"'+(g&&!M.auto?g.shape?' selected':'':shapesOn()?' selected':'')+'>'+shapeName(q.shape)+'</option></select>':'')(boardFor(Math.max(2,Math.min(7,P.length)),true))+'<button data-do="sumap">'+(g?'Draw another':'Draw the map')+'</button></div>':'')],
    ["Select Age",!!a&&(!rise||rise.every(x=>x.d)),(canHost()?'<select data-ts-age aria-label="Age"><option value="">\u2014 choose \u2014</option>'+AGE_L.map(x=>'<option value="'+esc(x.name)+'"'+(x.name===D.age?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':a?esc(a.name):'the Host picks the Age')+
      (a?' Year '+curYear()+(a.rising?' · everyone starts Rising in '+esc(a.rising):''):'')+(rise?'<br>'+(meP()&&canAct(meP())?'You start Rising in <select data-ts-rise aria-label="Rising"><option value="">\u2014 choose \u2014</option>'+
        DOMAINS.map(d=>'<option value="'+d+'"'+(d===meP().board.ageRising?' selected':'')+'>'+d+'</option>').join('')+'</select><br>':'')+rise.map(x=>dot(x.p)+esc(x.p.name)+' '+esc(x.d||"\u2014")).join(' · '):'')],
    ["Select "+FAC_TERM,P.every(p=>p.board.faction),P.map(p=>dot(p)+esc(p.name)+' '+esc(p.board.faction||"\u2014")).join(' · '),herOn()],
    ["Determine Host",!!TB().hostSet,canHost()?'<select data-do="suhost">'+(TB().hostSet?'':'<option value="">\u2014 choose \u2014</option>')+P.map(p=>'<option value="'+p.id+'"'+(TB().hostSet&&sameP(p,hp)?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>':hp?dot(hp)+esc(hp.name):'\u2014'],
    ["Deploy",dep.every(x=>x.town&&x.ham&&x.oc>=need&&!x.fl),
      // how to place, and buttons that arm the map's tool for you (the suggested-spot overlay comes on with them)
      '<div class="note">Your capital Town goes on a Hill within Range '+(+RC.CAPITAL_EDGE_RANGE||0)+' of the board edge'+(HO?'; your Hamlet exactly Range '+(+RC.HAMLET_RANGE||1)+' from it':'')+(need?'; '+
        need+' Outlaw Country Territories, the first exactly Range '+(+RC.OUTLAW_BUFFER_RANGE||2)+' from your Town'+(HO?', none within Range '+(+RC.OUTLAW_BUFFER_RANGE||2)+' of your Hamlet':''):'')+'.</div>'+
      ((()=>{const me=meP(),x=me&&dep.find(y=>sameP(y.p,me));if(!g||!x||!canAct(me))return "";
        const b=(t,l,done)=>'<button data-setup-arm="'+t+'" data-nav="1"'+(done?' class="on"':'')+'>'+(done?'✓ ':'')+l+' ▸</button>';
        return '<div class="tb-row">'+b("Town","place your Town",x.town)+(HO?b("Hamlet","place your Hamlet",x.ham):"")+(need?b("Outlaw Country","place Outlaw Country",x.oc>=need):"")+'<span class="note">then click a hex on the map</span></div>';})())+
      dep.map(x=>dot(x.p)+esc(x.p.name)+' Town '+ok(x.town)+(HO?' Hamlet '+ok(x.ham):'')+(need?' Outlaw '+x.oc+'/'+need:'')+(x.fl?' <span class="su-fl">\u2691'+x.fl+'</span>':'')+
      (g&&x.town&&(!x.ham||x.oc<need)&&canAct(x.p)?' <button data-setup-auto="'+x.p.id+'" title="Hamlet toward the middle of the map, Outlaw Country behind the capital">auto-place \u25b8</button>':'')).join('<br>')],
    ["Starting Holdings",P.every(p=>!withBoard(p.board,setupHoldFlags).length),P.map(p=>dot(p)+esc(p.name)+' '+setupHoldHTML(p)).join('<br>')],
    ["Wild Outlaw Country",wildDone(),(()=>{const n=Object.keys(wildZones()).length,c=wildCount();
      return '<label><input type="checkbox" data-setup-hardcore="1"'+(hardcore()?' checked':'')+(canHost()?'':' disabled')+'> Hardcore</label> · '+
        n+(c!=null?'/'+c:'')+' zones'+
        '<br>'+BAN_OPT_LBL.filter(([k])=>k in (BAN.options||{})).map(([k,l])=>'<label><input type="checkbox" data-setup-banopt="'+k+'"'+(banOpt(k)?' checked':'')+(canHost()?'':' disabled')+'> '+l+'</label>').join(' · ')+
      (canHost()&&g?(wildDone()?' <button data-setup-wild="redo">redo</button>':' <button data-setup-wild="1">place \u25b8</button>'):'');})(),banOpt("bandits")]].filter(r=>r[3]!==false);
  // stepper: one step open at a time (the first not done, unless you stepped elsewhere); the panel closes once Turn 1 begins
  if(SETUP_STEP==null||SETUP_STEP>=rows.length){const f=rows.findIndex(r=>!r[1]);SETUP_STEP=f<0?rows.length-1:f;}
  const k=SETUP_STEP,r=rows[k],last=k===rows.length-1;
  el.innerHTML='<div class="su-step"><b>Setup</b> <span class="su-chips">'+rows.map((x,i)=>'<button data-setup-go="'+i+'" data-nav="1" class="su-chip'+(i===k?' on':'')+(x[1]?' ok':'')+'" title="'+esc(x[0])+'">'+(x[1]?'\u2713':(i+1))+' '+esc(x[0])+'</button>').join('')+'</span></div>'+
    '<div class="su-body"><div class="su-t"><span class="su-n">'+(k+1)+'/'+rows.length+'</span> <b>'+r[0]+'</b> '+ok(r[1])+'</div><div class="su-d">'+r[2]+'</div>'+
    '<div class="su-nav">'+(k>0?'<button data-setup-go="'+(k-1)+'" data-nav="1">\u25c2 back</button>':'')+(!last?'<button data-setup-go="'+(k+1)+'" data-nav="1">next \u25b8</button>':'')+
    '<button data-setup-begin="1" class="'+(rows.every(x=>x[1])?'on':'')+'"'+(canHost()?'':' disabled')+'>Begin Turn 1 \u2014 '+esc(T_PHL.empire)+'</button>'+
    '<span class="note">'+rows.filter(x=>x[1]).length+'/'+rows.length+' done</span></div></div>';}
// Start of Turn 1 check-in (RULES › Player Setup): each player resolves their Start of the Empire Phase effects — Standing
// "Perform …" actions through the Empire Phase effect stack, and Standing "each Empire Phase" Faith / Doubt once, on Check in
function checkedIn(p){return !!PT(p).checkin;}
function checkinFD(p){const dv=p.board.domains||{},out=[];
  dbActive(p.board).forEach(x=>{const nm=x.free?"Studium Generale · "+x.name:x.name,m1=x.text.match(EP_LOW),m2=!m1&&x.text.match(EP_SELF);
    if(m2)out.push({q:p,side:m2[1].toLowerCase(),n:+m2[2],src:nm});
    if(m1)D.players.forEach(q=>{if(sameP(q,p)||sameAlliance(String(q.id),String(p.id)))return;
      if(((q.board.domains||{})[m1[1]]||0)<(dv[m1[1]]||0))out.push({q,side:m1[2].toLowerCase(),n:+m1[3],src:nm});});});
  return out;}
function checkinTxt(r){return r.q.name+": "+r.side[0].toUpperCase()+r.side.slice(1)+" +"+r.n+" ("+r.src+")";}
function checkinHTML(p){const ci=PT(p).checkin,fd=ci?ci.fx||[]:checkinFD(p).map(checkinTxt);
  return '<div class="su-ci">'+empireHoldingHTML(p,true)+'<div class="tb-row">'+pTok(p,14)+'<b>'+esc(p.name)+'</b>'+(fd.length?' <span class="note">'+fd.map(esc).join(' · ')+'</span>':'')+
    (ci?' <b class="su-ok">✓</b>':' <button data-do="checkin" data-who="'+p.id+'">Check in</button>')+'</div></div>';}
DO.checkin=el=>{const p=pOf(el);if(!p||!canAct(p)||!setupOn()||checkedIn(p))return;const rows=checkinFD(p);
  rows.forEach(r=>{if(r.side==="faith")addFaith(r.q.board,r.n);else gainDoubt(r.q.board,r.n);});
  PT(p).checkin={turn:tTurn(),fx:rows.map(checkinTxt)};PT(p).checkin.fx.forEach(x=>noteAdd(p,"Start of Turn 1: "+x));save();render();};
// Starting Holdings picker: the capital takes RC.SETUP_CAPITAL_PICKS eligible Raw Materials, the Hamlet RC.SETUP_HAMLET_PICKS (setupHamletOpts)
function setupHoldHTML(p){const ed=canAct(p)&&(HOTSEAT||sameP(p,meP()));
  return withBoard(p.board,()=>{const cap=capitalSett(),ham=S.settlements.find(s=>s.tier==="Hamlet"),fl=setupHoldFlags().length;
    const slot=(s,k,n,opts,ph)=>{if(!s||!n)return '';const got=S.placed.filter(q=>q.setup&&q.sid===s.id);
      return esc(s.tier)+' '+got.map(q=>'<b>'+esc(q.name)+'</b>'+(ed?' <button data-setup-rm="'+q.id+'" data-who="'+p.id+'">×</button>':'')).join(' ')+
        (ed&&got.length<n?' <select data-setup-hold="'+k+'" data-who="'+p.id+'"><option value="">— '+ph+' —</option>'+opts.filter(x=>canPlace(x,s.id).ok).map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>':
          (got.length?'':' —'));};
    return [slot(cap,"cap",+RC.SETUP_CAPITAL_PICKS||0,cap?NAMES.filter(n=>setupRawOK(n,cap.id)):[],setupPickLbl()),
      slot(ham,"ham",+RC.SETUP_HAMLET_PICKS||0,setupHamletOpts(ham),setupHamletLbl())].filter(Boolean).join(' · ')+
      (fl?' <span class="su-fl">⚑'+fl+'</span>':'');});}
document.addEventListener("change",e=>{const el=e.target.closest&&e.target.closest("[data-setup-hold]");if(!el||!el.value)return;const p=pOf(el);
  if(!p||!canAct(p)||!setupOn())return;const n=el.value;el.disabled=true;
  // Dec 14 2026: a select left on screen (missed redraw, another device's save) can't add a second pick, and a pick lands only where it was chosen
  let why="";withBoard(p.board,()=>{const cap=el.dataset.setupHold==="cap",s=cap?capitalSett():S.settlements.find(x=>x.tier==="Hamlet"),max=+(cap?RC.SETUP_CAPITAL_PICKS:RC.SETUP_HAMLET_PICKS)||0;
    if(!s){why="no "+(cap?"capital":"Hamlet");return;}if(S.placed.filter(q=>q.setup&&q.sid===s.id).length>=max){why=(s.name||s.tier)+" already has its starting Holding"+(max===1?"":"s");return;}
    const r=placeHolding(n,null,s.id);if(!r.forced){S.placed=S.placed.filter(q=>q!==r.np);why=n+" can't go in "+(s.name||s.tier);}});
  if(why){flash(why);render();return;}
  noteAdd(p,"Starting Holding: "+n);save();render();});
document.addEventListener("click",e=>{const b=e.target.closest("[data-setup-rm]");if(!b)return;const p=pOf(b);if(!p||!canAct(p)||!setupOn())return;
  const id=+b.dataset.setupRm;withBoard(p.board,()=>{S.placed=S.placed.filter(q=>!(q.id===id&&q.setup));});save();render();});
let SETUP_STEP=null;
const BAN_OPT_LBL=[["outlaw_grows","Outlaw Country grows"],["outlaw_clearable","Outlaw Country clears"],["era_standing","Bandit Standing by Era"],
  ["spring_spawn","Spring spawns camps"],["spring_mechanics","Bandit Mechanics in Spring"],["bandit_armies","Bandit Armies at "+(BAN.armyThreshold||25)]];
document.addEventListener("click",e=>{const b=e.target.closest("[data-setup-go]");if(!b)return;SETUP_STEP=+b.dataset.setupGo;renderSetup();});
document.addEventListener("click",e=>{const am=e.target.closest("[data-setup-arm]");if(am){mtool=am.dataset.setupArm;PLACE_OPEN=true;mapState().showStarts=true;D.view="table";render();
    const m=document.getElementById("rlMap");if(m)m.scrollIntoView({behavior:"smooth",block:"center"});return;}});
document.addEventListener("click",e=>{const au=e.target.closest("[data-setup-auto]");if(au){const p=pById(au.dataset.setupAuto);if(!p||!canAct(p))return;
    const why=autoDeploy(p);flash(why?p.name+": "+why:p.name+": "+[hamletOn()?"Hamlet":"",banOpt("bandits")?"Outlaw Country":""].filter(Boolean).join(" and ")+" placed");save();render();return;}
  const bo=e.target.closest("[data-setup-banopt]");if(bo){const k=bo.dataset.setupBanopt;if(!canHost()||!setupOn()){bo.checked=banOpt(k);flash("Host only, during Setup");return;}
    D.banditOpts=Object.assign({},D.banditOpts,{[k]:bo.checked});flash(((BAN_OPT_LBL.find(x=>x[0]===k)||[])[1]||k)+" "+(bo.checked?"on":"off"));save();render();return;}
  const hc=e.target.closest("[data-setup-hardcore]");if(hc){if(!canHost()||!setupOn()){hc.checked=hardcore();flash("Host only, during Setup");return;}
    D.hardcore=hc.checked;const n=mapState().wildSeeded?rescatterWild():null;
    flash("Hardcore "+(D.hardcore?"on":"off")+(n!=null?" · "+n+" Wild Outlaw Country zone"+(n===1?"":"s")+" placed":""));save();render();return;}
  const w=e.target.closest("[data-setup-wild]");if(w){if(!canHost()){flash("Host only");return;}const n=w.dataset.setupWild==="redo"?rescatterWild():placeWildOutlaw();flash(n?n+" Wild Outlaw Country zone"+(n>1?"s":"")+" placed":"no room for Wild Outlaw Country");save();render();return;}
  const b=e.target.closest("[data-setup-begin]");if(!b)return;if(!canHost()){flash("Host only");return;}if(!wildDone()){placeWildOutlaw();save();}
  setupCamps();D.players.forEach(p=>(p.board.settlements||[]).forEach(s=>nameSett(p,s)));D.players.forEach(p=>{if(checkedIn(p))return;const L=checkinFD(p);L.forEach(r=>{if(r.side==="faith")addFaith(r.q.board,r.n);else gainDoubt(r.q.board,r.n);});PT(p).checkin={turn:tTurn(),fx:L.map(checkinTxt)};});
  const sp=seasonStart();save();tSetPhase(sp||"empire");});
// Dec 31 2026 (designer): the Host's corrections (Season, Year, the phase) wait behind a pencil, and the phase's steps behind its name
let TS_FIX=false,TS_STEPS=false;
function renderTurnStrip(){const el=document.getElementById("turnStrip");if(!el)return;
  if(!D.started||setupOn()){const E=seasonEcon();if(E&&E.start_season&&SEAS[E.start_season]&&D.season!==E.start_season)D.season=E.start_season;}   // pre-game shows the start Season
  const ph=tPhase(),hp=hostP(),hc=canHost(),nx=tNext(ph);
  const me=meP(),unseated=me&&!seated().some(p=>sameP(p,me)),pre=!D.started||setupOn(),steps=pre?[]:(DATA.phaseSteps||{})[ph]||[];   // before Turn 1: no phase strip or End turn
  const fix=TS_FIX&&(ADMIN||hc),cs=pre?-1:phaseStepIdx();
  const cap=s=>s.length>28?s.slice(0,27).replace(/\s+\S*$/,"")+"…":s;
  el.innerHTML=(unseated?newGameOn()?'<button class="ts-seat" data-goto="table">New game ▸</button>':'<button class="ts-seat" data-do="sit" data-i="'+(()=>{const m=seatMap();let i=0;while(m[i])i++;return i;})()+'">Take a seat ▸</button>':'')+
    (()=>{let on=false;try{on=!!SYNC.ready;}catch(e){}if(!on||D.started)return "";
      const rc=readyCheck(),mc=myClaimP(),rdy=mc&&isReady(mc);
      let h='<span class="ts-i" title="'+esc(rc.seat.map(p=>p.name+": "+(isReady(p)?"ready":claimOf(p)?"not ready":"unclaimed")).join("\n"))+'"><span class="note">Ready</span> <b>'+rc.n+'/'+rc.seat.length+'</b></span>';
      if(mc)h+='<button class="ts-ready'+(rdy?' on':'')+'" data-ts="ready">'+(rdy?'\u2713 ready':'ready up')+'</button>';
      if(ADMIN||canHost())h+='<button class="ts-start" data-ts="start"'+(rc.all||ADMIN?'':' disabled')+' title="'+(rc.all?'begin Setup on this map: players, seats, cultures and '+FAC_TERMS+' carry over; each player then acts only on their own board':'every seated player must claim and ready up')+'">Start game</button>';
      return h;})()+
    ageStripHTML()+
    '<span class="ts-i ts-se">'+(fix?'<button data-ts="sea-" title="previous Season">◂</button>':'')+'<b class="ts-sea">'+(fix?SEAS_ORDER.map(s=>'<span'+(s===curSeason()?'':' aria-hidden="true"')+'>'+esc(s)+'</span>').join(""):esc(curSeason()))+'</b>'+(fix?'<button data-ts="sea+" title="next Season">▸</button>':'')+'</span>'+
    (RC.YEAR_TRACK   // Dec 16 2026 (designer): the 10-year game reads the Year of play (Year 1 = the starting Year); −/+ still step the Season count
      ?'<span class="ts-i"><span class="note">Year</span>'+(fix?'<button data-ts="rn-" title="Season count −1">−</button>':'')+'<b>'+Math.ceil((D.renown||1)/(+RC.SEASONS_PER_YEAR||4))+'</b><span class="note">/'+(+RC.GAME_YEARS||10)+'</span>'+(fix?'<button data-ts="rn+" title="Season count +1">+</button>':'')+'<b class="ts-era" title="Era">'+esc(currentEra())+'</b></span>'
      :'<span class="ts-i"><span class="note" title="Season count">Season</span>'+(fix?'<button data-ts="rn-">−</button>':'')+'<b>'+(D.renown||1)+'</b>'+(fix?'<button data-ts="rn+">+</button>':'')+'<b class="ts-era" title="Era">'+esc(currentEra())+'</b></span>')+
    '<span class="ts-i ts-ho"><span class="note">Host</span> <b>'+(hp?esc(hp.name):'—')+'</b>'+(hp&&!TB().hostSet?' <span class="note">(default)</span>':'')+(unseated?'':firstHostBtn())+'</span>'+
    (pre?'':'<span class="ts-i ts-ph"><b>'+esc(T_PHL[ph])+'</b><span class="ts-now">'+esc(cs>=0&&steps[cs]?steps[cs][0]:"")+'</span>'+(steps.length?'<button class="ts-more" data-ts="steps" data-nav="1" aria-expanded="'+TS_STEPS+'" title="the steps of this phase">'+(TS_STEPS?'▴':'▾')+'</button>':'')+(hc?'<button class="ts-nx'+(fix?' fix':'')+'" data-ts="ph" title="'+esc(T_PHL[nx])+'">▸</button>':'')+'</span>')+
    ((ADMIN||hc)?'<button class="ts-pen'+(fix?' on':'')+'" data-ts="fix" data-nav="1" aria-pressed="'+fix+'" title="'+(fix?'done correcting':'correct the Season, Year or phase')+'">✎</button>':'')+
    (steps.length&&TS_STEPS?(()=>{return '<span class="ts-steps">'+steps.map((s,k)=>'<span class="ts-step'+(k===cs?' on':cs>k?' done':'')+'" data-tip="'+esc(s[1])+'"><i>'+(k+1)+'</i>'+esc(cap(s[0]))+'</span>').join('')+'</span>';})():'')+
    ((ADMIN||hc)?'<span class="ts-endg">'+(ADMIN?'<b style="color:var(--order)">♛ DUKE</b>':'')+(hc&&!pre&&ph==="rest"?'<button class="ts-end" data-ts="end">'+endTurnLabel()+'</button>':'')+'</span>':'');}   // End turn: the Rest Phase only (the phase card has it too)
document.addEventListener("click",e=>{const b=e.target.closest("#turnStrip [data-ts]");if(!b)return;const k=b.dataset.ts;
  if(k==="fix"){TS_FIX=!TS_FIX;renderTurnStrip();return;}
  if(k==="steps"){TS_STEPS=!TS_STEPS;renderTurnStrip();return;}
  if(k==="sea-"||k==="sea+"){const ys=RC.AGE_YEAR_SEASON,was=curSeason();stepSeason(k==="sea+"?1:-1);
    if(ys&&k==="sea+"&&curSeason()===ys)D.yearsGone=(+D.yearsGone||0)+1;
    else if(ys&&k==="sea-"&&was===ys)D.yearsGone=Math.max(0,(+D.yearsGone||0)-1);
    save();render();}
  else if(k==="rn-"||k==="rn+"){D.renown=Math.max(1,Math.min(+RC.RENOWN_MAX||30,(D.renown||1)+(k==="rn+"?1:-1)));syncCollapse(tTurn());save();render();}
  else if(k==="ph"){tSetPhase(tNext(tPhase()));}
  else if(k==="start"){startGame();}
  else if(k==="ready"){const mc=myClaimP();if(!mc)return;const t=TB();t.ready=t.ready||{};
    if(t.ready[mc.id])delete t.ready[mc.id];else t.ready[mc.id]=true;save();render();}
  else if(k==="host-on"){const t=TB();t.host=String(meP().id);t.hostSet=true;save();render();flash(meP().name+" takes the Host token");}
  else if(k==="host-off"){const t=TB();delete t.host;t.hostSet=false;save();render();flash("Host token is free");}
  else if(k==="end"){if(tPhase()!=="rest"&&!confirm("End the turn now? (current phase: "+T_PHL[tPhase()]+")"))return;DO.endturn();}});
// one End turn: with the Table's "every board" toggle on, the Treasury button defers to it
function syncBoardEndBtn(){const b=document.getElementById("endturn");if(!b)return;const on=boardEndOn();
  b.disabled=on;b.style.display=on?"none":"";b.title="";}
// ⋯ menu: Game + server panels live here (moved once at startup, ids unchanged)
(()=>{const m=document.getElementById("appMenu");["gameBox","srvBox"].forEach(id=>{const e=document.getElementById(id);if(e){e.style.marginTop="0";m.appendChild(e);}});})();
// RPG / Board Game switch: only where the page has a counterpart; not in a server game or inside the wiki's frame (it has its own switch)
(()=>{const b=document.getElementById("gameSw");if(!b||!OTHER_GAME||GAME_ID||GUIDE_PAGE)return;try{if(window.top!==window)return;}catch(e){return;}
  const on=t=>'<span class="on" aria-current="true">'+t+'</span>',a=t=>'<a href="'+esc(OTHER_GAME)+'">'+t+'</a>';
  b.innerHTML=IS_BG?a("RPG")+on("Board Game"):on("RPG")+a("Board Game");b.hidden=false;})();
// jump links: data-goto="view", "board:<board|catalog|summary>", "view#elementId"
document.addEventListener("click",e=>{const a=e.target.closest("[data-goto]");if(!a)return;e.preventDefault();
  const [v0,anchor]=a.dataset.goto.split("#"),[v,sec]=v0.split(":");D.view=v;
  if(v==="board"&&sec){const ap=document.getElementById("appBoard");ap.dataset.mc=sec;
    document.querySelectorAll("#mnav [data-mc]").forEach(x=>x.classList.toggle("on",x.dataset.mc===sec));}
  render();setTimeout(()=>{const t=anchor?document.getElementById(anchor):(sec&&window.innerWidth<=700?null:document.getElementById(sec==="summary"?"summary":sec==="board"?"boardcol":""));
    if(t&&t.tagName==="DETAILS"&&!t.open){t.open=true;if(t.id==="refTree"){TREE_SEC=true;treeSave();}if(t.dataset.keep!=null)rlToggle(t);}
    {let pd=t&&t.parentElement&&t.parentElement.closest("details");while(pd){if(!pd.open)pd.open=true;pd=pd.parentElement&&pd.parentElement.closest("details");}}
    if(t)t.scrollIntoView({behavior:"smooth",block:"start"});else window.scrollTo(0,0);},60);});
// ---- phone section switcher (Board / Catalog / Totals) ----
document.querySelectorAll("#mnav [data-mc]").forEach(b=>b.onclick=()=>{document.getElementById("appBoard").dataset.mc=b.dataset.mc;
  document.querySelectorAll("#mnav [data-mc]").forEach(x=>x.classList.toggle("on",x===b));window.scrollTo(0,0);});
function mnavSync(){const tb=document.querySelector(".topbar");if(!tb)return;document.documentElement.style.setProperty("--tbo",tb.offsetHeight+"px");   // its height whether or not it stays in view (the phone's Map tab)
  const v=(getComputedStyle(tb).position==="sticky"?tb.offsetHeight:0)+"px";
  if(document.documentElement.style.getPropertyValue("--tbh")!==v)document.documentElement.style.setProperty("--tbh",v);}
try{new ResizeObserver(()=>mnavSync()).observe(document.querySelector(".topbar"));}catch(e){}
window.addEventListener("resize",mnavSync);

// ---- heraldry (sprites.py her:<charge>): each culture's charge (worldbuilding CULTURES heraldry.primary) on a shield in
// the player's colour. Pale player colours get a dark charge. Shown on Domain tracks, the Realm table, the Empire header, map banners.
const HER=((DATA.placeNames||{}).heraldry)||{};
// every charge sprites.py draws (the self-made heraldry picker); a culture's own charge wins over the player's pick
const HER_ALL=SPR&&SPR.S?Object.keys(SPR.S).filter(k=>k.startsWith("her:")).map(k=>k.slice(4)):[];
// the player's pick wins; choosing a culture sets the pick to that culture's charge (setCulture), and it can be changed after
function herName(p){const b=p&&p.board,c=b&&b.culture;return (b&&b.heraldry&&SPR&&SPR.S["her:"+b.heraldry]?b.heraldry:null)||(c&&HER[c])||null;}
function setCulture(p,n){const b=p.board,was=b.culture||"";b.culture=n||"";if(n&&n!==was&&HER[n])b.heraldry=HER[n];}
function herKey(p){const a=herName(p);return a&&SPR&&SPR.S["her:"+a]?"her:"+a:null;}
function lumOf(hex){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||""));if(!m)return 0;const n=parseInt(m[1],16);return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255;}
const HER_SVG={};
// inner markup (paths) of a heraldry sprite in colour col: 'p' = col, 'P' / 'q' = its shade / hilite,
// 's' / 'x' = charge and charge shade, pale or dark by col's lightness
function herMix(a,b,t){if(!/^#[0-9a-f]{6}$/i.test(a)||!/^#[0-9a-f]{6}$/i.test(b))return a;const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=p(a),B=p(b);
  return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("");}
function herN(k){return SPR.S[k].length;}
function herPaths(key,col){const ck=key+"|"+col;if(HER_SVG[ck])return HER_SVG[ck];const P=SPR.P||{},rows=SPR.S[key],w=rows[0].length,by={};
  rows.forEach((r,y)=>{let x=0;while(x<w){const ch=r[x];let n=1;while(x+n<w&&r[x+n]===ch)n++;if(ch!=="."&&ch!=="g")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
  const dark=lumOf(col)>0.62,pale=P.s||"#eee",T={p:col,P:herMix(col,"#000000",.32),q:herMix(col,"#ffffff",.3),
    s:dark?"#1d1a17":pale,x:dark?"#463e36":herMix(pale,col,.35)},fill=ch=>T[ch]||P[ch]||"#f0f";
  return HER_SVG[ck]=Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+fill(ch)+'"/>').join("");}
function heraldOf(p,px){const k=herKey(p);if(!k)return "";
  return '<svg class="her" width="'+px+'" height="'+px+'" viewBox="0 0 '+herN(k)+' '+herN(k)+'" aria-hidden="true"><title>'+esc((p.board.culture&&HER[p.board.culture]?p.board.culture+" · ":"")+herName(p))+'</title>'+herPaths(k,p.color)+'</svg>';}
// map: a small banner on each of the player's Settlements
function mapBanner(p,cx,cy,R){const k=herKey(p);if(!k)return "";const w=R*.62;
  return '<svg x="'+(cx-R*1.02).toFixed(1)+'" y="'+(cy-R*1.0).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+w.toFixed(1)+'" viewBox="0 0 '+herN(k)+' '+herN(k)+'" pointer-events="none">'+herPaths(k,p.color)+'</svg>';}
// player token: heraldry when the player has one, else a dot in the player's colour
function pTok(p,px){if(!p)return "";const h=heraldOf(p,px);if(h)return '<span class="ptok her">'+h+'</span>';
  const r=(px/2-1).toFixed(1);return '<span class="ptok" style="display:inline-flex;vertical-align:-2px;margin-right:4px;line-height:0"><svg width="'+px+'" height="'+px+'" viewBox="0 0 '+px+' '+px+'"><circle cx="'+px/2+'" cy="'+px/2+'" r="'+r+'" fill="'+esc(p.color||"#888")+'" stroke="#000a" stroke-width="1"/></svg></span>';}
