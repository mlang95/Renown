#!/usr/bin/env python
# court_mat.py - the Court Phase board (Dec 22 2026), 17 x 11 in, the Realm panel's size.
#   Staging repeats the Realm panel's Domain tracks: an Edict goes on its player's value, so each row reads highest first (ties
#   clockwise from the Host). For each session its Edicts move to the voting spaces, with places for the base Authority, the Supports
#   and the Opposes (Influence tokens); then each token waits on its result in that Domain's table until it resolves.
#   Below: each Court session with its Domain's results (net Authority) and a reminder of each action (rd.ACTION_REMINDERS).
# An Edict is a token in its player's colour.
# <out>_letter.pdf = two portrait letter pages to tape edge to edge; <out>_11x17.pdf = the board on one page.
# Texts, costs and thresholds come from renown_data; the steps from RULES_push_simple.md.
# Usage:  python court_mat.py [out-stem]      (default: cards/court_mat)
import os, re, sys
from realm_panel import (text, height, box, mix, rd, RX, CI, DB, S, B, I, INK, MUTE, FRAME, WHITE, HexColor, _D, canvas,
                         HALF, HT, EDGE, JOIN, W)

TH = rd.ENVOY_OUTCOME_THRESHOLDS
ZONE = {"Condemned": "#9E2B25", "Failed": "#7d7566", "Passed": "#C6A024", "Endorsed": "#3f7a35"}
SPAN = {"Condemned": f"{TH['Condemned']} or less", "Failed": f"{TH['Condemned'] + 1} to {TH['Failed']}",
        "Passed": f"{TH['Passed']} to {TH['Endorsed'] - 1}", "Endorsed": f"{TH['Endorsed']} or more"}
ROWS, RH, NW = 4, 78, 14                        # voting spaces, used again each session; row pitch, number
GAP = 14; CW = (W - GAP) / 2                   # two columns a page
FS_MAX, FS_MIN = 12.0, 7.4                      # results and actions: the largest size at which every column fits
INKC = {d: ("#7d5e0c" if d == "Piety" else DB.DOMC[d]) for d in DB.DOMAINS}


def minus(s): return re.sub(r"(?<![\d,])(\d{4,})(?!\d)", lambda m: f"{int(m.group(1)):,}", re.sub(r"(?<![\w])-(?=\d)", "\u2212", s))
DOMS = list(rd.COURT_SESSIONS); assert sorted(DOMS) == sorted(DB.DOMAINS)


def results(d):
    o = rd.ENVOY_OUTCOMES[d]; out = []
    for z in ZONE:
        t = minus(o[z.lower()]).rstrip(".")
        if z == "Endorsed":                     # an action whose Endorse differs from its Domain's is named
            odd = {}
            for n, a in rd.ACTIONS.items():
                e = (a.get("endorsed") or "").rstrip(".")
                if a.get("domain") == d and e and minus(e).lower() != t.lower(): odd.setdefault(minus(e), []).append(n)
            t += "".join(f" ({', '.join(ns)}: {e})" for e, ns in odd.items())
        out.append((z, t))
    return out


def standing(a): return next((t for _, t in DB.TIERS if str(a.get("requires") or "").startswith(t)), "")


def by_standing(d):
    """The Domain's actions, those that need no Standing first."""
    return sorted(((n, a) for n, a in rd.ACTIONS.items() if a.get("domain") == d), key=lambda x: ["", *(t for _, t in DB.TIERS)].index(standing(x[1])))


def actions(d):
    L = by_standing(d); cost = lambda a: re.sub(r"\s*\(see [^)]*\)", "", str(a.get("cost") or "None"))
    cs = {cost(a) for _, a in L}; same = cs.pop() if len(cs) == 1 else None
    rows = []
    for n, a in L:
        r = str(a.get("requires") or "").replace(" " + d, ""); c = cost(a)
        tag = "; ".join(x for x in (r, None if same or c in ("None", "0 gold") else c[0].upper() + c[1:]) if x)
        rows.append((f"**{n}** ({tag}): " if tag else f"**{n}:** ") + minus(rd.ACTION_REMINDERS[n]))
    return ("Actions" + (f" \u2014 {minus(same)} each" if same and same != "None" else "")), rows


def staging(c, x, y, h):
    """The Realm panel's four Domain tracks again, in session order: an Edict goes on its player's value. h: height in all."""
    ph = h / len(DOMS); top = DB.DOMAIN_MAX; w = W / top; th = ph - 17; mark = dict(DB.TIERS)      # from 1, as on the Realm panel: every Domain starts at 1
    for j, d in enumerate(DOMS):
        t = y - j * ph; ink = HexColor(INKC[d])
        CI.pdf_icon(c, d, x, t - 12, 13); c.setFont(B, 10.5); c.setFillColor(ink); c.drawString(x + 17, t - 9, d)
        c.setFont(I, 9); c.setFillColor(MUTE); c.drawRightString(x + W, t - 9, "highest first")
        t -= 14
        for k in range(1, top + 1):
            box(c, x + (k - 1) * w, t, w, th, mix(DB.DOMC[d], .10 + .40 * k / top)); c.setFillColor(INK); c.setFont(B, 9); c.drawString(x + (k - 1) * w + 3.5, t - 9.5, str(k))
        for k, nm in mark.items():
            c.setStrokeColor(ink); c.setLineWidth(2); c.rect(x + (k - 1) * w + 1, t - th + 1, w - 2, th - 2, stroke=1, fill=0)
            c.setFont(B, 6.6); c.setFillColor(INK); c.drawRightString(x + k * w - 3, t - 9, nm)


