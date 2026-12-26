#!/usr/bin/env python3
"""aid_kit.py - the printed aids' shared look (player_aid, combat_sheet, host_sheet, setup_sheet): Letter pages in the rulebook's fonts and colours.

A page is bands of columns of blocks. A block is a function (text size, width) -> reportlab flowables; bands() prints every block of a page at one
size, the largest at which the page holds them, so an aid never needs hand-tuned positions.

    c = book(out, "Player aid"); top = head(c, "Your turn"); bands(c, [[(1, [h("..."), steps([...])]), (1, [table(...)])]], top); foot(c, "front"); c.showPage()
"""
import html, os, re
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Flowable, Paragraph, Table, TableStyle, Spacer
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import renown_data as rd
import docx_tables as dt

HERE = os.path.dirname(os.path.abspath(__file__))
for _f, _n in (("EBG", "Regular"), ("EBG-B", "Bold"), ("EBG-I", "Italic")): pdfmetrics.registerFont(TTFont(_f, os.path.join(HERE, "fonts", f"EBGaramond-{_n}.ttf")))
pdfmetrics.registerFontFamily("EBG", normal="EBG", bold="EBG-B", italic="EBG-I", boldItalic="EBG-B")
RED, INK, SOFT, LINE, FILL, PAPER = (HexColor(x) for x in ("#7a2e22", "#26221c", "#6b6155", "#b7ab90", "#e7dfcc", "#f3ead3"))
W, H = letter; M = 34
HI, LO = 11.5, 6.6


def _nb(t): return re.sub(r"(?<=[A-Za-z)]) (?=[+\u2212-]\d)|(?<=Hook) (?=\d)", "\u00a0", t)      # a number stays with its word


def rich(t):
    """Rules text (display names, thousands commas, real minus signs, **bold**, *italic*) as reportlab markup."""
    t = re.sub(r"(?<![\w\u2013-])-(?=\d)", "\u2212", rd.display_text(str(t)))
    t = html.escape(_nb(t), quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    return re.sub(r"(?<!\*)\*(?!\s)(.+?)(?<!\s)\*(?!\*)", r"<i>\1</i>", t)


def _st(fs, lead=1.16, **k): return ParagraphStyle("a", fontName="EBG", fontSize=fs, leading=fs * lead, textColor=INK, **k)


class Bar(Flowable):
    """A heading over a hairline, with an optional note at its right."""
    def __init__(s, t, fs, w, note="", color=RED): super().__init__(); s.t, s.fs, s.width, s.note, s.color, s.height = rd.display_text(t), fs, w, note, color, fs * 1.62
    def wrap(s, aw, ah): return s.width, s.height
    def draw(s):
        c = s.canv; c.setFillColor(s.color); c.setFont("EBG-B", s.fs); c.drawString(0, s.fs * .52, s.t)
        if s.note: c.setFont("EBG-I", s.fs * .72); c.setFillColor(SOFT); c.drawRightString(s.width, s.fs * .55, rich(s.note).replace("<b>", "").replace("</b>", ""))
        c.setStrokeColor(s.color); c.setLineWidth(.8); c.line(0, s.fs * .22, s.width, s.fs * .22)


class Fig(Flowable):
    def __init__(s, f, w): super().__init__(); s.f, s.width, s.height = f, w, w * f.h / f.w
    def wrap(s, aw, ah): return s.width, s.height
    def draw(s): s.f.pdf(s.canv, 0, 0, s.width)


# ── blocks ──
def h(t, note="", color=RED, size=1.45): return lambda fs, w: [Spacer(1, fs * .35), Bar(t, fs * size, w, note, color)]
def sub(t): return lambda fs, w: [Paragraph(f'<font color="#7a2e22"><b>{rich(t)}</b></font>', _st(fs * 1.12, spaceBefore=fs * .3, spaceAfter=fs * .1))]
def p(t, k=1): return lambda fs, w: [Paragraph(rich(t), _st(fs * k, spaceAfter=fs * .35))]
def gap(k=.5): return lambda fs, w: [Spacer(1, fs * k)]
def fig(name):
    import rule_figs
    return lambda fs, w: [Fig(rule_figs.get(name), w), Spacer(1, fs * .4)]
def lines(L, k=1): return lambda fs, w: [Paragraph(rich(t), _st(fs * k, 1.12, spaceAfter=fs * .22)) for t in L]
def bullets(L): return lambda fs, w: [Paragraph(rich(t), _st(fs, leftIndent=fs * .95, spaceAfter=fs * .2), bulletText="\u2022") for t in L]
def lead(a, b, sep=" \u2014 "): return f"**{a}**" + (sep + b if b else "")
def steps(L, start=1, sep=" \u2014 "):
    return lambda fs, w: [Paragraph(f'{rich(lead(a, b, sep))}', _st(fs, leftIndent=fs * 1.25, spaceAfter=fs * .22, bulletFontName="EBG-B", bulletColor=RED, bulletFontSize=fs), bulletText=str(i)) for i, (a, b) in enumerate(L, start)]
def cap(t): return t[:1].upper() + t[1:]
def rule(heading, skip=(), only=None, refs=False, tables=()):
    """A rulebook section as it's written there: paragraphs, numbered steps, bullets and nested bullets. skip / only = lead words of the lines to
    leave out / keep; refs=True keeps the "(see …)" pointers; tables = blocks for the tables its paragraphs lead into ("…:"), in order."""
    import rules_extract as RX
    L = []
    for ln in RX.section(heading, True):
        if not ln.strip(): continue
        t = ln.strip() if refs else re.sub(r"\s*\(see [^)]*\)", "", ln.strip())
        m = re.match(r"(\d+)\.\s+(.*)", t); b = re.match(r"-\s+(.*)", t); deep = ln[:1] == " " and b
        L.append(("sub" if deep else "step" if m else "item" if b else "text", (m or b).group(m and 2 or 1) if (m or b) else t))
    word = lambda t: re.sub(r"[*]", "", t); keep = []; on = True
    for kind, t in L:
        if kind != "sub": on = not any(word(t).startswith(s) for s in skip) and (only is None or any(word(t).startswith(s) for s in only))
        if on: keep.append((kind, re.sub(r"^(\*\*.+?\*\*) \u2014 (.)", lambda m: f"{m[1]} \u2014 {m[2].upper()}", t)))
    def f(fs, w):
        out, i, tb = [], 0, list(tables)
        for n, (kind, t) in enumerate(keep):
            if kind == "step": i += 1; out.append(Paragraph(rich(t), _st(fs, leftIndent=fs * 1.25, spaceAfter=fs * .22, bulletFontName="EBG-B", bulletColor=RED, bulletFontSize=fs), bulletText=str(i)))
            elif kind == "text":
                out.append(Paragraph(rich(t), _st(fs, spaceAfter=fs * .35)))
                if tb and t.endswith(":") and (n + 1 == len(keep) or keep[n + 1][0] == "text"): out += tb.pop(0)(fs, w)
            else: d = fs * (2.2 if kind == "sub" else .95); out.append(Paragraph(rich(t), _st(fs, leftIndent=d, bulletIndent=d - fs * .95, spaceAfter=fs * .2), bulletText="\u2022"))
        return out
    return f
def note(t):
    def f(fs, w):
        x = Table([[Paragraph(rich(t), _st(fs * .96))]], colWidths=[w], style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), PAPER), ("LINEBEFORE", (0, 0), (0, -1), 2, HexColor("#c9a24a")),
                  ("TOPPADDING", (0, 0), (-1, -1), 2.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 5)]))
        return [x, Spacer(1, fs * .4)]
    return f


