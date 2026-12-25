#!/usr/bin/env python
# bandit_card.py - Bandit Card (landscape Letter), held by the Host with the Host token: Bandit Mechanics, what camps do, how to
# fight one. Dec 24 2026 (designer): the Host is only the starting player, so the Host Card became this; the turn and the Empire
# Phase are on the Turn Aid (table_aids.py). Generated from renown_data (Bandit values) and RULES_push_simple.md (the step's own
# words, via rules_extract), so the card can't drift from the rules. A game without Bandits has no card.
# Usage:  python bandit_card.py [out.pdf]     (default: cards/bandit_card.pdf)
import sys, os
import display_pdf; display_pdf.install()   # NAME_DISPLAY on every drawn/measured string (before reportlab imports)
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # add CE/ (parent of this folder) so ce_paths resolves from anywhere
import ce_paths; ce_paths.install(verbose=False)   # renown_data -> renown_data_d10
import renown_data as rd

# ---- fonts (EB Garamond; Helvetica fallback) ----
SERIF, SERIF_B, SERIF_I = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
for face, fn in [("EBG", "EBGaramond-Regular.ttf"), ("EBG-B", "EBGaramond-Bold.ttf"),
                 ("EBG-I", "EBGaramond-Italic.ttf")]:
    for base in ("/root/.fonts", "fonts", "."):
        p = os.path.join(base, fn)
        if os.path.exists(p):
            try:
                pdfmetrics.registerFont(TTFont(face, p))
                if   face == "EBG":   SERIF = "EBG"
                elif face == "EBG-B": SERIF_B = "EBG-B"
                elif face == "EBG-I": SERIF_I = "EBG-I"
            except Exception:
                pass
            break

# ---- palette (matches playstyle_reference) ----
INK   = HexColor("#26262e"); MUTE = HexColor("#7a7a82"); TAG = HexColor("#a59a82")
CUN   = HexColor("#1c1c20"); GOLD = HexColor("#C6A024"); RED = HexColor("#9E2B25")
HEADBG = HexColor("#2b2b32"); BOXBG = HexColor("#faf8f3"); GRIDC = HexColor("#d9d4c8")
LINE  = HexColor("#efece4"); META = HexColor("#33333b")

# ---- data pulled live from renown_data (the whole point) ----
CAMP_START = rd.BANDIT_CAMP_START
ARMY_THRESH = rd.BANDIT_ARMY_THRESHOLD
GROWTH = rd.BANDIT_GROWTH_PER_ERA
BEH = rd.BANDIT_BEHAVIOR
SPAWN = rd.BANDITS.get("Spawn a Bandit Camp", "")
DOMVAL = rd.BANDITS.get("Bandit Domain Value", "")
PR = bool(getattr(rd, "PHASE_REFORM", False))   # Works Phase (no Council vote); Spring's Envoy Phase is the Diplomacy Phase
PAGE_W, PAGE_H = landscape(letter)     # 792 x 612
MX, MT, MB = 34, 26, 24

def wrap(c, text, font, size, maxw):
    text = _D(text)   # display layer: alias whole text before split/measure
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if c.stringWidth(t, font, size) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def header(c, title, subtitle):
    ty = PAGE_H - MT - 14
    c.setFillColor(INK); c.setFont(SERIF_B, 20); c.drawString(MX, ty, "RENOWN")
    w = c.stringWidth("RENOWN", SERIF_B, 20)
    c.setFont(SERIF_I, 12); c.setFillColor(MUTE)
    c.drawString(MX + w + 8, ty + 1, "\u00b7 " + title)
    c.setFont(SERIF_I, 9); c.setFillColor(MUTE)
    c.drawRightString(PAGE_W - MX, ty + 3, subtitle)
    ry = PAGE_H - MT - 24
    c.setStrokeColor(INK); c.setLineWidth(1.6); c.line(MX, ry, PAGE_W - MX, ry)
    return ry - 10

