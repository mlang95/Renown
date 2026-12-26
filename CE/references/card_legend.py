#!/usr/bin/env python
# card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards
# use, number colours, unlock crests and pips, Season icons and the card markings. Only icons that appear on a card are
# listed: the text is scanned exactly as track_cards.py prints it (card_icons.runs), so the legend follows the data.
# Usage (from references/, PYTHONPATH = CE):  python card_legend.py [out.pdf] [--data ../renown_data_d10.py]
import os, sys
import ce_paths
import holding_tree_sheet as H
from holding_tree_sheet import _D
import track_cards as T
import card_icons as CI
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor

IH = 22          # icon height (pt) on the legend
FS = 11          # label size


def scan(data):
    """Tokens of every Holding, Monument and Infrastructure text the cards print."""
    ns, R, par = T.load(data)
    N = ns.get("NODES", {})
    names = set()
    for m in (n for n in R if R[n].get("monument")):
        for p in T.routes(m, R, par, N):
            names.update(p)
    toks = []
    for n in sorted(names):
        rr = R[n]
        toks += T.meta_tokens(rr, root=not par.get(n)) + [("br",)] + CI.runs(_D(rr.get("combo") or ""), T.SEASONS) + [("br",)]
    I, lines = T.infra_lines(ns)
    for ln in lines:
        for n in ln:
            toks += CI.runs(_D(I[n].get("empire_bonus") or ""), T.SEASONS) + [("br",)]
    return toks


def build(out, data):
    c = canvas.Canvas(out, pagesize=letter)
    c.setTitle("Renown — card icon legend")
    n = draw(c, data)
    c.save()
    print("card legend ->", out, f"({n} stat icons)")


