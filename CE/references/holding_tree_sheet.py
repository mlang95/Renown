#!/usr/bin/env python
# holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print (landscape Letter): one chart per root
# Holding, small charts sharing a page, laid out from the same layout file the board reads (gen_settlement_board.tree_payload)
# and filled from the same records (gen_settlement_board.build): each box shows the Holding, ◆ for a Monument, its
# unlock (Natural / Standing / Infrastructure requirement) and its effect text. Box colour = the unlock's Domain, as on
# the board. Lines follow the builds-into / efficient links, left to right.
# Usage:  python holding_tree_sheet.py [out.pdf] [--data ../renown_data_d10.py]
import os, sys, re
import ce_paths
import display_pdf; display_pdf.install()   # NAME_DISPLAY on every drawn/measured string (before reportlab imports)
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_settlement_board as G

SERIF, SERIF_B, SERIF_I = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
for face, fn in [("EBG", "EBGaramond-Regular.ttf"), ("EBG-B", "EBGaramond-Bold.ttf"), ("EBG-I", "EBGaramond-Italic.ttf")]:
    for base in ("/root/.fonts", os.path.join(HERE, "fonts"), "fonts", "."):
        p = os.path.join(base, fn)
        if os.path.exists(p):
            try:
                pdfmetrics.registerFont(TTFont(face, p))
                if face == "EBG": SERIF = "EBG"
                elif face == "EBG-B": SERIF_B = "EBG-B"
                elif face == "EBG-I": SERIF_I = "EBG-I"
            except Exception:
                pass
            break

# the board's palette (10_table.js treeHTML: DC / EC)
DC = {"Industry": "#2E5A8C", "Prowess": "#9E2B25", "Cunning": "#3a3a40", "Piety": "#C6A024"}
EC = "#6a6a72"
INK = HexColor("#26262e"); META = HexColor("#33333b"); MUTE = HexColor("#7a7a82"); PAPER = HexColor("#faf8f3")
MONO_BG = HexColor("#fff6d8"); UNLOCK = HexColor("#55555d")
ST_ORDER = ["Rising", "Established", "Sovereign"]

PW, PH = landscape(letter)
M = 26          # margin
CG = 22         # column gap (room for the link lines)
RG = 6          # row gap
HEAD = 30       # a chart's heading
GAP = 14        # between two charts on one page
FS = 11.0       # largest type


def wrap(c, text, font, size, maxw):
    words, out, cur = [w for w in re.split(r"[ \t\r\n]+", _D(str(text))) if w], [], ""      # a no-break space keeps its words together
    for w in words:
        t = (cur + " " + w).strip()
        if c.stringWidth(t, font, size) <= maxw:
            cur = t
        else:
            if cur: out.append(cur)
            cur = w
    if cur: out.append(cur)
    return out


def domain_of(unlock):
    """The board's rule: the Domain of the highest Standing named in the unlock (ties: the first listed)."""
    best, bk = "", -1
    for m in re.finditer(r"(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)", unlock or ""):
        k = ST_ORDER.index(m.group(1))
        if k > bk: bk, best = k, m.group(2)
    return best or next((d for d in DC if d in (unlock or "")), "")


def box_lines(c, r, natural, w, fs, shown=()):
    """[(font, size, colour, text)] for one box, wrapped to width w."""
    out = []
    head = _D(r["name"]) + ("\u00a0◆" if r.get("monument") else "")
    for ln in wrap(c, head, SERIF_B, fs + 1.2, w):
        out.append((SERIF_B, fs + 1.2, INK, ln))
    un = r.get("unlock_raw") or ""
    un = "" if un.strip() in ("", "-", "—") else un
    tags = ([" or ".join(_D(x) for x in r["terrain"])] if r.get("root") and r.get("terrain") else []) + (["Natural"] if natural else []) + (["Hamlet only"] if r.get("hamlet_only") else []) + ([un] if un else []) + (["Requires " + r["mreq_raw"]] if r.get("mreq_raw") and r["mreq_raw"].strip() not in ("-", "—") else [])
    ps = [_D(p) for p in r.get("efficient") or []]
    if ps and not r.get("hamlet_only") and not any(p in shown for p in r["efficient"]):       # its parents are on other charts: name them
        tags.append("Builds on " + (", ".join(ps[:-1]) + " or " if ps[1:] else "") + ps[-1])
    if tags:
        for ln in wrap(c, " · ".join(tags), SERIF_I, fs - 0.4, w):
            out.append((SERIF_I, fs - 0.4, UNLOCK, ln))
    body = r.get("combo") or "—"
    for ln in wrap(c, body, SERIF, fs, w):
        out.append((SERIF, fs, META, ln))
    return out


