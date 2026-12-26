#!/usr/bin/env python3
"""rule_figs.py — the rulebook's diagrams ({{FIG:name}}), drawn once and written two ways:

    svg(name)            inline <svg> for the wiki and the video game's Reference tab
    png(name, out_path)  300 dpi PNG for the printed rulebook (md_to_docx.py)

Every number comes from renown_data. Add a figure: write a function that returns a Fig and list it in FIGS.
"""
import math, os, html
import renown_data as rd

HERE = os.path.dirname(os.path.abspath(__file__))
INK, SOFT, PAPER, LINE = "#2b2620", "#6b6155", "#fbf7ec", "#b7ab90"
SEA = {"Condemned": "#9E2B25", "Failed": "#d8d1c2", "Passed": "#e6cd78", "Endorsed": "#3f7a35"}      # the Court mat's four result colours (its Failed and Passed, paler)


class Fig:
    """A list of drawing ops in points (1/72 in), y down."""
    def __init__(s, w, h, alt): s.w, s.h, s.alt, s.ops = w, h, alt, []
    def poly(s, pts, fill=None, stroke=None, sw=1, dash=False, op=1): s.ops.append(("poly", pts, fill, stroke, sw, dash, op))
    def rect(s, x, y, w, h, **k): s.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], **k)
    def line(s, x1, y1, x2, y2, stroke=INK, sw=1, dash=False): s.ops.append(("line", x1, y1, x2, y2, stroke, sw, dash))
    def circle(s, x, y, r, fill=None, stroke=None, sw=1, dash=False): s.ops.append(("circle", x, y, r, fill, stroke, sw, dash))
    def text(s, x, y, t, size=9, bold=False, anchor="middle", fill=INK, italic=False): s.ops.append(("text", x, y, rd.display_text(t), size, bold, anchor, fill, italic))
    def arrow(s, x1, y1, x2, y2, stroke=INK, sw=1.2, head=5):
        s.line(x1, y1, x2, y2, stroke, sw); a = math.atan2(y2 - y1, x2 - x1)
        s.poly([(x2, y2)] + [(x2 - head * math.cos(a + d), y2 - head * math.sin(a + d)) for d in (0.45, -0.45)], fill=stroke)

    def svg(s):
        o = [f'<svg class="rfig" viewBox="0 0 {s.w:g} {s.h:g}" role="img" aria-label="{html.escape(s.alt, quote=True)}" xmlns="http://www.w3.org/2000/svg">',
             f'<rect width="{s.w:g}" height="{s.h:g}" fill="{PAPER}"/>']
        for q in s.ops:
            if q[0] == "poly":
                _, pts, f, st, sw, dash, op = q
                o.append(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{f or "none"}"' + (f' fill-opacity="{op}"' if op != 1 else "")
                         + (f' stroke="{st}" stroke-width="{sw}"' if st else "") + (' stroke-dasharray="4 3"' if dash else "") + "/>")
            elif q[0] == "line":
                _, a, b, c, d, st, sw, dash = q
                o.append(f'<line x1="{a:.1f}" y1="{b:.1f}" x2="{c:.1f}" y2="{d:.1f}" stroke="{st}" stroke-width="{sw}"' + (' stroke-dasharray="4 3"' if dash else "") + "/>")
            elif q[0] == "circle":
                _, x, y, r, f, st, sw, dash = q
                o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f or "none"}"' + (f' stroke="{st}" stroke-width="{sw}"' if st else "") + (' stroke-dasharray="4 3"' if dash else "") + "/>")
            else:
                _, x, y, t, size, bold, anchor, fill, ital = q
                o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size:g}" text-anchor="{anchor}" fill="{fill}"' + (' font-weight="700"' if bold else "")
                         + (' font-style="italic"' if ital else "") + f'>{html.escape(t)}</text>')
        return "".join(o) + "</svg>"

    def pdf(s, c, x, y, w):
        """Draw on a reportlab canvas, w points wide, bottom left corner at (x, y); needs the EBG fonts (aid_kit)."""
        k = w / s.w; c.saveState(); c.translate(x, y + s.h * k); c.scale(k, -k)
        c.setFillColor(PAPER); c.rect(0, 0, s.w, s.h, stroke=0, fill=1)
        for q in s.ops:
            if q[0] in ("poly", "line", "circle"):
                st, sw, dash = q[-4 if q[0] == "poly" else -3], q[-3 if q[0] == "poly" else -2], q[-2 if q[0] == "poly" else -1]
                c.setDash(*([4, 3] if dash else [])); c.setLineWidth(sw)
                if st: c.setStrokeColor(st)
            if q[0] == "poly":
                p = c.beginPath(); p.moveTo(*q[1][0]); [p.lineTo(*a) for a in q[1][1:]]; p.close()
                if q[2]: c.setFillColor(q[2])
                c.setFillAlpha(q[6]); c.drawPath(p, stroke=int(bool(q[3])), fill=int(bool(q[2]))); c.setFillAlpha(1)
            elif q[0] == "line": c.line(*q[1:5])
            elif q[0] == "circle":
                if q[4]: c.setFillColor(q[4])
                c.circle(q[1], q[2], q[3], stroke=int(bool(q[5])), fill=int(bool(q[4])))
            else:
                _, tx, ty, t, size, bold, anchor, fill, ital = q; c.saveState(); c.translate(tx, ty); c.scale(1, -1); c.setFillColor(fill)
                c.setFont("EBG-B" if bold else "EBG-I" if ital else "EBG", size); {"middle": c.drawCentredString, "start": c.drawString, "end": c.drawRightString}[anchor](0, 0, t); c.restoreState()
        c.restoreState()

    def png(s, path, dpi=300, ss=2):
        from PIL import Image, ImageDraw, ImageFont
        k = dpi / 72 * ss
        im = Image.new("RGBA", (round(s.w * k), round(s.h * k)), PAPER); dr = ImageDraw.Draw(im)
        def font(size, bold, ital):
            fn = os.path.join(HERE, "fonts", "EBGaramond-" + ("Bold" if bold else "Italic" if ital else "Regular") + ".ttf")
            if not os.path.exists(fn): fn = os.path.join(HERE, "fonts", "EBGaramond-Regular.ttf")
            return ImageFont.truetype(fn, round(size * k))
        def seg(p, q, st, w, dash):
            if not dash: dr.line([p, q], fill=st, width=w); return
            L = math.dist(p, q); n = max(1, int(L / (7 * k)))
            for i in range(n):
                a, b = i / n, min(1, i / n + 4 / 7 / n)
                dr.line([(p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a), (p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b)], fill=st, width=w)
        for q in s.ops:
            if q[0] == "poly":
                _, pts, f, st, sw, dash, op = q
                P = [(x * k, y * k) for x, y in pts]
                if f:
                    if op == 1: dr.polygon(P, fill=f)
                    else:
                        ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); c = tuple(int(f[i:i + 2], 16) for i in (1, 3, 5))
                        ImageDraw.Draw(ov).polygon(P, fill=c + (round(255 * op),)); im.alpha_composite(ov); dr = ImageDraw.Draw(im)
                if st:
                    w = max(1, round(sw * k))
                    for a, b in zip(P, P[1:] + P[:1]): seg(a, b, st, w, dash)
                    if not dash:
                        for a in P: dr.ellipse([a[0] - w / 2, a[1] - w / 2, a[0] + w / 2, a[1] + w / 2], fill=st)
            elif q[0] == "line":
                _, a, b, c, d, st, sw, dash = q; seg((a * k, b * k), (c * k, d * k), st, max(1, round(sw * k)), dash)
            elif q[0] == "circle":
                _, x, y, r, f, st, sw, dash = q; dr.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=f, outline=st, width=max(1, round(sw * k)) if st else 0)
            else:
                _, x, y, t, size, bold, anchor, fill, ital = q
                dr.text((x * k, y * k), t, font=font(size, bold, ital), fill=fill, anchor={"middle": "ms", "start": "ls", "end": "rs"}[anchor])
        im.convert("RGB").resize((round(s.w * dpi / 72), round(s.h * dpi / 72)), Image.LANCZOS).save(path, dpi=(dpi, dpi), optimize=True)
        return path


