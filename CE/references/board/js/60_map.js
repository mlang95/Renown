// ---- Map view ----
// ---- Map (on the Table): region generator (gen.js) + free placement + Outlaw Country + Bandits ----
const MG=(typeof RenownGen!=="undefined")?RenownGen:null, MP=(typeof RenownPresets!=="undefined")?RenownPresets:{};
const BAN=DATA.bandits||{};
const BOARD_SIZE=(DATA.rulesConst||{}).BOARD_SIZES||{};   // players -> [columns, rows] (data BOARD_SIZES)
// Climate palettes + terrain glyphs come from mapgen/hexstyle.py (RenownStyle, bundled with
// gen.js) - the same source as renown-maps.html and the print board. Fallback if not bundled.
const RS=(typeof RenownStyle!=="undefined")?RenownStyle:null;
const TTYPES=['plains','forest','wetland','tundra','mountain','water'];
const TCOL={plains:'#7fa452',forest:'#24502a',wetland:'#556b4a',tundra:'#8b6a45',mountain:'#6e6a62',water:'#4e7470'};
const TPAL={};
if(RS)Object.keys(RS.climates).forEach(k=>{const o={label:RS.climates[k].label};TTYPES.forEach(t=>o[t]=RS.climates[k][t]);TPAL[k]=o;});
const TDEF=RS?RS.default_climate:"temperate";if(!TPAL[TDEF])TPAL[TDEF]=Object.assign({label:"Temperate"},TCOL);
const RULE_NAME={plains:'Grassland',forest:'Forest',wetland:'Wetlands',tundra:'Tundra',mountain:'Mountains',water:'Water'};
const TREF=DATA.terrainRef||{terrain:{},movement:{},tactical:{},tacticalGlobal:[]};
// climate: the map's own (exports since hexstyle), else its preset's; legacy `art` exports -> wastes/scarlet
function mapClimate(g){if(!g)return TDEF;
  if(g.climate&&TPAL[g.climate])return g.climate;
  if(g.art&&g.art.plains)return g.art.plains==='wastes'?'wastes':'scarlet';
  const pc=(MP[g.preset]||{}).climate;return (pc&&TPAL[pc])?pc:TDEF;}
// colours: swatches saved with an app export (what the person chose) win over the climate
function mapPal(g){const base=TPAL[mapClimate(g)]||TPAL[TDEF];
  if(g&&g.colors&&TTYPES.every(t=>g.colors[t]))return Object.assign({label:base.label+" (custom)"},g.colors);
  return base;}
// ---- seasons on the map: each Season shifts the climate's palette (Summer = the palette as drawn) ----
// per terrain: sat/lit scale the colour's HSL, then it mixes toward `to` by `amt`. Climates whose look fights the
// default (snow on desert, white on the Frozen north, muddy reds) carry their own rows; print (ink) never shifts.
const SEA_TINT={
  Winter:{plains:{sat:.45,to:"#cfd8e0",amt:.38},forest:{sat:.5,to:"#5d6e78",amt:.28},wetland:{sat:.45,to:"#9fadb5",amt:.35},
    tundra:{sat:.4,to:"#e4e9ee",amt:.5},mountain:{sat:.6,to:"#d6dde4",amt:.3},water:{sat:.7,lit:.92,to:"#5f7d8c",amt:.2}},
  Spring:{plains:{sat:1.12,lit:1.06,to:"#8fc45a",amt:.15},forest:{sat:1.1,lit:1.08,to:"#3f7a34",amt:.12},wetland:{sat:1.1,to:"#6b8a4e",amt:.15},
    tundra:{to:"#8f8a52",amt:.1},water:{lit:1.04}},
  Fall:{plains:{to:"#d9b45c",amt:.75},forest:{to:"#8a4a1c",amt:.38},wetland:{to:"#7a6a3a",amt:.3},tundra:{to:"#a0703a",amt:.2},mountain:{to:"#7a6656",amt:.1}}};
const SEA_HAZE={Winter:{plains:{sat:.55,to:"#a7a49a",amt:.35},forest:{sat:.6,to:"#4c5250",amt:.2},wetland:{sat:.6,to:"#8a8a80",amt:.3},
    tundra:{sat:.55,to:"#a39e92",amt:.3},mountain:{sat:.7,to:"#b9b8b2",amt:.25}},
  Spring:{plains:{to:"#a8a64a",amt:.2}}};
const SEA_TINT_CLIMATE={
  wastes:SEA_HAZE,steppe:SEA_HAZE,                                              // dust haze, not snow
  frozen:{Winter:{plains:{sat:.3,to:"#eef2f5",amt:.6},forest:{sat:.4,to:"#7f8f98",amt:.35},wetland:{sat:.3,to:"#c9d3d9",amt:.5},
    tundra:{to:"#ffffff",amt:.4},mountain:{to:"#eef2f5",amt:.45}}},             // already snow-grey: push to white
  scarlet:{Winter:{plains:{sat:.65,to:"#d9c9cc",amt:.35},forest:{sat:.7,to:"#6e4a52",amt:.25},wetland:{sat:.65,to:"#a59397",amt:.3}},
    Spring:{plains:{sat:1.1,lit:1.06,to:"#d06a52",amt:.1}},Fall:{plains:{to:"#c2401e",amt:.25},forest:{to:"#5a1418",amt:.2}}}};   // frosted crimson, not mud
// what each climate does on the map beyond the palette (pixel props):
//   frost  - Winter speckle over land hexes (0 = none)   meadow - share of Fall grassland hexes left half-green between the wheat
//   leaves - Fall: share of trees turned, and their colours   snowTrees / snowPeaks - Winter: snow on tree tops / mountain faces
const SEA_LEAVES=["#d9822b","#c4462a","#e3b23c","#a8561f"];
const SEA_PROFILE_DEF={frost:.6,meadow:.3,leaves:{p:.6,c:SEA_LEAVES},snowTrees:1,snowPeaks:1};
const SEA_PROFILE={
  deepwood:{leaves:{p:.35,c:["#b8642a","#9c3a22","#c99a34"]}},                   // dark old growth: mostly stays green
  warm:{frost:.25,leaves:{p:.3,c:SEA_LEAVES},snowTrees:0},                       // mild coast: light frost, green trees
  wastes:{frost:0,meadow:0,leaves:{p:.25,c:["#d6a640","#c27a2c"]},snowTrees:0},   // dust haze; snow only on the peaks
  steppe:{frost:0,meadow:0,leaves:{p:.25,c:["#d6a640","#c27a2c"]},snowTrees:0},
  frozen:{frost:.9,meadow:0,leaves:{p:0}},                                        // taiga: evergreen
  scarlet:{meadow:0,leaves:{p:.5,c:["#e0a032","#d8742a","#f0c040"]}},            // gold among the red
  ink:{frost:0,meadow:0,leaves:{p:0},snowTrees:0,snowPeaks:0}};
function seaProfile(cl){return Object.assign({},SEA_PROFILE_DEF,SEA_PROFILE[cl]||{});}
// per-prop colour for this Season (null = the hex's own tones): Fall leaves on some trees, Winter snow on trees and peaks
function seaPropLook(gk,sea,P){if(!P)return null;
  if(gk==="forest"&&sea==="Fall"&&P.leaves.p)return {p:P.leaves.p,c:P.leaves.c};
  if(gk==="forest"&&sea==="Winter"&&P.snowTrees)return {p:1,tones:["#f4f7fa","#7d8e98","#26333a"]};
  if(gk==="mountain"&&sea==="Winter"&&P.snowPeaks)return {p:1,tones:["#f6f8fb","#a9b6c2","#3a434c"]};
  return null;}
function tShift(hex,o){if(!o||!/^#[0-9a-f]{6}$/i.test(hex))return hex;
  const n=parseInt(hex.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
  if(o.sat!=null||o.lit!=null){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l0=(mx+mn)/2,d=mx-mn;let h=0,s=0;
    if(d){s=d/(1-Math.abs(2*l0-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;}
    s=Math.min(1,s*(o.sat??1));const l=Math.min(1,l0*(o.lit??1)),c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
    [r,g,b]=(h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x]).map(v=>v+m);}
  if(o.to&&o.amt){const t=parseInt(o.to.slice(1),16),k=o.amt;r+=((t>>16&255)/255-r)*k;g+=((t>>8&255)/255-g)*k;b+=((t&255)/255-b)*k;}
  return "#"+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,"0")).join("");}
function seasonPal(pal,sea,cl){if(cl==="ink")return pal;
  const T=((SEA_TINT_CLIMATE[cl]||{})[sea])||SEA_TINT[sea];if(!T)return pal;
  const o={label:pal.label};TTYPES.forEach(t=>o[t]=tShift(pal[t],T[t]));return o;}
function tLum(hex){const n=parseInt(hex.slice(1),16),f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
  return 0.2126*f(n>>16&255)+0.7152*f(n>>8&255)+0.0722*f(n&255);}
function tTone(fill){return RS?(tLum(fill)<RS.lum_split?RS.light:RS.ink):"#2b241b";}
function tLighten(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.min(255,Math.round(v*k));
  return "#"+[f(n>>16&255),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("");}
// glyph markup for one terrain, ready to place (relief tokens resolved against the fill)
function tGlyph(kind,fill){if(!RS||!RS.glyphs[kind])return "";
  return RS.glyphs[kind].replace(/currentColor/g,tTone(fill))
    .replace(/"SHADE"/g,'"'+tLighten(fill,RS.shade_k)+'"').replace(/"HILITE"/g,'"'+tLighten(fill,RS.hilite_k)+'"')
    .replace(/"DEEP"/g,'"'+tLighten(fill,RS.deep_k)+'"');}
// small hex swatch with its glyph, for the terrain tables
function tSwatch(kind,fill,px){px=px||26;const g=tGlyph(kind,fill);
  return '<svg class="tswg" width="'+px+'" height="'+(px*0.9).toFixed(0)+'" viewBox="0 0 120 108" aria-hidden="true">'+
    '<polygon points="114,54 87,100.8 33,100.8 6,54 33,7.2 87,7.2" fill="'+fill+'" stroke="#2b241b" stroke-opacity=".45" stroke-width="3"/>'+
    (g?'<g fill="'+fill+'" stroke-width="'+(RS.glyph_w*1.25)+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+RS.glyph_opacity+'">'+g+'</g>':'')+'</svg>';}
const RCOL={mine:'#161616',quarry:'#8a3b2e',arable:'#7a4f2a',forestry:'#2f5d2f',apiary:'#e8c020',salt:'#ece6d6',peat:'#4a3420',fish:'#2f6f8f'};
const C2T={p:'plains',f:'forest',w:'wetland',t:'tundra',m:'mountain','~':'water'};
let MAPVIEW=null;                                   // decoded grid cache {sig, hex:{key:{t,res,reg,hill}}}
function mapState(){const M=D.map;M.cells=M.cells||{};M.outlaw=M.outlaw||{};M.camps=M.camps||{};M.wards=M.wards||{};return M;}
// ---- Map outlines: an option (Dec 31 2026, designer: "maps should have more corners depending on how many players are playing", with "the edges
// starting settlement zones for players to deploy and the center meant to be sprawled"). RC.BOARD_SHAPES = players -> [outline, columns, rows],
// RC.MAP_SHAPES = the build's default, mapState().shaped = this game's choice. A shaped grid has "." outside its outline (mapgen/gen.js).
function shapesOn(){const v=mapState().shaped;return v==null?!!RC.MAP_SHAPES:!!v;}
function boardFor(n,shaped){const s=(shaped==null?shapesOn():shaped)&&(RC.BOARD_SHAPES||{})[n],z=BOARD_SIZE[n]||BOARD_SIZE[6];return s?{w:+s[1],h:+s[2],shape:s[0]}:{w:z[0],h:z[1],shape:""};}
function gridSize(g){return g.width+"\u00d7"+g.height+(g.shape?" "+g.shape:"");}
function offMap(){const g=mapState().grid;if(!g||!g.shape)return null;const H=decodeGrid(g).hex;return k=>!H[k];}   // hexes outside a shaped map; null = a plain one
function mapCentre(g){return g.centre?g.centre.slice():[Math.floor((+g.width-1)/2),Math.floor((+g.height-1)/2)];}
function mapEdgeDist(g,k){const a=hk(k),W=+g.width,H=+g.height;let d=1e9;const at=q=>{d=Math.min(d,hexDist(a,q));};
  if(g.shape){const V=decodeGrid(g);if(!V.rim)V.rim=Object.keys(V.hex).filter(q=>hexNb(q).some(n=>!V.hex[n])).map(hk);V.rim.forEach(at);return d;}
  for(let c=0;c<W;c++){at([c,0]);at([c,H-1]);}for(let r=0;r<H;r++){at([0,r]);at([W-1,r]);}return d;}
function hexDist(a,b){if(MG)return MG.dist(a,b);
  const cu=(c,r)=>{const x=c,z=r-((c-(c&1))>>1);return [x,-x-z,z];},A=cu(a[0],a[1]),B=cu(b[0],b[1]);
  return (Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2]))/2;}
function decodeGrid(g){
  const sig=g?(g.preset+":"+g.seed+":"+g.width+"x"+g.height+(g.shape||"")+":"+(g.terrain||[]).join("").length):"none";
  if(MAPVIEW&&MAPVIEW.sig===sig)return MAPVIEW;
  const hex={};
  if(g){let m=null;try{if(MG)m=MG.importMap(g);}catch(e){m=null;}
    for(let c=0;c<g.width;c++)for(let r=0;r<g.height;r++){const k=c+","+r;if((g.terrain[c]||"")[r]===".")continue;   // outside a shaped map
      const h=m?m.get([c,r]):null;
      hex[k]={t:C2T[(g.terrain[c]||"")[r]]||"plains",res:(g.resources||{})[k]||null,reg:(g.regions||{})[k],hill:!!(h&&h.tactical==="hill")};}}
  MAPVIEW={sig,hex};return MAPVIEW;
}
// a region by name, or a Custom mix by its code (Custom-Fo18s-We12p…, made on the wiki's Map Generator; mapgen/gen.js customRegion)
function mapRegion(n){return MP[n]||(MG&&MG.customRegion?MG.customRegion(MP,n):null);}
function mapOptions(g){const cur=g?g.custom||g.preset:"Default";return Object.keys(MP).concat(g&&g.custom?[g.custom]:[]).map(m=>'<option value="'+esc(m)+'"'+(m===cur?' selected':'')+'>'+(MP[m]?esc(m):'Custom')+'</option>').join('');}
function seedCode(g){return g?((g.custom||g.preset)+"/"+g.seed+"/"+g.players+"/"+g.width+"x"+g.height+(g.shape?"/"+g.shape:"")):"";}
function generateMap(preset,seed,players,w,h,shape){
  if(!MG||!mapRegion(preset)){flash("map generator not bundled");return false;}
  const res=MG.generateRegion(mapRegion(preset),Object.assign({seed:+seed,players:+players,width:+w,height:+h},shape?{shape}:{}));
  const ex=MG.exportMap(res.map,res.params,+seed,res.violations);
  const M=mapState();M.grid=ex;M.cols=ex.width;M.rows=ex.height;M.seed=String(seed);MAPVIEW=null;
  if(ex.violations&&ex.violations.length)flash("generated with "+ex.violations.length+" validator note(s)");
  return true;
}
function parseSeedCode(s){ // Region/seed/players[/WxH][/outline]
  const p=String(s||"").split("/").map(x=>x.trim());if(p.length<3)return null;
  const shape=((MG&&MG.SHAPES)||[]).find(x=>x===String(p[p.length-1]).toLowerCase())||"";if(shape)p.pop();if(p.length<3)return null;
  const [preset,seed,pl]=p,wh=(p[3]||"").split("x"),n=+pl,own=boardFor(n,true),def=shape&&own.shape===shape?[own.w,own.h]:BOARD_SIZE[n]||BOARD_SIZE[6];
  if(!mapRegion(preset)||isNaN(+seed)||!n)return null;
  return {preset,seed:+seed,players:n,w:+wh[0]||def[0],h:+wh[1]||def[1],shape};
}
// map zoom (per device): +/−, or fit to the panel width
// "wide": the Realm map takes the full width and the action panel drops below it (off by default)
let TB_WIDE=false;try{TB_WIDE=localStorage.getItem("renown_rlwide")==="1";}catch(e){}
document.addEventListener("click",e=>{if(!e.target.closest("#tbWide"))return;TB_WIDE=!TB_WIDE;try{localStorage.setItem("renown_rlwide",TB_WIDE?"1":"0");}catch(_){}render();});
const MAPZ={z:1,fit:true,fitScale(W){const el=document.querySelector("#viewTable .tb-map");const w=el?el.clientWidth-4:window.innerWidth-24;return Math.max(0.3,Math.min(3,w/W));}};
try{const mz=JSON.parse(localStorage.getItem(lkey("renown_mapz"))||"null");if(mz){MAPZ.z=+mz.z||1;MAPZ.fit=!!mz.fit;MAPZ.free=!!mz.free;if(mz.cx!=null){MAPZ.cx=+mz.cx;MAPZ.cy=+mz.cy;}}}catch(e){}
function mapzSave(){try{localStorage.setItem(lkey("renown_mapz"),JSON.stringify({z:MAPZ.z,fit:MAPZ.fit,free:MAPZ.free,cx:MAPZ.cx,cy:MAPZ.cy}));}catch(e){}}
function mapZoom(k){if(k==="fit")MAPZ.fit=!MAPZ.fit;else{MAPZ.fit=false;MAPZ.z=Math.max(0.5,Math.min(3,Math.round((MAPZ.z*(k>0?1.25:0.8))*100)/100));}
  mapzSave();render();}
let MAPSETUP_OPEN=null;   // null = open until terrain is loaded, then remember the player's choice (per device)
document.addEventListener("click",e=>{const sm=e.target.closest("#mSetup > summary");if(sm)MAPSETUP_OPEN=!sm.parentElement.open;});   // user toggles only
// ---- Reach overlay: tier reach (SETTLEMENTS[*].reach) + "Reach +N" on the owner's active pieces,
// measured as a straight-line hex radius (Range as the crow flies). 1 owner = Controlled, 2+ = Contested.
// {b, src, at}: b = the bonus every Settlement of p's gets. REACH_LOCAL (Dec 26 2026): a Holding's Reach +X counts only for the
// Settlement it's in, at[Settlement id], once however many copies stand there ("Duplicate holdings don't double trigger"); Standings and Infrastructure still give theirs to all. reachPlus(s,rb) = what one Settlement gets.
function reachPlus(s,rb){return rb.b+(s&&rb.at&&rb.at[s.id]||0);}
function reachBonus(p){
  if(!p||!p.board)return {b:0,src:[]};
  return withBoard(p.board,()=>{const src=[],at={},seen=new Set();let b=0;   // registry: reach_plus (Holding Innate, else its Mastery once earned; faction), reach_plus_rec (Infra / Wonder)
    const earned=SIMPLE?{}:computeEarned(new Set(Object.keys(PC))).earned;
    if(RC.REACH_LOCAL)S.placed.forEach(q=>{const m=pActive(q)&&R[q.name]&&hitOf("h:"+q.name,"reach_plus");if(!m)return;const cap=q.sid==="faction"?capitalSett():null,sid=q.sid==="faction"?cap&&cap.id:q.sid;   // a Heritage's own Holding: the capital
      if(sid!=null&&!seen.has(sid+"|"+q.name)){seen.add(sid+"|"+q.name);at[sid]=(at[sid]||0)+(+m[1]);src.push(q.name+" +"+m[1]);}});
    else Object.keys(PC).forEach(n=>{const m=hitOf("h:"+n,"reach_plus")||(earned[n]?hitOf("hm:"+n,"reach_plus"):null);if(m){b+=+m[1];src.push(n+" +"+m[1]);}});
    Object.keys(S.infra||{}).concat(Object.keys(S.wonders||{})).filter(infraOn).forEach(n=>{const m=hitOf((INFRA[n]?"i:":"w:")+n,"reach_plus_rec");if(m){b+=+m[1];src.push(n+" +"+m[1]);}});
    for(const x of dbActive(p.board)){const m=efxOf("s:"+x.dom+":"+x.tier,"reach_plus_standing")[0];if(m){b+=+m[1];src.push(x.name+" +"+m[1]);}}   // Grand Architect (trial REACH_WARDS)
    if(S.faction){const m=hitOf("F:"+S.faction,"reach_plus");if(m){b+=+m[1];src.push(S.faction+" +"+m[1]);}}
    return {b,src,at};});
}
// Nov 26 2026 (sim profile: ~70% of a 6-player game's time was here): the map is rebuilt only when a Settlement's hex, size, owner,
// built state or Reach changes (REACH_C.key); the hexes within a radius come from per-(radius, column parity) offset lists, the
// same hexDist test as before. Callers read the result and must not change it.
// Dec 25 2026 (trial REACH_WARDS): a capital's Reach counts its extra Wards (RC.CAPITAL_EXTRA_REACH, 0 = none), Captured or not
function capReach(s){return s&&(s.capital||s.capOf!=null)?+RC.CAPITAL_EXTRA_REACH||0:0;}
let REACH_C={key:null,own:null,prov:{}};const REACH_OFF={};
function reachOffsets(rad,par){const id=rad+"|"+par;if(REACH_OFF[id])return REACH_OFF[id];const c0=2*rad+2+par,r0=2*rad+2,L=[];
  for(let dc=-rad;dc<=rad;dc++)for(let dr=-rad-1;dr<=rad+1;dr++)if(hexDist([c0,r0],[c0+dc,r0+dr])<=rad)L.push([dc,dr]);return REACH_OFF[id]=L;}
// each finished Settlement (and Hamlet) on the map: hex, Reach, its tier's own Reach, owner
function reachRows(M){const L=[],RB={};
  Object.keys(M.cells).forEach(k=>{const cell=M.cells[k];if(cell.type==="Army")return;
    const st=DATA.settlements[cell.type],pl=cellPlayer(cell);if(!st||!pl)return;const cs=cellSett(k).s;if(cs&&settUnbuilt(cs))return;
    const rb=RB[pl.id]||(RB[pl.id]=reachBonus(pl));L.push({k,r:(+st.reach||0)+capReach(cs)+reachPlus(cs,rb),base:+st.reach||0,pid:String(pl.id),ham:cell.type==="Hamlet"});});return L;}
// ---- Borders: an optional rule (Dec 31 2026, designer: "make it so there's actual boundary lines between empires"). RC.BORDERS = the build's
// default, mapState().borders = this game's choice (New game, map tools). A Territory is then in one player's Reach only: inside a Settlement's
// tier Reach it stays that Settlement's (inside two players': the closest, then the most Reach left); anywhere else it goes to the Settlement
// with the most Reach left there (its Reach - the Range), then the closest. Still tied = Contested. Hamlets hold nothing: their capital does.
function bordersOn(){const v=mapState().borders;return v==null?!!RC.BORDERS:!!v;}
function borderMap(L,cols,rows){const best={},own={},off=offMap();
  L.forEach(({k,r,base,pid,ham})=>{if(ham)return;const a=k.split(",").map(Number);
    reachOffsets(Math.max(r,base),a[0]&1).forEach(([dc,dr])=>{const c=a[0]+dc,w=a[1]+dr;if(c<0||w<0||c>=cols||w>=rows||(off&&off(c+","+w)))return;
      const h=c+","+w,d=hexDist(a,[c,w]),p=d<=base,v=r-d,x=best[h],q=!x?1:p!==x.p?(p?1:-1):p?(x.d-d||v-x.v):(v-x.v||x.d-d);
      if(q>0){best[h]={p,d,v};own[h]=new Set([pid]);}else if(q===0)own[h].add(pid);});});return own;}
