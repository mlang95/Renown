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
// ---- per-culture Domain caps and goals (Dec 20 2026, designer: Shassolin) ----
// cap: an outside Domain stops at that Standing. goal: an outside Domain the seat works up to that Standing once `after` of its own
// Domains are Sovereign (economy and Bandit emergencies still come first). Shassolin sat at Industry 5.5 / Prowess 5.1 with 246k unspent.
// goal tiers: [Standing, own Sovereigns needed]; a goal tier also lifts the culture-shape cap on that Domain once due
AI_DOM_CAP_DEF.cult={Shassolin:{cap:{Prowess:"Rising"},goal:{Industry:[["Established",2]]}}};   // Dec 20: Industry only once both its Domains are Sovereign (duoSov)
function aiDomCult(p){const C=aiDomCapCfg();return (+C.on&&p&&(C.cult||{})[(p.board||{}).culture||""])||null;}
function aiDomGoal(p,d){const K=aiDomCult(p),L=K&&(K.goal||{})[d];if(!L)return null;const b=p.board,dv=x=>+((b.domains||{})[x])||0,
  sov=aiDoms(p).filter(x=>dv(x)>=SOV).length;let th=null;(Array.isArray(L)?L:[[L,+K.after||0]]).forEach(([t,n])=>{if(sov>=n&&ST[t]!=null)th=Math.max(th||0,ST[t]);});return th;}
{const _cap=aiDomCap;aiDomCap=function(p,d){let cap=_cap(p,d);const K=aiDomCult(p);if(!K)return cap;const dv=+((p.board.domains||{})[d])||0,t=(K.cap||{})[d],g=aiDomGoal(p,d);
  if(g!=null)cap=Math.max(cap,g);
  if(t&&ST[t]!=null)cap=Math.min(cap,Math.max(dv,ST[t]));return cap;};}
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p),K=aiDomCult(p);if(!K||!K.goal)return c;
  if(c&&c.dom&&/^(economy|Bandits)/.test(String(c.why||"")))return c;
  const b=p.board,dv=x=>+((b.domains||{})[x])||0,own=aiDoms(p);
  for(const d of Object.keys(K.goal)){const th=aiDomGoal(p,d);if(th==null||dv(d)>=th||dv(d)+1>aiDomCap(p,d))continue;
    if(c&&c.dom===d)return c;const tg=PT(p).aiDP;if(tg&&tg.dom!==d&&!own.includes(tg.dom))PT(p).aiDP=null;
    return {dom:d,why:"Domain "+th+" "+d+" (culture goal)"+(c&&c.dom?" · not "+c.dom+": "+c.why:"")};}
  if(c&&c.dom&&dv(c.dom)+1>aiDomCap(p,c.dom)){const ok=own.filter(x=>dv(x)<SOV);if(ok.length)return {dom:ok[0],why:"capped "+c.dom+" (culture cap)"};}
  return c;};}
// ---- two-Domain cultures reach Sovereign in both (Dec 20 2026, designer: "all the duos should 100% get sovereign in both their
// duo domains") ----
// Until both of its Domains are Sovereign, a two-Domain culture's Domain Point goes to the lower of the two; an outside Domain
// gets one only for an economy or Bandit emergency, and then only up to Rising. Dec 19 run: Belvareth / Drakteni / Madekites 99-100%
// both, Shassolin 64%, Prezish 38%, Vorghith 36% (Cunning stalled near 7 while Industry / Prowess / Piety drifted to ~5.5).
AI_DOM_CAP_DEF.duoSov=1;
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p),C=aiDomCapCfg();if(!+C.on||!+C.duoSov)return c;
  const own=aiDoms(p);if(own.length!==2)return c;const b=p.board,dv=x=>+((b.domains||{})[x])||0,left=own.filter(x=>dv(x)<SOV);
  if(!left.length)return c;
  if(c&&c.dom&&own.includes(c.dom)&&dv(c.dom)<SOV)return c;
  if(c&&c.dom&&!own.includes(c.dom)&&/^(economy|Bandits)/.test(String(c.why||""))&&dv(c.dom)<RIS)return c;
  const d=left.slice().sort((x,y)=>dv(x)-dv(y))[0];const tg=PT(p).aiDP;if(tg&&!own.includes(tg.dom))PT(p).aiDP=null;
  return {dom:d,why:"Sovereign "+d+" (two-Domain culture: both to Sovereign)"+(c&&c.dom?" · not "+c.dom+": "+c.why:"")};};}
// ---- an outside Domain taken before the second Sovereign (trial, Dec 25 2026, off: no culture is listed) ----
// early:{Culture:{Domain:[to, reach, n]}}: once n of its own Domains are at `reach` or higher, its Domain Points go to that outside Domain until
// it is at `to`; then both of its own to Sovereign as before. Shassolin sat at Prowess 1.4 until turn 20 and was conquered on turns 12-17.
{const _pk=aiPickDomain;aiPickDomain=function(p){const c=_pk(p),C=aiDomCapCfg(),E=+C.on&&p&&(C.early||{})[(p.board||{}).culture||""];if(!E)return c;
  const b=p.board,dv=x=>+((b.domains||{})[x])||0,own=aiDoms(p);
  if(c&&c.dom&&!own.includes(c.dom)&&/^(economy|Bandits)/.test(String(c.why||"")))return c;
  for(const d of Object.keys(E)){const [to,reach,n]=E[d];if(!(ST[to]>dv(d))||dv(d)+1>aiDomCap(p,d)||own.filter(x=>dv(x)>=ST[reach]).length<n)continue;
    if(c&&c.dom===d)return c;const tg=PT(p).aiDP;if(tg&&tg.dom!==d&&!own.includes(tg.dom))PT(p).aiDP=null;
    return {dom:d,why:to+" "+d+" early (culture)"+(c&&c.dom?" · not "+c.dom+": "+c.why:"")};}
  return c;};}
