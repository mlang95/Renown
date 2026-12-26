#!/usr/bin/env python
# tactic_cards.py - the Tactic cards each player chooses from in secret, one of each Tactic for every player.
#   A card has what both sides gain against every Tactic the enemy can play, so nobody needs the matrix to choose, and where the Tactic can't be played.
# 63.5 x 88.9 mm (poker size, as the Edict cards), 9 to a letter page. Everything comes from renown_data (TACTIC_MATRIX, TACTIC_NOTES, TACTICAL_TERRAIN).
# Usage:  python tactic_cards.py [out.pdf] [players]      (default: cards/tactic_cards.pdf 4)
import os, re, sys
from realm_panel import text, height, box, mix, rd, S, B, I, INK, MUTE, WHITE, HexColor, _D, canvas, HALF, HT

CWD, CHT, PER, DOWN = 180, 252, 3, 3
STEEL, GOOD, BAD, END = "#4f6276", "#3f7a35", "#9E2B25", "#5a4f72"
FOREST = rd.TACTICAL_TERRAIN["Forest"]["effect"]; HILL = rd.TACTICAL_TERRAIN["Hill"]["effect"]
FULL = {"I": "Initiative", "TH": "Strike", "TS": "Save"}


def cell(m):
    """(lines, colour) of one side of a pairing."""
    if m.get("end"): return ["Battle ends"] + (["gain Strained"] if m.get("strain") else []), END
    if m.get("no_combat"): return ["No combat"], MUTE.hexval().replace("0x", "#")
    L = [f"{FULL[k]} {m[k]:+d}".replace("-", "\u2212") for k in FULL if m.get(k)] + ([_D(rd.BLUNDER)] if m.get("blunder") else []) + (["gain Strained"] if m.get("strain") else [])
    v = sum(m.get(k) or 0 for k in FULL) - 5 * bool(m.get("blunder"))
    return (L, GOOD if v > 0 else BAD if v < 0 else "#26221c") if L else (["\u2014"], "#8a8072")


def worth(a, b):
    """How far the pairing favours Tactic a over b: its own modifiers less the enemy's."""
    x, y = rd.TACTIC_MATRIX[(a, b)]; v = lambda m: sum(m.get(k) or 0 for k in FULL) - 5 * bool(m.get("blunder"))
    return 0 if x.get("end") or x.get("no_combat") else v(x) - v(y)


def notes(t):
    L = []
    if t == "Fall Back":
        assert "after the first Skirmish" in " ".join(rd.TACTICAL_GLOBAL) and "can't play Fall Back" in HILL
        L += ["Not in the first Skirmish,", "on a Hill or in a Forest"] if t not in FOREST else ["Not in the first Skirmish or on a Hill"]
    elif t not in FOREST: L.append("Not in a Forest")
    if t == rd.CHARGE_TACTIC: L.append(f"{_D(rd.WEDGE)} needs this Tactic")
    return L


def card(c, x, y, t, p):
    m = 9; w = CWD - 2 * m; T = rd.TACTICS
    box(c, x, y, CWD, CHT, mix(STEEL, .07), HexColor("#4a4438"), .6)
    c.setFillColor(HexColor(STEEL)); c.rect(x, y - 28, CWD, 28, stroke=0, fill=1); c.setFillColor(WHITE); fs = 15
    while c.stringWidth(_D(t), B, fs) > w - 40: fs -= .25
    c.setFont(B, fs); c.drawString(x + m, y - 19, _D(t)); c.setFont(S, 8.5); c.drawRightString(x + CWD - m, y - 17, f"Player {p}")
    c.setFont(I, 9.5); c.setFillColor(MUTE); c.drawString(x + m, y - 40, rd.TACTIC_NOTES.get(t, ""))
    c1, c2 = x + m + 62, x + m + 62 + 51; y -= 46
    c.setFont(B, 8.5); c.setFillColor(INK)
    for xx, s in ((x + m, "If they play"), (c1, "you gain"), (c2, "they gain")): c.drawString(xx, y - 8, s)
    y -= 12; low = y - (CHT - 58) + 8 + 10 * len(notes(t)); rh = min(23.5, (y - low) / len(T))
    for b in T:
        v = worth(t, b); c.setFillColor(mix(GOOD if v > 0 else BAD if v < 0 else "#8a8072", min(.24, .10 + .05 * abs(v)) if v else .08)); c.rect(x + m - 3, y - rh + 1, w + 6, rh - 1.5, stroke=0, fill=1)
        lines = _D(b).split(" ") if c.stringWidth(_D(b), B, 9) > 58 else [_D(b)]
        for q, (xx, L, col, f) in enumerate(((x + m, lines, "#26221c", B), (c1, *cell(rd.TACTIC_MATRIX[(t, b)][0]), S), (c2, *cell(rd.TACTIC_MATRIX[(t, b)][1]), S))):
            fs = 9 if q == 0 else 8.4; ld = 9.6; yy = y - rh / 2 - fs * .32 + ld * (len(L) - 1) / 2
            c.setFont(f, fs); c.setFillColor(HexColor(col))
            for k, s in enumerate(L): c.drawString(xx, yy - k * ld, s)
        y -= rh
    c.setFont(I, 8.4); c.setFillColor(INK)
    for k, s in enumerate(notes(t)): c.drawString(x + m, y - 9 - 10 * k, s)


def main(out, players):
    c = canvas.Canvas(out, pagesize=(HALF, HT)); c.setTitle("Renown Tactic cards"); x0, y0 = (HALF - PER * CWD) / 2, HT - (HT - DOWN * CHT) / 2
    L = [(t, p) for p in range(1, players + 1) for t in rd.TACTICS]
    for i, (t, p) in enumerate(L):
        if i and i % (PER * DOWN) == 0: c.showPage()
        k = i % (PER * DOWN); card(c, x0 + k % PER * CWD, y0 - k // PER * CHT, t, p)
    c.save(); print("wrote", out, len(L), "cards")


if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "tactic_cards.pdf"), int(sys.argv[2]) if len(sys.argv) > 2 else 4)
