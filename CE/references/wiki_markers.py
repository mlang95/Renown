#!/usr/bin/env python3
"""wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline
(RULES_reorganized_*.md) into HTML, so build_wiki.py can consume that same file.

Tables are rebuilt from renown_data, mirroring the column shapes in docx_tables.py,
so the wiki and the printed rulebook stay in sync from the one source of truth.

Use: md = preprocess_inline(md) resolves the inline markers, then to_html(md, inline, head) turns the text into HTML. build_wiki.py and
gen_settlement_board.py (the video game's Reference tab) both do this, so a rule looks the same in both.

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
                cur = cur[int(seg)] if isinstance(cur, (list, tuple)) else cur[seg]   # a list item by its number, as docx_tables.value reads it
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
    md = re.sub(r"(?m)^>.*$", lambda m: VAL_RE.sub(lambda v: _resolve_val(v.group(1)), m.group(0)).replace("\n", "\n> "), md)      # a boxed example may run over several lines
    md = VAL_RE.sub(lambda m: _resolve_val(m.group(1)), md)        # a step number from the data is plain text from here on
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

# ── {{TABLE:name}} ──
# One source for every table: docx_tables.py builds it for print, and the wiki and the video game's Reference tab read the same rows back
# (_docx_table), so a value can't be right in one and wrong in another.

def _render_actions(domain):
    """{{ACTIONS:Domain}}: one block per action, the same parts and words as the printed rulebook (docx_tables.action_parts)."""
    import docx_tables as _dt
    head, out = _dt.action_common_text(domain), []
    if head: out.append(f"<p class='act-all'>{_inline(rd.display_text(head))}</p>")
    for n, a in rd.ACTIONS.items():
        if a.get("domain") != domain: continue
        body, lst = [], []
        def flush():
            if lst: body.append(_ul(lst)); lst.clear()
        for kind, txt in _dt.action_parts(n):
            txt = rd.display_text(txt)
            if kind in ("step", "note"): lst.append(txt); continue
            flush(); body.append(f"<p class='act-{kind}'>{_inline(txt)}</p>")
        flush()
        out.append(f"<section class='act' style='border-left:4px solid #{_dt.ACTION_COLOR.get(domain, ('', '999999'))[1]}' id='act-{re.sub('[^a-z0-9]+', '-', n.lower())}'><h4>{html.escape(rd.display(n))}</h4>{''.join(body)}</section>")
    return "<div class='acts'>" + "".join(out) + "</div>"

def _render_glossary(cat):
    """{{GLOSSARY:All}}: every entry alphabetically by its printed name, with letter headings; another category as a table."""
    import docx_tables as _dt
    if cat != "All": return _ooxml_to_html(_dt.glossary_category(cat)) or ""
    out, letter = [], None
    for t, d in _dt.glossary_all():
        c = next((q for q in t.upper() if q.isalnum()), ""); c = c if c.isalpha() else "0\u20139"
        if c != letter:
            if letter: out.append("</dl>")
            letter = c; out.append(f"<h3 class='gl' id='gl-{c.lower()[0]}'>{c}</h3><dl class='gloss'>")
        out.append(f"<dt>{_inline(t)}</dt><dd>{_inline(rd.leadin_wrap(rd.display_text(d)))}</dd>")
    return "".join(out) + ("</dl>" if letter else "")

BLOCK_MK = re.compile(r"^\s*\{\{(TABLE|ACTIONS|LIST|COLS|GLOSSARY|TOC|INDEX|FIG)(?::([^}]+))?\}\}\s*$")

def _docx_table(name):
    """A docx_tables table (its WordprocessingML rows) as HTML; None when there is no such table."""
    import docx_tables as _dt
    return _ooxml_to_html(_dt.get(name)) if name in _dt.REGISTRY else None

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
    """HTML for a block-marker line, "" for print-only ones, or None if the line isn't a block marker."""
    m = BLOCK_MK.match(line)
    if not m:
        return None
    kind, arg = m.group(1), (m.group(2) or "").strip()
    if kind in ("COLS", "TOC", "INDEX"):
        return ""                       # print-only (column breaks, contents, page-number index)
    try:
        if kind == "GLOSSARY": return _render_glossary(arg or "All")
        if kind == "ACTIONS": return _render_actions(arg)
        if kind == "LIST": return _ul(rd.display_text(str(x)) for x in getattr(rd, arg))
        if kind == "FIG":
            import rule_figs
            return f"<figure class='rfig-box'>{rule_figs.svg(arg)}</figure>"
        r = _docx_table(arg)
        return r if r is not None else f"<p><em>[unknown table: {html.escape(arg)}]</em></p>"
    except (AttributeError, KeyError) as e:
        return f"<p><em>[unknown {kind.lower()}: {html.escape(str(e))}]</em></p>"


