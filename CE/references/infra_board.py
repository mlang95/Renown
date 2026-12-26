#!/usr/bin/env python3
"""infra_board.py - the Infrastructure Board: one shared landscape Letter page.

Each row is one line of Infrastructure, each column a tier: a piece needs the one to its left. A piece has its Winter Upkeep, its effect and a circle for each
player's cube; a Wonder is built once in the game, so it has one. Everything comes from renown_data.
Usage:  python infra_board.py [out.pdf]
"""
import os, re, sys
from reportlab.lib.pagesizes import letter, landscape
from aid_kit import *
from aid_kit import _height

W2, H2 = landscape(letter)
TIERS = ["Primitive", "Developed", "Sophisticated", "Prodigious", "Wondrous"]
COL = dict(zip(TIERS, ("#7a705f", "#5a6e58", "#4f6276", "#6a4f76", "#9a6b14")))
PLAYERS = max(int(x) for x in re.findall(r"\d+", rd.PLAYER_COUNT_TEXT))


def lines_():
    """[[piece, ...one per tier], ...], each piece after the one it needs."""
    I = rd.INFRASTRUCTURE; nxt = {v["requirement"]: k for k, v in I.items() if v.get("requirement") not in (None, "None", "")}
    L = []
    for k, v in I.items():
        if v["tier"] == TIERS[0]:
            ln = [k]
            while ln[-1] in nxt: ln.append(nxt[ln[-1]])
            L.append(ln)
    assert sum(map(len, L)) == len(I) and all([I[k]["tier"] for k in ln] == TIERS for ln in L), "Infrastructure isn't one piece of every tier in each line"
    return L


def draw(c):
    top = head(c, "Infrastructure Board", "A piece needs the one to its left. Put your cube on each piece you've built", W2, H2)
    L = lines_(); gap = 13; w = (W2 - 2 * M - gap * (len(TIERS) - 1)) / len(TIERS); hd = 34; rg = 9; h_ = (top - 4 - hd - M - rg * len(L)) / len(L)
    for j, t in enumerate(TIERS):
        x = M + j * (w + gap); c.setFillColor(HexColor(COL[t])); c.roundRect(x, top - 4 - hd, w, hd, 4, stroke=0, fill=1); c.setFillColor(HexColor("#ffffff")); c.setFont("EBG-B", 13); c.drawString(x + 8, top - 19, t)
        bt = {rd.INFRASTRUCTURE[ln[j]]["build_time"] for ln in L}; assert len(bt) == 1
        c.setFont("EBG", 9); c.drawString(x + 8, top - 31, f"{rd.INFRA_TIER_COST[t]:,} gold \u00b7 Build Timer {bt.pop()}")
    small = 99
    for i, ln in enumerate(L):
        y = top - 4 - hd - rg - i * (h_ + rg)
        for j, k in enumerate(ln):
            v = rd.INFRASTRUCTURE[k]; x = M + j * (w + gap); col = HexColor(COL[v["tier"]])
            c.setFillColor(PAPER); c.setStrokeColor(col); c.setLineWidth(1); c.roundRect(x, y - h_, w, h_, 4, stroke=1, fill=1)
            fs = 12.5; nm = rd.display_text(k)
            while c.stringWidth(nm, "EBG-B", fs) > w - 14: fs -= .2
            c.setFillColor(col); c.setFont("EBG-B", fs); c.drawString(x + 8, y - 15, nm)
            c.setFont("EBG-I", 8.6); c.setFillColor(SOFT); c.drawString(x + 8, y - 26, rd.display_text(f"Winter Upkeep {v['upkeep']:,}" + (" per Settlement" if getattr(rd, "INFRA_PER_SETTLEMENT", False) and v["tier"] != "Wondrous" else "") if v["upkeep"] else "no Upkeep"))
            one = v["tier"] == TIERS[-1]; yy = y - (33 if one else 30); fit = 10.5   # a long effect prints smaller, the rest at one size; a Wonder's single circle sits by its Upkeep
            while _height([p(eff(k))], fit, w - 16)[0] > h_ - (38 if one else 50): fit -= .1
            small = min(small, fit)
            for f in p(eff(k))(fit, w - 16): _, q = f.wrap(w - 16, 1e4); yy -= q; f.drawOn(c, x + 8, yy)
            r = 6.2; step = min(17, (w - 16 - 2 * r) / max(1, PLAYERS - 1))
            c.setStrokeColor(col); c.setLineWidth(.9); c.setFillColor(HexColor("#ffffff"))
            for q in range(0 if one else PLAYERS): c.circle(x + 8 + r + q * step, y - h_ + 6 + r, r, stroke=1, fill=1)
            if one: c.circle(x + w - 8 - r, y - 26, r, stroke=1, fill=1)
            if j: c.setFillColor(HexColor(COL[v["tier"]])); a = c.beginPath(); a.moveTo(x - 3, y - h_ / 2); a.lineTo(x - 9.5, y - h_ / 2 + 5); a.lineTo(x - 9.5, y - h_ / 2 - 5); a.close(); c.drawPath(a, stroke=0, fill=1)
    print(f"  effects 10.5 pt, the longest {small:.1f} pt"); foot(c, "Infrastructure Board", W2)


def eff(k): return rd.INFRASTRUCTURE[k]["empire_bonus"].replace("Intrigue Phase:", "**Intrigue Phase:**").replace("Tally Phase:", "**Tally Phase:**").replace("In Spring:", "**In Spring:**")


def build(out):
    c = canvas.Canvas(out, pagesize=(W2, H2)); c.setTitle("Renown \u2014 Infrastructure Board"); draw(c); c.showPage(); c.save(); print("wrote", out)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "infra_board.pdf")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True); build(out)
