// ---- AI: Monument races (Dec 3 2026) --------------------------------------------------------------------------------------------
// Monuments are unique (Realm Scope: one per game), and 23 of the 24 Monuments in the culture profiles are listed by 2-4 cultures.
// q13 (112 games, 40 turns): 1768 seat chases of a Monument (the Monument among the seat's chains, aiChains); 615 won (35%), 242
// lost to a rival who completed it first (14%, 9.2 turns of chasing each, 2058 Builds made meanwhile), the rest never built.
// aiPlan ranked a seat's Monuments by its own distance only (Domain points to the Standing + 0.7 x Holdings left).
// Now a Monument a rival is also chasing, and is ahead on (its own plan score lower by more than AI_MON_RACE.margin), scores
// AI_MON_RACE.pen higher (= further away), so a Monument nobody is ahead on comes first while one is open. A rival counts as
// chasing it when an AI rival has it among its chains, or a human rival has it in their plan (planOf); the rival's distance is
// the same score on its board. Seats on aiHardPlan (hard seats, 59d_ai_race.js race seats) weigh rivals already: unchanged.
// q19 (board_h25) vs q18: active (87 of 112 games' chains diverged) but no effect: base-plan seats' chases won 42% / lost to a
// rival 11% / never built 47% in both; Edicts 3.92 -> 3.95. Off by default (Dec 3 2026).
// Knob: AI_MON_RACE (env AI_MON_RACE as JSON; {"on":1} = on).
const AI_MON_RACE=Object.assign({on:0,margin:1,pen:4},globalThis.AI_MON_RACE_OVERRIDE||{});
const AI_MR_C={};
{const _ap=aiPlan;
  const own=p=>aiRaceMon(p)||(typeof aiHard==="function"&&aiHard(p)&&aiHardCfg().monuments);   // aiHardPlan seats weigh rivals already
  const base=(q,t)=>{const g=withBoard(q.board,()=>planGoal(t,planCtx()));if(g.taken)return null;return aiDPCost(q,aiStandSteps(R[t].unlock_raw,q))+0.7*g.left;};
  const chasing=(q,t)=>aiOn(q)?_ap(q).slice(0,aiChainsN(q)).some(x=>x.t===t):planOf(q.board).includes(t);
  aiPlan=function(p){const L=_ap(p);if(!AI_MON_RACE.on||L.length<2||own(p))return L;
    const key=tTurn()+"|"+tPhase(),c=AI_MR_C[p.id];if(c&&c.key===key&&c.src===L)return c.out;
    const out=L.map(e=>{let best=null;seated().forEach(q=>{if(sameP(q,p)||!chasing(q,e.t))return;const r=base(q,e.t);if(r!=null&&(best==null||r<best.r))best={r,q};});
      return best&&best.r+AI_MON_RACE.margin<e.score?Object.assign({},e,{score:e.score+AI_MON_RACE.pen,race:best.q.name}):e;}).sort((x,y)=>x.score-y.score);
    AI_MR_C[p.id]={key,src:L,out};return out;};}
