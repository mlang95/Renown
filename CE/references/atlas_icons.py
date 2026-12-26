# Atlas map style (board setting, Dec 15 2026; tabled for review): an ink picture for every Holding, keyed by its PRINTED
# (display) name, drawn about +-10 units round 0,0, plus the Domain-themed roundel frames. Used by atlas_art.py.
INK = "#2b2118"; PA = "#efe6cf"; GOLD = "#c9a43a"
DOMC = {"Industry": "#2E5A8C", "Prowess": "#9E2B25", "Piety": "#C6A024", "Cunning": "#3a3a40", "Natural": "#5d6b35", "Any": "#7a5c35"}

def n(v): return ("%.2f" % v).rstrip("0").rstrip(".")
def g(inner, x=0, y=0, s=1, r=0): return '<g transform="translate(%s %s) rotate(%s) scale(%s)">%s</g>' % (n(x), n(y), n(r), n(s), inner)
def P(d, fill=INK): return '<path d="%s" fill="%s"></path>' % (d, fill)
def L(d, w=1.4, col=INK): return '<path d="%s" stroke="%s" stroke-width="%s" fill="none" stroke-linecap="round" stroke-linejoin="round"></path>' % (d, col, n(w))
def C(cx, cy, r, fill=INK): return '<circle cx="%s" cy="%s" r="%s" fill="%s"></circle>' % (n(cx), n(cy), n(r), fill)
def E(cx, cy, rx, ry, fill=INK): return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"></ellipse>' % (n(cx), n(cy), n(rx), n(ry), fill)
def Rc(x, y, w, h, fill=INK, rx=0): return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"></rect>' % (n(x), n(y), n(w), n(h), n(rx), fill)

# ---------- primitives ----------
def hut(): return Rc(-7, -1, 14, 9) + P("M-9 -1 L0 -9 L9 -1 Z") + Rc(-1.6, 3, 3.2, 5, PA)
def tower(): return Rc(-4.5, -5.5, 9, 14.5) + Rc(-5.5, -9, 2.4, 3.6) + Rc(-1.2, -9, 2.4, 3.6) + Rc(3.1, -9, 2.4, 3.6) + Rc(-5.5, -6.5, 11, 1.6) + Rc(-1, -2, 2, 3.4, PA)
def church(): return (Rc(-8, -3, 6, 11) + P("M-9 -3 L-5 -12 L-1 -3 Z") + L("M-5 -12 V-16 M-6.6 -14.4 H-3.4", 1.1) +
                      Rc(-2, 1, 10, 7) + P("M-3 1 L3 -4.5 L9 1 Z") + P("M2 8 V5 Q3.5 3 5 5 V8 Z", PA) + C(-5, 1, 1.2, PA))
def castle(): return (Rc(-8, -2, 16, 10) + Rc(-10, -7, 5, 15) + Rc(5, -7, 5, 15) + Rc(-10.5, -9.5, 2, 2.6) + Rc(-7, -9.5, 2, 2.6) + Rc(5, -9.5, 2, 2.6) + Rc(8.5, -9.5, 2, 2.6) +
                      Rc(-4, -4.5, 2, 2.6) + Rc(-0.5, -4.5, 2, 2.6) + Rc(3, -4.5, 1.6, 2.6) + P("M-2 8 V4 Q0 1.5 2 4 V8 Z", PA))
def hall(): return Rc(-9, -1, 18, 9) + P("M-10.5 -1 L-6 -7.5 H6 L10.5 -1 Z") + P("M-1.8 8 V4 Q0 2 1.8 4 V8 Z", PA) + Rc(-6.5, 2, 2.4, 2.6, PA) + Rc(4.1, 2, 2.4, 2.6, PA)
def temple(): return P("M-10 -4 L0 -10 L10 -4 Z") + Rc(-10, -4, 20, 1.6) + Rc(-10, 7, 20, 2.4) + "".join(Rc(x, -2.2, 2.4, 9.2) for x in (-8.6, -4.2, 1.8, 6.2))
def tent(): return P("M-9.5 8 L0 -7 L9.5 8 Z") + P("M0 -7 L-2.6 8 H2.6 Z", PA) + L("M0 -7 V-12", 1.1) + P("M0 -12 L5 -10.6 L0 -9.2 Z")
def anvil(): return P("M-10 -4 H5 Q9.5 -4 10 -1.5 L4 -0.5 V2.5 L6.5 7 H-6.5 L-4 2.5 V-0.5 L-8 -1.6 Z")
def hammer(x=0, y=0, r=0, s=1): return g(Rc(-0.9, -4, 1.8, 13, INK, .8) + Rc(-5, -8.5, 10, 4.6, INK, .8), x, y, s, r)
def flame(x=0, y=0, s=1): return g(P("M0 -9 C4 -4 6 -1 5 3 C4 7 -4 7 -5 3 C-6 0 -3 -2 -2 -5 C-1 -2 1 -1 1 -3 C1 -5 0 -7 0 -9 Z"), x, y, s)
def barrel(x=0, y=0, s=1): return g(P("M-6 -8 Q-8.8 0 -6 8 H6 Q8.8 0 6 -8 Z") + L("M-7.4 -3.5 H7.4 M-7.4 3.5 H7.4", 1.1, PA) + L("M0 -8 V8", .7, PA), x, y, s)
def grapes(x=0, y=0, s=1): return g("".join(C(cx, cy, 2.3) for cx, cy in [(-3, -2), (1.6, -2), (-0.7, 2), (3.9, 2), (1.6, 6), (-5.3, 2)]) + L("M0 -4 C1 -8 4 -9 6 -8", 1.4), x, y, s)
def skep(): return P("M-7 7 C-8 0 -5 -7 0 -8 C5 -7 8 0 7 7 Z") + "".join(L("M%s %s H%s" % (n(-6 + i * .6), n(-2 + i * 3), n(6 - i * .6)), 1.1, PA) for i in range(3)) + Rc(-1.8, 3.6, 3.6, 3.4, PA, 1.6)
def fish(x=0, y=0, s=1, r=0): return g(P("M-9 0 Q-3 -6 4 0 Q-3 6 -9 0 Z M3.4 0 L9 -4.4 V4.4 Z") + C(-5.6, -.8, .9, PA), x, y, s, r)
def sheaf(x=0, y=0, s=1):
    ear = L("M0 0 V-11", 1) + E(0, -12, 1.5, 2.5) + "".join(E(dx, yy, 1.15, 1.9) for yy in (-9.4, -6.8) for dx in (-1.5, 1.5))
    return g("".join(g(ear, 0, 1, 1, a) for a in (-34, -17, 0, 17, 34)) + L("M0 1 L-5 10 M0 1 L-2 10 M0 1 L2 10 M0 1 L5 10", 1.3) + Rc(-3, .6, 6, 2.4, INK, .8), x, y, s)