class Col:
    """A flowing column that draws boxed sections top-down."""
    def __init__(self, c, x, w, top, bottom):
        self.c, self.x, self.w, self.y, self.bottom = c, x, w, top, bottom

    def box(self, title, draw, est_h):
        c = self.c
        if self.y - est_h < self.bottom:   # (single-page layout: sections are tuned to fit)
            pass
        top = self.y
        # header bar
        c.setFillColor(HEADBG); c.roundRect(self.x, top - 15, self.w, 15, 3, stroke=0, fill=1)
        c.setFillColor(Color(1, 1, 1)); c.setFont(SERIF_B, 9.5)
        c.drawString(self.x + 7, top - 11, title)
        # body
        by = top - 15 - 12
        end_y = draw(c, self.x + 8, by, self.w - 16)
        # border around whole section
        c.setStrokeColor(GRIDC); c.setLineWidth(0.8)
        c.roundRect(self.x, end_y - 4, self.w, (top - (end_y - 4)), 3, stroke=1, fill=0)
        self.y = end_y - 4 - 10
        return self.y

def bullets(c, x, y, w, items, font=None, size=8.4, lead=10.4, gap=2, numbered=False):
    font = font or SERIF
    for i, it in enumerate(items, 1):
        mark = f"{i}." if numbered else "\u2022"
        c.setFont(SERIF_B if numbered else SERIF, size); c.setFillColor(META)
        c.drawString(x, y, mark)
        lines = wrap(c, it, font, size, w - 14)
        c.setFont(font, size); c.setFillColor(META)
        for ln in lines:
            c.drawString(x + 14, y, ln); y -= lead
        y -= gap
    return y

def keyval(c, x, y, w, rows, size=8.4, lead=10.4):
    for tag, val in rows:
        c.setFont(SERIF_B, 6.6); c.setFillColor(TAG); c.drawString(x, y, tag.upper())
        c.setFont(SERIF, size); c.setFillColor(META)
        yy = y
        for ln in wrap(c, val, SERIF, size, w - 62):
            c.drawString(x + 62, yy, ln); yy -= lead
        y = min(y - lead, yy) - 2
    return y

def table(c, x, y, w, headers, rows, size=8.2, rh=12.6, weights=None):
    n = len(headers)
    if weights:
        tot = float(sum(weights)); xs = []; acc = 0
        for wt in weights: xs.append(x + w*acc/tot); acc += wt
        widths = [w*wt/tot for wt in weights]
    else:
        xs = [x + i*(w/n) for i in range(n)]; widths = [w/n]*n
    c.setFillColor(LINE); c.rect(x, y - rh + 3, w, rh, stroke=0, fill=1)
    c.setFont(SERIF_B, size); c.setFillColor(INK)
    for i, h in enumerate(headers):
        c.drawString(xs[i] + 3, y - rh + 7, h)
    y -= rh
    for row in rows:
        # measure wrapped height of this row across columns
        celllines = [wrap(c, str(row[i]), SERIF, size, widths[i]-6) for i in range(n)]
        rows_h = max(len(cl) for cl in celllines) * (size + 1.6) + 4
        c.setFont(SERIF, size); c.setFillColor(META)
        for i, cl in enumerate(celllines):
            yy = y - size - 1
            for ln in cl:
                c.drawString(xs[i] + 3, yy, ln); yy -= (size + 1.6)
        c.setStrokeColor(LINE); c.setLineWidth(0.5); c.line(x, y - rows_h + 2, x + w, y - rows_h + 2)
        y -= rows_h
    return y

# ---------------- one page ----------------
import rules_extract as RX
FACES = getattr(rd, "FACES", 10)
BOPT = getattr(rd, "BANDIT_OPTIONS", {}) or {}
EQUIP = getattr(rd, "BANDIT_EQUIPMENT_PER_ERA", {}) or {}
EQUIP_HC = getattr(rd, "HARDCORE_BANDIT_EQUIPMENT_PER_ERA", {}) or {}
SZ, LD = 9.6, 11.8      # body text

def para(c, x, y, w, text, size=SZ, lead=LD, font=None, color=None):
    font = font or SERIF
    c.setFont(font, size); c.setFillColor(color or META)
    for ln in wrap(c, text, font, size, w):
        c.drawString(x, y, ln); y -= lead
    return y

def label(c, x, y, text):
    c.setFont(SERIF_B, 7.6); c.setFillColor(TAG); c.drawString(x, y, text.upper()); return y - 11

