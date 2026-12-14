// info_report.js — what game information the AI reads at each decision (SIM_INFO=1 runs), grouped into the pieces of
// information a player sees, with where the board shows each one at that moment.
//   node info_report.js <tag | path to games.jsonl> [--out file.md]
// Reads rec.info from every game (engine/info_probe.js). A piece of information counts for a decision when the AI's own code
// called one of its functions or read one of its board fields directly during that decision (once per decision).
"use strict";
const fs = require("fs"), path = require("path");
const a = process.argv.slice(2), tag = a.find(x => !x.startsWith("--")), oi = a.indexOf("--out");
const file = fs.existsSync(tag) ? tag : path.join(__dirname, "..", "lab_out", "sim", tag, "games.jsonl");
const out = oi >= 0 ? a[oi + 1] : path.join(path.dirname(file), "info_access.md");

// piece of information: functions (direct calls), own board fields, rival board fields; where the board shows it; level
//   level: "screen" (on screen in the Realm view at that moment), "click" (one click / hover away), "elsewhere" (another tab or
//   a rival's Empire), "none" (the board doesn't show it; the player works it out)
const INFO = [
  ["Your Gold (Treasury)", [], ["treasury"], [], "HUD Gold · Players table", "screen"],
  ["Your income this Season", ["seasonNet", "hudData", "tradeRaw", "settTax", "boardMetrics", "seasonEcon", "computeEarned", "calcMetrics"], [], [], "Players table net · HUD Gold popup breakdown", "screen"],
  ["Your income next Season / over the year", ["nextSeason", "yearBase", "winterInfraUp", "winterSupply"], [], [], "Empire tab · Gold section Season strip (each Season's gold); the HUD Gold popup shows this Season and links there", "elsewhere"],
  ["Army costs (Supply, Muster, Retinue change)", ["musterSupply", "raiseCost", "retinueSwapCharge", "armyImportSupply", "armyUpkeep"], [], [], "Muster / Outfit options", "click"],
  ["Your Public Order", ["pietyBlocked", "poModRows"], ["po", "poMods"], [], "HUD PO · popup breakdown", "screen"],
  ["Your Domain values & Standings", ["dpGained", "dpSpend", "standingFxOf", "standingHit", "tallySupportOf", "holdDom", "dbActive", "domBand", "tStand", "epSources"], ["domains", "dp", "dpLog"], [], "HUD Domains · popup Standing effects", "screen"],
  ["Your Influence (pool, cap per vote)", ["inflPool", "innateInf", "voteCap"], [], [], "HUD Influence · popup · vote box", "screen"],
  ["Your Holdings, Infrastructure & their keywords", ["pActive", "srcMatch", "srcHas", "hitOf", "efxOf", "effList", "fxOf", "boardFx", "infraOn", "itm", "hamletRoot"], ["placed", "infra", "wonders", "faction", "facInfra", "itimer", "idmg", "ishut"], [], "Empire tab · Settlement card · Holding popover", "click"],
  ["Your Settlements (tier, Range, tax, Garrisons)", ["settCount", "settReach", "settUnbuilt", "capitalOfP", "garrisonOf", "garrisonsOf", "settById", "settMeta", "settTier"], ["settlements"], [], "map · Settlement card", "screen"],
  ["Your Armies (where, state, Morale)", ["armyHex", "armyHeld", "armyBlocked", "armyInside", "effMorale", "musterLimit", "moveRange", "engageTargets", "armyHeldBy", "blockedMoveFails", "sideUnlocks0", "armyUnlocks"], ["armies", "lastBattle"], [], "map · Army card", "screen"],
  ["Legal actions, targets & costs", ["buildOpts", "improveOpts", "repairOpts", "expandOpts", "musterOpts", "canMuster", "actCost", "actRestrict", "envoyBlocked", "expediteWhy", "expandEraWhy", "pfActs", "pfTargets", "pfSubs", "pfSpec", "pfInsteadSrc", "actDom", "convertPick", "convertWhyNot", "garrisonTargets", "buildPlaces", "personalEnvoys", "edictClosed", "actReqFlag", "allianceOK", "moveArmyTo"], [], [], "declaring: the action names you can afford, per Domain; targets and Build options only in the Perform form after the tally", "partial"],
  ["Edicts & Renown standings", ["edictTotal", "edictCount", "edictHeldNow", "edictPer", "edictDone", "edictSpent"], ["edictLog", "edictTimers", "edictPending"], ["edictLog", "edictTimers", "edicts"], "HUD Renown · popup per player · Players table", "screen"],
  ["Era, Season, turn", ["currentEra", "declineEra", "declineTurn", "curSeason", "tTurn", "tPhase", "eraRec", "seasonPh", "seasonExtra", "seasonExtraNow", "isSpring", "councilDomNow", "councilActNow", "eraActions"], [], [], "turn ribbon · Season plate", "screen"],
  ["Relations (war, treaties, alliances, Vassals)", ["effPair", "alliedP", "atWarPair", "sameAlliance", "topSuz", "isVassal", "hasRoad", "playerAtWar"], [], [], "Diplomacy table (opens itself each Diplomacy step; dock chip otherwise) · Players row hover card", "click"],
  ["Diplomacy step (offers, cap, who's done)", ["dsOn", "dsKey", "dsDone", "dsCap", "dsUsed", "dsAgreed", "dsTypes", "dsPartner", "dsWho", "dsAllDone", "dsEmb", "dsEmbDue", "dsOffer", "dsAccept", "dsClose"], [], [], "Your Move · Diplomacy panel", "screen"],
  ["Highest Bidder", ["hbBest", "hbPatron", "hbWindow", "isHB"], [], [], "Diplomacy panel (bids)", "screen"],
  ["This turn's Edicts on the table (sends, votes, tally)", ["withSlots", "envSlots", "slotOpen", "opposeBlock", "envLabel", "tOutcome", "endorsedBonus", "performEval", "comboEval", "tallySupportOf", "failPassFx", "condFailFx", "hbPatron"], [], [], "Phase panel · tally", "screen"],
  ["Map: territory, borders, Province, terrain", ["terrOwners", "bordersOf", "provinceOf", "mapSetts", "mapArmies", "hexDist", "hexNb", "hexFree", "settHex", "terrainBlock", "settleWhere", "charterFlags", "cellPlayer", "cellSett", "reachOwners", "reachBonus", "presR", "occupants"], [], [], "map", "screen"],
  ["Bandits & Outlaw Country", ["unrestCamps", "outlawOf", "banArmyAt", "banditDomain", "banLO", "banOpt", "banditArmy", "armBandits"], [], [], "map · Bandit camp card", "screen"],
  ["Sieges & other Realm Timers", ["realmTimers", "siegeOn", "settBesieged", "siegeState", "siegeCalc"], [], [], "map badges · Settlement card · log Timers", "click"],
  ["Battle sides & Tactics allowed", ["battle", "sideArmy", "sideCalc", "tacOK", "randomTacticPool", "eqCode", "bq", "bqAdd", "tacAllowed"], [], [], "Battle screen", "screen"],
  ["Rival Gold", [], [], ["treasury"], "Players table", "screen"],
  ["Rival income over the year", [], [], ["yearNet"], "their Empire tab · Gold section Season strip (click their row); Players table: this Season's net only", "elsewhere"],
  ["Rival Domain values", [], [], ["domains", "dp", "dpGot"], "Players table", "screen"],
  ["Rival Public Order", [], [], ["po"], "Players table", "screen"],
  ["Rival Armies", [], [], ["armies"], "map · Army card · Players table count", "screen"],
  ["Rival Settlements & Holdings", [], [], ["settlements", "placed", "infra", "wonders", "faction", "facInfra", "itimer", "idmg", "ishut"], "map Settlement card · their Empire (click their row)", "click"],
  ["Rival Condemned / Piety Influence", [], [], ["condemned", "pietyInfl"], "tally log only", "elsewhere"],
  ["Duress (who pushed a rival to the PO floor)", [], [], ["duress"], "Renown drawer: the target's Duress timer (t/N); who is applying it is not named", "click"],
  ["Rival culture", [], [], ["culture"], "Players row (seat menu tooltip) · hover card", "click"],
];
const IGN_FN = new Set(["tCur", "tCurW", "tnow", "withBoard", "recomputePC", "mapState", "decodeGrid", "hk", "pk", "diplo", "seated", "seatMap", "tSeats", "seatFloor", "pById", "tOrder", "hostP", "playerOfBoard", "srcKeys", "syncMapTiers", "lockOn", "tGold"]);
const IGN_FLD = new Set(["tbl", "culture_own", "instUsed", "gseen", "glog"]);
const LVL = { screen: "on screen", partial: "partly on screen", click: "one click", elsewhere: "elsewhere", none: "NOT SHOWN" };

