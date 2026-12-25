"""culture_objectives.py <run> [<base run>] [--all-seats] — does each culture play toward its own objectives?

Every culture's objectives are read from the data (AI_TEMPERAMENT and CULTURES), not typed here:
  Domains        -> its agenda Edicts (Industry: Wealth, Wonder · Prowess: Vassalize, Imperium · Piety: Living Saints ·
                    Cunning: Duress) and Sovereign Standing in its own Domains
  war >= 3       -> wars declared, Battles won against players, Captures, Vassalize
  fights         -> siege: Sieges won · raid: Pillage / Intercept Caravan / Sabotage / Raze · battle: Battles won ·
                    defend: Captures suffered (lower is better) · proxy: Alliance turns
  troops         -> share of turns 20+ with an Army of its own troops (not Levies)
  bandits        -> hunt / police: Bandit Battles won · harness: Foster Rebellion · wall: Walls (Improve)
  cunning        -> chaos / profit / punish: Cunning actions passed · profit: gold Extorted from players · influence: Influence spent
  piety          -> convert: Send Missionaries + Spread Truth · crusade: Sacred War · insulate: mean Public Order ·
                    ally: Alliance turns
  trade          -> all / cartel: mean Trade Agreements
  style          -> Engine: Holdings, Monuments, final Treasury · Control: mean Public Order
One run: every seat (or, for a --hard rotate / all run, the hard seats). Two runs with the same seed (run = --hard rotate | all,
base = --hard none): each hard seat against the same seat in the base game (paired).
"""
import json, sys, os, math, collections as C, statistics as st

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import importlib.util, ce_paths
_spec = importlib.util.spec_from_file_location("rd", os.path.join(os.path.dirname(__file__), "..", ce_paths.DATA_FILE))
RD = importlib.util.module_from_spec(_spec)
_old = sys.stdout; sys.stdout = open(os.devnull, "w")
try: _spec.loader.exec_module(RD)
finally: sys.stdout = _old
TEMP, CULT = RD.AI_TEMPERAMENT, RD.CULTURES
PO_MAX, SOV = RD.PO_MAX, RD.STANDING_THRESHOLDS["Sovereign"]
AGENDA = {"Industry": ["Wealth", "Wonder"], "Prowess": ["Vassalize", "Imperium"], "Piety": ["Living Saints"], "Cunning": ["Duress"]}
DKEY = {"Industry": "ind", "Prowess": "pro", "Cunning": "cun", "Piety": "pie"}
CUN_ACTS = {"Raze", "Foster Rebellion", "Intercept Caravan", "Sabotage", "Destabilize", "Extort"}
RAID_ACTS = {"Pillage", "Intercept Caravan", "Sabotage", "Raze"}


def objectives(cul):
    """[(kpi, label)] this culture is meant to push, from its temperament + Domains."""
    t, c = TEMP.get(cul, {}), CULT.get(cul, {})
    out = []
    for d in c.get("domains", []):
        for e in AGENDA.get(d, []): out.append(("E:" + e, e))
        out.append(("sov:" + d, "Sov " + d))
    if (t.get("war") or 0) >= 3: out += [("wars", "wars"), ("pbw", "Battles won v players"), ("cap", "Captures"), ("E:Vassalize", "Vassalize")]
    f = t.get("fights")
    out += {"siege": [("siegew", "Sieges won")], "raid": [("raids", "raids")], "battle": [("pbw", "Battles won v players")],
            "defend": [("capd", "Captures suffered")], "proxy": [("allied", "Alliance turns %")]}.get(f, [])
    tr = [k for k in t.get("troop_keys", []) if k != "Levy"]
    if tr and t.get("troops") not in (["Warriors", "Levies"],): out.append(("troops", "own troops %"))
    out += {"hunt": [("bbw", "Bandit wins")], "police": [("bbw", "Bandit wins")], "harness": [("A:Foster Rebellion", "Foster Rebellion")],
            "wall": [("walls", "Walls")]}.get(t.get("bandits"), [])
    cu = t.get("cunning")
    if cu in ("chaos", "profit", "punish"): out.append(("cunacts", "Cunning acts"))
    if cu == "profit": out.append(("taken", "gold Extorted"))
    if cu == "influence": out.append(("inflspent", "Influence voted"))
    out += {"convert": [("convert", "Missionaries+Spread")], "crusade": [("A:Sacred War", "Sacred War")], "insulate": [("po", "mean PO")],
            "ally": [("allied", "Alliance turns %")]}.get(t.get("piety"), [])
    if t.get("trade") in ("all", "cartel"): out.append(("trade", "Trade Agreements"))
    if t.get("style") == "Engine": out += [("hold", "Holdings"), ("E:Monument", "Monuments"), ("treas", "Treasury k")]
    if t.get("style") == "Control": out.append(("po", "mean PO"))
    seen, res = set(), []
    for k, l in out:
        if k not in seen: seen.add(k); res.append((k, l))
    return res


