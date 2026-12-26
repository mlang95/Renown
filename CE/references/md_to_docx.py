#!/usr/bin/env python3
"""md_to_docx.py — render a prose Markdown rules doc to a printed book (.docx): Letter pages, cover, contents, two text columns,
tables and figures generated live from renown_data wherever a marker appears, and an index.

  - prose          -> the .md
  - data tables    -> renown_data.py, via docx_tables: {{TABLE:name}} / {{ACTIONS:Domain}} / {{LIST:NAME}} / {{GLOSSARY:All}}
  - diagrams       -> {{FIG:name}} (rule_figs.py)
  - inline subs    -> {{VAL:path}}, {{DEF:term}}, {{TERM:term}}, {{IDX:term}}, {{SEE:id}}, {{VERSION}}
  - "> text"       -> a boxed example ("\\n" inside a data string starts a new line of the box)
  - book furniture -> {{TOC}}, {{INDEX}}, "chapter ... page" footer

Layout. Text runs in two columns. A table in docx_tables.NARROW sits in its column; every other table spans the page. When only a little text
stands between a heading and such a table, the heading and that text span the page with it, so the three stay together.
Word builds the contents page, the index and the page numbers: word_pdf.ps1 opens the file, updates them, saves it and writes the PDF.

Usage:  python md_to_docx.py RULES.md Rules.docx [--no-numbers] [--no-cover] [--title "Teaching Guide"] [--cover-art art.png]
"""
import os, re, sys, tempfile
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.enum.style import WD_STYLE_TYPE
from docx.shared import Pt, Twips, Inches, RGBColor, Emu
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import qn
import docx_tables as dt
import rule_numbers as rn
import renown_data as _rd

VERSION = str(getattr(_rd, "VERSION", "")); DRAFT_NOTE = str(getattr(_rd, "DRAFT_NOTE", ""))
FONT = "EB Garamond"
W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
PAGE_W, PAGE_H, MARGIN_X, MARGIN_Y = 12240, 15840, (12240 - dt.PAGE_TWIPS) // 2, 1000       # Letter, twips
INK, ACCENT = RGBColor(0x2B, 0x26, 0x20), RGBColor(0x7A, 0x2E, 0x22)
BODY_PT = int(dt.BODY_SZ) / 2
HEAD = {1: (22, 16, 6), 2: (14.5, 10, 3), 3: (12, 8, 2), 4: (11, 6, 2)}                    # level: (size, before, after)
WIDE_TEXT = 620       # up to this many characters between a heading and a page-wide table: they span the page with it
FULL_PAGE_CHAPTERS = {"Infrastructure", "Glossary", "Holdings", "Equipment", "Index"}      # each starts a new page

TABLE_MK    = re.compile(r"^\s*\{\{TABLE:([a-z_]+)\}\}\s*$")
GLOSSCAT_MK = re.compile(r"^\s*\{\{GLOSSARY:([^}]+)\}\}\s*$")
TOC_MK      = re.compile(r"^\s*\{\{TOC\}\}\s*$")
INDEX_MK    = re.compile(r"^\s*\{\{INDEX\}\}\s*$")
FIG_MK      = re.compile(r"^\s*\{\{FIG:([a-z_]+)\}\}\s*$")
TERM_MK     = re.compile(r"\{\{TERM:([^}]+)\}\}")
IDX_MK      = re.compile(r"\{\{IDX:([^}]+)\}\}")
ACTIONS_MK  = re.compile(r"^\s*\{\{ACTIONS:([A-Za-z]+)\}\}\s*$")
LIST_MK     = re.compile(r"^\s*\{\{LIST:([A-Z_]+)\}\}\s*$")
DEF_MK      = re.compile(r"\{\{DEF:([^}]+)\}\}")
VAL_MK      = re.compile(r"\{\{VAL:([^}]+)\}\}")
VERSION_MK  = re.compile(r"\{\{VERSION\}\}")
INLINE      = re.compile(r"(\*\*\*.+?\*\*\*|\*\*.+?\*\*|\*.+?\*|`.+?`)")
LIST_RE     = re.compile(r"^([ \t]*)([-*]|\d+\.)\s+(.*)$")


