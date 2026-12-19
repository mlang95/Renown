"""pixel_art64.py - Pixel map style at 64 px a hex (designer, Dec 15 2026: everything uplifted so it matches the 64 px
Settlements). Art only, drawn by hand-placed shapes; designs follow the printed names (NAME_DISPLAY), not the ids.

One art pixel = one Settlement pixel (R/32 on the map), so every map piece has the same density:
    Holdings   52 x 48  ("holding:<key>", the sprites.py key = the printed name where it has its own art)
    Armies     48 x 47  ("army:<Retinue id>": Levies, Warriors, Men-at-Arms, Marines, White Princes; "map:bandit_army")
    camps      48 x 31  ("map:camp", "map:camp:2" .. ":4")
    markers    40 x 40  ("mk:battle", "mk:siege")
Every sprite but the markers ends with one ground row ('g'), as in sprites.py. The settlement scene keeps the 1x art.
"""
import math
import pixel_hex as K
from pixel_hex import cv, rows, px, put

SH = K.SH


# ================================================================ shapes and painting
def m_rect(x0, y0, x1, y1): return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
def m_ell(cx, cy, rx, ry):
    return {(x, y) for x in range(int(cx - rx - 1), int(cx + rx + 2)) for y in range(int(cy - ry - 1), int(cy + ry + 2))
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
def m_poly(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    out = set()
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
            X, Y, ins, j = x + .5, y + .5, False, len(pts) - 1
            for i in range(len(pts)):
                xi, yi, xj, yj = pts[i][0], pts[i][1], pts[j][0], pts[j][1]
                if (yi > Y) != (yj > Y) and X < (xj - xi) * (Y - yi) / (yj - yi) + xi: ins = not ins
                j = i
            if ins: out.add((x, y))
    return out
def m_line(x0, y0, x1, y1, w=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
    out = set()
    for i in range(n + 1):
        t = i / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for a in range(w):
            for b in range(w): out.add((int(math.floor(x - (w - 1) / 2 + a + .5)), int(math.floor(y - (w - 1) / 2 + b + .5))))
    return out
def flipx(m, W): return {(W - 1 - x, y) for x, y in m}

def part(c, m, fill, sw=1, top=False, bottom=True, edge="k"):
    """m filled with fill and outlined; light from the upper left: sw px along the right edge in shade, and the row over
    the bottom (bottom) or the row under the top (top: an eave shadow)"""
    H, W = len(c), len(c[0])
    for x, y in m:
        if not (0 <= x < W and 0 <= y < H): continue
        if edge and any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c[y][x] = edge; continue
        sh = fill in SH and (any((x + i, y) not in m for i in range(2, sw + 2)) or bottom and (x, y + 2) not in m or top and (x, y - 2) not in m)
        c[y][x] = SH[fill] if sh else fill
def fill(c, m, ch):
    for x, y in m: px(c, x, y, ch)
def dots(c, pts, ch):
    for x, y in pts: px(c, x, y, ch)
def hl(c, x0, x1, y, ch):
    for x in range(x0, x1 + 1): px(c, x, y, ch)
def vl(c, x, y0, y1, ch):
    for y in range(y0, y1 + 1): px(c, x, y, ch)
def get(c, x, y): return c[y][x] if 0 <= y < len(c) and 0 <= x < len(c[0]) else "."
def line(c, x0, y0, x1, y1, ch):
    for (a, b) in m_line(x0, y0, x1, y1): px(c, a, b, ch)
def done(c): return rows(c) + ["g" * len(c[0])]
def beam(c, x0, x1, y):
    """a horizontal timber, outlined above and below"""
    hl(c, x0, x1, y, "k"); hl(c, x0 + 1, x1 - 1, y + 1, "b"); hl(c, x0, x1, y + 2, "k")
def pole(c, x, y0, y1):
    """an upright timber: outline, wood, outline"""
    vl(c, x, y0, y1, "k"); vl(c, x + 1, y0 + 1, y1, "b"); vl(c, x + 2, y0, y1, "k")


# ================================================================ building kit (base = the row the piece stands on)
def wall(c, x0, x1, y0, y1, mat="w"):
    """a wall face: outline, eave shadow under the top, right column in shade; stone courses, plank seams"""
    S = SH.get(mat, mat)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1) or y in (y0, y1): ch = "k"
            elif x == x1 - 1 or y == y0 + 1: ch = S
            elif mat in "tu" and ((y - y0) % 4 == 1 or (x - x0 + ((y - y0) // 4) * 3) % 6 == 0): ch = S
            elif mat == "b" and (x - x0) % 4 == 0: ch = S
            else: ch = mat
            px(c, x, y, ch)
def timber(c, x0, x1, y0, y1, posts=(), beam_y=None):
    """half timbering on a plaster wall: corner posts, a beam, posts, braces from the beam down to the posts"""
    by = beam_y if beam_y is not None else (y0 + y1) // 2
    hl(c, x0 + 1, x1 - 2, by, "b")
    for x in [x0 + 1] + list(posts): vl(c, x, y0 + 2, y1 - 1, "b")
    for x in posts:
        for i in range(1, 4):
            if get(c, x - i, by + i) in "wW": px(c, x - i, by + i, "b")
            if get(c, x + i, by + i) in "wW": px(c, x + i, by + i, "b")
def gable(c, cx, ye, half, mat="r"):
    """gable roof: apex (cx, ye - half), eave row ye (outline), one px wider each row; right slope in shade; tile courses"""
    S = SH.get(mat, mat)
    for i in range(half + 1):
        y = ye - half + i
        for x in range(cx - i, cx + i + 1):
            if x in (cx - i, cx + i) or i == half: ch = "k"
            elif x > cx: ch = S
            else: ch = S if (half - i) % 3 == 1 and (x - cx + i) % 4 != 1 else mat
            px(c, x, y, ch)
def shed_roof(c, x0, x1, ye, h, mat="r"):
    """a hipped roof seen from the front: x0..x1 at the eave, the ends drawn in one px a row"""
    S = SH.get(mat, mat)
    for j in range(h + 1):
        y = ye - h + j
        a, b = x0 + (h - j), x1 - (h - j)
        for x in range(a, b + 1):
            if x in (a, b) or j in (0, h): ch = "k"
            elif x >= b - 2 or j == h - 1: ch = S
            elif (h - j) % 3 == 1 and (x + j) % 4 != 0: ch = S
            else: ch = mat
            px(c, x, y, ch)
def window(c, x, y, lit=True, w=3, h=4):
    """arched window: frame outline, lit glass (y, its lower right in Y), a mullion"""
    a, b = ("y", "Y") if lit else ("b", "B")
    for j in range(h + 2):
        for i in range(w + 2):
            if j == 0 and i in (0, w + 1): continue
            edge = i in (0, w + 1) or j in (0, h + 1)
            px(c, x + i, y + j, "k" if edge else (b if i == w or j == h else a))
def door(c, x, base, w=4, h=7, ch="d"):
    """an arched door standing on base; a plank door (b) gets seams and a ring"""
    for j in range(h + 1):
        for i in range(w + 2):
            if j == 0 and i in (0, w + 1): continue
            px(c, x + i, base - h + j, "k" if i in (0, w + 1) or j == 0 else ch)
    if ch == "b":
        for i in range(2, w + 1, 2): vl(c, x + i, base - h + 2, base, "B")
        px(c, x + w - 1, base - h // 2, "y")
def chimney(c, x, y0, y1, smoke=True):
    for y in range(y0, y1 + 1): px(c, x, y, "k"); px(c, x + 1, y, "t"); px(c, x + 2, y, "T"); px(c, x + 3, y, "k")
    hl(c, x - 1, x + 4, y0, "k")
    if smoke: puff(c, x + 1, y0 - 2)
def puff(c, x, y, n=3):
    """smoke rising to the right: n puffs, each a little bigger"""
    for i in range(n):
        cx, cy, r = x + i * 2 + (i % 2) + .5, y - i * 3 + .5, 1.3 + i * .35
        m = m_ell(cx, cy, r, r * .8)
        for (a, b) in m: px(c, a, b, "Z" if (a + 1, b + 1) not in m else "s")
def barrel(c, x, base, w=6, h=7):
    part(c, m_rect(x, base - h + 1, x + w - 1, base), "b", sw=1, bottom=False)
    for y in (base - h + 2, base - 1): hl(c, x + 1, x + w - 3, y, "m"); px(c, x + w - 2, y, "M")
def crate(c, x, base, w=8, h=7):
    part(c, m_rect(x, base - h + 1, x + w - 1, base), "b", sw=1)
    for (a, b) in m_line(x + 1, base - 1, x + w - 2, base - h + 2):
        if get(c, a, b) in "bB": px(c, a, b, "B")
def fence(c, x0, x1, base, h=7):
    for y in (base - h + 1, base - 3): beam(c, x0, x1, y - 1)
    for x in range(x0, x1 + 1, 6): pole(c, x, base - h, base)
def tree(c, cx, base, h=26, r=8):
    part(c, m_rect(cx - 1, base - h + 2 * r - 2, cx + 1, base), "b", sw=0, bottom=False)
    crown = m_ell(cx + .5, base - h + r, r, r * .9) | m_ell(cx - r * .45, base - h + r * 1.25, r * .7, r * .6) | m_ell(cx + r * .6, base - h + r * 1.3, r * .65, r * .55)
    part(c, crown, "l", sw=2)
    for (x, y) in crown:
        if get(c, x, y) == "l" and (x * 7 + y * 3) % 11 == 0: px(c, x, y, "L")
def house(c, x, w, wh, base=47, roof="r", mat="w", door_at=None, door_ch="b", wins=(), over=2, gwin=False, chim=None, posts=None):
    """a front-gabled house: wall x..x+w-1 (w odd), wh rows tall, standing on base; gable roof with over px of eave"""
    y0 = base - wh + 1
    wall(c, x, x + w - 1, y0, base, mat)
    if mat == "w": timber(c, x, x + w - 1, y0, base, posts if posts is not None else [x + w // 2], beam_y=y0 + 7)
    cx, half = x + w // 2, w // 2 + over
    if chim: chimney(c, chim, y0 - half + 3, y0 - 2)
    gable(c, cx, y0, half, roof)
    if gwin: window(c, cx - 1, y0 - half + 6, w=1, h=2)
    for wx, wy in wins: window(c, wx, wy)
    if door_at is not None: door(c, door_at, base, ch=door_ch)


# ================================================================ camps and markers
def tent(c, x, base, w, h, cloth="s"):
    """a ridge tent seen end-on: the flap open, the ridge pole, two pegs"""
    cx = x + w / 2
    part(c, m_poly([(x, base + 1), (cx, base - h), (x + w, base + 1)]), cloth, sw=3, bottom=False)
    fill(c, m_poly([(cx - 3, base + 1), (cx, base - h * .55), (cx + 3, base + 1)]), "d")
    line(c, cx - 3, base, cx, base - h * .55, "k"); line(c, cx + 3, base, cx, base - h * .55, "k")
    vl(c, int(cx), base - h - 3, base - h, "k"); px(c, int(cx), base - h - 4, "b")
    for sx in (x - 2, x + w + 1): px(c, sx, base, "b"); px(c, sx, base - 1, "k")
def campfire(c, x, base):
    put(c, ["...k....", "..kfk...", ".kfyfk..", ".kfyyfk.", "kffyyFk.", "kbkbbkbk", "kkbkkbkk"], x, base - 6)
def camps():
    S = {}
    L = [(11, 30, 27, 21, "s"), (0, 30, 19, 15, "s"), (29, 30, 18, 13, "b"), (20, 24, 16, 12, "u")]
    for n in (1, 2, 3, 4):
        c = cv(48, 31)
        for (x, base, w, h, ch) in sorted(L[:n], key=lambda t: (t[1], -t[3])): tent(c, x, base, w, h, ch)
        campfire(c, 39 if n < 3 else 2, 30)
        S["map:camp" + ("" if n == 1 else ":%d" % n)] = ["." * 48] * 16 + done(c)
    return S
def markers():
    S = {}
    c = cv(40, 40)
    for f in (False, True):
        F = (lambda m: flipx(m, 40)) if f else (lambda m: m)
        part(c, F(m_line(4, 4, 27, 27, 3)), "m", sw=1, bottom=False)
        part(c, F(m_line(23, 31, 31, 23, 3)), "y", sw=0, bottom=False)
        part(c, F(m_line(29, 29, 34, 34, 3)), "b", sw=0, bottom=False)
        part(c, F(m_ell(36, 36, 2.6, 2.6)), "y", sw=0, bottom=False)
    for i in range(6, 26):                                          # the edge highlight
        if get(c, i, i - 1) == "m": px(c, i, i - 1, "s")
        if get(c, 39 - i, i - 1) == "m": px(c, 39 - i, i - 1, "s")
    S["mk:battle"] = rows(c)
    c = cv(40, 40)                                                  # siege: a trebuchet
    part(c, m_poly([(4, 37), (17, 14), (21, 14), (35, 37), (31, 37), (19, 19), (8, 37)]), "b", sw=1)
    part(c, m_rect(2, 34, 37, 37), "b", sw=0)
    for x in (8, 31): part(c, m_ell(x, 37, 3, 3), "B", sw=0); px(c, x, 37, "k")
    part(c, m_line(6, 30, 36, 5, 2), "b", sw=0, bottom=False)
    part(c, m_rect(3, 26, 11, 33), "u", sw=1)
    part(c, m_ell(36.5, 5, 2.6, 2.6), "t", sw=0)
    px(c, 19, 17, "y")
    S["mk:siege"] = rows(c)
    return S


# ================================================================ props used by the Holdings
def cow(c, x, base):
    for lx in (x + 6, x + 9, x + 15, x + 18): part(c, m_rect(lx - 1, base - 6, lx + 1, base), "s", sw=0, bottom=False)
    body = m_ell(x + 12, base - 9, 8.5, 5)
    part(c, body, "s", sw=2)
    part(c, m_poly([(x, base - 14), (x + 6, base - 15), (x + 7, base - 9), (x + 4, base - 6), (x, base - 7)]), "s", sw=1)
    part(c, m_rect(x, base - 9, x + 4, base - 6), "h", sw=0, bottom=False)
    px(c, x + 2, base - 12, "k"); dots(c, [(x + 1, base - 16), (x + 5, base - 16)], "Z")
    for (a, b, r) in ((x + 12, base - 11, 2.4), (x + 17, base - 8, 2), (x + 8, base - 7, 1.6)):
        for (p, q) in m_ell(a, b, r, r * .8):
            if get(c, p, q) in "sZ": px(c, p, q, "k")
    line(c, x + 21, base - 11, x + 22, base - 5, "k")
def trestle(c, x, base, w):
    beam(c, x, x + w, base - 10)
    for a in (x + 2, x + w - 2): line(c, a - 2, base, a + 1, base - 8, "k"); line(c, a + 2, base, a - 1, base - 8, "k")
def saddle(c, x, y):
    part(c, m_poly([(x, y), (x + 3, y + 3), (x + 15, y + 3), (x + 19, y - 1), (x + 19, y + 4), (x + 15, y + 7), (x + 3, y + 7), (x - 1, y + 4)]), "c", sw=2)
    part(c, m_poly([(x + 7, y + 6), (x + 11, y + 6), (x + 10, y + 13), (x + 8, y + 13)]), "b", sw=0)
    part(c, m_rect(x + 7, y + 13, x + 11, y + 15), "m", sw=0)
def vine(c, x, y):
    m = set()
    for (p, q) in ((x + 2, y), (x + 6, y + 1), (x + 1, y + 3), (x + 5, y + 4), (x + 3, y + 2)): m |= m_ell(p + .5, q + .5, 1.8, 1.5)
    for (p, q) in m: px(c, p, q, "L" if (p + 1, q + 1) not in m else "l")
    dots(c, [(x + 2, y + 1), (x + 5, y + 2)], "H")
def grapes(c, x, y):
    for (p, q) in ((0, 0), (2, 0), (1, 1), (3, 1), (0, 2), (2, 2), (1, 3), (2, 4)):
        px(c, x + p, y + q, "a" if (p + q) % 2 == 0 else "A")
    for (p, q) in ((-1, 0), (4, 1), (-1, 2), (3, 3), (0, 3), (1, 5), (3, 2)):
        if get(c, x + p, y + q) not in "aA": px(c, x + p, y + q, "k")
def sheaf(c, x, base):
    s = m_poly([(x + 7, base - 20), (x + 11, base - 13), (x + 13, base - 6), (x + 14, base), (x, base), (x + 1, base - 6), (x + 3, base - 13)])
    part(c, s, "y", sw=3, bottom=False)
    for (p, q) in s:
        if get(c, p, q) in "yY" and (p * 2 + q) % 5 == 0 and q < base - 3: px(c, p, q, "Y" if get(c, p, q) == "y" else "F")
    hl(c, x + 3, x + 11, base - 7, "b"); hl(c, x + 3, x + 11, base - 6, "B")
def anvil(c, x, base):
    part(c, m_rect(x + 2, base - 5, x + 8, base), "b", sw=1)
    put(c, ["kkkkkkkkkkk", "kmmmmmmmMMk", ".kkkmmmMkk.", "...kmmMk...", "..kmmmMMk..", "..kkkkkkk.."], x, base - 11)
def sparks(c, x, y):
    for (p, q) in ((0, 4), (2, 1), (4, 3), (-2, 2), (5, 0), (1, -2), (-1, 5)): px(c, x + p, y + q, "y" if (p + q) % 2 else "f")
def bench(c, x, base, w):
    beam(c, x, x + w, base - 9)
    for a in (x + 1, x + w - 3): pole(c, a, base - 6, base)
    put(c, ["kkkkk", "kmmMk", "kkbkk", "..k.."], x + 2, base - 13)
    put(c, [".kkk.", "kbbbk", ".kkk."], x + 8, base - 12)
def chair(c, x, base):
    pole(c, x, base - 15, base)
    beam(c, x, x + 8, base - 8)
    pole(c, x + 6, base - 6, base)
    hl(c, x + 1, x + 1, base - 12, "k")
HORSE = [".k.....k.", "kXk...kXk", "kXXkkkXXk", ".kmXXXXYk.", "kXkXXXYkYk", "kXXXsXXYYk", ".kXXsXXYk.", ".kXXsXYYk.", ".kXXXXYYk.",
         ".kXXXXYYk.", "..kjjjjk..", "..kjkjkk..", "...kkkk..."]
def horse_head(c, x, y, coat, mane="d"):
    """a horse looking out over the half door, face on: ears, forelock, blaze, muzzle"""
    put(c, [r.replace("X", coat).replace("Y", SH.get(coat, coat)).replace("m", mane) for r in HORSE], x, y - 1)
def hive(c, x, base):
    for a in (x + 1, x + 10): pole(c, a, base - 6, base)
    beam(c, x, x + 14, base - 8)
    part(c, m_rect(x + 1, base - 22, x + 13, base - 8), "b", sw=2)
    for y in (base - 17, base - 12): hl(c, x + 2, x + 12, y, "B")
    shed_roof(c, x - 1, x + 15, base - 22, 4, "r")
    put(c, ["kkkk", "kddk"], x + 5, base - 10)
def sawbuck(c, x, base):
    for a in (x + 3, x + 14): line(c, a - 3, base, a + 3, base - 10, "k"); line(c, a + 3, base, a - 3, base - 10, "k")
    part(c, m_rect(x - 1, base - 14, x + 19, base - 9), "b", sw=1)
    part(c, m_ell(x + 19, base - 11.5, 2, 2.6), "i", sw=0)
    line(c, x + 9, base - 19, x + 12, base - 9, "m")
    beam(c, x + 6, x + 11, base - 22)
def stump(c, x, base):
    part(c, m_rect(x, base - 6, x + 7, base), "b", sw=1)
    part(c, m_ell(x + 4, base - 6, 4, 1.5), "i", sw=0)
    line(c, x + 5, base - 7, x + 8, base - 16, "b")
    put(c, ["kkk.", "kmMk", "kmMk", "kkk."], x + 6, base - 18)
def vat(c, x, base):
    part(c, m_rect(x, base - 9, x + 9, base), "b", sw=1)
    for y in (base - 7, base - 2): hl(c, x + 1, x + 8, y, "m")
    hl(c, x + 1, x + 8, base - 8, "o")
def pick(c, x, base):
    line(c, x, base, x + 5, base - 9, "b")
    put(c, ["kk.....", "kmmk...", ".kmmmkk", "...kmMk", "....kk."], x + 2, base - 13)
def rack(c, x, base):
    for a in (x, x + 10): pole(c, a, base - 14, base)
    beam(c, x, x + 12, base - 7)
    for i, a in enumerate((x + 4, x + 7)):
        vl(c, a, base - 20 + i, base - 8, "b"); put(c, [".k.", "kbk", "kBk", "kbk", ".k."], a - 1, base - 24 + i)
    part(c, m_ell(x + 6, base - 2, 3, 2), "u", sw=0)
def fountain(c, x, base):
    put(c, ["...........kk...........", "..........kssk..........", "..........kekk..........", ".........kkekkk.........",
            "......kkkteeeeTkkk......", ".....ktteeeeeeeeTTk.....", "..kk.kTTTTTTTTTTTTk.kk..", ".keek..kkkkekkkkk..keek.",
            "kkekkkkkk..e....kkkkkekk", "ktteeeeeeeeeeeeeeeeeeTTk", "kTTeEeEeEeEeEeEeEeEeETTk", ".kTTTTTTTTTTTTTTTTTTTTk.", "..kkkkkkkkkkkkkkkkkkkk.."], x - 2, base - 12)
def planter(c, x, base):
    part(c, m_rect(x, base - 3, x + 4, base), "t", sw=0)
    part(c, m_ell(x + 2.5, base - 5, 3, 2.6), "l", sw=1)


# ================================================================ Holdings (52 x 48), by printed name
def holdings():
    H = {}
    def new(): return cv(52, 48)

    # ---- Husbandry
    c = new()                                                         # Animal Husbandry: a plank barn, a cow at the fence
    house(c, 27, 23, 18, mat="b", gwin=True)
    put(c, [".kkkkkkk.", "kdddddddk", "kdBdddBdk", "kddBdBddk", "kdddBdddk", "kddBdBddk", "kdBdddBdk", "kdddddddk", "kdddddddk", "kdddddddk"], 34, 38)
    fence(c, 0, 27, 47, 8)
    cow(c, 2, 46)
    H["holding:Animal Husbandry"] = done(c)

    c = new()                                                         # Saddlery: a timbered workshop, a saddle on its trestle
    house(c, 1, 25, 18, wins=[(4, 36), (19, 36)], door_at=11, chim=19)
    trestle(c, 29, 47, 21)
    saddle(c, 30, 30)
    H["holding:Saddlery"] = done(c)

    c = new()                                                         # Vine Nursery: young vines on stakes, the vintner's narrow house
    for y in (29, 38): beam(c, 0, 35, y)
    for x in (1, 10, 19, 28):
        pole(c, x + 3, 26, 47)
        vine(c, x, 33); vine(c, x + 1, 42)
    house(c, 36, 15, 22, wins=[(40, 30)], door_at=41, over=1, posts=[])
    H["holding:Vine Nursery"] = done(c)

    c = new()                                                         # Vineyard: three trellis rows heavy with grapes
    for r_, y in enumerate((18, 29, 40)):
        for x in range(0, 52, 13): pole(c, x, y - 7, y + 7)
        beam(c, 0, 51, y - 7)
        leaves = m_rect(0, y - 4, 51, y) | {(x, y + 1) for x in range(52) if x % 3}
        part(c, leaves, "l", sw=0, edge=None)
        for x in range(52):
            if (x + r_ * 5) % 9 == 0: px(c, x, y - 4, "L")
        for x in range(4, 52, 13): grapes(c, x + (r_ % 2) * 4, y)
    H["holding:Vineyard"] = done(c)

    c = new()                                                         # Arable Land: sheaves stooked in a ploughed field
    for y in range(35, 48):
        for x in range(52): px(c, x, y, "O" if (y - 35) % 3 == 0 else "o")
    hl(c, 0, 51, 34, "k")
    for x0 in (2, 19, 36): sheaf(c, x0, 44)
    H["holding:Arable Land"] = done(c)

    c = new()                                                         # Brewhouse: timbered house, two smoking flues, the ale stake
    house(c, 3, 29, 18, wins=[(6, 36), (25, 36)], door_at=15, chim=9)
    chimney(c, 23, 15, 27)
    pole(c, 41, 16, 47)
    beam(c, 41, 49, 15)
    vl(c, 47, 18, 18, "k")
    part(c, m_ell(47.5, 22, 3.4, 3.2), "l", sw=1)                                      # the ale bush
    barrel(c, 45, 47)
    H["holding:Brewhouse"] = done(c)

    # ---- Arms
    c = new()                                                         # Blacksmith: stone smithy open to the forge, anvil and quench
    house(c, 1, 27, 20, mat="t", chim=19)
    fill(c, m_rect(5, 33, 23, 47), "d")
    for x in (4, 24): vl(c, x, 32, 47, "k")
    hl(c, 4, 24, 32, "k")
    part(c, m_rect(6, 40, 13, 46), "u", sw=1)                                           # hearth
    put(c, ["..kk..", ".kfyk.", "kfyyfk", "kffFFk"], 7, 36)
    put(c, ["kkkkkkk", "kmmmmMk", ".kkmkk.", "..kmk..", ".kmmMk.", "kkkkkkk"], 16, 41)   # anvil inside
    anvil(c, 30, 47)
    sparks(c, 33, 31)
    barrel(c, 43, 47, w=7, h=6)
    hl(c, 44, 47, 42, "e")
    H["holding:Blacksmith"] = done(c)

    c = new()                                                         # Joinery: timbered shop, the bench and a chair
    house(c, 1, 23, 18, wins=[(4, 36)], door_at=14)
    bench(c, 25, 47, 15)
    chair(c, 43, 47)
    H["holding:Joinery"] = done(c)

    c = new()                                                         # Shieldwright: the shield sign, a kite shield at the door
    house(c, 1, 23, 18, wins=[(4, 36)], door_at=14)
    beam(c, 23, 31, 28)
    vl(c, 27, 31, 31, "k")
    part(c, m_poly([(23.5, 32), (31.5, 32), (31.5, 36), (27.5, 41), (23.5, 36)]), "c", sw=1)
    part(c, m_ell(27.5, 35, 1.5, 1.5), "y", sw=0)
    kite = m_poly([(34, 22), (46, 22), (47, 32), (40, 47), (33, 32)])
    part(c, kite, "b", sw=2)
    for (x, y) in kite:
        if get(c, x, y) in "bB" and (abs(x + .5 - 40) < 1.2 or abs(y - 29) < 1): px(c, x, y, "m" if get(c, x, y) == "b" else "M")
    part(c, m_ell(40, 29, 2.4, 2.4), "c", sw=0)
    H["holding:Shieldwright"] = done(c)

    c = new()                                                         # Stable: a long stable, three horses at the half doors
    shed_roof(c, 0, 51, 24, 10, "r")
    wall(c, 2, 49, 24, 47, "b")
    for x, coat in ((4, "s"), (19, "b"), (34, "t")):
        fill(c, m_rect(x + 1, 28, x + 12, 37), "d")
        vl(c, x, 27, 46, "k"); vl(c, x + 13, 27, 46, "k")
        hl(c, x, x + 13, 27, "k"); hl(c, x, x + 13, 38, "k")
        for y in range(39, 47):
            for xx in range(x + 1, x + 13): px(c, xx, y, "B" if (xx - x) % 4 == 0 else "b")
        line(c, x + 1, 46, x + 12, 39, "B")
        horse_head(c, x + 2, 28, coat, "d" if coat != "d" else "u")
    H["holding:Stable"] = done(c)

    c = new()                                                         # Tannery: workshop, a hide stretched on its frame, the vat
    house(c, 1, 21, 17, wins=[(4, 37)], door_at=12)
    for x in (24, 39): pole(c, x, 18, 47)
    beam(c, 24, 41, 18)
    part(c, m_poly([(28, 23), (32, 22), (34, 24), (38, 23), (38.5, 29), (37, 35), (33, 36), (29, 35), (27.5, 29)]), "s", sw=2)
    for (a, b, e) in ((28, 23, 26), (38, 23, 39), (28, 35, 26), (37, 35, 39)): line(c, a, b, e, b, "k")
    vat(c, 42, 47)
    puff(c, 45, 35, 2)
    H["holding:Tannery"] = done(c)

    # ---- Raw materials
    c = new()                                                         # Apiary: three hives on stands in a flowering meadow, bees
    for y in range(44, 48):
        for x in range(52): px(c, x, y, "l" if (x + y) % 3 else "L")
    for x in (2, 19, 36): hive(c, x, 43)
    dots(c, [(x, 44 + (x * 7) % 4) for x in range(1, 52, 3)], "y")
    dots(c, [(x, 45 + (x * 5) % 3) for x in range(2, 52, 5)], "a")
    for (x, y) in ((6, 7), (12, 4), (21, 9), (28, 5), (34, 8), (41, 3), (46, 9), (16, 12), (38, 12)):
        px(c, x, y, "y"); px(c, x + 1, y, "k"); px(c, x, y - 1, "s")
    H["holding:Apiary"] = done(c)

    c = new()                                                         # Carpentry: plank workshop, a log on the sawbuck, the axe
    house(c, 1, 23, 19, mat="b", wins=[(4, 34)], door_at=14, door_ch="d")
    sawbuck(c, 26, 47)
    stump(c, 43, 47)
    H["holding:Carpentry"] = done(c)

    c = new()                                                         # Furnace: the stone bloomery mound, its fire mouth, a small kiln
    mound = m_poly([(1, 48), (5, 30), (10, 18), (16, 13), (22, 14), (27, 22), (31, 34), (33, 48)])
    part(c, mound, "u", sw=3, bottom=False)
    for (x, y) in mound:
        if get(c, x, y) == "u" and (x * 5 + y * 3) % 13 == 0: px(c, x, y, "U")
        if get(c, x, y) == "u" and (x * 3 + y * 7) % 17 == 0: px(c, x, y, "t")
    put(c, ["..kkkkkkk..", ".kfffffffk.", "kffyyyyyffk", "kfyyyyyyyfk", "kfyyyyyyyFk", "kffyyyyyFFk", "kffffffFFFk", "kkkkkkkkkkk"], 11, 40)
    fill(c, m_rect(15, 12, 18, 13), "k"); puff(c, 16, 9, 3)
    part(c, m_poly([(36, 48), (37, 30), (40, 24), (44, 24), (47, 30), (48, 48)]), "t", sw=2, bottom=False)
    put(c, [".kkk.", "kfyfk", "kyyYk", "kfYFk", "kkkkk"], 40, 40)
    hl(c, 39, 45, 24, "k"); puff(c, 41, 21, 2)
    H["holding:Furnace"] = done(c)

    c = new()                                                         # Salt Works: the boiling house, salt heaped, the brine pans
    for y in range(40, 48):
        for x in range(52): px(c, x, y, "k" if y in (40, 47) or x in (0, 17, 34, 51) else ("e" if y < 44 else "E"))
    for x in range(2, 50, 4): px(c, x, 42, "s"); px(c, x + 2, 45, "s")
    house(c, 21, 21, 15, base=39, wins=[(25, 30)], posts=[], chim=35)
    heap = m_poly([(1, 40), (9, 25), (17, 40)])
    part(c, heap, "s", sw=3, bottom=False)
    hl(c, 1, 17, 40, "k")
    H["holding:Salt Works"] = done(c)

    c = new()                                                         # Quarry: a stepped rock face, cut blocks, the hoist
    face = m_poly([(0, 48), (0, 14), (8, 12), (14, 15), (22, 13), (30, 17), (34, 24), (30, 26), (34, 33), (28, 36), (30, 48)])
    part(c, face, "t", sw=3, bottom=False)
    for (x, y) in face:
        if get(c, x, y) == "t" and (y % 7 == 3 and x % 2 == 0 or (x + y * 2) % 19 == 0): px(c, x, y, "T")
    for (x0, y0) in ((2, 24), (12, 31), (18, 21)): hl(c, x0, x0 + 8, y0, "k"); vl(c, x0 + 8, y0, y0 + 5, "k")
    part(c, m_rect(31, 40, 40, 47), "t", sw=1); part(c, m_rect(36, 33, 45, 40), "t", sw=1)
    pole(c, 46, 14, 47)
    line(c, 47, 15, 34, 21, "b"); line(c, 47, 14, 34, 20, "k")
    vl(c, 35, 21, 29, "k"); put(c, ["kk", ".k"], 34, 30)
    pick(c, 40, 47)
    H["holding:Quarry"] = done(c)

    # ---- Logistics
    c = new()                                                         # Butchery: shop and the hanging rail, the block
    house(c, 1, 23, 18, wins=[(4, 36)], door_at=14)
    for x in (26, 46): pole(c, x, 22, 47)
    beam(c, 26, 48, 22)
    for i, x in enumerate(range(30, 46, 5)):
        vl(c, x + 1, 25, 27, "m")
        part(c, m_ell(x + 1.5, 31.5 + (i % 2), 2.4, 4.2), "c", sw=1)
        px(c, x + 1, 31 + (i % 2), "s")
    part(c, m_rect(30, 40, 44, 42), "b", sw=0)
    for x in (31, 43): vl(c, x, 43, 47, "k")
    part(c, m_ell(35, 39, 3, 1.5), "c", sw=0); part(c, m_ell(40, 39, 2, 1.2), "h", sw=0)
    H["holding:Butchery"] = done(c)

    c = new()                                                         # Charcoal Burner: the smoking clamp, a stack of billets
    clamp = m_ell(18, 48, 17.5, 15.5)
    part(c, clamp, "u", sw=4, bottom=False)
    for (x, y) in clamp:
        if get(c, x, y) in "uU" and (x * 3 + y * 5) % 11 == 0: px(c, x, y, "b" if y > 41 else "U")
    for x in (8, 18, 28): put(c, [".k.", "kfk"], x, 44 if x != 18 else 45)
    fill(c, m_rect(17, 32, 19, 33), "k"); puff(c, 18, 28, 4)
    for j in range(4):
        for i in range(4 - j % 2):
            part(c, m_ell(39 + i * 3.4 + (j % 2) * 1.7, 45.5 - j * 3.2, 1.8, 1.7), "b", sw=0)
            px(c, int(39 + i * 3.4 + (j % 2) * 1.7), int(45.5 - j * 3.2), "B")
    H["holding:Charcoal Burner"] = done(c)

    c = new()                                                         # Levy Hall: plank hall, the rack of spears and shields
    house(c, 1, 25, 19, mat="b", wins=[(4, 34), (19, 34)], door_at=11, door_ch="d", gwin=True)
    for x in (29, 47): pole(c, x, 28, 47)
    beam(c, 29, 49, 32)
    for x in (34, 38, 42, 46):
        vl(c, x - 1, 22, 44, "k"); vl(c, x, 22, 44, "b"); vl(c, x + 1, 22, 44, "k")
        put(c, [".k.", "kmk", "kMk", ".k."], x - 1, 18)
    for x in (32, 42):
        part(c, m_ell(x + 3, 40, 4.2, 4.4), "p", sw=1)
        part(c, m_ell(x + 3, 40, 1.4, 1.4), "m", sw=0)
    H["holding:Levy Hall"] = done(c)

    c = new()                                                         # Smokehouse: plank smokehouse under its louvre, fish on the rack
    house(c, 1, 23, 17, mat="b", door_at=10, door_ch="d")
    put(c, [".kkkkk.", "kttttTk", "kkkkkkk"], 9, 11); puff(c, 11, 7, 3)
    for x in (27, 48): pole(c, x, 26, 47)
    beam(c, 27, 50, 26); beam(c, 27, 50, 39)
    for x in range(31, 48, 4):
        put(c, [".k.", "kek", "keE", "kek", "kEk", ".k.", "kek"], x, 29)
        put(c, [".k.", "kbk", "kBk", "kbk", ".k."], x, 42)
    H["holding:Smokehouse"] = done(c)

    c = new()                                                         # Coliseum: the arena wall, arches, the crowd above, banners
    part(c, m_rect(0, 24, 51, 47), "t", sw=2, top=True, bottom=False)
    for x0 in range(3, 50, 9):
        fill(c, m_rect(x0, 33, x0 + 5, 47), "d")
        vl(c, x0 - 1, 33, 47, "k"); vl(c, x0 + 6, 33, 47, "k"); hl(c, x0, x0 + 5, 32, "k")
        px(c, x0, 33, "k"); px(c, x0 + 5, 33, "k")
    hl(c, 0, 51, 29, "k"); hl(c, 1, 50, 30, "T")
    hl(c, 0, 51, 18, "k"); vl(c, 0, 18, 24, "k"); vl(c, 51, 18, 24, "k")
    for y in (19, 22):                                                      # the crowd on the upper tier
        for x in range(1, 51):
            px(c, x, y, "h" if x % 2 else "j"); px(c, x, y + 1, "pcasbm"[(x // 2 + y) % 6])
    hl(c, 0, 51, 21, "t")
    for x in (6, 25, 44):
        vl(c, x, 6, 17, "k")
        put(c, ["kkkkk", "kpppk", "kpPk", "kk"], x + 1, 6)
    H["holding:Coliseum"] = done(c)

    c = new()                                                         # Conditioning Field: the pell posts, the beam, weights
    beam(c, 0, 36, 11)
    for x in (7, 27):                                                    # pells: posts bound in straw
        pole(c, x - 1, 13, 47)
        for y0, y1 in ((17, 27), (30, 38)):
            part(c, m_rect(x - 4, y0, x + 4, y1), "i", sw=2)
            for y in range(y0 + 2, y1, 3): hl(c, x - 3, x + 2, y, "I")
            hl(c, x - 3, x + 3, y0 + 1, "b"); hl(c, x - 3, x + 3, y1 - 1, "b")
    rack(c, 38, 47)
    H["holding:Conditioning Field"] = done(c)

    # ---- Court / Commerce / Works
    c = new()                                                         # Inn: two storeys of lit windows, lantern sign, barrels
    wall(c, 2, 34, 17, 47, "w")
    timber(c, 2, 34, 17, 47, [12, 24], beam_y=32)
    gable(c, 18, 17, 18, "r")
    window(c, 16, 5, w=3, h=4)
    for x in (5, 15, 27): window(c, x, 21)
    for x in (5, 27): window(c, x, 36)
    door(c, 15, 47, w=6, h=9, ch="b")
    beam(c, 35, 45, 24)
    vl(c, 42, 27, 28, "k")
    put(c, [".kkk.", "kcyck", "kyyYk", "kcYCk", ".kkk.", "..k.."], 40, 29)
    barrel(c, 37, 47); barrel(c, 44, 47)
    H["holding:Inn"] = done(c)

    c = new()                                                         # Courtyard: an arcaded court round a fountain
    shed_roof(c, 0, 51, 20, 6, "r")
    wall(c, 1, 50, 20, 35, "w")
    for x0 in range(3, 49, 8):
        fill(c, m_rect(x0, 24, x0 + 5, 34), "d")
        vl(c, x0 - 1, 24, 34, "k"); vl(c, x0 + 6, 24, 34, "k"); hl(c, x0, x0 + 5, 23, "k")
        px(c, x0, 24, "k"); px(c, x0 + 5, 24, "k")
    for x in range(1, 51):
        for y in range(36, 48):
            px(c, x, y, "V" if (x + (y // 2) * 3) % 6 == 0 or y % 2 == 0 and x % 6 == 3 else "v")
    vl(c, 0, 20, 47, "k"); vl(c, 51, 20, 47, "k")
    hl(c, 1, 50, 35, "k")
    fountain(c, 16, 47)
    for x in (4, 43): planter(c, x, 46)
    H["holding:Courtyard"] = done(c)

    c = new()                                                         # Masonry: the mason's lodge, a block on the hoist frame, tools
    house(c, 1, 21, 17, mat="t", roof="b", wins=[(4, 36)], door_at=12)
    for x in (25, 42): pole(c, x, 20, 47)
    beam(c, 25, 45, 20)
    vl(c, 35, 23, 30, "k")
    part(c, m_rect(30, 31, 40, 38), "t", sw=1)
    hl(c, 31, 39, 34, "T"); vl(c, 35, 31, 34, "k")
    part(c, m_rect(29, 42, 39, 47), "t", sw=1); hl(c, 30, 38, 44, "T")
    put(c, ["kkkk", "kmMk", ".kbk", ".kbk", ".kbk", ".kkk"], 46, 42)
    H["holding:Masonry"] = done(c)

    c = new()                                                         # Supply Depot: a store tent, crates stacked, a barrel
    tent(c, 1, 46, 26, 25, "s")
    crate(c, 29, 47, 10, 9); crate(c, 39, 47, 10, 9); crate(c, 33, 38, 10, 9)
    barrel(c, 44, 38, 6, 8)
    H["holding:Supply Depot"] = done(c)
    return H


def build(spr):
    """{key: rows}: the 64 px map art (SPR.S2)"""
    SH.clear(); SH.update(spr.SHADE); SH.update({"p": "P", "o": "O", "v": "V", "i": "I", "h": "j"})
    import px64_troops
    S = {}
    S.update(px64_troops.pieces()); S.update(px64_troops.bricks()); S.update(camps()); S.update(markers()); S.update(holdings())
    import px64_holdings
    S.update({k: f() for k, f in px64_holdings.H.items()})
    import px64_props
    S.update(px64_props.props())
    import px64_tiers
    S.update(px64_tiers.tiers())
    return S
