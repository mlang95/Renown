"""gen_holding_editor.py -- the Holding editor page (holding_editor.html): move, wire, cut and rewrite Holdings in a browser and
export them as a NODES dictionary (the format renown_data_d10.py and renown_data_boardgame.py are written in). Page source: holding_editor/editor.html.

Run from references/ with PYTHONPATH=.. ; the page opens straight from disk, no server. It never writes the data file.
    python gen_holding_editor.py            -> holding_editor.html
    RENOWN_GAME=boardgame python gen_holding_editor.py   -> holding_editor_boardgame.html (the Board Game only, its own drafts)
"""
import ast, json, os, re, runpy, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path[:0] = [HERE, ROOT]
import ce_paths
SRC = os.path.join(ROOT, ce_paths.DATA_FILE)   # RENOWN_GAME=boardgame: renown_data_boardgame.py


def raw_nodes():
    """NODES as written in the file (before the loader pops deprecated entries and derives builds_into / type / scope),
    and the constants its expressions use, so the page can import the block pasted straight from the file."""
    import renown_data as R
    with open(SRC, encoding="utf-8") as fh:
        tree = ast.parse(fh.read())
    node = next(x.value for x in tree.body if isinstance(x, ast.Assign) and getattr(x.targets[0], "id", "") == "NODES")
    env = dict(vars(R))
    if R.SHORT_PATHS: env["SIMPLE_GEAR"] = False   # the short paths are written over the current texts
    nodes = eval(compile(ast.Expression(node), SRC, "eval"), env)
    if hasattr(R, "SHORT_PATH_NODES") and R.SHORT_PATHS:   # the board game file has no overlays
        for n in R.SHORT_PATH_CUTS: nodes[n]["deprecated"] = True
        for n, v in R.SHORT_PATH_NODES.items(): nodes[n] = {k: x for k, x in {**nodes.get(n, {}), **v}.items() if x is not None}
    if BOARD_GAME:   # changes written after the NODES block (Chandlery, Moot Hill, the Reach bonuses)
        for n, v in R.NODES.items():
            if n not in nodes: nodes[n] = {k: x for k, x in v.items() if k not in ("builds_into", "type", "scope")}   # a trial's own Holding (Concordant Archlavra)
            elif v.get("innate") != nodes[n].get("innate"): nodes[n]["innate"] = v["innate"]
    names = {x.id for x in ast.walk(node) if isinstance(x, ast.Name)} - {"NODES", "str"}
    return R, nodes, {n: getattr(R, n) for n in sorted(names)}


BOARD_GAME = os.environ.get("RENOWN_GAME") == "boardgame"
BG_TRIALS = dict(RENOWN_GOLD_CUTS="1", RENOWN_PAPAL_WALLS="1", RENOWN_PILLAGE_SUMMER="1", RENOWN_PIETY_INDUSTRY="1", RENOWN_CITY_RENOWN="1", RENOWN_TRADE_BORDER="1")   # Dec 25 2026: off by default, being played
CONSTS = {}   # the constants any version's NODES use


def variant(**env):
    """NODES under other build settings (the settings are read when the data loads, so each needs its own process)."""
    out = subprocess.run([sys.executable, os.path.abspath(__file__), "--dump"], capture_output=True, check=True,
                         env={**os.environ, **env, "PYTHONIOENCODING": "utf-8"}, cwd=HERE)
    d = json.loads(out.stdout.decode("utf-8")); CONSTS.update({k: v for k, v in d["consts"].items() if k not in CONSTS})
    return d["nodes"]


# ---- effect library: what the board already reads ----
SEASONS = ("Spring", "Summer", "Fall", "Winter")
FLAT = ["Gold +1000", "Craft +1", "Faith +1", "Doubt +1", "Influence +1", "Upkeep -1000", "Supply -1000", "Build Timer -1", "Siege Timer +1",
        "Siege Timer -1", "Speed +1", "Speed -1"] + [f"{x} in {s}" for s in SEASONS for x in ("Gold +1000", "Faith +1", "Doubt +1")] \
       + [f"In {s}: Extort 1000" for s in SEASONS]
