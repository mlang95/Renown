#!/usr/bin/env python3
"""combat_sheet.py — Renown combat quick-reference (print & laminate)."""
import sys, os
sys.path.insert(0, ".")
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # add CE/ (parent of this folder) so ce_paths resolves from anywhere
import ce_paths; ce_paths.install(verbose=False)   # renown_data -> renown_data_d10 (d10 values + GLOSSARY)
import renown_data as rd
from dice_config import FACES, FOCUSED_THR, ROUT_THR, CAP_THR, FATIGUE_STRIKE, FATIGUE_MORALE
INIT_MIN = getattr(rd, "INITIATIVE_MIN", -2); INIT_MAX = getattr(rd, "INITIATIVE_MAX", 2)
def _shielded():
    """The shields that carry Shielded and what each takes off a Strike roll, from the data."""
    by = {}
    for n, s in rd.SHIELDS.items():
        for t in s["tags"] if n else ():
            if str(t).split(" ")[0] == rd.MINUS_1_TBH:
                x = str(t)[len(rd.MINUS_1_TBH):].strip(); by.setdefault(int(x) if x else rd.SHIELDED_VALUE, []).append(rd.display(n).replace(" Shield", ""))
    return "Shields' to-Strike penalty (" + "; ".join(f"{'/'.join(ns)} \u2212{v}" for v, ns in sorted(by.items())) + ")"
def _sgn(v): return ("\u2212" if v < 0 else "+") + str(abs(v))   # typographic sign

import display_pdf; display_pdf.install()   # NAME_DISPLAY on every drawn/measured string (before reportlab imports)
from display_pdf import D as _D
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

SERIF, SERIF_B, SERIF_I = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
for face, fn in [("EBG", "EBGaramond-Regular.ttf"), ("EBG-B", "EBGaramond-Bold.ttf"),
                 ("EBG-I", "EBGaramond-Italic.ttf")]:
    for base in ("/root/.fonts", "fonts", "."):
        p = os.path.join(base, fn)
        if os.path.exists(p):
            try:
                pdfmetrics.registerFont(TTFont(face, p))
                if face == "EBG": SERIF = "EBG"
                elif face == "EBG-B": SERIF_B = "EBG-B"
                elif face == "EBG-I": SERIF_I = "EBG-I"
            except Exception:
                pass
            break

PARCH=(0.96,0.93,0.86); INK=(0.16,0.12,0.08); ACCENT=(0.45,0.18,0.12)
RULE=(0.55,0.45,0.32); BAND=(0.88,0.83,0.72); BANDALT=(0.92,0.88,0.79); CALLOUT=(0.86,0.80,0.66)
PAGE_W, PAGE_H = letter
MARGIN = 0.5 * inch

NAMED = getattr(rd, "TIER_GEAR", False)   # short paths with gear unlocked by name
SHORT = getattr(rd, "SHORT_PATHS", False) and not NAMED
def _set(c, rgb): c.setFillColorRGB(*rgb)
def _stroke(c, rgb): c.setStrokeColorRGB(*rgb)
def bg(c): _set(c, PARCH); c.rect(0,0,PAGE_W,PAGE_H,fill=1,stroke=0)

def gtext(key):
    """Single source of truth: pull a keyword's rule text from renown_data.GLOSSARY
    (whitespace-collapsed). Falls back to '' so a renamed/removed key never crashes."""
    return " ".join(str(rd.GLOSSARY.get(key, "")).split())

def header(c, title, sub=None):
    _set(c, ACCENT); c.setFont(SERIF_B, 22)
    c.drawString(MARGIN, PAGE_H-MARGIN-14, title)
    if sub:
        _set(c, INK); c.setFont(SERIF_I, 10); c.drawString(MARGIN, PAGE_H-MARGIN-28, sub)
    _stroke(c, RULE); c.setLineWidth(1.2)
    y = PAGE_H-MARGIN-36; c.line(MARGIN, y, PAGE_W-MARGIN, y)
    return y-14

