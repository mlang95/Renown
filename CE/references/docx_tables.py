#!/usr/bin/env python3
"""docx_tables.py — generate Word table fragments (OOXML) from renown_data.

Each function returns the <w:tbl>...</w:tbl> XML for one data-shaped table, built
live from the single source of truth. build_docs.py injects these into authored
prose docs wherever a {{TABLE:name}} marker appears, so the prose stays hand-
written (now in RULES_reorganized.md) while every embedded data table regenerates
from canon.

Registry at the bottom maps marker name -> builder. Add a row there to expose a
new table to the docs.
"""
import sys
sys.path.insert(0, ".")
import renown_data as rd

FONT = "EB Garamond"
HEAD_FILL = "E7DFCC"      # header row: light parchment, dark text (prints well in black and white)
RULE_CLR  = "B7AB90"      # table rules

def _esc(t):
    return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

SZ = "18"        # table cells, half-points (9 pt)
BODY_SZ = "21"   # running text (10.5 pt)

import re as _re
PAGE_TWIPS   = 10368   # Letter portrait, 0.65" margins -> 12240 - 936 - 936
COL_GAP      = 360
COL_TWIPS    = (PAGE_TWIPS - COL_GAP) // 2   # one of two text columns
USABLE_TWIPS = PAGE_TWIPS                    # width the next table fills; md_to_docx sets it to COL_TWIPS for the narrow ones
# tables that sit inside a text column in the printed rulebook; every other table spans the page
NARROW = {"ages", "net_influence", "court_sessions", "siege_calculus", "bandit_cunning", "bandit_tactics",
          "infra_tiers", "decline", "retinues", "holding_costs", "bandits_by_era", "bandit_armaments_hardcore", "po_modifiers", "shields", "armor"}
INDEXED = set()      # terms (as printed) that the book's own text indexes: the glossary adds an index entry only for the others

def set_width(tw=None):
    global USABLE_TWIPS
    USABLE_TWIPS = tw or PAGE_TWIPS
CHAR_W   = 105         # ~twips per char, EB Garamond 8.5pt (generous, bold headers)
CELL_PAD = 180         # left+right cell margin (90+90)
SLACK    = 120

_BOLD = _re.compile(r"\*\*(.+?)\*\*")

XE_RE = _re.compile("\x00XE:([^\x00]+)\x00")

def xe_mark(term):
    """Sentinel a builder appends to cell/prose text; rendered as an invisible XE index field."""
    return f"\x00XE:{term}\x00"

def xe_field_xml(term):
    """OOXML runs for one { XE "term" } index entry (Word + LibreOffice build {{INDEX}} from these)."""
    t = rd.display_text(str(term)).replace('"', "'").replace(":", "\\:")
    t = _re.sub(r"^\[Domain\] (.+)$", r"\1, [Domain]", t)
    return ('<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
            f'<w:r><w:instrText xml:space="preserve"> XE "{_esc(t)}" </w:instrText></w:r>'
            '<w:r><w:fldChar w:fldCharType="end"/></w:r>')

def _cell(text, bold=False, w_dxa=1000, fill=None, keep=False):
    text = getattr(rd, "display_text", lambda x: x)(str(text))   # display layer (keywords, names in cells)
    xes = "".join(xe_field_xml(m) for m in XE_RE.findall(text))
    text = XE_RE.sub("", text)
    def run(t, b):
        return (f'<w:r><w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}" w:cs="{FONT}"/>'
                f'{"<w:b/><w:bCs/>" if b else ""}<w:sz w:val="{SZ}"/><w:szCs w:val="{SZ}"/></w:rPr>'
                f'<w:t xml:space="preserve">{_esc(t)}</w:t></w:r>')
    runs, pos = "", 0
    for m in _BOLD.finditer(text):              # honor **bold** segments in the data
        if m.start() > pos:
            runs += run(text[pos:m.start()], bold)
        runs += run(m.group(1), True)
        pos = m.end()
    if pos < len(text):
        runs += run(text[pos:], bold)
    if not runs:
        runs = run("", bold)
    runs += xes
    shd = f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>' if fill else ""
    return (f'<w:tc><w:tcPr><w:tcW w:w="{w_dxa}" w:type="dxa"/>{shd}</w:tcPr>'
            f'<w:p><w:pPr>{"<w:keepNext/>" if keep else ""}<w:spacing w:before="0" w:after="0"/>'
            f'<w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:sz w:val="{SZ}"/></w:rPr></w:pPr>'
            f'{runs}</w:p></w:tc>')

# Text measurement: the real EB Garamond metrics when references/fonts is present (PIL), else CHAR_W per character.
_FONTS = {}
def _font(bold):
    if bold not in _FONTS:
        try:
            import os
            from PIL import ImageFont
            fn = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts",
                              "EBGaramond-Bold.ttf" if bold else "EBGaramond-Regular.ttf")
            _FONTS[bold] = ImageFont.truetype(fn, 400)
        except Exception:
            _FONTS[bold] = None
    return _FONTS[bold]

_TW = {}
def _tw(text, bold=False):
    """Width of text in twips at the table size (SZ half-points)."""
    k = (text, bold)
    if k not in _TW:
        f = _font(bold)
        pt = float(SZ) / 2
        _TW[k] = (f.getlength(text) / 400 * pt * 20) if f else len(text) * CHAR_W
    return _TW[k]

def _wrap_lines(text, avail, bold=False):
    """Lines a cell needs in `avail` twips of text width (greedy word wrap; an over-long word takes extra lines)."""
    sp = _tw(" ", bold)
    lines, cur = 1, 0.0
    for w in _re.split(r"\s+", text.strip()):
        if not w:
            continue
        L = _tw(w, bold)
        if cur == 0:
            cur = L
        elif cur + sp + L <= avail:
            cur += sp + L
        else:
            lines += 1; cur = L
        while cur > avail and avail > 0:
            lines += 1; cur -= avail
    return lines

