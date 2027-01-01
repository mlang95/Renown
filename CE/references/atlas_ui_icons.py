# Atlas map style (Dec 15 2026, tabled for review): ink-and-wash versions of the board's small symbols, each drawn in a
# 24 x 24 box (viewBox 0 0 24 24) with no backing - the page adds a parchment tile (statuses, equipment) or disc (the
# resource strip). Keys follow the pixel sets they stand in for: "st:<status>" and "eq:<gear>" (sprites.py) and the
# card icon names the board's resource strip uses (card_icons.py via gen_settlement_board.pixel_icons). Gear is drawn
# under its PRINTED name (NAME_DISPLAY: Javelin prints as Throwing Axe, Pilum as Throwing Spear, ...); build() maps each
# data key to the picture of its printed name. Resource-strip pictures keep their pixel twins' subjects (Influence = wax seal).
import math

INK = "#2b2118"; PA = "#efe6cf"; ST = "#aab3ba"; STD = "#5f6870"; WD = "#8a6238"; LE = "#7d5230"; GO = "#c9a43a"
RE = "#9e2b25"; BL = "#2E5A8C"; GR = "#5d6b35"; FL = "#e0822e"; CL = "#cdbd93"; SN = "#f7f4ec"; SK = "#e7d9bd"

def n(v): return ("%.2f" % v).rstrip("0").rstrip(".")
def S(d, fill, w=.8, col=INK): return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (d, fill, col, n(w))
def L(d, w=1.0, col=INK): return '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"/>' % (d, col, n(w))
def C(cx, cy, r, fill, w=.8, col=INK): return '<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % (n(cx), n(cy), n(r), fill, col, n(w))
def R(x, y, w, h, fill, rx=0, sw=.8): return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % (n(x), n(y), n(w), n(h), n(rx), fill, INK, n(sw))
def G(inner, x=0, y=0, r=0, s=1): return '<g transform="translate(%s %s) rotate(%s) scale(%s)">%s</g>' % (n(x), n(y), n(r), n(s), inner)
def diag(inner, s=1): return G(inner, 12, 12, 45, s)          # drawn tip-up about 0,0, shown on the diagonal (tip top-right)
def mid(inner, s=1): return G(inner, 12, 12, 0, s)

# ---------- weapon parts (tip up, about 0,0, about +-13) ----------
def blade(y0, y1, w, fill=ST): return S("M0 %s L%s %s V%s H%s V%s Z" % (n(y0), n(w / 2), n(y0 + w * 1.2), n(y1), n(-w / 2), n(y0 + w * 1.2)), fill) + L("M0 %s V%s" % (n(y0 + w * 1.6), n(y1 - .6)), .45, STD)
def guard(y, w, h=1.6, fill=GO): return R(-w / 2, y, w, h, fill, .6)
def grip(y0, y1, w=1.8): return R(-w / 2, y0, w, y1 - y0, LE, .4)
def pommel(y, r=1.5): return C(0, y, r, GO)
def sword(tip, base, bw, gw, gl, pr=1.5):
    return blade(tip, base, bw) + grip(base + 1.4, base + 1.4 + gl) + guard(base, gw) + pommel(base + 1.4 + gl + pr * .7, pr)
def shaft(y0, y1, w=1.3, fill=WD): return R(-w / 2, y0, w, y1 - y0, fill, w / 2, .6)
def leaf(y0, y1, w): m = (y0 + y1) / 2; return S("M0 %s C%s %s %s %s 0 %s C%s %s %s %s 0 %s Z" % (n(y0), n(w / 2), n(m - 1), n(w / 2), n(m + 1), n(y1), n(-w / 2), n(m + 1), n(-w / 2), n(m - 1), n(y0)), ST)
def spikes(cx, cy, r, k=8, L_=1.6):
    out = ""
    for i in range(k):
        a = 2 * math.pi * i / k; c, s = math.cos(a), math.sin(a)
        out += S("M%s %s L%s %s L%s %s Z" % (n(cx + (r - .2) * c - .7 * s), n(cy + (r - .2) * s + .7 * c), n(cx + (r + L_) * c), n(cy + (r + L_) * s), n(cx + (r - .2) * c + .7 * s), n(cy + (r - .2) * s - .7 * c)), STD, .5)
    return out
def dagger(): return blade(-8, 2, 2.2) + guard(2, 5.5, 1.3) + grip(3.3, 6.8, 1.6) + pommel(7.6, 1.1)
def arrow(y0, y1): return L("M0 %s V%s" % (n(y0 + 2), n(y1)), .8, WD) + S("M0 %s L1.2 %s H-1.2 Z" % (n(y0), n(y0 + 2.6)), STD, .5) + L("M0 %s l-1.6 1.8 M0 %s l1.6 1.8 M0 %s l-1.6 1.8 M0 %s l1.6 1.8" % (n(y1 - 2.6), n(y1 - 2.6), n(y1 - 1.2), n(y1 - 1.2)), .6, RE)
def bowlimb(h, bend): return L("M-2 %s C%s %s %s %s -2 %s" % (n(-h), n(bend), n(-h * .55), n(bend), n(h * .55), n(h)), 2.4) + L("M-2 %s C%s %s %s %s -2 %s" % (n(-h), n(bend), n(-h * .55), n(bend), n(h * .55), n(h)), 1.2, WD) + L("M-2 %s V%s" % (n(-h), n(h)), .45)

