// ---- AI: a host's one rider slot goes to the best-ranked chain (Dec 4 2026) ------------------------------------------------------
// A Holding carries one rider, and some hosts are one per player (Courtyard is Empire scope). Two chains can need the same slot:
// Courtyard carries Market Square (Senate Hall, Inquisitorial Palace) or Conditioning Field (the Coliseum gear line), not both. The
// chain ranked first in the seat's plan claims the slot while it is free, even before its own step unlocks (Market Square at Rising
// Industry); another chain's step that could only ride that host is not built (dropped from the chain steps and from Build).
// A slot already taken stays as it is. Knob: AI_HOST_SLOT (env as JSON; {"on":0} = off).
const AI_HOST_SLOT=Object.assign({on:1},globalThis.AI_HOST_SLOT_OVERRIDE||{});
function aiSlotRank(p,c,rank){return rank;}   // 59y_ai_force_mon.js: a forced Monument's chain ranks first
// host name → the Holding that claims its rider slot: {n, t (chain)}
function aiSlotClaims(p){const b=p.board,out={};if(!AI_HOST_SLOT.on)return out;
  const ch=aiChains(p).map((c,r)=>({c,r:aiSlotRank(p,c,r)})).sort((x,y)=>x.r-y.r);
  withBoard(b,()=>ch.forEach(({c})=>{const h=c.g.h||[];
    for(let i=1;i<h.length;i++){const host=h[i-1].n,n=h[i].n;
      if(h[i-1].st!=="done"||h[i].st==="done"||h[i].st==="building"||out[host]||!effList(n).includes(host))continue;
      const at=(b.placed||[]).filter(x=>x.name===host&&x.sid!=null&&!(x.bt>0));
      if(at.some(x=>!/efficient slot taken|no free ward|parent/.test(String(canPlace(n,x.sid).why||"ok"))))out[host]={n,t:c.t};}}));   // its slot is still free somewhere
  return out;}
// a Holding barred by a claim: every host of it the seat holds is claimed by another Holding
function aiSlotBarred(p,n,cl){const own=new Set((p.board.placed||[]).map(x=>x.name)),hs=effList(n).filter(h=>own.has(h));
  return hs.length>0&&hs.every(h=>cl[h]&&cl[h].n!==n);}
{const _cn=aiChainNow;aiChainNow=function(p){const m=_cn(p),cl=aiSlotClaims(p);
  [...m.keys()].forEach(n=>{if(aiSlotBarred(p,n,cl))m.delete(n);});return m;};}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p),cl=aiSlotClaims(p);if(!Object.keys(cl).length)return L;
  return L.filter(c=>!(c.act==="Build"&&String(c.sub||"").startsWith("b:")&&aiSlotBarred(p,String(c.sub).slice(2),cl)));};}
