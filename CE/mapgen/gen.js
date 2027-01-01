/* gen.js — Renown regional map generator, JS port.
 *
 * Port of mapgen_regional.py + the parts of mapgen.py it depends on.
 * No DOM, no dependencies: runs in node for testing and in the browser for
 * the app. The browser is the ONLY generator — Python renders what this
 * emits — so there is no requirement to match CPython's Mersenne Twister.
 * A seeded mulberry32 is enough, and it makes seeds reproducible here.
 */
(function (root) {
'use strict';

/* ── seeded rng ─────────────────────────────────────────────────────────── */
function RNG(seed) {
  let a = (seed >>> 0) || 1;
  this._next = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
RNG.prototype.random = function () { return this._next(); };
RNG.prototype.randrange = function (n) { return Math.floor(this._next() * n); };
RNG.prototype.randint = function (a, b) { return a + Math.floor(this._next() * (b - a + 1)); };
RNG.prototype.uniform = function (a, b) { return a + this._next() * (b - a); };
RNG.prototype.choice = function (arr) { return arr[this.randrange(arr.length)]; };
RNG.prototype.sample = function (arr, k) {
  const c = arr.slice();
  for (let i = c.length - 1; i > 0; i--) {
    const j = this.randrange(i + 1); const t = c[i]; c[i] = c[j]; c[j] = t;
  }
  return c.slice(0, Math.min(k, c.length));
};
RNG.prototype.choices = function (arr, w) {
  let tot = 0; for (const x of w) tot += x;
  let r = this._next() * tot;
  for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r <= 0) return arr[i]; }
  return arr[arr.length - 1];
};

/* ── hex core (odd-q, flat-top) ─────────────────────────────────────────── */
const EVEN = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [0, 1]];
const ODD  = [[1, 1], [1, 0], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const CUBE_DIRS = [[1, -1, 0], [1, 0, -1], [0, 1, -1],
                   [-1, 1, 0], [-1, 0, 1], [0, -1, 1]];

const key = (c, r) => c + ',' + r;
function cube(c, r) { const x = c, z = r - ((c - (c & 1)) >> 1); return [x, -x - z, z]; }
function offset(x, y, z) { return [x, z + Math.floor((x - (x & 1)) / 2)]; }
function dist(a, b) {
  const A = cube(a[0], a[1]), B = cube(b[0], b[1]);
  return (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2])) / 2;
}
function nbrCoords(c, r) {
  const d = (c % 2 === 0) ? EVEN : ODD;
  return d.map(([dc, dr]) => [c + dc, r + dr]);
}

/* ── map outlines ───────────────────────────────────────────────────────────
   Dec 31 2026 (designer): "maps should have more corners depending on how many players are playing", with the edges still
   the starting zones and the centre still the open land everyone spreads into. p.shape = 'pentagon' | 'hexagon' keeps only
   the hexes inside that polygon, drawn to fill the width x height box; no shape = the whole box, exactly as before.
   Corners run clockwise from the top, as fractions of the box. */
const SHAPES = {
  pentagon: [[0.5, 0], [1, 0.381966], [0.809017, 1], [0.190983, 1], [0, 0.381966]],
  hexagon: [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]] };
const SQ3 = Math.sqrt(3), hexXY = (c, r) => [1.5 * c, SQ3 * (r + (c & 1) / 2)];
function outline(shape, w, h) {          // the polygon's corners on the hex grid; the middle column's parity keeps it mirror-even
  const y0 = (((w - 1) >> 1) & 1) ? SQ3 / 2 : 0;
  return SHAPES[shape].map(([x, y]) => [x * 1.5 * (w - 1), y0 + y * SQ3 * (h - 1)]);
}
function insideOf(P, x, y) {
  return P.every((a, i) => { const b = P[(i + 1) % P.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= -0.5 * Math.hypot(b[0] - a[0], b[1] - a[1]); });   // half a step of slack: a corner between two hexes keeps both
}
function HexMap(w, h, fill, shape) {
  this.width = w; this.height = h; this.cells = new Map(); this.shape = SHAPES[shape] ? shape : null;
  const P = this.shape ? outline(shape, w, h) : null;
  for (let c = 0; c < w; c++) for (let r = 0; r < h; r++)
    if (!P || insideOf(P, ...hexXY(c, r))) this.cells.set(key(c, r), { col: c, row: r, terrain: fill || 'plains',
                                resource: null, region: null, tactical: null });
}
HexMap.prototype.inb = function (co) {
  if (this.shape) return this.cells.has(key(co[0], co[1]));
  return co[0] >= 0 && co[0] < this.width && co[1] >= 0 && co[1] < this.height;
};
HexMap.prototype.get = function (co) { return this.cells.get(key(co[0], co[1])); };
HexMap.prototype.all = function () { return Array.from(this.cells.values()); };
HexMap.prototype.nbrs = function (co) {
  const out = [];
  for (const n of nbrCoords(co[0], co[1])) if (this.inb(n)) out.push(this.get(n));
  return out;
};
HexMap.prototype.count = function (t) {
  let n = 0; for (const h of this.cells.values()) if (h.terrain === t) n++; return n;
};
HexMap.prototype.within = function (co, rad) {
  const out = [];
  for (const h of this.cells.values())
    if (dist(co, [h.col, h.row]) <= rad) out.push(h);
  return out;
};

/* what a shaped map measures instead of its four sides (a plain board keeps its own sums) */
function rimDepth(m) {                   // steps from the rim, 0 = on it
  if (m._depth) return m._depth;
  const d = new Map(), q = [];
  for (const h of m.cells.values()) if (m.nbrs([h.col, h.row]).length < 6) { d.set(key(h.col, h.row), 0); q.push([h.col, h.row]); }
  for (let i = 0; i < q.length; i++) for (const n of m.nbrs(q[i])) {
    const k = key(n.col, n.row);
    if (!d.has(k)) { d.set(k, d.get(key(q[i][0], q[i][1])) + 1); q.push([n.col, n.row]); }
  }
  return (m._depth = d);
}
function edgeDist(m, c) {
  if (m.shape) { const d = rimDepth(m).get(key(c[0], c[1])); return d === undefined ? -1 : d; }
  return Math.min(c[0], c[1], m.width - 1 - c[0], m.height - 1 - c[1]);
}
function sides(m, h) {                   // hexes between h and the map's west / east / north / south side, along its row or column
  if (!m.shape) return { w: h.col, e: m.width - 1 - h.col, n: h.row, s: m.height - 1 - h.row };
  if (!m._span) {
    m._span = { c: new Map(), r: new Map() };
    const put = (M, k, v) => { const x = M.get(k); if (!x) M.set(k, [v, v]); else { x[0] = Math.min(x[0], v); x[1] = Math.max(x[1], v); } };
    for (const x of m.cells.values()) { put(m._span.c, x.col, x.row); put(m._span.r, x.row, x.col); }
  }
  const C = m._span.c.get(h.col), R = m._span.r.get(h.row);
  return { w: h.col - R[0], e: R[1] - h.col, n: h.row - C[0], s: C[1] - h.row };
}
function nearHex(m, x, y) {              // the map hex nearest a point
  let best = null, bd = Infinity;
  for (const h of m.cells.values()) { const [a, b] = hexXY(h.col, h.row), d = (a - x) * (a - x) + (b - y) * (b - y); if (d < bd - 1e-9) { bd = d; best = [h.col, h.row]; } }
  return best;
}
function midOf(m, c, r) {                // the middle of the map; [c, r] = what a plain board calls its middle
  if (!m.shape) return [c, r];
  if (!m._mid) { const P = outline(m.shape, m.width, m.height), n = P.length; m._mid = nearHex(m, P.reduce((t, q) => t + q[0], 0) / n, P.reduce((t, q) => t + q[1], 0) / n); }
  return m._mid.slice();
}
function shapeRim(m) {                   // the rim walked clockwise from the first corner: its length in hexes, and where each corner falls
  if (m._rim) return m._rim;
  const P = outline(m.shape, m.width, m.height), len = P.map((a, i) => { const b = P[(i + 1) % P.length]; return dist(nearHex(m, a[0], a[1]), nearHex(m, b[0], b[1])); });
  const corners = []; let L = 0; for (const x of len) { corners.push(L); L += x; }
  const at = (s) => { s = ((s % L) + L) % L; let i = 0; while (i < len.length - 1 && s >= corners[i] + len[i]) i++;
    const a = P[i], b = P[(i + 1) % P.length], t = (s - corners[i]) / len[i]; return nearHex(m, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); };
  return (m._rim = { L, corners, len, at });
}
function shapeSeats(m, n, turn) {
  /* n places round a shaped map's rim: one at every corner first, the rest at the middle of sides spread evenly
     (turn = which side comes first); fewer places than corners = evenly round the rim. */
  const R = shapeRim(m), k = R.corners.length;
  if (n < k) return Array.from({ length: n }, (_, i) => ((turn || 0) * R.L / k + i * R.L / n) % R.L);
  const out = R.corners.slice(), more = n - k;
  for (let j = 0; j < more; j++) {
    const lap = Math.floor(j / k), inLap = Math.min(k, more - lap * k), i = (Math.floor((j % k) * k / inLap) + (turn || 0)) % k;
    out.push(R.corners[i] + R.len[i] * (lap % 2 ? 0.25 : 0.5));
  }
  return out;
}
function shapeInsets(m, s) {             // insetOpts for a shaped map: the hexes 1-2 in from the rim at s, [col, row, how far off]
  const a = shapeRim(m).at(s);
  return m.within(a, 3).map(h => [h.col, h.row]).filter(c => { const d = edgeDist(m, c); return d >= 1 && d <= 2; }).map(c => [c[0], c[1], dist(c, a)]);
}

/* ── tables (from mapgen.py) ────────────────────────────────────────────── */
const PARAMS = { width: 32, height: 26, players: 6, seed: 7,
  settlement_range: 5, settlement_range_max: 7, first_settle_range: 4,
  region_core: 2, cluster_cap: 30 };
const MIN_NODE = 5, BIG_NODE = 16;
const MARK_MIN = { forest: 12, wetland: 12, tundra: 5, plains: 5, mountain: 3, water: 3 };
/* resources each terrain carries, main one first. Live: RenownRules.materials (build_mapapp, from each Holding's
   'terrain' list in renown_data); this copy is only the fallback when presets.js carries none. */
const RESOURCE_BY_TERRAIN = {
  plains: [], forest: ['forestry'],
  wetland: ['salt', 'peat'], tundra: ['quarry', 'salt'], mountain: ['mine', 'quarry'],
  water: ['fish'] };
const RESOURCE_MIN = { mine: 3, quarry: 3, arable: 3, forestry: 3, apiary: 2, salt: 2, peat: 2, fish: 2 };
function byTerrain() { return rules().materials || RESOURCE_BY_TERRAIN; }
/* terrains a resource may be topped up on: every terrain that carries it */
function topupTerrains(res) {
  const bt = byTerrain();
  return Object.keys(bt).filter(t => (bt[t] || []).indexOf(res) >= 0);
}
/* water hexes with a land neighbour — where water resources can sit */
function coastal(m, coords) {
  return coords.filter(c => m.nbrs(c).some(n => n.terrain !== 'water'));
}
/* a resource floor only binds when some terrain that can carry it is in the palette */
function floorApplies(res, palette, m) {
  const ts = topupTerrains(res);
  if (m) {   // test the board actually generated (a water-only resource also needs a coastal water hex)
    palette = [...new Set(m.all().map(h => h.terrain))];
    if (ts.length === 1 && ts[0] === 'water') return coastal(m, m.all().filter(h => h.terrain === 'water').map(h => [h.col, h.row])).length > 0;
  }
  if (!ts.length) return false;          // no terrain carries it (e.g. a Holding that no longer lists a terrain)
  if (!palette) return true;
  return ts.some(t => palette.indexOf(t) >= 0);
}
const MATERIAL_TERRAINS = ['forest', 'mountain', 'tundra', 'wetland', 'water'];
const PASSABLE = ['plains', 'forest', 'wetland', 'tundra'];

/* ── the seat ring (port of mapgen.ring_*): N seats evenly round the edge ──
   Players place their own Towns, so the board owes them N starting places as
   nearly equidistant as the terrain allows, all on the rim (no centre seat).
   Perimeter position s runs clockwise from the top-left corner. */
function ringLength(w, h) { return 2 * (w - 1) + 2 * (h - 1); }
function ringPoint(w, h, s) {
  const L = ringLength(w, h);
  s = ((s % L) + L) % L;
  if (s <= w - 1) return [s, 0];
  s -= w - 1;
  if (s <= h - 1) return [w - 1, s];
  s -= h - 1;
  if (s <= w - 1) return [w - 1 - s, h - 1];
  return [0, h - 1 - (s - (w - 1))];
}
function edgeSpan(w, h, edge, lo, hi) {   // perimeter range of [lo,hi] along one edge
  if (edge === 'n') return [lo, hi];
  if (edge === 'e') return [(w - 1) + lo, (w - 1) + hi];
  if (edge === 's') { const b = (w - 1) + (h - 1); return [b + (w - 1 - hi), b + (w - 1 - lo)]; }
  const b = 2 * (w - 1) + (h - 1);
  return [b + (h - 1 - hi), b + (h - 1 - lo)];
}
function ringRotation(w, h, n, keepout, rng, margin) {
  /* Rotation that puts the fewest seats in a keep-out span (a gulf mouth, a
     water rim); the ring turns as one, so the spacing stays even. Ties rolled. */
  margin = margin === undefined ? 2 : margin;
  const L = ringLength(w, h), step = L / Math.max(1, n);
  let best = null, rots = [];
  for (let k = 0; k <= Math.floor(step * 2); k++) {
    const r = k * 0.5;
    let bad = 0;
    for (let i = 0; i < n; i++) {
      const s = (r + i * step) % L;
      if (keepout.some(([lo, hi]) => (lo - margin <= s && s <= hi + margin) ||
                                     (lo - margin <= s + L && s + L <= hi + margin))) bad++;
    }
    if (best === null || bad < best) { best = bad; rots = [r]; }
    else if (bad === best) rots.push(r);
  }
  return rots.length ? rng.choice(rots) : 0;
}
function seatPositions(w, h, n, rot) {
  const L = ringLength(w, h), out = [];
  for (let i = 0; i < n; i++) out.push((rot + i * L / n) % L);
  return out;
}

/* ── settlement placement (port of mapgen._place_regions) ───────────────── */
function placeRegions(m, p, rng) {
  const n = p.players, W = m.width, H = m.height, L = m.shape ? shapeRim(m).L : ringLength(W, H);
  let ring = null;
  if (n === 1) m.seatRot = 0;
  else if (m.shape) { m.seatRot = 0; ring = shapeSeats(m, n, 0); }   // a player's region at every corner
  else { m.seatRot = ringRotation(W, H, n, p._seat_keepout || [], rng); ring = seatPositions(W, H, n, m.seatRot); }
  const clampi = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  const edgeHex = (s) => { if (m.shape) return shapeRim(m).at(s); const [x, y] = ringPoint(W, H, s); return [clampi(x, 0, W - 1), clampi(y, 0, H - 1)]; };
  const anchors = [];
  for (let i = 0; i < n; i++) {
    if (!ring) { anchors.push(midOf(m, Math.floor(W / 2), Math.floor(H / 2))); continue; }
    const [c, r] = edgeHex(ring[i]);
    anchors.push([Math.min(W - 3, Math.max(2, c)), Math.min(H - 3, Math.max(2, r))]);
  }
  const SEP = p.settlement_range, SMAX = p.settlement_range_max,
        FIRST = p.first_settle_range;
  const buildable = (c) => m.inb(c) && ['water', 'mountain'].indexOf(m.get(c).terrain) < 0;
  m.settlements = []; m.centers = [];
  const placedAll = [];                // every settlement across regions (spacing)

  anchors.forEach((a, rid) => {
    // the capital at the seat's edge point, the other two along the rim toward
    // the neighbouring seats, so each region lies along its own stretch of edge
    let targets = [a, a, a];
    if (ring) { const d = 0.3 * L / n; targets = [edgeHex(ring[rid]), edgeHex(ring[rid] + d), edgeHex(ring[rid] - d)]; }
    const [tCap, t2, t3] = targets;
    const interior = m.within(tCap, FIRST + 1)
      .filter(h => m.nbrs([h.col, h.row]).length === 6).map(h => [h.col, h.row]);
    let cap = tCap;
    if (interior.length) cap = interior.reduce((b, c) => dist(c, tCap) < dist(b, tCap) ? c : b);
    [cap].concat(m.nbrs(cap).map(h => [h.col, h.row]))
      .forEach(c => { m.get(c).terrain = 'plains'; });

    const pick = (target, others) => {
      // buildable hex [SEP,SMAX] from the capital, >= SEP from siblings; nearest
      // target. Cross-region spacing preferred, relaxed if it leaves nothing.
      const cands = (cross) => m.all().map(h => [h.col, h.row]).filter(c => {
        if (!buildable(c) || m.nbrs(c).length !== 6) return false;
        const dc = dist(c, cap);
        return dc >= SEP && dc <= SMAX && others.every(o => dist(c, o) >= SEP) &&
          (!cross || placedAll.every(o => dist(c, o) >= SEP));
      });
      let cells = cands(true);
      if (!cells.length) cells = cands(false);
      let best = null, bs = Infinity;
      for (const c of cells) { const s = dist(c, target) + rng.random(); if (s < bs) { bs = s; best = c; } }
      return best;
    };
    let s2 = pick(t2, []);
    let s3 = s2 ? pick(t3, [s2]) : null;
    if (!s2) s2 = cap;
    if (!s3) s3 = s2;
    const settles = [cap, s2, s3];
    for (const s of settles) {
      const h = m.get(s);
      if (h.terrain === 'water' || h.terrain === 'mountain') h.terrain = 'plains';
      h.region = rid;
    }
    m.settlements.push(settles);
    m.centers.push([Math.round((settles[0][0] + settles[1][0] + settles[2][0]) / 3),
                    Math.round((settles[0][1] + settles[1][1] + settles[2][1]) / 3)]);
    placedAll.push.apply(placedAll, settles);
    for (const s of settles)
      for (const h of m.within(s, 1)) m.reserved.add(key(h.col, h.row));
    for (const s of settles)
      for (const h of m.within(s, p.region_core))
        if (h.region === null && h.terrain !== 'water') h.region = rid;
  });
  return anchors;
}

/* ── components / spreading ─────────────────────────────────────────────── */
function component(m, start, terrain, visited) {
  const comp = [], stack = [[start.col, start.row]];
  while (stack.length) {
    const c = stack.pop(), k = key(c[0], c[1]);
    if (visited.has(k)) continue;
    const h = m.get(c);
    if (!h || h.terrain !== terrain) continue;
    visited.add(k); comp.push(c);
    for (const nb of m.nbrs(c)) if (!visited.has(key(nb.col, nb.row))) stack.push([nb.col, nb.row]);
  }
  return comp;
}
function spreadPicks(comp, k) {
  let best = comp[0], bs = Infinity;
  for (const c of comp) { let s = 0; for (const x of comp) s += dist(c, x);
    if (s < bs) { bs = s; best = c; } }
  const picks = [best];
  while (picks.length < k && picks.length < comp.length) {
    let far = null, fs = -1;
    for (const c of comp) {
      let mn = Infinity; for (const q of picks) mn = Math.min(mn, dist(c, q));
      if (mn > fs) { fs = mn; far = c; }
    }
    picks.push(far);
  }
  return picks;
}

/* ── borders ────────────────────────────────────────────────────────────── */
function resolveBorders(spec, players, rng, w, h, mirror) {
  const one = (v, length) => {
    let wd, sp;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      wd = v.width === undefined ? 1 : v.width;
      wd = Array.isArray(wd) ? rng.randint(wd[0], wd[1]) : wd;
      sp = v.span === undefined ? 1 : v.span;
      sp = Array.isArray(sp) ? rng.uniform(sp[0], sp[1]) : sp;
    } else {
      wd = Array.isArray(v) ? rng.randint(v[0], v[1]) : (v || 0);
      sp = 1;
    }
    if (wd <= 0) return [0, 0, -1];
    const run = Math.max(1, Math.round(sp * length));
    const lo = rng.randint(0, Math.max(0, length - run));
    return [wd, lo, lo + run - 1];
  };
  if (typeof spec === 'number') { const o = {}; for (const e of 'nsew') o[e] = spec; spec = o; }
  spec = Object.assign({}, spec);
  if (mirror === 'auto') mirror = players <= 2 ? 'ew' : ([4, 5].indexOf(players) >= 0 ? 'all' : 'ns');
  const out = {};
  if (mirror === 'all') { const v = one(spec.n || 0, w); for (const e of 'nsew') out[e] = v; return out; }
  const pair = mirror === 'ns' ? ['n', 's'] : (mirror === 'ew' ? ['e', 'w'] : null);
  if (pair) {
    const v = one(spec[pair[0]] || 0, pair[0] === 'n' ? w : h);
    out[pair[0]] = v; out[pair[1]] = v;
  }
  for (const e of 'nsew') if (!(e in out)) out[e] = one(spec[e] || 0, 'ns'.indexOf(e) >= 0 ? w : h);
  return out;
}
function borderWater(m, edges) {
  const g = (e) => edges[e] || [0, 0, -1];
  const [wn, ln, hn] = g('n'), [ws, ls, hs] = g('s'), [ww, lw, hw] = g('w'), [we, le, he] = g('e');
  for (const h of m.all()) {
    const d = sides(m, h);
    if ((d.n < wn && h.col >= ln && h.col <= hn) ||
        (d.s < ws && h.col >= ls && h.col <= hs) ||
        (d.w < ww && h.row >= lw && h.row <= hw) ||
        (d.e < we && h.row >= le && h.row <= he)) h.terrain = 'water';
  }
}

