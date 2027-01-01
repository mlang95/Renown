#!/usr/bin/env python3
"""build_wiki.py - the wiki: the rulebook, look-up pages, every Holding, the world and the video game, as linked HTML pages.

  index.html                       home
  rules-<chapter>.html             one page per rulebook chapter, in the printed order
  teaching-guide.html              ../TEACHING_GUIDE.md
  quick-reference.html             the rulebook's tables on one page
  equipment-ref.html               gear and what its keywords do
  infrastructure-ref.html          Infrastructure and Wonders (full game)
  glossary.html                    every term, by the name players read
  pursuits.html                    every Holding in one table, with filters
  holdings-by-domain.html          every Holding once, by the Domain it needs, as in the rulebook (the video game links to a row here)
  holdings-by-root.html            one chart per root, as the video game's Reference > Holding tree
  paths.html                       the Holdings that lead to each Monument
  cultures.html, lore*.html        the Cultures and the world
  board.html, maps.html            the video game and the map generator
Tables come from docx_tables.py, as in the printed rulebook. A page name from before the publisher pass forwards to where its text went (MOVED).

Usage: python build_wiki.py [RULES.md] [out_dir]
"""
import sys, os, re, html, json, shutil
sys.path.insert(0, ".")
import renown_data as rd
import wiki_markers as wm, docx_tables as dt, rule_numbers as rn
INFRA_ON = getattr(rd, "INFRA_ON", True)
FULL = INFRA_ON
_VERSION = str(getattr(rd, "VERSION", "")); _DRAFT_NOTE = str(getattr(rd, "DRAFT_NOTE", ""))
BG = os.environ.get("RENOWN_GAME") == "boardgame"; BOTH = os.environ.get("RENOWN_WIKI_BOTH") == "1"      # BOTH: build_wiki_both.py makes the wiki of each game, with a switch on every page
D = rd.display_text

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
DOMAINS = ["Prowess", "Cunning", "Piety", "Industry"]
TIERS = ["Rising", "Established", "Sovereign"]
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
WROTE = set()
def write(name, text): WROTE.add(name); open(os.path.join(OUTDIR, name), "w", encoding="utf-8").write(text)

# ════════════ THE RULEBOOK, SPLIT INTO CHAPTERS ════════════
raw = open(SRC, encoding="utf-8").read()
rn.number_md(raw, mode="plain")                                         # fills rn.ANCHORS from the whole file: id -> (number, section title)
RULES = rn.RULE_RE.sub("", rn.conditionals(raw))
RULES = rn.SEE_RE.sub("\ue000\\1\ue001", RULES)                         # cross-references become links once the pages are known
CHAPTERS = [(p[:p.index("\n")].strip(), p) for p in re.split(r"(?m)^# (?=\S)", RULES)[1:]]      # [(title, text without the "# ")]
LOOKUP = {"Renown": "index.html", "Glossary": "glossary.html", "Holdings": "pursuits.html", "Equipment": "equipment-ref.html", "Index": None}   # these have pages of their own
CH_PAGE = {t: LOOKUP.get(t, f"rules-{slug(t)}.html") for t, _ in CHAPTERS}
SECTION = {}                                                            # heading slug -> (page, heading)
for _t, _b in CHAPTERS:
    SECTION.setdefault(slug(_t), (CH_PAGE[_t], _t))
    for _h in re.findall(r"(?m)^#{2,6}\s+(.+?)\s*$", _b): SECTION.setdefault(slug(_h), (CH_PAGE[_t], _h))
PRINTED = {rd.display_md(h): s for s, (_, h) in SECTION.items()}            # a heading's anchor comes from the name in the rules file, whatever players read
def at(s):                                                              # "voting" -> "rules-the-court.html#voting"
    pg, h = SECTION[s]
    return pg if pg and CH_PAGE.get(h) == pg else f"{pg}#{s}"

# ════════════ NAMES THAT LINK ════════════
TERMS = {}                                                              # data or printed name -> (page, anchor, what its card says on hover, where that is from)
def reg(name, to, text="", where=""):
    pg, _, a = to.partition("#")
    for n in (name, rd.display(name) if name in rd.NODES else D(name)):
        if n and n not in TERMS: TERMS[n] = (pg, a, str(text or ""), where)
HOLD_PAGE, ROOT_PAGE = "holdings-by-domain.html", "holdings-by-root.html"      # a Holding's name links to its row on the first
for _n, _d in rd.NODES.items(): reg(_n, f"{HOLD_PAGE}#{slug(_n)}", _d.get("innate"), "Holding")
GLOSS_ALL = dict(rd.GLOSSARY)       # the video game's glossary is the same one (MORALE_GLOSSARY is design notes: Jan 1 2027, no longer listed)
for _n, _d in GLOSS_ALL.items(): reg(_n, f"glossary.html#{slug(_n)}", _d, "Glossary")
if INFRA_ON:
    for _n, _d in rd.INFRASTRUCTURE.items(): reg(_n, f"infrastructure-ref.html#{slug(_n)}", _d.get("empire_bonus"), "Infrastructure")
for _n, _d in rd.ACTIONS.items(): reg(_n, f"{SECTION['actions'][0]}#act-{slug(_n)}", _d.get("effect"), f"{_d.get('domain')} action")
for _n, _d in rd.TREATIES.items(): reg(_n, at("treaties-alliances"), _d.get("effect"), "Treaty")
for _n, _d in rd.EDICTS.items():
    if not _d.get("deprecated"): reg(rd.renown_name(_n), at("how-to-win-renown"), _d.get("requirement"), "Renown")
for _tiers in rd.DOMAIN_BOARD.values():                                 # "Grand Vizier: …" -> the Standing's name
    for _x in _tiers.values():
        if isinstance(_x, str) and ":" in _x and len(_x.split(":", 1)[0].strip()) > 2: reg(_x.split(":", 1)[0].strip(), at("domains-standings"), _x.split(":", 1)[1].strip(), "Domain Standing")
for _n in rd.TERRAIN: reg(_n, at("territory-terrain"), rd.TERRAIN[_n].get("Effect"), "Terrain")
for _k in ("faith", "doubt"):
    for _n, _d in rd.PO_MODIFIERS.get(_k, {}).items(): reg(_n, at("public-order-modifiers"), _d, "Public Order modifier")
for _n, _s in {"Vassalization": "vassalization", "Tactic Matrix": "tactic-matrix", "Court Session": "court-sessions", "Court Sessions": "court-sessions",
               "Bandit Mechanics": "what-bandits-do", "Public Order Modifiers": "public-order-modifiers"}.items():
    if _s in SECTION: reg(_n, at(_s))
for _n in WORLD_CULTURES: reg(_n, f"lore-cultures.html#{slug(_n)}", where="Lore")
for _p in WORLD_PLACES:
    if _p.get("name"): reg(_p["name"], "lore-map.html#geo-" + slug(_p["name"]), where="Lore")
if getattr(rd, "HERITAGES", False):
    for _n in rd.FACTIONS: reg(_n, f"factions.html#{slug(_n)}", where="Heritage")

# Glossary keys written as patterns ("Prepared [Action] X", "Immune [keyword]", "[Domain] Authority +X") never appear as such in the text.
# Their stem links where the text fills the slot: a number (or X) after it for a value slot ("Faith +2"), a capitalised word for a [keyword] /
# [Action] slot ("Immune Local Unrest"). A stem that is already a term of its own is left alone.
_ALIAS_LOOK, _low = {}, {t.lower() for t in TERMS}
for _k in sorted(GLOSS_ALL, key=lambda k: k.startswith("[")):           # "Authority X" before "[Domain] Authority +X"
    _m = re.match(r"^(?:\[[^\]]+\]\s+)?(.+?)\s+(\[[^\]]+\]|[+\-−]?X)(?:\s|$)", _k)
    if not _m or _m.group(1).strip().lower() in _low: continue
    _stem = _m.group(1).strip(); _low.add(_stem.lower())
    TERMS[_stem] = ("glossary.html", slug(_k), str(GLOSS_ALL[_k]), "Glossary")
    _ALIAS_LOOK[_stem] = r"(?=\s+(?-i:[A-Z]))" if _m.group(2).startswith("[") else r"(?=\s+(?:[+\-−]\s*)?(?:\d|X\b))"
for _w, _k in (getattr(rd, "GLOSSARY_POINTERS", {}) or {}).items():     # words that link to another entry ("Vassalize" -> Vassal)
    if _k in GLOSS_ALL: TERMS[_w] = ("glossary.html", slug(_k), str(GLOSS_ALL[_k]), "Glossary")
TERM_RE = re.compile(r"\b(" + "|".join(re.escape(t) + _ALIAS_LOOK.get(t, "") for t in sorted(TERMS, key=lambda t: -len(t))) + r")\b", re.I)
_LOWER = {t.lower(): t for t in TERMS}
HOME = {}                                                               # glossary term -> the section its rule is in ("in the rules" on its entry; not linked there)
for _n, _v in (getattr(rd, "GLOSSARY_SEE", None) or {}).items():
    _a = rn.ANCHORS.get(_v[1] if isinstance(_v, tuple) else _v)
    if _a and slug(_a[1]) in SECTION: HOME[_n] = slug(_a[1])
# everyday words that are glossary keys stay plain; so does an equipment name that opens with a keyword ("Articulated Plate")
WIKI_NOLINK = {str(x).lower() for x in getattr(rd, "WIKI_NOLINK", ())}
_ITEM_NAMES = sorted({str(rd.display(n)).lower() for _d in ("WEAPONS", "RANGED", "ARMORS", "SHIELDS") for n in (getattr(rd, _d, {}) or {}) if n and " " in str(rd.display(n))}, key=len, reverse=True)