// is hex k in q's Reach under Borders (off: always yes; the caller has checked the Range)
function reachHeld(q,k){if(!bordersOn())return true;const o=terrOwners()[k];return !!o&&o.has(String(q.id));}
function reachOwners(M,cols,rows){
  const L=reachRows(M),B=bordersOn(),off=offMap(),key=(B?"B|":"")+(off?M.grid.shape+M.grid.seed:"")+cols+"x"+rows+"|"+L.map(x=>x.k+"/"+x.r+"/"+x.pid+(B?"/"+x.base+(x.ham?"h":""):"")).join(";");if(REACH_C.key===key)return REACH_C.own;
  let own={};
  if(B)own=borderMap(L,cols,rows);else L.forEach(({k,r:rad,pid})=>{const a=k.split(",").map(Number);
    reachOffsets(rad,a[0]&1).forEach(([dc,dr])=>{const c=a[0]+dc,r=a[1]+dr;if(c<0||r<0||c>=cols||r>=rows||(off&&off(c+","+r)))return;(own[c+","+r]=own[c+","+r]||new Set()).add(pid);});});
  REACH_C={key,own,prov:{}};return own;
}
// Holdings with a 'terrain' list need one of those terrains within the owner's Reach (nodes mode: map resources → pursuits);
// an empty list is buildable anywhere and is not checked.
// Raw-material resources are hidden while the board runs terrain mode only: no icons, no options, Reach checks by terrain.
// RES_SHOWN = true brings the icons, the "resources" / "resource nodes" options and node mode back.
const RES_SHOWN=false;
function resShown(){return RES_SHOWN&&mapState().showRes!==false;}
function nodesMode(){return RES_SHOWN&&!!mapState().useNodes;}
const RES_NODE={mine:"Furnace",quarry:"Quarry",arable:"Arable Land",forestry:"Forestry",apiary:"Apiary",salt:"Salt Works",peat:"Peat Bog",fish:"Fishmongery"};
function reachResources(p){
  const M=mapState(),g=M.grid;if(!g||!p)return null;
  if(!Object.values(M.cells).some(c=>c.type!=="Army"&&String(c.player)===String(p.id)))return null;   // not on the map yet
  const V=decodeGrid(g),own=reachOwners(M,g.width,g.height),have=new Set();
  Object.keys(own).forEach(k=>{if(!own[k].has(String(p.id)))return;const h=V.hex[k];if(!h)return;
    if(nodesMode()){if(h.res&&RES_NODE[h.res])have.add(RES_NODE[h.res]);}
    else (((TREF.terrain||{})[RULE_NAME[h.t]]||{})["Raw Materials"]||[]).forEach(n=>have.add(n));});
  return have;
}
// hexes within one Settlement's Reach (null = Settlement not on the map)
function settReachHexes(p,s,held){   // held: under Borders, only what p holds
  const M=mapState(),g=M.grid;if(!g)return null;const k=settHex(p,s);if(!k)return null;
  const rad=settReach(p,s),a=k.split(",").map(Number),out=[],off=offMap();
  for(let c=Math.max(0,a[0]-rad);c<=Math.min(g.width-1,a[0]+rad);c++)for(let r=Math.max(0,a[1]-rad-1);r<=Math.min(g.height-1,a[1]+rad+1);r++)
    if(hexDist(a,[c,r])<=rad&&!(off&&off(c+","+r))&&(!held||reachHeld(p,c+","+r)))out.push(c+","+r);
  return out;
}
// Raw Materials per Settlement: the resource must lie within THAT Settlement's Reach.
// Terrain mode: any terrain of that Raw Material within the Settlement's Reach (no per-terrain claim: one terrain may supply several).
// Nodes mode: a node of that resource within the Settlement's Reach.
// Instances outside a Settlement (no Ward) fall back to Empire-wide Reach; the faction exemption skips claims.
function rawClaims(p){
  const out={},M=mapState(),g=M.grid;if(!g||!p)return out;
  const V=decodeGrid(g),b=p.board,useN=!!nodesMode();
  const isRaw=q=>!q.fac&&rawRes(q.name);
  const terrRaw=t=>(((TREF.terrain||{})[RULE_NAME[t]]||{})["Raw Materials"]||[]);
  const nodeOf=Object.fromEntries(Object.entries(RES_NODE).map(([k,v])=>[v,k]));
  let emp;const empire=()=>emp!==undefined?emp:(emp=reachResources(p));
  const bySid={};(b.placed||[]).filter(isRaw).forEach(q=>{(bySid[String(q.sid)]=bySid[String(q.sid)]||[]).push(q);});
  Object.keys(bySid).forEach(sid=>{const L=bySid[sid],s=settById(p,sid);
    if(!s){const have=empire();L.forEach(q=>out[q.id]=have?{ok:have.has(q.name),checked:true,why:have.has(q.name)?"":"none in Reach"}:{ok:true,checked:false});return;}
    const hx=settReachHexes(p,s),hh=bordersOn()?settReachHexes(p,s,true):hx;if(!hx){L.forEach(q=>out[q.id]={ok:true,checked:false});return;}
    const opts=L.map(q=>{const o=new Set();(q.bt>0?hh:hx).forEach(k=>{const h=V.hex[k];if(!h)return;
      if(useN){if(h.res===nodeOf[q.name])o.add(k);}else if(terrRaw(h.t).includes(q.name))o.add(RULE_NAME[h.t]);});return [...o];});
    L.forEach((q,i)=>out[q.id]={ok:opts[i].length>0,checked:true,why:opts[i].length?"":"none in Reach"});});   // a Settlement may hold several Raw Materials off the same terrain
  return out;
}
// pixel map pieces (sprites.py army:/map:): one <symbol> per sprite, built once; key 'p' = owner colour via currentColor
let MAP_SPR_DEFS=null;
// the map pieces drawn at the 64 px hex density (pixel_art64.py, SPR.S2): one art px = R/32, as the Settlements; the 1x art elsewhere
function spr64(k){const M=afMeta();if(M&&M[k])return armyRows(k,(typeof EQ!=="undefined"&&EQ.army_max)||25);return SPR&&SPR.S2&&SPR.S2[k]||null;}   // an Army key: the full Army (63_armyform.js)
function mapSprId(k){return "ms-"+k.replace(/[^A-Za-z0-9]/g,"_");}
function mapSprDefs(){if(MAP_SPR_DEFS!=null)return MAP_SPR_DEFS;let d="";const P=SPR.P||{};
  const TV={H:"var(--tH)",S:"var(--tS)",D:"var(--tD)",k:"currentColor"};
  const atlIc=atlasOn()&&DATA.atlas.ic?DATA.atlas.ic:null;   // Atlas: statuses + gear as ink symbols under the same ids (61_atlas.js)
  if(atlIc)Object.keys(SPR.S).filter(k=>/^(eq|st):/.test(k)&&atlIc[k]).forEach(k=>{d+=atlasSymbol(mapSprId(k),k);});
  Object.keys(SPR.S).filter(k=>/^(army|map|prop|eq|st|mk|holding|monument):/.test(k)&&!(atlIc&&/^(eq|st):/.test(k)&&atlIc[k])).forEach(k=>{const ter=k.startsWith("prop:"),src=spr64(k)||SPR.S[k];const rows=/^(eq|st|mk):/.test(k)?src:src.slice(0,-1),w=rows[0].length,by={};   // last row = ground, skipped (eq: / st: / mk: have none)
    rows.forEach((r,y)=>{let x=0;while(x<w){const ch=r[x];let n=1;while(x+n<w&&r[x+n]===ch)n++;
      if(ch!=="."&&ch!=="g")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
    d+='<symbol id="'+mapSprId(k)+'" viewBox="0 0 '+w+' '+rows.length+'" shape-rendering="crispEdges">'+
      Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+(ter&&TV[ch]?TV[ch]:ch==="p"||ch==="P"?"currentColor":(P[ch]||"#f0f"))+'"/>'+
        (ch==="P"&&!ter?'<path d="'+by[ch]+'" fill="#000" fill-opacity=".3"/>':'')).join("")+'</symbol>';});   // P = owner colour in shade
  d+=EDICT_FX_DEFS;
  return MAP_SPR_DEFS=d;}
// Edicts in progress on the map (designer, Dec 14 2026): a player held under Duress has every Settlement on fire (two flicker frames,
// smoke); a player whose Living Saints timer runs has a holy glow and rays on every Settlement. The hover names who applies Duress.
// Wealth (designer, Dec 14 2026): the Settlement as it is, ringed by stacks and a pile of gold coins
const EDICT_FX_FLAME=[["..f...",".fyf..",".fyyf.","fyyyf.","fFyFf.",".FFF.."],["...f..","..fyf.",".fyyf.",".fyyyf",".fFyFf","..FFF."]],
  EDICT_FX_COINS={tall:[".kkkkk.","kWyyyyk","koooook","kyyyyYk","koooook","kyyyyYk","koooook","kyyyyYk","koooook",".kkkkk."],
    short:[".kkkkk.","kWyyyyk","koooook","kyyyyYk","koooook",".kkkkk."],
    pile:["...kkk...","..kWyyk..",".kyyoyYk.","kyoyyyoYk","kooyoyook",".kkkkkkk."]},
  EDICT_FX_COL={f:"#ff8a2a",F:"#d0601a",y:"#ffd84a",Y:"#e9b83a",o:"#a8781e",W:"#fff4c8",k:"#4a3010"};
const efxSym=(id,rows)=>'<symbol id="'+id+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+rows.map((r,y)=>[...r].map((c,x)=>EDICT_FX_COL[c]?'<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" fill="'+EDICT_FX_COL[c]+'"/>':'').join("")).join("")+'</symbol>';
const EDICT_FX_DEFS=EDICT_FX_FLAME.map((rows,i)=>efxSym("efx-fl"+i,rows)).join("")+Object.keys(EDICT_FX_COINS).map(k=>efxSym("efx-c-"+k,EDICT_FX_COINS[k])).join("")+
  '<radialGradient id="efx-glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>';
function edictFx(pl){if(!pl||!pl.board)return null;const b=pl.board,du=b.duress||{},ids=Object.keys(du).filter(id=>pById(id));
  const sa=EDICTS["Living Saints"]&&!edictClosed(b,"Living Saints")?+((b.edictTimers||{})["Living Saints"])||0:0;
  const we=EDICTS.Wealth&&!edictClosed(b,"Wealth")?+((b.edictTimers||{}).Wealth)||0:0;
  if(!ids.length&&!sa&&!we)return null;return {duress:ids.map(id=>({p:pById(id),t:+du[id]||0})),saints:sa,wealth:we};}
function edictFxTxt(pl){const f=edictFx(pl);if(!f)return "";const L=edictTimerLen(EDICTS.Duress||{}),S=edictTimerLen(EDICTS["Living Saints"]||{});
  return (f.duress.length?" · Duress "+f.duress.map(x=>x.t+"/"+L+" by "+x.p.name).join(", "):"")+(f.saints?" · "+rnName("Living Saints")+" "+f.saints+"/"+S:"")+(f.wealth?" · "+rnName("Wealth")+" "+f.wealth+"/"+edictTimerLen(EDICTS.Wealth||{}):"");}
function edictFxBehind(pl,cx,cy,R){const f=edictFx(pl);if(!f||!f.saints)return "";
  return '<circle class="efx-glow" cx="'+cx.toFixed(1)+'" cy="'+(cy-R*.08).toFixed(1)+'" r="'+(R*1.3).toFixed(1)+'" fill="url(#efx-glow)" pointer-events="none"/>';}
function edictFxFront(pl,cx,cy,R){const f=edictFx(pl);if(!f)return "";let s="";const top=cy+R*.62-R*1.5;
  if(f.saints)s+='<circle class="efx-glow efx-lit" cx="'+cx.toFixed(1)+'" cy="'+(cy-R*.2).toFixed(1)+'" r="'+(R*.85).toFixed(1)+'" fill="url(#efx-glow)" pointer-events="none"/>'+   // light over the Settlement itself
    '<g class="efx-rays" stroke="#fff6c8" stroke-width="'+(R*.07).toFixed(1)+'" stroke-linecap="square" pointer-events="none">'+[[0,-1.05,0,-1.6],[-.45,-.95,-.8,-1.35],[.45,-.95,.8,-1.35],[-.8,-.55,-1.15,-.7],[.8,-.55,1.15,-.7]].map(([a,b,c,d])=>'<line x1="'+(cx+a*R).toFixed(1)+'" y1="'+(cy+b*R).toFixed(1)+'" x2="'+(cx+c*R).toFixed(1)+'" y2="'+(cy+d*R).toFixed(1)+'"/>').join("")+'</g>';
  if(f.wealth){const u=R*.05;   // one sprite pixel
    [["tall",-.95,-.05],["short",.55,.12],["pile",-.3,.42],["short",-.62,.38]].forEach(([k,dx,dy])=>{const rows=EDICT_FX_COINS[k];
      s+='<use href="#efx-c-'+k+'" x="'+(cx+dx*R).toFixed(1)+'" y="'+(cy+dy*R).toFixed(1)+'" width="'+(rows[0].length*u).toFixed(1)+'" height="'+(rows.length*u).toFixed(1)+'" pointer-events="none"/>';});
    [[-.82,-.02],[.66,.15],[-.15,.45]].forEach(([dx,dy],i)=>{const gx=cx+dx*R,gy=cy+dy*R;
      s+='<g class="efx-glint" style="animation-delay:-'+(i*.7).toFixed(1)+'s" pointer-events="none"><rect x="'+(gx-u/2).toFixed(1)+'" y="'+(gy-u*3).toFixed(1)+'" width="'+u.toFixed(1)+'" height="'+(u*7).toFixed(1)+'" fill="#fff4c8"/><rect x="'+(gx-u*3).toFixed(1)+'" y="'+(gy-u/2).toFixed(1)+'" width="'+(u*7).toFixed(1)+'" height="'+u.toFixed(1)+'" fill="#fff4c8"/></g>';});}
  if(f.duress.length){const w=R*.42;[[-.42,-.5],[.3,-.68],[-.05,-.15]].forEach(([dx,dy],i)=>{const x=(cx+dx*R-w/2).toFixed(1),y=(cy+dy*R-w/2).toFixed(1);
      s+='<g class="efx-fire" style="animation-delay:-'+(i*.17).toFixed(2)+'s" pointer-events="none"><use class="fa" href="#efx-fl0" x="'+x+'" y="'+y+'" width="'+w.toFixed(1)+'" height="'+w.toFixed(1)+'"/><use class="fb" href="#efx-fl1" x="'+x+'" y="'+y+'" width="'+w.toFixed(1)+'" height="'+w.toFixed(1)+'"/></g>';});
    s+='<g class="efx-smoke" pointer-events="none"><circle cx="'+(cx+R*.08).toFixed(1)+'" cy="'+(top+R*.1).toFixed(1)+'" r="'+(R*.12).toFixed(1)+'" fill="#6a6058" fill-opacity=".55"/><circle cx="'+(cx+R*.2).toFixed(1)+'" cy="'+(top-R*.15).toFixed(1)+'" r="'+(R*.16).toFixed(1)+'" fill="#6a6058" fill-opacity=".35"/></g>';}
  return s;}
// pixel terrain: relief tones mixed toward white/black from the hex fill (multiplying barely moves dark climates)
function tMix(hex,to,t){const a=parseInt(hex.slice(1),16),b=parseInt(to.slice(1),16),f=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t);
  return "#"+[16,8,0].map(s=>f(s).toString(16).padStart(2,"0")).join("");}
// scattered terrain props (sprites.py SCATTER): seeded per map + hex so every client draws the same scatter;
// kept inside the hex, clear of the resource badge, and apart from each other (layer g = min gap, negative = overlap)
const SCAT=((DATA.sprites||{}).scatter)||{};
function hStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng32(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function mapScatter(gk,key,cx,cy,R,fill,seed,badge,inline,look){const sc=SCAT[gk];if(!sc)return "";
  const hi=!!spr64("prop:pine"),pu=R*1.6/(hi?48:16),rnd=rng32(hStr(seed+"|"+key+"|"+gk)),tn=sc.tone||[.30,.20,.48],s3=Math.sqrt(3)/2,lim=R*.92*s3;
  const inside=(x,y)=>{x=Math.abs(x);y=Math.abs(y);return y<=lim&&x*s3+y/2<=lim;},boxes=[],items=[];
  (sc.layers||[]).forEach(L=>{const pool=[];(L.p||[]).forEach(([a,w])=>{for(let i=0;i<w;i++)pool.push(a);});if(!pool.length)return;
    const n=L.n[0]+Math.floor(rnd()*(L.n[1]-L.n[0]+1)),G=(L.g!=null?L.g:1)*(hi?3:1);
    for(let i=0;i<n;i++){const a=pool[Math.floor(rnd()*pool.length)],art=spr64("prop:"+a)||SPR.S["prop:"+a];if(!art)continue;
      const w=art[0].length,h=art.length-1;
      for(let t=0;t<40;t++){const ox=Math.round((rnd()*2-1)*L.r*R/pu),oy=Math.round((rnd()*2-1)*L.r*R/pu),
          b=[ox-Math.floor(w/2),oy-Math.floor(h/2)];b.push(b[0]+w,b[1]+h);
        if(![[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].every(([x,y])=>inside(x*pu,y*pu)))continue;
        if(badge&&!(b[2]*pu<badge[0]-badge[2]||b[0]*pu>badge[0]+badge[2]||b[3]*pu<badge[1]-badge[2]||b[1]*pu>badge[1]+badge[2]))continue;
        if(boxes.some(q=>!(b[2]+G<=q[0]||q[2]+G<=b[0]||b[3]+G<=q[1]||q[3]+G<=b[1])))continue;
        boxes.push(b);items.push({a,b});break;}}});
  items.sort((x,y)=>x.b[3]-y.b[3]);
  const lr=look?rng32(hStr(seed+"|"+key+"|"+gk+"|sea")):null,tones=c=>'--tH:'+tMix(c,"#ffffff",tn[0])+';--tS:'+tMix(c,"#000000",tn[1])+';--tD:'+tMix(c,"#000000",tn[2]);
  const lk=()=>{if(!lr||lr()>=look.p)return "";if(look.tones)return ' style="--tH:'+look.tones[0]+';--tS:'+look.tones[1]+';--tD:'+look.tones[2]+'"';
    return ' style="'+tones(look.c[Math.floor(lr()*look.c.length)])+'"';};
  return '<g style="'+tones(fill)+'" color="'+tTone(fill)+'" pointer-events="none">'+
    items.map(({a,b})=>{const at='x="'+(cx+b[0]*pu).toFixed(2)+'" y="'+(cy+b[1]*pu).toFixed(2)+'" width="'+((b[2]-b[0])*pu).toFixed(2)+'" height="'+((b[3]-b[1])*pu).toFixed(2)+'"'+lk();
      return inline?'<svg '+at+' viewBox="0 0 '+(b[2]-b[0])+' '+(b[3]-b[1])+'" shape-rendering="crispEdges">'+propPaths(a)+'</svg>':'<use href="#'+mapSprId("prop:"+a)+'" '+at+'/>';}).join("")+'</g>';}
// a prop sprite's paths, for drawing outside the map (no shared <symbol> defs): relief tones from the enclosing --tH / --tS / --tD
const PROP_PATHS={};
function propPaths(a){if(PROP_PATHS[a])return PROP_PATHS[a];const rows=(spr64("prop:"+a)||SPR.S["prop:"+a]).slice(0,-1),w=rows[0].length,by={},P=SPR.P||{},TV={H:"var(--tH)",S:"var(--tS)",D:"var(--tD)",k:"currentColor"};
  rows.forEach((r,y)=>{let x=0;while(x<w){const ch=r[x];let n=1;while(x+n<w&&r[x+n]===ch)n++;if(ch!=="."&&ch!=="g")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
  return PROP_PATHS[a]=Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+(TV[ch]||P[ch]||"#f0f")+'"/>').join("");}
// pixel hex swatch for the terrain tables: the map's own fill + its scattered pixel props (sprites.py SCATTER)
function pxSwatch(kind,fill,px){px=px||30;
  return '<svg class="tswg" width="'+px+'" height="'+(px*0.9).toFixed(0)+'" viewBox="0 0 120 108" aria-hidden="true">'+
    '<polygon points="114,54 87,100.8 33,100.8 6,54 33,7.2 87,7.2" fill="'+fill+'" stroke="#2b241b" stroke-opacity=".45" stroke-width="3"/>'+
    mapScatter(kind,"ref",60,54,52,fill,"terrain-ref",null,true)+'</svg>';}
// sprite standing on an owner-coloured base (dashed red ring when unlinked); col null = unowned (bandits)
function mapSpr(k,cx,cy,R,col,unl,n){const af=n!=null&&armyRows(k,n),s2=spr64(k),w=s2?s2[0].length*R/32:R*1.6,h=s2?(s2.length-1)*R/32:w*15/16,y0=cy+R*.62-h;
  return '<ellipse cx="'+cx.toFixed(1)+'" cy="'+(cy+R*.55).toFixed(1)+'" rx="'+(R*.62).toFixed(1)+'" ry="'+(R*.2).toFixed(1)+'" fill="'+(col||"#7a1414")+'" fill-opacity="'+(col?.9:.8)+'"'+
    (unl?' stroke="#b3392f" stroke-width="1.5" stroke-dasharray="3 2"':'')+' pointer-events="none"/>'+
    (af?armyForm(k,n,cx,cy+R*.62,R/32,col):'<use href="#'+mapSprId(k)+'" x="'+(cx-w/2).toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" color="'+(col||"#888")+'" pointer-events="none"/>');}
// ---- loadout icons (sprites.py eq:<item>) + modified Army stats: Army card chips, map plate, hover title, Move panel
const EQ_SVG={};
function eqSVG(name,px,kind){return sprSVG((kind||"eq")+":"+name,px,kind!=="army");}
// any sprite as an inline <svg>: the ground row is dropped; tile = EQ_TILE backing square; col = owner colour for key 'p'
// Atlas map style: statuses + gear come from atlasTile (61_atlas.js)
function sprSVG(key,px,tile,col){const raw=SPR&&((px>=40||!SPR.S[key])&&spr64(key)||SPR.S[key]);if(!raw)return "";if(atlasOn()&&/^(st|eq):/.test(key)){const a=atlasTile(key,px);if(a)return a;}const ck=key+"|"+px+"|"+(tile?1:0)+"|"+(col||"");if(EQ_SVG[ck])return EQ_SVG[ck];
  const rows=/^g+$/.test(raw[raw.length-1])?raw.slice(0,-1):raw,kind=tile?"eq":"army";
  const P=SPR.P||{},w=rows[0].length,by={};
  rows.forEach((r,y)=>{let x=0;while(x<w){const ch=r[x];let n=1;while(x+n<w&&r[x+n]===ch)n++;if(ch!==".")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
  return EQ_SVG[ck]='<svg class="eqi" width="'+px+'" height="'+px+'" viewBox="0 0 '+w+' '+rows.length+'" shape-rendering="crispEdges" aria-hidden="true">'+
    (kind==="army"?'':'<rect width="'+w+'" height="'+rows.length+'" rx=".8" fill="'+(SPR.eqTile||"#3a404c")+'"/>')+
    (col?'<g color="'+col+'">':'')+
    Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+((ch==="p"||ch==="P")&&col?"currentColor":(P[ch]||"#f0f"))+'"/>'+
      (ch==="P"&&col?'<path d="'+by[ch]+'" fill="#000" fill-opacity=".3"/>':'')).join("")+(col?'</g>':'')+'</svg>';}
function stIcon(n,px){return sprSVG("st:"+n,px||14,true);}
function armyGear(a){return [a.weapon,(a.ranged&&a.ranged!=="None")?a.ranged:null,(a.shield&&a.shield!=="None"&&a.shield!=="null")?a.shield:null,a.armor].filter(n=>n&&SPR&&SPR.S["eq:"+n]);}
// the owner's army unlocks/modifiers, as renderArmy builds them for the active board
function armyUFor(p){if(SG)sgSync(p);return withBoard(p.board,()=>{const {earned}=computeEarned(new Set(Object.keys(PC)));const u=armyUnlocks(earned);u.mods=u.mods.concat(facCombat(S));return u;});}
// plate beside the sprite: name (if set), loadout icons, status icons — the stat line lives in the inspector (click the Army)
const PLATE_K=1.5;   // army plate scale vs the hex
const ST_K=1.45;     // status icon scale (plates and Settlement marks); was 2 (Dec 31 2026, designer: lean containers)
// statuses → one icon per kind, its texts joined for the hover title
function stDedup(L){const by={},out=[];L.forEach(o=>{if(!SPR.S["st:"+o.st])return;if(!by[o.st]){by[o.st]={st:o.st,txt:[],n:o.n};out.push(by[o.st]);}else delete by[o.st].n;by[o.st].txt.push([o.txt].concat(o.fx||[],stFrom(o)).filter(Boolean).join("\n"));});
  return out.map(o=>({st:o.st,n:o.n,txt:o.txt.filter(Boolean).join("\n")}));}   // n: its number (turns left, tokens), when the icon stands for one status only
// Dec 14 2026 (designer): plate and map icons say what they mean on hover (the board's tooltip, not a slow <title>):
// a status: its own text, then the glossary meaning; a piece of equipment: tier and kind, its stats, each keyword's meaning
const ST_GL={strained:["Strained"],fatigue:["Fatigue"],blocked:["Blocked"],muster:["Muster"],pillage:["Pillage"],damaged:["Damaged"],routed:["Routed","Rout"],
  besieged:["Besieged","Siege"],sieging:["Lay Siege","Siege"],intercept:["Intercept Caravan"],destabilize:["Destabilize"],endurance:["Endurance"],battle:["Battle"],weary:["War Weariness"],triumph:["Triumph"]};
function stTip(o){const t=String(o.txt||o.st);let terms=ST_GL[o.st]||[];if(o.st==="muster"&&/Build Timer/.test(t)&&!/Muster/.test(t))terms=["Build Timer"];
  const g=terms.map(x=>glossLookup(x)).find(x=>x&&x.def);return [t].concat(o.fx||[],stFrom(o),g?[g.def]:[]).join("\n");}
function eqTip(n){const E=EQ,o=E.weapons[n]||E.ranged[n]||E.shields[n]||E.armors[n]||{},
    kind=E.weapons[n]?"weapon":E.ranged[n]?"ranged weapon":E.shields[n]?"shield":E.armors[n]?"armour":"",sg=v=>(v>0?"+":"\u2212")+Math.abs(v);
  const st=[o.save!=null?"Save "+o.save+"+":"",o.save_bonus?"Save "+sg(o.save_bonus):"",o.ap?"AP "+sg(o.ap):"",o.init?"Initiative "+sg(o.init):""].filter(Boolean).join(" · ");
  const L=[n+(o.tier||kind?" · "+[o.tier,kind].filter(Boolean).join(" "):""),st,o.note||""];
  (o.tags||[]).forEach(x=>{const g=glossLookup(String(x));L.push(" "+x+(g&&g.def?": "+g.def:""));});
  return L.filter(Boolean).join("\n");}
function stIconSVG(o,x,y,w){return '<g pointer-events="all" style="cursor:help" data-tipl="'+esc(stTip(o))+'">'+stBox(o,x,y,w*.95)+'</g>';}
function plateStatus(sts,x0,sy,pad,si){return stSort(sts).map((o,i)=>stIconSVG(o,x0+pad+i*si,sy,si)).join("");}
// Atlas (Dec 15 2026, second pass): plates are parchment cards with an owner-colour bar and serif type, as the map's own labels
function plateFont(){return atlasOn()?'font-family="EB Garamond,Georgia,serif"':'font-family="ui-monospace,Consolas,\'DejaVu Sans Mono\',monospace"';}
function plateInk(k){return atlasOn()?(k==="t"?"#2b2118":"#5a4630"):(k==="t"?"#f3d38a":"#d9dee6");}
function plateBox(cx,cy,R,x0,y0,w,h,lead,col,op){if(atlasOn())return (lead?'<line x1="'+cx.toFixed(1)+'" y1="'+cy.toFixed(1)+'" x2="'+Math.max(x0,Math.min(x0+w,cx)).toFixed(1)+'" y2="'+Math.max(y0,Math.min(y0+h,cy)).toFixed(1)+'" stroke="#2b2118" stroke-opacity=".6" stroke-width=".7"/>':'')+
    '<rect x="'+(x0+R*.05).toFixed(1)+'" y="'+(y0+R*.07).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(R*.1).toFixed(1)+'" fill="#000" fill-opacity=".28"/>'+
    '<rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(R*.1).toFixed(1)+'" fill="#f1e8d2" fill-opacity=".96" stroke="#2b2118" stroke-opacity=".85" stroke-width=".7"/>'+
    '<rect x="'+(x0+R*.025).toFixed(1)+'" y="'+(y0+R*.06).toFixed(1)+'" width="'+(R*.05).toFixed(1)+'" height="'+Math.max(0,h-R*.12).toFixed(1)+'" rx="'+(R*.02).toFixed(1)+'" fill="'+col+'"/>';
  return (lead?'<line x1="'+cx.toFixed(1)+'" y1="'+cy.toFixed(1)+'" x2="'+Math.max(x0,Math.min(x0+w,cx)).toFixed(1)+'" y2="'+Math.max(y0,Math.min(y0+h,cy)).toFixed(1)+'" stroke="'+col+'" stroke-opacity=".7" stroke-width=".7"/>':'')+
    '<rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(R*.12).toFixed(1)+'" fill="#111" fill-opacity=".85" stroke="'+col+'" stroke-opacity="'+op+'" stroke-width=".7"/>';}
// a clicked Army has no plate of its own on the map (Dec 31 2026, designer): its card shows the equipment, and its statuses stand under its counter
// the badge line in words: Holdings, Monuments (★ built / ☆ building), gold (as on the Settlement card)
function settBadgeTip(p,s){const H=settHoldings(p,s),mon=H.filter(q=>(R[q.name]||{}).monument),e=settEconC(p,s);
  return ["Hld = Holdings: "+H.length,mon.length?"Monuments: "+mon.map(q=>q.name+(q.bt>0?" ☆ building":" ★")).join(", "):"",e?"Gold: "+g$(e.gold):""].filter(Boolean).join("\n");}
// a bold name's width, by letter: m and W are more than twice an i
function plateTitleW(t,f){let w=0;for(const c of t)w+=/[mwMW★]/.test(c)?.95:/[iljtf' .,]/.test(c)?.36:/[A-Z]/.test(c)?.76:.58;return w*f;}
// Settlement plate: name (if set), then status icons — Tax / Reach / Wards / Garrison live in the inspector (click the Settlement)
function settPlate(k,cx,cy,R){const {p,s}=cellSett(k);if(!p||!s)return "";R=R*PLATE_K;const pad=R*.1,f0=R*.24,si=R*.34*ST_K;
  const title=s.name?(s.capital?"★ ":"")+s.name:"",
    sts=stDedup(settStatus(p,s).filter(o=>!o.wd)),bd=typeof settBadge==="function"&&!settUnbuilt(s)?settBadge(p,s):"",fb=f0*.78,bh=bd?fb+R*.06:0;   // badge: Holdings · Monument · net gold (15c_upgrades.js)
  const rel=relTags(mySeat(),p),rf=f0*.8,rx=title?plateTitleW(title,f0)+f0*.5:0,rw=rel.length?rx+relTagW(rel,rf):0;   // where you stand with its owner
  if(!title&&!sts.length&&!rel.length)return "";
  const th=(title||rel.length?f0+R*.06:0)+bh,w=Math.max(title.length*f0*.62,rw,bd.length*fb*.6,sts.length*si)+pad*2,h=pad*2+th+(sts.length?si:0),
    pos=PLATE_AT?PLATE_AT(cx,cy,w,h):{x:cx+R*.72,y:cy-R*1.1,lead:false},x0=pos.x,y0=pos.y,sy=y0+pad+th;
  return '<g pointer-events="none" '+plateFont()+'>'+plateBox(cx,cy,R,x0,y0,w,h,pos.lead,p.color,".8")+
    (title?'<text x="'+(x0+pad).toFixed(1)+'" y="'+(y0+pad+f0*.85).toFixed(1)+'" font-size="'+f0.toFixed(2)+'" font-weight="700" fill="'+plateInk("t")+'">'+esc(title)+'</text>':'')+
    (bd?'<text x="'+(x0+pad).toFixed(1)+'" y="'+(y0+pad+(title||rel.length?f0+R*.06:0)+fb*.85).toFixed(1)+'" font-size="'+fb.toFixed(2)+'" fill="'+plateInk("b")+'" pointer-events="all" style="cursor:help" data-tipl="'+esc(settBadgeTip(p,s))+'">'+esc(bd)+'</text>':'')+(rel.length?relTagSVG(rel,x0+pad+rx,y0+pad-rf*.08,rf):"")+
    plateStatus(sts,x0,sy,pad,si)+'</g>';}
// Armies inside a Settlement: up to 3 mini retinue banners in their owners' colours (+N), Garrison as a shield with its size
// the (single) Army inside a Settlement stands behind it, peeking out at the right, in its owner's colour
function settBehind(cell,k,cx,cy,R){if(cell.type==="Army")return "";const cs=cellSett(k);if(!cs.s)return "";const ins=armiesInside(cs.p,cs.s);if(!ins.length)return "";
  const {p,a}=ins[0],key="army:"+(a.retinue||BANDIT_DEFAULT_RETINUE);if(!SPR.S[key])return "";if(armyRows(key,a.count||1))return armyForm(key,a.count||1,cx+R*.72,cy+R*.32,R*1.2/48,p.color);const s2=spr64(key),w=R*1.2,h=s2?w*(s2.length-1)/s2[0].length:w*15/16;
  return '<use href="#'+mapSprId(key)+'" x="'+(cx+R*.12).toFixed(1)+'" y="'+(cy+R*.5-h-R*.18).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" color="'+p.color+'" pointer-events="none"/>';}
// the first Army inside stands behind the Settlement (settBehind); any extra (flagged) shows in the tab
function settInsideMarks(cx,cy,R,pix,g,ins){if(pix&&SPR)ins=ins.slice(1);let s="";const w=R*.6,st=w*.72,sh=ins.slice(0,3),bw=sh.length*st+w*.28+(ins.length>3?R*.42:0),y0=cy+R*.6,x0=cx-bw/2+R*.06;
  if(pix&&SPR){
    if(sh.length)s+='<rect x="'+(x0-R*.06).toFixed(1)+'" y="'+(y0+w*.04).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(w*.98).toFixed(1)+'" rx="'+(R*.14).toFixed(1)+'" fill="#111" fill-opacity=".72" stroke="#f3d38a" stroke-opacity=".55" stroke-width=".5" pointer-events="none"/>';
    sh.forEach(({p,a},i)=>{const k="army:"+(a.retinue||BANDIT_DEFAULT_RETINUE);if(!SPR.S[k])return;
      s+='<use href="#'+mapSprId(k)+'" x="'+(x0+i*st).toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+w.toFixed(1)+'" color="'+p.color+'" pointer-events="none"/>';});
    if(ins.length>3)s+='<text x="'+(x0+3*st+w*.2).toFixed(1)+'" y="'+(y0+w*.75).toFixed(1)+'" font-size="7" font-weight="700" fill="#fff" pointer-events="none">+'+(ins.length-3)+'</text>';
    if(g&&SPR.S["eq:Kite Shield"]){const gw=R*.42,gx=cx+R*.42,gy=cy+R*.42;s+='<use href="#'+mapSprId("eq:Kite Shield")+'" x="'+gx.toFixed(1)+'" y="'+gy.toFixed(1)+'" width="'+gw.toFixed(1)+'" height="'+gw.toFixed(1)+'" pointer-events="none"/>'+
      '<text x="'+(gx+gw).toFixed(1)+'" y="'+(gy+gw*.85).toFixed(1)+'" font-size="7" font-weight="700" fill="#fff" stroke="#111" stroke-width=".35" pointer-events="none">'+g.count+'</text>';}
    return s;}
  const t=(g?"G"+g.count:"")+(ins.length?(g?" ":"")+"A"+ins.length:"");
  return t?'<text x="'+(cx-R*.95).toFixed(1)+'" y="'+(cy+R*.85).toFixed(1)+'" font-size="7.5" font-weight="700" fill="#fff" stroke="#111" stroke-width=".35" pointer-events="none">'+t+'</text>':"";}
let PLATE_AT=null;
// ---- map bar: Select, and a Place palette for setup pieces ----
const PLACE_TOOLS=["Army","Hamlet","Village","Town","City","Metropolis","Outlaw Country","Bandit Camp","Erase"].filter(t=>t!=="Hamlet"||hamletOn());
let PLACE_OPEN=false;
function mapBarHTML(){const P=mapAsP(),ic=t=>t==="Army"?sprSVG("army:Levy",18,false,P.color):SETT_TIERS_MAP.includes(t)?sprSVG("map:"+t,18,false,P.color):t==="Bandit Camp"?sprSVG("map:camp",18,false):
    t==="Outlaw Country"?'<span class="olh"></span>':'✕';
  const pl=PLACE_OPEN||mtool!=="Select";
  // once Turn 1 has begun the editor is the Duke's (an action that places a piece, e.g. Settle, still opens its palette)
  const ed=ADMIN||!D.started||setupOn()||!lockOn();
  // Dec 5 2026: a Settlement not yet on the map (e.g. a Settled Village) gets its own place button here for its owner
  const pin=mapUnplaced(P).map(s=>'<button data-mpin="'+esc(String(s.id))+'" data-nav="1" class="maplink warn'+(PLACE_PIN&&PLACE_PIN.kind==="sett"&&String(PLACE_PIN.pid)===String(P.id)&&String(PLACE_PIN.id)===String(s.id)?" on":"")+'" title="pick a hex on the Realm map for it">📍 place '+esc(s.name||s.tier)+'</button>').join("");
  if(!ed&&!pl)return '<div class="mapbar"><span class="mseg"><button data-mt="Select" data-nav="1" class="on" title="click a piece to inspect it; click your Army, then a lit hex, to move">Select</button></span>'+pin+'</div>';
  return '<div class="mapbar"><span class="mseg"><button data-mt="Select" data-nav="1" class="'+(pl?"":"on")+'" title="click a piece to inspect it; click your Army, then a lit hex, to move">Select</button>'+
    '<button data-mplace="1" data-nav="1" class="'+(pl?"on":"")+'" title="place / erase map pieces">Place '+(pl?'▾':'▸')+'</button></span>'+
    (pl?'<span class="mpal">'+PLACE_TOOLS.filter(t=>(ed||t===mtool)&&!(banditsOff()&&(t==="Outlaw Country"||t==="Bandit Camp"))).map(t=>'<button data-mt="'+esc(t)+'" data-nav="1" title="'+esc(t)+'" class="'+(mtool===t?"on":"")+'">'+ic(t)+'<span>'+esc(t==="Outlaw Country"?"Outlaw":t==="Bandit Camp"?"Camp":t==="Metropolis"?"Metro":t)+'</span></button>').join("")+
      '<span class="note">as '+pTok(P,12)+' '+esc(P.name)+'</span></span>':'')+pin+'</div>';}
// the map player's Settlements with no hex yet (after setup; setup places its own pieces)
function mapUnplaced(P){if(!P||!D.started||setupOn()||!mapState().grid||!inspCan(P.id))return [];return (P.board.settlements||[]).filter(s=>!settHex(P,s));}
const SETT_TIERS_MAP=["Hamlet","Village","Town","City","Metropolis"];
// ================= Inspect tool =================
let INSP=null;
// Territory: hex -> Set of player ids whose Reach covers it
function terrOwners(){const M=mapState(),g=M.grid;return g?reachOwners(M,g.width,g.height):{};}
// how player p relates to the Territory owners of hex k: Border Tension (not Alliance / household), Invasion (at War)
function terrFlags(p,k,own){own=own||terrOwners();const pid=String(p.id),out=[];
  (own[k]&&own[k].size===1?[...own[k]]:[]).forEach(o=>{if(o===pid)return;const x=effPair(pid,o);if(x.household)return;const q=pById(o);
    if(!sameAlliance(pid,o))out.push({st:"tension",txt:"Border Tension → "+(q?q.name:"?")+" (Doubt +1)",why:"it stands in "+(q?q.name:"?")+"'s Uncontested Territory",to:o});
    if(x.war)out.push({st:"invasion",txt:"Invasion → "+(q?q.name:"?")+" (Doubt +1)",why:"it stands in "+(q?q.name:"?")+"'s Uncontested Territory while At War",to:o});});return out;}
// Territory terms (GLOSSARY, Dec 23 2026): in your Reach = within Range (its Reach) of any of your Settlements; Contested = in 2+ players' Reach; Uncontested = in one's
// Bandit Camps (any size) on hexes p Controls (PO_MODIFIERS "Local Unrest": per active Bandit Camp in your Reach)
function unrestCamps(p,own){if(!p)return [];own=own||terrOwners();const M=mapState(),pid=String(p.id);return Object.keys(M.camps).filter(k=>+M.camps[k].n>0&&own[k]&&own[k].has(pid));}
// other players' Armies standing in p's Uncontested Territory (PO_MODIFIERS "Border Tension" / "Invasion")
function intrudersOf(p,own){if(!p)return [];own=own||terrOwners();const M=mapState(),pid=String(p.id),out=[];
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type!=="Army"||c.player==null)return;const o=String(c.player);
    if(o===pid||!(own[k]&&own[k].size===1&&own[k].has(pid)))return;const x=effPair(pid,o);if(x.household)return;
    out.push({k,pid:o,ally:sameAlliance(pid,o),war:!!x.war});});return out;}
function settReach(q,s){if(settUnbuilt(s))return 0;return (+((DATA.settlements||{})[s.tier]||{}).reach||0)+capReach(s)+reachPlus(s,reachBonus(q));}
// one Settlement's own numbers, from the Holdings in it (settFx) + its Winter tax
function settEcon(p,s){return withBoard(p.board,()=>{const have=new Set(Object.keys(PC)),E=computeEarned(have),sea=curSeason();
  const occ=S.placed.filter(q=>String(q.sid)===String(s.id)),F=settFx(occ,have,E.craft,E.tc),a=F.acc;
  const seas=F.net.filter(o=>o.grp==="Seasonal"&&o.label==="Gold in "+sea).reduce((t,o)=>t+o.val,0);
  const hUp=occ.reduce((t,q)=>t+pursuitUpkeep(q),0),tax=settTax(S,s),pl=playerOfBoard(S),dest=((D.bandit||{}).dest||{})[(pl?pl.id:"")+":"+s.id]||null;
  const mons=occ.filter(q=>(R[q.name]||{}).type==="Monument").map(q=>({name:q.name,on:pActive(q)}));
  const gold=(a.gold||0)+seas,winter=sea==="Winter",SE=seasonEcon();
  return {gold:a.gold||0,seas,sea,hUp,upRed:a.upkeep||0,craft:a.craft||0,infl:a.influence||0,faith:a.faith||0,doubt:a.doubt||0,tax,dest,mons,occ:occ.length,
    net:(SE?(sea===SE.holding_season?(a.gold||0):0)+seas-(sea===SE.bill_season?occ.reduce((t,q)=>t+winterHoldUp(q),0)+settUp(s):0):gold-hUp)+(winter&&!dest?tax:0),pillageBase:gold};});}
// ---- Pillage (Prowess action): a.pillage={tp,sid}; Extort the Settlement's Holding Income each Empire Phase (no Winter tax) ----
// war, or a "May Pillage while not At War" Heritage against a non-allied player
function pillageOK(p,q){const x=effPair(p.id,q.id);if(x.war)return true;return srcHas(p.board,"pillage_peace")&&!x.household&&!sameAlliance(String(p.id),String(q.id));}
function pillageCheck(p,a){const pl=a.pillage;if(!pl)return null;const q=pById(pl.tp),s=q&&settById(q,pl.sid);
  if(!q||!s)return "Settlement gone";if(!pillageOK(p,q))return "war ended";if(siegeOn(q.id,s.id))return "Settlement besieged";
  if(armySieging(p,a))return "Army laid Siege";const ak=armyHex(p,a),sk=settHex(q,s);
  if(!ak||!sk||hexDist(hk(ak),hk(sk))>settReach(q,s)||!reachHeld(q,ak))return "Army left Reach";return "";}
function pillageTargets(p,a){const ak=armyHex(p,a);if(!ak)return [];const out=[];
  D.players.forEach(q=>{if(sameP(q,p)||!pillageOK(p,q))return;(q.board.settlements||[]).forEach(s=>{const sk=settHex(q,s);
    if(sk&&!siegeOn(q.id,s.id)&&hexDist(hk(ak),hk(sk))<=settReach(q,s)&&reachHeld(q,ak))out.push({q,s});});});return out;}
// The Pillage action's choices (RULES: "Move one of your Armies up to its Speed in Territories, ending within Reach of an at-war
// player's Settlement…"): each Army of o and each Settlement of q it can Pillage — from where it stands, or after a Move (h = the
// cheapest destination within Reach). v = "aid|sid" or "aid|sid|h"; richest Holding Income first, then no Move, then the shortest
function pillageOpts(o,q,armies){if(!o||!q||!pillageOK(o,q))return [];const out=[];
  (armies||o.board.armies||[]).forEach(a=>{if(!((+a.count||0)>0)||a.pillage||armyHeld(o,a))return;const k=armyHex(o,a);if(!k)return;
    const here=new Set(pillageTargets(o,a).filter(t=>sameP(t.q,q)).map(t=>String(t.s.id)));let R=null;
    (q.board.settlements||[]).forEach(s=>{const sk=settHex(q,s);if(!sk||siegeOn(q.id,s.id))return;const amt=Math.max(0,Math.floor(settEcon(q,s).pillageBase||0)),nm=s.name||s.tier;
      if(here.has(String(s.id))){if(armySieging(o,a))return;/* laying Siege: a Pillage from where it stands ends at once */out.push({v:a.id+"|"+s.id,label:(a.label||("Army "+a.id))+" → "+nm,amt,cost:0});return;}
      if(!R){try{R=armyBlocked(o,a)?{dest:{}}:moveRange(o,a,k);}catch(e){R={dest:{}};}}/* Blocked: the Pillage fails, so no Move is offered */const reach=settReach(q,s),c=hk(sk);let best=null;
      Object.keys((R&&R.dest)||{}).forEach(h=>{const d=R.dest[h];if(d.engage||d.enter||hexDist(hk(h),c)>reach||!reachHeld(q,h))return;if(!best||d.cost<best.cost)best={h,cost:d.cost};});
      if(best)out.push({v:a.id+"|"+s.id+"|"+best.h,label:(a.label||("Army "+a.id))+" → "+nm+" (move to "+best.h+")",amt,cost:best.cost+1});});});
  return out.sort((x,y)=>y.amt-x.amt||x.cost-y.cost);}
// Seasonal economy: a Bandit Army's Pillage takes the Settlement's Holding Income in pillage_season only; a player's in every
// pillage_seasons_player Season (Dec 5 2026, designer: was Summer only). The Pillage holds in the other Seasons
// when an Intercepted Trade Income is taken, and when a player's Pillage pays, in words (Dec 28 2026: they named the Host's turn and every Empire Phase)
function tradeWhen(n){const E=seasonEcon();return E?"next "+E.trade_season+(n?",":""):n?"the next turn "+n+" is Host,":"the next turn they're Host";}
function pillageWhen(){const E=seasonEcon(),S=E&&E.pillage_seasons_player;return !E||(S&&S.length>3)?"each Empire Phase":"each "+(S||[E.pillage_season]).join(" and ");}
function pillageMult(player){const E=seasonEcon();if(!E)return 1;const S=player&&E.pillage_seasons_player?E.pillage_seasons_player:[E.pillage_season];return S.includes(curSeason())?1:0;}
function runPillage(){const out=[],seen=new Set(),pmP=pillageMult(true),live=[];D.players.forEach(p=>(p.board.armies||[]).forEach(a=>{if(!a.pillage)return;
  const q=pById(a.pillage.tp),s=q&&settById(q,a.pillage.sid),nm=s?(s.name||s.tier):"?",why=pillageCheck(p,a);
  if(why){out.push(p.name+": Pillage of "+nm+" ends — "+why);delete a.pillage;return;}live.push({p,a,q,s,nm});}));
  // once per Season per Settlement (Dec 19 2026, designer): the highest Prowess value Pillages it; tied, whoever began Pillaging first
  live.sort((x,y)=>((+((y.p.board.domains||{}).Prowess)||0)-(+((x.p.board.domains||{}).Prowess)||0))||((+x.a.pillage.t||0)-(+y.a.pillage.t||0)));
  live.forEach(({p,a,q,s,nm})=>{
  const key=q.id+":"+s.id;if(seen.has(key))return;seen.add(key);
  if(!pmP)return;const amt=Math.max(0,Math.floor(settEcon(q,s).pillageBase)),t=extortGold({b:q.board},{b:p.board},amt,"Pillage of "+nm);
  out.push(p.name+" pillages "+nm+" ("+q.name+"): extort "+t.toLocaleString()+(t<amt?" (of "+amt.toLocaleString()+")":""));
  // Dec 19 2026 (designer): "While it Pillages, the Army gains Strained" (Pillage action text)
  if(!immuneStrainIn(p,a)){whyAdd(a,"strained","Pillaging "+nm+" ("+q.name+")");a.strained=true;}});
  // Bandit Armies Pillaging (BANDIT_BEHAVIOR): the same Holding Income of the Settlement, into the camp's Treasury
  const M=mapState(),pm=pillageMult(false);Object.keys(M.camps).forEach(k=>{const cp=M.camps[k];if(!cp.pillage)return;const q=pById(cp.pillage.tp),s=q&&settById(q,cp.pillage.sid),sk=s&&settHex(q,s);
    if(!sk||hexDist(hk(k),hk(sk))>1){delete cp.pillage;return;}const key=q.id+":"+s.id;if(seen.has(key))return;seen.add(key);
    if(!pm)return;const nm=s.name||s.tier,amt=Math.max(0,Math.floor(settEcon(q,s).pillageBase*pm)),t=extortGold({b:q.board},{camp:cp},amt,"Bandit Pillage of "+nm);
    out.push("Bandits pillage "+nm+" ("+q.name+"): extort "+t.toLocaleString()+(t<amt?" (of "+amt.toLocaleString()+")":""));});
  return out;}
// ---- Army states (Inspect rows + plate icons) ----
function armyStatus(p,a,k){const L=[];if(!p||!a)return L;const cell=k?mapState().cells[k]:null,B=battle();
  {const im=immuneStrainIn(p,a);if(effStrained(p,a)){const sg=siegeStrains(p,a)?besiegedWhy(p,a):"";L.push({st:"strained",txt:"Strained"+(!a.strained&&siegeStrains(p,a)?" (Besieged)":""),why:[a.strained&&!(a.sgStr&&sg)?whyOf(a,"strained"):"",sg].filter(Boolean).join("\n")||WHY_NONE});}else if(im)L.push({st:"endurance",txt:"Immune Strained ("+im+")"});}
  if(armyHeld(p,a))L.push({st:"blocked",txt:"Can't Move (Besieged)",why:besiegedWhy(p,a)});
  if(armyBlocked(p,a))L.push({st:"blocked",txt:blockTxt(a),why:[a.blocked?whyOf(a,"blocked"):"",cellBlocked(p,cell)?whyOf(cell,"blocked")||"Sabotage":""].filter(Boolean).join("\n")||WHY_NONE});
  else if(immuneBlocked(p)&&(a.blocked||(cell&&cell.blocked)))L.push({st:"endurance",txt:"Immune Blocked"});
  if(+a.fatigue>0)L.push({st:"fatigue",txt:"Fatigue ×"+a.fatigue+" (Morale +"+((BT.fatigueMorale??2)*a.fatigue)+")",why:whyOf(a,"fatigue")||WHY_NONE,n:+a.fatigue});
  if(isRouted(a))L.push({st:"routed",txt:"Routed",why:"Morale "+effMorale(a)+"+ (Routs at "+(BT.routThr||11)+"+)"});
  if(a.muster&&a.muster.n>0)L.push({st:"muster",txt:"Mustering · Muster Timer "+(a.muster.t||0)+" · "+a.muster.n+" to go",why:[whyOf(a,"muster"),musterFrom(p,a)].filter(Boolean).join("\n"),n:+a.muster.t||null});
  const sg=armySieging(p,a);if(sg)L.push({st:"sieging",txt:(sg.kind==="capture"?"Capturing":siegeLeads(sg,{pid:p.id,aid:a.id})?"Laying Siege":"Joined the Siege")+" · "+(sg.label||"")+" · "+(sg.n??"?")+" left",why:[whyOf(sg,"j"+p.id+"|"+a.id),timerWhy(sg)].filter(Boolean).join("\n"),n:sg.n});
  if(armyBesieged(p,a))L.push({st:"besieged",txt:"Besieged"+(armyBesiegeExempt(p,a)?"":" · Blocked except Sally Forth"),why:besiegedWhy(p,a)});
  if(B.id&&["A","B"].some(X=>B[X].kind!=="bandit"&&String(B[X].pid)===String(p.id)&&String(B[X].aid)===String(a.id)))L.push({st:"battle",txt:"In Battle",why:((B.qid&&bq().find(x=>x.id===B.qid))||{}).src||""});
  if(a.pillage){const q=pById(a.pillage.tp),s2=q&&settById(q,a.pillage.sid);L.push({st:"pillage",txt:"Pillaging "+(s2?(s2.name||s2.tier):"?")+(q?" ("+q.name+")":""),why:a.pillage.t?"Pillage action · T"+a.pillage.t:""});}
  if(k)terrFlags(p,k).forEach(f=>L.push(f));
  return L;}
// ---- map markers: crossed swords on the Battle, a trebuchet + timer on each besieged / captured Settlement ----
function mapMarkers(R,dx,dy,pix){if(!pix||!SPR)return "";let s="";const C=k=>{const [c,r]=hk(k);return [R+c*dx,dy/2+r*dy+(c%2?dy/2:0)];},M=mapState();
  realmTimers().filter(t=>(t.kind==="siege"||t.kind==="capture")&&t.tp!=null&&t.sid!=null).forEach(t=>{const q=pById(t.tp),st=q&&settById(q,t.sid),k=st&&settHex(q,st);if(!k)return;
    const [x,y]=C(k),w=R*.95,x0=x-R*1.05,y0=y-R*.95;
    s+='<use href="#'+mapSprId("mk:siege")+'" x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+w.toFixed(1)+'" pointer-events="none"/>'+
      '<text x="'+(x0+w*.1).toFixed(1)+'" y="'+(y0+w*.32).toFixed(1)+'" font-size="'+(R*.42).toFixed(1)+'" font-weight="700" fill="#f3d38a" stroke="#111" stroke-width=".4" pointer-events="none">'+(t.n??"")+'</text>';});
  return s;}
// ---- the panel ----
function inspHTML(){if(mtool!=="Select"||!INSP)return "";const M=mapState(),k=INSP,c=M.cells[k],cp=M.camps[k];
  let h="";if(c&&c.type==="Army")h=inspArmy(k);else if(c)h=inspSett(k);else if(cp)h=inspCamp(k);else if(M.wards[k]&&(h=inspWard(k))){}else{h=inspTerrain(k);if(!h){INSP=null;return "";}}
  return '<div class="insp" id="inspPanel">'+mlogAtHTML(k)+h+'</div>';}
// a Ward hex (designer, Dec 14 2026): its Holdings, root to top, then the top Holding's card; a chip opens that Holding's card
function inspWard(k){const W=mapState().wards[k],p=pById(W.player),st=p&&settById(p,W.sid);if(!st)return "";
  const F=wardFill(p,st),i=F.findIndex(f=>f.root===String(W.root));if(i<0)return "";
  const ch=F[i].chain,top=ch[0],r=R[top.name]||{},sp=(SPR.key||{})[top.name];
  let h=inspHead(sp?portSVG(sp,p.color):"",top.name,pTok(p,12)+esc(p.name)+relCard(p)+' · '+esc(st.name||st.tier)+' · Ward '+(i+1)+'/'+F.length+(holdTag(top.name)?' · '+holdTag(top.name):''),p);
  if(ch.length>1)h+='<div class="sec">Ward</div><div class="hchain">'+ch.slice().reverse().map(q=>holdChipHTML(q,p.id)).join('<span class="hsep">›</span>')+'</div>';
  return h+holdCardHTML(p,top,null,true);}
// an empty Territory (designer, Dec 14 2026): its terrain's effects from the data — map Effect, the root Holdings it supplies
// (TERRAIN "Raw Materials"; in node mode the hex's own node), the Battle tile (TACTICAL_TERRAIN) and the movement modifiers that
// name it — plus who Controls it
function inspTerrain(k){const g=mapState().grid;if(!g)return "";const h=decodeGrid(g).hex[k];if(!h)return "";
  const nm=RULE_NAME[h.t]||h.t,T=(TREF.terrain||{})[h.hill?"Hill":nm]||{},TG=(TREF.terrain||{})[nm]||{},title=h.hill?"Hill":nm;
  const tile=h.hill?"Hill":h.t==="plains"?"Grassland":Object.keys(TREF.tactical||{}).find(n=>((TREF.tactical[n]||{}).identify||"")===nm)||null,TT=tile?(TREF.tactical||{})[tile]:null;
  const chip=x=>'<span class="hchip" role="button" tabindex="0" data-nav="1" data-holdn="'+esc(x)+'" style="--gc:'+holdCol(x)+'"><i></i>'+esc(x)+'</span>';
  const roots=nodesMode()?(h.res&&RES_NODE[h.res]?[RES_NODE[h.res]]:[]):(TG["Raw Materials"]||[]);
  const own=[...((terrOwners()[k])||new Set())].map(id=>pById(id)).filter(Boolean);
  const spd=/Speed\s*-/.test(String(TG.Effect||"")),mv=Object.keys(TREF.movement||{}).map(n=>[n,[].concat((TREF.movement[n]||{}).Effect||[])]).filter(([n,E])=>E.some(e=>
    (h.t==="water"&&/Water/i.test(e))||(h.t==="mountain"&&/Mountain/i.test(e))||(spd&&/Speed -X from Terrain/i.test(e))));
  let s=inspHead("",title,(h.hill?nm+" · ":"")+(own.length?(own.length>1?"Contested · ":"In the Reach of ")+own.map(q=>pTok(q,12)+esc(q.name)+relCard(q)).join(", "):"In no one's Reach"),null);
  const eff=[h.hill?TG.Effect:T.Effect].filter(Boolean);   // a Hill's own line is its Battle effect (below); it counts as Grassland
  if(eff.length)s+='<div class="sec">Terrain</div>'+eff.map(e=>'<div>'+kwify(e)+'</div>').join("");
  if(roots.length)s+='<div class="sec">Root Holdings</div><div class="hchain" style="flex-wrap:wrap">'+roots.map(chip).join("")+'</div>';
  const same=(x,y)=>String(x||"").toLowerCase().replace(/[^a-z]/g,"")===String(y||"").toLowerCase().replace(/[^a-z]/g,"");
  if(TT&&TT.effect&&!eff.some(e=>same(e,TT.effect)))s+='<div class="sec">Battle · '+esc(tile)+'</div><div>'+kwify(TT.effect)+'</div>';
  if(mv.length)s+='<div class="sec">Movement</div>'+mv.map(([n,E])=>'<div><b>'+esc(n)+'</b> '+E.map(kwify).join(" · ")+'</div>').join("");
  return s;}
function inspHead(art,title,sub,p){const i=p?D.players.indexOf(p):-1;
  return '<div class="ih">'+art+'<div><b>'+esc(title)+'</b>'+(sub?'<div class="note">'+sub+'</div>':'')+'</div><span class="ix">'+
    (i>=0?'<button data-insp-board="'+i+'" data-nav="1" title="open this player\u2019s Empire view">empire ▸</button>':'')+'<button data-insp-x="1" data-nav="1" title="close">✕</button></span></div>';}
function inspCell(k,v,cls){return '<div'+(cls?' class="'+cls+'"':'')+'><span class="k">'+k+'</span>'+v+'</div>';}
// Dec 13 2026 (designer): the Army card's stats show the card icons; the stat's name is the hover text
const INSP_IC={STRIKE:["strike","Strike"],INIT:["initiative","Initiative"],SAVE:["save","Save"],MORALE:["morale","Morale"],AP:["ap","AP"],SPEED:["speed","Speed"],SIZE:["size","Size"]};
// Dec 14 2026 (designer): each stat shows its glossary definition on hover; a click pins it (.tipk). Size has no glossary
// entry of its own, so it shows Retinue's (Size = the Army's Retinue count)
const INSP_GL={STRIKE:"to-Strike number",INIT:"Initiative",SAVE:"Save",MORALE:"Morale",AP:"AP",SPEED:"Speed X",SIZE:"Retinue",END:"Endurance"};
function inspStatTip(k,name){const g=INSP_GL[k],d=g?glossLookup(g).def:"";if(k==="SIZE"&&d)name+=" (Retinues)";return d?' class="tipk" data-tipl="'+esc(name+"\n"+d)+'"':' title="'+esc(name)+'"';}
function inspStat(k,v,cls){const x=INSP_IC[k],ic=x&&(DATA.icons||{})[x[0]],tip=(nm)=>inspStatTip(k,nm).replace('class="tipk"','class="tipk'+(cls?' '+cls:'')+'"');
  if(k==="END"){const a=inspStatTip(k,"Endurance");return '<div'+(a.includes("tipk")?tip("Endurance"):(cls?' class="'+cls+'"':'')+a)+'><span class="k ki">'+stIcon("endurance",20)+'</span>'+v+'</div>';}
  if(!ic)return inspCell(k,v,cls);const a=inspStatTip(k,x[1]);
  return '<div'+(a.includes("tipk")?tip(x[1]):(cls?' class="'+cls+'"':'')+a)+'><span class="k ki">'+ic+'</span>'+v+'</div>';}
function g$(n){n=Math.round(+n||0);return n===0?"0":(n>0?"+":"")+n.toLocaleString();}
function inspCan(pid){return !lockOn()||ADMIN||canHost()||(!!myClaimP()&&String(myClaimP().id)===String(pid));}
function inspArmy(k){const {p,a}=cellArmy(k),cell=mapState().cells[k];if(!p)return inspHead("","Army","unowned",null);
  if(!a)return inspHead(portSVG("army:"+BANDIT_DEFAULT_RETINUE,p.color),"Army","Army — unlinked (link it under Map ↔ board)",p);
  const rt=EQ.retinues[a.retinue]||{},u=armyUFor(p),v=armyVals(a,u),m=boardMetrics(p.board),sp=speedOf(p,a,k),nxs=nextSeason(),spN=speedOf(p,a,k,nxs).speed;
  let h=inspHead(portSVG("army:"+(a.retinue||BANDIT_DEFAULT_RETINUE),p.color,a.count||1),a.label||("Army "+a.id),pTok(p,12)+esc(p.name)+relCard(p)+' · '+esc(a.retinue||"")+' ×'+(a.count||0)+'/'+(EQ.army_max||25),p);
  const sel=(()=>{const z=selArmy();return !!z&&z.a===a;})(),mvUp=sel?movePanelHTML():"";h+=mvUp;   // what it can do now, first
  h+='<div class="ir">'+armyGear(a).map(n=>'<span class="tipk" data-tipl="'+esc(eqTip(n))+'">'+eqSVG(n,22)+'</span>').join("")+'</div>';
  h+='<div class="ig">'+inspStat("STRIKE",v.toStrike+"+")+inspStat("INIT",(v.init>=0?"+":"")+v.init)+inspStat("SAVE",v.save+"+")+inspStat("MORALE",v.morale+"+",v.routed?"neg":"")+
    inspStat("AP",v.ap)+inspStat("SPEED",sp.speed+(spN!==sp.speed?'<span class="sea-spd '+(spN<sp.speed?'neg':'pos')+'" title="Speed next turn ('+esc(nxs)+')">→'+spN+'</span>':''))+inspStat("END",(a.endurance??0)+"/"+(rt.endurance??"—"))+inspStat("SIZE",a.count||0)+'</div>';
  const en=Math.max(0,a.endurance||0);h+='<div class="ir"><span class="k">Endurance</span>'+(en?(en<=8?stIcon("endurance",13).repeat(en):stIcon("endurance",13)+" ×"+en):'<span class="neg">0</span>')+'</div>';
  const S_=armyStatus(p,a,k);h+='<div class="sec">Status</div>'+stRowsHTML(S_);
  const mods=u.mods||[];h+='<div class="sec">Effects</div>'+(mods.length?'<div class="ir">'+mods.map(md=>'<span class="kw mod" data-tok="'+esc(md.tok)+'" title="'+esc(gloss(md.tok)+" — "+(md.node||""))+'">'+esc(tokText(md.tok))+'</span>').join("")+'</div>':'<div class="note">—</div>');
  h+='<div class="sec">Gold</div><div class="ir"><span class="k">'+SUPPLY()+'</span><b class="neg">'+g$(-armyUpkeep(a))+'</b><span class="k">· all Armies net</span><b class="neg">'+g$(-m.netArmy)+'</b></div>'+
    '<div class="ir"><span class="k">Spoils of War (if defeated)</span><b>'+spoilsVs(true,rt,p.board,a).toLocaleString()+'</b></div>';
  {const x=armyInside(p,a);if(x)h=h.replace(mvUp+'<div class="ir">',()=>mvUp+'<div class="ir"><span class="badge tier">inside '+esc(x.s.name||x.s.tier)+(sameP(x.q,p)?'':' ('+esc(x.q.name)+')')+'</span>');}
  {if(!sel&&canMoveArmy(p))h+='<div class="ir"><button data-insp-sel="'+p.id+':'+a.id+'" data-nav="1">'+(armyInside(p,a)?'Move out ▸':'Move ▸')+'</button>'+(mvMode(p,a)==="free"?armyMusterBtn(p,a):"")+'</div>';}
  const free=mvMode(p,a)==="free";   // else Battle, Lay Siege, Pillage and Muster are the Force's Prowess actions
  if(canMoveArmy(p)&&free){const T=engageTargets(p,a);if(T.length)h+='<div class="sec">Engage</div>'+T.map((t,i)=>'<div class="ist">'+stIcon(t.kind==="siege"?"sieging":"battle",16)+'<span>'+esc(t.label)+'</span>'+
    '<button data-insp-eng="'+p.id+':'+a.id+':'+i+'" data-nav="1" style="margin-left:auto">'+(t.kind==="siege"?(t.join?"Join the Siege ▸":"Lay Siege ▸"):"Battle ▸")+'</button></div>').join("");}
  if(!a.pillage){const T=free?pillageTargets(p,a):[];if(T.length&&inspCan(p.id))h+='<div class="ir"><span class="k">Pillage</span><select data-insp-pil="'+p.id+':'+a.id+'" data-nav="1"><option value="">—</option>'+
    T.map(o=>'<option value="'+o.q.id+':'+o.s.id+'">'+esc((o.s.name||o.s.tier)+" ("+o.q.name+")")+'</option>').join("")+'</select></div>';}
  else if(inspCan(p.id))h+='<div class="ir"><button data-insp-unpil="'+p.id+':'+a.id+'" data-nav="1">cancel Pillage</button></div>';
  h+=onceRulesHTML(p,["army"],"Army permissions");   // standing "may" rows about Armies (70_rules.js onceWhere)
  return h;}
// each of these Holdings has its own mark on its Ward (wardPiece): the Settlement's plate doesn't repeat it
function wardShows(p,s,L){if(!wardMap())return false;const W=Object.values(mapState().wards||{}).filter(w=>String(w.player)===String(p.id)&&String(w.sid)===String(s.id)).map(w=>String(w.root)),F=wardFill(p,s).filter(f=>W.includes(f.root));return L.every(q=>F.some(f=>f.chain.some(x=>x.id===q.id)));}
function settStatus(p,s){const st=[],B=D.bandit||{};
  if(s.bt>0)st.push({st:"muster",txt:s.up?"Upgrading → "+s.up.to+" · Build Timer "+s.bt:"Building · Build Timer "+s.bt,why:whyOf(s,"bt"),n:+s.bt});
  realmTimers().filter(t=>String(t.tp)===String(p.id)&&String(t.sid)===String(s.id)).forEach(t=>st.push({st:t.kind==="siege"||t.kind==="capture"?"besieged":"blocked",txt:(t.type||t.kind)+" · "+(t.label||"")+" · "+(t.n??"?")+" left",why:[whyOf(t,"on")].concat(t.kind==="siege"&&(t.join||[]).length?["also in the Siege: "+t.join.map(bqSideName).join(", ")]:[]).filter(Boolean).join("\n")}));
  const d=(B.dest||{})[p.id+":"+s.id];if(d){const w=destPick(d)||d,n=destClaims(d);st.push({st:"destabilize",txt:"Destabilize: next Winter this Settlement's tax goes to "+(w.by!=null?pname(w.by):"Bandit Camp @ "+w.camp),why:(n.length?n:[d]).map(c=>whyOf(c,"on")||"Destabilize by "+destWho(c)).join("\n")});}
  if(s.capital&&(B.ic||{})[p.id]){const ic=B.ic[p.id];const who=ic.by!=null?pname(ic.by):"Bandit Camp @ "+ic.camp;st.push({st:"intercept",txt:"Intercept Caravan: "+tradeWhen(p.name)+" their Trade Income goes to "+who+((DATA.rulesConst||{}).INTERCEPT_EXTORT_PER_CRAFT?" (none: Extort "+DATA.rulesConst.INTERCEPT_EXTORT_PER_CRAFT+" × Craft)":"")+((seasonEcon()?curSeason()===seasonEcon().trade_season:sameP(hostP(),p))?" (this turn)":""),why:whyOf(ic,"on")||"Intercept Caravan by "+destWho(ic)});}
  D.players.forEach(q=>(q.board.armies||[]).forEach(a=>{if(a.pillage&&String(a.pillage.tp)===String(p.id)&&String(a.pillage.sid)===String(s.id))st.push({st:"pillage",txt:"Pillaged by "+q.name+" ("+(a.label||"Army "+a.id)+")",why:a.pillage.t?"Pillage action · T"+a.pillage.t:""});}));
  Object.values(mapState().camps||{}).forEach(c=>{if(c.pillage&&String(c.pillage.tp)===String(p.id)&&String(c.pillage.sid)===String(s.id))st.push({st:"pillage",txt:"Pillaged by Bandits",why:whyOf(c,"pillage")});});
  const dm=(p.board.placed||[]).filter(q=>String(q.sid)===String(s.id)&&q.dmg>0);if(dm.length)st.push({st:"damaged",wd:wardShows(p,s,dm),txt:"Damaged: "+dm.map(q=>q.name+" ("+q.dmg+")").join(", "),why:dm.map(q=>q.name+": "+(dmgSrc(q.dmgBy)||WHY_NONE)).join("\n")});
  if(s.capital){const idm=Object.keys(p.board.idmg||{}).filter(n=>p.board.idmg[n]>0);if(idm.length)st.push({st:"damaged",txt:"Damaged Infrastructure: "+idm.join(", "),why:idm.map(n=>n+": "+(dmgSrcOf(p.board,n)||WHY_NONE)).join("\n")});}
  if(occupyTaxOnly(p.board)&&!settInside(p.board,s))st.push({st:"blocked",txt:"No Army inside — no tax, Holdings unusable ("+p.board.faction+")",why:p.board.faction+"'s own rule"});
  {const g=garrisonOf(p,s.id);if(g&&g.count>0&&effStrained(p,g))st.push({st:"strained",txt:"Garrison: Strained (Besieged)",why:timerWhy(siegeOf(p.id,s.id))});}
  if(s.capital)playerStatus(p).forEach(o=>st.push(o));   // War Weariness, Triumph, low Public Order (66_status.js)
  // the Force inside has no piece of its own on the map: its statuses show with the Settlement's (not the Siege they share)
  armiesInside(p,s).forEach(x=>armyStatus(x.p,x.a,null).forEach(o=>{if(["endurance","battle","besieged"].includes(o.st)||/\(Besieged\)/.test(o.txt))return;st.push(Object.assign({},o,{txt:(x.a.label||"Army "+x.a.id)+": "+o.txt}));}));
  return st;}
function settStatusMarks(pl,k,cx,cy,R){const cs=cellSett(k).s;if(!pl||!cs)return "";
  const L=stDedup(settStatus(pl,cs).filter(o=>o.st!=="besieged"));if(!L.length)return "";
  const w=R*.4*ST_K,x0=cx+R*.55,y0=cy-R*.75-w;
  return L.slice(0,4).map((o,i)=>stIconSVG(o,x0+i*w,y0,w)).join("");}
function inspSett(k){const {p,s}=cellSett(k),cell=mapState().cells[k];if(!p)return inspHead(portSVG("map:"+cell.type,null),cell.type,"unowned",null);
  if(!s)return inspHead(portSVG("map:"+cell.type,p.color),cell.type,esc(p.name)+" · unlinked (link it under Map ↔ board)",p);
  const e=settEcon(p,s),wt=winterTax(p.board),wu=withBoard(p.board,()=>wardUse(s.id)),g=garrisonOf(p,s.id),ins=(p.board.armies||[]).filter(x=>String(x.sid)===String(s.id));
  let h=inspHead(portSVG("map:"+s.tier,p.color),(s.capital?"★ ":"")+(s.name||s.tier),pTok(p,12)+esc(p.name)+relCard(p)+' · '+esc(s.tier)+' · wards '+wu.used+'/'+wu.cap+' · Reach '+settReach(p,s),p);
  if(inspCan(p.id))h+='<div class="ir"><span class="k">Name</span><input data-insp-name="'+p.id+':'+s.id+'" data-nav="1" value="'+esc(s.name||"")+'" placeholder="'+esc(s.tier)+'" style="flex:1;min-width:0">'+
    (PN?'<button data-insp-rename="'+p.id+':'+s.id+'" data-nav="1" title="new name ('+esc(nameCulture(p.board)||"")+')">🎲</button>':'')+'</div>';
  {const ai=armiesInside(p,s),sa=selArmy();h+=ai.map(({p:q,a:x})=>'<div class="mv-in">'+sprSVG("army:"+(x.retinue||BANDIT_DEFAULT_RETINUE),28,false,q.color)+'<span><b>'+esc(x.label||("Army "+x.id))+'</b> inside<small>'+esc(x.retinue||"")+' ×'+(x.count||0)+(sameP(q,p)?'':' · '+esc(q.name)+relCard(q))+'</small></span>'+
      (canMoveArmy(q)&&!(sa&&sa.a===x)?'<button class="mv-out" data-insp-sel="'+q.id+':'+x.id+'" data-nav="1">Move out ▸</button>':'')+'</div>').join("");
    if(sa&&ai.some(o=>o.a===sa.a))h+=movePanelHTML();}
  {const sp=settPres(p.board);
    h+='<div class="ir"><span class="k">Presence</span><b>'+(settUnbuilt(s)||!sp?'none':'Settlement · Range '+presRof(p))+'</b></div>';}
  // Dec 15 2026 (designer): the Siege Timer a Lay Siege here would start — for the player viewing, with their own modifiers
  {const me=D.players[D.active],att=me&&!sameP(me,p)?me:null,r=(()=>{try{return siegeTimerVs(p,s,att);}catch(e){return null;}})();
    if(r)h+='<div class="ir"><span class="k tipk" data-tipl="'+esc(["Siege Timer"+(att?" if "+att.name+" lays siege":""),glossLookup("Siege Timer").def,...r.rows.filter(x=>x.val).map(x=>x.src+" "+(x.val>0?"+":"")+x.val),"= "+r.total+(r.total>r.base+r.def-r.att?" (at least "+(r.cfg.floor||1)+")":"")].join("\n"))+'">Siege Timer'+(att?' (you)':'')+'</span><b>'+r.total+'</b></div>';}
  h+='<div class="ig">'+inspCell("GOLD",g$(e.gold),e.gold<0?"neg":"pos")+inspCell(esc(e.sea.toUpperCase()),g$(e.seas))+inspCell("UPKEEP",g$(-settUp(s)),"neg")+inspCell("NET",g$(e.net),e.net<0?"neg":"pos")+
    inspCell("TAX",e.tax.toLocaleString())+inspCell("CRAFT",e.craft)+inspCell("ARMY UPK −",Math.abs(e.upRed||0).toLocaleString(),e.upRed?"pos":"")+inspCell(esc(SCORE.toUpperCase()),g$(e.infl))+'</div>';
  h+='<div class="ir"><span class="k">Faith / Doubt</span><b>'+e.faith+' / '+e.doubt+'</b><span class="k">· Holdings</span><b>'+e.occ+'</b></div>';
  h+='<div class="sec">Holdings</div>'+settChainsHTML(p,s);   // Dec 13 2026: each Ward's chain by name (15b_mapfirst.js)
  const tm=wt.src.filter(x=>x);h+='<div class="ir"><span class="k">Winter tax</span><b>'+e.tax.toLocaleString()+'</b>'+(tm.length?'<span class="note">'+esc(tm.join(" · "))+'</span>':'')+'</div>';
  if(e.mons.length)h+='<div class="sec">Monuments</div>'+e.mons.map(o=>{const sk=(SPR.key||{})[o.name];return '<div class="ist">'+(sk?sprSVG(sk,22,false):"")+'<span'+(o.on?'':' class="note"')+'>'+esc(o.name)+(o.on?'':' (inactive)')+'</span></div>';}).join("");
  const st=settStatus(p,s);
  h+='<div class="sec">Status</div>'+stRowsHTML(st);
  h+='<div class="sec">Garrison</div><div class="ir">'+(g?'<b>'+g.count+' / '+g.size+'</b><span class="note">'+esc([g.retinue,g.weapon,g.ranged,g.armor,g.shield].filter(x=>x&&x!=="None"&&x!=="null").join(", "))+'</span>':'<b>0</b>')+'</div>';
  realmTimers().filter(t=>t.kind==="siege"&&String(t.tp)===String(p.id)&&String(t.sid)===String(s.id)&&t.by!=null&&t.aid!=null).forEach(t=>{const bp=pById(t.by);if(!bp)return;
    const def=armiesInside(p,s)[0],gs=garrisonOf(p,s.id),dSide=def?{pid:String(def.p.id),aid:String(def.a.id)}:gs?{pid:String(p.id),aid:"g:"+s.id}:null,att=siegeLead(t),sSide=t.beat?siegeDefender(p,s,t):dSide;
    if(!dSide)return;const noSally=srcHas(bp.board,"no_sally_forth"),btn=(lbl,o,pid)=>(inspCan(pid)?'<button data-insp-sf="'+esc(JSON.stringify(o))+'" data-nav="1" style="margin-left:auto">'+lbl+'</button>':'');
    h+='<div class="sec">Siege</div><div class="ist">'+stIcon("besieged",16)+'<span>'+esc(bp.name)+' · Siege Timer '+(t.n??"?")+'</span></div>'+
      ((t.join||[]).length||t.ap!=null?siegeForces(t).map((f,i)=>'<div class="ist">'+stIcon("sieging",16)+'<span>'+(i+1)+'. '+esc(bqSideName(f))+'</span></div>').join(""):'')+
      (+t.n>0?'<div class="ist">'+stIcon("battle",16)+'<span>Sally Forth (no action)'+(sallyDue(t)?' · <b>due</b>':'')+'</span>'+(noSally?'<span class="note" style="margin-left:auto">'+esc(bp.name)+" · "+esc(srcMatch(bp.board,"no_sally_forth")[0].n)+": blocked"+'</span>':btn("Sally Forth ▸",{kind:"sally",A:dSide,B:att,seize:"",src:"Sally Forth"},def?def.p.id:p.id))+'</div>':'')+
      (+t.n<=0&&sSide?'<div class="ist">'+stIcon("sieging",16)+'<span>Siege resolves: Battle</span>'+btn("Siege Battle ▸",{kind:"siege",A:att,B:sSide,seize:"",src:"Siege resolution"},att.pid)+'</div>':'');});
  if(!e.dest){const can=D.players.filter(q=>!sameP(q,p)&&inspCan(q.id));if(can.length)h+='<div class="ir"><span class="k">Destabilize (next Winter)</span><select data-insp-dest="'+p.id+':'+s.id+'" data-nav="1"><option value="">—</option>'+can.map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select></div>';}
  else if(e.dest.by!=null&&inspCan(e.dest.by))h+='<div class="ir"><button data-insp-undest="'+p.id+':'+s.id+'" data-nav="1">cancel Destabilize</button></div>';
  return h;}
// ---- map-first actions: an Army card offers Move / Muster / Lay Siege / Pillage.
// When the player has a Passed or Endorsed Envoy waiting whose actions include it, the action is Performed with that Envoy
// (cost, outcome and riders as on the Table); otherwise it is placed by hand (no cost).
function envoyFor(p,action){if(!p)return null;const R=tSim();
  return withSlots(R.envoys).find(E=>sameP(E.owner,p)&&(E.out==="Passed"||E.out==="Endorsed")&&resolveOpen(R,E)&&canAct(p)&&pfActs(E).includes(action)&&
    (()=>{const rec=((tCur(p).perform)||{})[E.id];return !rec||rec.edit;})())||null;}
function armyMusterBtn(p,a){if(!inspCan(p.id))return "";const E=envoyFor(p,"Muster"),room=Math.max(0,(EQ.army_max||25)-(a.count||0));if(!room||(a.muster&&a.muster.n>0))return "";
  return '<button data-do="mapact" data-act="Muster" data-who="'+p.id+'" data-aid="'+a.id+'" data-env="'+(E?esc(E.id):"")+'" data-nav="1">Muster'+(E?' (Envoy) ▸':' ▸')+'</button>';}
DO.mapact=el=>{const p=pById(el.dataset.who),act=el.dataset.act;if(!p)return;
  const sel=el.parentElement.querySelector("[data-ia]"),sub=act==="Muster"?"r:"+el.dataset.aid:sel?sel.value:"";
  if(el.dataset.env){const c=tCurW(p);c.perform=c.perform||{};c.perform[el.dataset.env]={action:act,target:"",sub,place:act==="Build"?String(el.dataset.sid):"",ts:tnow()};
    if(act==="Settle")mtool="Village";save();D.view="table";render();flash(p.name+": "+act+" performed with the "+el.dataset.env.split("#")[0].split(":")[2]+" Envoy");return;}
  const log=[],ctx={o:p,q:null,sub,log:x=>log.push(x),flag:x=>log.push("⚑ "+x),pend:()=>{},E:null,out:"Passed"};
  if(act==="Build"){const n=sub.slice(2),r=withBoard(p.board,()=>placeHolding(n,+el.dataset.sid,+el.dataset.sid));log.push(p.name+" builds "+n+(r.np.bt>0?" · Build Timer "+r.np.bt:""));}
  else if(act==="Improve")runImprove(ctx);else if(act==="Expand")runExpand(ctx);else if(act==="Repair")runRepair(ctx);else if(act==="Muster")runMuster(ctx);
  else if(act==="Settle"){runSettle(ctx);mtool="Village";PLACE_OPEN=true;}
  save();render();flash(log.join(" · ")||act);};
function inspCamp(k){const cp=mapState().camps[k],thr=BAN.armyThreshold||25,army=banArmyAt(cp.n),cv=banditDomain(cp.n),sb=domBand(cv),inf=STAND_INF[sb]||1,mod=+cp.cmod||0,own=terrOwners()[k];
  let h=inspHead(portSVG(army?"map:bandit_army":campKey(cp),null,army?cp.n:null),army?"Bandit Army":"Bandit Camp","@ "+k+" · Retinues "+cp.n+(army?"":" / "+thr+" to become an Army"),null);
  h+='<div class="ig">'+inspCell("TREASURY",(cp.gold||0).toLocaleString())+inspCell("PROWESS","+"+cv)+inspCell("CUNNING",cv)+inspCell(esc(SCORE.toUpperCase()),inf+mod)+'</div>';
  h+='<div class="ir"><span class="k">Cunning Standing</span><b>'+sb+'</b>'+(mod?'<span class="note">mod '+g$(mod)+'</span>':'')+'</div>';
  h+='<div class="ir"><span class="k">Armed ('+esc(currentEra())+')</span><span>'+esc((banEquip()[currentEra()])||"—")+'</span></div>';
  h+='<div class="sec">Status</div>'+stRowsHTML(campStatus(k));
  if(cp.last)h+='<div class="note">last: '+esc(cp.last)+'</div>';
  h+='<div class="sec">Gold</div><div class="ir"><span class="k">Destroyed: Extort its Treasury</span><b>'+(cp.gold||0).toLocaleString()+'</b></div>';
  return h;}
// adjacent targets for an Army on the map: at-war Armies (not in a Settlement), Bandit Camps / Armies, at-war Settlements not under Siege (or a Ward of theirs)
// — none while the Army stands within the Presence of another non-allied piece (Presence other than the target's own; At War Presence doesn't count)
function engageTargets(p,a){const k=armyHex(p,a);if(!k||armyHeld(p,a))return [];   // from inside a Settlement too (its hex is the Army's); not while Held (besieged: Sally Forth only)
  const M=mapState(),out=[],AS=auraSources(p).filter(o=>!o.open),ak=hk(k),sg0=armySieging(p,a),inSg=(tp,sid)=>!!sg0&&String(sg0.tp)===String(tp)&&String(sg0.sid)===String(sid);   // it is in that Siege already
  hexNb(k).forEach(n=>{const c=M.cells[n];if(AS.some(o=>o.k!==n&&hexDist(hk(o.k),ak)<=o.r))return;
    if(c&&c.type==="Army"){const x=cellArmy(n);if(x.p&&x.a&&!sameP(x.p,p)&&effPair(p.id,x.p.id).war)out.push({kind:"battle",label:x.p.name+" · "+(x.a.label||("Army "+x.a.id)),B:{pid:String(x.p.id),aid:String(x.a.id)},seize:"A",src:"Battle action"});}
    else if(c){const cs=cellSett(n);if(cs.s&&!sameP(cs.p,p)&&effPair(p.id,cs.p.id).war&&!siegeBlocked(cs.p.id,cs.s.id,p)&&!inSg(cs.p.id,cs.s.id))out.push({kind:"siege",label:cs.p.name+" · "+(cs.s.name||cs.s.tier),tp:cs.p.id,sid:cs.s.id,join:!!siegeJoinable(p,cs.p.id,cs.s.id)});}
    if(M.camps[n]&&!M.camps[n].out)out.push({kind:"battle",label:(banArmyAt(M.camps[n].n)?"Bandit Army":"Bandit Camp")+" @ "+n,B:{kind:"bandit",camp:n},seize:"",src:"vs Bandits"});});
  // Dec 24 2026 (designer): beside one of its Wards is beside enough to Lay Siege
  if(!AS.some(o=>hexDist(hk(o.k),ak)<=o.r))hexNb(k).forEach(n=>{const w=(M.wards||{})[n],q=w&&pById(w.player),st=q&&settById(q,w.sid);
    if(!st||sameP(q,p)||settUnbuilt(st)||!effPair(p.id,q.id).war||siegeBlocked(q.id,st.id,p)||inSg(q.id,st.id)||out.some(t=>t.kind==="siege"&&String(t.tp)===String(q.id)&&String(t.sid)===String(st.id)))return;
    out.push({kind:"siege",label:q.name+" · "+(st.name||st.tier),tp:q.id,sid:st.id,join:!!siegeJoinable(p,q.id,st.id)});});
  return out;}
function wireInsp(host){const P=host.querySelector("#inspPanel");if(!P)return;
  P.querySelectorAll("[data-insp-eng]").forEach(b=>b.onclick=()=>{const [pid,aid,i]=b.dataset.inspEng.split(":"),p=pById(pid),a=p&&(p.board.armies||[]).find(x=>String(x.id)===aid);
    if(!a||!canMoveArmy(p))return;const t=engageTargets(p,a)[+i];if(!t)return;
    if(armyBlocked(p,a)){blockedMoveFails(p,a,t.kind==="siege"?"Lay Siege":"Battle");save();render();return;}
    if(t.kind==="siege"){const q=pById(t.tp),n=laySiegeStart(p,a,q,q&&settById(q,t.sid));
      flash(siegeStartTxt(p,a,t.label,n));save();render();return;}
    bqStart({kind:"battle",A:{pid:String(p.id),aid:String(a.id)},B:t.B,seize:t.seize,src:t.src});});
  P.querySelectorAll("[data-insp-sf]").forEach(b=>b.onclick=()=>{const o=JSON.parse(b.dataset.inspSf),besieger=o.kind==="sally"&&o.B&&pById(o.B.pid);
    if(besieger&&srcHas(besieger.board,"no_sally_forth")){flash(besieger.name+"'s "+srcMatch(besieger.board,"no_sally_forth")[0].n+" prevents Sally Forth");return;}
    if(o.kind==="sally"&&tPhase()!=="rest")flash("⚑ Sally Forth is announced in the Rest Phase (step 3, after Recover)");bqStart(o);});
  P.querySelectorAll("[data-insp-rename]").forEach(b=>b.onclick=()=>{const [pid,sid]=b.dataset.inspRename.split(":"),q=pById(pid),st=q&&settById(q,sid);if(!st)return;
    const nm=genPlaceName(nameCulture(q.board));if(nm){st.name=nm;save();render();}});
  P.querySelectorAll("[data-insp-name]").forEach(inp=>inp.onchange=()=>{const [pid,sid]=inp.dataset.inspName.split(":"),q=pById(pid),st=q&&settById(q,sid);
    if(!st||!inspCan(pid))return;const v=inp.value.trim();if(v)st.name=v;else delete st.name;save();render();});
  P.querySelectorAll("[data-insp-sel]").forEach(b=>b.onclick=()=>{const [pid,aid]=b.dataset.inspSel.split(":");SEL={pid,aid};render();});
  P.querySelectorAll("[data-insp-x]").forEach(b=>b.onclick=()=>{INSP=null;render();});
  P.querySelectorAll("[data-insp-board]").forEach(b=>b.onclick=()=>{D.active=+b.dataset.inspBoard;reindex();D.view="board";save();render();if(typeof renderList==="function")renderList();});
  P.querySelectorAll("[data-insp-dest]").forEach(sel=>sel.onchange=()=>{if(!sel.value)return;const [pid,sid]=sel.dataset.inspDest.split(":");if(!inspCan(sel.value)){flash("🔒 not your Destabilize");render();return;}
    BST().dest[pid+":"+sid]={by:sel.value};whyAdd(BST().dest[pid+":"+sid],"on","Destabilize by "+pname(sel.value));save();render();});
  P.querySelectorAll("[data-insp-undest]").forEach(b=>b.onclick=()=>{const key=b.dataset.inspUndest;delete BST().dest[key];save();render();});
  P.querySelectorAll("[data-insp-pil]").forEach(sel=>sel.onchange=()=>{if(!sel.value)return;const [pid,aid]=sel.dataset.inspPil.split(":"),[tp,sid]=sel.value.split(":"),q=pById(pid);
    if(!inspCan(pid)){flash("🔒 not your Army");render();return;}const a=q&&(q.board.armies||[]).find(x=>String(x.id)===aid);if(a){if(armyBlocked(q,a))blockedMoveFails(q,a,"Pillage");else a.pillage={tp,sid,t:tTurn()};save();render();}});
  P.querySelectorAll("[data-insp-unpil]").forEach(b=>b.onclick=()=>{const [pid,aid]=b.dataset.inspUnpil.split(":"),q=pById(pid),a=q&&(q.board.armies||[]).find(x=>String(x.id)===aid);if(a){delete a.pillage;save();render();}});}
// The map is two layers. Base: terrain, glyphs, coast and the shared <defs> — rebuilt only when the map itself (grid,
// palette) changes. Overlay: Reach, Outlaw Country, resource badges, move range, pieces, markers, plates — every render.
// The Realm keeps the <svg> and swaps only the overlay (renderRealmMap); mapSVG() still returns the whole picture.
let MAP_BASE=null;
function mapLayers(M){
  const V=decodeGrid(M.grid),g=M.grid,cols=g?g.width:(M.cols||16),rows=g?g.height:(M.rows||12);
  const R=15,dx=1.5*R,dy=Math.sqrt(3)*R,W=cols*dx+R*2,H=rows*dy+dy,SEA=curSeason(),CL=mapClimate(g),PAL0=mapPal(g),PAL=seasonPal(PAL0,SEA,CL),PRO=seaProfile(CL);
  const frost=SEA==="Winter"?PRO.frost:0,meadow=SEA==="Fall"&&PAL.plains!==PAL0.plains?PRO.meadow:0;
  const pts=(cx,cy)=>{let a=[];for(let k=0;k<6;k++){const t=Math.PI/180*60*k;a.push((cx+R*Math.cos(t)).toFixed(1)+","+(cy+R*Math.sin(t)).toFixed(1));}return a.join(" ");};
  const lighten=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.min(255,Math.round(v*k));
    return "#"+[f(n>>16&255),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("");};
  const XY=k=>{const [c,r]=hk(k);return [R+c*dx,dy/2+r*dy+(c%2?dy/2:0)];};
  const letter={Army:"A",Hamlet:"Ha",Village:"V",Town:"T",City:"C",Metropolis:"M"};
  const z=MAPZ.fit?MAPZ.fitScale(W):MAPZ.z;
  const sc=R/54,gw=(120*sc).toFixed(2),gh=(108*sc).toFixed(2);
  const atl=atlasOn(),pix=!!SPR&&!atl,atlM=atlasMapOn(),pixM=!!SPR&&!atlM,pu=spr64("prop:pine")?R/32:R*1.6/16;   // atl / pix: the pieces; atlM / pixM: the map (61_atlas.js)   // pixel map + sprites in every theme; Atlas (61_atlas.js) when chosen
  const key=[V.sig,JSON.stringify(PAL),SEA,pixM?1:0,atlM?1:0,atl?1:0,cols,rows,(g&&g.seed)||M.seed||"",resShown()?1:0].join("|");
  if(!MAP_BASE||MAP_BASE.key!==key){
    let defs='<pattern id="ctd" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.05" height="3.4" fill="'+(atlM?"#2b2118":"#111")+'" fill-opacity=".2"/></pattern>'+   // Contested land
      '<pattern id="olh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="rgba(120,20,20,.45)"/></pattern>';
    if(RS)Object.keys(RS.glyphs).forEach(gk=>{if(RS.glyphs[gk])defs+='<symbol id="tg-'+gk+'" viewBox="0 0 120 108"><g stroke-width="'+RS.glyph_w+'" stroke-linecap="round" stroke-linejoin="round">'+
      RS.glyphs[gk].replace(/stroke="SHADE"/g,'style="stroke:var(--shade)"').replace(/stroke="HILITE"/g,'style="stroke:var(--hilite)"')
        .replace(/fill="SHADE"/g,'style="fill:var(--shade)"').replace(/fill="DEEP"/g,'style="fill:var(--deep)"')+'</g></symbol>';});
    if(SPR)defs+=mapSprDefs()+'<pattern id="pxd" width="'+(4*pu).toFixed(2)+'" height="'+(4*pu).toFixed(2)+'" patternUnits="userSpaceOnUse"><rect width="'+pu.toFixed(2)+'" height="'+pu.toFixed(2)+'" fill="#000" fill-opacity=".09"/></pattern>';
    if(frost)defs+='<pattern id="frost" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r=".8" fill="#fff"/><circle cx="6" cy="4.5" r=".6" fill="#fff"/><circle cx="3" cy="7.5" r=".7" fill="#fff"/><circle cx="7.8" cy="8.2" r=".45" fill="#fff"/></pattern>';
    if(atl&&!atlM&&DATA.atlas.defs)defs+=DATA.atlas.defs;   // Atlas pieces on the Pixel map: their symbols, papers and filters (the Atlas base brings them otherwise)
    if(atlM){const A=atlasBase(V,g,M,cols,rows,R,dx,dy,W,H,frost);MAP_BASE={key,defs:defs+A.defs,base:A.base};}else{
    let base='',glyphs='',coast='',snow='';
    for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
      const k=c+","+r,cx=R+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0),h=V.hex[k];if(!h&&g&&g.shape)continue;
      let fill=h?PAL[h.t]:"var(--chip)";
      if(meadow&&h&&h.t==="plains"&&hStr(((g&&g.seed)||M.seed||"")+"|"+k)%100<meadow*100)fill=tMix(fill,PAL0.plains,.5);   // Fall: meadow between the wheat
      if(h&&h.hill)fill=lighten(fill,1.16);
      if(h&&RS){const gk=h.hill?'hill':h.t;
        if(pixM&&SCAT[gk])glyphs+=mapScatter(gk,k,cx,cy,R,fill,String((g&&g.seed)||M.seed||""),h.res&&resShown()?[26*sc,-24*sc,17*sc+pu]:null,false,seaPropLook(gk,SEA,PRO));
        else if(RS.glyphs[gk]&&!(pixM&&(gk==="plains"||gk==="water")))glyphs+='<use href="#tg-'+gk+'" x="'+(cx-60*sc).toFixed(2)+'" y="'+(cy-54*sc).toFixed(2)+'" width="'+gw+'" height="'+gh+'" fill="'+fill+'" color="'+tTone(fill)+'" opacity="'+RS.glyph_opacity+'" '+
          'style="--shade:'+tLighten(fill,RS.shade_k)+';--hilite:'+tLighten(fill,RS.hilite_k)+';--deep:'+tLighten(fill,RS.deep_k)+'" pointer-events="none"/>';
        if(h.t!=="water")[[0,-1],[0,1],[1,c%2?0:-1],[1,c%2?1:0],[-1,c%2?0:-1],[-1,c%2?1:0]].forEach(([oc,orr])=>{
          const nk=(c+oc)+","+(r+orr),n=V.hex[nk];if(!n||n.t!=="water")return;
          const nx=R+(c+oc)*dx,ny=dy/2+(r+orr)*dy+((c+oc)%2?dy/2:0),ang=Math.atan2(ny-cy,nx-cx)*180/Math.PI;
          const e=((Math.round((ang-30)/60)%6)+6)%6,v=t=>[cx+R*Math.cos(Math.PI/3*t),cy+R*Math.sin(Math.PI/3*t)];
          const a=v(e),b=v(e+1);coast+='M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+'L'+b[0].toFixed(1)+' '+b[1].toFixed(1);});}
      base+='<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="'+fill+'" stroke="#00000030" stroke-width="1" style="cursor:pointer"><title>'+k+(h?" · "+(RULE_NAME[h.t]||h.t)+(h.hill?" (Hill)":"")+(h.res&&resShown()?" · "+h.res:"")+(h.reg!=null?" · region "+h.reg:""):"")+'</title></polygon>';
      if(pixM&&h)base+='<polygon points="'+pts(cx,cy)+'" fill="url(#pxd)" pointer-events="none"/>';
      if(frost&&h&&h.t!=="water")snow+='<polygon points="'+pts(cx,cy)+'"/>';}
    base+=glyphs;
    if(snow)base+='<g fill="url(#frost)" opacity="'+frost+'" pointer-events="none">'+snow+'</g>';
    if(coast)base+='<path d="'+coast+'" fill="none" stroke="'+(RS?RS.ink:"#2b241b")+'" stroke-width="'+((RS?RS.coast_w:4.2)*sc).toFixed(2)+'" stroke-linecap="round" pointer-events="none"/>';
    MAP_BASE={key,defs,base};}}
  // ---- overlay ----
  let s='',over='',rrClip='',marks='';SETT_NAMES="";const RDS=atl?atlasRoads(R,dx,dy):pix&&SPR.hx?pixRoads(R,dx,dy):"";   // Atlas: roads between Settlements (61_atlas.js), under the borders
  Object.keys(V.hex).forEach(k=>{const h=V.hex[k],[cx,cy]=XY(k);
    if(M.outlaw[k])over+='<polygon points="'+pts(cx,cy)+'" fill="url(#olh)" stroke="#7a1414" stroke-width="1.5" pointer-events="none"/>';
    if(h&&h.res&&resShown()){const bx=cx+26*sc,by=cy-24*sc;   // badge top-right, as renown-maps / print
      over+='<circle cx="'+bx.toFixed(1)+'" cy="'+by.toFixed(1)+'" r="'+(17*sc).toFixed(2)+'" fill="#e9ddc2" stroke="#2b241b" stroke-width="0.6" pointer-events="none"/>'+
        '<circle cx="'+bx.toFixed(1)+'" cy="'+by.toFixed(1)+'" r="'+(10*sc).toFixed(2)+'" fill="'+RCOL[h.res]+'" stroke="#0006" stroke-width="0.5" pointer-events="none"/>';}});
  Object.keys(M.outlaw).forEach(k=>{if(V.hex[k])return;const [cx,cy]=XY(k);over+='<polygon points="'+pts(cx,cy)+'" fill="url(#olh)" stroke="#7a1414" stroke-width="1.5" pointer-events="none"/>';});
  if(M.showReach!==false){
    const own=reachOwners(M,cols,rows),colOf=id=>{const p=D.players.find(pp=>String(pp.id)===id);return p?p.color:"#888";};
    // Dec 29 2026 (designer): land in one Reach takes its player's color, Contested land keeps its terrain under a faint hatch, and every
    // player's whole Reach has one outline, soft on its inner side (was: Contested hexes striped in their owners' colors, Dec 15 2026)
    let tint="",hat="",area="",glow="",line="";Object.keys(own).forEach(k=>{const [cx,cy]=XY(k),P='<polygon points="'+pts(cx,cy)+'"';
      if(own[k].size>1)hat+=P+'/>';else tint+=P+' fill="'+colOf([...own[k]][0])+'" fill-opacity="'+(atlM?.34:.28)+'"/>';});
    const RL=reachLines(own,cols,rows),PA=(L,d)=>ringPath(L,d,R/2,dy/2,!d);
    RL.forEach(q=>{const c=colOf(q.id),d=1.2+q.lane*2.3,A=' data-rp="'+esc(q.id)+'"',J=x=>q.rings.map(L=>PA(L,x)).join("");
      area+='<path class="rr-a"'+A+' d="'+J(0)+'" fill="'+c+'" fill-rule="evenodd"/>';
      glow+='<path class="rr"'+A+' d="'+J(d+2.6)+'" stroke="'+c+'"/>';
      line+='<g class="rr"'+A+'><path d="'+J(d)+'" stroke="'+(atlM?"#2b2118":"#111")+'" stroke-width="3.4" stroke-opacity="'+(atlM?.7:.55)+'"/><path d="'+J(d)+'" stroke="'+c+'" stroke-width="2"/></g>';});
    const mb=atlM?' style="mix-blend-mode:multiply"':'';   // Atlas: a watercolor wash, so trees and peaks keep their ink
    s+='<g pointer-events="none"'+mb+'>'+tint+'</g><g fill="url(#ctd)" pointer-events="none">'+hat+'</g><g pointer-events="none">'+area+'</g>'+
      '<g fill="none" stroke-width="5" stroke-opacity=".3" stroke-linejoin="round" pointer-events="none"'+mb+'>'+glow+'</g>'+RDS+
      '<g id="rrL" fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">'+line+'</g>';
    if(line&&(atl||pix&&SPR.hx))Object.keys(M.cells).forEach(k=>{if(M.cells[k].type!=="Army"&&own[k]){const [cx,cy]=XY(k);rrClip+='<polygon points="'+pts(cx,cy)+'"/>';}});   // a Settlement fills its hex: the lines are drawn again over it
  }
  s+=(M.showReach===false?RDS:"")+over+wardMarks(R,XY,pts)+mlogTrails(XY,R);
  if(mtool==="Select")s+=moveOverlay(R,dx,dy,pts);
  else if(mtool==="Village"&&settleLocked())s+=settleOverlay(R,dx,dy,pts);
  // Dec 15 2026: the map's starting-zone Town Hills (gen.js start_zones), ringed while free during Setup
  if(g&&M.showStarts&&setupOn())(g.start_zones||[]).forEach(z=>(z.towns||[]).forEach(t=>{const k=t.join(",");if(M.cells[k])return;
    const cx=R+t[0]*dx,cy=dy/2+t[1]*dy+(t[0]%2?dy/2:0);
    s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+(R*.66).toFixed(1)+'" fill="none" stroke="#f3d38a" stroke-width="2.6" stroke-dasharray="5 3" pointer-events="none"><title>Starting Hill</title></circle>';}));
  if(g&&M.showStarts)(g.settlements||[]).forEach(reg=>reg.forEach(st=>{const cx=R+st[0]*dx,cy=dy/2+st[1]*dy+(st[0]%2?dy/2:0),w=R*.42;
    s+='<rect x="'+(cx-w).toFixed(1)+'" y="'+(cy-w).toFixed(1)+'" width="'+(w*2).toFixed(1)+'" height="'+(w*2).toFixed(1)+'" fill="none" stroke="#b3392f" stroke-width="1.6" stroke-dasharray="3 2" pointer-events="none"/>';}));
  let hits='',stm='';   // stm: each Force's active statuses (66_status.js)
  Object.keys(M.cells).forEach(k=>{const cell=M.cells[k],[c,r]=k.split(",").map(Number),cx=R+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0);
    const pl=D.players.find(pp=>pp.id===cell.player),col=pl?pl.color:"#888";
    const unl=pl&&!(cell.type==="Army"?cellArmy(k).a:cellSett(k).s);
    const sk=cell.type==="Army"?"army:"+(((cellArmy(k).a||{}).retinue)||BANDIT_DEFAULT_RETINUE):"map:"+cell.type;
    const efx=cell.type!=="Army"&&pl&&!unl;
    s+=(atl?atlasPiece(cell,k,cx,cy,R,pl,unl,efx):pix&&SPR.S[sk]?(efx?edictFxBehind(pl,cx,cy,R):'')+(cell.type!=="Army"&&SPR.hx?pixHexPiece(cell,k,cx,cy,R,pl,unl,col):settBehind(cell,k,cx,cy,R)+mapSpr(sk,cx,cy,R,col,unl,cell.type==="Army"?((cellArmy(k).a||{}).count||null):null))+(efx?edictFxFront(pl,cx,cy,R):'')+(cell.type!=="Army"&&pl?mapBanner(pl,cx,cy,R):''):
       '<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+(R*.62).toFixed(1)+'" fill="'+col+'" stroke="'+(unl?'#b3392f':'#111')+'"'+(unl?' stroke-width="2" stroke-dasharray="3 2"':'')+' pointer-events="none"/>'+
       '<text x="'+cx.toFixed(1)+'" y="'+(cy+4).toFixed(1)+'" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" pointer-events="none">'+(letter[cell.type]||"?")+(cell.blocked?"⊘":"")+'</text>');
    if(pl&&!unl&&(cell.type==="Army"||M.showSPlates===false||!(pix||atl)))marks+=relMark(pl,cx,cy,R);
    marks+=(()=>{if(cell.type==="Army"||!pl)return "";const cs=cellSett(k).s;if(!cs)return "";const g=garrisonOf(pl,cs.id),ins=armiesInside(pl,cs);return (atl?atlasInsideMarks(cx,cy,R,g,ins,pl.color):settInsideMarks(cx,cy,R,pix,g,ins))+(pix&&SPR&&M.showSPlates===false?settStatusMarks(pl,k,cx,cy,R):"");})();
    s+=(()=>{if(cell.type!=="Army")return "";const ca=cellArmy(k).a;return ca&&ca.muster&&ca.muster.n>0&&!((pix||atl)&&pl)?'<text x="'+(cx+R*.55).toFixed(1)+'" y="'+(cy-R*.45).toFixed(1)+'" font-size="8" font-weight="700" fill="#f3d38a" stroke="#111" stroke-width=".4" pointer-events="none">M'+(ca.muster.t||0)+'</text>':"";})()+
       (()=>{if(cell.type!=="Army"||atl)return "";const ca=cellArmy(k).a;return ca&&+ca.count>0?'<text x="'+(cx+R*.8).toFixed(1)+'" y="'+(cy+R*.8).toFixed(1)+'" text-anchor="end" font-size="8" font-weight="700" fill="#fff" stroke="#111" stroke-width=".4" pointer-events="none">'+ca.count+'</text>':"";})();
    // the piece's hover title (the terrain polygon underneath only knows the terrain)
    if(cell.type==="Army"&&pl&&!unl&&(pix||atl))stm+=stMark(armyStatus(pl,cellArmy(k).a,k),cx,cy,R);
    hits+='<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="#000" fill-opacity="0" style="cursor:pointer"><title>'+k+' · '+esc(cellTitle(k))+(pl?relTags(mySeat(),pl).map(o=>' · '+esc(o.tip)).join(''):'')+(cell.type==="Army"&&pl&&!unl?armyStatus(pl,cellArmy(k).a,k).filter(o=>o.why).map(o=>'\n'+esc(o.txt+" — "+o.why.split("\n").join("; "))).join(""):'')+'</title></polygon>';});
  if(rrClip)s+='<clipPath id="rrc">'+rrClip+'</clipPath><g clip-path="url(#rrc)" pointer-events="none"><use href="#rrL"/></g>';
  s+=marks+SETT_NAMES;   // above the outlines
  s+=WARD_NAMES;
  s+=mapMarkers(R,dx,dy,pix);
  if(mtool==="Select"&&INSP){const [c,r]=hk(INSP),cx=R+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0);s+='<polygon points="'+pts(cx,cy)+'" fill="none" stroke="#f3d38a" stroke-width="3" pointer-events="none"/>';}
  let plates="";if((pix||atl)&&M.showSPlates!==false){
    // every piece's sprite box is an obstacle; each plate takes the first spot around its Army that clears sprites and earlier plates
    const obs=[];
    Object.keys(M.cells).concat(Object.keys(M.camps)).forEach(k=>{const [x,y]=XY(k);obs.push([x-R*.82,y-R*.9,x+R*.82,y+R*.9]);});
    WARD_AT.forEach(([x,y])=>obs.push([x-R*.8,y-R*.62,x+R*.8,y+R*.95]));   // a Holding on its Ward, and its name under it (Dec 31 2026)
    const ov=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    // corner-aligned spots first, on the side facing the nearer map edge (horizontal, then vertical); centred spots last
    PLATE_AT=(cx,cy,w,h)=>{const g=R*.08,ex=cx<W/2?-1:1,ey=cy<H/2?-1:1,side=sx=>sx>0?cx+R*.85:cx-R*.85-w,lvl=sy=>sy<0?cy-h-R*.1:cy+R*.1,
        C=[[side(ex),lvl(ey)],[side(ex),lvl(-ey)],[side(-ex),lvl(ey)],[side(-ex),lvl(-ey)],[cx-w/2,ey<0?cy-R*.95-h:cy+R*.95],[cx-w/2,ey<0?cy+R*.95:cy-R*.95-h],
        [side(ex),cy-h/2],[side(-ex),cy-h/2]];
      [1.9,2.9].forEach(m=>{[[ex,ey],[ex,-ey],[-ex,ey],[-ex,-ey],[0,ey],[0,-ey]].forEach(([sx,sy])=>C.push([cx+sx*R*m*.9-(sx<0?w:sx===0?w/2:0),cy+sy*R*m*.6-(sy<0?h:0)]));});
      let best=null;C.forEach(([x,y],i)=>{x=Math.max(1,Math.min(W-w-1,x));y=Math.max(1,Math.min(H-h-1,y));const b=[x-g,y-g,x+w+g,y+h+g],o=obs.reduce((t,q)=>t+ov(b,q),0);
        if(!best||o<best.o-1e-6)best={x,y,o,lead:i>=8};});obs.push([best.x,best.y,best.x+w,best.y+h]);return best;};
    Object.keys(M.cells).sort().forEach(k=>{if(M.cells[k].type==="Army")return;const [x,y]=XY(k);plates+=settPlate(k,x,y,R);});PLATE_AT=null;}
  Object.keys(M.camps).forEach(k=>{const cp=M.camps[k],[c,r]=k.split(",").map(Number),cx=R+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0),army=banArmyAt(cp.n);
    const ck=army?"map:bandit_army":campKey(cp);
    s+=atl?atlasCamp(cp,army,cx,cy,R):pix&&SPR.S[ck]?mapSpr(ck,cx,cy,R,null,false,army?cp.n:null)+'<text x="'+(cx+R*.8).toFixed(1)+'" y="'+(cy+R*.8).toFixed(1)+'" text-anchor="end" font-size="8" font-weight="700" fill="#f3d38a" stroke="#111" stroke-width=".4" pointer-events="none">'+cp.n+'</text>':
       '<rect x="'+(cx-R*.62).toFixed(1)+'" y="'+(cy-R*.5).toFixed(1)+'" width="'+(R*1.24).toFixed(1)+'" height="'+(R).toFixed(1)+'" fill="'+(army?"#5a0d0d":"#1b1b1b")+'" stroke="#e0b060" pointer-events="none"/>'+
       '<text x="'+cx.toFixed(1)+'" y="'+(cy+3.5).toFixed(1)+'" text-anchor="middle" font-size="9" font-weight="700" fill="#f3d38a" pointer-events="none">☠'+cp.n+'</text>';});
  Object.keys(M.camps).forEach(k=>{if(pix||atl){const [x,y]=XY(k);stm+=stMark(campStatus(k).filter(o=>o.st!=="unrest"),x,y,R);}});
  return {key,W,H,z,defs:MAP_BASE.defs,base:MAP_BASE.base,over:s+hits+stm+plates+mlogMarks(XY,R)+pfMapLayer(XY,pts,R)+mvTopLayer(XY,pts,R,W)};
}
// one player's Reach as closed rings of hex sides, clockwise on the screen. Corners are counted in half-widths (R/2) and half-heights (dy/2), so
// they match exactly; a side is {a, b, k: hex and side, off: beyond it the map ends (no line there)}
const RR_VX=[2,1,-1,-2,-1,1],RR_VY=[0,1,1,0,-1,-1];
function hexSide(c,r,e){const o=c%2?1:0;return e===1?[c,r+1]:e===4?[c,r-1]:[c+(e===0||e===5?1:-1),r+(e===0||e===2?o:o-1)];}   // the neighbor across side e
function reachRings(own,id,cols,rows){const E={},out=[],seen={},off=offMap();
  Object.keys(own).forEach(k=>{if(!own[k].has(id))return;const [c,r]=hk(k),X=2+3*c,Y=1+2*r+(c%2?1:0),v=i=>[X+RR_VX[i%6],Y+RR_VY[i%6]];
    for(let e=0;e<6;e++){const [nc,nr]=hexSide(c,r,e),n=own[nc+","+nr];if(!(n&&n.has(id)))E[v(e).join()]={a:v(e),b:v(e+1),k:k+"|"+e,off:nc<0||nr<0||nc>=cols||nr>=rows||!!(off&&off(nc+","+nr))};}});
  Object.keys(E).forEach(q=>{if(seen[q])return;const L=[];while(E[q]&&!seen[q]){seen[q]=1;L.push(E[q]);q=E[q].b.join();}out.push(L);});return out;}
// every player's rings, each in the first lane no player sharing a side with them has taken, so lines along the same border run side by side
function reachLines(own,cols,rows){const ids=new Set();Object.values(own).forEach(x=>x.forEach(i=>ids.add(i)));const at={},out=[];
  D.players.map(p=>String(p.id)).filter(i=>ids.has(i)).forEach(id=>{const rings=reachRings(own,id,cols,rows),taken=new Set(),S=rings.flat().filter(x=>!x.off);
    S.forEach(x=>(at[x.k]||[]).forEach(l=>taken.add(l)));let lane=0;while(taken.has(lane))lane++;S.forEach(x=>(at[x.k]=at[x.k]||[]).push(lane));out.push({id,lane,rings});});return out;}
// a ring as an SVG path, set d inward; full = closed along the map's edge too
function ringPath(L,d,ux,uy,full){const n=L.length,N=L.map(s=>{const x=(s.b[0]-s.a[0])*ux,y=(s.b[1]-s.a[1])*uy,l=Math.hypot(x,y);return [-y/l,x/l];}),
    P=L.map((s,i)=>{const u=N[(i+n-1)%n],w=N[i],q=d/(1+u[0]*w[0]+u[1]*w[1]);return (s.a[0]*ux+(u[0]+w[0])*q).toFixed(1)+" "+(s.a[1]*uy+(u[1]+w[1])*q).toFixed(1);});
  if(full||!L.some(s=>s.off))return "M"+P.join("L")+"Z";let o="",pen=false;for(let i=0;i<n;i++){if(L[i].off){pen=false;continue;}o+=(pen?"":"M"+P[i])+"L"+P[(i+1)%n];pen=true;}return o;}
// one player's whole Reach lit up while the pointer is on them: their row in the players table, or one of their Settlements on the map
let REACH_LIT=null;
function reachLitDraw(){document.querySelectorAll("svg.rmap").forEach(sv=>{let any=false;sv.querySelectorAll("[data-rp]").forEach(g=>{const on=g.dataset.rp===REACH_LIT;any=any||on;g.classList.toggle("on",on);});sv.classList.toggle("rr-lit",any);const l=sv.querySelector("#rrL");if(l)l.classList.toggle("rr-lit",any);});}   // on the group too: its copy over the Settlements only sees its own classes
document.addEventListener("mouseover",e=>{const t=e.target;if(!t.closest)return;const row=t.closest("#viewTable .rt-row[data-who]"),hx=!row&&t.closest("svg.rmap [data-cell]"),cell=hx&&mapState().cells[hx.dataset.cell],
    id=row?row.dataset.who:cell&&cell.type!=="Army"&&cell.player!=null?String(cell.player):null;if(id!==REACH_LIT){REACH_LIT=id;reachLitDraw();}});
function mapSVG(M){const L=mapLayers(M);
  return '<svg width="'+(L.W*L.z).toFixed(0)+'" height="'+(L.H*L.z).toFixed(0)+'" viewBox="0 0 '+L.W.toFixed(0)+' '+L.H.toFixed(0)+'" style="display:block"><defs>'+L.defs+'</defs>'+L.base+L.over+'</svg>';}
function outlawReport(M){
  const V=decodeGrid(M.grid),by={},warn=[];
  const cen=(M.grid&&M.grid.centers)||[];
  Object.keys(M.outlaw).forEach(k=>{const h=V.hex[k],a=k.split(",").map(Number);
    let rg=h&&h.reg!=null?h.reg:null;
    if(rg===null&&cen.length){let bd=1e9;cen.forEach((c,i)=>{const d=hexDist(a,c);if(d<bd){bd=d;rg=i;}});}
    rg=rg===null?"?":rg;by[rg]=(by[rg]||0)+1;
    Object.keys(M.cells).forEach(sk=>{const cell=M.cells[sk];if(cell.type==="Army")return;
      const b=sk.split(",").map(Number);if(BAN.outlawBuffer&&hexDist(a,b)<BAN.outlawBuffer)warn.push(k+" is within "+BAN.outlawBuffer+" of "+cell.type+" "+sk);});});
  return {by,warn};
}
function banditDomain(n){if(banOpt("era_standing")){const st=(BAN.eraStanding||{})[currentEra()];if(st)return +((BAN.standingThresh||{})[st])||0;}
  return Math.floor(n/5)*2;}
// camp sprite grows with the camp's Authority (Standing from its size, plus its modifier): map:camp, map:camp:2 .. :4
function campKey(cp){const a=(STAND_INF[domBand(banditDomain(cp.n))]||1)+(+cp.cmod||0),t=Math.max(1,Math.min(4,a));
  return t>1&&SPR&&SPR.S["map:camp:"+t]?"map:camp:"+t:"map:camp";}
function banditsOff(){return !banOpt("bandits");}   // a build without Bandits: their panels show only pending Cunning effects
function banditAutoHTML(full){const B=BST(),off=banditsOff();
  let h=off?"":'<label class="note" style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="bAuto"'+(B.auto!==false?' checked':'')+'> auto Bandit Mechanics at Empire Phase</label>';
  if(full&&!off)h+=full;
  const pend=[].concat(Object.keys(B.dest).map(k=>{const [pid,sid]=k.split(":"),p=D.players.find(q=>String(q.id)===pid);const st=p&&(p.board.settlements||[]).find(x=>String(x.id)===sid);return 'Destabilize: '+(p?esc(p.name):'?')+' '+esc(st?(st.name||st.tier):'#'+sid)+' (next Winter)';}),
    Object.keys(B.ic).map(pid=>'Intercept Caravan: '+esc(pname(pid))+' (next turn as Host)'),B.foster.map(x=>'Foster Rebellion: '+esc(pname(x.pid))+' (next Bandit Mechanics)'));
  if(pend.length)h+='<div class="note" style="margin-top:4px"><b>Pending</b><br>'+pend.join('<br>')+'</div>';
  if(B.log.length&&!off)h+='<details style="margin-top:4px"><summary class="note">Bandit log ('+B.log.length+')</summary><div class="note">'+B.log.slice(0,80).map(esc).join('<br>')+'</div></details>';
  return h;}
// Map ↔ board links: settlements by tier, armies by id (explicit link, else the owner's only one)
function armyName(a){return (a.label||("Army "+a.id))+' — '+(a.retinue||'')+' ×'+(a.count||0);}
// a map piece keeps the board piece it is linked to (sid / aid); a Settlement's map tier follows its board tier
function syncMapTiers(){const M=mapState();let ch=false;
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k],cp=cellPlayer(c);if(!cp||(lockOn()&&!mine(cp)))return;   // each device keeps its own pieces in step
    if(c.type==="Army"){const a=cellArmy(k).a;if(a&&c.aid==null){c.aid=a.id;ch=true;}return;}
    const s=cellSett(k).s;if(!s)return;if(c.sid==null){c.sid=s.id;ch=true;}if(!s.name){nameSett(cp,s);if(s.name)ch=true;}
    if(c.type!==s.tier&&(DATA.settlements||{})[s.tier]){c.type=s.tier;ch=true;}
    if(settHex(cp,s)===k&&wardAuto(cp,s))ch=true;});
  {const W=M.wards||{},n0=Object.keys(W).length;wardPrune();if(Object.keys(W).length!==n0)ch=true;}   // Wards left by a Settlement that changed hands
  return ch;}
function mapLinkBad(){return mapSetts().filter(x=>cellPlayer(x.cell)&&!cellSett(x.k).s).length+mapArmies().filter(x=>cellPlayer(x.cell)&&!cellArmy(x.k).a).length;}
function mapLinksHTML(){const SL=mapSetts().filter(x=>cellPlayer(x.cell)),AL=mapArmies().filter(x=>cellPlayer(x.cell));
  if(!SL.length&&!AL.length)return '<div class="note">No settlements or armies on the map.</div>';
  const bad=mapLinkBad();
  let h=bad?'<div class="note"><b style="color:var(--upkeep)">'+bad+' unlinked</b></div>':'';
  if(SL.length)h+='<div class="note" style="margin-top:4px"><b>Settlements</b></div>'+SL.map(x=>{const p=cellPlayer(x.cell),cs=cellSett(x.k),opts=(p.board.settlements||[]).filter(q=>q.tier===x.cell.type);
      return '<div class="note">'+esc(p.name)+' '+esc(x.cell.type)+' @ '+x.k+' → '+(opts.length>1||x.cell.sid!=null?'<select class="bLink" data-k="'+x.k+'"><option value="">—</option>'+
        opts.map(q=>'<option value="'+q.id+'"'+(cs.s&&cs.s.id===q.id?' selected':'')+'>'+esc(q.name||q.tier)+' #'+q.id+'</option>').join('')+'</select>':(cs.s?esc(cs.s.name||cs.s.tier):'<b style="color:var(--upkeep)">no '+esc(x.cell.type)+' on board</b>'))+'</div>';}).join('');
  if(AL.length)h+='<div class="note" style="margin-top:4px"><b>Armies</b></div>'+AL.map(x=>{const p=cellPlayer(x.cell),ca=cellArmy(x.k),opts=p.board.armies||[];
      return '<div class="note">'+esc(p.name)+' Army @ '+x.k+(x.cell.blocked?' ⊘':'')+' → '+(opts.length>1||x.cell.aid!=null?'<select class="aLink" data-k="'+x.k+'"><option value="">—</option>'+
        opts.map(a=>'<option value="'+a.id+'"'+(ca.a&&ca.a.id===a.id?' selected':'')+'>'+esc(armyName(a))+'</option>').join('')+'</select>':(ca.a?esc(armyName(ca.a)):'<b style="color:var(--upkeep)">no Army on board</b>'))+'</div>';}).join('');
  return h;}
function wireBanditAuto(host){host.querySelectorAll(".bAuto").forEach(c=>c.onchange=()=>{BST().auto=c.checked;save();render();});
  host.querySelectorAll(".bLink").forEach(sl=>sl.onchange=()=>{const cell=mapState().cells[sl.dataset.k];if(!cell)return;if(sl.value)cell.sid=+sl.value;else delete cell.sid;save();render();});
  host.querySelectorAll(".aLink").forEach(sl=>sl.onchange=()=>{const cell=mapState().cells[sl.dataset.k];if(!cell)return;if(sl.value)cell.aid=+sl.value;else delete cell.aid;save();render();});
  host.querySelectorAll(".bAuto").forEach(c=>{if(c.onchange)c.onchange=guarded("bandit",c.onchange);});
  host.querySelectorAll(".bLink,.aLink").forEach(c=>{if(c.onchange)c.onchange=guarded("view",c.onchange);});}
// ---- Bandit automation: Host's Bandit Mechanics step, run as the new turn's Empire Phase opens (End turn) when switched on ----
function banditAuto(){return BST().auto!==false;}   // on unless switched off
function BST(){D.bandit=D.bandit||{};const b=D.bandit;b.dest=b.dest||{};b.ic=b.ic||{};b.foster=b.foster||[];b.log=b.log||[];return b;}
function bLog(m,k){const b=BST(),t=b._t||tTurn();b.log.unshift("T"+t+" "+curSeason()+" · "+m);b.log=b.log.slice(0,80);
  const ok=k&&hk(k).every(Number.isFinite)?outlawOwner(k):null;b.slog=(b.slog||[]).concat([{t,pid:ok?String(ok.id):null,m}]).slice(-200);}
function hk(k){return k.split(",").map(Number);}
function mapSetts(){const M=mapState();return Object.keys(M.cells).filter(k=>M.cells[k].type&&M.cells[k].type!=="Army").map(k=>({k,cell:M.cells[k]}));}
function cellPlayer(cell){return D.players.find(p=>String(p.id)===String(cell.player))||null;}
// a board piece another of the owner's map pieces already links to by id (f = "sid" | "aid")
function cellClaimed(f,p,id,k){const C=mapState().cells;return Object.keys(C).some(q=>q!==k&&String(C[q].player)===String(p.id)&&C[q][f]!=null&&String(C[q][f])===String(id));}
// a piece just placed links to the owner's newest board piece of that type no hex has yet (the one just Settled / Mustered / added)
function pinNewCell(p,k){const c=mapState().cells[k];if(!c)return;
  if(c.type==="Army"){const free=(p.board.armies||[]).filter(a=>!cellClaimed("aid",p,a.id,k)),L=free.filter(a=>!armyInside(p,a)),I=free.filter(a=>armyInside(p,a));
    if(L.length){c.aid=L[L.length-1].id;return;}
    if(I.length){const a=I[I.length-1];c.aid=a.id;delete a.sid;delete a.inAlly;flash((a.label||"Army "+a.id)+" leaves its Settlement for this hex");}return;}
  const L=(p.board.settlements||[]).filter(s=>s.tier===c.type&&!cellClaimed("sid",p,s.id,k));if(L.length)c.sid=L[L.length-1].id;}
// map settlement → board settlement: explicit link, else the owner's only settlement of that tier no other hex links to
function cellSett(k){const cell=mapState().cells[k];if(!cell)return {p:null,s:null};const p=cellPlayer(cell);if(!p)return {p:null,s:null};
  const ss=p.board.settlements||[];if(cell.sid!=null){const s=ss.find(x=>String(x.id)===String(cell.sid));if(s)return {p,s};}
  const c=ss.filter(x=>x.tier===cell.type&&!cellClaimed("sid",p,x.id,k));return {p,s:c.length===1?c[0]:null};}
function mapArmies(){const M=mapState();return Object.keys(M.cells).filter(k=>M.cells[k].type==="Army").map(k=>({k,cell:M.cells[k]}));}
function cellArmy(k){const cell=mapState().cells[k];if(!cell||cell.type!=="Army")return {p:null,a:null};const p=cellPlayer(cell);if(!p)return {p:null,a:null};
  const as=p.board.armies||[];if(cell.aid!=null){const a=as.find(x=>String(x.id)===String(cell.aid));if(a)return {p,a};}
  const c=as.filter(a=>!armyInside(p,a)&&!cellClaimed("aid",p,a.id,k));return {p,a:c.length===1?c[0]:null};}   // the only field Army no other hex links to
function cellTitle(k){const cell=mapState().cells[k];if(!cell)return "";const p=cellPlayer(cell);
  const nm=cell.type==="Army"?(cellArmy(k).a?armyName(cellArmy(k).a):"Army — unlinked"):(cellSett(k).s?(cellSett(k).s.name||cellSett(k).s.tier):cell.type+" — unlinked");
  const ca=cell.type==="Army"?cellArmy(k):null,ast=ca&&ca.a?[...new Set(armyStatus(ca.p,ca.a,k).map(o=>o.txt))]:[];
  return (p?p.name+" ":"")+nm+(ca&&ca.a?" · "+armyGear(ca.a).join(", "):"")+(ast.length?" · "+ast.join(" · "):"")+(cell.type!=="Army"&&p?edictFxTxt(p):"")+(cell.blocked?" · Blocked":"");}
function byDist(k,list,randomTies){const a=hk(k);return list.map((x,i)=>({x,d:hexDist(a,hk(x.k)),r:randomTies?Math.random():i})).sort((u,v)=>u.d-v.d||u.r-v.r).map(o=>o.x);}
// Outlaw Country: M.outlaw[k] = true (placed by a player at Deploy) or "w<n>" (placed by the Host at Setup, Wild zone n).
// After Setup every zone works the same: a zone is a player's Outlaw Country while any of its Territories is within their
// Province. A Deploy zone in nobody's Province (placement in progress) falls back to its nearest Settlement's owner.
function isWild(k){return typeof mapState().outlaw[k]==="string";}
function wildZones(){const M=mapState(),z={};Object.keys(M.outlaw).forEach(k=>{const v=M.outlaw[k];if(typeof v==="string")(z[v]=z[v]||[]).push(k);});return z;}
// every zone: Wild zones by id, Deploy zones as connected groups ("o<n>")
function outlawZones(){const M=mapState(),z=wildZones(),seen=new Set();let n=0;
  Object.keys(M.outlaw).filter(k=>M.outlaw[k]===true).forEach(k0=>{if(seen.has(k0))return;const L=[],Q=[k0];seen.add(k0);
    while(Q.length){const k=Q.pop();L.push(k);hexNb(k).forEach(q=>{if(M.outlaw[q]===true&&!seen.has(q)){seen.add(q);Q.push(q);}});}
    z["o"+(++n)]=L;});
  return z;}
function zoneOf(k){const Z=outlawZones();return Object.keys(Z).find(z=>Z[z].includes(k))||null;}
function zoneOwners(hexes,own){own=own||terrOwners();const ids=new Set();hexes.forEach(k=>(own[k]||[]).forEach(id=>ids.add(String(id))));
  let L=D.players.filter(q=>ids.has(String(q.id)));
  if(!L.length&&hexes.length&&hexes.every(k=>mapState().outlaw[k]===true)){const N=byDist(hexes[0],mapSetts(),false);if(N.length&&cellPlayer(N[0].cell))L=[cellPlayer(N[0].cell)];}
  return L;}
// Outlaw Country is per Territory (Nov 25 2026): each Outlaw Country Territory belongs to the players whose Reach covers it
// (a Deploy Territory in nobody's Province, placement in progress, to its nearest Settlement's owner); nearest Settlement's owner first
function outlawOwners(k,own){const M=mapState();if(!M.outlaw[k])return [];own=own||terrOwners();const ids=own[k];
  let L=D.players.filter(q=>ids&&ids.has(String(q.id)));
  if(!L.length&&M.outlaw[k]===true){const N=byDist(k,mapSetts(),false);if(N.length&&cellPlayer(N[0].cell))L=[cellPlayer(N[0].cell)];}
  if(L.length<2)return L;
  const N=byDist(k,mapSetts(),false).map(x=>cellPlayer(x.cell));return L.slice().sort((a,b)=>N.findIndex(q=>sameP(q,a))-N.findIndex(q=>sameP(q,b)));}
function outlawOwner(k){return outlawOwners(k)[0]||null;}
// a player's Outlaw Country: every Territory of every zone that is theirs
function outlawOf(p){const M=mapState(),own=terrOwners();return Object.keys(M.outlaw||{}).filter(k=>outlawOwners(k,own).some(q=>sameP(q,p)));}
// a camp is Wild while it sits on a Wild Territory or was spawned in one (Bandit Armies keep the tag when they move)
function campWild(k){const M=mapState(),cp=M.camps[k];return (cp&&cp.wild)||(isWild(k)?M.outlaw[k]:null);}
// zones to place: "formula" = floor(players / per_players) + plus; "fill" = as many as the ranges allow (null = no fixed count)
function wildCount(){const W=banWild();if(W.count==="fill")return null;return Math.floor((D.players||[]).length/(+W.per_players||2))+(+(W.plus??1));}
function wildDone(){const M=mapState(),n=Object.keys(wildZones()).length,c=wildCount();return c==null?!!M.wildSeeded:n>=c;}
// Deploy, auto (the simulator's layout): with the capital on the map, place p's Hamlet and Outlaw Country by the setup ranges.
// The Hamlet goes exactly HAMLET_RANGE from the capital, toward the middle of the map ("in front"); Outlaw Country is seeded
// exactly OUTLAW_BUFFER_RANGE from the capital (more than that from the Hamlet and every Settlement), inside p's Province,
// behind the capital first, and grown compactly to OUTLAW_COUNTRY_START Territories. A layout that adds a charter flag is undone and the next tried.
// Returns "" or why it couldn't.
function autoDeploy(p){const M=mapState(),g=M.grid;if(!g)return "no map";const V=decodeGrid(g);
  const cap=mapSetts().find(x=>String(x.cell.player)===String(p.id)&&x.cell.type==="Town");if(!cap)return "place your Town first";
  if(!hamletOn()&&!banOpt("bandits")){syncMapTiers();return "";}   // no Hamlet and no Outlaw Country: the Town is the whole layout
  const hr=+RC.HAMLET_RANGE||2,ob=+RC.OUTLAW_BUFFER_RANGE||2,size=+BAN.outlawStart||3,ctr=mapCentre(g),ck=hk(cap.k);
  const land=k=>{const h=V.hex[k];return !!h&&h.t!=="water"&&h.t!=="mountain"&&!terrBlocked(h.t);};
  const mineOC=()=>Object.keys(M.outlaw).filter(k=>M.outlaw[k]===true&&outlawOwner(k)&&sameP(outlawOwner(k),p));
  const oldHam=mapSetts().find(x=>String(x.cell.player)===String(p.id)&&x.cell.type==="Hamlet");
  // Dec 15 2026: on Grassland, with room for its Wards first (free Grassland round it, then the share the Town can't use); then toward the edge / corner
  const HW=+(((DATA.settlements||{}).Hamlet||{}).wards)||3,gr=n=>{const h=V.hex[n];return !!h&&h.t==="plains"&&hexFree(n);};
  const room=k=>Math.min(HW,hexNb(k).filter(gr).length),own=k=>Math.min(HW,hexNb(k).filter(n=>gr(n)&&hexDist(hk(n),ck)>1).length);
  const hams=oldHam?[oldHam.k]:Object.keys(V.hex).filter(k=>land(k)&&V.hex[k].t==="plains"&&hexFree(k)&&hexDist(hk(k),ck)===hr)
    .sort((a,b)=>room(b)-room(a)||own(b)-own(a)||hexDist(hk(b),ctr)-hexDist(hk(a),ctr));
  if(!hams.length)return "no free hex at Range "+hr+" from the Town for the Hamlet";
  const keepOC=mineOC().length>=size,base=new Set(charterFlags(p)),fresh=()=>charterFlags(p).some(f=>!base.has(f));   // flags the Town already had don't count
  for(const hm of hams.slice(0,8)){if(!oldHam){M.cells[hm]={type:"Hamlet",player:p.id};pinNewCell(p,hm);}syncMapTiers();
    if(keepOC)return "";
    if(!banOpt("bandits")){if(!fresh())return "";if(!oldHam)delete M.cells[hm];continue;}   // no Bandits: no Outlaw Country
    mineOC().forEach(k=>delete M.outlaw[k]);
    const own=terrOwners(),mine=k=>own[k]&&own[k].has(String(p.id)),setts=mapSetts().map(x=>x.k);
    const ok=k=>land(k)&&hexFree(k)&&!M.outlaw[k]&&mine(k)&&hexDist(hk(k),hk(hm))>ob&&setts.every(s=>hexDist(hk(k),hk(s))>=ob);
    const seeds=Object.keys(own).filter(k=>ok(k)&&hexDist(hk(k),ck)===ob).sort((a,b)=>hexDist(hk(a),ctr)-hexDist(hk(b),ctr));   // Outlaw Country faces the centre
    for(const s of seeds){const zone=[s];M.outlaw[s]=true;
      while(zone.length<size){const nx=[...new Set(zone.flatMap(hexNb))].filter(ok).sort((a,b)=>hexDist(hk(a),hk(s))-hexDist(hk(b),hk(s)))[0];if(!nx)break;M.outlaw[nx]=true;zone.push(nx);}
      if(zone.length>=size&&!fresh())return "";
      zone.forEach(k=>delete M.outlaw[k]);}
    if(!oldHam)delete M.cells[hm];}
  return oldHam?"no room for Outlaw Country around this Hamlet — move it and try again":"no Hamlet / Outlaw Country layout fits without a flag";}
// Setup (last step, after Deploy): scatter Wild zones over the unclaimed board. Every Wild hex is land (no Water / Mountains /
// Impassable), free, at least Range border_range from every player's Province (Settlement Reach) and at least Range spacing from
// every other Outlaw Country zone. Seeds go nearest the middle of the map first (random ties), so zones sit in the contested centre
// and the spacing pushes later ones outward; each seed grows compactly round itself to OUTLAW_COUNTRY_START connected Territories
// under the same ranges. Stops when no seed fits (or max / formula count).
function placeWildOutlaw(){const M=mapState();if(!M.grid||!banOpt("bandits"))return 0;const V=decodeGrid(M.grid),W=banWild(),size=+BAN.outlawStart||3;
  const bR=+(W.border_range??3),sp=+(W.spacing??5),cnt=wildCount(),cap=cnt!=null?cnt-Object.keys(wildZones()).length:(W.max!=null?+W.max-Object.keys(wildZones()).length:1e9);
  if(cap<=0){M.wildSeeded=true;return 0;}
  const own=terrOwners(),prov=Object.keys(own).filter(k=>own[k]&&own[k].size).map(hk);
  const land=k=>{const h=V.hex[k];return !!h&&h.t!=="water"&&h.t!=="mountain"&&!terrBlocked(h.t)&&hexFree(k)&&!M.outlaw[k];};
  const dProv={};Object.keys(V.hex).forEach(k=>{const a=hk(k);let d=1e9;for(const q of prov){const x=hexDist(a,q);if(x<d)d=x;if(d===0)break;}dProv[k]=d;});
  const dZone=(k,skipZ)=>{const a=hk(k);let d=1e9;Object.keys(M.outlaw).forEach(x=>{if(!M.outlaw[x]||(skipZ&&M.outlaw[x]===skipZ))return;d=Math.min(d,hexDist(a,hk(x)));});return d;};
  const fits=(k,z)=>land(k)&&dProv[k]>=bR&&dZone(k,z)>=sp;
  const ctr=mapCentre(M.grid),dC=k=>hexDist(hk(k),ctr);
  let made=0;const tried=new Set();
  while(made<cap){let id=1;while(Object.values(M.outlaw).includes("w"+id))id++;const z="w"+id;
    const seeds=Object.keys(V.hex).filter(k=>!tried.has(k)&&fits(k,null)).map(k=>({k,o:dC(k),r:Math.random()})).sort((x,y)=>x.o-y.o||x.r-y.r);
    if(!seeds.length)break;
    let ok=false;
    for(const sd of seeds){tried.add(sd.k);const zone=[sd.k];M.outlaw[sd.k]=z;
      while(zone.length<size){const cand=new Set();zone.forEach(k=>hexNb(k).forEach(q=>{if(fits(q,z))cand.add(q);}));
        const L=[...cand].map(q=>({q,o:hexDist(hk(q),hk(sd.k)),r:Math.random()})).sort((x,y)=>x.o-y.o||x.r-y.r);if(!L.length)break;M.outlaw[L[0].q]=z;zone.push(L[0].q);}
      if(zone.length>=size){ok=true;bLog("Wild Outlaw Country "+z+" placed @ "+zone.join(" "));break;}
      zone.forEach(k=>delete M.outlaw[k]);}
    if(!ok)break;made++;}
  M.wildSeeded=true;return made;}
// Host redo: clear the Wild zones that hold no Bandit Camp, then scatter again
function rescatterWild(){const M=mapState();Object.entries(wildZones()).forEach(([z,hx])=>{if(hx.some(k=>M.camps[k]))return;hx.forEach(k=>delete M.outlaw[k]);});
  M.wildSeeded=false;return placeWildOutlaw();}
// a piece's Presence (PRESENCE_RANGE, one flat range), the range at which a Bandit Camp can target it: Armies always;
// a Settlement only while it radiates Presence (Garrison), at its owner's Settlement Presence Range (Keep: Presence +1)
function pieceAura(k){const c=mapState().cells[k];if(!c)return 0;if(c.type==="Army"){return presR();}
  const cs=cellSett(k),s=cs.s;return s&&settUnbuilt(s)?0:presHexes(k).length?presRof(cs.p||cellPlayer(c)):0;}
// ---- Settlement Wards on the map (WARD_MODEL "range1"): each filled Ward occupies a Territory within Range 1 of its Settlement
// (M.wards[hex] = {player, sid, root}; root = id of the Holding at the base of that Ward's chain). A Ward goes on the map once
// it holds a Holding and leaves it when it empties (Sack, removal)
let WARDPICK=null;   // {pid, sid} while the player picks Ward Territories on the map
function wardMap(){return (DATA.rulesConst||{}).WARD_MODEL==="range1";}
function wardsOf(p,s){const W=mapState().wards;return Object.keys(W).filter(k=>String(W[k].player)===String(p.id)&&String(W[k].sid)===String(s.id));}
function wardRoom(p,s){return settUnbuilt(s)?0:withBoard(p.board,()=>wardUse(s.id).cap);}
// the filled Wards a Settlement puts on the map, in board order, up to its Ward count: [{root, chain}]
function wardFill(p,s){if(settUnbuilt(s))return [];
  return withBoard(p.board,()=>wardChains(s.id)).slice(0,wardRoom(p,s)).map(c=>({root:String(c.root.id),chain:c.chain}));}
function wardCand(p,s){const sk=settHex(p,s);if(!sk)return [];const V=decodeGrid(mapState().grid);
  return hexNb(sk).filter(k=>{const h=V.hex[k];return !!h&&h.t==="plains"&&!terrBlocked(h.t)&&hexFree(k);});}   // Dec 15 2026 (designer): Wards on Grassland only (a Hill counts)
// Dec 15 2026 (designer): a Settlement fills only as many Wards as it has room for on the map - its Wards already placed plus the free
// Grassland Territories within Range 1 (an Army standing there doesn't take the room). null = no map limit (no map, or the Settlement
// isn't on it). Read with the Settlement's board active (wardUse / canPlace)
function wardRoomCap(sid){if(!wardMap()||!D||!D.map||!D.map.grid||!S)return null;const p=(D.players||[]).find(q=>q.board===S);if(!p)return null;
  const s=(S.settlements||[]).find(x=>x.id===sid);if(!s)return null;const sk=settHex(p,s);if(!sk)return null;const M=mapState(),V=decodeGrid(M.grid);
  return hexNb(sk).filter(k=>{const w=M.wards[k];if(w)return String(w.player)===String(p.id)&&String(w.sid)===String(s.id);
    const h=V.hex[k],c=M.cells[k];return !!h&&h.t==="plains"&&!terrBlocked(h.t)&&!(c&&c.type!=="Army")&&!M.camps[k];}).length;}
// the hexes a piece's Presence radiates from: an Army's own hex; a Settlement's hex while its owner has a Garrison
// ("Your Settlements gain Garrisons & Presence")
// "Instead of performing a Move action, you may have a Garrison Battle a Bandit Camp, Bandit Army, or an Army you're At War with
// within its Presence" (March-Tower): every such target within the Presence of o's Garrisoned Settlements
function garrisonTargets(o){if(!srcHas(o.board,"garrison_battle"))return [];const M=mapState(),PR=presRof(o),out=[];
  (o.board.settlements||[]).forEach(s=>{const sk=garrisonOf(o,s.id)&&settHex(o,s);if(!sk)return;const src=presHexes(sk).map(hk);if(!src.length)return;
    const near=k=>src.some(c=>hexDist(c,hk(k))<=PR),gn=(s.name||s.tier)+" Garrison";
    Object.keys(M.camps).forEach(n=>{const cp=M.camps[n];if(cp.out||!near(n))return;
      out.push({v:"gb:"+s.id+":c:"+n,label:gn+" → "+(cp.home||banArmyAt(cp.n)?"Bandit Army":"Bandit Camp")+" @ "+n,A:{pid:String(o.id),aid:"g:"+s.id},B:{kind:"bandit",camp:n}});});
    Object.keys(M.cells).forEach(n=>{const c=M.cells[n];if(!c||c.type!=="Army"||!near(n))return;const x=cellArmy(n);
      if(x.p&&x.a&&!sameP(x.p,o)&&effPair(o.id,x.p.id).war)out.push({v:"gb:"+s.id+":a:"+x.p.id+":"+x.a.id,label:gn+" → "+x.p.name+" · "+(x.a.label||("Army "+x.a.id)),A:{pid:String(o.id),aid:"g:"+s.id},B:{pid:String(x.p.id),aid:String(x.a.id)}});});});
  return out;}
function presHexes(k){const c=mapState().cells[k];if(!c||c.type==="Army")return [k];const cs=cellSett(k),p=cs.p||cellPlayer(c);if(!p)return [];
  return settPres(p.board)?[k]:[];}
// "Your Settlements gain Garrisons & Presence", or Infrastructure off with a Garrison in every Settlement (INFRA_GARRISONS): Dec 23 2026, was
// read from the Infrastructure's text alone, so with Infrastructure off no Settlement had Presence
function settPres(b){return srcHas(b,"settlement_presence")||(RC.INFRA_ON===false&&!!RC.INFRA_GARRISONS);}
// automatic Ward placement: each filled Ward without a hex goes on free adjacent land, farthest from any Outlaw Country first
// (ties: column, then row); a hex whose Ward emptied leaves the map. Paused for that Settlement while its owner places Wards by hand
function wardAuto(p,s){const M=mapState();if(!wardMap()||!M.grid)return false;
  if(WARDPICK&&String(WARDPICK.pid)===String(p.id)&&String(WARDPICK.sid)===String(s.id))return false;
  const F=wardFill(p,s),roots=new Set(F.map(f=>f.root));let ch=false;
  wardsOf(p,s).forEach(k=>{const r=M.wards[k].root;if(r==null||!roots.has(String(r))){delete M.wards[k];ch=true;}});
  const have=new Set(wardsOf(p,s).map(k=>String(M.wards[k].root)));
  const OL=Object.keys(M.outlaw).map(hk),far=k=>{const a=hk(k);let d=1e9;for(const o of OL){const x=hexDist(a,o);if(x<d)d=x;}return d;};
  // a Hamlet's Wards take hexes its owner's other Settlements can't use first, so the capital keeps room to grow
  const othK=s.tier==="Hamlet"?(p.board.settlements||[]).filter(o=>o!==s).map(o=>settHex(p,o)).filter(Boolean).map(hk):[],shared=k=>othK.some(o=>hexDist(o,hk(k))<=1)?1:0;
  for(const f of F){if(have.has(f.root))continue;const C=wardCand(p,s);if(!C.length)break;
    C.sort((a,b)=>shared(a)-shared(b)||far(b)-far(a)||hk(a)[0]-hk(b)[0]||hk(a)[1]-hk(b)[1]);M.wards[C[0]]={player:p.id,sid:s.id,root:f.root};ch=true;}
  return ch;}
// drop Wards whose Settlement is no longer on the map
function wardPrune(){const W=mapState().wards;Object.keys(W).forEach(k=>{const p=pById(W[k].player),s=p&&settById(p,W[k].sid);if(!s||!settHex(p,s))delete W[k];});}
// each Ward hex shows the top-most Holding of its Ward (matched by root) as a map piece, like a Settlement
let SETT_NAMES="";   // the Settlements' names on an Atlas map, drawn above the Reach outlines (atlasPiece fills it)
let WARD_NAMES="";   // the top Holdings' names, drawn above the pieces (mapLayers) so neighbours don't cover them
let WARD_AT=[];      // where they stand
function wardMarks(R,XY,pts){WARD_NAMES="";WARD_AT=[];if(!wardMap())return "";const W=mapState().wards;let s="";const FL={};
  Object.keys(W).forEach(k=>{const p=pById(W[k].player),st=p&&settById(p,W[k].sid),sk=st&&settHex(p,st);if(!sk)return;const [cx,cy]=XY(k);
    const ck=p.id+":"+st.id,F=FL[ck]=FL[ck]||wardFill(p,st),i=F.findIndex(f=>f.root===String(W[k].root));if(i<0)return;
    const wc=F[i].chain,sp=(SPR.key||{})[wc[0].name];WARD_AT.push([cx,cy]);
    s+=wardPiece(wc,atlasOn()?atlasWard(wc[0].name,cx,cy,R,p.color):sp&&SPR.S[sp]?mapSpr(sp,cx,cy,R,p.color):'',cx,cy,R)+((WARD_NAMES+=wardName(wc[0].name,cx,cy,R)),'')+
      '<polygon data-cell="'+k+'" points="'+pts(cx,cy)+'" fill="#000" fill-opacity="0" style="cursor:pointer"><title>'+k+' · '+esc(p.name+" · "+(st.name||st.tier)+" · Ward "+(i+1)+": "+
        wc.slice().reverse().map(x=>x.name+(x.bt>0?" (Build Timer "+x.bt+")":x.dmg>0?" (Damaged)":"")).join(" → "))+'</title></polygon>';});
  if(WARDPICK){const p=pById(WARDPICK.pid),st=p&&settById(p,WARDPICK.sid);if(st)wardCand(p,st).forEach(k=>{const [cx,cy]=XY(k);
    s+='<polygon points="'+pts(cx,cy)+'" fill="#f3d38a" fill-opacity=".25" stroke="#f3d38a" stroke-width="2" stroke-dasharray="4 3" pointer-events="none"/>';});}
  return s;}
// BANDIT_CAMP_REACH: "province" = the camp sits in the target's owner's Province (any of that player's pieces);
// null = within the target piece's Presence; N = within Range N of the camp
function campInRange(ck,tk,own){const c=BAN.campReach;
  if(c==="province"){const p=cellPlayer(mapState().cells[tk]);own=own||terrOwners();return !!p&&!!own[ck]&&own[ck].has(String(p.id));}
  if(c!=null)return hexDist(hk(ck),hk(tk))<=+c;const r=pieceAura(tk);return presHexes(tk).some(h=>hexDist(hk(ck),hk(h))<=r);}
// Settle: a new Village must be in its owner's Province (without its own Reach) or within the Presence of one of their Armies.
// Checked once, when it is placed — Province and Armies move afterwards. "" = fine, else the flag text
// Dec 4 2026: and at least Range SETTLE_MIN_RANGE from every Settlement (any player's)
function settleWhere(p,k){const M=mapState(),g=M.grid;if(!g)return "";const mn=+RC.SETTLE_MIN_RANGE||0;
  if(mn>0){const sf=clashHexes(p),near=mapSetts().filter(x=>x.k!==k&&!sf.has(x.k)).map(x=>hexDist(hk(x.k),hk(k))).filter(d=>d<mn);if(near.length)return "is range "+Math.min(...near)+" from a Settlement (min "+mn+")";}
  let own=reachOwners(M,g.width,g.height)[k];
  if(own&&bordersOn()){const sf=clashHexes(p);if(sf.size)own=borderMap(reachRows(M).filter(x=>!sf.has(x.k)),g.width,g.height)[k];}   // a later player's Village placed this phase holds nothing against p
  if(own&&own.has(String(p.id)))return "";
  if(own&&own.size&&bordersOn())return "was placed in another player's Reach";
  if(mapArmies().some(x=>String(x.cell.player)===String(p.id)&&hexDist(hk(x.k),hk(k))<=presR()))return "";
  return "was placed outside your Reach and beyond the Presence of your Armies";}
// Dec 5 2026 (designer): in the game a Village is only placed on a legal Settle site — the same test as the AI's aiSettleOK
// (setup and the editor before Turn 1 keep the flags). Returns the reason, or "".
function settleLocked(){return !!D.started&&!setupOn();}
function settleBlock(p,k){const M=mapState(),g=M.grid;if(!g||!p)return "";
  {const t=terrainBlock(p,k,"settle");if(t)return t;}
  const h=decodeGrid(g).hex[k];if(!h||h.t!=="plains")return "not Grassland";
  if(M.outlaw[k])return "Outlaw Country";
  const ob=+RC.OUTLAW_BUFFER_RANGE||0;if(ob>0){const d=Math.min(Infinity,...Object.keys(M.outlaw).map(o=>hexDist(hk(o),hk(k))));if(d<ob)return "Range "+d+" from Outlaw Country (min "+ob+")";}
  return settleWhere(p,k).replace(/^is range/,"Range").replace(/^was placed /,"");}
function settleOverlay(R_,dx,dy,pts){const P=mapAsP(),g=mapState().grid;if(!P||!g)return "";let s="";const sf=clashHexes(P);
  Object.keys(decodeGrid(g).hex).forEach(k=>{if((!hexFree(k)&&!sf.has(k))||settleBlock(P,k))return;const [c,r]=hk(k),cx=R_+c*dx,cy=dy/2+r*dy+(c%2?dy/2:0);
    s+='<polygon points="'+pts(cx,cy)+'" fill="#ffffff" fill-opacity=".38" stroke="#111" stroke-width="1.4" pointer-events="none"/>';});return s;}
function hexFree(k){const M=mapState();return !M.camps[k]&&!M.cells[k]&&!M.wards[k];}
// Mountains / Water can't take a placed piece or a Move, except with a carve-out: Tunnellers (Mountains as Grassland),
// Shipyard (Water), Bridges (Water in your Reach). kind: "army" | "settle". Returns the reason, or "".
function terrainBlock(p,k,kind){const g=mapState().grid;if(!g||!p)return "";const h=decodeGrid(g).hex[k];if(!h)return "";
  const tr=moveTraits(p);
  if(h.t==="mountain"||terrBlocked(h.t)){if(tr.mtnGrass)return "";return "Mountains: impassable"+(kind==="army"?"":" — nothing can be placed there");}
  if(h.t==="water"){if(tr.shipyard||(tr.bridges&&provinceOf(p).has(k)))return "";return "Water: "+(kind==="army"?"no Army can stand there without a Shipyard":"nothing can be placed there");}
  return "";}
// a camp on an open Territory of p's Outlaw Country; the owner places it, as far from their own Settlements as they can (ties at random)
function spawnCamp(p,n,why){const free=outlawOf(p).filter(hexFree);if(!free.length)return null;
  const mine=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k)),dmin=k=>mine.length?Math.min(...mine.map(a=>hexDist(a,hk(k)))):0;
  const k=free.map(k=>({k,d:dmin(k),r:Math.random()})).sort((a,b)=>b.d-a.d||a.r-b.r)[0].k;return spawnCampAt(k,n,why);}
function growCamps(keys,why){const M=mapState(),gr=(BAN.growth||{})[currentEra()]||0,cap=BAN.armyThreshold||25;
  keys=keys.filter(k=>M.camps[k]&&!M.camps[k].out&&!M.camps[k].home);   // a camp whose Army is out, and an Army away from home, don't grow
  keys.forEach(k=>{const cp=M.camps[k];if(!cp)return;const n0=cp.n;cp.n=Math.min(cap,cp.n+gr);
    if(n0<cap&&cp.n>=cap&&banOpt("bandit_armies")){bLog("camp @ "+k+" reaches "+cap+" → Bandit Army",k);const ns=byDist(k,mapSetts(),false)[0],q=ns&&cellSett(ns.k);
      chron("bandit_army",{near:q&&q.s?(q.s.name||q.s.tier)+(q.p?" ("+q.p.name+")":""):k});}});if(keys.length)bLog("grow +"+gr+" ×"+keys.length+(why?" ("+why+")":""));}
// where a new Outlaw Country Territory may go for player p (Spring, Uprising): land that is free, not already Outlaw Country,
// at least OUTLAW_BUFFER_RANGE from every Settlement, and either adjacent to p's Outlaw Country or exactly OUTLAW_BUFFER_RANGE
// from p's capital
function outlawSpotOk(k,V){const M=mapState(),h=V.hex[k],buf=+BAN.outlawBuffer||2;
  return !!h&&h.t!=="water"&&h.t!=="mountain"&&!terrBlocked(h.t)&&!M.outlaw[k]&&hexFree(k)&&mapSetts().every(x=>hexDist(hk(x.k),hk(k))>=buf);}
function capitalKey(p){const L=mapSetts().filter(x=>String(x.cell.player)===String(p.id));const c=L.find(x=>{const cs=cellSett(x.k);return cs.s&&cs.s.capital;})||L.find(x=>x.cell.type==="Town");return c?c.k:null;}
function newOutlawSpots(p){const M=mapState();if(!M.grid)return [];const V=decodeGrid(M.grid),buf=+BAN.outlawBuffer||2,cand=new Set();
  outlawOf(p).forEach(k=>hexNb(k).forEach(q=>{if(outlawSpotOk(q,V))cand.add(q);}));
  const ck=capitalKey(p);if(ck){const a=hk(ck);Object.keys(V.hex).forEach(q=>{if(hexDist(a,hk(q))===buf&&outlawSpotOk(q,V))cand.add(q);});}
  return [...cand];}
// the owner places it: as far from their own Settlements as the rule allows (ties at random)
function placeOutlaw(p,why){const L=newOutlawSpots(p);if(!L.length){bLog(p.name+": no room for a new Outlaw Country Territory ("+why+")");return null;}
  const mine=mapSetts().filter(x=>String(x.cell.player)===String(p.id)).map(x=>hk(x.k)),dmin=k=>mine.length?Math.min(...mine.map(a=>hexDist(a,hk(k)))):0;
  const k=L.map(k=>({k,d:dmin(k),r:Math.random()})).sort((a,b)=>b.d-a.d||a.r-b.r)[0].k;
  mapState().outlaw[k]=true;bLog(p.name+" places a new Outlaw Country Territory @ "+k+" ("+why+")",k);return k;}
// a camp in p's open Outlaw Country, else a new Territory with the camp on it (Uprising)
function spawnOrPlace(p,n,why){let k=spawnCamp(p,n,why);if(k)return k;if(!banOpt("outlaw_grows")){bLog(p.name+": no open Outlaw Country ("+why+")");return null;}const t=placeOutlaw(p,why);if(!t)return null;return spawnCampAt(t,n,why);}
// Bandit option spring_spawn off: camps start on the board instead — at the end of Setup, BANDIT_SETUP_CAMPS per player
// (open Territories of their Outlaw Country) and per Wild zone. Once per game.
function setupCamps(){const M=mapState();if(banOpt("spring_spawn")||M.setupCamps||!M.grid)return 0;if(currentEra()==="Founding")return 0;/* Dec 20 2026 (designer): turn-1 camps sank every seat to PO -10 by turn 4 (Local Unrest + Bandit Cunning Doubt, no Faith yet); back to Spring of year 2 (Ascension) */M.setupCamps=true;const n=+BAN.setupCamps||0,c0=Object.keys(M.camps).length;
  for(let i=0;i<n;i++){D.players.forEach(p=>spawnCamp(p,BAN.campStart||10,p.name+"'s Outlaw Country, Setup"));
    Object.entries(wildZones()).forEach(([z,hx])=>{const free=hx.filter(k=>hexFree(k)&&!outlawOwners(k).length);
      if(free.length)spawnCampAt(free[Math.floor(Math.random()*free.length)],BAN.campStart||10,"Wild Outlaw Country, Setup");});}
  return Object.keys(M.camps).length-c0;}
function spawnCampAt(k,n,why){if(!banOpt("bandits"))return null;const M=mapState();M.camps[k]={n,gold:campStartGold()};if(isWild(k))M.camps[k].wild=M.outlaw[k];armBandits(M.camps[k]);bLog("camp of "+n+" spawns @ "+k+" ("+why+")",k);return k;}
// Foster Rebellion: the acting player places a new Outlaw Country Territory at least OUTLAW_BUFFER_RANGE from every Settlement,
// with the camp on it. Placed for the actor: inside the target's Province, as near the target's capital as the rule allows
// (Bandit Camps act on the nearest Settlements first); with no room there, the nearest legal Territory to it.
function fosterSpot(q){const M=mapState();if(!M.grid)return null;const V=decodeGrid(M.grid),ck=capitalKey(q);if(!ck)return null;
  const prov=provinceOf(q),a=hk(ck),L=Object.keys(V.hex).filter(k=>outlawSpotOk(k,V)).map(k=>({k,d:hexDist(a,hk(k)),in:prov.has(k)?0:1,r:Math.random()}));
  L.sort((x,y)=>x.in-y.in||x.d-y.d||x.r-y.r);return L.length?L[0].k:null;}
function immuneUprising(p){return withBoard(p.board,()=>Object.keys(PC).some(n=>!!hitOf("h:"+n,"immune_uprising")));}
function banditTargetMods(p,action){if(!p)return {v:0,src:[]};const src=[];let v=0;
  // "Authority -X on Cunning actions targeting you" (Chandlery): every Bandit action is a Cunning action
  boardFx(p).forEach(f=>{if((f.k==="bandit")||(f.k==="defend"&&!f.players&&(f.action?f.action.toLowerCase()===action.toLowerCase():f.dom==="Cunning"))){v+=f.val*(f.q||1);src.push(f.src+" "+sgn(f.val*(f.q||1)));}});return {v,src};}
function cunningAction(roll){const t=(BAN.cunningTable||[]).find(r=>roll>=r[0]&&roll<=r[1]);return t?t[2]:null;}
function endorsedExtort(action){const m=String(((DATA.actions||{})[action]||{}).endorsed||"").match(/Extort\s*(\d+)/i);return m?+m[1]:0;}
// players a Bandit Camp (or, armies=true, a Bandit Army) at k leaves alone: "Bandit Camps [and Armies] in your Outlaw
// Country / in your Reach don't target you and instead target another player at random"
function banditSpared(k,armies){return D.players.filter(q=>srcMatch(q.board,"bandit_redirect").some(x=>(!armies||x.m[1])&&
  (/province/i.test(x.m[2])?provinceOf(q).has(k):outlawOwners(k).some(o=>sameP(o,q)))));}
// "You may choose the targets of Bandit Camps in your Reach & your allies'" (Outlaw Rookery, Dec 8 2026): the
// holder whose Province (or an ally's Territory) holds the camp names the player it acts on, at any range; the Doubt it gives
// counts as the holder's Holding effect (Duress). board.campTarget = the chosen player id; the AI picks a rival not allied with
// it, not yet spent for Duress and not immune, preferring one already under its Duress Timer, then the lowest Public Order.
// Not chosen (a seat that set none): the camp acts as usual.
// "In Winter: you may place a Bandit Camp in your Outlaw Country" (Outlaw Rookery, Dec 8 2026): once in that Season's Empire
// Phase, a new camp (BANDIT start size) on an open Territory of the holder's own Outlaw Country. Returns the hex or null.
function seasonCampOffer(p){const b=p&&p.board;if(!b||tPhase()!=="empire")return null;const x=srcMatch(b,"season_place_camp").find(y=>y.m[1]===curSeason());
  if(!x)return null;const pt=PT(p);return +((pt.holdingActs||{}).placeCamp)===tTurn()?null:x;}
function seasonCampPlace(p){const x=seasonCampOffer(p);if(!x)return null;const pt=PT(p);(pt.holdingActs=pt.holdingActs||{}).placeCamp=tTurn();
  const k=spawnCamp(p,BAN.campStart||10,x.n+" ("+p.name+")");if(!k)bLog(x.n+": no open Territory in "+p.name+"'s Outlaw Country");return k;}
// "In Spring: you may remove one Bandit Camp, then gain Faith +1. Its Treasury is lost." (Inquisitorial Palace, Dec 10 2026):
// once in that Season's Empire Phase, any one Bandit Camp on the map (not a Bandit Army) is removed from play and the holder
// gains the Faith. "Its Treasury is lost": the camp's gold leaves play (no Extort, no Spoils). Its Outlaw Country stays.
// Dec 10 2026 (designer): its Bandit Army, if one is out, goes with it (cut off from its supply, it scatters), Siege and all.
function seasonPacifyOffer(p){const b=p&&p.board;if(!b||tPhase()!=="empire")return null;const x=srcMatch(b,"season_remove_camp").find(y=>y.m[1]===curSeason());
  if(!x)return null;const pt=PT(p);return +((pt.holdingActs||{}).pacify)===tTurn()?null:x;}
function pacifyCamps(){const M=mapState();return Object.keys(M.camps||{}).filter(k=>!M.camps[k].home);}
function seasonPacify(p,k){const x=seasonPacifyOffer(p),M=mapState(),c=M.camps&&M.camps[k];if(!x||!c||c.home)return false;
  const pt=PT(p);(pt.holdingActs=pt.holdingActs||{}).pacify=tTurn();const g=+c.gold||0,lost=srcMatch(p.board,"camp_treasury_lost").length>0;
  let ak=null;if(c.out!=null){ak=Object.keys(M.camps).find(j=>M.camps[j].uid===c.out&&M.camps[j].home===k)||null;
    if(ak!=null){const T=realmTimers();for(let i=T.length-1;i>=0;i--)if(T[i].bandit&&String(T[i].bandit)===String(c.out))T.splice(i,1);delete M.camps[ak];}}
  delete M.camps[k];addFaith(p.board,+x.m[2]||0);
  bLog(x.n+" ("+p.name+"): Bandit Camp @ "+k+" removed"+(ak!=null?", and its Bandit Army @ "+ak+" scatters":"")+(g&&lost?", its Treasury ("+g.toLocaleString()+") is lost":"")+"; Faith +"+x.m[2]);return true;}
// AI: the biggest camp in its own Province; then one a rival directs (an Outlaw Rookery holder's Province or allied Territory);
// then one in an ally's Territory; else the biggest anywhere. A camp with a Bandit Army out counts that Army's Retinues too.
function aiPacifyPick(p){const M=mapState(),L=pacifyCamps();if(!L.length)return null;const prov=provinceOf(p),own=terrOwners();
  const size=k=>{const c=M.camps[k],a=c.out!=null?Object.values(M.camps).find(v=>v.uid===c.out):null;return (+c.n||0)+(a?+a.n||0:0);};
  const tier=k=>{if(prov.has(k))return 3;const d=campDirector(k);if(d&&!alliedP(p,d))return 2;
    return [...(own[k]||[])].some(id=>{const a=pById(id);return !!a&&!sameP(a,p)&&alliedP(p,a);})?1:0;};
  const rank=k=>tier(k)*1000+size(k);
  return L.sort((a,b)=>rank(b)-rank(a))[0];}
function campDirector(k){const own=terrOwners()[k];return D.players.find(q=>srcMatch(q.board,"bandit_choose").some(x=>provinceOf(q).has(k)||
  (!!x.m[1]&&!!own&&[...own].some(id=>id!==String(q.id)&&(()=>{const a=pById(id);return !!a&&alliedP(q,a);})()))))||null;}
function campAiPick(q){const L=D.players.filter(v=>!sameP(v,q)&&!alliedP(q,v));if(!L.length)return null;
  const ok=L.filter(v=>!v.board.wasDuress&&!poImmune(v.board)),P=ok.length?ok:L;
  return P.map(v=>({v,d:((v.board.duress||{})[q.id]!=null)?0:1,po:+v.board.po||0,r:Math.random()})).sort((a,b)=>a.d-b.d||a.po-b.po||a.r-b.r)[0].v;}
function campChosen(q){if(!q)return null;const id=q.board.campTarget,v=id!=null&&id!==""?pById(id):null;
  if(v&&!sameP(v,q))return v;return aiOn(q)?campAiPick(q):null;}
// "Whenever a Bandit Camp in your Reach Extorts, you may Extort that amount instead" (Syndicate Hub, Dec 8 2026): always taken
function campDivert(k){return k==null?null:D.players.find(h=>srcMatch(h.board,"camp_extort_divert").length&&provinceOf(h).has(k))||null;}
function campKeyOf(cp){const M=mapState();return Object.keys(M.camps||{}).find(k=>M.camps[k]===cp);}
function banditAct(k){const M=mapState(),cp=M.camps[k],B=BST(),F=BAN.faces||10,roll=1+Math.floor(Math.random()*F),act=cunningAction(roll);
  cp.roll=roll;if(!act){bLog("camp @ "+k+" rolls "+roll+" → no action",k);return;}
  // targets: pieces of the players whose Reach covers the camp (BANDIT_CAMP_REACH); Outlaw Rookery-style carve-out:
  // camps in that player's Province (or Outlaw Country) skip them and pick another player at random, at any range
  const DIR=campDirector(k),DT=campChosen(DIR),NK=banditSpared(k,false),nook=NK.length>0||!!DT,
    TO=terrOwners(),okT=t=>{const p=cellPlayer(mapState().cells[t]);return !!p&&(DT?sameP(DT,p):nook?!NK.some(q=>sameP(q,p)):campInRange(k,t,TO));};
  let L=byDist(k,mapSetts(),true).filter(x=>okT(x.k));if(nook)L=L.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.x);
  let tgt=null;
  if(act==="Raze")tgt=L.map(x=>Object.assign({k:x.k},cellSett(x.k))).find(t=>t.s&&razeHoldings(t.p).some(r=>r.k==="h"&&r.x.sid===t.s.id));
  else if(act==="Destabilize")tgt=L.map(x=>Object.assign({k:x.k},cellSett(x.k))).find(t=>t.s&&!B.dest[t.p.id+":"+t.s.id]);
  else if(act==="Intercept Caravan")tgt=L.map(x=>Object.assign({k:x.k},cellSett(x.k))).find(t=>t.p&&!B.ic[t.p.id]);
  else if(act==="Sabotage"){const M_=mapState(),arm=Object.keys(M_.cells).filter(q=>M_.cells[q].type==="Army"&&cellPlayer(M_.cells[q])&&!M_.cells[q].blocked&&!(cellArmy(q).a||{}).blocked).map(q=>({k:q,cell:M_.cells[q]}));
    const AL=byDist(k,arm,true).filter(x=>okT(x.k)),A=nook?AL[Math.floor(Math.random()*AL.length)]:AL[0];tgt=A?{k:A.k,p:cellPlayer(A.cell),s:null,army:true,a:cellArmy(A.k).a}:null;}   // closest Army in range
  else tgt=L.length?Object.assign({k:L[0].k},cellSett(L[0].k)):null;
  if(!tgt||!tgt.p){bLog("camp @ "+k+" rolls "+roll+" → "+act+": no valid target in range"+(campWild(k)?" (Wild)":""),k);return;}
  const rk=[];D.players.forEach(q=>srcMatch(q.board,"bandit_cunning_auth").forEach(x=>{rk.push({v:+x.m[1],src:x.n+" ("+q.name+")"});}));
  const base=STAND_INF[domBand(banditDomain(cp.n))]||1,tm=banditTargetMods(tgt.p,act);tm.v+=rk.reduce((a,x)=>a+x.v,0);rk.forEach(x=>tm.src.push(x.src+" "+sgn(x.v)));
  const net=base+(+cp.cmod||0)+tm.v,oc=envoyOutcome(net);
  const head="camp @ "+k+" rolls "+roll+" → "+act+" vs "+tgt.p.name+(DT&&sameP(DT,tgt.p)?" (chosen by "+DIR.name+")":"")+(tgt.s?" ("+(tgt.s.name||tgt.s.tier)+")":tgt.army?" ("+(tgt.a?(tgt.a.label||"Army "+tgt.a.id):"Army")+" @ "+tgt.k+")":"")+" · Influence "+base+((+cp.cmod)?" "+sgn(+cp.cmod):"")+(tm.src.length?" "+tm.src.join(" "):"")+" = "+net+" → "+oc;
  cp.last=head;const rec={t:BST()._t||tTurn(),camp:k,act,tgt:String(tgt.p.id),sub:tgt.s?(tgt.s.name||tgt.s.tier):tgt.army?(tgt.a?(tgt.a.label||"Army "+tgt.a.id):"Army")+" @ "+tgt.k:"",out:oc,fx:[]};
  B.acts=(B.acts||[]).concat([rec]).slice(-80);
  if(oc!=="Passed"&&oc!=="Endorsed"){bLog(head,k);return;}
  let fx="";const hx={x:DT&&sameP(DT,tgt.p)?["Chosen by "+DIR.name]:[],obj:tgt.s?tgt.s.name||tgt.s.tier:tgt.army?(tgt.a?tgt.a.label||"Army "+tgt.a.id:"Army"):"",k:tgt.k};
  {const dz=+RC.CUNNING_DOUBT||0;if(dz){const g=gainDoubt(tgt.p.board,dz,undefined,DT&&sameP(DT,tgt.p)?[{pid:String(DIR.id),kind:"holding",mute:1}]:undefined);hx.d=g;fx=tgt.p.name+": Doubt +"+dz+(g<dz?" ("+(dz-g)+" reduced)":"")+" · ";}}   // a Cunning action's target gains Doubt
  if(act==="Raze"){const pool=razeHoldings(tgt.p).filter(r=>r.k==="h"&&r.x.sid===tgt.s.id).map(r=>r.x),q=pool[Math.floor(Math.random()*pool.length)],rt=((DATA.timers||{})["Repair Timer"]||{}).default||2;
    hx.obj=q.name;hx.k=feelHoldHex(q.name,tgt.p)||tgt.k;hx.x.push("Damaged until Repaired");q.dmg=rt;delete q.rep;q.dmgBy=dmgMark({camp:k});fx+="Bandits raze "+tgt.p.name+"'s "+q.name+" (Damaged: inactive until Repaired)";}
  else if(act==="Destabilize"){hx.x.push("Tax Income goes to them next Winter");B.dest[tgt.p.id+":"+tgt.s.id]={camp:k};whyAdd(B.dest[tgt.p.id+":"+tgt.s.id],"on","Destabilize by the Bandit Camp @ "+k);fx+="next Winter: "+(tgt.s.name||tgt.s.tier)+"'s tax → camp";}
  else if(act==="Intercept Caravan"){hx.x.push("Trade Income goes to them "+tradeWhen(null));B.ic[tgt.p.id]={camp:k};whyAdd(B.ic[tgt.p.id],"on","Intercept Caravan by the Bandit Camp @ "+k);fx+=tradeWhen(tgt.p.name)+" Trade Income → camp";}
  else if(act==="Sabotage"){hx.x.push("Blocked");whyAdd(mapState().cells[tgt.k],"blocked","Sabotage by the Bandit Camp @ "+k);mapState().cells[tgt.k].blocked=true;mapState().cells[tgt.k].blockedT=tTurn();fx+=tgt.p.name+"'s "+(tgt.a?(tgt.a.label||"Army "+tgt.a.id):"Army")+" @ "+tgt.k+" gains Blocked";}
  else if(act==="Foster Rebellion"){hx.x.push("Bandit Camp of 10 Retinues in your Outlaw Country");B.foster.push({pid:String(tgt.p.id)});fx+="next Bandit Mechanics: 10-Retinue camp in "+tgt.p.name+"'s Outlaw Country";}
  // Passed: Extort CUNNING_EXTORT, as a player's Cunning action does (Dec 5 2026, designer; was Endorsed only); Endorsed: the action's
  // Extort instead. Rogue Network: a Bandit Cunning action that Passes Extorts more too
  const more=cunningExtortMore(),x0=oc==="Endorsed"?endorsedExtort(act):(+RC.CUNNING_EXTORT||0);
  if(x0||more){const x=x0+more,b=tgt.p.board,t=Math.min(x,Math.max(0,b.treasury||0)),lbl=oc+" "+act+(more?" + Rogue Network":"");
    const H=campDivert(k);hx.g=t;tGold(b,-t,"Extorted by Bandits ("+lbl+")"+(H?" → "+H.name:""));if(H)tGold(H.board,t,"Bandit Extort from "+tgt.p.name+" (camp @ "+k+")");else cp.gold=(cp.gold||0)+t;fx+=" · "+oc+": Extort "+t+(more?" (incl. "+more+" more)":"")+(H?" → "+H.name+" instead":"");
    if(t){const own=terrOwners()[k];D.players.forEach(h=>{if(!own||!own.has(String(h.id)))return;srcMatch(h.board,"syndicate_camp_extort").forEach(y=>{const take=Math.min(Math.floor(t/2),Math.max(0,+cp.gold||0));if(take){cp.gold-=take;tGold(h.board,take,y.n+": half of Bandit Extort");fx+=" · "+h.name+" "+y.n+" takes "+take+" from camp";}});});}}
  rec.fx=[fx];hitAdd(tgt.p,"b",act,hx);bLog(head+": "+fx,k);}
// Uprising (Dec 21 2026, designer): once per Year, the first Bandit Mechanics step that finds a player at PO_MIN (board.upYr = the
// Year it last fired). Its camp spawns at once and grows and acts in that step. Bandits off (Insurrection): no camp; one Army costs
// the Era's Army Supply (unmodified) or is Disbanded (a Treasury that can't pay Disbands it). Dec 23 2026 (designer): with Bandits
// on, only the camp (was both). Public Order immunity (Ossuary Crypt) covers either; Immune Uprising the camp. Was (Nov 26-27): re-arm above PO_MIN + UPRISING_CD cooldown, camps held to the next Spring.
// Army pick: AI seats pay to keep an Army they need (at war, Bandit threat, war chest wanted), else Disband the smallest; other
// seats pay when the Treasury covers it (the owner may Disband by hand instead).
function uprisingCheck(){const yr=+D.yearsGone||0;D.players.forEach(p=>{const B=p.board;if(!B||(B.po||0)>PO_MIN||poImmune(B)||B.upYr===yr)return;
  B.upYr=yr;B.uprising=tTurn();
  if(banOpt("bandits")&&!immuneUprising(p)){const n=poCamps(PO_MIN)*(poDoubled()[(POB(PO_MIN)||[])[0]]?2:1);bLog(p.name+": Uprising — "+n+" Bandit Camp"+(n>1?"s":""));
    for(let i=0;i<n;i++){if(!spawnOrPlace(p,BAN.campStart||10,"Uprising "+(i+1)+"/"+n))break;}}
  if(!banOpt("bandits"))poArmyCheck(p);});}
function poArmyCheck(p){const c=eraArmyCost(),B=p.board;if(c==null)return;
  const A=(B.armies||[]).slice();if(!A.length)return;const weak=A.sort((x,y)=>(+x.count||0)-(+y.count||0))[0],nm=weak.label||("Army "+weak.id);
  let pay=(+B.treasury||0)>=c;
  if(pay&&aiOn(p)){const war=D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war);
    pay=war||aiBanditThreat(p)>0.3||(typeof aiWarReserve==="function"&&aiWarReserve(p)>0);}
  const UN="Insurrection";   // the event (this path runs with Bandits off); the band itself is PO_BANDS[PO_MIN]
  if(pay){tGold(B,-c,UN+": "+SUPPLY()+" for "+nm);bLog(p.name+": "+UN+" — pays "+c+" "+SUPPLY()+" for "+nm+(aiOn(p)?"":" (or Disband an Army by hand)"));}
  else{aiDisband(p,weak);bLog(p.name+": "+UN+" — "+nm+" Disbanded");if(aiOn(p)&&typeof aiNote==="function")aiNote(p,UN+": Disband "+nm);}}
// each camp goes on an open Territory of their Outlaw Country, else on a new Territory they place (Nov 25 2026: never grows instead)
function uprisingSpawn(){D.players.forEach(p=>{const d=p.board.upDue;if(!d)return;delete p.board.upDue;const n=+d.n||0;
  for(let i=0;i<n;i++){if(!spawnOrPlace(p,BAN.campStart||10,"Uprising "+(i+1)+"/"+n))break;}});}
// Foster Rebellion's camp ({pid, by, n}): an open Territory of the target's Outlaw Country (outlaw_grows off), else a new Outlaw
// Country Territory near them. Dec 4 2026 (designer): placed the moment the action resolves; returns the hex or null.
function fosterPlace(x){const M=mapState(),p=D.players.find(q=>String(q.id)===String(x.pid));if(!p)return null;
  const fn=+x.n||10,t=banOpt("outlaw_grows")?fosterSpot(p):null;let k=null;
  if(!banOpt("outlaw_grows")){k=spawnCamp(p,fn,"Foster Rebellion");if(!k)bLog("Foster Rebellion: no open Outlaw Country for "+p.name);}   // no new Territory: an open one of theirs
  else if(t){M.outlaw[t]=true;bLog("Foster Rebellion: new Outlaw Country Territory @ "+t+" (near "+p.name+")",t);k=spawnCampAt(t,fn,"Foster Rebellion");}
  else bLog("Foster Rebellion: no legal Territory near "+p.name);
  if(k&&x.by)M.camps[k].by=x.by;return k;}
function runBanditMechanics(){if(!banOpt("bandits")){uprisingCheck();return;}   // Bandits off (cut toggle): only the Insurrection's Army clause
  const M=mapState(),B=BST(),sea=curSeason(),queued=B.foster.slice();
  const W=banWild();
  const spring=sea==="Spring",full=!spring||banOpt("spring_mechanics");
  // Dec 6 2026 (designer): a camp grows and acts the turn it enters. New camps are placed first — a Bandit Foster Rebellion's
  // camp, and in Spring the camps of every Uprising since last Spring — then every camp grows and acts.
  B.foster=B.foster.filter(x=>!queued.includes(x));
  queued.forEach(fosterPlace);
  if(spring&&!M.setupCamps)setupCamps();   // ERA_REWORK: the Setup camps arrive in Ascension's first Spring
  if(spring){
    // Spring (Nov 25 2026): each player gets one camp on an open Territory of their Outlaw Country; with none open, they place
    // a new Outlaw Country Territory instead (its camp comes the Spring after). Bandit options: spring_spawn off = no Spring
    // spawn; outlaw_grows off = no new Territory; spring_mechanics on = Spring then runs the full mechanics below.
    if(banOpt("spring_spawn")){
      D.players.forEach(p=>{if(spawnCamp(p,BAN.campStart||10,p.name+"'s Outlaw Country, Spring"))return;if(banOpt("outlaw_grows"))placeOutlaw(p,"Spring: no open Outlaw Country");});
      // Wild Outlaw Country (no owner): one camp per Wild zone on an open Territory; cleared Wild Territories don't come back
      if(W.spring_spawn!==false)Object.entries(wildZones()).forEach(([z,hx])=>{const free=hx.filter(k=>hexFree(k)&&!outlawOwners(k).length);
        if(free.length)spawnCampAt(free[Math.floor(Math.random()*free.length)],BAN.campStart||10,"Wild Outlaw Country, Spring");});}
    uprisingSpawn();}
  const mech=keys=>{growCamps(spring?keys.filter(k=>W.spring_growth!==false||!campWild(k)):keys,"");
    if(full)keys.forEach(k=>{const cp=M.camps[k];if(cp&&cp.n>=(BAN.cunningMin||10))banditAct(k);});};
  mech(Object.keys(M.camps));
  {const before=new Set(Object.keys(M.camps));uprisingCheck();mech(Object.keys(M.camps).filter(k=>!before.has(k)));}   // an Uprising's camp spawns at once, and grows and acts now
  if(full)banditMoves();}
// ---- Bandit Army Move (BANDIT_BEHAVIOR "Army Behavior"), after the mechanics: Battle (a player Army in range) >
// Pillage the richest player Settlement it can reach by a direct route (this Move, else March along that route toward it) >
// March toward the richest player Settlement, stopping short of Presence. Richest = most Holding Income (what Pillage
// Extorts). Direct route: one that Presence doesn't make longer — it slips between Presence, never goes around it.
// Ties: random (the Host may redo it).
function banditSpeed(cp){armBandits(cp);const a=banditArmy(cp),base=+((EQ.retinues[a.retinue||BANDIT_DEFAULT_RETINUE]||{}).speed)||0;
  const sm=/All Armies gain Speed\s*([+\-\u2212])\s?(\d+)/i.exec((SEAS[curSeason()]||{}).effect||"");return Math.max(0,base+(sm?(sm[1]==="+"?1:-1)*(+sm[2]):0));}
function banditAuraList(){const M=mapState(),RT=EQ.retinues||{},out=[],hexes=Object.keys(decodeGrid(M.grid).hex);
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(!cellPlayer(c))return;let r=0;
    if(c.type==="Army")r=presR();
    else{const cs=cellSett(k),s=cs.s;r=s&&settUnbuilt(s)?0:presRof(cs.p||cellPlayer(c));}
    if(r>0)presHexes(k).forEach(q=>out.push({k:q,grp:k,set:new Set(hexes.filter(h=>hexDist(hk(q),hk(h))<=r))}));});   // grp: lifted together
  return out;}
