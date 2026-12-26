#!/usr/bin/env python3
"""build_board.py - print-and-tape Renown board from a procedural map.

Drives off mapgen.generate() (the real pipeline: coastline/rivers/lakes/
ranges/forests/wetlands/tundra/regions/resources on the hexmap territory
graph). Composites hexgen terrain + resource art per hex, tessellates flat-top
(odd-q, matching hexmap) and slices across numbered A4 pages. Trim to the
corner marks, butt pages edge-to-edge, tape to cardboard.

Usage:
    python build_board.py 24 20 --seed 11 --hex 20 --out board.pdf
    python build_board.py 32 26 --seed 7  --hex 20 --param players=6 --param forests=14
Or import generate_board(...).
"""
import io, math, re, argparse, os, tempfile
from reportlab.pdfgen import canvas as rl_canvas
import sys; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "references"))
import display_pdf; display_pdf.install_note(6)   # the alpha note under each page's trim line
from reportlab.lib.utils import ImageReader
from reportlab.lib.units import mm
from svglib.svglib import svg2rlg
from reportlab.graphics import renderPDF, renderPM

import hexgen   # art pipeline: terrain(), resource(), resource_apiary(), constants
import hexstyle # glyphs + climate palettes (shared with the map app)
import mapgen   # procedural map pipeline -> HexMap

_TMPDIR = tempfile.gettempdir()         # cross-platform (Windows-safe)

H_CX, H_CY, H_R = hexgen.CX, hexgen.CY, hexgen.R          # 60, 54, 54 (px)

# mapgen terrain "plains" has no hexgen tile -> render as grassland
TERRAIN_ART = {"plains": "grassland", "forest": "forest", "mountain": "mountain",
               "water": "water", "wetland": "wetland", "tundra": "tundra"}
# mapgen resource keys -> hexgen resource icon (apiary handled separately)
RES_ART = {"mine": "ore", "quarry": "stone", "arable": "grain",
           "forestry": "wood", "salt": "salt"}

PAPER = {"A4": (210.0, 297.0), "letter": (215.9, 279.4)}  # mm portrait


def _strip(svg):
    return re.sub(r"^<svg[^>]*>", "", svg)[:-len("</svg>")]


def _terrain_bodies(colors=None):
    """Tile bodies for one palette. 'hill' = lightened plains + hill glyph."""
    colors = colors or hexstyle.colors()
    b = {t: _strip(hexgen.terrain(art, fill=colors[t])) for t, art in TERRAIN_ART.items()}
    b["hill"] = _strip(hexgen.terrain("hills", fill=hexstyle.lighten(colors["plains"])))
    return b


def _resolve_colors(m=None, climate=None):
    """Palette for a board. Priority: explicit climate > colours saved with an
    app export (what the person saw) > the export's climate > its preset's
    climate > default."""
    if climate:
        if climate not in hexstyle.CLIMATES:
            raise ValueError(f"unknown climate {climate!r}; have {sorted(hexstyle.CLIMATES)}")
        return hexstyle.colors(climate)
    meta = getattr(m, "meta", None) or {}
    saved = meta.get("colors")
    if saved and all(t in saved for t in hexstyle.TERRAINS):
        return {t: saved[t] for t in hexstyle.TERRAINS}
    if meta.get("climate"):
        return hexstyle.colors(meta["climate"])
    if meta.get("preset"):
        try:
            import region_presets
            return hexstyle.colors(region_presets.get(meta["preset"]).get("climate"))
        except KeyError:
            pass
    return hexstyle.colors()


