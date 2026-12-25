"""combat_report.py: is combat balanced, asked as the choices a player makes.

    python Combatv4/combat_report.py run  [--runs 400] [--workers 5]     -> lab_out/combat/<part>.json
    python Combatv4/combat_report.py html [--sim lab_out/sim/<TAG>]       -> lab_out/combat/report.html

Needs the board game version (RENOWN_GAME=boardgame). Every number is a win chance: a win counts 1, a Battle
with no winner counts 1/2, and every pairing is fought from both sides (attacker and defender). Both sides play their equilibrium
Tactics (optimal_play.py). Fights are in Open Field (Ranged Weapons Strike +1) unless a table says otherwise.

  stages    every weapon set one tier of gear offers, played against every other: the equilibrium mix, what each set costs to pick, and
            what it answers best. Averaged over Levies, Warriors and Men-at-Arms, with and without Parry.
  steps     the best a stage can do against the best the stage below can do, and which part of the kit (weapon, Shield, armour) does it.
  upgrades  one Holding's effect, one Retinue step or one piece of gear given to one of two identical armies.
  paths     the army each Monument path (5 Holdings) fields against every other path's army; then with a second path (10 Holdings).
  shape     length, losses and where casualties come from. tactics: what playing Tactics well is worth.
"""
import sys, os, json, time, argparse, itertools, collections as C
HERE = os.path.dirname(os.path.abspath(__file__)); CE = os.path.dirname(HERE)
for p in (os.path.join(CE, "references"), CE, HERE, os.path.join(HERE, "shims")):
    sys.path.insert(0, p)
os.environ.setdefault("RENOWN_NO_FALL_BACK", "1")
import numpy as np
import ce_paths
import renown_data as rd, loadouts as L, batch_engine as B
from concurrent.futures import ProcessPoolExecutor
from scipy.optimize import linprog

OUT = os.environ.get("RENOWN_COMBAT_OUT") or os.path.join(CE, "lab_out", "combat")   # a trial writes to its own folder
OPEN = "Ranged Strike +1"     # TACTICAL_TERRAIN["Open Field"]
D = rd.display
STAGES = ["Cast", "Wrought", "Forged", "Crafted"]
TI = {t: i for i, t in enumerate(["Crude"] + STAGES)}; TI[None] = 0
RETS = ["Levy", "Man-at-Arms", "Sergeant"]


# ---- armies ----------------------------------------------------------------------------------------------------------------------
def army(kit, ret="Sergeant", tags=(), open_field=True):
    w, s, a, r, w2, pair = (tuple(kit) + (None,) * 6)[:6]
    t = set(tags)
    if open_field: t = t - {OPEN} | {"Ranged Strike +2"} if OPEN in t else t | {OPEN}   # a Holding's bonus and Open Field's add up, as on the board
    if rd.PROOF and a == "Full Plate": t |= {rd.ARTICULATED}   # Full Plate only comes with Court Armoury, whose Proof 8 it always has
    if pair: t |= {rd.FLORENTINE, rd.DUAL_WIELD}
    if w2: t |= {rd.GUIGE_STRAP}
    return L.Loadout(name=str(kit), retinue=ret, weapon=w, shield=s, armor=a, ranged=r, weapon_2h=w2, has_tiltyard=False, size=25,
                     extra_tags=frozenset(t), upkeep_per_retinue=0, playstyle=None, tiltyard_mastery=True, pursuits=frozenset(),
                     military_pursuit_count=0, domain_count=0)

def kit_name(k):
    w, s, a, r, w2, pair = (tuple(k) + (None,) * 6)[:6]
    base = D(rd_1h(w)) if w != "Farm Tools" or not r else None
    hand = " (2H)" if w in rd.WEAPON_2H_PROFILES else ""
    return " + ".join(x for x in (D(r) if r else None, (("2 x " if pair else "") + base + hand) if base else None, D(s) if s else None, D(w2) if w2 else None) if x)

def rd_1h(w):
    return next((k for k, v in rd.WEAPONS.items() if v.get("profile_2h") == w), w)

def notes_ok(w, s, r):
    n = rd.WEAPONS[w].get("note", "")
    return not (s == "Tower Shield" and "no Tower Shield" in n) and not (r and "anged" in n)

