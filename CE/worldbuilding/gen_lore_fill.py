"""
gen_lore_fill.py
================
The lore fill-in documents (designer, Dec 14 2026): Word files in lore_fill/ —
a start page, five top-level documents and one per culture — where every piece
of writing has its own box (a content control tagged with a slot id). Each box
says how long the piece should be and where it will be used, with the design
notes for that subject greyed above it.

Boxes start with the text the world book already has. Text the book marks as
unauthored keeps its "WIP ->" mark (highlighted); import_lore_fill.py leaves
those paragraphs out until they are rewritten. Running this again keeps what is
in the documents and adds boxes for new subjects.

    python gen_lore_fill.py          # (re)writes lore_fill/
    python import_lore_fill.py       # documents -> lore_text.py
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
for p in (HERE, ROOT):
    if p not in sys.path:
        sys.path.insert(0, p)

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

import gen_book_json as GB
import gen_cultures as G
import import_lore_fill as IMP
import renown_worldlore as W
import renown_data_d10 as D

OUT = os.path.join(HERE, "lore_fill")
WIP = "WIP → "
INK, GREY, ACCENT, BOX = RGBColor(0x22, 0x1e, 0x1a), RGBColor(0x80, 0x78, 0x70), RGBColor(0x7a, 0x22, 0x1a), "F4EFE4"

# slot kinds: (label, length, words max for the report, where the text will be used)
K = {
    "tagline":  ("Tagline", "up to 15 words", 15, "card headers · board culture picker · wiki infobox"),
    "pitch":    ("Pitch", "40–80 words", 80, "board culture picker · setup sheet (what they do best)"),
    "summary":  ("Summary", "40–60 words", 60, "rulebook sidebar · wiki lead · back of book"),
    "overview": ("Overview", "150–300 words", 300, "rulebook section opener · codex chapter intro"),
    "codex":    ("Codex entry", "1–5 pages", None, "world book / codex chapter"),
    "quotes":   ("Voices", "1–3 short quotes, each with its speaker", 90, "chapter epigraphs · cards · loading screens"),
    "section":  ("", "a paragraph or two", 250, "world book culture page"),
    "place":    ("", "a paragraph", 200, "world book map chapter · wiki"),
    "event":    ("", "a line or a paragraph", 150, "world book timeline · chronicle"),
    "relation": ("", "a paragraph", 150, "world book culture page (rivals)"),
    "essay":    ("", "as long as it needs", None, "world book"),
    "flavour":  ("", "one or two sentences", 40, "cards · Holding and Monument cards · wiki"),
}


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")


def flat(v):
    """Design notes as readable text, whatever shape they are stored in."""
    if v is None:
        return ""
    if isinstance(v, str):
        return G.clean(v)
    if isinstance(v, dict):
        return "  ".join(f"{k.replace('_', ' ')}: {flat(x)}" for k, x in v.items() if flat(x))
    if isinstance(v, (list, tuple)):
        return "; ".join(flat(x) for x in v if flat(x))
    return str(v)


def paras(text, wip=False):
    """Prose -> paragraphs; unauthored ones keep the book's WIP mark."""
    out = [G.decaps(p.strip()) for p in str(text or "").split("\n\n") if p.strip()]
    return [(WIP + p if wip and not p.startswith(WIP) else p) for p in out]


def dn(name):
    return getattr(D, "NAME_DISPLAY", {}).get(name, name)


# ---------------------------------------------------------------------------- the documents as data
# a document = {"file", "title", "sub", "items"}; items: ("h1"|"h2", text) / ("note", label, text) /
# ("slot", id, kind, title, prefill[], notes[(label, text)]) / ("flavour", heading, [(id, name, note, prefill[])])

def slot(sid, kind, title=None, prefill=None, notes=None):
    return ("slot", sid, kind, title or K[kind][0], prefill or [], [n for n in (notes or []) if n[1]])