def _col_widths(headers, rows, step=60):
    """Absolute column widths (twips) summing to the usable page width.
    Each column starts wide enough for its longest single word (no word breaks mid-token). The rest of the page
    width goes, a step at a time, to whichever column most reduces the table's total height (sum over rows of the
    row's tallest cell). Columns of short names / lists ("Established Industry", "Alchemy, Forgotten Catacombs")
    therefore wrap to two lines when that lets a long Effect column shrink by more."""
    table = [list(headers)] + [list(r) for r in rows]
    ncol = len(headers)
    cells = [[_re.sub(XE_RE, "", str(r[c]) if c < len(r) else "").replace("**", "") for c in range(ncol)] for r in table]
    bold = lambda k: k == 0
    lword = [max(max((_tw(w, bold(k)) for w in _re.split(r"\s+", row[c]) if w), default=0) for k, row in enumerate(cells))
             for c in range(ncol)]
    w = [int(lw + CELL_PAD + SLACK) for lw in lword]
    if sum(w) >= USABLE_TWIPS:                                # too many columns: scale to fit
        scale = USABLE_TWIPS / sum(w)
        w = [max(300, int(x * scale)) for x in w]
        w[-1] += USABLE_TWIPS - sum(w)
        return w
    avail = lambda x: x - CELL_PAD - SLACK / 2
    lines = [[_wrap_lines(row[c], avail(w[c]), bold(k)) for c in range(ncol)] for k, row in enumerate(cells)]
    spare = USABLE_TWIPS - sum(w)
    def lines_at(c, width):
        return [_wrap_lines(row[c], avail(width), bold(k)) for k, row in enumerate(cells)]
    while spare >= step:
        base = sum(max(r) for r in lines)
        best = None
        for c in range(ncol):
            cur_c = sum(r[c] for r in lines)
            for k in range(1, int(spare // step) + 1):          # smallest widening that saves a line somewhere
                col = lines_at(c, w[c] + k * step)
                trial = sum(max(max(r[:c] + r[c + 1:], default=0), col[q]) for q, r in enumerate(lines))
                if base - trial > 0 or cur_c - sum(col) > 0:
                    key = ((base - trial) / k, (cur_c - sum(col)) / k)
                    if best is None or key > best[0]:
                        best = (key, c, k, col)
                    break
        if best is None:
            break                                              # every cell already as short as it can get
        _, c, k, col = best
        w[c] += k * step; spare -= k * step
        for q, r in enumerate(lines):
            r[c] = col[q]
    if spare > 0:                                              # leftover: share by each column's one-line width
        nat = [max(_tw(row[c], bold(k)) for k, row in enumerate(cells)) + 1 for c in range(ncol)]
        tot = sum(nat)
        w = [w[c] + int(spare * nat[c] / tot) for c in range(ncol)]
    w[-1] += USABLE_TWIPS - sum(w)                            # absorb rounding
    return w

def _table(headers, rows, widths=None):
    dxa = list(widths) if widths else _col_widths(headers, rows)
    bd = '<w:tblBorders>' + ''.join(                               # horizontal rules only
        f'<w:{e} w:val="single" w:sz="{s}" w:space="0" w:color="{RULE_CLR}"/>'
        for e, s in (("top", 8), ("bottom", 8), ("insideH", 4))) + '</w:tblBorders>'
    cm = ('<w:tblCellMar><w:top w:w="45" w:type="dxa"/><w:left w:w="90" w:type="dxa"/>'
          '<w:bottom w:w="45" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>')
    look = '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>'
    tblpr = (f'<w:tblPr><w:tblW w:w="{USABLE_TWIPS}" w:type="dxa"/><w:jc w:val="center"/>{bd}'
             f'<w:tblLayout w:type="fixed"/>{cm}{look}</w:tblPr>')
    grid = '<w:tblGrid>' + ''.join(f'<w:gridCol w:w="{d}"/>' for d in dxa) + '</w:tblGrid>'
    head = '<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>' + ''.join(_cell(h, True, d, HEAD_FILL, True) for h, d in zip(headers, dxa)) + '</w:tr>'
    # a table of up to 14 rows stays on one page; a longer one keeps at least two rows with its header and two on its last page
    n = len(rows); hold = lambda i: i < n - 1 and (n <= 14 or i == 0 or i == n - 2)
    body = ''.join('<w:tr><w:trPr><w:cantSplit/></w:trPr>' + ''.join(_cell(c, False, d, keep=hold(i)) for c, d in zip(r, dxa)) + '</w:tr>' for i, r in enumerate(rows))
    return f'<w:tbl>{tblpr}{grid}{head}{body}</w:tbl>'

# ── table builders ──
def _only_varying(head, rows, keep):
    """Drop a column whose value is the same in every row (it says nothing in the table); `keep` = headers always kept."""
    ks = [i for i, h in enumerate(head) if h in keep or len({r[i] for r in rows}) > 1]
    return [head[i] for i in ks], [[r[i] for i in ks] for r in rows]

def retinue_source(n):
    """The Holdings that unlock a Retinue type ("Every player" for the one you start with)."""
    hit = [h for h, v in rd.NODES.items() if not v.get("deprecated") and _re.search(r"Unlocks?\s+(?:[^;.]*\b)?" + _re.escape(rd.display(n)) + r"\b", rd.display_text(str(v.get("innate", ""))))]
    return ", ".join(rd.display(h) for h in hit) or ("Every player" if n == next(iter(rd.RETINUES)) else "\u2014")

def retinues():
    aura = any("aura" in x for x in rd.RETINUES.values())               # Aura column only when the data has it
    se = getattr(rd, "SEASONAL_ECONOMY", None) or {}                    # seasonal economy: Muster and Winter Supply columns; Cost = Spoils of War
    sea = bool(se.get("muster") and se.get("supply"))   # Dec 20 2026: with army_cost (the Era's Army cost) no price columns: the Era table has it
    ac = bool(se.get("army_cost"))
    rows = [[n] + ([str(se["muster"].get(n, "—")), str(se["supply"].get(n, "—"))] if sea else []) + ([] if ac else [str(x.get("cost", ""))]) + [f"{x['to_hit']}+", str(x['endurance']), f"{x['shaking']}+",
             str(x.get("speed", "—"))] + ([str(x.get("aura", "—"))] if aura else []) + [str(x.get("max_size", "—")),
             "Unbreakable" if x.get("unbreakable") else "—"] for n, x in rd.RETINUES.items()]
    if ac:
        head = ["Retinue", "Strikes on", "Endurance", "Morale", "Speed"] + (["Aura"] if aura else []) + ["Max Size", "Keyword"]
        head, rows = _only_varying(head, rows, {"Retinue", "Strikes on", "Endurance", "Morale"})
        return _table(head + ["Unlocked by"], [r + [retinue_source(n)] for r, n in zip(rows, rd.RETINUES)])
    return _table(["Retinue"] + (["Muster", "Winter " + getattr(rd, "SUPPLY_TERM", "Supply"), "Spoils of War"] if sea else [] if ac else ["Cost"])
                  + ["To Strike", "Endurance", "Morale", "Speed"] + (["Aura"] if aura else []) + ["Max Size", "Keyword"], rows)

def settlements():
    # 9-col form matching the authored Rules table; sourced from SETTLEMENTS.
    sea = any(v.get("sea_variant") for v in rd.SETTLEMENTS.values())      # no column when no Settlement has a sea variant (SIMPLE)
    aura = any("aura" in v for v in rd.SETTLEMENTS.values())
    mus = any(v.get("muster_limit") for v in rd.SETTLEMENTS.values())      # Dec 24 2026: no Muster Limits in the board game version (MUSTER_FULL)
    up = any(v.get("upkeep") for v in rd.SETTLEMENTS.values())             # NEW_ECON (Dec 23 2026): a Settlement's own Upkeep, also its Settle / Expand cost
    cost = lambda n, v: str(v.get("settle_cost", v["tax_income"])) if v.get("tax_income") else "—"   # Settle / Expand: the new tier's Tax Income (Hamlets aren't built)
    if up and all(str(v.get("settle_cost", "")) == str(v["upkeep"]) for n, v in rd.SETTLEMENTS.items() if n != "Hamlet"):
        # Settle / Expand cost = the new tier's Upkeep (the rules say so under the table): no Cost column
        gar = all(v.get("garrison") for n, v in rd.SETTLEMENTS.items() if n != "Hamlet")
        rows = [[n, f"{v['tax_income']:,}", f"{v['upkeep']:,}", str(v["build_time"]), str(v["wards"]), str(v["reach"])] + ([str(v["muster_limit"])] if mus else [])
                + ([str(v["garrison"])] if gar else []) + [v["notes"] or "\u2014"] for n, v in rd.SETTLEMENTS.items() if n != "Hamlet"]
        return _table(["Settlement", "Tax Income", rd.UPKEEP_TERM, "Build Timer", "Wards", "Reach"] + (["Muster Limit"] if mus else []) + (["Garrison"] if gar else []) + ["Notes"], rows)
    rows = [[str(v["tier"]), n] + ([v["sea_variant"] or "None"] if sea else []) + [str(v["tax_income"])] + ([str(v["upkeep"])] if up else []) + [cost(n, v)] + ([str(v["muster_limit"])] if mus else []) + [str(v["build_time"]), str(v["wards"]),
             str(v["reach"])] + ([str(v.get("aura", "—"))] if aura else []) + [v["notes"] or "—"]
            for n, v in rd.SETTLEMENTS.items() if n != "Hamlet"]   # Dec 19 2026 (designer): a Hamlet isn't a Settlement; it's under Your Capital
    return _table(["Tier", "Settlement"] + (["Sea"] if sea else []) + ["Tax"] + ([rd.UPKEEP_TERM] if up else []) + ["Cost"] + (["Muster"] if mus else []) + ["Build", "Wards", "Reach"] + (["Aura"] if aura else []) + ["Notes"], rows)

def eras():
    # PHASE_REFORM: Diplomacy has no Envoys, so no Diplo Authority column (the data keeps it; Dec 5 2026, designer)
    da = not getattr(rd, "PHASE_REFORM", False)
    yt = getattr(rd, "YEAR_TRACK", False)   # Dec 16 2026: the 10-year game reads Eras by Year
    ac = any("army_cost" in v for v in rd.ERAS.values())   # Dec 20 2026: the Era's Army cost and what an Army stands for
    st = getattr(rd, "SUPPLY_TERM", "Supply")
    if yt and ac:
        def ed(v):                                          # Edicts gained each turn, and the actions each one performs
            e, a = v.get("personal_envoys", 0), v.get("actions_per_envoy", 1)
            return "\u2014" if not e or not a else f"{e}" + (f", {a} actions each" if a > 1 else "")
        ct = not getattr(rd, "ERA_REWORK", False)            # the full game also limits Cities
        rows = [[n, f"Year {v['year']}", str(v["armies"]), v.get("formation", "\u2014"), f"{v['army_cost']:,}", str(v.get("max_settlements", "\u2014"))] + ([str(v["cities"])] if ct else []) + [
                 f"+{v['influence_per_turn']}", ed(v), v["unlocks"] or "\u2014"] for n, v in rd.ERAS.items()]
        return _table(["Era", "Begins", "Max Armies", "An Army is", "Army cost", "Max Settlements"] + (["Max Cities"] if ct else []) + ["Influence", "Edicts", "New in this Era"], rows)
    rows = [[n, str(v["year"] if yt else v["renown"]), str(v["armies"])] + ([v.get("formation", "—"), f"{v['army_cost']:,}"] if ac else []) + ([] if getattr(rd, "ERA_REWORK", False) else [str(v["cities"])]) + [str(v.get("max_settlements", "—")),
             f"+{v['influence_per_turn']}"] + ([str(v["innate_diplomacy_influence"])] if da else []) + [v.get("envoys", "") or "—",
             v["unlocks"] or "—"]
            for n, v in rd.ERAS.items()]
    return _table(["Era", "Year" if yt else "Season", "Armies"] + (["An Army is", "Army " + st] if ac else []) + ([] if getattr(rd, "ERA_REWORK", False) else ["Cities"]) + ["Max Settlements", "Infl/Turn"] + (["Diplo Authority"] if da else []) + ["Envoys", "Unlocks"], rows)

def public_order():
    # X = the band's value in each Era (PO_BANDS / ERAS po_scale_*); bands without a number show "—"
    if hasattr(rd, "PO_BANDS"):
        eras = list(rd.ERAS)
        rows = [[str(k), name, t.replace("{n}", "X").replace("{s}", "(s)")] +
                [str(rd.po_value(k, e)) if rd.po_value(k, e) is not None else "—" for e in eras]
                for k, (name, t, _b) in sorted(rd.PO_BANDS.items())]
        return _table(["At", "Band", "Effect"] + [f"X: {e}" for e in eras], rows)
    rows = [[str(k), name, eff] for k, (name, eff) in sorted(rd.PUBLIC_ORDER.items())]
    return _table(["At", "Band", "Effect"], rows)

def po_modifiers():
    rows = []
    for sign in ("faith", "doubt"):
        for src, cond in rd.PO_MODIFIERS.get(sign, {}).items():
            rows.append([f"{sign.title()} +{(getattr(rd, 'PO_MODIFIER_AMOUNT', {}) or {}).get(src, 1)}", src, cond])
    return _table(["Type", "Source", "Condition"], rows)
    

DOMAIN_ORDER = ["Prowess", "Cunning", "Piety", "Industry"]   # Envoy resolution order (Diplomacy first where it appears)

def _standing_headers():
    """Domain-board header row; tier numbers from STANDING_THRESHOLDS, rank from STANDING_RANK."""
    st = getattr(rd, "STANDING_THRESHOLDS", {"Untested": 1, "Rising": 3, "Established": 6, "Sovereign": 10})
    rk = getattr(rd, "STANDING_RANK", {})
    r = lambda t: ""   # Dec 2 2026: no "· Rank N"; each Standing's cell writes its Authority / Max Influence step
    return ["Domain", "Untested" + r("Untested")] + [f"{t} ({st[t]}){r(t)}" for t in ("Rising", "Established", "Sovereign")]

_RANK_STEP = _re.compile(r"(\w+) Authority \+\d+; \1 Max Influence \+\d+\.\s*")   # DOMAIN_BOARD's _rank_step text

def domain_board():
    # Full authored shape: Untested..Sovereign per domain, then the two influence rows.
    # Combat standing effects (rd.STANDING_EFFECTS) are folded into the same cell —
    # they unlock from the domain board, so they aren't partitioned out.
    b = rd.DOMAIN_BOARD
    se = getattr(rd, "STANDING_EFFECTS", {})
    def cell(d, tier):
        base = rd.leadin_wrap(_RANK_STEP.sub("", (b[d].get(tier, "") or "")).strip())   # Standing name and timing labels bold; the Authority / Max Influence step is the table's first row
        cmb = se.get((d, tier))
        if cmb:
            base = (base + " " if base else "") + str(cmb).strip()
        return base
    rows = [[d, cell(d, "Rising"), cell(d, "Established"), cell(d, "Sovereign")]
            for d in DOMAIN_ORDER if d in b]                        # Untested has no Standing effect: no column
    # Dec 24 2026 (designer): what every Standing gives in its own Domain, once, as totals, above the effects
    rk = rd.STANDING_RANK
    rows.insert(0, ["**Every Domain**"] + [f"**Authority {rk[t]}, Max Influence {rk[t]}** on that Domain's Envoys" for t in ("Rising", "Established", "Sovereign")])
    # Influence-by-Standing rows live in the rules' own "Standing & Influence" table (not repeated here)
    return _table([h for h in _standing_headers() if not h.startswith("Untested")], rows)

def court_sessions():
    return _table(["Session", "Topic"], [[d, t] for d, t in rd.COURT_SESSIONS.items()])

def envoy_outcomes():
    DOM = ([] if getattr(rd, "PHASE_REFORM", False) else ["Diplomacy"]) + DOMAIN_ORDER   # PHASE_REFORM: no Diplomacy Envoys
    rows = [[d,
             rd.ENVOY_OUTCOMES[d].get("condemned", ""),
             rd.ENVOY_OUTCOMES[d].get("failed", ""),
             rd.ENVOY_OUTCOMES[d].get("passed", ""),
             rd.ENVOY_OUTCOMES[d].get("endorsed", "")]
            for d in DOM if d in rd.ENVOY_OUTCOMES]
    return _table(["Domain", "Condemned", "Failed", "Passed", "Endorsed"], rows)

def net_influence():
    # Numbers come from canon; the result/effect wording is fixed rules text.
    t = rd.ENVOY_OUTCOME_THRESHOLDS
    rows = [
        [f"{t['Condemned']} or less", "Condemned", "Don't perform the action. Resolve the Domain's Condemned effect."],
        [f"{t['Condemned'] + 1} to {t['Failed']}", "Failed", "Don't perform the action. Gain Doubt +1."],
        [f"{t['Passed']} to {t['Endorsed'] - 1}", "Passed", "Perform the action."],
        [f"{t['Endorsed']} or more", "Endorsed", "Perform the action, then its Endorsed effect."],
    ]
    return _table(["Net Influence", "Result", "What happens"], rows)

def influence_gain():
    rows = [[k, d.get("change", ""), d.get("notes", "")] for k, d in rd.INFLUENCE_GAIN.items()]
    return _table(["Source", "Influence", "Notes"], rows)

def treaties():
    rows = [[n, d.get("signed_via", ""), d.get("era", ""), d.get("effect", "")]
            for n, d in rd.TREATIES.items()]
    return _table(["Treaty", "Signed Via", "Era", "Effect"], rows)

def bandit_growth():
    rows = [[k, str(v)] for k, v in rd.BANDIT_GROWTH_PER_ERA.items()]
    return _table(["Era", "Retinues Gained per Turn"], rows)

def _die_span(lo, hi):
    return f"{lo}" if lo == hi else f"{lo}\u2013{hi}"

def _die_rows(table):
    return [[_die_span(lo, hi), action] for lo, hi, action in rd.die_table_ranges(table)]

def bandit_cunning():
    return _table([f"d{rd.BANDIT_FACES}", "Cunning Action"], _die_rows(rd.BANDIT_CUNNING_TABLE))

def bandit_tactics():
    return _table([f"d{rd.BANDIT_FACES}", "Tactic"], _die_rows(rd.BANDIT_TACTIC_TABLE))

def bandit_armaments():
    return _table(["Era", "Armament"],
                  [[k, v] for k, v in rd.BANDIT_EQUIPMENT_PER_ERA.items()])

def bandit_armaments_hardcore():
    return _table(["Era", "Armament"],
                  [[k, v] for k, v in getattr(rd, "HARDCORE_BANDIT_EQUIPMENT_PER_ERA", {}).items()])

def bandits_by_era():
    """Bandit growth + armaments in one table (one row per Era)."""
    eras = list(dict.fromkeys(list(rd.BANDIT_GROWTH_PER_ERA) + list(rd.BANDIT_EQUIPMENT_PER_ERA)))
    return _table(["Era", "Retinues Gained per Turn", "Armament"],
                  [[e, str(rd.BANDIT_GROWTH_PER_ERA.get(e, "\u2014")), rd.BANDIT_EQUIPMENT_PER_ERA.get(e, "\u2014")] for e in eras])

def edicts():
    rows = [[getattr(rd, "renown_name", rd.display)(n), d.get("type", ""), d.get("requirement", "")] for n, d in rd.EDICTS.items() if not d.get("deprecated")]   # Dec 20 2026: display names (Merchant King, Emperor)
    return _table(["Achievement", "Type", "Requirement"], rows)

def gear_name(n):
    """An item's printed name; a weapon's second profile reads "Bastard Sword (2H)"."""
    two = getattr(rd, "WEAPON_2H_PROFILES", {})
    return rd.display(two[n]) + " (2H)" if n in two else rd.display(n)

def _gear_note(x):
    """A weapon's own limits (data "note"), as a sentence. Dec 28 2026: the tables left them out, so no rulebook or wiki said them."""
    s = str(x.get("note") or "").strip().rstrip(".")
    return rd.display_text(s[:1].upper() + s[1:]) + "." if s else "\u2014"

def _named_gear(head, tbl, vals, notes=False):
    """Short gear list (rd.TIER_GEAR): what unlocks each item last, its tier or the Holding that names it."""
    src = rd.gear_sources()
    rows = [[gear_name(n)] + vals(n, x)
            + [", ".join(rd.display(h) for h in src.get(n, [])) or ("\u2014" if n in rd.WEAPON_2H_PROFILES else "Every Army")] + ([_gear_note(x)] if notes else []) for n, x in tbl.items() if n]
    return _table(*_only_varying(head + ["Unlocked by"] + (["Notes"] if notes else []), rows, set(head) - {"Keywords"} | {"Unlocked by"}))

def weapons():
    if getattr(rd, "TIER_GEAR", False):
        return _named_gear(["Weapon", "AP", "Initiative", "Keywords"], rd.WEAPONS, lambda n, x: [str(x["ap"]), f"{x['init']:+d}", ", ".join(rd.display_tags(x["tags"])) or "\u2014"], notes=True)
    rows = [[gear_name(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(x["tier"])), str(x["ap"]), f"{x['init']:+d}", ", ".join(getattr(rd, "display_tags", lambda t, ranged=False: list(t or []))(x["tags"], ranged=(n in rd.RANGED))) or "—", _gear_note(x)]
           for n, x in rd.WEAPONS.items()]
    return _table(["Weapon", "Tier", "AP", "Initiative", "Keywords", "Notes"], rows)

def armor():
    if getattr(rd, "TIER_GEAR", False):
        return _named_gear(["Armor", "Save", "Keywords"], rd.ARMORS, lambda n, x: [f"{x['save']}+", ", ".join(x["tags"]) or "\u2014"])
    rows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(x["tier"])), f"{x['save']}+", ", ".join(x["tags"]) or "—"]
           for n, x in rd.ARMORS.items()]
    return _table(*_only_varying(["Armor", "Tier", "Save", "Keywords"], rows, {"Armor", "Tier", "Save"}))