def edict_scale():
    """The Net Authority line, split at the outcome thresholds."""
    t = rd.ENVOY_OUTCOME_THRESHOLDS; lo, hi = t["Condemned"] - 2, t["Endorsed"] + 2
    n = hi - lo + 1; W, x0 = 250, 6; cw = (W - 2 * x0) / n
    f = Fig(W, 62, f"Net Authority {t['Condemned']} or less is Condemned, up to {t['Failed']} Failed, up to {t['Endorsed'] - 1} Passed, {t['Endorsed']} or more Endorsed.")
    zone = lambda v: "Condemned" if v <= t["Condemned"] else "Failed" if v <= t["Failed"] else "Passed" if v < t["Endorsed"] else "Endorsed"
    for i, v in enumerate(range(lo, hi + 1)):
        x = x0 + i * cw; f.rect(x, 20, cw, 20, fill=SEA[zone(v)], stroke=PAPER, sw=1)
        f.text(x + cw / 2, 33.5, (f"−{-v}" if v < 0 else str(v)) + ("" if lo < v < hi else ""), 9.5, True, fill="#ffffff" if zone(v) in ("Condemned", "Endorsed") else INK)
    for z in SEA:
        vs = [i for i, v in enumerate(range(lo, hi + 1)) if zone(v) == z]
        f.text(x0 + (vs[0] + len(vs) / 2) * cw, 14, z, 9.5, True)
    f.arrow(x0 + (0 - lo) * cw + cw / 2 - 4, 50, x0 + 8, 50, SEA["Condemned"]); f.arrow(x0 + (1 - lo) * cw + cw / 2 - 6, 50, W - x0 - 8, 50, SEA["Endorsed"])
    f.text(x0 + 30, 60, "Oppose", 8, italic=True, fill=SOFT); f.text(W - x0 - 32, 60, "Support", 8, italic=True, fill=SOFT)
    return f


