// wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026)
// Loads the built board (the engine), splits every Holding / Infrastructure / Wonder / faction text into clauses and checks each:
//   atom     the board's own atom parser gave it a category the board's code consumes (flat, seasonal or scaled)
//   registry an effect_registry pattern matched it (DATA.efx: the board acts on these keys)
//   combat   the piece carries combat tokens (DATA.armySrc) and the clause reads like a combat effect
//   js       only a regex literal somewhere in the board's scripts matches it (listed with the regex: check by hand)
//   UNWIRED  nothing above — text the board shows but never acts on
// Usage (from Simulator/): node wiring_audit.js [board.html] [out.md]
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { newWorld } = require("./engine/load_board");
const board = path.resolve(process.argv[2] || path.join(__dirname, "..", "references", "settlement_board.html"));
const outMd = path.resolve(process.argv[3] || path.join(__dirname, "..", "WIRING_AUDIT.md"));
const w = newWorld(7, board);
const X = JSON.parse(vm.runInContext(`JSON.stringify({rec:DATA.records,infra:DATA.infra,won:DATA.wonders,fac:DATA.factions,efx:DATA.efx,army:DATA.armySrc,disp:(typeof NAME_DISPLAY!=="undefined"?NAME_DISPLAY:{})})`, w));

// AI layers price effects but don't apply them: their regexes and registry reads don't count as wiring
const AI_FILE = f => /^(55|56|58|59)/.test(f);
const jsDir = path.join(__dirname, "..", "references", "board", "js");
const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith(".js")).sort();
const CATS = new Set(), KEYS = new Set(), REGS = [];
for (const f of jsFiles) {
  if (AI_FILE(f)) continue;
  const src = fs.readFileSync(path.join(jsDir, f), "utf8"), lines = src.split(/\r?\n/);
  for (const m of src.matchAll(/\bcat\s*===?\s*"([a-z_]+)"/g)) CATS.add(m[1]);
  // registry ids the rules code reads: srcMatch / srcHas / efxOf / standingMatch (…,"id")
  for (const m of src.matchAll(/"([a-zA-Z][a-zA-Z0-9_]+)"/g)) KEYS.add(m[1]);   // any quoted id (srcMatch / hitOf / timerMod / a constant)
  lines.forEach((ln, i) => {
    for (const m of ln.matchAll(/(?<=[(=,:!&|?{;]\s*)\/((?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+)\/([gimsuy]*)/g)) {
      let re; try { re = new RegExp(m[1], m[2].replace("g", "")); } catch (e) { continue; }
      const lit = m[1].replace(/\\[a-zA-Z]|\\.|\[[^\]]*\]|[()?*+{}|^$.]/g, "");   // literal characters it needs
      if (lit.replace(/\s/g, "").length >= 12) REGS.push({ re, src: m[1], at: f + ":" + (i + 1), lit: lit.length });
    }
  });
}
const SPECIAL = new Set(["_sp", "_spo", "_cant"]);   // Speed rows (speedOf), restrictions (actRestrict); _once / _win are trackers and windows, not effects
const COMBAT = /^(?:Unlocks|Gain|gain)\b|\b(?:Weapons?|Initiative|Cleave|AP\b|Strike|Parry|Riposte|Morale|Charge|Ranged|Shield|Armou?r|Tactic|Skirmish|Recover|Poison|Panic|Blunder|Unwieldy|Strained)/;
const norm = s => String(s || "").replace(/\*\*/g, "").replace(/[−–]/g, "-").replace(/\s+/g, " ").trim();
const hitText = m => typeof m === "string" ? m : Array.isArray(m) ? m[0] : (m && (m.c || m.t || m.text)) || "";
const overlap = (a, b) => { const P = s => norm(s).toLowerCase().replace(/[,:;.]/g, ""); a = P(a); b = P(b); return !!a && !!b && (a.includes(b) || b.includes(a)); };
const words = s => new Set(norm(s).toLowerCase().split(/[^a-z']+/).filter(x => x.length >= 5 && !/^(gains?|armies|army|your|their|retinues?)$/.test(x)));
const rows = [];
// clauses that finish a sentence a registry pattern or parsed effect already covers, or a keyword the board reads by its glossary text
// ([clause, the registry key / parsed effect the piece must have]); each is played out in wire_test.js
const CONT = [[/^(?:gain )?Sea Lanes$/, "shipyard"], [/^(?:gain )?Corsair Fleet$/, "sail_water"], [/^it Fails instead$/, "fx:condFail"], [/^Extorts from a Black Market don't trigger Black Market$/, "black_market"],
  [/^Its player declares the action and target now$|^must perform them if it passes$/, "whisper_declare"]];
function check(kind, name, clause, atom, fxMap, armyToks, fxList, pack) {
  const c = norm(clause); if (!c) return;
  const why = pack ? ["gear package"] : [], aiOnly = [];
  // the piece's parsed Envoy / Domain effects (innate_fx / mastery_fx / fx: fxOf(p, k) in the rules code)
  for (const f of fxList || []) if (f && f.t && overlap(f.t, c)) { (KEYS.has(f.k) ? why : aiOnly).push("fx:" + f.k); break; }
  if (atom && atom.cat && CATS.has(atom.cat) && atom.cat !== "other" && (atom.flat || atom.season || atom.scale)) why.push("atom:" + atom.cat);
  for (const k of Object.keys(fxMap || {})) {
    if (k.startsWith("_") && !SPECIAL.has(k)) continue;
    for (const m of fxMap[k]) if (overlap(hitText(m), c)) { (k.startsWith("_") || KEYS.has(k) ? why : aiOnly).push("registry:" + k); break; }
  }
  const gw = [[/^(?:Pierce \+|AP [-\u2212])\d+$/, /^AP -/], [/^Ranger$/, /^dual-equip$/]].find(g => g[0].test(c));   // gear words (RENOWN_TIER_GEAR=1) and the token each becomes
  if (gw && armyToks) { const t = armyToks.find(x => gw[1].test(x)); if (t) why.push("combat:" + t); }
  if (armyToks && armyToks.length) { const W = words(c); const t = armyToks.find(x => [...words(x)].some(y => W.has(y)));
    if (t) why.push("combat:" + t); else if (!why.length && COMBAT.test(c)) why.push("combat (piece has tokens: " + armyToks.slice(0, 3).join(" / ") + ")"); }
  if (!why.length) for (const [re, k] of CONT) if (re.test(c) && (k.startsWith("fx:") ? (fxList || []).some(f => f.k === k.slice(3)) : (fxMap || {})[k])) { why.push("continues " + k); break; }
  if (!why.length && /^May gain one Sovereign Domain effect/.test(c) && jsFiles.some(f => !AI_FILE(f) && /DO\.studiumChoose=/.test(fs.readFileSync(path.join(jsDir, f), "utf8")))) why.push("DO.studiumChoose");
  let js = [];
  if (!why.length) js = REGS.filter(r => r.re.test(c)).sort((a, b) => b.lit - a.lit).slice(0, 2);
  const status = why.length ? "wired" : js.length ? "js" : "UNWIRED";
  rows.push({ kind, name, disp: X.disp[name] || name, c, status, why: why.join(", "), ai: aiOnly.join(", "), js: js.map(r => "`/" + r.src.slice(0, 70) + "/` " + r.at).join(" · ") });
}
// gear packages (RENOWN_SHORT_PATHS=1): read by simple_gear_spec into DATA.simpleGear.nodes, not by an atom or a pattern
const PACK = JSON.parse(vm.runInContext(`JSON.stringify((DATA.simpleGear||{}).packages?DATA.simpleGear.nodes:{})`, w.ctx || w.context || w));
const PACK_RE = /^(?:[A-Z][A-Za-z' ]*\((?:\d+|\d+\)|\d+, ?\d+\)|Save \d+\)|Pierce \+\d+\)|Initiative [+-]\d+\)|optional: Shielded \d+(?:, Initiative -\d+\))?)|\d+\)|Initiative -\d+\)|Save \+\d+|(?:gain )?Shielded \d+|Pierce \+\d+|Ward \d+)$/;
const clauses = t => norm(t).split(/;\s*|\.\s+(?=[A-Z])/).map(s => s.replace(/\.$/, "").trim()).filter(Boolean);
// Holdings: innate + mastery atoms
for (const [n, r] of Object.entries(X.rec)) {
  if (r.deprecated) continue;
  const fx = Object.assign({}, X.efx["h:" + n] || {}), fxm = Object.assign({}, X.efx["hm:" + n] || {}, X.efx["h:" + n] || {});
  const army = X.army[n] || { innate: [], mastery: [] };
  (r.innate || []).forEach(a => check("Holding", n, a.text, a, fx, army.innate, r.innate_fx, !!PACK[n] && PACK_RE.test(norm(a.text).trim())));
  (r.mastery || []).forEach(a => check("Holding (mastery)", n, a.text, a, fxm, army.mastery, r.mastery_fx));
}
for (const [n, r] of Object.entries(X.infra)) (r.atoms || []).forEach(a => check("Infrastructure", n, a.text, a, X.efx["i:" + n] || X.efx["h:" + n] || {}, (X.army[n] || {}).innate, r.fx));
for (const [n, r] of Object.entries(X.won)) (r.atoms || []).forEach(a => check("Wonder", n, a.text, a, X.efx["w:" + n] || X.efx["i:" + n] || {}, (X.army[n] || {}).innate, r.fx));
for (const [n, f] of Object.entries(X.fac)) { if (f.deprecated) continue; const fx = Object.assign({}, X.efx["f:" + n] || {}, X.efx["F:" + n] || {}); clauses(f.mechanic).forEach(c => check("Faction", n, c, null, fx, null, f.fx)); }

const by = s => rows.filter(r => r.status === s);
let md = `# Wiring audit\n\nBoard: \`${path.relative(path.join(__dirname, ".."), board)}\` · ${rows.length} clauses: ${by("wired").length} wired, ${by("js").length} matched only by a board regex (check by hand), **${by("UNWIRED").length} unwired**.\n\n`;
md += `efx key prefixes in this build: ${[...new Set(Object.keys(X.efx).map(k => k.split(":")[0]))].join(", ")}\n\n`;
for (const s of ["UNWIRED", "js"]) {
  md += `## ${s === "UNWIRED" ? "Unwired: no rules code reads it" : "Only a rules-code regex matches (check it acts)"} (${by(s).length})\n\n| Kind | Piece | Clause | ${s === "js" ? "Regex" : "Read only by the AI"} |\n|---|---|---|---|\n`;
  by(s).forEach(r => { md += `| ${r.kind} | ${r.disp} | ${r.c.replace(/\|/g, "/")} | ${(s === "js" ? r.js : r.ai).replace(/\|/g, "/")} |\n`; });
  md += "\n";
}
fs.writeFileSync(outMd, md);
console.log(`${rows.length} clauses · wired ${by("wired").length} · js-only ${by("js").length} · UNWIRED ${by("UNWIRED").length} → ${outMd}`);
