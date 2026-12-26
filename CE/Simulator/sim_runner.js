// sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl.
// Grid: player counts × maps, GAMES games per cell; cultures dealt from a shuffled deck so every culture sees play evenly.
//   node sim_runner.js --players 3,4,5 --maps Default,"Bleak Highlands" --games 20 --turns 30 --workers 7 --tag test
// Options (all optional): --players --maps (names, or "all") --games --turns --workers --seed --age (name | random)
//   --cultures (random | list, cycled) --tag --out --board (built settlement_board.html) --stop-max-renown (0/1) --limit (debug: stop after N games)
//   --lineups 1 | file.json [--lineup-set name,…] (fixed culture lineups from lineups.json, in place of --players / --cultures)
//   --plans (all | Name,Name …: build plans from plans.json, one per seat) --plans-file --plan-deal (fit | random)
//   --hard (none | all | rotate: one seat per game, seat = game number mod players | 0,2: those seats): seats that play the
//     "hard" AI (PT(p).aiLevel = "hard"); --mirror 1: every game also runs from the same seed with no hard seat (cfg.pair links them)
"use strict";
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
const fs = require("fs"), path = require("path"), os = require("os");

if (!isMainThread) {
  // ---- worker: compile the board once, then a fresh world per game ----
  const { newWorld } = require("./engine/load_board");
  parentPort.on("message", async job => {
    if (job === "exit") process.exit(0);
    let res;
    try { const w = newWorld(job.seed, workerData.board); res = await w.SIM.run(job.cfg); res.seed = job.seed; res = JSON.parse(JSON.stringify(res)); }
    catch (e) { res = { error: String(e && e.stack || e).split("\n").slice(0, 4).join(" | "), cfg: job.cfg }; }
    parentPort.postMessage({ id: job.id, res });
  });
  return;
}