def wheat(x=0, y=0, s=1): return g(L("M0 9 V-6 M-4 9 L-1 -3 M4 9 L1 -3", 1.1) + "".join(E(cx, cy, 1.3, 2.4) for cx, cy in [(0, -8), (-1.8, -5), (1.8, -5), (-1.8, -2), (1.8, -2)]), x, y, s)
def bread(): return P("M-10 4 Q-10 -5 0 -5 Q10 -5 10 4 Z") + L("M-5 -1 L-3 -4 M0 -1 L2 -4 M5 -1 L7 -4", 1.2, PA) + Rc(-10, 4, 20, 2.4)
def apple(x=0, y=0, s=1): return g(P("M0 -3 C4 -6 9 -3 8 2 C7 7 3 8 0 6.5 C-3 8 -7 7 -8 2 C-9 -3 -4 -6 0 -3 Z") + L("M0 -3 Q0 -6 1.4 -8", 1.2) + P("M1.4 -6.6 Q5 -9 6.6 -6.4 Q3.6 -5 1.4 -6.6 Z"), x, y, s)
def tree(x=0, y=0, s=1): return g(Rc(-1.2, 2, 2.4, 7) + P("M-8 2 C-10 -3 -6 -9 -1 -8.5 C3 -11 9 -7 8.5 -2 C10 2 5 5 0 4 C-4 5.5 -8 5 -8 2 Z"), x, y, s)
def sapling(): return P("M-5 3 H5 L4 9 H-4 Z") + L("M0 3 V-7", 1.3) + P("M0 -4 C-3 -8 -8 -6 -8 -3 C-5 -2 -2 -2 0 -4 Z") + P("M0 -6 C3 -10 8 -8 8 -5 C5 -4 2 -4 0 -6 Z")
def coins(x=0, y=0, s=1): return g("".join(E(0, 6 - i * 3.2, 7, 2.2) + E(0, 6 - i * 3.2 - .6, 6.2, 1.5, PA) + E(0, 6 - i * 3.2 - .6, 5, 1, INK) for i in range(4)), x, y, s)
def coin(x=0, y=0, s=1): return g(C(0, 0, 5) + C(0, 0, 3.6, PA) + L("M0 -2.2 V2.2 M-1.3 -1.2 H1.3", .9), x, y, s)
def purse(x=0, y=0, s=1): return g(P("M-5.4 -10 L-2.2 -6 H2.2 L5.4 -10 L2.6 -8.6 L0 -10.4 L-2.6 -8.6 Z") + P("M-2.4 -5.4 Q-9.6 -2 -8.6 4 Q-7.6 9.6 0 9.6 Q7.6 9.6 8.6 4 Q9.6 -2 2.4 -5.4 Z") + Rc(-3.6, -6.6, 7.2, 2, INK, .8) + L("M-3.4 -5.2 H3.4", .8, PA) + C(0, 3, 2.4, PA) + C(0, 3, 1.1), x, y, s)
def scales(): return Rc(-.9, -8, 1.8, 15) + Rc(-5, 7, 10, 2) + L("M-9 -6 H9", 1.6) + L("M-9 -6 L-11 1 M-9 -6 L-7 1 M9 -6 L7 1 M9 -6 L11 1", .8) + P("M-12 1 H-6 Q-9 4.5 -12 1 Z") + P("M6 1 H12 Q9 4.5 6 1 Z")
def chest(): return Rc(-9, -2, 18, 10, INK, 1) + P("M-9 -2 Q-9 -8 0 -8 Q9 -8 9 -2 Z") + L("M-9 -2 H9", 1.1, PA) + Rc(-1.6, -3.4, 3.2, 4, PA)
def key(x=0, y=0, s=1, r=0): return g(C(-6, 0, 3.6) + C(-6, 0, 1.6, PA) + Rc(-2.6, -1, 12, 2) + Rc(5.6, 1, 1.6, 3) + Rc(8, 1, 1.6, 4), x, y, s, r)
def scroll(x=0, y=0, s=1): return g(Rc(-7, -6, 14, 12) + E(-7, 0, 1.8, 6) + E(7, 0, 1.8, 6) + L("M-4 -2.5 H4 M-4 .5 H4 M-4 3.5 H2", .9, PA), x, y, s)
def quill(x=0, y=0, s=1, r=0): return g(P("M6 -10 C0 -8 -4 -2 -6 6 L-4.8 6.6 C-2 0 2 -5 6 -10 Z") + P("M6 -10 C7 -4 3 2 -4 4 C-1 -1 3 -6 6 -10 Z") + L("M-5.4 6.4 L-7 10", 1.1), x, y, s, r)
def book(x=0, y=0, s=1): return g(P("M0 -5 Q-5 -8 -10 -6 V6 Q-5 4 0 7 Q5 4 10 6 V-6 Q5 -8 0 -5 Z") + L("M0 -5 V7", .9, PA) + L("M-7.5 -3 Q-4.5 -4 -2 -2.6 M-7.5 0 Q-4.5 -1 -2 .4 M2 -2.6 Q4.5 -4 7.5 -3 M2 .4 Q4.5 -1 7.5 0", .8, PA), x, y, s)
def books(): return Rc(-8, 3, 16, 4.2, INK, .8) + Rc(-7, -1.6, 13, 4.2, INK, .8) + Rc(-6, -6.2, 11, 4.2, INK, .8) + L("M-6 5.1 H6 M-5 .5 H4 M-4 -4.1 H3", .7, PA)
def seal(x=0, y=0, s=1): return g(P("M-2 3 L-4 10 L-1 8 L0 11 L1.4 3 Z") + C(0, 0, 5.4) + C(0, 0, 3.4, PA) + P("M-1.6 -1.6 L1.6 -1.6 L0 1.8 Z"), x, y, s)
def crown(x=0, y=0, s=1): return g(P("M-9 5 L-9 -5 L-4.5 0 L0 -7 L4.5 0 L9 -5 L9 5 Z") + Rc(-9, 5, 18, 2.6) + C(0, -7, 1.3) + C(-9, -5, 1.2) + C(9, -5, 1.2) + C(0, 2, 1.3, PA), x, y, s)
def bell(x=0, y=0, s=1): return g(P("M-7 6 Q-7.5 -6 0 -7.5 Q7.5 -6 7 6 Z") + Rc(-8.5, 5.4, 17, 2.2, INK, 1) + C(0, 9, 1.8) + Rc(-1.2, -10, 2.4, 3), x, y, s)
def candle(x=0, y=0, s=1): return g(Rc(-2.2, -2, 4.4, 11, INK, .6) + P("M0 -9 C2 -6 2 -4 0 -3 C-2 -4 -2 -6 0 -9 Z"), x, y, s)
def cross(x=0, y=0, s=1): return g(Rc(-1.4, -9, 2.8, 18) + Rc(-6, -4.6, 12, 2.8), x, y, s)
def chalice(x=0, y=0, s=1): return g(P("M-6 -8 H6 Q6 0 1 1.5 V6 L4 8 H-4 L-1 6 V1.5 Q-6 0 -6 -8 Z") + L("M-4 -5 H4", .9, PA), x, y, s)
def skull(x=0, y=0, s=1): return g(P("M-7 -1 C-7 -9 7 -9 7 -1 C7 3 5 3.5 4.5 5 V8 H-4.5 V5 C-5 3.5 -7 3 -7 -1 Z") + E(-3, -1, 2, 2.2, PA) + E(3, -1, 2, 2.2, PA) + P("M0 1.5 L-1.2 4 H1.2 Z", PA) + L("M-2 6 V8 M0 6 V8 M2 6 V8", .7, PA), x, y, s)
def bones(x=0, y=0, s=1): return g(L("M-8 -8 L8 8 M8 -8 L-8 8", 2.4) + "".join(C(a, b, 1.9) for a, b in [(-8.6, -7), (-7, -8.6), (8.6, -7), (7, -8.6), (-8.6, 7), (-7, 8.6), (8.6, 7), (7, 8.6)]), x, y, s)
def vial(x=0, y=0, s=1): return g(Rc(-1.8, -9, 3.6, 2.4, INK, .6) + P("M-1.6 -6.6 H1.6 V-3 Q7 0 6 5 Q5 9 0 9 Q-5 9 -6 5 Q-7 0 -1.6 -3 Z") + P("M-5 4 Q0 2 5 4 Q4.5 7.6 0 7.8 Q-4.5 7.6 -5 4 Z", PA), x, y, s)
def mortar(): return P("M-9 -1 H9 Q8 8 0 8.5 Q-8 8 -9 -1 Z") + Rc(-4, 8, 8, 1.8) + g(Rc(-1.4, -9, 2.8, 12, INK, 1.4), 3, -3, 1, 30)
def sprig(x=0, y=0, s=1): return g(L("M0 9 V-9", 1.2) + "".join(P("M0 %s C%s %s %s %s %s %s Z" % (n(yy), n(sx * 3), n(yy - 4), n(sx * 7), n(yy - 3), n(sx * 7), n(yy - 1))) + P("M0 %s C%s %s %s %s %s %s Z" % (n(yy), n(sx * 2), n(yy + 1), n(sx * 6), n(yy + 1), n(sx * 7), n(yy - 1))) for yy, sx in [(6, -1), (2, 1), (-2, -1), (-6, 1)]), x, y, s)
def pick(x=0, y=0, s=1, r=-30): return g(Rc(-1, -4, 2, 13) + P("M-9 -4 C-4 -8.4 4 -8.4 9 -4 C4 -6 -4 -6 -9 -4 Z") + L("M-9 -4 C-4 -8.4 4 -8.4 9 -4", 1.6), x, y, s, r)
def blocks(x=0, y=0, s=1): return g(Rc(-9, 1, 8.4, 6) + Rc(.6, 1, 8.4, 6) + Rc(-4.2, -5.4, 8.4, 6), x, y, s)
def axe(x=0, y=0, s=1, r=0, double=False):
    b = P("M1 -13 C8 -15 11 -9 10.5 -4 C8 -6 4 -6 1 -5 Z")
    if double: b += P("M-1 -13 C-8 -15 -11 -9 -10.5 -4 C-8 -6 -4 -6 -1 -5 Z")
    return g(Rc(-1.2, -15, 2.4, 30, INK, 1) + b, x, y, s, r)
def saw(x=0, y=0, s=1, r=0): return g(P("M-10 -3 H6 L8 3 H-10 Z") + P("M-10 3 " + " ".join("l1.5 2 l1.5 -2" for _ in range(6)) + " Z") + Rc(6, -5, 4.4, 9, INK, 1.4) + Rc(7.2, -2.6, 2, 4, PA, .8), x, y, s, r)
def plank(x=0, y=0, s=1, r=0): return g(Rc(-10, -2, 20, 4.4, INK, .6) + L("M-6 0 H-1 M2 1 H7", .7, PA), x, y, s, r)
def heater(x=0, y=0, s=1): return g(P("M-8 -9 H8 V0 Q8 8 0 12.5 Q-8 8 -8 0 Z") + P("M-5.5 -6.5 H5.5 V0 Q5.5 6 0 9.5 Q-5.5 6 -5.5 0 Z", "none") + L("M0 -6.5 V9.5 M-5.5 -1 H5.5", 1.3, PA), x, y, s)
def roundshield(x=0, y=0, s=1): return g(C(0, 0, 9) + C(0, 0, 6.6, "none") + L("M0 -9 V9 M-9 0 H9", 1, PA) + C(0, 0, 2.6, PA) + C(0, 0, 1.4), x, y, s)
def sword(x=0, y=0, r=0, s=1.0):
    return g(P("M-1.7 5 L1.7 5 L1.7 -11 L0 -15.5 L-1.7 -11 Z") + Rc(-6.5, 4.6, 13, 2.6, INK, 1) + Rc(-1.3, 7, 2.6, 5.6) + C(0, 13.6, 2), x, y, s, r)
def dagger(x=0, y=0, r=0, s=1): return g(P("M-1.6 2 L1.6 2 L0 -11 Z") + Rc(-4.5, 1.6, 9, 2.2, INK, 1) + Rc(-1.1, 3.6, 2.2, 5), x, y, s, r)
def bow(x=0, y=0, s=1, arrow=True):
    b = L("M-3 -14 C8 -8 8 8 -3 14", 2.4) + L("M-3 -14 L-3 14", .8)
    if arrow: b += L("M-10 0 H9", 1.4) + P("M12 0 L7.6 -2.4 V2.4 Z") + L("M-10 0 L-12.6 -2.6 M-10 0 L-12.6 2.6", 1.1)
    return g(b, x, y, s)
def arrow(x=0, y=0, r=0, s=1): return g(L("M0 9 V-6", 1.3) + P("M0 -10 L-2.4 -5.4 H2.4 Z") + L("M0 9 L-2.4 11.4 M0 9 L2.4 11.4 M0 6.6 L-2.4 9 M0 6.6 L2.4 9", 1), x, y, s, r)
def target(x=0, y=0, s=1): return g(C(0, 0, 9) + C(0, 0, 6.6, PA) + C(0, 0, 4.4) + C(0, 0, 2.2, PA) + C(0, 0, 1), x, y, s)
def horse(x=0, y=0, s=1):
    return g(P("M-7 13 L-5 1 C-6 -6 -3 -11 2 -13.5 L3 -18 L5.6 -13 C10 -11 13.5 -5 13.5 .5 L12.6 3.6 C11.4 5.8 8.4 5.8 7.2 3.8 L5 1 C3 4 2.2 8.5 3.2 13 Z") +
             L("M-5.5 -2 C-8 -6 -6 -10 -2 -12.5", 2.2) + C(5.8, -6.5, 1.3, PA), x, y, s)
