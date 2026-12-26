@echo off
REM ============================================================================
REM  build_all_CE.bat - regenerate everything downstream of the CE data file.
REM
REM  Layout:
REM     CE\combatv4   renown_data_d10.py (or _CE.py), combat + simulation code
REM     CE\sheets     every publishing script: cards, PDFs, docx, wiki
REM     CE\mapgen     map tools + the browser map generator
REM     CE\worldbuilding  renown_worldlore.py + the gen_* world documents
REM     CE\lab_out    ALL generated output
REM
REM  The sheets scripts all "import renown_data", so PYTHONPATH points at
REM  combatv4 rather than each folder keeping its own copy of the data. One
REM  data file, no drift.
REM
REM  Nothing here reaches into Combatv3. The D6 and CE builds stay separate.
REM  Does NOT run tournaments - that's run_tournament.bat. It CAN push the CE
REM  project to GitHub at the end (PUSH_REPO), with large-file handling so a
REM  fat tournament matchups.parquet in lab_out can't break the push.
REM ============================================================================
setlocal EnableExtensions EnableDelayedExpansion

REM ---------------------------------------------------------------- EDIT THESE
set PY="C:\Users\Matt\anaconda3\envs\kotr\python.exe"
set GIT="C:\Program Files\Git\cmd\git.exe"
REM CE_ROOT : the CE folder this script sits in (so the alpha checkout builds into itself, not into Game\CE)
set "CE_ROOT=%~dp0"
if "%CE_ROOT:~-1%"=="\" set "CE_ROOT=%CE_ROOT:~0,-1%"

REM ---- CHANNEL : where a build is allowed to publish (Nov 16 2026) ------------
REM   dev   = build everything locally; no wiki push; source pushed to the branch
REM           you are on (never forced, never tagged). Tournaments / lab never publish.
REM   alpha = the public line: syncs + pushes the wiki, pushes branch ALPHA_BRANCH
REM           and tags v<VERSION>. Refuses unless run from a checkout of ALPHA_BRANCH
REM           with nothing uncommitted. Normally started by promote_alpha.bat.
REM   A CHANNEL set before this script runs (promote_alpha.bat does) wins.
if not defined CHANNEL set CHANNEL=dev
set ALPHA_BRANCH=alpha

REM ---- FOLDER NAMES (rename a folder on disk = change one word here) --------
set DIR_CODE=combatv4
set DIR_SHEET=references
set DIR_MAP=mapgen
set DIR_LORE=worldbuilding
set DIR_LAB=lab_out

set CODE_DIR=%CE_ROOT%\%DIR_CODE%
set SHEET_DIR=%CE_ROOT%\%DIR_SHEET%
set MAP_DIR=%CE_ROOT%\%DIR_MAP%
set LORE_DIR=%CE_ROOT%\%DIR_LORE%

REM ---- DATA VARIANT ----------------------------------------------------------
REM DIE : which data file gets copied to renown_data.py. Flip this one line to
REM       trial variants; each variant writes to its own lab_out\<DIE>\ folder
REM       so d8 and d10 output never clobber each other.
REM       Add / rename a row below if you add or rename a data file.
set DIE=d10
set DATA_d8=renown_data_d8.py
set DATA_d10=renown_data_d10.py
set DATA_CE=renown_data_CE.py
call set DATA_SRC=%%DATA_%DIE%%%
REM USE_LAST_RUN : 1 = dice knobs come from lab_out\last_run.json (the most
REM   recent tournament). 0 = dice_config file defaults. Set 0 before a print run.
set USE_LAST_RUN=0

REM ---- PURSUIT GRAPH ---------------------------------------------------------
REM SIMPLE : renown_data_d10.py is SIMPLE-only (one-stage Holdings, Mastery Chain placement,
REM          infrastructure_req) and ignores RENOWN_SIMPLE. Keep 1: it still picks RULES_push_simple.md,
REM          MODE=renown and the _simple lab folder below. The legacy (0) data is frozen in
REM          renown_data_d10_legacy.py and no build reads it.
set SIMPLE=1
set RENOWN_SIMPLE=%SIMPLE%

REM PHASES : 1 = no Council vote: the Council Phase becomes the End of Empire Phase (each player's
REM          Council Envoy is Industry: 1 action in Founding, 2 from Ascension) and the Envoy
REM          Phase Forum becomes the Diplomacy step (each player also sends one Council-style
REM          Diplomacy Envoy, 1 action). 0 = the Council vote and plain Forum.
REM          Read by renown_data via RENOWN_PHASES (default 1 when unset).
set PHASES=1
set RENOWN_PHASES=%PHASES%
REM CLAIMS : 1 = players read "Claim" for Envoy (press a Prowess Claim, Court Phase, Claim Table); 0 = "Envoy".
REM          Display only. Read by renown_data via RENOWN_CLAIMS (default 1 when unset).
set CLAIMS=1
set RENOWN_CLAIMS=%CLAIMS%
REM COMPANIES : 1 = players read "Force" for Army (a Force, Max Forces +1, Bandit Force); 0 = "Army". (Was "Company" until Dec 20 2026.)
REM          Display only. Read by renown_data via RENOWN_COMPANIES (default 1 when unset).
set COMPANIES=1
set RENOWN_COMPANIES=%COMPANIES%
REM HERITAGES : 1 = Heritages in play (setup pick on the board and in sims; Heritage rules printed); 0 = left out (not ready).
REM          Read by renown_data via RENOWN_HERITAGES (default 0 when unset).
set HERITAGES=0
set RENOWN_HERITAGES=%HERITAGES%
REM WAR_RULES : 1 = the Board Game's war and scoring rules in the RPG (Declare War in Court, War Weariness costs Renown, own-Renown scoring,
REM          a Vassal can't win); 0 = the older RPG rules. Read by renown_data_d10 via RENOWN_WAR_RULES (default 1 when unset).
if not defined WAR_RULES set WAR_RULES=1
set RENOWN_WAR_RULES=%WAR_RULES%