// cheapest cost to each hex; Presence blocks (the start's own auras and the lifted target's excepted), Water: one hex then land
function banditRun(k0,speed,AU,lift){const M=mapState(),V=decodeGrid(M.grid),best={},Q=[[0,k0,0]],reach={},key=(k,w)=>k+"|"+w;best[key(k0,0)]=0;
  const off=i=>lift instanceof Set?lift.has(i):i===lift,blocked=h=>AU.some((o,i)=>!off(i)&&!o.set.has(k0)&&o.set.has(h));
  while(Q.length){Q.sort((x,y)=>x[0]-y[0]);const [d,k,w]=Q.shift();if(d>best[key(k,w)])continue;
    if(k!==k0&&w!==1&&(reach[k]===undefined||reach[k]>d))reach[k]=d;if(w===2)continue;
    hexNb(k).forEach(nk=>{const h=V.hex[nk];if(!h||terrBlocked(h.t)||blocked(nk))return;
      const water=terrWaterStop(h.t),nd=d+1+terrPen(h.t);if(nd>speed)return;let nw;if(w===1){if(water)return;nw=2;}else nw=water?1:0;
      const kk=key(nk,nw);if(best[kk]===undefined||nd<best[kk]){best[kk]=nd;Q.push([nd,nk,nw]);}});}
  return reach;}
