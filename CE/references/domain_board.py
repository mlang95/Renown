#!/usr/bin/env python
# domain_board.py - landscape Domain Standing Board.
#   * 4 Domain tracks 1-10 (tier marks: Rising 3, Established 6, Sovereign 10)
#   * Season count track 1-RENOWN_MAX with Era demarcations (Founding/Ascension/Eminence/Zenith/Collapse)
#   * Domain standing definitions + Era standing table
# Data-driven from renown_data. Usage: python domain_board.py [out.pdf]
import sys, os
import display_pdf; display_pdf.install()   # NAME_DISPLAY on every drawn/measured string (before reportlab imports)
display_pdf.install_note(4)
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import renown_data as rd
from rich_text import rich_wrap, draw_rich   # bold lead-in labels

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
            except Exception: pass
            break

DOMAINS = ["Industry", "Prowess", "Cunning", "Piety"]
DOMC = {"Industry": "#2E5A8C", "Prowess": "#9E2B25", "Cunning": "#3a3a42", "Piety": "#C6A024"}
ERA_COL = ["#7d7566", "#6f7a52", "#5f7360", "#5a4f72", "#6e3a34"]   # Founding … Zenith, Collapse (Dec 5 2026)
INK = HexColor("#2b2620"); MUTE = HexColor("#6f6f77"); TAG = HexColor("#8a8072")
PARCH = HexColor("#f4efe4"); FRAME = HexColor("#c9bfa8"); LINE = HexColor("#e6e2d8")

PW, PH = landscape(letter)
MX, MY = 28, 26
def _c(h): return HexColor(h)

# tier thresholds on the domain track (STANDING_THRESHOLDS; Untested is the start, not a mark)
_ST = getattr(rd, "STANDING_THRESHOLDS", {"Untested": 1, "Rising": 3, "Established": 6, "Sovereign": 10})
TIERS = [(_ST[k], k) for k in ("Rising", "Established", "Sovereign")]
DOMAIN_MAX = _ST["Sovereign"]

TIER_COL = {"Primitive": "#6f7a52", "Developed": "#5f7360", "Sophisticated": "#4f6a72", "Prodigious": "#5e5478", "Wondrous": "#8c6a1a"}
SLOTBG = HexColor("#efe9db")

def infra_tracker(c, x, y, w):
    """Shared infrastructure tracker with inline effect text (markers sit on the row)."""
    c.setFont(SERIF_B, 11); c.setFillColor(INK)
    c.drawString(x, y, "Infrastructure")
    c.setFont(SERIF_I, 8); c.setFillColor(MUTE)
    c.drawString(x + c.stringWidth("Infrastructure", SERIF_B, 11) + 8, y, "empire-wide \u00b7 build once")
    y -= 11
    tiers = list(getattr(rd, "INFRA_TIERS", ["Primitive", "Developed", "Sophisticated"]))   # Wonders = the Wondrous tier
    gap = 18 if len(tiers) <= 3 else 8
    colw = (w - (len(tiers) - 1)*gap) / len(tiers)
    xs = [x + i*(colw + gap) for i in range(len(tiers))]
    inline = False; tight = len(tiers) > 3; efs = 5.0 if tight else 5.8; lsp = efs + (0.7 if tight else 1.0); low = y
    for ci, tier in enumerate(tiers):
        cx = xs[ci]
        c.setFillColor(_c(TIER_COL[tier])); c.roundRect(cx, y - 13, colw, 13, 2, stroke=0, fill=1)
        c.setFont(SERIF_B, 7.5); c.setFillColor(Color(1,1,1)); c.drawString(cx + 6, y - 10, tier.upper())
        ry = y - 15
        for n, d in [(n, d) for n, d in rd.INFRASTRUCTURE.items() if d.get("tier") == tier]:
            up = d.get("upkeep", 0)
            eff = " ".join(str(d.get("empire_bonus", "")).replace("**", "").split())
            tag = f"u{up}" if up else "free"
            if inline:   # name, effect and upkeep share the first line (five tiers in one row)
                nw = c.stringWidth(_D(n), SERIF_B, 6.4) + 4; tw = c.stringWidth(tag, SERIF, 5.2) + 4
                words = _D(eff).split(); first = ""
                while words and c.stringWidth((first + " " + words[0]).strip(), SERIF, efs) <= colw - 12 - nw - tw:
                    first = (first + " " + words.pop(0)).strip()
                elines = [first] + (wrap(c, " ".join(words), SERIF, efs, colw - 12) if words else [])
                rh = max(10, 4 + len(elines) * (efs + 1.0) + 2)
            else:
                elines = rich_wrap(c, _D(eff), SERIF, SERIF_B, efs, colw - 12)   # lead-in labels bold
                rh = max(12, (9 if tight else 9.5) + len(elines) * lsp)
            c.setFillColor(SLOTBG); c.setStrokeColor(FRAME); c.setLineWidth(0.5)
            c.roundRect(cx, ry - rh, colw, rh, 2, stroke=1, fill=1)
            c.setFillColor(_c(TIER_COL[tier])); c.rect(cx, ry - rh, 3, rh, stroke=0, fill=1)
            c.setFont(SERIF, 5.4 if not inline else 5.2); c.setFillColor(TAG)
            c.drawRightString(cx + colw - 5, ry - 7.5, tag)
            if inline:
                c.setFont(SERIF_B, 6.4); c.setFillColor(INK); c.drawString(cx + 8, ry - 7.5, n)
                c.setFont(SERIF, efs); c.setFillColor(HexColor("#3a3a42"))
                c.drawString(cx + 8 + nw, ry - 7.5, elines[0]); ty = ry - 7.5 - (efs + 1.0)
                for ln in elines[1:]:
                    c.drawString(cx + 8, ty, ln); ty -= efs + 1.0
            else:
                c.setFont(SERIF_B, 6.8); c.setFillColor(INK); c.drawString(cx + 8, ry - 7.5, n)
                ty = ry - (13.5 if tight else 14)
                c.setFont(SERIF, efs); c.setFillColor(HexColor("#3a3a42"))
                for ln in elines:
                    draw_rich(c, cx + 8, ty, ln, efs); ty -= lsp
            ry -= rh + (1.6 if tight else 2.2)
        low = min(low, ry)
    return low

