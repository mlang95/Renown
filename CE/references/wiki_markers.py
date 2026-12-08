#!/usr/bin/env python3
"""wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline
(RULES_reorganized_*.md) into HTML, so build_wiki.py can consume that same file.

Tables are rebuilt from renown_data, mirroring the column shapes in docx_tables.py,
so the wiki and the printed rulebook stay in sync from the one source of truth.

Integration (build_wiki.py), three edits:
    import wiki_markers as wm
    # first line of md_to_html(md,current=None):
    md = wm.preprocess_inline(md)
    # inside the while loop, just after the heading branch:
    _bh = wm.block_html(ln)
    if _bh is not None:
        close_all(); out.append(_bh); i += 1; continue

Cells are only escaped + **bold**/*em* here (no autolinking): build_wiki's own final
autolink pass runs over the injected HTML and links terms exactly once.
"""
import re, html
import renown_data as rd

VERSION = str(getattr(rd, "VERSION", ""))

# ── inline: {{VAL:dotted.path}} and {{VERSION}} ──
VAL_RE = re.compile(r"\{\{VAL:([^}]+)\}\}")
VERSION_RE = re.compile(r"\{\{VERSION\}\}")

def _resolve_val(path):
    cur = rd
    for i, seg in enumerate(path.split(".")):
        seg = seg.strip()
        if i == 0:
            cur = getattr(rd, seg, None)
        elif hasattr(cur, "get"):
            cur = cur.get(seg)
        else:
            try:
                cur = cur[seg]
            except Exception:
                cur = None
        if cur is None:
            return "?"
    return str(cur)

TERM_RE = re.compile(r"\{\{TERM:([^}]+)\}\}")
DEF_RE = re.compile(r"\{\{DEF:([^}]+)\}\}")
IDX_RE = re.compile(r"\{\{IDX:([^}]+)\}\}")

def _term(t):
    import docx_tables as _dt
    key, d = _dt.lookup(t)
    return f"**{t}** — {d}" if key else t

def _def(t):
    """{{DEF:x}}: GLOSSARY is the source of truth for a term's wording; the rules print it in place."""
    import docx_tables as _dt
    key, d = _dt.lookup(t)
    if not key:
        raise KeyError(f"DEF '{t}' is not in GLOSSARY")
    return d

def preprocess_inline(md):
    import rule_numbers as _rn
    md = _rn.resolve_plain(md)                                      # strip {{RULE:id}}, {{SEE:id}} -> "3.6 (Council Phase)"
    md = VERSION_RE.sub(VERSION, md)
    md = VAL_RE.sub(lambda m: _resolve_val(m.group(1)), md)
    md = TERM_RE.sub(lambda m: _term(m.group(1).strip()), md)      # {{TERM:x}} -> "**x** — definition"
    md = DEF_RE.sub(lambda m: _def(m.group(1).strip()), md)        # {{DEF:x}}  -> the GLOSSARY definition alone
    md = IDX_RE.sub("", md)                                         # {{IDX:x}}: print-index entry only
    # display layer (NAME_DISPLAY): rename prose, leaving {{TABLE:}} / {{DEF:}} markers intact
    return getattr(rd, "display_md", lambda x: x)(md)

# ── tiny inline formatter (escape + bold/italic/code); NO autolink ──
def _inline(s):
    s = html.escape(str(s))
    s = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    return s

def _htable(headers, rows):
    th = "".join(f"<th>{_inline(h)}</th>" for h in headers)
    trs = "".join("<tr>" + "".join(f"<td>{_inline(c)}</td>" for c in r) + "</tr>" for r in rows)
    return f"<table class='pursuits'><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table>"

def _ul(items):
    return "<ul>" + "".join(f"<li>{_inline(x)}</li>" for x in items) + "</ul>"

# ── {{TABLE:name}} renderers — mirror docx_tables.py shapes ──
def _t_public_order():
    # X = the band's value in each Era (PO_BANDS / ERAS po_scale_*); bands without a number show "—"
    if hasattr(rd, "PO_BANDS"):
        eras = list(rd.ERAS)
        rows = [[str(k), name, t.replace("{n}", "X").replace("{s}", "(s)")] +
                [str(rd.po_value(k, e)) if rd.po_value(k, e) is not None else "—" for e in eras]
                for k, (name, t, _b) in sorted(rd.PO_BANDS.items())]
        return _htable(["PO", "State", "Effect"] + [f"X: {e}" for e in eras], rows)
    rows = [[str(k), name, eff] for k, (name, eff) in sorted(rd.PUBLIC_ORDER.items())]
    return _htable(["PO", "State", "Effect"], rows)

