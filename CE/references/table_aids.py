#!/usr/bin/env python
# table_aids.py - printed aids for running Renown at the table (one PDF, one aid per page):
#   1. Turn Aid         (portrait)  - one per player: the Turn, Empire / Works / Diplomacy / Envoy / Rest steps,
#                                     and The Year (each Season's effect and what it pays)
#   2. Envoy Flow       (landscape) - the Envoy Phase as a flowchart + voting + the outcome tables
#   3. Session 0 Setup  (portrait)  - Table Setup / Setup Order / Player Setup checklists + the Host's choices
#   4. Treasury Ledger  (portrait)  - one per player: a row per turn, Seasons filled in
#   5-6. Monument Tracks (portrait) - front & back: every Monument, its objective, where it starts (monument_tracks_sheet)
# page_year (the Season wheel on its own landscape page) is kept but not printed: TA_YEAR_PAGE=1 adds it back.
# Every step and paragraph is read from RULES_push_simple.md (rules_extract), every number and table from
# renown_data; nothing is typed here that the rules or the data hold.
# Usage:  python table_aids.py [out.pdf]     (default: cards/table_aids.pdf)
import os, sys, math
import display_pdf; display_pdf.install()   # NAME_DISPLAY on every drawn/measured string (before reportlab imports)
from display_pdf import D as _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import ce_paths; ce_paths.install(verbose=False)   # renown_data -> renown_data_d10
import renown_data as rd
import rules_extract as RX

# ---- fonts (EB Garamond; Helvetica fallback), palette as host_sheet / playstyle_reference ----
SERIF, SERIF_B, SERIF_I = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
for face, fn in [("EBG", "EBGaramond-Regular.ttf"), ("EBG-B", "EBGaramond-Bold.ttf"), ("EBG-I", "EBGaramond-Italic.ttf")]:
    for base in ("/root/.fonts", "fonts", "."):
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

INK = HexColor("#26262e"); MUTE = HexColor("#7a7a82"); TAG = HexColor("#a59a82"); RED = HexColor("#9E2B25")
HEADBG = HexColor("#2b2b32"); BOXBG = HexColor("#faf8f3"); GRIDC = HexColor("#d9d4c8"); LINE = HexColor("#efece4")
META = HexColor("#33333b"); GOLDC = HexColor("#8a6d1a"); WHITE = Color(1, 1, 1)
SEA_COL = {"Winter": "#4a6a8c", "Spring": "#4f7a3a", "Summer": "#b5651a", "Fall": "#8a5a2a"}   # as domain_board
M = 30   # page margin

SE = getattr(rd, "SEASONAL_ECONOMY", None) or {}
SEASON_FX = SE.get("effects") or {}
VERSION = getattr(rd, "VERSION", "")


# ---------------- drawing helpers ----------------
def wrap(c, text, font, size, maxw):
    words, lines, cur = _D(str(text)).split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if c.stringWidth(t, font, size) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def cap(s):
    return s[:1].upper() + s[1:] if s else s

def header(c, pw, ph, title, subtitle):
    ty = ph - M - 14
    c.setFillColor(INK); c.setFont(SERIF_B, 20); c.drawString(M, ty, "RENOWN")
    w = c.stringWidth("RENOWN", SERIF_B, 20)
    c.setFont(SERIF_I, 12); c.setFillColor(MUTE); c.drawString(M + w + 8, ty + 1, "· " + title)
    c.setFont(SERIF_I, 8.5); c.drawRightString(pw - M, ty + 3, subtitle)
    ry = ph - M - 24
    c.setStrokeColor(INK); c.setLineWidth(1.6); c.line(M, ry, pw - M, ry)
    return ry - 12

def footer(c, pw, label):
    c.setFont(SERIF_I, 6.8); c.setFillColor(MUTE)
    c.drawString(M, M - 14, f"Renown — {label}")
    c.drawRightString(pw - M, M - 14, f"v{VERSION}")