/* ── primitives ─────────────────────────────────────────────────────────── */
function pourSubstrate(m, terrain, skip) {
  for (const h of m.all()) {
    if (h.terrain === 'water' || skip.has(key(h.col, h.row))) continue;
    h.terrain = terrain;
  }
}
function carveClearing(m, centre, radius, terrain) {
  terrain = terrain || 'plains';
  for (const h of m.within(centre, radius)) {
    if (h.terrain !== 'water' && h.terrain !== terrain) {
      m.carved.add(key(h.col, h.row)); h.terrain = terrain;
    }
  }
}
function carveRoute(m, a, b, width, terrain, temp, rng) {
  terrain = terrain || 'plains'; width = width || 1; temp = temp === undefined ? 0.8 : temp;
  let cur = a, laid = 0;
  const budget = 8 * dist(a, b) + 30;
  for (let i = 0; i < budget; i++) {
    const h = m.get(cur);
    if (h && h.terrain !== 'water' && h.terrain !== terrain) {
      m.carved.add(key(cur[0], cur[1])); h.terrain = terrain; laid++;
    }
    if (width > 1) for (const nb of m.nbrs(cur))
      if (nb.terrain !== 'water' && nb.terrain !== terrain) {
        m.carved.add(key(nb.col, nb.row)); nb.terrain = terrain; laid++;
      }
    if (cur[0] === b[0] && cur[1] === b[1]) break;
    const ns = m.nbrs(cur).filter(n => n.terrain !== 'water').map(n => [n.col, n.row]);
    if (!ns.length) break;
    const d0 = dist(cur, b);
    const ws = ns.map(c => Math.exp(-(dist(c, b) - d0) / Math.max(temp, 1e-3)));
    cur = rng.choices(ns, ws);
  }
  return laid;
}
function routeNetwork(m, pts, extra, width, temp, rng) {
  if (pts.length < 2) return;
  const linked = [pts[0]]; const rest = pts.slice(1);
  while (rest.length) {
    let ba = null, bb = null, bd = Infinity, bi = -1;
    linked.forEach(x => rest.forEach((y, j) => {
      const d = dist(x, y); if (d < bd) { bd = d; ba = x; bb = y; bi = j; } }));
    carveRoute(m, ba, bb, width, 'plains', temp, rng);
    linked.push(bb); rest.splice(bi, 1);
  }
  const pairs = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++)
    pairs.push([pts[i], pts[j], dist(pts[i], pts[j])]);
  pairs.sort((x, y) => x[2] - y[2]);
  for (let i = 0; i < Math.max(0, extra) && i < pairs.length; i++)
    carveRoute(m, pairs[i][0], pairs[i][1], width, 'plains', temp, rng);
}

/* Rivers: heading momentum, loop cutting, thinning. Both ends off-map. */
function carveRiver(m, count, rng, temp, turnP) {
  temp = temp === undefined ? 1.0 : temp; turnP = turnP === undefined ? 0.38 : turnP;
  const depth = (c) => edgeDist(m, c);
  const inland = Math.max(2, Math.floor(Math.min(m.width, m.height) / 4));
  const bw = m.borders || {};
  const wet = new Set(['n', 's', 'e', 'w'].filter(e => (bw[e] || [0])[0] > 0));
  const side = (c) => m.shape ? (d => 'nswe'.split('').reduce((a, b) => d[b] < d[a] ? b : a))(sides(m, m.get(c))) : c[1] === 0 ? 'n' : (c[1] === m.height - 1 ? 's'
    : (c[0] === 0 ? 'w' : (c[0] === m.width - 1 ? 'e' : null)));
  const edges = m.all().filter(h => edgeDist(m, [h.col, h.row]) === 0).map(h => [h.col, h.row]);
  if (edges.length < 2) return 0;
  const mouths = edges.concat(edges.filter(c => wet.has(side(c))));
  let laid = 0;
  for (let n = 0; n < count; n++) {
    const a = rng.choice(mouths);
    const far = edges.filter(c => dist(c, a) >= Math.floor(Math.max(m.width, m.height) / 2)
      && depth([Math.floor((c[0] + a[0]) / 2), Math.floor((c[1] + a[1]) / 2)]) >= inland);
    if (!far.length) continue;
    const b = rng.choice(far);
    let path = [a], cur = a, wentInland = false;
    let heading = 0, bd = -1;
    for (let d = 0; d < 6; d++) {
      const o = offset(cube(a[0], a[1])[0] + CUBE_DIRS[d][0],
                       cube(a[0], a[1])[1] + CUBE_DIRS[d][1],
                       cube(a[0], a[1])[2] + CUBE_DIRS[d][2]);
      if (depth(o) > bd) { bd = depth(o); heading = d; }
    }
    const budget = 8 * dist(a, b) + 30;
    for (let i = 0; i < budget; i++) {
      if (rng.random() < turnP) heading = (heading + (rng.random() < 0.5 ? 5 : 1)) % 6;
      else if (rng.random() < (1 / Math.max(temp, 0.2)) * 0.10) {
        let bh = heading, bs = Infinity;
        for (const k of [-1, 0, 1]) {
          const d2 = ((heading + k) % 6 + 6) % 6;
          const cu = cube(cur[0], cur[1]);
          const o = offset(cu[0] + CUBE_DIRS[d2][0], cu[1] + CUBE_DIRS[d2][1], cu[2] + CUBE_DIRS[d2][2]);
          if (dist(o, b) < bs) { bs = dist(o, b); bh = d2; }
        }
        heading = bh;
      }
      const cu = cube(cur[0], cur[1]);
      let nxt = offset(cu[0] + CUBE_DIRS[heading][0], cu[1] + CUBE_DIRS[heading][1],
                       cu[2] + CUBE_DIRS[heading][2]);
      if (!m.inb(nxt)) {
        if (wentInland) break;
        let ok = false;
        for (const k of [1, -1, 2, -2, 3]) {
          const h2 = ((heading + k) % 6 + 6) % 6;
          const cand = offset(cu[0] + CUBE_DIRS[h2][0], cu[1] + CUBE_DIRS[h2][1], cu[2] + CUBE_DIRS[h2][2]);
          if (m.inb(cand) && !path.some(q => q[0] === cand[0] && q[1] === cand[1])) {
            heading = h2; nxt = cand; ok = true; break;
          }
        }
        if (!ok) break;
      }
      const idx = path.findIndex(q => q[0] === nxt[0] && q[1] === nxt[1]);
      if (idx >= 0) { path = path.slice(0, idx + 1); cur = nxt; continue; }
      path.push(nxt); cur = nxt;
      if (depth(cur) >= inland) wentInland = true;
      if (cur[0] === b[0] && cur[1] === b[1] && wentInland) break;
    }
    for (let i = 1; i < path.length - 1;) {
      if (dist(path[i - 1], path[i + 1]) <= 1) path.splice(i, 1); else i++;
    }
    for (const c of path) {
      const h = m.get(c);
      if (h && h.terrain !== 'water') { h.terrain = 'water'; laid++; }
    }
  }
  return laid;
}

/* Flatten confluences: rivers are drawn as layers, so crossings bulge. */
function thinWater(m, protect) {
  let changed = true;
  while (changed) {
    changed = false;
    for (const h of m.all()) {
      if (h.terrain !== 'water' || protect.has(key(h.col, h.row))) continue;
      const wn = m.nbrs([h.col, h.row]).filter(n => n.terrain === 'water')
        .map(n => [n.col, n.row]);
      if (wn.length < 3) continue;
      const seen = new Set(), stack = [wn[0]], me = key(h.col, h.row);
      while (stack.length) {
        const c = stack.pop(), k = key(c[0], c[1]);
        if (seen.has(k) || k === me) continue;
        if (m.get(c).terrain !== 'water') continue;
        seen.add(k);
        for (const nb of m.nbrs(c)) {
          const k2 = key(nb.col, nb.row);
          if (!seen.has(k2) && k2 !== me) stack.push([nb.col, nb.row]);
        }
      }
      if (wn.every(w => seen.has(key(w[0], w[1])))) { h.terrain = 'plains'; changed = true; }
    }
  }
}

function carveRadial(m, rng, hubRadius, width, temp) {
  /* Spokes from every region toward ONE centre. A spanning tree connects
     players to each other; a radial network connects everyone to the same
     place, so the middle stops being wherever two people happen to meet.
     Spoke hexes are reserved so later terrain passes can't close the lanes. */
  hubRadius = hubRadius === undefined ? 2 : hubRadius;
  width = width || 1; temp = temp === undefined ? 0.45 : temp;
  const hub = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2));
  for (const h of m.within(hub, hubRadius))
    if (h.terrain !== 'water') { h.terrain = 'plains'; m.reserved.add(key(h.col, h.row)); }
  for (const ctr of (m.centers || [])) {
    let cur = ctr;
    for (let g = 0; g < 300 && (cur[0] !== hub[0] || cur[1] !== hub[1]); g++) {
      const h = m.get(cur);
      if (h && h.terrain !== 'water') {
        h.terrain = 'plains'; m.reserved.add(key(cur[0], cur[1]));
        if (width > 1) for (const nb of m.nbrs(cur))
          if (nb.terrain !== 'water') { nb.terrain = 'plains'; m.reserved.add(key(nb.col, nb.row)); }
      }
      const ns = m.nbrs(cur).filter(n => n.terrain !== 'water').map(n => [n.col, n.row]);
      if (!ns.length) break;
      const d0 = dist(cur, hub);
      cur = rng.choices(ns, ns.map(c => Math.exp(-(dist(c, hub) - d0) / Math.max(temp, 1e-3))));
    }
  }
}

function carveDendritic(m, rng, depth, branches, trunk, decay) {
  /* Branching lanes that taper and DEAD-END. A spanning tree makes every
     corridor a through-route; real woodland branches and the twigs stop. The
     dead ends are the point - a limb becomes a commitment, and a defender
     gets ground that cannot be flanked through. */
  depth = depth || 3; branches = branches || [2, 3];
  trunk = trunk || [7, 12]; decay = decay || 0.62;
  function limb(start, length, level) {
    let cur = start, heading = rng.randrange(6);
    for (let i = 0; i < Math.floor(length); i++) {
      if (rng.random() < 0.34) heading = (heading + (rng.random() < 0.5 ? 5 : 1)) % 6;
      const cu = cube(cur[0], cur[1]);
      const nxt = offset(cu[0] + CUBE_DIRS[heading][0], cu[1] + CUBE_DIRS[heading][1],
                         cu[2] + CUBE_DIRS[heading][2]);
      if (!m.inb(nxt)) break;
      const h = m.get(nxt);
      if (h.terrain === 'water') break;
      if (h.terrain !== 'plains') { m.carved.add(key(nxt[0], nxt[1])); h.terrain = 'plains'; }
      cur = nxt;
    }
    if (level < depth)
      for (let b = rng.randint(branches[0], branches[1]); b > 0; b--)
        limb(cur, Math.max(2, length * decay), level + 1);
  }
  for (const ctr of (m.centers || []))
    for (let b = rng.randint(branches[0], branches[1]); b > 0; b--)
      limb(ctr, rng.randint(trunk[0], trunk[1]), 1);
}

