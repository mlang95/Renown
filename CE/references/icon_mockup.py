#!/usr/bin/env python
# icon_mockup.py - MOCK-UP (Dec 5 2026): pixel icons for card text ("Gold +1000" -> 1000 + coin), Domain crests with
# Standing pips, option rows still to pick from, and a Monument track card + Tactic card rendered with the icons.
# Icons are 24 x 24 pixel art (36 x 24 for framed landscapes), drawn 1:1 at the 24 px inline size on cards.
# The icons themselves live in card_icons.py (also used by track_cards.py).
# Usage (from references/, PYTHONPATH = CE): python icon_mockup.py ../renown_data_d10.py icon_mockup.html [sheet.png]
#   sheet.png (optional) = contact sheet of every icon at 4x, for quick checks.
import importlib.util, math, re, sys, html
from card_icons import ICONS, PAL, STAND, DOMS, runs, set_standing

spec = importlib.util.spec_from_file_location("rd", sys.argv[1]); D = importlib.util.module_from_spec(spec); spec.loader.exec_module(D); set_standing(getattr(D, 'STANDING_RANK', None))
OUT = sys.argv[2]


IN = 24   # inline icon size on cards: the 24 x 24 pixel grid at 1:1

def svg(name, px=16, title=None):
    g = ICONS[name].g; H, W = len(g), len(g[0]); rects = []
    for y, row in enumerate(g):
        x = 0
        while x < W:
            c = row[x]
            if c == ".": x += 1; continue
            x1 = x
            while x1 + 1 < W and row[x1 + 1] == c: x1 += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{x1 - x + 1}" height="1" fill="{PAL[c]}"/>'); x = x1 + 1
    t = f"<title>{html.escape(title or name)}</title>" if title is not False else ""
    return (f'<svg class="ic" width="{px * W // H}" height="{px}" viewBox="0 0 {W} {H}" shape-rendering="crispEdges">{t}{"".join(rects)}</svg>')


def pips(n):   # one column up to 3, a 2 x 2 square for 4 (as card_icons.pdf_pips)
    return f'<span class="pips{" sq" if n > 3 else ""}">' + '<i class="pip"></i>' * n + "</span>"
    d = '<svg class="pip" width="7" height="7" viewBox="0 0 7 7" shape-rendering="crispEdges"><path d="M3 0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1z" fill="#2a1a10"/><path d="M3 1h1v1h1v1h1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h1v-1h1z" fill="#ffd84a"/></svg>'
    return '<span class="pips">' + d * n + "</span>"


def num(v, good):
    cls = "" if good is None else (" good" if good else " bad")
    return f'<b class="n{cls}">{html.escape(v)}</b>'

def iconify(t, seasons=""):
    out = []
    for tk in runs(t, seasons):
        k = tk[0]
        if k == "t": out.append(html.escape(tk[1]))
        elif k == "br": out.append("<br>")
        elif k == "n": out.append(num(tk[1], tk[2]))
        elif k == "i": out.append(svg(tk[1], IN, title=tk[2]) + ("&#8201;" if tk[2].startswith("In ") else ""))
        elif k == "req": out.append('<span class="req">' + svg(tk[1], IN, f"{ {v: k for k, v in STAND.items()}[tk[2]]} {tk[1]}") + pips(tk[2]) + "</span>")
    return "".join(out).replace("&#8201; ", "&#8201;")

def plain(t): return html.escape(t).replace("; ", "<br>")


# ---------------------------------------------------------------- cards
LINES = next(v for k, v in vars(D).items() if isinstance(v, dict) and "l_watch" in v)
def line_with(mon): return next(v["members"] for v in LINES.values() if mon in v["members"])

def track_card(mon, fmt, title):
    members = line_with(mon); dom_col = PAL["3"]
    rows = []
    for n in reversed(members):
        v = D.NODES[n]; shown = D.NAME_DISPLAY.get(n, n)
        u = v.get("unlock") or "-"
        req = "Starts anywhere" if u.strip() in ("-", "") else u
        rows.append(f'<div class="h{" mon" if v.get("monument") else ""}" style="{"background:" + dom_col if v.get("monument") else ""}"><div class="hn"><span>{html.escape(shown)}</span>'
                    f'<span class="u">{html.escape(req) if fmt is plain else fmt(req)}</span></div>'
                    f'<div class="fx">{fmt(v.get("innate") or "")}</div></div>')
    return f'<div class="card"><div class="ct" style="color:{dom_col}">{html.escape(mon)}</div><div class="cs">{title}</div>{"".join(rows)}</div>'