def para(c, x, y, w, text, size=7.6, lead=None, font=None, color=None):
    lead = lead or size * 1.22; font = font or SERIF
    c.setFont(font, size); c.setFillColor(color or META)
    for ln in wrap(c, text, font, size, w):
        c.drawString(x, y, ln); y -= lead
    return y

def para_h(c, w, text, size=7.6, lead=None, font=None):
    return len(wrap(c, text, font or SERIF, size, w)) * (lead or size * 1.22)

def label(c, x, y, text, color=TAG):
    c.setFont(SERIF_B, 6.6); c.setFillColor(color); c.drawString(x, y, _D(text).upper()); return y - 9.5

def lead_in(c, x, y, w, head, body, size=7.4, lead=None, head_col=INK, num=None, indent=10):
    """**Head** body: bold head, the body running on after it, later lines indented."""
    lead = lead or size * 1.2
    h = (f"{num}. " if num is not None else "") + _D(head)
    c.setFont(SERIF_B, size); c.setFillColor(head_col); c.drawString(x, y, h)
    hw = c.stringWidth(h + "  ", SERIF_B, size)
    words = _D(cap(body)).split(); first = ""
    while words and c.stringWidth((first + " " + words[0]).strip(), SERIF, size) <= w - hw:
        first = (first + " " + words.pop(0)).strip()
    c.setFont(SERIF, size); c.setFillColor(META); c.drawString(x + hw, y, first); y -= lead
    for ln in wrap(c, " ".join(words), SERIF, size, w - indent):
        c.drawString(x + indent, y, ln); y -= lead
    return y

def box(c, x, y, w, title, draw, color=HEADBG):
    """Section box with a dark title bar; draw(c, x, y, w) -> bottom y."""
    c.setFillColor(color); c.roundRect(x, y - 15, w, 15, 3, stroke=0, fill=1)
    c.setFillColor(WHITE); c.setFont(SERIF_B, 9.5); c.drawString(x + 7, y - 11, _D(title))
    end = draw(c, x + 8, y - 15 - 9, w - 16)
    c.setStrokeColor(GRIDC); c.setLineWidth(0.8)
    c.roundRect(x, end - 4, w, y - (end - 4), 3, stroke=1, fill=0)
    return end - 4 - 10

def table(c, x, y, w, headers, rows, size=7.2, weights=None, head_bg=LINE, head_fg=INK, rowpad=3.5, bold_first=True):
    n = len(headers); weights = weights or [1] * n
    tot = float(sum(weights)); widths = [w * k / tot for k in weights]
    xs = [x + sum(widths[:i]) for i in range(n)]
    rh = size + 6
    c.setFillColor(head_bg); c.rect(x, y - rh + 3, w, rh, stroke=0, fill=1)
    c.setFont(SERIF_B, size); c.setFillColor(head_fg)
    for i, h in enumerate(headers):
        c.drawString(xs[i] + 3, y - rh + 7, _D(h))
    y -= rh
    lead = size * 1.2
    for row in rows:
        cells = [wrap(c, str(row[i]), SERIF_B if (i == 0 and bold_first) else SERIF, size, widths[i] - 6) for i in range(n)]
        h = max(len(cl) for cl in cells) * lead + rowpad
        for i, cl in enumerate(cells):
            c.setFont(SERIF_B if (i == 0 and bold_first) else SERIF, size); c.setFillColor(INK if i == 0 else META)
            yy = y - size - 1
            for ln in cl:
                c.drawString(xs[i] + 3, yy, ln); yy -= lead
        c.setStrokeColor(LINE); c.setLineWidth(0.5); c.line(x, y - h + 1, x + w, y - h + 1)
        y -= h
    return y

def checkbox(c, x, y, s=6.5):
    c.setStrokeColor(INK); c.setLineWidth(0.7); c.rect(x, y - 1.2, s, s, stroke=1, fill=0)

