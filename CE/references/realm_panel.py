#!/usr/bin/env python
# realm_panel.py - the shared Realm panel (Dec 22 2026): everything the whole table tracks, on one 17 x 11 in board.
#   left half:  Year, Seasons, Public Order (-10..10) with its bands and each turn's Faith / Doubt, Renown, Eras
#   right half: the four Domain tracks with what each Standing gives
#   bottom:     every step of the turn, in order (a marker moves along it)
# Two PDFs: <out>_letter.pdf = two portrait letter pages, taped edge to edge (nothing is printed near the join or the outer
# edges, so no trimming); <out>_11x17.pdf = the same board on one page, for a print shop.
# Names, numbers and texts come from renown_data; the steps from RULES_push_simple.md (rules_extract).
# Usage:  python realm_panel.py [out-stem]      (default: cards/realm_panel)
import os, re, sys
import display_pdf; display_pdf.install(); display_pdf.install_note(11)
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
import renown_data as rd
import rules_extract as RX
import card_icons as CI
import domain_board as DB      # fonts, Domain colours, Standing marks

S, B, I = DB.SERIF, DB.SERIF_B, DB.SERIF_I
INK, MUTE, FRAME = DB.INK, HexColor("#5d5546"), HexColor("#8f8672")
HALF, HT = 612, 792
EDGE, JOIN = 24, 18                    # clear margins: outer edges, and each side of the join
W = HALF - EDGE - JOIN
WHITE = Color(1, 1, 1)
small = []                             # anything that had to shrink below 7 pt


def mix(h, a):                         # colour h at strength a over white
    c = HexColor(h); return Color(1 - (1 - c.red) * a, 1 - (1 - c.green) * a, 1 - (1 - c.blue) * a)


def n(v): return f"{v:,}"


def commas(s): return re.sub(r"(?<![\d,])(\d{4,})(?![\d,])", lambda m: n(int(m.group(1))), s)


def text(c, s, x, y, w, fs, font=None, lead=1.18, draw=True, center=False, colour=INK):
    """Wrapped text from the first baseline y; **bold** runs. Returns the y under the last line."""
    words = []
    for i, part in enumerate(re.split(r"\*\*", commas(_D(s)))):
        words += [(wd, B if i % 2 else (font or S)) for wd in part.split()]
    line, lw, sp = [], 0, c.stringWidth(" ", S, fs)
    def out(line, lw, y):
        if draw:
            xx = x + (w - lw) / 2 if center else x
            c.setFillColor(colour)
            for wd, f in line: c.setFont(f, fs); c.drawString(xx, y, wd); xx += c.stringWidth(wd, f, fs) + sp
        return y - fs * lead
    for wd, f in words:
        ww = c.stringWidth(wd, f, fs)
        if line and lw + sp + ww > w: y = out(line, lw, y); line, lw = [], 0
        lw += ww + (sp if line else 0); line.append((wd, f))
    return out(line, lw, y) if line else y


def height(c, s, w, fs, **k): return -text(c, s, 0, 0, w, fs, draw=False, **k)


def head(c, s, x, y, colour=INK, note=None):
    c.setFont(B, 12); c.setFillColor(colour); c.drawString(x, y, _D(s))
    if note: c.setFont(I, 8.5); c.setFillColor(MUTE); c.drawString(x + c.stringWidth(_D(s), B, 12) + 7, y, note)
    return y - 5


def box(c, x, y, w, h, fill, stroke=FRAME, lw=.6):
    c.setFillColor(fill); c.setStrokeColor(stroke); c.setLineWidth(lw); c.rect(x, y - h, w, h, stroke=1, fill=1)