function stampCompartments(m, rng, cells, wall, gate, opt, ok) {
  /* Partition into cells and wall the seams with CLUMPED relief.

     Sites are inset from the board edge: a site near the rim throws a seam
     parallel to it and pinches off a sliver too thin to hold a settlement.
     Inset, the cells that own the edge reach out to it and their boundaries
     run perpendicular instead.

     Each terrain clumps at its own scale - a river takes a whole side, a
     mountain ridge runs long, a wood comes in short stretches widened to two
     hexes. One hex of everything alternating looks like noise. */
  opt = opt || {};
  cells = cells || 6;
  wall = wall || { mountain: 0.45, forest: 0.55 };
  gate = gate || [1, 1];
  const inset = opt.site_inset === undefined ? 4 : opt.site_inset;
  const waterP = opt.water_seam_p === undefined ? 0.30 : opt.water_seam_p;
  const mrun = opt.mountain_run || [6, 12];
  const frun = opt.forest_run || [3, 5];
  const fthick = opt.forest_thick === undefined ? 0.75 : opt.forest_thick;
  ok = ok || (() => true);

  const pool = m.all().filter(h => h.terrain !== 'water').map(h => [h.col, h.row]);
  let inner = m.all().filter(h => h.terrain !== 'water'
    && edgeDist(m, [h.col, h.row]) >= inset)
    .map(h => [h.col, h.row]);
  if (inner.length < cells) inner = pool;
  if (pool.length < cells) return;

  const sites = [rng.choice(inner)];
  while (sites.length < cells) {
    const samp = rng.sample(inner, Math.min(inner.length, 150));
    let best = samp[0], bs = -1;
    for (const c of samp) {
      let mn = Infinity; for (const s of sites) mn = Math.min(mn, dist(c, s));
      if (mn > bs) { bs = mn; best = c; }
    }
    sites.push(best);
  }
  const owner = new Map();
  for (const c of pool) {
    let bi = 0, bd = Infinity;
    sites.forEach((s, i) => { const d = dist(c, s); if (d < bd) { bd = d; bi = i; } });
    owner.set(key(c[0], c[1]), bi);
  }
  const own = c => owner.get(key(c[0], c[1]));
  const seams = new Map();
  for (const c of pool) for (const n of m.nbrs(c)) {
    const o = own([n.col, n.row]);
    if (o === undefined || o === own(c)) continue;
    const pair = [own(c), o].sort((a, b) => a - b).join('-');
    if (!seams.has(pair)) seams.set(pair, new Set());
    seams.get(pair).add(key(c[0], c[1]));
  }

  for (const hexSet of seams.values()) {
    const hexes = [...hexSet].map(k => k.split(',').map(Number))
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (hexes.length < 4) continue;
    const gaps = new Set();
    for (let i = rng.randint(gate[0], gate[1]); i > 0; i--) {
      const g = rng.choice(hexes);
      for (const h of m.within(g, 1)) gaps.add(key(h.col, h.row));
    }
    const body = hexes.filter(c => !gaps.has(key(c[0], c[1])));
    if (!body.length) continue;

    if (rng.random() < waterP) {                 // river takes the whole side
      for (const c of body) {
        const h = m.get(c);
        if (h && ok(h) && h.terrain !== 'water') h.terrain = 'water';
      }
      continue;
    }
    const mw = wall.mountain === undefined ? 0.45 : wall.mountain;
    const fw = wall.forest === undefined ? 0.55 : wall.forest;
    const seq = [];
    while (seq.length < body.length) {
      const mountain = rng.random() < mw / Math.max(mw + fw, 1e-9);
      const kind = mountain ? 'mountain' : 'forest';
      const n = mountain ? rng.randint(mrun[0], mrun[1]) : rng.randint(frun[0], frun[1]);
      for (let i = 0; i < n; i++) seq.push(kind);
    }
    if (opt.kinds) for (let i = 0; i < body.length;) {      // a Custom map's walls: any terrains, in runs by their amounts
      let x = rng.random(), kind = opt.kinds[0][0]; for (const [t, w] of opt.kinds) { if (x < w) { kind = t; break; } x -= w; }
      for (let n = rng.randint(4, 8); n > 0 && i < body.length; n--) seq[i++] = kind;
    }
    for (let i = 0; i < body.length; i++) {
      const h = m.get(body[i]);
      if (!h || !ok(h) || h.terrain === 'water') continue;
      if (opt.kinds) { h.terrain = seq[i]; continue; }
      h.terrain = seq[i];
      if (seq[i] === 'forest' && rng.random() < fthick) {
        for (const nb of m.nbrs(body[i])) {
          if (ok(nb) && nb.terrain !== 'water' && nb.terrain !== 'mountain') {
            nb.terrain = 'forest'; break;
          }
        }
      }
    }
  }
}

function stampRing(m, terrain, radius, thickness, gaps, rng, ok) {
  /* A rim of high ground with `gaps` passes cut through it. The inverse of a
     central obstruction: the middle is the prize, and the ring decides how
     many ways there are in. */
  ok = ok || (() => true);
  const mid = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2));
  const band = m.all().filter(h => {
    const d = dist([h.col, h.row], mid);
    return d >= radius && d < radius + thickness && h.terrain !== 'water' && ok(h);
  });
  if (!band.length) return;
  const passes = [];
  for (let i = 0; i < gaps; i++) { const b = rng.choice(band); passes.push([b.col, b.row]); }
  for (const h of band) {
    if (passes.some(pp => dist([h.col, h.row], pp) <= 2)) continue;
    h.terrain = terrain;
  }
}

function stampGulf(m, rng, g, ok) {
  /* An arm of the sea entering from g.edge (w|e) across the middle of the board, stopping short of
     the far side so the two shores meet by land at its head. Optional: g.shores (coastal belts,
     {n|s: [terrain, [dLo, dHi], fill]}), g.head ([terrain, fill] over the land bridge and beyond),
     g.harbour (a basin in the south shore with a one-hex mouth,
     quay ring and forest arms), g.isle (a lone island two water hexes off both shores, with a quarried
     cliff), g.islets. Port of mapgen_regional._stamp_gulf. */
  ok = ok || (() => true);
  const W = m.width, H = m.height, edge = g.edge || 'w';
  const reach = g.reach || [0.62, 0.74], width = g.width || [7, 8], centre = g.centre || [0.46, 0.54];
  const span = Math.round(W * rng.uniform(reach[0], reach[1]));
  const cy = H * rng.uniform(centre[0], centre[1]), half = rng.randint(width[0], width[1]) / 2;
  const water = new Map();                       // key -> [col, row]
  let topJ = 0, botJ = 0;
  for (let i = 0; i < span; i++) {
    const col = edge === 'w' ? i : W - 1 - i;
    // the gulf narrows over its last quarter, so its head is a bay rather than a wall
    const taper = Math.max(0, (i - 0.75 * span) / Math.max(1, 0.25 * span));
    const hw = Math.max(0.6, half * (1 - 0.8 * taper));
    topJ = Math.max(-1.5, Math.min(1.5, topJ + rng.uniform(-0.6, 0.6)));
    botJ = Math.max(-1.5, Math.min(1.5, botJ + rng.uniform(-0.6, 0.6)));
    const lo = Math.round(cy - hw + topJ), hi = Math.round(cy + hw + botJ);
    for (let row = Math.max(0, lo); row <= Math.min(H - 1, hi); row++) {
      const h = m.get([col, row]);
      if (h && ok(h)) { h.terrain = 'water'; water.set(key(col, row), [col, row]); }
    }
  }
  if (!water.size) return water;
  const shoreRows = new Map();                   // col -> [northmost, southmost] gulf row
  for (const [c, r] of water.values()) {
    const a = shoreRows.get(c) || [r, r];
    shoreRows.set(c, [Math.min(a[0], r), Math.max(a[1], r)]);
  }
  const stepsFrom = srcs => {                    // hex steps from the nearest source, one breadth-first pass
    const seen = new Map(), q = [];
    for (const s of srcs) { seen.set(key(s[0], s[1]), 0); q.push(s); }
    for (let i = 0; i < q.length; i++) {
      const c = q[i], d = seen.get(key(c[0], c[1]));
      for (const n of m.nbrs(c)) {
        const k = key(n.col, n.row);
        if (!seen.has(k)) { seen.set(k, d + 1); q.push([n.col, n.row]); }
      }
    }
    return seen;
  };
  const landSteps = () => stepsFrom(m.all().filter(h => h.terrain !== 'water').map(h => [h.col, h.row]));
  const toWater = stepsFrom(Array.from(water.values()));
  if (g.head) {
    const beyond = edge === 'w' ? (c => c >= span - 2) : (c => c <= W - span + 1);
    for (const h of m.all())
      if ((h.terrain === 'plains' || h.terrain === 'forest') && ok(h) && beyond(h.col) && rng.random() < g.head[1])
        h.terrain = g.head[0];
  }
  for (const side of Object.keys(g.shores || {})) {
    const [terrain, depth, fill] = g.shores[side];
    for (const h of m.all()) {
      if (h.terrain !== 'plains' || !ok(h)) continue;
      const rows = shoreRows.get(h.col);
      if (!rows || (side === 'n' && h.row >= rows[0]) || (side === 's' && h.row <= rows[1])) continue;
      const d = toWater.has(key(h.col, h.row)) ? toWater.get(key(h.col, h.row)) : 99;
      if (d <= depth[0] || (d <= depth[1] && rng.random() < fill)) h.terrain = terrain;
    }
  }
  m.isle = new Set(); m.isleCliff = null;
  if (g.isle && rng.random() < (g.isle.p === undefined ? 1 : g.isle.p)) {
    const at = g.isle.at || [0.18, 0.32], size = g.isle.size || [7, 10];
    const want = rng.randint(size[0], size[1]), gap = landSteps();   // measured before the isle exists
    const gp = c => gap.get(key(c[0], c[1])) || 0;
    const seeds = Array.from(water.values()).filter(c => c[0] >= W * at[0] && c[0] <= W * at[1] && gp(c) >= 3);
    if (seeds.length) {
      let seed = null, best = null;
      for (const c of seeds) {
        const sc = [gp(c), -Math.abs(c[1] - cy), rng.random()];
        if (!best || sc[0] > best[0] || (sc[0] === best[0] && (sc[1] > best[1] || (sc[1] === best[1] && sc[2] > best[2])))) { best = sc; seed = c; }
      }
      const cells = new Map([[key(seed[0], seed[1]), seed]]);
      while (cells.size < want) {
        const front = new Map();
        for (const c of cells.values()) for (const n of m.nbrs(c)) {
          const k = key(n.col, n.row);
          if (water.has(k) && !cells.has(k) && gp([n.col, n.row]) >= 3) front.set(k, [n.col, n.row]);
        }
        if (!front.size) break;
        let pick = null, pv = Infinity;
        for (const c of front.values()) { const v = dist(c, seed) + rng.random(); if (v < pv) { pv = v; pick = c; } }
        cells.set(key(pick[0], pick[1]), pick);
      }
      for (const [k, c] of cells) { m.get(c).terrain = 'plains'; water.delete(k); }
      const rim = Array.from(cells.values()).filter(c => m.nbrs(c).some(n => !cells.has(key(n.col, n.row))));
      if (rim.length && g.isle.cliff) {
        let cliff = null, cv = -1;
        for (const c of rim) { const v = dist(c, seed) + rng.random() * 0.5; if (v > cv) { cv = v; cliff = c; } }
        m.get(cliff).terrain = g.isle.cliff;
        m.isleCliff = g.isle.quarry === false ? null : cliff;
      }
      m.isle = new Set(cells.keys());
    }
  }
  if (g.harbour && rng.random() < (g.harbour.p === undefined ? 1 : g.harbour.p)) {
    const hb = g.harbour, at = hb.at || [0.45, 0.6], rr = hb.radius || [2, 2], dd = hb.depth || [2, 3];
    let r = rng.randint(rr[0], rr[1]);
    const depth = rng.randint(dd[0], dd[1]);
    const spanCols = Array.from(shoreRows.keys()).filter(c => c >= W * at[0] && c <= W * at[1]);
    let cands = spanCols.filter(c => shoreRows.get(c)[1] + depth + 2 * r + 3 <= H - 1);
    while (!cands.length && r > 1) {             // a short board: a smaller basin rather than none
      r--;
      cands = spanCols.filter(c => shoreRows.get(c)[1] + depth + 2 * r + 3 <= H - 1);
    }
    if (!cands.length && spanCols.length) {   // a low-lying gulf: the shallowest shore that still fits
      const c0 = spanCols.reduce((a, c) => shoreRows.get(c)[1] < shoreRows.get(a)[1] ? c : a);
      cands = shoreRows.get(c0)[1] + depth + 2 * r + 1 <= H - 1 ? [c0] : [];
    }
    if (cands.length) {
      const mc = rng.choice(cands), south = shoreRows.get(mc)[1], ctr = [mc, south + depth + r];
      const basin = new Map(m.within(ctr, r).filter(ok).map(h => [key(h.col, h.row), [h.col, h.row]]));
      const mouth = new Map();                   // one-hex channel from the basin up to the gulf
      for (let row = south + 1; row < ctr[1] - r + 1 && row < H; row++) mouth.set(key(mc, row), [mc, row]);
      const ring = src => {
        const out = new Map();
        for (const c of src.values()) for (const n of m.nbrs(c)) {
          const k = key(n.col, n.row);
          if (!basin.has(k) && !mouth.has(k)) out.set(k, [n.col, n.row]);
        }
        return out;
      };
      // the quay ring is land all the way round, gulf included, so the basin opens only by its mouth;
      // the arms either side of the mouth jut out into the gulf
      const quay = ring(basin), arms = ring(mouth);
      for (const [k, c] of quay) if (!arms.has(k)) {
        const h = m.get(c); if (h && ok(h)) { h.terrain = hb.quay || 'plains'; water.delete(k); }
      }
      for (const [k, c] of arms) {
        const h = m.get(c); if (h && ok(h)) { h.terrain = hb.arms || 'forest'; water.delete(k); }
      }
      for (const [k, c] of [...basin, ...mouth]) {
        const h = m.get(c); if (h && ok(h)) { h.terrain = 'water'; water.set(k, c); }
      }
      m.harbour = new Set(basin.keys());
    }
  }
  const isl = g.islets || [0, 0], isz = g.isletSize || g.islet_size || [1, 3];
  const isleCells = Array.from(m.isle).map(k => { const h = m.cells.get(k); return [h.col, h.row]; });
  for (let n = rng.randint(isl[0], isl[1]); n > 0; n--) {
    const gap = landSteps(), gp = c => gap.get(key(c[0], c[1])) || 0;   // this islet's own hexes come after
    const open = Array.from(water.values()).filter(c => gp(c) >= 2 && isleCells.every(i => dist(c, i) > 3));
    if (!open.length) break;
    const first = rng.choice(open), cells = new Map([[key(first[0], first[1]), first]]);
    const want = rng.randint(isz[0], isz[1]);
    while (cells.size < want) {
      const front = [];
      for (const c of cells.values()) for (const nb of m.nbrs(c)) {
        const k = key(nb.col, nb.row);
        if (water.has(k) && !cells.has(k) && gp([nb.col, nb.row]) >= 2) front.push([nb.col, nb.row]);
      }
      if (!front.length) break;
      const c = rng.choice(front); cells.set(key(c[0], c[1]), c);
    }
    for (const [k, c] of cells) { m.get(c).terrain = 'plains'; water.delete(k); }
  }
  return water;
}

function carveMaze(m, count, rng, temp, junctionP) {
  if (count <= 0) return 0;
  const rim = m.all().filter(h => h.terrain !== 'water' &&
    (m.nbrs([h.col, h.row]).some(n => n.terrain === 'water')
      || edgeDist(m, [h.col, h.row]) === 0))
    .map(h => [h.col, h.row]);
  if (rim.length < 2) return 0;
  let junction = null;
  if (rng.random() < junctionP) {
    const mid = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2));
    const plains = m.all().filter(h => h.terrain === 'plains').map(h => [h.col, h.row]);
    const inner = m.all().filter(h => h.terrain !== 'water' && h.terrain !== 'plains'
      && dist([h.col, h.row], mid) <= Math.floor(Math.max(m.width, m.height) / 3))
      .map(h => [h.col, h.row]);
    if (inner.length) {
      let best = null, bs = -Infinity;
      for (const c of inner) {
        let mn = 99; for (const q of plains) mn = Math.min(mn, dist(c, q));
        const s = mn - 0.15 * dist(c, mid);
        if (s > bs) { bs = s; best = c; }
      }
      junction = best;
    }
  }
  let laid = 0; const used = [];
  for (let i = 0; i < count; i++) {
    let pool = rim.filter(c => used.every(u => dist(c, u) >= 6));
    if (!pool.length) pool = rim;
    const a = rng.choice(pool);
    let b = null, bs = -Infinity;
    for (const c of rim) {
      const s = dist(c, a) - 3 * used.filter(u => dist(c, u) < 6).length;
      if (s > bs) { bs = s; b = c; }
    }
    used.push(a, b);
    if (junction) {
      laid += carveRoute(m, a, junction, 1, 'plains', temp, rng);
      laid += carveRoute(m, junction, b, 1, 'plains', temp, rng);
    } else laid += carveRoute(m, a, b, 1, 'plains', temp, rng);
  }
  return laid;
}

