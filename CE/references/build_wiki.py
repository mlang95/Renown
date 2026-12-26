#!/usr/bin/env python3
"""build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data.

Structure:
  - index.html                : rules intro
  - rules-<section>.html       : one page per ## section of RULES.md
  - pursuits.html              : landing/index of all pursuit categories
  - type-<type>.html           : one page per pursuit TYPE (stat table)   [canonical home]
  - pursuits.html              : every Holding in one table, filtered by Domain, Standing and type
  - paths.html                 : build-path chains (text trees from builds_into)
  - glossary.html, factions.html
  - search across everything

Usage: python build_wiki.py [RULES.md] [out_dir]
"""
import sys, os, re, html, json
sys.path.insert(0, ".")
import renown_data as rd
INFRA_ON = getattr(rd,"INFRA_ON",True)
BANDITS_ON = getattr(rd,"BANDIT_OPTIONS",{}).get("bandits",True)
import wiki_markers as wm
_VERSION = str(getattr(rd, "VERSION", "")); _DRAFT_NOTE = str(getattr(rd, "DRAFT_NOTE", ""))

# ── world lore source: the hand-maintained world.txt book ─────────────────────
# The Lore section renders whatever is currently in world.txt (parsed by
# worldtxt.py), so editing world.txt updates the wiki. Set WORLD_TXT to point
# anywhere; otherwise these locations are searched (relative to the cwd, this
# script, and the RULES file), including a worldbuilding/ subfolder.
try:
    import worldtxt as _wt
except Exception as _e:
    _wt = None
    print(f"  [lore] worldtxt.py not importable ({_e}) -> Lore section skipped")
_SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
_RULES_DIR = os.path.dirname(os.path.abspath(sys.argv[1])) if len(sys.argv) > 1 else os.getcwd()
def _find_world_txt():
    env = os.environ.get("WORLD_TXT")
    if env:
        return env, [env]
    names = ["world.txt", os.path.join("worldbuilding", "world.txt")]
    bases = [os.getcwd(), _SCRIPT_DIR, _RULES_DIR,
             os.path.dirname(_SCRIPT_DIR), os.path.dirname(_RULES_DIR)]
    tried = []
    for base in bases:
        for nm in names:
            p = os.path.normpath(os.path.join(base, nm))
            if p not in tried:
                tried.append(p)
            if os.path.exists(p):
                return p, tried
    return None, tried

WORLD_TXT, _WT_TRIED = _find_world_txt() if _wt else (None, [])
WORLD_SECTIONS = []   # [(title, body_lines), ...] in file order
WORLD_CULTURES = []   # demonyms extracted from THE FIFTEEN
WORLD_PLACES = []     # [{name, owner, desc, kind}, ...] gazetteer entries
if _wt and WORLD_TXT and os.path.exists(WORLD_TXT):
    try:
        _wtext = open(WORLD_TXT, encoding="utf-8").read()
        WORLD_SECTIONS = _wt.parse_sections(_wtext)
        WORLD_CULTURES = _wt.extract_cultures(WORLD_SECTIONS)
        WORLD_PLACES = _wt.extract_places(WORLD_SECTIONS)
        print(f"  [lore] world.txt -> {WORLD_TXT}  "
              f"({len(WORLD_SECTIONS)} sections, {len(WORLD_CULTURES)} cultures)")
    except Exception as _e:
        print(f"  [lore] world.txt present but failed to parse: {_e}")
elif _wt:
    print("  [lore] world.txt NOT FOUND -> Lore section skipped. "
          "Set WORLD_TXT=<path> or place world.txt in one of:")
    for _p in _WT_TRIED:
        print(f"           {_p}")

# Map each world.txt section title (matched loosely) to a wiki page + nav label,
# in the book's reading order. Titles not listed here still render, appended in
# file order onto the hub-following pages.
_LORE_SECTION_MAP = [
    ("PREMISE",  "lore.html",          "Overview"),
    ("MAP",      "lore-map.html",      "The Map"),
    ("FIFTEEN",  "lore-cultures.html", "The Fifteen"),
    ("WORLD",    "lore-map.html",      "The Map"),   # merged into the Map page
    ("TIMELINE", "lore-ages.html",     "The Timeline"),
    ("DARKNESS", "lore-darkness.html", "Age of Darkness"),
]
def _lore_page_for(title):
    up = title.upper()
    for key, url, label in _LORE_SECTION_MAP:
        if key in up:
            return url, label
    return None, None

# Which Lore pages we'll emit, in reading order — decided up front from the
# sections present, so nav() (built before the pages emit) and the emission
# below stay in sync.
LORE_NAV = []
_seen_urls = set()
for _title, _ in WORLD_SECTIONS:
    _url, _label = _lore_page_for(_title)
    if _url and _url not in _seen_urls:
        LORE_NAV.append((_url, _label)); _seen_urls.add(_url)

SRC = sys.argv[1] if len(sys.argv) > 1 else "RULES.md"
OUTDIR = sys.argv[2] if len(sys.argv) > 2 else "wiki"
os.makedirs(OUTDIR, exist_ok=True)

# ── world map image (map7.png) ────────────────────────────────────────────────
# Discovered like world.txt (cwd, this script, the RULES file, their parents, and
# worldbuilding/ or Assets/ under each), copied into the output so it deploys with
# the wiki, and embedded on the Map lore page. Override with WORLD_MAP=<path>.
import shutil as _shutil
def _find_asset(fname, subdirs=("", "worldbuilding", "Assets", "assets", "img")):
    env = os.environ.get("WORLD_MAP")
    if env and os.path.exists(env):
        return env
    bases = [os.getcwd(), _SCRIPT_DIR, _RULES_DIR,
             os.path.dirname(_SCRIPT_DIR), os.path.dirname(_RULES_DIR)]
    for base in bases:
        for sub in subdirs:
            p = os.path.normpath(os.path.join(base, sub, fname))
            if os.path.exists(p):
                return p
    return None

MAP_IMG_SRC = _find_asset("map7.png")
MAP_IMG = None  # basename referenced from lore-map.html once copied
if MAP_IMG_SRC:
    try:
        MAP_IMG = os.path.basename(MAP_IMG_SRC)
        _shutil.copyfile(MAP_IMG_SRC, os.path.join(OUTDIR, MAP_IMG))
        print(f"  [lore] map image -> {MAP_IMG_SRC}")
    except Exception as _e:
        print(f"  [lore] map image found but copy failed: {_e}")
        MAP_IMG = None

TYPE_ORDER = rd.TYPE_ORDER
DOMAINS = ["Industry","Prowess","Cunning","Piety"]
TIERS = ["Rising","Established","Sovereign"]

def slug(s): return re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")
def dom_of(u):
    for d in DOMAINS:
        if d in (u or ""): return d
    return None
def tier_of(u):
    for t in ["Untested"]+TIERS:
        if t in (u or ""): return t
    return None

# ── linkable terms: pursuits link to their TYPE page (anchored), glossary to glossary ──
TERMS = {}
for name, d in rd.NODES.items():
    _u = f"type-{slug(d.get('type','other'))}.html"
    TERMS[name] = (_u, slug(name))
    _lbl = rd.display(name)
    if _lbl != name:
        TERMS.setdefault(_lbl, (_u, slug(name)))
# the board's glossary = GLOSSARY + MORALE_GLOSSARY (GLOSSARY wins); the wiki glossary matches it
GLOSS_ALL = {**getattr(rd, "MORALE_GLOSSARY", {}), **rd.GLOSSARY}
for term in GLOSS_ALL:
    TERMS.setdefault(term, ("glossary.html", slug(term)))
# Infrastructure / Wonders link to their row on the reference pages (registered before any page is rendered)
for _n in getattr(rd, "INFRASTRUCTURE", {}):
    TERMS.setdefault(_n, ("infrastructure-ref.html", slug(_n)))

def _register_lore_terms():
    # culture demonyms link to their entry on the Fifteen page
    for name in WORLD_CULTURES:
        TERMS.setdefault(name, ("lore-cultures.html", slug(name)))
    # every named place/sea now has a gazetteer row on the Map page
    for p in WORLD_PLACES:
        if p.get("name"):
            TERMS.setdefault(p["name"], ("lore-map.html", "geo-" + slug(p["name"])))

_register_lore_terms()

# Domain-standing effect names (e.g. "Grand Vizier", "Titan of Industry") -> domain board.
# Each DOMAIN_BOARD cell reads "Name: description"; register the Name part.
for _dom, _tiers in getattr(rd, "DOMAIN_BOARD", {}).items():
    if not isinstance(_tiers, dict):
        continue
    for _tier, _txt in _tiers.items():
        if _tier not in ("Rising", "Established", "Sovereign"):
            continue
        if isinstance(_txt, str) and ":" in _txt:
            _name = _txt.split(":", 1)[0].strip()
            if _name and len(_name) > 2:
                TERMS.setdefault(_name, ("domain-board-ref.html", None))

# Glossary keys written as patterns ("Bolstered X", "Prepared [Action] X", "Immune [keyword]", "[Domain] Authority +X") never
# appear verbatim in the text, so they never linked. Their stem links to the key's entry where the text fills the slot: a number
# (or X) after it for a value slot ("Bolstered 1", "Faith +2", "Speed -1"), a capitalised word for a [keyword] / [Action] slot
# ("Immune Local Unrest", "Prepared Raze 1"). A stem that is already a term of its own is left alone. (Dec 3 2026)
TERM_ALIAS, _ALIAS_LOOK = {}, {}
for _k in sorted(GLOSS_ALL, key=lambda k: k.startswith("[")):          # "Authority X" before "[Domain] Authority +X"
    _m = re.match(r"^(?:\[[^\]]+\]\s+)?(.+?)\s+(\[[^\]]+\]|[+\-−]?X)(?:\s|$)", _k)
    if not _m: continue
    _stem, _slot = _m.group(1).strip(), _m.group(2)
    if _stem in TERMS or _stem.lower() in {t.lower() for t in TERMS} or _stem in TERM_ALIAS: continue
    TERM_ALIAS[_stem] = _k
    TERMS[_stem] = ("glossary.html", slug(_k))
    _ALIAS_LOOK[_stem] = r"(?=\s+(?-i:[A-Z]))" if _slot.startswith("[") else r"(?=\s+(?:[+\-−]\s*)?(?:\d|X\b))"

# words that link to another entry ("Vassalize" -> Vassal): renown_data.GLOSSARY_POINTERS (Dec 18 2026)
for _w, _k in (getattr(rd, "GLOSSARY_POINTERS", {}) or {}).items():
    if _k in GLOSS_ALL: TERMS[_w] = ("glossary.html", slug(_k)); TERM_ALIAS[_w] = _k
TERM_LIST = sorted(TERMS, key=lambda t:-len(t))
TERM_RE = re.compile(r"\b(" + "|".join(re.escape(t) + _ALIAS_LOOK.get(t, "") for t in TERM_LIST) + r")\b", re.IGNORECASE)
# ── term links: once per section, never to the page / section being read, quiet, with a hover definition ──
# A term links at its first mention in each heading section (in a table: once per row); later mentions stay plain.
# Mentions that share a target or a singular (Settlement / Settlements) count as one. Headings are never linked.
# Plain, too: terms whose home is this page (HOME, from GLOSSARY_SEE), terms named by the page or section heading,
# and WIKI_NOLINK (everyday words that are glossary keys). Each link carries its definition's first sentence (data-def).
WIKI_NOLINK = {str(x).lower() for x in getattr(rd, "WIKI_NOLINK", ())}
# Equipment names that open with a glossary term ("Articulated Plate" opens with the keyword Articulated): the name stays
# whole and plain, so its first word doesn't read as a link to the keyword (Dec 18 2026)
_ITEM_NAMES = sorted({str(rd.display(n)).lower() for _d in ("WEAPONS", "RANGED", "ARMORS", "SHIELDS")
                      for n in (getattr(rd, _d, {}) or {}) if n and " " in str(rd.display(n))}, key=len, reverse=True)
HOME = {}            # term -> rule page that defines it (filled once the rules are split)
SECTION_LEAD = {}    # rule page url -> (section title, first sentence)
_LOWER = {"n": -1, "map": {}}
def _lower_map():
    if _LOWER["n"] != len(TERMS): _LOWER.update(n=len(TERMS), map={t.lower(): t for t in TERMS})
    return _LOWER["map"]
def _norm(t):                                     # one key per term family: Settlements -> settlement, Reach X -> reach
    t = re.sub(r"\s+x$", "", t.lower().strip())
    return t[:-1] if t.endswith("s") and not t.endswith("ss") else t
def _first_sentence(s):
    s = re.sub(r"\{\{[^}]*\}\}", "", str(s or "")); s = re.sub(r"\*\*|__|\*|`", "", s); s = " ".join(s.split())
    m = re.match(r"(.+?[.!?])(?:\s|$)", s)
    s = m.group(1) if m else s
    return getattr(rd, "display_text", lambda x: x)(s if len(s) <= 240 else s[:237].rstrip() + "…")
_DEF_CACHE = {}
def _term_def(key, url):
    """(first sentence, where it lives) for a term's hover card, or None."""
    ck = (key, url)
    if ck in _DEF_CACHE: return _DEF_CACHE[ck]
    d = None
    if url == "glossary.html" and TERM_ALIAS.get(key, key) in GLOSS_ALL: d = (GLOSS_ALL[TERM_ALIAS.get(key, key)], "Glossary")
    elif url.startswith("type-"):
        n = key if key in rd.NODES else next((x for x in rd.NODES if rd.display(x) == key), None)
        if n: d = (rd.NODES[n].get("innate") or "", "Holding")
    elif url == "infrastructure-ref.html" and key in getattr(rd, "INFRASTRUCTURE", {}): d = (rd.INFRASTRUCTURE[key].get("empire_bonus"), "Infrastructure")
    elif url == "domain-board-ref.html":
        for _tiers in getattr(rd, "DOMAIN_BOARD", {}).values():
            for _txt in (_tiers.values() if isinstance(_tiers, dict) else ()):
                if isinstance(_txt, str) and _txt.split(":", 1)[0].strip() == key: d = (_txt.split(":", 1)[1], "Domain Standing")
    elif url in SECTION_LEAD: d = (SECTION_LEAD[url][1], "Rules · " + SECTION_LEAD[url][0])
    out = (_first_sentence(d[0]), d[1]) if d and str(d[0] or "").strip() else None
    _DEF_CACHE[ck] = out
    return out
def _heading_names(matched, heads, whole=False):
    base = re.escape(_norm(matched))
    if whole:                                      # in a table: only a heading that IS the term ("Ranged" stays linked under "Ranged Weapons")
        return any(re.fullmatch(base + r"(?:s|es)?", h.lower().strip()) for h in heads if h)
    return any(re.search(r"\b" + base + r"(?:s|es)?\b", h.lower()) for h in heads if h)