def chart(c, x, y, w, title, headers, rows, colw=None, fs=8, rowh=13, title_fs=11, align=None):
    headers = [_D(x) for x in headers]
    rows = [[_D(x) for x in r] for r in rows]   # display names before wrapping
    # align: per-column 'l' (left, default) | 'c' (centred) | 'r' (right) |
    # 'num' (right-aligned to the column's centre line, so signed ints like
    # 0 and -1 line up on their last digit while the column reads as centred).
    _set(c, ACCENT); c.setFont(SERIF_B, title_fs); c.drawString(x, y, title); y -= 6
    _stroke(c, RULE); c.setLineWidth(0.6); c.line(x, y, x+w, y); y -= rowh
    n = len(headers)
    if colw is None: colw = [w/n]*n
    if align is None: align = ["l"]*n
    NUM_ANCHOR = 0.62                      # fraction of column width for 'num' right edge
    def place(ln, cx, cw, a, font, size):
        if a == "c":   c.drawCentredString(cx+cw/2, _Y, ln)
        elif a == "r": c.drawRightString(cx+cw-3, _Y, ln)
        elif a == "num": c.drawRightString(cx+cw*NUM_ANCHOR, _Y, ln)
        else:          c.drawString(cx+2, _Y, ln)
    _set(c, INK); c.setFont(SERIF_B, fs); cx = x; _Y = y+3
    for h, cw, a in zip(headers, colw, align): place(str(h), cx, cw, a, SERIF_B, fs); cx += cw
    y += 1; _stroke(c, RULE); c.setLineWidth(0.4); c.line(x, y-2, x+w, y-2); y -= rowh
    for i, row in enumerate(rows):
        wrapped = []; maxlines = 1
        for cell, cw in zip(row, colw):
            txt = _D(str(cell)); words = txt.split(); lines = []; curl = ""   # alias before split
            for wd in words:
                t = (curl+" "+wd).strip()
                if c.stringWidth(t, SERIF, fs) <= cw-4: curl = t
                else:
                    if curl: lines.append(curl)
                    curl = wd
            if curl: lines.append(curl)
            if not lines: lines = [""]
            wrapped.append(lines); maxlines = max(maxlines, len(lines))
        rh = rowh + (maxlines-1)*(fs+1)
        if i % 2 == 0:
            _set(c, BANDALT); c.rect(x, y-rh+rowh-2, w, rh, fill=1, stroke=0)
        _set(c, INK); c.setFont(SERIF, fs); cx = x
        for lines, cw, a in zip(wrapped, colw, align):
            _Y = y+3
            for ln in lines: place(ln, cx, cw, a, SERIF, fs); _Y -= (fs+1)
            cx += cw
        y -= rh
    return y-4

# ── tactical terrain (battle-tile modifiers) ──
# Source of truth = renown_data.TACTICAL_TERRAIN if present; else this fallback.
# Seize precedence (highest first): Ministry of Military Strategy > Hill >
# Forest (defender) > general rule (attacker).
_TERRAIN_FALLBACK = [
    ("Hill", "Occupant Seizes the Initiative every Skirmish (only an enemy Ministry of Military Strategy overrides)."),
    ("Grassland", "Ranged Weapons +1 to Strike."),
    ("Forest", "Only Scout / Ambush / Flank / Defensive Formation. Defender Seizes the Initiative."),
    ("Wetlands", "Unwieldy + Immune Steady; -1 to Save."),
    ("Tundra", "Strained."),
    ("Mountains", "Impassable."),
    ("Water", "End Move after crossing 1 Water Territory."),
    ("Any tile", "Any player may Fall Back after the first Skirmish."),
]

def _terrain_rows():
    tt = getattr(rd, "TACTICAL_TERRAIN", None)
    if isinstance(tt, dict) and tt:
        rows = [[k, v.get("effect", "") if isinstance(v, dict) else str(v)]
                for k, v in tt.items()]
        for g in getattr(rd, "TACTICAL_GLOBAL", []) or []:
            rows.append(["Any tile", g])
        return rows
    return [[k, v] for k, v in _TERRAIN_FALLBACK]

def terrain_chart(c, x, y, w, fs=6.0, rowh=8.6):
    rows = _terrain_rows()
    y = chart(c, x, y, w, "Terrain Modifiers (Battle Tile)",
              ["Terrain", "Effect"], rows,
              colw=[w*0.26, w*0.74], fs=fs, rowh=rowh)
    return y - 4

