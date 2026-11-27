"""make_game_lab.py — writes Renown_Game_Lab.ipynb (the Game Lab notebook). Edit the cells here and re-run:
    python make_game_lab.py
The notebook reads simulated games through game_lab.py (lab_out/sim/<tag>/games.jsonl)."""
import json, os

cells = []
def md(s): cells.append({"cell_type": "markdown", "metadata": {}, "source": s.strip("\n")})
def code(s): cells.append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": s.strip("\n")})

md("""
# Renown Game Lab (v1)

Whole simulated games, read back: every seat, turn, gold movement, Envoy choice, Battle, Siege, camp spawn and Army.
Runs come from `Simulator/sim_runner.js` (`--lineups 1` for the fixed culture lineups in `lineups.json`) and land in
`CE/lab_out/sim/<tag>/`. Analysis only — nothing here runs games.

**Sections.** G0 settings · G1 who wins and how games end · G2 economy · G3 Public Order and Bandits · G4 war ·
G5 Armies and gear · G6 building · G7 what the AI chose · G8 one game up close · G9 lineup comparison grid.

Every section groups by `GROUP` (set in G0): `lineup` (the culture mix), `players`, `map`, `culture` or `tag` (runs).
""")
md("## G0. Settings and load — the only place to set anything")
code("""
# ══ G0. SETTINGS ═════════════════════════════════════════════════════════════════
TAGS   = None          # None = the newest run; or a tag / list of tags under lab_out/sim (several runs compare by `tag`)
GROUP  = "lineup"      # how most sections split the games: "lineup", "players", "map", "tag", "culture"
GAME   = None          # G8: (tag, game) to replay up close; None = the first game of the first group
REFRESH = False        # True = re-read games.jsonl even if the cache is current

import os, sys, json
sys.path.insert(0, os.path.abspath("."))
import numpy as np, pandas as pd, matplotlib.pyplot as plt
import importlib, game_lab as gl; importlib.reload(gl)
pd.set_option("display.width", 200); pd.set_option("display.max_columns", 40); pd.set_option("display.max_rows", 200)
plt.rcParams.update({"figure.figsize": (12, 4.5), "axes.grid": True, "grid.alpha": 0.3})

print("runs (newest first):"); [print(f"  {t:28s} {n:4d} games  {s}") for t, n, s in gl.runs()[:12]]
TAGS = TAGS or gl.runs()[0][0]
L = gl.load(TAGS, refresh=REFRESH); print(L)
G, Se, T = L.games, L.seats, L.turns
def by(df): return df[GROUP] if GROUP in df.columns else df.merge(G[["tag", "game", GROUP]], on=["tag", "game"])[GROUP]
def per_game(df, col=None):
    \"\"\"count (or sum col) per game, averaged within GROUP\"\"\"
    k = df.groupby(["tag", "game"]).size() if col is None else df.groupby(["tag", "game"])[col].sum()
    k = k.reindex(pd.MultiIndex.from_frame(G[["tag", "game"]]), fill_value=0).reset_index(name="v")
    return k.merge(G[["tag", "game", GROUP]], on=["tag", "game"]).groupby(GROUP)["v"].mean()
G.groupby(GROUP).agg(games=("game", "size"), players=("players", "mean"), turns=("turns", "mean"))
""")

md("""
## G1. Who wins and how games end

Winner = most Edicts (ties: Treasury). `top` counts every seat tied for the most Edicts. Edict kinds are what the seats held
at the end of each game.
""")
code("""
g1 = G.groupby(GROUP).agg(games=("game", "size"), turns=("turns", "mean"),
                          last_alliance=("end", lambda s: (s == "Last Alliance Standing").mean()))
g1["winner Edicts"] = Se[Se.won].groupby(GROUP).edicts.mean()
g1["mean Edicts"] = Se.groupby(GROUP).edicts.mean()
g1["spread (max-min)"] = Se.groupby([GROUP, "tag", "game"]).edicts.agg(lambda s: s.max() - s.min()).groupby(GROUP).mean()
display(g1.round(2))

# win rate by culture (share of games won, against the 1 / players expected)
w = Se.groupby("culture").agg(seats=("won", "size"), wins=("won", "sum"), exp=("players", lambda s: (1 / s).sum()), edicts=("edicts", "mean"))
w["win rate"] = w.wins / w.seats; w["vs expected"] = w.wins / w.exp
display(w.sort_values("vs expected", ascending=False).round(2))
""")
code("""
# Edict kinds at the end, per seat, by GROUP
last = T.sort_values("t").groupby(["tag", "game", "pid"]).tail(1)
ek = pd.DataFrame([json.loads(x) for x in last.edict_kinds]).fillna(0); ek[GROUP] = by(last).values
ek_tab = ek.groupby(GROUP).mean().round(2); display(ek_tab)
ek_tab.plot.barh(stacked=True, figsize=(12, 0.45 * len(ek_tab) + 2), title="Edicts per seat at the end, by kind"); plt.show()
""")