def _wrap_runs(c, runs, size, maxw):
    """runs = [(text,bold),...] -> list of lines, each a list of (word,bold)."""
    words = []
    for text, bold in runs:
        for wd in str(_D(text)).split():
            words.append((wd, bold))
    lines, cur, curw = [], [], 0
    for wd, bold in words:
        fnt = SERIF_B if bold else SERIF
        ww = c.stringWidth(wd + " ", fnt, size)
        if curw + ww > maxw and cur:
            lines.append(cur); cur, curw = [], 0
        cur.append((wd, bold)); curw += ww
    if cur: lines.append(cur)
    return lines

def _cell_lines(c, emp, cmb, size, maxw):
    emp = _D(emp); cmb = _D(cmb)   # display layer: alias whole text before split/measure
    """Empire effect (bold before ':') then combat effect (bold) on a new line."""
    lines = []
    if emp:
        lines += _wrap_runs(c, rd.leadin_split(emp), size, maxw)   # Standing name and timing labels bold
    if cmb:
        lines += _wrap_runs(c, [(cmb, True)], size, maxw)
    return lines

def draw_def_table(c, x, ytop, w, colw, data, fs=6.4):
    c.setFont(SERIF_B, 11); c.setFillColor(INK); c.drawString(x, ytop, "Domain Standing Effects")
    headers = ["Domain"] + [f"{nm} ({t})" for t, nm in TIERS]
    y = ytop - 14
    c.setFillColor(_c("#5f5647")); c.rect(x, y - 14, w, 14, stroke=0, fill=1)
    cx = x; c.setFont(SERIF_B, 7); c.setFillColor(Color(1,1,1))
    for j, h in enumerate(headers):
        c.drawString(cx + 3, y - 10, h); cx += colw[j]
    y -= 14
    lh = fs + 1.6
    for dom, tiers in data:
        cells = [None] + [_cell_lines(c, emp, cmb, fs, colw[j+1] - 6) for j, (emp, cmb) in enumerate(tiers)]
        rh = max(len(cl) for cl in cells[1:]) * lh + 5
        cx = x; c.setStrokeColor(LINE); c.setLineWidth(0.4)
        # domain label cell
        c.rect(cx, y - rh, colw[0], rh, stroke=1, fill=0)
        c.setFont(SERIF_B, fs + 0.5); c.setFillColor(_c(DOMC.get(dom, "#2b2620")))
        c.drawString(cx + 3, y - fs - 2, dom); cx += colw[0]
        for j in range(3):
            c.rect(cx, y - rh, colw[j+1], rh, stroke=1, fill=0)
            ty = y - fs - 2
            for line in cells[j+1]:
                lx = cx + 3
                for wd, bold in line:
                    c.setFont(SERIF_B if bold else SERIF, fs)
                    c.setFillColor(_c("#3a3a42") if bold else INK)
                    c.drawString(lx, ty, wd)
                    lx += c.stringWidth(wd + " ", SERIF_B if bold else SERIF, fs)
                ty -= lh
            cx += colw[j+1]
        y -= rh
    return y

