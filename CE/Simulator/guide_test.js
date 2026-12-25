// guide_test.js — plays the guided first game (references/board/js/92_guide.js) from its start to its last step, headless.
// At each step it clicks the button the guide points at: the button has to be in the page's own HTML, and the click goes through the
// page's own listeners. The AI players play as they like, so it runs over several seeds; two more runs do something else than the guide says.
// Usage (from CE/): node Simulator/guide_test.js <board.html> [seeds] [-v]     (a page without GUIDED_GAME: checks that it has no button)
"use strict";
const vm = require("vm"), shim = require("./engine/dom_shim");
const file = process.argv[2], N = +process.argv[3] || 6, V = process.argv.includes("-v");
let SEARCH = "", LISTEN = null, STORE = null;
{ const mk = shim.makeWindowGlobals;   // the page's address, its document listeners and its storage, seen from here
  shim.makeWindowGlobals = rng => { const g = mk(rng); g.location.search = SEARCH; LISTEN = {}; if (STORE) g.localStorage = STORE; STORE = g.localStorage;
    g.document.addEventListener = (ty, fn) => { (LISTEN[ty] = LISTEN[ty] || []).push(fn); }; return g; }; }
const { newWorld } = require("./engine/load_board");
let bad = 0; const chk = (n, ok, x) => { if (!ok) bad++; if (!ok || V) console.log((ok ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); };

// ---- a clicked button: enough of an element for the page's delegated listeners ----
const unq = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
class El {
  constructor(tag, attrs, up) { this.tagName = tag.toUpperCase(); this.a = attrs; this.up = up || null; this.dataset = {}; this.value = attrs.value || ""; this.disabled = "disabled" in attrs; this.nodeType = 1; this.textContent = "";
    for (const k in attrs) if (k.startsWith("data-")) this.dataset[k.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase())] = attrs[k]; }
  get classList() { const L = (this.a.class || "").split(/\s+/); return { contains: x => L.includes(x), add() {}, remove() {}, toggle() {} }; }
  hasAttribute(k) { return k in this.a; }
  getAttribute(k) { return k in this.a ? this.a[k] : null; }
  one(c) { let m = /^([a-z]*)/i.exec(c), rest = c.slice(m[0].length); if (m[0] && m[0].toUpperCase() !== this.tagName) return false;
    while (rest) { if ((m = /^#([\w-]+)/.exec(rest))) { if (this.a.id !== m[1]) return false; }
      else if ((m = /^\.([\w-]+)/.exec(rest))) { if (!(this.a.class || "").split(/\s+/).includes(m[1])) return false; }
      else if ((m = /^\[([\w-]+)(?:=(?:"((?:[^"\\]|\\.)*)"|([\w-]+)))?\]/.exec(rest))) { const w = m[2] != null ? m[2].replace(/\\(.)/g, "$1") : m[3]; if (!(m[1] in this.a) || w != null && this.a[m[1]] !== w) return false; }
      else return false;   // :is(), :hover … not used by what the guide points at
      rest = rest.slice(m[0].length); }
    return true; }
  matches(sel) { return splitSel(sel, ",").some(s => { const L = splitSel(s.trim(), " ").filter(x => x && x !== ">"); if (!L.length || !this.one(L.pop())) return false;
    let e = this.up; while (L.length) { while (e && !e.one(L[L.length - 1])) e = e.up; if (!e) return false; L.pop(); e = e.up; } return true; }); }
  closest(sel) { let e = this; while (e) { if (e.matches(sel)) return e; e = e.up; } return null; }
  contains(x) { while (x) { if (x === this) return true; x = x.up; } return false; }
  getBoundingClientRect() { return { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }; }
}
function splitSel(s, ch) { const out = []; let cur = "", q = false, b = 0; for (const c of s) { if (c === '"') q = !q; if (!q && c === "[") b++; if (!q && c === "]") b--; if (c === ch && !q && !b) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out; }
function buttons(html, up) { return [...String(html).matchAll(/<(button|span|details|div)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/g)].map(m => { const a = {};
  for (const x of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) a[x[1]] = x[2] === undefined ? "" : unq(x[2]); return new El(m[1], a, up); }); }
// what the page shows on the Realm view, region by region
function page(r) { const body = new El("body", {}), view = new El("div", { id: "viewTable" }, body), box = (id, cls) => new El("div", { id, class: cls || "" }, view);
  const form = new El("div", { class: "pform" }, box("rlDock"));
  return [].concat(buttons(r("renderTurnStrip(),document.getElementById('turnStrip').innerHTML"), new El("div", { id: "turnStrip" }, body)),
    buttons(r("renderChrome(),document.getElementById('phPill').innerHTML"), new El("div", { id: "phPill", class: "phpill" }, body)),
    buttons(r("phaseCardHTML(tSim())"), new El("div", { class: "rl-hostbar" }, box("rlPhase"))), buttons(r("dockHTML(tSim())"), form), buttons(r("mapBarHTML()"), box("rlBar"))); }
function click(w, r, el) { if (el.a["data-mpin"]) { r("(()=>{const P=mapAsP(),s=P.board.settlements.find(x=>String(x.id)===" + JSON.stringify(el.a["data-mpin"]) + ");PLACE_PIN={pid:String(P.id),kind:'sett',id:String(s.id)};mtool=s.tier;render();})()"); return; }   // wired per redraw in wireMap
  const e = { target: el, type: "click", button: 0, preventDefault() {}, stopPropagation() { this.stop = 1; }, stopImmediatePropagation() { this.stop = 1; } };
  w.Element = El; for (const f of LISTEN.click || []) { f(e); if (e.stop) break; } }
const ai = r => { for (let i = 0; i < 80; i++) if (!r("!!aiTick()|0")) break; };

// ---- one guided game; alter(step, r) may do something else and return true ----
function play(seed, alter, name) {
  SEARCH = "?guide"; STORE = null; const w = newWorld(seed, file), r = c => vm.runInContext(c, w), lines = [], seen = {};
  chk(name + ": starts by itself on turn 1", r("guideOn()&&tTurn()===1&&tPhase()==='empire'"));
  let last = "", same = 0, end = false;
  for (let n = 0; n < 160; n++) {
    ai(r); r("guideRefresh()"); page(r); r("guideRefresh()");
    const g = JSON.parse(r("JSON.stringify(GSTEP)")); if (!g) { chk(name + ": the guide has a step", false, "turn " + r("tTurn()") + " " + r("tPhase()")); break; }
    const line = r("dispName(GSTEP.line)"), key = g.id + line + g.at[0]; same = key === last ? same + 1 : 0; last = key;
    if (line !== (lines[lines.length - 1] || {}).line) lines.push({ t: r("tTurn()"), id: g.id, line });
    if (g.end) { end = true; break; }
    if (same > 3) { chk(name + ": the step moves on", false, g.id + " · " + line + " · " + g.at[0]); break; }
    if (/undefined|NaN|null|\bfalse\b/.test(line)) chk(name + ": every word and number is filled in", false, line);
    if (alter && alter(g, r)) continue;
    const L = page(r); let el = null; for (const s of g.at) if ((el = L.find(b => !b.disabled && b.matches(s)))) break;
    const cell = !el && g.area && /data-cell="([^"]+)"/.exec(g.at[0]);
    if (cell) { r("mapCellClick(" + JSON.stringify(cell[1]) + ")"); continue; }
    if (!el) { chk(name + ": the button is on the page", false, g.id + " · " + g.at[0]); break; }
    if (el.a.class === "dpask") el = L.find(b => b.matches('.dpsp[data-pi="0"]')); seen[g.id] = 1; click(w, r, el); }
  chk(name + ": reaches its last step", end, "turn " + r("tTurn()"));
  return { w, r, lines, seen }; }

const has = (() => { SEARCH = ""; STORE = null; const w = newWorld(1, file), r = c => vm.runInContext(c, w);
  const card = r("dockHTML(tSim())"), G = r("!!RC.GUIDED_GAME");
  chk("an ordinary page starts as an ordinary page", !r("GUIDE_PAGE") && !r("D.started") && r("gkey('renown_dash')") === r("IS_BG?'renown_dash#bg':'renown_dash'") && r("guideNow()") === null && !(r("Object.keys(localStorage)") + "").includes("guide"));
  chk(G ? "the start card has both buttons" : "no guided game in this data: no button", card.includes('data-do="handstart"') && card.includes('data-do="guidestart"') === G);
  if (!G) { SEARCH = "?guide"; STORE = null; const w2 = newWorld(1, file); chk("and ?guide does nothing", !vm.runInContext("GUIDE_PAGE||D.started", w2)); }
  return G; })();

if (has) {
  const first = play(1, null, "seed 1"), d = c => first.r(c); if (V) first.lines.forEach(x => console.log("  T" + x.t + "  " + x.line));
  const G = JSON.parse(d("JSON.stringify(RC.GUIDED_GAME)")), hold = Object.values(G.builds).flatMap(x => Object.values(x)).concat(G.holdings);
  chk("every Holding it names is in the data", hold.every(n => d("!!R[" + JSON.stringify(n) + "]")));
  chk("following it gives the Holdings it names", hold.every(n => d("D.players[0].board.placed.some(x=>x.name===" + JSON.stringify(n) + ")")), d("D.players[0].board.placed.map(x=>x.name).join(', ')"));
  chk("a Settlement placed, a Force raised, " + G.domain + " raised", d("D.players[0].board.settlements.length>1&&!mapUnplaced(D.players[0]).length&&D.players[0].board.armies.length>0&&tStand(D.players[0],RC.GUIDED_GAME.domain)==='Established'"));
  chk("an Edict issued, voted on and performed", ["decl", "declock"].every(k => first.seen[k]) && Object.keys(first.seen).some(k => k.startsWith("v")) && Object.keys(first.seen).some(k => k.startsWith("pf")), Object.keys(first.seen).join(" "));
  chk("saved apart from any other game", [...Array(STORE.length).keys()].map(i => STORE.key(i)).filter(k => /renown_(dash|guide|hotseat|seen|plan|mf_st2|mapz|rl_open|rl_shut|rl_map|diplo_key)/.test(k)).every(k => k.includes("#guide")), [...Array(STORE.length).keys()].map(i => STORE.key(i)).join(" "));
  d("localStorage.setItem(gkey('renown_dash'),JSON.stringify(D))");   // the simulator turns save() off
  { const S1 = STORE, w = (SEARCH = "?guide", newWorld(9, file)); chk("a reload carries on where it was", S1 === STORE && vm.runInContext("tTurn()", w) === d("tTurn()")); }
  { const w0 = play(1, g => false, "seed 1 again"); chk("the same start each time", w0.r("D.year0") === d("D.year0") && w0.lines[0].line === first.lines[0].line); }
  for (let s = 2; s <= N; s++) play(s, null, "seed " + s);
  // the person does something else
  play(3, (g, r) => { if (!/^(st|era|wk|dsp|dst|dso|place)/.test(g.id)) return false; const ph = r("tNext(tPhase())"); r("tSetPhase(" + JSON.stringify(ph) + ")"); return true; }, "skips every build");
  play(4, (g, r) => { if (!/^era/.test(g.id)) return false;   // another Holding than the one suggested
    const id = r("standingPhaseActions(D.players[0]).find(z=>z.tag==='Era').env.id"), o = JSON.parse(r("JSON.stringify(pfSubs(D.players[0],'Build','').filter(x=>!x.dis).map(x=>x.v))")), B = Object.values(G.builds[r("tTurn()")] || {}).map(n => "b:" + n), v = o.find(x => !B.includes(x));
    if (!v) return false; r("PF[" + JSON.stringify(id) + "]={action:'Build',sub:" + JSON.stringify(v) + "};GPICK[" + JSON.stringify(id + "|sub") + "]=1;guideRefresh()");
    chk("another Holding: the line names it", r("GSTEP.line").includes(v.slice(2)), r("GSTEP.line")); r("dockHTML(tSim())"); r("DO.standingPerform({dataset:{who:String(D.players[0].id),env:" + JSON.stringify(id) + "}})"); return true; }, "builds something else");
  { SEARCH = "?guide"; STORE = null; const w = newWorld(5, file), r = c => vm.runInContext(c, w); r("DO.guideend()");   // End guide: no more lines, the game goes on
    chk("End guide: no line", r("guideNow()") === null); for (let k = 0; k < 12; k++) { ai(r); r("tPhase()==='rest'?(dpSpend(D.players[0],'Industry'),tEndTurn()):tSetPhase(tNext(tPhase()))"); }
    chk("End guide: the game goes on", r("tTurn()") > 2 && r("D.players.slice(1).every(aiOn)")); const w2 = newWorld(6, file); chk("End guide: a reload keeps it off", vm.runInContext("guideNow()", w2) === null); }
}
console.log((bad ? bad + " FAILED" : "all passed") + (has ? "" : " (this game has no guided game)")); process.exit(bad ? 1 : 0);
