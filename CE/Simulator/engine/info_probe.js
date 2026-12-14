// info_probe.js — appended after sim_core.js when env SIM_INFO=1 (load_board.js). Record-only: what game information each AI
// decision reads. Every top-level board function (names injected as INFO_FNS) is wrapped; while an AI decision runs, each one
// the AI code calls directly (not the ones those call in turn) is noted once per decision, and every player board field it reads itself (own board vs a rival's) through a Proxy put on
// D.players[*].board for the length of the decision. Totals per decision kind go to SIM.REC.info (games.jsonl).
(function () {
  if (typeof SIM === "undefined" || typeof INFO_FNS === "undefined") return;
  const REC = SIM.REC, INFO = REC.info = {};
  // decision entry points: name -> label; the player argument (index) whose board counts as "own"
  const ENTRY = {
    aiSetupTick: ["Setup", 0], aiBooks: ["Books (upkeep cuts / restores)", 0], aiStartReinforce: ["Reinforce", 0], aiPlaceSetts: ["Place Settlement", 0],
    aiRetire: ["Retire Army", 0], aiOutfit: ["Outfit Army", 0], aiSpendDP: ["Spend Domain point", 0], aiCouncilPick: ["Council vote (Works Domain)", 0],
    aiDeclare: ["Declare Edicts", 0], aiDiploStep: ["Diplomacy step (offers / accepts)", 0], aiVoteAll: ["Vote on Edicts", 0],
    aiSlotTurn: ["Slot / turn order", 0], aiLearn: ["Read the tally", 0], aiPerform: ["Perform Edict", 0],
    aiBattleTick: ["Battle (in a Battle)", -1], aiNegTick: ["Negotiate", -1], aiAutoBattle: ["Auto Battle", -1],
    aiPickTactic: ["Pick Tactic", -1], aiSiegeChoice: ["Siege: Capture or Sack", 0] };
  const ALWAYS = new Set(["aiCouncilPick", "aiDeclare", "aiPerform", "aiPickTactic", "aiSiegeChoice", "aiLearn"]);
  let CTX = null, DEPTH = 0;   // DEPTH: inside a wrapped board function (its own reads are not the AI's)
  const SKIP = /^(ai[A-Z_]|esc$|clamp$|RNG$|rnd$|r2$|fmt|kfmt|save$|render|DO$|sameP$|String$)/;
  function mark(name) { if (CTX && !CTX.fn.has(name)) CTX.fn.add(name); }
  function boardProxy(raw, own) {
    return new Proxy(raw, { get(t, k, r) { if (CTX && !DEPTH && typeof k === "string") (own ? CTX.own : CTX.riv).add(k); return Reflect.get(t, k); } });
  }
  function enter(name, args) {
    const [label, pi] = ENTRY[name]; let lab = label;
    if (name === "aiPerform") { const E = args[1] || {}; lab = "Perform Edict: " + (E.dom || "?"); }
    const owner = pi >= 0 ? args[pi] : null, ownId = owner && owner.id != null ? String(owner.id) : null;
    const swaps = [];
    (D.players || []).forEach(p => { if (!p || !p.board) return; const raw = p.board, px = boardProxy(raw, ownId != null && String(p.id) === ownId); p.board = px; swaps.push([p, raw, px]); });
    let ph = ""; try { ph = tPhase(); } catch (e) {}
    CTX = { lab, ph, fn: new Set(), own: new Set(), riv: new Set(), swaps, hard: !!(owner && typeof aiHard === "function" && aiHard(owner)) };
  }
  function leave(made) {
    const c = CTX; CTX = null;
    c.swaps.forEach(([p, raw, px]) => { if (p.board === px) p.board = raw; });
    if (!made) return;
    const k = c.lab, x = INFO[k] || (INFO[k] = { n: 0, ph: {}, fn: {}, own: {}, riv: {} });
    x.n++; x.ph[c.ph] = (x.ph[c.ph] || 0) + 1;
    c.fn.forEach(f => x.fn[f] = (x.fn[f] || 0) + 1); c.own.forEach(f => x.own[f] = (x.own[f] || 0) + 1); c.riv.forEach(f => x.riv[f] = (x.riv[f] || 0) + 1);
  }
  // wrap the decision entry points first (outermost call only), then every other board function as a read marker
  Object.keys(ENTRY).forEach(name => {
    const f = globalThis[name]; if (typeof f !== "function") return;
    globalThis[name] = function () {
      if (CTX) return f.apply(this, arguments);
      enter(name, arguments); let r, ok = false;
      try { r = f.apply(this, arguments); ok = true; return r; }
      finally { leave(ok && (ALWAYS.has(name) || !!r)); }
    };
  });
  INFO_FNS.forEach(name => {
    if (ENTRY[name] || SKIP.test(name) || /^[A-Z]/.test(name)) return;
    const f = globalThis[name]; if (typeof f !== "function" || Object.keys(f).length) return;
    globalThis[name] = function () { if (!CTX) return f.apply(this, arguments);
      if (!DEPTH) mark(name); DEPTH++; try { return f.apply(this, arguments); } finally { DEPTH--; } };
  });
})();
