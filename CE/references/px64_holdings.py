"""px64_holdings.py - Holdings at the 64 px hex density (pixel_art64.py), 52 x 48 on a ground row; drawn from the printed
names (NAME_DISPLAY). Keys are the sprites.py keys the board looks up (Labor Fief is still holding:Storehouse, and so on).
Art only."""
from px64_kit import *
from px64_kit import T

H = {}
def h(key):
    def deco(f):
        def run():
            c = cv(52, 48); f(c); return done(c)
        H["holding:" + key] = run
        return f
    return deco


# ================================================================ Arms
@h("Archery Butts")
def _(c):                                   # two straw butts with targets, an archer drawing his bow
    for x in (2, 19):
        part(c, m_poly([(x, 47), (x + 1, 30), (x + 14, 30), (x + 15, 47)]), "i", sw=2, bottom=False)
        for y in range(33, 47, 3): hl(c, x + 1, x + 13, y, "I")
        target(c, x + 7.5, 45, 5)
    for (a, b) in ((24, 33), (27, 36), (10, 34)): line(c, a, b, a + 4, b - 1, "b"); px(c, a + 4, b - 1, "s")
    folk(c, 40, 31, "guard")
    for (a, b) in m_line(38, 32, 36, 38): px(c, a, b, "b")
    for (a, b) in m_line(36, 38, 38, 44): px(c, a, b, "b")
    vl(c, 39, 33, 43, "s")
@h("Armory")
def _(c):                                   # a stone arsenal, the owner's arms over the door, a rack of spears and shields
    house(c, 1, 25, 19, mat="t", wins=[(4, 34), (20, 34)], door_at=11, door_ch="b")
    put(c, ["kkkkk", "kpppk", "kpyPk", ".kPk.", "..k.."], 11, 23)
    for x in (30, 48): pole(c, x, 26, 47)
    beam(c, 30, 50, 30)
    for x in (34, 38, 42, 46):
        vl(c, x, 18, 42, "b"); put(c, [".k.", "kmk", "kMk", ".k."], x - 1, 14)
    for x in (31, 41): T.shield(c, x, 37, "round", "p")
@h("Buckler School")
def _(c):                                   # the fencing hall, two pupils at buckler and sword
    house(c, 1, 23, 18, mat="t", roof="u", wins=[(4, 35)], door_at=14)
    for x, flip in ((27, 0), (40, 1)):
        folk(c, x, 31, "worker")
        put(c, [".kkk.", "kmmMk", "kmyMk", "kmmMk", ".kkk."], x - 3 if not flip else x + 5, 36)
    line(c, 34, 34, 40, 31, "s"); line(c, 39, 35, 33, 32, "m")