function args() {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) { const k = a[i].slice(2); const v = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : "1"; o[k] = v; }
  return o;
}
function mulberry(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
function shuffle(L, rnd) { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }

(async () => {
  const A = args(), { newWorld, CE } = require("./engine/load_board");
  // --bandit-opts "outlaw_grows=0,era_standing=1": the Host's Bandit options (BANDIT_OPTIONS keys); unset = the data's defaults
  // --bandit-growth N: Bandit Camps grow +N every turn in every Era (BANDIT_GROWTH_PER_ERA overridden for the run)
  // --wild-spawn 0: Wild Outlaw Country zones spawn no Spring camp either (WILD_OUTLAW spring_spawn; their camps still grow)
  const BOPTS = A["bandit-opts"] ? Object.fromEntries(String(A["bandit-opts"]).split(",").map(x => x.trim().split("=")).filter(x => x[0]).map(([k, v]) => [k, v !== "0"])) : undefined;
  const board = A.board || process.env.RENOWN_SIM_BOARD || path.join(CE, "references", "settlement_board.html");
  // read the menus (maps, cultures, ages) from the board itself
  const probe = newWorld(1, board), vm = require("vm");
  const menu = JSON.parse(vm.runInContext("JSON.stringify({maps:Object.keys(MP),cultures:Object.keys(RC.AI_PROFILES||{}),ages:AGE_L.map(a=>a.name),sizes:BOARD_SIZE})", probe));
  const players = String(A.players || "4").split(",").map(Number).filter(n => menu.sizes[n]);
  const maps = !A.maps || A.maps === "all" ? menu.maps : String(A.maps).split(",").map(s => s.trim()).filter(m => menu.maps.includes(m));
  const games = +A.games || 10, turns = +A.turns || 50, seed = +A.seed || 1, workers = Math.max(1, +A.workers || Math.max(1, os.cpus().length - 1));
  const cultures = !A.cultures || A.cultures === "random" ? menu.cultures : String(A.cultures).split(",").map(s => s.trim()).filter(c => menu.cultures.includes(c));
  const tag = A.tag || ("sim_" + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ""));
  const out = A.out || path.join(CE, "lab_out", "sim", tag);
  fs.mkdirSync(out, { recursive: true });
  if (!players.length || !maps.length || !cultures.length) { console.log("nothing to run: players", players, "maps", maps, "cultures", cultures); process.exit(1); }

  // ---- the job list: every (players, map) cell × games; cultures dealt from a reshuffled deck ----
  const rnd = mulberry(seed), jobs = [];let deck = [];
  const deal = n => { const pick = []; while (pick.length < n) { if (!deck.length) deck = shuffle(cultures, rnd); const c = deck.shift(); if (!pick.includes(c) || cultures.length < n) pick.push(c); } return pick; };
  // ---- build plans (--plans all | Name,Name … ; --plans-file plans.json; --plan-deal fit | random): one per seat, dealt from a
  // reshuffled deck like the cultures. "fit" gives a seat a plan whose fits list shares a Domain with its culture (Natural / Levy
  // fit every culture). No --plans: no plans, the board's AI unchanged.
  let PLANS = null, planNames = [];
  if (A.plans) {
    const pf = A["plans-file"] || path.join(__dirname, "plans.json"), all = JSON.parse(fs.readFileSync(pf, "utf8"));
    PLANS = Object.fromEntries(Object.entries(all).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [k, Object.assign({ name: k }, v)]));
    planNames = A.plans === "all" ? Object.keys(PLANS) : String(A.plans).split(",").map(s => s.trim()).filter(s => PLANS[s]);
    if (!planNames.length) { console.log("no known plans in --plans", A.plans, "(known:", Object.keys(PLANS).join(", ") + ")"); process.exit(1); }
  }
  const cultDoms = JSON.parse(vm.runInContext("JSON.stringify(Object.fromEntries(Object.entries(RC.AI_PROFILES||{}).map(([k,v])=>[k,v.domains||[]])))", probe));
  let pdeck = [];
  // --plan-deal culture: only plans whose cultures list names the seat's culture, on --plan-share of those seats (0.5); the rest get no
  // plan, so planned and unplanned seats of one culture compare within the run
  const dealByCulture = cs => { const out = [], sh = A["plan-share"] != null ? +A["plan-share"] : 0.5;
    for (const c of cs) { const L = planNames.filter(n => (PLANS[n].cultures || []).includes(c) && !out.some(o => o && o.name === n));
      out.push(L.length && rnd() < sh ? PLANS[L[Math.floor(rnd() * L.length)]] : null); }
    return out; };
  const dealPlans = cs => { if (!PLANS) return null; if (A["plan-deal"] === "culture") return dealByCulture(cs); const out = [], fit = (A["plan-deal"] || "fit") === "fit";
    for (const c of cs) {
      const ok = n => { const P = PLANS[n]; if (P.unique && out.some(o => o && o.name === n)) return false;
        return !fit || !(P.fits || []).length || (P.fits || []).some(d => (cultDoms[c] || []).includes(d)); };
      if (!pdeck.length) pdeck = shuffle(planNames, rnd);
      let i = pdeck.findIndex(ok);
      if (i < 0) { const alt = shuffle(planNames, rnd).find(ok) || "Natural"; out.push(PLANS[alt] || { name: "Natural" }); continue; }
      out.push(PLANS[pdeck.splice(i, 1)[0]]);
    }
    return out; };
  const mkCfg = (id, n, m, cs, lineup) => ({ game: id, players: n, map: m, mapSeed: Math.floor(rnd() * 1e6), age: A.age || "random", cultures: cs, plans: dealPlans(cs), turns, stopAtMaxRenown: A["stop-max-renown"] === "1", wild: A.wild !== "0", hardcore: A.hardcore === "1", banditOpts: BOPTS, wildSpawn: A["wild-spawn"] === "0" ? false : undefined, banditGrowth: A["bandit-growth"] != null ? +A["bandit-growth"] : undefined, works: A.works != null ? +A.works : undefined, seasons: A.seasons ? JSON.parse(fs.readFileSync(A.seasons, "utf8")) : undefined, lineup: lineup || undefined });
  // --lineups lineups.json [--lineup-set name,name]: instead of --players / --cultures, every lineup × its sizes × maps × --games,
  // each seat dealt from its group (lineups.json), no culture twice in a game
  let LU = null;
  if (A.lineups) {
    LU = JSON.parse(fs.readFileSync(A.lineups === "1" ? path.join(__dirname, "lineups.json") : A.lineups, "utf8"));
    const want = A["lineup-set"] ? String(A["lineup-set"]).split(",").map(s => s.trim()) : Object.keys(LU.lineups);
    const grp = g => { const L = (LU.groups[g] || []).filter(c => menu.cultures.includes(c)); if (!L.length) throw new Error("lineup group " + g + " has no known culture"); return L; };
    const dealL = (seats, n) => { const pick = [];
      for (let i = 0; i < n; i++) { const s = seats[Math.min(i, seats.length - 1)], g = String(s).replace(/\*$/, "");
        if (i >= seats.length && !String(seats[seats.length - 1]).endsWith("*")) throw new Error("lineup has fewer seats than " + n);
        const c = shuffle(grp(g).filter(x => !pick.includes(x)), rnd)[0]; if (!c) throw new Error("group " + g + " too small for " + n + " seats"); pick.push(c); }
      return shuffle(pick, rnd); };   // seat order random (seat 0 is the Host)
    for (const name of want) { const L = LU.lineups[name]; if (!L) { console.log("unknown lineup", name); process.exit(1); }
      for (const n of L.sizes.filter(x => menu.sizes[x])) for (const m of maps) for (let g = 0; g < games; g++) {
        const id = jobs.length, cs = dealL(L.seats, n); jobs.push({ id, seed: Math.floor(rnd() * 2 ** 31) + 1, cfg: mkCfg(id, n, m, cs, name) }); } }
  } else for (const n of players) for (const m of maps) for (let g = 0; g < games; g++) {
    const id = jobs.length, cs = deal(n);
    jobs.push({ id, seed: Math.floor(rnd() * 2 ** 31) + 1, cfg: mkCfg(id, n, m, cs) });
  }
  if (+A.limit) jobs.length = Math.min(jobs.length, +A.limit);
  // hard seats (--hard) and mirrored baselines (--mirror 1): the same job seed with no hard seat, so a seat's result pairs up
  const hardMode = String(A.hard || "none");
  if (hardMode !== "none") {
    jobs.forEach((j, k) => { const n = j.cfg.players;
      j.cfg.hard = hardMode === "all" ? [...Array(n).keys()] : hardMode === "rotate" ? [k % n] : hardMode.split(",").map(Number).filter(x => x >= 0 && x < n); });
    if (A.mirror === "1") { const base = jobs.length;
      for (let k = 0; k < base; k++) { const j = jobs[k]; j.cfg.pair = k;
        jobs.push({ id: base + k, seed: j.seed, cfg: Object.assign({}, j.cfg, { game: base + k, hard: [], pair: k, mirrorOf: j.cfg.hard }) }); } }
  }
  // --variants file.json: seats dealt evenly from a list of {name, level, style, w} within each game (cfg.variant names each seat's), so
  // two AIs meet at the same tables. The level / style / weights of 59zzzzzzzzzzzzz_ai_trained.js; {level:"hard"} = the Hard AI.
  // --learn 1: every seat plays the Trained AI with its own random weights: --learn-center (JSON of weights, default all 0) + --learn-scale x
  // the spread s in AI_TW_SPACE x a normal draw; --learn-keys a,b varies only those, the rest stay at the center. Draws come in opposite pairs (z, -z) dealt to seats in turn. Simulator/learn.py reads the run.
  if (A.variants) { const V = JSON.parse(fs.readFileSync(A.variants, "utf8")); let off = 0;
    jobs.forEach(j => { const n = j.cfg.players, L = shuffle([...Array(n).keys()].map(i => V[(i + off) % V.length]), rnd); off += n;
      j.cfg.level = L.map(v => v.level || "hard"); j.cfg.style = L.map(v => v.style || ""); j.cfg.tw = L.map(v => v.w || null); j.cfg.variant = L.map(v => v.name); }); }
  if (A.learn === "1") {
    const SP = JSON.parse(vm.runInContext("JSON.stringify(AI_TW_SPACE)", probe)), only = A["learn-keys"] ? new Set(String(A["learn-keys"]).split(",")) : null, C = A["learn-center"] ? JSON.parse(fs.readFileSync(A["learn-center"], "utf8")) : {}, sc = +A["learn-scale"] || 1;
    const nrm = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), K = Object.keys(SP); let neg = null;
    const draw = () => { let z; if (neg) { z = neg; neg = null; } else { z = K.map(() => Math.max(-2.5, Math.min(2.5, nrm()))); neg = z.map(x => -x); }
      return Object.fromEntries(K.map((k, i) => [k, +((+C[k] || 0) + (only && !only.has(k) ? 0 : sc * SP[k].s * z[i])).toFixed(4)])); };
    jobs.forEach(j => { const n = j.cfg.players; j.cfg.level = Array(n).fill("trained"); j.cfg.style = Array(n).fill(A["learn-style"] || ""); j.cfg.tw = shuffle(Array.from({ length: n }, draw), rnd); }); }
  if (LU) players.splice(0, players.length, ...[...new Set(jobs.map(j => j.cfg.players))].sort((x, y) => x - y));   // --lineups: the sizes actually dealt
  // --ids 3,8,20: only those games of the full job list (the same seeds, seats and AIs as in a run with the same settings)
  if (A.ids) { const keep = new Set(String(A.ids).split(",").map(Number)); jobs.splice(0, jobs.length, ...jobs.filter(j => keep.has(j.id))); }
  // --resume 1: keep the games already in games.jsonl (same --seed gives the same job list) and run only the rest
  let resumed = 0;
  if (A.resume === "1" && fs.existsSync(path.join(out, "games.jsonl"))) {
    const keep = [], ids = new Set();
    for (const ln of fs.readFileSync(path.join(out, "games.jsonl"), "utf8").split("\n")) { if (!ln.trim()) continue;
      try { const r = JSON.parse(ln); if (r && r.cfg && !ids.has(r.cfg.game)) { ids.add(r.cfg.game); keep.push(ln); } } catch (e) {} }
    fs.writeFileSync(path.join(out, "games.jsonl"), keep.length ? keep.join("\n") + "\n" : "");
    resumed = ids.size; jobs.splice(0, jobs.length, ...jobs.filter(j => !ids.has(j.id)));
  }
  if (!resumed) fs.writeFileSync(path.join(out, "config.json"), JSON.stringify({ tag, wild: A.wild !== "0", hardcore: A.hardcore === "1", banditOpts: BOPTS, wildSpawn: A["wild-spawn"] !== "0", banditGrowth: A["bandit-growth"] != null ? +A["bandit-growth"] : null, works: A.works != null ? +A.works : null, seasons: A.seasons ? JSON.parse(fs.readFileSync(A.seasons, "utf8")) : null, board, boardMtime: fs.statSync(board).mtimeMs, players, maps, games, turns, seed, workers, cultures, age: A.age || "random", hard: hardMode, mirror: A.mirror === "1", lineups: LU ? [...new Set(jobs.map(j => j.cfg.lineup))] : null, plans: PLANS ? planNames : null, planDeal: PLANS ? (A["plan-deal"] || "fit") : null, jobs: jobs.length, started: new Date().toISOString() }, null, 2));
  if (resumed) console.log(`resume: ${resumed} games kept`);
  console.log(`${jobs.length} games · players ${players.join(",")} · ${maps.length} map(s) · ${turns} turns · ${workers} workers → ${out}`);

  const sink = fs.createWriteStream(path.join(out, "games.jsonl"), { flags: resumed ? "a" : "w" });
  let next = 0, done = 0, errs = 0; const t0 = Date.now();
  await new Promise(resolve => {
    const pool = [];
    const feed = w => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.postMessage("exit"); if (pool.every(x => x.idle)) resolve(); } };
    for (let i = 0; i < Math.min(workers, jobs.length); i++) {
      const w = new Worker(__filename, { workerData: { board } }); w.idle = false; pool.push(w);
      w.on("message", ({ id, res }) => {
        if (res.error) { errs++; fs.appendFileSync(path.join(out, "errors.log"), JSON.stringify(res) + "\n"); }
        else { if (A.slim === "1") delete res.rec; sink.write(JSON.stringify(res) + "\n"); }   // --slim 1: results only (learning runs: 750 KB a game otherwise)
        done++;
        if (done % Math.max(1, Math.floor(jobs.length / 20)) === 0 || done === jobs.length) {
          const el = (Date.now() - t0) / 1000, eta = el / done * (jobs.length - done);
          console.log(`  ${done}/${jobs.length} games · ${errs} errors · ${el.toFixed(0)}s elapsed · ~${eta.toFixed(0)}s left`);
        }
        feed(w);
      });
      w.on("exit", () => { w.idle = true; if (pool.every(x => x.idle)) resolve(); });
      w.on("error", e => { errs++; console.log("worker error", e.message); w.idle = true; if (pool.every(x => x.idle)) resolve(); });
      feed(w);
    }
  });
  sink.end();
  console.log(`done: ${done - errs} games, ${errs} errors, ${((Date.now() - t0) / 1000).toFixed(0)}s → ${path.join(out, "games.jsonl")}`);
})();