def season_parts(s):
    """A Season's text (SEASONAL_ECONOMY effects) sorted into its phase, its gold, and what it does to Armies."""
    fx = ((getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("effects") or {}).get(s) or rd.SEASONS[s]["effect"]
    out = {"phase": [], "gold": [], "army": []}
    for t in [x.strip() for x in _re.split(r"(?<=[.])\s+(?=[A-Z])", fx) if x.strip()]:
        k = "phase" if _re.search(r"\bPhase\b", t) else "gold" if _re.search(r"\b[Ii]ncome\b|^Pay\b", t) else "army"
        out[k].append(t.rstrip("."))
    return {k: ". ".join(v) or "\u2014" for k, v in out.items()}

def season_order():
    ks = list(rd.SEASONS); y = getattr(rd, "AGE_YEAR_SEASON", ks[0])
    return ks[ks.index(y):] + ks[:ks.index(y)] if y in ks else ks    # cycle order, starting with the Season that turns the Year

def seasons():
    ks = season_order()
    if ((getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("effects")):
        return _table(["Season", "Season Phase", "Gold", "Armies and Sieges"], [[s] + [season_parts(s)[k] for k in ("phase", "gold", "army")] for s in ks])
    fx = ((getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("effects") or {})   # seasonal economy: its Season text
    rows = [[s, rd.SEASONS[s]["name"], fx.get(s, rd.SEASONS[s]["effect"])] for s in ks]
    return _table(["Season", "Name", "Effect"], rows)

def ages():
    rows = [[n, a["rising"] or "Each player's choice", f"{a['years'][0]}\u2013{a['years'][1]}"]
            for n, a in getattr(rd, "AGES", {}).items()]
    return _table(["Age", "Starting Rising", "Starting Year"], rows)

def ranged():
    if getattr(rd, "TIER_GEAR", False):
        return _named_gear(["Ranged Weapon", "AP", "Initiative", "Keywords"], rd.RANGED, lambda n, x: [str(x["ap"]), f"{x['init']:+d}", ", ".join(rd.display_tags(x["tags"], ranged=True)) or "\u2014"], notes=True)
    rows = [[rd.display(n), (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(x["tier"])), str(x["ap"]), f"{x['init']:+d}", ", ".join(getattr(rd, "display_tags", lambda t, ranged=False: list(t or []))(x["tags"], ranged=(n in rd.RANGED))) or "—", _gear_note(x)]
           for n, x in rd.RANGED.items()]
    return _table(["Ranged Weapon", "Tier", "AP", "Initiative", "Keywords", "Notes"], rows)

def shields():
    if getattr(rd, "TIER_GEAR", False):
        return _named_gear(["Shield", "Save bonus", "Keywords"], rd.SHIELDS, lambda n, x: [f"+{x['save_bonus']}", ", ".join(x["tags"]) or "\u2014"])
    rows = [[rd.display(n) if n else "None", (getattr(rd,"ITEM_TIER_DISPLAY",{}).get(n) or rd.display_tier(x["tier"])) or "—", f"+{x['save_bonus']}", f"{x['init']:+d}",
             ", ".join(x["tags"]) or "—"] for n, x in rd.SHIELDS.items()]
    return _table(["Shield", "Tier", "Save bonus", "Initiative", "Keywords"], rows)

def infrastructure():
    wu = (getattr(rd, "SEASONAL_ECONOMY", None) or {}).get("infra_upkeep")   # seasonal economy: the Winter Upkeep
    tc = getattr(rd, "INFRA_TIER_COST", {}) or {}
    rows = [[n, v.get("tier", ""), (str(tc[v.get("tier")]) if v.get("tier") in tc else "—"), str(wu.get(n, 0) if wu else v.get("upkeep", "")), str(v.get("build_time", "")),
             v.get("requirement", ""), rd.leadin_wrap(v.get("empire_bonus", ""))]
            for n, v in rd.INFRASTRUCTURE.items()]
    per = " per Settlement" if getattr(rd, "INFRA_PER_SETTLEMENT", False) else ""   # Dec 24 2026 (designer): a Wonder's are paid once
    if per:
        for r, v in zip(rows, rd.INFRASTRUCTURE.values()):
            if v.get("tier") == "Wondrous": r[2], r[3] = r[2] + " in all", r[3] + " in all"
    return _table(["Infrastructure", "Tier", "Cost" + per, ("Winter " if wu else "") + getattr(rd, "UPKEEP_TERM", "Upkeep") + per, "Build Time", "Requirement", "Empire Bonus"], rows)

def holding_costs():
    """Build cost and Build Timer by the Standing a Holding requires (HOLDING_BUILD_COST, HOLDING_TIER_COST)."""
    bc, tc = getattr(rd, "HOLDING_BUILD_COST", {}) or {}, getattr(rd, "HOLDING_TIER_COST", {}) or {}
    rows = [[("Untested" if k is None else k), str(bc[k]), str(tc.get(k, (None, "—"))[1])] for k in bc]
    return _table(["Holding", "Cost", "Build Timer"], rows)

def infra_tiers():
    """Cost and Build Timer by Infrastructure tier (INFRA_TIER_COST; BUILD_TIMERS Infrastructure / Wonder)."""
    tc, bt = getattr(rd, "INFRA_TIER_COST", {}) or {}, getattr(rd, "BUILD_TIMERS", {}) or {}
    per = getattr(rd, "INFRA_PER_SETTLEMENT", False)
    rows = [[t, str(c) + (" in all" if per and t == "Wondrous" else ""), str((bt.get("Infrastructure") or {}).get(t, bt.get("Wonder", "—") if t == "Wondrous" else "—"))] for t, c in tc.items()]
    return _table(["Tier", "Cost per Settlement" if per else "Cost", "Build Timer"], rows)

_TAC_BASE = {"Hill": "Grassland", "Grassland": "Grassland", "Wetlands": "Wetlands", "Forest": "Forest",
             "Tundra": "Tundra", "Mountains": "Mountains", "Water": "Water"}

def terrain():
    """One row per terrain: what it does on the map, what it does in a Battle there, and the Raw Materials beside it."""
    tac = getattr(rd, "TACTICAL_TERRAIN", {}) or {}
    first = {_TAC_BASE.get(k, k): v.get("effect", "") for k, v in tac.items() if k not in rd.TERRAIN or k not in ("Hill",)}
    cap = lambda x: (x[:1].upper() + x[1:] + ("" if x.endswith(".") else ".")) if x and x != "\u2014" else "\u2014"
    rows = []
    for t, v in rd.TERRAIN.items():
        eff, bat = v.get("Effect", ""), first.get(t, "")
        if t == "Hill":                                              # a Hill is Grassland for Settlements and Wards; its text is a Battle effect
            eff, bat = f"Counts as Grassland: {rd.TERRAIN['Grassland']['Effect'][0].lower()}{rd.TERRAIN['Grassland']['Effect'][1:]}".replace(" (a Hill counts)", ""), tac.get("Hill", {}).get("effect", eff)
        if bat.rstrip(".").lower() == eff.rstrip(".").lower(): bat = ""
        rows.append([t, cap(eff), ", ".join(v.get("Raw Materials", []) or []) or "\u2014", cap(bat) if bat else "\u2014"])
    return _table(["Terrain", "On the map", "Raw Materials", "In a Battle there"], rows)

def _terrain_old():
    battle = {}
    for feat, fd in (getattr(rd, "TACTICAL_TERRAIN", {}) or {}).items():
        base = _TAC_BASE.get(feat, feat); note = fd.get("effect", "")
        battle.setdefault(base, []).append(f"{feat}: {note}" if feat != base else note)
    rows = [[t, v.get("Effect", "") or "—", ", ".join(v.get("Raw Materials", [])) or "—",
             "  ".join(battle.get(t, [])) or "—"] for t, v in rd.TERRAIN.items()]
    return _table(["Terrain", "Map Effect", "Raw Materials", "Battle Effect"], rows)

def tactical_terrain():
    rows = [[t, v.get("identify", ""), v.get("effect", "")] for t, v in rd.TACTICAL_TERRAIN.items()]
    return _table(["Tactical Terrain", "Identify", "Effect"], rows)

def factions():
    fb = getattr(rd, "faction_body", lambda k: rd.FACTIONS[k].get("mechanic", ""))   # name = mechanic title; body without it
    rows = [[n, v.get("feel", ""), v.get("difficulty", ""), v.get("strength", ""), rd.leadin_wrap(fb(n))]
            for n, v in rd.FACTIONS.items()]
    return _table(["Faction", "Feel", "Difficulty", "Strength", "Mechanic"], rows)

def timers():
    rows = [[n + xe_mark(n), ("—" if v.get("default") is None else str(v.get("default"))),
             v.get("where", ""), v.get("tracks", "")] for n, v in rd.TIMERS.items()]
    return _table(["Timer", "Default", "Where", "Tracks"], rows)

def decline():
    """DECLINE_TABLE: per turn of the Decline (1 = the turn after the Decline Era begins), Doubt gained, Upkeep paid once, Supply paid per Army (Empire Phase)."""
    up, su = getattr(rd, "UPKEEP_TERM", "Upkeep"), getattr(rd, "SUPPLY_TERM", "Supply")
    rows = [[str(t), f"+{r.get('doubt', 0)}", f"{r.get('upkeep', 0):,}", f"{r.get('supply', 0):,}"]
            for t, r in sorted(getattr(rd, "DECLINE_TABLE", {}).items())]
    return _table(["Turn of the Decline", "Doubt", up, f"{su} per Army"], rows)

def build_timers():
    rows = []
    for k, v in rd.BUILD_TIMERS.items():
        if not getattr(rd, "INFRA_ON", True) and k in ("Infrastructure", "Wonder"): continue
        if isinstance(v, dict):
            for sub, sv in v.items():
                rows.append([f"{k} ({sub})", str(sv)])
        else:
            rows.append([k, str(v)])
    return _table(["Build", "Turns"], rows)

def _siege_text_sources(sign):
    """[(name, kind, value, condition)] for every 'Siege Timer +X' (sign '+') or '-X' (sign '-') in Holding,
    Infrastructure / Wonder and Heritage text. Condition = the clause's leading 'While ...' text, if any."""
    pat = _re.compile(r"Siege Timers?\s*" + (r"\+" if sign == "+" else "[\u2212-]") + r"\s*(\d+)")
    srcs = [("Holding", n, f"{v.get('innate', '')}; {'' if getattr(rd, 'SIMPLE', False) else v.get('mastery', '')}") for n, v in rd.NODES.items()]
    srcs += [("Infrastructure", n, str(v.get("empire_bonus", ""))) for n, v in rd.INFRASTRUCTURE.items()]
    if getattr(rd, "HERITAGES", True):   # Dec 17 2026: Heritages toggle
        srcs += [("Faction", n, str(v.get("mechanic", ""))) for n, v in rd.FACTIONS.items()]
    out = []
    for kind, name, txt in srcs:
        for m in pat.finditer(txt.replace("**", "")):
            head = txt[:m.start()].replace("**", "")
            cond = _re.search(r"(While [^.;]*?),[^.;]*$", head)
            out.append((name, kind, int(m.group(1)), cond.group(1) if cond else ""))
    return out

def siege_calculus(mode="Lay Siege"):
    spec = rd.SIEGE_CALCULUS[mode]; vals = rd.SIEGE_SOURCE_VALUES
    def fmt(src):
        v = vals.get(src, {})
        if v.get("from") == "SETTLEMENTS":
            ts={t: s[v["field"]] for t, s in rd.SETTLEMENTS.items()}
            if v.get("capital"): return f"+{min(ts.values())} to +{max(ts.values()) + v['capital']}", ("its Wards: " if getattr(rd, "CAPITAL_EXTRA_WARDS", 0) else "") + ", ".join(f"{t} {n}" for t, n in ts.items() if t != "Hamlet") + f"; a capital {v['capital']} more"   # SIEGE_WARDS
            return f"+{min(ts.values())} to +{max(ts.values())}", ", ".join(f"{t} {n}" for t, n in ts.items())
        if v.get("from") == "text":   # its own "Siege Timer +X" text, counted only in its own Settlement
            hit=[f"+{val}" for name, kind, val, cond in _siege_text_sources("+") if name == src]
            return (" / ".join(hit) or "\u2014"), "only in its own Settlement" if hit else "value undefined"
        if v.get("from")=="board_state": return f"+{v['value']}", v.get("rule","")
        if "value" in v: return f"+{v['value']}", ""
        return "\u2014","value undefined"
    kinds = {n: "Infrastructure" for n in rd.INFRASTRUCTURE}
    kinds.update({n: "Holding" for n in rd.NODES})
    def note(src, n):
        return "; ".join(x for x in (kinds.get(src, ""), n) if x)
    listed = list(spec["settlement_sources"])
    rows = [[src, t, note(src, n)] for src in listed for t, n in [fmt(src)]]
    if mode == "Lay Siege":
        for name, kind, val, cond in _siege_text_sources("+"):
            if name in listed:
                continue
            rows.append([name, f"+{val}", "; ".join(x for x in (kind, cond) if x)])
    if spec.get("attacker_sources"):
        red = sorted(f"{name} \u2212{val}" for name, kind, val, cond in _siege_text_sources("-"))
        rows.append(["Attacker effects","\u2212 varies",", ".join(red) or "from effect text"])
    if mode == "Lay Siege":                                         # Dec 24 2026 (designer): what changes how it counts down, beside the values
        rows.append(["Winter", "paused", "Siege Timers don't count down"])
        for n, v in rd.NODES.items():
            if v.get("deprecated"): continue
            for m in _re.finditer(r"(?:Your )?Siege Timers count down ([^;.]+)", str(v.get("innate", ""))):
                rows.append([n, m.group(1).strip(), "Holding; the besieger's Siege Timers"])
    return _table(["Source","Siege Timer","Note"], rows)

def _heading_xml(text, level):
    """A heading paragraph in md_to_docx's heading styles (the wiki reads the outline level)."""
    return (f'<w:p><w:pPr><w:pStyle w:val="Heading{level}"/><w:keepNext/>'
            f'<w:outlineLvl w:val="{level - 1}"/></w:pPr>'
            f'<w:r><w:t xml:space="preserve">{_esc(getattr(rd, "display_text", lambda x: x)(text))}</w:t></w:r></w:p>')

_REQ_TOK = _re.compile(r"^(Rising|Established|Sovereign)\s+(Prowess|Cunning|Piety|Industry)$", _re.I)
_REQ_ANY = _re.compile(r"^(\d+)\s+(Rising|Established|Sovereign)$", _re.I)
_ST_RANK = {"Rising": 1, "Established": 2, "Sovereign": 3}

def _req_groups(unlock):
    """Standing-requirement groups for one unlock string: [] (none), ['Rising Industry'], or one per '+' part."""
    u = (unlock or "").strip()
    if u in ("", "-", "\u2014"):
        return []
    return [t.strip() for t in _re.split(r"\s*[+,]\s*", u) if t.strip()]

def _req_label(tok):
    m = _REQ_ANY.match(tok)
    if m:
        n = int(m.group(1)); return f"{n} Domain{'s' if n != 1 else ''} at {m.group(2).title()}"
    return tok

def _req_key(tok):
    m = _REQ_TOK.match(tok)
    if m:
        return (0, DOMAIN_ORDER.index(m.group(2).title()), _ST_RANK[m.group(1).title()])
    m = _REQ_ANY.match(tok)
    if m:
        return (1, int(m.group(1)), _ST_RANK[m.group(2).title()])
    return (2, 0, 0)

def holding_groups():
    """[(Domain heading, [(Standing label | None, [Holding key, ...])])], every live Holding once: by the one Standing it needs, or under
    "Several Domains" when it needs more than one."""
    g = {}
    for n, v in rd.NODES.items():
        if v.get("deprecated"): continue
        reqs = _req_groups(v.get("unlock"))
        many = len(reqs) > 1 or any(_REQ_ANY.match(t) for t in reqs)
        g.setdefault(("Several Domains", " + ".join(_req_label(t) for t in sorted(reqs, key=_req_key))) if many else
                     ("No Requirement", None) if not reqs else (_REQ_TOK.match(reqs[0]).group(2).title(), _req_label(reqs[0])), []).append(n)
    out = []
    for dom in ["No Requirement"] + DOMAIN_ORDER + ["Several Domains"]:
        ks = [k for k in g if k[0] == dom]
        ks.sort(key=lambda k: _req_key(k[1]) if k[1] and "+" not in k[1] and _REQ_TOK.match(k[1]) else (3, 0, 0) if k[1] else (-1, 0, 0))
        if dom == "Several Domains":
            out.append((dom, [(None, sorted((n for k in ks for n in g[k]), key=lambda n: rd.display(n).lower()))]))
        else:
            out.append((dom, [(k[1], sorted(g[k], key=lambda n: rd.display(n).lower())) for k in ks]))
    return [(d, x) for d, x in out if x and x[0][1]]

def either(names):
    """"A", "A or B", "A, B or C"."""
    return " or ".join([", ".join(names[:-1])] * (len(names) > 1) + names[-1:])

def is_monument(v): return v.get("type") == "Monument" or bool(v.get("monument"))

def holdings():
    """Every live Holding once, grouped by the Standing it needs (holding_groups)."""
    chain = getattr(rd, "CHAIN_TERM", "Efficient")
    term = getattr(rd, "PURSUIT_TERM", ("Pursuit", "Pursuits"))[0]
    infra = getattr(rd, "INFRA_ON", True) and any(v.get("infrastructure_req") for v in rd.NODES.values() if not v.get("deprecated"))
    def row(n, several):
        v = rd.NODES[n]; eff = v.get("efficient")
        eff_txt = either([rd.display(e) for e in ([eff] if isinstance(eff, str) else eff)]) if eff else "\u2014"
        ter = v.get("terrain")
        if ter and eff_txt == "\u2014": eff_txt = "On " + either([rd.display(t) for t in (ter if isinstance(ter, list) else [ter])])
        name = f"**{rd.display(n)}**" + (" (Monument)" if is_monument(v) else "") + (" (Natural)" if v.get("natural") else "") + xe_mark(rd.display(n))
        needs = [" + ".join(_req_label(t) for t in sorted(_req_groups(v.get("unlock")), key=_req_key))] if several else []
        return [name] + needs + ([rd.display_text(v.get("infrastructure_req", "")) or "\u2014"] if infra else []) + [eff_txt,
                rd.leadin_wrap(rd.display_text(v.get("innate", "") or "")) or "\u2014"]
    out = []
    hdr = lambda several: [term] + (["Needs"] if several else []) + (["Infrastructure"] if infra else []) + ["Builds on", "Effect"]
    groups = holding_groups()
    one = [row(n, False) for d, gs in groups if d != "Several Domains" for _, ns in gs for n in ns]
    widths = _col_widths(hdr(False), one)                                # one column grid for every one-Domain table
    for dom, gs in groups:
        out.append(_heading_xml(dom, 2))
        several = dom == "Several Domains"
        for label, ns in gs:
            if label: out.append(_heading_xml(label, 3))
            out.append(_table(hdr(several), [row(n, several) for n in ns], widths=None if several else widths))
    return "".join(out)

def tactic_matrix():
    T = rd.TACTICS
    def cell(a, b):
        v = rd.TACTIC_MATRIX.get((a, b))
        if not v: return ""
        me = v[0]; bits = []
        if me.get("end"): return "Battle ends" + (", you gain Strained" if me.get("strain") else "")
        if me.get("no_combat"): return "No combat"
        if me.get("I"):  bits.append(f"Initiative {me['I']:+d}")
        if me.get("TH"): bits.append(f"Strike {me['TH']:+d}")
        if me.get("TS"): bits.append(f"Save {me['TS']:+d}")
        if me.get("strain"): bits.append("Strained")
        if me.get("blunder"): bits.append(rd.BLUNDER)
        return ", ".join(bits) or "\u2014"
    return _table(["Your Tactic \u2193  Theirs \u2192"] + list(T), [["**" + a + "**"] + [cell(a, b) for b in T] for a in T])

def trade_rules():
    t = rd.TRADE_RULES
    se = getattr(rd, "SEASONAL_ECONOMY", None) or {}
    return _table(["Rule", "Value"], [["Income per Craft", str(t["income_per_craft"])],
                                      ["Requirements", t["requirements"]],
                                      ["Trade Season", se["trade_season"]] if se.get("trade_season") else ["No-trade Season", t["no_trade_season"]]])


REGISTRY = {
    "retinues": retinues, "settlements": settlements, "eras": eras,
    "public_order": public_order, "po_modifiers": po_modifiers,
    "domain_board": domain_board, "envoy_outcomes": envoy_outcomes, "court_sessions": court_sessions,
    "net_influence": net_influence, "influence_gain": influence_gain,
    "treaties": treaties, "bandit_growth": bandit_growth, "edicts": edicts,
    "weapons": weapons, "armor": armor, "seasons": seasons, "ages": ages,
    "ranged": ranged, "shields": shields, "infrastructure": infrastructure,
    "terrain": terrain, "tactical_terrain": tactical_terrain,
    "factions": factions, "timers": timers, "build_timers": build_timers, "holding_costs": holding_costs, "infra_tiers": infra_tiers, "siege_calculus": siege_calculus,
    "bandit_cunning": bandit_cunning, "bandit_tactics": bandit_tactics,
    "bandit_armaments": bandit_armaments, "bandit_armaments_hardcore": bandit_armaments_hardcore, "bandits_by_era": bandits_by_era,
    "holdings": holdings, "tactic_matrix": tactic_matrix, "trade_rules": trade_rules, "decline": decline,
}

# ── running text: paragraphs with **bold** leads ──
def _run(text, bold=False, ital=False, size=None, color=None):
    style = ("<w:b/><w:bCs/>" if bold else "") + ("<w:i/><w:iCs/>" if ital else "") + (f'<w:color w:val="{color}"/>' if color else "")
    return (f'<w:r><w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/>{style}'
            f'<w:sz w:val="{size or BODY_SZ}"/></w:rPr><w:t xml:space="preserve">{_esc(text)}</w:t></w:r>')

def _rich(text, size=None):
    """Runs of a text that may hold **bold** and index marks; names pass through the display layer."""
    text = rd.display_text(str(text)); out = ""
    for j, chunk in enumerate(XE_RE.split(text)):
        if j % 2: out += xe_field_xml(chunk); continue
        pos = 0
        for m in _BOLD.finditer(chunk):
            if m.start() > pos: out += _run(chunk[pos:m.start()], size=size)
            out += _run(m.group(1), True, size=size); pos = m.end()
        if pos < len(chunk): out += _run(chunk[pos:], size=size)
    return out

def _p(runs_xml, before=0, after=40, left=0, first=0, keep_next=False, keep=True, style=None, tabs="", bar=""):
    ps = f'<w:pStyle w:val="{style}"/>' if style else ""
    k = ("<w:keepNext/>" if keep_next else "") + ("<w:keepLines/>" if keep else "")
    ind = (f'<w:ind w:left="{left}" ' + (f'w:hanging="{-first}"' if first < 0 else f'w:firstLine="{first}"') + '/>') if left or first else ""
    tb = f'<w:tabs><w:tab w:val="right" w:pos="{tabs}"/></w:tabs>' if tabs else ""
    return f'<w:p><w:pPr>{ps}{k}{bar}{tb}<w:spacing w:before="{before}" w:after="{after}"/>{ind}</w:pPr>{runs_xml}</w:p>'

# ── {{ACTIONS:Domain}} — every action of a Domain: name, cost and need, effect, Endorsed effect, notes ──
def action_common(domain):
    """{"cost": .., "endorsed": ..} for whatever every action of a Domain shares: said once under the heading, not on each action."""
    acts = [a for a in rd.ACTIONS.values() if a.get("domain") == domain]; out = {}
    for k in ("cost", "endorsed"):
        vals = {str(a.get(k) or "None") for a in acts}
        if len(acts) > 1 and len(vals) == 1: out[k] = vals.pop()
    return out

def action_common_text(domain):
    c = action_common(domain); d = "" if domain == "Diplomacy" else f"{domain} "
    bits = ([f"**Cost** of every {d}action: {'none' if c['cost'] == 'None' else c['cost']}."] if "cost" in c and domain != "Diplomacy" else [])
    if c.get("endorsed", "None") != "None": bits.append(f"**Endorsed** effect of every {d}action: {c['endorsed'].rstrip('.')}.")
    if getattr(rd, "ACTION_COMMON_NOTE", {}).get(domain): bits.append(rd.ACTION_COMMON_NOTE[domain])
    return " ".join(bits)

def action_parts(name):
    """An action as [(kind, text)]: meta (cost and Standing, unless every action of the Domain shares them), text, step, endorsed, note."""
    a, c = rd.ACTIONS[name], action_common(rd.ACTIONS[name].get("domain")); cost, req, end = str(a.get("cost") or "None"), a.get("requires"), a.get("endorsed")
    meta = ([f"**Cost:** {'none' if cost == 'None' else cost}"] if "cost" not in c else []) + ([f"**Requires** {req}"] if req else [])
    steps = getattr(rd, "ACTION_STEPS", {}).get(name)
    out = [("meta", "; ".join(meta))] if meta else []
    out += [("text", steps[0])] + [("step", x) for x in steps[1:]] if steps else [("text", a.get("effect", ""))] + [("note", x) for x in a.get("notes") or []]
    if end and "endorsed" not in c: out.append(("endorsed", f"**Endorsed:** {end}"))
    return out

# each Domain's actions carry its color (title, side bar and the section's heading), so a section is found at a glance (Dec 24 2026, designer)
ACTION_COLOR = {"Prowess": ("9E2B25", "9E2B25"), "Cunning": ("1C1C20", "1C1C20"), "Piety": ("7E5F08", "C6A024"), "Industry": ("2E5A8C", "2E5A8C"), "Diplomacy": ("4F6B3A", "6F8F52")}   # (letters, bar)
def _bar(domain, space=6):
    c = ACTION_COLOR.get(domain); return f'<w:pBdr><w:left w:val="single" w:sz="24" w:space="{space}" w:color="{c[1]}"/></w:pBdr>' if c else ""

def _action_block(name):
    """A short action stays in one piece; a long one may break after its first lines."""
    parts = action_parts(name); whole = sum(len(t) for _, t in parts) < 650
    dom = rd.ACTIONS[name].get("domain"); b, b2 = _bar(dom), _bar(dom, 9)   # a bullet hangs 60 twips in: its bar sits 3 pt further out
    out = _p(_run(rd.display(name), bold=True, size=24, color=ACTION_COLOR.get(dom, ("7A2E22",))[0]) + xe_field_xml(name), before=140, after=10, keep_next=True, bar=b)
    for i, (kind, t) in enumerate(parts):
        nxt = i < len(parts) - 1 and (whole or kind == "meta" or i == 0)
        out += (_p(_rich(t), after=40, left=260, first=-200, keep_next=nxt, style="ListBullet", bar=b2) if kind in ("step", "note") else _p(_rich(t), after=40, keep_next=nxt, bar=b))
    return out

def actions(domain):
    head = action_common_text(domain)
    return (_p(_rich(head), after=60) if head else "") + "".join(_action_block(n) for n, a in rd.ACTIONS.items() if a.get("domain") == domain)

# ── {{VAL:dotted.path}} — resolve one scalar out of renown_data ──
# Path syntax: NAME or NAME.key or NAME.key.subkey. dict keys and (rarely) list
# indices both work. Returns str(value); raises on a bad path so build fails loud.
def value(path):
    parts = path.split(".")
    cur = getattr(rd, parts[0])
    for p in parts[1:]:
        if isinstance(cur, dict):
            cur = cur[p]
        elif isinstance(cur, (list, tuple)):
            cur = cur[int(p)]
        else:
            raise KeyError(f"VAL path '{path}': cannot index {type(cur).__name__} with '{p}'")
    return str(cur)

# ── {{LIST:NAME}} — render a renown_data list of strings as bullets ──
def list_block(name):
    seq = getattr(rd, name)
    if not isinstance(seq, (list, tuple)):
        raise KeyError(f"LIST '{name}' is not a list/tuple")
    return "".join(_p(_rich(item), after=50, left=260, first=-200, style="ListBullet") for item in seq)

def get(name):
    if name not in REGISTRY:
        raise KeyError(f"no table '{name}'. available: {sorted(REGISTRY)}")
    return REGISTRY[name]()

# ── glossary access (for {{DEF:term}} and {{GLOSSARY}} markers) ──
def _gloss_lookup():
    """Return {lower_term: (display_term, definition)} from renown_data.GLOSSARY,
    resolving constant-keyed entries to their string form."""
    out = {}
    disp = getattr(rd, "display_text", lambda x: x)
    for k, v in rd.GLOSSARY.items():
        term = str(k)
        out[term.lower()] = (term, v)
        out.setdefault(disp(term).lower(), (term, v))     # "Holding" finds the "Pursuit" entry
    return out

def lookup(term):
    """(canonical key, definition) for a term or its display name; (None, '') if unknown."""
    return _gloss_lookup().get(term.lower(), (None, ""))

def glossary_categories():
    """[(title, [canonical term, ...])] from renown_data.GLOSSARY_CATEGORIES (terms that exist only)."""
    g = {str(k) for k in rd.GLOSSARY}
    return [(title, [str(t) for t in terms if str(t) in g])
            for title, terms in getattr(rd, "GLOSSARY_CATEGORIES", [])]

def glossary_all():
    """[(printed term, definition)] of every glossary entry, alphabetical by the name players read."""
    disp = getattr(rd, "display_text", lambda x: x)
    seen = {}
    skip = set(getattr(rd, "GLOSSARY_UNPRINTED", ()))   # Dec 24 2026: explained by a table already
    for k, v in rd.GLOSSARY.items():
        if str(k) in skip: continue
        seen.setdefault(disp(str(k)), (str(k), v))
    key = lambda t: _re.sub(r"[^a-z0-9 ]", "", t.lower())
    return [(t, see_definition(*seen[t])) for t in sorted(seen, key=key)]

def glossary_paragraphs(title="All"):
    """The glossary for print: letter headings, one hanging paragraph per term, each term an index entry."""
    if title != "All": return glossary_category(title)
    out, letter = [], None
    for t, d in glossary_all():
        c = next((q for q in t.upper() if q.isalnum()), "")
        c = c if c.isalpha() else "0\u20139"
        if c != letter:
            letter = c; out.append(_p(_run(c, bold=True, size=28, color="7A2E22"), before=120, after=20, keep_next=True))
        out.append(_p(_run(t, bold=True, size=19) + ("" if t in INDEXED else xe_field_xml(t)) + _run(" \u2014 ", size=19) + _rich(rd.leadin_wrap(d) if hasattr(rd, "leadin_wrap") else d, size=19), after=36, left=160, first=-160, keep=len(d) < 420))
    return "".join(out)

def glossary_category(title):
    """{{GLOSSARY:Category}} — one category as a Term | Definition table; each term is an index entry."""
    if title == "All":
        return _table(["Term", "Definition"], [[t + xe_mark(t), d] for t, d in glossary_all()])
    cats = dict(glossary_categories())
    if title not in cats:
        raise KeyError(f"no glossary category '{title}'. available: {list(cats)}")
    g = {str(k): v for k, v in rd.GLOSSARY.items()}
    rows = [[t + xe_mark(t), see_definition(t, g[t])] for t in cats[title]]
    return _heading_xml(f"Glossary · {title}", 4) + _table(["Term", "Definition"], rows)

_SENT_END = _re.compile(r"(?<!\be\.g)(?<!\bi\.e)(?<!\betc)(?<!\bvs)\.(?=\s+[A-Z(])")

def _first_sentence(text):
    m = _SENT_END.search(str(text))
    return str(text)[:m.end()] if m else str(text)

def see_definition(term, full):
    """GLOSSARY_SEE terms: first sentence (or the given short text) + "See <rule> (<section>)"; else the full text.
    Rule numbers come from rule_numbers.ANCHORS (filled when the rules md is numbered)."""
    v = getattr(rd, "GLOSSARY_SEE", {}).get(term)
    if not v:
        return full
    short, aid = v if isinstance(v, tuple) else (_first_sentence(full), v)
    import rule_numbers as rn
    r = rn.ref(aid)
    if not r:
        print(f"  docx_tables: GLOSSARY_SEE '{term}' -> '{aid}' unresolved; printing the full definition", file=sys.stderr)
        return full
    short = short.strip()
    return f"{short}{'' if short.endswith(('.', ')')) else '.'} See {r[1]} ({r[0]})."

def definition(term):
    """The definition string for a term (case-insensitive); '' if unknown."""
    g = _gloss_lookup()
    hit = g.get(term.lower())
    return hit[1] if hit else ""

def glossary_block():
    """The full glossary as an alphabetized definition list (term bold, def after)."""
    g = rd.GLOSSARY
    items = sorted(((str(k), v) for k, v in g.items()), key=lambda x: x[0].lower())
    paras = []
    for term, d in items:
        paras.append(
            f'<w:p><w:pPr><w:spacing w:after="40"/><w:rPr>{_FONT_RPR}</w:rPr></w:pPr>'
            f'<w:r><w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:b/><w:bCs/><w:sz w:val="17"/></w:rPr>'
            f'<w:t xml:space="preserve">{_esc(term)} — </w:t></w:r>'
            f'<w:r><w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:sz w:val="17"/></w:rPr>'
            f'<w:t xml:space="preserve">{_esc(d)}</w:t></w:r></w:p>')
    return "".join(paras)

_FONT_RPR = f'<w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}"/><w:sz w:val="17"/>'

if __name__ == "__main__":
    print("Available {{TABLE:name}} markers:", ", ".join(sorted(REGISTRY)))