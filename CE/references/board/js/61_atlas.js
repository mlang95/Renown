// ---- Atlas map style (Dec 15 2026; the default look from Dec 15 2026, designer - Pixel stays one click away) ----
// After the map7 painting: painted terrain, ink symbols, Holding roundels framed by their Domain, Army counters whose
// emblem follows what the Army carries (Ranged > 2H > Guige Strap > Florentine > Shield, two where they fit; Lance /
// Cavalry Spear adds the horse) and whose frame follows its Retinue. Drawings come from the build (DATA.atlas,
// references/atlas_art.py); this file only places them. A per-device view setting, like the classic layout.
// no storage (the headless simulator) keeps Pixel; a device saved on the old Pixel default is switched to Atlas once
let MAPSTYLE=(()=>{try{if(localStorage.getItem("renown_mapstyle_v")!=="2"){localStorage.setItem("renown_mapstyle_v","2");localStorage.removeItem("renown_mapstyle");}
  return localStorage.getItem("renown_mapstyle")||"atlas";}catch(e){return "pixel";}})();
// Dec 15 2026 (designer): the map and its pieces chosen apart - "map can be atlas & assets can be pixels". MAPSTYLE = the
// terrain, territory wash and borders, the battle ground; PIECESTYLE = everything standing on it (Settlements, Wards, Armies,
// camps, roads, plates, statuses / gear / resource icons, battle counters). A device with no piece setting yet follows its map.
let PIECESTYLE=(()=>{try{return localStorage.getItem("renown_piecestyle")||MAPSTYLE;}catch(e){return MAPSTYLE;}})();
function atlasOn(){return PIECESTYLE==="atlas"&&!!DATA.atlas;}         // the pieces
function atlasMapOn(){return MAPSTYLE==="atlas"&&!!DATA.atlas;}        // the map under them
function setMapStyle(v){MAPSTYLE=v==="atlas"?"atlas":"pixel";try{localStorage.setItem("renown_mapstyle",MAPSTYLE);}catch(e){}MAP_BASE=null;render();}
function setPieceStyle(v){PIECESTYLE=v==="atlas"?"atlas":"pixel";try{localStorage.setItem("renown_piecestyle",PIECESTYLE);}catch(e){}MAP_BASE=null;MAP_SPR_DEFS=null;applyIconSet();render();}
// the small symbols: statuses + gear (sprSVG / mapSprDefs ask for these) on a parchment tile; the resource strip's card icons
// (DATA.icons, read wherever they're drawn) swapped in place on a parchment disc, the pixel set kept to swap back
const ATL_TILE='<rect x=".5" y=".5" width="23" height="23" rx="3" fill="#efe6cf" stroke="#2b2118" stroke-width=".8"/>';
function atlasTile(key,px){const ic=(DATA.atlas&&DATA.atlas.ic||{})[key];if(!ic)return "";
  return '<svg class="eqi atl" width="'+px+'" height="'+px+'" viewBox="0 0 24 24" aria-hidden="true">'+ATL_TILE+ic+'</svg>';}
function atlasSymbol(id,key){return '<symbol id="'+id+'" viewBox="0 0 24 24">'+ATL_TILE+DATA.atlas.ic[key]+'</symbol>';}
const ICON_PIX=Object.assign({},DATA.icons||{});
function applyIconSet(){if(!DATA.icons)return;const A=atlasOn()&&DATA.atlas.ic?DATA.atlas.ic:null;
  Object.keys(ICON_PIX).forEach(k=>{DATA.icons[k]=A&&A[k]?'<svg class="px atl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="#efe6cf" stroke="#2b2118" stroke-width=".7"/>'+A[k]+'</svg>':ICON_PIX[k];});
  if(typeof hudIconsFromData==="function")hudIconsFromData();}