def slots(c, x, y):
    """The voting spaces; the y below them."""
    bw = W - NW; w = (bw * .13, bw * .19, bw * .34, bw * .34); bx = [x + NW + sum(w[:i]) for i in range(4)]; h = RH - 5
    c.setFillColor(INK); c.setFont(B, 9.5)
    for b, q, t in zip(bx, w, (_D("Envoy"), "Base Authority", "+ Supports", "\u2212 Opposes")): c.drawCentredString(b + q / 2 - 1.5, y, t)
    for i in range(ROWS):
        t = y - 5 - i * RH
        c.setFillColor(INK); c.setFont(B, 11); c.drawString(x, t - h / 2 - 4, str(i + 1))
        c.setDash(2, 2); box(c, bx[0], t, w[0] - 3, h, WHITE, INK, .7); c.setDash()
        for b, q, f in zip(bx[1:], w[1:], ("#8f8672", ZONE["Endorsed"], ZONE["Condemned"])): box(c, b, t, q - 3, h, mix(f, .14), HexColor(f), .8)
    return y - 5 - ROWS * RH


def column(c, d, x, y, num, fs=None):
    ink = HexColor(INKC[d]); topic = rd.COURT_SESSIONS[d]
    CI.pdf_icon(c, d, x, y - 4, 16); c.setFont(B, 14); c.setFillColor(ink); c.drawString(x + 21, y, f"{num}. {d}")
    c.setFont(I, 9); c.setFillColor(MUTE); c.drawString(x + 21, y - 12, _D(topic)); c.drawRightString(x + CW, y - 12, f"highest {d} first")
    y -= 18
    if fs is None: fs = min(next(f / 10 for f in range(int(FS_MAX * 10), int(FS_MIN * 10) - 1, -1) if f == int(FS_MIN * 10) or below(c, q, x, y, ink, f / 10, False) >= EDGE) for q in DOMS)
    return below(c, d, x, y, ink, fs) - EDGE, fs


def below(c, d, x, y, ink, FS, draw=True):
    """Results and actions under a column's rows; the y where they end."""
    lw = 104                                    # room for tokens beside the name
    for z, t in results(d):
        h = max(height(c, t, CW - lw - 6, FS) + 4, 27)
        if draw:
            c.setFillColor(HexColor(ZONE[z])); c.rect(x, y - h, lw, h - 1, stroke=0, fill=1)
            c.setFillColor(WHITE); c.setFont(B, 8.4); c.drawString(x + 4, y - 9, z); c.setFont(S, 7.8); c.drawString(x + 4, y - 18, minus(SPAN[z]))
            text(c, t, x + lw + 5, y - 9, CW - lw - 6, FS)
        y -= h
    y -= 13
    nm, rows = actions(d)
    if draw: c.setFont(B, 10); c.setFillColor(ink); c.drawString(x, y, _D(nm))
    y -= FS + 3.5
    for r in rows: y = text(c, r, x, y, CW, FS, draw=draw) - 2
    return y + FS


def page(c, x, k):
    """k = 0 left (the first half of the steps, staging, two sessions), 1 right (the rest, the voting spaces, two sessions)."""
    steps = [t for a, _ in RX.steps("Envoy Phase") for t in (DOMS if a == "Vote" else [re.sub(r" (Phase|Step)$", "", a)])]
    n = (len(steps) + 1) // 2; part = steps[k * n:(k + 1) * n]
    y = HT - EDGE - 10; col = HexColor("#5a4f72")
    if k == 0: c.setFont(B, 12); c.setFillColor(col); c.drawString(x, y, _D("Envoy Phase"))
    y -= 5; w = W / n
    for i, t in enumerate(part): box(c, x + i * w, y, w, 24, mix("#5a4f72", .18), col, .8); c.setFillColor(INK); c.setFont(B, 10.5); c.drawCentredString(x + (i + .5) * w, y - 15.5, _D(t))
    y -= 24 + 14
    if k == 0: staging(c, x, y + 8, ROWS * RH + 13); y -= 5 + ROWS * RH
    else: y = slots(c, x, y)
    y -= 14
    return [column(c, d, x + j * (CW + GAP), y, 2 * k + j + 1) for j, d in enumerate(DOMS[2 * k:2 * k + 2])]


def main(stem):
    room = {}
    for kind in ("letter", "11x17"):
        two = kind == "letter"; out = f"{stem}_{kind}.pdf"; c = canvas.Canvas(out, pagesize=(HALF if two else 2 * HALF, HT)); c.setTitle("Renown Court board")
        L = page(c, EDGE, 0)
        if two: c.showPage()
        L += page(c, JOIN if two else HALF + JOIN, 1); c.showPage()
        c.save(); room = dict(zip(DOMS, ((round(v), f) for v, f in L))); print("wrote", out, "| room below each column (pt), text size", room)
    assert min(v for v, _ in room.values()) >= 0, "a column runs off the page"


if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "court_mat"))
