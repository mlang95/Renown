#!/usr/bin/env python
# export_boardgame.py - fill the a_boardgame_d10 folder: every printed piece of the board game, freshly made (Dec 23 2026), and its video game page.
#   build_all_CE.bat runs it when BOARDGAME=1. It prints renown_data_boardgame.py (RENOWN_GAME=boardgame), or the full game without that.
# Each piece is made in a temporary folder and copied over only if its script worked; a piece that failed keeps its old file,
# is named on screen and in CONTENTS.txt, and the script ends with an error.
# Usage:  python export_boardgame.py OUT_DIR [--players 4] [--paper letter] [--region Default] [--seed 56] [--hex 20]
import argparse, os, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
import renown_data as rd

HERE = os.path.dirname(os.path.abspath(__file__)); CE = os.path.dirname(HERE)
P = argparse.ArgumentParser(); P.add_argument("out"); P.add_argument("--players", type=int, default=4); P.add_argument("--paper", default="letter")
P.add_argument("--region", default="Default"); P.add_argument("--seed", default="56"); P.add_argument("--hex", default="20"); P.add_argument("--jobs", type=int, default=3)
A = P.parse_args(); N = A.players
size = rd.BOARD_SIZES.get(N)
if not size: sys.exit(f"export_boardgame: BOARD_SIZES has no map for {N} players (known: {', '.join(map(str, rd.BOARD_SIZES))})")
DATA = os.path.abspath(rd.__file__); RULES = os.path.join(CE, "RULES_push_simple.md")

# (script, arguments; {t} = its temporary folder, [(file it writes, where it goes, how to print it)], folder it runs in)
JOBS = [
    ("md_to_docx.py", [RULES, "{t}/Rules.docx"], [("Rules.docx", "1 Rules/Rulebook.docx", "1")]),
    ("table_aids.py", ["{t}/aids.pdf"], [("aids.pdf", "1 Rules/Table aids.pdf", f"Turn Aid and Treasury Ledger: {N} each; the rest: 1")]),
    ("combat_sheet.py", ["{t}/combat.pdf"], [("combat.pdf", "1 Rules/Combat reference.pdf", "2, double-sided")]),
    ("holding_tree_sheet.py", ["{t}/tree.pdf", "--data", DATA], [("tree.pdf", "1 Rules/Holding tree.pdf", "1")]),
    ("playstyle_reference.py", ["{t}/play.pdf"], [("play.pdf", "1 Rules/Cultures.pdf", "1")]),
    ("build_board.py", [str(size[0]), str(size[1]), "--seed", A.seed, "--hex", A.hex, "--paper", A.paper, "--region", A.region, "--param", f"players={N}",
                        "--no-resources", "--out", "{t}/map.pdf"],
     [("map.pdf", "2 Shared table/Map.pdf", "1, taped together"), ("map.png", "2 Shared table/Map preview.png", "")]),
    ("realm_panel.py", ["{t}/realm"], [("realm_letter.pdf", "2 Shared table/Realm panel (2 letter pages).pdf", "1 of the two versions"),
                                      ("realm_11x17.pdf", "2 Shared table/Realm panel (11x17).pdf", "")]),
    ("court_mat.py", ["{t}/court"], [("court_letter.pdf", "2 Shared table/Court mat (2 letter pages).pdf", "1 of the two versions"),
                                    ("court_11x17.pdf", "2 Shared table/Court mat (11x17).pdf", "")]),
    ("track_cards.py", ["{t}/tracks.pdf", "--all", "--tarot", "--data", DATA], [("tracks.pdf", "3 Cards/Monument track cards (tarot).pdf", "1")]),
    ("edict_cards.py", ["{t}/edicts.pdf", str(N)], [("edicts.pdf", "3 Cards/Edict cards (poker).pdf", f"1 ({N} players)")]),
    ("generate_cards.py", ["renown", "{t}", "1"], [("tactic_cards.pdf", "3 Cards/Tactic cards.pdf", f"{N}")]
     + ([("faction_cards.pdf", "3 Cards/Heritage cards.pdf", "1")] if getattr(rd, "HERITAGES_ON", os.environ.get("RENOWN_HERITAGES") == "1") else [])),
    ("player_mat.py", ["{t}/mat.pdf"], [("mat_tiled.pdf", "4 Each player/Player mat (letter pages).pdf", f"{N} sets of one version"),
                                       ("mat.pdf", "4 Each player/Player mat (print shop, 24 in wide).pdf", "")]),
]


