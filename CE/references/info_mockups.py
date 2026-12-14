#!/usr/bin/env python
# info_mockups.py - MOCK-UP (Dec 14 2026): the info-access review's proposals drawn in the board's own look
# (board/board.css, the card pixel icons, the map sprites). Nothing here is wired into the board.
#   python info_mockups.py  ->  info_mockups.html (next to this script)
# Numbers marked "test game" are read from the dev test game (order-test, turn 9, Spring); the rest are labelled examples.
import os, sys, html

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, ".."))
from card_icons import ICONS, PAL
import importlib.util
_spec = importlib.util.spec_from_file_location("renown_sprites", os.path.join(HERE, "..", "sprites.py"))
SPR = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(SPR)
SP = SPR.PALETTES["scene"]
import re
_DATA = open(os.path.join(HERE, "..", "renown_data_d10.py"), encoding="utf8").read()
STREAK = int(re.search(r"^EDICT_STREAK_TURNS\s*=\s*(\d+)", _DATA, re.M).group(1))   # Wealth / Living Saints / Imperium / Duress
IMP_PCT = int(re.search(r"^IMPERIUM_PCT\s*=\s*(\d+)", _DATA, re.M).group(1))

# the board's pixel theme (read from the live board, Dec 14 2026)
THEME = {"--barbg": "#2c3548", "--battle": "#9aa6c0", "--bg": "#0e1220", "--build": "#8aa0ff", "--chip": "#161c28",
         "--craft": "#5ad0e0", "--dim": "#9aa6c0", "--dim2": "#6a7690", "--envoy": "#ff7aa8", "--income": "#7ccf5a",
         "--influence": "#c08ae8", "--ink": "#e6e0d0", "--line": "#3b4660", "--line2": "#56638a", "--order": "#ffd27a",
         "--other": "#8a96b0", "--panel": "#1d2433", "--panel2": "#262f42", "--pill": "0px", "--radius": "0px",
         "--radius-sm": "0px", "--season": "#c8946a", "--sel": "#2c3548", "--topbar": "#0b0e18", "--upkeep": "#ff6a5a"}
PLAYERS = [("The Dread Wake", "#4800f0"), ("Player 2", "#ef5350"), ("AI psycho", "#42a5f5")]


def icon(name, size=24, swap=None):
    """card_icons.py icon as inline SVG (same run-length rects as gen_settlement_board.pixel_icons)."""
    g = ICONS[name].g; H, W = len(g), len(g[0]); out = []
    for y, row in enumerate(g):
        x = 0
        while x < W:
            c = row[x]
            if c == ".": x += 1; continue
            x1 = x
            while x1 + 1 < W and row[x1 + 1] == c: x1 += 1
            col = (swap or {}).get(c, PAL[c])
            out.append(f'<rect x="{x}" y="{y}" width="{x1 - x + 1}" height="1" fill="{col}"/>'); x = x1 + 1
    return f'<svg class="px" viewBox="0 0 {W} {H}" width="{size * W // 24}" height="{size}" shape-rendering="crispEdges" aria-hidden="true">{"".join(out)}</svg>'


