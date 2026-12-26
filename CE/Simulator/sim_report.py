"""sim_report.py <run> [--base <run>] — the simulator run report: lab_out/sim/<run>/report.html (+ report.md).

Written from games.jsonl alone (streamed one game at a time), after the layout of SIM_REPORT_2026-12-07.md:
  0 Headlines (flags from quick_check's bands)   1 How games end        2 Cultures            3 Where Renown comes from
  4 Timeline                                     5 Domains              6 Economy             7 War and Forces
  8 Bandits                                      9 Edicts and voting   10 Monuments and Wonders 11 Holdings
 12 Ages and maps                               13 Diagnostics
With --base, every comparable figure shows base -> this run, and the timeline charts draw the base run as a second line.
Win index: each game's win is shared by its winners (1/k each) and scaled by the player count, so a fair seat scores 1.00.
Names go through the data's display layer (Company, Sellswords, Renown, Edict). Rows the records don't support are left out.
report.html is an interactive page (Dec 22 2026): report_pack.py packs every game and seat row of the run and its base into it, and report/core.js
+ app.js redraw every view in the browser for the games and players picked in the filter row. Only the sections in WHOLE are fixed tables.
report.md keeps all the sections above as text. report/check_report.js <report.html> <run folder> checks the page's sums against the CSVs.
analyse_sim.py calls write() after its CSV / parquet outputs; run this file on its own to rebuild only the report.
"""
import sys, os, re, json, html, math, argparse, statistics as st, collections as C
from pathlib import Path

HERE = Path(__file__).resolve().parent
CE = HERE.parent
DOMS = ["Industry", "Prowess", "Cunning", "Piety"]
DK = {"Industry": "ind", "Prowess": "pro", "Cunning": "cun", "Piety": "pie"}
OUTS = ["Endorsed", "Passed", "Failed", "Condemned"]

# ---------------------------------------------------------------- data (display layer, Monuments, thresholds)
def _load_rd():
    sys.path.insert(0, str(CE))
    try:
        import ce_paths; ce_paths.install(verbose=False)
    except Exception:
        pass
    o = sys.stdout; sys.stdout = open(os.devnull, "w")
    try:
        import renown_data as rd
    finally:
        sys.stdout = o
    return rd
RD = _load_rd()
ST = RD.STANDING_THRESHOLDS
MONS = {k for k, v in RD.NODES.items() if v.get("monument")}
def unlock_dom(n):
    u = str(RD.NODES.get(n, {}).get("unlock", ""))
    m = re.search(r"Sovereign (\w+)", u)
    return m.group(1) if m else ("3 Established" if "Established" in u else "?")
STANCE = {c: (v or {}).get("bandits", "") for c, v in getattr(RD, "AI_TEMPERAMENT", {}).items()}
AGE_RISING = {a: (v or {}).get("rising") for a, v in getattr(RD, "AGES", {}).items()}
disp = getattr(RD, "display_text", lambda s: s)
def D(s): return disp(str(s)) if s is not None else ""
def stand(v): return "S" if v >= ST["Sovereign"] else "E" if v >= ST["Established"] else "R" if v >= ST["Rising"] else "U"