const G = fs.readFileSync(file, "utf8").trim().split("\n").map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(g => g && g.rec && g.rec.info);
const T = {};
G.forEach(g => Object.entries(g.rec.info).forEach(([k, x]) => { const t = T[k] || (T[k] = { n: 0, ph: {}, fn: {}, own: {}, riv: {} }); t.n += x.n;
  ["ph", "fn", "own", "riv"].forEach(f => Object.entries(x[f] || {}).forEach(([q, c]) => t[f][q] = (t[f][q] || 0) + c)); }));
// share of a decision kind's decisions that touched a piece of information: upper bound = the max over its members (members
// are counted once per decision each, not jointly; the max is a lower bound on the joint share, which is what is reported)
const share = (t, I) => Math.max(0, ...I[1].map(f => t.fn[f] || 0), ...I[2].map(f => t.own[f] || 0), ...I[3].map(f => t.riv[f] || 0)) / t.n;
const known = new Set(INFO.flatMap(I => I[1])), knownO = new Set(INFO.flatMap(I => I[2])), knownR = new Set(INFO.flatMap(I => I[3]));
const pct = x => Math.round(100 * x) + "%";
const DECIDE = Object.entries(T).filter(([k]) => k !== "Read the tally").sort((x, y) => y[1].n - x[1].n);
const L = [];
L.push("# What the AI reads at each decision, and where the board shows it", "");
L.push("Run: `" + path.basename(path.dirname(file)) + "` · " + G.length + " games · " + DECIDE.reduce((s, [, t]) => s + t.n, 0).toLocaleString() + " decisions (" + DECIDE.length + " kinds)", "");
L.push("A piece of information counts for a decision when the AI's own code asked for it directly (a board function it called, or a field it read on a player's board), once per decision. \"Where\" is the Realm view at that moment: **on screen**, **one click** (popup / hover / card), **elsewhere** (another tab or a rival's Empire), **NOT SHOWN** (the player has to work it out).", "");
// 1. overall ranking: average share across decision kinds, weighted by decisions
L.push("## 1. Most-read information (all decisions)", "", "| Information | Decisions reading it | Where the board shows it | |", "|---|---:|---|---|");
const tot = DECIDE.reduce((s, [, t]) => s + t.n, 0);
const overall = INFO.map(I => [I, DECIDE.reduce((s, [, t]) => s + share(t, I) * t.n, 0) / tot]).sort((x, y) => y[1] - x[1]);
overall.forEach(([I, s]) => { if (s >= 0.005) L.push("| " + I[0] + " | " + pct(s) + " | " + I[4] + " | " + LVL[I[5]] + " |"); });
// 2. gaps: read often, but not on screen
L.push("", "## 2. Gaps: read in 25%+ of a decision kind, but not on screen at that moment", "", "| Decision | Information | Share | Where |", "|---|---|---:|---|");
DECIDE.forEach(([k, t]) => INFO.forEach(I => { const s = share(t, I); if (s >= 0.25 && I[5] !== "screen") L.push("| " + k + " | " + I[0] + " | " + pct(s) + " | " + I[4] + " (" + LVL[I[5]] + ") |"); }));
// 3. per decision kind
L.push("", "## 3. By decision", "");
DECIDE.forEach(([k, t]) => {
  const ph = Object.entries(t.ph).sort((x, y) => y[1] - x[1]).map(([p, c]) => (p || "?") + " " + pct(c / t.n)).join(", ");
  L.push("### " + k + " — " + t.n.toLocaleString() + " decisions (phase: " + ph + ")", "", "| Information | Share | Where | |", "|---|---:|---|---|");
  INFO.map(I => [I, share(t, I)]).filter(x => x[1] >= 0.05).sort((x, y) => y[1] - x[1]).forEach(([I, s]) => L.push("| " + I[0] + " | " + pct(s) + " | " + I[4] + " | " + LVL[I[5]] + " |"));
  L.push(""); });
