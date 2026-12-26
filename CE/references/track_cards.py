#!/usr/bin/env python
# track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card (80 x 140 mm), one card per Monument showing
# every Holding on the routes that lead to it. A cube on the card marks the highest Holding built in that Ward (a Ward
# never branches: each Holding carries at most one descendant in its Ward), so the card replaces the stacked tiles.
# Rows run from the starting Holdings (bottom) up to the Monument (top); a row with several boxes is a choice of route.
# Each box: name, Build cost / time / Upkeep, unlock, effect, and a cube square. Routes come from the board's Holding
# tree edges (gen_settlement_board.tree_payload), Hamlet-only Monuments keep their Hamlet routes (monument_tracks_sheet).
# Dec 5 2026: stats, Standings, costs and Seasons print as pixel icons (card_icons.py); text starts at 10 pt. Every card
# is 80 x 140 mm (designer, Dec 5 2026: all cards one size; on tarot 70 x 120 the densest fell to 6.7 pt).
# Dec 22 2026: --tarot (70 x 120 mm) or --size WxH (mm) prints another size. Under 80 mm wide the Hamlet card's routes are
# split over two cards (HAMLET_SPLIT_W), since five columns don't stay legible there.
# Usage:  python track_cards.py [out.pdf] [--all | Monument ...] [--tarot | --size 70x120] [--data ../renown_data_d10.py]   (default: a sample of six)
import os, sys
import ce_paths
import holding_tree_sheet as H
from holding_tree_sheet import _D
import monument_tracks_sheet as MT
import card_icons as CI
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.colors import HexColor, Color

MM = 72 / 25.4
CW, CH = 80 * MM, 140 * MM          # every card (track, Hamlet, Infrastructure); player_mat.py sizes its slots from this
SHEET_GAP = 1.5 * MM                # least gap between cards on a printed sheet
PAD = 7
WHITE = Color(1, 1, 1)
BOXBG = HexColor("#f4f0e6"); SHAREBG = HexColor("#e4ddcc"); RED = HexColor("#9E2B25"); LINEC = HexColor("#b9b09c"); NATC = HexColor("#4f7a3a")
HAMLET_SPLIT_W = 80 * MM   # narrower cards split the Hamlet routes over two cards
COSTC = HexColor("#5d5546")   # cost line: darker than H.MUTE, for contrast on the box colours
HAMLET_COPIES = 2   # Manor House / Hamlet card copies (designer, Nov 29 2026: Hamlets are near-required)
SEASONS = ""         # Season icons: "" = one tree through the year, "_land" = the tree in front of its landscape
FS0, FS_MIN = 10.0, 6.0  # Holding text starts at FS0 and shrinks (0.1 pt steps) only until the card fits
BAND_COL = {"Piety": "#7d5e0c"}   # Monument band where the Domain colour is too light for white text (the frame keeps it)
FS_HEAD = 9.8            # Monument band text: 0.2 pt under the body text, at most this ...
FS_HEAD_KEEP = 8.8       # ... and held at this (or body + 0.6 if smaller) while the body shrinks on a dense card
SAMPLE = ["Court Armoury", "Ballistarium", "Marshal Tiltyard", "Polish House", "Whispering Undercroft", "Studium Generale"]   # Manor House: the Hamlet card


def load(data):
    ns = H.G.load(data)
    H.G_NS = ns
    CI.set_standing(ns.get("STANDING_RANK"))   # Standing pips = the data's Standing rank
    if "renown_data" not in sys.modules:
        import types
        mod = types.ModuleType("renown_data"); mod.__dict__.update(ns); sys.modules["renown_data"] = mod
    R = {k: v for k, v in H.G.build(ns)[0].items() if not v.get("deprecated")}
    tree = H.G.tree_payload(ns, H.HERE)
    par = {}
    for p, ks in tree["edges"].items():
        for k in ks:
            if p in R and k in R and p not in par.get(k, []):
                par.setdefault(k, []).append(p)
    return ns, R, par