def _autolink_text(text, current=None, current_anchor=None, ctx=None):
    # case-insensitive resolution: matched text may differ in case from the TERMS key
    lower_map = _lower_map()
    def repl(m):
        matched = m.group(1)
        key = lower_map.get(matched.lower())
        if key is None or key.lower() in WIKI_NOLINK:
            return matched
        _rest = m.string[m.start(1):m.start(1) + 40].lower()
        if any(_rest.startswith(nm) and len(nm) > len(matched) for nm in _ITEM_NAMES):
            return matched                                            # the opening word of an equipment name
        url, anchor = TERMS[key]
        # a true self-reference (same page AND same anchor, or same page with no anchor target) stays plain;
        # same-page jumps to another anchor are allowed (glossary entries pointing at each other)
        if url == current and (anchor is None or anchor == current_anchor):
            return matched
        href = url + (f"#{anchor}" if anchor else "")
        if ctx is not None:
            if HOME.get(key) == current or _heading_names(matched, (ctx.get("sec"), ctx.get("page")), whole=bool(ctx.get("tbl"))):
                return matched                                        # this page / section is the term's home
            nk = _norm(matched)
            if href in ctx["seen"] or nk in ctx["seen"]:
                return matched                                        # already linked in this section
            ctx["seen"].update((href, nk))
        dd = _term_def(key, url)
        tip = f' data-def="{html.escape(dd[0], quote=True)}" data-where="{html.escape(dd[1], quote=True)}"' if dd else ""
        return f'<a class="term" href="{href}"{tip}>{matched}</a>'
    return TERM_RE.sub(repl, text)

_TAG_SPLIT = re.compile(r"(<[^>]+>)")
_H_OPEN, _H_CLOSE = re.compile(r"<h[1-6][\s>]", re.I), re.compile(r"</h[1-6]>", re.I)
def autolink_html(markup, current=None, current_anchor=None):
    """autolink() for finished HTML: only text nodes are linked — never tags/attributes, never inside an <a> or a heading.
    Scope for "once": each heading starts a section; each table row is its own scope (Dec 19 2026: was each table)."""
    out, in_a, in_h, htext, saved = [], 0, 0, [], []
    ctx = {"seen": set(), "sec": "", "page": "", "tbl": 0}
    for part in _TAG_SPLIT.split(markup):
        if part.startswith("<") and part.endswith(">"):
            t = part[1:3].lower()
            if t == "a " or t == "a>": in_a += 1
            elif part[:3].lower() == "</a": in_a = max(0, in_a - 1)
            elif _H_OPEN.match(part): in_h += 1; htext = []
            elif _H_CLOSE.match(part):
                in_h = max(0, in_h - 1); title = html.unescape("".join(htext)).strip()
                ctx["sec"] = title; ctx["page"] = ctx["page"] or title; ctx["seen"] = set()
            elif part[:6].lower() == "<table": saved.append(ctx["seen"]); ctx["seen"] = set(); ctx["tbl"] += 1
            elif part[:7].lower() == "</table": ctx["seen"] = saved.pop() if saved else set(); ctx["tbl"] = max(0, ctx["tbl"] - 1)
            elif ctx["tbl"] and part[:3].lower() in ("<tr",): ctx["seen"] = set()
            out.append(part)
        elif in_h:
            htext.append(part); out.append(part)
        else:
            out.append(part if in_a or not part.strip() or part.strip() in getattr(rd, '_DISPLAY_KEEP', ()) else _autolink_text(part, current, current_anchor, ctx))
    return "".join(out)
autolink = autolink_html     # every caller gets the tag-safe version

# ── markdown inline + block ──
def md_inline(s):
    s=html.escape(s)
    s=re.sub(r"\*\*\*(.+?)\*\*\*",r"<strong><em>\1</em></strong>",s)
    s=re.sub(r"\*\*(.+?)\*\*",r"<strong>\1</strong>",s)
    s=re.sub(r"\*(.+?)\*",r"<em>\1</em>",s)
    s=re.sub(r"`(.+?)`",r"<code>\1</code>",s)
    return s
def md_to_html(md,current=None):
    md = wm.preprocess_inline(md)
    return autolink(wm.to_html(md, md_inline, lambda lvl,t: f"<h{lvl} id='{slug(t)}'>{md_inline(t)}</h{lvl}>"),current)

# ── split RULES.md ──
raw=open(SRC,encoding="utf-8").read()
import rule_numbers as _rn
raw=_rn.number_md(raw,mode="plain")[0]   # anchors from the whole file before it's split into pages; strips {{RULE:}}, resolves {{SEE:}}
parts=re.split(r"(?m)^#{1,2}\s+",raw)
intro=parts[0]; sections=[]
for c in parts[1:]:
    nl=c.find("\n"); title=(c[:nl] if nl>=0 else c).strip()
    body_raw=(c[nl+1:] if nl>=0 else "")
    sections.append((title,"## "+title+"\n"+body_raw))
# Parent-divider sections (e.g. "# The Turn", "# Armies") carry no prose of their
# own — their content lives in child sub-sections that became their own pages.
# These render as blank pages, so we skip emitting them and drop them from nav.
# A section is "empty" when nothing but whitespace follows its title line.
def _section_is_empty(body_md):
    # body_md = "## Title\n<rest>"; strip the title line, check the remainder
    nl = body_md.find("\n")
    rest = body_md[nl+1:] if nl >= 0 else ""
    return not rest.strip()
EMPTY_SECTIONS = {t for t, b in sections if _section_is_empty(b)}
# Sections we actually build pages for / show in nav.
sections_live = [(t, b) for t, b in sections if t not in EMPTY_SECTIONS]

# ── WIKI_ORDER: the wiki's reading order for the rule pages (RULES.md keeps its own order; the docx is unaffected).
# (group id, nav label, entries); an entry is a section title, (title, breadcrumb note), or a page url.
# Front to back: what you need before play, what's on your board, one turn in order, then reference.
WIKI_ORDER = [
    ("rules", "Rules \u00b7 Before You Play", [
        "Renown", "Introduction", "Reading These Rules", "Core Principles",
        ("Table Setup", "Setup"), ("Setup Order", "Setup"), ("Player Setup", "Setup")]),
    ("rules-empire", "Rules \u00b7 Your Empire", [
        "Resources", "Domains & Standings", "Settlements", "Holdings & Mastery Chains", "Holdings", "Infrastructure",
        "Territory & Terrain", "Movement", "Armies"]),
    ("rules-turn", "Rules \u00b7 Playing a Turn", [
        "turn-sequence.html", "The Turn", "Seasons",
        ("Bandits", "Empire Phase \u00b7 step 5"), ("Treasury & Upkeep", "Empire Phase \u00b7 step 4"),
        ("Trade & Income", "Empire Phase \u00b7 step 4"), ("Public Order", "Empire Phase \u00b7 step 7"),
        ("Action Mechanics", "Council & Envoy Phases"), ("Influence", "Council & Envoy Phases"),
        ("Diplomacy Actions", "Actions \u00b7 resolved 1st"), ("Diplomacy & Treaties", "Actions \u00b7 Diplomacy"),
        ("Prowess Actions", "Actions \u00b7 resolved 2nd"), ("Cunning Actions", "Actions \u00b7 resolved 3rd"),
        ("Piety Actions", "Actions \u00b7 resolved 4th"), ("Industry Actions", "Actions \u00b7 resolved 5th"),
        ("Battles", "Battles"), ("Siege Warfare", "Battles")]),
    ("rules-ref", "Rules \u00b7 Reference", [
        ("Melee Weapons", "Equipment"), ("Ranged Weapons", "Equipment"), ("Shields", "Equipment"),
        ("Armor", "Equipment"), "Factions", "Index"]),
]
_live_titles = [t for t, _ in sections_live]
RULE_PARTS, RULE_CRUMB, _placed = [], {}, set()   # [(gid, label, [(url, title)])]; url -> (part label, note)
for _gid, _lbl, _ents in WIKI_ORDER:
    _rows = []
    for _e in _ents:
        _t, _note = (_e if isinstance(_e, tuple) else (_e, ""))
        if _t.endswith(".html"):
            _rows.append((_t, "\u2605 Turn Sequence" if _t == "turn-sequence.html" else _t)); RULE_CRUMB[_t] = (_lbl, _note); continue
        if _t not in _live_titles:
            print(f"  WARN WIKI_ORDER: no rule section {_t!r}"); continue
        _u = f"rules-{slug(_t)}.html"; _rows.append((_u, _t)); RULE_CRUMB[_u] = (_lbl, _note); _placed.add(_t)
    RULE_PARTS.append((_gid, _lbl, _rows))
_unplaced = [t for t in _live_titles if t not in _placed]
if _unplaced:   # never drop a page: anything WIKI_ORDER doesn't name goes in a last group, loudly
    print("  WARN WIKI_ORDER: not placed: " + ", ".join(_unplaced))
    RULE_PARTS.append(("rules-other", "Rules \u00b7 Other", [(f"rules-{slug(t)}.html", t) for t in _unplaced]))
    for t in _unplaced: RULE_CRUMB[f"rules-{slug(t)}.html"] = ("Rules \u00b7 Other", "")
RULE_SEQ = [u for _, _, rows in RULE_PARTS for u, _ in rows]

# register rule-section titles + aliases as linkable terms (now that sections exist)
_section_slugs = {slug(t) for t,_ in sections_live}
_SECTION_ALIASES = {
    "Domain Standings": "Domain Standings", "Domain Standing": "Domain Standings",
    "Bandit Mechanics": "Bandit Mechanics", "Bandits": "Bandit Mechanics", "Bandit Camp": "Bandit Mechanics",
    "Territory": "Territory", "Territories": "Territory",
    "Public Order": "Public Order",
    "Treasury Management": "Treasury Management", "Insolvency": "Treasury Management",
    "Seasons": "Seasons", "Siege Warfare": "Siege Warfare", "Siege": "Siege Warfare",
    "Battles": "Battles", "Battle": "Battles", "Council Phase": "Council Phase", "Envoy Phase": "Envoy Phase",
    "Works Phase": "Works Phase", "Diplomacy Phase": "Diplomacy Phase",   # PHASE_REFORM (linked only when the section exists)
    "Trade & Income Rules": "Trade & Income Rules", "Settlements": "Settlements", "Settlement": "Settlements",
    "Infrastructure": "Infrastructure", "Treaties & Alliances": "Treaties & Alliances",
    "Alliance": "Treaties & Alliances", "Treaty": "Treaties & Alliances",
    "Edicts": "Edicts", "Edict": "Edicts", "Vassalization": "Edicts", "Vassalize": "Edicts",
    "Renown": "Renown", "How to Win": "Renown",
}
for alias, section in _SECTION_ALIASES.items():
    if slug(section) in _section_slugs:
        TERMS.setdefault(alias, (f"rules-{slug(section)}.html", None))
# for the linker: each heading's rule page, each page's opening sentence (hover card for links to the page), and each
# GLOSSARY_SEE term's home page (where its rule lives — the term isn't linked there)
_HEAD_PAGE = {}
for _t, _b in sections_live:
    _u = f"rules-{slug(_t)}.html"
    for _h in re.findall(r"(?m)^#{1,6}\s+(.+?)\s*$", _b): _HEAD_PAGE.setdefault(_h.strip(), _u)
    for _ln in _b.split("\n")[1:]:
        _s = _ln.strip()
        if not _s or _s.startswith(("#", "{{", "|", "*(", ">")): continue
        _s = re.sub(r"^(?:[-*]|\d+(?:\.\d+)*\.?)\s+", "", _s)
        if len(_s.split()) >= 6: SECTION_LEAD[_u] = (_t, _s); break
for _term, _rid in (getattr(rd, "GLOSSARY_SEE", None) or {}).items():
    _a = _rn.ANCHORS.get(_rid)
    if _a and _a[1] in _HEAD_PAGE: HOME[_term] = _HEAD_PAGE[_a[1]]

# Envoy Outcomes page — register early so rule pages can link to it.
TERMS.setdefault("Envoy Outcome",       ("envoy-outcomes-ref.html", None))
TERMS.setdefault("Envoy Outcomes",      ("envoy-outcomes-ref.html", None))
TERMS.setdefault("Domain Resolve Table", ("envoy-outcomes-ref.html", None))
# rebuild the matcher now that TERMS grew
TERM_LIST = sorted(TERMS, key=lambda t:-len(t))
TERM_RE = re.compile(r"\b(" + "|".join(re.escape(t) for t in TERM_LIST) + r")\b", re.IGNORECASE)

# ── MAP GENERATOR (external HTML tool, copied in verbatim) ──
# Looks for the standalone map-generator page shipped alongside mapgen.py and
# mirrors its whole folder into the wiki so relative js/css/img paths survive.
import shutil as _sh, glob as _gl
# CE layout: build_wiki.py runs from CE\references, the app lives in CE\mapgen.
_HERE = os.path.dirname(os.path.abspath(__file__))
MAPGEN_DIRS = [os.environ.get("RENOWN_MAPGEN_DIR", ""),
               os.path.join(_HERE, "..", "mapgen"),   # CE\references -> CE\mapgen
               "../mapgen", "mapgen", "../CE/mapgen"]
