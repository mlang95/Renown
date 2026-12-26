// ---- Syndicate Hub and Outlaw Rookery (trial RENOWN_ROOKERY, Dec 26 2026) ----
// Which Holding their owner Razes; without either of them a seat Razes as before. What it looks for, best first: a Monument about to be finished or standing
// when the game ends, any other Monument, a Holding that arms an enemy at war, then income. More for the leader, a player at war, and one who can pay the Extort.
const AI_ROOK=Object.assign({on:1,mon:3,monEnd:8,bt:2.5,arms:2,lead:1.5,war:1.3,poor:0.7,share:0.3,endorsed:0.6},globalThis.AI_ROOK_OVERRIDE||{});
const aiRookExt=()=>+((/Extort (\d+)/i.exec(String((EOUT.Cunning||{}).endorsed||""))||[])[1]||0);   // an Endorsed Cunning action's Extort
const aiRookOwner=p=>!!+AI_ROOK.on&&(srcMatch(p.board,"raze_repair").length>0||srcMatch(p.board,"season_action").some(x=>x.m[3]==="Raze"));
function aiRookVal(p,q,v){const left=Math.max(0,(+RC.GAME_TURN_LIMIT||50)-tTurn()),bh=v.startsWith("bh:"),x=(q.board.placed||[]).find(y=>String(y.id)===v.slice(bh?3:2));if(!x||(!bh&&!v.startsWith("h:")))return 0.5;
  const mon=!!(R[x.name]||{}).monument;let s;
  if(bh)s=mon?((+x.bt||0)<=left&&(+x.bt||0)+razeTimerPlus()>left?AI_ROOK.monEnd:AI_ROOK.bt):0.8;
  else if(mon)s=left<razeTime(p)?AI_ROOK.monEnd:AI_ROOK.mon;
  else s=1+Math.min(1,Math.max(0,+(aiBuildEcon(q,x.name)||{}).net||0)/2000)+(effPair(p.id,q.id).war&&(typeof aiGearGain==="function"&&/^g_arms$/.test((R[x.name]||{}).group||""))?AI_ROOK.arms-1:0);
  const top=Math.max(...D.players.filter(z=>!sameP(z,p)).map(edictTotal));
  return s*(edictTotal(q)>=top?AI_ROOK.lead:1)*(effPair(p.id,q.id).war?AI_ROOK.war:1)*((+q.board.treasury||0)<aiRookExt()?AI_ROOK.poor:1);}
// the best legal Raze for this Envoy or Holding action: {rec, why, val}
function aiRookPick(p,E){let best=null;pfTargets(E,"Raze").forEach(t=>{if(!t.ok)return;const q=pById(t.v);if(!q||alliedP(p,q))return;
  (pfSubs(p,"Raze",t.v)||[]).forEach(o=>{if(o.dis)return;const val=aiRookVal(p,q,o.v);if(!best||val>best.val)best={val,why:"Raze "+q.name+"'s "+o.label,rec:{action:"Raze",target:t.v,sub:o.v,place:"",ts:tnow()}};});});return best;}
{const _r=aiRecFor;aiRecFor=function(p,E){return E&&E.standingAction==="Raze"&&aiRookOwner(p)?aiRookPick(p,E):_r.apply(this,arguments);};}
// its Cunning Envoys: the same pick, in place of the first Ward's top-most Holding
{const _c=aiCandidates;aiCandidates=function(p){const L=_c.apply(this,arguments);if(!L.length||!aiRookOwner(p))return L;const i=L.findIndex(c=>c.act==="Raze");if(i<0)return L;
  const b=aiRookPick(p,{owner:p,dom:"Cunning",out:"Endorsed",net:4,votes:[]});if(!b)return L;L[i]=Object.assign({},L[i],{tgt:b.rec.target,sub:b.rec.sub,score:L[i].score*Math.min(3,Math.max(0.5,b.val/1.5)),why:b.why});
  return L.sort((x,y)=>y.score-x.score);};}
// prices for the board-worth table (59t): one Endorsed Cunning action, and the share of a seat's Envoys that are Endorsed ones of that Domain
function aiRookAct(a,HC){const d=/gain Doubt \+(\d+)/.exec(String(((DATA.actions||{})[a]||{}).effect||""));return Math.max(0,aiRookExt()-(+(actCost(a)||{}).gold||0))+((+RC.CUNNING_DOUBT||0)+(d?+d[1]:0))*HC.wRivalDoubt;}
function aiRookShare(p,dom){return aiDoms(p).includes(dom)?AI_ROOK.share*AI_ROOK.endorsed:AI_ROOK.share*AI_ROOK.endorsed*0.5;}
