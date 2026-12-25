#!/usr/bin/env python
# stack_cards.py - MOCK-UP (Dec 22 2026): one poker-size card (63 x 88 mm) per Holding, made to be stacked in a Ward: each new
# Holding is laid over the one below, STRIP lower, so the strip of every covered card stays in view.
#   strip (always seen): name on its Domain's colour; stat line; when its effects matter (tags); four Season boxes (Gold, Extort,
#                        Upkeep, Supply), in the same columns on every card, so a stack can be totalled downwards
#   body (covered once built onto): effect text, Standings needed, Build cost, Build Timer, Mastery Chain
# Every part of a Holding's effect is sorted by rule (split_effect): a plain number is a stat, a Season's income goes in its
# box, and the rest is text with a tag (moment()).
# Usage:  python stack_cards.py [out.pdf] [--stack] [--report] [--data ../renown_data_d10.py] [Holding ...]
#   --stack: a second page showing the chains stacked;  --report: how every Holding's text is sorted (no PDF)
import os, re, sys
import ce_paths
import track_cards as T
import card_icons as CI
from holding_tree_sheet import _D
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor

H, MM = T.H, 72 / 25.4
CW, CH = 63 * MM, 88 * MM
STRIP = 18 * MM
NAME_H, STAT_H = 15.0, 14.0
SEA_H = STRIP - NAME_H - STAT_H
PAD = 6
FS, FS_MIN = 10.0, 7.0
INK = HexColor("#2b2620")
SEAS = ("Spring", "Summer", "Fall", "Winter")
CHAINS = (("Exalted Basilica", 5), ("Port Authority", 4))     # (Monument, cards from the top of its chain); 4 = without the Natural Holding, which sits in the Hamlet

STAT = r"(Craft|Influence|Faith|Doubt|Reach|Speed|Endurance|Build Timer|Siege Timer|Repair Timer)"
NUM = r"([+\-\u2212]\d[\d,]*)"
# text -> the moment it matters: first match wins
MOMENTS = [
    ("Battle", r"\(\d+, \d+\)|\(Save \d|\bSave \+|Pierce|Exposed|Shielded|Parry|Riposte|Recover|Heal\b|Deadly|Cleave|Gusseted|Proof \d|Riveted|Ward \d|"
               r"Serrated|Poison|Steady|Reinforce|After Spoils of War|Enduring|toward Panic|Drilled|Strike \+\d|\bAP [-\u2212]\d|Unstoppable|Fear|Skirmish|Seize the Initiative|\binitiative\b|"
               r"Fatigue|Mounting Panic"),
    ("Muster", r"for Muster|May Muster"),
    ("Siege", r"Siege|Raze|Convert"),
    ("Court", r"Intrigue Phase|Court Phase|Tally Phase|Oppose|Support|votes?\b|Max Influence|Authority|(Envoy|Edict)s?\b"),
    ("{} action", r"(Piety|Cunning|Prowess|Diplomacy|Industry) [Aa]ctions?"),
    ("Each turn", r"Empire Phase"),
    ("Force", r"\bArm(y|ies)\b|\bForces?\b|Blocked|Strained"),
    ("Trade", r"Trade|Treaty|Sea Lanes|Corsair Fleet"),
    ("Extort", r"Extort|Recoup"),
    ("Doubt", r"Doubt|Public Order|Wavering|Living Saints"),
    ("Faith", r"Faith"),
]


def moment(t):
    m = re.match(r"In (" + "|".join(SEAS) + r")\b", t)
    if m: return m.group(1)
    for tag, rx in MOMENTS:
        m = re.search(rx, t)
        if m: return tag.format(m.group(1)) if "{}" in tag else tag
    return "Always"


def split_effect(rr):
    """(stats, {Season: [box line, ...]}, [(text, tag), ...]); a box line is a token list for card_icons.pdf_layout."""
    stats, box, txt, prev = [], {s: [] for s in SEAS}, [], None
    up = rr.get("upkeep")
    if up: box["Winter"].append([("n", f"\u2212{up:,}", False)])
    num = lambda s: s[0].replace("-", "\u2212") + f"{int(s[1:].replace(',', '')):,}"
    for cl in [x.strip() for x in re.split(r";\s*", _D(rr.get("innate_raw") or "")) if x.strip()]:
        m = re.fullmatch(STAT + " " + NUM, cl)
        if m: stats.append(cl); continue
        m = re.fullmatch(r"(Upkeep|Supply) " + NUM, cl)
        if m: box["Winter"].append([("i", m.group(1).lower(), m.group(1)), ("n", num(m.group(2)), m.group(2)[0] != "+")]); continue
        m = re.fullmatch(r"(?:In (\w+): |(Every Season): )?Gold " + NUM + r"(?: per (Craft|Influence))?(?: in (\w+))?", cl)
        if m:
            sea = SEAS if m.group(2) else (m.group(1) or m.group(5),) if (m.group(1) or m.group(5)) else ("Summer", "Fall") if rr.get("natural") else ("Summer",)
            for s in sea:
                box[s].append([("n", num(m.group(3)), True)])
                if m.group(4): box[s].append([("t", "per"), ("t", " "), ("i", m.group(4).lower(), m.group(4))])
            continue
        m = re.fullmatch(r"(Faith|Speed) " + NUM + r" in (\w+)", cl)
        if m: box[m.group(3)].append([("n", num(m.group(2)), True), ("i", m.group(1).lower(), m.group(1))]); continue
        m = re.match(r"In (\w+): Extort ([\d,]+)(.*)", cl)
        if m:
            tail = m.group(3).strip()
            box[m.group(1)].append([("i", "extort", "Extort"), ("n", f"{int(m.group(2).replace(',', '')):,}", True)])
            if not tail: prev = m.group(1); continue
            box[m.group(1)].append([("t", "twice" if tail == "twice" else "each")])
            if tail == "twice": prev = m.group(1); continue
        if prev and txt and re.match(r"(?!gain )[a-z]", cl):      # "...; when they give Doubt, ..." carries the sentence on
            txt[-1] = (txt[-1][0] + "; " + cl, txt[-1][1]); continue
        prev = moment(cl); txt.append((cl, prev))
    return stats, box, txt