def arrow_down(c, x, y0, y1):
    c.setStrokeColor(GOLDC); c.setLineWidth(1.6); c.line(x, y0, x, y1 + 3)
    c.setFillColor(GOLDC); p = c.beginPath(); p.moveTo(x, y1); p.lineTo(x - 3, y1 + 4.5); p.lineTo(x + 3, y1 + 4.5); p.close()
    c.drawPath(p, fill=1, stroke=0)

def nonempty(lines):
    return [RX.plain(l) for l in lines if l.strip() and not l.lstrip().startswith(("-", "|")) and not l.lstrip()[:1].isdigit()]


# ---------------- 1. Turn Aid ----------------
def page_turn(c):
    pw, ph = letter
    top = header(c, pw, ph, "Turn Aid", "one per player · the Host goes first in every clockwise order")
    w = pw - 2 * M

    def turn(c, x, y, w):
        for i, (n, b) in enumerate(RX.steps("The Turn"), 1):
            y = lead_in(c, x, y, w, n, b, size=7.8, num=i) - 1.5
        y -= 2
        host = RX.paragraph("The Turn", "The Host")
        host = host[len("The Host."):].strip() if host.startswith("The Host.") else host
        host = ". ".join(host.split(". ")[:2]).rstrip(".") + "."    # who holds it and goes first, how it passes
        y = lead_in(c, x, y, w, "The Host", host, size=7.6) - 1.5
        bat = RX.paragraph("The Turn", "Battles")
        return lead_in(c, x, y, w, "Battles", bat[len("Battles"):].strip(), size=7.6, head_col=RED)
    y = box(c, M, top, w, "The Turn", turn)

    gap = 12; cw = (w - gap) / 2
    def empire(c, x, y, w):
        for i, (n, b) in enumerate(RX.steps("Empire Phase"), 1):
            y = lead_in(c, x, y, w, n, b, size=7.2, num=i) - 2.5
        return y
    yl = box(c, M, y, cw, "1 · Empire Phase", empire)

    xr = M + cw + gap
    phases = [n for n, _ in RX.steps("The Turn")]
    p2 = phases[1] if len(phases) > 1 else "Works Phase"
    def works(c, x, y, w):
        txt = " ".join(nonempty(RX.section(p2, True)))
        y = para(c, x, y, w, txt, size=7.2)
        try:
            dip = " ".join(nonempty(RX.section("Diplomacy Phase", True)))
            y -= 3; y = label(c, x, y, "Spring — Diplomacy Phase")
            y = para(c, x, y, w, dip, size=7.2)
        except KeyError:
            pass
        return y
    yr = box(c, xr, y, cw, f"2 · {p2}", works)

    def envoy(c, x, y, w):
        for i, (n, b) in enumerate(RX.steps("Envoy Phase"), 1):
            y = lead_in(c, x, y, w, n, b, size=7.2, num=i) - 2.5
        return y
    yr = box(c, xr, yr, cw, "3 · Envoy Phase", envoy)

    def rest(c, x, y, w):
        for i, (n, b) in enumerate(RX.steps("Rest Phase"), 1):
            y = lead_in(c, x, y, w, n, b, size=7.4, num=i) - 1.5
        return y
    if yl > yr:
        yl = box(c, M, yl, cw, "4 · Rest Phase", rest)
    else:
        yr = box(c, xr, yr, cw, "4 · Rest Phase", rest)

    # The Year: a row per Season, in play order (Season effect, then what that Season's Seasonal Yields pay)
    seasons = list(rd.SEASONS)
    start = SE.get("start_season") or getattr(rd, "AGE_YEAR_SEASON", seasons[0])
    order = seasons[seasons.index(start):] + seasons[:seasons.index(start)] if start in seasons else seasons
    pays = {}
    for it in RX.items("Treasury & Upkeep"):
        head, _, body = it.partition(" — ")
        if head in seasons: pays[head] = body
    def year(c, x, y, w):
        rows = [[s, SEASON_FX.get(s, rd.SEASONS[s].get("effect", "")), cap(pays.get(s, ""))] for s in order]
        return table(c, x, y, w, ["Season", "Season effect", "Season income"], rows, size=6.9, weights=[0.55, 1.5, 1.5])
    if yl > yr:
        box(c, M, yl, cw, "The Year · a Season per turn, the Rest Phase advances it", year)
    else:
        box(c, xr, yr, cw, "The Year · a Season per turn, the Rest Phase advances it", year)
    footer(c, pw, "Turn Aid")
    c.showPage()


