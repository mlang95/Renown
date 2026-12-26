#!/usr/bin/env python
# card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF).
# Icons are 24 x 24 pixel art (36 x 24 for framed landscapes). runs() turns card text into text / number / icon tokens
# ("Gold +1000" -> +1000 + coin, "Established Industry" -> Industry crest + 3 pips); pdf_layout() / pdf_draw() wrap and
# draw those tokens with reportlab. Chosen icons and open picks: see the option rows in icon_mockup.py.
import math, re

PAL = {
    "k": "#2a1a10", "y": "#ffd84a", "Y": "#c99a22", "s": "#f2ece0", "Z": "#c9c1b2", "m": "#a4aab4", "M": "#6a707c",
    "b": "#9a6a32", "B": "#6e4a20", "c": "#c8302a", "C": "#8e1f1b", "f": "#ff8a2a", "F": "#d0601a", "e": "#9cd0f6",
    "E": "#4a8ad8", "l": "#5a9a32", "L": "#3e7020", "h": "#f0c090", "j": "#c8945e", "t": "#cfc7b6", "T": "#968c7c",
    "u": "#6a6058", "U": "#4a423c", "d": "#4a2a16", "i": "#f29ab8", "I": "#c8608a", "w": "#e8dcc0", "W": "#b8a888",
    "1": "#2E5A8C", "2": "#9E2B25", "3": "#3a3a42", "4": "#C6A024", "5": "#0b0b0e", "6": "#fff4c8", "7": "#8a6a14", "a": "#4a5ab8", "A": "#33408a", "q": "#bfe6fa", "v": "#7cc6f0", "x": "#f6dcaa", "z": "#d5dde8", "g": "#86c95a", "G": "#5a9a32", "r": "#e9c547", "R": "#c49a2a", "o": "#c98a3e", "O": "#9a6428", "n": "#f7f9fc", "N": "#b9c9dc", "p": "#4a4452", "P": "#2c2732", "Q": "#8c8698", "X": "#d4d9e0", "V": "#4a505a", "8": "#b4dc9e", "9": "#9ccab2", "0": "#e6bb90",
}
SHADE = {"y": "Y", "s": "Z", "m": "M", "b": "B", "c": "C", "f": "F", "e": "E", "l": "L", "h": "j", "t": "T", "u": "U", "i": "I", "w": "W", "a": "A", "p": "P"}
SC = 1.5   # icons are drawn in a 16-unit design space and rasterised onto a 24 x 24 pixel grid