def tactic_rows(tac):
    out = []
    for (a, b), (ma, mb) in D.TACTIC_PAIRS.items():
        if a == tac: out.append((b, ma))
        elif b == tac and a != tac: out.append((a, mb))
    return out

def tactic_card(tac, icons):
    rows = []
    for opp, m in tactic_rows(tac):
        bits = []
        for k, word, ic in (("I", "Initiative", "initiative"), ("TH", "To Strike", "strike"), ("TS", "Armor Save", "save")):
            v = m.get(k, 0)
            if v:
                s = f"{v:+d}"
                bits.append(num(s, v > 0) + svg(ic, IN, title=f"{word} {s}") if icons else f"{word} {s}")
        if m.get("blunder"): bits.append("Blunders")
        if m.get("strain"): bits.append("Strained")
        if m.get("no_combat"): bits.append("no combat")
        if m.get("end"): bits.append("Battle ends")
        rows.append(f'<tr><td class="vs">vs {html.escape(opp)}</td><td>{(" &nbsp;" if icons else ", ").join(bits) or "-"}</td></tr>')
    return (f'<div class="card"><div class="ct" style="color:{PAL["2"]}">{html.escape(tac)}</div>'
            f'<div class="cs">{"icons" if icons else "now"}</div><table class="tt">{"".join(rows)}</table></div>')


SHEET = [("Gold +X", "gold"), ("Extort X", "extort"), ("Upkeep ±X", "upkeep"), ("Supply ±X", "supply"), ("Craft +X", "craft"),
         ("Faith ±X", "faith"), ("Doubt ±X", "doubt"), ("Influence ±X", "influence"), ("Authority ±X", "authority"),
         ("Speed ±X", "speed"), ("Build Timer", "build_timer"), ("Siege Timer", "siege_timer"), ("Repair Timer", "repair_timer"), ("In Spring", "spring"), ("In Summer", "summer"),
         ("In Fall", "fall"), ("In Winter", "winter"), ("Initiative", "initiative"), ("To Strike", "strike"),
         ("Armor Save", "save"), ("Parry", "parry"), ("Heal", "heal")]
sheet = "".join(f'<div class="cell">{svg(ic, 72, False)}{svg(ic, 24, False)}<div>{html.escape(w)}</div></div>' for w, ic in SHEET)
crests = "".join(f'<div class="cell wide">{svg(d, 72, False)}<div class="reqs">'
                 + "".join(f'<span class="req">{svg(d, 24, False)}{pips(n)}</span>' for n in sorted(STAND.values()))
                 + f'</div><div>{d}<br><small>Rising · Established · Sovereign</small></div></div>' for d in DOMS)

OPTIONS = [
    ("Armor Save", [("save", "Steel shield"), ("save_front", "Shield over breastplate")]),
    ("Initiative", [("initiative", "Two arrows"), ("initiative_horn", "War horn"), ("initiative_bolt", "Lightning"), ("initiative_arrow", "First arrow")]),
    ("Seasons: one tree through the year", [(x, x.title()) for x in ("spring", "summer", "fall", "winter")]),
    ("Seasons: the tree in front of the Season's landscape", [(x + "_land", x.title()) for x in ("spring", "summer", "fall", "winter")]),
    ("Craft: trade cargo together", [("craft", "Stacked"), ("craft_pile", "Side by side")]),
]
options = "".join(f'<div class="optrow"><div class="optlab">{html.escape(lab)}</div><div class="sheet">'
                  + "".join(f'<div class="cell">{svg(ic, 72, False)}{svg(ic, 24, False)}<div>{html.escape(w)}</div></div>' for ic, w in items)
                  + "</div></div>" for lab, items in OPTIONS)