def _t_po_modifiers():
    rows = []
    for sign in ("faith", "doubt"):
        for src, cond in rd.PO_MODIFIERS.get(sign, {}).items():
            rows.append([f"{sign.title()} +1", src, cond])
    return _htable(["Type", "Source", "Condition"], rows)

def _standing_headers():
    """Domain-board header row; tier numbers from STANDING_THRESHOLDS, rank from STANDING_RANK."""
    st = getattr(rd, "STANDING_THRESHOLDS", {"Untested": 1, "Rising": 3, "Established": 6, "Sovereign": 10})
    rk = getattr(rd, "STANDING_RANK", {})
    r = lambda t: ""   # Dec 2 2026: no "· Rank N"; each Standing's cell writes its Authority / Max Influence step
    return ["Domain", "Untested" + r("Untested")] + [f"{t} ({st[t]}){r(t)}" for t in ("Rising", "Established", "Sovereign")]

def _t_domain_board():
    b = rd.DOMAIN_BOARD
    order = ["Untested", "Rising", "Established", "Sovereign"]
    u = getattr(rd, "STANDING_RANK", {}).get("Untested", 1)
    rows = [[d, f"{d} Authority {u}; {d} Max Influence {u}."] + [rd.leadin_wrap(b[d].get(t, "")) for t in ("Rising", "Established", "Sovereign")]   # labels bold
            for d in ["Industry", "Prowess", "Cunning", "Piety"]]
    return _htable(_standing_headers(), rows)

def _t_net_influence():
    t = rd.ENVOY_OUTCOME_THRESHOLDS
    rows = [
        [f"{t.get('Condemned')} or less", "Condemned", "Resolve that Domain's Condemn effect"],
        [f"{t.get('Failed')} or less",    "Failed",    "Gain Doubt 1"],
        [f"{t.get('Passed')}+",           "Passed",    "Perform the action's Pass effect"],
        [f"{t.get('Endorsed')}+",         "Endorsed",  "Also perform the Endorsed effect"],
    ]
    return _htable(["Net Influence", "Result", "Effect"], rows)

def _t_influence_gain():
    return _htable(["Source", "Influence Change", "Notes"],
                   [[k, d.get("change", ""), d.get("notes", "")] for k, d in rd.INFLUENCE_GAIN.items()])

def _t_bandit_growth():
    return _htable(["Era", "Retinues Gained per Turn"],
                   [[k, str(v)] for k, v in rd.BANDIT_GROWTH_PER_ERA.items()])

def _t_bandit_cunning():
    return _htable([f"d{rd.BANDIT_FACES}", "Cunning Action"],
                   [[(f"{lo}" if lo == hi else f"{lo}\u2013{hi}"), a]
                    for lo, hi, a in rd.die_table_ranges(rd.BANDIT_CUNNING_TABLE)])

def _t_bandit_tactics():
    return _htable([f"d{rd.BANDIT_FACES}", "Tactic"],
                   [[(f"{lo}" if lo == hi else f"{lo}\u2013{hi}"), a]
                    for lo, hi, a in rd.die_table_ranges(rd.BANDIT_TACTIC_TABLE)])

def _t_bandit_armaments():
    return _htable(["Era", "Armament"],
                   [[k, v] for k, v in rd.BANDIT_EQUIPMENT_PER_ERA.items()])

def _t_bandit_armaments_hardcore():
    return _htable(["Era", "Armament"],
                   [[k, v] for k, v in getattr(rd, "HARDCORE_BANDIT_EQUIPMENT_PER_ERA", {}).items()])

def _t_treaties():
    return _htable(["Treaty", "Signed Via", "Era", "Effect"],
                   [[n, d.get("signed_via", ""), d.get("era", ""), d.get("effect", "")] for n, d in rd.TREATIES.items()])

def _t_edicts():
    return _htable(["Achievement", "Type", "Requirement"],
                   [[n, d.get("type", ""), d.get("requirement", "")] for n, d in rd.EDICTS.items()])

def _t_seasons():
    return _htable(["Season", "Name", "Effect"],
                   [[k, v.get("name", ""), ((getattr(rd,"SEASONAL_ECONOMY",None) or {}).get("effects") or {}).get(k, v.get("effect", ""))] for k, v in rd.SEASONS.items()])

