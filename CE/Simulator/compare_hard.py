"""compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI.
  One folder: a run made with --hard rotate --mirror 1 (each game's mirror is in the same run).
  Two folders: a run made with --hard rotate and a baseline made with --hard none, same settings and seed (the job list and its
  seeds don't depend on --hard, so game k of each is the same game): one baseline serves every hard variant.

Every game was played twice from the same seed: once with one hard seat, once with every seat normal. Comparing that seat's
result across the pair removes the map, cultures, start position and luck of the draw, so the difference is the AI.
Reports: the seat's Edicts (hard − normal, paired), its win rate in each version, its rank, final Treasury, and the Edict kinds.
"""
import json, sys, math, collections as C, statistics as st

run = sys.argv[1]
G = [json.loads(l) for l in open(run + "/games.jsonl", encoding="utf-8")]
by_pair = C.defaultdict(dict)
if len(sys.argv) > 2:
    for g in G:
        if g["cfg"].get("hard"): by_pair[g["cfg"]["game"]]["hard"] = g
    for l in open(sys.argv[2] + "/games.jsonl", encoding="utf-8"):
        g = json.loads(l); k = g["cfg"]["game"]
        if k in by_pair: by_pair[k]["base"] = g
else:
    for g in G:
        c = g["cfg"]
        if c.get("pair") is None: continue
        by_pair[c["pair"]]["hard" if c.get("hard") else "base"] = g

def seat_view(g, seat):
    p = g["players"][seat]; pid = p["pid"]
    fin = {f["pid"]: f for f in g["final"]}
    me = fin[pid]; ranks = sorted(g["final"], key=lambda f: (-f["edicts"], -f["treasury"]))
    rank = [f["pid"] for f in ranks].index(pid) + 1
    last = {}
    for r in g["rec"]["turns"]:
        if r["pid"] == pid: last = r
    return dict(edicts=me["edicts"], win=g["winner"] == pid, rank=rank, treasury=me["treasury"], kinds=last.get("edictKinds", {}),
                culture=p["culture"], n=len(g["players"]), others=st.mean(f["edicts"] for f in g["final"] if f["pid"] != pid))

rows = []
for k, d in sorted(by_pair.items()):
    if "hard" not in d or "base" not in d: continue
    seat = d["hard"]["cfg"]["hard"][0]
    rows.append((seat_view(d["hard"], seat), seat_view(d["base"], seat)))
n = len(rows)
if not n: sys.exit("no complete pairs in " + run)

def mse(xs):
    m = st.mean(xs); s = st.stdev(xs) if len(xs) > 1 else 0
    return m, s / math.sqrt(len(xs))

dE = [h["edicts"] - b["edicts"] for h, b in rows]
m, se = mse(dE)
wh = sum(h["win"] for h, _ in rows); wb = sum(b["win"] for _, b in rows)
fair = st.mean(1 / h["n"] for h, _ in rows)
print(f"{n} paired games  (players: {sorted(C.Counter(h['n'] for h,_ in rows).items())})")
print(f"Edicts, same seat:   hard {st.mean(h['edicts'] for h,_ in rows):.2f}  vs normal {st.mean(b['edicts'] for _,b in rows):.2f}   "
      f"difference {m:+.2f} ± {se:.2f} (1 SE)   hard better in {sum(x>0 for x in dE)}, worse in {sum(x<0 for x in dE)}, same in {sum(x==0 for x in dE)}")
print(f"Wins, same seat:     hard {wh}/{n} ({wh/n:.0%})  vs normal {wb}/{n} ({wb/n:.0%})   (an even share would be {fair:.0%})")
print(f"Mean rank:           hard {st.mean(h['rank'] for h,_ in rows):.2f}  vs normal {st.mean(b['rank'] for _,b in rows):.2f}")
print(f"Rivals' Edicts:      in hard games {st.mean(h['others'] for h,_ in rows):.2f}  vs normal {st.mean(b['others'] for _,b in rows):.2f}")
print(f"Final Treasury:      hard {st.median(h['treasury'] for h,_ in rows):,.0f}  vs normal {st.median(b['treasury'] for _,b in rows):,.0f} (median)")
kh = C.Counter(); kb = C.Counter()
for h, b in rows:
    kh.update(h["kinds"]); kb.update(b["kinds"])
print("Edict kinds (per game):  " + "  ".join(f"{k} {kh[k]/n:.2f} vs {kb[k]/n:.2f}" for k in sorted(set(kh) | set(kb))))
