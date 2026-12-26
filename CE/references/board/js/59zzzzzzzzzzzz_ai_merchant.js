// ---- AI: Merchant King by payment (NEW_ECON, Dec 23 2026) ----------------------------------------------------------------------
// batch_dec23a: 13% of seats held the price and never paid it. aiCashOutlook counts the whole Decline as already spent
// (aiDeclineReserve), so they waited, and the Decline took the gold. Gold scores nothing at the end; the purchase is 1 Renown.
//   pay   as soon as the turns to next Winter's bill are covered after it (the Decline not counted); from `late` turns before the
//         end also without that, unless a Monument is still being built
//   save  from turn `from`: once the Treasury holds `near` of the price and today's income would reach it within `ahead` turns,
//         actions that cost gold and don't lead to a Monument or another Renown weigh `hold` times as much
// env AI_MERCHANT='{"save":0}' (or pay) turns a part off. The values are AI weights, not rules numbers.
const AI_MERCH_DEF={pay:1,late:12,save:1,from:14,near:0.6,ahead:5,hold:0.35};
function aiMerchCfg(){return Object.assign({},AI_MERCH_DEF,globalThis.AI_MERCHANT_OVERRIDE||{});}
function aiMerchHorizon(){return +aiHardCfg().horizon||40;}
function aiMerchPay(p){const C=aiMerchCfg(),b=p.board,c=edictBuyable(b,"Wealth");if(!c)return false;const left=aiMerchHorizon()-tTurn();if(left<=0)return true;
  if(aiCashOutlook(p,0,c-(C.pay?aiDeclineReserve(p):0)).low>=0)return true;
  if(!C.pay||left>C.late)return false;
  return !(b.placed||[]).some(x=>+x.bt>0&&+x.bt<=left&&R[x.name]&&R[x.name].monument);}
function aiMerchSaving(p){const C=aiMerchCfg(),b=p&&p.board,c=+(EDICTS.Wealth||{}).buy||0;if(!C.save||!b||!c||edictDone(b,"Wealth")||tTurn()<C.from)return false;
  let g=+b.treasury||0;if(g>=c)return true;if(g<C.near*c)return false;
  const i0=SEAS_ORDER.indexOf(curSeason()),n=Math.min(C.ahead,aiMerchHorizon()-tTurn());
  for(let k=1;k<=n;k++){g+=Math.round(seasonNet(b,SEAS_ORDER[(i0+k)%SEAS_ORDER.length]).net||0);if(g>=c)return true;}
  return false;}
{const _cand=aiCandidates;aiCandidates=function(p){const L=_cand(p);if(!aiHard(p))return L;let sv=false;try{sv=aiMerchSaving(p);}catch(e){console.warn("ai merchant",e);}if(!sv)return L;const h=aiMerchCfg().hold;
  L.forEach(c=>{const s=c.serves||{};if((+s.monuments||0)>0||(+s.edicts||0)>0)return;if(!((+(actCost(c.act,c.sub,p)||{}).gold||0)>0||c.act==="Muster"))return;
    c.score*=h;c.why=(c.why||"")+" · saving for "+rnName("Wealth")+" ×"+h;});return L;};}
