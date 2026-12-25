"""monument_trial.py <run> [<run> ...] — read a Monument trial (sim_runner --plans all --plans-file plans_monuments.json).

Every seat was told which Monument to race (its plan's target, put at the head of its chain plan), or given an empty control
plan (Ctrl-*: the culture's own AI). Monuments are one per game, so a seat can lose the race (another seat placed it first).
Per plan, against the controls:
  assigned   every seat dealt the plan (intent to treat: the fair comparison; luck of the deal averages out)
  built      share of those seats that completed it, and the median turn
  lost       share where another seat built it first
  win / Edicts / Renown   mean win index (1.00 = a fair share), final Edicts, Edict share of the table
  vs ctrl    the same three for seats of the same Domains given a control plan (cultures that fit the plan)
  built:win  win index of the seats that completed it (selection: winners build more; read beside 'assigned')
"""
import json, os, sys, statistics as st, collections as C

runs = [a for a in sys.argv[1:] if not a.startswith("--")]
here = os.path.dirname(os.path.abspath(__file__))
PLANS = json.load(open(os.path.join(here, "plans_monuments.json"), encoding="utf-8"))
sys.path.insert(0, os.path.join(here, ".."))
import importlib.util, ce_paths
_s = importlib.util.spec_from_file_location("rd", os.path.join(here, "..", ce_paths.DATA_FILE)); RD = importlib.util.module_from_spec(_s)
_o = sys.stdout; sys.stdout = open(os.devnull, "w")
try: _s.loader.exec_module(RD)
finally: sys.stdout = _o
DOMS = {c: v.get("domains", []) for c, v in RD.CULTURES.items()}

S = []   # seat rows
for run in runs:
    for l in open(os.path.join(run, "games.jsonl"), encoding="utf-8"):
        if not l.strip(): continue
        g = json.loads(l)
        if "error" in g: continue
        P = g["players"]; n = len(P); W = g.get("winners") or [g.get("winner")]
        fin = {f["pid"]: f for f in g["final"]}; tot = sum(f["edicts"] for f in g["final"]) or 1
        builder = {}
        for r in g["rec"]["turns"]:
            for b in r.get("built") or []: builder.setdefault(b, (r["pid"], r["t"]))
        for p in P:
            pl = p.get("plan") or ""; tgt = (PLANS.get(pl) or {}).get("target")
            bt = builder.get(tgt) if tgt else None
            S.append(dict(plan=pl, cul=p["culture"], doms=DOMS.get(p["culture"], []), fits=(PLANS.get(pl) or {}).get("fits", []),
                          win=(n / len(W)) if p["pid"] in W else 0.0, ed=fin[p["pid"]]["edicts"], share=fin[p["pid"]]["edicts"] / tot,
                          built=bool(bt and bt[0] == p["pid"]), lost=bool(bt and bt[0] != p["pid"]), t=bt[1] if bt and bt[0] == p["pid"] else None))

ctrl = [s for s in S if s["plan"].startswith("Ctrl")]
m = lambda L, k: st.mean(x[k] for x in L) if L else float("nan")
print(f"{len(S)} seats from {', '.join(runs)}; controls {len(ctrl)} (win {m(ctrl,'win'):.2f}, Edicts {m(ctrl,'ed'):.2f})\n")
print(f"{'plan (Monument)':30} {'n':>3} {'built':>6} {'turn':>5} {'lost':>5} | {'win':>5} {'Edicts':>6} {'share':>6} | {'ctrl win':>8} {'Edicts':>6} {'n':>4} | {'built:win':>9}")
rows = []
for pl in sorted({s["plan"] for s in S if s["plan"] and not s["plan"].startswith("Ctrl")}):
    L = [s for s in S if s["plan"] == pl]; fits = L[0]["fits"]
    Cc = [s for s in ctrl if not fits or any(d in s["doms"] for d in fits)]
    B = [s for s in L if s["built"]]; tt = sorted(s["t"] for s in B)
    rows.append((m(L, "win") - m(Cc, "win"), pl, L, Cc, B, tt, fits))
for d, pl, L, Cc, B, tt, fits in sorted(rows, key=lambda r: -r[0]):
    print(f"{pl[:30]:30} {len(L):>3} {100*len(B)/len(L):5.0f}% {(tt[len(tt)//2] if tt else '-'):>5} {100*sum(s['lost'] for s in L)/len(L):4.0f}% | "
          f"{m(L,'win'):5.2f} {m(L,'ed'):6.2f} {m(L,'share'):6.2f} | {m(Cc,'win'):8.2f} {m(Cc,'ed'):6.2f} {len(Cc):>4} | {(m(B,'win') if B else float('nan')):9.2f}  {'/'.join(fits) or 'any'}")