def seat_kpis(g, seat):
    p = g["players"][seat]; pid = p["pid"]; cul = p["culture"]
    T = [r for r in g["rec"]["turns"] if r["pid"] == pid]
    last = T[-1] if T else {}
    kinds = last.get("edictKinds", {}) or {}
    K = C.Counter()
    K["won"] = 1 if pid in (g.get("winners") or [g.get("winner")]) else 0
    K["top"] = 1 if g.get("winner") == pid else 0
    fin = {f["pid"]: f for f in g["final"]}[pid]
    K["edicts"] = fin["edicts"]; K["vassal_end"] = 1 if fin.get("vassal") else 0
    for k, v in kinds.items(): K["E:" + k] = v
    for d, key in DKEY.items(): K["sov:" + d] = 1 if (last.get(key) or 0) >= SOV else 0
    for e in g["rec"]["events"]:
        if e["kind"] == "war" and e.get("a") == pid: K["wars"] += 1
        if e["kind"] == "capture" and e.get("a") == pid: K["cap"] += 1
        if e["kind"] == "capture" and e.get("b") == pid: K["capd"] += 1
        if e["kind"] == "sack" and e.get("a") == pid: K["sack"] += 1
    for b in g["rec"]["battles"]:
        A, B = b.get("A") or {}, b.get("B") or {}
        side = "A" if str(A.get("pid")) == str(pid) else "B" if str(B.get("pid")) == str(pid) else None
        if not side: continue
        vb = "bandit" in (B if side == "A" else A)
        if vb:
            if b.get("win") == side: K["bbw"] += 1
        else:
            K["pb"] += 1
            if b.get("win") == side: K["pbw"] += 1
    for s in g["rec"].get("sieges", []):
        if s.get("by") == pid:
            K["sieges"] += 1
            if s.get("why") in ("capture", "sack"): K["siegew"] += 1
    for t_, p_, dom, act, out in g["rec"]["envoys"]:
        if p_ != pid or out not in ("Passed", "Endorsed") or not act: continue
        K["A:" + act] += 1
        if act in RAID_ACTS: K["raids"] += 1
        if act in CUN_ACTS: K["cunacts"] += 1
        if act in ("Send Missionaries", "Spread Truth"): K["convert"] += 1
    for t_, p_, c_, v in g["rec"]["ledger"]:
        if p_ == pid and str(c_).startswith("Extort from Player") and v > 0: K["taken"] += v
    for t_, p_, c_, v in g["rec"]["ledger"]:
        if p_ == pid and c_ == "~doubt": K["doubt_in"] += v
    n = max(1, len(T))
    K["po"] = sum(r.get("po", 0) for r in T) / n
    K["saint_turns"] = sum(1 for r in T if (r.get("po") or 0) >= PO_MAX)
    K["allied"] = 100 * sum(1 for r in T if r.get("allied")) / n
    K["trade"] = sum(r.get("trade_pacts", 0) for r in T) / n
    K["inflspent"] = sum((r.get("support", 0) or 0) + (r.get("oppose", 0) or 0) for r in T)
    K["hold"] = last.get("holdingsActive", 0); K["treas"] = fin["treasury"] / 1000; K["setts"] = fin.get("settlements", 0)
    K["walls"] = sum(1 for r in T for i in (r.get("improved") or []) if "Wall" in i or "Palisade" in i)
    tr = set(k for k in TEMP.get(cul, {}).get("troop_keys", []) if k != "Levy")
    late = [r for r in T if r["t"] >= 20]
    K["troops"] = 100 * sum(1 for r in late if any(a.get("retinue") in tr and (a.get("count") or 0) > 0 for a in (r.get("army") or []))) / max(1, len(late))
    first = [r["t"] for r in T if any(a.get("retinue") in tr and (a.get("count") or 0) > 0 for a in (r.get("army") or []))]
    K["troop_t"] = first[0] if first else None
    return cul, K