def _norm(t):                                                           # one key per family: Settlements -> settlement, Reach X -> reach
    t = re.sub(r"\s+x$", "", t.lower().strip())
    return t[:-1] if t.endswith("s") and not t.endswith("ss") else t
def _first_sentence(s):
    s = " ".join(re.sub(r"\*\*|__|\*|`", "", re.sub(r"\{\{[^}]*\}\}", "", str(s or ""))).split())
    m = re.match(r"(.+?[.!?])(?:\s|$)", s); s = m.group(1) if m else s
    return D(s if len(s) <= 240 else s[:237].rstrip() + "…")
def _names(matched, heads, whole=False):                                # is the term named by one of these headings?
    base = re.escape(_norm(matched))
    return any((re.fullmatch if whole else re.search)((base if whole else r"\b" + base) + r"(?:s|es)?" + ("" if whole else r"\b"), h.lower().strip()) for h in heads if h)


def _link_text(text, page, anchor, ctx):
    def repl(m):
        t = m.group(1); key = _LOWER.get(t.lower())
        if key is None or key.lower() in WIKI_NOLINK or t[0].islower(): return t                                                   # the rules capitalise their terms: "cast a vote" isn't Cast
        rest = m.string[m.start(1):m.start(1) + 40].lower()
        if any(rest.startswith(n) and len(n) > len(t) for n in _ITEM_NAMES): return t
        url, a, tip, where = TERMS[key]
        if ctx["lore"] and (t != key or where not in ("Lore", "Holding") or (where == "Holding" and " " not in t)): return t      # the lore links names, not rules words
        if url == page and (not a or a == anchor): return t
        href = url + (f"#{a}" if a else "")
        if ctx["seen"] is not None:
            if HOME.get(key) == slug(ctx["sec"]) or _names(t, (ctx["sec"], ctx["page"]), whole=bool(ctx["tbl"])): return t        # this section is the term's home
            if href in ctx["seen"] or _norm(t) in ctx["seen"]: return t                                                            # once per section
            ctx["seen"].update((href, _norm(t)))
        tip = _first_sentence(tip); tip = f' data-def="{html.escape(tip, quote=True)}" data-where="{html.escape(D(where), quote=True)}"' if tip else ""
        return f'<a class="term" href="{href}"{tip}>{t}</a>'
    return TERM_RE.sub(repl, text)


_TAG_SPLIT = re.compile(r"(<[^>]+>)")
def autolink(markup, page=None, anchor=None, lore=False):
    """Link terms in finished HTML: only text between tags, never inside a link or a heading, once per heading section (in a table: once per row)."""
    out, in_a, in_h, htext, saved = [], 0, 0, [], []
    ctx = {"seen": set(), "sec": "", "page": "", "tbl": 0, "lore": lore}
    for p in _TAG_SPLIT.split(markup):
        if p.startswith("<") and p.endswith(">"):
            t = p[1:3].lower()
            if t in ("a ", "a>"): in_a += 1
            elif p[:3].lower() == "</a": in_a = max(0, in_a - 1)
            elif re.match(r"<(h[1-6]|svg)[\s>]", p, re.I): in_h += 1; htext = []
            elif re.match(r"</(h[1-6]|svg)>", p, re.I):
                in_h = max(0, in_h - 1)
                if p[2] in "hH": ctx["sec"] = html.unescape("".join(htext)).strip(); ctx["page"] = ctx["page"] or ctx["sec"]; ctx["seen"] = set()
            elif p[:6].lower() == "<table": saved.append(ctx["seen"]); ctx["seen"] = set(); ctx["tbl"] += 1
            elif p[:7].lower() == "</table": ctx["seen"] = saved.pop() if saved else set(); ctx["tbl"] = max(0, ctx["tbl"] - 1)
            elif ctx["tbl"] and p[:3].lower() == "<tr": ctx["seen"] = set()
            out.append(p)
        elif in_h: htext.append(p); out.append(p)
        else: out.append(p if in_a or not p.strip() or p.strip() in getattr(rd, "_DISPLAY_KEEP", ()) else _link_text(p, page, anchor, ctx))
    return "".join(out)


def md_inline(s):
    s = html.escape(s)
    s = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", s); s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"`(.+?)`", r"<code>\1</code>", re.sub(r"\*(.+?)\*", r"<em>\1</em>", s))
def _see(m):
    r = rn.ANCHORS.get(m.group(1))
    if not r or slug(r[1]) not in SECTION: print(f"  WARN cross-reference to nothing: {m.group(1)}"); return m.group(1)
    return f"<a class='see' href='{at(slug(r[1]))}'>{html.escape(r[1])}</a>"
def md_html(md, page):
    """Rules text as HTML (wiki_markers.to_html, shared with the video game's Reference tab): terms linked, headings with their printed number."""
    h = wm.to_html(wm.preprocess_inline(md), md_inline, lambda lvl, t: f"<h{lvl} id='{PRINTED.get(t, slug(t))}'>{md_inline(t)}</h{lvl}>")
    h = autolink(re.sub("\ue000([^\ue001]+)\ue001", _see, h), page)
    def num(m):
        a = rn.ANCHORS.get(m.group(2))
        return m.group(0) + (f"<span class='num'>{a[0]}</span>" if a and a[0] and page != "teaching-guide.html" else "")
    return re.sub(r"<h([1-3]) id='([^']+)'>", num, h)

# ── MAP GENERATOR (external HTML tool, copied in verbatim) ──
# Looks for the standalone map-generator page shipped alongside mapgen.py and
# mirrors its whole folder into the wiki so relative js/css/img paths survive.
import shutil as _sh, glob as _gl
# CE layout: build_wiki.py runs from CE\references, the app lives in CE\mapgen.
_HERE = os.path.dirname(os.path.abspath(__file__))
MAPGEN_DIRS = [os.environ.get("RENOWN_MAPGEN_DIR", ""),
               os.path.join(_HERE, "..", "mapgen"),   # CE\references -> CE\mapgen
               "../mapgen", "mapgen", "../CE/mapgen"]