CSS = """
body{font:16px/1.5 Georgia,serif;background:#2b2622;color:#1e140c;margin:0;padding:24px}
h2{color:#f0e6cc;font:600 15px system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;margin:28px 0 12px}
.sheet{display:flex;flex-wrap:wrap;gap:10px}
.cell{background:#f4f0e6;border-radius:6px;padding:10px 8px 8px;width:140px;text-align:center;font:13px system-ui,sans-serif}
.cell.wide{width:190px}.optrow{margin-bottom:12px}.optlab{color:#f0e6cc;font:13px system-ui,sans-serif;margin:0 0 6px}.cell small{color:#5a4a38}
.cell svg{display:inline-block;vertical-align:bottom;margin:0 3px 6px}
.reqs{margin:2px 0 6px;display:flex;justify-content:center;gap:6px}
.row{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start}
.card{background:#f6f1e4;border-radius:12px;width:420px;padding:18px 22px;box-shadow:0 2px 0 #00000040}
.ct{font:700 25px Georgia,serif;line-height:1.2}.cs{font:12px system-ui,sans-serif;color:#5a4a38;text-transform:uppercase;letter-spacing:.08em;margin:2px 0 10px}
.h{border-top:1px solid #cfc4ad;padding:10px 0}
.h.mon{margin:0 -22px 4px;padding:12px 22px;border-top:0;color:#f7f1e3}
.h.mon .hn{font-size:20px}.h.mon .u{color:#f7f1e3}.h.mon .fx{color:#f7f1e3}
.hn{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:18px;gap:10px;margin-bottom:3px}
.u{font:14px system-ui,sans-serif;color:#4a3a2a;white-space:nowrap;font-weight:500;display:flex;align-items:center}
.fx{font-size:16px;line-height:1.55}
svg.ic{vertical-align:-6px;image-rendering:pixelated}
.n{font:700 16px system-ui,sans-serif;margin:0 2px 0 3px}.n.good{color:#1f6a25}.n.bad{color:#a51d16}
.h.mon .n.good{color:#9be29f}.h.mon .n.bad{color:#ff9a90}
.req{display:inline-flex;align-items:center;gap:2px;margin:0 3px}
.pips{display:inline-flex;flex-direction:column;gap:3px;margin-left:3px}.pips.sq{display:inline-grid;grid-template-columns:auto auto}
.pip{display:block;width:7px;height:7px;background:#ffd84a;border:1.5px solid #2a1a10;transform:rotate(45deg)}
.tt{border-collapse:collapse;width:100%;font-size:16px}.tt td{border-top:1px solid #cfc4ad;padding:8px 4px}.vs{white-space:nowrap;color:#3a2a1a;width:50%}
"""
page = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><title>Icon mock-up</title><style>{CSS}</style></head><body>
<h2>Stat icons (3x and card size)</h2><div class="sheet">{sheet}</div>
<h2>Options to pick from</h2>{options}
<h2>Domain crests and Standing pips</h2><div class="sheet">{crests}</div>
<h2>Monument track: Seasons as a tree vs a landscape</h2><div class="row">{track_card("Outrider Intercept Post", iconify, "icons, Seasons as a tree")}{track_card("Outrider Intercept Post", lambda t: iconify(t, "_land"), "icons, Seasons as a landscape")}</div>
<h2>Tactic: now vs icons</h2><div class="row">{tactic_card("Charge", False)}{tactic_card("Charge", True)}</div>
</body></html>"""
open(OUT, "w", encoding="utf-8").write(page)
print("icons:", len(ICONS), "->", OUT)
if len(sys.argv) > 3:   # contact sheet PNG for quick checks
    from PIL import Image, ImageDraw
    K = 4; names = list(ICONS); cols = 8; cw, ch = 40 * K, 32 * K
    im = Image.new("RGB", (cols * cw, ((len(names) + cols - 1) // cols) * ch), "#f4f0e6"); dr = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        g = ICONS[n].g; ox, oy = (i % cols) * cw + 8, (i // cols) * ch + 4
        for y, row in enumerate(g):
            for x, c in enumerate(row):
                if c != ".": dr.rectangle([ox + x * K, oy + y * K, ox + x * K + K - 1, oy + y * K + K - 1], fill=PAL[c])
        dr.text((ox, oy + 24 * K + 2), n, fill="#000")
    im.save(sys.argv[3])