// Presence-free cost over the whole map (terrain counts; Presence and the Water stop don't): from k, or with rev, to k
function banditFlow(k,rev){const V=decodeGrid(mapState().grid),d={[k]:0},Q=[[0,k]];
  while(Q.length){Q.sort((x,y)=>x[0]-y[0]);const [c,h]=Q.shift();if(c>d[h])continue;const into=1+terrPen(V.hex[h].t);
    hexNb(h).forEach(n=>{const x=V.hex[n];if(!x||terrBlocked(x.t))return;const nc=c+(rev?into:1+terrPen(x.t));if(d[n]===undefined||nc<d[n]){d[n]=nc;Q.push([nc,n]);}});}
  return d;}
function moveCamp(k0,k1){const M=mapState();if(k0===k1||!M.camps[k0])return;M.camps[k1]=M.camps[k0];delete M.camps[k0];delete M.camps[k1].sackTarget;}
// A camp at BANDIT_ARMY_THRESHOLD sends out a Bandit Army of that size; the camp stays on its Territory, emptied and marked out
// (no growth, no second Army, no spawn there). An Army already out just moves. After each Battle or Siege it returns (banditReturn).
function moveBandit(k0,k1){const M=mapState(),cp=M.camps[k0];if(!cp||k0===k1)return;
  mlogMove("b:"+k1,null,[k0,k1]);
  if(cp.home){moveCamp(k0,k1);return;}
  const uid=cp.uid||("b"+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36));
  M.camps[k1]=Object.assign({},cp,{uid,home:k0,gold:0});delete M.camps[k1].out;
  M.camps[k0]={n:0,gold:+cp.gold||0,out:uid};if(cp.wild)M.camps[k0].wild=cp.wild;
  bLog("camp @ "+k0+" sends out a Bandit Army of "+cp.n+" → "+k1,k1);}