def doc_realm():
    it = [("h1", "The Realm"),
          slot("realm.tagline", "tagline", "The Realm — tagline"),
          slot("realm.summary", "summary", "The Realm — summary"),
          slot("realm.overview", "overview", "The Realm — overview", notes=[("Rulebook", "Opens the rulebook's Introduction.")]),
          ("h1", "The Hook"), slot("realm.hook", "essay", "The Hook", paras(W.PROSE.get("THE HOOK"))),
          ("h1", "The Premise"), slot("realm.premise", "essay", "The Premise", paras(W.PROSE.get("THE PREMISE"))),
          ("h1", "The World")]
    for k in ("THE WORLD", "HOW PEOPLES FORM", "THE FIFTEEN", "THE TIMELINE", "THE FOUR HEARTLANDS", "THE SIX PAIRS", "THE FOUR POLYMATHS"):
        if W.PROSE.get(k):
            it.append(slot("realm.essay." + slug(k), "essay", k.title(), paras(W.PROSE[k], wip=k not in GB.AUTHORED_PROSE)))
    it.append(("h1", "The Four Threads"))
    for title, members in W.THREADS:
        it += [("h2", title.title()), ("note", "Cultures", ", ".join(members)),
               slot("thread." + slug(title), "essay", title.title() + " — opening", paras(W.PROSE.get(title, ""), wip=title not in GB.AUTHORED_PROSE))]
    it.append(("h1", "The Domains"))
    for dom, dd in W.DOMAINS.items():
        n = [(k.replace("_", " ").capitalize(), flat(dd.get(k))) for k in ("core_value", "self_image", "sacred", "government", "economy", "military_doctrine", "lore_voice", "taboo")]
        it += [("h2", dom),
               slot(f"domain.{slug(dom)}.tagline", "tagline", f"{dom} — tagline", notes=n),
               slot(f"domain.{slug(dom)}.summary", "summary", f"{dom} — summary"),
               slot(f"domain.{slug(dom)}.codex", "codex", f"{dom} — codex entry"),
               slot(f"domain.{slug(dom)}.quotes", "quotes", f"{dom} — voices")]
    return {"file": "01 The Realm.docx", "title": "The Realm", "sub": "Front of book: the world, the hook, the premise, the threads, the Domains", "items": it}


def doc_faith():
    it = [("h1", "The Faith"),
          slot("faith.summary", "summary", "The Faith — summary", notes=[("Divinity", flat(getattr(W, "DIVINITY_RULE", "")))]),
          slot("faith.tetramorph", "codex", "The Tetramorph", notes=[(k.replace("_", " ").capitalize(), flat(v)) for k, v in W.TETRAMORPH.items()]),
          ("h1", "The Gods")]
    for god, g in W.GODS.items():
        n = [(k.capitalize(), flat(g.get(k))) for k in ("tier", "domain", "order", "head", "seat", "nature")]
        it += [("h2", god),
               slot(f"god.{slug(god)}.tagline", "tagline", f"{god} — tagline", notes=n),
               slot(f"god.{slug(god)}.summary", "summary", f"{god} — summary"),
               slot(f"god.{slug(god)}.codex", "codex", f"{god} — codex entry"),
               slot(f"god.{slug(god)}.quotes", "quotes", f"{god} — voices")]
    return {"file": "02 The Faith.docx", "title": "The Faith", "sub": "The Tetramorph and the gods", "items": it}


OWNED = {p: c for c, ps in W.PLACE_OWNERS.items() for p in ps}


def doc_map():
    rl = W.MAP.get("regional_lore", {})
    it = [("h1", "The Sea"), slot("map.sea", "place", "The Sea", paras(W.MAP.get("sea"), wip=True))]
    for name, txt in W.MAP.get("sea_stretches", {}).items():
        it.append(slot("map.stretch." + slug(name), "place", name, paras(txt, wip=True)))
    it.append(("h1", "The Four Corners"))
    for corner, places in GB.CORNERS:
        it += [("h2", corner), slot(f"map.corner.{slug(corner)}", "place", f"The {corner} corner", notes=[("Notes", flat(W.MAP['corners'].get(corner)))])]
        own = [p for p in places if p in OWNED]
        if own:
            it.append(("note", "In the culture documents", "; ".join(f"{p} → {OWNED[p]}" for p in own)))
        for p in places:
            if p not in OWNED and p in rl:
                it.append(slot("map.place." + slug(p), "place", p, paras(rl[p], wip=True)))
    it.append(("h1", "Isles and Waters"))
    for p in GB.ISLES + [x for x in W.PLACE_UNOWNED if x not in GB.ISLES]:
        if p in OWNED:
            it.append(("note", p, "→ in the " + OWNED[p] + " document"))
        elif p in rl:
            it.append(slot("map.place." + slug(p), "place", p, paras(rl[p], wip=True)))
    return {"file": "03 The Map.docx", "title": "The Map", "sub": "Seas, corners and the places no culture holds (held places are in each culture's document)", "items": it}