def load(path):
    with open(os.path.join(path, "games.jsonl"), encoding="utf-8") as f:
        for l in f:
            if l.strip(): yield json.loads(l)


def fmt(v):
    if v is None: return "-"
    return f"{v:.2f}" if abs(v) < 10 else f"{v:.0f}" if abs(v) >= 100 else f"{v:.1f}"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    all_seats = "--all-seats" in sys.argv
    run = args[0]; base = args[1] if len(args) > 1 else None
    H = C.defaultdict(list); B = C.defaultdict(list)
    if base:
        want = {}
        for g in load(run):
            for s in (g["cfg"].get("hard") or []): want.setdefault(g["cfg"]["game"], []).append(s)
            for s in (g["cfg"].get("hard") or []):
                cul, K = seat_kpis(g, s); H[cul].append((g["cfg"]["game"], s, K))
        BK = {}
        for g in load(base):
            for s in want.get(g["cfg"]["game"], []): BK[(g["cfg"]["game"], s)] = seat_kpis(g, s)[1]
        for cul in H:
            H[cul] = [(k, s, K) for k, s, K in H[cul] if (k, s) in BK]
            B[cul] = [(k, s, BK[(k, s)]) for k, s, _ in H[cul]]
    else:
        for g in load(run):
            seats = range(len(g["players"])) if all_seats or not g["cfg"].get("hard") else g["cfg"]["hard"]
            for s in seats:
                cul, K = seat_kpis(g, s); H[cul].append((g["cfg"]["game"], s, K))
    mean = lambda L, k: (st.mean([K[k] for _, _, K in L if K[k] is not None]) if any(K[k] is not None for _, _, K in L) else None)
    print(f"{'culture':16} {'n':>3} {'win%':>11} {'edicts':>11}  objectives (" + ("hard vs same seat normal" if base else "mean per seat") + ")")
    tot = C.Counter()
    for cul in sorted(H, key=lambda c: list(TEMP).index(c) if c in TEMP else 99):
        L = H[cul]; n = len(L)
        if not n: continue
        w = 100 * mean(L, "won"); e = mean(L, "edicts")
        if base:
            Lb = B[cul]; wb = 100 * mean(Lb, "won"); eb = mean(Lb, "edicts")
            head = f"{cul:16} {n:>3} {w:4.0f} v {wb:3.0f} {e:4.2f} v {eb:4.2f}"
        else:
            head = f"{cul:16} {n:>3} {w:11.0f} {e:11.2f}"
        parts = []
        for k, lab in objectives(cul):
            v = mean(L, k)
            parts.append(f"{lab} {fmt(v)}" + (f"/{fmt(mean(B[cul], k))}" if base else ""))
        print(head + "  " + " | ".join(parts))
        for k in ("won", "edicts"):
            tot[k] += sum(K[k] for _, _, K in L); tot["b" + k] += sum(K[k] for _, _, K in B.get(cul, []))
        tot["n"] += n
    if tot["n"]:
        print(f"{'ALL':16} {tot['n']:>3} win {100*tot['won']/tot['n']:.1f}%" + (f" v {100*tot['bwon']/tot['n']:.1f}%" if base else "")
              + f"  edicts {tot['edicts']/tot['n']:.2f}" + (f" v {tot['bedicts']/tot['n']:.2f}" if base else ""))


if __name__ == "__main__":
    main()