# ---------------- 2. Envoy Flow ----------------
def page_envoy(c):
    pw, ph = landscape(letter)
    top = header(c, pw, ph, "Envoy Flow", "Envoy Phase · voting · what each outcome does")
    w = pw - 2 * M
    lw = w * 0.42; gap = 16; rx = M + lw + gap; rw = w - lw - gap

    # left: the six steps as a flowchart
    stps = RX.steps("Envoy Phase")
    size, lead = 7.4, 9.0
    hs = [para_h(c, lw - 16, b, size, lead) + 18 for _, b in stps]
    agap = (top - (M + 10) - sum(hs)) / max(1, len(stps) - 1)
    agap = max(9, min(agap, 18))
    y = top
    for i, ((n, b), h) in enumerate(zip(stps, hs), 1):
        quiet = "no talking" in b.lower()
        c.setFillColor(BOXBG); c.setStrokeColor(RED if quiet else INK); c.setLineWidth(1.0)
        c.roundRect(M, y - h, lw, h, 4, stroke=1, fill=1)
        c.setFont(SERIF_B, 8.6); c.setFillColor(INK); c.drawString(M + 8, y - 12, f"{i}. {_D(n)}")
        if quiet:
            c.setFont(SERIF_I, 7); c.setFillColor(RED); c.drawRightString(M + lw - 8, y - 12, "no talking")
        para(c, M + 8, y - 23, lw - 16, cap(b), size, lead)
        if i < len(stps):
            arrow_down(c, M + lw / 2, y - h, y - h - agap)
        y -= h + agap

    # right: voting, thresholds, outcomes
    sec = RX.section("Resolving an Envoy", True)
    paras = nonempty(sec)
    def voting(c, x, y, w):
        for p in paras[:2]:                     # the starting Authority, then "every other player may respond:"
            y = para(c, x, y, w, p, size=7.6) - 3
        for it in RX.items("Resolving an Envoy"):
            head, _, body = it.partition(" — ")
            y = lead_in(c, x + 8, y, w - 8, head, body, size=7.6) - 1
        for p in paras[2:4]:
            y -= 2; y = para(c, x, y, w, p, size=7.2, font=SERIF_I, color=MUTE)
        return y
    y = box(c, rx, top, rw, "Voting on an Envoy", voting)

    t = getattr(rd, "ENVOY_OUTCOME_THRESHOLDS", {})
    def thresholds(c, x, y, w):
        rows = [[f"{t['Condemned']} or less", "Condemned"], [f"{t['Failed']} or less", "Failed"],
                [f"{t['Passed']}+", "Passed"], [f"{t['Endorsed']}+", "Endorsed"]]
        return table(c, x, y, w, ["Net Influence", "Result"], [r for r in rows], size=7.6, weights=[1, 1])
    y = box(c, rx, y, rw, "Envoy Resolution", thresholds)

    out = getattr(rd, "ENVOY_OUTCOMES", {})
    order = [d for d in (["Diplomacy"] if not getattr(rd, "PHASE_REFORM", False) else []) + ["Prowess", "Cunning", "Piety", "Industry"] if d in out]
    def outcomes(c, x, y, w):
        rows = [[d, out[d].get("condemned", ""), out[d].get("failed", ""), out[d].get("passed", ""), out[d].get("endorsed", "")] for d in order]
        return table(c, x, y, w, ["Domain", "Condemned", "Failed", "Passed", "Endorsed"], rows, size=6.8, weights=[0.8, 2.2, 0.8, 1.6, 1.3])
    box(c, rx, y, rw, "What each outcome does", outcomes)
    footer(c, pw, "Envoy Flow")
    c.showPage()


