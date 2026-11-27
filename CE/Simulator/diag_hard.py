"""diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went."""
import json, sys, collections as C, statistics as st
G=[json.loads(l) for l in open(sys.argv[1]+"/games.jsonl",encoding="utf-8")]
P=C.defaultdict(dict)
if len(sys.argv)>2:
    for g in G:
        if g["cfg"].get("hard"): P[g["cfg"]["game"]]["h"]=g
    for l in open(sys.argv[2]+"/games.jsonl",encoding="utf-8"):
        g=json.loads(l)
        if g["cfg"]["game"] in P: P[g["cfg"]["game"]]["b"]=g
else:
  for g in G:
    c=g["cfg"]
    if c.get("pair") is not None: P[c["pair"]]["h" if c.get("hard") else "b"]=g
agg={"h":C.defaultdict(list),"b":C.defaultdict(list)}; led={"h":C.Counter(),"b":C.Counter()}; acts={"h":C.Counter(),"b":C.Counter()}; pom={"h":C.Counter(),"b":C.Counter()}
n=0
for k,d in P.items():
    if len(d)<2: continue
    n+=1; s=d["h"]["cfg"]["hard"][0]
    for v in "hb":
        g=d[v]; pid=g["players"][s]["pid"]; R=[r for r in g["rec"]["turns"] if r["pid"]==pid]
        for t in (5,10,15,20,30,40):
            r=[x for x in R if x["t"]==t]
            if r:
                r=r[0]
                for f in ("treasury","po","settlements","holdingsActive","armies","retinues","edicts"): agg[v][(f,t)].append(r[f])
        for r in R:
            for a in r["acts"]: acts[v][a[1] or "(failed)"]+=1
            for m in r.get("pom",[]): pom[v][m.rsplit(" ",1)[0]]+=int(m.rsplit(" ",1)[1])
        for t_,p_,c_,v_ in g["rec"]["ledger"]:
            if p_==pid and not c_.startswith("~"): led[v][c_.split(" by")[0][:28]]+=v_
print(n,"pairs")
for key in sorted(agg["h"]): print(f"{key[0]:15} t{key[1]:<3} hard {st.mean(agg['h'][key]):9.1f}   normal {st.mean(agg['b'][key]):9.1f}")
print("\ngold by ledger category (per game):")
for c in sorted(set(led["h"])|set(led["b"]),key=lambda c:-abs(led["h"][c]-led["b"][c]))[:18]: print(f"  {c:30} hard {led['h'][c]/n:10,.0f}   normal {led['b'][c]/n:10,.0f}")
print("\nactions (per game):")
for c in sorted(set(acts["h"])|set(acts["b"]),key=lambda c:-abs(acts["h"][c]-acts["b"][c]))[:14]: print(f"  {c:22} hard {acts['h'][c]/n:6.1f}   normal {acts['b'][c]/n:6.1f}")
print("\nPublic Order modifiers (turn-points per game):")
for c in sorted(set(pom["h"])|set(pom["b"]),key=lambda c:-abs(pom["h"][c]-pom["b"][c]))[:10]: print(f"  {c:22} hard {pom['h'][c]/n:6.1f}   normal {pom['b'][c]/n:6.1f}")
