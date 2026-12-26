// core.js — data, filters and statistics of the interactive sim report (no page access, so it also runs under Node: check_report.js)
"use strict";
const DOMS = ["Industry", "Prowess", "Cunning", "Piety"], DKEY = ["ind", "pro", "cun", "pie"], OUTS = ["Endorsed", "Passed", "Failed", "Condemned"];
const sum = a => { let t = 0; for (const x of a) t += x; return t; };
const mean = a => a.length ? sum(a) / a.length : NaN;
const quant = (a, q) => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(), i = (s.length - 1) * q, l = Math.floor(i); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l); };
const median = a => quant(a, .5);
const groupBy = (L, f) => { const m = new Map(); for (const x of L) { const k = f(x); let g = m.get(k); if (!g) m.set(k, g = []); g.push(x); } return m; };
const uniq = L => [...new Set(L)];

// names in, links between a seat, its game and its per-turn series; ranks at the end of each Year
function prep(P) {
  const nm = P.names, H = nm.hold, monSet = new Set(P.mons.map(i => H[i])), key = (o, L) => { const r = {}; for (const k in o) r[L[k]] = (r[L[k]] || 0) + o[k]; return r; };
  P.monSet = monSet;
  P.games.forEach(g => { g.map = nm.map[g.map]; g.age = nm.age[g.age]; g.end = nm.end[g.end]; g.seats = []; g.war = g.wars.length > 0; g.lots = /Alliance/.test(g.end); });
  P.seats.forEach((s, i) => {
    s.S = P.series[i]; s.G = P.games[s.g]; s.G.seats.push(s); s.cul = nm.cul[s.cul]; s.arch = nm.arch[s.arch]; s.her = nm.her[s.her];
    s.first = new Map(s.first.map(([h, t]) => [H[h], t])); s.end = new Set(s.end.map(h => H[h])); s.mons = [...s.end].filter(h => monSet.has(h));
    s.kinds = key(s.kinds, nm.kind); s.kind1 = key(s.kind1, nm.kind); s.led = key(s.led, nm.led); s.xin = key(s.xin, nm.xsrc); s.gsrc = key(s.gsrc, H); s.isrc = key(s.isrc, nm.isrc); s.act = key(s.act, nm.act);
    s.army = s.army.map(a => ({ ret: nm.ret[a[0]], weapon: nm.tier[a[1]], armor: nm.tier[a[2]], n: a[3] })); s.won = s.w > 0;
    s.len = s.S.ren.length; s.debt = s.S.gold.filter(x => x < 0).length / s.len; s.war = s.S.war.filter(x => x > 0).length / s.len;
    s.po = mean(s.S.po); s.arm = mean(s.S.arm); s.sup = mean(s.S.sup); s.opp = mean(s.S.opp); s.anyo = s.S.opp.filter(x => x > 0).length / s.len;
    s.hold = s.S.hold[s.len - 1]; s.shape = DOMS.map((_, d) => stand(s.dom[d])); s.fm = Math.min(...[...s.first].filter(([h]) => monSet.has(h)).map(x => x[1])); if (!isFinite(s.fm)) s.fm = null;
    s.first6 = [...s.first].filter(([h]) => !monSet.has(h)).slice(0, 6).map(x => x[0]);
    s.decl = s.G.wars.filter(w => w[1] === s.p).length; s.capd = s.G.caps.filter(c => c[1] === s.p).length; s.lostc = s.G.caps.filter(c => c[2] === s.p).length;
    { let best = 0, run = 0; for (let k = 1; k < s.len; k++) { if (s.S.ren[k] > s.S.ren[k - 1]) run = 0; else run++; if (run > best) best = run; } s.dry = best; }
  });
  P.games.forEach(g => {
    const S = g.seats; g.rank = [];   // rank[y][pid], ties share the better rank
    for (let y = 1; 4 * y <= g.turns; y++) { const v = S.map(s => at(s, "ren", 4 * y)); S.forEach((s, i) => { (s.rk = s.rk || {})[y] = 1 + v.filter(x => x > v[i]).length; }); }
    let lead = null, ch = 0; const T = []; for (let t = 1; t <= g.turns; t++) { const v = S.map(s => at(s, "ren", t)), m = Math.max(...v), top = S.filter((_, i) => v[i] === m); T.push(top); if (top.length === 1 && m > 0) { if (lead && lead !== top[0]) ch++; lead = top[0]; } }
    g.leadCh = ch; const w = S.filter(s => s.top)[0]; let d = g.turns; while (w && d > 1 && T[d - 2].includes(w)) d--; g.decided = d;
    const r = S.map(s => s.ren).sort((a, b) => b - a); g.gap = r.length > 1 ? r[0] - r[1] : 0; g.spread = r[0] - r[r.length - 1];
    g.debtShare = S.filter(s => s.gold < 0).length / S.length; g.vassals = S.filter(s => s.vas).length; g.mon = sum(S.map(s => s.mons.length));
  });
  return P;
}
function stand(v) { return v >= 10 ? "S" : v >= 6 ? "E" : v >= 3 ? "R" : "U"; }
function at(s, k, t) { const i = t - s.S.t0; return i >= 0 && i < s.len ? s.S[k][i] : NaN; }