MAPGEN_ENTRY = "renown-maps.html"      # build_mapapp.py output (app_shell.html is its template)
MAPGEN_SRC = "renown-maps_boardgame.html" if BG else MAPGEN_ENTRY   # one per game
MAPGEN_PAGE = "maps.html"              # wiki page that hosts it
MAPGEN_BUILD = os.environ.get("RENOWN_MAPGEN_BUILD", "") == "1"  # re-run build_mapapp.py first
MAPGEN_URL = None                      # e.g. "mapgen/renown-maps.html"
MAPGEN_TITLE = "Map Generator"
_ASSET_RE = re.compile(r"""(?:src|href)\s*=\s*["']([^"':#?]+\.(?:js|css|png|jpg|jpeg|svg|gif|webp|json|woff2?))["']""", re.I)
for _d in MAPGEN_DIRS:
    if not _d or not os.path.isfile(os.path.join(_d, MAPGEN_SRC)):
        continue
    if MAPGEN_BUILD and os.path.isfile(os.path.join(_d, "build_mapapp.py")):
        import subprocess as _sp
        _cmd = [sys.executable, "build_mapapp.py"]
        if os.environ.get("RENOWN_CODE_DIR"):
            _cmd += ["--data", os.environ["RENOWN_CODE_DIR"]]
        print(f"  [map generator] build_mapapp.py -> rc={_sp.run(_cmd, cwd=_d).returncode}")
    _srcf = os.path.join(_d, MAPGEN_SRC)
    # stale check: output older than any of its inputs
    _ins = [p for p in ("app_shell.html","gen.js",MAPGEN_SRC.replace("renown-maps","presets").replace(".html",".js"),"build_mapapp.py","region_presets.py","../sprites.py","../references/atlas_art.py","../references/board/js/61_atlas.js")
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

# ── the video game (built by gen_settlement_board.py, in this folder) ──
BOARD_ENTRY, BOARD_PAGE, BOARD_URL = "settlement_board.html", "board.html", None
BOARD_SRC = "settlement_board_boardgame.html" if BG else BOARD_ENTRY     # one per game
_b = os.path.join(_HERE, BOARD_SRC)
if os.path.isfile(_b):   # the wiki's copy links to its sibling pages; the server's copy links to the hosted wiki
    _bh = open(_b, encoding="utf-8").read().replace("/*__WIKI_LOCAL__*/false", "/*__WIKI_LOCAL__*/true", 1)
    _other = ("../" if BG else "boardgame/") + BOARD_ENTRY if BOTH else ""
    write(BOARD_ENTRY, re.sub(r'/\*__OTHER_GAME__\*/"[^"]*"', '/*__OTHER_GAME__*/"' + _other + '"', _bh, count=1)); BOARD_URL = BOARD_ENTRY
    print(f"  [board] {os.path.normpath(_b)} -> {OUTDIR}/{BOARD_URL}")
else: print(f"  [board] {BOARD_SRC} not found in {_HERE} - run gen_settlement_board.py first")
def board_link(name):
    """Opens that Holding / Infrastructure / Wonder in the video game."""
    from urllib.parse import quote
    return f" <a class='boardlink' href='{BOARD_PAGE}#h={quote(name, safe='')}' title='Open it in the video game'>\u2197</a>" if BOARD_URL else ""
TREE_PDF = "holding_tree.pdf"                                           # holding_tree_sheet.py's sheet
import subprocess as _spt
if _spt.run([sys.executable, os.path.join(_HERE, "holding_tree_sheet.py"), os.path.abspath(os.path.join(OUTDIR, TREE_PDF)), "--data", os.path.abspath(rd.__file__)], cwd=_HERE, stdout=_spt.DEVNULL).returncode:
    print("  [tree] holding_tree_sheet.py failed: no Holding tree PDF")

# ════════════ PAGE FRAME ════════════
BOOK = [(CH_PAGE[t], (rn.ANCHORS.get(slug(t)) or ("",))[0], t) for t, _ in CHAPTERS if t not in LOOKUP]
LORE_TITLE = {"lore.html": "Vaelohk", "lore-map.html": "The Map of Vaelohk", "lore-cultures.html": "The Fifteen", "lore-ages.html": "The Timeline", "lore-darkness.html": "The Age of Darkness"}
NAV = [   # (group id, label, [(page, number, name)], open at first)
    ("learn", "Learn", [("index.html", "", "Home"), ("teaching-guide.html", "", "Teaching Guide")], True),
    ("rules", "Rulebook", BOOK, True),
    ("lookup", "Look Up", [("quick-reference.html", "", "Quick Reference"), ("equipment-ref.html", "", "Equipment & Keywords")]
     + ([("infrastructure-ref.html", "", "Infrastructure List")] if INFRA_ON else []) + ([("factions.html", "", "Heritages")] if getattr(rd, "HERITAGES", False) else []) + [("glossary.html", "", "Glossary")], True),
    ("holdings", "Holdings", [("pursuits.html", "", "All Holdings"), (HOLD_PAGE, "", "By Domain"), (ROOT_PAGE, "", "By Root"), ("paths.html", "", "Paths to Monuments")], False),
    ("world", "The World", [("cultures.html", "", "Cultures")] + [(u, "", LORE_TITLE.get(u, l)) for u, l in LORE_NAV], False),
    ("play", "Play", ([(BOARD_PAGE, "", "Video Game")] if BOARD_URL else []) + ([(MAPGEN_PAGE, "", MAPGEN_TITLE)] if MAPGEN_URL else []), True)]
def nav(current):
    out = []
    for gid, label, rows, start in NAV:
        if not rows: continue
        links = "".join(f"<a href='{u}'{' class=active' if u == current else ''}>" + (f"<i>{n}</i>" if n else "") + f"{html.escape(t)}</a>" for u, n, t in rows)
        out.append(f"<div class='navgroup{'' if start else ' shut'}' data-group='{gid}'><button type='button' class='navhead'>{label}<span class='chev'>\u203a</span></button><div class='navlinks'>{links}</div></div>")
    return "".join(out)
SEQ = [[u for u, _, _ in NAV[0][2]] + [u for u, _, _ in BOOK], [u for u, _, _ in NAV[3][2]], [u for u, _, _ in NAV[4][2]]]      # reading orders, for Previous / Next
NAME = {u: (f"{n} {t}" if n else t) for _, _, rows, _ in NAV for u, n, t in rows}


def labels(body):
    """Each table cell carries its column's name, so a phone can show a row as a list (wiki.css)."""
    def table(m):
        heads = [html.escape(re.sub(r"<[^>]+>", "", h).strip(), quote=True) for h in re.findall(r"<th[^>]*>(.*?)</th>", (re.search(r"<thead>(.*?)</thead>", m.group(0), re.S) or [None, ""])[1], re.S)]
        def row(r):
            i = iter(range(99))
            return re.sub(r"<td(?=[\s>])", lambda c: f"<td data-l=\"{heads[k]}\"" if (k := next(i)) < len(heads) and heads[k] else "<td", r.group(0))
        return re.sub(r"<tr[^>]*>.*?</tr>", row, m.group(0), flags=re.S) if len(heads) > 2 else m.group(0)
    return re.sub(r"<table class='pursuits'>.*?</table>", table, body, flags=re.S)


def game_switch(current):
    """RPG / Board Game: the same page of the other game. build_wiki_both.py mends the links of pages only one of them has."""
    if not BOTH: return ""
    f = current or "index.html"; here = lambda t: f"<span class='on' aria-current='true'>{t}</span>"
    return ("<div class='gamesw' role='group' aria-label='Game'>"
            + (f"<a data-game='rpg' href='../{f}'>RPG</a>" + here("Board Game") if BG else here("RPG") + f"<a data-game='boardgame' href='boardgame/{f}'>Board Game</a>") + "</div>")


def page(title, body, current="", cls=""):
    """A finished page. The display layer (NAME_DISPLAY) runs over its text only: tags, links, anchors and scripts stay as they are."""
    foot = ""
    for q in SEQ:
        if current in q:
            i = q.index(current); a, b = (q[i - 1] if i else None), (q[i + 1] if i + 1 < len(q) else None)
            foot = "<div class='prevnext'>" + (f"<a class='pn' href='{a}'>\u2190 {html.escape(NAME[a])}</a>" if a else "<span></span>") + (f"<a class='pn next' href='{b}'>{html.escape(NAME[b])} \u2192</a>" if b else "") + "</div>"
    lead = "Renown" if title == "Renown" else f"{title} \u2014 Renown"
    return rd.display_html(f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')||'dark')}}catch(e){{document.documentElement.setAttribute('data-theme','dark')}}</script>
<title>{html.escape(lead)}</title><link rel="stylesheet" href="wiki.css"></head><body>
<header><button id="navtoggle" type="button" aria-label="Menu">\u2630</button><a class="brand" href="index.html">Renown</a><input id="q" type="search" placeholder="Search rules, Holdings, terms" autocomplete="off" aria-label="Search">{game_switch(current)}<button id="theme" type="button" aria-label="Light or dark" title="Light or dark">\u25d0</button></header>
<div id="results"></div>
<div class="wrap"><nav>{nav(current)}</nav><main{f' class="{cls}"' if cls else ''}>{labels(body)}{foot}<p class="stamp">Renown v{_VERSION} \u00b7 {'RPG' if FULL else 'Board Game'}{' \u00b7 ' + html.escape(_DRAFT_NOTE) if _DRAFT_NOTE else ''}</p></main></div>
<script src="search.js"></script><script src="ui.js"></script></body></html>""")


def years(fn, *a):
    """fn(*a) with numbers left as written: the lore's four-figure numbers are years, not gold."""
    keep, rd.commas = rd.commas, lambda s: s
    try: return fn(*a)
    finally: rd.commas = keep


INDEX = []                                                              # search: {t: title, w: what it is, u: page#anchor, x: text, a: the data's own name if players read another}
def found(title, what, url, text="", also=""):
    t = D(title); INDEX.append({"t": t, "w": what, "u": url, "x": D(re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(text)))).strip())[:400], **({"a": also} if also and also.lower() != t.lower() else {})})


def grid(headers, rows, current, ids=False):
    """A table; ids: the first column is an item's name, and its row can be linked to."""
    out = []
    for r in rows:
        first = f"<td class='nm'>{html.escape(rd.display(str(r[0])))}{board_link(str(r[0]))}</td>" if ids else ""
        out.append((f"<tr id='{slug(str(r[0]))}'>" if ids else "<tr>") + first + "".join(f"<td>{md_inline(str(c))}</td>" for c in r[1 if ids else 0:]) + "</tr>")
    return autolink(f"<table class='pursuits'><thead><tr>{''.join(f'<th>{html.escape(str(x))}</th>' for x in headers)}</tr></thead><tbody>{''.join(out)}</tbody></table>", current)
def toc(items):                                                         # "On this page"
    return "<div class='toc'>" + "".join(f"<a href='#{a}'>{html.escape(t)}</a>" for a, t in items) + "</div>" if len(items) > 2 else ""

# ════════════ RULEBOOK CHAPTERS ════════════
def sections(body): return [(a, html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<span class='num'>.*?</span>", "", t)))) for a, t in re.findall(r"<h2 id='([^']+)'>(.*?)</h2>", body, re.S)]
def index_sections(body, u, chapter):
    for part in re.split(r"(?=<h[1-3] id=)", body):
        m = re.match(r"<h[1-3] id='([^']+)'>(.*?)</h[1-3]>(.*)", part, re.S)
        if m:
            t = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<span class='num'>.*?</span>", "", m.group(2))))
            found(t, chapter if t != chapter else "Rulebook", f"{u}#{m.group(1)}" if t != chapter else u, m.group(3))
CONTENTS = []
for _t, _b in CHAPTERS:
    if _t in LOOKUP: continue
    u = CH_PAGE[_t]; h = md_html("# " + _b, u); secs = sections(h); CONTENTS.append((u, _t, secs)); index_sections(h, u, _t)
    write(u, page(_t, re.sub(r"(</h1>)", lambda m: m.group(1) + toc(secs), h, count=1), u))
for _n, _a in rd.ACTIONS.items(): found(_n, f"{_a.get('domain')} action", f"{SECTION['actions'][0]}#act-{slug(_n)}", _a.get("effect"), _n)

# ════════════ HOME ════════════
_ren = md_html(dict(CHAPTERS)["Renown"].split("\n", 1)[1], "index.html")
_first = CONTENTS[0]
_cards = [(_first[0], "Learn the game", f"Start with the {_first[1]}"), ("teaching-guide.html", "Teach it", "A first game, turn by turn"),
          ("quick-reference.html", "Look something up", "Every table on one page")] + ([(BOARD_PAGE, "Play", "The video game")] if BOARD_URL else [])