applyIconSet();
DO.mapstyle=()=>setMapStyle(atlasMapOn()?"pixel":"atlas");
DO.piecestyle=()=>setPieceStyle(atlasOn()?"pixel":"atlas");
const ATL_OWN={};   // drawing + colour -> drawing in that colour
function atlOwn(svg,col){const k=col+"|"+svg;return ATL_OWN[k]||(ATL_OWN[k]=svg.split(DATA.atlas.owner).join(col));}   // keyed on the whole drawing: Settlements now vary with their Infrastructure
function atlHex(cx,cy,r){let a=[];for(let i=0;i<6;i++){const t=Math.PI/3*i;a.push((cx+r*Math.cos(t)).toFixed(1)+","+(cy+r*Math.sin(t)).toFixed(1));}return a.join(" ");}
// the painted terrain: sea, coast glow + ink line, soft land fills, mottle and grain, a faint grid, then the symbols back to front.
// Keeps one transparent polygon per hex (data-cell + title) for clicks, hover and the lenses, as the pixel base does.
function atlasBase(V,g,M,cols,rows,R,dx,dy,W,H,frost){
  const A=DATA.atlas,SC=R/34,seed=String((g&&g.seed)||M.seed||""),rf=(k,i)=>(hStr(seed+"|"+k+"|"+i)%10007)/10007;
  const pick=(L,k)=>L[hStr(seed+"|"+k)%L.length],u=(id,x,y,s)=>'<use href="#at-'+id+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+(s*SC).toFixed(3)+')"/>';
  let sea='',glow='',ink='',fill='',patch='',grid='',hits='',snow='';const marks=[],v=(x,y)=>' cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'"';
  for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
    const k=c+","+r,cx=R+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0),h=V.hex[k],P=atlHex(cx,cy,R);if(!h&&g&&g.shape)continue;   // outside a shaped map
    grid+='<polygon points="'+P+'"/>';
    hits+='<polygon data-cell="'+k+'" points="'+P+'" fill="#000" fill-opacity="0" style="cursor:pointer"><title>'+k+(h?" · "+(RULE_NAME[h.t]||h.t)+(h.hill?" (Hill)":"")+(h.res&&resShown()?" · "+h.res:"")+(h.reg!=null?" · region "+h.reg:""):"")+'</title></polygon>';
    if(!h)continue;
    if(h.t==="water"){if(rf(k,0)<.5)marks.push([cy,u("ripple",cx+(rf(k,1)-.5)*16*SC,cy+(rf(k,2)-.5)*20*SC,1)]);continue;}
    glow+='<polygon points="'+P+'"/>';ink+='<polygon points="'+P+'"/>';
    fill+='<polygon points="'+atlHex(cx,cy,R+1.2*SC)+'" fill="'+pick(A.fill[h.hill?"hill":h.t]||A.fill.plains,k)+'"/>';
    if(frost)snow+='<polygon points="'+P+'"/>';
    const at=(i,rx,ry)=>[cx+(rf(k,i)-.5)*2*rx*SC,cy+(rf(k,i+50)-.5)*2*ry*SC],
          ur=(id,x,y,s,a)=>'<use href="#at-'+id+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+a.toFixed(0)+') scale('+(s*SC).toFixed(3)+')"/>';
    // a soft light or shade patch: the same terrain is not the same flat colour in every hex
    {const [x,y]=at(80,8,7);patch+='<ellipse'+v(x,y)+' rx="'+((14+rf(k,81)*6)*SC).toFixed(1)+'" ry="'+((9+rf(k,82)*4)*SC).toFixed(1)+'" fill="url(#at-'+(rf(k,83)<.6?'lite':'dark')+')"/>';}
    if(h.t==="forest"){marks.push([cy-30*SC,'<ellipse'+v(cx,cy+3*SC)+' rx="'+(22*SC).toFixed(1)+'" ry="'+(15*SC).toFixed(1)+'" fill="url(#at-dark)"/>']);   // canopy shade
      for(let i=0;i<9;i++){const a=rf(k,i)*6.283,d=Math.sqrt(rf(k,i+20))*19*SC,x=cx+d*Math.cos(a),y=cy+d*Math.sin(a)*.85,q=rf(k,i+40);
        marks.push([y,u(q<.4?"tree0":q<.75?"tree1":"tree2",x,y,1+rf(k,i+60)*.35)]);}}
    else if(h.t==="mountain"){const fl=rf(k,3)<.5?-1:1;   // a near peak and a far one, the far side chosen per hex; a shadow at their foot
      marks.push([cy-30*SC,'<ellipse'+v(cx,cy+10*SC)+' rx="'+(21*SC).toFixed(1)+'" ry="'+(6.5*SC).toFixed(1)+'" fill="url(#at-dark)"/>']);
      marks.push([cy-2*SC,u("mount2",cx+fl*10*SC,cy-1*SC,.78+rf(k,2)*.15)]);
      marks.push([cy+3*SC,u("mount",cx-fl*4*SC,cy+4*SC,1.02+rf(k,1)*.13)]);
      marks.push([cy+13*SC,u("stone",cx+fl*12*SC,cy+13*SC,1)]);}
    else if(h.hill){marks.push([cy-3*SC,u("hill",cx+7*SC,cy-4*SC,.78+rf(k,2)*.14)]);marks.push([cy+4*SC,u("hill",cx-5*SC,cy+5*SC,1.05+rf(k,1)*.14)]);
      if(rf(k,4)<.6){const [x,y]=at(5,14,4);marks.push([y+14*SC,u("tuft2",x,y+14*SC,1)]);}}
    else if(h.t==="wetland"){for(let i=0;i<2;i++){const [x,y]=at(30+i,12,10);marks.push([y-3*SC,u("pool",x,y,.75+rf(k,32+i)*.45)]);}
      for(let i=0;i<5;i++){const [x,y]=at(i,17,14);marks.push([y,u("reed",x,y,.9+rf(k,i+60)*.3)]);}}
    else if(h.t==="tundra"){let d='';for(let i=0;i<7;i++){const [x,y]=at(i,20,17);d+='<circle'+v(x,y)+' r="'+((.5+rf(k,i+70)*.6)*SC).toFixed(2)+'"/>';}
      marks.push([cy-20*SC,'<g fill="#6c665a" opacity=".5">'+d+'</g>']);
      for(let i=0;i<2;i++){const [x,y]=at(20+i,13,11);marks.push([y-10*SC,ur("crack",x,y,.9+rf(k,22+i)*.4,(rf(k,24+i)-.5)*70)]);}
      {const [x,y]=at(25,12,9);marks.push([y,u("rock",x,y,.85+rf(k,26)*.3)]);}
      {const [x,y]=at(27,17,13);marks.push([y,u("stone",x,y,1)]);}}
    else{const n=2+(rf(k,9)<.5?1:0);   // grassland: two or three tufts, now and then flowers or a shrub
      for(let i=0;i<n;i++){const [x,y]=at(10+i,18,15);marks.push([y,u(rf(k,13+i)<.5?"tuft":"tuft2",x,y,.9+rf(k,16+i)*.3)]);}
      if(rf(k,19)<.3){const [x,y]=at(20,16,13);marks.push([y,u("flower",x,y,1)]);}
      if(rf(k,21)<.14){const [x,y]=at(22,15,12);marks.push([y,u("bush",x,y,1)]);}}}
  marks.sort((a,b)=>a[0]-b[0]);
  const base='<rect width="'+W.toFixed(0)+'" height="'+H.toFixed(0)+'" fill="#4b6b71" pointer-events="none"/>'+
    '<g pointer-events="none">'+marks.filter(m=>m[1].indexOf("ripple")>0).map(m=>m[1]).join("")+
    '<g fill="none" stroke="#a7c6bf" stroke-width="'+(16*SC).toFixed(1)+'" stroke-linejoin="round" opacity=".7">'+glow+'</g>'+
    '<g fill="none" stroke="#24353a" stroke-width="'+(3.4*SC).toFixed(1)+'" stroke-linejoin="round">'+ink+'</g>'+
    '<g filter="url(#at-soft)">'+fill+'</g>'+patch+
    '<rect width="'+W.toFixed(0)+'" height="'+H.toFixed(0)+'" filter="url(#at-mottle)" opacity=".75"/><rect width="'+W.toFixed(0)+'" height="'+H.toFixed(0)+'" filter="url(#at-grain)" opacity=".35"/>'+
    '<g fill="none" stroke="#2b2118" stroke-opacity=".16" stroke-width="'+(1*SC+.2).toFixed(2)+'">'+grid+'</g>'+
    marks.filter(m=>m[1].indexOf("ripple")<0).map(m=>m[1]).join("")+
    (snow?'<g fill="url(#frost)" opacity="'+frost+'">'+snow+'</g>':'')+'</g>'+hits;
  return {defs:A.defs,base};}
