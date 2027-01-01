"""region_presets.py — regional map-generation presets for Renown.

A preset describes HOW a region of the world generates, not what is on it.
The default generator (mapgen.generate) is additive: blank plains, stamp
biomes, stop at a plains target. A preset may instead be a MATRIX: the board
fills with a substrate terrain and plains are CARVED out of it.

Schema
------
substrate    terrain the board fills with before anything else.
             "plains" -> additive preset (default behaviour).
             anything else -> matrix preset (carve routes/clearings).
palette      set of terrains permitted to appear AT ALL. Anything outside the
             palette is never stamped and is stripped from resource logic.
             Closing the palette is what makes a region read as itself.
shares       {terrain: fraction-of-board} targets for non-substrate terrain.
middle       {terrain: fraction} what the inside of the region's pentagon / hexagon
             is made of (gen.js fillMiddle); the rest is Grassland. Left out =
             shares. Set from what the region's rectangle looks like, so every
             shape keeps the region's character.
morphology   {terrain: "blob"|"band"|"scatter"|"fringe"|"core"|...} shaper per terrain.
buffers      list of terrain PAIRS that must stay one plains hex apart.
             Replaces mapgen's global all-biomes-buffer rule.
band         {terrain: (edge, thickness_frac, jitter)} for "band" morphology.
             edge in ("n","s","e","w").
scatter      {terrain: (count, size_lo, size_hi, min_sep)} for "scatter".
ridge        {terrain: (count, length_lo, length_hi)} for "ridge": straight
             lines along the longest free run (an island's length).
core         {terrain: (count, size_lo, size_hi, radius_frac, min_sep)} for
             "core": small blobs seeded within radius_frac of the board centre.
border       width in hexes of the water rim. 0 = landlocked.
carve        matrix presets only:
               routes           number of corridors linking clearings
               width            corridor width in hexes
               clearing_radius  radius of the pocket cleared per settlement
               connect          "spanning" (MST-ish) or "ring"
require_hill whether the >=1 Hill invariant is enforced (see the TERRAIN /
             RULES chartering drift; left toggleable on purpose).
resource_min per-preset overrides to mapgen.RESOURCE_MIN. A closed palette can
             make a raw material genuinely unavailable — that is intended.
climate      key into hexstyle.CLIMATES - the region's colour set. Glyphs
             (what a terrain IS) never change; climate only shifts colour.
             Consumed by build_board and the map app, not by mapgen.
"""
from __future__ import annotations

# terrain keys used by the generator (mapgen vocabulary, not renown_data's)
ALL = ("plains", "forest", "wetland", "tundra", "mountain", "water")


def preset(**kw):
    base = dict(
        name="", substrate="plains", palette=set(ALL), shares={},
        morphology={}, buffers=[], band={}, scatter={}, border=0,
        carve=None, structure=None,
        require_hill=True, resource_min={}, climate="temperate", notes="",
    )
    base.update(kw)
    return base


