// ---- AI: gold kept against a Destabilize (Settlement Upkeep, Dec 23 2026) ---------------------------------------------------------------
// batch_dec23a: the Winters that ended below 0 had the usual Upkeep but under a third of the usual tax: the seat had spent down to
// ~700 gold by Fall and a rival's Destabilize took a whole Settlement's tax. In Summer and Fall a seat keeps what the loss of its
// richest Settlement a Cunning rival can reach would leave it short in Winter; a seat whose other tax covers the bill keeps nothing.
// (Black Hold's own Winter drain is already out of seasonNet's tax.)  env AI_TAXRISK='{"on":0}' turns it off. AI weights, not rules numbers.
const AI_TAXRISK_DEF={on:1,cunning:2,share:1};
let AI_TXR={};
function aiTaxRisk(p){const C=Object.assign({},AI_TAXRISK_DEF,globalThis.AI_TAXRISK_OVERRIDE||{}),E=seasonEcon(),b=p&&p.board;if(!C.on||!E||!b)return 0;
  const s0=curSeason();if(s0===E.bill_season||s0==="Spring")return 0;
  const k=[tTurn(),b.treasury,(b.placed||[]).length,(b.settlements||[]).length,(b.armies||[]).length].join("|"),c=AI_TXR[p.id];if(c&&c.k===k)return c.v;
  const foes=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q)&&(+((q.board.domains||{}).Cunning)||0)>=C.cunning).map(q=>String(q.id));let v=0;
  if(foes.length&&mapState().grid){const T=terrOwners();let loss=0;(b.settlements||[]).forEach(s=>{const h=settHex(p,s),o=h&&T[h];if(!o||!foes.some(f=>o.has(f))||blackHoldBy(p,s))return;loss=Math.max(loss,settTax(b,s));});
    if(loss>0)v=Math.round(C.share*Math.max(0,loss-Math.max(0,+seasonNet(b,E.bill_season).net||0)));}
  AI_TXR[p.id]={k,v};return v;}
{const _m=aiCashMargin;aiCashMargin=function(p){let v=0;try{v=aiHard(p)?aiTaxRisk(p):0;}catch(e){console.warn("ai tax risk",e);}return Math.max(_m(p),v);};}