def lines_h(lines):
    return sum(sz * 1.18 for _, sz, _, _ in lines)


def layout(c, chart, recs, natural, fs, avail_w):
    N = chart["nodes"]
    ks = [k for k in N if k in recs]
    mc = max(N[k][0] for k in ks); mr = max(N[k][1] for k in ks)
    NW = (avail_w - mc * CG) / (mc + 1)
    inner = NW - 9
    L = {k: box_lines(c, recs[k], k in natural, inner, fs, N) for k in ks}
    RH = [0.0] * (mr + 1)
    for k in ks:
        RH[N[k][1]] = max(RH[N[k][1]], lines_h(L[k]) + 8)
    RH = [h or 20 for h in RH]
    RY = []
    for i, h in enumerate(RH):
        RY.append(RY[i - 1] + RH[i - 1] + RG if i else 0)
    return ks, mc, mr, NW, L, RH, RY, RY[mr] + RH[mr]


def pages(c, charts, recs, natural):
    """[[(chart, type size)]]: a big chart fills a page at the largest type that fits; small ones share a page, in order."""
    room, out, left = (PH - M) - (M + 4), [], 0
    for ch in charts:
        fs = FS
        while True:
            need = HEAD + layout(c, ch, recs, natural, fs, PW - 2 * M)[-1]
            if need <= room or fs <= 4.6: break
            fs -= 0.2
        if out and fs == FS and need + GAP <= left:
            out[-1].append((ch, fs)); left -= need + GAP
        else:
            out.append([(ch, fs)]); left = room - need
    return out


def draw_chart(c, chart, recs, natural, edges, top, fs, first):
    """Draws the chart with its heading at `top`; returns the y of its lower edge."""
    title = chart["title"]
    N = chart["nodes"]
    # header: the root's name, its Holding count and Domain counts, as the board's section heading
    ks0 = [k for k in N if k in recs]
    counts = {}
    for k in ks0:
        d = domain_of(recs[k].get("unlock_raw"))
        if d: counts[d] = counts.get(d, 0) + 1
    c.setFillColor(INK); c.setFont(SERIF_B, 17); c.drawString(M, top - 14, _D(title))
    x = M + c.stringWidth(_D(title), SERIF_B, 17) + 10
    c.setFont(SERIF, 9.5); c.setFillColor(MUTE)
    sub = f"{len(ks0)} Holding" + ("s" if len(ks0) != 1 else "")
    c.drawString(x, top - 13, sub); x += c.stringWidth(sub, SERIF, 9.5) + 10
    for d in DC:
        if counts.get(d):
            c.setFillColor(HexColor(DC[d])); c.circle(x + 3, top - 10, 3, stroke=0, fill=1)
            c.setFillColor(META); t = f"{d} {counts[d]}"; c.drawString(x + 9, top - 13, t); x += c.stringWidth(t, SERIF, 9.5) + 18
    if first:
        c.setFont(SERIF_I, 7.5); c.setFillColor(MUTE)
        c.drawRightString(PW - M, top - 5, "color = unlock Domain · ◆ = Monument")
        if COSTS: c.setFont(SERIF, 8.5); c.setFillColor(META); c.drawRightString(PW - M, top - 15, COSTS)
    c.setStrokeColor(INK); c.setLineWidth(1.2); c.line(M, top - 20, PW - M, top - 20)

    ks, mc, mr, NW, L, RH, RY, H = layout(c, chart, recs, natural, fs, PW - 2 * M)
    y0 = top - HEAD
    px = lambda k: (M + N[k][0] * (NW + CG), y0 - RY[N[k][1]])     # top-left corner
    hgt = lambda k: RH[N[k][1]]
    col = lambda k: HexColor(DC.get(domain_of(recs[k].get("unlock_raw")), EC))

    # links first (under the boxes): forward links only, parent's right edge -> child's left edge, elbow in the gap
    E = {k: list(v) for k, v in edges.items()}
    for p, k in chart.get("links", []):
        E.setdefault(p, []).append(k)
    incoming = {}
    for p in ks:
        for k in E.get(p, []):
            if k in N and k in recs and N[k][0] > N[p][0]:
                incoming.setdefault(k, []).append(p)
    for k, ps in incoming.items():
        ps.sort(key=lambda q: (N[q][1], N[q][0]))
        kx, ky = px(k)
        n = len(ps)
        for i, p in enumerate(ps):
            sx, sy = px(p)
            ax, ay = sx + NW, sy - hgt(p) / 2
            ex = kx
            ey = ky - hgt(k) / 2 if n == 1 else ky - 10 - (hgt(k) - 18) * (i / max(1, n - 1))
            mx = ex - CG / 2
            c.setStrokeColor(col(p)); c.setLineWidth(0.9)
            path = c.beginPath(); path.moveTo(ax, ay); path.lineTo(mx, ay); path.lineTo(mx, ey); path.lineTo(ex - 3.5, ey)
            c.drawPath(path, stroke=1, fill=0)
            c.setFillColor(col(p)); a = c.beginPath(); a.moveTo(ex, ey); a.lineTo(ex - 4, ey + 2.4); a.lineTo(ex - 4, ey - 2.4); a.close()
            c.drawPath(a, stroke=0, fill=1)

    for k in ks:
        x, y = px(k); h = hgt(k); r = recs[k]
        c.setFillColor(MONO_BG if r.get("monument") else PAPER); c.setStrokeColor(col(k)); c.setLineWidth(1.3)
        c.roundRect(x, y - h, NW, h, 3, stroke=1, fill=1)
        c.setFillColor(col(k)); c.rect(x, y - h, 3, h, stroke=0, fill=1)        # Domain band on the left edge
        yy = y - 4
        for font, sz, colr, ln in L[k]:
            yy -= sz * 1.05
            c.setFont(font, sz); c.setFillColor(colr); c.drawString(x + 6, yy, ln)
            yy -= sz * 0.13
    return y0 - H