EQ = {}
EQ["Farm Tool"] = diag(grip(3, 12, 2.2) + S("M-1 3.4 C-2 -4 3 -11 9 -10 C4 -8.5 1.4 -3 1.4 3.4 Z", ST) + R(-1.6, 2.4, 3.2, 1.4, STD, .4))
EQ["Pitchfork"] = diag(shaft(-6, 13) + L("M-3.4 -13 V-6.8 Q-3.4 -5 0 -5 Q3.4 -5 3.4 -6.8 V-13 M0 -13 V-5", 2.1) + L("M-3.4 -13 V-6.8 Q-3.4 -5 0 -5 Q3.4 -5 3.4 -6.8 V-13 M0 -13 V-5", 1.0, ST))
EQ["Cudgel"] = diag(S("M-1 12 L-1.4 -2 C-3.6 -5 -3.4 -11 0 -12.5 C3.4 -11 3.6 -5 1.4 -2 L1 12 Z", WD) + C(-1.2, -7, .6, LE, .3) + C(1.2, -4, .6, LE, .3) + R(-1.3, 8, 2.6, 3, LE, .5, .5))
EQ["Bill Hook"] = diag(shaft(-6, 13) + S("M.6 -5 V-11.5 C2.8 -13.6 5 -11.6 3.8 -9.2 C2.8 -10.4 1.8 -10 1.9 -8.6 L3.6 -5.6 Z", ST) + S("M-.6 -8 L-3.6 -9.4 L-.6 -6.6 Z", ST, .5) + S("M0 -13.5 L.7 -11 H-.7 Z", ST, .5))
EQ["Daggers"] = G(dagger(), 9.2, 13, -28) + G(dagger(), 14.8, 13, 28)
EQ["Short Sword"] = diag(S("M0 -8.5 C2 -4.5 2.2 -.5 1.6 3.4 H-1.6 C-2.2 -.5 -2 -4.5 0 -8.5 Z", ST) + grip(4.8, 8.4) + guard(3.4, 6.5, 1.4) + pommel(9.4, 1.4))
EQ["Spear"] = diag(shaft(-8, 13) + leaf(-13.5, -7, 3.4))
EQ["2HSpears"] = diag(shaft(-8, 13) + leaf(-13.5, -7, 3.4) + R(-3, -7.2, 6, 1.1, STD, .4) + R(-1.1, 5, 2.2, 1.4, LE, .3) + R(-1.1, 9, 2.2, 1.4, LE, .3))
EQ["Arming Sword"] = diag(sword(-12.5, 3, 2.6, 9, 4.2))
EQ["Flail"] = diag(shaft(1.5, 13, 2) + L("M0 1.6 L.8 -.4 L.2 -2.4 L1.2 -4.2", .9, STD) + C(2.4, -8.2, 3, STD) + spikes(2.4, -8.2, 3, 8, 1.4))
EQ["Halberd"] = diag(shaft(-9, 13) + S("M.6 -9.4 C4.4 -10.4 6 -7.4 5.6 -4 C4 -5 2 -5 .6 -4.6 Z", ST) + S("M-.6 -8.4 L-3.8 -7.2 L-.6 -6 Z", ST, .5) + S("M0 -13.8 L1 -9.2 H-1 Z", ST, .5))
EQ["Battle Axe"] = diag(shaft(-12, 13, 1.6) + S("M.8 -11 C5.4 -12.6 7.8 -8.6 7.4 -3.8 C6.4 -1.4 4.2 -2 2.8 -4 L.8 -4.4 Z", ST) + S("M-.8 -10 C-3.6 -11 -5 -8.6 -4.6 -5.4 C-3.6 -6 -2.2 -6 -.8 -5.6 Z", ST))
EQ["Cavalry Spear"] = diag(shaft(-8, 13, 1.5) + leaf(-13.5, -7, 3) + S("M.8 -6.6 L6.4 -4.8 L.8 -3 Z", RE, .5) + R(-1.1, 6, 2.2, 1.6, LE, .3))
EQ["Pike"] = diag(shaft(-11, 13.6, 1.1) + S("M0 -14.6 L1.1 -11 H-1.1 Z", ST, .5))
EQ["Morningstar"] = diag(shaft(-4, 12.5, 1.9) + C(0, -7.6, 3.3, STD) + spikes(0, -7.6, 3.3, 8, 1.6) + R(-1.2, 9, 2.4, 2.6, LE, .4, .4))
EQ["Bastard Sword"] = diag(sword(-13, 1.6, 2.6, 9, 6.6))
EQ["2HBastard"] = diag(sword(-13, .6, 2.8, 10, 8.4) + L("M-1 3.4 L1 4.6 M-1 5.4 L1 6.6 M-1 7.4 L1 8.6", .45, PA))
EQ["War Hammer"] = diag(shaft(-9, 13) + R(-4.6, -11.4, 4, 3.6, STD, .4) + S("M.6 -11.2 L5.8 -9.4 L.6 -7.8 Z", ST) + S("M0 -14.2 L.9 -11.4 H-.9 Z", ST, .5))
EQ["Lance"] = diag(S("M0 -13.8 L1.7 2 H-1.7 Z", "#d8c8a0") + L("M-1.1 -7 L1.1 -8.4 M-1.4 -3 L1.4 -4.6 M-1.6 1 L1.6 -.6", .9, RE) + S("M-3.8 4.6 L0 1.4 L3.8 4.6 Z", ST) + grip(4.6, 9.4, 1.9) + R(-1.3, 9.4, 2.6, 2.4, WD, .5))
EQ["Estoc"] = diag(blade(-13.8, 2, 1.5) + L("M1.2 2.8 a1.6 1.6 0 1 1 2.6 0", .8, GO) + grip(3.4, 8.2, 1.7) + guard(2, 8.4, 1.4) + pommel(9.2, 1.4))
EQ["Falchion"] = diag(S("M-1.4 3 V-7.6 C-1.4 -11 1.2 -13.2 3.6 -12.8 C2.8 -9 3.4 -3 2 3 Z", ST) + grip(4.4, 8.8) + guard(3, 7.4, 1.4) + pommel(9.8, 1.4))
EQ["Poleaxe"] = diag(shaft(-9, 13) + S("M.6 -10.4 C3.8 -11 5 -8.8 4.6 -6 C3.4 -6.6 2 -6.6 .6 -6.2 Z", ST) + R(-4.4, -10, 3.8, 3, STD, .4) + S("M0 -14.2 L1 -10.4 H-1 Z", ST, .5) + R(-1, 1, 2, 1.2, GO, .3, .4))
EQ["Claymore"] = diag(blade(-13.4, -.2, 2.9) + L("M-6.2 -2.8 L-1.4 .4 H1.4 L6.2 -2.8", 1.9) + L("M-6.2 -2.8 L-1.4 .4 H1.4 L6.2 -2.8", .9, ST) + C(-6.4, -3, 1, ST, .5) + C(6.4, -3, 1, ST, .5) + grip(.6, 8.6, 1.9) + pommel(9.8, 1.7))
EQ["Hunting Bow"] = mid(bowlimb(8.6, 4.4) + G(arrow(-10, 9), 0, 0, 90))
EQ["Longbow"] = diag(bowlimb(12.4, 4) + G(arrow(-11, 9), 0, 0, 90, .9), .98)
EQ["Throwing Axe"] = G(G(R(-.9, -6, 1.8, 15, WD, .8, .6) + S("M.6 -6.4 C2.4 -8.6 5.6 -8.4 7.4 -6.6 C6.2 -4.6 6.4 -1.6 7.4 .6 C5 .4 2.6 -.8 .6 -2.4 Z", ST), 0, 0, 0, 1.05), 12.6, 12.6, -28) + L("M3 19 C4.6 20.6 6.6 21.4 9 21.6 M2 15.6 C2.6 17.4 3.6 18.6 5 19.6", .8, "#8a7c5c")   # a small bearded axe in flight
EQ["Crossbow"] = mid(R(-1.6, -5, 3.2, 15, WD, 1) + L("M-9 -2 C-5 -7.6 5 -7.6 9 -2", 2.4) + L("M-9 -2 C-5 -7.6 5 -7.6 9 -2", 1.2, STD) + L("M-9 -2 L0 1.4 L9 -2", .45) + S("M0 -10 L1.3 -6 H-1.3 Z", ST, .5) + L("M0 -6 V1", .7, WD) + R(-.8, 4, 1.6, 3, STD, .3, .4))
EQ["Throwing Spear"] = diag(shaft(-8.6, 12.6, 1.1) + S("M0 -14.4 C1.5 -12.4 1.6 -10.2 .9 -8.4 H-.9 C-1.6 -10.2 -1.5 -12.4 0 -14.4 Z", ST, .5) + R(-1, 1.4, 2, 2.6, LE, .3, .4) + L("M1 2.4 C3.4 2.8 3.8 5 2.2 6", .6, LE))
EQ["Arquebus"] = diag(R(-.9, -13.6, 1.8, 17, STD, .5) + S("M-1.6 3.4 H1.6 L2.8 12.6 L-2.4 12.6 Z", WD) + L("M1 5 C3 5 3.6 3 2.6 1.4", .7, INK) + C(2.6, 1.2, .7, FL, .3))
EQ["Buckler Shield"] = mid(C(0, 0, 7, ST) + C(0, 0, 5.2, "none", .5) + C(0, 0, 2.4, GO))
EQ["Targe Shield"] = mid(C(0, 0, 9.4, LE) + "".join(C(7.3 * math.cos(a), 7.3 * math.sin(a), .75, GO, .3) for a in [i * math.pi / 4 for i in range(8)]) + C(0, 0, 2.6, ST))
EQ["Kite Shield"] = mid(S("M-7 -9.4 Q0 -12 7 -9.4 Q7.2 2 0 12 Q-7.2 2 -7 -9.4 Z", RE) + L("M0 -10.6 V10.2 M-6.6 -3.4 H6.6", 1.6, PA))
EQ["Tower Shield"] = mid(R(-7, -10.6, 14, 21.2, WD, 2.4) + L("M-2.4 -10.2 V10.2 M2.4 -10.2 V10.2", .5) + R(-7, -2, 14, 2.4, STD, .4, .5) + C(0, -.8, 1.4, GO, .4))
EQ["Heater Shield"] = mid(S("M-8 -9.6 H8 V-1.4 Q8 7 0 11 Q-8 7 -8 -1.4 Z", BL) + S("M-6 -1.6 L0 3.6 L6 -1.6 V1.4 L0 6.6 L-6 1.4 Z", PA, .4))
TORSO = "M-4.6 -10 L-9 -7.4 L-10.4 -.6 L-7.2 .4 L-6.2 -4 L-6.2 10.4 H6.2 L6.2 -4 L7.2 .4 L10.4 -.6 L9 -7.4 L4.6 -10 C2.8 -7.8 -2.8 -7.8 -4.6 -10 Z"
PLATE = "M-7 -7.6 C-4 -9.8 4 -9.8 7 -7.6 L7 2 C5.4 7.6 2.4 9.8 0 9.8 C-2.4 9.8 -5.4 7.6 -7 2 Z"
EQ["Cloth"] = mid(S(TORSO, CL) + R(-6.2, 3.6, 12.4, 1.6, LE, .3, .4))
EQ["Gambeson"] = mid(S(TORSO, "#ddd2b4") + L("M-3.4 -7 V10 M0 -7.6 V10 M3.4 -7 V10 M-6 -2 H6 M-6 2.6 H6 M-6 7 H6", .45, "#8a7c5c"))
EQ["Leather"] = mid(S(TORSO, LE) + L("M0 -7.6 V9.6", .5, "#4a2e18") + L("M-1.2 -6 L1.2 -4.6 M1.2 -6 L-1.2 -4.6 M-1.2 -2 L1.2 -.6 M1.2 -2 L-1.2 -.6 M-1.2 2 L1.2 3.4 M1.2 2 L-1.2 3.4", .5, SK))
EQ["Chainmail"] = mid(S(TORSO, "#a2a8ad") + "".join(L("M%s %s H%s" % (n(-5.8 if y > -4 else -4), n(y), n(5.8 if y > -4 else 4)), .9, STD).replace('stroke-linecap="round"', 'stroke-dasharray="1.1 .7"') for y in [-7.2 + 1.5 * i for i in range(12)]))
EQ["Plate"] = mid(S(PLATE, ST) + L("M0 -9 V9.4", .6, STD) + C(-7.6, -7.4, 2.6, ST, .7) + C(7.6, -7.4, 2.6, ST, .7) + L("M-6 4 C-3 6 3 6 6 4", .5, STD) + L("M-4.6 -6 C-3 -4 -3 0 -4 3", .5, SN))
EQ["Cuirass"] = mid(S(PLATE, ST) + L("M0 -9 V9.4", .6, STD) + L("M-6 4 C-3 6 3 6 6 4", .5, STD) + L("M-4.6 -6 C-3 -4 -3 0 -4 3", .5, SN))
EQ["Full Plate"] = EQ["Articulated Plate"] = mid(S(PLATE, ST) + L("M0 -9 V9.4 M-2.6 -8.6 C-2.2 -4 -2 2 -1.2 9 M2.6 -8.6 C2.2 -4 2 2 1.2 9 M-5.2 -7.6 C-4.6 -3 -4.4 1 -3.4 6.4 M5.2 -7.6 C4.6 -3 4.4 1 3.4 6.4", .5, STD) +
                     C(-7.6, -7.4, 2.6, ST, .7) + C(7.6, -7.4, 2.6, ST, .7) + L(PLATE, .9, GO))