# ---------------- 3. The Year ----------------
def page_year(c):
    pw, ph = landscape(letter)
    top = header(c, pw, ph, "The Year", "a Season per turn · the Rest Phase advances it")
    seasons = list(rd.SEASONS)
    start = SE.get("start_season") or getattr(rd, "AGE_YEAR_SEASON", seasons[0])
    order = seasons[seasons.index(start):] + seasons[:seasons.index(start)] if start in seasons else seasons
    pays = {}
    for it in RX.items("Treasury & Upkeep"):
        head, _, body = it.partition(" — ")
        if head in seasons: pays[head] = body
    bill = [it for it in RX.items("Treasury & Upkeep") if it.partition(" — ")[0] not in seasons]

    # wheel in the middle; Season cards in the four corners, clockwise from the top-left (Spring at top-left)
    cx, cy, R = pw / 2, (top + M + 70) / 2 + 10, 92
    c.setLineWidth(2)
    for i, s in enumerate(order):
        c.setFillColor(HexColor(SEA_COL.get(s, "#4f6a52"))); c.setStrokeColor(WHITE)   # first Season: top-left quarter, then clockwise
        p = c.beginPath(); p.moveTo(cx, cy)
        steps_ = 24
        for k in range(steps_ + 1):
            ang = math.radians(180 - i * 90 - k * 90 / steps_)
            p.lineTo(cx + R * math.cos(ang), cy + R * math.sin(ang))
        p.close(); c.drawPath(p, fill=1, stroke=1)
        mid = math.radians(180 - i * 90 - 45)
        lx, ly = cx + R * 0.58 * math.cos(mid), cy + R * 0.58 * math.sin(mid)
        c.setFillColor(WHITE); c.setFont(SERIF_B, 11); c.drawCentredString(lx, ly + 2, s)
        c.setFont(SERIF_I, 8); c.drawCentredString(lx, ly - 9, rd.SEASONS[s].get("name", ""))
    # hub + clockwise arrow ring
    c.setFillColor(BOXBG); c.setStrokeColor(INK); c.setLineWidth(1); c.circle(cx, cy, R * 0.22, stroke=1, fill=1)
    c.setFont(SERIF_B, 7); c.setFillColor(INK); c.drawCentredString(cx, cy + 1, "1 Season")
    c.drawCentredString(cx, cy - 7, "per turn")
    c.setStrokeColor(GOLDC); c.setLineWidth(2.2)
    rr = R + 9
    for i in range(4):
        a1, a2 = 180 - i * 90 - 8, 180 - i * 90 - 82
        p = c.beginPath()
        for k in range(21):
            ang = math.radians(a1 + (a2 - a1) * k / 20)
            (p.moveTo if k == 0 else p.lineTo)(cx + rr * math.cos(ang), cy + rr * math.sin(ang))
        c.drawPath(p, stroke=1, fill=0)
        ang = math.radians(a2); ex, ey = cx + rr * math.cos(ang), cy + rr * math.sin(ang)
        t = math.radians(a2 - 90)   # clockwise tangent
        c.setFillColor(GOLDC); q = c.beginPath(); q.moveTo(ex + 6 * math.cos(t), ey + 6 * math.sin(t))
        n = math.radians(a2)
        q.lineTo(ex + 4 * math.cos(n), ey + 4 * math.sin(n)); q.lineTo(ex - 4 * math.cos(n), ey - 4 * math.sin(n)); q.close()
        c.drawPath(q, fill=1, stroke=0)

    # Season cards
    cw = (pw - 2 * M - 2 * (R + 40)) / 2
    def card(s, x, ytop, below=False):
        col = HexColor(SEA_COL.get(s, "#4f6a52"))
        def body(c, x, y, w):
            y = label(c, x, y, "Season effect", GOLDC)
            y = para(c, x, y, w, SEASON_FX.get(s, rd.SEASONS[s].get("effect", "")), size=8)
            if s in pays:
                y -= 3; y = label(c, x, y, "Season income", GOLDC)
                y = para(c, x, y, w, cap(pays[s]), size=8)
            return y
        return box(c, x, ytop, cw, f"{s} — {rd.SEASONS[s].get('name', '')}", body, color=col)
    y0 = card(order[0], M, top)
    y1 = card(order[1], pw - M - cw, top)
    yb_top = min(y0, y1, cy - 6)          # lower cards start level with the wheel's middle
    y3 = card(order[3], M, yb_top)
    y2 = card(order[2], pw - M - cw, yb_top)

    # under the wheel: the Seasons rules and the Winter bill
    bx, bw = M + cw + 16, pw - 2 * (M + cw + 16)
    yy = cy - R - 22
    for p in nonempty(RX.section("Seasons", True)):
        yy = para(c, bx, yy, bw, p, size=7.4) - 3
    if bill:
        yy -= 2; yy = label(c, bx, yy, f"{SE.get('bill_season', 'Winter')} bill", GOLDC)
        for it in bill:
            head, _, body = it.partition(" — ")
            yy = lead_in(c, bx, yy, bw, head, body, size=7.2) - 1
    footer(c, pw, "The Year")
    c.showPage()