def _t_eras():
    items = sorted(rd.ERAS.items(), key=lambda kv: kv[1].get("renown", 0))
    return _htable(["Era", "Season", "Armies", "Cities", "Influence/Turn", "Envoys", "Unlocks"],
                   [[n, d.get("renown", ""), d.get("armies", ""), d.get("cities", ""),
                     d.get("influence_per_turn", ""), d.get("envoys", ""), d.get("unlocks", "")] for n, d in items])

def _t_settlements():
    items = sorted(rd.SETTLEMENTS.items(), key=lambda kv: kv[1].get("tier", 0))
    sea = any(d.get("sea_variant") for _, d in items)
    aura = any("aura" in d for _, d in items)
    return _htable(["Settlement", "Tax", "Muster", "Wards", "Reach"] + (["Aura"] if aura else []) + ["Build"] + (["Sea Variant"] if sea else []) + ["Notes"],
                   [[n, d.get("tax_income", ""), d.get("muster_limit", ""), d.get("wards", ""),
                     d.get("reach", "")] + ([d.get("aura", "\u2014")] if aura else []) + [d.get("build_time", "")] + ([d.get("sea_variant") or "\u2014"] if sea else []) +
                    [d.get("notes", "")] for n, d in items])

def _t_terrain():
    return _htable(["Terrain", "Effect", "Raw Materials"],
                   [[t, d.get("Effect", "") or "\u2014", ", ".join(d.get("Raw Materials", [])) or "\u2014"]
                    for t, d in rd.TERRAIN.items()])

def _t_infrastructure():
    TIER_ORD = {t: i for i, t in enumerate(getattr(rd, "INFRA_TIERS", ["Primitive", "Developed", "Sophisticated"]))}
    items = sorted(rd.INFRASTRUCTURE.items(), key=lambda kv: (TIER_ORD.get(kv[1].get("tier"), 9), kv[0]))
    return _htable(["Build", "Tier", getattr(rd, "UPKEEP_TERM", "Upkeep"), "Build Time", "Requirement", "Effect"],
                   [[n, d.get("tier", ""), d.get("upkeep", ""), d.get("build_time", ""),
                     d.get("requirement", ""), rd.leadin_wrap(d.get("empire_bonus", ""))] for n, d in items])

TABLE_RENDER = {
    "public_order": _t_public_order, "po_modifiers": _t_po_modifiers, "domain_board": _t_domain_board,
    "net_influence": _t_net_influence, "influence_gain": _t_influence_gain, "bandit_growth": _t_bandit_growth,
    "treaties": _t_treaties, "edicts": _t_edicts, "seasons": _t_seasons, "eras": _t_eras,
    "settlements": _t_settlements, "terrain": _t_terrain, "infrastructure": _t_infrastructure,
    "bandit_cunning": _t_bandit_cunning, "bandit_tactics": _t_bandit_tactics,
    "bandit_armaments": _t_bandit_armaments,
    "bandit_armaments_hardcore": _t_bandit_armaments_hardcore,
}
for _k in ("eras", "terrain", "settlements", "infrastructure"):        # shapes changed in docx_tables (Compendium columns folded in): read them from there
    TABLE_RENDER.pop(_k, None)

def _render_actions(domain):
    rows = []
    for n, a in rd.ACTIONS.items():
        if a.get("domain") != domain:
            continue
        notes = a.get("notes", [])
        eff = a.get("effect", "")
        if notes:
            eff = eff + " \u2014 " + "; ".join(notes)
        rows.append([n, a.get("cost", "") or "\u2014", a.get("requires", "") or "\u2014",
                     eff, a.get("endorsed", "") or "\u2014"])
    return _htable(["Action", "Cost", "Requires", "Effect (if passes)", "Endorsed"], rows)

_LIST_SRC = {"ALLIANCE_RULES": lambda: getattr(rd, "ALLIANCE_RULES", [])}

BLOCK_MK = re.compile(r"^\s*\{\{(TABLE|ACTIONS|LIST|COLS|GLOSSARY|TOC|INDEX)(?::([^}]+))?\}\}\s*$")

def _docx_table_fallback(name):
    """Render a {{TABLE:name}} that only docx_tables.py implements: read its WordprocessingML rows back into HTML,
    so the wiki / board show the same table as Rules.docx instead of '[unknown table]'."""
    try:
        import docx_tables as _dt
        if name not in _dt.REGISTRY: return None
        xml = _dt.get(name)
    except Exception:
        return None
    return _ooxml_to_html(xml)