write("index.html", page("Renown", "<section class='hero'><h1>Renown</h1>" + _ren + "</section><div class='cards'>"
    + "".join(f"<a class='card' href='{u}'><b>{a}</b><span>{b}</span></a>" for u, a, b in _cards) + "</div><h2>The rulebook</h2><div class='contents'>"
    + "".join(f"<div><h3><a href='{u}'><span class='num'>{rn.ANCHORS[slug(t)][0]}</span>{html.escape(t)}</a></h3>" + ("<p>" + " \u00b7 ".join(f"<a href='{u}#{a}'>{html.escape(s)}</a>" for a, s in secs) + "</p>" if secs else "") + "</div>" for u, t, secs in CONTENTS)
    + "</div>", "index.html", "home"))

# ════════════ TEACHING GUIDE ════════════
import teaching_guide as _tg
_g = re.split(r"(?m)^# (?=\S)", rn.SEE_RE.sub("\ue000\\1\ue001", rn.conditionals(_tg.text())))[1:]
u = "teaching-guide.html"; h = "".join(re.sub(r"(</?h)([12])\b", lambda m: m.group(1) + str(int(m.group(2)) + 1), md_html("# " + p, u)) for p in _g[1:])
_lead = md_html(re.sub(r"\{\{TOC\}\}", "", _g[0].split("\n", 1)[1]), u)
write(u, page("Teaching Guide", f"<h1>Teaching Guide</h1>{_lead}" + toc(sections(h)) + h, u))
found("Teaching Guide", "Learn", u, "how to teach a first game")
for a, t in sections(h): found(t, "Teaching Guide", f"{u}#{a}")

# ════════════ QUICK REFERENCE ════════════
u = "quick-reference.html"
REF = [("The Year", ["seasons"], "seasons"), ("Eras", ["eras"], "eras"), ("Domains & Standings", ["domain_board"], "domains-standings"), ("The Court", ["net_influence", "envoy_outcomes", "influence_gain"], "the-result"),
       ("Actions", [], "actions"), ("Settlements", ["settlements"], "settlements"), ("Building", ["holding_costs"] + (["infra_tiers"] if INFRA_ON else []), "holdings-mastery-chains"),
       ("Public Order", ["public_order", "po_modifiers"], "public-order"), ("Treaties", ["treaties"], "treaties-alliances"), ("The Map", ["terrain"], "territory-terrain"), ("Sieges", ["siege_calculus"], "siege-timer"),
       ("Bandits", ["bandits_by_era", "bandit_cunning", "bandit_tactics"], "what-bandits-do"), ("The Decline", ["decline"], "the-decline"), ("Renown", ["edicts"], "how-to-win-renown")]
REF = [r for r in REF if r[2] in SECTION]
_rem = getattr(rd, "ACTION_REMINDERS", {})
def _acts():
    rows = [[f"[{n}]", a["domain"], a.get("cost") or "None", a.get("requires") or "\u2014", _rem.get(n) or _first_sentence(a.get("effect"))] for n, a in rd.ACTIONS.items()]
    t = grid(["Action", "Domain", "Cost", "Needs", "In short"], rows, u)
    return re.sub(r"<td>\[([^\]]+)\]</td>", lambda m: f"<td class='nm'><a href='{SECTION['actions'][0]}#act-{slug(m.group(1))}'>{html.escape(m.group(1))}</a></td>", re.sub(r"<td>\[<a[^>]*>([^<]+)</a>\]</td>", r"<td>[\1]</td>", t))
body = "<h1>Quick Reference</h1>" + toc([(slug(t), t) for t, _, _ in REF])
for t, tabs, s in REF:
    body += f"<h2 id='{slug(t)}'>{html.escape(t)} <a class='rule' href='{at(s)}'>the rule \u2192</a></h2>" + (_acts() if t == "Actions" else "".join(autolink(wm._docx_table(x), u) for x in tabs))
    found(t, "Quick Reference", f"{u}#{slug(t)}")
write(u, page("Quick Reference", body, u))

# ════════════ EQUIPMENT & KEYWORDS ════════════
u = "equipment-ref.html"
h = md_html("# " + dict(CHAPTERS)["Equipment"], u); h = re.sub(r"<span class='num'>.*?</span>", "", re.sub(r"<h1 .*?</h1>", "", h, count=1))
h += "<h2 id='retinues'>Retinues</h2>" + autolink(wm._docx_table("retinues"), u)
_kw = [t for c, l in rd.GLOSSARY_CATEGORIES if c == "Equipment Keywords" for t in l if t in rd.GLOSSARY]
h += "<h2 id='combat-keywords'>Combat Keywords</h2><dl class='gloss'>" + "".join(f"<dt id='{slug(k)}'>{html.escape(k)}</dt><dd>{autolink(md_inline(rd.GLOSSARY[k]), u, slug(k))}</dd>" for k in sorted(_kw, key=lambda k: D(k).lower())) + "</dl>"
write(u, page("Equipment & Keywords", "<h1>Equipment & Keywords</h1>".replace("&", "&amp;") + toc(sections(h)) + h, u))
index_sections(h, u, "Equipment & Keywords")
for _t in ("WEAPONS", "RANGED", "SHIELDS", "ARMORS", "RETINUES"):
    for _n in getattr(rd, _t, {}) or {}:
        if _n: found(rd.display(_n), "Equipment", u + "#" + {"WEAPONS": "melee-weapons", "RANGED": "ranged-weapons", "SHIELDS": "shields", "ARMORS": "armor", "RETINUES": "retinues"}[_t], also=_n)

# ════════════ HOLDINGS ════════════
_inf = INFRA_ON and any(d.get("infrastructure_req") for d in rd.NODES.values())
def _marks(x): return [d for d in DOMAINS if d in (x or "")]
def needs(n): return " + ".join(dt._req_label(t) for t in sorted(dt._req_groups(rd.NODES[n].get("unlock")), key=dt._req_key))      # as the printed Holdings table
import track_cards as _tc
_ns, _R, _par = _tc.load(os.path.abspath(rd.__file__)); _tree = _tc.H.G.tree_payload(_ns, _HERE) or {"charts": [], "edges": {}}
ROOTS = [(c["title"], {n: at for n, at in c["nodes"].items() if n in rd.NODES and not rd.NODES[n].get("deprecated")}, c.get("links") or []) for c in _tree["charts"]]      # the same charts as the video game's Reference
def holding_rows(names, u):
    out = []
    for n in names:
        d = rd.NODES[n]; un = str(d.get("domain_unlock") or d.get("unlock") or ""); eff = d.get("efficient"); ter = d.get("terrain"); lst = lambda v: [v] if isinstance(v, str) else list(v or [])
        on = dt.either([rd.display(e) for e in lst(eff)]) if eff else ("On " + dt.either([rd.display(t) for t in lst(ter)]) if ter else "")
        cells = [("Needs", "".join(f"<i class='dm {x.lower()}'></i>" for x in _marks(un)) + md_inline(needs(n)))] + ([("Infrastructure", md_inline(D(d.get("infrastructure_req") or "")))] if _inf else []) \
            + [("Builds on", md_inline(on)), ("Effect", md_inline(rd.leadin_wrap(D(d.get("innate") or "")))), ("Leads to", md_inline(", ".join(rd.display(x) for x in lst(d.get("builds_into")) if not rd.NODES.get(x, {}).get("deprecated"))))]
        tier = next((t for t in reversed(TIERS) if t in un), "Untested"); mon = dt.is_monument(d)
        out.append(f"<tr id='{slug(n)}' data-d='{' '.join(_marks(un)) or 'None'}' data-t='{tier}' data-r='{' '.join(slug(t) for t, N, _ in ROOTS if n in N)}'{' data-m=1' if mon else ''}><td class='nm'>{html.escape(rd.display(n))}{' \u25c6' if mon else ''}"
                   + (f"<small>{' \u00b7 '.join(t for t, on in (('Root', d.get('root')), ('Natural', d.get('natural'))) if on)}</small>" if d.get("root") or d.get("natural") else "") + board_link(n) + "</td>" + "".join(f"<td>{autolink(v, u, slug(n)) if v.strip() else '<span class=dim>\u2014</span>'}</td>" for _, v in cells) + "</tr>")
    return f"<table class='pursuits'><thead><tr><th>Holding</th>{''.join(f'<th>{k}</th>' for k, _ in cells)}</tr></thead><tbody>{''.join(out)}</tbody></table>"
_all = sorted((n for n, d in rd.NODES.items() if not d.get("deprecated")), key=lambda n: rd.display(n).lower())
for n in _all: found(rd.display(n), "Monument" if dt.is_monument(rd.NODES[n]) else "Holding", f"{HOLD_PAGE}#{slug(n)}", rd.NODES[n].get("innate"), n)
_doms = [(slug(d), d, [n for _, ns in gs for n in ns]) for d, gs in dt.holding_groups()]                    # the rulebook's own groups and order
write(HOLD_PAGE, page("Holdings by Domain", "<h1>Holdings by Domain</h1>" + toc([(a, d) for a, d, _ in _doms])
    + "".join(f"<h2 id='{a}'>{d}<span class='count'>{len(ns)}</span></h2>" + holding_rows(ns, HOLD_PAGE) for a, d, ns in _doms), HOLD_PAGE, "wide"))