// ---- filters. Game filters pick games; player filters then pick seats inside them ----
const F0 = () => ({ n: [], map: [], age: [], end: "", war: "", withc: [], cul: [], arch: [], her: [], hold: [], by: 0, sov: [], res: "", seat: [], cmp: "base", tab: "overview", o: {} });
const GAME_KEYS = ["n", "map", "age", "end", "war", "withc"], SEAT_KEYS = ["cul", "arch", "her", "hold", "sov", "res", "seat"];
const on = v => Array.isArray(v) ? v.length > 0 : !!v;
function gameOK(g, F) {
  return (!F.n.length || F.n.includes(g.n)) && (!F.map.length || F.map.includes(g.map)) && (!F.age.length || F.age.includes(g.age))
    && (!F.end || (F.end === "alliance") === g.lots) && (!F.war || (F.war === "war" ? g.war : F.war === "none" ? !g.war : g.caps.length > 0))
    && F.withc.every(c => g.seats.some(s => s.cul === c));
}
function seatOK(s, F) {
  return (!F.cul.length || F.cul.includes(s.cul)) && (!F.arch.length || F.arch.includes(s.arch)) && (!F.her.length || F.her.includes(s.her)) && (!F.seat.length || F.seat.includes(s.seat))
    && F.hold.every(h => F.by ? s.first.has(h) && s.first.get(h) <= 4 * F.by : s.end.has(h))
    && F.sov.every(d => s.dom[DOMS.indexOf(d)] >= 10) && (!F.res || (F.res === "won" ? s.won : F.res === "lost" ? !s.won : F.res === "top" ? s.top : s.vas));
}
function select(P, F) {
  const seatF = SEAT_KEYS.some(k => on(F[k])), g0 = P.games.filter(g => gameOK(g, F)), G = new Set(g0), seats = P.seats.filter(s => G.has(s.G) && seatOK(s, F));
  const has = new Set(seats.map(s => s.G)); return { P, seats, games: seatF ? g0.filter(g => has.has(g)) : g0, seatF };
}
function rest(P, X) { const S = new Set(X.seats), G = new Set(X.games); return { P, seats: P.seats.filter(s => !S.has(s)), games: P.games.filter(g => !G.has(g)), rest: true, seatF: X.seatF }; }