// 4. unmapped reads (for checking the grouping)
const um = {}; DECIDE.forEach(([k, t]) => { Object.entries(t.fn).forEach(([f, c]) => { if (!known.has(f) && !IGN_FN.has(f)) um["fn " + f] = Math.max(um["fn " + f] || 0, c / t.n); });
  Object.entries(t.own).forEach(([f, c]) => { if (!knownO.has(f) && !IGN_FLD.has(f) && !/^ai/.test(f) && f !== "culture") um["own ." + f] = Math.max(um["own ." + f] || 0, c / t.n); });
  Object.entries(t.riv).forEach(([f, c]) => { if (!knownR.has(f) && !IGN_FLD.has(f)) um["rival ." + f] = Math.max(um["rival ." + f] || 0, c / t.n); }); });
const umL = Object.entries(um).filter(x => x[1] >= 0.05).sort((x, y) => y[1] - x[1]);
L.push("## 4. Reads not grouped above (max share in any decision kind, 5%+)", "", umL.length ? umL.map(([f, s]) => "`" + f + "` " + pct(s)).join(" · ") : "none", "");
L.push("Left out on purpose: plumbing (`tCur`, `withBoard`, `mapState`, seat lists, …), the AI's own memory fields (`ai…`), and `tbl` (the per-seat turn record, read mostly to ask \"is this seat an AI?\").", "");
fs.writeFileSync(out, L.join("\n"));
console.log("wrote " + out + " (" + G.length + " games)");
