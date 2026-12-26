"""analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens.

    python analyse_sim.py <run folder> [--end-screens N] [--base <run folder>]

Writes into the run folder:
  games.csv        one row per game (map, players, Age, winner, run time, diagnostics)
  seats.csv        one row per player per game (culture, faction, archetype, result, economy, military, diplomacy, faith, edicts, build order)
  turns.parquet    every player's snapshot every turn (the time series behind the charts)
  ledger.csv       gold / Faith / Doubt flows by game, player and reason
  report.html      the cross-game report, written by sim_report.py: a filter row (player count, map, Age, culture, Holdings, Domains, result ...) over
                   live views (overview, what wins, how games go, cultures, Monuments and Holdings, Renown, Domains, economy, war, Edicts, games);
                   with --base, compared with the base run under the same filters
  report.md        the whole run's tables as text
  endscreens/      one end-of-game screen per game (first N games), RTS style
"""
import sys, json, math, io, html, argparse, collections, re
from pathlib import Path
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import os

def _game_of(run):
    """"boardgame" for a run played on the Board Game's page (named in its settings), so the names and Monuments come from the right game"""
    import re
    here = Path(__file__).resolve().parent
    try:
        b = json.loads((Path(run) / "config.json").read_text(encoding="utf8"))["board"]
        for p in (Path(run) / "board.html", here / b, here.parent / b):
            if p.exists():
                m = re.search(r'"game": *"(\w+)"', p.read_text(encoding="utf8", errors="ignore")); return m[1] if m else None
    except Exception: pass
if "RENOWN_GAME" not in os.environ:
    _g = next((g for g in map(_game_of, [x for x in sys.argv[1:] if Path(x).is_dir()]) if g), None)
    if _g == "boardgame": os.environ["RENOWN_GAME"] = _g

# NAME_DISPLAY: chart text (matplotlib draws it as paths in the SVG) and page text go through the same display layer
# as the rules, wiki, board and sheets. Engine ids in the CSV / parquet outputs stay canonical.
try:
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
    import ce_paths; ce_paths.install(verbose=False)
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "Combatv4"))
    import display_lab as _DL; _DL.install(plots=True, frames=False, print_=False)
    import renown_data as _RD
    _disp_html, _disp_md = _RD.display_html, _RD.display_md
except Exception as _e:                      # data not importable: write ids as-is
    print("analyse_sim: display layer off (" + str(_e) + ")")
    _disp_html = _disp_md = (lambda t: t)

# ---------------------------------------------------------------- load
def load(run):
    games, seats, turns, ledger, envoys, battles, events, flags, stuck = [], [], [], [], [], [], [], [], []
    with open(run / "games.jsonl", encoding="utf8") as f:
        for line in f:
            g = json.loads(line); c = g["cfg"]; gid = c["game"]; R = g["rec"]
            cul = {p["pid"]: p for p in g["players"]}
            games.append(dict(game=gid, players=c["players"], map=c["map"], age=g.get("age", ""), turns=g["turns"], end=g.get("endReason", ""), renown=g["renown"], era=g["era"],
                              winner=g["winner"], winner_culture=cul.get(g["winner"], {}).get("culture", ""), ms=g["ms"],
                              stuck=len(R.get("stuck", [])), flags=len(R.get("flags", [])), battles=len(R.get("battles", []))))
            for p in g["players"]:
                seats.append(dict(game=gid, players=c["players"], map=c["map"], age=g.get("age", ""), pid=p["pid"], seat=p["seat"], culture=p["culture"],
                                  faction=p["faction"], archetype=p["archetype"], deploy_flags=len((p.get("deploy") or {}).get("flags") or [])))
            for r in R["turns"]:
                r = dict(r); r["game"] = gid; r["players"] = c["players"]; r["map"] = c["map"]; r["culture"] = cul[r["pid"]]["culture"]
                r["built"] = "|".join(r.get("built") or []); r["improved"] = "|".join(r.get("improved") or [])
                r["acts_n"] = len(r.get("acts") or []); r["acts_pass"] = sum(1 for a in r.get("acts") or [] if a[2] in ("Passed", "Endorsed"))
                r["edictKinds"] = json.dumps(r.get("edictKinds") or {}); r["tiers"] = json.dumps(r.get("tiers") or {})
                r["survivalWhy"] = "|".join(r.get("survivalWhy") or []); r.pop("acts", None)
                turns.append(r)
            ledger += [dict(game=gid, t=t, pid=pid, cat=k, v=v) for t, pid, k, v in R["ledger"]]
            envoys += [dict(game=gid, t=t, pid=pid, dom=d, act=a, out=o) for t, pid, d, a, o in R["envoys"]]
            for b in R["battles"]:
                b = dict(b); b["game"] = gid; b["tactics"] = json.dumps(b["tactics"]); b["A"] = json.dumps(b["A"]); b["B"] = json.dumps(b["B"]); b["kitA"] = json.dumps(b.get("kitA")); b["kitB"] = json.dumps(b.get("kitB")); battles.append(b)
            events += [dict(e, game=gid) for e in R["events"]]
            flags += [dict(game=gid, t=t, pid=pid, act=a, flag=fl) for t, pid, a, fl in R.get("flags", [])]
            stuck += [dict(s, game=gid) for s in R.get("stuck", [])]
    D = lambda L: pd.DataFrame(L)
    return D(games), D(seats), D(turns), D(ledger), D(envoys), D(battles), D(events), D(flags), D(stuck)

