#!/usr/bin/env python
# holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print: one chart per page (landscape
# Letter), one chart per root Holding, laid out from the same layout file the board reads (gen_settlement_board.tree_payload)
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


def wrap(c, text, font, size, maxw):
    words, out, cur = _D(str(text)).split(), [], ""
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


def box_lines(c, r, natural, w, fs):
    """[(font, size, colour, text)] for one box, wrapped to width w."""
    out = []
    head = _D(r["name"]) + (" ◆" if r.get("monument") else "")
    for ln in wrap(c, head, SERIF_B, fs + 1.2, w):
        out.append((SERIF_B, fs + 1.2, INK, ln))
    un = r.get("unlock_raw") or ""
    un = "" if un.strip() in ("", "-", "—") else un
    tags = (["Natural"] if natural else []) + (["Hamlet only"] if r.get("hamlet_only") else []) + ([un] if un else []) + (["Requires " + r["mreq_raw"]] if r.get("mreq_raw") and r["mreq_raw"].strip() not in ("-", "—") else [])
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
    L = {k: box_lines(c, recs[k], k in natural, inner, fs) for k in ks}
    RH = [0.0] * (mr + 1)
    for k in ks:
        RH[N[k][1]] = max(RH[N[k][1]], lines_h(L[k]) + 8)
    RH = [h or 20 for h in RH]
    RY = []
    for i, h in enumerate(RH):
        RY.append(RY[i - 1] + RH[i - 1] + RG if i else 0)
    return ks, mc, mr, NW, L, RH, RY, RY[mr] + RH[mr]


def draw_chart(c, chart, recs, natural, edges):
    title = chart["title"]
    N = chart["nodes"]
    top = PH - M
    # header: the root's name, its Holding count and Domain counts, as the board's section heading
    ks0 = [k for k in N if k in recs]
    counts = {}
    for k in ks0:
        d = domain_of(recs[k].get("unlock_raw"))
        if d: counts[d] = counts.get(d, 0) + 1
    c.setFillColor(INK); c.setFont(SERIF_B, 17); c.drawString(M, top - 14, _D(title))
    x = M + c.stringWidth(_D(title), SERIF_B, 17) + 10
    c.setFont(SERIF, 9.5); c.setFillColor(MUTE)
    sub = f"{len(ks0)} Holdings"
    c.drawString(x, top - 13, sub); x += c.stringWidth(sub, SERIF, 9.5) + 10
    for d in DC:
        if counts.get(d):
            c.setFillColor(HexColor(DC[d])); c.circle(x + 3, top - 10, 3, stroke=0, fill=1)
            c.setFillColor(META); t = f"{d} {counts[d]}"; c.drawString(x + 9, top - 13, t); x += c.stringWidth(t, SERIF, 9.5) + 18
    c.setFont(SERIF_I, 7.5); c.setFillColor(MUTE)
    c.drawRightString(PW - M, top - 13, "Renown · Holding tree · colour = unlock Domain · ◆ = Monument")
    c.setStrokeColor(INK); c.setLineWidth(1.2); c.line(M, top - 20, PW - M, top - 20)

    avail_w, avail_h = PW - 2 * M, (top - 30) - (M + 4)
    fs = 9.0     # largest type that fits the page; shrinks for the big charts
    while True:
        ks, mc, mr, NW, L, RH, RY, H = layout(c, chart, recs, natural, fs, avail_w)
        if H <= avail_h or fs <= 4.6: break
        fs -= 0.2
    y0 = top - 30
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
    c.setFont(SERIF_I, 6.5); c.setFillColor(MUTE)
    c.drawString(M, M - 12, f"Renown — Holding tree · {_D(title)}")
    ver = str(G_NS.get("VERSION", ""))
    if ver: c.drawRightString(PW - M, M - 12, "v" + ver)


G_NS = {}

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
    c = canvas.Canvas(out, pagesize=(PW, PH))
    c.setTitle("Renown — Holding Tree")
    n = 0
    for chart in tree["charts"]:
        if not any(k in recs for k in chart["nodes"]):
            continue
        draw_chart(c, chart, recs, natural, tree["edges"]); c.showPage(); n += 1
    c.save()
    print(f"holding tree -> {out}  ({n} charts)")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    data = os.path.join(HERE, "..", ce_paths.DATA_FILE)
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
    out = args[0] if args else os.path.join("cards", "holding_tree.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out, data)
