"""game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab
notebook (Renown_Game_Lab.ipynb). Each run is parsed once and cached as Parquet next to its games.jsonl (lab_cache/);
the cache is rebuilt when games.jsonl is newer.

    import game_lab as gl
    L = gl.load(["big1"])          # one or more run tags (folders under CE/lab_out/sim)
    L.games, L.seats, L.turns, L.ledger, L.battles, L.events, L.spawns, L.sieges, L.moves, L.decide, L.envoys, L.armies

Every frame carries tag, game (the run's game number), and where it applies pid / culture / lineup / players / map.
"""
import json, os, re
import pandas as pd

CE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = os.path.join(CE, "lab_out", "sim")
FRAMES = ["games", "seats", "turns", "ledger", "battles", "events", "spawns", "sieges", "moves", "decide", "envoys", "armies"]

# ledger categories → income / spending groups (the board's tGold reasons)
INCOME = {"Winter tax": "Tax", "Yields & expenditures": "Summer Holdings", "Fall": "Fall", "Trade": "Trade", "Winter": "Winter bonus",
          "Spring": "Spring bonus", "Summer": "Summer bonus", "Extort from Bandits": "Extort Bandits", "Spoils of War": "Spoils"}


def income_group(cat):
    if cat in INCOME: return INCOME[cat]
    if cat.startswith("Extort from Player"): return "Extort players"
    if cat.startswith("Extorted by Bandits"): return "Lost to Bandits"
    if cat.startswith("Extorted by Player"): return "Lost to players"
    if cat.endswith("Envoy"): return cat.replace(" Envoy", " actions")
    return cat


def _move_kind(txt):
    if "defend" in txt or "holds " in txt or "back to defend" in txt: return "defend home"
    if "shelters" in txt or "pulls back" in txt: return "shelter"
    if "Lay Siege" in txt: return "lay Siege"
    if "Player" in txt and ("Battle" in txt): return "Battle a player"
    if "toward Player" in txt or ("March" in txt and "Player" in txt): return "march on a player"
    if "wears down" in txt: return "wear down Bandits"
    if "Bandit" in txt: return "Bandits"
    if "Blocked" in txt: return "clear Blocked"
    if txt.startswith("no "): return "nothing to do"
    return "other"