MAPGEN_ENTRY = "renown-maps_boardgame.html" if os.environ.get("RENOWN_GAME") == "boardgame" else "renown-maps.html"      # build_mapapp.py output (app_shell.html is its template)
MAPGEN_PAGE = "maps.html"              # wiki page that hosts it
MAPGEN_BUILD = os.environ.get("RENOWN_MAPGEN_BUILD", "") == "1"  # re-run build_mapapp.py first
MAPGEN_URL = None                      # e.g. "mapgen/renown-maps.html"
MAPGEN_TITLE = "Map Generator"
_ASSET_RE = re.compile(r"""(?:src|href)\s*=\s*["']([^"':#?]+\.(?:js|css|png|jpg|jpeg|svg|gif|webp|json|woff2?))["']""", re.I)
for _d in MAPGEN_DIRS:
    if not _d or not os.path.isfile(os.path.join(_d, MAPGEN_ENTRY)):
        continue
    if MAPGEN_BUILD and os.path.isfile(os.path.join(_d, "build_mapapp.py")):
        import subprocess as _sp
        _cmd = [sys.executable, "build_mapapp.py"]
        if os.environ.get("RENOWN_CODE_DIR"):
            _cmd += ["--data", os.environ["RENOWN_CODE_DIR"]]
        print(f"  [map generator] build_mapapp.py -> rc={_sp.run(_cmd, cwd=_d).returncode}")
    _srcf = os.path.join(_d, MAPGEN_ENTRY)
    # stale check: output older than any of its inputs
    _ins = [p for p in ("app_shell.html","gen.js","presets.js","build_mapapp.py","region_presets.py","../sprites.py")
            if os.path.isfile(os.path.join(_d, p))
            and os.path.getmtime(os.path.join(_d, p)) > os.path.getmtime(_srcf)]
    if _ins:
        print(f"  [map generator] WARNING {MAPGEN_ENTRY} is older than: {', '.join(_ins)}"
              " - re-run build_mapapp.py (or set RENOWN_MAPGEN_BUILD=1)")
    _dst = os.path.join(OUTDIR, "mapgen")
    os.makedirs(_dst, exist_ok=True)
    _sh.copy2(_srcf, os.path.join(_dst, MAPGEN_ENTRY))
    # ship any local assets the built page still references (none if fully inlined)
    _txt = open(_srcf, encoding="utf-8", errors="ignore").read()
    _assets = []
    for _rel in sorted(set(_ASSET_RE.findall(_txt))):
        _rel = _rel.replace("\\", "/").lstrip("./")
        _ap = os.path.join(_d, _rel)
        if _rel.startswith(("http", "//")) or not os.path.isfile(_ap):
            continue
        _t = os.path.join(_dst, _rel)
        os.makedirs(os.path.dirname(_t), exist_ok=True)
        _sh.copy2(_ap, _t); _assets.append(_rel)
    MAPGEN_URL = "mapgen/" + MAPGEN_ENTRY
    print(f"  [map generator] {os.path.normpath(_srcf)} -> {OUTDIR}/{MAPGEN_URL}"
          + (f" (+{len(_assets)}: {', '.join(_assets)})" if _assets else " (self-contained)"))
    break
if MAPGEN_URL is None:
    print(f"  [map generator] {MAPGEN_ENTRY} not found in: " +
          ", ".join(os.path.normpath(d) for d in MAPGEN_DIRS if d))

# ── settlement-board emulator (built by gen_settlement_board.py, lives in references/) ──
BOARD_ENTRY = "settlement_board.html"   # gen_settlement_board.py output
BOARD_SRC   = "settlement_board_boardgame.html" if os.environ.get("RENOWN_GAME") == "boardgame" else BOARD_ENTRY   # the board game's own page (same script, RENOWN_GAME=boardgame)
BOARD_PAGE  = "board.html"              # wiki page that hosts it
BOARD_TITLE = "Board Emulator"
BOARD_URL   = None
_bsrc = os.path.join(_HERE, BOARD_SRC)
if os.path.isfile(_bsrc):
    # the wiki's copy links to its sibling pages (relative); the standalone/server copy links to the hosted wiki
    _bh = open(_bsrc, encoding="utf-8").read().replace("/*__WIKI_LOCAL__*/false", "/*__WIKI_LOCAL__*/true", 1)
    _other = ("../" if os.environ.get("RENOWN_GAME") == "boardgame" else "boardgame/") + BOARD_ENTRY if os.environ.get("RENOWN_WIKI_BOTH") == "1" else ""
    _bh = re.sub(r'/\*__OTHER_GAME__\*/"[^"]*"', '/*__OTHER_GAME__*/"' + _other + '"', _bh, count=1)
    open(os.path.join(OUTDIR, BOARD_ENTRY), "w", encoding="utf-8").write(_bh)
    BOARD_URL = BOARD_ENTRY
    print(f"  [board] {os.path.normpath(_bsrc)} -> {OUTDIR}/{BOARD_URL}")
else:
    print(f"  [board] {BOARD_SRC} not found in {_HERE} - run gen_settlement_board.py first")

# ── holding trees by root (gen_layout_roots.py + render_tree.py, lives in references/) ──
ROOTS_ENTRY = "holding_trees_by_root.pdf"
ROOTS_TITLE = "Holding Trees"
ROOTS_URL   = None
_rsrc = os.path.join(_HERE, "holding_trees_by_root_boardgame.pdf" if os.environ.get("RENOWN_GAME") == "boardgame" else ROOTS_ENTRY)
if os.path.isfile(_rsrc):
    import shutil as _sh_r; _sh_r.copy2(_rsrc, os.path.join(OUTDIR, ROOTS_ENTRY))
    ROOTS_URL = ROOTS_ENTRY
    print(f"  [roots] {os.path.normpath(_rsrc)} -> {OUTDIR}/{ROOTS_URL}")
else:
    print(f"  [roots] {ROOTS_ENTRY} not found in {_HERE} - run gen_layout_roots.py + render_tree.py first")

def board_link(name):
    """Deep link into the board emulator page: opens that Holding / Infrastructure / Wonder card."""
    if not BOARD_URL: return ""
    from urllib.parse import quote
    return f" <a class='boardlink' href='{BOARD_PAGE}#h={quote(name, safe='')}' title='open on the Board Emulator'>board ↗</a>"

# ── nav ──
def nav(current=""):
    def A(u,label):
        return f"<a href='{u}'{' class=active' if u==current else ''}>{label}</a>"
    groups=[]  # (group_id, label, [link_html,...])

    for gid,label,rows in RULE_PARTS:   # WIKI_ORDER parts, one collapsible group each
        groups.append((gid,label,[A(u,html.escape(t)) for u,t in rows]))

    pursuits=[A("pursuits.html","All "+(getattr(rd,"PURSUIT_TERM",None) or ("Pursuit","Pursuits"))[1])]
    for t in TYPE_ORDER:
        pursuits.append(A(f"type-{slug(t)}.html", t))
    pursuits.append(A("paths.html","Build Paths"))
    groups.append(("pursuits","Pursuits",pursuits))

    ref=[]
    for label,uu in [("Actions","actions-ref.html"),("Envoy Outcomes","envoy-outcomes-ref.html"),("Treaties & Alliances","treaties-ref.html"),
                     ("Renown","edicts-ref.html"),("Economy","economy-ref.html"),
                     ("Terrain & Movement","terrain-ref.html"),*([("Bandits","bandits-ref.html")] if BANDITS_ON else []),
                     ("Timers, Influence & PO","systems-ref.html"),
                     ("Equipment","equipment-ref.html"),("Combat Keywords","keywords-ref.html"),
                     *([("Infrastructure","infrastructure-ref.html")] if INFRA_ON else []),
                     ("Settlements","settlements-ref.html"),("Eras","eras-ref.html"),
                     ("Public Order","public-order-ref.html"),("Domain Board","domain-board-ref.html"),
                     ("Seasons","seasons-ref.html"),("Tactic Matrix","tactic-matrix-ref.html"),("Reference Tables","reference-tables.html")]:
        ref.append(A(uu,label))
    ref.append(A("glossary.html","Glossary"))
    groups.append(("reference","Reference",ref))

    _tools=[]
    if MAPGEN_URL: _tools.append(A(MAPGEN_PAGE, MAPGEN_TITLE))
    if BOARD_URL:  _tools.append(A(BOARD_PAGE,  BOARD_TITLE))
    if ROOTS_URL:  _tools.append(A(ROOTS_URL,   ROOTS_TITLE))
    if _tools:
        groups.append(("tools","Tools",_tools))

    if LORE_NAV:
        groups.append(("lore","Lore",[A(uu,label) for uu,label in LORE_NAV]))

    out=[]
    for gid,label,links in groups:
        out.append(f"<div class='navgroup' data-group='{gid}'>"
                   f"<button type='button' class='navhead'>{label}<span class='chev'>\u203a</span></button>"
                   f"<div class='navlinks'>{''.join(links)}</div></div>")
    return "\n".join(out)

def crumbs(current):
    """Breadcrumb for a rule page: its WIKI_ORDER part, then the step / group it belongs to, and its place in the order."""
    if current not in RULE_CRUMB: return ""
    part, note = RULE_CRUMB[current]
    bits = [html.escape(part)] + ([html.escape(note)] if note else [])
    sep = " <span class='sep'>\u203a</span> "
    return (f"<div class='crumbs'>{sep.join(bits)}"
            f"<span class='pos'>{RULE_SEQ.index(current) + 1} / {len(RULE_SEQ)}</span></div>")

def page(title,body,current=""):
    # display layer (NAME_DISPLAY) over the finished page text — tags, hrefs, anchors and scripts untouched
    return getattr(rd, "display_html", lambda x: x)(_page_raw(title, body, current))

def _page_raw(title,body,current=""):
    return f"""<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>(function(){{try{{var t=localStorage.getItem('theme')||'dark';document.documentElement.setAttribute('data-theme',t);if(localStorage.getItem('gamemode')==='1')document.documentElement.classList.add('game-pending');}}catch(e){{document.documentElement.setAttribute('data-theme','dark');}}}})();</script>
<title>{html.escape(title)} — Renown</title><link rel="stylesheet" href="wiki.css"></head><body>
<input id="q" placeholder="Search…" autocomplete="off"><div id="results"></div>
<button id="navtoggle" aria-label="Menu" onclick="document.body.classList.toggle('nav-open')">☰</button>
<div class="topbtns">{game_switch(current)}
<button id="gamemode" type="button" aria-label="Game mode" title="Game mode: rules + reference only">♟</button>
<button id="theme" type="button" aria-label="Toggle dark mode" title="Toggle dark mode">◐</button>
</div>
<div class="wrap"><nav>{nav(current)}</nav><main>{crumbs(current)}{body}</main></div>
{f'<footer class="draftnote">{html.escape(_DRAFT_NOTE)}</footer>' if _DRAFT_NOTE else ''}
<script src="search.js"></script><script src="ui.js"></script>
<div class="versionstamp">Renown v{_VERSION}</div></body></html>"""

# ── the switch between the two games (build_wiki_both.py builds both and mends the links of pages only one of them has) ──
def game_switch(current):
    if os.environ.get("RENOWN_WIKI_BOTH") != "1": return ""
    bg = os.environ.get("RENOWN_GAME") == "boardgame"; f = current or "index.html"
    here = lambda t: f"<span class='on' aria-current='true'>{t}</span>"
    return ("<div class='gamesw' role='group' aria-label='Game'>"
            + (f"<a data-game='rpg' href='../{f}'>RPG</a>" + here("Board Game") if bg else here("RPG") + f"<a data-game='boardgame' href='boardgame/{f}'>Board Game</a>")
            + "</div>")

search_index=[]

# ── rule section pages ──
for t,body_md in sections_live:
    u=f"rules-{slug(t)}.html"; bh=md_to_html(body_md,u)
    open(os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page(t,bh,u))
    search_index.append({"title":t,"url":u,"text":re.sub(r"<[^>]+>","",bh)[:1200]})
# ── TYPE pages (canonical pursuit home: full stat table) ──
by_type={}
for n,d in rd.NODES.items(): by_type.setdefault(d.get("type","?"),[]).append(n)
COLS=([("unlock","Gate"),*([("infrastructure_req","Infrastructure")] if INFRA_ON else []),("innate","Effect"),
       ("efficient",getattr(rd,"CHAIN_TERM","Efficient")),("builds_into","Builds Into")] if getattr(rd,"SIMPLE",False) else
      [("unlock","Gate"),("mastery_req","Build Req"),("innate","Innate"),
       ("mastery","Mastery"),("efficient","Efficient"),("builds_into","Builds Into")])
def _doms(u): return [x for x in DOMAINS if x in (u or "")]
def stat_table(names,current):
    head="".join(f"<th>{lbl}</th>" for _,lbl in COLS)
    rows=[]
    for n in sorted(names, key=lambda k: rd.display(k).lower()):
        d=rd.NODES[n]; cells=[]; _un=str(d.get("domain_unlock") or d.get("unlock") or "")
        for k,_ in COLS:
            v=d.get(k,""); v=rd.display_list(v) if isinstance(v,list) else rd.display_text(v or "")
            cells.append(f"<td>{autolink(md_inline(str(v)),current) if v else '<span class=dim>—</span>'}</td>")
        mon=" ◆" if d.get("monument") else ""
        nat=" <span class='dim'>(Natural)</span>" if d.get("natural") else ""
        rows.append(f"<tr id='{slug(n)}' data-d='{' '.join(_doms(_un)) or 'None'}' data-t='{next((x for x in reversed(TIERS) if x in _un), 'Untested')}' data-y='{slug(d.get('type','other'))}'><td class='nm'>{html.escape(rd.display(n))}{mon}{nat}{board_link(n)}</td>"+"".join(cells)+"</tr>")
    term=(getattr(rd,"PURSUIT_TERM",None) or ("Pursuit",))[0]
    return f"<table class='pursuits'><thead><tr><th>{html.escape(term)}</th>{head}</tr></thead><tbody>{''.join(rows)}</tbody></table>"
for t in TYPE_ORDER:
    if t not in by_type: continue
    u=f"type-{slug(t)}.html"
    body=f"<h1>{t} <span class='count'>{len(by_type[t])}</span></h1>"+stat_table(by_type[t],u)
    open(os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page(t,body,u))
    for n in by_type[t]:
        d=rd.NODES[n]
        search_index.append({"title":n,"url":f"{u}#{slug(n)}","text":f"{n} {t} {d.get('innate','')} {d.get('mastery','')}"})

# ── every Holding in one table, with filters (Dec 24 2026: in place of the Domain and Standing pages) ──
_opt=lambda key,first,vals: f"<select data-f='{key}' aria-label='{first}'><option value=''>{first}</option>"+"".join(f"<option value='{v}'>{html.escape(l)}</option>" for v,l in vals)+"</select>"
_PT=(getattr(rd,"PURSUIT_TERM",None) or ("Pursuit","Pursuits"))[1]; _alln=[n for t in TYPE_ORDER for n in by_type.get(t,[])]
open(os.path.join(OUTDIR,"pursuits.html"),"w",encoding="utf-8").write(page(f"All {_PT}",
    f"<h1>All {_PT} <span class='count' id='count'>{len(_alln)}</span></h1><div class='filters'><input type='search' data-f='q' placeholder='Name or effect' aria-label='Name or effect'>"
    +_opt("d","Any Domain",[(d,d) for d in DOMAINS]+[("None","No Domain")])+_opt("t","Any Standing",[(t,t) for t in ["Untested"]+TIERS])
    +_opt("y","Any type",[(slug(t),t) for t in TYPE_ORDER if t in by_type])+"<button type='button' id='clear'>Clear</button></div>"+stat_table(_alln,"pursuits.html"),"pursuits.html"))
