"""pixel_hex.py - Pixel map style: Settlements drawn at 64 px that fill their hex (designer, Dec 15 2026).

The same plan as the Atlas style (atlas_art.hex_settlement): walls on the hex edge (a dashed owner line when none),
one place per Infrastructure line where a new tier replaces the one before, places left bare until built, houses only
on ground no line claims, Village fields and windmill, Town manor, City guild hall, Metropolis palace, Hamlet = three
cottages and fields. Art only: no rule reads it.

Char rows in the sprites.py palette keys (o/O ground, v/V paving, i/I thatch are sprites.py keys too); 'p' / 'P' = the
owner's colour. build(spr, ns) -> SPR.hx for the board (62_pixhex.js puts each Settlement together from what is built):
    L      layers drawn on the whole 64 x 56 hex canvas: {key: [x0, y0, rows]}  (cropped)
    S      pieces: {key: rows}
    centre {tier: [sortY, key, x0, y0]}; houses {tier: [cap 0, cap 1] x 3 variants of [[sortY, key, x0, y0], ...]}
    piece  {Infrastructure data key: [items]} (+ alt for the Town Square's well when a fountain shares the plaza)
    slot / keys / iline / fountain / nofountain as in DATA.atlas.hs
"""
import math, random
import atlas_art as A

W, H = 64, 56                       # flat-top hex, 64 px vertex to vertex
CX, CY = 32.0, 28.0
RH = 32.0                           # hex radius, px
U = RH / A.HX                       # Atlas units -> px (the same plan, in pixels)
RW = A.HW * U                       # the wall line
SH = {}                             # material -> shade (sprites.SHADE + owner / ground / paving / thatch), set by build()


# ---------------------------------------------------------------- kit
def cv(w, h): return [list("." * w) for _ in range(h)]
def rows(c): return ["".join(r) for r in c]
def px(c, x, y, ch):
    if 0 <= y < len(c) and 0 <= x < len(c[0]): c[y][x] = ch
def put(c, r, x, y):
    for j, row in enumerate(r):
        for i, ch in enumerate(row):
            if ch != ".": px(c, x + i, y + j, ch)