def turn():
    """The four phases, with what the Season puts in the second one."""
    cs = getattr(rd, "COUNCIL_SEASON", {}) or {}
    W, H = 250, 104; f = Fig(W, H, "A turn: Empire Phase, Season Phase, Court Phase, Rest Phase. The Season decides the second one.")
    names = ["Empire Phase", "Season Phase", "Envoy Phase", "Rest Phase"]; bw, gap = 54, 9; x0 = (W - 4 * bw - 3 * gap) / 2
    fills = ["#e9dcc0", "#d5e2c8", "#d9d2e6", "#e3ddd0"]
    for i, nm in enumerate(names):
        x = x0 + i * (bw + gap); f.rect(x, 8, bw, 26, fill=fills[i], stroke=INK, sw=0.8)
        a, b = rd.display_text(nm).rsplit(" ", 1); f.text(x + bw / 2, 19, a, 9.5, True); f.text(x + bw / 2, 29, b, 8, fill=SOFT)
        if i < 3: f.arrow(x + bw + 1, 21, x + bw + gap - 1, 21, head=4)
    x = x0 + bw + gap; order = [s for s in ("Spring", "Summer", "Fall", "Winter") if s in rd.SEASONS]
    f.line(x + bw / 2, 34, x + bw / 2, 43, SOFT, 0.8)
    for j, s in enumerate(order):
        y = 44 + j * 14.2; ph = cs.get(s); f.rect(x - 38, y, 38, 12.6, fill="#ffffff", stroke=LINE, sw=0.7); f.text(x - 19, y + 9, s, 8.5, True)
        f.rect(x, y, bw + 26, 12.6, fill=fills[1] if ph else "#f3eee0", stroke=LINE, sw=0.7); f.text(x + (bw + 26) / 2, y + 9, ph[2] if ph else "nothing", 8.5, fill=INK if ph else SOFT, italic=not ph)
    return f


def _hex(cx, cy, r): return [(cx + r * math.cos(math.radians(60 * i)), cy + r * math.sin(math.radians(60 * i))) for i in range(6)]   # flat top, as the map

