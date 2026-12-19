"""px64_troops.py - Armies at the 64 px hex density (pixel_art64.py): each Retinue drawn as a body of troops, three ranks of
small figures under their weapons and a standard, not as single soldiers (designer, Dec 15 2026). Designs follow the
printed names: Levies, Warriors, Men-at-Arms, Marines, White Princes (ids Levy, Man-at-Arms, Sergeant, Marines,
Knight Templar), and the Bandits.

One figure stands for one Retinue (designer, Dec 15 2026: "a dude per retinue so it gets bigger and smaller on the map"):
the pieces here are single figures with their weapon (af:<key>:<role><shade>:<variant>) and the standard's flag
(af:<key>:flag); the board stacks them in ranks by the Army's Retinue count (63_armyform.js). On the battle screen a
Retinue is one brick of troops (bf:<key>, 26 x 26). A figure is 7 x 15; a piece is 12 x 35 with the figure at (2, 20).
"""
import random
from pixel_art64 import SH, cv, px, put, get, done, hl, vl

# heads, 7 x 6: X = hair / hood / cap colour, Y = its shade
HEAD = {
    "bare":   ["..kkk..", ".kXXYk.", ".kXhhk.", ".khhjk.", ".khhjk.", "..kkk.."],
    "nasal":  ["...k...", "..kmk..", ".kmmMk.", ".kkmkk.", ".khmjk.", "..kkk.."],
    "kettle": ["..kkk..", ".kmmMk.", "kmmmmMk", "kkhhjkk", ".khhjk.", "..kkk.."],
    "hood":   ["..kkk..", ".kXXYk.", "kXkkkYk", "kXhhjYk", "kXXjXYk", ".kkkkk."],
    "cap":    ["..kkk..", ".kXXYk.", ".kkkkk.", ".khhjk.", ".khhjk.", "..kkk.."],
    "great":  [".kykyk.", ".kyyYk.", ".kmmMk.", ".kkkkk.", ".kmmMk.", "..kMk.."],
}
# bodies, 7 x 9 (rows 6-14 of the figure): B = body colour, C = its shade
BODY = {
    "tunic":  ["kkBBCkk", "kBBBBCk", "kBBBBCk", "kBBBBCk", "kbbbbBk", ".kBBCk.", ".kbkBk.", ".kbkBk.", ".kk.kk."],
    "brig":   ["kkBBCkk", "kByByCk", "kBBBBCk", "kByByCk", "kbbybBk", ".kmmMk.", ".kmkMk.", ".kmkMk.", ".kk.kk."],
    "stripe": ["kkBBCkk", "kssssZk", "kBBBBCk", "kssssZk", "kbbbbBk", ".kBBCk.", ".kbkBk.", ".kbkBk.", ".kk.kk."],
    "surcoat": ["kkmmMkk", "kssBsZk", "ksBBBZk", "kssBsZk", "kyyyyYk", ".ksBZk.", ".kmkMk.", ".kmkMk.", ".kk.kk."],
    "mail":   ["kkmmMkk", "kmBBBMk", "kBBBBCk", "kBBBBCk", "kbbbbBk", ".kBBCk.", ".kbkBk.", ".kbkBk.", ".kk.kk."],
    "rag":    ["kkBBCkk", "kBBBBCk", "kBkBBCk", "kBBBCCk", "kddddDk", ".kBBCk.", ".kbkBk.", ".kdkdk.", ".kk.kk."],
}
# weapon heads, drawn with their bottom at the shaft's top
TIP = {
    "spear": [".k.", "kmk", "kmk", "kMk", ".k."],
    "fork":  ["k.k.k", "m.m.m", "kmmmk", "..k.."],
    "bill":  [".k..", "kmk.", "kmMk", "kmMk", ".kMk", "..k."],
    "axe":   [".kk.", "kmmk", "kmmMk", "kmmMk", ".kk.."],
    "hook":  ["kk.", "kmk", ".mk", "kmk", ".k."],
    "club":  [".kk.", "kbBk", "kbBk", "kbBk", ".kk."],
    "scythe": ["kkkk.", "kmmmk", "....k"],
    "lance": [".k.", "kmk", "kmk", "kmk", "kMk", ".k."],
}
REAR = {"p": "P", "h": "j", "s": "Z", "y": "Y", "m": "M", "b": "B", "t": "T", "c": "C", "a": "A", "u": "U", "w": "W"}

def figure(head, X, body, B):
    """one 7 x 15 figure: head type, its hair / hood colour X, body type, body colour B"""
    hd = [r.replace("X", X).replace("Y", SH.get(X, X)) for r in HEAD[head]]
    bd = [r.replace("B", B).replace("C", SH.get(B, B)).replace("D", SH.get("d", "d")) for r in BODY[body]]
    return hd + bd