function blob(m, seed, size, terrain, ok, buffers, substrate) {
  if (!ok(m.get(seed)) || !clearPW(m, seed, terrain, new Set(), buffers, substrate)) return 0;
  m.get(seed).terrain = terrain;
  const filled = new Set([key(seed[0], seed[1])]);
  const coords = [seed];
  let placed = 1;
  while (placed < size) {
    const frontier = [];
    const fset = new Set();
    for (const c of coords) for (const nb of m.nbrs(c)) {
      const k = key(nb.col, nb.row);
      if (!filled.has(k) && !fset.has(k) && ok(nb)
          && clearPW(m, [nb.col, nb.row], terrain, filled, buffers, substrate)) {
        fset.add(k); frontier.push([nb.col, nb.row]);
      }
    }
    if (!frontier.length) break;
    let nxt = frontier[0], bd = Infinity;
    for (const c of frontier) { const d = dist(seed, c); if (d < bd) { bd = d; nxt = c; } }
    m.get(nxt).terrain = terrain; filled.add(key(nxt[0], nxt[1])); coords.push(nxt); placed++;
  }
  return placed;
}
function clearPW(m, coord, terrain, own, buffers, substrate) {
  for (const nb of m.nbrs(coord)) {
    const t = nb.terrain;
    if (t === 'plains' || t === terrain || t === substrate || own.has(key(nb.col, nb.row))) continue;
    if (buffers.has([terrain, t].sort().join('|'))) return false;
  }
  return true;
}
function stampBlobs(m, terrain, target, ok, buffers, substrate, rng, lo, hi) {
  lo = lo || 9; hi = hi || 16;
  let guard = 0;
  while (m.count(terrain) < target && guard < 400) {
    guard++;
    const cands = m.all().filter(h => ok(h)
      && clearPW(m, [h.col, h.row], terrain, new Set(), buffers, substrate))
      .map(h => [h.col, h.row]);
    if (!cands.length) break;
    const existing = m.all().filter(h => h.terrain === terrain).map(h => [h.col, h.row]);
    const sample = rng.sample(cands, Math.min(cands.length, 80));
    let seed;
    if (existing.length) {
      let bs = -1;
      for (const c of sample) {
        let mn = Infinity; for (const e of existing) mn = Math.min(mn, dist(c, e));
        if (mn > bs) { bs = mn; seed = c; }
      }
    } else seed = rng.choice(sample);
    const want = Math.min(rng.randint(lo, hi), target - m.count(terrain));
    blob(m, seed, Math.max(1, want), terrain, ok, buffers, substrate);
  }
}
function stampBand(m, terrain, target, edge, thickFrac, jitter, ok, rng, span) {
  /* `span` is the fraction of the cross axis a band covers, at a random
     offset. At 1.0 a band reaches edge to edge and is a real wall — right for
     Hermit's Row, whose ranges exist to be held at a narrows. Below 1.0 it is
     a ridge with open ground at one or both ends. Two ridges may share an
     across-position when their spans don't overlap, or partial bands could
     never reach the share target. */
  span = span === undefined ? 1.0 : span;
  const vertical = (edge === 'e' || edge === 'w');
  const across = vertical ? m.width : m.height;
  const cross = vertical ? m.height : m.width;
  const thick = Math.max(1, Math.round(thickFrac * across));
  const used = []; let guard = 0;
  while (m.count(terrain) < target && guard < 30) {
    guard++;
    const sp = Array.isArray(span) ? rng.uniform(span[0], span[1]) : span;
    const run = Math.max(1, Math.round(Math.min(1, sp) * cross));
    const start = rng.randint(0, Math.max(0, cross - run));
    const cands = [];
    for (let p = 2; p < across - 2; p++)
      if (used.every(u => Math.abs(p - u[0]) >= thick + 2
                       || start > u[2] || start + run < u[1])) cands.push(p);
    if (!cands.length) break;
    const pos = rng.choice(cands); used.push([pos, start, start + run]);
    let centre = pos;
    for (let k = start; k < start + run; k++) {
      if (rng.random() < jitter) centre += (rng.random() < 0.5 ? -1 : 1);
      centre = Math.max(1, Math.min(across - 2, centre));
      for (let d = 0; d < thick; d++) {
        const pp = centre + d - Math.floor(thick / 2);
        const co = vertical ? [pp, k] : [k, pp];
        const h = m.get(co);
        if (h && ok(h)) h.terrain = terrain;
      }
    }
  }
}
function stampScatter(m, terrain, count, lo, hi, minSep, ok, rng, chain, chainRange, widen) {
  chain = chain || 0; chainRange = chainRange || 5; widen = widen || 0;
  const seeds = []; let guard = 0;
  while (seeds.length < count && guard < 3000) {
    guard++;
    const cands = m.all().filter(ok).map(h => [h.col, h.row]);
    if (!cands.length) break;
    const c = rng.choice(cands);
    if (seeds.some(s => dist(c, s) < minSep)) continue;
    seeds.push(c);
    blob(m, c, rng.randint(lo, hi), terrain, ok, new Set(), terrain);
  }
  /* Join some peaks into short ridges. Each peak may be joined ONCE: without
     that cap the spurs cascade transitively and a scatter meant to read as
     broken country grows a 20-hex wall. */
  if (chain > 0 && seeds.length > 1) {
    const linked = new Set();
    const kk = (c) => c[0] + ',' + c[1];
    for (const a of seeds) {
      if (linked.has(kk(a)) || rng.random() >= chain) continue;
      const near = seeds.filter(b => kk(b) !== kk(a) && !linked.has(kk(b))
        && dist(a, b) <= chainRange);
      if (!near.length) continue;
      let b = near[0], bd = Infinity;
      for (const q of near) { const d = dist(a, q); if (d < bd) { bd = d; b = q; } }
      linked.add(kk(a)); linked.add(kk(b));
      let cur = a, g = 0;
      while ((cur[0] !== b[0] || cur[1] !== b[1]) && g < 12) {
        g++;
        let step = null, sd = Infinity;
        for (const n of m.nbrs(cur)) {
          const d = dist([n.col, n.row], b);
          if (d < sd) { sd = d; step = [n.col, n.row]; }
        }
        if (!step || dist(step, b) >= dist(cur, b)) break;
        const h = m.get(step);
        if (h && ok(h)) h.terrain = terrain;
        if (widen && rng.random() < widen) {
          for (const nb of m.nbrs(step)) { if (ok(nb)) { nb.terrain = terrain; break; } }
        }
        cur = step;
      }
    }
  }
  return seeds.length;
}
function stampMassif(m, terrain, count, lo, hi, minSep, bbox, keepout, ok, rng) {
  /* Chunky bounded blocks. Any hex that would push the cluster's bounding box
     past `bbox` is refused, so a massif stays a block rather than sprawling
     into a range; `keepout` bars seeding near the board centre, where high
     ground would cut the map in half. */
  const mid = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2));
  const seeds = []; let guard = 0;
  while (seeds.length < count && guard < 2000) {
    guard++;
    const cands = m.all().filter(h => ok(h) && dist([h.col, h.row], mid) >= keepout)
      .map(h => [h.col, h.row]);
    if (!cands.length) break;
    const c = rng.choice(cands);
    if (seeds.some(s => dist(c, s) < minSep)) continue;
    seeds.push(c);
    if (!ok(m.get(c))) continue;
    m.get(c).terrain = terrain;
    const filled = [c]; const fk = new Set([key(c[0], c[1])]);
    const want = rng.randint(lo, hi);
    while (filled.length < want) {
      let loC = Infinity, hiC = -Infinity, loR = Infinity, hiR = -Infinity;
      for (const f of filled) {
        loC = Math.min(loC, f[0]); hiC = Math.max(hiC, f[0]);
        loR = Math.min(loR, f[1]); hiR = Math.max(hiR, f[1]);
      }
      const frontier = []; const seen = new Set();
      for (const f of filled) for (const nb of m.nbrs(f)) {
        const k = key(nb.col, nb.row);
        if (fk.has(k) || seen.has(k) || !ok(nb)) continue;
        if (Math.max(hiC, nb.col) - Math.min(loC, nb.col) >= bbox) continue;
        if (Math.max(hiR, nb.row) - Math.min(loR, nb.row) >= bbox) continue;
        seen.add(k); frontier.push([nb.col, nb.row]);
      }
      if (!frontier.length) break;
      let nxt = frontier[0], bd = Infinity;
      for (const q of frontier) { const d = dist(c, q); if (d < bd) { bd = d; nxt = q; } }
      m.get(nxt).terrain = terrain; fk.add(key(nxt[0], nxt[1])); filled.push(nxt);
    }
  }
  return seeds.length;
}

function stampCore(m, terrain, count, lo, hi, radiusFrac, minSep, target, ok, rng) {
  /* Small blobs seeded near the board centre - a bog or a few lakes in the
     middle of a region rather than along its margins. Stops at `count` seeds
     or once the terrain's share target is reached. */
  const mid = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2));
  const r = Math.max(2, Math.round(radiusFrac * Math.min(m.width, m.height) / 2));
  const seeds = []; let guard = 0;
  while (seeds.length < count && m.count(terrain) < target && guard < 2000) {
    guard++;
    const cands = m.all().filter(h => ok(h) && dist([h.col, h.row], mid) <= r)
      .map(h => [h.col, h.row]);
    if (!cands.length) break;
    const c = rng.choice(cands);
    if (seeds.some(s => dist(c, s) < minSep)) continue;
    seeds.push(c);
    blob(m, c, Math.max(1, Math.min(rng.randint(lo, hi), target - m.count(terrain))),
         terrain, ok, new Set(), terrain);
  }
  return seeds.length;
}

function stampRidge(m, terrain, count, lo, hi, ok, rng) {
  /* Straight ridges: from a random free hex, walk both ways along each of the
     six hex directions while the ground stays free, and keep the direction
     with the longest run (capped at `hi`). Runs shorter than `lo` are skipped,
     so on an island map the line lies along a landmass, not across the sea. */
  const pc = c => [c[0] * 1.5, c[1] * Math.sqrt(3) + (c[0] % 2 ? Math.sqrt(3) / 2 : 0)];
  const walk = (start, ang, cap) => {
    const out = []; let cur = start;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    while (out.length < cap) {
      const p0 = pc(cur); let best = null, bs = 0.8;
      for (const n of m.nbrs(cur)) {
        const p1 = pc([n.col, n.row]), dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const s = (dx * ux + dy * uy) / Math.hypot(dx, dy);
        if (s > bs) { bs = s; best = n; }
      }
      if (!best || !ok(best)) break;
      cur = [best.col, best.row]; out.push(cur);
    }
    return out;
  };
  let laid = 0;
  for (let i = 0; i < count; i++) {
    let best = null;
    for (let t = 0; t < 40; t++) {
      const cands = m.all().filter(ok); if (!cands.length) break;
      const h = rng.choice(cands), st = [h.col, h.row];
      for (let k = 0; k < 3; k++) {
        const a = Math.PI / 6 + k * Math.PI / 3, want = rng.randint(lo, hi);
        const fw = walk(st, a, want - 1), bw = walk(st, a + Math.PI, want - 1 - fw.length);
        const run = bw.reverse().concat([st], fw);
        if (!best || run.length > best.length) best = run;
      }
      if (best && best.length >= hi) break;
    }
    if (!best || best.length < lo) continue;
    for (const c of best) { m.get(c).terrain = terrain; laid++; }
  }
  return laid;
}

function stampPerimeter(m, terrain, count, length, width, depth, ok, rng, jitter) {
  /* Long thin ranges running PARALLEL to the nearest board edge and set back
     from it, so they frame a region along its margins instead of crossing it. */
  jitter = jitter === undefined ? 0.30 : jitter;
  for (let i = 0; i < count; i++) {
    const band = m.all().filter(h => ok(h) && (() => {
      const d = edgeDist(m, [h.col, h.row]);
      return d >= depth[0] && d <= depth[1];
    })()).map(h => [h.col, h.row]);
    if (!band.length) break;
    const start = rng.choice(band);
    const dd = sides(m, { col: start[0], row: start[1] });
    let near = 'w'; for (const k of ['w', 'e', 'n', 's']) if (dd[k] < dd[near]) near = k;
    const vertical = (near === 'w' || near === 'e');
    const step = rng.random() < 0.5 ? -1 : 1;
    const cur = start.slice();
    const run = rng.randint(length[0], length[1]);
    for (let t = 0; t < run; t++) {
      const wdt = rng.randint(width[0], width[1]);
      for (let k = 0; k < wdt; k++) {
        const c = vertical ? [cur[0], cur[1] + k] : [cur[0] + k, cur[1]];
        const h = m.get(c);
        if (h && ok(h)) h.terrain = terrain;
      }
      if (vertical) { cur[1] += step; if (rng.random() < jitter) cur[0] += (rng.random() < 0.5 ? -1 : 1); }
      else { cur[0] += step; if (rng.random() < jitter) cur[1] += (rng.random() < 0.5 ? -1 : 1); }
      if (!m.inb(cur)) break;
    }
  }
}

function stampFringe(m, terrain, target, ok, rng, depth) {
  depth = depth === undefined ? 3 : depth;
  const cands = m.all().filter(ok);
  const d = (h) => edgeDist(m, [h.col, h.row]);
  cands.sort((a, b) => d(a) - d(b));
  let n = 0;
  for (const h of cands) {
    if (n >= target) break;
    if (d(h) > depth && n >= target * 0.6) break;
    h.terrain = terrain; n++;
  }
  return n;
}

/* ── islands (water substrate) ──────────────────────────────────────────── */
function groupRegions(m, k) {
  const ctrs = m.centers;
  if (k >= ctrs.length) return m.settlements.map(st => st.slice());
  const picks = [ctrs[0]];
  while (picks.length < k) {
    let far = null, fs = -1;
    for (const c of ctrs) {
      let mn = Infinity; for (const q of picks) mn = Math.min(mn, dist(c, q));
      if (mn > fs) { fs = mn; far = c; }
    }
    picks.push(far);
  }
  const groups = picks.map(() => []);
  m.settlements.forEach((st, i) => {
    let bi = 0, bd = Infinity;
    picks.forEach((p, j) => { const d = dist(m.centers[i], p); if (d < bd) { bd = d; bi = j; } });
    groups[bi] = groups[bi].concat(st);
  });
  return groups.filter(g => g.length);
}
function liftIslands(m, groups, sizeRng, rng, islets, landTarget, gap) {
  islets = islets || [0, 0]; landTarget = landTarget === undefined ? 0.55 : landTarget;
  gap = gap || [2, 4];
  let budget = Math.floor(m.shape ? landTarget * m.cells.size : landTarget * m.width * m.height) - m.count('plains');
  for (const grp of groups) {
    let want = Math.floor(rng.randint(sizeRng[0], sizeRng[1]) * Math.max(1, grp.length / 3));
    want = Math.max(grp.length * 8, Math.min(want, Math.floor(budget / Math.max(1, groups.length))));
    const filled = new Set(grp.map(c => key(c[0], c[1])));
    const coords = grp.slice();
    for (const c of grp) { const h = m.get(c); if (h && h.terrain === 'water') h.terrain = 'plains'; }
    const anchor = grp[0];
    for (const c of grp) {
      let cur = c;
      while (!(cur[0] === anchor[0] && cur[1] === anchor[1])) {
        let nx = null, bd = Infinity;
        for (const n of m.nbrs(cur)) { const d = dist([n.col, n.row], anchor);
          if (d < bd) { bd = d; nx = [n.col, n.row]; } }
        if (!nx || dist(nx, anchor) >= dist(cur, anchor)) break;
        const h = m.get(nx); if (h.terrain === 'water') h.terrain = 'plains';
        if (!filled.has(key(nx[0], nx[1]))) { filled.add(key(nx[0], nx[1])); coords.push(nx); }
        cur = nx;
      }
    }
    while (coords.length < want) {
      const frontier = []; const fset = new Set();
      for (const c of coords) for (const nb of m.nbrs(c)) {
        const k = key(nb.col, nb.row);
        if (!filled.has(k) && !fset.has(k) && nb.terrain === 'water') {
          fset.add(k); frontier.push([nb.col, nb.row]);
        }
      }
      if (!frontier.length) break;
      let nxt = frontier[0], bs = Infinity;
      for (const c of frontier) {
        let mn = Infinity; for (const g of grp) mn = Math.min(mn, dist(c, g));
        const s = mn + rng.random() * 2;
        if (s < bs) { bs = s; nxt = c; }
      }
      m.get(nxt).terrain = 'plains'; filled.add(key(nxt[0], nxt[1])); coords.push(nxt);
    }
  }
  const [nIslet, sz] = islets;
  for (let i = 0; i < nIslet; i++) {
    const land = m.all().filter(h => h.terrain !== 'water').map(h => [h.col, h.row]);
    const open = m.all().filter(h => h.terrain === 'water'
      && m.nbrs([h.col, h.row]).every(n => n.terrain === 'water')).map(h => [h.col, h.row]);
    let cands = open.filter(c => {
      let mn = 99; for (const l of land) mn = Math.min(mn, dist(c, l));
      return mn >= gap[0] && mn <= gap[1];
    });
    if (!cands.length) cands = open;
    if (!cands.length) break;
    const seed = rng.choice(cands);
    const filled = new Set([key(seed[0], seed[1])]); const coords = [seed];
    m.get(seed).terrain = 'plains';
    while (coords.length < sz) {
      const frontier = []; const fset = new Set();
      for (const c of coords) for (const nb of m.nbrs(c)) {
        const k = key(nb.col, nb.row);
        if (!fset.has(k) && nb.terrain === 'water') { fset.add(k); frontier.push([nb.col, nb.row]); }
      }
      if (!frontier.length) break;
      let nxt = frontier[0], bs = Infinity;
      for (const c of frontier) { const s = dist(c, seed) + rng.random(); if (s < bs) { bs = s; nxt = c; } }
      m.get(nxt).terrain = 'plains'; filled.add(key(nxt[0], nxt[1])); coords.push(nxt);
    }
  }
}

