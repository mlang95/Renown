// ---- A running Pillage is held until it pays (Dec 25 2026) ----
// Only while a player's Pillage doesn't pay every Season (Board Game trial RENOWN_PILLAGE_SUMMER; otherwise nothing changes). An Army that moves
// ends its Pillage, and the AI moved most of them off before Summer (68% never paid). While the next Season step pays (Summer's Extort, or Winter's
// Supply it doesn't owe), a Pillaging Army is left out of the AI's movable Armies, unless one of its own Settlements is besieged.
const AI_PIL_HOLD=Object.assign({on:1,keep:0.5},globalThis.AI_PIL_HOLD_OVERRIDE||{});   // keep: the chance it is still there after a Season that pays nothing
const aiPilTimed=()=>{const E=seasonEcon();return !!(+AI_PIL_HOLD.on&&E&&E.pillage_seasons_player&&E.pillage_seasons_player.length<4);};
const aiPilPays=sea=>{const E=seasonEcon();return E.pillage_seasons_player.includes(sea)||!!(E.pillage_no_supply&&sea===E.bill_season);};
const aiNextSeason=n=>SEAS_ORDER[(SEAS_ORDER.indexOf(curSeason())+n)%SEAS_ORDER.length];
{const _m=aiMovable;aiMovable=function(p){const L=_m.apply(this,arguments);if(!L.some(a=>a.pillage)||!aiPilTimed()||!aiPilPays(aiNextSeason(1)))return L;
  if(realmTimers().some(t=>t.kind==="siege"&&String(t.tp)===String(p.id)))return L;return L.filter(a=>!a.pillage||!!pillageCheck(p,a));};}
// worth of starting one now, against one that pays every Season: the Seasons it will really be there for
{const _w=aiPillageWorth;aiPillageWorth=function(p,a,amt){if(!aiPilTimed()||!(amt>0))return _w.apply(this,arguments);const E=seasonEcon();let k=1,got=0,all=0,j=1;
  for(let n=1;n<=4;n++){const sea=aiNextSeason(n),pays=aiPilPays(sea);all+=j*amt;j*=AI_PILLAGE.keep;if(!pays)k*=AI_PIL_HOLD.keep;
    if(E.pillage_seasons_player.includes(sea))got+=k*amt;if(E.pillage_no_supply&&sea===E.bill_season)got+=k*(+armyUpkeep(a||{},p.board)||0);if(pays)k*=AI_PIL_HOLD.keep;}
  return got/all;};}
