#!/usr/bin/env python3
"""rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids
(bandit_card.py, table_aids.py), so a reference sheet prints the rules' own words instead of a hand-typed copy.

The text is resolved the same way the wiki resolves it: {{IF}} branches picked by the data flags
(rule_numbers.conditionals), then {{VAL}} / {{TERM}} / {{DEF}} / {{IDX}} / {{RULE}} / {{SEE}} and the display
layer (wiki_markers.preprocess_inline). Markdown emphasis is stripped to plain text.

    section("Empire Phase")      -> list of the section's lines (to the next heading of the same or a higher level)
    steps("Empire Phase")        -> [(title, body), ...] from its "1. **Title** — body" items
    paragraph("The Turn", "Battles")  -> the paragraph that starts with **Battles**
"""
import os, re, functools

HERE = os.path.dirname(os.path.abspath(__file__))
RULES = os.path.join(HERE, "..", "RULES_push_simple.md")

HEAD_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
STEP_RE = re.compile(r"^\s*(\d+(?:\.\d+)?)\.\s+\*\*(.+?)\*\*\s*(?:[—\-:]\s*)?(.*)$")
BLOCK_RE = re.compile(r"^\s*\{\{(TABLE|ACTIONS|LIST|COLS|GLOSSARY|TOC|INDEX|FIG)(?::[^}]*)?\}\}\s*$")


def plain(s):
    """Markdown emphasis -> plain text."""
    s = re.sub(r"\*\*\*(.+?)\*\*\*", r"\1", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"\1", s)
    s = re.sub(r"`(.+?)`", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


@functools.lru_cache(maxsize=1)
def _lines():
    import rule_numbers as rn
    import wiki_markers as wm
    txt = rn.conditionals(open(RULES, encoding="utf-8").read())
    return wm.preprocess_inline(txt).split("\n")


def _display(s):
    """The display-layer name of a canonical rules term ("Envoy Phase" prints "Court Phase"); unchanged when none."""
    try:
        import renown_data as rd
        return rd.display_text(s) if hasattr(rd, "display_text") else s
    except Exception:
        return s


def section(title, own=False):
    """Lines under the first heading named `title` (exact, case-insensitive), up to the next heading at its level or
    higher (own=True: up to the next heading of any level, i.e. the section's own text without its subsections)."""
    lines, out, lvl = _lines(), None, None
    names = {title.lower(), _display(title).lower()}   # headings come through the display layer (Envoy Phase -> Court Phase)
    for ln in lines:
        m = HEAD_RE.match(ln)
        if m:
            if out is not None and (own or len(m.group(1)) <= lvl):
                break
            if out is None and plain(m.group(2)).lower() in names:
                out, lvl = [], len(m.group(1))
                continue
        if out is not None and not BLOCK_RE.match(ln):
            out.append(ln)
    if out is None:
        raise KeyError(f"rules_extract: no heading '{title}' in {RULES}")
    return out


def steps(title, own=True):
    """[(title, body)] for the numbered **bold-led** items in a section (sub-steps like 6.1 are kept, in order)."""
    out = []
    for ln in section(title, own):
        m = STEP_RE.match(ln)
        if m:
            out.append((plain(m.group(2)).rstrip(" —-:"), plain(m.group(3))))
    return out


def items(title, own=True):
    """Every bulleted / numbered item in a section as plain text (for checklists)."""
    out = []
    for ln in section(title, own):
        m = re.match(r"^\s*(?:[-*]|\d+\.)\s+(.*)$", ln)
        if m:
            out.append(plain(m.group(1)))
    return out


def paragraph(title, lead):
    """The paragraph in a section that starts with **lead**."""
    for ln in section(title, True):
        if ln.lstrip().startswith(f"**{lead}") or ln.lstrip().startswith(f"**{_display(lead)}"):
            return plain(ln)
    raise KeyError(f"rules_extract: no '**{lead}' paragraph under '{title}'")


def first_sentence(s):
    m = re.match(r"(.+?[.;])(\s|$)", s)
    return m.group(1) if m else s


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    for t in sys.argv[1:] or ["The Turn", "Empire Phase", "Envoy Phase", "Rest Phase"]:
        print(f"== {t}")
        for a, b in steps(t):
            print(f"  [{a}] {b[:140]}")