REM EDICT_UNIQUE : 1 = each Domain / Monument / Wonder counts toward an Edict once per game (first player only),
REM          0 = once per player. Read by renown_data via the RENOWN_EDICT_UNIQUE environment variable.
set EDICT_UNIQUE=1
set RENOWN_EDICT_UNIQUE=%EDICT_UNIQUE%
REM SHORT_GAME : 1 = 43-turn game (Eras 1/5/13/25/33, DOMAIN_MAX 24, Decline turns 34-43, Zenith/Collapse Empire Phase start Build); 0 = 50 turns.
REM          2 = the 10-year game: same Eras, Decline from the Collapse turn (33-40), game ends after turn 40.
REM          Under test (Dec 15 2026). Read by renown_data via RENOWN_SHORT_GAME.
if not defined SHORT_GAME set SHORT_GAME=2
set RENOWN_SHORT_GAME=%SHORT_GAME%
REM DECLINE : 1 = the Decline runs from the Collapse Era (default); 0 = no Decline, the game still lasts 10 Years.
REM END_ERA : Zenith = the 10-year game ends after Zenith's last Winter (Year 8, turn 32), with no Collapse Era; Collapse = all 10 Years;
REM          blank = Zenith for the board game version, Collapse for the full game.
REM          Under test (Dec 23 2026). Read by renown_data via RENOWN_DECLINE and RENOWN_END_ERA.
if not defined DECLINE set DECLINE=1
set RENOWN_DECLINE=%DECLINE%
if not defined END_ERA set END_ERA=
set RENOWN_END_ERA=%END_ERA%

REM LAB_DIR is tagged by variant so trials stay side-by-side.
set LAB_DIR=%CE_ROOT%\%DIR_LAB%\%DIE%
if "%SIMPLE%"=="1" set LAB_DIR=%CE_ROOT%\%DIR_LAB%\%DIE%_simple

REM RULES : the CE rules markdown that feeds docs + wiki (lives in sheets\)
set RULES_MD=%CE_ROOT%\RULES_push.md
set BOARD_RULES=
if "%SIMPLE%"=="1" if exist "%CE_ROOT%\RULES_push_simple.md" ( set "RULES_MD=%CE_ROOT%\RULES_push_simple.md" & set "BOARD_RULES=--rules %CE_ROOT%\RULES_push_simple.md" )

REM ---- LORE (world documents from renown_worldlore.py) ----------------------
REM BUILD_LORE : 1 = regenerate the world documents before the wiki, 0 = skip.
set BUILD_LORE=1
REM LORE_OUT : NOT tagged by DIE. The lore is dice-agnostic, so a d8 and a d10
REM   run would otherwise write byte-identical files into two lab_out folders.
set LORE_OUT=%CE_ROOT%\%DIR_LAB%\lore
REM LORE_BOOK : 1 = also build renown_world.pdf (+ .docx if node docx present).
set LORE_BOOK=1
REM LORE_MAP : map image the book pages and the wiki Map page embed.
REM   Blank = no map image, both still build.
set LORE_MAP=%LORE_DIR%\map7.png

REM WHAT   : maps | cards | docs | wiki | lore | outputs | all   (outputs = only the OUTPUTS_DIR folder below; never pushes)
if not defined WHAT set WHAT=all

REM ---- OUTPUTS FOLDER --------------------------------------------------------
REM OUTPUTS : 1 = also fill OUTPUTS_DIR with the finished products (dev only; alpha gets the folder from the commit):
REM          RPG\ and Board Game\   the printed set of each game, sorted (CONTENTS.txt says what to print), with its video game page
REM          World book\            the lore book
REM          Wiki\                  the wiki of both games, to open from the PC (git-ignored)
REM          0 = leave the folder alone.
if not defined OUTPUTS set OUTPUTS=1
REM OUTPUTS_PLAYERS : 3-6, sets the map size and the number of Edict and Tactic cards. OUTPUTS_PAPER : letter or A4 for the map.
if not defined OUTPUTS_PLAYERS set OUTPUTS_PLAYERS=4
set OUTPUTS_PAPER=letter
REM OUTPUTS_PDF : 1 = also a PDF of the Word files (rulebook, teaching guide; needs Word), 0 = the Word files only, faster.
if not defined OUTPUTS_PDF set OUTPUTS_PDF=1
set OUTPUTS_DIR=%CE_ROOT%\outputs
REM MODE   : renown | escalation | both
set MODE=both
REM PLAYERS: table size (2-7) for card scaling
set PLAYERS=2
set OUT_DIR=%LAB_DIR%\cards
if "%SIMPLE%"=="1" set MODE=renown