# ── inline text ──
def _subs(text):
    """Inline markers (run before run parsing), then the display names players read."""
    text = VERSION_MK.sub(VERSION, text)
    text = VAL_MK.sub(lambda m: dt.value(m.group(1).strip()), text)
    text = DEF_MK.sub(lambda m: dt.definition(m.group(1).strip()) or m.group(0), text)
    text = TERM_MK.sub(lambda m: _term(m.group(1).strip()), text)
    text = IDX_MK.sub(lambda m: dt.xe_mark(m.group(1).strip()), text)
    return _rd.display_md(text)


def _term(term):
    key, d = dt.lookup(term)
    if key is None:
        raise KeyError(f"TERM '{term}' is not in GLOSSARY")
    return f"**{term}** — {d}" + dt.xe_mark(key)


def _numbered_refs(text):
    """"(see Voting)" -> "(see 4.3 Voting)": the section numbers this book prints."""
    heads = {t: n for n, t in rn.ANCHORS.values() if n and not n[:1].islower()}
    names = "|".join(re.escape(t) for t in sorted(heads, key=len, reverse=True))
    one = re.compile(rf"(?<![\w.])({names})(?![\w])")
    return re.sub(r"\bsee [^().;\n]+", lambda m: one.sub(lambda k: f"{heads[k.group(1)]} {k.group(1)}", m.group(0)), text)


def _runs(paragraph, text, base_bold=False, base_size=None, color=None):
    """Add runs to a paragraph, parsing **bold**, *italic*, ***both***, `code`; XE sentinels -> index fields."""
    for j, chunk in enumerate(dt.XE_RE.split(_subs(text))):                 # [text, term, text, term, ...]
        if j % 2:
            for r in parse_xml(f'<w:root xmlns:w="{W_NS}">{dt.xe_field_xml(chunk)}</w:root>'):
                paragraph._p.append(r)
            continue
        for part in INLINE.split(chunk):
            if part == "":
                continue
            bold, ital, body = base_bold, False, part
            if part.startswith("***") and part.endswith("***"):
                bold, ital, body = True, True, part[3:-3]
            elif part.startswith("**") and part.endswith("**"):
                bold, body = True, part[2:-2]
            elif part.startswith("*") and part.endswith("*") and len(part) > 2:
                ital, body = True, part[1:-1]
            elif part.startswith("`") and part.endswith("`"):
                body = part[1:-1]
            r = paragraph.add_run(body)
            r.font.name = FONT
            if base_size: r.font.size = Pt(base_size)
            if color is not None: r.font.color.rgb = color
            r.bold, r.italic = bold or None, ital or None


