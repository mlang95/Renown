#!/usr/bin/env python
# host_sheet.py - Host Card, front & back (landscape Letter), generated from
# renown_data (Bandit values) and RULES_push_simple.md (turn / Empire Phase steps, via rules_extract)
# so the card can't drift from the rules. Mirrors the
# font/geometry conventions of playstyle_reference.py.
# Usage:  python host_sheet.py [out.pdf]     (default: cards/host_sheet.pdf)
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
        by = top - 15 - 8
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

# ---------------- one page: turn, Empire Phase, Bandits ----------------
# Step text comes from RULES_push_simple.md (rules_extract: {{IF}} / {{VAL}} resolved as the wiki does), so the card
# prints the rules' own words; the Bandit values come from renown_data.
import rules_extract as RX
FACES = getattr(rd, "FACES", 10)
BOPT = getattr(rd, "BANDIT_OPTIONS", {}) or {}
EQUIP = getattr(rd, "BANDIT_EQUIPMENT_PER_ERA", {}) or {}
EQUIP_HC = getattr(rd, "HARDCORE_BANDIT_EQUIPMENT_PER_ERA", {}) or {}
GOLDC = HexColor("#8a6d1a")

def turn_flow(c, x, y_top, w):
    """Full-width turn sequence (The Turn, from the rules). Returns bottom y."""
    phases = RX.steps("The Turn")
    n = len(phases); arrow = 13
    bw = (w - arrow*(n-1)) / n
    lines = [wrap(c, body[:1].upper() + body[1:], SERIF, 6.8, bw-10) for _, body in phases]
    bh = 22 + 8.2 * max(len(l) for l in lines)
    ty = y_top
    c.setFont(SERIF_B, 6.6); c.setFillColor(TAG)
    c.drawString(x, ty + 6, "THE TURN \u2014 " + RX.first_sentence(RX.paragraph("The Turn", "Battles")).upper())
    for i, ((name, _), ls) in enumerate(zip(phases, lines)):
        bx = x + i*(bw + arrow); by = ty - bh
        c.setFillColor(BOXBG); c.setStrokeColor(INK); c.setLineWidth(1.0)
        c.roundRect(bx, by, bw, bh, 4, stroke=1, fill=1)
        c.setLineWidth(3.2); c.setStrokeColor(GOLDC if i in (0, n-1) else INK)
        c.line(bx, by+bh-1.4, bx+bw, by+bh-1.4)
        c.setFont(SERIF_B, 8.4); c.setFillColor(INK); c.drawString(bx+6, by+bh-13, f"{i+1}. {name.upper()}")
        c.setFont(SERIF, 6.8); c.setFillColor(META)
        yy = by+bh-23
        for ln in ls:
            c.drawString(bx+5, yy, ln); yy -= 8.2
        if i < n-1:
            ax = bx + bw; ay = by + bh/2
            c.setStrokeColor(GOLDC); c.setLineWidth(1.6); c.line(ax+1, ay, ax+arrow-3, ay)
            c.setFillColor(GOLDC); c.saveState(); c.translate(ax+arrow-3, ay)
            p = c.beginPath(); p.moveTo(0,0); p.lineTo(-3.4,2.2); p.lineTo(-3.4,-2.2); p.close()
            c.drawPath(p, fill=1, stroke=0); c.restoreState()
    return ty - bh

def para(c, x, y, w, text, size=7.6, lead=9.2, font=None, color=None):
    font = font or SERIF
    c.setFont(font, size); c.setFillColor(color or META)
    for ln in wrap(c, text, font, size, w):
        c.drawString(x, y, ln); y -= lead
    return y

def label(c, x, y, text):
    c.setFont(SERIF_B, 6.4); c.setFillColor(TAG); c.drawString(x, y, text.upper()); return y - 9

def numbered_steps(c, x, y, w, stps, size=7.2, lead=8.7, hi=()):
    for i, (name, body) in enumerate(stps, 1):
        c.setFont(SERIF_B, size); c.setFillColor(RED if name in hi else INK)
        head = f"{i}. {name}"
        c.drawString(x, y, head)
        hw = c.stringWidth(head + "  ", SERIF_B, size)
        # first line runs on after the bold title
        words = _D(body).split(); first = ""
        while words and c.stringWidth((first + " " + words[0]).strip(), SERIF, size) <= w - hw:
            first = (first + " " + words.pop(0)).strip()
        c.setFont(SERIF, size); c.setFillColor(META); c.drawString(x + hw, y, first); y -= lead
        for ln in wrap(c, " ".join(words), SERIF, size, w - 8):
            c.drawString(x + 8, y, ln); y -= lead
        y -= 2.5
    return y