# ---------------------------------------------------------------- per-seat summary (the end-screen numbers)
def seat_table(games, seats, turns, ledger, envoys, battles, events):
    T = turns.sort_values(["game", "pid", "t"])
    last = T.groupby(["game", "pid"]).tail(1).set_index(["game", "pid"])
    agg = T.groupby(["game", "pid"]).agg(po_mean=("po", "mean"), po_min=("po", "min"), uprising_turns=("po", lambda s: int((s <= -10).sum())),
        survival=("survival", "mean"), craft_mean=("craft", "mean"), trade_mean=("trade", "mean"), net_mean=("net", "mean"), treasury_peak=("treasury", "max"),
        armies_max=("armies", "max"), retinues_max=("retinues", "max"), envoys=("envoys", "sum"), acts=("acts_n", "sum"), acts_pass=("acts_pass", "sum"),
        support=("support", "sum"), oppose=("oppose", "sum"), wars_max=("wars", "max"), trade_pacts=("trade_pacts", "max"))
    first_ed = T[T.edicts > 0].groupby(["game", "pid"]).t.min().rename("first_edict_turn")
    order = T[T.built != ""].groupby(["game", "pid"]).built.apply(lambda s: " > ".join("|".join(s).split("|")[:6])).rename("build_order")
    S = seats.set_index(["game", "pid"]).join(last[["edicts", "treasury", "settlements", "holdings", "infra", "wonders", "monuments", "vassal", "ind", "pro", "cun", "pie"]])
    S = S.join(agg).join(first_ed).join(order)
    if len(ledger):
        L = ledger.copy(); gold = L[~L.cat.str.startswith("~")]
        S = S.join(gold[gold.v > 0].groupby(["game", "pid"]).v.sum().rename("gold_in")).join((-gold[gold.v < 0].groupby(["game", "pid"]).v.sum()).rename("gold_out"))
        S = S.join(gold[gold.cat.str.contains("Trade", case=False)].groupby(["game", "pid"]).v.sum().rename("trade_total"))
        S = S.join(gold[gold.cat.str.contains("tax", case=False)].groupby(["game", "pid"]).v.sum().rename("tax_total"))
        S = S.join(gold[gold.cat.str.contains("Extort", case=False) & (gold.v > 0)].groupby(["game", "pid"]).v.sum().rename("extort_in"))
        S = S.join((-gold[gold.cat.str.contains("Extort", case=False) & (gold.v < 0)].groupby(["game", "pid"]).v.sum()).rename("extort_out"))
        S = S.join(L[L.cat == "~doubt"].groupby(["game", "pid"]).v.sum().rename("doubt_from_actions")).join(L[L.cat == "~faith"].groupby(["game", "pid"]).v.sum().rename("faith_from_actions"))
    if len(battles):
        rows = []
        for b in battles.itertuples():
            for X, O in (("A", "B"), ("B", "A")):
                sd = json.loads(getattr(b, X))
                if "pid" in sd:
                    rows.append(dict(game=b.game, pid=int(sd["pid"]), fought=1, bwon=int(b.win == X), blost=int(b.win == O), vs_bandits=int("bandit" in json.loads(getattr(b, O))),
                                     cas_taken=getattr(b, "cas" + X), cas_dealt=getattr(b, "cas" + O)))
        if rows:
            Bt = pd.DataFrame(rows).groupby(["game", "pid"]).sum()
            S = S.join(Bt)
    if len(events):
        ev = events
        for kind, col in (("treaty", "treaties"), ("war", "wars_declared")):
            e = ev[ev.kind == kind]
            if len(e):
                S = S.join(e.groupby(["game", "a"]).size().rename(col).rename_axis(["game", "pid"]))
    S = S.reset_index()
    for col in ("gold_in", "gold_out", "trade_total", "tax_total", "extort_in", "extort_out", "fought", "bwon", "blost", "vs_bandits", "cas_taken", "cas_dealt",
                "treaties", "wars_declared", "doubt_from_actions", "faith_from_actions"):
        S[col] = S[col].fillna(0) if col in S else 0
    S["pass_rate"] = (S.acts_pass / S.acts.replace(0, np.nan)).round(3)
    # result: most Edicts, then Treasury (vassals last)
    S["score"] = S.edicts * 1e7 + S.treasury.clip(lower=-9e6) - S.vassal.astype(int) * 1e9
    S["rank"] = S.groupby("game").score.rank(ascending=False, method="min").astype(int)
    S["victory"] = (S["rank"] == 1).astype(int)
    S["norm_rank"] = 1 - (S["rank"] - 1) / (S.players - 1).clip(lower=1)        # 1 = first, 0 = last, comparable across player counts
    return S