REM WIKI_REPO : local clone GitHub Pages serves. Blank = build only.
REM   Do NOT point this at the D6 RenownWiki clone or CE will overwrite it.
set WIKI_REPO=C:\Users\Matt\OneDrive\Desktop\Game\RenownWiki
set PUSH_WIKI=1

REM ---- REPO PUSH (commit + tag + push the CE project to GitHub) --------------
REM PUSH_REPO : 1 = commit+push REPO_DIR after the build, 0 = don't.
set PUSH_REPO=1
REM REPO_DIR  : the git working tree to push. Set to the parent Game root so the
REM   whole folder (CE + Combatv3 + older-state folders) is ONE repo that
REM   snapshots current state. Old states live as folders, not git history.
REM   NOTE: any subfolder with its own .git (Game\RenownWiki, a stray Game\CE\.git)
REM   would be recorded as a submodule pointer, not files - remove/ignore those
REM   (see the .gitignore block below and the one-time setup).
for %%I in ("%CE_ROOT%\..") do set "REPO_DIR=%%~fI"
REM REPO_REMOTE : used ONLY to create 'origin' on first run (when REPO_DIR has
REM   no .git yet). Ignored once a repo exists.
set REPO_REMOTE=https://github.com/mlang95/Renown.git
set REPO_BRANCH=main
set REPO_MSG=CE build v%DIE% simple=%SIMPLE%
REM REPO_TAG : 1 = also create + push tag v<VERSION>, 0 = commit/push only.
set REPO_TAG=1

REM ---- CHANNEL rules (see CHANNEL at the top) ---------------------------------
REM dev never touches the public wiki and never tags; alpha must come from a clean ALPHA_BRANCH checkout.
if /i "%CHANNEL%"=="dev" set PUSH_WIKI=0
if /i "%CHANNEL%"=="dev" set REPO_TAG=0
if /i not "%CHANNEL%"=="dev" if /i not "%CHANNEL%"=="alpha" (
  echo ERROR: CHANNEL=%CHANNEL% - use dev or alpha.
  pause & exit /b 1
)
if /i "%CHANNEL%"=="alpha" (
  set "CUR_BRANCH="
  for /f "delims=" %%B in ('"%GIT% -C "%REPO_DIR%" branch --show-current"') do set "CUR_BRANCH=%%B"
  if /i not "!CUR_BRANCH!"=="%ALPHA_BRANCH%" (
    echo ERROR: CHANNEL=alpha builds only from a checkout of branch %ALPHA_BRANCH% ^(this is "!CUR_BRANCH!" in %REPO_DIR%^).
    echo        Use promote_alpha.bat from your dev folder instead.
    pause & exit /b 1
  )
  set "DIRTY="
  %GIT% -C "%REPO_DIR%" status --porcelain --untracked-files=no -- . ":^CE/lab_out" > "%TEMP%\renown_dirty.txt"
  for %%A in ("%TEMP%\renown_dirty.txt") do if %%~zA GTR 0 set "DIRTY=1"
  if defined DIRTY (
    echo ERROR: %REPO_DIR% has uncommitted changes - an alpha build must be exactly a committed state ^(lab_out output is ignored^).
    pause & exit /b 1
  )
)

REM IGNORE_BULK : keep regenerable tournament/analysis output OUT of the repo so
REM   a big matchups.parquet can't get staged and blow past GitHub's 100 MB
REM   limit. These are re-derivable from a tournament run - they don't belong in
REM   git. 1 = on.
set IGNORE_BULK=1
REM   Patterns fed to 'git rm --cached' to untrack any that were committed
REM   before. cmd does NOT expand these globs - git does. (Source CSVs like
REM   equipment.csv / factions_table.csv are NOT matched and stay tracked.)
set BULK_PATTERNS=*.parquet matchups*.csv summary*.csv tactic_matrix*.csv loadouts_gen_*.csv gauntlet_power.csv gauntlet_panel.csv

REM LFS_PATTERNS : genuine large BINARIES (deliverables) you DO want versioned;
REM   these go to Git LFS so file size is not a problem. Only binary/output
REM   types here - never source CSVs.
set LFS_PATTERNS=*.pdf *.docx *.pptx *.png *.jpg *.zip *.7z *.mp4 *.pkl *.npz *.h5
REM AUTO_LFS_BIG : also LFS any single file over ~99 MB whose type is not listed.
set AUTO_LFS_BIG=1

REM ---- BOARD (print-and-tape start map) --------------------------------------
set BUILD_BOARD=1
REM BOARD_W / BOARD_H : empty = the size for BOARD_PLAYERS in renown_data BOARD_SIZES (the table the video game uses); numbers = your own size
set BOARD_W=
set BOARD_H=
set BOARD_PLAYERS=2
set BOARD_SEED=56
REM BOARD_REGION : regional preset (gen.js, same board as the map app for this seed code); empty = legacy mapgen.generate
set BOARD_REGION=Default
set BOARD_HEX=20
set BOARD_PAPER=A4
REM BOARD_RES : 1 = stamp raw-material toppers, 0 = terrain only
set BOARD_RES=0

REM ---- TACTICAL BOARD (one-sheet skirmish map) -------------------------------
set BUILD_TACTICAL=1
set TAC_W=9
set TAC_H=6
set TAC_SEED=26
set TAC_HEX=20
set TAC_OUT=%LAB_DIR%\tactical_%TAC_W%x%TAC_H%_s%TAC_SEED%.pdf
REM ---------------------------------------------------------------------------

