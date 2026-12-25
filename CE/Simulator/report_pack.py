"""report_pack.py — the compact data behind the interactive sim report (report.html). Dec 22 2026.

pack(run, RDX) streams games.jsonl once and returns a plain dict: one row per game, one row per seat, and every seat's per-turn series,
with names coded as integers. sim_report.write() gzips it into the page; Simulator/report/app.js does every sum in the browser, so the
filter row can recompute any view. Nothing here is averaged: a figure in the report is always computed from these rows.

games[i]  = {id, n, map, age, turns, end, win:[pid], sides:[[pids], won], cnt:{...}, wars:[[t,a,b]], caps:[[t,by,from,capital]],
             bat:[[t,A,B,winner pid|0]], bban:[n, won], sieges:{why:n}, treaties:{type:n}, votes:{dom:[12 sums]}, stuck, ms}
seats[i]  = see SEAT below; series[i] = {t0, <metric>:[value per turn]}
"""
import json, re, math, collections as C
from pathlib import Path

DOMS = ["Industry", "Prowess", "Cunning", "Piety"]
DK = {"Industry": "ind", "Prowess": "pro", "Cunning": "cun", "Piety": "pie"}
OUTS = ["Endorsed", "Passed", "Failed", "Condemned"]
# per-turn series kept for every seat: name -> how to read it off a turn record
SER = {"ren": "edicts", "gold": "treasury", "hold": "holdings", "sett": "settlements", "po": "po", "arm": "armies", "mon": "monuments",
       "war": "wars", "infl": "infl", "sup": "support", "opp": "oppose", "ally": "allied", "ind": "ind", "pro": "pro", "cun": "cun", "pie": "pie"}
VOTE_KEYS = ["edicts", "sv", "ov", "ab", "sx", "se", "ox", "oe", "anyo", "piv", "inn", "fixed"]


def num(x):
    if isinstance(x, bool): return int(x)
    if isinstance(x, (int, float)) and not (isinstance(x, float) and math.isnan(x)): return int(x) if float(x).is_integer() else round(x, 2)
    return 0


class Names:
    """a name table: canonical name -> index; the page gets the display names"""
    def __init__(self, disp): self.i = {}; self.disp = disp
    def __call__(self, k):
        k = str(k)
        if k not in self.i: self.i[k] = len(self.i)
        return self.i[k]
    def out(self): return [self.disp(k) for k in self.i]


