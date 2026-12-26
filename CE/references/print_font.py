# print_font.py - real text in the PDFs Word makes of the rulebook and the teaching guide (export_boardgame.py uses it).
#   Word can't embed a variable font: with EB Garamond installed as one, it draws every word as a small picture. fonts/print holds plain
#   cuts of the same font under their own name; loaded(docx) lends them to Word for one PDF and puts the Word file's font name back after.
#   python print_font.py   makes fonts/print again from the variable fonts (needs fontTools)
import contextlib, ctypes, os, shutil, sys, tempfile, zipfile

HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = os.path.join(HERE, "fonts"); PRINT = os.path.join(FONTS, "print")
NAME, CUT = "EB Garamond", "EB Garamond Print"


def swap(docx, a, b):
    fd, tmp = tempfile.mkstemp(suffix=".docx"); os.close(fd)
    with zipfile.ZipFile(docx) as z, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as o:
        for i in z.infolist():
            d = z.read(i.filename)
            o.writestr(i, d.replace(f'"{a}"'.encode(), f'"{b}"'.encode()) if i.filename.endswith(".xml") else d, zipfile.ZIP_DEFLATED)
    shutil.copyfile(tmp, docx); os.remove(tmp)


@contextlib.contextmanager
def loaded(docx):
    files = [os.path.join(PRINT, f) for f in sorted(os.listdir(PRINT)) if f.endswith(".ttf")] if sys.platform == "win32" and os.path.isdir(PRINT) else []
    on = [f for f in files if ctypes.windll.gdi32.AddFontResourceW(f)]          # for this Windows session only, nothing is installed
    try:
        if len(on) == 4: swap(docx, NAME, CUT)
        yield
    finally:
        if len(on) == 4: swap(docx, CUT, NAME)
        for f in on: ctypes.windll.gdi32.RemoveFontResourceW(f)


def make():
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    os.makedirs(PRINT, exist_ok=True)
    for cut, weight, src, style in (("Regular", 400, "EBGaramond-VariableFont_wght", "Regular"), ("Bold", 700, "EBGaramond-VariableFont_wght", "Bold"),
                                    ("Italic", 400, "EBGaramond-Italic-VariableFont_wght", "Italic"), ("BoldItalic", 700, "EBGaramond-Italic-VariableFont_wght", "Bold Italic")):
        t = instancer.instantiateVariableFont(TTFont(os.path.join(FONTS, src + ".ttf")), {"wght": weight}); n = t["name"]; o = t["OS/2"]; bold, ital = "Bold" in cut, "Italic" in cut
        for i in (16, 17, 21, 22, 25): n.removeNames(nameID=i)
        for i, v in ((1, CUT), (2, style), (3, f"{CUT} {style}"), (4, f"{CUT} {style}".replace(" Regular", "")), (6, f"EBGaramondPrint-{cut}")): n.setName(v, i, 3, 1, 0x409)
        o.usWeightClass = weight; o.fsSelection = (o.fsSelection & ~0b1100001) | (0x20 if bold else 0) | (1 if ital else 0) | (0 if bold or ital else 0x40)
        t["head"].macStyle = (1 if bold else 0) | (2 if ital else 0)
        if "STAT" in t: del t["STAT"]
        t.save(os.path.join(PRINT, f"EBGaramondPrint-{cut}.ttf"))


if __name__ == "__main__": make(); print("wrote", PRINT)
