#!/usr/bin/env python
# player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py; card slots take
# its card size, 80 x 140 mm since Dec 5 2026). Each mat sizes itself to what it holds (rounded up to the half inch).
#   Page 1  Player mat: the first town (Capital: tier ladder + a Ward card slot per tier) and its Hamlet card, with the
#           Public Order track along the bottom. Infrastructure line cards, gold chips, Influence and Envoys sit beside
#           the mat when used (designer, Dec 5 2026).
#   Page 2  Settlements mat: four further Settlements, each like the capital - tier ladder Village -> City + 3 Ward slots.
# Domain Standings stay on the shared Domain board; gold is poker chips. Everything printed comes from renown_data.
# Usage:  python player_mat.py [out.pdf]   -> out.pdf (each mat on one page, full size) and out_tiled.pdf (the same mats
#         tiled onto letter sheets for home printing; Dec 5 2026)
import io, math, os, sys, importlib.util
import ce_paths
HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("renown_data", os.path.join(HERE, "..", ce_paths.DATA_FILE))
rd = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(rd); sys.modules["renown_data"] = rd
import display_pdf; display_pdf.install()
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import letter
import holding_tree_sheet as H        # fonts, palette, wrap
import track_cards as T               # the card size lives with the cards

MM = 72 / 25.4
CW, CH = T.CW, T.CH                   # track card slot = the card size
HALF_IN = 36                          # mats round up to the half inch


def _half_in(v):
    return math.ceil(v / HALF_IN) * HALF_IN

INK, MUTE, META = H.INK, H.MUTE, H.META
PAPER = HexColor("#f3efe4"); SLOTBG = HexColor("#ebe5d6"); SLOTLINE = HexColor("#b9b09c"); FRAME = HexColor("#8a8072")
WHITE = Color(1, 1, 1)
TIER_COL = {0: "#7a705f", 1: "#6b7a4a", 2: "#5a6e58", 3: "#4f6276", 4: "#6a4f76"}
INFRA_COL = {"Primitive": "#7a705f", "Developed": "#5a6e58", "Sophisticated": "#4f6276", "Prodigious": "#6a4f76"}


def wrap(c, t, f, s, w):
    return H.wrap(c, t, f, s, w)


def ladder(c, x, ytop, w, tiers, h=40):
    """Tier ladder: one cell per tier (tax, Muster, Reach, Wards) with a circle for the tier marker; each cell sits over
    its Ward slot (w = the slots' width)."""
    n = len(tiers); g = (w - n * CW) / (n - 1) if n > 1 else 0
    for i, t in enumerate(tiers):
        d = rd.SETTLEMENTS[t]; cx = x + i * (CW + g)
        c.setFillColor(HexColor(TIER_COL.get(d["tier"], "#6b6257"))); c.roundRect(cx, ytop - h, CW, h, 4, stroke=0, fill=1)
        c.setFillColor(WHITE); c.setFont(H.SERIF_B, 10); c.drawString(cx + 7, ytop - 14, _D(t))
        c.setFont(H.SERIF, 7)
        c.drawString(cx + 7, ytop - 25, f"Tax {d['tax_income']:,}" + (f" · {rd.UPKEEP_TERM} {d['upkeep']:,}" if d.get("upkeep") else "") + (f" · Muster {d['muster_limit']}" if d.get("muster_limit") else "") + f" · Reach {d['reach']}")
        c.drawString(cx + 7, ytop - 34, f"{d['wards']} Ward" + ("s" if d["wards"] != 1 else ""))
        c.setStrokeColor(WHITE); c.setLineWidth(0.8); c.circle(cx + CW - 12, ytop - h / 2, 6, stroke=1, fill=0)