def wrap(c, text, font, size, maxw):
    text = _D(text)   # display layer: alias whole text before split/measure
    out, cur = [], ""
    for w in str(text).split():
        t = (cur + " " + w).strip()
        if c.stringWidth(t, font, size) <= maxw: cur = t
        else:
            if cur: out.append(cur)
            cur = w
    if cur: out.append(cur)
    return out

def domain_track(c, x, y, w, dom):
    col = _c(DOMC[dom]); n = DOMAIN_MAX
    lab_w = 66
    cellw = (w - lab_w) / n
    H = 26                                   # markers sit on the cell; no pip guides
    c.setFont(SERIF_B, 11); c.setFillColor(col); c.drawString(x, y - 15, dom)
    tset = {t: nm for t, nm in TIERS}
    for i in range(1, n + 1):
        cx = x + lab_w + (i - 1) * cellw
        shade = 0.14 + 0.5 * (i / n)
        c.setFillColor(Color(col.red, col.green, col.blue, shade))
        c.setStrokeColor(FRAME); c.setLineWidth(0.5)
        c.rect(cx, y - H, cellw, H, stroke=1, fill=1)
        c.setFont(SERIF_B, 8); c.setFillColor(Color(1,1,1) if i > n // 2 else INK)
        c.drawCentredString(cx + cellw/2, y - H/2 - 3, str(i))
        if i in tset:                        # tier threshold marker
            c.setStrokeColor(col); c.setLineWidth(2)
            c.rect(cx, y - H, cellw, H, stroke=1, fill=0)
            c.setFont(SERIF_B, 6); c.setFillColor(col)
            c.drawCentredString(cx + cellw/2, y - H - 8, tset[i])

def renown_track(c, x, y, w):
    n = max(e["renown"] for e in rd.ERAS.values())
    cellw = w / n
    eras = list(rd.ERAS.items())            # Founding0 Ascension8 Eminence18 Zenith30
    thresh = [(nm, e["renown"]) for nm, e in eras]
    def era_at(v):
        cur = eras[0][0]
        for nm, e in eras:
            if v >= e["renown"]: cur = nm
        return cur
    order = [nm for nm, _ in eras]
    c.setFont(SERIF_B, 12); c.setFillColor(INK); c.drawString(x, y + 6, "Season count")
    for v in range(1, n + 1):
        cx = x + (v - 1) * cellw
        ei = order.index(era_at(v))
        c.setFillColor(_c(ERA_COL[ei])); c.setStrokeColor(FRAME); c.setLineWidth(0.4)
        c.rect(cx, y - 20, cellw, 20, stroke=1, fill=1)
        c.setFont(SERIF_B, 7); c.setFillColor(Color(1,1,1))
        c.drawCentredString(cx + cellw/2, y - 13, str(v))
    # era demarcation lines + labels at thresholds
    for i, (nm, rv) in enumerate(thresh):
        mx = x + max(0, rv) * cellw
        c.setStrokeColor(_c("#3a3a42")); c.setLineWidth(1.4)
        c.line(mx, y - 24, mx, y + 2)
        c.setFont(SERIF_B, 8); c.setFillColor(_c(ERA_COL[i]))
        lab = f"{nm} ({rv})"
        if mx + 2 + c.stringWidth(lab, SERIF_B, 8) > x + w:      # last threshold sits on the right edge
            c.drawRightString(mx - 2, y - 33, lab)
        else:
            c.drawString(mx + 2, y - 33, lab)

def year_track(c, x, y, w):
    """YEAR_TRACK (Dec 16 2026, designer): GAME_YEARS boxes coloured by Era, each with a pip per Season, and a blank for the starting Year."""
    n = rd.GAME_YEARS; spy = rd.SEASONS_PER_YEAR
    eras = list(rd.ERAS.items()); order = [nm for nm, _ in eras]
    def era_at(yr):
        cur = eras[0][0]
        for nm, e in eras:
            if yr >= e["year"]: cur = nm
        return cur
    lead = 92; cellw = (w - lead) / n
    c.setFont(SERIF_B, 12); c.setFillColor(INK); c.drawString(x, y + 6, "Year")
    c.setFont(SERIF_I, 8); c.setFillColor(MUTE); c.drawString(x, y - 9, "Starting Year:")
    c.setStrokeColor(FRAME); c.setLineWidth(0.6); c.line(x, y - 20, x + lead - 10, y - 20)
    x0 = x + lead
    for v in range(1, n + 1):
        cx = x0 + (v - 1) * cellw
        ei = order.index(era_at(v))
        c.setFillColor(_c(ERA_COL[ei])); c.setStrokeColor(FRAME); c.setLineWidth(0.4)
        c.rect(cx, y - 20, cellw, 20, stroke=1, fill=1)
        c.setFont(SERIF_B, 9); c.setFillColor(Color(1,1,1))
        c.drawCentredString(cx + cellw/2, y - 9, str(v))
        pw = (cellw - 8) / spy                                   # one pip per Season, Spring first
        for k in range(spy):
            c.setFillColor(Color(1,1,1)); c.setStrokeColor(FRAME); c.setLineWidth(0.3)
            c.rect(cx + 4 + k * pw + 1, y - 18, pw - 2, 5, stroke=1, fill=1)
    for i, (nm, e) in enumerate(eras):
        mx = x0 + (e["year"] - 1) * cellw
        c.setStrokeColor(_c("#3a3a42")); c.setLineWidth(1.4)
        c.line(mx, y - 24, mx, y + 2)
        c.setFont(SERIF_B, 8); c.setFillColor(_c(ERA_COL[i]))
        lab = f"{nm} (Year {e['year']})"
        if mx + 2 + c.stringWidth(lab, SERIF_B, 8) > x + w:
            c.drawRightString(mx - 2, y - 33, lab)
        else:
            c.drawString(mx + 2, y - 33, lab)

def draw_table(c, x, ytop, w, headers, rows, colw, title, head_col, fs=7, hfs=8):
    c.setFont(SERIF_B, 11); c.setFillColor(INK); c.drawString(x, ytop, title)
    y = ytop - 14
    # header
    c.setFillColor(_c(head_col)); c.rect(x, y - 14, w, 14, stroke=0, fill=1)
    cx = x
    c.setFont(SERIF_B, hfs); c.setFillColor(Color(1,1,1))
    for j, h in enumerate(headers):
        c.drawString(cx + 3, y - 10, h); cx += colw[j]
    y -= 14
    for r in rows:
        # measure row height by tallest wrapped cell
        cellsw = [wrap(c, r[j], SERIF, fs, colw[j] - 6) for j in range(len(r))]
        rh = max(len(cw) for cw in cellsw) * (fs + 1.5) + 4
        cx = x
        c.setStrokeColor(LINE); c.setLineWidth(0.4)
        for j in range(len(r)):
            c.rect(cx, y - rh, colw[j], rh, stroke=1, fill=0)
            c.setFont(SERIF_B if j == 0 else SERIF, fs)
            c.setFillColor(_c(DOMC.get(r[0], "#2b2620")) if j == 0 else INK)
            ty = y - fs - 1
            for ln in cellsw[j]:
                c.drawString(cx + 3, ty, ln); ty -= fs + 1.5
            cx += colw[j]
        y -= rh
    return y

def _seasons_strip(c, x, y, w):
    """Seasons as a full-width 4-cell strip (name + effect)."""
    c.setFont(SERIF_B, 11); c.setFillColor(INK); c.drawString(x, y, "Seasons")
    y -= 12
    seasons = list(rd.SEASONS.items())
    cw = w / 4
    SEA_COL = {"Winter": "#4a6a8c", "Spring": "#4f7a3a", "Summer": "#b5651a", "Fall": "#8a5a2a"}
    h = 38
    for i, (nm, s) in enumerate(seasons):
        cx = x + i * cw
        col = _c(SEA_COL.get(nm, "#4f6a52"))
        c.setFillColor(SLOTBG); c.setStrokeColor(FRAME); c.setLineWidth(0.5)
        c.roundRect(cx + 2, y - h, cw - 4, h, 2, stroke=1, fill=1)
        c.setFillColor(col); c.roundRect(cx + 2, y - 13, cw - 4, 13, 2, stroke=0, fill=1)
        c.setFont(SERIF_B, 7.5); c.setFillColor(Color(1, 1, 1))
        c.drawString(cx + 8, y - 10, f"{nm} \u2014 {s.get('name','')}")
        c.setFont(SERIF, 6.0); c.setFillColor(HexColor("#3a3a42"))
        ty = y - 22
        for ln in wrap(c, ((getattr(rd,"SEASONAL_ECONOMY",None) or {}).get("effects") or {}).get(nm, s.get("effect", "")), SERIF, 5.8, cw - 14):
            c.drawString(cx + 8, ty, ln); ty -= 6.6
    return y - h

def build(out):
    c = canvas.Canvas(out, pagesize=(PW, PH))
    x = MX; w = PW - 2*MX; y = PH - MY

    c.setFillColor(INK); c.setFont(SERIF_B, 16); c.drawString(x, y - 12, "Domain Standing Board")
    c.setFont(SERIF_I, 9); c.setFillColor(MUTE)
    c.drawRightString(x + w, y - 11, "advance a cube per Domain \u00b7 the " + ("Year" if getattr(rd, "YEAR_TRACK", False) else "Season count") + " drives the Era")
    y -= 34

    # Season count track (the renown key) (full width)
    (year_track if getattr(rd, "YEAR_TRACK", False) else renown_track)(c, x, y - 6, w)
    y -= 58

    # 4 domain tracks
    # 4 domain tracks (taller cells, 2x2 pip guides)
    half = (w - 24) / 2
    for i, dom in enumerate(DOMAINS):
        col = i % 2; rowi = i // 2
        tx = x + col * (half + 24); ty = y - rowi * 40
        domain_track(c, tx, ty, half, dom)
    y -= 2 * 40 + 6

    # definitions table (left) + era table (right)
    b = rd.DOMAIN_BOARD
    se = getattr(rd, "STANDING_EFFECTS", {})
    def_data = []
    for d in DOMAINS:
        tiers = []
        for tier in ("Rising", "Established", "Sovereign"):
            emp = (b[d].get(tier, "") or "").strip()
            cmb = se.get((d, tier))
            tiers.append((emp, str(cmb).strip() if cmb else ""))
        def_data.append((d, tiers))
    def_w = w * 0.60
    def_colw = [56, (def_w - 56)/3, (def_w - 56)/3, (def_w - 56)/3]
    ybot = draw_def_table(c, x, y, def_w, def_colw, def_data, fs=6.0)

    # one Era table (Eras across, like the Renown track): Standing values, Envoys and unlocks together
    ex = x + def_w + 20; ew = w - def_w - 20
    eras = list(rd.ERAS.items())
    era_rows = [
        (["Year"] + [str(e["year"]) for _, e in eras]) if getattr(rd, "YEAR_TRACK", False) else (["Season"] + [str(e["renown"]) for _, e in eras]),
        ["Armies"] + [str(e["armies"]) for _, e in eras],
        *([] if getattr(rd, "ERA_REWORK", False) else [["Cities"] + [str(e["cities"]) for _, e in eras]]),   # ERA_REWORK: no City cap
        ["Max Settlements"] + [str(e.get("max_settlements", "")) for _, e in eras],
        ["Influence / turn"] + [str(e["influence_per_turn"]) for _, e in eras],
    ] + ([] if getattr(rd, "PHASE_REFORM", False) else [   # PHASE_REFORM: no Diplomacy Envoys, no Diplo Authority row
        ["Diplo Authority"] + [f"+{e.get('innate_diplomacy_influence', 0)}" for _, e in eras],
    ]) + [
        ["Envoys"] + [str(e.get("envoys", "") or "").strip() for _, e in eras],
        ["Unlocks"] + [str(e.get("unlocks", "") or "—") for _, e in eras],
    ]
    lab_w = 66
    era_colw = [lab_w] + [(ew - lab_w) / len(eras)] * len(eras)
    draw_table(c, ex, y, ew, ["Era"] + [nm for nm, _ in eras], era_rows, era_colw, "Eras", "#5a4f72", fs=6.6, hfs=7)

    # infrastructure tracker, then Seasons strip beneath it (full width)
    import io                                               # tallest tier column decides the start: Seasons keep their room
    if getattr(rd, "INFRA_ON", True):
        low = infra_tracker(canvas.Canvas(io.BytesIO()), x, MY + 160, w)
        infra_bot = infra_tracker(c, x, MY + 160 + max(0, (MY / 2 + 62) - low), w)
    else:
        infra_bot = MY + 160
    _seasons_strip(c, x, infra_bot - 12, w)

    c.showPage(); c.save()
    print(f"domain board -> {out}")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "domain_board.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out)