/* ── housekeeping ───────────────────────────────────────────────────────── */
function cullSmall(m, substrate, palette, exempt) {
  for (const terrain of ['forest', 'wetland', 'tundra']) {
    if (terrain === substrate || palette.indexOf(terrain) < 0 || exempt.indexOf(terrain) >= 0) continue;
    const seen = new Set();
    for (const h of m.all()) if (h.terrain === terrain && !seen.has(key(h.col, h.row))) {
      const comp = component(m, h, terrain, seen);
      if (comp.length < MIN_NODE) for (const c of comp) m.get(c).terrain = 'plains';
    }
  }
}
function capComponents(m, cap, substrate, palette, exempt) {
  for (const terrain of ['forest', 'wetland', 'tundra']) {
    if (terrain === substrate || palette.indexOf(terrain) < 0 || exempt.indexOf(terrain) >= 0) continue;
    const seen = new Set();
    for (const h of m.all()) if (h.terrain === terrain && !seen.has(key(h.col, h.row))) {
      let comp = component(m, h, terrain, seen);
      while (comp.length > cap) {
        const peri = comp.filter(c => m.nbrs(c).some(n => n.terrain === 'plains'));
        if (!peri.length) break;
        let worst = peri[0], bs = -1;
        for (const c of peri) {
          const s = m.nbrs(c).filter(n => n.terrain === 'plains').length;
          if (s > bs) { bs = s; worst = c; }
        }
        m.get(worst).terrain = 'plains';
        comp = comp.filter(c => !(c[0] === worst[0] && c[1] === worst[1]));
      }
    }
  }
}
function reachable(m, start, seaHop) {
  seaHop = seaHop !== false;
  const seen = new Set(), stack = [start];
  while (stack.length) {
    const c = stack.pop(), k = key(c[0], c[1]);
    if (seen.has(k)) continue;
    const h = m.get(c);
    if (!h || PASSABLE.indexOf(h.terrain) < 0) continue;
    seen.add(k);
    for (const nb of m.nbrs(c)) {
      if (seen.has(key(nb.col, nb.row))) continue;
      if (PASSABLE.indexOf(nb.terrain) >= 0) stack.push([nb.col, nb.row]);
      else if (seaHop && nb.terrain === 'water')
        for (const far of m.nbrs([nb.col, nb.row]))
          if (PASSABLE.indexOf(far.terrain) >= 0 && !seen.has(key(far.col, far.row)))
            stack.push([far.col, far.row]);
    }
  }
  return seen;
}
function ensureConnectivity(m, rng) {
  const pts = [].concat.apply([], m.settlements);
  if (!pts.length) return;
  for (let g = 0; g < 20; g++) {
    const reach = reachable(m, pts[0]);
    const orphan = pts.find(s => !reach.has(key(s[0], s[1])));
    if (!orphan) break;
    let target = pts[0], bd = Infinity;
    for (const k of reach) {
      const c = k.split(',').map(Number);
      const d = dist(orphan, c); if (d < bd) { bd = d; target = c; }
    }
    carveRoute(m, orphan, target, 1, 'plains', 0.8, rng);
  }
}
function ensureRegionMaterial(m, p) {
  /* forest/wetland/tundra grow as small patches; mountain is the LAST resort
     and is placed as a single hex. Adding a terrain to a preset's palette to
     dodge this case would put it on every map of that region, whereas the
     shortfall usually hits one region on one seed. */
  const order = ['forest', 'wetland', 'tundra', 'mountain']
    .filter(t => p.palette.indexOf(t) >= 0 && t !== p.substrate);
  const sub = p.substrate;
  const look = (c) => m.carved.has(key(c[0], c[1])) ? sub : m.get(c).terrain;
  for (const settles of m.settlements) {
    const ring = new Set();
    for (const s of settles) {
      ring.add(key(s[0], s[1]));
      for (const n of m.nbrs(s)) ring.add(key(n.col, n.row));
    }
    for (let it = 0; it < 6; it++) {
      let best = settles[0], bn = -1;
      for (const st of settles) {
        const set = new Set();
        for (const h of m.within(st, 2)) {
          const t = look([h.col, h.row]);
          if (MATERIAL_TERRANS_HAS(t)) set.add(t);
        }
        if (set.size > bn) { bn = set.size; best = st; }
      }
      const have = new Set();
      for (const h of m.within(best, 2)) {
        const t = look([h.col, h.row]);
        if (MATERIAL_TERRANS_HAS(t)) have.add(t);
      }
      if (have.size >= 2) break;
      const pick = order.find(t => !have.has(t));
      if (!pick) break;
      const spots = m.within(best, 2).filter(h => !ring.has(key(h.col, h.row))
        && h.terrain === 'plains').map(h => [h.col, h.row]);
      if (!spots.length) break;
      let seed = spots[0], bd = -1;
      for (const c of spots) { const d = dist(c, best); if (d > bd) { bd = d; seed = c; } }
      const targets = pick === 'mountain'
        ? [seed]
        : [seed].concat(m.nbrs(seed).slice(0, 2).map(n => [n.col, n.row]));
      for (const c of targets) {
        const h = m.get(c);
        if (h && h.terrain === 'plains' && !ring.has(key(c[0], c[1]))) {
          h.terrain = pick;
          // A carved hex reads as the substrate to look(), so a repair placed
          // on one stays invisible to the very check that asked for it. Once
          // repaired it is real terrain, not opened substrate.
          m.carved.delete(key(c[0], c[1]));
        }
      }
    }
  }
}
function MATERIAL_TERRANS_HAS(t) { return MATERIAL_TERRAINS.indexOf(t) >= 0 && (byTerrain()[t] || []).length > 0; }   // a terrain that carries a resource

const HILL_SEP = 4;

function markHills(m, minSep, pinned, blocked) {
  /* Hills, thinned so no two sit within minSep of each other.

     The raw rule — a plains hex ringed entirely by plains — measures how open
     a map is, not where high ground is: 9% of plains on Lost Woods, 44% on
     Hermit's Row, because any wide field is wall-to-wall "hill". Those are
     plateaus. Candidates are scored by how deep inside their own open ground
     they sit, the deepest is taken as that plateau's summit, and everything
     within minSep of it is dropped. Sparse maps barely change; open ones
     collapse to a handful of summits. */
  /* pinned: start-zone Town hills, kept first and unconditionally (they are
     forced ring-hills, so they always qualify). blocked: start-zone hexes -
     no other hill may form there, so every seat offers the same Town spots. */
  minSep = minSep === undefined ? HILL_SEP : minSep;
  pinned = pinned || []; blocked = blocked || new Set();
  for (const h of m.all()) h.tactical = null;
  const isRingHill = (h) => {
    const ns = m.nbrs([h.col, h.row]);
    return h.terrain === 'plains' && ns.length === 6 && ns.every(n => n.terrain === 'plains');
  };
  const kept = [];
  for (const c of pinned) { const h = m.get(c); if (h && isRingHill(h)) { h.tactical = 'hill'; kept.push(c); } }
  const cand = m.all().filter(h => isRingHill(h) && !blocked.has(key(h.col, h.row))
    && !pinned.some(c => c[0] === h.col && c[1] === h.row)).map(h => [h.col, h.row]);
  if (!cand.length) return;
  if (minSep <= 1) { for (const c of cand) m.get(c).tactical = 'hill'; return; }

  // one multi-source BFS from every obstruction gives all depths
  const depth = new Map(); const dq = [];
  for (const h of m.all()) if (h.terrain !== 'plains') {
    depth.set(key(h.col, h.row), 0); dq.push([h.col, h.row]);
  }
  let qi = 0;
  while (qi < dq.length) {
    const c = dq[qi++]; const d = depth.get(key(c[0], c[1]));
    for (const nb of m.nbrs(c)) {
      const k = key(nb.col, nb.row);
      if (!depth.has(k)) { depth.set(k, d + 1); dq.push([nb.col, nb.row]); }
    }
  }
  const dep = (c) => depth.has(key(c[0], c[1])) ? depth.get(key(c[0], c[1])) : 99;
  cand.sort((a, b) => (dep(b) - dep(a)) || (a[0] - b[0]) || (a[1] - b[1]));
  for (const c of cand) {
    if (kept.every(k => dist(c, k) >= minSep)) {
      kept.push(c); m.get(c).tactical = 'hill';
    }
  }
}
function resources(m, palette, resMin) {
  for (const h of m.all()) h.resource = null;
  const bt = byTerrain();
  for (const terrain of ['forest', 'wetland', 'tundra', 'plains', 'mountain']) {
    if (palette.indexOf(terrain) < 0) continue;
    const list = bt[terrain] || [];
    if (!list.length) continue;
    const prim = list[0], rest = list.slice(1);
    const seen = new Set();
    for (const h of m.all()) if (h.terrain === terrain && !seen.has(key(h.col, h.row))) {
      const comp = component(m, h, terrain, seen);
      if (comp.length < MARK_MIN[terrain]) continue;
      const types = [prim].concat(comp.length >= BIG_NODE ? rest : []);
      spreadPicks(comp, types.length).forEach((c, i) => { if (types[i]) m.get(c).resource = types[i]; });
    }
  }
  const wl = bt.water || [];
  if (palette.indexOf('water') >= 0 && wl.length) {   // water resources on coastal hexes of each water body: the main one, +1 more if large
    const seen = new Set();
    for (const h of m.all()) if (h.terrain === 'water' && !seen.has(key(h.col, h.row))) {
      const comp = component(m, h, 'water', seen), shore = coastal(m, comp);
      if (comp.length < MARK_MIN.water || !shore.length) continue;
      const types = comp.length >= BIG_NODE ? [wl[0], wl[1] || wl[0]] : [wl[0]];
      spreadPicks(shore, types.length).forEach((c, i) => { m.get(c).resource = types[i]; });
    }
  }
  for (const res of Object.keys(resMin)) {
    const need = resMin[res];
    if (need <= 0) continue;
    let have = m.all().filter(h => h.resource === res).length;
    if (have >= need) continue;
    const ts = topupTerrains(res).filter(t => palette.indexOf(t) >= 0);
    let cands = m.all().filter(h => ts.indexOf(h.terrain) >= 0 && !h.resource);
    { const ok = new Set(coastal(m, cands.filter(h => h.terrain === 'water').map(h => [h.col, h.row])).map(c => key(c[0], c[1])));
      cands = cands.filter(h => h.terrain !== 'water' || ok.has(key(h.col, h.row))); }   // water: coastal hexes only
    const existing = m.all().filter(h => h.resource === res).map(h => [h.col, h.row]);
    cands = cands.map(h => [h.col, h.row]).sort((a, b) => {
      const f = (c) => { let mn = 999; for (const e of existing) mn = Math.min(mn, dist(c, e)); return -mn; };
      return f(a) - f(b);
    });
    for (const c of cands) { if (have >= need) break; m.get(c).resource = res; have++; }
  }
}

/* ── validator ──────────────────────────────────────────────────────────── */
function validate(m, p) {
  const v = [];
  const resMin = Object.assign({}, RESOURCE_MIN, p.resource_min || {});
  m.settlements.forEach((settles, i) => {
    const uniq = new Set(settles.map(s => key(s[0], s[1])));
    if (uniq.size < 3) v.push(`region ${i}: only ${uniq.size} distinct settlements`);
    for (const s of settles) {
      const t = m.get(s).terrain;
      if (t === 'water' || t === 'mountain') v.push(`region ${i}: settlement on ${t}`);
    }
  });
  const sub = p.substrate;
  const look = (c) => m.carved.has(key(c[0], c[1])) ? sub : m.get(c).terrain;
  m.settlements.forEach((settles, i) => {
    let best = 0;
    for (const st of settles) {
      const set = new Set();
      for (const h of m.within(st, 2)) {
        const t = look([h.col, h.row]);
        if (MATERIAL_TERRANS_HAS(t)) set.add(t);
      }
      best = Math.max(best, set.size);
    }
    if (best < (p.custom ? Math.min(2, pocketTerrains(p).length) : 2)) v.push(`region ${i}: only ${best} material terrain(s) within range 2`);
  });
  if ((p.sea_crossing || 'base') === 'shipyard') {
    m.settlements.forEach((settles, i) => {
      const reach = reachable(m, settles[0]);
      if (settles.some(s => !reach.has(key(s[0], s[1]))))
        v.push(`region ${i}: own settlements not mutually reachable`);
    });
  } else {
    const all = [].concat.apply([], m.settlements);
    if (all.length) {
      const reach = reachable(m, all[0]);
      const orph = all.filter(s => !reach.has(key(s[0], s[1])));
      if (orph.length) v.push(`${orph.length} settlement(s) unreachable from region 0`);
    }
    for (const h of m.all()) {
      if (h.terrain !== 'water') continue;
      const runs = m.nbrs([h.col, h.row]).filter(n => n.terrain === 'water').length;
      if (runs >= 5 && edgeDist(m, [h.col, h.row]) > 1) {
        v.push('interior open water wider than a one-hex strait'); break;
      }
    }
  }
  if (p.require_hill && !m.all().some(h => h.tactical === 'hill')) v.push('no Hill on the board');
  // start zones (Dec 15 2026): one Town Hill each, still a Hill, near the edge, START_SEP apart
  const R = rules(), zones = m.startZones || [], sepZ = p.start_sep === undefined ? START_SEP : p.start_sep;
  for (const n of (m.zoneNotes || [])) v.push(n);
  zones.forEach(z => z.towns.forEach(t => {
    if (m.get(t).tactical !== 'hill') v.push(`start zone ${z.seat}: Town spot ${t} is not a Hill`);
    if (edgeDist(m, t) > R.capital_edge_range) v.push(`start zone ${z.seat}: Town spot ${t} is ${edgeDist(m, t)} from the edge (> ${R.capital_edge_range})`); }));
  const zp = zonePins(zones);
  for (let i = 0; i < zp.length; i++) for (let j = i + 1; j < zp.length; j++)
    if (dist(zp[i], zp[j]) < sepZ) v.push(`start Town spots ${zp[i]} and ${zp[j]} only ${dist(zp[i], zp[j])} apart (< ${sepZ})`);
  if ((p.sea_crossing || 'base') !== 'shipyard') {
    const pins = zonePins(zones);
    if (pins.length) {
      const reach = reachable(m, pins[0]);
      const lost = pins.filter(t => !reach.has(key(t[0], t[1])));
      if (lost.length) v.push(`${lost.length} start Town spot(s) unreachable`);
    }
  }
  const have = {};
  for (const h of m.all()) if (h.resource) have[h.resource] = (have[h.resource] || 0) + 1;
  for (const r of Object.keys(resMin))
    if (resMin[r] > 0 && (have[r] || 0) < resMin[r] && floorApplies(r, p.palette, m))
      v.push(`resource ${r}: ${have[r] || 0}/${resMin[r]}`);
  return v;
}

/* ── starting settlement zones ──────────────────────────────────────────── */
/* Dec 15 2026 (designer): zoneCount(players) starting zones round the rim
   (N + half N, rounded up: 4 players -> 6), each holding ONE Town Hill within
   capital_edge_range of the board edge. Every hex within START_FOOTPRINT of
   that Hill is carved to Grassland (Water stays), so the Town, its Hamlet
   (exactly hamlet_range away) and both their Wards fit on Grassland; the
   rest of the zone keeps its terrain. Zones aren't seats: each player picks a
   Hill at Deploy. No other Hill may form in a zone. A zone that can't find a
   Hill with room slides along the rim, nearest first, up to 2 x START_SLIDE.
   Rule numbers come from renown_data via presets.js (RenownRules). */
const START_ZONE_RANGE = 3, START_TOWNS = 1, START_SLIDE = 3, START_FOOTPRINT = 2, START_SEP = 6;
const RULE_DEFAULTS = { charter_min_range: 4, hamlet_range: 2, outlaw_buffer: 2, outlaw_start: 3,
                        capital_edge_range: 4, town_wards: 2, hamlet_wards: 3 };