def slot(c, x, ytop, tag, note=None):
    c.setFillColor(SLOTBG); c.setStrokeColor(SLOTLINE); c.setLineWidth(0.9); c.setDash(4, 3)
    c.roundRect(x, ytop - CH, CW, CH, 8, stroke=1, fill=1); c.setDash()
    c.setFont(H.SERIF_B, 7); tw = c.stringWidth(tag.upper(), H.SERIF_B, 7)
    c.setFillColor(FRAME); c.roundRect(x + 8, ytop - 20, tw + 10, 12, 3, stroke=0, fill=1)
    c.setFillColor(WHITE); c.drawString(x + 13, ytop - 16.5, tag.upper())
    c.setFillColor(MUTE); c.setFont(H.SERIF_I, 8)
    c.drawCentredString(x + CW / 2, ytop - CH / 2, "track card")
    if note:
        c.setFont(H.SERIF_I, 6.5); c.drawCentredString(x + CW / 2, ytop - CH / 2 - 11, note)


def group_title(c, x, y, title, sub):
    c.setFillColor(INK); c.setFont(H.SERIF_B, 15); c.drawString(x, y, title)
    c.setFont(H.SERIF_I, 8.5); c.setFillColor(MUTE); c.drawString(x + c.stringWidth(title, H.SERIF_B, 15) + 8, y, sub)


def infra_lines():
    """The Empire Infrastructure as requirement lines, root first (data INFRASTRUCTURE requirement)."""
    I = {k: v for k, v in rd.INFRASTRUCTURE.items() if v.get("scope") == "Empire"}
    req = lambda v: v.get("requirement") if v.get("requirement") not in (None, "None", "", "-") else None   # data writes "None"
    nxt = {req(v): k for k, v in I.items() if req(v)}
    lines = []
    for k, v in I.items():
        if not req(v):
            ln = [k]
            while ln[-1] in nxt:
                ln.append(nxt[ln[-1]])
            lines.append(ln)
    return I, lines


def infra_block(c, x, ytop, w, h):
    I, lines = infra_lines()
    c.setFillColor(INK); c.setFont(H.SERIF_B, 12); c.drawString(x, ytop - 12, "Infrastructure")
    c.setFont(H.SERIF_I, 7.5); c.setFillColor(MUTE)
    c.drawString(x + 92, ytop - 12, "cube on the highest built in each line · each needs the one below it")
    top = ytop - 22
    gap = 8; lw = (w - gap * (len(lines) - 1)) / len(lines)
    depth = max(len(l) for l in lines)
    bh = (h - 22 - 3 * (depth - 1)) / depth
    fs = 8.6
    for li, ln in enumerate(lines):
        lx = x + li * (lw + gap)
        for j, name in enumerate(ln):           # root at the bottom
            v = I[name]
            by = top - (depth - j) * (bh + 3) + 3
            col = HexColor(INFRA_COL.get(v["tier"], "#6b6257"))
            c.setFillColor(PAPER); c.setStrokeColor(col); c.setLineWidth(0.9)
            c.roundRect(lx, by, lw, bh, 3, stroke=1, fill=1)
            c.setFillColor(col); c.rect(lx, by, 3, bh, stroke=0, fill=1)
            c.setFillColor(INK); c.setFont(H.SERIF_B, fs + 1); c.drawString(lx + 7, by + bh - 10, _D(name))
            up = v.get("upkeep") or 0
            per = " each Settlement" if getattr(rd, "INFRA_PER_SETTLEMENT", False) and v["tier"] != "Wondrous" else ""
            meta = f"{v['tier']} · {rd.INFRA_TIER_COST.get(v['tier'], 0):,}{per} · {v['build_time']}t" + (f" · Up {up:,}{per}" if up else "")
            c.setFillColor(MUTE); c.setFont(H.SERIF_I, fs - 0.8); c.drawString(lx + 7, by + bh - 18, meta)
            c.setFillColor(META); c.setFont(H.SERIF, fs)
            yy = by + bh - 26
            for t in wrap(c, v.get("empire_bonus") or "", H.SERIF, fs, lw - 22):
                if yy < by + 3: break
                c.drawString(lx + 7, yy, t); yy -= fs * 1.15
            c.setStrokeColor(SLOTLINE); c.setLineWidth(0.7); c.rect(lx + lw - 13, by + bh - 13, 9, 9, stroke=1, fill=0)