def routes(m, R, par, NODES):
    paths = MT.tracks(m, par)
    if NODES.get(m, {}).get("hamlet_only"):
        def ham(x):
            e = NODES.get(x, {}).get("efficient")
            return "Hamlet" in ([e] if isinstance(e, str) else list(e or []))
        paths = [p for p in paths if ham(p[0]) and all(R[x].get("natural") for x in p[1:])] or paths
    return paths


def rows_of(paths):
    """Rows from the Monument (row 0) down; a Holding sits at its greatest distance below the Monument."""
    depth, up = {}, {}
    for p in paths:
        n = len(p)
        for i, x in enumerate(p):
            depth[x] = max(depth.get(x, 0), n - 1 - i)
            if i + 1 < n:
                up.setdefault(x, set()).add(p[i + 1])
    rows = [[] for _ in range(max(depth.values()) + 1)]
    for p in paths:                         # keep route order left to right
        for x in p:
            if x not in rows[depth[x]]:
                rows[depth[x]].append(x)
    return rows, up


def draw_card(c, x0, y0, m, R, par, NODES, feeds=None, title=None, foot=None, size=None, paths=None):
    """One track card; size = (width, height) in points, default CW x CH; paths = only these routes. Returns the Holding text size used."""
    feeds = feeds or {}
    cw, ch = size or (CW, CH)
    r = R[m]
    dom = H.domain_of(r.get("unlock_raw"))
    col = HexColor(H.DC.get(dom, H.EC))
    paths = paths or routes(m, R, par, NODES)
    rows, up = rows_of(paths)
    # frame
    c.setFillColor(H.PAPER); c.setStrokeColor(col); c.setLineWidth(1.4)
    c.roundRect(x0, y0, cw, ch, 8, stroke=1, fill=1)
    w = cw - 2 * PAD

    # header: Monument (the top row) - name, then unlock + cost icons, then its effect; it shrinks with the body text
    tl = H.wrap(c, title or _D(m), H.SERIF_B, 12, w - 26)
    top = y0 + ch - PAD
    body_bot = y0 + PAD + 10

    def header(fsH):
        lay_s = CI.pdf_layout(c, meta_tokens(r), fsH - 0.6, w - 12, H.SERIF, H.SERIF_B)
        lay_e = CI.pdf_layout(c, CI.runs(_D(r.get("combo") or ""), SEASONS, join_stats=True), fsH, w - 12, H.SERIF, H.SERIF_B)
        hs = 6 + 13 * len(tl) + CI.pdf_height(lay_s) + 3          # the colour strip: name and cost
        return lay_s, lay_e, hs, hs + CI.pdf_height(lay_e) + 8

    hold = rows[1:]                         # Holdings, nearest the Monument first
    gap = 5
    shared = {n for row in hold for n in row if len(feeds.get(n, ())) > 1}

    def tracks_label(n):
        k = len(feeds.get(n, ())) - 1
        return f"+{k} track" + ("s" if k > 1 else "")

    def box_text(n, bw, fs):
        """Name, cost line (beside the name when it fits: inline=True) and its size, effect lines, font size, box height."""
        narrow = bw < 52                    # 4+ boxes in a row
        if narrow: fs -= 1.0
        rr = R[n]
        nf, nw = fs + 0.8, bw - (6 if narrow else 15)
        while nf > 5 and max(c.stringWidth(wd, H.SERIF_B, nf) for wd in _D(n).split()) > nw:
            nf -= 0.2
        name = H.wrap(c, _D(n), H.SERIF_B, nf, nw)
        meta = meta_tokens(rr, root=not par.get(n), narrow=bw < 80)
        lay_m = CI.pdf_layout(c, meta, fs - 1.0, 10000, H.SERIF, H.SERIF_B)
        inline = (not narrow and len(name) == 1 and
                  c.stringWidth(name[0], H.SERIF_B, nf) + 8 + CI.pdf_line_width(lay_m, 0) <= bw - 18)
        mf = fs - 1.0
        if not inline:
            lay_m = CI.pdf_layout(c, meta, mf, bw - 6, H.SERIF, H.SERIF_B)
            for k in range(1, 15):          # a cost line that only just wraps shrinks to one line
                if len(lay_m[0]) == 1 or mf - 0.2 * k < 6.2: break
                one = CI.pdf_layout(c, meta, mf - 0.2 * k, bw - 6, H.SERIF, H.SERIF_B)
                if len(one[0]) == 1: lay_m, mf = one, mf - 0.2 * k
        lay_x = CI.pdf_layout(c, CI.runs(_D(rr.get("combo") or ""), SEASONS, join_stats=True), fs, bw - 6, H.SERIF, H.SERIF_B)
        nh = len(name) * nf * 1.12 + (0 if inline else 1.5)   # room for a descender above the icons
        h = (max(nh, CI.pdf_height(lay_m)) if inline else nh + CI.pdf_height(lay_m)) + CI.pdf_height(lay_x) + 6
        if n in shared and CI.pdf_line_width(lay_x) + c.stringWidth(tracks_label(n), H.SERIF_I, 6.2) + 6 > bw - 6:
            h += 6.5                        # the "+k tracks" label needs its own strip
        return name, nf, lay_m, mf, lay_x, fs, inline, h

    def row_h(row, fs):
        bw = (w - gap * (len(row) - 1)) / len(row)
        return max(box_text(n, bw, fs)[-1] for n in row)

    def widest(lay):
        return max((CI.pdf_line_width(lay, i) for i in range(len(lay[0]))), default=0.0)

    def row_over(row, fs):
        """True when a line can't fit its box's width (a number stays glued to its icon, so it can't wrap)."""
        bw = (w - gap * (len(row) - 1)) / len(row)
        for n in row:
            _, _, lay_m, _, lay_x, _, inline, _ = box_text(n, bw, fs)
            if widest(lay_x) > bw - 6 or (not inline and widest(lay_m) > bw - 6):
                return True
        return False

    fs = FS0
    while True:
        fsH = min(FS_HEAD, max(fs - 0.2, min(FS_HEAD_KEEP, fs + 0.6)))
        lay_s, lay_e, hs, hh = header(fsH)
        avail = top - hh - 6 - body_bot - gap * (len(hold) - 1)
        if fs <= FS_MIN or (sum(row_h(rw, fs) for rw in hold) <= avail and not any(row_over(rw, fs) for rw in hold)):
            break
        fs = round(fs - 0.1, 2)
    body_top = top - hh - 6
    extra = max(0, (avail - sum(row_h(rw, fs) for rw in hold)) / max(1, len(hold)))

    # Dec 24 2026 (designer): the Domain colour carries the name and cost only; the effect is dark text on a light panel in a coloured frame
    band = HexColor(BAND_COL[dom]) if dom in BAND_COL else col
    c.setFillColor(WHITE); c.setStrokeColor(band); c.setLineWidth(1.3)
    c.roundRect(x0 + PAD, top - hh, w, hh, 4, stroke=1, fill=1)
    clip = c.beginPath(); clip.rect(x0 + PAD - 1, top - hs, w + 2, hs + 1)
    c.saveState(); c.clipPath(clip, stroke=0, fill=0); c.setFillColor(band); c.roundRect(x0 + PAD, top - hh, w, hh, 4, stroke=0, fill=1); c.restoreState()
    c.setFillColor(WHITE); c.setFont(H.SERIF_B, 12)
    for i, ln in enumerate(tl):
        c.drawString(x0 + PAD + 6, top - 15 - 13 * i, ln)
    _cube(c, x0 + PAD + w - 15, top - 16, WHITE)
    CI.pdf_draw(c, lay_s, x0 + PAD + 6, top - 6 - 13 * len(tl) - 2, fsH - 0.6, H.SERIF, H.SERIF_B, WHITE, dark=True)
    CI.pdf_draw(c, lay_e, x0 + PAD + 6, top - hs - 2.5, fsH, H.SERIF, H.SERIF_B, H.INK)

    pos = {m: (x0 + PAD + w / 2, top - hh)}  # bottom-centre of the header
    y = body_top
    boxes = []
    for row in hold:
        h = row_h(row, fs) + extra
        bw = (w - gap * (len(row) - 1)) / len(row)
        for i, n in enumerate(row):
            bx = x0 + PAD + i * (bw + gap)
            boxes.append((n, bx, y - h, bw, h))
            pos[n] = (bx + bw / 2, y - h)
        y -= h + gap

    # links: from each Holding's top to what it builds into (drawn first, under the boxes)
    c.setStrokeColor(LINEC); c.setLineWidth(0.8)
    # shared Holdings lead to other Monuments too: while the cube is on them the card may be traded for another
    # card that shares them. The line sits above the highest row with a shared Holding: moving past it commits.
    tops = {n: (bx + bw / 2, by + bh) for n, bx, by, bw, bh in boxes}
    for n, _, _, _, _ in boxes:
        for k in up.get(n, ()):
            if k in pos:
                (x1, y1), (x2, y2) = tops[n], pos[k]
                c.line(x1, y1, x2, y2)
    for n, bx, by, bw, bh in boxes:
        rr = R[n]
        nat = rr.get("natural")
        c.setFillColor(SHAREBG if n in shared else BOXBG); c.setStrokeColor(NATC if nat else LINEC); c.setLineWidth(0.9 if nat else 0.6)
        c.roundRect(bx, by, bw, bh, 3, stroke=1, fill=1)
        name, nf, lay_m, mf, lay_x, f, inline, _ = box_text(n, bw, fs)
        _cube(c, bx + bw - 11, (by + 3) if bw < 52 else (by + bh - 11), LINEC)
        t = by + bh - 3
        nh = len(name) * nf * 1.12 + (0 if inline else 1.5)
        if inline:                          # cost line right-aligned beside the name, centred on the name's line
            lh = max(nh, CI.pdf_height(lay_m))
            base = t - (lh + nf * 0.68) / 2
            c.setFillColor(H.INK); c.setFont(H.SERIF_B, nf); c.drawString(bx + 3, base, name[0])
            mid = base + nf * 0.32
            CI.pdf_draw(c, lay_m, bx + bw - 15 - CI.pdf_line_width(lay_m, 0), mid + CI.pdf_height(lay_m) / 2, mf, H.SERIF, H.SERIF_B, COSTC)
            yy = t - lh
        else:
            c.setFillColor(H.INK); c.setFont(H.SERIF_B, nf)
            for i, ln in enumerate(name):
                c.drawString(bx + 3, t - nf - i * nf * 1.12, ln)
            yy = CI.pdf_draw(c, lay_m, bx + 3, t - nh - 0.5, mf, H.SERIF, H.SERIF_B, COSTC)
        CI.pdf_draw(c, lay_x, bx + 3, yy, f, H.SERIF, H.SERIF_B, H.META)
        if n in shared:
            c.setFillColor(H.MUTE); c.setFont(H.SERIF_I, 6.2)
            c.drawRightString(bx + bw - 3, by + 2.5, tracks_label(n))
    if shared:
        ys = max(by + bh for n, bx, by, bw, bh in boxes if n in shared)
        yl = ys + gap / 2
        c.setStrokeColor(RED); c.setLineWidth(0.7); c.setDash(2.5, 1.8)
        c.line(x0 + PAD - 3, yl, x0 + cw - PAD + 3, yl); c.setDash()
        lab = "branches here"
        c.setFont(H.SERIF_I, 6.4); tw = c.stringWidth(lab, H.SERIF_I, 6.4)
        c.setFillColor(H.PAPER); c.rect(x0 + cw - PAD - tw - 8, yl - 3.4, tw + 6, 7.4, stroke=0, fill=1)
        c.setFillColor(RED); c.drawString(x0 + cw - PAD - tw - 5, yl - 2.1, lab)
    # footer: what the card is
    c.setFont(H.SERIF_I, 6.2); c.setFillColor(H.MUTE)
    bits = (["Natural: green edge"] if any(R[n].get("natural") for n, *_ in boxes) else []) + (["shaded: shared"] if shared else [])
    c.drawString(x0 + PAD, y0 + PAD - 1, foot or ((dom or "Other") + " track · cube = highest built" + (" · " + " · ".join(bits) if bits else "")))
    return fs