if rd.BANDIT_OPTIONS["bandits"]: JOBS.append(("bandit_card.py", ["{t}/bandits.pdf"], [("bandits.pdf", "2 Shared table/Bandit card.pdf", "1, for the Host")]))
# the video game as one page, opened in a browser (the board game's has the guided first game)
JOBS.append(("gen_settlement_board.py", ["--data", DATA, "--rules", RULES, "--out", "{t}/page.html"], [("page.html", "5 Video game/Renown.html", "")]))


def run(job):
    script, args, files = job; t = tempfile.mkdtemp(prefix="bg_"); t0 = time.time()
    d = os.path.join(CE, "mapgen") if script == "build_board.py" else HERE
    try:
        r = subprocess.run([sys.executable, script] + [a.replace("{t}", t.replace("\\", "/")) for a in args], cwd=d, capture_output=True, text=True, encoding="utf-8", errors="replace")
        err = "" if r.returncode == 0 else ((r.stderr or r.stdout).strip().splitlines() or ["no message"])[-1]
        if script == "md_to_docx.py" and r.returncode == 0:   # Word fills in the contents page and saves the file; without Word the contents update when it's opened
            try: subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "word_pdf.ps1", "-Docx", os.path.join(t, "Rules.docx"), "-Pdf", os.path.join(t, "Rules.pdf")], cwd=d, capture_output=True, timeout=300)
            except Exception: pass
        for src, dst, _ in files:
            f = os.path.join(t, src)
            if err: break
            if not os.path.exists(f) or not os.path.getsize(f): err = f"wrote no {src}"; break
            to = os.path.join(A.out, dst); os.makedirs(os.path.dirname(to), exist_ok=True)
            try: shutil.copyfile(f, to)
            except OSError as e: err = f"could not write {dst} (is it open?): {e.strerror}"
    except Exception as e: err = str(e)
    finally: shutil.rmtree(t, ignore_errors=True)
    print(f"  {'FAILED ' if err else 'ok     '}{script:<24}{time.time() - t0:5.0f}s  {err}", flush=True); return err


if __name__ == "__main__":
    os.makedirs(A.out, exist_ok=True)
    with ThreadPoolExecutor(A.jobs) as ex: errs = list(ex.map(run, JOBS))
    L = [f"Renown v{rd.VERSION}, {N} players"] + ([rd.DRAFT_NOTE] if getattr(rd, "DRAFT_NOTE", "") else []) + ["Print at actual size (100%), not \"fit to page\".", ""]; folder = ""
    for (_, _, files), e in zip(JOBS, errs):
        for _, dst, how in files:
            f, name = dst.split("/")
            if f != folder: L += ["", f] if folder else [f]; folder = f
            L.append(f"  {name}" + (f"   print: {how}" if how else "") + ("   NOT UPDATED: " + e if e else ""))
    L += ["", "Not printed here", f"  D{rd.FACES if hasattr(rd, 'FACES') else 10} dice, gold (poker chips or coins), Influence tokens,",
          "  coloured markers for each player (Domains, Public Order, Edicts, Forces, Settlements), small cubes for the track cards,", "  counters for Timers"]
    open(os.path.join(A.out, "CONTENTS.txt"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    bad = [j[0] for j, e in zip(JOBS, errs) if e]
    print(f"  -> {A.out}: {sum(len(j[2]) for j, e in zip(JOBS, errs) if not e)} files" + (f"; FAILED: {', '.join(bad)}" if bad else "")); sys.exit(1 if bad else 0)