def root_chart(N, links, u):
    """One root's chart: a box for each Holding in the column and row the video game gives it. ui.js draws the lines from data-to."""
    out = []; lst = lambda v: [v] if isinstance(v, str) else list(v or [])
    for n, (x, y) in sorted(N.items(), key=lambda q: (q[1][0], q[1][1])):
        d = rd.NODES[n]; dom = (_tc.H.domain_of(str(d.get("unlock") or "")) or "none").lower(); ps = [p for p in lst(d.get("efficient")) if p in rd.NODES]
        tags = ([dt.either([rd.display(t) for t in lst(d.get("terrain"))])] if d.get("root") and d.get("terrain") else []) + (["Natural"] if d.get("natural") else []) + (["Hamlet only"] if d.get("hamlet_only") else []) \
            + ([needs(n)] if needs(n) else []) + ([D(d["infrastructure_req"])] if _inf and d.get("infrastructure_req") else []) + (["Builds on " + dt.either([rd.display(p) for p in ps])] if ps and not any(p in N for p in ps) and not d.get("hamlet_only") else [])
        to = [k for k in list((_tree.get("edges") or {}).get(n, [])) + [k for p, k in links if p == n] if k in N and N[k][0] > x]
        out.append(f"<div class='hb {dom}{' mon' if dt.is_monument(d) else ''}' style='grid-column:{x + 1};grid-row:{y + 1}' data-n='{slug(n)}' data-to='{' '.join(dict.fromkeys(slug(k) for k in to))}'><a class='hn' href='{HOLD_PAGE}#{slug(n)}'>{html.escape(rd.display(n))}{'&nbsp;\u25c6' if dt.is_monument(d) else ''}</a>"
                   + (f"<small>{html.escape(' \u00b7 '.join(tags))}</small>" if tags else "") + f"<div>{autolink(md_inline(rd.leadin_wrap(D(d.get('innate') or ''))), u, slug(n)) or '\u2014'}</div></div>")
    k = max(at[0] for at in N.values()) + 1
    return f"<div class='hchart'><div class='hgrid' style='grid-template-columns:repeat({k},minmax(0,1fr));min-width:{k * 180 - 30}px'><svg aria-hidden='true'></svg>{''.join(out)}</div></div>"
write(ROOT_PAGE, page("Holdings by Root", "<h1>Holdings by Root</h1>" + toc([(slug(t), rd.display(t)) for t, _, _ in ROOTS])
    + (f"<p><a href='{TREE_PDF}'>The whole Holding tree (PDF)</a></p>" if os.path.exists(os.path.join(OUTDIR, TREE_PDF)) else "")
    + "".join(f"<h2 id='{slug(t)}'>{html.escape(rd.display(t))}<span class='count'>{len(N)}</span></h2>" + root_chart(N, L, ROOT_PAGE) for t, N, L in ROOTS if N), ROOT_PAGE, "charts"))
u = "pursuits.html"
_opt = lambda key, first, vals: f"<select data-f='{key}' aria-label='{first}'><option value=''>{first}</option>" + "".join(f"<option value='{v}'>{html.escape(l)}</option>" for v, l in vals) + "</select>"
write(u, page("All Holdings", f"<h1>All Holdings<span class='count' id='count'>{len(_all)}</span></h1><div class='filters'><input type='search' data-f='q' placeholder='Name or effect' aria-label='Name or effect'>"
    + _opt("d", "Any Domain", [(d, d) for d in DOMAINS] + [("None", "No Domain")]) + _opt("t", "Any Standing", [(t, t) for t in ["Untested"] + TIERS]) + _opt("r", "Any root", sorted(((slug(t), rd.display(t)) for t, _, _ in ROOTS), key=lambda q: q[1]))
    + "<label><input type='checkbox' data-f='m'> Monuments</label><button type='button' id='clear'>Clear</button></div>" + holding_rows(_all, u), u, "wide"))

# ════════════ PATHS TO MONUMENTS ════════════
u = "paths.html"; body = ""; _done = []
def _need(n): return str(rd.NODES[n].get("domain_unlock") or rd.NODES[n].get("unlock") or "")
_dom = lambda m: _marks(_need(m))[0] if len(_marks(_need(m))) == 1 else "Several Domains"
_link = lambda n: f"<a class='step' href='{HOLD_PAGE}#{slug(n)}' data-def=\"{html.escape(D(rd.NODES[n].get('innate') or ''), quote=True)}\" data-where=\"{html.escape(D(_need(n)) or 'Untested', quote=True)}\">{''.join(f'<i class=\"dm {x.lower()}\"></i>' for x in _marks(_need(n)))}{html.escape(rd.display(n))}</a>"
for g in DOMAINS + ["Several Domains"]:
    ms = sorted((m for m in rd.NODES if dt.is_monument(rd.NODES[m]) and not rd.NODES[m].get("deprecated") and _dom(m) == g), key=lambda m: rd.display(m).lower())
    if not ms: continue
    _done.append((slug(g), g)); body += f"<h2 id='{slug(g)}'>{g}</h2>"
    for m in ms:
        rows, _ = _tc.rows_of(_tc.routes(m, _R, _par, rd.NODES))
        body += f"<section class='track' id='{slug(m)}'><h3>{html.escape(rd.display(m))}</h3><p>{html.escape(D(rd.MONUMENT_SUMMARY.get(m, '')))}</p><div class='steps'>" + "<b>\u2192</b>".join("<span>" + "".join(_link(n) for n in r) + "</span>" for r in reversed(rows)) + "</div></section>"
        found(rd.display(m), "Path to a Monument", f"{u}#{slug(m)}", " ".join(rd.display(n) for r in rows for n in r), m)
_pdf = f"<p><a href='{TREE_PDF}'>The whole Holding tree (PDF)</a></p>" if os.path.exists(os.path.join(OUTDIR, TREE_PDF)) else ""
write(u, page("Paths to Monuments", "<h1>Paths to Monuments</h1>" + toc(_done) + _pdf + body, u, "wide"))

