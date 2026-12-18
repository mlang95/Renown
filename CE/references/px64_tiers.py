"""px64_tiers.py - Settlement tier pictures at the 64 px hex density (map:Hamlet .. map:Metropolis, 48 wide) for the
inspector; the map itself draws Settlements hex-filling (pixel_hex.py). Plus the battle screen's camp tent (bf:camp).
Owner colour: p on flags."""
from pixel_art64 import cv, px, put, hl, vl, part, m_rect, done, house, window, door, tent, campfire, wall
from px64_kit import tower, hall, dome, flagpole, palisade, cross

def _wall(c, x0, x1, base, h, mat="t"):
    """a curtain wall with merlons"""
    y0 = base - h + 1
    wall(c, x0, x1, y0, base, mat)
    for x in range(x0, x1 + 1):
        if (x - x0) % 3 != 1: vl(c, x, y0 - 2, y0 - 1, "k")
    for x in range(x0 + 1, x1):
        if (x - x0) % 3 != 1 and (x - x0) % 3 != 0: px(c, x, y0 - 1, mat)
def _gate(c, x, base, w=7, h=8):
    part(c, m_rect(x, base - h + 1, x + w - 1, base), "d", sw=0)
    for gx in range(x + 1, x + w - 1, 2): vl(c, gx, base - h + 2, base, "k")

def hamlet():
    c = cv(48, 30)
    house(c, 2, 11, 9, base=29, roof="i", door_at=5)
    house(c, 33, 11, 8, base=29, roof="i", door_at=36, chim=41)
    house(c, 17, 13, 11, base=29, roof="i", door_at=21, wins=[(18, 22)])
    return done(c)

def village():
    c = cv(48, 38)
    tower(c, 30, 7, 37, 22, mat="t", top="spire", roof="u", wins=[(32, 22)])
    cross(c, 33, 7)
    house(c, 1, 11, 9, base=37, roof="i", door_at=4)
    house(c, 13, 13, 11, base=37, roof="r", door_at=17, wins=[(14, 30)], chim=22)
    house(c, 37, 11, 9, base=37, roof="i", door_at=41)
    return done(c)

def town():
    c = cv(48, 42)
    tower(c, 18, 11, 30, 26, mat="t", top="cren", wins=[(21, 14)])
    flagpole(c, 23, 0, 2, "p")
    house(c, 3, 11, 9, base=30, roof="r")
    house(c, 33, 11, 10, base=30, roof="r", chim=40)
    _wall(c, 0, 47, 41, 11, "t")
    tower(c, 0, 7, 41, 15, mat="t", top="cren")
    tower(c, 41, 7, 41, 15, mat="t", top="cren")
    _gate(c, 20, 41)
    return done(c)

def city():
    c = cv(48, 46)
    tower(c, 26, 9, 32, 24, mat="w", top="spire", roof="u", wins=[(28, 16)])
    cross(c, 30, 0)
    hall(c, 6, 24, 32, 9, mat="w", roof="r", rh=6, wins=[(9, 26), (15, 26), (20, 26)])
    house(c, 36, 11, 11, base=32, roof="r", chim=43)
    _wall(c, 0, 47, 45, 12, "t")
    tower(c, 0, 8, 45, 19, mat="t", top="cone", roof="p")
    tower(c, 40, 8, 45, 19, mat="t", top="cone", roof="p")
    _gate(c, 20, 45)
    return done(c)

def metropolis():
    c = cv(48, 48)
    dome(c, 24, 16, 8, "y")
    hall(c, 13, 35, 27, 10, mat="w", roof="u", rh=4, wins=[(16, 20), (22, 20), (28, 20)])
    cross(c, 24, 5)
    tower(c, 6, 7, 30, 20, mat="t", top="spire", roof="p")
    tower(c, 35, 7, 30, 20, mat="t", top="spire", roof="p")
    _wall(c, 0, 47, 47, 13, "t")
    for x in (0, 20, 40): tower(c, x, 8, 47, 18, mat="t", top="cren")
    flagpole(c, 23, 26, 29, "p")
    _gate(c, 9, 47, 6, 7); _gate(c, 32, 47, 6, 7)
    return done(c)

def bf_camp():
    c = cv(36, 30)
    tent(c, 2, 29, 24, 21, "s")
    campfire(c, 28, 29)
    return done(c)

def tiers():
    return {"map:Hamlet": hamlet(), "map:Village": village(), "map:Town": town(), "map:City": city(),
            "map:Metropolis": metropolis(), "bf:camp": bf_camp()}