// the Army at k goes home: its Retinues and Treasury fold back into its camp, which re-musters from there.
// (A camp whose Army is out can't be attacked — engageTargets skips it; if its Army is destroyed, it stays and re-musters.)
function banditReturn(k){const M=mapState(),a=M.camps[k];if(!a||!a.home)return;const h=M.camps[a.home],cap=BAN.armyThreshold||25;
  if(h&&h.out===a.uid){h.n=Math.min(cap,(+h.n||0)+(+a.n||0));h.gold=(+h.gold||0)+(+a.gold||0);delete h.out;delete M.camps[k];bLog("Bandit Army returns to its camp @ "+a.home+" ("+h.n+")",a.home);}
  else if(!h&&hexFree(a.home)){const c=Object.assign({},a);delete c.home;delete c.uid;delete c.sackTarget;M.camps[a.home]=c;delete M.camps[k];bLog("Bandit Army re-founds its camp @ "+a.home,a.home);}
  else{delete a.home;bLog("Bandit Army @ "+k+" has no camp to return to: it camps where it stands",k);}
  D.bqueue=bq().filter(o=>![o.A,o.B].some(s=>s&&s.kind==="bandit"&&String(s.camp)===String(k)));}
// the Siege Timer a Lay Siege on q's Settlement s would start: att = the besieging player (their own Siege Timer modifiers), null = none
function siegeTimerVs(q,s,att){const keep=D.siege;D.siege={tp:q.id,sid:s.id,mode:"Lay Siege",army:armiesInside(q,s).length>0,att:0,def:0,by:att?att.id:null};
  let r=null;try{r=siegeCalc({att:att||null});}finally{D.siege=keep;}return r;}