def step_spine(c, x, y, w):
    rts = {n: r["to_hit"] for n, r in rd.RETINUES.items()}
    rt_str = ", ".join(f"{rd.display(n)} {v}+" for n, v in rts.items())
    STEPS = [
        ("Form the Line","Up to 10 front line (1 Strike die each) + up to 5 reserve. Fill at beginning of each skirmish. Rest remain at camp. Default max Army size is 25."),
        ("Choose Tactics","Both pick a Tactic in secret, reveal together. Fall Back can't be chosen in Skirmish 1. (See Tactic Matrix.)"),
        *([] if SHORT or NAMED else [("Declare Equipment","Attacker declares first; Defender responds (Only relevant with Tiltyard or Bastard Sword dual profile).")]),
        ("Initiative",(f"Range {_sgn(INIT_MIN)} to {_sgn(INIT_MAX)}. " if getattr(rd, "INIT_FLOOR", True) else f"Bonuses count to {_sgn(INIT_MAX)}, then penalties. ") + f"Higher Strikes first. At {_sgn(INIT_MIN)} or lower you Blunder (only an Unmodified {getattr(rd,'BLUNDER_THR',FACES)}{'+' if getattr(rd,'BLUNDER_THR',FACES)<FACES else ''} Strikes)."),
        ("Roll to Strike",f"D{FACES} per front-line retinue \u2265 to-Strike: {rt_str}. {"Focused Strike" if rd.DEADLY_THR >= FACES else f"Unmodified {rd.DEADLY_THR}+"} \u2192 Cleave / Deadly" + ("" if SHORT else " / Destroy Shield") + "."),
        ("Strike & Defend","Per Strike, defender resolves in order: Parry \u2192 Save \u2192 Recover. Unsaved = casualty (leaves field at once, replenished by reserves after all Strikes)."),
        ("Strike Back","The other side Strikes the same way, if able."),
		("Panic Check","If a side took 5+ casualties this Skirmish: roll Morale (\u22645 dice)."),
        ("Lose Endurance","Each side that fought: \u22121 Endurance. At 0 Endurance \u2192 Fatigued."),
        ("Break Check",f"Each Fatigued field, before its token: roll Morale (\u22645 dice). Never triggers Panic. {ROUT_THR}+ \u2192 Rout."),
        ("Fatigue Token",f"Each Fatigued side gains a token: \u2212{FATIGUE_MORALE} to Morale (uncapped). Tokens stack."),
        ("End the Skirmish",f"Battle ends if a side is wiped, Routs (Morale {ROUT_THR}+), or Falls Back. Else, Form the Line."),
    ]
    num_w = 20; title_fs, body_fs = 10.5, 8
    _set(c, ACCENT); c.setFont(SERIF_B, 12); c.drawString(x, y, "THE SKIRMISH"); y -= 4
    _stroke(c, RULE); c.setLineWidth(1.0); c.line(x, y, x+w, y); y -= 14
    spine_x = x + num_w/2
    for i, (title, body) in enumerate(STEPS, 1):
        body = _D(body); words = body.split(); lines = []; cur = ""; avail = w-num_w-6
        for wd in words:
            t = (cur+" "+wd).strip()
            if c.stringWidth(t, SERIF, body_fs) <= avail: cur = t
            else: lines.append(cur); cur = wd
        if cur: lines.append(cur)
        _set(c, ACCENT); c.circle(spine_x, y+3, 8, fill=1, stroke=0)
        _set(c, PARCH); c.setFont(SERIF_B, 9); c.drawCentredString(spine_x, y+0.5, str(i))
        tx = x+num_w+4
        _set(c, INK); c.setFont(SERIF_B, title_fs); c.drawString(tx, y+1, title)
        yy = y-(body_fs+2); _set(c, INK); c.setFont(SERIF, body_fs)
        for ln in lines: c.drawString(tx, yy, ln); yy -= (body_fs+1.5)
        y = yy-6
    return y