def meta_tokens(rr, root=False, narrow=False):
    """Unlock (Domain crest + Standing pips) and Build cost / time / Upkeep as icons; a starting Holding adds its terrain."""
    toks = []
    u = (rr.get("unlock_raw") or "").strip()
    if u and u != "-":
        toks += CI.runs(u) + [("t", "  ")]
    toks += [("i", "gold", "Build cost"), ("t", f"{rr.get('build_cost'):,}"), ("t", " "), ("i", "build_timer", "Build time"), ("t", str(rr.get("build_time")))]
    if rr.get("upkeep"):
        toks += [("t", " "), ("i", "upkeep", "Upkeep"), ("t", f"{rr.get('upkeep'):,}")]
    terr = rr.get("terrain") or []
    if root and terr:
        toks += [("t", "  · " + ("/ " if narrow else "/").join(terr))]   # narrow box: the list may wrap after a slash; no-break space: the dot stays with the terrain
    return toks


def _cube(c, x, y, colr):
    c.setStrokeColor(colr); c.setLineWidth(0.7); c.setFillColor(Color(1, 1, 1, 0.0))
    c.rect(x, y, 8, 8, stroke=1, fill=0)


INFRA_COL = {"Primitive": "#7a705f", "Developed": "#5a6e58", "Sophisticated": "#4f6276", "Prodigious": "#6a4f76"}


