// ---- Sim experiment: forced lead Domain (Dec 3 2026; off unless the sim sets AI_FORCE_LEAD) -------------------------------------
// Controlled test of Domain investment: each game the seats are dealt the four Domains in a random order (seat i leads perm[i];
// a Domain outside the culture's own is allowed). Every Domain Point goes to the lead until it reaches AI_FORCE_LEAD.to; then the
// normal AI picks. The lead also heads the seat's lean (Monument chains, Sovereign Standing goal, Council vote). AI seats only.
// Knob: AI_FORCE_LEAD (env as JSON): {"on":1,"to":"Sovereign"}. Off by default: the board and live play are unchanged.
const AI_FORCE_LEAD=Object.assign({on:0,to:"Sovereign"},globalThis.AI_FORCE_LEAD_OVERRIDE||{});
let AI_FORCE_PERM=null;
function aiForcedLead(p){if(!AI_FORCE_LEAD.on||!aiOn(p))return null;
  if(!AI_FORCE_PERM){const L=DOMAINS.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}AI_FORCE_PERM=L;}
  const i=D.players.indexOf(p);return i<0?null:AI_FORCE_PERM[i%AI_FORCE_PERM.length];}
{const _lean=aiLean;aiLean=function(p){const L=_lean(p),f=aiForcedLead(p);return f?[f].concat(L.filter(d=>d!==f)):L;};}
{const _pk=aiPickDomain;aiPickDomain=function(p){const f=aiForcedLead(p),th=ST[AI_FORCE_LEAD.to]||SOV;
  if(f&&aiDv(p,f)<Math.min(th,SOV)){delete PT(p).aiDP;return {dom:f,why:"forced lead (test): "+f+" to "+AI_FORCE_LEAD.to};}
  return _pk(p);};}