def rows_of(name):
    """(header, rows) of a docx_tables table, bold kept as **…**."""
    x, un = dt.get(name), html.unescape
    def cell(c): return "".join((f"**{un(t)}**" if "<w:b/>" in r else un(t)) for r in re.findall(r"<w:r>.*?</w:r>", c, re.S) for t in re.findall(r"<w:t[^>]*>([^<]*)</w:t>", r) if t).replace("****", "")
    R = [[cell(c) for c in re.findall(r"<w:tc>.*?</w:tc>", r, re.S)] for r in re.findall(r"<w:tr>.*?</w:tr>", x, re.S)]
    return [t.strip("*") for t in R[0]], R[1:]


def _least(head, rows, fs):
    """The narrowest the table can be: every column as wide as its longest word."""
    f = lambda x, b: pdfmetrics.stringWidth(rich(x).replace("&amp;", "&"), "EBG-B" if b else "EBG", fs)
    word = lambda x, b: max((f(q, b or "**" in x) for q in re.split(r"[\s*]+", x.replace("\u00a0", "i")) if q), default=0)
    return sum(max([word(hh, True)] + [word(r[i], False) for r in rows if i < len(r)]) + 9.5 for i, hh in enumerate(head))

def widths(head, rows, w, fs):
    """The rulebook's column widths (docx_tables._col_widths) for a table w points wide at this text size."""
    rows = [[re.sub(r"\*\*(.+?)\*\*", r"\1n", str(x)).replace("\u00a0", "i") for x in r] for r in rows]          # bold runs a little wider
    keep = dt.SZ, dt.USABLE_TWIPS, dt.CELL_PAD, dt.SLACK, dict(dt._TW)
    try: dt.SZ, dt.USABLE_TWIPS, dt.CELL_PAD, dt.SLACK = str(fs * 2), w * 20, 140, 30; dt._TW.clear(); return [x / 20 for x in dt._col_widths(head, rows, step=40)]
    finally: dt.SZ, dt.USABLE_TWIPS, dt.CELL_PAD, dt.SLACK = keep[:4]; dt._TW.clear(); dt._TW.update(keep[4])


