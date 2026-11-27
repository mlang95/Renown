#!/usr/bin/env python3
"""run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn.

Separate from run_tournament_d10.py (that one stays as it is). The pool comes from the game simulator
(Simulator/sim_runner.js, ideally with --plans): every player-turn with a raised Army becomes a build with the
Holdings, Standings, gear and Retinue count that player really had on that turn. Builds then fight every build of
the same turn bucket (Domain points = the turn, so both sides always hold the same Domain points), with the d10
combat engine (Combatv4 batch_engine, optimal play by default).

    python run_turn_tournament_d10.py --sims TM_plans --runs 50 --workers 8
    python run_turn_tournament_d10.py --sims TM_plans,TM_plans2 --bucket 2 --tag mytag
    python run_turn_tournament_d10.py --report-only --tag mytag          # re-read the turn folders, rewrite the report

Dice: the same as the last ordinary tournament (lab_out/last_run.json, through RENOWN_USE_LAST_RUN), unless
--defaults is given. Output: lab_out/turn_tm/<tag>/
    turns/T<k>/matchups.parquet …   one ordinary batch_engine run per turn bucket (resumable: a finished bucket is skipped)
    entries.csv                 one row per player-turn: economy, Public Order, plan, culture, and the Army's results
    builds.csv                  one row per distinct build per bucket: weight (how many player-turns field it), scores
    bandit_battles.csv          every simulated Battle against Bandits, with the player's plan
    report.md + *.png           A-D: economy by plan, turn spikes, cost-effective defence, demolition, cultures
"""
import argparse
import json
import os
import sys
import time

_pre = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
_pre.add_argument("--sims", default="", help="simulator tags under lab_out/sim (comma-separated)")
_pre.add_argument("--tag", default=None, help="output folder under lab_out/turn_tm (default: the sim tags joined)")
_pre.add_argument("--bucket", type=int, default=1, help="turns per bucket (1 = exact turn)")
_pre.add_argument("--min-turn", type=int, default=1)
_pre.add_argument("--max-turn", type=int, default=99)
_pre.add_argument("--runs", type=int, default=50, help="battles per ordered pairing")
_pre.add_argument("--mode", default="optimal", choices=["optimal", "random", "playstyle"])
_pre.add_argument("--workers", type=int, default=None)
_pre.add_argument("--slot-budget", default="auto")
_pre.add_argument("--min-size", type=int, default=5, help="smallest Army (Retinues) that enters the pool")
_pre.add_argument("--report-only", action="store_true", help="skip the battles; rebuild the tables and report")
_pre.add_argument("--defaults", action="store_true", help="dice_config defaults instead of the last tournament's dice")
ARGS = _pre.parse_args()

if not ARGS.defaults:
    os.environ["RENOWN_USE_LAST_RUN"] = "1"           # dice_config reads lab_out/last_run.json (workers inherit it)
import ce_paths  # noqa: E402

OUT_ROOT = ce_paths.install(verbose=False)
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402
import dice_config as dc  # noqa: E402
import renown_data as rd  # noqa: E402
import loadouts as L  # noqa: E402

SIM_ROOT = os.path.join(OUT_ROOT, "sim")
TM_ROOT = os.path.join(OUT_ROOT, "turn_tm")
NONE = ("", "None", "none", "null", None)