function rules() {
  const r = (typeof RenownRules !== 'undefined') ? RenownRules
          : ((typeof root !== 'undefined' && root.RenownRules) || {});
  return Object.assign({}, RULE_DEFAULTS, r);
}
function zoneCount(n, p) {
  if (p && p.start_zones) return p.start_zones;
  return n <= 1 ? 1 : n + Math.ceil(n / 2);
}
function insetOpts(w, h, s) {
  /* Anchor candidates for the zone at perimeter position s: 1-2 hexes in from
     each edge it is near (a corner zone varies both), with a second column /
     row for the odd-q parity. Each is [col, row, inset]. */
  const [x, y] = ringPoint(w, h, s), xi = Math.round(x), yi = Math.round(y);
  const xs = (xi <= 2 || xi >= w - 3) ? [1, 2].map(i => [xi < w / 2 ? i : w - 1 - i, i])
    : [[xi, 0], [Math.max(3, Math.min(w - 4, xi + (xi < Math.floor(w / 2) ? 1 : -1))), 0]];
  const ys = (yi <= 2 || yi >= h - 3) ? [1, 2].map(j => [yi < h / 2 ? j : h - 1 - j, j])
    : [[yi, 0], [Math.max(3, Math.min(h - 4, yi + (yi < Math.floor(h / 2) ? 1 : -1))), 0]];
  const out = [], seen = new Set();
  for (const [cx, dx] of xs) for (const [cy, dy] of ys) {
    const k = cx + ',' + cy + ',' + (dx + dy);
    if (!seen.has(k)) { seen.add(k); out.push([cx, cy, dx + dy]); }
  }
  return out;
}
function seatLayout(w, h, n, ZR, rot) {
  /* {anchors, common, pos}. Zones sit evenly round the rim at rotation `rot`;
     odd-q columns make a fixed inset hand some zones more hexes than others, so
     each picks the inset that gives the common zone hex count; ties go to more
     legal Town spots, then the shallower inset. Pure geometry - terrain never
     moves an anchor here. */
  ZR = ZR || START_ZONE_RANGE;
  if (n <= 1) return { anchors: [[Math.floor(w / 2), Math.floor(h / 2)]], common: null, pos: [] };
  return layoutAt(new HexMap(w, h, 'plains'), seatPositions(w, h, n, rot || 0), s => insetOpts(w, h, s), ZR);
}
function layoutAt(blank, pos, insets, ZR) {   // the choice above, for any rim: blank = an empty board, insets(s) = the anchors on offer at s
  const R = rules();
  const size = (a) => blank.within(a, ZR).length;
  const spots = (a) => blank.within(a, ZR).map(x => [x.col, x.row])   // empty-board legal Town spots, tie-break only
    .filter(c => blank.nbrs(c).length === 6 && edgeDist(blank, c) <= R.capital_edge_range && setupFits(blank, null, c, R)).length;
  const opts = pos.map(insets);
  const sizes = opts.map(op => new Set(op.map(o => size(o))));
  let common = Array.from(sizes[0]).sort((a, b) => a - b).find(sz => sizes.every(S => S.has(sz)));
  if (common === undefined) {
    const flat = [].concat.apply([], opts.map(op => op.map(size))).sort((a, b) => a - b);
    common = flat[Math.floor(flat.length / 2)];
  }
  const anchors = opts.map(op => {
    const ranked = op.map(o => ({ a: [o[0], o[1]], d: Math.abs(size(o) - common), sp: spots(o), ins: o[2] }))
      .sort((x, y) => (x.d - y.d) || (y.sp - x.sp) || (x.ins - y.ins));
    return ranked[0].a;
  });
  return { anchors, common, pos };
}
function seatAnchors(w, h, n, ZR, rot) { return seatLayout(w, h, n, ZR, rot).anchors; }
const BUILDABLE = (t) => t !== 'water' && t !== 'mountain';
function setupFits(m, zone, town, R) {
  /* A legal opening around the Town hex `town` (Setup › Deploy, Dec 15 2026):
     the Town keeps town_wards Grassland Territories round it for its Wards;
     the Hamlet goes on Grassland exactly hamlet_range from the Town with
     hamlet_wards Grassland Territories within Range 1 (not the Town's hex,
     and not the ones the Town needs); outlaw_start connected Outlaw Country
     Territories (not Water / Mountains), the first exactly outlaw_buffer from
     the Town, all at least outlaw_buffer from the Town and more than
     outlaw_buffer from the Hamlet. Inside `zone` (a hex list; null = the
     whole board). Returns one example or null. */
  const inZ = zone ? new Set(zone.map(c => key(c[0], c[1]))) : null;
  const ok = (c) => m.inb(c) && (!inZ || inZ.has(key(c[0], c[1])));
  const grass = (c) => ok(c) && m.get(c).terrain === 'plains';
  const ringOf = (c, r) => m.within(c, r).map(h => [h.col, h.row]).filter(x => dist(x, c) === r);
  const tk = key(town[0], town[1]);
  const townRing = ringOf(town, 1).filter(grass);
  if (townRing.length < R.town_wards) return null;
  for (const hm of ringOf(town, R.hamlet_range)) {
    if (!grass(hm)) continue;
    const hw = ringOf(hm, 1).filter(c => grass(c) && key(c[0], c[1]) !== tk);
    if (hw.length < R.hamlet_wards) continue;
    const own = hw.filter(c => dist(c, town) > 1).length;       // Hamlet Ward room the Town can't use
    if (townRing.length - Math.max(0, R.hamlet_wards - own) < R.town_wards) continue;
    const okOC = (c) => ok(c) && BUILDABLE(m.get(c).terrain) && dist(c, town) >= R.outlaw_buffer && dist(c, hm) > R.outlaw_buffer;
    const okK = new Set(), seen = new Set();
    for (const h of m.within(town, R.outlaw_buffer + R.outlaw_start + 1)) { const c = [h.col, h.row]; if (okOC(c)) okK.add(key(c[0], c[1])); }
    for (const s of ringOf(town, R.outlaw_buffer)) {
      const sk = key(s[0], s[1]);
      if (!okK.has(sk) || seen.has(sk)) continue;
      const comp = [s]; seen.add(sk);
      for (let i = 0; i < comp.length && comp.length < R.outlaw_start; i++) for (const nb of nbrCoords(comp[i][0], comp[i][1])) {
        const nk = key(nb[0], nb[1]);
        if (okK.has(nk) && !seen.has(nk)) { seen.add(nk); comp.push(nb); }
      }
      if (comp.length >= R.outlaw_start)
        return { hamlet: hm, outlaw: comp.slice(0, R.outlaw_start) };
    }
  }
  return null;
}
function equalizeStarts(m, p) {
  /* Equal starts (preset equal_starts): every start-zone Town hill has each of the
     map type's palette terrains (Grassland aside) within a Town's Reach, so every
     seat can root the same Raw Materials. A missing terrain becomes one Grassland
     hex 3..R from the Town, extending a patch of it where there is one, toward the
     board edge, clear of every start rosette and Settlement spot. Added hexes are
     listed in m.equalized (not zoneNotes, which count as violations). */
  const R = p.start_terrain_range || 4, want = (p.palette || []).filter(t => t !== 'plains');
  const FP = p.start_footprint === undefined ? START_FOOTPRINT : p.start_footprint;
  const keep = new Set(), mark = (c, r) => { for (const h of m.within(c, r)) keep.add(key(h.col, h.row)); };
  for (const z of m.startZones || []) for (const t of z.towns || []) mark(t, FP);   // the Grassland footprint stays Grassland
  for (const st of m.settlements || []) for (const s of st) mark(s, 1);
  const ctr = midOf(m, Math.floor((m.width - 1) / 2), Math.floor((m.height - 1) / 2));
  m.equalized = [];
  for (const z of m.startZones || []) for (const t of z.towns || []) for (const T of want) {
    if (m.within(t, R).some(h => h.terrain === T)) continue;
    let best = null, bs = -Infinity;
    for (const h of m.within(t, R)) {
      const c = [h.col, h.row], d = dist(c, t);
      if (d < 3 || h.terrain !== 'plains' || keep.has(key(c[0], c[1])) || m.nbrs(c).length !== 6) continue;
      const s = 2 * m.nbrs(c).filter(n => n.terrain === T).length + 0.3 * dist(c, ctr) + 0.1 * d;
      if (s > bs) { bs = s; best = h; }
    }
    if (best) { best.terrain = T; m.equalized.push({ seat: z.seat, town: t.slice(), terrain: T, at: [best.col, best.row] }); }
  }
}
function placeStartZones(m, p, rng) {
  const R = rules(), ZR = p.start_zone_range || START_ZONE_RANGE;
  const FP = p.start_footprint === undefined ? START_FOOTPRINT : p.start_footprint;
  const Z = zoneCount(p.players, p), sep = p.start_sep === undefined ? START_SEP : p.start_sep;
  const maxSlide = p.start_slide === undefined ? START_SLIDE : p.start_slide;
  m.startZones = []; m.zoneNotes = [];
  const pins = [];
  const cost = (c) => {                // hexes the footprint converts; Water next to the Hill rules it out (a Hill is ringed by Grassland)
    if (m.nbrs(c).length !== 6 || edgeDist(m, c) > R.capital_edge_range) return Infinity;
    let k = 0;
    for (const h of m.within(c, FP)) {
      if (h.terrain === 'water') { if (dist([h.col, h.row], c) <= 1) return Infinity; k += 0.5; continue; }
      if (h.terrain === 'mountain') k += 3; else if (h.terrain !== 'plains') k += 1;
    }
    return k;
  };
  const carve = (c) => { for (const h of m.within(c, FP)) if (h.terrain !== 'water') h.terrain = 'plains'; };
  const pocket = pocketsOn(m, p);         // pocket starts sit as far in as the rules let a capital, so terrain fits behind them
  const mid = m.shape ? midOf(m) : null, offAxis = (c, a) => {      // how far c is off the line from a to the middle
    const A = hexXY(a[0], a[1]), B = hexXY(mid[0], mid[1]), C = hexXY(c[0], c[1]), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    return Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / L; };
  const choose = (a, near) => {        // near: how much a corner zone's Town keeps to its corner (0 on a plain board)
    let best = null;
    for (const h of m.within(a, ZR)) {
      const c = [h.col, h.row], k = cost(c);
      if (k === Infinity || pins.some(t => dist(t, c) < sep)) continue;
      const fp = m.within(c, FP), before = fp.map(x => x.terrain);
      carve(c);
      const fits = setupFits(m, null, c, R);
      fp.forEach((x, j) => { x.terrain = before[j]; });
      if (!fits) continue;
      const s = pocket ? k * 0.25 + rng.random() * 0.5 + 3 * (R.capital_edge_range - edgeDist(m, c)) + (near ? near * offAxis(c, a) : 0.4 * dist(c, a))
        : k + rng.random() * 0.5 + (near ? near * dist(c, a) : 0);
      if (!best || s < best.k) best = { c, k: s };
    }
    return best ? best.c : null;
  };
  const rot = m.shape ? 0 : Z === p.players ? (m.seatRot || 0) : ringRotation(m.width, m.height, Z, p._seat_keepout || [], rng);
  const blank = new HexMap(m.width, m.height, 'plains', m.shape);
  // a shaped map: a zone at every corner, the spare ones (N + half N) at the middle of sides
  const lay = m.shape ? layoutAt(blank, shapeSeats(m, Z, rng.randrange(SHAPES[m.shape].length)), s => shapeInsets(blank, s), ZR)
    : seatLayout(m.width, m.height, Z, ZR, rot);
  const insetAt = (s) => {
    const op = m.shape ? shapeInsets(blank, s) : insetOpts(m.width, m.height, s);
    const sc = (o) => [Math.abs(blank.within(o, ZR).length - lay.common), o[2]];
    return op.reduce((b, o) => { const x = sc(o), y = sc(b); return (x[0] - y[0] || x[1] - y[1]) < 0 ? o : b; }).slice(0, 2);
  };
  const nCorner = m.shape && Z >= SHAPES[m.shape].length ? SHAPES[m.shape].length : 0;
  lay.anchors.forEach((a0, i) => {
    const offsets = [0], corner = i < nCorner;
    if (lay.pos.length) for (let k = 1; k <= 2 * maxSlide; k++) offsets.push(k, -k);
    let got = null, slide = 0, anchor = a0;
    for (const off of offsets) {
      const a = off === 0 ? a0 : insetAt(lay.pos[i] + off);
      const c = choose(a, corner ? 0.6 : 0);
      if (c) { got = c; slide = off; anchor = a; break; }
    }
    if (!got && nCorner && !corner) {      // a spare zone with no room on its side (a gulf, a lake): the other sides, nearest the middle of each
      const R0 = shapeRim(m);
      for (let j = 0; j < nCorner && !got; j++) for (const off of offsets) {
        const a = insetAt(R0.corners[j] + R0.len[j] / 2 + off), c = choose(a);
        if (c) { got = c; slide = off; anchor = a; break; }
      }
    }
    if (!got) { m.zoneNotes.push(`start zone ${i}: no Town Hill with room for a legal setup`); return; }
    carve(got); pins.push(got);
    m.startZones.push(Object.assign({ seat: m.startZones.length, anchor: anchor.slice(), slide: slide, range: ZR,
                        hexes: m.within(got, ZR).map(h => [h.col, h.row]), towns: [got] }, corner ? { corner: true } : {}));
  });
  if (m.startZones.length < (p.players || 0))
    m.zoneNotes.push(`only ${m.startZones.length} starting zones for ${p.players} players`);
  return pins;
}
/* Start-zone overlay, shared by renown-maps and the settlement board so both
   draw zones identically. ctr(c,r) -> [x,y] hex centre, R = hex radius
   (flat-top). Returns SVG markup: tinted zone, dashed boundary, a ring on
   each Town hill, seat number at the anchor. */