def tags_of(txt):
    out = []
    for _, t in txt:
        if t not in out: out.append(t)
    return out


def text_runs(t):
    """One effect as tokens; a sentence joined over "; " stays on one line (card_icons.runs would break it there)."""
    out = []
    for i, p in enumerate((t[:1].upper() + t[1:]).split("; ")): out += ([("t", "; ")] if i else []) + CI.runs(p)
    return out


def draw(c, x, y, n, R, par):
    rr = R[n]; stats, box, txt = split_effect(rr)
    dom = H.domain_of(rr.get("unlock_raw")); col = HexColor(H.DC.get(dom, H.EC)); band = HexColor(T.BAND_COL.get(dom, H.DC.get(dom, H.EC)))
    c.setFillColor(H.PAPER); c.rect(x, y, CW, CH, stroke=0, fill=1)
    top = y + CH
    # name
    c.setFillColor(band); c.rect(x, top - NAME_H, CW, NAME_H, stroke=0, fill=1)
    nf = 11.0
    while c.stringWidth(_D(n), H.SERIF_B, nf) > CW - 2 * PAD - (12 if rr.get("monument") else 0): nf -= .2
    c.setFillColor(HexColor("#ffffff")); c.setFont(H.SERIF_B, nf); c.drawString(x + PAD, top - NAME_H + 4.2, _D(n))
    if rr.get("monument"): CI.pdf_icon(c, "renown", x + CW - PAD - 10, top - NAME_H + 2.5, 10)
    # stat line: stats left, tags right
    yb = top - NAME_H - STAT_H
    if stats:
        lay = CI.pdf_layout(c, CI.runs("; ".join(stats), join_stats=True), 10, 10000, H.SERIF, H.SERIF_B)
        CI.pdf_draw(c, lay, x + PAD, yb + STAT_H - (STAT_H - CI.pdf_height(lay)) / 2, 10, H.SERIF, H.SERIF_B, INK)
        used = CI.pdf_line_width(lay) + 6
    else: used = 0
    tg, tf = tags_of(txt), 8.0
    tw = lambda f: sum(c.stringWidth(t, H.SERIF_B, f) + 7 for t in tg) + 3 * (len(tg) - 1)
    while tg and tw(tf) > CW - 2 * PAD - used and tf > 5.5: tf -= .1
    fit = not tg or tw(tf) <= CW - 2 * PAD - used
    tx = x + CW - PAD - (tw(tf) if tg else 0)
    for t in tg:
        w = c.stringWidth(t, H.SERIF_B, tf) + 7
        c.setFillColor(HexColor("#ffffff")); c.setStrokeColor(band); c.setLineWidth(.8); c.roundRect(tx, yb + 2.2, w, 10, 3, stroke=1, fill=1)
        c.setFillColor(INK); c.setFont(H.SERIF_B, tf); c.drawCentredString(tx + w / 2, yb + 7.2 - tf * .33, t); tx += w + 3
    # Season boxes
    bw, y0, over = CW / 4, yb - SEA_H, []
    c.setLineWidth(.6); c.setStrokeColor(T.COSTC)
    for i, s in enumerate(SEAS):
        bx = x + i * bw
        c.setFillColor(HexColor("#ffffff" if box[s] else "#ebe5d6")); c.rect(bx, y0, bw, SEA_H, stroke=1, fill=1)
        ih = 9.5
        if not box[s]: CI.pdf_icon(c, s.lower(), bx + (bw - ih) / 2, y0 + (SEA_H - ih) / 2, ih); continue
        CI.pdf_icon(c, s.lower(), bx + 1.2, y0 + SEA_H - ih - 1, ih)
        L, f = box[s], 9.5 if len(box[s]) == 1 else 8.4 if len(box[s]) == 2 else 6.6
        while True:
            lays = [CI.pdf_layout(c, l, f, 10000, H.SERIF, H.SERIF_B, ih=f * .98) for l in L]
            wmax, hs = max(CI.pdf_line_width(l) for l in lays), sum(CI.pdf_height(l) for l in lays)
            if (wmax <= bw - ih - 4 and hs <= SEA_H - 1) or f < 5: break
            f -= .1
        if f < 6: over.append(f"{s} {f:.1f}pt")
        yy = y0 + (SEA_H + hs) / 2
        for l in lays:
            CI.pdf_draw(c, l, bx + ih + 2 + (bw - ih - 3.5 - CI.pdf_line_width(l)) / 2, yy, f, H.SERIF, H.SERIF_B, INK); yy -= CI.pdf_height(l)
    # foot: what it takes to build it
    ps = par.get(n) or []; foot = y + 4
    chain = ("Builds from " + " or ".join(_D(p) for p in ps)) if ps else "Starts a chain" + (": " + ", ".join(rr["terrain"]) if rr.get("terrain") else "")
    fl = H.wrap(c, chain, H.SERIF_I, 8, CW - 2 * PAD)
    c.setFillColor(INK); c.setFont(H.SERIF_I, 8)
    for i, l in enumerate(reversed(fl)): c.drawString(x + PAD, foot + 1.5 + i * 9.2, l)
    foot += len(fl) * 9.2 + 3
    ut = (rr.get("unlock_raw") or "").strip()
    toks = CI.runs(ut.replace(" + ", " ")) if ut and ut != "-" else [("t", "No Standing")]
    lay = CI.pdf_layout(c, toks, 10, 10000, H.SERIF, H.SERIF_B)
    CI.pdf_draw(c, lay, x + PAD, foot + 12, 10, H.SERIF, H.SERIF_B, INK)
    lay = CI.pdf_layout(c, [("i", "gold", "Build cost"), ("t", f"{rr['build_cost']:,}"), ("t", "  "), ("i", "build_timer", "Build Timer"), ("t", str(rr["build_time"]))], 10, 10000, H.SERIF, H.SERIF_B)
    CI.pdf_draw(c, lay, x + CW - PAD - CI.pdf_line_width(lay), foot + 12, 10, H.SERIF, H.SERIF_B, INK)
    foot += 16
    c.setStrokeColor(col); c.setLineWidth(.8); c.line(x + PAD, foot, x + CW - PAD, foot)
    # effect text
    f, room = FS, y0 - foot - 8
    while txt:
        lays = [CI.pdf_layout(c, text_runs(t), f, CW - 2 * PAD, H.SERIF, H.SERIF_B) for t, _ in txt]
        if sum(CI.pdf_height(l) for l in lays) + 4 * (len(lays) - 1) <= room or f <= FS_MIN: break
        f -= .1
    yy = y0 - 5
    for l in (lays if txt else []): yy = CI.pdf_draw(c, l, x + PAD, yy, f, H.SERIF, H.SERIF_B, INK) - 4
    if txt and yy + 4 < foot: over.append("text runs over")
    if not fit: over.append("tags too wide")
    c.setStrokeColor(T.COSTC); c.setLineWidth(.6); c.rect(x, y, CW, CH, stroke=1, fill=0)
    return round(f, 1) if txt else None, round(tf, 1) if tg else None, over


