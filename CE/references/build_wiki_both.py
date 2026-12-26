# build_wiki_both.py - the wiki of both games in one folder (Dec 24 2026): the RPG (renown_data_d10.py) at its top, so its addresses
#   stay what they were, and the Board Game (renown_data_boardgame.py) in boardgame/. Each page's switch opens the same page of the other
#   game, or its home page when the other game has no such page.
# Usage:  python build_wiki_both.py RULES.md OUT_DIR
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = sys.argv[1], sys.argv[2]
SUB = "boardgame"                                   # the board game's folder; gen_settlement_board.py's --wiki-home names it too


def run(game, out):
    env = dict(os.environ, RENOWN_WIKI_BOTH="1")
    env.pop("RENOWN_GAME", None)
    if game:
        env["RENOWN_GAME"] = game
    rc = subprocess.run([sys.executable, os.path.join(HERE, "build_wiki.py"), SRC, out], env=env).returncode
    if rc:
        sys.exit(f"build_wiki_both: the {game or 'RPG'} wiki failed (exit {rc})")


run("", OUT)
run("boardgame", os.path.join(OUT, SUB))

LINK = re.compile(r"(<a data-game=['\"]\w+['\"] href=['\"])([^'\"#]+)")
home = 0
for d in (OUT, os.path.join(OUT, SUB)):
    for f in sorted(os.listdir(d)):
        if not f.endswith(".html"):
            continue
        p = os.path.join(d, f); t = open(p, encoding="utf-8").read(); m = LINK.search(t)
        if m and not os.path.isfile(os.path.join(d, m.group(2))):
            t = t[:m.start(2)] + os.path.dirname(m.group(2)) + "/index.html" + t[m.end(2):]; home += 1
            open(p, "w", encoding="utf-8").write(t)
print(f"wiki, both games -> {OUT}/index.html and {OUT}/{SUB}/index.html ({home} pages exist in one game only: their switch opens the other's home page)")