def icon_sym(name, sid):
    g = ICONS[name].g; H, W = len(g), len(g[0])
    r = "".join(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{PAL[c]}"/>' for y, row in enumerate(g) for x, c in enumerate(row) if c != ".")
    return f'<symbol id="{sid}" viewBox="0 0 {W} {H}" shape-rendering="crispEdges">{r}</symbol>'


def sym(key, sid, swap=None, ground=True):
    """A map sprite as an SVG <symbol>, as 60_map.js mapSprDefs builds it ('p'/'P' = owner colour)."""
    rows = SPR.SPRITES[key]
    if ground and key.startswith(("map:", "prop:")): rows = rows[:-1]
    w = len(rows[0]); by = {}
    for y, r in enumerate(rows):
        x = 0
        while x < w:
            ch = r[x]; n = 1
            while x + n < w and r[x + n] == ch: n += 1
            if ch not in ".g": by[ch] = by.get(ch, "") + f"M{x} {y}h{n}v1h-{n}z"
            x += n
    TV = {"H": "#7fae55", "S": "#4e7a35", "D": "#2f5024"}
    parts = []
    for ch, d in by.items():
        if key.startswith("prop:") and ch in TV: fill = TV[ch]
        elif ch in "pP": fill = "currentColor"
        else: fill = (swap or {}).get(ch, SP.get(ch, "#f0f"))
        parts.append(f'<path d="{d}" fill="{fill}"/>')
        if ch == "P": parts.append(f'<path d="{d}" fill="#000" fill-opacity=".3"/>')
    return f'<symbol id="{sid}" viewBox="0 0 {w} {len(rows)}" shape-rendering="crispEdges">{"".join(parts)}</symbol>'


GOLD = {"r": "#e9c547", "R": "#c49a2a", "t": "#d8c27a", "T": "#b08a2a", "W": "#c9a64a", "b": "#e9c547", "B": "#c49a2a"}   # Wealth: gilded roofs / stone
FLAME = ["..f...", ".fyf..", ".fyyf.", "fyyyf.", "fFyFf.", ".FFF.."]
FLAME2 = ["...f..", "..fyf.", ".fyyf.", ".fyyyf", ".fFyFf", "..FFF."]


def flame_sym(sid, rows):
    cols = {"f": PAL["f"], "F": PAL["F"], "y": PAL["y"]}; p = []
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in cols: p.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{cols[c]}"/>')
    return f'<symbol id="{sid}" viewBox="0 0 6 6" shape-rendering="crispEdges">{"".join(p)}</symbol>'


def hexpts(cx, cy, r):
    import math
    return " ".join(f"{cx + r * math.cos(math.radians(a)):.1f},{cy + r * math.sin(math.radians(a)):.1f}" for a in range(0, 360, 60))


def map_panel(mode, title, label):
    """Three plains hexes with a Town, a Village and a Hamlet of one owner; mode = now / duress / saints / wealth."""
    own = PLAYERS[1][1]; r = 34
    H = [(60, 52, "map:Town", "T"), (111, 81, "map:Village", "V"), (60, 110, "map:Hamlet", "H")]
    sid = lambda k: f"{mode}-{k}"
    defs = [sym("map:Town", sid("T"), GOLD if mode.startswith("wealth") else None),
            sym("map:Village", sid("V"), GOLD if mode.startswith("wealth") else None),
            sym("map:Hamlet", sid("H"), GOLD if mode.startswith("wealth") else None),
            sym("prop:pine", sid("pine")), sym("prop:tuft_a", sid("tuft"))]
    if mode == "duress": defs += [flame_sym(sid("f1"), FLAME), flame_sym(sid("f2"), FLAME2)]
    if mode == "wealth3": defs.append(icon_sym("gold", sid("coin")))
    defs.append('<radialGradient id="%s"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' % sid("glow"))
    b = []
    for (cx, cy) in [(60, 52), (111, 81), (60, 110), (111, 23), (162, 52), (162, 110), (111, 139)]:
        b.append(f'<polygon points="{hexpts(cx, cy, r)}" fill="#8db84a" stroke="#5f8a3f" stroke-width="1"/>')
    b.append(f'<polygon points="{hexpts(60, 52, r)} " fill="none"/>')
    for (cx, cy) in [(60, 52), (111, 81), (60, 110)]:   # owner wash, as the map draws a realm
        b.append(f'<polygon points="{hexpts(cx, cy, r)}" fill="{own}" fill-opacity=".18" stroke="{own}" stroke-opacity=".7" stroke-width="1.2"/>')
        if mode == "wealth1": b.append(f'<polygon class="mk-gwash" points="{hexpts(cx, cy, r)}" fill="#ffd84a" fill-opacity=".38" stroke="#ffd84a" stroke-width="2"/>')
    for (x, y) in [(150, 40), (165, 98), (98, 128), (118, 10)]: b.append(f'<use href="#{sid("pine")}" x="{x}" y="{y}" width="16" height="16"/>')
    for (x, y) in [(140, 60), (172, 120), (40, 132)]: b.append(f'<use href="#{sid("tuft")}" x="{x}" y="{y}" width="10" height="10"/>')
    for (cx, cy, k, s) in H:
        w = 36 if k == "map:Town" else 30
        if mode == "saints": b.append(f'<circle class="mk-glow" cx="{cx}" cy="{cy - 2}" r="{w * .78:.0f}" fill="url(#{sid("glow")})"/>')
        b.append(f'<ellipse cx="{cx}" cy="{cy + w * .42:.1f}" rx="{w * .38:.1f}" ry="3" fill="{own}" fill-opacity=".9"/>')
        flt = ' style="filter:drop-shadow(0 0 1px #ffd84a) drop-shadow(0 0 3px #ffd84a) drop-shadow(0 0 6px #ffb300)"' if mode == "wealth2" else ""
        b.append(f'<use href="#{sid(s)}" x="{cx - w / 2:.1f}" y="{cy - w * .55:.1f}" width="{w}" height="{w * 23 / 24:.1f}" color="{own}"{flt}/>')
        if mode == "wealth3": b.append(f'<g class="mk-bob"><use href="#{sid("coin")}" x="{cx - 6}" y="{cy - w * .55 - 15:.1f}" width="12" height="12"/></g>')
        if mode == "duress":
            for i, (dx, dy) in enumerate([(-8, -10), (5, -13), (-1, -4)] if k == "map:Town" else [(-6, -6), (4, -9)]):
                fx, fy = cx + dx, cy + dy
                b.append(f'<g class="mk-fire" style="animation-delay:-{i * .17:.2f}s"><use class="fa" href="#{sid("f1")}" x="{fx}" y="{fy}" width="8" height="8"/><use class="fb" href="#{sid("f2")}" x="{fx}" y="{fy}" width="8" height="8"/></g>')
            b.append(f'<g class="mk-smoke"><circle cx="{cx + 2}" cy="{cy - 20}" r="3" fill="#6a6058" fill-opacity=".55"/><circle cx="{cx + 5}" cy="{cy - 26}" r="4" fill="#6a6058" fill-opacity=".35"/></g>')
        if mode == "saints":
            b.append(f'<g class="mk-rays" stroke="#fff6c8" stroke-width="1" stroke-opacity=".7"><line x1="{cx}" y1="{cy - w * .55 - 3:.0f}" x2="{cx}" y2="{cy - w * .55 - 9:.0f}"/><line x1="{cx - 6}" y1="{cy - w * .55 - 1:.0f}" x2="{cx - 10}" y2="{cy - w * .55 - 6:.0f}"/><line x1="{cx + 6}" y1="{cy - w * .55 - 1:.0f}" x2="{cx + 10}" y2="{cy - w * .55 - 6:.0f}"/></g>')
        if mode.startswith("wealth"):
            for i, (dx, dy) in enumerate([(-9, -8), (8, -3)] + ([(-2, -14), (11, -11)] if mode == "wealth1" else [])):
                gx, gy = cx + dx, cy + dy
                b.append(f'<g class="mk-glint" style="animation-delay:-{i * .7 + (cx % 3) * .3:.2f}s"><rect x="{gx - .5}" y="{gy - 3}" width="1" height="7" fill="#fff4c8"/><rect x="{gx - 3}" y="{gy - .5}" width="7" height="1" fill="#fff4c8"/><rect x="{gx - .5}" y="{gy - .5}" width="1" height="1" fill="#ffffff"/></g>')
    lab = f'<div class="mk-hov">{label}</div>' if label else ""
    return (f'<figure class="mk-map"><figcaption>{title}</figcaption><div class="mk-mwrap"><svg viewBox="22 -12 178 186" width="300" height="313">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>{lab}</div></figure>')


def fmt(v, sign=True):
    s = f"{abs(v):,}"
    return ("+" if v > 0 else "−" if v < 0 else "") + s if sign else s


# ---------------------------------------------------------------- the HUD (test game: The Dread Wake, turn 9, Spring)
TS = ('<div class="tstrip"><span class="ts-i"><span class="note">Turn</span> <b>9</b> <span class="note">(Year 1559)</span> <b>Age of Plenty</b></span>'
      '<span class="ts-i"><b class="ts-sea"><span>Spring</span></b></span><span class="ts-i"><span class="note">Season</span> <b>9</b> <b class="ts-era">Ascension</b></span>'
      '<span class="ts-i"><span class="note">Host</span> <b>AI psycho</b></span><span class="ts-i ts-ph"><b>Court Phase</b></span></div>')


def hc(col, ico, label, val, title="", cls="", extra=""):
    return (f'<div class="hc {cls}" style="--hcol:var({col})" title="{html.escape(title)}"><span class="hi">{ico}</span>'
            f'<span class="hl">{label}</span><span class="hv">{val}</span>{extra}</div>')


def dom_cell():
    D = [("Industry", "Ind", 3, 2, "st1"), ("Prowess", "Pro", 4, 2, "st1"), ("Cunning", "Cun", 1, 1, "st0"), ("Piety", "Pie", 6, 3, "st2")]
    inner = "".join(f'<span class="{c}"><span class="hi">{icon(d)}</span><em>{a}</em>{v}<sup>{au}</sup></span>' for d, a, v, au, c in D)
    return f'<div class="hc wide" style="--hcol:var(--build)"><span class="hl">Domains</span><span class="hv hdom">{inner}</span></div>'


ROW1 = [hc("--order", icon("gold"), "Gold", '2,300 <small>±0</small>'), hc("--influence", icon("influence"), "Influence", "2"),
        hc("--envoy", icon("edict"), "Edicts", '1<span class="hapx"><i>W2</i><i>P1</i></span>'),
        hc("--income", icon("public_order"), "Public Order", '-1 <small>Neutral</small> <small class="up">F1</small><small class="dn">D0</small>', cls="wide")]
CRAFT = hc("--craft", icon("craft"), "Craft", "5")
ROW2 = [dom_cell(), hc("--battle", icon("army"), "Armies", "2/3"), hc("--season", icon("settlement"), "Settlements", "1/2 <small>W5/5</small>"),
        hc("--order", icon("renown"), "Renown", "0")]

# each Season's gold for The Dread Wake (goldBreak / Season strip, test game)
SEAS = [("Spring", "spring", 0, []), ("Summer", "summer", 4000, [("Furnace", 1000), ("Apiary", 1000), ("Forestry", 1000), ("Saddlery", 1000)]),
        ("Fall", "fall", 5500, [("Fall", 5500)]),
        ("Winter", "winter", 2500, [("Winter tax", 4000), ("Holdings ×3 (Winter)", -1500), ("Armies ×2 (Winter)", -2000), ("Supply ±X", 2000)])]
CUR = "Spring"


def season_cells(compact=False):
    out = []; names = [s[0] for s in SEAS]; nxt = names[(names.index(CUR) + 1) % 4]
    for n, ic, v, lines in SEAS:
        bill = sum(x for k, x in lines if k != "Winter tax") if n == "Winter" else 0   # Holdings + Armies + Supply ±X
        tip = n + ": " + fmt(v) + " gold" + "".join(f"\n  {k} {fmt(x)}" for k, x in lines)
        tag = ' <small class="mk-now">now</small>' if n == CUR else ' <small class="mk-next">next</small>' if n == nxt else ""
        colr = "var(--upkeep)" if v < 0 else "var(--income)" if v > 0 else "var(--dim)"
        val = f'<b style="color:{colr}">{fmt(v)}</b>' + ("" if compact else tag) + (f' <small class="dn">bill {fmt(bill)}</small>' if bill and not compact else "")
        out.append(hc("--season", icon(ic), n, val, tip, cls="mk-sea" + (" mk-cur" if n == CUR else "") + (" mk-nx" if n == nxt else "")))
    return out


YEAR = sum(s[2] for s in SEAS)


def hud(rows):
    return '<div class="mf-ribbon mk-rib">' + TS + "".join('<div class="hud"><div class="hrow">' + "".join(r) + "</div></div>" for r in rows) + "</div>"


def gold_pop():
    n, ic, v, lines = SEAS[3]
    rows = "".join(f'<div class="hp-r"><span>{html.escape(k)}</span><span class="{"neg" if x < 0 else "pos"}">{fmt(x)}</span></div>' for k, x in lines)
    return (f'<div class="hudpop mk-pop"><div class="hp-h"><b>{icon("winter", 18)} Winter</b> <span class="note">The Dread Wake</span> <a href="#">go ▸</a></div>'
            f'<div class="hp-body">{rows}<div class="hp-r tot"><span>Net</span><span class="pos">{fmt(v)}</span></div></div></div>')


A = hud([ROW1 + [CRAFT], ROW2, season_cells() + [hc("--order", icon("gold"), "Year", f'<b style="color:var(--income)">{fmt(YEAR)}</b>', "The four Seasons together"),
                                                hc("--craft", icon("extort"), "Extort", '0 <small>in 0 · out 0</small>', "Extort this Empire Phase (Extort card)")]])
B = hud([ROW1, ROW2, season_cells() + [hc("--order", icon("gold"), "Year", f'<b style="color:var(--income)">{fmt(YEAR)}</b>'), CRAFT,
                                         hc("--craft", icon("extort"), "Extort", '0 <small>in 0 · out 0</small>')]])
C = hud([ROW1 + [CRAFT, hc("--craft", icon("extort"), "Extort", "0")], ROW2 + ['<div class="hc mk-strip" style="--hcol:var(--season)"><span class="hl">Seasons</span><span class="hv">' +
         "".join(f'<span class="mk-s{" mk-cur" if n == CUR else ""}" title="{n}">{icon(ic, 18)}<b style="color:{"var(--income)" if v > 0 else "var(--dim)"}">{fmt(v)}</b></span>' for n, ic, v, _ in SEAS) +
         f'<span class="mk-s"><em>yr</em><b style="color:var(--income)">{fmt(YEAR)}</b></span></span></div>']])

# ---------------------------------------------------------------- Players table (test game; relations = example)
PT = [("1", "The Dread Wake", "#4800f0", "2,300", 13500, -1500, "2<span class=\"note\">/3</span>", "1", "-1", "2<span class=\"note\">/3</span>", "1<span class=\"note\">/2</span>", "0", (3, 4, 1, 6), ("st1", "st1", "st0", "st2"), '<span class="tb-b">you</span>', ""),
      ("2", "Player 2", "#ef5350", "8,500", 15000, -4000, "0<span class=\"note\">/0</span>", "1", "-10", "2<span class=\"note\">/3</span>", "2<span class=\"note\">/2</span>", "0", (3, 9, 1, 1), ("st1", "st2", "st0", "st0"), "", "war"),
      ("3", "AI psycho", "#42a5f5", "700", 7000, -6500, "0<span class=\"note\">/2</span>", "1", "-10", "1<span class=\"note\">/3</span>", "2<span class=\"note\">/2</span>", "0", (3, 4, 6, 1), ("st1", "st1", "st2", "st0"), '<span class="tb-b h">♔ Host</span>', "treaty")]
REL = {"war": '<span class="mk-rel war" title="At War with you">⚔ War</span>', "treaty": '<span class="mk-rel tr" title="Trade Agreement · Non-Aggression Pact">⇄ Trade · NAP</span>',
       "ally": '<span class="mk-rel al" title="Military Alliance">⛨ Ally</span>', "vassal": '<span class="mk-rel va" title="Your Vassal">♛ Vassal</span>'}


def ptable():
    dc = [("Ind", "#4a7fc0"), ("Pro", "#c0463d"), ("Cun", "#8d8d9c"), ("Pie", "#d4b23a")]
    h = ('<table class="dtable rtable"><thead><tr><th>#</th><th>Player</th><th>Gold</th><th class="mk-new" title="Gold in over the four Seasons">Yield / yr</th>'
         '<th class="mk-new" title="Bills over the four Seasons (Holdings, Infrastructure, Armies, Supply)">Spend / yr</th><th>Infl</th><th>Edicts</th><th>PO</th><th>Armies</th><th>Setts</th><th>Renown</th>' +
         "".join(f'<th class="rt-dh" style="--dc:{c}">{a}</th>' for a, c in dc) + "</tr></thead><tbody>")
    for (i, n, col, g, y, sp, inf, ed, po, ar, se, rn, D, st, tag, rel) in PT:
        h += (f'<tr class="rt-row{" me" if i == "1" else ""}"><td class="num">{i}</td><td class="rt-p"><span class="mk-tok" style="background:{col}"></span>{n} {tag}{REL.get(rel, "")}</td>'
              f'<td class="num">{g}</td><td class="num mk-new"><span class="pos">{fmt(y)}</span></td><td class="num mk-new"><span class="{"neg" if sp else "note"}">{fmt(sp) if sp else "0"}</span></td>'
              f'<td class="num">{inf}</td><td class="num">{ed}</td><td class="num">{po}</td><td class="num">{ar}</td><td class="num">{se}</td><td class="num">{rn}</td>' +
              "".join(f'<td class="num rt-d {s}">{v}</td>' for v, s in zip(D, st)) + "</tr>")
    return h + "</tbody></table>"


# ---------------------------------------------------------------- Season plate: Imperium tracker + Realm Timers (examples)
SIDES = [("The Dread Wake + AI psycho", ["#4800f0", "#42a5f5"], 46, 2), ("Player 2", ["#ef5350"], 31, 0), ("Player 4", ["#7ccf5a"], 9, 0)]
OPEN = 100 - sum(s[2] for s in SIDES)   # contested or held by no one


def tug_all():
    """every side's uncontested land, largest first, against the over-50% line; the rest is contested / no one's."""
    seg = "".join(f'<i class="mk-ts" style="width:{pc}%;background:linear-gradient(90deg,{cs[0]},{cs[-1]})" title="{n}: {pc}%"><b>{pc}%</b></i>' for n, cs, pc, k in SIDES)
    seg += f'<i class="mk-ts mk-open" style="width:{OPEN}%" title="contested or no one\'s: {OPEN}%"><b>{OPEN}%</b></i>'
    leg = "".join(f'<span><i style="background:{cs[0]}"></i>{n} <b>{pc}%</b>' + (f' <em class="mk-pips">' + "".join(f'<u class="{"on" if j < k else ""}"></u>' for j in range(STREAK)) + '</em>' if pc * 2 > 0 and k else "") + '</span>' for n, cs, pc, k in SIDES)
    return (f'<div class="mk-imp"><div class="mk-imph"><b>Imperium</b><span class="note">uncontested land, by side</span></div>'
            f'<div class="mk-tug">{seg}<b class="mk-line" style="left:{IMP_PCT}%"></b></div>'
            f'<div class="mk-tleg">{leg}<span><i class="mk-open"></i>contested / no one <b>{OPEN}%</b></span></div></div>')


def tug_rope():
    """leader against everyone else: the knot crosses the middle when the leading side holds over half."""
    lead = SIDES[0]; rest = 100 - lead[2]; knot = lead[2]
    flags = "".join(f'<i style="background:{c}"></i>' for c in lead[1])
    others = "".join(f'<i style="background:{s[1][0]}" title="{s[0]} {s[2]}%"></i>' for s in SIDES[1:])
    return (f'<div class="mk-imp"><div class="mk-imph"><b>Imperium</b><span class="note">the leading side against the rest</span></div>'
            f'<div class="mk-rope"><span class="mk-fl">{flags}</span><div class="mk-rp"><i class="mk-rl" style="width:{knot}%"></i><b class="mk-knot" style="left:{knot}%"></b><b class="mk-line" style="left:{IMP_PCT}%"></b></div><span class="mk-fl">{others}</span></div>'
            f'<div class="mk-impf"><span><b>{lead[0]}</b> {lead[2]}%</span><span class="mk-pips">' + "".join(f'<u class="{"on" if j < lead[3] else ""}"></u>' for j in range(STREAK)) + f' {lead[3]}/{STREAK}</span><span>rest {rest}%</span></div></div>')


def plate():
    return ('<div class="mfp mk-plate"><div class="mk-ph">PHASE</div><div class="mk-pbody">'
            '<div class="note" style="text-align:center">Turn 9 · Spring · Ascension</div><div class="mk-big">Court Phase</div>'
            '<div class="note" style="text-align:center">♔ Host: AI psycho</div>'
            '<div class="mk-imp"><div class="mk-imph"><b>Imperium</b><span class="note">Alliance: The Dread Wake + AI psycho</span></div>'
            f'<div class="mk-bar"><i style="width:46%;background:#4800f0"></i><i style="width:0%"></i><b style="left:{IMP_PCT}%"></b></div>'
            f'<div class="mk-impf"><span>land <b>46%</b> of the Realm · needs <b>over {IMP_PCT}%</b></span><span class="mk-pips" title="uncontested turns">'
            + "".join(f'<i class="{"on" if k < 2 else ""}"></i>' for k in range(STREAK)) + f' <b>2/{STREAK}</b></span></div>'
            '<div class="mk-impo note">Leader on another side: Player 2 · 31%</div></div>'
            '<div class="mk-tim"><span>' + icon("siege_timer", 18) + ' 1 Siege</span><span>' + icon("build_timer", 18) + ' 2 Builds</span><span>' + icon("timer", 18) + f' Duress 2/{STREAK} on Player 2</span><a href="#">Timers ▸</a></div>'
            '</div></div>')


CSS_MK = """
body{padding:22px 28px 60px;max-width:1500px}
h1{font-size:24px;margin:0 0 2px} h2{font-size:18px;margin:34px 0 4px;border-bottom:1px solid var(--line);padding-bottom:4px}
.lead{color:var(--dim);max-width:1000px;margin:2px 0 12px}
.mk-row{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}
.mk-cap{font-size:12.5px;color:var(--dim);max-width:560px;margin:6px 0 0}.mk-cap b{color:var(--ink)}
.mk-tag{display:inline-block;font:600 10px var(--mono);letter-spacing:.08em;text-transform:uppercase;padding:1px 6px;border:1px solid var(--line2);color:var(--dim);margin-right:6px}
.mk-tag.rec{border-color:var(--income);color:var(--income)}
.mk-rib{position:static!important;max-width:none!important;display:inline-flex;width:max-content}
.mk-rib .hrow{display:flex!important;flex-wrap:nowrap;overflow:visible}.mk-rib .hc{min-width:0!important}
.mk-rib .hc{flex-direction:row;align-items:center;gap:5px;padding:2px 10px 2px 8px}.mk-rib .hc .hl{display:none}.mk-rib .hc .hi{display:inline-flex}
.mk-rib .hud .hc em{display:none}
.mk-sea.mk-cur{background:color-mix(in srgb,var(--season) 22%,transparent);outline:1px solid var(--season)}
.mk-sea.mk-nx{background:color-mix(in srgb,var(--season) 9%,transparent)}
.hc .hv small.mk-now{color:var(--season);font-weight:700}.hc .hv small.mk-next{color:var(--dim)}
.mk-pop{position:static!important;display:block;width:300px;margin-top:8px}
.mk-strip .hv{display:flex;gap:10px;align-items:center}.mk-s{display:inline-flex;align-items:center;gap:3px;padding:0 3px}.mk-s.mk-cur{outline:1px solid var(--season)}
.mk-s em{display:inline!important;font:500 9px var(--mono);color:var(--dim);font-style:normal}
.mk-tbl{background:var(--panel);border:1px solid var(--line2);padding:6px 8px;display:inline-block}
.rtable th.mk-new,.rtable td.mk-new{background:color-mix(in srgb,var(--order) 9%,transparent)}
.mk-tok{display:inline-block;width:10px;height:10px;margin-right:6px;vertical-align:-1px}
.mk-rel{display:inline-block;font:600 10.5px var(--mono);padding:0 5px;margin-left:6px;border:1px solid}
.mk-rel.war{color:var(--upkeep);border-color:var(--upkeep)}.mk-rel.tr{color:var(--craft);border-color:var(--craft)}
.mk-rel.al{color:var(--income);border-color:var(--income)}.mk-rel.va{color:var(--order);border-color:var(--order)}
.mk-map{margin:0;background:var(--panel);border:1px solid var(--line2);padding:6px 8px 8px}
.mk-map figcaption{font-weight:600;margin-bottom:4px}
.mk-mwrap{position:relative}.mk-mwrap svg{display:block;image-rendering:pixelated;background:#5f8a3f}
.mk-hov{position:absolute;left:8px;bottom:8px;background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line2);padding:3px 8px;font-size:12px;max-width:270px}
@keyframes mkfa{0%,49%{opacity:1}50%,100%{opacity:0}} @keyframes mkfb{0%,49%{opacity:0}50%,100%{opacity:1}}
.mk-fire .fa{animation:mkfa .36s steps(1) infinite}.mk-fire .fb{animation:mkfb .36s steps(1) infinite}
.mk-fire{animation:none}
@keyframes mksm{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-8px);opacity:0}}
.mk-smoke{animation:mksm 1.6s linear infinite}
@keyframes mkgl{0%,100%{opacity:.55}50%{opacity:1}} .mk-glow{animation:mkgl 2.4s ease-in-out infinite}
@keyframes mkry{0%,100%{opacity:.25}50%{opacity:.9}} .mk-rays{animation:mkry 2.4s ease-in-out infinite}
@keyframes mkgt{0%,70%,100%{opacity:0;transform:scale(.4)}80%{opacity:1;transform:scale(1)}} .mk-glint{animation:mkgt 2.2s linear infinite;transform-box:fill-box;transform-origin:center}
.mk-plate{position:static;width:400px;background:var(--panel);border:1px solid var(--line2)}
.mk-ph{font:600 11px var(--mono);letter-spacing:.1em;color:var(--dim);padding:6px 10px;border-bottom:1px solid var(--line)}
.mk-pbody{padding:8px 12px 10px}.mk-big{font-size:22px;text-align:center;font-weight:600}
.mk-imp{margin-top:10px;border:1px solid var(--line2);padding:6px 8px;background:var(--panel2)}
.mk-imph{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.mk-bar{position:relative;height:8px;background:var(--barbg);margin:6px 0 4px}.mk-bar i{position:absolute;left:0;top:0;bottom:0}.mk-bar b{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink)}
.mk-impf{display:flex;justify-content:space-between;font-size:12px;gap:6px}.mk-pips i{display:inline-block;width:9px;height:9px;border:1px solid var(--order);margin-left:2px}.mk-pips i.on{background:var(--order)}
.mk-impo{margin-top:2px}
.mk-tug{position:relative;display:flex;height:22px;background:var(--barbg);margin:8px 0 6px;border:1px solid var(--line2)}
.mk-ts{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-right:2px solid var(--bg)}
.mk-ts b{font:700 11px var(--mono);color:#fff;text-shadow:0 1px 0 #000}.mk-ts.mk-open{background:repeating-linear-gradient(45deg,#3b4660 0 4px,#2c3548 4px 8px);flex:1 1 auto}
.mk-line{position:absolute;top:-5px;bottom:-5px;width:2px;background:#fff;box-shadow:0 0 0 1px #000}
.mk-tleg{display:flex;flex-direction:column;gap:2px;font-size:12px}.mk-tleg span{display:flex;align-items:center;gap:6px}.mk-tleg i{display:inline-block;width:10px;height:10px}
.mk-tleg i.mk-open{background:repeating-linear-gradient(45deg,#56638a 0 2px,#2c3548 2px 4px)}
.mk-pips u{display:inline-block;width:8px;height:8px;border:1px solid var(--order);margin-left:2px;text-decoration:none}.mk-pips u.on{background:var(--order)}
.mk-rope{display:flex;align-items:center;gap:6px;margin:10px 0 6px}.mk-fl{display:flex;gap:2px}.mk-fl i{display:inline-block;width:8px;height:16px}
.mk-rp{position:relative;flex:1;height:6px;background:repeating-linear-gradient(90deg,#c8a06a 0 5px,#8a6a3a 5px 10px)}
.mk-rl{position:absolute;left:0;top:0;bottom:0;background:repeating-linear-gradient(90deg,#4800f0 0 5px,#2a0a90 5px 10px)}
.mk-knot{position:absolute;top:-6px;width:14px;height:18px;margin-left:-7px;background:#ef5350;border:2px solid #000}
@keyframes mkbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}} .mk-bob{animation:mkbob 1.6s ease-in-out infinite}
@keyframes mkgw{0%,100%{fill-opacity:.28}50%{fill-opacity:.45}} .mk-gwash{animation:mkgw 2.4s ease-in-out infinite}
.mk-tim{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:12px;align-items:center}.mk-tim span{display:inline-flex;gap:4px;align-items:center}.mk-tim a{margin-left:auto}
a{color:var(--build)}
"""


def page():
    root = "".join(f"{k}:{v};" for k, v in THEME.items())
    css = open(os.path.join(HERE, "board", "board.css"), encoding="utf8").read()
    S = []
    S.append('<h1>Information on screen — mock-ups</h1><p class="lead">From the info-access review (INFO_ACCESS_REVIEW_DEC13.md). Drawn with the board\'s own CSS, card icons and map sprites; '
             'nothing here is wired into the board. Numbers come from the dev test game (The Dread Wake, turn 9, Spring) unless marked <b>example</b>.</p>')
    S.append('<h2>1 · Each Season\'s gold on the HUD, under its tree</h2><p class="lead">Closes the biggest gap: next Season\'s and the year\'s income are read in 71% of AI decisions and now sit on the Empire tab.</p>')
    S.append(f'<div class="mk-row"><div><span class="mk-tag rec">recommended</span><b>A · Third row: four Seasons + Year + Extort</b><br>{A}'
             '<p class="mk-cap">Current Season outlined, next one tinted. Winter shows its bill. Hover a Season for its lines (right). '
             'Craft stays in row 1, so the new row is only gold. Extort shows what you collect and pay this Empire Phase (none in this game yet).</p></div>'
             f'<div>{gold_pop()}<p class="mk-cap">Hover / click a Season: the same lines as the Gold popup, for that Season.</p></div></div>')
    S.append(f'<div class="mk-row" style="margin-top:18px"><div><span class="mk-tag">option</span><b>B · Craft moves down beside Extort</b><br>{B}'
             '<p class="mk-cap">Reads as "money row": Seasons, Year, Craft, Extort. Row 1 gets shorter.</p></div>'
             f'<div><span class="mk-tag">option</span><b>C · Compact: Seasons as a strip in row 2</b><br>{C}'
             '<p class="mk-cap">No new row; smaller numbers. Loses the Winter bill and the now/next labels.</p></div></div>')
    S.append('<h2>2 · Players table: Yield and Spend over the year, relations on the row</h2>'
             '<p class="lead">Rival yearly income is read in 57% of Cunning decisions and is only on each rival\'s Empire tab. Relations (69%) are behind the row hover card.</p>')
    S.append(f'<div class="mk-row"><div><div class="mk-tbl">{ptable()}</div><p class="mk-cap"><span class="mk-tag rec">recommended</span>'
             '<b>Yield / yr</b> and <b>Spend / yr</b> after Gold (tinted here only to show what is new). Tooltip: this Season\'s figures. '
             'Relation chips are <b>example</b> relations, seen from your seat: War, Trade / NAP, Ally, Vassal. Yield / Spend are the test game\'s figures over the four Seasons, with the Public Order band\'s Winter Upkeep (Impoverished +4,000 for Player 2 and AI psycho) counted in Spend.</p></div></div>')
    S.append('<h2>3 · Edicts in progress, on the map</h2><p class="lead">Each Edict here runs for '
             f'{STREAK} consecutive turns. The effect sits on every Settlement of the player concerned; the hover names the Timer and who is behind it. All <b>example</b> states.</p>')
    S.append('<div class="mk-row">' + map_panel("now", "As now", "") +
             map_panel("duress", "Duress — the target's Settlements burn", f"<b>Duress 2/{STREAK}</b> on Player 2 · applied by <b>The Dread Wake</b>") +
             map_panel("saints", "Living Saints — holy glow", f"<b>Living Saints 3/{STREAK}</b> · Player 2 holds Public Order at the top") +
             map_panel("wealth", "Wealth — gilded roofs and a glint", f"<b>Wealth 4/{STREAK}</b> · Player 2 holds the Wealth gold") + "</div>")
    S.append('<p class="mk-cap" style="max-width:1100px">Fire flickers on two frames; the glow pulses slowly; glints come and go. '
             'Gilding recolours roofs and stone to gold, which still reads when zoomed out. Duress is the only one that names a second player, because "who is applying it" is the piece no screen shows today.</p>')
    S.append('<h2>4 · Imperium tracker and Realm Timers on the Phase panel</h2><p class="lead">Imperium is a side\'s race, so it sits with the rest of the Realm\'s state. '
             'Realm Timers are read in every Spend-Domain-point decision; a count with a link saves opening the log.</p>')
    S.append(f'<div class="mk-row"><div>{plate()}<p class="mk-cap"><b>example</b> values. The bar is the side\'s land against the {IMP_PCT}% line; pips are the uncontested turns out of {STREAK}. '
             'The leading other side shows underneath. Timers: one chip per kind, then "Timers ▸" opens the log.</p></div></div>')
    S.append('<h2>5 · Revisions (Dec 14): Imperium as a tug of war, louder Wealth</h2><p class="lead">All <b>example</b> states. Pick one of each.</p>')
    S.append('<div class="mk-row"><div class="mfp mk-plate"><div class="mk-ph">IMPERIUM · A · every side</div><div class="mk-pbody">' + tug_all() + '</div></div>'
             '<div class="mfp mk-plate"><div class="mk-ph">IMPERIUM · B · leader against the rest</div><div class="mk-pbody">' + tug_rope() + '</div></div></div>')
    S.append(f'<p class="mk-cap" style="max-width:1100px"><b>A</b> shows every side\'s share of the land it holds uncontested, largest first, then the contested / unclaimed remainder; the white line is the {IMP_PCT}% mark and pips show a side\'s run of turns over it. '
             '<b>B</b> is a literal tug of war: the leading side pulls left, everyone else right, and the knot crosses the line when the leader holds over half.</p>')
    S.append('<div class="mk-row" style="margin-top:14px">' + map_panel("wealth", "Wealth · as mocked before", "") +
             map_panel("wealth1", "W1 · gold wash on the holder's land", "") + map_panel("wealth2", "W2 · gilded and glowing", "") +
             map_panel("wealth3", "W3 · a gold coin over each Settlement", "") + "</div>")
    S.append('<p class="mk-cap" style="max-width:1100px">All three keep the gilded roofs (Hamlets now gild too). W1 tints the holder\'s Settlement hexes gold, so it reads at any zoom; W2 adds a gold halo to every Settlement; W3 floats the Gold coin icon over each one, gently bobbing. Any of them can be combined.</p>')
    return (f'<!DOCTYPE html><html lang="en" data-look="pixel"><head><meta charset="utf-8"><title>Info mock-ups</title>'
            f'<style>{css}\n:root[data-look="pixel"]{{{root}}}\n{CSS_MK}</style></head>'
            f'<body class="mf-on" data-view="table">{"".join(S)}</body></html>')


if __name__ == "__main__":
    out = os.path.join(HERE, "info_mockups.html")
    open(out, "w", encoding="utf8").write(page()); print("wrote", out)