class G:
    """Pixel grid. Shapes take design-space coordinates (16 units across); sc=1 draws pixel by pixel."""
    def __init__(s, w=16, h=16, sc=None):
        s.sc = SC if sc is None else sc; s.w, s.h = round(w * s.sc), round(h * s.sc); s.g = [["."] * s.w for _ in range(s.h)]
    def _cells(s):
        for Y in range(s.h):
            for X in range(s.w): yield X, Y, (X + .5) / s.sc, (Y + .5) / s.sc
    def PX(s, X, Y, c):
        if 0 <= X < s.w and 0 <= Y < s.h: s.g[Y][X] = c
    def R(s, x0, y0, x1, y1, c):
        for X, Y, px, py in s._cells():
            if x0 <= px < x1 + 1 and y0 <= py < y1 + 1: s.g[Y][X] = c
    def P(s, x, y, c): s.R(x, y, x, y, c)
    def D(s, cx, cy, r, c, clip=None):
        for X, Y, px, py in s._cells():
            if (px - cx) ** 2 + (py - cy) ** 2 <= r * r and (clip is None or clip(int(px), int(py))): s.g[Y][X] = c
    def RING(s, cx, cy, r0, r1, c, clip=None):
        for X, Y, px, py in s._cells():
            d2 = (px - cx) ** 2 + (py - cy) ** 2
            if r0 * r0 <= d2 <= r1 * r1 and (clip is None or clip(int(px), int(py))): s.g[Y][X] = c
    def L(s, x0, y0, x1, y1, c, w=1):
        if s.sc == 1:
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for i in range(n + 1):
                x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
                s.PX(x, y, c)
                if w == 2: s.PX(x + 1, y, c)
            return
        ax, ay, bx, by = x0 + .5 + (w - 1) * .5, y0 + .5, x1 + .5 + (w - 1) * .5, y1 + .5
        dx, dy = bx - ax, by - ay; ll = dx * dx + dy * dy or 1; hw = .62 * w
        for X, Y, px, py in s._cells():
            t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / ll))
            if (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2 <= hw * hw: s.g[Y][X] = c
    def POLY(s, pts, c):
        for X, Y, px, py in s._cells():
            inside = False
            for i in range(len(pts)):
                (ax, ay), (bx, by) = pts[i], pts[i - 1]
                if (ay > py) != (by > py) and px < (bx - ax) * (py - ay) / (by - ay) + ax: inside = not inside
            if inside: s.g[Y][X] = c
    def keep(s, fn):
        for X, Y, px, py in s._cells():
            if not fn(px, py): s.g[Y][X] = "."
        return s
    def rows(s, art, x0=0, y0=0):
        """Paint a hand-drawn char map (pixel grid, sc=1); spaces and '.' are left alone."""
        for dy, line in enumerate(art.strip("\n").split("\n")):
            for dx, ch in enumerate(line):
                if ch not in " .": s.PX(x0 + dx, y0 + dy, ch)
        return s
    def finish(s, outline=True, shade=True, bg=None):
        g = s.g; empty = lambda x, y: not (0 <= x < s.w and 0 <= y < s.h) or g[y][x] in (".", "k") or g[y][x] == bg
        if shade:
            out = [row[:] for row in g]
            for y in range(s.h):
                for x in range(s.w):
                    c = g[y][x]
                    if c in SHADE and c != bg and (empty(x + 1, y) or empty(x, y + 1)): out[y][x] = SHADE[c]
            s.g = g = out
        if outline:
            out = [row[:] for row in g]
            for y in range(s.h):
                for x in range(s.w):
                    if g[y][x] == "." and any(0 <= x + dx < s.w and 0 <= y + dy < s.h and g[y + dy][x + dx] not in (".", "k")
                                              for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[y][x] = "k"
            s.g = out
        return s
    def over(s, top, ox=0, oy=0):
        for y in range(top.h):
            for x in range(top.w):
                if top.g[y][x] != ".": s.PX(x + ox, y + oy, top.g[y][x])
        return s


ICONS = {}
def icon(name):
    def deco(f): ICONS[name] = f(); return f
    return deco


@icon("gold")
def _():
    g = G(); g.D(8, 8, 6.3, "y"); g.RING(8, 8, 3.3, 4.2, "Y"); g.P(5, 4, "s"); g.P(4, 5, "s"); return g.finish()

@icon("extort")           # bloodied dagger over a handful of coins (Dec 10 2026: was a dagger in a coin purse, now "extort_purse")
def _():
    out = G(24, 24, sc=1)
    for cx, cy in ((7.6, 14.6), (4.4, 19.6), (11.2, 20.0)):              # a handful of coins
        c = G(24, 24, sc=1); c.D(cx, cy, 3.4, "y"); c.RING(cx, cy, 2.1, 2.6, "Y"); c.finish(shade=False)
        c.PX(int(cx) - 1, int(cy) - 1, "s"); out.over(c)
    d = G(24, 24, sc=1)
    d.POLY([(7.6, 9.4), (9.4, 7.6), (17.8, 16.0), (19.4, 19.4), (16.0, 17.8)], "s")  # blade, point down-right
    d.POLY([(13.2, 15.0), (15.0, 13.2), (17.8, 16.0), (19.4, 19.4), (16.0, 17.8)], "c")  # blood on the point
    d.L(4, 10, 10, 4, "y", w=2)                                          # crossguard
    d.POLY([(5.0, 6.4), (6.4, 5.0), (3.4, 2.0), (2.0, 3.4)], "B")        # grip
    d.D(2.0, 2.0, 1.6, "y"); d.finish()
    for i in range(4): d.PX(10 + i, 10 + i, "Z")                         # fuller
    out.over(d)
    b = G(24, 24, sc=1); b.D(20.6, 22.0, 1.5, "c"); b.POLY([(19.3, 21.6), (21.9, 21.6), (20.6, 19.4)], "c"); b.finish(shade=False)
    b.PX(20, 21, "i"); return out.over(b)

@icon("extort_purse")     # (retired Dec 10 2026) dagger stabbed into a coin purse, coins spilling from the cut (hand-drawn, 24 x 24)
def _():
    p = G(24, 24, sc=1)
    p.D(9.5, 15.5, 7.2, "b")                                     # sack
    p.POLY([(5, 8.6), (14, 8.6), (12.4, 10.2), (6.6, 10.2)], "b")  # cinched neck
    p.POLY([(3.6, 4.2), (6.5, 6.2), (9.5, 3.6), (12.5, 6.2), (15.4, 4.2), (14.4, 7.6), (4.6, 7.6)], "b")  # ruffled top
    p.finish()
    p.R(5, 8, 13, 8, "y"); p.PX(4, 8, "Y"); p.PX(14, 8, "Y"); p.PX(9, 9, "y"); p.PX(9, 10, "Y")   # gold drawstring + knot
    for x, y in ((5, 13), (6, 12), (6, 18), (7, 19)): p.PX(x, y, "j")                            # leather sheen
    for x, y in ((11, 14), (12, 13), (11, 13), (12, 14)): p.PX(x, y, "d")                        # the cut
    d = G(24, 24, sc=1)
    d.POLY([(11.2, 13.6), (16.4, 7.0), (18.4, 9.0), (13.0, 14.6)], "s")  # blade, tip buried in the purse
    d.L(15, 5, 20, 10, "y", w=2)                                         # crossguard
    d.POLY([(18.6, 5.0), (21.4, 2.2), (22.6, 3.4), (19.8, 6.2)], "B")   # grip
    d.D(22.3, 1.9, 1.7, "y"); d.finish()
    for i in range(3): d.PX(14 + i, 11 - i, "Z")                         # fuller
    out = p.over(d)
    for cx, cy in ((17.6, 15.8), (20.4, 20.8)):                          # coins spilling out
        c = G(24, 24, sc=1); c.D(cx, cy, 2.5, "y"); c.finish(); c.PX(int(cx) - 1, int(cy) - 1, "s"); out.over(c)
    return out

@icon("upkeep")
def _():
    g = G(); g.R(2, 1, 13, 2, "t"); g.R(4, 3, 11, 3, "t"); g.R(5, 4, 10, 11, "t"); g.R(4, 12, 11, 12, "t"); g.R(3, 13, 12, 14, "t")
    for y in range(4, 12): g.P(6, y, "T"); g.P(8, y, "T")
    return g.finish()

@icon("supply")
def _():
    g = G(); g.D(8, 7.6, 5.4, "s", clip=lambda x, y: y <= 6 and 3 <= x <= 12)
    g.R(2, 7, 13, 10, "b"); g.R(2, 8, 13, 8, "B")
    w = G(); w.D(4.5, 12, 2.4, "u"); w.D(11.5, 12, 2.4, "u"); w.finish(); w.P(4, 11, "m"); w.P(11, 11, "m")
    g.finish(); return g.over(w)

@icon("speed")
def _():
    g = G(); g.RING(8, 7, 3.0, 6.0, "m", clip=lambda x, y: y >= 7); g.R(2, 2, 4, 6, "m"); g.R(11, 2, 13, 6, "m")
    g.finish()
    for x, y in ((3, 4), (12, 4), (4, 10), (11, 10)): g.P(x, y, "k")
    return g

@icon("faith")
def _():
    g = G(); g.R(6, 7, 9, 12, "s"); g.R(4, 13, 11, 14, "m"); g.P(6, 8, "Z")
    f = G(); f.POLY([(8, 0.6), (10.6, 4.6), (8, 6.6), (5.4, 4.6)], "f"); f.D(8, 4.4, 1.3, "y"); f.finish(shade=False)
    g.finish(); g.over(f); g.P(8, 6, "d"); return g

@icon("doubt")
def _():
    g = G(); g.R(6, 7, 9, 12, "t"); g.R(4, 13, 11, 14, "m"); g.finish(); g.P(8, 6, "d")
    for x, y in ((8, 5), (7, 4), (7, 3), (8, 2), (9, 1), (10, 0)): g.P(x, y, "u")
    return g

@icon("influence")
def _():
    g = G(); g.R(5, 11, 6, 14, "c"); g.R(9, 11, 10, 14, "c"); g.P(5, 14, "."); g.P(10, 14, ".")
    g.D(8, 7.2, 5.6, "c"); g.RING(8, 7.2, 2.6, 3.5, "C"); g.P(7, 6, "C"); g.P(8, 7, "C"); return g.finish()

@icon("authority")   # right fist seen from the right: back of the glove facing us, knuckles leading, thumb along the top
def _():
    f = G(24, 24, sc=1)
    f.R(0, 8, 5, 14, "c")                                                      # red sleeve, running off the left edge
    f.R(4, 7, 7, 15, "p")                                                      # glove cuff
    f.R(8, 6, 14, 17, "p")                                                     # back of the hand
    f.R(15, 7, 20, 17, "p"); f.PX(20, 17, ".")                                 # curled fingers, knuckles leading
    f.R(9, 4, 16, 6, "p"); f.PX(16, 4, ".")                                    # thumb along the top
    f.finish()
    f.R(14, 7, 14, 16, "P")                                                    # knuckle ridge
    for y in (9, 12, 15): f.R(16, y, 20, y, "k"); f.PX(15, y, "P")             # gaps between the fingers
    for y in (7, 10, 13, 16): f.PX(20, y, "k"); f.PX(15, y, "Q"); f.PX(16, y, "Q")   # finger bends + knuckle shine
    f.R(10, 7, 16, 7, "k"); f.PX(17, 5, "k"); f.PX(17, 6, "k")                # underside + tip of the thumb
    for x in range(9, 14, 2): f.PX(x, 10, "Q"); f.PX(x, 13, "Q")              # glove stitching on the back of the hand
    f.R(10, 4, 14, 4, "Q"); f.R(5, 8, 5, 9, "Q")                               # thumb + cuff shine
    f.R(4, 7, 4, 15, "y")                                                      # cuff trim
    d = G(24, 24, sc=1); d.R(0, 18, 23, 18, "j"); d.R(0, 19, 23, 22, "b"); d.finish()   # table
    d.R(2, 20, 6, 20, "B"); d.R(16, 21, 21, 21, "B")
    out = d.over(f)
    for x, y in ((22, 15), (23, 14), (22, 17), (23, 17), (6, 17), (4, 17), (2, 16)): out.PX(x, y, "F")   # impact
    for x in (10, 14, 18): out.PX(x, 0, "T"); out.PX(x, 1, "T")               # motion lines
    return out

def _crate(x0, y0, x1, y1):
    l = G(24, 24, sc=1); l.R(x0, y0, x1, y1, "b"); l.finish()
    h = y1 - y0
    for y in (y0 + h // 3, y0 + 2 * h // 3): l.R(x0, y, x1, y, "B")
    l.L(x0 + 1, y1 - 1, x1 - 1, y0 + 1, "B"); return l

def _barrel(x0, y0, x1, y1):
    l = G(24, 24, sc=1); l.R(x0 + 1, y0, x1 - 1, y1, "b"); l.R(x0, y0 + 2, x1, y1 - 2, "b"); l.finish()
    for y in (y0 + 2, y1 - 2): l.R(x0, y, x1, y, "m")
    l.R(x0 + 1, y0, x1 - 1, y0, "m"); l.R(x0 + 1, y1, x1 - 1, y1, "m")
    for x in (x0 + 3, x1 - 3): l.R(x, y0 + 3, x, y1 - 3, "B")
    return l

def _bale(x0, y0, x1, y1):
    l = G(24, 24, sc=1); l.R(x0, y0, x1, y1, "w")
    for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)): l.PX(x, y, ".")
    l.finish(); w = x1 - x0
    for x in (x0 + w // 3, x0 + 2 * w // 3): l.R(x, y0, x, y1, "b")
    l.R(x0, (y0 + y1) // 2, x1, (y0 + y1) // 2, "b"); return l

@icon("craft")          # trade cargo, stacked: crate and barrel, a cloth bale on top
def _(): return _crate(1, 12, 11, 22).over(_barrel(12, 12, 21, 22)).over(_bale(5, 4, 18, 11))

@icon("craft_pile")     # trade cargo, side by side: barrel behind, crate and bale in front
def _(): return _barrel(7, 2, 16, 15).over(_crate(1, 11, 11, 22)).over(_bale(12, 13, 22, 22))

@icon("timer")             # plain hourglass (each timer on the cards has its own icon below)
def _():
    g = G(); g.POLY([(4, 3), (12, 3), (8, 8)], "s"); g.POLY([(8, 8), (12, 13), (4, 13)], "s")
    g.POLY([(5.8, 5), (10.2, 5), (8, 7.4)], "y"); g.POLY([(8, 9.6), (11.2, 13), (4.8, 13)], "y"); g.P(7, 8, "y")
    g.R(3, 1, 12, 2, "b"); g.R(3, 13, 12, 14, "b"); return g.finish()

# Build / Siege / Repair Timer (designer, Dec 5 2026): a small hourglass on a picture of what is being timed
def _glass(x0, y0):
    """Small hourglass badge, 9 x 11 pixels plus outline, top-left at (x0, y0)."""
    return G(24, 24, sc=1).rows("""
bbbbbbbbb
.qyyyyyq.
.qyyyyyq.
..qyyyq..
...qyq...
....y....
...qyq...
..qqyqq..
.qqyyyqq.
.qyyyyyq.
bbbbbbbbb""", x0, y0).finish()

def _stones(g, x0, y0, x1, y1, step=3, mortar="T"):
    """Mortar courses and staggered joints over a stone area already filled with 't'."""
    for i, y in enumerate(range(y0 + step - 1, y1 + 1, step)):
        for x in range(x0, x1 + 1):
            if g.g[y][x] == "t": g.PX(x, y, mortar)
    for i, y in enumerate(range(y0, y1 + 1, step)):
        for x in range(x0 + (2 if i % 2 else 4), x1, 5):
            for yy in range(y, min(y + step - 1, y1 + 1)):
                if g.g[yy][x] == "t": g.PX(x, yy, mortar)

@icon("build_timer")       # a wall going up course by course, with the hourglass (also build time on cost lines)
def _():
    w = G(24, 24, sc=1)
    for x0, x1, y0 in ((1, 18, 19), (1, 15, 15), (1, 11, 11), (1, 6, 7)):     # stepped courses, the top ones unfinished
        w.R(x0, y0, x1, y0 + 3, "t")
    _stones(w, 1, 7, 18, 22, step=4)
    w.R(13, 11, 15, 13, "t")                                                  # a stone set down on the next course
    w.finish()
    return w.over(_glass(13, 0))

@icon("repair_timer")      # a hammer, with the hourglass
def _():
    # The handle is the 2-pixel diagonal x + y = 16..17 (pixel centres average 18.5 on x + y); the head is centred on
    # that line at (8.75, 8.75), square to it, and kept clear of the hourglass so neither end is hidden.
    h = G(24, 24, sc=1)
    h.L(0, 16, 8, 8, "b", w=2)                                                # handle, into the middle of the head
    cx = cy = 8.75; ux = uy = 4.5 * .7071; vx, vy = -2.0 * .7071, 2.0 * .7071   # head half-length along (1,1), half-width
    h.POLY([(cx - ux - vx, cy - uy - vy), (cx + ux - vx, cy + uy - vy), (cx + ux + vx, cy + uy + vy), (cx - ux + vx, cy - uy + vy)], "m")
    h.finish()
    for y in range(24):                                                       # lit top-left edge of the head
        for x in range(24):
            if h.g[y][x] == "m" and (h.g[y - 1][x] == "k" or h.g[y][x - 1] == "k"): h.PX(x, y, "X")
    return h.over(_glass(14, 12))

@icon("siege_timer")       # a siege ladder against the wall, with the hourglass
def _():
    w = G(24, 24, sc=1)
    for x0, x1 in ((8, 10), (13, 15), (18, 20)): w.R(x0, 3, x1, 5, "t")
    w.R(8, 6, 22, 8, "t"); w.R(9, 9, 22, 22, "t")
    _stones(w, 9, 9, 22, 22)
    w.finish()
    l = G(24, 24, sc=1)
    l.L(1, 23, 8, 2, "b"); l.L(5, 23, 12, 2, "b")                            # rails
    for i in range(3, 21, 4):
        y = 23 - i; xa = round(1 + 7 * i / 21); l.R(xa, y, xa + 4, y, "b")    # rungs
    l.finish(shade=False)
    return w.over(l).over(_glass(14, 12))

# Seasons: one tree through the year
CANOPY = {"spring": "i", "summer": "l", "fall": "f"}
GROUND = {"spring": "g", "summer": "l", "fall": "o", "winter": "n"}

def _tree(season, ground=True):
    g = G(24, 24, sc=1)
    if ground: g.D(12, 30.5, 10.8, GROUND[season])
    g.POLY([(10.2, 22.5), (11, 12), (13, 12), (13.8, 22.5)], "b")
    if season == "winter":
        for (a, b), (c, d) in (((12, 15), (7, 9)), ((12, 14), (17, 7)), ((12, 13), (12, 3)), ((9, 11), (5, 8)),
                               ((15, 10), (20, 8)), ((12, 8), (9, 5)), ((12, 9), (15, 5))):
            g.L(a, b, c, d, "b")
        g.finish()
        for y in range(1, 24):                     # snow lying on the branches
            for x in range(24):
                if g.g[y][x] in "bB" and g.g[y - 1][x] == "k" and (x + y) % 2 == 0: g.PX(x, y - 1, "s")
        return g
    cc = CANOPY[season]
    for cx, cy, r in ((12, 8.5, 6.2), (7, 11, 4.3), (17, 11, 4.3), (9, 6, 4), (15, 6, 4), (12, 12, 4.5)): g.D(cx, cy, r, cc)
    g.finish()
    if season == "spring":
        for x, y in ((8, 5), (14, 4), (11, 9), (16, 10), (6, 11), (13, 13), (9, 13)): g.PX(x, y, "s")
        for x, y in ((10, 6), (15, 8), (7, 9), (12, 11)): g.PX(x, y, "l")
        for x, y in ((20, 16), (3, 17)): g.PX(x, y, "i")
    elif season == "summer":
        for x, y in ((8, 5), (9, 5), (13, 4), (6, 10), (11, 8)): g.PX(x, y, "g")
        for x, y in ((15, 9), (10, 12), (16, 12), (12, 6)): g.PX(x, y, "L")
    else:
        for x, y in ((8, 5), (13, 9), (10, 12), (16, 7), (6, 11), (15, 12)): g.PX(x, y, "c")
        for x, y in ((11, 5), (14, 5), (8, 9), (17, 11)): g.PX(x, y, "y")
        for x, y in ((21, 15), (2, 16), (19, 19), (4, 20)): g.PX(x, y, "F")
    return g

# Seasons: the same tree in the foreground, the Season's landscape behind it (framed 36 x 24)
LAND = {"spring": ("q", "8", "g", "l"), "summer": ("v", "9", "r", "l"), "fall": ("x", "0", "o", "O"), "winter": ("z", "N", "z", "n")}

def _scene(season):
    sky, far, mid, fore = LAND[season]
    g = G(36, 24, sc=1)
    for X in range(36):
        hf = 10 + 1.6 * math.sin(X / 4.0 + 1); hm = 15.5 + 0.8 * math.sin(X / 6.0 + 2); ho = 20 + 0.7 * math.sin(X / 3.5)
        for Y in range(24): g.g[Y][X] = fore if Y >= ho else mid if Y >= hm else far if Y >= hf else sky
    if season == "spring":
        g.R(24, 4, 29, 4, "s"); g.R(23, 5, 31, 5, "s")
        for x, y in ((22, 21), (26, 22), (30, 21), (33, 22), (19, 22)): g.PX(x, y, "i")
    elif season == "summer":
        g.D(29.5, 5.5, 3, "y")
        for X in range(18, 35):
            for Y in range(16, 20):
                if g.g[Y][X] == "r" and (X + Y) % 3 == 0: g.PX(X, Y, "R")
    elif season == "fall":
        g.POLY([(25, 18.6), (27, 14.6), (29, 18.6)], "y"); g.R(25, 18, 29, 18, "Y")
        for x, y in ((21, 21), (25, 22), (31, 21), (34, 22)): g.PX(x, y, "c")
        for x, y in ((27, 5), (29, 4), (31, 5)): g.PX(x, y, "u")
    else:
        for x, y in ((21, 3), (26, 6), (31, 2), (33, 8), (24, 10), (29, 12), (19, 8)): g.PX(x, y, "s")
    g.over(_tree(season, ground=False), ox=-3)
    for X in range(36): g.PX(X, 0, "k"); g.PX(X, 23, "k")
    for Y in range(24): g.PX(0, Y, "k"); g.PX(35, Y, "k")
    return g

for _sn in ("spring", "summer", "fall", "winter"):
    ICONS[_sn] = _tree(_sn); ICONS[_sn + "_land"] = _scene(_sn)

def _plate():             # breastplate with pauldrons (hand-drawn, 24 x 24)
    t = G(24, 24, sc=1)
    t.POLY([(7.5, 3.5), (10.2, 3.5), (12, 5.6), (13.8, 3.5), (16.5, 3.5), (17.2, 9), (15.8, 11.5), (15.8, 16), (17, 17),
            (17, 22.5), (7, 22.5), (7, 17), (8.2, 16), (8.2, 11.5), (6.8, 9)], "m")
    t.finish()
    for y in range(6, 16): t.PX(12, y, "M"); t.PX(11, y, "s")
    t.R(7, 18, 16, 18, "M"); t.R(7, 20, 16, 20, "M"); t.PX(9, 19, "y"); t.PX(14, 19, "y")
    for flip in (False, True):
        X = (lambda x: 24 - x) if flip else (lambda x: x); XP = (lambda x: 23 - x) if flip else (lambda x: x)
        p = G(24, 24, sc=1)
        p.POLY([(X(1.5), 9.5), (X(1.5), 6.5), (X(3.5), 3.8), (X(7), 3), (X(9.5), 4.2), (X(9.8), 7), (X(9), 10.5), (X(6), 12.5), (X(2.5), 12)], "m")
        p.finish()
        p.L(XP(2), 8, XP(8), 7, "M"); p.L(XP(2), 10, XP(8), 10, "M"); p.PX(XP(5), 5, "y"); p.PX(XP(3), 6, "s"); p.PX(XP(4), 5, "s")
        t.over(p)
    return t

def _heater(a0, b0, a1, b1):
    """Heater-shield outline in continuous coordinates: straight top and sides, curving to a point."""
    cx = (a0 + a1) / 2; se = b0 + (b1 - b0) * .4; cy = se + (b1 - se) * .55; pts = [(a0, b0), (a1, b0), (a1, se)]
    for i in range(1, 11):
        t = i / 10; pts.append(((1 - t) ** 2 * a1 + 2 * (1 - t) * t * a1 + t * t * cx, (1 - t) ** 2 * se + 2 * (1 - t) * t * cy + t * t * b1))
    for i in range(1, 10):
        t = i / 10; pts.append(((1 - t) ** 2 * cx + 2 * (1 - t) * t * a0 + t * t * a0, (1 - t) ** 2 * b1 + 2 * (1 - t) * t * cy + t * t * se))
    return pts

def _shield(x0, y0, x1, y1, rim=2):
    """Steel heater shield in the pixel box x0..x1, y0..y1: bevelled rim, lit left half, centre ridge, rivets."""
    l = G(24, 24, sc=1); cx = (x0 + x1 + 1) / 2
    l.POLY(_heater(x0, y0, x1 + 1, y1 + 1), "M"); l.POLY(_heater(x0 + rim, y0 + rim, x1 + 1 - rim, y1 + 1 - rim * 1.6), "m")
    l.finish(shade=False); g = l.g; ridge = int(cx)
    for Y in range(24):
        for X in range(24):
            if g[Y][X] == "m" and X < ridge: g[Y][X] = "X"
    for Y in range(24):                                   # rim bevel: lit on the top/left, dark on the bottom/right
        for X in range(24):
            if g[Y][X] != "M": continue
            if g[Y - 1][X] == "k" or g[Y][X - 1] == "k": g[Y][X] = "X" if X < ridge else "m"
            elif (Y + 1 < 24 and g[Y + 1][X] == "k") or (X + 1 < 24 and g[Y][X + 1] == "k"): g[Y][X] = "V"
    for Y in range(24):                                   # centre ridge: a lit edge and a shadow edge
        if g[Y][ridge] in "mX": g[Y][ridge - 1] = "n"; g[Y][ridge] = "M"
    for Y in range(y0 + rim + 1, y0 + rim + 5):           # shine on the lit half
        if g[Y][x0 + rim + 1] == "X": g[Y][x0 + rim + 1] = "n"
    for X, Y in ((x0 + 1, y0 + 1), (x1 - 1, y0 + 1), (ridge - 1, y0 + 1), (ridge, y0 + 1)):
        if g[Y][X] not in ".k": g[Y][X] = "y"
    return l

@icon("save")             # steel heater shield
def _(): return _shield(3, 1, 20, 22)

@icon("save_front")       # the shield held in front of the breastplate
def _(): return _plate().over(_shield(6, 9, 17, 23, rim=1))

def crest(bg, symbol, sym_outline=True, sym_shade=True):
    g = G(); g.D(8, 8, 7.4, "y"); g.D(8, 8, 6.4, bg); g.finish(shade=False)
    s = G(); r = symbol(s)
    if r is None: s.finish(outline=sym_outline, shade=sym_shade, bg=bg); r = s
    return g.over(r)

@icon("Industry")
def _():
    def sym(s): s.L(4, 12, 9, 7, "b", w=2); s.L(7, 4, 12, 9, "m", w=2)
    return crest("1", sym)

@icon("Prowess")
def _():
    def sword(flip):   # hand-drawn 24 x 24: tip up, hilt low; flip mirrors it
        g = G(24, 24, sc=1); F = (lambda x: 23 - x) if flip else (lambda x: x)
        g.POLY([(F(7.6), 15.4), (F(16.2), 5.4), (F(17.8), 5.2), (F(17.6), 6.8), (F(8.6), 16.4)], "s")   # blade
        g.L(min(F(5), F(9)), 13 if not flip else 17, max(F(5), F(9)), 17 if not flip else 13, "y", w=2) # crossguard
        g.L(F(7), 17, F(5), 19, "B", w=2); g.D(F(4.4) + (1 if flip else 0), 19.9, 1.5, "y")               # grip + pommel
        return g.finish(bg="2")
    def sym(s): return sword(False).over(sword(True))
    return crest("2", sym)

@icon("Cunning")
def _():
    def sym(s):
        s.D(8, 6.2, 3.2, "5"); s.POLY([(3.5, 14.5), (5.2, 8), (10.8, 8), (12.5, 14.5)], "5")
    g = crest("3", sym, sym_outline=False, sym_shade=False); g.P(7, 6, "y"); g.P(9, 6, "y"); g.P(11, 10, "m"); g.P(12, 9, "m"); return g

@icon("Piety")
def _():
    inside = lambda x, y: (x + .5 - 8) ** 2 + (y + .5 - 8) ** 2 <= 6.4 ** 2
    g = G(); g.D(8, 8, 7.4, "y"); g.D(8, 8, 6.4, "7"); g.finish(shade=False)
    b = G(); b.POLY([(6.9, 0.5), (9.1, 0.5), (12.6, 14), (3.4, 14)], "6")
    f = G(); f.POLY([(8, 6.0), (9.7, 8.2), (10, 10), (11.6, 15), (4.4, 15), (6, 10), (6.3, 8.2)], "d")
    for L_ in (b, f): L_.keep(lambda px, py: (px - 8) ** 2 + (py - 8) ** 2 <= 6.4 ** 2)
    return g.over(b).over(f)

@icon("initiative")       # two arrows >> (Dec 10 2026: back from the war horn, now "initiative_horn")
def _():
    g = G(24, 24, sc=1)
    for x0 in (1.0, 11.0):
        g.POLY([(x0, 3.5), (x0 + 4.6, 3.5), (x0 + 11, 12), (x0 + 4.6, 20.5), (x0, 20.5), (x0 + 6.4, 12)], "y")
    g.finish(); return g

@icon("initiative_horn")  # war horn sounding
def _():
    h = G(24, 24, sc=1); P0, P1, P2 = (2.5, 18.5), (5, 6), (15, 8.5)
    for i in range(61):
        t = i / 60; x = (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0]; y = (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]
        h.D(x, y, 1.0 + 3.4 * t ** 1.7, "y" if t < .07 or .34 < t < .39 or .66 < t < .71 else "w")
    h.finish()
    for X, Y, px, py in h._cells():                  # bell mouth: gold rim round a dark opening
        e = ((px - 17.6) / 1.9) ** 2 + ((py - 8.5) / 4.3) ** 2
        if e <= 1: h.g[Y][X] = "d" if ((px - 17.6) / 0.9) ** 2 + ((py - 8.5) / 3.1) ** 2 <= 1 else "y"
    for r0 in (6.2, 8.6): h.RING(15, 8.5, r0, r0 + .9, "F", clip=lambda x, y: x > 15 and abs(y + .5 - 8.5) <= (x + .5 - 15) * .75)
    return h

@icon("initiative_bolt")  # lightning bolt
def _():
    g = G(24, 24, sc=1); g.POLY([(13.5, .5), (5, 13), (10.5, 13), (7.5, 23.5), (19, 9), (13.2, 9), (17, .5)], "y"); g.finish()
    g.PX(12, 3, "s"); g.PX(11, 4, "s"); return g

@icon("initiative_arrow") # first arrow loosed
def _():
    g = G(24, 24, sc=1); g.L(4, 19, 17, 6, "b", w=2); g.POLY([(15.5, 3.5), (21.5, 1.5), (19.5, 7.5)], "m")
    g.POLY([(1.5, 17.5), (5, 17.5), (6.5, 19), (5, 20.5), (2.5, 21.5)], "c"); g.finish()
    g.L(1, 12, 6, 7, "T"); g.L(8, 22, 12, 18, "T"); return g

@icon("strike")
def _():
    g = G(); g.L(6, 6, 12, 12, "s", w=2); g.L(3, 7, 7, 3, "y"); g.L(2, 2, 4, 4, "b"); g.finish()
    for x, y in ((14, 11), (11, 14), (14, 14)): g.P(x, y, "f")
    return g

@icon("parry")            # a sword catching a mace
def _():
    m = G(); m.L(6, 6, 13, 13, "b"); m.D(4.2, 4.2, 2.8, "m"); m.finish()
    for x, y in ((4, 0), (0, 4), (1, 1)): m.P(x, y, "k")
    s = G(); s.L(4, 11, 13, 2, "s"); s.L(5, 11, 13, 3, "s"); s.L(2, 10, 5, 13, "y"); s.L(1, 14, 2, 13, "b"); s.finish()
    m.over(s)
    for x, y in ((10, 9), (11, 10), (9, 11), (12, 8)): m.P(x, y, "y")
    return m

@icon("heal")
def _():
    g = G(); g.R(3, 3, 12, 12, "s"); g.R(7, 4, 8, 11, "c"); g.R(4, 7, 11, 8, "c"); return g.finish()

for n, g in ICONS.items():
    assert all(len(r) == len(g.g[0]) for r in g.g), n
    assert all(c in PAL or c == "." for r in g.g for c in r), (n, {c for r in g.g for c in r} - set(PAL) - {"."})


# ---------------------------------------------------------------- card text -> tokens
# Standing pips = the Standing's rank (an Envoy's starting Authority there): data STANDING_RANK, loaded with set_standing().
# The values here are only the fallback when no data is loaded (designer, Dec 5 2026: Rising shows 2 pips = Authority 2).

# ---- Dec 13 2026 candidates for the board's resource strip; the designer picked (Dec 13): Edicts = edict_sealed, Armies = army_banner,
# Settlements = sett_town, Renown = renown_laurel, Public Order = order_candles (aliases below). The others stay as options. ----
@icon("edict_sealed")      # a proclamation, rolled top and bottom, with a red wax seal and ribbons
def _():
    g = G(); g.R(4, 2, 11, 12, "w"); g.R(3, 1, 12, 2, "t"); g.R(3, 12, 12, 13, "t")
    for y in (4, 6, 8): g.R(5, y, 10, y, "W")
    g.R(6, 12, 6, 15, "c"); g.R(9, 12, 9, 15, "c"); g.D(7.9, 11.4, 2.3, "c"); g.finish(); g.P(7, 11, "C"); g.P(8, 11, "C"); return g

@icon("edict_roll")        # a rolled scroll tied with a red ribbon
def _():
    g = G(); g.R(2, 5, 13, 10, "w"); g.D(2, 7.9, 2.6, "t"); g.D(14, 7.9, 2.6, "t"); g.R(7, 4, 8, 11, "c")
    g.L(7, 11, 5, 14, "c", 2); g.L(8, 11, 10, 14, "c", 2); g.finish(); g.D(14, 7.9, 1.0, "T"); return g

@icon("edict_quill")       # a quill over a written page
def _():
    g = G(); g.R(2, 4, 11, 14, "w")
    for y in (6, 8, 10, 12): g.R(3, y, 9, y, "W")
    g.finish()
    q = G(); q.POLY([(15, 0), (15.6, 1.6), (9.5, 9.5), (7.6, 10.4), (8.6, 8.4)], "s"); q.L(14, 1, 7, 12, "T"); q.finish(); q.P(7, 12, "k")
    return g.over(q)

@icon("army_banner")       # a war banner, swallow-tailed, on a pole
def _():
    g = G(); g.R(3, 2, 3, 15, "b"); g.POLY([(4, 2), (15, 2), (11.5, 5.6), (15, 9.2), (4, 9.2)], "c"); g.finish()
    g.D(8, 5.6, 1.7, "y"); g.D(3.5, 1.2, 1.2, "y"); return g

@icon("army_helm")         # a great helm with an eye slit and a red crest
def _():
    g = G(); g.R(3, 5, 12, 14, "m"); g.D(7.9, 5.6, 4.9, "m", clip=lambda x, y: y <= 6); g.POLY([(6, 1.6), (10, 1.6), (8, 0)], "c"); g.finish()
    g.R(4, 8, 11, 8, "k"); g.R(7, 9, 8, 13, "M")
    for y in (10, 12): g.P(5, y, "k"); g.P(10, y, "k")
    return g

@icon("army_spears")       # three spears raised together
def _():
    g = G()
    for x in (3, 8, 13): g.R(x, 5, x, 15, "b"); g.POLY([(x - 1.3, 5.2), (x + .5, 0), (x + 2.3, 5.2)], "m")
    g.R(2, 10, 14, 10, "c"); return g.finish()

@icon("sett_keep")         # a stone keep with battlements and a gate
def _():
    g = G(); g.R(3, 5, 12, 14, "t"); g.R(2, 3, 4, 5, "t"); g.R(7, 3, 8, 5, "t"); g.R(11, 3, 13, 5, "t"); g.finish()
    g.R(7, 10, 8, 14, "d"); g.P(5, 7, "k"); g.P(10, 7, "k"); g.R(4, 9, 11, 9, "T"); return g

@icon("sett_houses")       # two houses with red roofs
def _():
    g = G(); g.R(1, 9, 7, 14, "w"); g.POLY([(0, 9.6), (4, 5), (8, 9.6)], "c"); g.R(8, 7, 14, 14, "w"); g.POLY([(7, 7.6), (11, 2.4), (15.6, 7.6)], "c")
    g.finish(); g.R(3, 11, 4, 14, "d"); g.R(10, 10, 11, 14, "d"); g.P(13, 9, "k"); return g

@icon("sett_town")         # a walled town: wall and gate in front, a spire behind
def _():
    g = G(); g.R(9, 4, 12, 9, "w"); g.POLY([(8.4, 4.4), (10.5, 0), (12.6, 4.4)], "c"); g.R(1, 9, 14, 14, "t")
    for x in (1, 4, 7, 10, 13): g.R(x, 8, x + 1, 9, "t")
    g.finish(); g.D(7.9, 12.6, 2.0, "d"); g.R(6, 13, 9, 14, "d"); return g

@icon("renown_laurel")     # a laurel wreath tied with a red ribbon
def _():
    g = G(); g.RING(8, 8, 3.8, 6.4, "l", clip=lambda x, y: y >= 3 and not (6 <= x <= 9 and y >= 11)); g.finish()
    for x, y in ((3, 6), (4, 10), (12, 6), (11, 10), (6, 3), (9, 3)): g.P(x, y, "L")
    r = G(); r.D(8, 13, 1.4, "c"); r.L(7, 13, 5, 15, "c"); r.L(8, 13, 10, 15, "c"); r.finish(); return g.over(r)

@icon("renown_crown")      # a gold crown with jewels
def _():
    g = G(); g.R(3, 9, 12, 12, "y"); g.POLY([(3, 9.6), (3, 4), (5.6, 7.2), (8, 2.6), (10.4, 7.2), (13, 4), (13, 9.6)], "y"); g.finish()
    g.P(8, 10, "c"); g.P(5, 10, "E"); g.P(11, 10, "E"); return g

@icon("renown_medal")      # a star medal on a red ribbon
def _():
    g = G(); g.POLY([(4, 0), (8, 6.4), (12, 0)], "c"); g.R(7, 0, 8, 1, "C"); g.D(8, 10.2, 4.7, "y"); g.finish()
    g.POLY([(8, 6.6), (9, 9.2), (11.6, 9.4), (9.6, 11), (10.4, 13.6), (8, 12.2), (5.6, 13.6), (6.4, 11), (4.4, 9.4), (7, 9.2)], "Y"); return g

@icon("order_scales")      # scales of justice
def _():
    g = G(); g.R(7, 2, 8, 13, "b"); g.R(4, 13, 11, 14, "b"); g.R(2, 3, 13, 4, "y"); g.D(7.9, 2, 1.3, "y")
    g.L(2, 4, 1, 8, "T"); g.L(2, 4, 4, 8, "T"); g.L(13, 4, 11, 8, "T"); g.L(13, 4, 15, 8, "T")
    g.D(2.6, 8.6, 2.6, "y", clip=lambda x, y: y >= 9); g.D(13.4, 8.6, 2.6, "y", clip=lambda x, y: y >= 9); return g.finish()

@icon("order_candles")     # Faith and Doubt side by side: a lit candle and a smoking one
def _():
    g = G(); g.R(2, 7, 5, 12, "s"); g.R(10, 7, 13, 12, "t"); g.R(1, 13, 14, 14, "m"); g.P(2, 8, "Z")
    f = G(); f.POLY([(3.6, 1.2), (5.6, 4.6), (3.6, 6.4), (1.6, 4.6)], "f"); f.D(3.6, 4.4, 1.0, "y"); f.finish(shade=False)
    g.finish(); g.over(f); g.P(4, 6, "d"); g.P(11, 6, "d")
    for x, y in ((11, 5), (10, 4), (10, 3), (11, 2), (12, 1)): g.P(x, y, "u")
    return g

# Dec 13 2026 (designer asked for the Army card's stat labels as icons): Morale, AP, Size had none (Endurance uses the map's status icon)
@icon("morale")            # a red heart
def _():
    g = G(); g.D(5.2, 5.6, 3.3, "c"); g.D(10.8, 5.6, 3.3, "c"); g.POLY([(2.1, 7), (13.9, 7), (8, 14.2)], "c"); g.finish()
    g.P(4, 4, "s"); g.P(5, 3, "s"); return g

@icon("ap_shield")         # (first draft) an arrow through a shield
def _():
    g = _shield(2, 4, 15, 21, rim=1)
    a = G(24, 24, sc=1); a.L(11, 12, 20, 3, "b", w=2); a.POLY([(3.5, 20.5), (13.2, 13.6), (10.4, 10.8)], "s")
    a.POLY([(18.5, 1), (22.5, 1), (22.5, 5), (20.5, 6.5), (17, 3)], "c"); a.finish()
    for x, y in ((2, 15), (3, 16), (8, 21), (9, 22)): a.PX(x, y, "f")
    return g.over(a)

def _split(g, gap=2, drop=1, x0=12, shards=()):
    """Break a 24 x 24 icon in two along a jagged line near column x0: the right piece moves gap right and drop down."""
    cut = lambda y: x0 + (1 if (y // 3) % 2 else -1)
    out = G(24, 24, sc=1)
    for y in range(24):
        for x in range(24):
            c = g.g[y][x]
            if c in ".k": continue
            if x < cut(y): out.PX(x - 1, y, c)
            else: out.PX(x + gap - 1, y + drop, c)
    out.finish(shade=False)
    for x, y, c in shards: out.PX(x, y, c)
    return out

@icon("ap_plate")          # broken armour: a breastplate split in two
def _():
    t = G(24, 24, sc=1)
    t.POLY([(4.5, 2.5), (9, 2.5), (12, 6), (15, 2.5), (19.5, 2.5), (20.5, 9), (18.5, 12), (18.5, 21.5), (5.5, 21.5), (5.5, 12), (3.5, 9)], "m"); t.finish()
    for y in range(7, 18): t.PX(11, y, "s")
    t.R(6, 15, 18, 15, "M"); t.R(6, 18, 18, 18, "M"); t.PX(8, 5, "s"); t.PX(7, 6, "s")
    return _split(t, gap=2, drop=2, x0=13, shards=((14, 1, "m"), (16, 3, "M"), (22, 1, "m"), (3, 23, "M")))

@icon("ap_helm")           # broken armour: a great helm cracked open
def _():
    g = G(24, 24, sc=1); g.POLY([(5, 7), (8, 3.5), (16, 3.5), (19, 7), (19, 21), (5, 21)], "m"); g.POLY([(10, 1.5), (14, 1.5), (12, 0)], "c"); g.finish()
    g.R(6, 10, 18, 11, "k"); g.R(11, 12, 12, 19, "M")
    for y in (14, 17): g.PX(7, y, "k"); g.PX(16, y, "k")
    return _split(g, gap=2, drop=1, x0=13, shards=((20, 1, "m"), (22, 4, "M"), (21, 7, "m")))

@icon("size_three")        # (first draft) three figures
def _():
    g = G()
    for cx, c in ((3.6, "t"), (12.4, "t"), (8, "m")):
        b = G(); b.D(cx, 4.6 if c == "m" else 6.2, 2.4, "h"); b.POLY([(cx - 3.2, 15), (cx - 3.2, 10.6 if c == "m" else 12), (cx, 8.2 if c == "m" else 9.6), (cx + 3.2, 10.6 if c == "m" else 12), (cx + 3.2, 15)], c); b.finish()
        g.over(b)
    return g

def _soldier(cx, top, tabard="c"):
    """A spearman, 24 x 24 pixel space: kettle helmet, face, tabard, spear held upright at his right."""
    b = G(24, 24, sc=1)
    b.L(cx + 4, top - 6, cx + 4, top + 15, "b"); b.POLY([(cx + 2.8, top - 5.5), (cx + 4.5, top - 10), (cx + 6.2, top - 5.5)], "m")
    b.D(cx + .5, top + 2.2, 2.6, "m", clip=lambda x, y: y <= top + 2); b.R(cx - 3, top + 2, cx + 3, top + 2, "m")
    b.R(cx - 1, top + 3, cx + 1, top + 4, "h")
    b.POLY([(cx - 3.5, top + 23), (cx - 3.5, top + 7.5), (cx - 1.5, top + 5.5), (cx + 2.5, top + 5.5), (cx + 4.5, top + 7.5), (cx + 4.5, top + 23)], tabard)
    b.finish(); b.R(cx - 3, top + 11, cx + 3, top + 11, "d"); return b

@icon("size_ranks")        # troops: three spearmen, the middle one forward
def _():
    g = G(24, 24, sc=1)
    for s_ in (_soldier(3, 10, "a"), _soldier(17, 10, "a"), _soldier(10, 12, "c")): g.over(s_)
    return g

@icon("size_wall")         # troops: a shield wall, helmets and spears above
def _():
    g = G(24, 24, sc=1)
    for cx in (4, 12, 20):
        h = G(24, 24, sc=1); h.L(cx + 2, 0, cx + 2, 12, "b"); h.POLY([(cx + 1, 2.5), (cx + 2.5, -1), (cx + 4, 2.5)], "m")
        h.D(cx + .5, 9.5, 3, "m", clip=lambda x, y: y <= 9); h.R(cx - 3, 9, cx + 3, 9, "m"); h.finish(); g.over(h)
    for x0 in (0, 8, 16):
        sh = G(24, 24, sc=1); sh.POLY(_heater(x0 + .5, 11, x0 + 8.5, 23.5), "c"); sh.finish(); sh.R(x0 + 4, 12, x0 + 4, 21, "y"); g.over(sh)
    return g

for _alias, _pick in (("edict", "edict_sealed"), ("army", "army_banner"), ("settlement", "sett_town"), ("renown", "renown_laurel"), ("public_order", "order_candles"),
                      ("ap", "ap_helm"), ("size", "size_ranks")):
    ICONS[_alias] = ICONS[_pick]   # the chosen icons (designer, Dec 13 2026)

STAND = {"Rising": 2, "Established": 3, "Sovereign": 4}


def set_standing(rank):
    """Take the pip counts from the data's STANDING_RANK (in place: modules that imported STAND see the change)."""
    new = {k: rank[k] for k in ("Rising", "Established", "Sovereign") if k in (rank or {})}
    if new:
        STAND.clear(); STAND.update(new)
DOMS = ("Industry", "Prowess", "Cunning", "Piety")
NUM = r"([+\-\u2212]\d+(?:,\d{3})*)"      # not a comma that ends a clause
# stat word -> icon, and whether a positive number is good for the holder (None: neither, the number stays ink-coloured)
# (word, icon, colour): True = a positive number helps the holder, False = a positive number hurts, None = no colour,
# "always" = helps the holder either way (designer, Dec 5 2026: Siege Timer -1 speeds your sieges, +1 slows sieges on you;
# Speed and Authority on a card raise yours or lower other players')
STATS = [("Upkeep", "upkeep", False), ("Supply", "supply", False), ("Gold", "gold", True), ("Faith", "faith", True),
         ("Doubt", "doubt", False), ("Influence", "influence", True), ("Authority", "authority", "always"),
         ("Craft", "craft", True), ("Speed", "speed", "always"), ("Build Timer", "build_timer", False), ("Repair Timer", "repair_timer", False),
         ("Siege Timer", "siege_timer", "always"), ("Initiative", "initiative", True),
         # Dec 13 2026 (designer): the board's resource icons, for card text written "<word> +N" (none in the data yet)
         ("Public Order", "public_order", True), ("Renown", "renown", True), ("Edicts", "edict", True), ("Envoys", "edict", True),
         ("Armies", "army", True), ("Settlements", "settlement", True)]


def runs(text, seasons="", join_stats=False):
    """Card text -> tokens: ("t", text) | ("n", number, good) | ("i", icon, label) | ("req", Domain, pips) | ("br",).
    Clauses ("; ") start new lines; join_stats=True keeps neighbouring stat-only clauses ("Craft +2; Supply -500") on
    one line. seasons: "" = the tree Season icons, "_land" = the landscape ones."""
    out, prev = [], False
    for cl in re.split(r";\s*", text):
        toks = _clause(cl, seasons)
        stat = bool(toks) and all((t[0] == "n") or (t[0] == "i" and not t[2].startswith("In ")) or (t[0] == "t" and not t[1].strip())
                                  for t in toks)
        if out:
            out.append(("t", "   ") if join_stats and stat and prev else ("br",))
        out += toks; prev = stat
    return out


def _clause(text, seasons):
    toks = [("t", text)]

    def split(rx, fn):
        nonlocal toks
        out = []
        for tk in toks:
            if tk[0] != "t":
                out.append(tk); continue
            s, last = tk[1], 0
            for m in re.finditer(rx, s):
                if m.start() > last: out.append(("t", s[last:m.start()]))
                out.extend(fn(m)); last = m.end()
            if last < len(s): out.append(("t", s[last:]))
        toks = out

    split(r"\b(Rising|Established|Sovereign) (Industry|Prowess|Cunning|Piety)\b", lambda m: [("req", m.group(2), STAND[m.group(1)])])
    split(r"\bIn (Spring|Summer|Fall|Winter):\s*", lambda m: [("i", m.group(1).lower() + seasons, f"In {m.group(1)}"), ("t", " ")])
    for word, ic, gp in STATS:
        def f(m, word=word, ic=ic, gp=gp):
            v = m.group(1)
            good = True if gp == "always" else None if gp is None else ((not v.startswith(("-", "\u2212"))) == gp)
            return [("n", v, good), ("i", ic, f"{word} {v}")]
        split((r"(?<!Max )" if word == "Influence" else "") + r"\b" + word + " " + NUM, f)
    split(r"\bExtort (\d+(?:,\d{3})*)", lambda m: [("i", "extort", f"Extort {m.group(1)}"), ("n", m.group(1), True)])
    return toks


# ---------------------------------------------------------------- PDF (reportlab)
GOOD, BAD = "#1f6a25", "#a51d16"            # numbers on parchment
GOOD_DK, BAD_DK = "#c2f5c0", "#ffd0c8"      # numbers on a dark Domain band


def pdf_icon(c, name, x, y, h):
    """Draw icon `name` with its bottom-left corner at (x, y), h points tall. Returns its width."""
    from reportlab.lib.colors import HexColor
    g = ICONS[name].g; H, W = len(g), len(g[0]); p = h / H; e = p * .08    # e: overlap so no hairline seams show
    for r, row in enumerate(g):
        X = 0
        while X < W:
            ch = row[X]
            if ch == ".":
                X += 1; continue
            X1 = X
            while X1 + 1 < W and row[X1 + 1] == ch: X1 += 1
            c.setFillColor(HexColor(PAL[ch])); c.rect(x + X * p, y + (H - 1 - r) * p - e, (X1 - X + 1) * p + e, p + e, stroke=0, fill=1)
            X = X1 + 1
    return W * p


def _pip_grid(n):
    """(columns, rows) of n pips: one column up to 3, then two columns (4 = a 2 x 2 square)."""
    cols = 1 if n <= 3 else 2
    return cols, -(-n // cols)


def pip_w(n, h):
    """Width of n pips beside an icon h tall."""
    s = h * .3; cols, _ = _pip_grid(n)
    return cols * s + (cols - 1) * s * .22


def pdf_pips(c, n, x, y, h):
    """n gold diamonds centred in the band y .. y + h (see _pip_grid). Returns the width used."""
    from reportlab.lib.colors import HexColor
    s = h * .3; gap = s * .22; cols, rows = _pip_grid(n); tot = rows * s + (rows - 1) * gap; y0 = y + (h - tot) / 2
    c.setFillColor(HexColor("#ffd84a")); c.setStrokeColor(HexColor(PAL["k"])); c.setLineWidth(max(.3, s * .13))
    for i in range(n):
        cx, cy = x + s / 2 + (i % cols) * (s + gap), y0 + (rows - 1 - i // cols) * (s + gap) + s / 2
        pth = c.beginPath(); pth.moveTo(cx, cy + s / 2); pth.lineTo(cx + s / 2, cy); pth.lineTo(cx, cy - s / 2); pth.lineTo(cx - s / 2, cy); pth.close()
        c.drawPath(pth, stroke=1, fill=1)
    return pip_w(n, h)


def _iw(name, ih):
    g = ICONS[name].g
    return ih * len(g[0]) / len(g)


def pdf_layout(c, toks, fs, maxw, font, bold, ih=None):
    """Greedy wrap of runs() tokens into lines no wider than maxw. A number stays glued to its icon.
    Returns (lines, icon height); lines = [(height, [(piece, x, width), ...]), ...]. Draw them with pdf_draw()."""
    ih = ih or fs * 1.22; pad = ih * .07
    seq = []
    for tk in toks:
        if tk[0] == "t":
            for part in re.split(r"( +)", tk[1]):
                if part: seq.append(("SP", len(part)) if part.startswith(" ") else ("t", part))
        elif tk[0] == "br":
            seq.append(("BR",))
        else:
            seq.append(tk)

    def width(p):
        k = p[0]
        if k == "t": return c.stringWidth(p[1], font, fs)
        if k == "n": return c.stringWidth(p[1], bold, fs) + pad
        if k == "i": return _iw(p[1], ih) + 2 * pad
        if k == "req": return _iw(p[1], ih) + pip_w(p[2], ih) + 3 * pad
        return 0

    groups, seps, cur, sep = [], [], [], None       # groups of unbreakable pieces, and the gap / break before each
    for p in seq:
        if p[0] in ("SP", "BR"):
            if cur:
                groups.append(cur); seps.append(sep); cur = []; sep = p
            elif p[0] == "BR":
                sep = p
            continue
        cur.append(p)
    if cur: groups.append(cur); seps.append(sep)
    sp = c.stringWidth(" ", font, fs)
    lines, line, x = [], [], 0.0
    for g, s in zip(groups, seps):
        gw = sum(width(p) for p in g)
        gap = sp * min(s[1], 3) if s and s[0] == "SP" else sp
        if line and ((s and s[0] == "BR") or x + gap + gw > maxw):
            lines.append(line); line, x = [], 0.0
        elif line:
            x += gap
        for p in g:
            pw = width(p); line.append((p, x, pw)); x += pw
    if line: lines.append(line)
    out = []
    for ln in lines:
        has_ic = any(p[0] in ("i", "req") for p, _, _ in ln)
        out.append((max(fs * 1.16, ih * 1.0) if has_ic else fs * 1.16, ln))
    return out, ih


def pdf_height(lay):
    return sum(h for h, _ in lay[0])


def pdf_line_width(lay, i=-1):
    """Width of line i (default: the last line); 0 when there are no lines."""
    if not lay[0]: return 0.0
    ln = lay[0][i][1]
    return max(x + w for _, x, w in ln) if ln else 0.0


def pdf_draw(c, lay, x, y_top, fs, font, bold, ink, dark=False):
    """Draw pdf_layout() lines from y_top down; text in `ink`, numbers green / red when they help / hurt.
    dark=True: lighter green / red for a dark band. Returns the y below the last line."""
    from reportlab.lib.colors import HexColor
    lines, ih = lay; pad = ih * .07
    good, bad = (GOOD_DK, BAD_DK) if dark else (GOOD, BAD)
    y = y_top
    for lh, ln in lines:
        mid = y - lh / 2; base = mid - fs * .32; iy = mid - ih / 2
        for p, px, _ in ln:
            k = p[0]
            if k == "t":
                c.setFillColor(ink); c.setFont(font, fs); c.drawString(x + px, base, p[1])
            elif k == "n":
                c.setFillColor(ink if p[2] is None else HexColor(good if p[2] else bad)); c.setFont(bold, fs)
                c.drawString(x + px, base, p[1])
            elif k == "i":
                pdf_icon(c, p[1], x + px + pad, iy, ih)
            elif k == "req":
                w = pdf_icon(c, p[1], x + px + pad, iy, ih)
                pdf_pips(c, p[2], x + px + pad + w + pad, iy, ih)
        y -= lh
    return y