# ── 1. player-turns from the simulator ──────────────────────────────────────────────────────────────
def read_sims(tags):
    rows, bandit = [], []
    for tag in tags:
        path = os.path.join(SIM_ROOT, tag, "games.jsonl")
        if not os.path.exists(path):
            sys.exit(f"no simulator output at {path}")
        with open(path, encoding="utf-8") as fh:
            for gi, line in enumerate(fh):
                g = json.loads(line)
                if "error" in g:
                    continue
                gid = f"{tag}#{gi}"
                info = {p["pid"]: p for p in g["players"]}
                n = len(g["players"])
                for t in g["rec"]["turns"]:
                    if "held" not in t:
                        sys.exit(f"{tag} was simulated before the turn-matched fields existed (held / army): re-run the simulator")
                    p = info.get(t["pid"], {})
                    armies = [a for a in t.get("army", []) if a.get("count", 0) > 0]
                    a = max(armies, key=lambda x: x["count"]) if armies else None
                    rows.append(dict(
                        game=gid, map=g["cfg"].get("map", ""), players=n, t=t["t"], era=t["era"], season=t["season"], pid=t["pid"],
                        culture=p.get("culture", ""), archetype=p.get("archetype", ""), plan=p.get("plan", "") or "Natural",
                        plan_target=bool(t.get("planTarget")),
                        treasury=t["treasury"], net=t["net"], gold=t["gold"], army_upkeep=t["armyUp"], holding_upkeep=t["pursUp"],
                        po=t["po"], uprising=t["po"] <= -10, wars=t["wars"], camps=t["camps"], holdings=t["holdings"],
                        holdings_active=t["holdingsActive"], settlements=t["settlements"], edicts=t["edicts"],
                        ind=t["ind"], pro=t["pro"], cun=t["cun"], pie=t["pie"], retinues=t["retinues"], armies=t["armies"],
                        army_retinue=a["retinue"] if a else "", army_weapon=a["weapon"] if a else "",
                        army_armor=a["armor"] if a else "", army_shield=a["shield"] if a else "",
                        army_size=a["count"] if a else 0, held="|".join(t.get("held", [])), kit_now=t.get("kitNow", ""),
                    ))
                for b in g["rec"]["battles"]:
                    for me, them in (("A", "B"), ("B", "A")):
                        if "pid" in b[me] and "bandit" in b[them]:
                            p = info.get(int(b[me]["pid"]), {})
                            bandit.append(dict(game=gid, t=b["t"], pid=int(b[me]["pid"]), plan=p.get("plan", "") or "Natural",
                                               culture=p.get("culture", ""), archetype=p.get("archetype", ""),
                                               start=b["start" + me], start_bandit=b["start" + them],
                                               cas=b["cas" + me], cas_bandit=b["cas" + them],
                                               won=b["win"] == me, lost=b["win"] == them, src=b.get("src", "")))
    return pd.DataFrame(rows), pd.DataFrame(bandit)


# ── 2. a player-turn's Army as an engine build ──────────────────────────────────────────────────────
_RET_KEYS = set(rd.RETINUES)


def _gear(v):
    return None if v in NONE else v


def build_of(r):
    """Loadout for one player-turn's largest Army: its kit, its size (cap 25), the combat tags of its active Holdings,
    and the Standing effects of the Domain values the player actually holds (not just what the Holdings require)."""
    held = frozenset(h for h in r["held"].split("|") if h)
    _, req, tags = L.compute_pursuit_cost(held)
    actual = {"Industry": r["ind"], "Prowess": r["pro"], "Piety": r["pie"], "Cunning": r["cun"]}
    tags = (set(tags) - L.standing_tags(req)) | L.standing_tags(actual)
    ret = r["army_retinue"] if r["army_retinue"] in _RET_KEYS else "Levy"
    size = int(min(r["army_size"], getattr(rd, "ARMY_MAX_RETINUES", 25)))
    shield, weapon, armor = _gear(r["army_shield"]), _gear(r["army_weapon"]) or "Farm Tools", _gear(r["army_armor"]) or "Cloth"
    sig = f"{ret}/{weapon}/{armor}/{shield or '-'}/n{size}/[{','.join(sorted(tags))}]"
    ld = L.Loadout(name=sig, retinue=ret, weapon=weapon, shield=shield, armor=armor, ranged=None, has_tiltyard=False,
                   size=size, extra_tags=frozenset(tags), upkeep_per_retinue=0, playstyle=None, tiltyard_mastery=True,
                   pursuits=held, military_pursuit_count=L._ward_count(set(held)), domain_count=int(sum(actual.values())))
    # the engine's field name: compute_effective_upkeep is the whole Army's upkeep (Retinue cost less Supply), not per Retinue
    ld = ld._replace(upkeep_per_retinue=L.compute_effective_upkeep(ld))
    return sig, ld