# ---------- statuses (front view about 0,0) ----------
def swordp(): return sword(-10.5, 2.4, 2.2, 7, 3.4, 1.2)
STA = {}
STA["endurance"] = mid(S("M2.6 -10.4 L-5.6 1.2 H-.4 L-2.6 10.4 L6 -1.8 H.8 Z", GO))
STA["strained"] = mid(S("M0 -9.6 C4 -3.6 6.2 .4 6.2 3.6 A6.2 6.2 0 0 1 -6.2 3.6 C-6.2 .4 -4 -3.6 0 -9.6 Z", "#b8322b") + L("M-3 2.6 C-3 5 -1.4 6.4 .6 6.4", .8, "#f0b0a8"))   # a red teardrop (designer, Dec 15 2026)
STA["blocked"] = mid(C(0, 0, 8.6, PA, 2.4, RE) + R(-5.6, -1.5, 11.2, 3, RE, .6, .4))
STA["fatigue"] = mid(S("M0 -9.6 C4 -3.6 6.2 .4 6.2 3.6 A6.2 6.2 0 0 1 -6.2 3.6 C-6.2 .4 -4 -3.6 0 -9.6 Z", "#86afd1") + L("M-3 2.6 C-3 5 -1.4 6.4 .6 6.4", .8, SN))
STA["routed"] = mid(R(-6.6, -10.4, 1.6, 21, WD, .6, .5) + S("M-5 -9.6 C-1 -11 2 -7.6 7.4 -9 L7.4 -1.2 C2 .4 -1 -3 -5 -1.8 Z", SN))
STA["muster"] = mid(C(0, 0, 9, GR) + R(-1.6, -5.6, 3.2, 11.2, PA, .4, .5) + R(-5.6, -1.6, 11.2, 3.2, PA, .4, .5))
STA["sieging"] = G(L("M-6 10 L-1 -10 M1 10 L6 -10", 1.9) + L("M-6 10 L-1 -10 M1 10 L6 -10", .9, WD) + L("M-4.9 5.6 H2.1 M-3.9 1.6 H3.1 M-2.9 -2.4 H4.1 M-1.9 -6.4 H5.1", 1.0, WD), 12, 12, 0)
STA["besieged"] = mid(R(-5, -4, 10, 14, "#bcb4a5", .4) + R(-6, -6.4, 3, 3, "#bcb4a5", .2, .6) + R(-1.5, -6.4, 3, 3, "#bcb4a5", .2, .6) + R(3, -6.4, 3, 3, "#bcb4a5", .2, .6) +
                      S("M-1.6 10 V6 Q0 4.2 1.6 6 V10 Z", INK, .3) + S("M-4 -6 C-6 -9 -3 -10 -2.4 -12 C-1 -9.6 1 -10.4 1 -12.4 C3.6 -10 5.4 -8.6 3.6 -6 Z", FL, .6))
