#!/usr/bin/env python
# track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card, tarot size (70 x 120 mm), one card per Monument showing
# every Holding on the routes that lead to it. A cube on the card marks the highest Holding built in that Ward (a Ward
# never branches: each Holding carries at most one descendant in its Ward), so the card replaces the stacked tiles.
# Rows run from the starting Holdings (bottom) up to the Monument (top); a row with several boxes is a choice of route.
# Each box: name, Build cost / time / Upkeep, unlock, effect, and a cube square. Routes come from the board's Holding
# tree edges (gen_settlement_board.tree_payload), Hamlet-only Monuments keep their Hamlet routes (monument_tracks_sheet).
# Usage:  python track_cards.py [out.pdf] [--all | Monument ...] [--data ../renown_data_d10.py]   (default: a sample of six)
import os, sys
import holding_tree_sheet as H
from holding_tree_sheet import _D
import monument_tracks_sheet as MT
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor, Color

MM = 72 / 25.4
CW, CH = 70 * MM, 120 * MM          # tarot
PAD = 7
WHITE = Color(1, 1, 1)
BOXBG = HexColor("#f4f0e6"); SHAREBG = HexColor("#e4ddcc"); RED = HexColor("#9E2B25"); LINEC = HexColor("#b9b09c"); NATC = HexColor("#4f7a3a")
HAMLET_COPIES = 2   # Manor House / Hamlet card copies (designer, Nov 29 2026: Hamlets are near-required)
SAMPLE = ["Court Armoury", "Ballistarium", "Marshal Tiltyard", "Polish House", "Whispering Undercroft", "Studium Generale"]   # Manor House: the Hamlet card


def load(data):
    ns = H.G.load(data)
    H.G_NS = ns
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