def bucket_of(t):
    return (int(t) - 1) // ARGS.bucket * ARGS.bucket + 1


# ── 3. battles per bucket ───────────────────────────────────────────────────────────────────────────
def matchups_path(d):
    for f in ("matchups.parquet", "matchups.csv"):
        if os.path.exists(os.path.join(d, f)):
            return os.path.join(d, f)
    return None


def run_bucket(k, pool, out_dir):
    if os.path.exists(os.path.join(out_dir, "summary.csv")) and matchups_path(out_dir):
        return "kept"
    import batch_engine
    sb = str(ARGS.slot_budget).strip().lower()
    batch_engine.run_mode_batched(pool, mode=ARGS.mode, n_runs=ARGS.runs, output_dir=out_dir, suffix="",
                                  base_seed=2026 + k, verbose=False, n_workers=ARGS.workers,
                                  slot_budget=None if sb in ("auto", "none", "") else int(sb))
    return "ran"


def score_bucket(out_dir, weights):
    """Per build in one bucket: field score (win share against the bucket's field, weighted by how many player-turns field
    each opponent; draws count half), demolition (share of the opponent's Retinues it removes), score against the
    bucket's strongest quarter, and how many opponents it met."""
    cols = ["a_name", "b_name", "a_wins", "b_wins", "avg_a_rem", "avg_b_rem", "a_size", "b_size"]
    mp = matchups_path(out_dir)
    M = pd.read_parquet(mp, columns=cols) if mp.endswith(".parquet") else pd.read_csv(mp, usecols=cols)
    n = ARGS.runs
    a = pd.DataFrame({"me": M.a_name, "op": M.b_name, "s": (M.a_wins + 0.5 * (n - M.a_wins - M.b_wins)) / n,
                      "dem": 1 - M.avg_b_rem / M.b_size.clip(lower=1), "lost": 1 - M.avg_a_rem / M.a_size.clip(lower=1)})
    b = pd.DataFrame({"me": M.b_name, "op": M.a_name, "s": (M.b_wins + 0.5 * (n - M.a_wins - M.b_wins)) / n,
                      "dem": 1 - M.avg_a_rem / M.a_size.clip(lower=1), "lost": 1 - M.avg_b_rem / M.b_size.clip(lower=1)})
    P = pd.concat([a, b]).groupby(["me", "op"], as_index=False).mean()
    P["w"] = P.op.map(weights).fillna(0)
    g = P.assign(sw=P.s * P.w, dw=P.dem * P.w, lw=P.lost * P.w).groupby("me")
    S = pd.DataFrame({"field_score": g.sw.sum() / g.w.sum(), "demolition": g.dw.sum() / g.w.sum(),
                      "own_losses": g.lw.sum() / g.w.sum(), "opponents": g.size()})
    # the same build met by its own twin (another player fielding it): a coin flip, weight w-1
    for me, w in weights.items():
        if me in S.index and w > 1:
            tot = P.loc[P.me == me, "w"].sum()
            S.loc[me, "field_score"] = (S.loc[me, "field_score"] * tot + 0.5 * (w - 1)) / (tot + w - 1)
    top = S.field_score >= S.field_score.quantile(0.75)
    P["top"] = P.op.map(top).fillna(False)
    vt = P[P.top].assign(sw=lambda x: x.s * x.w).groupby("me")
    S["vs_top"] = vt.sw.sum() / vt.w.sum()
    return S


# ── 4. report ──────────────────────────────────────────────────────────────────────────────────────
def md_table(df, floatfmt=2):
    df = df.copy()
    cols = [str(c) for c in df.columns]
    out = ["| " + " | ".join([df.index.name or ""] + cols) + " |", "|" + "---|" * (len(cols) + 1)]
    for idx, row in df.iterrows():
        cells = []
        for v in row:
            if isinstance(v, (float, np.floating)):
                cells.append("" if np.isnan(v) else f"{v:,.{floatfmt}f}")
            else:
                cells.append(f"{v:,}" if isinstance(v, (int, np.integer)) else str(v))
        out.append("| " + " | ".join([str(idx)] + cells) + " |")
    return "\n".join(out)