STA["battle"] = mid(G(swordp(), 0, 0, -40) + G(swordp(), 0, 0, 40))
STA["pillage"] = mid(G(R(-1.2, -2, 2.4, 13, WD, .6, .6) + R(-1.8, -3.4, 3.6, 2.2, STD, .4, .5) + S("M0 -12 C3.6 -8.6 4.4 -6 3 -3.6 H-3 C-4.4 -6 -3 -8 -1 -9 C-.6 -7.6 .6 -7.6 0 -12 Z", FL, .6), 0, 1, 25))
STA["destabilize"] = mid(S("M-.6 -8.4 A8.4 8.4 0 0 0 -1.4 8.3 L.6 3.4 L-1.6 .4 L.8 -3 Z", GO) + S("M1.6 -8.2 A8.4 8.4 0 0 1 .8 8.5 L2.8 3.6 L.6 .6 L3 -2.8 Z", GO) + L("M-4 -3.6 A4.6 4.6 0 0 0 -4.4 3.4", .6, "#8a6d1f"))
STA["tension"] = mid(S("M0 -10 L10.4 8.4 H-10.4 Z", GO) + R(-1.1, -4.4, 2.2, 7, INK, .6, .2) + C(0, 5.4, 1.2, INK, .2))
STA["invasion"] = mid(S("M-9 -2.6 H2 V-7.6 L10 0 L2 7.6 V2.6 H-9 Z", RE))
STA["unrest"] = mid(S("M0 -9.4 C6 -9.4 8 -5 7.4 -.6 C7 2 5 3 4.4 4.4 V7.6 H-4.4 V4.4 C-5 3 -7 2 -7.4 -.6 C-8 -5 -6 -9.4 0 -9.4 Z", SN) + C(-3, -1.6, 2, INK, .2) + C(3, -1.6, 2, INK, .2) +
                    S("M0 1.4 L1 3.6 H-1 Z", INK, .2) + L("M-2 4.6 V7.6 M0 4.6 V7.6 M2 4.6 V7.6", .5))
