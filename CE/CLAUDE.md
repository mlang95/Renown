# CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`)

Read this, then `REPO_MAP.md` (generated index: tree, file purposes, data names with line numbers,
build steps, rules markers, board functions). Open individual files only after the map says where to look.

## What this repo is
Renown — 3–7 player medieval political strategy tabletop game. Rules, cards, boards, wiki and a
settlement-board web app are all generated from one Python data file.

## Builds (separate, no cross-dependencies)
| Folder | Build | Notes |
|---|---|---|
| `CE/` (here) | D10 / current | `build_all_CE.bat` — the live build |
| `../Combatv3/` | D6 / deprecated | own `build_all.bat`; don't import across |
| `../0.4.8.1/`, `../0.4.8 Updated Docs/`, `../generators/` | archived | reference only |

## Channels: dev vs public alpha
- This folder (`Desktop\Game`) is **dev**: `build_all_CE.bat` defaults to `CHANNEL=dev` — builds locally, never pushes
  the wiki or tags, pushes only the current branch (never forced). Tournaments / lab / sims never publish.
- The public side (wiki on GitHub Pages, board server, Discord bot `!ask` / `!renown`) runs from the **alpha** worktree
  `C:\Users\Matt\Renown-alpha` (branch `alpha`); live games are in `C:\Users\Matt\Renown-alpha-data` (outside git).