def front(c):
    bg(c)
    top = header(c, "Combat Quick Reference", f"Renown v{rd.VERSION} \u2014 the Skirmish sequence & rolls")
    gap = 0.3*inch
    left_w = (PAGE_W-2*MARGIN-gap)*0.56
    right_x = MARGIN+left_w+gap; right_w = PAGE_W-MARGIN-right_x
    left_end = step_spine(c, MARGIN, top, left_w)
    y = top
    # Dec 23 2026: every Retinue costs the same (the Era's army_cost), so where it's unlocked replaces the Cost column
    def unlocked(n): return ", ".join(rd.display(h) for h, v in rd.NODES.items() if not v.get("deprecated")
                                      and f"Unlocks {rd.display(n)}" in rd.display_text(str(v.get("innate", "")))) or "\u2014"
    rt_rows = [[rd.display(n), f"{r['to_hit']}+", r['endurance'], f"{r['shaking']}+", unlocked(n)] for n, r in rd.RETINUES.items()]
    y = chart(c, right_x, y, right_w, "Retinues", ["Type","Strk","End","Mor","From"], rt_rows,
              colw=[right_w*0.27,right_w*0.1,right_w*0.09,right_w*0.1,right_w*0.44],
              align=["l","num","num","num","l"]); y -= 6
    ec = [(e, d["army_cost"]) for e, d in rd.ERAS.items() if d.get("army_cost")]
    if ec: y = chart(c, right_x, y, right_w, rd.display("Army") + " cost", [e for e, _ in ec], [[f"{v:,}" for _, v in ec]],
                     colw=[right_w/len(ec)]*len(ec), align=["l"]*len(ec)); y -= 6
    def_rows = [["1 " + rd.PARRY, gtext(rd.PARRY)],
                ["2 Save", f"D{FACES} + weapon AP + shield bonus \u2265 armor value."],
                ["3 " + rd.RECOVER, gtext(rd.RECOVER)]]
    y = chart(c, right_x, y, right_w, "Defense Sequence (per Strike)", ["Step","Roll"], def_rows,
              colw=[right_w*0.24,right_w*0.76], fs=7.5); y -= 6
    nat_keys = [rd.DEADLY, rd.CLEAVE, rd.DESTROY_SHIELD, rd.POISON, rd.RIPOSTE, rd.PLANISHING]
    nat_rows = [[k, gtext(k)] for k in nat_keys if k in rd.GLOSSARY]
    y = chart(c, right_x, y, right_w, f"On an Unmodified {rd.DEADLY_THR}" + ("" if rd.DEADLY_THR >= FACES else "+"), ["Keyword","Effect"], nat_rows,
              colw=[right_w*0.26,right_w*0.74], fs=7.5); y -= 6
    se_rows = [[f"{dom} {st}", eff] for ( st,dom), eff in rd.STANDING_EFFECTS.items()]
    y = chart(c, right_x, y, right_w, "Standing Combat Effects", ["Standing","Effect"], se_rows,
              colw=[right_w*0.42,right_w*0.58], fs=7.5); y -= 8
    cap_rows = [[f"Blunder (Init {_sgn(INIT_MIN)} or lower)",f"Your to-Strike is set to {CAP_THR}+, only an Unmodified {CAP_THR}{'+' if CAP_THR < FACES else ''} Strikes, before other negative modifiers."],
                [f"Capped at {CAP_THR}+","Proof X keeps the Save at X+ or better vs any AP." if getattr(rd, "PROOF", False) else f"{rd.GUSSETED} keeps the Save at {CAP_THR}+ vs any AP. An Unmodified {FACES} Save succeeds."],
                [f"Pushes past {CAP_THR}+ \u2192 {FACES+1}+ (auto-miss)",("Shielded X" if SHORT else _shielded()) + f" and enemy tactic to-Strike penalties apply AFTER the cap \u2014 they can raise the target to {FACES+1}+."],
                ["Uncapped \u2192 Rout",f"Fatigue's \u2212{FATIGUE_MORALE} to Morale is NOT capped. At modified Morale {ROUT_THR}+ the army Routs."]]
    # compact Tactic Matrix in the lower-left whitespace, below the Skirmish steps
    grid_end = tactic_grid(c, MARGIN, left_end - 6, left_w, rowh=16, cell_fs=5.2, label_fs=6,
                           hdr_fs=5.8, title_fs=10, line_h=6.6, label_w=42)
    chart(c, MARGIN, grid_end - 4, left_w, f"The {CAP_THR}+ Ceiling", ["Rule","Effect"], cap_rows,   # under the matrix: the right column runs past the footer with it
          colw=[left_w*0.28,left_w*0.72], fs=7.2, rowh=11.5)
    _footer(c, "Front"); c.showPage()

def tactic_grid(c, x, y, w, rowh=26, cell_fs=7, label_fs=7, hdr_fs=6.8, title_fs=12,
                line_h=8, label_w=50, title="TACTIC MATRIX", intro=True):
    T = rd.TACTICS; n = len(T)
    rowlabel = {t: t.split(" ") if " " in t else [t] for t in T}
    _set(c, ACCENT); c.setFont(SERIF_B, title_fs); c.drawString(x, y, title); y -= 4
    _stroke(c, RULE); c.setLineWidth(1.0); c.line(x, y, x+w, y); y -= 6
    if intro:
        _set(c, INK); c.setFont(SERIF_I, max(6, cell_fs))
        c.drawString(x, y, "Your tactic (row) vs opponent (col). I = Initiative, Str = to Strike, Sv = to Save (lower target is better)."); y -= 11
    cell = (w-label_w)/n
    def fmt(m):
        parts = []
        if m.get("end"): return "END"
        if m.get("no_combat"): return "no cbt"
        if m.get("I"): parts.append(f"I{m['I']:+d}")
        if m.get("TH"): parts.append(f"Str{m['TH']:+d}")
        if m.get("TS"): parts.append(f"Sv{m['TS']:+d}")
        if m.get("blunder"): parts.append("Blndr")
        return " ".join(parts) if parts else "\u2014"
    _set(c, INK); c.setFont(SERIF_B, hdr_fs); cx = x+label_w; hdr_h = line_h*2 + 2
    for t in T:
        words = t.split(" ") if " " in t else [t]; ty = y-(hdr_h-len(words)*line_h)/2-line_h+1
        for wd in words: c.drawCentredString(cx+cell/2, ty, wd); ty -= line_h
        cx += cell
    y -= hdr_h; _stroke(c, RULE); c.setLineWidth(0.5); c.line(x, y, x+w, y); y -= rowh
    for ri, rt in enumerate(T):
        if ri % 2 == 0: _set(c, BANDALT); c.rect(x, y, w, rowh, fill=1, stroke=0)
        _set(c, ACCENT); c.setFont(SERIF_B, label_fs); words = rowlabel[rt]
        ty = y+rowh/2+len(words)*line_h/2-line_h+1
        for wd in words: c.drawString(x+1, ty, wd); ty -= line_h
        cx = x+label_w
        for ct in T:
            a, _b = rd.TACTIC_MATRIX[(rt, ct)]
            _set(c, INK); c.setFont(SERIF, cell_fs); c.drawCentredString(cx+cell/2, y+rowh/2-cell_fs/2+1, fmt(a))
            _stroke(c, RULE); c.setLineWidth(0.2); c.line(cx, y, cx, y+rowh); cx += cell
        y -= rowh
    _stroke(c, RULE); c.setLineWidth(0.5); c.line(x, y+rowh, x+w, y+rowh)
    return y-6