def map_terms():
    """Two players' Reach, where they overlap, and a Force's Presence."""
    r = 10.4; dx, dy = r * 1.5, r * math.sqrt(3); cols, rows = 15, 8; W = cols * dx + r / 2 + 8; H = rows * dy + dy / 2 + 48
    f = Fig(W, H, "Two Settlements on a hex map. Each one's Reach is shaded; the Territories in both are Contested. A Force's Presence is the ring around it.")
    pos = lambda c, w: (4 + r + c * dx, 4 + dy / 2 + w * dy + (dy / 2 if c % 2 else 0))         # flat-top hexes, odd columns half a hex lower
    cube = lambda c, w: (c, w - (c - (c & 1)) // 2)
    def dist(a, b):
        (q1, r1), (q2, r2) = cube(*a), cube(*b); return max(abs(q1 - q2), abs(r1 - r2), abs(q1 + r1 - q2 - r2))
    gap = rd.SETTLE_MIN_RANGE; R = min(s["reach"] for s in rd.SETTLEMENTS.values() if 2 * s["reach"] >= gap)       # as close as Settlements may stand, and just big enough to overlap
    A, B, F = (3, 4), (3 + gap, 4), (12, 2); P = getattr(rd, "PRESENCE_RANGE", 1)
    CA, CB = "#5b83b1", "#c08a3e"
    for w in range(rows):
        for c in range(cols):
            x, y = pos(c, w); a, b = dist((c, w), A) <= R, dist((c, w), B) <= R
            f.poly(_hex(x, y, r), fill="#ffffff", stroke=LINE, sw=0.6)
            if a: f.poly(_hex(x, y, r), fill=CA, op=0.38)
            if b: f.poly(_hex(x, y, r), fill=CB, op=0.38)
            if dist((c, w), F) <= P and (c, w) != F: f.poly(_hex(x, y, r - 1.6), stroke=INK, sw=1, dash=True)
    for (c, w), col in ((A, CA), (B, CB)):
        x, y = pos(c, w); f.rect(x - 4.6, y - 3, 9.2, 7, fill=col, stroke=INK, sw=0.9); f.poly([(x - 6, y - 3), (x, y - 8), (x + 6, y - 3)], fill=col, stroke=INK, sw=0.9)
    x, y = pos(*F); f.circle(x, y, 6, fill="#8e3b2f", stroke=INK, sw=0.9); f.line(x - 3, y + 3, x + 3, y - 3, "#ffffff", 1.2); f.line(x - 3, y - 3, x + 3, y + 3, "#ffffff", 1.2)
    y = rows * dy + dy / 2 + 18; items = [(CA, 0.38, "Blue's Reach"), (CB, 0.38, "Gold's Reach"), (None, 1, "Contested: in both"), ("P", 1, "an Army's Presence")]
    x = 8; half = (W - 16) / 2
    for i, (col, op, lab) in enumerate(items):
        X, Y = x + (i % 2) * half, y + (i // 2) * 13
        if col == "P": f.poly(_hex(X + 5, Y - 3, 5), fill="#ffffff", stroke=INK, sw=1, dash=False)
        elif col is None:
            f.rect(X, Y - 8, 10, 9, fill="#ffffff", stroke=LINE, sw=0.6); f.rect(X, Y - 8, 10, 9, fill=CA, op=0.38); f.rect(X, Y - 8, 10, 9, fill=CB, op=0.38)
        else: f.rect(X, Y - 8, 10, 9, fill="#ffffff", stroke=LINE, sw=0.6); f.rect(X, Y - 8, 10, 9, fill=col, op=op)
        f.text(X + 15, Y, lab, 9, anchor="start")
    f.text(8, y + 26, "Blue and Gold border each other: their Reach overlaps.", 8.5, anchor="start", italic=True, fill=SOFT)
    return f


FIGS = {"edict_scale": edict_scale, "turn": turn, "map_terms": map_terms}

def get(name):
    if name not in FIGS: raise KeyError(f"no figure '{name}'. available: {sorted(FIGS)}")
    return FIGS[name]()
def svg(name): return get(name).svg()
def png(name, path): return get(name).png(path)

if __name__ == "__main__":
    import sys
    for n in FIGS: print(png(n, os.path.join(sys.argv[1] if len(sys.argv) > 1 else ".", f"fig_{n}.png")))