def one_page(c):
    top = header(c, "Host Card", "The Turn \u00b7 Empire Phase \u00b7 Bandit Mechanics \u00b7 held by the Host, passed clockwise each Rest Phase")
    flow_bot = turn_flow(c, MX, top - 6, PAGE_W - 2*MX)

    gap = 12
    colw = (PAGE_W - 2*MX - 2*gap) / 3
    ctop = flow_bot - 12
    C1 = Col(c, MX, colw, ctop, MB)
    C2 = Col(c, MX + colw + gap, colw, ctop, MB)
    C3 = Col(c, MX + 2*(colw + gap), colw, ctop, MB)

    def empire(c, x, y, w):
        return numbered_steps(c, x, y, w, RX.steps("Empire Phase"), size=6.9, lead=8.2, hi=("Bandit Mechanics",))
    C1.box("Empire Phase \u2014 in order", empire, 0)

    def bandits(c, x, y, w):
        stp = dict(RX.steps("Empire Phase")).get("Bandit Mechanics", "")
        stp = stp.split("\u2014", 1)[-1].strip() if stp.startswith("(") else stp
        y = para(c, x, y, w, stp[:1].upper() + stp[1:], size=7.4, lead=9.0)
        y -= 3; y = label(c, x, y, f"Cunning action \u2014 camps of {getattr(rd, 'BANDIT_CUNNING_MIN', '?')}+ Retinues roll a D{FACES}")
        rows = [r.split(" \u2013 ", 1) for r in rd.bandit_cunning_rows()]
        y = table(c, x, y + 2, w, ["Roll", "Action"], rows, size=7.4, rh=11.6, weights=[1, 3])
        y -= 8
        y = para(c, x, y, w, rd.BANDIT_BEHAVIOR.get("At War", ""), size=7.0, lead=8.4, font=SERIF_I, color=MUTE)
        y -= 3; y = label(c, x, y, "Spawning")
        y = para(c, x, y, w, SPAWN, size=7.4, lead=9.0)
        if BOPT.get("bandit_armies"):
            y -= 3; y = label(c, x, y, "Bandit Army Move")
            y = para(c, x, y, w, BEH.get("Army Behavior", ""), size=7.2, lead=8.6)
        return y
    C2.box("Bandit Mechanics (step 3)", bandits, 0)

    def camps(c, x, y, w):
        y = para(c, x, y, w, rd.BANDITS.get("Bandit Camp", ""), size=7.4, lead=9.0)
        y -= 2; y = para(c, x, y, w, rd.BANDITS.get("Bandit Army", ""), size=7.4, lead=9.0)
        y -= 2; y = para(c, x, y, w, DOMVAL, size=7.4, lead=9.0)
        y -= 3; y = label(c, x, y, "Attacking a camp")
        return para(c, x, y, w, BEH.get("Attacking", ""), size=7.4, lead=9.0)
    C2.box("Bandit Camps", camps, 0)

    def growth(c, x, y, w):
        eras = list(dict.fromkeys(list(GROWTH) + list(EQUIP)))
        hc = bool(EQUIP_HC)
        rows = [[e, f"+{GROWTH.get(e, 0)}", EQUIP.get(e, "\u2014")] + ([EQUIP_HC.get(e, "\u2014")] if hc else []) for e in eras]
        return table(c, x, y, w, ["Era", "Grow", "Armament"] + (["Hardcore"] if hc else []), rows,
                     size=6.9, rh=11.2, weights=[1.05, 0.6, 2.3] + ([2.3] if hc else []))
    C3.box("Growth & Armament by Era", growth, 0)

    def host(c, x, y, w):
        txt = RX.paragraph("The Turn", "The Host")
        return para(c, x, y, w, txt[len("The Host."):].strip() if txt.startswith("The Host.") else txt, size=7.4, lead=9.0)
    C3.box("The Host", host, 0)

    def ties(c, x, y, w):
        return table(c, x, y, w, ["Situation", "Resolution"], ([] if PR else [["Council vote tied", "Host votes"]]) + [
            ["Bandit targets tie", "Host chooses"],
            ["Tied for \u2018highest X\u2019", "Host chooses"],
            ["Anything not otherwise resolvable", "Host decides"],
        ], size=7.4, weights=[1.4, 1])
    C3.box("Quick Tie-Breakers", ties, 0)


def build(out):
    c = canvas.Canvas(out, pagesize=(PAGE_W, PAGE_H))
    one_page(c); c.showPage()
    c.save()
    print("host sheet ->", out)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "host_sheet.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d):
        os.makedirs(d, exist_ok=True)
    build(out)