def _kw_lines(c, w, k, defn, name_fs, body_fs):
    k = _D(k); defn = _D(defn)   # display layer: alias whole text before split/measure
    kw_w = c.stringWidth(k+"  ", SERIF_B, name_fs); words = defn.split(); line=""; first=True; lines=1
    for wd in words:
        t = (line+" "+wd).strip(); avail = (w-kw_w) if first else w
        if c.stringWidth(t, SERIF, body_fs) <= avail: line = t
        else: lines += 1; first = False; line = wd
    return lines

def _draw_keyword(c, x, y, w, k, defn, name_fs, body_fs, line_h):
    k = _D(k); defn = _D(defn)   # display layer: alias whole text before split/measure
    _set(c, ACCENT); c.setFont(SERIF_B, name_fs); c.drawString(x, y, k)
    kw_w = c.stringWidth(k+"  ", SERIF_B, name_fs); _set(c, INK); c.setFont(SERIF, body_fs)
    words = defn.split(); line=""; first=True; yy=y; tx0=x+kw_w
    for wd in words:
        t = (line+" "+wd).strip(); avail = (w-kw_w) if first else w
        if c.stringWidth(t, SERIF, body_fs) <= avail: line = t
        else: c.drawString(tx0 if first else x, yy, line); yy -= line_h; first=False; tx0=x; line=wd
    c.drawString(tx0 if first else x, yy, line)
    return yy

def keywords_block(c, x, y, full_w, gap, KW, floor):
    """Keywords in two balanced full-width columns; auto-fits font/spacing to fill the
    available space (up to a cap) while clearing the footer. Text pulled from GLOSSARY."""
    _set(c, ACCENT); c.setFont(SERIF_B, 11); c.drawString(x, y, "Keywords")
    yk = y-10; _stroke(c, RULE); c.setLineWidth(0.6); c.line(x, yk, x+full_w, yk); yk -= 12
    cw = (full_w-gap)/2; xs = [x, x+cw+gap]; avail = yk - floor
    items = sorted([(k, " ".join(str(rd.GLOSSARY[k]).split())) for k in KW if k in rd.GLOSSARY],
                   key=lambda kv: kv[0].lower())
    def layout(scale):
        nfs, bfs, lh, gp = 7.0*scale, 6.6*scale, 7.5*scale, 8.5*scale
        hs = [(_kw_lines(c, cw, k, d, nfs, bfs) - 1)*lh + gp for k, d in items]   # an item's last line sits on its baseline
        half = sum(hs)/2; acc = 0; split = len(hs)
        for i, h in enumerate(hs):                       # balanced break point
            if acc >= half and i > 0: split = i; break
            acc += h
        return (nfs, bfs, lh, gp), split, max(sum(hs[:split]), sum(hs[split:]))
    # largest scale (<= cap) where the taller balanced column still fits
    scale = 1.9
    while scale > 0.6:
        params, split, tallest = layout(scale)
        if tallest <= avail: break
        scale -= 0.04
    (nfs, bfs, lh, gp), split, _ = layout(scale)
    print(f"  combat sheet keywords: scale {scale:.2f}")
    yy = yk
    for i, (k, d) in enumerate(items):
        if i == split: yy = yk
        cx = xs[0] if i < split else xs[1]
        yy = _draw_keyword(c, cx, yy, cw, k, d, nfs, bfs, lh) - gp
    return yy