KEYWORDS = ["Riposte", "Poison", "Add Serrated to Weapons", "Nimble", "Enduring", "Drilled", "Florentine", "Phalanx",
            "Immune Unwieldy", "Immune Strained", "Parry +1", "Riposte +1", "Initiative +1", "Deadly +1 (Melee Weapons)", "Deadly +1 (Ranged Weapons)",
            "Cleave +1", "Weapons gain -1AP"]
GEAR = ["AP -1", "Initiative 3", "Initiative +1", "Initiative -1", "Save 7", "Ward 8", "Shielded 1", "Pierce +1", "Parry 7", "Hook 1"]


def library(R, nodes, gear):
    import gen_settlement_board as G
    lib = [{"t": c, "g": "Income and stats"} for c in FLAT
           if (G.classify(c) or {}).get("cat") not in (None, "other")]
    unlocks = [f"Unlocks {t} {k}" for t in R.TIER_DISPLAY if t for k in ("Weapons", "Equipment")] + [f"Unlocks {a}" for a in R.ARMORS if a] \
        + [f"Unlocks {s}" for s in R.SHIELDS if s] + [f"Unlocks {r} for Muster" for r in R.RETINUES]
    lib += [{"t": c, "g": "Gear and Retinues"} for c in unlocks if R.holding_combat_tags(c)]
    lib += [{"t": c, "g": "Combat"} for c in KEYWORDS if R.holding_combat_tags(c)]
    lib += [{"t": c, "g": "Simple gear", "s": "gear"} for c in GEAR]
    # clauses the board shows but never acts on (Simulator/wiring_audit.js)
    unread, p = [], os.path.join(ROOT, "WIRING_AUDIT.md")
    if os.path.exists(p):
        part = open(p, encoding="utf-8").read().split("## Unwired")[-1].split("\n## ")[0]
        unread = [m.group(1).strip() for m in re.finditer(r"^\| Holding \| [^|]+ \| ([^|]+) \|", part, re.M)]
    return lib, unread, [k for k in gear if k in nodes and gear[k]["innate"] != nodes[k]["innate"]]


# ---- presets (Dec 22 2026 drafts: MONUMENT_PATHS_DEC21.md, SIMPLE_EQUIPMENT_DEC21.md) ----
CUTS = ["Masonry", "Alchemy", "Chandlery", "Joinery", "Market Square", "Courier Network", "Secret Cellar", "Forgotten Catacombs", "Stew Pond", "Workyard",
        "Charcoal Burner", "Shipyard", "Fish Weir", "False Lights", "Finery", "Avenery", "Archery Butts", "Grand Tournament", "Abatis Field"]
MOVES = {"Trade Guild": ("+", "No Upkeep on Primitive Infrastructure"), "Smuggler's Nook": ("+", "Passed Cunning envoys Recoup 1000 Gold"),
         "Ropewalk": ("+", "Sea Lanes"), "List Yard": ("Florentine", "Parry 8; Riposte")}
