// ---- Armies one figure per Retinue (px64_troops.py pieces; designer, Dec 15 2026: "a dude per retinue so it gets bigger and
// smaller on the map"). Ranks of up to cap figures, the front rank filled first, rear ranks in shade, the rear rank's weapons
// raised, the middle ranks' every other one held lower, the front rank's shields; the standard beside them. Pixel style only.
const AF_ROWS={},AF_PATHS={};
function afMeta(){return SPR&&SPR.S2&&SPR.S2["af:meta"]||null;}
function afHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
// the Army as sprite rows (last row = ground), n figures; null when there are no pieces for this key
function armyRows(key,n){const M=afMeta();if(!M||!M[key])return null;const mx=(typeof EQ!=="undefined"&&EQ.army_max)||25;
  n=Math.max(1,Math.min(Math.round(+n||1),mx));const ck=key+"|"+n;if(AF_ROWS[ck])return AF_ROWS[ck];
  const m=M[key],G=M._,cap=m.cap,R=Math.ceil(n/cap),step=R<=3?7:R===4?6:5,full=Math.min(n,cap),men=[];let rem=n;
  for(let r=0;r<R;r++){const k=Math.min(cap,rem);rem-=k;const off=Math.round((full-k)*3);
    for(let i=0;i<k;i++){const h=afHash(key+":"+r+":"+i);let x=off+i*6+(r%2?3:0)+(m.pair?Math.floor(i/2)*2:0),y=-r*step;
      if(m.loose){x+=[-1,0,0,1][h%4];y+=[-1,0,0,1][(h>>>2)%4];}
      const role=r===0?"f":r===R-1?"w":(i%2?"n":"m"),dim=role==="f"?0:Math.min(r,2);
      men.push({x,y,r,p:SPR.S2["af:"+key+":"+role+dim+":"+((h>>>4)%m.V)]});}}
  const g={};let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const set=(x,y,ch)=>{(g[y]=g[y]||{})[x]=ch;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;};
  men.sort((a,b)=>b.r-a.r||a.x-b.x).forEach(o=>{if(!o.p)return;o.p.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++)if(row[xx]!==".")set(o.x-G.fx+xx,o.y-G.fy+yy,row[xx]);});});
  const fl=SPR.S2["af:"+key+":flag"];
  if(fl){const px=Math.max(...men.map(o=>o.x))+9,top=Math.min(...men.map(o=>o.y))-12,bot=14;   // the standard, right of the ranks
    set(px,top-1,"y");for(let y=top;y<=bot;y++){set(px-1,y,"k");set(px,y,"b");set(px+1,y,"k");}
    fl.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++)if(row[xx]!==".")set(px+1+xx,top+yy,row[xx]);});}
  const rows=[];for(let y=y0;y<=y1;y++){let s="";for(let x=x0;x<=x1;x++)s+=(g[y]&&g[y][x])||".";rows.push(s);}
  rows.push("g".repeat(x1-x0+1));
  return AF_ROWS[ck]=rows;}
// sprite rows as SVG paths in the board palette; p / P = currentColor (P in shade)
function sprRowsPaths(rows,ck){if(ck&&AF_PATHS[ck])return AF_PATHS[ck];const P=SPR.P||{},w=rows[0].length,by={};
  rows.forEach((r,y)=>{let x=0;while(x<w){const ch=r[x];let n=1;while(x+n<w&&r[x+n]===ch)n++;if(ch!=="."&&ch!=="g")by[ch]=(by[ch]||"")+"M"+x+" "+y+"h"+n+"v1h-"+n+"z";x+=n;}});
  const s=Object.keys(by).map(ch=>'<path d="'+by[ch]+'" fill="'+(ch==="p"||ch==="P"?"currentColor":(P[ch]||"#f0f"))+'"/>'+(ch==="P"?'<path d="'+by[ch]+'" fill="#000" fill-opacity=".3"/>':'')).join("");
  if(ck)AF_PATHS[ck]=s;return s;}
// an Army of n Retinues standing on the map at u map units a pixel, its feet centred on (fx, fy)
function armyForm(key,n,fx,fy,u,col){const rows=armyRows(key,n);if(!rows)return "";const w=rows[0].length,h=rows.length-1;
  return '<g transform="translate('+(fx-w*u/2).toFixed(2)+' '+(fy-h*u).toFixed(2)+') scale('+u.toFixed(4)+')" color="'+(col||"#888")+'" shape-rendering="crispEdges" pointer-events="none">'+
    sprRowsPaths(rows.slice(0,-1),key+"|"+n)+'</g>';}
// a picture at one screen pixel per art pixel (inspector, battle portraits): the 64 px art, an Army at its Retinue count;
// falls back to the 1x sprite at fb px
function portSVG(key,col,n,fb){let rows=n!=null&&armyRows(key,n)||spr64(key);
  if(!rows)return sprSVG(key,fb||36,false,col);
  rows=rows.slice(0,-1);while(rows.length>1&&/^\.+$/.test(rows[0]))rows=rows.slice(1);
  const w=rows[0].length,h=rows.length;
  return '<svg class="eqi port" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" aria-hidden="true"'+(col?' color="'+col+'"':'')+'>'+
    sprRowsPaths(rows,n!=null?key+"|"+n+"|p":null)+'</svg>';}