md("""
## G2. Economy — where the gold comes from, where it goes, how much sits idle

Income groups come from the gold ledger (`game_lab.INCOME`). "Idle" = Treasury above the Wealth Edict threshold.
""")
code("""
led = L.ledger.copy(); led["band"] = ((led.t - 1) // 10 * 10 + 1).astype(str) + "–" + ((led.t - 1) // 10 * 10 + 10).astype(str)
seats_n = Se.groupby(GROUP).size()
inc = led[led.gold > 0].groupby([GROUP, "group"]).gold.sum().unstack(fill_value=0).div(seats_n, axis=0)
inc = inc[inc.sum().sort_values(ascending=False).index]
display((inc / 1000).round(1).assign(TOTAL=lambda d: d.sum(axis=1)).rename_axis("income per seat-game (k)"))
spend = led[led.gold < 0].groupby([GROUP, "group"]).gold.sum().unstack(fill_value=0).div(seats_n, axis=0)
spend = spend[spend.sum().sort_values().index[:10]]
display((-spend / 1000).round(1).rename_axis("spending per seat-game (k), top 10"))
""")
code("""
# Treasury over time (median and 75th percentile seat), by GROUP
fig, ax = plt.subplots(1, 2, figsize=(14, 4.5))
for k, d in T.groupby(GROUP):
    q = d.groupby("t").treasury.quantile([0.5, 0.75]).unstack()
    ax[0].plot(q.index, q[0.5] / 1000, label=k); ax[1].plot(q.index, q[0.75] / 1000, label=k)
ax[0].set_title("Treasury, median seat (k)"); ax[1].set_title("Treasury, 75th-percentile seat (k)"); ax[1].legend(fontsize=8, ncol=2); plt.show()
""")
code("""
# income by source over the game (whole sample): the median seat's gold per turn in each 10-turn band
pt = led[led.gold > 0].groupby(["band", "group"]).gold.sum().unstack(fill_value=0) / len(Se) / 10
pt = pt[pt.sum().sort_values(ascending=False).index[:8]]
pt.plot.bar(stacked=True, title="Income per seat per turn, by 10-turn band"); plt.show()
""")

md("""
## G3. Public Order and Bandits

Camps on the map, where new camps come from (`spawns`: Spring, Uprising, Foster Rebellion, Setup), time spent at the
Public Order floor (−10), and gold lost to Bandits.
""")
code("""
g3 = pd.DataFrame({
  "camps T20": T[T.t == 20].groupby(GROUP).camps.mean(), "camps T40": T[T.t == 40].groupby(GROUP).camps.mean(),
  "camps end": T.sort_values("t").groupby(["tag", "game"]).tail(1).groupby(GROUP).camps.mean(),
  "PO mean": T.groupby(GROUP).po.mean(), "at −10 (seat-turns)": T.assign(f=T.po <= -10).groupby(GROUP).f.mean(),
  "lost to Bandits / seat (k)": -led[led.group == "Lost to Bandits"].groupby(GROUP).gold.sum() / seats_n / 1000})
display(g3.round(2))
if len(L.spawns):
    sp = L.spawns.groupby([GROUP, "source"]).size().unstack(fill_value=0).div(G.groupby(GROUP).size(), axis=0)
    display(sp.round(1).rename_axis("camps spawned per game, by source"))
""")
code("""
# stays at the Public Order floor: how many turns in a row
def stays(d):
    out = []
    for _, s in d.sort_values("t").groupby(["tag", "game", "pid"]):
        run = 0
        for v in (s.po <= -10):
            if v: run += 1
            elif run: out.append(run); run = 0
        if run: out.append(run)
    return pd.Series(out, dtype=float)
st = {k: stays(d).describe()[["count", "50%", "75%", "max"]] for k, d in T.groupby(GROUP)}
display(pd.DataFrame(st).T.rename(columns={"count": "stays", "50%": "median turns", "75%": "p75", "max": "longest"}))
""")

