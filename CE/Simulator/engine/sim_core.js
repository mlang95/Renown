// sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach).
// Drives one all-AI game: setup (map, Age, culture, faction, Deploy, Starting Holdings, Wild Outlaw Country, check-in),
// then every phase of every turn through the board's own rules and AI, resolving Battles with the board's dice.
// Records a per-turn snapshot of every player plus event streams (gold ledger, Envoys, Battles, treaties, wars, Edicts).
var SIM = (function () {
  const REC = { turns: [], ledger: [], envoys: [], battles: [], events: [], stuck: [], flags: [], warLog: [] };
  // war log: what each Move did for a seat at war (the board's aiMove return, wrapped here so the board itself is unchanged),
  // and after each turn a snapshot of every warring seat's Armies — where war marches stall
  // every Envoy decision note the AI writes (aiNote keeps only the last one per seat): REC.envoyNotes [turn, pid, text]
  REC.envoyNotes = [];
  if (globalThis.AI_DEBUG) { globalThis.AI_REJECTS = []; REC.rejects = globalThis.AI_REJECTS; }   // set by load_board.js from env AI_DEBUG
  if (typeof aiNote === "function") { const _an = aiNote; aiNote = function (p, txt) { if (/Envoy|^Uprising|^Insurrection/.test(String(txt))) REC.envoyNotes.push([tTurn(), p.id, String(txt).slice(0, 220)]); return _an(p, txt); }; }
  const WAR_MOVES = {};
  // every Move's result, every seat (not only seats at war): REC.moves [turn, pid, text]
  REC.moves = [];
  if (typeof aiMove === "function") { const _am = aiMove; aiMove = function (p) { const r = _am(p); (WAR_MOVES[String(p.id)] = WAR_MOVES[String(p.id)] || []).push(String(r || "")); REC.moves.push([tTurn(), p.id, String(r || "").slice(0, 160)]); return r; }; }
  // ---- role efficacy (Dec 3 2026; record-only: wrapped here, the board is unchanged) ----------------------------------------
  //   REC.votes   every applied Envoy: [turn, owner pid, Domain, Works 0/1, innate, Support, Oppose, net, outcome,
  //               [[voter pid, "S"|"O", Influence, effective]], [pivotal voter pids: without that vote the outcome band changes], fixed 0/1]
  //   REC.doubt   Doubt a player caused another (gainDoubt with a source): [turn, victim pid, Doubt applied, [[by pid, kind]]]
  //   REC.extort  every Extort: [turn, from pid | "camp", to pid | "camp", gold taken, why]
  //   turns[].doubtMods  standing Doubt modifiers on the seat with a source: [[modifier, n, [by pids]]]
  REC.votes = []; REC.doubt = []; REC.extort = [];
  { const VSEEN = new Set();
    if (typeof tApply === "function") { const _ta = tApply; tApply = function (R) { const r = _ta(R); try {
      ((R && R.envoys) || []).forEach(E => { if (!E || !E.done || !E.owner) return; const k = tTurn() + ":" + E.id; if (VSEEN.has(k)) return;
        if (!(((tCur(E.owner) || {}).applied || {})[E.id])) return; VSEEN.add(k);
        const V = (E.votes || []).filter(v => (v.a === "S" || v.a === "O") && v.who);
        const piv = typeof E.net === "number" ? V.filter(v => tOutcome(E.net - (v.a === "S" ? (+v.eff || 0) : -(+v.eff || 0))) !== tOutcome(E.net)).map(v => v.who.id) : [];
        REC.votes.push([tTurn(), E.owner.id, E.dom || "", E.council ? 1 : 0, +E.innate || 0, +E.sup || 0, +E.opp || 0, E.net, E.out || "",
          V.map(v => [v.who.id, v.a, +v.x || 0, +v.eff || 0]), piv, E.fixed ? 1 : 0]); }); } catch (e) {} return r; }; }
    if (typeof gainDoubt === "function") { const _gd = gainDoubt; gainDoubt = function (b, n, turn, by) { const r = _gd(b, n, turn, by); try {
      if (r > 0 && by && by.length) { const v = playerOfBoard(b); REC.doubt.push([tTurn(), v ? v.id : null, r, by.map(x => [x.pid, x.kind || ""])]); } } catch (e) {} return r; }; }
    if (typeof extortGold === "function") { const _eg = extortGold; extortGold = function (from, to, amt, why, opt) { const r = _eg(from, to, amt, why, opt); try {
      const id = x => !x ? null : x.camp ? "camp" : ((playerOfBoard(x.b) || {}).id ?? null);
      REC.extort.push([tTurn(), id(from), id(to), Math.round(+r || 0), String(why || "").slice(0, 40)]); } catch (e) {} return r; }; } }
  // ---- decision log (REC.decide): at each Envoy declaration, what the seat weighed and what it picked, plus the gates on war.
  //   top     the 10 best candidates [act, score, priority, why] in the order the AI ranked them
  //   pick    the intents it declared (act + target)
  //   offered whether Move / Muster / Declare War / Pillage were candidates at all
  //   war     the Declare War gates: temperament war, cash / Public Order / Bandit threat (aiWarReady), Era, Prowess Standing,
  //           and for each rival: Truce, war, allied, foe reason, edge (aiWarEdge)
  REC.decide = [];
  const r2 = x => Math.round(x * 100) / 100;
  function warGates(p) { try {
    const T = typeof aiTemper === "function" ? aiTemper(p) : {}, b = p.board, cash = aiCashOutlook(p);
    return { temper: T.war != null ? T.war : null, fights: T.fights || "", bandits: T.bandits || "", cashLow: Math.round(cash.low || 0), po: +b.po || 0, floor: aiFaithFloor(p, {}),
      bthreat: r2(aiBanditThreat(p)), ready: typeof aiWarReady === "function" ? !!aiWarReady(p, T) : !!aiStable(p),
      era: currentEra(), eraOk: !!aiEraAllows("Declare War"), prowess: +((b.domains || {}).Prowess) || 0, prowessOk: aiDv(p, "Prowess") >= RIS, mil: aiMil(p),
      rivals: D.players.filter(q => !sameP(q, p)).map(q => { const x = effPair(p.id, q.id);
        return { pid: q.id, truce: +x.truce || 0, war: !!x.war, ally: !!alliedP(p, q), foe: aiFoe(p, q) || "", edge: r2(aiWarEdge(p, q)), mil: aiMil(q),
          restrict: actRestrict(p, "Declare War", q).length > 0,
          home: typeof aiWarHome === "function" ? !!aiWarHome(p, q).ok : null, reach: typeof aiWarReach === "function" ? !!aiWarReach(p, q).ok : null }; }),
      wm: typeof aiWM === "function" && typeof aiWMOn === "function" && aiWMOn(p) ? !!aiWM(p).machine : null };
  } catch (e) { return { error: String(e).slice(0, 120) }; } }
  if (typeof aiDeclare === "function") { const _ad = aiDeclare; aiDeclare = function (p) {
    let top = [], offered = {};
    try { const L = aiCandidates(p); L.forEach(c => { if (/^(Move|Muster|Declare War|Pillage|Demand Tribute)$/.test(c.act)) offered[c.act] = Math.max(offered[c.act] || 0, r2(c.score || 0)); });
      top = L.slice(0, 10).map(c => [c.act, r2(c.score || 0), c.prio || "", String(c.why || "").slice(0, 110)]); } catch (e) { top = [["error", 0, "", String(e).slice(0, 100)]]; }
    const r = _ad.apply(this, arguments), P = PT(p).aiPlan;
    REC.decide.push({ t: tTurn(), pid: p.id, top, offered, pick: P && P.turn === tTurn() ? P.list.map(x => [x.dom, x.act, x.tgt || "", String(x.sub || "").slice(0, 30)]) : [],
      surv: aiSurvival(p).why, war: warGates(p) });
    return r; }; }
  // ---- Army log (REC.armies), every seat every turn after the Rest Phase: each Army's size, whether it is full, inside a Settlement,
  // its Endurance, and against the nearest Bandit camp: distance, size, chance to win (aiWinChance) and whether the hunt test passes
  REC.armies = [];
  function armySnap() { const M = mapState();
    D.players.forEach(p => (p.board.armies || []).forEach(a => { try {
      const h = armyHex(p, a), mv = aiMovable(p).includes(a);
      let near = null; Object.keys(M.camps || {}).forEach(k => { if (M.camps[k].out || !h) return; const d = hexDist(hk(h), hk(k)); if (!near || d < near.d) near = { k, d, n: +M.camps[k].n || 0 }; });
      let w = null, ok = null; if (near) { const o = sideArmy({ kind: "bandit", camp: near.k }).a; if (o && (+o.count || 0) > 0) { w = r2(aiWinChance(a, o)); ok = !!aiHuntOk(a, { kind: "bandit", camp: near.k }); } }
      REC.armies.push({ t: CUR_T, pid: p.id, aid: a.id, ret: a.retinue || "", wpn: a.ranged && a.ranged !== "None" ? a.ranged : a.weapon || "", shd: a.shield || "", n: +a.count || 0, full: aiFull(a), mus: !!(a.muster && a.muster.n > 0), inside: !!armyInside(p, a),
        end: +a.endurance || 0, movable: mv, camp: near ? { d: near.d, n: near.n, w, ok } : null, up: Math.round(armyUpkeep(a) || 0) });
    } catch (e) { REC.armies.push({ t: CUR_T, pid: p.id, error: String(e).slice(0, 100) }); } })); }
  function warSnapshot() {
    D.players.forEach(p => { const foes = D.players.filter(q => !sameP(q, p) && effPair(p.id, q.id).war); if (!foes.length) return;
      const arms = (p.board.armies || []).filter(a => (+a.count || 0) > 0 || (a.muster && a.muster.n > 0));
      const dist = a => { const h = armyHex(p, a); let d = 1e9; foes.forEach(q => (q.board.settlements || []).forEach(s => { const k = settHex(q, s); if (h && k) d = Math.min(d, hexDist(hk(h), hk(k))); })); return d; };
      REC.warLog.push({ t: tTurn(), pid: p.id, culture: p.board.culture, armies: arms.map(a => ({ r: a.retinue, n: +a.count || 0, mus: !!(a.muster && a.muster.n > 0), inside: !!armyInside(p, a), mov: aiMovable(p).includes(a), d: dist(a) })),
        moves: WAR_MOVES[String(p.id)] || [] }); });
    Object.keys(WAR_MOVES).forEach(k => delete WAR_MOVES[k]); }
  const SEEN = {};                                                                          // pid -> placed ids / infra already recorded
  let CUR_T = 0;
  // ---- event taps: wrap the board's own functions so every gold / Faith / Doubt movement is booked ----
  const pidOf = b => { const p = (D.players || []).find(q => q.board === b); return p ? p.id : null; };
  const cat = why => { const s = String(why || "");   // Extorts keep their cause ("Extorted by Bandits (Bandit Pillage")
    if (/^Extorted/.test(s)) return s.replace(/ of .*$/, "").replace(/[:·].*$/, "").trim().slice(0, 60);
    return s.split(/[:·(]/)[0].trim().slice(0, 40) || "other"; };
  const _tGold = tGold;
  tGold = function (b, v, why) { const r = _tGold.apply(this, arguments); if (v) REC.ledger.push([CUR_T, pidOf(b), cat(why), Math.round(+v || 0)]); return r; };
  const _gainDoubt = gainDoubt;
  gainDoubt = function (b, n) { const r = _gainDoubt.apply(this, arguments); REC.ledger.push([CUR_T, pidOf(b), "~doubt", +r || 0]); return r; };
  const _addFaith = addFaith;
  addFaith = function (b, n) { const r = _addFaith.apply(this, arguments); REC.ledger.push([CUR_T, pidOf(b), "~faith", +r || 0]); return r; };
  // gold by source: at each Empire Phase, the gold every Holding / Infrastructure / Wonder pays this Season ([t, pid, season, {name: gold}];
  // "~other" = paid Holding-side gold no source claimed). Mirrors calcMetrics + seasonBase + seasonDblGold.
  REC.gsrc = [];
  const goldBySource = (b, sea) => withBoard(b, () => {
    const have = new Set(Object.keys(PC)), { earned, tc } = computeEarned(have), m = calcMetrics(have, earned, tc), E = seasonEcon();
    const hs = E ? sea === E.holding_season : true, out = {}, add = (n, v) => { if (v) out[n] = (out[n] || 0) + v; };
    const nat = Object.keys(PC).filter(n => NATURAL.has(n)).reduce((a, n) => a + PC[n], 0) + (SIMPLE ? S.placed.filter(p => p.fac && pActive(p) && !NATURAL.has(p.name)).length : 0);
    const eat = (n, atoms, q) => (atoms || []).forEach(a => { if (a.cat !== "gold") return;
      if (a.scale) { if (hs) add(n, a.scale.per * (a.scale.of === "natural" ? nat : (tc[cap(a.scale.of)] || 0)) * q); return; }
      if (!a.flat) return; if (a.season) { if (a.season === sea) add(n, a.val * q); return; } if (hs) add(n, a.val * q); });
    Object.keys(PC).forEach(n => { const r = R[n] || {}; eat(n, r.innate, PC[n]); if (r.mastery_raw && earned[n]) eat(n, r.mastery, PC[n]); });
    Object.keys(S.infra || {}).filter(infraOn).forEach(n => eat(n, INFRA[n].atoms, 1));
    Object.keys(S.wonders || {}).filter(infraOn).forEach(n => eat(n, WON[n].atoms, 1));
    if (hs) { srcMatch(S, "gold_per_craft").forEach(x => add(x.n, +x.m[1] * (m.craft || 0)));
      } srcMatch(S, "gold_per_treasury").forEach(x => { if (!(+x.m[2] > 0)) return; const sm = /\bIn (Spring|Summer|Fall|Winter)\b/i.exec(x.m[0]); if (sm ? sm[1] === sea : hs) add(x.n, Math.floor(Math.max(0, +S.treasury || 0) / +x.m[2]) * +x.m[1]); });
    const hamS = new Set((S.settlements || []).filter(s => s.tier === "Hamlet").map(s => String(s.id))), hamN = S.placed.filter(p => pActive(p) && !p.fac && hamS.has(String(p.sid))).length;
    const gAt = at => (at || []).reduce((a, x) => a + (x.cat !== "gold" || x.season ? 0 : x.scale ? x.scale.per * (x.scale.of === "natural" ? nat : x.scale.of === "hamlet" ? hamN : (tc[cap(x.scale.of)] || 0)) : x.flat ? x.val : 0), 0);   // the repeat: flat and scaling gold (tierGoldFor, Dec 4 2026)
    const tier = SEASON_DBL_TIER(sea), typ = SEASON_DBL_TYPE(sea);   // Fall: Hamlet Holdings pay again; "<Type> Income is doubled"
    if (tier) (S.placed || []).forEach(p => { if (p.fac || !pActive(p) || p.sid == null) return; const st = (S.settlements || []).find(x => String(x.id) === String(p.sid));
      if (st && st.tier === tier) add(p.name, gAt((R[p.name] || {}).innate)); });
    if (typ) Object.keys(PC).forEach(n => { const r = R[n] || {}; if (r.type === typ) (r.innate || []).forEach(a => { if (a.cat === "gold" && a.flat && !a.season && !a.scale) add(n, a.val * PC[n]); }); });
    if (srcHas(S, "fall_twice") && sea === "Fall") Object.keys(PC).forEach(n => ((R[n] || {}).innate || []).forEach(a => { if (a.cat === "gold" && a.flat && a.season === "Fall") add("Manor House", a.val * PC[n]); }));
    const paid = (hs ? (m.gold || 0) + (m.scale || 0) : 0) + ((m.seasonAdd || {})[sea] || 0) + seasonDblGold(S, sea), got = Object.values(out).reduce((a, v) => a + v, 0);
    if (Math.round(paid - got)) out["~other"] = Math.round(paid - got);
    return out; });
  // Black Hold each Winter (Dec 23 2026): [turn, pid, rivals in Reach, Settlements, gold, the nearest Settlement's tax, the nearest of each rival's]
  REC.bhold = [];
  { const _bs = banditSkims, seen = {}; banditSkims = function () { const L = _bs.apply(this, arguments);
      try { const by = {}; L.forEach(x => { if (/\(Black Hold\)$/.test(x.what || "")) (by[x.by] = by[x.by] || []).push(x); });
        Object.keys(by).forEach(id => { const p = pById(id), key = CUR_T + "|" + id, mine = (p.board.settlements || []).map(s => settHex(p, s)).filter(Boolean).map(hk);
          const rows = by[id].map(x => { const s = settById(x.p, x.key.split(":")[1]), k = s && settHex(x.p, s); return { q: String(x.p.id), amt: x.amt, d: k ? Math.min(...mine.map(m => hexDist(m, hk(k)))) : 99 }; }).sort((a, b) => a.d - b.d);
          const first = {}; rows.forEach(r => { if (!(r.q in first)) first[r.q] = r.amt; });
          const row = [CUR_T, pidOf(p.board), Object.keys(first).length, rows.length, Math.round(rows.reduce((t, r) => t + r.amt, 0)), Math.round(rows[0].amt), Math.round(Object.values(first).reduce((t, v) => t + v, 0))];
          if (key in seen) REC.bhold[seen[key]] = row; else { seen[key] = REC.bhold.length; REC.bhold.push(row); } }); } catch (e) { }
      return L; }; }
  const _empEconomy = empEconomy;
  empEconomy = function (b) { try { const g = goldBySource(b, curSeason()); if (Object.keys(g).length) REC.gsrc.push([CUR_T, pidOf(b), curSeason(), g]); } catch (e) { REC.gsrc.push([CUR_T, pidOf(b), curSeason(), { "~error": String(e).slice(0, 80) }]); }
    return _empEconomy.apply(this, arguments); };
  const _warOn = warOn;
  warOn = function (c, o, q) { const was = effPair(o.id, q.id).war; const r = _warOn.apply(this, arguments); if (!was && effPair(o.id, q.id).war) REC.events.push({ t: CUR_T, kind: "war", a: o.id, b: q.id }); return r; };
  const _aiApplyTreaty = aiApplyTreaty;
  aiApplyTreaty = function (p, q, type) { REC.events.push({ t: CUR_T, kind: "treaty", a: p.id, b: q.id, type }); return _aiApplyTreaty.apply(this, arguments); };
  // the Diplomacy step and Negotiate sign Treaties through applyTreaty (not aiApplyTreaty): record those too
  if (typeof applyTreaty === "function") { const _applyTreaty = applyTreaty;
    applyTreaty = function (p, q, type) { REC.events.push({ t: CUR_T, kind: "treaty", a: p.id, b: q.id, type }); return _applyTreaty.apply(this, arguments); }; }
  // Alliances left, and what each member left behind did about it (Dec 24 2026)
  if (typeof allyLeave === "function") { const _al = allyLeave; allyLeave = function (p) { const L = _al.apply(this, arguments); REC.events.push({ t: CUR_T, kind: "ally_left", a: p.id, n: L.length }); return L; };
    const _aw = allyWar; allyWar = function (m, q) { const r = _aw.apply(this, arguments); if (r) REC.events.push({ t: CUR_T, kind: "ally_war", a: m.id, b: q.id }); return r; }; }
  // ---- build plans (sim_runner --plans): a seat may be told which Retinue Holding to chase, which Domains to lead with and
  // the strongest Retinue it fields. A seat without a plan plays the board's AI unchanged.
  //   target   Holding put at the head of the seat's chain plan (Coliseum, War College, a Monument …)
  //   lean     Domains ranked first in the seat's lean (the culture's own follow)
  //   retinue  the strongest Retinue the seat raises (by cost); weaker ones stay allowed
  //   then     more Holdings to chase after the target, in order (a target another seat has built first is passed over)
  //   domains  Domain points to reach once the targets' Standings are met ({"Piety": 10})
  const planOf = p => (PT(p) || {}).simPlan || null;
  const planNow = p => { const pl = planOf(p), b = p.board; if (!pl || !pl.target) return null; if (!pl.then) return pl.target;
    return [pl.target].concat(pl.then).find(n => R[n] && !(b.placed || []).some(x => x.name === n) && !withBoard(b, () => planGoal(n, planCtx())).taken) || pl.target; };
  const _aiLean = aiLean;
  aiLean = function (p) { const pl = planOf(p), base = _aiLean.apply(this, arguments);
    if (!pl || !pl.lean || !pl.lean.length) return base;
    return pl.lean.concat(base.filter(d => !pl.lean.includes(d))); };
  const _aiPlan = aiPlan;
  aiPlan = function (p) { const L = _aiPlan.apply(this, arguments), pl = planOf(p);
    const T = planNow(p); if (!T || !R[T]) return L;
    const b = p.board; if ((b.placed || []).some(x => x.name === T)) return L;
    const g = withBoard(b, () => planGoal(T, planCtx())); if (g.taken) { pl.blocked = pl.blocked || CUR_T; return L; }
    const dp = aiDPCost(p, aiStandSteps(R[T].unlock_raw, p));
    return [{ t: T, g, dp, score: -1, plan: true }].concat(L.filter(c => c.t !== T)); };
  // a hard seat's Domain strategy meets its planned Monument's Standings first; once it's built, or someone else has it, the AI's own again
  const _aiHardStrat = aiHardStrat;
  aiHardStrat = function (p) { const pl = planOf(p), x = _aiHardStrat.apply(this, arguments), T = planNow(p);
    const dom = () => { const c = aiHardCur(p), D = (pl || {}).domains; return D && DOMAINS.some(d => c[d] < (D[d] || 0)) ? { t: x.t, v: x.v, A: Object.fromEntries(DOMAINS.map(d => [d, Math.max(c[d], D[d] || 0)])) } : x; };
    if (!pl || !T || !R[T] || !R[T].monument) return x;
    if ((p.board.placed || []).some(q => q.name === T)) return dom();
    const e = aiHardEst(p, T); if (!e) { pl.blocked = pl.blocked || CUR_T; return dom(); }
    if (!e.gap) return dom();
    const cur = aiHardCur(p); return { t: x.t, v: x.v, A: Object.fromEntries(DOMAINS.map(d => [d, Math.max(cur[d], e.x.nd.need[d] || 0)])) }; };
  const _aiSlotRank = aiSlotRank;   // the planned Holding's line claims a shared host's one rider slot first
  aiSlotRank = function (p, c) { const pl = planOf(p); return pl && pl.target && c && c.t === planNow(p) ? -2 : _aiSlotRank.apply(this, arguments); };
  const _aiKit = aiKit;
  aiKit = function (p) { const k = _aiKit.apply(this, arguments), pl = planOf(p);
    if (!pl || !pl.retinue || !EQ.retinues[pl.retinue] || !EQ.retinues[k.retinue]) return k;
    if ((+EQ.retinues[k.retinue].cost || 0) > (+EQ.retinues[pl.retinue].cost || 0)) {
      const u = withBoard(p.board, () => armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned));
      const cap = +EQ.retinues[pl.retinue].cost || 0;
      k.retinue = Object.keys(EQ.retinues).filter(n => (u.retinues.has(n) || n === "Levy") && (+EQ.retinues[n].cost || 0) <= cap)
        .sort((a, b) => (+EQ.retinues[b].cost || 0) - (+EQ.retinues[a].cost || 0))[0] || "Levy"; }
    return k; };
  const _aiOutfit = aiOutfit;   // the Muster pick (aiRaiseRet) takes the dearest affordable Retinue: hold it to the plan's cap too
  aiOutfit = function (p) { const pl = planOf(p), x = PT(p);
    if (pl && pl.retinue && x.aiRaiseRet && EQ.retinues[x.aiRaiseRet] && EQ.retinues[pl.retinue] &&
        (+EQ.retinues[x.aiRaiseRet].cost || 0) > (+EQ.retinues[pl.retinue].cost || 0)) x.aiRaiseRet = aiKit(p).retinue;
    return _aiOutfit.apply(this, arguments); };
  render = function () {}; renderTable = function () {}; renderBattle = function () {};   // nothing to draw
  flash = function () {};
  save = function () {};                                                                    // no storage between steps
  const RNG = () => Math.random();

  // ---- setup ----
  function edgeDist(g, k) { if (typeof mapEdgeDist === "function") return mapEdgeDist(g, k); const a = hk(k), W = +g.width, H = +g.height; let d = 1e9;
    for (let c = 0; c < W; c++) for (const r of [0, H - 1]) d = Math.min(d, hexDist(a, [c, r]));
    for (let r = 0; r < H; r++) for (const c of [0, W - 1]) d = Math.min(d, hexDist(a, [c, r])); return d; }
  function deploy(p, i, zones) {
    const M = mapState(), g = M.grid, V = decodeGrid(g), z = zones[i] || { hexes: [], towns: [], anchor: [0, 0] };
    const land = k => { const h = V.hex[k]; return !!h && h.t !== "water" && h.t !== "mountain" && !terrBlocked(h.t); };
    // Dec 15 2026 (designer): the Town goes on a Hill within CAPITAL_EDGE_RANGE of the edge - the map's starting-zone Hills first
    // (zones aren't seats: N + half N of them), as far as it can get from the Towns already placed (as the board's aiDeploy)
    const others = mapSetts().filter(x => x.cell.type === "Town" && String(x.cell.player) !== String(p.id)).map(x => hk(x.k));
    const ctr = typeof mapCentre === "function" ? mapCentre(g) : [Math.floor((+g.width - 1) / 2), Math.floor((+g.height - 1) / 2)];
    const ce = RC.CAPITAL_EDGE_RANGE != null ? +RC.CAPITAL_EDGE_RANGE : 99, hr = +RC.HAMLET_RANGE || 2, ob = +RC.OUTLAW_BUFFER_RANGE || 2, osz = +BAN.outlawStart || 3;
    const towns = new Set(zones.flatMap(x => (x.towns || []).map(t => t.join(",")))), corner = new Set(zones.filter(x => x.corner).flatMap(x => (x.towns || []).map(t => t.join(","))));   // a shaped map's corners first
    const gap = k => others.length ? Math.min(99, ...others.map(a => hexDist(hk(k), a))) : 12, sm = +RC.SETTLE_MIN_RANGE || 4;
    let cand = Object.keys(V.hex).filter(k => V.hex[k].hill && land(k) && hexFree(k) && edgeDist(g, k) <= ce && gap(k) >= sm)
      .map(k => ({ k, s: (towns.has(k) ? 4 : 0) + (corner.has(k) ? 4 : 0) + Math.min(gap(k), 12) * 0.5 - edgeDist(g, k) * 0.2 + RNG() * 0.6 })).sort((a, b) => b.s - a.s);
    if (!cand.length) cand = Object.keys(V.hex).filter(k => land(k) && hexFree(k) && edgeDist(g, k) <= ce)
      .map(k => ({ k, s: Math.min(gap(k), 12) * 0.5 - edgeDist(g, k) * 0.2 + RNG() * 0.1 })).sort((a, b) => b.s - a.s);
    for (const c of cand.slice(0, 12)) {
      M.cells[c.k] = { type: "Town", player: p.id };
      if (!hamletOn()) {   // NEW_ECON (Dec 23 2026): no Hamlet; Outlaw Country only with Bandits on
        syncMapTiers();
        if (!banOpt("bandits") || outlaw(p, c.k, null, ob, osz, land, ctr)) { if (!charterFlags(p).filter(f => /^(Setup|Settle)/.test(f)).length) return { town: c.k }; clearOutlaw(p); }
        delete M.cells[c.k]; continue;
      }
      // the Hamlet: exactly HAMLET_RANGE away, toward the middle of the map (deploying "in front")
      // (Dec 15 2026: on Grassland, with room for its Wards first)
      const HW = +(((DATA.settlements || {}).Hamlet || {}).wards) || 3, gr = n => { const h = V.hex[n]; return !!h && h.t === "plains" && hexFree(n); };
      const room = k => Math.min(HW, hexNb(k).filter(gr).length);
      const hams = Object.keys(V.hex).filter(k => land(k) && V.hex[k].t === "plains" && hexFree(k) && hexDist(hk(k), hk(c.k)) === hr)
        .sort((a, b) => room(b) - room(a) || hexDist(hk(a), ctr) - hexDist(hk(b), ctr) + (RNG() - 0.5) * 0.2);
      for (const hm of hams.slice(0, 6)) {
        M.cells[hm] = { type: "Hamlet", player: p.id }; syncMapTiers();
        if (outlaw(p, c.k, hm, ob, osz, land, ctr)) { const fl = charterFlags(p).filter(f => /^(Setup|Settle)/.test(f)); if (!fl.length) return { town: c.k, hamlet: hm }; clearOutlaw(p); }
        delete M.cells[hm];
      }
      delete M.cells[c.k];
    }
    // fallback: any legal-looking spot, flags allowed (counted)
    const k = cand[0] && cand[0].k; if (!k) return null; M.cells[k] = { type: "Town", player: p.id };
    if (!hamletOn()) { syncMapTiers(); if (banOpt("bandits")) outlaw(p, k, null, ob, osz, land, ctr); return { town: k, flags: charterFlags(p) }; }
    const hm = Object.keys(V.hex).find(x => land(x) && hexFree(x) && hexDist(hk(x), hk(k)) === hr); if (hm) M.cells[hm] = { type: "Hamlet", player: p.id };
    syncMapTiers(); outlaw(p, k, hm, ob, osz, land, ctr); return { town: k, hamlet: hm, flags: charterFlags(p) };
  }
  // Outlaw Country: seeded exactly OUTLAW_BUFFER_RANGE off the capital, more than that from the Hamlet, grown inside the Province
  function outlaw(p, cap, ham, ob, size, land, ctr) {
    const M = mapState(), own = terrOwners(), mine = k => own[k] && own[k].has(String(p.id));
    const setts = mapSetts().map(x => x.k), ok = k => land(k) && hexFree(k) && !M.outlaw[k] && mine(k) && (!ham || hexDist(hk(k), hk(ham)) > ob) && setts.every(s => hexDist(hk(k), hk(s)) >= ob);
    const seeds = Object.keys(own).filter(k => ok(k) && hexDist(hk(k), hk(cap)) === ob).sort((a, b) => hexDist(hk(b), ctr) - hexDist(hk(a), ctr));   // behind the capital first
    for (const s of seeds) { const zone = [s]; M.outlaw[s] = true;
      while (zone.length < size) { const nx = [...new Set(zone.flatMap(hexNb))].filter(ok).sort((a, b) => hexDist(hk(a), hk(s)) - hexDist(hk(b), hk(s)))[0]; if (!nx) break; M.outlaw[nx] = true; zone.push(nx); }
      if (zone.length >= size) return true; zone.forEach(k => delete M.outlaw[k]); }
    return false;
  }
  function clearOutlaw(p) { const M = mapState(), own = terrOwners(); Object.keys(M.outlaw).forEach(k => { if (M.outlaw[k] === true && own[k] && own[k].has(String(p.id))) delete M.outlaw[k]; }); }
  function startHoldings(p) {
    withBoard(p.board, () => {
      const cap = capitalSett(), ham = S.settlements.find(s => s.tier === "Hamlet");
      const val = n => typeof aiSetupValue === "function" ? aiSetupValue(p, n) : aiHoldValue(n), best = L => L.sort((a, b) => val(b) - val(a) || RNG() - 0.5)[0];          // gold and the Public Order it costs
      for (let i = 0; i < (+RC.SETUP_CAPITAL_PICKS || 0) && cap; i++) { const n = best(NAMES.filter(n => setupRawOK(n, cap.id))); if (n) placeHolding(n, null, cap.id); }
      for (let i = 0; i < (+RC.SETUP_HAMLET_PICKS || 0) && ham; i++) { const n = best(setupHamletOpts(ham).filter(n => canPlace(n, ham.id).ok)); if (n) placeHolding(n, null, ham.id); }
    });
  }
  function setup(cfg) {
    const n = cfg.players | 0, shp = cfg.shaped && boardFor(n, true).shape ? boardFor(n, true) : null, sz = shp ? [shp.w, shp.h] : BOARD_SIZE[n] || [20, 20];   // shaped: a corner each, where the data has one
    D.players = []; for (let i = 1; i <= n; i++) D.players.push(newPlayer(i));
    HOTSEAT = true;                                                                         // one device acts for every seat
    D.renown = 1; D.started = true; D.tbl = { seats: n, auto: true, boardEnd: true, skip: {}, turn: 1, phase: "empire" };
    D.map = { seed: "", cols: sz[0], rows: sz[1], markers: [], cells: {}, outlaw: {}, camps: {}, wards: {} };
    if (!generateMap(cfg.map, cfg.mapSeed, n, sz[0], sz[1], shp ? shp.shape : "")) throw new Error("map generator failed: " + cfg.map);
    const age = cfg.age === "random" || !cfg.age ? AGE_L[Math.floor(RNG() * AGE_L.length)] : AGE_L.find(a => a.name === cfg.age);
    if (age) { D.age = age.name; D.year0 = rollAgeYear(age); }
    D.players.forEach((p, i) => {
      const b = p.board, cul = cfg.cultures[i];
      b.culture = cul; const pr = (RC.AI_PROFILES || {})[cul] || {};
      if (age && !age.rising) b.ageRising = (pr.domains || [])[0];
      const fs = [...(cultureFactions(b) || Object.keys(FAC))], fn = cfg.factions && cfg.factions[i] || fs[Math.floor(RNG() * fs.length)];
      if (RC.HERITAGES) { const pS = S; S = b; try { setFaction(fn); } finally { S = pS; } }   // Dec 17 2026: Heritages toggle (off by default)
      // Dec 2 2026: was PT(p).auto = true ("Auto-abstain when nothing is set"). Every seat being AI, nothing ever waited, so each
      // Envoy resolved on innate Influence before any seat voted (aiVoteAll only sees Envoys not yet done): no AI Support or Oppose on
      // another player's Envoy in any sim before this. SIM_AUTOABSTAIN=1 restores it, to reproduce older runs.
      PT(p).seat = i; PT(p).ai = true; PT(p).auto = !!globalThis.SIM_AUTOABSTAIN;
      const pl = cfg.plans && cfg.plans[i]; if (pl && pl.name) PT(p).simPlan = JSON.parse(JSON.stringify(pl));
      PT(p).aiLevel = cfg.level ? cfg.level[i] || "" : (cfg.hard || []).includes(i) ? "hard" : "";                            // --hard: this seat plays the hard AI
      if (cfg.style) PT(p).aiStyle = cfg.style[i] || "";                                       // --style: "domain" / "culture" seats
      if (cfg.tw && cfg.tw[i]) PT(p).aiTW = Object.assign({}, cfg.tw[i]);                       // --learn: this seat's own weights (59zzzzzzzzzzzzz_ai_trained.js)
    });
    applyAgeStart();
    mods().battle = false;                                                                  // headless: no Battle tab (the board defaults it on)
    AI_AUTO_BATTLE = false;                                                                 // battles() below fights and records every queued Battle
    TB().host = String(D.players[0].id); TB().hostSet = true; BST().auto = true;
    const zones = (mapState().grid.start_zones || []).slice().sort((a, b) => a.seat - b.seat);
    const dep = D.players.map((p, i) => deploy(p, i, zones));
    syncMapTiers(); D.players.forEach(startHoldings);
    D.hardcore = !!cfg.hardcore;                                                            // HARDCORE=1: the Host's Setup choice
    if (cfg.banditOpts) D.banditOpts = Object.assign({}, cfg.banditOpts);                  // BANDIT_OPTS: the Host's Bandit options at Setup
    if (typeof seasonStart === "function") seasonStart();                                  // seasonal economy: turn 1's Season (start_season)
    if (cfg.wild !== false && banOpt("bandits")) placeWildOutlaw(); else mapState().wildSeeded = true;          // WILD_OUTLAW=0: no Wild Outlaw Country
    if (cfg.wildSpawn === false && BAN.wild) BAN.wild.spring_spawn = false;
    if (cfg.banditGrowth != null && BAN.growth) Object.keys(BAN.growth).forEach(e => { BAN.growth[e] = +cfg.banditGrowth; });   // --bandit-growth N: camps grow +N every turn in every Era                // --wild-spawn 0: Wild zones spawn no Spring camp (their camps still grow)
    if (cfg.seasons) { RC.COUNCIL_SEASON = cfg.seasons.council; RC.SEASON_EXTRA = cfg.seasons.extra || null; }   // --seasons file.json: phase-2 layout per Season (experiment)
    if (cfg.works != null) Object.keys(ERAS).forEach(e => { ERAS[e].council_actions_per_envoy = +cfg.works; });   // --works N: N Works actions in every Era's Works Phase (experiment)
    if (typeof setupCamps === "function") setupCamps();                                    // BANDIT_OPTS spring_spawn=0: camps start on the board
    D.players.forEach(p => { checkinFD(p).forEach(r => { if (r.side === "faith") addFaith(r.q.board, r.n); else gainDoubt(r.q.board, r.n); }); PT(p).checkin = { turn: 1, fx: [] }; });
    D.players.forEach(p => (p.board.settlements || []).forEach(s => nameSett(p, s)));
    reindex();
    tSetPhase("empire");
    return dep;
  }

  // ---- Battles: resolve every queued one with the board's dice; AI sides pick Tactics, Bandits roll their table ----
  function sideAlive(X) { const { a } = sideArmy(battle()[X]); return !!a && (+a.count || 0) > 0 && !(a.retinue && isRouted(a)); }
  async function fight(o) {
    if (!bqLoad(o)) return null;
    const B = battle(); B.id = "sim" + REC.battles.length; B.sk = 1; B.round = 0; B.rev = null; B.rolls = {}; B.strk = {}; B.par = {}; B.shDest = {}; B.clv = {}; B.log = []; B.dice = true; B.aiPk = {};
    Object.keys(LOCAL_PICKS).forEach(k => delete LOCAL_PICKS[k]);
    // what each side fights with, and the chance the board's AI gives side A before the first Skirmish (combat_report.py reads both)
    const kit = X => { const a = sideArmy(B[X]).a || {}, k = v => v && v !== "None" ? v : null; return { ret: a.retinue || null, w: k(a.weapon), s: k(a.shield), ar: k(a.armor), r: k(a.ranged), fat: +a.fatigue || 0, end: a.endurance == null ? null : +a.endurance }; };
    const kits = { A: kit("A"), B: kit("B") }; let pA = null; try { pA = +aiWinChance(sideArmy(B.A).a, sideArmy(B.B).a).toFixed(3); } catch (e) { }
    const start = { A: (sideArmy(B.A).a || {}).count || 0, B: (sideArmy(B.B).a || {}).count || 0 }, cas = { A: 0, B: 0 }, tac = [], first = [];
    let end = null, fbWin = null;
    for (let sk = 0; sk < 15 && !end; sk++) {
      for (const X of ["A", "B"]) {
        const sd = B[X];
        if (sd.kind === "bandit") { const v = 1 + Math.floor(RNG() * (BAN.faces || 10)); await pickTactic(X, dieLookup(BAN.tacticTable, v)); }
        else { const r = aiPickTactic(X) || { t: (BT.tactics || [])[0] }; await pickTactic(X, r.t); }
      }
      await loadPicks();
      if (!(B.rev && B.rev.sk === B.sk)) { end = "no reveal"; break; }
      tac.push([B.rev.A, B.rev.B]);
      const cell = TMX[B.rev.A + "|" + B.rev.B] || [{}, {}];
      if (!cell[0].no_combat && !cell[1].no_combat) {
        const strike = (X, O) => {
          roll(X, "Strike"); while (cleaveN(X)) roll(X, "Cleave"); const oc = sideCalc(O); if (!oc) return;
          if (oc.canParry) roll(O, "Parry");
          roll(O, "Save"); if (oc.recThr != null) roll(O, "Recover");
          if (ripN(X)) { if (sideCalc(X).canParry) roll(X, "RipParry"); roll(X, "RipSave"); }
        };
        const land = () => { for (const X of ["A", "B"]) { const n = pendCas(X); if (n) { applyCas(X, n); cas[X] += n; } } };
        // RULES › Initiative: the higher side Strikes first and its casualties leave the field before the other side
        // Strikes back, so that side's reserve steps up (sideCalc's front); tied, both Strike and casualties apply after
        // Panic (RULES; the board's instantPanic): one check per side per Skirmish once its casualties reach the threshold. The side
        // struck first checks at once, before it Strikes back, and doesn't Strike back if the check leaves it at Rout Morale
        // (Dec 5 2026: the sim checked both sides only after both had struck, giving that side a free strike back)
        const pt = BT.panicThreshold || 5, rt = BT.routThr || 11, panicked = {};
        const panic = X => { if (panicked[X]) return; const sd = B[X], c = sideCalc(X); if (!c || c.immunePanic || !sideAlive(X)) return;
          if ((sd.cas || 0) + (c.enduring ? 0 : (sd.rcv || 0)) < pt) return; panicked[X] = true;
          roll(X, "Morale"); const n = pendCas(X); if (n) { applyCas(X, n); cas[X] += n; } };
        const cA = sideCalc("A"), cB = sideCalc("B"), iA = cA ? cA.I : 0, iB = cB ? cB.I : 0;
        if (iA === iB) { strike("A", "B"); strike("B", "A"); land(); }
        else { const [F, S2] = iA > iB ? ["A", "B"] : ["B", "A"]; strike(F, S2); land(); panic(S2);
          const c2 = sideCalc(S2); if (sideAlive(S2) && !(panicked[S2] && c2 && c2.morale >= rt)) { strike(S2, F); land(); } }
        first.push(iA === iB ? "=" : iA > iB ? "A" : "B");
        for (const X of ["A", "B"]) panic(X);
      } else first.push(null);
      const fb = cell[0].end || cell[1].end, fbA = B.rev.A === "Fall Back", fbB = B.rev.B === "Fall Back";
      endSkirmish();
      const aA = sideAlive("A"), aB = sideAlive("B");
      if (!aA || !aB) end = !aA && !aB ? "mutual" : aA ? "A" : "B";
      else if (fb) { end = "fall back"; fbWin = fbA === fbB ? null : fbA ? "B" : "A"; }   // RULES › Ending a Battle: the side that Falls Back loses
    }
    const win = end === "A" || end === "B" ? end : end === "fall back" ? fbWin : null;
    // casualties from the head counts (the board applies Strike casualties itself, not through applyCas)
    for (const X of ["A", "B"]) { const a = sideArmy(B[X]).a; cas[X] = Math.max(cas[X], start[X] - (a ? +a.count || 0 : 0)); }
    const side = X => { const sd = B[X]; return sd.kind === "bandit" ? { bandit: sd.camp } : { pid: sd.pid, aid: sd.aid }; };
    const rec = { t: CUR_T, ph: tPhase(), src: o.src || "", A: side("A"), B: side("B"), startA: start.A, startB: start.B, casA: cas.A, casB: cas.B, skirmishes: tac.length, end: end || "limit", win, tactics: tac, first, kitA: kits.A, kitB: kits.B, pA };
    // a player's Siege Battle: winning it leads to Capture (RULES › Siege Timer); losing breaks the Siege (Bandit Sieges: endBattle)
    const sgT = o.kind === "siege" && o.A && o.A.pid != null ? realmTimers().findIndex(t => t.kind === "siege" && siegeLeads(t, o.A)) : -1, sgRef = sgT >= 0 ? realmTimers()[sgT] : null;
    endBattle(win);
    // Sally Forth won by the defender: the besieging Army lost (Fell Back, Routed or was wiped out), so its Siege is broken
    if (o.kind === "sally" && win === "A") { const T = realmTimers(), M = mapState(), uid = o.B.kind === "bandit" && M.camps[o.B.camp] ? M.camps[o.B.camp].uid : null;
      for (let i = T.length - 1; i >= 0; i--) { const t = T[i]; if (t.kind !== "siege" || String(t.tp) !== String(o.A.pid)) continue;
        if (uid != null ? t.bandit === uid : siegeLeads(t, o.B) && !siegeDrop(t, o.B.pid, o.B.aid)) T.splice(i, 1); }
      REC.events.push({ t: CUR_T, kind: "sally_won", a: +o.A.pid, by: uid != null ? "bandits" : +o.B.pid }); }
    if (o.kind === "sally") REC.events.push({ t: CUR_T, kind: "sally", a: +o.A.pid, win });
    // Dec 20 2026 (designer): a lost Sally Forth against a player's Siege resolves it at once for the besieger (Capture or Sack)
    if (o.kind === "sally" && win === "B" && o.B && o.B.pid != null) { const T = realmTimers(), i = T.findIndex(t => t.kind === "siege" && !t.bandit && String(t.tp) === String(o.A.pid) && siegeLeads(t, o.B));
      if (i >= 0) { REC.events.push({ t: CUR_T, kind: "sally_lost", a: +o.A.pid, by: +o.B.pid }); if (T[i].won || !RC.SIEGE_BOTH) siegeWon(i, T[i]); } }   // SIEGE_BOTH: the Siege goes on while somebody else is inside
    if (sgRef) { const T = realmTimers(), i = T.indexOf(sgRef);   // by identity: endBattle may already have broken it (a lost Siege Battle)
      const next = () => { const q = pById(sgRef.tp), st = q && settById(q, sgRef.sid), D2 = st && siegeDefender(q, st, sgRef);   // SIEGE_JOIN: the next besieging Army fights whoever is left, at once
        REC.events.push({ t: CUR_T, kind: "siege_pass", a: +sgRef.by, b: +sgRef.tp, zero: 1 });
        if (D2) bqAdd({ kind: "siege", A: siegeLead(sgRef), B: D2, seize: "", src: "Siege resolution" }); else siegeWon(T.indexOf(sgRef), sgRef); };
      const nx = i >= 0 && win === "A" && typeof siegeNext === "function" ? siegeNext(sgRef, o.B) : null;   // SIEGE_BOTH (Dec 25 2026): the next defender inside
      if (nx) { bqAdd({ kind: "siege", A: o.A, B: nx, seize: "", src: "Siege resolution" }); rec.next = 1; }
      else if (i >= 0 && win === "A") siegeWon(i, sgRef);
      else if (i >= 0 && (!siegeLeads(sgRef, o.A) || siegeDrop(sgRef, o.A.pid, o.A.aid))) next();
      else if (i >= 0) T.splice(i, 1); }
    const bsT = o.kind === "siege" && o.A && o.A.kind === "bandit" && win === "A" ? realmTimers().find(t => t.kind === "siege" && t.bandit && t.beat && +t.n <= 0 && mapState().camps[o.A.camp] && mapState().camps[o.A.camp].uid === t.bandit) : null;
    if (bsT) { const q = pById(bsT.tp), nx = siegeDefender(q, settById(q, bsT.sid), bsT); if (nx) bqAdd({ kind: "siege", A: o.A, B: nx, seize: "", src: "Bandit Siege" }); rec.next = 1; }
    else if (o.kind === "siege" && o.A && o.A.kind === "bandit" && win === "A") REC.events.push({ t: CUR_T, kind: "sack", b: +o.B.pid, by: "bandits", what: "after a Siege Battle" });
    bq().splice(0, bq().length, ...bq().filter(x => x.id !== o.id));
    REC.battles.push(rec); return rec;
  }
  // a player's Siege won: the besieger's choice (aiSiegeChoice) — Capture (Capture Timer) or Sack (the board's sackApply)
  function siegeWon(i, t) { const T = realmTimers(), by = pById(t.by), q = pById(t.tp), st = q && settById(q, t.sid);
    const ch = by && typeof aiSiegeChoice === "function" ? aiSiegeChoice(by, t) : "capture", cap = !!(st && st.capital);
    if (ch && ch.sack != null) { sackApply(i, ch.sack); REC.events.push({ t: CUR_T, kind: "sack", a: by ? by.id : null, b: q ? q.id : null, by: "player" }); return; }
    if (typeof siegeLost === "function") siegeLost(t);   // War Weariness counts a lost Siege (trial, Dec 24 2026)
    T.splice(i, 1, Object.assign({ type: "Capture Timer", kind: "capture", tp: t.tp, sid: t.sid, by: t.by, aid: t.aid, label: t.label, n: +((TMR["Capture Timer"] || {}).default) || 1 }, t.ap != null ? { ap: t.ap } : {}));
    REC.events.push({ t: CUR_T, kind: "capture", a: by ? by.id : null, b: q ? q.id : null, capital: cap, capOf: st && st.capOf != null ? +st.capOf : null }); }   // capOf: whose lost capital this is (Dec 25 2026)
  // ---- Sieges whose Timer reached 0 (RULES › Siege Timer): a defender inside → Battle; else the besieger wins at once.
  // Bandits Sack (the board's Bandit Sack); a player besieger Captures. This is the Host's button press, done for the table.
  function siegesDue() {
    siegeTidy(); const T = realmTimers(); let n = 0;
    for (let i = T.length - 1; i >= 0; i--) {
      const t = T[i]; if (t.kind !== "siege" || +t.n > 0 || t.simDone === tTurn()) continue;
      const q = pById(t.tp), st = q && settById(q, t.sid); if (!q || !st) { T.splice(i, 1); continue; }
      const def = armiesInside(q, st).find(x => (+x.a.count || 0) > 0), g = garrisonOf(q, st.id);
      const B = def ? { pid: String(def.p.id), aid: String(def.a.id) } : g && (+g.count || 0) > 0 ? { pid: String(q.id), aid: "g:" + st.id } : null;
      if (t.bandit) {
        const M = mapState(), ck = Object.keys(M.camps).find(k => M.camps[k].uid === t.bandit);
        if (!ck) { T.splice(i, 1); continue; }
        if (B) { t.simDone = tTurn(); bqAdd({ kind: "siege", A: { kind: "bandit", camp: ck }, B, seize: "", src: "Bandit Siege" }); }
        else { const msg = banditSack(t); endSettlementSieges(t.tp, t.sid); banditReturn(ck);   /* the Army goes home after the Siege */ REC.events.push({ t: CUR_T, kind: "sack", b: q.id, by: "bandits", what: String(msg).slice(0, 120) }); }
        n++;
      } else if (t.by != null) {
        const by = pById(t.by);
        if (B && t.aid != null) { t.simDone = tTurn(); bqAdd({ kind: "siege", A: siegeLead(t), B, seize: "", src: "Siege resolution" }); }
        else siegeWon(i, t);
        n++;
      }
    }
    return n;
  }
  async function battles() { siegesDue(); let n = 0; while (bq().length && n < 40) { await fight(bq()[0]); n++; } return n; }

  // ---- phases ----
  async function settle(ph) {
    let last = "";
    for (let i = 0; i < 80; i++) {
      const R = tSim(); if (autoRes()) tApply(R);
      const ch = aiTick();
      await battles();   // no Battle Phase: Battles (and Sieges due) resolve as soon as their action or Timer does
      if (typeof aiFollowPending === "function" && aiFollowPending()) await battles();   // Baggage Train: the same Army goes again after its Battle
      const R2 = tSim();
      if (ph !== "council" && ph !== "envoy") { if (!ch) break; continue; }
      if (R2.done) { if (autoRes()) tApply(R2); if (!aiTick()) break; continue; }
      const key = (R2.cur && R2.cur.key) || R2.waiting || "";
      if (!ch && key === last) {                                    // nobody can move it on: skip that slot (counted)
        REC.stuck.push({ t: CUR_T, ph, key, waiting: R2.waiting || "" });
        if (R2.cur) TB().skip[R2.cur.key] = tnow();
        else if (R2.waiting === "declare") (R2.declPending || []).forEach(p => { const c = tCurW(p); c.decl = c.decl || { n: {} }; c.decl.lock = tnow(); });
        else if (R2.waiting === "tie") { const c = (R2.tieCands || T_DOMS)[0]; TB().councilTie = { turn: tTurn(), dom: c, ts: tnow() }; }
        else break;
      }
      last = key;
    }
  }
  // ---- per-turn snapshot of every player ----
  function snap() {
    const era = currentEra(), M = mapState();
    D.players.forEach(p => {
      const b = p.board, m = withBoard(b, () => { const have = new Set(Object.keys(PC)); const { earned, tc } = computeEarned(have); return calcMetrics(have, earned, tc); });
      const sn = seasonNet(b), c = tCur(p), ap = Object.values(c.applied || {}), votes = Object.values(c.votes || {});
      const dv = b.domains || {}, el = b.edictLog || {}, pair = q => effPair(p.id, q.id), others = D.players.filter(q => q !== p);
      const sett = b.settlements || [], tiers = {}; sett.forEach(s => tiers[s.tier] = (tiers[s.tier] || 0) + 1);
      REC.turns.push({
        t: CUR_T, season: curSeason(), era, renown: D.renown, pid: p.id,
        treasury: Math.round(+b.treasury || 0), net: Math.round(sn.net || 0), base: Math.round(sn.base || 0), tax: Math.round(sn.tax || 0), trade: Math.round(sn.trade || 0), seasonal: Math.round(sn.seasonal || 0),
        gold: Math.round(m.gold || 0), infraUp: Math.round(m.infraUp || 0), pursUp: Math.round(m.pursUp || 0), armyUp: Math.round(m.netArmy || 0), settUp: Math.round(m.winterSett || 0), duesX: Math.round(m.duesX || 0), winterUp: Math.round(m.winterUp || 0), extort: Math.round(m.extort || 0),
        craft: m.craft || 0, infl: inflPool(p), po: +b.po || 0, faith: m.faith || 0, doubt: m.doubt || 0,
        // Influence by source (Dec 17 2026): the board's own Influence lines; "Other sources" split into its Holdings / Infrastructure
        inflSrc: (() => { try { const o = [];
          influenceRows(b).forEach(r => { if (!r.val) return;
            if (r.k === "Other sources" && r.tip) String(r.tip).split("\n").forEach(x => { const mm = /^(.+?) ([+\-]\d+)$/.exec(x.trim()); if (mm) o.push([mm[1], +mm[2]]); });
            else o.push([String(r.k).replace(/^Public Order: (\w+).*/, "Public Order: $1"), +r.val]); });
          const adj = +tCur(p).inflAdj || 0; if (adj) o.push(["Bought / adjusted this turn", adj]);
          return o; } catch (e) { return null; } })(),
        pom: poModRows(b).filter(r => r.n > 0).map(r => (r.side === "faith" ? "+" : "-") + r.k + " " + r.n),   // Public Order modifiers now (Deficit, War Weariness …)
        ind: +dv.Industry || 0, pro: +dv.Prowess || 0, cun: +dv.Cunning || 0, pie: +dv.Piety || 0,
        edicts: edictTotal(p), weary: typeof warWeary === "function" && warWeary(p) ? 1 : 0, edictKinds: Object.fromEntries(EDICT_NAMES.map(k => [k, typeof edictCount === "function" ? edictCount(p, k) : (el[k] || []).length]).filter(x => x[1]))   /* held Edicts (Monument, Wonder) as held now */,
        armies: (b.armies || []).length, retinues: (b.armies || []).reduce((t, a) => t + (+a.count || 0), 0),
        kit: (b.armies || []).map(a => [a.retinue, a.weapon, a.armor, a.shield].join("/")).slice(0, 1).join(""),
        lean: ((PT(p) || {}).aiLean || {}).d || null, chains: typeof aiChains === "function" && aiOn(p) ? aiChains(p).map(c => c.t) : null,
        settlements: sett.length, tiers, wards: (() => { try { return withBoard(b, () => S.settlements.filter(x => !settUnbuilt(x)).reduce((a, x) => { const u = wardUse(x.id); return [a[0] + u.cap, a[1] + u.used]; }, [0, 0])); } catch (e) { return null; } })(), holdings: (b.placed || []).length, holdingsActive: (b.placed || []).filter(x => pActive(x)).length,
        infra: Object.keys(b.infra || {}).filter(k => b.infra[k]).length, wonders: Object.keys(b.wonders || {}).filter(k => b.wonders[k]).length,
        // Infrastructure / Wonders by name (Dec 18 2026): [name, Build Timer left (0 = built), active] for each one on the board
        infraNames: Object.keys(b.infra || {}).filter(k => b.infra[k]).map(k => [k, +((b.itimer || {})[k]) || 0, typeof infraOn === "function" ? !!withBoard(b, () => infraOn(k)) : null]),
        wonderNames: Object.keys(b.wonders || {}).filter(k => b.wonders[k]).map(k => [k, +((b.itimer || {})[k]) || 0]),
        buildCut: (() => { try { return withBoard(b, () => -(+buildTimerMod().mod || 0)); } catch (e) { return null; } })(),
        monuments: (b.placed || []).filter(x => R[x.name] && R[x.name].monument).length,
        envoys: Object.values((c.decl || {}).n || {}).reduce((t, v) => t + (+v || 0), 0),
        acts: ap.map(x => [x.dom || "", x.act || "", x.out || ""]),
        support: votes.filter(v => v.a === "S").reduce((t, v) => t + (+v.x || 0), 0), oppose: votes.filter(v => v.a === "O").reduce((t, v) => t + (+v.x || 0), 0),
        wars: others.filter(q => pair(q).war).length, trade_pacts: others.filter(q => pair(q).trade).length,
        allied: !!diplo().member[topSuz(p.id)], side: diplo().member[topSuz(p.id)] || ("solo:" + topSuz(p.id)), vassal: !!isVassal(p.id),
        insolv: b.insolvAt === tTurn() ? 1 : 0,   // Insolvent in this turn's Empire Phase
        survival: aiSurvival(p).ok, survivalWhy: aiSurvival(p).why, camps: Object.keys(M.camps || {}).length,
        note: (PT(p).aiNote || {}).txt || "",
        // the turn-matched tournament's inputs: active Holdings, every Army's kit and size, and the kit a new Army would take now
        held: (b.placed || []).filter(x => pActive(x)).map(x => x.name),
        army: (b.armies || []).map(a => ({ id: a.id, retinue: a.retinue || "", weapon: a.weapon || "", armor: a.armor || "", shield: a.shield || "None",
          ranged: a.ranged || "None", count: +a.count || 0, endurance: +a.endurance || 0, muster: !!(a.muster && a.muster.n > 0) })),
        kitNow: (() => { try { const k = aiKit(p); return [k.retinue, k.weapon, k.armor, k.shield].join("/"); } catch (e) { return ""; } })(),
        plan: (planOf(p) || {}).name || "", planTarget: !!(planOf(p) && planOf(p).target && (b.placed || []).some(x => x.name === planOf(p).target && pActive(x))),
      });
      REC.envoys.push(...ap.map(x => [CUR_T, p.id, x.dom || "", x.act || "", x.out || ""]));
      try { REC.turns[REC.turns.length - 1].doubtMods = poModRows(b).filter(r => r.side === "doubt" && r.n > 0 && r.by && r.by.length).map(r => [r.k, r.n, r.by.map(x => x.pid)]); } catch (e) {}
      ap.forEach(x => (x.flags || []).forEach(f => REC.flags.push([CUR_T, p.id, x.act || "", String(f).slice(0, 80)])));
      // build order: Holdings, Infrastructure and Wonders new since the last snapshot
      const sn_ = SEEN[p.id] = SEEN[p.id] || { h: new Set(), i: new Set() }, row = REC.turns[REC.turns.length - 1];
      row.built = (b.placed || []).filter(x => !sn_.h.has(x.id)).map(x => { sn_.h.add(x.id); return x.name; });
      row.improved = Object.keys(b.infra || {}).concat(Object.keys(b.wonders || {})).filter(k => (b.infra[k] || b.wonders[k]) && !sn_.i.has(k)).map(k => { sn_.i.add(k); return k; });
    });
  }
  // ---- camp spawns (REC.spawns [turn, source, hex, owner pid of the Territory or null]): Spring / Uprising / Foster Rebellion /
  // Convert (Dec 4 2026): each Convert Timer started, and how it ended (converted / failed / ended)
  if (typeof convertStart === "function") { const _cs = convertStart; convertStart = function (o, q) { const r = _cs.apply(this, arguments);
    try { if (r && !r.err) REC.events.push({ t: CUR_T, kind: "convert_start", a: o.id, b: q.id, n: r.n, tier: r.st.tier, po: +q.board.po || 0 }); } catch (e) {} return r; }; }
  // Concordant Archlavra (trial, Dec 25 2026): each fall to -10 its owner answered: "fall_extort" / "fall_convert" / "fall_none", the Extort, the target's Treasury before it
  if (typeof fallTake === "function") { const _ft = fallTake; fallTake = function (p, pid, how) { const q = pById(pid), g = q ? +q.board.treasury || 0 : 0, r = _ft.apply(this, arguments);
    try { if (r) REC.events.push({ t: CUR_T, kind: "fall_" + r.how, a: p.id, b: q.id, n: r.t || 0, g, po: +q.board.po || 0 }); } catch (e) {} return r; }; }
  // Absolving Seminary (trial, Dec 26 2026): each answer to a non-allied player's Doubt action: "sem_send", b = whose action it was and who it targets
  if (typeof absolveSend === "function") { const _as = absolveSend; absolveSend = function (h, o, x) { const po = +h.board.po || 0, r = _as.apply(this, arguments);
    try { REC.events.push({ t: CUR_T, kind: "sem_send", a: h.id, b: o.id, c: o.id, po, n: +o.board.po || 0 }); } catch (e) {} return r; }; }
  if (typeof convertResolve === "function") { const _cr = convertResolve; convertResolve = function (T, i, out) { const t = T[i], k = out.length; _cr.apply(this, arguments);
    try { const m = out.slice(k).join(" "); if (m) REC.events.push({ t: CUR_T, kind: /^Converted/.test(m) ? "convert_done" : /fails/.test(m) ? "convert_fail" : "convert_end", a: +t.by, b: +t.tp, po: +((pById(t.tp) || {}).board || {}).po || 0 }); } catch (e) {} }; }
  // Setup / Wild / other — read from the board's own spawn reason
  REC.spawns = [];
  if (typeof spawnCampAt === "function") { const _sc = spawnCampAt; spawnCampAt = function (k, n, why) { const r = _sc.apply(this, arguments);
    try { const w = String(why || ""), src = /Uprising/.test(w) ? "Uprising" : /Foster/.test(w) ? "Foster Rebellion" : /Setup/.test(w) ? "Setup" : /Wild/i.test(w) ? "Wild" : /Spring/.test(w) ? "Spring" : "other";
      const own = terrOwners()[k], o = own && own.size ? [...own][0] : null; if (r) REC.spawns.push([tTurn(), src, k, o != null ? +o : null]); } catch (e) {}
    return r; }; }
  // ---- player Sieges (REC.sieges): when each Siege Timer starts and why it ends — capture / sack (siegeWon), siege battle lost,
  // army gone (destroyed or disbanded), army left (no longer beside the Settlement), peace (no longer at war), or other
  REC.sieges = []; const OPEN_SG = {};
  const sgKey = t => [t.by, t.tp, t.sid, t.a0 != null ? t.a0 : t.aid].join("|");
  function siegeTrack(ph) {
    const now = {}; realmTimers().forEach(t => { if (t.kind === "siege" && t.by != null && !t.bandit) now[sgKey(t)] = t; });
    Object.keys(now).forEach(k => { if (!OPEN_SG[k]) { const t = now[k], q = pById(t.tp), st = q && settById(q, t.sid), g = st && garrisonOf(q, st.id);   // tier / cap / gar: the besieged Settlement; own: every Settlement its owner has (Dec 23 2026)
      OPEN_SG[k] = { t0: tTurn(), ph0: ph, by: +t.by, tp: +t.tp, sid: String(t.sid), aid: String(t.aid), n0: +t.n || 0, tier: st ? st.tier : null, cap: !!(st && st.capital), capOf: st && st.capOf != null ? +st.capOf : null, gar: g ? +g.count || 0 : 0, ins: !!(st && armiesInside(q, st).some(x => (+x.a.count || 0) > 0)),
        own: q ? (q.board.settlements || []).filter(s => !settUnbuilt(s)).map(s => s.tier) : [] }; } });
    // SIEGE_JOIN: the most Armies in it at once, how many were an ally's, and whether a later one took it over
    Object.keys(now).forEach(k => { const x = OPEN_SG[k], L = siegeForces(now[k]), al = L.filter(f => f.pid !== String(now[k].by)).length;
      x.forces = Math.max(x.forces || 1, L.length); x.allies = Math.max(x.allies || 0, al); if (now[k].a0 != null) x.passed = 1; });
    Object.keys(OPEN_SG).forEach(k => { if (now[k]) return; const x = OPEN_SG[k]; delete OPEN_SG[k];
      const by = pById(x.by), q = pById(x.tp), st = q && settById(q, x.sid), a = by && (by.board.armies || []).find(y => String(y.id) === x.aid);
      const ev = REC.events.filter(e => e.t === tTurn() && +e.a === x.by && +e.b === x.tp);
      const lostB = REC.battles.some(b => b.t === tTurn() && b.src === "Siege resolution" && b.A && +b.A.pid === x.by && String(b.A.aid) === x.aid && b.win !== "A");
      let why = ev.some(e => e.kind === "capture") ? "capture" : ev.some(e => e.kind === "sack") ? "sack" : lostB ? "siege battle lost"
        : !a || !(+a.count > 0) ? "army gone" : !(by && q && effPair(by.id, q.id).war) ? "peace"
        : (() => { try { const h = armyHex(by, a), k2 = st && settHex(q, st); return h && k2 && hexDist(hk(h), hk(k2)) > 1 ? "army left" : "other"; } catch (e) { return "other"; } })();
      if (!st || !q) why = why === "other" ? "settlement gone" : why;
      REC.sieges.push(Object.assign(x, { t1: tTurn(), ph1: ph, why })); }); }
  async function playTurn() {
    CUR_T = tTurn();
    let ph = tPhase();
    while (ph !== "rest") { await settle(ph); siegeTrack(ph); const nx = tNext(ph); tSetPhase(nx); ph = nx; }
    await settle("rest"); siegeTrack("rest");
    snap(); armySnap();
    const scored = typeof edictScoredTotal === "function" ? edictScoredTotal : edictTotal, before = D.players.map(p => scored(p));
    tEndTurn();
    if (tPhase() === "rest") { D.players.forEach(p => { while ((p.board.dp || 0) > 0 && dpSpend(p, null)); }); tEndTurn(); }   // unspendable points
    D.players.forEach((p, i) => { const d = scored(p) - before[i]; if (d > 0) REC.events.push({ t: CUR_T, kind: "edict", a: p.id, n: d }); });
  }
  async function run(cfg) {
    const t0 = Date.now(), dep = setup(cfg);
    const players = D.players.map((p, i) => ({ pid: p.id, seat: i, culture: p.board.culture, faction: p.board.faction || "", archetype: ((RC.AI_PROFILES || {})[p.board.culture] || {}).archetype || "", deploy: dep[i], plan: (planOf(p) || {}).name || "", troopsTried: !!(typeof aiTemper === "function" && aiTemper(p).troopsTried), level: PT(p).aiLevel || "" }));
    // the game runs until Last Alliance Standing (every independent player in one Alliance, or only one left) or the turn limit;
    // Renown stops at its maximum but the game goes on
    const lastAlliance = () => { const live = D.players.filter(p => !isVassal(p.id)); return new Set(live.map(p => diplo().member[topSuz(p.id)] || "solo:" + p.id)).size <= 1; };
    let turns = 0, endReason = "turn limit";
    const limit = Math.min(+cfg.turns || 1e9, +RC.GAME_TURN_LIMIT || 1e9);                  // GAME_TURN_LIMIT: the rules' last turn
    for (; turns < limit; turns++) { await playTurn(); warSnapshot(); if (lastAlliance()) { endReason = "Last Alliance Standing"; turns++; break; }
      if (cfg.stopAtMaxRenown && D.renown >= (+RC.RENOWN_MAX || 30)) { endReason = "Renown maximum (optional stop)"; turns++; break; } }
    Object.keys(OPEN_SG).forEach(k => REC.sieges.push(Object.assign(OPEN_SG[k], { t1: null, why: "still running at game end" })));
    if (typeof edictEnd === "function") { edictEnd(); checkEdicts(); }   // Lord of the Realm when the game ends before its last turn (the last turn's End game has scored it already)
    const fin = D.players.map(p => ({ pid: p.id, edicts: edictTotal(p), treasury: Math.round(+p.board.treasury || 0), settlements: (p.board.settlements || []).length, vassal: !!isVassal(p.id), weary: typeof warWeary === "function" && warWeary(p) ? 1 : 0,
      held: (p.board.placed || []).filter(x => !x.fac).map(x => x.name + (pActive(x) ? "" : "*")) }));   // Holdings at the end (* = inactive: building, Damaged)
    // victory (Nov 26 2026): each side — an Alliance, or a player in none — adds up its members' Edicts, a Vassal counting with its
    // Suzerain's side; the side with the most wins and every player on it shares the victory. Tied sides (Nov 27 2026): every player
    // on the tied sides shares the victory (sides stay sorted by Treasury after Edicts, for display only).
    // winner = the member with the most Edicts (then Treasury) among the winners, for old reports.
    // sideScores (50_battle.js): own Renown + a bonus for the largest Alliance under RC.ALLIANCE_BONUS_RENOWN (trial, Dec 24 2026)
    const sideOf = p => { const top = topSuz(p.id); return diplo().member[top] || ("solo:" + top); };
    const oldSides = () => { const S = {}; D.players.forEach((p, i) => { const k = sideOf(p), s = S[k] || (S[k] = { k, edicts: 0, treasury: 0, pids: [] }); s.edicts += fin[i].edicts; s.treasury += fin[i].treasury; s.pids.push(p.id); });
      return Object.values(S).sort((a, b) => b.edicts - a.edicts || b.treasury - a.treasury); };   // a page built before sideScores (Dec 24 2026)
    let sides = typeof sideScores === "function" ? sideScores() : oldSides(), won = { pids: [] }, tiedSides = 0;
    sides.forEach(s => { if (s.edicts === sides[0].edicts) { won.pids = won.pids.concat(RC.VASSAL_SHARES_WIN === false ? s.pids.filter(id => !isVassal(id)) : s.pids); tiedSides++; } });
    // TWO_PLAYER_SUZERAIN_WINS: in a two-player game, Vassalizing the other player wins alone (the Vassal is a side of its own, last)
    if (+RC.TWO_PLAYER_SUZERAIN_WINS && D.players.length === 2 && D.players.some(p => isVassal(p.id))) {
      const vs = new Set(D.players.filter(p => isVassal(p.id)).map(p => p.id)), suz = D.players.find(p => !vs.has(p.id));
      sides = [{ k: "solo:" + suz.id, edicts: fin.find(f => f.pid === suz.id).edicts, treasury: fin.find(f => f.pid === suz.id).treasury, pids: [suz.id] }]
        .concat([...vs].map(id => ({ k: "vassal:" + id, edicts: fin.find(f => f.pid === id).edicts, treasury: fin.find(f => f.pid === id).treasury, pids: [id] })));
      won = sides[0]; tiedSides = 1; }
    const lead = fin.filter(f => won.pids.includes(f.pid)).sort((a, b) => b.edicts - a.edicts || b.treasury - a.treasury);
    fin.forEach(f => { f.side = sideOf(pById(f.pid)); f.won = won.pids.includes(f.pid); });
    return { cfg, players, turns, endReason, renown: D.renown, era: currentEra(), age: D.age || "", winner: lead.length ? lead[0].pid : null, winners: won.pids, tiedSides, sides: sides.map(s => ({ k: s.k, edicts: s.edicts, pids: s.pids })), final: fin, ms: Date.now() - t0, rec: REC };
  }
  return { run, setup, playTurn, battles, REC };
})();
globalThis.SIM = SIM;
