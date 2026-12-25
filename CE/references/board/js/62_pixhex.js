// Pixel map style (designer, Dec 15 2026): Settlements drawn at 64 px that fill their hex, the same plan as the Atlas style
// (atlasHexSett): walls on the hex edge (a dashed owner line when none), one place per Infrastructure line where a new tier
// replaces the one before, places left bare until built, houses on the ground no line claims. The pieces and their places come
// from references/pixel_hex.py (SPR.hx); each Settlement is put together here from what its owner has built. A piece still
// being built (or damaged) keeps every other pixel. Roads between Settlements follow the Atlas routes (hexRoadRoutes), in pixels.
const PX_HS={};
function pixHexSett(t,k,p,s){const X=SPR&&SPR.hx;if(!X)return "";const v=hStr(String(k))%3;let items,sig;
  if(t==="Hamlet"||!X.centre[t]){sig="ham"+v;items=[["L","ham"+v,0]];}
  else{const b=p?p.board:{},inf=b.infra||{},won=new Set(s?wondersIn(b,s.id,!!s.capital):[]),has=n=>WON[n]?won.has(n):!!inf[n],dim=n=>(b.itimer||{})[n]>0||(b.idmg||{})[n]>0;
    const top={};(X.iline||[]).forEach(line=>line.forEach(n=>{const sl=X.slot[n];if(sl&&has(n))top[sl]=n;}));
    if(top.fountain&&X.nofountain.includes(t))delete top.fountain;
    const cap=!!(s&&s.capital)||won.size>0;
    sig=t+"|"+v+"|"+(cap?1:0)+"|"+Object.keys(top).sort().map(sl=>sl+":"+top[sl]+(dim(top[sl])?"~":"")).join("|");
    if(PX_HS[sig])return PX_HS[sig];
    const K=X.keys,F=n=>n&&dim(n)?1:0,wl=top.wall?(top.wall===K.wall2?2:1):0,st=top.street?(top.street===K.road2?2:1):0;
    items=[["L","g"+v,0],["L",wl?"w"+wl+"b":"dash",F(top.wall)]];
    if(st)items.push(["L","st"+st,F(top.street)]);
    if(top.square||top.fountain)items.push(["L","pl"+(st===2?2:1),0]);
    const Q=[X.centre[t].concat([0])].concat(X.houses[t][cap?1:0][v].map(h=>h.concat([0])));
    ["church","square","muster","commerce"].forEach(sl=>{const n=top[sl];if(!n)return;const L=(sl==="square"&&top.fountain&&X.alt[n])||X.piece[n];
      if(L)L.forEach(q=>Q.push(q.concat([F(n)])));});
    if(top.fountain)Q.push((X.fountain[top.fountain]||X.fountain)[!top.square?"solo":X.alt[top.square]?"side":"bld"].concat([F(top.fountain)]));
    Q.sort((a,c)=>a[0]-c[0]);Q.forEach(q=>items.push(X.L[q[1]]?["L",q[1],q[4]]:["S",q[1],q[4],q[2],q[3]]));
    if(wl)items.push(["L","w"+wl+"f",F(top.wall)]);}
  if(PX_HS[sig])return PX_HS[sig];
  const W=X.W,H=X.H,g=[];for(let y=0;y<H;y++)g.push(new Array(W).fill("."));
  const stamp=(rows,x0,y0,fade)=>rows.forEach((r,j)=>{const y=y0+j;if(y<0||y>=H)return;
    for(let i=0;i<r.length;i++){const ch=r[i],x=x0+i;if(ch==="."||x<0||x>=W||(fade&&(x+y)%2))continue;g[y][x]=ch;}});
  items.forEach(it=>{if(it[0]==="L"){const l=X.L[it[1]];if(l)stamp(l[2],l[0],l[1],it[2]);}else{const r=X.S[it[1]];if(r)stamp(r,it[3],it[4],it[2]);}});
  const P=SPR.P||{},by={};
  g.forEach((r,y)=>{let x=0;while(x<W){const ch=r[x];let n=1;while(x+n<W&&r[x+n]===ch)n++;if(ch!=="."&&ch!=="g")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
  return PX_HS[sig]=Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+(ch==="p"||ch==="P"?"currentColor":(P[ch]||"#f0f"))+'"/>'+
    (ch==="P"?'<path d="'+by[ch]+'" fill="#000" fill-opacity=".3"/>':'')).join("");}
// a Settlement on the Pixel map: its 64 px hex, the first Army inside standing at its back right, a dashed ring when unlinked
function pixHexPiece(cell,k,cx,cy,R,pl,unl,col){const cs=pl&&!unl?cellSett(k):{},s=R/32,X=SPR.hx;
  let h='<g transform="translate('+(cx-X.W/2*s).toFixed(2)+' '+(cy-X.H/2*s).toFixed(2)+') scale('+s.toFixed(4)+')" color="'+col+'" shape-rendering="crispEdges" pointer-events="none"'+(unl?' opacity=".6"':'')+'>'+pixHexSett(cell.type,k,cs.p,cs.s)+'</g>';
  if(cs.s){const ins=armiesInside(cs.p,cs.s);if(ins.length){const {p,a}=ins[0],key="army:"+(a.retinue||BANDIT_DEFAULT_RETINUE);
    if(SPR.S[key]&&armyRows(key,a.count||1))h+=armyForm(key,a.count||1,cx+R*.5,cy-R*.12,R*.95/48,p.color);
    else if(SPR.S[key]){const s2=spr64(key),w=R*.95,hh=s2?w*(s2.length-1)/s2[0].length:w*15/16;h+='<use href="#'+mapSprId(key)+'" x="'+(cx+R*.5-w/2).toFixed(1)+'" y="'+(cy-R*.12-hh).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" color="'+p.color+'" pointer-events="none"/>';}}}
  if(unl)h+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+(R*.8).toFixed(1)+'" fill="none" stroke="#b3392f" stroke-width="1.6" stroke-dasharray="3 2" pointer-events="none"/>';
  return h;}
// roads in pixels: the Atlas routes sampled onto a grid of the Settlements' pixel size; dirt = a dark track with a light rut,
// paved = grey with a pale top, over water a plank bridge (with Bridges); building ones keep every other pixel
let PX_RD={sig:null,svg:""};
function pixRoads(R,dx,dy){const X=SPR&&SPR.hx;if(!X)return "";const Q=hexRoadRoutes(X.keys,R,dx,dy);if(!Q)return "";if(PX_RD.sig===Q.sig)return PX_RD.svg;
  const s=R/32,C={dirt:["#6e5232","#c9ab78"],stone:["#5f584b","#d9d0b8"],bridge:["#2b2118","#a07a48"]};let svg="";
  Q.roads.forEach(r=>{const pts=r.P.map(Q.XY);if(r.end){const a=pts[pts.length-2],b=pts[pts.length-1];pts[pts.length-1]=[(a[0]+b[0])/2,(a[1]+b[1])/2];}
    const cells={},kind=r.L.st?"stone":"dirt",wat=r.P.map(k=>Q.G[k]&&Q.G[k].t==="water");
    const paint=(x,y,i)=>{const gx0=Math.floor(x/s),gy0=Math.floor(y/s),w=wat[i]?"bridge":kind;
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const gx=gx0+a,gy=gy0+b,d=Math.hypot(gx+.5-x/s,gy+.5-y/s),key=gx+","+gy,o=cells[key];
        const rank=d<=(r.L.st?1.1:.6)?2:d<=(r.L.st?1.9:1.6)?1:0;if(!rank)continue;if(!o||o[0]<rank||(o[0]===rank&&o[1]!=="bridge"&&w==="bridge"))cells[key]=[rank,w];}};
    const near=(x,y)=>{let bi=0,bd=1e9;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;bi=i;}});return bi;};
    const seg=(p0,c,p1)=>{const n=Math.max(2,Math.ceil((Math.hypot(c[0]-p0[0],c[1]-p0[1])+Math.hypot(p1[0]-c[0],p1[1]-c[1]))/(s*.5)));
      for(let i=0;i<=n;i++){const t=i/n,u=1-t,x=u*u*p0[0]+2*u*t*c[0]+t*t*p1[0],y=u*u*p0[1]+2*u*t*c[1]+t*t*p1[1];paint(x,y,near(x,y));}};
    let cur=pts[0];for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];seg(cur,pts[i],m);cur=m;}
    {const E=pts[pts.length-1];seg(cur,[(cur[0]+E[0])/2,(cur[1]+E[1])/2],E);}
    const by={};Object.keys(cells).forEach(key=>{const [gx,gy]=key.split(",").map(Number),[rank,w]=cells[key];
      if(r.L.dim&&(gx+gy)%2)return;let col=C[w][rank===2?1:0];
      if(rank===2&&w==="dirt"&&(gx*3+gy*5)%7<2)col=C.dirt[0];if(rank===2&&w==="stone"&&(gx+2*gy)%5===0)col="#a39a88";if(rank===2&&w==="bridge"&&gx%2)col="#6e5232";
      (by[col]=by[col]||[]).push([gy,gx]);});
    Object.keys(by).forEach(col=>{const L=by[col].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let d="",i=0;
      while(i<L.length){const [gy,gx]=L[i];let n=1;while(i+n<L.length&&L[i+n][0]===gy&&L[i+n][1]===gx+n)n++;d+="M"+gx+" "+gy+"h"+n+"v1h-"+n+"z";i+=n;}
      svg+='<path d="'+d+'" fill="'+col+'"/>';});});
  PX_RD={sig:Q.sig,svg:svg?'<g transform="scale('+s.toFixed(4)+')" shape-rendering="crispEdges" pointer-events="none">'+svg+'</g>':""};return PX_RD.svg;}