- Publish = `promote_alpha.bat [ref]` (merges the ref's last commit into `alpha`, builds there with `CHANNEL=alpha`).
  Then restart in WSL: `bash /mnt/c/Users/Matt/Renown-alpha-data/start_public.sh`. Never edit or build in the alpha folder by hand.

## Source of truth (CE)
| File | Role |
|---|---|
| `renown_data_d10.py` | **edit this.** Build copies it to `renown_data.py` (DIE=d10). `renown_data_d8.py` / `renown_data_CE.py` / `Combatv4/renown_data.py` are other variants / stale copies |
| `renown_data_boardgame.py` | **edit this for the board game version** (5-Holding Monument paths, tier gear, no Bandits / Infrastructure / Hamlets; printed into `outputs/Board Game/`). `RENOWN_GAME=boardgame` makes every script's `import renown_data` read it. A change meant for both versions is made in both files. The old switches in d10 (`RENOWN_SHORT_PATHS`, `RENOWN_NEW_ECON`, `RENOWN_TIER_GEAR`) are the draft it was merged from (Dec 23 2026) |
| `RULES_push_simple.md` | rules prose (SIMPLE=1). Numbers/tables come from data via markers — never type a number the data holds |
| `TEACHING_GUIDE.md` | the Teaching guide's prose, same markers plus `{{TEACH:x}}` (worked out in `references/teaching_guide.py`; its first Year is played out by `teach_year.py`) |
| `renown_data.py` | build output copy; same content as d10 after a build |
| `worldbuilding/renown_worldlore.py` | lore source (CE keeps its own lore copy; drift from Combatv3 is intended) |

`renown_data_d10.py` is SIMPLE-only: every value is written where it is defined (Holding wording, Build / Improve
actions, culture Monument lists, Heritage pair/complements); no overlay rewrites it later. `SIMPLE = True` stays for
the scripts that read it. The legacy (SIMPLE=0) data is frozen in `renown_data_d10_legacy.py` (reference only).
Display layer: `NAME_DISPLAY` / `ALIASES` / `TERM_ENVOY_SCORE` rename what players read
(`display_text`, `display_md`); dict keys stay canonical (e.g. glossary key `Pursuit` prints "Holding").

## Rules markdown markers (rendered by `references/md_to_docx.py`, wiki via `wiki_markers.py`)
| Marker | Source |
|---|---|
| `{{VAL:PATH.key}}` | scalar from data |
| `{{TABLE:name}}` | `docx_tables.REGISTRY` |
| `{{ACTIONS:Domain}}` | `ACTIONS` |
| `{{LIST:NAME}}` | list in data |
| `{{GLOSSARY:Category}}` | `GLOSSARY_CATEGORIES` (in data) |
| `{{TERM:x}}` / `{{IDX:x}}` | inline definition / index entry |
| `{{TOC}}` / `{{INDEX}}` / `{{COLS:n}}` | print furniture |
| `{{FIG:name}}` | picture drawn from data by `references/rule_figs.py` |
| `{{IF:NAME}}` … `{{ELSE}}` … `{{ENDIF}}` | text for one of the two games: shown when that data value (dotted path) is on |
| `> ` lines | example box |
| `{{RULE:id}}` / `{{SEE:id}}` | rule anchor / cross-ref — numbered by `references/rule_numbers.py` (headings auto-anchor by slug); `GLOSSARY_SEE` points glossary rows at them |
The Compendium is retired: its chapters render inside Rules.docx.

## Main pipelines (`references/` unless noted)
| Output | Script |
|---|---|
| `outputs/` (dev; the commit carries it to alpha) | the finished products, refilled by every dev build (`OUTPUTS=1`; `build_all_CE.bat` with `WHAT=outputs` does only this): `RPG/` and `Board Game/` = the printed set of each game, made by `export_boardgame.py` (its `JOBS` list says which script makes which file; `CONTENTS.txt` says what to print), `World book/`, `Wiki/` (offline copy, git-ignored). `!renown` posts from here (`renown_push.py` in the bot's repo) |
| Rulebook, Teaching guide | `md_to_docx.py` + `docx_tables.py` + `cover.py` + `rule_figs.py`; `teaching_guide.py`. PDFs by Word (`word_pdf.ps1`), with `print_font.py` lending it a font it can embed |
| Wiki | `build_wiki_both.py`: runs `build_wiki.py` + `wiki_markers.py` for the RPG (full game, d10 data; the site's top level) and the Board Game (`boardgame/`), with a switch on every page |
| Settlement board | `gen_settlement_board.py` → `settlement_board.html` (RPG) and `settlement_board_boardgame.html` (Board Game, `RENOWN_GAME=boardgame`), served by `server.py` (stdlib, SQLite; each lobby game is one or the other, `games.game`). Page source: `board/board.css`, `board/body.html`, `board/js/*.js` (concatenated in name order into one script). Rules-text patterns the board acts on: `effect_registry.py` (matched at build time → `DATA.efx`) |
| Printed set: sheets, mats, cards | `aid_kit.py` (shared look) → `player_aid.py`, `combat_sheet.py`, `table_aids.py`, `culture_sheet.py`, `holding_tree_sheet.py`, `court_mat.py`, `realm_panel.py`, `player_mat.py`, `edict_cards.py`, `tactic_cards.py`, `track_cards.py`, `infra_board.py`, `bandit_card.py` |
| Older RPG sheets (`lab_out/d10_simple`; `!renown extras`) | `generate_cards.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `bandit_card.py`, … |
| Simulation | `Combatv4/` — `vectorized_combat_d10.py`, `batch_engine.py`, `loadouts.py`, `dice_config.py` (not `renown_combat*.py`) |
| Game simulator | `Simulator/` — `run_sim.bat` (settings) → `sim_runner.js` (all-AI games: the built settlement board run headless under Node, `engine/sim_core.js` drives it) → `analyse_sim.py` (tables, `report.html`, end screens) → `lab_out/sim/<TAG>/` (git-ignored) |

Checks: `python gen_settlement_board.py --data ../renown_data_d10.py --rules ../RULES_push_simple.md --check-rules`
(0 mismatches expected); `python wiki_markers.py ../RULES_push_simple.md` (no unresolved markers);
`python gen_settlement_board.py --data ../renown_data_d10.py --effects-report ../ENVOY_WINDOW_REVIEW.md` (Envoy timing windows + unmatched registry patterns);
`node parity_efx.js settlement_board.html` (registry patterns replayed in JavaScript = the Python hits shipped in the page).
Run scripts from `references/` with `PYTHONPATH` set to this folder.

## Working rules
- Never invent mechanics or numbers; flag data/rules inconsistencies instead of resolving them silently.
- Propose → confirm → build for design or structural changes.
- Board rule checks are flags, not locks. No unrequested explanatory text in generated tools.
- Validate: parse check + import/run + render (docx → PDF, board in a browser).
- Balance questions: tournament data first (`run_tournament_d10.bat`).

## Regenerating the map
`python repo_map.py` → `REPO_MAP.md` (this folder) (also runs in `build_all_CE.bat` before the repo push).
