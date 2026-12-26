#!/usr/bin/env python
# action_spread.py - every action on one open-book spread: two portrait Letter pages, two columns each.
# Per Domain: its Edict outcomes (Condemned / Failed / Passed / Endorsed, ENVOY_OUTCOMES), the notes every action in it
# shares (printed once), then each action: name, Standing it needs, cost, effect, its own Endorsed effect and its own notes.
# Everything is read from renown_data (ACTIONS, ENVOY_OUTCOMES) through the display layer; nothing is typed here.
# The type shrinks in steps until the whole set fits the two pages.
# Usage:  python action_spread.py [out.pdf]     (default: cards/action_spread.pdf)
import os, sys, ast
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from display_pdf import D as _D
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Table, TableStyle, Spacer, KeepTogether, FrameBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape
import renown_data as rd

HERE = os.path.dirname(os.path.abspath(__file__))
FONT, FONT_B, FONT_I = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
for d in (os.path.join(HERE, "..", "fonts"), os.path.join(HERE, "fonts")):
    try:
        pdfmetrics.registerFont(TTFont("EBG", os.path.join(d, "EBGaramond-Regular.ttf")))
        pdfmetrics.registerFont(TTFont("EBG-B", os.path.join(d, "EBGaramond-Bold.ttf")))
        pdfmetrics.registerFont(TTFont("EBG-I", os.path.join(d, "EBGaramond-Italic.ttf")))
        pdfmetrics.registerFontFamily("EBG", normal="EBG", bold="EBG-B", italic="EBG-I", boldItalic="EBG-B")
        FONT, FONT_B, FONT_I = "EBG", "EBG-B", "EBG-I"
        break
    except Exception:
        continue

DOMAINS = ["Diplomacy", "Prowess", "Cunning", "Piety", "Industry"]
COLORS = {"Prowess": "#B23A3A", "Cunning": "#5B3A8C", "Piety": "#9A7A12", "Industry": "#3A7A4A", "Diplomacy": "#2A4D7F"}
TIERS = ("Rising", "Established", "Sovereign")
PAGE_W, PAGE_H = letter
M = 0.4 * inch
GUT = 0.22 * inch


def _notes(a):
    n = a.get("notes")
    if isinstance(n, str):
        try:
            n = ast.literal_eval(n)
        except Exception:
            n = [n]
    return [str(x).strip() for x in (n or []) if str(x).strip()]


def _t(s):
    return escape(_D(str(s or "").strip()))


def _req(a, dom):
    r = str(a.get("requires") or "").strip()
    if not r:
        return ""
    w = r.split()
    return w[0] if len(w) == 2 and w[0] in TIERS and w[1] == dom else r


def _cost(a):
    c = str(a.get("cost") or "").strip()
    return "" if c.lower() in ("", "none", "0", "0 gold", "-", "—") else c


def story(fs):
    lead = fs * 1.18
    body = ParagraphStyle("b", fontName=FONT, fontSize=fs, leading=lead, spaceAfter=fs * 0.45)
    note = ParagraphStyle("n", parent=body, fontName=FONT_I, fontSize=fs * 0.92, leading=lead * 0.95, textColor=HexColor("#333333"))
    head = ParagraphStyle("h", fontName=FONT_B, fontSize=fs * 1.45, leading=fs * 1.7, textColor=white)
    cell = ParagraphStyle("c", fontName=FONT, fontSize=fs * 0.92, leading=lead * 0.95)
    title = ParagraphStyle("t", fontName=FONT_B, fontSize=fs * 2.1, leading=fs * 2.4, spaceAfter=fs * 0.5)
    out = [Paragraph(_t("Actions"), title)]
    O = getattr(rd, "ENVOY_OUTCOMES", {})
    for dom in DOMAINS:
        acts = [(n, a) for n, a in rd.ACTIONS.items() if a.get("domain") == dom]
        if not acts:
            continue
        col = HexColor(COLORS[dom])
        bar = Table([[Paragraph(_t(dom), head)]], colWidths=["100%"])
        bar.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), col), ("LEFTPADDING", (0, 0), (-1, -1), 4),
                                 ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
        oc = O.get(dom) or {}
        rows = [[Paragraph("<b>%s</b>" % _t(k.capitalize()), cell), Paragraph(_t(oc[k]), cell)]
                for k in ("condemned", "failed", "passed", "endorsed") if oc.get(k)]
        otab = Table(rows, colWidths=[fs * 5.2, None]) if rows else None
        if otab:
            otab.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 2),
                                      ("RIGHTPADDING", (0, 0), (-1, -1), 2), ("TOPPADDING", (0, 0), (-1, -1), 0.5),
                                      ("BOTTOMPADDING", (0, 0), (-1, -1), 0.5), ("LINEBELOW", (0, 0), (-1, -2), 0.25, HexColor("#CCCCCC")),
                                      ("BOX", (0, 0), (-1, -1), 0.5, col)]))
        shared = None
        for _, a in acts:
            s = set(_notes(a))
            shared = s if shared is None else shared & s
        shared = shared if len(acts) > 1 else set()
        block = [bar, Spacer(1, fs * 0.3)] + ([otab, Spacer(1, fs * 0.35)] if otab else [])
        block += [Paragraph(_t(x), note) for x in _notes(acts[0][1]) if x in shared]
        first = True
        for name, a in acts:
            tags = [x for x in (_req(a, dom), ("Cost: " + _cost(a)) if _cost(a) else "") if x]
            txt = "<font color='%s'><b>%s</b></font>" % (COLORS[dom], _t(name))
            if tags:
                txt += " <i>(%s)</i>" % _t(" · ".join(tags))
            txt += " " + _t(a.get("effect"))
            end = str(a.get("endorsed") or "").strip().rstrip(".")
            if end and end.lower() != str(oc.get("endorsed") or "").strip().rstrip(".").lower():
                txt += " <b>%s</b> %s." % (_t("Endorsed:"), _t(end))
            own = [x for x in _notes(a) if x not in shared]
            p = [Paragraph(txt, body)] + [Paragraph(_t(x), note) for x in own]
            if first:
                out.append(KeepTogether(block + p))
                first = False
            else:
                out.append(KeepTogether(p))
        out.append(Spacer(1, fs * 0.5))
    return out


def build(path, fs):
    cw = (PAGE_W - 2 * M - GUT) / 2
    frames = [Frame(M, M, cw, PAGE_H - 2 * M, id="L", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0),
              Frame(M + cw + GUT, M, cw, PAGE_H - 2 * M, id="R", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)]
    pages = []

    def onpage(c, doc):
        pages.append(doc.page)
        c.setStrokeColor(HexColor("#BBBBBB"))
        c.setLineWidth(0.4)
        c.line(PAGE_W / 2, M, PAGE_W / 2, PAGE_H - M)
    doc = BaseDocTemplate(path, pagesize=letter, leftMargin=M, rightMargin=M, topMargin=M, bottomMargin=M,
                          title="Renown - Actions", author="Renown")
    doc.addPageTemplates([PageTemplate(id="p", frames=frames, onPage=onpage)])
    doc.build(story(fs))
    return len(pages)


def main(out=None):
    out = out or os.path.join(HERE, "cards", "action_spread.pdf")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    fs = 14.0
    while fs >= 6.0:
        n = build(out, fs)
        if n <= 2:
            print("wrote %s  (%d pages, %.1f pt)" % (out, n, fs))
            return out
        fs -= 0.25
    print("did not fit two pages at 6 pt: %s has %d pages" % (out, n))
    return out


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
