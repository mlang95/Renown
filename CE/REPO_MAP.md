# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2027-01-01 · data VERSION `0.5.1.11` · HEAD `01d55ab7 2027-01-01`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (13 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (71 files)
    .claude/  (1 files)
    Combatv4/  (32 files)
      shims/  (6 files)
    Simulator/  (40 files)
      engine/  (4 files)
      report/  (4 files)
    Tasks/  (22 files)
    ask-the-bot/  (3 files)
    lab_out/  (1299 files, generated/assets — not indexed)
    mapgen/  (21 files)
      maps/  (20 files)
    outputs/  (370 files, generated/assets — not indexed)
    references/  (110 files)
      board/  (4 files)
        js/  (92 files)
      cards/  (3 files)
      fonts/  (22 files, generated/assets — not indexed)
      holding_editor/  (1 files)
      wiki/  (1 files)
    worldbuilding/  (19 files)
      lore_fill/  (7 files)
        Cultures/  (15 files)
  Combatv3/  (137 files)
    ask-the-bot/  (4 files)
    cards/  (17 files)
    fonts/  (14 files, generated/assets — not indexed)
    lab_out/  (30 files, generated/assets — not indexed)
    mapgen/  (8 files)
    worldbuilding/  (32 files)
  generators/  (22 files)