WEAPONS = {
    "Furnace": "Gold +1000; Sword (1, 1)", "Blacksmith": "Craft +5; Spear (1, 3); Pierce +1", "Forge": "Craft +2; Warhammer (4, 1); Pierce +1",
    "Master Workshop": "Craft +5; Halberd (2, 3); Add Serrated to Weapons", "Advanced Blast Furnace": "Craft +5; Poleaxe (3, 3); Pierce +1; Hook 1",
    "Stable": "Speed +2; Initiative +1", "Saddlery": "Gold +1000; Speed +1; Pierce +1",
    "Farriery": "Gold +1000; Speed +1; Cavalry Spear (2, 2)", "Marshal Tiltyard": "Supply -1000; Lance (3, 3)",
    "Fletchery": "Supply -1000; Hunting Bow (0, 5)", "Training Grounds": "Longbow (0, 5); Deadly", "Skirmish Field": "Throwing Spear (2, 4); Sword (1, 1)",
    "Ballistarium": "Crossbow (3, 5)", "Artillery Park": "Siege Timer -2; Arquebus (10, 5); Unlocks Marines for Muster",
    "Levy Hall": "Faith +1; Supply -1000; Sword (1, 1); Leather (Save 7)", "Royal Pavilion": "Sword (1, 1); Leather (Save 7); Pierce +1; Cleave",
    "Fleet Anchorage": "Bastard Sword (2, 2); Full Plate (Save 4); Corsair Fleet",
    "Animal Husbandry": "Upkeep -2000; Gambeson (Save 8)", "Tannery": "Craft +5; Leather (Save 7)", "Armory": "Craft +3; Chainmail (Save 6)",
    "Gilded Foundry": "Spear (1, 3); Full Plate (Save 4); Gusseted", "Court Armoury": "Gold +2000; Bastard Sword (2, 2); Gothic Plate (Save 4); Ward 8",
    "Shieldwright": "Craft +3; Save +1; Shielded 1", "Buckler School": "Save +1; Armies gain Phalanx", "Pavisiers' Yard": "Craft +5; Tower Shield (optional: Shielded 2; Initiative -2)",
    "College of Arms": "Spear (1, 3); Save +1; Immune Cleave",
}
SWAPS = {"Sail Loft": ("Unlocks Wrought Equipment", "Spear (1, 3); Chainmail (Save 6)"), "Baggage Train": ("Unlocks Wrought Equipment", "Spear (1, 3); Chainmail (Save 6)"),
         "Preceptory of the Knight's Templar": ("Unlocks Wrought Equipment", "Spear (1, 3); Chainmail (Save 6)"),
         "Conditioning Field": ("Armies gain Nimble; Immune Unwieldy", "Unstoppable")}


# The designer's own decisions only (Dec 21-22 2026): none of the suggested cuts, moves or fill-ins. Undecided lines keep the game's text.
OWN_CUTS = ["Avenery", "Finery", "Archery Butts", "Abatis Field"]
OWN_TEXT = {**{k: WEAPONS[k] for k in ("Furnace", "Blacksmith", "Forge", "Master Workshop", "Stable", "Saddlery", "Farriery", "Marshal Tiltyard", "Fletchery",
                                        "Training Grounds", "Skirmish Field", "Ballistarium", "Artillery Park", "Levy Hall", "Fleet Anchorage",
                                        "Animal Husbandry", "Tannery", "Armory", "Buckler School", "Pavisiers' Yard", "College of Arms")},
            "Advanced Blast Furnace": "Craft +5; Poleaxe (3, 3); Pierce +1", "Shipyard": "Craft +5; Sword (1, 1); Leather (Save 7); Sea Lanes",
            "Royal Pavilion": "Sword (1, 1); Leather (Save 7); Pierce +1", "Joinery": "Craft +2; Save +1", "Shieldwright": "Craft +3; Shielded 1"}
OWN_SWAPS = {"Sail Loft": SWAPS["Sail Loft"], "Baggage Train": SWAPS["Baggage Train"], "Conditioning Field": SWAPS["Conditioning Field"],
             "List Yard": ("Florentine", "Parry 7")}


def eff(v):
    e = v.get("efficient") or []
    return [e] if isinstance(e, str) else list(e)


def cut_plan(nodes, weapons):
    return rewrite(nodes, CUTS, {**MOVES, **(SWAPS if weapons else {})}, WEAPONS if weapons else {})


def rewrite(nodes, cuts, swaps, texts):
    N = json.loads(json.dumps(nodes))
    for c in cuts:
        up = eff(N[c])
        for v in N.values():
            if c in eff(v):
                L = []
                for x in eff(v):
                    L += [y for y in (up if x == c else [x]) if y not in L]
                v["efficient"] = L
        N[c]["deprecated"] = True
    for k, (a, b) in swaps.items():
        t = N[k]["innate"]
        assert a == "+" or a in t, (k, a, t)
        N[k]["innate"] = t + "; " + b if a == "+" else t.replace(a, b)
    for k, t in texts.items():
        assert k in N, k
        N[k]["innate"] = t
    return N