def left(c, x):
    y = HT - EDGE - 10
    eras = list(rd.ERAS.items()); yrs = rd.GAME_YEARS
    # Year
    y = head(c, "Year", x, y); cw = W / yrs
    era_of = lambda k: max((i for i, (_, e) in enumerate(eras) if e["year"] <= k))
    for k in range(1, yrs + 1):
        i = era_of(k); box(c, x + (k - 1) * cw, y, cw, 32, mix(DB.ERA_COL[i], .30), WHITE, 1)
        c.setFillColor(INK); c.setFont(B, 9); c.drawString(x + (k - 1) * cw + 4, y - 10, str(k))
        if eras[i][1]["year"] == k:
            c.setFillColor(HexColor(DB.ERA_COL[i])); c.setFont(B, 9); c.drawString(x + (k - 1) * cw + 1, y - 42, eras[i][0])
            c.setStrokeColor(HexColor(DB.ERA_COL[i])); c.setLineWidth(1.6); c.line(x + (k - 1) * cw, y, x + (k - 1) * cw, y - 44)
    y -= 60
    # Seasons, from the one that begins a Year
    order = list(rd.SEASONS); k0 = order.index(rd.AGE_YEAR_SEASON); order = order[k0:] + order[:k0]; eff = rd.SEASONAL_ECONOMY["effects"]
    y = head(c, "Season", x, y); cw = W / 4; h = max(height(c, eff[s], cw - 12, 8) for s in order) + 24
    for k, s in enumerate(order):
        box(c, x + k * cw, y, cw, h, HexColor("#faf7ef")); CI.pdf_icon(c, s.lower(), x + k * cw + 5, y - 17, 14)
        c.setFont(B, 10); c.setFillColor(INK); c.drawString(x + k * cw + 23, y - 14, s); text(c, eff[s], x + k * cw + 6, y - 26, cw - 12, 8)
    y -= h + 18
    # Public Order
    lo, hi = rd.PO_MIN, rd.PO_MAX; cw = W / (hi - lo + 1); h = 80
    y = head(c, "Public Order", x, y, note="every effect between 0 and your marker applies")
    for k, v in enumerate(range(lo, hi + 1)):
        bx = x + k * cw; col = "#9E2B25" if v < 0 else "#3f7a35"
        box(c, bx, y, cw, h, mix(col, .08 + .5 * abs(v) / hi) if v else HexColor("#ffffff"))
        if v and rd.PO_BANDS.get(v) and rd.PO_BANDS[v][1] != "No effect": c.setFillColor(HexColor(col)); c.rect(bx, y - h, cw, 4, stroke=0, fill=1)
        c.setFillColor(INK); c.setFont(B, 10); c.drawCentredString(bx + cw / 2, y - 12, str(v).replace("-", "\u2212"))
    y -= h + 13
    def band(v):
        nm, t, b = rd.PO_BANDS[v]
        vals = [rd.po_value(v, e) for e, _ in eras]
        if vals[0] is not None and len(set(vals)) > 1: t = t.replace("{n}", " / ".join(n(q) for q in vals)) + " by Era"
        elif vals[0] is not None: t = t.replace("{n}", n(vals[0]))
        return f"**{str(v)} {nm}:** {t}".replace("**-", "**\u2212")
    colw = (W - 14) / 2; ys = []
    for side, xx in ((sorted((v for v in rd.PO_BANDS if v < 0), reverse=True), x), (sorted(v for v in rd.PO_BANDS if v > 0), x + colw + 14)):
        yy = y
        for v in side:
            if rd.PO_BANDS[v][1] != "No effect": yy = text(c, band(v), xx, yy, colw, 8.6) - 1.5
        ys.append(yy)
    y = min(ys) - 6
    c.setFont(B, 9.5); c.setFillColor(INK); c.drawString(x, y, "Each Public Order step"); y -= 12
    mods = [(k, nm, t) for k in ("faith", "doubt") for nm, t in rd.PO_MODIFIERS[k].items()]
    half = (len(mods) + 1) // 2; ys = []
    for part, xx in ((mods[:half], x), (mods[half:], x + colw + 14)):
        yy = y
        for k, nm, t in part:
            CI.pdf_icon(c, k, xx, yy - 2, 10)
            yy = text(c, f"**+{rd.PO_MODIFIER_AMOUNT.get(nm, 1)} {nm}:** {t}", xx + 13, yy, colw - 13, 8.2) - 1.5
        ys.append(yy)
    y = min(ys) - 6
    # Renown: the columns of the Public Order track
    y = head(c, "Renown", x, y)
    for k in range(21):
        box(c, x + k * cw, y, cw, 36, mix("#C6A024", .12 + (.25 if k and k % 5 == 0 else 0)))
        c.setFillColor(INK); c.setFont(B, 9); c.drawCentredString(x + k * cw + cw / 2, y - 10, str(k))
    y -= 36 + 14
    # Eras
    y = head(c, "Eras", x, y)
    rows = [("Max Armies", "armies"), *([("Army cost", "army_cost")] if any("army_cost" in e for _, e in eras) else []), *([] if getattr(rd, "ERA_REWORK", False) else [("Max Cities", "cities")]), ("Max Settlements", "max_settlements"), ("Influence each turn", "influence_per_turn"),
            ("Envoys each turn", "personal_envoys"), ("Actions per Envoy", "actions_per_envoy"), ("Unlocks", "unlocks")]
    acts = {e.get("empire_action") for _, e in eras}
    if len(acts) == 1 and None not in acts: rows.insert(len(rows) - 3, ("Each turn", "empire_action"))   # the same action in every Era: one wide cell
    lw = 78; cw = (W - lw) / len(eras); y -= 1
    for i, (nm, _) in enumerate(eras):
        c.setFillColor(HexColor(DB.ERA_COL[i])); c.rect(x + lw + i * cw, y - 13, cw, 13, stroke=0, fill=1)
        c.setFillColor(WHITE); c.setFont(B, 9); c.drawCentredString(x + lw + (i + .5) * cw, y - 9.8, nm)
    y -= 13
    for lab, key in rows:
        vals = [f"{e[key]:,}" if isinstance(e.get(key), int) and e[key] else str(e.get(key, "") or ("0" if e.get(key) == 0 else "\u2014")) for _, e in eras]
        fs = 7.4 if key == "unlocks" else 9
        if key == "empire_action":
            text(c, f"**{lab}**", x + 2, y - 8.2, lw - 4, 8.4); text(c, f"**1 {vals[0]} action** each Empire Phase", x + lw, y - 8.8, W - lw, 9, center=True)
            y -= 13; c.setStrokeColor(FRAME); c.setLineWidth(.4); c.line(x, y, x + W, y); continue
        h = max(height(c, v, cw - 6, fs) for v in vals) + 2.4
        text(c, f"**{lab}**", x + 2, y - 8.2, lw - 4, 8.4)
        for i, v in enumerate(vals): text(c, v, x + lw + i * cw + 3, y - fs + .2, cw - 6, fs, center=True)
        y -= h; c.setStrokeColor(FRAME); c.setLineWidth(.4); c.line(x, y, x + W, y)
    return y


