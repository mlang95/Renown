#!/usr/bin/env python3
"""teaching_guide.py - the Teaching Guide (Word), from ../TEACHING_GUIDE.md. Same markers as the rulebook, plus {{TEACH:x}} for what is worked out here:
the first Year's example (teach_year.py), the length of a first game and the Cultures to hand out.
Usage:  python teaching_guide.py out.docx
"""
import os, re, sys, tempfile
import renown_data as rd, teach_year, md_to_docx
D = rd.display_text; E = rd.ERAS
era = "Eminence"; years = E[era]["year"]; per = rd.GAME_TURN_LIMIT // rd.GAME_YEARS
one = [k for k, c in rd.CULTURES.items() if len(c["domains"]) == 1]
assert len(one) == 4 and rd.AGES["Age of Plenty"]["rising"] == "Industry"
war = re.search(r"Influence -(\d+)", rd.GLOSSARY["At War"]).group(1)
T = {"years": str(years), "turns": str(years * per), "era": D(era), "era2": D("Ascension"), "cultures": ", ".join(one[:-1]) + " and " + one[-1], "war": war,
     "sovereign": rd.renown_name("Sovereign Standing"), "monument": rd.renown_name("Monument"), **{f"turn{i + 1}": t for i, t in enumerate(teach_year.TEXT)}}


def text():
    t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "TEACHING_GUIDE.md"), encoding="utf-8").read()
    return re.sub(r"\{\{TEACH:(\w+)\}\}", lambda m: T[m.group(1)], t)


if __name__ == "__main__":
    out = sys.argv[1]; tmp = os.path.join(tempfile.mkdtemp(prefix="teach_"), "guide.md"); open(tmp, "w", encoding="utf-8").write(text())
    md_to_docx.WIDE_GFM = True; md_to_docx.FULL_PAGE_CHAPTERS = {"Teach in This Order"}; print("wrote " + md_to_docx.render(tmp, out, False, False, "Teaching Guide"))