def doc_history():
    it = [("h1", "History"),
          slot("history.summary", "summary", "History — summary", notes=[("An Age is", flat(W.AGES.get("an_age_is")))]),
          ("h1", "The Age of Darkness")]
    og = W.TIMELINE.get("old_gods_era", {})
    it += [slot("darkness.summary", "summary", "The Age of Darkness — summary", notes=[("Dating", flat(og.get("dating"))), ("Premise", flat(og.get("premise")))]),
           slot("darkness.codex", "codex", "The Age of Darkness — in depth",
                notes=[(k.replace("_", " ").capitalize(), flat(og.get(k))) for k in ("the_four_foundings", "the_slow_expansion", "consequence", "the_name")])]
    yz = W.TIMELINE.get("year_zero", {})
    if yz:
        it += [("h1", "Year Zero"), slot("history.year-zero", "event", yz.get("event", "Year Zero"), paras(yz.get("content"), wip=True))]
    starts, names = W.TIMELINE["age_starts"], W.AGES["names"]
    for dom in starts:
        nm = names.get(dom, dom)
        it += [("h1", nm), ("note", "Begins", f"Year {starts[dom]}"),
               slot(f"age.{slug(dom)}.tagline", "tagline", f"{nm} — tagline"),
               slot(f"age.{slug(dom)}.summary", "summary", f"{nm} — summary"),
               slot(f"age.{slug(dom)}.overview", "overview", f"{nm} — overview")]
        for e in W.TIMELINE["events"]:
            if str(e.get("age", "")).split(" ")[0].split("(")[0].strip() != dom:
                continue
            ev = G.clean(e.get("event", ""))
            sid = f"age.{slug(dom)}.event.{e.get('year', '')}-{slug(' '.join(ev.split()[:5]))}"
            it.append(slot(sid, "event", f"Year {e.get('year', '')}", paras(ev, wip=True)))
    it.append(("h1", "The Eras of Play"))
    for era, er in D.ERAS.items():
        it.append(slot(f"era.{slug(era)}.summary", "summary", f"The {era} Era — summary",
                       notes=[("In play", f"Renown {er.get('renown')} · unlocks {flat(er.get('unlocks'))}")]))
    return {"file": "04 History.docx", "title": "History", "sub": "The Age of Darkness, the Ages, their events, and the Eras of play", "items": it}


def culture_owner_of():
    """Monument / Wonder -> the first culture that lists it (each gets one box)."""
    mon, won = {}, {}
    for c, cd in D.CULTURES.items():
        for m in cd.get("monuments", []):
            mon.setdefault(m, c)
        for w in cd.get("wonders", []):
            won.setdefault(w, c)
    return mon, won