if not exist "%CODE_DIR%" ( echo ERROR: %CODE_DIR% not found & pause & exit /b 1 )
if not exist "%LAB_DIR%" mkdir "%LAB_DIR%"
if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"

REM The selected data file is copied to renown_data.py so every script can just
REM "import renown_data" without knowing which variant is running.
cd /d "%CE_ROOT%"
if not defined DATA_SRC (
  echo ERROR: DIE=%DIE% has no matching DATA_%DIE% row in EDIT THESE.
  pause & exit /b 1
)
if not exist "%DATA_SRC%" (
  echo ERROR: %DATA_SRC% not found in %CE_ROOT%  ^(DIE=%DIE%^)
  pause & exit /b 1
)
REM Dec 4 2026: dev only - if this VERSION is already a commit ("v<VERSION> ...") or tag, raise its last number
REM (0.5.0.21 -> 0.5.0.22) in %DATA_SRC% first. Alpha keeps the version it was promoted with.
if /i "%CHANNEL%"=="dev" if /i not "%WHAT%"=="outputs" %PY% bump_version.py "%DATA_SRC%" %GIT%
copy /y "%DATA_SRC%" "renown_data.py" >nul

REM sheets\ scripts import renown_data from combatv4
set PYTHONPATH=%CE_ROOT%;%CODE_DIR%
set RENOWN_USE_LAST_RUN=%USE_LAST_RUN%
%PY% -c "import dice_config;print('    dice  ',dice_config.describe())"

%PY% -c "import renown_data,sys; sys.stdout.write(renown_data.VERSION)" > "%TEMP%\ce_ver.txt"
set /p VERSION=<"%TEMP%\ce_ver.txt"
del "%TEMP%\ce_ver.txt"

echo.
echo === build_all_CE : v%VERSION%  CHANNEL=%CHANNEL%  DIE=%DIE%  SIMPLE=%SIMPLE%  PHASES=%PHASES%  CLAIMS=%CLAIMS%  WHAT=%WHAT%  PLAYERS=%PLAYERS%  PUSH_REPO=%PUSH_REPO% ===
echo     data   %DATA_SRC%  -^> renown_data.py in %CE_ROOT%
echo     sheets %SHEET_DIR%
echo     maps   %MAP_DIR%
echo     out    %LAB_DIR%
echo.

REM ---- preflight -------------------------------------------------------------
REM Say what is missing ONCE, up front, rather than one traceback per script.
REM A half-ported folder is the normal state mid-migration; it should read as a
REM checklist, not a failure.
set MISSING=0
for %%F in (display_pdf.py build_wiki.py build_wiki_both.py wiki_markers.py worldtxt.py docx_tables.py gen_compendium.py patch_pursuit_domains.py build_compendium.py md_to_docx.py rule_numbers.py rules_extract.py table_aids.py aid_kit.py player_aid.py culture_sheet.py tactic_cards.py teaching_guide.py teach_year.py rule_figs.py cover.py holding_tree_sheet.py monument_tracks_sheet.py track_cards.py combat_sheet.py spec_tree_sheet.py playstyle_reference.py pursuit_tiles.py render_tree.py layout.json svg_to_pdf.py domain_board.py infra_board.py settlement_mats.py bandit_card.py generate_cards.py card_sheet.py card_copies.py reference_sheets.py equipment_sheet.py faction_sheet.py tactic_sheet.py faq_export.py) do (
  if not exist "%SHEET_DIR%\%%F" ( echo   MISSING  references\%%F & set MISSING=1 )
)
if not exist "%RULES_MD%" ( echo   MISSING  %RULES_MD% & set MISSING=1 )
if /i "%BUILD_LORE%"=="1" (
  for %%F in (renown_worldlore.py gen_cultures.py gen_intro.py gen_draft.py gen_pdf.py gen_book_json.py) do (
    if not exist "%LORE_DIR%\%%F" ( echo   MISSING  %DIR_LORE%\%%F & set MISSING=1 )
  )
)
for %%F in (hexmap.py mapgen.py hexgen.py build_board.py mapgen_regional.py region_presets.py gen.js gen_cli.js app_shell.html build_mapapp.py) do (
  if not exist "%MAP_DIR%\%%F" ( echo   MISSING  mapgen\%%F & set MISSING=1 )
)
if "%MISSING%"=="1" (
  echo.
  echo   Port the above from Combatv3, then re-run. Steps whose files are
  echo   missing are skipped below rather than failing.
  echo.
)

if /i "%WHAT%"=="outputs" ( set "OUTPUTS=1" & call :outputs & goto end )
if /i "%WHAT%"=="maps"  goto maps
if /i "%WHAT%"=="cards" goto cards
if /i "%WHAT%"=="docs"  goto docs
if /i "%WHAT%"=="wiki"  goto maps
if /i "%WHAT%"=="lore"  ( call :lore & goto end )
if /i "%WHAT%"=="all"   goto maps
echo Invalid WHAT=%WHAT% & goto end