// what an Army shows: up to two emblems by priority (Ranged > 2H > Guige Strap 2H > Florentine > Shield); a mounted weapon shows the horse
function atlasEmblems(a){const A=DATA.atlas,W=EQ.weapons||{},out=[],add=e=>{if(e&&!out.includes(e))out.push(e);},has=n=>n&&n!=="None";
  const two=n=>((W[n]||{}).tags||[]).includes("2H"),em=n=>A.weapon[n]||(two(n)?"greatsword":"sword");
  const rk=[a.ranged,a.ranged2].find(n=>has(n)&&A.ranged[n]);if(rk)add(A.ranged[rk]);
  const wm=has(a.weapon)?a.weapon:null,w2=has(a.weapon2h)?a.weapon2h:null,sh=has(a.shield);
  if(wm&&two(wm))add(em(wm));
  if(w2&&two(w2))add(em(w2));                     // Guige Strap: a 2H weapon beside the 1H weapon + Shield
  if(w2&&!two(w2))add("florentine");              // Guige Strap + Florentine: a Dual Wielded 1H pair
  if(wm&&!two(wm))add(/^mounted/.test(em(wm))?em(wm):sh?(wm==="Spears"?"spear_shield":"shield"):em(wm));
  if(!out.length)add("levy");return out.slice(0,2);}
// a counter drawn in a 40 x 40 box: the Retinue's frame in the owner's colour, its emblem(s), and the size tab when n is given
function atlasCounterInner(a,col,n){const A=DATA.atlas,ks=atlasEmblems(a||{});
  const fr=atlOwn(A.frame[(a&&a.retinue)||BANDIT_DEFAULT_RETINUE]||A.frame[BANDIT_DEFAULT_RETINUE]||Object.values(A.frame)[0]||"",col);
  let g=fr;
  if(ks.length===1)g+='<g transform="translate(20 19.5) scale(.78) translate(-20 -20)">'+A.emb[ks[0]]+'</g>';
  else g+='<g transform="translate(11.2 19.5) scale(.5) translate(-20 -20)">'+A.emb[ks[0]]+'</g><path d="M20 9 V30" stroke="#2b2118" stroke-width=".6" opacity=".45"/>'+
    '<g transform="translate(28.8 19.5) scale(.5) translate(-20 -20)">'+A.emb[ks[1]]+'</g>';
  if(n!=null)g+='<rect x="25" y="28" width="15" height="11" rx="1.5" fill="'+col+'" stroke="#111" stroke-width=".6"/><text x="32.5" y="36.6" text-anchor="middle" font-family="IM Fell English SC, Georgia, serif" font-size="9.5" font-weight="700" fill="#fff" stroke="#111" stroke-width=".5" paint-order="stroke">'+n+'</text>';
  return g;}