def doc_culture(n):
    c, a = W.CULTURES[n], W.CULTURE_AXES.get(n, {})
    dom = c.get("domains", [])
    DD = W.DOMAINS.get(dom[0], {}) if dom else {}
    pure = c.get("type") == "pure"
    sheet = [(lab, flat(DD.get(dk, "") if pure else (a.get(ak) or DD.get(dk, "")))) for ak, dk, lab in GB.SHEET]
    s = slug(n)
    it = [("h1", "At a Glance"),
          slot(f"culture.{s}.tagline", "tagline", notes=[("Identity", flat(c.get("identity"))), ("Heraldry", flat(c.get("heraldry")))]),
          slot(f"culture.{s}.pitch", "pitch", prefill=paras(c.get("profile_summary"))),
          slot(f"culture.{s}.summary", "summary"),
          ("h1", "Overview"),
          slot(f"culture.{s}.overview", "overview", prefill=paras(W.OVERVIEW.get(n, ""))),
          ("h1", "Codex"),
          slot(f"culture.{s}.codex", "codex", notes=sheet)]
    secs, seen = [], set()
    for f, lab in GB.EXTRAS + [("winter_voyage", "Winter voyage")]:
        if c.get(f) and lab not in seen:
            seen.add(lab)
            secs.append(slot(f"culture.{s}.aspect.{slug(lab)}", "section", lab, paras(flat(c[f]), wip=True)))
    if secs:
        it += [("h1", "Aspects")] + secs
    rl = W.MAP.get("regional_lore", {})
    own = [p for p in W.PLACE_OWNERS.get(n, []) if p in rl]
    if own:
        it.append(("h1", "Homeland"))
        it += [slot("map.place." + slug(p), "place", p, paras(rl[p], wip=True)) for p in own]
    rel = GB.relations_for(n)
    if rel:
        it.append(("h1", "Relations"))
        for r in rel:
            other = r["head"].split(" — ")[0]
            it.append(slot(f"culture.{s}.relation.{slug(other)}", "relation", r["head"], paras(r["text"])))
    evs = [(ev, dd) for ev, dd in W.EVENTS.items() if n in (dd.get("cultures") or [])]
    if evs:
        it.append(("h1", "History"))
        for ev, dd in evs:
            first = (dd.get("cultures") or [n])[0]
            if first != n and first in W.CULTURES:      # shared events: one box, in the first culture's document
                it.append(("note", ev, "→ in the " + first + " document"))
                continue
            body =" ".join(str(v) for k, v in dd.items() if isinstance(v, str) and k not in ("cultures", "year", "type", "hero", "teaches"))
            it.append(slot(f"event.{slug(ev)}", "event", ev, paras(body, wip=True)))
    mon, won = culture_owner_of()
    mine = [m for m, o in mon.items() if o == n] + [w for w, o in won.items() if o == n]
    if mine:
        it.append(("flavour", "Monuments and Wonders",
                   [(f"flavour.{'wonder' if m in won else 'monument'}.{slug(m)}", dn(m),
                     flat(D.display_text((D.WONDERS.get(m) or {}).get("empire_bonus") or (D.NODES.get(m) or {}).get("innate", ""))), []) for m in mine]))
    it += [("h1", "Voices"), slot(f"culture.{s}.quotes", "quotes")]
    sub = f"{c.get('type', '').capitalize()} · {' / '.join(dom)} · {G.clean(c.get('region', ''))}"
    return {"file": os.path.join("Cultures", n + ".docx"), "title": n, "sub": sub, "items": it}


def doc_flavour():
    mon, won = culture_owner_of()
    it = []
    groups = {}
    for name, nd in D.NODES.items():
        if nd.get("deprecated") or nd.get("monument") or nd.get("type") == "Monument":
            continue
        groups.setdefault(nd.get("type") or "Other", []).append(name)
    for ty in sorted(groups):
        it.append(("flavour", f"Holdings — {ty}",
                   [(f"flavour.holding.{slug(n)}", dn(n), flat(D.display_text(D.NODES[n].get("innate", ""))), []) for n in sorted(groups[ty], key=dn)]))
    rest = [m for m, nd in D.NODES.items() if (nd.get("monument") or nd.get("type") == "Monument") and not nd.get("deprecated") and m not in mon]
    if rest:
        it.append(("flavour", "Monuments no culture lists",
                   [(f"flavour.monument.{slug(m)}", dn(m), flat(D.display_text(D.NODES[m].get("innate", ""))), []) for m in rest]))
    wl = [w for w in D.WONDERS if w not in won]
    if wl:
        it.append(("flavour", "Wonders no culture lists",
                   [(f"flavour.wonder.{slug(w)}", dn(w), flat(D.display_text(D.WONDERS[w].get("empire_bonus", ""))), []) for w in wl]))
    it.append(("flavour", "Edicts", [(f"flavour.edict.{slug(e)}", dn(e), flat(D.display_text(ed.get("requirement", ""))), []) for e, ed in D.EDICTS.items()]))
    it.append(("flavour", "Retinues", [(f"flavour.retinue.{slug(r)}", dn(r), "", []) for r in D.RETINUES]))
    return {"file": "05 Flavour.docx", "title": "Flavour", "sub": "One or two sentences each: Holdings, Edicts, Retinues (Monuments and Wonders are in their culture's document)", "items": it}