def _coast_svg(m, R, dx, dy):
    """Ink line on every land edge that faces water, in board coords (mm)."""
    segs = []
    for h in m.all():
        if h.terrain == "water":
            continue
        cx, cy = _hex_center(h.col, h.row, R, dx, dy)
        for n in m.neighbors(h.coord):
            if n.terrain != "water":
                continue
            nx, ny = _hex_center(n.col, n.row, R, dx, dy)
            k = round((math.degrees(math.atan2(ny - cy, nx - cx)) - 30) / 60) % 6
            a0, a1 = math.radians(60 * k), math.radians(60 * (k + 1))
            segs.append(f"M{cx + R*math.cos(a0):.2f} {cy + R*math.sin(a0):.2f}"
                        f"L{cx + R*math.cos(a1):.2f} {cy + R*math.sin(a1):.2f}")
    if not segs:
        return ""
    w = hexstyle.COAST_W * R / H_R
    return (f'<path d="{"".join(segs)}" fill="none" stroke="{hexstyle.INK}" '
            f'stroke-width="{w:.3f}" stroke-linecap="round"/>')


def _resource_body(res):
    """Raw-material badge from hexstyle (same icon as renown-maps and the
    settlement board); falls back to the old hexgen toppers for unknown keys."""
    if res in hexstyle.RESOURCES:
        return hexstyle.resource_svg(res)
    if res == "apiary":
        return _strip(hexgen.resource_apiary())
    icon = RES_ART.get(res)
    return _strip(hexgen.resource(icon)) if icon else ""


def _hex_center(col, row, R, dx, dy):
    """Flat-top odd-q (matches hexmap): odd columns shoved down half a row."""
    cx = R + col * dx
    cy = (R * math.sqrt(3) / 2) + row * dy + (dy / 2 if col % 2 == 1 else 0.0)
    return cx, cy


def _page_svg(window, hexes, R, page_wmm, page_hmm, margin, overlay=""):
    bx0, by0, win_w, win_h = window
    s = R / H_R
    txp = margin - bx0
    typ = margin - by0
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" '
             f'width="{page_wmm}mm" height="{page_hmm}mm" '
             f'viewBox="0 0 {page_wmm} {page_hmm}">',
             f'<clipPath id="cw"><rect x="{margin}" y="{margin}" '
             f'width="{win_w}" height="{win_h}"/></clipPath>',
             '<g clip-path="url(#cw)">']
    for (cx, cy, body) in hexes:
        gx = txp + cx - H_CX * s
        gy = typ + cy - H_CY * s
        parts.append(f'<g transform="translate({gx:.3f},{gy:.3f}) scale({s:.5f})">{body}</g>')
    if overlay:
        parts.append(f'<g transform="translate({txp:.3f},{typ:.3f})">{overlay}</g>')
    parts.append('</g></svg>')
    return "".join(parts)


def _trim_and_label(c, page_wmm, page_hmm, margin, label):
    c.setLineWidth(0.5); c.setStrokeColorRGB(0, 0, 0)
    L = 5 * mm
    x0, y0 = margin * mm, margin * mm
    x1, y1 = (page_wmm - margin) * mm, (page_hmm - margin) * mm
    for (x, y) in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        c.line(x - L, y, x + L, y); c.line(x, y - L, x, y + L)
    c.setFont("Helvetica", 8); c.setFillColorRGB(0, 0, 0)
    c.drawString(x0, y1 + 2 * mm, label)