function atlasCounter(a,cx,cy,R,col,n){const px=R*1.3,k=px/40;
  return '<g transform="translate('+(cx-px/2).toFixed(1)+' '+(cy-px/2-R*.06).toFixed(1)+') scale('+k.toFixed(3)+')" pointer-events="none">'+atlasCounterInner(a,col,n)+'</g>';}
function atlasCounterSVG(a,px,col,n){return '<svg class="atl-ctr" width="'+px+'" height="'+px+'" viewBox="0 0 40 40" aria-hidden="true">'+atlasCounterInner(a,col,n)+'</svg>';}
// ---- the Battle field in Atlas (designer, Dec 15 2026): every Retinue a square counter, painted ground, ink camp tents ----
// The field keeps its own copy of the symbol defs (ids bf-at-...), so it draws whether or not the map is in the page.
let ATL_BF_DEFS=null;
function atlasBfDefs(){return ATL_BF_DEFS||(ATL_BF_DEFS=DATA.atlas.defs.split('id="at-').join('id="bf-at-').split('#at-').join('#bf-at-'));}
function atlasBfGround(T,W,H){const A=DATA.atlas,kind=(T&&T.kind)||"plains",F=A.fill[kind]||A.fill.plains,seed=String((T&&T.key)||kind),
    rf=i=>(hStr(seed+"|bf|"+i)%10007)/10007,u=(id,x,y,s)=>'<use href="#bf-at-'+id+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+s.toFixed(2)+')"/>';
  let h='<defs>'+atlasBfDefs()+'</defs><rect width="'+W+'" height="'+H+'" fill="'+F[0]+'"/><g filter="url(#bf-at-soft)">';
  for(let i=0;i<14;i++)h+='<ellipse cx="'+(rf(i)*W).toFixed(0)+'" cy="'+(rf(i+30)*H).toFixed(0)+'" rx="'+(60+rf(i+60)*90).toFixed(0)+'" ry="'+(30+rf(i+90)*50).toFixed(0)+'" fill="'+F[i%F.length]+'" opacity=".7"/>';
  h+='</g>';
  // second pass (Dec 15 2026): light and shade patches, the trodden middle where the lines meet, a dark vignette at the edges
  for(let i=0;i<9;i++)h+='<ellipse cx="'+(rf(i+300)*W).toFixed(0)+'" cy="'+(rf(i+330)*H).toFixed(0)+'" rx="'+(50+rf(i+360)*70).toFixed(0)+'" ry="'+(24+rf(i+390)*30).toFixed(0)+'" fill="url(#bf-at-'+(i%3?'lite':'dark')+')"/>';
  h+=kind==="water"?'':'<ellipse cx="'+(W/2).toFixed(0)+'" cy="'+(H/2).toFixed(0)+'" rx="'+(W*.3).toFixed(0)+'" ry="'+(H*.42).toFixed(0)+'" fill="url(#bf-at-lite)"/>';
  h+='<rect width="'+W+'" height="'+H+'" filter="url(#bf-at-mottle)" opacity=".7"/><rect width="'+W+'" height="'+H+'" filter="url(#bf-at-grain)" opacity=".35"/>';
  const sym={forest:["tree0","tree1","tree2"],hill:["hill"],mountain:["mount","mount2"],wetland:["reed","pool","reed"],tundra:["rock","stone","crack"],water:["ripple"]}[kind]||["tuft","tuft2","flower"],n=kind==="plains"?16:22,M=[];
  for(let i=0;i<n;i++){const top=i%2===0,x=20+rf(i+120)*(W-40),y=top?10+rf(i+150)*58:H-12-rf(i+150)*58;   // along the top and bottom edges: the lines meet in the middle
    M.push([y,u(sym[i%sym.length],x,y,1.3+rf(i+180)*.5)]);}
  return h+M.sort((a,b)=>a[0]-b[0]).map(m=>m[1]).join("")+
    '<radialGradient id="bf-vig" cx=".5" cy=".5" r=".72"><stop offset=".62" stop-color="#2b2118" stop-opacity="0"/><stop offset="1" stop-color="#2b2118" stop-opacity=".42"/></radialGradient>'+
    '<rect width="'+W+'" height="'+H+'" fill="url(#bf-vig)" pointer-events="none"/>';}
