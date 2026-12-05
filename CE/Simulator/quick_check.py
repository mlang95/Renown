"""quick_check.py <run> [<base run>] — a one-screen health check of a short simulator run, to catch big problems before a full run.

Reads lab_out/sim/<run>/games.jsonl (a folder path works too) and prints the headline numbers. Lines marked "!!" fall outside the
bands below; they are flags to look at, not verdicts. With a base run, each headline shows base -> run.

  voting     Influence spent on Oppose / Support a player-turn; share of player-turns with any Oppose       !! Oppose < 0.5
  envoys     personal Envoy outcomes by Domain (Condemned / Failed / Passed / Endorsed)                       !! Endorsed > 70% or C+F > 40%
  influence  Influence held a turn, by Era
  war        wars a game, first war (median turn), share of turns At War by culture                          !! a culture At War > 50%
  cultures   win index (1.00 = fair share), Edicts, Public Order <= -6, no Army, Treasury < 0, wasted Envoys  !! win < 0.6 or > 1.6 (n >= 10)
  health     stuck games, end reasons, Endorsed-Repair offers taken
Short runs are noisy: about 10 seats a culture gives a win index sd near 0.5.
"""
import json, os, sys, collections as C, statistics as st

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lab_out", "sim")
DOMS = ("Prowess", "Cunning", "Piety", "Industry")
OUT = ("Condemned", "Failed", "Passed", "Endorsed")


def load(run):
    d = run if os.path.isdir(run) else os.path.join(ROOT, run)
    return [json.loads(l) for l in open(os.path.join(d, "games.jsonl"), encoding="utf-8") if l.strip()]


def stats(G):
    S = {"games": len(G)}
    cult = lambda g, pid: next(p["culture"] for p in g["players"] if str(p["pid"]) == str(pid))
    T = [x for g in G for x in g["rec"]["turns"]]
    num = lambda v: v if isinstance(v, (int, float)) else 0
    S["oppose"] = st.mean(num(x.get("oppose", 0)) for x in T)
    S["support"] = st.mean(num(x.get("support", 0)) for x in T)
    S["opp_share"] = sum(1 for x in T if num(x.get("oppose", 0)) > 0) / len(T)
    env = C.defaultdict(C.Counter)
    for g in G:
        for t, pid, d, a, o in g["rec"]["envoys"]:
            if d in DOMS: env[d][o] += 1
    S["env"] = env
    era = C.defaultdict(list)
    for x in T: era[x.get("era", "?")].append(num(x.get("infl", 0)))
    S["infl"] = {e: st.mean(v) for e, v in era.items()}
    S["wars"] = sum(1 for g in G for e in g["rec"]["events"] if e["kind"] == "war") / len(G)
    S["captures"] = sum(1 for g in G for e in g["rec"]["events"] if e["kind"] == "capture") / len(G)
    first = []; atwar = C.defaultdict(lambda: [0, 0])
    for g in G:
        ws = sorted(e["t"] for e in g["rec"]["events"] if e["kind"] == "war")
        if ws: first.append(ws[0])
        war = {(x["t"], x["pid"]) for x in g["rec"]["warLog"]}
        for x in g["rec"]["turns"]:
            a = atwar[cult(g, x["pid"])]; a[1] += 1; a[0] += (x["t"], x["pid"]) in war
    S["first_war"] = st.median(first) if first else None
    # per culture
    K = C.defaultdict(lambda: C.Counter())
    for g in G:
        W = g.get("winners") or [g["winner"]]; P = len(g["players"])
        for p in g["players"]:
            k = K[p["culture"]]; k["n"] += 1
            if p["pid"] in W: k["win"] += P / len(W)
        for f in g["final"]: K[cult(g, f["pid"])]["edicts"] += f["edicts"]
        for x in g["rec"]["turns"]:
            k = K[cult(g, x["pid"])]; k["turns"] += 1
            k["po6"] += num(x.get("po", 0)) <= -6; k["noarmy"] += not num(x.get("armies", 0)); k["broke"] += num(x.get("treasury", 0)) < 0
        for t, pid, d, a, o in g["rec"]["envoys"]:
            if d in DOMS:
                k = K[cult(g, pid)]; k["env"] += 1; k["waste"] += (o in ("Failed", "Condemned") or not a)
    S["cult"] = {c: {"n": k["n"], "win": k["win"] / k["n"], "edicts": k["edicts"] / k["n"], "po6": k["po6"] / k["turns"],
                     "noarmy": k["noarmy"] / k["turns"], "broke": k["broke"] / k["turns"], "waste": k["waste"] / max(1, k["env"]),
                     "atwar": atwar[c][0] / max(1, atwar[c][1])} for c, k in K.items()}
    S["stuck"] = sum(1 for g in G if g["rec"]["stuck"])
    S["ends"] = C.Counter(g["endReason"] for g in G)
    S["turns"] = st.mean(g["turns"] for g in G)
    S["edicts"] = st.mean(f["edicts"] for g in G for f in g["final"])
    S["treasury"] = st.median(f["treasury"] for g in G for f in g["final"])
    rep = C.Counter((a, o) for g in G for t, pid, d, a, o in g["rec"]["envoys"] if str(d).startswith("Industry · Endorsed"))
    S["rep"] = (sum(rep.values()), sum(v for (a, o), v in rep.items() if a))
    return S


