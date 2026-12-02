"""competency.py <run> [--hard-only] — is each AI seat playing like a competent player? Per culture, from games.jsonl:
  in trouble   % of turns with survival flags (economy / faith / bandits), Public Order <= -6, Treasury < 0, no Army
  wasted       % of personal Envoys that did nothing (no action, or Failed)
  aggression   per seat per game: wars declared, Battles against players, Sieges laid, Captures, Bandit camps beaten
  outcome      Edicts, win share (1/winners per win, x players = 1.00 fair)
"""
import json, sys, os, collections as C, statistics as st

run = sys.argv[1]; hard_only = "--hard-only" in sys.argv
A = C.defaultdict(lambda: C.Counter()); N = C.Counter()
for l in open(os.path.join(run, "games.jsonl"), encoding="utf-8"):
    if not l.strip(): continue
    g = json.loads(l); P = g["players"]; n = len(P); hard = set(g["cfg"].get("hard") or [])
    winners = g.get("winners") or [g.get("winner")]
    for s, p in enumerate(P):
        if hard_only and s not in hard: continue
        pid, cul = p["pid"], p["culture"]; K = A[cul]; N[cul] += 1
        T = [r for r in g["rec"]["turns"] if r["pid"] == pid]
        for r in T:
            K["turns"] += 1; w = r.get("survivalWhy") or []
            for x in ("economy", "faith", "bandits", "war"): K["s_" + x] += x in w
            K["po6"] += (r.get("po") or 0) <= -6; K["neg"] += (r.get("treasury") or 0) < 0
            K["noarmy"] += not any((a.get("count") or 0) > 0 for a in (r.get("army") or []))
            for a in r.get("acts") or []:
                if "Council" in (a[0] or ""): continue
                K["env"] += 1; K["waste"] += (not a[1]) or a[2] == "Failed"
        for e in g["rec"]["events"]:
            if e["kind"] == "war" and e.get("a") == pid: K["wars"] += 1
            if e["kind"] == "war" and e.get("b") == pid: K["warred"] += 1
            if e["kind"] == "capture" and e.get("a") == pid: K["cap"] += 1
        for b in g["rec"]["battles"]:
            A_, B_ = b.get("A") or {}, b.get("B") or {}
            side = "A" if str(A_.get("pid")) == str(pid) else "B" if str(B_.get("pid")) == str(pid) else None
            if not side: continue
            if "bandit" in (B_ if side == "A" else A_):
                K["bb"] += 1; K["bbw"] += b.get("win") == side
            else:
                K["pb"] += 1; K["pbw"] += b.get("win") == side
        K["sieges"] += sum(1 for x in g["rec"].get("sieges", []) if x.get("by") == pid)
        fin = {f["pid"]: f for f in g["final"]}[pid]
        K["edicts"] += fin["edicts"]; K["share"] += (n / len(winners)) if pid in winners else 0
        K["vassal"] += 1 if fin.get("vassal") else 0
pct = lambda K, k, d: 100 * K[k] / max(1, K[d])
hdr = f"{'culture':16}{'n':>4} | {'econ%':>5}{'faith%':>7}{'band%':>6}{'PO<=-6':>7}{'gold<0':>7}{'noArmy':>7}{'wasteEnv':>9} | {'wars':>5}{'warred':>7}{'PvP':>5}{'PvPw':>5}{'sieges':>7}{'capt':>5}{'camps':>6} | {'edicts':>6}{'winIdx':>7}{'vassal%':>8}"
print(hdr); print("-" * len(hdr))
tot = C.Counter(); tn = 0
order = sorted(A, key=lambda c: -A[c]["share"] / max(1, N[c]))
for c in order + ["ALL"]:
    if c == "ALL": K, n = tot, tn
    else:
        K, n = A[c], N[c]; tot.update(K); tn += n
    print(f"{c:16}{n:>4} | {pct(K,'s_economy','turns'):5.0f}{pct(K,'s_faith','turns'):7.0f}{pct(K,'s_bandits','turns'):6.0f}{pct(K,'po6','turns'):7.0f}{pct(K,'neg','turns'):7.0f}{pct(K,'noarmy','turns'):7.0f}{pct(K,'waste','env'):9.0f}"
          f" | {K['wars']/n:5.2f}{K['warred']/n:7.2f}{K['pb']/n:5.1f}{K['pbw']/n:5.1f}{K['sieges']/n:7.2f}{K['cap']/n:5.2f}{K['bbw']/n:6.1f}"
          f" | {K['edicts']/n:6.2f}{K['share']/n:7.2f}{100*K['vassal']/n:8.0f}")