@h("Festival & Games")
def _(c):                                   # the maypole and its ribbons, a booth, dancers
    vl(c, 13, 4, 47, "k"); vl(c, 14, 4, 47, "y"); vl(c, 15, 4, 47, "k")
    put(c, [".kk.", "kpPk", ".kk."], 13, 1)
    for i, (dx, ch) in enumerate(((-11, "c"), (-6, "a"), (6, "y"), (11, "l"), (-9, "e"), (9, "s"))):
        line(c, 14, 6, 14 + dx, 36 + (i % 2) * 2, ch)
    for x, k in ((1, "jester"), (21, "noble"), (8, "merchant")): folk(c, x, 33 if x != 8 else 32, k)
    stall(c, 31, 47, 18, "c", "s", ("y", "a", "c"))
    for i in range(0, 52, 4): px(c, i, 2 + (i // 4) % 2, "cay"[(i // 4) % 3])
@h("Fletchery")
def _(c):                                   # the fletcher's hut, arrows drying on a rack, a quiver
    house(c, 1, 19, 16, mat="b", door_at=8, door_ch="d", wins=[])
    for x in (24, 46): pole(c, x, 22, 47)
    beam(c, 24, 48, 24)
    for x in range(28, 46, 3):
        vl(c, x, 27, 40, "b"); put(c, [".k.", "kmk"], x - 1, 26)
        put(c, ["sk", "ss", "cs"], x, 40)
    part(c, m_rect(36, 41, 42, 47), "b", sw=1)
    for x in (37, 39, 41): vl(c, x, 36, 40, "b"); px(c, x, 35, "s")
@h("Forge")
def _(c):                                   # the great forge: two stacks, the furnace mouth, the quench
    wall(c, 1, 38, 22, 47, "t")
    shed_roof(c, -1, 40, 22, 5, "r")
    for x in (8, 26): chimney(c, x, 6, 16)
    put(c, ["....kkkkkkkk....", "..kkffffffffkk..", ".kffyyyyyyyyffk.", "kffyyyyyyyyyyffk", "kfyyyyyyyyyyyyFk",
            "kfyyyyyyyyyyyyFk", "kffyyyyyyyyyyFFk", "kfffffffffffFFFk", "kkkkkkkkkkkkkkkk"], 11, 34)
    part(c, m_rect(39, 40, 51, 47), "b", sw=1); hl(c, 40, 50, 41, "e"); hl(c, 40, 50, 42, "E")
@h("Gilded Foundry")
def _(c):                                   # the foundry, a crucible tipping gold into the mould, ingots
    house(c, 1, 21, 17, mat="t", roof="y", wins=[(4, 36)], door_at=12, door_ch="d")
    for x in (27, 45): pole(c, x, 16, 47)
    beam(c, 27, 47, 16)
    vl(c, 36, 19, 23, "k")
    put(c, ["kkkkkkk", "kmmmmMk", "kmyyyMk", ".kmmMk.", "..kyk..", "...y..."], 33, 24)
    vl(c, 36, 30, 37, "y")
    part(c, m_rect(31, 38, 42, 41), "u", sw=0); hl(c, 33, 40, 38, "y")
    for i, (x, y) in enumerate(((28, 44), (33, 44), (38, 44), (43, 44))):
        put(c, [".kkkk.", "kyyyYk", "kkkkkk"], x, y)
@h("Master Workshop")
def _(c):                                   # the master's shop: the great gear over the door, the bench, a finished piece
    house(c, 1, 29, 19, wins=[(4, 35), (24, 35)], door_at=13, chim=21)
    put(c, ["..k.k.k..", ".kkmmmkk.", "kkmmkmmkk", ".kmkkkmk.", "kkmmkmmkk", ".kkmmmkk.", "..k.k.k.."], 11, 21)
    beam(c, 32, 50, 38)
    for a in (33, 48): pole(c, a, 41, 47)
    put(c, [".kkk.", "kyyyk", "kyYyk", ".kkk."], 36, 34); put(c, ["kkkkkk", "kmmmMk", ".kmk..", ".kbk.."], 43, 34)
@h("Pavisiers' Yard")
def _(c):                                   # the shop, and great pavises painted in the owner's colours
    house(c, 1, 21, 17, mat="t", wins=[(4, 36)], door_at=12, door_ch="d")
    for i, x in enumerate((25, 34, 43)):
        m = m_rect(x, 25, x + 7, 47)
        part(c, m, "p" if i != 1 else "s", sw=2, bottom=False)
        for y in range(27, 46):
            for xx in (x + 3, x + 4): px(c, xx, y, ("s" if i != 1 else "p") if get(c, xx, y) not in "k" else "k")
        put(c, ["kk", "yk"], x + 3, 34)
@h("Skirmish Field")
def _(c):                                   # a straw man on a stake, javelins in flight, two skirmishers
    pole(c, 8, 22, 47); beam(c, 1, 17, 26)
    part(c, m_ell(9.5, 33, 5, 6), "i", sw=2); part(c, m_ell(9.5, 22, 3, 3), "i", sw=1)
    line(c, 12, 33, 19, 30, "b"); line(c, 6, 38, 11, 36, "b")
    for x, d in ((26, 0), (39, 1)): folk(c, x, 31, "guard")
    line(c, 24, 20, 32, 31, "b"); put(c, [".k", "km"], 23, 19)
    fence(c, 0, 51, 47, 5)
@h("Training Grounds")
def _(c):                                   # the drill hall, a pell, men at the drill with spears
    house(c, 1, 19, 16, wins=[(4, 37)], door_at=10)
    for i, x in enumerate((24, 31, 38)):
        folk(c, x, 30 + (i % 2), "guard")
        vl(c, x + 6, 18 + i, 40, "b"); put(c, [".k.", "kmk", "kMk", ".k."], x + 5, 14 + i)
    pole(c, 47, 26, 47); part(c, m_rect(45, 29, 50, 38), "i", sw=1)


# ================================================================ Commerce
@h("Alchemy")
def _(c):                                   # the alchemist's house, alembic and coloured flasks, a green fume
    house(c, 1, 21, 17, mat="t", roof="a", wins=[(4, 36)], door_at=12, door_ch="d")
    beam(c, 25, 50, 37)
    for a in (26, 47): pole(c, a, 40, 47)
    part(c, m_ell(31, 32, 4, 4), "e", sw=1); vl(c, 31, 24, 28, "k"); line(c, 31, 24, 38, 28, "k")
    for x, ch in ((38, "c"), (42, "l"), (46, "a")):
        put(c, [".k.", ".k.", "k" + ch + "k", "k" + ch + "k", ".k."], x, 32)
    puff(c, 42, 26, 3)
    for (a, b) in ((42, 26), (44, 22)): px(c, a, b, "l")
@h("Artisan Workshop")
def _(c):                                   # the artisan's shop, a potter at the wheel, wares on the shelf
    house(c, 1, 21, 17, roof="a", wins=[(4, 36)], door_at=12)
    folk(c, 30, 32, "worker")
    part(c, m_rect(27, 41, 40, 43), "b", sw=0); part(c, m_ell(34, 40, 3, 1.5), "c", sw=0)
    beam(c, 41, 51, 28)
    for x, ch in ((42, "c"), (46, "e")): put(c, [".kk.", "k" + ch * 2 + "k", "k" + ch * 2 + "k", ".kk."], x, 24)
    put(c, [".kkk.", "kcccC", "kcccC", ".kkk."], 44, 42)
@h("Court Artists")
def _(c):                                   # the painter at the easel, the portrait, a sculpted bust
    house(c, 1, 21, 17, roof="a", wins=[(4, 36)], door_at=12)
    line(c, 30, 47, 33, 27, "b"); line(c, 38, 47, 35, 27, "b")
    part(c, m_rect(28, 26, 40, 37), "y", sw=0)
    fill(c, m_rect(30, 28, 38, 35), "e"); part(c, m_ell(34, 31, 2, 2.4), "h", sw=0); fill(c, m_rect(32, 33, 36, 35), "a")
    folk(c, 41, 32, "scholar", arm="brush")
@h("Emporium")
def _(c):                                   # the warehouse on the quay, a crane hoisting a bale, the water
    house(c, 1, 27, 22, wins=[(4, 30), (22, 30)], door_at=11, door_ch="d", over=2)
    water(c, 0, 51, 44, 47)
    hl(c, 0, 51, 43, "k"); hl(c, 0, 51, 42, "b")
    for x in (34, 36): vl(c, x, 14, 41, "k")
    vl(c, 35, 14, 41, "b"); line(c, 35, 14, 48, 18, "b"); line(c, 35, 13, 48, 17, "k")
    vl(c, 47, 18, 27, "k"); part(c, m_rect(44, 28, 50, 33), "i", sw=1)
    crate(c, 38, 41, 7, 6)
@h("Esteemed Bank")
def _(c):                                   # the bank: pediment, columns, gilded doors, coins on the steps
    part(c, m_poly([(1, 22), (26, 10), (51, 22)]), "s", sw=2, bottom=False); hl(c, 1, 51, 22, "k")
    put(c, [".kkk.", "kyyYk", "kykYk", "kyyYk", ".kkk."], 24, 14)
    part(c, m_rect(3, 23, 48, 25), "s", sw=0)
    for x in range(4, 48, 7): column(c, x, 26, 41, "s")
    fill(c, m_rect(22, 30, 29, 41), "y"); vl(c, 25, 30, 41, "Y"); hl(c, 21, 30, 29, "k")
    for y, (a, b) in ((42, (2, 49)), (44, (0, 51)), (46, (0, 51))): part(c, m_rect(a, y, b, y + 1), "t", sw=0, bottom=False)
    coins(c, 6, 41, 2); coins(c, 38, 41, 2)
@h("Finery")
def _(c):                                   # the finery hearth: a brick stack with its fire, the hammer and bloom
    part(c, m_poly([(4, 47), (6, 20), (11, 10), (17, 10), (22, 20), (24, 47)]), "c", sw=3, bottom=False)
    for (x, y) in m_poly([(4, 47), (6, 20), (11, 10), (17, 10), (22, 20), (24, 47)]):
        if get(c, x, y) == "c" and (y % 4 == 0 or (x + (y // 4) * 3) % 6 == 0): px(c, x, y, "C")
    put(c, [".kkkkkk.", "kffyyffk", "kfyyyyFk", "kfyyyyFk", "kffffFFk", "kkkkkkkk"], 10, 38)
    hl(c, 10, 18, 10, "k"); puff(c, 13, 7, 3)
    for a in (28, 46): pole(c, a, 30, 47)
    beam(c, 27, 49, 30)
    put(c, ["kkkkkk", "kmmmMk", "kkbkkk", "..b...", "..b...", "..b..."], 34, 24)
    put(c, ["kkkkkkkkk", "kmmmmmMMk", ".kkmmMkk.", "..kmmMk..", "kkkkkkkkk"], 33, 43)
@h("Fish Weir")
def _(c):                                   # the fisher's hut on stilts, the woven weir across the stream, fish
    water(c, 0, 51, 34, 47)
    for x in (4, 16): pole(c, x, 26, 46)
    house(c, 2, 17, 11, base=27, mat="b", door_at=8, door_ch="d", over=1)
    for i in range(22, 52, 3):
        y = 36 + abs(i - 37) // 3
        vl(c, i, y - 6, y, "k"); vl(c, i + 1, y - 5, y, "b")
    line(c, 22, 34, 37, 41, "b"); line(c, 37, 41, 51, 34, "b")
    fish(c, 30, 42); fish(c, 42, 43)
@h("Harbor")
def _(c):                                   # the stone quay, a ship moored with the owner's sail, bollard and rope
    water(c, 0, 51, 38, 47)
    part(c, m_rect(0, 30, 18, 47), "t", sw=2, top=True, bottom=False)
    for x in (5, 13): put(c, [".kk.", "kbbk", "kbBk"], x, 27)
    boat(c, 20, 41, 30, "b", sail="p")
    line(c, 15, 29, 22, 37, "k")
@h("Jewelry Foundry")
def _(c):                                   # the goldsmith's house, a small furnace with its crucible, gems
    house(c, 1, 21, 17, mat="t", roof="y", wins=[(4, 36)], door_at=12, door_ch="b")
    part(c, m_poly([(27, 47), (28, 33), (31, 29), (35, 29), (38, 33), (39, 47)]), "t", sw=2, bottom=False)
    put(c, [".kkk.", "kfyfk", "kyyYk", "kkkkk"], 31, 40); hl(c, 30, 36, 29, "k"); puff(c, 32, 26, 2)
    beam(c, 41, 51, 40)
    for a in (42, 49): vl(c, a, 43, 47, "k")
    for x, ch in ((42, "c"), (45, "e"), (48, "l")): put(c, [".k.", "k" + ch + "k", ".k."], x, 37)
@h("Market Square")
def _(c):                                   # two stalls under striped awnings, the market cross, buyers
    stall(c, 1, 47, 16, "c", "s", ("y", "l", "c"))
    stall(c, 34, 47, 16, "a", "s", ("e", "y", "b"))
    part(c, m_rect(22, 41, 29, 47), "t", sw=1); pole(c, 24, 22, 41); beam(c, 20, 30, 26)
    folk(c, 18, 32, "merchant"); folk(c, 29, 32, "worker", arm="basket")
@h("Merchant Quarter")
def _(c):                                   # three tall merchants' houses with stepped gables
    for i, (x, w, top, wc) in enumerate(((1, 15, 14, "w"), (17, 17, 8, "t"), (35, 15, 16, "w"))):
        wall(c, x, x + w - 1, top + 6, 47, wc)
        for j in range(4):
            yy, a, b = top + j * 2, x + j * 2, x + w - 1 - j * 2
        st = [(x + 2 * j, x + w - 1 - 2 * j, top + 6 - 2 * j) for j in range(1, 4)]
        for a, b, y in st:
            if a < b - 1: part(c, m_rect(a, y, b, y + 2), wc, sw=0, bottom=False)
        for wy in range(top + 9, 40, 7):
            for wx in range(x + 2, x + w - 4, 5): window(c, wx, wy, w=2, h=3)
        door(c, x + w // 2 - 2, 47, w=3, h=5, ch="b")
@h("Money Lending")
def _(c):                                   # the lender's house, the counter with scales and coin, the lender
    house(c, 1, 23, 18, wins=[(4, 35)], door_at=14)
    folk(c, 33, 26, "merchant")
    beam(c, 26, 51, 38)
    for a in (27, 49): pole(c, a, 41, 47)
    put(c, ["...k...", "kkkkkkk", "k..k..k", "y..k..y", "yy.k.yy", "..kkk.."], 40, 31)
    coins(c, 28, 37, 2)
@h("Shipyard")
def _(c):                                   # a hull on the stocks, the shear legs, timber
    for x in (8, 20, 32, 44): put(c, ["kbk", "kbk", "kbk"], x, 41)
    hull = m_poly([(2, 30), (50, 30), (44, 40), (8, 40)])
    part(c, hull, "b", sw=2)
    for y in (33, 36): hl(c, 4, 47, y, "B")
    for x in range(8, 46, 5): vl(c, x, 22, 30, "k"); vl(c, x + 1, 23, 30, "b")
    hl(c, 6, 47, 22, "k")
    line(c, 46, 47, 50, 6, "k"); line(c, 47, 47, 51, 6, "b"); line(c, 50, 6, 40, 12, "k"); vl(c, 40, 12, 20, "k")
    hl(c, 0, 51, 44, "k"); hl(c, 0, 51, 45, "B"); hl(c, 0, 51, 47, "k")
@h("Spice Merchant")
def _(c):                                   # a great striped pavilion, sacks of spices open at the mouth
    tent2(c, 1, 47, 34, 34, "f", "c")
    for x, base, ch in ((36, 47, "f"), (44, 47, "c"), (40, 39, "y")):
        part(c, m_poly([(x - 1, base + 1), (x, base - 7), (x + 7, base - 7), (x + 8, base + 1)]), "i", sw=2, bottom=False)
        part(c, m_ell(x + 3.5, base - 7, 3.6, 1.6), ch, sw=1)


# ================================================================ Court
@h("Academy")
def _(c):                                   # the academy: a domed hall of learning, tall windows
    wall(c, 3, 48, 24, 47, "t")
    dome(c, 25.5, 24, 11, "y"); vl(c, 25, 9, 12, "k"); px(c, 25, 8, "y")
    hl(c, 1, 50, 24, "k"); hl(c, 2, 49, 25, "T")
    for x in (6, 14, 33, 41): window(c, x, 29, w=3, h=6)
    door(c, 22, 47, w=6, h=11, ch="b")
    clock(c, 23, 27)
@h("Bell Tower")
def _(c):                                   # a tall belfry: the bell in its open stage, a spire
    tower(c, 16, 19, 47, 30, "t", top="spire", roof="r", door_at=23)
    fill(c, m_rect(19, 22, 31, 30), "d")
    put(c, ["...kk...", "..kyyk..", ".kyyyYk.", ".kyyyYk.", "kyyyyYYk", "kkkkkkkk", "...kk..."], 21, 22)
    for x in (18, 32): vl(c, x, 21, 31, "k")
    window(c, 23, 35, w=3, h=4)
@h("Chancery")
def _(c):                                   # the chancery: a colonnaded front, the great seal over the door, banners
    wall(c, 2, 49, 16, 47, "t")
    hl(c, 0, 51, 16, "k"); hl(c, 0, 51, 15, "k")
    for x in range(1, 52, 3): px(c, x, 14, "k")
    for x in range(5, 47, 6): column(c, x, 24, 46, "s")
    fill(c, m_rect(21, 32, 30, 46), "d"); hl(c, 20, 31, 31, "k"); vl(c, 20, 31, 46, "k"); vl(c, 31, 31, 46, "k")
    put(c, [".kkkkk.", "kcccccC", "kccyccC", "kcyyycC", "kccyccC", "kcccccC", ".kCkCk.", ".kk.kk."], 22, 18)
    for x in (4, 46): flagpole(c, x, 2, 15, "p")
@h("Collegium Archives")
def _(c):                                   # the archive tower and its reading wing, shelves behind the arches
    tower(c, 2, 15, 47, 34, "t", top="cone", roof="a", wins=[(7, 18), (7, 28)], door_at=6)
    hall(c, 20, 50, 47, 17, "t", "a", rh=6)
    for x0 in (23, 31, 39):
        fill(c, m_rect(x0, 34, x0 + 6, 45), "d"); vl(c, x0 - 1, 34, 46, "k"); vl(c, x0 + 7, 34, 46, "k"); hl(c, x0, x0 + 6, 33, "k")
        for y in (37, 41): hl(c, x0, x0 + 6, y, "b")
        for y in (35, 39, 43):
            for x in range(x0, x0 + 7): px(c, x, y, "cyael"[(x + y) % 5])
@h("Courier Network")
def _(c):                                   # the post house, the post horn on its sign, a saddled horse ready
    house(c, 1, 21, 17, wins=[(4, 36)], door_at=12)
    beam(c, 21, 30, 25); vl(c, 27, 28, 28, "k")
    put(c, [".kkkk.", "kyyyYk", "kykkYk", ".kk.kk"], 24, 29)
    horse(c, 27, 47, "b", "d", tack="saddle")
@h("Jester's Court")
def _(c):                                   # the hall in motley, a jester capering, a banner
    house(c, 1, 29, 18, roof="a", wins=[], door_at=15)
    for y in range(32, 47):
        for x in range(2, 29):
            if get(c, x, y) in "wWb": px(c, x, y, ("c" if (x // 3 + y // 3) % 2 else "y") if (x + y) % 6 else "a")
    door(c, 13, 47, w=4, h=8, ch="d")
    folk(c, 33, 31, "jester")
    put(c, ["kk.kk", "kykyk", ".kkk."], 33, 29)
    flagpole(c, 45, 10, 47, "p")
@h("University")
def _(c):                                   # three towers about the great hall, its clock
    hall(c, 12, 39, 47, 20, "t", "a", rh=7, wins=[(15, 32), (33, 32)], door_at=23)
    clock(c, 23, 29)
    for x in (1, 41): tower(c, x, 10, 47, 31, "t", top="cone", roof="a", wins=[(x + 3, 22), (x + 3, 33)])
    tower(c, 22, 8, 21, 8, "t", top="cone", roof="a")


# ================================================================ Devotion
@h("Abbey")
def _(c):                                   # the abbey church: nave, rose window, the bell tower and its cross
    house(c, 1, 27, 18, mat="t", wins=[(5, 36), (21, 36)], door_at=12, door_ch="b")
    put(c, [".kkk.", "kaYak", "kYcYk", "kaYak", ".kkk."], 12, 23)
    tower(c, 33, 13, 47, 32, "t", top="spire", roof="r", wins=[(37, 24), (37, 34)])
    cross(c, 39, 1)
@h("Apothecary")
def _(c):                                   # the apothecary: herbs hung under the eave, the mortar sign, potted herbs
    house(c, 1, 23, 18, wins=[(4, 35)], door_at=14)
    for x in range(4, 22, 3): put(c, ["k", "l", "L"], x, 30)
    beam(c, 24, 33, 25); vl(c, 30, 28, 28, "k")
    put(c, ["k.....k", "kssssZk", ".kssZk.", "..kkk.."], 27, 29)
    for x in (36, 44):
        part(c, m_rect(x, 42, x + 5, 47), "c", sw=1)
        part(c, m_ell(x + 3, 39, 3.5, 3), "l", sw=1)
@h("Chandlery")
def _(c):                                   # the chandler's: tall candles in their sticks, dipped tapers drying
    house(c, 1, 21, 17, mat="b", wins=[(4, 35)], door_at=12, door_ch="d")
    for x, hh in ((28, 18), (35, 13)):
        part(c, m_rect(x, 47 - hh, x + 3, 44), "s", sw=1); put(c, ["kkkkkk", "kmmmMk"], x - 1, 44)
        put(c, [".k.", "kyk", "kfk"], x, 44 - hh - 3)
    beam(c, 40, 51, 28)
    for x in (42, 45, 48): vl(c, x, 31, 37, "s"); px(c, x, 38, "k")
@h("Episcopal Court")
def _(c):                                   # the bishop's court: purple-roofed hall, the mitre on its gable, banners
    house(c, 3, 33, 20, roof="a", wins=[(6, 33), (28, 33)], door_at=17, chim=None)
    put(c, ["...k...", "..kyk..", ".kyYyk.", "kyyYyyk", "kyyyyyk", "kkkkkkk"], 16, 12)
    for x in (2, 46): flagpole(c, x, 18, 47, "a")
@h("Execution Dock")
def _(c):                                   # the gallows on the dock over the tide
    water(c, 0, 51, 40, 47)
    part(c, m_rect(4, 34, 51, 38), "b", sw=0, bottom=False)
    for x in range(6, 50, 8): pole(c, x, 39, 47)
    pole(c, 20, 8, 34); beam(c, 20, 40, 8); line(c, 22, 14, 27, 10, "b")
    vl(c, 37, 11, 18, "b"); put(c, [".kk.", "kbbk", "kbbk", ".kk."], 36, 18)
    part(c, m_rect(32, 28, 42, 33), "b", sw=0)
@h("Hospitaller")
def _(c):                                   # the hospice house, the order's black banner with its white cross
    house(c, 1, 25, 19, mat="t", wins=[(4, 34), (20, 34)], door_at=11)
    vl(c, 32, 8, 47, "k"); vl(c, 33, 8, 47, "b"); vl(c, 34, 8, 47, "k")
    put(c, ["kkkkkkkkkkkk", "kdddddddddDk", "kddddsdddDDk", "kddddsddddDk", "kdsssssssdDk", "kddddsddddDk", "kddddsdddDDk",
            "kdddddddddDk", "kddDkkkdddDk", "kdDk...kdDk.", "kkk.....kk.."], 35, 8)
@h("Infirmary")
def _(c):                                   # the long ward, its red cross, a sister at the door
    hall(c, 2, 49, 47, 18, "w", "r", rh=8, wins=[(5, 34), (13, 34), (36, 34), (43, 34)], door_at=23)
    put(c, ["..kkk..", "..kck..", "kkkckkk", "kcccccC", "kkkckkk", "..kck..", "..kkk.."], 22, 21)
    folk(c, 30, 32, "nun")
@h("Interrogation Chambers")
def _(c):                                   # a windowless dark keep, the barred grate, chains
    part(c, m_rect(4, 12, 47, 47), "u", sw=3, bottom=False)
    for (x, y) in m_rect(5, 13, 46, 46):
        if get(c, x, y) == "u" and (y % 4 == 0 or (x + (y // 4) * 3) % 6 == 0): px(c, x, y, "U")
    for i in range(4, 48, 4): vl(c, i, 9, 11, "k")
    hl(c, 3, 48, 12, "k")
    put(c, ["kkkkkkkkkk", "kdkdkdkdkk", "kkkkkkkkkk", "kdkdkdkdkk", "kkkkkkkkkk", "kdkdkdkdkk", "kkkkkkkkkk"], 21, 38)
    for x in (12, 36): put(c, ["kk", "km", "kk", "mk", "kk", "km"], x, 20)
@h("Monastery")
def _(c):                                   # the cloister wall, the church and the dorter, a monk
    house(c, 2, 19, 17, mat="t", wins=[(5, 36)], door_at=12, door_ch="b")
    cross(c, 11, 8)
    house(c, 27, 23, 15, mat="t", roof="r", wins=[(30, 37), (42, 37)], door_at=37)
    cross(c, 38, 13)
    folk(c, 22, 32, "monk")
@h("Pilgrimage Site")
def _(c):                                   # the holy hill, the cross at its top, pilgrims on the path
    hill = m_poly([(0, 48), (6, 30), (16, 18), (26, 14), (36, 18), (46, 30), (52, 48)])
    part(c, hill, "l", sw=4, bottom=False)
    for (x, y) in hill:
        if get(c, x, y) == "l" and (x * 3 + y * 5) % 13 == 0: px(c, x, y, "L")
    for (a, b) in m_line(26, 18, 18, 30) | m_line(18, 30, 30, 40) | m_line(30, 40, 24, 47): px(c, a, b, "o")
    put(c, ["..kkk..", "..ktk..", "kkktkkk", "kttttTk", "kkktkkk", "..ktk..", "..ktk..", "..kTk..", ".kkkkk."], 23, 4)
    folk(c, 14, 22, "pilgrim", arm="staff"); folk(c, 24, 31, "pilgrim", arm="staff"); folk(c, 30, 33, "pilgrim", dim=True)
@h("Priory")
def _(c):                                   # the priory chapel and its arcaded range
    house(c, 1, 17, 17, mat="w", wins=[(4, 36)], door_at=7, posts=[])
    cross(c, 9, 10)
    hall(c, 20, 50, 47, 14, "t", "r", rh=7)
    for x0 in (23, 31, 39):
        fill(c, m_rect(x0, 37, x0 + 5, 46), "d"); vl(c, x0 - 1, 37, 46, "k"); vl(c, x0 + 6, 37, 46, "k")
        hl(c, x0 + 1, x0 + 4, 36, "k"); px(c, x0, 37, "k"); px(c, x0 + 5, 37, "k")
@h("Reliquary")
def _(c):                                   # Reliquary Sanctum: the gilded chapel, its doors open on the golden casket
    house(c, 6, 37, 21, mat="t", roof="y", wins=[], door_at=None)
    cross(c, 24, 4)
    fill(c, m_rect(15, 32, 34, 46), "d"); vl(c, 14, 31, 46, "k"); vl(c, 35, 31, 46, "k"); hl(c, 15, 34, 31, "k")
    put(c, ["....kkkk....", "...kyyyYk...", "kkkkkkkkkkkk", "kyyyyyyyyyYk", "kyykyykyyyYk", "kyyyyyyyyyYk", "kkkkkkkkkkkk", ".kk......kk."], 19, 37)
    for x in (16, 32): put(c, [".y.", "kfk", "ksk", "ksk", "kkk"], x - 1, 39)
@h("Stew Pond")
def _(c):                                   # the fish pond, carp rising, the jetty and its cross post
    pond = m_ell(26, 39, 25, 8)
    part(c, pond, "e", sw=3, bottom=False)
    fish(c, 14, 38); fish(c, 32, 41, "y")
    for (x, y) in ((24, 36), (40, 37)): px(c, x, y, "s"); px(c, x + 1, y, "s")
    beam(c, 34, 51, 30)
    for x in (36, 48): pole(c, x, 32, 40)
    pole(c, 47, 14, 30); cross(c, 48, 11)
@h("Unforgotten Shrine")
def _(c):                                   # a wayside shrine on its plinth, candles and offerings, a kneeling figure
    part(c, m_rect(8, 40, 43, 47), "t", sw=2)
    tower(c, 18, 15, 39, 14, "t", top="hip", roof="r")
    fill(c, m_rect(21, 29, 29, 37), "d"); put(c, [".k.", "kyk", ".y.", ".y."], 24, 31)
    for x in (11, 15, 36, 40): put(c, [".y.", "kfk", "ksk", "ksk"], x - 1, 35)
    for x, ch in ((13, "c"), (38, "a"), (33, "y")): put(c, ["k" + ch + "k"], x, 39)


# ================================================================ Husbandry
@h("Arboretum")
def _(c):                                   # a walled garden of trees: a broadleaf and a fir in stone beds
    part(c, m_rect(0, 40, 51, 47), "t", sw=1, top=True)
    fill(c, m_rect(22, 40, 29, 47), "o"); vl(c, 21, 40, 47, "k"); vl(c, 30, 40, 47, "k")
    tree(c, 11, 40, 34, 10)
    for i, (w, y) in enumerate(((3, 6), (5, 12), (7, 18), (9, 24), (10, 30))):
        part(c, m_poly([(40 - w - .5, y + 8), (40.5, y), (41 + w + .5, y + 8)]), "n", sw=2)
    part(c, m_rect(39, 38, 41, 40), "b", sw=0)
@h("Avenery")
def _(c):                                   # the oat barn, sacks of oats, a horse at the trough
    house(c, 1, 21, 18, mat="b", door_at=8, door_ch="d", gwin=True)
    sack(c, 2, 47, "i"); sack(c, 14, 47, "i")
    part(c, m_rect(23, 42, 36, 46), "b", sw=0); hl(c, 24, 35, 42, "i")
    horse(c, 27, 47, "t", "d")
@h("Bakery")
def _(c):                                   # the bakehouse, loaves on the board, the domed oven alight
    house(c, 1, 23, 18, wins=[(4, 35)], door_at=14, chim=17)
    oven = m_ell(38, 47, 11, 11)
    part(c, oven, "o", sw=3, bottom=False)
    for (x, y) in oven:
        if get(c, x, y) == "o" and (y % 3 == 0 and (x + y // 3) % 3 == 0): px(c, x, y, "O")
    put(c, [".kkkk.", "kffyFk", "kfyyFk", "kkkkkk"], 35, 41)
    put(c, ["..k", ".kk", "kk."], 46, 34)
    folk(c, 24, 32, "worker", arm="basket")
@h("Cidery")
def _(c):                                   # the cider house, the screw press, barrels, apples
    house(c, 1, 21, 17, wins=[(4, 36)], door_at=12)
    for x in (25, 39): pole(c, x, 26, 47)
    beam(c, 25, 41, 26); vl(c, 33, 29, 35, "m")
    part(c, m_rect(28, 36, 38, 41), "b", sw=1); part(c, m_rect(27, 42, 39, 44), "b", sw=0)
    for x in (29, 32, 35): put(c, ["kk", "ck"], x, 34)
    barrel(c, 43, 47); barrel(c, 44, 40, 6, 6)
@h("Farriery")
def _(c):                                   # the farrier's open forge, a horse being shod, the smith at its hoof
    for x in (1, 22): pole(c, x, 22, 47)
    shed_roof(c, -1, 25, 23, 6, "r")
    part(c, m_rect(5, 36, 13, 47), "t", sw=1); put(c, [".kk.", "kfyk", "kyyk"], 7, 33)
    horse(c, 26, 47, "b", "d")
    folk(c, 18, 33, "worker", arm="hammer")
@h("Herb Garden")
def _(c):                                   # the herbalist's cottage and raised beds in flower
    house(c, 1, 19, 16, mat="w", wins=[(4, 37)], door_at=11, posts=[])
    for i, x in enumerate((22, 37)):
        part(c, m_rect(x, 41, x + 13, 47), "b", sw=1, top=True)
        for j in range(4):
            part(c, m_ell(x + 2.5 + j * 3, 38.5, 2, 2.4), "l", sw=1)
            px(c, x + 2 + j * 3, 37, "ayc"[(i + j) % 3])
@h("Meadery")
def _(c):                                   # the mead house, a skep of bees, jugs on the bench
    house(c, 1, 23, 18, wins=[(4, 35)], door_at=14)
    part(c, m_ell(33, 42, 5, 5.5), "i", sw=2, bottom=False)
    for y in (39, 42, 45): hl(c, 29, 37, y, "I")
    put(c, ["kk", "dd"], 32, 45)
    for (x, y) in ((30, 30), (35, 27), (39, 32)): px(c, x, y, "y"); px(c, x + 1, y, "k")
    beam(c, 40, 51, 40)
    for a in (41, 49): vl(c, a, 43, 47, "k")
    for x in (42, 46): put(c, [".k.", "kyk", "kyk", "kkk"], x, 36)
@h("Mill")
def _(c):                                   # the windmill: tower, cap and sweeps, sacks at the door
    part(c, m_poly([(14, 47), (17, 20), (31, 20), (34, 47)]), "t", sw=3, bottom=False)
    for (x, y) in m_poly([(14, 47), (17, 20), (31, 20), (34, 47)]):
        if get(c, x, y) == "t" and (y % 4 == 0 and (x + y) % 3): px(c, x, y, "T")
    gable(c, 24, 20, 8, "b")
    door(c, 21, 47, w=4, h=7, ch="b"); window(c, 22, 28, w=2, h=3)
    for dx, dy in ((1, 1), (-1, -1), (1, -1), (-1, 1)):
        for i in range(1, 17):
            x, y = 24 + dx * i, 15 + dy * i
            px(c, x, y, "b")
            if i > 3:
                for j in (1, 2, 3): px(c, x - dy * j, y + dx * j, "s" if (i + j) % 4 else "Z")
    put(c, [".k.", "kyk", ".k."], 23, 14)
    sack(c, 38, 47); sack(c, 44, 47); sack(c, 41, 42)
@h("Orchard")
def _(c):                                   # apple trees, a ladder, a basket of apples
    for x, h_ in ((11, 34), (36, 38)):
        tree(c, x, 47, h_, 11)
        for (a, b) in ((x - 5, 47 - h_ + 8), (x + 3, 47 - h_ + 6), (x - 1, 47 - h_ + 13), (x + 6, 47 - h_ + 12), (x - 7, 47 - h_ + 14)):
            px(c, a, b, "c"); px(c, a + 1, b, "C")
    line(c, 21, 47, 27, 20, "b"); line(c, 25, 47, 31, 20, "b")
    for i in range(4): line(c, 21 + i * 1.5 + 1, 42 - i * 6, 25 + i * 1.5, 42 - i * 6, "b")
    part(c, m_rect(43, 42, 50, 47), "i", sw=1); dots(c, [(44, 41), (46, 41), (48, 41), (45, 40)], "c")
@h("Plant Nursery")
def _(c):                                   # the potting shed, a glazed frame, seedlings in rows
    house(c, 33, 17, 15, mat="b", door_at=39, door_ch="d", over=1)
    part(c, m_poly([(1, 47), (1, 37), (29, 31), (29, 47)]), "e", sw=2, bottom=False)
    for x in range(5, 29, 6): line(c, x, 47, x, 37 - (x - 1) * 6 // 28, "k")
    for (x, y) in m_poly([(1, 47), (1, 37), (29, 31), (29, 47)]):
        if get(c, x, y) == "e" and (x - y) % 7 == 0: px(c, x, y, "s")
    for x in range(3, 29, 4): put(c, ["l.l", ".l."], x, 42)
@h("Winery")
def _(c):                                   # the wine house with a vine on its wall, casks stacked, a press
    house(c, 1, 25, 19, mat="t", wins=[(4, 34), (20, 34)], door_at=11, door_ch="b")
    for x in range(2, 26, 2): px(c, x, 30 + (x % 4 == 0), "l")
    for x in (4, 12, 20): put(c, [".a.", "aAa", ".a."], x, 31)
    for x, base in ((29, 47), (36, 47), (43, 47), (32, 39), (39, 39)): barrel(c, x, base, 7, 8)


# ================================================================ Logistics
@h("Abatis Field")
def _(c):                                   # an earth bank bristling with sharpened stakes
    bank = m_poly([(0, 48), (4, 36), (14, 30), (38, 30), (48, 36), (52, 48)])
    part(c, bank, "o", sw=4, bottom=False)
    for (x, y) in bank:
        if get(c, x, y) == "o" and (x * 2 + y * 3) % 9 == 0: px(c, x, y, "O")
    for i, x in enumerate(range(4, 50, 5)):
        y = 32 + abs(x - 26) // 5
        line(c, x, y + 4, x - 4, y - 8, "k"); line(c, x + 1, y + 4, x - 3, y - 8, "b"); px(c, x - 4, y - 9, "s")
        line(c, x + 2, y + 4, x + 6, y - 7, "k"); line(c, x + 3, y + 4, x + 7, y - 7, "B")
@h("Battery Park")
def _(c):                                   # the trebuchet, its counterweight and sling
    part(c, m_poly([(6, 46), (20, 16), (24, 16), (38, 46), (33, 46), (22, 22), (11, 46)]), "b", sw=1)
    part(c, m_rect(3, 43, 41, 46), "b", sw=0)
    for x in (8, 36): part(c, m_ell(x, 46, 3, 3), "B", sw=0); px(c, x, 46, "k")
    line(c, 8, 36, 46, 4, "b"); line(c, 9, 37, 47, 5, "k")
    part(c, m_rect(4, 30, 13, 38), "u", sw=1)
    line(c, 46, 4, 49, 16, "k"); part(c, m_ell(49, 18, 2.4, 2.4), "t", sw=0)
    px(c, 22, 19, "y")
    for (x, y) in ((44, 44), (47, 45), (45, 41)): part(c, m_ell(x, y, 2.2, 2.2), "t", sw=0)
@h("Caravanery")
def _(c):                                   # the caravan inn: its arched gate, a covered wagon, the mule
    wall(c, 25, 50, 22, 47, "w"); shed_roof(c, 23, 52, 22, 5, "i")
    fill(c, m_rect(32, 32, 43, 47), "d"); hl(c, 32, 43, 31, "k"); vl(c, 31, 31, 47, "k"); vl(c, 44, 31, 47, "k")
    for x in (26, 46): window(c, x, 26, w=2, h=3)
    horse(c, 1, 47, "t", "u", tack="pack")
    sack(c, 26, 47, "i")
@h("Spoils Wharf")
def _(c):                                   # the galley shed over the slip, the hull on its ways, oars, the water
    water(c, 0, 51, 42, 47)
    for x in (2, 48): pole(c, x, 16, 41)
    shed_roof(c, -1, 52, 18, 6, "r")
    hull = m_poly([(5, 29), (47, 29), (42, 38), (10, 38)])
    part(c, hull, "b", sw=2)
    hl(c, 7, 45, 32, "B")
    for x in range(10, 44, 4): line(c, x, 36, x - 3, 42, "b")
    put(c, ["kkk", "kpk"], 24, 26)
@h("Grand Tournament")
def _(c):                                   # two striped pavilions, the lists between, pennants
    tent2(c, 1, 47, 20, 30, "c", "s")
    tent2(c, 30, 47, 20, 30, "a", "s")
    beam(c, 18, 33, 40)
    for x in (20, 31): vl(c, x, 43, 47, "k")
    put(c, [".kkk.", "kpppk", "kpyPk", ".kPk.", "..k.."], 23, 30)
@h("Hiring Quay")
def _(c):                                   # the barracks by the water, coils of rope, a boat at the steps
    house(c, 1, 25, 17, mat="b", wins=[(4, 35), (20, 35)], door_at=11, door_ch="d", gwin=True)
    water(c, 27, 51, 41, 47)
    boat(c, 30, 44, 20, "b", mast=False)
    for x in range(33, 48, 4): line(c, x, 40, x - 2, 44, "b")
    for x in (28, 40): put(c, [".kkk.", "kiIik", "kIkIk", "kiIik", ".kkk."], x, 34 if x == 28 else 33)
@h("Siege Camp")
def _(c):                                   # a palisade round the tents, the campfire, a pennant
    palisade(c, 0, 51, 47, 11)
    from pixel_art64 import tent
    tent(c, 4, 34, 18, 16, "s"); tent(c, 28, 34, 16, 14, "s")
    put(c, ["...k....", "..kfk...", ".kfyfk..", ".kfyyfk.", "kkbkkbkk"], 21, 31)
    flagpole(c, 48, 6, 34, "p")
@h("Siege Works")
def _(c):                                   # the ram under its hide roof, on wheels
    part(c, m_poly([(4, 30), (26, 14), (48, 30)]), "i", sw=3, bottom=False)
    for (x, y) in m_poly([(4, 30), (26, 14), (48, 30)]):
        if get(c, x, y) == "i" and y % 3 == 0: px(c, x, y, "I")
    hl(c, 3, 49, 30, "k")
    for x in (7, 44): pole(c, x - 1, 30, 42)
    part(c, m_rect(0, 33, 40, 37), "b", sw=1)
    part(c, m_rect(0, 32, 4, 38), "m", sw=1)
    beam(c, 4, 47, 40)
    for x in (10, 26, 41): part(c, m_ell(x, 44, 3.6, 3.6), "b", sw=0); px(c, x, 44, "k")
@h("War College")
def _(c):                                   # the college hall, its tower and flag, the sand table outside
    hall(c, 1, 31, 47, 18, "t", "r", rh=7, wins=[(5, 34), (23, 34)], door_at=14)
    tower(c, 33, 13, 47, 34, "t", top="cren", wins=[(37, 22), (37, 32)])
    flagpole(c, 38, 2, 11, "p")


# ================================================================ Raw materials
@h("Fishmongery")
def _(c):                                   # the fish house on the jetty, fish hung on the rack, a boat
    water(c, 0, 51, 41, 47)
    part(c, m_rect(0, 38, 30, 40), "b", sw=0)
    house(c, 1, 21, 15, base=37, wins=[(4, 27)], door_at=12, door_ch="d", posts=[])
    for x in (24, 32): pole(c, x, 24, 40)
    beam(c, 23, 34, 24)
    for x in (26, 29): put(c, [".k.", "kek", "keE", "kek", ".k."], x, 27)
    boat(c, 33, 45, 17, "b", mast=False)
@h("Peat Bog")
def _(c):                                   # bog pools in the reeds, peat turves stacked to dry, the slane
    water(c, 0, 51, 40, 47)
    for x in range(1, 52, 4):
        if not 16 < x < 36: vl(c, x, 33 + (x % 3), 40, "l"); px(c, x, 32 + (x % 3), "L")
    for j in range(3):
        for i in range(3 - j):
            part(c, m_rect(18 + i * 5 + j * 2, 38 - j * 4, 22 + i * 5 + j * 2, 41 - j * 4), "B", sw=0)
    line(c, 40, 41, 44, 26, "b"); put(c, ["kk", "km", "km"], 39, 41)


# ================================================================ Secrecy
@h("Beacon Towers")
def _(c):                                   # two watch towers, the beacon burning on the taller
    tower(c, 4, 11, 47, 36, "u", top="cren", wins=[(7, 22), (7, 32)])
    put(c, ["..k.k..", ".kfkfk.", "kfyfyfk", "kfyyyfk", "kkkkkkk"], 6, 2)
    puff(c, 9, 0, 1)
    tower(c, 30, 11, 47, 26, "u", top="cren", wins=[(33, 30)])
    put(c, [".kkk.", "kbbbk", "kkkkk"], 33, 15)
@h("Black Market")
def _(c):                                   # dark houses, under the arch a stall hung in purple, lamps
    house(c, 0, 13, 22, mat="u", roof="u", wins=[(4, 30)], posts=[])
    house(c, 39, 13, 22, mat="u", roof="u", wins=[(43, 30)], posts=[])
    part(c, m_rect(13, 24, 38, 28), "u", sw=0, bottom=False)
    fill(c, m_rect(14, 29, 37, 47), "d")
    stall(c, 16, 47, 20, "a", "d", ("y", "c", "e"))
    for x in (12, 39): put(c, [".k.", "kyk", "kYk", ".k."], x, 26)
@h("Charnel House")
def _(c):                                   # the bone house: its skull over the door, bones stacked by the wall
    house(c, 2, 27, 20, mat="u", roof="u", door_at=12, door_ch="d", posts=[])
    put(c, [".kkkkk.", "kssssZk", "kskskZk", "kssssZk", ".kZkZk."], 11, 22)
    for j in range(3):
        for i in range(3 - j): put(c, ["kk..kk", "ksssZk", "kk..kk"], 32 + i * 6 + j * 3, 44 - j * 3)
    put(c, [".kkk.", "kssZk", "kkskk", ".kkk."], 39, 33)
@h("Cipher Chamber")
def _(c):                                   # a tall dark tower, the cipher wheel in its window, the writing desk
    tower(c, 14, 17, 47, 42, "u", top="hip", roof="u", door_at=20)
    put(c, ["..kkkkk..", ".kyyyyYk.", "kyykykyYk", "kykkkkkYk", "kyykykyYk", ".kyyyyYk.", "..kkkkk.."], 18, 14)
    for x in (16, 28): window(c, x, 28, w=2, h=3)
    beam(c, 36, 50, 40)
    for a in (37, 48): vl(c, a, 43, 47, "k")
    put(c, ["kkkk", "ksss", "kkkk"], 39, 38); put(c, [".k", "kb", "k."], 45, 36)
@h("Corsair Haven")
def _(c):                                   # the dark harbour house, a black-sailed ship with the skull flag
    water(c, 0, 51, 40, 47)
    house(c, 1, 17, 17, base=39, mat="u", roof="u", door_at=7, door_ch="d", posts=[])
    boat(c, 20, 43, 30, "u", sail="d")
    put(c, ["kkkkk", "kssZk", "kkskk", "kkkkk"], 33, 18)
@h("Dark Scriptorium")
def _(c):                                   # the scriptorium in the dark: a hooded scribe at his desk by candlelight
    house(c, 1, 25, 19, mat="u", roof="u", wins=[(4, 34)], door_at=15, door_ch="d", posts=[])
    folk(c, 33, 31, "rogue")
    beam(c, 29, 49, 40)
    for a in (30, 47): vl(c, a, 43, 47, "k")
    put(c, ["kkkkk", "kssZk", "kkkkk"], 41, 38); put(c, [".y.", "kfk", "ksk"], 46, 35)
@h("False Lights")
def _(c):                                   # the rocks, a lantern on a pole to draw ships in, a wreck on the reef
    water(c, 0, 51, 38, 47)
    rock = m_poly([(0, 48), (2, 28), (8, 22), (16, 24), (22, 32), (26, 48)])
    part(c, rock, "u", sw=3, bottom=False)
    for (x, y) in rock:
        if get(c, x, y) == "u" and (x + y * 2) % 7 == 0: px(c, x, y, "U")
    pole(c, 11, 6, 22); beam(c, 11, 18, 6)
    put(c, [".k.", "kkk", "kyk", "kYk", "kkk"], 16, 8)
    for (a, b) in ((19, 10), (21, 12), (20, 7)): px(c, a, b, "y")
    hull = m_poly([(30, 36), (48, 40), (44, 45), (31, 43)])
    part(c, hull, "b", sw=2); line(c, 38, 39, 34, 26, "k"); line(c, 39, 39, 35, 26, "b")
@h("Forgery Workshop")
def _(c):                                   # the forger's house, the press with its counterfeit sheet, the seal
    house(c, 1, 21, 17, mat="t", roof="u", wins=[(4, 36)], door_at=12)
    for x in (27, 41): pole(c, x, 24, 47)
    beam(c, 27, 43, 24); vl(c, 35, 27, 32, "m")
    part(c, m_rect(29, 33, 41, 36), "b", sw=0); part(c, m_rect(30, 37, 40, 40), "s", sw=0)
    put(c, [".kkk.", "kcccC", "kcyCk", ".kCk."], 45, 40)
@h("Forgotten Catacombs")
def _(c):                                   # an arch sunk in the hillside, steps going down into the dark, ivy
    hill = m_poly([(0, 48), (0, 20), (10, 12), (26, 9), (42, 12), (52, 20), (52, 48)])
    part(c, hill, "l", sw=4, bottom=False)
    arch = m_poly([(11, 48), (11, 24), (15, 17), (26, 14), (37, 17), (41, 24), (41, 48)])
    part(c, arch, "t", sw=2, bottom=False)
    fill(c, m_poly([(16, 48), (16, 27), (19, 22), (26, 20), (33, 22), (36, 27), (36, 48)]), "d")
    for y in range(38, 48, 3): hl(c, 17, 35, y, "u")
    for (x, y) in ((38, 18), (39, 20), (40, 22), (38, 24), (12, 26), (13, 30)): px(c, x, y, "l"); px(c, x + 1, y, "L")
@h("Plague Pit")
def _(c):                                   # the pit, shrouded bundles at its lip, the plague post, crows
    pit = m_ell(26, 44, 20, 5)
    part(c, pit, "o", sw=2, bottom=False); fill(c, m_ell(26, 44.5, 16, 3.4), "d")
    for x in (12, 20, 30): part(c, m_ell(x, 39, 4, 1.8), "s", sw=1)
    pole(c, 46, 20, 47); put(c, ["kkkkk", "kcccC", "kkckk", "kcccC", "kkkkk"], 43, 20)
    for (x, y) in ((10, 12), (16, 8), (34, 14)): bird(c, x, y)
@h("Rogue Network")
def _(c):                                   # two dark houses, a line of lanterns across the alley, rogues meeting
    tower(c, 1, 13, 47, 32, "u", top="cone", roof="u", wins=[(5, 22)], door_at=5)
    tower(c, 37, 13, 47, 32, "u", top="cone", roof="u", wins=[(41, 22)], door_at=41)
    line(c, 14, 20, 37, 20, "k")
    for x in (19, 27, 33): put(c, [".k.", "kyk", "kYk"], x - 1, 21)
    folk(c, 17, 32, "rogue"); folk(c, 26, 32, "rogue", dim=True)
@h("Secret Cellar")
def _(c):                                   # an honest house, and its cellar hatch open on stairs and casks
    house(c, 1, 23, 18, wins=[(4, 35)], door_at=14)
    part(c, m_poly([(27, 40), (50, 40), (50, 47), (27, 47)]), "d", sw=0)
    hl(c, 27, 50, 40, "k")
    for i in range(4): hl(c, 29 + i * 3, 34 + i * 3, 41 + i * 2, "b")
    line(c, 27, 40, 31, 26, "k"); line(c, 28, 40, 32, 26, "b")
    barrel(c, 42, 47, 6, 6)
@h("Smuggler's Nook")
def _(c):                                   # the dark house on the cove, its hoist lowering a crate to the boat below
    water(c, 0, 51, 42, 47)
    house(c, 1, 21, 19, base=41, mat="u", roof="u", wins=[(4, 30)], door_at=12, door_ch="d", posts=[])
    pole(c, 23, 14, 41); beam(c, 23, 41, 14); vl(c, 38, 17, 26, "k")
    crate(c, 35, 33, 7, 6)
    boat(c, 28, 45, 20, "b", mast=False)
@h("Syndicate Hub")
def _(c):                                   # three dark towers joined by covered bridges
    for x, hh in ((1, 34), (19, 40), (37, 34)):
        tower(c, x, 13, 47, hh, "u", top="cone", roof="u", wins=[(x + 4, 47 - hh + 8), (x + 4, 47 - hh + 18)])
    for x0, x1 in ((14, 19), (32, 37)): part(c, m_rect(x0 - 1, 26, x1 + 1, 30), "b", sw=0)
@h("Toll House")
def _(c):                                   # the toll house, the striped boom across the road, the coin box
    house(c, 1, 19, 21, mat="w", wins=[(4, 30)], door_at=10, posts=[])
    pole(c, 21, 30, 47)
    for x in range(24, 51):
        px(c, x, 31, "k"); px(c, x, 32, "c" if (x // 3) % 2 else "s"); px(c, x, 33, "k")
    part(c, m_rect(30, 41, 37, 47), "b", sw=1); put(c, ["kk"], 33, 41)
    coins(c, 40, 47, 2)
@h("Toxicarium")
def _(c):                                   # a dark stone base under a glass dome of poisonous growth, the skull sign
    part(c, m_rect(4, 32, 42, 47), "u", sw=2, top=True, bottom=False)
    door(c, 20, 47, w=4, h=7, ch="d")
    gl = m_ell(23, 32, 18, 17)
    for (x, y) in gl:
        if y < 32: px(c, x, y, "k" if any((x + a, y + b) not in gl for a, b in ((1, 0), (-1, 0), (0, -1))) else ("e" if (x - y) % 6 else "s"))
    for x in range(8, 40, 5): part(c, m_ell(x, 29, 2.6, 3), "l", sw=1); px(c, x, 27, "a")
    hl(c, 4, 42, 32, "k")
    pole(c, 45, 26, 47); put(c, [".kkk.", "kssZk", "kkskk", ".kkk."], 44, 21)


# ================================================================ Works
@h("Castle Hall")
def _(c):                                   # the white great hall and its flag tower
    house(c, 1, 31, 20, mat="s", wins=[(5, 33), (25, 33)], door_at=14, door_ch="b")
    tower(c, 35, 11, 47, 32, "s", top="spire", roof="r", wins=[(38, 22), (38, 32)])
    flagpole(c, 41, 0, 8, "p")
@h("Citadel")
def _(c):                                   # the citadel in white tiers, gate below, flag above
    for i, (x0, x1, y) in enumerate(((2, 49, 36), (8, 43, 25), (14, 37, 15))):
        wall(c, x0, x1, y, 47 if i == 0 else y + 11, "s")
        for x in range(x0, x1 + 1, 3): px(c, x, y - 1, "k"); px(c, x, y - 2, "k")
        hl(c, x0, x1, y - 1, "k")
    for x in range(16, 36, 6): window(c, x, 18, w=2, h=3)
    for x in range(11, 42, 7): window(c, x, 28, w=2, h=3)
    door(c, 22, 47, w=6, h=9, ch="d")
    flagpole(c, 26, 1, 13, "p")
@h("College of Engineering")
def _(c):                                   # the college: the gear on its gable, a drafting frame and plans
    house(c, 1, 27, 19, mat="t", roof="u", wins=[(4, 35), (22, 35)], door_at=12)
    put(c, ["..k.k.k..", ".kkmmmkk.", "kkmmkmmkk", ".kmkkkmk.", "kkmmkmmkk", ".kkmmmkk.", "..k.k.k.."], 10, 20)
    line(c, 33, 47, 38, 28, "b"); line(c, 45, 47, 40, 28, "b")
    part(c, m_rect(32, 28, 46, 38), "s", sw=0)
    line(c, 34, 36, 44, 30, "e"); line(c, 35, 30, 43, 36, "e"); hl(c, 34, 44, 33, "a")
@h("Cooperage")
def _(c):                                   # the cooper's shop, staves and hoops, barrels stacked
    house(c, 1, 21, 17, mat="t", wins=[(4, 36)], door_at=12, chim=15)
    for x, base in ((25, 47), (32, 47), (39, 47), (28, 39), (35, 39), (46, 47)): barrel(c, x, base, 7, 8)
    part(c, m_ell(46.5, 34, 4, 4), "m", sw=0); fill(c, m_ell(46.5, 34, 2.4, 2.4), ".")
@h("Fortified Church")
def _(c):                                   # the church and its battlemented tower
    tower(c, 2, 15, 47, 36, "t", top="cren", wins=[(7, 18), (7, 28)], door_at=6)
    cross(c, 9, 4)
    house(c, 19, 31, 18, mat="w", wins=[(22, 36), (43, 36)], door_at=32, posts=[])
@h("Storehouse")
def _(c):                                   # Labor Fief: the reeve's hall, a work gang hauling, field strips
    house(c, 1, 21, 17, mat="w", roof="i", wins=[(4, 36)], door_at=12, posts=[])
    for y in range(42, 48):
        for x in range(24, 52): px(c, x, y, "o" if (x // 4 + y) % 2 else "O")
    for i, x in enumerate((24, 33, 42)):
        folk(c, x, 28 + (i % 2), "worker")
        put(c, [".kkk.", "kiiIk", "kiIIk", ".kkk."], x + 3, 31 + (i % 2))
@h("Masons' Guild")
def _(c):                                   # the guild hall: the square and compasses on its gable, a chisel and block
    house(c, 1, 29, 20, mat="t", roof="u", wins=[(4, 34), (24, 34)], door_at=13, door_ch="b")
    put(c, ["....k....", "...kyk...", "..kykyk..", ".kyk.kyk.", "kyk...kyk", "kyyyyyyyk", "kkkkkkkkk"], 11, 19)
    part(c, m_rect(34, 38, 47, 47), "t", sw=1); hl(c, 35, 46, 42, "T"); vl(c, 40, 39, 42, "T")
    put(c, ["kk.", "km.", "kmk", "kbk", "kbk"], 44, 31)
@h("Census Hall")
def _(c):                                   # Tally House: the counting house, tally sticks on the wall, the clerk and his ledger
    house(c, 1, 25, 19, mat="t", roof="r", wins=[(4, 34), (20, 34)], door_at=11, door_ch="b")
    for x in range(5, 22, 3): put(c, ["k", "y", "y", "Y", "y", "k"], x, 21) if 9 < x < 18 else None
    folk(c, 36, 28, "scholar")
    beam(c, 30, 51, 39)
    for a in (31, 49): vl(c, a, 42, 47, "k")
    put(c, ["kkkkkkk", "ksssZsk", "kkkkkkk"], 41, 36); coins(c, 32, 38, 2)
@h("Tenebrous Oubliette")
def _(c):                                   # a black tower over the pit: the grate at its foot
    tower(c, 14, 21, 47, 44, "u", top="flat")
    hl(c, 13, 35, 3, "k")
    for x in (19, 29): window(c, x, 12, lit=False, w=2, h=3)
    put(c, ["kkkkkkkkkkk", "kdkdkdkdkdk", "kkkkkkkkkkk", "kdkdkdkdkdk", "kkkkkkkkkkk"], 19, 40)
    for x in (16, 33): put(c, ["kk", "km", "kk", "mk"], x, 26)
@h("Trade Guild")
def _(c):                                   # the guildhall: an open arcade below, the hall above, the guild banner
    wall(c, 2, 43, 16, 47, "w")
    timber(c, 2, 43, 16, 33, [12, 22, 32], beam_y=25)
    shed_roof(c, 0, 45, 16, 7, "r")
    for x in (6, 16, 26, 36): window(c, x, 20, w=3, h=4)
    for x0 in (4, 14, 24, 34):
        fill(c, m_rect(x0, 35, x0 + 7, 47), "d"); vl(c, x0 - 1, 34, 47, "k"); vl(c, x0 + 8, 34, 47, "k"); hl(c, x0, x0 + 7, 34, "k")
    hl(c, 2, 43, 33, "k")
    flagpole(c, 47, 10, 47, "p")
@h("Burgages")
def _(c):                                   # Villein Hovels: a row of mean thatched hovels, a muddy yard, a villein
    for i, x in enumerate((0, 18, 35)):
        wall(c, x + 1, x + 15, 33 + (i % 2) * 2, 47, "o")
        shed_roof(c, x - 1, x + 17, 33 + (i % 2) * 2, 9, "i")
        door(c, x + 6, 47, w=3, h=7, ch="d")
        window(c, x + 11, 38, lit=False, w=2, h=2) if i != 1 else None
    folk(c, 30, 32, "worker")
@h("Workyard")
def _(c):                                   # stacked timber and stone, a scaffold going up, the tread crane
    for x in (2, 14, 26): pole(c, x, 12, 47)
    for y in (12, 24, 36): beam(c, 1, 29, y)
    for x in range(4, 26, 4): hl(c, x, x + 2, 23, "b")
    line(c, 34, 47, 44, 10, "b"); line(c, 35, 47, 45, 10, "k"); line(c, 44, 10, 38, 16, "k"); vl(c, 38, 16, 26, "k")
    put(c, ["kkkk", "kttT", "kkkk"], 36, 27)
    part(c, m_ell(43, 41, 6, 6), "b", sw=0); fill(c, m_ell(43, 41, 4, 4), "."); line(c, 43, 35, 43, 47, "b"); line(c, 37, 41, 49, 41, "b")
    for j in range(3): part(c, m_rect(3, 44 - j * 2, 24, 45 - j * 2), "b", sw=0)


# ================================================================ redrawn with the kit's animals
@h("Animal Husbandry")
def _(c):                                   # the plank barn, a cow and a sheep at the fence, a hen
    house(c, 27, 23, 18, mat="b", gwin=True)
    put(c, [".kkkkkkk.", "kdddddddk", "kdBdddBdk", "kddBdBddk", "kdddBdddk", "kddBdBddk", "kdBdddBdk", "kdddddddk", "kdddddddk", "kdddddddk"], 34, 38)
    fence(c, 0, 26, 41, 7)
    cow(c, 1, 47)
    chicken(c, 22, 47)


# ================================================================ the short-paths draft's Holdings (Dec 22 2026)
from pixel_art64 import sheaf as _sheaf, anvil as _anvil

@h("Tithe Barn")
def _(c):                                   # a long buttressed stone barn under a great thatch, its cart doors open on the sheaves
    wall(c, 1, 38, 28, 47, "t")
    shed_roof(c, -1, 40, 28, 17, "i")
    for x in (1, 28, 36): part(c, m_poly([(x, 48), (x, 33), (x + 3, 30), (x + 4, 48)]), "t", sw=1, bottom=False)
    part(c, m_rect(9, 31, 23, 47), "d", sw=0, bottom=False)
    for x in (9, 21): part(c, m_rect(x - 2, 32, x + 3, 47), "b", sw=1, bottom=False)
    hl(c, 7, 25, 30, "b"); hl(c, 7, 25, 29, "k")
    for x in (13, 17): part(c, m_ell(x + 1.5, 45, 3, 3), "y", sw=1, bottom=False)
    part(c, m_ell(16.5, 41, 3, 3), "y", sw=1, bottom=False)
    _sheaf(c, 38, 47)
@h("Vintner's Hall")
def _(c):                                   # the vintners' guildhall: a stone wine shop, a jettied chamber over it, the grape sign
    wall(c, 3, 27, 36, 47, "t")
    wall(c, 1, 29, 22, 36, "w"); timber(c, 1, 29, 22, 36, [8, 15, 22], beam_y=33)
    for x in (4, 11, 18, 24): window(c, x, 25, w=2, h=4)
    gable(c, 15, 22, 16, "a")
    door(c, 12, 47, w=5, h=8, ch="b")
    for x in (5, 21): window(c, x, 39, w=2, h=3)
    hl(c, 30, 40, 24, "k"); hl(c, 30, 40, 25, "b"); hl(c, 30, 40, 26, "k")
    for x in (34, 38): px(c, x, 27, "k")
    for (a, b) in ((33, 28), (36, 28), (39, 28), (34, 31), (38, 31), (36, 34)): part(c, m_ell(a + .5, b + 1, 2, 2), "a", sw=1)
    barrel(c, 33, 47, 8, 9); barrel(c, 42, 47, 8, 9)
@h("Mead Hall")
def _(c):                                   # a jarl's feasting hall: steep thatch, crossed beam ends, shields, torches at the door
    wall(c, 4, 40, 33, 47, "b")
    line(c, 13, 3, 24, 14, "k"); line(c, 14, 3, 25, 14, "b"); line(c, 15, 3, 26, 14, "k")
    line(c, 31, 3, 20, 14, "k"); line(c, 30, 3, 19, 14, "b"); line(c, 29, 3, 18, 14, "k")
    gable(c, 22, 33, 23, "i")
    for (a, b) in ((22, 20), (22, 26)): window(c, a - 2, b - 1, w=2, h=2)
    door(c, 18, 47, w=7, h=12, ch="b")
    for x, ch in ((6, "c"), (12, "a"), (28, "y"), (34, "c")):
        part(c, m_ell(x + 2.5, 40, 3, 3), ch, sw=1); px(c, x + 2, 40, "m")
    barrel(c, 45, 47, 7, 8)
    for x in (43,): put(c, [".kkk.", "kyyyk", "kbbbk", "kbbbk", "kkkkk"], x + 3, 36)
@h("Cider Cellar")
def _(c):                                   # an earth-covered vault: the stone arch, casks in the dark, an apple tree over it
    tree(c, 39, 26, 25, 8)
    for (a, b) in ((34, 8), (40, 6), (44, 11), (37, 14), (43, 15), (32, 13)): px(c, a, b, "c"); px(c, a + 1, b, "c"); px(c, a, b + 1, "C"); px(c, a + 1, b + 1, "C")
    hill = m_poly([(0, 48), (2, 36), (9, 26), (20, 21), (34, 22), (45, 28), (51, 38), (52, 48)])
    part(c, hill, "l", sw=4, bottom=False)
    for (x, y) in hill:
        if get(c, x, y) == "l" and (x * 3 + y * 5) % 17 == 0: px(c, x, y, "L")
    arch = m_ell(20, 38, 15, 13) & m_rect(0, 0, 51, 47) | m_rect(5, 38, 34, 47)
    part(c, arch, "t", sw=2, bottom=False)
    for i in range(5, 35, 5): vl(c, i, 40, 43, "T")
    inn = m_ell(20, 38, 11, 9.5) | m_rect(9, 38, 30, 47)
    part(c, inn, "d", sw=0, bottom=False)
    for x, base in ((10, 47), (17, 47), (24, 47), (13, 39), (20, 39)): barrel(c, x, base, 7, 8)
    part(c, m_rect(37, 41, 48, 47), "b", sw=1, bottom=False)
    for x in (38, 41, 44): put(c, [".kk.", "kcCk", "kCCk"], x, 38)
@h("Pepper Barn")
def _(c):                                   # a boarded store up on staddle stones, its loft hoist, open sacks of black pepper
    for x in (3, 13, 24): part(c, m_poly([(x, 48), (x + 1, 43), (x + 4, 43), (x + 5, 48)]), "t", sw=1, bottom=False); hl(c, x - 1, x + 6, 42, "k"); hl(c, x, x + 5, 41, "T")
    wall(c, 1, 31, 22, 40, "b")
    gable(c, 16, 22, 17, "r")
    part(c, m_rect(12, 28, 20, 39), "d", sw=0); hl(c, 11, 21, 27, "k")
    part(c, m_rect(13, 13, 19, 19), "d", sw=0)
    hl(c, 16, 38, 10, "k"); hl(c, 16, 38, 9, "b"); hl(c, 16, 38, 8, "k"); vl(c, 36, 11, 22, "k")
    sack(c, 33, 29, "i")
    for a in range(41, 48, 2): hl(c, 14, 18, a, "b")
    for x, base in ((33, 47), (43, 47)):
        part(c, m_poly([(x - 1, base + 1), (x, base - 7), (x + 7, base - 7), (x + 8, base + 1)]), "i", sw=2, bottom=False)
        part(c, m_ell(x + 3.5, base - 7, 3.6, 2.2), "u", sw=1)
        for d in (1, 3, 5): px(c, x + d, base - 8, "k")
@h("Moot Hill")
def _(c):                                   # the assembly mound: a ring of standing stones, the old oak, the freemen gathered
    part(c, m_poly([(21, 30), (24, 24), (24, 14), (29, 14), (29, 24), (32, 30)]), "b", sw=1, bottom=False)
    oak = m_ell(26.5, 10, 12, 8.5) | m_ell(17, 13, 6.5, 5) | m_ell(36, 13, 6.5, 5)
    part(c, oak, "l", sw=3)
    for (x, y) in oak:
        if get(c, x, y) == "l" and (x * 7 + y * 3) % 11 == 0: px(c, x, y, "L")
    hill = m_poly([(0, 48), (3, 41), (11, 32), (20, 27), (33, 27), (42, 32), (49, 41), (52, 48)])
    part(c, hill, "l", sw=4, bottom=False)
    for (x, y) in hill:
        if get(c, x, y) == "l" and (x * 3 + y * 7) % 19 == 0: px(c, x, y, "L")
    for x, base, h_ in ((8, 40, 9), (39, 40, 9), (15, 33, 7), (33, 33, 7)):
        part(c, m_poly([(x, base + 1), (x + .5, base - h_ + 1), (x + 3, base - h_), (x + 5, base + 1)]), "t", sw=1, bottom=False)
    for x, k in ((16, "worker"), (30, "merchant"), (23, "noble")): folk(c, x, 33 if k != "noble" else 28, k, arm="staff" if k == "noble" else None)
@h("Great Hall")
def _(c):                                   # the lord's hall: tall lit windows, a gabled porch, banners in the owner's colours
    for x in (8, 41): chimney(c, x, 10, 20)
    wall(c, 2, 49, 26, 47, "w"); timber(c, 2, 49, 26, 47, [10, 41], beam_y=43)
    shed_roof(c, 0, 51, 26, 11, "r")
    for x in (4, 12, 34, 42): window(c, x, 30, w=4, h=9)
    wall(c, 18, 32, 27, 47, "t"); gable(c, 25, 27, 9, "r")
    door(c, 22, 47, w=6, h=11, ch="b")
    put(c, ["kkkkk", "kpppk", "kpyPk", ".kPk.", "..k.."], 23, 29)
@h("War Hall")
def _(c):                                   # a battlemented stone hall, crossed spears over the door, the shield row, a sentry
    wall(c, 1, 38, 22, 47, "t")
    for i in range(0, 40, 5): part(c, m_rect(i, 17, i + 2, 21), "t", sw=0, bottom=False)
    hl(c, 0, 39, 22, "k"); hl(c, 0, 39, 21, "k")
    for d, ch in ((-1, "k"), (1, "k"), (0, "b")): line(c, 11, 33 + d, 28, 24 + d, ch); line(c, 28, 33 + d, 11, 24 + d, ch)
    for x in (10, 28): put(c, [".k", "km"] if x == 10 else ["k.", "mk"], x, 22)
    door(c, 16, 47, w=6, h=11, ch="b")
    for x, ch in ((3, "p"), (9, "s"), (26, "s"), (32, "p")): put(c, ["kkkkk", "k" + ch * 3 + "k", "k" + ch + "m" + ch + "k", "k" + ch * 3 + "k", ".k" + ch + "k.", "..k.."], x, 37)
    for x in (4, 32): put(c, ["kkk", "kyk", "kyk", "kkk"], x + 1, 27)
    flagpole(c, 19, 3, 21, "p")
    folk(c, 42, 32, "guard"); vl(c, 49, 22, 46, "b"); put(c, [".k.", "kmk", "kMk"], 48, 19)
@h("Bishop's Mint")
def _(c):                                   # the bishop's coin house: the mitre on its gable, the minter at the die, struck coin
    house(c, 1, 27, 20, mat="t", roof="a", wins=[(4, 33), (20, 33)], door_at=12, door_ch="b", chim=21)
    put(c, ["...k...", "..kyk..", ".kyYyk.", "kyyYyyk", "kyyyyyk", "kkkkkkk"], 11, 18)
    _anvil(c, 29, 47)
    put(c, [".kkk.", "kyyYk", ".kkk."], 32, 34)
    folk(c, 39, 32, "worker", arm="hammer")
    coins(c, 28, 33, 0)
    for x, n in ((46, 5), (49, 3)):
        for j in range(n): put(c, ["kkkk", "kyYk"], x - 1, 46 - 2 * j)
@h("Paymaster's Hall")
def _(c):                                   # the pay table outside the hall: the paymaster, the coin, soldiers waiting in line
    house(c, 1, 21, 18, wins=[(4, 34)], door_at=13, roof="u")
    put(c, [".kkk.", "kyyYk", "kykYk", "kyyYk", ".kkk."], 9, 24)
    folk(c, 24, 28, "merchant")
    beam(c, 22, 34, 38)
    for a in (23, 31): pole(c, a, 41, 47)
    for x in (24, 28): put(c, [".kkk.", "kyyYk", "kyyYk"], x, 35)
    for x in (36, 44): folk(c, x, 32, "guard")
    for x in (43, 51): vl(c, x, 24, 46, "b"); put(c, ["k", "m"], x, 22)
@h("Assize Court")
def _(c):                                   # the county court: pediment and pillars, the scales in gold, the steps
    part(c, m_poly([(2, 24), (26, 7), (50, 24)]), "s", sw=2, bottom=False); hl(c, 1, 50, 24, "k")
    vl(c, 26, 12, 21, "y"); hl(c, 19, 33, 14, "y"); px(c, 26, 11, "Y"); hl(c, 23, 29, 22, "Y")
    for x in (19, 33):
        px(c, x, 15, "Y"); hl(c, x - 2, x + 2, 17, "k"); hl(c, x - 1, x + 1, 18, "y"); px(c, x - 1, 16, "Y"); px(c, x + 1, 16, "Y")
    wall(c, 5, 46, 25, 43, "t")
    for x in (4, 13, 35, 44): column(c, x, 25, 42, "s")
    for x in (9, 40): window(c, x - 1, 30, w=2, h=6)
    door(c, 21, 43, w=8, h=13, ch="b"); vl(c, 25, 32, 43, "k")
    for y, (a, b) in ((44, (2, 49)), (46, (0, 51))): part(c, m_rect(a, y, b, y + 1), "t", sw=0, bottom=False); hl(c, a, b, y, "k"); hl(c, a + 1, b - 1, y + 1, "t")
@h("Star Chamber")
def _(c):                                   # the king's secret court: dark walls, a night-blue vault set with gold stars, shut doors
    dome(c, 26, 23, 17, "a")
    for (a, b) in ((18, 12), (26, 9), (33, 13), (22, 17), (30, 19), (14, 19), (37, 19)):
        px(c, a, b, "y"); px(c, a - 1, b, "Y"); px(c, a + 1, b, "Y"); px(c, a, b - 1, "Y"); px(c, a, b + 1, "Y")
    vl(c, 26, 1, 5, "k"); put(c, [".y.", "yyy", ".y."], 25, 0)
    wall(c, 4, 47, 24, 47, "u"); hl(c, 2, 49, 23, "k"); hl(c, 2, 49, 24, "k")
    for x in (8, 14, 33, 39): window(c, x, 29, w=2, h=9)
    door(c, 20, 47, w=10, h=16, ch="d")
    vl(c, 26, 33, 47, "k"); put(c, [".y.", "yyy", ".y."], 22, 35); put(c, [".y.", "yyy", ".y."], 28, 35)
@h("Shire Hall")
def _(c):                                   # the shire's hall on its open arches: timbered chamber above, the clock turret and bell
    tower(c, 20, 11, 20, 13, "w", top="cone", roof="r"); clock(c, 23, 12)
    wall(c, 3, 48, 25, 37, "w"); timber(c, 3, 48, 25, 37, [10, 17, 25, 33, 40], beam_y=35)
    for x in (5, 12, 20, 28, 35, 42): window(c, x, 28, w=2, h=4)
    shed_roof(c, 1, 50, 25, 7, "r")
    wall(c, 3, 48, 37, 47, "t")
    for x in (6, 17, 28, 39):
        part(c, m_ell(x + 3.5, 42, 4, 3.5) | m_rect(x, 42, x + 6, 47), "d", sw=0, bottom=False)
    folk(c, 28, 33 + 1, "noble")
@h("Relic Market")
def _(c):                                   # a friar's stall of relics: gilt crosses, a skull, a casket; pilgrims buying
    stall(c, 1, 47, 27, "a", "s", ("y",))
    cross(c, 6, 36); cross(c, 22, 36)
    put(c, [".kkkkk.", "ksssssk", "kskskZk", "ksssssk", ".kZsZk.", "..kkk.."], 11, 35)
    folk(c, 30, 32, "monk"); folk(c, 38, 33, "pilgrim", arm="staff")
    part(c, m_rect(45, 41, 51, 47), "y", sw=1, bottom=False); hl(c, 45, 51, 43, "k"); px(c, 48, 44, "k")

# Dec 24 2026 (designer): the pictures follow the new printed names
for _o, _n in {'Festival & Games': 'Fairground', 'Merchant Armoury': 'Merchant Armory', 'Court Armoury': 'Court Armory', 'Caravanery': 'Caravanserai', 'Spice Merchant': 'Spice Market', 'Court Artists': 'Atelier', 'Hospitaller': 'Great Hospital', 'Grand Tournament': 'Tourney Grounds', 'Animal Husbandry': 'Pasture', 'Polish House': 'Lapidary House', 'Battery Park': 'Siege Battery', 'Serfdom': 'Serf Demesne', 'Port Authority': 'Customs House', 'March-Tower': 'March Tower', 'Colossus': 'The Colossus', 'Garrison': 'Barracks'}.items():
    for _p in ("holding:", "monument:"):
        if _p + _o in H: H[_p + _n] = H[_p + _o]