def pack(run, disp, norm_ledger, mons, arch_of=None, handled=None, limit=None):
    run = Path(run)
    N = {k: Names(disp) for k in ("cul", "map", "age", "arch", "her", "hold", "kind", "led", "act", "xsrc", "isrc", "end", "ret", "tier")}
    games, seats, series = [], [], []
    cfg = json.loads((run / "config.json").read_text(encoding="utf8")) if (run / "config.json").exists() else {}
    with open(run / "games.jsonl", encoding="utf8") as f:
        for line in f:
            if not line.strip(): continue
            g = json.loads(line)
            if g.get("error") or "rec" not in g: continue
            rec, cf = g["rec"], g["cfg"]; gi = len(games); P = {p["pid"]: p for p in g["players"]}; n = len(P)
            W = [w for w in (g.get("winners") or [g.get("winner")]) if w is not None]
            fin = {x["pid"]: x for x in g["final"]}
            score = {p: (x.get("edicts") or 0) * 1e7 + max(x.get("treasury") or 0, -9e6) - (1e9 if x.get("vassal") else 0) for p, x in fin.items()}
            top = max(score.values()) if score else 0
            side = {p: s for s in g.get("sides") or [] for p in s.get("pids", [])}
            ev = C.Counter(e.get("kind") for e in rec.get("events", []))
            pid = lambda x: int(x) if x is not None and str(x).isdigit() else 0
            bat, bban = [], [0, 0]; fought, bwon = C.Counter(), C.Counter()
            for b in rec.get("battles", []):
                A, B, w = b.get("A") or {}, b.get("B") or {}, b.get("win")
                if "bandit" in A or "bandit" in B:
                    bban[0] += 1; bban[1] += (w == ("A" if "pid" in A else "B"))
                else:
                    a, d = pid(A.get("pid")), pid(B.get("pid")); wp = a if w == "A" else d if w == "B" else 0
                    bat.append([b["t"], a, d, wp, num(b.get("casA")) + num(b.get("casB")), num(b.get("skirmishes"))])
                    fought[a] += 1; fought[d] += 1; bwon[wp] += 1
            wars = [[e["t"], pid(e.get("a")), pid(e.get("b"))] for e in rec.get("events", []) if e.get("kind") == "war"]
            caps = [[e["t"], pid(e.get("a")), pid(e.get("b")), int(bool(e.get("capital"))), 1 if e["kind"] == "sack" else 0] for e in rec.get("events", []) if e.get("kind") in ("capture", "sack")]
            votes = {}
            for v in rec.get("votes", []):
                t, own, dom, cou, inn, sup, opp, net, out, V, piv, fixed = (v + [None] * 12)[:12]
                if cou: continue   # a Works / Rites action: nobody votes on it
                X = votes.setdefault(dom if dom in DK else "Other", [0] * 12)
                if fixed: X[11] += 1; continue
                V = V or []; S_ = [x for x in V if x[1] == "S"]; O_ = [x for x in V if x[1] == "O"]
                for i, val in enumerate((1, len(S_), len(O_), max(0, n - 1 - len(V)), sum(num(x[2]) for x in S_), sum(num(x[3]) for x in S_),
                                         sum(num(x[2]) for x in O_), sum(num(x[3]) for x in O_), bool(O_), bool(piv), num(inn))): X[i] += val
            games.append(dict(id=cf["game"], n=n, map=N["map"](cf.get("map")), age=N["age"](g.get("age", "")), turns=g["turns"], end=N["end"](g.get("endReason", "")), win=W,
                              sides=[[s.get("pids", []), int(any(w in s.get("pids", []) for w in W))] for s in g.get("sides") or []], wars=wars, caps=caps, bat=bat, bban=bban,
                              conv=[ev["convert_start"], ev["convert_done"]], sieges=dict(C.Counter(s.get("why") or "open" for s in rec.get("sieges", []))),
                              treaties=dict(C.Counter(disp(e.get("type", "?")) for e in rec.get("events", []) if e.get("kind") == "treaty")),
                              votes=votes, spawns=dict(C.Counter(x[1] for x in rec.get("spawns", []))), stuck=len(rec.get("stuck", [])), ms=g.get("ms", 0), seed=g.get("seed")))
            by = C.defaultdict(list)
            for r in rec["turns"]: by[r["pid"]].append(r)
            led = C.defaultdict(C.Counter); xt = C.defaultdict(C.Counter); xl = C.Counter(); gs = C.defaultdict(C.Counter); env = C.defaultdict(lambda: C.defaultdict(lambda: [0] * 4)); act = C.defaultdict(C.Counter); isrc = C.defaultdict(C.Counter)
            for t, p, k, v in rec.get("ledger", []):
                if not str(k).startswith("~"): led[p][norm_ledger(str(k))] += v
            for t, frm, to, amt, src in rec.get("extort", []):
                src = re.sub(r"^(Passed|Endorsed) ", "", re.sub(r"^Pillage of .*", "Pillage", str(src)))
                if frm != "camp" and to != "camp" and to is not None and frm is not None: xt[pid(to)][src] += amt; xl[pid(frm)] += amt
            for t, p, sea, d in rec.get("gsrc", []):
                for h, v in (d or {}).items(): gs[p][h] += v
            for t, p, src, a, out in rec.get("envoys", []):
                d0 = str(src).split(" ")[0]; works = "(" in str(src)
                if d0 in DK and out in OUTS:
                    if not works: env[p][DOMS.index(d0)][OUTS.index(out)] += 1
                    if out in ("Passed", "Endorsed"): act[p][d0 + "|" + (a or "(none)")] += 1
            for p, pl in P.items():
                rs = sorted(by.get(p, []), key=lambda r: r["t"])
                if not rs: continue
                last, fi = rs[-1], fin.get(p, {})
                first, kinds1 = {}, {}
                for r in rs:
                    for h in r.get("held") or []: first.setdefault(h.rstrip("*"), r["t"])
                    for k, v in (r.get("edictKinds") or {}).items():
                        if v and k not in kinds1: kinds1[k] = r["t"]
                    for k, v in r.get("inflSrc") or []:
                        isrc[p][re.sub(r"^Vassal Player \d+$", "From Vassals", re.sub(r"^Suzerain Player \d+ takes$", "Taken by Suzerain", k))] += v
                end = {h.rstrip("*") for h in (fi.get("held") or last.get("held") or [])}
                won = p in W
                seats.append(dict(
                    g=gi, p=p, cul=N["cul"](pl["culture"]), arch=N["arch"](pl.get("archetype", "")), her=N["her"](pl.get("faction") or "none"), seat=pl.get("seat"),
                    ren=num(fi.get("edicts", last.get("edicts"))), gold=num(fi.get("treasury", last.get("treasury"))), vas=int(bool(fi.get("vassal"))),
                    w=round(n / len(W), 4) if won else 0, top=int(score.get(p) == top), side=len((side.get(p) or {}).get("pids", [p])),
                    dom=[num(last.get(DK[d])) for d in DOMS], sett=num(fi.get("settlements", last.get("settlements"))),
                    first=[[N["hold"](h), t] for h, t in first.items()], end=[N["hold"](h) for h in end],
                    kinds={N["kind"](k): v for k, v in (last.get("edictKinds") or {}).items()}, kind1={N["kind"](k): t for k, t in kinds1.items()},
                    led={N["led"](k): num(v) for k, v in led[p].items() if v}, xin={N["xsrc"](k): num(v) for k, v in xt[p].items() if v}, xout=num(xl[p]),
                    gsrc={N["hold"](k): num(v) for k, v in gs[p].items() if v}, isrc={N["isrc"](k): num(v) for k, v in isrc[p].items() if v},
                    env={d: v for d, v in env[p].items()}, act={N["act"](k): v for k, v in act[p].items()},
                    fought=fought[p], bwon=bwon[p], supply=round(sum(num(r.get("armyUp")) for r in rs) / len(rs)),
                    upk=round(sum(num(r.get("pursUp")) + num(r.get("infraUp")) for r in rs) / len(rs)), infra=num(last.get("infra")), wond=num(last.get("wonders")),
                    army=[[N["ret"](a.get("retinue") or ""), N["tier"](a.get("weapon") or "None"), N["tier"](a.get("armor") or "None"), num(a.get("count"))] for a in last.get("army") or [] if num(a.get("count"))]))
                series.append(dict(t0=rs[0]["t"], **{k: [num(r.get(src)) for r in rs] for k, src in SER.items()}))
            if limit and len(games) >= limit: break
    return dict(name=run.name, turnsMax=max((g["turns"] for g in games), default=0), games=games, seats=seats, series=series,
                names={k: v.out() for k, v in N.items()}, keys=list(N["hold"].i), mons=[i for k, i in N["hold"].i.items() if k in mons],
                cfg={k: cfg.get(k) for k in ("board", "hard", "turns", "seed", "started")})