REM ============================================================================
:maps
echo --- Map generator app ---
if not exist "%MAP_DIR%\build_mapapp.py" (
  echo   skipped - build_mapapp.py not ported
) else (
  pushd "%MAP_DIR%"
  REM --data pins the terrain table to CE's rules. Without it the app could
  REM ship D6 terrain effects with nothing on screen to say so.
  REM CE_ROOT holds the live renown_data.py (copied from DATA_SRC above);
  REM CODE_DIR's renown_data.py is an old standalone copy.
  %PY% build_mapapp.py --data "%CE_ROOT%"
  REM the map app and presets of the board game version, for its board page and wiki
  setlocal & set "RENOWN_GAME=boardgame"
  %PY% build_mapapp.py --data "%CE_ROOT%"
  endlocal
  popd
)
if /i "%WHAT%"=="maps" goto end

if /i "%BUILD_BOARD%"=="1"    call :board
if /i "%BUILD_TACTICAL%"=="1" call :tactical
if /i "%WHAT%"=="wiki" goto wiki

REM ============================================================================
:cards
echo --- Cards ---
pushd "%SHEET_DIR%"
if not exist "generate_cards.py" (
  echo   skipped - generate_cards.py not ported
) else if /i "%MODE%"=="both" (
  %PY% generate_cards.py renown "%OUT_DIR%" %PLAYERS%
  %PY% generate_cards.py escalation "%OUT_DIR%" %PLAYERS%
) else (
  %PY% generate_cards.py %MODE% "%OUT_DIR%" %PLAYERS%
)
popd
if /i "%WHAT%"=="cards" goto end