def infra_lines(ns):
    """Empire Infrastructure as requirement lines, root first (data INFRASTRUCTURE "requirement"; the data writes "None")."""
    I = {k: v for k, v in (ns.get("INFRASTRUCTURE") or {}).items() if v.get("scope") == "Empire"}
    req = lambda v: v.get("requirement") if v.get("requirement") not in (None, "None", "", "-") else None
    nxt = {req(v): k for k, v in I.items() if req(v)}
    lines = []
    for k, v in I.items():
        if not req(v):
            ln = [k]
            while ln[-1] in nxt:
                ln.append(nxt[ln[-1]])
            lines.append(ln)
    return I, lines


def draw_infra_card(c, x0, y0, ln, I, ns):
    """An Infrastructure line card: the line's Infrastructure from the root (bottom) up; each one adds to those below it,
    so the cube on the highest built says what you have. Each player owns their own set (Empire scope)."""
    cost = ns.get("INFRA_TIER_COST", {})
    per = lambda v: "/Settlement" if ns.get("INFRA_PER_SETTLEMENT") and v.get("tier") != "Wondrous" else ""   # Dec 24 2026 (designer)
    col = HexColor("#4a4a52")
    c.setFillColor(H.PAPER); c.setStrokeColor(col); c.setLineWidth(1.4)
    c.roundRect(x0, y0, CW, CH, 8, stroke=1, fill=1)
    w = CW - 2 * PAD
    top = y0 + CH - PAD
    hh = 28
    c.setFillColor(col); c.roundRect(x0 + PAD, top - hh, w, hh, 4, stroke=0, fill=1)
    c.setFillColor(WHITE); c.setFont(H.SERIF_B, 10.5); c.drawString(x0 + PAD + 6, top - 13, "Infrastructure")
    c.setFont(H.SERIF_I, 6.6); c.drawString(x0 + PAD + 6, top - 22, " → ".join(_D(n) for n in ln))
    gap = 5
    body_top = top - hh - 6; body_bot = y0 + PAD + 9
    room = body_top - body_bot - gap * (len(ln) - 1)
    def lays(n, fs):
        v = I[n]; up = v.get("upkeep") or 0
        meta = [("t", v.get("tier") or ""), ("t", "  "), ("i", "gold", "Build cost"), ("t", f"{cost.get(v.get('tier'), 0):,}{per(v)}"), ("t", " "),
                ("i", "build_timer", "Build time"), ("t", str(v.get("build_time")))] + ([("t", " "), ("i", "upkeep", "Upkeep"), ("t", f"{up:,}{per(v)}")] if up else [])
        lm = CI.pdf_layout(c, meta, fs - 1.0, w - 12, H.SERIF, H.SERIF_B)
        lx = CI.pdf_layout(c, CI.runs(_D(v.get("empire_bonus") or ""), SEASONS, join_stats=True), fs, w - 12, H.SERIF, H.SERIF_B)
        return lm, lx, (fs + 0.8) * 1.15 + CI.pdf_height(lm) + CI.pdf_height(lx) + 4
    fs = FS0
    while fs > FS_MIN and sum(lays(n, fs)[2] for n in ln) > room:
        fs = round(fs - 0.1, 2)
    # equal boxes when the longest text fits one, else each box takes what its text needs plus an equal share of what's left
    need = {n: lays(n, fs)[2] for n in ln}
    bhs = {n: room / len(ln) for n in ln} if max(need.values()) <= room / len(ln) else {n: need[n] + (room - sum(need.values())) / len(ln) for n in ln}
    by = body_top + gap
    for j, n in enumerate(reversed(ln)):      # highest tier at the top
        v = I[n]; bh = bhs[n]
        by -= bh + gap
        tc = HexColor(INFRA_COL.get(v.get("tier"), "#6b6257"))
        c.setFillColor(BOXBG); c.setStrokeColor(tc); c.setLineWidth(0.9)
        c.roundRect(x0 + PAD, by, w, bh, 3, stroke=1, fill=1)
        c.setFillColor(tc); c.rect(x0 + PAD, by, 3, bh, stroke=0, fill=1)
        if j < len(ln) - 1:
            c.setStrokeColor(LINEC); c.setLineWidth(0.8); c.line(x0 + CW / 2, by, x0 + CW / 2, by - gap)
        _cube(c, x0 + PAD + w - 11, by + bh - 11, LINEC)
        yy = by + bh - 3 - (fs + 0.8)
        c.setFillColor(H.INK); c.setFont(H.SERIF_B, fs + 0.8); c.drawString(x0 + PAD + 7, yy, _D(n)); yy -= (fs + 0.8) * 1.15
        lm, lx, _ = lays(n, fs)
        yy = CI.pdf_draw(c, lm, x0 + PAD + 7, yy + (fs + 0.8) * 1.15 - 2.5, fs - 1.0, H.SERIF, H.SERIF_B, COSTC)
        CI.pdf_draw(c, lx, x0 + PAD + 7, yy, fs, H.SERIF, H.SERIF_B, H.META)
    c.setFont(H.SERIF_I, 6.2); c.setFillColor(H.MUTE)
    c.drawString(x0 + PAD, y0 + PAD - 1, "Infrastructure line · each adds to those below · cube = highest built")
    return fs