function atlasBfCamp(X,col,W,H){const A=DATA.atlas,x=X==="A"?6:W-50,y=H/2-54,cx=x+22,ed=X==="A"?x+44:x;
  if(!A.tent){const tent=dy=>'<g transform="translate('+cx+' '+(y+dy)+') scale(1.5)"><path d="M-9.5 8 L0 -7 L9.5 8 Z" fill="#2b2118"/></g>';return '<g>'+tent(34)+tent(82)+'</g>';}
  const at=(d,dy,k)=>'<g transform="translate('+cx+' '+(y+dy)+') scale('+k+')">'+d+'</g>';
  let s='<g pointer-events="none"><ellipse cx="'+cx+'" cy="'+(y+54)+'" rx="27" ry="60" fill="#5c4a2c" opacity=".2" filter="url(#bf-at-soft)"/>';
  for(let i=0;i<10;i++){const py=y+3+i*10.6;   // the palisade, on the side facing the field
    s+='<path d="M'+(ed-1.7)+' '+(py+9)+' V'+(py+2)+' L'+ed+' '+py+' L'+(ed+1.7)+' '+(py+2)+' V'+(py+9)+' Z" fill="#8a6238" stroke="#2b2118" stroke-width=".6" stroke-linejoin="round"/>';}
  s+='<path d="M'+ed+' '+(y+7)+' V'+(y+104)+'" stroke="#2b2118" stroke-opacity=".55" stroke-width=".8"/>';
  return s+at(atlOwn(A.tent,col),34,1.5)+at(A.fire,59,1.1)+at(atlOwn(A.tent,col),83,1.5)+'</g>';}
function atlasSwatch(kind,px){const F=(DATA.atlas.fill[kind]||DATA.atlas.fill.plains);
  return '<svg class="tsw" width="'+px+'" height="'+px+'" viewBox="0 0 20 20" aria-hidden="true"><polygon points="'+atlHex(10,10,9.4)+'" fill="'+F[0]+'" stroke="#2b2118" stroke-width="1"/></svg>';}
// a map piece: a Settlement drawing (owner-coloured roofs and ground) or an Army counter. unl = not linked to a board piece
function atlasPiece(cell,k,cx,cy,R,pl,unl,efx){const A=DATA.atlas,col=pl?pl.color:"#5a0d0d",SC=R/34;let s=efx?edictFxBehind(pl,cx,cy,R):'';
  if(cell.type==="Army"){const a=cellArmy(k).a;s+=atlasCounter(a,cx,cy,R,col,a&&+a.count>0?+a.count:null);
    if(unl)s+='<rect x="'+(cx-R*.7).toFixed(1)+'" y="'+(cy-R*.76).toFixed(1)+'" width="'+(R*1.4).toFixed(1)+'" height="'+(R*1.4).toFixed(1)+'" fill="none" stroke="#b3392f" stroke-width="1.6" stroke-dasharray="3 2" pointer-events="none"/>';
    return s+(cell.blocked?'<text x="'+(cx-R*.98).toFixed(1)+'" y="'+(cy-R*.5).toFixed(1)+'" font-size="9" font-weight="700" fill="#fff" stroke="#111" stroke-width=".4" pointer-events="none">⊘</text>':'');}
  const cs0=pl&&!unl?cellSett(k):{};
  s+='<g transform="translate('+cx.toFixed(1)+' '+cy.toFixed(1)+') scale('+(SC*.95).toFixed(3)+')" color="'+col+'" pointer-events="none"'+(unl?' opacity=".6"':'')+'>'+atlOwn(atlasHexSett(cell.type,k,cs0.p,cs0.s),col)+'</g>';
  if(cs0.s)s+=atlasInsideBehind(pl,k,cx,cy,R);
  if(unl)s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+(R*.8).toFixed(1)+'" fill="none" stroke="#b3392f" stroke-width="1.6" stroke-dasharray="3 2" pointer-events="none"/>';
  if(mapState().showSPlates===false){const st=cellSett(k).s;if(st&&st.name)SETT_NAMES+='<text x="'+cx.toFixed(1)+'" y="'+(cy+R*.95).toFixed(1)+'" text-anchor="middle" font-family="IM Fell English SC, Georgia, serif" font-size="'+(cell.type==="Hamlet"?5.6:6.6)+'" fill="#1a130c" stroke="#efe6cf" stroke-width="1.6" paint-order="stroke" pointer-events="none">'+esc(st.name)+'</text>';}
  if(efx)s+=edictFxFront(pl,cx,cy,R);
  return s+(cell.blocked?'<text x="'+(cx-R*.98).toFixed(1)+'" y="'+(cy-R*.5).toFixed(1)+'" font-size="9" font-weight="700" fill="#fff" stroke="#111" stroke-width=".4" pointer-events="none">⊘</text>':'');}
// a Ward: its top Holding's picture in its Domain's roundel, on a ring of the owner's colour
function atlasWard(name,cx,cy,R,col){const A=DATA.atlas,pic=A.hold[name];if(!pic)return "";const d=A.dom[name]||"Natural",m=A.mon[name]?1:0,SC=R/34*(m?1.16:1);
  const hr={Industry:18.4,Piety:19.6,Prowess:18}[d]||17.2;
  return '<g transform="translate('+cx.toFixed(1)+' '+(cy-2*R/34).toFixed(1)+')" pointer-events="none"><circle r="'+(hr*SC).toFixed(2)+'" fill="'+col+'" opacity=".9"/>'+
    '<g transform="scale('+(SC*.95).toFixed(3)+')"><use href="#at-s-'+d+m+'" transform="translate(0 1.6)" opacity=".22"/><use href="#at-f-'+d+m+'"/>'+
    '<g transform="translate(0 '+(d==="Prowess"?-1.2:0)+') scale(.9)">'+pic+'</g></g></g>';}
