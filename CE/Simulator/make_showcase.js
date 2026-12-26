// make_showcase.js - boards from all-AI games at a tense moment, shown on the page before a game starts (Dec 24 2026, designer: "random
// screenshots basically of saved a.i. board games at exciting moments"). Plays Hard AI games on a built page, scores the board after every
// phase (a capital besieged > a siege > Forces at war side by side; more with many pieces on the map), and keeps each game's best moment as
// only the fields the map draws from: every field is taken out in turn, and stays out if the drawing doesn't change.
//   node make_showcase.js play PAGE RAW_DIR seed       one game: its best moment, whole, as RAW_DIR/seed.json (about 2 minutes)
//   node make_showcase.js pack PAGE OUT.json RAW_DIR   trims them all into OUT.json (references/board/showcase_boardgame.json / showcase_full.json);
//                                                      then build the page again: gen_settlement_board.py packs that file in
"use strict";
const fs = require("fs"), vm = require("vm"), { newWorld } = require("./engine/load_board");
const path = require("path"), [mode, page, a3, a4] = process.argv.slice(2);
const IN_PAGE = String.raw`
var SHOW_BEST = null;
function showLook(){ const at = {}; let sc = 0, cap = null;
  const take = (v, c) => { if (v > sc) { sc = v; cap = c; } }, nm = p => dispName(p.board.culture);
  realmTimers().filter(t => t.kind === "siege" && !t.bandit).forEach(t => { const q = pById(t.tp), by = pById(t.by), s = q && settById(q, t.sid); if (!s || !by) return;
    take(s.capital ? 70 : 40, s.capital ? nm(by) + " besieging the " + nm(q) + " capital" : nm(by) + " besieging a " + nm(q) + " " + s.tier); });
  D.players.forEach((p, i) => (p.board.armies || []).forEach(a => { const h = armyHex(p, a); if (!h || a.garrison) return;
    D.players.slice(i + 1).forEach(q => { if (!effPair(p.id, q.id).war) return; (q.board.armies || []).forEach(c => { const k = armyHex(q, c); if (k && !c.garrison && hexDist(hk(h), hk(k)) <= 2) take(30, nm(p) + " and " + nm(q) + " at war"); }); }); }));
  if (!sc) return;
  sc += Math.min(30, Object.keys(mapState().cells).length); if (SHOW_BEST && SHOW_BEST.sc >= sc) return;
  const T = tTurn(); SHOW_BEST = { sc, t: T, cap: "Year " + Math.ceil(T / 4) + ", " + curSeason() + " \u00b7 " + cap, D: JSON.stringify(D) }; }
{ const f = tSetPhase; tSetPhase = function (ph) { const r = f(ph); try { showLook(); } catch (e) {} return r; }; }
let SHOW_ERR = "";
function showDraw(d, st) { const keep = D, ks = S; MAPSTYLE = PIECESTYLE = st; try { D = d; S = d.players[0].board; const L = mapLayers(mapState()); return L.base.length + "|" + L.over; } catch (e) { SHOW_ERR = String(e.stack || e).slice(0, 300); return null; } finally { D = keep; S = ks; } }
function showTrim(styles) { const src = JSON.parse(SHOW_BEST.D), copy = x => JSON.parse(JSON.stringify(x)); let cur = src; const want = {}; ["atlas", "pixel"].forEach(st => { want[st] = showDraw(copy(src), st); }); if (want.atlas == null) return null;
  const ok = d => styles.every(st => showDraw(copy(d), st) === want[st]);
  // a path is a list of keys; "*" = every item of a list or object
  const each = (o, path, f) => { if (o == null) return; if (path.length === 1) return f(o, path[0]); const [k, ...r] = path; if (k === "*") Object.values(o).forEach(v => each(v, r, f)); else each(o[k], r, f); };
  const keysAt = path => { const L = new Set(); const go = (o, p) => { if (o == null || typeof o !== "object") return; if (!p.length) { (Array.isArray(o) ? [] : Object.keys(o)).forEach(k => L.add(k)); return; } const [k, ...r] = p; if (k === "*") Object.values(o).forEach(v => go(v, r)); else go(o[k], r); }; go(cur, path); return [...L]; };
  const drop = path => { const d = copy(cur); each(d, path, (o, k) => { if (o && typeof o === "object") delete o[k]; }); if (ok(d)) { cur = d; return; }
    const e = copy(cur); let n = 0; each(e, path, (o, k) => { const v = o && o[k]; if (v && typeof v === "object" && Object.keys(v).length) { o[k] = Array.isArray(v) ? [] : {}; n++; } }); if (n && ok(e)) cur = e; };
  const scan = path => keysAt(path).forEach(k => drop([...path, k]));
  if (cur.tbl) scan(["tbl"]); scan([]); scan(["map"]); scan(["map", "grid"]); scan(["players", "*"]); scan(["players", "*", "board"]);
  ["settlements", "armies", "placed"].forEach(k => { if (cur.players.some(p => p.board && Array.isArray(p.board[k]))) { const d = copy(cur); d.players.forEach(p => { if (p.board && p.board[k]) p.board[k] = []; }); if (ok(d)) cur = d; else scan(["players", "*", "board", k, "*"]); } });
  scan(["players", "*", "board", "tbl"]); scan(["map", "cells", "*"]); if (cur.tbl) scan(["tbl"]); ["settlements", "armies"].forEach(k => scan(["players", "*", "board", k, "*", "*"])); if (cur.diplo) scan(["diplo"]); if (cur.rtimers) scan(["rtimers", "*"]);
  if (styles.length < 2 && showDraw(copy(cur), "pixel") !== want.pixel) return showTrim(["atlas", "pixel"]);   // the Pixel pieces read more of the board
  return { cap: SHOW_BEST.cap, D: cur }; }`;
const world = seed => { const w = newWorld(seed, page), r = c => vm.runInContext(c, w); r(IN_PAGE); return { w, r }; };
(async () => {
  if (mode === "play") { const seed = +a4, { w, r } = world(seed), cul = JSON.parse(r("JSON.stringify(Object.keys(RC.AI_PROFILES||{}))")), maps = JSON.parse(r("JSON.stringify(Object.keys(MP))"));
    const four = [0, 1, 2, 3].map(i => cul[(seed * 3 + i * 5) % cul.length]).filter((c, i, a) => a.indexOf(c) === i); while (four.length < 4) four.push(cul.find(c => !four.includes(c)));
    await w.SIM.run({ players: 4, map: maps[seed % maps.length], mapSeed: seed * 97 + 5, age: "random", cultures: four, turns: 40, wild: false, hard: [0, 1, 2, 3] });
    const x = r("SHOW_BEST?JSON.stringify(SHOW_BEST):''"); if (!x) return console.log("seed " + seed + ": no moment");
    fs.mkdirSync(a3, { recursive: true }); fs.writeFileSync(path.join(a3, seed + ".json"), x); return console.log("seed " + seed + ": " + JSON.parse(x).cap); }
  const L = []; for (const f of fs.readdirSync(a4).filter(f => /^\d+\.json$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b))) { const { w, r } = world(1);
    w.__best = fs.readFileSync(path.join(a4, f), "utf8"); const x = r("SHOW_BEST=JSON.parse(__best);JSON.stringify(showTrim(['atlas']))");
    if (!x || x === "null") { console.log(f + ": could not be drawn: " + r("SHOW_ERR")); continue; }
    L.push(JSON.parse(x)); console.log(f + ": " + L[L.length - 1].cap + " (" + (x.length / 1024).toFixed(1) + " KB)"); }
  fs.writeFileSync(a3, JSON.stringify(L)); })();
