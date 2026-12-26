#!/usr/bin/env python3
"""culture_sheet.py - the Cultures: who each one is, what it builds and what it needs for that (Letter pages, five to a page).

The text is the lore's own profile (worldbuilding/renown_worldlore.py CULTURES profile_summary); Monuments, their one-line summaries and the Standings
they need come from renown_data.
Usage:  python culture_sheet.py [out.pdf]
"""
import importlib.util, os, re, sys
from aid_kit import *
from aid_kit import h as H1

_s = importlib.util.spec_from_file_location("worldlore", os.path.join(HERE, "..", "worldbuilding", "renown_worldlore.py")); LORE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LORE)
DCOL = {"Prowess": "#9E2B25", "Cunning": "#3b3b46", "Piety": "#7d5e0c", "Industry": "#2f5f94"}
TIER = ["Untested", "Rising", "Established", "Sovereign"]
PER = 5


def standings(ms):
    """The Standing each Domain needs for all of a culture's Monuments, highest first."""
    need = {}
    for m in ms:
        for t, d in re.findall(r"(Rising|Established|Sovereign) (Prowess|Cunning|Piety|Industry)", str(rd.NODES[m].get("domain_unlock") or rd.NODES[m].get("unlock") or "")):
            if TIER.index(t) > TIER.index(need.get(d, "Untested")): need[d] = t
    return sorted(need.items(), key=lambda x: -TIER.index(x[1]))


class Box(Flowable):
    """One culture: its name and needs on a coloured panel, its profile, its Monuments."""
    def __init__(s, n, w, h_, fs): super().__init__(); s.n, s.width, s.height, s.fs = n, w, h_, fs
    def wrap(s, aw, ah): return s.width, s.height
    def draw(s):
        c, w, h_, fs = s.canv, s.width, s.height, s.fs; cu = rd.CULTURES[s.n]; ds = cu["domains"]; lw = 118; W_ = HexColor("#ffffff")
        c.setFillColor(PAPER); c.setStrokeColor(LINE); c.setLineWidth(.8); c.rect(0, 0, w, h_, stroke=1, fill=1)
        for i, d in enumerate(ds): c.setFillColor(HexColor(DCOL[d])); c.rect(0, h_ - h_ * (i + 1) / len(ds), lw, h_ / len(ds) + .3, stroke=0, fill=1)
        c.setFillColor(W_); f = 15
        while c.stringWidth(s.n, "EBG-B", f) > lw - 14: f -= .25
        c.setFont("EBG-B", f); c.drawString(8, h_ - 18, s.n); y = h_ - 30
        c.setFont("EBG-I", 9)
        for ln in _split(c, rd.archetype_text(cu.get("archetype")), "EBG-I", 9, lw - 14): c.drawString(8, y, ln); y -= 10.5
        y = 8 + 11 * (len(standings(cu["monuments"])) - 1); c.setFont("EBG-B", 9)
        for d, t in standings(cu["monuments"]): c.drawString(8, y, f"{t} {d}"); y -= 11
        fl = body(s.n, fs, w - lw - 20); y = h_ - 5
        for q in fl: _, k = q.wrap(w - lw - 20, 1e4); y -= k; q.drawOn(c, lw + 10, y); y -= q.getSpaceAfter()


def _split(c, t, f, fs, w):
    out, cur = [], ""
    for x in t.split():
        if cur and c.stringWidth(cur + " " + x, f, fs) > w: out.append(cur); cur = x
        else: cur = (cur + " " + x).strip()
    return out + [cur]


def body(n, fs, w):
    cu = rd.CULTURES[n]; t = " ".join(LORE.CULTURES[n]["profile_summary"].split())
    return [f for b in (p(t), lines([f"**{m}:** {rd.MONUMENT_SUMMARY.get(m, '')}" for m in cu["monuments"]])) for f in b(fs, w)]


def build(out):
    L = list(rd.CULTURES); c = book(out, "Cultures"); w = W - 2 * M; room = H - 2 * M - 26; h_ = (room - 6 * (PER - 1)) / PER; fs = 11
    tall = lambda n, z: sum(q.wrap(w - 138, 1e4)[1] + q.getSpaceAfter() for q in body(n, z, w - 138))
    while max(tall(n, fs) for n in L) > h_ - 9: fs -= .1
    for i in range(0, len(L), PER):
        y = head(c, "Cultures", "What each builds, and the Standings that takes") - 2
        for n in L[i:i + PER]: Box(n, w, h_, fs).drawOn(c, M, y - h_); y -= h_ + 6
        foot(c, "Cultures"); c.showPage()
    c.save(); print(f"wrote {out}  {len(L)} cultures at {fs:.1f} pt")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "cultures.pdf")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True); build(out)