def options(stage, shields=None):
    """Every weapon set unlocked at a stage: weapons up to its tier, Shields up to `shields` (default the same tier)."""
    n, m = TI[stage], TI[shields or stage]
    sh = [None] + [s for s in rd.SHIELDS if s and TI[rd.SHIELDS[s]["tier"]] <= m]
    out = [("Farm Tools", None)]
    for w, v in rd.WEAPONS.items():
        if w == "Farm Tools" or w in rd.WEAPON_2H_PROFILES or w in rd.CAVALRY_WEAPONS or TI[v["tier"]] > n: continue
        if "2H" in v["tags"]: out.append((w, None)); continue
        for s in sh:
            if notes_ok(w, s, None): out.append(((v.get("profile_2h") or w) if s is None else w, s))
    return [k + (None,) for k in out]
RNG = [("Farm Tools", None, r) for r, v in rd.RANGED.items() if rd.ONE_SHOT not in v["tags"]] + [(w, "Kite Shield", None) for w in rd.CAVALRY_WEAPONS]   # Ranged and Cavalry Weapons have no tier: stages() fights them against each tier's melee mix

ARMOR = {"Cast": "Leather", "Wrought": "Chainmail", "Forged": "Cuirass", "Crafted": "Full Plate"}
STAGE_ARMOR = dict(ARMOR, Crafted="Cuirass")   # Dec 23 2026: Tempered weapons come from Advanced Blast Furnace, with Forged armor and Shields; Full Plate and the Heater Shield only from Court Armoury
STAGE_SHIELD = {"Crafted": "Forged"}
def dress(k, a): return (k[0], k[1], a, k[2])


# ---- fights ----------------------------------------------------------------------------------------------------------------------
UNIFORM_B = {"on": None}
def _patch(kind):
    """Side B stops playing its equilibrium: 'random' = every Tactic it may play equally often, or the name of one Tactic, always."""
    import optimal_play as op
    if not hasattr(op, "_wfs"): op._wfs = op.weights_for_slots
    def f(pre, seizes, first, n_runs):
        a, b = op._wfs(pre, seizes, first, n_runs); b = np.array(b, dtype=float); w = np.zeros_like(b)
        if kind == "random": w[:, :6] = 1.0 / 6
        else: w[:, rd.TACTICS.index(kind)] = 1.0
        return a, w
    op.weights_for_slots = f if kind else op._wfs

COLS = ("avg_a_rem", "avg_b_rem", "avg_skirm", "avg_a_killed_combat", "avg_b_killed_combat", "avg_a_killed_shake", "avg_b_killed_shake",
        "avg_a_killed_waver", "avg_b_killed_waver", "avg_a_killed_rout", "avg_b_killed_rout")
ENDS = {"rout": ("a_wipe_rout", "b_wipe_rout"), "strikes": ("a_wipe_combat", "b_wipe_combat"), "morale": ("a_wipe_shake", "b_wipe_shake", "a_wipe_waver", "b_wipe_waver")}   # how a beaten side left the field
def _work(job):
    pairs, runs, seed, patch = job
    _patch(patch)
    r = B._batch_block_worker((pairs, runs, seed, "optimal")); _patch(None)
    a, b = np.asarray(r["a_wins"], float), np.asarray(r["b_wins"], float)
    t = np.zeros((len(pairs), 7)); np.add.at(t, (np.repeat(np.arange(len(pairs)), runs), np.asarray(r["a_tac0"], int)), 1)
    return a, b, {**{k: np.asarray(r[k], float) for k in COLS}, **{"end_" + k: sum(np.asarray(r[c], float) for c in v) / runs for k, v in ENDS.items()}}, t / runs