function banditSiegeTimer(q,s){const keep=D.siege;D.siege={tp:q.id,sid:s.id,mode:"Lay Siege",army:armiesInside(q,s).length>0,att:0,def:0,by:null};
  let n=1;try{n=siegeCalc({att:null}).total;}finally{D.siege=keep;}return n;}
// Bandit Armies on the map (camps at the Army threshold): the hexes, e.g. for Sabotage targets
function banditArmyKeys(){const M=mapState(),thr=BAN.armyThreshold||25;return Object.keys(M.camps||{}).filter(k=>banArmyAt(M.camps[k].n));}
function banditMoves(){const M=mapState();if(!M.grid)return;
  banditArmyKeys().forEach(k0=>{const cp=M.camps[k0];if(!cp)return;
    if(cp.blocked){cp.blockOn=String(tTurn());delete cp.blockedT;bLog("Bandit Army @ "+k0+": its Move fails (Blocked)",k0);return;}
    if(cp.uid&&realmTimers().some(t=>t.kind==="siege"&&t.bandit===cp.uid)){bLog("Bandit Army @ "+k0+" holds its Siege",k0);return;}
    if(bq().some(o=>[o.A,o.B].some(sd=>sd&&sd.kind==="bandit"&&sd.camp===k0))){bLog("Bandit Army @ "+k0+" is in a queued Battle",k0);return;}
    const AU=banditAuraList(),sp=banditSpeed(cp),V=decodeGrid(M.grid),free=h=>!!V.hex[h]&&!M.cells[h]&&!M.camps[h]&&!M.wards[h];
    const inAura=(h,lift)=>AU.some((o,i)=>!(lift instanceof Set?lift.has(i):i===lift)&&o.set.has(h));
    const reach0=banditRun(k0,sp,AU,-1),rFree=banditRun(k0,sp,[],-1);
    // "Bandit Camps and Armies in your Reach don't target you…" (Outlaw Rookery): standing in such a player's
    // Province, this Army skips their pieces and takes any other target in reach at random, not the nearest
    const NK=banditSpared(k0,true),spare=t=>!NK.some(q=>sameP(q,t.p));
    const pick=L=>{if(!L.length)return null;const m=Math.min(...L.map(x=>x.cost)),T=NK.length?L:L.filter(x=>x.cost===m),c=T[Math.floor(Math.random()*T.length)];c.tie=T.length>1;return c;};
    const reachOf=tk=>{const G=new Set(AU.map((o,i)=>o.grp===tk?i:-1).filter(i=>i>=0)),li=G.size?G:-1,R0=li===-1?reach0:banditRun(k0,sp,AU,li),out=[];
      if(hexDist(hk(k0),hk(tk))===1)out.push({end:k0,cost:0});
      hexNb(tk).forEach(h=>{if(R0[h]!==undefined&&free(h)&&!inAura(h,li))out.push({end:h,cost:R0[h]});});
      return out.sort((a,b)=>a.cost-b.cost)[0]||null;};
    const armies=Object.keys(M.cells).filter(k=>M.cells[k].type==="Army"&&cellPlayer(M.cells[k])&&cellArmy(k).a&&(+cellArmy(k).a.count||0)>0).map(k=>({k,p:cellPlayer(M.cells[k]),a:cellArmy(k).a})).filter(spare);   // no Retinues: nothing to fight
    const pillaged=new Set(Object.values(M.camps).filter(c=>c!==cp&&c.pillage).map(c=>c.pillage.tp+":"+c.pillage.sid));   // one Bandit pillager per Settlement
    const settsAll=Object.keys(M.cells).filter(k=>M.cells[k].type!=="Army"&&cellPlayer(M.cells[k])).map(k=>Object.assign({k},cellSett(k))).filter(t=>t.s&&!settUnbuilt(t.s)&&t.s.tier!=="Hamlet"&&!siegeOn(t.p.id,t.s.id)).filter(spare);
    const setts=settsAll.filter(t=>!pillaged.has(String(t.p.id)+":"+String(t.s.id)));
    const inc=t=>settEcon(t.p,t.s).pillageBase||0;
    const rich=L=>{if(!L.length)return null;const m=Math.max(...L.map(inc)),T=NK.length?L:L.filter(x=>inc(x)===m),c=T[Math.floor(Math.random()*T.length)];c.tie=T.length>1;return c;};
    const inReach=L=>L.map(t=>{const r=reachOf(t.k);return r?Object.assign({},t,r):null;}).filter(Boolean);
    const keepPillage=()=>{if(!cp.pillage)return false;const q=pById(cp.pillage.tp),s=q&&settById(q,cp.pillage.sid),sk_=s&&settHex(q,s);
      if(sk_&&hexDist(hk(k0),hk(sk_))<=1){bLog("Bandit Army @ "+k0+" keeps Pillaging "+q.name+"'s "+(s.name||s.tier),k0);return true;}delete cp.pillage;return false;};
    // March toward tgt: as far as it can along a direct route (a hex on a Presence-free shortest path that it reaches without
    // going around Presence), nearest the straight line; where Presence closes that route, it stops short of it
    const march=tgt=>{if(!tgt){bLog("Bandit Army @ "+k0+": no target",k0);return;}
      const TO=banditFlow(tgt.k,true),FR=banditFlow(k0,false),line=TO[k0],nm=tgt.p.name+"'s "+(tgt.s.name||tgt.s.tier);
      const xy=k=>{const [c,r_]=hk(k);return [c*1.5,(r_+(c%2?0.5:0))*1.7320508];},[ax,ay]=xy(k0),[bx,by]=xy(tgt.k),len=Math.hypot(bx-ax,by-ay)||1;
      const off=k=>{const [x,y]=xy(k);return Math.abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/len;};   // distance from the straight line
      let best=null;if(line!==undefined)Object.keys(reach0).forEach(h=>{if(!free(h)||inAura(h,-1)||reach0[h]!==rFree[h]||FR[h]+TO[h]!==line)return;
        const o=off(h);if(!best||TO[h]<best.d||(TO[h]===best.d&&(o<best.o-1e-9||(Math.abs(o-best.o)<1e-9&&reach0[h]<best.c))))best={h,d:TO[h],o,c:reach0[h]};});
      if(!best){bLog("Bandit Army @ "+k0+": March toward "+nm+" @ "+tgt.k+" — Presence closes the direct route",k0);return;}
      moveBandit(k0,best.h);bLog("Bandit Army "+k0+" → "+best.h+": March toward "+nm+" @ "+tgt.k+(tgt.tie?" · tie broken at random":""),best.h);};
    const doPillage=sg=>{moveBandit(k0,sg.end);const ac=M.camps[sg.end]||cp;ac.pillage={tp:String(sg.p.id),sid:sg.s.id};hitAdd(sg.p,"b","Pillage",hitSett(sg.p,sg.s));whyEnd(ac,"pillage");whyAdd(ac,"pillage","a Bandit Army @ "+sg.end+" began to Pillage");
      bLog("Bandit Army "+(sg.end===k0?"@ "+k0:k0+" → "+sg.end)+": Pillages "+sg.p.name+"'s "+(sg.s.name||sg.s.tier)+(sg.tie?" · tie broken at random":""),sg.end);};
    const doBattle=sk=>{moveBandit(k0,sk.end);bqAdd({kind:"battle",A:{kind:"bandit",camp:sk.end},B:{pid:String(sk.p.id),aid:String(sk.a.id)},seize:"A",src:"Bandit Army"});
      bLog("Bandit Army "+(sk.end===k0?"@ "+k0:k0+" → "+sk.end)+": Battle vs "+sk.p.name+"'s "+(sk.a.label||("Army "+sk.a.id))+" (Battle queued)"+(sk.tie?" · tie broken at random":""),sk.end);};
    // Hardcore (BANDIT_BEHAVIOR "Hardcore Army Behavior"): Pillage the richest Settlement (the closest of them) when it's within
    // this Move; if not, Battle the closest Army in range > Lay Siege to the closest Settlement in range > March toward it
    if(hardcore()){if(keepPillage())return;
      const richest=L=>{if(!L.length)return null;const m=Math.max(...L.map(inc));return pick(NK.length?L:L.filter(x=>inc(x)===m));};
      const top=richest(setts.map(t=>Object.assign({},t,{cost:hexDist(hk(k0),hk(t.k))}))),pr=top&&reachOf(top.k);
      if(pr){doPillage(Object.assign({},top,pr));return;}
      const ba=pick(inReach(armies));if(ba){doBattle(ba);return;}
      const sg=pick(inReach(settsAll));
      if(sg){moveBandit(k0,sg.end);const ac=M.camps[sg.end]||cp;ac.uid=ac.uid||("b"+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36));const n=banditSiegeTimer(sg.p,sg.s);
        realmTimers().push({type:"Siege Timer",kind:"siege",tp:sg.p.id,sid:sg.s.id,by:null,aid:null,bandit:ac.uid,label:"Bandits → "+sg.p.name+" · "+(sg.s.name||sg.s.tier),n,why:{on:"Lay Siege by a Bandit Army, Siege Timer "+n+" · "+whenTxt()}});hitAdd(sg.p,"b","Lay Siege",Object.assign(hitSett(sg.p,sg.s),{x:["Siege Timer "+n]}));
        bLog("Bandit Army "+(sg.end===k0?"@ "+k0:k0+" → "+sg.end)+": Lay Siege to "+sg.p.name+"'s "+(sg.s.name||sg.s.tier)+" · Siege Timer "+n+(sg.tie?" · tie broken at random":""),sg.end);return;}
      if(campWild(k0)&&banWild().march===false){bLog("Wild Bandit Army @ "+k0+": nothing in range — holds",k0);return;}
      march(top);return;}
    const sk=pick(inReach(armies));
    if(sk){doBattle(sk);return;}
    // already Pillaging a Settlement it still stands beside: it stays (no Battle in range)
    if(keepPillage())return;
    // Pillage (in place of Lay Siege): the richest Settlement it can reach by a direct route at all — the cheapest way to a hex
    // beside it costs no more than with no Presence on the map (its own Presence is passed, as for Lay Siege). In range this
    // Move: end beside it; each Empire Phase it Extorts that Settlement's Holding Income. Otherwise it Marches along that route.
    const fAll=banditRun(k0,Infinity,[],-1);
    const directOf=tk=>{const G=new Set(AU.map((o,i)=>o.grp===tk?i:-1).filter(i=>i>=0)),li=G.size?G:-1,R=banditRun(k0,Infinity,AU,li),out=[];
      if(hexDist(hk(k0),hk(tk))===1)out.push({end:k0,cost:0});
      hexNb(tk).forEach(h=>{if(R[h]!==undefined&&free(h)&&!inAura(h,li)&&R[h]===fAll[h])out.push({end:h,cost:R[h]});});
      return out.sort((a,b)=>a.cost-b.cost)[0]||null;};
    const sg=rich(setts.map(t=>{const r=directOf(t.k);return r?Object.assign({},t,r):null;}).filter(Boolean));
    if(sg&&sg.cost<=sp){doPillage(sg);return;}
    if(campWild(k0)&&banWild().march===false){bLog("Wild Bandit Army @ "+k0+": nothing in range — holds",k0);return;}
    // March toward that Settlement, or with none, the richest Settlement
    march(sg||rich(setts.slice()));});}