def battle_box(c, x, y_bot, w):
    """'When a Battle happens' strip along the bottom of the back: the rules' own words (rules_extract), so a
    printed sheet carries the no-Battle-Phase timing. Returns the strip's top y."""
    import rules_extract as RX
    fs, lh = 7.0, 8.4
    rows = [("Timing", RX.paragraph("The Turn", "Battles"))]
    rows += [(n, b) for n, b in RX.steps("Beginning a Battle")]
    if "Sally Forth" in rd.GLOSSARY:
        rows.append(("Sally Forth", " ".join(str(rd.GLOSSARY["Sally Forth"]).split())))
    rows = [(n, b[len(n) + 1:].strip() if b.startswith(n + " ") else b) for n, b in rows]
    rows = [(n, b[:1].upper() + b[1:]) for n, b in rows]
    lab_w = 74
    wrapped = [(n, _wrap(c, b, SERIF, fs, w - lab_w - 4)) for n, b in rows]
    h = 16 + sum(len(ls) * lh + 2 for _, ls in wrapped)
    top = y_bot + h
    _set(c, ACCENT); c.setFont(SERIF_B, 11); c.drawString(x, top, "When a Battle Happens")
    yk = top - 6; _stroke(c, RULE); c.setLineWidth(0.6); c.line(x, yk, x + w, yk); yy = yk - 9
    for n, ls in wrapped:
        _set(c, INK); c.setFont(SERIF_B, fs); c.drawString(x, yy, n)
        c.setFont(SERIF, fs)
        for ln in ls:
            c.drawString(x + lab_w, yy, ln); yy -= lh
        yy -= 2
    return top + 12

def _wrap(c, text, font, fs, maxw):
    words, out, cur = _D(str(text)).split(), [], ""   # display layer first, so multi-word renames match before the split
    for wd in words:
        t = (cur + " " + wd).strip()
        if c.stringWidth(t, font, fs) <= maxw: cur = t
        else: out.append(cur); cur = wd
    if cur: out.append(cur)
    return out

def back(c):
    if SHORT: return back_short(c)
    if NAMED: return back_named(c)
    bg(c)
    top = header(c, "Combat Charts", f"Renown v{rd.VERSION} \u2014 equipment, terrain & keywords    (\u00ac = Negate, ! = Immune)")
    full_w = PAGE_W-2*MARGIN
    gap = 0.3*inch; col_w = (full_w-gap)/2; lx, rx = MARGIN, MARGIN+col_w+gap; y_start = top
    def kw_short(tags):
        m = {"Deadly":"Dly","Unstoppable":"Unst","Cleave":"Clv","Destroy Shield":"DShd",
             "Unwieldy":"Unw","Steady":"Stdy","2H":"2H","Nimble":"Nmb","Deflect":"Dfl",
             "One Shot":"1Sht","Poison":"Psn","Negate Shielded":"¬Shd","Negate Riposte":"¬Rip",
             "Negate Tempered":"¬Tmp","Negate Unstoppable":"¬Uns","Dual Wield":"Dual","Florentine":"Flor"}
        m = {"Deadly":"Deadly","Unstoppable":"Unstopp","Cleave":"Cleave","Destroy Shield":"DShield",
             "Unwieldy":"Unwldy","Steady":"Stdy","2H":"2H","Nimble":"Nmb",
             "One Shot":"1Shot","Poison":"Poison","Negate Shielded":"¬Shielded","Negate Riposte":"¬Riposte",
             rd.NEGATE_GUSSETED:"¬"+("Proof" if getattr(rd, "PROOF", False) else rd.GUSSETED),"Dual Wield":"Dual", "Immune Destroy Shield" : "!DShield"}
        return ", ".join(m.get(t, t) for t in tags) or "\u2014"
    wrows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(w["tier"])), w["ap"], f"{w['init']:+d}", kw_short(getattr(rd, "display_tags", lambda t, ranged=False: list(t or []))(w["tags"]))] for n, w in rd.WEAPONS.items()]
    yl = chart(c, lx, y_start, col_w, "Melee Weapons", ["Weapon","Tier","AP","Init","Keywords"], wrows,
               colw=[col_w*0.24, col_w*0.13, col_w*0.08, col_w*0.09, col_w*0.46], fs=7.2, rowh=11,
               align=["l","l","num","num","l"])
    rrows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(w["tier"])), w["ap"], f"{w['init']:+d}", kw_short(getattr(rd, "display_tags", lambda t, ranged=False: list(t or []))(w["tags"], ranged=True))] for n, w in rd.RANGED.items()]
    rcut = getattr(rd, "TIER_GEAR", False)   # Ranged Weapons have no tier there
    yl = chart(c, lx, yl-6, col_w, "Ranged Weapons", ["Weapon","AP","Init","Keywords"] if rcut else ["Weapon","Tier","AP","Init","Keywords"], [r[:1] + r[2:] for r in rrows] if rcut else rrows,
               colw=[col_w*0.24, col_w*0.08, col_w*0.09, col_w*0.59] if rcut else [col_w*0.24, col_w*0.13, col_w*0.08, col_w*0.09, col_w*0.46], fs=7.2, rowh=11,
               align=["l","num","num","l"] if rcut else ["l","l","num","num","l"])
    yr = y_start
    arows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(a["tier"])), f"{a['save']}+"] for n, a in rd.ARMORS.items()]
    yr = chart(c, rx, yr, col_w, "Armor", ["Armor","Tier","Save"], arows,
               colw=[col_w*0.45,col_w*0.32,col_w*0.23], fs=8, rowh=12.5, align=["l","l","num"])
    srows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(s["tier"])) if s["tier"] else "\u2014", f"+{s['save_bonus']}", f"{s['init']:+d}", kw_short(s["tags"])]
             for n, s in rd.SHIELDS.items() if n]
    yr = chart(c, rx, yr-6, col_w, "Shields", ["Shield","Tier","Save","Init","Keywords"], srows,
               colw=[col_w*0.26,col_w*0.18,col_w*0.12,col_w*0.11,col_w*0.33], fs=7.5, rowh=12.5,
               align=["l","l","num","num","l"])
    yr = terrain_chart(c, rx, yr-6, col_w, fs=7.2, rowh=11)
    KW = [rd.DEADLY, rd.CLEAVE, rd.DESTROY_SHIELD, rd.POISON, rd.UNSTOPPABLE,
          rd.PARRY, rd.RIPOSTE, rd.FLORENTINE, rd.RECOVER, rd.SERRATED, "Proof X" if getattr(rd, "PROOF", False) else rd.GUSSETED, rd.DEFLECT,
          rd.NIMBLE, rd.DRILLED, rd.STEADY, rd.UNWIELDY, rd.BLUNDER, rd.ONE_SHOT,
          rd.IMMUNE_PANIC, rd.UNBREAKABLE, rd.FATIGUE_TOKEN, rd.MINUS_1_TBH, rd.TWO_H,
          rd.NEGATE_UNSTOPPABLE, rd.NEGATE_GUSSETED, rd.MINUS_1_PARRY, rd.NEGATE_RIPOSTE,
          "Hook X", rd.UNBALANCED, "Negate [keyword]"]
    # Keywords span the full page width in two columns, below both table columns,
    # so the (often long) list uses the lower-left whitespace instead of overflowing.
    bb_top = battle_box(c, MARGIN, MARGIN + 6, full_w)
    keywords_block(c, MARGIN, min(yl, yr) - 8, full_w, gap, KW, floor=bb_top + 10)
    _footer(c, "Back"); c.showPage()