def _ooxml_to_html(xml):
    """Headings (<w:p> with outlineLvl) and tables, in order, from a docx_tables fragment."""
    out = []
    for blk in re.findall(r"<w:tbl>.*?</w:tbl>|<w:p\b.*?</w:p>", xml, re.S):
        if blk.startswith("<w:p"):
            lvl = re.search(r'<w:outlineLvl w:val="(\d)"', blk)
            txt = html.unescape("".join(re.findall(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", blk, re.S))).strip()
            if lvl and txt:
                h = min(6, int(lvl.group(1)) + 2)
                out.append(f"<h{h}>{_inline(txt)}</h{h}>")
            continue
        rows = []
        for tr in re.findall(r"<w:tr\b.*?</w:tr>", blk, re.S):
            cells = []
            for tc in re.findall(r"<w:tc\b.*?</w:tc>", tr, re.S):
                # a cell mixing bold and plain runs (lead-in labels: "Each Empire Phase:") keeps its bold as **..**
                runs = [(bool(re.search(r"<w:b/>", r)), "".join(re.findall(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", r, re.S)))
                        for r in re.findall(r"<w:r>.*?</w:r>", tc, re.S)]
                mixed = len({b for b, t in runs if t.strip()}) > 1
                def _para(pp):
                    rs = re.findall(r"<w:r>.*?</w:r>", pp, re.S)
                    if not mixed or not rs:
                        return "".join(re.findall(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", pp, re.S))
                    out_ = ""
                    for r in rs:
                        t = "".join(re.findall(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", r, re.S))
                        out_ += f"**{t.strip()}** " if (re.search(r"<w:b/>", r) and t.strip()) else t
                    return out_
                paras = [_para(pp) for pp in re.findall(r"<w:p\b.*?</w:p>", tc, re.S)]
                txt = " ".join(x for x in paras if x.strip())
                cells.append(html.unescape(txt))
            if cells: rows.append(cells)
        if rows:
            out.append(_htable(rows[0], rows[1:]))
    return "".join(out) or None

def block_html(line):
    """Return HTML for a block-marker line, "" for COLS (print-only), or None if
    the line isn't a block marker."""
    m = BLOCK_MK.match(line)
    if not m:
        return None
    kind, arg = m.group(1), (m.group(2) or "").strip()
    if kind in ("COLS", "TOC", "INDEX"):
        return ""                       # print-only (column breaks, contents, page-number index); drop
    if kind == "GLOSSARY":
        try:
            import docx_tables as _dt
            return _ooxml_to_html(_dt.glossary_category(arg) if arg else "") or ""
        except Exception as e:
            return f"<p><em>[glossary: {html.escape(str(e))}]</em></p>"
    if kind == "TABLE":
        r = TABLE_RENDER.get(arg)
        if r: return r()
        fb = _docx_table_fallback(arg)             # tables only docx_tables knows: reuse its rows
        return fb if fb is not None else f"<p><em>[unknown table: {html.escape(arg)}]</em></p>"
    if kind == "ACTIONS":
        return _render_actions(arg)
    if kind == "LIST":
        src = _LIST_SRC.get(arg)
        return _ul(src()) if src else f"<p><em>[unknown list: {html.escape(arg)}]</em></p>"
    return None


if __name__ == "__main__":
    # self-test: resolve every marker in the given rules file
    import sys
    src = sys.argv[1] if len(sys.argv) > 1 else "RULES_reorganized_5.md"
    import rule_numbers as _rn; text = _rn.conditionals(open(src, encoding="utf-8").read())
    text = preprocess_inline(text)
    leftover_val = VAL_RE.findall(text) + VERSION_RE.findall(text) + DEF_RE.findall(text) + TERM_RE.findall(text)
    print("unresolved inline markers:", leftover_val or "none")
    blocks = re.findall(r"^\s*\{\{(?:TABLE|ACTIONS|LIST|COLS|GLOSSARY|TOC|INDEX)(?::[^}]+)?\}\}\s*$", text, re.M)
    ok = 0
    for ln in blocks:
        h = block_html(ln)
        tag = "COLS(drop)" if h == "" else ("OK" if h and "unknown" not in h else "FAIL")
        if "unknown" in (h or ""):
            print("  ", ln.strip(), "->", tag, h)
        ok += 1
    print(f"block markers rendered: {ok}")