def turn_band(t):
    lo = (int(t) - 1) // 5 * 5 + 1
    return f"{lo:02d}-{lo + 4:02d}"


def charts(E, out):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    INK2, SURF = "#52514e", "#fcfcfb"
    pal = ["#2a78d6", "#d95926", "#1f9e89", "#a64fc4", "#c49a1f", "#5a5a57", "#d6457a", "#3d9b3a"]
    plt.rcParams.update({"font.size": 10, "axes.labelcolor": INK2, "xtick.color": INK2, "ytick.color": INK2,
                         "axes.edgecolor": "#d8d7d2"})
    plans = sorted(E.plan.unique())
    files = []
    panels = [("field_score", "Win share against the same turn's field", "Army entries only"),
              ("po", "Public Order (mean)", None), ("net", "Net income per turn (mean gold)", None),
              ("uprising", "Share of seats at Public Order -10 or lower", None)]
    fig, axes = plt.subplots(2, 2, figsize=(14, 9), facecolor=SURF)
    for ax, (col, title, _) in zip(axes.flat, panels):
        ax.set_facecolor(SURF)
        for i, pl in enumerate(plans):
            s = E[E.plan == pl].groupby("t")[col].mean().dropna()
            if len(s):
                ax.plot(s.index, s.values, color=pal[i % len(pal)], linewidth=2, label=pl)
        if col == "field_score":
            ax.axhline(0.5, color="#b8b7b0", linewidth=1, zorder=0)
        ax.set_title(title, loc="left", fontsize=11)
        ax.set_xlabel("Turn")
        ax.grid(axis="y", color="#ecebe6", linewidth=0.8)
        for s in ("top", "right"):
            ax.spines[s].set_visible(False)
    axes[0, 0].legend(frameon=False, fontsize=9, ncol=2)
    fig.suptitle("Build plans by turn", x=0.01, ha="left", fontsize=13)
    fig.tight_layout(rect=(0, 0, 1, 0.96))
    f = os.path.join(out, "plans_by_turn.png")
    fig.savefig(f, dpi=140, facecolor=SURF)
    plt.close(fig)
    files.append(f)
    # Retinue spikes
    fig, ax = plt.subplots(figsize=(11, 5.5), facecolor=SURF)
    ax.set_facecolor(SURF)
    rets = [r for r in ["Levy", "Man-at-Arms", "Sergeant", "Knight Templar"] if r in set(E.army_retinue)]
    for i, r in enumerate(rets):
        s = E[E.army_retinue == r].groupby("t").field_score.mean().dropna()
        ax.plot(s.index, s.values, color=pal[i], linewidth=2, label=rd.display(r) if hasattr(rd, "display") else r)
    ax.axhline(0.5, color="#b8b7b0", linewidth=1, zorder=0)
    ax.set_title("Win share against the same turn's field, by Retinue", loc="left", fontsize=11)
    ax.set_xlabel("Turn")
    ax.legend(frameon=False)
    ax.grid(axis="y", color="#ecebe6", linewidth=0.8)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    fig.tight_layout()
    f = os.path.join(out, "retinue_by_turn.png")
    fig.savefig(f, dpi=140, facecolor=SURF)
    plt.close(fig)
    files.append(f)
    return files