```

## 2. Source files

| File | Lines | Purpose |
|---|---|---|
| `REPO_MAP.md` | 810 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `renown_data_d10.py` | 4740 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `0.4.8 Updated Docs\equipment-0.4.8.csv` | 38 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `0.4.8 Updated Docs\factions-0.4.8.csv` | 42 | columns: Inspiration,AI Name,Feel,Difficulty,Strength,Mechanic,Pair,Complement |
| `0.4.8 Updated Docs\specs-0.4.8.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `0.4.8.1\ESCALATION_master.md` | 214 | RENOWN — ESCALATION CAMPAIGN |
| `0.4.8.1\build_all.bat` | 83 | build_all.bat — regenerate everything downstream of renown_data.py. |
| `0.4.8.1\build_escalation.py` | 34 | build_escalation.py — fill {{TABLE:x}} markers in the authored Escalation |
| `0.4.8.1\build_escalation_campaign_pdf.py` | 506 | Build ESCALATION_CAMPAIGN.pdf. Portrait main doc + a merged LANDSCAPE two-player Domain Board page. |
| `0.4.8.1\card_copies.py` | 69 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `0.4.8.1\card_sheet.py` | 634 | Renown — Specialization card sheet generator. |
| `0.4.8.1\economy.py` | 161 | economy.py — per-turn gold model for Renown builds, derived from renown_data. |
| `0.4.8.1\equipment.csv` | 39 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `0.4.8.1\equipment_sheet.py` | 670 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `0.4.8.1\escalation_tables.py` | 60 | escalation_tables.py — generate the Escalation Campaign's data tables from |
| `0.4.8.1\export_csvs.py` | 73 | export_csvs.py — export renown_data.py to CSVs for spreadsheet VIEWING. |
| `0.4.8.1\faction_sheet.py` | 423 | Renown — Faction card sheet generator. |
| `0.4.8.1\gen_compendium.py` | 196 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `0.4.8.1\generate_cards.py` | 90 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `0.4.8.1\income_profile.py` | 117 | income_profile.py — classify a build's economy by SOURCE, tag its inflation |
| `0.4.8.1\loadouts.py` | 1915 | Loadout generator for the combat tournament. |
| `0.4.8.1\monument_viability.py` | 123 | monument_viability.py — for every Monument, test the two viability constraints: |
| `0.4.8.1\render_trees.py` | 92 | Render the Escalation talent trees from nodes_escalation.csv to a |
| `0.4.8.1\renown_combat.py` | 495 | Renown combat simulator. |
| `0.4.8.1\renown_data.py` | 1929 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `0.4.8.1\spec_tree_sheet.py` | 1036 | Renown — Specialization Tree renderer. |
| `0.4.8.1\specs.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `0.4.8.1\tactic_sheet.py` | 430 | Renown — Tactic card sheet generator (v3). |
| `0.4.8.1\two_monument_builds.py` | 118 | two_monument_builds.py — for the monument cap of 2, generate every viable |
| `0.4.8.1\verify_engine.py` | 253 | verify_engine.py — golden-case tests for the Escalation combat engine. |
| `CE\AI_PLANNING_LOG.md` | 1025 | AI planning log (from Dec 24 2026, overnight) |
| `CE\AUDIT_2026-10-30.md` | 90 | Consistency audit — 30 Oct 2026 |
| `CE\CHANGES.md` | 77 | Changes in this bundle |
| `CE\CLAIM_RENAME_DRAFT.md` | 229 | Draft: "Envoy" → "Claim" (for review — nothing built) |
| `CE\CLAUDE.md` | 84 | CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`) |
| `CE\COMPREHENSIVE_RULES_OUTLINE.md` | 180 | Renown — Comprehensive Rules: outline |
| `CE\ENVOY_WINDOW_REVIEW.md` | 100 | Envoy timing windows — review list |
| `CE\HERITAGE_AND_INTRO_DEC10.md` | 252 | Heritage rework + rulebook intro — Dec 10 2026 (proposal, nothing built) |
| `CE\HOLDINGS_DRAFT_DEC22.py` | 615 |  |
| `CE\HOLDINGS_DRAFT_DEC22B.py` | 695 |  |
| `CE\HOLDINGS_FULL_DEC22.py` | 1149 | The whole draft (Dec 22 2026): every Holding, the cut ones marked, and the Moot Hill set. |
| `CE\HOLDINGS_GENERALIST_DEC22.py` | 87 | Generalist Monuments, draft (Dec 22 2026, designer's version, still in progress): Moot Hill (new root, no terrain) opens two lines; each splits into two Monumen |
| `CE\HOLDINGS_ROOKERY_DEC23.py` | 19 | Syndicate Hub and Outlaw Rookery, draft (Dec 23 2026, designer's version): the replacement line with Bandits off. |
| `CE\HOLDING_MECHANICS_AUDIT.md` | 54 | Holding Mechanics Audit |
| `CE\IDEAS_DEC10.md` | 210 | Ideas — Dec 10 2026: implementation proposals (not built) |
| `CE\INFLUENCE_WORDING_AUDIT.md` | 76 | Influence / Authority wording audit |
| `CE\INFO_ACCESS_REVIEW_DEC13.md` | 148 | What the AI looks at, and whether a player can see it — review, Dec 14 2026 |
| `CE\MONUMENT_PATHS_DEC21.md` | 495 | Monument paths — worksheet for cutting one step (Dec 21 2026) |
| `CE\PLAYSTYLE_REVIEW.md` | 105 | Playstyle reference — fit review (SIMPLE build, 2026-10-30) |
| `CE\PRONOUN_WORDING_AUDIT.md` | 85 | "You / this player / the target" wording audit |
| `CE\REPO_MAP.md` | 1754 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 809 | Renown |
| `CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\SIMPLE_EQUIPMENT_DEC21.md` | 134 | Simple equipment — worksheet (Dec 21 2026) |
| `CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\SIM_REPORT_2026-12-07.md` | 730 | Renown simulator report — 7 Dec 2026 |
| `CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\TEACHING_GUIDE.md` | 118 | Renown |
| `CE\UX_REVIEW.md` | 103 | Settlement board — UX review (Dec 1 2026) |
| `CE\WIRING_AUDIT.md` | 97 | Wiring audit |
| `CE\army_layers.py` | 535 | army_layers.py — PROTOTYPE: layered army figures at 48x48 (art only, no mechanics; not wired into the board yet). |
| `CE\build_all_CE.bat` | 679 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\bump_version.py` | 82 | Bump VERSION in a data file when that version is already in git (Dec 4 2026). |
| `CE\ce_paths.py` | 163 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\infra.py` | 109 |  |
| `CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\promote_alpha.bat` | 165 | promote_alpha.bat - publish a committed dev state as the public alpha. |
| `CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\renown_data.py` | 7169 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_boardgame.py` | 6432 | renown_data_boardgame — the board game version of Renown: Holdings, gear, rules numbers and texts. EDIT THIS FILE for that version. |
| `CE\renown_data_d10.py` | 7169 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\repo_map.py` | 258 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\run_tournament_d10.bat` | 175 | Renown d10 tournament runner  —  CE build |
| `CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\run_turn_tournament_d10.bat` | 68 | Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat) |
| `CE\run_turn_tournament_d10.py` | 395 | run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn. |
| `CE\sprites.py` | 7832 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
| `CE\verify_d10.py` | 177 | verify_d10.py — prove the CE wiring is live before spending hours on a run. |
| `CE\.claude\launch.json` | 387 |  |
| `CE\Combatv4\analysis.py` | 2336 | Analysis module for tournament results. |
| `CE\Combatv4\batch_engine.py` | 1869 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\Combatv4\build_rank.py` | 568 | build_rank.py — find, group and explain the top-performing builds of a tournament run. |
| `CE\Combatv4\combat_kernel_d10.py` | 315 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `CE\Combatv4\combat_morale_d10.py` | 191 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `CE\Combatv4\combat_primitives_d10.py` | 251 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `CE\Combatv4\combat_report.py` | 325 | combat_report.py: is combat balanced, asked as the choices a player makes. |
| `CE\Combatv4\combat_report_html.py` | 139 | The page combat_report.py writes: lab_out/combat/report.html (one file, no network). real(): the Battles of a simulated batch, each |
| `CE\Combatv4\dice_config.py` | 205 | dice_config — single source for die size across both combat engines. |
| `CE\Combatv4\display_lab.py` | 103 | display_lab.py — NAME_DISPLAY for the combat lab (notebook tables, plots, printed output, exports). |
| `CE\Combatv4\frame_table.py` | 143 | Frame analysis: groups builds by fighting style (frame) instead of by item, from a finished tournament. |
| `CE\Combatv4\lab_guard.py` | 109 | lab_guard — keep a notebook "Run All" going past a failing cell. |
| `CE\Combatv4\ladder_sweep.py` | 276 | ladder_sweep.py — is the tier ladder wrong, or are individual items wrong? |
| `CE\Combatv4\loadouts.py` | 1999 | Loadout generator for the combat tournament. |
| `CE\Combatv4\make_d10_data.py` | 172 | Generate renown_data_d10.py from renown_data_CE.py. |
| `CE\Combatv4\make_d10_engines.py` | 143 | Generate *_d10.py engine files with FACES parameterised. |
| `CE\Combatv4\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `CE\Combatv4\optimal_play.py` | 412 | optimal_play.py — opponent-aware "Optimal" Tactic play for the batch tournament (mode="optimal"). |
| `CE\Combatv4\parser_audit.py` | 183 | parser_audit.py — does every token the Holding-text parser emits actually do its job in the engine? |
| `CE\Combatv4\playstyles.py` | 789 | Playstyle module — playstyles drive tactic selection in combat. |
| `CE\Combatv4\renown_combat_d10.py` | 563 | Renown combat simulator. |
| `CE\Combatv4\run_tournament.py` | 356 | Standalone Renown tournament runner. |
| `CE\Combatv4\swap_test.py` | 221 | swap_test.py — what is one change worth, all else equal? |
| `CE\Combatv4\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `CE\Combatv4\tournament_vec.py` | 356 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `CE\Combatv4\vectorized_combat_d10.py` | 2560 | Vectorized matchup runner. |
| `CE\Combatv4\shims\combat_kernel.py` | 15 | SHIM — do not edit. Redirects `import combat_kernel` to combat_kernel_d10. |
| `CE\Combatv4\shims\combat_morale.py` | 15 | SHIM — do not edit. Redirects `import combat_morale` to combat_morale_d10. |
| `CE\Combatv4\shims\combat_primitives.py` | 15 | SHIM — do not edit. Redirects `import combat_primitives` to combat_primitives_d10. |
| `CE\Combatv4\shims\renown_combat.py` | 15 | SHIM — do not edit. Redirects `import renown_combat` to renown_combat_d10. |
| `CE\Combatv4\shims\renown_data.py` | 15 | SHIM — do not edit. Redirects `import renown_data` to renown_data_d10. |
| `CE\Combatv4\shims\vectorized_combat.py` | 15 | SHIM — do not edit. Redirects `import vectorized_combat` to vectorized_combat_d10. |
| `CE\Simulator\analyse_sim.py` | 205 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\Simulator\compare_hard.py` | 65 | compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI. |
| `CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\Simulator\competency.py` | 55 | competency.py <run> [--hard-only] — is each AI seat playing like a competent player? Per culture, from games.jsonl: |
| `CE\Simulator\culture_objectives.py` | 183 | culture_objectives.py <run> [<base run>] [--all-seats] — does each culture play toward its own objectives? |
| `CE\Simulator\diag_hard.py` | 40 | diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went. |
| `CE\Simulator\game_lab.py` | 161 | game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab |
| `CE\Simulator\guide_test.js` | 102 | guide_test.js — plays the guided first game (references/board/js/92_guide.js) from its start to its last step, headless. |
| `CE\Simulator\headsup.json` | 997 |  |
| `CE\Simulator\human_test.js` | 461 | human_test.js — the screens a person uses and an all-AI game never does (Dec 28 2026): Extort targets for the next Season, changing an action |
| `CE\Simulator\info_report.js` | 89 | info_report.js — what game information the AI reads at each decision (SIM_INFO=1 runs), grouped into the pieces of |
| `CE\Simulator\learn.py` | 86 | Learn the Trained AI's weights from --learn runs (sim_runner.js) and compare AIs from --variants runs. |
| `CE\Simulator\lineups.json` | 26 |  |
| `CE\Simulator\make_game_lab.py` | 259 | make_game_lab.py — writes Renown_Game_Lab.ipynb (the Game Lab notebook). Edit the cells here and re-run: |
| `CE\Simulator\make_showcase.js` | 50 | make_showcase.js - boards from all-AI games at a tense moment, shown on the page before a game starts (Dec 24 2026, designer: "random |
| `CE\Simulator\monument_trial.py` | 57 | monument_trial.py <run> [<run> ...] — read a Monument trial (sim_runner --plans all --plans-file plans_monuments.json). |
| `CE\Simulator\plans.json` | 9 |  |
| `CE\Simulator\plans_monuments.json` | 316 |  |
| `CE\Simulator\plans_moot.json` | 9 |  |
| `CE\Simulator\po_test.js` | 26 | po_test.js — live test of the Public Order bands with several effects (Devout / Inspired, Dec 24 2026), Presence and the unmodified |
| `CE\Simulator\probe_boards.js` | 21 | probe_boards.js — end-of-game board quality per player: Wards used / capacity, efficient riders (Holdings that use no Ward), |
| `CE\Simulator\probe_build.js` | 24 | probe_build.js — every few turns of one all-AI game: can each bot Build, and what beats Build in its scoring? |
| `CE\Simulator\quick_check.py` | 116 | quick_check.py <run> [<base run>] — a one-screen health check of a short simulator run, to catch big problems before a full run. |
| `CE\Simulator\report_pack.py` | 167 | report_pack.py — the compact data behind the interactive sim report (report.html). Dec 22 2026. |
| `CE\Simulator\run_sim.bat` | 109 | Renown game simulator  —  CE build |
| `CE\Simulator\seasons_followup.json` | 33 |  |
| `CE\Simulator\seasons_package.json` | 11 |  |
| `CE\Simulator\sim_report.py` | 1124 | sim_report.py <run> [--base <run>] — the simulator run report: lab_out/sim/<run>/report.html (+ report.md). |
| `CE\Simulator\sim_runner.js` | 169 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\Simulator\six_test.js` | 99 | six_test.js: six people on six devices acting at the same moment (Dec 31 2026). Each device acts on its own copy, then all of them push, |
| `CE\Simulator\teach_test.js` | 18 | teach_test.js — replays the Teaching Guide's first Year in the board's own rules: each turn's Season gold, each Holding's price and Build Timer. |
| `CE\Simulator\temper_proposal_dec2.json` | 11 |  |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\treaty_test.js` | 67 | treaty_test.js — live test of the Dec 24 2026 rules: Alliances (Trade Agreement with every member, every member agrees, leaving and |
| `CE\Simulator\war_report.py` | 164 | Wars and conquest digest for sim_report (section 7c). Dec 21 2026. |
| `CE\Simulator\whatwins.py` | 100 | whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning? |
| `CE\Simulator\wire_test.js` | 383 | wire_test.js — live test of the Holding clauses the wiring audit can only read in parts (Dec 22 2026): Abbey, Aristocratic Court, Black Market, |
| `CE\Simulator\wiring_audit.js` | 94 | wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026) |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\info_probe.js` | 57 | info_probe.js — appended after sim_core.js when env SIM_INFO=1 (load_board.js). Record-only: what game information each AI |
| `CE\Simulator\engine\load_board.js` | 47 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 586 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
| `CE\Simulator\report\app.js` | 235 | app.js — filter row, views and charts of the interactive sim report (core.js does the sums) |
| `CE\Simulator\report\check_report.js` | 30 | check_report.js <report.html> <run folder> — the interactive report's sums against games.csv / seats.csv (written by analyse_sim.py), |
| `CE\Simulator\report\core.js` | 97 | core.js — data, filters and statistics of the interactive sim report (no page access, so it also runs under Node: check_report.js) |
| `CE\Tasks\Claude_task_9.txt` | 28 |  |
| `CE\Tasks\ENVOY_WINDOW_REVIEW.md` | 86 | Envoy timing windows — review list |
| `CE\Tasks\MAPGEN_COVERAGE.md` | 28 | Map generator — Holding / Monument coverage by region preset |
| `CE\Tasks\PROPOSALS_new_things.md` | 275 | Proposals — "New things to consider" + rules syntax pass |
| `CE\Tasks\REPO_MAP.md` | 870 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\Tasks\SYNTAX_SWEEP.md` | 343 | Rules syntax sweep — canon applied |
| `CE\Tasks\TASK2_NOTES.md` | 82 | claude_task_2 — what changed, open questions |
| `CE\Tasks\TASK3_NOTES.md` | 43 | claude_task_3 — what changed, open questions |
| `CE\Tasks\TASK4_NOTES.md` | 139 | claude_task_4 — what changed, open questions |
| `CE\Tasks\TASK5_NOTES.md` | 74 | claude_task_5 — what changed, open items |
| `CE\Tasks\TASK6_NOTES.md` | 72 | claude_task_6 — what changed, open items |
| `CE\Tasks\TASK7_NOTES.md` | 36 | claude_task_7 — what changed, open items |
| `CE\Tasks\TASK8_NOTES.md` | 127 | claude_task_8 — what changed, open items |
| `CE\Tasks\WIKI_RULES_RESTRUCTURE.md` | 79 | Wiki rules — restructure draft (proposal, not applied) |
| `CE\Tasks\claude_task.txt` | 85 |  |
| `CE\Tasks\claude_task_2.txt` | 68 |  |
| `CE\Tasks\claude_task_3.txt` | 24 |  |
| `CE\Tasks\claude_task_4.txt` | 44 |  |
| `CE\Tasks\claude_task_5.txt` | 23 |  |
| `CE\Tasks\claude_task_6.txt` | 51 |  |
| `CE\Tasks\claude_task_7.txt` | 18 |  |
| `CE\Tasks\claude_task_8.txt` | 17 |  |
| `CE\ask-the-bot\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\ask-the-bot\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\ask-the-bot\renown_faq.txt` | 541 |  |
| `CE\mapgen\app_shell.html` | 862 | Renown — Map Generator |
| `CE\mapgen\build_board.py` | 521 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\mapgen\build_mapapp.py` | 270 | build_mapapp.py - assemble renown-maps.html from its sources. |
| `CE\mapgen\gen.js` | 2309 | gen.js — Renown regional map generator, JS port. |
| `CE\mapgen\gen_cli.js` | 20 | gen_cli.js - run gen.js from Python (mapgen_regional.generate_region), so the app, the settlement |
| `CE\mapgen\gen_settlement_board.py` | 5268 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\mapgen\hexgen.py` | 258 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\mapgen\hexmap.py` | 85 | hexmap.py — the territory graph (C1). |
| `CE\mapgen\hexstyle.py` | 270 | hexstyle.py - the ONE source for how a board looks. |
| `CE\mapgen\map_svg.js` | 16 | map_svg.js - the printed map drawn by the video game's own map code (references/board/js/60_map.js, 61_atlas.js), so paper and screen match. |
| `CE\mapgen\mapgen.py` | 908 | mapgen.py — procedural Renown map generator. |
| `CE\mapgen\mapgen_regional.py` | 254 | mapgen_regional.py — preset-driven map generation for Renown, through gen.js. |
| `CE\mapgen\presets.js` | 1677 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\presets_boardgame.js` | 1677 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\region_presets.py` | 531 | region_presets.py — regional map-generation presets for Renown. |
| `CE\mapgen\renown-maps.html` | — | generated HTML (224 KB) |
| `CE\mapgen\renown-maps_boardgame.html` | — | generated HTML (224 KB) |
| `CE\references\action_spread.py` | 157 | action_spread.py - every action on one open-book spread: two portrait Letter pages, two columns each. |
| `CE\references\aid_kit.py` | 192 | aid_kit.py - the printed aids' shared look (player_aid, combat_sheet, host_sheet, setup_sheet): Letter pages in the rulebook's fonts and colours. |
| `CE\references\atlas_art.py` | 724 | Atlas map style for the settlement board (Dec 15 2026, tabled for review; Pixel stays the default). |
| `CE\references\atlas_icons.py` | 409 | Atlas map style (board setting, Dec 15 2026; tabled for review): an ink picture for every Holding, keyed by its PRINTED |
| `CE\references\atlas_ui_icons.py` | 185 | Atlas map style (Dec 15 2026, tabled for review): ink-and-wash versions of the board's small symbols, each drawn in a |
| `CE\references\bandit_card.py` | 230 | bandit_card.py - Bandit Card (landscape Letter), held by the Host with the Host token: Bandit Mechanics, what camps do, how to |
| `CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\references\build_compendium.py` | 394 | build_compendium2.py — redesigned Compendium .docx from compendium_data.json. |
| `CE\references\build_wiki.py` | 830 | build_wiki.py - the wiki: the rulebook, look-up pages, every Holding, the world and the video game, as linked HTML pages. |
| `CE\references\build_wiki_both.py` | 36 | build_wiki_both.py - the wiki of both games in one folder (Dec 24 2026): the RPG (renown_data_d10.py) at its top, so its addresses |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_icons.py` | 876 | card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF). |
| `CE\references\card_legend.py` | 154 | card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards |
| `CE\references\card_sheet.py` | 680 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 125 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 81 | combat_sheet.py - the combat aid: one Letter sheet, printed double-sided, one for each two players. |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\court_mat.py` | 144 | court_mat.py - the Court Phase board (Dec 22 2026), 17 x 11 in, the Realm panel's size. |
| `CE\references\cover.py` | 45 | cover.py — the rulebook's cover art: a stretch of map in the Atlas style, drawn by the video game's own map code (as the printed map is). |
| `CE\references\culture_sheet.py` | 73 | culture_sheet.py - the Cultures: who each one is, what it builds and what it needs for that (Letter pages, five to a page). |
| `CE\references\display_pdf.py` | 122 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 902 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\references\domain_board.py` | 383 | domain_board.py - landscape Domain Standing Board. |
| `CE\references\edict_cards.py` | 85 | edict_cards.py - the cards players place face down to issue their Edicts (Dec 23 2026): one per Domain and ENVOY_CARD_DOUBLE. |
| `CE\references\effect_registry.py` | 533 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\references\equipment_sheet.py` | 686 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\references\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\references\export_boardgame.py` | 94 | export_boardgame.py - fill a folder with every printed piece of one game, freshly made (Dec 23 2026), and its video game page. |
| `CE\references\faction_sheet.py` | 447 | Renown — Faction card sheet generator. |
| `CE\references\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\references\faq_export.py` | 419 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\references\gen_holding_editor.py` | 185 | gen_holding_editor.py -- the Holding editor page (holding_editor.html): move, wire, cut and rewrite Holdings in a browser and |
| `CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\references\gen_layout_roots.py` | 136 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\references\gen_settlement_board.py` | 1345 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_editor.html` | — | generated HTML (426 KB) |
| `CE\references\holding_editor_boardgame.html` | — | generated HTML (209 KB) |
| `CE\references\holding_tree_sheet.py` | 255 | holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print (landscape Letter): one chart per root |
| `CE\references\icon_mockup.py` | 162 | icon_mockup.py - MOCK-UP (Dec 5 2026): pixel icons for card text ("Gold +1000" -> 1000 + coin), Domain crests with |
| `CE\references\info_mockups.html` | — | generated HTML (686 KB) |
| `CE\references\info_mockups.py` | 376 | info_mockups.py - MOCK-UP (Dec 14 2026): the info-access review's proposals drawn in the board's own look |
| `CE\references\infra_board.py` | 71 | infra_board.py - the Infrastructure Board: one shared landscape Letter page. |
| `CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\references\layout.json` | 1421 |  |
| `CE\references\layout_roots.json` | 1886 |  |
| `CE\references\layout_roots_short.json` | 1582 |  |
| `CE\references\layout_simple.json` | 2134 |  |
| `CE\references\lobby.html` | 138 | Renown |
| `CE\references\md_to_docx.py` | 416 | md_to_docx.py — render a prose Markdown rules doc to a printed book (.docx): Letter pages, cover, contents, two text columns, |
| `CE\references\monument_tracks_sheet.py` | 174 | monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays |
| `CE\references\package-lock.json` | 205 |  |
| `CE\references\package.json` | 6 |  |
| `CE\references\parity_efx.js` | 61 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\references\pixel_art64.py` | 619 | pixel_art64.py - Pixel map style at 64 px a hex (designer, Dec 15 2026: everything uplifted so it matches the 64 px |
| `CE\references\pixel_hex.py` | 422 | pixel_hex.py - Pixel map style: Settlements drawn at 64 px that fill their hex (designer, Dec 15 2026). |
| `CE\references\player_aid.py` | 94 | player_aid.py - the player aid: one Letter sheet, printed double-sided, one for each player. |
| `CE\references\player_mat.py` | 337 | player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py; card slots take |
| `CE\references\playstyle_reference.py` | 466 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\references\print_font.py` | 48 | print_font.py - real text in the PDFs Word makes of the rulebook and the teaching guide (export_boardgame.py uses it). |
| `CE\references\pursuit_tiles.py` | 275 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\references\px64_holdings.py` | 993 | px64_holdings.py - Holdings at the 64 px hex density (pixel_art64.py), 52 x 48 on a ground row; drawn from the printed |
| `CE\references\px64_kit.py` | 209 | px64_kit.py - more parts for the 64 px map art (pixel_art64.py): towers, halls, stalls, water, boats, animals and small |
| `CE\references\px64_props.py` | 113 | px64_props.py - the map's terrain props at the 64 px hex density (3x the old marks, the same size on the map), drawn in |
| `CE\references\px64_tiers.py` | 81 | px64_tiers.py - Settlement tier pictures at the 64 px hex density (map:Hamlet .. map:Metropolis, 48 wide) for the |
| `CE\references\px64_troops.py` | 174 | px64_troops.py - Armies at the 64 px hex density (pixel_art64.py): each Retinue drawn as a body of troops, three ranks of |
| `CE\references\realm_panel.py` | 219 | realm_panel.py - the shared Realm panel (Dec 22 2026): everything the whole table tracks, on one 17 x 11 in board. |
| `CE\references\reference_sheets.py` | 873 | Renown — Reference sheet generators. |
| `CE\references\render_tree.py` | 272 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\references\renown_faq.txt` | 606 |  |
| `CE\references\rich_text.py` | 50 | rich_text.py — wrap and draw effect text with bold lead-in labels on a reportlab canvas. |
| `CE\references\rule_figs.py` | 192 | rule_figs.py — the rulebook's diagrams ({{FIG:name}}), drawn once and written two ways: |
| `CE\references\rule_numbers.py` | 294 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 109 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 730 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (8090 KB) |
| `CE\references\settlement_board_boardgame.html` | — | generated HTML (5957 KB) |
| `CE\references\settlement_mats.py` | 303 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\references\stack_cards.py` | 211 | stack_cards.py - MOCK-UP (Dec 22 2026): one poker-size card (63 x 88 mm) per Holding, made to be stacked in a Ward: each new |
| `CE\references\svg_to_pdf.py` | 64 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\references\table_aids.py` | 59 | table_aids.py - what each table prints beside the player aid, the combat aid and the Host card (Letter pages): |
| `CE\references\tactic_cards.py` | 73 | tactic_cards.py - the Tactic cards each player chooses from in secret, one of each Tactic for every player. |
| `CE\references\tactic_sheet.py` | 449 | Renown — Tactic card sheet generator (v3). |
| `CE\references\teach_year.py` | 136 | teach_year.py - the worked first Year of the Teaching Guide, computed from renown_data. |
| `CE\references\teaching_guide.py` | 25 | teaching_guide.py - the Teaching Guide (Word), from ../TEACHING_GUIDE.md. Same markers as the rulebook, plus {{TEACH:x}} for what is worked out here: |
| `CE\references\track_cards.py` | 454 | track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card (80 x 140 mm), one card per Monument showing |
| `CE\references\wiki_markers.py` | 242 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\references\world.txt` | 1517 |  |
| `CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\references\board\body.html` | 229 |  |
| `CE\references\board\showcase_boardgame.json` | 1 |  |
| `CE\references\board\showcase_full.json` | 1 |  |
| `CE\references\board\js\00_core.js` | 68 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1452 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 828 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\15b_mapfirst.js` | 260 | ---- Map-first Realm view (Dec 13 2026, designer) -------------------------------------------------------------------------------- |
| `CE\references\board\js\15c_upgrades.js` | 132 | 15c_upgrades.js — Dec 13 2026 (designer): map-first upgrades. Settlement badges on the map plates, map lenses (Holdings / Income / |
| `CE\references\board\js\15d_court.js` | 23 | ===================== THE COURT, EDICT BY EDICT (Dec 31 2026, designer) ===================== |
| `CE\references\board\js\15e_round_table.js` | 171 | ===================== THE ROUND TABLE (Dec 31 2026, designer; draft, dev) ===================== |
| `CE\references\board\js\16_tally.js` | 172 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 184 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\17a_alliance.js` | 39 | ===================== ALLIANCES: joining and leaving (Dec 24 2026, designer) ===================== |
| `CE\references\board\js\17b_clash.js` | 77 | ---- Clashes (Dec 31 2026, designer): everyone acts at once, each on their own device, and nobody waits. Two players who start the same |
| `CE\references\board\js\18_negotiate.js` | 242 | ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere ===================== |
| `CE\references\board\js\19_feel.js` | 151 | ===================== WHAT JUST HAPPENED, ON THE BOARD (Dec 31 2026, designer) ===================== |
| `CE\references\board\js\20_state.js` | 755 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1975 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 112 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 483 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1620 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 292 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\52_simple_gear.js` | 68 | Simple equipment (build RENOWN_SIMPLE_GEAR=1, DATA.simpleGear): no Equip step. Each Force's kit is its Retinue's base |
| `CE\references\board\js\53_autobattle.js` | 35 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1219 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\references\board\js\56_ai_hard.js` | 286 | ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ---- |
| `CE\references\board\js\57_escalation.js` | 479 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\references\board\js\58_ai_temper.js` | 261 | ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ---- |
| `CE\references\board\js\59_ai_camps.js` | 67 | ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its |
| `CE\references\board\js\59a_ai_warmachine.js` | 92 | ---- the war machine (Nov 26 2026) ------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59b_ai_alliance.js` | 39 | ---- joining an Alliance: a Trade Agreement is each member's yes (Dec 24 2026; Nov 26: every member had to agree) ---------------------------------------------- |
| `CE\references\board\js\59c_ai_domains.js` | 36 | ---- Domain points go to the culture's main Domains first (Nov 26 2026) -------------------------------------------------------- |
| `CE\references\board\js\59d_ai_race.js` | 102 | ---- Domain race (Nov 27 2026) ----------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59e_ai_extras.js` | 192 | ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ---------------------------------------------------- |
| `CE\references\board\js\59f_ai_peace.js` | 23 | ---- AI: war weariness (Dec 2 2026) --------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59g_ai_war_effort.js` | 107 | ---- AI: the war effort (Dec 2 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59h_ai_hard_plays.js` | 94 | ---- Hard AI: culture plays (Dec 2 2026) ----------------------------------------------------------------------------------------- |
| `CE\references\board\js\59i_ai_envoy_odds.js` | 90 | ---- AI: Envoy odds that count the voters' Influence (Dec 2 2026) --------------------------------------------------------------- |
| `CE\references\board\js\59j_ai_doubt_room.js` | 20 | ---- AI: Doubt where it still moves Public Order (Dec 2 2026) ------------------------------------------------------------------- |
| `CE\references\board\js\59k_ai_win_odds.js` | 63 | ---- AI: Battle odds that count Standings (Dec 2 2026) ------------------------------------------------------------------------- |
| `CE\references\board\js\59l_ai_po_era.js` | 20 | ---- AI: the Aimless band by Era (Dec 3 2026) ---------------------------------------------------------------------------------- |
| `CE\references\board\js\59m_ai_war_reach.js` | 46 | ---- AI: war only on a rival its Armies can reach (Dec 3 2026) ----------------------------------------------------------------- |
| `CE\references\board\js\59n_ai_mon_race.js` | 24 | ---- AI: Monument races (Dec 3 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59o_ai_extort_targets.js` | 15 | ---- AI: targets for Extort slots (Dec 3 2026) --------------------------------------------------------------------------------- |
| `CE\references\board\js\59p_ai_unrest_path.js` | 48 | ---- AI: a path out of a Public Order spiral (Dec 3 2026) ------------------------------------------------------------------------ |
| `CE\references\board\js\59q_ai_beacon.js` | 18 | ---- AI: Beacon Towers' reactive Prowess action (Dec 3 2026; at-War March trigger since the designer's rewrite) ------------------ |
| `CE\references\board\js\59r_ai_edict_check.js` | 48 | ---- AI: check the Edict leader; held Monument / Wonder Edicts (Dec 3 2026, designer) ------------------------------------------ |
| `CE\references\board\js\59s_ai_host_slot.js` | 25 | ---- AI: a host's one rider slot goes to the best-ranked chain (Dec 4 2026) ------------------------------------------------------ |
| `CE\references\board\js\59t_ai_board_worth.js` | 185 | ---- Board-aware build worth (Dec 4 2026): every seat prices what a Holding / Infrastructure / Wonder does from the board as it |
| `CE\references\board\js\59u_ai_stand_worth.js` | 48 | ---- What each Standing is worth to a hard / Trained seat's strategy (Dec 25 2026) ---- |
| `CE\references\board\js\59x_ai_force_lead.js` | 15 | ---- Sim experiment: forced lead Domain (Dec 3 2026; off unless the sim sets AI_FORCE_LEAD) ------------------------------------- |
| `CE\references\board\js\59y_ai_force_mon.js` | 11 | ---- Sim experiment: forced Monument (Dec 4 2026; off unless the sim sets AI_FORCE_MON) ------------------------------------------ |
| `CE\references\board\js\59z_ai_order.js` | 52 | ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other |
| `CE\references\board\js\59zz_ai_domain_cap.js` | 62 | ---- Domain caps by culture shape (Dec 4 2026, designer) — the last word on where an AI seat's Domain Point goes ---- |
| `CE\references\board\js\59zzz_ai_foster_room.js` | 16 | ---- Foster Rebellion needs room (Dec 4 2026, designer): with outlaw_grows off, an AI seat never performs Foster Rebellion against |
| `CE\references\board\js\59zzzz_ai_convert.js` | 61 | ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ---- |
| `CE\references\board\js\59zzzz_ai_sacristy.js` | 17 | ---- AI: no Siege its Army can't outlast (Dec 5 2026) ---- |
| `CE\references\board\js\59zzzzz_ai_intercept.js` | 14 | ---- AI: no Move into an Intercept it expects to lose (Dec 5 2026) ---- |
| `CE\references\board\js\59zzzzzz_ai_identity_chains.js` | 30 | ai_identity_chains (Dec 7 2026, designer: "I don't want 95% of players building Coliseum"). Two changes to the chain plan: |
| `CE\references\board\js\59zzzzzzz_ai_prudence.js` | 45 | ---- AI prudence (Dec 10 2026, from the hard_dec10 lore audit: "see where cultures can improve their logic") ---------------- |
| `CE\references\board\js\59zzzzzzzz_ai_solo.js` | 75 | ---- AI: one-Domain cultures play their Domain (Dec 10 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzz_ai_vote_push.js` | 40 | ---- AI votes: back friends and oppose foes with everything (Dec 17 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzzz_ai_infra.js` | 34 | ---- AI: the builders' lean on Infrastructure and Wonders (Dec 18 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzzzz_ai_siege.js` | 21 | ---- Siege culture AI (Dec 18 2026, designer): "cheaper, better equipped Companies that sack, pillage and capture" ---- |
| `CE\references\board\js\59zzzzzzzzzzzz_ai_exposed.js` | 19 | ---- AI: aim Cunning Edicts at Exposed seats (Dec 20 2026, designer: "Yes" to teaching the AI Exposed) ---- |
| `CE\references\board\js\59zzzzzzzzzzzz_ai_merchant.js` | 24 | ---- AI: Merchant King by payment (NEW_ECON, Dec 23 2026) ---------------------------------------------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzz_ai_taxrisk.js` | 16 | ---- AI: gold kept against a Destabilize (Settlement Upkeep, Dec 23 2026) --------------------------------------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzz_ai_trained.js` | 150 | ---- Trained AI and seat styles (Dec 22 2026, designer: "Hard / Trained", "Domain / Culture") ----------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzz_ai_own_score.js` | 41 | ---- own Renown scoring (Dec 24 2026, designer's trial): RC.ALLIANCE_BONUS_RENOWN > 0 ------------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzz_ai_war_court.js` | 42 | ---- Declare War in Court, and War Weariness costing Renown (Dec 24 2026, designer's trial) ---------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzz_ai_planner.js` | 229 | ---- Planner AI (Dec 24 2026, designer: "start the ai") ---------------------------------------------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzz_ai_home_fight.js` | 38 | ---- A seat fights for its capital (Dec 25 2026, designer: "the ai prioritised taking its own capital back & nullifying threat right away") ---- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzz_ai_grudge.js` | 88 | ---- Grudges over what a player does to someone else (Dec 25 2026, designer) ------------------------------------------------ |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzz_ai_alike.js` | 60 | ---- Who works together: by what players do and to whom, not by culture (Dec 25 2026, designer) -------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzzz_ai_cities.js` | 50 | ---- City Founder (trial, Dec 25 2026): the first player to Control N Cities they Settled scores a Renown ---------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzzzz_ai_pillage.js` | 16 | ---- A running Pillage is held until it pays (Dec 25 2026) ---- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzzzzz_ai_endorsed.js` | 17 | ---- An extra action when an Envoy is Endorsed (Supreme Hierophant, trial RENOWN_PIETY_INDUSTRY, Dec 25 2026) ---- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js` | 25 | ---- Syndicate Hub and Outlaw Rookery (trial RENOWN_ROOKERY, Dec 26 2026) ---- |
| `CE\references\board\js\59zzzzzzzzzzzzzzzzzzzzzzzz_ai_reach_local.js` | 32 | ---- Reach only where the Holding is (RENOWN_REACH_LOCAL, Dec 26 2026) ---- |
| `CE\references\board\js\60_map.js` | 1747 | ---- Map view ---- |
| `CE\references\board\js\61_atlas.js` | 234 | ---- Atlas map style (Dec 15 2026; the default look from Dec 15 2026, designer - Pixel stays one click away) ---- |
| `CE\references\board\js\62_pixhex.js` | 65 | Pixel map style (designer, Dec 15 2026): Settlements drawn at 64 px that fill their hex, the same plan as the Atlas style |
| `CE\references\board\js\63_armyform.js` | 43 | ---- Armies one figure per Retinue (px64_troops.py pieces; designer, Dec 15 2026: "a dude per retinue so it gets bigger and |
| `CE\references\board\js\64_trace.js` | 71 | ===================== WHERE MOVES AND BATTLES HAPPENED, ON THE MAP (Dec 31 2026, designer) ===================== |
| `CE\references\board\js\65_force_act.js` | 180 | ---- a Force acts through a Prowess action (Dec 31 2026, designer) ----------------------------------------------------------------- |
| `CE\references\board\js\66_status.js` | 72 | ===================== STATUSES: SHOWN WHILE THEY LAST, AND HOW THEY GOT THERE (Dec 31 2026, designer) ===================== |
| `CE\references\board\js\67_hits.js` | 78 | ===================== WHAT WAS DONE TO YOU: A CARD IN THE MIDDLE OF THE MAP (Jan 1 2027, designer) ===================== |
| `CE\references\board\js\70_rules.js` | 1126 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 560 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\references\board\js\85_ux.js` | 110 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\references\board\js\86_welcome.js` | 113 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\references\board\js\87_newgame.js` | 46 | ===================== NEW GAME: the first screen of a game that hasn't started (publisher pass, Dec 24 2026) ===================== |
| `CE\references\board\js\89_ai_memo.js` | 33 | ---- AI speed: totals remembered while one decision is worked out (Dec 22 2026) -------------------------------------------------- |
| `CE\references\board\js\90_app.js` | 421 | ===================== UNDO / REDO ===================== |
| `CE\references\board\js\92_guide.js` | 160 | ===================== GUIDED FIRST GAME (Dec 24 2026, designer) ===================== |
| `CE\references\holding_editor\editor.html` | 358 | Holding editor |
| `CE\worldbuilding\book.json` | 2071 |  |
| `CE\worldbuilding\build_docx.js` | 149 | map image: RENOWN_MAP (set by build_all_CE.bat), else map7.png beside this |
| `CE\worldbuilding\draft.txt` | 220 |  |
| `CE\worldbuilding\gen_book_json.py` | 220 | gen_book_json.py |
| `CE\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `CE\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `CE\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `CE\worldbuilding\gen_lore_fill.py` | 525 | gen_lore_fill.py |
| `CE\worldbuilding\gen_pdf.py` | 424 | gen_pdf.py |
| `CE\worldbuilding\import_lore_fill.py` | 131 | import_lore_fill.py |
| `CE\worldbuilding\intro.txt` | 270 |  |
| `CE\worldbuilding\package-lock.json` | 205 |  |
| `CE\worldbuilding\package.json` | 6 |  |
| `CE\worldbuilding\renown_worldlore.py` | 3746 | renown_worldlore.py |
| `CE\worldbuilding\world.txt` | 1481 |  |
| `CE\worldbuilding\world_design.txt` | 2341 |  |
| `CE\worldbuilding\lore_fill\slots.json` | 3586 |  |
| `Combatv3\BATCH_STATUS.md` | 963 | v3 Batched Engine — Status |
| `Combatv3\ESCALATION_CAMPAIGN.md` | 260 | RENOWN — ESCALATION CAMPAIGN |
| `Combatv3\ESCALATION_master.md` | 211 | RENOWN — ESCALATION CAMPAIGN |
| `Combatv3\RULES.md` | 839 | Renown |
| `Combatv3\RULES_reorganized.md` | 636 | Renown |
| `Combatv3\RULES_reorganized_2.md` | 598 | Renown |
| `Combatv3\RULES_reorganized_5.md` | 633 | Renown |
| `Combatv3\RULES_reorganized_6.md` | 648 | Renown |
| `Combatv3\analysis.py` | 2108 | Analysis module for tournament results. |
| `Combatv3\batch_engine (2).py` | 1519 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `Combatv3\batch_engine.py` | 1549 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `Combatv3\build_all.bat` | 249 | build_all.bat - regenerate everything downstream of renown_data.py. |
| `Combatv3\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `Combatv3\build_compendium.py` | 368 | build_compendium.py — render the Compendium .docx from compendium_data.json, |
| `Combatv3\build_docs.py` | 74 | build_docs.py — fill {{TABLE:name}}, {{GLOSSARY}}, and {{DEF:term}} markers in an |
| `Combatv3\build_escalation.py` | 34 | build_escalation.py — fill {{TABLE:x}} markers in the authored Escalation |
| `Combatv3\build_escalation_campaign_pdf.py` | 462 | Build ESCALATION_CAMPAIGN.pdf. Portrait main doc + a merged LANDSCAPE two-player Domain Board page. |
| `Combatv3\build_talent_tree5.py` | 360 | build_talent_tree.py - pursuit tech tree as a series of SEPARATE flowcharts. |
| `Combatv3\build_wiki.py` | 1418 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `Combatv3\card_copies.py` | 69 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `Combatv3\card_sheet.py` | 669 | Renown — Specialization card sheet generator. |
| `Combatv3\combat_kernel.py` | 234 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `Combatv3\combat_morale.py` | 152 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `Combatv3\combat_primitives.py` | 149 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `Combatv3\combat_sheet.py` | 340 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `Combatv3\combine_docx.py` | 194 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `Combatv3\compendium_data.json` | 3353 |  |
| `Combatv3\docx_tables.py` | 403 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `Combatv3\domain_board.py` | 315 | domain_board.py - landscape Domain Standing Board. |
| `Combatv3\economy.py` | 161 | economy.py — per-turn gold model for Renown builds, derived from renown_data. |
| `Combatv3\equipment.csv` | 39 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `Combatv3\equipment_sheet.py` | 683 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `Combatv3\escalation_tables.py` | 60 | escalation_tables.py — generate the Escalation Campaign's data tables from |
| `Combatv3\export_csvs.py` | 73 | export_csvs.py — export renown_data.py to CSVs for spreadsheet VIEWING. |
| `Combatv3\faction_sheet.py` | 436 | Renown — Faction card sheet generator. |
| `Combatv3\factions_table.csv` | 42 | columns: Faction,Difficulty,Strength,Mechanic |
| `Combatv3\faq_export.py` | 425 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `Combatv3\gauntlet_run.bat` | 17 | Fixed-gauntlet power-level run — tests EVERY build vs a fixed panel (linear, fast). |
| `Combatv3\gauntlet_run.py` | 154 | Fixed-gauntlet power-level runner. |
| `Combatv3\gen_compendium.py` | 197 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `Combatv3\gen_escalation_nodes.py` | 45 | gen_escalation_nodes.py — regenerate nodes_escalation.csv from renown_data.NODES |
| `Combatv3\gen_nodes.py` | 14 | RETIRED — renown_data.py is now the hand-edited master for the node graph. |
| `Combatv3\generate_cards.bat` | 31 | Renown card generator — regenerates every deck from renown_data.py. |
| `Combatv3\generate_cards.py` | 90 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `Combatv3\generate_rules_truth.py` | 231 | generate_rules_truth.py — emits RULES_TRUTH.md, the single source of truth for Renown combat |
| `Combatv3\horde_mode.py` | 569 | Horde mode — multi-battle limit testing for armies. |
| `Combatv3\host_sheet.py` | 446 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `Combatv3\income_profile.py` | 117 | income_profile.py — classify a build's economy by SOURCE, tag its inflation |
| `Combatv3\infra_board.py` | 127 | infra_board.py - landscape Infrastructure Board. |
| `Combatv3\infra_strip.py` | 148 | infra_strip.py - infrastructure ownership grid. Names as column headers once |
| `Combatv3\layout.json` | 1403 |  |
| `Combatv3\layout_manifest.json` | 1403 |  |
| `Combatv3\loadouts.py` | 1782 | Loadout generator for the combat tournament. |
| `Combatv3\loadouts2.py` | 1283 | Loadout generator for the combat tournament. |
| `Combatv3\mapgen.py` | 795 | mapgen.py — procedural Renown map generator. |
| `Combatv3\md_to_docx.py` | 223 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `Combatv3\monument_viability.py` | 123 | monument_viability.py — for every Monument, test the two viability constraints: |
| `Combatv3\new 3.txt` | 91 |  |
| `Combatv3\nodes_escalation.csv` | 28 | columns: Name,Domain,Standing,Rank,Effect,Requires_All,Requires_Any,Extra_Req,Monument |
| `Combatv3\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `Combatv3\parity_harness.py` | 27 | parity_harness.py |
| `Combatv3\patch_pursuit_domains.py` | 57 | patch_pursuit_domains.py |
| `Combatv3\playstyle_reference.py` | 218 | playstyle_reference.py - one-page (landscape Letter) playstyle reference card. |
| `Combatv3\playstyles.py` | 784 | Playstyle module — playstyles drive tactic selection in combat. |
| `Combatv3\pursuit_review.html` | 122 | Renown Pursuit Review |
| `Combatv3\pursuit_review.py` | 196 | pursuit_review.py — generate a single self-contained HTML page for reviewing |
| `Combatv3\pursuit_tiles.py` | 267 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `Combatv3\reference_sheets.py` | 886 | Renown — Reference sheet generators. |
| `Combatv3\render_tree.py` | 249 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `Combatv3\render_trees.py` | 92 | Render the Escalation talent trees from nodes_escalation.csv to a |
| `Combatv3\render_trees_2x2.py` | 211 | render_trees_2x2.py — render the Escalation talent tree as FOUR per-domain |
| `Combatv3\renown_combat.py` | 562 | Renown combat simulator. |
| `Combatv3\renown_data.py` | 2574 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `Combatv3\renown_data_ce.py` | 2681 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `Combatv3\renown_faq.txt` | 372 |  |
| `Combatv3\retinue_gear_leaderboard.py` | 108 | ============================================================================ |
| `Combatv3\routes_DISCARDED.py` | 158 | routes.py - new-player route sheet. |
| `Combatv3\run_tournament.bat` | 39 | Renown tournament runner — edit the values below, then double-click or run from cmd. |
| `Combatv3\run_tournament.py` | 197 | Standalone Renown tournament runner. |
| `Combatv3\sensitivity_sweep.py` | 226 | Input x Output sensitivity sweep for Renown combat. |
| `Combatv3\settlement_mats.py` | 290 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `Combatv3\spec_tree_sheet.py` | 1160 | Renown — Specialization Tree renderer. |
| `Combatv3\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `Combatv3\tactic_eval.py` | 159 | Tactic matrix evaluator — per-statline 6x6 (Fall Back excluded). |
| `Combatv3\tactic_init_threshold.py` | 156 | Threshold-conditioned tactic eval — where the gear->init coupling ACTUALLY decides games. |
| `Combatv3\tactic_pruning.py` | 147 | Tactic-pruning eval (marginal-edge version) — does EQUIPMENT shape which tactics are worth picking? |
| `Combatv3\tactic_sheet.py` | 443 | Renown — Tactic card sheet generator (v3). |
| `Combatv3\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `Combatv3\tournament_vec.py` | 359 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `Combatv3\two_monument_builds.py` | 118 | two_monument_builds.py — for the monument cap of 2, generate every viable |
| `Combatv3\vectorized_combat.py` | 1831 | Vectorized matchup runner. |
| `Combatv3\verify_engine.py` | 253 | verify_engine.py — golden-case tests for the Escalation combat engine. |
| `Combatv3\verify_loadouts.py` | 228 | Local verification: does the optimized loadouts.py produce a pool IDENTICAL to the |
| `Combatv3\verify_step1.py` | 31 | Step-1 gate: run on YOUR machine with numba ON, after wiping the cache. |
| `Combatv3\verify_step2.py` | 33 | Step-2 gate: run on YOUR machine with numba ON, cache wiped. |
| `Combatv3\wiki_markers.py` | 211 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `Combatv3\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `Combatv3\ask-the-bot\equipment_table.csv` | 37 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `Combatv3\ask-the-bot\factions_table.csv` | 42 | columns: Faction,Difficulty,Strength,Mechanic |
| `Combatv3\ask-the-bot\faq_export.py` | 350 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `Combatv3\ask-the-bot\renown_faq.txt` | 465 |  |
| `Combatv3\mapgen\build_board.py` | 294 | build_board.py - print-and-tape Renown board from a procedural map. |
| `Combatv3\mapgen\hexgen.py` | 281 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `Combatv3\worldbuilding\New Text Document.txt` | 1 |  |
| `Combatv3\worldbuilding\book.json` | 1805 |  |
| `Combatv3\worldbuilding\build_docx.js` | 142 | ---- title |
| `Combatv3\worldbuilding\coastline.py` | 54 | coastline.py - metaball landmass outline. Sum of a few offset circular fields; |
| `Combatv3\worldbuilding\cultures.txt` | 791 |  |
| `Combatv3\worldbuilding\draft.txt` | 220 |  |
| `Combatv3\worldbuilding\gen_book_json.py` | 214 | gen_book_json.py |
| `Combatv3\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `Combatv3\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `Combatv3\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `Combatv3\worldbuilding\gen_pdf.py` | 416 | gen_pdf.py |
| `Combatv3\worldbuilding\intro.txt` | 306 |  |
| `Combatv3\worldbuilding\renown_worldlore - Copy.py` | 1470 | renown_worldlore.py |
| `Combatv3\worldbuilding\renown_worldlore.md` | 266 | Renown — World Lore Framework |
| `Combatv3\worldbuilding\renown_worldlore.py` | 3364 | renown_worldlore.py |
| `Combatv3\worldbuilding\world.py` | 58 | world.py - fixed macro-geography of the setting. |
| `Combatv3\worldbuilding\world.txt` | 1517 |  |
| `Combatv3\worldbuilding\world_design.txt` | 2377 |  |
| `Combatv3\worldbuilding\world_map.py` | 74 | world_map.py - schematic map with organic (radial-fBm) coastlines. |
| `generators\equipment.csv` | 38 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,Strike,Endurance,Morale,Pursuit Unlock,Note |
| `generators\factions.csv` | 42 | columns: Inspiration,AI Name,Feel,Difficulty,Strength,Mechanic,Pair,Complement |
| `generators\infrastructure.csv` | 18 | columns: Name,Category,Upkeep,Upkeep Frequency,Empire Bonus,Tier,Build Time,Requirement |
| `generators\spec_tree_sheet.py` | 1159 | Renown — Specialization Tree renderer. |
| `generators\spec_trees.csv` | 269 | columns: tree,pathology,node,parents,tier,domain,type |
| `generators\specs.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `generators\specs_escalation.csv` | 39 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `generators\update_compendium.py` | 535 | update_compendium.py — drives Compendium.docx from the canonical CSVs. |

## 3. Data index — `CE\renown_data_d10.py`

Copied to `CE/renown_data.py` by the build (DIE=d10); every script imports `renown_data`.

| Name | Line | Type | Size / value |
|---|---|---|---|
| `SIMPLE` | 12 | bool | True |
| `PHASE_REFORM` | 15 | bool | True |
| `CLAIM_TERMS` | 22 | bool | True |
| `COMPANY_TERMS` | 27 | bool | True |
| `HERITAGES` | 31 | bool | False |
| `WAR_RULES` | 37 | bool | True |
| `SHORT_GAME` | 49 | bool | True |
| `SHORT_GAME_YEARS` | 50 | bool | True |
| `DECLINE_FROM_COLLAPSE` | 51 | bool | True |
| `END_AFTER_ZENITH` | 56 | bool | False |
| `DECLINE` | 57 | bool | True |
| `ERA_REWORK` | 62 | bool | False |
| `VERSION` | 65 | str | '0.5.1.11' |
| `DRAFT_NOTE` | 68 | str | 'Alpha draft: work in progress, subject  |
| `BLUNDER_THR` | 101 | int | 10 |
| `DICE_PROVENANCE` | 102 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `INSOLVENCY_WIPES_DEBT` | 105 | bool | True |
| `CONQUEST_DOUBT` | 106 | int | 5 |
| `CONQUEST_ATTACKER_DOUBT` | 107 | int | 5 |
| `CONVERT_DOUBT` | 108 | int | 5 |
| `SACK_EXTORT_PER_TIER` | 109 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 110 | NoneType |  |
| `INTERCEPT_EXTORT_PER_CRAFT` | 111 | int | 0 |
| `WEALTH_EDICT_GOLD` | 112 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 119 | int | 34 |
| `GRAND_AUCTION_MIN` | 120 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 121 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 122 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 123 | dict | 5 |
| `MUSTER_RANGE` | 131 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 132 | bool | False |
| `MARCH_MULTIPLIER` | 133 | int | 2 |
| `PO_MIN` | 134 | int | -10 |
| `PO_MAX` | 135 | int | 10 |
| `UPRISING_COOLDOWN` | 136 | int | 4 |
| `INITIATIVE_MIN` | 137 | int | 0 |
| `INITIATIVE_MAX` | 138 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 139 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 140 | bool | True |
| `INIT_FLOOR` | 141 | bool | False |
| `STANDING_THRESHOLDS` | 142 | dict | 4 |
| `STANDING_RANK` | 151 | dict | 4 |
| `BANDIT_OPTIONS` | 157 | dict | 7 |
| `UPRISING_NAME` | 167 | str | 'Uprising' |
| `INFRA_ON` | 169 | bool | True |
| `INFRA_GARRISONS` | 171 | bool | True |
| `GARRISON_GROWS` | 172 | bool | True |
| `ONE_RETINUE` | 173 | bool | False |
| `MUSTER_FULL` | 174 | bool | False |
| `EQUIP_PHASE` | 175 | bool | False |
| `STEADY` | 185 | str | 'Steady' |
| `UNWIELDY` | 186 | str | 'Unwieldy' |
| `TWO_H` | 187 | str | '2H' |
| `DEADLY` | 188 | str | 'Deadly' |
| `SHATTER_ARMOR` | 189 | str | 'Deadly' |
| `UNSTOPPABLE` | 190 | str | 'Unstoppable' |
| `CLEAVE` | 191 | str | 'Cleave' |
| `POISON` | 192 | str | 'Poison' |
| `NIMBLE` | 193 | str | 'Nimble' |
| `DRILLED` | 194 | str | 'Drilled' |
| `DESTROY_SHIELD` | 195 | str | 'Destroy Shield' |
| `BLUNDER` | 196 | str | 'Blunder' |
| `ONE_SHOT` | 197 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 198 | str | 'Second Volley' |
| `DEFLECT` | 199 | str | 'Deflect' |
| `IMMUNE_PANIC` | 200 | str | 'Immune Panic' |
| `UNBREAKABLE` | 201 | str | 'Unbreakable' |
| `PARRY` | 202 | str | 'Parry' |
| `RIPOSTE` | 203 | str | 'Riposte' |
| `UNBALANCED` | 204 | str | 'Unbalanced' |
| `CRUDE` | 206 | str | 'Unbalanced' |
| `NO_PARRY` | 207 | str | 'Unbalanced' |
| `RECOVER` | 208 | str | 'Recover' |
| `SERRATED` | 209 | str | 'Serrated' |
| `SERRATED_MOD` | 210 | int | 2 |
| `ENDURING` | 211 | str | 'Enduring' |
| `STRAIN` | 212 | str | 'Strained' |
| `MINUS_1_TBH` | 213 | str | 'Shielded' |
| `PONDEROUS` | 214 | str | 'Ponderous' |
| `PROOF` | 215 | bool | False |
| `GUSSETED` | 217 | str | 'Gusseted' |
| `PLANISHING` | 219 | str | 'Gusseted' |
| `SHIELD_WALL` | 220 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 221 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 222 | str | 'Advanced Ranger' |
| `RANGER` | 223 | str | 'Ranger' |
| `FIRST_CHARGE` | 224 | str | 'First Charge' |
| `CHARGE_TACTIC` | 225 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 226 | int | -1 |
| `FIRST_CHARGE_PARRY` | 227 | int | 1 |
| `WEDGE` | 228 | str | 'Cavalry Charge' |
| `HARDENED` | 230 | str | 'Hardened' |
| `ARTICULATED` | 232 | str | 'Articulated' |
| `ARTICULATED_SAVE` | 233 | int | 8 |
| `FLUTED` | 234 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 235 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 238 | str | 'Ranged' |
| `BRACED` | 239 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 240 | dict | 1 |
| `FATIGUE_TOKEN` | 244 | str | 'Fatigue Token' |
| `CRUSADER` | 245 | str | 'Righteous Fervour' |
| `EXPOSED` | 248 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 249 | str | 'Cunning' |
| `PREPARED` | 254 | str | 'Prepared' |
| `BOLSTERED` | 257 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 260 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 263 | int | -4 |
| `CONDEMNED_INFLUENCE` | 268 | int | -4 |
| `IMMUNE` | 270 | str | 'Immune' |
| `immune` | 271 | function |  |
| `NEGATE` | 276 | str | 'Negate' |
| `negate` | 277 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 283 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 284 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 285 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 286 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 287 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 288 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 289 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 290 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 292 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 294 | str | 'Negate Gusseted' |
| `NEGATE_TEMPERED` | 295 | str | 'Negate Gusseted' |
| `NEGATE_RIPOSTE` | 296 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 297 | str | 'Negate Shielded' |
| `HOOK` | 298 | str | 'Hook' |
| `HOOK_1` | 299 | str | 'Hook 1' |
| `HOOK_2` | 300 | str | 'Hook 2' |
| `HOOK_3` | 301 | str | 'Hook 3' |
| `PHALANX` | 302 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 303 | str | 'Immune Hook' |
| `SHIELDED_2` | 304 | str | 'Shielded 2' |
| `SHIELDED_3` | 305 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 306 | str | '-1 to Parry' |
| `HALFSWORD` | 307 | str | 'Halfsword' |
| `DUAL_WIELD` | 308 | str | 'Dual Wield' |
| `FLORENTINE` | 309 | str | 'Florentine' |
| `PIVOTAL` | 310 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 313 | int | 5 |
| `MORALE_GLOSSARY` | 336 | dict | 4 |
| `ARMY_MAX_RETINUES` | 366 | int | 25 |
| `FRONT_LINE_MAX` | 369 | int | 10 |
| `RESERVE_MAX` | 370 | int | 5 |
| `MORALE_DICE_MAX` | 371 | int | 5 |
| `ENDURANCE_REGAIN` | 372 | int | 1 |
| `NEW_MONUMENTS` | 385 | bool | True |
| `REACH_LOCAL` | 391 | bool | True |
| `BORDERS` | 395 | bool | False |
| `SETTLE_WHERE` | 396 | str | 'in your Reach or in the Presence of one |
| `NEW_MONUMENT_NODES` | 398 | tuple | 15 |
| `SHORT_PATHS` | 399 | bool | False |
| `SIMPLE_GEAR` | 400 | bool | False |
| `NEW_ECON` | 405 | bool | False |
| `TIER_GEAR` | 410 | bool | False |
| `FLORENTINE_PARRY` | 413 | int | 9 |
| `SIMPLE_GEAR_BASE` | 416 | dict | 5 |
| `SIMPLE_GEAR_NAMES` | 424 | dict | 23 |
| `RETINUES` | 435 | dict | 5 |
| `WEAPONS` | 443 | dict | 23 |
| `WEAPON_2H_PROFILES` | 477 | dict | 2 |
| `CAVALRY_WEAPONS` | 478 | tuple | 2 |
| `RANGED_WEAPON` | 479 | list | 3 |
| `RANGED` | 480 | dict | 6 |
| `SHIELDS` | 490 | dict | 6 |
| `ARMORS` | 499 | dict | 6 |
| `TIER_GEAR_WEAPONS` | 511 | dict | 11 |
| `TIER_GEAR_RANGED` | 527 | dict | 5 |
| `TIER_GEAR_SHIELDS` | 535 | dict | 3 |
| `TIER_GEAR_ARMORS` | 540 | dict | 6 |
| `TIER_GEAR_RETINUES` | 548 | dict | 1 |
| `TIERS` | 552 | list | 5 |
| `TIER_UNLOCK` | 553 | dict | 5 |
| `STANDING_EFFECTS` | 564 | dict | 4 |
| `TACTIC_PAIRS` | 589 | dict | 28 |
| `TACTIC_MATRIX` | 639 | dict | 49 |
| `TACTICS` | 641 | list | 7 |
| `TACTIC_NOTES` | 646 | dict | 6 |
| `BATTLE_NARRATION` | 659 | dict | 19 |
| `CULTURE_SELF_MADE` | 707 | str | 'Self-made' |
| `CULTURES` | 709 | dict | 15 |
| `SHORT_PATH_MONUMENTS` | 872 | dict | 15 |
| `TIER_GEAR_MONUMENTS` | 889 | dict | 2 |
| `NEW_MONUMENT_CULTURES` | 894 | dict | 6 |
| `NODES` | 915 | dict | 167 |
| `SHORT_PATH_CUTS` | 2091 | tuple | 20 |
| `SHORT_PATH_NODES` | 2092 | dict | 77 |
| `NEW_ECON_NODES` | 2173 | dict | 15 |
| `TIER_GEAR_CUTS` | 2191 | tuple | 4 |
| `TIER_GEAR_NODES` | 2192 | dict | 28 |
| `TIER_GEAR_SHIELD_FALLBACK` | 2222 | dict | 1 |
| `TIER_GEAR_WORTH` | 2223 | dict | 27 |
| `DEPRECATED_NODES` | 2253 | dict | 5 |
| `HOLDING_GROUPS` | 2264 | dict | 9 |
| `SCOPES` | 2281 | tuple | 3 |
| `SCOPE_BY_TYPE` | 2282 | dict | 2 |
| `SCOPE_SETTLEMENT` | 2286 | str | 'Roots and Apiary' |
| `LINE_LABELS` | 2288 | dict | 32 |
| `lines_of` | 2323 | function |  |
| `REQ_KEY` | 2329 | str | 'infrastructure_req' |
| `REQ_LABEL` | 2330 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 2332 | list | 10 |
| `CHAIN_TERM` | 2334 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 2338 | str | 'Upkeep' |
| `SUPPLY_TERM` | 2339 | str | 'Supply' |
| `PURSUIT_TERM` | 2341 | tuple | 2 |
| `node_parents` | 2343 | function |  |
| `get_data` | 2351 | function |  |
| `MONUMENT_SUMMARY` | 2360 | dict | 33 |
| `MONUMENT_TRACK_OBJECTIVE` | 2421 | dict | 36 |
| `WONDER_SUMMARY` | 2473 | dict | 4 |
| `efficient_graph` | 2485 | function |  |
| `EFFICIENT_MULTI` | 2495 | dict | 158 |
| `EFFICIENT` | 2496 | dict | 158 |
| `HOLDING_KEYWORDS` | 2501 | dict | 4 |
| `INFRA_PER_SETTLEMENT` | 2522 | bool | True |
| `INFRASTRUCTURE` | 2523 | dict | 20 |
| `INFRASTRUCTURE_CUT` | 2648 | dict | 0 |
| `WONDERS` | 2653 | dict | 4 |
| `INFRASTRUCTURE_RETIRED` | 2655 | dict | 2 |
| `INFRA_TIERS` | 2661 | list | 5 |
| `HAMLET_RANGE` | 2670 | int | 2 |
| `SETTLEMENTS` | 2675 | dict | 5 |
| `TAX_PER_REACH` | 2691 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2692 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2694 | int | 0 |
| `SETTLEMENT_REACH_RULE` | 2696 | str | "For each Ward its tier has, a Settlemen |
| `REACH_WARDS` | 2701 | bool | True |
| `CAPITAL_EXTRA_REACH` | 2702 | int | 3 |
| `SETTLEMENT_REACH_VALUES` | 2703 | str | "A Settlement's Reach equals its Wards.  |
| `PRESENCE_RANGE` | 2718 | int | 1 |
| `WARD_MODEL` | 2722 | str | 'range1' |
| `WARD_RULES` | 2723 | dict | 2 |
| `WARD_RULE` | 2731 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2735 | int | 0 |
| `ERAS` | 2740 | dict | 5 |
| `YEAR_TRACK` | 2768 | bool | True |
| `SEASONS_PER_YEAR` | 2769 | int | 4 |
| `ARMY_COST_PER_ERA` | 2776 | int | 2500 |
| `PO_BANDS` | 2800 | dict | 11 |
| `po_scale` | 2819 | function |  |
| `po_value` | 2826 | function |  |
| `po_effect` | 2831 | function |  |
| `PUBLIC_ORDER` | 2838 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2839 | dict | 5 |
| `PO_MODIFIERS` | 2845 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2865 | dict | 1 |
| `CUNNING_INFLUENCE` | 2871 | bool | True |
| `REACH_WARDS_HOLDINGS` | 2874 | dict | 4 |
| `DOMAIN_BOARD` | 2902 | dict | 6 |
| `TALLY_SUPPORT` | 2931 | bool | False |
| `WORKS_PHASE_ACTIONS` | 2937 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2938 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2939 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2942 | bool | False |
| `SEASONS` | 2953 | dict | 4 |
| `TRADE_BORDER` | 2962 | bool | False |
| `TRADE_RULES` | 2963 | dict | 6 |
| `TIMERS` | 2972 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2987 | int | 4 |
| `SETTLE_MIN_RANGE` | 2988 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2989 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2990 | int | 4 |
| `TERRAIN` | 2992 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 3013 | dict | 6 |
| `TACTICAL_TERRAIN` | 3025 | dict | 7 |
| `TACTICAL_GLOBAL` | 3041 | list | 1 |
| `COUNCIL_DOMAIN` | 3050 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 3051 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 3058 | dict | 4 |
| `SEASON_EXTRA` | 3065 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 3067 | int | 1 |
| `VOTE_BY_DOMAIN` | 3070 | bool | True |
| `ENVOY_PHASE_SPRING` | 3071 | NoneType |  |
| `COURT_SESSIONS` | 3074 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 3081 | str | 'Redouble' |
| `ACTION_REMINDERS` | 3084 | dict | 23 |
| `ENDORSED_REMINDERS` | 3109 | dict | 4 |
| `CONDEMNED_REMINDERS` | 3115 | dict | 4 |
| `FORUM_DOMAIN` | 3121 | NoneType |  |
| `FORUM_ACTIONS` | 3122 | int | 1 |
| `PHASES` | 3123 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 3124 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 3128 | tuple | 2 |
| `STARTING_TREASURY` | 3129 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 3136 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 3137 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 3139 | bool | True |
| `SETUP_CAPITAL_PICKS` | 3140 | int | 1 |
| `SETUP_HAMLET_PICKS` | 3141 | int | 1 |
| `SETUP_PICK_TYPES` | 3142 | tuple | 1 |
| `SETUP_PICK_NOT` | 3143 | str | 'Animal Husbandry, Courtyard, Inn or Moo |
| `SETUP_HAMLET_STARTER` | 3144 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 3145 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 3146 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 3150 | int | 0 |
| `HAMLET_REPEATABLE` | 3152 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 3153 | str | 'Common Land' |
| `HAMLET_ONLY` | 3155 | tuple | 2 |
| `HAMLET_ONLY_TEXT` | 3156 | str | 'Arable Land and Manor House' |
| `AGES` | 3162 | dict | 5 |
| `AGE_YEAR_SEASON` | 3169 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 3172 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 3173 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 3174 | int | 4 |
| `BOARD_SIZES` | 3177 | dict | 7 |
| `BOARD_SHAPES` | 3182 | dict | 2 |
| `MAP_SHAPES` | 3183 | bool | False |
| `RENOWN_MAX` | 3187 | int | 40 |
| `RENOWN_PER_TURN` | 3188 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 3189 | int | 1 |
| `DOMAIN_MAX` | 3194 | int | 24 |
| `BUILD_TIMERS` | 3203 | dict | 11 |
| `HOLDING_UPKEEP` | 3219 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3220 | int | 0 |
| `HOLDING_TIER_COST` | 3222 | dict | 4 |
| `HOLDING_COST_STEP` | 3234 | int | 1000 |
| `HOLDING_BUILD_COST` | 3235 | dict | 4 |
| `BUILD_TIMER_GOLD` | 3236 | int | 1000 |
| `INFRA_TIER_COST` | 3239 | dict | 5 |
| `HOLDING_BUILD_RULE` | 3241 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 3244 | function |  |
| `holding_step` | 3251 | function |  |
| `holding_cost` | 3257 | function |  |
| `holding_build_time` | 3264 | function |  |
| `holding_build_cost` | 3267 | function |  |
| `HOLDING_COST_TEXT` | 3274 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 3275 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 3292 | dict | 3 |
| `UPKEEP_TRACKS` | 3302 | dict | 3 |
| `pursuit_upkeep` | 3309 | function |  |
| `ARMY_UPKEEP_NOTE` | 3320 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 3339 | dict | 13 |
| `BANDIT_CAMP_START` | 3379 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3380 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3382 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3383 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3385 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3395 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 3399 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3412 | int | 1 |
| `BANDIT_ERA_STANDING` | 3413 | dict | 5 |
| `BANDITS` | 3414 | dict | 5 |
| `WILD_OUTLAW` | 3430 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3442 | bool | False |
| `WILD_ZONES_FILL` | 3443 | bool | False |
| `WILD_ZONES_FORMULA` | 3444 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3445 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3446 | str | ', at most 1' |
| `wild_outlaw_count` | 3447 | function |  |
| `BANDIT_CAMP_REACH` | 3454 | str | 'province' |
| `BANDIT_BEHAVIOR` | 3460 | dict | 8 |
| `BANDIT_FACES` | 3473 | int | 10 |
| `BANDIT_CUNNING_MIN` | 3474 | int | 10 |
| `die_table_ranges` | 3477 | function |  |
| `die_table_rows` | 3485 | function |  |
| `die_table_text` | 3493 | function |  |
| `die_table_lookup` | 3501 | function |  |
| `die_table_verify` | 3508 | function |  |
| `die_table_weights` | 3527 | function |  |
| `BANDIT_CUNNING_TABLE` | 3537 | dict | 4 |
| `bandit_cunning_ranges` | 3544 | function |  |
| `bandit_cunning_rows` | 3545 | function |  |
| `bandit_cunning_lookup` | 3546 | function |  |
| `bandit_cunning_text` | 3548 | function |  |
| `BANDIT_TACTIC_TABLE` | 3555 | dict | 6 |
| `BANDIT_TACTICS` | 3563 | list | 6 |
| `bandit_tactic_ranges` | 3565 | function |  |
| `bandit_tactic_rows` | 3566 | function |  |
| `bandit_tactic_lookup` | 3567 | function |  |
| `verify_bandit_tables` | 3570 | function |  |
| `VASSAL_EXCHANGE_CAP` | 3598 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3599 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3600 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3603 | bool | True |
| `SIEGE_BOTH` | 3607 | bool | True |
| `SIEGE_JOIN` | 3611 | bool | True |
| `SIEGE_NO_MUSTER` | 3614 | bool | False |
| `VASSAL_ARMIES_COUNT` | 3615 | bool | False |
| `INFLUENCE_GAIN` | 3622 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3637 | dict | 4 |
| `CUNNING_EXTORT` | 3651 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 3652 | int | 5000 |
| `SACK_CAPITAL_FLOOR` | 3653 | str | 'Town' |
| `CUNNING_DOUBT` | 3654 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3657 | int | 4000 |
| `ENVOY_OUTCOMES` | 3658 | dict | 5 |
| `ACTION_COMMON_NOTE` | 3687 | dict | 1 |
| `ACTIONS` | 3691 | dict | 26 |
| `DEPRECATED_ACTIONS` | 3931 | dict | 2 |
| `TREATIES` | 3936 | dict | 4 |
| `DEPRECATED_TREATIES` | 3943 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3948 | int | 1 |
| `ALLY_NO_OPPOSE` | 3949 | bool | False |
| `WAR_IN_COURT` | 3957 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3958 | int | 1 |
| `WAR_WEARINESS_MIN` | 3959 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3960 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3961 | bool | False |
| `VASSAL_SHARES_WIN` | 3962 | bool | False |
| `VASSALS_FREED` | 3963 | bool | True |
| `VASSALS_FREED_WEARY` | 3964 | bool | False |
| `SPOILS_MODIFIED` | 3965 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3966 | dict | 6 |
| `ALLIANCE_RULES` | 3968 | list | 7 |
| `EDICT_STREAK_TURNS` | 3985 | int | 5 |
| `DURESS_SOURCES` | 3988 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3990 | int | 40 |
| `GAME_YEARS` | 3991 | int | 10 |
| `DECLINE_ERA` | 3998 | str | 'Collapse' |
| `DECLINE_RENOWN` | 3999 | int | 33 |
| `DECLINE_YEAR` | 4000 | int | 9 |
| `DECLINE_TABLE` | 4001 | dict | 10 |
| `DECLINE_START` | 4014 | int | 1 |
| `EDICT_UNIQUE` | 4017 | bool | True |
| `EDICT_UNIQUE_RULE` | 4022 | str | "If two or more players complete the sam |
| `MASTERMIND_TOKENS` | 4040 | int | 10 |
| `RENOWN_NAMES` | 4043 | dict | 8 |
| `renown_name` | 4053 | function |  |
| `EDICTS` | 4054 | dict | 11 |
| `COSTS` | 4078 | dict | 13 |
| `CITADEL_ALL` | 4100 | bool | True |
| `SIEGE_WARDS` | 4103 | bool | True |
| `SIEGE_CALCULUS` | 4104 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 4115 | dict | 2 |
| `FACTIONS` | 4128 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4869 | dict | 3 |
| `NAME_DISPLAY` | 4884 | dict | 198 |
| `TIER_DISPLAY` | 4958 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4964 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4971 | str | 'Authority' |
| `display_score` | 4981 | function |  |
| `ALIASES` | 5022 | dict | 201 |
| `EFFECT_SHORT` | 5026 | dict | 12 |
| `display` | 5049 | function |  |
| `display_tags` | 5054 | function |  |
| `display_tier` | 5071 | function |  |
| `commas` | 5086 | function |  |
| `display_text` | 5092 | function |  |
| `TIMING_LABELS` | 5127 | dict | 6 |
| `LEADIN_RE` | 5136 | Pattern |  |
| `leadin_split` | 5139 | function |  |
| `leadin_wrap` | 5155 | function |  |
| `display_list` | 5160 | function |  |
| `display_md` | 5170 | function |  |
| `display_html` | 5177 | function |  |
| `display_obj` | 5189 | function |  |
| `undisplay` | 5202 | function |  |
| `verify_aliases` | 5211 | function |  |
| `GLOSSARY` | 5265 | dict | 209 |
| `PO_GLOSS_TERMS` | 5469 | list | 19 |
| `GLOSSARY_POINTERS` | 5493 | dict | 6 |
| `HOVER_NOLINK` | 5496 | list | 1 |
| `expand_immune_lists` | 5530 | function |  |
| `expand_unlock_lists` | 5539 | function |  |
| `GLOSSARY_CATEGORIES` | 5622 | list | 19 |
| `WIKI_NOLINK` | 5655 | list | 5 |
| `GLOSSARY_SEE` | 5664 | dict | 107 |
| `AI_DOMAIN_POINTS` | 5718 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 5720 | list | 8 |
| `AI_FAITH_AVOID` | 5731 | list | 5 |
| `AI_STYLE` | 5754 | dict | 3 |
| `AI_ARCHETYPE` | 5780 | dict | 8 |
| `AI_PO_GOLD` | 5794 | int | 800 |
| `AI_MUSTER` | 5796 | dict | 3 |
| `AI_DIPLOMACY` | 5798 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5811 | dict | 24 |
| `AI_TEMPERAMENT` | 5904 | dict | 15 |
| `AI_GRUDGE_ON` | 6246 | bool | False |
| `AI_GRUDGE_ALIKE` | 6250 | bool | False |
| `AI_GRUDGE` | 6251 | dict | 15 |
| `ESCALATION_STRUGGLE` | 6322 | list | 3 |
| `ESCALATION` | 6327 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 6371 | float | 0.5 |
| `holding_combat_tags` | 6388 | function |  |
| `PACKAGE_RANGED` | 6563 | dict | 5 |
| `PACKAGE_WORTH` | 6564 | dict | 3 |
| `PACKAGE_PAIR` | 6565 | dict | 1 |
| `package_spec` | 6568 | function |  |
| `package_kits` | 6590 | function |  |
| `SIMPLE_AP_CAP` | 6619 | int | -10 |
| `SIMPLE_PARRY_BASE` | 6620 | int | 8 |
| `simple_gear_spec` | 6621 | function |  |
| `simple_gear_kit` | 6650 | function |  |
| `simple_gear_names` | 6671 | function |  |
| `package_ranged_name` | 6675 | function |  |
| `simple_gear_register` | 6682 | function |  |
| `holding_upkeep` | 6698 | function |  |
| `holding_domain` | 6711 | function |  |
| `HOLDING_SIM` | 6730 | dict | 167 |
| `AI_TRAINED` | 6744 | dict | 1 |
| `AI_PROFILES` | 6755 | dict | 15 |
| `FACTION_NAMES` | 6777 | dict | 58 |
| `FACTION_TERM` | 6785 | tuple | 2 |
| `faction_body` | 6791 | function |  |
| `PREPARED_ON` | 6858 | bool | True |
| `gear_sources` | 6896 | function |  |
| `package_rows` | 6912 | function |  |
| `CLAIM_DISPLAY` | 6926 | dict | 49 |
| `COMPANY_DISPLAY` | 6982 | dict | 10 |
| `PLAYER_COUNT_TEXT` | 6996 | str | '3–7' |
| `SETUP_STEP_PLAYERS` | 6997 | int | 6 |
| `SETUP_STEP_FIRST` | 6998 | int | 7 |
| `PLAYER_PIECES` | 7001 | str | 'a player mat, your five Edict cards, a  |
| `COMPONENTS` | 7002 | list | 3 |
| `HOLDINGS_INTRO` | 7007 | str | 'Each Holding is listed once. Holdings t |
| `RULE_EXAMPLES` | 7063 | dict | 5 |
| `ACTION_STEPS` | 7067 | dict | 4 |
| `ARCHETYPE_DISPLAY` | 7102 | dict | 8 |
| `archetype_text` | 7104 | function |  |
| `TURN_CUES` | 7111 | dict | 4 |
| `SKIRMISH_CUES` | 7146 | dict | 8 |
| `RENOWN_REMINDERS` | 7156 | dict | 10 |

### `CE\renown_data_boardgame.py` (the board game version, RENOWN_GAME=boardgame)

| Name | Line | Type | Size / value |
|---|---|---|---|
| `SIMPLE` | 7 | bool | True |
| `ERA_REWORK` | 8 | bool | True |
| `SHORT_PATHS` | 9 | bool | True |
| `NEW_ECON` | 10 | bool | True |
| `TIER_GEAR` | 11 | bool | True |
| `SIMPLE_GEAR` | 12 | bool | False |
| `SHORT_GAME` | 13 | bool | True |
| `SHORT_GAME_YEARS` | 13 | bool | True |
| `INFRA_ON` | 14 | bool | False |
| `PHASE_REFORM` | 19 | bool | True |
| `BORDERS` | 29 | bool | False |
| `SETTLE_WHERE` | 30 | str | 'in your Reach or in the Presence of one |
| `GOLD_CUTS` | 35 | bool | True |
| `PILLAGE_SUMMER` | 36 | bool | True |
| `SIEGE_SUMMER` | 38 | bool | True |
| `HOLDINGS_DEC25` | 42 | bool | True |
| `PAPAL_LINE` | 43 | bool | True |
| `PAPAL_WALLS` | 44 | bool | True |
| `PIETY_INDUSTRY` | 46 | bool | True |
| `ARCHLAVRA` | 48 | bool | True |
| `SEMINARY` | 51 | bool | True |
| `ROOKERY` | 54 | bool | True |
| `CLAIM_TERMS` | 55 | bool | True |
| `COMPANY_TERMS` | 60 | bool | True |
| `HERITAGES` | 64 | bool | False |
| `DECLINE_FROM_COLLAPSE` | 65 | bool | True |
| `END_AFTER_ZENITH` | 68 | bool | True |
| `DECLINE` | 69 | bool | False |
| `VERSION` | 72 | str | '0.5.1.11' |
| `DRAFT_NOTE` | 75 | str | 'Alpha draft: work in progress, subject  |
| `BLUNDER_THR` | 108 | int | 10 |
| `DICE_PROVENANCE` | 109 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `INSOLVENCY_WIPES_DEBT` | 112 | bool | False |
| `CONQUEST_DOUBT` | 113 | int | 5 |
| `CONQUEST_ATTACKER_DOUBT` | 114 | int | 5 |
| `CONVERT_DOUBT` | 115 | int | 5 |
| `SACK_EXTORT_PER_TIER` | 116 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 117 | NoneType |  |
| `INTERCEPT_EXTORT_PER_CRAFT` | 118 | int | 0 |
| `WEALTH_EDICT_GOLD` | 119 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 126 | int | 34 |
| `GRAND_AUCTION_MIN` | 127 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 128 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 129 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 130 | dict | 5 |
| `MUSTER_RANGE` | 138 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 139 | bool | False |
| `MARCH_MULTIPLIER` | 140 | int | 2 |
| `PO_MIN` | 141 | int | -10 |
| `PO_MAX` | 142 | int | 10 |
| `UPRISING_COOLDOWN` | 143 | int | 4 |
| `INITIATIVE_MIN` | 144 | int | 0 |
| `INITIATIVE_MAX` | 145 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 146 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 147 | bool | True |
| `INIT_FLOOR` | 148 | bool | False |
| `STANDING_THRESHOLDS` | 149 | dict | 4 |
| `STANDING_RANK` | 158 | dict | 4 |
| `BANDIT_OPTIONS` | 164 | dict | 7 |
| `UPRISING_NAME` | 174 | str | 'Insurrection' |
| `INFRA_GARRISONS` | 175 | bool | True |
| `GARRISON_GROWS` | 176 | bool | True |
| `MUSTER_FULL` | 177 | bool | True |
| `EQUIP_PHASE` | 178 | bool | True |
| `ONE_RETINUE` | 179 | bool | True |
| `STEADY` | 189 | str | 'Steady' |
| `UNWIELDY` | 190 | str | 'Unwieldy' |
| `TWO_H` | 191 | str | '2H' |
| `DEADLY` | 192 | str | 'Deadly' |
| `SHATTER_ARMOR` | 193 | str | 'Deadly' |
| `UNSTOPPABLE` | 194 | str | 'Unstoppable' |
| `CLEAVE` | 195 | str | 'Cleave' |
| `POISON` | 196 | str | 'Poison' |
| `NIMBLE` | 197 | str | 'Nimble' |
| `DRILLED` | 198 | str | 'Drilled' |
| `DESTROY_SHIELD` | 199 | str | 'Destroy Shield' |
| `BLUNDER` | 200 | str | 'Blunder' |
| `ONE_SHOT` | 201 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 202 | str | 'Second Volley' |
| `DEFLECT` | 203 | str | 'Deflect' |
| `IMMUNE_PANIC` | 204 | str | 'Immune Panic' |
| `UNBREAKABLE` | 205 | str | 'Unbreakable' |
| `PARRY` | 206 | str | 'Parry' |
| `RIPOSTE` | 207 | str | 'Riposte' |
| `UNBALANCED` | 208 | str | 'Unbalanced' |
| `CRUDE` | 210 | str | 'Unbalanced' |
| `NO_PARRY` | 211 | str | 'Unbalanced' |
| `RECOVER` | 212 | str | 'Recover' |
| `SERRATED` | 213 | str | 'Serrated' |
| `SERRATED_MOD` | 214 | int | 2 |
| `ENDURING` | 215 | str | 'Enduring' |
| `TOKEN_TEXT` | 218 | dict | 3 |
| `STRAIN` | 221 | str | 'Strained' |
| `MINUS_1_TBH` | 222 | str | 'Shielded' |
| `PONDEROUS` | 223 | str | 'Ponderous' |
| `PROOF` | 224 | bool | True |
| `GUSSETED` | 225 | str | 'Proof 10' |
| `PLANISHING` | 227 | str | 'Proof 10' |
| `SHIELD_WALL` | 228 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 229 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 230 | str | 'Advanced Ranger' |
| `RANGER` | 231 | str | 'Ranger' |
| `FIRST_CHARGE` | 232 | str | 'First Charge' |
| `CHARGE_TACTIC` | 233 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 234 | int | -1 |
| `FIRST_CHARGE_PARRY` | 235 | int | 1 |
| `WEDGE` | 236 | str | 'Cavalry Charge' |
| `HARDENED` | 238 | str | 'Hardened' |
| `ARTICULATED` | 240 | str | 'Proof 8' |
| `ARTICULATED_SAVE` | 241 | int | 8 |
| `FLUTED` | 242 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 243 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 246 | str | 'Ranged' |
| `BRACED` | 247 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 248 | dict | 1 |
| `FATIGUE_TOKEN` | 252 | str | 'Fatigue Token' |
| `CRUSADER` | 253 | str | 'Righteous Fervour' |
| `EXPOSED` | 256 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 257 | str | 'Cunning' |
| `PREPARED` | 262 | str | 'Prepared' |
| `BOLSTERED` | 265 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 268 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 271 | int | -4 |
| `CONDEMNED_INFLUENCE` | 276 | int | -4 |
| `IMMUNE` | 278 | str | 'Immune' |
| `immune` | 279 | function |  |
| `NEGATE` | 284 | str | 'Negate' |
| `negate` | 285 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 291 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 292 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 293 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 294 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 295 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 296 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 297 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 298 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 300 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 302 | str | 'Negate Proof' |
| `NEGATE_TEMPERED` | 303 | str | 'Negate Proof' |
| `NEGATE_RIPOSTE` | 304 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 305 | str | 'Negate Shielded' |
| `HOOK` | 306 | str | 'Hook' |
| `HOOK_1` | 307 | str | 'Hook 1' |
| `HOOK_2` | 308 | str | 'Hook 2' |
| `HOOK_3` | 309 | str | 'Hook 3' |
| `PHALANX` | 310 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 311 | str | 'Immune Hook' |
| `SHIELDED_2` | 312 | str | 'Shielded 2' |
| `SHIELDED_3` | 313 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 314 | str | '-1 to Parry' |
| `HALFSWORD` | 315 | str | 'Halfsword' |
| `DUAL_WIELD` | 316 | str | 'Dual Wield' |
| `FLORENTINE` | 317 | str | 'Florentine' |
| `PIVOTAL` | 318 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 321 | int | 5 |
| `MORALE_GLOSSARY` | 344 | dict | 4 |
| `ARMY_MAX_RETINUES` | 374 | int | 25 |
| `FRONT_LINE_MAX` | 377 | int | 10 |
| `RESERVE_MAX` | 378 | int | 5 |
| `MORALE_DICE_MAX` | 379 | int | 5 |
| `ENDURANCE_REGAIN` | 380 | int | 1 |
| `FLORENTINE_PARRY` | 385 | int | 10 |
| `RETINUES` | 388 | dict | 5 |
| `WEAPONS` | 397 | dict | 11 |
| `WEAPON_2H_PROFILES` | 413 | dict | 0 |
| `CAVALRY_WEAPONS` | 414 | tuple | 2 |
| `RANGED_WEAPON` | 415 | list | 3 |
| `RANGED` | 416 | dict | 5 |
| `SHIELDS` | 424 | dict | 3 |
| `ARMORS` | 429 | dict | 6 |
| `TIERS` | 440 | list | 5 |
| `TIER_UNLOCK` | 441 | dict | 5 |
| `STANDING_EFFECTS` | 452 | dict | 4 |
| `TACTIC_PAIRS` | 477 | dict | 28 |
| `TACTIC_MATRIX` | 527 | dict | 49 |
| `TACTICS` | 529 | list | 7 |
| `TACTIC_NOTES` | 534 | dict | 6 |
| `BATTLE_NARRATION` | 547 | dict | 19 |
| `CULTURE_SELF_MADE` | 595 | str | 'Self-made' |
| `CULTURES` | 599 | dict | 15 |
| `NODES` | 772 | dict | 150 |
| `TIER_GEAR_SHIELD_FALLBACK` | 1870 | dict | 1 |
| `TIER_GEAR_WORTH` | 1871 | dict | 27 |
| `DEPRECATED_NODES` | 1913 | dict | 27 |
| `HOLDING_GROUPS` | 1924 | dict | 9 |
| `SCOPES` | 1941 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1942 | dict | 2 |
| `SCOPE_SETTLEMENT` | 1946 | str | 'Roots' |
| `LINE_LABELS` | 1948 | dict | 32 |
| `lines_of` | 1983 | function |  |
| `REQ_KEY` | 1989 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1990 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1992 | list | 10 |
| `CHAIN_TERM` | 1994 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 1998 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1999 | str | 'Supply' |
| `PURSUIT_TERM` | 2001 | tuple | 2 |
| `node_parents` | 2003 | function |  |
| `get_data` | 2011 | function |  |
| `MONUMENT_SUMMARY` | 2020 | dict | 36 |
| `MONUMENT_TRACK_OBJECTIVE` | 2067 | dict | 36 |
| `WONDER_SUMMARY` | 2113 | dict | 4 |
| `efficient_graph` | 2125 | function |  |
| `EFFICIENT_MULTI` | 2135 | dict | 134 |
| `EFFICIENT` | 2136 | dict | 134 |
| `HOLDING_KEYWORDS` | 2141 | dict | 2 |
| `INFRASTRUCTURE` | 2155 | dict | 0 |
| `WONDERS` | 2156 | dict | 0 |
| `INFRA_TIERS` | 2157 | list | 5 |
| `HAMLET_RANGE` | 2164 | int | 2 |
| `SETTLEMENTS` | 2172 | dict | 4 |
| `TAX_PER_REACH` | 2181 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2182 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2183 | int | 2 |
| `SETTLEMENT_REACH_RULE` | 2185 | str | "For each Ward its tier has, a Settlemen |
| `REACH_WARDS` | 2190 | bool | True |
| `REACH_LOCAL` | 2191 | bool | False |
| `CAPITAL_EXTRA_REACH` | 2192 | int | 2 |
| `SETTLEMENT_REACH_VALUES` | 2193 | str | "A Settlement's Reach equals its Wards.  |
| `PRESENCE_RANGE` | 2208 | int | 2 |
| `WARD_MODEL` | 2212 | str | 'range1' |
| `WARD_RULES` | 2213 | dict | 2 |
| `WARD_RULE` | 2221 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2225 | int | 0 |
| `ERAS` | 2232 | dict | 4 |
| `YEAR_TRACK` | 2254 | bool | True |
| `SEASONS_PER_YEAR` | 2255 | int | 4 |
| `ARMY_COST_PER_ERA` | 2260 | int | 2500 |
| `PO_BANDS` | 2276 | dict | 11 |
| `po_scale` | 2295 | function |  |
| `po_value` | 2302 | function |  |
| `po_effect` | 2307 | function |  |
| `PUBLIC_ORDER` | 2314 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2315 | dict | 4 |
| `PO_MODIFIERS` | 2321 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2335 | dict | 1 |
| `CUNNING_INFLUENCE` | 2341 | bool | True |
| `REACH_WARDS_HOLDINGS` | 2347 | dict | 5 |
| `DOMAIN_BOARD` | 2376 | dict | 6 |
| `TALLY_SUPPORT` | 2405 | bool | False |
| `WORKS_PHASE_ACTIONS` | 2411 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2412 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2413 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2416 | bool | False |
| `SEASONS` | 2427 | dict | 4 |
| `TRADE_BORDER` | 2438 | bool | True |
| `TRADE_RULES` | 2439 | dict | 6 |
| `TIMERS` | 2448 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2463 | int | 4 |
| `SETTLE_MIN_RANGE` | 2464 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2465 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2466 | int | 4 |
| `TERRAIN` | 2468 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 2489 | dict | 4 |
| `TACTICAL_TERRAIN` | 2501 | dict | 7 |
| `TACTICAL_GLOBAL` | 2517 | list | 1 |
| `COUNCIL_DOMAIN` | 2526 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 2527 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 2534 | dict | 4 |
| `SEASON_EXTRA` | 2541 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 2543 | int | 1 |
| `VOTE_BY_DOMAIN` | 2546 | bool | True |
| `ENVOY_PHASE_SPRING` | 2547 | NoneType |  |
| `COURT_SESSIONS` | 2550 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 2557 | str | 'Redouble' |
| `ACTION_REMINDERS` | 2560 | dict | 22 |
| `ENDORSED_REMINDERS` | 2586 | dict | 4 |
| `CONDEMNED_REMINDERS` | 2592 | dict | 4 |
| `FORUM_DOMAIN` | 2598 | NoneType |  |
| `FORUM_ACTIONS` | 2599 | int | 1 |
| `PHASES` | 2600 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 2601 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 2605 | tuple | 1 |
| `STARTING_TREASURY` | 2606 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 2613 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 2614 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 2616 | bool | True |
| `SETUP_CAPITAL_PICKS` | 2617 | int | 2 |
| `SETUP_HAMLET_PICKS` | 2618 | int | 0 |
| `SETUP_PICK_TYPES` | 2619 | tuple | 2 |
| `SETUP_PICK_NOT` | 2620 | str | 'Chandlery, Courtyard, Inn or Moot Hill' |
| `SETUP_HAMLET_STARTER` | 2621 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 2622 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 2623 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 2627 | int | 0 |
| `HAMLET_REPEATABLE` | 2629 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 2630 | str | 'Common Land' |
| `HAMLET_ONLY` | 2632 | tuple | 0 |
| `HAMLET_ONLY_TEXT` | 2633 | str | '' |
| `AGES` | 2639 | dict | 5 |
| `AGE_YEAR_SEASON` | 2646 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 2649 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 2650 | float | 0.16666666666666666 |
| `GUIDED_GAME` | 2654 | dict | 8 |
| `CAPITAL_EDGE_RANGE` | 2664 | int | 4 |
| `BOARD_SIZES` | 2667 | dict | 7 |
| `BOARD_SHAPES` | 2672 | dict | 2 |
| `MAP_SHAPES` | 2673 | bool | False |
| `RENOWN_MAX` | 2677 | int | 32 |
| `RENOWN_PER_TURN` | 2678 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 2679 | int | 1 |
| `DOMAIN_MAX` | 2684 | int | 24 |
| `BUILD_TIMERS` | 2693 | dict | 11 |
| `HOLDING_UPKEEP` | 2709 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 2710 | int | 0 |
| `HOLDING_TIER_COST` | 2712 | dict | 4 |
| `HOLDING_COST_STEP` | 2724 | int | 1000 |
| `HOLDING_BUILD_COST` | 2725 | dict | 4 |
| `BUILD_TIMER_GOLD` | 2726 | int | 1000 |
| `INFRA_TIER_COST` | 2729 | dict | 5 |
| `HOLDING_BUILD_RULE` | 2732 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 2735 | function |  |
| `holding_step` | 2742 | function |  |
| `holding_cost` | 2748 | function |  |
| `holding_build_time` | 2755 | function |  |
| `holding_build_cost` | 2758 | function |  |
| `HOLDING_COST_TEXT` | 2765 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 2766 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 2783 | dict | 3 |
| `UPKEEP_TRACKS` | 2792 | dict | 2 |
| `pursuit_upkeep` | 2799 | function |  |
| `ARMY_UPKEEP_NOTE` | 2810 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 2829 | dict | 14 |
| `BANDIT_CAMP_START` | 2866 | int | 10 |
| `BANDIT_CAMP_GOLD` | 2867 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 2869 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 2870 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 2872 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 2882 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 2886 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 2899 | int | 1 |
| `BANDIT_ERA_STANDING` | 2900 | dict | 5 |
| `BANDITS` | 2901 | dict | 5 |
| `WILD_OUTLAW` | 2917 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 2929 | bool | False |
| `WILD_ZONES_FILL` | 2930 | bool | False |
| `WILD_ZONES_FORMULA` | 2931 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 2932 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 2933 | str | ', at most 1' |
| `wild_outlaw_count` | 2934 | function |  |
| `BANDIT_CAMP_REACH` | 2941 | str | 'province' |
| `BANDIT_BEHAVIOR` | 2947 | dict | 8 |
| `BANDIT_FACES` | 2960 | int | 10 |
| `BANDIT_CUNNING_MIN` | 2961 | int | 10 |
| `die_table_ranges` | 2964 | function |  |
| `die_table_rows` | 2972 | function |  |
| `die_table_text` | 2980 | function |  |
| `die_table_lookup` | 2988 | function |  |
| `die_table_verify` | 2995 | function |  |
| `die_table_weights` | 3014 | function |  |
| `BANDIT_CUNNING_TABLE` | 3024 | dict | 4 |
| `bandit_cunning_ranges` | 3031 | function |  |
| `bandit_cunning_rows` | 3032 | function |  |
| `bandit_cunning_lookup` | 3033 | function |  |
| `bandit_cunning_text` | 3035 | function |  |
| `BANDIT_TACTIC_TABLE` | 3042 | dict | 6 |
| `BANDIT_TACTICS` | 3050 | list | 6 |
| `bandit_tactic_ranges` | 3052 | function |  |
| `bandit_tactic_rows` | 3053 | function |  |
| `bandit_tactic_lookup` | 3054 | function |  |
| `verify_bandit_tables` | 3057 | function |  |
| `VASSAL_EXCHANGE_CAP` | 3085 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3086 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3087 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3090 | bool | True |
| `SIEGE_BOTH` | 3094 | bool | True |
| `SIEGE_JOIN` | 3098 | bool | True |
| `SIEGE_NO_MUSTER` | 3101 | bool | False |
| `VASSAL_ARMIES_COUNT` | 3102 | bool | False |
| `INFLUENCE_GAIN` | 3109 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3124 | dict | 4 |
| `CUNNING_EXTORT` | 3138 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 3139 | int | 5000 |
| `SACK_CAPITAL_FLOOR` | 3140 | str | 'Town' |
| `CUNNING_DOUBT` | 3141 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3144 | int | 4000 |
| `ENVOY_OUTCOMES` | 3145 | dict | 5 |
| `ACTION_COMMON_NOTE` | 3174 | dict | 1 |
| `ACTIONS` | 3178 | dict | 25 |
| `DEPRECATED_ACTIONS` | 3411 | dict | 2 |
| `TREATIES` | 3416 | dict | 4 |
| `DEPRECATED_TREATIES` | 3423 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3428 | int | 1 |
| `ALLY_NO_OPPOSE` | 3429 | bool | False |
| `WAR_IN_COURT` | 3437 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3438 | int | 1 |
| `WAR_WEARINESS_MIN` | 3439 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3440 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3441 | bool | False |
| `VASSAL_SHARES_WIN` | 3442 | bool | False |
| `VASSALS_FREED` | 3443 | bool | True |
| `VASSALS_FREED_WEARY` | 3444 | bool | False |
| `SPOILS_MODIFIED` | 3445 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3446 | dict | 6 |
| `ALLIANCE_RULES` | 3448 | list | 7 |
| `EDICT_STREAK_TURNS` | 3465 | int | 5 |
| `DURESS_SOURCES` | 3468 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3470 | int | 32 |
| `GAME_YEARS` | 3471 | int | 8 |
| `DECLINE_ERA` | 3478 | NoneType |  |
| `DECLINE_RENOWN` | 3479 | NoneType |  |
| `DECLINE_YEAR` | 3480 | NoneType |  |
| `DECLINE_TABLE` | 3481 | dict | 10 |
| `DECLINE_START` | 3494 | int | 1 |
| `EDICT_UNIQUE` | 3497 | bool | True |
| `EDICT_UNIQUE_RULE` | 3502 | str | "If two or more players complete the sam |
| `MASTERMIND_TOKENS` | 3520 | int | 10 |
| `RENOWN_NAMES` | 3523 | dict | 8 |
| `renown_name` | 3533 | function |  |
| `EDICTS` | 3534 | dict | 11 |
| `CITY_RENOWN` | 3556 | bool | False |
| `CITY_RENOWN_CITIES` | 3557 | int | 3 |
| `METRO_RENOWN` | 3566 | bool | True |
| `COSTS` | 3578 | dict | 12 |
| `CITADEL_ALL` | 3600 | bool | True |
| `SIEGE_WARDS` | 3603 | bool | True |
| `SIEGE_CALCULUS` | 3604 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 3615 | dict | 2 |
| `FACTIONS` | 3628 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4369 | dict | 3 |
| `NAME_DISPLAY` | 4384 | dict | 195 |
| `TIER_DISPLAY` | 4459 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4465 | dict | 7 |
| `TERM_ENVOY_SCORE` | 4472 | str | 'Authority' |
| `display_score` | 4482 | function |  |
| `ALIASES` | 4523 | dict | 198 |
| `EFFECT_SHORT` | 4527 | dict | 12 |
| `display` | 4550 | function |  |
| `display_tags` | 4555 | function |  |
| `display_tier` | 4572 | function |  |
| `commas` | 4587 | function |  |
| `display_text` | 4593 | function |  |
| `TIMING_LABELS` | 4628 | dict | 6 |
| `LEADIN_RE` | 4637 | Pattern |  |
| `leadin_split` | 4640 | function |  |
| `leadin_wrap` | 4656 | function |  |
| `display_list` | 4661 | function |  |
| `display_md` | 4671 | function |  |
| `display_html` | 4678 | function |  |
| `display_obj` | 4690 | function |  |
| `undisplay` | 4703 | function |  |
| `verify_aliases` | 4712 | function |  |
| `GLOSSARY` | 4766 | dict | 148 |
| `PO_GLOSS_TERMS` | 4940 | list | 15 |
| `GLOSSARY_UNPRINTED` | 4941 | list | 15 |
| `GLOSSARY_POINTERS` | 4963 | dict | 23 |
| `HOVER_NOLINK` | 4969 | list | 0 |
| `expand_immune_lists` | 5003 | function |  |
| `expand_unlock_lists` | 5012 | function |  |
| `GLOSSARY_CATEGORIES` | 5085 | list | 16 |
| `WIKI_NOLINK` | 5117 | list | 4 |
| `GLOSSARY_SEE` | 5126 | dict | 81 |
| `AI_DOMAIN_POINTS` | 5169 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 5171 | list | 8 |
| `AI_FAITH_AVOID` | 5182 | list | 5 |
| `AI_STYLE` | 5205 | dict | 3 |
| `AI_ARCHETYPE` | 5231 | dict | 8 |
| `AI_PO_GOLD` | 5245 | int | 800 |
| `AI_MUSTER` | 5247 | dict | 3 |
| `AI_DIPLOMACY` | 5249 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5262 | dict | 24 |
| `AI_TEMPERAMENT` | 5355 | dict | 15 |
| `AI_GRUDGE_ON` | 5697 | bool | False |
| `AI_GRUDGE_ALIKE` | 5701 | bool | False |
| `AI_GRUDGE` | 5702 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5773 | list | 3 |
| `ESCALATION` | 5778 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 5822 | float | 0.5 |
| `holding_combat_tags` | 5839 | function |  |
| `holding_upkeep` | 6004 | function |  |
| `holding_domain` | 6017 | function |  |
| `HOLDING_SIM` | 6036 | dict | 150 |
| `AI_TRAINED` | 6050 | dict | 1 |
| `AI_PROFILES` | 6061 | dict | 15 |
| `FACTION_NAMES` | 6083 | dict | 58 |
| `FACTION_TERM` | 6091 | tuple | 2 |
| `faction_body` | 6097 | function |  |
| `PREPARED_ON` | 6154 | bool | False |
| `GLOSSARY_UNUSED_GEAR` | 6165 | set | 8 |
| `gear_sources` | 6170 | function |  |
| `CLAIM_DISPLAY` | 6188 | dict | 49 |
| `COMPANY_DISPLAY` | 6244 | dict | 10 |
| `PLAYER_COUNT_TEXT` | 6258 | str | '3–5' |
| `SETUP_STEP_PLAYERS` | 6259 | int | 5 |
| `SETUP_STEP_FIRST` | 6260 | int | 6 |
| `PLAYER_PIECES` | 6263 | str | 'a player mat, your five Edict cards, a  |
| `COMPONENTS` | 6264 | list | 3 |
| `HOLDINGS_INTRO` | 6269 | str | 'Each Holding is listed once. Holdings t |
| `RULE_EXAMPLES` | 6325 | dict | 5 |
| `ACTION_STEPS` | 6329 | dict | 4 |
| `ARCHETYPE_DISPLAY` | 6364 | dict | 8 |
| `archetype_text` | 6366 | function |  |
| `TURN_CUES` | 6373 | dict | 4 |
| `SKIRMISH_CUES` | 6409 | dict | 8 |
| `RENOWN_REMINDERS` | 6419 | dict | 10 |

## 4. Build steps — `CE\build_all_CE.bat`

| Label | Line | Scripts | Echo |
|---|---|---|---|
| `:maps` | 319 | `build_mapapp.py` | --- Map generator app ---; skipped - build_mapapp.py not ported |
| `:cards` | 343 | `generate_cards.py` | --- Cards ---; skipped - generate_cards.py not ported |
| `:docs` | 358 | `md_to_docx.py`, `combat_sheet.py`, `spec_tree_sheet.py`, `playstyle_reference.py`, `pursuit_tiles.py`, `gen_layout.py`, `render_tree.py`, `svg_to_pdf.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `gen_layout_roots.py`, `gen_settlement_board.py`, `faq_export.py`, `bandit_card.py`, `table_aids.py`, `holding_tree_sheet.py`, `monument_tracks_sheet.py`, `track_cards.py` | --- Docs ---; Rules - with Holdings, Equipment, Factions, glossary, index...; Combat quick-reference sheet...; Specialization trees...; Playstyle reference...; Pursuit ward-tiles...; Pursuit tech tree |
| `:wiki` | 417 | `build_wiki_both.py` | --- Wiki ---; skipped - build_wiki.py not ported; skipped - wiki_markers.py not ported, build_wiki imports it; skipped - %RULES_MD% not found; Wiki build FAILED - skipping repo push.; Syncing into %WI |
| `:pushrepo` | 474 | `repo_map.py` | --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---; Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a; large file can't be committed without LFS. Install once, then re-run. |
| `:end` | 555 | — | Done (CHANNEL=%CHANNEL%). |
| `:outputs` | 566 | `export_boardgame.py` | --- Outputs folder ---; skipped - export_boardgame.py not found; RPG...; Board Game... |
| `:board` | 593 | `build_board.py` | --- Board ---; skipped - build_board.py not ported; Board -^> %BOARD_OUT% |
| `:tactical` | 622 | `build_board.py` | --- Tactical board ---; skipped - build_board.py not ported; Tactical board -^> %TAC_OUT% |
| `:lore` | 644 | `gen_cultures.py`, `gen_intro.py`, `gen_draft.py`, `gen_pdf.py`, `gen_book_json.py` | --- Lore (world documents from renown_worldlore.py) ---; skipped - %DIR_LORE%\gen_cultures.py not ported; Lore -^> %LORE_OUT% |

## 5. Rules markers — `CE\RULES_push_simple.md`

- **{{TABLE}}** (29): `edicts`, `ages`, `seasons`, `eras`, `court_sessions`, `net_influence`, `envoy_outcomes`, `influence_gain`, `domain_board`, `settlements`, `public_order`, `po_modifiers`, `terrain`, `retinues`, `tactic_matrix`, `siege_calculus`, `treaties`, `bandits_by_era`, `bandit_cunning`, `bandit_tactics`, `bandit_armaments_hardcore`, `infrastructure`, `decline`, `holdings`, `weapons`, `ranged`, `shields`, `armor`, `factions`
- **{{GLOSSARY}}** (1): `All`
- **{{ACTIONS}}** (5): `Prowess`, `Cunning`, `Piety`, `Industry`, `Diplomacy`
- **{{LIST}}** (2): `COMPONENTS`, `ALLIANCE_RULES`
- **{{TERM}}** (13): `Domain Point`, `Prepared [Action] X`, `Wavering Devotion`, `Industry of Peace`, `Border`, `Pursuit`, `Mastery Chain`, `Speed X`, `Presence`, `Garrison`, `Blocked`, `At War`, `Outlaw Country`
- **{{IDX}}** (34): `Renown`, `Age`, `Empire Phase`, `Season Phase`, `Court Phase`, `Rest Phase`, `Force cost`, `Forum`, `Authority`, `Max Influence`, `Settlement`, `Contested`, `Hamlet`, `Treasury`, `Winter bill`, `Trade Agreement`, `Craft`, `Debt`, `Insolvent`, `Territory`, `Range`, `Force`, `Garrison`, `Lay Siege`, `Joining a Siege`, `Sally Forth`, `Capture`, `Sack`, `Deal`, `Vassal`, `Bandit Camp`, `Infrastructure`, `Wonder`, `Decline`
- **{{VAL}}** (118): `AGE_YEAR_SEASON`, `ALLIANCE_BONUS_RENOWN`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAPITAL_EXTRA_WARDS`, `CAP_THR`, `CHAIN_TERM`, `CONQUEST_ATTACKER_DOUBT`, `CONQUEST_DOUBT`, `CUNNING_PHASE_ACTIONS`, `DEADLY_THR`, `DECLINE_ERA`, `DECLINE_YEAR`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ENVOY_CARD_DOUBLE`, `ERAS.Ascension.diplomacy_agreements`, `ERAS.Ascension.year`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Founding.empire_action`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `GAME_YEARS`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDINGS_INTRO`, `HOLDING_BUILD_RULE`, `INFRASTRUCTURE.Library.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PIETY_PHASE_ACTIONS`, `PLAYER_COUNT_TEXT`, `PLAYER_PIECES`, `PO_MAX`, `PO_MIN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Marines.to_hit`, `RETINUES.Sergeant.to_hit`, `RIPOSTE_THR`, `ROUT_THR`, `RULE_EXAMPLES.chain`, `RULE_EXAMPLES.skirmish`, `RULE_EXAMPLES.trade`, `RULE_EXAMPLES.vote`, `RULE_EXAMPLES.winter`, `SACK_EXTORT_PER_TIER`, `SCOPE_SETTLEMENT`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.siege_income_seasons.0`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.City.reach`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENTS.Metropolis.reach`, `SETTLEMENTS.Town.reach`, `SETTLEMENTS.Village.reach`, `SETTLEMENT_REACH_RULE`, `SETTLE_MIN_RANGE`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SETUP_PICK_NOT`, `SETUP_STEP_FIRST`, `SETUP_STEP_PLAYERS`, `SIEGE_CALCULUS.Lay Siege.floor`, `STANDING_RANK.Established`, `STANDING_RANK.Rising`, `STANDING_RANK.Sovereign`, `STANDING_RANK.Untested`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TIMERS.Truce Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `VASSAL_INFLUENCE_TAKE`, `VASSAL_SPRING_EXTORT`, `WARD_RULE`, `WAR_WEARINESS_RENOWN`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`, `WORKS_PHASE_ACTIONS`
- **docx_tables.REGISTRY** (37): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `court_sessions`, `decline`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

Headings:

| Line | Heading |
|---|---|
| 1 | # Renown |
| 9 | # Introduction |
| 15 | ## What You'll Do |
| 22 | ## How to Win (Renown) |
| 36 | ## Your Resources |
| 45 | ## Golden Rules |
| 56 | ## Components |
| 60 | # Setup |
| 62 | ## Table Setup |
| 67 | ## Setup Order |
| 78 | ## Ages |
| 84 | ## Player Setup |
| 91 | ## The First Turn |
| 95 | # The Turn |
| 108 | ## Timers |
| 112 | ## Seasons |
| 118 | ## Eras |
| 126 | ## Empire Phase |
| 142 | ## Season Phase |
| 146 | ### Diplomacy Phase |
| 156 | ### Works Phase |
| 160 | ### Muster Phase |
| 168 | ### Piety Phase |
| 185 | ## Rest Phase |
| 195 | # The Court |
| 199 | ## Issuing an Edict |
| 205 | ## Court Sessions |
| 215 | ## Voting |
| 229 | ## The Result |
| 249 | ## Influence |
| 255 | # Actions |
| 259 | ## Prowess Actions |
| 265 | ## Cunning Actions |
| 269 | ## Piety Actions |
| 275 | ## Industry Actions |
| 281 | ## Diplomacy Actions |
| 287 | # Your Empire |
| 289 | ## Domains & Standings |
| 301 | ## Settlements |
| 309 | ## Settlement Wards |
| 313 | ## Settling a Village |
| 319 | ## Settlement Reach |
| 331 | ## Your Capital |
| 341 | ## Holdings & Mastery Chains |
| 354 | ## Scope |
| 362 | # Economy |
| 364 | ## Public Order |
| 378 | ## Public Order Modifiers |
| 382 | ## Treasury & Upkeep |
| 402 | ## Trade |
| 412 | ## Insolvency |
| 424 | # The Map |
| 426 | ## Territory & Terrain |
| 432 | ## Movement |
| 438 | ## Commanding Presence |
| 444 | ## Intercept |
| 454 | ## Your Forces |
| 462 | ## Garrisons |
| 466 | ## Blocked |
| 470 | # Battles |
| 474 | ## Beginning a Battle |
| 480 | ## The Skirmish Steps |
| 499 | ## Morale |
| 503 | ## Choosing Equipment |
| 512 | ## Ending a Battle |
| 519 | ## Tactic Matrix |
| 523 | # Siege Warfare |
| 525 | ## Beginning a Siege |
| 529 | ## Siege Timer |
| 561 | ## Resolving a Siege |
| 571 | ## Breaking off a Siege |
| 575 | # Diplomacy & Treaties |
| 577 | ## War |
| 583 | ## Treaties & Alliances |
| 591 | ## Deals |
| 613 | ## Vassalization |
| 623 | # Two-Player Games |
| 635 | ## Outlaw Country |
| 661 | ## What Bandits Do |
| 673 | ## Attacking a Bandit Camp |
| 695 | ## Hardcore |
| 705 | ## Bandit Options |
| 718 | ## Building Infrastructure |
| 726 | ## Wonders |
| 747 | ## How Rules Are Written |
| 762 | ## Core Principles |
| 772 | # Glossary |
| 776 | # Holdings |
| 782 | # Equipment |
| 786 | ## Melee Weapons |
| 790 | ## Ranged Weapons |
| 794 | ## Shields |
| 798 | ## Armor |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (85): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `glossPointers`, `hoverNolink`, `domainBoard`, `publicOrder`, `domainBoardFx`, `rank`, `poByEra`, `wikiBase`, `wikiHome`, `game`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `simpleGear`, `icons`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `renownNames`, `effShort`, `scoreTerm`, `factionTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `draftNote`, `sprites`, `efx`, `atlas`, `showcase`, `kwRules`

Python: `pixel_icons`:28, `load`:51, `strip_md`:58, `has_cond`:103, `to_int`:106, `classify`:109, `_iv`:191, `envoy_fx`:192, `combine_parts`:357, `combine_effects`:398, `rules_payload`:402, `tree_payload`:435, `parse_effects`:480, `parse_mreq`:520, `classify_req_token`:528, `build`:537, `font_faces`:653, `_pursuit_term_template`:680, `render_html`:688, `_style_js`:696, `place_names_payload`:707, `showcase_payload`:728, `sprite_payload`:736, `find_mapgen`:772, `_board_template`:788, `check_rules`:802, `_val`:936, `council_heading`:945, `rules_section`:949, `phase_steps`:972, `battle_data`:989, `bandit_loadouts`:1011, `effects_report`:1065, `_esc_find_csv`:1096, `esc_payload`:1109, `main`:1192

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:438, REALM: the play surface :15_realm.js:1, THE COURT, EDICT BY EDICT (Dec 31 2026, designer) :15d_court.js:1, THE ROUND TABLE (Dec 31 2026, designer; draft, dev) :15e_round_table.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1, ALLIANCES: joining and leaving (Dec 24 2026, designer) :17a_alliance.js:1, NEGOTIATE (Dec 1 2026): one offer, the same everywhere :18_negotiate.js:1, THE HIGHEST BIDDER (Heritage; Dec 2 2026) :18_negotiate.js:218, WHAT JUST HAPPENED, ON THE BOARD (Dec 31 2026, designer) :19_feel.js:1,  :40_realm_data.js:325, Inspect tool :60_map.js:433, WHERE MOVES AND BATTLES HAPPENED, ON THE MAP (Dec 31 2026, designer) :64_trace.js:1, STATUSES: SHOWN WHILE THEY LAST, AND HOW THEY GOT THERE (Dec 31 2026, designer) :66_status.js:1, WHAT WAS DONE TO YOU: A CARD IN THE MIDDLE OF THE MAP (Jan 1 2027, designer) :67_hits.js:1, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:86, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:247, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, NEW GAME: the first screen of a game that hasn't started (publisher pass, Dec 24 2026) :87_newgame.js:1, UNDO / REDO :90_app.js:2, ACTIVITY LOG :90_app.js:44, GAME: save · load · new :90_app.js:104, HOVER KEYWORDS :90_app.js:158, GUIDED FIRST GAME (Dec 24 2026, designer) :92_guide.js:1

JS functions (2531, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:23 dispScore:00_core.js:26 presR:00_core.js:44 presRof:00_core.js:46 POB:00_core.js:49 poClauses:00_core.js:51 poCamps:00_core.js:52 efxOf:00_core.js:65 hitOf:00_core.js:66 facHit:00_core.js:67 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:39 lkey:10_table.js:40 lockOn:10_table.js:47 claimOf:10_table.js:48 mine:10_table.js:49 myClaimP:10_table.js:50 canEdit:10_table.js:51 boardEndOn:10_table.js:53 TB:10_table.js:54 seatFloor:10_table.js:56 tSeats:10_table.js:57 tTimer:10_table.js:60 tTurn:10_table.js:61 tBegun:10_table.js:62 tPhase:10_table.js:63 PT:10_table.js:65 tCur:10_table.js:66 tCurW:10_table.js:67 sameP:10_table.js:68 meP:10_table.js:69 canAct:10_table.js:70 seatMap:10_table.js:73 seated:10_table.js:77 isSpring:10_table.js:78 seasonPh:10_table.js:82 councilActNow:10_table.js:83 seasonExtra:10_table.js:85 seasonExtraNow:10_table.js:86 councilDomNow:10_table.js:87 councilOff:10_table.js:88 hostP:10_table.js:89 voteOrd:10_table.js:94 tOrder:10_table.js:96 canHost:10_table.js:97 seatsLocked:10_table.js:99 tStand:10_table.js:102 eraRec:10_table.js:103 diploInf:10_table.js:104 diploCap:10_table.js:105 eraActions:10_table.js:106 envActions:10_table.js:111 envSlots:10_table.js:114 endorseActs:10_table.js:122 endorseMore:10_table.js:126 endorsedBonus:10_table.js:130 slotLabel:10_table.js:134 slotOpen:10_table.js:135 withSlots:10_table.js:136 boardFx:10_table.js:141 fxOf:10_table.js:154 inProvinceOf:10_table.js:156 provFx:10_table.js:159 supCut:10_table.js:162 scopeOk:10_table.js:164 sgn:10_table.js:165 fxLabel:10_table.js:166 atWarPair:10_table.js:189 opposeBlock:10_table.js:190 domAsFx:10_table.js:199 innateParts:10_table.js:200 modSum:10_table.js:206 innateInf:10_table.js:208 capPer:10_table.js:210 voteCap:10_table.js:211 inflGained:10_table.js:216 inflGenerate:10_table.js:217 inflPool:10_table.js:218 personalEnvoys:10_table.js:219 councilEnvoys:10_table.js:220 tOutcome:10_table.js:221 outText:10_table.js:223 tPlan:10_table.js:226 voteCast:10_table.js:242 missionWhy:10_table.js:246 domStarted:10_table.js:249 whisperEligibleEnvoys:10_table.js:250 tSim:10_table.js:253 performEval:10_table.js:384 envNoLegal:10_table.js:392 comboEval:10_table.js:399 failPassFx:10_table.js:412 condFailFx:10_table.js:413 inviteHolders:10_table.js:418 inviteOf:10_table.js:424 actionsOf:10_table.js:425 actReqFlag:10_table.js:427 actInfoHTML:10_table.js:431 buildCostOf:10_table.js:445 minBuildCost:10_table.js:453 actCost:10_table.js:455 domCost:10_table.js:459 addFaith:10_table.js:460 alliedP:10_table.js:461 allyGroup:10_table.js:462 topPair:10_table.js:463 actDoubt:10_table.js:466 followMove:10_table.js:474 musterOpts:10_table.js:562 musterPart:10_table.js:576 musterPick:10_table.js:578 musterKit:10_table.js:581 musterSlots:10_table.js:583 musterSee:10_table.js:593 musterSeeTxt:10_table.js:597 musterHTML:10_table.js:599 runMuster:10_table.js:617 costTag:10_table.js:642 fxFull:10_table.js:645 fxShort:10_table.js:646 noRoomWhy:10_table.js:649 buildOpts:10_table.js:657 buildPlaces:10_table.js:666 buildTarget:10_table.js:671 runBuild:10_table.js:674 endorsedBT:10_table.js:681 improveOpts:10_table.js:683 expandOpts:10_table.js:689 expandEraWhy:10_table.js:697 runExpand:10_table.js:698 runImprove:10_table.js:705 runSettle:10_table.js:713 industryOpen:10_table.js:719 expediteWhy:10_table.js:724 repairOpts:10_table.js:726 runRepair:10_table.js:729 settName:10_table.js:737 warInCourt:10_table.js:740 warMove:10_table.js:741 warThenAct:10_table.js:744 warOnFac:10_table.js:746 milJoin:10_table.js:752 warBreach:10_table.js:757 swDeclared:10_table.js:761 swOneOnly:10_table.js:762 warOn:10_table.js:763 grandVizier:10_table.js:767 tributeShieldOf:10_table.js:771 tributeShielded:10_table.js:772 pfSpec:10_table.js:774 pfHardFlags:10_table.js:775 pfTargets:10_table.js:796 pfSubs:10_table.js:809 pfSubs0:10_table.js:810 pfSubLabel:10_table.js:811 evTxt:10_table.js:813 envRoot:10_table.js:820 instSpent:10_table.js:821 insteadFx:10_table.js:822 actDom:10_table.js:823 pfActs:10_table.js:824 pfInsteadSrc:10_table.js:826 pfOptName:10_table.js:831 pfOptCol:10_table.js:832 pfWhy:10_table.js:833 pfChip:10_table.js:835 pfBuildHost:10_table.js:839 pfTimerOf:10_table.js:840 pfSummary:10_table.js:844 pfForm:10_table.js:848 pfForm0:10_table.js:849 boardCounts:10_table.js:917 pendingOf:10_table.js:919 apLines:10_table.js:921 chaosNeed:10_table.js:926 chaosMark:10_table.js:927 resolveEnvoy:10_table.js:930 campTgt:10_table.js:1020 campExtort:10_table.js:1021 autoRes:10_table.js:1022 resolveQueue:10_table.js:1028 contestTarget:10_table.js:1029 canAlsoBuild:10_table.js:1031 contestWait:10_table.js:1034 contestMsg:10_table.js:1038 resolveBefore:10_table.js:1041 resolveNext:10_table.js:1043 kingGive:10_table.js:1046 tApply:10_table.js:1053 recAct:10_table.js:1068 actTgtName:10_table.js:1070 allActs:10_table.js:1071 actsAt:10_table.js:1076 actLine:10_table.js:1077 realmActsHTML:10_table.js:1078 perfOwed:10_table.js:1087 tNext:10_table.js:1090 courtOff:10_table.js:1092 tSetPhase:10_table.js:1093 tRestartPhase:10_table.js:1098 tAdd30:10_table.js:1103 dpGained:10_table.js:1107 dpRoom:10_table.js:1110 grantDP:10_table.js:1112 restOpen:10_table.js:1116 atTable:10_table.js:1120 lastTurnDone:10_table.js:1123 endTurnLabel:10_table.js:1124 gameEnds:10_table.js:1125 gameOverHTML:10_table.js:1129 dpOwed:10_table.js:1132 tEndTurn:10_table.js:1133 setSeats:10_table.js:1159 tAutoSeat:10_table.js:1164 tSig:10_table.js:1170 tName:10_table.js:1173 tVoteTxt:10_table.js:1174 oppUpNow:10_table.js:1177 envBadges:10_table.js:1178 innateTxt:10_table.js:1185 tOutCls:10_table.js:1187 tPerformHtml:10_table.js:1188 summaryLines:10_table.js:1212 chronOn:10_table.js:1229 chron:10_table.js:1230 chronSnap:10_table.js:1233 chronTick:10_table.js:1240 chronDate:10_table.js:1250 empireChecklistHTML:10_table.js:1251 treeSave:10_table.js:1264 mapRaws:10_table.js:1275 refRawAvail:10_table.js:1278 refCulture:10_table.js:1284 refAvail:10_table.js:1285 treeHTML:10_table.js:1288 infraTreeHTML:10_table.js:1365 rulebookHTML:10_table.js:1396 linkifyRules:10_table.js:1399 renderReference:10_table.js:1403 tCountdown:10_table.js:1418 applyTheme:10_table.js:1436 applySkin:10_table.js:1448 doFire:15_realm.js:8 patch:15_realm.js:16 rlCommit:15_realm.js:23 pOf:15_realm.js:24 standingPhaseActions:15_realm.js:25 holdingEpActions:15_realm.js:30 poBandOn:15_realm.js:45 eurekaKey:15_realm.js:46 eurekaCut:15_realm.js:47 eurekaOn:15_realm.js:48 poExpedites:15_realm.js:50 poExpLeft:15_realm.js:51 expediteBest:15_realm.js:52 poExpedite:15_realm.js:53 eurekaAction:15_realm.js:55 buildTimersOf:15_realm.js:57 cutBuildTimer:15_realm.js:63 activeCipherTimers:15_realm.js:69 cipherTimerResolve:15_realm.js:75 empWin:15_realm.js:81 empireHoldingHTML:15_realm.js:82 whisperGateHTML:15_realm.js:125 fallHTML:15_realm.js:129 forgeRetryHTML:15_realm.js:133 courierDeferHTML:15_realm.js:137 empSkips:15_realm.js:184 empOwed:15_realm.js:188 rlOpen:15_realm.js:215 rlToggle:15_realm.js:216 renderTable:15_realm.js:221 seasonPlateHTML:15_realm.js:245 seasonDock:15_realm.js:249 seasonHerald:15_realm.js:258 openingScene:15_realm.js:267 openingLayers:15_realm.js:272 renderRealmMap:15_realm.js:274 domCells:15_realm.js:293 relTags:15_realm.js:300 relChips:15_realm.js:307 relCard:15_realm.js:310 relTagW:15_realm.js:312 relTagSVG:15_realm.js:313 relMark:15_realm.js:316 yearFlow:15_realm.js:318 realmTableHTML:15_realm.js:320 spectating:15_realm.js:363 miniCardHTML:15_realm.js:376 reachRaceHTML:15_realm.js:388 timerChipsHTML:15_realm.js:394 phaseCardHTML:15_realm.js:398 empireSummaryHTML:15_realm.js:460 dockCard:15_realm.js:476 dockHTML:15_realm.js:477 envoyQueueHTML:15_realm.js:561 inflPaneHTML:15_realm.js:584 inflCardHTML:15_realm.js:596 declInviteHTML:15_realm.js:616 drawersHTML:15_realm.js:667 diploAutoOpen:15_realm.js:678 turnLogItems:15_realm.js:689 turnLogHTML:15_realm.js:710 realmTimersBrief:15_realm.js:719 yourMoveHTML:15_realm.js:724 declActs:15_realm.js:737 awaySnap:15_realm.js:744 awaySeen:15_realm.js:745 awayHTML:15_realm.js:747 turnDeltaHTML:15_realm.js:761 edictProgress:15_realm.js:769 rnState:15_realm.js:783 rnRisk:15_realm.js:789 rnBuildRows:15_realm.js:793 renownListHTML:15_realm.js:804 mcRelHTML:15_realm.js:820 mfOn:15b_mapfirst.js:7 mfSave:15b_mapfirst.js:18 mfSt:15b_mapfirst.js:19 mfTemplate:15b_mapfirst.js:21 mfClassicTemplate:15b_mapfirst.js:27 phMapSync:15b_mapfirst.js:33 mfPlace:15b_mapfirst.js:41 mfRibbonPlace:15b_mapfirst.js:48 mfColFit:15b_mapfirst.js:54 mfColWatch:15b_mapfirst.js:59 mfDockW:15b_mapfirst.js:61 mfDocked:15b_mapfirst.js:66 mfTop:15b_mapfirst.js:67 mfAfter:15b_mapfirst.js:69 holdCat:15b_mapfirst.js:99 holdCol:15b_mapfirst.js:102 holdTag:15b_mapfirst.js:103 holdNeed:15b_mapfirst.js:104 holdCmp:15b_mapfirst.js:105 holdLegend:15b_mapfirst.js:106 settChains:15b_mapfirst.js:107 holdChipHTML:15b_mapfirst.js:111 settChainsHTML:15b_mapfirst.js:114 hudIconsFromData:15b_mapfirst.js:130 domIcon:15b_mapfirst.js:132 mfChromeHome:15b_mapfirst.js:135 mfChrome:15b_mapfirst.js:136 phaseStepIdx:15b_mapfirst.js:142 markPhaseStep:15b_mapfirst.js:150 eraNext:15b_mapfirst.js:153 eraNextTxt:15b_mapfirst.js:157 holdCardHTML:15b_mapfirst.js:161 holdPopShow:15b_mapfirst.js:177 mapPut:15b_mapfirst.js:196 mapView:15b_mapfirst.js:203 mfZoomAt:15b_mapfirst.js:207 mapShowCell:15b_mapfirst.js:230 inspPlace:15b_mapfirst.js:238 settEconC:15c_upgrades.js:7 kfmt:15c_upgrades.js:9 wardRootQ:15c_upgrades.js:11 wardTopQ:15c_upgrades.js:13 settHoldings:15c_upgrades.js:14 settBadge:15c_upgrades.js:16 lensBarHTML:15c_upgrades.js:23 lensLegendHTML:15c_upgrades.js:24 hexPoly:15c_upgrades.js:27 hexMid:15c_upgrades.js:29 lensApply:15c_upgrades.js:31 mySeat:15c_upgrades.js:47 seenKey:15c_upgrades.js:48 seenGet:15c_upgrades.js:50 seenSet:15c_upgrades.js:51 seenHash:15c_upgrades.js:52 sinceItems:15c_upgrades.js:53 sinceHTML:15c_upgrades.js:58 mapHoverHTML:15c_upgrades.js:67 mfStripTitles:15c_upgrades.js:87 chime:15c_upgrades.js:93 turnAlert:15c_upgrades.js:96 mfCompact:15c_upgrades.js:102 mfDockExtra:15c_upgrades.js:107 mfUpgrades:15c_upgrades.js:129 courtVotes:15d_court.js:5 courtRec:15d_court.js:6 courtSumHTML:15d_court.js:9 courtSideHTML:15d_court.js:10 courtKeep:15d_court.js:14 courtOf:15d_court.js:15 courtTxt:15d_court.js:17 lastCourtHTML:15d_court.js:19 ctStep:15e_round_table.js:10 ctReset:15e_round_table.js:15 ctPlan:15e_round_table.js:18 ctDoms:15e_round_table.js:19 ctEdicts:15e_round_table.js:20 ctDomDone:15e_round_table.js:21 ctHold:15e_round_table.js:23 ctQueue:15e_round_table.js:25 ctDrawn:15e_round_table.js:27 ctView:15e_round_table.js:30 ctOpen:15e_round_table.js:35 ctReading:15e_round_table.js:39 ctVoter:15e_round_table.js:47 ctTurn:15e_round_table.js:48 ctGot:15e_round_table.js:50 ctBallot:15e_round_table.js:51 ctDrafts:15e_round_table.js:53 ctSealed:15e_round_table.js:54 ctMay:15e_round_table.js:56 ctRoom:15e_round_table.js:59 ctEff:15e_round_table.js:62 ctWrite:15e_round_table.js:69 ctShield:15e_round_table.js:77 ctScroll:15e_round_table.js:80 ctSeat:15e_round_table.js:100 ctDeclare:15e_round_table.js:107 ctFoot:15e_round_table.js:115 ctAsk:15e_round_table.js:126 ctDock:15e_round_table.js:129 ctPut:15e_round_table.js:132 ctEl:15e_round_table.js:134 ctFit:15e_round_table.js:138 ctRender:15e_round_table.js:149 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 authPlusOf:16_tally.js:14 authPlusOwn:16_tally.js:15 authPlusEnvoy:16_tally.js:16 resolveOpen:16_tally.js:18 intrigueKinds:16_tally.js:20 intrigueSilenced:16_tally.js:31 whisperPending:16_tally.js:32 intrigueRun:16_tally.js:34 tallyRun:16_tally.js:45 envLabel:16_tally.js:68 tsId:16_tally.js:69 tRow:16_tally.js:70 envSel:16_tally.js:71 amtSel:16_tally.js:72 envOf:16_tally.js:75 inSpend:16_tally.js:76 inSilOpts:16_tally.js:79 inSilRow:16_tally.js:80 intrigueHTML:16_tally.js:85 tallyHTML:16_tally.js:119 inTurn:16_tally.js:134 selVal:16_tally.js:135 puppetMax:16_tally.js:140 puppetUses:16_tally.js:141 puppetAdd:16_tally.js:142 courierSources:16_tally.js:152 courierUses:16_tally.js:153 courierUse:16_tally.js:154 silenceHit:16_tally.js:155 tallyTurn:16_tally.js:165 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsDealsOnly:17_diplo_step.js:12 dsCap:17_diplo_step.js:13 dsWho:17_diplo_step.js:14 dsAgreed:17_diplo_step.js:15 dsUsed:17_diplo_step.js:16 dsPartner:17_diplo_step.js:17 dsDone:17_diplo_step.js:18 dsAllDone:17_diplo_step.js:19 dsTreaties:17_diplo_step.js:21 dsTypes:17_diplo_step.js:29 dsFlag:17_diplo_step.js:32 dsSnap:17_diplo_step.js:34 dsRestore:17_diplo_step.js:37 dsCourt:17_diplo_step.js:41 dsCourtRefund:17_diplo_step.js:44 dsEmb:17_diplo_step.js:47 dsFailable:17_diplo_step.js:48 dsEmbDue:17_diplo_step.js:49 dsFail:17_diplo_step.js:50 applyTreaty:17_diplo_step.js:54 dsEnds:17_diplo_step.js:59 dsWarTargets:17_diplo_step.js:64 dsWar:17_diplo_step.js:66 dsClose:17_diplo_step.js:70 dsLog:17_diplo_step.js:71 dsOpenFrom:17_diplo_step.js:74 dsOffer:17_diplo_step.js:75 dsAccept:17_diplo_step.js:78 dsEnd:17_diplo_step.js:92 dsEmbHTML:17_diplo_step.js:100 diploStepHTML:17_diplo_step.js:106 aiDiploStep:17_diplo_step.js:151 allyPlan:17a_alliance.js:7 allyWhyNot:17a_alliance.js:12 allyJoin:17a_alliance.js:16 allyTidy:17a_alliance.js:22 allyLeave:17a_alliance.js:24 allyRights:17a_alliance.js:30 allyRightsDue:17a_alliance.js:31 allyWar:17a_alliance.js:32 allyRightsHTML:17a_alliance.js:33 allyOffered:17a_alliance.js:38 clashList:17b_clash.js:8 clashKey:17b_clash.js:10 clashSeat:17b_clash.js:11 clashOrd:17b_clash.js:12 clashPre:17b_clash.js:14 clashPost:17b_clash.js:18 clashRev:17b_clash.js:27 clashDrop:17b_clash.js:30 mergePart:17b_clash.js:36 clashClaims:17b_clash.js:41 clashHit:17b_clash.js:44 clashLosers:17b_clash.js:45 clashUndo:17b_clash.js:49 clashTick:17b_clash.js:58 clashFirst:17b_clash.js:64 clashSoft:17b_clash.js:65 clashFree:17b_clash.js:67 clashAhead:17b_clash.js:70 clashHexes:17b_clash.js:73 clashHex:17b_clash.js:75 clashFin:17b_clash.js:76 negBlank:18_negotiate.js:14 negs:18_negotiate.js:15 negDeals:18_negotiate.js:16 negPays:18_negotiate.js:17 negTurnsLeft:18_negotiate.js:20 negSettsOf:18_negotiate.js:22 negArmiesOf:18_negotiate.js:23 negArmyNear:18_negotiate.js:25 negSignOpts:18_negotiate.js:28 negEndOpts:18_negotiate.js:29 negSideProblems:18_negotiate.js:31 negProblems:18_negotiate.js:40 negHasTerms:18_negotiate.js:46 negSideTxt:18_negotiate.js:48 negText:18_negotiate.js:51 negMoveArmy:18_negotiate.js:56 negApply:18_negotiate.js:61 negPayments:18_negotiate.js:77 negAllies:18_negotiate.js:86 negAllyUsed:18_negotiate.js:87 negSiegeKey:18_negotiate.js:88 negSiegeTimer:18_negotiate.js:89 negOffer:18_negotiate.js:90 negOpenFor:18_negotiate.js:92 negAccept:18_negotiate.js:93 negDecline:18_negotiate.js:102 negSidePass:18_negotiate.js:105 negLapse:18_negotiate.js:107 negSackValue:18_negotiate.js:111 aiDealOK:18_negotiate.js:112 siegeLoseP:18_negotiate.js:121 aiBesiegerOffer:18_negotiate.js:126 aiSiegeOffer:18_negotiate.js:128 aiNegTick:18_negotiate.js:133 negSiegeDue:18_negotiate.js:139 negDraft:18_negotiate.js:150 negEditorHTML:18_negotiate.js:151 negSetPath:18_negotiate.js:168 negDockHTML:18_negotiate.js:181 hbWindow:18_negotiate.js:223 isHB:18_negotiate.js:225 hbBid:18_negotiate.js:226 hbBest:18_negotiate.js:227 hbPatron:18_negotiate.js:230 hbSign:18_negotiate.js:231 hbLapse:18_negotiate.js:233 hbBreak:18_negotiate.js:234 aiHBBid:18_negotiate.js:237 feelStill:19_feel.js:10 feelMap:19_feel.js:11 feelLive:19_feel.js:12 feelWardHex:19_feel.js:15 feelHoldHex:19_feel.js:16 feelSrcHex:19_feel.js:20 feelYield:19_feel.js:27 feelFloat:19_feel.js:40 feelProc:19_feel.js:49 feelIncome:19_feel.js:53 feelRes:19_feel.js:61 feelFrame:19_feel.js:66 feelHud:19_feel.js:68 feelBox:19_feel.js:79 feelHold:19_feel.js:83 feelLeave:19_feel.js:84 feelOpen:19_feel.js:88 feelRoom:19_feel.js:90 feelLine:19_feel.js:92 feelAge:19_feel.js:95 feelNews:19_feel.js:99 logNow:19_feel.js:106 courtSteps:19_feel.js:110 feelPic:19_feel.js:118 feelMid:19_feel.js:120 feelCourt:19_feel.js:122 feelCourtEnd:19_feel.js:135 feelTick:19_feel.js:138 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:48 dedupeIds:20_state.js:75 activeBoard:20_state.js:77 reindex:20_state.js:78 pActive:20_state.js:91 dmgMark:20_state.js:93 dmgSrc:20_state.js:94 dmgSrcOf:20_state.js:95 chainOK:20_state.js:97 ignHas:20_state.js:101 flagState:20_state.js:102 ignBtn:20_state.js:107 ignNote:20_state.js:110 unlockStatus:20_state.js:116 nameHit:20_state.js:127 missTxt:20_state.js:128 recomputePC:20_state.js:130 buildTimerMod:20_state.js:135 timerMod:20_state.js:136 withBuildMod:20_state.js:143 pursuitBaseTime:20_state.js:144 infraBaseTime:20_state.js:145 repairTime:20_state.js:147 razeRepair:20_state.js:149 razeTime:20_state.js:150 razeMark:20_state.js:151 pursuitBuildTime:20_state.js:152 infraBuildTime:20_state.js:153 buildNote:20_state.js:154 settBaseTime:20_state.js:155 settBuildTime:20_state.js:156 itm:20_state.js:157 infraOn:20_state.js:158 checkinAct:20_state.js:160 gameStarted:20_state.js:161 glogTurn:20_state.js:165 glogSea:20_state.js:166 glogPush:20_state.js:167 glogSync:20_state.js:171 insolvent:20_state.js:174 insolvencyCheck:20_state.js:175 tGold:20_state.js:178 boardOwnerName:20_state.js:183 empTimers:20_state.js:187 empEconomy:20_state.js:188 empEdicts:20_state.js:193 empPO:20_state.js:194 immuneStrainIn:20_state.js:212 siegeStrains:20_state.js:216 endMax:20_state.js:218 capEnd:20_state.js:219 effStrained:20_state.js:220 empArmies:20_state.js:221 endRow:20_state.js:228 boardEndTurn:20_state.js:231 stepRealmTimer:20_state.js:235 siegePays:20_state.js:240 siegeIncome:20_state.js:242 siegeFatigue:20_state.js:246 siegeRouts:20_state.js:253 tickRealm:20_state.js:270 expireBlocks:20_state.js:273 restArmies:20_state.js:275 unstrainLifted:20_state.js:277 empirePhase:20_state.js:278 tickTimers:20_state.js:319 facTypeBonus:20_state.js:328 pursuitUpkeep:20_state.js:331 withBoard:20_state.js:334 pcOf:20_state.js:337 setOnline:20_state.js:354 clone:20_state.js:364 jeq:20_state.js:365 isObj:20_state.js:366 merge3:20_state.js:368 idList:20_state.js:383 mergeIdList:20_state.js:384 stMerge:20_state.js:396 splitD:20_state.js:398 joinD:20_state.js:404 save:20_state.js:431 saveIfDirty:20_state.js:440 editing:20_state.js:475 cvar:20_state.js:495 fmt:20_state.js:496 cap:20_state.js:497 settUnbuilt:20_state.js:501 unbuiltMeta:20_state.js:502 settMeta:20_state.js:503 capWards:20_state.js:505 hamletOn:20_state.js:506 pinSettCell:20_state.js:507 settExpand:20_state.js:508 settFinish:20_state.js:509 settTier:20_state.js:512 occupants:20_state.js:513 hamletOK:20_state.js:514 hamletRoot:20_state.js:517 hamletFits:20_state.js:520 effList:20_state.js:529 effLabel:20_state.js:534 exemptionsOf:20_state.js:535 wardExemptions:20_state.js:544 isFreeRider:20_state.js:545 wardCapOf:20_state.js:547 wardUse:20_state.js:548 needsChain:20_state.js:558 canPlace:20_state.js:561 hamletRepeat:20_state.js:582 setupHamletOK:20_state.js:585 setupHamletOpts:20_state.js:586 setupRawOK:20_state.js:589 setupHoldFlags:20_state.js:590 capitalSett:20_state.js:604 setCapital:20_state.js:605 isCityPlus:20_state.js:607 dbActive:20_state.js:608 standingKey:20_state.js:614 armStanding:20_state.js:615 armStartStandings:20_state.js:620 capBonus:20_state.js:625 eraCapBase:20_state.js:626 eraCap:20_state.js:627 settCount:20_state.js:629 capSrc:20_state.js:630 cityCount:20_state.js:631 eraAllows:20_state.js:633 metroWhy:20_state.js:642 rslug:20_state.js:648 dsOverList:20_state.js:651 dsOverFlags:20_state.js:658 dsAudit:20_state.js:664 dsAuditStale:20_state.js:668 boardFlags:20_state.js:669 onBoard:20_state.js:708 scopeOf:20_state.js:710 realmHolder:20_state.js:711 wonderRacing:20_state.js:713 wonderBuilding:20_state.js:715 wonderStart:20_state.js:716 wonderTaken:20_state.js:721 wonderRace:20_state.js:724 scopeBlock:20_state.js:734 nextTier:20_state.js:739 autoFill:20_state.js:741 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:187 tip:30_empire.js:189 itemRow:30_empire.js:190 flash:30_empire.js:200 addInfraByName:30_empire.js:202 placeHolding:30_empire.js:209 addItem:30_empire.js:230 removeInstance:30_empire.js:241 addPursuitByName:30_empire.js:242 moveInstance:30_empire.js:243 infraReqToks:30_empire.js:259 infraTokStatus:30_empire.js:265 infraReqStatus:30_empire.js:279 infraValid:30_empire.js:284 infraActive:30_empire.js:291 infraReqLinesHTML:30_empire.js:292 masteryInfraToks:30_empire.js:296 masteryInfraHTML:30_empire.js:297 annotReqTok:30_empire.js:304 optionMet:30_empire.js:309 reqStatus:30_empire.js:317 instStatus:30_empire.js:324 chainLine:30_empire.js:331 simpleReq:30_empire.js:340 simpleReqHTML:30_empire.js:352 computeEarned:30_empire.js:360 atomEl:30_empire.js:378 FX_CHIP_TEST:30_empire.js:391 fxParts:30_empire.js:392 effectView:30_empire.js:394 atomsBlock:30_empire.js:405 empEdit:30_empire.js:421 batOver:30_empire.js:424 render:30_empire.js:425 renderTopBar:30_empire.js:487 toggleEmpty:30_empire.js:540 sfxNorm:30_empire.js:549 sfxLabel:30_empire.js:550 settFx:30_empire.js:560 settFxPanel:30_empire.js:583 renderPursuitBoard:30_empire.js:590 wardPiles:30_empire.js:701 wardGrid:30_empire.js:713 unitFor:30_empire.js:740 tryMove:30_empire.js:745 scrollHost:30_empire.js:779 dropTargetAt:30_empire.js:780 clearDropHL:30_empire.js:788 armDrag:30_empire.js:789 beginDrag:30_empire.js:806 dragMove:30_empire.js:820 dragEnd:30_empire.js:832 herPicker:30_empire.js:841 factionFree:30_empire.js:855 herOn:30_empire.js:859 setFaction:30_empire.js:860 facGearFlags:30_empire.js:869 armyTokHolder:30_empire.js:876 armyTokNamed:30_empire.js:877 factionFlags:30_empire.js:878 cultureFactions:30_empire.js:896 facOffered:30_empire.js:904 facPicker:30_empire.js:906 culSelectHTML:30_empire.js:924 domStripe:30_empire.js:930 cultureOf:30_empire.js:932 holdDom:30_empire.js:933 cultureSet:30_empire.js:937 cultureKeep:30_empire.js:942 cultureInfra:30_empire.js:945 derivedCulture:30_empire.js:950 nameCulture:30_empire.js:952 usedSettNames:30_empire.js:954 genPlaceName:30_empire.js:955 nameSett:30_empire.js:961 nameAllSetts:30_empire.js:963 renderFaction:30_empire.js:964 dukeCtl:30_empire.js:974 timerCtl:30_empire.js:975 placementSelect:30_empire.js:981 contribAcc:30_empire.js:996 contribChips:30_empire.js:999 accChips:30_empire.js:1000 pursuitDetail:30_empire.js:1008 quickChip:30_empire.js:1032 buildsIntoRow:30_empire.js:1036 nextLinksHTML:30_empire.js:1038 pursuitTable:30_empire.js:1046 foldKey:30_empire.js:1074 holdOpen:30_empire.js:1075 holdToggle:30_empire.js:1076 pursuitCard:30_empire.js:1079 renderInfraSection:30_empire.js:1171 infraStacks:30_empire.js:1225 infraSummaryEl:30_empire.js:1234 armyUnlocks:30_empire.js:1246 unlockedShieldTiers:30_empire.js:1282 tierOK:30_empire.js:1286 tokText:30_empire.js:1288 gloss:30_empire.js:1289 glossLookup:30_empire.js:1298 openModal:30_empire.js:1308 closeModal:30_empire.js:1312 dispTags:30_empire.js:1314 kwChipHTML:30_empire.js:1317 esc:30_empire.js:1318 inspectKeyword:30_empire.js:1319 inspectItem:30_empire.js:1341 itemBodyHtml:30_empire.js:1350 optionList:30_empire.js:1368 secondaryOptions:30_empire.js:1385 secondaryValue:30_empire.js:1394 setSecondary:30_empire.js:1395 secondaryField:30_empire.js:1396 loadoutFields:30_empire.js:1405 canDualWield:30_empire.js:1426 weaponForbids:30_empire.js:1428 fixWeaponNotes:30_empire.js:1430 renderArmy:30_empire.js:1433 armyCard:30_empire.js:1466 reqMet:30_empire.js:1560 lanceOnlyOK:30_empire.js:1564 weaponUnlockMet:30_empire.js:1565 moraleBase:30_empire.js:1567 importRules:30_empire.js:1570 armyKitToks:30_empire.js:1577 armyImportSupply:30_empire.js:1585 eraArmyCost:30_empire.js:1590 armyUpkeep:30_empire.js:1591 armySupplyGross:30_empire.js:1593 musterSupply:30_empire.js:1598 raiseCost:30_empire.js:1600 retinueSwapCharge:30_empire.js:1601 moraleCap:30_empire.js:1605 moraleStanding:30_empire.js:1608 moralePO:30_empire.js:1611 effMorale:30_empire.js:1613 isRouted:30_empire.js:1614 armyVals:30_empire.js:1617 armyStats:30_empire.js:1625 noUpkeepTiers:30_empire.js:1659 holdsActive:30_empire.js:1661 playersWithout:30_empire.js:1663 winterHoldUp:30_empire.js:1667 settUp:30_empire.js:1669 infraMult:30_empire.js:1672 infraPer:30_empire.js:1673 winterInfraUp:30_empire.js:1674 winterSupply:30_empire.js:1675 calcMetrics:30_empire.js:1676 computeTotals:30_empire.js:1757 poTaxMod:30_empire.js:1788 poUpkeepMod:30_empire.js:1794 taxPlus:30_empire.js:1797 winterTax:30_empire.js:1798 occupyTaxOnly:30_empire.js:1806 settInside:30_empire.js:1807 settTax:30_empire.js:1808 tradeIncome:30_empire.js:1811 tradeOwn:30_empire.js:1812 tradeRaw:30_empire.js:1823 goldBreak:30_empire.js:1839 treasLive:30_empire.js:1861 fmtK:30_empire.js:1863 renderGlog:30_empire.js:1865 goldBreakHTML:30_empire.js:1872 goldBreakTxt:30_empire.js:1876 seasonNet:30_empire.js:1877 declineEra:30_empire.js:1886 syncCollapse:30_empire.js:1887 declineTurn:30_empire.js:1889 declineRow:30_empire.js:1890 declineArmies:30_empire.js:1891 declineSupplyGold:30_empire.js:1893 declineGold:30_empire.js:1895 seasonEcon:30_empire.js:1898 seasonBase:30_empire.js:1902 yearBase:30_empire.js:1905 seasonStart:30_empire.js:1907 seaFx:30_empire.js:1910 husbandryGoldFor:30_empire.js:1914 SEASON_DBL_TIER:30_empire.js:1921 tierGoldFor:30_empire.js:1923 seasonDblGold:30_empire.js:1930 SEASON_DBL_TYPE:30_empire.js:1931 boardMetrics:30_empire.js:1932 poCurKey:30_empire.js:1940 poBandName:30_empire.js:1941 poActiveKeys:30_empire.js:1943 poBandImmune:30_empire.js:1947 poActiveEffects:30_empire.js:1948 poImmune:30_empire.js:1955 poDoubled:30_empire.js:1956 renderPO:30_empire.js:1958 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:72 planSteps:35_plan.js:74 planSort:35_plan.js:75 planAdd:35_plan.js:78 planPanel:35_plan.js:81 planPickHTML:35_plan.js:109 planMarks:35_plan.js:110 planCls:35_plan.js:111 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:53 influenceTotal:40_realm_data.js:58 poModRows:40_realm_data.js:61 totTipSimple:40_realm_data.js:101 totTip:40_realm_data.js:104 epSources:40_realm_data.js:115 topSuz:40_realm_data.js:128 royalMarriage:40_realm_data.js:131 sameAlliance:40_realm_data.js:136 poFloor:40_realm_data.js:139 applyPOFloor:40_realm_data.js:140 epRows:40_realm_data.js:141 poModTotal:40_realm_data.js:157 dpButtons:40_realm_data.js:158 dpNextHTML:40_realm_data.js:162 renderDP:40_realm_data.js:166 dpSpend:40_realm_data.js:169 renderMiniStand:40_realm_data.js:176 renderInfluence:40_realm_data.js:190 renderPOMods:40_realm_data.js:194 siegeState:40_realm_data.js:206 siegeCalc:40_realm_data.js:207 siegeHTML:40_realm_data.js:225 realmTimers:40_realm_data.js:240 timerAddHTML:40_realm_data.js:241 boardTimerRows:40_realm_data.js:245 siegeResolveHTML:40_realm_data.js:251 siegeCapture:40_realm_data.js:263 siegeSack:40_realm_data.js:268 siegeWonHTML:40_realm_data.js:275 activeTimersHTML:40_realm_data.js:284 seasonsHTML:40_realm_data.js:290 costsHTML:40_realm_data.js:293 wireDashExtras:40_realm_data.js:296 renderDash:40_realm_data.js:321 domBand:40_realm_data.js:324 mods:40_realm_data.js:327 diplo:40_realm_data.js:332 pk:40_realm_data.js:333 isVassal:40_realm_data.js:335 vassalsOf:40_realm_data.js:336 effPair:40_realm_data.js:337 pairOf:40_realm_data.js:340 pname:40_realm_data.js:341 allianceLabel:40_realm_data.js:342 pboard:40_realm_data.js:343 hasRoad:40_realm_data.js:345 tradeBorders:40_realm_data.js:350 tradeRoutes:40_realm_data.js:354 tradeOpen:40_realm_data.js:359 tradePartners:40_realm_data.js:360 tradeVia:40_realm_data.js:361 tradeLinkNo:40_realm_data.js:362 tradeNo:40_realm_data.js:363 eraRank:40_realm_data.js:365 allianceEra:40_realm_data.js:366 allianceMax:40_realm_data.js:370 allianceMembers:40_realm_data.js:371 allianceRoom:40_realm_data.js:373 allianceOK:40_realm_data.js:375 pairFlags:40_realm_data.js:376 dStatus:40_realm_data.js:384 diploHTML:40_realm_data.js:387 swWhyNot:40_realm_data.js:448 wireDiplo:40_realm_data.js:450 ripThr:50_battle.js:7 pzThr:50_battle.js:8 dpThr:50_battle.js:9 trigTxt:50_battle.js:12 newSide:50_battle.js:16 battle:50_battle.js:17 bq:50_battle.js:19 bqSideKey:50_battle.js:22 bqAdd:50_battle.js:23 bqSideName:50_battle.js:25 bqLoad:50_battle.js:28 sideHex:50_battle.js:32 bqStart:50_battle.js:36 hardcore:50_battle.js:43 banLO:50_battle.js:44 banEquip:50_battle.js:45 banWild:50_battle.js:46 banOpt:50_battle.js:48 banArmyAt:50_battle.js:49 banditArmy:50_battle.js:50 spoilsMul:50_battle.js:57 spoilsVs:50_battle.js:58 campStartGold:50_battle.js:61 banditEra:50_battle.js:62 armBandits:50_battle.js:63 sideArmy:50_battle.js:70 blog:50_battle.js:75 d10:50_battle.js:76 seizeForced:50_battle.js:77 facCombat:50_battle.js:80 apMod:50_battle.js:95 sideUnlocks:50_battle.js:99 sideUnlocks0:50_battle.js:101 sideDomains:50_battle.js:107 standingFxOf:50_battle.js:108 hasArmyTok:50_battle.js:113 g2h:50_battle.js:115 g2hPair:50_battle.js:117 r2n:50_battle.js:119 eqWName:50_battle.js:120 eqOptions:50_battle.js:121 eqCode:50_battle.js:135 eqNow:50_battle.js:138 dualOn:50_battle.js:142 eqWeapon:50_battle.js:143 tacAllowedW:50_battle.js:155 tacAllowedW0:50_battle.js:161 tacAllowedT:50_battle.js:167 tacAllowed:50_battle.js:170 fbFirstOK:50_battle.js:175 tacTooEarly:50_battle.js:176 hillNoFB:50_battle.js:178 tacOK:50_battle.js:179 tacWhyNot:50_battle.js:180 randomTacticPool:50_battle.js:181 rngShield:50_battle.js:185 sideCalc:50_battle.js:187 pickKey:50_battle.js:395 picksBlank:50_battle.js:396 viewerSide:50_battle.js:397 banditRollTactic:50_battle.js:422 sideSwaps:50_battle.js:426 mdLite:50_battle.js:441 fmtModLong:50_battle.js:443 tacEffTxt:50_battle.js:447 blunTxt:50_battle.js:448 initLineHTML:50_battle.js:449 fmtMod:50_battle.js:450 dieRow:50_battle.js:455 rollNeed:50_battle.js:457 rollHTML:50_battle.js:458 battleSprites:50_battle.js:466 dsTip:50_battle.js:475 datasheetHTML:50_battle.js:476 pickDue:50_battle.js:617 pickSide:50_battle.js:619 pickShared:50_battle.js:620 tacEntryHTML:50_battle.js:622 tacticPickHTML:50_battle.js:624 whatIf:50_battle.js:658 recFx:50_battle.js:662 woundChance:50_battle.js:665 tacPair:50_battle.js:672 cellMotifs:50_battle.js:681 tacCells:50_battle.js:687 tacCardBody:50_battle.js:688 tacDetailHTML:50_battle.js:703 tcpSide:50_battle.js:719 tcpNotes:50_battle.js:726 tacPrintHTML:50_battle.js:730 tcpFold:50_battle.js:738 rollGuideHTML:50_battle.js:741 narrPl:50_battle.js:774 narrDisp:50_battle.js:775 narrate:50_battle.js:776 rollMeta:50_battle.js:782 chronicleHTML:50_battle.js:795 sideHTML:50_battle.js:798 fatigueImmune:50_battle.js:821 outBefore:50_battle.js:824 fatiguesNow:50_battle.js:827 endLoss:50_battle.js:830 sideNm:50_battle.js:831 sideFear:50_battle.js:838 bFlow:50_battle.js:840 instantPanic:50_battle.js:888 actionsHTML:50_battle.js:890 battleOwed:50_battle.js:921 battleOutcome:50_battle.js:927 resultHTML:50_battle.js:934 sideTile:50_battle.js:948 onHill:50_battle.js:951 onGrass:50_battle.js:952 seizeDefault:50_battle.js:954 seizeAuto:50_battle.js:956 seizeHTML:50_battle.js:957 bCmdHTML:50_battle.js:964 tacEdge:50_battle.js:972 tacticExplainHTML:50_battle.js:978 battleRulesHTML:50_battle.js:992 renderBattle:50_battle.js:997 battleGlanceHTML:50_battle.js:1045 incoming:50_battle.js:1085 glPush:50_battle.js:1090 roll:50_battle.js:1091 rollCore:50_battle.js:1097 autoApplyCas:50_battle.js:1182 cleaveN:50_battle.js:1185 addCleave:50_battle.js:1186 ripN:50_battle.js:1187 addRip:50_battle.js:1188 setPendCas:50_battle.js:1190 pendCas:50_battle.js:1191 ripCasN:50_battle.js:1193 applyCasNow:50_battle.js:1194 applyCas:50_battle.js:1196 rollBreak:50_battle.js:1198 brkPending:50_battle.js:1202 rollBreakBtn:50_battle.js:1203 panicOwed:50_battle.js:1206 endSkirmish:50_battle.js:1209 battleEnds:50_battle.js:1232 endWhenDecided:50_battle.js:1235 endBattle:50_battle.js:1237 wireBattle:50_battle.js:1326 rnName:50_battle.js:1391 edictTimerLen:50_battle.js:1393 edictChoices:50_battle.js:1395 edictHeldNow:50_battle.js:1404 edictScored:50_battle.js:1408 edictCount:50_battle.js:1409 warLosses:50_battle.js:1414 siegeLost:50_battle.js:1415 warWeary:50_battle.js:1417 renownLost:50_battle.js:1418 renownNote:50_battle.js:1420 edictScoredTotal:50_battle.js:1421 edictTotal:50_battle.js:1422 sideScores:50_battle.js:1426 edictOwners:50_battle.js:1431 bumpRenown:50_battle.js:1432 edictRenown:50_battle.js:1434 edictCond:50_battle.js:1442 reachCounts:50_battle.js:1448 reachLeads:50_battle.js:1450 edictEnd:50_battle.js:1451 foundedCities:50_battle.js:1454 edictHeld:50_battle.js:1455 edictBuyable:50_battle.js:1463 edictBuy:50_battle.js:1464 edictPend:50_battle.js:1465 edictIsPending:50_battle.js:1466 edictDone:50_battle.js:1468 edictPer:50_battle.js:1470 edictClosed:50_battle.js:1472 edictSpent:50_battle.js:1475 edictTick:50_battle.js:1477 srcKind:50_battle.js:1488 duressCounts:50_battle.js:1489 duressMark:50_battle.js:1490 duressStart:50_battle.js:1495 duressTick:50_battle.js:1498 duressShow:50_battle.js:1505 poModBy:50_battle.js:1509 edictTaken:50_battle.js:1516 edictWatch:50_battle.js:1517 checkEdicts:50_battle.js:1523 edictNewsText:50_battle.js:1536 edictBoardHTML:50_battle.js:1537 wireEdicts:50_battle.js:1568 currentEra:50_battle.js:1582 pMark:50_battle.js:1590 domTrackHTML:50_battle.js:1592 standingEffectsHTML:50_battle.js:1601 renderRenown:50_battle.js:1614 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:63 bfWide:52_battlefield.js:70 bfCamp:52_battlefield.js:72 bfBuild:52_battlefield.js:76 bfState:52_battlefield.js:90 bfQ:52_battlefield.js:95 bfQRun:52_battlefield.js:98 bfLeave:52_battlefield.js:102 bfMount:52_battlefield.js:108 bfRefresh:52_battlefield.js:116 bfFrontAdv:52_battlefield.js:122 bfAdvance:52_battlefield.js:123 bfLayout:52_battlefield.js:126 bfLaySig:52_battlefield.js:143 bfUpdate:52_battlefield.js:144 bfGear:52_battlefield.js:162 bfFeedPaint:52_battlefield.js:169 bfToast:52_battlefield.js:173 bfDefLine:52_battlefield.js:179 bfReportFloats:52_battlefield.js:185 bfSeen:52_battlefield.js:191 bfFx:52_battlefield.js:193 W_heal:52_battlefield.js:195 bfShards:52_battlefield.js:201 bfAnim:52_battlefield.js:208 bfFloat:52_battlefield.js:210 bfPick:52_battlefield.js:217 bfEffects:52_battlefield.js:227 bfShotTime:52_battlefield.js:279 bfShot:52_battlefield.js:280 sgOn:52_simple_gear.js:6 sgKitOf:52_simple_gear.js:7 sgKeys:52_simple_gear.js:19 sgOptions:52_simple_gear.js:24 sgWorth:52_simple_gear.js:35 sgPick:52_simple_gear.js:37 sgItems:52_simple_gear.js:39 sgSet:52_simple_gear.js:44 sgFields:52_simple_gear.js:46 sgSync:52_simple_gear.js:53 sgSyncAll:52_simple_gear.js:60 sgAiKit:52_simple_gear.js:62 autoHome:53_autobattle.js:9 autoOn:53_autobattle.js:12 autoSet:53_autobattle.js:13 autoKick:53_autobattle.js:14 autoBusy:53_autobattle.js:15 autoStep:53_autobattle.js:16 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:14 aiNoteHidden:55_ai.js:15 aiNoteShown:55_ai.js:16 aiWarReserve:55_ai.js:28 aiCashMargin:55_ai.js:33 aiCashOutlook:55_ai.js:34 aiMem:55_ai.js:39 aiRel:55_ai.js:40 aiRelAdd:55_ai.js:41 aiLearn:55_ai.js:43 aiStandSteps:55_ai.js:55 aiPathCfg:55_ai.js:71 aiSeatKnobs:55_ai.js:72 aiLean:55_ai.js:74 aiDPCost:55_ai.js:78 aiPlan:55_ai.js:83 aiTroopRank:55_ai.js:93 aiWantArmies:55_ai.js:95 aiWarFirst:55_ai.js:98 aiTroopChainBias:55_ai.js:100 aiGearChain:55_ai.js:101 aiChainsN:55_ai.js:111 aiGearFirstOk:55_ai.js:116 aiExtraChains:55_ai.js:118 aiChainNow:55_ai.js:120 aiChainStand:55_ai.js:123 aiFreeWards:55_ai.js:126 aiReserved:55_ai.js:129 aiNextMonument:55_ai.js:131 aiDoubtMatch:55_ai.js:135 aiStandGoals:55_ai.js:143 aiPickDomain:55_ai.js:155 aiSpendDP:55_ai.js:161 aiCouncilPick:55_ai.js:164 aiEraAllows:55_ai.js:176 aiFoe:55_ai.js:178 aiFriend:55_ai.js:180 aiHoldNet:55_ai.js:185 aiHoldPO:55_ai.js:190 aiDoubtCovered:55_ai.js:192 aiHoldValue:55_ai.js:193 aiBuildEcon:55_ai.js:195 aiMonOff:55_ai.js:196 aiFaithFloor:55_ai.js:198 aiBuildPick:55_ai.js:199 aiImprovePick:55_ai.js:204 aiTreatyType:55_ai.js:209 aiWarEdge:55_ai.js:221 aiTributeAsk:55_ai.js:228 aiTributeYield:55_ai.js:229 aiTributeResolve:55_ai.js:230 aiNegPrice:55_ai.js:237 aiNegOffer:55_ai.js:240 aiNegAccept:55_ai.js:243 aiWarGoing:55_ai.js:246 aiTreatyAccept:55_ai.js:248 aiApplyTreaty:55_ai.js:258 aiOffensive:55_ai.js:265 aiImportY:55_ai.js:267 ngBest:55_ai.js:274 ngU:55_ai.js:280 ngGain:55_ai.js:283 aiKit:55_ai.js:291 aiRetStrength:55_ai.js:309 aiGearRank:55_ai.js:311 aiOutfit:55_ai.js:318 aiMoveTargets:55_ai.js:354 aiMovable:55_ai.js:360 aiSiegeWin:55_ai.js:371 aiJoinWant:55_ai.js:376 aiJoinFit:55_ai.js:377 aiWarFit:55_ai.js:378 aiSpine:55_ai.js:402 aiKitOf:55_ai.js:407 aiProofOf:55_ai.js:410 aiHitRate:55_ai.js:411 aiFightValue:55_ai.js:417 aiWinChance:55_ai.js:423 aiHuntOk:55_ai.js:428 aiBeats:55_ai.js:430 aiInstUsed:55_ai.js:433 aiPicked:55_ai.js:435 aiNeedsWard:55_ai.js:437 aiMoveAct:55_ai.js:442 aiActCost:55_ai.js:443 aiBanditRef:55_ai.js:445 aiGearNeed:55_ai.js:448 aiHomeThreats:55_ai.js:451 aiCanGo:55_ai.js:460 aiDefKeep:55_ai.js:462 aiMoveTo:55_ai.js:466 aiDangerCamps:55_ai.js:474 aiShelter:55_ai.js:480 aiDefend:55_ai.js:490 aiDisband:55_ai.js:512 aiRetire:55_ai.js:516 aiEngageSize:55_ai.js:524 aiMove:55_ai.js:526 aiFollowMove:55_ai.js:579 aiFollowPending:55_ai.js:586 aiSallies:55_ai.js:591 aiFallbackMuster:55_ai.js:601 aiPrioW:55_ai.js:607 aiScore:55_ai.js:608 aiSurvival:55_ai.js:611 aiAuthPlus:55_ai.js:619 aiPassChance:55_ai.js:620 aiArch:55_ai.js:628 aiStyle:55_ai.js:632 aiGearGain:55_ai.js:634 aiHoldTags:55_ai.js:641 aiActTags:55_ai.js:655 aiFaithNeed:55_ai.js:672 aiBanditThreat:55_ai.js:681 aiBanditNear:55_ai.js:688 aiTend:55_ai.js:695 aiStable:55_ai.js:705 aiWarThreat:55_ai.js:707 aiCunningTarget:55_ai.js:710 aiSit:55_ai.js:715 aiPillageWorth:55_ai.js:730 aiCandidates:55_ai.js:733 aiWinterAdd:55_ai.js:891 aiIntents:55_ai.js:896 aiDeclare:55_ai.js:906 aiPlanFor:55_ai.js:912 aiPerform:55_ai.js:914 aiVoteWant:55_ai.js:949 aiVoteOk:55_ai.js:963 aiTallyReserve:55_ai.js:969 aiVoteAll:55_ai.js:975 aiTacticEval:55_ai.js:988 aiTacticU:55_ai.js:994 aiFallBackAt:55_ai.js:1001 aiTacticStance:55_ai.js:1002 aiPickTactic:55_ai.js:1015 aiBattleTick:55_ai.js:1027 bqSideAI:55_ai.js:1036 bqAiOnly:55_ai.js:1037 aiAutoBattle:55_ai.js:1038 aiSlotTurn:55_ai.js:1085 aiEdgeDist:55_ai.js:1098 aiClearOutlaw:55_ai.js:1099 aiDeploy:55_ai.js:1103 aiSetupValue:55_ai.js:1118 aiSetupHoldings:55_ai.js:1119 aiSetupTick:55_ai.js:1125 aiSettleWant:55_ai.js:1145 aiSettleOK:55_ai.js:1148 aiSettleNow:55_ai.js:1153 aiHasSettleSite:55_ai.js:1157 aiPlaceSetts:55_ai.js:1159 aiStartReinforce:55_ai.js:1176 aiTick:55_ai.js:1181 aiAfterRender:55_ai.js:1214 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardPlay:56_ai_hard.js:44 aiHardDPLeft:56_ai_hard.js:48 aiHardNeeds:56_ai_hard.js:52 aiHardGapTo:56_ai_hard.js:58 aiHardGoals:56_ai_hard.js:65 aiHardEst:56_ai_hard.js:72 aiHardRival:56_ai_hard.js:75 aiHardRace:56_ai_hard.js:76 aiHardSovRival:56_ai_hard.js:80 aiHardStratEval:56_ai_hard.js:81 aiHardStrat:56_ai_hard.js:115 aiHardPlan:56_ai_hard.js:122 aiHardPickDomain:56_ai_hard.js:128 aiHardReserve:56_ai_hard.js:139 aiHardYearGold:56_ai_hard.js:143 aiHardWorth:56_ai_hard.js:161 aiHardDefCut:56_ai_hard.js:185 aiHardRivalDoubt:56_ai_hard.js:193 capitalOfP:56_ai_hard.js:264 aiSiegeChoice:56_ai_hard.js:268 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:14 aiTemper:58_ai_temper.js:19 aiCunSide:58_ai_temper.js:35 aiLeader:58_ai_temper.js:40 aiHarm:58_ai_temper.js:42 aiAffinity:58_ai_temper.js:49 aiTargetWhy:58_ai_temper.js:63 aiCapitalOdds:58_ai_temper.js:86 aiEarlyWar:58_ai_temper.js:135 aiWarFoe:58_ai_temper.js:136 aiWarReady:58_ai_temper.js:138 aiTroopChain:58_ai_temper.js:175 aiMeansWar:58_ai_temper.js:249 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:5 aiPunish:59b_ai_alliance.js:25 aiAllyLeft:59b_ai_alliance.js:30 aiAllyLeaves:59b_ai_alliance.js:35 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:122 aiEnvoyPre:59e_ai_extras.js:167 aiWarSince:59f_ai_peace.js:12 aiWarLen:59f_ai_peace.js:14 aiWarHome:59g_ai_war_effort.js:29 aiSiegeGain:59g_ai_war_effort.js:43 aiSiegePaid:59g_ai_war_effort.js:46 aiSiegeTimeOn:59g_ai_war_effort.js:48 aiSiegeHolds:59g_ai_war_effort.js:51 aiWarHomeOk:59g_ai_war_effort.js:56 aiWarRebuild:59g_ai_war_effort.js:58 aiSupplySaved:59g_ai_war_effort.js:70 aiOutmatched:59g_ai_war_effort.js:90 aiPlayCfg:59h_ai_hard_plays.js:17 aiPlaysOf:59h_ai_hard_plays.js:19 aiSideKey:59h_ai_hard_plays.js:38 aiSides:59h_ai_hard_plays.js:40 aiSideLead:59h_ai_hard_plays.js:42 aiSWOn:59h_ai_hard_plays.js:61 aiSWMay:59h_ai_hard_plays.js:62 aiSWTarget:59h_ai_hard_plays.js:64 aiOddsC:59i_ai_envoy_odds.js:22 aiVoteShare:59i_ai_envoy_odds.js:25 aiDoubtRoom:59j_ai_doubt_room.js:11 aiWinSide:59k_ai_win_odds.js:27 aiWinFx:59k_ai_win_odds.js:34 aiMoralePass:59k_ai_win_odds.js:47 aiWinFeat:59k_ai_win_odds.js:50 aiAimless:59l_ai_po_era.js:14 aiWarReach:59m_ai_war_reach.js:12 aiWarStage:59m_ai_war_reach.js:27 aiExtortTarget:59o_ai_extort_targets.js:9 aiSetExtortTargets:59o_ai_extort_targets.js:11 aiImmUnrest:59p_ai_unrest_path.js:21 aiPOGain:59p_ai_unrest_path.js:22 aiInfraPO:59p_ai_unrest_path.js:27 aiUnrestCand:59p_ai_unrest_path.js:28 aiUnrestChain:59p_ai_unrest_path.js:34 aiBeaconDrain:59q_ai_beacon.js:10 aiEC:59r_ai_edict_check.js:14 settEdictVal:59r_ai_edict_check.js:17 aiEdictLeader:59r_ai_edict_check.js:20 aiSlotRank:59s_ai_host_slot.js:8 aiSlotClaims:59s_ai_host_slot.js:10 aiSlotBarred:59s_ai_host_slot.js:19 aiBWCfg:59t_ai_board_worth.js:22 aiBWOn:59t_ai_board_worth.js:23 aiBWSit:59t_ai_board_worth.js:26 aiBWClause:59t_ai_board_worth.js:39 aiBoardWorth:59t_ai_board_worth.js:163 aiStandCfg:59u_ai_stand_worth.js:17 aiStandClause:59u_ai_stand_worth.js:19 aiStandWorth:59u_ai_stand_worth.js:44 aiForcedLead:59x_ai_force_lead.js:8 aiHomeForce:59z_ai_order.js:17 aiDomCapCfg:59zz_ai_domain_cap.js:6 aiDomCap:59zz_ai_domain_cap.js:8 aiDomCult:59zz_ai_domain_cap.js:25 aiDomGoal:59zz_ai_domain_cap.js:26 aiFosterRoom:59zzz_ai_foster_room.js:5 aiFallConvert:59zzzz_ai_convert.js:13 aiGameTurnsLeft:59zzzz_ai_convert.js:16 aiFallPick:59zzzz_ai_convert.js:19 aiPODrift:59zzzz_ai_convert.js:46 aiConvertsOf:59zzzz_ai_convert.js:48 aiSiegeDoomed:59zzzz_ai_sacristy.js:6 aiHarnessChain:59zzzzzz_ai_identity_chains.js:11 aiTroopGated:59zzzzzz_ai_identity_chains.js:23 aiPrudCfg:59zzzzzzz_ai_prudence.js:15 aiTurnIncome:59zzzzzzz_ai_prudence.js:17 aiDeclineReserve:59zzzzzzz_ai_prudence.js:19 aiRichArm:59zzzzzzz_ai_prudence.js:29 aiThinForDecline:59zzzzzzz_ai_prudence.js:35 aiSoloCfg:59zzzzzzzz_ai_solo.js:17 aiSoloDom:59zzzzzzzz_ai_solo.js:18 aiOwnMon:59zzzzzzzz_ai_solo.js:19 aiMonTaken:59zzzzzzzz_ai_solo.js:20 aiSoloOpen:59zzzzzzzz_ai_solo.js:21 aiMonPrefs:59zzzzzzzz_ai_solo.js:22 aiThreatChain:59zzzzzzzz_ai_solo.js:36 aiPrefChain:59zzzzzzzz_ai_solo.js:50 aiWardBlocked:59zzzzzzzz_ai_solo.js:65 aiVoteSides:59zzzzzzzzz_ai_vote_push.js:11 aiPushRoom:59zzzzzzzzz_ai_vote_push.js:13 aiPushWants:59zzzzzzzzz_ai_vote_push.js:17 aiPushSpend:59zzzzzzzzz_ai_vote_push.js:23 aiExchangeOnce:59zzzzzzzzz_ai_vote_push.js:29 aiBuilderLean:59zzzzzzzzzz_ai_infra.js:9 aiSpareGold:59zzzzzzzzzz_ai_infra.js:24 aiSiegeSeat:59zzzzzzzzzzz_ai_siege.js:10 aiExposedOf:59zzzzzzzzzzzz_ai_exposed.js:9 aiMerchCfg:59zzzzzzzzzzzz_ai_merchant.js:10 aiMerchHorizon:59zzzzzzzzzzzz_ai_merchant.js:11 aiMerchPay:59zzzzzzzzzzzz_ai_merchant.js:12 aiMerchSaving:59zzzzzzzzzzzz_ai_merchant.js:16 aiTaxRisk:59zzzzzzzzzzzz_ai_taxrisk.js:8 aiTW:59zzzzzzzzzzzzz_ai_trained.js:38 aiReadMon:59zzzzzzzzzzzzz_ai_trained.js:80 aiRead:59zzzzzzzzzzzzz_ai_trained.js:82 aiTwFeat:59zzzzzzzzzzzzz_ai_trained.js:97 aiTwTreaty:59zzzzzzzzzzzzz_ai_trained.js:129 aiStyleCfg:59zzzzzzzzzzzzz_ai_trained.js:139 aiShapeOk:59zzzzzzzzzzzzz_ai_trained.js:142 aiOwnScore:59zzzzzzzzzzzzzz_ai_own_score.js:10 aiOwnAlly:59zzzzzzzzzzzzzz_ai_own_score.js:16 aiOwnWorth:59zzzzzzzzzzzzzz_ai_own_score.js:19 aiAnyAct:59zzzzzzzzzzzzzz_ai_own_score.js:37 aiWarMove:59zzzzzzzzzzzzzzz_ai_war_court.js:11 aiScoreNow:59zzzzzzzzzzzzzzz_ai_war_court.js:20 aiPlnCfg:59zzzzzzzzzzzzzzzz_ai_planner.js:42 aiPlnSeq:59zzzzzzzzzzzzzzzz_ai_planner.js:54 aiPlnOpen:59zzzzzzzzzzzzzzzz_ai_planner.js:104 aiPlnDue:59zzzzzzzzzzzzzzzz_ai_planner.js:106 aiPlnThreat:59zzzzzzzzzzzzzzzz_ai_planner.js:112 aiPlnShort:59zzzzzzzzzzzzzzzz_ai_planner.js:120 aiPlnMem:59zzzzzzzzzzzzzzzz_ai_planner.js:127 aiPlnLate:59zzzzzzzzzzzzzzzz_ai_planner.js:130 aiPlnPrey:59zzzzzzzzzzzzzzzz_ai_planner.js:132 aiPlnEarn:59zzzzzzzzzzzzzzzz_ai_planner.js:140 aiPlnKing:59zzzzzzzzzzzzzzzz_ai_planner.js:144 aiPlnMarch:59zzzzzzzzzzzzzzzz_ai_planner.js:153 aiPlnWary:59zzzzzzzzzzzzzzzz_ai_planner.js:155 aiPlnBare:59zzzzzzzzzzzzzzzz_ai_planner.js:156 aiPlnDeny:59zzzzzzzzzzzzzzzz_ai_planner.js:163 aiPlnRank:59zzzzzzzzzzzzzzzz_ai_planner.js:178 aiHomeFight:59zzzzzzzzzzzzzzzzz_ai_home_fight.js:9 aiGrMem:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:25 aiGrudge:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:30 aiCare:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:33 aiFeel:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:37 aiDeed:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:40 aiRivalHurt:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:55 aiGrStock:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:59 aiGrWatch:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:65 aiObs:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:21 aiObsLearn:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:25 aiAlign:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:35 aiCityName:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:7 aiCityWay:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:9 aiCityPlan:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:14 aiRenLift:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:20 aiMetroName:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:38 aiMetroWay:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:40 aiMetroOpen:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:43 aiSovActW:59zzzzzzzzzzzzzzzzzzzzzz_ai_endorsed.js:8 aiRookVal:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:7 aiRookPick:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:15 aiRookAct:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:23 aiRookShare:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:24 aiRLRoom:59zzzzzzzzzzzzzzzzzzzzzzzz_ai_reach_local.js:9 aiRLGain:59zzzzzzzzzzzzzzzzzzzzzzzz_ai_reach_local.js:11 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 shapesOn:60_map.js:96 boardFor:60_map.js:97 gridSize:60_map.js:98 offMap:60_map.js:99 mapCentre:60_map.js:100 mapEdgeDist:60_map.js:101 hexDist:60_map.js:104 decodeGrid:60_map.js:107 mapRegion:60_map.js:118 mapOptions:60_map.js:119 seedCode:60_map.js:120 generateMap:60_map.js:121 parseSeedCode:60_map.js:129 mapzSave:60_map.js:142 mapZoom:60_map.js:143 reachPlus:60_map.js:151 reachBonus:60_map.js:152 capReach:60_map.js:168 reachOffsets:60_map.js:170 reachRows:60_map.js:173 bordersOn:60_map.js:181 borderMap:60_map.js:182 reachHeld:60_map.js:188 reachOwners:60_map.js:189 resShown:60_map.js:201 nodesMode:60_map.js:202 reachResources:60_map.js:204 settReachHexes:60_map.js:214 rawClaims:60_map.js:225 spr64:60_map.js:244 mapSprId:60_map.js:245 mapSprDefs:60_map.js:246 edictFx:60_map.js:269 edictFxTxt:60_map.js:273 edictFxBehind:60_map.js:275 edictFxFront:60_map.js:277 tMix:60_map.js:290 hStr:60_map.js:295 rng32:60_map.js:296 mapScatter:60_map.js:297 propPaths:60_map.js:319 pxSwatch:60_map.js:323 mapSpr:60_map.js:328 eqSVG:60_map.js:334 sprSVG:60_map.js:337 stIcon:60_map.js:346 armyGear:60_map.js:347 armyUFor:60_map.js:349 stDedup:60_map.js:354 stTip:60_map.js:360 eqTip:60_map.js:362 stIconSVG:60_map.js:368 plateStatus:60_map.js:369 plateFont:60_map.js:371 plateInk:60_map.js:372 plateBox:60_map.js:373 settBadgeTip:60_map.js:381 plateTitleW:60_map.js:384 settPlate:60_map.js:386 settBehind:60_map.js:399 settInsideMarks:60_map.js:403 mapBarHTML:60_map.js:418 mapUnplaced:60_map.js:431 terrOwners:60_map.js:436 terrFlags:60_map.js:438 unrestCamps:60_map.js:444 intrudersOf:60_map.js:446 settReach:60_map.js:450 settEcon:60_map.js:452 pillageOK:60_map.js:462 pillageCheck:60_map.js:463 pillageTargets:60_map.js:467 pillageOpts:60_map.js:473 tradeWhen:60_map.js:485 pillageWhen:60_map.js:486 pillageMult:60_map.js:487 runPillage:60_map.js:488 armyStatus:60_map.js:506 mapMarkers:60_map.js:521 inspHTML:60_map.js:528 inspWard:60_map.js:532 inspTerrain:60_map.js:541 inspHead:60_map.js:557 inspCell:60_map.js:560 inspStatTip:60_map.js:566 inspStat:60_map.js:567 g:60_map.js:571 inspCan:60_map.js:572 inspArmy:60_map.js:573 wardShows:60_map.js:597 settStatus:60_map.js:598 settStatusMarks:60_map.js:613 inspSett:60_map.js:617 envoyFor:60_map.js:653 armyMusterBtn:60_map.js:656 inspCamp:60_map.js:667 engageTargets:60_map.js:678 wireInsp:60_map.js:689 mapLayers:60_map.js:716 hexSide:60_map.js:841 reachRings:60_map.js:842 reachLines:60_map.js:847 ringPath:60_map.js:851 reachLitDraw:60_map.js:856 mapSVG:60_map.js:859 outlawReport:60_map.js:861 banditDomain:60_map.js:872 campKey:60_map.js:875 banditsOff:60_map.js:877 banditAutoHTML:60_map.js:878 armyName:60_map.js:887 syncMapTiers:60_map.js:889 mapLinkBad:60_map.js:897 mapLinksHTML:60_map.js:898 wireBanditAuto:60_map.js:909 banditAuto:60_map.js:915 BST:60_map.js:916 bLog:60_map.js:917 hk:60_map.js:919 mapSetts:60_map.js:920 cellPlayer:60_map.js:921 cellClaimed:60_map.js:923 pinNewCell:60_map.js:925 cellSett:60_map.js:931 mapArmies:60_map.js:934 cellArmy:60_map.js:935 cellTitle:60_map.js:938 byDist:60_map.js:942 isWild:60_map.js:946 wildZones:60_map.js:947 outlawZones:60_map.js:949 zoneOf:60_map.js:954 zoneOwners:60_map.js:955 outlawOwners:60_map.js:961 outlawOwner:60_map.js:966 outlawOf:60_map.js:968 campWild:60_map.js:970 wildCount:60_map.js:972 wildDone:60_map.js:973 autoDeploy:60_map.js:979 placeWildOutlaw:60_map.js:1011 rescatterWild:60_map.js:1033 pieceAura:60_map.js:1037 wardMap:60_map.js:1043 wardsOf:60_map.js:1044 wardRoom:60_map.js:1045 wardFill:60_map.js:1047 wardCand:60_map.js:1049 wardRoomCap:60_map.js:1054 garrisonTargets:60_map.js:1062 presHexes:60_map.js:1070 settPres:60_map.js:1074 wardAuto:60_map.js:1077 wardPrune:60_map.js:1089 wardMarks:60_map.js:1094 campInRange:60_map.js:1106 settleWhere:60_map.js:1112 settleLocked:60_map.js:1122 settleBlock:60_map.js:1123 settleOverlay:60_map.js:1129 hexFree:60_map.js:1132 terrainBlock:60_map.js:1135 spawnCamp:60_map.js:1141 growCamps:60_map.js:1144 outlawSpotOk:60_map.js:1152 capitalKey:60_map.js:1154 newOutlawSpots:60_map.js:1155 placeOutlaw:60_map.js:1160 spawnOrPlace:60_map.js:1165 setupCamps:60_map.js:1168 spawnCampAt:60_map.js:1173 fosterSpot:60_map.js:1177 immuneUprising:60_map.js:1180 banditTargetMods:60_map.js:1181 cunningAction:60_map.js:1184 endorsedExtort:60_map.js:1185 banditSpared:60_map.js:1188 seasonCampOffer:60_map.js:1197 seasonCampPlace:60_map.js:1199 seasonPacifyOffer:60_map.js:1205 pacifyCamps:60_map.js:1207 seasonPacify:60_map.js:1208 aiPacifyPick:60_map.js:1216 campDirector:60_map.js:1222 campAiPick:60_map.js:1224 campChosen:60_map.js:1227 campDivert:60_map.js:1230 campKeyOf:60_map.js:1231 banditAct:60_map.js:1232 uprisingCheck:60_map.js:1275 poArmyCheck:60_map.js:1280 uprisingSpawn:60_map.js:1289 fosterPlace:60_map.js:1293 runBanditMechanics:60_map.js:1299 banditSpeed:60_map.js:1328 banditAuraList:60_map.js:1330 banditRun:60_map.js:1337 banditFlow:60_map.js:1346 moveCamp:60_map.js:1350 moveBandit:60_map.js:1353 banditReturn:60_map.js:1362 siegeTimerVs:60_map.js:1368 banditSiegeTimer:60_map.js:1370 banditArmyKeys:60_map.js:1373 banditMoves:60_map.js:1374 skimLive:60_map.js:1444 destClaims:60_map.js:1447 destCun:60_map.js:1448 destPick:60_map.js:1449 destWho:60_map.js:1450 bhBorders:60_map.js:1455 bhHolders:60_map.js:1459 bhPick:60_map.js:1461 blackHoldBy:60_map.js:1463 banditSkims:60_map.js:1466 provinceCampExtort:60_map.js:1482 creditSkims:60_map.js:1487 envoyOutcome:60_map.js:1495 banditCunningHTML:60_map.js:1500 dieLookup:60_map.js:1517 terrainTablesHTML:60_map.js:1520 mapToolsHTML:60_map.js:1543 banditPanelHTML:60_map.js:1579 mapAsP:60_map.js:1596 mapLinkEl:60_map.js:1600 mapShow:60_map.js:1609 mapEditBlock:60_map.js:1612 mapGuard:60_map.js:1621 guarded:60_map.js:1623 pfMapCtx:60_map.js:1628 wardHexOf:60_map.js:1631 armyHexOf:60_map.js:1633 pfMapOpts:60_map.js:1634 pfMapPick:60_map.js:1644 pfMapLayer:60_map.js:1649 setupRepin:60_map.js:1657 mapCellClick:60_map.js:1661 wireMap:60_map.js:1705 atlasOn:61_atlas.js:13 atlasMapOn:61_atlas.js:14 setMapStyle:61_atlas.js:15 setPieceStyle:61_atlas.js:16 atlasTile:61_atlas.js:20 atlasSymbol:61_atlas.js:22 applyIconSet:61_atlas.js:24 atlOwn:61_atlas.js:31 atlHex:61_atlas.js:32 atlasBase:61_atlas.js:35 atlasEmblems:61_atlas.js:85 atlasCounterInner:61_atlas.js:95 atlasCounter:61_atlas.js:103 atlasCounterSVG:61_atlas.js:105 atlasBfDefs:61_atlas.js:109 atlasBfGround:61_atlas.js:110 atlasBfCamp:61_atlas.js:125 atlasSwatch:61_atlas.js:133 atlasPiece:61_atlas.js:136 atlasWard:61_atlas.js:148 wardName:61_atlas.js:154 atlasHexSett:61_atlas.js:167 hexRoadRoutes:61_atlas.js:185 atlasRoads:61_atlas.js:206 atlasInsideBehind:61_atlas.js:220 atlasInsideMarks:61_atlas.js:222 atlasCamp:61_atlas.js:229 pixHexSett:62_pixhex.js:7 pixHexPiece:62_pixhex.js:35 pixRoads:62_pixhex.js:45 afMeta:63_armyform.js:5 afHash:63_armyform.js:6 armyRows:63_armyform.js:8 sprRowsPaths:63_armyform.js:27 armyForm:63_armyform.js:32 portSVG:63_armyform.js:37 mlogAdd:64_trace.js:8 mlogMove:64_trace.js:10 mlogPlace:64_trace.js:11 mlogBattle:64_trace.js:14 mlogSide:64_trace.js:21 mlogText:64_trace.js:22 mlogGo:64_trace.js:24 mlogLogItems:64_trace.js:26 mlogDue:64_trace.js:28 mlogRecent:64_trace.js:30 mlogAtHTML:64_trace.js:31 mlogDueName:64_trace.js:34 mlogOn:64_trace.js:38 mlogTrails:64_trace.js:39 mlogMarks:64_trace.js:47 mlogRing:64_trace.js:61 mlogFx:64_trace.js:62 mlogSlide:64_trace.js:63 mlogFeel:64_trace.js:67 mvIs:65_force_act.js:19 mvHexed:65_force_act.js:20 mvKeep:65_force_act.js:21 mvParse:65_force_act.js:22 mvSubAid:65_force_act.js:24 mvArmy:65_force_act.js:25 mvNm:65_force_act.js:26 mvReach:65_force_act.js:27 mvTKey:65_force_act.js:29 mvOpts:65_force_act.js:31 mvSubs:65_force_act.js:42 mvWarSubs:65_force_act.js:44 mvSubText:65_force_act.js:45 mvDo:65_force_act.js:49 mvRun:65_force_act.js:51 mvWarMove:65_force_act.js:66 mvGrant:65_force_act.js:70 mvGrants:65_force_act.js:72 mvGrantEnv:65_force_act.js:73 mvGrantHTML:65_force_act.js:74 mvSources:65_force_act.js:83 mvHandOK:65_force_act.js:91 mvMode:65_force_act.js:92 mvActOpts:65_force_act.js:97 mvView:65_force_act.js:102 mvPick:65_force_act.js:110 mvSelect:65_force_act.js:126 mvInside:65_force_act.js:129 mvGoText:65_force_act.js:132 mvAimHTML:65_force_act.js:135 mvActHTML:65_force_act.js:140 mvFormHTML:65_force_act.js:152 mvTile:65_force_act.js:161 mvOverlay:65_force_act.js:165 mvTopLayer:65_force_act.js:172 whenTxt:66_status.js:7 whyOn:66_status.js:8 whyAdd:66_status.js:9 whyOf:66_status.js:11 whyEnd:66_status.js:12 siegeOf:66_status.js:15 timerWhy:66_status.js:16 besiegedWhy:66_status.js:17 stFrom:66_status.js:19 stRowsHTML:66_status.js:20 stHoverHTML:66_status.js:22 stActive:66_status.js:25 stKind:66_status.js:30 stSort:66_status.js:31 stBox:66_status.js:33 stMore:66_status.js:35 stMark:66_status.js:36 stNum:66_status.js:39 playerStatus:66_status.js:42 statChips:66_status.js:49 wardStatus:66_status.js:52 wardPiece:66_status.js:55 campStatus:66_status.js:63 hitWho:67_hits.js:15 hitOpen:67_hits.js:16 hitShut:67_hits.js:17 hitAdd:67_hits.js:18 hitGold:67_hits.js:26 hitDoubt:67_hits.js:27 hitRows:67_hits.js:29 hitEdict:67_hits.js:32 hitEnv:67_hits.js:33 hitArmy:67_hits.js:34 hitTimer:67_hits.js:36 hitSett:67_hits.js:39 hitNew:67_hits.js:42 hitLines:67_hits.js:44 hitPart:67_hits.js:47 hitName:67_hits.js:48 hitVerb:67_hits.js:49 hitBits:67_hits.js:50 hitText:67_hits.js:51 hitHex:67_hits.js:52 hitHexes:67_hits.js:53 hitPic:67_hits.js:54 hitRow:67_hits.js:56 hitTick:67_hits.js:61 hitPlace:67_hits.js:71 hitShown:67_hits.js:73 hitClose:67_hits.js:74 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:48 siegeDoubleOK:70_rules.js:49 envoyBlocked:70_rules.js:54 waverBlocks:70_rules.js:56 pietyBlocked:70_rules.js:58 actRestrict:70_rules.js:61 actRiders:70_rules.js:74 settById:70_rules.js:87 besiegeExempt:70_rules.js:89 settBesieged:70_rules.js:90 armySieging:70_rules.js:92 armyBesieged:70_rules.js:94 armyStateTags:70_rules.js:95 armyHeld:70_rules.js:104 armyBlocked:70_rules.js:108 immuneBlocked:70_rules.js:109 cellBlocked:70_rules.js:110 blockOver:70_rules.js:111 blockTried:70_rules.js:112 blockEnd:70_rules.js:113 blockTxt:70_rules.js:114 blockedEnds:70_rules.js:116 blockedMoveFails:70_rules.js:119 blockedFails:70_rules.js:125 garrisonSizes:70_rules.js:128 hasGarrisons:70_rules.js:129 garrisonGear:70_rules.js:131 kitOf:70_rules.js:135 kitBare:70_rules.js:136 kitInUse:70_rules.js:137 garrisonFollow:70_rules.js:140 shareKit:70_rules.js:143 oneRet:70_rules.js:144 setOneRet:70_rules.js:145 equipOn:70_rules.js:147 equipKit:70_rules.js:148 equipLock:70_rules.js:149 equipFlag:70_rules.js:150 equipListHTML:70_rules.js:152 garrisonOf:70_rules.js:154 garrisonTick:70_rules.js:161 garrisonsOf:70_rules.js:165 garrisonCard:70_rules.js:166 standingOnceRows:70_rules.js:188 onceEffects:70_rules.js:190 onceState:70_rules.js:191 onceWindowNow:70_rules.js:195 onceWhere:70_rules.js:201 onceSeasonNow:70_rules.js:208 onceRuleRow:70_rules.js:209 onceRulesHTML:70_rules.js:211 onceAllRulesHTML:70_rules.js:213 onceOwn:70_rules.js:216 onceHTML:70_rules.js:217 onceUse:70_rules.js:231 noteAdd:70_rules.js:240 recoupNote:70_rules.js:242 UPKEEP:70_rules.js:249 SUPPLY:70_rules.js:250 blackMarketReact:70_rules.js:253 extortReact:70_rules.js:260 cunningExtortMore:70_rules.js:266 extortGroup:70_rules.js:270 extortGold:70_rules.js:274 danegeldRows:70_rules.js:291 loans:70_rules.js:300 loanReqs:70_rules.js:301 loanTerms:70_rules.js:302 loanInterest:70_rules.js:305 loanOK:70_rules.js:307 loanSeasonOff:70_rules.js:308 lentThisTurn:70_rules.js:309 runLoans:70_rules.js:310 loanAmtIn:70_rules.js:316 loansHTML:70_rules.js:317 lendNow:70_rules.js:339 autoExtortRows:70_rules.js:360 extortSlots:70_rules.js:369 exTargets:70_rules.js:372 nextSea:70_rules.js:375 asNextSea:70_rules.js:376 exOwed:70_rules.js:378 exOwedRows:70_rules.js:379 extortTargetRows:70_rules.js:386 extortFlows:70_rules.js:393 extortFlowsNow:70_rules.js:394 extortCardHTML:70_rules.js:405 runAutoExtort:70_rules.js:416 firstDoubtRed:70_rules.js:445 fdState:70_rules.js:449 gainDoubt:70_rules.js:453 doubtGold:70_rules.js:458 doubtGoldOwn:70_rules.js:462 fdGold:70_rules.js:465 siegeOn:70_rules.js:469 hamletSett:70_rules.js:472 siegeBlocked:70_rules.js:474 siegeLead:70_rules.js:479 siegeForces:70_rules.js:480 siegeIs:70_rules.js:481 siegeHas:70_rules.js:482 siegeLeads:70_rules.js:483 siegeLine:70_rules.js:484 siegeDrop:70_rules.js:487 siegeOnTxt:70_rules.js:488 siegeLeave:70_rules.js:490 siegeTidy:70_rules.js:492 siegeJoinable:70_rules.js:496 siegeStrainImm:70_rules.js:500 siegeStartTxt:70_rules.js:504 laySiegeStart:70_rules.js:506 siegeDefenders:70_rules.js:517 siegeDefender:70_rules.js:519 sallyDue:70_rules.js:521 siegeNext:70_rules.js:525 siegeBattleQueued:70_rules.js:526 siegeDefenderHolds:70_rules.js:528 siegeCaptureAt:70_rules.js:529 hitWon:70_rules.js:534 boardSiegesDue:70_rules.js:535 convertNums:70_rules.js:555 convertOn:70_rules.js:557 convertPick:70_rules.js:560 convertWhyNot:70_rules.js:564 convertStart:70_rules.js:567 convertResolve:70_rules.js:570 absolveSend:70_rules.js:580 absolveAll:70_rules.js:583 poFell:70_rules.js:589 preparedWhy:70_rules.js:590 fallOffers:70_rules.js:592 fallTake:70_rules.js:594 endSettlementSieges:70_rules.js:601 besiegedCount:70_rules.js:602 pById:70_rules.js:603 nextId:70_rules.js:604 conquestFD:70_rules.js:609 captureTransfer:70_rules.js:612 wondersIn:70_rules.js:637 wondersMove:70_rules.js:639 vassalizeDue:70_rules.js:646 vassalizeBy:70_rules.js:657 captureDestroy:70_rules.js:667 sackWards:70_rules.js:678 sackRaze:70_rules.js:686 sackFloor:70_rules.js:690 sackApply:70_rules.js:691 banditSack:70_rules.js:712 resolveRealm:70_rules.js:726 sackLocks:70_rules.js:737 musterFull:70_rules.js:743 armyHex:70_rules.js:744 settHex:70_rules.js:745 musterLimit:70_rules.js:746 musterFrom:70_rules.js:756 musterTick:70_rules.js:757 musterStep:70_rules.js:760 canMuster:70_rules.js:769 hasMusterField:70_rules.js:770 charterFlags:70_rules.js:773 selArmy:70_rules.js:799 canMoveArmy:70_rules.js:800 armyBesiegeExempt:70_rules.js:802 canEnterSett:70_rules.js:804 armyInside:70_rules.js:806 enterCheck:70_rules.js:809 freeHexNear:70_rules.js:811 kickOut:70_rules.js:814 armiesInside:70_rules.js:817 terrPen:70_rules.js:819 terrBlocked:70_rules.js:820 terrWaterStop:70_rules.js:821 terrStrain:70_rules.js:822 provinceOf:70_rules.js:824 moveTraits:70_rules.js:827 moveSpeedFlag:70_rules.js:832 speedOf:70_rules.js:835 hexNb:70_rules.js:867 auraSources:70_rules.js:873 settWardHexes:70_rules.js:885 moveRange:70_rules.js:886 harborWaters:70_rules.js:936 byHarborWater:70_rules.js:942 moveInfo:70_rules.js:943 moveStops:70_rules.js:946 siegeRetreat:70_rules.js:952 banditIntercept:70_rules.js:960 icptPath:70_rules.js:968 interceptMove:70_rules.js:969 icptCtrlOk:70_rules.js:980 icptUsed:70_rules.js:981 icptMark:70_rules.js:982 interceptSweep:70_rules.js:985 icptOffer:70_rules.js:1003 icptOffers:70_rules.js:1004 icptHTML:70_rules.js:1008 sallies:70_rules.js:1014 sallyHTML:70_rules.js:1019 interceptWho:70_rules.js:1023 peaceEndSieges:70_rules.js:1032 moveEndTriggers:70_rules.js:1040 marchTriggers:70_rules.js:1050 prowessEndTriggers:70_rules.js:1055 waterBlockers:70_rules.js:1057 moveArmyTo:70_rules.js:1064 moveOverlay:70_rules.js:1094 movePanelHTML:70_rules.js:1109 set:70_rules.js:1123 computeAll:70_rules.js:1124 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:236 lockBlock:80_scene_shell.js:245 adminUI:80_scene_shell.js:259 firstHostOpen:80_scene_shell.js:275 firstHostBtn:80_scene_shell.js:276 hudSign:80_scene_shell.js:282 hudData:80_scene_shell.js:283 hudTips:80_scene_shell.js:292 renderHUD:80_scene_shell.js:305 hudSeasons:80_scene_shell.js:325 hudMoneyRow:80_scene_shell.js:327 ageStripHTML:80_scene_shell.js:339 setupOn:80_scene_shell.js:353 localGame:80_scene_shell.js:355 setupAutoMap:80_scene_shell.js:361 renderSetup:80_scene_shell.js:373 checkedIn:80_scene_shell.js:413 checkinFD:80_scene_shell.js:414 checkinTxt:80_scene_shell.js:420 checkinHTML:80_scene_shell.js:421 setupHoldHTML:80_scene_shell.js:428 renderTurnStrip:80_scene_shell.js:466 syncBoardEndBtn:80_scene_shell.js:505 mnavSync:80_scene_shell.js:525 herName:80_scene_shell.js:537 setCulture:80_scene_shell.js:538 herKey:80_scene_shell.js:539 lumOf:80_scene_shell.js:540 herMix:80_scene_shell.js:544 herN:80_scene_shell.js:546 herPaths:80_scene_shell.js:547 heraldOf:80_scene_shell.js:552 mapBanner:80_scene_shell.js:555 pTok:80_scene_shell.js:558 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 eraPopRow:85_ux.js:95 hudPop:85_ux.js:96 hudPopClose:85_ux.js:97 renderChrome:85_ux.js:103 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:17 welcomeClose:86_welcome.js:19 welcomeProfile:86_welcome.js:22 culHer:86_welcome.js:25 domDots:86_welcome.js:28 radarSVG:86_welcome.js:29 heritagesFor:86_welcome.js:37 seatCard:86_welcome.js:39 seatView:86_welcome.js:49 culDetail:86_welcome.js:54 profileView:86_welcome.js:67 welcomeRender:86_welcome.js:77 welcomeClick:86_welcome.js:89 newGameOn:87_newgame.js:7 newGameN:87_newgame.js:8 newGameFrom:87_newgame.js:13 newGameHTML:87_newgame.js:14 undoSnap:90_app.js:6 undoRecord:90_app.js:8 undoRebase:90_app.js:14 undoScoped:90_app.js:15 undoApply:90_app.js:16 doUndo:90_app.js:33 doRedo:90_app.js:34 undoButtons:90_app.js:35 actSnap:90_app.js:48 actRebase:90_app.js:49 actJoin:90_app.js:51 actSchedule:90_app.js:54 fmtG:90_app.js:55 boardDiff:90_app.js:56 actFlush:90_app.js:89 gameAllowed:90_app.js:106 gameData:90_app.js:107 refreshGames:90_app.js:108 gameReplace:90_app.js:111 newGameState:90_app.js:116 isReady:90_app.js:142 readyCheck:90_app.js:143 gslug:90_app.js:160 gkLink:90_app.js:188 kwify:90_app.js:198 kwPart:90_app.js:202 wikiA:90_app.js:212 gkHtml:90_app.js:213 openFromHash:90_app.js:236 setLift:90_app.js:268 gkShow:90_app.js:277 gkHide:90_app.js:281 gkFor:90_app.js:282 chatHdr:90_app.js:341 chatTargets:90_app.js:347 chatParse:90_app.js:349 chatColor:90_app.js:357 chatLine:90_app.js:358 chatRender:90_app.js:362 chatSys:90_app.js:368 chatComplete:90_app.js:383 guideBtnHTML:92_guide.js:6 guideSet:92_guide.js:13 guideMe:92_guide.js:14 guideOn:92_guide.js:15 guideNewGame:92_guide.js:18 gA:92_guide.js:38 guideForm:92_guide.js:40 guideOnto:92_guide.js:48 guideBuildLine:92_guide.js:50 guidePaid:92_guide.js:52 guideNews:92_guide.js:53 guidePhaseTo:92_guide.js:56 guideNow:92_guide.js:58 guideSites:92_guide.js:104 guideTarget:92_guide.js:110 guideBox:92_guide.js:118 guideDraw:92_guide.js:119 guideArea:92_guide.js:133 guidePut:92_guide.js:136 guideRefresh:92_guide.js:147
```
