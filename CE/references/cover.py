#!/usr/bin/env python3
"""cover.py — the rulebook's cover art: a stretch of map in the Atlas style, drawn by the video game's own map code (as the printed map is).
Without node, the board page or a browser it falls back to the printed board's drawn tiles.
Usage: python cover.py OUT.png [--seed 56] [--region Default] [--cols 24] [--rows 15] [--style atlas|pixel|ink]"""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); MG = os.path.join(os.path.dirname(HERE), "mapgen")
R = 20.0; DX, DY = 1.5 * R, math.sqrt(3) * R                                                              # one hex, in mm


def _tiles(bb, m, tmp, px):
    """The drawn tiles (no browser needed), a little muted."""
    from PIL import Image, ImageEnhance
    body = bb._terrain_bodies(bb._resolve_colors(m, None)); placed = []
    for h in m.all():
        cx, cy = bb._hex_center(h.col, h.row, R, DX, DY)
        placed.append((cx, cy, body["hill"] if getattr(h, "tactical", None) == "hill" else body[h.terrain]))
    W, H = max(p[0] for p in placed) + R, max(p[1] for p in placed) + DY / 2
    bb._render_board_png(placed, W, H, R, tmp, overlay=bb._coast_svg(m, R, DX, DY), max_px=px)
    return ImageEnhance.Color(Image.open(tmp).convert("RGB")).enhance(0.72), W


def make(out, seed="56", region="Default", cols=24, rows=15, aspect=1.42, px=2400, style="atlas"):
    from PIL import Image
    sys.path.insert(0, MG); here = os.getcwd(); out = os.path.abspath(out); tmp = out + ".full.png"; os.chdir(MG)
    try:
        import build_board as bb, mapgen_regional
        m = bb._coerce_map(mapgen_regional.generate_region(region, seed=seed, width=cols, height=rows, players=4)[0].export); im = None
        if style != "ink":
            try: im, (W, _) = bb._game_art(m, style, R, False, None, tmp, dpi=px * 25.4 / ((cols - 1) * DX + 2 * R), max_px=400)
            except Exception as e: print(f"  cover: drawn tiles instead of the {style} map ({e})", file=sys.stderr)
        if im is None: im, W = _tiles(bb, m, tmp, px)
    finally: os.chdir(here)
    w, h = im.size; k = w / W
    x0, y0 = int(R * k), int(DY / 2 * k); im = im.crop((x0, y0, w - x0, h - y0)); w, h = im.size           # cut the ragged edge
    ch = min(h, int(w / aspect)); cw = min(w, int(ch * aspect)); im = im.crop(((w - cw) // 2, (h - ch) // 2, (w - cw) // 2 + cw, (h - ch) // 2 + ch))
    im.save(out, dpi=(300, 300))
    if os.path.exists(tmp): os.remove(tmp)
    return out


if __name__ == "__main__":
    P = argparse.ArgumentParser(); P.add_argument("out"); P.add_argument("--seed", default="56"); P.add_argument("--region", default="Default")
    P.add_argument("--cols", type=int, default=24); P.add_argument("--rows", type=int, default=15); P.add_argument("--style", default="atlas", choices=("atlas", "pixel", "ink")); A = P.parse_args()
    print("wrote", make(A.out, A.seed, A.region, A.cols, A.rows, style=A.style))