def _parse(path, tag):
    R = {k: [] for k in FRAMES}
    with open(path, encoding="utf8") as f:
        for line in f:
            if not line.strip(): continue
            g = json.loads(line); cfg = g["cfg"]; rec = g["rec"]; gi = cfg.get("game")
            base = dict(tag=tag, game=gi, lineup=cfg.get("lineup") or "mixed", players=cfg["players"], map=cfg["map"])
            cul = {p["pid"]: p for p in g["players"]}
            fin = {f_["pid"]: f_ for f_ in g["final"]}
            best = max(f_["edicts"] for f_ in g["final"])
            R["games"].append(dict(base, age=g.get("age", ""), turns=g["turns"], end=g["endReason"], winner=g["winner"],
                                   winner_culture=cul.get(g["winner"], {}).get("culture"), era=g.get("era"), renown=g.get("renown"),
                                   ms=g.get("ms"), cultures=",".join(p["culture"] for p in g["players"])))
            for p in g["players"]:
                f_ = fin.get(p["pid"], {})
                R["seats"].append(dict(base, pid=p["pid"], seat=p["seat"], culture=p["culture"], faction=p.get("faction"),
                                       archetype=p.get("archetype"), edicts=f_.get("edicts"), treasury=f_.get("treasury"),
                                       settlements=f_.get("settlements"), vassal=f_.get("vassal"),
                                       won=(p["pid"] in g["winners"]) if g.get("winners") is not None else p["pid"] == g["winner"],
                                       solo_win=p["pid"] == g["winner"], top=f_.get("edicts") == best))
            cmap = {p["pid"]: p["culture"] for p in g["players"]}
            for r in rec["turns"]:
                w = r.get("wards") or [None, None]
                R["turns"].append(dict(base, pid=r["pid"], culture=cmap.get(r["pid"]), t=r["t"], season=r["season"], era=r["era"],
                    treasury=r["treasury"], net=r["net"], po=r["po"], faith=r["faith"], doubt=r["doubt"], craft=r["craft"],
                    ind=r["ind"], pro=r["pro"], cun=r["cun"], pie=r["pie"], edicts=r["edicts"], armies=r["armies"], retinues=r["retinues"],
                    settlements=r["settlements"], holdings=r["holdings"], holdings_active=r["holdingsActive"], infra=r["infra"],
                    wonders=r["wonders"], monuments=r["monuments"], wars=r["wars"], trade_pacts=r["trade_pacts"], naps=r.get("naps", 0),
                    allied=r["allied"], vassal=r["vassal"], camps=r["camps"], survival="|".join(r.get("survivalWhy") or []) or "ok",
                    wards=w[0], wards_used=w[1], kit=r.get("kitNow", ""),
                    hamlet=r["tiers"].get("Hamlet", 0), village=r["tiers"].get("Village", 0), town=r["tiers"].get("Town", 0),
                    city=r["tiers"].get("City", 0), metropolis=r["tiers"].get("Metropolis", 0),
                    edict_kinds=json.dumps(r.get("edictKinds") or {}), built=",".join(r.get("built") or []),
                    improved=",".join(r.get("improved") or []), pom=";".join(r.get("pom") or []), note=r.get("note", "")[:200]))
            for t, pid, cat, v in rec["ledger"]:
                if cat.startswith("~"): continue
                R["ledger"].append(dict(base, t=t, pid=pid, culture=cmap.get(pid), cat=cat, group=income_group(cat), gold=v))
            for b in rec["battles"]:
                kA = "bandit" if "bandit" in b["A"] else "player"; kB = "bandit" if "bandit" in b["B"] else "player"
                R["battles"].append(dict(base, t=b["t"], src=b["src"], kind=kA + "→" + kB,
                    a_pid=int(b["A"]["pid"]) if kA == "player" else None, b_pid=int(b["B"]["pid"]) if kB == "player" else None,
                    start_a=b["startA"], start_b=b["startB"], cas_a=b["casA"], cas_b=b["casB"], skirmishes=b["skirmishes"],
                    end=b["end"], win=b["win"]))
            for e in rec["events"]:
                R["events"].append(dict(base, t=e["t"], kind=e["kind"], a=e.get("a"), b=e.get("b"), by=e.get("by"), type=e.get("type"), n=e.get("n")))
            for t, src, k, o in rec.get("spawns", []):
                R["spawns"].append(dict(base, t=t, source=src, hex=k, owner=o))
            for s in rec.get("sieges", []):
                R["sieges"].append(dict(base, t0=s["t0"], t1=s.get("t1"), by=s["by"], tp=s["tp"], why=s["why"],
                                        by_culture=cmap.get(s["by"]), tp_culture=cmap.get(s["tp"])))
            for t, pid, txt in rec.get("moves", []):
                R["moves"].append(dict(base, t=t, pid=pid, culture=cmap.get(pid), kind=_move_kind(txt), text=txt[:140]))
            for d in rec.get("decide", []):
                w = d.get("war") or {}
                R["decide"].append(dict(base, t=d["t"], pid=d["pid"], culture=cmap.get(d["pid"]),
                    pick=",".join(x[1] for x in d["pick"]), top1=(d["top"][0][0] if d["top"] else ""), top1_prio=(d["top"][0][2] if d["top"] else ""),
                    top=json.dumps(d["top"][:5]), offered=json.dumps(d["offered"]), surv="|".join(d.get("surv") or []) or "ok",
                    temper=w.get("temper"), ready=w.get("ready"), era_ok=w.get("eraOk"), prowess_ok=w.get("prowessOk"),
                    cash_low=w.get("cashLow"), po=w.get("po"), bthreat=w.get("bthreat"),
                    rivals_open=sum(1 for r_ in w.get("rivals", []) if not (r_.get("nap") or r_["truce"] or r_["war"] or r_["ally"] or r_["restrict"])),
                    rivals_foe=sum(1 for r_ in w.get("rivals", []) if r_["foe"] and not (r_.get("nap") or r_["truce"] or r_["war"] or r_["ally"] or r_["restrict"])),
                    rivals_target=sum(1 for r_ in w.get("rivals", []) if r_["foe"] and r_["edge"] >= 0.6 and not (r_.get("nap") or r_["truce"] or r_["war"] or r_["ally"] or r_["restrict"])),
                    at_war=sum(1 for r_ in w.get("rivals", []) if r_["war"]), naps=sum(1 for r_ in w.get("rivals", []) if r_.get("nap"))))
            for t, pid, dom, act, out in rec["envoys"]:
                R["envoys"].append(dict(base, t=t, pid=pid, culture=cmap.get(pid), dom=dom, act=act, out=out))
            for a in rec.get("armies", []):
                if "error" in a: continue
                c = a.get("camp") or {}
                R["armies"].append(dict(base, t=a["t"], pid=a["pid"], culture=cmap.get(a["pid"]), ret=a["ret"], n=a["n"], full=a["full"],
                    mustering=a["mus"], inside=a["inside"], endurance=a["end"], movable=a["movable"], upkeep=a["up"],
                    camp_d=c.get("d"), camp_n=c.get("n"), camp_win=c.get("w"), hunt_ok=c.get("ok")))
    return {k: pd.DataFrame(v) for k, v in R.items()}