def blk(c, x, y, w, h, fill):
    """outlined block lit from the upper left: the right column and the row under the top in shade; stone gets courses"""
    for j in range(h):
        for i in range(w):
            ch = "k" if i in (0, w - 1) or j in (0, h - 1) else (SH.get(fill, fill) if i == w - 2 or j == 1 else fill)
            if fill == "t" and ch == "t" and j % 3 == 0 and (i + j // 3 * 2) % 4 == 0: ch = "T"
            px(c, x + i, y + j, ch)
def gab(c, cx, y, half, fill):
    """gable: apex (cx, y), one px wider each row; right slope in shade"""
    for i in range(half + 1):
        for x in range(cx - i, cx + i + 1):
            px(c, x, y + i, "k" if x in (cx - i, cx + i) or i == half else (SH.get(fill, fill) if x > cx else fill))
def hip(c, x, y, w, h, fill):
    """hipped roof w wide at the eave, h rows; the ends slope in one px a row"""
    for j in range(h):
        a, b = x + (h - 1 - j), x + w - 1 - (h - 1 - j)
        for xx in range(a, b + 1):
            e = xx in (a, b) or j in (0, h - 1)
            px(c, xx, y + j, "k" if e else (SH.get(fill, fill) if xx >= b - 1 or j == h - 2 else fill))
def win(c, x, y, h=2):
    for j in range(h): px(c, x, y + j, "y" if j < h - 1 else "Y")
def cren(c, x, y, w):
    for i in range(w): px(c, x + i, y, "k" if i % 2 == 0 else "."); px(c, x + i, y + 1, "k")
def flag(c, x, y, h=4):
    for j in range(h): px(c, x, y + j, "k")
    put(c, ["pp", "pP"], x + 1, y)
def dome(c, cx, cy, r, fill):
    """the upper half of a disc, outlined, its lower right in shade"""
    for y in range(int(cy - r - 1), int(cy) + 1):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            d = math.hypot(x + .5 - cx, y + .5 - cy)
            if d > r or y + .5 > cy: continue
            px(c, x, y, "k" if d > r - 1 else (SH.get(fill, fill) if (x - cx) + (y - cy) > r * .3 else fill))


# ---------------------------------------------------------------- houses and fields (X = roof, Y = its shade)
HOUSE = {"g": ["...k...", "..kXk..", ".kXXYk.", "kXXXXYk", "kkkkkkk", "kwyWdWk", "kwwWdWk", "kkkkkkk"],     # gable end on
         "c": [".....u.", ".kkkkuk", "kXXXXYk", "kXXXYYk", "kkkkkkk", "kwywwWk", "kwwwdWk", "kkkkkkk"],     # hipped, chimney
         "t": ["..k..", ".kXk.", "kXXYk", "kkkkk", "kwyWk", "kwwWk", "kwyWk", "kwwWk", "kwdWk", "kkkkk"],    # townhouse
         "h": [".kkkk.", "kXXXYk", "kXXYYk", "kkkkkk", "kwdwWk", "kkkkkk"]}                                 # Hamlet cottage
def roofed(r, roof): return [row.replace("X", roof).replace("Y", SH[roof]) for row in r]
def field(k, w=8, h=4):
    a, b = (("l", "L"), ("y", "Y"), ("b", "B"))[k % 3]
    return [(a if j % 2 == 0 else b) * w for j in range(h)]


# ---------------------------------------------------------------- the tier's centre
def windmill():
    c = cv(13, 16)
    for y in range(7, 16):
        hw = 2 + (y - 7) // 4
        for x in range(6 - hw, 7 + hw): px(c, x, y, "k" if x in (6 - hw, 6 + hw) or y == 15 else ("W" if x == 5 + hw else "w"))
    gab(c, 6, 4, 3, "p"); win(c, 6, 9); put(c, ["k", "d", "d"], 6, 12)
    for dx, dy in ((1, 1), (-1, -1), (1, -1), (-1, 1)):            # sails: spars and cloth
        for i in range(1, 7):
            x, y = 6 + dx * i, 6 + dy * i
            px(c, x, y, "b")
            if i > 1: px(c, x - dy, y + dx, "s" if i < 6 else "Z")
    px(c, 6, 6, "k")
    return rows(c)
def manor():
    c = cv(17, 14)
    blk(c, 4, 7, 13, 7, "w"); hip(c, 3, 2, 15, 6, "p")
    for x in (7, 10, 13): win(c, x, 9)
    put(c, ["kk", "dd", "dd"], 9, 11)
    blk(c, 0, 4, 6, 10, "t"); gab(c, 3, 0, 3, "p"); win(c, 2, 7)
    return rows(c)
def guildhall():
    c = cv(19, 17)
    blk(c, 0, 9, 6, 8, "w"); gab(c, 3, 5, 3, "p"); win(c, 2, 11)
    blk(c, 13, 9, 6, 8, "w"); gab(c, 15, 5, 3, "p"); win(c, 15, 11)
    blk(c, 5, 4, 9, 13, "w"); put(c, ["..kkkkk..", "..kwwwk..", "kkkwwwkkk"], 5, 1)       # stepped gable
    put(c, [".kkk.", "kyyYk", "kykYk", "kYYYk", ".kkk."], 7, 5)                        # clock
    for x in (7, 11): win(c, x, 11)
    put(c, ["kkk", "kdk", "kdk", "kdk"], 8, 13); flag(c, 9, 0, 2)
    return rows(c)
def palace():
    c = cv(23, 18)
    for x0 in (0, 18): blk(c, x0, 7, 5, 11, "w"); put(c, [".kyk.", "kyyYk"], x0, 5); px(c, x0 + 2, 4, "k")
    blk(c, 4, 9, 15, 9, "w"); hip(c, 4, 7, 15, 3, "p")
    blk(c, 8, 6, 7, 12, "w"); dome(c, 11.5, 7, 4, "y"); px(c, 11, 1, "k"); px(c, 11, 2, "y")
    for x in (6, 9, 13, 16): win(c, x, 11)
    for x in (2, 20): win(c, x, 9)
    put(c, ["kkk", "kdk", "kdk", "kdk"], 10, 14)
    return rows(c)
CENTRE = {"Village": windmill, "Town": manor, "City": guildhall, "Metropolis": palace}


# ---------------------------------------------------------------- each line's pieces (the same names as atlas_art.HPIECE)
def chapel():
    c = cv(11, 14)
    blk(c, 1, 7, 9, 7, "w"); gab(c, 5, 3, 4, "r")
    put(c, [".y.", "yyy", ".y."], 4, 0); win(c, 3, 9); win(c, 7, 9); put(c, ["kdk", "kdk"], 4, 12)
    return rows(c)
def cathedral():
    c = cv(17, 20)
    blk(c, 4, 9, 9, 11, "t"); gab(c, 8, 4, 5, "r")
    for x0 in (0, 12): blk(c, x0, 7, 5, 13, "t"); gab(c, x0 + 2, 2, 2, "r"); px(c, x0 + 2, 1, "y"); win(c, x0 + 2, 10, 3)
    put(c, [".kkk.", "kaYak", "kYcYk", "kaYak", ".kkk."], 6, 10)                       # rose window
    put(c, [".k.", "kdk", "kdk", "kdk"], 7, 16)
    return rows(c)
def basilica():
    c = cv(19, 20)
    for x0, tx in ((0, 0), (15, 16)): blk(c, x0, 8, 4, 12, "t"); put(c, [".k.", "kyk", "kYk"], tx, 5); px(c, tx + 1, 4, "y")
    blk(c, 3, 11, 13, 9, "s"); dome(c, 9.5, 11, 6, "y"); put(c, [".y.", "yyy", ".y."], 8, 1)
    for x in range(5, 15, 2):
        for y in range(13, 19): px(c, x, y, "d")
    hip(c, 3, 10, 13, 2, "s")
    return rows(c)
def well():
    c = cv(17, 8)
    put(c, ["..kkkkk..", ".kbbbbBk.", "kbbbbbbBk", "..k...k..", ".kkkkkkk.", "ktteeeTTk", "kTtttttTk", ".kkkkkkk."], 0, 0)
    put(c, ["kkkkkkk", "kcscscC", "kkkkkkk", "kwyywWk", "kwwwwWk", "kkkkkkk"], 10, 2)  # market stall
    return rows(c)
def townhall():
    c = cv(13, 17)
    blk(c, 0, 10, 13, 7, "w"); hip(c, 0, 6, 13, 5, "r")
    blk(c, 4, 3, 5, 14, "w"); gab(c, 6, 0, 3, "r"); put(c, [".k.", "kyk", ".k."], 5, 5)
    for x in (2, 10): win(c, x, 12)
    put(c, ["kdk", "kdk"], 5, 14)
    return rows(c)
def library():
    c = cv(15, 11)
    blk(c, 0, 5, 15, 6, "t"); hip(c, 0, 1, 15, 5, "a")
    for x in (2, 5, 9, 12): put(c, ["k", "y", "Y"], x, 6)
    put(c, ["kkk", "kdk", "kdk"], 6, 8)
    return rows(c)
def magistrate():
    c = cv(15, 13)
    gab(c, 7, 0, 7, "s"); put(c, ["kyk"], 6, 4)
    for y in range(8, 12):
        for x in range(15): px(c, x, y, "d")
    for x in range(1, 15, 3):
        for y in range(8, 12): px(c, x, y, "s"); px(c, x + 1, y, "Z")
    for x in range(15): px(c, x, 12, "k"); px(c, x, 7, "k")
    return rows(c)
def tribunal():
    c = cv(21, 17)
    for x0 in (0, 16): blk(c, x0, 3, 5, 14, "t"); cren(c, x0, 1, 5); win(c, x0 + 2, 6); win(c, x0 + 2, 10)
    gab(c, 10, 2, 6, "s"); put(c, ["yyy", "y.y"], 9, 5)                                  # scales
    for x in range(5, 16, 2):
        for y in range(9, 15): px(c, x, y, "s"); px(c, x + 1, y, "d")
    for x in range(4, 17): px(c, x, 8, "k"); px(c, x, 15, "Z"); px(c, x, 16, "k")
    flag(c, 2, 0, 1); flag(c, 18, 0, 1)
    return rows(c)
def musterfield():
    c = cv(15, 9)
    for x0 in (0, 7): put(c, ["...k...", "..ksk..", ".ksZck.", "ksZsZck", "kkkdkkk"], x0, 4)
    flag(c, 13, 0, 9)
    return rows(c)
def barracks():
    c = cv(15, 10)
    blk(c, 0, 4, 15, 6, "t"); hip(c, 0, 0, 15, 5, "p")
    for x in (3, 6, 11): put(c, ["k", "k"], x, 6)
    put(c, ["kkk", "kdk", "kdk"], 8, 7)
    return rows(c)
def marchtower():
    c = cv(9, 19)
    blk(c, 2, 6, 5, 13, "t"); put(c, ["kkkkkkkkk", "kbbbbbbBk", "kkkkkkkkk"], 0, 4)
    put(c, ["..kfk..", ".kfyfk.", "..kkk.."], 1, 1)                                     # beacon
    win(c, 4, 9); win(c, 4, 13); put(c, ["kdk"], 3, 17)
    return rows(c)
def keep():
    c = cv(15, 17)
    blk(c, 2, 5, 11, 12, "t"); cren(c, 2, 3, 11)
    for x0 in (0, 11): blk(c, x0, 6, 4, 11, "t"); put(c, [".kk.", "kppk", "kpPk"], x0, 3)
    win(c, 7, 7); win(c, 5, 10); win(c, 9, 10)
    put(c, [".kk.", "kddk", "kddk", "kddk"], 6, 13); flag(c, 7, 0, 3)
    return rows(c)
def colossus():
    c = cv(11, 22)
    blk(c, 1, 17, 9, 5, "t")
    put(c, ["..kkk..", "..kmk..", "..kmMk.", ".kkkkk.", "kmmmmMk", "kmmmmMk", "kkmmMkk", ".kmmMk.", ".kmkMk.", ".kmkMk.", ".kk.kk."], 2, 6)
    for y in range(1, 17): px(c, 9, y, "b")                                              # spear
    put(c, ["k", "m", "m"], 9, 0)
    put(c, [".kkk.", "kcycC", "kyyyC", "kcycC", ".kCk."], 0, 9)                       # shield
    put(c, ["k.k", "yyy"], 3, 4)                                                       # crown
    return rows(c)
def exchange():
    c = cv(17, 14)
    blk(c, 0, 6, 17, 8, "s"); dome(c, 8.5, 6, 5, "y")
    for x in range(2, 16, 2):
        for y in range(8, 13): px(c, x, y, "d")
    for x in range(17): px(c, x, 7, "k")
    for x0, ch in ((1, "c"), (15, "a")): put(c, ["k", "k", "k"], x0, 3); px(c, x0 + 1, 3, ch); px(c, x0 + 1, 4, ch)
    return rows(c)
MARKETCROSS = ['..k..........', '.kbbbk...k...', '..k.....ksk..', 'kbbbk..ksssZk', '..k.....ksk..', '..k.....kZk..', '..k....ktttk.', 'vvvvvvvvvvvvv']   # Dec 20 2026: crossroads: fingerpost, waystone cross, the cross-road (v paving)
def markethall():
    """Market Hall (Dec 20 2026): stone arcade, timber-framed hall, owner's roof, gilt turret"""
    c = cv(17, 15)
    put(c, ["kyk", "kyk"], 7, 0)
    for j, (x0, w) in enumerate(((5, 7), (3, 11), (1, 15), (0, 17))):
        for i in range(w): px(c, x0 + i, 2 + j, "k" if i in (0, w - 1) else ("P" if i >= w * .7 else "p"))
    for x in range(17): px(c, x, 6, "k")
    for y in (7, 8):
        for x in range(17): px(c, x, y, "k" if x in (0, 16) else ("b" if x % 4 == 0 else ("W" if x >= 12 else "w")))
    for x in range(17): px(c, x, 9, "k")
    for y in range(10, 14):
        for x in range(17):
            if x in (0, 16): ch = "k"
            elif x % 4 == 0: ch = "T" if x >= 12 else "t"
            else: ch = "d" if y >= 11 else ("T" if x >= 12 else "t")
            px(c, x, y, ch)
    for x in range(17): px(c, x, 14, "k")
    return rows(c)
FOUNTAIN = ["....s....", "...ksk...", ".kkkekkk.", "kteeeeeTk", "kTeeeeeTk", ".kTTTTTk."]
PIECES = {"chapel": chapel, "cathedral": cathedral, "basilica": basilica, "well": well, "townhall": townhall, "library": library,
          "magistrate": magistrate, "tribunal": tribunal, "musterfield": musterfield, "barracks": barracks,
          "marchtower": marchtower, "keep": keep, "colossus": colossus, "exchange": exchange}


# ---------------------------------------------------------------- the hex canvas
def P(u, v): return CX + u * U, CY + v * U          # Atlas units -> canvas px
def inhex(x, y, r):
    dx, dy = abs(x + .5 - CX), abs(y + .5 - CY)
    return dy <= r * math.sqrt(3) / 2 and math.sqrt(3) * dx + dy <= math.sqrt(3) * r
def at_bottom(r, x, y):
    """top-left that stands r on (x, y), bottom centre"""
    return int(round(x - len(r[0]) / 2)), int(round(y - len(r) + 1))
def stamp(c, r, x0, y0, clip=False):
    for j, row in enumerate(r):
        for i, ch in enumerate(row):
            if ch != "." and (not clip or inhex(x0 + i, y0 + j, RH - 1.5)): px(c, x0 + i, y0 + j, ch)
def crop(c):
    """canvas -> [x0, y0, rows] cut to what is drawn"""
    ys = [y for y in range(len(c)) if any(ch != "." for ch in c[y])]
    if not ys: return [0, 0, ["."]]
    xs = [x for x in range(len(c[0])) if any(c[y][x] != "." for y in ys)]
    return [xs[0], ys[0], ["".join(c[y][xs[0]:xs[-1] + 1]) for y in range(ys[0], ys[-1] + 1)]]
def hexpts(r): return [(CX + r * math.cos(math.radians(60 * k)), CY + r * math.sin(math.radians(60 * k))) for k in range(6)]
def edge_px(a, b):
    n = int(math.hypot(b[0] - a[0], b[1] - a[1]) * 2) + 1
    out = []
    for i in range(n + 1):
        t = i / n
        p = (int(round(a[0] + (b[0] - a[0]) * t - .5)), int(round(a[1] + (b[1] - a[1]) * t - .5)))
        if not out or out[-1] != p: out.append(p)
    return out

def ground(seed):
    c, rnd = cv(W, H), random.Random(seed)
    for y in range(H):
        for x in range(W):
            if inhex(x, y, RH - .6): c[y][x] = "O" if rnd.random() < .07 else "o"
    return c
def dashed():
    c, V, i = cv(W, H), hexpts(RW), 0
    for k in range(6):
        for x, y in edge_px(V[k], V[(k + 1) % 6]):
            if (i // 2) % 2 == 0: px(c, x, y, "p")
            i += 1
    return c
GATE = 4                                               # half width of the gate in the front wall
TOWER = ["..k..", ".kpk.", "kpPPk", "kkkkk", "kttTk", "ktyTk", "kttTk", "kkkkk"]
def walls(level, part):
    """a band standing on the wall line: the back edges (drawn before the buildings) or the front (after)"""
    c, V = cv(W, H), hexpts(RW)
    edges = [(3, 4), (4, 5), (5, 0)] if part == "b" else [(0, 1), (1, 2), (2, 3)]
    hgt, gy, m = (4 if level == 1 else 5), CY + RW * math.sqrt(3) / 2, set()
    for a, b in edges:
        for x, y in edge_px(V[a], V[b]):
            if part == "f" and abs(x + .5 - CX) <= GATE and y > CY: continue
            for j in range(hgt): m.add((x, y - j))
    for x, y in sorted(m):
        edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if (x, y - 1) not in m: ch = "k" if x % 2 == 0 else None            # stake points / merlons
        elif edge: ch = "k"
        elif level == 1: ch = "b" if x % 2 == 0 else "B"
        else: ch = "T" if (x + 2 * y) % 5 == 0 else ("t" if (x, y + 2) in m else "T")
        if ch: px(c, x, y, ch)
    if level == 2:
        for k in ((3, 4, 5, 0) if part == "b" else (1, 2)):
            stamp(c, TOWER, *at_bottom(TOWER, V[k][0], V[k][1] + 1))
    if part == "f":
        if level == 2:
            g = ["kpk...kpk", "kkkkkkkkk", "kttkkkTTk", "ktkdddkTk", "ktkdddkTk", "kkkdddkkk"]
            stamp(c, g, *at_bottom(g, CX, gy + 1))
        else:
            for x0 in (CX - GATE - 1, CX + GATE):
                for j in range(6): px(c, int(x0), int(gy) - j, "k" if j in (0, 5) else "b")
    return c
def street(stone):
    c, gy = cv(W, H), CY + RW * math.sqrt(3) / 2
    cy = P(0, A.HSPOT["centre"][1])[1]
    for y in range(int(cy), int(gy) + 1):
        for x in range(int(CX) - 2, int(CX) + 2):
            px(c, x, y, ("v" if (x + y) % 3 else "V") if stone else ("O" if (x * 7 + y * 3) % 5 else "o"))
    return c
def plaza(stone):
    c, (x0, y0) = cv(W, H), P(*A.HSPOT["plaza"])
    for y in range(H):
        for x in range(W):
            if ((x + .5 - x0) / 10.5) ** 2 + ((y + .5 - y0) / 4.6) ** 2 <= 1:
                px(c, x, y, ("v" if (x + 2 * y) % 4 else "V") if stone else ("O" if (x + y) % 4 else "o"))
    return c
def hamlet(seed):
    c, rnd = ground(100 + seed), random.Random(11 + seed)
    stamp(c, ["".join(r) for r in dashed()], 0, 0)
    L = []
    for i, (x, y) in enumerate([(-18, -14), (-6, -17), (8, -15), (19, -9), (-21, 2), (20, 4), (-15, 14), (13, 16), (2, 21), (-10, -8), (11, -4)]):
        if rnd.random() < .78:
            X, Y = P(x, y); f = field(i); L.append((Y - 4, f, int(round(X - 4)), int(round(Y - 4))))
    for x, y, roof in ((-5.6, -1.2, "p"), (6.4, 3.4, "i"), (-1.4, 11.4, "i")):
        X, Y = P(x, y); r = roofed(HOUSE["h"], roof); L.append((Y, r) + at_bottom(r, X, Y + 1))
    for _, r, x0, y0 in sorted(L, key=lambda t: t[0]): stamp(c, r, x0, y0, clip=True)
    return c

def _houses(tier, cap, seed):
    """[[sortY, key, x0, y0], ...]: the tier's houses (and a Village's fields) on the ground no line claims, roofs in the owner's
    colour or a plain one (thatch in a Village, tiles above); the Atlas spots and counts (atlas_art._house_spots, HOUSES_N)"""
    rnd = random.Random(7 + seed)
    pts = A._house_spots(tier, cap)
    order = list(range(len(pts))); rnd.shuffle(order)
    rank, nh, out = {k: i for i, k in enumerate(order)}, A.HOUSES_N[tier], []
    plain = "i" if tier == "Village" else "r"
    for i, (x, y) in enumerate(pts):
        jx, jy, own = rnd.uniform(-.9, .9), rnd.uniform(-.6, .6), rnd.random() < .5
        X, Y = P(x + jx, y + jy)
        if rank[i] >= nh:
            if tier == "Village" and rank[i] < nh + 7: out.append([round(Y - 4, 2), "f%d" % (i % 3), int(round(X - 4)), int(round(Y - 4))])
            continue
        roof = "p" if own else plain
        if tier in ("City", "Metropolis") and rnd.random() < (.55 if tier == "City" else .75): kind = "t"
        else: kind = "c" if rnd.random() < .5 else "g"
        key = "h" + kind + roof
        out.append([round(Y, 2), key] + list(at_bottom(HOUSE[kind], X, Y + 2)))
    return out

def build(spr, ns):
    SH.clear(); SH.update(spr.SHADE); SH.update({"p": "P", "o": "O", "v": "V", "i": "I"})
    inf, disp = ns.get("INFRASTRUCTURE") or {}, dict(ns.get("NAME_DISPLAY", {}) or {})
    S = {"h%s%s" % (k, r): roofed(HOUSE[k], r) for k in "gct" for r in ("p", "i", "r")}
    S.update({"f%d" % k: field(k) for k in range(3)}, fountain=FOUNTAIN)
    S.update({"c:" + t: fn() for t, fn in CENTRE.items()})
    S.update({k: fn() for k, fn in PIECES.items()})
    L = {"g%d" % v: crop(ground(v)) for v in range(3)}
    L.update({"ham%d" % v: crop(hamlet(v)) for v in range(3)}, dash=crop(dashed()))
    L.update({"w%d%s" % (lv, pt): crop(walls(lv, pt)) for lv in (1, 2) for pt in "bf"})
    L.update({"st1": crop(street(False)), "st2": crop(street(True)), "pl1": crop(plaza(False)), "pl2": crop(plaza(True))})
    mg = cv(W, H); mx, my = P(*A.HSPOT["muster"])
    for y in range(H):
        for x in range(W):
            if ((x + .5 - mx) / 8.5) ** 2 + ((y + .5 - my + 2) / 4) ** 2 <= 1 and inhex(x, y, RH - 1.5): mg[y][x] = "O" if (x + y) % 5 else "o"
    L["mg"] = crop(mg)
    centre = {}
    cx, cy = P(*A.HSPOT["centre"])
    for t in CENTRE: centre[t] = [round(cy, 2), "c:" + t] + list(at_bottom(S["c:" + t], cx, cy + 1))
    houses = {t: [[_houses(t, cap, v) for v in range(3)] for cap in (0, 1)] for t in A.HOUSES_N}
    by_name = {disp.get(k, k): k for k in inf}
    keys = {t: by_name.get(n) for t, n in (("wall1", "Wooden Walls"), ("wall2", "Stone Walls"), ("road1", "Dirt Roads"), ("road2", "Stone Roads"), ("bridge", "Bridges"))}
    slot, piece, alt = {}, {}, {}
    py = P(*A.HSPOT["plaza"])[1]
    for k in inf:
        n = disp.get(k, k)
        if n not in A.HSLOT: continue
        slot[k] = A.HSLOT[n]
        if n not in A.HPIECE: continue
        pc = A.HPIECE[n][0]
        x, y = P(*A.HSPOT["square" if A.HSLOT[n] == "square" else A.HSLOT[n]])
        if pc == "well":                                    # the Town Square's well and stall stand on the plaza; beside a fountain they step left
            piece[k] = [[round(py + 1, 2), pc] + list(at_bottom(S[pc], CX, py + 3))]
            alt[k] = [[round(py + 1, 2), pc] + list(at_bottom(S[pc], CX - 9, py + 3))]
        else:
            piece[k] = ([[round(y - 6, 2), "mg", None, None]] if pc == "musterfield" else []) + [[round(y, 2), pc] + list(at_bottom(S[pc], x, y + 2))]
    fx = lambda dx: [round(py + 1, 2), "fountain"] + list(at_bottom(FOUNTAIN, CX + dx, py + 3))
    fountain = {"solo": fx(0), "bld": fx(0), "side": fx(5)}
    S["marketcross"], S["markethall"] = MARKETCROSS, markethall()
    for k in inf:   # Dec 20 2026: the market line's piece in the plaza's place, keyed by data key
        pk = {"Crossroads Market": "marketcross", "Market Hall": "markethall"}.get(disp.get(k, k))
        if pk:
            mx = lambda dx: [round(py + 1, 2), pk] + list(at_bottom(S[pk], CX + dx, py + 3))
            fountain[k] = {"solo": mx(0), "bld": mx(0), "side": mx(6)}
    kids = {}
    for k, v in inf.items():
        rq = v.get("requirement")
        if rq and rq != "None": kids.setdefault(rq, []).append(k)
    iline = []
    for k, v in inf.items():
        if v.get("requirement") in (None, "None"):
            Lk, x = [k], k
            while kids.get(x): x = kids[x][0]; Lk.append(x)
            iline.append(Lk)
    miss = sorted(set(A.HSLOT) - set(disp.get(k, k) for k in inf))
    if miss and inf: print("  WARN pixel hex: Settlement places name no printed Infrastructure: " + ", ".join(miss))
    return {"W": W, "H": H, "L": L, "S": S, "centre": centre, "houses": houses, "piece": piece, "alt": alt, "slot": slot,
            "fountain": fountain, "keys": keys, "iline": iline, "nofountain": ["Village"]}