def _zones_svg(zones, R, dx, dy, color="#b3392f"):
    """Start-zone overlay (print mirror of gen.js zoneOverlaySVG, minus the
    tint - svglib ignores fill-opacity): dashed boundary, ring on each Town
    hill, seat number at the anchor."""
    out, sw = [], 0.11 * R
    v = lambda cx, cy, k: (cx + R * math.cos(math.radians(60 * k)),
                           cy + R * math.sin(math.radians(60 * k)))
    for z in zones or []:
        inz = {tuple(c) for c in z["hexes"]}
        seg = []
        for (c, r) in inz:
            cx, cy = _hex_center(c, r, R, dx, dy)
            for (nc, nr) in _nbr_coords(c, r):
                if (nc, nr) in inz:
                    continue
                nx, ny = _hex_center(nc, nr, R, dx, dy)
                k = round((math.degrees(math.atan2(ny - cy, nx - cx)) - 30) / 60) % 6
                (ax, ay), (bx, by) = v(cx, cy, k), v(cx, cy, k + 1)
                seg.append(f"M{ax:.2f} {ay:.2f}L{bx:.2f} {by:.2f}")
        out.append(f'<path d="{"".join(seg)}" fill="none" stroke="{color}" '
                   f'stroke-width="{sw:.2f}" stroke-dasharray="{R*0.28:.1f} {R*0.18:.1f}" '
                   f'stroke-linecap="round"/>')
        for (c, r) in z["towns"]:
            cx, cy = _hex_center(c, r, R, dx, dy)
            out.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{R*0.56:.2f}" fill="none" '
                       f'stroke="{color}" stroke-width="{sw*1.2:.2f}"/>')
        ax, ay = _hex_center(z["anchor"][0], z["anchor"][1], R, dx, dy)
        out.append(f'<circle cx="{ax:.2f}" cy="{ay:.2f}" r="{R*0.42:.2f}" fill="{color}" '
                   f'stroke="#fff" stroke-width="{sw*0.8:.2f}"/>'
                   f'<text x="{ax:.2f}" y="{ay + R*0.17:.2f}" text-anchor="middle" '
                   f'font-size="{R*0.5:.2f}" font-family="Helvetica-Bold" fill="#fff">{z["seat"] + 1}</text>')
    return "".join(out)


def _nbr_coords(c, r):
    d = ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (0, 1)) if c % 2 == 0 else \
        ((1, 1), (1, 0), (0, -1), (-1, 0), (-1, 1), (0, 1))
    return [(c + a, r + b) for a, b in d]


def _render_board_png(placed, board_w, board_h, R, out_png, settlements=None,
                      max_px=1600, overlay="", zones=None):
    """Render the entire board to a single PNG (whole-map preview), with the
    settlement triangles drawn on top: capital = filled dot, others = hollow."""
    s = R / H_R
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" '
             f'width="{board_w}mm" height="{board_h}mm" '
             f'viewBox="0 0 {board_w} {board_h}">',
             f'<rect x="0" y="0" width="{board_w}" height="{board_h}" fill="#e9ddc2"/>']
    for (cx, cy, body) in placed:
        gx = cx - H_CX * s
        gy = cy - H_CY * s
        parts.append(f'<g transform="translate({gx:.3f},{gy:.3f}) scale({s:.5f})">{body}</g>')
    parts.append(overlay)
    if zones:                             # start zones replace the old suggestions
        parts.append(_zones_svg(zones, R, 1.5 * R, math.sqrt(3) * R))
    # settlement overlays (legacy maps without start zones)
    if settlements and not zones:
        dx, dy = 1.5 * R, math.sqrt(3) * R
        rad, sw = R * 0.34, R * 0.10
        for settles in settlements:
            pts = [_hex_center(c, r, R, dx, dy) for (c, r) in settles]
            poly = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
            parts.append(f'<polygon points="{poly}" fill="none" stroke="#c01616" '
                         f'stroke-width="{sw:.2f}" stroke-dasharray="{R*0.2:.1f} {R*0.15:.1f}"/>')
            cx0, cy0 = pts[0]
            parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{rad:.1f}" '
                         f'fill="#c01616" stroke="#222" stroke-width="{sw:.2f}"/>')
            for (x, y) in pts[1:]:
                parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad:.1f}" '
                             f'fill="#fff" stroke="#222" stroke-width="{sw:.2f}"/>')
    parts.append('</svg>')
    tmp = os.path.join(_TMPDIR, "_board_preview.svg")
    with open(tmp, "w") as f:
        f.write("".join(parts))
    dpi = max_px * 25.4 / max(board_w, board_h)        # cap longest side ~max_px
    renderPM.drawToFile(svg2rlg(tmp), out_png, fmt="PNG", dpi=dpi)