def horseshoe(x=0, y=0, s=1): return g(L("M-6 -6 C-8 2 -5 8 0 8 C5 8 8 2 6 -6", 3.2) + "".join(C(a, b, .8, PA) for a, b in [(-6.4, -2), (-5.4, 3), (6.4, -2), (5.4, 3)]), x, y, s)
def saddle(): return (P("M-10 -8 Q-8 -1 -2 -1 H2 Q7 -1 8 -6 L10 -5.4 Q10 2 4 2.6 H-4 Q-10 2 -11.4 -7.4 Z") + Rc(-11, 2.6, 22, 4.6, INK, .8) + L("M-9 5 H9", .8, PA) +
                        L("M-10 7.2 V9.4 M-7 7.2 V9.4 M-4 7.2 V9.4 M-1 7.2 V9.4 M2 7.2 V9.4 M5 7.2 V9.4 M8 7.2 V9.4", .9) +
                        '<path d="M-1.6 12.6 Q1 7.8 3.6 12.6 Z" fill="none" stroke="%s" stroke-width="1.6" stroke-linejoin="round"></path>' % INK)
def mask(x=0, y=0, s=1): return g(P("M-10 -3 Q0 -6 10 -3 Q10 4 4 4 Q2 4 0 1.6 Q-2 4 -4 4 Q-10 4 -10 -3 Z") + E(-4.6, -.6, 2.2, 1.4, PA) + E(4.6, -.6, 2.2, 1.4, PA), x, y, s)
def eye(x=0, y=0, s=1): return g(P("M-10 0 Q0 -9 10 0 Q0 9 -10 0 Z") + C(0, 0, 4, PA) + C(0, 0, 2.2), x, y, s)
def lantern(x=0, y=0, s=1): return g(L("M0 -11 V-8", 1.3) + P("M-4 -8 H4 L5 -6 H-5 Z") + Rc(-4, -6, 8, 11, INK, .6) + Rc(-2.6, -4.6, 5.2, 8.2, PA) + flame(0, -.6, .42) + Rc(-5, 5, 10, 2.2), x, y, s)
def chain(x=0, y=0, s=1, r=0): return g("".join('<ellipse cx="%s" cy="0" rx="3.6" ry="2.2" fill="none" stroke="%s" stroke-width="1.6"></ellipse>' % (n(cx), INK) for cx in (-7.2, -2.4, 2.4, 7.2)), x, y, s, r)
def gallows(): return Rc(-7, -9, 2.4, 18) + Rc(-7, -9, 13, 2.4) + L("M-5 -4.5 L-1 -8.6", 1.6) + L("M4 -7 V-2", 1) + '<ellipse cx="4" cy="1" rx="2.2" ry="3" fill="none" stroke="%s" stroke-width="1.3"></ellipse>' % INK + Rc(-10, 8, 14, 2)
def plaguemask(): return P("M-6 -6 C-6 -10 4 -10 5 -6 L11 4 C8 5 5 4 3 3 C1 6 -6 6 -7 0 Z") + C(-3, -3, 1.8, PA) + C(1.6, -3, 1.8, PA) + L("M-6 -8 C-8 -4 -8 2 -6 6", 1.4)
def windmill(): return P("M-3.6 9 L-2.4 -3 H2.4 L3.6 9 Z") + P("M-3 -3 L0 -6 L3 -3 Z") + g(Rc(-1, -12, 2, 11) + Rc(-1, 1, 2, 11) + Rc(-12, -1, 11, 2) + Rc(1, -1, 11, 2), 0, -4, .78, 20) + C(0, -4, 1.4)
def wagon(x=0, y=0, s=1): return g(P("M-9 2 V-3 Q-9 -9 0 -9 Q9 -9 9 -3 V2 Z") + Rc(-10, 2, 20, 2.4) + C(-5.6, 6.4, 3.2) + C(5.6, 6.4, 3.2) + C(-5.6, 6.4, 1.2, PA) + C(5.6, 6.4, 1.2, PA) + L("M-6 -8 V2 M0 -9 V2 M6 -8 V2", .8, PA), x, y, s)
def ship(x=0, y=0, s=1): return g(P("M-10 3 H10 L7 8 H-7 Z") + Rc(-.8, -11, 1.6, 14) + P("M1.4 -10 Q8 -4 1.4 1.4 Z") + P("M-1.4 -8 Q-8 -3 -1.4 1 Z") + P("M0 -11 L4 -12 L0 -13 Z"), x, y, s)
def galley(): return P("M-11 0 H11 L8 4.6 H-8 Z") + Rc(-.7, -10, 1.4, 10) + P("M1 -9 Q6 -5 1 -1 Z") + L("M-7 4 L-9 9 M-3.4 4.4 L-4.6 9.6 M0 4.6 L0 10 M3.4 4.4 L4.6 9.6 M7 4 L9 9", 1)
def anchor(x=0, y=0, s=1): return g('<circle cx="0" cy="-8" r="2.2" fill="none" stroke="%s" stroke-width="1.6"></circle>' % INK + Rc(-1, -6, 2, 15) + Rc(-5, -3.6, 10, 2) + L("M-8 3 C-7 8 -3 9.6 0 9.6 C3 9.6 7 8 8 3", 2) + P("M-9.6 4.6 L-8 1 L-6 4 Z") + P("M9.6 4.6 L8 1 L6 4 Z"), x, y, s)
def crane(): return P("M-6 9 L-3 -2 H-1 L1 9 Z") + L("M-2 -2 L9 -10", 2.2) + L("M8 -9.4 V2", .9) + Rc(6.4, 2, 3.2, 2.6) + '<circle cx="-7" cy="4" r="4.6" fill="none" stroke="%s" stroke-width="1.6"></circle>' % INK + L("M-7 -.6 V8.6 M-11.6 4 H-2.4", .9)
def gem(x=0, y=0, s=1): return g(P("M-8 -3 L-4 -8 H4 L8 -3 L0 9 Z") + L("M-8 -3 H8 M-4 -8 L-2 -3 L0 9 L2 -3 L4 -8", .8, PA), x, y, s)
def ring(x=0, y=0, s=1): return g('<circle cx="0" cy="2" r="5" fill="none" stroke="%s" stroke-width="2.2"></circle>' % INK + gem(0, -5.6, .42), x, y, s)
def banner(x=0, y=0, s=1): return g(Rc(-7, -10, 1.6, 20) + P("M-5.4 -9 H8 V3 L1.3 0 L-5.4 3 Z"), x, y, s)
def cog(x=0, y=0, s=1):
    import math
    pts = []
    for i in range(16):
        a = math.radians(i * 22.5); rr = 9 if i % 2 == 0 else 7
        pts.append("%s,%s" % (n(rr * math.cos(a)), n(rr * math.sin(a))))
    return g('<polygon points="%s" fill="%s" stroke="%s" stroke-width="1.6" stroke-linejoin="round"></polygon>' % (" ".join(pts), INK, INK) + C(0, 0, 3, PA), x, y, s)
def dividers(): return L("M0 -9 L-6 9 M0 -9 L6 9", 1.8) + C(0, -9, 1.8) + L("M-3.6 2 Q0 4 3.6 2", 1)
def square(x=0, y=0, s=1, r=0): return g(P("M-8 -8 H-4 V4 H8 V8 H-8 Z"), x, y, s, r)
def trowel(x=0, y=0, s=1, r=0): return g(P("M-6 -2 L6 -2 L0 9 Z") + Rc(-.8, -6, 1.6, 4) + Rc(-1.6, -11, 3.2, 5.4, INK, 1.4), x, y, s, r)
def wall(x=0, y=0, s=1): return g("".join(Rc(xx, yy, 5.6, 3.2, INK, .4) for yy, xs in [(5, [-9, -3, 3]), (1.4, [-6, 0, 6]), (-2.2, [-9, -3, 3])] for xx in xs), x, y, s)
def wheelbarrow(): return P("M-10 -4 H6 L2 3 H-7 Z") + '<circle cx="4.6" cy="5.6" r="3.2" fill="none" stroke="%s" stroke-width="1.8"></circle>' % INK + L("M-7 3 L-9 8 M-10 -4 L-12 -6", 1.6) + L("M2 3 L4.6 5.6", 1.4)
def ram(): return (P("M-8 2 L-4 -7 H7 L10 2 Z") + L("M-5 -3 H8 M-6.4 0 H9", .8, PA) + P("M-13 1 L-11 -1.4 H2 V4 H-11 Z") + Rc(-8, 2, 17, 2.4) +
                      C(-4, 7, 2.8) + C(6, 7, 2.8) + C(-4, 7, 1, PA) + C(6, 7, 1, PA))
