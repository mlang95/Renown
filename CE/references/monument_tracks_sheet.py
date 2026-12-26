#!/usr/bin/env python
# monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays
# out (data MONUMENT_TRACK_OBJECTIVE), the starting Holding(s) its track grows from, its unlock and its effect. The
# introductory layer above the Holding tree (holding_tree_sheet.py): pick a Monument to aim for, then read that starting
# Holding's tree page for the detail. Tracks come from the same build links the board's Holding tree draws
# (gen_settlement_board.tree_payload edges). A Monument marked hamlet_only (Manor House) keeps only the routes a Hamlet
# allows: starting with a Holding that may start a Hamlet, Natural after that. Grouped by the Monument's unlock Domain (the board's colour rule).
# Usage:  python monument_tracks_sheet.py [out.pdf] [--data ../renown_data_d10.py]
import os, sys
import ce_paths
import holding_tree_sheet as H          # fonts, palette, wrap, domain_of, the data loading
from holding_tree_sheet import _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor

# portrait by default: every row needs two lines at least, so page height sets the type size (Nov 28 2026: portrait 9.4pt,
# landscape 8.1pt). MT_ORIENT=landscape prints it landscape.
PW, PH = landscape(letter) if os.environ.get("MT_ORIENT") == "landscape" else letter
M = 28
DOM_ORDER = ["Industry", "Prowess", "Cunning", "Piety", ""]
RULE = HexColor("#e3ded2")


def tracks(m, par):
    """Every chain from a starting Holding to Monument m (list of names, start first)."""
    ps = par.get(m, [])
    if not ps:
        return [[m]]
    out = []
    for p in ps:
        for t in tracks(p, par):
            out.append(t + [m])
    return out


