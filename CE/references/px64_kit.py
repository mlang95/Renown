"""px64_kit.py - more parts for the 64 px map art (pixel_art64.py): towers, halls, stalls, water, boats, animals and small
people (the same 7 x 15 figures as the Armies). Art only."""
import math
from pixel_art64 import (SH, cv, px, put, get, done, hl, vl, line, fill, dots, part, m_rect, m_ell, m_poly, m_line,
                         wall, timber, gable, shed_roof, window, door, chimney, puff, barrel, crate, fence, tree, house,
                         beam, pole)
from pixel_hex import dome as _dome
import px64_troops as T


def tower(c, x, w, base, h, mat="t", top="cren", roof="r", wins=(), door_at=None, door_ch="d"):
    """a tower w wide, h tall, standing on base; top: cren (battlements), cone, spire (a tall cone), hip, flat"""
    y0 = base - h + 1
    wall(c, x, x + w - 1, y0, base, mat)
    if top == "cren":
        for i in range(w + 2):
            if i % 3 != 1: vl(c, x - 1 + i, y0 - 3, y0 - 1, "k")
            else: px(c, x - 1 + i, y0 - 1, "k")
        for i in range(w + 2):
            if i % 3 != 1 and 0 < i < w + 1:
                for y in (y0 - 2,): px(c, x - 1 + i, y, mat if i < w else SH.get(mat, mat))
        hl(c, x - 1, x + w, y0, "k")
    elif top in ("cone", "spire"):
        half = w // 2 + 1
        cx = x + w // 2
        hgt = half * (2 if top == "cone" else 4)
        for j in range(hgt + 1):
            hw = half * j / hgt
            for xx in range(int(round(cx - hw)), int(round(cx + hw)) + 1):
                ch = "k" if xx in (int(round(cx - hw)), int(round(cx + hw))) or j == hgt else (SH.get(roof, roof) if xx > cx else roof)
                px(c, xx, y0 - hgt + j, ch)
        px(c, cx, y0 - hgt - 1, "k")
    elif top == "hip":
        shed_roof(c, x - 1, x + w, y0, w // 2 + 1, roof)
    for wx, wy in wins: window(c, wx, wy)
    if door_at is not None: door(c, door_at, base, ch=door_ch)
def hall(c, x0, x1, base, wh, mat="w", roof="r", rh=6, wins=(), door_at=None, door_ch="b"):
    """a long hall seen side on: wall, hipped roof"""
    y0 = base - wh + 1
    wall(c, x0, x1, y0, base, mat)
    if mat == "w": timber(c, x0, x1, y0, base, [x for x in range(x0 + 8, x1 - 4, 8)], beam_y=y0 + 6)
    shed_roof(c, x0 - 2, x1 + 2, y0, rh, roof)
    for wx, wy in wins: window(c, wx, wy)
    if door_at is not None: door(c, door_at, base, ch=door_ch)
def dome(c, cx, cy, r, mat="y"): _dome(c, cx, cy, r, mat)
def cross(c, x, y, ch="y"):
    put(c, [".k.", "k" + ch + "k", ".k."], x - 1, y - 1)
    put(c, [".kkk.", "kk" + ch + "kk", "k" + ch * 3 + "k", "kk" + ch + "kk", ".k" + ch + "k.", ".kkk."], x - 2, y - 2)
def awning(c, x0, x1, y, a="c", b="s"):
    """a striped market awning, scalloped edge"""
    for yy in range(y, y + 4):
        for x in range(x0, x1 + 1):
            px(c, x, yy, "k" if yy == y or x in (x0, x1) else (a if (x - x0) // 3 % 2 == 0 else b))
    for x in range(x0, x1 + 1): px(c, x, y + 4, "k" if (x - x0) % 3 != 1 else (a if (x - x0) // 3 % 2 == 0 else b))
def stall(c, x, base, w=16, a="c", b="s", goods=("y", "c", "l")):
    """a market stall: awning on two posts, a counter with goods"""
    for p in (x, x + w - 3): pole(c, p, base - 14, base)
    awning(c, x - 1, x + w, base - 17, a, b)
    beam(c, x, x + w - 1, base - 6)
    for i in range(x + 2, x + w - 2, 3):
        g = goods[(i - x) // 3 % len(goods)]
        put(c, [".k.", "k" + g + "k"], i, base - 8)
def water(c, x0, x1, y0, y1, edge=True):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px(c, x, y, "k" if edge and y == y0 else ("E" if (x + 2 * y) % 7 == 0 or y > y1 - 1 else "e"))
    for x in range(x0 + 2, x1, 6): px(c, x, y0 + 2, "s") if y1 - y0 > 2 else None
def boat(c, x, y, w=20, hull="b", sail=None, mast=True):
    """a hull w long floating with its waterline at y; an optional square sail (owner colour p, or s)"""
    part(c, m_poly([(x, y - 4), (x + w, y - 4), (x + w - 3, y + 1), (x + 3, y + 1)]), hull, sw=2)
    hl(c, x + 2, x + w - 2, y - 2, SH.get(hull, hull))
    if mast:
        mx = x + w // 2
        vl(c, mx, y - 24, y - 5, "k"); vl(c, mx + 1, y - 24, y - 5, "b"); hl(c, mx - 7, mx + 9, y - 18, "b")
        if sail:
            part(c, m_poly([(mx - 6, y - 17), (mx + 8, y - 17), (mx + 9, y - 7), (mx - 7, y - 7)]), sail, sw=2)
            hl(c, mx - 6, mx + 8, y - 13, SH.get(sail, sail)) if sail != "p" else hl(c, mx - 6, mx + 8, y - 13, "P")
def wagon(c, x, base, w=20, cover="s", load=None):
    part(c, m_rect(x, base - 9, x + w, base - 5), "b", sw=1)
    for wx in (x + 4, x + w - 4):
        part(c, m_ell(wx, base - 3, 3.4, 3.4), "b", sw=0); px(c, wx, base - 3, "k")
        for (a, b) in ((wx - 2, base - 3), (wx + 2, base - 3), (wx, base - 5), (wx, base - 1)): px(c, a, b, "B")
    if cover:
        part(c, m_ell(x + w / 2 + .5, base - 9, w / 2 + .5, 8), cover, sw=3, bottom=False)
        hl(c, x, x + w, base - 9, "k")
        for hx in range(x + 4, x + w - 2, 5): vl(c, hx, base - 15, base - 10, SH.get(cover, cover))
    elif load:
        for i in range(x + 2, x + w - 3, 4): part(c, m_ell(i + 2, base - 11, 2.5, 2.4), load, sw=1)
    line(c, x, base - 7, x - 6, base - 4, "k")
def flagpole(c, x, top, base, ch="p"):
    pole(c, x - 1, top, base)
    put(c, ["kkkkk", "k" + ch * 3 + "k", "k" + ch * 2 + "k.", "kk..."], x + 2, top)
def sack(c, x, base, ch="s"):
    part(c, m_poly([(x, base + 1), (x + 1, base - 4), (x + 3, base - 6), (x + 5, base - 4), (x + 6, base + 1)]), ch, sw=1, bottom=False)
    px(c, x + 3, base - 7, "k")
def target(c, x, base, r=6):
    part(c, m_ell(x, base - 11, r, r), "s", sw=0)
    fill(c, {p for p in m_ell(x, base - 11, r - 1.5, r - 1.5) if get(c, *p) != "k"}, "c")
    fill(c, {p for p in m_ell(x, base - 11, r - 3, r - 3)}, "s")
    fill(c, m_ell(x, base - 11, 1.3, 1.3), "y")
    line(c, x - 4, base, x - 1, base - 6, "k"); line(c, x + 4, base, x + 1, base - 6, "k")
def tent2(c, x, base, w, h, a="c", b="s"):
    """a striped pavilion: a round tent with a scalloped valance and a pennant"""
    cx = x + w / 2
    part(c, m_poly([(x, base - h * .45), (cx, base - h), (x + w, base - h * .45)]), a, sw=2, bottom=False)
    body = m_rect(x + 1, int(base - h * .45), x + w - 1, base)
    part(c, body, a, sw=2, bottom=False)
    for (p, q) in body:
        if get(c, p, q) in (a, SH.get(a, a)) and (p - x) // 3 % 2 == 1: px(c, p, q, b if get(c, p, q) == a else SH.get(b, b))
    for p in range(x, x + w + 1): px(c, p, int(base - h * .45), "k")
    door(c, int(cx) - 2, base, w=3, h=int(h * .3), ch="d")
    vl(c, int(cx), int(base - h) - 5, int(base - h), "k")
    put(c, ["kkk", "kpk", "kk."], int(cx) + 1, int(base - h) - 5)
def column(c, x, y0, y1, mat="s"):
    vl(c, x, y0, y1, "k"); vl(c, x + 1, y0, y1, mat); vl(c, x + 2, y0, y1, SH.get(mat, mat)); vl(c, x + 3, y0, y1, "k")
def palisade(c, x0, x1, base, h=12):
    for x in range(x0, x1 + 1, 3):
        part(c, m_rect(x, base - h + 1, x + 2, base), "b", sw=0, bottom=False)
        put(c, [".k.", "kbk"], x, base - h - 1)
def clock(c, x, y):
    put(c, [".kkk.", "kyyYk", "kykYk", "kyyYk", ".kkk."], x, y)
def coins(c, x, base, n=3):
    for i in range(n):
        for j in range(3 - i % 2):
            put(c, [".kkk.", "kyyYk", ".kkk."], x + i * 4, base - 2 - j * 2)


# ---------------------------------------------------------------- animals (side on, facing left; base = the hoof row)
def horse(c, x, base, coat="b", mane="d", tack=None):
    """a horse standing side on, 23 x 21, its muzzle at x"""
    S = SH.get(coat, coat)
    for lx in (x + 10, x + 18): part(c, m_rect(lx, base - 7, lx + 2, base), S, sw=0, bottom=False)      # far legs
    for (a, b) in m_line(x + 20, base - 13, x + 22, base - 6, 2): px(c, a, b, mane)                     # tail
    for (a, b) in m_line(x + 20.5, base - 13, x + 23, base - 6): px(c, a, b, "k")
    part(c, m_ell(x + 14, base - 10, 7.5, 4.3), coat, sw=2)                                              # barrel
    for lx in (x + 8, x + 16): part(c, m_rect(lx, base - 7, lx + 2, base), coat, sw=0, bottom=False)     # near legs
    for lx in (x + 8, x + 10, x + 16, x + 18): hl(c, lx, lx + 2, base, "k"); px(c, lx + 1, base - 1, "d")
    part(c, m_poly([(x + 6, base - 9), (x + 11, base - 13), (x + 8, base - 19), (x + 4, base - 16)]), coat, sw=1, bottom=False)  # neck
    part(c, m_poly([(x + 4, base - 21), (x + 8, base - 19.5), (x + 3.5, base - 13), (x - .5, base - 13.5), (x + .5, base - 16)]), coat, sw=1)  # head
    px(c, x + 5, base - 22, "k"); px(c, x + 6, base - 22, "k"); px(c, x + 6, base - 21, coat)            # ears
    px(c, x + 4, base - 18, "k")                                                                          # eye
    px(c, x + 1, base - 15, SH.get(coat, coat)); px(c, x + 1, base - 14, "k")                           # nostril
    for (a, b) in m_line(x + 7, base - 20, x + 10.5, base - 13.5): px(c, a, b, mane)                     # mane
    for (a, b) in m_line(x + 8, base - 20, x + 11.5, base - 13.5): px(c, a, b, "k")
    if tack == "saddle":
        part(c, m_poly([(x + 11, base - 15), (x + 17, base - 15), (x + 17, base - 11), (x + 11, base - 11)]), "c", sw=1)
        vl(c, x + 14, base - 11, base - 7, "k")
    elif tack == "pack":
        part(c, m_rect(x + 10, base - 18, x + 19, base - 12), "s", sw=1)
        hl(c, x + 11, x + 18, base - 15, "b")
def cow(c, x, base, coat="s", patch="k"):
    """a cow side on, 24 x 15, facing left"""
    for lx in (x + 8, x + 18): part(c, m_rect(lx, base - 6, lx + 2, base), SH.get(coat, coat), sw=0, bottom=False)
    line(c, x + 22, base - 11, x + 23, base - 4, "k"); px(c, x + 23, base - 3, "d")
    body = m_poly([(x + 5, base - 13), (x + 21, base - 13), (x + 22.5, base - 11), (x + 22, base - 5), (x + 6, base - 5), (x + 4.5, base - 9)])
    part(c, body, coat, sw=2)
    for (a, b, r) in ((x + 12, base - 10, 2.6), (x + 18, base - 8, 2), (x + 8, base - 7, 1.6)):
        for (p, q) in m_ell(a, b, r, r * .8):
            if get(c, p, q) in (coat, SH.get(coat, coat)) and (p, q) in body: px(c, p, q, patch)
    for lx in (x + 6, x + 16): part(c, m_rect(lx, base - 6, lx + 2, base), coat, sw=0, bottom=False)
    for lx in (x + 6, x + 8, x + 16, x + 18): hl(c, lx, lx + 2, base, "k")
    part(c, m_poly([(x + 1, base - 14), (x + 6, base - 14), (x + 6.5, base - 9), (x + 3, base - 6.5), (x - .5, base - 7.5)]), coat, sw=1)
    fill(c, m_rect(x, base - 9, x + 3, base - 8), "h"); px(c, x + 1, base - 9, "j")
    px(c, x + 3, base - 12, "k")
    put(c, ["k...k", "kZ.Zk"], x + 1, base - 16)
    part(c, m_ell(x + 16, base - 5, 1.6, 1.2), "h", sw=0, bottom=False)
def sheep(c, x, base, wool="s"):
    for lx in (x + 4, x + 10): vl(c, lx, base - 3, base, "k")
    fleece = m_ell(x + 8, base - 6, 5.6, 3.6) | m_ell(x + 5, base - 7.5, 3, 2.5) | m_ell(x + 11, base - 7.5, 3, 2.5)
    part(c, fleece, wool, sw=2)
    for (p, q) in fleece:
        if get(c, p, q) == wool and (p + q) % 4 == 0: px(c, p, q, SH.get(wool, wool))
    for lx in (x + 5, x + 11): vl(c, lx, base - 3, base, "k")
    put(c, [".kk.", "kddk", "kdkk", ".kk."], x - 1, base - 10)
def chicken(c, x, base, ch="s"):
    put(c, [".kc...", "kkyk..", "kssskk", ".kssZk", "..kkk.", "..y.y."], x, base - 5)
def pig(c, x, base):
    part(c, m_ell(x + 7, base - 4, 6, 3.2), "h", sw=2)
    put(c, ["kk.", "khk", "kjk"], x, base - 6)
    for lx in (x + 3, x + 10): vl(c, lx, base - 1, base, "k")
def fish(c, x, y, ch="e"):
    put(c, [".kkkk.k", "k" + ch + "k" + ch * 2 + "kk", "k" + ch * 3 + SH.get(ch, ch) + "kk", ".kkkk.k"], x, y)
def bird(c, x, y):
    put(c, ["k.k", ".k."], x, y)


# ---------------------------------------------------------------- people (the Army figure, one at a time)
def person(c, x, top, head="bare", X="b", body="tunic", B="w", arm=None, dim=False):
    """a 7 x 15 figure; arm: None, or a tool held up at the right (hammer, staff, brush, bell, torch)"""
    f = T.figure(head, X, body, B)
    put(c, T.shade(f) if dim else f, x, top)
    if arm == "hammer":
        vl(c, x + 7, top + 4, top + 9, "b"); put(c, ["kkk", "kmk", "kkk"], x + 6, top + 2)
    elif arm == "staff":
        vl(c, x + 6, top - 2, top + 14, "b"); px(c, x + 6, top - 3, "k")
    elif arm == "torch":
        vl(c, x + 6, top + 2, top + 9, "b"); put(c, [".f.", "fyf", ".k."], x + 5, top - 1)
    elif arm == "brush":
        line(c, x + 6, top + 9, x + 9, top + 4, "b"); px(c, x + 9, top + 3, "c")
    elif arm == "basket":
        put(c, ["kkkkk", "kiIik", ".kkk."], x + 4, top + 8)
HOODS = {"monk": ("hood", "b", "rag", "b"), "nun": ("hood", "s", "tunic", "d"), "scholar": ("cap", "d", "tunic", "a"),
         "noble": ("bare", "y", "tunic", "a"), "jester": ("cap", "y", "stripe", "c"), "worker": ("bare", "b", "tunic", "w"),
         "guard": ("kettle", "m", "brig", "p"), "rogue": ("hood", "d", "rag", "u"), "pilgrim": ("hood", "i", "tunic", "i"),
         "merchant": ("cap", "c", "tunic", "y")}
def folk(c, x, top, kind="worker", arm=None, dim=False):
    h, X, b, B = HOODS[kind]
    person(c, x, top, h, X, b, B, arm, dim)