# ---- the video game's look (Dec 24 2026, designer: "sprite or atlas, probably default to atlas") ----
# map_svg.js draws the ground with the video game's own map code; Edge or Chrome turns it into a picture (the paint uses filters
# svglib can't draw), and the pages are cut from that. Without node, the page or a browser the old drawn tiles are printed.
STYLES = ("atlas", "pixel", "ink")
BOARD_PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "references", "settlement_board.html")
_BROWSERS = [os.path.join(os.environ.get(v, ""), *b) for v in ("ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA")
             for b in (("Microsoft", "Edge", "Application", "msedge.exe"), ("Google", "Chrome", "Application", "chrome.exe"))]


def _browser():
    import shutil
    return next((b for b in _BROWSERS if os.path.isfile(b)), None) or next(filter(None, map(shutil.which, ("msedge", "google-chrome", "chromium"))), None)


def _shot(svg, view, px, out):
    """An SVG body drawn px wide and high by a headless browser: a throwaway profile, signed out and offline."""
    import pathlib, shutil, subprocess
    d = tempfile.mkdtemp(prefix="map_")
    try:
        page = pathlib.Path(d, "m.html")
        page.write_text(f'<!doctype html><meta charset="utf-8"><style>:root{{--chip:#e9ddc2}}html,body{{margin:0;background:#fff}}svg{{display:block}}</style>'
                        f'<svg xmlns="http://www.w3.org/2000/svg" width="{px[0]}" height="{px[1]}" viewBox="0 0 {view[0]:.3f} {view[1]:.3f}">{svg}</svg>', encoding="utf-8")
        subprocess.run([_browser(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--no-first-run", "--inprivate",
                        "--incognito", "--disable-sync", "--disable-extensions", "--disable-background-networking", "--disable-component-update", f"--user-data-dir={os.path.join(d, 'p')}",
                        f"--window-size={px[0]},{px[1]}", f"--screenshot={out}", page.as_uri()], capture_output=True, timeout=240)
        if not os.path.exists(out) or not os.path.getsize(out):
            raise RuntimeError("the browser made no picture")
    finally:
        shutil.rmtree(d, ignore_errors=True)


def _game_art(m, style, R, resources, page, out_png, dpi=200, max_px=1600):
    """(the board as a picture at print size, its size in mm); also writes the whole-map preview with the start zones."""
    import json, subprocess
    from concurrent.futures import ThreadPoolExecutor
    if not getattr(m, "export", None): raise RuntimeError("this map has no export to draw from")
    if not _browser(): raise RuntimeError("no Edge or Chrome found")
    r = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "map_svg.js"), os.path.abspath(page or BOARD_PAGE), style] + (["res"] if resources else []),
                       input=json.dumps(m.export), capture_output=True, text=True, encoding="utf-8")
    if r.returncode: raise RuntimeError((r.stderr.strip().splitlines() or ["map_svg.js failed"])[-1])
    d = json.loads(r.stdout); k = R / d["R"]; w, h = d["W"] * k, d["H"] * k       # mm
    f, g = dpi / 25.4, max_px / max(w, h)
    zones = f'<g transform="scale({1 / k:.5f})">{_zones_svg(getattr(m, "start_zones", None), R, 1.5 * R, math.sqrt(3) * R)}</g>'
    big = os.path.join(tempfile.mkdtemp(prefix="map_"), "board.png")
    with ThreadPoolExecutor(2) as ex:
        list(ex.map(lambda a: _shot(*a), [(d["svg"], (d["W"], d["H"]), (round(w * f), round(h * f)), big),
                                          (d["svg"] + zones, (d["W"], d["H"]), (round(w * g), round(h * g)), out_png)]))
    from PIL import Image
    im = Image.open(big).convert("RGB"); os.remove(big); os.rmdir(os.path.dirname(big))
    return im, (w, h)