// a Destabilize / Intercept Caravan still has someone to collect it: a player, or a Bandit Camp still on the map
function skimLive(x){return !!x&&(x.by!=null||(x.camp!=null&&!!mapState().camps[x.camp]));}
// several Destabilizes on one Settlement (Dec 17 2026, designer): the first is the entry itself, later ones in .alt (in order); in Winter the
// claim with the highest Cunning collects, a tie the earliest. A Bandit Camp has no Cunning (0), so any player's claim comes first
function destClaims(x){return [x].concat((x&&x.alt)||[]).filter(skimLive);}
function destCun(c){const p=c.by!=null?pById(c.by):null;return p?(+((p.board.domains||{}).Cunning)||0):0;}
function destPick(x){const L=destClaims(x).map((c,i)=>({c,i,v:destCun(c)}));if(!L.length)return null;L.sort((a,b)=>b.v-a.v||a.i-b.i);return L[0].c;}
function destWho(c){const p=c&&c.by!=null?pById(c.by):null;return p?p.name:c&&c.camp!=null?"the camp @ "+c.camp:"?";}
// Black Hold ("In Winter, Destabilize each bordering player's closest Settlement"; Dec 23 2026, designer: was every
// Settlement within Reach): the holder that takes q's Settlement s, or null. The Settlement itself needn't be in the holder's Reach.
// Closest = to any Settlement of the holder; a tie goes to the higher tax.
let BH_O={own:null,m:{}};   // each holder's bordering players (bordersOf), for the current reachOwners map: winterTax runs often
function bhBorders(h,q){const T=terrOwners();if(BH_O.own!==T)BH_O={own:T,m:{}};const k=String(h.id);if(!BH_O.m[k])BH_O.m[k]=bordersOf(h);return BH_O.m[k].some(x=>sameP(x,q));}
// Not stored in B.dest: winterTax leaves that tax out of q's income and banditSkims pays it to the holder in Winter; a Settlement
// already Destabilized this Winter (B.dest) isn't drained again
let BH_C={key:null,L:[]};   // the holders, cached on each board's placed / infra counts and the turn (winterTax runs often)
function bhHolders(){const key=tTurn()+"|"+D.players.map(p=>(p.board.placed||[]).length+"."+Object.keys(p.board.infra||{}).length+"."+(p.board.faction||"")).join(",");
  if(BH_C.key!==key)BH_C={key,L:D.players.filter(p=>srcMatch(p.board,"bh_drain").length)};return BH_C.L;}
function bhPick(h,q){if(!bhBorders(h,q))return null;const tax=s=>settUnbuilt(s)?0:+(((DATA.settlements||{})[s.tier]||{}).tax_income)||0,mine=(h.board.settlements||[]).filter(s=>!settUnbuilt(s)).map(s=>settHex(h,s)).filter(Boolean).map(hk);let best=null;
  (q.board.settlements||[]).forEach(s=>{const k=tax(s)>0&&settHex(q,s);if(!k)return;const d=Math.min(...mine.map(m=>hexDist(m,hk(k)))),t=tax(s);if(!best||d<best.d||(d===best.d&&t>best.t))best={s,d,t};});return best?best.s:null;}
function blackHoldBy(q,s){const H=bhHolders();if(!H.length||!q||!s||!mapState().grid)return null;return H.find(p=>{if(sameP(p,q))return false;const x=bhPick(p,q);return !!x&&String(x.id)===String(s.id);})||null;}
// gold diverted by Destabilize / Intercept Caravan, measured before income and credited after.
// A Bandit Camp destroyed before it collects takes nothing: its Destabilize / Intercept Caravan lapses and the player keeps the gold.
function banditSkims(){const B=BST(),out=[],w=curSeason()==="Winter";
  Object.keys(B.dest).forEach(key=>{if(!destClaims(B.dest[key]).length){bLog("Destabilize lapses: its Bandit Camp @ "+B.dest[key].camp+" is gone");delete B.dest[key];}});
  Object.keys(B.ic).forEach(key=>{if(!skimLive(B.ic[key])){bLog("Intercept Caravan lapses: its Bandit Camp @ "+B.ic[key].camp+" is gone");delete B.ic[key];}});
  if(w)Object.keys(B.dest).forEach(key=>{const [pid,sid]=key.split(":"),p=D.players.find(q=>String(q.id)===pid),s=p&&(p.board.settlements||[]).find(x=>String(x.id)===sid);
    const w=destPick(B.dest[key])||B.dest[key],n=destClaims(B.dest[key]).length;
    out.push({kind:"dest",key,camp:w.camp,by:w.by,p,amt:(p&&s)?settTax(p.board,s):0,what:(s?(s.name||s.tier)+" tax":"tax")+(n>1?" (highest Cunning of "+n+" Destabilizes)":"")});});
  if(w)D.players.forEach(q=>(q.board.settlements||[]).forEach(s=>{const key=q.id+":"+s.id;if(B.dest[key])return;const h=blackHoldBy(q,s);
    if(h)out.push({kind:"dest",key,by:h.id,p:q,amt:settTax(q.board,s),what:(s.name||s.tier)+" tax (Black Hold)"});}));
  // no Trade Income that turn → Extort INTERCEPT_EXTORT_PER_CRAFT × the target's Craft instead
  const E=seasonEcon(),hp=hostP(),icT=E?(curSeason()===E.trade_season?D.players.filter(q=>B.ic[q.id]):[]):(hp&&B.ic[hp.id]?[hp]:[]);   // seasonal: every intercepted player, in trade_season
  icT.forEach(h=>{const t=tradeRaw(h.board),pc=+((DATA.rulesConst||{}).INTERCEPT_EXTORT_PER_CRAFT)||0,cr=boardMetrics(h.board).craft||0;
    out.push(t.total||!pc?{kind:"ic",key:String(h.id),camp:B.ic[h.id].camp,by:B.ic[h.id].by,p:h,amt:t.total,what:"Trade Income"}
      :{kind:"ic",ext:true,key:String(h.id),camp:B.ic[h.id].camp,by:B.ic[h.id].by,p:h,amt:pc*cr,what:"no Trade Income · Extort "+pc+" × Craft "+cr});});
  return out;}
// "Each Empire Phase, Extort the whole Treasury of every Bandit Camp in your Reach" (Outlaw Rookery), in the
// Extort step after Pillage and the diverted gold; a camp whose Army is out keeps its Treasury at home, so it counts
function provinceCampExtort(){const M=mapState(),out=[];if(!M.grid)return out;
  D.players.forEach(p=>srcMatch(p.board,"province_camp_extort").filter(x=>inSeasonOK(x.m[0])).forEach(x=>{const pv=provinceOf(p);
    Object.keys(M.camps||{}).forEach(k=>{const cp=M.camps[k];if(cp.home||!pv.has(k)||!(+cp.gold>0))return;
      const t=extortGold({camp:cp,name:"Bandits"},{b:p.board},cp.gold,x.n+": camp @ "+k);if(t)out.push(p.name+" extorts "+t.toLocaleString()+" from the Bandit Camp @ "+k+" ("+x.n+")");});}));
  return out;}
function creditSkims(L){const M=mapState(),B=BST(),out=[];L.forEach(x=>{const by=x.by!=null?pById(x.by):null,cp=by?null:M.camps[x.camp];
  if(x.ext){if(x.p)x.amt=extortGold({b:x.p.board},by?{b:by.board}:cp?{camp:cp}:null,x.amt,"Intercept Caravan");}
  else if(x.p&&x.amt>0)hitAdd(x.p,by||"b",x.kind==="dest"?"+Tax":"+Trade",x.kind==="dest"?{obj:String(x.what).replace(/ tax\b.*$/,""),g:x.amt}:{g:x.amt});
  if(x.ext);else if(by)tGold(by.board,x.amt,(x.kind==="dest"?"Destabilize":"Intercept Caravan")+": "+(x.p?x.p.name+" · ":"")+x.what);else if(cp)cp.gold=(cp.gold||0)+x.amt;
  const line=(x.kind==="dest"?"Destabilize":"Intercept Caravan")+": "+(x.p?x.p.name:"?")+"'s "+x.what+" "+x.amt+(by?" → "+by.name:cp?" → camp @ "+x.camp:" (camp gone)");
  if(by)out.push(line);else bLog(line);
  if(x.kind==="dest")delete B.dest[x.key];else delete B.ic[x.key];});return out;}
const STAND_INF={Untested:1,Rising:2,Established:3,Sovereign:4};
function envoyOutcome(net){const T=BAN.outcomeThresh||{};
  if(T.Condemned!=null&&net<=T.Condemned)return "Condemned";
  if(T.Failed!=null&&net<=T.Failed)return "Failed";
  if(T.Endorsed!=null&&net>=T.Endorsed)return "Endorsed";
  return "Passed";}
function banditCunningHTML(k,cp){
  const cv=banditDomain(cp.n),st=domBand(cv),inf=STAND_INF[st]||1,mod=+cp.cmod||0,net=inf+mod,oc=envoyOutcome(net);
  const col=oc==="Condemned"||oc==="Failed"?"var(--upkeep)":"var(--income)";
  const O=BAN.cunningOutcomes||{},A=BAN.cunningActions||{},tbl=BAN.cunningTable||[],canRoll=cp.n>=(BAN.cunningMin||10);
  const act=cp.croll?dieLookup(tbl,cp.croll):null;
  let h='<div class="bcun"><div class="bcrow"><span><b>Cunning</b> '+cv+' · '+st+'</span><span>Influence '+inf+'</span>'+
    '<span>mod <input class="bcm" data-k="'+k+'" type="number" value="'+mod+'" style="width:48px"></span>'+
    '<span>net <b>'+net+'</b> → <b style="color:'+col+'">'+oc+'</b></span></div>';
  if(O[oc.toLowerCase()])h+='<div class="note">'+esc(oc)+': '+esc(O[oc.toLowerCase()])+'</div>';
  h+='<table class="dtable ttab" style="margin-top:4px"><thead><tr><th>d'+(BAN.faces||10)+'</th><th>Action</th><th>Effect</th></tr></thead><tbody>'+
    tbl.map(([lo,hi,a])=>{const on=cp.croll&&cp.croll>=lo&&cp.croll<=hi;
      return '<tr'+(on?' class="broll"':'')+'><td>'+(lo===hi?lo:lo+'–'+hi)+'</td><td>'+esc(a)+'</td><td>'+esc((A[a]||{}).effect||'')+(on&&oc==="Endorsed"&&(A[a]||{}).endorsed?' <b>Endorsed:</b> '+esc(A[a].endorsed):'')+'</td></tr>';}).join('')+'</tbody></table>';
  h+='<div class="bcrow" style="margin-top:4px">'+(canRoll?'<button class="bcr" data-k="'+k+'" data-r="cunning">roll d'+(BAN.faces||10)+'</button>':'<span class="note">'+(BAN.cunningMin||10)+'+ retinues to roll</span>')+
    '<span>rolled <input class="bcv" data-k="'+k+'" type="number" min="1" max="'+(BAN.faces||10)+'" value="'+(cp.croll||'')+'" style="width:48px"'+(canRoll?'':' disabled')+'></span>'+
    (act?'<span>→ <b>'+esc(act)+'</b></span>':'')+'</div></div>';
  return h;
}
function dieLookup(tbl,v){const x=(tbl||[]).find(([lo,hi])=>v>=lo&&v<=hi);return x?x[2]:"?";}
// battle tiles -> the map terrain they are drawn from (per the table's own "Map" column)
const BT_KIND={"Hill":"hill","Grassland":"plains","Forest":"forest","Wetlands":"wetland","Tundra":"tundra","Mountains":"mountain","Water":"water"};
function terrainTablesHTML(PAL){
  const T=TREF.terrain||{},MV=TREF.movement||{},X=TREF.tactical||{};
  const sw=(c,hill,kind)=>RS?tSwatch(hill?'hill':kind,hill?tLighten(c,1.16):c):'<i class="tsw" style="background:'+c+(hill?';filter:brightness(1.16)':'')+'"></i>';
  const fx=v=>Array.isArray(v)?v.join(' '):(v||'—');
  let h='<div class="ttwrap"><div class="tot"><h3 style="font-size:13px">Terrain'+(PAL.label?' <span class="note">· '+esc(PAL.label)+' climate</span>':'')+'</h3><table class="dtable ttab"><thead><tr><th>Terrain</th><th>Effect</th><th>Raw Materials</th></tr></thead><tbody>';
  Object.keys(RULE_NAME).forEach(k=>{const nm=RULE_NAME[k],e=T[nm]||{};
    h+='<tr><td>'+sw(PAL[k],0,k)+esc(nm)+'</td><td>'+esc(fx(e.Effect))+'</td><td>'+esc((e["Raw Materials"]||[]).join(", ")||'—')+'</td></tr>';});
  if(T.Hill)h+='<tr><td>'+sw(PAL.plains,1,'plains')+'Hill</td><td>'+esc(fx(T.Hill.Effect))+'</td><td>—</td></tr>';
  h+='</tbody></table></div>';
  if(Object.keys(MV).length)h+='<div class="tot"><h3 style="font-size:13px">Movement</h3><table class="dtable ttab"><thead><tr><th>Source</th><th>Effect</th></tr></thead><tbody>'+
    Object.keys(MV).map(k=>'<tr><td>'+esc(k)+'</td><td>'+esc(fx((MV[k]||{}).Effect))+'</td></tr>').join('')+'</tbody></table></div>';
  // battle tiles: pixel hex (map fill + scattered sprites) when the sprites are loaded, else the glyph swatch
  const bsw=kd=>{const hill=kd==='hill',c=PAL[hill?'plains':kd];if(!c)return '';return SPR&&SCAT[kd]?pxSwatch(kd,hill?tLighten(c,1.16):c,46):RS?sw(c,hill,kd):'';};
  if(Object.keys(X).length){h+='<div class="tot"><h3 style="font-size:13px">Battle terrain</h3><table class="dtable ttab"><thead><tr><th>Tile</th><th>Map</th><th>Effect</th></tr></thead><tbody>'+
    Object.keys(X).map(k=>'<tr><td>'+(BT_KIND[k]?bsw(BT_KIND[k]):'')+esc(k)+'</td><td>'+esc(X[k].identify||'')+'</td><td>'+esc(X[k].effect||'')+'</td></tr>').join('')+'</tbody></table>';
    if((TREF.tacticalGlobal||[]).length)h+='<div class="note" style="margin-top:4px">'+TREF.tacticalGlobal.map(esc).join(' ')+'</div>';h+='</div>';}
  return h+'</div>';
}
// Map tools (Table, collapsible) + Bandits panel; per-device open state
let MTOOLS_OPEN=true,BPANEL_OPEN=false;
try{MTOOLS_OPEN=localStorage.getItem("renown_mtools")!=="0";BPANEL_OPEN=localStorage.getItem("renown_bpanel")==="1";}catch(e){}
document.addEventListener("click",e=>{const a=e.target.closest("#tMapTools > summary");if(a){MTOOLS_OPEN=!a.parentElement.open;try{localStorage.setItem("renown_mtools",MTOOLS_OPEN?"1":"0");}catch(_){}}
  const b=e.target.closest("#tBandits > summary");if(b){BPANEL_OPEN=!b.parentElement.open;try{localStorage.setItem("renown_bpanel",BPANEL_OPEN?"1":"0");}catch(_){}}});