// ---- statistics: seats of one game are not independent, so every standard error is clustered by game ----
function ratio(L, f) {   // mean of f over L with its clustered SE (ratio estimator)
  const g = new Map(); let n = 0, t = 0; for (const x of L) { const v = f(x); if (v == null || Number.isNaN(v)) continue; const k = x.G || x; let c = g.get(k); if (!c) g.set(k, c = [0, 0]); c[0] += v; c[1]++; n++; t += v; }
  if (!n) return { m: NaN, se: NaN, n: 0, G: 0 }; const m = t / n, K = g.size; let v = 0; for (const [a, b] of g.values()) v += (a - m * b) ** 2;
  return { m, se: K > 1 ? Math.sqrt(K / (K - 1) * v) / n : NaN, n, G: K };
}
const wi = L => ratio(L, s => s.w);
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + z / 2), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? r : 2 - r; };
const pval = z => Number.isFinite(z) ? erfc(Math.abs(z) / Math.SQRT2) : NaN;
// the win-index difference between seats with and without a trait, compared only inside the same culture and player count:
// d = Σ x̃w̃ / Σ x̃² with x, w centred in each (culture, players) cell. n1 = seats with it, nx = seats in cells where it varies
function within(L, has, y = s => s.w, match = null) {   // match: a further figure to hold equal (the number of Monuments)
  const cell = new Map(), x = L.map(s => has(s) ? 1 : 0); const key = match ? s => s.cul + "|" + s.G.n + "|" + match(s) : s => s.cul + "|" + s.G.n;
  L.forEach((s, i) => { const k = key(s); let c = cell.get(k); if (!c) cell.set(k, c = [0, 0, 0]); c[0]++; c[1] += x[i]; c[2] += y(s); });
  let xx = 0, xy = 0, n1 = 0, nx = 0; const R = []; L.forEach((s, i) => { const c = cell.get(key(s)), a = x[i] - c[1] / c[0], b = y(s) - c[2] / c[0]; xx += a * a; xy += a * b; n1 += x[i]; if (c[1] > 0 && c[1] < c[0]) nx++; R.push([s.G, a, b]); });
  if (xx < 1e-9) return { d: NaN, se: NaN, n1, nx, p: NaN }; const d = xy / xx, g = new Map(); for (const [k, a, b] of R) g.set(k, (g.get(k) || 0) + a * (b - d * a));
  let v = 0; for (const u of g.values()) v += u * u; const K = g.size, se = K > 1 ? Math.sqrt(K / (K - 1) * v) / xx : NaN; return { d, se, n1, nx, p: pval(d / se) };
}
// Benjamini–Hochberg at 10%: which of these p values survive testing them all at once
function bh(rows, q = .1) { const L = rows.filter(r => Number.isFinite(r.p)).sort((a, b) => a.p - b.p); let k = -1; L.forEach((r, i) => { if (r.p <= q * (i + 1) / L.length) k = i; }); L.forEach((r, i) => { r.ok = i <= k; }); return rows; }
// correlation inside each game between a figure at the end of Year y and the final win index
function predict(X, k, y) { let xx = 0, yy = 0, xy = 0, n = 0; const S = new Set(X.seats);
  for (const g of X.games) { if (4 * y > g.turns) continue; const v = g.seats.map(s => at(s, k, 4 * y)), m = mean(v); g.seats.forEach((s, i) => { if (!S.has(s)) return; const a = v[i] - m, b = s.w - 1; xx += a * a; yy += b * b; xy += a * b; n++; }); }
  return { r: xx && yy ? xy / Math.sqrt(xx * yy) : NaN, n }; }

// the figures compared on the Overview: [label, "s" per player | "g" per game, value, format]
const METRICS = [
  ["Renown per player", "s", s => s.ren, 2], ["Win index", "s", s => s.w, 2], ["Monuments held at the end", "s", s => s.mons.length, 2], ["First Monument (turn)", "s", s => s.fm, 1],
  ["Holdings at the end", "s", s => s.hold, 1], ["Settlements at the end", "s", s => s.sett, 2], ["Domain total at the end", "s", s => sum(s.dom), 1], ["Sovereign Domains", "s", s => s.dom.filter(v => v >= 10).length, 2],
  ["End Treasury", "s", s => s.gold, 0], ["Ends in debt", "s", s => +(s.gold < 0), "%"], ["Turns in debt", "s", s => s.debt, "%"], ["Mean Public Order", "s", s => s.po, 2], ["{Armies} per turn", "s", s => s.arm, 2],
  ["{Supply} paid per turn", "s", s => s.supply, 0], ["Extorted from players", "s", s => sum(Object.values(s.xin)), 0], ["Turns At War", "s", s => s.war, "%"], ["Influence on Support per turn", "s", s => s.sup, 2], ["Influence on Oppose per turn", "s", s => s.opp, 2],
  ["Ends as a Vassal", "s", s => s.vas, "%"], ["Longest wait between Renown (turns)", "s", s => s.dry, 1],
  ["Wars declared", "g", g => g.wars.length, 2], ["Battles between players", "g", g => g.bat.length, 2], ["Captures and Sacks", "g", g => g.caps.length, 2], ["Winners per game", "g", g => g.win.length, 2], ["Won alone", "g", g => +(g.win.length === 1), "%"],
  ["Last Alliance Standing", "g", g => +g.lots, "%"], ["Lead changes", "g", g => g.leadCh, 2], ["Turn the winner took the lead for good", "g", g => g.decided, 1], ["Renown gap, 1st to 2nd", "g", g => g.gap, 2], ["Game length (turns)", "g", g => g.turns, 1]];
const metric = (X, m) => ratio(m[1] === "s" ? X.seats : X.games, m[2]);
if (typeof module !== "undefined") module.exports = { prep, select, rest, F0, ratio, within, bh, predict, METRICS, metric, wi, at, stand, mean, median, quant, sum, DOMS };