REM ============================================================================
:docs
echo --- Docs ---
pushd "%SHEET_DIR%"
REM Compendium retired: its chapters (Holdings, Equipment, Factions, Tactic Matrix, glossary) now render
REM inside Rules.docx from {{TABLE:}} / {{GLOSSARY:Category}} markers. gen/build_compendium.py are no longer called.
echo   Rules - with Holdings, Equipment, Factions, glossary, index...
if exist "md_to_docx.py"            %PY% md_to_docx.py "%RULES_MD%" "%LAB_DIR%\Rules.docx"
REM Word builds the contents page and the index (without Word on this PC they build when the file is opened)
if exist "word_pdf.ps1"             powershell -NoProfile -ExecutionPolicy Bypass -File word_pdf.ps1 -Docx "%LAB_DIR%\Rules.docx" -Pdf "%TEMP%\renown_rules.pdf"
echo   Combat quick-reference sheet...
if exist "combat_sheet.py"          %PY% combat_sheet.py "%OUT_DIR%\combat_sheet.pdf"
echo   Specialization trees...
if exist "spec_tree_sheet.py"       %PY% spec_tree_sheet.py "%OUT_DIR%\spec_trees.pdf"
echo   Playstyle reference...
if exist "playstyle_reference.py"   %PY% playstyle_reference.py "%OUT_DIR%\playstyle_reference.pdf"
echo   Pursuit ward-tiles...
if exist "pursuit_tiles.py"         %PY% pursuit_tiles.py "%OUT_DIR%\pursuit_tiles.pdf"
echo   Pursuit tech tree...
set TREE_LAYOUT=layout.json
REM SIMPLE: rebuild the chart layout from builds_into (layout.json keeps the titles/anchors)
if "%SIMPLE%"=="1" if exist "gen_layout.py" ( %PY% gen_layout.py layout.json layout_simple.json & set "TREE_LAYOUT=layout_simple.json" )
if exist "render_tree.py"           %PY% render_tree.py %TREE_LAYOUT% "%OUT_DIR%\pursuit_tree.svg"
set "TREE_SVGS="
for %%S in ("%OUT_DIR%\pursuit_tree_p*.svg") do call set TREE_SVGS=%%TREE_SVGS%% "%%~fS"
if exist "svg_to_pdf.py"            %PY% svg_to_pdf.py "%OUT_DIR%\pursuit_tree.pdf" %TREE_SVGS%
echo   Domain standing board...
if exist "domain_board.py"          %PY% domain_board.py "%OUT_DIR%\domain_board.pdf"
echo   Infrastructure board...
if exist "infra_board.py"           %PY% infra_board.py "%OUT_DIR%\infra_board.pdf"
echo   Settlement board...
if exist "settlement_mats.py"       %PY% -c "import settlement_mats as s; s.build_board(r'%OUT_DIR%\settlement_board.pdf')"
if exist "settlement_mats.py"       %PY% settlement_mats.py "%OUT_DIR%\settlement_mats.pdf"
echo   Holding trees by root...
if "%SIMPLE%"=="1" if exist "gen_layout_roots.py" ( %PY% gen_layout_roots.py layout_roots.json & %PY% render_tree.py layout_roots.json "holding_trees_by_root.svg" )
echo   Settlement board emulator (HTML)...
if exist "gen_settlement_board.py" %PY% gen_settlement_board.py --data "%CE_ROOT%\%DATA_SRC%" --out "settlement_board.html" --other "settlement_board_boardgame.html" %BOARD_RULES%
REM the Board Game's page and Holding trees: the lobby (server.py), the page's own switch and the wiki offer both games
setlocal & set "RENOWN_GAME=boardgame"
echo   Settlement board emulator, Board Game (HTML)...
if exist "gen_layout_roots.py"      ( %PY% gen_layout_roots.py layout_roots_short.json & %PY% render_tree.py layout_roots_short.json "holding_trees_by_root_boardgame.svg" )
if exist "gen_settlement_board.py" %PY% gen_settlement_board.py --data "%CE_ROOT%\renown_data_boardgame.py" --out "settlement_board_boardgame.html" --other "settlement_board.html" %BOARD_RULES%
endlocal
echo   FAQ (ask-the-bot)...
if not exist "%CE_ROOT%\ask-the-bot" mkdir "%CE_ROOT%\ask-the-bot"
if exist "faq_export.py"            %PY% faq_export.py "%CE_ROOT%\ask-the-bot\renown_faq.txt"
echo   Bandit card...
if exist "bandit_card.py"           %PY% bandit_card.py "%OUT_DIR%\bandit_card.pdf"
echo   Table aids (turn aid + the year, envoy flow, session 0 setup, ledger, monument tracks)...
if exist "table_aids.py"            %PY% table_aids.py "%OUT_DIR%\table_aids.pdf"
echo   Holding tree (print version of the board's Reference ^> Holding tree)...
if exist "holding_tree_sheet.py"    %PY% holding_tree_sheet.py "%OUT_DIR%\holding_tree.pdf" --data "%CE_ROOT%\%DATA_SRC%"
echo   Monument tracks (one page: each Monument and the Holdings that lead to it)...
if exist "monument_tracks_sheet.py" %PY% monument_tracks_sheet.py "%OUT_DIR%\monument_tracks.pdf" --data "%CE_ROOT%\%DATA_SRC%"
echo   Track cards (tarot: every pool Monument card, each player's Hamlet + Infrastructure cards)...
if exist "track_cards.py"           %PY% track_cards.py "%OUT_DIR%\track_cards.pdf" --all --data "%CE_ROOT%\%DATA_SRC%"
popd
call :outputs

REM ============================================================================
:wiki
REM Lore first: build_wiki.py renders its Lore pages from world.txt, so the
REM text has to be regenerated before the wiki reads it.
if /i "%BUILD_LORE%"=="1" call :lore
echo --- Wiki ---
pushd "%SHEET_DIR%"
if not exist "build_wiki.py" (
  echo   skipped - build_wiki.py not ported
  popd
  goto pushrepo
)
if not exist "wiki_markers.py" (
  echo   skipped - wiki_markers.py not ported, build_wiki imports it
  popd
  goto pushrepo
)
if not exist "%RULES_MD%" (
  echo   skipped - %RULES_MD% not found
  popd
  goto pushrepo
)
rmdir /s /q "%LAB_DIR%\wiki" 2>nul
REM build_wiki searches ..\mapgen for renown-maps.html and copies it in as
REM maps.html; it notes and skips if the app was never built.
REM both games: the RPG at the top, the Board Game in wiki\boardgame, one switch on every page
%PY% build_wiki_both.py %RULES_MD% "%LAB_DIR%\wiki"
if errorlevel 1 (
  echo   Wiki build FAILED - skipping repo push.
  popd
  goto end
)
popd
if "%OUTPUTS%"=="1" if /i "%CHANNEL%"=="dev" robocopy "%LAB_DIR%\wiki" "%OUTPUTS_DIR%\Wiki" /MIR /NFL /NDL /NJH /NJS >nul
if "%PUSH_WIKI%"=="0" ( echo   Built wiki - wiki push skipped. & goto pushrepo )
if "%WIKI_REPO%"=="" ( echo   WIKI_REPO not set - wiki push skipped. & goto pushrepo )
if not exist "%WIKI_REPO%\.git" ( echo   WIKI_REPO is not a git repo - wiki push skipped. & goto pushrepo )
echo   Syncing into %WIKI_REPO% ...
for /d %%D in ("%WIKI_REPO%\*") do if /i not "%%~nxD"==".git" rmdir /s /q "%%D" 2>nul
for %%F in ("%WIKI_REPO%\*") do if /i not "%%~nxF"==".git" del /q "%%F" 2>nul
xcopy /e /i /y /h "%LAB_DIR%\wiki" "%WIKI_REPO%" >nul
pushd "%WIKI_REPO%"
%GIT% add -A
%GIT% commit -m "CE wiki rebuild v%VERSION% (%DIE%)" || echo   (nothing changed)
%GIT% push
popd

REM ============================================================================
REM  :pushrepo  - commit + (optional) tag + push the CE project to GitHub.
REM    Large-file handling so a fat tournament matchups.parquet in lab_out can't
REM    reject the push:
REM      IGNORE_BULK   -> gitignore + untrack the regenerable analysis output.
REM      LFS_PATTERNS  -> genuine large binaries (PDF/DOCX/PNG) go to Git LFS.
REM      AUTO_LFS_BIG  -> any stray file > ~99 MB is LFS'd as a backstop.
REM    This push is NON-destructive (no history rewrite). If a normal push is
REM    rejected for a large file that is ALREADY in history, that needs a
REM    history rewrite - use push_github.bat with FIX_HISTORY=1.
REM ============================================================================
:pushrepo
REM REPO_MAP.md (generated index for Claude / humans) - refresh before any push
if exist "%CE_ROOT%\repo_map.py" %PY% "%CE_ROOT%\repo_map.py"
if not "%PUSH_REPO%"=="1" goto end
echo.
echo --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---
if not exist "%REPO_DIR%" ( echo   REPO_DIR %REPO_DIR% not found - skipping push. & goto end )

%GIT% lfs version >nul 2>&1
if errorlevel 1 (
  echo   Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a
  echo   large file can't be committed without LFS. Install once, then re-run.
  goto end
)

pushd "%REPO_DIR%"

REM init repo + origin on first run
if not exist ".git" (
  if "%REPO_REMOTE%"=="" ( echo   No repo here and REPO_REMOTE blank - skipping. & popd & goto end )
  echo   No repo in %REPO_DIR% - initialising -^> %REPO_REMOTE%
  %GIT% init
  %GIT% branch -M %REPO_BRANCH%
  %GIT% remote add origin %REPO_REMOTE%
)

REM --- keep bulk tournament output out of the repo -----------------------------
if "%IGNORE_BULK%"=="1" (
  if not exist ".gitignore" type nul > ".gitignore"
  REM sentinel line keeps this block from being appended twice on re-runs
  findstr /x /c:"# renown build - bulk output" ".gitignore" >nul 2>&1 || (
    echo.>> ".gitignore"
    echo # renown build - bulk output ^(regenerable tournament/analysis data^)>> ".gitignore"
    echo *.parquet>> ".gitignore"
    echo matchups*.csv>> ".gitignore"
    echo summary*.csv>> ".gitignore"
    echo tactic_matrix*.csv>> ".gitignore"
    echo loadouts_gen_*.csv>> ".gitignore"
    echo gauntlet_power.csv>> ".gitignore"
    echo gauntlet_panel.csv>> ".gitignore"
    echo # separate repo ^(GitHub Pages clone^) - keep out of the monorepo>> ".gitignore"
    echo RenownWiki/>> ".gitignore"
  )
  REM drop any bulk files committed before now from tracking (leaves them on
  REM disk). git expands the globs; --ignore-unmatch = no error if none match.
  %GIT% rm -r --cached --ignore-unmatch %BULK_PATTERNS% >nul 2>&1
)

REM --- route genuine large binaries (deliverables) to LFS ----------------------
%GIT% lfs install --local >nul
%GIT% lfs track %LFS_PATTERNS% >nul
if "%AUTO_LFS_BIG%"=="1" (
  for /f "delims=" %%F in ('"%GIT% ls-files --others --modified --exclude-standard"') do (
    set FSIZE=0
    if exist "%%F" set FSIZE=%%~zF
    if !FSIZE! GTR 99000000 (
      echo   large: %%F  ^(!FSIZE! bytes^) -^> LFS
      %GIT% lfs track "%%F" >nul
    )
  )
)

%GIT% add -A
%GIT% commit -m "v%VERSION% (%DIE%): %REPO_MSG%" || echo   (nothing to commit)

if "%REPO_TAG%"=="1" %GIT% tag -a v%VERSION% -m "%REPO_MSG%" 2>nul || echo   (tag v%VERSION% already exists - keeping it)

REM --- Push (never forced, Nov 16 2026): dev -> the branch you are on; alpha -> ALPHA_BRANCH ---
set "PUSH_BRANCH="
for /f "delims=" %%B in ('"%GIT% branch --show-current"') do set "PUSH_BRANCH=%%B"
if /i "%CHANNEL%"=="alpha" set "PUSH_BRANCH=%ALPHA_BRANCH%"
if "!PUSH_BRANCH!"=="" (
  echo   Detached HEAD - committed locally, nothing pushed.
) else (
  echo   pushing HEAD -^> origin/!PUSH_BRANCH!  ^(CHANNEL=%CHANNEL%^)
  %GIT% push origin HEAD:refs/heads/!PUSH_BRANCH!
  if errorlevel 1 echo   PUSH REJECTED: origin/!PUSH_BRANCH! has commits this checkout lacks. Pull or merge, then push again - nothing was forced.
)
if "%REPO_TAG%"=="1" %GIT% push origin refs/tags/v%VERSION% 2>nul
popd

:end
echo.
echo Done (CHANNEL=%CHANNEL%).
if not defined NO_PAUSE pause
endlocal
goto :eof

REM ============================================================================
REM  :outputs  - the finished products of both games, sorted, into OUTPUTS_DIR (OUTPUTS=1, dev only)
REM    RENOWN_GAME picks the game
REM ============================================================================
:outputs
if not "%OUTPUTS%"=="1" exit /b 0
if /i not "%CHANNEL%"=="dev" exit /b 0
echo --- Outputs folder ---
if not exist "%SHEET_DIR%\export_boardgame.py" (
  echo   skipped - export_boardgame.py not found
  exit /b 0
)
setlocal
pushd "%SHEET_DIR%"
set "OUT_PDF="
if "%OUTPUTS_PDF%"=="1" set "OUT_PDF=--pdf"
set "RENOWN_GAME="
echo   RPG...
%PY% export_boardgame.py "%OUTPUTS_DIR%\RPG" --players %OUTPUTS_PLAYERS% --paper %OUTPUTS_PAPER% --region "%BOARD_REGION%" --seed %BOARD_SEED% --hex %BOARD_HEX% %OUT_PDF%
if errorlevel 1 echo   WARNING: outputs\RPG is incomplete - see FAILED above.
set "RENOWN_GAME=boardgame"
echo   Board Game...
%PY% export_boardgame.py "%OUTPUTS_DIR%\Board Game" --players %OUTPUTS_PLAYERS% --paper %OUTPUTS_PAPER% --region "%BOARD_REGION%" --seed %BOARD_SEED% --hex %BOARD_HEX% %OUT_PDF%
if errorlevel 1 echo   WARNING: outputs\Board Game is incomplete - see FAILED above.
popd
endlocal
exit /b 0

REM ============================================================================
REM  :board  - print-and-tape start map PDF into lab_out
REM ============================================================================
:board
echo --- Board ---
if not exist "%MAP_DIR%\build_board.py" (
  echo   skipped - build_board.py not ported
  exit /b
)
%PY% -c "import svglib" 2>nul || %PY% -m pip install svglib
set BOARD_FLAGS=
if /i "%BOARD_RES%"=="0" set BOARD_FLAGS=--no-resources
if not "%BOARD_REGION%"=="" set BOARD_FLAGS=%BOARD_FLAGS% --region "%BOARD_REGION%"
pushd "%CE_ROOT%"
if "%BOARD_W%"=="" (
  %PY% -c "import renown_data as r; print(*r.BOARD_SIZES[%BOARD_PLAYERS%])" > "%TEMP%\renown_size.txt"
  for /f "usebackq tokens=1,2" %%a in ("%TEMP%\renown_size.txt") do (
    set BOARD_W=%%a
    set BOARD_H=%%b
  )
)
popd
set BOARD_OUT=%LAB_DIR%\board_%BOARD_W%x%BOARD_H%_%BOARD_PLAYERS%p.pdf
pushd "%MAP_DIR%"
%PY% build_board.py %BOARD_W% %BOARD_H% --seed %BOARD_SEED% --hex %BOARD_HEX% --paper %BOARD_PAPER% --param players=%BOARD_PLAYERS% %BOARD_FLAGS% --out "%BOARD_OUT%"
popd
echo   Board -^> %BOARD_OUT%
exit /b

REM ============================================================================
REM  :tactical  - one-sheet skirmish board into lab_out
REM ============================================================================
:tactical
echo --- Tactical board ---
if not exist "%MAP_DIR%\build_board.py" (
  echo   skipped - build_board.py not ported
  exit /b
)
%PY% -c "import svglib" 2>nul || %PY% -m pip install svglib
pushd "%MAP_DIR%"
%PY% build_board.py %TAC_W% %TAC_H% --tactical --seed %TAC_SEED% --hex %TAC_HEX% --paper %BOARD_PAPER% --out "%TAC_OUT%"
popd
echo   Tactical board -^> %TAC_OUT%
exit /b

REM ============================================================================
REM  :lore  - regenerate the world documents from renown_worldlore.py, and hand
REM    build_wiki.py the world.txt + map image it renders the Lore pages from.
REM    The gen_* scripts write bare filenames into the CWD, so this pushd's into
REM    LORE_DIR and copies the results out to LORE_OUT afterwards.
REM    Nothing here imports renown_data - the lore is dice-agnostic, which is why
REM    LORE_OUT is not tagged by DIE. CE keeps its OWN copy of renown_worldlore.py;
REM    drift from the Combatv3 copy is intentional and timestamped by the commit.
REM ============================================================================
:lore
echo --- Lore (world documents from renown_worldlore.py) ---
if not exist "%LORE_DIR%\gen_cultures.py" (
  echo   skipped - %DIR_LORE%\gen_cultures.py not ported
  exit /b
)
if not exist "%LORE_OUT%" mkdir "%LORE_OUT%"
REM Read by gen_pdf.py / build_docx.js (RENOWN_MAP) and by build_wiki.py
REM (WORLD_TXT / WORLD_MAP). Set explicitly so the wiki never falls back to its
REM parent-directory search and renders Combatv3's world.txt instead of CE's.
set RENOWN_MAP=%LORE_MAP%
set WORLD_MAP=%LORE_MAP%
set WORLD_TXT=%LORE_DIR%\world.txt
pushd "%LORE_DIR%"
%PY% gen_cultures.py
if errorlevel 1 echo   WARNING: gen_cultures.py failed - the wiki will render the previous world.txt.
if exist gen_intro.py %PY% gen_intro.py
if exist gen_draft.py %PY% gen_draft.py
if /i "%LORE_BOOK%"=="1" (
  if exist gen_pdf.py %PY% gen_pdf.py
  if exist gen_book_json.py (
    %PY% gen_book_json.py
    if exist build_docx.js node build_docx.js || echo   ^(node docx not installed - DOCX skipped^)
  )
)
for %%F in (world.txt world_design.txt intro.txt draft.txt book.json renown_world.pdf renown_world.docx) do (
  if exist "%%F" copy /y "%%F" "%LORE_OUT%\" >nul
)
if "%OUTPUTS%"=="1" if /i "%CHANNEL%"=="dev" (
  if not exist "%OUTPUTS_DIR%\World book" mkdir "%OUTPUTS_DIR%\World book"
  if exist renown_world.pdf  copy /y renown_world.pdf  "%OUTPUTS_DIR%\World book\World book.pdf" >nul
  if exist renown_world.docx copy /y renown_world.docx "%OUTPUTS_DIR%\World book\World book.docx" >nul
)
popd
echo   Lore -^> %LORE_OUT%
exit /b