G_NS = {}
COSTS = ""


def costs(recs, shown):
    """The Build cost and Timer of each Standing, when every Holding shown follows it: one line for the whole tree."""
    by = {}
    for k in shown:
        r = recs[k]; st = [x for x in ST_ORDER if x in (r.get("unlock_raw") or "")]
        by.setdefault("Monument" if r.get("monument") else st[-1] if st else "No Standing", set()).add((r.get("build_cost"), r.get("build_time")))
    if any(len(v) != 1 for v in by.values()): return ""
    row = [(k, *next(iter(by[k]))) for k in ("No Standing", "Rising", "Established", "Monument") if k in by]
    return "Cost / Build Timer:  " + "  ·  ".join(f"{k} {a:,} / {b}" for k, a, b in row)


def build(out, data):
    global G_NS
    ns = G.load(data)
    G_NS = ns
    if "renown_data" not in sys.modules:   # display_pdf / display layer read renown_data: hand it this data
        import types
        m = types.ModuleType("renown_data"); m.__dict__.update(ns); sys.modules["renown_data"] = m
    res = G.build(ns)
    recs, natural = res[0], set(res[1])
    tree = G.tree_payload(ns, HERE)
    if not tree:
        sys.exit("holding_tree_sheet: no layout file next to gen_settlement_board.py — nothing to draw")
    recs = {k: v for k, v in recs.items() if not v.get("deprecated")}
    global COSTS; COSTS = costs(recs, {k for ch in tree["charts"] for k in ch["nodes"] if k in recs})
    c = canvas.Canvas(out, pagesize=(PW, PH))
    c.setTitle("Renown — Holding Tree")
    charts = [ch for ch in tree["charts"] if any(k in recs for k in ch["nodes"])]
    P = pages(c, charts, recs, natural); ver = str(ns.get("VERSION", ""))
    for pg in P:
        y = PH - M + GAP
        for i, (ch, fs) in enumerate(pg):
            y = draw_chart(c, ch, recs, natural, tree["edges"], y - GAP, fs, i == 0)
        c.setFont(SERIF_I, 6.5); c.setFillColor(MUTE)
        c.drawString(M, M - 12, "Renown — Holding tree · " + ", ".join(_D(ch["title"]) for ch, _ in pg))
        if ver: c.drawRightString(PW - M, M - 12, "v" + ver)
        c.showPage()
    c.save()
    print(f"holding tree -> {out}  ({len(charts)} charts, {len(P)} pages)")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    data = os.path.join(HERE, "..", ce_paths.DATA_FILE)
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
    out = args[0] if args else os.path.join("cards", "holding_tree.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out, data)
