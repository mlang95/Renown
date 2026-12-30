#!/usr/bin/env python3
"""combat_sheet.py - the combat aid: one Letter sheet, printed double-sided, one for each two players.

  front  a Battle from start to end: what begins it, the Skirmish step by step (rd.SKIRMISH_CUES), Morale, the Tactic Matrix
  back   every weapon, shield and armor, the terrain and the combat keywords

Step names are checked against the rulebook, every number against its step; tables are the rulebook's own (docx_tables).
Usage:  python combat_sheet.py [out.pdf]
"""
import os, re, sys
import renown_data as rd
import rules_extract as RX
from aid_kit import *
from aid_kit import h as H1


def plain_ref(t):
    """A rule's text without its "(see …)" pointers."""
    return re.sub(r"\s*\(see [^)]*\)", "", t)


def front(c):
    check_cues(rd.SKIRMISH_CUES, "The Skirmish Steps")
    top = head(c, "Battle", "a Battle is a series of Skirmishes")
    cap = lambda s: s[:1].upper() + s[1:]
    L = [H1("When a Battle begins"), p(plain_ref(RX.paragraph("The Turn", "Battles")).replace("Battles", "**Battles**", 1)),
         steps([(a, cap(plain_ref(b))) for a, b in RX.steps("Beginning a Battle")]),
         H1("Each Skirmish"), steps(list(rd.SKIRMISH_CUES.items()))]
    mor = [plain_ref(x) for x in RX.section("Morale", True) if x.strip()]; end = [x for x in RX.section("Ending a Battle", True) if x.strip() and not re.match(r"\s*\d+\.", x)]
    se = getattr(rd, "STANDING_EFFECTS", {}) or {}
    order = {d: i for i, d in enumerate(rd.COURT_SESSIONS)}; tier = ["Rising", "Established", "Sovereign"]
    sel = sorted(((d, t, e) if d in order else (t, d, e) for (d, t), e in se.items()), key=lambda x: (order[x[0]], tier.index(x[1])))
    hd, rows = rows_of("retinues")
    R = [H1("Retinues"), table(hd, [[f"**{r[0]}**"] + r[1:] for r in rows]),
         H1("Morale"), *[p(x) for x in mor],
         H1("The end of a Battle"), *[p(plain_ref(x)) for x in end], steps([(a, cap(plain_ref(b))) for a, b in RX.steps("Ending a Battle")]),
         H1("Your Standing in Battle"), bullets([f"**{t} {d}:** {str(e).rstrip('.')}" for d, t, e in sel])]
    hd, rows = rows_of("tactic_matrix")
    M_ = [H1("Tactic Matrix", "each cell is what your own side gains"), table(hd, [[f"**{r[0].strip('*')}**"] + r[1:] for r in rows], k=.9, cols=[1.05] + [1] * (len(hd) - 1))]
    print(f"  front {bands(c, [[(1.08, L), (1, R)], [(1, M_)]], top):.1f} pt")
    foot(c, "combat aid, front")


def keywords():
    want = [str(t) for cat, ts in rd.GLOSSARY_CATEGORIES if cat in ("Equipment Keywords", "Loadout Unlocks") for t in ts] + [str(rd.BLUNDER), str(rd.FATIGUE_TOKEN if str(rd.FATIGUE_TOKEN) in rd.GLOSSARY else "Fatigued"), "Fear", "Fear check", "Focused", "Unmodified roll", "Modified roll"]
    L = {rd.display_text(k): " ".join(str(rd.GLOSSARY[k]).split()) for k in dict.fromkeys(want) if k in rd.GLOSSARY}
    return [f"**{k}** {plain_ref(re.sub(r' See [A-Z][^.]*[.]$', '', v))}" for k, v in sorted(L.items(), key=lambda x: x[0].lower())]


def limits(hd, rows):
    """A weapon's own limits go under its table: as a column they are mostly dashes and push the page past its size (Dec 30 2026)."""
    if hd[-1] != "Notes": return hd, rows, []
    by = {}
    for r in rows:
        if r[-1].strip() not in ("", "\u2014"): by.setdefault(r[-1], []).append(r[0].strip("*"))
    return hd[:-1], [r[:-1] for r in rows], [lines([f"**{', '.join(n)}:** {t}" for t, n in by.items()])] if by else []


def back(c):
    top = head(c, "Gear, terrain and keywords")
    bold = lambda R: [[f"**{r[0].strip('*')}**"] + r[1:] for r in R]
    hw, rw = rows_of("weapons"); hr, rr = rows_of("ranged"); hs, rs = rows_of("shields"); ha, ra = rows_of("armor"); ht, rt = rows_of("terrain")
    hw, rw, nw = limits(hw, rw); hr, rr, nr = limits(hr, rr)
    rs = [r for r in rs if r[0].strip("*") != "None"]; i = len(ht) - 1                    # terrain: what it does in a Battle
    wl = [H1("Melee weapons"), table(hw, bold(rw)), *nw]; wr = [H1("Ranged weapons"), table(hr, bold(rr)), *nr, H1("Shields"), table(hs, bold(rs)), H1("Armor"), table(ha, bold(ra))]
    ter = [H1("Terrain in a Battle"), table(["Terrain", "Effect"], [[f"**{r[0]}**", r[i] if r[i] not in ("", "\u2014") else r[1]] for r in rt if r[i] not in ("", "\u2014") or "Strained" in r[1]])]   # the Barrens strain a Force on the way in: said here too
    # the keywords in three columns of about equal length
    KW = keywords(); size_ = lambda x: len(x) + 26; tot = sum(map(size_, KW)); cols, acc = [[]], 0
    for x in KW:
        if acc > tot * len(cols) / 3 and len(cols) < 3: cols.append([])
        cols[-1].append(x); acc += size_(x)
    print(f"  back {bands(c, [[(1.14, wl), (1, wr)], [(1, ter)], [(1, [H1('Keywords')])], [(1, [lines(q, .96)]) for q in cols]], top, colgap=14):.1f} pt")
    foot(c, "combat aid, back")


def build(out):
    c = book(out, "combat aid"); front(c); c.showPage(); back(c); c.showPage(); c.save(); print("wrote", out)


if __name__ == "__main__": build(sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "combat_sheet.pdf"))
