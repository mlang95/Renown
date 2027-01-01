// load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox.
// The page is the game engine: rules, AI seats, map generator and data all come from it, so the simulator always
// plays the current build (rebuild the board first: references/gen_settlement_board.py).
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { makeWindowGlobals } = require("./dom_shim");

const CE = path.resolve(__dirname, "..", "..");
const DEFAULT_BOARD = path.join(CE, "references", "settlement_board.html");

let CACHE = null;
function boardSource(file) {
  file = file || process.env.RENOWN_SIM_BOARD || DEFAULT_BOARD;
  if (CACHE && CACHE.file === file && CACHE.info === !!process.env.SIM_INFO) return CACHE;
  const html = fs.readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const app = scripts.find(s => s.includes("const DATA = "));
  if (!app) throw new Error("no board script in " + file);
  const lib = scripts.filter(s => s !== app).join("\n;\n");          // map generator etc.
  const core = fs.readFileSync(path.join(__dirname, "sim_core.js"), "utf8");
  // the driver is appended inside the app's own script so it shares its scope (const / let included)
  // SIM_INFO=1: append info_probe.js (what each AI decision reads), with the board's top-level function names
  let probe = "";
  if (process.env.SIM_INFO) { const names = [...new Set([...app.matchAll(/(?:^|\n)function\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]))];
    probe = "\n;\nvar INFO_FNS = " + JSON.stringify(names) + ";\n" + fs.readFileSync(path.join(__dirname, "info_probe.js"), "utf8"); }
  const src = lib + "\n;\n" + app + "\n;\n" + core + probe;
  CACHE = { file, info: !!process.env.SIM_INFO, src, script: new vm.Script(src, { filename: "settlement_board+sim_core.js" }), mtime: fs.statSync(file).mtimeMs };
  return CACHE;
}
// a fresh, isolated game world: its own globals, its own RNG (seeded), the board initialised offline
function newWorld(seed, file) {
  const { script } = boardSource(file);
  let s = (seed >>> 0) || 1;
  const rng = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };   // xorshift32
  const g = makeWindowGlobals(rng);
  g.window = g; g.self = g; g.globalThis = g;
  // AI knob overrides for experiments (env AI_SPINE / AI_PATH as JSON, e.g. AI_SPINE='{"engage":1.0}'); read by the board's aiSpine() / aiPathCfg()
  if (process.env.AI_MEMO_CHECK) g.AI_MEMO_CHECK = true;   // 89_ai_memo.js: work every remembered total out again and count differences
  if (process.env.AI_DEBUG) g.AI_DEBUG = true;   // AI decision diagnostics (REC.rejects)
  if (process.env.SIM_AUTOABSTAIN) g.SIM_AUTOABSTAIN = true;   // seats auto-abstain on every vote (the pre-Dec 2 2026 sims: no AI votes)
  for (const k of ["AI_SPINE", "AI_STAND", "AI_PATH", "AI_MERCHANT", "AI_TAXRISK", "AI_HARD", "AI_TEMPER", "AI_WM", "AI_DOM", "AI_RACE", "AI_FX", "AI_PLAYS", "AI_PEACE", "AI_WAR_HOME", "AI_RECLAIM", "AI_WAR_EFFORT", "AI_EARLY_WAR", "AI_ENVOY_ODDS", "AI_DOUBT_ROOM", "AI_WIN_ODDS", "AI_PO_ERA", "AI_WAR_REACH", "AI_MON_RACE", "AI_EXTORT_TGT", "AI_UNREST_PATH", "AI_BEACON", "AI_FORCE_LEAD", "AI_ECHECK", "AI_FORCE_MON", "AI_HOST_SLOT", "AI_HOLD_BAIT", "AI_BW", "AI_DOM_CAP", "AI_CONVERT", "AI_PRUDENCE", "AI_SOLO", "AI_INFRA", "AI_SIEGE", "AI_CUN_DOM", "AI_EXPOSED", "AI_WAR_FIT", "AI_WAR_FOOTING", "AI_WAR_CHEST"]) if (process.env[k]) try { g[k + "_OVERRIDE", "AI_SIEGE_JOIN"] = JSON.parse(process.env[k]); } catch (e) { console.log("bad " + k + " JSON", e.message); }
  const ctx = vm.createContext(g);
  script.runInContext(ctx);
  return ctx;
}
module.exports = { boardSource, newWorld, CE };