def table(head, rows, k=.95, cols=None, fills=None, center=()):
    """fills = {(row, col): colour} counts body rows from 0; center = columns printed centred."""
    def f(fs, w):
        T = [[_nb(rd.display_text(str(x))) for x in r] for r in rows]; hd = [rd.display_text(x) for x in head]; z = fs * k
        while not cols and z > 5 and _least(hd, T, z) > w: z -= .1                    # a word never breaks: the table shrinks instead
        st = lambda c: _st(z, 1.12, alignment=1 if c in center else 0)
        ws = [w * q / sum(cols) for q in cols] if cols else widths(hd, T, w, z)
        body = [[Paragraph(f"<b>{rich(x)}</b>", st(i)) for i, x in enumerate(hd)]] + [[Paragraph(rich(x), st(i)) for i, x in enumerate(r)] for r in T]
        s = [("BACKGROUND", (0, 0), (-1, 0), FILL), ("LINEBELOW", (0, 0), (-1, -1), .5, LINE), ("LINEABOVE", (0, 0), (-1, 0), .8, LINE), ("VALIGN", (0, 0), (-1, -1), "TOP"),
             ("TOPPADDING", (0, 0), (-1, -1), z * .12), ("BOTTOMPADDING", (0, 0), (-1, -1), z * .3), ("LEFTPADDING", (0, 0), (-1, -1), 3.5), ("RIGHTPADDING", (0, 0), (-1, -1), 3.5)]
        s += [("BACKGROUND", (cc, r + 1), (cc, r + 1), HexColor(col)) for (r, cc), col in (fills or {}).items()]
        return [Table(body, colWidths=ws, style=TableStyle(s)), Spacer(1, fs * .55)]
    return f
def data_table(name, **k): return table(*rows_of(name), **k)


# ── pages ──
def book(out, title): c = canvas.Canvas(out, pagesize=letter); c.setTitle(f"Renown \u2014 {title}"); return c

def head(c, title, note="", w=W, h_=H):
    y = h_ - M - 12; c.setFillColor(INK); c.setFont("EBG-B", 19); c.drawString(M, y, "RENOWN"); x = M + c.stringWidth("RENOWN", "EBG-B", 19) + 9
    c.setFillColor(RED); c.setFont("EBG-B", 19); c.drawString(x, y, rd.display_text(title))
    if note: c.setFont("EBG-I", 10.5); c.setFillColor(SOFT); c.drawRightString(w - M, y + 1, rd.display_text(note))
    c.setStrokeColor(INK); c.setLineWidth(1.4); c.line(M, y - 7, w - M, y - 7); return y - 12

def foot(c, label, w=W):
    c.setFont("EBG-I", 7.5); c.setFillColor(SOFT); c.drawString(M, M - 12, rd.display_text(f"Renown \u2014 {label}")); c.drawRightString(w - M, M - 12, f"v{rd.VERSION}")

def _height(blocks, fs, w):
    fl = [f for b in blocks for f in b(fs, w)]; y = 0
    for i, f in enumerate(fl): y += f.wrap(w, 1e5)[1] + (f.getSpaceBefore() if i else 0) + f.getSpaceAfter()
    return y, fl

def bands(c, rows, top, bottom=M, x0=M, width=None, colgap=18, rowgap=2, hi=HI, lo=LO):
    """rows = bands down the page, each [(width share, blocks), ...] side by side. Prints them all at one size: the largest at which the page
    holds them. Returns that size."""
    width = width or W - 2 * M; room = top - bottom - rowgap * (len(rows) - 1)
    def lay(fs):
        out = []
        for cols in rows:
            tot = sum(s for s, _ in cols); ws = [(width - colgap * (len(cols) - 1)) * s / tot for s, _ in cols]
            out.append([(w,) + _height(b, fs, w) for (_, b), w in zip(cols, ws)])
        return out, sum(max(h_ for _, h_, _ in r) for r in out)
    fs = hi
    while fs > lo and lay(fs)[1] > room: fs -= .1
    L, tall = lay(fs)
    if tall > room + .5: raise SystemExit(f"aid_kit: the page is {tall - room:.0f} pt too tall at {fs:.1f} pt")
    for r in L:
        x = x0
        for w, _, fl in r:
            y = top
            for i, f in enumerate(fl):
                _, h_ = f.wrap(w, 1e5); y -= h_ + (f.getSpaceBefore() if i else 0); f.drawOn(c, x, y); y -= f.getSpaceAfter()
            x += w + colgap
        top -= max(h_ for _, h_, _ in r) + rowgap
    return fs


def check_cues(cues, heading, names=None):
    """A cue list has exactly the rulebook's steps, in order, and no number that its rule doesn't have."""
    import rules_extract as RX
    st = [(a.rstrip("."), a) for a, _ in RX.steps(heading)]; want = [rd.display_text(k) for k in cues]
    if [a for a, _ in st] != want: raise SystemExit(f"aid_kit: cues for {heading} are {want}, the rulebook's steps {[a for a, _ in st]}")
    txt = " ".join(RX.section(heading)); num = lambda t: set(re.findall(r"\d+", t.replace(",", "")))
    odd = {k: sorted(num(rd.display_text(v)) - num(txt) - {"1"}) for k, v in cues.items()}
    if any(odd.values()): raise SystemExit(f"aid_kit: numbers in the {heading} cues that the rule doesn't have: { {k: v for k, v in odd.items() if v} }")
