# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2026-12-24 · data VERSION `0.5.0.11` · HEAD `8b6ef1c1 2026-12-18`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (12 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (69 files)
    .claude/  (1 files)
      worktrees/  (0 files)
        zealous-visvesvaraya-77b016/  (13 files)
          0.4.8 Updated Docs/  (7 files)
          0.4.8.1/  (36 files)
          Assets/  (102 files, generated/assets — not indexed)
          CE/  (45 files)
            .claude/  (1 files)
            Combatv4/  (25 files)
              shims/  (6 files)
            Simulator/  (7 files)
              engine/  (3 files)
            Tasks/  (22 files)
            ask-the-bot/  (3 files)
            lab_out/  (718 files, generated/assets — not indexed)
            mapgen/  (18 files)
              maps/  (20 files)
            references/  (54 files)
              board/  (2 files)
                js/  (19 files)
              fonts/  (16 files, generated/assets — not indexed)
              games/  (5 files)
              wiki/  (1 files)
            worldbuilding/  (17 files)
          Combatv3/  (137 files)
            ask-the-bot/  (4 files)
            cards/  (17 files)
            fonts/  (14 files, generated/assets — not indexed)
            lab_out/  (30 files, generated/assets — not indexed)
            mapgen/  (8 files)
            worldbuilding/  (32 files)
          generators/  (22 files)
    Combatv4/  (32 files)
      shims/  (6 files)
    Simulator/  (37 files)
      engine/  (4 files)
      lab_out/  (4 files, generated/assets — not indexed)
      report/  (4 files)
    Tasks/  (22 files)
    a_boardgame_d10/  (1 files)
      1 Rules/  (5 files)
      2 Shared table/  (6 files)
      3 Cards/  (3 files)
      4 Each player/  (2 files)
      5 Video game/  (1 files)
    ask-the-bot/  (3 files)
    built/  (0 files)
    lab_out/  (3868 files, generated/assets — not indexed)
    mapgen/  (21 files)
      maps/  (20 files)
    references/  (99 files)
      board/  (4 files)
        js/  (73 files)
      cards/  (3 files)
      fonts/  (18 files, generated/assets — not indexed)
      games/  (16 files)
      games_seasons/  (2 files)
      holding_editor/  (1 files)
      wiki/  (1 files)
    tmp/  (0 files)
    wiki/  (0 files)
    worldbuilding/  (19 files)
      lore_fill/  (7 files)
        Cultures/  (15 files)
  Combatv3/  (137 files)
    ask-the-bot/  (4 files)
    cards/  (17 files)
    fonts/  (14 files, generated/assets — not indexed)
    lab_out/  (36 files, generated/assets — not indexed)
    mapgen/  (8 files)
    wiki/  (83 files)
    worldbuilding/  (32 files)
  RenownWiki/  (95 files)
    mapgen/  (1 files)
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
| `CE\AUDIT_2026-10-30.md` | 90 | Consistency audit — 30 Oct 2026 |
| `CE\CHANGES.md` | 77 | Changes in this bundle |
| `CE\CLAIM_RENAME_DRAFT.md` | 229 | Draft: "Envoy" → "Claim" (for review — nothing built) |
| `CE\CLAUDE.md` | 78 | CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`) |
| `CE\COMPREHENSIVE_RULES_OUTLINE.md` | 180 | Renown — Comprehensive Rules: outline |
| `CE\ENVOY_WINDOW_REVIEW.md` | 101 | Envoy timing windows — review list |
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
| `CE\REPO_MAP.md` | 2180 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 857 | Renown |
| `CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\SIMPLE_EQUIPMENT_DEC21.md` | 134 | Simple equipment — worksheet (Dec 21 2026) |
| `CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\SIM_REPORT_2026-12-07.md` | 730 | Renown simulator report — 7 Dec 2026 |
| `CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\UX_REVIEW.md` | 103 | Settlement board — UX review (Dec 1 2026) |
| `CE\WIRING_AUDIT.md` | 97 | Wiring audit |
| `CE\army_layers.py` | 535 | army_layers.py — PROTOTYPE: layered army figures at 48x48 (art only, no mechanics; not wired into the board yet). |
| `CE\build_all_CE.bat` | 664 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\bump_version.py` | 82 | Bump VERSION in a data file when that version is already in git (Dec 4 2026). |
| `CE\ce_paths.py` | 163 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\infra.py` | 109 |  |
| `CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\promote_alpha.bat` | 165 | promote_alpha.bat - publish a committed dev state as the public alpha. |
| `CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\renown_data.py` | 6666 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_boardgame.py` | 5949 | renown_data_boardgame — the board game version of Renown: Holdings, gear, rules numbers and texts. EDIT THIS FILE for that version. |
| `CE\renown_data_d10.py` | 6666 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\repo_map.py` | 258 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\run_tournament_d10.bat` | 175 | Renown d10 tournament runner  —  CE build |
| `CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\run_turn_tournament_d10.bat` | 68 | Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat) |
| `CE\run_turn_tournament_d10.py` | 395 | run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn. |
| `CE\sprites.py` | 7774 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
| `CE\verify_d10.py` | 177 | verify_d10.py — prove the CE wiring is live before spending hours on a run. |
| `CE\.claude\launch.json` | 387 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\REPO_MAP.md` | 810 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\renown_data_d10.py` | 4740 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8 Updated Docs\equipment-0.4.8.csv` | 38 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8 Updated Docs\factions-0.4.8.csv` | 42 | columns: Inspiration,AI Name,Feel,Difficulty,Strength,Mechanic,Pair,Complement |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8 Updated Docs\specs-0.4.8.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\ESCALATION_master.md` | 214 | RENOWN — ESCALATION CAMPAIGN |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\build_all.bat` | 83 | build_all.bat — regenerate everything downstream of renown_data.py. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\build_escalation.py` | 34 | build_escalation.py — fill {{TABLE:x}} markers in the authored Escalation |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\build_escalation_campaign_pdf.py` | 506 | Build ESCALATION_CAMPAIGN.pdf. Portrait main doc + a merged LANDSCAPE two-player Domain Board page. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\card_copies.py` | 69 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\card_sheet.py` | 634 | Renown — Specialization card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\economy.py` | 161 | economy.py — per-turn gold model for Renown builds, derived from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\equipment.csv` | 39 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\equipment_sheet.py` | 670 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\escalation_tables.py` | 60 | escalation_tables.py — generate the Escalation Campaign's data tables from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\export_csvs.py` | 73 | export_csvs.py — export renown_data.py to CSVs for spreadsheet VIEWING. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\faction_sheet.py` | 423 | Renown — Faction card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\gen_compendium.py` | 196 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\generate_cards.py` | 90 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\income_profile.py` | 117 | income_profile.py — classify a build's economy by SOURCE, tag its inflation |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\loadouts.py` | 1915 | Loadout generator for the combat tournament. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\monument_viability.py` | 123 | monument_viability.py — for every Monument, test the two viability constraints: |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\render_trees.py` | 92 | Render the Escalation talent trees from nodes_escalation.csv to a |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\renown_combat.py` | 495 | Renown combat simulator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\renown_data.py` | 1929 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\spec_tree_sheet.py` | 1036 | Renown — Specialization Tree renderer. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\specs.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\tactic_sheet.py` | 430 | Renown — Tactic card sheet generator (v3). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\two_monument_builds.py` | 118 | two_monument_builds.py — for the monument cap of 2, generate every viable |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\0.4.8.1\verify_engine.py` | 253 | verify_engine.py — golden-case tests for the Escalation combat engine. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\AUDIT_2026-10-30.md` | 90 | Consistency audit — 30 Oct 2026 |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\CHANGES.md` | 77 | Changes in this bundle |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\CLAUDE.md` | 69 | CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\COMPREHENSIVE_RULES_OUTLINE.md` | 180 | Renown — Comprehensive Rules: outline |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\ENVOY_WINDOW_REVIEW.md` | 88 | Envoy timing windows — review list |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\HOLDING_MECHANICS_AUDIT.md` | 54 | Holding Mechanics Audit |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\INFLUENCE_WORDING_AUDIT.md` | 76 | Influence / Authority wording audit |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\PLAYSTYLE_REVIEW.md` | 105 | Playstyle reference — fit review (SIMPLE build, 2026-10-30) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\PRONOUN_WORDING_AUDIT.md` | 85 | "You / this player / the target" wording audit |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\REPO_MAP.md` | 1001 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\RULES_push.md` | 649 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\RULES_push_simple.md` | 723 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\build_all_CE.bat` | 526 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\ce_paths.py` | 161 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\infra.py` | 109 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data.py` | 4691 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data_d10.py` | 4691 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\repo_map.py` | 250 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\run_tournament_d10.bat` | 159 | Renown d10 tournament runner  —  CE build |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\sprites.py` | 7189 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\verify_d10.py` | 168 | verify_d10.py — prove the CE wiring is live before spending hours on a run. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\.claude\launch.json` | 245 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\analysis.py` | 2125 | Analysis module for tournament results. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\batch_engine.py` | 1815 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\build_rank.py` | 562 | build_rank.py — find, group and explain the top-performing builds of a tournament run. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\combat_kernel_d10.py` | 307 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\combat_morale_d10.py` | 188 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\combat_primitives_d10.py` | 221 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\dice_config.py` | 150 | dice_config — single source for die size across both combat engines. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\display_lab.py` | 103 | display_lab.py — NAME_DISPLAY for the combat lab (notebook tables, plots, printed output, exports). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\frame_table.py` | 143 | Frame analysis: groups builds by fighting style (frame) instead of by item, from a finished tournament. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\ladder_sweep.py` | 276 | ladder_sweep.py — is the tier ladder wrong, or are individual items wrong? |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\loadouts.py` | 1746 | Loadout generator for the combat tournament. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\make_d10_data.py` | 172 | Generate renown_data_d10.py from renown_data_CE.py. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\make_d10_engines.py` | 143 | Generate *_d10.py engine files with FACES parameterised. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\optimal_play.py` | 372 | optimal_play.py — opponent-aware "Optimal" Tactic play for the batch tournament (mode="optimal"). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\parser_audit.py` | 184 | parser_audit.py — does every token the Holding-text parser emits actually do its job in the engine? |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\playstyles.py` | 787 | Playstyle module — playstyles drive tactic selection in combat. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\renown_combat_d10.py` | 563 | Renown combat simulator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\run_tournament.py` | 334 | Standalone Renown tournament runner. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\swap_test.py` | 221 | swap_test.py — what is one change worth, all else equal? |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\tournament_vec.py` | 356 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\vectorized_combat_d10.py` | 2455 | Vectorized matchup runner. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\combat_kernel.py` | 15 | SHIM — do not edit. Redirects `import combat_kernel` to combat_kernel_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\combat_morale.py` | 15 | SHIM — do not edit. Redirects `import combat_morale` to combat_morale_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\combat_primitives.py` | 15 | SHIM — do not edit. Redirects `import combat_primitives` to combat_primitives_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\renown_combat.py` | 15 | SHIM — do not edit. Redirects `import renown_combat` to renown_combat_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\renown_data.py` | 15 | SHIM — do not edit. Redirects `import renown_data` to renown_data_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Combatv4\shims\vectorized_combat.py` | 15 | SHIM — do not edit. Redirects `import vectorized_combat` to vectorized_combat_d10. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\analyse_sim.py` | 320 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\probe_boards.js` | 21 | probe_boards.js — end-of-game board quality per player: Wards used / capacity, efficient riders (Holdings that use no Ward), |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\probe_build.js` | 24 | probe_build.js — every few turns of one all-AI game: can each bot Build, and what beats Build in its scoring? |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\run_sim.bat` | 86 | Renown game simulator  —  CE build |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\sim_runner.js` | 82 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\engine\load_board.js` | 38 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Simulator\engine\sim_core.js` | 277 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\Claude_task_9.txt` | 28 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\ENVOY_WINDOW_REVIEW.md` | 86 | Envoy timing windows — review list |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\MAPGEN_COVERAGE.md` | 28 | Map generator — Holding / Monument coverage by region preset |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\PROPOSALS_new_things.md` | 275 | Proposals — "New things to consider" + rules syntax pass |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\REPO_MAP.md` | 870 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\SYNTAX_SWEEP.md` | 343 | Rules syntax sweep — canon applied |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK2_NOTES.md` | 82 | claude_task_2 — what changed, open questions |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK3_NOTES.md` | 43 | claude_task_3 — what changed, open questions |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK4_NOTES.md` | 139 | claude_task_4 — what changed, open questions |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK5_NOTES.md` | 74 | claude_task_5 — what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK6_NOTES.md` | 72 | claude_task_6 — what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK7_NOTES.md` | 36 | claude_task_7 — what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\TASK8_NOTES.md` | 127 | claude_task_8 — what changed, open items |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\WIKI_RULES_RESTRUCTURE.md` | 79 | Wiki rules — restructure draft (proposal, not applied) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task.txt` | 85 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_2.txt` | 68 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_3.txt` | 24 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_4.txt` | 44 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_5.txt` | 23 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_6.txt` | 51 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_7.txt` | 18 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\Tasks\claude_task_8.txt` | 17 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\ask-the-bot\equipment_table.csv` | 40 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\ask-the-bot\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\ask-the-bot\renown_faq.txt` | 596 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\app_shell.html` | 732 | Renown — Map Generator |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\build_board.py` | 451 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\build_mapapp.py` | 235 | build_mapapp.py - assemble renown-maps.html from its sources. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\gen.js` | 1999 | gen.js — Renown regional map generator, JS port. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\gen_cli.js` | 20 | gen_cli.js - run gen.js from Python (mapgen_regional.generate_region), so the app, the settlement |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\gen_settlement_board.py` | 5268 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\hexgen.py` | 258 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\hexmap.py` | 85 | hexmap.py — the territory graph (C1). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\hexstyle.py` | 270 | hexstyle.py - the ONE source for how a board looks. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\mapgen.py` | 908 | mapgen.py — procedural Renown map generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\mapgen_regional.py` | 254 | mapgen_regional.py — preset-driven map generation for Renown, through gen.js. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\presets.js` | 1609 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\region_presets.py` | 514 | region_presets.py — regional map-generation presets for Renown. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\mapgen\renown-maps.html` | 4338 | Renown — Map Generator |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\build_compendium.py` | 394 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\build_wiki.py` | 1650 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\card_sheet.py` | 679 | Renown — Specialization card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\ce_paths.py` | 123 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\combat_sheet.py` | 352 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\compendium_data.json` | 3273 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\display_pdf.py` | 90 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\docx_tables.py` | 692 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\domain_board.py` | 341 | domain_board.py - landscape Domain Standing Board. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\effect_registry.py` | 427 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\equipment_sheet.py` | 691 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\faction_sheet.py` | 447 | Renown — Faction card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\faq_export.py` | 444 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\gen_layout_roots.py` | 123 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\gen_settlement_board.py` | 1173 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\host_sheet.py` | 456 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\infra_board.py` | 134 | infra_board.py - landscape Infrastructure Board. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\layout.json` | 1421 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\layout_roots.json` | 1761 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\layout_simple.json` | 1980 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\lobby.html` | 121 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\md_to_docx.py` | 342 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\package-lock.json` | 205 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\package.json` | 6 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\parity_efx.js` | 54 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\playstyle_reference.py` | 463 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\pursuit_tiles.py` | 284 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\reference_sheets.py` | 873 | Renown — Reference sheet generators. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\render_tree.py` | 272 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\rule_numbers.py` | 267 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\server.py` | 710 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\settlement_board.html` | — | generated HTML (3514 KB) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\settlement_mats.py` | 302 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\tactic_sheet.py` | 446 | Renown — Tactic card sheet generator (v3). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\wiki_markers.py` | 296 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\world.txt` | 1517 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\body.html` | 218 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\00_core.js` | 58 | __DATA__*/; |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\10_table.js` | 1031 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\15_realm.js` | 567 | ===================== REALM: the play surface ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\16_tally.js` | 132 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\17_diplo_step.js` | 131 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\20_state.js` | 625 | ---- state: multiplayer dashboard ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\30_empire.js` | 1800 | ---- catalog ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\35_plan.js` | 100 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\40_realm_data.js` | 407 | ---- Dashboards view ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\50_battle.js` | 1208 | ---- Battle ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\52_battlefield.js` | 190 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\55_ai.js` | 564 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\57_escalation.js` | 404 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\60_map.js` | 1292 | ---- Map view ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\70_rules.js` | 654 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\80_scene_shell.js` | 489 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\85_ux.js` | 102 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\86_welcome.js` | 109 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\board\js\90_app.js` | 383 | ===================== UNDO / REDO ===================== |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\book.json` | 2070 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\build_docx.js` | 147 | map image: RENOWN_MAP (set by build_all_CE.bat), else map7.png beside this |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\draft.txt` | 220 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\gen_book_json.py` | 214 | gen_book_json.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\gen_pdf.py` | 422 | gen_pdf.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\intro.txt` | 270 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\package-lock.json` | 205 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\package.json` | 6 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\renown_worldlore.py` | 3746 | renown_worldlore.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\world.txt` | 1481 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\worldbuilding\world_design.txt` | 2341 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\BATCH_STATUS.md` | 963 | v3 Batched Engine — Status |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ESCALATION_CAMPAIGN.md` | 260 | RENOWN — ESCALATION CAMPAIGN |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ESCALATION_master.md` | 211 | RENOWN — ESCALATION CAMPAIGN |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\RULES.md` | 839 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\RULES_reorganized.md` | 636 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\RULES_reorganized_2.md` | 598 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\RULES_reorganized_5.md` | 633 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\RULES_reorganized_6.md` | 648 | Renown |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\analysis.py` | 2108 | Analysis module for tournament results. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\batch_engine (2).py` | 1519 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\batch_engine.py` | 1549 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_all.bat` | 249 | build_all.bat - regenerate everything downstream of renown_data.py. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_compendium.py` | 368 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_docs.py` | 74 | build_docs.py — fill {{TABLE:name}}, {{GLOSSARY}}, and {{DEF:term}} markers in an |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_escalation.py` | 34 | build_escalation.py — fill {{TABLE:x}} markers in the authored Escalation |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_escalation_campaign_pdf.py` | 462 | Build ESCALATION_CAMPAIGN.pdf. Portrait main doc + a merged LANDSCAPE two-player Domain Board page. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_talent_tree5.py` | 360 | build_talent_tree.py - pursuit tech tree as a series of SEPARATE flowcharts. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_wiki.py` | 1418 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\card_copies.py` | 69 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\card_sheet.py` | 669 | Renown — Specialization card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\combat_kernel.py` | 234 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\combat_morale.py` | 152 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\combat_primitives.py` | 149 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\combat_sheet.py` | 340 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\combine_docx.py` | 194 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\compendium_data.json` | 3353 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\docx_tables.py` | 403 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\domain_board.py` | 315 | domain_board.py - landscape Domain Standing Board. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\economy.py` | 161 | economy.py — per-turn gold model for Renown builds, derived from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\equipment.csv` | 39 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,To Hit,Endurance,Shaking,Specialization Unlock,Note |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\equipment_sheet.py` | 683 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\escalation_tables.py` | 60 | escalation_tables.py — generate the Escalation Campaign's data tables from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\export_csvs.py` | 73 | export_csvs.py — export renown_data.py to CSVs for spreadsheet VIEWING. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\faction_sheet.py` | 436 | Renown — Faction card sheet generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\factions_table.csv` | 42 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\faq_export.py` | 425 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\gauntlet_run.bat` | 17 | Fixed-gauntlet power-level run — tests EVERY build vs a fixed panel (linear, fast). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\gauntlet_run.py` | 154 | Fixed-gauntlet power-level runner. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\gen_compendium.py` | 197 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\gen_escalation_nodes.py` | 45 | gen_escalation_nodes.py — regenerate nodes_escalation.csv from renown_data.NODES |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\gen_nodes.py` | 14 | RETIRED — renown_data.py is now the hand-edited master for the node graph. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\generate_cards.bat` | 31 | Renown card generator — regenerates every deck from renown_data.py. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\generate_cards.py` | 90 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\generate_rules_truth.py` | 231 | generate_rules_truth.py — emits RULES_TRUTH.md, the single source of truth for Renown combat |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\horde_mode.py` | 569 | Horde mode — multi-battle limit testing for armies. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\host_sheet.py` | 446 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\income_profile.py` | 117 | income_profile.py — classify a build's economy by SOURCE, tag its inflation |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\infra_board.py` | 127 | infra_board.py - landscape Infrastructure Board. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\infra_strip.py` | 148 | infra_strip.py - infrastructure ownership grid. Names as column headers once |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\layout.json` | 1403 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\layout_manifest.json` | 1403 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\loadouts.py` | 1782 | Loadout generator for the combat tournament. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\loadouts2.py` | 1283 | Loadout generator for the combat tournament. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\mapgen.py` | 795 | mapgen.py — procedural Renown map generator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\md_to_docx.py` | 223 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\monument_viability.py` | 123 | monument_viability.py — for every Monument, test the two viability constraints: |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\new 3.txt` | 91 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\nodes_escalation.csv` | 28 | columns: Name,Domain,Standing,Rank,Effect,Requires_All,Requires_Any,Extra_Req,Monument |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\parity_harness.py` | 27 | parity_harness.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\patch_pursuit_domains.py` | 57 | patch_pursuit_domains.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\playstyle_reference.py` | 218 | playstyle_reference.py - one-page (landscape Letter) playstyle reference card. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\playstyles.py` | 784 | Playstyle module — playstyles drive tactic selection in combat. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\pursuit_review.html` | 122 | Renown Pursuit Review |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\pursuit_review.py` | 196 | pursuit_review.py — generate a single self-contained HTML page for reviewing |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\pursuit_tiles.py` | 267 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\reference_sheets.py` | 886 | Renown — Reference sheet generators. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\render_tree.py` | 249 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\render_trees.py` | 92 | Render the Escalation talent trees from nodes_escalation.csv to a |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\render_trees_2x2.py` | 211 | render_trees_2x2.py — render the Escalation talent tree as FOUR per-domain |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\renown_combat.py` | 562 | Renown combat simulator. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\renown_data.py` | 2574 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\renown_data_ce.py` | 2681 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\renown_faq.txt` | 372 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\retinue_gear_leaderboard.py` | 108 | ============================================================================ |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\routes_DISCARDED.py` | 158 | routes.py - new-player route sheet. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\run_tournament.bat` | 39 | Renown tournament runner — edit the values below, then double-click or run from cmd. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\run_tournament.py` | 197 | Standalone Renown tournament runner. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\sensitivity_sweep.py` | 226 | Input x Output sensitivity sweep for Renown combat. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\settlement_mats.py` | 290 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\spec_tree_sheet.py` | 1160 | Renown — Specialization Tree renderer. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tactic_eval.py` | 159 | Tactic matrix evaluator — per-statline 6x6 (Fall Back excluded). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tactic_init_threshold.py` | 156 | Threshold-conditioned tactic eval — where the gear->init coupling ACTUALLY decides games. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tactic_pruning.py` | 147 | Tactic-pruning eval (marginal-edge version) — does EQUIPMENT shape which tactics are worth picking? |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tactic_sheet.py` | 443 | Renown — Tactic card sheet generator (v3). |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\tournament_vec.py` | 359 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\two_monument_builds.py` | 118 | two_monument_builds.py — for the monument cap of 2, generate every viable |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\vectorized_combat.py` | 1831 | Vectorized matchup runner. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\verify_engine.py` | 253 | verify_engine.py — golden-case tests for the Escalation combat engine. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\verify_loadouts.py` | 228 | Local verification: does the optimized loadouts.py produce a pool IDENTICAL to the |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\verify_step1.py` | 31 | Step-1 gate: run on YOUR machine with numba ON, after wiping the cache. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\verify_step2.py` | 33 | Step-2 gate: run on YOUR machine with numba ON, cache wiped. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\wiki_markers.py` | 211 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ask-the-bot\equipment_table.csv` | 37 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ask-the-bot\factions_table.csv` | 42 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ask-the-bot\faq_export.py` | 350 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\ask-the-bot\renown_faq.txt` | 465 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\mapgen\build_board.py` | 294 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\mapgen\hexgen.py` | 281 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\New Text Document.txt` | 1 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\book.json` | 1805 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\build_docx.js` | 142 | ---- title |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\coastline.py` | 54 | coastline.py - metaball landmass outline. Sum of a few offset circular fields; |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\cultures.txt` | 791 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\draft.txt` | 220 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\gen_book_json.py` | 214 | gen_book_json.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\gen_pdf.py` | 416 | gen_pdf.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\intro.txt` | 306 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\renown_worldlore - Copy.py` | 1470 | renown_worldlore.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\renown_worldlore.md` | 266 | Renown — World Lore Framework |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\renown_worldlore.py` | 3364 | renown_worldlore.py |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\world.py` | 58 | world.py - fixed macro-geography of the setting. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\world.txt` | 1517 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\world_design.txt` | 2377 |  |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\worldbuilding\world_map.py` | 74 | world_map.py - schematic map with organic (radial-fBm) coastlines. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\equipment.csv` | 38 | columns: Name,Category,Tier,AP,Initiative,Save,Effects,Cost,Strike,Endurance,Morale,Pursuit Unlock,Note |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\factions.csv` | 42 | columns: Inspiration,AI Name,Feel,Difficulty,Strength,Mechanic,Pair,Complement |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\infrastructure.csv` | 18 | columns: Name,Category,Upkeep,Upkeep Frequency,Empire Bonus,Tier,Build Time,Requirement |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\spec_tree_sheet.py` | 1159 | Renown — Specialization Tree renderer. |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\spec_trees.csv` | 269 | columns: tree,pathology,node,parents,tier,domain,type |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\specs.csv` | 107 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\specs_escalation.csv` | 39 | columns: Pursuits,Type,Unlock Requirement,Mastery Requirement,Innate Effects,Mastery Effect,Builds Into |
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\generators\update_compendium.py` | 535 | update_compendium.py — drives Compendium.docx from the canonical CSVs. |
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
| `CE\Simulator\analyse_sim.py` | 190 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\Simulator\compare_hard.py` | 65 | compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI. |
| `CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\Simulator\competency.py` | 55 | competency.py <run> [--hard-only] — is each AI seat playing like a competent player? Per culture, from games.jsonl: |
| `CE\Simulator\culture_objectives.py` | 183 | culture_objectives.py <run> [<base run>] [--all-seats] — does each culture play toward its own objectives? |
| `CE\Simulator\diag_hard.py` | 40 | diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went. |
| `CE\Simulator\game_lab.py` | 161 | game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab |
| `CE\Simulator\guide_test.js` | 102 | guide_test.js — plays the guided first game (references/board/js/92_guide.js) from its start to its last step, headless. |
| `CE\Simulator\headsup.json` | 997 |  |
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
| `CE\Simulator\report_pack.py` | 128 | report_pack.py — the compact data behind the interactive sim report (report.html). Dec 22 2026. |
| `CE\Simulator\run_sim.bat` | 109 | Renown game simulator  —  CE build |
| `CE\Simulator\seasons_followup.json` | 33 |  |
| `CE\Simulator\seasons_package.json` | 11 |  |
| `CE\Simulator\sim_report.py` | 1117 | sim_report.py <run> [--base <run>] — the simulator run report: lab_out/sim/<run>/report.html (+ report.md). |
| `CE\Simulator\sim_runner.js` | 167 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\Simulator\temper_proposal_dec2.json` | 11 |  |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\treaty_test.js` | 67 | treaty_test.js — live test of the Dec 24 2026 rules: Alliances (Trade Agreement with every member, every member agrees, leaving and |
| `CE\Simulator\war_report.py` | 164 | Wars and conquest digest for sim_report (section 7c). Dec 21 2026. |
| `CE\Simulator\whatwins.py` | 100 | whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning? |
| `CE\Simulator\wire_test.js` | 262 | wire_test.js — live test of the Holding clauses the wiring audit can only read in parts (Dec 22 2026): Abbey, Aristocratic Court, Black Market, |
| `CE\Simulator\wiring_audit.js` | 94 | wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026) |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\info_probe.js` | 57 | info_probe.js — appended after sim_core.js when env SIM_INFO=1 (load_board.js). Record-only: what game information each AI |
| `CE\Simulator\engine\load_board.js` | 47 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 568 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
| `CE\Simulator\report\app.js` | 233 | app.js — filter row, views and charts of the interactive sim report (core.js does the sums) |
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
| `CE\a_boardgame_d10\CONTENTS.txt` | 35 |  |
| `CE\a_boardgame_d10\5 Video game\Renown.html` | — | generated HTML (5515 KB) |
| `CE\ask-the-bot\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\ask-the-bot\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\ask-the-bot\renown_faq.txt` | 525 |  |
| `CE\mapgen\app_shell.html` | 784 | Renown — Map Generator |
| `CE\mapgen\build_board.py` | 521 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\mapgen\build_mapapp.py` | 245 | build_mapapp.py - assemble renown-maps.html from its sources. |
| `CE\mapgen\gen.js` | 2019 | gen.js — Renown regional map generator, JS port. |
| `CE\mapgen\gen_cli.js` | 20 | gen_cli.js - run gen.js from Python (mapgen_regional.generate_region), so the app, the settlement |
| `CE\mapgen\gen_settlement_board.py` | 5268 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\mapgen\hexgen.py` | 258 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\mapgen\hexmap.py` | 85 | hexmap.py — the territory graph (C1). |
| `CE\mapgen\hexstyle.py` | 270 | hexstyle.py - the ONE source for how a board looks. |
| `CE\mapgen\map_svg.js` | 16 | map_svg.js - the printed map drawn by the video game's own map code (references/board/js/60_map.js, 61_atlas.js), so paper and screen match. |
| `CE\mapgen\mapgen.py` | 908 | mapgen.py — procedural Renown map generator. |
| `CE\mapgen\mapgen_regional.py` | 254 | mapgen_regional.py — preset-driven map generation for Renown, through gen.js. |
| `CE\mapgen\presets.js` | 1628 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\presets_boardgame.js` | 1628 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\region_presets.py` | 517 | region_presets.py — regional map-generation presets for Renown. |
| `CE\mapgen\renown-maps.html` | 4429 | Renown — Map Generator |
| `CE\mapgen\renown-maps_boardgame.html` | 4429 | Renown — Map Generator |
| `CE\references\action_spread.py` | 157 | action_spread.py - every action on one open-book spread: two portrait Letter pages, two columns each. |
| `CE\references\atlas_art.py` | 724 | Atlas map style for the settlement board (Dec 15 2026, tabled for review; Pixel stays the default). |
| `CE\references\atlas_icons.py` | 407 | Atlas map style (board setting, Dec 15 2026; tabled for review): an ink picture for every Holding, keyed by its PRINTED |
| `CE\references\atlas_ui_icons.py` | 181 | Atlas map style (Dec 15 2026, tabled for review): ink-and-wash versions of the board's small symbols, each drawn in a |
| `CE\references\bandit_card.py` | 230 | bandit_card.py - Bandit Card (landscape Letter), held by the Host with the Host token: Bandit Mechanics, what camps do, how to |
| `CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\references\build_compendium.py` | 394 |  |
| `CE\references\build_wiki.py` | 1542 |  |
| `CE\references\build_wiki_both.py` | 36 | build_wiki_both.py - the wiki of both games in one folder (Dec 24 2026): the RPG (renown_data_d10.py) at its top, so its addresses |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_icons.py` | 876 | card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF). |
| `CE\references\card_legend.py` | 154 | card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards |
| `CE\references\card_sheet.py` | 679 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 125 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 465 |  |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\court_mat.py` | 144 | court_mat.py - the Court Phase board (Dec 22 2026), 17 x 11 in, the Realm panel's size. |
| `CE\references\display_pdf.py` | 90 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 774 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\references\domain_board.py` | 382 | domain_board.py - landscape Domain Standing Board. |
| `CE\references\edict_cards.py` | 85 | edict_cards.py - the cards players place face down to issue their Edicts (Dec 23 2026): one per Domain and ENVOY_CARD_DOUBLE. |
| `CE\references\effect_registry.py` | 517 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\references\equipment_sheet.py` | 685 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\references\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\references\export_boardgame.py` | 82 | export_boardgame.py - fill the a_boardgame_d10 folder: every printed piece of the board game, freshly made (Dec 23 2026), and its video game page. |
| `CE\references\faction_sheet.py` | 446 | Renown — Faction card sheet generator. |
| `CE\references\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\references\faq_export.py` | 419 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\references\gen_holding_editor.py` | 174 | gen_holding_editor.py -- the Holding editor page (holding_editor.html): move, wire, cut and rewrite Holdings in a browser and |
| `CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\references\gen_layout_roots.py` | 136 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\references\gen_settlement_board.py` | 1309 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_editor.html` | — | generated HTML (425 KB) |
| `CE\references\holding_tree_sheet.py` | 220 | holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print: one chart per page (landscape |
| `CE\references\icon_mockup.py` | 162 | icon_mockup.py - MOCK-UP (Dec 5 2026): pixel icons for card text ("Gold +1000" -> 1000 + coin), Domain crests with |
| `CE\references\info_mockups.html` | — | generated HTML (686 KB) |
| `CE\references\info_mockups.py` | 376 | info_mockups.py - MOCK-UP (Dec 14 2026): the info-access review's proposals drawn in the board's own look |
| `CE\references\infra_board.py` | 137 | infra_board.py - landscape Infrastructure Board. |
| `CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\references\layout.json` | 1421 |  |
| `CE\references\layout_roots.json` | 1753 |  |
| `CE\references\layout_roots_short.json` | 1534 |  |
| `CE\references\layout_simple.json` | 1932 |  |
| `CE\references\lobby.html` | 136 | Renown |
| `CE\references\md_to_docx.py` | 352 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\references\monument_tracks_sheet.py` | 174 | monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays |
| `CE\references\package-lock.json` | 205 |  |
| `CE\references\package.json` | 6 |  |
| `CE\references\parity_efx.js` | 61 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\references\pixel_art64.py` | 619 | pixel_art64.py - Pixel map style at 64 px a hex (designer, Dec 15 2026: everything uplifted so it matches the 64 px |
| `CE\references\pixel_hex.py` | 422 | pixel_hex.py - Pixel map style: Settlements drawn at 64 px that fill their hex (designer, Dec 15 2026). |
| `CE\references\player_mat.py` | 312 | player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py; card slots take |
| `CE\references\playstyle_reference.py` | 465 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\references\pursuit_tiles.py` | 285 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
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
| `CE\references\rule_numbers.py` | 284 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 109 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 730 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (5989 KB) |
| `CE\references\settlement_board_boardgame.html` | — | generated HTML (5515 KB) |
| `CE\references\settlement_mats.py` | 303 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\references\stack_cards.py` | 211 | stack_cards.py - MOCK-UP (Dec 22 2026): one poker-size card (63 x 88 mm) per Holding, made to be stacked in a Ward: each new |
| `CE\references\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\references\table_aids.py` | 649 | table_aids.py - printed aids for running Renown at the table (one PDF, one aid per page): |
| `CE\references\tactic_sheet.py` | 448 | Renown — Tactic card sheet generator (v3). |
| `CE\references\track_cards.py` | 449 | track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card (80 x 140 mm), one card per Monument showing |
| `CE\references\wiki_markers.py` | 242 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\references\world.txt` | 1517 |  |
| `CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\references\board\body.html` | 227 |  |
| `CE\references\board\showcase_boardgame.json` | 1 |  |
| `CE\references\board\showcase_full.json` | 1 |  |
| `CE\references\board\js\00_core.js` | 68 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1333 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 767 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\15b_mapfirst.js` | 211 | ---- Map-first Realm view (Dec 13 2026, designer) -------------------------------------------------------------------------------- |
| `CE\references\board\js\15c_upgrades.js` | 130 | 15c_upgrades.js — Dec 13 2026 (designer): map-first upgrades. Settlement badges on the map plates, map lenses (Holdings / Income / |
| `CE\references\board\js\16_tally.js` | 150 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 181 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\17a_alliance.js` | 39 | ===================== ALLIANCES: joining and leaving (Dec 24 2026, designer) ===================== |
| `CE\references\board\js\18_negotiate.js` | 240 | ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere ===================== |
| `CE\references\board\js\20_state.js` | 750 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1959 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 112 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 454 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1555 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 286 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\52_simple_gear.js` | 68 | Simple equipment (build RENOWN_SIMPLE_GEAR=1, DATA.simpleGear): no Equip step. Each Force's kit is its Retinue's base |
| `CE\references\board\js\53_autobattle.js` | 35 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1199 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\references\board\js\56_ai_hard.js` | 283 | ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ---- |
| `CE\references\board\js\57_escalation.js` | 479 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\references\board\js\58_ai_temper.js` | 261 | ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ---- |
| `CE\references\board\js\59_ai_camps.js` | 67 | ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its |
| `CE\references\board\js\59a_ai_warmachine.js` | 92 | ---- the war machine (Nov 26 2026) ------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59b_ai_alliance.js` | 39 | ---- joining an Alliance: a Trade Agreement is each member's yes (Dec 24 2026; Nov 26: every member had to agree) ---------------------------------------------- |
| `CE\references\board\js\59c_ai_domains.js` | 36 | ---- Domain points go to the culture's main Domains first (Nov 26 2026) -------------------------------------------------------- |
| `CE\references\board\js\59d_ai_race.js` | 102 | ---- Domain race (Nov 27 2026) ----------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59e_ai_extras.js` | 186 | ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ---------------------------------------------------- |
| `CE\references\board\js\59f_ai_peace.js` | 23 | ---- AI: war weariness (Dec 2 2026) --------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59g_ai_war_effort.js` | 104 | ---- AI: the war effort (Dec 2 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59h_ai_hard_plays.js` | 94 | ---- Hard AI: culture plays (Dec 2 2026) ----------------------------------------------------------------------------------------- |
| `CE\references\board\js\59i_ai_envoy_odds.js` | 90 | ---- AI: Envoy odds that count the voters' Influence (Dec 2 2026) --------------------------------------------------------------- |
| `CE\references\board\js\59j_ai_doubt_room.js` | 20 | ---- AI: Doubt where it still moves Public Order (Dec 2 2026) ------------------------------------------------------------------- |
| `CE\references\board\js\59k_ai_win_odds.js` | 62 | ---- AI: Battle odds that count Standings (Dec 2 2026) ------------------------------------------------------------------------- |
| `CE\references\board\js\59l_ai_po_era.js` | 20 | ---- AI: the Aimless band by Era (Dec 3 2026) ---------------------------------------------------------------------------------- |
| `CE\references\board\js\59m_ai_war_reach.js` | 46 | ---- AI: war only on a rival its Armies can reach (Dec 3 2026) ----------------------------------------------------------------- |
| `CE\references\board\js\59n_ai_mon_race.js` | 24 | ---- AI: Monument races (Dec 3 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59o_ai_extort_targets.js` | 15 | ---- AI: targets for Extort slots (Dec 3 2026) --------------------------------------------------------------------------------- |
| `CE\references\board\js\59p_ai_unrest_path.js` | 48 | ---- AI: a path out of a Public Order spiral (Dec 3 2026) ------------------------------------------------------------------------ |
| `CE\references\board\js\59q_ai_beacon.js` | 18 | ---- AI: Beacon Towers' reactive Prowess action (Dec 3 2026; at-War March trigger since the designer's rewrite) ------------------ |
| `CE\references\board\js\59r_ai_edict_check.js` | 48 | ---- AI: check the Edict leader; held Monument / Wonder Edicts (Dec 3 2026, designer) ------------------------------------------ |
| `CE\references\board\js\59s_ai_host_slot.js` | 25 | ---- AI: a host's one rider slot goes to the best-ranked chain (Dec 4 2026) ------------------------------------------------------ |
| `CE\references\board\js\59t_ai_board_worth.js` | 166 | ---- Board-aware build worth (Dec 4 2026): every seat prices what a Holding / Infrastructure / Wonder does from the board as it |
| `CE\references\board\js\59x_ai_force_lead.js` | 15 | ---- Sim experiment: forced lead Domain (Dec 3 2026; off unless the sim sets AI_FORCE_LEAD) ------------------------------------- |
| `CE\references\board\js\59y_ai_force_mon.js` | 11 | ---- Sim experiment: forced Monument (Dec 4 2026; off unless the sim sets AI_FORCE_MON) ------------------------------------------ |
| `CE\references\board\js\59z_ai_order.js` | 49 | ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other |
| `CE\references\board\js\59zz_ai_domain_cap.js` | 52 | ---- Domain caps by culture shape (Dec 4 2026, designer) — the last word on where an AI seat's Domain Point goes ---- |
| `CE\references\board\js\59zzz_ai_foster_room.js` | 16 | ---- Foster Rebellion needs room (Dec 4 2026, designer): with outlaw_grows off, an AI seat never performs Foster Rebellion against |
| `CE\references\board\js\59zzzz_ai_convert.js` | 25 | ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ---- |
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
| `CE\references\board\js\59zzzzzzzzzzzzz_ai_trained.js` | 148 | ---- Trained AI and seat styles (Dec 22 2026, designer: "Hard / Trained", "Domain / Culture") ----------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzz_ai_own_score.js` | 41 | ---- own Renown scoring (Dec 24 2026, designer's trial): RC.ALLIANCE_BONUS_RENOWN > 0 ------------------------------------- |
| `CE\references\board\js\59zzzzzzzzzzzzzzz_ai_war_court.js` | 39 | ---- Declare War in Court, and War Weariness costing Renown (Dec 24 2026, designer's trial) ---------------------------------- |
| `CE\references\board\js\60_map.js` | 1691 | ---- Map view ---- |
| `CE\references\board\js\61_atlas.js` | 234 | ---- Atlas map style (Dec 15 2026; the default look from Dec 15 2026, designer - Pixel stays one click away) ---- |
| `CE\references\board\js\62_pixhex.js` | 65 | Pixel map style (designer, Dec 15 2026): Settlements drawn at 64 px that fill their hex, the same plan as the Atlas style |
| `CE\references\board\js\63_armyform.js` | 43 | ---- Armies one figure per Retinue (px64_troops.py pieces; designer, Dec 15 2026: "a dude per retinue so it gets bigger and |
| `CE\references\board\js\70_rules.js` | 963 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 550 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\references\board\js\85_ux.js` | 110 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\references\board\js\86_welcome.js` | 109 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\references\board\js\89_ai_memo.js` | 33 | ---- AI speed: totals remembered while one decision is worked out (Dec 22 2026) -------------------------------------------------- |
| `CE\references\board\js\90_app.js` | 408 | ===================== UNDO / REDO ===================== |
| `CE\references\board\js\92_guide.js` | 158 | ===================== GUIDED FIRST GAME (Dec 24 2026, designer) ===================== |
| `CE\references\holding_editor\editor.html` | 358 | Holding editor |
| `CE\worldbuilding\book.json` | 2070 |  |
| `CE\worldbuilding\build_docx.js` | 147 | map image: RENOWN_MAP (set by build_all_CE.bat), else map7.png beside this |
| `CE\worldbuilding\draft.txt` | 220 |  |
| `CE\worldbuilding\gen_book_json.py` | 214 | gen_book_json.py |
| `CE\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `CE\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `CE\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `CE\worldbuilding\gen_lore_fill.py` | 525 | gen_lore_fill.py |
| `CE\worldbuilding\gen_pdf.py` | 422 | gen_pdf.py |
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
| `Combatv3\build_compendium.py` | 368 |  |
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
| `Combatv3\wiki\actions-ref.html` | 18 | Actions — Renown |
| `Combatv3\wiki\bandits-ref.html` | 18 | Bandits — Renown |
| `Combatv3\wiki\domain-board-ref.html` | 18 | Domain Board — Renown |
| `Combatv3\wiki\domain-cunning.html` | 18 | Cunning Pursuits — Renown |
| `Combatv3\wiki\domain-industry.html` | 18 | Industry Pursuits — Renown |
| `Combatv3\wiki\domain-piety.html` | 18 | Piety Pursuits — Renown |
| `Combatv3\wiki\domain-prowess.html` | 18 | Prowess Pursuits — Renown |
| `Combatv3\wiki\economy-ref.html` | 18 | Economy Reference — Renown |
| `Combatv3\wiki\edicts-ref.html` | 18 | Edicts — Renown |
| `Combatv3\wiki\envoy-outcomes-ref.html` | 18 | Envoy Outcomes — Renown |
| `Combatv3\wiki\equipment-ref.html` | 18 | Equipment — Renown |
| `Combatv3\wiki\eras-ref.html` | 18 | Eras — Renown |
| `Combatv3\wiki\escalation-pursuits.html` | 18 | Escalation Combat Pursuits — Renown |
| `Combatv3\wiki\escalation-rules.html` | 18 | Escalation Battle Rules — Renown |
| `Combatv3\wiki\escalation.html` | 18 | Escalation Campaign — Renown |
| `Combatv3\wiki\factions.html` | 18 | Factions — Renown |
| `Combatv3\wiki\glossary.html` | 18 | Glossary — Renown |
| `Combatv3\wiki\index.html` | 18 | Renown Rules — Renown |
| `Combatv3\wiki\infrastructure-ref.html` | 18 | Infrastructure — Renown |
| `Combatv3\wiki\keywords-ref.html` | 18 | Combat Keywords — Renown |
| `Combatv3\wiki\lore-ages.html` | 18 | The Timeline — Renown |
| `Combatv3\wiki\lore-cultures.html` | 18 | The Fifteen — Renown |
| `Combatv3\wiki\lore-darkness.html` | 18 | The Age of Darkness — Renown |
| `Combatv3\wiki\lore-map.html` | 18 | The Map — Renown |
| `Combatv3\wiki\lore.html` | 18 | The World of Vaelohk — Renown |
| `Combatv3\wiki\paths.html` | 18 | Build Paths — Renown |
| `Combatv3\wiki\public-order-ref.html` | 18 | Public Order — Renown |
| `Combatv3\wiki\pursuits.html` | 18 | Pursuits — Renown |
| `Combatv3\wiki\reference-tables.html` | 18 | Reference Tables — Renown |
| `Combatv3\wiki\rules-action-mechanics.html` | 37 | Action Mechanics — Renown |
| `Combatv3\wiki\rules-armies.html` | 34 | Armies — Renown |
| `Combatv3\wiki\rules-bandits.html` | 55 | Bandits — Renown |
| `Combatv3\wiki\rules-battle-phase.html` | 58 | Battle Phase — Renown |
| `Combatv3\wiki\rules-core-principles.html` | 68 | Core Principles — Renown |
| `Combatv3\wiki\rules-council-phase.html` | 20 | Council Phase — Renown |
| `Combatv3\wiki\rules-cunning-actions.html` | 22 | Cunning Actions — Renown |
| `Combatv3\wiki\rules-diplomacy-actions.html` | 20 | Diplomacy Actions — Renown |
| `Combatv3\wiki\rules-diplomacy-treaties.html` | 42 | Diplomacy &amp; Treaties — Renown |
| `Combatv3\wiki\rules-domains-standings.html` | 26 | Domains &amp; Standings — Renown |
| `Combatv3\wiki\rules-empire-phase.html` | 52 | Empire Phase — Renown |
| `Combatv3\wiki\rules-envoy-phase.html` | 21 | Envoy Phase — Renown |
| `Combatv3\wiki\rules-industry-actions.html` | 21 | Industry Actions — Renown |
| `Combatv3\wiki\rules-influence.html` | 21 | Influence — Renown |
| `Combatv3\wiki\rules-infrastructure.html` | 28 | Infrastructure — Renown |
| `Combatv3\wiki\rules-introduction.html` | 64 | Introduction — Renown |
| `Combatv3\wiki\rules-piety-actions.html` | 19 | Piety Actions — Renown |
| `Combatv3\wiki\rules-player-setup.html` | 26 | Player Setup — Renown |
| `Combatv3\wiki\rules-prowess-actions.html` | 19 | Prowess Actions — Renown |
| `Combatv3\wiki\rules-public-order.html` | 24 | Public Order — Renown |
| `Combatv3\wiki\rules-renown.html` | 19 | Renown — Renown |
| `Combatv3\wiki\rules-rest-phase.html` | 39 | Rest Phase — Renown |
| `Combatv3\wiki\rules-seasons.html` | 20 | Seasons — Renown |
| `Combatv3\wiki\rules-settlements.html` | 28 | Settlements — Renown |
| `Combatv3\wiki\rules-siege-warfare.html` | 54 | Siege Warfare — Renown |
| `Combatv3\wiki\rules-table-setup.html` | 24 | Table Setup — Renown |
| `Combatv3\wiki\rules-territory-terrain.html` | 22 | Territory &amp; Terrain — Renown |
| `Combatv3\wiki\rules-the-turn.html` | 20 | The Turn — Renown |
| `Combatv3\wiki\rules-trade-income.html` | 34 | Trade &amp; Income — Renown |
| `Combatv3\wiki\rules-treasury-upkeep.html` | 29 | Treasury &amp; Upkeep — Renown |
| `Combatv3\wiki\search.js` | 7 |  |
| `Combatv3\wiki\seasons-ref.html` | 18 | Seasons — Renown |
| `Combatv3\wiki\settlements-ref.html` | 18 | Settlements — Renown |
| `Combatv3\wiki\standing-established.html` | 18 | Established Tier — Renown |
| `Combatv3\wiki\standing-rising.html` | 18 | Rising Tier — Renown |
| `Combatv3\wiki\standing-sovereign.html` | 18 | Sovereign Tier — Renown |
| `Combatv3\wiki\systems-ref.html` | 18 | Timers, Influence &amp; PO — Renown |
| `Combatv3\wiki\tactic-matrix-ref.html` | 18 | Tactic Matrix — Renown |
| `Combatv3\wiki\terrain-ref.html` | 18 | Terrain &amp; Movement — Renown |
| `Combatv3\wiki\treaties-ref.html` | 18 | Treaties &amp; Alliances — Renown |
| `Combatv3\wiki\turn-sequence.html` | 18 | Turn Sequence — Renown |
| `Combatv3\wiki\type-civic.html` | 18 | Civic — Renown |
| `Combatv3\wiki\type-craft.html` | 18 | Craft — Renown |
| `Combatv3\wiki\type-energy.html` | 18 | Energy — Renown |
| `Combatv3\wiki\type-husbandry.html` | 18 | Husbandry — Renown |
| `Combatv3\wiki\type-monument.html` | 19 | Monument — Renown |
| `Combatv3\wiki\type-power.html` | 18 | Power — Renown |
| `Combatv3\wiki\type-raw-materials.html` | 18 | Raw Materials — Renown |
| `Combatv3\wiki\type-secrecy.html` | 18 | Secrecy — Renown |
| `Combatv3\wiki\ui.js` | 26 | ── theme toggle (head script already applied the stored/system theme) ── |
| `Combatv3\wiki\wonders-ref.html` | 18 | Wonders — Renown |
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
| `RenownWiki\actions-ref.html` | 22 | Actions — Renown |
| `RenownWiki\bandits-ref.html` | 22 | Bandits — Renown |
| `RenownWiki\board.html` | 22 | Board Emulator — Renown |
| `RenownWiki\domain-board-ref.html` | 22 | Domain Board — Renown |
| `RenownWiki\domain-cunning.html` | 22 | Cunning Holdings — Renown |
| `RenownWiki\domain-industry.html` | 22 | Industry Holdings — Renown |
| `RenownWiki\domain-piety.html` | 22 | Piety Holdings — Renown |
| `RenownWiki\domain-prowess.html` | 22 | Prowess Holdings — Renown |
| `RenownWiki\economy-ref.html` | 22 | Economy Reference — Renown |
| `RenownWiki\edicts-ref.html` | 22 | Renown — Renown |
| `RenownWiki\envoy-outcomes-ref.html` | 22 | Edict Outcomes — Renown |
| `RenownWiki\equipment-ref.html` | 22 | Equipment — Renown |
| `RenownWiki\eras-ref.html` | 22 | Eras — Renown |
| `RenownWiki\escalation-pursuits.html` | 22 | Escalation Combat Holdings — Renown |
| `RenownWiki\escalation-rules.html` | 22 | Escalation Battle Rules — Renown |
| `RenownWiki\escalation.html` | 22 | Escalation Campaign — Renown |
| `RenownWiki\factions.html` | 22 | Heritages — Renown |
| `RenownWiki\glossary.html` | 22 | Glossary — Renown |
| `RenownWiki\index.html` | 22 | Renown Rules — Renown |
| `RenownWiki\infrastructure-ref.html` | 22 | Infrastructure — Renown |
| `RenownWiki\keywords-ref.html` | 22 | Combat Keywords — Renown |
| `RenownWiki\lore-ages.html` | 22 | The Timeline — Renown |
| `RenownWiki\lore-cultures.html` | 22 | The Fifteen — Renown |
| `RenownWiki\lore-darkness.html` | 22 | The Age of Darkness — Renown |
| `RenownWiki\lore-map.html` | 22 | The Map — Renown |
| `RenownWiki\lore.html` | 22 | The World of Vaelohk — Renown |
| `RenownWiki\maps.html` | 22 | Map Generator — Renown |
| `RenownWiki\paths.html` | 22 | Build Paths — Renown |
| `RenownWiki\public-order-ref.html` | 22 | Public Order — Renown |
| `RenownWiki\pursuits.html` | 22 | Holdings — Renown |
| `RenownWiki\reference-tables.html` | 22 | Reference Tables — Renown |
| `RenownWiki\rules-action-mechanics.html` | 45 | Action Mechanics — Renown |
| `RenownWiki\rules-armies.html` | 34 | Companies — Renown |
| `RenownWiki\rules-armor.html` | 24 | Armor — Renown |
| `RenownWiki\rules-bandits.html` | 98 | Bandits — Renown |
| `RenownWiki\rules-battles.html` | 66 | Battles — Renown |
| `RenownWiki\rules-core-principles.html` | 69 | Core Principles — Renown |
| `RenownWiki\rules-cunning-actions.html` | 23 | Cunning Actions — Renown |
| `RenownWiki\rules-diplomacy-actions.html` | 24 | Diplomacy Actions — Renown |
| `RenownWiki\rules-diplomacy-treaties.html` | 61 | Diplomacy &amp; Treaties — Renown |
| `RenownWiki\rules-domains-standings.html` | 28 | Domains &amp; Standings — Renown |
| `RenownWiki\rules-holdings-mastery-chains.html` | 40 | Holdings &amp; Mastery Chains — Renown |
| `RenownWiki\rules-holdings.html` | 25 | Holdings — Renown |
| `RenownWiki\rules-index.html` | 23 | Index — Renown |
| `RenownWiki\rules-industry-actions.html` | 27 | Industry Actions — Renown |
| `RenownWiki\rules-influence.html` | 25 | Influence — Renown |
| `RenownWiki\rules-infrastructure.html` | 33 | Infrastructure — Renown |
| `RenownWiki\rules-introduction.html` | 47 | Introduction — Renown |
| `RenownWiki\rules-melee-weapons.html` | 23 | Melee Weapons — Renown |
| `RenownWiki\rules-movement.html` | 30 | Movement — Renown |
| `RenownWiki\rules-piety-actions.html` | 25 | Piety Actions — Renown |
| `RenownWiki\rules-player-setup.html` | 30 | Player Setup — Renown |
| `RenownWiki\rules-prowess-actions.html` | 24 | Prowess Actions — Renown |
| `RenownWiki\rules-public-order.html` | 30 | Public Order — Renown |
| `RenownWiki\rules-ranged-weapons.html` | 23 | Ranged Weapons — Renown |
| `RenownWiki\rules-reading-these-rules.html` | 36 | Reading These Rules — Renown |
| `RenownWiki\rules-renown.html` | 24 | Renown — Renown |
| `RenownWiki\rules-resources.html` | 32 | Resources — Renown |
| `RenownWiki\rules-seasons.html` | 25 | Seasons — Renown |
| `RenownWiki\rules-settlements.html` | 33 | Settlements — Renown |
| `RenownWiki\rules-setup-order.html` | 32 | Setup Order — Renown |
| `RenownWiki\rules-shields.html` | 23 | Shields — Renown |
| `RenownWiki\rules-siege-warfare.html` | 60 | Siege Warfare — Renown |
| `RenownWiki\rules-table-setup.html` | 26 | Table Setup — Renown |
| `RenownWiki\rules-territory-terrain.html` | 26 | Territory &amp; Terrain — Renown |
| `RenownWiki\rules-the-turn.html` | 74 | The Turn — Renown |
| `RenownWiki\rules-trade-income.html` | 35 | Trade &amp; Income — Renown |
| `RenownWiki\rules-treasury-upkeep.html` | 54 | Treasury &amp; Upkeep — Renown |
| `RenownWiki\search.js` | 7 |  |
| `RenownWiki\seasons-ref.html` | 22 | Seasons — Renown |
| `RenownWiki\settlement_board.html` | — | generated HTML (6092 KB) |
| `RenownWiki\settlements-ref.html` | 22 | Settlements — Renown |
| `RenownWiki\standing-established.html` | 22 | Established Tier — Renown |
| `RenownWiki\standing-rising.html` | 22 | Rising Tier — Renown |
| `RenownWiki\standing-sovereign.html` | 22 | Sovereign Tier — Renown |
| `RenownWiki\systems-ref.html` | 22 | Timers, Influence &amp; PO — Renown |
| `RenownWiki\tactic-matrix-ref.html` | 22 | Tactic Matrix — Renown |
| `RenownWiki\terrain-ref.html` | 22 | Terrain &amp; Movement — Renown |
| `RenownWiki\treaties-ref.html` | 22 | Treaties &amp; Alliances — Renown |
| `RenownWiki\turn-sequence.html` | 22 | Turn Sequence — Renown |
| `RenownWiki\type-arms.html` | 22 | Arms — Renown |
| `RenownWiki\type-commerce.html` | 22 | Commerce — Renown |
| `RenownWiki\type-court.html` | 22 | Court — Renown |
| `RenownWiki\type-devotion.html` | 22 | Devotion — Renown |
| `RenownWiki\type-husbandry.html` | 22 | Husbandry — Renown |
| `RenownWiki\type-logistics.html` | 22 | Logistics — Renown |
| `RenownWiki\type-monument.html` | 22 | Monument — Renown |
| `RenownWiki\type-raw-materials.html` | 22 | Raw Materials — Renown |
| `RenownWiki\type-secrecy.html` | 22 | Secrecy — Renown |
| `RenownWiki\type-works.html` | 22 | Works — Renown |
| `RenownWiki\ui.js` | 42 | theme toggle (head script already applied the stored/default theme) |
| `RenownWiki\mapgen\renown-maps.html` | 4432 | Renown — Map Generator |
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
| `VERSION` | 65 | str | '0.5.0.11' |
| `BLUNDER_THR` | 98 | int | 10 |
| `DICE_PROVENANCE` | 99 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `INSOLVENCY_WIPES_DEBT` | 102 | bool | True |
| `CONQUEST_DOUBT` | 103 | int | 5 |
| `CONQUEST_ATTACKER_DOUBT` | 104 | int | 5 |
| `CONVERT_DOUBT` | 105 | int | 5 |
| `SACK_EXTORT_PER_TIER` | 106 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 107 | NoneType |  |
| `INTERCEPT_EXTORT_PER_CRAFT` | 108 | int | 0 |
| `WEALTH_EDICT_GOLD` | 109 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 116 | int | 34 |
| `GRAND_AUCTION_MIN` | 117 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 118 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 119 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 120 | dict | 5 |
| `MUSTER_RANGE` | 128 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 129 | bool | False |
| `MARCH_MULTIPLIER` | 130 | int | 2 |
| `PO_MIN` | 131 | int | -10 |
| `PO_MAX` | 132 | int | 10 |
| `UPRISING_COOLDOWN` | 133 | int | 4 |
| `INITIATIVE_MIN` | 134 | int | 0 |
| `INITIATIVE_MAX` | 135 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 136 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 137 | bool | True |
| `INIT_FLOOR` | 138 | bool | False |
| `STANDING_THRESHOLDS` | 139 | dict | 4 |
| `STANDING_RANK` | 148 | dict | 4 |
| `BANDIT_OPTIONS` | 154 | dict | 7 |
| `UPRISING_NAME` | 164 | str | 'Uprising' |
| `INFRA_ON` | 166 | bool | True |
| `INFRA_GARRISONS` | 168 | bool | True |
| `GARRISON_GROWS` | 169 | bool | False |
| `ONE_RETINUE` | 170 | bool | False |
| `MUSTER_FULL` | 171 | bool | False |
| `EQUIP_PHASE` | 172 | bool | False |
| `STEADY` | 182 | str | 'Steady' |
| `UNWIELDY` | 183 | str | 'Unwieldy' |
| `TWO_H` | 184 | str | '2H' |
| `DEADLY` | 185 | str | 'Deadly' |
| `SHATTER_ARMOR` | 186 | str | 'Deadly' |
| `UNSTOPPABLE` | 187 | str | 'Unstoppable' |
| `CLEAVE` | 188 | str | 'Cleave' |
| `POISON` | 189 | str | 'Poison' |
| `NIMBLE` | 190 | str | 'Nimble' |
| `DRILLED` | 191 | str | 'Drilled' |
| `DESTROY_SHIELD` | 192 | str | 'Destroy Shield' |
| `BLUNDER` | 193 | str | 'Blunder' |
| `ONE_SHOT` | 194 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 195 | str | 'Second Volley' |
| `DEFLECT` | 196 | str | 'Deflect' |
| `IMMUNE_PANIC` | 197 | str | 'Immune Panic' |
| `UNBREAKABLE` | 198 | str | 'Unbreakable' |
| `PARRY` | 199 | str | 'Parry' |
| `RIPOSTE` | 200 | str | 'Riposte' |
| `UNBALANCED` | 201 | str | 'Unbalanced' |
| `CRUDE` | 203 | str | 'Unbalanced' |
| `NO_PARRY` | 204 | str | 'Unbalanced' |
| `RECOVER` | 205 | str | 'Recover' |
| `SERRATED` | 206 | str | 'Serrated' |
| `SERRATED_MOD` | 207 | int | 2 |
| `ENDURING` | 208 | str | 'Enduring' |
| `STRAIN` | 209 | str | 'Strained' |
| `MINUS_1_TBH` | 210 | str | 'Shielded' |
| `PONDEROUS` | 211 | str | 'Ponderous' |
| `PROOF` | 212 | bool | False |
| `GUSSETED` | 214 | str | 'Gusseted' |
| `PLANISHING` | 216 | str | 'Gusseted' |
| `SHIELD_WALL` | 217 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 218 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 219 | str | 'Advanced Ranger' |
| `RANGER` | 220 | str | 'Ranger' |
| `FIRST_CHARGE` | 221 | str | 'First Charge' |
| `CHARGE_TACTIC` | 222 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 223 | int | -1 |
| `FIRST_CHARGE_PARRY` | 224 | int | 1 |
| `WEDGE` | 225 | str | 'Cavalry Charge' |
| `HARDENED` | 227 | str | 'Hardened' |
| `ARTICULATED` | 229 | str | 'Articulated' |
| `ARTICULATED_SAVE` | 230 | int | 8 |
| `FLUTED` | 231 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 232 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 235 | str | 'Ranged' |
| `BRACED` | 236 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 237 | dict | 1 |
| `FATIGUE_TOKEN` | 241 | str | 'Fatigue Token' |
| `CRUSADER` | 242 | str | 'Righteous Fervour' |
| `EXPOSED` | 245 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 246 | str | 'Cunning' |
| `PREPARED` | 251 | str | 'Prepared' |
| `BOLSTERED` | 254 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 257 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 260 | int | -4 |
| `CONDEMNED_INFLUENCE` | 265 | int | -4 |
| `IMMUNE` | 267 | str | 'Immune' |
| `immune` | 268 | function |  |
| `NEGATE` | 273 | str | 'Negate' |
| `negate` | 274 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 280 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 281 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 282 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 283 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 284 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 285 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 286 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 287 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 289 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 291 | str | 'Negate Gusseted' |
| `NEGATE_TEMPERED` | 292 | str | 'Negate Gusseted' |
| `NEGATE_RIPOSTE` | 293 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 294 | str | 'Negate Shielded' |
| `HOOK` | 295 | str | 'Hook' |
| `HOOK_1` | 296 | str | 'Hook 1' |
| `HOOK_2` | 297 | str | 'Hook 2' |
| `HOOK_3` | 298 | str | 'Hook 3' |
| `PHALANX` | 299 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 300 | str | 'Immune Hook' |
| `SHIELDED_2` | 301 | str | 'Shielded 2' |
| `SHIELDED_3` | 302 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 303 | str | '-1 to Parry' |
| `HALFSWORD` | 304 | str | 'Halfsword' |
| `DUAL_WIELD` | 305 | str | 'Dual Wield' |
| `FLORENTINE` | 306 | str | 'Florentine' |
| `PIVOTAL` | 307 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 310 | int | 5 |
| `MORALE_GLOSSARY` | 333 | dict | 4 |
| `ARMY_MAX_RETINUES` | 363 | int | 25 |
| `FRONT_LINE_MAX` | 366 | int | 10 |
| `RESERVE_MAX` | 367 | int | 5 |
| `MORALE_DICE_MAX` | 368 | int | 5 |
| `ENDURANCE_REGAIN` | 369 | int | 1 |
| `SHORT_PATHS` | 381 | bool | False |
| `SIMPLE_GEAR` | 382 | bool | False |
| `NEW_ECON` | 387 | bool | False |
| `TIER_GEAR` | 392 | bool | False |
| `FLORENTINE_PARRY` | 395 | int | 9 |
| `SIMPLE_GEAR_BASE` | 398 | dict | 5 |
| `SIMPLE_GEAR_NAMES` | 406 | dict | 23 |
| `RETINUES` | 417 | dict | 5 |
| `WEAPONS` | 425 | dict | 23 |
| `WEAPON_2H_PROFILES` | 459 | dict | 2 |
| `CAVALRY_WEAPONS` | 460 | tuple | 2 |
| `RANGED_WEAPON` | 461 | list | 3 |
| `RANGED` | 462 | dict | 6 |
| `SHIELDS` | 472 | dict | 6 |
| `ARMORS` | 481 | dict | 6 |
| `TIER_GEAR_WEAPONS` | 493 | dict | 11 |
| `TIER_GEAR_RANGED` | 509 | dict | 5 |
| `TIER_GEAR_SHIELDS` | 517 | dict | 3 |
| `TIER_GEAR_ARMORS` | 522 | dict | 6 |
| `TIER_GEAR_RETINUES` | 530 | dict | 1 |
| `TIERS` | 534 | list | 5 |
| `TIER_UNLOCK` | 535 | dict | 5 |
| `STANDING_EFFECTS` | 546 | dict | 4 |
| `TACTIC_PAIRS` | 571 | dict | 28 |
| `TACTIC_MATRIX` | 621 | dict | 49 |
| `TACTICS` | 623 | list | 7 |
| `TACTIC_NOTES` | 628 | dict | 6 |
| `BATTLE_NARRATION` | 641 | dict | 19 |
| `CULTURE_SELF_MADE` | 689 | str | 'Self-made' |
| `CULTURES` | 691 | dict | 15 |
| `SHORT_PATH_MONUMENTS` | 854 | dict | 15 |
| `TIER_GEAR_MONUMENTS` | 871 | dict | 2 |
| `NODES` | 892 | dict | 152 |
| `SHORT_PATH_CUTS` | 1972 | tuple | 20 |
| `SHORT_PATH_NODES` | 1973 | dict | 77 |
| `NEW_ECON_NODES` | 2054 | dict | 15 |
| `TIER_GEAR_CUTS` | 2072 | tuple | 4 |
| `TIER_GEAR_NODES` | 2073 | dict | 28 |
| `TIER_GEAR_SHIELD_FALLBACK` | 2103 | dict | 1 |
| `TIER_GEAR_WORTH` | 2104 | dict | 27 |
| `DEPRECATED_NODES` | 2134 | dict | 5 |
| `HOLDING_GROUPS` | 2144 | dict | 9 |
| `SCOPES` | 2161 | tuple | 3 |
| `SCOPE_BY_TYPE` | 2162 | dict | 2 |
| `LINE_LABELS` | 2166 | dict | 32 |
| `lines_of` | 2201 | function |  |
| `REQ_KEY` | 2207 | str | 'infrastructure_req' |
| `REQ_LABEL` | 2208 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 2210 | list | 10 |
| `CHAIN_TERM` | 2212 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 2216 | str | 'Upkeep' |
| `SUPPLY_TERM` | 2217 | str | 'Supply' |
| `PURSUIT_TERM` | 2219 | tuple | 2 |
| `node_parents` | 2221 | function |  |
| `get_data` | 2229 | function |  |
| `MONUMENT_SUMMARY` | 2238 | dict | 27 |
| `MONUMENT_TRACK_OBJECTIVE` | 2291 | dict | 30 |
| `WONDER_SUMMARY` | 2335 | dict | 4 |
| `efficient_graph` | 2347 | function |  |
| `EFFICIENT_MULTI` | 2357 | dict | 144 |
| `EFFICIENT` | 2358 | dict | 144 |
| `HOLDING_KEYWORDS` | 2363 | dict | 4 |
| `INFRA_PER_SETTLEMENT` | 2384 | bool | True |
| `INFRASTRUCTURE` | 2385 | dict | 20 |
| `INFRASTRUCTURE_CUT` | 2510 | dict | 0 |
| `WONDERS` | 2515 | dict | 4 |
| `INFRASTRUCTURE_RETIRED` | 2517 | dict | 2 |
| `INFRA_TIERS` | 2523 | list | 5 |
| `HAMLET_RANGE` | 2532 | int | 2 |
| `SETTLEMENTS` | 2537 | dict | 5 |
| `TAX_PER_REACH` | 2550 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2551 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2553 | int | 0 |
| `SETTLEMENT_REACH_RULE` | 2555 | str | "A Settlement's tax income is 2000 × its |
| `PRESENCE_RANGE` | 2564 | int | 1 |
| `WARD_MODEL` | 2568 | str | 'range1' |
| `WARD_RULES` | 2569 | dict | 2 |
| `WARD_RULE` | 2577 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2581 | int | 0 |
| `ERAS` | 2586 | dict | 5 |
| `YEAR_TRACK` | 2614 | bool | True |
| `SEASONS_PER_YEAR` | 2615 | int | 4 |
| `ARMY_COST_PER_ERA` | 2622 | int | 2500 |
| `PO_BANDS` | 2646 | dict | 11 |
| `po_scale` | 2665 | function |  |
| `po_value` | 2672 | function |  |
| `po_effect` | 2677 | function |  |
| `PUBLIC_ORDER` | 2684 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2685 | dict | 5 |
| `PO_MODIFIERS` | 2691 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2711 | dict | 1 |
| `DOMAIN_BOARD` | 2722 | dict | 6 |
| `TALLY_SUPPORT` | 2751 | bool | True |
| `WORKS_PHASE_ACTIONS` | 2757 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2758 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2759 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2762 | bool | False |
| `SEASONS` | 2773 | dict | 4 |
| `TRADE_RULES` | 2782 | dict | 6 |
| `TIMERS` | 2791 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2806 | int | 4 |
| `SETTLE_MIN_RANGE` | 2807 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2808 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2809 | int | 4 |
| `TERRAIN` | 2811 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 2832 | dict | 6 |
| `TACTICAL_TERRAIN` | 2844 | dict | 7 |
| `TACTICAL_GLOBAL` | 2860 | list | 1 |
| `COUNCIL_DOMAIN` | 2869 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 2870 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 2877 | dict | 4 |
| `SEASON_EXTRA` | 2884 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 2886 | int | 1 |
| `VOTE_BY_DOMAIN` | 2889 | bool | True |
| `ENVOY_PHASE_SPRING` | 2890 | NoneType |  |
| `COURT_SESSIONS` | 2893 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 2900 | str | 'Redouble' |
| `ACTION_REMINDERS` | 2903 | dict | 21 |
| `ENDORSED_REMINDERS` | 2926 | dict | 4 |
| `CONDEMNED_REMINDERS` | 2932 | dict | 4 |
| `FORUM_DOMAIN` | 2938 | NoneType |  |
| `FORUM_ACTIONS` | 2939 | int | 1 |
| `PHASES` | 2940 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 2941 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 2945 | tuple | 2 |
| `STARTING_TREASURY` | 2946 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 2953 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 2954 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 2956 | bool | True |
| `SETUP_CAPITAL_PICKS` | 2957 | int | 1 |
| `SETUP_HAMLET_PICKS` | 2958 | int | 1 |
| `SETUP_PICK_TYPES` | 2959 | tuple | 1 |
| `SETUP_PICK_TEXT` | 2960 | str | 'Raw Material' |
| `SETUP_HAMLET_STARTER` | 2961 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 2962 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 2963 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 2967 | int | 0 |
| `HAMLET_REPEATABLE` | 2969 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 2970 | str | 'Common Land' |
| `HAMLET_ONLY` | 2972 | tuple | 2 |
| `HAMLET_ONLY_TEXT` | 2973 | str | 'Arable Land and Manor House' |
| `AGES` | 2979 | dict | 5 |
| `AGE_YEAR_SEASON` | 2986 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 2989 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 2990 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 2991 | int | 4 |
| `BOARD_SIZES` | 2994 | dict | 7 |
| `RENOWN_MAX` | 2998 | int | 40 |
| `RENOWN_PER_TURN` | 2999 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 3000 | int | 1 |
| `DOMAIN_MAX` | 3005 | int | 24 |
| `BUILD_TIMERS` | 3014 | dict | 11 |
| `HOLDING_UPKEEP` | 3030 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3031 | int | 0 |
| `HOLDING_TIER_COST` | 3033 | dict | 4 |
| `HOLDING_COST_STEP` | 3045 | int | 1000 |
| `HOLDING_BUILD_COST` | 3046 | dict | 4 |
| `BUILD_TIMER_GOLD` | 3047 | int | 1000 |
| `INFRA_TIER_COST` | 3050 | dict | 5 |
| `HOLDING_BUILD_RULE` | 3052 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 3055 | function |  |
| `holding_step` | 3062 | function |  |
| `holding_cost` | 3068 | function |  |
| `holding_build_time` | 3075 | function |  |
| `holding_build_cost` | 3078 | function |  |
| `HOLDING_COST_TEXT` | 3085 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 3086 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 3103 | dict | 3 |
| `UPKEEP_TRACKS` | 3113 | dict | 3 |
| `pursuit_upkeep` | 3120 | function |  |
| `ARMY_UPKEEP_NOTE` | 3131 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 3150 | dict | 12 |
| `BANDIT_CAMP_START` | 3189 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3190 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3192 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3193 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3195 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3205 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 3209 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3222 | int | 1 |
| `BANDIT_ERA_STANDING` | 3223 | dict | 5 |
| `BANDITS` | 3224 | dict | 5 |
| `WILD_OUTLAW` | 3240 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3252 | bool | False |
| `WILD_ZONES_FILL` | 3253 | bool | False |
| `WILD_ZONES_FORMULA` | 3254 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3255 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3256 | str | ', at most 1' |
| `wild_outlaw_count` | 3257 | function |  |
| `BANDIT_CAMP_REACH` | 3264 | str | 'province' |
| `BANDIT_BEHAVIOR` | 3270 | dict | 8 |
| `BANDIT_FACES` | 3283 | int | 10 |
| `BANDIT_CUNNING_MIN` | 3284 | int | 10 |
| `die_table_ranges` | 3287 | function |  |
| `die_table_rows` | 3295 | function |  |
| `die_table_text` | 3303 | function |  |
| `die_table_lookup` | 3311 | function |  |
| `die_table_verify` | 3318 | function |  |
| `die_table_weights` | 3337 | function |  |
| `BANDIT_CUNNING_TABLE` | 3347 | dict | 4 |
| `bandit_cunning_ranges` | 3354 | function |  |
| `bandit_cunning_rows` | 3355 | function |  |
| `bandit_cunning_lookup` | 3356 | function |  |
| `bandit_cunning_text` | 3358 | function |  |
| `BANDIT_TACTIC_TABLE` | 3365 | dict | 6 |
| `BANDIT_TACTICS` | 3373 | list | 6 |
| `bandit_tactic_ranges` | 3375 | function |  |
| `bandit_tactic_rows` | 3376 | function |  |
| `bandit_tactic_lookup` | 3377 | function |  |
| `verify_bandit_tables` | 3380 | function |  |
| `VASSAL_EXCHANGE_CAP` | 3408 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3409 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3410 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3413 | bool | True |
| `INFLUENCE_GAIN` | 3420 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3435 | dict | 4 |
| `CUNNING_EXTORT` | 3449 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 3450 | int | 5000 |
| `CUNNING_DOUBT` | 3451 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3454 | int | 4000 |
| `ENVOY_OUTCOMES` | 3455 | dict | 5 |
| `ACTIONS` | 3482 | dict | 26 |
| `DEPRECATED_ACTIONS` | 3721 | dict | 2 |
| `TREATIES` | 3726 | dict | 4 |
| `DEPRECATED_TREATIES` | 3733 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3738 | int | 1 |
| `ALLY_NO_OPPOSE` | 3739 | bool | False |
| `WAR_IN_COURT` | 3746 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3747 | int | 1 |
| `WAR_WEARINESS_MIN` | 3748 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3749 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3750 | bool | False |
| `VASSAL_SHARES_WIN` | 3751 | bool | False |
| `VASSALS_FREED` | 3752 | bool | True |
| `SPOILS_MODIFIED` | 3753 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3754 | dict | 6 |
| `ALLIANCE_RULES` | 3756 | list | 7 |
| `EDICT_STREAK_TURNS` | 3773 | int | 5 |
| `DURESS_SOURCES` | 3776 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3778 | int | 40 |
| `GAME_YEARS` | 3779 | int | 10 |
| `DECLINE_ERA` | 3786 | str | 'Collapse' |
| `DECLINE_RENOWN` | 3787 | int | 33 |
| `DECLINE_YEAR` | 3788 | int | 9 |
| `DECLINE_TABLE` | 3789 | dict | 10 |
| `DECLINE_START` | 3802 | int | 1 |
| `EDICT_UNIQUE` | 3805 | bool | False |
| `EDICT_UNIQUE_RULE` | 3810 | str | "Sovereign Standing, Monument and Wonder |
| `IMPERIUM_PCT` | 3826 | int | 50 |
| `MASTERMIND_TOKENS` | 3829 | int | 10 |
| `RENOWN_NAMES` | 3832 | dict | 8 |
| `renown_name` | 3842 | function |  |
| `EDICTS` | 3843 | dict | 11 |
| `COSTS` | 3867 | dict | 13 |
| `SIEGE_CALCULUS` | 3887 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 3898 | dict | 2 |
| `FACTIONS` | 3911 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4652 | dict | 3 |
| `NAME_DISPLAY` | 4667 | dict | 187 |
| `TIER_DISPLAY` | 4741 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4747 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4754 | str | 'Authority' |
| `display_score` | 4764 | function |  |
| `ALIASES` | 4775 | dict | 190 |
| `EFFECT_SHORT` | 4779 | dict | 12 |
| `display` | 4802 | function |  |
| `display_tags` | 4807 | function |  |
| `display_tier` | 4824 | function |  |
| `display_text` | 4837 | function |  |
| `TIMING_LABELS` | 4872 | dict | 6 |
| `LEADIN_RE` | 4881 | Pattern |  |
| `leadin_split` | 4884 | function |  |
| `leadin_wrap` | 4900 | function |  |
| `display_list` | 4905 | function |  |
| `display_md` | 4915 | function |  |
| `display_html` | 4922 | function |  |
| `display_obj` | 4934 | function |  |
| `undisplay` | 4947 | function |  |
| `verify_aliases` | 4956 | function |  |
| `GLOSSARY` | 5010 | dict | 207 |
| `PO_GLOSS_TERMS` | 5211 | list | 19 |
| `GLOSSARY_POINTERS` | 5232 | dict | 6 |
| `HOVER_NOLINK` | 5235 | list | 1 |
| `expand_immune_lists` | 5269 | function |  |
| `expand_unlock_lists` | 5278 | function |  |
| `GLOSSARY_CATEGORIES` | 5360 | list | 19 |
| `WIKI_NOLINK` | 5393 | list | 5 |
| `GLOSSARY_SEE` | 5402 | dict | 107 |
| `AI_DOMAIN_POINTS` | 5456 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 5458 | list | 8 |
| `AI_FAITH_AVOID` | 5469 | list | 5 |
| `AI_STYLE` | 5492 | dict | 3 |
| `AI_ARCHETYPE` | 5518 | dict | 8 |
| `AI_PO_GOLD` | 5532 | int | 800 |
| `AI_MUSTER` | 5534 | dict | 3 |
| `AI_DIPLOMACY` | 5536 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5549 | dict | 24 |
| `AI_TEMPERAMENT` | 5642 | dict | 15 |
| `ESCALATION_STRUGGLE` | 6011 | list | 3 |
| `ESCALATION` | 6016 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 6060 | float | 0.5 |
| `holding_combat_tags` | 6077 | function |  |
| `PACKAGE_RANGED` | 6252 | dict | 5 |
| `PACKAGE_WORTH` | 6253 | dict | 3 |
| `PACKAGE_PAIR` | 6254 | dict | 1 |
| `package_spec` | 6257 | function |  |
| `package_kits` | 6279 | function |  |
| `SIMPLE_AP_CAP` | 6308 | int | -10 |
| `SIMPLE_PARRY_BASE` | 6309 | int | 8 |
| `simple_gear_spec` | 6310 | function |  |
| `simple_gear_kit` | 6339 | function |  |
| `simple_gear_names` | 6360 | function |  |
| `package_ranged_name` | 6364 | function |  |
| `simple_gear_register` | 6371 | function |  |
| `holding_upkeep` | 6387 | function |  |
| `holding_domain` | 6400 | function |  |
| `HOLDING_SIM` | 6419 | dict | 152 |
| `AI_PROFILES` | 6431 | dict | 15 |
| `FACTION_NAMES` | 6453 | dict | 58 |
| `FACTION_TERM` | 6461 | tuple | 2 |
| `faction_body` | 6467 | function |  |
| `PREPARED_ON` | 6534 | bool | True |
| `gear_sources` | 6572 | function |  |
| `package_rows` | 6588 | function |  |
| `CLAIM_DISPLAY` | 6602 | dict | 49 |
| `COMPANY_DISPLAY` | 6658 | dict | 10 |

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
| `CLAIM_TERMS` | 26 | bool | True |
| `COMPANY_TERMS` | 31 | bool | True |
| `HERITAGES` | 35 | bool | False |
| `DECLINE_FROM_COLLAPSE` | 36 | bool | True |
| `END_AFTER_ZENITH` | 39 | bool | True |
| `DECLINE` | 40 | bool | False |
| `VERSION` | 43 | str | '0.5.0.11' |
| `BLUNDER_THR` | 76 | int | 10 |
| `DICE_PROVENANCE` | 77 | str | 'd10 / Focused 8+ / Parry 8+ / Recover 8 |
| `INSOLVENCY_WIPES_DEBT` | 80 | bool | False |
| `CONQUEST_DOUBT` | 81 | int | 5 |
| `CONQUEST_ATTACKER_DOUBT` | 82 | int | 5 |
| `CONVERT_DOUBT` | 83 | int | 5 |
| `SACK_EXTORT_PER_TIER` | 84 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 85 | NoneType |  |
| `INTERCEPT_EXTORT_PER_CRAFT` | 86 | int | 0 |
| `WEALTH_EDICT_GOLD` | 87 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 94 | int | 34 |
| `GRAND_AUCTION_MIN` | 95 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 96 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 97 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 98 | dict | 5 |
| `MUSTER_RANGE` | 106 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 107 | bool | False |
| `MARCH_MULTIPLIER` | 108 | int | 2 |
| `PO_MIN` | 109 | int | -10 |
| `PO_MAX` | 110 | int | 10 |
| `UPRISING_COOLDOWN` | 111 | int | 4 |
| `INITIATIVE_MIN` | 112 | int | 0 |
| `INITIATIVE_MAX` | 113 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 114 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 115 | bool | True |
| `INIT_FLOOR` | 116 | bool | False |
| `STANDING_THRESHOLDS` | 117 | dict | 4 |
| `STANDING_RANK` | 126 | dict | 4 |
| `BANDIT_OPTIONS` | 132 | dict | 7 |
| `UPRISING_NAME` | 142 | str | 'Insurrection' |
| `INFRA_GARRISONS` | 143 | bool | True |
| `GARRISON_GROWS` | 144 | bool | True |
| `MUSTER_FULL` | 145 | bool | True |
| `EQUIP_PHASE` | 146 | bool | True |
| `ONE_RETINUE` | 147 | bool | True |
| `STEADY` | 157 | str | 'Steady' |
| `UNWIELDY` | 158 | str | 'Unwieldy' |
| `TWO_H` | 159 | str | '2H' |
| `DEADLY` | 160 | str | 'Deadly' |
| `SHATTER_ARMOR` | 161 | str | 'Deadly' |
| `UNSTOPPABLE` | 162 | str | 'Unstoppable' |
| `CLEAVE` | 163 | str | 'Cleave' |
| `POISON` | 164 | str | 'Poison' |
| `NIMBLE` | 165 | str | 'Nimble' |
| `DRILLED` | 166 | str | 'Drilled' |
| `DESTROY_SHIELD` | 167 | str | 'Destroy Shield' |
| `BLUNDER` | 168 | str | 'Blunder' |
| `ONE_SHOT` | 169 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 170 | str | 'Second Volley' |
| `DEFLECT` | 171 | str | 'Deflect' |
| `IMMUNE_PANIC` | 172 | str | 'Immune Panic' |
| `UNBREAKABLE` | 173 | str | 'Unbreakable' |
| `PARRY` | 174 | str | 'Parry' |
| `RIPOSTE` | 175 | str | 'Riposte' |
| `UNBALANCED` | 176 | str | 'Unbalanced' |
| `CRUDE` | 178 | str | 'Unbalanced' |
| `NO_PARRY` | 179 | str | 'Unbalanced' |
| `RECOVER` | 180 | str | 'Recover' |
| `SERRATED` | 181 | str | 'Serrated' |
| `SERRATED_MOD` | 182 | int | 2 |
| `ENDURING` | 183 | str | 'Enduring' |
| `TOKEN_TEXT` | 186 | dict | 3 |
| `STRAIN` | 189 | str | 'Strained' |
| `MINUS_1_TBH` | 190 | str | 'Shielded' |
| `PONDEROUS` | 191 | str | 'Ponderous' |
| `PROOF` | 192 | bool | True |
| `GUSSETED` | 193 | str | 'Proof 10' |
| `PLANISHING` | 195 | str | 'Proof 10' |
| `SHIELD_WALL` | 196 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 197 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 198 | str | 'Advanced Ranger' |
| `RANGER` | 199 | str | 'Ranger' |
| `FIRST_CHARGE` | 200 | str | 'First Charge' |
| `CHARGE_TACTIC` | 201 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 202 | int | -1 |
| `FIRST_CHARGE_PARRY` | 203 | int | 1 |
| `WEDGE` | 204 | str | 'Cavalry Charge' |
| `HARDENED` | 206 | str | 'Hardened' |
| `ARTICULATED` | 208 | str | 'Proof 8' |
| `ARTICULATED_SAVE` | 209 | int | 8 |
| `FLUTED` | 210 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 211 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 214 | str | 'Ranged' |
| `BRACED` | 215 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 216 | dict | 1 |
| `FATIGUE_TOKEN` | 220 | str | 'Fatigue Token' |
| `CRUSADER` | 221 | str | 'Righteous Fervour' |
| `EXPOSED` | 224 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 225 | str | 'Cunning' |
| `PREPARED` | 230 | str | 'Prepared' |
| `BOLSTERED` | 233 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 236 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 239 | int | -4 |
| `CONDEMNED_INFLUENCE` | 244 | int | -4 |
| `IMMUNE` | 246 | str | 'Immune' |
| `immune` | 247 | function |  |
| `NEGATE` | 252 | str | 'Negate' |
| `negate` | 253 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 259 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 260 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 261 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 262 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 263 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 264 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 265 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 266 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 268 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 270 | str | 'Negate Proof' |
| `NEGATE_TEMPERED` | 271 | str | 'Negate Proof' |
| `NEGATE_RIPOSTE` | 272 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 273 | str | 'Negate Shielded' |
| `HOOK` | 274 | str | 'Hook' |
| `HOOK_1` | 275 | str | 'Hook 1' |
| `HOOK_2` | 276 | str | 'Hook 2' |
| `HOOK_3` | 277 | str | 'Hook 3' |
| `PHALANX` | 278 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 279 | str | 'Immune Hook' |
| `SHIELDED_2` | 280 | str | 'Shielded 2' |
| `SHIELDED_3` | 281 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 282 | str | '-1 to Parry' |
| `HALFSWORD` | 283 | str | 'Halfsword' |
| `DUAL_WIELD` | 284 | str | 'Dual Wield' |
| `FLORENTINE` | 285 | str | 'Florentine' |
| `PIVOTAL` | 286 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 289 | int | 5 |
| `MORALE_GLOSSARY` | 312 | dict | 4 |
| `ARMY_MAX_RETINUES` | 342 | int | 25 |
| `FRONT_LINE_MAX` | 345 | int | 10 |
| `RESERVE_MAX` | 346 | int | 5 |
| `MORALE_DICE_MAX` | 347 | int | 5 |
| `ENDURANCE_REGAIN` | 348 | int | 1 |
| `FLORENTINE_PARRY` | 353 | int | 8 |
| `RETINUES` | 356 | dict | 5 |
| `WEAPONS` | 365 | dict | 11 |
| `WEAPON_2H_PROFILES` | 381 | dict | 0 |
| `CAVALRY_WEAPONS` | 382 | tuple | 2 |
| `RANGED_WEAPON` | 383 | list | 3 |
| `RANGED` | 384 | dict | 5 |
| `SHIELDS` | 392 | dict | 3 |
| `ARMORS` | 397 | dict | 6 |
| `TIERS` | 408 | list | 5 |
| `TIER_UNLOCK` | 409 | dict | 5 |
| `STANDING_EFFECTS` | 420 | dict | 4 |
| `TACTIC_PAIRS` | 445 | dict | 28 |
| `TACTIC_MATRIX` | 495 | dict | 49 |
| `TACTICS` | 497 | list | 7 |
| `TACTIC_NOTES` | 502 | dict | 6 |
| `BATTLE_NARRATION` | 515 | dict | 19 |
| `CULTURE_SELF_MADE` | 563 | str | 'Self-made' |
| `CULTURES` | 567 | dict | 15 |
| `NODES` | 740 | dict | 146 |
| `TIER_GEAR_SHIELD_FALLBACK` | 1838 | dict | 1 |
| `TIER_GEAR_WORTH` | 1839 | dict | 27 |
| `DEPRECATED_NODES` | 1850 | dict | 29 |
| `HOLDING_GROUPS` | 1860 | dict | 9 |
| `SCOPES` | 1877 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1878 | dict | 2 |
| `LINE_LABELS` | 1882 | dict | 32 |
| `lines_of` | 1917 | function |  |
| `REQ_KEY` | 1923 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1924 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1926 | list | 10 |
| `CHAIN_TERM` | 1928 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 1932 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1933 | str | 'Supply' |
| `PURSUIT_TERM` | 1935 | tuple | 2 |
| `node_parents` | 1937 | function |  |
| `get_data` | 1945 | function |  |
| `MONUMENT_SUMMARY` | 1954 | dict | 34 |
| `MONUMENT_TRACK_OBJECTIVE` | 1994 | dict | 34 |
| `WONDER_SUMMARY` | 2033 | dict | 4 |
| `efficient_graph` | 2045 | function |  |
| `EFFICIENT_MULTI` | 2055 | dict | 130 |
| `EFFICIENT` | 2056 | dict | 130 |
| `HOLDING_KEYWORDS` | 2061 | dict | 2 |
| `INFRASTRUCTURE` | 2075 | dict | 0 |
| `WONDERS` | 2076 | dict | 0 |
| `INFRA_TIERS` | 2077 | list | 5 |
| `HAMLET_RANGE` | 2084 | int | 2 |
| `SETTLEMENTS` | 2092 | dict | 4 |
| `TAX_PER_REACH` | 2098 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2099 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2100 | int | 2 |
| `SETTLEMENT_REACH_RULE` | 2102 | str | "A Settlement's tax income is 2000 × its |
| `PRESENCE_RANGE` | 2111 | int | 2 |
| `WARD_MODEL` | 2115 | str | 'range1' |
| `WARD_RULES` | 2116 | dict | 2 |
| `WARD_RULE` | 2124 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2128 | int | 0 |
| `ERAS` | 2135 | dict | 4 |
| `YEAR_TRACK` | 2157 | bool | True |
| `SEASONS_PER_YEAR` | 2158 | int | 4 |
| `ARMY_COST_PER_ERA` | 2163 | int | 2500 |
| `PO_BANDS` | 2179 | dict | 11 |
| `po_scale` | 2198 | function |  |
| `po_value` | 2205 | function |  |
| `po_effect` | 2210 | function |  |
| `PUBLIC_ORDER` | 2217 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2218 | dict | 4 |
| `PO_MODIFIERS` | 2224 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2238 | dict | 1 |
| `DOMAIN_BOARD` | 2249 | dict | 6 |
| `TALLY_SUPPORT` | 2278 | bool | True |
| `WORKS_PHASE_ACTIONS` | 2284 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2285 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2286 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2289 | bool | False |
| `SEASONS` | 2300 | dict | 4 |
| `TRADE_RULES` | 2309 | dict | 6 |
| `TIMERS` | 2318 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2333 | int | 4 |
| `SETTLE_MIN_RANGE` | 2334 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2335 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2336 | int | 4 |
| `TERRAIN` | 2338 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 2359 | dict | 4 |
| `TACTICAL_TERRAIN` | 2371 | dict | 7 |
| `TACTICAL_GLOBAL` | 2387 | list | 1 |
| `COUNCIL_DOMAIN` | 2396 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 2397 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 2404 | dict | 4 |
| `SEASON_EXTRA` | 2411 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 2413 | int | 1 |
| `VOTE_BY_DOMAIN` | 2416 | bool | True |
| `ENVOY_PHASE_SPRING` | 2417 | NoneType |  |
| `COURT_SESSIONS` | 2420 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 2427 | str | 'Redouble' |
| `ACTION_REMINDERS` | 2430 | dict | 22 |
| `ENDORSED_REMINDERS` | 2454 | dict | 4 |
| `CONDEMNED_REMINDERS` | 2460 | dict | 4 |
| `FORUM_DOMAIN` | 2466 | NoneType |  |
| `FORUM_ACTIONS` | 2467 | int | 1 |
| `PHASES` | 2468 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 2469 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 2473 | tuple | 1 |
| `STARTING_TREASURY` | 2474 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 2481 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 2482 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 2484 | bool | True |
| `SETUP_CAPITAL_PICKS` | 2485 | int | 2 |
| `SETUP_HAMLET_PICKS` | 2486 | int | 0 |
| `SETUP_PICK_TYPES` | 2487 | tuple | 2 |
| `SETUP_PICK_TEXT` | 2488 | str | 'Raw Material or Husbandry' |
| `SETUP_HAMLET_STARTER` | 2489 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 2490 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 2491 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 2495 | int | 0 |
| `HAMLET_REPEATABLE` | 2497 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 2498 | str | 'Common Land' |
| `HAMLET_ONLY` | 2500 | tuple | 0 |
| `HAMLET_ONLY_TEXT` | 2501 | str | '' |
| `AGES` | 2507 | dict | 5 |
| `AGE_YEAR_SEASON` | 2514 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 2517 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 2518 | float | 0.16666666666666666 |
| `GUIDED_GAME` | 2522 | dict | 8 |
| `CAPITAL_EDGE_RANGE` | 2532 | int | 4 |
| `BOARD_SIZES` | 2535 | dict | 7 |
| `RENOWN_MAX` | 2539 | int | 32 |
| `RENOWN_PER_TURN` | 2540 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 2541 | int | 1 |
| `DOMAIN_MAX` | 2546 | int | 24 |
| `BUILD_TIMERS` | 2555 | dict | 11 |
| `HOLDING_UPKEEP` | 2571 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 2572 | int | 0 |
| `HOLDING_TIER_COST` | 2574 | dict | 4 |
| `HOLDING_COST_STEP` | 2586 | int | 1000 |
| `HOLDING_BUILD_COST` | 2587 | dict | 4 |
| `BUILD_TIMER_GOLD` | 2588 | int | 1000 |
| `INFRA_TIER_COST` | 2591 | dict | 5 |
| `HOLDING_BUILD_RULE` | 2594 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 2597 | function |  |
| `holding_step` | 2604 | function |  |
| `holding_cost` | 2610 | function |  |
| `holding_build_time` | 2617 | function |  |
| `holding_build_cost` | 2620 | function |  |
| `HOLDING_COST_TEXT` | 2627 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 2628 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 2645 | dict | 3 |
| `UPKEEP_TRACKS` | 2654 | dict | 2 |
| `pursuit_upkeep` | 2661 | function |  |
| `ARMY_UPKEEP_NOTE` | 2672 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 2691 | dict | 12 |
| `BANDIT_CAMP_START` | 2726 | int | 10 |
| `BANDIT_CAMP_GOLD` | 2727 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 2729 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 2730 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 2732 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 2742 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 2746 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 2759 | int | 1 |
| `BANDIT_ERA_STANDING` | 2760 | dict | 5 |
| `BANDITS` | 2761 | dict | 5 |
| `WILD_OUTLAW` | 2777 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 2789 | bool | False |
| `WILD_ZONES_FILL` | 2790 | bool | False |
| `WILD_ZONES_FORMULA` | 2791 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 2792 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 2793 | str | ', at most 1' |
| `wild_outlaw_count` | 2794 | function |  |
| `BANDIT_CAMP_REACH` | 2801 | str | 'province' |
| `BANDIT_BEHAVIOR` | 2807 | dict | 8 |
| `BANDIT_FACES` | 2820 | int | 10 |
| `BANDIT_CUNNING_MIN` | 2821 | int | 10 |
| `die_table_ranges` | 2824 | function |  |
| `die_table_rows` | 2832 | function |  |
| `die_table_text` | 2840 | function |  |
| `die_table_lookup` | 2848 | function |  |
| `die_table_verify` | 2855 | function |  |
| `die_table_weights` | 2874 | function |  |
| `BANDIT_CUNNING_TABLE` | 2884 | dict | 4 |
| `bandit_cunning_ranges` | 2891 | function |  |
| `bandit_cunning_rows` | 2892 | function |  |
| `bandit_cunning_lookup` | 2893 | function |  |
| `bandit_cunning_text` | 2895 | function |  |
| `BANDIT_TACTIC_TABLE` | 2902 | dict | 6 |
| `BANDIT_TACTICS` | 2910 | list | 6 |
| `bandit_tactic_ranges` | 2912 | function |  |
| `bandit_tactic_rows` | 2913 | function |  |
| `bandit_tactic_lookup` | 2914 | function |  |
| `verify_bandit_tables` | 2917 | function |  |
| `VASSAL_EXCHANGE_CAP` | 2945 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 2946 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 2947 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 2950 | bool | True |
| `INFLUENCE_GAIN` | 2957 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 2972 | dict | 4 |
| `CUNNING_EXTORT` | 2986 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 2987 | int | 5000 |
| `CUNNING_DOUBT` | 2988 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 2991 | int | 4000 |
| `ENVOY_OUTCOMES` | 2992 | dict | 5 |
| `ACTIONS` | 3019 | dict | 25 |
| `DEPRECATED_ACTIONS` | 3242 | dict | 2 |
| `TREATIES` | 3247 | dict | 4 |
| `DEPRECATED_TREATIES` | 3254 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3259 | int | 1 |
| `ALLY_NO_OPPOSE` | 3260 | bool | False |
| `WAR_IN_COURT` | 3267 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3268 | int | 1 |
| `WAR_WEARINESS_MIN` | 3269 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3270 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3271 | bool | False |
| `VASSAL_SHARES_WIN` | 3272 | bool | False |
| `VASSALS_FREED` | 3273 | bool | True |
| `SPOILS_MODIFIED` | 3274 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3275 | dict | 6 |
| `ALLIANCE_RULES` | 3277 | list | 7 |
| `EDICT_STREAK_TURNS` | 3294 | int | 5 |
| `DURESS_SOURCES` | 3297 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3299 | int | 32 |
| `GAME_YEARS` | 3300 | int | 8 |
| `DECLINE_ERA` | 3307 | NoneType |  |
| `DECLINE_RENOWN` | 3308 | NoneType |  |
| `DECLINE_YEAR` | 3309 | NoneType |  |
| `DECLINE_TABLE` | 3310 | dict | 10 |
| `DECLINE_START` | 3323 | int | 1 |
| `EDICT_UNIQUE` | 3326 | bool | False |
| `EDICT_UNIQUE_RULE` | 3331 | str | "Sovereign Standing and Monument can be  |
| `IMPERIUM_PCT` | 3347 | int | 50 |
| `MASTERMIND_TOKENS` | 3350 | int | 10 |
| `RENOWN_NAMES` | 3353 | dict | 8 |
| `renown_name` | 3363 | function |  |
| `EDICTS` | 3364 | dict | 10 |
| `COSTS` | 3387 | dict | 12 |
| `SIEGE_CALCULUS` | 3407 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 3418 | dict | 2 |
| `FACTIONS` | 3431 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4172 | dict | 3 |
| `NAME_DISPLAY` | 4187 | dict | 186 |
| `TIER_DISPLAY` | 4262 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4268 | dict | 7 |
| `TERM_ENVOY_SCORE` | 4275 | str | 'Authority' |
| `display_score` | 4285 | function |  |
| `ALIASES` | 4296 | dict | 189 |
| `EFFECT_SHORT` | 4300 | dict | 12 |
| `display` | 4323 | function |  |
| `display_tags` | 4328 | function |  |
| `display_tier` | 4345 | function |  |
| `display_text` | 4358 | function |  |
| `TIMING_LABELS` | 4393 | dict | 6 |
| `LEADIN_RE` | 4402 | Pattern |  |
| `leadin_split` | 4405 | function |  |
| `leadin_wrap` | 4421 | function |  |
| `display_list` | 4426 | function |  |
| `display_md` | 4436 | function |  |
| `display_html` | 4443 | function |  |
| `display_obj` | 4455 | function |  |
| `undisplay` | 4468 | function |  |
| `verify_aliases` | 4477 | function |  |
| `GLOSSARY` | 4531 | dict | 146 |
| `PO_GLOSS_TERMS` | 4703 | list | 15 |
| `GLOSSARY_UNPRINTED` | 4704 | list | 15 |
| `GLOSSARY_POINTERS` | 4723 | dict | 23 |
| `HOVER_NOLINK` | 4729 | list | 0 |
| `expand_immune_lists` | 4763 | function |  |
| `expand_unlock_lists` | 4772 | function |  |
| `GLOSSARY_CATEGORIES` | 4844 | list | 16 |
| `WIKI_NOLINK` | 4876 | list | 4 |
| `GLOSSARY_SEE` | 4885 | dict | 81 |
| `AI_DOMAIN_POINTS` | 4928 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 4930 | list | 8 |
| `AI_FAITH_AVOID` | 4941 | list | 5 |
| `AI_STYLE` | 4964 | dict | 3 |
| `AI_ARCHETYPE` | 4990 | dict | 8 |
| `AI_PO_GOLD` | 5004 | int | 800 |
| `AI_MUSTER` | 5006 | dict | 3 |
| `AI_DIPLOMACY` | 5008 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5021 | dict | 24 |
| `AI_TEMPERAMENT` | 5114 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5483 | list | 3 |
| `ESCALATION` | 5488 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 5532 | float | 0.5 |
| `holding_combat_tags` | 5549 | function |  |
| `holding_upkeep` | 5714 | function |  |
| `holding_domain` | 5727 | function |  |
| `HOLDING_SIM` | 5746 | dict | 146 |
| `AI_PROFILES` | 5758 | dict | 15 |
| `FACTION_NAMES` | 5780 | dict | 58 |
| `FACTION_TERM` | 5788 | tuple | 2 |
| `faction_body` | 5794 | function |  |
| `PREPARED_ON` | 5851 | bool | False |
| `GLOSSARY_UNUSED_GEAR` | 5862 | set | 8 |
| `gear_sources` | 5867 | function |  |
| `CLAIM_DISPLAY` | 5885 | dict | 49 |
| `COMPANY_DISPLAY` | 5941 | dict | 10 |

## 4. Build steps — `CE\build_all_CE.bat`

| Label | Line | Scripts | Echo |
|---|---|---|---|
| `:maps` | 318 | `build_mapapp.py` | --- Map generator app ---; skipped - build_mapapp.py not ported |
| `:cards` | 342 | `generate_cards.py` | --- Cards ---; skipped - generate_cards.py not ported |
| `:docs` | 357 | `md_to_docx.py`, `combat_sheet.py`, `spec_tree_sheet.py`, `playstyle_reference.py`, `pursuit_tiles.py`, `gen_layout.py`, `render_tree.py`, `svg_to_pdf.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `gen_layout_roots.py`, `gen_settlement_board.py`, `faq_export.py`, `bandit_card.py`, `table_aids.py`, `holding_tree_sheet.py`, `monument_tracks_sheet.py`, `track_cards.py` | --- Docs ---; Rules - with Holdings, Equipment, Factions, glossary, index...; Combat quick-reference sheet...; Specialization trees...; Playstyle reference...; Pursuit ward-tiles...; Pursuit tech tree |
| `:wiki` | 416 | `build_wiki_both.py` | --- Wiki ---; skipped - build_wiki.py not ported; skipped - wiki_markers.py not ported, build_wiki imports it; skipped - %RULES_MD% not found; Wiki build FAILED - skipping repo push.; Syncing into %WI |
| `:pushrepo` | 472 | `repo_map.py` | --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---; Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a; large file can't be committed without LFS. Install once, then re-run. |
| `:end` | 553 | — | Done (CHANNEL=%CHANNEL%). |
| `:boardgame` | 563 | `export_boardgame.py` | --- Board game folder ---; skipped - export_boardgame.py not found |
| `:board` | 583 | `build_board.py` | --- Board ---; skipped - build_board.py not ported; Board -^> %BOARD_OUT% |
| `:tactical` | 612 | `build_board.py` | --- Tactical board ---; skipped - build_board.py not ported; Tactical board -^> %TAC_OUT% |
| `:lore` | 634 | `gen_cultures.py`, `gen_intro.py`, `gen_draft.py`, `gen_pdf.py`, `gen_book_json.py` | --- Lore (world documents from renown_worldlore.py) ---; skipped - %DIR_LORE%\gen_cultures.py not ported; Lore -^> %LORE_OUT% |

## 5. Rules markers — `CE\RULES_push_simple.md`

- **{{TABLE}}** (33): `edicts`, `eras`, `timers`, `court_sessions`, `seasons`, `ages`, `domain_board`, `net_influence`, `envoy_outcomes`, `influence_gain`, `treaties`, `settlements`, `infra_tiers`, `infrastructure`, `build_timers`, `public_order`, `po_modifiers`, `decline`, `trade_rules`, `terrain`, `retinues`, `tactic_matrix`, `siege_calculus`, `bandits_by_era`, `bandit_cunning`, `bandit_armaments_hardcore`, `bandit_tactics`, `holdings`, `weapons`, `ranged`, `shields`, `armor`, `factions`
- **{{GLOSSARY}}** (18): `Reading the Rules`, `Turn & Phases`, `Domains & Scoring`, `Envoys & Voting`, `Actions`, `Treaties`, `Settlements & Holdings`, `Public Order`, `Treasury & Trade`, `Map & Range`, `Army States`, `Battle Structure`, `Equipment Keywords`, `Loadout Unlocks`, `War`, `World`, `Holding Keywords`, `Equipment Tiers`
- **{{ACTIONS}}** (5): `Diplomacy`, `Prowess`, `Cunning`, `Piety`, `Industry`
- **{{LIST}}** (1): `ALLIANCE_RULES`
- **{{TERM}}** (12): `Domain Point`, `Prepared [Action] X`, `Pursuit`, `Mastery Chain`, `Supply`, `Craft`, `Border`, `Speed X`, `Presence`, `Garrison`, `Blocked`, `Outlaw Country`
- **{{IDX}}** (38): `Era`, `Empire Phase`, `Diplomacy Phase`, `Piety Phase`, `Works Phase`, `Muster Phase`, `Cunning Phase`, `Envoy Phase`, `Council Phase`, `Rest Phase`, `Forum`, `Intrigue Phase`, `Tally Phase`, `Season`, `Age`, `Max Influence`, `Negotiate`, `Settlement`, `Hamlet`, `Infrastructure`, `Primitive`, `Developed`, `Sophisticated`, `Prodigious`, `Wondrous`, `Wonder`, `Treasury`, `Revenue`, `Net Upkeep`, `Decline`, `Trade Agreement`, `Intercept`, `Army`, `Garrison`, `Lay Siege`, `Capture`, `Sack`, `Bandit Camp`
- **{{VAL}}** (128): `AGE_YEAR_SEASON`, `ALLIANCE_BONUS_RENOWN`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAPITAL_EXTRA_WARDS`, `CAP_THR`, `CHAIN_TERM`, `CONQUEST_ATTACKER_DOUBT`, `CONQUEST_DOUBT`, `COUNCIL_DOMAIN`, `CUNNING_PHASE_ACTIONS`, `DEADLY_THR`, `DECLINE_ERA`, `DECLINE_RENOWN`, `DECLINE_YEAR`, `DOMAIN_BOARD.innate_influence_own_envoys.Untested`, `DOMAIN_POINTS_PER_TURN`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ENVOY_CARD_DOUBLE`, `ERAS.Ascension.diplomacy_agreements`, `ERAS.Ascension.rank`, `ERAS.Ascension.year`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Eminence.rank`, `ERAS.Founding.empire_action`, `ERAS.Founding.rank`, `ERAS.Founding.renown`, `ERAS.Zenith.rank`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `GAME_YEARS`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDING_BUILD_RULE`, `INFRASTRUCTURE.Cathedral.empire_bonus`, `INFRASTRUCTURE.Library.requirement`, `INFRASTRUCTURE.Magistrate's Hall.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PIETY_PHASE_ACTIONS`, `PO_MAX`, `PO_MIN`, `RENOWN_MAX`, `RENOWN_PER_TURN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Marines.to_hit`, `RETINUES.Sergeant.to_hit`, `RIPOSTE_THR`, `ROUT_THR`, `SACK_EXTORT_PER_TIER`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENTS.Metropolis.reach`, `SETTLEMENTS.Village.reach`, `SETTLEMENT_REACH_RULE`, `SETTLE_MIN_RANGE`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SETUP_PICK_TEXT`, `SIEGE_CALCULUS.Lay Siege.floor`, `SIMPLE_AP_CAP`, `SIMPLE_GEAR_BASE.Knight Templar.ap`, `SIMPLE_GEAR_BASE.Knight Templar.init`, `SIMPLE_GEAR_BASE.Knight Templar.save`, `SIMPLE_GEAR_BASE.Levy.ap`, `SIMPLE_GEAR_BASE.Levy.init`, `SIMPLE_GEAR_BASE.Levy.save`, `SIMPLE_GEAR_BASE.Man-at-Arms.ap`, `SIMPLE_GEAR_BASE.Man-at-Arms.init`, `SIMPLE_GEAR_BASE.Man-at-Arms.save`, `SIMPLE_GEAR_BASE.Marines.ap`, `SIMPLE_GEAR_BASE.Marines.init`, `SIMPLE_GEAR_BASE.Marines.save`, `SIMPLE_GEAR_BASE.Sergeant.ap`, `SIMPLE_GEAR_BASE.Sergeant.init`, `SIMPLE_GEAR_BASE.Sergeant.save`, `STANDING_RANK.Untested`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `VASSAL_INFLUENCE_TAKE`, `VASSAL_SPRING_EXTORT`, `WARD_RULE`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`, `WORKS_PHASE_ACTIONS`
- **docx_tables.REGISTRY** (37): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `court_sessions`, `decline`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

Headings:

| Line | Heading |
|---|---|
| 1 | # Renown |
| 6 | # Introduction |
| 14 | ### What You'll Do |
| 21 | ### How to Win (Renown) |
| 31 | ### Game Structure |
| 37 | # Core Rules |
| 39 | ## Reading These Rules |
| 59 | ## Core Principles |
| 95 | ## Resources |
| 107 | ## The Turn |
| 121 | ### Timers |
| 129 | ### Empire Phase |
| 144 | ### Muster Phase |
| 152 | ### Piety Phase |
| 160 | ### Envoy Phase |
| 169 | ### Court Sessions |
| 177 | ### Diplomacy Phase |
| 182 | ### Rest Phase |
| 194 | # Seasons |
| 202 | # Setup |
| 204 | ## Table Setup |
| 209 | ## Setup Order |
| 218 | ### Ages |
| 224 | ## Player Setup |
| 233 | # Domains & Standings |
| 235 | ### Domain Standings |
| 241 | ### Domain Identities & Traits |
| 247 | # Actions & Voting |
| 249 | ## Action Mechanics |
| 251 | ### Sending an Envoy |
| 255 | ### Resolving an Envoy |
| 271 | ### Envoy Resolution Table |
| 291 | ## Influence |
| 299 | ## Diplomacy Actions |
| 308 | ## Prowess Actions |
| 314 | ## Cunning Actions |
| 318 | ## Piety Actions |
| 322 | ### Rule: Wavering Devotion |
| 326 | ## Industry Actions |
| 330 | ### Rule: Industry of Peace |
| 338 | # Diplomacy & Treaties |
| 340 | ### Treaties & Alliances |
| 348 | ### Negotiate |
| 364 | ### Vassalization |
| 384 | # Empire Building |
| 386 | ## Settlements |
| 392 | ### Settlement Wards |
| 396 | ### Chartering Settlements |
| 402 | ### Settlement Reach |
| 406 | ### Your Capital |
| 415 | ## Holdings & Mastery Chains |
| 428 | ### Scope |
| 439 | ## Infrastructure |
| 465 | # Economy |
| 467 | ## Public Order |
| 481 | ### Innate Public Order Modifiers |
| 487 | ## Treasury & Upkeep |
| 510 | ### Insolvency |
| 519 | ### Decline{{IDX:Decline}} |
| 526 | ## Trade & Income |
| 528 | ### Who Can Trade |
| 540 | ### Income Types |
| 548 | # Map & Movement |
| 550 | ## Territory & Terrain |
| 560 | ## Movement |
| 566 | ### Rule: Commanding Presence |
| 580 | # Armies |
| 582 | ### Armies Overview |
| 586 | ### Garrisons |
| 590 | ### Mustering |
| 600 | ### Blocked Armies |
| 606 | # Battles & Sieges |
| 608 | ## Battles |
| 612 | ### Beginning a Battle |
| 620 | ### The Skirmish Steps |
| 638 | ### Ending a Battle |
| 645 | ### Tactic Matrix |
| 655 | ## Siege Warfare |
| 660 | ### Siege Timer |
| 666 | ### Beginning a Siege |
| 676 | ### Resolving a Siege |
| 688 | ### Breaking off a Siege |
| 695 | # Bandits |
| 697 | ### Outlaw Country |
| 721 | ### Growing Bandit Camps |
| 727 | ### Bandit Rules |
| 741 | ### Bandit Army Behavior |
| 755 | ### Hardcore |
| 776 | ### Bandit Options |
| 787 | ### Attacking a Bandit Camp |
| 799 | # Holdings |
| 836 | ## Ranged Weapons |
| 840 | ## Shields |
| 844 | ## Armor |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (84): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `glossPointers`, `hoverNolink`, `domainBoard`, `publicOrder`, `domainBoardFx`, `rank`, `poByEra`, `wikiBase`, `wikiHome`, `game`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `simpleGear`, `icons`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `renownNames`, `effShort`, `scoreTerm`, `factionTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `sprites`, `efx`, `atlas`, `showcase`, `kwRules`

Python: `pixel_icons`:28, `load`:51, `strip_md`:58, `has_cond`:103, `to_int`:106, `classify`:109, `_iv`:191, `envoy_fx`:192, `combine_parts`:347, `combine_effects`:388, `rules_payload`:392, `tree_payload`:425, `parse_effects`:461, `parse_mreq`:488, `classify_req_token`:496, `build`:505, `font_faces`:623, `_pursuit_term_template`:650, `render_html`:658, `_style_js`:666, `place_names_payload`:677, `showcase_payload`:698, `sprite_payload`:706, `find_mapgen`:742, `_board_template`:758, `check_rules`:772, `_val`:904, `council_heading`:913, `rules_section`:917, `phase_steps`:936, `battle_data`:953, `bandit_loadouts`:975, `effects_report`:1029, `_esc_find_csv`:1060, `esc_payload`:1073, `main`:1156

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:425, REALM: the play surface :15_realm.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1, ALLIANCES: joining and leaving (Dec 24 2026, designer) :17a_alliance.js:1, NEGOTIATE (Dec 1 2026): one offer, the same everywhere :18_negotiate.js:1, THE HIGHEST BIDDER (Heritage; Dec 2 2026) :18_negotiate.js:216,  :40_realm_data.js:312, Inspect tool :60_map.js:404, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:82, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:216, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, UNDO / REDO :90_app.js:2, ACTIVITY LOG :90_app.js:44, GAME: save · load · new :90_app.js:103, HOVER KEYWORDS :90_app.js:155, GUIDED FIRST GAME (Dec 24 2026, designer) :92_guide.js:1

JS functions (2121, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:23 dispScore:00_core.js:26 presR:00_core.js:44 presRof:00_core.js:46 POB:00_core.js:49 poClauses:00_core.js:51 poCamps:00_core.js:52 efxOf:00_core.js:65 hitOf:00_core.js:66 facHit:00_core.js:67 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:39 lkey:10_table.js:40 lockOn:10_table.js:47 claimOf:10_table.js:48 mine:10_table.js:49 myClaimP:10_table.js:50 canEdit:10_table.js:51 boardEndOn:10_table.js:53 TB:10_table.js:54 seatFloor:10_table.js:56 tSeats:10_table.js:57 tTimer:10_table.js:60 tTurn:10_table.js:61 tBegun:10_table.js:62 tPhase:10_table.js:63 PT:10_table.js:65 tCur:10_table.js:66 tCurW:10_table.js:67 sameP:10_table.js:68 meP:10_table.js:69 canAct:10_table.js:70 seatMap:10_table.js:73 seated:10_table.js:77 isSpring:10_table.js:78 seasonPh:10_table.js:82 councilActNow:10_table.js:83 seasonExtra:10_table.js:85 seasonExtraNow:10_table.js:86 councilDomNow:10_table.js:87 councilOff:10_table.js:88 hostP:10_table.js:89 voteOrd:10_table.js:94 tOrder:10_table.js:96 canHost:10_table.js:97 seatsLocked:10_table.js:99 tStand:10_table.js:102 eraRec:10_table.js:103 diploInf:10_table.js:104 diploCap:10_table.js:105 eraActions:10_table.js:106 envActions:10_table.js:111 envSlots:10_table.js:114 endorsedBonus:10_table.js:120 slotLabel:10_table.js:124 slotOpen:10_table.js:125 withSlots:10_table.js:126 boardFx:10_table.js:131 fxOf:10_table.js:144 inProvinceOf:10_table.js:146 provFx:10_table.js:149 supCut:10_table.js:152 scopeOk:10_table.js:154 sgn:10_table.js:155 fxLabel:10_table.js:156 atWarPair:10_table.js:177 opposeBlock:10_table.js:178 domAsFx:10_table.js:187 innateParts:10_table.js:188 modSum:10_table.js:194 innateInf:10_table.js:196 capPer:10_table.js:198 voteCap:10_table.js:199 inflGained:10_table.js:204 inflGenerate:10_table.js:205 inflPool:10_table.js:206 personalEnvoys:10_table.js:207 councilEnvoys:10_table.js:208 tOutcome:10_table.js:209 outText:10_table.js:211 tPlan:10_table.js:214 voteCast:10_table.js:230 missionWhy:10_table.js:234 domStarted:10_table.js:237 whisperEligibleEnvoys:10_table.js:238 tSim:10_table.js:241 performEval:10_table.js:372 envNoLegal:10_table.js:380 comboEval:10_table.js:387 failPassFx:10_table.js:399 condFailFx:10_table.js:400 inviteHolders:10_table.js:405 inviteOf:10_table.js:411 actionsOf:10_table.js:412 actReqFlag:10_table.js:414 actInfoHTML:10_table.js:418 buildCostOf:10_table.js:432 minBuildCost:10_table.js:440 actCost:10_table.js:442 domCost:10_table.js:446 addFaith:10_table.js:447 alliedP:10_table.js:448 allyGroup:10_table.js:449 topPair:10_table.js:450 actDoubt:10_table.js:453 followMove:10_table.js:459 musterOpts:10_table.js:545 runMuster:10_table.js:555 costTag:10_table.js:578 fxFull:10_table.js:581 fxShort:10_table.js:582 buildOpts:10_table.js:583 buildPlaces:10_table.js:592 buildTarget:10_table.js:597 runBuild:10_table.js:600 endorsedBT:10_table.js:607 improveOpts:10_table.js:609 expandOpts:10_table.js:615 expandEraWhy:10_table.js:623 runExpand:10_table.js:624 runImprove:10_table.js:631 runSettle:10_table.js:639 industryOpen:10_table.js:645 expediteWhy:10_table.js:650 repairOpts:10_table.js:652 runRepair:10_table.js:655 settName:10_table.js:661 warInCourt:10_table.js:664 warMove:10_table.js:665 warThenAct:10_table.js:668 warOnFac:10_table.js:670 milJoin:10_table.js:676 warBreach:10_table.js:681 swDeclared:10_table.js:685 swOneOnly:10_table.js:686 warOn:10_table.js:687 grandVizier:10_table.js:691 tributeShieldOf:10_table.js:695 tributeShielded:10_table.js:696 pfSpec:10_table.js:698 pfHardFlags:10_table.js:699 pfTargets:10_table.js:721 pfSubs:10_table.js:734 pfSubLabel:10_table.js:735 evTxt:10_table.js:737 envRoot:10_table.js:744 instSpent:10_table.js:745 insteadFx:10_table.js:746 actDom:10_table.js:747 pfActs:10_table.js:748 pfInsteadSrc:10_table.js:750 pfOptName:10_table.js:755 pfOptCol:10_table.js:756 pfWhy:10_table.js:757 pfChip:10_table.js:758 pfBuildHost:10_table.js:762 pfTimerOf:10_table.js:763 pfSummary:10_table.js:767 pfForm:10_table.js:771 boardCounts:10_table.js:832 pendingOf:10_table.js:834 apLines:10_table.js:836 chaosNeed:10_table.js:841 chaosMark:10_table.js:842 resolveEnvoy:10_table.js:845 campTgt:10_table.js:928 campExtort:10_table.js:929 autoRes:10_table.js:930 resolveQueue:10_table.js:936 contestTarget:10_table.js:937 canAlsoBuild:10_table.js:939 contestWait:10_table.js:942 contestMsg:10_table.js:946 resolveBefore:10_table.js:949 resolveNext:10_table.js:951 tApply:10_table.js:953 recAct:10_table.js:967 actTgtName:10_table.js:969 allActs:10_table.js:970 actsAt:10_table.js:975 actLine:10_table.js:976 realmActsHTML:10_table.js:977 tNext:10_table.js:985 courtOff:10_table.js:987 tSetPhase:10_table.js:988 tRestartPhase:10_table.js:993 tAdd30:10_table.js:998 dpGained:10_table.js:1002 dpRoom:10_table.js:1005 grantDP:10_table.js:1007 restOpen:10_table.js:1011 atTable:10_table.js:1015 dpOwed:10_table.js:1016 tEndTurn:10_table.js:1017 setSeats:10_table.js:1041 tAutoSeat:10_table.js:1046 tSig:10_table.js:1052 tName:10_table.js:1055 tVoteTxt:10_table.js:1056 oppUpNow:10_table.js:1058 envBadges:10_table.js:1059 innateTxt:10_table.js:1066 tOutCls:10_table.js:1068 tPerformHtml:10_table.js:1069 summaryLines:10_table.js:1093 chronOn:10_table.js:1110 chron:10_table.js:1111 chronSnap:10_table.js:1114 chronTick:10_table.js:1121 chronDate:10_table.js:1131 empireChecklistHTML:10_table.js:1132 treeSave:10_table.js:1145 mapRaws:10_table.js:1156 refRawAvail:10_table.js:1159 refCulture:10_table.js:1165 refAvail:10_table.js:1166 treeHTML:10_table.js:1169 infraTreeHTML:10_table.js:1248 rulebookHTML:10_table.js:1279 linkifyRules:10_table.js:1282 renderReference:10_table.js:1286 tCountdown:10_table.js:1301 applyTheme:10_table.js:1317 applySkin:10_table.js:1329 doFire:15_realm.js:8 patch:15_realm.js:16 rlCommit:15_realm.js:23 pOf:15_realm.js:24 standingPhaseActions:15_realm.js:25 holdingEpActions:15_realm.js:30 eurekaKey:15_realm.js:44 eurekaCut:15_realm.js:45 eurekaOn:15_realm.js:46 poExpedites:15_realm.js:48 poExpLeft:15_realm.js:49 expediteBest:15_realm.js:50 poExpedite:15_realm.js:51 eurekaAction:15_realm.js:53 buildTimersOf:15_realm.js:55 cutBuildTimer:15_realm.js:61 activeCipherTimers:15_realm.js:67 cipherTimerResolve:15_realm.js:73 empWin:15_realm.js:79 empireHoldingHTML:15_realm.js:80 whisperGateHTML:15_realm.js:120 forgeRetryHTML:15_realm.js:124 courierDeferHTML:15_realm.js:128 rlOpen:15_realm.js:199 rlToggle:15_realm.js:200 renderTable:15_realm.js:205 seasonPlateHTML:15_realm.js:228 seasonDock:15_realm.js:232 seasonHerald:15_realm.js:241 openingScene:15_realm.js:250 openingLayers:15_realm.js:255 renderRealmMap:15_realm.js:257 domCells:15_realm.js:274 relChips:15_realm.js:281 yearFlow:15_realm.js:288 realmTableHTML:15_realm.js:290 spectating:15_realm.js:333 miniCardHTML:15_realm.js:346 imperiumShares:15_realm.js:358 imperiumTugHTML:15_realm.js:366 timerChipsHTML:15_realm.js:377 phaseCardHTML:15_realm.js:381 empireSummaryHTML:15_realm.js:441 dockCard:15_realm.js:457 dockHTML:15_realm.js:458 envoyQueueHTML:15_realm.js:540 inflPaneHTML:15_realm.js:563 inflCardHTML:15_realm.js:575 declInviteHTML:15_realm.js:595 drawersHTML:15_realm.js:639 diploAutoOpen:15_realm.js:650 turnLogItems:15_realm.js:660 turnLogHTML:15_realm.js:680 realmTimersBrief:15_realm.js:689 yourMoveHTML:15_realm.js:695 declActs:15_realm.js:707 awaySnap:15_realm.js:714 awaySeen:15_realm.js:715 awayHTML:15_realm.js:717 turnDeltaHTML:15_realm.js:733 edictProgress:15_realm.js:741 edictTrackHTML:15_realm.js:752 mcRelHTML:15_realm.js:759 mfOn:15b_mapfirst.js:7 mfSave:15b_mapfirst.js:17 mfSt:15b_mapfirst.js:18 mfTemplate:15b_mapfirst.js:20 mfClassicTemplate:15b_mapfirst.js:26 mfPlace:15b_mapfirst.js:32 mfRibbonPlace:15b_mapfirst.js:39 mfTop:15b_mapfirst.js:43 mfAfter:15b_mapfirst.js:45 settChains:15b_mapfirst.js:75 holdChipHTML:15b_mapfirst.js:79 settChainsHTML:15b_mapfirst.js:82 hudIconsFromData:15b_mapfirst.js:99 domIcon:15b_mapfirst.js:101 mfChromeHome:15b_mapfirst.js:104 mfChrome:15b_mapfirst.js:105 phaseStepIdx:15b_mapfirst.js:111 markPhaseStep:15b_mapfirst.js:119 eraNext:15b_mapfirst.js:122 eraNextTxt:15b_mapfirst.js:126 holdCardHTML:15b_mapfirst.js:130 holdPopShow:15b_mapfirst.js:146 mfZoomAt:15b_mapfirst.js:162 inspPlace:15b_mapfirst.js:189 settEconC:15c_upgrades.js:7 kfmt:15c_upgrades.js:9 wardRootQ:15c_upgrades.js:11 settHoldings:15c_upgrades.js:12 settBadge:15c_upgrades.js:14 lensBarHTML:15c_upgrades.js:21 lensLegendHTML:15c_upgrades.js:22 hexPoly:15c_upgrades.js:25 hexMid:15c_upgrades.js:27 lensApply:15c_upgrades.js:29 mySeat:15c_upgrades.js:45 seenKey:15c_upgrades.js:46 seenGet:15c_upgrades.js:48 seenSet:15c_upgrades.js:49 seenHash:15c_upgrades.js:50 sinceItems:15c_upgrades.js:51 sinceHTML:15c_upgrades.js:56 mapHoverHTML:15c_upgrades.js:65 mfStripTitles:15c_upgrades.js:85 chime:15c_upgrades.js:91 turnAlert:15c_upgrades.js:94 mfCompact:15c_upgrades.js:100 mfDockExtra:15c_upgrades.js:105 mfUpgrades:15c_upgrades.js:127 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 resolveOpen:16_tally.js:13 intrigueKinds:16_tally.js:15 intrigueSilenced:16_tally.js:25 whisperPending:16_tally.js:26 intrigueRun:16_tally.js:28 tallyRun:16_tally.js:39 envLabel:16_tally.js:62 tsId:16_tally.js:63 tRow:16_tally.js:64 envSel:16_tally.js:65 amtSel:16_tally.js:66 intrigueHTML:16_tally.js:67 tallyHTML:16_tally.js:100 inTurn:16_tally.js:115 selVal:16_tally.js:116 puppetMax:16_tally.js:120 puppetUses:16_tally.js:121 puppetAdd:16_tally.js:122 courierSources:16_tally.js:131 courierUses:16_tally.js:132 courierUse:16_tally.js:133 tallyTurn:16_tally.js:143 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsDealsOnly:17_diplo_step.js:12 dsCap:17_diplo_step.js:13 dsWho:17_diplo_step.js:14 dsAgreed:17_diplo_step.js:15 dsUsed:17_diplo_step.js:16 dsPartner:17_diplo_step.js:17 dsDone:17_diplo_step.js:18 dsAllDone:17_diplo_step.js:19 dsTreaties:17_diplo_step.js:21 dsTypes:17_diplo_step.js:29 dsFlag:17_diplo_step.js:32 dsSnap:17_diplo_step.js:34 dsRestore:17_diplo_step.js:37 dsCourt:17_diplo_step.js:41 dsCourtRefund:17_diplo_step.js:44 dsEmb:17_diplo_step.js:47 dsFailable:17_diplo_step.js:48 dsEmbDue:17_diplo_step.js:49 dsFail:17_diplo_step.js:50 applyTreaty:17_diplo_step.js:54 dsEnds:17_diplo_step.js:59 dsWarTargets:17_diplo_step.js:64 dsWar:17_diplo_step.js:66 dsClose:17_diplo_step.js:70 dsLog:17_diplo_step.js:71 dsOpenFrom:17_diplo_step.js:74 dsOffer:17_diplo_step.js:75 dsAccept:17_diplo_step.js:78 dsEnd:17_diplo_step.js:92 dsEmbHTML:17_diplo_step.js:100 diploStepHTML:17_diplo_step.js:106 aiDiploStep:17_diplo_step.js:151 allyPlan:17a_alliance.js:7 allyWhyNot:17a_alliance.js:12 allyJoin:17a_alliance.js:16 allyTidy:17a_alliance.js:22 allyLeave:17a_alliance.js:24 allyRights:17a_alliance.js:30 allyRightsDue:17a_alliance.js:31 allyWar:17a_alliance.js:32 allyRightsHTML:17a_alliance.js:33 allyOffered:17a_alliance.js:38 negBlank:18_negotiate.js:14 negs:18_negotiate.js:15 negDeals:18_negotiate.js:16 negPays:18_negotiate.js:17 negTurnsLeft:18_negotiate.js:20 negSettsOf:18_negotiate.js:22 negArmiesOf:18_negotiate.js:23 negArmyNear:18_negotiate.js:25 negSignOpts:18_negotiate.js:28 negEndOpts:18_negotiate.js:29 negSideProblems:18_negotiate.js:31 negProblems:18_negotiate.js:40 negHasTerms:18_negotiate.js:46 negSideTxt:18_negotiate.js:48 negText:18_negotiate.js:51 negMoveArmy:18_negotiate.js:56 negApply:18_negotiate.js:61 negPayments:18_negotiate.js:77 negAllies:18_negotiate.js:86 negAllyUsed:18_negotiate.js:87 negSiegeKey:18_negotiate.js:88 negSiegeTimer:18_negotiate.js:89 negOffer:18_negotiate.js:90 negOpenFor:18_negotiate.js:92 negAccept:18_negotiate.js:93 negDecline:18_negotiate.js:102 negSidePass:18_negotiate.js:105 negLapse:18_negotiate.js:107 negSackValue:18_negotiate.js:111 aiDealOK:18_negotiate.js:112 siegeLoseP:18_negotiate.js:121 aiBesiegerOffer:18_negotiate.js:125 aiSiegeOffer:18_negotiate.js:127 aiNegTick:18_negotiate.js:132 negSiegeDue:18_negotiate.js:138 negDraft:18_negotiate.js:149 negEditorHTML:18_negotiate.js:150 negSetPath:18_negotiate.js:166 negDockHTML:18_negotiate.js:179 hbWindow:18_negotiate.js:221 isHB:18_negotiate.js:223 hbBid:18_negotiate.js:224 hbBest:18_negotiate.js:225 hbPatron:18_negotiate.js:228 hbSign:18_negotiate.js:229 hbLapse:18_negotiate.js:231 hbBreak:18_negotiate.js:232 aiHBBid:18_negotiate.js:235 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:48 dedupeIds:20_state.js:75 activeBoard:20_state.js:77 reindex:20_state.js:78 pActive:20_state.js:91 dmgMark:20_state.js:93 dmgSrc:20_state.js:94 dmgSrcOf:20_state.js:95 chainOK:20_state.js:97 ignHas:20_state.js:101 flagState:20_state.js:102 ignBtn:20_state.js:107 ignNote:20_state.js:110 unlockStatus:20_state.js:116 nameHit:20_state.js:127 missTxt:20_state.js:128 recomputePC:20_state.js:130 buildTimerMod:20_state.js:135 timerMod:20_state.js:136 withBuildMod:20_state.js:143 pursuitBaseTime:20_state.js:144 infraBaseTime:20_state.js:145 repairTime:20_state.js:147 pursuitBuildTime:20_state.js:148 infraBuildTime:20_state.js:149 buildNote:20_state.js:150 settBaseTime:20_state.js:151 settBuildTime:20_state.js:152 itm:20_state.js:153 infraOn:20_state.js:154 checkinAct:20_state.js:156 gameStarted:20_state.js:157 glogTurn:20_state.js:161 glogSea:20_state.js:162 glogPush:20_state.js:163 glogSync:20_state.js:167 insolvent:20_state.js:170 insolvencyCheck:20_state.js:171 tGold:20_state.js:174 boardOwnerName:20_state.js:179 empTimers:20_state.js:183 empEconomy:20_state.js:184 empEdicts:20_state.js:189 empPO:20_state.js:190 immuneStrainIn:20_state.js:206 siegeStrains:20_state.js:210 endMax:20_state.js:212 capEnd:20_state.js:213 effStrained:20_state.js:214 empArmies:20_state.js:215 endRow:20_state.js:222 boardEndTurn:20_state.js:225 stepRealmTimer:20_state.js:229 siegeIncome:20_state.js:234 siegeFatigue:20_state.js:238 siegeRouts:20_state.js:245 tickRealm:20_state.js:262 expireBlocks:20_state.js:266 expireBlocksTimed:20_state.js:267 restArmies:20_state.js:271 unstrainLifted:20_state.js:273 empirePhase:20_state.js:274 tickTimers:20_state.js:315 facTypeBonus:20_state.js:324 pursuitUpkeep:20_state.js:327 withBoard:20_state.js:330 pcOf:20_state.js:333 setOnline:20_state.js:350 clone:20_state.js:360 jeq:20_state.js:361 isObj:20_state.js:362 merge3:20_state.js:364 idList:20_state.js:379 mergeIdList:20_state.js:380 stMerge:20_state.js:392 splitD:20_state.js:394 joinD:20_state.js:400 save:20_state.js:426 saveIfDirty:20_state.js:435 editing:20_state.js:470 cvar:20_state.js:490 fmt:20_state.js:491 cap:20_state.js:492 settUnbuilt:20_state.js:496 unbuiltMeta:20_state.js:497 settMeta:20_state.js:498 capWards:20_state.js:500 hamletOn:20_state.js:501 pinSettCell:20_state.js:502 settExpand:20_state.js:503 settFinish:20_state.js:504 settTier:20_state.js:507 occupants:20_state.js:508 hamletOK:20_state.js:509 hamletRoot:20_state.js:512 hamletFits:20_state.js:515 effList:20_state.js:524 effLabel:20_state.js:529 exemptionsOf:20_state.js:530 wardExemptions:20_state.js:539 isFreeRider:20_state.js:540 wardCapOf:20_state.js:542 wardUse:20_state.js:543 needsChain:20_state.js:553 canPlace:20_state.js:556 hamletRepeat:20_state.js:577 setupHamletOK:20_state.js:580 setupHamletOpts:20_state.js:581 setupRawOK:20_state.js:584 setupHoldFlags:20_state.js:585 capitalSett:20_state.js:599 setCapital:20_state.js:600 isCityPlus:20_state.js:602 dbActive:20_state.js:603 standingKey:20_state.js:609 armStanding:20_state.js:610 armStartStandings:20_state.js:615 capBonus:20_state.js:620 eraCapBase:20_state.js:621 eraCap:20_state.js:622 settCount:20_state.js:624 capSrc:20_state.js:625 cityCount:20_state.js:626 eraAllows:20_state.js:628 metroWhy:20_state.js:637 rslug:20_state.js:643 dsOverList:20_state.js:646 dsOverFlags:20_state.js:653 dsAudit:20_state.js:659 dsAuditStale:20_state.js:663 boardFlags:20_state.js:664 onBoard:20_state.js:703 scopeOf:20_state.js:705 realmHolder:20_state.js:706 wonderRacing:20_state.js:708 wonderBuilding:20_state.js:710 wonderStart:20_state.js:711 wonderTaken:20_state.js:716 wonderRace:20_state.js:719 scopeBlock:20_state.js:729 nextTier:20_state.js:734 autoFill:20_state.js:736 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:188 tip:30_empire.js:190 itemRow:30_empire.js:191 flash:30_empire.js:201 addInfraByName:30_empire.js:203 placeHolding:30_empire.js:210 addItem:30_empire.js:231 removeInstance:30_empire.js:242 addPursuitByName:30_empire.js:243 moveInstance:30_empire.js:244 infraReqToks:30_empire.js:260 infraTokStatus:30_empire.js:266 infraReqStatus:30_empire.js:280 infraValid:30_empire.js:285 infraActive:30_empire.js:292 infraReqLinesHTML:30_empire.js:293 masteryInfraToks:30_empire.js:297 masteryInfraHTML:30_empire.js:298 annotReqTok:30_empire.js:305 optionMet:30_empire.js:310 reqStatus:30_empire.js:318 instStatus:30_empire.js:325 chainLine:30_empire.js:332 simpleReq:30_empire.js:341 simpleReqHTML:30_empire.js:353 computeEarned:30_empire.js:361 atomEl:30_empire.js:379 FX_CHIP_TEST:30_empire.js:392 fxParts:30_empire.js:393 effectView:30_empire.js:395 atomsBlock:30_empire.js:406 render:30_empire.js:419 renderTopBar:30_empire.js:480 toggleEmpty:30_empire.js:532 sfxNorm:30_empire.js:541 sfxLabel:30_empire.js:542 settFx:30_empire.js:552 settFxPanel:30_empire.js:575 renderPursuitBoard:30_empire.js:582 wardPiles:30_empire.js:694 wardGrid:30_empire.js:706 unitFor:30_empire.js:733 tryMove:30_empire.js:738 scrollHost:30_empire.js:772 dropTargetAt:30_empire.js:773 clearDropHL:30_empire.js:781 armDrag:30_empire.js:782 beginDrag:30_empire.js:799 dragMove:30_empire.js:813 dragEnd:30_empire.js:825 herPicker:30_empire.js:834 factionFree:30_empire.js:848 herOn:30_empire.js:852 setFaction:30_empire.js:853 facGearFlags:30_empire.js:862 armyTokHolder:30_empire.js:869 armyTokNamed:30_empire.js:870 factionFlags:30_empire.js:871 cultureFactions:30_empire.js:889 facOffered:30_empire.js:897 facPicker:30_empire.js:899 culSelectHTML:30_empire.js:917 domStripe:30_empire.js:923 cultureOf:30_empire.js:925 holdDom:30_empire.js:926 cultureSet:30_empire.js:930 cultureKeep:30_empire.js:935 cultureInfra:30_empire.js:938 derivedCulture:30_empire.js:943 nameCulture:30_empire.js:945 usedSettNames:30_empire.js:947 genPlaceName:30_empire.js:948 nameSett:30_empire.js:954 nameAllSetts:30_empire.js:956 renderFaction:30_empire.js:957 dukeCtl:30_empire.js:967 timerCtl:30_empire.js:968 placementSelect:30_empire.js:974 contribAcc:30_empire.js:989 contribChips:30_empire.js:992 accChips:30_empire.js:993 pursuitDetail:30_empire.js:1001 quickChip:30_empire.js:1025 buildsIntoRow:30_empire.js:1029 nextLinksHTML:30_empire.js:1031 pursuitTable:30_empire.js:1039 pursuitCard:30_empire.js:1066 renderInfraSection:30_empire.js:1158 infraStacks:30_empire.js:1212 infraSummaryEl:30_empire.js:1221 armyUnlocks:30_empire.js:1233 unlockedShieldTiers:30_empire.js:1269 tierOK:30_empire.js:1273 tokText:30_empire.js:1275 gloss:30_empire.js:1276 glossLookup:30_empire.js:1285 openModal:30_empire.js:1295 closeModal:30_empire.js:1299 dispTags:30_empire.js:1301 kwChipHTML:30_empire.js:1304 esc:30_empire.js:1305 inspectKeyword:30_empire.js:1306 inspectItem:30_empire.js:1328 itemBodyHtml:30_empire.js:1337 optionList:30_empire.js:1355 secondaryOptions:30_empire.js:1372 secondaryValue:30_empire.js:1381 setSecondary:30_empire.js:1382 secondaryField:30_empire.js:1383 loadoutFields:30_empire.js:1392 canDualWield:30_empire.js:1413 weaponForbids:30_empire.js:1415 fixWeaponNotes:30_empire.js:1417 renderArmy:30_empire.js:1420 armyCard:30_empire.js:1453 reqMet:30_empire.js:1548 lanceOnlyOK:30_empire.js:1552 weaponUnlockMet:30_empire.js:1553 moraleBase:30_empire.js:1555 importRules:30_empire.js:1558 armyKitToks:30_empire.js:1565 armyImportSupply:30_empire.js:1573 eraArmyCost:30_empire.js:1578 armyUpkeep:30_empire.js:1579 armySupplyGross:30_empire.js:1581 musterSupply:30_empire.js:1586 raiseCost:30_empire.js:1588 retinueSwapCharge:30_empire.js:1589 moraleCap:30_empire.js:1593 moraleStanding:30_empire.js:1596 moralePO:30_empire.js:1599 effMorale:30_empire.js:1601 isRouted:30_empire.js:1602 armyVals:30_empire.js:1605 armyStats:30_empire.js:1613 noUpkeepTiers:30_empire.js:1647 holdsActive:30_empire.js:1649 playersWithout:30_empire.js:1651 winterHoldUp:30_empire.js:1655 settUp:30_empire.js:1657 infraMult:30_empire.js:1660 infraPer:30_empire.js:1661 winterInfraUp:30_empire.js:1662 winterSupply:30_empire.js:1663 calcMetrics:30_empire.js:1664 computeTotals:30_empire.js:1744 poTaxMod:30_empire.js:1775 poUpkeepMod:30_empire.js:1781 taxPlus:30_empire.js:1784 winterTax:30_empire.js:1785 occupyTaxOnly:30_empire.js:1793 settInside:30_empire.js:1794 settTax:30_empire.js:1795 tradeIncome:30_empire.js:1798 tradeOwn:30_empire.js:1799 tradeRaw:30_empire.js:1810 goldBreak:30_empire.js:1826 treasLive:30_empire.js:1848 fmtK:30_empire.js:1850 renderGlog:30_empire.js:1852 goldBreakHTML:30_empire.js:1859 goldBreakTxt:30_empire.js:1863 seasonNet:30_empire.js:1864 declineEra:30_empire.js:1873 syncCollapse:30_empire.js:1874 declineTurn:30_empire.js:1876 declineRow:30_empire.js:1877 declineArmies:30_empire.js:1878 declineSupplyGold:30_empire.js:1880 declineGold:30_empire.js:1882 seasonEcon:30_empire.js:1885 seasonBase:30_empire.js:1889 yearBase:30_empire.js:1892 seasonStart:30_empire.js:1894 seaFx:30_empire.js:1897 husbandryGoldFor:30_empire.js:1901 SEASON_DBL_TIER:30_empire.js:1908 tierGoldFor:30_empire.js:1910 seasonDblGold:30_empire.js:1917 SEASON_DBL_TYPE:30_empire.js:1918 boardMetrics:30_empire.js:1919 poCurKey:30_empire.js:1927 poBandName:30_empire.js:1928 poActiveKeys:30_empire.js:1930 poActiveEffects:30_empire.js:1932 poImmune:30_empire.js:1939 poDoubled:30_empire.js:1940 renderPO:30_empire.js:1942 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:72 planSteps:35_plan.js:74 planSort:35_plan.js:75 planAdd:35_plan.js:78 planPanel:35_plan.js:81 planPickHTML:35_plan.js:109 planMarks:35_plan.js:110 planCls:35_plan.js:111 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:53 influenceTotal:40_realm_data.js:58 poModRows:40_realm_data.js:61 totTipSimple:40_realm_data.js:101 totTip:40_realm_data.js:104 epSources:40_realm_data.js:115 topSuz:40_realm_data.js:128 royalMarriage:40_realm_data.js:131 sameAlliance:40_realm_data.js:136 poFloor:40_realm_data.js:139 applyPOFloor:40_realm_data.js:140 epRows:40_realm_data.js:141 poModTotal:40_realm_data.js:157 dpButtons:40_realm_data.js:158 dpNextHTML:40_realm_data.js:162 renderDP:40_realm_data.js:166 dpSpend:40_realm_data.js:169 renderMiniStand:40_realm_data.js:176 renderInfluence:40_realm_data.js:190 renderPOMods:40_realm_data.js:194 siegeState:40_realm_data.js:206 siegeCalc:40_realm_data.js:207 siegeHTML:40_realm_data.js:225 realmTimers:40_realm_data.js:240 timerAddHTML:40_realm_data.js:241 boardTimerRows:40_realm_data.js:245 siegeResolveHTML:40_realm_data.js:251 activeTimersHTML:40_realm_data.js:263 seasonsHTML:40_realm_data.js:269 costsHTML:40_realm_data.js:272 wireDashExtras:40_realm_data.js:275 renderDash:40_realm_data.js:308 domBand:40_realm_data.js:311 mods:40_realm_data.js:314 diplo:40_realm_data.js:319 pk:40_realm_data.js:320 isVassal:40_realm_data.js:322 vassalsOf:40_realm_data.js:323 effPair:40_realm_data.js:324 pairOf:40_realm_data.js:327 pname:40_realm_data.js:328 allianceLabel:40_realm_data.js:329 pboard:40_realm_data.js:330 hasRoad:40_realm_data.js:332 eraRank:40_realm_data.js:335 allianceEra:40_realm_data.js:336 allianceMax:40_realm_data.js:340 allianceMembers:40_realm_data.js:341 allianceRoom:40_realm_data.js:343 allianceOK:40_realm_data.js:345 pairFlags:40_realm_data.js:346 dStatus:40_realm_data.js:353 diploHTML:40_realm_data.js:357 swWhyNot:40_realm_data.js:419 wireDiplo:40_realm_data.js:421 ripThr:50_battle.js:7 pzThr:50_battle.js:8 dpThr:50_battle.js:9 trigTxt:50_battle.js:12 newSide:50_battle.js:16 battle:50_battle.js:17 bq:50_battle.js:19 bqSideKey:50_battle.js:22 bqAdd:50_battle.js:23 bqSideName:50_battle.js:25 bqLoad:50_battle.js:28 sideHex:50_battle.js:32 bqStart:50_battle.js:36 hardcore:50_battle.js:41 banLO:50_battle.js:42 banEquip:50_battle.js:43 banWild:50_battle.js:44 banOpt:50_battle.js:46 banArmyAt:50_battle.js:47 banditArmy:50_battle.js:48 spoilsMul:50_battle.js:55 spoilsVs:50_battle.js:56 campStartGold:50_battle.js:59 banditEra:50_battle.js:60 armBandits:50_battle.js:61 sideArmy:50_battle.js:68 blog:50_battle.js:73 d10:50_battle.js:74 seizeForced:50_battle.js:75 facCombat:50_battle.js:78 apMod:50_battle.js:93 sideUnlocks:50_battle.js:97 sideUnlocks0:50_battle.js:99 sideDomains:50_battle.js:105 standingFxOf:50_battle.js:106 hasArmyTok:50_battle.js:111 g2h:50_battle.js:113 g2hPair:50_battle.js:115 r2n:50_battle.js:117 eqWName:50_battle.js:118 eqOptions:50_battle.js:119 eqCode:50_battle.js:133 eqNow:50_battle.js:136 dualOn:50_battle.js:140 eqWeapon:50_battle.js:141 tacAllowedW:50_battle.js:153 tacAllowedW0:50_battle.js:159 tacAllowedT:50_battle.js:165 tacAllowed:50_battle.js:168 fbFirstOK:50_battle.js:173 tacTooEarly:50_battle.js:174 hillNoFB:50_battle.js:176 tacOK:50_battle.js:177 tacWhyNot:50_battle.js:178 randomTacticPool:50_battle.js:179 rngShield:50_battle.js:183 sideCalc:50_battle.js:185 pickKey:50_battle.js:392 picksBlank:50_battle.js:393 viewerSide:50_battle.js:394 banditRollTactic:50_battle.js:419 sideSwaps:50_battle.js:423 mdLite:50_battle.js:438 fmtModLong:50_battle.js:440 fmtMod:50_battle.js:443 dieRow:50_battle.js:448 rollNeed:50_battle.js:450 rollHTML:50_battle.js:451 battleSprites:50_battle.js:459 dsTip:50_battle.js:468 datasheetHTML:50_battle.js:469 tacticPickHTML:50_battle.js:601 whatIf:50_battle.js:635 recFx:50_battle.js:639 woundChance:50_battle.js:642 tacPair:50_battle.js:649 cellMotifs:50_battle.js:658 tacCells:50_battle.js:664 tacCardBody:50_battle.js:665 tacDetailHTML:50_battle.js:680 rollGuideHTML:50_battle.js:693 narrPl:50_battle.js:726 narrDisp:50_battle.js:727 narrate:50_battle.js:728 rollMeta:50_battle.js:734 chronicleHTML:50_battle.js:747 sideHTML:50_battle.js:750 fatigueImmune:50_battle.js:772 fatiguesNow:50_battle.js:774 endLoss:50_battle.js:777 sideNm:50_battle.js:778 sideFear:50_battle.js:785 bFlow:50_battle.js:787 instantPanic:50_battle.js:835 actionsHTML:50_battle.js:837 battleOwed:50_battle.js:868 battleOutcome:50_battle.js:874 resultHTML:50_battle.js:881 sideTile:50_battle.js:895 onHill:50_battle.js:898 onGrass:50_battle.js:899 seizeDefault:50_battle.js:901 seizeAuto:50_battle.js:903 seizeHTML:50_battle.js:904 bCmdHTML:50_battle.js:911 tacEdge:50_battle.js:919 tacticExplainHTML:50_battle.js:925 battleRulesHTML:50_battle.js:939 renderBattle:50_battle.js:944 battleGlanceHTML:50_battle.js:989 incoming:50_battle.js:1030 glPush:50_battle.js:1035 roll:50_battle.js:1036 rollCore:50_battle.js:1042 autoApplyCas:50_battle.js:1127 cleaveN:50_battle.js:1130 addCleave:50_battle.js:1131 ripN:50_battle.js:1132 addRip:50_battle.js:1133 setPendCas:50_battle.js:1135 pendCas:50_battle.js:1136 ripCasN:50_battle.js:1138 applyCasNow:50_battle.js:1139 applyCas:50_battle.js:1141 rollBreak:50_battle.js:1143 brkPending:50_battle.js:1147 rollBreakBtn:50_battle.js:1148 panicOwed:50_battle.js:1151 endSkirmish:50_battle.js:1154 endBattle:50_battle.js:1176 wireBattle:50_battle.js:1258 rnName:50_battle.js:1322 edictTimerLen:50_battle.js:1324 edictChoices:50_battle.js:1326 edictHeldNow:50_battle.js:1335 edictScored:50_battle.js:1339 edictCount:50_battle.js:1340 warLosses:50_battle.js:1345 siegeLost:50_battle.js:1346 warWeary:50_battle.js:1348 renownLost:50_battle.js:1349 renownNote:50_battle.js:1351 edictScoredTotal:50_battle.js:1352 edictTotal:50_battle.js:1353 sideScores:50_battle.js:1357 edictOwners:50_battle.js:1362 bumpRenown:50_battle.js:1363 edictRenown:50_battle.js:1365 edictCond:50_battle.js:1372 isLandHex:50_battle.js:1382 realmLand:50_battle.js:1383 sideOf:50_battle.js:1384 sideUncontested:50_battle.js:1385 uncontestedCount:50_battle.js:1389 edictHeld:50_battle.js:1391 edictBuyable:50_battle.js:1397 edictBuy:50_battle.js:1398 edictPend:50_battle.js:1399 edictIsPending:50_battle.js:1400 edictDone:50_battle.js:1402 edictPer:50_battle.js:1404 edictClosed:50_battle.js:1406 edictSpent:50_battle.js:1409 edictTick:50_battle.js:1411 srcKind:50_battle.js:1424 duressCounts:50_battle.js:1425 duressMark:50_battle.js:1426 duressStart:50_battle.js:1431 duressTick:50_battle.js:1434 duressShow:50_battle.js:1441 poModBy:50_battle.js:1445 edictTaken:50_battle.js:1453 edictWatch:50_battle.js:1454 checkEdicts:50_battle.js:1460 edictNewsText:50_battle.js:1473 edictBoardHTML:50_battle.js:1474 wireEdicts:50_battle.js:1504 currentEra:50_battle.js:1518 pMark:50_battle.js:1526 domTrackHTML:50_battle.js:1528 standingEffectsHTML:50_battle.js:1537 renderRenown:50_battle.js:1550 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:63 bfCamp:52_battlefield.js:68 bfBuild:52_battlefield.js:72 bfState:52_battlefield.js:86 bfQ:52_battlefield.js:91 bfQRun:52_battlefield.js:94 bfLeave:52_battlefield.js:98 bfMount:52_battlefield.js:104 bfRefresh:52_battlefield.js:112 bfFrontAdv:52_battlefield.js:118 bfAdvance:52_battlefield.js:119 bfLayout:52_battlefield.js:122 bfLaySig:52_battlefield.js:139 bfUpdate:52_battlefield.js:140 bfGear:52_battlefield.js:158 bfFeedPaint:52_battlefield.js:165 bfToast:52_battlefield.js:169 bfDefLine:52_battlefield.js:175 bfReportFloats:52_battlefield.js:181 bfSeen:52_battlefield.js:187 bfFx:52_battlefield.js:189 W_heal:52_battlefield.js:191 bfShards:52_battlefield.js:197 bfAnim:52_battlefield.js:204 bfFloat:52_battlefield.js:206 bfPick:52_battlefield.js:212 bfEffects:52_battlefield.js:222 bfShotTime:52_battlefield.js:273 bfShot:52_battlefield.js:274 sgOn:52_simple_gear.js:6 sgKitOf:52_simple_gear.js:7 sgKeys:52_simple_gear.js:19 sgOptions:52_simple_gear.js:24 sgWorth:52_simple_gear.js:35 sgPick:52_simple_gear.js:37 sgItems:52_simple_gear.js:39 sgSet:52_simple_gear.js:44 sgFields:52_simple_gear.js:46 sgSync:52_simple_gear.js:53 sgSyncAll:52_simple_gear.js:60 sgAiKit:52_simple_gear.js:62 autoHome:53_autobattle.js:9 autoOn:53_autobattle.js:12 autoSet:53_autobattle.js:13 autoKick:53_autobattle.js:14 autoBusy:53_autobattle.js:15 autoStep:53_autobattle.js:16 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:14 aiNoteHidden:55_ai.js:15 aiNoteShown:55_ai.js:16 aiWarReserve:55_ai.js:28 aiCashMargin:55_ai.js:33 aiCashOutlook:55_ai.js:34 aiMem:55_ai.js:39 aiRel:55_ai.js:40 aiRelAdd:55_ai.js:41 aiLearn:55_ai.js:43 aiStandSteps:55_ai.js:55 aiPathCfg:55_ai.js:71 aiSeatKnobs:55_ai.js:72 aiLean:55_ai.js:74 aiDPCost:55_ai.js:78 aiPlan:55_ai.js:83 aiTroopRank:55_ai.js:93 aiWantArmies:55_ai.js:95 aiWarFirst:55_ai.js:98 aiTroopChainBias:55_ai.js:100 aiGearChain:55_ai.js:101 aiChainsN:55_ai.js:111 aiGearFirstOk:55_ai.js:116 aiExtraChains:55_ai.js:118 aiChainNow:55_ai.js:120 aiChainStand:55_ai.js:123 aiFreeWards:55_ai.js:126 aiReserved:55_ai.js:129 aiNextMonument:55_ai.js:131 aiDoubtMatch:55_ai.js:135 aiStandGoals:55_ai.js:143 aiPickDomain:55_ai.js:155 aiSpendDP:55_ai.js:161 aiCouncilPick:55_ai.js:164 aiEraAllows:55_ai.js:176 aiFoe:55_ai.js:178 aiFriend:55_ai.js:180 aiHoldNet:55_ai.js:185 aiHoldPO:55_ai.js:190 aiDoubtCovered:55_ai.js:192 aiHoldValue:55_ai.js:193 aiBuildEcon:55_ai.js:195 aiMonOff:55_ai.js:196 aiFaithFloor:55_ai.js:198 aiBuildPick:55_ai.js:199 aiImprovePick:55_ai.js:204 aiTreatyType:55_ai.js:209 aiWarEdge:55_ai.js:220 aiTributeAsk:55_ai.js:227 aiTributeYield:55_ai.js:228 aiTributeResolve:55_ai.js:229 aiNegPrice:55_ai.js:236 aiNegOffer:55_ai.js:239 aiNegAccept:55_ai.js:242 aiWarGoing:55_ai.js:245 aiTreatyAccept:55_ai.js:247 aiApplyTreaty:55_ai.js:257 aiOffensive:55_ai.js:264 aiImportY:55_ai.js:266 ngBest:55_ai.js:273 ngU:55_ai.js:279 ngGain:55_ai.js:282 aiKit:55_ai.js:290 aiRetStrength:55_ai.js:308 aiGearRank:55_ai.js:310 aiOutfit:55_ai.js:317 aiMoveTargets:55_ai.js:353 aiMovable:55_ai.js:359 aiWarFit:55_ai.js:367 aiSpine:55_ai.js:389 aiKitOf:55_ai.js:394 aiProofOf:55_ai.js:397 aiHitRate:55_ai.js:398 aiFightValue:55_ai.js:404 aiWinChance:55_ai.js:410 aiHuntOk:55_ai.js:415 aiBeats:55_ai.js:417 aiInstUsed:55_ai.js:420 aiPicked:55_ai.js:422 aiNeedsWard:55_ai.js:424 aiMoveAct:55_ai.js:429 aiActCost:55_ai.js:430 aiBanditRef:55_ai.js:432 aiGearNeed:55_ai.js:435 aiHomeThreats:55_ai.js:438 aiCanGo:55_ai.js:447 aiDefKeep:55_ai.js:449 aiMoveTo:55_ai.js:453 aiDangerCamps:55_ai.js:461 aiShelter:55_ai.js:467 aiDefend:55_ai.js:477 aiDisband:55_ai.js:499 aiRetire:55_ai.js:503 aiEngageSize:55_ai.js:511 aiMove:55_ai.js:513 aiFollowMove:55_ai.js:566 aiFollowPending:55_ai.js:573 aiSallies:55_ai.js:578 aiFallbackMuster:55_ai.js:588 aiPrioW:55_ai.js:594 aiScore:55_ai.js:595 aiSurvival:55_ai.js:598 aiPassChance:55_ai.js:606 aiArch:55_ai.js:614 aiStyle:55_ai.js:618 aiGearGain:55_ai.js:620 aiHoldTags:55_ai.js:627 aiActTags:55_ai.js:641 aiFaithNeed:55_ai.js:658 aiBanditThreat:55_ai.js:667 aiBanditNear:55_ai.js:674 aiTend:55_ai.js:681 aiStable:55_ai.js:691 aiWarThreat:55_ai.js:693 aiCunningTarget:55_ai.js:696 aiSit:55_ai.js:701 aiCandidates:55_ai.js:713 aiWinterAdd:55_ai.js:870 aiIntents:55_ai.js:875 aiDeclare:55_ai.js:885 aiPlanFor:55_ai.js:891 aiPerform:55_ai.js:893 aiVoteWant:55_ai.js:928 aiVoteOk:55_ai.js:942 aiTallyReserve:55_ai.js:948 aiVoteAll:55_ai.js:954 aiTacticEval:55_ai.js:967 aiTacticU:55_ai.js:973 aiFallBackAt:55_ai.js:980 aiTacticStance:55_ai.js:981 aiPickTactic:55_ai.js:994 aiBattleTick:55_ai.js:1006 bqSideAI:55_ai.js:1015 bqAiOnly:55_ai.js:1016 aiAutoBattle:55_ai.js:1017 aiSlotTurn:55_ai.js:1064 aiEdgeDist:55_ai.js:1077 aiClearOutlaw:55_ai.js:1080 aiDeploy:55_ai.js:1084 aiSetupHoldings:55_ai.js:1099 aiSetupTick:55_ai.js:1105 aiSettleWant:55_ai.js:1125 aiSettleOK:55_ai.js:1128 aiSettleNow:55_ai.js:1133 aiHasSettleSite:55_ai.js:1137 aiPlaceSetts:55_ai.js:1139 aiStartReinforce:55_ai.js:1156 aiTick:55_ai.js:1161 aiAfterRender:55_ai.js:1194 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardPlay:56_ai_hard.js:44 aiHardDPLeft:56_ai_hard.js:48 aiHardNeeds:56_ai_hard.js:52 aiHardGapTo:56_ai_hard.js:58 aiHardGoals:56_ai_hard.js:65 aiHardEst:56_ai_hard.js:72 aiHardRival:56_ai_hard.js:75 aiHardRace:56_ai_hard.js:76 aiHardSovRival:56_ai_hard.js:80 aiHardStratEval:56_ai_hard.js:81 aiHardStrat:56_ai_hard.js:112 aiHardPlan:56_ai_hard.js:119 aiHardPickDomain:56_ai_hard.js:125 aiHardReserve:56_ai_hard.js:136 aiHardYearGold:56_ai_hard.js:140 aiHardWorth:56_ai_hard.js:158 aiHardDefCut:56_ai_hard.js:182 aiHardRivalDoubt:56_ai_hard.js:190 capitalOfP:56_ai_hard.js:261 aiSiegeChoice:56_ai_hard.js:265 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:14 aiTemper:58_ai_temper.js:19 aiCunSide:58_ai_temper.js:35 aiLeader:58_ai_temper.js:40 aiHarm:58_ai_temper.js:42 aiAffinity:58_ai_temper.js:49 aiTargetWhy:58_ai_temper.js:63 aiCapitalOdds:58_ai_temper.js:86 aiEarlyWar:58_ai_temper.js:135 aiWarFoe:58_ai_temper.js:136 aiWarReady:58_ai_temper.js:138 aiTroopChain:58_ai_temper.js:175 aiMeansWar:58_ai_temper.js:249 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:5 aiPunish:59b_ai_alliance.js:25 aiAllyLeft:59b_ai_alliance.js:30 aiAllyLeaves:59b_ai_alliance.js:35 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:122 aiEnvoyPre:59e_ai_extras.js:161 aiWarSince:59f_ai_peace.js:12 aiWarLen:59f_ai_peace.js:14 aiWarHome:59g_ai_war_effort.js:29 aiSiegeGain:59g_ai_war_effort.js:43 aiSiegeTimeOn:59g_ai_war_effort.js:45 aiSiegeHolds:59g_ai_war_effort.js:48 aiWarHomeOk:59g_ai_war_effort.js:53 aiWarRebuild:59g_ai_war_effort.js:55 aiSupplySaved:59g_ai_war_effort.js:67 aiOutmatched:59g_ai_war_effort.js:87 aiPlayCfg:59h_ai_hard_plays.js:17 aiPlaysOf:59h_ai_hard_plays.js:19 aiSideKey:59h_ai_hard_plays.js:38 aiSides:59h_ai_hard_plays.js:40 aiSideLead:59h_ai_hard_plays.js:42 aiSWOn:59h_ai_hard_plays.js:61 aiSWMay:59h_ai_hard_plays.js:62 aiSWTarget:59h_ai_hard_plays.js:64 aiOddsC:59i_ai_envoy_odds.js:22 aiVoteShare:59i_ai_envoy_odds.js:25 aiDoubtRoom:59j_ai_doubt_room.js:11 aiWinSide:59k_ai_win_odds.js:27 aiWinFx:59k_ai_win_odds.js:34 aiMoralePass:59k_ai_win_odds.js:46 aiWinFeat:59k_ai_win_odds.js:49 aiAimless:59l_ai_po_era.js:14 aiWarReach:59m_ai_war_reach.js:12 aiWarStage:59m_ai_war_reach.js:27 aiExtortTarget:59o_ai_extort_targets.js:9 aiSetExtortTargets:59o_ai_extort_targets.js:11 aiImmUnrest:59p_ai_unrest_path.js:21 aiPOGain:59p_ai_unrest_path.js:22 aiInfraPO:59p_ai_unrest_path.js:27 aiUnrestCand:59p_ai_unrest_path.js:28 aiUnrestChain:59p_ai_unrest_path.js:34 aiBeaconDrain:59q_ai_beacon.js:10 aiEC:59r_ai_edict_check.js:14 settEdictVal:59r_ai_edict_check.js:17 aiEdictLeader:59r_ai_edict_check.js:20 aiSlotRank:59s_ai_host_slot.js:8 aiSlotClaims:59s_ai_host_slot.js:10 aiSlotBarred:59s_ai_host_slot.js:19 aiBWCfg:59t_ai_board_worth.js:22 aiBWOn:59t_ai_board_worth.js:23 aiBWSit:59t_ai_board_worth.js:26 aiBWClause:59t_ai_board_worth.js:39 aiBoardWorth:59t_ai_board_worth.js:144 aiForcedLead:59x_ai_force_lead.js:8 aiDomCapCfg:59zz_ai_domain_cap.js:6 aiDomCap:59zz_ai_domain_cap.js:8 aiDomCult:59zz_ai_domain_cap.js:25 aiDomGoal:59zz_ai_domain_cap.js:26 aiFosterRoom:59zzz_ai_foster_room.js:5 aiPODrift:59zzzz_ai_convert.js:10 aiConvertsOf:59zzzz_ai_convert.js:12 aiSiegeDoomed:59zzzz_ai_sacristy.js:6 aiHarnessChain:59zzzzzz_ai_identity_chains.js:11 aiTroopGated:59zzzzzz_ai_identity_chains.js:23 aiPrudCfg:59zzzzzzz_ai_prudence.js:15 aiTurnIncome:59zzzzzzz_ai_prudence.js:17 aiDeclineReserve:59zzzzzzz_ai_prudence.js:19 aiRichArm:59zzzzzzz_ai_prudence.js:29 aiThinForDecline:59zzzzzzz_ai_prudence.js:35 aiSoloCfg:59zzzzzzzz_ai_solo.js:17 aiSoloDom:59zzzzzzzz_ai_solo.js:18 aiOwnMon:59zzzzzzzz_ai_solo.js:19 aiMonTaken:59zzzzzzzz_ai_solo.js:20 aiSoloOpen:59zzzzzzzz_ai_solo.js:21 aiMonPrefs:59zzzzzzzz_ai_solo.js:22 aiThreatChain:59zzzzzzzz_ai_solo.js:36 aiPrefChain:59zzzzzzzz_ai_solo.js:50 aiWardBlocked:59zzzzzzzz_ai_solo.js:65 aiVoteSides:59zzzzzzzzz_ai_vote_push.js:11 aiPushRoom:59zzzzzzzzz_ai_vote_push.js:13 aiPushWants:59zzzzzzzzz_ai_vote_push.js:17 aiPushSpend:59zzzzzzzzz_ai_vote_push.js:23 aiExchangeOnce:59zzzzzzzzz_ai_vote_push.js:29 aiBuilderLean:59zzzzzzzzzz_ai_infra.js:9 aiSpareGold:59zzzzzzzzzz_ai_infra.js:24 aiSiegeSeat:59zzzzzzzzzzz_ai_siege.js:10 aiExposedOf:59zzzzzzzzzzzz_ai_exposed.js:9 aiMerchCfg:59zzzzzzzzzzzz_ai_merchant.js:10 aiMerchHorizon:59zzzzzzzzzzzz_ai_merchant.js:11 aiMerchPay:59zzzzzzzzzzzz_ai_merchant.js:12 aiMerchSaving:59zzzzzzzzzzzz_ai_merchant.js:16 aiTaxRisk:59zzzzzzzzzzzz_ai_taxrisk.js:8 aiTW:59zzzzzzzzzzzzz_ai_trained.js:36 aiReadMon:59zzzzzzzzzzzzz_ai_trained.js:78 aiRead:59zzzzzzzzzzzzz_ai_trained.js:80 aiTwFeat:59zzzzzzzzzzzzz_ai_trained.js:95 aiTwTreaty:59zzzzzzzzzzzzz_ai_trained.js:127 aiStyleCfg:59zzzzzzzzzzzzz_ai_trained.js:137 aiShapeOk:59zzzzzzzzzzzzz_ai_trained.js:140 aiOwnScore:59zzzzzzzzzzzzzz_ai_own_score.js:10 aiOwnAlly:59zzzzzzzzzzzzzz_ai_own_score.js:16 aiOwnWorth:59zzzzzzzzzzzzzz_ai_own_score.js:19 aiAnyAct:59zzzzzzzzzzzzzz_ai_own_score.js:37 aiWarMove:59zzzzzzzzzzzzzzz_ai_war_court.js:11 aiScoreNow:59zzzzzzzzzzzzzzz_ai_war_court.js:20 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 hexDist:60_map.js:93 decodeGrid:60_map.js:96 seedCode:60_map.js:106 generateMap:60_map.js:107 parseSeedCode:60_map.js:115 mapZoom:60_map.js:127 reachBonus:60_map.js:133 reachOffsets:60_map.js:146 reachOwners:60_map.js:148 resShown:60_map.js:164 nodesMode:60_map.js:165 reachResources:60_map.js:167 settReachHexes:60_map.js:177 rawClaims:60_map.js:188 spr64:60_map.js:207 mapSprId:60_map.js:208 mapSprDefs:60_map.js:209 edictFx:60_map.js:232 edictFxTxt:60_map.js:236 edictFxBehind:60_map.js:238 edictFxFront:60_map.js:240 tMix:60_map.js:253 hStr:60_map.js:258 rng32:60_map.js:259 mapScatter:60_map.js:260 propPaths:60_map.js:282 pxSwatch:60_map.js:286 mapSpr:60_map.js:291 eqSVG:60_map.js:297 sprSVG:60_map.js:300 stIcon:60_map.js:309 armyGear:60_map.js:310 armyUFor:60_map.js:312 stDedup:60_map.js:317 stTip:60_map.js:323 eqTip:60_map.js:325 stIconSVG:60_map.js:331 plateStatus:60_map.js:333 plateFont:60_map.js:335 plateInk:60_map.js:336 plateBox:60_map.js:337 mapPlate:60_map.js:344 settBadgeTip:60_map.js:355 settPlate:60_map.js:358 settBehind:60_map.js:370 settInsideMarks:60_map.js:374 mapBarHTML:60_map.js:389 mapUnplaced:60_map.js:402 terrOwners:60_map.js:407 terrFlags:60_map.js:409 unrestCamps:60_map.js:415 intrudersOf:60_map.js:417 settReach:60_map.js:421 settEcon:60_map.js:423 pillageOK:60_map.js:433 pillageCheck:60_map.js:434 pillageTargets:60_map.js:438 pillageOpts:60_map.js:444 pillageMult:60_map.js:455 runPillage:60_map.js:456 armyStatus:60_map.js:474 mapMarkers:60_map.js:489 inspHTML:60_map.js:500 inspWard:60_map.js:504 inspTerrain:60_map.js:513 inspHead:60_map.js:529 inspCell:60_map.js:532 inspStatTip:60_map.js:538 inspStat:60_map.js:539 g:60_map.js:543 inspCan:60_map.js:544 inspArmy:60_map.js:545 settStatus:60_map.js:566 settStatusMarks:60_map.js:576 inspSett:60_map.js:580 envoyFor:60_map.js:616 armyMusterBtn:60_map.js:619 inspCamp:60_map.js:630 engageTargets:60_map.js:644 wireInsp:60_map.js:655 mapLayers:60_map.js:681 contestBands:60_map.js:812 mapSVG:60_map.js:821 outlawReport:60_map.js:823 banditDomain:60_map.js:834 campKey:60_map.js:837 banditsOff:60_map.js:839 banditAutoHTML:60_map.js:840 armyName:60_map.js:849 syncMapTiers:60_map.js:851 mapLinkBad:60_map.js:859 mapLinksHTML:60_map.js:860 wireBanditAuto:60_map.js:871 banditAuto:60_map.js:877 BST:60_map.js:878 bLog:60_map.js:879 hk:60_map.js:881 mapSetts:60_map.js:882 cellPlayer:60_map.js:883 cellClaimed:60_map.js:885 pinNewCell:60_map.js:887 cellSett:60_map.js:893 mapArmies:60_map.js:896 cellArmy:60_map.js:897 cellTitle:60_map.js:900 byDist:60_map.js:904 isWild:60_map.js:908 wildZones:60_map.js:909 outlawZones:60_map.js:911 zoneOf:60_map.js:916 zoneOwners:60_map.js:917 outlawOwners:60_map.js:923 outlawOwner:60_map.js:928 outlawOf:60_map.js:930 campWild:60_map.js:932 wildCount:60_map.js:934 wildDone:60_map.js:935 autoDeploy:60_map.js:941 placeWildOutlaw:60_map.js:973 rescatterWild:60_map.js:995 pieceAura:60_map.js:999 wardMap:60_map.js:1005 wardsOf:60_map.js:1006 wardRoom:60_map.js:1007 wardFill:60_map.js:1009 wardCand:60_map.js:1011 wardRoomCap:60_map.js:1016 garrisonTargets:60_map.js:1024 presHexes:60_map.js:1032 settPres:60_map.js:1036 wardAuto:60_map.js:1039 wardPrune:60_map.js:1051 wardMarks:60_map.js:1054 campInRange:60_map.js:1066 settleWhere:60_map.js:1072 settleLocked:60_map.js:1080 settleBlock:60_map.js:1081 settleOverlay:60_map.js:1087 hexFree:60_map.js:1090 terrainBlock:60_map.js:1093 spawnCamp:60_map.js:1099 growCamps:60_map.js:1102 outlawSpotOk:60_map.js:1110 capitalKey:60_map.js:1112 newOutlawSpots:60_map.js:1113 placeOutlaw:60_map.js:1118 spawnOrPlace:60_map.js:1123 setupCamps:60_map.js:1126 spawnCampAt:60_map.js:1131 fosterSpot:60_map.js:1135 immuneUprising:60_map.js:1138 banditTargetMods:60_map.js:1139 cunningAction:60_map.js:1142 endorsedExtort:60_map.js:1143 banditSpared:60_map.js:1146 seasonCampOffer:60_map.js:1155 seasonCampPlace:60_map.js:1157 seasonPacifyOffer:60_map.js:1163 pacifyCamps:60_map.js:1165 seasonPacify:60_map.js:1166 aiPacifyPick:60_map.js:1174 campDirector:60_map.js:1180 campAiPick:60_map.js:1182 campChosen:60_map.js:1185 campDivert:60_map.js:1188 campKeyOf:60_map.js:1189 banditAct:60_map.js:1190 uprisingCheck:60_map.js:1233 poArmyCheck:60_map.js:1238 uprisingSpawn:60_map.js:1247 fosterPlace:60_map.js:1251 runBanditMechanics:60_map.js:1257 banditSpeed:60_map.js:1286 banditAuraList:60_map.js:1288 banditRun:60_map.js:1295 banditFlow:60_map.js:1304 moveCamp:60_map.js:1308 moveBandit:60_map.js:1311 banditReturn:60_map.js:1319 siegeTimerVs:60_map.js:1325 banditSiegeTimer:60_map.js:1327 banditArmyKeys:60_map.js:1330 banditMoves:60_map.js:1331 skimLive:60_map.js:1401 destClaims:60_map.js:1404 destCun:60_map.js:1405 destPick:60_map.js:1406 destWho:60_map.js:1407 bhBorders:60_map.js:1412 bhHolders:60_map.js:1416 bhPick:60_map.js:1418 blackHoldBy:60_map.js:1420 banditSkims:60_map.js:1423 provinceCampExtort:60_map.js:1439 creditSkims:60_map.js:1444 envoyOutcome:60_map.js:1451 banditCunningHTML:60_map.js:1456 dieLookup:60_map.js:1473 terrainTablesHTML:60_map.js:1476 mapToolsHTML:60_map.js:1499 banditPanelHTML:60_map.js:1533 mapAsP:60_map.js:1550 mapLinkEl:60_map.js:1554 mapShow:60_map.js:1563 mapEditBlock:60_map.js:1566 mapGuard:60_map.js:1575 guarded:60_map.js:1577 pfMapCtx:60_map.js:1582 wardHexOf:60_map.js:1585 armyHexOf:60_map.js:1587 pfMapOpts:60_map.js:1588 pfMapPick:60_map.js:1598 pfMapLayer:60_map.js:1603 mapCellClick:60_map.js:1610 wireMap:60_map.js:1650 atlasOn:61_atlas.js:13 atlasMapOn:61_atlas.js:14 setMapStyle:61_atlas.js:15 setPieceStyle:61_atlas.js:16 atlasTile:61_atlas.js:20 atlasSymbol:61_atlas.js:22 applyIconSet:61_atlas.js:24 atlOwn:61_atlas.js:31 atlHex:61_atlas.js:32 atlasBase:61_atlas.js:35 atlasEmblems:61_atlas.js:85 atlasCounterInner:61_atlas.js:95 atlasCounter:61_atlas.js:103 atlasCounterSVG:61_atlas.js:105 atlasBfDefs:61_atlas.js:109 atlasBfGround:61_atlas.js:110 atlasBfCamp:61_atlas.js:125 atlasSwatch:61_atlas.js:133 atlasPiece:61_atlas.js:136 atlasWard:61_atlas.js:148 wardName:61_atlas.js:154 atlasHexSett:61_atlas.js:167 hexRoadRoutes:61_atlas.js:185 atlasRoads:61_atlas.js:206 atlasInsideBehind:61_atlas.js:220 atlasInsideMarks:61_atlas.js:222 atlasCamp:61_atlas.js:229 pixHexSett:62_pixhex.js:7 pixHexPiece:62_pixhex.js:35 pixRoads:62_pixhex.js:45 afMeta:63_armyform.js:5 afHash:63_armyform.js:6 armyRows:63_armyform.js:8 sprRowsPaths:63_armyform.js:27 armyForm:63_armyform.js:32 portSVG:63_armyform.js:37 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:46 siegeDoubleOK:70_rules.js:47 envoyBlocked:70_rules.js:52 waverBlocks:70_rules.js:54 pietyBlocked:70_rules.js:55 actRestrict:70_rules.js:58 actRiders:70_rules.js:71 settById:70_rules.js:83 besiegeExempt:70_rules.js:85 settBesieged:70_rules.js:86 armySieging:70_rules.js:88 armyBesieged:70_rules.js:90 armyStateTags:70_rules.js:91 armyHeld:70_rules.js:100 armyBlocked:70_rules.js:103 immuneBlocked:70_rules.js:104 cellBlocked:70_rules.js:105 blockedMoveFails:70_rules.js:107 garrisonSizes:70_rules.js:111 hasGarrisons:70_rules.js:112 garrisonGear:70_rules.js:114 shareKit:70_rules.js:116 oneRet:70_rules.js:117 setOneRet:70_rules.js:118 equipOn:70_rules.js:120 equipKit:70_rules.js:121 equipLock:70_rules.js:122 equipFlag:70_rules.js:123 equipListHTML:70_rules.js:125 garrisonOf:70_rules.js:127 garrisonTick:70_rules.js:134 garrisonsOf:70_rules.js:138 garrisonCard:70_rules.js:139 standingOnceRows:70_rules.js:160 onceEffects:70_rules.js:162 onceState:70_rules.js:163 onceWindowNow:70_rules.js:167 onceWhere:70_rules.js:173 onceSeasonNow:70_rules.js:180 onceRuleRow:70_rules.js:181 onceRulesHTML:70_rules.js:183 onceAllRulesHTML:70_rules.js:185 onceHTML:70_rules.js:186 onceUse:70_rules.js:200 noteAdd:70_rules.js:209 recoupNote:70_rules.js:211 UPKEEP:70_rules.js:218 SUPPLY:70_rules.js:219 blackMarketReact:70_rules.js:222 extortReact:70_rules.js:229 cunningExtortMore:70_rules.js:235 extortGroup:70_rules.js:239 extortGold:70_rules.js:243 danegeldRows:70_rules.js:259 loans:70_rules.js:268 loanReqs:70_rules.js:269 loanTerms:70_rules.js:270 loanInterest:70_rules.js:273 loanOK:70_rules.js:275 loanSeasonOff:70_rules.js:276 lentThisTurn:70_rules.js:277 runLoans:70_rules.js:278 loanAmtIn:70_rules.js:284 loansHTML:70_rules.js:285 lendNow:70_rules.js:307 autoExtortRows:70_rules.js:328 extortSlots:70_rules.js:337 exTargets:70_rules.js:340 extortTargetRows:70_rules.js:341 extortFlows:70_rules.js:348 extortCardHTML:70_rules.js:359 runAutoExtort:70_rules.js:370 firstDoubtRed:70_rules.js:398 fdState:70_rules.js:402 gainDoubt:70_rules.js:406 doubtGold:70_rules.js:411 fdGold:70_rules.js:415 siegeOn:70_rules.js:419 hamletSett:70_rules.js:422 siegeBlocked:70_rules.js:423 laySiegeStart:70_rules.js:425 siegeDefender:70_rules.js:432 siegeBattleQueued:70_rules.js:434 siegeDefenderHolds:70_rules.js:436 siegeCaptureAt:70_rules.js:437 boardSiegesDue:70_rules.js:441 convertNums:70_rules.js:461 convertOn:70_rules.js:463 convertPick:70_rules.js:466 convertWhyNot:70_rules.js:470 convertStart:70_rules.js:473 convertResolve:70_rules.js:476 endSettlementSieges:70_rules.js:482 besiegedCount:70_rules.js:483 pById:70_rules.js:484 nextId:70_rules.js:485 conquestFD:70_rules.js:490 captureTransfer:70_rules.js:493 wondersIn:70_rules.js:518 wondersMove:70_rules.js:520 vassalizeDue:70_rules.js:527 vassalizeBy:70_rules.js:535 captureDestroy:70_rules.js:545 sackWards:70_rules.js:556 sackApply:70_rules.js:562 banditSack:70_rules.js:583 resolveRealm:70_rules.js:597 sackLocks:70_rules.js:607 musterFull:70_rules.js:613 armyHex:70_rules.js:614 settHex:70_rules.js:615 musterLimit:70_rules.js:616 musterTick:70_rules.js:625 musterStep:70_rules.js:628 canMuster:70_rules.js:637 hasMusterField:70_rules.js:638 charterFlags:70_rules.js:641 selArmy:70_rules.js:668 canMoveArmy:70_rules.js:669 armyBesiegeExempt:70_rules.js:671 canEnterSett:70_rules.js:673 armyInside:70_rules.js:675 enterCheck:70_rules.js:678 freeHexNear:70_rules.js:680 kickOut:70_rules.js:683 armiesInside:70_rules.js:686 terrPen:70_rules.js:688 terrBlocked:70_rules.js:689 terrWaterStop:70_rules.js:690 terrStrain:70_rules.js:691 provinceOf:70_rules.js:693 moveTraits:70_rules.js:696 moveSpeedFlag:70_rules.js:701 speedOf:70_rules.js:704 hexNb:70_rules.js:736 auraSources:70_rules.js:742 settWardHexes:70_rules.js:754 moveRange:70_rules.js:755 harborWaters:70_rules.js:804 byHarborWater:70_rules.js:810 moveInfo:70_rules.js:811 moveStops:70_rules.js:814 siegeRetreat:70_rules.js:820 banditIntercept:70_rules.js:828 icptPath:70_rules.js:836 interceptMove:70_rules.js:837 icptCtrlOk:70_rules.js:847 icptUsed:70_rules.js:848 icptMark:70_rules.js:849 interceptSweep:70_rules.js:850 interceptWho:70_rules.js:868 peaceEndSieges:70_rules.js:877 moveEndTriggers:70_rules.js:884 marchTriggers:70_rules.js:894 prowessEndTriggers:70_rules.js:899 waterBlockers:70_rules.js:901 moveArmyTo:70_rules.js:908 moveOverlay:70_rules.js:936 movePanelHTML:70_rules.js:949 set:70_rules.js:960 computeAll:70_rules.js:961 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:235 lockBlock:80_scene_shell.js:244 adminUI:80_scene_shell.js:258 firstHostOpen:80_scene_shell.js:274 firstHostBtn:80_scene_shell.js:275 hudSign:80_scene_shell.js:281 hudData:80_scene_shell.js:282 hudTips:80_scene_shell.js:291 renderHUD:80_scene_shell.js:304 hudSeasons:80_scene_shell.js:324 hudMoneyRow:80_scene_shell.js:326 ageStripHTML:80_scene_shell.js:338 setupOn:80_scene_shell.js:352 localGame:80_scene_shell.js:354 setupAutoMap:80_scene_shell.js:360 renderSetup:80_scene_shell.js:370 checkedIn:80_scene_shell.js:410 checkinFD:80_scene_shell.js:411 checkinTxt:80_scene_shell.js:417 checkinHTML:80_scene_shell.js:418 setupHoldHTML:80_scene_shell.js:425 renderTurnStrip:80_scene_shell.js:461 syncBoardEndBtn:80_scene_shell.js:496 mnavSync:80_scene_shell.js:516 herName:80_scene_shell.js:527 setCulture:80_scene_shell.js:528 herKey:80_scene_shell.js:529 lumOf:80_scene_shell.js:530 herMix:80_scene_shell.js:534 herN:80_scene_shell.js:536 herPaths:80_scene_shell.js:537 heraldOf:80_scene_shell.js:542 mapBanner:80_scene_shell.js:545 pTok:80_scene_shell.js:548 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 eraPopRow:85_ux.js:95 hudPop:85_ux.js:96 hudPopClose:85_ux.js:97 renderChrome:85_ux.js:103 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:15 welcomeClose:86_welcome.js:17 welcomeProfile:86_welcome.js:20 culHer:86_welcome.js:23 domDots:86_welcome.js:26 radarSVG:86_welcome.js:27 heritagesFor:86_welcome.js:35 seatCard:86_welcome.js:37 seatView:86_welcome.js:47 culDetail:86_welcome.js:52 profileView:86_welcome.js:65 welcomeRender:86_welcome.js:75 welcomeClick:86_welcome.js:87 undoSnap:90_app.js:6 undoRecord:90_app.js:8 undoRebase:90_app.js:14 undoScoped:90_app.js:15 undoApply:90_app.js:16 doUndo:90_app.js:33 doRedo:90_app.js:34 undoButtons:90_app.js:35 actSnap:90_app.js:48 actRebase:90_app.js:49 actJoin:90_app.js:51 actSchedule:90_app.js:54 fmtG:90_app.js:55 boardDiff:90_app.js:56 actFlush:90_app.js:88 gameAllowed:90_app.js:105 gameData:90_app.js:106 refreshGames:90_app.js:107 gameReplace:90_app.js:110 newGameState:90_app.js:115 isReady:90_app.js:141 readyCheck:90_app.js:142 gslug:90_app.js:157 gkLink:90_app.js:179 kwify:90_app.js:189 kwPart:90_app.js:192 wikiA:90_app.js:202 gkHtml:90_app.js:203 openFromHash:90_app.js:224 setLift:90_app.js:255 gkShow:90_app.js:264 gkHide:90_app.js:268 gkFor:90_app.js:269 chatHdr:90_app.js:328 chatTargets:90_app.js:334 chatParse:90_app.js:336 chatColor:90_app.js:344 chatLine:90_app.js:345 chatRender:90_app.js:349 chatSys:90_app.js:355 chatComplete:90_app.js:370 guideBtnHTML:92_guide.js:6 guideSet:92_guide.js:13 guideMe:92_guide.js:14 guideOn:92_guide.js:15 guideNewGame:92_guide.js:18 gA:92_guide.js:38 guideForm:92_guide.js:40 guideOnto:92_guide.js:48 guideBuildLine:92_guide.js:50 guidePaid:92_guide.js:52 guideNews:92_guide.js:53 guidePhaseTo:92_guide.js:56 guideNow:92_guide.js:58 guideSites:92_guide.js:104 guideTarget:92_guide.js:110 guideBox:92_guide.js:116 guideDraw:92_guide.js:117 guideArea:92_guide.js:131 guidePut:92_guide.js:134 guideRefresh:92_guide.js:145
```