def generate_tactical_board(width=9, height=6, *, seed=7, out_pdf="tactical_board.pdf",
                            hex_mm=20.0, paper="A4", margin_mm=6.0, mapgen_params=None,
                            climate=None):
    """One-sheet skirmish board (landscape). Terrain only, hills painted with the
    hills tile, no labels/trim grid (single page). Auto-clamps width/height so the
    whole board fits one landscape page at hex_mm."""
    if paper not in PAPER:
        raise ValueError(f"paper must be one of {list(PAPER)}")
    page_wmm, page_hmm = PAPER[paper][1], PAPER[paper][0]      # landscape
    R = float(hex_mm)
    dx = 1.5 * R
    dy = math.sqrt(3) * R
    # how many hexes fit on one landscape page (with margins)?
    win_w = page_wmm - 2 * margin_mm
    win_h = page_hmm - 2 * margin_mm
    max_w = int((win_w - 2 * R) / dx) + 1
    max_h = int((win_h - dy) / dy) + 1
    width = min(width, max_w)
    height = min(height, max_h)

    mp = dict(mapgen_params or {})
    m = mapgen.generate_tactical(width=width, height=height, seed=seed, **mp)

    tbody = _terrain_bodies(hexstyle.colors(climate))
    hill_body = tbody["hill"]
    placed = []
    for h in m.all():
        cx, cy = _hex_center(h.col, h.row, R, dx, dy)
        body = hill_body if getattr(h, "tactical", None) == "hill" else tbody[h.terrain]
        placed.append((cx, cy, body))

    xs = [p[0] for p in placed]; ys = [p[1] for p in placed]
    board_w = max(xs) + R
    board_h = max(ys) + R * math.sqrt(3) / 2

    c = rl_canvas.Canvas(out_pdf, pagesize=(page_wmm * mm, page_hmm * mm))
    # centre the board on the page
    off_x = (page_wmm - board_w) / 2
    off_y = (page_hmm - board_h) / 2
    svg = _page_svg((-off_x, -off_y, board_w, board_h), placed, R, page_wmm, page_hmm, 0)
    tmp = os.path.join(_TMPDIR, "_tactical.svg")
    with open(tmp, "w") as f:
        f.write(svg)
    renderPDF.draw(svg2rlg(tmp), c, 0, 0)
    c.showPage()
    c.save()

    out_png = os.path.splitext(out_pdf)[0] + ".png"
    try:
        _render_board_png(placed, board_w, board_h, R, out_png)
    except Exception as e:
        out_png = f"(preview failed: {e})"
    from collections import Counter
    terr = Counter(h.terrain for h in m.all())
    hills = sum(1 for h in m.all() if getattr(h, "tactical", None) == "hill")
    return {"pdf": out_pdf, "png": out_png, "grid": (width, height),
            "board_mm": (round(board_w, 1), round(board_h, 1)),
            "terrain": dict(terr), "hills": hills}


def _coerce_map(src):
    """HexMap | exported dict | path-to-json -> HexMap."""
    if hasattr(src, "all") and hasattr(src, "width"):
        return src
    if isinstance(src, (str, os.PathLike)):
        import json
        with open(src, encoding="utf-8") as fh:
            src = json.load(fh)
    if isinstance(src, dict):
        import mapgen_regional
        m = mapgen_regional.import_map(src); m.export = src
        m.meta = {k: src.get(k) for k in ("preset", "seed", "generator", "climate", "colors")}
        return m
    raise TypeError(f"can't read a board from {type(src).__name__}")