def report(E, B, BB, out, meta):
    A = E[E.army_size >= ARGS.min_size]
    lines = [f"# Turn-matched tournament — {meta['tag']}", "",
             f"Simulator runs: {', '.join(meta['sims'])} · {E.game.nunique()} games · {len(E):,} player-turns · "
             f"{len(A):,} with an Army of {ARGS.min_size}+ · {B.bucket.nunique()} turn buckets of {ARGS.bucket} · "
             f"{int(B.pairs.sum()):,} pairings × {ARGS.runs} battles ({ARGS.mode} play)", "",
             f"Dice: {meta['dice']}", "",
             "Field score = win share against every Army raised on the same turn, each opponent weighted by how many "
             "player-turns field it (draws count half). Demolition = share of the opponent's Retinues removed. "
             "Vs top = win share against that turn's strongest quarter.", "",
             "![plans](plans_by_turn.png)", "", "![retinues](retinue_by_turn.png)", ""]
    E = E.assign(band=E.t.map(turn_band))
    A = A.assign(band=A.t.map(turn_band))
    # A — economy by plan
    lines += ["## A. Economy and Public Order by plan", ""]
    eco = E.groupby(["plan", "band"]).agg(seats=("pid", "size"), treasury=("treasury", "median"), net=("net", "mean"),
                                          neg_net=("net", lambda s: (s < 0).mean()), po=("po", "mean"),
                                          uprising=("uprising", "mean"), army=("army_size", lambda s: (s >= ARGS.min_size).mean()),
                                          size=("army_size", "median"), army_upkeep=("army_upkeep", "mean"),
                                          at_war=("wars", lambda s: (s > 0).mean()), target=("plan_target", "mean"))
    lines += [md_table(eco.reset_index().set_index("plan")), "",
              "*neg_net, uprising, army, at_war, target = share of seats; target = the plan's Holding is active.*", ""]
    # D — spikes
    lines += ["## D. When builds spike: win share against the same turn's field", ""]
    sp = A.groupby(["band", "plan"]).field_score.mean().unstack()
    lines += ["By plan:", "", md_table(sp), ""]
    sr = A.groupby(["band", "army_retinue"]).field_score.mean().unstack()
    lines += ["By Retinue fielded:", "", md_table(sr), ""]
    # B — cost-effective defence
    lines += ["## B. Cost-effective defence", "",
              "Per turn band: the cheapest builds that still win at least 45% against that turn's strongest quarter. "
              "Cheapest = lowest Army upkeep per Empire Phase (the Retinue's cost less the build's Supply), then fewest "
              "Holdings with a combat effect (each one a build action).", ""]
    Bd = B[B.vs_top >= 0.45].assign(band=lambda x: x.bucket.map(turn_band))
    for band, g in Bd.groupby("band"):
        top = g.sort_values(["army_upkeep", "combat_holdings", "vs_top"], ascending=[True, True, False]).head(5)
        lines += [f"**Turns {band}**", "", md_table(top.set_index("short")[["vs_top", "field_score", "army_upkeep", "combat_holdings", "weight"]]), ""]
    # C — demolition
    lines += ["## C. Demolition: the strongest builds per turn band", ""]
    Bc = B.assign(band=B.bucket.map(turn_band))
    for band, g in Bc.groupby("band"):
        top = g[g.weight >= 1].sort_values(["field_score", "demolition"], ascending=False).head(5)
        lines += [f"**Turns {band}**", "", md_table(top.set_index("short")[["field_score", "demolition", "own_losses", "vs_top", "weight"]]), ""]
    # cultures
    lines += ["## Cultures and plans", "", "Field score (Army entries) and economy by culture archetype × plan:", ""]
    cu = E.groupby(["archetype", "plan"]).agg(seats=("pid", "size"), field=("field_score", "mean"), po=("po", "mean"),
                                              uprising=("uprising", "mean"), net=("net", "mean"), target=("plan_target", "mean"))
    lines += [md_table(cu.reset_index().set_index("archetype")), ""]
    # bandits
    if len(BB):
        lines += ["## Battles against Bandits (separate)", ""]
        bb = BB.assign(band=BB.t.map(turn_band)).groupby(["plan", "band"]).agg(
            battles=("won", "size"), won=("won", "mean"), lost=("lost", "mean"), cas=("cas", "mean"), cas_bandit=("cas_bandit", "mean"))
        lines += [md_table(bb.reset_index().set_index("plan")), ""]
    with open(os.path.join(out, "report.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))


def short(ld):
    return f"{ld.retinue}/{ld.weapon}/{ld.armor}/{ld.shield or '-'} ×{ld.size}"


# ── main ──────────────────────────────────────────────────────────────────────────────────────────
def main():
    tag = ARGS.tag or ("TM_" + "_".join(s for s in ARGS.sims.split(",") if s))
    out = os.path.join(TM_ROOT, tag)
    os.makedirs(out, exist_ok=True)
    meta_path = os.path.join(out, "meta.json")
    if ARGS.report_only and os.path.exists(meta_path):
        meta = json.load(open(meta_path, encoding="utf-8"))
        ARGS.sims = ",".join(meta["sims"])
        ARGS.bucket, ARGS.runs, ARGS.mode, ARGS.min_size = meta["bucket"], meta["runs"], meta["mode"], meta["min_size"]
    sims = [s for s in ARGS.sims.split(",") if s]
    if not sims:
        sys.exit("--sims is required (simulator tags under lab_out/sim)")
    dice = dc.describe() if hasattr(dc, "describe") else ""
    meta = dict(tag=tag, sims=sims, bucket=ARGS.bucket, runs=ARGS.runs, mode=ARGS.mode, min_size=ARGS.min_size,
                dice=dice, dice_source=getattr(dc, "SOURCE", ""), utc=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))
    print(f"=== turn-matched tournament — {tag} ===\n  {dice}\n  output -> {out}")

    E, BB = read_sims(sims)
    E = E[(E.t >= ARGS.min_turn) & (E.t <= ARGS.max_turn)].reset_index(drop=True)
    E["bucket"] = E.t.map(bucket_of)
    has = E.army_size >= ARGS.min_size
    sigs, builds = {}, {}
    for i in E.index[has]:
        s, ld = build_of(E.loc[i])
        sigs[i] = s
        builds.setdefault((E.at[i, "bucket"], s), ld)
    E["build"] = pd.Series(sigs)
    bad = sorted({ld.weapon for ld in builds.values() if ld.weapon not in rd.WEAPONS} |
                 {ld.armor for ld in builds.values() if ld.armor not in rd.ARMORS} |
                 {ld.shield for ld in builds.values() if ld.shield and ld.shield not in rd.SHIELDS})
    if bad:
        print("  !! gear names the data doesn't know (check the board build):", bad)
    rows = []
    t0 = time.time()
    for k in sorted(E.bucket.unique()):
        sub = E[(E.bucket == k) & E.build.notna()]
        weights = sub.build.value_counts().to_dict()
        pool = [builds[(k, s)] for s in weights]
        if len(pool) < 2:
            continue
        d = os.path.join(out, "turns", f"T{k:02d}")
        if not ARGS.report_only:
            st = run_bucket(k, pool, d)
            print(f"  turn {k:>2}: {len(pool):>4} builds from {len(sub):>4} Armies · {len(pool) * (len(pool) - 1):>8,} pairings · {st}"
                  f" · {time.time() - t0:,.0f}s", flush=True)
        if not matchups_path(d):
            continue
        S = score_bucket(d, weights)
        for s, ld in ((s, builds[(k, s)]) for s in weights):
            r = S.loc[s] if s in S.index else None
            rows.append(dict(bucket=k, build=s, short=short(ld), weight=weights[s], retinue=ld.retinue, size_=ld.size,
                             army_upkeep=ld.upkeep_per_retinue, holdings=len(ld.pursuits),
                             combat_holdings=sum(1 for h in ld.pursuits if (rd.HOLDING_SIM.get(h) or {}).get("tags")),
                             pairs=len(pool) - 1, **({} if r is None else r.to_dict())))
    B = pd.DataFrame(rows)
    if B.empty:
        sys.exit("no bucket has two or more Armies to fight — simulate more games or lower --min-size")
    E = E.merge(B[["bucket", "build", "field_score", "demolition", "own_losses", "vs_top"]], on=["bucket", "build"], how="left")
    E.to_csv(os.path.join(out, "entries.csv"), index=False)
    B.to_csv(os.path.join(out, "builds.csv"), index=False)
    BB.to_csv(os.path.join(out, "bandit_battles.csv"), index=False)
    json.dump(meta, open(meta_path, "w", encoding="utf-8"), indent=2)
    try:
        charts(E, out)
    except ImportError:
        print("  (no matplotlib in this Python: charts skipped — rerun with --report-only from a Python that has it)")
    report(E, B, BB, out, meta)
    print(f"done -> {os.path.join(out, 'report.md')}")


if __name__ == "__main__":
    main()