SFRAME = HexColor("#8a8072"); STIER_COL = {0: "#7a705f", 1: "#6b7a4a", 2: "#5a6e58", 3: "#4f6276", 4: "#6a4f76"}   # as player_mat


def settlement_card(c, x0, y0, S, tiers=("Village", "Town", "City")):
    """A Settlement card, the track cards' size: its tiers bottom (Village) to top, a cube on the current tier.
    Its Ward track cards sit beside it on the table."""
    pad = 7; w = CW - 2 * pad
    c.setFillColor(HexColor("#faf8f3")); c.setStrokeColor(SFRAME); c.setLineWidth(1.4)
    c.roundRect(x0, y0, CW, CH, 8, stroke=1, fill=1)
    top = y0 + CH - pad
    c.setFillColor(SFRAME); c.roundRect(x0 + pad, top - 34, w, 34, 4, stroke=0, fill=1)
    c.setFillColor(WHITE); c.setFont(H.SERIF_B, 11); c.drawString(x0 + pad + 6, top - 14, "Settlement")
    c.setFont(H.SERIF_I, 7); c.drawString(x0 + pad + 6, top - 27, "Name: ______________________")
    body_top = top - 40; body_bot = y0 + pad + 10; gap = 5
    rh = (body_top - body_bot - gap * (len(tiers) - 1)) / len(tiers)
    for j, t in enumerate(reversed(tiers)):          # highest tier at the top
        d = S[t]
        by = body_top - (j + 1) * rh - j * gap
        col = HexColor(STIER_COL.get(d["tier"], "#6b6257"))
        c.setFillColor(col); c.roundRect(x0 + pad, by, w, rh, 4, stroke=0, fill=1)
        c.setFillColor(WHITE); c.setFont(H.SERIF_B, 12); c.drawString(x0 + pad + 7, by + rh - 16, _D(t))
        c.setFont(H.SERIF_I, 7); c.drawString(x0 + pad + 7, by + rh - 26, f"{d['wards']} Ward" + ("s" if d["wards"] != 1 else "") + f" · Build {d['build_time']}t")
        rows = [("Tax", f"{d['tax_income']:,}"), ("Muster", d.get("muster_limit")), ("Reach", d["reach"]),
                ("Garrison", d.get("garrison")), ("Siege Timer", d.get("siege_timer"))]
        c.setFont(H.SERIF, 7.6); yy = by + rh - 39
        for k, v in rows:
            if v is None: continue
            c.drawString(x0 + pad + 7, yy, k); c.drawRightString(x0 + pad + w * 0.62, yy, str(v)); yy -= 9.4
        c.setStrokeColor(WHITE); c.setLineWidth(1); c.rect(x0 + pad + w - 22, by + rh / 2 - 8, 16, 16, stroke=1, fill=0)
    c.setFont(H.SERIF_I, 5.6); c.setFillColor(H.MUTE)
    c.drawString(x0 + pad, y0 + pad - 1, "Settlement · cube on its tier · its Ward cards sit beside it")