function mapToolsHTML(){const M=mapState(),g=M.grid;
  const tools=["Select"].concat(PLACE_TOOLS);
  const p=D.players[D.active];
  const np=D.players.length>=2?Math.min(7,D.players.length):4,def=BOARD_SIZE[np]||BOARD_SIZE[6];
  const setupOpen=MAPSETUP_OPEN===null?!g:MAPSETUP_OPEN,bad=mapLinkBad();
  let h='<details class="tot" id="tMapTools"'+(MTOOLS_OPEN?' open':'')+'><summary><b style="font-size:13px">Map</b> <span class="note">— '+
    (g?esc(g.preset)+' · seed '+g.seed+' · '+gridSize(g):'no terrain loaded')+' · tool '+esc(mtool)+'</span>'+(bad?' <b class="note" style="color:var(--upkeep)">'+bad+' unlinked</b>':'')+'</summary>';
  h+='<details class="msetup" id="mSetup"'+(setupOpen?' open':'')+'><summary><b>Map setup</b> <span class="note">— '+
    (g?esc(g.preset)+' · seed '+g.seed+' · '+g.players+' players · '+gridSize(g):'no terrain loaded')+'</span></summary><div class="mtoolbar">'+
    (MG?'<select id="mPreset">'+mapOptions(g)+'</select>'+
      ' seed <input id="mSeedN" type="number" value="'+esc(g?g.seed:(M.seed||Math.floor(Math.random()*100000)))+'" style="width:80px">'+
      ' players <input id="mPl" type="number" min="2" max="7" value="'+(g?g.players:np)+'" style="width:46px">'+
      ' size <input id="mW" type="number" value="'+(g?g.width:def[0])+'" style="width:46px">×<input id="mH" type="number" value="'+(g?g.height:def[1])+'" style="width:46px">'+
      ' <select id="mShape" aria-label="Map shape"><option value="">rectangle</option>'+(MG.SHAPES||[]).map(x=>'<option'+(g&&g.shape===x?' selected':'')+'>'+x+'</option>').join('')+'</select>'+
      ' <button id="mGen">generate</button>':'<span class="note">map generator not bundled — JSON import only</span>')+
    ' <input id="mCode" placeholder="Region/seed/players[/WxH][/shape]" style="width:210px" value="'+esc(seedCode(g))+'"><button id="mCodeGo">load code</button>'+
    ' <button id="mImp">import map JSON</button><input type="file" id="mFile" accept="application/json" style="display:none">'+
    '</div>'+(g?'<div class="note" style="margin:0 0 6px">generator '+esc(g.generator||'?')+' · climate '+esc(mapPal(g).label||mapClimate(g))+'</div>':'')+'</details>';
  h+='<div class="mtoolbar"><span class="note">tool '+esc(mtool)+' · placing as</span> '+pTok(mapAsP(),12)+' '+esc(mapAsP().name)+
    (RES_SHOWN?' <label class="note"><input type="checkbox" id="mRes"'+(resShown()?' checked':'')+'> resources</label>':'')+
    ' <label class="note"><input type="checkbox" id="mReach"'+(M.showReach!==false?' checked':'')+'> reach borders</label>'+
    ' <label class="note"><input type="checkbox" id="mBorders"'+(bordersOn()?' checked':'')+'> one player per Territory (optional rule)</label>'+
    ' <label class="note"><input type="checkbox" id="mSPlates"'+(M.showSPlates!==false?' checked':'')+'> settlement plates</label>'+
    ' <label class="note"><input type="checkbox" id="mTrace"'+(M.showTrace!==false?' checked':'')+'> moves and Battles</label>'+
    ' <label class="note"><input type="checkbox" id="mStarts"'+(M.showStarts?' checked':'')+'> suggested settlement spots</label>'+
    (RES_SHOWN?' <label class="note"><input type="checkbox" id="mNodes"'+(nodesMode()?' checked':'')+'> Reach check uses resource nodes</label>':'')+
    ' <button id="mClear">clear markers</button>'+
    ' <span class="mapzoom" style="display:inline-flex;margin:0"><button data-mz="-1" title="zoom out">−</button><button data-mz="1" title="zoom in">+</button><button data-mz="fit"'+(MAPZ.fit?' class="on"':'')+'>fit</button><button id="tbWide" data-nav="1" title="table across the whole width; phase, log and panel below"'+(TB_WIDE?' class="on"':'')+'>wide</button><span class="note">'+(MAPZ.fit?"fit":Math.round(MAPZ.z*100)+"%")+'</span></span></div>';
  const rep=outlawReport(M);
  h+='<div class="tmrow"><div class="tot"><h3 style="font-size:13px">Outlaw Country</h3>'+
    '<div class="note">'+(BAN.outlawStart?BAN.outlawStart+' per player at setup, within range 1 of each other, range '+BAN.outlawBuffer+'+ from any Settlement.':'')+'</div>'+
    '<div style="margin-top:4px">'+(Object.keys(rep.by).length?Object.keys(rep.by).map(rg=>'<span class="badge tier">region '+esc(rg)+': '+rep.by[rg]+'</span>').join(' '):'<span class="note">none marked</span>')+'</div>'+
    (rep.warn.length?'<div class="note" style="color:var(--upkeep);margin-top:4px">'+rep.warn.slice(0,6).map(esc).join('<br>')+'</div>':'')+'</div>'+
    '<div class="tot"><h3 style="font-size:13px">Map ↔ board</h3>'+mapLinksHTML()+'</div></div>'+
    '<div class="note" style="margin:6px 0 0">Terrain, movement and battle-terrain tables are in <a href="#" data-goto="reference#refTerrain">Reference ▸</a></div></details>';
  return h;}
function banditPanelHTML(){const M=mapState(),era=currentEra(),camps=Object.keys(M.camps);
  let c='<details id="tBandits" style="margin-top:4px"'+(BPANEL_OPEN?' open':'')+'><summary class="note" style="cursor:pointer"><b>Camps ('+camps.length+')</b> · Era '+esc(era)+'</summary>'+
    '<div class="note">Era '+esc(era)+': grow +'+((BAN.growth||{})[era]||0)+'/turn · armed with '+esc(banEquip()[era]||'—')+
    ' · camp starts at '+(BAN.campStart||'?')+(banOpt("bandit_armies")?', becomes an Army at ':', capped at ')+(BAN.armyThreshold||'?')+'.</div>'+
    '<div style="margin:6px 0"><button id="bGrow">grow all camps</button> <button id="bSpawn">spawn at selected hex</button></div>';
  camps.forEach(k=>{const cp=M.camps[k],army=banArmyAt(cp.n),dv=banditDomain(cp.n);
    c+='<div style="border-top:1px solid var(--line);padding:5px 0"><b>'+(army?'Bandit Army':'Bandit Camp')+'</b> <span class="note">@ '+k+'</span>'+
      '<div class="dctrls" style="margin:3px 0 0 0"><span class="dctrl"><span class="note">retinues</span><button class="bcn" data-k="'+k+'" data-d="-1">−</button><span class="dcv">'+cp.n+'</span><button class="bcn" data-k="'+k+'" data-d="1">+</button></span>'+
      '<span class="note">treasury</span><input class="bct" data-k="'+k+'" type="number" step="100" value="'+(cp.gold||0)+'" style="width:80px"></div>'+
      '<div class="note">Prowess +'+dv+'</div>'+banditCunningHTML(k,cp)+
      '<div style="display:flex;gap:4px;margin-top:3px">'+
      '<button class="bcr" data-k="'+k+'" data-r="tactic">tactic roll</button><button class="bcx" data-k="'+k+'">remove</button></div>'+
      (cp.last?'<div class="note">'+esc(cp.last)+'</div>':'')+'</div>';});
  c+='</details>';
  if(banditsOff()){const h=banditAutoHTML("");return h?'<div class="tot" id="tBanditBox">'+h+'</div>':"";}
  return '<div class="tot" id="tBanditBox"><h3 style="font-size:13px">Bandits</h3>'+banditAutoHTML(c)+'</div>';}
// map edits on a server game: your own pieces only; Outlaw Country by players during setup only; camps by the Host
function mapAsP(){if(PLACE_PIN){const q=pById(PLACE_PIN.pid);if(q&&inspCan(q.id))return q;}return (lockOn()&&myClaimP())||D.players[D.active];}
// ---- Empire pane ↔ map: a Settlement header / Army card shows where it stands on the map ("⌖ map"), or places it ("place on map"):
// PLACE_PIN = {pid, kind: "sett" | "army", id} links the next piece placed to that Settlement / Army
let PLACE_PIN=null;
function mapLinkEl(p,kind,obj){const k=kind==="army"?armyHex(p,obj):settHex(p,obj),b=document.createElement("button");b.className="shb maplink";b.dataset.nav="1";
  if(k){b.textContent="⌖ map "+k;b.title="show it on the Realm map";b.onclick=e=>{e.stopPropagation();mapShow(k);};}
  else if(kind==="army"&&armyInside(p,obj)){const x=armyInside(p,obj),sk=settHex(x.q,x.s);b.textContent="⌖ in "+(x.s.name||x.s.tier);b.title="inside its Settlement — show on the map";if(sk)b.onclick=e=>{e.stopPropagation();mapShow(sk);};else b.disabled=true;}
  else if(!mapState().grid){b.textContent="no map";b.disabled=true;}
  else{b.textContent="📍 place on map";b.title="pick a hex on the Realm map for it";b.classList.add("warn");
    b.onclick=e=>{e.stopPropagation();if(!inspCan(p.id)){flash("🔒 not yours");return;}PLACE_PIN={pid:String(p.id),kind,id:String(obj.id)};mtool=kind==="army"?"Army":(obj.tier||"Village");PLACE_OPEN=true;INSP=null;SEL=null;D.view="table";
      if(!RL_MAP){RL_MAP=true;}render();setTimeout(()=>{const m=document.getElementById("rlMap");if(m)m.scrollIntoView({behavior:"smooth",block:"center"});},80);
      flash("Click a free hex to place "+(kind==="army"?armyName(obj):(obj.name||obj.tier)));};}
  return b;}
function mapShow(k){D.view="table";mtool="Select";INSP=k;MAPSEL=k;const c=mapState().cells[k];SEL=null;
  if(c&&c.type==="Army"){const x=cellArmy(k);if(x.p&&x.a&&canMoveArmy(x.p))SEL={pid:String(x.p.id),aid:String(x.a.id)};}else{const o=mvInside(k);if(o)SEL={pid:String(o.p.id),aid:String(o.a.id)};}
  if(!RL_MAP)RL_MAP=true;render();setTimeout(()=>{if(mapShowCell(k))return;const el=document.querySelector('#rlMap [data-cell="'+k+'"]')||document.getElementById("rlMap");if(el)el.scrollIntoView({behavior:"smooth",block:"center"});},80);}
function mapEditBlock(k){if(!lockOn())return "";const M=mapState(),c=M.cells[k],me=myClaimP();
  if(!me)return "claim a player to act";
  const own=x=>!!x&&String(x.player)===String(me.id),who=x=>((x&&cellPlayer(x))||{}).name||"another player";
  if(mtool==="Bandit Camp")return canHost()?"":"Host only";
  if(mtool==="Outlaw Country"){if(!firstHostOpen())return "Outlaw Country: setup only";const o=terrOwners()[k];return (o&&o.size)||canHost()?"":"Host only (outside every player's Reach)";}
  if(mtool==="Erase"){if(c&&!own(c))return "\ud83d\udd12 "+who(c)+"'s piece";
    if(M.camps[k]&&!canHost())return "Host only";if(M.outlaw[k]&&!firstHostOpen())return "Outlaw Country: setup only";return "";}
  if(c&&!own(c))return "\ud83d\udd12 "+who(c)+"'s piece";
  return "";}
function mapGuard(kind){if(!lockOn())return "";if(kind==="setup")return ADMIN?"":"Duke only once the game has started";
  if(kind==="bandit")return canHost()?"":"Host only";return myClaimP()?"":"spectators can't change the map";}
function guarded(kind,fn){return function(...a){const w=mapGuard(kind);if(w){flash(w);render();return;}return fn.apply(this,a);};}
// a map hex was clicked (one delegated listener; the overlay redraws without re-wiring)
// ---- Perform on the map (designer, Dec 14 2026): while a Perform form is open (10_table.js pfForm), each option that goes to a
// place lights its hex — Build: the Ward it rides on (or its Settlement, for a new Ward), Expand / Raise: the Settlement, Repair:
// the Damaged Holding's Ward, Reinforce: the Army — and a click there picks it (again: the next option on that hex)
function pfMapCtx(){if(typeof PFM_LIVE==="undefined")return null;const pk=tTurn()+"|"+tPhase(),L=Object.values(PFM_LIVE).filter(x=>x.pk===pk&&x.E&&canAct(x.E.owner)&&(()=>{
    const rec=((tCur(x.E.owner).perform)||{})[x.E.id];return !rec||rec.edit||rec.lock;})());
  return (L.find(x=>x.E.id===PFM)||L[0]||{}).E||null;}
function wardHexOf(p,s,name){const W=mapState().wards,F=wardFill(p,s);let hit="";
  wardsOf(p,s).forEach(k=>{if(hit)return;const f=F.find(x=>x.root===String(W[k].root));if(f&&f.chain.some(q=>q.name===name))hit=k;});return hit;}
function armyHexOf(p,aid){const M=mapState();return Object.keys(M.cells).find(k=>{const c=M.cells[k];if(c.type!=="Army"||String(c.player)!==String(p.id))return false;const a=cellArmy(k).a;return a&&String(a.id)===String(aid);})||"";}
function pfMapOpts(){if(mvView())return [];const E=pfMapCtx();if(!E)return [];const o=E.owner,d=PF[E.id]||{},a=d.action;if(!a||pfSpec(a).tgt!=="none")return [];
  const out=[],S2=(pfSubs(o,a,"")||[]).filter(x=>!x.dis&&x.v!=="hand"),nm=x=>String(x.label||x.v).split(" · ")[0];
  S2.forEach(x=>{const v=String(x.v),id=v.slice(2);
    if(a==="Build"&&v.startsWith("b:"))(buildPlaces(o,v)||[]).filter(q=>!q.dis&&q.v!=="faction").forEach(q=>{const s=settById(o,q.v);if(!s)return;
      const host=pfBuildHost(o,id,s.id),k=(host&&wardHexOf(o,s,host))||settHex(o,s);if(k)out.push({k,sub:v,place:q.v,name:id,host,sett:s.name||s.tier});});
    else if(a==="Expand"&&v.startsWith("x:")){const s=settById(o,id),k=s&&settHex(o,s);if(k)out.push({k,sub:v,name:nm(x)});}
    else if(a==="Repair"&&v.startsWith("h:")){const q=(o.board.placed||[]).find(z=>String(z.id)===id),s=q&&settById(o,q.sid),k=s&&(wardHexOf(o,s,q.name)||settHex(o,s));if(k)out.push({k,sub:v,name:q.name});}
    else if(a==="Muster"&&v.startsWith("n:")){if(v!==musterPick(S2,{sid:id.split(":")[0],ret:musterPart(d.sub).ret||(d.mu||{}).ret||(kitInUse(o.board)||{}).retinue}))return;const s=settById(o,id.split(":")[0]),k=s&&settHex(o,s);if(k)out.push({k,sub:v,name:nm(x)});}
    else if(a==="Muster"&&v.startsWith("r:")){const k=armyHexOf(o,id);if(k)out.push({k,sub:v,name:nm(x)});}});
  return out;}
function pfMapPick(k){const E=pfMapCtx();if(!E||!inspCan(E.owner.id))return false;const P=pfMapOpts().filter(x=>x.k===k);if(!P.length)return false;
  const d=PF[E.id]=PF[E.id]||{},i=P.findIndex(x=>x.sub===d.sub&&(x.place==null||String(x.place)===String(d.place)));
  if(P.length===1&&i===0)return false;   // already picked: the click inspects the hex as usual
  const x=P[(i+1)%P.length];d.sub=x.sub;if(x.place!=null)d.place=String(x.place);else delete d.place;PFM=E.id;renderTable();return true;}
// the lit hexes, and beside the picked one what Perform will put there
function pfMapLayer(XY,pts,R){const P=pfMapOpts();if(!P.length)return "";const E=pfMapCtx(),d=PF[E.id]||{};let s="",lab="";const seen={};
  P.forEach(x=>{const on=x.sub===d.sub&&(x.place==null||String(x.place)===String(d.place));if(seen[x.k]&&!on)return;seen[x.k]=1;const [cx,cy]=XY(x.k);
    s+='<polygon class="'+(on?'':'pf-lit')+'" points="'+pts(cx,cy)+'" fill="#f3d38a" fill-opacity="'+(on?'.28':'.14')+'" stroke="#f3d38a" stroke-width="'+(on?4:3)+'" pointer-events="none"/>';
    if(on){const t="+ "+x.name+(x.host?" onto "+x.host:x.sett?" · new Ward":""),f=R*.36,w=t.length*f*.58+f,x0=cx+R*.95,y0=cy-f*.85;
      lab='<g pointer-events="none"><rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(f*1.7).toFixed(1)+'" rx="'+(f*.3).toFixed(1)+'" fill="#141006" fill-opacity=".92" stroke="#f3d38a" stroke-dasharray="4 3" stroke-width="1.5"/>'+
        '<text x="'+(x0+f*.5).toFixed(1)+'" y="'+(y0+f*1.18).toFixed(1)+'" font-size="'+f.toFixed(1)+'" font-weight="700" fill="#f3d38a" font-family="ui-monospace,Consolas,monospace">'+esc(t)+'</text></g>';}});
  return s+lab;}
// Setup's Deploy step: placing your Town (or Hamlet) again moves it, with its Wards; it never adds a second one (Dec 28 2026)
function setupRepin(p,k,tier){const M=mapState(),L=(p.board.settlements||[]).filter(s=>s.tier===tier);if(L.length!==1)return false;
  Object.keys(M.cells).forEach(q=>{const c=M.cells[q];if(q!==k&&c.type===tier&&String(c.player)===String(p.id))delete M.cells[q];});
  Object.keys(M.wards||{}).forEach(q=>{const w=M.wards[q];if(String(w.player)===String(p.id)&&String(w.sid)===String(L[0].id))delete M.wards[q];});
  M.cells[k].sid=L[0].id;return true;}
function mapCellClick(k){const M=mapState();MAPSEL=k;
    if(mtool==="Select"&&!WARDPICK&&(mvPick(k)||pfMapPick(k)))return;
    if(mtool==="Select"&&WARDPICK){const p=pById(WARDPICK.pid),st=p&&settById(p,WARDPICK.sid);
      if(st&&inspCan(p.id)){const W=M.wards[k];
        if(W&&String(W.player)===String(p.id)&&String(W.sid)===String(st.id)){delete M.wards[k];save();render();return;}
        if(wardCand(p,st).includes(k)){const F=wardFill(p,st),have=new Set(wardsOf(p,st).map(x=>String(M.wards[x].root))),f=F.find(x=>!have.has(x.root));
          if(!f){flash((st.name||st.tier)+": no filled Ward left to place");return;}
          M.wards[k]={player:p.id,sid:st.id,root:f.root};if(F.every(x=>x===f||have.has(x.root)))WARDPICK=null;save();render();return;}}
      WARDPICK=null;}
    if(mtool==="Select"){const sa=selArmy(),mi=sa&&["free","hold"].includes(mvMode(sa.p,sa.a))?moveInfo():null;   // else a Force moves with its Prowess action (mvPick, mvgo)
      if(mi&&mi.dest&&mi.dest[k]){if(!canMoveArmy(mi.p)){flash("\ud83d\udd12 not your army");return;}if(moveArmyTo(k)){save();render();}return;}
      const hold=D.players.find(q=>{const x=PT(q).holdMove;return x&&x.turn===tTurn()&&SEL&&String(x.armyPid)===String(SEL.pid)&&String(x.aid)===String(SEL.aid);});
      if(hold){const c=M.cells[k],a=c&&c.type==="Army"?cellArmy(k).a:null;if(a&&String(c.player)===String(SEL.pid)&&String(a.id)===String(SEL.aid)){INSP=k;render();return;}flash("Finish this Holding Move or cancel it before selecting another hex");return;}
      if(INSP===k){INSP=null;SEL=null;render();return;}
      INSP=k;SEL=null;MVF=null;const c=M.cells[k];
      if(c&&c.type==="Army"){const x=cellArmy(k);if(x.p&&x.a&&canMoveArmy(x.p))SEL={pid:String(x.p.id),aid:String(x.a.id)};}
      else{const o=mvInside(k);if(o&&["act","hold"].includes(mvMode(o.p,o.a)))SEL={pid:String(o.p.id),aid:String(o.a.id)};}   // the Force inside is ready to go
      render();return;}
    if(mtool==="Village"){const P=mapAsP();if(clashHexes(P).has(k)&&!settleBlock(P,k))delete M.cells[k];}   // a later player's, taken this phase
    {const why=mapEditBlock(k);if(why){flash(why);render();return;}}
    if(mtool==="Erase"){if(M.cells[k]&&cellPlayer(M.cells[k]))clashHex(cellPlayer(M.cells[k]),M.cells[k].sid,"");if(M.cells[k]||M.camps[k]||M.wards[k]){delete M.cells[k];delete M.camps[k];delete M.wards[k];wardPrune();}   // first click: the piece; the next click: the Outlaw Country under it
      else if(M.outlaw[k])delete M.outlaw[k];}
    else if(mtool==="Outlaw Country"){if(M.outlaw[k])delete M.outlaw[k];
      else{const own=terrOwners(),nz=hexNb(k).map(q=>M.outlaw[q]).find(v=>typeof v==="string");   // joins a neighbouring Wild zone; outside every player's Reach it starts one
        if(nz)M.outlaw[k]=nz;else if(own[k]&&own[k].size)M.outlaw[k]=true;else{let id=1;while(Object.values(M.outlaw).includes("w"+id))id++;M.outlaw[k]="w"+id;}}}
    else if(mtool==="Bandit Camp"){const o=M.cells[k];if(o||M.wards[k]){flash((o?(o.type==="Army"?"an Army":o.type):"a Settlement Ward")+" stands there — Erase it first");return;}if(!M.camps[k])M.camps[k]={n:BAN.campStart||5,gold:campStartGold()};}
    else{if(M.wards[k]){flash("a Settlement Ward stands there — Erase it first");return;}
      if(M.camps[k]){flash("a Bandit Camp stands there — Erase it first");return;}
      {const o=M.cells[k];if(o){flash((o.type==="Army"?"an Army":o.type)+" stands there"+(o.type==="Army"?"":" ("+(cellPlayer(o)||{}).name+")")+" — Erase it first");return;}}
      {const why=terrainBlock(mapAsP(),k,mtool==="Army"?"army":"settle");if(why){flash(why);return;}}
      const P=mapAsP();if(mtool==="Village"&&settleLocked()){const sb=settleBlock(P,k);if(sb){flash("Can't Settle here — "+sb);return;}}
      const why=mtool==="Village"?settleWhere(P,k):"";M.cells[k]={type:mtool,player:P.id};
      if(PLACE_PIN&&String(PLACE_PIN.pid)===String(P.id)&&(PLACE_PIN.kind==="army")===(mtool==="Army")){const c=M.cells[k];
        if(PLACE_PIN.kind==="army"){c.aid=PLACE_PIN.id;const a=(P.board.armies||[]).find(x=>String(x.id)===PLACE_PIN.id);if(a){delete a.sid;delete a.inAlly;}
          Object.keys(M.cells).forEach(q=>{if(q!==k&&M.cells[q].type==="Army"&&String(M.cells[q].player)===String(P.id)&&String(M.cells[q].aid)===PLACE_PIN.id)delete M.cells[q];});}
        else{c.sid=+PLACE_PIN.id||PLACE_PIN.id;Object.keys(M.cells).forEach(q=>{if(q!==k&&M.cells[q].type!=="Army"&&String(M.cells[q].player)===String(P.id)&&String(M.cells[q].sid)===PLACE_PIN.id)delete M.cells[q];});}
        PLACE_PIN=null;}
      else if(setupOn()&&mtool!=="Army"&&setupRepin(P,k,mtool)){}   // a second click in Setup moves the piece
      else pinNewCell(P,k);
      if(M.cells[k]&&M.cells[k].type!=="Army")clashHex(P,M.cells[k].sid,k);
      if(why){M.cells[k].settleWhy=why;flash("Settle: "+why);}
      mtool="Select";PLACE_OPEN=false;}
    save();render();}
document.addEventListener("click",e=>{const el=e.target.closest&&e.target.closest("#rlMap [data-cell]");if(el)mapCellClick(el.dataset.cell);});
function wireMap(host){const M=mapState(),g=M.grid,era=currentEra(),$=id=>host.querySelector("#"+id);
  if(MG&&$("mGen")){$("mGen").onclick=()=>{if(g&&!confirm("Replace the current terrain? Markers stay."))return;
      if(generateMap($("mPreset").value,$("mSeedN").value,$("mPl").value,$("mW").value,$("mH").value,$("mShape").value)){save();render();}};
    $("mPl").onchange=$("mShape").onchange=()=>{const v=$("mShape").value,o=boardFor(+$("mPl").value,!!v),e=v&&o.shape!==v?Object.values(RC.BOARD_SHAPES||{}).find(x=>x[0]===v):null,d=e?[e[1],e[2]]:[o.w,o.h];$("mW").value=d[0];$("mH").value=d[1];};}
  if($("mCodeGo"))$("mCodeGo").onclick=()=>{const c=parseSeedCode($("mCode").value);if(!c){flash("code format: Region/seed/players[/WxH][/shape]");return;}
    if(generateMap(c.preset,c.seed,c.players,c.w,c.h,c.shape)){save();render();}};
  if($("mImp"))$("mImp").onclick=()=>$("mFile").click();
  if($("mFile"))$("mFile").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();
    rd.onload=()=>{try{const j=JSON.parse(rd.result);if(!j.terrain||!j.width)throw 0;M.grid=j;M.cols=j.width;M.rows=j.height;M.seed=String(j.seed);MAPVIEW=null;save();render();}
      catch(err){flash("not a renown-maps JSON export");}};rd.readAsText(f);};
  host.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{mtool=b.dataset.mt;SEL=null;if(mtool!=="Select")INSP=null;else PLACE_OPEN=false;render();});
  host.querySelectorAll("[data-mplace]").forEach(b=>b.onclick=()=>{PLACE_OPEN=true;render();});
  host.querySelectorAll("[data-mpin]").forEach(b=>b.onclick=()=>{const P=mapAsP(),s=(P.board.settlements||[]).find(x=>String(x.id)===b.dataset.mpin);if(!s)return;
    PLACE_PIN={pid:String(P.id),kind:"sett",id:String(s.id)};mtool=s.tier||"Village";PLACE_OPEN=true;INSP=null;SEL=null;render();flash("Click a free hex to place "+(s.name||s.tier));});
  if($("mvMarch"))$("mvMarch").onchange=e=>{MOVEMARCH=e.target.checked;render();};
  if($("mvAdj"))$("mvAdj").onchange=e=>{MOVEADJ=Math.round(+e.target.value)||0;render();};
  if($("mvCancel"))$("mvCancel").onclick=()=>{const x=selArmy();if(x)D.players.forEach(q=>{const h=PT(q).holdMove;if(h&&String(h.armyPid)===String(x.p.id)&&String(h.aid)===String(x.a.id))delete PT(q).holdMove;});SEL=null;render();};
  if($("mRes"))$("mRes").onchange=e=>{M.showRes=e.target.checked;save();render();};
  if($("mBorders"))$("mBorders").onchange=e=>{M.borders=e.target.checked;save();render();};
  if($("mReach"))$("mReach").onchange=e=>{M.showReach=e.target.checked;save();render();};
  if($("mSPlates"))$("mSPlates").onchange=e=>{M.showSPlates=e.target.checked;save();render();};
  if($("mStarts"))$("mStarts").onchange=e=>{M.showStarts=e.target.checked;save();render();};
  if($("mClear"))$("mClear").onclick=()=>{if(confirm("Clear settlements, armies, Outlaw Country and camps? Terrain stays.")){M.cells={};M.outlaw={};M.camps={};save();render();}};

  if($("bGrow"))$("bGrow").onclick=()=>{const gr=(BAN.growth||{})[era]||0,cap=BAN.armyThreshold||25;Object.values(M.camps).forEach(cp=>{cp.n=Math.min(cap,cp.n+gr);});save();render();};
  if($("bSpawn"))$("bSpawn").onclick=()=>{if(!MAPSEL){flash("click a hex first");return;}if(!M.camps[MAPSEL])M.camps[MAPSEL]={n:BAN.campStart||5,gold:campStartGold()};save();render();};
  host.querySelectorAll(".bcn").forEach(b=>b.onclick=()=>{const cp=M.camps[b.dataset.k];cp.n=Math.max(0,Math.min(BAN.armyThreshold||25,cp.n+(+b.dataset.d)));save();render();});
  host.querySelectorAll(".bct").forEach(i=>i.onchange=()=>{M.camps[i.dataset.k].gold=+i.value||0;save();});
  host.querySelectorAll(".bcx").forEach(b=>b.onclick=()=>{delete M.camps[b.dataset.k];save();render();});
  host.querySelectorAll(".bcr").forEach(b=>b.onclick=()=>{const cp=M.camps[b.dataset.k],v=1+Math.floor(Math.random()*(BAN.faces||10));
    if(b.dataset.r==="cunning")cp.croll=v;else cp.last="Tactic d"+(BAN.faces||10)+": "+v+" → "+dieLookup(BAN.tacticTable,v);save();render();});
  host.querySelectorAll(".bcv").forEach(i=>i.onchange=()=>{const cp=M.camps[i.dataset.k];if(!cp)return;const v=Math.round(+i.value),F=BAN.faces||10,nv=(v>=1&&v<=F)?v:null;
    if(nv===(cp.croll||null))return;cp.croll=nv;save();setTimeout(render,0);});
  host.querySelectorAll(".bcm").forEach(i=>i.onchange=()=>{const cp=M.camps[i.dataset.k];if(!cp)return;const nv=Math.round(+i.value)||0;
    if(nv===(+cp.cmod||0))return;cp.cmod=nv;save();setTimeout(render,0);});
  if($("mNodes"))$("mNodes").onchange=e=>{M.useNodes=e.target.checked;save();render();};
  [["mGen","setup"],["mCodeGo","setup"],["mImp","setup"],["mClear","setup"],["bGrow","bandit"],["bSpawn","bandit"]].forEach(([id,kd])=>{const e=$(id);if(e&&e.onclick)e.onclick=guarded(kd,e.onclick);});
  if($("mBorders"))$("mBorders").onchange=guarded("setup",$("mBorders").onchange);   // a rule of the game: Duke only once it has started
  ["mRes","mReach","mPlates","mSPlates","mStarts","mNodes"].forEach(id=>{const e=$(id);if(e&&e.onchange)e.onchange=guarded("view",e.onchange);});
  host.querySelectorAll(".bcn,.bcx,.bcr").forEach(b=>{if(b.onclick)b.onclick=guarded("bandit",b.onclick);});
  host.querySelectorAll(".bct,.bcv,.bcm").forEach(b=>{if(b.onchange)b.onchange=guarded("bandit",b.onchange);});
}