def generate_board(width=None, height=None, *, seed=7, place_resources=True,
                   out_pdf="renown_board.pdf", hex_mm=40.0, paper="A4",
                   margin_mm=6.0, mapgen_params=None, map=None, climate=None, style="atlas", page=None):
    """Generate a numbered, tileable A4 PDF board.

    width, height   : hex grid dimensions. Optional when `map` is supplied.
    seed            : mapgen seed (deterministic).
    place_resources : stamp raw-material toppers (else terrain only).
    hex_mm          : center-to-corner radius in mm.
    mapgen_params   : dict of extra mapgen PARAMS overrides (players, forests=...).
    map             : a pre-built board instead of generating one. Accepts a
                      HexMap, an exported-map dict, or a path to an exported
                      JSON file. This is how a board made elsewhere — a
                      regional preset, or the browser generator — reaches the
                      print pipeline. Nothing downstream cares where the map
                      came from: it only reads h.terrain and h.resource.
    climate         : hexstyle climate key; overrides the preset's / export's.
    style           : atlas (default) or pixel = the video game's map; ink = the older drawn tiles.
    page            : the built video game page to take the map code from (default references/settlement_board.html).
    """
    if paper not in PAPER:
        raise ValueError(f"paper must be one of {list(PAPER)}")
    if map is not None:
        m = _coerce_map(map)
        width, height = m.width, m.height
    else:
        if width is None or height is None:
            raise ValueError("give width and height, or pass map=")
        mp = dict(mapgen_params or {})
        m = mapgen.generate(width=width, height=height, seed=seed, **mp)

    # page footer describes the board that was actually printed. A board built
    # elsewhere carries its own preset/seed/generator; stamping the local
    # `seed` argument on it would be a quiet lie.
    meta = getattr(m, "meta", None)
    if meta:
        board_id = (f"{meta.get('preset','')}  {width}x{height}  "
                    f"seed={meta.get('seed','')}  gen={meta.get('generator','')}")
    elif map is not None:
        board_id = f"{width}x{height}  (imported)"
    else:
        board_id = f"{width}x{height}  seed={seed}"

    R = float(hex_mm)
    dx = 1.5 * R
    dy = math.sqrt(3) * R
    tbody = _terrain_bodies(_resolve_colors(m, climate))
    coast = _coast_svg(m, R, dx, dy)
    out_png = os.path.splitext(out_pdf)[0] + ".png"
    art = None
    if style != "ink":
        try:
            art, _ = _game_art(m, style, R, place_resources, page, out_png)
        except Exception as e:
            print(f"  WARN map style {style}: {e} - printed with the drawn tiles instead")

    placed = []
    for h in m.all():
        cx, cy = _hex_center(h.col, h.row, R, dx, dy)
        body = tbody["hill"] if getattr(h, "tactical", None) == "hill" else tbody[h.terrain]
        if place_resources and h.resource:
            body = body + _resource_body(h.resource)
        placed.append((cx, cy, body))

    xs = [p[0] for p in placed]; ys = [p[1] for p in placed]
    board_w = max(xs) + R
    board_h = max(ys) + R * math.sqrt(3) / 2

    page_wmm, page_hmm = PAPER[paper]
    win_w = page_wmm - 2 * margin_mm
    win_h = page_hmm - 2 * margin_mm
    pcols = math.ceil(board_w / win_w)
    prows = math.ceil(board_h / win_h)

    c = rl_canvas.Canvas(out_pdf, pagesize=(page_wmm * mm, page_hmm * mm))
    n = 0
    for pr in range(prows):
        for pc in range(pcols):
            bx0, by0 = pc * win_w, pr * win_h
            if art is not None:                    # this page's part of the picture
                k = art.width / board_w
                part = art.crop(tuple(round(v * k) for v in (bx0, by0, min(bx0 + win_w, board_w), min(by0 + win_h, board_h))))
                buf = io.BytesIO(); part.save(buf, "JPEG", quality=90); buf.seek(0)
                pw, ph = part.width / k, part.height / k
                c.drawImage(ImageReader(buf), margin_mm * mm, (page_hmm - margin_mm - ph) * mm, pw * mm, ph * mm)
            else:
                sel = [p for p in placed
                       if bx0 - R <= p[0] <= bx0 + win_w + R
                       and by0 - R <= p[1] <= by0 + win_h + R]
                svg = _page_svg((bx0, by0, win_w, win_h), sel, R, page_wmm, page_hmm,
                                margin_mm, overlay=coast)
                tmp = os.path.join(_TMPDIR, f"_pg_{pr}_{pc}.svg")
                with open(tmp, "w") as f:
                    f.write(svg)
                renderPDF.draw(svg2rlg(tmp), c, 0, 0)
            label = (f"Renown  {board_id}  | "
                     f"page col {pc} row {pr}  (of {pcols}x{prows})")
            _trim_and_label(c, page_wmm, page_hmm, margin_mm, label)
            c.showPage()
            n += 1
    c.save()
    try:
        if art is None: _render_board_png(placed, board_w, board_h, R, out_png,
                          settlements=getattr(m, "settlements", None), overlay=coast,
                          zones=getattr(m, "start_zones", None))
    except Exception as e:                 # preview is non-essential; PDF is the deliverable
        out_png = f"(preview failed: {e})"
    terr, res, regions = mapgen.stats(m)
    return {"pdf": out_pdf, "png": out_png, "pages": n, "page_grid": (pcols, prows),
            "board_mm": (round(board_w, 1), round(board_h, 1)),
            "terrain": dict(terr), "resources": dict(res),
            "regions": dict(sorted(regions.items()))}