md("""
## G4. War — declared, fought, finished

The Declare War funnel reads each Envoy declaration's war gates (`decide`): Era allows it, temperament wants it, the seat
is ready, an open rival (no NAP / Truce / Alliance), one that is a foe, one it should beat. Sieges: laid, and why they ended.
""")
code("""
B, E, D = L.battles, L.events, L.decide
g4 = pd.DataFrame({
  "wars / game": per_game(E[E.kind == "war"]), "PvP Battles / game": per_game(B[B.kind == "player→player"]),
  "Sieges laid / game": per_game(L.sieges) if len(L.sieges) else np.nan,
  "Captures / game": per_game(E[E.kind == "capture"]), "player Sacks / game": per_game(E[(E.kind == "sack") & (E.by == "player")]),
  "seats at war (seat-turns)": T.assign(w=T.wars > 0).groupby(GROUP).w.mean(),
  "NAP share of rivals": (T.naps / (T.players - 1)).groupby(by(T)).mean(),
  "Bandit Battles / game": per_game(B[B.kind == "player→bandit"]), "Bandit attacks / game": per_game(B[B.kind == "bandit→player"])})
display(g4.round(2))
""")
code("""
# the Declare War funnel (share of Envoy declarations that pass each gate), by GROUP
f = D.assign(era=D.era_ok.fillna(False), temper_=D.temper.fillna(0) > 0)
steps = {"Era allows war": f.era, "temperament wants war": f.era & f.temper_, "ready": f.era & f.temper_ & f.ready.fillna(False),
         "Prowess Rising+": f.era & f.temper_ & f.ready.fillna(False) & f.prowess_ok.fillna(False)}
steps["open rival"] = steps["Prowess Rising+"] & (f.rivals_open > 0); steps["open rival is a foe"] = steps["open rival"] & (f.rivals_foe > 0)
steps["one it should beat"] = steps["open rival is a foe"] & (f.rivals_target > 0)
steps["Declare War offered"] = f.offered.str.contains("Declare War"); steps["Declare War picked"] = f.pick.str.contains("Declare War")
fun = pd.DataFrame({k: v.groupby(by(D)).mean() for k, v in steps.items()}).T
display((fun * 100).round(1).rename_axis("% of declarations"))
if len(L.sieges):
    display(L.sieges.groupby([GROUP, "why"]).size().unstack(fill_value=0).rename_axis("how Sieges ended"))
""")

md("""
## G5. Armies and gear

Army-turns after each Rest Phase (`armies`): size, full or not, inside a Settlement, mustering; the Retinues fielded; what
every Move did (`moves`, by kind); and Battles against Bandits by odds.
""")
code("""
A = L.armies
g5 = A.groupby(GROUP).agg(army_turns=("n", "size"), size=("n", "mean"), full=("full", "mean"), inside=("inside", "mean"),
                          mustering=("mustering", "mean"), upkeep=("upkeep", "mean"))
g5["armies / seat"] = T.groupby(GROUP).armies.mean(); g5["Retinues / seat"] = T.groupby(GROUP).retinues.mean()
display(g5.round(2))
display(pd.crosstab(by(A), A.ret, normalize="index").round(2).rename_axis("Retinues fielded (share of army-turns)"))
display(pd.crosstab(by(L.moves), L.moves.kind, normalize="index").round(2).rename_axis("what Moves did"))
""")

md("""
## G6. Building — Settlements, Wards, Holdings, Infrastructure

Room (Wards) against what is built, and the pace of Settle / Expand / Build / Improve.
""")
code("""
fig, ax = plt.subplots(1, 3, figsize=(16, 4.2))
for k, d in T.groupby(GROUP):
    m = d.groupby("t")[["settlements", "holdings_active", "infra"]].mean()
    ax[0].plot(m.index, m.settlements, label=k); ax[1].plot(m.index, m.holdings_active, label=k); ax[2].plot(m.index, m.infra, label=k)
for a, t in zip(ax, ["Settlements", "active Holdings", "Infrastructure"]): a.set_title(t + " per seat")
ax[2].legend(fontsize=7, ncol=2); plt.show()
if T.wards.notna().any():
    wd = T.dropna(subset=["wards"]).assign(free=lambda d: d.wards - d.wards_used, full=lambda d: d.wards_used >= d.wards)
    display(wd.groupby(GROUP)[["wards", "wards_used", "free", "full"]].mean().round(2).rename_axis("Wards per seat (all turns)"))
ev = L.envoys[L.envoys.out.isin(["Passed", "Endorsed"])]
display(pd.crosstab(by(ev), ev.act).div(Se.groupby(GROUP).size(), axis=0)[["Build", "Improve", "Settle", "Expand", "Repair", "Muster", "Move"]]
        .round(1).rename_axis("actions performed per seat-game"))
""")