function zoneOverlaySVG(zones, ctr, R, opt) {
  opt = opt || {};
  const col = opt.color || '#b3392f', sw = (opt.width || 0.11) * R;
  let fill = '', edge = '', ring = '', lab = '';
  const vtx = (cx, cy, k) => [cx + R * Math.cos(Math.PI / 3 * k), cy + R * Math.sin(Math.PI / 3 * k)];
  for (const z of zones || []) {
    const inz = new Set(z.hexes.map(c => key(c[0], c[1])));
    for (const c of z.hexes) {
      const [cx, cy] = ctr(c[0], c[1]);
      fill += 'M' + [0, 1, 2, 3, 4, 5].map(k => vtx(cx, cy, k).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
      // boundary: every edge whose neighbour lies outside this zone (or off-board)
      for (const n of nbrCoords(c[0], c[1])) {
        if (inz.has(key(n[0], n[1]))) continue;
        const [nx, ny] = ctr(n[0], n[1]);
        const ang = Math.atan2(ny - cy, nx - cx) * 180 / Math.PI;
        const k = ((Math.round((ang - 30) / 60) % 6) + 6) % 6;
        const a = vtx(cx, cy, k), b = vtx(cx, cy, k + 1);
        edge += 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
      }
    }
    for (const t of z.towns) {
      const [cx, cy] = ctr(t[0], t[1]);
      ring += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (R * 0.56).toFixed(1) +
        '" fill="none" stroke="' + col + '" stroke-width="' + (sw * 1.2).toFixed(2) + '"/>';
    }
    const [ax, ay] = ctr(z.anchor[0], z.anchor[1]);
    lab += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + (R * 0.42).toFixed(1) +
      '" fill="' + col + '" stroke="#fff" stroke-width="' + (sw * 0.8).toFixed(2) + '"/>' +
      '<text x="' + ax.toFixed(1) + '" y="' + (ay + R * 0.17).toFixed(1) + '" text-anchor="middle" font-size="' +
      (R * 0.5).toFixed(1) + '" font-weight="700" fill="#fff" font-family="sans-serif">' + (z.seat + 1) + '</text>';
  }
  if (!fill) return '';
  return '<g pointer-events="none"><path d="' + fill + '" fill="' + col + '" fill-opacity="0.13"/>' +
    '<path d="' + edge + '" fill="none" stroke="' + col + '" stroke-width="' + sw.toFixed(2) +
    '" stroke-dasharray="' + (R * 0.28).toFixed(1) + ' ' + (R * 0.18).toFixed(1) + '" stroke-linecap="round"/>' +
    ring + lab + '</g>';
}
function zonePins(zones) { const p = []; for (const z of zones || []) for (const t of z.towns) p.push(t); return p; }
function zoneBlock(zones) { const b = new Set(); for (const z of zones || []) for (const c of z.hexes) b.add(key(c[0], c[1])); return b; }
/* ── carved Hills ──────────────────────────────────────────────────────── */
/* Settlements are chartered on Hills, so the board is topped up to
   hills_per_player x players Hills (start-zone Town hills and natural ones
   count first). Each carve massages LAND into a ring-hill: the site and its 6
   neighbours become grassland, at most hill_carve_budget conversions
   (mountain = 3). Water is never converted and a site touching water is
   never used. The site taken is the one farthest from every Hill (start-zone
   Towns included), cheapest on ties, then column / row - no randomness, so
   gen.js and mapgen_regional.py carve the same way. */
/* ── placement styles ──────────────────────────────────────────────────────
   Dec 31 2026 (designer): a Custom map, "toggle on each material type and give them categories of placement" - the ways the
   regions place their terrain, each one usable with any terrain and laid until the amount asked for is reached.
   key: [code letter, name, the region that shows it] */
const LAND_STYLES = { patches: ['p', 'Patches', 'Default'], blocks: ['b', 'Big blocks', 'Blighthold'], ranges: ['r', 'Long ranges', "Hermit's Row"],
  scattered: ['s', 'Scattered', 'Wheat Fields'], edges: ['e', 'Along the edge', 'Bleak Highlands'], middle: ['m', 'In the middle', 'Lenaveron'],
  ridges: ['l', 'Straight ridges', 'The Twelfth Reach'], ring: ['o', 'Ring round the middle', 'Glen of Pravak'],
  walls: ['w', 'Walls between areas', 'Lenaveron'], ground: ['g', 'Covers the map', 'Dreadwood'] };
const WATER_STYLES = { coast: ['c', 'Coast', 'Shallow Mire'], rivers: ['v', 'Rivers', 'Lost Woods'], lakes: ['k', 'Small lakes', 'Vaelohk'],
  middle: ['m', 'Lakes in the middle', 'Dreadwood'], channels: ['h', 'Channels', 'Drakenheart'], gulf: ['f', 'Gulf', 'Wharf of St. Brannoch'],
  ground: ['g', 'Sea with islands', 'The Twelfth Reach'] };
const CUSTOM_CODE = { forest: 'Fo', wetland: 'We', tundra: 'Ba', mountain: 'Mo', water: 'Wa' };
const GROUND_FROM = { forest: 'Dreadwood', wetland: 'Shallow Mire', tundra: 'Tombs of the Old Gods', mountain: 'Crag Pass', water: 'The Twelfth Reach' };
const stylesFor = (t) => t === 'water' ? WATER_STYLES : LAND_STYLES;
const MORPH_STYLE = { blob: 'patches', band: 'ranges', scatter: 'scattered', massif: 'blocks', perimeter: 'edges', ridge: 'ridges', core: 'middle', fringe: 'edges' };
function customCode(spec) {              // {forest: {n: 18, s: 'patches'}} -> Custom-Fo18p
  return ['Custom'].concat(Object.keys(CUSTOM_CODE).filter(t => spec[t]).map(t => CUSTOM_CODE[t] + spec[t].n + stylesFor(t)[spec[t].s][0])).join('-');
}
function customSpec(code) {              // the other way round; null = not a Custom code
  const parts = String(code || '').split('-'), out = {}; if (parts.shift() !== 'Custom') return null;
  for (const x of parts) {
    const q = /^([A-Z][a-z])(\d{1,2})([a-z])$/.exec(x), t = q && Object.keys(CUSTOM_CODE).find(k => CUSTOM_CODE[k] === q[1]);
    const s = t && Object.keys(stylesFor(t)).find(k => stylesFor(t)[k][0] === q[3]); if (!s) return null;
    out[t] = { n: +q[2], s };
  }
  return out;
}
function customRegion(presets, spec) {   // the region a Custom map is made from (spec or its code)
  if (typeof spec === 'string') spec = customSpec(spec); if (!spec) return null;
  const on = Object.keys(CUSTOM_CODE).filter(t => spec[t]), ground = on.find(t => spec[t].s === 'ground') || 'plains', G = presets[GROUND_FROM[ground]] || {};
  const w = spec.water, sum = on.reduce((a, t) => a + (spec[t].s === 'ground' ? 0 : spec[t].n), 0);
  const p = Object.assign({}, presets.Default, { name: 'Custom', notes: '', custom: spec, custom_code: customCode(spec), substrate: ground, palette: ['plains'].concat(on),
    shares: {}, morphology: {}, buffers: sum > 45 ? [] : presets.Default.buffers, border: 0, carve: ground === 'water' ? Object.assign({}, G.carve) : ground === 'plains' ? null
      : { routes: 0, width: 1, clearing_radius: 1, temp: 0.8, mazes: [1, 1], maze_temp: 1.1, junction_p: 0.6, connect: 'spanning' },   // the lightest set of roads the forest and mountain regions use
    structure: null, require_hill: false, cluster_cap: 30 });
  for (const t of on) if (spec[t].s !== 'ground') { p.shares[t] = spec[t].n / 100; if (spec[t].s === 'patches') p.cluster_cap = Math.max(p.cluster_cap, 30 + 3 * (spec[t].n - 20)); }
  if (ground === 'water') { p.sea_crossing = 'shipyard'; p.carve.land_target = 1 - Math.min(80, Math.max(20, w.n)) / 100; }
  if (w && w.s === 'gulf') { p.sea_crossing = 'shipyard'; p.structure = Object.assign({}, p.structure, { gulf: Object.assign({}, presets['Wharf of St. Brannoch'].structure.gulf, { shores: null, head: null, harbour: null }) }); }
  return p;
}
const gulfOf = (p) => (p.structure || {}).gulf;
function stampCoast(m, target, rng) {    // one stretch of shore, 1-2 hexes deep, as long as the amount needs
  const mid = midOf(m, Math.floor(m.width / 2), Math.floor(m.height / 2)), M = hexXY(mid[0], mid[1]), from = rng.random() * 360;
  const turn = (h) => { const q = hexXY(h.col, h.row); return ((Math.atan2(q[1] - M[1], q[0] - M[0]) * 180 / Math.PI - from) % 360 + 360) % 360; };
  const rim = m.all().filter(h => edgeDist(m, [h.col, h.row]) <= 1).map(h => ({ h, a: turn(h), d: edgeDist(m, [h.col, h.row]) })).sort((x, y) => x.a - y.a);
  let n = 0; for (const x of rim) { if (n >= target) break; if (x.d === 1 && Math.sin(x.a / 9) + Math.sin(x.a / 23) < -0.5) continue; x.h.terrain = 'water'; n++; }
}
function layStyle(m, p, t, style, target, ok, buffers, rng, size) {      // size: how much this call is meant to add (a top-up)
  /* lay terrain t in a style until the map holds `target` hexes of it (or no more fits) */
  const W = m.width, H = m.height, n = () => m.count(t), none = new Set(), plains = (h) => ok(h);
  for (let g = 0, dry = 0; g < 8 && dry < 2; g++) {
    const was = n(), left = target - was; if (left < Math.max(1, (size || target) * 0.04)) return;
    if (style === 'patches') stampBlobs(m, t, target, plains, g ? none : buffers, p.substrate, rng);
    else if (style === 'blocks') stampMassif(m, t, Math.max(1, Math.round(left / 13)), Math.min(10, left), Math.min(16, left), 5, 4, g ? 3 : 6, plains, rng);
    else if (style === 'ranges') {
      const edge = rng.random() < 0.5 ? 'e' : 'n', across = edge === 'e' ? W : H, cross = edge === 'e' ? H : W, thick = left > 110 ? 3 : 2;
      stampBand(m, t, Math.min(target, was + 1), edge, thick / across, 0.35, plains, rng, Math.min(1, Math.max(0.15, left / (thick * cross))));
    } else if (style === 'scattered') stampScatter(m, t, Math.max(1, Math.round(left / 2)), 1, 3, target > m.cells.size * 0.2 || g ? 2 : 3, plains, rng);
    else if (style === 'edges') stampPerimeter(m, t, Math.max(1, Math.round(left / 18)), [10, 18], [1, 2], [0, g > 1 ? 4 : 3], plains, rng);
    else if (style === 'middle') { const small = t === 'water'; stampCore(m, t, Math.max(1, Math.ceil(left / (small ? 3 : 8))), small ? 2 : 6, small ? 4 : 10, Math.min(1, 0.45 + 0.15 * g), small ? 4 : 5, target, plains, rng); }
    else if (style === 'lakes') stampScatter(m, t, Math.max(1, Math.round(left / 3)), 2, 4, 4, plains, rng);
    else if (style === 'ridges') stampRidge(m, t, Math.max(1, Math.floor(left / 10)), Math.min(4, left), Math.max(4, Math.min(10, left)), plains, rng);
    else if (style === 'channels') stampBand(m, t, Math.min(target, was + 1), rng.random() < 0.5 ? 'e' : 'n', 1 / Math.max(W, H), 0.6, plains, rng, Math.min(1, Math.max(0.3, left / Math.min(W, H))));
    else return;
    dry = n() === was ? dry + 1 : 0;
  }
}
function layRing(m, t, target, r, rng, ok) {      // Glen of Pravak's ring, as thick as the amount needs; returns the radius left inside it
  let k = 1; while (k < 6 && 6 * k * (r + (k - 1) / 2) * 0.8 < target) k++;
  stampRing(m, t, Math.max(2, r), k, 3, rng, ok); return r - 3;
}
function layStyles(m, p, goal, ok, inner, buffers, rng) {
  const by = Object.keys(goal).filter(t => goal[t] > 0).sort((a, b) => goal[b] - goal[a] || (a < b ? -1 : 1)), st = (t) => p.custom[t].s;
  let r = Math.round(Math.min(m.width, m.height) * 0.27);
  for (const t of by) if (st(t) === 'ring') r = layRing(m, t, goal[t], r, rng, ok);
  const wall = by.filter(t => st(t) === 'walls');
  if (wall.length) {
    const sum = wall.reduce((a, t) => a + goal[t], 0), cells = Math.max(3, Math.min(16, Math.round(Math.pow(sum / (1.55 * Math.sqrt(m.cells.size)), 2))));
    stampCompartments(m, rng, cells, null, [1, 1], { site_inset: 4, water_seam_p: 0, kinds: wall.map(t => [t, goal[t] / sum]) }, ok);
  }
  for (const t of by) if (st(t) !== 'ring' && st(t) !== 'walls') layStyle(m, p, t, st(t), goal[t], st(t) === 'edges' ? ok : inner, buffers, rng);
}

/* ── pocket starts: a shaped map's rim ─────────────────────────────────────
   Dec 31 2026 (designer): "fill the map to the edges with terrain so the starting zones are little pockets surrounded by their
   raw materials". Each start keeps its Grassland clearing (START_FOOTPRINT); the rest of the rim becomes the region's own
   Raw Material terrains, every start with the same set around it, open only toward the middle. */
const POCKET = { gate: 32, depth: 2.6, wave: 1.1, step: { forest: 1, wetland: 1.05, tundra: 1.25, mountain: 2.6 } };
function pocketTerrains(p) {             // the region's Raw Material terrains, most common first (no Water: lakes stay the region's own business)
  const sh = p.shares || {};
  return p.palette.filter(t => t !== 'water' && MATERIAL_TERRANS_HAS(t)).sort((a, b) => (a === 'mountain') - (b === 'mountain') || (sh[b] || 0) - (sh[a] || 0) || (a < b ? -1 : 1));
}
function pocketsOn(m, p) { return !!(m.shape && p.pockets !== false && p.substrate !== 'water' && pocketTerrains(p).length); }
function rimShare(m, p) {                // about how many hexes the rim will take, so the middle gets that many fewer
  return Math.max(0, m.all().filter(h => edgeDist(m, [h.col, h.row]) <= 2).length - zoneCount(p.players, p) * 14);
}
function pocketStarts(m, p, rng) {
  const towns = (m.startZones || []).map(z => z.towns[0]); if (!towns.length) return;
  const FP = p.start_footprint === undefined ? START_FOOTPRINT : p.start_footprint, mats = pocketTerrains(p), soft = mats.find(t => t !== 'mountain') || 'plains';
  const mid = midOf(m), M = hexXY(mid[0], mid[1]), deg = 180 / Math.PI, xy = (c) => hexXY(c[0], c[1]);
  const bend = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const ang = (a, b) => { const A = xy(a), B = xy(b); return Math.atan2(B[1] - A[1], B[0] - A[0]) * deg; };
  const spots = new Set(); for (const st of m.settlements) for (const s of st) spots.add(key(s[0], s[1]));
  const ph = [rng.random() * 360, rng.random() * 360], belt = new Map();
  for (const h of m.all()) {
    const c = [h.col, h.row]; let t = 0; towns.forEach((x, i) => { if (dist(x, c) < dist(towns[t], c)) t = i; });
    const d = dist(towns[t], c); if (d <= FP || !(h.terrain === 'plains' || h.terrain === p.substrate && d <= 4)) continue;
    const f = ang(mid, c), deep = POCKET.depth + POCKET.wave * (Math.sin((5 * f + ph[0]) / deg) * .6 + Math.sin((9 * f + ph[1]) / deg) * .4);
    if (!(edgeDist(m, c) <= deep || d === 3)) continue;
    if (d <= 6 && bend(ang(towns[t], c), ang(towns[t], mid)) < POCKET.gate) continue;       // the way out, toward the middle
    belt.set(key(c[0], c[1]), { h, c, t, d, was: h.terrain });
  }
  // seeds: the same terrains round every start, the two commonest twice; then the stretches between the starts
  const seeds = [], set = mats.concat(mats.filter(t => t !== 'mountain').slice(0, 2));
  towns.forEach((T, i) => {
    const out = ang(T, mid), turn = (c) => ((ang(T, c) - out) % 360 + 360) % 360;
    const near = [...belt.values()].filter(x => x.t === i && x.d <= 4).sort((a, b) => turn(a.c) - turn(b.c)), order = rng.sample(set, set.length);
    if (near.length) order.forEach((tr, k) => seeds.push([near[Math.min(near.length - 1, Math.floor((k + .5) * near.length / order.length))].c, tr]));
  });
  const far = [...belt.values()].filter(x => x.d > 5), sh = p.middle || p.shares || {}, tw = mats.map(t => 0.04 + (sh[t] || 0)), ts = tw.reduce((a, b) => a + b, 0);
  const byShare = () => { let x = rng.random() * ts; for (let i = 0; i < mats.length; i++) { if (x < tw[i]) return mats[i]; x -= tw[i]; } return mats[0]; };
  for (let left = Math.round(far.length / 9), g = 0; left > 0 && g < 200; g++) {
    const c = rng.choice(far).c; if (seeds.some(s => dist(s[0], c) < 3)) continue;
    seeds.push([c, byShare()]); left--;
  }
  const got = new Map(), Q = seeds.map(([c, tr]) => [rng.random() * .3, c, tr]);
  while (Q.length) {
    let b = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[b][0]) b = i;
    const [k, c, tr] = Q.splice(b, 1)[0], id = key(c[0], c[1]); if (got.has(id)) continue; got.set(id, tr);
    for (const n of m.nbrs(c)) { const q = key(n.col, n.row); if (belt.has(q) && !got.has(q)) Q.push([k + (POCKET.step[tr] || 1) * (.55 + rng.random() * .9), [n.col, n.row], tr]); }
  }
  for (const [id, x] of belt) { const tr = got.get(id) || mats[0]; x.h.terrain = tr === 'mountain' && spots.has(id) ? soft : tr; }
  const R = rules();                      // a Mountain never takes the room a legal opening needs
  for (const T of towns) if (!setupFits(m, null, T, R)) for (const h of m.within(T, 6)) if (h.terrain === 'mountain' && belt.has(key(h.col, h.row))) h.terrain = soft;
  towns.forEach((T, i) => { if (!setupFits(m, null, T, R)) for (const x of belt.values()) if (x.t === i && x.d === 3) x.h.terrain = x.was; });   // the Hamlet's room, where a river takes some of the clearing
  openWalls(m, belt, soft);
  return belt;
}
function openWalls(m, belt, soft) {      // no start or Settlement spot is cut off: open the added Mountains between what is reached and what is not
  const towns = m.startZones.map(z => z.towns[0]), need = towns.concat([].concat.apply([], m.settlements));
  for (let g = 0; g < 60; g++) {
    const seen = reachable(m, towns[0]); if (need.every(c => seen.has(key(c[0], c[1])))) break;
    const wall = [...belt.values()].filter(x => x.h.terrain === 'mountain' && m.nbrs(x.c).some(n => seen.has(key(n.col, n.row))));
    if (!wall.length) break;
    const out = (x) => m.nbrs(x.c).filter(n => PASSABLE.indexOf(n.terrain) >= 0 && !seen.has(key(n.col, n.row))).length;
    wall.sort((a, b) => out(b) - out(a)); wall[0].h.terrain = soft;
  }
}
function fillMiddle(m, p, goals, belt, rng) {
  /* the middle = more than 2 from the edge and clear of the starts. Every terrain is brought up to its own amount there, in the region's own
     style, so a region keeps its character: an open field stays one, two mountain walls stay two walls. */
  const towns = m.startZones.map(z => z.towns[0]), mats = pocketTerrains(p).filter(t => t !== p.substrate), tot = m.cells.size;
  const area = m.all().filter(h => edgeDist(m, [h.col, h.row]) > 2 && towns.every(t => dist(t, [h.col, h.row]) > 3)), here = (t) => area.filter(h => h.terrain === t).length;
  const keepHill = new Set(); {             // room for Hills: the middle keeps a Hill's Grassland for each player
    markHills(m, p.hill_sep === undefined ? HILL_SEP : p.hill_sep, zonePins(m.startZones), zoneBlock(m.startZones));
    const H = area.filter(h => h.tactical === 'hill'), pick = [];
    while (H.length && pick.length < (p.players || 0)) { let b = 0, bd = -1; H.forEach((h, i) => { const d = pick.length ? Math.min(...pick.map(q => dist(q, [h.col, h.row]))) : 1; if (d > bd) { bd = d; b = i; } }); const h = H.splice(b, 1)[0]; pick.push([h.col, h.row]); }
    for (const c of pick) for (const h of m.within(c, 1)) keepHill.add(key(h.col, h.row));
  }
  const from = p.substrate, ok = (h) => { const c = [h.col, h.row], k = key(c[0], c[1]); return h.terrain === from && edgeDist(m, c) > 2 && !keepHill.has(k) && !m.reserved.has(k) && towns.every(t => dist(t, c) > 4); };
  const want = {}; for (const t of mats) want[t] = (goals[t] || 0) / tot * area.length;
  const was = new Set(m.all().filter(h => h.terrain === 'mountain').map(h => key(h.col, h.row))), soft = mats.find(t => t !== 'mountain') || 'plains';
  for (const t of mats.sort((a, b) => (goals[b] || 0) - (goals[a] || 0))) {
    let st = p.custom ? p.custom[t].s : MORPH_STYLE[(p.morphology || {})[t] || 'blob']; if (p.custom && (st === 'ring' || st === 'walls' || st === 'edges')) continue; if (st === 'edges') st = 'ridges';
    for (let g = 0; g < 3; g++) { const less = want[t] - here(t); if (less < 2) break; layStyle(m, p, t, st, m.count(t) + Math.round(less), ok, new Set(), rng, less); }
  }
  for (const h of m.all()) { const k = key(h.col, h.row); if (h.terrain === 'mountain' && !was.has(k)) belt.set(k, { h, c: [h.col, h.row] }); }
  openWalls(m, belt, soft);
}

const HILLS_PER_PLAYER = 2, HILL_CARVE_BUDGET = 6;   // Dec 15 2026 (designer): 2 per player (was 4) - the interior keeps its own terrain
function carveHills(m, p, sep) {
  const target = Math.max((p.hills_per_player === undefined ? HILLS_PER_PLAYER : p.hills_per_player) * (p.players || 0),
    pocketsOn(m, p) ? (m.startZones || []).length + (p.players || 0) : 0);       // pocket starts: a Hill for each player beyond the starts
  const budget = p.hill_carve_budget === undefined ? (pocketsOn(m, p) ? 10 : HILL_CARVE_BUDGET) : p.hill_carve_budget;
  const block = zoneBlock(m.startZones);
  markHills(m, sep, zonePins(m.startZones), block);
  const hills = m.all().filter(h => h.tactical === 'hill').map(h => [h.col, h.row]);
  const carved = [];
  const cost = (c) => {
    const ns = m.nbrs(c);
    if (ns.length !== 6) return Infinity;
    let k = 0;
    for (const x of [m.get(c)].concat(ns)) {
      if (x.terrain === 'water' || block.has(key(x.col, x.row))) return Infinity;
      if (x.terrain === 'mountain') k += 3; else if (x.terrain !== 'plains') k += 1;
    }
    return k;
  };
  while (hills.length < target) {
    let best = null;
    for (const h of m.all()) {
      const c = [h.col, h.row], k = cost(c);
      if (k > budget) continue;
      let d = Infinity; for (const t of hills) { const x = dist(t, c); if (x < d) d = x; }
      if (d < sep) continue;
      if (!best || d > best.d || (d === best.d && k < best.k)) best = { c, d, k };
    }
    if (!best) break;
    for (const x of [best.c].concat(m.nbrs(best.c).map(n => [n.col, n.row]))) m.get(x).terrain = 'plains';
    hills.push(best.c); carved.push(best.c);
  }
  m.carvedHills = carved;
  return carved;
}
function hillPins(m) { return zonePins(m.startZones).concat(m.carvedHills || []); }