# ---------------- 4. Session 0 Setup ----------------
def page_setup(c):
    pw, ph = letter
    top = header(c, pw, ph, "Session 0 Setup", "the Host's checklist · tick each step")
    w = pw - 2 * M; gap = 12; cw = (w - gap) / 2

    def checks(items_):
        def draw(c, x, y, w):
            for head, body in items_:
                checkbox(c, x, y)
                if head:
                    y = lead_in(c, x + 11, y, w - 11, head, body, size=7.4) - 2
                else:
                    y = para(c, x + 11, y, w - 11, cap(body), size=7.4) - 2
            return y
        return draw

    def split_item(it):
        head, sep, body = it.partition(" — ")
        if sep and len(head) < 40: return head, body
        head, sep, body = it.partition(": ")
        if sep and len(head) < 30: return head, body
        return "", it

    yl = box(c, M, top, cw, "Table Setup", checks([split_item(i) for i in RX.items("Table Setup")]))
    yl = box(c, M, yl, cw, "Setup Order", checks(RX.steps("Setup Order")))

    def ages(c, x, y, w):
        rows = [[n, a.get("rising") or "Each player's choice", f"{a['years'][0]}–{a['years'][1]}"] for n, a in getattr(rd, "AGES", {}).items()]
        return table(c, x, y, w, ["Age", "Starting Rising", "Years"], rows, size=7.4, weights=[1.6, 1, 0.9])
    if getattr(rd, "AGES", None):
        yl = box(c, M, yl, cw, "Ages", ages)

    xr = M + cw + gap
    yr = box(c, xr, top, cw, "Player Setup (each player)", checks([split_item(i) for i in RX.items("Player Setup")]))

    def choices(c, x, y, w):
        hc = nonempty(RX.section("Hardcore", True))
        checkbox(c, x, y)
        y = lead_in(c, x + 11, y, w - 11, "Hardcore", RX.first_sentence(hc[0]) if hc else "", size=7.4) - 3
        bo = nonempty(RX.section("Bandit Options", True))
        if bo:
            y = para(c, x, y, w, bo[0], size=7.2, font=SERIF_I, color=MUTE) - 2
        for it in RX.items("Bandit Options"):
            head, body = split_item(it)
            checkbox(c, x, y)
            y = lead_in(c, x + 11, y, w - 11, head, body, size=7.2) - 2
        return y
    yr = box(c, xr, yr, cw, "The Host's choices (Wild Outlaw Country step)", choices)
    footer(c, pw, "Session 0 Setup")
    c.showPage()


