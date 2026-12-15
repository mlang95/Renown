"""
import_lore_fill.py
===================
Reads the lore fill-in documents (lore_fill/, written by gen_lore_fill.py) and
writes every finished slot to lore_text.py as LORE_TEXT = {slot id: text}.

Each slot in the documents is a Word content control whose tag is the slot id.
A paragraph still starting with "WIP ->" (the book's mark for unauthored text)
is left out, so a slot counts as finished once its own paragraphs are yours.

    python import_lore_fill.py            # writes lore_text.py, prints a report
    python import_lore_fill.py --report   # report only
"""

import glob
import json
import os
import re
import sys

from docx import Document
from docx.oxml.ns import qn

HERE = os.path.dirname(os.path.abspath(__file__))
FILL_DIR = os.path.join(HERE, "lore_fill")
OUT_PY = os.path.join(HERE, "lore_text.py")
WIP = "WIP →"


def _para_text(p):
    """A w:p's text, with line breaks and tabs kept."""
    out = []
    for el in p.iter():
        if el.tag == qn("w:t"):
            out.append(el.text or "")
        elif el.tag in (qn("w:br"), qn("w:cr")):
            out.append("\n")
        elif el.tag == qn("w:tab"):
            out.append("\t")
    return "".join(out)


def read_docx(path):
    """{slot id: [paragraph text, ...]} for every tagged content control in one document."""
    doc = Document(path)
    slots = {}
    for sdt in doc.element.body.iter(qn("w:sdt")):
        pr = sdt.find(qn("w:sdtPr"))
        tag = pr.find(qn("w:tag")) if pr is not None else None
        if tag is None:
            continue
        sid = tag.get(qn("w:val"))
        content = sdt.find(qn("w:sdtContent"))
        paras = [_para_text(p) for p in content.iter(qn("w:p"))] if content is not None else []
        slots[sid] = paras
    return slots


def fill_files(d=FILL_DIR):
    return sorted(f for f in glob.glob(os.path.join(d, "**", "*.docx"), recursive=True)
                  if not os.path.basename(f).startswith("~$"))


def read_dir(d=FILL_DIR):
    """{slot id: [paragraphs]} across every document (raw, WIP paragraphs included)."""
    out = {}
    for f in fill_files(d):
        for sid, paras in read_docx(f).items():
            out[sid] = paras
    return out


def finished(paras):
    """The slot's own writing: WIP paragraphs and blank lines dropped, paragraphs joined by a blank line."""
    keep = [p.rstrip() for p in paras if p.strip() and not p.strip().startswith(WIP)]
    return "\n\n".join(keep)


def words(s):
    return len(re.findall(r"[A-Za-z0-9À-ɏ'’-]+", s or ""))


def report(raw, manifest):
    by_doc = {}
    for m in manifest:
        txt = finished(raw.get(m["id"], []))
        d = by_doc.setdefault(m["doc"], {"slots": 0, "filled": 0, "words": 0, "long": []})
        d["slots"] += 1
        if txt:
            d["filled"] += 1
            w = words(txt)
            d["words"] += w
            hi = m.get("max_words")
            if hi and w > hi * 1.5:
                d["long"].append(f"{m['id']} ({w} words, aim {m['words']})")
    return by_doc


def write_py(raw, path=OUT_PY):
    done = {sid: finished(p) for sid, p in sorted(raw.items())}
    done = {k: v for k, v in done.items() if v}
    with open(path, "w", encoding="utf-8") as f:
        f.write('"""Finished lore text by slot id, imported from lore_fill/ by import_lore_fill.py.\n'
                'Generated: edit the documents in lore_fill/, not this file."""\n\n')
        f.write("LORE_TEXT = {\n")
        for k, v in done.items():
            f.write(f"    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n")
        f.write("}\n")
    return done


def main():
    raw = read_dir()
    mpath = os.path.join(FILL_DIR, "slots.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else []
    if "--report" not in sys.argv:
        done = write_py(raw)
        print(f"lore_text.py: {len(done)} finished slot(s)")
    for doc, r in report(raw, manifest).items():
        print(f"  {doc:<28} {r['filled']:>3}/{r['slots']:<3} slots  {r['words']:>6} words")
        for x in r["long"]:
            print(f"      long: {x}")
    known = {m["id"] for m in manifest}
    stray = sorted(set(raw) - known) if manifest else []
    if stray:
        print(f"  slots in the documents but not in slots.json (renamed or removed subjects): {', '.join(stray)}")


if __name__ == "__main__":
    main()