STA["damaged"] = mid(R(-9, -7, 18, 14, "#bcb4a5", .6) + L("M-9 -2.4 H9 M-9 2.4 H9 M-3 -7 V-2.4 M4 -7 V-2.4 M0 -2.4 V2.4 M-5 2.4 V7 M5 2.4 V7", .45, "#7b7366") +
                     L("M1.4 -7 L-.6 -3.4 L2 -.4 L-1 3.4 L.6 7", 1.2, INK) + S("M5.6 7.4 L8.4 6.6 L9.4 9.4 L6 10 Z", "#bcb4a5", .5))
STA["weary"] = mid(R(-8, -10.6, 1.8, 21.2, WD, .6, .5) + S("M-6.2 -9.6 C-2 -11 2 -8.2 8.6 -9.4 L6.4 -6.2 L8.8 -3.2 L4.4 -2.2 L6 2 L2 .4 L.4 5 L-2 1.6 L-4 4.6 L-6.2 2.2 Z", RE) + L("M-2.6 -6.4 L-.6 -4 L-2.4 -2", .7, INK))   # a torn banner (Dec 31 2026)
STA["triumph"] = mid(R(-8, -10.6, 1.8, 21.2, WD, .6, .5) + S("M-6.2 -9.8 H9.4 L5.8 -4.4 L9.4 1 H-6.2 Z", GO) + C(-.6, -4.4, 2.5, PA, .5))
STA["lowpo"] = mid(S("M-8.6 7.4 L-9.8 -5.4 L-5 -.8 L-1.8 -8 L-.4 -3.4 L-2.6 .4 L-.2 3.6 L-1.8 7.4 Z", GO) + S("M1.4 7.4 L2.8 3.4 L.4 .2 L2.6 -5 L5 -.8 L9.8 -5.4 L8.6 7.4 Z", GO) + L("M-8.2 4.6 H-1.2 M2.6 4.6 H8.4", .6, "#8a6d1f"))
STA["build"] = mid(G(R(-1.3, -4, 2.6, 15, WD, .7, .6) + R(-7, -9.6, 14, 6.2, STD, 1), 0, 0, 35))
STA["intercept"] = mid(R(-9, -3, 18, 4, PA, .6) + "".join(R(x, -3, 2.6, 4, RE, 0, .2) for x in (-7.4, -2.2, 3)) + R(-8.4, 1, 1.8, 9, WD, .4, .5) + R(6.6, 1, 1.8, 9, WD, .4, .5) + C(7.5, -6, 2, FL, .5))

# ---------- the resource strip and Army card stats (card icon names), front view, kept within a radius of about 9.5 ----------
def candle(x, lit, sc=1):
    g = R(-2, -3, 4, 10, SN if lit else "#d8d0be", .4) + R(-4, 7, 8, 1.8, STD, .5, .5) + L("M0 -3 V-4.6", .6)
    g += S("M0 -10 C2 -7.4 2.2 -5.6 0 -4.4 C-2.2 -5.6 -2 -7.4 0 -10 Z", FL, .5) if lit else L("M0 -5 C-1.6 -6.6 1.4 -7.6 0 -9.4 M.4 -9.6 C1.8 -10.6 .6 -12 1.6 -12.6", .7, "#8b8478")
    return G(g, x, 0, 0, sc)