search_index.append({"title":f"All {_PT}","url":"pursuits.html","text":" ".join(DOMAINS+TIERS)})
# old page names lead to the page that has their content now
for _old,_to in {**{f"domain-{slug(d)}":f"pursuits.html#d={d}" for d in DOMAINS},**{f"standing-{slug(t)}":f"pursuits.html#t={t}" for t in TIERS},
                 "factions":"index.html","escalation":"index.html","escalation-rules":"index.html","escalation-pursuits":"index.html","type-court":"type-civic.html","type-works":"type-construction.html"}.items():
    open(os.path.join(OUTDIR,_old+".html"),"w",encoding="utf-8").write(f"<!doctype html><meta charset='utf-8'><title>Moved</title><meta http-equiv='refresh' content='0;url={_to}'><a href='{_to}'>This page has moved.</a>")

# ── BUILD PATHS page (text chains from builds_into) ──
def chains():
    targets=set()
    for d in rd.NODES.values(): targets|=set(d.get("builds_into") or [])
    roots=sorted([n for n in rd.NODES if n not in targets])
    def node_html(n,seen):
        d=rd.NODES.get(n,{})
        link=f"<a class='term' href='type-{slug(d.get('type','other'))}.html#{slug(n)}'>{html.escape(rd.display(n))}</a>"
        mon=" ◆" if d.get("monument") else ""
        kids=[c for c in (d.get("builds_into") or []) if c not in seen]
        inner=""
        if kids:
            inner="<ul>"+"".join(node_html(c,seen|{c}) for c in kids)+"</ul>"
        return f"<li>{link}{mon}{inner}</li>"
    b=["<h1>Build Paths</h1><p>Chains follow <em>builds-into</em> from each Root. ◆ = Monument.</p>"]
    for r in roots:
        b.append(f"<div class='chain'><ul>{node_html(r,{r})}</ul></div>")
    return "".join(b)
open(os.path.join(OUTDIR,"paths.html"),"w",encoding="utf-8").write(page("Build Paths",chains(),"paths.html"))

# ── TURN SEQUENCE (hand-built, linked phase flow) ──
# map each phase to its detail page if one exists
import os as _os
_pages = set(f for f in _os.listdir(OUTDIR) if f.endswith(".html"))
def _link(label, *candidates):
    for c in candidates:
        if c in _pages:
            return f"<a class='term' href='{c}'>{label}</a>"
    return label

_PHASE_PAGES = {   # detail page(s) and term chips per phase (the text itself comes from the rules)
    "Empire Phase":  (["rules-seasons.html", "seasons-ref.html"], ["Income", "Public Order"]),
    "Works Phase":   (["rules-works-phase.html", "rules-the-turn.html"], ["Industry", "Era", "Diplomacy Phase"]),
    "Council Phase": (["rules-council-phase.html"], ["Council Envoy", "Influence", "Abstain"]),
    "Envoy Phase":   (["rules-envoy-phase.html", "rules-the-turn.html"], ["Envoy", "Influence", "Endorsed", "Condemned"]),
    "Rest Phase":    (["rules-seasons.html", "seasons-ref.html"], ["Season", "Season count", "Domain Point"]),
}
import rules_extract as _RX
PHASES = [(f"{i} \u00b7 {n}", _b[:1].upper() + _b[1:], *_PHASE_PAGES.get(n, ([], [])))
          for i, (n, _b) in enumerate(_RX.steps("The Turn"), 1)]
PHASES[-1] = (PHASES[-1][0], PHASES[-1][1] + " " + _RX.paragraph("The Turn", "Battles"), *PHASES[-1][2:])

ts = ["<h1>Turn Sequence</h1>",
      f"<p>Each turn flows through {len(PHASES)} phases, then passes the Host and repeats. "
      "Click a phase for full detail, or any <a class='term' href='glossary.html'>term</a> for its definition.</p>",
      "<div class='turnflow'>"]
for i, (name, desc, pages, terms) in enumerate(PHASES):
    head = _link(name, *pages)
    ts.append(f"<div class='phase'><div class='ph-head'>{head}</div>"
              f"<div class='ph-desc'>{autolink(md_inline(desc),'turn-sequence.html')}</div>")
    if terms:
        chips = " ".join(autolink(t, "turn-sequence.html") for t in terms)
        ts.append(f"<div class='ph-terms'>{chips}</div>")
    ts.append("</div>")
    if i < len(PHASES)-1:
        ts.append("<div class='arrow'>↓</div>")
ts.append("<div class='arrow loop'>↺ back to Empire Phase</div></div>")
open(_os.path.join(OUTDIR,"turn-sequence.html"),"w",encoding="utf-8").write(
    page("Turn Sequence", "".join(ts), "turn-sequence.html"))
search_index.append({"title":"Turn Sequence","url":"turn-sequence.html",
                     "text":"turn sequence empire " + ("works diplomacy" if getattr(rd, "PHASE_REFORM", False) else "council")
                             + " envoy battle rest phase order of play"})

# ════════════ REFERENCE PAGES from renown_data structures ════════════
def _kv_table(rows):
    """rows = list of (label, value_html)."""
    return "<table class='kv'>"+"".join(f"<tr><th>{html.escape(str(l))}</th><td>{v}</td></tr>" for l,v in rows)+"</table>"

def _grid(headers, rows, current, row_ids=False):
    """row_ids: first column is the item name -> <tr id=slug(name)>, name cell unlinked (anchor target for the board)."""
    h="".join(f"<th>{html.escape(str(x))}</th>" for x in headers)
    body=[]
    for r in rows:
        if row_ids:
            cells=f"<td class='nm'>{html.escape(rd.display(str(r[0])) if hasattr(rd,'display') else str(r[0]))}{board_link(str(r[0]))}</td>"+"".join(
                f"<td>{autolink(md_inline(str(c)), current, slug(str(r[0])))}</td>" for c in r[1:])
            body.append(f"<tr id='{slug(str(r[0]))}'>{cells}</tr>")
            continue
        cells="".join(f"<td>{autolink(md_inline(str(c)), current)}</td>" for c in r)
        body.append(f"<tr>{cells}</tr>")
    return f"<table class='pursuits'><thead><tr>{h}</tr></thead><tbody>{''.join(body)}</tbody></table>"

# Infrastructure
if INFRA_ON and hasattr(rd, "INFRASTRUCTURE"):
    u="infrastructure-ref.html"
    TIER_ORD={t:i for i,t in enumerate(getattr(rd,"INFRA_TIERS",["Primitive","Developed","Sophisticated"]))}
    items=sorted(rd.INFRASTRUCTURE.items(), key=lambda kv:(TIER_ORD.get(kv[1].get("tier"),9), kv[0]))
    rows=[[n, d.get("tier",""), d.get("upkeep",""), d.get("build_time",""), d.get("requirement",""), d.get("empire_bonus","")] for n,d in items]
    body=f"<h1>Infrastructure <span class='count'>{len(items)}</span></h1>"
    body+="<p>Empire-wide builds in "+str(len(TIER_ORD))+" tiers ("+", ".join(TIER_ORD)+"); each needs one active Infrastructure of the tier below. Wonders are the Wondrous tier — one of each per game.</p>"
    if getattr(rd,"INFRA_PER_SETTLEMENT",False):   # Dec 24 2026 (designer): build cost and Upkeep for each Settlement, a Wonder's once
        _tc=getattr(rd,"INFRA_TIER_COST",{})
        rows=[[r[0],r[1],str(_tc.get(r[1],""))+(" in all" if r[1]=="Wondrous" else ""),str(r[2])+(" in all" if r[1]=="Wondrous" else ""),*r[3:]] for r in rows]
        body+=_grid(["Build","Tier","Cost per Settlement",getattr(rd,"UPKEEP_TERM","Upkeep")+" per Settlement","Build Time","Requirement","Effect"], rows, u, row_ids=True)
    else:
        body+=_grid(["Build","Tier",getattr(rd,"UPKEEP_TERM","Upkeep"),"Build Time","Requirement","Effect"], rows, u, row_ids=True)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Infrastructure",body,u))
    for n,d in rd.INFRASTRUCTURE.items():
        search_index.append({"title":n,"url":f"{u}#{slug(n)}","text":f"{n} infrastructure {d.get('empire_bonus','')}"})

# Actions (grouped by domain) — data-driven from rd.ACTIONS
if hasattr(rd, "ACTIONS"):
    u="actions-ref.html"
    DOM_ORDER=["Prowess","Cunning","Piety","Industry","Diplomacy"]
    body=f"<h1>Actions <span class='count'>{len(rd.ACTIONS)}</span></h1>"
    body+="<p>Every action, grouped by Domain.</p>"
    for dom in DOM_ORDER:
        acts=[(n,a) for n,a in rd.ACTIONS.items() if a.get("domain")==dom]
        if not acts: continue
        body+=f"<h2>{dom}</h2>"
        rows=[]
        for n,a in acts:
            req=a.get("requires","") or "\u2014"
            notes=a.get("notes",[])
            note_html=("\x01"+" ".join(notes)+"\x02") if notes else ""   # marks: _grid escapes its cells
            rows.append([n, a.get("cost","") or "\u2014", req, (a.get("effect","")+note_html), a.get("endorsed","") or "\u2014"])
        body+=_grid(["Action","Cost","Requires","Effect (if passes)","Endorsed"], rows, u).replace("\x01","<br><span class='mut'>").replace("\x02","</span>")
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Actions",body,u))
    for n,a in rd.ACTIONS.items():
        TERMS.setdefault(n,(u,None)); search_index.append({"title":n,"url":u,"text":f"{n} {a.get('domain','')} action {a.get('effect','')}"})
        