# ---------------------------------------------------------------- end screens (RTS style)
PCOL = ["#4caf50", "#ef5350", "#42a5f5", "#ffb300", "#ab47bc", "#26c6da", "#ec407a"]
def mini_chart(T, y, title, w=560, h=170):
    if T.empty or y not in T: return ""
    tmin, tmax = T.t.min(), max(T.t.max(), T.t.min() + 1); lo, hi = float(T[y].min()), float(T[y].max()); hi = hi if hi > lo else lo + 1
    X = lambda t: 40 + (t - tmin) / (tmax - tmin) * (w - 50); Y = lambda v: h - 22 - (v - lo) / (hi - lo) * (h - 40)
    s = [f'<svg viewBox="0 0 {w} {h}" class=ch><text x=40 y=12 class=ct>{html.escape(title)}</text>',
         f'<line x1=40 y1={h-22} x2={w-10} y2={h-22} class=ax /><text x=4 y={Y(hi)+4:.0f} class=tk>{hi:,.0f}</text><text x=4 y={Y(lo)+4:.0f} class=tk>{lo:,.0f}</text>']
    if lo < 0 < hi: s.append(f'<line x1=40 y1={Y(0):.1f} x2={w-10} y2={Y(0):.1f} class=zero />')
    for i, (pid, g) in enumerate(T.groupby("pid")):
        pts = " ".join(f"{X(t):.1f},{Y(v):.1f}" for t, v in zip(g.t, g[y]))
        s.append(f'<polyline points="{pts}" fill=none stroke="{PCOL[(int(pid) - 1) % len(PCOL)]}" stroke-width=2 />')
    s.append(f'<text x={w-10} y={h-6} class=tk text-anchor=end>turn {tmax}</text></svg>'); return "".join(s)