def draw_card(c, x0, y0, m, R, par, NODES, feeds=None, title=None, foot=None):
    feeds = feeds or {}
    r = R[m]
    dom = H.domain_of(r.get("unlock_raw"))
    col = HexColor(H.DC.get(dom, H.EC))
    paths = routes(m, R, par, NODES)
    rows, up = rows_of(paths)
    # frame
    c.setFillColor(H.PAPER); c.setStrokeColor(col); c.setLineWidth(1.4)
    c.roundRect(x0, y0, CW, CH, 8, stroke=1, fill=1)
    w = CW - 2 * PAD

    # header: Monument (the top row) - name, unlock, cost, effect
    fsH = 7.2
    eff = H.wrap(c, r.get("combo") or "", H.SERIF, fsH, w - 12)
    un = r.get("unlock_raw") or ""
    costs = f"Build {r.get('build_cost'):,} · {r.get('build_time')}t · Upkeep {r.get('upkeep'):,}"
    sub = (un + " · " if un.strip() not in ("", "-") else "") + costs
    subs = [sub] if c.stringWidth(sub, H.SERIF_I, 6.4) <= w - 26 else [un, costs]   # long unlock: costs on their own line
    hh = 15 + 9 * len(subs) + len(eff) * fsH * 1.18 + 6
    top = y0 + CH - PAD
    c.setFillColor(col); c.roundRect(x0 + PAD, top - hh, w, hh, 4, stroke=0, fill=1)
    c.setFillColor(WHITE); c.setFont(H.SERIF_B, 10.5); c.drawString(x0 + PAD + 6, top - 13, title or _D(m))
    c.setFont(H.SERIF_I, 6.4)
    for i, s in enumerate(subs):
        c.drawString(x0 + PAD + 6, top - 22 - i * 8, s)
    _cube(c, x0 + PAD + w - 14, top - 16, WHITE)
    c.setFillColor(WHITE); c.setFont(H.SERIF, fsH); yy = top - 22 - 8 * (len(subs) - 1) - fsH * 1.2
    for ln in eff:
        c.drawString(x0 + PAD + 6, yy, ln); yy -= fsH * 1.18
    body_top = top - hh - 6
    body_bot = y0 + PAD + 9

    hold = rows[1:]                         # Holdings, nearest the Monument first
    gap = 5

    def box_text(n, bw, fs):
        if bw < 52: fs -= 1.2       # 4+ boxes in a row
        rr = R[n]
        name = H.wrap(c, _D(n), H.SERIF_B, fs + 0.6, bw - (6 if bw < 52 else 15))
        meta = f"{rr.get('build_cost'):,} · {rr.get('build_time')}t" + (f" · Up {rr.get('upkeep'):,}" if rr.get("upkeep") else "")
        terr = rr.get("terrain") or []
        if terr and not par.get(n):
            meta += " · " + "/".join(terr)
        meta_l = H.wrap(c, meta, H.SERIF_I, fs - 1.2, bw - 6)
        u = rr.get("unlock_raw") or ""
        u_l = H.wrap(c, u, H.SERIF_I, fs - 1.2, bw - 6) if u.strip() not in ("", "-") else []
        e_l = H.wrap(c, rr.get("combo") or "", H.SERIF, fs, bw - 6)
        h = len(name) * (fs + 0.6) * 1.12 + (len(meta_l) + len(u_l)) * (fs - 1.2) * 1.12 + len(e_l) * fs * 1.12 + 6
        return name, meta_l, u_l, e_l, h

    def row_h(row, fs):
        bw = (w - gap * (len(row) - 1)) / len(row)
        return max(box_text(n, bw, fs)[-1] for n in row)

    avail = body_top - body_bot - gap * (len(hold) - 1)
    fs = 7.0
    while fs > 4.6 and sum(row_h(rw, fs) for rw in hold) > avail:
        fs -= 0.1
    extra = max(0, (avail - sum(row_h(rw, fs) for rw in hold)) / max(1, len(hold)))
    extra = min(extra, 10)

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
    shared = {n for n, *_ in boxes if len(feeds.get(n, ())) > 1}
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
        name, meta_l, u_l, e_l, _ = box_text(n, bw, fs)
        fs_b = fs - 1.2 if bw < 52 else fs
        _cube(c, bx + bw - 11, (by + 3) if bw < 52 else (by + bh - 11), LINEC)
        f = fs_b
        yy = by + bh - 3 - (f + 0.6)
        c.setFillColor(H.INK); c.setFont(H.SERIF_B, f + 0.6)
        for ln in name:
            c.drawString(bx + 3, yy, ln); yy -= (f + 0.6) * 1.12
        c.setFillColor(H.MUTE); c.setFont(H.SERIF_I, f - 1.2)
        for ln in meta_l:
            c.drawString(bx + 3, yy, ln); yy -= (f - 1.2) * 1.12
        c.setFillColor(H.UNLOCK)
        for ln in u_l:
            c.drawString(bx + 3, yy, ln); yy -= (f - 1.2) * 1.12
        c.setFillColor(H.META); c.setFont(H.SERIF, f)
        for ln in e_l:
            c.drawString(bx + 3, yy, ln); yy -= f * 1.12
        if n in shared:
            k = len(feeds[n]) - 1
            c.setFillColor(H.MUTE); c.setFont(H.SERIF_I, 5.2)
            c.drawRightString(bx + bw - 3, by + 2.5, f"+{k} track" + ("s" if k > 1 else ""))
    if shared:
        ys = max(by + bh for n, bx, by, bw, bh in boxes if n in shared)
        yl = ys + gap / 2
        c.setStrokeColor(RED); c.setLineWidth(0.7); c.setDash(2.5, 1.8)
        c.line(x0 + PAD - 3, yl, x0 + CW - PAD + 3, yl); c.setDash()
        lab = "branches here"
        c.setFont(H.SERIF_I, 5.6); tw = c.stringWidth(lab, H.SERIF_I, 5.6)
        c.setFillColor(H.PAPER); c.rect(x0 + CW - PAD - tw - 8, yl - 3, tw + 6, 6.5, stroke=0, fill=1)
        c.setFillColor(RED); c.drawString(x0 + CW - PAD - tw - 5, yl - 1.8, lab)
    # footer: what the card is
    c.setFont(H.SERIF_I, 5.6); c.setFillColor(H.MUTE)
    bits = (["Natural: green edge"] if any(R[n].get("natural") for n, *_ in boxes) else []) + (["shaded: shared"] if shared else [])
    c.drawString(x0 + PAD, y0 + PAD - 1, foot or ((dom or "Other") + " track · cube = highest built" + (" · " + " · ".join(bits) if bits else "")))
    return fs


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
    bh = (body_top - body_bot - gap * (len(ln) - 1)) / len(ln)
    fs = 7.6
    for j, n in enumerate(reversed(ln)):      # highest tier at the top
        v = I[n]
        by = body_top - (j + 1) * bh - j * gap
        tc = HexColor(INFRA_COL.get(v.get("tier"), "#6b6257"))
        c.setFillColor(BOXBG); c.setStrokeColor(tc); c.setLineWidth(0.9)
        c.roundRect(x0 + PAD, by, w, bh, 3, stroke=1, fill=1)
        c.setFillColor(tc); c.rect(x0 + PAD, by, 3, bh, stroke=0, fill=1)
        if j < len(ln) - 1:
            c.setStrokeColor(LINEC); c.setLineWidth(0.8); c.line(x0 + CW / 2, by, x0 + CW / 2, by - gap)
        _cube(c, x0 + PAD + w - 11, by + bh - 11, LINEC)
        yy = by + bh - 3 - (fs + 0.8)
        c.setFillColor(H.INK); c.setFont(H.SERIF_B, fs + 0.8); c.drawString(x0 + PAD + 7, yy, _D(n)); yy -= (fs + 0.8) * 1.15
        up = v.get("upkeep") or 0
        meta = f"{v.get('tier')} · {cost.get(v.get('tier'), 0):,} · {v.get('build_time')}t" + (f" · Upkeep {up:,}" if up else "")
        c.setFillColor(H.MUTE); c.setFont(H.SERIF_I, fs - 1.2); c.drawString(x0 + PAD + 7, yy, meta); yy -= (fs - 1.2) * 1.2
        c.setFillColor(H.META); c.setFont(H.SERIF, fs)
        for t in H.wrap(c, v.get("empire_bonus") or "", H.SERIF, fs, w - 12):
            c.drawString(x0 + PAD + 7, yy, t); yy -= fs * 1.15
    c.setFont(H.SERIF_I, 5.6); c.setFillColor(H.MUTE)
    c.drawString(x0 + PAD, y0 + PAD - 1, "Infrastructure line · each adds to those below · cube = highest built")