def right(c, x):
    y = HT - EDGE - 10
    b, se = rd.DOMAIN_BOARD, getattr(rd, "STANDING_EFFECTS", {})
    tiers = [k for _, k in DB.TIERS]
    same = lambda d: f"{d} Authority +1; {d} Max Influence +1. "
    shared = all(same(d) in b[d][t] for d in DB.DOMAINS for t in tiers)       # printed once when every Standing gives it
    head(c, "Domain Standings", x, y, note=_D("each Standing also gives Authority +1 and Max Influence +1 in its Domain") if shared else None); y -= 20
    top, cw, th = DB.DOMAIN_MAX, W / DB.DOMAIN_MAX, 62
    for d in rd.COURT_SESSIONS:             # session order, as on the Court mat
        col = DB.DOMC[d]; ink = HexColor("#7d5e0c" if d == "Piety" else col)
        c.setFont(B, 13); c.setFillColor(ink); CI.pdf_icon(c, d, x, y - 4, 15); c.drawString(x + 19, y, d); y -= 7
        mark = dict(DB.TIERS)
        for k in range(1, top + 1):
            box(c, x + (k - 1) * cw, y, cw, th, mix(col, .10 + .40 * k / top))
            c.setFillColor(INK); c.setFont(B, 10); c.drawString(x + (k - 1) * cw + 4, y - 11, str(k))
        for k, nm in mark.items():
            c.setStrokeColor(ink); c.setLineWidth(2.2); c.rect(x + (k - 1) * cw + 1, y - th + 1, cw - 2, th - 2, stroke=1, fill=0)
            c.setFont(B, 7.6); c.setFillColor(INK); c.drawRightString(x + k * cw - 4, y - 10.5, nm if c.stringWidth(nm, B, 7.6) < cw - 20 else nm[:4] + ".")
        y -= th + 11
        gap, tw, low = 10, (W - 20) / 3, y
        for j, t in enumerate(tiers):
            s = b[d][t].replace(same(d), "") if shared else b[d][t]
            nm, _, rest = s.partition(": ")
            rest = re.sub(r"\b((?:Empire|Intrigue|Tally|Envoy|Court) Phase(?: \w+)?|In Spring):", r"**\1:**", rest)
            cmb = se.get((d, t)); s = f"**{t} \u2014 {nm}:** {rest}" + (f" **{cmb}**" if cmb else "")
            low = min(low, text(c, s, x + j * (tw + gap), y, tw, 9.4))
        y = low - 13
    return y