def po_track(c, x, ytop, w):
    lo, hi = min(rd.PUBLIC_ORDER), max(rd.PUBLIC_ORDER)
    c.setFillColor(INK); c.setFont(H.SERIF_B, 12); c.drawString(x, ytop - 12, "Public Order")
    c.setFont(H.SERIF_I, 7.5); c.setFillColor(MUTE)
    c.drawString(x + 86, ytop - 12, "each Faith +1, each Doubt −1 · X by Era: " + " / ".join(rd.ERAS))
    y0 = ytop - 46; n = hi - lo + 1; cw = w / n
    for i, val in enumerate(range(lo, hi + 1)):
        cx = x + i * cw
        fill = "#9E2B25" if val < 0 else ("#efe9db" if val == 0 else ("#B48A1E" if val >= 6 else "#5f7360"))
        c.setFillColor(HexColor(fill)); c.setStrokeColor(SLOTLINE); c.setLineWidth(0.5)
        c.rect(cx, y0, cw, 26, stroke=1, fill=1)
        c.setFont(H.SERIF_B, 10); c.setFillColor(WHITE if val != 0 else INK); c.drawCentredString(cx + cw / 2, y0 + 9, str(val))
        if val in rd.PUBLIC_ORDER:
            nm, eff = rd.PUBLIC_ORDER[val][:2]
            if val in getattr(rd, "PO_BANDS", {}) and "{n}" in rd.PO_BANDS[val][1]:
                eff = rd.PO_BANDS[val][1].replace("{n}", "X").replace("{s}", "(s)") + " (X: " + "/".join(str(rd.po_value(val, e)) for e in rd.ERAS) + ")"
            below = max([k for k in rd.PUBLIC_ORDER if k < val] or [lo - 1]) + 1
            above = min([k for k in rd.PUBLIC_ORDER if k > val] or [hi + 1]) - 1
            left, right = (below if val <= 0 else val), (above if val >= 0 else val)
            mid = x + (left - lo) * cw + cw * (right - left + 1) / 2
            c.setFont(H.SERIF_B, 7); c.setFillColor(INK); c.drawCentredString(mid, y0 - 10, nm)
            c.setFont(H.SERIF, 6.2); c.setFillColor(MUTE)
            for j, t in enumerate(wrap(c, eff, H.SERIF, 6.2, cw * (right - left + 1) - 6)[:3]):
                c.drawCentredString(mid, y0 - 19 - j * 7, t)


def token_zone(c, x, ytop, w, h, title, sub, round_=False):
    c.setFillColor(SLOTBG); c.setStrokeColor(SLOTLINE); c.setLineWidth(0.9); c.setDash(4, 3)
    if round_:
        c.roundRect(x, ytop - h, w, h, h / 2 if h < w else w / 2, stroke=1, fill=1)
    else:
        c.roundRect(x, ytop - h, w, h, 6, stroke=1, fill=1)
    c.setDash()
    c.setFillColor(INK); c.setFont(H.SERIF_B, 11); c.drawCentredString(x + w / 2, ytop - h / 2 + 2, title)
    if sub:
        c.setFillColor(MUTE); c.setFont(H.SERIF_I, 7); c.drawCentredString(x + w / 2, ytop - h / 2 - 9, sub)