def back_named(c):
    """Short gear list (rd.TIER_GEAR): the full stats, and what unlocks each item: its tier or the Holding that names it."""
    bg(c)
    top = header(c, "Combat Charts", f"Renown v{rd.VERSION} \u2014 gear, terrain & keywords")
    full_w = PAGE_W-2*MARGIN; gap = 0.3*inch; col_w = (full_w-gap)/2; rx = MARGIN+col_w+gap
    src = rd.gear_sources(); mn = lambda v: str(v).replace("-", "\u2212")
    who = lambda n: ", ".join(rd.display(h) for h in src.get(n, [])) or ("" if n in rd.WEAPON_2H_PROFILES else "Every Force")
    def rows(tbl, ranged=False):
        return [[rd.display(rd.WEAPON_2H_PROFILES[n]) + " (2H)" if n in rd.WEAPON_2H_PROFILES else rd.display(n), mn(w["ap"]), f"{w['init']:+d}", ", ".join(rd.display_tags(w["tags"], ranged=ranged)) or "\u2014", who(n)] for n, w in tbl.items()]
    cw = [full_w*x for x in (0.13, 0.05, 0.05, 0.33, 0.44)]; al = ["l", "num", "num", "l", "l"]
    y = chart(c, MARGIN, top, full_w, "Weapons", ["Weapon", "AP", "Init", "Keywords", "Unlocked by"], rows(rd.WEAPONS) + rows(rd.RANGED, True), colw=cw, fs=8.2, rowh=13, align=al)
    yl = chart(c, MARGIN, y-6, col_w, "Shields", ["Shield", "Save", "Keywords", "Unlocked by"],
               [[rd.display(n), f"+{s['save_bonus']}", ", ".join(s["tags"]) or "\u2014", who(n)] for n, s in rd.SHIELDS.items() if n],
               colw=[col_w*x for x in (0.19, 0.09, 0.42, 0.30)], fs=7.6, rowh=12, align=["l", "num", "l", "l"])
    yl = chart(c, MARGIN, yl-6, col_w, "Armor", ["Armor", "Save", "Keywords", "Unlocked by"], [[rd.display(n), f"{a['save']}+", ", ".join(a["tags"]) or "\u2014", who(n)] for n, a in rd.ARMORS.items()],
               colw=[col_w*x for x in (0.23, 0.09, 0.16, 0.52)], fs=7.6, rowh=12, align=["l", "num", "l", "l"])
    terrain_chart(c, rx, y-6, col_w, fs=7.6, rowh=12)
    _footer(c, "Gear"); c.showPage()
    bg(c); top = header(c, "Combat Reference", f"Renown v{rd.VERSION} \u2014 keywords")   # a page of their own: on the gear page they shrink past reading
    KW = [str(t) for cat, L in rd.GLOSSARY_CATEGORIES if cat in ("Equipment Keywords", "Loadout Unlocks") for t in L] + [str(rd.BLUNDER), str(rd.FATIGUE_TOKEN), "Fear", "Fear check"] + ([] if str(rd.FATIGUE_TOKEN) in rd.GLOSSARY else ["Fatigued"])
    bb_top = battle_box(c, MARGIN, MARGIN + 6, full_w)
    keywords_block(c, MARGIN, top - 4, full_w, gap, [k for k in KW if k in rd.GLOSSARY], floor=bb_top + 10)
    _footer(c, "Keywords"); c.showPage()