# ---------------- 5. Treasury Ledger ----------------
def page_ledger(c):
    pw, ph = letter
    top = header(c, pw, ph, "Treasury Ledger", "one per player · a row per turn")
    w = pw - 2 * M
    c.setFont(SERIF_B, 9); c.setFillColor(INK)
    c.drawString(M, top - 4, "Player: ____________________________")
    st = getattr(rd, "STARTING_TREASURY", None)
    if st is not None:
        c.drawRightString(pw - M, top - 4, f"Starting Treasury: {st:,}")
    y = top - 18
    seasons = list(rd.SEASONS)
    start = SE.get("start_season") or seasons[0]
    order = seasons[seasons.index(start):] + seasons[:seasons.index(start)] if start in seasons else seasons
    pays = {}
    for it in RX.items("Treasury & Upkeep"):
        head, _, body = it.partition(" — ")
        if head in seasons: pays[head] = body
    for s in order:
        if s in pays:
            y = lead_in(c, M, y, w, s, pays[s], size=7.2) - 0.5
    y -= 6

    turns = int(getattr(rd, "GAME_TURN_LIMIT", 40))
    per = math.ceil(turns / 2); gap = 14; tw = (w - gap) / 2
    heads = ["Turn", "Season", "Season income", "Spent", "Gained", "Treasury"]
    wts = [0.5, 0.75, 1.25, 1, 1, 1.25]
    tot = sum(wts); widths = [tw * k / tot for k in wts]
    rh = min(20, (y - M - 18) / (per + 1))
    for col in range(2):
        x = M + col * (tw + gap); yy = y
        c.setFillColor(HEADBG); c.rect(x, yy - rh, tw, rh, stroke=0, fill=1)
        c.setFont(SERIF_B, 7.2); c.setFillColor(WHITE)
        xs = [x + sum(widths[:i]) for i in range(len(heads))]
        for i, h in enumerate(heads): c.drawString(xs[i] + 3, yy - rh + 4.5, h)
        yy -= rh
        for k in range(per):
            t = col * per + k + 1
            if t > turns: break
            s = order[(t - 1) % len(order)]
            if s == SE.get("bill_season"):
                c.setFillColor(HexColor("#eef1f5")); c.rect(x, yy - rh, tw, rh, stroke=0, fill=1)
            c.setFont(SERIF_B, 7.4); c.setFillColor(INK); c.drawString(xs[0] + 3, yy - rh + 4.5, str(t))
            c.setFont(SERIF, 7.4); c.setFillColor(HexColor(SEA_COL.get(s, "#33333b"))); c.drawString(xs[1] + 3, yy - rh + 4.5, s)
            c.setStrokeColor(GRIDC); c.setLineWidth(0.4); c.line(x, yy - rh, x + tw, yy - rh)
            for xv in xs[1:]: c.line(xv, yy, xv, yy - rh)
            yy -= rh
        c.setStrokeColor(GRIDC); c.rect(x, yy, tw, y - yy, stroke=1, fill=0)
    footer(c, pw, "Treasury Ledger")
    c.showPage()


PAGES = [page_turn, page_envoy] + ([page_year] if os.environ.get("TA_YEAR_PAGE") == "1" else []) + [page_setup, page_ledger]

def build(out):
    c = canvas.Canvas(out, pagesize=letter)
    c.setTitle("Renown — Table Aids")
    for pg in PAGES:
        size = letter if pg in (page_turn, page_setup, page_ledger) else landscape(letter)
        c.setPageSize(size)
        pg(c)
    import monument_tracks_sheet as MT          # 5-6: Monument Tracks, front & back
    MT.draw(c, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "renown_data_d10.py"))
    c.save()
    print("table aids ->", out)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "table_aids.pdf")
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out)