def page_mat(c):
    """The player mat: the first town (Capital tier ladder + a Ward card slot per tier) and its Hamlet (a slot per Hamlet
    Ward: the Hamlet card, then pool cards), with the Public Order track along the bottom."""
    M, g, gh = 24, 12, 24                       # margin, gap between slots, gap between Capital and Hamlet
    po_h = 84                                   # Public Order track: title, cells, band labels
    d = rd.SETTLEMENTS.get("Hamlet"); extra = getattr(rd, "CAPITAL_EXTRA_WARDS", 0)   # NEW_ECON (Dec 23 2026): no Hamlet, the capital's extra Wards instead
    cap_w = 4 * CW + 3 * g
    ham_w = d["wards"] * CW + (d["wards"] - 1) * g if d else extra * CW + (extra - 1) * g
    body_w = cap_w + gh + ham_w
    PW = _half_in(2 * M + body_w)
    PH = _half_in(M + 44 + 60 + CH + 24 + po_h + M)
    x0 = (PW - body_w) / 2
    c.setPageSize((PW, PH))
    c.setFillColor(PAPER); c.rect(0, 0, PW, PH, stroke=0, fill=1)
    c.setFillColor(INK); c.setFont(H.SERIF_B, 22); c.drawString(x0, PH - M - 16, "RENOWN")
    c.setFont(H.SERIF_I, 11); c.setFillColor(MUTE); c.drawString(x0 + c.stringWidth("RENOWN", H.SERIF_B, 22) + 10, PH - M - 16, "Player mat · Player: ______________________")

    # Capital: ladder + a Ward slot per tier (each opens at its tier)
    ytop = PH - M - 44
    group_title(c, x0, ytop, "Capital", "a Ward per tier · Metropolis is the capital's alone")
    tiers = ["Village", "Town", "City", "Metropolis"]
    ladder(c, x0, ytop - 10, cap_w, tiers)
    sy = ytop - 10 - 40 - 10
    for i, t in enumerate(tiers):
        slot(c, x0 + i * (CW + g), sy, f"{t} Ward")
    # Hamlet: its stats, the player's Hamlet card (a cube per Hamlet Ward) and a slot for each further Hamlet Ward
    hx = x0 + cap_w + gh
    if not d:
        group_title(c, hx, ytop, "Capital", f"{extra} more Wards, open from the start")
        for i in range(extra): slot(c, hx + i * (CW + g), sy, "Capital Ward")
        return po_track(c, x0, M + po_h, body_w)
    group_title(c, hx, ytop, "Hamlet", "Natural Holdings only")
    c.setFillColor(HexColor(TIER_COL[0])); c.roundRect(hx, ytop - 50, ham_w, 40, 4, stroke=0, fill=1)
    c.setFillColor(WHITE); c.setFont(H.SERIF_B, 10); c.drawString(hx + 9, ytop - 24, "Hamlet")
    c.setFont(H.SERIF, 7); c.drawString(hx + 9, ytop - 35, f"Tax {d['tax_income']:,}" + (f" · Muster {d['muster_limit']}" if d.get("muster_limit") else "") + f" · Reach {d['reach']} · {d['wards']} Wards · pays again in Fall")
    slot(c, hx, sy, "Hamlet card", "your own · a cube per Ward")
    for i in range(1, d["wards"]):
        slot(c, hx + i * (CW + g), sy, "Hamlet Ward", "a pool card, if a Ward grows elsewhere")

    # bottom: Public Order
    po_track(c, x0, M + po_h, body_w)


def settlement_board(c, x, ytop, n):
    """One further Settlement, laid out like the capital on the player mat: tier ladder Village -> City, a Ward card
    slot per tier (each opens at its tier)."""
    g = 12
    w = 3 * CW + 2 * g
    group_title(c, x, ytop, f"Settlement {n}", "name: ____________________ · a Ward per tier")
    tiers = ["Village", "Town", "City"]
    ladder(c, x, ytop - 10, w, tiers)
    sy = ytop - 10 - 40 - 10
    for i, t in enumerate(tiers):
        slot(c, x + i * (CW + g), sy, f"{t} Ward")
    return w, (ytop - (sy - CH))