def main():
    if "--dump" in sys.argv:
        sys.stdout.write(json.dumps(dict(zip(("nodes", "consts"), raw_nodes()[1:])))); return
    import effect_registry as E
    R, nodes, consts = raw_nodes(); CONSTS.update(consts)
    gear = nodes if BOARD_GAME else variant(RENOWN_SIMPLE_GEAR="1")
    lib, unread, gear_keys = library(R, nodes, gear)
    alias = {k: v for k, v in R.ALIASES.items() if k != v}
    if BOARD_GAME:
        presets = [["Board Game, as built", nodes], ["Board Game + the trials being played", variant(**BG_TRIALS)],
                   ["Board Game + the trials + your changes (next run)", variant(**BG_TRIALS, RENOWN_HOLDINGS_DEC25="1", RENOWN_ARCHLAVRA="1", RENOWN_SEMINARY="1")]]
    else:
        short, tier = variant(RENOWN_SHORT_PATHS="1"), variant(RENOWN_GAME="boardgame")
    data = {
        "game": "boardgame" if BOARD_GAME else "",
        "nodes": nodes, "consts": CONSTS, "alias": alias, "names": {k: v for k, v in R.NAME_DISPLAY.items() if k in nodes and v != k},
        "groups": R.HOLDING_GROUPS, "lib": lib, "unread": unread, "gearKeys": gear_keys,
        "terrain": sorted({t for v in nodes.values() for t in v.get("terrain", [])}),
        "reg": [[sc, p] for sc, kinds, p in E.REG.values() if "h" in kinds and sc != "json"],
        "presets": presets if BOARD_GAME else [["Current game", nodes], ["Current game, simple gear", gear],
                    ["Current game, no Bandits or Infrastructure", variant(RENOWN_BANDITS="0", RENOWN_INFRA="0")],
                    ["Board game version (renown_data_boardgame.py)", tier, "", ["Full Plate"]],   # "Full Plate" is its own armor there, not the full game's key for Plate
                    ["Your draft, as built (Dec 22)", short],
                    ["Your draft + generalist Monuments", {**short, **runpy.run_path(os.path.join(ROOT, "HOLDINGS_GENERALIST_DEC22.py"))["NODES"]}, "Moot Hill"],
                    ["Your draft + generalist Monuments + Outlaw Rookery", {**short, **runpy.run_path(os.path.join(ROOT, "HOLDINGS_GENERALIST_DEC22.py"))["NODES"], **runpy.run_path(os.path.join(ROOT, "HOLDINGS_ROOKERY_DEC23.py"))["NODES"]}, "Outlaw Rookery"],
                    ["Your decisions only", rewrite(nodes, OWN_CUTS, OWN_SWAPS, OWN_TEXT)],
                    ["Claude's 19 cuts only", cut_plan(nodes, False)], ["Your decisions + Claude's cuts and suggestions", cut_plan(nodes, True)]],
    }
    parts = {c.strip() for _, N, *_ in data["presets"] for v in N.values() for c in str(v.get("innate", "")).split(";")} | set(R._HT_GAIN_KW)
    data["combat"] = sorted(c for c in parts if c and R.holding_combat_tags(c))   # the Combat Holdings view
    with open(os.path.join(HERE, "holding_editor", "editor.html"), encoding="utf-8") as fh:
        page = fh.read()
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    out = os.path.join(HERE, "holding_editor_boardgame.html" if BOARD_GAME else "holding_editor.html")
    if BOARD_GAME: page = page.replace("<title>Holding editor</title>", "<title>Holding editor · Board Game</title>", 1).replace("<h1>Holding editor</h1>", "<h1>Holding editor · Board Game</h1>", 1)
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(page.replace("/*DATA*/null", blob, 1))
    print(f"wrote {out} ({len(nodes)} Holdings, {len(lib)} building blocks, {len(data['reg'])} patterns)")


if __name__ == "__main__":
    main()
