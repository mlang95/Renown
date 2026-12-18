"""px64_props.py - the map's terrain props at the 64 px hex density (3x the old marks, the same size on the map), drawn in
the hex's own tones: H = highlight, S = shade, D = deep (as sprites.py prop:); y / s / b from the scene palette.
Art only. The board scatters them at R/30 a pixel when these are present (60_map.js mapScatter)."""
import math
from pixel_art64 import cv, px, put, get, hl, vl, line, m_ell, m_poly, m_rect, m_line


def tone(c, m, sw=1, light="H", shade="S", edge="D"):
    """m outlined in D, lit H, its right sw px (and the row over the bottom) in S"""
    for x, y in m:
        if not (0 <= y < len(c) and 0 <= x < len(c[0])): continue
        if any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): c[y][x] = edge; continue
        c[y][x] = shade if any((x + i, y) not in m for i in range(2, sw + 2)) or (x, y + 2) not in m else light
def g(c): return ["".join(r) for r in c] + ["g" * len(c[0])]

def blades(w, h, spec):
    c = cv(w, h)
    for (x0, x1, top, ch) in spec: line(c, x0, h - 1, x1, top, ch)
    return g(c)

def fir(w, h):
    c = cv(w, h)
    cx = w // 2
    tiers = 4
    for i in range(tiers):
        top = int(i * (h - 4) / (tiers + .6))
        bot = int(top + (h - 4) * .42)
        half = 2 + (i + 1) * (w // 2 - 1) / tiers
        tone(c, m_poly([(cx - half, bot), (cx + .5, top), (cx + 1 + half, bot)]), sw=max(1, int(half * .45)))
        for x in range(int(cx - half) + 2, int(cx + half), 3):
            if get(c, x, bot - 1) == "H": px(c, x, bot - 1, "S")
    for y in range(h - 5, h): px(c, cx, y, "D"); px(c, cx + 1, y, "D")
    return g(c)

def peak(w, h, ridges=True):
    c = cv(w, h)
    pk = (w * .42, 0)
    m = m_poly([(0, h), pk, (w * .62, h * .35), (w * .72, h * .28), (w, h)])
    for x, y in m:
        if not (0 <= y < h and 0 <= x < w): continue
        edge = any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        # the lit face is left of the fall line from the summit, the shaded face right of it
        fall = pk[0] + (y / h) * w * .1
        c[y][x] = "D" if edge else ("H" if x < fall else "S")
    if ridges:
        line(c, pk[0], 1, pk[0] + w * .1, h - 2, "D")
        line(c, pk[0] - w * .12, h * .45, pk[0] - w * .05, h * .7, "S")
        line(c, w * .72, h * .3, w * .78, h * .65, "D")
        line(c, pk[0] + w * .2, h * .55, pk[0] + w * .3, h * .85, "D")
    hl(c, 0, w - 1, h - 1, "D")
    return g(c)

def mound(w, h):
    c = cv(w, h)
    tone(c, m_ell(w / 2, h, w / 2, h - .5) & m_rect(0, 0, w - 1, h - 1), sw=max(2, w // 5))
    hl(c, 0, w - 1, h - 1, "D")
    for x in range(3, w - 3, 5): px(c, x, h - 3, "S")
    return g(c)

def pool(w, h):
    c = cv(w, h)
    m = m_ell(w / 2, h / 2, w / 2, h / 2)
    for x, y in m:
        edge = any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c[y][x] = "D" if edge else ("S" if y > h * .55 or x > w * .7 else "D")
    line(c, w * .2, h * .4, w * .45, h * .4, "H"); line(c, w * .5, h * .6, w * .62, h * .6, "H")
    return g(c)

def stones(w, h, rects):
    c = cv(w, h)
    for (x0, y0, x1, y1) in rects: tone(c, m_rect(x0, y0, x1, y1), sw=2)
    return g(c)

def props():
    P = {}
    P["tuft_a"] = blades(9, 6, [(1, 0, 2, "S"), (3, 3, 0, "H"), (4, 4, 0, "H"), (5, 7, 1, "H"), (7, 8, 3, "S"), (2, 1, 3, "H")])
    P["tuft_b"] = blades(9, 6, [(0, 0, 1, "H"), (2, 3, 2, "S"), (4, 4, 3, "H"), (6, 7, 0, "H"), (8, 8, 2, "S"), (5, 6, 2, "S")])
    P["tuft_c"] = blades(12, 6, [(1, 0, 0, "H"), (3, 2, 2, "S"), (5, 5, 1, "H"), (7, 8, 1, "H"), (9, 10, 0, "H"), (11, 11, 3, "S")])
    c = cv(15, 6); line(c, 0, 2, 4, 0, "H"); line(c, 4, 0, 8, 2, "H"); line(c, 8, 2, 11, 4, "H"); line(c, 11, 4, 14, 3, "H"); P["wave_a"] = g(c)
    c = cv(9, 5); line(c, 0, 2, 3, 0, "H"); line(c, 3, 0, 6, 2, "H"); line(c, 6, 2, 8, 3, "H"); P["wave_b"] = g(c)
    P["pine"] = fir(21, 24)
    P["pine_s"] = fir(15, 21)
    P["peak"] = peak(36, 30)
    P["peak_s"] = peak(21, 15, ridges=False)
    P["hump"] = mound(24, 12)
    P["pool"] = pool(24, 9)
    P["pool_s"] = pool(18, 8)
    c = cv(12, 12)
    for (x0, x1, top) in ((1, 0, 1), (3, 4, 3), (5, 6, 0), (8, 9, 2), (10, 11, 5), (6, 7, 4)): line(c, x0, 11, x1, top, "H")
    for (x0, x1, top) in ((2, 2, 6), (9, 8, 7)): line(c, x0, 11, x1, top, "S")
    P["reeds"] = g(c)
    c = cv(12, 12)
    for (x, top) in ((2, 2), (9, 0), (6, 4)):
        vl(c, x, top, 11, "H"); vl(c, x + 1, top + 4, 11, "S")
        put(c, ["DD", "bb", "bb", "bD", "DD"], x, top - 2 if top >= 2 else 0)
    line(c, 0, 11, 3, 6, "H"); line(c, 11, 11, 8, 7, "H")
    P["cattail"] = g(c)
    c = cv(18, 12); tone(c, m_ell(9, 6.5, 8.5, 5.5), sw=4); line(c, 6, 3, 9, 6, "S"); P["boulder"] = g(c)
    P["blocks"] = stones(27, 21, [(6, 0, 20, 9), (0, 10, 13, 20), (13, 10, 26, 20)])
    P["blocks_b"] = stones(27, 18, [(0, 0, 14, 8), (12, 8, 26, 17)])
    c = cv(27, 12)
    m = m_ell(13.5, 6.5, 13.5, 5.5)
    for x, y in m:
        edge = any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c[y][x] = "D" if edge else ("H" if (x + y) % 5 else "S")
    line(c, 8, 3, 12, 9, "D"); line(c, 17, 2, 15, 8, "D")
    P["saltpan"] = g(c)
    c = cv(21, 12)
    for (a, b, e, f) in ((0, 0, 5, 4), (5, 4, 9, 5), (9, 5, 12, 9), (12, 9, 20, 8), (9, 5, 15, 2), (12, 9, 13, 11)): line(c, a, b, e, f, "D")
    P["crack_l"] = g(c)
    P["flower"] = [".y.", "yYy", ".S.", "SS.", ".S.", "ggg"]
    return {"prop:" + k: v for k, v in P.items()}