def page_settlement(c):
    """Four further Settlements on one mat (2 x 2), each laid out like the capital (up to City); sized to fit them."""
    M, gx, gy = 30, 48, 40
    w = 3 * CW + 2 * 12
    h = 10 + 40 + 10 + CH                      # title baseline to the bottom of the Ward slots
    PW = _half_in(2 * M + 2 * w + gx)
    PH = _half_in(M + 44 + 2 * h + gy + M)
    x0 = (PW - 2 * w - gx) / 2
    c.setPageSize((PW, PH))
    c.setFillColor(PAPER); c.rect(0, 0, PW, PH, stroke=0, fill=1)
    c.setFillColor(INK); c.setFont(H.SERIF_B, 22); c.drawString(x0, PH - M - 16, "RENOWN")
    c.setFont(H.SERIF_I, 11); c.setFillColor(MUTE)
    c.drawString(x0 + c.stringWidth("RENOWN", H.SERIF_B, 22) + 10, PH - M - 16, "Settlements mat · Player: ______________________")
    top = PH - M - 44
    for k in range(4):
        settlement_board(c, x0 + (k % 2) * (w + gx), top - (k // 2) * (h + gy), k + 1)


# --- home printing: each mat tiled onto letter sheets (designer, Dec 5 2026) -------------------------------------
# The mat is split into equal pieces that do not overlap, one per sheet, centred in the printable area. The print stops
# at each piece's edge, so the pieces butt together once the white border is trimmed. No cut marks (designer: they cut
# the sheets themselves). Sheets are labelled A1, A2 ... (rows top to bottom, columns left to right).
SHEET_EDGE = 0.4 * 72        # unprinted edge of each letter sheet (most printers need about 0.25 in)


class _OnSheet:
    """Stands in for the canvas while a mat is drawn onto a sheet: everything passes through except setPageSize, which
    only records the mat's own size (the sheet stays letter)."""
    def __init__(self, c):
        self._c, self.size = c, None

    def setPageSize(self, size):
        self.size = size

    def __getattr__(self, k):
        return getattr(self._c, k)


def _mat_size(page):
    p = _OnSheet(canvas.Canvas(io.BytesIO())); page(p)
    return p.size


def tile_layout(W, H):
    """(sheet size, columns, rows) splitting a W x H mat into equal pieces on the fewest letter sheets (portrait on a
    tie)."""
    best = None
    for sw, sh in (letter, letter[::-1]):
        nx = math.ceil(W / (sw - 2 * SHEET_EDGE)); ny = math.ceil(H / (sh - 2 * SHEET_EDGE))
        if best is None or nx * ny < best[1] * best[2]:
            best = ((sw, sh), nx, ny)
    return best


def tile_pages(c, page, name):
    """Draw the mat page() across letter sheets on canvas c; returns the number of sheets."""
    MW, MH = _mat_size(page)
    (sw, sh), nx, ny = tile_layout(MW, MH)
    pw, ph = MW / nx, MH / ny                          # one piece
    px, py = (sw - pw) / 2, (sh - ph) / 2            # where a piece sits on its sheet
    for j in range(ny):
        for i in range(nx):
            mx, my = i * pw, MH - (j + 1) * ph        # the piece's lower-left corner on the mat
            c.setPageSize((sw, sh))
            c.saveState()
            clip = c.beginPath(); clip.rect(px, py, pw, ph); c.clipPath(clip, stroke=0, fill=0)
            c.translate(px - mx, py - my)
            page(_OnSheet(c))
            c.restoreState()
            c.setFillColor(MUTE); c.setFont(H.SERIF, 8)
            c.drawRightString(sw - SHEET_EDGE, SHEET_EDGE / 2 - 3, f"{name} · {chr(65 + j)}{i + 1}")
            c.showPage()
    return nx * ny


def build(out):
    c = canvas.Canvas(out)
    c.setTitle("Renown — Player mat (mock-up)")
    page_mat(c); c.showPage()
    page_settlement(c); c.showPage()
    c.save()
    print("player mat ->", out)
    tiled = os.path.splitext(out)[0] + "_tiled.pdf"
    c = canvas.Canvas(tiled)
    c.setTitle("Renown — Player mat, tiled on letter (mock-up)")
    n = tile_pages(c, page_mat, "Player mat") + tile_pages(c, page_settlement, "Settlements mat")
    c.save()
    print(f"tiled -> {tiled} ({n} letter sheets)")
    return out


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "player_mat_mock.pdf")
    dd = os.path.dirname(out)
    if dd and not os.path.exists(dd): os.makedirs(dd, exist_ok=True)
    build(out)