def main():
    args = [a for a in sys.argv[1:]]
    if not args: print(__doc__); return
    R = stats(load(args[0])); B = stats(load(args[1])) if len(args) > 1 else None
    ab = lambda f, k, fmt="{:.2f}": (fmt.format(f(B[k])) + " -> " if B else "") + fmt.format(f(R[k]))
    flag = lambda bad: "!!" if bad else "  "
    print(f"== {args[0]}" + (f"  (base {args[1]})" if B else "") + f": {R['games']} games, {R['turns']:.0f} turns, Edicts a seat "
          + ab(lambda v: v, "edicts") + ", median end Treasury " + ab(lambda v: v / 1000, "treasury", "{:.0f}k"))
    print(f"{flag(R['oppose'] < 0.5)} voting    Oppose {ab(lambda v: v, 'oppose')} / Support {ab(lambda v: v, 'support')} Influence a "
          f"player-turn; any Oppose in {ab(lambda v: 100 * v, 'opp_share', '{:.0f}%')} of player-turns")
    for d in DOMS:
        c = R["env"][d]; n = sum(c.values()) or 1; p = {o: c[o] / n for o in OUT}
        bad = p["Endorsed"] > .70 or p["Condemned"] + p["Failed"] > .40
        base = ""
        if B:
            cb = B["env"][d]; nb = sum(cb.values()) or 1
            base = "  (base " + " ".join(f"{100 * cb[o] / nb:.0f}" for o in OUT) + ")"
        print(f"{flag(bad)} envoys    {d:9} n {n / R['games']:5.1f}/game  C/F/P/E " + " ".join(f"{100 * p[o]:3.0f}" for o in OUT) + "%" + base)
    print("   influence held a turn by Era: " + ", ".join(f"{e} {v:.1f}" for e, v in R["infl"].items()))
    hot = sorted(((c, v["atwar"]) for c, v in R["cult"].items() if v["atwar"] > .5), key=lambda x: -x[1])
    print(f"{flag(bool(hot))} war       {ab(lambda v: v, 'wars')} wars a game, captures {ab(lambda v: v, 'captures')}, first war turn "
          f"{R['first_war']}; At War > 50% of turns: " + (", ".join(f"{c} {100 * v:.0f}%" for c, v in hot) or "none"))
    print("   culture           n   win  edicts  PO<=-6  noArmy  broke  wasted  atWar")
    for c, v in sorted(R["cult"].items(), key=lambda x: -x[1]["win"]):
        bad = v["n"] >= 10 and (v["win"] < .6 or v["win"] > 1.6)
        bw = f" (base {B['cult'][c]['win']:.2f})" if B and c in B["cult"] else ""
        print(f"{flag(bad)} {c:15} {v['n']:3d}  {v['win']:4.2f}  {v['edicts']:5.2f}  {100 * v['po6']:5.0f}%  {100 * v['noarmy']:5.0f}%  "
              f"{100 * v['broke']:4.0f}%  {100 * v['waste']:5.0f}%  {100 * v['atwar']:4.0f}%{bw}")
    wins = [v["win"] for v in R["cult"].values() if v["n"] >= 5]
    print(f"   win index sd across cultures {st.pstdev(wins):.2f}" if len(wins) > 1 else "")
    off, took = R["rep"]
    print(f"{flag(R['stuck'] > 0)} health    stuck games {R['stuck']}, ends {dict(R['ends'])}"
          + (f", Endorsed-Repair offers {off / R['games']:.1f} a game, {100 * took / off:.0f}% taken" if off else ""))


if __name__ == "__main__":
    main()