def mean(a): a = list(a); return sum(a) / len(a) if a else float("nan")
def med(a): a = sorted(a); return a[len(a) // 2] if a else float("nan")
def pct(n, d): return 100.0 * n / d if d else float("nan")
def isnum(x): return isinstance(x, (int, float)) and not isinstance(x, bool) and not (isinstance(x, float) and math.isnan(x))

ETH = getattr(RD, "ENVOY_OUTCOME_THRESHOLDS", {"Condemned": -4, "Failed": 0, "Endorsed": 4})
def tout(net):
    return "Condemned" if net <= ETH["Condemned"] else "Failed" if net <= ETH["Failed"] else "Endorsed" if net >= ETH["Endorsed"] else "Passed"

def norm_ledger(k):
    k = re.sub(r"^Extort from Player \d+$", "Extort from players", k)
    k = re.sub(r"^Extorted by Player \d+ \((.*)\)$", r"Extorted by players (\1)", k)
    k = re.sub(r"^Extorted by Bandits\b.*", "Extorted by Bandits", k)
    k = re.sub(r"^Bandit Extort from Player \d+$", "Bandit Extort from players", k)
    k = re.sub(r"^Extorted by Player \d+$", "Extorted by players", k)
    k = re.sub(r"\b(Passed|Endorsed) ", "", k)
    return k

# ---------------------------------------------------------------- one pass over a run
def digest(run):
    from report_pack import in_play, near_held, own_gold, per_craft
    run = Path(run); per = per_craft(board_data(run))
    R = dict(name=run.name, games=0, seats=[], game=[], tl=C.defaultdict(lambda: C.defaultdict(float)), tl_n=C.Counter(),
             ledger=C.Counter(), gsrc=C.Counter(), extort_pp=C.Counter(), extort_bandit=C.Counter(), spawns=C.Counter(),
             battles=C.Counter(), sieges=C.Counter(), treaties=C.Counter(), env=C.defaultdict(C.Counter), env_act=C.defaultdict(C.Counter),
             free_act=C.Counter(), flags=C.Counter(), flags_handled=C.Counter(), stuck=C.Counter(), era_start={}, era_build=C.Counter(),
             mon_games=C.Counter(), mon_turns=C.defaultdict(list), mon_builders=C.defaultdict(C.Counter), max_t=0, cfg={},
             camps_t=C.defaultdict(list), war_t=C.Counter(), vote=C.defaultdict(C.Counter), jest=C.Counter(), jest_flip=C.Counter(),
             infl=C.defaultdict(lambda: C.defaultdict(C.Counter)), isrc=C.defaultdict(lambda: [0, [], 0.0]), ipool=[0.0, 0], equip=C.defaultdict(C.Counter), lead=C.defaultdict(lambda: [0, 0, 0]))
    handled = re.compile(r"offered as the next action|move the Army on the map|Restore \(automatic\)|^[^:]+: once per |"
                         r"Place the Village on the map|^Pillage: |that Army may perform another Prowess action")
    cf = run / "config.json"
    if cf.exists(): R["cfg"] = json.loads(cf.read_text(encoding="utf8"))
    with open(run / "games.jsonl", encoding="utf8") as f:
        for line in f:
            if not line.strip(): continue
            g = json.loads(line); rec = g["rec"]; cfg = g["cfg"]; R["games"] += 1; gid = cfg["game"]
            P = {p["pid"]: p for p in g["players"]}; n = len(P)
            W = [w for w in (g.get("winners") or [g.get("winner")]) if w is not None]
            sides = g.get("sides") or []
            side_of = {pid: s for s in sides for pid in s.get("pids", [])}
            fin = {f_["pid"]: f_ for f_ in g["final"]}
            score = {pid: (+f_.get("edicts", 0)) * 1e7 + max(+f_.get("treasury", 0), -9e6) - (1e9 if f_.get("vassal") else 0) for pid, f_ in fin.items()}
            top = max(score.values()) if score else 0
            T = rec["turns"]; R["max_t"] = max(R["max_t"], g["turns"])
            ct = min((r["t"] for r in T if r.get("era") == "Collapse"), default=None)
            dbat = C.Counter()
            for b in rec.get("battles", []):
                if "Bandit" in b.get("src", "") or ct is None or b["t"] < ct: continue
                for X in ("A", "B"):
                    q = (b.get(X) or {}).get("pid")
                    if q is not None: dbat[int(q) if str(q).isdigit() else q] += 1
            yr = C.defaultdict(dict)
            for r in T:
                if r["t"] % 4 == 0: yr[r["t"] // 4][r["pid"]] = +r.get("edicts", 0) or 0
            iseat = C.defaultdict(dict)   # Influence by source (turn records from Dec 17 2026 on): seat -> source -> [first turn, total]
            for r in T:
                src = r.get("inflSrc")
                if src is None: continue
                R["ipool"][0] += +r.get("infl", 0) or 0
                for k, v in src:
                    k = re.sub(r"^Vassal Player \d+$", "From Vassals", re.sub(r"^Suzerain Player \d+ takes$", "Taken by Suzerain", k))
                    X = iseat[r["pid"]].setdefault(k, [r["t"], 0]); X[1] += v
            if iseat: R["ipool"][1] += len(P)
            for pid_, d in iseat.items():
                for k, (ft, tot) in d.items():
                    if tot: A_ = R["isrc"][k]; A_[0] += 1; A_[1].append(ft); A_[2] += tot
            for r in T:   # Influence: the pool each player-turn and what it committed (Support / Oppose)
                c = +r.get("cun", 0) or 0; sd = stand(c)
                for key in (("cun", {"S": "Sovereign", "E": "Established", "R": "Rising", "U": "Untested"}[sd]), ("era", r.get("era", "")), ("cul", P[r["pid"]]["culture"])):
                    X = R["infl"][key[0]][key[1]]; X["n"] += 1; X["pool"] += +r.get("infl", 0) or 0
                    X["sup"] += +r.get("support", 0) or 0; X["opp"] += +r.get("oppose", 0) or 0
            by = C.defaultdict(list)
            for r in T: by[r["pid"]].append(r)
            # era starts, camps, wars
            for r in T:
                e = r.get("era")
                if e and (e not in R["era_start"] or r["t"] < R["era_start"][e]): R["era_start"][e] = r["t"]
            cmax = C.defaultdict(int)
            for r in T:
                cmax[r["t"]] = max(cmax[r["t"]], +r.get("camps", 0) or 0)
            for t, v in cmax.items(): R["camps_t"][t].append(v)
            # battles
            pb = 0; bb = 0
            for b in rec.get("battles", []):
                src = b.get("src", "")
                if "Bandit" in src:
                    bb += 1; ps = "A" if "pid" in (b.get("A") or {}) else "B"
                    R["battles"]["bandit"] += 1; R["battles"]["bandit_won"] += (b.get("win") == ps)
                else:
                    pb += 1; R["battles"]["player"] += 1; R["battles"]["player_att_won"] += (b.get("win") == "A")
                    R["battles"]["kind:" + src] += 1
            for s in rec.get("sieges", []): R["sieges"][s.get("why") or "open"] += 1
            ev = C.Counter(); first_war = None
            for e in rec.get("events", []):
                k = e.get("kind"); ev[k] += 1
                if k == "treaty": R["treaties"][e.get("type", "?")] += 1
                if k == "war" and (first_war is None or e["t"] < first_war): first_war = e["t"]
            for x in rec.get("spawns", []): R["spawns"][x[1]] += 1
            for t, frm, to, amt, src in rec.get("extort", []):
                src = re.sub(r"^(Passed|Endorsed) ", "", re.sub(r"^Pillage of .*", "Pillage", str(src)))
                if frm == "camp" or to == "camp": R["extort_bandit"][(("from camps" if frm == "camp" else "to camps"), src)] += amt
                elif isnum(frm) and isnum(to): R["extort_pp"][src] += amt
            ledger, gsrc = in_play(rec)
            for t, pid, k, v in ledger:
                if str(k).startswith("~"): continue
                R["ledger"][norm_ledger(str(k))] += v
            held_at = near_held(rec["turns"]) if per else {}
            for t, pid, sea, d in gsrc:
                for h, v in own_gold(d, sea, held_at.get((t, pid), []), per).items(): R["gsrc"][h] += v
            for t, pid, src, act, out in rec.get("envoys", []):
                d0 = str(src).split(" ")[0]
                if d0 in DK: R["env"][d0][out] += 1; R["env_act"][d0][act or "(none)"] += (out in ("Passed", "Endorsed"))
                else: R["free_act"][act or "(none)"] += 1
            for t, pid, a, fl in rec.get("flags", []):
                fl2 = re.sub(r"Player \d+", "a player", re.sub(r"\(Map ▸ 📍 place .*", "", str(fl)))
                fl2 = re.sub(r"^(Settlements|Armies|Cities) \d+ / \d+ allowed in (\w+).*", r"\1 over the Era cap (\2)", fl2)
                (R["flags_handled"] if handled.search(str(fl)) else R["flags"])[fl2[:140]] += 1
            # votes: [t, owner, Domain, council, innate, sup, opp, net, outcome, [[voter, S|O, Influence, effective]], pivotal voters, fixed]
            for v in rec.get("votes", []):
                t, own, dom, cou, inn, sup, opp, net, out, V, piv, fixed = (v + [None] * 12)[:12]
                if fixed: R["vote"]["(fixed)"]["edicts"] += 1; continue
                d = dom if dom in DK else "Holding / other"; X = R["vote"][d]; X["edicts"] += 1
                V = V or []; S_ = [x for x in V if x[1] == "S"]; O_ = [x for x in V if x[1] == "O"]
                X["sv"] += len(S_); X["ov"] += len(O_); X["ab"] += max(0, n - 1 - len(V))
                X["sx"] += sum(+x[2] or 0 for x in S_); X["se"] += sum(+x[3] or 0 for x in S_)
                X["ox"] += sum(+x[2] or 0 for x in O_); X["oe"] += sum(+x[3] or 0 for x in O_)
                X["anyo"] += bool(O_); X["piv"] += bool(piv); X["inn"] += +inn or 0
                cut = sum(max(0, (+x[2] or 0) - (+x[3] or 0)) for x in O_)
                if cut and isnum(net):
                    R["jest"]["edicts"] += 1; R["jest"]["inf"] += cut
                    was = tout(net - cut)
                    if was != out: R["jest_flip"][f"{was} → {out}"] += 1
            for s in rec.get("stuck", []): R["stuck"][(s.get("ph", "?"), str(s.get("waiting", "?")))] += 1
            # monuments built in this game
            seen_m = {}
            for r in T:
                for h in r.get("held") or []:
                    h = h.rstrip("*")
                    if h in MONS:
                        key = (r["pid"], h)
                        if key not in seen_m: seen_m[key] = r["t"]
            gm = set()
            for (pid, h), t in seen_m.items():
                gm.add(h); R["mon_turns"][h].append(t); R["mon_builders"][h][P[pid]["culture"]] += 1
            for h in gm: R["mon_games"][h] += 1
            # seats
            for pid, p in P.items():
                rs = sorted(by.get(pid, []), key=lambda r: r["t"])
                if not rs: continue
                last = rs[-1]; f_ = fin.get(pid, {})
                won = pid in W
                held_end = {h.rstrip("*") for h in (f_.get("held") or last.get("held") or [])}
                order = []
                for r in rs:
                    for h in r.get("held") or []:
                        h = h.rstrip("*")
                        if h not in order: order.append(h)
                first_kind = {}
                for r in rs:
                    for k, v in (r.get("edictKinds") or {}).items():
                        if v and k not in first_kind: first_kind[k] = r["t"]
                mons_first = sorted(t for (q, h), t in seen_m.items() if q == pid)
                coll = [r for r in rs if r.get("era") == "Collapse"]
                pre_c = [r for r in rs if coll and r["t"] < coll[0]["t"]]
                eb = C.Counter()
                for r in rs:
                    for a in r.get("acts") or []:
                        if "(Era)" in str(a[0]): eb[str(a[0]).replace(" (Era)", "")] += 1
                for k, v in eb.items(): R["era_build"][k] += v
                ren = +f_.get("edicts", last.get("edicts", 0)) or 0
                S = dict(game=gid, pid=pid, players=n, map=cfg.get("map"), age=g.get("age", ""), seat=p.get("seat"), culture=p["culture"],
                         heritage=p.get("faction", ""), archetype=p.get("archetype", ""), stance=STANCE.get(p["culture"], ""),
                         renown=ren, treasury=+f_.get("treasury", last.get("treasury", 0)) or 0, vassal=bool(f_.get("vassal")),
                         win_share=(1.0 / len(W)) if won else 0.0, win_index=(n / len(W)) if won else 0.0, won=won,
                         top=score.get(pid) == top, side_size=len(side_of.get(pid, {}).get("pids", [pid])),
                         kinds=dict(last.get("edictKinds") or {}), first_kind=first_kind,
                         dom={d: +last.get(DK[d], 0) or 0 for d in DOMS},
                         mons_end={h for h in held_end if h in MONS}, hold_end={h for h in held_end if h not in MONS},
                         first6=[h for h in order if h not in MONS][:6], first_mon=mons_first[0] if mons_first else None,
                         wonders=+last.get("wonders", 0) or 0, settlements=+f_.get("settlements", last.get("settlements", 0)) or 0,
                         holdings=+last.get("holdings", 0) or 0,
                         po=mean(+r.get("po", 0) or 0 for r in rs), debt_turns=sum(1 for r in rs if (+r.get("treasury", 0) or 0) < 0) / len(rs),
                         companies=mean(+r.get("armies", 0) or 0 for r in rs), supply=mean(+r.get("armyUp", 0) or 0 for r in rs),
                         support=mean(+r.get("support", 0) or 0 for r in rs), oppose=mean(+r.get("oppose", 0) or 0 for r in rs),
                         any_oppose=mean(1 if (+r.get("oppose", 0) or 0) > 0 else 0 for r in rs),
                         atwar=mean(1 if (+r.get("wars", 0) or 0) > 0 else 0 for r in rs),
                         t_pre_collapse=(pre_c[-1]["treasury"] if pre_c else None), t_end=last.get("treasury"),
                         pbattles=0)
                S["first_held"] = {}
                for r in rs:
                    for h in r.get("held") or []:
                        S["first_held"].setdefault(h.rstrip("*"), r["t"])
                # Infrastructure and Wonders (by name from Dec 18 2026; older runs: "improved" starts only)
                S["inf_start"], S["inf_done"], S["inf_lost"] = {}, {}, set()
                for r in rs:
                    for nm in r.get("improved") or []:
                        if nm in INFRA_ALL: S["inf_start"].setdefault(nm, r["t"])
                    for L_ in (r.get("infraNames") or [], r.get("wonderNames") or []):
                        for x in L_:
                            S["inf_start"].setdefault(x[0], r["t"])
                            if not (+x[1] or 0): S["inf_done"].setdefault(x[0], r["t"])
                S["inf_named"] = any("infraNames" in r for r in rs)
                S["inf_end"] = {x[0] for L_ in (last.get("infraNames") or [], last.get("wonderNames") or []) for x in L_ if not (+x[1] or 0)}
                for nm in WONDER_ALL:   # a Wonder build that vanished unfinished: lost the race (or the Settlement)
                    if nm in S["inf_start"] and nm not in S["inf_done"] and S["inf_named"] and not any(x[0] == nm for x in (last.get("wonderNames") or [])): S["inf_lost"].add(nm)
                S["bcut"] = max(((r.get("buildCut") or 0) for r in rs), default=0)
                S["aggr"] = (+((getattr(RD, "AI_TEMPERAMENT", {}).get(p["culture"]) or {}).get("war", 0) or 0)) >= 3
                pre = [r for r in rs if ct is not None and r["t"] == ct - 1]
                S["comp_pre"] = (+pre[0].get("armies", 0) or 0) if pre else None
                S["comp_end"] = +last.get("armies", 0) or 0
                dec = [r for r in rs if ct is not None and r["t"] >= ct]
                S["dec_war"] = mean(1 if (+r.get("wars", 0) or 0) > 0 else 0 for r in dec) if dec else float("nan")
                S["dec_bat"] = dbat.get(pid, 0)
                S["yr_rank"] = {}
                for y, d in yr.items():
                    if pid in d: S["yr_rank"][y] = 1 + sum(1 for q, v in d.items() if v > d[pid])
                for y, d in yr.items():   # the Year's Renown leader(s): did they finish top / on the winning side?
                    if pid in d and d[pid] == max(d.values()):
                        L = R["lead"][y]; L[0] += 1; L[1] += score.get(pid) == top; L[2] += won
                for a in last.get("army") or []:   # Forces at the end: Retinue and equipment tiers
                    if not (+a.get("count", 0) or 0): continue
                    R["equip"]["Retinue"][D(a.get("retinue", ""))] += 1
                    # a Ranged Weapon carried with a Crude melee weapon counts as Ranged (that is what the Force fights with); otherwise the melee weapon's tier
                    wt = (RD.WEAPONS.get(a.get("weapon")) or {}).get("tier") or "none"
                    if a.get("ranged") in RD.RANGED and wt in ("none", "Crude"): wt = "Ranged"
                    R["equip"]["Weapon tier"][wt] += 1; R["equip"]["Weapon"][D(a.get("ranged") if wt == "Ranged" else a.get("weapon") or "none")] += 1
                    R["equip"]["Armour tier"][(RD.ARMORS.get(a.get("armor")) or {}).get("tier") or "none"] += 1
                    R["equip"]["Shield tier"][(RD.SHIELDS.get(a.get("shield")) or {}).get("tier") or "none"] += 1
                    R["equip"]["w:" + p["culture"]][wt] += 1
                R["seats"].append(S)
                for r in rs:
                    t = r["t"]; L = R["tl"][t]; R["tl_n"][t] += 1
                    L["renown"] += +r.get("edicts", 0) or 0; L["holdings"] += +r.get("holdings", 0) or 0
                    L["settlements"] += +r.get("settlements", 0) or 0; L["treasury"] += +r.get("treasury", 0) or 0
                    L["po"] += +r.get("po", 0) or 0; L["debt"] += (+r.get("treasury", 0) or 0) < 0
                    L["companies"] += +r.get("armies", 0) or 0; L["allied"] += bool(r.get("allied"))
                    L["atwar"] += (+r.get("wars", 0) or 0) > 0; L["monuments"] += +r.get("monuments", 0) or 0
                    for d in DOMS: L[DK[d]] += +r.get(DK[d], 0) or 0
            ends = g.get("endReason", "")
            R["game"].append(dict(game=gid, players=n, map=cfg.get("map"), age=g.get("age", ""), turns=g["turns"], end=ends,
                                  winners=len(W), win_side=max((len(side_of.get(w, {}).get("pids", [w])) for w in W), default=1),
                                  sides=[len(s.get("pids", [])) for s in sides], side_won=[any(w in s.get("pids", []) for w in W) for s in sides],
                                  wars=ev["war"], first_war=first_war, captures=ev["capture"], sacks=ev["sack"],
                                  converts=ev["convert_start"], converts_done=ev["convert_done"], pbattles=pb, bbattles=bb,
                                  mon_built=len(gm), stuck=len(rec.get("stuck", [])), ms=g.get("ms", 0),
                                  vassals=sum(1 for f_ in g["final"] if f_.get("vassal"))))
    return R

# ---------------------------------------------------------------- the data a run was played with (its board.html)
def board_data(run):
    run = Path(run); f = run / "board.html"
    if not f.exists(): f = run.parent / f"board_{run.name}.html"   # a batch run on a frozen board kept beside its folder
    if not f.exists():   # the page the run names in its settings, as long as it hasn't been rebuilt since
        try:
            c = json.loads((run / "config.json").read_text(encoding="utf8")); here = Path(__file__).resolve().parent; f = next(x for x in (here / c["board"], here.parent / c["board"]) if x.exists())
            if abs(f.stat().st_mtime * 1000 - c["boardMtime"]) > 2000: return None
        except Exception: return None
    h = f.read_text(encoding="utf8", errors="ignore"); i = h.find("const DATA = ")
    if i < 0: return None
    try: return json.JSONDecoder().raw_decode(h, i + len("const DATA = "))[0]
    except Exception: return None

def text_changes(da, db):
    """[(kind, name, base text, run text)] for every Holding / Monument / Infrastructure / Wonder / action whose text differs,
    and [(constant, base, run)] for changed scalar rules constants."""
    out = []
    for key, field, kind in (("records", "innate_raw", None), ("infra", "effect_raw", "Infrastructure"), ("wonders", "effect_raw", "Wonder")):
        A_, B_ = (da or {}).get(key) or {}, (db or {}).get(key) or {}
        for n in sorted(set(A_) | set(B_)):
            a, b = (A_.get(n) or {}).get(field), (B_.get(n) or {}).get(field)
            if a != b:
                k = kind or ("Monument" if (A_.get(n) or B_.get(n) or {}).get("monument") else "Holding")
                out.append((k, n, b or "—", a or "—"))
    A_, B_ = (da or {}).get("actions") or {}, (db or {}).get("actions") or {}
    for n in sorted(set(A_) | set(B_)):
        for fld in ("effect", "endorsed", "cost", "requires"):
            a, b = (A_.get(n) or {}).get(fld), (B_.get(n) or {}).get(fld)
            if a != b: out.append(("Action", f"{n} ({fld})", str(b or "—"), str(a or "—")))
    consts = []
    A_, B_ = (da or {}).get("rulesConst") or {}, (db or {}).get("rulesConst") or {}
    for k in sorted(set(A_) | set(B_)):
        a, b = A_.get(k), B_.get(k)
        if a != b and all(isinstance(x, (int, float, str, bool, type(None))) for x in (a, b)): consts.append((k, b, a))
    return out, consts

INFRA_ALL = set(getattr(RD, "INFRASTRUCTURE", {}) or {})
WONDER_ALL = {k for k, v in (getattr(RD, "INFRASTRUCTURE", {}) or {}).items() if v.get("tier") == "Wondrous"}
INFRA_TIERS = ["Primitive", "Developed", "Sophisticated", "Prodigious", "Wondrous"]

def hold_stats(R_, h):
    S_ = R_["seats"]; ns = len(S_) or 1; ng = len(R_["game"]) or 1
    ever = [s for s in S_ if h in s.get("first_held", {})]; end = [s for s in S_ if h in s["hold_end"] or h in s["mons_end"]]
    rest = [s for s in S_ if s not in end]
    w1, w0 = mean(s["win_index"] for s in end), mean(s["win_index"] for s in rest)
    games = len({s["game"] for s in ever})
    return dict(ever=pct(len(ever), ns), games=pct(games, ng), turn=med([s["first_held"][h] for s in ever]) if ever else float("nan"),
                end=pct(len(end), ns), w1=w1, w0=w0, lift=(w1 / w0 if w0 else float("nan")), n=len(end),
                cults=C.Counter(s["culture"] for s in ever))

# ---------------------------------------------------------------- formatting
def fnum(v, nd=None):
    if v is None or (isinstance(v, float) and math.isnan(v)): return "—"
    if isinstance(v, str): return v
    if isinstance(v, int) and nd is None: return f"{v:,}"
    a = abs(v)
    if nd is not None: return f"{v:,.{nd}f}"
    if a >= 100000: return f"{v/1000:,.0f}k"
    if a >= 10000: return f"{v/1000:,.1f}k"
    if a >= 100: return f"{v:,.0f}"
    if a >= 10: return f"{v:.1f}"
    return f"{v:.2f}"
def fpct(v): return "—" if v is None or (isinstance(v, float) and math.isnan(v)) else f"{v:.0f}%"
def cmp(v, b, f=fnum):
    """'b → v' when a base value exists."""
    if b is None: return f(v)
    return f'<span class=base>{f(b)}</span> → {f(v)}'
def esc(s): return html.escape(str(s))
JC = "Jester's Court"
def J_flip_sorted(A): return A["jest_flip"].most_common()

class Doc:
    def __init__(self): self.secs = []; self.md = []; self.last = 0
    def section(self, sid, title, body, note=""):
        self.secs.append((sid, title, f'<section id="{sid}"><h2>{esc(title)}</h2>' + (f'<p class=note>{note}</p>' if note else "") + body + "</section>"))
        self.md[self.last:self.last] = [f"\n## {title}\n"] + ([re.sub(r"<[^>]+>", "", note), ""] if note else []); self.last = len(self.md)

def table(cols, rows, sort=True, md=None, heat=None, cls=""):
    """cols: [(label, align)]; rows: [[cell...]] where a cell is a value or (display, sortkey, style)."""
    h = "".join(f'<th class="{a}">{esc(c)}</th>' for c, a in cols)
    body = []
    for r in rows:
        tds = []
        for (c, a), x in zip(cols, r):
            if isinstance(x, tuple):
                disp_, key, sty = (x + (None, None))[:3]
                tds.append(f'<td class="{a}" data-v="{esc(key if key is not None else disp_)}"' + (f' style="{sty}"' if sty else "") + f">{disp_}</td>")
            else:
                tds.append(f'<td class="{a}" data-v="{esc(x if isnum(x) else x)}">{fnum(x) if isnum(x) else x}</td>')
        body.append("<tr>" + "".join(tds) + "</tr>")
    if md is not None:
        strip = lambda s: re.sub(r"<[^>]+>", "", str(s))
        md.append("| " + " | ".join(c for c, _ in cols) + " |"); md.append("|" + "---|" * len(cols))
        for r in rows: md.append("| " + " | ".join(strip(x[0] if isinstance(x, tuple) else (fnum(x) if isnum(x) else x)) for x in r) + " |")
        md.append("")
    return f'<div class=tw><table class="t {"sortable" if sort else ""} {cls}"><thead><tr>{h}</tr></thead><tbody>{"".join(body)}</tbody></table></div>'

# sequential (blue, light->dark) and diverging (blue <-> red, gray midpoint) cell fills
SEQ = ["#cce3fd", "#b6d5f8", "#9dc8f7", "#84b9f3", "#6aabf1", "#519ced", "#338ced", "#257de0", "#2370cd", "#1b64be", "#1757ac", "#0f4a96"]
DIV_LO = ["#f6d4d4", "#f1a9a9", "#ec7c7c", "#ec4647"]; DIV_HI = ["#cce3fd", "#9dc8f7", "#6aabf1", "#257de0"]
def seq_cell(v, lo, hi, txt=None):
    if v is None or (isinstance(v, float) and math.isnan(v)): return ("—", -1e9)
    i = 0 if hi <= lo else max(0, min(len(SEQ) - 1, int((v - lo) / (hi - lo) * (len(SEQ) - 1) + .5)))
    ink = "#ffffff" if i >= 6 else "#191919"
    return (txt if txt is not None else fnum(v), v, f"background:{SEQ[i]};color:{ink}")
def div_cell(v, mid, span, txt=None):
    if v is None or (isinstance(v, float) and math.isnan(v)): return ("—", -1e9)
    x = (v - mid) / span if span else 0
    if abs(x) < 0.08: bg, ink = "var(--mid)", "var(--ink)"
    else:
        k = min(3, int(abs(x) * 4)); bg = (DIV_HI if x > 0 else DIV_LO)[k]; ink = "#ffffff" if k >= 3 else "#191919"
    return (txt if txt is not None else fnum(v), v, f"background:{bg};color:{ink}")

# ---------------------------------------------------------------- charts (SVG; hover tooltips via data-tip)
def nice_step(raw):
    if raw <= 0: return 1
    e = 10 ** math.floor(math.log10(raw)); f = raw / e
    return (1 if f <= 1 else 2 if f <= 2 else 2.5 if f <= 2.5 else 5 if f <= 5 else 10) * e

def line_chart(series, title, ylab="", vlines=(), w=560, h=210, fy=fnum, yzero=False):
    """series: [(name, [(x, y)], slot)] — slot 1 = this run, 2 = base. One y axis."""
    pts = [(x, y) for _, s, _ in series for x, y in s if isnum(y)]
    if not pts: return ""
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); x1 = x1 if x1 > x0 else x0 + 1
    y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
    if yzero or y0 > 0: y0 = min(0, y0)
    if y1 <= y0: y1 = y0 + 1
    stp = nice_step((y1 - y0) / 4); y0 = math.floor(y0 / stp) * stp; y1 = math.ceil(y1 / stp) * stp
    L, Rm, Tm, B = 46, 64, 26, 24
    X = lambda x: L + (x - x0) / (x1 - x0) * (w - L - Rm); Y = lambda y: h - B - (y - y0) / (y1 - y0) * (h - Tm - B)
    o = [f'<svg viewBox="0 0 {w} {h}" class=chart role=img aria-label="{esc(title)}"><text x={L} y=14 class=ct>{esc(title)}</text>']
    for k in range(int(round((y1 - y0) / stp)) + 1):
        yv = y0 + stp * k; yy = Y(yv)
        o.append(f'<line x1={L} x2={w-Rm} y1={yy:.1f} y2={yy:.1f} class=grid /><text x={L-6} y={yy+3:.1f} class=tk text-anchor=end>{esc(fy(yv))}</text>')
    if y0 < 0 < y1: o.append(f'<line x1={L} x2={w-Rm} y1={Y(0):.1f} y2={Y(0):.1f} class=base0 />')
    for xv, lab in vlines:
        if x0 <= xv <= x1:
            o.append(f'<line x1={X(xv):.1f} x2={X(xv):.1f} y1={Tm} y2={h-B} class=vl /><text x={X(xv)+3:.1f} y={Tm+8} class=vlt>{esc(lab)}</text>')
    o.append(f'<line x1={L} x2={w-Rm} y1={h-B} y2={h-B} class=axis /><text x={L} y={h-6} class=tk>{fnum(x0,0)}</text><text x={w-Rm} y={h-6} class=tk text-anchor=end>turn {fnum(x1,0)}</text>')
    ends = []
    for name, s, slot in series:
        s = [(x, y) for x, y in s if isnum(y)]
        if not s: continue
        d = " ".join(f"{X(x):.1f},{Y(y):.1f}" for x, y in s)
        o.append(f'<polyline points="{d}" class="ln s{slot}" />')
        ends.append([Y(s[-1][1]) + 3, X(s[-1][0]) + 5, name])
    if len(ends) > 1:
        ends.sort()
        for i in range(1, len(ends)):
            if ends[i][0] - ends[i - 1][0] < 11: ends[i][0] = ends[i - 1][0] + 11
        for yy, xx, nm in ends: o.append(f'<text x={xx:.1f} y={yy:.1f} class="el">{esc(nm)}</text>')
    xs = sorted({x for _, s, _ in series for x, _ in s})
    look = [{x: y for x, y in s} for _, s, _ in series]
    for i, x in enumerate(xs):
        xa = X(xs[i - 1]) if i else X(x); xb = X(xs[i + 1]) if i + 1 < len(xs) else X(x)
        l, r = (xa + X(x)) / 2, (X(x) + xb) / 2
        tip = f"turn {x}" + "".join(f"\n{nm}: {fy(look[j][x])}" for j, (nm, _, _) in enumerate(series) if x in look[j] and isnum(look[j][x]))
        o.append(f'<rect x={l:.1f} y={Tm} width={max(1,r-l):.1f} height={h-Tm-B} class=hit data-tip="{esc(tip)}" data-cx="{X(x):.1f}" />')
    o.append(f'<line class=cross x1=0 x2=0 y1={Tm} y2={h-B} />')
    if len(series) > 1:
        lg = "".join(f'<span class=lg><i class="sw s{slot}"></i>{esc(nm)}</span>' for nm, _, slot in series)
        return f'<figure class=fig><div class=legend>{lg}</div>{"".join(o)}</svg></figure>'
    return f'<figure class=fig>{"".join(o)}</svg></figure>'

def hbars(items, title, ref=None, reflab="", fx=fnum, w=560, base=None):
    """items: [(label, value)] one series (this run); base: {label: value} drawn as a tick mark."""
    items = [(l, v) for l, v in items if isnum(v)]
    if not items: return ""
    vals = [v for _, v in items] + ([ref] if ref is not None else []) + ([v for v in (base or {}).values() if isnum(v)])
    lo, hi = min(0, min(vals)), max(vals); hi = hi if hi > lo else lo + 1
    bh, gap, L, Rm, Tm = 16, 8, 150, 70, 24
    h = Tm + len(items) * (bh + gap) + 10
    X = lambda v: L + (v - lo) / (hi - lo) * (w - L - Rm)
    o = [f'<svg viewBox="0 0 {w} {h}" class=chart role=img aria-label="{esc(title)}"><text x={L} y=14 class=ct>{esc(title)}</text>']
    for i, (lab, v) in enumerate(items):
        y = Tm + i * (bh + gap); x0, x1 = X(0), X(v); r = min(4, abs(x1 - x0))
        if x1 >= x0: d = f"M{x0:.1f},{y} H{x1-r:.1f} Q{x1:.1f},{y} {x1:.1f},{y+r} V{y+bh-r} Q{x1:.1f},{y+bh} {x1-r:.1f},{y+bh} H{x0:.1f} Z"
        else: d = f"M{x0:.1f},{y} H{x1+r:.1f} Q{x1:.1f},{y} {x1:.1f},{y+r} V{y+bh-r} Q{x1:.1f},{y+bh} {x1+r:.1f},{y+bh} H{x0:.1f} Z"
        tip = f"{D(lab)}: {fx(v)}" + (f"\nbase: {fx(base[lab])}" if base and lab in base and isnum(base[lab]) else "")
        o.append(f'<text x={L-8} y={y+bh-4} class=bl text-anchor=end>{esc(D(lab))}</text><path d="{d}" class="bar s1" />'
                 f'<text x={max(x0, x1, X(base[lab]) if base and isnum(base.get(lab)) else x0)+6:.1f} y={y+bh-4} class=bv>{esc(fx(v))}</text>')
        if base and lab in base and isnum(base[lab]):
            bx = X(base[lab]); o.append(f'<line x1={bx:.1f} x2={bx:.1f} y1={y-2} y2={y+bh+2} class="btick" />')
        o.append(f'<rect x=0 y={y-gap/2} width={w} height={bh+gap} class=hit data-tip="{esc(tip)}" />')
    if ref is not None:
        o.append(f'<line x1={X(ref):.1f} x2={X(ref):.1f} y1={Tm-4} y2={h-6} class=ref /><text x={X(ref)+3:.1f} y={Tm-6} class=tk>{esc(reflab)}</text>')
    o.append(f'<line x1={X(0):.1f} x2={X(0):.1f} y1={Tm-4} y2={h-6} class=axis />')
    lg = f'<div class=legend><span class=lg><i class="sw s1"></i>this run</span><span class=lg><i class="sw tickk"></i>base</span></div>' if base else ""
    return f'<figure class=fig>{lg}{"".join(o)}</svg></figure>'

# ---------------------------------------------------------------- the report
def write(run, base=None, out=None):
    run = Path(run)
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as ex:   # each run is read twice (digest for report.md, rows for the page): side by side
        pk = [ex.submit(packed, str(r)) if r else None for r in (run, base)]
        A = digest(run); B = digest(Path(base)) if base else None; blobs = [x.result() if x else "" for x in pk]
    S, G = A["seats"], A["game"]; ns, ng = len(S), len(G)
    if not ng: print("no games in", run); return
    doc = Doc(); md = doc.md
    years = A["max_t"] <= 4 * getattr(RD, "GAME_YEARS", 10) and getattr(RD, "YEAR_TRACK", False)
    pcs = sorted({g["players"] for g in G}); maps = sorted({g["map"] for g in G})
    bS, bG = (B["seats"], B["game"]) if B else (None, None)
    def bval(f):
        try: return f(B) if B else None
        except Exception: return None

    # ---- shared per-seat stats
    def by(key, rows=None):
        d = C.defaultdict(list)
        for s in (rows if rows is not None else S): d[s[key]].append(s)
        return d
    def wi(rows): return mean(s["win_index"] for s in rows)
    cult = by("culture"); bcult = C.defaultdict(list)
    for s in (bS or []): bcult[s["culture"]].append(s)
    wis = {c: wi(v) for c, v in cult.items()}
    sd = st.pstdev(list(wis.values())) if len(wis) > 1 else 0
    LAS = lambda G_: pct(sum(1 for g in G_ if "Alliance" in g["end"]), len(G_))

    # ---- 0 headlines
    H = []
    def head(txt, flag=False): H.append((txt, flag))
    lim = sum(1 for g in G if "Alliance" not in g["end"])
    head(f"<b>{ng} games</b>, {ns} seats; {fpct(pct(lim, ng))} reach the turn limit, {fpct(LAS(G))} end by Last Alliance Standing"
         + (f" (base {fpct(LAS(bG))})" if B else "") + ".")
    head(f"Winners per game {cmp(mean(g['winners'] for g in G), bval(lambda b: mean(g['winners'] for g in b['game'])))}; "
         f"a player alone wins {fpct(pct(sum(1 for g in G if g['winners'] == 1), ng))} of games.")
    hi_c = max(wis, key=wis.get); lo_c = min(wis, key=wis.get)
    head(f"Culture win index (1.00 = fair) runs from <b>{esc(hi_c)} {wis[hi_c]:.2f}</b> to <b>{esc(lo_c)} {wis[lo_c]:.2f}</b>; "
         f"spread (sd) {cmp(sd, bval(lambda b: st.pstdev([mean(x['win_index'] for x in v) for v in by('culture', b['seats']).values()])))}.",
         flag=wis[hi_c] > 1.6 or wis[lo_c] < 0.6)
    kinds = C.Counter()
    for s in S: kinds.update(s["kinds"])
    tk = sum(kinds.values()) or 1
    if kinds:
        k1 = kinds.most_common(1)[0]
        head(f"Renown per seat {cmp(mean(s['renown'] for s in S), bval(lambda b: mean(s['renown'] for s in b['seats'])))}; "
             f"{esc(D(k1[0]))} gives {fpct(pct(k1[1], tk))} of it.")
    debt_end = pct(sum(1 for s in S if s["treasury"] < 0), ns)
    head(f"Seats ending in debt {cmp(debt_end, bval(lambda b: pct(sum(1 for s in b['seats'] if s['treasury'] < 0), len(b['seats']))), fpct)}.", flag=debt_end > 30)
    wars = mean(g["wars"] for g in G); fw = [g["first_war"] for g in G if g["first_war"] is not None]
    head(f"Wars declared per game {cmp(wars, bval(lambda b: mean(g['wars'] for g in b['game'])))}; first war median turn {fnum(med(fw), 0) if fw else '—'}; "
         f"player battles per game {cmp(mean(g['pbattles'] for g in G), bval(lambda b: mean(g['pbattles'] for g in b['game'])))}.")
    hot = sorted(((c, mean(s["atwar"] for s in v)) for c, v in cult.items()), key=lambda x: -x[1])
    if hot and hot[0][1] > 0.5: head(f"At War more than half the time: {', '.join(f'{esc(c)} {100*v:.0f}%' for c, v in hot if v > .5)}.", flag=True)
    env_all = C.Counter()
    for d in DOMS: env_all.update(A["env"][d])
    for d in DOMS:
        c_ = A["env"][d]; n_ = sum(c_.values())
        if n_ and (c_["Endorsed"] / n_ > .7 or (c_["Failed"] + c_["Condemned"]) / n_ > .4):
            head(f"{d} Edicts: {fpct(pct(c_['Endorsed'], n_))} Endorsed, {fpct(pct(c_['Failed'] + c_['Condemned'], n_))} Failed or Condemned.", flag=True)
    opp = mean(s["oppose"] for s in S)
    if opp < 0.5: head(f"Oppose is rare: {opp:.2f} Influence a player-turn (the AI table is cooperative).", flag=True)
    stuck = sum(g["stuck"] for g in G)
    head(f"Stuck vote slots: {stuck}.", flag=stuck > 0)
    hb = "<ul class=heads>" + "".join(f'<li class="{"flag" if f_ else ""}">' + ('<span class=st>⚠ flag</span> ' if f_ else "") + t + "</li>" for t, f_ in H) + "</ul>"
    md[:] = ["- " + ("⚠ " if f_ else "") + re.sub(r"<[^>]+>", "", t) for t, f_ in H]
    doc.section("headlines", "Headlines", hb, "Flags use quick_check's bands (win index outside 0.6–1.6, Endorsed above 70%, Failed + Condemned above 40%, "
                "a culture At War more than half its turns, Oppose under 0.5) plus debt above 30%. Flags are things to look at, not verdicts.")

    # ---- 0b changed since the base run (the boards each run was played with)
    if B:
        da, db = board_data(run), board_data(base)
        if da and db:
            ch, consts = text_changes(da, db)
            body = ""
            if ch:
                rows = []
                for k, n, bt, at in ch:
                    nm = n.split(" (")[0]
                    if k in ("Holding", "Monument"):
                        a_, b_ = hold_stats(A, nm), hold_stats(B, nm)
                        cell = lambda f, x, y: (f'<span class=base>{f(y)}</span> → {f(x)}', x)
                        rows.append([esc(k), esc(D(nm)), f'<span class=base>{esc(D(bt))}</span> → {esc(D(at))}', cell(fpct, a_["ever"], b_["ever"]),
                                     cell(lambda v: fnum(v, 0), a_["turn"], b_["turn"]), cell(fpct, a_["end"], b_["end"]),
                                     (f'<span class=base>{b_["lift"]:.2f}</span> → {a_["lift"]:.2f}' if a_["n"] >= 10 and b_["n"] >= 10 else "—", a_["lift"]),
                                     esc(", ".join(c for c, _ in a_["cults"].most_common(3)))])
                    else:
                        rows.append([esc(k), esc(D(n)), f'<span class=base>{esc(D(bt))}</span> → {esc(D(at))}', "", "", "", "", ""])
                body += table([("Kind", "l"), ("Name", "l"), ("Text: base / now", "l"), ("Seats that built it", "r"), ("First built (median turn)", "r"),
                               ("Held at end", "r"), ("Lift (win index with ÷ without)", "r"), ("Main builders now", "l")], rows, md=md)
            if consts:
                body += "<h3>Rules constants</h3>" + table([("Constant", "l"), ("Base", "r"), ("Now", "r")], [[esc(k), esc(str(b)), esc(str(a))] for k, b, a in consts], md=md)
            if not body: body = "<p>No text or constant differs between the two boards.</p>"
            doc.section("changed", "Changed since the base run", body, "From each run's own board.html. Lift needs ten holders at the end in both runs. Base value shown grey → this run.")

    # ---- 1 how games end
    ends = C.Counter(g["end"] for g in G); bends = C.Counter(g["end"] for g in (bG or []))
    rows = [[esc(e), n_, fpct(pct(n_, ng)), fnum(med([g["turns"] for g in G if g["end"] == e]), 0)] + ([fpct(pct(bends[e], len(bG)))] if B else []) for e, n_ in ends.most_common()]
    body = table([("End", "l"), ("Games", "r"), ("Share", "r"), ("Median turn", "r")] + ([("Base share", "r")] if B else []), rows, md=md)
    wc = C.Counter(g["winners"] for g in G)
    body += "<h3>Winners per game</h3>" + table([("Winners", "r"), ("Games", "r"), ("Share", "r")], [[k, v, fpct(pct(v, ng))] for k, v in sorted(wc.items())], md=md)
    ss = C.defaultdict(lambda: [0, 0])
    for g in G:
        if "Alliance" in g["end"]: continue
        for sz, w in zip(g["sides"], g["side_won"]): ss[sz][0] += 1; ss[sz][1] += w
    if ss:
        body += "<h3>Win rate by side size (turn-limit games)</h3>" + table([("Side size at the end", "r"), ("Sides", "r"), ("Won", "r")],
                [[k, v[0], fpct(pct(v[1], v[0]))] for k, v in sorted(ss.items())], md=md)
    doc.section("endings", "1. How games end", body, "A side is an Alliance plus its Vassals; the whole winning side shares the win.")

    # ---- 2 cultures
    rows = []
    for c, v in sorted(cult.items(), key=lambda x: -wis[x[0]]):
        b = bcult.get(c)
        rows.append([esc(c), len(v), div_cell(wis[c], 1.0, 0.8, (f'<span class=base>{wi(b):.2f}</span> → ' if b else "") + f"{wis[c]:.2f}"),
                     fpct(pct(sum(s["top"] for s in v), len(v))), mean(s["renown"] for s in v), mean(s["treasury"] for s in v),
                     fpct(pct(sum(s["treasury"] < 0 for s in v), len(v))), mean(s["po"] for s in v), mean(s["companies"] for s in v),
                     mean(len(s["mons_end"]) for s in v), fpct(100 * mean(s["atwar"] for s in v)), esc(STANCE.get(c, "")), esc(v[0]["archetype"])])
    body = table([("Culture", "l"), ("Seats", "r"), ("Win index", "r"), ("Top seat", "r"), ("Renown", "r"), ("End Treasury", "r"), ("In debt", "r"),
                  ("Public Order", "r"), ("Forces", "r"), ("Monuments", "r"), ("At War", "r"), ("Bandits", "l"), ("Archetype", "l")], rows, md=md)
    body += hbars(sorted(wis.items(), key=lambda x: -x[1]), "Win index by culture (1.00 = fair share)", ref=1.0, reflab="fair",
                  base={c: wi(v) for c, v in bcult.items()} if B else None)
    if len(pcs) > 1:
        rows = []
        for c in sorted(cult, key=lambda c: -wis[c]):
            r = [esc(c)]
            for n_ in pcs:
                v = [s for s in cult[c] if s["players"] == n_]; r.append(div_cell(wi(v), 1.0, 0.8) if len(v) >= 5 else "—")
            rows.append(r)
        body += "<h3>Win index by player count</h3>" + table([("Culture", "l")] + [(f"{n_}p", "r") for n_ in pcs], rows, md=md)
    for key, lab in (("heritage", "Heritage"), ("archetype", "Archetype")):
        grp = by(key)
        if len(grp) > 1:
            rows = [[esc(D(k)), len(v), div_cell(wi(v), 1.0, 0.8), mean(s["renown"] for s in v)] for k, v in sorted(grp.items(), key=lambda x: -wi(x[1])) if len(v) >= 5]
            body += f"<h3>{lab}s</h3>" + table([(lab, "l"), ("Seats", "r"), ("Win index", "r"), ("Renown", "r")], rows, md=md)
    rows = []
    for n_ in pcs:
        r = [f"{n_} players"]
        for k in range(max(pcs)): v = [s for s in S if s["players"] == n_ and s["seat"] == k]; r.append(div_cell(wi(v), 1.0, 0.8) if v else "")
        rows.append(r)
    body += "<h3>Seat order</h3>" + table([("Game", "l")] + [(f"Seat {k}", "r") for k in range(max(pcs))], rows, md=md)
    doc.section("cultures", "2. Cultures", body, "Win index: the win shared by the winning side, scaled by the player count (1.00 = a fair share). "
                "Top seat: most Renown, then Treasury (Vassals last). Seat 0 is the first Host. Cells: blue above fair, red below.")

    # ---- 3 renown sources
    rows = []
    bk = C.Counter()
    for s in (bS or []): bk.update(s["kinds"])
    for k, v in kinds.most_common():
        scor = [s for s in S if s["kinds"].get(k)]
        cs = sorted(((c, mean(s["kinds"].get(k, 0) for s in vv)) for c, vv in cult.items()), key=lambda x: -x[1])[:3]
        rows.append([esc(D(k)), (cmp(pct(v, tk), pct(bk[k], sum(bk.values()) or 1) if B else None, fpct), pct(v, tk)), v / ns,
                     fpct(pct(len(scor), ns)), fnum(med([s["first_kind"][k] for s in scor if k in s["first_kind"]]), 0), esc(", ".join(c for c, _ in cs))])
    body = table([("Source", "l"), ("Share of Renown", "r"), ("Per seat", "r"), ("Seats scoring", "r"), ("Median first turn", "r"), ("Top cultures", "l")], rows, md=md)
    step = 4 if years else 5
    marks = list(range(step, A["max_t"] + 1, step))
    if A["max_t"] not in marks: marks.append(A["max_t"])
    tl = A["tl"]; tn = A["tl_n"]
    avg = lambda R_, k, t: R_["tl"][t][k] / R_["tl_n"][t] if R_["tl_n"][t] else float("nan")
    rows = []; prev = 0
    for i, t in enumerate(marks):
        v = avg(A, "renown", t); rows.append([(f"Year {t // 4}" if years else f"turns {t-step+1}–{t}"), v - prev]); prev = v
    body += "<h3>Renown gained per " + ("Year" if years else f"{step} turns") + "</h3>" + table([("Period", "l"), ("Renown gained per seat", "r")], rows, sort=False, md=md)
    doc.section("renown", "3. Where Renown comes from", body, "Each scored Edict kind at the end of the game, from the seats' records.")

    # ---- 3b what decides games
    rows = []
    for y in sorted(A["lead"]):
        n_, t_, w_ = A["lead"][y]; b_ = B["lead"].get(y) if B else None
        rows.append([f"Year {y}", n_, (cmp(pct(t_, n_), pct(b_[1], b_[0]) if b_ and b_[0] else None, fpct), pct(t_, n_)), fpct(pct(w_, n_))])
    body = "<h3>Does the Renown leader hold on?</h3>" + table([("At the end of", "l"), ("Leading seats", "r"), ("Finish top", "r"), ("On the winning side", "r")], rows, sort=False, md=md)
    tops = [s for s in S if s["top"]]
    rk = C.Counter(s["yr_rank"].get(5) for s in tops if 5 in s["yr_rank"])
    if rk:
        body += "<p>Top seats' Renown rank at the end of Year 5: " + ", ".join(f"{k}{'st' if k == 1 else 'nd' if k == 2 else 'rd' if k == 3 else 'th'} {pct(v, sum(rk.values())):.0f}%" for k, v in sorted(rk.items())) + ".</p>"
    met = [("Renown", "renown"), ("Holdings", "holdings"), ("Settlements", "settlements"), ("Monuments", None), ("End Treasury", "treasury"),
           ("Public Order (mean)", "po"), ("Forces (mean)", "companies"), ("At War (share of turns)", "atwar"), ("Influence on Oppose", "oppose")]
    win = [s for s in S if s["win_index"] > 0]; lose = [s for s in S if s["win_index"] == 0]
    rows = []
    for lab, k in met:
        f = (lambda s: len(s["mons_end"])) if k is None else (lambda s, k=k: s[k])
        a, b = mean(f(s) for s in win), mean(f(s) for s in lose)
        rows.append([lab, a, b, div_cell(a / b if b else float("nan"), 1.0, 0.6, f"{a / b:.2f}" if b else "—")])
    body += "<h3>Winning seats against the rest</h3>" + table([("At the end", "l"), ("Winning side", "r"), ("Others", "r"), ("Ratio", "r")], rows, md=md)
    doc.section("decides", "3b. What decides games", body, "Leader = most Renown at the end of that Year (ties all count). Finish top = most Renown at the end, then Treasury.")

    # ---- 4 timeline
    eras = sorted(A["era_start"].items(), key=lambda x: x[1]); vl = [(t, e) for e, t in eras if t > 1]
    cols = [("Turn", "r")] + ([("Year", "r")] if years else []) + [("Era", "l"), ("Renown", "r"), ("Holdings", "r"), ("Settlements", "r"), ("Treasury", "r"),
            ("Public Order", "r"), ("In debt", "r"), ("Forces", "r"), ("Monuments", "r"), ("At War", "r"), ("In an Alliance", "r"), ("Camps on the map", "r"), ("Seats left", "r")]
    rows = []
    for t in [1] + [m for m in marks]:
        if not tn[t]: continue
        era = max((e for e, s in eras if s <= t), key=lambda e: A["era_start"][e], default="")
        rows.append([t] + ([(t + 3) // 4] if years else []) + [esc(era), avg(A, "renown", t), avg(A, "holdings", t), avg(A, "settlements", t), avg(A, "treasury", t),
                     avg(A, "po", t), fpct(100 * avg(A, "debt", t)), avg(A, "companies", t), avg(A, "monuments", t), fpct(100 * avg(A, "atwar", t)),
                     fpct(100 * avg(A, "allied", t)), mean(A["camps_t"][t]), tn[t]])
    body = table(cols, rows, sort=False, md=md)
    ts = sorted(tl)
    def ser(R_, k, f=lambda v: v): return [(t, f(avg(R_, k, t))) for t in sorted(R_["tl"]) if R_["tl_n"][t]]
    grid = []
    for k, ttl, fy, f in (("renown", "Renown per seat", fnum, lambda v: v), ("treasury", "Treasury per seat", fnum, lambda v: v),
                          ("debt", "Seats in debt (%)", lambda v: f"{v:.0f}%", lambda v: 100 * v), ("holdings", "Holdings per seat", fnum, lambda v: v),
                          ("companies", "Forces per seat", fnum, lambda v: v), ("po", "Public Order", fnum, lambda v: v),
                          ("allied", "Seats in an Alliance (%)", lambda v: f"{v:.0f}%", lambda v: 100 * v), ("atwar", "Seats At War (%)", lambda v: f"{v:.0f}%", lambda v: 100 * v)):
        sr = [("this run", ser(A, k, f), 1)] + ([("base", ser(B, k, f), 2)] if B else [])
        grid.append(line_chart(sr, ttl, vlines=vl, fy=fy))
    body += '<div class=grid2>' + "".join(grid) + "</div>"
    doc.section("timeline", "4. Timeline", body, "All seats, at the end of each " + ("Year (Winter)" if years else f"{step} turns")
                + ". Games that end early by Last Alliance Standing drop out of later rows (Seats left). Era starts are marked on the charts.")

    # ---- 5 domains
    shape = C.Counter(); bshape = C.Counter()
    for s in S: sh = C.Counter(stand(v) for v in s["dom"].values()); shape[f"{sh['S']} Sovereign, {sh['E']} Established, {sh['R']} Rising"] += 1
    for s in (bS or []): sh = C.Counter(stand(v) for v in s["dom"].values()); bshape[f"{sh['S']} Sovereign, {sh['E']} Established, {sh['R']} Rising"] += 1
    rows = [[esc(k), (cmp(pct(v, ns), pct(bshape[k], len(bS)) if B else None, fpct), pct(v, ns))] for k, v in shape.most_common(8)]
    body = f"<p>Domain value at the end per seat: {cmp(mean(sum(s['dom'].values()) for s in S), bval(lambda b: mean(sum(s['dom'].values()) for s in b['seats'])))}. "
    body += f"Budget: 4 Untested + the Age's Rising (+{ST['Rising'] - ST['Untested']}) + DOMAIN_MAX {getattr(RD, 'DOMAIN_MAX', '?')} = {4 * ST['Untested'] + ST['Rising'] - ST['Untested'] + getattr(RD, 'DOMAIN_MAX', 0)}.</p>"
    body += table([("Final shape", "l"), ("Seats", "r")], rows, md=md)
    rows = []
    for c in sorted(cult, key=lambda c: -wis[c]):
        v = cult[c]; r = [esc(c)]
        for d in DOMS:
            m = mean(s["dom"][d] for s in v); r.append(seq_cell(pct(sum(s["dom"][d] >= ST["Sovereign"] for s in v), len(v)), 0, 100, f"{fpct(pct(sum(s['dom'][d] >= ST['Sovereign'] for s in v), len(v)))} · {m:.1f}"))
        rows.append(r)
    body += "<h3>Sovereign share and mean value by culture</h3>" + table([("Culture", "l")] + [(d, "r") for d in DOMS], rows, md=md)
    ages = by("age")
    if len(ages) > 1:
        rows = []
        for a, v in sorted(ages.items()):
            ad = AGE_RISING.get(a)
            rows.append([esc(a), esc(ad or "each picks"), len(v)] + [fpct(pct(sum(s["dom"][d] >= ST["Sovereign"] for s in v), len(v))) for d in DOMS]
                        + [fpct(pct(sum(s["dom"][ad] >= ST["Sovereign"] for s in v), len(v))) if ad else "—"])
        body += "<h3>Sovereign share by Age</h3>" + table([("Age", "l"), ("Starts Rising", "l"), ("Seats", "r")] + [(d, "r") for d in DOMS] + [("Age's Domain", "r")], rows, md=md)
    doc.section("domains", "5. Domains", body, "Standings at the end: Rising 3, Established 6, Sovereign 10.")

    # ---- 6 economy
    led = A["ledger"]; bled = B["ledger"] if B else C.Counter()
    inc = sorted(((k, v) for k, v in led.items() if v > 0), key=lambda x: -x[1])[:16]
    out_ = sorted(((k, v) for k, v in led.items() if v < 0), key=lambda x: x[1])[:14]
    mk = lambda L_: [[esc(D(k)), (cmp(v / ns, bled.get(k, 0) / len(bS) if B else None), v / ns)] for k, v in L_]
    body = '<div class=cols2><div><h3>Gold in, per seat over a game</h3>' + table([("Source", "l"), ("Per seat", "r")], mk(inc), md=md) + \
           '</div><div><h3>Gold out, per seat over a game</h3>' + table([("Cost", "l"), ("Per seat", "r")], mk(out_), md=md) + "</div></div>"
    body += "<p class=note>From the seats' ledgers, which record gold outside the Season's own income (Envoy costs, Extort, Muster, trade, tax and the Decline).</p>"
    if A["extort_pp"]:
        tot = sum(A["extort_pp"].values())
        rows = [[esc(D(k)), (cmp(v / ng, (B["extort_pp"].get(k, 0) / len(bG)) if B else None), v / ng), fpct(pct(v, tot))] for k, v in A["extort_pp"].most_common(12)]
        body += "<h3>Extort between players, per game, by source</h3>" + table([("Source", "l"), ("Per game", "r"), ("Share", "r")], rows, md=md)
    if A["gsrc"]:
        rows = [[esc(D(k)), v / ns] for k, v in A["gsrc"].most_common(15)]
        body += "<h3>Holding income by Holding, per seat over a game</h3>" + table([("Holding", "l"), ("Per seat", "r")], rows, md=md)
    rows = []
    for c in sorted(cult, key=lambda c: -wis[c]):
        v = [s for s in cult[c] if s["t_pre_collapse"] is not None]
        if not v: continue
        a, e = mean(s["t_pre_collapse"] for s in v), mean(s["t_end"] for s in v)
        rows.append([esc(c), a, e, div_cell(e - a, 0, max(1, abs(a)), fnum(e - a)), fpct(pct(sum(s["treasury"] < 0 for s in cult[c]), len(cult[c])))])
    if rows:
        body += "<h3>The Decline: Treasury before the Collapse Era and at the end</h3>" + table([("Culture", "l"), ("Before Collapse", "r"), ("End", "r"), ("Change", "r"), ("In debt at end", "r")], rows, md=md)
    doc.section("economy", "6. Economy", body)

    # ---- 7 war and companies
    g_ = lambda k, G_: mean(x[k] for x in G_)
    rws = [("Games with a war declared", lambda G_: fpct(pct(sum(1 for x in G_ if x["wars"]), len(G_)))),
           ("Wars declared", lambda G_: fnum(g_("wars", G_))),
           ("First war (median turn)", lambda G_: fnum(med([x["first_war"] for x in G_ if x["first_war"] is not None]), 0)),
           ("Battles between players", lambda G_: fnum(g_("pbattles", G_))),
           ("Captures", lambda G_: fnum(g_("captures", G_))), ("Sacks", lambda G_: fnum(g_("sacks", G_))),
           ("Convert attempts (completed)", lambda G_: f"{g_('converts', G_):.2f} ({g_('converts_done', G_):.2f})"),
           ("Seats that end as a Vassal", lambda G_: fpct(pct(sum(x['vassals'] for x in G_), sum(x['players'] for x in G_))))]
    rows = [[lab, (cmp(f(G), f(bG) if B else None, str), 0)] for lab, f in rws]
    bt = A["battles"]
    rows.append(["Attacker wins (player battles)", fpct(pct(bt["player_att_won"], bt["player"]))])
    tr = A["treaties"]; rows.append(["Treaties signed", ", ".join(f"{esc(D(k))} {v/ng:.2f}" for k, v in tr.most_common())])
    if A["sieges"]: rows.append(["Sieges by outcome", ", ".join(f"{esc(k)} {v/ng:.2f}" for k, v in A["sieges"].most_common())])
    rows.append(["Forces per player-turn", (cmp(mean(s["companies"] for s in S), bval(lambda b: mean(s["companies"] for s in b["seats"]))), 0)])
    rows.append(["Supply per player-turn", (cmp(mean(s["supply"] for s in S), bval(lambda b: mean(s["supply"] for s in b["seats"]))), 0)])
    body = table([("Per game", "l"), ("Value", "r")], rows, sort=False, md=md)
    mg = C.defaultdict(list)
    for x in G: mg[x["map"]].append(x)
    rows = [[esc(m), len(v), mean(s["renown"] for s in S if s["map"] == m), fpct(LAS(v)), g_("pbattles", v), g_("bbattles", v), g_("wars", v)] for m, v in sorted(mg.items())]
    body += "<h3>By map</h3>" + table([("Map", "l"), ("Games", "r"), ("Renown per seat", "r"), ("Last Alliance Standing", "r"), ("Player battles", "r"), ("Bandit battles", "r"), ("Wars", "r")], rows, md=md)
    eq = A["equip"]
    if eq:
        tiers = ["none", "Crude", "Cast", "Wrought", "Forged", "Crafted", "Ranged"]; th = lambda x: "Ranged Weapon" if x == "Ranged" else esc(getattr(RD, "display_tier", D)(x)) if x != "none" else x
        rows = []
        for k in ("Weapon tier", "Armour tier", "Shield tier"):
            t_ = sum(eq[k].values()) or 1
            rows.append([k] + [fpct(pct(eq[k].get(x, 0), t_)) for x in tiers])
        body += "<h3>Forces at the end: equipment tiers</h3>" + table([("", "l")] + [(th(x), "r") for x in tiers], rows, sort=False, md=md)
        t_ = sum(eq["Weapon"].values()) or 1
        body += "<p>Weapons: " + ", ".join(f"{esc(k)} {pct(v, t_):.0f}%" for k, v in eq["Weapon"].most_common()) + ".</p>"
        t_ = sum(eq["Retinue"].values()) or 1
        body += "<p>Retinues: " + ", ".join(f"{esc(k)} {pct(v, t_):.0f}%" for k, v in eq["Retinue"].most_common()) + ".</p>"
        rows = []
        for c in sorted(cult, key=lambda c: -wis[c]):
            w_ = eq.get("w:" + c) or C.Counter(); t_ = sum(w_.values())
            if t_: rows.append([esc(c), t_ / max(1, len(cult[c]))] + [fpct(pct(w_.get(x, 0), t_)) for x in tiers])
        body += "<h3>Weapon tier by culture</h3>" + table([("Culture", "l"), ("Forces per seat at end", "r")] + [(th(x), "r") for x in tiers], rows, md=md)
    doc.section("war", "7. War and Forces", body)

    # ---- 7b the Decline, by temperament (AI_TEMPERAMENT war 3+ keeps its Forces)
    rows = []
    for lab, grp in (("Aggressive (war 3+)", [s for s in S if s["aggr"]]), ("Others", [s for s in S if not s["aggr"]])):
        g2 = [s for s in grp if s["comp_pre"] is not None]
        if not g2: continue
        bg = None
        if B:
            bb = [s for s in B["seats"] if s.get("aggr") == (lab != "Others") and s.get("comp_pre") is not None]
            bg = bb or None
        f = lambda L_, k: mean(s[k] for s in L_ if isnum(s[k]))
        rows.append([lab, len(g2), (cmp(f(g2, "comp_pre"), f(bg, "comp_pre") if bg else None), 0), (cmp(f(g2, "comp_end"), f(bg, "comp_end") if bg else None), 0),
                     (cmp(f(g2, "dec_bat"), f(bg, "dec_bat") if bg else None), 0), fpct(100 * f(g2, "dec_war")),
                     fpct(pct(sum(s["treasury"] < 0 for s in g2), len(g2))), div_cell(wi(g2), 1.0, 0.8)])
    if rows:
        body = table([("Seats", "l"), ("n", "r"), ("Forces before Collapse", "r"), ("At the end", "r"), ("Player battles in the Decline", "r"),
                      ("At War in the Decline", "r"), ("In debt at end", "r"), ("Win index", "r")], rows, sort=False, md=md)
        doc.section("decline", "7b. The Decline", body, "From the Collapse Era to the end. Aggressive = AI_TEMPERAMENT war 3 or more (they keep their Forces; others thin to one unless threatened).")

    # ---- 7c wars and conquest (Dec 21 2026: war_report.py — the war gates, target response and conquest payoff, base -> this run)
    try:
        import war_report as WR
        pro = {c for c, v in (getattr(RD, "CULTURES", {}) or {}).items() if "Prowess" in ((v or {}).get("domains") or [])}
        wa = WR.digest(run, pro); wb = WR.digest(Path(base), pro) if base else None
        if wa and wa["W"]:
            fx = lambda v, k: fpct(v) if k == "pct" else fnum(v)
            rb = dict((n, v) for n, v, _ in WR.rows(wb)) if wb else {}
            body = table([("Measure", "l"), ("Value", "r")], [[esc(n), (cmp(v, rb.get(n), lambda x, k=k: fx(x, k)), v)] for n, v, k in WR.rows(wa)], sort=False, md=md)
            ba, bb = WR.bands(wa), (WR.bands(wb) if wb else None)
            for key, lab in (("year", "Year declared"), ("lead", "Attacker's Retinue lead at declaration"), ("bthreat", "Attacker's home Bandit threat at declaration")):
                old = {l: (n, c) for l, n, c in bb[key]} if bb else {}
                body += f"<h3>Wars ending in a Capture, by {esc(lab.lower())}</h3>" + table(
                    [(lab, "l"), ("Wars", "r"), ("Capture", "r")],
                    [[esc(l), (cmp(n, old.get(l, (None,))[0]), n), (cmp(c, old.get(l, (None, None))[1], fpct), c)] for l, n, c in ba[key]], sort=False, md=md)
            ga, gb = WR.seat_groups(wa), ({l: (n, w) for l, n, w in WR.seat_groups(wb)} if wb else {})
            body += "<h3>Win index by conquest</h3>" + table([("Seats", "l"), ("n", "r"), ("Win index", "r")],
                [[esc(l), (cmp(n, gb.get(l, (None,))[0]), n), div_cell(w, 1.0, 0.8, cmp(w, gb.get(l, (None, None))[1]))] for l, n, w in ga], sort=False, md=md)
            fa, fb = wa["foot"], (wb["foot"] if wb else C.Counter())
            if fa or fb:
                body += "<h3>Outmatched at war: what the AI lifted (per game)</h3>" + table([("Lift", "l"), ("Per game", "r")],
                    [[esc(k), (cmp(fa[k] / wa["games"], (fb[k] / wb["games"]) if wb else None), fa[k])] for k in sorted(set(fa) | set(fb), key=lambda k: -fa[k])], sort=False, md=md)
            doc.section("wars", "7c. Wars and conquest", body,
                        "Per war: attacker a declares on b. Capture = a captures one of b's Settlements within 16 turns. Target response over the next 8 turns. "
                        "Lead = a's live Retinues minus b's. Win index: 1.00 = fair share of wins.")
    except Exception as e:
        print("7c wars section skipped:", e)

    # ---- 8 bandits
    sp = A["spawns"]
    rows = [[f"Camps placed: {esc(k)}", sp[k] / ng] for k in sp]
    rows += [["Battles against Bandits", bt["bandit"] / ng], ["Players win against Bandits", fpct(pct(bt["bandit_won"], bt["bandit"]))]]
    lost = -sum(v for k, v in led.items() if "Bandit" in k and v < 0) / ns; gained = sum(v for k, v in led.items() if "Bandit" in k and v > 0) / ns
    rows += [["Gold lost to Bandits per seat", lost], ["Gold taken from Bandits per seat", gained]]
    body = table([("Per game", "l"), ("Value", "r")], rows, sort=False, md=md)
    stc = by("stance")
    if len(stc) > 1:
        rows = [[esc(k or "—"), len(v), div_cell(wi(v), 1.0, 0.8), mean(s["renown"] for s in v)] for k, v in sorted(stc.items(), key=lambda x: -wi(x[1]))]
        body += "<h3>By Bandit stance (culture temperament)</h3>" + table([("Stance", "l"), ("Seats", "r"), ("Win index", "r"), ("Renown", "r")], rows, md=md)
    doc.section("bandits", "8. Bandits", body)

    # ---- 9 edicts and voting
    rows = []
    for d in DOMS:
        c_ = A["env"][d]; n_ = sum(c_.values())
        if not n_: continue
        top_a = ", ".join(f"{esc(D(a))} {v/ns:.1f}" for a, v in A["env_act"][d].most_common(6) if a != "(none)")
        bc = B["env"][d] if B else None; bn = sum(bc.values()) if bc else 0
        rows.append([d, (cmp(n_ / ns, (bn / len(bS)) if B else None), n_ / ns)] + [fpct(pct(c_[o], n_)) for o in OUTS] + [top_a])
    body = table([("Domain", "l"), ("Edicts per seat", "r")] + [(o, "r") for o in OUTS] + [("Main actions passed, per seat", "l")], rows, md=md)
    fa = A["free_act"]
    if fa: body += f"<p>Free actions from Holdings and Standings: {sum(fa.values())/ns:.1f} per seat ({esc(', '.join(f'{D(a)} {v/ns:.1f}' for a, v in fa.most_common(6)))}).</p>"
    body += (f"<p>Influence on Support {cmp(mean(s['support'] for s in S), bval(lambda b: mean(s['support'] for s in b['seats'])))} and on Oppose "
             f"{cmp(mean(s['oppose'] for s in S), bval(lambda b: mean(s['oppose'] for s in b['seats'])))} per player-turn; any Oppose in "
             f"{fpct(100 * mean(s['any_oppose'] for s in S))} of player-turns.</p>")
    if A["vote"]:
        rows = []
        for d in DOMS + ["Holding / other"]:
            X = A["vote"].get(d)
            if not X or not X["edicts"]: continue
            e = X["edicts"]
            rows.append([d, e / ng, X["sv"] / e, X["ov"] / e, X["ab"] / e, X["sx"] / e, X["ox"] / e,
                         f'{X["se"] / e:.2f} / {X["oe"] / e:.2f}', fpct(pct(X["anyo"], e)), fpct(pct(X["piv"], e))])
        body += "<h3>Votes on each Edict</h3>" + table([("Edict", "l"), ("Per game", "r"), ("Supporters", "r"), ("Opposers", "r"), ("Abstain", "r"),
                 ("Support Influence", "r"), ("Oppose Influence", "r"), ("Counted (S / O)", "r"), ("Opposed at all", "r"), ("A vote decided it", "r")], rows, md=md)
        body += ("<p class=note>Per Edict. Abstain = seated players other than the owner who cast neither. Counted = Influence after effects that cut a vote "
                 "(Jester's Court on Oppose, Support caps). A vote decided it = removing one voter's Influence changes the outcome.</p>")
        J = A["jest"]; hold = sum(1 for s in S if JC in s["hold_end"])
        if J["edicts"]:
            body += (f"<p><b>{esc(D(JC))}</b> (First and second Oppose −1): it cut Oppose on {J['edicts'] / ng:.2f} Edicts per game, "
                     f"{J['inf'] / ng:.2f} Influence per game ({J['inf'] / max(1, hold):.2f} per seat holding it at the end, {hold} seats). "
                     f"Outcomes it changed: " + (", ".join(f"{k} {v / ng:.2f}" for k, v in J_flip_sorted(A)) or "none") + " per game.</p>")
    if A["infl"]:
        def irows(key, order=None):
            D_ = A["infl"][key]; ks = order or sorted(D_, key=lambda k: -(D_[k]["sup"] + D_[k]["opp"]) / max(1, D_[k]["pool"]))
            out = []
            for k in ks:
                X = D_.get(k)
                if not X or not X["n"]: continue
                n_ = X["n"]; sp = pct(X["sup"] + X["opp"], X["pool"])
                out.append([esc(D(k)), X["pool"] / n_, X["sup"] / n_, X["opp"] / n_, seq_cell(sp, 0, 100, fpct(sp))])
            return out
        cols = [("", "l"), ("Influence pool", "r"), ("On Support", "r"), ("On Oppose", "r"), ("Spent", "r")]
        body += "<h3>Influence use, per player-turn</h3>" + '<div class=cols2><div>' + table([("Cunning Standing", "l")] + cols[1:], irows("cun", ["Untested", "Rising", "Established", "Sovereign"]), sort=False, md=md) + \
                table([("Era", "l")] + cols[1:], irows("era", [e for e, _ in sorted(A["era_start"].items(), key=lambda x: x[1])]), sort=False, md=md) + \
                '</div><div>' + table([("Culture", "l")] + cols[1:], irows("cul"), md=md) + "</div></div>"
        body += "<p class=note>Unspent Influence is lost in the Rest Phase. Spent = Support + Oppose ÷ the pool.</p>"
    if A["isrc"] and A["ipool"][1]:
        ns_, allp = A["ipool"][1], A["ipool"][0] or 1
        Bs = B["isrc"] if B and B.get("isrc") and B["ipool"][1] else None
        rows = []
        for k, (n_, fts, tot) in sorted(A["isrc"].items(), key=lambda x: -x[1][2]):
            b_ = Bs.get(k) if Bs else None
            rows.append([esc(D(k)), (cmp(pct(n_, ns_), pct(b_[0], B["ipool"][1]) if b_ else None, fpct), pct(n_, ns_)), (fnum(med(fts), 0), med(fts)),
                         (f"{tot / n_:+,.0f}", tot / n_), (f"{tot / ns_:+,.1f}", tot / ns_), (f"{100 * tot / allp:+.1f}%", tot)])
        body += "<h3>Where Influence comes from</h3><p>Influence per seat per game: " + fnum(allp / ns_, 0) + ".</p>" + \
            table([("Source", "l"), ("Seats with it", "r"), ("First turn (median)", "r"), ("Per game, holders", "r"), ("Per seat, all seats", "r"), ("Share of all Influence", "r")], rows, md=md)
        body += "<p class=note>The board's own Influence lines each turn; Other sources split into its Holdings and Infrastructure. Shares can pass 100% in total when negative lines (At War, Condemned, Public Order) are floored at 0.</p>"
    if A["era_build"]:
        body += "<p>Era Builds (free Build at Empire Phase start): " + ", ".join(f"{esc(k)} {v/ng:.1f} per game" for k, v in A["era_build"].most_common()) + ".</p>"
    doc.section("edicts", "9. Edicts and voting", body)

    # ---- 10 monuments and wonders
    held = C.Counter(len(s["mons_end"]) for s in S)
    fm = [s["first_mon"] for s in S if s["first_mon"]]
    body = (f"<p>Monuments built per game {cmp(mean(g['mon_built'] for g in G), bval(lambda b: mean(g['mon_built'] for g in b['game'])))}; "
            f"first Monument median turn {fnum(med(fm), 0) if fm else '—'}; Monuments held per seat at the end {cmp(mean(len(s['mons_end']) for s in S), bval(lambda b: mean(len(s['mons_end']) for s in b['seats'])))}.</p>")
    body += '<div class=cols2><div>' + table([("Held at end", "r"), ("Seats", "r"), ("Share", "r")], [[k, v, fpct(pct(v, ns))] for k, v in sorted(held.items())], md=md) + "</div><div>"
    ud = C.defaultdict(lambda: [0, 0])
    for m in MONS:
        if RD.NODES[m].get("deprecated"): continue
        ud[unlock_dom(m)][0] += 1; ud[unlock_dom(m)][1] += A["mon_games"][m]
    body += table([("Unlock", "l"), ("Monuments", "r"), ("Built per game", "r"), ("Per Monument", "r")],
                  [[esc(k), v[0], v[1] / ng, v[1] / ng / max(1, v[0])] for k, v in sorted(ud.items(), key=lambda x: -x[1][1])], md=md) + "</div></div>"
    rows = []
    for m in sorted((m for m in MONS if not RD.NODES[m].get("deprecated")), key=lambda m: -A["mon_games"][m]):
        hs = [s for s in S if m in s["mons_end"]]
        rows.append([esc(D(m)), esc(RD.display_text(str(RD.NODES[m].get("unlock", "")))), fpct(pct(A["mon_games"][m], ng)), fnum(med(A["mon_turns"][m]), 0) if A["mon_turns"][m] else "—",
                     fpct(pct(len(hs), ns)), div_cell(wi(hs), 1.0, 0.8) if len(hs) >= 10 else "—", esc(", ".join(c for c, _ in A["mon_builders"][m].most_common(2)))])
    body += "<h3>Each Monument</h3>" + table([("Monument", "l"), ("Unlock", "l"), ("Built in games", "r"), ("Median turn", "r"), ("Held at end (seats)", "r"), ("Holders' win index", "r"), ("Main builders", "l")], rows, md=md)
    # Dec 20 2026 (designer): Monuments by win index and culture density
    #   same-culture lift: holders' win index minus non-holders' of the same culture, averaged over holders (takes out culture strength)
    #   spread: effective number of cultures (inverse Simpson on each culture's holding rate per seat; 1 = one culture, max = all cultures)
    #   listed: share of holders whose culture lists the Monument (CULTURES[c]["monuments"])
    lists = {c: set((v or {}).get("monuments", [])) for c, v in (getattr(RD, "CULTURES", {}) or {}).items()}
    rows = []
    for m in (m for m in MONS if not RD.NODES[m].get("deprecated")):
        hs = [s for s in S if m in s["mons_end"]]
        if not hs: continue
        lift = []
        for s_ in hs:
            rest = [x["win_index"] for x in cult[s_["culture"]] if m not in x["mons_end"]]
            if rest: lift.append(s_["win_index"] - mean(rest))
        rate = {c: sum(1 for x in hs if x["culture"] == c) / len(v) for c, v in cult.items() if v}
        tot = sum(rate.values()); eff = 1 / sum((r / tot) ** 2 for r in rate.values() if r) if tot else 0
        top = sorted(((c, r) for c, r in rate.items() if r), key=lambda x: -x[1])[:3]
        lis = sorted(c for c, L in lists.items() if m in L)
        rows.append([esc(D(m)), len(hs), fpct(pct(len(hs), ns)), div_cell(wi(hs), 1.0, 0.8) if len(hs) >= 10 else "—",
                     div_cell(mean(lift), 0.0, 0.5, f"{mean(lift):+.2f}") if len(lift) >= 10 else "—", f"{eff:.1f}",
                     " · ".join(f"{esc(c)} {100 * r:.0f}%" for c, r in top), fpct(pct(sum(1 for x in hs if x["culture"] in lis), len(hs))) if lis else "—", esc(", ".join(lis)) or "—"])
    rows.sort(key=lambda r: -(r[4][1] if isinstance(r[4], tuple) else -1e9))
    body += ("<h3>Monuments by win index and culture spread</h3>" + table([("Monument", "l"), ("Held", "r"), ("Seats", "r"), ("Holders' win index", "r"), ("Same-culture lift", "r"),
             ("Cultures (effective)", "r"), ("Top cultures: share of their seats holding it", "l"), ("Held by a listing culture", "r"), ("Listed by", "l")], rows, md=md)
             + f"<p class=note>Same-culture lift: holders' win index less non-holders' of the same culture. Cultures (effective): how many cultures build it, weighted by how often (1 = one culture, {len(cult)} = all evenly).</p>")
    rows = []
    for c in sorted(cult, key=lambda c: -wis[c]):
        v = cult[c]; cnt = C.Counter(m for s in v for m in s["mons_end"])
        cells = []
        for m, k in cnt.most_common(5):
            hs = [s for s in v if m in s["mons_end"]]
            cells.append(f"{esc(D(m))} {pct(k, len(v)):.0f}% <span class=sub>({wi(hs):.2f})</span>")
        rows.append([esc(c), mean(len(s["mons_end"]) for s in v), fpct(pct(sum(1 for s in v if not s["mons_end"]), len(v))), " · ".join(cells)])
    body += "<h3>Most-held Monuments by culture</h3>" + table([("Culture", "l"), ("Held", "r"), ("None", "r"), ("Top Monuments: share of seats (holders' win index)", "l")], rows, md=md)
    wo = [s["wonders"] for s in S]
    body += f"<p>Wonders held per seat at the end: {mean(wo):.2f}; seats with one: {fpct(pct(sum(1 for x in wo if x), ns))}.</p>"
    never = sorted(D(m) for m in MONS if not RD.NODES[m].get("deprecated") and not A["mon_games"][m])
    if never: body += f"<p>Never built: {esc(', '.join(never))}.</p>"
    doc.section("monuments", "10. Monuments and Wonders", body, "Holders' win index is correlation, not cause: strong seats reach more Monuments. Compare within a culture.")

    # ---- 11 holdings
    hc = C.Counter(h for s in S for h in s["hold_end"])
    rows = []
    for h, k in hc.items():
        if k < 30 or ns - k < 30: continue
        w1 = wi([s for s in S if h in s["hold_end"]]); w0 = wi([s for s in S if h not in s["hold_end"]])
        rows.append((h, k, w1, w0, w1 / w0 if w0 else float("nan")))
    rows.sort(key=lambda x: -x[4])
    fmt = lambda L_: [[esc(D(h)), fpct(pct(k, ns)), w1, w0, div_cell(l, 1.0, 0.6, f"{l:.2f}")] for h, k, w1, w0, l in L_]
    cols = [("Holding", "l"), ("Seats holding at end", "r"), ("Win index with", "r"), ("without", "r"), ("Lift", "r")]
    body = '<div class=cols2><div><h3>Most lift</h3>' + table(cols, fmt(rows[:12]), md=md) + '</div><div><h3>Least lift</h3>' + table(cols, fmt(rows[::-1][:12]), md=md) + "</div></div>"
    allh = {k for k, v in RD.NODES.items() if not v.get("monument") and not v.get("deprecated") and v.get("group")}
    nb = sorted(D(h) for h in allh if h not in hc and not any(h in s["first6"] for s in S))
    if nb: body += f"<p>Not held by any seat at the end: {esc(', '.join(nb))}.</p>"
    rows = []
    for c in sorted(cult, key=lambda c: -wis[c]):
        v = cult[c]; top, bot = [s for s in v if s["win_index"] > 0], [s for s in v if s["win_index"] == 0]
        if len(top) < 3 or len(bot) < 3: continue
        sh = lambda L_: C.Counter(h for s in L_ for h in set(s["first6"]))
        a_, b_ = sh(top), sh(bot)
        lift = sorted(((a_[h] / len(top) - b_[h] / len(bot), h) for h in set(a_) | set(b_)), reverse=True)
        op = C.Counter(" > ".join(D(x) for x in s["first6"][:3]) for s in top).most_common(1)
        rows.append([esc(c), len(top), esc(", ".join(f"{D(h)} (+{d:.0%})" for d, h in lift[:3] if d > 0)), esc(", ".join(f"{D(h)} ({d:.0%})" for d, h in lift[::-1][:3] if d < 0)),
                     esc(f"{op[0][0]} ×{op[0][1]}" if op else "")])
    body += "<h3>Opening Holdings: winners vs the rest</h3>" + table([("Culture", "l"), ("Winning seats", "r"), ("More common in winners", "l"), ("Less common", "l"), ("Winners' most common opening", "l")], rows, md=md)
    rows = []
    for h in sorted({h for s in S for h in s.get("first_held", {}) if h not in MONS}):
        x = hold_stats(A, h)
        rows.append([esc(D(h)), (fpct(x["ever"]), x["ever"]), (fnum(x["turn"], 0), x["turn"]), (fpct(x["end"]), x["end"]),
                     div_cell(x["lift"], 1.0, 0.6, f'{x["lift"]:.2f}') if x["n"] >= 30 and ns - x["n"] >= 30 else ("—", -1)])
    body += "<h3>Every Holding</h3>" + table([("Holding", "l"), ("Seats that built it", "r"), ("First built (median turn)", "r"), ("Held at end", "r"), ("Lift", "r")], rows, md=md)
    doc.section("holdings", "11. Holdings", body, "Lift = win index of seats holding it at the end ÷ seats without (≥ 30 seats each way). Winners build more of everything; lift is a flag to look at.")

    # ---- 11b infrastructure
    named = any(s.get("inf_named") for s in S)
    INF = getattr(RD, "INFRASTRUCTURE", {}) or {}
    rows = []
    for nm in sorted(INF, key=lambda nm: (INFRA_TIERS.index(INF[nm].get("tier")) if INF[nm].get("tier") in INFRA_TIERS else 9, D(nm))):
        st_ = [s for s in S if nm in s["inf_start"]]; dn = [s for s in S if nm in s["inf_done"]]; en = [s for s in S if nm in s.get("inf_end", ())]
        lift = (wi(en) / wi([s for s in S if s not in en])) if len(en) >= 30 and ns - len(en) >= 30 else float("nan")
        cu = C.Counter(s["culture"] for s in (dn if named else st_)).most_common(3)
        eff = str(INF[nm].get("empire_bonus") or INF[nm].get("effect") or "")
        rows.append([esc(D(nm)), esc(INF[nm].get("tier", "")), esc(eff[:70] + ("…" if len(eff) > 70 else "")), (fpct(pct(len(st_), ns)), pct(len(st_), ns)),
                     (fnum(med([s["inf_start"][nm] for s in st_]), 0), med([s["inf_start"][nm] for s in st_]) if st_ else -1)]
                    + ([(fpct(pct(len(dn), ns)), pct(len(dn), ns)), (fnum(med([s["inf_done"][nm] for s in dn]), 0), med([s["inf_done"][nm] for s in dn]) if dn else -1),
                        (fpct(pct(len(en), ns)), pct(len(en), ns)), div_cell(lift, 1.0, 0.6, f"{lift:.2f}") if lift == lift else ("—", -1)] if named else [])
                    + [esc(", ".join(c for c, _ in cu))])
    cols = [("Infrastructure", "l"), ("Tier", "l"), ("Effect", "l"), ("Seats that started it", "r"), ("First started (median turn)", "r")] \
        + ([("Seats that finished it", "r"), ("Finished (median turn)", "r"), ("Held at end", "r"), ("Lift", "r")] if named else []) + [("Main builders", "l")]
    body = table(cols, rows, sort=False, md=md)
    if named:   # Wonders: one of each per game; races
        rows = []
        for nm in sorted(WONDER_ALL, key=D):
            gs = C.defaultdict(list)
            for s in S:
                if nm in s["inf_start"]: gs[s["game"]].append(s)
            built = [g_ for g_, L_ in gs.items() if any(nm in s["inf_done"] for s in L_)]
            multi = [g_ for g_, L_ in gs.items() if sum(1 for s in L_ if nm in s["inf_done"]) > 1]
            racers = [len(L_) for g_, L_ in gs.items() if len(L_) > 1]
            lost = sum(1 for s in S if nm in s["inf_lost"])
            ow = C.Counter(s["culture"] for s in S if nm in s["inf_done"]).most_common(3)
            rows.append([esc(D(nm)), (fpct(pct(len(built), ng)), pct(len(built), ng)), fnum(med([min(s["inf_done"][nm] for s in gs[g_] if nm in s["inf_done"]) for g_ in built]), 0) if built else "—",
                         (fpct(pct(len(racers), ng)), pct(len(racers), ng)), lost, len(multi), esc(", ".join(c for c, _ in ow))])
        body += "<h3>Wonders: one of each per game</h3>" + table([("Wonder", "l"), ("Games it was built", "r"), ("Built (median turn)", "r"), ("Games with a race", "r"),
                                                              ("Builds lost", "r"), ("Games it changed hands", "r"), ("Builders", "l")], rows, md=md)
    cnt = lambda s: len(s["inf_done"] if named else s["inf_start"])
    rows = []
    for c in sorted(cult, key=lambda c: -mean(cnt(s) for s in cult[c])):
        v = cult[c]
        rows.append([esc(c), len(v), mean(cnt(s) for s in v), mean(sum(1 for nm in (s["inf_done"] if named else s["inf_start"]) if nm in WONDER_ALL) for s in v),
                     fpct(pct(sum(1 for s in v if "Office of Works" in s.get("first_held", {})), len(v))), (f"{wis[c]:.2f}", wis[c])])
    lab = "Infrastructure " + ("finished" if named else "started")
    body += "<h3>By culture</h3>" + table([("Culture", "l"), ("Seats", "r"), (lab + " per seat", "r"), ("Wonders per seat", "r"), ("Reached Office of Works", "r"), ("Win index", "r")], rows, md=md)
    grp = C.defaultdict(list)
    for s in S:
        k = ("Office of Works" if "Office of Works" in s.get("first_held", {}) else "no Office of Works") + " · Build Timer cut " + (str(min(3, int(s.get("bcut") or 0))) + ("+" if (s.get("bcut") or 0) >= 3 else ""))
        grp[k].append(s)
    rows = [[esc(k), len(v), mean(cnt(s) for s in v), mean(len(s["inf_start"]) for s in v), (f"{wi(v):.2f}", wi(v))] for k, v in sorted(grp.items()) if len(v) >= 10]
    body += "<h3>Builders: Office of Works and Build Timer cuts</h3>" + table([("Seats (Build Timer cut = most held at once)", "l"), ("Seats", "r"), (lab + " per seat", "r"), ("Started per seat", "r"), ("Win index", "r")], rows, md=md)
    doc.section("infra", "11b. Infrastructure", body, "Started = an Improve that began it; finished = its Build Timer reached 0. Lift = win index of seats holding it at the end ÷ seats without (≥ 30 each way)." + ("" if named else " This run predates Infrastructure names in the turn records: starts only."))

    # ---- 12 ages and maps
    rows = []
    ag = C.defaultdict(list)
    for x in G: ag[x["age"]].append(x)
    for a, v in sorted(ag.items()):
        sv = [s for s in S if s["age"] == a]
        rows.append([esc(a), len(v), mean(s["renown"] for s in sv), mean(x["winners"] for x in v), g_("pbattles", v), g_("wars", v), fpct(LAS(v))])
    body = table([("Age", "l"), ("Games", "r"), ("Renown per seat", "r"), ("Winners per game", "r"), ("Player battles", "r"), ("Wars", "r"), ("Last Alliance Standing", "r")], rows, md=md)
    if len(maps) > 1:
        rows = []
        for c in sorted(cult, key=lambda c: -wis[c]):
            r = [esc(c)]
            for m in maps: v = [s for s in cult[c] if s["map"] == m]; r.append(div_cell(wi(v), 1.0, 0.8) if len(v) >= 4 else "—")
            rows.append(r)
        body += "<h3>Win index by map</h3>" + table([("Culture", "l")] + [(esc(m), "r") for m in maps], rows, cls="small", md=md)
    doc.section("ages", "12. Ages and maps", body)

    # ---- 13 diagnostics
    body = f"<p>Stuck vote slots: {stuck}. Simulation time: {sum(g['ms'] for g in G)/1000:,.0f}s.</p>"
    if A["stuck"]: body += table([("Phase", "l"), ("Waiting on", "l"), ("Count", "r")], [[esc(a), esc(b), v] for (a, b), v in A["stuck"].most_common(15)])
    if A["flags"]: body += "<h3>Effects the board leaves to a human (not played)</h3>" + table([("Flag", "l"), ("Count", "r"), ("Per game", "r")], [[esc(D(k)), v, v / ng] for k, v in A["flags"].most_common(25)])
    if A["flags_handled"]: body += "<h3>Board notes the simulator plays itself</h3>" + table([("Note", "l"), ("Count", "r")], [[esc(D(k)), v] for k, v in A["flags_handled"].most_common(12)])
    el = run / "errors.log"
    if el.exists(): body += f"<p>errors.log: {sum(1 for _ in open(el, encoding='utf8', errors='ignore'))} lines.</p>"
    doc.section("diagnostics", "13. Diagnostics", body)

    # ---- page
    cfg = A["cfg"]; turns = A["max_t"]
    sub = (f"{ng} games · players {', '.join(map(str, pcs))} · {len(maps)} map(s) · up to {turns} turns"
           + (f" ({turns // 4} Years)" if years else "") + f" · {sum(g['ms'] for g in G)/1000:,.0f}s of simulation")
    if B: sub += f" · base: <b>{esc(B['name'])}</b> ({len(bG)} games), shown as <span class=base>base</span> → this run"
    ed = run / "endscreens"; endl = ""
    if ed.exists():
        fs = sorted(ed.glob("game_*.html"))[:20]
        if fs: endl = '<p class=sub>End screens: ' + " ".join(f'<a href="endscreens/{f_.name}">{f_.stem.replace("game_", "")}</a>' for f_ in fs) + "</p>"
    dh = getattr(RD, "display_html", None) or (lambda x: x)
    static = re.sub(r"(<h2>)\d+[a-z]?\. ", r"\1", dh("".join(b_ for sid, _, b_ in doc.secs if sid in WHOLE)))
    out = Path(out) if out else run / "report.html"
    out.write_text(interactive(run, blobs, dh(sub), endl, static, vl), encoding="utf8")
    mdtxt = f"# Simulator run {run.name}\n\n{re.sub(r'<[^>]+>', '', sub)}\n\n" + "\n".join(md)
    (out.parent / "report.md").write_text(getattr(RD, "display_md", lambda x: x)(mdtxt), encoding="utf8")
    print(f"report: {out}")
    return out

# ---------------------------------------------------------------- the interactive page: Simulator/report/{core,app}.js + app.css over the packed rows
WHOLE = ("changed", "decline", "wars", "bandits", "infra", "diagnostics")   # sections without a live version: shown on "Whole-run tables"

def packed(r):
    """a run's rows (report_pack) as gzip + base64"""
    import base64, gzip, report_pack
    bd = board_data(r) or {}   # the Monuments of the board this run was played on: a base run can hold ones this build has cut
    p = report_pack.pack(r, D, norm_ledger, MONS | {k for k, v in (bd.get("records") or {}).items() if v.get("monument")}, per=report_pack.per_craft(bd))
    return base64.b64encode(gzip.compress(json.dumps(p, separators=(",", ":")).encode("utf8"), 9)).decode()

def interactive(run, blobs, sub, endl, static, eras):
    """report.html: every game and seat row gzipped into the page, so the filter row can recompute each view in the browser"""
    live = lambda k: not RD.NODES[k].get("deprecated")
    T = {t: D(t) for t in ("Army", "Armies", "Supply")}; T.update(Edict=D("Envoy"), Edicts=D("Envoys"))
    meta = dict(sub=sub + endl, terms=T, eras=[[t, D(e)] for t, e in eras], mons=sorted(D(k) for k in MONS if live(k)),
                holds=sorted(D(k) for k in RD.NODES if k not in MONS and live(k)), unlock={D(k): D(unlock_dom(k)) for k in MONS})
    src = lambda f: (HERE / "report" / f).read_text(encoding="utf8")
    js = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
    return f"""<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Renown sim — {esc(run.name)}</title><style>{src("app.css")}</style></head><body><div class=viz-root>
<div id=bar></div><div class=body><nav id=nav></nav><main><header><h1>{esc(run.name)}</h1><p class=sub id=sub></p></header><div id=view><p>Loading…</p></div></main></div><div id=tip></div></div>
<template id=static>{static}</template>
<script type="application/octet-stream" id=pack-run>{blobs[0]}</script><script type="application/octet-stream" id=pack-base>{blobs[1]}</script>
<script>window.META={js(meta)};</script><script>{src("core.js")}
{src("app.js")}</script></body></html>"""

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("run"); ap.add_argument("--base"); ap.add_argument("--out"); a = ap.parse_args()
    write(a.run, a.base, a.out)