def _coerce(v):
    try:
        return int(v)
    except ValueError:
        try:
            return float(v)
        except ValueError:
            return v


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("width", type=int)
    ap.add_argument("height", type=int)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--hex", type=float, default=40.0, dest="hex_mm")
    ap.add_argument("--paper", default="A4")
    ap.add_argument("--margin", type=float, default=6.0, dest="margin_mm")
    ap.add_argument("--no-resources", action="store_true")
    ap.add_argument("--param", action="append", default=[],
                    help='mapgen override, e.g. --param players=6 --param forests=14')
    ap.add_argument("--tactical", action="store_true",
                    help="one-sheet skirmish board (landscape, terrain only, hills)")
    ap.add_argument("--climate", default=None, choices=sorted(hexstyle.CLIMATES),
                    help="colour set (default: the board's preset climate)")
    ap.add_argument("--style", default="atlas", choices=STYLES, help="the video game's Atlas (default) or Pixel map, or the older drawn tiles (ink)")
    ap.add_argument("--page", default=None, help="built video game page to take the map code from")
    ap.add_argument("--region", default=None,
                    help="regional preset: generate with gen.js (same board as the map app for this seed)")
    ap.add_argument("--out", default="renown_board.pdf", dest="out_pdf")
    a = ap.parse_args()
    mparams = {}
    for kv in a.param:
        k, v = kv.split("=", 1)
        mparams[k] = _coerce(v)
    if a.tactical:
        info = generate_tactical_board(a.width, a.height, seed=a.seed, hex_mm=a.hex_mm,
                                       paper=a.paper, margin_mm=a.margin_mm,
                                       out_pdf=a.out_pdf, mapgen_params=mparams,
                                       climate=a.climate)
    elif a.region:
        import mapgen_regional
        rm, _, _ = mapgen_regional.generate_region(a.region, seed=a.seed, width=a.width, height=a.height,
                                                   players=int(mparams.get("players", 2)))
        info = generate_board(hex_mm=a.hex_mm, paper=a.paper, margin_mm=a.margin_mm,
                              place_resources=not a.no_resources, out_pdf=a.out_pdf,
                              map=rm.export, climate=a.climate, style=a.style, page=a.page)
    else:
        info = generate_board(a.width, a.height, seed=a.seed, hex_mm=a.hex_mm,
                              paper=a.paper, margin_mm=a.margin_mm,
                              place_resources=not a.no_resources,
                              out_pdf=a.out_pdf, mapgen_params=mparams,
                              climate=a.climate, style=a.style, page=a.page)
    print(info)