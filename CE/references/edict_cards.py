#!/usr/bin/env python
# edict_cards.py - the cards players place face down to issue their Edicts (Dec 23 2026): one per Domain and ENVOY_CARD_DOUBLE.
#   A Domain card has the four results of its vote and a reminder of each action, under the Standing it needs; the full
#   texts are on the Court mat (court_mat.py).
# 63.5 x 88.9 mm (poker size), 9 to a letter page. Texts come from renown_data.
# Usage:  python edict_cards.py [out.pdf] [players]      (default: cards/edict_cards.pdf 4)
import os, re, sys
from realm_panel import text, height, box, mix, rd, CI, DB, S, B, I, INK, MUTE, WHITE, HexColor, _D, canvas, HALF, HT
from court_mat import DOMS, INKC, ZONE, SPAN, minus, by_standing, standing

CWD, CHT, PER, DOWN = 180, 252, 3, 3; FS_MIN = 8
NAME, GREY = rd.ENVOY_CARD_DOUBLE, "#5a4f72"


def cost(a):
    t = str(a.get("cost") or ""); return "" if t in ("", "None", "0 gold") else minus(re.sub(r"\s*\(see [^)]*\)", "", t))


def check():
    """Every action has a reminder, and each number in a reminder is in the rule it shortens."""
    num = lambda t: set(re.findall(r"\d+", t))
    acts = {n: a for n, a in rd.ACTIONS.items() if a.get("domain") in DOMS}
    assert set(acts) == set(rd.ACTION_REMINDERS), set(acts) ^ set(rd.ACTION_REMINDERS)
    bad = [n for n, a in acts.items() if num(rd.ACTION_REMINDERS[n]) - num(a["effect"])]
    bad += [d for d in DOMS if num(rd.CONDEMNED_REMINDERS[d]) != num(rd.ENVOY_OUTCOMES[d]["condemned"])]
    bad += [d for d in DOMS if num(rd.ENDORSED_REMINDERS[d]) - num(rd.ENVOY_OUTCOMES[d]["endorsed"])]
    assert not bad, bad


def body(c, d, x, y, w, fs, ink, draw=True, gap=2):
    """The results, then the actions; the y where they end."""
    o = rd.ENVOY_OUTCOMES[d]; lw = 73; ld = 1.12
    sp = {z: minus(SPAN[z]).replace(" or more", "+").replace(" or less", "\u2193") for z in ZONE}
    for z in ("Endorsed", "Passed", "Failed", "Condemned"):
        t = {"Endorsed": rd.ENDORSED_REMINDERS[d], "Condemned": rd.CONDEMNED_REMINDERS[d]}.get(z) or o[z.lower()].replace("Perform the action; then its", "Perform the action; its")
        t = minus(t).rstrip("."); h = height(c, t, w - lw - 5, fs, lead=ld) + gap + 1
        if draw:
            c.setFillColor(HexColor(ZONE[z])); c.rect(x, y - h, lw, h - 1.2, stroke=0, fill=1); c.setFillColor(WHITE)
            c.setFont(B, 8); c.drawString(x + 3, y - fs - .2, z); c.setFont(S, 8); c.drawRightString(x + lw - 3, y - fs - .2, sp[z])
            text(c, t, x + lw + 5, y - fs - .2, w - lw - 5, fs, lead=ld)
        y -= h
    y -= 4 + fs
    L = by_standing(d); cs = {cost(a) for _, a in L}; same = cs.pop() if len(cs) == 1 else ""
    if same:
        if draw: c.setFont(I, fs); c.setFillColor(MUTE); c.drawString(x, y, _D(f"Each action costs {same}"))
        y -= fs + 2.5
    last = ""
    for n, a in L:
        if standing(a) != last:
            last = standing(a)
            if draw:
                c.setFont(B, fs); c.setFillColor(ink); c.drawString(x, y, last); tw = c.stringWidth(last, B, fs)
                c.setStrokeColor(ink); c.setLineWidth(.7); c.line(x + tw + 4, y + fs * .3, x + w, y + fs * .3)
            y -= fs + gap
        t = f"**{n}:** " + minus(rd.ACTION_REMINDERS[n]) + ("" if same or not cost(a) else f" (cost: {cost(a)[0].lower() + cost(a)[1:]})")
        y = text(c, t, x, y, w, fs, draw=draw, lead=ld) - gap
    return y


def card(c, x, y, d, p):
    col = DB.DOMC.get(d, GREY); ink = HexColor(INKC.get(d, GREY)); m = 10; w = CWD - 2 * m; low = y - CHT + 9
    box(c, x, y, CWD, CHT, mix(col, .10), HexColor("#4a4438"), .6)
    c.setFillColor(HexColor(col)); c.rect(x, y - 28, CWD, 28, stroke=0, fill=1)
    if d in DB.DOMC: c.setFillColor(WHITE); c.circle(x + 20, y - 14, 10.5, stroke=0, fill=1); CI.pdf_icon(c, d, x + 11.5, y - 22.5, 17)
    c.setFillColor(WHITE); c.setFont(B, 16); c.drawString(x + (36 if d in DB.DOMC else m), y - 19.5, d)
    c.setFont(S, 8.5); c.drawRightString(x + CWD - m, y - 17, f"Player {p}")
    if d == NAME: text(c, "Another Envoy in the Domain of a card you placed with it", x + m, y - 48, w, 13); return None
    best = lambda gap: max([f / 4 for f in range(42, 23, -1) if body(c, d, x + m, y - 34, w, f / 4, ink, False, gap) + f / 4 >= low] or [6])
    gap = 2; fs = best(gap)
    if fs < FS_MIN: gap = 1; fs = best(gap)   # a full card closes the gaps between its lines before its text goes under FS_MIN
    body(c, d, x + m, y - 34, w, fs, ink, gap=gap); return fs


def main(out, players):
    check(); sizes = {}
    c = canvas.Canvas(out, pagesize=(HALF, HT)); c.setTitle("Renown Edict cards"); x0, y0 = (HALF - PER * CWD) / 2, HT - (HT - DOWN * CHT) / 2
    L = [(d, p) for p in range(1, players + 1) for d in DOMS + [NAME]]
    for i, (d, p) in enumerate(L):
        if i and i % (PER * DOWN) == 0: c.showPage()
        k = i % (PER * DOWN); sizes[d] = card(c, x0 + k % PER * CWD, y0 - k // PER * CHT, d, p)
    c.save(); small = {d: f for d, f in sizes.items() if f and f < FS_MIN}; assert not small, f"text under {FS_MIN} pt: {small}"; print("wrote", out, len(L), "cards | text size", sizes)


if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "edict_cards.pdf"), int(sys.argv[2]) if len(sys.argv) > 2 else 4)