# ---------------------------------------------------------------------------- rendering

def _styles(doc):
    st = doc.styles
    st["Normal"].font.name, st["Normal"].font.size = "Georgia", Pt(11)
    st["Normal"].font.color.rgb = INK
    for name, size in (("Title", 26), ("Heading 1", 18), ("Heading 2", 14), ("Heading 3", 12)):
        f = st[name].font
        f.name, f.size, f.color.rgb, f.bold = "Georgia", Pt(size), ACCENT if name != "Heading 3" else INK, name != "Title"
        rpr = st[name].element.get_or_add_rPr()
        fonts = rpr.find(qn("w:rFonts"))
        if fonts is None:
            fonts = OxmlElement("w:rFonts")
            rpr.append(fonts)
        for a in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):   # the theme font would win over Georgia
            if fonts.get(qn(a)) is not None:
                del fonts.attrib[qn(a)]
        for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            fonts.set(qn(a), "Georgia")
    st["Heading 3"].paragraph_format.space_before = Pt(14)
    s = st.add_style("Slot", 1)
    s.base_style = st["Normal"]
    s.font.name, s.font.size = "Georgia", Pt(11.5)
    s.paragraph_format.left_indent, s.paragraph_format.right_indent = Cm(0.3), Cm(0.3)
    s.paragraph_format.space_after = Pt(6)
    ppr = s.element.get_or_add_pPr()
    bdr = OxmlElement("w:pBdr")
    for side in ("top", "left", "bottom", "right"):
        e = OxmlElement(f"w:{side}")
        e.set(qn("w:val"), "single"), e.set(qn("w:sz"), "18" if side == "left" else "4")
        e.set(qn("w:space"), "6"), e.set(qn("w:color"), "7A221A" if side == "left" else "D8CDB8")
        bdr.append(e)
    ppr.append(bdr)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"), shd.set(qn("w:color"), "auto"), shd.set(qn("w:fill"), BOX)
    ppr.append(shd)
    m = st.add_style("SlotMeta", 1)
    m.base_style = st["Normal"]
    m.font.size, m.font.color.rgb, m.font.name = Pt(8.5), GREY, "Consolas"
    m.paragraph_format.space_after = Pt(2)
    n = st.add_style("Notes", 1)
    n.base_style = st["Normal"]
    n.font.size, n.font.italic, n.font.color.rgb = Pt(9.5), True, GREY
    n.paragraph_format.left_indent, n.paragraph_format.space_after = Cm(0.3), Pt(2)


def _bookmark(p, name, i):
    s, e = OxmlElement("w:bookmarkStart"), OxmlElement("w:bookmarkEnd")
    s.set(qn("w:id"), str(i)), s.set(qn("w:name"), name), e.set(qn("w:id"), str(i))
    p._p.insert(0, s)
    p._p.append(e)


def _link(p, text, anchor=None, url=None, part=None):
    h = OxmlElement("w:hyperlink")
    if anchor:
        h.set(qn("w:anchor"), anchor)
    else:
        h.set(qn("r:id"), part.relate_to(url, RT.HYPERLINK, is_external=True))
    r = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    c = OxmlElement("w:color")
    c.set(qn("w:val"), "7A221A")
    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    rpr.append(c), rpr.append(u), r.append(rpr)
    t = OxmlElement("w:t")
    t.text = text
    t.set(qn("xml:space"), "preserve")
    r.append(t), h.append(r), p._p.append(h)


def _sdt(sid, title, lines, container, doc):
    """A content control holding the slot's paragraphs; locked against deletion, open for editing."""
    sdt, pr, content = OxmlElement("w:sdt"), OxmlElement("w:sdtPr"), OxmlElement("w:sdtContent")
    for tag, val in (("w:alias", title[:60]), ("w:tag", sid), ("w:lock", "sdtLocked")):
        e = OxmlElement(tag)
        e.set(qn("w:val"), val)
        pr.append(e)
    sdt.append(pr), sdt.append(content)
    for line in (lines or [""]):
        p = doc.add_paragraph(style="Slot")
        if line.startswith(WIP):
            r = p.add_run(line)
            sh = OxmlElement("w:shd")       # pale yellow: placeholder text
            sh.set(qn("w:val"), "clear"), sh.set(qn("w:color"), "auto"), sh.set(qn("w:fill"), "FBEFA8")
            r._r.get_or_add_rPr().append(sh)
        else:
            for k, part in enumerate(line.split("\n")):
                r = p.add_run(part)
                if k:
                    r._r.insert(0, OxmlElement("w:br"))
        p._p.getparent().remove(p._p)
        content.append(p._p)
    sp = container.find(qn("w:sectPr"))
    if sp is not None:              # the body ends with its section settings: content goes before them
        sp.addprevious(sdt)
    else:
        container.append(sdt)
    return sdt


