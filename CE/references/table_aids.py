#!/usr/bin/env python3
"""table_aids.py - what each table prints beside the player aid, the combat aid and the Host card (Letter pages):

  Treasury Ledger   one for each player: a row for each turn of the game
  Legend            the icons on the Monument track cards
  Monument Tracks   every Monument on two pages: where its line starts, what it needs, what it does

Usage:  python table_aids.py [out.pdf]     (default: cards/table_aids.pdf)
"""
import math, os, sys
import ce_paths
import renown_data as rd
from aid_kit import *

DATA = os.path.join(HERE, "..", ce_paths.DATA_FILE)
SEA_COL = {"Winter": "#4a6a8c", "Spring": "#4f7a3a", "Summer": "#b5651a", "Fall": "#8a5a2a"}      # as domain_board
SE = getattr(rd, "SEASONAL_ECONOMY", None) or {}


def ledger(c):
    top = head(c, "Treasury Ledger", "one for each player, a row for each turn")
    c.setFont("EBG-B", 10.5); c.setFillColor(INK); c.drawString(M, top - 13, "Player: ____________________________")
    c.drawRightString(W - M, top - 13, f"Starting Treasury: {rd.STARTING_TREASURY:,}")
    hd, rows = rows_of("seasons"); i, g = hd.index("Season"), hd.index("Gold")
    y = top - 20; bands(c, [[(1, [bullets([f"**{r[i].strip('*')}:** {r[g]}" for r in rows if r[g] not in ("", "\u2014")])])]], y, bottom=y - 62, hi=10)
    y -= 62; order = [r[i].strip("*") for r in rows]
    turns = int(getattr(rd, "GAME_TURN_LIMIT", 40)); per = math.ceil(turns / 2); gap_ = 14; w = (W - 2 * M - gap_) / 2
    heads = ["Turn", "Season", "Gained", "Paid", "Treasury"]; ws = [w * k / 5.6 for k in (.55, .85, 1.35, 1.35, 1.5)]
    rh = min(34, (y - M - 6) / (per + 1))
    for col in range(2):
        x = M + col * (w + gap_); xs = [x + sum(ws[:k]) for k in range(len(ws))]; yy = y
        c.setFillColor(FILL); c.rect(x, yy - 16, w, 16, stroke=0, fill=1); c.setFillColor(INK); c.setFont("EBG-B", 9)
        for k, t in enumerate(heads): c.drawString(xs[k] + 3, yy - 11.5, t)
        yy -= 16
        for k in range(per):
            t = col * per + k + 1
            if t > turns: break
            s = order[(t - 1) % len(order)]
            if s == SE.get("bill_season"): c.setFillColor(HexColor("#eef1f5")); c.rect(x, yy - rh, w, rh, stroke=0, fill=1)
            c.setFont("EBG-B", 9.5); c.setFillColor(INK); c.drawString(xs[0] + 3, yy - rh / 2 - 3, str(t))
            c.setFont("EBG", 9.5); c.setFillColor(HexColor(SEA_COL.get(s, "#33333b"))); c.drawString(xs[1] + 3, yy - rh / 2 - 3, s)
            c.setStrokeColor(LINE); c.setLineWidth(1 if s == order[-1] else .4); c.line(x, yy - rh, x + w, yy - rh); c.setLineWidth(.4)
            for v in xs[1:]: c.line(v, yy, v, yy - rh)
            yy -= rh
        c.setLineWidth(.6); c.rect(x, yy, w, y - yy, stroke=1, fill=0)
    foot(c, "Treasury Ledger")


def build(out):
    import card_legend as CL, monument_tracks_sheet as MT
    c = book(out, "Table aids"); ledger(c); c.showPage()
    CL.draw(c, DATA, title="Renown \u00b7 Legend (card icons)")
    MT.draw(c, DATA); c.save(); print("table aids ->", out)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "table_aids.pdf")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True); build(out)