class Lab:
    def __init__(self, frames, tags):
        self.tags = tags
        for k in FRAMES: setattr(self, k, frames.get(k, pd.DataFrame()))

    def __repr__(self):
        return "Lab(" + ", ".join(self.tags) + "): " + ", ".join(f"{k} {len(getattr(self, k)):,}" for k in FRAMES)


def load(tags, refresh=False):
    """tags: a run tag or a list of them. Returns a Lab with every frame concatenated across runs."""
    if isinstance(tags, str): tags = [tags]
    acc = {k: [] for k in FRAMES}
    for tag in tags:
        d = os.path.join(SIM, tag); src = os.path.join(d, "games.jsonl"); cache = os.path.join(d, "lab_cache")
        if not os.path.exists(src): raise FileNotFoundError(src)
        stamp = os.path.join(cache, "_stamp.txt"); mt = str(os.path.getmtime(src))
        fresh = not refresh and os.path.exists(stamp) and open(stamp).read() == mt
        if fresh:
            for k in FRAMES:
                p = os.path.join(cache, k + ".parquet")
                acc[k].append(pd.read_parquet(p) if os.path.exists(p) else pd.DataFrame())
        else:
            F = _parse(src, tag); os.makedirs(cache, exist_ok=True)
            for k, df in F.items():
                if len(df): df.to_parquet(os.path.join(cache, k + ".parquet"), index=False)
                acc[k].append(df)
            open(stamp, "w").write(mt)
    return Lab({k: pd.concat([x for x in v if len(x)], ignore_index=True) if any(len(x) for x in v) else pd.DataFrame() for k, v in acc.items()}, tags)


def runs():
    """Run folders under lab_out/sim with a games.jsonl, newest first: [(tag, games, started)]."""
    out = []
    for t in os.listdir(SIM):
        g = os.path.join(SIM, t, "games.jsonl")
        if os.path.exists(g):
            n = sum(1 for _ in open(g, encoding="utf8"))
            cfg = os.path.join(SIM, t, "config.json")
            st = json.load(open(cfg)).get("started", "") if os.path.exists(cfg) else ""
            out.append((t, n, st, os.path.getmtime(g)))
    return [(t, n, s) for t, n, s, _ in sorted(out, key=lambda x: -x[3])]