def shade(rows, n=1):
    """a rear rank: every colour one step into shade"""
    out = rows
    for _ in range(n): out = ["".join(REAR.get(ch, ch) for ch in r) for r in out]
    return out

def weapon(c, x, y_hand, top, tip, dim=False):
    """a shaft from the hand up to top (1 px), its head above"""
    for y in range(top, y_hand + 1):
        if get(c, x, y) in ".": px(c, x, y, "B" if dim else "b")
        elif get(c, x, y) not in "k": px(c, x, y, "B" if dim else "b")
    t = TIP.get(tip)
    if t:
        t = shade(t) if dim else t
        put(c, t, x - len(t[0]) // 2, top - len(t))

def shield(c, x, y, kind, col, dim=False):
    S = {"round": [".kkkkk.", "kCCyCCk", "kCyyyCk", "kyyYyyk", "kCyyyCk", "kCCyCCk", ".kkkkk."],
         "heater": ["kkkkkkk", "kCCCCCk", "kCyyyCk", "kCCyCCk", ".kCCCk.", "..kCk..", "...k..."],
         "wood": [".kkkkk.", "kbbmbBk", "kbbmbBk", "kmmmmMk", "kbbmbBk", "kbbmbBk", ".kkkkk."]}[kind]
    r = [row.replace("C", col).replace("y", "y" if kind != "round" else "m").replace("Y", "M" if kind == "round" else "Y") for row in S]
    put(c, shade(r) if dim else r, x, y)

def banner(c, x, top, kind="swallow"):
    """the standard: a pole from top to the ground, its flag"""
    for y in range(top, 47): px(c, x - 1, y, "k"); px(c, x, y, "b"); px(c, x + 1, y, "k")
    px(c, x, top - 1, "y")
    F = {"swallow": ["kkkkkkkk", "kpppppPk", "kpppppPk", "kppyppPk", "kpppppPk", "kppPkpPk", "kpPk.kPk", "kkk...kk"],
         "square": ["kkkkkkk", "kppppPk", "kpyypPk", "kpyypPk", "kppppPk", "kkkkkkk"],
         "skull": ["kkkkkkkk", "kssssssk", "ksksskZk", "kssssssk", ".kssZsk.", ".ksZsZk.", "..kkkk.."],
         "pennon": ["kkkkkkkk.", "kppppppPk", "kpppPPkk.", "kPPkk....", "kk......."]}[kind]
    put(c, F, x + 1, top)

# the Retinues as their printed names describe them (ids: Levy = Levies, Man-at-Arms = Warriors, Sergeant = Men-at-Arms,
# Knight Templar = White Princes); L = how far a raised weapon's shaft stands over the head (rear rank), mid ranks 6 less
SPECS = {
    # Levies: the basic troops every player starts with - bare heads, plain tunics, farm tools and spears, a ragged line
    "army:Levy": dict(head="bare", hair=["b", "d", "y", "u", "B"], body="tunic", B=["p"],
                      weapons=["fork", "spear", "scythe", "spear", None, "fork"], L=(7, 12), loose=1, banner="square"),
    # Warriors: a warlord's band - nasal helms, mail, a wall of round shields in the owner's colour, axes
    "army:Man-at-Arms": dict(head="nasal", hair=["m"], body="mail", B=["p"], weapons=["axe", "spear", "axe"], L=(7, 12),
                             shield="round", front_w="axe", banner="swallow"),
    # Men-at-Arms: the professional army - kettle hats, riveted brigandines, a hedge of bills in step
    "army:Sergeant": dict(head="kettle", hair=["m"], body="brig", B=["p"], weapons=["bill"], L=(12, 12), banner="swallow"),
    # Marines: seafaring troops - knit caps, banded shirts, boarding hooks and spears
    "army:Marines": dict(head="cap", hair=["c", "a", "c", "e"], body="stripe", B=["p"], weapons=["hook", "spear"], L=(7, 11),
                         banner="pennon"),
    # White Princes: the holy royal order, sworn in pairs - crowned great helms, white surcoats over mail, heater shields
    # in the owner's colour, lances with pennons; stood two by two
    "army:Knight Templar": dict(head="great", hair=["m"], body="surcoat", B=["p"], weapons=["lance"], L=(13, 14),
                                shield="heater", front_w="lance", pair=1, banner="swallow"),
    # Bandits: hoods, drab and patched, clubs and axes held anyhow, the skull banner
    "map:bandit_army": dict(head="hood", hair=["u", "b", "d", "U", "B"], body="rag", B=["b", "u", "B", "U"],
                            weapons=["club", "axe", None, "spear", "club"], L=(7, 12), loose=1, banner="skull"),
}
FLAGS = {"swallow": ["kkkkkkkk", "kpppppPk", "kpppppPk", "kppyppPk", "kpppppPk", "kppPkpPk", "kpPk.kPk", "kkk...kk"],
         "square": ["kkkkkkk", "kppppPk", "kpyypPk", "kpyypPk", "kppppPk", "kkkkkkk"],
         "skull": ["kkkkkkkk", "kssssssk", "ksksskZk", "kssssssk", ".kssZsk.", ".ksZsZk.", "..kkkk.."],
         "pennon": ["kkkkkkkk.", "kppppppPk", "kpppPPkk.", "kPPkk....", "kk......."]}
PW, PH, FX, FY = 12, 35, 2, 20          # piece size, the figure's top-left inside it
V = 4                                   # variants per role

def _rows(c): return ["".join(r) for r in c]

def man(spec, v, dim, role, rnd):
    """one figure and what it carries: role w = weapon raised, m = held lower, n = none, f = front rank (shield / short)"""
    c = cv(PW, PH)
    hair = spec["hair"][v % len(spec["hair"])]
    B = spec["B"][(v * 3 + dim) % len(spec["B"])]
    fig = figure(spec["head"], hair, spec["body"], B)
    put(c, shade(fig, dim) if dim else fig, FX, FY)
    w = spec["weapons"][v % len(spec["weapons"])]
    hand = FY + 9
    lo, hi = spec["L"]
    if role == "w" and w: weapon(c, FX + 6, hand, FY - rnd.randint(lo, hi), w, dim=dim > 1)
    elif role == "m" and w: weapon(c, FX + 6, hand, FY - rnd.randint(lo, hi) + 6, w, dim=dim > 1)
    elif role == "f":
        if spec.get("shield"):
            weapon(c, FX + 6, hand, FY + 2, spec.get("front_w", w))
            shield(c, FX - 1 if spec["shield"] != "heater" else FX, FY + 7, spec["shield"], spec.get("shield_col", "p"))
        elif w: weapon(c, FX + 6, hand, FY - rnd.randint(lo, hi) + 6, w)
    return _rows(c)

def pieces():
    """af:<key>:<role><shade>:<v> figures, af:<key>:flag, and af:meta (how each Retinue stands)"""
    S, meta = {}, {}
    for key, spec in SPECS.items():
        rnd = random.Random(key)
        for role, dims in (("f", (0,)), ("w", (0, 1, 2)), ("m", (1, 2)), ("n", (1, 2))):
            for d in dims:
                for v in range(V): S["af:%s:%s%d:%d" % (key, role, d, v)] = man(spec, v, d, role, rnd)
        S["af:%s:flag" % key] = FLAGS[spec["banner"]]
        meta[key] = {"cap": 6, "loose": spec.get("loose", 0), "pair": spec.get("pair", 0), "V": V}
    meta["_"] = {"pw": PW, "ph": PH, "fx": FX, "fy": FY}
    S["af:meta"] = meta
    return S

def brick(spec, seed):
    """one Retinue on the battle screen: a packed block, three men behind four, weapons over their heads (26 x 26)"""
    rnd = random.Random(seed)
    c = cv(26, 26)
    back = [4, 10, 16] if not spec.get("pair") else [3, 9, 16]
    front = [1, 7, 13, 19] if not spec.get("pair") else [1, 7, 13, 19]
    lo, hi = spec["L"]
    for i, x in enumerate(back):
        v = i + 1
        fig = figure(spec["head"], spec["hair"][v % len(spec["hair"])], spec["body"], spec["B"][(v * 3 + 1) % len(spec["B"])])
        put(c, shade(fig, 1), x, 8)
        w = spec["weapons"][v % len(spec["weapons"])] or spec["weapons"][0] or "spear"
        weapon(c, x + 6, 17, max(len(TIP.get(w, [""])), 8 - min(2, lo // 6)), w)
    for i, x in enumerate(front):
        v = i
        fig = figure(spec["head"], spec["hair"][(v + 2) % len(spec["hair"])], spec["body"], spec["B"][(v * 3) % len(spec["B"])])
        put(c, fig, x, 11)
        if spec.get("shield"):
            weapon(c, x + 6, 20, 13, spec.get("front_w") or spec["weapons"][0])
            shield(c, x - 1 if spec["shield"] != "heater" else x, 18, spec["shield"], spec.get("shield_col", "p"))
        elif i % 2 == 1 and spec["weapons"][v % len(spec["weapons"])]:
            weapon(c, x + 6, 20, 9 + rnd.randint(0, 2), spec["weapons"][v % len(spec["weapons"])])
    return done(c)

def bricks():
    return {"bf:" + key: brick(spec, i) for i, (key, spec) in enumerate(SPECS.items())}