def coin(x, y, r=4.4): return C(x, y, r, GO) + C(x, y, r * .6, "none", .5)
def tree(sea):
    g = R(-1.2, 1, 2.4, 8.4, WD, .6, .5) + L("M0 3 L-3 -1 M0 1.6 L3.4 -2", .9, WD)
    crown = "M0 -9.4 C4 -9.6 7.6 -6.6 7 -2.4 C6.6 1 3.4 2.4 0 1.6 C-3.4 2.4 -6.6 1 -7 -2.4 C-7.6 -6.6 -4 -9.6 0 -9.4 Z"
    if sea == "spring": g += S(crown, "#9cc16a") + "".join(C(x, y, 1, "#f2a6c0", .3) for x, y in [(-3.6, -5), (2, -6.6), (4.4, -2.4), (-1, -2), (-4.8, -1.4), (1, -8.2)])
    elif sea == "summer": g += S(crown, "#4f8a34") + L("M-3 -5 C-1 -6.6 1 -6.6 2.6 -5", .5, "#86b860")
    elif sea == "fall": g += S(crown, "#d9822e") + C(5, 7.6, .9, "#c4561f", .3) + C(-5.4, 8.6, .9, "#c4561f", .3) + L("M-3 -5 C-1 -6.6 1 -6.6 2.6 -5", .5, "#f0b25a")
    else: g = L("M0 1 V9.4", 2.4, WD) + L("M0 3 L-3.6 -2 L-5 -5 M-3.6 -2 L-1.4 -6 M0 1.6 L3.6 -3 L5.4 -4 M3.6 -3 L2.6 -7.4 M0 0 V-8", 1.1, WD) + S("M-7.4 9.4 C-4 7.8 4 7.8 7.4 9.4 Z", SN, .5) + L("M-4.6 -4.6 H-2.8 M2 -7.4 H3.6 M4.4 -4 H6", .9, SN)
    return mid(g)
def figure(x, y, s=1): return G(C(0, -4.2, 1.9, ST, .6) + S("M-2.6 -2 H2.6 L3 5 H-3 Z", RE, .6) + L("M3.4 7 L3.4 -9", .7, WD) + S("M3.4 -11 L4.2 -8.8 H2.6 Z", ST, .4), x, y, 0, s)
RES = {}
RES["gold"] = mid(coin(-2.6, 2.6) + coin(2.8, -.6) + coin(-.4, -4.4, 3.6))
RES["influence"] = mid(S("M-2.2 4 L-4.2 10 L-1.4 8.6 L0 4.4 Z", RE, .5) + S("M2.2 4 L4.2 10 L1.4 8.6 L0 4.4 Z", RE, .5) +
                       S("M0 -8.6 C3 -8.8 6 -6.2 6.2 -3 C6.6 .8 3.6 4.4 0 4.4 C-3.6 4.4 -6.6 .8 -6.2 -3 C-6 -6.2 -3 -8.8 0 -8.6 Z", RE) + C(0, -2.2, 3.4, "#7e1f1a", .5) + L("M-1.4 -3.4 L1.4 -1 M1.4 -3.4 L-1.4 -1", .6, "#c9605a"))
RES["faith"] = mid(candle(0, True))
RES["doubt"] = mid(candle(0, False))
RES["public_order"] = mid(candle(-3.8, True, .82) + candle(3.8, False, .82))
RES["craft"] = mid(R(-8.4, 0, 8, 8, WD, .5) + L("M-8.4 0 L-.4 8 M-.4 0 L-8.4 8", .5) + S("M1 1 Q.2 4.6 1 8 H7.6 Q8.4 4.6 7.6 1 Z", "#9a6a32") + L("M.6 3 H8 M.6 6 H8", .5) + S("M-5.4 -7.6 Q-6.6 -4.6 -5.4 -1 H5.4 Q6.6 -4.6 5.4 -7.6 Z", CL) + L("M-1 -7.6 V-1 M2.4 -7.6 V-1", .5, "#8a7c5c"))
GLV = "#8a6a4a"   # Authority: a clenched right fist, knuckles up, thumb across, on the table (card icon: fist slammed on the table)
RES["authority"] = mid(R(-4.6, 3.4, 9.2, 4.4, "#6e4f33", .8, .6) + "".join(R(x, -8.2, 3, 6.4, GLV, 1.4, .6) for x in (-6, -3, 0, 3)) +
                       S("M-6.2 -2.4 H6 C6.6 -2.4 6.8 -1.6 6.6 -.8 L5.6 3.6 H-5.4 L-6.6 -.6 C-6.8 -1.6 -6.8 -2.4 -6.2 -2.4 Z", GLV, .6) +
                       S("M-6.6 -2.6 C-6 -5.4 -3 -5.6 -1.2 -3.8 C.8 -2.4 3 -2.6 3.4 -1.2 C3.6 0 2.6 .6 1 .4 L-5 -.2 Z", "#9c7a56", .6) +
                       L("M-4.5 -8 V-7 M-1.5 -8 V-7 M1.5 -8 V-7 M4.5 -8 V-7", .5, "#c9ab88") + R(-9.6, 7.6, 19.2, 2, WD, .4, .5))