def steps(c):
    """The turn along the bottom: Empire + the Season's phase (left), Court + Rest (right)."""
    eff = rd.SEASONAL_ECONOMY["effects"]; order = list(rd.SEASONS); k0 = order.index(rd.AGE_YEAR_SEASON); order = order[k0:] + order[:k0]
    sea = [f"{s}: {m.group(1)}" for s in order for m in [re.search(r"(\w+) Phase", eff[s])] if m]
    name = lambda t: re.sub(r" Phase$", "", t)
    row = lambda h: [name(a) for a, _ in RX.steps(h)]
    H, y1, y2 = 36, EDGE + 36 + 13 + 36, EDGE + 36
    num = 0
    for title, cells, x, y, col in (("Empire Phase", row("Empire Phase"), EDGE, y1, "#5f7360"), ("Season Phase", sea, EDGE, y2, "#8c6a1a"),
                                    ("Envoy Phase", row("Envoy Phase"), HALF + JOIN, y1, "#5a4f72"), ("Rest Phase", row("Rest Phase"), HALF + JOIN, y2, "#6e3a34")):
        num += 1; c.setFont(B, 10); c.setFillColor(HexColor(col)); c.drawString(x, y + 3.5, f"{num}. {_D(title)}")
        cw = W / len(cells)
        for i, t in enumerate(cells):
            box(c, x + i * cw, y, cw, H, mix(col, .18), HexColor(col), .8)
            fs = 9.4
            while max(c.stringWidth(w, B, fs) for w in t.split()) > cw - 6: fs -= .1
            if fs < 7: small.append((t, round(fs, 1)))
            h = height(c, f"**{t}**", cw - 6, fs)
            text(c, f"**{t}**", x + i * cw + 3, y - H / 2 + h / 2 - fs * .86, cw - 6, fs, center=True)
    return y1 + 14


def main():
    stem = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "realm_panel")
    for name, size, pages in (("letter", (HALF, HT), (0, -HALF)), ("11x17", (2 * HALF, HT), (0,))):
        c = canvas.Canvas(f"{stem}_{name}.pdf", pagesize=size)
        for dx in pages:
            c.saveState(); c.translate(dx, 0)
            a, b, top = left(c, EDGE), right(c, HALF + JOIN), steps(c)
            c.restoreState(); c.showPage()
        c.save()
        print("wrote", f"{stem}_{name}.pdf", "| room above the steps, left", round(a - top), "right", round(b - top), "pt", small or "")


if __name__ == "__main__":
    main()