def endscreens(run, games, S, turns, battles, events, n):
    od = run / "endscreens"; od.mkdir(exist_ok=True)
    for gid in list(games.game)[:n]:
        g = games[games.game == gid].iloc[0]; Sg = S[S.game == gid].sort_values("rank"); Tg = turns[turns.game == gid]
        name = lambda pid: f"P{pid} " + str(Sg[Sg.pid == pid].culture.iloc[0])
        def tab(rows, cols):
            hd = "".join(f"<th>{html.escape(c)}</th>" for _, c in cols)
            body = "".join("<tr>" + f'<td><span class=dot style="background:{PCOL[(int(r.pid)-1)%len(PCOL)]}"></span>{html.escape(name(r.pid))}</td>' +
                           "".join(f"<td>{(getattr(r, k) if not isinstance(getattr(r, k), float) else (f'{getattr(r, k):,.0f}' if abs(getattr(r, k)) >= 10 else f'{getattr(r, k):,.2f}'))}</td>" for k, _ in cols[1:]) + "</tr>" for r in rows.itertuples())
            return f"<table class=t><tr>{hd}</tr>{body}</table>"
        summary = tab(Sg, [("pid", "Player"), ("rank", "Place"), ("edicts", "Edicts"), ("treasury", "Treasury"), ("settlements", "Settlements"), ("holdings", "Holdings"), ("retinues_max", "Peak Retinues"), ("faction", "Faction"), ("archetype", "Archetype")])
        econ = tab(Sg, [("pid", "Player"), ("gold_in", "Gold earned"), ("gold_out", "Gold spent"), ("treasury_peak", "Peak Treasury"), ("net_mean", "Avg net / turn"), ("tax_total", "Tax"), ("trade_total", "Trade"), ("extort_in", "Extorted in"), ("extort_out", "Extorted out"), ("craft_mean", "Avg Craft")]) + \
            mini_chart(Tg, "treasury", "Treasury") + mini_chart(Tg, "net", "Net income per turn") + mini_chart(Tg, "craft", "Craft")
        mil = tab(Sg, [("pid", "Player"), ("armies_max", "Peak Armies"), ("retinues_max", "Peak Retinues"), ("fought", "Battles"), ("bwon", "Won"), ("blost", "Lost"), ("vs_bandits", "vs Bandits"), ("cas_dealt", "Casualties dealt"), ("cas_taken", "Casualties taken"), ("wars_declared", "Wars declared")]) + \
            mini_chart(Tg, "retinues", "Retinues")
        dip = tab(Sg, [("pid", "Player"), ("envoys", "Envoys"), ("acts", "Actions"), ("pass_rate", "Pass rate"), ("support", "Influence for"), ("oppose", "Influence against"), ("treaties", "Treaties signed"), ("trade_pacts", "Trade partners"), ("wars_max", "Wars at once")])
        fai = tab(Sg, [("pid", "Player"), ("po_mean", "Avg PO"), ("po_min", "Lowest PO"), ("uprising_turns", "Turns at −10"), ("faith_from_actions", "Faith gained"), ("doubt_from_actions", "Doubt gained"), ("survival", "Survival share")]) + mini_chart(Tg, "po", "Public Order")
        edi = tab(Sg, [("pid", "Player"), ("edicts", "Edicts"), ("first_edict_turn", "First Edict turn"), ("ind", "Industry"), ("pro", "Prowess"), ("cun", "Cunning"), ("pie", "Piety"), ("monuments", "Monuments"), ("wonders", "Wonders")]) + mini_chart(Tg, "edicts", "Edicts")
        builds = "".join(f"<li><b>{html.escape(name(r.pid))}</b>: {html.escape(str(r.build_order or '—'))}</li>" for r in Sg.itertuples())
        Bg = battles[battles.game == gid] if len(battles) else pd.DataFrame()
        bl = "".join(f"<li>turn {b.t}: {html.escape(b.A)} vs {html.escape(b.B)} — {html.escape(str(b.win or b.end))} ({b.skirmishes} Skirmishes, casualties {b.casA}/{b.casB})</li>" for b in Bg.itertuples()) or "<li>none</li>"
        Eg = events[events.game == gid] if len(events) else pd.DataFrame()
        el = "".join(f"<li>turn {e.t}: {html.escape(e.kind)} {('P' + str(e.a)) if not pd.isna(e.a) else ''}{(' → P' + str(int(e.b))) if 'b' in Eg and not pd.isna(e.b) else ''} {html.escape(str(e.type)) if 'type' in Eg and isinstance(e.type, str) else ''}</li>" for e in Eg.itertuples()) or "<li>none</li>"
        tabs = [("Summary", summary + f"<h3>Build order (first six)</h3><ul>{builds}</ul>"), ("Economy", econ), ("Military", mil + f"<h3>Battles</h3><ul>{bl}</ul>"),
                ("Diplomacy", dip + f"<h3>Treaties, wars, Edicts</h3><ul>{el}</ul>"), ("Faith", fai), ("Edicts", edi)]
        radios = "".join(f'<input type=radio name=tab id=t{i} {"checked" if i == 0 else ""}><label for=t{i}>{t}</label>' for i, (t, _) in enumerate(tabs))
        panes = "".join(f'<div class=pane id=p{i}>{b}</div>' for i, (_, b) in enumerate(tabs))
        sel = "".join(f"#t{i}:checked~#p{i}" + ("," if i < len(tabs) - 1 else "") for i in range(len(tabs)))
        css = f"""body{{font:13px/1.4 system-ui,Segoe UI,sans-serif;background:#1b1712;color:#efe6d2;margin:0;padding:20px}}h1{{font-size:20px;margin:0 0 4px;color:#f3d48a}}
.sub{{color:#b9a982;margin-bottom:14px}}input{{display:none}}label{{display:inline-block;padding:7px 16px;margin-right:4px;background:#2c251c;border:1px solid #5b4a30;border-bottom:none;cursor:pointer;color:#d8c69b}}
input:checked+label{{background:#3d3223;color:#fff1c9}}.pane{{display:none;background:#3d3223;border:1px solid #5b4a30;padding:14px}}{sel}{{display:block}}
table.t{{border-collapse:collapse;width:100%;margin-bottom:10px}}table.t th{{text-align:right;color:#d9c08a;font-weight:600;padding:5px 8px;border-bottom:1px solid #6b5a3c}}table.t th:first-child,table.t td:first-child{{text-align:left}}
table.t td{{text-align:right;padding:5px 8px;border-bottom:1px solid #4a3e2c}}.dot{{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}}
svg.ch{{width:49%;min-width:320px;background:#2c251c;margin:4px 0;border:1px solid #4a3e2c}}.ct{{fill:#f3d48a;font-size:11px}}.tk{{fill:#b9a982;font-size:9px}}.ax{{stroke:#6b5a3c}}.zero{{stroke:#8a2e2e;stroke-dasharray:3 3}}
h3{{color:#f3d48a;font-size:13px}}ul{{margin:4px 0 8px 18px;padding:0}}"""
        win = Sg.iloc[0]
        page = (f"<!doctype html><html><head><meta charset=utf-8><title>Game {gid} — end screen</title><style>{css}</style></head><body>"
                f"<h1>Game {gid} · {html.escape(name(win.pid))} wins</h1><div class=sub>{html.escape(str(g['map']))} · {g['players']} players · {html.escape(str(g['age']))} · {g['turns']} turns · Renown {g['renown']} ({html.escape(str(g['era']))})</div>"
                f"{radios}{panes}</body></html>")
        (od / f"game_{gid:05d}.html").write_text(_disp_html(page), encoding="utf8")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("run"); ap.add_argument("--end-screens", type=int, default=12); ap.add_argument("--base", help="a run to compare against"); a = ap.parse_args()
    run = Path(a.run)
    games, seats, turns, ledger, envoys, battles, events, flags, stuck = load(run)
    if games.empty: print("no games in", run); return
    S = seat_table(games, seats, turns, ledger, envoys, battles, events)
    games.to_csv(run / "games.csv", index=False); S.to_csv(run / "seats.csv", index=False)
    try: turns.to_parquet(run / "turns.parquet", index=False)
    except Exception:   # list-valued columns (doubtMods) don't convert: store them as JSON text
        tp = turns.copy()
        for c in tp.columns[tp.dtypes == object]: tp[c] = tp[c].map(lambda v: v if v is None or isinstance(v, str) else json.dumps(v))
        tp.to_parquet(run / "turns.parquet", index=False)
    if len(ledger): ledger.groupby(["game", "pid", "cat"]).v.sum().reset_index().to_csv(run / "ledger.csv", index=False)
    endscreens(run, games, S, turns, battles, events, a.end_screens)
    import sim_report; sim_report.write(run, a.base)   # Dec 17 2026: report.html / report.md (sections after SIM_REPORT_2026-12-07.md)
    print(f"{len(games)} games, {len(S)} seats -> {run / 'report.html'} ; {min(a.end_screens, len(games))} end screens in {run / 'endscreens'}")

if __name__ == "__main__":
    main()