PRESETS = {

    # ── additive: the existing generator, expressed as a preset ─────────────
    "Default": preset(
        name="Default",
        middle={"forest": 0.22, "wetland": 0.22, "tundra": 0.12, "mountain": 0.12},
        climate="temperate",
        substrate="plains",
        shares={"forest": 0.18, "wetland": 0.18, "tundra": 0.08, "mountain": 0.08},
        morphology={"forest": "blob", "wetland": "blob", "tundra": "blob",
                    "mountain": "band"},
        buffers=[("forest", "wetland"), ("forest", "tundra"),
                 ("wetland", "tundra")],
        border={"n": 0, "s": 0, "e": {"width": (0, 1), "span": (.3, .7)}, "w": {"width": (0, 1), "span": (.3, .7)}},
        notes="Terrain stays out of the way. Baseline.",
    ),

    # ── matrix: forest substrate, plains carved as narrow passages ──────────
    "Dreadwood": preset(
        name="Dreadwood",
        climate="lush",
        substrate="forest",
        palette={"forest", "plains", "wetland", "water"},
        shares={"wetland": 0.10, "water": 0.03},
        morphology={"wetland": "blob", "water": "core"},
        core={"water": (5, 2, 4, 0.6, 5)},   # a few small lakes, centre-ish
        buffers=[],                      # forest touches everything here
        border={"n": 0, "s": 0, "w": {"width": 1, "span": (.3, .6)}, "e": 0},
        carve=dict(routes=0, width=1, clearing_radius=1, temp=0.9,
                   mazes=(1, 2), maze_temp=1.1, junction_p=0.5,
                   connect="spanning"),
        structure=dict(dendritic=dict(depth=2, branches=(2, 2),
                                      trunk=(5, 9), decay=0.6)),
        require_hill=False,
        resource_min={"quarry": 0, "salt": 0, "mine": 0, "arable": 1},
        notes=("Ithiss heartland. Woodland matrix; settlements sit in clearings "
               "linked by narrow grass passages. No tundra, no mountain: "
               "quarry/salt/mine are unavailable by design. Lanes branch and "
               "dead-end rather than joining up, so a limb is a commitment "
               "and a defender has ground that cannot be flanked through."),
    ),

    # ── matrix: mountain substrate, slot-canyon corridors ───────────────────
    "Crag Pass": preset(
        name="Crag Pass",
        climate="uplands",
        substrate="mountain",
        palette={"mountain", "plains", "forest", "water"},
        shares={"forest": 0.14},
        morphology={"forest": "blob"},
        buffers=[],
        border=0,
        carve=dict(routes=0, width=1, clearing_radius=1, temp=1.3,
                   mazes=(2, 3), maze_temp=1.3, junction_p=0.6,
                   connect="spanning"),
        require_hill=False,
        resource_min={"salt": 0, "arable": 1, "forestry": 1, "apiary": 0,
                      "quarry": 1, "mine": 2},
        notes=("Labyrinth. Everything is impassable except the carved network. "
               "Chokepoint warfare; movement is the whole game."),
    ),

    # ── matrix: wetland substrate ───────────────────────────────────────────
    "Shallow Mire": preset(
        name="Shallow Mire",
        climate="mire",
        substrate="wetland",
        palette={"wetland", "plains", "forest", "water"},
        shares={"forest": 0.12},
        morphology={"forest": "blob"},
        buffers=[],
        border={"n": {"width": (1, 2), "span": (.4, .8)}, "s": {"width": (1, 2), "span": (.4, .8)}, "w": {"width": (0, 2), "span": (.3, .7)}, "e": {"width": (0, 2), "span": (.3, .7)}},
        carve=dict(routes=3, width=1, clearing_radius=1, temp=0.7, connect="spanning"),
        require_hill=False,
        resource_min={"quarry": 0, "salt": 0, "mine": 0, "arable": 1},
        notes=("Shassolin territory. Mire everywhere: Unwieldy, Immune Steady, "
               "-1 Save is the default battle condition. No tundra."),
    ),

    # ── interleaved cold: tundra bulk, forest bands, mountain wall ──────────
    "Fair Whitewood": preset(
        name="Fair Whitewood",
        climate="frozen",
        substrate="tundra",
        palette={"tundra", "forest", "mountain", "plains", "water"},
        shares={"forest": 0.24, "mountain": 0.16},
        morphology={"forest": "blob", "mountain": "band"},
        band={"mountain": ("w", 0.16, 0.4, (0.35, 0.6))},
        buffers=[],                      # tundra and forest interleave freely
        border={"n": {"width": (0, 1), "span": (.3, .6)}, "s": {"width": (0, 1), "span": (.3, .6)}, "w": 0, "e": 0},
        carve=dict(routes=2, width=1, clearing_radius=1, temp=0.8, connect="spanning"),
        require_hill=False,
        resource_min={"arable": 1, "apiary": 0, "quarry": 3, "salt": 2},
        notes=("Madekite. Wintery forested mountain pass. Ridges run part-way "
               "down the map rather than sealing it, so the passes are between "
               "the ranges instead of through them. Strained is the default "
               "condition; quarry-rich, arable-poor."),
    ),

    # ── scatter: open ground broken by isolated peaks ───────────────────────
    "Bleak Highlands": preset(
        name="Bleak Highlands",
        middle={"mountain": 0.32, "tundra": 0.13, "wetland": 0.07},
        climate="wastes",
        substrate="plains",
        palette={"plains", "mountain", "tundra", "water", "wetland"},
        shares={"mountain": 0.30, "tundra": 0.10, "wetland": 0.05},
        morphology={"mountain": "scatter", "tundra": "blob", "wetland": "perimeter"},
        scatter={"mountain": (110, 1, 3, 3, 0.7, 5, 0.3)},
        # Nov 27 2026 (Matt): ~5% Wetlands in short strips near the edges (Peat Bog, Men-at-Arms / Marines chains had no
        # Wetlands here); count, length, width, depth-from-edge band
        perimeter={"wetland": (16, (10, 18), (1, 2), (1, 3))},
        # n, size_lo, size_hi, min_sep, chain, chain_range, widen
        buffers=[],
        border={"n": 0, "s": 0, "e": {"width": (0, 1), "span": (.2, .5)}, "w": 0},
        require_hill=True,
        resource_min={"forestry": 0, "apiary": 0, "mine": 1},
        notes=("Herding clans under a chief — the line Vogen reached in 1136 "
               "and got no further. Broken country rather than a wall: peaks "
               "stand alone or join in short ridges, occasionally two hexes "
               "thick. Every route exists and none is fast, so an army bleeds "
               "tempo everywhere instead of being stopped in one pass. No "
               "forest, so forestry is unavailable."),
    ),

    # ── two-tone arid: tundra badlands over grassland ───────────────────────
    "Draggath Wastes": preset(
        name="Draggath Wastes",
        middle={"tundra": 0.47, "mountain": 0.15},
        climate="wastes",
        substrate="plains",
        palette={"plains", "tundra", "mountain", "water"},
        shares={"tundra": 0.42, "mountain": 0.12},
        morphology={"tundra": "blob", "mountain": "scatter"},
        scatter={"mountain": (55, 1, 3, 3)},
        carve=dict(rivers=(1, 2), river_temp=1.0),
        buffers=[],
        border={"n": 0, "s": 0, "w": {"width": (0, 1), "span": (.2, .5)}, "e": 0},
        require_hill=True,
        resource_min={"forestry": 0, "apiary": 0},
        notes=("Badlands. Barrens painted as salted earth. Strained everywhere; "
               "arable is scarce and contested — recursive scarcity."),
    ),

    # ── near-pure grassland ────────────────────────────────────────────────
    "Wheat Fields": preset(
        name="Wheat Fields",
        middle={"forest": 0.36, "wetland": 0.05},
        climate="olive",
        substrate="plains",
        palette={"plains", "forest", "water", "wetland"},
        shares={"forest": 0.22, "wetland": 0.04},
        morphology={"forest": "scatter", "wetland": "blob"},
        scatter={"forest": (120, 1, 3, 2)},
        carve=dict(rivers=(1, 2), river_temp=1.0),
        buffers=[],
        border={"n": 0, "s": 0, "e": {"width": (0, 1), "span": (.2, .5)}, "w": {"width": (0, 1), "span": (.2, .5)}},
        require_hill=True,
        resource_min={"quarry": 0, "salt": 0, "mine": 0, "forestry": 1},
        notes=("Proving ground. Open field: ranged +1 Strike almost everywhere, "
               "Hills decide initiative. Never paved."),
    ),

    # ── forest bulk, resource-rich ─────────────────────────────────────────
    "Scarlet Forest": preset(
        name="Scarlet Forest",
        climate="scarlet",
        substrate="forest",
        palette={"forest", "plains", "mountain", "water", "wetland"},
        shares={"mountain": 0.08, "wetland": 0.05},
        morphology={"mountain": "band", "wetland": "blob"},
        buffers=[],
        border={"n": 0, "s": 0, "w": {"width": 1, "span": (.3, .7)}, "e": 0},
        carve=dict(routes=1, width=1, clearing_radius=1, temp=0.8,
                   mazes=(2, 3), maze_temp=1.1, junction_p=0.5,
                   rivers=(1, 2), river_temp=1.0,
                   connect="spanning"),
        require_hill=False,
        resource_min={"forestry": 6, "salt": 0, "quarry": 1, "arable": 2},
        notes=("Best wood in the world. Woodland matrix but wider passages "
               "than Dreadwood; forestry saturated."),
    ),

    # ── enclosed pocket of tillable land ───────────────────────────────────
    "Glen of Pravak": preset(
        name="Glen of Pravak",
        middle={"mountain": 0.20, "forest": 0.19, "tundra": 0.06},
        climate="wastes",
        substrate="plains",
        palette={"plains", "mountain", "tundra", "forest", "water"},
        shares={"mountain": 0.18, "tundra": 0.10, "forest": 0.14},
        morphology={"mountain": "scatter", "tundra": "blob", "forest": "scatter"},
        scatter={"forest": (60, 1, 2, 2), "mountain": (10, 1, 3, 4)},
        structure=dict(ring=dict(terrain="mountain", radius=9,
                                 thickness=3, gaps=3)),
        buffers=[],
        border=0,
        require_hill=True,
        resource_min={"salt": 0, "forestry": 1},
        notes=("A glen ringed by rock - the one piece of tillable land left, "
               "and the middle of the map is the thing worth taking rather "
               "than the thing in the way. Three passes through the ring, so "
               "every approach is known ground and can be watched."),
    ),

    # ── two parallel ranges with a held gap ────────────────────────────────
    "Hermit's Row": preset(
        name="Hermit's Row",
        middle={"mountain": 0.42, "tundra": 0.11},
        climate="steppe",
        substrate="plains",
        palette={"plains", "mountain", "tundra", "water"},
        shares={"mountain": 0.24, "tundra": 0.12},
        morphology={"mountain": "band", "tundra": "blob"},
        band={"mountain": ("w", 0.10, 0.5)},
        buffers=[],
        border={"n": 0, "s": 0, "e": {"width": (0, 1), "span": (.2, .5)}, "w": 0},
        require_hill=True,
        resource_min={"forestry": 0, "apiary": 0},
        notes=("A narrow pair of ranges. Two walls, one contested narrows "
               "between them."),
    ),
    # ── Piety heartland: settled, open, cut by a river ─────────────────────
    "Lenaveron": preset(
        name="Lenaveron",
        middle={"mountain": 0.18, "tundra": 0.11, "wetland": 0.08, "forest": 0.10},
        climate="frozen",
        substrate="plains",
        palette={"plains", "tundra", "mountain", "water", "forest", "wetland"},
        shares={"tundra": 0.12, "mountain": 0.10, "wetland": 0.03},
        morphology={"tundra": "blob", "mountain": "perimeter", "wetland": "core"},
        core={"wetland": (3, 6, 10, 0.45, 5)},   # a small peat bog in the centre
        # count, length, width, depth-from-edge band
        perimeter={"mountain": (7, (14, 26), (1, 2), (1, 6))},
        carve=dict(rivers=(1, 2), river_temp=1.0),
        structure=dict(compartments=dict(
            cells=7, gate=(1, 1), site_inset=5, water_seam_p=0.15,
            mountain_run=(6, 12), forest_run=(3, 5), forest_thick=0.75,
            wall={"mountain": 0.45, "forest": 0.55},
            keep=["wetland"])),          # walls route around the central peat bog
        buffers=[],
        border={"n": 0, "s": 0, "e": {"width": (1, 2), "span": (.5, .9)}, "w": 0},
        require_hill=True,
        resource_min={"forestry": 1},
        notes=("Papacy heartland. Open and buildable in the middle — Piety "
               "wants Public Order, not chokepoints — with long thin ranges "
               "running along the margins. Ridges and rivers close the "
               "interior into walled compartments with one gate each - a "
               "Piety region should be held by knowing the ground, not by "
               "meeting in the open. Forest belongs to the walls rather than "
               "being scattered loose across the fields."),
    ),

    # ── unbroken sacred forest; almost no carving ──────────────────────────
    "Lost Woods": preset(
        name="Lost Woods",
        climate="deepwood",
        substrate="forest",
        palette={"forest", "plains", "wetland", "water"},
        shares={"wetland": 0.06},
        morphology={"wetland": "blob"},
        buffers=[],
        border={"n": 0, "s": 0, "w": {"width": (1, 2), "span": (.5, .9)}, "e": 0},
        carve=dict(routes=0, width=1, clearing_radius=1, temp=0.6,
                   mazes=(1, 2), maze_temp=0.9, junction_p=0.7,
                   rivers=(3, 4), river_temp=1.0,
                   connect="spanning"),
        require_hill=False,
        resource_min={"quarry": 0, "salt": 0, "mine": 0, "arable": 1},
        notes=("The only land untouched by the Great Fracture. Denser than "
               "Dreadwood and barely carved: one or two passages, everything "
               "else is wood. Defender Seizes the Initiative almost always."),
    ),

    # ── smallest landmass for the size of the culture on it ────────────────
    "Drakenheart": preset(
        name="Drakenheart",
        middle={"mountain": 0.27, "forest": 0.14, "tundra": 0.08},
        climate="steppe",
        substrate="plains",
        palette={"plains", "water", "mountain", "forest", "tundra"},
        shares={"water": 0.22, "mountain": 0.22, "forest": 0.08, "tundra": 0.06},
        morphology={"water": "channels", "mountain": "scatter",
                    "forest": "scatter", "tundra": "blob"},
        scatter={"mountain": (70, 1, 4, 3), "forest": (35, 1, 2, 2)},
        band={"water": ("e", 0.0, 0.6)},
        buffers=[],
        border={"n": {"width": (1, 2), "span": (.6, 1.)}, "s": {"width": (1, 2), "span": (.6, 1.)}, "w": {"width": (1, 2), "span": (.5, 1.)}, "e": {"width": (1, 2), "span": (.5, 1.)}},
        require_hill=True,
        resource_min={"mine": 3, "salt": 0},
        notes=("Drakteni seat. Land is the scarce resource and the engine of "
               "everything they do — heavily channelled, mine-rich. Straits "
               "stay one hex so expansion is possible without a Shipyard, "
               "but every crossing ends your Move."),
    ),

    # ── shoals: shared water, land in fragments ────────────────────────────
    "Marrow Shoals": preset(
        name="Marrow Shoals",
        climate="warm",
        substrate="water",
        palette={"water", "plains", "wetland", "forest"},
        shares={"wetland": 0.10, "forest": 0.06},
        morphology={"wetland": "blob", "forest": "scatter"},
        scatter={"forest": (25, 1, 2, 2)},
        buffers=[],
        border=0,
        sea_crossing="shipyard",
        carve=dict(islands=(6, 6), island_size=(44, 58), islets=(16, 4),
                   land_target=0.48, gap=(2, 3)),
        require_hill=False,
        resource_min={"mine": 0, "quarry": 0, "salt": 0, "arable": 2,
                      "forestry": 2},
        notes=("A true archipelago — one small isle per player plus scattered "
               "islets to expand onto. Deep water between them: you reach "
               "anyone else only once a Shipyard is mastered. Land is the "
               "scarcest thing on the board."),
    ),

    # ── the centre: balanced, wooded, one lake ─────────────────────────────
    "Vaelohk": preset(
        name="Vaelohk",
        middle={"forest": 0.32, "mountain": 0.07, "tundra": 0.08},
        climate="temperate",
        substrate="plains",
        palette={"plains", "forest", "water", "mountain", "tundra"},
        shares={"forest": 0.34, "mountain": 0.06, "water": 0.04, "tundra": 0.05},
        morphology={"forest": "blob", "mountain": "scatter",
                    "water": "blob", "tundra": "blob"},
        scatter={"mountain": (22, 1, 2, 4)},
        carve=dict(rivers=(2, 3), river_temp=1.0),
        structure=dict(radial=dict(hub_radius=2, width=1, temp=0.45)),
        buffers=[("forest", "tundra")],
        border={"n": {"width": (1, 2), "span": (.7, 1.)}, "s": {"width": (1, 2), "span": (.7, 1.)}, "w": {"width": (1, 2), "span": (.7, 1.)}, "e": {"width": (1, 2), "span": (.7, 1.)}},
        require_hill=True,
        notes=("The centre island and the world's name. Deliberately the most "
               "even preset — no dominant terrain, everything available. The "
               "Sullen Lake is the one inland water body. One lane runs from "
               "every region to the centre island's heart, so the middle is "
               "what everyone is equidistant from and committed toward - the "
               "question is when to march down your spoke, not which way."),
    ),

    # ── castle in the mountains, heath below ───────────────────────────────
    "Blighthold": preset(
        name="Blighthold",
        middle={"mountain": 0.28, "tundra": 0.12, "forest": 0.13},
        climate="heath",
        substrate="plains",
        palette={"plains", "mountain", "tundra", "forest", "water"},
        shares={"mountain": 0.20, "tundra": 0.12, "forest": 0.10},
        morphology={"mountain": "massif", "tundra": "blob", "forest": "scatter"},
        # count, size_lo, size_hi, min_sep, max bbox, centre keepout
        massif={"mountain": (12, 10, 16, 6, 4, 6)},
        scatter={"forest": (35, 1, 2, 2)},
        buffers=[],
        border={"n": 0, "s": 0, "w": 0, "e": {"width": (0, 1), "span": (.2, .5)}},
        require_hill=True,
        resource_min={"mine": 4, "quarry": 3},
        notes=("The heath they grew crops through the Blight. A handful of "
               "chunky massifs set away from the centre — high ground that "
               "frames the worked land instead of cutting it in half."),
    ),

    # ── mountain bulk ──────────────────────────────────────────────────────
    "Coloured Mountains": preset(
        name="Coloured Mountains",
        climate="uplands",
        substrate="mountain",
        palette={"mountain", "plains", "tundra", "forest", "water"},
        shares={"tundra": 0.16, "forest": 0.14},
        morphology={"tundra": "blob", "forest": "scatter"},
        scatter={"forest": (45, 1, 3, 2)},
        buffers=[],
        border={"n": 0, "s": 0, "w": {"width": (0, 1), "span": (.2, .5)}, "e": 0},
        carve=dict(routes=2, width=1, clearing_radius=1, temp=0.9,
                   mazes=(2, 3), maze_temp=1.1, junction_p=0.4,
                   connect="spanning"),
        require_hill=False,
        resource_min={"mine": 5, "quarry": 4, "arable": 1, "salt": 1},
        notes=("The ancient continent. Wider valleys than Crag Pass — this is "
               "where a people farmed, not a labyrinth."),
    ),

    # ── frozen south-east, abandoned institutions ──────────────────────────
    "Tombs of the Old Gods": preset(
        name="Tombs of the Old Gods",
        climate="frozen",
        substrate="tundra",
        palette={"tundra", "plains", "mountain", "water", "forest"},
        shares={"mountain": 0.12, "plains": 0.0, "forest": 0.06},
        morphology={"mountain": "scatter", "forest": "scatter"},
        # fewer, bigger seeds, chained into short runs: clumps, not confetti
        scatter={"mountain": (16, 3, 6, 4, 0.6, 5, 0.3), "forest": (10, 3, 6, 3, 0.5, 4, 0.3)},
        buffers=[],
        border={"n": 0, "s": 0, "e": {"width": (0, 1), "span": (.3, .6)}, "w": 0},
        carve=dict(routes=4, width=1, clearing_radius=1, temp=0.8,
                   mazes=(3, 4), maze_temp=1.1, junction_p=0.4,
                   connect="spanning"),
        require_hill=False,
        resource_min={"arable": 1, "forestry": 1, "quarry": 4, "salt": 3},
        notes=("Frozen tundra the Lenavorites abandoned. Strained is the "
               "default state; quarry and salt are abundant, food is not."),
    ),

    # ── two shores of the Sea of Damnation, a sheltered harbour and a lone isle ──
    "Wharf of St. Brannoch": preset(
        name="Wharf of St. Brannoch",
        climate="deepwood",
        substrate="plains",
        palette={"plains", "forest", "tundra", "mountain", "water", "wetland"},
        shares={"forest": 0.12, "mountain": 0.06, "wetland": 0.02},
        morphology={"forest": "blob", "mountain": "scatter", "wetland": "blob"},
        scatter={"mountain": (20, 1, 2, 4)},
        buffers=[],
        border={"n": 0, "s": 0, "w": 0, "e": {"width": (0, 1), "span": (.2, .4)}},
        border_mirror="none",            # the two shores are different places on purpose
        sea_crossing="shipyard",
        structure=dict(gulf=dict(
            edge="w", reach=(0.84, 0.90), width=(7, 8), centre=(0.44, 0.50),
            shores={"n": ("tundra", (1, 4), 0.55), "s": ("forest", (2, 5), 0.6)},
            head=("tundra", 0.8),
            harbour=dict(at=(0.40, 0.62), radius=(2, 2), depth=(2, 3), quay="plains", arms="forest", p=0.5),
            isle=dict(at=(0.12, 0.30), size=(7, 10), cliff="mountain", quarry=True, p=0.5),
            islets=(2, 3), islet_size=(1, 3))),
        require_hill=True,
        resource_min={"quarry": 2, "forestry": 2},
        notes=("The Sarkopekt war-market: a U of sea between two shores, closed by one "
               "narrow land bridge. The Sea of Damnation runs in from the west almost to "
               "the east edge; the shores meet only across the barrens at its head "
               "(Dead Waters), so every march between them funnels through the bridge "
               "or waits on a Shipyard. North: the Bluffs of Vorghast, barren and "
               "peaked. South: a forested coast. Some boards add the Wharf of St. "
               "Brannoch, a basin with a quay ring and one narrow mouth between wooded "
               "arms, or the Ivory Isle out in the sea: Karalius's citadel island with "
               "a buildable middle and a quarried cliff."),
    ),

    # ── twelve islands ─────────────────────────────────────────────────────
    "The Twelfth Reach": preset(
        name="The Twelfth Reach",
        climate="temperate",
        substrate="water",
        palette={"water", "plains", "forest", "wetland", "tundra", "mountain"},
        shares={"forest": 0.14, "wetland": 0.06, "tundra": 0.04, "mountain": 0.02},
        morphology={"forest": "blob", "wetland": "blob", "tundra": "blob",
                    "mountain": "ridge"},
        ridge={"mountain": (1, 6, 10)},      # one short range in a line, along an island
        buffers=[],
        border=0,
        sea_crossing="shipyard",
        carve=dict(islands=(3, 4), island_size=(95, 130), islets=(5, 9),
                   land_target=0.58, gap=(2, 5)),
        require_hill=True,
        resource_min={"mine": 0, "quarry": 0, "salt": 0},
        notes=("Two to four substantial islands rather than a scatter — a "
               "diaspora zone, not a reef. Players share an island with a "
               "neighbour and must cross open water to reach the rest."),
    ),
}


def get(name):
    if name not in PRESETS:
        raise KeyError(f"unknown preset {name!r}; have {sorted(PRESETS)}")
    return dict(PRESETS[name])


def names():
    return sorted(PRESETS)