class Lab:
    def __init__(self, workers, runs): self.ex = ProcessPoolExecutor(workers); self.runs = runs; self.n = 0; self.seed = 0
    def fight(self, pairs, runs=None, patch=None, both=True):
        """Win chance of the first army of each pair, over both seats. Returns (p, extras of the first seating)."""
        runs = runs or self.runs; half = max(1, runs // 2) if both else runs; block = max(20, 60000 // half)
        P = [pairs] + ([[(y, x) for x, y in pairs]] if both and not patch else []); jobs = []
        for q in P:
            for i in range(0, len(q), block): self.seed += 1; jobs.append((q[i:i + block], half if len(P) > 1 else runs, 5000 + self.seed, patch))
        R = list(self.ex.map(_work, jobs)); m = (len(pairs) + block - 1) // block; h = jobs[0][1]; self.n += h * len(pairs) * len(P)
        cat = lambda rs, i: np.concatenate([r[i] for r in rs]); one = R[:m]
        p = (cat(one, 0) + .5 * (h - cat(one, 0) - cat(one, 1))) / h
        if len(P) > 1:
            two = R[m:]; p = (p + 1 - (cat(two, 0) + .5 * (h - cat(two, 0) - cat(two, 1))) / h) / 2
        ex = {k: np.concatenate([r[2][k] for r in one]) for k in one[0][2]}; ex["tac"] = np.concatenate([r[3] for r in one])
        ex["draw"] = 1 - (cat(one, 0) + cat(one, 1)) / h
        return p, ex
    def matrix(self, X, runs=None):
        """Every army of X against every other: a full antisymmetric win matrix (diagonal 1/2)."""
        ij = list(itertools.combinations(range(len(X)), 2)); p, ex = self.fight([(X[i], X[j]) for i, j in ij], runs)
        M = np.full((len(X), len(X)), .5)
        for (i, j), v in zip(ij, p): M[i, j] = v; M[j, i] = 1 - v
        return M, (ij, ex)
    def cross(self, X, Y, runs=None):
        p, _ = self.fight([(x, y) for x in X for y in Y], runs); return p.reshape(len(X), len(Y))


# ---- the game of choosing --------------------------------------------------------------------------------------------------------
def solve(M):
    """Equilibrium of the zero-sum game 'choose a row / choose a column': (row mix, column mix, value)."""
    n, m = M.shape
    r = linprog(np.r_[np.zeros(n), -1], A_ub=np.c_[-M.T, np.ones(m)], b_ub=np.zeros(m), A_eq=[np.r_[np.ones(n), 0]], b_eq=[1], bounds=[(0, 1)] * n + [(0, 1)], method="highs")
    p = np.clip(r.x[:n], 0, 1); q = np.clip(-r.ineqlin.marginals, 0, 1); return p / p.sum(), q / max(q.sum(), 1e-9), r.x[-1]

def mix(M, runs, draws=200, seed=1):
    """Equilibrium shares averaged over `draws` re-draws of M's sampling error (a single solve jumps between near-equal options)."""
    rng = np.random.default_rng(seed); n = len(M); P = np.zeros(n); se = np.sqrt(np.clip(M * (1 - M), .01, None) / runs)
    for _ in range(draws):
        E = np.triu(rng.normal(size=M.shape) * se, 1); P += solve(M + E - E.T)[0]
    return P / draws


# ---- the tables ------------------------------------------------------------------------------------------------------------------
def stages(lab):
    out = {}
    for st in STAGES:
        K = options(st, STAGE_SHIELD.get(st, st)); ctx = [(r, t) for r in RETS for t in ((), (rd.PARRY,))]; Ms = []; EX = []
        for r, t in ctx:
            M, x = lab.matrix([army(dress(k, STAGE_ARMOR[st]), r, t) for k in K]); Ms.append(M); EX.append(x)
        M = np.mean(Ms, 0); runs = lab.runs * len(ctx); p = mix(M, runs); vs = M @ p
        nb = np.bincount(np.argmax(M, 0), minlength=len(K))
        per = [m @ solve(m)[0] for m in Ms]                                      # each option against that setting's own mix
        off, _ = lab.matrix([army(dress(k, STAGE_ARMOR[st]), "Sergeant", (rd.PARRY,), False) for k in K]); po = solve(off)[0]
        foes = lambda fl: np.mean([lab.cross([army(dress(q, STAGE_ARMOR[st]), r, t, fl) for q in RNG], [army(dress(k, STAGE_ARMOR[st]), r, t, fl) for k in K]) for r, t in ctx], 0) @ p
        rng = {fl: foes(fl) for fl in (True, False)}                             # on Open Field, and elsewhere
        ij, ex = EX[-1]; w = np.array([p[i] * p[j] for i, j in ij]) + 1e-9; w /= w.sum()        # Men-at-Arms with Parry, weighted by the mix
        av = lambda k: float((ex[k] * w).sum())
        kill = {k: av(f"avg_a_killed_{k}") + av(f"avg_b_killed_{k}") for k in ("combat", "shake", "waver", "rout")}
        out[st] = {"ranged": [{"kit": kit_name(dress(q, None)), "field": float(rng[True][i]), "off": float(rng[False][i])} for i, q in enumerate(RNG)], "options": [{"kit": kit_name(dress(k, None)), "raw": k, "tier": max(TI[rd.WEAPONS[rd_1h(k[0])]["tier"]] if not k[2] else TI["Crafted" if k[2] == "Arquebus" else rd.RANGED[k[2]]["tier"]], TI[rd.SHIELDS[k[1]]["tier"]] if k[1] else 0),
                                "share": float(p[i]), "cost": float(.5 - vs[i]), "best": int(nb[i]), "worst": float(max(.5 - v[i] for v in per)), "bestcost": float(min(.5 - v[i] for v in per)),
                                "off": float(.5 - (off @ po)[i]), "avg": float(M[i].mean())} for i, k in enumerate(K)],
                   "M": M.round(4).tolist(), "choices": float(np.exp(-(p[p > 0] * np.log(p[p > 0])).sum())),
                   "shape": {"skirmishes": av("avg_skirm"), "left": (av("avg_a_rem") + av("avg_b_rem")) / max(1e-9, 1 - av("draw")), "draw": av("draw"), **kill}}
    return out

def steps(lab, S):
    """Only the sets within 8 points of their stage's mix are fought (the rest can't carry a stage), so a step takes seconds, not minutes."""
    out = []; good = {tuple(o["raw"]) for st in STAGES for o in S[st]["options"] if o["cost"] < .08} | {("Farm Tools", None, None)} | {k for k in options("Crafted") if k[1] and rd.SHIELDS[k[1]]["tier"] == "Crafted"}
    val = lambda A, B_, ctx: float(np.mean([solve(lab.cross([army(k, r, t) for k in A], [army(k, r, t) for k in B_]))[2] for r, t in ctx]))
    ctx = [(r, (rd.PARRY,)) for r in RETS]; order = ["Crude"] + STAGES
    arm = dict(ARMOR, Crude="Gambeson")
    for lo, hi in zip(order, order[1:]):
        O = lambda w, s, a: [dress(k, arm[a]) for k in options(w, s) if k in good]
        base = O(lo, lo, lo)
        out.append({"from": lo, "to": hi, "all": val(O(hi, hi, hi), base, ctx), "weapon": val(O(hi, lo, lo), base, ctx), "shield": val(O(lo, hi, lo), base, ctx), "armor": val(O(lo, lo, hi), base, ctx)})
    return out

def upgrades(lab):
    """One upgrade given to one of two identical armies: the points of win chance over 50%."""
    bases = [("Arming Sword", "Kite Shield", "Chainmail", None), ("Halberd", None, "Chainmail", None), ("Spears", None, "Leather", None), ("Bastard Sword", "Kite Shield", "Cuirass", None)]
    ctx = [(r, (rd.PARRY,)) for r in ("Man-at-Arms", "Sergeant")]
    rows = []
    def add(name, kind, f):
        ps = [];
        for k in bases:
            for r, t in ctx:
                y = f(k, r, t)
                if y: ps.append((army(*y), army(k, r, t)))
        rows.append((name, kind, ps))
    seen = set()
    for h, v in sorted(L._SIM.items()):
        if rd.NODES.get(h, {}).get("deprecated"): continue
        P = {h}; tg = L.compute_pursuit_cost(P)[2] - L.compute_pursuit_cost(set())[2]
        own = {t for x in v["tags"] for t in [x] if not x.startswith(L._INFO_PREFIX) and x not in L._INFO_EXACT}
        if not own: continue
        dom = L.compute_pursuit_cost(P)[1]; tg = {t for t in tg if t not in L.standing_tags(dom) or t in own} - {rd.GUIGE_STRAP, rd.FLORENTINE, "dual-equip"}
        if not tg: continue
        def f(k, r, t, tg=tg):
            x = set(t)
            for q in tg:
                m = L._BONUS_TOKEN.match(q); same = next((z for z in x if m and L._BONUS_TOKEN.match(z) and L._BONUS_TOKEN.match(z).group(1) == m.group(1)), None)
                if same: x.discard(same); x.add(f"{m.group(1)} +{int(m.group(2)) + int(L._BONUS_TOKEN.match(same).group(2))}")
                else: x.add(q)
            return k, r, tuple(x)
        add(D(h), "Holding", f); rows[-1] = rows[-1] + (", ".join(sorted(tg)),)
    add("Halberd carried beside the Shield (Guige Strap)", "Carry", lambda k, r, t: ((k[0], k[1], k[2], None, "Halberd"), r, t) if k[1] and "profile_2h" not in rd.WEAPONS[k[0]] else None)
    add("Longbow carried beside it (Ranger)", "Carry", lambda k, r, t: ((k[0], k[1], k[2], "Longbow"), r, t))
    add("Throwing Spear carried beside it (Ranger)", "Carry", lambda k, r, t: ((k[0], k[1], k[2], "Pilum"), r, t))
    add("Attack with the Hill", "Ground", lambda k, r, t: (k, r, t + ("Init +1",)))
    for a, b in (("Man-at-Arms", "Marines"), ("Man-at-Arms", "Knight Templar"), ("Man-at-Arms", "Sergeant"), ("Levy", "Man-at-Arms")):
        ps = [(army(k, b, (rd.PARRY,)), army(k, a, (rd.PARRY,))) for k in bases]; rows.append((f"{D(b)} instead of {D(a)}", "Retinue", ps))
    for d_, lvl in (("Prowess", 3), ("Prowess", 6), ("Prowess", 10), ("Cunning", 3), ("Cunning", 6), ("Cunning", 10)):
        now = L.standing_tags({d_: lvl}); 
        if not now: continue
        ps = [(army(k, r, tuple(now)), army(k, r, ())) for k in bases for r, _ in ctx]; rows.append((f"{ {3: 'Rising', 6: 'Established', 10: 'Sovereign'}[lvl]} {d_}", "Standing", ps, ", ".join(sorted(now))))
    # keywords that only answer something: the same test against an army that has it (both sides have it, one has the answer)
    def answer(name, mine, foe, note, bs=bases):
        rows.append((name, "Answer", [(army(k, r, t + (mine,) + (() if foe is None else foe)), army(k, r, t + (() if foe is None else foe))) for k in bs for r, t in ctx], note))
    answer("Master Workshop against Recover 8", "Serrated", ("Recover 8",), "Serrated")
    answer("Hospitaller with Recover 8", rd.ENDURING, ("Recover 8",), "Enduring")
    answer("Court Armoury against Cleave", rd.CLEAVE_GUARD, (rd.CLEAVE,), "Immune Cleave with a Shield", [b for b in bases if b[1]])
    answer("Gilded Foundry against War Hammers", rd.GUSSETED, (), rd.GUSSETED, [("War Hammer", None, a, None) for a in ("Chainmail", "Cuirass")])
    flat = [p for r in rows for p in r[2]]; v, _ = lab.fight(flat, lab.runs * 4); out, i = [], 0
    for r in rows:
        n = len(r[2]); x = v[i:i + n]; i += n
        if n: out.append({"name": r[0], "kind": r[1], "gain": float(x.mean() - .5), "lo": float(x.min() - .5), "hi": float(x.max() - .5), "tags": r[3] if len(r) > 3 else ""})
    return sorted(out, key=lambda r: -r["gain"])

def build(P):
    """(armies a Holding set can field: one per weapon set, in its best Retinue and armour; the kit names)."""
    ret = L.derive_retinue_from_pursuits(P); tags = L.compute_pursuit_cost(P)[2]
    eng = {t for t in tags if not str(t).startswith(L._INFO_PREFIX) and t not in L._INFO_EXACT and t not in (rd.GUIGE_STRAP, rd.FLORENTINE)}
    K = [k for k in dict.fromkeys(L.named_gear_kits(P))]
    return ret, K, [army(k, ret, eng) for k in K], eng

def paths(lab, second_runs=60):
    mons = sorted(m for m in L._POOL_MONUMENTS if not rd.NODES.get(m, {}).get("deprecated")); groups = C.OrderedDict()
    for m in mons:                                                                             # paths that field the same army are one row
        P = frozenset(L.prereq_closure({m})); ret, K, A, eng = build(P); groups.setdefault((ret, tuple(K), frozenset(eng)), []).append((m, P))
    G = list(groups.items()); arm = [build(g[1][0][1]) for g in G]; n = len(G); V = np.full((n, n), .5)
    flat, at = [], []
    for i, j in itertools.combinations(range(n), 2):
        at.append((i, j, len(flat))); flat += [(x, y) for x in arm[i][2] for y in arm[j][2]]
    p, _ = lab.fight(flat); use = [C.Counter() for _ in G]
    for i, j, o in at:
        a, b = len(arm[i][2]), len(arm[j][2]); r, c, v = solve(p[o:o + a * b].reshape(a, b)); V[i, j] = v; V[j, i] = 1 - v
        for k, x in zip(arm[i][1], r): use[i][k] += x
        for k, x in zip(arm[j][1], c): use[j][k] += x
    weight = np.array([len(g[1]) for g in G], float)
    rows = [{"names": [D(m) for m, _ in g[1]], "retinue": D(g[0][0]), "kit": kit_name(use[i].most_common(1)[0][0]), "armor": D(arm[i][1][0][2]), "tags": sorted(g[0][2]),
             "avg": float((V[i] * weight).sum() - .5) / (weight.sum() - 1), "beats": int(sum(weight[j] for j in range(n) if V[i, j] > .55)), "of": int(weight.sum() - weight[i])} for i, g in enumerate(G)]
    for i, r in enumerate(rows):
        w = weight.copy(); w[i] -= 1; r["avg"] = float((V[i] * w).sum() / w.sum())
    # two paths: every pair of Monuments whose Domain Points fit in 24 turns, against a fixed panel of such pairs
    single = {m: P for g in G for m, P in g[1]}; pairs = []; seen = {}
    for a, b in itertools.combinations(mons, 2):
        Q = frozenset(single[a] | single[b]); dom = L.compute_pursuit_cost(Q)[1]
        if L.domain_spend(dom) > 24 or not L._pursuit_set_is_valid(set(Q)): continue
        pairs.append((a, b, Q))
    B2 = [build(Q) for *_, Q in pairs]; rng = np.random.default_rng(4); panel_i = rng.choice(len(pairs), 20, replace=False)
    ref = [army(k, "Man-at-Arms", (rd.PARRY,)) for k in (("Arming Sword", "Kite Shield", "Chainmail", None), ("Halberd", None, "Chainmail", None), ("Bastard Sword", "Kite Shield", "Cuirass", None), ("Farm Tools", None, "Chainmail", "Longbow"))]
    flat = [(x, y) for b in B2 for x in b[2] for y in ref]; p, _ = lab.fight(flat, second_runs); o, keep = 0, []
    for b in B2:
        q = p[o:o + len(b[2]) * len(ref)].reshape(len(b[2]), len(ref)); o += q.size; top = list(dict.fromkeys([int(np.argmax(q.mean(1)))] + [int(x) for x in np.argmax(q, 0)]))[:3]; keep.append([b[2][i] for i in top])
    flat, at = [], []
    for i in range(len(pairs)):
        for j in panel_i:
            if i != j: at.append((i, j, len(flat))); flat += [(x, y) for x in keep[i] for y in keep[j]]
    p, _ = lab.fight(flat, second_runs); val = C.defaultdict(list)
    for i, j, o in at: a, b = len(keep[i]), len(keep[j]); val[i].append(solve(p[o:o + a * b].reshape(a, b))[2])
    s = np.array([np.mean(val[i]) for i in range(len(pairs))])
    two = [{"a": D(a), "b": D(b), "n": len(Q), "avg": float(s[i])} for i, (a, b, Q) in enumerate(pairs)]
    part = {D(m): {"avg": float(np.mean([s[i] for i, q in enumerate(pairs) if m in q[:2]])), "best": max(((float(s[i]), D(q[1] if q[0] == m else q[0])) for i, q in enumerate(pairs) if m in q[:2]), default=None)} for m in mons if any(m in q[:2] for q in pairs)}
    return {"rows": rows, "V": V.round(4).tolist(), "two": sorted(two, key=lambda r: -r["avg"]), "partner": part}

def top_melee(lab, S, st, n=4):
    """The melee sets good play brings at a stage and their weights (the Arquebus and bows are left out: they'd be most of the late mixes)."""
    o = [x for x in S[st]["options"] if not x["raw"][2]]; at = [S[st]["options"].index(x) for x in o]
    p = mix(np.array(S[st]["M"])[np.ix_(at, at)], lab.runs * 6); idx = [i for i in np.argsort(-p)[:n] if p[i] > .02]
    return [tuple(o[i]["raw"]) for i in idx], p[idx] / p[idx].sum()

def fatigue_clock(ret):
    """The Skirmish at whose end Fatigue alone Routs an army of this Retinue."""
    r = rd.RETINUES[ret]; return r["endurance"] - 1 + int(np.ceil((B.vc.ROUT_THR - r["shaking"]) / rd.FATIGUE_MORALE))

def shape(lab, S):
    rows = []
    for st in STAGES:
        K, w = top_melee(lab, S, st); ww = np.outer(w, w).ravel()
        for r in rd.RETINUES:
            A = [army(dress(k, STAGE_ARMOR[st]), r, (rd.PARRY,)) for k in K]; _, ex = lab.fight([(x, y) for x in A for y in A], lab.runs * 2); av = lambda k: float((ex[k] * ww).sum())
            kill = {k: av(f"avg_a_killed_{k}") + av(f"avg_b_killed_{k}") for k in ("combat", "shake", "waver", "rout")}
            rows.append({"stage": st, "ret": D(r), "clock": fatigue_clock(r), "draw": av("draw"), "skirmishes": av("avg_skirm"), "strikes": kill["combat"] / sum(kill.values()), "ends": {k: av("end_" + k) / sum(av("end_" + q) for q in ENDS) for k in ENDS}, "left": (av("avg_a_rem") + av("avg_b_rem")) / max(1e-9, 1 - av("draw"))})
    return rows

def tactics(lab, S):
    out = []
    for st in STAGES:
        K, w = top_melee(lab, S, st)
        A = [army(dress(tuple(k), STAGE_ARMOR[st]), "Sergeant", (rd.PARRY,)) for k in K]; pr = [(x, y) for x in A for y in A]; ww = np.outer(w, w).ravel(); r = {}
        for nm in ["random"] + rd.TACTICS[:6]: r[nm] = float((lab.fight(pr, lab.runs * 4, nm)[0] * ww).sum())
        see = [(army(dress(tuple(k), STAGE_ARMOR[st]), "Sergeant", (rd.PARRY, "Outrider: every")), y) for k in K for y in A]; r["see"] = float((lab.fight(see, lab.runs * 4)[0] * ww).sum())
        _, ex = lab.fight(pr, lab.runs * 4); r["mix"] = dict(zip(rd.TACTICS, (ex["tac"] * ww[:, None]).sum(0).round(4).tolist())); r["stage"] = st; out.append(r)
    return out

def run(a):
    if not getattr(rd, "TIER_GEAR", False): raise SystemExit("combat_report needs RENOWN_GAME=boardgame")
    os.makedirs(OUT, exist_ok=True); R = {}; g = os.path.join(OUT, "stages.json")        # one file per part, so parts can run at the same time (--only)
    if a.only and os.path.exists(g): R["stages"] = json.load(open(g, encoding="utf-8"))["stages"]
    lab = Lab(a.workers, a.runs)
    for k in ("stages", "steps", "upgrades", "paths", "shape", "tactics"):
        if a.only and k not in a.only.split(","): continue
        t = time.time(); n = lab.n; R[k] = globals()[k](lab, R["stages"]) if k in ("steps", "shape", "tactics") else globals()[k](lab)
        print(f"{k}: {lab.n - n:,} battles, {time.time() - t:.0f}s", flush=True); R.setdefault("battles", {})[k] = lab.n - n; R["runs"] = a.runs
        json.dump({"runs": a.runs, "n": R["battles"][k], k: R[k]}, open(os.path.join(OUT, k + ".json"), "w", encoding="utf-8"), ensure_ascii=False)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("what", choices=["run", "html"]); ap.add_argument("--runs", type=int, default=400); ap.add_argument("--workers", type=int, default=5)
    ap.add_argument("--only"); ap.add_argument("--sim"); a = ap.parse_args()
    if a.what == "run": run(a)
    else:
        import combat_report_html; combat_report_html.write(a)
