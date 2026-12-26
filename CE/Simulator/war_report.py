"""Wars and conquest digest for sim_report (section 7c). Dec 21 2026.

Per war (a 'war' event: attacker a declares on b at turn t) from games.jsonl + turns.parquet:
capture within 16 turns, the year declared, the attacker's live-Retinue lead, its home Bandit threat (decide.war.bthreat),
what the target does in the next 8 turns (Force, Retinues added, Walls / Keep / Garrison / March-Tower, Treasury), Battles
between the pair and Sieges laid within 16 turns, the attacker's Public Order low point over 8 turns, and the attacker's
war-time move results (warLog). Seat level: Prowess-culture seats by what they did (never declared / declared, captured
nothing / captured) and win index by Captures. Footing: the 'outmatched at war' lifts the AI noted (envoyNotes).
"""
import json, collections as C
from pathlib import Path

WAR_INFRA = ("Wall", "Keep", "Barracks", "Garrison", "March", "Citadel")


def _mean(a):
    a = [x for x in a if x is not None]
    return sum(a) / len(a) if a else float("nan")


def _med(a):
    a = sorted(x for x in a if x is not None)
    return a[len(a) // 2] if a else float("nan")


FOOT_LABELS = ("raise or Reinforce", "Siege Timer", "Garrisons", "arms")


def digest(run, prowess):
    run = Path(run)
    gj = run / "games.jsonl"
    if not gj.exists():
        return None
    try:
        import pandas as pd
        T = pd.read_parquet(run / "turns.parquet", columns=["game", "pid", "t", "retinues", "po", "treasury", "infraNames"])
        T = T.set_index(["game", "pid", "t"]).sort_index()
        TD = {k: r for k, r in zip(T.index, T.to_dict("records"))}
    except Exception:
        TD = {}

    def st(g, p, t):
        return TD.get((g, p, t))

    def infra(x):
        v = x.get("infraNames") if x else None
        if v is None: return set()
        if isinstance(v, str):
            try: v = json.loads(v)
            except Exception: v = v.split("|")
        return {x if isinstance(x, str) else str(x[0]) for x in v if x}   # [name, Build Timer, on] rows

    W, seats, games = [], [], 0
    gw = []          # per game: (had war, first war turn, wars, captures)
    moves = C.Counter(); foot = C.Counter()
    for line in open(gj, encoding="utf-8"):
        try: r = json.loads(line)
        except Exception: continue
        games += 1
        g = r["cfg"]["game"]; rec = r["rec"]; n = len(r["players"])
        ev = [e for e in rec.get("events", []) if isinstance(e, dict)]
        wars = [e for e in ev if e.get("kind") == "war"]
        caps = [e for e in ev if e.get("kind") == "capture"]
        gw.append((bool(wars), min((e["t"] for e in wars), default=None), len(wars), len(caps)))
        dec = {(d["t"], d["pid"]): d.get("war") or {} for d in rec.get("decide", []) if isinstance(d, dict)}
        bat = [b for b in rec.get("battles", []) if (b.get("B") or {}).get("pid") is not None]
        sie = rec.get("sieges", [])
        for x in rec.get("envoyNotes", []):
            s = str(x[2]) if isinstance(x, list) and len(x) > 2 else ""
            if "outmatched at war:" in s:
                k = s.split("outmatched at war:")[1].split("·")[0].split("[")[0].strip()
                k = next((L for L in FOOT_LABELS if k and L.startswith(k)), k)  # notes cut short keep their label
                foot[k] += 1
        warring = C.defaultdict(set)   # (pid) -> turns at war (as attacker)
        for e in wars:
            a, b, t = e["a"], e["b"], e["t"]
            for tt in range(t, t + 17): warring[a].add(tt)
            A, B = st(g, a, t), st(g, b, t)
            if A is None or B is None: continue
            cap = any(x["a"] == a and x["b"] == b and t <= x["t"] <= t + 16 for x in caps)
            bab = [x for x in bat if {int(x["A"]["pid"]), int(x["B"]["pid"])} == {a, b} and t <= x.get("t", 0) <= t + 16]
            B8 = next((st(g, b, tt) for tt in range(t + 8, t - 1, -1) if st(g, b, tt) is not None), None)
            pos = [st(g, a, tt)["po"] for tt in range(t, t + 9) if st(g, a, tt) is not None]
            W.append(dict(cap=cap, yr=(t - 1) // 4 + 1, lead=(A["retinues"] or 0) - (B["retinues"] or 0),
                          bthreat=(dec.get((t, a)) or {}).get("bthreat"),
                          bNoForce=(B["retinues"] or 0) == 0, bAdded=((B8 or {}).get("retinues") or 0) > (B["retinues"] or 0),
                          bBroke=(B["treasury"] or 0) <= 0,
                          bWalls=len([k for k in infra(B8) - infra(B) if any(w in k for w in WAR_INFRA)]),
                          battles=len(bab), bInit=sum(1 for x in bab if int(x["A"]["pid"]) == b),
                          sieges=sum(1 for x in sie if x.get("by") == a and x.get("tp") == b and t <= x.get("t0", -1) <= t + 16),
                          poLow=min(pos) if pos else None))
        for w in rec.get("warLog", []):
            if w.get("t") not in warring.get(w.get("pid"), ()): continue
            for m in w.get("moves") or []:
                m = str(m)
                k = ("no Army can reach a target" if "no Army can reach a target" in m else "Lay Siege" if "Lay Siege" in m else
                     "Battle" if "Battle" in m else "March toward" if "March" in m else "Move toward" if "Move toward" in m else "other")
                moves[k] += 1
        Wn = set(r.get("winners") or [])
        for p in r["players"]:
            pid = p["pid"]
            seats.append(dict(pro=p.get("culture") in prowess, decl=sum(1 for e in wars if e["a"] == pid),
                              caps=sum(1 for e in caps if e["a"] == pid),
                              wi=(n / len(Wn)) if pid in Wn and Wn else 0.0))
    return dict(W=W, seats=seats, games=games, gw=gw, moves=moves, foot=foot)


def rows(Dg):
    """Named figures for the overview table."""
    W, gw, ng = Dg["W"], Dg["gw"], Dg["games"] or 1
    nw = len(W) or 1
    cap = [w for w in W if w["cap"]]; fail = [w for w in W if not w["cap"]]
    mv = Dg["moves"]; mt = sum(mv.values()) or 1
    return [
        ("Games with a war", 100 * sum(1 for x in gw if x[0]) / ng, "pct"),
        ("Wars per game", sum(x[2] for x in gw) / ng, "num"),
        ("First war, median turn", _med([x[1] for x in gw if x[1]]), "num"),
        ("Captures per game", sum(x[3] for x in gw) / ng, "num"),
        ("Wars ending in a Capture (16 turns)", 100 * len(cap) / nw, "pct"),
        ("Wars with a Battle between the pair", 100 * sum(1 for w in W if w["battles"]) / nw, "pct"),
        ("Battles between the pair per war", _mean([w["battles"] for w in W]), "num"),
        ("… started by the target", 100 * sum(w["bInit"] for w in W) / (sum(w["battles"] for w in W) or 1), "pct"),
        ("Sieges laid on the target per war", _mean([w["sieges"] for w in W]), "num"),
        ("Target has no Force at declaration", 100 * _mean([w["bNoForce"] for w in W]), "pct"),
        ("Target's Treasury 0 or less at declaration", 100 * _mean([w["bBroke"] for w in W]), "pct"),
        ("Target adds Retinues within 8 turns", 100 * _mean([w["bAdded"] for w in W]), "pct"),
        ("Target's new Walls / Keep / Garrison / March-Tower / Citadel (8 turns)", _mean([w["bWalls"] for w in W]), "num"),
        ("Attacker Public Order low (8 turns), Capture", _mean([w["poLow"] for w in cap]), "num"),
        ("Attacker Public Order low (8 turns), no Capture", _mean([w["poLow"] for w in fail]), "num"),
        ("Failed wars where the attacker hits −10", 100 * _mean([(w["poLow"] is not None and w["poLow"] <= -10) for w in fail]), "pct"),
        ("Attacker moves at war: no Army can reach a target", 100 * mv["no Army can reach a target"] / mt, "pct"),
        ("Attacker moves at war: Lay Siege", 100 * mv["Lay Siege"] / mt, "pct"),
        ("Attacker moves at war: Battle", 100 * mv["Battle"] / mt, "pct"),
    ]


def bands(Dg):
    W = Dg["W"]
    def grp(f, labs):
        out = []
        for lab, test in labs:
            s = [w for w in W if test(f(w))]
            out.append((lab, len(s), 100 * _mean([w["cap"] for w in s]) if s else float("nan")))
        return out
    yrs = sorted({w["yr"] for w in W})
    return dict(
        year=grp(lambda w: w["yr"], [(f"Year {y}", (lambda y: lambda v: v == y)(y)) for y in yrs]),
        lead=grp(lambda w: w["lead"], [("below 0", lambda v: v < 0), ("0–9", lambda v: 0 <= v < 10), ("10–24", lambda v: 10 <= v < 25),
                                       ("25–49", lambda v: 25 <= v < 50), ("50+", lambda v: v >= 50)]),
        bthreat=grp(lambda w: w["bthreat"], [("0.3 or less", lambda v: v is not None and v <= 0.3), ("0.3–0.6", lambda v: v is not None and 0.3 < v <= 0.6),
                                            ("above 0.6", lambda v: v is not None and v > 0.6)]),
    )


def seat_groups(Dg):
    S = Dg["seats"]; P = [s for s in S if s["pro"]]
    g = [("Prowess seats: never declared", [s for s in P if not s["decl"]]),
         ("Prowess seats: declared, captured nothing", [s for s in P if s["decl"] and not s["caps"]]),
         ("Prowess seats: captured", [s for s in P if s["caps"]]),
         ("All seats: 0 Captures", [s for s in S if s["caps"] == 0]),
         ("All seats: 1 Capture", [s for s in S if s["caps"] == 1]),
         ("All seats: 2+ Captures", [s for s in S if s["caps"] >= 2])]
    return [(lab, len(x), _mean([s["wi"] for s in x]) if x else float("nan")) for lab, x in g]