def trebuchet(): return P("M-9 9 L-3 -1 H-1 L5 9 Z", "none") + L("M-9 9 L-2 -1 L5 9 M-10 9 H6", 1.8) + L("M-2 -1 L9 -9", 1.8) + L("M-2 -1 L-6 2", 1.8) + Rc(-9, 1, 5, 5) + L("M9 -9 L7 -3", .9) + C(7, -2, 1.6)
def stakes(): return "".join(g(P("M-1.2 9 V-6 L0 -9.6 L1.2 -6 V9 Z"), xx, 0, 1, rr) for xx, rr in [(-6, -25), (-2, 25), (2, -25), (6, 25)]) + Rc(-9, 2, 18, 1.8)
def helm(x=0, y=0, s=1): return g(P("M-7 8 L-7.4 -1 Q-7 -9 0 -10 Q7 -9 7.4 -1 L7 8 L3 9.4 L0 7.6 L-3 9.4 Z") + Rc(-5.6, -2.8, 11.2, 1.8, PA, .6) + L("M0 -9.4 V-3.6", 1.2, PA) + "".join(C(xx, yy, .75, PA) for xx, yy in [(-3.4, 2), (-3.4, 4.6), (3.4, 2), (3.4, 4.6)]), x, y, s)
def breastplate(): return P("M-8 -8 L-4 -9 Q0 -6 4 -9 L8 -8 L7 -2 Q8 4 4 9 H-4 Q-8 4 -7 -2 Z") + L("M0 -6.6 V8 M-6 -1 Q0 1 6 -1", .9, PA)
def mound(): return P("M-10 8 Q-10 -4 0 -4 Q10 -4 10 8 Z") + L("M-3 -5 C-5 -8 -1 -9 -3 -12 M2 -5 C0 -8 4 -9 2 -12", 1.1) + Rc(-2, 3, 4, 5, PA)
def hide(): return Rc(-10, -10, 1.6, 20) + Rc(8.4, -10, 1.6, 20) + Rc(-10, -10, 20, 1.6) + Rc(-10, 8.4, 20, 1.6) + P("M-6 -6 Q0 -4 6 -6 Q4 0 6 6 Q0 4 -6 6 Q-4 0 -6 -6 Z") + L("M-8.4 -8.4 L-6 -6 M8.4 -8.4 L6 -6 M-8.4 8.4 L-6 6 M8.4 8.4 L6 6", .8)
def sheep(): return ("".join(C(a, b, 3.6) for a, b in [(-6, -1), (-2.4, -3.4), (1.6, -3.4), (4.6, -1), (-4, 2.4), (0, 2.6), (3.6, 2.4)]) + Rc(-5.6, 4, 1.8, 6) + Rc(3, 4, 1.8, 6) +
                        E(9, -3.4, 3.6, 4.2, PA) + E(9.2, -3, 2.6, 3.4) + P("M7 -5.6 L4.6 -7.6 L7.4 -7.4 Z") + C(10, -4, .6, PA))
def spade(x=0, y=0, s=1, r=0): return g(Rc(-.9, -10, 1.8, 13) + Rc(-3, -11.4, 6, 1.8, INK, .8) + P("M-4 3 H4 V8 Q0 11 -4 8 Z"), x, y, s, r)
def horn(): return (P("M-10 -9 L-4 -11 Q-1 -2 6 3 Q9 5 10 8 Q5 8 2 6 Q-7 1 -10 -9 Z") + Rc(-10.6, -11.2, 7.4, 2.4, INK, .8) + L("M-8.4 -5.6 L-3.2 -7.4 M-6.4 -1.6 L-1.4 -3.6", .9, PA) +
                       L("M-3 4 V9 M-3 9 L-6 11 M-3 9 L0 11", 1.3))
def tankard(x=0, y=0, s=1): return g(Rc(-6, -4, 10, 13, INK, 1) + '<path d="M4 -1 C9 -1 9 6 4 6" fill="none" stroke="%s" stroke-width="1.8"></path>' % INK + P("M-7 -4 C-8 -8 -4 -10 -1 -8 C1 -10 6 -9 5 -4 Z") + L("M-3 0 V6 M1 0 V6", .8, PA), x, y, s)
def bottle(x=0, y=0, s=1): return g(Rc(-1.6, -10, 3.2, 5) + P("M-1.6 -5 Q-4 -3 -4 0 V9 H4 V0 Q4 -3 1.6 -5 Z") + Rc(-2.6, 1, 5.2, 4, PA), x, y, s)
def goblet(x=0, y=0, s=1): return g(P("M-4 -6 H4 Q4 0 .8 1 V5 L3 6.6 H-3 L-.8 5 V1 Q-4 0 -4 -6 Z"), x, y, s)
def jug(x=0, y=0, s=1): return g(P("M-3 -8 H3 L2 -5 Q7 -1 6 4 Q5 9 0 9 Q-5 9 -6 4 Q-7 -1 -2 -5 Z") + '<path d="M5 -4 C10 -4 10 3 6 3" fill="none" stroke="%s" stroke-width="1.6"></path>' % INK, x, y, s)
def shell(x=0, y=0, s=1): return g(P("M0 8 L-9 -2 Q-6 -10 0 -10 Q6 -10 9 -2 Z") + L("M0 8 L-6 -7 M0 8 L-2.4 -9.4 M0 8 L2.4 -9.4 M0 8 L6 -7", .9, PA) + Rc(-3, 7, 6, 2.4), x, y, s)
def staff(x=0, y=0, r=0, s=1): return g(Rc(-.9, -9, 1.8, 19) + '<path d="M0 -9 C0 -12 4 -12 4 -9" fill="none" stroke="%s" stroke-width="1.6"></path>' % INK, x, y, s, r)
def mitre(x=0, y=0, s=1): return g(P("M-7 8 V-2 Q-7 -7 -1 -10 L0 -4 L1 -10 Q7 -7 7 -2 V8 Z") + L("M0 -4 V8 M-6 3 H6", 1.1, PA), x, y, s)
def crozier(x=0, y=0, s=1): return g(Rc(-.9, -4, 1.8, 14) + '<path d="M0 -4 C0 -11 7 -11 7 -6 C7 -3 3 -3 3 -5" fill="none" stroke="%s" stroke-width="2"></path>' % INK, x, y, s)
def tiara(x=0, y=0, s=1): return g(P("M-6 8 Q-7 -4 0 -9 Q7 -4 6 8 Z") + L("M-6.4 4 H6.4 M-5.6 -.6 H5.6 M-3.6 -4.6 H3.6", 1.1, PA) + cross(0, -11.4, .3), x, y, s)
def jester(): return P("M-8 6 Q-9 -2 -11 -7 Q-5 -6 -2 -1 Q0 -10 2 -1 Q5 -6 11 -7 Q9 -2 8 6 Z") + C(-11, -7, 1.6) + C(0, -10, 1.6) + C(11, -7, 1.6) + Rc(-8.4, 6, 16.8, 3, INK, 1) + L("M-6 7.5 H6", .8, PA)
def ear(): return P("M2 -10 C-6 -10 -8 -3 -6 2 C-5 5 -3 5 -3 8 C-3 10 0 11 2 9 C4 7 3 5 6 2 C9 -2 8 -10 2 -10 Z") + L("M1 -6 C-3 -6 -3 -1 0 0 C2 1 1 3 -1 4", 1.1, PA)
def raven(): return P("M-10 4 L-4 0 C-4 -6 2 -9 6 -7 L10 -6 L6 -4 C7 0 5 4 1 5 L-2 8 L-3 5 L-6 9 L-6 5 Z") + C(5, -6, .9, PA)
def rings(): return "".join('<circle cx="%s" cy="%s" r="4.6" fill="none" stroke="%s" stroke-width="2"></circle>' % (n(a), n(b), INK) for a, b in [(-4, -2.6), (4, -2.6), (0, 4)])
def trapdoor(): return Rc(-9, -6, 18, 13, INK, .6) + L("M-9 -1.6 H9 M-9 2.8 H9", .9, PA) + Rc(-1.2, -9, 2.4, 3) + C(0, 3, 2.2, PA) + C(0, 3, .9)
def grate(): return P("M-10 4 Q-10 -4 0 -4 Q10 -4 10 4 Q10 9 0 9 Q-10 9 -10 4 Z") + E(0, 2.4, 7.4, 4.2, PA) + E(0, 2.4, 6, 3, INK) + L("M-4 -.6 V5.4 M0 -.8 V5.8 M4 -.6 V5.4 M-6 2.4 H6", .9, PA)
def yoke(): return (P("M-12 -5 Q0 -10 12 -5 L12 -1.6 Q0 -6.6 -12 -1.6 Z") + '<path d="M-9 -3 V3 Q-9 8.6 -5 8.6 Q-1 8.6 -1 3 V-4.6 M1 -4.6 V3 Q1 8.6 5 8.6 Q9 8.6 9 3 V-3" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round"></path>' % INK +
                       '<circle cx="0" cy="-10" r="2" fill="none" stroke="%s" stroke-width="1.5"></circle>' % INK)
def tally(): return "".join(Rc(xx, -9, 2.4, 18, INK, .6) for xx in (-7, -3.6, -.2, 3.2)) + L("M-9 4 L7 -6", 1.6) + L("M-7 -5 H-4.6 M-3.6 -2 H-1.2 M-.2 1 H2.2 M3.2 -3 H5.6", .8, PA)
def palette(x=0, y=0, s=1): return g(P("M0 -9 C8 -9 11 -2 8 3 C6 6 3 3 2 6 C1 9 -3 10 -6 8 C-11 4 -9 -9 0 -9 Z") + C(-4, -3, 1.6, PA) + C(1, -5, 1.6, PA) + C(5, -2, 1.6, PA) + C(-5, 3, 1.6, PA), x, y, s)
def easel(): return L("M-6 10 L-1 -10 M6 10 L1 -10 M0 -9 V10", 1.6) + Rc(-7, -7, 14, 10) + Rc(-5.6, -5.6, 11.2, 7.2, PA) + P("M-5 1 L-1 -3 L2 0 L4 -2 L5.6 1.6 H-5.6 Z")
def stall(): return P("M-10 -4 L-7 -9 H7 L10 -4 Z") + L("M-7 -4 V-9 M-3.4 -4 V-9 M0 -4 V-9 M3.4 -4 V-9 M7 -4 V-9", .7, PA) + Rc(-9, -4, 1.6, 13) + Rc(7.4, -4, 1.6, 13) + Rc(-9, 3, 18, 2.4) + C(-4, 1.4, 1.6) + C(0, 1.4, 1.6) + C(4, 1.4, 1.6)
def townhouses(): return (Rc(-10, -1, 6, 10) + P("M-10 -1 L-7 -6 L-4 -1 Z") + Rc(-3.4, -4, 6.8, 13) + P("M-3.4 -4 L0 -9 L3.4 -4 Z") + Rc(4, 0, 6, 9) + P("M4 0 L7 -5 L10 0 Z") +
                         Rc(-8.4, 2, 2.4, 2.4, PA) + Rc(-1.2, -1, 2.4, 2.4, PA) + Rc(5.8, 3, 2.4, 2.4, PA) + Rc(-1.2, 5, 2.4, 4, PA))