def render(spec, kept, manifest):
    doc = Document()
    _styles(doc)
    sec = doc.sections[0]
    sec.left_margin = sec.right_margin = Cm(2.2)
    hp = sec.header.paragraphs[0]
    hp.text = "Renown · Lore · " + spec["title"]
    hp.runs[0].font.size, hp.runs[0].font.color.rgb = Pt(8), GREY
    doc.add_paragraph(spec["title"], style="Title")
    sp = doc.add_paragraph(spec["sub"], style="Notes")
    sp.paragraph_format.space_after = Pt(10)
    heads = [x for x in spec["items"] if x[0] in ("h1",) or x[0] == "flavour"]
    if len(heads) > 2:
        cp = doc.add_paragraph()
        cp.add_run("Contents  ").bold = True
        for i, h in enumerate(heads):
            if i:
                cp.add_run("  ·  ")
            _link(cp, h[1], anchor=f"h{i}")
    hi, bm = 0, 100
    body = doc.element.body
    for x in spec["items"]:
        if x[0] in ("h1", "h2"):
            p = doc.add_heading(x[1], level=1 if x[0] == "h1" else 2)
            if x[0] == "h1":
                _bookmark(p, f"h{hi}", bm)
                hi, bm = hi + 1, bm + 1
        elif x[0] == "note":
            p = doc.add_paragraph(style="Notes")
            p.add_run(x[1] + ": ").bold = True
            p.add_run(x[2])
        elif x[0] == "slot":
            _, sid, kind, title, prefill, notes = x
            lab, length, hi_w, used = K[kind]
            doc.add_heading(title, level=3)
            doc.add_paragraph(f"{sid}  ·  {length}  ·  → {used}", style="SlotMeta")
            for nl, nt in notes:
                p = doc.add_paragraph(style="Notes")
                p.add_run(nl + ": ").bold = True
                p.add_run(nt)
            _sdt(sid, title, kept.get(sid, prefill), body, doc)
            manifest.append({"id": sid, "doc": spec["file"], "title": title, "words": length, "max_words": hi_w})
        elif x[0] == "flavour":
            _, heading, rows = x
            p = doc.add_heading(heading, level=1)
            _bookmark(p, f"h{hi}", bm)
            hi, bm = hi + 1, bm + 1
            doc.add_paragraph(f"flavour.*  ·  {K['flavour'][1]}  ·  → {K['flavour'][3]}", style="SlotMeta")
            t = doc.add_table(rows=1, cols=3)
            t.style, t.alignment = "Table Grid", WD_TABLE_ALIGNMENT.CENTER
            for cell, txt in zip(t.rows[0].cells, ("Name", "In play", "Flavour")):
                cell.paragraphs[0].add_run(txt).bold = True
            for sid, name, note, prefill in rows:
                cells = t.add_row().cells
                cells[0].paragraphs[0].add_run(name).bold = True
                r = cells[1].paragraphs[0].add_run(note[:220] + ("…" if len(note) > 220 else ""))
                r.font.size, r.font.italic, r.font.color.rgb = Pt(8.5), True, GREY
                tc = cells[2]._tc
                for p in list(tc.iter(qn("w:p"))):
                    tc.remove(p)
                _sdt(sid, name, kept.get(sid, prefill), tc, doc)
                manifest.append({"id": sid, "doc": spec["file"], "title": name, "words": K["flavour"][1], "max_words": K["flavour"][2]})
            for row in t.rows:
                for i, w in enumerate((Cm(3.6), Cm(5.6), Cm(7.4))):
                    row.cells[i].width = w
    return doc


