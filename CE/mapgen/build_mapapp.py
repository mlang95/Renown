#!/usr/bin/env python3
"""build_mapapp.py - assemble renown-maps.html from its sources.

Three inputs are baked into one self-contained page:

    app_shell.html    markup, styles, UI wiring   (/*__GEN__*/ /*__PRESETS__*/
                                                   /*__TERRAIN__*/ placeholders)
    gen.js            the generator, JS port
    region_presets.py -> presets.js               (generated, never hand-edited)
    hexstyle.py       -> glyphs + climate palettes (/*__STYLE__*/)
    references/       -> the Atlas map style: its drawings (atlas_art.py) and the board's own
                         painter (board/js/61_atlas.js), so both draw one map alike (/*__ATLAS__*/)
    renown_data.py    -> the terrain effects table (generated)

Run it from the folder holding the mapgen files. renown_data is imported from
the PARENT folder by default, so a CE build picks up CE rules and a D6 build
picks up D6 rules without either one reaching into the other.

    python build_mapapp.py                 # -> renown-maps.html
    python build_mapapp.py --data ..       # explicit renown_data location
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = "_boardgame" if os.environ.get("RENOWN_GAME") == "boardgame" else ""   # presets.js / presets_boardgame.js


def rules_of(data_dir):
    """Setup/charter numbers the generator needs, from the located renown_data.
    Shipped in presets.js as RenownRules so gen.js (app + settlement board)
    places start zones against the live rules, not a copy."""
    sys.path.insert(0, os.path.abspath(data_dir))
    import renown_data as rd
    return {"charter_min_range": rd.CHARTER_MIN_RANGE,
            "hamlet_range": rd.HAMLET_RANGE,
            "outlaw_buffer": rd.OUTLAW_BUFFER_RANGE,
            "outlaw_start": rd.OUTLAW_COUNTRY_START,
            "start_tiers": list(rd.EMPIRE_START_TIERS),
            # Dec 15 2026: a starting Town goes on a Hill within this range of the edge; its zone must hold the Town's
            # and the Hamlet's Wards on Grassland
            "capital_edge_range": rd.CAPITAL_EDGE_RANGE,
            "town_wards": rd.SETTLEMENTS["Town"]["wards"] + getattr(rd, "CAPITAL_EXTRA_WARDS", 0),   # NEW_ECON (Dec 23 2026): the capital's extra Wards, no Hamlet
            "hamlet_wards": rd.SETTLEMENTS.get("Hamlet", {}).get("wards", 0),
            "board_sizes": rd.BOARD_SIZES,
            "board_shapes": getattr(rd, "BOARD_SHAPES", {}),   # Dec 31 2026: players -> (outline, columns, rows)
            "materials": materials_of(rd)}


# generator terrain id -> renown_data TERRAIN name
GEN_TERRAIN = {"plains": "Grassland", "forest": "Forest", "wetland": "Wetlands",
               "tundra": "Tundra", "mountain": "Mountains", "water": "Water"}


def materials_of(rd):
    """{generator terrain: [resource id, ...]} from renown_data TERRAIN "Raw Materials" (itself collected from
    each Holding's 'terrain' list), main Holding first. Resource ids are hexstyle.RESOURCES keys; a Holding with
    no badge there gets a slug id (placed and Reach-checked, drawn without a badge)."""
    import re
    sys.path.insert(0, HERE)
    import hexstyle
    rid = {v["name"]: k for k, v in hexstyle.RESOURCES.items()}
    out = {}
    for g, t in GEN_TERRAIN.items():
        names = rd.TERRAIN.get(t, {}).get("Raw Materials", []) or []
        for n in names:
            if n not in rid:
                print(f"  note: {n} has no badge in hexstyle.RESOURCES; map id {re.sub(r'[^a-z0-9]', '', n.lower())!r}")
        out[g] = [rid.get(n) or re.sub(r"[^a-z0-9]", "", n.lower()) for n in names]
    return out


def check_resources(data_dir):
    """Raw-material names/badges (hexstyle) and where the generator places them
    (gen.js RESOURCE_BY_TERRAIN) vs renown_data TERRAIN "Raw Materials".
    Reports drift; never edits anything."""
    import re
    sys.path.insert(0, os.path.abspath(data_dir))
    sys.path.insert(0, HERE)
    import renown_data as rd, hexstyle
    rule = GEN_TERRAIN
    data = {k: set(rd.TERRAIN.get(v, {}).get("Raw Materials", [])) for k, v in rule.items()}
    names = {k: v["name"] for k, v in hexstyle.RESOURCES.items()}
    out = []
    every = set().union(*data.values())
    for k, n in names.items():
        if n not in every:
            out.append(f"badge '{k}' is named {n!r}, which no TERRAIN lists")
    gen = open(os.path.join(HERE, "gen.js"), encoding="utf-8").read()
    m = re.search(r"const RESOURCE_BY_TERRAIN = \{(.*?)\};", gen, re.S)
    if m:
        for t, lst in re.findall(r"(\w+):\s*\[([^\]]*)\]", m.group(1)):
            placed = {names.get(x.strip(" '\""), x.strip(" '\"")) for x in lst.split(",") if x.strip()}
            extra, miss = placed - data.get(t, set()), data.get(t, set()) - placed
            if extra:
                out.append(f"{rule.get(t, t)}: generator places {sorted(extra)}, data doesn't list it")
            if miss:
                out.append(f"{rule.get(t, t)}: data lists {sorted(miss)}, generator never places it")
        placed_terr = set(re.findall(r"(\w+):\s*\[", m.group(1)))
        for t in rule:
            if t not in placed_terr and data[t]:
                out.append(f"{rule[t]}: data lists {sorted(data[t])}, generator never places it")
    return out


def presets_js(rules=None):
    sys.path.insert(0, HERE)
    import region_presets as rp
    out = {}
    for name in rp.names():
        q = rp.get(name)
        q["palette"] = sorted(q["palette"])
        q["buffers"] = [list(b) for b in q.get("buffers", [])]
        for f in ("band", "scatter", "massif", "perimeter", "core", "ridge"):
            q[f] = {k: [list(x) if isinstance(x, tuple) else x for x in v]
                    if isinstance(v, (list, tuple)) else v
                    for k, v in (q.get(f) or {}).items()}
        for f in ("shares", "morphology", "resource_min"):
            q[f] = q.get(f) or {}
        c = q.get("carve")
        if c:
            c = dict(c)
            for k in ("mazes", "rivers", "islands", "island_size", "islets", "gap"):
                if k in c and isinstance(c[k], tuple):
                    c[k] = list(c[k])
            q["carve"] = c
        b = q.get("border", 0)

        def conv(v):
            if isinstance(v, dict):
                return {k: (list(x) if isinstance(x, tuple) else x)
                        for k, x in v.items()}
            return list(v) if isinstance(v, tuple) else v
        q["border"] = ({k: conv(v) for k, v in b.items()}
                       if isinstance(b, dict) else conv(b))
        out[name] = q
    body = json.dumps(out, indent=1)
    return ("/* presets.js - GENERATED from region_presets.py. Do not hand-edit. */\n"
            "(function(root){root.RenownPresets=" + body + ";"
            "root.RenownRules=" + json.dumps(rules or {}) + ";})"
            "(typeof module!=='undefined'&&module.exports?module.exports:"
            "(typeof window!=='undefined'?window:globalThis));\n"), len(out)


def find_data(explicit=None):
    """Locate the renown_data.py that governs THIS build.

    Layouts differ: D6 keeps mapgen/ beside renown_data.py, while CE is
    CE/{combatv4,mapgen,lab_out} with the data a folder over. Guessing wrong is
    silent and bad — a CE app would show D6 terrain effects with nothing to
    indicate it — so this searches, reports what it found, and refuses rather
    than falling back to whatever happens to be importable.
    """
    seen = []
    for c in [explicit,
              os.path.join(HERE, ".."),               # data one folder up (CE root:
                                                      # build_all_CE copies the selected
                                                      # DIE's data here as renown_data.py)
              os.path.join(HERE, "..", "combatv4"),   # CE/{combatv4,mapgen}
              HERE,                                   # data beside the app
              os.getcwd()]:
        if not c:
            continue
        c = os.path.abspath(c)
        if c in seen:
            continue
        seen.append(c)
        if os.path.exists(os.path.join(c, "renown_data.py")):
            return c
    raise SystemExit(
        "build_mapapp: renown_data.py not found. Looked in:\n  "
        + "\n  ".join(seen)
        + "\nPass --data <folder> if it lives somewhere else.")


def terrain_ref(data_dir):
    """Terrain effects, read from the located renown_data.py. Stamped with the
    folder it came from so a mis-sourced table is visible in the app."""
    sys.path.insert(0, os.path.abspath(data_dir))
    import renown_data as rd
    # names as players read them (NAME_DISPLAY: Tundra prints Barrens), keys included - the app looks rows up by them
    disp = getattr(rd, "display_text", None)
    shown = (lambda v: json.loads(disp(json.dumps(v)))) if disp else (lambda v: v)
    return {
        "terrain": shown(rd.TERRAIN),
        "tactical": shown(rd.TACTICAL_TERRAIN),
        "tactical_global": shown(list(getattr(rd, "TACTICAL_GLOBAL", []))),
        "movement": getattr(rd, "MOVEMENT_MODIFIERS", {}),
        "version": str(getattr(rd, "VERSION", "?")), "note": str(getattr(rd, "DRAFT_NOTE", "")),
        "source": os.path.basename(os.path.abspath(data_dir)),
    }


def sprite_props():
    """Pixel terrain props from sprites.py (CE root): the prop: sprites, their
    SCATTER recipe per terrain and the scene palette - the art the settlement
    board's map draws. None if sprites.py is not found (app falls back to glyphs)."""
    import importlib.util
    for d in (os.path.join(HERE, ".."), HERE):
        p = os.path.join(d, "sprites.py")
        if not os.path.isfile(p):
            continue
        spec = importlib.util.spec_from_file_location("renown_sprites", p)
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        return {"scatter": dict(getattr(mod, "SCATTER", {})),
                "S": {k: v for k, v in mod.SPRITES.items() if k.startswith("prop:")},
                "P": mod.PALETTES.get("scene", {})}
    print("  (sprites.py not found - map app draws glyphs, not pixel props)")
    return None


def atlas_js():
    """The Atlas map style (Dec 31 2026, designer: an option on the wiki too) as a JS value {fill, base}, or null.
    base() is atlasBase itself, cut out of the settlement board's 61_atlas.js; the drawings come from atlas_art.py."""
    import re
    refs = os.path.join(HERE, "..", "references")
    js = os.path.join(refs, "board", "js", "61_atlas.js")
    if not (os.path.isfile(js) and os.path.isfile(os.path.join(refs, "atlas_art.py"))):
        print("  (references/atlas_art.py or board/js/61_atlas.js not found - map app has no Atlas style)")
        return "null"
    src = open(js, encoding="utf-8").read()
    hexf = re.search(r"^function atlHex\(.*$", src, re.M)
    base = re.search(r"^function atlasBase\(.*?^  return \{defs:A\.defs,base\};\}", src, re.M | re.S)
    if not (hexf and base):
        raise SystemExit("build_mapapp: atlHex / atlasBase not found in 61_atlas.js - update atlas_js()")
    sys.path.append(os.path.abspath(refs))
    import atlas_art
    art = json.dumps({"defs": atlas_art.defs(), "fill": atlas_art.FILL}, separators=(",", ":"))
    return ("(() => { const DATA = {atlas: " + art + "}, resShown = () => false;\n"
            + hexf.group(0) + "\n" + base.group(0) + "\nreturn {fill: DATA.atlas.fill, base: atlasBase}; })()")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=None,
                    help="folder containing renown_data.py "
                         "(default: search .., ../combatv4, then this folder)")
    ap.add_argument("--out", default=os.path.join(HERE, f"renown-maps{GAME}.html"))
    a = ap.parse_args()

    shell = open(os.path.join(HERE, "app_shell.html"), encoding="utf-8").read()
    gen = open(os.path.join(HERE, "gen.js"), encoding="utf-8").read()
    data_dir = find_data(a.data)
    rules = rules_of(data_dir)
    pjs, npre = presets_js(rules)
    open(os.path.join(HERE, f"presets{GAME}.js"), "w", encoding="utf-8").write(pjs)
    ref = terrain_ref(data_dir)
    for w in check_resources(data_dir):
        print("  raw materials:", w)

    sys.path.insert(0, HERE)
    import hexstyle
    style = json.dumps(hexstyle.export(), separators=(",", ":"))
    spr = json.dumps(sprite_props(), separators=(",", ":"))
    for token in ("/*__GEN__*/", "/*__PRESETS__*/", "/*__TERRAIN__*/", "/*__STYLE__*/", "/*__SPRITES__*/", "/*__ATLAS__*/"):
        if token not in shell:
            raise SystemExit(f"app_shell.html is missing {token}")
    html = (shell.replace("/*__TERRAIN__*/", json.dumps(ref, separators=(",", ":")))
                 .replace("/*__STYLE__*/", style)
                 .replace("/*__SPRITES__*/", spr)
                 .replace("/*__ATLAS__*/", atlas_js())
                 .replace("/*__GEN__*/", gen)
                 .replace("/*__PRESETS__*/", pjs))
    open(a.out, "w", encoding="utf-8").write(html)
    print(f"  map app -> {os.path.relpath(a.out, HERE)}  "
          f"({len(html)//1024} KB, {npre} presets, "
          f"terrain from {ref['source']}/renown_data.py v{ref['version']})")


if __name__ == "__main__":
    main()