RES["Industry"] = mid("".join(S("M%s %s L%s %s L%s %s L%s %s Z" % tuple(n(v) for v in (9 * math.cos(a - .18), 9 * math.sin(a - .18), 9 * math.cos(a + .18), 9 * math.sin(a + .18), 6.8 * math.cos(a + .3), 6.8 * math.sin(a + .3), 6.8 * math.cos(a - .3), 6.8 * math.sin(a - .3))), BL, .4) for a in [i * math.pi / 4 for i in range(8)]) +
                      C(0, 0, 7, BL, .6) + C(0, 0, 5, PA, .5) + G(R(-.8, -1, 1.6, 7.4, WD, .4, .4) + R(-3, -3.6, 6, 2.8, STD, .5, .4), 0, 0, 40))
RES["Prowess"] = mid(S("M-8 -8.6 H8 V-1.2 Q8 6 0 10 Q-8 6 -8 -1.2 Z", RE) + G(sword(-7, 2, 1.6, 5, 2.4, .9), 0, 0, -38) + G(sword(-7, 2, 1.6, 5, 2.4, .9), 0, 0, 38))
RES["Cunning"] = mid(C(0, 0, 9, "#3a3a40") + S("M0 -7.6 C4 -7.6 6 -4 6 0 L6.4 8.4 H-6.4 L-6 0 C-6 -4 -4 -7.6 0 -7.6 Z", "#24242a", .5, "#5a5a64") + S("M-3.6 -1 C-1.8 -3.4 1.8 -3.4 3.6 -1 C1.8 2.4 -1.8 2.4 -3.6 -1 Z", "#111", .3) + C(-1.6, -.9, .7, GO, .2) + C(1.6, -.9, .7, GO, .2))
RES["Piety"] = mid("".join(L("M%s %s L%s %s" % (n(6.4 * math.cos(a)), n(6.4 * math.sin(a)), n(9.4 * math.cos(a)), n(9.4 * math.sin(a))), 1.1, GO) for a in [i * math.pi / 8 for i in range(16)]) + C(0, 0, 5.8, "#f3e3a6", 1.2, GO) + L("M0 -3.6 V3.8 M-2.6 -1 H2.6", 1.2, "#8a6d1f"))
RES["edict"] = mid(R(-6, -8, 12, 15, "#efe2c2", .5) + R(-7, -9.4, 14, 2.6, "#d8c8a0", 1.2, .6) + R(-7, 6, 14, 2.6, "#d8c8a0", 1.2, .6) + L("M-4 -4 H4 M-4 -1.4 H4 M-4 1.2 H1.6", .5, "#8a7c5c") +
                    S("M2 4.6 L1 10.4 L2.6 9.6 L3.6 4.6 Z M4.6 4.6 L5 10.4 L6.4 9.4 L5.6 4.6 Z", RE, .3) + C(3.8, 3.8, 2.4, RE, .6))
RES["army"] = mid(R(-6.2, -9.6, 1.6, 19.4, WD, .6, .5) + C(-5.4, -9.8, 1.1, GO, .4) + S("M-4.6 -8.4 H7.8 L5 -4.2 L7.8 0 H-4.6 Z", RE))
RES["settlement"] = mid(S("M1 -2 V-6 L3 -10 L5 -6 V-2 Z", "#e8e2d4", .6) + R(-8.6, -2, 17.2, 10, "#e8e2d4", 0, .6) + L("M-8.6 -2 v-1.6 h2 v1.6 h2 v-1.6 h2 v1.6 h2 v-1.6 h2 v1.6 h2 v-1.6 h2 v1.6 h2 v-1.6 h1.2 v1.6", .6) +
                         S("M-2 8 V3.6 Q0 1.6 2 3.6 V8 Z", INK, .3) + S("M.4 -6 L3 -11 L5.6 -6 Z", RE, .5))
RES["renown"] = mid(L("M-2 7.6 C-7.4 6 -9 -1 -5.6 -7.4 M2 7.6 C7.4 6 9 -1 5.6 -7.4", 1.1, "#4f6b2a") +
                    "".join(G(S("M0 -1.8 C1.4 -1 1.4 1 0 1.8 C-1.4 1 -1.4 -1 0 -1.8 Z", "#7a9a3e", .4), sx * x, y, sx * r) for sx in (1, -1) for x, y, r in [(7.4, 4, -30), (8.2, .4, -10), (7.8, -3.2, 15), (6.4, -6.4, 35)]) +
                    S("M-2.4 6.6 L2.4 6.6 L3.4 10 L0 8.4 L-3.4 10 Z", RE, .5))