def to_html(md, inline, head):
    """Rules markdown, inline markers already resolved, as HTML: for the wiki's pages and the video game's Reference tab.
    head(level, text) writes a heading; numbered steps become <ol>, "> " lines an example box."""
    L, out, i, stack = md.split("\n"), [], 0, []          # stack = open lists: [indent, "ul" | "ol"]
    def close(to=0):
        while len(stack) > to: out.append(f"</li></{stack.pop()[1]}>")
    cells = lambda r: [c.strip() for c in r.strip().strip("|").split("|")]
    while i < len(L):
        ln = L[i].rstrip(); i += 1
        if not ln.strip():
            nx = next((q for q in L[i:] if q.strip()), "")             # a blank line inside a list doesn't end it
            if not (stack and re.match(r"^\s*([-*]|\d+\.)\s+", nx)) or re.match(r"^1\.\s", nx): close()
            continue
        m = re.match(r"^(#{1,6})\s+(.*)$", ln)
        if m: close(); out.append(head(len(m.group(1)), m.group(2).strip())); continue
        bh = block_html(ln)
        if bh is not None: close(); out.append(bh); continue
        if ln.startswith(">"):
            close(); box = [ln[1:].strip()]
            while i < len(L) and L[i].startswith(">"): box.append(L[i][1:].strip()); i += 1
            out.append("<aside class='eg'>" + "".join(f"<p>{inline(x)}</p>" for x in box if x) + "</aside>"); continue
        if "|" in ln and i < len(L) and re.match(r"^\s*\|?[\s:\-|]+\|[\s:\-|]*$", L[i].rstrip()) and "-" in L[i]:
            close(); h, rows = cells(ln), []; i += 1
            while i < len(L) and "|" in L[i] and L[i].strip(): rows.append(cells(L[i])); i += 1
            out.append("<table class='pursuits'><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in h) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table>"); continue
        m = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", ln)
        if m:
            ind, tag = len(m.group(1).replace("\t", "    ")), "ol" if m.group(2)[0].isdigit() else "ul"
            opened = f"<ol start='{m.group(2)[:-1]}'>" if tag == "ol" and m.group(2) != "1." else f"<{tag}>"
            while len(stack) > 1 and ind < stack[-1][0]: close(len(stack) - 1)
            if stack and ind <= stack[-1][0]:
                if stack[-1][1] == tag: out.append("</li>")
                else: close(len(stack) - 1); out.append(opened); stack.append([ind, tag])
            else: out.append(opened); stack.append([ind, tag])
            out.append("<li>" + inline(m.group(3))); continue
        close(); out.append("<p>" + inline(ln.strip()) + "</p>")
    close()
    return "\n".join(out)


if __name__ == "__main__":
    # self-test: resolve every marker in the given rules file
    import sys
    src = sys.argv[1] if len(sys.argv) > 1 else "RULES_reorganized_5.md"
    import rule_numbers as _rn; text = _rn.conditionals(open(src, encoding="utf-8").read())
    text = preprocess_inline(text)
    leftover_val = VAL_RE.findall(text) + VERSION_RE.findall(text) + DEF_RE.findall(text) + TERM_RE.findall(text)
    print("unresolved inline markers:", leftover_val or "none")
    blocks = re.findall(r"^\s*\{\{(?:TABLE|ACTIONS|LIST|COLS|GLOSSARY|TOC|INDEX|FIG)(?::[^}]+)?\}\}\s*$", text, re.M)
    ok = 0
    for ln in blocks:
        h = block_html(ln)
        tag = "COLS(drop)" if h == "" else ("OK" if h and "unknown" not in h else "FAIL")
        if "unknown" in (h or ""):
            print("  ", ln.strip(), "->", tag, h)
        ok += 1
    print(f"block markers rendered: {ok}")