// the top Holding's name under its Ward (designer, Dec 15 2026): a ribbon in Atlas, a dark tag on the pixel map; long names squeezed
function wardName(name,cx,cy,R){const t=window.dispName?dispName(name):name,fs=R*.3,y=cy+R*.66,est=t.length*fs*.5,mw=R*2.2,w=Math.min(est,mw),A=atlasOn();
  const sq=est>mw?' textLength="'+mw.toFixed(1)+'" lengthAdjust="spacingAndGlyphs"':'',bw=w+fs*.9,bh=fs*1.3,x0=cx-bw/2,y0=y-fs*.98;
  return (A?'<path d="M'+(x0-fs*.5).toFixed(1)+' '+(y0+bh*.15).toFixed(1)+' L'+x0.toFixed(1)+' '+y0.toFixed(1)+' H'+(x0+bw).toFixed(1)+' L'+(x0+bw+fs*.5).toFixed(1)+' '+(y0+bh*.15).toFixed(1)+
      ' L'+(x0+bw).toFixed(1)+' '+(y0+bh).toFixed(1)+' H'+x0.toFixed(1)+' Z" fill="#f1e8d2" fill-opacity=".94" stroke="#2b2118" stroke-width=".45" pointer-events="none"/>':
      '<rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="1" fill="#111" fill-opacity=".72" stroke="#f3d38a" stroke-opacity=".5" stroke-width=".4" pointer-events="none"/>')+
    '<text x="'+cx.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle" font-family="'+(A?'IM Fell English SC, Georgia, serif':'monospace')+'" font-size="'+fs.toFixed(1)+'"'+sq+
    ' fill="'+(A?'#2b2118':'#f3d38a')+'" pointer-events="none">'+esc(t)+'</text>';}
// Settlements that fill their hex (designer, Dec 15 2026; atlas_art.hex_settlement): the walls run along the hex edge, each
// Infrastructure line has one place inside showing its highest piece (each tier replaces the one before), and a place with
// nothing built stays bare ground. Infrastructure is the owner's (every Settlement but a Hamlet shows it); Wonders show only
// where they stand (wondersIn: the capital, or wherever a captured one went). Building or damaged pieces are faded. The
// houses come in three layouts per tier, picked by the hex.
const ATL_HS={};
function atlasHexSett(t,k,p,s){const X=DATA.atlas.hs,v=hStr(String(k))%3;if(!X)return "";
  if(t==="Hamlet"||!X.ground[t])return X.hamlet[v];
  const b=p?p.board:{},inf=b.infra||{},won=new Set(s?wondersIn(b,s.id,!!s.capital):[]),has=n=>WON[n]?won.has(n):!!inf[n],dim=n=>(b.itimer||{})[n]>0||(b.idmg||{})[n]>0;
  const top={};(DATA.atlas.iline||[]).forEach(line=>line.forEach(n=>{const sl=X.slot[n];if(sl&&has(n))top[sl]=n;}));
  if(top.fountain&&X.nofountain.includes(t))delete top.fountain;
  const cap=!!(s&&s.capital)||won.size>0,sig=t+"|"+v+"|"+(cap?1:0)+"|"+Object.keys(top).sort().map(sl=>sl+":"+top[sl]+(dim(top[sl])?"~":"")).join("|");
  if(ATL_HS[sig])return ATL_HS[sig];
  const F=(n,svg)=>n&&dim(n)?'<g opacity=".45">'+svg+'</g>':svg,K=X.keys,wl=top.wall?(top.wall===K.wall2?2:1):0,st=top.street?(top.street===K.road2?2:1):0;
  let g=X.ground[t]+(wl?F(top.wall,X.wall[wl+"b"]):X.nowall)+(st?F(top.street,X.street[st]):"")+(top.square||top.fountain?X.plaza[st===2?2:1]:"");
  const L=[X.centre[t]].concat(X.houses[t][cap?1:0][v]);
  ["church","square","muster","commerce"].forEach(sl=>{const n=top[sl],q=n&&X.piece[n];if(!q)return;L.push([q[0],F(n,sl==="square"&&top.fountain&&q[2]?q[2]:q[1])]);});
  if(top.fountain){const FQ=X.fountain[top.fountain]||X.fountain,q=FQ[!top.square?"solo":X.piece[top.square]&&X.piece[top.square][2]?"side":"bld"];L.push([q[0],F(top.fountain,q[1])]);}
  L.sort((a,c)=>a[0]-c[0]);g+=L.map(x=>x[1]).join("")+(wl?F(top.wall,X.wall[wl+"f"]):"");
  return ATL_HS[sig]=g;}