md("""
## G7. What the AI chose

At each Envoy declaration (`decide`): the top-scored option and its priority, what was picked, and why seats felt unsafe
(`surv`: economy / faith / war / bandits).
""")
code("""
display(pd.crosstab(by(D), D.top1_prio, normalize="index").round(2).rename_axis("priority behind the top option"))
pk = D.assign(p=D.pick.str.split(",")).explode("p"); pk = pk[pk.p.fillna("") != ""]
display(pd.crosstab(by(pk), pk.p, normalize="index").round(2).rename_axis("declared intents (share)"))
sv = D.assign(s=D.surv.str.split("|")).explode("s")
display(pd.crosstab(by(sv), sv.s, normalize="index").round(2).rename_axis("survival blockers (share of declarations)"))
""")

md("""
## G8. One game up close

Pick a game in G0 (`GAME = (tag, game)`). Each seat's Edicts, Treasury, Public Order, Retinues and Settlements turn by turn,
and the event log (wars, Captures, Sacks, Edicts, Sieges).
""")
code("""
gk = GAME or tuple(G.sort_values([GROUP, "game"]).iloc[0][["tag", "game"]])
g = G[(G.tag == gk[0]) & (G.game == gk[1])].iloc[0]; print(f"{gk}: {g['lineup']}, {g['players']} players, {g['map']}, {g['turns']} turns, {g['end']}; winner {g['winner_culture']}")
tt = T[(T.tag == gk[0]) & (T.game == gk[1])]
fig, ax = plt.subplots(1, 5, figsize=(20, 3.6))
for (pid, cul), d in tt.groupby(["pid", "culture"]):
    for a, c in zip(ax, ["edicts", "treasury", "po", "retinues", "settlements"]): a.plot(d.t, d[c], label=cul)
for a, c in zip(ax, ["Edicts", "Treasury", "Public Order", "Retinues", "Settlements"]): a.set_title(c)
ax[-1].legend(fontsize=8); plt.show()
cmap = dict(zip(tt.pid, tt.culture)); nm = lambda x: cmap.get(x, x)
ee = L.events[(L.events.tag == gk[0]) & (L.events.game == gk[1])]
log = [(r.t, f"{r.kind}: {nm(r.a)} → {nm(r.b)}" + (f" ({r.type})" if isinstance(r.type, str) else "") + (f" by {r.by}" if isinstance(r.by, str) else "")) for r in ee.itertuples()]
if len(L.sieges):
    for r in L.sieges[(L.sieges.tag == gk[0]) & (L.sieges.game == gk[1])].itertuples(): log.append((r.t0, f"Siege: {r.by_culture} on {r.tp_culture} → {r.why} (T{r.t1})"))
for t, s in sorted(log): print(f"T{t:2d}  {s}")
""")

md("""
## G9. Lineup comparison grid

One row per `GROUP` value, the headline numbers side by side.
""")
code("""
grid = pd.concat([g1[["turns", "winner Edicts", "spread (max-min)"]], g4[["wars / game", "PvP Battles / game", "Captures / game", "seats at war (seat-turns)"]],
                  g3[["camps end", "at −10 (seat-turns)"]], inc.sum(axis=1).rename("income / seat (k)") / 1000,
                  T[T.t == T.t.max()].groupby(GROUP).treasury.median().rename("Treasury end, median (k)") / 1000], axis=1)
display(grid.round(2).style.background_gradient(axis=0, cmap="RdYlGn"))
""")

nb = {"cells": cells, "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
      "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Renown_Game_Lab.ipynb")
json.dump(nb, open(out, "w", encoding="utf8"), indent=1, ensure_ascii=False)
print("wrote", out, len(cells), "cells")