RES["extort"] = mid(coin(-3.4, 5, 3.4) + coin(3, 6, 3) + coin(-.2, 2.6, 2.8) + G(blade(-8, 2, 2.2) + L("M0 -6 V-1", .9, RE) + guard(2, 5.6, 1.2) + grip(3.2, 6.6, 1.5) + pommel(7.4, 1.1), 1, -2.4, 32))
RES["spring"] = tree("spring"); RES["summer"] = tree("summer"); RES["fall"] = tree("fall"); RES["winter"] = tree("winter")
def glass(): return R(-5, -9, 10, 1.8, WD, .6, .5) + R(-5, 7.2, 10, 1.8, WD, .6, .5) + S("M-4 -7.2 H4 C4 -3 1 -1.4 1 0 C1 1.4 4 3 4 7.2 H-4 C-4 3 -1 1.4 -1 0 C-1 -1.4 -4 -3 -4 -7.2 Z", "#e9eef0", .6) + S("M-2.6 -4.6 H2.6 C1.8 -2.6 .6 -1.6 0 -.6 C-.6 -1.6 -1.8 -2.6 -2.6 -4.6 Z M0 2 L3 7 H-3 Z", "#d6b46a", .3)
RES["timer"] = mid(glass())
RES["siege_timer"] = mid(R(-9, -3, 9, 12, "#bcb4a5", .5) + L("M-9 1 H0 M-9 5 H0 M-4.6 -3 V1 M-4.6 5 V9", .4, "#7b7366") + L("M-7 9 L-1.4 -8 M-3.6 9 L2 -8", 1.4) + L("M-7 9 L-1.4 -8 M-3.6 9 L2 -8", .7, WD) +
                         L("M-5.8 5 H-2.4 M-4.6 1.4 H-1.2 M-3.4 -2.2 H0", .8, WD) + G(glass(), 5.4, 3, 0, .55))
RES["strike"] = mid(G(sword(-10.6, 2.8, 2.4, 7.4, 3.4, 1.2), -1, 1, 35) + L("M4.6 -9.4 C7.4 -7.6 8.6 -4.6 8.2 -1.4 M2.4 -9.8 C4.6 -9.2 6 -8.4 7 -7", .8, "#8a7c5c"))
RES["initiative"] = mid(S("M-8.6 -6.4 L-2 0 L-8.6 6.4 L-6 6.4 L.6 0 L-6 -6.4 Z", RE, .5) + S("M-.6 -6.4 L6 0 L-.6 6.4 L2 6.4 L8.6 0 L2 -6.4 Z", RE, .5))
RES["save"] = mid(S("M-7.6 -8.8 H7.6 V-1.2 Q7.6 6.4 0 10 Q-7.6 6.4 -7.6 -1.2 Z", ST) + S("M-5.6 -6.8 H5.6 V-1.2 Q5.6 4.6 0 7.6 Q-5.6 4.6 -5.6 -1.2 Z", "none", .5) + L("M-4 -5 C-3 -2 -3 1 -1.6 4", .7, SN))
RES["parry"] = mid(G(R(-1, -3, 2, 13, WD, .8, .6) + C(0, -6.4, 3.4, STD) + spikes(0, -6.4, 3.4, 6, 1.3), -1, 1, -40) + G(sword(-10, 2.6, 2.2, 7, 3.2, 1.1), 1, 1, 40))   # a sword catching a mace
RES["heal"] = mid(R(-7.6, -7.6, 15.2, 15.2, SN, 2.4) + R(-1.8, -5.4, 3.6, 10.8, RE, .4, .4) + R(-5.4, -1.8, 10.8, 3.6, RE, .4, .4))   # Recover (prints Heal): a field dressing
RES["morale"] = mid(S("M0 8.6 C-4 5.4 -8.4 2 -8.4 -2.6 C-8.4 -6.4 -4.4 -8.4 0 -4.6 C4.4 -8.4 8.4 -6.4 8.4 -2.6 C8.4 2 4 5.4 0 8.6 Z", RE) + L("M-5.6 -3.6 C-5.6 -5.4 -4 -6.2 -2.6 -5.6", .8, "#d98a84"))
RES["ap"] = mid(S("M-1 -9 C-5 -9 -7.4 -6.4 -7.4 -2.4 V5.4 C-7.4 7.4 -5.6 8.6 -3.4 8.6 H-1.6 L.4 4 L-1.6 .6 L.6 -3 L-.8 -6 Z", ST) + S("M1.6 -9 C5.4 -9 7.4 -6.4 7.4 -2.4 V5.4 C7.4 7.4 5.6 8.6 3.4 8.6 H1.6 L3.4 4 L1.6 .6 L3.6 -3 L2 -6.2 Z", ST) +
                R(-6.4, -3.4, 5.6, 1.4, INK, .3, .2) + R(2.4, -3.4, 4.4, 1.4, INK, .3, .2))
RES["speed"] = mid(S("M-6.6 7.6 C-9.4 1 -8 -8.4 0 -8.6 C8 -8.4 9.4 1 6.6 7.6 L3.4 7.6 C5.4 2.6 5 -4.6 0 -4.8 C-5 -4.6 -5.4 2.6 -3.4 7.6 Z", ST) +
                   "".join(C(x, y, .6, INK, .2) for x, y in [(-6.6, 3), (-6.6, -2), (-4, -6.4), (6.6, 3), (6.6, -2), (4, -6.4)]))
RES["size"] = mid(figure(-5.4, 2.6, .78) + figure(5.4, 2.6, .78) + figure(0, 1, .9))

def build(gear=(), disp=None):
    """{key: inner SVG in a 24 x 24 box}: "st:<status>", "eq:<gear data key>" (the picture of its printed name) and the
    card icon names of the resource strip. gear = the data's gear keys (WEAPONS, SHIELDS, ARMORS); disp = NAME_DISPLAY."""
    disp = disp or {}
    out = {"st:" + k: v for k, v in STA.items()}
    missing = []
    for k in gear:
        nm = disp.get(k, k)
        if nm in EQ: out["eq:" + k] = EQ[nm]
        elif k != "None": missing.append(nm)
    if missing: print("  WARN atlas: no gear picture for " + ", ".join(sorted(missing)))
    out.update(RES)
    return out