def crates(): return Rc(-10, 0, 9, 9) + Rc(1, 0, 9, 9) + Rc(-4.5, -9, 9, 9) + L("M-10 0 L-1 9 M1 0 L10 9 M-4.5 -9 L4.5 0", .9, PA)
def sacks(): return P("M-9 9 Q-11 2 -6 -1 L-7 -4 H-3 L-4 -1 Q1 2 -1 9 Z") + P("M1 9 Q-1 2 4 -1 L3 -4 H7 L6 -1 Q11 2 9 9 Z") + L("M-7.6 -1.4 H-3.4 M2.4 -1.4 H6.6", 1, PA)
def net(): return L("M-9 -8 Q0 -4 9 -8 M-9 8 Q0 4 9 8 M-9 -8 V8 M9 -8 V8", 1.4) + L("M-5 -7 V7 M0 -6 V6 M5 -7 V7 M-9 -3 H9 M-9 2 H9", .7)
def ripples(x=0, y=0, s=1): return g(L("M-10 0 q2.5 -2 5 0 t5 0 t5 0 t5 0 M-8 4 q2.5 -2 5 0 t5 0 t5 0", 1.1), x, y, s)
def quintain(): return Rc(-1, -6, 2, 16) + Rc(-9, -6, 18, 2) + C(0, -9, 2.6) + P("M-9 -4 L-11 2 H-7 Z") + Rc(-4, 8, 8, 2)
def pennants(): return L("M-10 -6 Q0 -2 10 -6", 1) + "".join(P("M%s %s l2.6 0 l-1.3 5 Z" % (n(xx), n(-5.6 + abs(xx) * -.05 + (2.6 if abs(xx) < 4 else 1.4)))) for xx in (-8, -4.4, -1.3, 1.8, 5.2)) + L("M-10 -6 V9 M10 -6 V9", 1.6)
def javelin(x=0, y=0, r=0, s=1): return g(Rc(-.7, -6, 1.4, 17) + P("M0 -11 L1.8 -6 H-1.8 Z"), x, y, s, r)
def staff2(x=0, y=0, r=0, s=1): return g(Rc(-.9, -11, 1.8, 22, INK, .9), x, y, s, r)
def tiltinghelm(): return P("M-8 8 V0 Q-8 -8 0 -8 Q8 -8 8 0 V8 Z") + Rc(-7, -1.6, 14, 1.4, PA) + P("M0 -8 Q-2 -14 4 -13 Q9 -12 6 -8 Z")
def ham(): return P("M-4 -8 Q4 -10 7 -2 Q9 5 3 8 Q-3 10 -5 4 Q-6 -1 -4 -8 Z") + Rc(-6, -11, 3, 5, INK, 1.4) + L("M-1 -3 Q2 0 1 4", .9, PA)
def cleaver(x=0, y=0, r=0, s=1): return g(P("M-8 -6 H5 V3 Q-2 5 -8 3 Z") + Rc(5, -3.6, 7, 2.8, INK, 1.2) + C(-5.6, -3.4, 1, PA), x, y, s, r)
def oats(): return L("M0 9 V-4 M0 9 L-5 -2 M0 9 L5 -2", 1) + "".join(E(a, b, 1.1, 2) for a, b in [(0, -6), (-5.4, -4), (5.4, -4), (-1.6, -9), (1.6, -9), (-6.4, -7), (6.4, -7)])
def letter(x=0, y=0, s=1): return g(Rc(-9, -6, 18, 12, INK, .6) + L("M-9 -6 L0 1 L9 -6", 1.1, PA) + C(0, 1.6, 2, "#9e2b25"), x, y, s)
def wings(x=0, y=0, s=1): return g(P("M0 0 C-4 -6 -10 -6 -11 -2 C-8 -2 -6 0 -5 1 Z") + P("M0 0 C4 -6 10 -6 11 -2 C8 -2 6 0 5 1 Z"), x, y, s)
def stars(x=0, y=0, s=1): return g(L("M0 -4 V4 M-4 0 H4 M-2.6 -2.6 L2.6 2.6 M2.6 -2.6 L-2.6 2.6", .9), x, y, s)
def rays(x=0, y=0, s=1):
    import math
    return g("".join(L("M%s %s L%s %s" % (n(7 * math.cos(math.radians(a))), n(7 * math.sin(math.radians(a))), n(10 * math.cos(math.radians(a))), n(10 * math.sin(math.radians(a)))), 1) for a in range(0, 360, 30)), x, y, s)
def cannon(): return P("M-9 -1 L7 -5 Q10 -5 10 -2.6 L9 -.6 L-9 3 Z") + C(-9, 1, 2.2) + '<circle cx="-2" cy="5" r="4.4" fill="none" stroke="%s" stroke-width="1.8"></circle>' % INK + L("M-2 .6 V9.4 M-6.4 5 H2.4", .8) + C(10, -3.6, 1.1, PA)
def ballista(): return P("M-10 2 H8 V4.4 H-10 Z") + L("M2 -9 C7 -6 7 6 2 9", 2.2) + L("M2 -9 L-6 3 L2 9", .9) + Rc(-10, 1.6, 18, 1.4, PA) + P("M10 3 L6 1 V5 Z") + Rc(-7, 4.4, 2, 5) + Rc(3, 4.4, 2, 5)
def map_(x=0, y=0, s=1): return g(P("M-10 -7 L-4 -9 L4 -7 L10 -9 V7 L4 9 L-4 7 L-10 9 Z") + L("M-4 -9 V7 M4 -7 V9", .7, PA) + L("M-7 2 Q-2 -2 2 1 T8 -3", .9, PA), x, y, s)
def baton(x=0, y=0, r=0, s=1): return g(Rc(-1.6, -10, 3.2, 20, INK, 1.4) + L("M-1.6 -6 H1.6 M-1.6 -2 H1.6 M-1.6 2 H1.6 M-1.6 6 H1.6", .7, PA), x, y, s, r)
def keep(): return Rc(-7, -5, 14, 14) + Rc(-8, -9, 3, 4) + Rc(-1.5, -9, 3, 4) + Rc(5, -9, 3, 4) + Rc(-8, -6, 16, 1.6) + P("M-2.6 9 V3 Q0 0 2.6 3 V9 Z", PA) + L("M-1.3 3.6 V9 M0 2.4 V9 M1.3 3.6 V9 M-2.6 5 H2.6 M-2.6 7 H2.6", .6)
def palace(): return (Rc(-9, -1, 18, 10) + Rc(-10.5, -6, 4.4, 15) + Rc(6.1, -6, 4.4, 15) + P("M-10.5 -6 Q-8.3 -11 -6.1 -6 Z") + P("M6.1 -6 Q8.3 -11 10.5 -6 Z") +
                     P("M-4.6 -1 Q0 -10 4.6 -1 Z") + L("M0 -8 V-13", 1) + P("M0 -13 L4 -12 L0 -11 Z") + P("M-1.8 9 V5 Q0 3 1.8 5 V9 Z", PA) + Rc(-6, 2, 2, 2.6, PA) + Rc(4, 2, 2, 2.6, PA))
def lighthouse(): return P("M-4 9 L-2.4 -5 H2.4 L4 9 Z") + Rc(-3.4, -8.4, 6.8, 3.4) + P("M-3.4 -8.4 L0 -11 L3.4 -8.4 Z") + Rc(-1.6, -7.6, 3.2, 2, PA) + L("M-10 -7 L-5 -7 M5 -7 L10 -7 M-9 -11 L-5 -8.6 M9 -11 L5 -8.6", .9) + L("M-3 0 H3 M-3.6 4 H3.6", .9, PA)
def furnacetower(): return P("M-5 9 L-3 -6 H3 L5 9 Z") + Rc(-4, -9, 8, 3) + flame(0, -12, .45) + P("M-2 9 V5 Q0 3 2 5 V9 Z", PA) + L("M-4.4 0 H4.4 M-4.8 4 H4.8", .8, PA) + flame(-8, 5, .35) + flame(8, 5, .35)
def kiln(): return P("M-9 9 Q-9 -6 0 -6 Q9 -6 9 9 Z") + Rc(-2, -10, 4, 5) + P("M-3 9 V4 Q0 1 3 4 V9 Z", PA) + flame(0, 6.4, .3) + L("M-6 0 H-2 M2 0 H6 M-8 4 H-4 M4 4 H8", .7, PA)
def shrine(): return P("M-7 9 V-2 Q-7 -9 0 -9 Q7 -9 7 -2 V9 Z") + P("M-4 9 V-1 Q-4 -5.4 0 -5.4 Q4 -5.4 4 -1 V9 Z", PA) + candle(0, 3, .5) + cross(0, -12, .3)
def tomb(): return Rc(-9, 0, 18, 9) + P("M-10 0 L0 -6 L10 0 Z") + P("M-2.4 9 V4 Q0 1.6 2.4 4 V9 Z", PA) + rays(0, -8, .5)
def stake(): return Rc(-1.2, -9, 2.4, 18) + Rc(-5, -4, 10, 2.2) + flame(-5, 6, .55) + flame(5, 6, .55) + flame(0, 7, .6)
def manacles(): return '<circle cx="-5" cy="3" r="4" fill="none" stroke="%s" stroke-width="2"></circle><circle cx="5" cy="3" r="4" fill="none" stroke="%s" stroke-width="2"></circle>' % (INK, INK) + chain(0, -5, .42) + L("M-5 -1 L-3 -5 M5 -1 L3 -5", 1.4)
def cog_hammer(): return cog(-3, 2, .7) + hammer(4, -1, 35, .8)
def lightship(): return P("M-9 9 L-6 2 L-1 5 L3 1 L9 9 Z") + lantern(1, -4, .75)
def skullflag(): return Rc(-8, -10, 1.6, 20) + P("M-6.4 -9 H9 V3 H-6.4 Z") + skull(1.3, -3, .5)
def portcullis(): return Rc(-8, -9, 16, 18) + P("M-5 9 V-1 Q0 -7 5 -1 V9 Z", PA) + L("M-3 -2.6 V9 M0 -4 V9 M3 -2.6 V9 M-5 1 H5 M-5 5 H5", .9)
def watchtower(): return P("M-4 9 L-3 -3 H3 L4 9 Z") + Rc(-6, -7, 12, 4.4) + P("M-7 -7 L0 -12 L7 -7 Z") + eye(0, -4.8, .32) + L("M-3.4 2 H3.4 M-3.7 5.6 H3.7", .8, PA)
def colonnade(): return "".join(P("M%s 9 V-1 Q%s -6 %s -1 V9 Z" % (n(a), n(a + 3), n(a + 6))) for a in (-10, -3, 4)) + "".join(P("M%s 9 V0 Q%s -3.6 %s 0 V9 Z" % (n(a + 1.2), n(a + 3), n(a + 4.8)), PA) for a in (-10, -3, 4)) + Rc(-10, -4, 20, 2)
def amphitheatre(): return (P("M-11 9 V-4 Q0 -8.6 11 -4 V9 Z") + "".join(P("M%s %s v-2.6 q1.1 -1.8 2.2 0 v2.6 Z" % (n(x0), n(y0)), PA) for y0 in (0.4, 7.6) for x0 in (-9, -5.4, -1.8, 1.8, 5.4)) +
                                L("M-11 1.6 Q0 -2.6 11 1.6", .9, PA))