def main(a):
    opt = lambda k: k in a and not a.remove(k)
    data = os.path.join("..", ce_paths.DATA_FILE)
    if "--data" in a: i = a.index("--data"); data = a[i + 1]; del a[i:i + 2]
    stack, rep = opt("--stack"), opt("--report")
    out = a.pop(0) if a and a[0].endswith(".pdf") else "../lab_out/short_outputs/stack_cards.pdf"
    ns, R, par = T.load(data); disp = {_D(k): k for k in R}
    chains = [T.routes(m, R, par, ns["NODES"])[0][-k:] for m, k in CHAINS]
    if rep:
        c = canvas.Canvas(os.devnull)
        for n in R:
            st, bx, tx = split_effect(R[n]); r = draw(c, 0, 0, n, R, par)
            print(_D(n), "|", ", ".join(st), "|", {s: ["".join(str(t[1]) for t in l) for l in b] for s, b in bx.items() if b}, "|", tx, "|", *r, sep=" ")
        return
    names = [disp.get(n, n) for n in a] or [n for ch in chains for n in ch]
    c = canvas.Canvas(out, pagesize=letter); W, HH = letter
    mx, my = (W - 3 * CW) / 2, (HH - 3 * CH) / 2
    for i, n in enumerate(names):
        if i and i % 9 == 0: c.showPage()
        print(_D(n), *draw(c, mx + i % 3 * CW, HH - my - (i % 9 // 3 + 1) * CH, n, R, par))
    if stack:
        c.showPage()
        for k, ch in enumerate(chains):
            for i, n in enumerate(ch): draw(c, W / 2 - CW - 20 + k * (CW + 40), HH - 40 - CH - i * STRIP, n, R, par)
    c.save(); print("wrote", os.path.abspath(out))


if __name__ == "__main__":
    main(sys.argv[1:])
