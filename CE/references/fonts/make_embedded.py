"""make_embedded.py - writes embedded.css: EB Garamond as @font-face rules, cut to the characters the game page uses.
gen_settlement_board.py uses that file when its own Python has no fontTools. Run it with a Python that has fontTools:
    python make_embedded.py
"""
import base64, io, os, re
from fontTools.subset import Subsetter, Options
from fontTools.ttLib import TTFont
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "gen_settlement_board.py"), encoding="utf-8").read()
RANGES = eval(re.search(r"_FONT_RANGES = (\[.*?\])\s*\n\s*\n", src, re.S).group(1))
uni = [u for a, b in RANGES for u in range(a, b + 1)]; out = []
for fname, style in (("EBGaramond-VariableFont_wght.ttf", "normal"), ("EBGaramond-Italic-VariableFont_wght.ttf", "italic")):
    f = TTFont(os.path.join(HERE, fname)); opt = Options(); opt.flavor = "woff"; opt.layout_features = ["*"]
    sub = Subsetter(opt); sub.populate(unicodes=uni); sub.subset(f); f.flavor = "woff"; buf = io.BytesIO(); f.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    out.append("@font-face{font-family:'EB Garamond';font-style:%s;font-weight:400 800;font-display:swap;src:url(data:font/woff;base64,%s) format('woff');}" % (style, b64))
    print(fname, len(b64) // 1024, "KB")
open(os.path.join(HERE, "embedded.css"), "w", encoding="utf-8", newline="\n").write("\n".join(out))