# ════════════ INFRASTRUCTURE ════════════
if INFRA_ON:
    u = "infrastructure-ref.html"; tc = rd.INFRA_TIER_COST; wu = (getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("infra_upkeep") or {}; body = ""
    PER = getattr(rd, "INFRA_PER_SETTLEMENT", False)                     # build cost and Upkeep for each Settlement, a Wonder's once
    for t in rd.INFRA_TIERS:
        its = [(n, d) for n, d in rd.INFRASTRUCTURE.items() if d.get("tier") == t]
        if not its: continue
        bt = its[0][1].get("build_time"); body += f"<h2 id='{slug(t)}'>{t}{' (Wonders)' if t == 'Wondrous' else ''}</h2><p>Cost {tc.get(t, '\u2014')}{'' if t == 'Wondrous' or not PER else ' for each Settlement'}, Build Timer {bt}.</p>"
        body += grid(["Infrastructure", "Needs", "Winter Upkeep" + (" per Settlement" if PER and t != "Wondrous" else ""), "Effect"], [[n, d.get("requirement") if d.get("requirement") not in (None, "None", "") else "\u2014", wu.get(n, d.get("upkeep")) or "\u2014", rd.leadin_wrap(d.get("empire_bonus", ""))] for n, d in its], u, ids=True)
    write(u, page("Infrastructure List", "<h1>Infrastructure List</h1>" + toc([(slug(t), t) for t in rd.INFRA_TIERS]) + body, u))
    for n, d in rd.INFRASTRUCTURE.items(): found(n, "Wonder" if d.get("tier") == "Wondrous" else "Infrastructure", f"{u}#{slug(n)}", d.get("empire_bonus"), n)

# ════════════ GLOSSARY ════════════
u = "glossary.html"; out, letter, seen = [], None, []
for k in sorted(GLOSS_ALL, key=lambda k: re.sub(r"[^a-z0-9 ]", "", D(str(k)).lower())):
    t = D(str(k)); c = next((q for q in t.upper() if q.isalnum()), "#"); c = c if c.isalpha() else "#"
    if c != letter: out.append(("</dl>" if letter else "") + f"<h2 class='gl' id='gl-{'0' if c == '#' else c.lower()}'>{c}</h2><dl class='gloss'>"); letter = c; seen.append(c)
    s = HOME.get(k); more = f" <a class='usedin' href='{at(s)}'>In the rules: {html.escape(SECTION[s][1])}</a>" if s and SECTION[s][0] and not SECTION[s][0].startswith("glossary") else ""
    out.append(f"<dt id='{slug(k)}'>{html.escape(str(k))}</dt><dd>{autolink(md_inline(rd.leadin_wrap(str(GLOSS_ALL[k]))), u, slug(k))}{more}</dd>"); found(k, "Glossary", f"{u}#{slug(k)}", GLOSS_ALL[k], str(k))
write(u, page("Glossary", "<h1>Glossary</h1><div class='toc letters'>" + "".join(f"<a href='#gl-{'0' if c == '#' else c.lower()}'>{c}</a>" for c in seen) + "</div>" + "".join(out) + "</dl>", u))
if getattr(rd, "HERITAGES", False):
    u = "factions.html"; write(u, page("Heritages", "<h1>Heritages</h1><dl class='gloss'>" + "".join(f"<dt id='{slug(f)}'>{html.escape(f)}</dt><dd>{autolink(md_inline(rd.faction_body(f)), u, slug(f))}</dd>" for f in sorted(rd.FACTIONS, key=rd.display)) + "</dl>", u))
    for f in rd.FACTIONS: found(f, "Heritage", f"{u}#{slug(f)}", rd.faction_body(f), f)

# ════════════ CULTURES ════════════
import culture_sheet as _cs
u = "cultures.html"; body = ""
for n, c in rd.CULTURES.items():
    needs = ", ".join(f"<i class='dm {d.lower()}'></i>{t} {d}" for d, t in _cs.standings(c["monuments"]))
    body += (f"<section class='culture {' '.join(d.lower() for d in c['domains'])}' id='{slug(n)}'><h2>{html.escape(n)}</h2><p class='sub'>{html.escape(rd.archetype_text(c.get('archetype')))} \u00b7 {needs}</p><p>{autolink(md_inline(' '.join(_cs.LORE.CULTURES[n]['profile_summary'].split())), u, lore=True)}</p><ul>"
             + "".join(f"<li><a class='term' href='paths.html#{slug(m)}'>{html.escape(rd.display(m))}</a>: {html.escape(D(rd.MONUMENT_SUMMARY.get(m, '')))}</li>" for m in c["monuments"]) + "</ul>" + (f"<p><a href='lore-cultures.html#{slug(n)}'>Their history</a></p>" if n in WORLD_CULTURES else "") + "</section>")
    found(n, "Culture", f"{u}#{slug(n)}", _cs.LORE.CULTURES[n]["profile_summary"])
write(u, page("Cultures", "<h1>Cultures</h1>" + toc([(slug(n), n) for n in rd.CULTURES]) + body, u))

# ════════════ THE VIDEO GAME AND THE MAP GENERATOR ════════════
def frame(u, title, src, extra=""): write(u, page(title, f"<h1>{title} <a class='rule' href='{src}' target='_blank'>full screen \u2197</a></h1><iframe id='frame' class='mapframe' src='{src}' title='{title}'></iframe>{extra}", u, "wide")); found(title, "Play", u)
if MAPGEN_URL: frame(MAPGEN_PAGE, MAPGEN_TITLE, MAPGEN_URL)
if BOARD_URL: frame(BOARD_PAGE, "Video Game", BOARD_URL, "<script>(function(){var f=document.getElementById('frame'),go=function(){f.src='" + BOARD_URL + "'+(location.hash||'')};if(location.hash)go();window.addEventListener('hashchange',function(){try{f.contentWindow.location.hash=location.hash}catch(e){go()}})})()</script>")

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
        linked = autolink(body_html, url, lore=True)
        write(url, years(page, title, linked, url))
        found(title, "Lore", url, search_text)

    # group sections by their destination page (a page may take >1 section, though
    # here it's 1:1) and render, preserving file order
    _page_titles = LORE_TITLE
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
for n in WORLD_CULTURES: found(n, "Lore", f"lore-cultures.html#{slug(n)}")
for p in WORLD_PLACES:
    if p.get("name"): years(found, p["name"], "Lore", "lore-map.html#geo-" + slug(p["name"]), p.get("desc"))

# ════════════ OLD PAGE NAMES ════════════
MOVED = {"actions-ref": "actions", "envoy-outcomes-ref": "the-result", "treaties-ref": "treaties-alliances", "edicts-ref": "how-to-win-renown", "economy-ref": "economy", "terrain-ref": "territory-terrain",
         "bandits-ref": "bandits", "settlements-ref": "settlements", "eras-ref": "eras", "public-order-ref": "public-order", "domain-board-ref": "domains-standings", "seasons-ref": "seasons",
         "tactic-matrix-ref": "tactic-matrix", "turn-sequence": "the-turn", "systems-ref": "quick-reference.html", "reference-tables": "quick-reference.html", "keywords-ref": "equipment-ref.html#combat-keywords",
         "rules-reading-these-rules": "how-rules-are-written", "rules-resources": "your-resources", "rules-trade-income": "trade", "rules-insolvency-bankruptcy": "insolvency", "rules-action-mechanics": "issuing-an-edict", "rules-armies": "forces", "rules-renown": "index.html",
         "rules-glossary": "glossary.html", "rules-holdings": "pursuits.html", "rules-index": "glossary.html",
         **{f"domain-{slug(d)}": f"pursuits.html#d={d}" for d in DOMAINS}, **{f"standing-{slug(t)}": f"pursuits.html#t={t}" for t in TIERS}, **{f"type-{slug(t)}": HOLD_PAGE for t in TYPE_ORDER}, **{f"rules-{s}": s for s in SECTION}}
_n = 0
for old, to in MOVED.items():
    if to in SECTION and SECTION[to][0]: to = at(to)
    if not to.split("#")[0].endswith(".html") or old + ".html" in WROTE: continue
    write(old + ".html", f"<!doctype html><meta charset='utf-8'><title>Moved</title><meta http-equiv='refresh' content='0;url={to}'><script>location.replace('{to}'{" + location.hash" if "#" not in to else ""})</script><a href='{to}'>This page has moved.</a>"); _n += 1

# ════════════ LOOK ════════════
os.makedirs(os.path.join(OUTDIR, "fonts"), exist_ok=True)
for _f in ("EBGaramond-Regular.ttf", "EBGaramond-Italic.ttf", "EBGaramond-SemiBold.ttf"): shutil.copy2(os.path.join(_HERE, "fonts", _f), os.path.join(OUTDIR, "fonts", _f))
write("wiki.css", """
@font-face{font-family:"EB Garamond";src:local("EB Garamond"),url(fonts/EBGaramond-Regular.ttf);font-display:swap}
@font-face{font-family:"EB Garamond";font-style:italic;src:local("EB Garamond Italic"),url(fonts/EBGaramond-Italic.ttf);font-display:swap}
@font-face{font-family:"EB Garamond";font-weight:600 700;src:local("EB Garamond SemiBold"),url(fonts/EBGaramond-SemiBold.ttf);font-display:swap}
:root{--bg:#f8f3e7;--panel:#fffcf5;--ink:#26221c;--mut:#6b6155;--line:#d9ccb2;--accent:#7a2e22;--on:#fffcf5;--hover:#efe7d5;--th:#ece3cf;--row:#ebe2cf;--box:#f3ead3;--gold:#c79a3a;--shadow:rgba(60,40,10,.18);
 --prowess:#9e2b25;--cunning:#4a4a5e;--piety:#b0861a;--industry:#2f5f94;--serif:"EB Garamond",Georgia,serif;--sans:system-ui,"Segoe UI",Roboto,Arial,sans-serif;color-scheme:light}
:root[data-theme=dark]{--bg:#16130f;--panel:#1f1b15;--ink:#ece4d6;--mut:#aa9e8b;--line:#3d362b;--accent:#e5a583;--on:#1a1611;--hover:#2b261e;--th:#2a251d;--row:#2e2820;--box:#2a2419;--gold:#c79a3a;--shadow:rgba(0,0,0,.55);
 --prowess:#d8665c;--cunning:#a5a5c4;--piety:#d9b04a;--industry:#74a6dc;color-scheme:dark}
*{box-sizing:border-box}html{scroll-padding-top:62px}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 var(--serif)}
a{color:var(--accent)}
header{position:fixed;inset:0 0 auto 0;z-index:30;height:50px;display:flex;align-items:center;gap:10px;padding:0 12px;background:var(--panel);border-bottom:1px solid var(--line)}
.brand{font:600 22px var(--serif);color:var(--accent);text-decoration:none}
#q{flex:1;min-width:0;height:34px;padding:0 12px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--ink);font:15px var(--sans)}
.gamesw{display:flex;flex:none;height:34px;border:1px solid var(--line);border-radius:7px;overflow:hidden;font:600 13px/32px var(--sans)}.gamesw>*{padding:0 11px;color:var(--ink);text-decoration:none;white-space:nowrap}
.gamesw a:hover{background:var(--hover)}.gamesw .on{background:var(--accent);color:var(--bg)}@media(max-width:700px){.gamesw>*{padding:0 7px;font-size:12px}}
header button{height:34px;min-width:38px;border:1px solid var(--line);border-radius:7px;background:var(--panel);color:var(--ink);font-size:17px;line-height:1;cursor:pointer}header button:hover{border-color:var(--accent)}
#navtoggle{display:none}
#results{position:fixed;top:50px;left:0;right:0;z-index:29;max-height:70vh;overflow:auto;background:var(--panel);box-shadow:0 8px 20px var(--shadow);display:none}
#results a,#results p{display:block;margin:0;padding:9px 18px;border-bottom:1px solid var(--row);text-decoration:none;color:var(--ink);font:14.5px/1.4 var(--sans)}
#results a:hover,#results a.sel{background:var(--hover)}#results b{color:var(--accent)}#results i{font-style:normal;color:var(--mut);font-size:12.5px;margin-left:8px}#results span{display:block;color:var(--mut);font-size:13px}
.wrap{display:flex;max-width:1240px;margin:50px auto 0}
nav{flex:0 0 226px;position:sticky;top:50px;height:calc(100vh - 50px);overflow:auto;padding:14px 10px 40px;border-right:1px solid var(--line);font:14px/1.35 var(--sans)}
nav a{display:flex;gap:7px;padding:4px 8px;color:var(--ink);text-decoration:none;border-radius:5px}nav a i{flex:0 0 17px;font-style:normal;color:var(--mut);text-align:right}nav a:hover{background:var(--hover)}nav a.active,nav a.active i{background:var(--accent);color:var(--on)}
.navhead{display:flex;justify-content:space-between;align-items:center;width:100%;margin:14px 0 3px;padding:3px 8px;border:0;background:none;color:var(--mut);font:700 11.5px var(--sans);letter-spacing:.8px;text-transform:uppercase;text-align:left;cursor:pointer}.navhead:hover{color:var(--ink)}
.navgroup:first-child .navhead{margin-top:0}.chev{font-size:15px;transform:rotate(90deg)}.shut .chev{transform:none}.shut .navlinks{display:none}
main{flex:1;min-width:0;padding:22px 34px 60px}main>p,main>ul,main>ol,main>h2,main>h3,main>aside,main>dl,.hero>p{max-width:800px}
h1{margin:0 0 .5em;font:600 34px/1.15 var(--serif);color:var(--accent);border-bottom:2px solid var(--gold);padding-bottom:.18em}h2{margin:1.5em 0 .4em;font:600 26px/1.2 var(--serif);color:var(--accent)}h3{margin:1.2em 0 .3em;font:600 20.5px/1.25 var(--serif)}h4{margin:0 0 .2em;font:600 19px var(--serif);color:var(--accent)}
.num{color:var(--mut);font-weight:400;margin-right:.45em}.count{margin-left:10px;padding:2px 10px;border-radius:12px;background:var(--th);color:var(--ink);font:14px var(--sans);vertical-align:middle}
p{margin:.55em 0}ul,ol{margin:.5em 0;padding-left:1.4em}li{margin:.28em 0}li>ul,li>ol{margin:.2em 0}
a.term{color:inherit;text-decoration:underline dotted var(--mut) 1px;text-underline-offset:3px}a.term:hover,a.term:focus{color:var(--accent);text-decoration-color:var(--accent)}
a.rule{margin-left:8px;font:13px var(--sans);text-decoration:none;white-space:nowrap}a.boardlink{color:var(--mut);text-decoration:none;font:13px var(--sans)}a.boardlink:hover{color:var(--accent)}
.termtip{position:absolute;z-index:40;max-width:310px;padding:9px 12px;border:1px solid var(--line);border-radius:7px;background:var(--panel);color:var(--ink);font:14px/1.4 var(--sans);box-shadow:0 6px 18px var(--shadow);pointer-events:none}.termtip b{display:block}.termtip small{display:block;margin-top:4px;color:var(--mut)}
.toc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 1.2em}.toc a{padding:4px 11px;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);font:13.5px var(--sans);text-decoration:none}.toc a:hover{border-color:var(--accent)}
.letters{position:sticky;top:50px;z-index:5;padding:8px 0;background:var(--bg)}.letters a{padding:3px 8px}
table{border-collapse:collapse}table.pursuits,table.kv,table.wl-table,table.wl-attrs{width:100%;margin:.7em 0 1.1em;background:var(--panel);border:1px solid var(--line);font:14.5px/1.42 var(--sans)}
th{padding:7px 10px;background:var(--th);text-align:left;font-weight:600}td{padding:7px 10px;border-top:1px solid var(--row);vertical-align:top}table.pursuits tr:hover td{background:var(--hover)}
tr:target td,dt:target,section:target{background:var(--box)!important}td.nm,td.nm a{font-weight:600}td.nm small{display:block;color:var(--mut);font-weight:400}.dim{color:var(--mut)}
.dm{display:inline-block;width:9px;height:9px;margin-right:5px;border-radius:50%}.dm.prowess{background:var(--prowess)}.dm.cunning{background:var(--cunning)}.dm.piety{background:var(--piety)}.dm.industry{background:var(--industry)}
.matrix{overflow-x:auto}.matrix td,.matrix th{white-space:nowrap}
aside.eg{margin:1em 0;padding:9px 15px;border-left:4px solid var(--gold);background:var(--box)}aside.eg p{margin:.3em 0}
.acts{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px;margin:.8em 0}.act{padding:12px 15px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}.act p{margin:.35em 0}.act-all{grid-column:1/-1;margin:0}.act-meta{color:var(--mut)}.act-endorsed{padding-top:.4em;border-top:1px solid var(--row)}
.rfig-box{margin:1em 0;max-width:760px;padding:12px;border-radius:8px;background:#f3ead3}.rfig-box svg{display:block;width:100%;height:auto}
dl{margin:.4em 0}dt{scroll-margin-top:62px;margin-top:.8em;font-weight:600;color:var(--accent)}dd{margin:.1em 0 0;max-width:800px}a.usedin{font-size:.88em;white-space:nowrap}h2.gl{margin-top:1.2em}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:1.4em 0}.card{display:flex;flex-direction:column;padding:15px 18px;border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:8px;background:var(--panel);color:var(--ink);text-decoration:none}.card:hover{border-color:var(--accent)}.card b{font-size:21px;color:var(--accent)}.card span{color:var(--mut)}
.hero h1{font-size:52px;margin-bottom:.25em}.hero p:first-of-type{letter-spacing:1px}.contents{columns:2;column-gap:40px}.contents>div{break-inside:avoid;margin-bottom:.8em}.contents h3{margin:0}.contents h3 a{text-decoration:none}.contents p{margin:.1em 0;font-size:16.5px}.contents p a{color:var(--ink);text-decoration:none}.contents p a:hover{color:var(--accent);text-decoration:underline}
.filters{position:sticky;top:50px;z-index:6;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px;padding:9px 0;background:var(--bg);font:14.5px var(--sans)}.filters input[type=search],.filters select,.filters button{height:36px;padding:0 10px;border:1px solid var(--line);border-radius:7px;background:var(--panel);color:var(--ink);font:inherit}.filters input[type=search]{flex:1 1 190px;min-width:0}
.track{margin:.5em 0;padding:10px 15px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}.track h3{margin:0;color:var(--accent)}.track p{margin:.1em 0 .5em;color:var(--mut)}.steps{display:flex;flex-wrap:wrap;align-items:center;gap:7px;font:14.5px var(--sans)}.steps span{display:flex;flex-direction:column;gap:5px}.steps b{color:var(--mut);font-weight:400}.step{padding:5px 11px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--ink);text-decoration:none}.step:hover{border-color:var(--accent)}
.hchart{overflow-x:auto;margin:.5em 0 1.6em;padding-bottom:6px}.hgrid{position:relative;display:grid;gap:9px 30px}.wrap:has(main.charts){max-width:1640px}.hgrid svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.hgrid path{fill:none;stroke:var(--mut);stroke-width:1.4}.hgrid path.a{fill:var(--mut);stroke:none}
.hb{position:relative;padding:6px 9px 7px;border:1px solid var(--line);border-left:4px solid var(--mut);border-radius:6px;background:var(--panel);font:13px/1.36 var(--sans)}.hb.mon{background:var(--box)}.hb .hn{display:block;color:var(--ink);font-weight:600;font-size:14.5px;text-decoration:none}.hb .hn:hover{color:var(--accent);text-decoration:underline}.hb small{display:block;margin:1px 0 3px;color:var(--mut);font-size:12px}
.hb.prowess{border-left-color:var(--prowess)}.hgrid path.prowess{stroke:var(--prowess)}.hgrid path.a.prowess{fill:var(--prowess);stroke:none}.hb.cunning{border-left-color:var(--cunning)}.hgrid path.cunning{stroke:var(--cunning)}.hgrid path.a.cunning{fill:var(--cunning);stroke:none}.hb.piety{border-left-color:var(--piety)}.hgrid path.piety{stroke:var(--piety)}.hgrid path.a.piety{fill:var(--piety);stroke:none}.hb.industry{border-left-color:var(--industry)}.hgrid path.industry{stroke:var(--industry)}.hgrid path.a.industry{fill:var(--industry);stroke:none}
.culture{max-width:860px;margin:0 0 14px;padding:12px 18px;border:1px solid var(--line);border-left:7px solid var(--mut);border-radius:8px;background:var(--panel)}.culture h2{margin:0}.culture .sub{color:var(--mut)}.culture.prowess{border-left-color:var(--prowess)}.culture.cunning{border-left-color:var(--cunning)}.culture.piety{border-left-color:var(--piety)}.culture.industry{border-left-color:var(--industry)}
.mapframe{width:100%;height:calc(100vh - 170px);min-height:520px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
.prevnext{display:flex;justify-content:space-between;gap:12px;margin-top:46px;padding-top:16px;border-top:1px solid var(--line);font:15px var(--sans)}.pn{padding:9px 15px;border:1px solid var(--line);border-radius:7px;color:var(--ink);text-decoration:none}.pn:hover{border-color:var(--accent)}.stamp{margin-top:26px;color:var(--mut);font:12.5px var(--sans)}
h2.wl-group{margin-top:1.6em}.wl-type,.mut{color:var(--mut)}h4.wl-label{margin-top:1em;font:600 16px var(--serif)}figure.lore-map{margin:0 0 1.4em}figure.lore-map img{max-width:100%;height:auto;border:1px solid var(--line);border-radius:8px}figcaption{color:var(--mut);font-style:italic}
@media(max-width:820px){body{font-size:17.5px}#navtoggle{display:block}.wrap{display:block}main{padding:16px 15px 50px}h1{font-size:29px}h2{font-size:23.5px}.hero h1{font-size:42px}.contents{columns:1}
 nav{display:none;position:fixed;inset:50px 0 0 0;z-index:28;height:auto;background:var(--bg);border:0;font-size:16px}nav a{padding:8px 10px}body.nav-open nav{display:block}body.nav-open{overflow:hidden}
 table.pursuits:not(.keep) thead{display:none}table.pursuits:not(.keep){border:0;background:none}table.pursuits:not(.keep) tr{display:block;margin:0 0 10px;padding:8px 13px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}table.pursuits:not(.keep) tr[hidden]{display:none}
 table.pursuits:not(.keep) td{display:block;padding:3px 0;border:0;font-size:15.5px}table.pursuits:not(.keep) td:first-child{font-size:17px;font-weight:600}table.pursuits:not(.keep) td[data-l]:not(:first-child)::before{content:attr(data-l) ": ";color:var(--mut)}
 .filters{position:static}.acts{grid-template-columns:1fr}.steps{flex-direction:column;align-items:flex-start}.steps b{transform:rotate(90deg);margin-left:12px}.mapframe{height:calc(100vh - 130px)}}
@media(max-width:560px){header{height:92px;flex-wrap:wrap;align-content:center;gap:8px 10px}#q{order:1;flex:1 0 100%}.gamesw{margin-left:auto}.wrap{margin-top:92px}nav{inset:92px 0 0 0}#results,.letters{top:92px}html{scroll-padding-top:104px}}      /* phones: the search box gets its own row */
@media print{.gamesw,header,nav,.toc,.prevnext,.filters,.boardlink{display:none!important}.wrap{margin:0}body{background:#fff}}
""")

# ════════════ SEARCH ════════════
write("search.js", """const IDX=__IDX__,q=document.getElementById('q'),box=document.getElementById('results');let sel=-1,cur=[];
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),near=(x,v)=>{const i=x.toLowerCase().indexOf(v),a=Math.max(0,i<60?0:i-40);return (a?'…':'')+x.slice(a,a+110)+(x.length>a+110?'…':'');};
q.addEventListener('input',()=>{const v=q.value.toLowerCase().trim();sel=-1;if(v.length<2){box.style.display='none';return;}
cur=IDX.map(d=>{const t=d.t.toLowerCase(),a=(d.a||'').toLowerCase(),x=d.x.toLowerCase();return{d,s:t===v?100:a===v?80:t.startsWith(v)?60:t.includes(v)?40:a.includes(v)?25:x.includes(v)?15:0};}).filter(o=>o.s).sort((a,b)=>b.s-a.s).slice(0,20);
box.innerHTML=cur.length?cur.map(o=>`<a href="${o.d.u}"><b>${E(o.d.t)}</b><i>${E(o.d.w)}</i><span>${E(near(o.d.x,v))}</span></a>`).join(''):'<p>No matches</p>';box.style.display='block';});
q.addEventListener('keydown',e=>{const a=box.querySelectorAll('a');if(e.key==='ArrowDown')sel=Math.min(sel+1,a.length-1);else if(e.key==='ArrowUp')sel=Math.max(sel-1,0);else if(e.key==='Enter'&&cur.length){location.href=cur[Math.max(sel,0)].d.u;box.style.display='none';return;}else if(e.key==='Escape'){box.style.display='none';return;}else return;a.forEach((el,i)=>el.classList.toggle('sel',i===sel));e.preventDefault();});
document.addEventListener('click',e=>{if(e.target!==q)box.style.display='none';});""".replace("__IDX__", json.dumps(INDEX, ensure_ascii=False)))

write("ui.js", r"""(function(){
  var root=document.documentElement,body=document.body,$=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
  function keep(k,v){try{localStorage.setItem(k,v)}catch(e){}} function kept(k){try{return localStorage.getItem(k)}catch(e){return null}}
  var sw=$('.gamesw a');if(sw)sw.addEventListener('click',function(){var u=sw.getAttribute('href').split('#')[0];if(!/index\.html$/.test(u))sw.setAttribute('href',u+location.hash)});      // the other game, at the same place on the page
  $('#theme').addEventListener('click',function(){var t=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',t);keep('theme',t)});
  $('#navtoggle').addEventListener('click',function(){body.classList.toggle('nav-open')});
  // nav groups remember whether they're open; the one that holds this page is always open
  var saved={};try{saved=JSON.parse(kept('navgroups')||'{}')||{}}catch(e){}
  all('.navgroup').forEach(function(g){var k=g.dataset.group;if(k in saved)g.classList.toggle('shut',!saved[k]);if(g.querySelector('a.active'))g.classList.remove('shut');
    g.querySelector('.navhead').addEventListener('click',function(){saved[k]=!g.classList.toggle('shut');keep('navgroups',JSON.stringify(saved))})});
  var act=$('nav a.active'),nv=$('nav');if(act&&act.offsetTop>nv.clientHeight-80)nv.scrollTop=act.offsetTop-nv.clientHeight/2;
  // the definition of a linked term, on hover; on a touch screen the first tap shows it and the second follows the link
  var tip=null,shown=null,touch=window.matchMedia&&matchMedia('(hover: none)').matches;
  function hide(){if(tip)tip.remove();tip=shown=null}
  function show(a){hide();if(!a.dataset.def)return;tip=document.createElement('div');tip.className='termtip';[['b',a.textContent],['div',a.dataset.def],['small',a.dataset.where||'']].forEach(function(x){var n=document.createElement(x[0]);n.textContent=x[1];tip.appendChild(n)});body.appendChild(tip);
    var r=a.getBoundingClientRect(),x=Math.max(8,Math.min(r.left+scrollX,scrollX+root.clientWidth-tip.offsetWidth-8)),y=r.bottom+scrollY+6;if(r.bottom+tip.offsetHeight+12>innerHeight)y=r.top+scrollY-tip.offsetHeight-6;tip.style.left=x+'px';tip.style.top=y+'px';shown=a}
  function link(e){return e.target.closest&&e.target.closest('a[data-def]')}
  document.addEventListener('mouseover',function(e){var a=link(e);if(!touch&&a&&a!==shown)show(a)});
  document.addEventListener('mouseout',function(e){var a=link(e);if(!touch&&a&&!a.contains(e.relatedTarget))hide()});
  document.addEventListener('focusin',function(e){var a=link(e);if(a)show(a)});document.addEventListener('focusout',function(e){if(link(e))hide()});
  document.addEventListener('click',function(e){var a=link(e);if(touch&&a&&shown!==a){e.preventDefault();show(a)}else if(!a)hide()});
  window.addEventListener('scroll',function(){if(!touch)hide()},{passive:true});
  // By Root: the lines from each box to what builds on it, drawn from where the page has put the boxes
  all('.hgrid').forEach(function(g){var svg=g.querySelector('svg'),B={};[].forEach.call(g.querySelectorAll('.hb'),function(b){B[b.dataset.n]=b});
    var draw=function(){var into={},out='';Object.keys(B).forEach(function(n){B[n].dataset.to.split(' ').forEach(function(k){if(B[k])(into[k]=into[k]||[]).push(n)})});
      Object.keys(into).forEach(function(k){var c=B[k],L=into[k].sort(function(a,b){return B[a].offsetTop-B[b].offsetTop});
        L.forEach(function(n,i){var p=B[n],x=p.offsetLeft+p.offsetWidth,y=p.offsetTop+p.offsetHeight/2,X=c.offsetLeft,H=c.offsetHeight,Y=c.offsetTop+(L.length<2?H/2:10+(H-20)*i/(L.length-1)),m=X-15,d=p.classList[1];
          if(Math.abs(Y-y)<4)Y=y;out+='<path class="'+d+'" d="M'+x+' '+y+'H'+m+'V'+Y+'H'+(X-5)+'"/><path class="a '+d+'" d="M'+X+' '+Y+'l-6 -3.5v7z"/>'})});
      svg.innerHTML=out};
    draw();if(window.ResizeObserver)new ResizeObserver(draw).observe(g)});
  // the Holdings filters; the address keeps them (pursuits.html#d=Piety&t=Rising&r=quarry)
  var F=all('[data-f]');if(F.length){var rows=all('table.pursuits tbody tr');
    var val=function(f){return f.type==='checkbox'?(f.checked?'1':''):f.value.trim()};
    var run=function(set){var v={},n=0;F.forEach(function(f){v[f.dataset.f]=val(f)});rows.forEach(function(r){var s=r.dataset,ok=(!v.d||s.d.split(' ').indexOf(v.d)>=0)&&(!v.t||s.t===v.t)&&(!v.r||s.r.split(' ').indexOf(v.r)>=0)&&(!v.m||s.m)&&(!v.q||r.textContent.toLowerCase().indexOf(v.q.toLowerCase())>=0);r.hidden=!ok;if(ok)n++});
      $('#count').textContent=n;if(set)history.replaceState(null,'','#'+F.filter(val).map(function(f){return f.dataset.f+'='+encodeURIComponent(val(f))}).join('&'))};
    var read=function(){location.hash.slice(1).split('&').forEach(function(p){var i=p.indexOf('='),f=F.filter(function(f){return f.dataset.f===p.slice(0,i)})[0];if(f){if(f.type==='checkbox')f.checked=true;else f.value=decodeURIComponent(p.slice(i+1))}});run()};
    F.forEach(function(f){f.addEventListener('input',function(){run(true)})});$('#clear').addEventListener('click',function(){F.forEach(function(f){if(f.type==='checkbox')f.checked=false;else f.value=''});run(true)});window.addEventListener('hashchange',read);read()}
})();
""")
open(os.path.join(OUTDIR, ".nojekyll"), "w").close()                    # GitHub Pages serves the files as they are

# ════════════ EVERY LINK LEADS SOMEWHERE ════════════
_pages = {f: open(os.path.join(OUTDIR, f), encoding="utf-8").read() for f in os.listdir(OUTDIR) if f.endswith(".html") and f != BOARD_ENTRY}
_ids = {f: set(re.findall(r"\bid=['\"]([^'\"]+)", t)) for f, t in _pages.items()}; _bad = {}
for f, t in _pages.items():
    for h in re.findall(r"<a\b[^>]*?\shref=['\"]([^'\"]+)", re.sub(r"<a data-game=[^>]*>", "", t)):      # the switch's links: build_wiki_both.py
        if h.startswith(("http", "mailto")): continue
        p, _, a = html.unescape(h).partition("#"); p = p or f
        if not os.path.exists(os.path.join(OUTDIR, p)) or (a and p in _ids and "=" not in a and a not in _ids[p]): _bad.setdefault(h, f)
for h, f in sorted(_bad.items()): print(f"  WARN broken link {h}  (on {f})")
print(f"wiki -> {OUTDIR}/index.html\n  {len(_pages) - _n} pages, {_n} old names that forward, {len(INDEX)} search entries, {len(_bad)} broken links")
