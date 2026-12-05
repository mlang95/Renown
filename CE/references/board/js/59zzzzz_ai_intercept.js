// ---- AI: no Move into an Intercept it expects to lose (Dec 5 2026) ----
// The Presence of a player At War with the mover is open (auraSources o.open), but entering it lets that player Intercept: a free
// Battle at once (interceptMove). An AI seat drops a destination whose path enters such a Presence when an interceptor there would
// take the Battle: an AI interceptor at its own hunting odds (as interceptMove decides), a human one when it is favoured.
const AI_INTERCEPT={on:1,humanOdds:0.5};
{const _mr=moveRange;moveRange=function(p,a,k){const r=_mr(p,a,k);if(!AI_INTERCEPT.on||!r||!r.dest||!p||!a||!aiOn(p)||typeof aiWinChance!=="function")return r;
  const AS=auraSources(p),memo={},takes=m=>{const key=m.A.pid+":"+m.A.aid;if(key in memo)return memo[key];
    const thr=aiOn(m.q)?((typeof aiSpine==="function"?aiSpine(m.q):{}).winHunt??0.55):AI_INTERCEPT.humanOdds;
    let c=0;try{c=aiWinChance(m.x,a);}catch(e){}return memo[key]=c>=thr;};
  Object.keys(r.dest).forEach(h=>{const d=r.dest[h],o=d&&d.engage,path=((d&&d.path)||[]).filter(z=>z!==k);if(!path.includes(h))path.push(h);
    const ex=o?(o.kind==="siege"?{tp:o.tp,sid:o.sid}:o.B&&o.B.pid!=null?{pid:o.B.pid,aid:o.B.aid}:null):null;
    if(interceptWho(p,a,path,k,ex,AS).some(takes))delete r.dest[h];});
  return r;};}