// Roads between Settlements (designer, Dec 15 2026): a player with Dirt Roads joins their Settlements the easiest way over the
// land (mountains closed; water only with Bridges, which draw a bridge there) and runs a road toward each rival's nearest
// Settlement as far as their own border. Stone Roads pave them; building ones are faded. A picture only: no rule reads it.
let HEX_RD={sig:null,r:null};   // the routes, shared by the Atlas and Pixel styles (pixRoads, 62_pixhex.js)
function hexRoadRoutes(K,R,dx,dy){if(!K||!K.road1)return null;const M=mapState();if(!M.grid)return null;const G=decodeGrid(M.grid).hex;
  const setts=p=>Object.keys(M.cells).filter(k=>{const c=M.cells[k];if(c.type==="Army"||String(c.player)!==String(p.id))return false;const cs=cellSett(k).s;return !cs||!settUnbuilt(cs);}).sort();
  const lv=p=>{const b=p.board.infra||{},it=p.board.itimer||{};return b[K.road1]?{st:!!b[K.road2]&&!(it[K.road2]>0),br:!!(K.bridge&&b[K.bridge])&&!(it[K.bridge]>0),dim:it[K.road1]>0}:null;};
  const own=terrOwners(),sig=JSON.stringify([R,M.grid&&M.grid.seed,D.players.map(p=>[p.id,lv(p),setts(p)]),Object.keys(own).sort().map(k=>k+[...own[k]].sort().join("."))]);
  if(HEX_RD.sig===sig)return HEX_RD.r;
  const XY=k=>{const [c,r]=hk(k);return [R+c*dx,dy/2+r*dy+(c%2?dy/2:0)];};
  const nb=k=>{const [c,r]=hk(k),o=c&1?[[1,0],[1,1],[-1,0],[-1,1],[0,-1],[0,1]]:[[1,0],[1,-1],[-1,0],[-1,-1],[0,-1],[0,1]];return o.map(([a,b])=>(c+a)+","+(r+b)).filter(x=>G[x]);};
  const cost=(k,br)=>{const h=G[k];if(!h||h.t==="mountain")return 1e9;if(h.t==="water")return br?3:1e9;return h.t==="forest"?1.6:h.t==="wetland"?1.8:h.hill?1.4:1;};
  const path=(a,b,br)=>{const dist={[a]:0},prev={},Q=[[0,a]],done=new Set();
    while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const [d,k]=Q.splice(bi,1)[0];if(done.has(k))continue;done.add(k);if(k===b)break;
      nb(k).forEach(n=>{const c=n===b?1:cost(n,br);if(c>=1e9)return;const nd=d+c;if(nd<(dist[n]??1e9)){dist[n]=nd;prev[n]=k;Q.push([nd,n]);}});}
    if(dist[b]==null)return null;const P=[b];while(P[0]!==a)P.unshift(prev[P[0]]);return {P,d:dist[b]};};
  const roads=[],seen=new Set();
  D.players.forEach(p=>{const L=lv(p);if(!L)return;const S=setts(p),pid=String(p.id),mine=k=>own[k]&&own[k].size===1&&own[k].has(pid);if(!S.length)return;
    const inT=new Set([S[0]]);while(inT.size<S.length){let best=null;S.filter(x=>!inT.has(x)).forEach(x=>inT.forEach(t=>{const q=path(t,x,L.br);if(q&&(!best||q.d<best.d))best=Object.assign(q,{x});}));
      if(!best)break;inT.add(best.x);roads.push({P:best.P,L,end:false});}
    D.players.forEach(q=>{if(q===p)return;let best=null;S.forEach(a=>setts(q).forEach(z=>{const d=hexDist(hk(a),hk(z));if(!best||d<best.d)best={a,z,d};}));if(!best)return;
      const r=path(best.a,best.z,L.br);if(!r)return;const P=[];for(const k of r.P){if(P.length&&!mine(k)){P.push(k);break;}P.push(k);}
      const key=P.join(" ");if(P.length>2&&!seen.has(key)){seen.add(key);roads.push({P,L,end:true});}});});
  HEX_RD={sig,r:{sig,roads,XY,G}};return HEX_RD.r;}