def die_rows(tbl):
    return [[(f"{k[0]}-{k[1]}" if isinstance(k, tuple) else str(k)), v] for k, v in tbl.items()]

def one_page(c):
    top = header(c, "Bandit Card", "held by the Host \u00b7 passes with the Host token")
    gap = 14; colw = (PAGE_W - 2*MX - gap) / 2; ctop = top - 8
    C1 = Col(c, MX, colw, ctop, MB); C2 = Col(c, MX + colw + gap, colw, ctop, MB)
    names = [n for n, _ in RX.steps("Empire Phase")]; no = names.index("Bandit Mechanics") + 1

    def mechanics(c, x, y, w):
        stp = dict(RX.steps("Empire Phase"))["Bandit Mechanics"]
        stp = stp.split("\u2014", 1)[-1].strip() if stp.startswith("(") else stp
        y = para(c, x, y, w, stp[:1].upper() + stp[1:])
        y -= 4; y = label(c, x, y, f"Cunning action \u2014 each camp of {rd.BANDIT_CUNNING_MIN}+ Retinues rolls a D{FACES}")
        y = table(c, x, y + 2, w, ["Roll", "Action"], [r.split(" \u2013 ", 1) for r in rd.bandit_cunning_rows()], size=SZ, rh=14, weights=[1, 3])
        y -= 9
        y = para(c, x, y, w, BEH.get("Targeting", "")); y -= 3
        y = para(c, x, y, w, BEH.get("At War", ""))
        if BOPT.get("bandit_armies"):
            y -= 4; y = label(c, x, y, "Bandit Army Move"); y = para(c, x, y, w, BEH.get("Army Behavior", ""), size=8.6, lead=10.4)
        return y
    C1.box(f"Bandit Mechanics (step {no} of the Empire Phase)", mechanics, 0)

    def spawning(c, x, y, w): return para(c, x, y, w, SPAWN)
    C1.box("New camps", spawning, 0)

    def camps(c, x, y, w):
        y = para(c, x, y, w, rd.BANDITS.get("Bandit Camp", "")); y -= 3
        y = para(c, x, y, w, rd.BANDITS.get("Bandit Army", "")); y -= 3
        return para(c, x, y, w, DOMVAL)
    C2.box("Bandit Camps", camps, 0)

    def growth(c, x, y, w):
        eras = list(dict.fromkeys(list(GROWTH) + list(EQUIP))); hc = bool(EQUIP_HC)
        rows = [[e, f"+{GROWTH.get(e, 0)}", EQUIP.get(e, "\u2014")] + ([EQUIP_HC.get(e, "\u2014")] if hc else []) for e in eras]
        return table(c, x, y, w, ["Era", "Grows", "Armament"] + (["Hardcore"] if hc else []), rows, size=8.6, rh=13, weights=[1.0, 0.7, 2.4] + ([2.4] if hc else []))
    C2.box("Growth and armament by Era", growth, 0)

    def attack(c, x, y, w):
        y = para(c, x, y, w, BEH.get("Attacking", "")); y -= 5
        R = die_rows(rd.BANDIT_TACTIC_TABLE); h = (len(R) + 1)//2; hw = (w - 10)/2
        a = table(c, x, y + 2, hw, [f"D{rd.BANDIT_FACES}", "Tactic"], R[:h], size=8.8, rh=13, weights=[1, 3])
        b = table(c, x + hw + 10, y + 2, hw, [f"D{rd.BANDIT_FACES}", "Tactic"], R[h:], size=8.8, rh=13, weights=[1, 3])
        return min(a, b)
    C2.box("Attacking a camp", attack, 0)
    low = min(C1.y, C2.y)
    if low < MB - 6: raise SystemExit(f"bandit card: text runs {MB - low:.0f} pt off the page")


def build(out):
    c = canvas.Canvas(out, pagesize=(PAGE_W, PAGE_H))
    one_page(c); c.showPage()
    c.save()
    print("bandit card ->", out)

if __name__ == "__main__":
    if not BOPT.get("bandits", True): print("bandit card: this game has no Bandits, no card"); sys.exit(0)
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "bandit_card.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d):
        os.makedirs(d, exist_ok=True)
    build(out)