/* ── pipeline ───────────────────────────────────────────────────────────── */
function build(p, seed) {
  const rng = new RNG(seed);
  const m = new HexMap(p.width, p.height, 'plains', p.shape);
  m.reserved = new Set(); m.carved = new Set();
  const palette = p.palette, substrate = p.substrate;
  const buffers = new Set((p.buffers || []).map(b => b.slice().sort().join('|')));
  const tot = m.cells.size;

  m.borders = resolveBorders(p.border || 0, p.players, rng, p.width, p.height,
                             p.border_mirror || 'ns');
  borderWater(m, m.borders);
  if (p.custom && gulfOf(p)) { const k = Math.max(3, Math.round(p.custom.water.n / 100 * tot / (0.8 * m.width))); gulfOf(p).width = [k, k + 1]; }
  const cw = p.custom && p.custom.water, wet = cw ? Math.round(cw.n / 100 * tot) : 0;
  if (cw && cw.s === 'coast') stampCoast(m, wet, rng);
  m.rim = new Set(m.all().filter(h => h.terrain === 'water').map(h => key(h.col, h.row)));

  // seat keep-outs: water rims and a gulf mouth (the seat ring turns to miss them)
  const keep = [];
  for (const e of 'nsew') { const b = m.borders[e]; if (b && b[0] > 0) keep.push(edgeSpan(p.width, p.height, e, b[1], b[2])); }
  const gulf = (p.structure || {}).gulf;
  if (gulf) {
    const c = gulf.centre || [0.46, 0.54], half = Math.max.apply(null, gulf.width || [7, 8]) / 2;
    keep.push(edgeSpan(p.width, p.height, gulf.edge || 'w', Math.max(0, Math.floor(p.height * c[0] - half - 2)),
                       Math.min(p.height - 1, Math.floor(p.height * c[1] + half + 2))));
  }
  p._seat_keepout = keep;
  placeRegions(m, p, rng);
  m.settlement_range = p.settlement_range;

  const carve = Object.assign({}, p.carve);
  if (m.shape && p.middle && p.carve && p.carve.rivers) carve.rivers = p.carve.rivers.map(x => Math.round(x * Math.sqrt(tot / 500)));   // as many rivers for its size as the region's rectangle has
  if (cw && cw.s === 'rivers') { const k = Math.max(1, Math.round(wet / (1.15 * Math.max(m.width, m.height)))); carve.rivers = [k, k]; carve.river_temp = 1.0; }
  if (substrate === 'water') {
    pourSubstrate(m, 'water', m.reserved);
    const k = carve.islands ? rng.randint(carve.islands[0], carve.islands[1]) : 3;
    liftIslands(m, groupRegions(m, k), carve.island_size || [60, 90], rng,
                carve.islets || [0, 0], carve.land_target === undefined ? 0.55 : carve.land_target,
                carve.gap || [2, 4]);
  } else if (substrate !== 'plains') {
    pourSubstrate(m, substrate, m.reserved);
    const cr = carve.clearing_radius === undefined ? 1 : carve.clearing_radius;
    const w = carve.width || 1;
    for (const st of m.settlements) for (const s of st) carveClearing(m, s, cr);
    routeNetwork(m, m.centers.slice(), carve.routes || 0, w,
                 carve.temp === undefined ? 0.8 : carve.temp, rng);
    for (let i = 0; i < m.settlements.length; i++)
      for (const s of m.settlements[i]) carveRoute(m, s, m.centers[i], 1, 'plains', 0.5, rng);
    if (carve.mazes)
      carveMaze(m, rng.randint(carve.mazes[0], carve.mazes[1]), rng,
                carve.maze_temp === undefined ? 1.7 : carve.maze_temp,
                carve.junction_p === undefined ? 0.5 : carve.junction_p);
  }

  if (carve.rivers && substrate !== 'water') {
    carveRiver(m, rng.randint(carve.rivers[0], carve.rivers[1]), rng,
               carve.river_temp === undefined ? 1.9 : carve.river_temp);
    thinWater(m, m.rim);
  }

  const accentOver = substrate === 'water' ? 'plains' : substrate;
  const free = (h) => h && h.terrain === accentOver && !m.reserved.has(key(h.col, h.row));

  const pocket = pocketsOn(m, p), rimN = pocket ? rimShare(m, p) : 0, shareSum = Object.values(p.shares || {}).reduce((a, b) => a + b, 0) || 1;
  const inner = pocket ? (h) => free(h) && edgeDist(m, [h.col, h.row]) > 2 : free;   // pocket starts: the scattered patches go to the middle, the rim is filled later
  const shares = Object.entries(p.shares || {}).sort((a, b) => b[1] - a[1]);
  // pocket starts: the amounts are for the middle; what fills the edge comes on top
  const mix = pocket && p.middle ? p.middle : p.shares || {};       // a region's `middle` = what the inside of its shaped map is made of
  const goals = {}, midN = pocket ? m.all().filter(h => edgeDist(m, [h.col, h.row]) > 2).length * 0.85 : tot;
  for (const [t, share] of shares) if (t !== substrate && palette.indexOf(t) >= 0) goals[t] = Math.round((mix[t] === undefined ? share : mix[t]) * tot);
  const first = (t) => !pocket || t === 'water' ? goals[t] : Math.round(goals[t] * midN / tot);
  if (p.custom) {
    const g = {}; for (const t of Object.keys(goals)) if (t !== 'water') g[t] = first(t);
    if (cw && (cw.s === 'lakes' || cw.s === 'middle' || cw.s === 'channels')) { layStyle(m, p, 'water', cw.s, wet, inner, buffers, rng); thinWater(m, m.rim); }
    layStyles(m, p, g, free, inner, buffers, rng);
  } else for (const [terrain, share] of shares) {
    if (palette.indexOf(terrain) < 0 || terrain === substrate) continue;
    const morph = (p.morphology || {})[terrain] || 'blob';
    const target = first(terrain);
    if (morph === 'band') {
      const b = (p.band || {})[terrain] || ['e', 0.10, 0.35];
      stampBand(m, terrain, target, b[0], b[1], b[2], free, rng,
                b.length > 3 ? b[3] : 1.0);
    } else if (morph === 'channels') {
      const b = (p.band || {})[terrain] || ['e', 0, 0.5];
      stampBand(m, terrain, target, b[0], 1 / Math.max(m.width, m.height), b[2],
                free, rng, b.length > 3 ? b[3] : 1.0);
    } else if (morph === 'scatter') {
      const s = (p.scatter || {})[terrain] || [12, 1, 3, 3];
      stampScatter(m, terrain, s[0], s[1], s[2], s[3], free, rng,
                   s[4] || 0, s[5] || 5, s[6] || 0);
    } else if (morph === 'massif') {
      const ms = (p.massif || {})[terrain] || [5, 8, 14, 7, 4, 6];
      stampMassif(m, terrain, ms[0], ms[1], ms[2], ms[3], ms[4], ms[5], free, rng);
    } else if (morph === 'perimeter') {
      const pm = (p.perimeter || {})[terrain] || [4, [8, 16], [1, 2], [1, 6]];
      stampPerimeter(m, terrain, pm[0], pm[1], pm[2], pm[3], free, rng);
    } else if (morph === 'ridge') {
      const rd = (p.ridge || {})[terrain] || [1, 6, 10];
      stampRidge(m, terrain, rd[0], rd[1], rd[2], free, rng);
    } else if (morph === 'core') {
      const c = (p.core || {})[terrain] || [3, 3, 6, 0.5, 4];
      stampCore(m, terrain, c[0], c[1], c[2], c[3], c[4], target, free, rng);
    } else if (morph === 'fringe') {
      stampFringe(m, terrain, target, free, rng);
    } else {
      stampBlobs(m, terrain, target, inner, buffers, substrate, rng);
    }
  }

  /* Structural pass: these cut through the FINISHED terrain, because a lane
     or a seam only means something once there is terrain for it to cut. */
  const st = p.structure || {};
  if (st.gulf) stampGulf(m, rng, st.gulf, h => !m.reserved.has(key(h.col, h.row)));
  if (st.ring) stampRing(m, st.ring.terrain || 'mountain', st.ring.radius || 7,
                         st.ring.thickness || 2, st.ring.gaps || 3, rng,
                         h => !m.reserved.has(key(h.col, h.row)));
  if (st.compartments) {
    stampCompartments(m, rng, pocket ? Math.round(st.compartments.cells * Math.sqrt(tot / 500)) : st.compartments.cells, st.compartments.wall,
                      st.compartments.gate, st.compartments,
                      h => !m.reserved.has(key(h.col, h.row))
                        && (st.compartments.keep || []).indexOf(h.terrain) < 0);
    // a Voronoi seam is two hexes wide where cells meet obliquely, so a river
    // along one comes out as open water and breaks the one-hex-strait rule
    thinWater(m, m.rim || new Set());
  }
  if (st.dendritic) carveDendritic(m, rng, st.dendritic.depth,
                         st.dendritic.branches, st.dendritic.trunk, st.dendritic.decay);
  if (st.radial) carveRadial(m, rng, st.radial.hub_radius, st.radial.width, st.radial.temp);

  const scattered = Object.keys(p.morphology || {}).filter(t => p.morphology[t] === 'scatter');
  // a gulf's shore belts are coastlines, not clusters: the cull and the size cap leave them whole
  for (const s of Object.values((st.gulf || {}).shores || {})) scattered.push(s[0]);
  if ((st.gulf || {}).head) scattered.push(st.gulf.head[0]);
  if (p.custom) for (const t of Object.keys(p.custom)) if (p.custom[t].s !== 'patches') scattered.push(t);
  cullSmall(m, substrate, palette, scattered);
  capComponents(m, p.cluster_cap, substrate, palette, scattered);

  for (const st of m.settlements) for (const s of st) {
    const h = m.get(s);
    if (h.terrain === 'water' || h.terrain === 'mountain') h.terrain = 'plains';
  }

  if ((p.sea_crossing || 'base') !== 'shipyard') ensureConnectivity(m, rng);
  else for (const st of m.settlements) {
    const reach = reachable(m, st[0]);
    for (const s of st.slice(1))
      if (!reach.has(key(s[0], s[1]))) carveRoute(m, s, st[0], 1, 'plains', 0.6, rng);
  }
  ensureRegionMaterial(m, p);
  placeStartZones(m, p, rng);
  if (pocket) { const belt = pocketStarts(m, p, rng); fillMiddle(m, p, goals, belt, rng); }
  if (p.equal_starts) equalizeStarts(m, p);   // per map type, off unless the preset sets it: other maps generate exactly as before
  carveHills(m, p, p.hill_sep === undefined ? HILL_SEP : p.hill_sep);
  markHills(m, p.hill_sep === undefined ? HILL_SEP : p.hill_sep,
            hillPins(m), zoneBlock(m.startZones));
  resources(m, palette, Object.assign({}, RESOURCE_MIN, p.resource_min || {}));
  if (m.isleCliff && m.get(m.isleCliff).terrain === 'mountain') m.get(m.isleCliff).resource = 'quarry';   // the isle's citadel quarry
  return m;
}

function generateRegion(preset, over, attempts) {
  const p = Object.assign({}, PARAMS, preset, over || {});
  attempts = attempts || (SHAPES[p.shape] ? 24 : 12);
  p.settlement_range = rules().charter_min_range;   // ruling: generator spacing = CHARTER_MIN_RANGE
  let best = null, bestV = null;
  for (let k = 0; k < attempts; k++) {
    const m = build(p, (p.seed + k * 1009) >>> 0);
    const v = validate(m, p);
    if (!v.length) return { map: m, params: p, violations: [] };
    if (bestV === null || v.length < bestV.length) { best = m; bestV = v; }
  }
  return { map: best, params: p, violations: bestV };
}

/* ── export ─────────────────────────────────────────────────────────────── */
const FORMAT_VERSION = 1, GENERATOR_VERSION = '0.1.0';
const OFF = '.', T2C = { plains: 'p', forest: 'f', wetland: 'w', tundra: 't', mountain: 'm', water: '~' };

function exportMap(m, p, seed, violations) {
  const terrain = [];
  for (let c = 0; c < m.width; c++) {
    let s = '';
    for (let r = 0; r < m.height; r++) { const h = m.get([c, r]); s += h ? T2C[h.terrain] : OFF; }   // '.' = outside a shaped map
    terrain.push(s);
  }
  const res = {}, reg = {};
  for (const h of m.all()) {
    if (h.resource) res[h.col + ',' + h.row] = h.resource;
    if (h.region !== null) reg[h.col + ',' + h.row] = h.region;
  }
  const borders = {};
  for (const k of Object.keys(m.borders || {})) borders[k] = m.borders[k].slice();
  return Object.assign({ format: FORMAT_VERSION, generator: GENERATOR_VERSION,
    preset: p.name || '?', seed: seed, width: m.width, height: m.height,
    players: p.players, substrate: p.substrate, borders: borders,
    terrain: terrain, resources: res, regions: reg,
    settlements: m.settlements.map(r => r.map(s => s.slice())),
    centers: m.centers.map(c => c.slice()),
    settlement_range: m.settlement_range, climate: p.climate || 'temperate',
    start_zones: (m.startZones || []).map(z => Object.assign({ seat: z.seat, anchor: z.anchor.slice(),
      slide: z.slide || 0, range: z.range, hexes: z.hexes.map(c => c.slice()), towns: z.towns.map(c => c.slice()) }, z.corner ? { corner: true } : {})),
    hills: (m.carvedHills || []).map(c => c.slice()),
    violations: violations || [] }, p.custom_code ? { custom: p.custom_code } : {}, m.shape ? { shape: m.shape, centre: midOf(m) } : {});
}

const C2T = {}; for (const k of Object.keys(T2C)) C2T[T2C[k]] = k;

function importMap(data) {
  /* Rebuild a board from an exported grid. The GRID is what is restored, not
     the seed — a seed only reproduces a board against the build that made it,
     so re-running the generator would quietly hand back a different map.
     Hills are recomputed rather than stored, so they always agree with the
     terrain they sit on. */
  if (data.format !== FORMAT_VERSION)
    throw new Error('unsupported map format ' + data.format);
  const m = new HexMap(data.width, data.height, 'plains');
  if (SHAPES[data.shape]) m.shape = data.shape;
  data.terrain.forEach((col, c) => {
    for (let r = 0; r < col.length; r++) {
      if (col[r] === OFF) { m.cells.delete(key(c, r)); continue; }
      const t = C2T[col[r]];
      if (!t) throw new Error('unknown terrain code ' + col[r]);
      m.get([c, r]).terrain = t;
    }
  });
  for (const k of Object.keys(data.resources || {})) {
    const [c, r] = k.split(',').map(Number); m.get([c, r]).resource = data.resources[k];
  }
  for (const k of Object.keys(data.regions || {})) {
    const [c, r] = k.split(',').map(Number); m.get([c, r]).region = data.regions[k];
  }
  m.settlements = (data.settlements || []).map(g => g.map(x => x.slice()));
  m.centers = (data.centers || []).map(x => x.slice());
  m.settlement_range = data.settlement_range;
  m.borders = {};
  for (const k of Object.keys(data.borders || {})) m.borders[k] = data.borders[k].slice();
  m.startZones = (data.start_zones || []).map(z => Object.assign({ seat: z.seat, anchor: z.anchor.slice(),
    slide: z.slide || 0, range: z.range, hexes: z.hexes.map(c => c.slice()), towns: z.towns.map(c => c.slice()) }, z.corner ? { corner: true } : {}));
  m.carvedHills = (data.hills || []).map(c => c.slice());
  markHills(m, data.hill_sep === undefined ? HILL_SEP : data.hill_sep,
            hillPins(m), zoneBlock(m.startZones));
  return m;
}

root.RenownGen = { customCode, customSpec, customRegion, stylesFor, CUSTOM_TERRAINS: Object.keys(CUSTOM_CODE), SHAPES: Object.keys(SHAPES), RNG, HexMap, edgeDist, midOf, dist, key, generateRegion, exportMap, importMap,
  validate, markHills, carveHills, PARAMS, RESOURCE_MIN, MATERIAL_TERRAINS,
  seatAnchors, setupFits, rules, zoneOverlaySVG, zoneCount, START_ZONE_RANGE, START_TOWNS, START_FOOTPRINT };

})(typeof module !== 'undefined' && module.exports ? module.exports : (typeof window !== 'undefined' ? window : globalThis));