def back_short(c):
    """Short Monument paths (rd.SHORT_PATHS): the gear Holdings give, in place of the weapon / armour / shield tables."""
    bg(c)
    top = header(c, "Combat Charts", f"Renown v{rd.VERSION} \u2014 gear, terrain & keywords")
    full_w = PAGE_W-2*MARGIN
    gap = 0.3*inch; col_w = (full_w-gap)/2; lx, rx = MARGIN, MARGIN+col_w+gap
    K = rd.package_rows()
    def merged(k):
        by = {}
        for g, h in K[k]: by.setdefault(g, []).append(rd.display(h))
        return by
    W = []
    for g, hs in merged("weapon").items():
        w = rd.package_spec(g)["weapons"][0]
        tags = (["Ranged"] if w["ranged"] else []) + list(rd.PACKAGE_RANGED.get(w["n"], []))
        W.append((w["ranged"], w["ap"], [w["n"], str(w["ap"]).replace("-", "\u2212"), f"{w['init']:+d}", ", ".join(tags) or "\u2014", ", ".join(hs)]))
    W.sort(key=lambda r: (r[0], -r[1]))
    cw = [col_w*0.23, col_w*0.08, col_w*0.09, col_w*0.17, col_w*0.43]
    yl = chart(c, lx, top, col_w, "Weapons", ["Weapon","AP","Init","Keywords","From"], [r for _, _, r in W], colw=cw, fs=7.2, rowh=11, align=["l","num","num","l","l"])
    base = [[rd.display(n), f"{b['init']:+d}", str(b["ap"]), f"{b['save']}+"] for n, b in rd.SIMPLE_GEAR_BASE.items()]
    if len({tuple(r[1:]) for r in base}) == 1: base = [["Every Retinue"] + base[0][1:]]
    yl = chart(c, lx, yl-6, col_w, "Retinue's own", ["Retinue","Init","AP","Save"], base, colw=[col_w*0.46, col_w*0.18, col_w*0.18, col_w*0.18], fs=7.2, rowh=11, align=["l","num","num","num"])
    A = sorted(merged("armor").items(), key=lambda kv: -rd.package_spec(kv[0])["save"])
    two = [col_w*0.36, col_w*0.64]
    yr = chart(c, rx, top, col_w, "Armor (best Save)", ["Armor","From"], [[g, ", ".join(h)] for g, h in A], colw=two, fs=7.2, rowh=11, align=["l","l"])
    yr = chart(c, rx, yr-6, col_w, "Shields", ["Gear","From"], [[g, ", ".join(h)] for g, h in merged("shield").items()], colw=two, fs=7.2, rowh=11, align=["l","l"])
    yr = chart(c, rx, yr-6, col_w, "Modifiers", ["Gear","From"], [[g, ", ".join(h)] for g, h in merged("other").items()], colw=two, fs=7.2, rowh=11, align=["l","l"])
    yr = terrain_chart(c, rx, yr-6, col_w, fs=7.2, rowh=11)
    KW = [str(t) for cat, L in rd.GLOSSARY_CATEGORIES if cat in ("Equipment Keywords", "Loadout Unlocks") for t in L] + [str(rd.BLUNDER), str(rd.FATIGUE_TOKEN), "Fear", "Fear check"] + ([] if str(rd.FATIGUE_TOKEN) in rd.GLOSSARY else ["Fatigued"])
    bb_top = battle_box(c, MARGIN, MARGIN + 6, full_w)
    keywords_block(c, MARGIN, min(yl, yr) - 8, full_w, gap, [k for k in KW if k in rd.GLOSSARY], floor=bb_top + 10)
    _footer(c, "Back"); c.showPage()

def _footer(c, label):
    _set(c, RULE); c.setFont(SERIF_I, 7)
    c.drawString(MARGIN, MARGIN-6, f"Renown \u2014 Combat Quick Reference ({label})")
    c.drawRightString(PAGE_W-MARGIN, MARGIN-6, f"v{rd.VERSION}")

def build(out_path):
    c = canvas.Canvas(out_path, pagesize=letter)
    c.setTitle("Renown — Combat Quick Reference")
    front(c); back(c); c.save()
    print(f"wrote combat sheet -> {out_path}")

if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "combat_sheet.pdf")