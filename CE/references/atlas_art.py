# Atlas map style for the settlement board (Dec 15 2026, tabled for review; Pixel stays the default).
# After the map7 painting: painted terrain, ink symbols, Holding roundels framed by Domain, Army counters whose emblem
# follows what the Army carries and whose frame follows its Retinue. Everything is drawn here at build time and shipped
# as DATA.atlas; board/js/61_atlas.js places it. Mock-up: atlas-art-style memory / artifact.
import math
from atlas_icons import PIC, PA as _PA, GOLD as _GOLD, frame as _dframe

INK = "#2b2118"; PARCH = "#efe6cf"; GOLD = "#c9a43a"; OWNER = "#0a0b0c"   # OWNER: replaced by the owner's colour in the page

def f(v): return ("%.1f" % v).rstrip("0").rstrip(".")

# ---------- Army emblems (a 40 x 40 box, centred 20,20) ----------
# Dec 15 2026 second pass: emblems drawn heavier (shafts ~3 units, broader blades) so they still read at map size,
# with a parchment fuller / edge line where there is room
def sword(x, y, a=0, s=1.0, fill=INK):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)">' % (f(x), f(y), f(a), f(s)) +
            '<polygon points="-2.4,5 2.4,5 2.4,-10.6 0,-16 -2.4,-10.6" fill="%s"/>' % fill +
            '<path d="M0 -11.6 V3.4" stroke="%s" stroke-width=".8" stroke-linecap="round"/>' % PARCH +
            '<rect x="-7.2" y="4.4" width="14.4" height="3.2" rx="1.2" fill="%s"/>' % fill +
            '<rect x="-1.6" y="7" width="3.2" height="5.6" fill="%s"/>' % fill +
            '<circle cx="0" cy="13.8" r="2.4" fill="%s"/></g>' % fill)
def shield(x, y, s=1.0):
    return ('<g transform="translate(%s %s) scale(%s)"><path d="M-8 -9 H8 V0 Q8 8 0 12.5 Q-8 8 -8 0 Z" fill="%s"/>' % (f(x), f(y), f(s), INK) +
            '<path d="M-5.5 -6.5 H5.5 V0 Q5.5 6 0 9.5 Q-5.5 6 -5.5 0 Z" fill="none" stroke="%s" stroke-width="1.3"/>' % PARCH +
            '<path d="M0 -6.5 V9.5 M-5.5 -1 H5.5" stroke="%s" stroke-width="1.3"/></g>' % PARCH)
def horse(x, y, s=1.0):
    return ('<g transform="translate(%s %s) scale(%s)">' % (f(x), f(y), f(s)) +
            '<path d="M-7 13 L-5 1 C-6 -6 -3 -11 2 -13.5 L3 -18 L5.6 -13 C10 -11 13.5 -5 13.5 0.5 L12.6 3.6 C11.4 5.8 8.4 5.8 7.2 3.8 L5 1 C3 4 2.2 8.5 3.2 13 Z" fill="%s"/>' % INK +
            '<path d="M-5.5 -2 C-8 -6 -6 -10 -2 -12.5" stroke="%s" stroke-width="2.2" fill="none" stroke-linecap="round"/>' % INK +
            '<circle cx="5.8" cy="-6.5" r="1.3" fill="%s"/><path d="M9 -1 L12 2" stroke="%s" stroke-width="1"/></g>' % (PARCH, PARCH))
def lance(x1, y1, x2, y2):
    a = math.degrees(math.atan2(y2 - y1, x2 - x1)); L = math.hypot(x2 - x1, y2 - y1)
    return ('<g transform="translate(%s %s) rotate(%s)"><polygon points="0,-1.5 %s,-0.6 %s,0 %s,0.6 0,1.5" fill="%s"/>' % (f(x1), f(y1), f(a), f(L - 2.4), f(L), f(L - 2.4), INK) +
            '<polygon points="%s,-4.2 %s,0 %s,4.2" fill="%s"/></g>' % (f(L * 0.22), f(L * 0.38), f(L * 0.22), INK))
def axe(x, y, a=0, s=1.0, double=False):
    blade = ('<path d="M1.2 -14.6 C8.6 -16.6 12.4 -10.2 11.8 -3.4 C9.6 -5.8 5 -6.2 1.2 -4.6 Z" fill="%s"/>' % INK +
             '<path d="M10.6 -12 C11.8 -9.6 12 -7 11.6 -4.8" stroke="%s" stroke-width=".7" fill="none" stroke-linecap="round"/>' % PARCH)
    if double: blade += ('<path d="M-1.2 -14.6 C-8.6 -16.6 -12.4 -10.2 -11.8 -3.4 C-9.6 -5.8 -5 -6.2 -1.2 -4.6 Z" fill="%s"/>' % INK +
                         '<path d="M-10.6 -12 C-11.8 -9.6 -12 -7 -11.6 -4.8" stroke="%s" stroke-width=".7" fill="none" stroke-linecap="round"/>' % PARCH)
    return '<g transform="translate(%s %s) rotate(%s) scale(%s)"><rect x="-1.6" y="-16" width="3.2" height="32" rx="1.4" fill="%s"/>%s</g>' % (f(x), f(y), f(a), f(s), INK, blade)
def halberd(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><rect x="-1.4" y="-12" width="2.8" height="30" rx="1.2" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<polygon points="0,-20.5 2.4,-12 -2.4,-12" fill="%s"/>' % INK +
            '<path d="M1.2 -12 C8 -13.4 10.4 -8.6 9.8 -2.6 C7.2 -5 3.6 -5 1.2 -4.2 Z" fill="%s"/><polygon points="-1.2,-10 -7.4,-7.4 -1.2,-5.6" fill="%s"/>' % (INK, INK) +
            '<path d="M8.8 -9.6 C9.4 -7.8 9.4 -5.6 9.2 -4.2" stroke="%s" stroke-width=".7" fill="none" stroke-linecap="round"/></g>' % PARCH)
def pike(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><rect x="-1.25" y="-12" width="2.5" height="32" rx="1" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<path d="M0 -24 L3.8 -15 L1.4 -11 H-1.4 L-3.8 -15 Z" fill="%s"/><path d="M0 -21 V-13.6" stroke="%s" stroke-width=".7" stroke-linecap="round"/>' % (INK, PARCH) +
            '<rect x="-4.2" y="-11.8" width="8.4" height="2.4" rx=".8" fill="%s"/></g>' % INK)
def hammer(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><rect x="-1.6" y="-12" width="3.2" height="29" rx="1.2" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<rect x="-8" y="-15" width="11.4" height="7.4" rx="1.4" fill="%s"/><polygon points="3,-14 11,-11.4 3,-8.6" fill="%s"/><polygon points="0,-20.5 1.8,-15 -1.8,-15" fill="%s"/>' % (INK, INK, INK) +
            '<path d="M-6.4 -13.2 H1.6" stroke="%s" stroke-width=".7" stroke-linecap="round"/></g>' % PARCH)
def club(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><path d="M-1.9 16 L-2.3 -2 C-6 -6.4 -5.6 -15 0 -17 C5.6 -15 6 -6.4 2.3 -2 L1.9 16 Z" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<circle cx="-2" cy="-9.6" r="1.1" fill="%s"/><circle cx="1.8" cy="-5.8" r="1.1" fill="%s"/><circle cx="1.2" cy="-12.6" r="1" fill="%s"/></g>' % (PARCH, PARCH, PARCH))
def bow(x, y, s=1.0, arrow=True):
    g = '<g transform="translate(%s %s) scale(%s)"><path d="M-3 -16 C9.6 -9 9.6 9 -3 16" stroke="%s" stroke-width="3.6" fill="none" stroke-linecap="round"/>' % (f(x), f(y), f(s), INK)
    g += '<path d="M-3 -16 L-3 16" stroke="%s" stroke-width="1.1"/>' % INK
    if arrow: g += '<path d="M-12 0 H11" stroke="%s" stroke-width="2.2"/><polygon points="15,0 9,-3.2 9,3.2" fill="%s"/><path d="M-12 0 L-15.4 -3.4 M-12 0 L-15.4 3.4 M-9.4 0 L-12.8 -3.4 M-9.4 0 L-12.8 3.4" stroke="%s" stroke-width="1.6" stroke-linecap="round"/>' % (INK, INK, INK)
    return g + '</g>'
def crossbow(x, y, s=1.0):
    return ('<g transform="translate(%s %s) scale(%s)"><rect x="-2.3" y="-6" width="4.6" height="22" rx="1.4" fill="%s"/>' % (f(x), f(y), f(s), INK) +
            '<path d="M-15 -1 C-8 -9.4 8 -9.4 15 -1" stroke="%s" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-15 -1 L0 2.4 L15 -1" stroke="%s" stroke-width="1.1" fill="none"/>' % (INK, INK) +
            '<polygon points="0,-16 2.6,-9 -2.6,-9" fill="%s"/><rect x="-1" y="-10" width="2" height="10" fill="%s"/><path d="M0 3 V13" stroke="%s" stroke-width=".7" stroke-linecap="round"/></g>' % (INK, INK, PARCH))
def firearm(x, y, s=1.0):
    return ('<g transform="translate(%s %s) rotate(-35) scale(%s)"><rect x="-18" y="-2.1" width="25" height="4.2" rx=".8" fill="%s"/>' % (f(x), f(y), f(s), INK) +
            '<path d="M6 -3.2 L17 -3.2 L18.6 5.4 L13 7.2 L10 2.2 L6 2.2 Z" fill="%s"/><circle cx="2" cy="4.2" r="2.1" fill="none" stroke="%s" stroke-width="1.4"/>' % (INK, INK) +
            '<path d="M-15 -.6 H4" stroke="%s" stroke-width=".7" stroke-linecap="round"/><path d="M-6 4.4 C-9 9.6 -13 9.6 -15 6.4" stroke="%s" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>' % (PARCH, INK))
def javelin(x, y, s=1.0):
    return ('<g transform="translate(%s %s) rotate(-40) scale(%s)"><rect x="-16" y="-1.2" width="26" height="2.4" rx="1" fill="%s"/><path d="M9.4 -3.4 L18 0 L9.4 3.4 Z" fill="%s"/></g>' % (f(x), f(y), f(s), INK, INK) +
            '<path d="M%s %s h-8 M%s %s h-10 M%s %s h-7" stroke="%s" stroke-width="1.8" stroke-linecap="round"/>' % (f(x - 9), f(y + 2), f(x - 10), f(y + 7), f(x - 8), f(y + 12), INK))
def pitchfork(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><rect x="-1.5" y="-8" width="3" height="26" rx="1.2" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<path d="M-6 -18.4 V-10 Q-6 -6.6 0 -6.6 Q6 -6.6 6 -10 V-18.4 M0 -18.4 V-6.6" stroke="%s" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>' % INK)
def dagger(x, y, a=0, s=1.0):
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)"><polygon points="-2.2,2 2.2,2 0,-11.6" fill="%s"/>' % (f(x), f(y), f(a), f(s), INK) +
            '<path d="M0 -7.6 V.8" stroke="%s" stroke-width=".6" stroke-linecap="round"/><rect x="-5" y="1.4" width="10" height="2.8" rx="1.1" fill="%s"/><rect x="-1.4" y="3.8" width="2.8" height="5.2" fill="%s"/><circle cx="0" cy="9.6" r="1.7" fill="%s"/></g>' % (PARCH, INK, INK, INK))