def scaleswrap(): return scales()

# ---------- each Holding's picture (display names) ----------
PIC = {
    # Natural roots and their first steps
    "Quarry": pick(1, -3, .95) + blocks(0, 4, .62),
    "Salt Works": '<path d="M-3 5 Q3 -9 9 5 Z M-11 5 Q-6 -6 -1 5 Z" fill="%s" stroke="%s" stroke-width="1.5" stroke-linejoin="round"></path>' % (PA, INK) + L("M-7 -1 L-5 1 M3 -3 L5 -1 M5 1 L7 3", .8) + Rc(-12, 5, 23, 2.4) + ripples(0, 9.6, .6) + stars(-6, -7, .55),
    "Apiary": skep(),
    "Peat Bog": spade(5, -1, .9, 18) + "".join(Rc(xx, yy, 6, 3, INK, .4) for xx, yy in [(-10, 4), (-10, 0.4), (-3.6, 4)]) + ripples(-2, 9, .5),
    "Carpentry": axe(2, -2, .5, 30) + Rc(-9, 3, 16, 5, INK, 2) + E(7, 5.5, 2, 2.6) + E(7, 5.5, 1.2, 1.6, PA),
    "Fishmongery": fish(0, -3.5, .9) + fish(0, 4.5, .9, 180),
    "Furnace": kiln(),
    "Arable Land": sheaf(0, -1, .82) + L("M-11 9.6 Q0 6.6 11 9.6", 1.2),
    "Plant Nursery": sapling(),
    "Animal Husbandry": sheep(),
    "Vine Nursery": L("M-3 9 V-9", 1.8) + L("M-3 -2 C3 -4 5 -7 5 -10 M-3 3 C-7 2 -9 -1 -9 -4", 1.2) + P("M5 -6 C9 -7 10 -4 8 -2 C6 -1 4 -3 5 -6 Z") + P("M-9 -1 C-12 -2 -12 2 -10 3 C-8 4 -7 2 -9 -1 Z") + grapes(3, 3, .45),
    "Arboretum": tree(-4, 0, .7) + tree(4.6, 2, .62),
    "Butchery": cleaver(-1, -4, -15, 1.0) + g(ham(), 3, 5, .55),
    "Caravanery": wagon(0, 0, .95),
    "Charcoal Burner": mound(),
    "Masonry": trowel(5, -2, .7, 35) + wall(-3, 2, .72),
    "Tannery": hide(),
    "Alchemy": vial(-3, 0, .9) + C(5, -6, 1.6) + C(7.6, -3, 1.1) + C(5.4, -1, .8),
    "Courtyard": colonnade(),
    "Inn": tankard(-2, 1, .85) + L("M5 -11 V-6 M3 -11 H9", 1.2) + Rc(5.6, -6, 4.4, 4, INK, .6),
    "Courier Network": letter(0, 2, .78) + wings(0, -7, .6),
    "Chandlery": candle(-5, 1, .75) + candle(0, -1, .9) + candle(5, 1, .75),
    "Stew Pond": E(0, 4, 10, 4.6) + E(0, 4, 8, 3.2, PA) + ripples(0, 4, .55) + fish(0, -5, .6, -20),
    # Any-Domain unlocks
    "Stable": horseshoe(0, 0, 1.05),
    "Saddlery": saddle(),
    "Market Square": stall(),
    "Academy": book(0, 0, .95),
    "University": books() + quill(5, -4, .55, 10),
    "Collegium Archives": "".join(scroll(xx, yy, .5) for xx, yy in [(-5, -4.5), (4, -4.5), (-5, 4), (4, 4)]),
    "Studium Generale": temple() + book(0, -12.4, .4),
    # Industry
    "Joinery": saw(0, -3, .85, -10) + plank(0, 6, .75, 0),
    "Shieldwright": roundshield(-2, 1, .85) + hammer(6, -3, 30, .6),
    "Buckler School": roundshield(-4, 2, .55) + sword(4, 0, 30, .7),
    "Pavisiers' Yard": P("M-6 -10 H6 Q7 0 6 10 H-6 Q-7 0 -6 -10 Z") + L("M0 -10 V10", 1.6, PA) + L("M-4 -4 H4", 1, PA),
    "Blacksmith": anvil() + hammer(4, -7, 40, .6),
    "Armory": breastplate(),
    "Master Workshop": anvil() + cog(5, -8, .45),
    "Gilded Foundry": helm(0, 0, .95) + stars(7, -8, .55),
    "Forge": anvil() + flame(-3, -9, .6),
    "Finery": sword(0, 0, 45, .9) + stars(-6, -6, .6) + stars(6, 6, .5),
    "Jewelry Foundry": gem(-3, 0, .8) + ring(6, 2, .6),
    "Spice Merchant": sacks() + "".join(C(a, b, .8) for a, b in [(-6, -6), (-3, -7.6), (4, -6.6), (6.4, -8)]),
    "Harbor": anchor(0, 0, .9),
    "Merchant Quarter": townhouses(),
    "Money Lending": coins(-3, 0, .7) + scroll(5, -3, .5),
    "Esteemed Bank": temple() + coin(0, 2.4, .55),
    "Shipyard": P("M-10 2 H10 L7 7 H-7 Z") + L("M-6 2 Q-6 -5 -2 -7 M-2 2 V-8 M2 2 V-8 M6 2 Q6 -5 2 -7", 1.2) + Rc(-11, 8, 22, 1.6),
    "Fish Weir": L("M-10 -2 L-4 4 L2 -2 L8 4", 2) + ripples(0, 7, .7) + fish(-1, -6, .45),
    "Artisan Workshop": palette(-2, 1, .8) + L("M3 -9 L9 3", 1.6) + P("M3 -9 L2 -11.4 L4.4 -10 Z"),
    "Court Artists": easel() + crown(6, -11, .35),
    "Emporium": crates() + coin(7, -8, .5),
    "Herb Garden": sprig(-4, 0, .8) + sprig(4, 1, .7),
    "Vineyard": grapes(),
    "Orchard": tree(-3, -1, .78) + apple(6, 5, .45),
    "Bakery": bread(),
    "Brewhouse": barrel(-3, 2, .7) + tankard(6, 2, .55),
    "Meadery": horn(),
    "Winery": bottle(-3, 0, .85) + goblet(5, 2, .9),
    "Cidery": jug(-2, 1, .85) + apple(6, 4, .4),
    "Mill": windmill(),
    "Cooperage": barrel(0, 0, 1) + hammer(7, -6, 30, .45),
    "Supply Depot": g(sacks(), -3, 2, .75) + barrel(6, 2, .6) + Rc(-11, 9, 22, 1.6),
    "Trade Guild": hammer(-4, 2, -35, .7) + trowel(4, 2, .7, 35) + banner(0, -8, .4),
    "College of Engineering": dividers() + square(-1, 4, .45),
    "Masons' Guild": square(-2, 0, 1.0) + L("M-7.6 -5 H-5.6 M-7.6 -1 H-5.6 M-3 7.6 V5.6 M1 7.6 V5.6", .8, PA) + blocks(4.4, -3, .45),
    "Citadel": keep(),
    "Polish House": gem(0, 1, .95) + rays(0, 0, 1.05),
    "Court Armoury": helm(0, 1, .9) + crown(0, -9.4, .4),
    "Office of Works": crane(),
    "College of Arms": heater(0, 2, .78) + crown(0, -10, .42),
    "Manor House": hall() + wheat(-9, -6, .38) + wheat(9, -6, .38),
    "Aristocratic Court": crown(0, -2, 1.0) + L("M-9 8 H9", 1.6),
    "Advanced Blast Furnace": furnacetower(),
    "Port Authority": lighthouse(),
    # Prowess
    "Fletchery": arrow(-4, 0, -12, .9) + arrow(0, -1, 0, .95) + arrow(4, 0, 12, .9),
    "Training Grounds": quintain(),
    "Skirmish Field": javelin(0, 0, -30, .95) + javelin(0, 0, 30, .95) + roundshield(0, 5, .35),
    "Archery Butts": target(0, 0, .95) + arrow(3, -3, 45, .6),
    "Festival & Games": pennants(),
    "Avenery": horse(-3, -3, .55) + P("M-11 4 H11 L9 10 H-9 Z") + L("M-8 4 L-7 1.6 M-4 4 L-4 1.2 M0 4 L1 1.4 M4 4 L4.6 1.6 M8 4 L7.4 1.4", 1),
    "Farriery": horseshoe(-2, 2, .8) + hammer(6, -4, 35, .55),
    "Smokehouse": ham() + L("M-8 -10 C-6 -7 -10 -6 -8 -3 M8 -10 C10 -7 6 -6 8 -3", 1),
    "Hiring Quay": anchor(-2, 1, .78) + sword(5, 0, 25, .55),
    "Spoils Wharf": galley(),
    "Coliseum": amphitheatre(),
    "Conditioning Field": staff2(0, 0, -35, 1) + staff2(0, 0, 35, 1) + C(0, 0, 2.2),
    "Grand Tournament": g(Rc(-.9, -11, 1.8, 21) + P("M-2.4 4 H2.4 L1.6 7 H-1.6 Z") + P("M.9 -10 L7 -8.4 L.9 -6.6 Z"), -3, 0, 1, -30) + g(Rc(-.9, -11, 1.8, 21) + P("M-2.4 4 H2.4 L1.6 7 H-1.6 Z") + P("M-.9 -10 L-7 -8.4 L-.9 -6.6 Z"), 3, 0, 1, 30),
    "Levy Hall": hall() + javelin(-8, -8, -20, .55) + javelin(8, -8, 20, .55),
    "Siege Camp": tent() + javelin(-8, 2, -8, .55),
    "Siege Works": ram(),
    "Battery Park": trebuchet(),
    "Abatis Field": stakes(),
    "War College": book(0, 4, .7) + sword(-4, -4, -40, .5) + sword(4, -4, 40, .5),
    "Castle Hall": castle(),
    "Marshal Tiltyard": horse(1, 1, .62) + javelin(-2, 0, 45, 1.1),
    "Baggage Train": wagon(-1, 2, .85) + banner(7, -8, .42) + wagon(-8, -6, .38),
    "Royal Pavilion": tent() + crown(0, -2.4, .3),
    "Ballistarium": ballista(),
    "Imperial Palace": palace(),
    "Ordnance Yard": cannon(),
    "Ministry of Military Strategy": map_(0, 1, .9) + baton(0, 0, 40, .7),
    "Merchant Armoury": ship(-2, 1, .8) + sword(7, 0, 15, .5),
    # Piety
    "Jester's Court": (P("M-6 4 C-8 -4 -12 -8 -13 0 C-11 -4 -9 -2 -4 4 Z") + P("M6 4 C8 -4 12 -8 13 0 C11 -4 9 -2 4 4 Z") + P("M-3 4 C-3 -6 3 -10 6.4 -9.4 C2 -6 2 -2 3 4 Z") +
                     C(-13, 1.6, 1.9) + C(13, 1.6, 1.9) + C(6.8, -8.4, 1.9) + Rc(-7.4, 4, 14.8, 3.6, INK, 1) + L("M-5 5.8 L-3 4.6 L-1 5.8 L1 4.6 L3 5.8 L5 4.6", .7, PA)),
    "Bell Tower": tower() + bell(0, -13.4, .32),
    "Chancery": scroll(-2, -2, .85) + seal(5, 4, .55),
    "Interrogation Chambers": manacles(),
    "Priory": church(),
    "Abbey": hall() + C(0, -3.6, 2.2, PA) + C(0, -3.6, 1.2) + cross(0, -10, .32),
    "Reliquary Sanctum": chest() + cross(0, -11, .32),
    "Monastery": colonnade() + bell(0, -9, .32),
    "Execution Dock": gallows(),
    "Hospitaller": P("M0 0 L-3 -9 L0 -6.6 L3 -9 Z M0 0 L9 -3 L6.6 0 L9 3 Z M0 0 L3 9 L0 6.6 L-3 9 Z M0 0 L-9 3 L-6.6 0 L-9 -3 Z"),
    "Episcopal Court": mitre(-3, 0, .85) + crozier(6, 0, .75),
    "Apothecary": mortar(),
    "Infirmary": Rc(-11, 3, 22, 2.6) + Rc(-11, -3, 2.4, 11) + Rc(8.6, 0, 2.4, 8) + E(-6.4, 1, 2.6, 1.6) + P("M-3.6 3 Q0 -1 8.6 0.6 V3 Z") + cross(3, -7, .36),
    "Pilgrimage Site": shell(-2, 1, .8) + staff(7, 0, 0, .8),
    "Unforgotten Shrine": shrine(),
    "Fortified Church": church() + Rc(-9, -4.6, 2, 2) + Rc(-6, -4.6, 2, 2) + Rc(-3, -4.6, 2, 2),
    "Sacristy Redoubt": wall(0, 4, .9) + chalice(0, -5, .55),
    "Senate Hall": temple(),
    "Absolving Seminary": temple() + book(0, -13, .5),   # trial, Dec 25 2026: a school of the church
    "Concordant Archlavra": hall() + staff(-6, -6, -24, .7) + staff(6, -6, 24, .7) + cross(0, -10, .32),   # trial, Dec 25 2026: Lorenthal's staves over a monastery hall
    "Papal Palace": tiara(0, 0, .85) + key(-6, 7, .42, 40) + key(6, 7, .42, 140),
    "Inquisitorial Palace": stake() + cross(0, -12, .26),
    "Sacred Preceptory": heater(0, 0, .8) + cross(0, -.6, .45).replace(INK, "#9e2b25"),
    "Eternal Sepulchre": tomb(),
    # Cunning
    "False Lights": lightship(),
    "Corsair Haven": skullflag(),
    "Toll House": Rc(-10, 2, 3, 7) + Rc(7, 2, 3, 7) + L("M-8 2 L9 -4", 2.2) + coin(0, 5, .45),
    "Secret Cellar": trapdoor(),
    "Smuggler's Nook": barrel(-2, 2, .7) + P("M10 -10 A7 7 0 1 0 10 3 A5.4 5.4 0 1 1 10 -10 Z"),
    "Syndicate Hub": rings(),
    "Rogue Network": L("M-8 -6 L0 -8 L8 -4 L4 6 L-6 6 Z M-8 -6 L4 6 M0 -8 L-6 6", .9) + "".join(C(a, b, 1.6) for a, b in [(-8, -6), (0, -8), (8, -4), (4, 6), (-6, 6)]) + dagger(0, 0, 20, .55),
    "Black Market": purse(-2, 1, .8) + mask(5, -7, .45),
    "Dark Scriptorium": book(0, 3, .75) + quill(2, -5, .6, 0) + C(-5, -6, 2),
    "Forgery Workshop": seal(-3, 1, .8) + quill(5, -2, .6, 10),
    "Toxicarium": vial(0, 0, .95) + skull(0, 5.6, .3),
    "Charnel House": bones(0, 2, .7) + skull(0, -2, .6),
    "Plague Pit": plaguemask(),
    "Beacon Towers": tower() + flame(0, -13, .45),
    "Forgotten Catacombs": P("M-9 9 V-1 Q-9 -9 0 -9 Q9 -9 9 -1 V9 Z") + P("M-6 9 V0 Q-6 -5.6 0 -5.6 Q6 -5.6 6 0 V9 Z", PA) + skull(0, 3, .45),
    "Cipher Chamber": C(0, 0, 8) + C(0, 0, 6, PA) + C(0, 0, 4.2) + C(0, 0, 2.4, PA) + L("M0 -8 V-6 M8 0 H6 M0 8 V6 M-8 0 H-6 M5.6 -5.6 L4.2 -4.2", .9, PA) + key(0, 0, .45, -45),
    "Workyard": wheelbarrow(),
    "Labor Fief": chain(0, -4, .9) + spade(0, 4, .55, 90),
    "Tally House": tally(),
    "Villein Hovels": g(hut(), -4.6, 1, .74) + g(hut(), 5, 3, .62),
    "Tenebrous Oubliette": grate(),
    "Ossuary Crypt": skull(-4.6, 3, .5) + skull(4.6, 3, .5) + skull(0, -4, .5),
    "Black Hold": portcullis(),
    "Serfdom": yoke(),
    "Thieves' Guild": purse(-3, 2, .78) + key(5, -5, .52, -55),
    "Outlaw Rookery": raven(),
    "Whispering Undercroft": ear(),
    "Outrider Intercept Post": watchtower(),
    # the short-paths draft (Dec 22 2026)
    "Tithe Barn": P("M-11 -1 L-6.5 -8.5 H6.5 L11 -1 Z") + Rc(-9, -1, 18, 10) + L("M-7.4 -3.6 H7.4 M-6 -6 H6", .8, PA) + P("M-4.6 9 V3.4 Q0 -.4 4.6 3.4 V9 Z", PA) + sheaf(0, 5.2, .42),
    "Vintner's Hall": g(hall(), -2.4, 2, .8) + L("M1 -8 H11", 1.5) + L("M8 -8 V-5.6", 1) + grapes(8.4, -2.4, .62),
    "Mead Hall": L("M-4.4 -12 L1.6 -5 M4.4 -12 L-1.6 -5", 1.7) + P("M-11.4 2.4 L0 -8.4 L11.4 2.4 Z") + Rc(-9, 2, 18, 7) + P("M-2 9 V5.2 Q0 3 2 5.2 V9 Z", PA) + C(-5.6, 5.6, 1.7, PA) + C(5.6, 5.6, 1.7, PA) + C(-5.6, 5.6, .7) + C(5.6, 5.6, .7) + C(0, -2.4, 1.2, PA),
    "Cider Cellar": P("M-11 9 Q-11 -7 0 -7 Q11 -7 11 9 Z") + P("M-7.4 9 V4 Q-7.4 -3.4 0 -3.4 Q7.4 -3.4 7.4 4 V9 Z", PA) + barrel(-3.3, 5, .42) + barrel(3.5, 5, .42) + apple(0, -.6, .3) + tree(7, -8, .5),
    "Pepper Barn": P("M-11 -3 L-3 -10.4 L5 -3 Z") + Rc(-9.4, -3, 12.8, 8) + Rc(-8.4, 6.2, 2.4, 3) + Rc(0, 6.2, 2.4, 3) + Rc(-9.6, 5, 5, 1.4) + Rc(-1.4, 5, 5, 1.4) + Rc(-5, -1, 4, 6, PA) + P("M4.6 9.4 Q3.6 4 5.6 1.6 H10.4 Q12.4 4 11.4 9.4 Z") + E(8, 1.6, 2.6, 1.2, PA) + C(7.2, 1.5, .5) + C(8.8, 1.7, .5) + C(8, 1.2, .5),
    "Moot Hill": P("M-12 9 Q-7 0 0 0 Q7 0 12 9 Z") + tree(0, -5.4, .74) + "".join(P("M%s %s l.7 -5 h1.6 l.7 5 Z" % (n(a), n(b))) for a, b in ((-10.6, 5.4), (7.6, 5.4))) + "".join(C(a, b, 1, PA) + P("M%s %s q1.6 -2.4 3.2 0 v1.6 h-3.2 Z" % (n(a - 1.6), n(b + 2.8)), PA) for a, b in ((-3.8, 3.4), (0, 2.8), (3.8, 3.4))),
    "Great Hall": P("M-11.4 -1 L-8 -7 H8 L11.4 -1 Z") + Rc(-8.4, -10.4, 2, 5) + Rc(6.4, -10.4, 2, 5) + Rc(-10, -1, 20, 10) + "".join(P("M%s 7 V2.4 q1.1 -1.8 2.2 0 V7 Z" % n(a), PA) for a in (-8.6, -5.4, 3.2, 6.4)) + P("M-2 9 V3.6 Q0 1.2 2 3.6 V9 Z", PA) + P("M-3.6 -1.4 L0 -5 L3.6 -1.4 Z", PA),
    "War Hall": Rc(-9, -4, 18, 13) + "".join(Rc(a, -7, 2.8, 3.4) for a in (-9, -4.8, -1.4, 2.4, 6.2)) + P("M-2 9 V4.6 Q0 2.4 2 4.6 V9 Z", PA) + L("M-7 4 L7 -3 M7 4 L-7 -3", 1.3, PA) + P("M7 -3 l-2.4 -.4 l1 2 Z M-7 -3 l2.4 -.4 l-1 2 Z", PA) + Rc(-.7, -13, 1.4, 7) + P("M.7 -13 H6.4 L4.8 -11 L6.4 -9 H.7 Z"),
    "Bishop's Mint": mitre(-3.6, -2.4, .82) + coins(6, 4, .56) + coin(-3.4, 7.6, .62),
    "Prince-Bishopric": g(crozier(0, 0, 1.1), 0, 1, 1, 38) + sword(0, 1, -38, .95) + g(P("M-7.4 -5 H7.4 V2 Q7.4 9 0 12 Q-7.4 9 -7.4 2 Z", PA) + P("M-6.4 -4 H6.4 V2 Q6.4 8 0 10.8 Q-6.4 8 -6.4 2 Z"), 0, 1.2, .9) + cross(0, 3.6, .5).replace(INK, PA) + mitre(0, -7.4, .56),
    "Paymaster's Hall": Rc(-11, 3, 22, 2.4) + Rc(-9, 5, 2, 5) + Rc(7, 5, 2, 5) + coins(-6, -1, .5) + coins(-.4, -1, .5) + helm(6.6, -3.2, .62),
    "Condotta House": g(Rc(-7, -8, 14, 17) + L("M-4.4 -4.6 H4.4 M-4.4 -1.4 H4.4 M-4.4 1.8 H1", 1, PA), -2.6, 0, .95) + C(-5.6, 6, 2.6, "#9e2b25") + sword(6, 0, 18, .82),
    "Assize Court": P("M-11 -3.4 L0 -11 L11 -3.4 Z") + Rc(-10.4, 7, 20.8, 2.4) + Rc(-9.4, -2.4, 2.6, 9) + Rc(6.8, -2.4, 2.6, 9) + g(scales(), 0, 2.2, .52) + C(0, -6.4, 1.4, PA),
    "Star Chamber": P("M-10.4 -1 Q-10.4 -10.6 0 -10.6 Q10.4 -10.6 10.4 -1 Z") + Rc(-10.4, -.2, 20.8, 1.8) + Rc(-9, 2, 18, 7.4) + "".join(P("M0 -2 L.55 -.55 L2 0 L.55 .55 L0 2 L-.55 .55 L-2 0 L-.55 -.55 Z", PA).replace("<path", '<path transform="translate(%s %s) scale(%s)"' % (n(a), n(b), n(k))) for a, b, k in ((0, -7, 1.1), (-5.6, -4, .9), (5.6, -4, .9), (0, -3, .7))) + P("M-3 9.4 V5.6 Q0 2.6 3 5.6 V9.4 Z", PA) + L("M0 4.4 V9.4", .9),
    "Shire Hall": Rc(-2.4, -10, 4.8, 6) + P("M-3.4 -10 L0 -14 L3.4 -10 Z") + C(0, -7.4, 1.3, PA) + P("M-11.4 -1.4 L-8.4 -5.4 H8.4 L11.4 -1.4 Z") + Rc(-10, -1.4, 20, 10.6) + "".join(Rc(a, .2, 2, 2, PA) for a in (-8, -4.5, -1, 2.5, 6)) + "".join(P("M%s 9.2 V6 q2 -2.6 4 0 V9.2 Z" % n(a), PA) for a in (-8.2, -2, 4.2)),
    "Vehmic Court": dagger(-4.6, 2, 0, 1.05) + L("M4.8 -12 V-3.4", 1.5) + '<ellipse cx="4.8" cy="3" rx="4" ry="5" fill="none" stroke="%s" stroke-width="1.7"></ellipse>' % INK + Rc(3.2, -5.6, 3.2, 3.8, INK, .8) + L("M3.2 -4.4 H6.4 M3.2 -3 H6.4", .6, PA),
    "Relic Market": P("M-11 -5 L-8 -10.6 H8 L11 -5 Z") + L("M-8 -5 V-10 M-3.8 -5 V-10 M0 -5 V-10 M3.8 -5 V-10 M8 -5 V-10", .8, PA) + Rc(-9.6, -5, 1.6, 14.4) + Rc(8, -5, 1.6, 14.4) + Rc(-10.6, 4.6, 21.2, 2.4) + skull(-3.4, .4, .46) + cross(3.8, .2, .46),
    "Pardoner's Hall": g(Rc(-6.6, -8.4, 13.2, 14.8) + E(0, -8.4, 7.6, 1.8) + L("M-4 -4.4 H4 M-4 -1.6 H4 M-4 1.2 H1", 1, PA), -2.4, -1, .92) + L("M-5.6 4 V9.4 M-2.6 4 V9.4", 1.1) + C(-4, 5, 2.6, "#9e2b25") + purse(6, 4.6, .56),
}
# frames: Domain shape + colour; Monuments larger, gold trim, a star
def frame(dom, mon=False):
    import math
    col = DOMC[dom]; out = ""
    if dom == "Industry":
        pts = []
        for i in range(48):
            a = math.radians(i * 7.5); rr = 16.6 if (i // 2) % 2 == 0 else 14.6
            pts.append("%s,%s" % (n(rr * math.cos(a)), n(rr * math.sin(a))))
        out += '<polygon points="%s" fill="%s"></polygon>' % (" ".join(pts), col) + C(0, 0, 13, PA)
    elif dom == "Prowess":
        out += '<path d="M-14 -13 H14 V1 Q14 12 0 17.5 Q-14 12 -14 1 Z" fill="%s" stroke="%s" stroke-width="2.8"></path>' % (PA, col)
    elif dom == "Piety":
        out += "".join(L("M%s %s L%s %s" % (n(15.6 * math.cos(math.radians(a))), n(15.6 * math.sin(math.radians(a))), n(18.6 * math.cos(math.radians(a))), n(18.6 * math.sin(math.radians(a)))), 1.3, col) for a in range(0, 360, 20))
        out += '<circle r="14" fill="%s" stroke="%s" stroke-width="2.8"></circle>' % (PA, col)
    elif dom == "Cunning":
        out += '<circle r="14" fill="%s" stroke="%s" stroke-width="2.8"></circle>' % (PA, col)
        out += '<path d="M0 -12.6 A12.6 12.6 0 0 1 0 12.6 A9 12.6 0 0 0 0 -12.6 Z" fill="%s" opacity=".22"></path>' % col
    else:
        out += '<circle r="14" fill="%s" stroke="%s" stroke-width="2.8"></circle>' % (PA, col)
        if dom == "Any": out += "".join('<rect x="-1.6" y="-1.6" width="3.2" height="3.2" fill="%s" transform="translate(%s %s) rotate(45)"></rect>' % (col, n(x), n(y)) for x, y in [(0, -14), (14, 0), (0, 14), (-14, 0)])
    if mon:
        inner = '<path d="M-11.4 -10.6 H11.4 V1 Q11.4 10 0 14.6 Q-11.4 10 -11.4 1 Z" fill="none" stroke="%s" stroke-width="1.2"></path>' % GOLD if dom == "Prowess" else '<circle r="11.6" fill="none" stroke="%s" stroke-width="1.2"></circle>' % GOLD
        out += inner + '<path d="M0 -21.5 L1.5 -18 L5.2 -17.9 L2.3 -15.6 L3.4 -12 L0 -14.1 L-3.4 -12 L-2.3 -15.6 L-5.2 -17.9 L-1.5 -18 Z" fill="%s" stroke="%s" stroke-width=".6"></path>' % (GOLD, INK)
    return out
def roundel(name, dom, mon=False, x=0, y=0, s=1.0):
    k = s * (1.16 if mon else 1.0)
    pic = PIC[name]  # drawn about ±10 units, shown at .9
    oy = -1.2 if dom == "Prowess" else 0
    return '<g transform="translate(%s %s) scale(%s)"><g opacity=".22" transform="translate(0 1.6)">%s</g>%s<g transform="translate(0 %s) scale(.9)">%s</g></g>' % (
        n(x), n(y), n(k), frame(dom, mon).replace(PA, "#000").replace(GOLD, "#000"), frame(dom, mon), n(oy), pic)

# Dec 24 2026 (designer): the pictures follow the new printed names
for _o, _n in {'Festival & Games': 'Fairground', 'Merchant Armoury': 'Merchant Armory', 'Court Armoury': 'Court Armory', 'Caravanery': 'Caravanserai', 'Spice Merchant': 'Spice Market', 'Court Artists': 'Atelier', 'Hospitaller': 'Great Hospital', 'Grand Tournament': 'Tourney Grounds', 'Animal Husbandry': 'Pasture', 'Polish House': 'Lapidary House', 'Battery Park': 'Siege Battery', 'Serfdom': 'Serf Demesne', 'Port Authority': 'Customs House', 'March-Tower': 'March Tower', 'Colossus': 'The Colossus', 'Garrison': 'Barracks'}.items():
    if _o in PIC: PIC[_n] = PIC[_o]