let ATL_RD={sig:null,svg:""};
function atlasRoads(R,dx,dy){const X=DATA.atlas.hs;if(!X)return "";const Q=hexRoadRoutes(X.keys,R,dx,dy);if(!Q)return "";if(ATL_RD.sig===Q.sig)return ATL_RD.svg;
  const {roads,XY,G}=Q,sig=Q.sig;
  const smooth=pts=>{let d="M"+pts[0][0].toFixed(1)+" "+pts[0][1].toFixed(1);for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];d+=" Q"+pts[i][0].toFixed(1)+" "+pts[i][1].toFixed(1)+" "+m[0].toFixed(1)+" "+m[1].toFixed(1);}
    const E=pts[pts.length-1];return d+" L"+E[0].toFixed(1)+" "+E[1].toFixed(1);};
  let svg="",br="";roads.forEach(r=>{const pts=r.P.map(XY);if(r.end){const a=pts[pts.length-2],b=pts[pts.length-1];pts[pts.length-1]=[(a[0]+b[0])/2,(a[1]+b[1])/2];}   // a road to a rival stops at the border
    const d=smooth(pts),op=r.L.dim?' opacity=".45"':'';
    svg+=r.L.st?'<g'+op+'><path d="'+d+'" stroke="#5f584b" stroke-width="'+(R*.3).toFixed(2)+'"/><path d="'+d+'" stroke="#d9d0b8" stroke-width="'+(R*.2).toFixed(2)+'"/><path d="'+d+'" stroke="#8f8676" stroke-width="'+(R*.2).toFixed(2)+'" stroke-dasharray=".5 1.6" opacity=".6"/></g>':
      '<g'+op+'><path d="'+d+'" stroke="#6e5232" stroke-width="'+(R*.24).toFixed(2)+'" opacity=".8"/><path d="'+d+'" stroke="#c9ab78" stroke-width="'+(R*.09).toFixed(2)+'" stroke-dasharray="2.6 1.8" opacity=".85"/></g>';
    r.P.forEach((k,i)=>{if(!i||i===r.P.length-1||G[k].t!=="water")return;const [x,y]=XY(k),[px,py]=XY(r.P[i-1]),[nx,ny]=XY(r.P[i+1]),ang=Math.atan2(ny-py,nx-px)*180/Math.PI,sc=R/15;
      br+='<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+ang.toFixed(0)+') scale('+sc.toFixed(2)+')"><rect x="-10" y="-2.8" width="20" height="5.6" rx="1" fill="#d8cfb8" stroke="#2b2118" stroke-width=".6"/>'+
        '<path d="M-7 2.8 Q-3.5 -.4 0 2.8 Q3.5 -.4 7 2.8" fill="none" stroke="#2b2118" stroke-width=".5"/><path d="M-9 -2.8 V-4 M-4.5 -2.8 V-4 M0 -2.8 V-4 M4.5 -2.8 V-4 M9 -2.8 V-4" stroke="#2b2118" stroke-width=".5"/></g>';});});
  ATL_RD={sig,svg:svg?'<g fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">'+svg+'</g>'+br:""};return ATL_RD.svg;}
// Armies inside a Settlement (designer, Dec 15 2026): the first shows as a small counter on its back right (atlasPiece); more show as +N
// beside it; the Garrison is a shield in the owner's colour with its count
function atlasInsideBehind(pl,k,cx,cy,R){const c=pl?cellSett(k):{},ins=c.s?armiesInside(c.p,c.s):[];if(!ins.length)return "";const {p,a}=ins[0];
  return atlasCounter(a,cx+R*.5,cy-R*.44,R*.6,p.color,null);}
function atlasInsideMarks(cx,cy,R,g,ins,col){let s="";
  if(ins.length>1)s+='<g transform="translate('+(cx+R*.84).toFixed(1)+' '+(cy-R*.7).toFixed(1)+')" pointer-events="none"><rect x="-3.6" y="-2.9" width="7.2" height="5.4" rx="1" fill="#f1e8d2" stroke="#2b2118" stroke-width=".45"/>'+
    '<text y="1.5" text-anchor="middle" font-family="IM Fell English SC, Georgia, serif" font-size="4.4" font-weight="700" fill="#2b2118">+'+(ins.length-1)+'</text></g>';
  if(g&&g.count>0)s+='<g transform="translate('+(cx-R*.7).toFixed(1)+' '+(cy-R*.3).toFixed(1)+') scale('+(R/34).toFixed(3)+')" pointer-events="none"><path d="M-6.6 -7.6 H6.6 V0 Q6.6 6.4 0 10.4 Q-6.6 6.4 -6.6 0 Z" fill="'+col+'" stroke="#2b2118" stroke-width="1.3"/>'+
    '<path d="M-6.6 -7.6 H6.6 V-4.4 H-6.6 Z" fill="#f1e8d2" opacity=".55"/><text y="4.6" text-anchor="middle" font-family="IM Fell English SC, Georgia, serif" font-size="9.4" font-weight="700" fill="#f1e8d2" stroke="#2b2118" stroke-width=".9" paint-order="stroke">'+g.count+'</text></g>';
  return s;}
// a Bandit camp: a tent in a dark ring with its size; a Bandit Army there: a dark counter
function atlasCamp(cp,army,cx,cy,R){if(army)return atlasCounter({retinue:BANDIT_DEFAULT_RETINUE,weapon:"Battle Axe"},cx,cy,R,"#5a0d0d",cp.n);const A=DATA.atlas;
  return '<g transform="translate('+cx.toFixed(1)+' '+cy.toFixed(1)+') scale('+(R/34).toFixed(3)+')" pointer-events="none"><circle cx="1" cy="1.8" r="15.4" fill="#000" opacity=".28"/><circle r="15" fill="url(#at-paper)" stroke="#5a0d0d" stroke-width="3"/>'+
    '<circle r="12.4" fill="none" stroke="#2b2118" stroke-opacity=".3" stroke-width=".6"/>'+
    (A.tent?'<g transform="translate(-1.2 -1) scale(.86)">'+atlOwn(A.tent,"#5a0d0d")+'</g>':'<path d="M-9.5 8 L0 -7 L9.5 8 Z" fill="#2b2118"/>')+
    '<rect x="6" y="6" width="16" height="12" rx="1.5" fill="#5a0d0d" stroke="#2b2118" stroke-width=".6"/><text x="14" y="15.4" text-anchor="middle" font-family="IM Fell English SC, Georgia, serif" font-size="10" font-weight="700" fill="#f3d38a">'+cp.n+'</text></g>';}
