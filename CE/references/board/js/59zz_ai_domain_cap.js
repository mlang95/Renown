// ---- Domain caps by culture shape (Dec 4 2026, designer) — the last word on where an AI seat's Domain Point goes ----
// Outside its Domains, a two-Domain culture stops at Established and a three-Domain culture at Rising (no Sovereign, no wasted points); only a
// four-Domain culture (Astravantheliad) works toward Established in all four Domains — anyone else stops the last one short of
// Established. A one-Domain culture may take an outside Domain to Sovereign. AI behaviour only; the rules don't forbid it.
const AI_DOM_CAP_DEF={on:1,offSov:1,est4:1};
function aiDomCapCfg(){return Object.assign({},AI_DOM_CAP_DEF,RC.AI_DOM_CAP||{},globalThis.AI_DOM_CAP_OVERRIDE||{});}
// the highest value seat p's AI lets Domain d reach (Infinity = no cap)
function aiDomCap(p,d){const C=aiDomCapCfg();if(!+C.on)return Infinity;const doms=aiDoms(p),b=p.board,dv=x=>+((b.domains||{})[x])||0;let cap=Infinity;
  if(+C.offSov&&doms.length>=2&&!doms.includes(d)){const top=doms.length>=3?RIS:EST;cap=Math.min(cap,Math.max(dv(d),top));}   // Dec 4 2026 (designer): off-culture Domain stops at Rising for three-Domain cultures, Established for two (was 9)
  if(+C.est4&&doms.length<4&&dv(d)<EST&&DOMAINS.filter(x=>x!==d).every(x=>dv(x)>=EST))cap=Math.min(cap,EST-1);   // only stops a 4th Domain reaching Established (Dec 4 fix: it also froze Domains already past it)
  return cap;}
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p);if(!c||!c.dom)return c;const b=p.board,dv=x=>+((b.domains||{})[x])||0;
  if(dv(c.dom)+1<=aiDomCap(p,c.dom))return c;
  const tg=PT(p).aiDP;if(tg&&tg.dom===c.dom)PT(p).aiDP=null;   // drop a Standing goal the cap forbids
  const doms=aiDoms(p),ok=DOMAINS.filter(x=>dv(x)<SOV&&dv(x)+1<=aiDomCap(p,x));
  if(!ok.length)return {dom:null,why:"capped: "+c.dom+" (culture shape) and nothing else open"};
  // the culture's own Domains first (the closest to its next Standing), then the lowest other
  const nextTh=v=>[RIS,EST,SOV].find(t=>t>v)||SOV,alt=ok.slice().sort((x,y)=>(doms.includes(y)-doms.includes(x))||((nextTh(dv(x))-dv(x))-(nextTh(dv(y))-dv(y)))||(dv(x)-dv(y)))[0];
  return {dom:alt,why:"capped "+c.dom+" (culture shape) → "+alt+" instead of: "+c.why};};}