def draw(c, data):
    """Draw the Monument Tracks pages on canvas c (each page sets its own size); returns (count, body size)."""
    ns = H.G.load(data)
    H.G_NS = ns
    if "renown_data" not in sys.modules:
        import types
        mod = types.ModuleType("renown_data"); mod.__dict__.update(ns); sys.modules["renown_data"] = mod
    res = H.G.build(ns)
    R = {k: v for k, v in res[0].items() if not v.get("deprecated")}
    tree = H.G.tree_payload(ns, H.HERE)
    par = {}
    for p, ks in tree["edges"].items():
        for k in ks:
            if p in R and k in R and p not in par.get(k, []):
                par.setdefault(k, []).append(p)
    NODES = ns.get("NODES", {})
    OBJ = ns.get("MONUMENT_TRACK_OBJECTIVE", {}) or {}
    mons = [n for n, r in R.items() if r.get("monument")]
    rows = []
    for m in mons:
        dom = H.domain_of(R[m].get("unlock_raw"))
        paths = tracks(m, par)
        if NODES.get(m, {}).get("hamlet_only"):   # built only in a Hamlet: a route must start with a Holding that may start a
            # Hamlet (efficient into "Hamlet", as the board's hamletRoot) and be Natural all the way (a Hamlet takes Natural only)
            def _ham_root(x):
                e = NODES.get(x, {}).get("efficient")
                return "Hamlet" in ([e] if isinstance(e, str) else list(e or []))
            paths = [pth for pth in paths if _ham_root(pth[0]) and all(R[x].get("natural") for x in pth[1:])] or paths
        starts = []
        for pth in paths:
            if pth[0] not in starts:
                starts.append(pth[0])
        rows.append((DOM_ORDER.index(dom) if dom in DOM_ORDER else 4, dom, m, starts))
    rows.sort(key=lambda r: (r[0], _D(r[2])))
    missing = [m for m in mons if m not in OBJ]
    if missing:
        print("  monument tracks: no MONUMENT_TRACK_OBJECTIVE for " + ", ".join(sorted(missing)))

    top = PH - M
    W = PW - 2 * M
    wM = 150 if PW > PH else 132       # Monument column
    wT = round((W - wM - 14) * 0.5)    # objective column; the effect takes the rest
    wE = W - wM - wT - 14

    def row_lines(m, starts, fs):
        r = R[m]
        a = [_D(m) + " ◆"]
        un = r.get("unlock_raw") or ""
        a2 = H.wrap(c, un, H.SERIF_I, fs - 1.0, wM - 8) if un.strip() not in ("", "-", "—") else []
        b = H.wrap(c, OBJ.get(m) or "—", H.SERIF, fs, wT)
        lead = "Starts from " if len(starts) == 1 else "Starts from any of "
        b2 = H.wrap(c, lead + ", ".join(_D(x) for x in starts), H.SERIF_I, fs - 1.0, wT)
        e = H.wrap(c, r.get("combo") or "—", H.SERIF, fs - 0.8, wE)
        h = max(len(a) * (fs + 0.6) * 1.15 + len(a2) * (fs - 1.0) * 1.15,
                len(b) * fs * 1.2 + len(b2) * (fs - 1.0) * 1.15,
                len(e) * (fs - 0.8) * 1.15) + 7
        return a, a2, b, b2, e, h

    # two pages: Industry + Prowess, then Cunning + Piety (+ any other); one type size for both, the largest that fits
    pages = [[r for r in rows if r[1] in ("Industry", "Prowess")], [r for r in rows if r[1] not in ("Industry", "Prowess")]]
    pages = [pg for pg in pages if pg]
    avail = (top - 34) - (M + 6)
    def fits(pg, fs):
        return sum(row_lines(m, s, fs)[-1] for _, _, m, s in pg) + 18 * len(set(r[1] for r in pg)) <= avail
    fs = 11.0
    while fs > 5.0 and not all(fits(pg, fs) for pg in pages):
        fs -= 0.1

    for pi, pg in enumerate(pages, 1):
        c.setPageSize((PW, PH))
        c.setFillColor(H.INK); c.setFont(H.SERIF_B, 18); c.drawString(M, top - 16, "Monument Tracks")
        c.setFont(H.SERIF_I, 8.5); c.setFillColor(H.MUTE)
        c.drawRightString(PW - M, top - 9, f"{len(mons)} Monuments · pick one to build toward · " + ("Front" if pi == 1 else "Back") + " (print double-sided)")
        c.drawRightString(PW - M, top - 19, "color = unlock Domain · the route: that starting Holding's page in the Holding tree")
        c.setStrokeColor(H.INK); c.setLineWidth(1.2); c.line(M, top - 25, PW - M, top - 25)
        y = top - 34
        last = None
        for _, dom, m, starts in pg:
            col = HexColor(H.DC.get(dom, H.EC))
            if dom != last:
                last = dom
                c.setFillColor(col); c.rect(M, y - 13, W, 14, stroke=0, fill=1)
                c.setFillColor(HexColor("#ffffff")); c.setFont(H.SERIF_B, 10)
                c.drawString(M + 6, y - 9.5, (dom or "Other") + " Monuments")
                c.setFont(H.SERIF, 8)
                c.drawString(M + wM, y - 9.5, "What the track builds toward")
                c.drawString(M + wM + wT + 14, y - 9.5, "Monument effect")
                y -= 18
            a, a2, b, b2, e, h = row_lines(m, starts, fs)
            c.setFillColor(col); c.rect(M, y - h + 2, 2.5, h - 2, stroke=0, fill=1)
            yy = y - fs
            c.setFont(H.SERIF_B, min(fs + 0.6, (fs + 0.6) * (wM - 10) / max(c.stringWidth(a[0], H.SERIF_B, fs + 0.6), 1)))   # a long name shrinks to keep its diamond beside it
            for ln in a:
                c.drawString(M + 6, yy, ln); yy -= (fs + 0.6) * 1.15
            c.setFillColor(H.UNLOCK); c.setFont(H.SERIF_I, fs - 1.0)
            for ln in a2:
                c.drawString(M + 6, yy, ln); yy -= (fs - 1.0) * 1.15
            yy = y - fs
            c.setFillColor(H.META); c.setFont(H.SERIF, fs)
            for ln in b:
                c.drawString(M + wM, yy, ln); yy -= fs * 1.2
            c.setFillColor(H.UNLOCK); c.setFont(H.SERIF_I, fs - 1.0)
            for ln in b2:
                c.drawString(M + wM, yy, ln); yy -= (fs - 1.0) * 1.15
            yy = y - fs + 0.4
            c.setFillColor(H.META); c.setFont(H.SERIF, fs - 0.8)
            for ln in e:
                c.drawString(M + wM + wT + 14, yy, ln); yy -= (fs - 0.8) * 1.15
            c.setStrokeColor(RULE); c.setLineWidth(0.4)
            c.line(M, y - h + 1, PW - M, y - h + 1)
            y -= h
        c.setFont(H.SERIF_I, 6.5); c.setFillColor(H.MUTE)
        c.drawString(M, M - 12, "Renown — Monument Tracks (" + ("Front" if pi == 1 else "Back") + ")")
        ver = str(ns.get("VERSION", ""))
        if ver:
            c.drawRightString(PW - M, M - 12, "v" + ver)
        c.showPage()
    return len(mons), fs


def build(out, data):
    c = canvas.Canvas(out, pagesize=(PW, PH))
    c.setTitle("Renown — Monument Tracks")
    n, fs = draw(c, data)
    c.save()
    print(f"monument tracks -> {out}  ({n} Monuments, body {fs:.1f}pt)")


if __name__ == "__main__":
    args = sys.argv[1:]
    data = os.path.join(H.HERE, "..", ce_paths.DATA_FILE)
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
    out = args[0] if args else os.path.join("cards", "monument_tracks.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out, data)