SFRAME = HexColor("#8a8072"); STIER_COL = {0: "#7a705f", 1: "#6b7a4a", 2: "#5a6e58", 3: "#4f6276", 4: "#6a4f76"}   # as player_mat


def settlement_card(c, x0, y0, S, tiers=("Village", "Town", "City")):
    """A Settlement card, tarot size like the track cards: its tiers bottom (Village) to top, a cube on the current tier.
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
        rows = [("Tax", f"{d['tax_income']:,}"), ("Muster", d["muster_limit"]), ("Reach", d["reach"]),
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
    pw, ph = letter
    c = canvas.Canvas(out, pagesize=letter)
    c.setTitle("Renown — Monument track cards")
    gx = (pw - 3 * CW) / 4; gy = (ph - 2 * CH) / 3
    sizes = []
    for i, m in enumerate(names):
        k = i % 6
        if i and k == 0:
            c.showPage()
        x = gx + (k % 3) * (CW + gx); y = ph - gy - CH - (k // 3) * (CH + gy)
        sizes.append((m, draw_card(c, x, y, m, R, par, NODES, feeds)))
    c.showPage()
    # each player's Hamlet card (kept out of the pool): the Hamlet-only Monument's routes, a cube per Hamlet Ward
    ham_m = [n for n in R if R[n].get("monument") and NODES.get(n, {}).get("hamlet_only")]
    k0 = 0
    for hm in ham_m:
        wards = ns.get("SETTLEMENTS", {}).get("Hamlet", {}).get("wards", 3)
        for _ in range(HAMLET_COPIES):
            x = gx + (k0 % 3) * (CW + gx); y = ph - gy - CH - (k0 // 3) * (CH + gy)
            draw_card(c, x, y, hm, R, par, NODES, {}, title="Hamlet · " + _D(hm),
                      foot=f"Hamlet card · {wards} Wards: one cube each, on the highest built in that Ward")
            k0 += 1
    # Infrastructure line cards: a set of four per player, on their own page (same 3-across grid)
    I, lines = infra_lines(ns)
    for k, ln in enumerate(lines, k0):
        x = gx + (k % 3) * (CW + gx); y = ph - gy - CH - (k // 3) * (CH + gy)
        draw_infra_card(c, x, y, ln, I, ns)
    c.showPage(); c.save()
    # (Settlement cards, settlement_card(), Nov 29 2026: replaced by the Settlements mat in player_mat.py; kept, not printed)
    print("track cards ->", out, " ".join(f"{_D(m)} {f:.1f}pt" for m, f in sizes))


if __name__ == "__main__":
    args = sys.argv[1:]
    data = os.path.join(H.HERE, "..", "renown_data_d10.py")
    if "--data" in args:
        i = args.index("--data"); data = args[i + 1]; del args[i:i + 2]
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
