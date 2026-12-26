"""Learn the Trained AI's weights from --learn runs (sim_runner.js) and compare AIs from --variants runs.

  python Simulator/learn.py fit  RUN [RUN ...] [--center old.json] [--out new.json] [--step 1.0]
  python Simulator/learn.py test RUN

fit   Every seat played its own random weights. Each seat's result (its Renown less the mean of its rivals', and whether it won) is
      regressed on its weights, with its culture x table size taken out. An effect is shrunk toward 0 by how much of the spread
      between weights is noise (empirical Bayes), and the new centre moves along what is left: a weight whose effect is lost in the
      noise barely moves.
test  Seats of two or more named AIs met at the same tables. Win rate and Renown margin per AI, culture x table size taken out.
"""
import argparse, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); CE = os.path.dirname(HERE)


def load(runs):
    rows = []
    for r in runs:
        f = r if r.endswith(".jsonl") else os.path.join(CE, "lab_out", "sim", r, "games.jsonl")
        for ln in open(f, encoding="utf8"):
            try: g = json.loads(ln)
            except ValueError: continue
            c, fin, n = g["cfg"], g["final"], g["cfg"]["players"]
            ed = [x["edicts"] for x in fin]; W = set(g.get("winners") or [g.get("winner")]); won = [x["pid"] in W for x in fin]
            for i, x in enumerate(fin):
                rows.append(dict(run=r, game=(r, c["game"]), n=n, cul=c["cultures"][i], tw=(c.get("tw") or [None] * n)[i],
                                 var=(c.get("variant") or [""] * n)[i], edicts=ed[i], margin=ed[i] - (sum(ed) - ed[i]) / (n - 1),
                                 win=won[i] / max(1, sum(won)), base=1 / n))
    return rows


def resid(rows, y):
    """y less its culture x table-size mean, shrunk to culture + table size when a cell is small"""
    y = np.asarray(y, float); X = []
    cul = sorted({r["cul"] for r in rows}); ns = sorted({r["n"] for r in rows})
    for r in rows: X.append([r["cul"] == c for c in cul] + [r["n"] == n for n in ns[1:]])
    X = np.array(X, float); b, *_ = np.linalg.lstsq(X, y, rcond=None); return y - X @ b


def outcome(rows):
    m, w = resid(rows, [r["margin"] for r in rows]), resid(rows, [r["win"] - r["base"] for r in rows])
    return m, w, 0.5 * m / m.std() + 0.5 * w / w.std()


def ols(X, y):
    X = np.column_stack([np.ones(len(X)), X]); XtX = np.linalg.pinv(X.T @ X); b = XtX @ X.T @ y
    e = y - X @ b; s2 = e @ e / (len(y) - X.shape[1]); return b[1:], np.sqrt(s2 * np.diag(XtX))[1:]


def fit(a):
    rows = [r for r in load(a.runs) if r["tw"]]; K = [k for k in rows[0]["tw"] if len({r["tw"].get(k, 0) for r in rows}) > 1]; cen = json.load(open(a.center)) if a.center else {}
    T = np.array([[r["tw"].get(k, 0) for k in K] for r in rows], float); sd = T.std(0); Z = (T - T.mean(0)) / sd
    m, w, y = outcome(rows); y = y / y.std()
    b, se = ols(Z, y); tau2 = max(0.0, float(np.mean(b ** 2 - se ** 2))); sh = tau2 / (tau2 + se ** 2); post = b * sh
    bw, sw = ols(Z, w); bm, sm = ols(Z, m)
    print(f"{len(rows)} seats, {len(set(r['game'] for r in rows))} games, {len(K)} weights; spread that is signal: {sh.mean():.0%}; "
          f"chi2/df {np.mean((b / se) ** 2):.2f} (1 = all noise)")
    new = dict(cen)   # weights the run held still (--learn-keys) keep their old value
    for i, k in enumerate(K):
        d = a.step * float(np.clip(post[i] / se[i], -1.5, 1.5)); new[k] = round(float(cen.get(k, 0)) + d * sd[i], 4)
    print(f"{'weight':<11}{'effect':>8}{'z':>7}{'win pts/sd':>12}{'Renown/sd':>11}{'old':>8}{'new':>8}")
    for i in sorted(range(len(K)), key=lambda i: -abs(b[i] / se[i])):
        k = K[i]; print(f"{k:<11}{b[i]:>8.3f}{b[i] / se[i]:>7.1f}{100 * bw[i]:>12.1f}{bm[i]:>11.2f}{cen.get(k, 0):>8.2f}{new[k]:>8.2f}")
    if a.out: json.dump(new, open(a.out, "w"), indent=1); print("->", a.out)


def test(a):
    rows = load(a.runs); m, w, _ = outcome(rows); names = sorted({r["var"] for r in rows}); G = {}
    for i, r in enumerate(rows): G.setdefault(r["game"], []).append(i)
    print(f"{len(rows)} seats, {len(G)} games"); rng = np.random.default_rng(1); keys = list(G)
    ix = {v: np.array([r["var"] == v for r in rows]) for v in names}
    boot = {v: [] for v in names}
    for _ in range(1000):
        s = np.concatenate([G[keys[j]] for j in rng.integers(len(keys), size=len(keys))])
        for v in names: q = s[ix[v][s]]; boot[v].append((w[q].mean(), m[q].mean()))
    for v in names:
        B = np.array(boot[v]); q = ix[v]; raw = np.mean([r["win"] for r in rows if r["var"] == v]); base = np.mean([r["base"] for r in rows if r["var"] == v])
        print(f"{v:<18} seats {q.sum():>5}  wins {raw:.1%} (even share {base:.1%})  adjusted {100 * w[q].mean():+.1f} pts ± {196 * B[:, 0].std():.1f}   Renown margin {m[q].mean():+.2f} ± {1.96 * B[:, 1].std():.2f}")


if __name__ == "__main__":
    P = argparse.ArgumentParser(); P.add_argument("cmd", choices=["fit", "test"]); P.add_argument("runs", nargs="+")
    P.add_argument("--center"); P.add_argument("--out"); P.add_argument("--step", type=float, default=1.0)
    a = P.parse_args(); (fit if a.cmd == "fit" else test)(a)
