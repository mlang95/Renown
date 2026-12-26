#!/usr/bin/env python3
"""cover.py — the rulebook's cover art: a stretch of map in the printed board's own style, without start zones.
Usage: python cover.py OUT.png [--seed 56] [--region Default] [--cols 23] [--rows 13]"""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); MG = os.path.join(os.path.dirname(HERE), "mapgen")

def make(out, seed="56", region="Default", cols=24, rows=15, aspect=1.42, px=2200):
    sys.path.insert(0, MG); here = os.getcwd(); os.chdir(MG)
    try:
        import build_board as bb, mapgen_regional
        m = bb._coerce_map(mapgen_regional.generate_region(region, seed=seed, width=cols, height=rows, players=4)[0].export)
        R = 20.0; dx, dy = 1.5 * R, math.sqrt(3) * R
        body = bb._terrain_bodies(bb._resolve_colors(m, None)); placed = []
        for h in m.all():
            cx, cy = bb._hex_center(h.col, h.row, R, dx, dy)
            placed.append((cx, cy, body["hill"] if getattr(h, "tactical", None) == "hill" else body[h.terrain]))
        W, H = max(p[0] for p in placed) + R, max(p[1] for p in placed) + dy / 2
        tmp = out + ".full.png"; os.chdir(here)
        bb._render_board_png(placed, W, H, R, tmp, overlay=bb._coast_svg(m, R, dx, dy), max_px=px)
    finally: os.chdir(here)
    from PIL import Image, ImageEnhance
    im = Image.open(tmp).convert("RGB"); w, h = im.size; k = w / W
    x0, y0 = int(R * k), int(dy / 2 * k); im = im.crop((x0, y0, w - x0, h - y0)); w, h = im.size           # cut the ragged edge
    ch = min(h, int(w / aspect)); cw = min(w, int(ch * aspect)); im = im.crop(((w - cw) // 2, (h - ch) // 2, (w - cw) // 2 + cw, (h - ch) // 2 + ch))
    im = ImageEnhance.Color(im).enhance(0.72); im.save(out, optimize=True, dpi=(300, 300)); os.remove(tmp); return out

if __name__ == "__main__":
    P = argparse.ArgumentParser(); P.add_argument("out"); P.add_argument("--seed", default="56"); P.add_argument("--region", default="Default")
    P.add_argument("--cols", type=int, default=24); P.add_argument("--rows", type=int, default=15); A = P.parse_args()
    print("wrote", make(os.path.abspath(A.out), A.seed, A.region, A.cols, A.rows))