def build(out, data, names):
    ns, R, par = load(data)
    NODES = ns.get("NODES", {})
    names = [n for n in names if n in R and R[n].get("monument")]
    names = [n for n in names if not NODES.get(n, {}).get("hamlet_only")]   # that one is the Hamlet card
    feeds = {}                               # Holding -> the Monuments whose routes use it
    for mo in (n for n in R if R[n].get("monument")):
        for pth in routes(mo, R, par, NODES):
            for x in pth[:-1]:
                feeds.setdefault(x, set()).add(mo)
    # the letter sheet (portrait or landscape) that holds the most cards; 80 x 140 mm: landscape, 3 across
    def grid(pw, ph):
        nx, ny = int((pw + SHEET_GAP) // (CW + SHEET_GAP)), int((ph + SHEET_GAP) // (CH + SHEET_GAP))
        gx, gy = (pw - nx * CW) / (nx + 1), (ph - ny * CH) / (ny + 1)
        return [(gx + i * (CW + gx), ph - (j + 1) * (CH + gy)) for j in range(ny) for i in range(nx)]
    page = max((letter, landscape(letter)), key=lambda p: len(grid(*p)))
    spots = grid(*page)
    c = canvas.Canvas(out, pagesize=page)
    c.setTitle("Renown — Monument track cards")
    sizes = []
    k = 0

    def place():                            # next spot on the sheet, starting a new sheet when this one is full
        nonlocal k
        if k == len(spots):
            c.showPage(); k = 0
        k += 1
        return spots[k - 1]

    for m in names:
        P = routes(m, R, par, NODES)
        if CW < HAMLET_SPLIT_W and len(P) > 4 and "Hamlet" not in ns.get("SETTLEMENTS", {}):   # NEW_ECON (Dec 23 2026): Manor House's five lines, split as the Hamlet card's were
            half = (len(P) + 1) // 2
            for i, part in enumerate((P[:half], P[half:])):
                x, y = place(); of = f" {i + 1}/2"
                sizes.append((m + of, draw_card(c, x, y, m, R, par, NODES, feeds, title=_D(m) + of, paths=part)))
            continue
        x, y = place()
        sizes.append((m, draw_card(c, x, y, m, R, par, NODES, feeds)))
    if k: c.showPage()
    k = 0
    # each player's Hamlet card (kept out of the pool): the Hamlet-only Monument's routes, a cube per Hamlet Ward
    ham_m = [n for n in R if R[n].get("monument") and NODES.get(n, {}).get("hamlet_only")]
    for hm in ham_m:
        wards = ns.get("SETTLEMENTS", {}).get("Hamlet", {}).get("wards", 3)
        P = routes(hm, R, par, NODES); half = (len(P) + 1) // 2
        parts = [P[:half], P[half:]] if CW < HAMLET_SPLIT_W and len(P) > 3 else [P]
        for _ in range(HAMLET_COPIES):
            for i, part in enumerate(parts):
                x, y = place()
                of = f" {i + 1}/{len(parts)}" if len(parts) > 1 else ""
                sizes.append(("Hamlet card" + of, draw_card(c, x, y, hm, R, par, NODES, {}, title="Hamlet · " + _D(hm) + of, paths=part,
                              foot=f"Hamlet card{of} · {wards} Wards: one cube each, on the highest built in that Ward")))
    # Infrastructure line cards: a set of four per player, after the Hamlet cards
    I, lines = infra_lines(ns)
    for ln in lines:
        x, y = place()
        sizes.append(("Infrastructure: " + _D(ln[-1]), draw_infra_card(c, x, y, ln, I, ns)))
    if k: c.showPage()
    c.save()
    # (Settlement cards, settlement_card(), Nov 29 2026: replaced by the Settlements mat in player_mat.py; kept, not printed)
    print("track cards ->", out, f"({CW / MM:.0f} x {CH / MM:.0f} mm, {len(spots)} per sheet)",
          " | ".join(f"{_D(m)} {f:.1f}pt" for m, f in sizes))


if __name__ == "__main__":
    args = sys.argv[1:]
    data = os.path.join(H.HERE, "..", ce_paths.DATA_FILE)
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
    if "--tarot" in args:
        args.remove("--tarot"); args += ["--size", "70x120"]
    if "--size" in args:
        i = args.index("--size"); CW, CH = (float(v) * MM for v in args[i + 1].lower().split("x")); del args[i:i + 2]
    out = args[0] if args else os.path.join("cards", "track_cards_mock.pdf")
    names = args[1:] or SAMPLE
    if names == ["--all"]:   # every pool card (the Hamlet-only Monument is the Hamlet card), by unlock Domain then name
        _ns, _R, _ = load(data)
        _N = _ns.get("NODES", {})
        DOM = ["Industry", "Prowess", "Cunning", "Piety", ""]
        ms = [n for n in _R if _R[n].get("monument") and not _N.get(n, {}).get("hamlet_only")]
        names = sorted(ms, key=lambda n: (DOM.index(H.domain_of(_R[n].get("unlock_raw"))) if H.domain_of(_R[n].get("unlock_raw")) in DOM else 4, _D(n)))
    d = os.path.dirname(out)
    if d and not os.path.exists(d): os.makedirs(d, exist_ok=True)
    build(out, data, names)
