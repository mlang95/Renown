"""whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning?

For every seat: what it completed (Monuments / Wonders built, Holdings active at the end, Edict kinds scored, Sovereign Domains),
what it did (Envoy actions per game), and its win index (share of the win x players: 1.00 = a fair share; a solo win in a 4-player
game = 4, one of two winners = 2). Each item: how many seats got it (and in what share of the games it was available to be
raced), the median turn first reached, the win index of seats that have it vs seats that don't (lift = with / without), and for
Monuments the culture listing it (does a culture's own Monument win more than its others?).
Read with care: winners build more of everything (more turns alive, more gold). Lift is a flag to look at, not a verdict.
"""
import json, sys, os, collections as C, statistics as st

_av = sys.argv[1:]
args = [a for i, a in enumerate(_av) if not a.startswith("--") and not (i and _av[i-1] == "--min")]
hard_only = "--hard-only" in sys.argv
MIN = int(sys.argv[sys.argv.index("--min") + 1]) if "--min" in sys.argv else 15
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import importlib.util, ce_paths
_spec = importlib.util.spec_from_file_location("rd", os.path.join(os.path.dirname(__file__), "..", ce_paths.DATA_FILE))
RD = importlib.util.module_from_spec(_spec); _o = sys.stdout; sys.stdout = open(os.devnull, "w")
try: _spec.loader.exec_module(RD)
finally: sys.stdout = _o
NODES = RD.NODES; DISP = getattr(RD, "NAME_DISPLAY", {})
MONS = {k for k, v in NODES.items() if v.get("monument") and not v.get("deprecated")}
CUL_MON = C.defaultdict(list)
for c, v in RD.CULTURES.items():
    for m in v.get("monuments", []): CUL_MON[m].append(c)
SOV = RD.STANDING_THRESHOLDS["Sovereign"]
show = lambda k: DISP.get(k, k)

seats = []   # (win index, culture, {feature: first turn}, {action: count}, players)
for run in args:
    for l in open(os.path.join(run, "games.jsonl"), encoding="utf-8"):
        if not l.strip(): continue
        g = json.loads(l); n = len(g["players"]); W = g.get("winners") or [g.get("winner")]; hard = set(g["cfg"].get("hard") or [])
        for s, p in enumerate(g["players"]):
            if hard_only and s not in hard: continue
            pid = p["pid"]; F = {}; A = C.Counter()
            for r in g["rec"]["turns"]:
                if r["pid"] != pid: continue
                t = r["t"]
                for b in r.get("built") or []:
                    if b in MONS: F.setdefault("M:" + b, t)
                for i in r.get("improved") or []:
                    if i in getattr(RD, "WONDERS", {}): F.setdefault("W:" + i, t)
                for k, v in (r.get("edictKinds") or {}).items():
                    if v: F.setdefault("E:" + k, t)
                for d, key in (("Industry", "ind"), ("Prowess", "pro"), ("Cunning", "cun"), ("Piety", "pie")):
                    if (r.get(key) or 0) >= SOV: F.setdefault("S:" + d, t)
                last = r
            for h in set(last.get("held") or []):
                if h not in MONS: F.setdefault("H:" + h, 99)
            for t_, p_, dom, act, out in g["rec"]["envoys"]:
                if p_ == pid and act and out in ("Passed", "Endorsed"): A[act] += 1
            wi = (n / len(W)) if pid in W else 0.0
            seats.append((wi, p["culture"], F, A, n))

N = len(seats); base = st.mean(s[0] for s in seats)
print(f"{N} seats from {', '.join(args)}; mean win index {base:.2f}\n")

def table(prefix, title, extra=None, minn=MIN):
    rows = []
    keys = {k for s in seats for k in s[2] if k.startswith(prefix)}
    for k in keys:
        w = [s for s in seats if k in s[2]]; wo = [s for s in seats if k not in s[2]]
        if len(w) < minn: continue
        mw, mo = st.mean(x[0] for x in w), (st.mean(x[0] for x in wo) if wo else 0)
        tt = [x[2][k] for x in w if x[2][k] < 99]
        rows.append((mw / mo if mo else 9, k[len(prefix):], len(w), mw, mo, st.median(tt) if tt else None))
    rows.sort(key=lambda r: -r[0])
    print(f"== {title} ({len(rows)} with n >= {minn}; win index with / without, lift)")
    for lift, k, n, mw, mo, tm in rows:
        e = extra(k) if extra else ""
        print(f"  {show(k)[:34]:34} n {n:4d} ({100*n/N:4.1f}%)  turn {('%3.0f' % tm) if tm is not None else '  -'}  with {mw:4.2f}  without {mo:4.2f}  lift {lift:4.2f}  {e}")
    print()

table("E:", "Edict kinds scored")
table("S:", "Sovereign Standing reached")
table("M:", "Monuments built", extra=lambda m: "listed by: " + ", ".join(CUL_MON.get(m, [])))
table("W:", "Wonders built", minn=5)
table("H:", "Holdings active at the end (not Monuments)", minn=max(MIN, N // 10))

# a culture's own Monuments: which of its listed Monuments its seats build, and how they do with each
print("== Each culture's listed Monuments: share of its seats that build each, and their win index")
for c in sorted(RD.CULTURES):
    S_ = [s for s in seats if s[1] == c]
    if not S_: continue
    parts = []
    for m in RD.CULTURES[c].get("monuments", []):
        w = [s for s in S_ if "M:" + m in s[2]]
        parts.append(f"{show(m)} {100*len(w)/len(S_):.0f}%" + (f" ({st.mean(x[0] for x in w):.2f})" if w else ""))
    none = [s for s in S_ if not any("M:" + m in s[2] for m in RD.CULTURES[c].get("monuments", []))]
    print(f"  {c:16} n {len(S_):3d} win {st.mean(x[0] for x in S_):.2f} | " + " · ".join(parts) + f" | none of them {100*len(none)/len(S_):.0f}%")
print()
# actions: per-game counts, correlation with winning
print("== Envoy actions (Passed / Endorsed per seat per game; mean for winners vs others)")
acts = sorted({a for s in seats for a in s[3]}, key=lambda a: -sum(s[3][a] for s in seats))
for a in acts:
    win = [s[3][a] for s in seats if s[0] > 0]; lose = [s[3][a] for s in seats if s[0] == 0]
    print(f"  {a:22} all {sum(s[3][a] for s in seats)/N:5.2f}   winners {st.mean(win) if win else 0:5.2f}   others {st.mean(lose) if lose else 0:5.2f}")
