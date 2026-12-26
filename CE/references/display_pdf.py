"""display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat).

Call install() at the top of a sheet script, BEFORE its reportlab imports:

    import display_pdf; display_pdf.install()

From then on every string drawn on a Canvas (drawString / drawCentredString / drawRightString /
drawAlignedString) and every width measured (Canvas.stringWidth, pdfmetrics.stringWidth) goes through
renown_data.display_text, so a rename in NAME_DISPLAY reaches the PDF and the layout measures the
renamed text it actually draws. Engine ids in the data stay untouched.

D(text) is exported for code that wraps or truncates word-by-word: alias the whole text first, so
multi-word renames ("Artillery Park" -> "Ordinance Yard") are matched before it is split.
"""
_DISP = None


def _disp():
    """renown_data.display_text, imported lazily (after ce_paths has pointed renown_data at the d10 file)."""
    global _DISP
    if _DISP is None:
        try:
            import renown_data as rd
            f = getattr(rd, "display_text", None)
            _DISP = f if (f and getattr(rd, "ALIASES", None)) else (lambda s: s)
        except Exception:
            _DISP = lambda s: s
    return _DISP


def D(text):
    """Display form of a string (non-strings pass through)."""
    return _disp()(text) if isinstance(text, str) else text


def _hook(text):
    """What the Canvas hook applies. Word-by-word drawers (rich-text wrappers) hand it single words of
    text that was ALREADY renamed, so a lone word that is only PART of a longer new name ("Reliquary"
    out of "Reliquary Sanctum") must not be renamed again — that would print "Reliquary Sanctum Sanctum".
    Whole strings, and single words whose new name is a single word, are renamed as usual."""
    if not isinstance(text, str):
        return text
    t = text.strip()
    if t and not any(ch.isspace() for ch in t):
        try:
            import renown_data as rd
            v = (getattr(rd, "ALIASES", {}) or {}).get(t)
        except Exception:
            v = None
        if v is not None and t in v and v != t:
            return text            # fragment of an already-renamed multi-word name
    return D(text)


NOTE_Y = 13          # height of the alpha note above the page's foot, in points; a sheet with less room sets its own


def install_note(y=None):
    """The alpha note (renown_data.DRAFT_NOTE), centred at the foot of every page a Canvas finishes. install() calls it; a sheet that
    draws its own names calls it by itself. y: the height above the foot."""
    global NOTE_Y
    if y is not None:
        NOTE_Y = y
    from reportlab.pdfgen import canvas as _cv
    from reportlab.pdfbase import pdfmetrics as _pm
    C = _cv.Canvas
    if hasattr(C.showPage, "__wrapped__"):
        return
    _show = C.showPage

    def showPage(self, *a, **k):
        try:
            import renown_data as rd
            note = getattr(rd, "DRAFT_NOTE", "")
        except Exception:
            note = ""
        if note:
            font = next((f for f in ("EBG-I", "EBGaramond-Italic") if f in _pm.getRegisteredFontNames()), "Helvetica-Oblique")
            self.saveState(); self.setFillColorRGB(0.42, 0.42, 0.42); self.setFont(font, 7)
            self.drawCentredString(self._pagesize[0] / 2.0, NOTE_Y, note); self.restoreState()
        return _show(self, *a, **k)
    showPage.__wrapped__ = _show
    C.showPage = showPage


_INSTALLED = False


def install():
    global _INSTALLED
    install_note()
    if _INSTALLED:
        return
    _INSTALLED = True
    from reportlab.pdfgen import canvas as _cv
    from reportlab.pdfbase import pdfmetrics as _pm
    C = _cv.Canvas

    def _wrap_draw(orig):
        def f(self, x, y, text, *a, **k):
            return orig(self, x, y, _hook(text), *a, **k)
        f.__wrapped__ = orig
        return f

    for name in ("drawString", "drawCentredString", "drawRightString", "drawAlignedString"):
        if hasattr(C, name) and not hasattr(getattr(C, name), "__wrapped__"):
            setattr(C, name, _wrap_draw(getattr(C, name)))

    if not hasattr(C.stringWidth, "__wrapped__"):
        _csw = C.stringWidth
        def _c_sw(self, text, fontName=None, fontSize=None):
            return _csw(self, _hook(text), fontName, fontSize)
        _c_sw.__wrapped__ = _csw
        C.stringWidth = _c_sw

    if not hasattr(_pm.stringWidth, "__wrapped__"):
        _psw = _pm.stringWidth
        def _p_sw(text, fontName, fontSize, encoding="utf8"):
            return _psw(_hook(text), fontName, fontSize, encoding)
        _p_sw.__wrapped__ = _psw
        _pm.stringWidth = _p_sw