def start_page(specs, kept, manifest):
    doc = Document()
    _styles(doc)
    doc.add_paragraph("Renown — Lore", style="Title")
    for line in ("Write in the shaded boxes. Each box is one piece of writing; the grey line above it says how long it should be and where it will be used.",
                 "Grey italic text is design notes for reference — it is never copied into the books.",
                 "Highlighted paragraphs starting “WIP →” are placeholder text. Rewrite them, or delete the “WIP →” mark to keep one as your own; until then it is left out.",
                 "View → Navigation Pane lists every heading in a document. Leave a box empty if you have nothing for it yet."):
        doc.add_paragraph(line, style="List Bullet")
    doc.add_heading("Documents", level=1)
    t = doc.add_table(rows=1, cols=4)
    t.style = "Table Grid"
    for cell, txt in zip(t.rows[0].cells, ("Document", "Boxes", "Finished", "Words")):
        cell.paragraphs[0].add_run(txt).bold = True
    by = {}
    for m in manifest:
        d = by.setdefault(m["doc"], [0, 0, 0])
        d[0] += 1
        txt = IMP.finished(kept.get(m["id"], []))
        if txt:
            d[1] += 1
            d[2] += IMP.words(txt)
    for s in specs:
        cells = t.add_row().cells
        for i, w in enumerate((Cm(7), Cm(2.4), Cm(2.4), Cm(2.4))):
            cells[i].width = w
        _link(cells[0].paragraphs[0], s["title"] if not s["file"].startswith("Cultures") else "Culture — " + s["title"],
              url=s["file"].replace(os.sep, "/"), part=doc.part)
        n, f, w = by.get(s["file"], [0, 0, 0])
        for cell, v in zip(cells[1:], (n, f, w)):
            cell.paragraphs[0].add_run(str(v))
    return doc


def main():
    os.makedirs(os.path.join(OUT, "Cultures"), exist_ok=True)
    locks = [f for f in os.listdir(OUT) if f.startswith("~$")] + [f for f in os.listdir(os.path.join(OUT, "Cultures")) if f.startswith("~$")]
    if locks:
        sys.exit(f"Close these in Word first (they are open): {', '.join(locks)}")
    kept = IMP.read_dir(OUT)        # what the documents hold now wins over the source text
    order = [n for _, members in W.THREADS for n in members] + [n for n in W.CULTURES if n not in {m for _, ms in W.THREADS for m in ms}]
    specs = [doc_realm(), doc_faith(), doc_map(), doc_history()] + [doc_culture(n) for n in order] + [doc_flavour()]
    manifest = []
    new_ids = set()
    for s in specs:
        new_ids |= {x[1] for x in s["items"] if x[0] == "slot"} | {r[0] for x in s["items"] if x[0] == "flavour" for r in x[2]}
    orphans = {k: IMP.finished(v) for k, v in kept.items() if k not in new_ids and IMP.finished(v)}
    if orphans:                      # a subject was renamed or removed: keep its writing before the documents are rewritten
        with open(os.path.join(OUT, "_orphaned_text.txt"), "a", encoding="utf-8") as f:
            for k, v in orphans.items():
                f.write(f"===== {k}\n{v}\n\n")
        print(f"{len(orphans)} box(es) no longer exist; their text was saved to lore_fill/_orphaned_text.txt")
    for s in specs:
        render(s, kept, manifest).save(os.path.join(OUT, s["file"]))
    ids = [m["id"] for m in manifest]
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        print("WARNING duplicate slot ids: " + ", ".join(dup))
    json.dump(manifest, open(os.path.join(OUT, "slots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    now = IMP.read_dir(OUT)
    start_page(specs, now, manifest).save(os.path.join(OUT, "00 Start Here.docx"))
    done = sum(1 for m in manifest if IMP.finished(now.get(m["id"], [])))
    wip = sum(1 for m in manifest if any(p.strip().startswith(IMP.WIP) for p in now.get(m["id"], [])))
    print(f"lore_fill/: {len(specs) + 1} documents, {len(manifest)} boxes "
          f"({done} with finished text, {wip} with WIP placeholder text, {len(manifest) - done - wip} empty)")


if __name__ == "__main__":
    main()
