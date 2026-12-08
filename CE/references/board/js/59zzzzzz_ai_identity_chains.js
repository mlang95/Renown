// ai_identity_chains (Dec 7 2026, designer: "I don't want 95% of players building Coliseum"). Two changes to the chain plan:
//  1. Bandit threat puts the troops / gear chain first only for war cultures (AI_TEMPERAMENT war >= AI_IDENT.gearFirstWar).
//     Every seat sees a camp at Setup, so before this every culture whose first troops are Warriors opened on the Coliseum
//     (Courtyard -> Conditioning Field -> Coliseum), peaceful ones included. A seat that actually needs better kit still
//     puts it first (aiGearNeed at the path's gearAt).
//  2. Bandit stance "harness" (the Cunning cultures) works toward Rogue Network (Secret Cellar -> Smuggler's Nook -> Rogue
//     Network: camps in its Province turn on others) from the start, as an extra chain ahead of the rest.
const AI_IDENT={on:true,gearFirstWar:2,harness:"Rogue Network",harnessFirst:true};
{const _g=aiGearFirstOk;aiGearFirstOk=function(p){if(!AI_IDENT.on||!aiTOn())return _g(p);return (+aiTemper(p).war||0)>=AI_IDENT.gearFirstWar&&_g(p);};}
const AI_IDENT_C={};
function aiHarnessChain(p){const b=p&&p.board,t=AI_IDENT.harness;if(!AI_IDENT.on||!b||!aiTOn()||aiTemper(p).bandits!=="harness"||!R[t])return null;
  if((b.placed||[]).some(x=>x.name===t))return null;
  const key=tTurn()+"|"+(b.placed||[]).map(q=>q.name+(q.bt>0?"*":"")).join(",")+"|"+JSON.stringify(b.domains||{}),c=AI_IDENT_C[p.id];if(c&&c.key===key)return c.v;
  const g=withBoard(b,()=>planGoal(t,planCtx()));const v=g.taken||aiLineOffMap(g)?null:{t,g,score:0,first:AI_IDENT.harnessFirst,dp:aiDPCost(p,aiStandSteps(R[t].unlock_raw,p))};
  AI_IDENT_C[p.id]={key,v};return v;}
{const _x=aiExtraChains;aiExtraChains=function(p){const L=_x(p),c=aiHarnessChain(p);return c?L.concat([c]):L;};}
//  3. (Dec 7 2026, designer: "does everyone who builds a Coliseum actually need one?") Peaceful seats (war < gearFirstWar) whose
//     Bandit stance is in AI_IDENT.troopGate.stances (wall, harness: walls or Rogue Network are their answer to Bandits) take no
//     troops / gear chain until Bandits actually hurt them: a Bandit Army within 6 hexes of one of their Settlements, or a Bandit
//     Siege or Pillage on one (aiBanditNear / aiBanditThreat at troopGate.threat). Once that has happened the seat keeps the chain
//     for the rest of the game (b.aiTroopPain), so a half-built line isn't dropped. A seat already holding a troops Holding is unaffected.
AI_IDENT.troopGate={on:true,stances:["wall","harness"],threat:0.8};
function aiTroopGated(p){const G=AI_IDENT.troopGate,b=p&&p.board;if(!AI_IDENT.on||!G||!G.on||!b||!aiTOn())return false;
  const T=aiTemper(p);if((+T.war||0)>=AI_IDENT.gearFirstWar||!G.stances.includes(T.bandits))return false;
  if(b.aiTroopPain)return false;
  if(aiBanditNear(p)||aiBanditThreat(p)>=G.threat){b.aiTroopPain=tTurn();return false;}
  return true;}
{const _t=aiTroopChain;aiTroopChain=function(p){return aiTroopGated(p)?null:_t(p);};}
{const _gc=aiGearChain;aiGearChain=function(p){return aiTroopGated(p)?null:_gc(p);};}