# ── sections: one or two columns ──
class Book:
    """The document plus the column state. A section's sectPr sits at its END, so `cols` / `newpage` describe the section being written."""
    def __init__(s):
        s.doc = Document(); s.cols, s.newpage, s.empty = 1, False, True
        sec = s.doc.sections[0]
        sec.page_width, sec.page_height = Twips(PAGE_W), Twips(PAGE_H)
        sec.left_margin = sec.right_margin = Twips(MARGIN_X); sec.top_margin = sec.bottom_margin = Twips(MARGIN_Y)
        sec.header_distance, sec.footer_distance = Twips(500), Twips(520)
        s.styles()

    def styles(s):
        st = s.doc.styles
        n = st["Normal"]; n.font.name = FONT; n.font.size = Pt(BODY_PT); n.font.color.rgb = INK
        pf = n.paragraph_format; pf.space_before, pf.space_after, pf.line_spacing = Pt(0), Pt(5), 1.0; pf.widow_control = True
        def mk(name, size, bold=False, before=0, after=0, left=0, first=0):
            x = st[name] if name in [q.name for q in st] else st.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
            x.element.attrib.pop(qn("w:customStyle"), None)
            f = x.element.get_or_add_rPr().find(qn("w:rFonts"))
            if f is not None: x.element.rPr.remove(f)                          # the template's theme fonts win over a named font
            x.font.name, x.font.size, x.font.bold, x.font.italic = FONT, Pt(size), bold, False; x.font.color.rgb = INK
            p = x.paragraph_format; p.space_before, p.space_after, p.line_spacing = Pt(before), Pt(after), 1.0
            p.left_indent, p.first_line_indent = Pt(left), Pt(first); return x
        for lvl, (size, b, a) in HEAD.items():
            h = mk(f"Heading {lvl}", size, True, b, a); h.paragraph_format.keep_with_next = True
            if lvl < 3: h.font.color.rgb = ACCENT
        bd = parse_xml(f'<w:pBdr xmlns:w="{W_NS}"><w:bottom w:val="single" w:sz="12" w:space="2" w:color="7A2E22"/></w:pBdr>')
        ppr = st["Heading 1"].element.get_or_add_pPr(); ppr.insert_element_before(bd, "w:shd", "w:tabs", "w:suppressAutoHyphens", "w:spacing", "w:ind", "w:jc", "w:outlineLvl")
        for name, left, first in (("List Bullet", 13, -10), ("List Bullet 2", 30, -10), ("List Bullet 3", 44, -10)):
            mk(name, BODY_PT, False, 0, 2.5, left, first)
        w = dt.COL_TWIPS
        for name, bold, size, left, before in (("TOC 1", True, 10.5, 0, 3.5), ("TOC 2", False, 9.5, 12, 0)):
            x = mk(name, size, bold, before, 0, left); x.paragraph_format.line_spacing = Pt(11.4)
            x.paragraph_format.tab_stops.add_tab_stop(Twips(w), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        mk("Index 1", 8.5, False, 0, 0, 10, -10); mk("Index Heading", 11, True, 5, 1)

    # -- section breaks
    def _sectpr(s):
        cols = {1: '<w:cols w:space="708"/>'}.get(s.cols, f'<w:cols w:num="{s.cols}" w:space="{dt.COL_GAP}" w:equalWidth="1"/>')
        return (f'<w:sectPr xmlns:w="{W_NS}"><w:type w:val="{"nextPage" if s.newpage else "continuous"}"/><w:pgSz w:w="{PAGE_W}" w:h="{PAGE_H}"/>'
                f'<w:pgMar w:top="{MARGIN_Y}" w:right="{MARGIN_X}" w:bottom="{MARGIN_Y}" w:left="{MARGIN_X}" w:header="500" w:footer="520" w:gutter="0"/>{cols}</w:sectPr>')

    def section(s, cols, newpage=False):
        """Start a section with this many columns (no-op when nothing changes)."""
        if cols == s.cols and not newpage: return
        if newpage and s.cols > 1 and not s.empty:                                            # even out the columns above the page break
            s.section(1); s.xml('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>')
        if not s.empty:
            p = parse_xml(f'<w:p xmlns:w="{W_NS}"><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>')
            p.pPr.append(parse_xml(s._sectpr())); s._append(p); s.newpage = False
        s.cols, s.newpage, s.empty = cols, newpage or (s.newpage and s.empty), True

    def finish(s):
        body = s.doc.element.body; old = body.find(qn("w:sectPr")); new = parse_xml(s._sectpr())
        for k in list(new): pass
        for tag in ("w:type", "w:pgSz", "w:pgMar", "w:cols", "w:docGrid"):
            e = old.find(qn(tag))
            if e is not None: old.remove(e)
        for e in list(new): old.append(e)

    def _append(s, el): s.doc.element.body.find(qn("w:sectPr")).addprevious(el)

    # -- content
    def xml(s, ooxml):
        for child in list(parse_xml(f'<w:root xmlns:w="{W_NS}">{ooxml}</w:root>')): s._append(child)
        s.empty = False

    def par(s, text="", style=None, **kw):
        p = s.doc.add_paragraph(style=style); s.empty = False
        if text: _runs(p, text, **kw)
        return p

    def table(s, build):
        dt.set_width(dt.PAGE_TWIPS if s.cols == 1 else dt.COL_TWIPS)
        if s.empty: s.xml('<w:p><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="0" w:line="110" w:lineRule="exact"/></w:pPr></w:p>')   # the table opens a section
        s.xml(build())
        s.xml('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p>')      # air under the table

    def picture(s, path, width_twips):
        p = s.doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(4), Pt(8)
        p.add_run().add_picture(path, width=Twips(width_twips)); s.empty = False


# ── fields ──
def _field(instr, placeholder, size):
    rpr = f'<w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:sz w:val="{size}"/></w:rPr>'
    return (f'<w:r>{rpr}<w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r>{rpr}<w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>'
            f'<w:r>{rpr}<w:fldChar w:fldCharType="separate"/></w:r><w:r>{rpr}<w:t xml:space="preserve">{placeholder}</w:t></w:r><w:r>{rpr}<w:fldChar w:fldCharType="end"/></w:r>')


def _footer(doc, title):
    """Chapter on the left, the version and the alpha note (DRAFT_NOTE) in the middle, page number on the right. Only the first section after
    the cover owns one; later sections inherit it."""
    secs = list(doc.sections); k = 1 if len(secs) > 1 and doc._cover else 0
    if k: secs[0].footer.is_linked_to_previous = False
    f = secs[k].footer; f.is_linked_to_previous = False; p = f.paragraphs[0]; p.style = doc.styles["Normal"]
    p.paragraph_format.tab_stops.add_tab_stop(Twips(dt.PAGE_TWIPS // 2), WD_TAB_ALIGNMENT.CENTER); p.paragraph_format.tab_stops.add_tab_stop(Twips(dt.PAGE_TWIPS), WD_TAB_ALIGNMENT.RIGHT)
    rpr = f'<w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:sz w:val="18"/></w:rPr>'
    small = f'<w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:i/><w:color w:val="6B6155"/><w:sz w:val="15"/></w:rPr>'
    note = f"v{VERSION}" + (f"  \u00b7  {DRAFT_NOTE}" if DRAFT_NOTE else "")
    xml = (_field('STYLEREF "Heading 1"', title, 18) + f'<w:r>{rpr}<w:tab/></w:r><w:r>{small}<w:t xml:space="preserve">{note}</w:t></w:r><w:r>{rpr}<w:tab/></w:r>' + _field("PAGE", "1", 20))
    for r in parse_xml(f'<w:root xmlns:w="{W_NS}">{xml}</w:root>'): p._p.append(r)
    if k:                                                                     # page 1 is the first page after the cover
        sp = secs[k]._sectPr; pg = OxmlElement("w:pgNumType"); pg.set(qn("w:start"), "1")
        sp.find(qn("w:cols")).addprevious(pg)


# ── cover ──
def cover_png(path, title, sub, art=None, w=1700, h=2200):
    """The whole cover as one page-size picture: map art over a dark title band."""
    from PIL import Image, ImageDraw, ImageFont
    fonts = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
    F = lambda n, s: ImageFont.truetype(os.path.join(fonts, n + ".ttf"), s)
    im = Image.new("RGB", (w, h), "#2b2620"); dr = ImageDraw.Draw(im); top = int(h * .60)
    if art:
        a = Image.open(art).convert("RGB"); k = max(w / a.width, top / a.height); a = a.resize((int(a.width * k + 1), int(a.height * k + 1)), Image.LANCZOS)
        x, y = (a.width - w) // 2, (a.height - top) // 2; im.paste(a.crop((x, y, x + w, y + top)), (0, 0))
    dr.rectangle([0, top, w, top + 14], fill="#c9a24a")
    cap = title.upper(); f = F("EBGaramond-ExtraBold", 230); sp = 26
    widths = [f.getlength(c) for c in cap]; tot = sum(widths) + sp * (len(cap) - 1)
    if tot > w - 200: f = F("EBGaramond-ExtraBold", int(230 * (w - 200) / tot)); widths = [f.getlength(c) for c in cap]; tot = sum(widths) + sp * (len(cap) - 1)
    x = (w - tot) / 2
    for c, cw in zip(cap, widths): dr.text((x, top + 270), c, font=f, fill="#f4ecd8", anchor="ls"); x += cw + sp
    y = top + 370
    for t, size, name, col in sub:
        for ln in t.split("\n"): dr.text((w / 2, y), ln, font=F(name, size), fill=col, anchor="ms"); y += int(size * 1.35)
        y += 26 if size < 60 else 60
        if name == "EBGaramond-Italic": y += 70
    im.save(path, quality=93, subsampling=0, optimize=True, dpi=(200, 200)); return path      # .jpg: painted ground is several MB as .png


def _cover(bk, png):
    """A full-bleed picture anchored to the page, alone in its own section."""
    p = bk.doc.add_paragraph(); p.paragraph_format.space_after = Pt(0); p.add_run().add_picture(png, width=Twips(PAGE_W), height=Twips(PAGE_H)); bk.empty = False
    inl = p._p.find(".//" + qn("wp:inline")); g = inl.find(qn("a:graphic")); ext = inl.find(qn("wp:extent")); pr = inl.find(qn("wp:docPr")); pr.set("descr", "Cover: a hex map of forests, mountains and hills")
    a = parse_xml('<wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0" simplePos="0" '
                  'relativeHeight="1" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>'
                  '<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>'
                  f'<wp:extent cx="{ext.get("cx")}" cy="{ext.get("cy")}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/></wp:anchor>')
    for e in (pr, inl.find(qn("wp:cNvGraphicFramePr")), g):
        if e is not None: a.append(e)
    inl.getparent().replace(inl, a)


# ── markdown -> blocks ──
def _gfm_cells(row):
    return [c.strip() for c in row.strip().strip("|").split("|")]


def _blocks(text):
    """[(kind, payload)] in reading order: head, par, item, box, table, gfm, fig, actions, list, glossary, toc, index."""
    L, out, i = text.split("\n"), [], 0
    while i < len(L):
        raw = L[i].rstrip(); s = raw.strip(); i += 1
        if not s: continue
        raw = re.sub(r"^(\s*)\{\{VAL:([^}]+)\}\}\.(?=\s)", lambda m: m.group(1) + dt.value(m.group(2).strip()) + ".", raw)      # a step number from the data
        for kind, rx in (("table", TABLE_MK), ("glossary", GLOSSCAT_MK), ("actions", ACTIONS_MK), ("list", LIST_MK), ("fig", FIG_MK), ("toc", TOC_MK), ("index", INDEX_MK)):
            m = rx.match(raw)
            if m: out.append((kind, m.group(1).strip() if m.groups() else "")); break
        else:
            h = re.match(r"^(#{1,6})\s+(.*)$", s)
            if h: out.append(("head", (len(h.group(1)), h.group(2)))); continue
            if s.startswith(">"):
                t = _subs(s[1:].strip()).replace("\\n", "\n")
                out.append(("box", t.split("\n"))); continue
            if "|" in s and i < len(L) and re.match(r"^\s*\|?[\s:\-|]+\|[\s:\-|]*$", L[i].strip()) and "-" in L[i]:
                head, rows = _gfm_cells(s), []; i += 1
                while i < len(L) and "|" in L[i] and L[i].strip(): rows.append(_gfm_cells(L[i])); i += 1
                out.append(("gfm", ([_subs(c) for c in head], [[_subs(c) for c in r] for r in rows]))); continue
            m = LIST_RE.match(raw)
            if m:
                ws = len(m.group(1).replace("\t", "    ")); out.append(("item", (ws // 4 + (1 if ws % 4 >= 2 else 0), m.group(2), m.group(3)))); continue
            out.append(("par", s))
    return out


def _is_wide(b):
    kind, x = b
    if kind == "table": return x not in dt.NARROW
    if kind == "gfm": return WIDE_GFM or len(x[0]) > 3
    return False


WIDE_GFM = False                                                                                 # the Teaching Guide: its tables, and a box that opens a chapter, across the page


def _plan(blocks):
    """Columns for each block: 1 = across the page, 2 = in the text columns."""
    n = len(blocks); cols = [2] * n
    ln = lambda b: len(b[1]) if b[0] == "par" else len(b[1][2]) if b[0] == "item" else 9999 if b[0] in ("box", "fig", "actions", "glossary", "list", "table", "gfm") else 0
    for k, b in enumerate(blocks):
        if b[0] == "head" and b[1][0] == 1: cols[k] = 1
        if b[0] == "head" and b[1][0] == 1 and k + 1 < n and blocks[k + 1][0] == "par" and k + 2 < n and blocks[k + 2][0] == "head": cols[k + 1] = 1     # a chapter's one-line opening
        if WIDE_GFM and b[0] == "box" and k and blocks[k - 1][0] == "head" and blocks[k - 1][1][0] == 1: cols[k] = 1
        if not _is_wide(b): continue
        cols[k] = 1; j = k - 1; size = 0
        while j >= 0 and blocks[j][0] != "head" and cols[j] == 2: size += ln(blocks[j]); j -= 1
        if size <= WIDE_TEXT:
            for q in range(max(j, 0), k): cols[q] = 1
        j = k + 1; size = 0                                                                    # a short note under the table, then another heading
        while j < n and blocks[j][0] == "par": size += ln(blocks[j]); j += 1
        if size <= 330 and (j == n or blocks[j][0] == "head"):
            for q in range(k + 1, j): cols[q] = 1
    return cols


def _index_plan(blocks):
    """{section number: [term, ...]}: a glossary term is indexed where the rules explain it (GLOSSARY_SEE). Fills dt.INDEXED."""
    marks = {}; disp = _rd.display_text
    for term, v in getattr(_rd, "GLOSSARY_SEE", {}).items():
        r = rn.ref(v[1] if isinstance(v, tuple) else v)
        if r: marks.setdefault(r[0], []).append(str(term))
    dt.INDEXED.clear(); dt.INDEXED.update(disp(t) for ts in marks.values() for t in ts)
    for kind, x in blocks:
        t = x if kind == "par" else x[2] if kind == "item" else ""
        dt.INDEXED.update(disp(m.strip()) for m in TERM_MK.findall(t) + IDX_MK.findall(t))
        if kind == "actions": dt.INDEXED.update(_rd.display(n) for n, a in _rd.ACTIONS.items() if a.get("domain") == x)
    return marks


def _box(bk, lines):
    """A shaded example with a rule down its left side."""
    for j, t in enumerate(lines):
        p = bk.par(t, base_size=BODY_PT - 0.5); pf = p.paragraph_format; last = j == len(lines) - 1
        pf.space_before, pf.space_after = Pt(3 if j == 0 else 0), Pt(8 if last else 2); pf.left_indent, pf.right_indent = Pt(9), Pt(5)
        pf.keep_with_next = not last; pf.keep_together = True
        ppr = p._p.get_or_add_pPr()
        edge = "".join(f'<w:{e} w:val="single" w:sz="{z}" w:space="{sp}" w:color="{c}"/>' for e, z, sp, c in (("top", 4, 3, "F3EAD3"), ("left", 24, 6, "C9A24A"), ("bottom", 4, 3, "F3EAD3"), ("right", 4, 4, "F3EAD3")))
        ppr.insert_element_before(parse_xml(f'<w:pBdr xmlns:w="{W_NS}">{edge}</w:pBdr>'), "w:shd", "w:tabs", "w:spacing", "w:ind", "w:jc", "w:rPr")
        ppr.insert_element_before(parse_xml(f'<w:shd xmlns:w="{W_NS}" w:val="clear" w:color="auto" w:fill="F3EAD3"/>'), "w:tabs", "w:spacing", "w:ind", "w:jc", "w:rPr")


def render(md_path, out_path, numbered=True, cover=True, title=None, art=None):
    text, _ = rn.number_md(open(md_path, encoding="utf-8").read(), mode="docx" if numbered else "plain")
    if numbered: text = _numbered_refs(text)
    blocks = _blocks(text); bk = Book(); doc = bk.doc; tmp = tempfile.mkdtemp(prefix="book_")
    # the book's title and the lines under it (before the first other heading) go on the cover
    name = "Renown"; front = []
    if blocks and blocks[0][0] == "head" and blocks[0][1][0] == 1:
        name = _subs(blocks.pop(0)[1][1])
        while blocks and blocks[0][0] == "par": front.append(_subs(blocks.pop(0)[1]))
    title = title or "Rulebook"; doc.core_properties.title = f"{name} — {title}"; doc.core_properties.author = ""; doc._cover = cover
    if cover:
        sub = [(front[0] if front else "", 50, "EBGaramond-SemiBold", "#c9a24a")] + [(t, 42, "EBGaramond-Italic", "#f4ecd8") for t in front[1:]]
        sub += [(title, 64, "EBGaramond-SemiBold", "#f4ecd8"), (f"v{VERSION}" + (f"\n{DRAFT_NOTE}" if DRAFT_NOTE else ""), 32, "EBGaramond-Regular", "#b9ae9a")]
        if art is None:
            try:
                import cover as cv; art = cv.make(os.path.join(tmp, "art.png"), aspect=1.29, cols=20, rows=14)
            except Exception as e: print(f"  cover: no map art ({e})", file=sys.stderr)
        _cover(bk, cover_png(os.path.join(tmp, "cover.jpg"), name, sub, art)); bk.section(1, newpage=True)
    else:
        p = bk.par(f"{name} — {title}", base_bold=True, base_size=24)
        for t in front: bk.par(t)

    cols = _plan(blocks); marks = _index_plan(blocks) if numbered else {}
    for k, (kind, x) in enumerate(blocks):
        if kind == "head":
            lvl, t = x; plain = re.sub(r"^(?:\d+|[A-Z])\s+", "", t)
            if lvl == 1: bk.section(1, newpage=plain in FULL_PAGE_CHAPTERS)
            else: bk.section(cols[k])
            h = bk.par(t + "".join(dt.xe_mark(x) for x in marks.get(t.split(" ")[0], [])), style=f"Heading {min(lvl, 4)}")
            am = re.match(r"(?:[\d.]+\s+)?(\w+) Actions$", t); ac = am and dt.ACTION_COLOR.get(am.group(1))
            if ac:                                                      # "Prowess Actions" and its like: in the Domain's color, ruled underneath
                for r in h.runs: r.font.color.rgb = RGBColor.from_string(ac[0])
                h._p.get_or_add_pPr().insert_element_before(parse_xml(f'<w:pBdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:bottom w:val="single" w:sz="12" w:space="2" w:color="{ac[1]}"/></w:pBdr>'),
                    "w:shd", "w:tabs", "w:suppressAutoHyphens", "w:spacing", "w:ind", "w:jc", "w:outlineLvl", "w:rPr")
            kd = lambda j: blocks[j][0] if 0 <= j < len(blocks) else "end"
            if cols[k] == 2 and lvl > 1 and [kd(j) for j in (k - 2, k - 1, k + 1)] == ["head", "table", "table"] and (kd(k + 2) == "end" or kd(k + 2) == "head" and blocks[k + 2][1][0] == 1):
                br = OxmlElement("w:r"); b = OxmlElement("w:br"); b.set(qn("w:type"), "column"); br.append(b); h._p.pPr.addnext(br)     # two short tables end the chapter: a column each
        elif kind == "toc":
            bk.section(1); p = bk.par("Contents", base_bold=True, base_size=22, color=ACCENT); p.paragraph_format.space_after = Pt(6)
            bk.section(2); bk.xml(f'<w:p>{_field(chr(84) + "OC " + chr(92) + "o " + chr(34) + "1-2" + chr(34) + " " + chr(92) + "h " + chr(92) + "z", "Contents", 20)}</w:p>')
            bk.section(1, newpage=True)
        elif kind == "index":
            bk.section(1); bk.xml(f'<w:p>{_field(chr(73) + "NDEX " + chr(92) + "c " + chr(34) + "4" + chr(34) + " " + chr(92) + "h " + chr(34) + "A" + chr(34) + " " + chr(92) + "e " + chr(34) + ", " + chr(34), "Index", 18)}</w:p>')
        elif kind == "glossary": bk.section(2); bk.xml(dt.glossary_paragraphs(x))
        elif kind == "fig":
            import rule_figs
            bk.section(cols[k]); f = rule_figs.png(x, os.path.join(tmp, f"{x}.png")); bk.picture(f, min(dt.COL_TWIPS, round(rule_figs.get(x).w * 20)))
        elif kind == "actions": bk.section(2); bk.xml(dt.actions(x))
        elif kind == "list": bk.section(cols[k]); bk.xml(dt.list_block(x))
        elif kind == "table": bk.section(cols[k]); bk.table(lambda: dt.get(x))
        elif kind == "gfm": bk.section(cols[k]); bk.table(lambda: dt._table(*x))
        elif kind == "box": bk.section(cols[k]); _box(bk, x)
        elif kind == "item":
            bk.section(cols[k]); lvl, mark, body = x
            if mark[0].isdigit():
                p = bk.par(); p.paragraph_format.left_indent, p.paragraph_format.first_line_indent = Pt(16 + 14 * lvl), Pt(-16); p.paragraph_format.space_after = Pt(3)
                p.paragraph_format.tab_stops.add_tab_stop(Pt(16 + 14 * lvl)); r = p.add_run(f"{mark.rstrip('.')}\t"); r.font.name = FONT; r.bold = True; r.font.color.rgb = ACCENT; _runs(p, body)
            else: p = bk.par(body, style=("List Bullet", "List Bullet 2", "List Bullet 3")[min(lvl, 2)])
            nx = [b[0] for b in blocks[k + 1:k + 3]] + ["", ""]; pv = blocks[k - 1][0] if k else ""
            p.paragraph_format.keep_together = len(body) < 320
            if nx[0] == "item" and (nx[1] != "item" or pv != "item"): p.paragraph_format.keep_with_next = True
            if WIDE_GFM and nx[0] == "box" or WIDE_GFM and nx[0] == "item" and not mark[0].isdigit() and "box" in [b[0] for b in blocks[k:k + 6]] and "head" not in [b[0] for b in blocks[k:k + 1 + [b[0] for b in blocks[k:k + 6]].index("box")]]: p.paragraph_format.keep_with_next = True     # a turn and its example stay together
        else:
            bk.section(cols[k]); p = bk.par(x); nx = blocks[k + 1] if k + 1 < len(blocks) else ("", "")
            if (cols[k] == 1 and nx[0] in ("table", "gfm", "par")) or (nx[0] in ("item", "table", "box", "fig") and len(x) < 330): p.paragraph_format.keep_with_next = True
    bk.finish(); _footer(doc, title)
    st = doc.settings.element
    if st.find(qn("w:updateFields")) is None:
        uf = OxmlElement("w:updateFields"); uf.set(qn("w:val"), "true"); st.append(uf)
    doc.save(out_path); return out_path


if __name__ == "__main__":
    import argparse
    P = argparse.ArgumentParser(); P.add_argument("md"); P.add_argument("out"); P.add_argument("--no-numbers", action="store_true"); P.add_argument("--no-cover", action="store_true")
    P.add_argument("--title"); P.add_argument("--cover-art"); A = P.parse_args()
    print("wrote " + render(A.md, A.out, not A.no_numbers, not A.no_cover, A.title, A.cover_art))