EMBLEMS = {
    "mounted":       lance(4, 34, 37, 3) + horse(19, 22, 0.95),
    "mounted_spear": pike(30, 20, 32, 0.85) + horse(17, 22, 0.92),
    "shield":        sword(25, 17, 32, 1.05) + shield(15, 22, 1.0),
    "spear_shield":  pike(26, 19, 24, 0.95) + shield(15, 22, 1.0),
    "florentine":    sword(20, 21, -32, 1.08) + sword(20, 21, 32, 1.08),
    "dual_dagger":   dagger(16, 23, -25, 1.15) + dagger(24, 23, 25, 1.15),
    "sword":         sword(20, 19, 0, 1.4),
    "greatsword":    sword(20, 20, 0, 1.46),
    "axe2h":         axe(20, 21, 0, 1.0, double=True),
    "axe":           axe(20, 21, 0, 1.0),
    "polearm":       halberd(20, 21, 0, 1.0),
    "pike":          pike(20, 21, 0, 1.0),
    "hammer":        hammer(20, 21, 0, 1.0),
    "club":          club(20, 21, 0, 1.0),
    "bow":           bow(19, 20, 1.0),
    "crossbow":      crossbow(20, 19, 1.0),
    "firearm":       firearm(20, 20, 1.0),
    "thrown":        javelin(23, 17, 1.0),
    "thrown_axe":    axe(15, 23, 32, 0.62) + axe(26, 19, 32, 0.62) + '<path d="M5 30 h-4 M7 34 h-5 M16 27 h-4" stroke="%s" stroke-width="1.3" stroke-linecap="round"/>' % INK,
    "levy":          pitchfork(20, 22, 0, 1.0),
}
# what each weapon shows, by PRINTED name (NAME_DISPLAY); build() maps the data keys. Anything not listed falls back by its tags in the page.
WEAPON_EMBLEM = {"Farm Tool": "levy", "Pitchfork": "levy", "Cudgel": "club", "Morningstar": "club", "Flail": "club",
                 "Bill Hook": "polearm", "Halberd": "polearm", "Poleaxe": "polearm", "Pike": "pike", "Spear": "pike",
                 "Battle Axe": "axe2h", "War Hammer": "hammer", "Claymore": "greatsword", "Daggers": "dual_dagger",
                 "Lance": "mounted", "Cavalry Spear": "mounted_spear",
                 "Short Sword": "sword", "Arming Sword": "sword", "Bastard Sword": "sword", "Falchion": "sword", "Estoc": "sword"}
RANGED_EMBLEM = {"Hunting Bow": "bow", "Longbow": "bow", "Crossbow": "crossbow", "Arquebus": "firearm", "Throwing Axe": "thrown_axe", "Throwing Spear": "thrown"}

# ---------- Retinue frames (40 x 40; OWNER = the owner's colour), keyed by printed Retinue name ----------
def frame(ret):
    col = OWNER; g = ""
    if ret == "White Princes":   # chamfered corners, gold trim, a star on the top edge
        ch = "7,1 33,1 39,7 39,33 33,39 7,39 1,33 1,7"
        g += '<polygon points="%s" fill="#000" opacity=".28" transform="translate(.5 2)"/>' % ch
        g += '<polygon points="%s" fill="%s" stroke="%s" stroke-width="3.4" stroke-linejoin="round"/>' % (ch, PARCH, col)
        g += '<polygon points="8,4.6 32,4.6 35.4,8 35.4,32 32,35.4 8,35.4 4.6,32 4.6,8" fill="none" stroke="%s" stroke-width="1.5"/>' % GOLD
        g += '<path d="M20 -2.6 L21.5 0.9 L25.2 1 L22.3 3.3 L23.4 6.9 L20 4.8 L16.6 6.9 L17.7 3.3 L14.8 1 L18.5 0.9 Z" fill="%s" stroke="%s" stroke-width=".7"/>' % (GOLD, INK)
        return g
    g += '<rect x="1.5" y="3" width="38" height="38" rx="3" fill="#000" opacity=".28"/>'
    w = {"Levies": 1.8}.get(ret, 3.2)
    g += '<rect x="1" y="1" width="38" height="38" rx="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % ("1.5" if ret == "Levies" else "3", PARCH, col, w)
    # a pressed-card bevel, lit from the upper left like the map (second pass, Dec 15 2026)
    g += '<path d="M3.4 35.4 V4.6 Q3.4 3.4 4.6 3.4 H35.4" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>'
    g += '<path d="M36.6 4.6 V35.4 Q36.6 36.6 35.4 36.6 H4.6" fill="none" stroke="#000" stroke-opacity=".14" stroke-width=".9"/>'
    if ret in ("Warriors", "Sellswords"):
        g += '<rect x="4" y="4" width="32" height="32" rx="1.5" fill="none" stroke="%s" stroke-width=".6" opacity=".55"/>' % INK
    if ret == "Sellswords":   # a wave band (key Marines; landed by sea) along the foot
        g += '<path d="M5 35.2 q2 -2 4 0 t4 0 t4 0 t4 0 t4 0" stroke="#2f5d6a" stroke-width="1.3" fill="none"/>'
    if ret == "Men-at-Arms":   # a second owner-colour line and rivets
        g += '<rect x="4.6" y="4.6" width="30.8" height="30.8" rx="1.5" fill="none" stroke="%s" stroke-width="1.4"/>' % col
        g += "".join('<circle cx="%s" cy="%s" r="1.5" fill="%s" stroke="%s" stroke-width=".5"/>' % (cx, cy, GOLD, INK) for cx, cy in [(4.6, 4.6), (35.4, 4.6), (4.6, 35.4), (35.4, 35.4)])
    return g

# ---------- Settlements (centred 0,0, drawn for a 34-unit hex; OWNER = the owner's colour) ----------
# Dec 15 2026 second pass (designer: "another pass through and improve the visuals"): inked like the Holding roundels, lit
# from the upper left as the terrain is - cottages in three-quarter view (lit gable, shaded side), stone keeps and towers
# with a shaded right face, merlons, a portcullis gate; roofs and banners in the owner's colour, darkened on the shadow
# side; all standing on an inked plinth in the owner's colour.
SI = "#2a2118"; WL = "#f2ebdc"; WS = "#c9bc9f"; WD_ = "#3b2f22"
def _shade(d, op=".26"): return '<path d="%s" fill="#000" opacity="%s"/>' % (d, op)
def _ink(d, w=.9): return '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"/>' % (d, SI, w)
def _house(x, y, s, chim=True):
    """a cottage standing on (x, y): gable end to the viewer (lit), its long side running back to the right (shaded)"""
    g = '<ellipse cx="1.6" cy=".4" rx="9.4" ry="1.8" fill="#000" opacity=".22"/>'
    g += '<path d="M1 0 L8 -2 V-8 L1 -6 Z" fill="%s"/>' % WS                                        # side wall
    g += '<path d="M5 -4.4 L6.6 -4.9 V-2.9 L5 -2.4 Z" fill="%s"/>' % WD_                            # its window
    g += '<path d="M-3 -11 L4 -13 L8.8 -7.6 L1.6 -5.5 Z" fill="%s"/>' % OWNER                       # roof slope
    g += _shade("M1.6 -5.5 L8.8 -7.6 L7.6 -8.9 L.6 -6.8 Z", ".3")                                  # eave shadow line
    g += '<path d="M-.4 -9.6 L6.4 -11.6 M.9 -8.1 L7.7 -10.1" stroke="#000" stroke-opacity=".22" stroke-width=".5"/>'
    if chim: g += '<path d="M4.4 -12.2 V-15 H6.2 V-12.7 Z" fill="%s"/>' % WS + _ink("M4.4 -12.2 V-15 H6.2 V-12.7", .7)
    g += '<path d="M-7 0 V-6 L-3 -11 L1 -6 V0 Z" fill="%s"/>' % WL                                 # gable wall
    g += '<path d="M-4.4 0 V-2.8 Q-3.4 -4 -2.4 -2.8 V0 Z" fill="%s"/>' % WD_                         # door
    g += '<path d="M-3.6 -7.6 H-2.4 V-6.4 H-3.6 Z" fill="%s"/>' % WD_                               # loft window
    g += '<path d="M-7.7 -5.3 L-3 -11.3 L1.7 -5.3" fill="none" stroke="%s" stroke-width="1.5" stroke-linejoin="round"/>' % OWNER   # gable trim
    g += _ink("M-7 0 V-6 L-3 -11 L1 -6 V0 Z M1 0 L8 -2 V-7.8 M-3 -11 L4 -13 L8.8 -7.6 L1.6 -5.5 M-7.7 -5.3 L-3 -11.3 L1.7 -5.3")
    return '<g transform="translate(%s %s) scale(%s)">%s</g>' % (f(x), f(y), f(s), g)
def _tower(x, w, top, base, cone=True, win=True):
    g = '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>' % (f(x), f(top), f(w), f(base - top), WL)
    g += '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>' % (f(x + w * .62), f(top), f(w * .38), f(base - top), WS)
    g += '<path d="M%s %s H%s M%s %s H%s" stroke="#000" stroke-opacity=".14" stroke-width=".5"/>' % (f(x), f(top + (base - top) * .4), f(x + w), f(x), f(top + (base - top) * .72), f(x + w))
    if win: g += '<path d="M%s %s h2 v3.4 h-2 Z" fill="%s"/>' % (f(x + w / 2 - 1), f(top + 3.6), WD_)
    g += _ink("M%s %s V%s H%s V%s Z" % (f(x), f(base), f(top), f(x + w), f(base)))
    if cone:
        cx, h = x + w / 2, w * 1.15
        g += '<path d="M%s %s L%s %s L%s %s Z" fill="%s"/>' % (f(x - 1), f(top), f(cx), f(top - h), f(x + w + 1), f(top), OWNER)
        g += _shade("M%s %s L%s %s L%s %s Z" % (f(cx), f(top - h), f(x + w + 1), f(top), f(cx + .6), f(top)))
        g += _ink("M%s %s L%s %s L%s %s Z" % (f(x - 1), f(top), f(cx), f(top - h), f(x + w + 1), f(top)))
    else:
        m = "".join("M%s %s v-2.4 h%s v2.4" % (f(x + i * w / 3 + .3), f(top), f(w / 3 - .9)) for i in range(3))
        g += '<path d="%s Z" fill="%s"/>' % (m, WL) + _ink(m)
    return g
