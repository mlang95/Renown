// ---- AI speed: totals remembered while one decision is worked out (Dec 22 2026) --------------------------------------------------
// While a seat scores its options (aiCandidates) or its Battle Tactics (aiPickTactic) the table doesn't change, yet the same totals
// were worked out thousands of times: profile of a 3-player game, 60% of the time in aiCandidates, 22% in boardMetrics alone.
// AI_MEMO holds them for the length of the outermost call and is dropped after it, so nothing carries over to a changed table.
// No decision changes: globalThis.AI_MEMO_CHECK works every remembered value out again and counts differences by name in AI_MEMO_BAD
// (Simulator/engine/load_board.js: env AI_MEMO_CHECK=1); globalThis.AI_MEMO_OFF turns the memory off.
let AI_MEMO=null;const AI_MEMO_BAD={};
{const sc=f=>function(...a){if(AI_MEMO||globalThis.AI_MEMO_OFF)return f.apply(this,a);AI_MEMO=new Map();try{return f.apply(this,a);}finally{AI_MEMO=null;}};
 aiCandidates=sc(aiCandidates);aiPickTactic=sc(aiPickTactic);
 // o = the object the value belongs to (a board, a player, the map), k = the rest of the arguments as a string
 const get=(name,o,k,calc)=>{let m=AI_MEMO.get(name);if(!m)AI_MEMO.set(name,m=new Map());let q=m.get(o);if(!q)m.set(o,q=new Map());
   if(q.has(k)){const v=q.get(k);if(globalThis.AI_MEMO_CHECK){const keep=AI_MEMO;AI_MEMO=null;let w;try{w=calc();}finally{AI_MEMO=keep;}
       const s=x=>JSON.stringify(x,(kk,y)=>y instanceof Set?[...y]:y instanceof Map?[...y]:y&&y.board&&y.id!=null?"p"+y.id:y);AI_MEMO_BAD[name]=AI_MEMO_BAD[name]||{n:0,bad:0};AI_MEMO_BAD[name].n++;
       if(s(v)!==s(w)){AI_MEMO_BAD[name].bad++;AI_MEMO_BAD[name].ex=AI_MEMO_BAD[name].ex||[s(v),s(w)].map(x=>String(x).slice(0,300));}}
     return v;}
   const v=calc();q.set(k,v);return v;};
 const skip=n=>(globalThis.AI_MEMO_SKIP||[]).includes(n);
 {const f=boardMetrics;boardMetrics=function(b){return AI_MEMO&&b?get("boardMetrics",b,"",()=>f(b)):f(b);};}
 {const f=seasonNet;seasonNet=function(b,s){return AI_MEMO&&b?get("seasonNet",b,s||"",()=>f(b,s)):f(b,s);};}
 {const f=influenceRows;influenceRows=function(b){return AI_MEMO&&b?get("influenceRows",b,"",()=>f(b)):f(b);};}
 {const f=srcKeys;srcKeys=function(b){return AI_MEMO&&b?get("srcKeys",b,"",()=>f(b)):f(b);};}
 {const f=reachOwners;reachOwners=function(M,c,r){return AI_MEMO&&M?get("reachOwners",M,c+"|"+r,()=>f(M,c,r)):f(M,c,r);};}
 {const f=provinceOf;provinceOf=function(p){return AI_MEMO&&p?get("provinceOf",p,"",()=>f(p)):f(p);};}
 {const f=aiCashOutlook;aiCashOutlook=function(p,x,s){return AI_MEMO&&p?get("aiCashOutlook",p,(+x||0)+"|"+(+s||0),()=>f(p,x,s)):f(p,x,s);};}
 {const f=effPair;effPair=function(a,b){return AI_MEMO?get("effPair",D,a+"|"+b,()=>f(a,b)):f(a,b);};}
 {const f=buildOpts;buildOpts=function(o){return AI_MEMO&&o?get("buildOpts",o,"",()=>f(o)):f(o);};}
 {const f=sideUnlocks;sideUnlocks=function(p){return AI_MEMO&&p?get("sideUnlocks",p,"",()=>f(p)):f(p);};}
 {const f=boardFx;boardFx=function(p){return AI_MEMO&&p?get("boardFx",p,"",()=>f(p)):f(p);};}
 {const f=aiBanditThreat;aiBanditThreat=function(p){return AI_MEMO&&p?get("aiBanditThreat",p,"",()=>f(p)):f(p);};}
}
// Not remembered between calls: scoring the same table twice (aiDeclare, then aiIntents) isn't the same list, because a "chaos" seat rolls
// its mark each time (58_ai_temper.js); reusing the first list changed games (Dec 22 2026), for 9% of the time