def draw(c, data, title="Renown · Card icons"):
    """Draw the legend as one letter page on canvas c (table_aids.py prints it too). Returns the stat icon count."""
    toks = scan(data)
    icons = {t[1] for t in toks if t[0] == "i"}
    _ns = T.load(data)[0]; NEW_ECON = bool(_ns.get("NEW_ECON")); HOLD_UP = any((_ns.get("HOLDING_UPKEEP") or {}).values())
    reqs = {(t[1], t[2]) for t in toks if t[0] == "req"}
    samples = {}                                    # first number + icon pair of each colour, as printed on a card
    for a, b in zip(toks, toks[1:]):
        if a[0] == "n" and b[0] == "i" and a[2] not in samples:
            samples[a[2]] = [a, b]

    pw, ph = letter
    M = 42; W = pw - 2 * M
    y = ph - M

    c.setFillColor(H.INK); c.setFont(H.SERIF_B, 20); c.drawString(M, y - 16, title)
    y -= 40

    def section(title):
        nonlocal y
        c.setFillColor(H.INK); c.setFont(H.SERIF_B, 12.5); c.drawString(M, y - 10, title)
        c.setStrokeColor(T.LINEC); c.setLineWidth(0.6); c.line(M, y - 15, M + W, y - 15)
        y -= 24

    def grid(items, cols, rh=IH + 10):
        """items: (draw(x, y_bottom) -> width, label). Fills rows left to right."""
        nonlocal y
        cw = W / cols
        for i, (draw, label) in enumerate(items):
            x = M + (i % cols) * cw
            yb = y - (i // cols) * rh - IH
            w = draw(x, yb)
            c.setFillColor(H.META); c.setFont(H.SERIF, FS); c.drawString(x + w + 7, yb + IH / 2 - FS * .32, label)
        y -= ((len(items) + cols - 1) // cols) * rh + 10

    ic = lambda name: (lambda x, yb: CI.pdf_icon(c, name, x, yb, IH))

    # stats, in card_icons.STATS order, then Extort
    stats = [(word, name) for word, name, _ in CI.STATS] + [("Extort", "extort")]
    seen = []
    for word, name in stats:
        if name in icons and name not in [n for _, n in seen]:
            seen.append((word, name))
    section("Stats")
    grid([(ic(n), w) for w, n in seen], 3)

    # cost line on every box
    section("Cost line (each box)")
    def unlock(x, yb):
        w = CI.pdf_icon(c, "Industry", x, yb, IH)
        return w + 2 + CI.pdf_pips(c, 2, x + w + 2, yb, IH)
    grid([(unlock, "Unlock"), (ic("gold"), "Build cost"), (ic("build_timer"), "Build time")] + ([(ic("upkeep"), "Upkeep")] if HOLD_UP else []), 4)   # Dec 23 2026: Holdings pay no Upkeep

    # unlock: Domain crests and Standing pips
    section("Unlock: Domain and Standing")
    doms = [d for d in ("Industry", "Prowess", "Cunning", "Piety") if any(r[0] == d for r in reqs)]
    grid([(ic(d), _D(d)) for d in doms], 4)
    stand = {v: k for k, v in CI.STAND.items()}
    pips = sorted({n for _, n in reqs})
    grid([((lambda n: lambda x, yb: CI.pdf_pips(c, n, x + 4, yb, IH) + 4)(n), stand[n]) for n in pips], 4)

    # Seasons
    seas = [s for s in ("spring", "summer", "fall", "winter") if s + T.SEASONS in icons]
    if seas:
        section("Seasons")
        grid([(ic(s + T.SEASONS), f"In {s.title()}") for s in seas], 4)

    # number colours, each shown with a real pair from the cards
    section("Numbers")
    def pair(tk):
        def draw(x, yb):
            lay = CI.pdf_layout(c, tk, FS + 1, 1000, H.SERIF, H.SERIF_B, ih=IH)
            CI.pdf_draw(c, lay, x, yb + IH + (CI.pdf_height(lay) - IH) / 2, FS + 1, H.SERIF, H.SERIF_B, H.META)
            return CI.pdf_line_width(lay, 0)
        return draw
    lab = {True: "Green: helps you", False: "Red: hurts you", None: "Black: it depends"}
    grid([(pair(samples[k]), lab[k]) for k in (True, False, None) if k in samples], 3)

    # card markings, drawn as on the cards
    section("On the cards")
    def cube(x, yb):
        c.setStrokeColor(T.LINEC); c.setLineWidth(0.9); c.rect(x + 4, yb + IH / 2 - 5, 10, 10, stroke=1, fill=0); return 18
    def shaded(x, yb):
        c.setFillColor(T.SHAREBG); c.setStrokeColor(T.LINEC); c.setLineWidth(0.6); c.roundRect(x, yb + 2, 30, IH - 4, 3, stroke=1, fill=1); return 30
    def natural(x, yb):
        c.setFillColor(T.BOXBG); c.setStrokeColor(T.NATC); c.setLineWidth(1.2); c.roundRect(x, yb + 2, 30, IH - 4, 3, stroke=1, fill=1); return 30
    def branch(x, yb):
        c.setStrokeColor(T.RED); c.setLineWidth(0.9); c.setDash(2.5, 1.8); c.line(x, yb + IH / 2, x + 30, yb + IH / 2); c.setDash(); return 30
    def tracks(x, yb):
        c.setFillColor(H.MUTE); c.setFont(H.SERIF_I, 9); c.drawString(x, yb + IH / 2 - 3, "+2 tracks"); return c.stringWidth("+2 tracks", H.SERIF_I, 9)
    grid([(cube, "Cube: the highest Holding built"), *([] if NEW_ECON else [(natural, "Green edge: Natural")]),
          (shaded, "Shaded: shared with other cards"), (tracks, "also on 2 other cards"),
          (branch, "Branches here: the Holdings below are shared")], 2)

    c.showPage()
    return len(seen)


if __name__ == "__main__":
    args = sys.argv[1:]
    data = os.path.join(H.HERE, "..", ce_paths.DATA_FILE)
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
    out = args[0] if args else os.path.join("cards", "card_legend.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out, data)