def _wall(x0, x1, top, base):
    g = '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>' % (f(x0), f(top), f(x1 - x0), f(base - top), WL)
    g += '<rect x="%s" y="%s" width="%s" height="1.4" fill="#000" opacity=".12"/>' % (f(x0), f(top), f(x1 - x0))
    n_ = int((x1 - x0) // 3.4)
    m = "".join("M%s %s v-2.2 h1.9 v2.2" % (f(x0 + .6 + i * 3.4), f(top)) for i in range(n_))
    g += '<path d="%s" fill="%s"/>' % (m, WL) + _ink(m, .8)
    g += '<path d="M%s %s H%s M%s %s H%s" stroke="#000" stroke-opacity=".13" stroke-width=".5"/>' % (f(x0), f(top + 4), f(x1), f(x0), f(top + 8), f(x1))
    g += _ink("M%s %s V%s H%s V%s" % (f(x0), f(base), f(top), f(x1), f(base)))
    g += '<path d="M-3.2 %s V%s Q0 %s 3.2 %s V%s Z" fill="%s"/>' % (f(base), f(base - 5.6), f(base - 9.4), f(base - 5.6), f(base), WD_)
    g += '<path d="M-1.6 %s V%s M0 %s V%s M1.6 %s V%s M-3.2 %s H3.2 M-3.2 %s H3.2" stroke="#8a7a62" stroke-width=".55"/>' % (
        f(base), f(base - 7.2), f(base), f(base - 7.8), f(base), f(base - 7.2), f(base - 4.4), f(base - 2))
    return g
def _keep(top, base, w=12):
    x = -w / 2
    g = _tower(x, w, top, base, cone=True, win=False)
    g += '<path d="M-1.2 %s h2.4 v4.4 h-2.4 Z" fill="%s"/>' % (f(top + 5), WD_)
    pk = top - w * 1.15
    g += _ink("M0 %s V%s" % (f(pk), f(pk - 7)), .9) + '<path d="M.4 %s L7 %s L.4 %s Z" fill="%s"/>' % (f(pk - 7), f(pk - 5.4), f(pk - 3.8), OWNER) + _ink("M.4 %s L7 %s L.4 %s" % (f(pk - 7), f(pk - 5.4), f(pk - 3.8)), .6)
    return g
def _castle(s=1.0, towers=2):
    g = _keep(-18, 2)
    if towers == 2:
        g += _wall(-14, 14, -3, 9) + _tower(-20, 8, -12, 9) + _tower(12, 8, -12, 9)
    else:
        g += _tower(-15, 7, -15, 4, win=False) + _tower(8, 7, -15, 4, win=False) + _wall(-18, 18, -3, 9) + _tower(-25, 8, -10, 9) + _tower(17, 8, -10, 9)
    return '<g transform="scale(%s)">%s</g>' % (f(s), g)
def _plinth(rx, ry, cy=9.6):
    return ('<ellipse cx="1.4" cy="%s" rx="%s" ry="%s" fill="#000" opacity=".3"/>' % (f(cy + 1.4), f(rx + .6), f(ry)) +
            '<ellipse cx="0" cy="%s" rx="%s" ry="%s" fill="%s" stroke="%s" stroke-width="1"/>' % (f(cy), f(rx), f(ry), OWNER, SI) +
            '<ellipse cx="-%s" cy="%s" rx="%s" ry="%s" fill="#fff" opacity=".16"/>' % (f(rx * .18), f(cy - ry * .3), f(rx * .62), f(ry * .5)))
def tent():
    """a bell tent standing on 0,8: canvas with owner-colour panels, shaded right side, dark doorway, pole and pennant"""
    g = '<ellipse cx="1.4" cy="8.6" rx="11.4" ry="2.1" fill="#000" opacity=".26"/>'
    g += '<path d="M-10.4 8 Q-6 -1 0 -9 Q6 -1 10.4 8 Q0 9.6 -10.4 8 Z" fill="#ece2c8"/>'
    g += '<path d="M0 -9 L-6.8 8.7 L-3.4 9.1 Z M0 -9 L3.4 9.1 L6.8 8.7 Z" fill="%s"/>' % OWNER
    g += _shade("M0 -9 Q6 -1 10.4 8 Q5 9.3 1.6 9.2 Z", ".22")
    g += '<path d="M0 -1.6 L-2.8 9.2 H2.8 Z" fill="%s"/>' % WD_ + '<path d="M0 -1.6 L-2.8 9.2 L-4.4 9" fill="#d8ccad" stroke="%s" stroke-width=".5"/>' % SI
    g += _ink("M-10.4 8 Q-6 -1 0 -9 Q6 -1 10.4 8 Q0 9.6 -10.4 8 Z", 1)
    g += _ink("M0 -9 V-13.6", 1) + '<path d="M.4 -13.6 L5.6 -12.3 L.4 -11 Z" fill="%s"/>' % OWNER + _ink("M.4 -13.6 L5.6 -12.3 L.4 -11", .5)
    return g
def fire():
    return ('<ellipse cx="0" cy="3.4" rx="5" ry="1.4" fill="#000" opacity=".28"/>' + _ink("M-4 3.6 L3.6 1.2 M-3.6 1.2 L4 3.6", 1.6) +
            '<path d="M0 -6 C2.6 -3 3.4 -1 2.6 1.4 C1.6 3 -1.6 3 -2.6 1.4 C-3.4 -.6 -1.4 -2 -1 -3.6 C-.2 -2 .6 -2.4 0 -6 Z" fill="#e0822e" stroke="%s" stroke-width=".6"/>' % SI +
            '<path d="M0 -2.4 C1 -1 1.2 .2 .6 1.4 C0 2 -.8 1.6 -.8 .8 C-.8 -.4 0 -1 0 -2.4 Z" fill="#f3d38a"/>' +
            '<path d="M.6 -7.4 C-1 -9.4 2 -10.6 .4 -12.6 M-1 -8.4 C-2.4 -10 0 -11 -1.4 -12.8" stroke="#6b6458" stroke-opacity=".45" stroke-width=".7" fill="none" stroke-linecap="round"/>')
# ---------- Infrastructure drawn into the Settlement (designer, Dec 15 2026: "visual cues with the settlements") ----------
# Every Settlement but a Hamlet shows its owner's Infrastructure as part of its drawing; Wonders only where they stand (the capital).
# Each spot around the Settlement shows the highest piece built that belongs to it (later tiers replace earlier ones there):
#   road  : Dirt Roads (a dirt track) -> Stone Roads (paved)          bridge: Bridges (on the south road, over a stream)
#   plaza : Crossroads Market (crossroads: waystone cross, fingerpost, stall) -> Market Hall (arcaded hall); The Center of Commerce (gold-domed exchange)
#   wall  : Wooden Walls (palisade ring) -> Stone Walls (stone curtain ring)
#   bl    : Chapel -> Cathedral -> The Exalted Basilica (behind, west)
#   fl    : Town Square (well + stall) -> Town Hall -> Library -> Magistrate's Hall -> The Grand Tribunal (in front, west)
#   fr    : Muster Field (banner + tent) -> Garrison (barracks) (in front, east)
#   br    : March-Tower -> Keep -> Colossus (behind, east)
# Pieces stand on (0, 0); the page places them per Settlement tier (icue.pos), all inside the Settlement's own group.
GOLD_ = "#c9a43a"; GOLDS = "#9c7a22"; WOOD = "#8a6440"; WOODL = "#b08a5e"; STONE = "#c2b9a6"; STONED = "#8f8676"; WATER = "#6f9fb0"
def _gf(d, fill): return '<path d="%s" fill="%s"/>' % (d, fill)
def _shadow(rx, ry=1.5, dx=1.2): return '<ellipse cx="%s" cy=".5" rx="%s" ry="%s" fill="#000" opacity=".22"/>' % (f(dx), f(rx), f(ry))
def _flag(x, top, h=5.6):
    return (_ink("M%s %s V%s" % (f(x), f(top), f(top - h)), .8) + _gf("M%s %s L%s %s L%s %s Z" % (f(x + .3), f(top - h), f(x + 5.4), f(top - h + 1.5), f(x + .3), f(top - h + 3)), OWNER) +
            _ink("M%s %s L%s %s L%s %s" % (f(x + .3), f(top - h), f(x + 5.4), f(top - h + 1.5), f(x + .3), f(top - h + 3)), .5))
def _p_well():
    g = _shadow(9.6)
    g += _gf("M-9 0 V-3 Q-5 -4.4 -1 -3 V0 Q-5 1.3 -9 0 Z", STONE) + _gf("M-5 -.6 V-3.6 Q-3 -3.8 -1 -3 V0 Q-3 .9 -5 .6 Z", "#000\" opacity=\".14")
    g += '<ellipse cx="-5" cy="-3" rx="4" ry="1.2" fill="%s"/>' % WD_ + _ink("M-9 0 V-3 Q-5 -4.4 -1 -3 V0 Q-5 1.3 -9 0 Z M-9 -3 Q-5 -1.6 -1 -3")
    g += _ink("M-8.3 -3.2 V-8.4 M-1.7 -3.2 V-8.4", .8) + _ink("M-5 -8.6 V-5.6", .5)
    g += _gf("M-10 -8 L-5 -11.4 L0 -8 Z", OWNER) + _shade("M-5 -11.4 L0 -8 H-5 Z", ".24") + _ink("M-10 -8 L-5 -11.4 L0 -8 Z")
    g += _gf("M2 0 V-3.6 H10 V0 Z", WL) + _gf("M7.4 0 V-3.6 H10 V0 Z", WS) + _ink("M2 0 V-3.6 H10 V0")      # the stall: counter, posts, striped awning
    g += _ink("M2.6 -3.6 V-7.6 M9.4 -3.6 V-7.6", .7)
    g += _gf("M1.4 -7.2 H10.6 L9.6 -9.8 H2.4 Z", OWNER) + _gf("M3.8 -7.2 L4.2 -9.8 H5.4 L5.2 -7.2 Z M6.8 -7.2 L6.8 -9.8 H8 L8.2 -7.2 Z", WL) + _ink("M1.4 -7.2 H10.6 L9.6 -9.8 H2.4 Z", .7)
    g += '<circle cx="4" cy="-4.4" r=".9" fill="#c0563a"/><circle cx="6" cy="-4.5" r=".9" fill="#d9a441"/><circle cx="8" cy="-4.4" r=".9" fill="#7a9a4a"/>'
    return g
def _p_townhall():
    g = '<rect x="1.4" y="-21" width="4.4" height="13" fill="%s"/>' % WL + '<rect x="4" y="-21" width="1.8" height="13" fill="%s"/>' % WS
    g += '<circle cx="3.6" cy="-17" r="1.3" fill="#f6efdc" stroke="%s" stroke-width=".5"/>' % SI + _ink("M3.6 -17 V-17.9 M3.6 -17 L4.2 -16.6", .4)
    g += _ink("M1.4 -8 V-21 H5.8 V-8") + _gf("M.8 -21 L3.6 -25.4 L6.4 -21 Z", OWNER) + _shade("M3.6 -25.4 L6.4 -21 H3.6 Z") + _ink("M.8 -21 L3.6 -25.4 L6.4 -21 Z")
    return g + _house(-1.4, 0, 1.18, chim=False)
def _p_library():
    g = _shadow(9.4)
    g += '<rect x="-8" y="-8" width="16" height="8" fill="%s"/>' % WL + '<rect x="3.4" y="-8" width="4.6" height="8" fill="%s"/>' % WS
    g += "".join('<path d="M%s 0 V-3.4 Q%s -5.2 %s -3.4 V0 Z" fill="%s"/>' % (f(x), f(x + 1), f(x + 2), WD_) for x in (-6.6, -3.4, -.2, 3.4))
    g += '<rect x="-8.6" y="-9.4" width="17.2" height="1.6" fill="%s"/>' % STONE + _ink("M-8 0 V-8 H8 V0 M-8.6 -9.4 H8.6 V-7.8 H-8.6 Z")
    g += _gf("M-5 -9.4 Q-5 -15.4 0 -15.6 Q5 -15.4 5 -9.4 Z", OWNER) + _shade("M0 -15.6 Q5 -15.4 5 -9.4 H1.6 Q1.8 -13 0 -15.6 Z") + _ink("M-5 -9.4 Q-5 -15.4 0 -15.6 Q5 -15.4 5 -9.4")
    g += '<rect x="-.9" y="-18" width="1.8" height="2.4" fill="%s"/>' % WL + _ink("M-.9 -15.6 V-18 H.9 V-15.6 M0 -18 V-19.6", .6)
    return g
def _temple(n, w, h, gold=False):
    """a portico: steps, n columns, entablature, pediment (gold for a Wonder), roof behind in the owner's colour"""
    x0, x1 = -w / 2, w / 2
    g = _shadow(w / 2 + 1.4)
    g += _gf("M%s -%s L%s -%s L%s -%s L%s -%s Z" % (f(x0 + 1), f(h + 2), f(x1 + 3.4), f(h + .8), f(x1 + 3.4), f(1.2), f(x1), f(1.2)), WS)   # the side, running back
    g += '<rect x="%s" y="-%s" width="%s" height="%s" fill="%s" opacity=".7"/>' % (f(x0 + .6), f(h), f(w - 1.2), f(h - 1.4), WD_)
    step = (w - 2.4) / (n - 1)
    for i in range(n):
        cx = x0 + 1.2 + i * step
        g += '<rect x="%s" y="-%s" width="1.5" height="%s" fill="%s"/>' % (f(cx - .75), f(h), f(h - 1.4), WL) + _ink("M%s -1.4 V-%s M%s -1.4 V-%s" % (f(cx - .75), f(h), f(cx + .75), f(h)), .4)
    g += '<rect x="%s" y="-1.4" width="%s" height="1.4" fill="%s"/>' % (f(x0 - .8), f(w + 1.6), STONE) + _ink("M%s 0 V-1.4 H%s V0" % (f(x0 - .8), f(x1 + .8)), .6)
    g += '<rect x="%s" y="-%s" width="%s" height="1.8" fill="%s"/>' % (f(x0 - .4), f(h + 1.8), f(w + .8), STONE) + _ink("M%s -%s H%s V-%s H%s Z" % (f(x0 - .4), f(h), f(x1 + .4), f(h + 1.8), f(x0 - .4)), .6)
    pk = h + 1.8 + w * .26
    g += _gf("M%s -%s L0 -%s L%s -%s Z" % (f(x0 - .8), f(h + 1.8), f(pk), f(x1 + .8), f(h + 1.8)), GOLD_ if gold else WL)
    g += '<path d="M%s -%s L0 -%s L%s -%s" fill="none" stroke="%s" stroke-width="1.3" stroke-linejoin="round"/>' % (f(x0 - 1.1), f(h + 1.7), f(pk + .5), f(x1 + 1.1), f(h + 1.7), OWNER)
    g += _ink("M%s -%s L0 -%s L%s -%s Z" % (f(x0 - .8), f(h + 1.8), f(pk), f(x1 + .8), f(h + 1.8)), .7)
    if gold: g += '<circle cx="0" cy="-%s" r="1.2" fill="%s" stroke="%s" stroke-width=".4"/>' % (f(pk + 1.6), GOLD_, SI) + _ink("M0 -%s V-%s" % (f(pk + .4), f(pk + .5)), .4)
    return g
def _p_magistrate(): return _temple(4, 12, 7.6)
def _p_tribunal(): return _temple(6, 17, 9.4, gold=True)
def _p_musterfield():
    return '<g transform="translate(4.6 -4.6) scale(.56)">%s</g>' % tent() + _ink("M-4.6 0 V-16", .9) + _gf("M-4.3 -16 H3 L1.4 -13.6 L3 -11.2 H-4.3 Z", OWNER) + _ink("M-4.3 -16 H3 L1.4 -13.6 L3 -11.2 H-4.3", .5) + \
           _ink("M-8.6 0 L-6.8 -9.6 M-7.6 0 L-8.4 -9.4", .6)
def _p_barracks():
    g = _shadow(10.6)
    g += _gf("M5 0 L9.4 -1.4 V-6 L7.2 -9.6 L5 -5.4 Z", WS) + '<rect x="-10" y="-5.4" width="15" height="5.4" fill="%s"/>' % WL
    g += _gf("M-10.8 -5 L-8.4 -9.6 H7.2 L5 -5 Z", OWNER) + _shade("M-10.8 -5 L-10 -6.4 H5.7 L5 -5 Z", ".28")
    g += "".join('<rect x="%s" y="-3.6" width="1.6" height="1.8" fill="%s"/>' % (f(x), WD_) for x in (-8.4, -5.4, 1.4)) + '<path d="M-2.4 0 V-3 Q-1.4 -4 -.4 -3 V0 Z" fill="%s"/>' % WD_
    g += _gf("M-4.4 -9.2 H-2.2 V-7.8 Q-2.2 -6.6 -3.3 -6.2 Q-4.4 -6.6 -4.4 -7.8 Z", WL)
    g += _ink("M-10 0 V-5.4 H5 V0 M5 0 L9.4 -1.4 V-6 L7.2 -9.6 L5 -5.4 M-10.8 -5 L-8.4 -9.6 H7.2 L5 -5 Z")
    return g + _ink("M9 -1.4 V-15", .8) + _gf("M9.3 -15 L13.6 -13.8 L9.3 -12.6 Z", OWNER)
def _p_marchtower():
    return _shadow(5.4) + _tower(-3.4, 6.8, -21, 0, cone=False, win=True) + _ink("M-1.8 -13 V-10.6 M1.8 -13 V-10.6", .7) + _flag(0, -23.4)
def _p_keep():
    g = _shadow(9)
    g += _tower(-6.6, 13.2, -17, 0, cone=False, win=False) + '<path d="M-1.4 0 V-3.6 Q0 -5.4 1.4 -3.6 V0 Z" fill="%s"/>' % WD_
    g += "".join('<path d="M%s -%s h1.6 v2.6 h-1.6 Z" fill="%s"/>' % (f(x), f(y), WD_) for x, y in ((-3.8, 11), (2.2, 11), (-.8, 14)))
    g += _tower(-8.4, 3.6, -21, -11, cone=True, win=False) + _tower(4.8, 3.6, -21, -11, cone=True, win=False)
    return g + _flag(0, -19.4)
def _p_colossus():
    B, BS = "#a9803e", "#7a5a28"
    g = _shadow(5.6) + '<rect x="-4.6" y="-4" width="9.2" height="4" fill="%s"/>' % STONE + '<rect x="1.6" y="-4" width="3" height="4" fill="%s"/>' % STONED + _ink("M-4.6 0 V-4 H4.6 V0")
    g += _gf("M-3 -4 L-2.4 -16.2 Q0 -18 2.4 -16.2 L3 -4 Z", B) + _gf("M.4 -17 Q1.6 -16.8 2.4 -16.2 L3 -4 H.6 Z", BS)
    g += _gf("M-2.4 -15.6 L-5 -10.6 L-3.8 -10 L-1.8 -13.6 Z", B) + _gf("M2 -15.8 L5.2 -24 L6.6 -23.6 L3.4 -15 Z", B)
    g += '<circle cx="0" cy="-19.6" r="2" fill="%s"/>' % B + _ink("M-3 -4 L-2.4 -16.2 Q0 -18 2.4 -16.2 L3 -4 Z M-2.4 -15.6 L-5 -10.6 L-3.8 -10 L-1.8 -13.6 M2 -15.8 L5.2 -24 L6.6 -23.6 L3.4 -15", .6)
    g += '<circle cx="0" cy="-19.6" r="2" fill="none" stroke="%s" stroke-width=".6"/>' % SI + _ink("M-1.8 -21.4 L-2.6 -23.4 M0 -21.8 V-24 M1.8 -21.4 L2.6 -23.4", .7).replace(SI, GOLD_)
    g += '<path d="M5.6 -24 C7.6 -26 7.2 -28 6 -29.6 C5.8 -27.6 4.6 -27.4 4.6 -25.6 Z" fill="#e0822e" stroke="%s" stroke-width=".4"/>' % SI + '<path d="M5.7 -24.6 C6.6 -25.6 6.4 -26.6 6 -27.4 C5.6 -26.4 5.2 -26 5.4 -24.8 Z" fill="#f3d38a"/>'
    return g
def _cross(x, top): return _ink("M%s %s V%s M%s %s H%s" % (f(x), f(top), f(top - 4.4), f(x - 1.4), f(top - 3), f(x + 1.4)), .8)
def _p_chapel():
    g = _shadow(8.4)
    g += _gf("M3 0 L8.6 -1.6 V-6.4 L6 -10.6 L3 -6.4 Z", WS) + _gf("M-.8 -10.8 L6 -10.6 L8.6 -6.4 L3 -6.4 Z", OWNER)
    g += _gf("M-5 0 V-6.4 L-1 -11 L3 -6.4 V0 Z", WL) + '<path d="M-2.4 0 V-3 Q-1 -4.6 .4 -3 V0 Z" fill="%s"/>' % WD_ + '<circle cx="-1" cy="-7" r="1" fill="%s"/>' % WD_
    g += '<path d="M-5.7 -5.8 L-1 -11.5 L3.7 -5.8" fill="none" stroke="%s" stroke-width="1.3" stroke-linejoin="round"/>' % OWNER
    g += _ink("M-5 0 V-6.4 L-1 -11 L3 -6.4 V0 M3 0 L8.6 -1.6 V-6.4 L6 -10.6 L-.8 -10.8 M3 -6.4 L8.6 -6.4")
    return g + _cross(-1, -11.4)
def _p_cathedral():
    g = _shadow(11)
    g += _gf("M4.6 -2 L12 -4 V-11 L9 -14.6 L4.6 -11 Z", WS) + _gf("M4.6 -11 L9 -14.6 L12 -11 Z", OWNER)
    for x in (-8, 2.6):
        g += '<rect x="%s" y="-17" width="5.4" height="17" fill="%s"/>' % (f(x), WL) + '<rect x="%s" y="-17" width="2" height="17" fill="%s"/>' % (f(x + 3.4), WS)
        g += '<path d="M%s -6 V-9 Q%s -10.4 %s -9 V-6 Z" fill="%s"/>' % (f(x + 1.7), f(x + 2.7), f(x + 3.7), WD_) + _ink("M%s 0 V-17 H%s V0" % (f(x), f(x + 5.4)))
        g += _gf("M%s -17 L%s -25.6 L%s -17 Z" % (f(x - .6), f(x + 2.7), f(x + 6)), OWNER) + _shade("M%s -25.6 L%s -17 H%s Z" % (f(x + 2.7), f(x + 6), f(x + 2.9))) + _ink("M%s -17 L%s -25.6 L%s -17 Z" % (f(x - .6), f(x + 2.7), f(x + 6)))
    g += _gf("M-2.6 0 V-11 L0 -14.6 L2.6 -11 V0 Z", WL) + '<circle cx="0" cy="-9" r="1.6" fill="%s" stroke="%s" stroke-width=".5"/>' % (WD_, WS)
    g += '<path d="M-1.4 0 V-3.4 Q0 -5.4 1.4 -3.4 V0 Z" fill="%s"/>' % WD_ + _ink("M-2.6 0 V-11 L0 -14.6 L2.6 -11 V0")
    return g + _cross(2.7 - 8 + 0, -25.4) + _cross(5.3, -25.4)
def _p_basilica():
    g = _shadow(12)
    g += _gf("M-11 0 V-7 H11 V0 Z", WL) + _gf("M5 0 V-7 H11 V0 Z", WS)
    g += "".join('<path d="M%s 0 V-3 Q%s -4.6 %s -3 V0 Z" fill="%s"/>' % (f(x), f(x + .9), f(x + 1.8), WD_) for x in (-9.4, -6.2, -3, 1.2, 4.4, 7.6))
    g += '<rect x="-11.6" y="-8.4" width="23.2" height="1.6" fill="%s"/>' % STONE + _ink("M-11 0 V-7 H11 V0 M-11.6 -8.4 H11.6 V-6.8 H-11.6 Z")
    g += '<rect x="-5.4" y="-12" width="10.8" height="3.6" fill="%s"/>' % WL + '<rect x="2" y="-12" width="3.4" height="3.6" fill="%s"/>' % WS + _ink("M-5.4 -8.4 V-12 H5.4 V-8.4")
    g += "".join('<rect x="%s" y="-11.4" width="1" height="2.2" fill="%s"/>' % (f(x), WD_) for x in (-4, -1.6, .8, 3.2))
    g += _gf("M-6 -12 Q-6 -20.4 0 -20.8 Q6 -20.4 6 -12 Z", GOLD_) + _gf("M0 -20.8 Q6 -20.4 6 -12 H2 Q2.4 -17 0 -20.8 Z", GOLDS) + _ink("M-6 -12 Q-6 -20.4 0 -20.8 Q6 -20.4 6 -12")
    g += _gf("M-11 -8.4 Q-11 -12 -7.6 -12.2 Q-6.4 -11 -6 -8.4 Z", GOLD_) + _gf("M6 -8.4 Q6.4 -11 7.6 -12.2 Q11 -12 11 -8.4 Z", GOLD_) + _ink("M-11 -8.4 Q-11 -12 -7.6 -12.2 Q-6.4 -11 -6 -8.4 M6 -8.4 Q6.4 -11 7.6 -12.2 Q11 -12 11 -8.4", .6)
    return g + _cross(0, -20.8)
def _p_aqueduct():
    d = "M-10 0 V-10.4 H12 V0 H9.2 V-3.8 Q7.2 -7.4 5.2 -3.8 V0 H3 V-3.8 Q1 -7.4 -1 -3.8 V0 H-3.2 V-3.8 Q-5.2 -7.4 -7.2 -3.8 V0 Z"
    g = '<path d="M-9 .6 H13" stroke="#000" stroke-opacity=".2" stroke-width="1.6"/>'
    g += _gf(d, STONE) + '<path d="M-10 -8.4 H12" stroke="%s" stroke-width=".5"/>' % STONED + '<rect x="-10" y="-11.6" width="22" height="1.4" fill="%s"/>' % WATER
    g += _ink(d) + _ink("M-10 -11.6 H12", .6)
    return g
def _p_exchange():
    g = _shadow(11)
    g += '<rect x="-10" y="-7.4" width="20" height="7.4" fill="%s"/>' % WL + '<rect x="5" y="-7.4" width="5" height="7.4" fill="%s"/>' % WS
    g += "".join('<path d="M%s 0 V-3.6 Q%s -5.6 %s -3.6 V0 Z" fill="%s"/>' % (f(x), f(x + 1.2), f(x + 2.4), WD_) for x in (-8.4, -4.4, -.4, 3.6))
    g += '<rect x="-10.8" y="-9" width="21.6" height="1.6" fill="%s"/>' % STONE + _ink("M-10 0 V-7.4 H10 V0 M-10.8 -9 H10.8 V-7.4 H-10.8 Z")
    g += _gf("M-7 -9 Q-7 -17.6 0 -18 Q7 -17.6 7 -9 Z", GOLD_) + _gf("M0 -18 Q7 -17.6 7 -9 H2.4 Q2.8 -14 0 -18 Z", GOLDS) + _ink("M-7 -9 Q-7 -17.6 0 -18 Q7 -17.6 7 -9")
    g += '<circle cx="0" cy="-19.6" r="1.6" fill="%s" stroke="%s" stroke-width=".5"/>' % (GOLD_, SI)
    return g + _flag(-9.4, -9) + _flag(9.4, -9)
def _p_marketcross():
    """Crossroads Market (Dec 20 2026, designer: "more about crossroads"): a cross-road over the main street, a waystone
    cross where they meet, a fingerpost pointing both ways, a stall on the corner"""
    g = '<path d="M-17 -1.6 H17 V2 H-17 Z" fill="#cdbf98"/><path d="M-17 -1.6 H17 M-17 2 H17" stroke="%s" stroke-width=".5" stroke-dasharray="1.4 1"/>' % STONED
    g += '<path d="M-2.6 -6 L2.6 -6 L3.6 4 L-3.6 4 Z" fill="#cdbf98"/><path d="M-2.6 -6 L-3.6 4 M2.6 -6 L3.6 4" stroke="%s" stroke-width=".5" stroke-dasharray="1.4 1"/>' % STONED
    g += _shadow(3.4, 1, .8)
    for w, y0, h in ((6, -1.6, 1.6), (4, -3, 1.4)):
        g += '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>' % (f(-w / 2), f(y0), f(w), f(h), STONE) + '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>' % (f(w / 2 - w * .3), f(y0), f(w * .3), f(h), STONED)
        g += _ink("M%s %s V%s H%s V%s" % (f(-w / 2), f(y0 + h), f(y0), f(w / 2), f(y0 + h)), .5)
    g += '<rect x="-.8" y="-11.4" width="1.6" height="8.4" fill="%s"/>' % STONE + '<rect x="-2.8" y="-10" width="5.6" height="1.6" fill="%s"/>' % STONE
    g += _ink("M-.8 -3 V-8.4 H-2.8 V-10 H-.8 V-11.4 H.8 V-10 H2.8 V-8.4 H.8 V-3", .6)
    g += _ink("M-10 -.2 V-11", .9) + '<path d="M-10 -11 V-11.6" stroke="%s" stroke-width="1"/>' % WD_
    g += _gf("M-10.4 -10.2 H-15 L-16.4 -9.2 L-15 -8.2 H-10.4 Z", WOODL) + _ink("M-10.4 -10.2 H-15 L-16.4 -9.2 L-15 -8.2 H-10.4 Z", .5)
    g += _gf("M-9.6 -7.6 H-5 L-3.6 -6.6 L-5 -5.6 H-9.6 Z", WOODL) + _ink("M-9.6 -7.6 H-5 L-3.6 -6.6 L-5 -5.6 H-9.6 Z", .5)
    g += _gf("M6 -.2 V-3.4 H14 V-.2 Z", WL) + _gf("M11.4 -.2 V-3.4 H14 V-.2 Z", WS) + _ink("M6 -.2 V-3.4 H14 V-.2", .6)
    g += _ink("M6.6 -3.4 V-7.4 M13.4 -3.4 V-7.4", .6)
    g += _gf("M5.4 -7 H14.6 L13.6 -9.6 H6.4 Z", OWNER) + _gf("M7.8 -7 L8.2 -9.6 H9.4 L9.2 -7 Z M10.8 -7 L10.8 -9.6 H12 L12.2 -7 Z", WL) + _ink("M5.4 -7 H14.6 L13.6 -9.6 H6.4 Z", .6)
    g += '<circle cx="8" cy="-4.2" r=".8" fill="#c0563a"/><circle cx="10" cy="-4.3" r=".8" fill="#d9a441"/><circle cx="12" cy="-4.2" r=".8" fill="#7a9a4a"/>'
    return g
def _p_markethall():
    """Market Hall (Dec 20 2026): an open stone arcade under a timber-framed hall, owner's roof, a gilt bell turret"""
    g = _shadow(12.4, 1.8)
    g += '<rect x="-11" y="-7" width="22" height="7" fill="%s"/>' % STONE + '<rect x="6" y="-7" width="5" height="7" fill="%s"/>' % STONED
    g += "".join('<path d="M%s 0 V-3.6 Q%s -6 %s -3.6 V0 Z" fill="%s"/>' % (f(x), f(x + 1.6), f(x + 3.2), WD_) for x in (-9.4, -4.8, -.2, 4.4))
    g += _ink("M-11 0 V-7 H11 V0", .7)
    g += '<rect x="-11.6" y="-13.4" width="23.2" height="6.4" fill="%s"/>' % WL + '<rect x="6" y="-13.4" width="5.6" height="6.4" fill="%s"/>' % WS
    g += "".join('<path d="M%s -13.4 V-7" stroke="%s" stroke-width=".8"/>' % (f(x), WD_) for x in (-8.6, -4.4, 0, 4.4, 8.6))
    g += '<path d="M-11.6 -10.2 H11.6" stroke="%s" stroke-width=".6"/>' % WD_ + "".join('<path d="M%s -12.6 h1.4 v1.8 h-1.4 Z" fill="%s"/>' % (f(x), WD_) for x in (-7, -2.6, 1.8))
    g += _ink("M-11.6 -7 V-13.4 H11.6 V-7 Z", .7)
    g += _gf("M-13 -13.2 L-8 -19.6 H8 L13 -13.2 Z", OWNER) + _shade("M8 -19.6 L13 -13.2 H6.4 Z", ".26") + _ink("M-13 -13.2 L-8 -19.6 H8 L13 -13.2 Z")
    g += '<rect x="-1.6" y="-23.4" width="3.2" height="3.8" fill="%s"/>' % WL + _ink("M-1.6 -19.6 V-23.4 H1.6 V-19.6", .6) + '<circle cx="0" cy="-21.4" r=".8" fill="%s"/>' % GOLD_
    g += _gf("M-2.4 -23.4 L0 -26.6 L2.4 -23.4 Z", GOLD_) + _ink("M-2.4 -23.4 L0 -26.6 L2.4 -23.4 Z", .5)
    return g
MARKET_PIECES = {"Crossroads Market": (_p_marketcross, (.7, .6, .5)), "Market Hall": (_p_markethall, (.62, .52, .46))}   # printed name -> (piece, scale solo / beside a building / beside the well)
ICUE_PIECES = {"well": _p_well, "townhall": _p_townhall, "library": _p_library, "magistrate": _p_magistrate, "tribunal": _p_tribunal,
               "musterfield": _p_musterfield, "barracks": _p_barracks, "marchtower": _p_marchtower, "keep": _p_keep, "colossus": _p_colossus,
               "chapel": _p_chapel, "cathedral": _p_cathedral, "basilica": _p_basilica, "aqueduct": _p_aqueduct, "exchange": _p_exchange}
# ---------- Settlements that fill their hex (designer, Dec 15 2026) ----------
# The walls run along the hex edge. Each Infrastructure line has one place inside and shows its highest piece there (each
# tier replaces the one before); a place with nothing built stays bare ground - the gap is the cue. Houses fill only the
# ground no line claims, more and taller with each tier: Village cottages, fields and a windmill; Town a manor; City
# townhouses and a guild hall; Metropolis a palace. A Hamlet is three small cottages and their fields. Wonders show
# where they stand (wondersIn). Roads between Settlements are drawn on the map (61_atlas.js atlasRoads); inside the
# hex Dirt / Stone Roads are the main street, Aqueducts a fountain in the square (Town or larger).
HX = 35.8                                  # the map hex, in these units
HW = 31.0                                  # the wall line, just inside the hex edge
HAP = HW * math.sqrt(3) / 2                # its apothem: the front / back wall's y
HV = [(HW * math.cos(math.radians(60 * k)), HW * math.sin(math.radians(60 * k))) for k in range(6)]   # 0 right, 1 front-right, 2 front-left, 3 left, 4 back-left, 5 back-right
HGROUND = {"Hamlet": "#cfcc9c", "Village": "#d3cc9f", "Town": "#ddd2ad", "City": "#e2d9c0", "Metropolis": "#e6dec8"}
THATCH, TILE = "#b39a5c", "#a45a3c"
HSPOT = {"centre": (0, -13.5), "church": (-17, -7), "square": (0, 6.2), "plaza": (0, 11), "muster": (16.5, 16.4), "commerce": (-15.4, 16.6)}
HKEEP = [   # footprints kept clear of houses, built or not: (x, y, rx, ry, capital only)
    (0, -14, 11, 4.6, False), (-17, -7.5, 8, 4.2, False), (0, 5.6, 8.4, 3.2, False), (0, 11, 12, 5.4, False),
    (16.8, 15.2, 7.8, 5.6, False), (0, 21, 3.4, 6.4, False), (-15.4, 16.2, 8.6, 4.6, True)]
HSLOT = {   # printed name -> its place
    "Dirt Roads": "street", "Stone Roads": "street", "Crossroads Market": "fountain", "Market Hall": "fountain", "The Center of Commerce": "commerce",
    "Wooden Walls": "wall", "Stone Walls": "wall", "Chapel": "church", "Cathedral": "church", "The Exalted Basilica": "church",
    "Town Square": "square", "Town Hall": "square", "Library": "square", "Magistrate's Hall": "square", "The Grand Tribunal": "square",
    "Muster Field": "muster", "Barracks": "muster", "March-Tower": "muster", "Keep": "muster", "Colossus": "muster"}
HPIECE = {   # printed name -> (piece, scale); placed at its line's spot
    "Chapel": ("chapel", .95), "Cathedral": ("cathedral", .78), "The Exalted Basilica": ("basilica", .74),
    "Town Square": ("well", .78), "Town Hall": ("townhall", .74), "Library": ("library", .86), "Magistrate's Hall": ("magistrate", .92), "The Grand Tribunal": ("tribunal", .8),
    "Muster Field": ("musterfield", .8), "Barracks": ("barracks", .82), "March-Tower": ("marchtower", .86), "Keep": ("keep", .88), "Colossus": ("colossus", .86),
    "The Center of Commerce": ("exchange", .74)}
HOUSES_N = {"Village": 6, "Town": 10, "City": 12, "Metropolis": 14}   # first mock-up had 10 / 17 / 19 / 23 (designer: 33-50% fewer)

def _hexpath(r): return "M" + " L".join("%s %s" % (f(r * math.cos(math.radians(60 * k))), f(r * math.sin(math.radians(60 * k)))) for k in range(6)) + " Z"
def _at(svg, x, y, s=1.0): return '<g transform="translate(%s %s) scale(%s)">%s</g>' % (f(x), f(y), f(s), svg)

def _townhouse():
    g = '<ellipse cx="1.4" cy=".4" rx="7" ry="1.5" fill="#000" opacity=".22"/>'
    g += _gf("M1.6 0 L6.4 -1.4 V-12.4 L1.6 -11 Z", WS)
    g += _gf("M-3 -16 L2.6 -17.6 L6.9 -12.2 L1.9 -10.6 Z", OWNER) + _shade("M1.9 -10.6 L6.9 -12.2 L6.1 -13.2 L1.1 -11.6 Z", ".3")
    g += _gf("M-5 0 V-11 L-1.7 -15.6 L1.6 -11 V0 Z", WL)
    g += "".join('<path d="M%s %s h1.2 v1.6 h-1.2 Z" fill="%s"/>' % (f(xx), f(yy), WD_) for xx, yy in ((-4, -9.4), (-.8, -9.4), (-4, -5.4), (-.8, -5.4), (3.4, -8.6), (3.4, -4.8)))
    g += '<path d="M-2.4 0 V-2.6 Q-1.7 -3.6 -1 -2.6 V0 Z" fill="%s"/>' % WD_
    g += '<path d="M-5.7 -10.4 L-1.7 -16 L2.3 -10.4" fill="none" stroke="%s" stroke-width="1.3" stroke-linejoin="round"/>' % OWNER
    g += _ink("M-5 0 V-11 L-1.7 -15.6 L1.6 -11 V0 M1.6 0 L6.4 -1.4 V-12.2 M-3 -16 L2.6 -17.6 L6.9 -12.2 L1.9 -10.6")
    return g
def _windmill():
    g = '<ellipse cx="1" cy=".5" rx="6" ry="1.4" fill="#000" opacity=".22"/>'
    g += _gf("M-4.4 0 L-3 -13 H3 L4.4 0 Z", WL) + _gf("M1 0 L1.2 -13 H3 L4.4 0 Z", WS) + _gf("M-3.6 -13 Q0 -17.4 3.6 -13 Z", OWNER)
    g += '<path d="M-1.2 0 V-3 Q0 -4.4 1.2 -3 V0 Z" fill="%s"/>' % WD_ + '<path d="M-.6 -9 h1.2 v1.6 h-1.2 Z" fill="%s"/>' % WD_
    g += _ink("M-4.4 0 L-3 -13 H3 L4.4 0 M-3.6 -13 Q0 -17.4 3.6 -13")
    for ang in (35, 125, 215, 305):
        g += '<g transform="translate(0 -13.6) rotate(%s)"><path d="M0 -.6 L10 -.6 L10 1.8 L1.6 1.8 Z" fill="%s" stroke="%s" stroke-width=".5"/><path d="M0 0 H10" stroke="%s" stroke-width=".7"/></g>' % (ang, WL, SI, SI)
    return g + '<circle cx="0" cy="-13.6" r="1" fill="%s"/>' % SI
def _manor():
    g = '<ellipse cx="1.4" cy=".5" rx="11" ry="1.8" fill="#000" opacity=".22"/>'
    g += _gf("M4 0 L10 -1.6 V-8.6 L4 -7 Z", WS) + '<rect x="-9" y="-7" width="13" height="7" fill="%s"/>' % WL
    g += _gf("M-10 -6.6 L-6.6 -12.4 L7 -14 L10.6 -8.4 L4 -6.6 Z", OWNER) + _shade("M-10 -6.6 L-9.4 -7.8 L4.6 -7.8 L4 -6.6 Z", ".28")
    g += "".join('<path d="M%s -5 h1.4 v2 h-1.4 Z" fill="%s"/>' % (f(xx), WD_) for xx in (-7.6, -4.6, .6)) + '<path d="M-2.4 0 V-3 Q-1.4 -4.2 -.4 -3 V0 Z" fill="%s"/>' % WD_
    g += _gf("M-1.6 -10.4 V-15.6 H.6 V-11 Z", WS) + _ink("M-1.6 -10.4 V-15.6 H.6 V-11", .6)
    return g + _ink("M-9 0 V-7 H4 V0 M4 0 L10 -1.6 V-8.4 M-10 -6.6 L-6.6 -12.4 L7 -14 L10.6 -8.4 L4 -6.6 Z")
def _guildhall():
    g = _at(_townhouse(), -4.6, 0) + _at(_townhouse(), 4.4, 0)
    g += '<rect x="-2.6" y="-25" width="5.2" height="25" fill="%s"/>' % WL + '<rect x="1" y="-25" width="1.6" height="25" fill="%s"/>' % WS
    g += '<path d="M-1.2 -21 h2.4 v3.4 h-2.4 Z" fill="%s"/>' % WD_ + '<circle cx="0" cy="-13" r="1.5" fill="#f6efdc" stroke="%s" stroke-width=".5"/>' % SI
    return g + _gf("M-3.4 -25 L0 -31 L3.4 -25 Z", OWNER) + _shade("M0 -31 L3.4 -25 H0 Z") + _ink("M-2.6 0 V-25 H2.6 V0 M-3.4 -25 L0 -31 L3.4 -25 Z")
def _palace():
    g = '<ellipse cx="1" cy=".5" rx="14" ry="2" fill="#000" opacity=".22"/>'
    g += '<rect x="-12" y="-7" width="24" height="7" fill="%s"/>' % WL + '<rect x="7" y="-7" width="5" height="7" fill="%s"/>' % WS
    g += _gf("M-13 -6.6 L-11 -10.4 H11 L13 -6.6 Z", OWNER) + _shade("M-13 -6.6 L-12.4 -7.8 H12.4 L13 -6.6 Z", ".25")
    g += "".join('<path d="M%s -4.4 h1.4 v2.2 h-1.4 Z" fill="%s"/>' % (f(xx), WD_) for xx in (-10, -7, -4, 3, 6, 9))
    g += '<rect x="-3.4" y="-16" width="6.8" height="16" fill="%s"/>' % WL + '<rect x="1" y="-16" width="2.4" height="16" fill="%s"/>' % WS
    g += '<path d="M-1.4 0 V-3.4 Q0 -5 1.4 -3.4 V0 Z" fill="%s"/>' % WD_ + '<path d="M-.7 -12 h1.4 v2.4 h-1.4 Z" fill="%s"/>' % WD_
    g += _gf("M-4.2 -16 L0 -21.4 L4.2 -16 Z", OWNER) + _shade("M0 -21.4 L4.2 -16 H0 Z")
    g += _ink("M-12 0 V-7 H12 V0 M-13 -6.6 L-11 -10.4 H11 L13 -6.6 Z M-3.4 -7 V-16 H3.4 V-7 M-4.2 -16 L0 -21.4 L4.2 -16 Z")
    return g + _ink("M0 -21.4 V-27", .8) + _gf("M.3 -27 L7.4 -25.2 L.3 -23.4 Z", OWNER) + _ink("M.3 -27 L7.4 -25.2 L.3 -23.4", .5)
HCENTRE = {"Village": (_windmill, .78), "Town": (_manor, .86), "City": (_guildhall, .62), "Metropolis": (_palace, .8)}

def _fountain():
    g = '<ellipse cx="1" cy=".6" rx="9.6" ry="2" fill="#000" opacity=".2"/>'
    g += _gf("M-9 -.4 V-2.6 Q0 -5.6 9 -2.6 V-.4 Q0 2.6 -9 -.4 Z", STONE) + _ink("M-9 -.4 V-2.6 Q0 -5.6 9 -2.6 V-.4 Q0 2.6 -9 -.4 Z", .7)
    g += '<ellipse cx="0" cy="-2.7" rx="7.6" ry="1.9" fill="%s"/>' % WATER + '<ellipse cx="-1.6" cy="-3" rx="3" ry=".6" fill="#fff" opacity=".45"/>'
    g += _gf("M-1.2 -2.8 V-8 H1.2 V-2.8 Z", WL) + _ink("M-1.2 -2.8 V-8 H1.2 V-2.8", .6) + '<ellipse cx="0" cy="-8.2" rx="3.4" ry=".9" fill="%s" stroke="%s" stroke-width=".5"/>' % (STONE, SI)
    return g + '<path d="M0 -8.6 Q-3 -13 -5.4 -3.4 M0 -8.6 Q3 -13 5.4 -3.4 M0 -8.6 V-12.4" fill="none" stroke="%s" stroke-width=".9" stroke-linecap="round" opacity=".9"/>' % WATER
def _plaza(stone):
    g = '<ellipse cx="0" cy="0" rx="11.6" ry="5.4" fill="%s" stroke="%s" stroke-width=".7"/>' % (STONE if stone else "#cdbf98", STONED)
    if stone: g += '<ellipse cx="0" cy="0" rx="7.9" ry="3.7" fill="none" stroke="%s" stroke-width=".45" stroke-dasharray="1.1 1"/>' % STONED
    return _at(g, *HSPOT["plaza"])
def _streets(stone):
    d = "M0 %s V15.6 M0 4.4 V-8.6" % f(HAP)
    if stone:
        return ('<path d="%s" stroke="%s" stroke-width="6" fill="none"/><path d="%s" stroke="%s" stroke-width="4.6" fill="none"/>'
                '<path d="%s" stroke="%s" stroke-width="4.6" stroke-dasharray=".5 1.5" fill="none" opacity=".55"/>') % (d, STONED, d, STONE, d, STONED)
    return ('<path d="%s" stroke="#8a6a44" stroke-width="4.6" fill="none" opacity=".55"/>'
            '<path d="%s" stroke="#c4a878" stroke-width="1.2" stroke-dasharray="2.4 1.8" fill="none" opacity=".8"/>') % (d, d)
def _field_ground():
    x, y = HSPOT["muster"][0] + .4, HSPOT["muster"][1] - 1.6
    e = '<ellipse cx="%s" cy="%s" rx="9.4" ry="5.6" transform="rotate(-58 %s %s)" ' % (f(x), f(y), f(x), f(y))
    return e + 'fill="#c2b07e" opacity=".75"/>' + e + 'fill="none" stroke="#8a7a52" stroke-width=".5" stroke-dasharray="1.4 1.2"/>'
def _crop(k):
    a, b = [("#b9b25e", "#8f8a3e"), ("#9fb064", "#6f8240"), ("#c9a95a", "#9a7c36")][k % 3]
    g = _gf("M-5 1.6 L1.6 -2.6 L6 -.4 L-.6 3.8 Z", a) + "".join('<path d="M%s %s L%s %s" stroke="%s" stroke-width=".5"/>' % (f(-4 + i * 1.6), f(1.6 + i * .4), f(2.6 + i * 1.6), f(-2.6 + i * .5), b) for i in range(5))
    return g + _ink("M-5 1.6 L1.6 -2.6 L6 -.4 L-.6 3.8 Z", .4)

def _edge_pts(a, b, step):
    n = max(2, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
def _palisade(edges, gate):
    g = ""
    for a, b in edges:
        for i, (x, y) in enumerate(_edge_pts(a, b, 1.55)):
            if gate and abs(x) < 3.6 and y > HAP - .5: continue
            h = 4.6 + (i % 3) * .35
            g += _gf("M%s %s V%s L%s %s L%s %s V%s Z" % (f(x - .75), f(y), f(y - h + 1), f(x), f(y - h), f(x + .75), f(y - h + 1), f(y)), WOODL if i % 2 else WOOD)
        g += _ink("M%s %s L%s %s" % (f(a[0]), f(a[1]), f(b[0]), f(b[1])), .55)
        g += '<path d="M%s %s L%s %s" stroke="#5a4028" stroke-width=".45"/>' % (f(a[0]), f(a[1] - 2.6), f(b[0]), f(b[1] - 2.6))
    if gate:
        g += _ink("M-3.6 %s V%s M3.6 %s V%s" % (f(HAP + .3), f(HAP - 7), f(HAP + .3), f(HAP - 7)), 1.5).replace(SI, "#5a4028") + _ink("M-4.4 %s H4.4" % f(HAP - 6.4), 1.3).replace(SI, "#5a4028")
        g += _gf("M.3 %s L4.6 %s L.3 %s Z" % (f(HAP - 9.4), f(HAP - 8.6), f(HAP - 7.8)), OWNER) + _ink("M0 %s V%s" % (f(HAP - 6.4), f(HAP - 9.6)), .5)
    return g
def _stonewall(edges, gate):
    h, g = 4.4, ""
    for a, b in edges:
        segs = [(a, b)]
        if gate and a[1] > HAP - .5 and b[1] > HAP - .5:
            segs = [(a, (5.4, HAP)), ((-5.4, HAP), b)] if a[0] > b[0] else [(a, (-5.4, HAP)), ((5.4, HAP), b)]
        for p, q in segs:
            band = "M%s %s L%s %s L%s %s L%s %s Z" % (f(p[0]), f(p[1]), f(q[0]), f(q[1]), f(q[0]), f(q[1] - h), f(p[0]), f(p[1] - h))
            col = WL if (gate and (abs(q[1] - p[1]) < .5 or q[0] < p[0] and q[1] < p[1])) else WS   # the front and the lit front-left face
            g += _gf(band, col) + '<path d="M%s %s L%s %s" stroke="#000" stroke-opacity=".13" stroke-width=".5"/>' % (f(p[0]), f(p[1] - 2), f(q[0]), f(q[1] - 2))
            m = "".join("M%s %s v-1.5 h1.3 v1.5 Z" % (f(x - .65), f(y - h)) for i, (x, y) in enumerate(_edge_pts(p, q, 1.5)) if i % 2 == 0)
            g += _gf(m, col) + _ink(m, .4) + _ink(band, .65)
    return g
def _wall_towers(ks): return "".join(_tower(HV[k][0] - 2.3, 4.6, HV[k][1] - 7.2, HV[k][1] + .6, cone=True, win=False) for k in ks)
def _gatehouse():
    y = HAP
    g = _tower(-7.6, 4.2, y - 8.6, y + .6, cone=True, win=False) + _tower(3.4, 4.2, y - 8.6, y + .6, cone=True, win=False)
    g += '<rect x="-3.6" y="%s" width="7.2" height="7.4" fill="%s"/>' % (f(y - 7), WL) + '<rect x="-3.8" y="%s" width="7.6" height="1.4" fill="%s"/>' % (f(y - 8.2), WS)
    g += '<path d="M-2.2 %s V%s Q0 %s 2.2 %s V%s Z" fill="%s"/>' % (f(y + .4), f(y - 2.6), f(y - 5.4), f(y - 2.6), f(y + .4), WD_)
    return g + _ink("M-3.6 %s V%s H3.6 V%s" % (f(y + .4), f(y - 7), f(y + .4)), .6) + _flag(0, y - 8.2, 5)

def _house_spots(tier, cap):
    step = {"Village": 8.4, "Town": 8.0, "City": 7.0, "Metropolis": 6.6}[tier]
    pts = []
    for j in range(10):
        y = -22 + 5.2 * j
        if y > HAP - 5.2 or y < -HAP + 4.6: continue
        for i in range(10):
            x = -28 + step * i + (step / 2 if j % 2 else 0)
            if abs(x) + abs(y) / math.sqrt(3) > HW - 4.6: continue
            if any(((x - ex) / (rx + 3.6)) ** 2 + ((y - ey) / (ry + 1.6)) ** 2 < 1 for ex, ey, rx, ry, co in HKEEP if cap or not co): continue
            pts.append((x, y))
    return pts
def _use(sym, x, y, s): return '<use href="#at-hs-%s" transform="translate(%s %s) scale(%s)"/>' % (sym, f(x), f(y), f(s))
def _houses(tier, cap, seed):
    """[[y, svg], ...]: the tier's houses (and a Village's fields) on the ground no line claims; roofs in the owner's colour
    (currentColor: the page sets the group's color) or a plain one"""
    import random
    rnd = random.Random(7 + seed)
    pts = _house_spots(tier, cap)
    order = list(range(len(pts))); rnd.shuffle(order)
    rank, nh, out = {k: i for i, k in enumerate(order)}, HOUSES_N[tier], []
    plain = "n" if tier == "Village" else "t"
    for i, (x, y) in enumerate(pts):
        jx, jy, own = rnd.uniform(-.9, .9), rnd.uniform(-.6, .6), rnd.random() < .5
        if rank[i] >= nh:
            if tier == "Village" and rank[i] < nh + 7: out.append([round(y - 3, 2), _use("c%d" % (i % 3), x + jx, y + jy, 1)])
            continue
        if tier in ("City", "Metropolis") and rnd.random() < (.55 if tier == "City" else .75): sym = "th" if own else "tt"
        else: sym = ("h" if own else plain) + ("1" if rnd.random() < .5 else "0")
        out.append([round(y + jy, 2), _use(sym, x + jx, y + jy, .5 if tier != "Village" else .48)])
    return out
def _hamlet(seed):
    import random
    rnd = random.Random(11 + seed)
    out = ['<path d="%s" fill="%s"/>' % (_hexpath(HX - 1.2), HGROUND["Hamlet"]),
           '<path d="%s" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 2" opacity=".8"/>' % _hexpath(HW)]
    L = [(-1.2, _use("h1", -5.6, -1.2, .5)), (3.4, _use("n0", 6.4, 3.4, .46)), (11.4, _use("h0", -1.4, 11.4, .44))]
    for i, (x, y) in enumerate([(-18, -14), (-6, -17), (8, -15), (19, -9), (-21, 2), (20, 4), (-15, 14), (13, 16), (2, 21), (-10, -8), (11, -4)]):
        if rnd.random() < .78: L.append((y - 3, _use("c%d" % (i % 3), x + rnd.uniform(-1, 1), y + rnd.uniform(-.8, .8), 1)))
    L.append((-6.4, '<path d="M-14 -6.6 L-2 -9.4 L9 -7.6" fill="none" stroke="#7a5a36" stroke-width=".5" stroke-linecap="round" opacity=".8"/>'))
    L.sort(key=lambda t: t[0])
    return "".join(out) + "".join(v for _, v in L)

def hex_defs():
    """the house and field symbols (ids at-hs-*): h = owner roof, n = thatch, t = tiles; 1 = with a chimney; th / tt townhouses; c0-c2 fields"""
    h = lambda chim, roof: '<g>%s</g>' % _house(0, 0, 1, chim=chim).replace(OWNER, roof)
    g = "".join('<g id="at-hs-%s%d">%s</g>' % (k, c, h(bool(c), roof)) for k, roof in (("h", "currentColor"), ("n", THATCH), ("t", TILE)) for c in (0, 1))
    g += '<g id="at-hs-th">%s</g><g id="at-hs-tt">%s</g>' % (_townhouse().replace(OWNER, "currentColor"), _townhouse().replace(OWNER, TILE))
    return g + "".join('<g id="at-hs-c%d">%s</g>' % (k, _crop(k)) for k in range(3))

def hex_settlement(inf, disp):
    """DATA.atlas.hs. Places are keyed by Infrastructure data key; the page picks each line's highest built piece per place."""
    back, front = [(HV[3], HV[4]), (HV[4], HV[5]), (HV[5], HV[0])], [(HV[0], HV[1]), (HV[1], HV[2]), (HV[2], HV[3])]
    by_name = {disp.get(k, k): k for k in inf}
    keys = {t: by_name.get(n) for t, n in (("wall1", "Wooden Walls"), ("wall2", "Stone Walls"), ("road1", "Dirt Roads"), ("road2", "Stone Roads"), ("bridge", "Bridges"))}
    slot, piece = {}, {}
    for k in inf:
        n = disp.get(k, k)
        if n not in HSLOT: continue
        slot[k] = HSLOT[n]
        if n in HPIECE:
            pc, sc = HPIECE[n]
            x, y = HSPOT["square" if HSLOT[n] == "square" else HSLOT[n]]
            svg = ICUE_PIECES[pc]()
            if pc == "musterfield": svg = '<g transform="translate(%s %s) scale(%s)">%s</g>' % (f(-x / sc), f(-y / sc), f(1 / sc), _field_ground()) + svg
            if pc == "well":   # the Town Square's well and stall stand on the plaza; beside a fountain they step left
                py = HSPOT["plaza"][1]
                piece[k] = [py + 1, _at(svg, .4, py + 1.2, sc), _at(svg, -5.4, py + 1.2, .7)]
            else: piece[k] = [y, _at(svg, x, y, sc)]
    py = HSPOT["plaza"][1]
    fountain = {"solo": [py + 2, _at(_fountain(), 0, py + 2.6, .74)], "bld": [py + 2, _at(_fountain(), 0, py + 2.6, .62)], "side": [py + 2, _at(_fountain(), 6.4, py + 2.4, .58)]}
    for k in inf:   # Dec 20 2026: the plaza's place shows the market line's piece (Crossroads Market, then Market Hall), keyed by data key
        n = disp.get(k, k)
        if n in MARKET_PIECES:
            fn, (a, b, c) = MARKET_PIECES[n]; svg = fn()
            fountain[k] = {"solo": [py + 2, _at(svg, 0, py + 2.6, a)], "bld": [py + 2, _at(svg, 0, py + 2.6, b)], "side": [py + 2, _at(svg, 6.4, py + 2.4, c)]}
    miss = sorted(set(HSLOT) - set(disp.get(k, k) for k in inf))
    if miss and inf: print("  WARN atlas: Settlement places name no printed Infrastructure: " + ", ".join(miss))
    ground = {}
    for t in ("Village", "Town", "City", "Metropolis"):
        g = '<path d="%s" fill="%s"/>' % (_hexpath(HX - 1.2), HGROUND[t])
        if t in ("City", "Metropolis"): g += '<path d="%s" fill="none" stroke="#000" stroke-opacity=".05" stroke-width="9" stroke-dasharray=".8 2.2"/>' % _hexpath(HX - 6)
        ground[t] = g
    return {"ground": ground, "hamlet": [_hamlet(v) for v in range(3)],
            "nowall": '<path d="%s" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 2" opacity=".8"/>' % _hexpath(HW),
            "wall": {"1b": _palisade(back, False), "1f": _palisade(front, True),
                     "2b": _stonewall(back, False) + _wall_towers((4, 5)), "2f": _stonewall(front, True) + _wall_towers((0, 1, 2, 3)) + _gatehouse()},
            "street": {"1": _streets(False), "2": _streets(True)}, "plaza": {"1": _plaza(False), "2": _plaza(True)},
            "centre": {t: [HSPOT["centre"][1], _at(fn(), HSPOT["centre"][0], HSPOT["centre"][1], s)] for t, (fn, s) in HCENTRE.items()},
            "houses": {t: [[_houses(t, cap, v) for v in range(3)] for cap in (0, 1)] for t in HOUSES_N},
            "slot": slot, "piece": piece, "fountain": fountain, "keys": keys, "nofountain": ["Village"]}

# ---------- terrain symbols and filters (defs; ids at-*) ----------
def defs():
    tree0 = ('<g id="at-tree0"><rect x="-0.8" y="2" width="1.6" height="3.4" fill="#3a2a18"/>'
             '<path d="M0 -9 L4.6 -1.5 L2.4 -1.5 L5.6 3 L-5.6 3 L-2.4 -1.5 L-4.6 -1.5 Z" fill="#244a22" stroke="#15270f" stroke-width=".8" stroke-linejoin="round"/>'
             '<path d="M0 -9 L-4.6 -1.5 L-2.4 -1.5 L-5.6 3 L0 3 Z" fill="#355f2c"/></g>')
    tree1 = ('<g id="at-tree1"><rect x="-0.8" y="1.5" width="1.6" height="3.6" fill="#3a2a18"/>'
             '<path d="M-5 0 C-6.5 -4 -3 -8 0 -7.5 C3 -8.5 6.5 -4 5 0 C4.5 3 -4.5 3 -5 0 Z" fill="#3d6c2d" stroke="#18300f" stroke-width=".8"/>'
             '<path d="M-3.5 -1 C-4 -4 -1.5 -6 0.5 -5.5" stroke="#6f9a45" stroke-width="1.1" fill="none"/></g>')
    # Dec 15 2026 (designer: "improve the terrain hexes a bit"): shaded massifs, rounded hills, two grass tufts, flowers, shrubs,
    # Barrens cracks / rocks / pebbles, wetland pools and cattails, a third tree; light from the upper left, shadow sides hatched.
    tree2 = ('<g id="at-tree2"><rect x="-.7" y="3" width="1.4" height="2.6" fill="#3a2a18"/>'
             '<path d="M0 -11 L3.2 -5 L1.8 -5 L4.2 -.6 L2.4 -.6 L5 3.4 L-5 3.4 L-2.4 -.6 L-4.2 -.6 L-1.8 -5 L-3.2 -5 Z" fill="#22461f" stroke="#15270f" stroke-width=".8" stroke-linejoin="round"/>'
             '<path d="M0 -11 L-3.2 -5 L-1.8 -5 L-4.2 -.6 L-2.4 -.6 L-5 3.4 L0 3.4 Z" fill="#33592a"/></g>')
    mount = ('<g id="at-mount"><path d="M-15 8 L-2 -14 L3 -7 L6 -10 L15 8 Z" fill="#e8e2d4"/>'
             '<path d="M-2 -14 L1 -5 L-1 2 L4 8 L15 8 L6 -10 L3 -7 Z" fill="#8a8476"/>'
             '<path d="M5 -4 L8 1 M8 -6.5 L11 -.5 M9.5 2 L12 7 M3.6 3 L5.6 7 M1.6 -6 L3 -2.6" stroke="#4a4237" stroke-width=".6" stroke-linecap="round"/>'
             '<path d="M-6 -5 L-4 -2.6 M-9.5 1 L-7.4 2.8 M-12 5.6 L-10.4 6.6" stroke="#2d261d" stroke-width=".7" stroke-linecap="round"/>'
             '<path d="M-15 8 L-2 -14 L3 -7 L6 -10 L15 8" fill="none" stroke="#2d261d" stroke-width="1.3" stroke-linejoin="round"/>'
             '<path d="M-2 -14 L-5.4 -8.2 L-3.5 -9.1 L-2.3 -7 L-.7 -9.6 Z" fill="#fbf9f4"/><path d="M6 -10 L4.5 -7.4 L5.8 -8 L6.9 -6.7 L7.8 -8.3 Z" fill="#fbf9f4"/></g>')
    mount2 = ('<g id="at-mount2"><path d="M-10 7 L0 -13 L10 7 Z" fill="#e8e2d4"/>'
              '<path d="M0 -13 L-1 -4 L2 2 L0 7 L10 7 Z" fill="#8a8476"/>'
              '<path d="M3 -3 L5 1 M5 -6.5 L7 -2.4 M6 2 L8 6" stroke="#4a4237" stroke-width=".6" stroke-linecap="round"/>'
              '<path d="M-10 7 L0 -13 L10 7" fill="none" stroke="#2d261d" stroke-width="1.2" stroke-linejoin="round"/>'
              '<path d="M0 -13 L-2.8 -7.4 L-1.2 -8.2 L0 -6.4 L1.4 -8 Z" fill="#fbf9f4"/></g>')
    hill = ('<g id="at-hill"><path d="M-13 5 C-10 -7 6 -8 11 5 Z" fill="#c09a5f"/>'
            '<path d="M1 -5.6 C6 -4.4 9.4 -.4 11 5 L2.6 5 C4.4 1 3.6 -2.4 1 -5.6 Z" fill="#9c7a47"/>'
            '<path d="M4.4 -2 L6.2 1.4 M6.8 -.4 L8.2 2.8 M8.8 1.8 L9.8 4.2" stroke="#3a2c1a" stroke-width=".7" stroke-linecap="round"/>'
            '<path d="M-13 5 C-10 -7 6 -8 11 5" fill="none" stroke="#3a2c1a" stroke-width="1.2" stroke-linecap="round"/>'
            '<path d="M-7 -1.6 l-.8 -2.2 M-6 -1.9 l0 -2.6 M-5 -1.7 l.8 -2.2" stroke="#5d5a2e" stroke-width=".7" stroke-linecap="round"/></g>')
    reed = ('<g id="at-reed"><path d="M-2 0 l-2 -6 M0 0 l0 -7 M2 0 l2 -6" stroke="#2c3a1e" stroke-width="1" stroke-linecap="round"/>'
            '<ellipse cx="0" cy="-7.4" rx=".75" ry="1.7" fill="#5a3e22"/></g>')
    tuft = '<g id="at-tuft"><path d="M-1.5 0 l-1.5 -4 M0 0 l0 -5 M1.5 0 l1.5 -4" stroke="#5d5a2e" stroke-width=".9" stroke-linecap="round"/></g>'
    tuft2 = '<g id="at-tuft2"><path d="M-1 0 q-1 -2.5 -2.4 -3.6 M0 0 q0 -3 .6 -4.4 M1 0 q1.2 -2 2.6 -2.8" stroke="#6d6a36" stroke-width=".8" fill="none" stroke-linecap="round"/></g>'
    flower = ('<g id="at-flower"><circle cx="-1.7" cy="0" r=".9" fill="#f1e9d2"/><circle cx="1.3" cy="-.9" r=".8" fill="#e3c35a"/>'
              '<circle cx=".2" cy="1.3" r=".75" fill="#f1e9d2"/><circle cx="2.4" cy="1.2" r=".6" fill="#c98a8a"/></g>')
    bush = ('<g id="at-bush"><ellipse cx="0" cy="1.6" rx="4.4" ry="1.3" fill="#2b2118" opacity=".25"/>'
            '<path d="M-3.6 1 C-4.6 -2 -2 -4 0 -3.2 C2 -4.4 4.6 -2 3.6 1 Z" fill="#5b6e31" stroke="#2c3a1e" stroke-width=".7"/>'
            '<path d="M-2 -1 C-1.8 -2.4 -.6 -2.8 .4 -2.6" stroke="#8a9a52" stroke-width=".8" fill="none" stroke-linecap="round"/></g>')
    rock = ('<g id="at-rock"><ellipse cx=".5" cy="3.2" rx="5.4" ry="1.2" fill="#2b2118" opacity=".2"/>'
            '<path d="M-4.5 3 L-2.5 -1.5 L.5 -3 L4 -.5 L5 3 Z" fill="#b2ab9d"/><path d="M.5 -3 L1.2 1 L5 3 L4 -.5 Z" fill="#857e70"/>'
            '<path d="M-4.5 3 L-2.5 -1.5 L.5 -3 L4 -.5 L5 3 Z" fill="none" stroke="#3a342b" stroke-width=".8" stroke-linejoin="round"/></g>')
    stone = '<g id="at-stone"><path d="M-2.2 1 L-1.2 -1 L1.4 -1.3 L2.4 1 Z" fill="#a39d90" stroke="#3a342b" stroke-width=".6" stroke-linejoin="round"/></g>'
    crack = ('<g id="at-crack"><path d="M-7 -1 L-3 .5 L-1 -1.5 L2.5 .8 L6 -.6 M-1 -1.5 L-.4 -4 M2.5 .8 L3.4 3" stroke="#5c5548" stroke-width=".7" '
             'fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/></g>')
    pool = ('<g id="at-pool"><ellipse rx="6.5" ry="2.4" fill="#5e7f7d"/><ellipse rx="6.5" ry="2.4" fill="none" stroke="#2c3a1e" stroke-width=".6" opacity=".7"/>'
            '<path d="M-3.6 -.6 L.4 -.6" stroke="#b9d0cb" stroke-width=".7" stroke-linecap="round"/></g>')
    shade = ('<radialGradient id="at-paper" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#faf5e6"/><stop offset=".55" stop-color="#efe6cf"/><stop offset="1" stop-color="#d9cba8"/></radialGradient>'
             '<radialGradient id="at-lite"><stop offset="0" stop-color="#f6efd6" stop-opacity=".3"/><stop offset="1" stop-color="#f6efd6" stop-opacity="0"/></radialGradient>'
             '<radialGradient id="at-dark"><stop offset="0" stop-color="#2b2118" stop-opacity=".22"/><stop offset="1" stop-color="#2b2118" stop-opacity="0"/></radialGradient>')
    ripple = '<g id="at-ripple"><path d="M-6 0 q3 -3 6 0 t6 0" stroke="#86a6a8" stroke-width="1" fill="none" opacity=".55"/></g>'
    filt = ('<filter id="at-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.15"/></filter>'
            '<filter id="at-grain"><feTurbulence type="fractalNoise" baseFrequency="2" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .17  0 0 0 0 .13  0 0 0 0 .08  0 0 0 .55 0"/></filter>'
            '<filter id="at-mottle"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .15  0 0 0 0 .12  0 0 0 0 .05  0 0 0 .6 -.12"/></filter>')
    return filt + shade + tree0 + tree1 + tree2 + mount + mount2 + hill + reed + tuft + tuft2 + flower + bush + rock + stone + crack + pool + ripple

FILL = {"plains": ["#a39b63", "#9c9a5e", "#aca267", "#97935a"], "forest": ["#3f6b30", "#36612b", "#47753a"], "hill": ["#a8854f", "#9f7c48"],
        "mountain": ["#aba495", "#a39c8d"], "tundra": ["#d8d4c9", "#cfcabd"], "wetland": ["#6f7e52", "#677a4e"], "water": ["#4c6d73", "#4f7178", "#486a70"]}

def _domain(v):
    u = str(v.get("unlock") or "-")
    if u.strip() in ("", "-"): return "Natural"
    hits = [(u.find(d), d) for d in ("Industry", "Prowess", "Piety", "Cunning") if d in u]
    return min(hits)[1] if hits else "Any"

def build(ns):
    """DATA.atlas: {defs, fill, hold: {key: picture inside the roundel}, mon: {key: 1}, dom: {key: Domain}, emb, weapon, ranged, frame: {Retinue key: svg},
    hs: the Settlements that fill their hex}. Holding pictures are keyed by printed name in atlas_icons; the payload is keyed by data key."""
    nodes = ns.get("NODES", {}) or {}
    disp = dict(ns.get("NAME_DISPLAY", {}) or {})
    hold, mon, dom, missing = {}, {}, {}, []
    for k, v in nodes.items():
        name = disp.get(k, k)
        if name not in PIC: missing.append(name); continue
        d = _domain(v); m = bool(v.get("monument"))
        hold[k] = PIC[name]; dom[k] = d
        if m: mon[k] = 1
    if missing: print("  WARN atlas: no picture for " + ", ".join(sorted(missing)))
    rets = (ns.get("RETINUES") or {})
    frames = {k: frame(disp.get(k, k)) for k in rets} if rets else {}
    # Domain roundel frames, once each (at-f-<Domain><0|1>) with their drop shadow (at-s-...); the page adds the picture
    fr = ""
    for d in ("Industry", "Prowess", "Piety", "Cunning", "Natural", "Any"):
        for m in (0, 1):
            x = _dframe(d, bool(m))   # the roundel's paper is shaded like a pressed disc (at-paper), lit from the upper left
            fr += '<g id="at-f-%s%d">%s</g><g id="at-s-%s%d">%s</g>' % (d, m, x.replace('fill="%s"' % _PA, 'fill="url(#at-paper)"'), d, m, x.replace(_PA, "#000").replace(_GOLD, "#000"))
    gear = [k for t in ("WEAPONS", "RANGED", "SHIELDS", "ARMORS") for k in (ns.get(t) or {}) if isinstance(k, str)]
    pick = lambda tbl: {k: tbl[disp.get(k, k)] for k in gear if disp.get(k, k) in tbl}   # data key -> emblem of its printed name
    weapon, ranged = pick(WEAPON_EMBLEM), pick(RANGED_EMBLEM)
    lost = sorted((set(WEAPON_EMBLEM) | set(RANGED_EMBLEM)) - set(disp.get(k, k) for k in gear))
    if lost: print("  WARN atlas: emblem table names no printed weapon: " + ", ".join(lost))
    try:   # the small symbols (statuses, equipment, the resource strip): atlas_ui_icons.py
        from atlas_ui_icons import build as _ui
        ic = _ui(gear, disp)
    except Exception as e:
        ic = {}; print("  WARN atlas: no UI icons (%s)" % e)
    # Infrastructure: its four lines (each root and what requires it, in tier order) and each piece's picture by printed name
    inf = ns.get("INFRASTRUCTURE") or {}
    kids = {}
    for k, v in inf.items():
        rq = v.get("requirement")
        if rq and rq != "None": kids.setdefault(rq, []).append(k)
    iline = []
    for k, v in inf.items():
        if v.get("requirement") in (None, "None"):
            L, x = [k], k
            while kids.get(x): x = kids[x][0]; L.append(x)
            iline.append(L)
    return {"defs": defs() + fr + hex_defs(), "fill": FILL, "ic": ic, "hold": hold, "mon": mon, "dom": dom, "emb": EMBLEMS, "iline": iline,
            "hs": hex_settlement(inf, disp), "weapon": weapon, "ranged": ranged, "frame": frames, "owner": OWNER, "tent": tent(), "fire": fire()}