# Envoy Outcomes — data-driven from rd.ENVOY_OUTCOMES + rd.ENVOY_OUTCOME_THRESHOLDS
if hasattr(rd, "ENVOY_OUTCOMES"):
    u="envoy-outcomes-ref.html"
    DOM_ORDER=["Prowess","Cunning","Piety","Industry"]+([] if getattr(rd,"PHASE_REFORM",False) else ["Diplomacy"])   # PHASE_REFORM: no Diplomacy Envoys
    th=getattr(rd,"ENVOY_OUTCOME_THRESHOLDS",{})
    body="<h1>Envoy Outcomes</h1>"
    body+=("<p>How a Sent Envoy resolves by <strong>Net Influence</strong>: "
           f"Condemned (\u2264{th.get('Condemned','?')}), Failed (\u2264{th.get('Failed','?')}, Doubt +1), "
           f"Passed (\u2265{th.get('Passed','?')}), Endorsed (\u2265{th.get('Endorsed','?')}). "
           "An individual action's own Endorsed bonus (see Actions) overrides the domain default below.</p>")
    rows=[[dom,
           rd.ENVOY_OUTCOMES[dom].get("condemned",""),
           rd.ENVOY_OUTCOMES[dom].get("failed",""),
           rd.ENVOY_OUTCOMES[dom].get("passed",""),
           rd.ENVOY_OUTCOMES[dom].get("endorsed","")]
          for dom in DOM_ORDER if dom in rd.ENVOY_OUTCOMES]
    body+=_grid(["Domain","Condemned","Failed","Passed","Endorsed"], rows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Envoy Outcomes",body,u))
    for _t in ("Envoy Outcome", "Envoy Outcomes", "Domain Resolve Table"):
        TERMS.setdefault(_t, (u, None))
    search_index.append({"title":"Envoy Outcomes","url":u,
        "text":"envoy outcomes condemned failed passed endorsed net influence resolve domain"})
        
# Treaties & Alliances — data-driven from rd.TREATIES + rd.ALLIANCE_RULES
if hasattr(rd, "TREATIES"):
    u="treaties-ref.html"
    rows=[[n, d.get("signed_via",""), d.get("era",""), d.get("effect","")] for n,d in rd.TREATIES.items()]
    body=f"<h1>Treaties &amp; Alliances <span class='count'>{len(rd.TREATIES)}</span></h1>"
    body+="<p>Standing agreements signed via Diplomacy. Alliances scale with Era.</p>"
    body+=_grid(["Treaty","Signed Via","Era","Effect"], rows, u)
    if hasattr(rd,"ALLIANCE_RULES") and rd.ALLIANCE_RULES:
        body+="<h2>Alliance Rules</h2><ul>"+"".join(f"<li>{html.escape(x)}</li>" for x in rd.ALLIANCE_RULES)+"</ul>"
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Treaties & Alliances",body,u))
    for n,d in rd.TREATIES.items():
        TERMS.setdefault(n,(u,None)); search_index.append({"title":n,"url":u,"text":f"{n} treaty {d.get('effect','')}"})

# Renown (win paths; Dec 7 2026, players read Edicts as Renown) — data-driven from rd.EDICTS
if hasattr(rd, "EDICTS"):
    u="edicts-ref.html"
    rows=[[getattr(rd, "renown_name", rd.display)(n), d.get("type",""), d.get("requirement","")] for n,d in rd.EDICTS.items() if not d.get("deprecated")]
    body=f"<h1>Renown <span class='count'>{len(rows)}</span></h1>"
    body+="<p>The achievements that score Renown. When the game ends, the "+("player" if getattr(rd,"ALLIANCE_BONUS_RENOWN",0) else "side")+" with the most Renown wins.</p>"
    body+=_grid(["Achievement","Type","Requirement"], rows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Renown",body,u))
    for n,d in rd.EDICTS.items():
        if d.get("deprecated"): continue
        TERMS.setdefault(n,(u,None)); TERMS.setdefault(getattr(rd, "renown_name", rd.display)(n),(u,None)); search_index.append({"title":getattr(rd, "renown_name", rd.display)(n),"url":u,"text":f"{getattr(rd, "renown_name", rd.display)(n)} edict win {d.get('requirement','')}"})

# Economy Reference — costs + the three upkeep tracks (rd.COSTS, rd.UPKEEP_TRACKS)
if hasattr(rd, "COSTS") or hasattr(rd, "UPKEEP_TRACKS"):
    u="economy-ref.html"
    body="<h1>Economy Reference</h1>"
    if hasattr(rd, "UPKEEP_TRACKS"):
        body+=f"<h2>{getattr(rd,'SUPPLY_TERM','Supply')} and {getattr(rd,'UPKEEP_TERM','Upkeep')} — {({2:'two',3:'three'}.get(len(rd.UPKEEP_TRACKS),len(rd.UPKEEP_TRACKS)))} separate tracks</h2>"
        body+="<p>Each cost is reduced by different effects; a reducer that names one track does not touch the others.</p>"
        body+=_grid(["Track","How it works"], [[k, v] for k,v in rd.UPKEEP_TRACKS.items()], u)
        if hasattr(rd, "PURSUIT_UPKEEP_BY_TYPE") and any(rd.PURSUIT_UPKEEP_BY_TYPE.values()):   # Dec 23 2026: Holdings pay none
            pu_text=getattr(rd,"_PU_TEXT",None)
            if pu_text is None:   # older data files without _PU_TEXT
                pu=rd.PURSUIT_UPKEEP_BY_TYPE
                extra=", ".join(f"{k} {v}" for k,v in pu.items() if k!="Other")
                pu_text=f"{extra}, all others {pu.get('Other', getattr(rd,'PURSUIT_UPKEEP_DEFAULT',''))}"
            body+=f"<p class='mut'>Holding {getattr(rd,'UPKEEP_TERM','upkeep')} by type: {pu_text}.</p>"
    if hasattr(rd, "COSTS"):
        body+="<h2>Action &amp; empire costs</h2>"
        body+=_grid(["Item","Cost"], [[k, v] for k,v in rd.COSTS.items()], u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Economy Reference",body,u))
    search_index.append({"title":"Economy Reference","url":u,
        "text":"upkeep costs pursuit army infrastructure tax trade "+ " ".join(rd.COSTS.values() if hasattr(rd,'COSTS') else [])})

# Terrain & Movement — TERRAIN + MOVEMENT_MODIFIERS
if hasattr(rd, "TERRAIN"):
    u="terrain-ref.html"
    trows=[[t, d.get("Effect","") or "\u2014", ", ".join(d.get("Raw Materials",[])) or "\u2014"]
           for t,d in rd.TERRAIN.items()]
    body="<h1>Terrain &amp; Movement</h1>"
    body+="<p>The six territory types, their movement effects, and the Raw Material Holdings each can host.</p>"
    body+=_grid(["Terrain","Effect","Raw Materials"], trows, u)
    if hasattr(rd, "MOVEMENT_MODIFIERS"):
        body+="<h2>Movement Modifiers</h2>"
        body+="<p>Sources that change how terrain affects movement ("+("infrastructure, " if INFRA_ON else "")+"faction, and Holding effects).</p>"
        mrows=[]
        for k,d in rd.MOVEMENT_MODIFIERS.items():
            eff=d.get("Effect","")
            eff=" ".join(eff) if isinstance(eff,list) else eff
            mrows.append([k, eff])
        body+=_grid(["Source","Effect"], mrows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Terrain & Movement",body,u))
    for t in rd.TERRAIN:
        TERMS.setdefault(t,(u,None)); search_index.append({"title":t,"url":u,"text":f"{t} terrain {rd.TERRAIN[t].get('Effect','')}"})
    search_index.append({"title":"Terrain & Movement","url":u,"text":"terrain movement grassland wetland barrens tundra mountain water forest roads bridge"})

# Bandits — BANDITS + BANDIT_BEHAVIOR + BANDIT_GROWTH_PER_ERA
if BANDITS_ON and hasattr(rd, "BANDITS"):
    u="bandits-ref.html"
    body="<h1>Bandits</h1>"
    body+=_grid(["Term","Rule"], [[k,v] for k,v in rd.BANDITS.items()], u)
    if hasattr(rd, "BANDIT_BEHAVIOR"):
        body+="<h2>Behavior</h2>"
        body+=_grid(["Aspect","Rule"], [[k,v] for k,v in rd.BANDIT_BEHAVIOR.items()], u)
    if hasattr(rd, "BANDIT_GROWTH_PER_ERA"):
        body+="<h2>Growth per Era</h2>"
        body+=_grid(["Era","Retinues / turn"], [[k,str(v)] for k,v in rd.BANDIT_GROWTH_PER_ERA.items()], u)
    if hasattr(rd, "BANDIT_EQUIPMENT_PER_ERA"):
        body+="<h2>Armaments per Era</h2>"
        body+=_grid(["Era","Armaments"], [[k,v] for k,v in rd.BANDIT_EQUIPMENT_PER_ERA.items()], u)
    if hasattr(rd,"BANDIT_CAMP_START"):
        body+=f"<p class='mut'>Camp starts at {rd.BANDIT_CAMP_START} retinues; becomes a Bandit Army at {getattr(rd,'BANDIT_ARMY_THRESHOLD','?')}.</p>"
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Bandits",body,u))
    search_index.append({"title":"Bandits","url":u,"text":"bandits outlaw country camp army growth cunning raze destabilize"})

# Timers / Influence / Public Order modifiers — TIMERS + INFLUENCE_GAIN + PO_MODIFIERS
if hasattr(rd, "TIMERS") or hasattr(rd, "INFLUENCE_GAIN") or hasattr(rd, "PO_MODIFIERS"):
    u="systems-ref.html"
    body="<h1>Timers, Influence &amp; Public Order Modifiers</h1>"
    if hasattr(rd, "TIMERS"):
        body+="<h2>Timers</h2>"
        body+=_grid(["Timer","Where","Tracks"], [[k, d.get("where",""), d.get("tracks","")] for k,d in rd.TIMERS.items()], u)
    if hasattr(rd, "INFLUENCE_GAIN"):
        body+="<h2>Influence Gain (per turn)</h2>"
        body+=_grid(["Source","Change","Notes"], [[k, d.get("change",""), d.get("notes","")] for k,d in rd.INFLUENCE_GAIN.items()], u)
    if hasattr(rd, "PO_MODIFIERS"):
        body+="<h2>Innate Faith / Doubt Sources</h2>"
        body+=autolink(wm._docx_table_fallback("po_modifiers"),u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Timers, Influence & PO",body,u))
    # make PO-modifier names + timer names linkable
    if hasattr(rd,"PO_MODIFIERS"):
        for kind in ("faith","doubt"):
            for name in rd.PO_MODIFIERS.get(kind,{}):
                TERMS.setdefault(name,(u,None))
    if hasattr(rd,"TIMERS"):
        for name in rd.TIMERS:
            TERMS.setdefault(name,(u,None))
    search_index.append({"title":"Timers, Influence & PO","url":u,"text":"timers influence public order modifiers faith doubt border tension"})

# Settlements
if hasattr(rd, "SETTLEMENTS"):
    u="settlements-ref.html"
    items=sorted(rd.SETTLEMENTS.items(), key=lambda kv: kv[1].get("tier",0))
    _sea=any(d.get("sea_variant") for _,d in items)
    _sup=any(d.get("upkeep") for _,d in items)   # NEW_ECON (Dec 23 2026)
    rows=[[n, d.get("tax_income","")]+([d.get("upkeep") or "—", d.get("settle_cost") or "—"] if _sup else [])+([d["muster_limit"]] if d.get("muster_limit") else [])+[d.get("wards",""), d.get("reach",""), d.get("build_time","")]+([d.get("sea_variant") or "—"] if _sea else [])+[d.get("notes","")] for n,d in items]
    body=f"<h1>Settlements <span class='count'>{len(items)}</span></h1>"
    body+=_grid(["Settlement","Tax"]+([rd.UPKEEP_TERM,"Cost"] if _sup else [])+(["Muster"] if any(d.get("muster_limit") for _,d in items) else [])+["Wards","Reach","Build"]+(["Sea Variant"] if _sea else [])+["Notes"], rows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Settlements",body,u))
    search_index.append({"title":"Settlements","url":u,"text":"settlements hamlet village town city metropolis tax muster wards reach"})

# Eras
if hasattr(rd, "ERAS"):
    u="eras-ref.html"
    items=sorted(rd.ERAS.items(), key=lambda kv: kv[1].get("renown",0))
    _da=not getattr(rd,"PHASE_REFORM",False)   # PHASE_REFORM: no Diplo Authority column (Dec 5 2026, designer)
    _yt=getattr(rd,"YEAR_TRACK",False); _ac=any("army_cost" in v for v in rd.ERAS.values())   # Dec 23 2026: as the rulebook's Era table (docx_tables.eras)
    rows=[[n, d.get("year","") if _yt else d.get("renown",""), d.get("armies","")]+([d.get("formation","—"), f"{d['army_cost']:,}"] if _ac else [])+([] if getattr(rd, "ERA_REWORK", False) else [d.get("cities","")])+[d.get("max_settlements",""), d.get("influence_per_turn","")]+([d.get("innate_diplomacy_influence","")] if _da else [])+[d.get("envoys",""), d.get("unlocks","")] for n,d in items]
    body=f"<h1>Eras <span class='count'>{len(items)}</span></h1>"
    body+=("<p>The Year raises everyone's Era.</p>" if _yt else "<p>The Season count (one per turn) raises everyone's Era.</p>")
    body+=_grid(["Era","Year" if _yt else "Season","Armies"]+(["An Army is","Army "+getattr(rd,"SUPPLY_TERM","Supply")] if _ac else [])+([] if getattr(rd, "ERA_REWORK", False) else ["Cities"])+["Max Settlements","Influence/Turn"]+(["Diplo Authority"] if _da else [])+["Envoys","Unlocks"], rows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Eras",body,u))
    search_index.append({"title":"Eras","url":u,"text":"eras founding ascension eminence zenith renown army cap"})

# Public Order
if hasattr(rd, "PUBLIC_ORDER"):
    u="public-order-ref.html"
    rows=[[k, v[0], v[1]] for k,v in sorted(rd.PUBLIC_ORDER.items(), reverse=True)]
    _lo,_hi=min(rd.PUBLIC_ORDER),max(rd.PUBLIC_ORDER)
    body=f"<h1>Public Order Track</h1><p>From {_lo} to {_hi}; Faith raises it, Doubt lowers it.</p>"
    if hasattr(rd, "PO_BANDS"):   # X = the band's value in each Era
        _eras=list(rd.ERAS)
        rows=[[k, nm, t.replace("{n}","X").replace("{s}","(s)")]+[str(rd.po_value(k,e)) if rd.po_value(k,e) is not None else "—" for e in _eras]
              for k,(nm,t,_b) in sorted(rd.PO_BANDS.items(), reverse=True)]
        body+=_grid(["Value","State","Effect"]+[f"X: {e}" for e in _eras], rows, u)
    else:
        body+=_grid(["Value","State","Effect"], rows, u)
    if hasattr(rd,"PO_MODIFIERS"):
        body+="<h2>Faith and Doubt sources</h2>"+autolink(wm._docx_table_fallback("po_modifiers"),u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Public Order",body,u))
    search_index.append({"title":"Public Order Track","url":u,"text":"public order faith doubt uprising living saints"})

# Domain Board
if hasattr(rd, "DOMAIN_BOARD"):
    u="domain-board-ref.html"
    body="<h1>Domain Board</h1><p>Empire-side standing effects unlocked by raising a Domain. Rows are Domains; columns are Standings.</p>"
    body+=autolink(wm._docx_table_fallback("domain_board"),u)   # with each Standing's combat effect (STANDING_EFFECTS)
    rk=getattr(rd,"STANDING_RANK",{})
    body+=f"<p>Untested in a Domain, your Envoys there start at Authority {rk.get('Untested',1)} and your Max Influence there is {rk.get('Untested',1)}; each Standing adds the [Domain] Authority and [Domain] Max Influence written in its cell.</p>"
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Domain Board",body,u))
    search_index.append({"title":"Domain Board","url":u,"text":"domain board standing indomitable grand vizier influence"})

# Seasons
if hasattr(rd, "SEASONS"):
    u="seasons-ref.html"
    rows=[[k, v.get("name",""), ((getattr(rd,"SEASONAL_ECONOMY",None) or {}).get("effects") or {}).get(k, v.get("effect",""))] for k,v in rd.SEASONS.items()]
    body="<h1>Seasons</h1><p>A four-turn cycle; the Rest Phase advances the Season.</p>"+_grid(["Season","Name","Effect"], rows, u)
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Seasons",body,u))
    search_index.append({"title":"Seasons","url":u,"text":"seasons winter spring summer fall"})

# Equipment (Retinues / Weapons / Ranged / Shields / Armor)
u="equipment-ref.html"
eq=["<h1>Equipment</h1>"]
if hasattr(rd,"RETINUES"):
    eq.append("<h2>Retinues</h2>")
    _ac=bool((getattr(rd,"SEASONAL_ECONOMY",None) or {}).get("army_cost"))   # the Era prices every Army (Era table): no Cost column
    eq.append(_grid(["Retinue"]+([] if _ac else ["Cost"])+["To-Hit","Endurance","Morale","Speed","Max Size"],
        [[rd.display(n)]+([] if _ac else [d.get("cost")])+[f"{d.get('to_hit')}+",d.get("endurance"),f"{d.get('shaking')}+",d.get("speed","—"),d.get("max_size","—")] for n,d in rd.RETINUES.items()], u))
def _wrow(n,d): return [rd.display(n), d.get("ap"), (f"+{d['init']}" if d.get('init',0)>0 else d.get('init')), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(d.get("tier"))), ", ".join(getattr(rd, "display_tags", lambda t, ranged=False: list(t or []))(d.get("tags",[]), ranged=(n in rd.RANGED)))]
TIER_GEAR = getattr(rd,"TIER_GEAR",False)
SHORT_GEAR = getattr(rd,"SHORT_PATHS",False) and not TIER_GEAR   # short Monument paths: the gear Holdings give, no weapon / shield / armour tables
if SHORT_GEAR:
    eq.append("<h2>Retinue profiles</h2>")
    eq.append(_grid(["Retinue","Initiative","AP","Save"], [[rd.display(n), f"{b['init']:+d}", b["ap"], f"{b['save']}+"] for n,b in rd.SIMPLE_GEAR_BASE.items()], u))
    for _k,_h in (("weapon","Weapons"),("armor","Armor"),("shield","Shields"),("other","Modifiers")):
        eq.append(f"<h2>{_h}</h2>")
        eq.append(_grid(["Gear","Holding"], [[g, rd.display(n)] for g,n in rd.package_rows()[_k]], u))
if TIER_GEAR:   # short gear list: the tier, or the Holding that names the item
    _src = rd.gear_sources()
    def _ng(h, head, tbl, vals, ranged=False):
        eq.append(f"<h2>{h}</h2>")
        eq.append(_grid(head+["Keywords","Unlocked by"], [[rd.display(rd.WEAPON_2H_PROFILES[n]) + " (2H)" if n in rd.WEAPON_2H_PROFILES else rd.display(n)]+vals(d)+[", ".join(rd.display_tags(d["tags"],ranged=ranged)) or "—", ", ".join(rd.display(x) for x in _src.get(n,[])) or ("—" if n in rd.WEAPON_2H_PROFILES else "Every Army")] for n,d in tbl.items() if n], u))
    _ng("Melee Weapons", ["Weapon","AP","Init"], rd.WEAPONS, lambda d: [d["ap"], f"{d['init']:+d}"])
    _ng("Ranged Weapons", ["Weapon","AP","Init"], rd.RANGED, lambda d: [d["ap"], f"{d['init']:+d}"], True)
    _ng("Shields", ["Shield","Save Bonus"], rd.SHIELDS, lambda d: [f"+{d['save_bonus']}"])
    _ng("Armor", ["Armor","Save"], rd.ARMORS, lambda d: [f"{d['save']}+"])
if hasattr(rd,"WEAPONS") and not SHORT_GEAR and not TIER_GEAR:
    eq.append("<h2>Melee Weapons</h2>")
    eq.append(_grid(["Weapon","AP","Init","Tier","Keywords"], [_wrow(n,d) for n,d in rd.WEAPONS.items()], u))
if hasattr(rd,"RANGED") and not SHORT_GEAR and not TIER_GEAR:
    eq.append("<h2>Ranged Weapons</h2>")
    eq.append(_grid(["Weapon","AP","Init","Tier","Keywords"], [_wrow(n,d) for n,d in rd.RANGED.items()], u))
if hasattr(rd,"SHIELDS") and not SHORT_GEAR and not TIER_GEAR:
    eq.append("<h2>Shields</h2>")
    eq.append(_grid(["Shield","Save Bonus","Init","Tier","Keywords"],
        [[(rd.display(n) if n else "None"), f"+{d.get('save_bonus')}", d.get("init"), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(d.get("tier"))) or "—", ", ".join(d.get("tags",[]))] for n,d in rd.SHIELDS.items()], u))
if hasattr(rd,"ARMORS") and not SHORT_GEAR and not TIER_GEAR:
    eq.append("<h2>Armor</h2>")
    eq.append(_grid(["Armor","Save","Tier","Keywords"], [[rd.display(n),f"{d.get('save')}+",(getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(d.get("tier"))),", ".join(d.get("tags",[]))] for n,d in rd.ARMORS.items()], u))
open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Equipment","".join(eq),u))
search_index.append({"title":"Equipment","url":u,"text":"equipment retinues weapons ranged shields armor stats"})

# Bandits / Timers / Influence Gain reference
u="reference-tables.html"
rt=["<h1>Reference Tables</h1>"]
if BANDITS_ON and hasattr(rd,"BANDITS"):
    rt.append("<h2>Bandits</h2>")
    rt.append(_grid(["Term","Rule"], [[k,v] for k,v in rd.BANDITS.items()], u))
if hasattr(rd,"TIMERS"):
    rt.append("<h2>Timers</h2>")
    rt.append(_grid(["Timer","Where","Tracks"], [[k, v.get("where",""), v.get("tracks","")] for k,v in rd.TIMERS.items()], u))
if hasattr(rd,"INFLUENCE_GAIN"):
    rt.append("<h2>Influence Gain</h2>")
    rt.append(_grid(["Source","Change","Notes"], [[k, v.get("change",""), v.get("notes","")] for k,v in rd.INFLUENCE_GAIN.items()], u))
if hasattr(rd,"TRADE_RULES"):
    tr=rd.TRADE_RULES
    rt.append("<h2>Trade Rules</h2>")
    rt.append(_kv_table([("Income per Craft", tr.get("income_per_craft","")),("Requirements", tr.get("requirements","")),("Trade Income in", (getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("trade_season", "")),("Tax collected in", tr.get("tax_season",""))]))
if hasattr(rd,"BUILD_TIMERS"):
    rt.append("<h2>Build Timers</h2><p>Turns until a build completes.</p>")
    bt_rows=[]
    for k,v in rd.BUILD_TIMERS.items():
        if not INFRA_ON and k in ("Infrastructure","Wonder"): continue
        if isinstance(v,dict):
            for tier,n in v.items(): bt_rows.append([f"{k} ({tier})", n])
        else:
            bt_rows.append([k, v])
    rt.append(_grid(["Build","Turns"], bt_rows, u))
if BANDITS_ON and hasattr(rd,"BANDIT_GROWTH_PER_ERA"):
    rt.append("<h2>Bandit Growth per Era</h2>")
    rt.append(_grid(["Era","Retinues/Turn"], [[k,v] for k,v in rd.BANDIT_GROWTH_PER_ERA.items()], u))
    if hasattr(rd,"BANDIT_EQUIPMENT_PER_ERA"):
        rt.append("<h2>Bandit Armaments per Era</h2>")
        rt.append(_grid(["Era","Armaments"], [[k,v] for k,v in rd.BANDIT_EQUIPMENT_PER_ERA.items()], u))
    rt.append(_kv_table([("Camp starting size", getattr(rd,"BANDIT_CAMP_START","")),("Becomes Army at", getattr(rd,"BANDIT_ARMY_THRESHOLD",""))]))
if hasattr(rd,"TIER_UNLOCK") and not getattr(rd,"SHORT_PATHS",False):
    rt.append("<h2>Equipment Tier Ladder</h2><p>Each tier is unlocked by the named Industry node.</p>")
    rt.append(_grid(["Tier","Unlocked by"], [[rd.display_tier(t),(rd.display_text(rd.TIER_UNLOCK.get(t)) if rd.TIER_UNLOCK.get(t) else "Starting")] for t in getattr(rd,"TIERS",list(rd.TIER_UNLOCK))], u))
if hasattr(rd,"STANDING_EFFECTS"):
    rt.append("<h2>Combat Standing Effects</h2>")
    se_rows=[[dom, tier, eff] for (dom,tier),eff in rd.STANDING_EFFECTS.items()]
    rt.append(_grid(["Domain","Standing","Effect"], se_rows, u))
open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Reference Tables","".join(rt),u))
search_index.append({"title":"Reference Tables","url":u,"text":"bandits timers influence gain trade rules build timers tier unlock standing effects"})

# ── Tactic Matrix (7x7 interaction grid) ──
if hasattr(rd,"TACTIC_MATRIX") and hasattr(rd,"TACTICS"):
    u="tactic-matrix-ref.html"
    def _fmt_cell(c):
        parts=[]
        if c.get("I"):  parts.append(f"I{c['I']:+d}")
        if c.get("TH"): parts.append(f"Strike{c['TH']:+d}")
        if c.get("TS"): parts.append(f"Save{c['TS']:+d}")
        if c.get("end"): parts.append("Battle ends")
        if c.get("no_combat"): parts.append("No combat")
        if c.get("blunder"): parts.append(html.escape(str(getattr(rd, "BLUNDER", "Blunder"))))
        return ", ".join(parts) if parts else "—"
    tt=rd.TACTICS
    # header row: your tactic (rows) vs their tactic (cols); cell = YOUR modifier
    head="<th>You ↓ / Them →</th>"+"".join(f"<th>{html.escape(t)}</th>" for t in tt)
    body=[]
    for a in tt:
        cells=[f"<th>{html.escape(a)}</th>"]
        for b in tt:
            pair=rd.TACTIC_MATRIX.get((a,b))
            cells.append(f"<td>{_fmt_cell(pair[0]) if pair else '—'}</td>")
        body.append("<tr>"+"".join(cells)+"</tr>")
    grid=f"<table class='pursuits tacticmatrix'><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table>"
    tm=["<h1>Tactic Matrix</h1>",
        "<p>Both players reveal a Tactic each Skirmish. Each cell shows <strong>your</strong> modifier when you play the row tactic and your opponent plays the column tactic. "
        "I = Initiative, Strike = to-Strike roll, Save = Save roll (lower target is better).</p>",
        grid,
        "<p style='margin-top:16px;font-size:13px'>The seven Tactics: "+", ".join(f"<a class='term' href='glossary.html'>{html.escape(t)}</a>" for t in tt)+".</p>"]
    open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Tactic Matrix","".join(tm),u))
    search_index.append({"title":"Tactic Matrix","url":u,"text":"tactic matrix scout ambush flank charge fighting defensive formation fall back initiative"})

# Combat Keywords (the keyword subset of glossary)
u="keywords-ref.html"
KW=[rd.STEADY,rd.UNWIELDY,rd.TWO_H,rd.DEADLY,rd.UNSTOPPABLE,rd.CLEAVE,rd.POISON,rd.NIMBLE,rd.DRILLED,rd.DESTROY_SHIELD,rd.BLUNDER,rd.ONE_SHOT,rd.DEFLECT,rd.IMMUNE_PANIC,rd.UNBREAKABLE,rd.PARRY,rd.RIPOSTE,rd.RECOVER,rd.SERRATED,"Proof X" if getattr(rd,"PROOF",False) else rd.GUSSETED,rd.FATIGUE_TOKEN,rd.MINUS_1_TBH,rd.NEGATE_UNSTOPPABLE,rd.NEGATE_GUSSETED,rd.MINUS_1_PARRY,rd.NEGATE_RIPOSTE]
kw=["<h1>Combat Keywords</h1><dl class='gloss'>"]
for k in KW:
    if k in rd.GLOSSARY:
        kw.append(f"<dt id='{slug(k)}'>{html.escape(k)}</dt><dd>{autolink(md_inline(str(rd.GLOSSARY[k])),u,slug(k))}</dd>")
kw.append("</dl>")
open(_os.path.join(OUTDIR,u),"w",encoding="utf-8").write(page("Combat Keywords","".join(kw),u))
search_index.append({"title":"Combat Keywords","url":u,"text":"keywords deadly cleave poison parry riposte"})

# ── glossary ──
# A term's "context page": where it's used/defined more fully than the glossary
# stub. Built from the richer registries so a glossary entry can link out to it.
CONTEXT_PAGE = {}
for _n in getattr(rd, "NODES", {}):           # pursuits -> their type page
    CONTEXT_PAGE[_n] = TERMS[_n]
for _n in getattr(rd, "ACTIONS", {}):          # actions -> actions-ref
    CONTEXT_PAGE[_n] = ("actions-ref.html", None)
for _n in getattr(rd, "TREATIES", {}):
    CONTEXT_PAGE[_n] = ("treaties-ref.html", None)
for _n in getattr(rd, "EDICTS", {}):
    CONTEXT_PAGE.setdefault(_n, ("edicts-ref.html", None))
# hand-mapped concept -> reference page for common glossary nouns
_CONCEPT_PAGE = {
    "Reach":"settlements-ref.html","Reach X":"settlements-ref.html",
    "Public Order":"public-order-ref.html","Standing":"domain-board-ref.html",
    "Domain":"domain-board-ref.html","Season count":"eras-ref.html","Renown":"edicts-ref.html","Era":"eras-ref.html",
    "Treaty":"treaties-ref.html","Alliance":"treaties-ref.html",
    **({"Bandit":"bandits-ref.html","Outlaw Country":"bandits-ref.html"} if BANDITS_ON else {}),
    "Influence":"systems-ref.html",
    "Speed X":"economy-ref.html","Extort X":"economy-ref.html","Recoup X":"economy-ref.html",
    "Territory":"terrain-ref.html",
}
for _t,_pg in _CONCEPT_PAGE.items():
    CONTEXT_PAGE.setdefault(_t, (_pg, None))

gl=["<h1>Glossary</h1><dl class='gloss'>"]
for term in sorted(GLOSS_ALL):
    sl=slug(term)
    body=autolink(md_inline(str(GLOSS_ALL[term])),'glossary.html',sl)
    # "Used in" backlink to a richer context page, when one exists and differs.
    used=""
    cp=CONTEXT_PAGE.get(term)
    if cp and cp[0]!="glossary.html":
        href=cp[0]+(f"#{cp[1]}" if cp[1] else "")
        used=f" <a class='usedin' href='{href}'>→ in context</a>"
    gl.append(f"<dt id='{sl}'>{html.escape(term)}</dt><dd>{body}{used}</dd>")
gl.append("</dl>")
open(os.path.join(OUTDIR,"glossary.html"),"w",encoding="utf-8").write(page("Glossary","".join(gl),"glossary.html"))
for term in GLOSS_ALL:
    search_index.append({"title":term,"url":f"glossary.html#{slug(term)}","text":f"{term} {GLOSS_ALL[term]}"})

# ── map generator page (iframe wrapper so wiki nav/search stay put) ──
if MAPGEN_URL:
    u = MAPGEN_PAGE
    mg = [f"<h1>{MAPGEN_TITLE}</h1>",
          "<p>Procedural start-map generator. Rolls terrain, rivers, lakes and "
          "resources the same way <code>mapgen.py</code> does for the print-and-tape board. "
          f"<a class='term' href='{MAPGEN_URL}' target='_blank'>Open full screen \u2197</a></p>",
          f"<iframe class='mapframe' src='{MAPGEN_URL}' loading='lazy' "
          "title='Renown map generator'></iframe>"]
    open(os.path.join(OUTDIR, u), "w", encoding="utf-8").write(
        page(MAPGEN_TITLE, "".join(mg), u))
    search_index.append({"title": MAPGEN_TITLE, "url": u,
                         "text": "map generator procedural board terrain hex seed rivers lakes resources start map"})

if BOARD_URL:
    u = BOARD_PAGE
    bd = [f"<h1>{BOARD_TITLE}</h1>",
          "<p>Interactive settlement-board emulator. Place Holdings into Ward slots, "
          "track " + ("infrastructure, " if INFRA_ON else "") + "armies, Public Order, the Season count &amp; domains, and see live totals. "
          f"<a class='term' href='{BOARD_URL}' target='_blank'>Open full screen \u2197</a></p>",
          f"<iframe id='boardframe' class='mapframe' src='{BOARD_URL}' "
          "title='Renown settlement-board emulator'></iframe>"
          "<script>(function(){var f=document.getElementById('boardframe'),go=function(){"
          f"var h=location.hash||'';f.src='{BOARD_URL}'+h;}};"
          "if(location.hash)go();window.addEventListener('hashchange',function(){"
          "try{f.contentWindow.location.hash=location.hash;}catch(e){go();}});})();</script>"]
    open(os.path.join(OUTDIR, u), "w", encoding="utf-8").write(
        page(BOARD_TITLE, "".join(bd), u))
    search_index.append({"title": BOARD_TITLE, "url": u,
                         "text": "settlement board emulator pursuits wards infrastructure army public order renown domains"})

# ════════════ LORE SECTION (rendered from world.txt via worldtxt.py) ════════════
# Every section in world.txt becomes a linked wiki page, in the book's reading
# order. Culture demonyms are cross-linked; "slop —>" draft markers are stripped
# by the parser. Omitted entirely if world.txt isn't present.
LORE_PAGES = []  # (url, title) in reading order, for nav + prev/next
if WORLD_SECTIONS:
    def _wl_esc(s):
        # inline formatter for parsed lore text: escape, light **bold**/*em*,
        # then autolink (fresh seen per field, so tables link per-cell)
        return md_inline(str(s))
    def _emit_lore(url, title, body_html, search_text):
        # link the whole page body once (first-occurrence per page), suppressing
        # self-references to this page
        linked = autolink_html(body_html, url)
        open(_os.path.join(OUTDIR, url), "w", encoding="utf-8").write(page(title, linked, url))
        search_index.append({"title": title, "url": url, "text": search_text})

    # group sections by their destination page (a page may take >1 section, though
    # here it's 1:1) and render, preserving file order
    _page_titles = {  # url -> <h1> heading for that page
        "lore.html":          "The World of Vaelohk",
        "lore-map.html":      "The Map",
        "lore-cultures.html": "The Fifteen",
        "lore-ages.html":     "The Timeline",
        "lore-darkness.html": "The Age of Darkness",
    }
    _page_search = {
        "lore.html":          "lore world vaelohk premise draggath fracture peoples",
        "lore-map.html":      "map vaelohk sea corners centre regions places geography duke unclaimed",
        "lore-cultures.html": "cultures fifteen " + " ".join(WORLD_CULTURES),
        "lore-ages.html":     "timeline ages fracture plenty tetramorph doubt renown chronicle",
        "lore-darkness.html": "age of darkness old gods foundings draggath trusti clypso cailen",
    }
    _page_body = {}   # url -> list of html fragments
    _page_order = []  # urls in first-seen order
    for _title, _body in WORLD_SECTIONS:
        _url, _ = _lore_page_for(_title)
        if not _url:
            continue
        if _url not in _page_body:
            _page_body[_url] = []
            _page_order.append(_url)
            h1 = _page_titles.get(_url, _title.title())
            _page_body[_url].append(f"<h1>{html.escape(h1)}</h1>")
            # the Fifteen gets a count badge
            if _url == "lore-cultures.html" and WORLD_CULTURES:
                _page_body[_url][-1] = (f"<h1>The Fifteen "
                                        f"<span class='count'>{len(WORLD_CULTURES)}</span></h1>")
            # the Map page gets the world map image under its heading
            if _url == "lore-map.html" and MAP_IMG:
                _page_body[_url].append(
                    f"<figure class='lore-map'><img src='{MAP_IMG}' "
                    f"alt='Map of Vaelohk' loading='lazy'>"
                    f"<figcaption>The world of Vaelohk.</figcaption></figure>")
        _page_body[_url].append(_wt.render_section(_title, _body, esc=_wl_esc, slug=slug))

    # ── Gazetteer: index every named place that has text, linked to who holds it ──
    if WORLD_PLACES and "lore-map.html" in _page_body:
        u = "lore-map.html"
        terr = sorted((p for p in WORLD_PLACES if p["kind"] == "territory"), key=lambda p: p["name"])
        seas = sorted((p for p in WORLD_PLACES if p["kind"] == "sea"), key=lambda p: p["name"])
        uncl = sorted((p for p in WORLD_PLACES if p["kind"] == "unclaimed"), key=lambda p: p["name"])
        rows = []
        for p in terr + seas + uncl:
            pid = "geo-" + slug(p["name"])
            if p["owner"]:
                held = f"<a class='term' href='lore-cultures.html#{slug(p['owner'])}'>{html.escape(p['owner'])}</a>"
            elif p["kind"] == "sea":
                held = "<span class='mut'>Sea</span>"
            else:
                held = "<span class='mut'>Unclaimed</span>"
            desc = md_inline(p["desc"]) if p["desc"] else ""
            rows.append(f"<tr id='{pid}'><td><strong>{html.escape(p['name'])}</strong></td>"
                        f"<td>{held}</td><td>{desc}</td></tr>")
        g = ["<h2 class='wl-group'>Gazetteer</h2>",
             "<p class='mut'>Every named place and body of water with recorded lore, and who holds it.</p>",
             "<table class='pursuits wl-gazetteer'><thead><tr><th>Place</th><th>Held by</th>"
             "<th>Description</th></tr></thead><tbody>", *rows, "</tbody></table>"]
        _page_body[u].append("".join(g))

    for _url in _page_order:
        _emit_lore(_url, _page_titles.get(_url, _url), "".join(_page_body[_url]),
                   _page_search.get(_url, "lore"))
        LORE_PAGES.append((_url, _page_titles.get(_url, _url)))

# ── CSS ──
open(os.path.join(OUTDIR,"wiki.css"),"w",encoding="utf-8").write("""
:root{--bg:#f7f6f3;--panel:#fff;--ink:#1d1d1d;--mut:#888;--line:#e2e0db;--accent:#5b2e8e;--link:#1F4E8C;--hover:#ece9e3;--chip:#eee4f7;--th:#f1efe9;--rowline:#efeee9;--rowhover:#fcfbff;--linkline:#aac;--shadow:rgba(0,0,0,.12)}
:root[data-theme=dark]{--bg:#15141a;--panel:#201e28;--ink:#e8e6e1;--mut:#9c99a6;--line:#34313f;--accent:#c4a2f0;--link:#82b4ec;--hover:#2b2836;--chip:#342a48;--th:#272430;--rowline:#2c2936;--rowhover:#262330;--linkline:#566;--shadow:rgba(0,0,0,.5)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15.5px/1.6 Georgia,serif}
#q{position:fixed;top:0;left:0;right:0;z-index:30;width:100%;padding:11px 16px;border:0;border-bottom:1px solid var(--line);font:15px sans-serif;background:var(--panel)}
#results{position:fixed;top:43px;left:0;right:0;background:var(--panel);z-index:29;box-shadow:0 6px 18px var(--shadow);max-height:62vh;overflow:auto;display:none}
#results a{display:block;padding:9px 16px;border-bottom:1px solid var(--rowline);text-decoration:none;color:var(--ink);font:14px sans-serif}
#results a:hover,#results a.sel{background:var(--hover)}#results .t{font-weight:700;color:var(--accent)}#results .s{color:var(--mut);font-size:12.5px}
.wrap{display:flex;max-width:1180px;margin:54px auto 0}
nav{flex:0 0 215px;position:sticky;top:54px;height:calc(100vh - 54px);overflow:auto;padding:16px 12px;border-right:1px solid var(--line);font:13px sans-serif}
nav a{display:block;padding:3px 8px;color:var(--ink);text-decoration:none;border-radius:5px}nav a:hover{background:var(--hover)}nav a.active{background:var(--accent);color:var(--panel)}
.navhead{display:flex;align-items:center;justify-content:space-between;width:100%;font-weight:700;text-transform:uppercase;font-size:10.5px;letter-spacing:1px;color:var(--mut);margin:13px 0 4px;padding:2px 8px;background:none;border:0;cursor:pointer;font-family:sans-serif}
.navgroup:first-child .navhead{margin-top:0}
.navhead:hover{color:var(--ink)}
.navhead .chev{transition:transform .15s;font-size:14px;opacity:.7}
.navgroup:not(.collapsed) .chev{transform:rotate(90deg)}
.navgroup.collapsed .navlinks{display:none}
main{flex:1;padding:8px 30px 80px;min-width:0}
h1{font-size:26px;margin:.2em 0 .6em;border-bottom:2px solid var(--accent);padding-bottom:.2em}
h1 .count,.count{font:13px sans-serif;background:var(--chip);color:var(--accent);padding:2px 9px;border-radius:11px;vertical-align:middle}
h2{font-size:19px;margin:1.2em 0 .4em}h3{font-size:16px;margin:1em 0 .3em;color:var(--ink)}p{margin:.5em 0}
a.term{color:inherit;text-decoration:none;border-bottom:1px dotted var(--linkline)}a.term:hover,a.term:focus{color:var(--link);border-bottom-color:var(--link)}
.termtip{position:absolute;z-index:40;max-width:300px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:8px 11px;font:13px/1.45 sans-serif;box-shadow:0 6px 18px var(--shadow);pointer-events:none}
.termtip b{display:block;margin-bottom:2px}.termtip small{display:block;margin-top:5px;color:var(--mut);font-size:11.5px}
a.boardlink{font:11px sans-serif;font-weight:400;color:var(--mut);text-decoration:none;white-space:nowrap}a.boardlink:hover{color:var(--link)}a.term:hover{background:var(--hover)}
table.pursuits{border-collapse:collapse;width:100%;font:13px sans-serif;background:var(--panel);border:1px solid var(--line);border-radius:8px;overflow:hidden}
table.pursuits th{background:var(--th);text-align:left;padding:7px 9px;font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:var(--mut)}
table.pursuits td{padding:7px 9px;border-top:1px solid var(--rowline);vertical-align:top}table.pursuits tr:hover td{background:var(--rowhover)}
td.nm{font-weight:700;white-space:nowrap;font-family:Georgia,serif}.dim{color:var(--mut)}
table.tacticmatrix{font-size:11.5px;display:block;overflow-x:auto}
table.tacticmatrix th{white-space:nowrap}
table.tacticmatrix tbody th{background:var(--th);font-family:Georgia,serif;text-transform:none;letter-spacing:0;font-size:12px;color:var(--ink);position:sticky;left:0}
table.tacticmatrix td{white-space:nowrap;font-size:11px}
.gate{color:var(--mut);font-size:12px}
ul.cols{columns:2;font:14px sans-serif;list-style:none;padding:0}ul.cols li{margin:3px 0;break-inside:avoid}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.filters input,.filters select,.filters button{height:36px;padding:0 10px;font:14.5px sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:7px}
tr[hidden]{display:none}aside.eg{margin:1em 0;padding:9px 15px;border-left:4px solid var(--accent);background:var(--panel)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;margin-top:1em}
.card{display:flex;flex-direction:column;padding:16px;background:var(--panel);border:1px solid var(--line);border-radius:9px;text-decoration:none;color:var(--ink)}
.card:hover{border-color:var(--accent);box-shadow:0 3px 10px rgba(91,46,142,.1)}.card .ct{font-weight:700;font-size:16px}.card .cn{color:var(--mut);font-size:13px;font-family:sans-serif}
.chain{margin:.4em 0 1em}.chain ul{list-style:none;padding-left:18px;border-left:1px solid var(--line)}.chain>ul{border-left:0;padding-left:0}.chain li{margin:2px 0;font:14px sans-serif}
dl.gloss dt{font-weight:700;color:var(--accent);margin-top:.9em;font-size:16px}dl.gloss dd{margin:.15em 0 0}
a.usedin{color:var(--link);text-decoration:none;font-size:12px;font-style:italic;opacity:.75;white-space:nowrap}a.usedin:hover{opacity:1}
code{background:var(--rowline);padding:1px 5px;border-radius:4px;font-size:.9em}
.mapframe{width:100%;height:78vh;min-height:520px;border:1px solid var(--line);border-radius:9px;background:var(--panel)}
.turnflow{max-width:620px}
.phase{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:8px;padding:12px 16px;margin:0}
.ph-head{font-weight:700;font-size:17px;font-family:Georgia,serif}
.ph-head a{color:var(--accent)!important;border:0!important}
.ph-desc{font-size:14px;margin:4px 0 0;font-family:sans-serif}
.ph-terms{margin-top:7px;font-size:12.5px;font-family:sans-serif}
.ph-terms a{margin-right:4px}
.arrow{text-align:center;color:var(--accent);font-size:20px;margin:6px 0;font-weight:700}
.arrow.loop{font-size:13px;color:var(--mut);font-family:sans-serif;margin-top:10px}
.pagefoot{margin-top:48px;border-top:1px solid var(--line);padding-top:16px;font-family:sans-serif}
.related{font-size:13px;margin-bottom:16px}
.related .rl{color:var(--mut);text-transform:uppercase;letter-spacing:.5px;font-size:11px;font-weight:700;margin-right:6px}
.related a{display:inline-block;margin:3px 6px 3px 0;padding:3px 10px;background:var(--chip);border-radius:12px;border:0!important}
.crumbs{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;font:12px sans-serif;color:var(--mut);margin:0 0 10px}
.crumbs .sep{opacity:.6}.crumbs .pos{margin-left:auto;opacity:.7}
.prevnext{display:flex;justify-content:space-between;gap:12px;font-size:14px}
.pn{padding:8px 14px;border:1px solid var(--line);border-radius:7px;text-decoration:none;color:var(--ink);max-width:46%;border-bottom:1px solid var(--line)!important}
.pn:hover{border-color:var(--accent);background:var(--hover)}
.pn.next{margin-left:auto;text-align:right}
.draftnote{padding:18px 16px 34px;text-align:center;font-family:sans-serif;font-size:12.5px;color:var(--mut)}
.versionstamp{position:fixed;bottom:8px;right:12px;font-family:sans-serif;font-size:11px;color:var(--mut);opacity:.6;pointer-events:none}
/* lore (world.txt) */
h2.wl-group{margin-top:1.6em;text-transform:uppercase;letter-spacing:1px;font-size:15px;color:var(--accent);border-top:1px solid var(--line);padding-top:.8em}
h3.wl-culture{margin-top:1.4em;font-size:22px;color:var(--ink)}
.wl-type{font:12px sans-serif;color:var(--mut);text-transform:uppercase;letter-spacing:.6px;margin:-.2em 0 .6em}
h3.wl-sub{font-size:15px;color:var(--ink);text-transform:uppercase;letter-spacing:.5px;margin:1.2em 0 .3em}
h4.wl-label{font:11px sans-serif;text-transform:uppercase;letter-spacing:1px;color:var(--mut);margin:1em 0 .2em}
dl.wl-defs{margin:.3em 0 1em}dl.wl-defs dt{font-weight:700;font-family:Georgia,serif;color:var(--ink);margin-top:.5em}
dl.wl-defs dd{margin:.1em 0 0;color:var(--ink)}
table.wl-attrs{max-width:640px;margin:.4em 0 1em}
table.wl-table{max-width:560px}
table.kv{border-collapse:collapse;width:100%;font:13.5px sans-serif;background:var(--panel);border:1px solid var(--line);border-radius:8px;overflow:hidden}
table.kv th{background:var(--th);text-align:left;padding:6px 10px;color:var(--mut);font-weight:700;white-space:nowrap;vertical-align:top;width:1%}
table.kv td{padding:6px 10px;border-top:1px solid var(--rowline);vertical-align:top}
figure.lore-map{margin:0 0 1.4em;text-align:center}
figure.lore-map img{max-width:100%;height:auto;border:1px solid var(--line);border-radius:10px;box-shadow:0 2px 10px var(--shadow)}
figure.lore-map figcaption{font:12px sans-serif;color:var(--mut);margin-top:.5em;font-style:italic}
.topbtns{position:fixed;top:0;right:0;z-index:31;height:43px;display:flex;align-items:center;gap:3px;padding-right:8px}
.topbtns button{height:32px;min-width:34px;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:7px;font-size:15px;cursor:pointer;line-height:1}
.topbtns button:hover{border-color:var(--accent)}
.gamesw{display:flex;margin-right:6px;border:1px solid var(--line);border-radius:7px;overflow:hidden;background:var(--panel);font:700 13px sans-serif}
.gamesw>*{padding:0 11px;height:30px;line-height:30px;color:var(--ink);text-decoration:none;white-space:nowrap}
.gamesw a:hover{background:var(--hover)}.gamesw .on{background:var(--accent);color:var(--panel)}
@media(max-width:760px){.gamesw{margin-right:3px;font-size:12px}.gamesw>*{padding:0 7px}}
.topbtns button.on{background:var(--accent);color:var(--panel);border-color:var(--accent)}
body.game-mode .navgroup:not([data-group^=rules]):not([data-group=reference]){display:none}
html.game-pending .navgroup:not([data-group^=rules]):not([data-group=reference]){display:none}
#q{padding-right:92px}
#navtoggle{display:none}
@media(max-width:760px){
  .wrap{flex-direction:column;margin-top:44px}
  #navtoggle{display:flex;align-items:center;justify-content:center;position:fixed;top:0;left:0;z-index:31;height:44px;width:50px;border:0;border-right:1px solid var(--line);background:var(--panel);font-size:20px;line-height:1;cursor:pointer;color:var(--ink)}
  #q{padding-left:58px}
  nav{position:static;height:auto;flex:none;border-right:0;border-bottom:1px solid var(--line);display:none}
  body.nav-open nav{display:block}
}
""")

# ── home ──
def _home():
    out=["<h1>Renown</h1>"]
    def block(title,links): out.append(f"<h2>{html.escape(title)}</h2><div class='cards'>"+"".join(f"<a class='card' href='{u}'><span class='ct'>{html.escape(l)}</span></a>" for u,l in links)+"</div>")
    for _g,label,rows in RULE_PARTS:
        block(label,[(u,l) for u,l in rows if u!="index.html"])
    block(_PT,[("pursuits.html",f"All {_PT}"),("paths.html","Build Paths"),*([(ROOTS_URL,ROOTS_TITLE)] if ROOTS_URL else [])])
    block("Reference",[("glossary.html","Glossary"),("equipment-ref.html","Equipment"),("keywords-ref.html","Combat Keywords"),("reference-tables.html","Reference Tables")])
    more=([(BOARD_PAGE,BOARD_TITLE)] if BOARD_URL else [])+([(MAPGEN_PAGE,MAPGEN_TITLE)] if MAPGEN_URL else [])+[(u,"Lore" if i==0 else l) for i,(u,l) in enumerate(LORE_NAV)]
    if more: block("Play and Lore",more)
    return "".join(out)
open(os.path.join(OUTDIR,"index.html"),"w",encoding="utf-8").write(page("Renown Rules",_home(),"index.html"))

# ── search.js ──
js="""const IDX=__IDX__;const q=document.getElementById('q'),box=document.getElementById('results');let sel=-1,cur=[];
q.addEventListener('input',()=>{const v=q.value.toLowerCase().trim();sel=-1;if(v.length<2){box.style.display='none';return;}
cur=IDX.map(d=>{const t=d.title.toLowerCase(),x=d.text.toLowerCase();let s=0;if(t===v)s=100;else if(t.startsWith(v))s=60;else if(t.includes(v))s=40;else if(x.includes(v))s=15;return{d,s};}).filter(o=>o.s>0).sort((a,b)=>b.s-a.s).slice(0,14);
if(!cur.length){box.innerHTML='<a><span class=s>No matches</span></a>';box.style.display='block';return;}
box.innerHTML=cur.map((o,i)=>`<a href="${o.d.url}" data-i="${i}"><span class="t">${o.d.title}</span> <span class="s">${o.d.text.slice(0,80).replace(/</g,'&lt;')}…</span></a>`).join('');box.style.display='block';});
q.addEventListener('keydown',e=>{const a=box.querySelectorAll('a');if(e.key==='ArrowDown')sel=Math.min(sel+1,a.length-1);else if(e.key==='ArrowUp')sel=Math.max(sel-1,0);else if(e.key==='Enter'&&cur.length){location.href=cur[Math.max(sel,0)].d.url;return;}else return;a.forEach((el,i)=>el.classList.toggle('sel',i===sel));e.preventDefault();});
document.addEventListener('click',e=>{if(e.target!==q)box.style.display='none';});"""
for _e in search_index:
    _n=_e["title"]; _p=rd.display_text(rd.display(_n)); _x=rd.display_text(_e["text"])
    if _p!=_n: _e["title"]=_p
    _e["text"]=_x+("" if _n in _x or _p==_n else " "+_n)
open(os.path.join(OUTDIR,"search.js"),"w",encoding="utf-8").write(js.replace("__IDX__",json.dumps(search_index)))

open(os.path.join(OUTDIR,"ui.js"),"w",encoding="utf-8").write(r"""
(function(){
  var root=document.documentElement, body=document.body;
  // theme toggle (head script already applied the stored/default theme)
  var tb=document.getElementById('theme');
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}}
  if(tb)tb.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark')});
  // the switch to the other game keeps the place on the page
  var sw=document.querySelector('.gamesw a');
  if(sw)sw.addEventListener('click',function(){var u=sw.getAttribute('href').split('#')[0];if(!/index\.html$/.test(u))sw.setAttribute('href',u+location.hash);});
  // game mode: rules + reference only
  var gm=document.getElementById('gamemode');
  function setGame(on){body.classList.toggle('game-mode',on);if(gm)gm.classList.toggle('on',on);root.classList.remove('game-pending');try{localStorage.setItem('gamemode',on?'1':'0')}catch(e){}}
  var gs=false;try{gs=localStorage.getItem('gamemode')==='1'}catch(e){}
  setGame(gs);
  if(gm)gm.addEventListener('click',function(){setGame(!body.classList.contains('game-mode'))});
  // collapsible nav groups (persisted)
  var KEY='navcollapsed', collapsed;
  try{collapsed=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){collapsed=null}
  var first=(collapsed===null); if(first)collapsed=[];
  var groups=[].slice.call(document.querySelectorAll('.navgroup'));
  groups.forEach(function(g){ if(collapsed.indexOf(g.dataset.group)>=0)g.classList.add('collapsed'); });
  var act=document.querySelector('nav a.active');
  if(act){var ag=act.closest('.navgroup'); if(ag)ag.classList.remove('collapsed');}
  function persist(){var c=groups.filter(function(g){return g.classList.contains('collapsed')}).map(function(g){return g.dataset.group});try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
  if(first)persist();
  groups.forEach(function(g){var h=g.querySelector('.navhead'); if(h)h.addEventListener('click',function(){g.classList.toggle('collapsed');persist();});});
  // term hover cards: the definition's first sentence + where it lives; on touch, first tap shows it, second follows the link
  var tip=null, shown=null, touch=window.matchMedia&&window.matchMedia('(hover: none)').matches;
  function hide(){if(tip)tip.remove();tip=null;shown=null;}
  function show(a){hide();if(!a.dataset.def)return;tip=document.createElement('div');tip.className='termtip';
    var b=document.createElement('b');b.textContent=a.textContent;var p=document.createElement('div');p.textContent=a.dataset.def;
    var w=document.createElement('small');w.textContent=a.dataset.where||'';tip.appendChild(b);tip.appendChild(p);tip.appendChild(w);body.appendChild(tip);
    var r=a.getBoundingClientRect(),x=Math.max(8,Math.min(r.left+window.scrollX,window.scrollX+document.documentElement.clientWidth-tip.offsetWidth-8)),
        y=r.bottom+window.scrollY+6;if(r.bottom+tip.offsetHeight+12>window.innerHeight)y=r.top+window.scrollY-tip.offsetHeight-6;
    tip.style.left=x+'px';tip.style.top=y+'px';shown=a;}
  document.addEventListener('mouseover',function(e){var a=e.target.closest&&e.target.closest('a.term');if(!touch&&a&&a!==shown)show(a);});
  document.addEventListener('mouseout',function(e){var a=e.target.closest&&e.target.closest('a.term');if(!touch&&a&&!a.contains(e.relatedTarget))hide();});
  document.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('a.term'))show(e.target);});
  document.addEventListener('focusout',function(e){if(e.target.matches&&e.target.matches('a.term'))hide();});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.term');
    if(touch&&a&&a.dataset.def&&shown!==a){e.preventDefault();show(a);return;} if(!a)hide();});
  window.addEventListener('scroll',function(){if(!touch)hide();},{passive:true});
  // the Holdings filters; the address keeps them (pursuits.html#d=Piety&t=Rising)
  var F=[].slice.call(document.querySelectorAll('[data-f]')); if(F.length){
    var rows=[].slice.call(document.querySelectorAll('table.pursuits tbody tr'));
    var run=function(set){var v={},n=0;F.forEach(function(f){v[f.dataset.f]=f.value.trim()});
      rows.forEach(function(r){var s=r.dataset,ok=(!v.d||s.d.split(' ').indexOf(v.d)>=0)&&(!v.t||s.t===v.t)&&(!v.y||s.y===v.y)&&(!v.q||r.textContent.toLowerCase().indexOf(v.q.toLowerCase())>=0);r.hidden=!ok;if(ok)n++;});
      document.getElementById('count').textContent=n;
      if(set)history.replaceState(null,'','#'+F.filter(function(f){return f.value.trim()}).map(function(f){return f.dataset.f+'='+encodeURIComponent(f.value.trim())}).join('&'));};
    var read=function(){location.hash.slice(1).split('&').forEach(function(p){var i=p.indexOf('='),f=F.filter(function(f){return f.dataset.f===p.slice(0,i)})[0];if(f)f.value=decodeURIComponent(p.slice(i+1));});run();};
    F.forEach(function(f){f.addEventListener('input',function(){run(true)})});
    document.getElementById('clear').addEventListener('click',function(){F.forEach(function(f){f.value=''});run(true)});
    window.addEventListener('hashchange',read);read();}
})();
""")

# ════════════ POST-PROCESS: prev/next + related footers ════════════
import glob, collections

# reading order for prev/next = the rule section order (from RULES.md) + key pages
order = ["index.html"] + RULE_SEQ   # rule pages in WIKI_ORDER
order += ["pursuits.html"] + [f"type-{slug(t)}.html" for t in TYPE_ORDER if t in by_type]
order += ["paths.html", "glossary.html"]
order += [uu for uu, _ in LORE_NAV]
order = [p for p in order if _os.path.exists(_os.path.join(OUTDIR, p))]

titles = {}  # url -> display title (pull from <title> or <h1>)
pagetext = {}  # url -> plaintext
pagelinks = {}  # url -> set of internal hrefs

for u in order:
    html_src = open(_os.path.join(OUTDIR, u), encoding="utf-8").read()
    mt = re.search(r"<h1[^>]*>(.*?)</h1>", html_src, re.S)
    if mt:
        # drop the count badge span, then strip tags
        h1 = re.sub(r"<span class='count'>.*?</span>", "", mt.group(1), flags=re.S)
        titles[u] = html.unescape(re.sub(r"<[^>]+>", "", h1)).strip()
    else:
        tt = re.search(r"<title>(.*?) \u2014 Renown</title>", html_src)
        titles[u] = html.unescape(tt.group(1)).strip() if tt else u
    body = re.search(r"<main>(.*?)</main>", html_src, re.S)
    bd = body.group(1) if body else ""
    pagetext[u] = re.sub(r"<[^>]+>", " ", bd)
    pagelinks[u] = set(re.findall(r"href='([a-z0-9\-]+\.html)", bd)) | set(re.findall(r'href="([a-z0-9\-]+\.html)', bd))

# term frequency across pages (for rarity weighting)
term_pages = collections.defaultdict(set)
present = {}
for u in order:
    txt = pagetext[u]
    found = set(t for t in TERMS if re.search(r"\b"+re.escape(t)+r"\b", txt))
    present[u] = found
    for t in found:
        term_pages[t].add(u)

def related_for(u):
    # score other pages by shared distinctive terms (rarer term = higher weight) + direct links
    scores = collections.Counter()
    for t in present[u]:
        npg = len(term_pages[t])
        if npg < 2 or npg > 18:  # skip ubiquitous or unique terms
            continue
        w = 1.0 / npg
        for other in term_pages[t]:
            if other != u:
                scores[other] += w
    # boost pages this page directly links to
    for lnk in pagelinks[u]:
        if lnk in titles and lnk != u:
            scores[lnk] += 0.5
    ranked = [p for p,_ in scores.most_common(6)]
    return ranked

for i, u in enumerate(order):
    prev_u = order[i-1] if i > 0 else None
    next_u = order[i+1] if i < len(order)-1 else None
    rel = related_for(u)
    foot = ['<div class="pagefoot">']
    if rel:
        chips = " ".join(f"<a class='term' href='{r}'>{html.escape(titles[r])}</a>" for r in rel)
        foot.append(f"<div class='related'><span class='rl'>Related:</span> {chips}</div>")
    nav_links = []
    if prev_u: nav_links.append(f"<a class='pn prev' href='{prev_u}'>\u2190 {html.escape(titles[prev_u])}</a>")
    if next_u: nav_links.append(f"<a class='pn next' href='{next_u}'>{html.escape(titles[next_u])} \u2192</a>")
    if nav_links:
        foot.append(f"<div class='prevnext'>{''.join(nav_links)}</div>")
    foot.append("</div>")
    footer_html = "".join(foot)
    _p = _os.path.join(OUTDIR, u)
    html_src = open(_p, encoding="utf-8").read()
    html_src = html_src.replace("</main>", footer_html + "</main>", 1)
    # Atomic write with retry: OneDrive can lock a file mid-rewrite and leave it
    # truncated to 0 bytes. Write to a temp file, then replace, retrying on lock.
    import time as _time
    for _attempt in range(5):
        try:
            _tmp = _p + ".tmp"
            with open(_tmp, "w", encoding="utf-8") as _fh:
                _fh.write(html_src)
                _fh.flush()
                _os.fsync(_fh.fileno())
            _os.replace(_tmp, _p)   # atomic on Windows
            break
        except (PermissionError, OSError):
            _time.sleep(0.3)
    else:
        # last resort: direct write
        with open(_p, "w", encoding="utf-8") as _fh:
            _fh.write(html_src)


# emit an empty .nojekyll so GitHub Pages serves files as-is (no Jekyll front-matter leak)
open(_os.path.join(OUTDIR, ".nojekyll"), "w").close()
print(f"wiki -> {OUTDIR}/index.html")
print(f"  {len(sections_live)} rule pages ({len(EMPTY_SECTIONS)} blank parents skipped) | {len([t for t in TYPE_ORDER if t in by_type])} type pages | "
      f"paths | {len(rd.GLOSSARY)} glossary | {len(search_index)} search")