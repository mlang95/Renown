# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2026-12-01 · data VERSION `0.5.0.0` · HEAD `eaefefe9 2026-11-28`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (12 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (53 files)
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
    Combatv4/  (30 files)
      shims/  (6 files)
    Simulator/  (16 files)
      engine/  (3 files)
    Tasks/  (22 files)
    ask-the-bot/  (3 files)
    built/  (0 files)
    lab_out/  (1250 files, generated/assets — not indexed)
    mapgen/  (18 files)
      maps/  (20 files)
    references/  (65 files)
      board/  (2 files)
        js/  (29 files)
      fonts/  (16 files, generated/assets — not indexed)
      games/  (14 files)
      games_seasons/  (2 files)
      wiki/  (1 files)
    tmp/  (0 files)
    wiki/  (0 files)
    worldbuilding/  (17 files)
  Combatv3/  (137 files)
    ask-the-bot/  (4 files)
    cards/  (17 files)
    fonts/  (14 files, generated/assets — not indexed)
    lab_out/  (36 files, generated/assets — not indexed)
    mapgen/  (8 files)
    wiki/  (83 files)
    worldbuilding/  (32 files)
  RenownWiki/  (96 files)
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
| `CE\CLAUDE.md` | 77 | CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`) |
| `CE\COMPREHENSIVE_RULES_OUTLINE.md` | 180 | Renown — Comprehensive Rules: outline |
| `CE\ENVOY_WINDOW_REVIEW.md` | 87 | Envoy timing windows — review list |
| `CE\HOLDING_MECHANICS_AUDIT.md` | 54 | Holding Mechanics Audit |
| `CE\INFLUENCE_WORDING_AUDIT.md` | 76 | Influence / Authority wording audit |
| `CE\PLAYSTYLE_REVIEW.md` | 105 | Playstyle reference — fit review (SIMPLE build, 2026-10-30) |
| `CE\PRONOUN_WORDING_AUDIT.md` | 85 | "You / this player / the target" wording audit |
| `CE\REPO_MAP.md` | 1471 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 785 | Renown |
| `CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\army_layers.py` | 535 | army_layers.py — PROTOTYPE: layered army figures at 48x48 (art only, no mechanics; not wired into the board yet). |
| `CE\build_all_CE.bat` | 574 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\ce_paths.py` | 161 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\infra.py` | 109 |  |
| `CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\promote_alpha.bat` | 153 | promote_alpha.bat - publish a committed dev state as the public alpha. |
| `CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\renown_data.py` | 5483 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10.py` | 5483 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\repo_map.py` | 250 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\run_tournament_d10.bat` | 159 | Renown d10 tournament runner  —  CE build |
| `CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\run_turn_tournament_d10.bat` | 68 | Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat) |
| `CE\run_turn_tournament_d10.py` | 395 | run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn. |
| `CE\sprites.py` | 7438 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
| `CE\verify_d10.py` | 168 | verify_d10.py — prove the CE wiring is live before spending hours on a run. |
| `CE\.claude\launch.json` | 307 |  |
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
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\CE\references\build_compendium.py` | 394 | build_compendium2.py — redesigned Compendium .docx from compendium_data.json. |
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
| `CE\.claude\worktrees\zealous-visvesvaraya-77b016\Combatv3\build_compendium.py` | 368 | build_compendium.py — render the Compendium .docx from compendium_data.json, |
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
| `CE\Combatv4\batch_engine.py` | 1855 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\Combatv4\build_rank.py` | 568 | build_rank.py — find, group and explain the top-performing builds of a tournament run. |
| `CE\Combatv4\combat_kernel_d10.py` | 312 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `CE\Combatv4\combat_morale_d10.py` | 188 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `CE\Combatv4\combat_primitives_d10.py` | 236 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `CE\Combatv4\dice_config.py` | 171 | dice_config — single source for die size across both combat engines. |
| `CE\Combatv4\display_lab.py` | 103 | display_lab.py — NAME_DISPLAY for the combat lab (notebook tables, plots, printed output, exports). |
| `CE\Combatv4\frame_table.py` | 143 | Frame analysis: groups builds by fighting style (frame) instead of by item, from a finished tournament. |
| `CE\Combatv4\lab_guard.py` | 109 | lab_guard — keep a notebook "Run All" going past a failing cell. |
| `CE\Combatv4\ladder_sweep.py` | 276 | ladder_sweep.py — is the tier ladder wrong, or are individual items wrong? |
| `CE\Combatv4\loadouts.py` | 1879 | Loadout generator for the combat tournament. |
| `CE\Combatv4\make_d10_data.py` | 172 | Generate renown_data_d10.py from renown_data_CE.py. |
| `CE\Combatv4\make_d10_engines.py` | 143 | Generate *_d10.py engine files with FACES parameterised. |
| `CE\Combatv4\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `CE\Combatv4\optimal_play.py` | 397 | optimal_play.py — opponent-aware "Optimal" Tactic play for the batch tournament (mode="optimal"). |
| `CE\Combatv4\parser_audit.py` | 184 | parser_audit.py — does every token the Holding-text parser emits actually do its job in the engine? |
| `CE\Combatv4\playstyles.py` | 789 | Playstyle module — playstyles drive tactic selection in combat. |
| `CE\Combatv4\renown_combat_d10.py` | 563 | Renown combat simulator. |
| `CE\Combatv4\run_tournament.py` | 346 | Standalone Renown tournament runner. |
| `CE\Combatv4\swap_test.py` | 221 | swap_test.py — what is one change worth, all else equal? |
| `CE\Combatv4\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `CE\Combatv4\tournament_vec.py` | 356 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `CE\Combatv4\vectorized_combat_d10.py` | 2538 | Vectorized matchup runner. |
| `CE\Combatv4\shims\combat_kernel.py` | 15 | SHIM — do not edit. Redirects `import combat_kernel` to combat_kernel_d10. |
| `CE\Combatv4\shims\combat_morale.py` | 15 | SHIM — do not edit. Redirects `import combat_morale` to combat_morale_d10. |
| `CE\Combatv4\shims\combat_primitives.py` | 15 | SHIM — do not edit. Redirects `import combat_primitives` to combat_primitives_d10. |
| `CE\Combatv4\shims\renown_combat.py` | 15 | SHIM — do not edit. Redirects `import renown_combat` to renown_combat_d10. |
| `CE\Combatv4\shims\renown_data.py` | 15 | SHIM — do not edit. Redirects `import renown_data` to renown_data_d10. |
| `CE\Combatv4\shims\vectorized_combat.py` | 15 | SHIM — do not edit. Redirects `import vectorized_combat` to vectorized_combat_d10. |
| `CE\Simulator\analyse_sim.py` | 320 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\Simulator\compare_hard.py` | 65 | compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI. |
| `CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\Simulator\diag_hard.py` | 40 | diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went. |
| `CE\Simulator\game_lab.py` | 161 | game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab |
| `CE\Simulator\headsup.json` | 997 |  |
| `CE\Simulator\lineups.json` | 26 |  |
| `CE\Simulator\make_game_lab.py` | 260 | make_game_lab.py — writes Renown_Game_Lab.ipynb (the Game Lab notebook). Edit the cells here and re-run: |
| `CE\Simulator\plans.json` | 9 |  |
| `CE\Simulator\probe_boards.js` | 21 | probe_boards.js — end-of-game board quality per player: Wards used / capacity, efficient riders (Holdings that use no Ward), |
| `CE\Simulator\probe_build.js` | 24 | probe_build.js — every few turns of one all-AI game: can each bot Build, and what beats Build in its scoring? |
| `CE\Simulator\run_sim.bat` | 94 | Renown game simulator  —  CE build |
| `CE\Simulator\sim_runner.js` | 138 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\load_board.js` | 41 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 458 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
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
| `CE\ask-the-bot\renown_faq.txt` | 598 |  |
| `CE\mapgen\app_shell.html` | 787 | Renown — Map Generator |
| `CE\mapgen\build_board.py` | 451 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\mapgen\build_mapapp.py` | 238 | build_mapapp.py - assemble renown-maps.html from its sources. |
| `CE\mapgen\gen.js` | 2025 | gen.js — Renown regional map generator, JS port. |
| `CE\mapgen\gen_cli.js` | 20 | gen_cli.js - run gen.js from Python (mapgen_regional.generate_region), so the app, the settlement |
| `CE\mapgen\gen_settlement_board.py` | 5268 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\mapgen\hexgen.py` | 258 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\mapgen\hexmap.py` | 85 | hexmap.py — the territory graph (C1). |
| `CE\mapgen\hexstyle.py` | 270 | hexstyle.py - the ONE source for how a board looks. |
| `CE\mapgen\mapgen.py` | 908 | mapgen.py — procedural Renown map generator. |
| `CE\mapgen\mapgen_regional.py` | 254 | mapgen_regional.py — preset-driven map generation for Renown, through gen.js. |
| `CE\mapgen\presets.js` | 1628 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\region_presets.py` | 517 | region_presets.py — regional map-generation presets for Renown. |
| `CE\mapgen\renown-maps.html` | 4438 | Renown — Map Generator |
| `CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\references\build_compendium.py` | 394 | build_compendium2.py — redesigned Compendium .docx from compendium_data.json. |
| `CE\references\build_wiki.py` | 1646 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_sheet.py` | 679 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 123 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 390 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\display_pdf.py` | 90 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 713 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\references\domain_board.py` | 341 | domain_board.py - landscape Domain Standing Board. |
| `CE\references\effect_registry.py` | 453 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\references\equipment_sheet.py` | 691 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\references\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\references\faction_sheet.py` | 446 | Renown — Faction card sheet generator. |
| `CE\references\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\references\faq_export.py` | 445 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\references\gen_layout_roots.py` | 123 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\references\gen_settlement_board.py` | 1205 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_tree_sheet.py` | 219 | holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print: one chart per page (landscape |
| `CE\references\host_sheet.py` | 288 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `CE\references\infra_board.py` | 135 | infra_board.py - landscape Infrastructure Board. |
| `CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\references\layout.json` | 1421 |  |
| `CE\references\layout_roots.json` | 1761 |  |
| `CE\references\layout_simple.json` | 1980 |  |
| `CE\references\lobby.html` | 120 | Renown |
| `CE\references\md_to_docx.py` | 342 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\references\monument_tracks_sheet.py` | 173 | monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays |
| `CE\references\package-lock.json` | 205 |  |
| `CE\references\package.json` | 6 |  |
| `CE\references\parity_efx.js` | 56 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\references\player_mat.py` | 244 | player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py, tarot 70 x 120 mm). |
| `CE\references\playstyle_reference.py` | 463 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\references\pursuit_tiles.py` | 285 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\references\reference_sheets.py` | 873 | Renown — Reference sheet generators. |
| `CE\references\render_tree.py` | 272 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\references\renown_faq.txt` | 598 |  |
| `CE\references\rich_text.py` | 50 | rich_text.py — wrap and draw effect text with bold lead-in labels on a reportlab canvas. |
| `CE\references\rule_numbers.py` | 284 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 99 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 710 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (4461 KB) |
| `CE\references\settlement_mats.py` | 302 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\references\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\references\table_aids.py` | 489 | table_aids.py - printed aids for running Renown at the table (one PDF, one aid per page): |
| `CE\references\tactic_sheet.py` | 448 | Renown — Tactic card sheet generator (v3). |
| `CE\references\track_cards.py` | 349 | track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card, tarot size (70 x 120 mm), one card per Monument showing |
| `CE\references\wiki_markers.py` | 319 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\references\world.txt` | 1517 |  |
| `CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\references\board\body.html` | 218 |  |
| `CE\references\board\js\00_core.js` | 64 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1090 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 570 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\16_tally.js` | 132 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 156 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\20_state.js` | 641 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1888 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 100 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 417 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1340 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 276 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\53_autobattle.js` | 30 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1042 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\references\board\js\56_ai_hard.js` | 274 | ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ---- |
| `CE\references\board\js\57_escalation.js` | 479 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\references\board\js\58_ai_temper.js` | 242 | ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ---- |
| `CE\references\board\js\59_ai_camps.js` | 67 | ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its |
| `CE\references\board\js\59a_ai_warmachine.js` | 91 | ---- the war machine (Nov 26 2026) ------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59b_ai_alliance.js` | 23 | ---- Alliance membership needs every member's agreement (Nov 26 2026) ------------------------------------------------------ |
| `CE\references\board\js\59c_ai_domains.js` | 36 | ---- Domain points go to the culture's main Domains first (Nov 26 2026) -------------------------------------------------------- |
| `CE\references\board\js\59d_ai_race.js` | 102 | ---- Domain race (Nov 27 2026) ----------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59e_ai_extras.js` | 160 | ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ---------------------------------------------------- |
| `CE\references\board\js\59z_ai_order.js` | 38 | ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other |
| `CE\references\board\js\60_map.js` | 1363 | ---- Map view ---- |
| `CE\references\board\js\70_rules.js` | 690 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 495 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\references\board\js\85_ux.js` | 102 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\references\board\js\86_welcome.js` | 109 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\references\board\js\90_app.js` | 398 | ===================== UNDO / REDO ===================== |
| `CE\worldbuilding\book.json` | 2070 |  |
| `CE\worldbuilding\build_docx.js` | 147 | map image: RENOWN_MAP (set by build_all_CE.bat), else map7.png beside this |
| `CE\worldbuilding\draft.txt` | 220 |  |
| `CE\worldbuilding\gen_book_json.py` | 214 | gen_book_json.py |
| `CE\worldbuilding\gen_cultures.py` | 1014 | gen_cultures.py |
| `CE\worldbuilding\gen_draft.py` | 50 | gen_draft.py |
| `CE\worldbuilding\gen_intro.py` | 62 | gen_intro.py |
| `CE\worldbuilding\gen_pdf.py` | 422 | gen_pdf.py |
| `CE\worldbuilding\intro.txt` | 270 |  |
| `CE\worldbuilding\package-lock.json` | 205 |  |
| `CE\worldbuilding\package.json` | 6 |  |
| `CE\worldbuilding\renown_worldlore.py` | 3746 | renown_worldlore.py |
| `CE\worldbuilding\world.txt` | 1481 |  |
| `CE\worldbuilding\world_design.txt` | 2341 |  |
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
| `RenownWiki\edicts-ref.html` | 22 | Edicts — Renown |
| `RenownWiki\envoy-outcomes-ref.html` | 22 | Envoy Outcomes — Renown |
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
| `RenownWiki\rules-action-mechanics.html` | 43 | Action Mechanics — Renown |
| `RenownWiki\rules-armies.html` | 35 | Armies — Renown |
| `RenownWiki\rules-armor.html` | 24 | Armor — Renown |
| `RenownWiki\rules-bandits.html` | 99 | Bandits — Renown |
| `RenownWiki\rules-battles.html` | 66 | Battles — Renown |
| `RenownWiki\rules-core-principles.html` | 69 | Core Principles — Renown |
| `RenownWiki\rules-cunning-actions.html` | 23 | Cunning Actions — Renown |
| `RenownWiki\rules-diplomacy-actions.html` | 24 | Diplomacy Actions — Renown |
| `RenownWiki\rules-diplomacy-treaties.html` | 47 | Diplomacy &amp; Treaties — Renown |
| `RenownWiki\rules-domains-standings.html` | 30 | Domains &amp; Standings — Renown |
| `RenownWiki\rules-factions.html` | 23 | Heritages — Renown |
| `RenownWiki\rules-holdings-mastery-chains.html` | 40 | Holdings &amp; Mastery Chains — Renown |
| `RenownWiki\rules-holdings.html` | 24 | Holdings — Renown |
| `RenownWiki\rules-index.html` | 23 | Index — Renown |
| `RenownWiki\rules-industry-actions.html` | 27 | Industry Actions — Renown |
| `RenownWiki\rules-influence.html` | 25 | Influence — Renown |
| `RenownWiki\rules-infrastructure.html` | 33 | Infrastructure — Renown |
| `RenownWiki\rules-introduction.html` | 47 | Introduction — Renown |
| `RenownWiki\rules-melee-weapons.html` | 23 | Melee Weapons — Renown |
| `RenownWiki\rules-movement.html` | 28 | Movement — Renown |
| `RenownWiki\rules-piety-actions.html` | 25 | Piety Actions — Renown |
| `RenownWiki\rules-player-setup.html` | 30 | Player Setup — Renown |
| `RenownWiki\rules-prowess-actions.html` | 24 | Prowess Actions — Renown |
| `RenownWiki\rules-public-order.html` | 30 | Public Order — Renown |
| `RenownWiki\rules-ranged-weapons.html` | 23 | Ranged Weapons — Renown |
| `RenownWiki\rules-reading-these-rules.html` | 36 | Reading These Rules — Renown |
| `RenownWiki\rules-renown.html` | 24 | Renown — Renown |
| `RenownWiki\rules-resources.html` | 31 | Resources — Renown |
| `RenownWiki\rules-seasons.html` | 25 | Seasons — Renown |
| `RenownWiki\rules-settlements.html` | 32 | Settlements — Renown |
| `RenownWiki\rules-setup-order.html` | 33 | Setup Order — Renown |
| `RenownWiki\rules-shields.html` | 23 | Shields — Renown |
| `RenownWiki\rules-siege-warfare.html` | 58 | Siege Warfare — Renown |
| `RenownWiki\rules-table-setup.html` | 26 | Table Setup — Renown |
| `RenownWiki\rules-territory-terrain.html` | 26 | Territory &amp; Terrain — Renown |
| `RenownWiki\rules-the-turn.html` | 67 | The Turn — Renown |
| `RenownWiki\rules-trade-income.html` | 35 | Trade &amp; Income — Renown |
| `RenownWiki\rules-treasury-upkeep.html` | 50 | Treasury &amp; Upkeep — Renown |
| `RenownWiki\search.js` | 7 |  |
| `RenownWiki\seasons-ref.html` | 22 | Seasons — Renown |
| `RenownWiki\settlement_board.html` | — | generated HTML (4452 KB) |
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
| `RenownWiki\mapgen\renown-maps.html` | 4383 | Renown — Map Generator |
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
| `SIMPLE` | 7 | bool | True |
| `PHASE_REFORM` | 10 | bool | True |
| `VERSION` | 12 | str | '0.5.0.0' |
| `BLUNDER_THR` | 40 | int | 10 |
| `DICE_PROVENANCE` | 41 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `SACK_EXTORT_PER_TIER` | 44 | int | 4000 |
| `INTERCEPT_EXTORT_PER_CRAFT` | 45 | int | 100 |
| `WEALTH_EDICT_GOLD` | 46 | int | 50000 |
| `MUSTER_RANGE` | 47 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 48 | bool | False |
| `MARCH_MULTIPLIER` | 49 | int | 2 |
| `PO_MIN` | 50 | int | -10 |
| `PO_MAX` | 51 | int | 10 |
| `UPRISING_COOLDOWN` | 52 | int | 4 |
| `INITIATIVE_MIN` | 53 | int | 0 |
| `INITIATIVE_MAX` | 54 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 55 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 56 | bool | True |
| `INIT_FLOOR` | 57 | bool | False |
| `STANDING_THRESHOLDS` | 58 | dict | 4 |
| `STANDING_RANK` | 67 | dict | 4 |
| `STEADY` | 72 | str | 'Steady' |
| `UNWIELDY` | 73 | str | 'Unwieldy' |
| `TWO_H` | 74 | str | '2H' |
| `DEADLY` | 75 | str | 'Deadly' |
| `SHATTER_ARMOR` | 76 | str | 'Deadly' |
| `UNSTOPPABLE` | 77 | str | 'Unstoppable' |
| `CLEAVE` | 78 | str | 'Cleave' |
| `POISON` | 79 | str | 'Poison' |
| `NIMBLE` | 80 | str | 'Nimble' |
| `DRILLED` | 81 | str | 'Drilled' |
| `DESTROY_SHIELD` | 82 | str | 'Destroy Shield' |
| `BLUNDER` | 83 | str | 'Blunder' |
| `ONE_SHOT` | 84 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 85 | str | 'Second Volley' |
| `DEFLECT` | 86 | str | 'Deflect' |
| `IMMUNE_PANIC` | 87 | str | 'Immune Panic' |
| `UNBREAKABLE` | 88 | str | 'Unbreakable' |
| `PARRY` | 89 | str | 'Parry' |
| `RIPOSTE` | 90 | str | 'Riposte' |
| `NO_PARRY` | 91 | str | 'Awkward' |
| `UNBALANCED` | 92 | str | 'Unbalanced' |
| `CRUDE` | 94 | str | 'Unbalanced' |
| `RECOVER` | 95 | str | 'Recover' |
| `SERRATED` | 96 | str | 'Serrated' |
| `SERRATED_MOD` | 97 | int | 2 |
| `ENDURING` | 98 | str | 'Enduring' |
| `STRAIN` | 99 | str | 'Strained' |
| `MINUS_1_TBH` | 100 | str | 'Shielded' |
| `PONDEROUS` | 101 | str | 'Ponderous' |
| `GUSSETED` | 102 | str | 'Gusseted' |
| `PLANISHING` | 104 | str | 'Gusseted' |
| `SHIELD_WALL` | 105 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 106 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 107 | str | 'Advanced Ranger' |
| `RANGER` | 108 | str | 'Ranger' |
| `FIRST_CHARGE` | 109 | str | 'First Charge' |
| `CHARGE_TACTIC` | 110 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 111 | int | -1 |
| `FIRST_CHARGE_PARRY` | 112 | int | 1 |
| `WEDGE` | 113 | str | 'Cavalry Charge' |
| `HARDENED` | 115 | str | 'Hardened' |
| `FLUTED` | 117 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 118 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 121 | str | 'Ranged' |
| `BRACED` | 122 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 123 | dict | 1 |
| `FATIGUE_TOKEN` | 127 | str | 'Fatigue Token' |
| `CRUSADER` | 128 | str | 'Righteous Fervour' |
| `EXPOSED` | 131 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 132 | str | 'Cunning' |
| `IMMUNE` | 134 | str | 'Immune' |
| `immune` | 135 | function |  |
| `NEGATE` | 140 | str | 'Negate' |
| `negate` | 141 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 147 | str | 'Immune Destroy Shield' |
| `IMMUNE_UNWIELDY` | 148 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 149 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 151 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 153 | str | 'Negate Gusseted' |
| `NEGATE_TEMPERED` | 154 | str | 'Negate Gusseted' |
| `NEGATE_RIPOSTE` | 155 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 156 | str | 'Negate Shielded' |
| `HOOK` | 157 | str | 'Hook' |
| `HOOK_1` | 158 | str | 'Hook 1' |
| `HOOK_2` | 159 | str | 'Hook 2' |
| `HOOK_3` | 160 | str | 'Hook 3' |
| `PHALANX` | 161 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 162 | str | 'Immune Hook' |
| `SHIELDED_2` | 163 | str | 'Shielded 2' |
| `SHIELDED_3` | 164 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 165 | str | '-1 to Parry' |
| `HALFSWORD` | 166 | str | 'Halfsword' |
| `DUAL_WIELD` | 167 | str | 'Dual Wield' |
| `FLORENTINE` | 168 | str | 'Florentine' |
| `PIVOTAL` | 169 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 172 | int | 5 |
| `GLOSSARY` | 173 | dict | 203 |
| `MORALE_GLOSSARY` | 320 | dict | 4 |
| `ARMY_MAX_RETINUES` | 346 | int | 25 |
| `FRONT_LINE_MAX` | 347 | int | 10 |
| `RESERVE_MAX` | 348 | int | 5 |
| `MORALE_DICE_MAX` | 349 | int | 5 |
| `ENDURANCE_REGAIN` | 350 | int | 2 |
| `RETINUES` | 354 | dict | 5 |
| `WEAPONS` | 362 | dict | 23 |
| `WEAPON_2H_PROFILES` | 396 | dict | 2 |
| `CAVALRY_WEAPONS` | 397 | tuple | 2 |
| `RANGED_WEAPON` | 398 | list | 3 |
| `RANGED` | 399 | dict | 6 |
| `SHIELDS` | 409 | dict | 6 |
| `ARMORS` | 418 | dict | 6 |
| `TIERS` | 429 | list | 5 |
| `TIER_UNLOCK` | 430 | dict | 5 |
| `STANDING_EFFECTS` | 441 | dict | 4 |
| `TACTIC_PAIRS` | 466 | dict | 28 |
| `TACTIC_MATRIX` | 516 | dict | 49 |
| `TACTICS` | 518 | list | 7 |
| `TACTIC_NOTES` | 523 | dict | 6 |
| `BATTLE_NARRATION` | 536 | dict | 19 |
| `CULTURE_SELF_MADE` | 580 | str | 'Self-made' |
| `CULTURES` | 582 | dict | 15 |
| `NODES` | 750 | dict | 152 |
| `DEPRECATED_NODES` | 1827 | dict | 5 |
| `HOLDING_GROUPS` | 1837 | dict | 9 |
| `SCOPES` | 1854 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1855 | dict | 2 |
| `LINE_LABELS` | 1859 | dict | 32 |
| `lines_of` | 1894 | function |  |
| `REQ_KEY` | 1900 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1901 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1903 | list | 10 |
| `CHAIN_TERM` | 1905 | str | 'Mastery Chain' |
| `SHUTTER_TERM` | 1907 | str | 'Shuttered' |
| `UPKEEP_TERM` | 1911 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1912 | str | 'Supply' |
| `PURSUIT_TERM` | 1914 | tuple | 2 |
| `node_parents` | 1916 | function |  |
| `get_data` | 1924 | function |  |
| `MONUMENT_SUMMARY` | 1933 | dict | 27 |
| `MONUMENT_TRACK_OBJECTIVE` | 1965 | dict | 30 |
| `WONDER_SUMMARY` | 2000 | dict | 4 |
| `FACTIONS` | 2010 | dict | 58 |
| `DEPRECATED_FACTIONS` | 2751 | dict | 3 |
| `INFRASTRUCTURE` | 2762 | dict | 20 |
| `WONDERS` | 2888 | dict | 4 |
| `INFRA_TIERS` | 2889 | list | 5 |
| `SETTLEMENTS` | 2897 | dict | 5 |
| `PRESENCE_RANGE` | 2909 | int | 1 |
| `WARD_MODEL` | 2913 | str | 'range1' |
| `WARD_RULES` | 2914 | dict | 2 |
| `WARD_RULE` | 2922 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2924 | int | 0 |
| `ERAS` | 2928 | dict | 4 |
| `PO_BANDS` | 2948 | dict | 11 |
| `po_scale` | 2967 | function |  |
| `po_value` | 2974 | function |  |
| `po_effect` | 2979 | function |  |
| `PUBLIC_ORDER` | 2986 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2987 | dict | 4 |
| `PO_MODIFIERS` | 2993 | dict | 2 |
| `DOMAIN_BOARD` | 3010 | dict | 6 |
| `BANDIT_OPTIONS` | 3049 | dict | 6 |
| `SEASONS` | 3068 | dict | 4 |
| `TRADE_RULES` | 3077 | dict | 6 |
| `efficient_graph` | 3091 | function |  |
| `EFFICIENT_MULTI` | 3101 | dict | 144 |
| `EFFICIENT` | 3102 | dict | 144 |
| `BANDIT_CAMP_START` | 3110 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3111 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3113 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3114 | dict | 4 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3115 | dict | 4 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3119 | dict | 4 |
| `HARDCORE_WILD_OUTLAW` | 3122 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3135 | int | 1 |
| `BANDIT_ERA_STANDING` | 3136 | dict | 4 |
| `BANDITS` | 3137 | dict | 5 |
| `TIMERS` | 3147 | dict | 8 |
| `CHARTER_MIN_RANGE` | 3160 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 3161 | int | 2 |
| `HAMLET_RANGE` | 3162 | int | 2 |
| `OUTLAW_COUNTRY_START` | 3163 | int | 3 |
| `WILD_OUTLAW` | 3171 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3186 | bool | False |
| `WILD_ZONES_FILL` | 3187 | bool | False |
| `WILD_ZONES_FORMULA` | 3188 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3189 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3190 | str | ', at most 1' |
| `wild_outlaw_count` | 3191 | function |  |
| `BANDIT_CAMP_REACH` | 3198 | str | 'province' |
| `VASSAL_EXCHANGE_CAP` | 3201 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3202 | int | 3 |
| `BUILD_TIMERS` | 3206 | dict | 11 |
| `HOLDING_UPKEEP` | 3222 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3223 | int | 500 |
| `HOLDING_TIER_COST` | 3225 | dict | 4 |
| `HOLDING_BUILD_COST` | 3235 | dict | 4 |
| `INFRA_TIER_COST` | 3236 | dict | 5 |
| `holding_standing` | 3238 | function |  |
| `holding_cost` | 3244 | function |  |
| `holding_build_time` | 3251 | function |  |
| `holding_build_cost` | 3254 | function |  |
| `HOLDING_COST_TEXT` | 3261 | str | 'each Winter, 500 a Holding and 1000 a M |
| `HOLDING_BUILD_TEXT` | 3262 | str | 'by Standing: Untested 0, Rising 1, Esta |
| `TERRAIN` | 3266 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 3287 | dict | 6 |
| `TACTICAL_TERRAIN` | 3299 | dict | 7 |
| `TACTICAL_GLOBAL` | 3315 | list | 1 |
| `INFLUENCE_GAIN` | 3319 | dict | 8 |
| `HOLDING_KEYWORDS` | 3365 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3389 | dict | 4 |
| `CUNNING_EXTORT` | 3410 | int | 4000 |
| `CUNNING_EXTORT_ENDORSED` | 3411 | int | 6000 |
| `CUNNING_DOUBT` | 3412 | int | 1 |
| `ENVOY_OUTCOMES` | 3413 | dict | 5 |
| `ACTIONS` | 3442 | dict | 25 |
| `DEPRECATED_ACTIONS` | 3677 | dict | 2 |
| `TREATIES` | 3682 | dict | 5 |
| `ALLIANCE_MAX_MEMBERS` | 3691 | dict | 6 |
| `ALLIANCE_RULES` | 3693 | list | 4 |
| `EDICT_STREAK_TURNS` | 3707 | int | 5 |
| `DURESS_SOURCES` | 3710 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3712 | int | 50 |
| `EDICT_UNIQUE` | 3715 | bool | True |
| `EDICT_UNIQUE_RULE` | 3720 | str | "Sovereign Standing, Monument and Wonder |
| `IMPERIUM_REQUIREMENT` | 3728 | dict | 5 |
| `EDICTS` | 3735 | dict | 9 |
| `BANDIT_BEHAVIOR` | 3753 | dict | 9 |
| `PURSUIT_UPKEEP_BY_TYPE` | 3777 | dict | 3 |
| `UPKEEP_TRACKS` | 3785 | dict | 3 |
| `pursuit_upkeep` | 3792 | function |  |
| `ARMY_UPKEEP_NOTE` | 3803 | str | "Net Army Supply = the sum of each Army' |
| `COSTS` | 3807 | dict | 12 |
| `COUNCIL_DOMAIN` | 3831 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 3832 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 3837 | dict | 4 |
| `MUSTER_PHASE_ACTIONS` | 3843 | int | 1 |
| `VOTE_BY_DOMAIN` | 3846 | bool | True |
| `ENVOY_PHASE_SPRING` | 3850 | NoneType |  |
| `FORUM_DOMAIN` | 3851 | NoneType |  |
| `FORUM_ACTIONS` | 3852 | int | 1 |
| `PHASES` | 3853 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 3854 | str | 'Works' |
| `EMPIRE_START_TIERS` | 3858 | tuple | 2 |
| `STARTING_TREASURY` | 3859 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 3866 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 3867 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 3869 | bool | True |
| `SETUP_CAPITAL_PICKS` | 3870 | int | 1 |
| `SETUP_HAMLET_PICKS` | 3871 | int | 1 |
| `SETUP_HAMLET_STARTER` | 3872 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 3873 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 3874 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 3878 | int | 0 |
| `HAMLET_REPEATABLE` | 3880 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 3881 | str | 'Common Land' |
| `HAMLET_ONLY` | 3883 | tuple | 1 |
| `HAMLET_ONLY_TEXT` | 3884 | str | 'Manor House' |
| `AGES` | 3890 | dict | 5 |
| `AGE_YEAR_SEASON` | 3897 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 3900 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 3901 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 3902 | int | 4 |
| `BOARD_SIZES` | 3904 | dict | 3 |
| `SIEGE_CALCULUS` | 3910 | dict | 2 |
| `SIEGE_SOURCE_VALUES` | 3925 | dict | 2 |
| `PO_GLOSS_TERMS` | 3950 | list | 18 |
| `NAME_DISPLAY` | 3969 | dict | 101 |
| `TIER_DISPLAY` | 4016 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4022 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4029 | str | 'Authority' |
| `display_score` | 4039 | function |  |
| `ALIASES` | 4049 | dict | 104 |
| `display` | 4059 | function |  |
| `display_tags` | 4064 | function |  |
| `display_tier` | 4078 | function |  |
| `display_text` | 4100 | function |  |
| `TIMING_LABELS` | 4128 | dict | 7 |
| `LEADIN_RE` | 4138 | Pattern |  |
| `leadin_split` | 4141 | function |  |
| `leadin_wrap` | 4157 | function |  |
| `display_list` | 4162 | function |  |
| `display_md` | 4172 | function |  |
| `display_html` | 4179 | function |  |
| `display_obj` | 4191 | function |  |
| `undisplay` | 4204 | function |  |
| `verify_aliases` | 4213 | function |  |
| `BANDIT_FACES` | 4237 | int | 10 |
| `BANDIT_CUNNING_MIN` | 4238 | int | 10 |
| `die_table_ranges` | 4241 | function |  |
| `die_table_rows` | 4249 | function |  |
| `die_table_text` | 4257 | function |  |
| `die_table_lookup` | 4265 | function |  |
| `die_table_verify` | 4272 | function |  |
| `die_table_weights` | 4291 | function |  |
| `BANDIT_CUNNING_TABLE` | 4301 | dict | 4 |
| `bandit_cunning_ranges` | 4308 | function |  |
| `bandit_cunning_rows` | 4309 | function |  |
| `bandit_cunning_lookup` | 4310 | function |  |
| `bandit_cunning_text` | 4312 | function |  |
| `BANDIT_TACTIC_TABLE` | 4319 | dict | 6 |
| `BANDIT_TACTICS` | 4327 | list | 6 |
| `bandit_tactic_ranges` | 4329 | function |  |
| `bandit_tactic_rows` | 4330 | function |  |
| `bandit_tactic_lookup` | 4331 | function |  |
| `verify_bandit_tables` | 4334 | function |  |
| `RENOWN_MAX` | 4426 | int | 30 |
| `RENOWN_PER_TURN` | 4427 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 4428 | int | 1 |
| `DOMAIN_MAX` | 4433 | int | 21 |
| `AI_DOMAIN_POINTS` | 4440 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 4442 | list | 8 |
| `AI_FAITH_AVOID` | 4453 | list | 5 |
| `AI_STYLE` | 4476 | dict | 3 |
| `AI_ARCHETYPE` | 4502 | dict | 8 |
| `AI_PO_GOLD` | 4516 | int | 800 |
| `AI_MUSTER` | 4518 | dict | 3 |
| `AI_DIPLOMACY` | 4520 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 4533 | dict | 19 |
| `AI_TEMPERAMENT` | 4621 | dict | 15 |
| `FACTION_NAMES` | 4988 | dict | 58 |
| `FACTION_TERM` | 4996 | tuple | 2 |
| `faction_body` | 5002 | function |  |
| `GLOSSARY_CATEGORIES` | 5043 | list | 19 |
| `WIKI_NOLINK` | 5076 | list | 6 |
| `GLOSSARY_SEE` | 5085 | dict | 111 |
| `COND_UPKEEP_FACTOR` | 5131 | float | 0.5 |
| `holding_combat_tags` | 5148 | function |  |
| `holding_upkeep` | 5297 | function |  |
| `holding_domain` | 5310 | function |  |
| `HOLDING_SIM` | 5329 | dict | 152 |
| `AI_PROFILES` | 5341 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5366 | list | 3 |
| `ESCALATION` | 5371 | dict | 13 |
| `SEASONAL_ECONOMY` | 5449 | dict | 11 |

## 4. Build steps — `CE\build_all_CE.bat`

| Label | Line | Scripts | Echo |
|---|---|---|---|
| `:maps` | 272 | `build_mapapp.py` | --- Map generator app ---; skipped - build_mapapp.py not ported |
| `:cards` | 292 | `generate_cards.py` | --- Cards ---; skipped - generate_cards.py not ported |
| `:docs` | 307 | `md_to_docx.py`, `combat_sheet.py`, `spec_tree_sheet.py`, `playstyle_reference.py`, `pursuit_tiles.py`, `gen_layout.py`, `render_tree.py`, `svg_to_pdf.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `gen_layout_roots.py`, `gen_settlement_board.py`, `faq_export.py`, `host_sheet.py`, `table_aids.py`, `holding_tree_sheet.py`, `monument_tracks_sheet.py`, `track_cards.py` | --- Docs ---; Rules - with Holdings, Equipment, Factions, glossary, index...; Combat quick-reference sheet...; Specialization trees...; Playstyle reference...; Pursuit ward-tiles...; Pursuit tech tree |
| `:wiki` | 357 | `build_wiki.py` | --- Wiki ---; skipped - build_wiki.py not ported; skipped - wiki_markers.py not ported, build_wiki imports it; skipped - %RULES_MD% not found; Wiki build FAILED - skipping repo push.; Syncing into %WI |
| `:pushrepo` | 412 | `repo_map.py` | --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---; Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a; large file can't be committed without LFS. Install once, then re-run. |
| `:end` | 493 | — | Done (CHANNEL=%CHANNEL%). |
| `:board` | 503 | `build_board.py` | --- Board ---; skipped - build_board.py not ported; Board -^> %BOARD_OUT% |
| `:tactical` | 522 | `build_board.py` | --- Tactical board ---; skipped - build_board.py not ported; Tactical board -^> %TAC_OUT% |
| `:lore` | 544 | `gen_cultures.py`, `gen_intro.py`, `gen_draft.py`, `gen_pdf.py`, `gen_book_json.py` | --- Lore (world documents from renown_worldlore.py) ---; skipped - %DIR_LORE%\gen_cultures.py not ported; Lore -^> %LORE_OUT% |

## 5. Rules markers — `CE\RULES_push_simple.md`

- **{{TABLE}}** (32): `edicts`, `eras`, `timers`, `seasons`, `ages`, `domain_board`, `net_influence`, `envoy_outcomes`, `influence_gain`, `treaties`, `settlements`, `holding_costs`, `infra_tiers`, `infrastructure`, `build_timers`, `public_order`, `po_modifiers`, `trade_rules`, `terrain`, `retinues`, `tactic_matrix`, `siege_calculus`, `bandits_by_era`, `bandit_cunning`, `bandit_armaments_hardcore`, `bandit_tactics`, `holdings`, `weapons`, `ranged`, `shields`, `armor`, `factions`
- **{{GLOSSARY}}** (18): `Reading the Rules`, `Turn & Phases`, `Domains & Scoring`, `Envoys & Voting`, `Actions`, `Treaties`, `Settlements & Holdings`, `Public Order`, `Treasury & Trade`, `Map & Range`, `Army States`, `Battle Structure`, `Equipment Keywords`, `Loadout Unlocks`, `War`, `World`, `Holding Keywords`, `Equipment Tiers`
- **{{ACTIONS}}** (5): `Diplomacy`, `Prowess`, `Cunning`, `Piety`, `Industry`
- **{{LIST}}** (1): `ALLIANCE_RULES`
- **{{TERM}}** (12): `Domain Point`, `Standing Rank`, `Pursuit`, `Mastery Chain`, `Supply`, `Craft`, `Speed X`, `Presence`, `Garrison`, `Blocked`, `Seize the Initiative`, `Outlaw Country`
- **{{IDX}}** (32): `Era`, `Empire Phase`, `Diplomacy Phase`, `Muster Phase`, `Works Phase`, `Envoy Phase`, `Council Phase`, `Rest Phase`, `Intrigue Phase`, `Tally Phase`, `Season`, `Age`, `Standing Rank`, `Max Influence`, `Settlement`, `Hamlet`, `Infrastructure`, `Primitive`, `Developed`, `Sophisticated`, `Prodigious`, `Wondrous`, `Wonder`, `Treasury`, `Revenue`, `Trade Agreement`, `Army`, `Garrison`, `Lay Siege`, `Capture`, `Sack`, `Bandit Camp`
- **{{VAL}}** (96): `AGE_YEAR_SEASON`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAP_THR`, `CHAIN_TERM`, `COUNCIL_DOMAIN`, `DOMAIN_BOARD.innate_influence_own_envoys.Untested`, `DOMAIN_POINTS_PER_TURN`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ERAS.Ascension.rank`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Eminence.rank`, `ERAS.Founding.diplomacy_agreements`, `ERAS.Founding.rank`, `ERAS.Founding.renown`, `ERAS.Zenith.rank`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDING_BUILD_TEXT`, `INFRASTRUCTURE.Cathedral.empire_bonus`, `INFRASTRUCTURE.Library.requirement`, `INFRASTRUCTURE.Magistrate's Hall.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PO_MAX`, `PO_MIN`, `RENOWN_PER_TURN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Sergeant.to_hit`, `ROUT_THR`, `SACK_EXTORT_PER_TIER`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.holding_upkeep.Holding`, `SEASONAL_ECONOMY.holding_upkeep.Monument`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENTS.Metropolis.reach`, `SETTLEMENTS.Village.reach`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SHUTTER_TERM`, `SIEGE_CALCULUS.Lay Siege.floor`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `STARTING_TURN_PHASE_OPENER`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `UPRISING_COOLDOWN`, `VASSAL_EXCHANGE_CAP`, `VASSAL_INFLUENCE_TAKE`, `WARD_RULE`, `WEALTH_EDICT_GOLD`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`
- **docx_tables.REGISTRY** (35): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

Headings:

| Line | Heading |
|---|---|
| 1 | # Renown |
| 6 | # Introduction |
| 10 | ### Game Synopsis |
| 30 | ### How to Win (Edicts) |
| 40 | ### Game Structure |
| 46 | # Core Rules |
| 48 | ## Reading These Rules |
| 65 | ## Core Principles |
| 101 | ## Resources |
| 111 | ## The Turn |
| 125 | ### Timers |
| 133 | ### Empire Phase |
| 146 | ### Muster Phase |
| 154 | ### Envoy Phase |
| 165 | ### Diplomacy Phase |
| 170 | ### Rest Phase |
| 181 | # Seasons |
| 189 | # Setup |
| 191 | ## Table Setup |
| 196 | ## Setup Order |
| 205 | ### Ages |
| 211 | ## Player Setup |
| 220 | # Domains & Standings |
| 222 | ### Domain Standings |
| 228 | ### Standing Rank |
| 232 | ### Domain Identities & Traits |
| 238 | # Actions & Voting |
| 240 | ## Action Mechanics |
| 242 | ### Sending an Envoy |
| 246 | ### Resolving an Envoy |
| 262 | ### Envoy Resolution Table |
| 278 | ## Influence |
| 286 | ## Diplomacy Actions |
| 295 | ## Prowess Actions |
| 301 | ## Cunning Actions |
| 305 | ## Piety Actions |
| 309 | ### Rule: Wavering Devotion |
| 313 | ## Industry Actions |
| 317 | ### Rule: Ulterior Motive |
| 325 | # Diplomacy & Treaties |
| 327 | ### Treaties & Alliances |
| 335 | ### Vassalization |
| 357 | # Empire Building |
| 359 | ## Settlements |
| 365 | ### Settlement Wards |
| 369 | ### Chartering Settlements |
| 373 | ### Settlement Reach |
| 377 | ### Hamlets |
| 381 | ## Holdings & Mastery Chains |
| 396 | ### Scope |
| 406 | ## Infrastructure |
| 430 | # Economy |
| 432 | ## Public Order |
| 444 | ### Innate Public Order Modifiers |
| 450 | ## Treasury & Upkeep |
| 475 | ### Insolvency & Bankruptcy |
| 490 | ## Trade & Income |
| 492 | ### Who Can Trade |
| 504 | ### Income Types |
| 512 | # Map & Movement |
| 514 | ## Territory & Terrain |
| 524 | ## Movement |
| 530 | ### Rule: Commanding Presence |
| 538 | # Armies |
| 540 | ### Armies Overview |
| 546 | ### Garrisons |
| 550 | ### Mustering |
| 560 | ### Blocked Armies |
| 566 | # Battles & Sieges |
| 568 | ## Battles |
| 572 | ### Beginning a Battle |
| 578 | ### The Skirmish Steps |
| 596 | ### Ending a Battle |
| 603 | ### Tactic Matrix |
| 613 | ## Siege Warfare |
| 618 | ### Siege Timer |
| 624 | ### Beginning a Siege |
| 634 | ### Resolving a Siege |
| 648 | # Bandits |
| 650 | ### Outlaw Country |
| 674 | ### Growing Bandit Camps |
| 680 | ### Bandit Rules |
| 694 | ### Bandit Army Behavior |
| 708 | ### Hardcore |
| 729 | ### Bandit Options |
| 740 | ### Attacking a Bandit Camp |
| 750 | # Holdings |
| 758 | # Equipment |
| 760 | ## Melee Weapons |
| 764 | ## Ranged Weapons |
| 768 | ## Shields |
| 772 | ## Armor |
| 778 | # Factions |
| 782 | # Index |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (73): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `domainBoard`, `publicOrder`, `domainBoardFx`, `poByEra`, `wikiBase`, `wikiHome`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `scoreTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `sprites`, `efx`, `kwRules`

Python: `load`:27, `strip_md`:34, `has_cond`:79, `to_int`:82, `classify`:85, `_iv`:162, `envoy_fx`:163, `combine_parts`:287, `combine_effects`:328, `rules_payload`:332, `tree_payload`:391, `parse_effects`:425, `parse_mreq`:443, `classify_req_token`:451, `build`:460, `font_faces`:565, `_pursuit_term_template`:590, `render_html`:598, `_style_js`:606, `place_names_payload`:617, `sprite_payload`:638, `find_mapgen`:661, `_board_template`:676, `check_rules`:690, `_val`:818, `council_heading`:827, `rules_section`:831, `phase_steps`:850, `battle_data`:867, `bandit_loadouts`:889, `effects_report`:943, `_esc_find_csv`:974, `esc_payload`:987, `main`:1070

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:349, REALM: the play surface :15_realm.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1,  :40_realm_data.js:283, Inspect tool :60_map.js:336, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:78, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:173, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, UNDO / REDO :90_app.js:1, ACTIVITY LOG :90_app.js:43, GAME: save · load · new :90_app.js:102, HOVER KEYWORDS :90_app.js:153

JS functions (1580, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:21 dispScore:00_core.js:24 presR:00_core.js:42 presRof:00_core.js:44 POB:00_core.js:47 poNum:00_core.js:48 efxOf:00_core.js:61 hitOf:00_core.js:62 facHit:00_core.js:63 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:34 lockOn:10_table.js:41 claimOf:10_table.js:42 mine:10_table.js:43 myClaimP:10_table.js:44 canEdit:10_table.js:45 boardEndOn:10_table.js:47 TB:10_table.js:48 seatFloor:10_table.js:50 tSeats:10_table.js:51 tTimer:10_table.js:52 tTurn:10_table.js:53 tBegun:10_table.js:54 tPhase:10_table.js:55 PT:10_table.js:57 tCur:10_table.js:58 tCurW:10_table.js:59 sameP:10_table.js:60 meP:10_table.js:61 canAct:10_table.js:62 seatMap:10_table.js:65 seated:10_table.js:69 isSpring:10_table.js:70 seasonPh:10_table.js:74 councilActNow:10_table.js:75 councilDomNow:10_table.js:76 councilOff:10_table.js:77 hostP:10_table.js:78 voteOrd:10_table.js:83 tOrder:10_table.js:85 canHost:10_table.js:86 seatsLocked:10_table.js:88 tStand:10_table.js:91 eraRec:10_table.js:92 diploInf:10_table.js:93 diploCap:10_table.js:94 eraActions:10_table.js:95 envActions:10_table.js:99 envSlots:10_table.js:100 endorsedBonus:10_table.js:106 slotLabel:10_table.js:110 slotOpen:10_table.js:111 withSlots:10_table.js:112 boardFx:10_table.js:115 fxOf:10_table.js:128 inProvinceOf:10_table.js:130 provFx:10_table.js:132 supCut:10_table.js:134 scopeOk:10_table.js:136 sgn:10_table.js:137 fxLabel:10_table.js:138 atWarPair:10_table.js:157 opposeBlock:10_table.js:158 domAsFx:10_table.js:165 innateParts:10_table.js:166 modSum:10_table.js:172 innateInf:10_table.js:174 voteCap:10_table.js:175 inflPool:10_table.js:178 personalEnvoys:10_table.js:179 councilEnvoys:10_table.js:180 tOutcome:10_table.js:181 outText:10_table.js:183 tPlan:10_table.js:186 missionWhy:10_table.js:204 domStarted:10_table.js:207 whisperEligibleEnvoys:10_table.js:208 tSim:10_table.js:211 performEval:10_table.js:305 comboEval:10_table.js:311 failPassFx:10_table.js:323 condFailFx:10_table.js:324 inviteHolders:10_table.js:329 inviteOf:10_table.js:335 actionsOf:10_table.js:336 actReqFlag:10_table.js:338 actInfoHTML:10_table.js:342 buildCostOf:10_table.js:356 minBuildCost:10_table.js:363 actCost:10_table.js:365 domCost:10_table.js:369 addFaith:10_table.js:370 alliedP:10_table.js:371 allyGroup:10_table.js:372 topPair:10_table.js:373 actDoubt:10_table.js:376 followMove:10_table.js:382 musterOpts:10_table.js:459 runMuster:10_table.js:469 costTag:10_table.js:488 buildOpts:10_table.js:490 buildPlaces:10_table.js:499 buildTarget:10_table.js:504 runBuild:10_table.js:507 improveOpts:10_table.js:512 expandOpts:10_table.js:518 runExpand:10_table.js:522 runImprove:10_table.js:526 runSettle:10_table.js:533 industryOpen:10_table.js:539 expediteWhy:10_table.js:544 repairOpts:10_table.js:546 runRepair:10_table.js:549 settName:10_table.js:555 warOnFac:10_table.js:558 warOn:10_table.js:562 grandVizier:10_table.js:566 tributeShieldOf:10_table.js:570 tributeShielded:10_table.js:571 pfSpec:10_table.js:573 pfHardFlags:10_table.js:574 pfTargets:10_table.js:590 pfSubs:10_table.js:603 pfSubLabel:10_table.js:604 evTxt:10_table.js:606 insteadFx:10_table.js:611 actDom:10_table.js:612 pfActs:10_table.js:613 pfInsteadSrc:10_table.js:615 pfForm:10_table.js:616 boardCounts:10_table.js:651 pendingOf:10_table.js:653 apLines:10_table.js:655 resolveEnvoy:10_table.js:658 campTgt:10_table.js:727 campExtort:10_table.js:728 autoRes:10_table.js:729 tApply:10_table.js:730 recAct:10_table.js:742 actTgtName:10_table.js:744 allActs:10_table.js:745 actsAt:10_table.js:750 actLine:10_table.js:751 realmActsHTML:10_table.js:752 tNext:10_table.js:759 tSetPhase:10_table.js:760 tRestartPhase:10_table.js:763 tAdd30:10_table.js:768 dpGained:10_table.js:772 dpRoom:10_table.js:775 grantDP:10_table.js:777 restOpen:10_table.js:781 dpOwed:10_table.js:783 tEndTurn:10_table.js:784 setSeats:10_table.js:805 tAutoSeat:10_table.js:810 tSig:10_table.js:816 tName:10_table.js:819 tVoteTxt:10_table.js:820 envBadges:10_table.js:821 innateTxt:10_table.js:827 tOutCls:10_table.js:829 tPerformHtml:10_table.js:830 summaryLines:10_table.js:852 chronOn:10_table.js:869 chron:10_table.js:870 chronSnap:10_table.js:873 chronTick:10_table.js:880 chronDate:10_table.js:890 empireChecklistHTML:10_table.js:891 treeSave:10_table.js:902 mapRaws:10_table.js:913 refRawAvail:10_table.js:916 refCulture:10_table.js:922 refAvail:10_table.js:923 treeHTML:10_table.js:926 infraTreeHTML:10_table.js:1005 rulebookHTML:10_table.js:1036 linkifyRules:10_table.js:1039 renderReference:10_table.js:1043 tCountdown:10_table.js:1058 applyTheme:10_table.js:1074 applySkin:10_table.js:1086 doFire:15_realm.js:8 patch:15_realm.js:12 rlCommit:15_realm.js:13 pOf:15_realm.js:14 standingPhaseActions:15_realm.js:15 holdingEpActions:15_realm.js:20 eurekaKey:15_realm.js:25 eurekaCut:15_realm.js:26 eurekaOn:15_realm.js:27 eurekaAction:15_realm.js:28 buildTimersOf:15_realm.js:30 cutBuildTimer:15_realm.js:36 activeCipherTimers:15_realm.js:41 cipherTimerResolve:15_realm.js:47 empWin:15_realm.js:53 empireHoldingHTML:15_realm.js:54 whisperGateHTML:15_realm.js:87 forgeRetryHTML:15_realm.js:91 courierDeferHTML:15_realm.js:95 rlOpen:15_realm.js:160 rlToggle:15_realm.js:161 renderTable:15_realm.js:166 seasonPlateHTML:15_realm.js:187 seasonDock:15_realm.js:191 seasonHerald:15_realm.js:200 renderRealmMap:15_realm.js:206 domCells:15_realm.js:218 realmTableHTML:15_realm.js:224 spectating:15_realm.js:265 miniCardHTML:15_realm.js:277 phaseCardHTML:15_realm.js:287 empireSummaryHTML:15_realm.js:342 dockCard:15_realm.js:358 dockHTML:15_realm.js:359 envoyQueueHTML:15_realm.js:433 inflPaneHTML:15_realm.js:455 inflCardHTML:15_realm.js:467 declInviteHTML:15_realm.js:487 drawersHTML:15_realm.js:526 turnLogItems:15_realm.js:538 turnLogHTML:15_realm.js:558 realmTimersBrief:15_realm.js:567 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 resolveOpen:16_tally.js:13 intrigueKinds:16_tally.js:15 intrigueSilenced:16_tally.js:24 whisperPending:16_tally.js:25 intrigueRun:16_tally.js:27 tallyRun:16_tally.js:38 envLabel:16_tally.js:61 tsId:16_tally.js:62 tRow:16_tally.js:63 envSel:16_tally.js:64 amtSel:16_tally.js:65 intrigueHTML:16_tally.js:66 tallyHTML:16_tally.js:94 inTurn:16_tally.js:109 selVal:16_tally.js:110 tallyTurn:16_tally.js:125 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsCap:17_diplo_step.js:11 dsWho:17_diplo_step.js:12 dsAgreed:17_diplo_step.js:13 dsUsed:17_diplo_step.js:14 dsPartner:17_diplo_step.js:15 dsDone:17_diplo_step.js:16 dsAllDone:17_diplo_step.js:17 dsTypes:17_diplo_step.js:19 dsFlag:17_diplo_step.js:23 dsSnap:17_diplo_step.js:25 dsRestore:17_diplo_step.js:28 dsCourt:17_diplo_step.js:32 dsCourtRefund:17_diplo_step.js:35 dsEmb:17_diplo_step.js:38 dsFailable:17_diplo_step.js:39 dsEmbDue:17_diplo_step.js:41 dsFail:17_diplo_step.js:42 applyTreaty:17_diplo_step.js:46 dsEnds:17_diplo_step.js:54 dsWarTargets:17_diplo_step.js:59 dsWar:17_diplo_step.js:61 dsClose:17_diplo_step.js:65 dsLog:17_diplo_step.js:66 dsOffer:17_diplo_step.js:67 dsAccept:17_diplo_step.js:69 dsEnd:17_diplo_step.js:77 dsEmbHTML:17_diplo_step.js:84 diploStepHTML:17_diplo_step.js:90 aiDiploStep:17_diplo_step.js:130 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:44 dedupeIds:20_state.js:70 activeBoard:20_state.js:72 reindex:20_state.js:73 pActive:20_state.js:86 dmgMark:20_state.js:88 dmgSrc:20_state.js:89 dmgSrcOf:20_state.js:90 chainOK:20_state.js:92 ignHas:20_state.js:96 flagState:20_state.js:97 ignBtn:20_state.js:102 ignNote:20_state.js:105 unlockStatus:20_state.js:111 nameHit:20_state.js:122 missTxt:20_state.js:123 recomputePC:20_state.js:125 buildTimerMod:20_state.js:130 timerMod:20_state.js:131 withBuildMod:20_state.js:135 pursuitBaseTime:20_state.js:136 infraBaseTime:20_state.js:137 repairTime:20_state.js:139 pursuitBuildTime:20_state.js:140 infraBuildTime:20_state.js:141 buildNote:20_state.js:142 settBaseTime:20_state.js:143 settBuildTime:20_state.js:144 itm:20_state.js:145 infraOn:20_state.js:146 shutToggle:20_state.js:149 shutUpkeep:20_state.js:153 checkinAct:20_state.js:159 gameStarted:20_state.js:160 glogTurn:20_state.js:164 glogSea:20_state.js:165 glogPush:20_state.js:166 glogSync:20_state.js:170 insolvent:20_state.js:173 tGold:20_state.js:175 boardOwnerName:20_state.js:180 empTimers:20_state.js:184 empEconomy:20_state.js:185 empEdicts:20_state.js:192 empPO:20_state.js:193 immuneStrainIn:20_state.js:207 siegeStrains:20_state.js:211 endMax:20_state.js:213 capEnd:20_state.js:214 effStrained:20_state.js:215 empArmies:20_state.js:216 endRow:20_state.js:223 boardEndTurn:20_state.js:226 stepRealmTimer:20_state.js:230 siegeFatigue:20_state.js:232 tickRealm:20_state.js:236 expireBlocks:20_state.js:240 expireBlocksTimed:20_state.js:241 restArmies:20_state.js:245 unstrainLifted:20_state.js:247 empirePhase:20_state.js:248 tickTimers:20_state.js:279 facTypeBonus:20_state.js:288 pursuitUpkeep:20_state.js:291 withBoard:20_state.js:294 setOnline:20_state.js:310 clone:20_state.js:320 jeq:20_state.js:321 isObj:20_state.js:322 merge3:20_state.js:324 splitD:20_state.js:333 joinD:20_state.js:339 save:20_state.js:365 saveIfDirty:20_state.js:373 editing:20_state.js:408 cvar:20_state.js:428 fmt:20_state.js:429 cap:20_state.js:430 settUnbuilt:20_state.js:434 unbuiltMeta:20_state.js:435 settMeta:20_state.js:436 pinSettCell:20_state.js:437 settExpand:20_state.js:438 settFinish:20_state.js:439 settTier:20_state.js:442 occupants:20_state.js:443 hamletOK:20_state.js:444 hamletRoot:20_state.js:447 hamletFits:20_state.js:450 effList:20_state.js:459 effLabel:20_state.js:464 exemptionsOf:20_state.js:465 wardExemptions:20_state.js:474 isFreeRider:20_state.js:475 wardUse:20_state.js:476 needsChain:20_state.js:486 canPlace:20_state.js:489 hamletRepeat:20_state.js:510 setupHamletOK:20_state.js:513 setupHamletOpts:20_state.js:514 setupRawOK:20_state.js:516 setupHoldFlags:20_state.js:517 capitalSett:20_state.js:531 setCapital:20_state.js:532 isCityPlus:20_state.js:534 dbActive:20_state.js:535 standingKey:20_state.js:541 armStanding:20_state.js:542 capBonus:20_state.js:547 eraCapBase:20_state.js:548 eraCap:20_state.js:549 capSrc:20_state.js:550 cityCount:20_state.js:551 eraAllows:20_state.js:553 rslug:20_state.js:561 boardFlags:20_state.js:562 onBoard:20_state.js:599 scopeOf:20_state.js:601 realmHolder:20_state.js:602 wonderRacing:20_state.js:604 wonderBuilding:20_state.js:606 wonderStart:20_state.js:607 wonderRace:20_state.js:610 scopeBlock:20_state.js:620 nextTier:20_state.js:625 autoFill:20_state.js:627 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:188 tip:30_empire.js:190 itemRow:30_empire.js:191 flash:30_empire.js:201 addInfraByName:30_empire.js:203 placeHolding:30_empire.js:210 addItem:30_empire.js:231 removeInstance:30_empire.js:242 addPursuitByName:30_empire.js:243 moveInstance:30_empire.js:244 infraReqToks:30_empire.js:260 infraTokStatus:30_empire.js:266 infraReqStatus:30_empire.js:280 infraValid:30_empire.js:285 infraActive:30_empire.js:292 infraReqLinesHTML:30_empire.js:293 masteryInfraToks:30_empire.js:297 masteryInfraHTML:30_empire.js:298 annotReqTok:30_empire.js:305 optionMet:30_empire.js:310 reqStatus:30_empire.js:318 instStatus:30_empire.js:325 chainLine:30_empire.js:332 simpleReq:30_empire.js:341 simpleReqHTML:30_empire.js:353 computeEarned:30_empire.js:361 atomEl:30_empire.js:379 FX_CHIP_TEST:30_empire.js:392 fxParts:30_empire.js:393 effectView:30_empire.js:395 atomsBlock:30_empire.js:406 render:30_empire.js:419 renderTopBar:30_empire.js:480 toggleEmpty:30_empire.js:528 sfxNorm:30_empire.js:537 sfxLabel:30_empire.js:538 settFx:30_empire.js:547 settFxPanel:30_empire.js:570 renderPursuitBoard:30_empire.js:577 wardPiles:30_empire.js:689 wardGrid:30_empire.js:701 unitFor:30_empire.js:728 tryMove:30_empire.js:733 scrollHost:30_empire.js:767 dropTargetAt:30_empire.js:768 clearDropHL:30_empire.js:776 armDrag:30_empire.js:777 beginDrag:30_empire.js:794 dragMove:30_empire.js:808 dragEnd:30_empire.js:820 herPicker:30_empire.js:829 factionFree:30_empire.js:843 setFaction:30_empire.js:847 facGearFlags:30_empire.js:856 armyTokHolder:30_empire.js:863 armyTokNamed:30_empire.js:864 factionFlags:30_empire.js:865 cultureFactions:30_empire.js:883 facOffered:30_empire.js:891 facPicker:30_empire.js:893 culSelectHTML:30_empire.js:911 domStripe:30_empire.js:917 cultureOf:30_empire.js:919 holdDom:30_empire.js:920 cultureSet:30_empire.js:924 cultureKeep:30_empire.js:929 cultureInfra:30_empire.js:932 derivedCulture:30_empire.js:937 nameCulture:30_empire.js:939 usedSettNames:30_empire.js:941 genPlaceName:30_empire.js:942 nameSett:30_empire.js:948 nameAllSetts:30_empire.js:950 renderFaction:30_empire.js:951 dukeCtl:30_empire.js:961 timerCtl:30_empire.js:962 placementSelect:30_empire.js:968 contribAcc:30_empire.js:983 contribChips:30_empire.js:986 accChips:30_empire.js:987 pursuitDetail:30_empire.js:995 quickChip:30_empire.js:1019 buildsIntoRow:30_empire.js:1023 nextLinksHTML:30_empire.js:1025 pursuitTable:30_empire.js:1033 pursuitCard:30_empire.js:1060 renderInfraSection:30_empire.js:1153 infraStacks:30_empire.js:1209 infraSummaryEl:30_empire.js:1218 armyUnlocks:30_empire.js:1230 unlockedShieldTiers:30_empire.js:1263 tierOK:30_empire.js:1267 gloss:30_empire.js:1268 glossLookup:30_empire.js:1277 openModal:30_empire.js:1287 closeModal:30_empire.js:1291 dispTags:30_empire.js:1293 kwChipHTML:30_empire.js:1296 esc:30_empire.js:1297 inspectKeyword:30_empire.js:1298 inspectItem:30_empire.js:1320 itemBodyHtml:30_empire.js:1329 optionList:30_empire.js:1347 secondaryOptions:30_empire.js:1364 secondaryValue:30_empire.js:1373 setSecondary:30_empire.js:1374 secondaryField:30_empire.js:1375 loadoutFields:30_empire.js:1384 canDualWield:30_empire.js:1404 weaponForbids:30_empire.js:1406 fixWeaponNotes:30_empire.js:1408 renderArmy:30_empire.js:1411 armyCard:30_empire.js:1444 reqMet:30_empire.js:1539 lanceOnlyOK:30_empire.js:1543 weaponUnlockMet:30_empire.js:1544 moraleBase:30_empire.js:1546 importRules:30_empire.js:1549 armyKitToks:30_empire.js:1556 armyImportSupply:30_empire.js:1564 armyUpkeep:30_empire.js:1568 armySupplyGross:30_empire.js:1570 musterSupply:30_empire.js:1574 raiseCost:30_empire.js:1576 retinueSwapCharge:30_empire.js:1577 moraleCap:30_empire.js:1580 moraleStanding:30_empire.js:1583 moralePO:30_empire.js:1586 effMorale:30_empire.js:1588 isRouted:30_empire.js:1589 armyVals:30_empire.js:1592 armyStats:30_empire.js:1600 noUpkeepTiers:30_empire.js:1627 holdsActive:30_empire.js:1629 playersWithout:30_empire.js:1631 winterHoldUp:30_empire.js:1635 winterInfraUp:30_empire.js:1636 winterSupply:30_empire.js:1637 calcMetrics:30_empire.js:1638 computeTotals:30_empire.js:1705 poTaxMod:30_empire.js:1736 taxDouble:30_empire.js:1741 winterTax:30_empire.js:1742 occupyTaxOnly:30_empire.js:1751 settInside:30_empire.js:1752 settTax:30_empire.js:1753 tradeIncome:30_empire.js:1756 tradeRaw:30_empire.js:1768 goldBreak:30_empire.js:1782 treasLive:30_empire.js:1801 fmtK:30_empire.js:1803 renderGlog:30_empire.js:1805 goldBreakHTML:30_empire.js:1812 goldBreakTxt:30_empire.js:1816 seasonNet:30_empire.js:1817 seasonEcon:30_empire.js:1821 seasonBase:30_empire.js:1825 yearBase:30_empire.js:1828 seasonStart:30_empire.js:1830 seaFx:30_empire.js:1833 husbandryGoldFor:30_empire.js:1836 SEASON_DBL_TIER:30_empire.js:1840 tierGoldFor:30_empire.js:1842 seasonDblGold:30_empire.js:1846 SEASON_DBL_TYPE:30_empire.js:1847 boardMetrics:30_empire.js:1848 poCurKey:30_empire.js:1856 poBandName:30_empire.js:1857 poActiveKeys:30_empire.js:1859 poActiveEffects:30_empire.js:1861 poImmune:30_empire.js:1868 poDoubled:30_empire.js:1869 renderPO:30_empire.js:1871 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:60 planSteps:35_plan.js:62 planSort:35_plan.js:63 planAdd:35_plan.js:66 planPanel:35_plan.js:69 planPickHTML:35_plan.js:97 planMarks:35_plan.js:98 planCls:35_plan.js:99 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:49 influenceTotal:40_realm_data.js:54 poModRows:40_realm_data.js:58 totTipSimple:40_realm_data.js:89 totTip:40_realm_data.js:92 epSources:40_realm_data.js:103 topSuz:40_realm_data.js:116 royalMarriage:40_realm_data.js:119 sameAlliance:40_realm_data.js:124 poFloor:40_realm_data.js:127 applyPOFloor:40_realm_data.js:128 epRows:40_realm_data.js:129 poModTotal:40_realm_data.js:142 dpButtons:40_realm_data.js:143 renderDP:40_realm_data.js:146 dpSpend:40_realm_data.js:149 renderMiniStand:40_realm_data.js:156 renderInfluence:40_realm_data.js:170 renderPOMods:40_realm_data.js:174 siegeState:40_realm_data.js:186 siegeCalc:40_realm_data.js:187 siegeHTML:40_realm_data.js:205 realmTimers:40_realm_data.js:220 timerAddHTML:40_realm_data.js:221 boardTimerRows:40_realm_data.js:225 siegeResolveHTML:40_realm_data.js:231 activeTimersHTML:40_realm_data.js:239 seasonsHTML:40_realm_data.js:245 costsHTML:40_realm_data.js:248 wireDashExtras:40_realm_data.js:251 renderDash:40_realm_data.js:279 domBand:40_realm_data.js:282 mods:40_realm_data.js:285 diplo:40_realm_data.js:290 pk:40_realm_data.js:291 isVassal:40_realm_data.js:293 vassalsOf:40_realm_data.js:294 effPair:40_realm_data.js:295 pairOf:40_realm_data.js:298 pname:40_realm_data.js:299 allianceLabel:40_realm_data.js:300 pboard:40_realm_data.js:301 hasRoad:40_realm_data.js:303 eraRank:40_realm_data.js:306 allianceEra:40_realm_data.js:307 allianceMax:40_realm_data.js:311 allianceMembers:40_realm_data.js:312 allianceRoom:40_realm_data.js:314 allianceOK:40_realm_data.js:316 pairFlags:40_realm_data.js:317 dStatus:40_realm_data.js:325 diploHTML:40_realm_data.js:329 wireDiplo:40_realm_data.js:388 newSide:50_battle.js:7 battle:50_battle.js:8 bq:50_battle.js:10 bqAdd:50_battle.js:11 bqSideName:50_battle.js:12 bqLoad:50_battle.js:15 sideHex:50_battle.js:18 bqStart:50_battle.js:22 hardcore:50_battle.js:26 banLO:50_battle.js:27 banEquip:50_battle.js:28 banWild:50_battle.js:29 banOpt:50_battle.js:31 banArmyAt:50_battle.js:32 banditArmy:50_battle.js:33 campStartGold:50_battle.js:39 banditEra:50_battle.js:40 armBandits:50_battle.js:41 sideArmy:50_battle.js:48 blog:50_battle.js:53 d10:50_battle.js:54 seizeForced:50_battle.js:55 facCombat:50_battle.js:58 apMod:50_battle.js:73 sideUnlocks:50_battle.js:77 sideUnlocks0:50_battle.js:79 sideDomains:50_battle.js:84 standingFxOf:50_battle.js:85 hasArmyTok:50_battle.js:90 g2h:50_battle.js:92 g2hPair:50_battle.js:94 r2n:50_battle.js:96 eqWName:50_battle.js:97 eqOptions:50_battle.js:98 eqCode:50_battle.js:112 eqNow:50_battle.js:115 dualOn:50_battle.js:119 eqWeapon:50_battle.js:120 tacAllowedW:50_battle.js:132 tacAllowedW0:50_battle.js:138 tacAllowedT:50_battle.js:144 tacAllowed:50_battle.js:147 fbFirstOK:50_battle.js:151 tacTooEarly:50_battle.js:152 tacOK:50_battle.js:153 tacWhyNot:50_battle.js:154 randomTacticPool:50_battle.js:155 rngShield:50_battle.js:159 sideCalc:50_battle.js:161 pickKey:50_battle.js:355 viewerSide:50_battle.js:356 banditRollTactic:50_battle.js:375 sideSwaps:50_battle.js:379 mdLite:50_battle.js:394 fmtModLong:50_battle.js:396 fmtMod:50_battle.js:399 dieRow:50_battle.js:404 rollNeed:50_battle.js:406 rollHTML:50_battle.js:407 battleSprites:50_battle.js:414 datasheetHTML:50_battle.js:421 tacticPickHTML:50_battle.js:484 whatIf:50_battle.js:518 recFx:50_battle.js:522 woundChance:50_battle.js:525 tacPair:50_battle.js:532 cellMotifs:50_battle.js:541 tacCells:50_battle.js:547 tacCardBody:50_battle.js:548 tacDetailHTML:50_battle.js:563 rollGuideHTML:50_battle.js:576 narrPl:50_battle.js:609 narrDisp:50_battle.js:610 narrate:50_battle.js:611 rollMeta:50_battle.js:617 chronicleHTML:50_battle.js:629 sideHTML:50_battle.js:632 fatigueImmune:50_battle.js:653 fatiguesNow:50_battle.js:655 endLoss:50_battle.js:658 sideNm:50_battle.js:659 bFlow:50_battle.js:664 instantPanic:50_battle.js:708 actionsHTML:50_battle.js:710 battleOwed:50_battle.js:741 battleOutcome:50_battle.js:747 resultHTML:50_battle.js:754 sideTile:50_battle.js:768 onHill:50_battle.js:771 onGrass:50_battle.js:772 seizeDefault:50_battle.js:774 seizeHTML:50_battle.js:775 bCmdHTML:50_battle.js:782 tacEdge:50_battle.js:790 tacticExplainHTML:50_battle.js:796 battleRulesHTML:50_battle.js:810 renderBattle:50_battle.js:814 battleGlanceHTML:50_battle.js:854 incoming:50_battle.js:895 glPush:50_battle.js:900 roll:50_battle.js:901 rollCore:50_battle.js:907 autoApplyCas:50_battle.js:986 cleaveN:50_battle.js:989 addCleave:50_battle.js:990 ripN:50_battle.js:991 addRip:50_battle.js:992 setPendCas:50_battle.js:994 pendCas:50_battle.js:995 ripCasN:50_battle.js:997 applyCasNow:50_battle.js:998 applyCas:50_battle.js:1000 rollBreak:50_battle.js:1002 brkPending:50_battle.js:1006 rollBreakBtn:50_battle.js:1007 panicOwed:50_battle.js:1010 endSkirmish:50_battle.js:1013 endBattle:50_battle.js:1035 wireBattle:50_battle.js:1096 edictTimerLen:50_battle.js:1158 edictChoices:50_battle.js:1160 edictTotal:50_battle.js:1166 edictOwners:50_battle.js:1167 bumpRenown:50_battle.js:1168 edictCond:50_battle.js:1175 edictPlayersPct:50_battle.js:1182 uncontestedCount:50_battle.js:1186 edictHeld:50_battle.js:1188 edictPend:50_battle.js:1193 edictIsPending:50_battle.js:1194 edictDone:50_battle.js:1196 edictPer:50_battle.js:1198 edictClosed:50_battle.js:1200 edictSpent:50_battle.js:1203 edictTick:50_battle.js:1205 srcKind:50_battle.js:1215 duressCounts:50_battle.js:1216 duressMark:50_battle.js:1217 duressStart:50_battle.js:1219 duressTick:50_battle.js:1222 duressShow:50_battle.js:1227 poModBy:50_battle.js:1231 edictTaken:50_battle.js:1239 edictWatch:50_battle.js:1240 checkEdicts:50_battle.js:1246 edictNewsText:50_battle.js:1259 edictBoardHTML:50_battle.js:1260 wireEdicts:50_battle.js:1289 currentEra:50_battle.js:1303 pMark:50_battle.js:1311 domTrackHTML:50_battle.js:1313 standingEffectsHTML:50_battle.js:1322 renderRenown:50_battle.js:1335 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:62 bfCamp:52_battlefield.js:67 bfBuild:52_battlefield.js:71 bfState:52_battlefield.js:85 bfQ:52_battlefield.js:90 bfQRun:52_battlefield.js:93 bfLeave:52_battlefield.js:97 bfMount:52_battlefield.js:103 bfRefresh:52_battlefield.js:111 bfFrontAdv:52_battlefield.js:117 bfAdvance:52_battlefield.js:118 bfLayout:52_battlefield.js:121 bfLaySig:52_battlefield.js:138 bfUpdate:52_battlefield.js:139 bfGear:52_battlefield.js:157 bfFeedPaint:52_battlefield.js:164 bfToast:52_battlefield.js:168 bfDefLine:52_battlefield.js:174 bfReportFloats:52_battlefield.js:180 bfSeen:52_battlefield.js:186 bfFx:52_battlefield.js:188 W_heal:52_battlefield.js:190 bfAnim:52_battlefield.js:194 bfFloat:52_battlefield.js:196 bfPick:52_battlefield.js:202 bfEffects:52_battlefield.js:212 bfShotTime:52_battlefield.js:263 bfShot:52_battlefield.js:264 autoOn:53_autobattle.js:7 autoSet:53_autobattle.js:8 autoKick:53_autobattle.js:9 autoBusy:53_autobattle.js:10 autoStep:53_autobattle.js:11 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:12 aiCashMargin:55_ai.js:18 aiCashOutlook:55_ai.js:19 aiMem:55_ai.js:24 aiRel:55_ai.js:25 aiRelAdd:55_ai.js:26 aiLearn:55_ai.js:28 aiStandSteps:55_ai.js:40 aiPathCfg:55_ai.js:56 aiSeatKnobs:55_ai.js:57 aiLean:55_ai.js:59 aiDPCost:55_ai.js:63 aiPlan:55_ai.js:68 aiTroopRank:55_ai.js:78 aiWantArmies:55_ai.js:80 aiWarFirst:55_ai.js:83 aiTroopChainBias:55_ai.js:85 aiGearChain:55_ai.js:86 aiChainsN:55_ai.js:96 aiChainNow:55_ai.js:100 aiChainStand:55_ai.js:103 aiFreeWards:55_ai.js:106 aiReserved:55_ai.js:109 aiNextMonument:55_ai.js:111 aiDoubtMatch:55_ai.js:115 aiStandGoals:55_ai.js:121 aiPickDomain:55_ai.js:133 aiSpendDP:55_ai.js:139 aiCouncilPick:55_ai.js:142 aiEraAllows:55_ai.js:154 aiFoe:55_ai.js:156 aiFriend:55_ai.js:158 aiHoldNet:55_ai.js:160 aiHoldPO:55_ai.js:164 aiHoldValue:55_ai.js:165 aiFaithFloor:55_ai.js:167 aiBuildPick:55_ai.js:168 aiImprovePick:55_ai.js:173 aiTreatyType:55_ai.js:178 aiWarEdge:55_ai.js:189 aiTributeAsk:55_ai.js:196 aiTributeYield:55_ai.js:197 aiTributeResolve:55_ai.js:198 aiNegPrice:55_ai.js:205 aiNegOffer:55_ai.js:209 aiNegAccept:55_ai.js:212 aiNapBreak:55_ai.js:216 aiWarGoing:55_ai.js:217 aiTreatyAccept:55_ai.js:219 aiApplyTreaty:55_ai.js:230 aiOffensive:55_ai.js:240 aiImportY:55_ai.js:242 aiKit:55_ai.js:248 aiRetStrength:55_ai.js:266 aiGearRank:55_ai.js:268 aiOutfit:55_ai.js:274 aiMoveTargets:55_ai.js:301 aiMovable:55_ai.js:303 aiSpine:55_ai.js:323 aiKitOf:55_ai.js:328 aiHitRate:55_ai.js:330 aiFightValue:55_ai.js:336 aiWinChance:55_ai.js:342 aiHuntOk:55_ai.js:347 aiBeats:55_ai.js:349 aiInstUsed:55_ai.js:352 aiPicked:55_ai.js:354 aiNeedsWard:55_ai.js:356 aiMoveAct:55_ai.js:361 aiActCost:55_ai.js:362 aiBanditRef:55_ai.js:364 aiGearNeed:55_ai.js:367 aiHomeThreats:55_ai.js:370 aiCanGo:55_ai.js:379 aiDefKeep:55_ai.js:381 aiMoveTo:55_ai.js:385 aiDangerCamps:55_ai.js:393 aiShelter:55_ai.js:399 aiDefend:55_ai.js:409 aiDisband:55_ai.js:433 aiRetire:55_ai.js:437 aiBooks:55_ai.js:445 aiEngageSize:55_ai.js:459 aiMove:55_ai.js:461 aiFollowMove:55_ai.js:515 aiFollowPending:55_ai.js:522 aiSallies:55_ai.js:527 aiFallbackMuster:55_ai.js:537 aiPrioW:55_ai.js:543 aiScore:55_ai.js:544 aiSurvival:55_ai.js:547 aiPassChance:55_ai.js:555 aiArch:55_ai.js:563 aiStyle:55_ai.js:567 aiGearGain:55_ai.js:569 aiHoldTags:55_ai.js:576 aiActTags:55_ai.js:590 aiFaithNeed:55_ai.js:607 aiBanditThreat:55_ai.js:616 aiBanditNear:55_ai.js:623 aiTend:55_ai.js:630 aiStable:55_ai.js:640 aiWarThreat:55_ai.js:642 aiCunningTarget:55_ai.js:645 aiSit:55_ai.js:650 aiCandidates:55_ai.js:662 aiWinterAdd:55_ai.js:803 aiIntents:55_ai.js:808 aiDeclare:55_ai.js:818 aiPlanFor:55_ai.js:824 aiPerform:55_ai.js:826 aiVoteWant:55_ai.js:861 aiVoteAll:55_ai.js:874 aiTacticEval:55_ai.js:887 aiTacticU:55_ai.js:893 aiFallBackAt:55_ai.js:900 aiTacticStance:55_ai.js:901 aiPickTactic:55_ai.js:914 aiBattleTick:55_ai.js:926 aiSlotTurn:55_ai.js:934 aiEdgeDist:55_ai.js:947 aiClearOutlaw:55_ai.js:950 aiDeploy:55_ai.js:953 aiSetupHoldings:55_ai.js:968 aiSetupTick:55_ai.js:974 aiSettleWant:55_ai.js:993 aiPlaceSetts:55_ai.js:994 aiStartReinforce:55_ai.js:1011 aiTick:55_ai.js:1016 aiAfterRender:55_ai.js:1038 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardDPLeft:56_ai_hard.js:46 aiHardNeeds:56_ai_hard.js:50 aiHardGapTo:56_ai_hard.js:56 aiHardGoals:56_ai_hard.js:63 aiHardEst:56_ai_hard.js:70 aiHardRival:56_ai_hard.js:73 aiHardRace:56_ai_hard.js:74 aiHardSovRival:56_ai_hard.js:78 aiHardStratEval:56_ai_hard.js:79 aiHardStrat:56_ai_hard.js:109 aiHardPlan:56_ai_hard.js:116 aiHardPickDomain:56_ai_hard.js:122 aiHardReserve:56_ai_hard.js:133 aiHardYearGold:56_ai_hard.js:137 aiHardWorth:56_ai_hard.js:153 aiHardDefCut:56_ai_hard.js:177 aiHardRivalDoubt:56_ai_hard.js:185 capitalOfP:56_ai_hard.js:252 aiSiegeChoice:56_ai_hard.js:256 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:13 aiTemper:58_ai_temper.js:18 aiLeader:58_ai_temper.js:27 aiHarm:58_ai_temper.js:29 aiAffinity:58_ai_temper.js:36 aiTargetWhy:58_ai_temper.js:50 aiCapitalOdds:58_ai_temper.js:73 aiWarReady:58_ai_temper.js:109 aiTroopChain:58_ai_temper.js:146 aiMeansWar:58_ai_temper.js:220 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:8 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:115 aiEnvoyPre:59e_ai_extras.js:135 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 hexDist:60_map.js:93 decodeGrid:60_map.js:96 seedCode:60_map.js:106 generateMap:60_map.js:107 parseSeedCode:60_map.js:115 mapZoom:60_map.js:127 reachBonus:60_map.js:133 reachOffsets:60_map.js:146 reachOwners:60_map.js:148 resShown:60_map.js:164 nodesMode:60_map.js:165 reachResources:60_map.js:167 settReachHexes:60_map.js:177 rawClaims:60_map.js:188 mapSprId:60_map.js:206 mapSprDefs:60_map.js:207 tMix:60_map.js:217 hStr:60_map.js:222 rng32:60_map.js:223 mapScatter:60_map.js:224 propPaths:60_map.js:246 pxSwatch:60_map.js:250 mapSpr:60_map.js:255 eqSVG:60_map.js:261 sprSVG:60_map.js:263 stIcon:60_map.js:272 armyGear:60_map.js:273 armyUFor:60_map.js:275 stDedup:60_map.js:280 stIconSVG:60_map.js:282 plateStatus:60_map.js:284 plateBox:60_map.js:285 mapPlate:60_map.js:287 settPlate:60_map.js:298 settBehind:60_map.js:309 settInsideMarks:60_map.js:313 mapBarHTML:60_map.js:328 terrOwners:60_map.js:339 terrFlags:60_map.js:341 unrestCamps:60_map.js:347 intrudersOf:60_map.js:349 settReach:60_map.js:353 settEcon:60_map.js:355 pillageOK:60_map.js:365 pillageCheck:60_map.js:366 pillageTargets:60_map.js:370 pillageMult:60_map.js:374 runPillage:60_map.js:375 armyStatus:60_map.js:388 mapMarkers:60_map.js:403 inspHTML:60_map.js:414 inspHead:60_map.js:417 inspCell:60_map.js:420 g:60_map.js:421 inspCan:60_map.js:422 inspArmy:60_map.js:423 settStatus:60_map.js:443 settStatusMarks:60_map.js:453 inspSett:60_map.js:457 envoyFor:60_map.js:489 armyMusterBtn:60_map.js:492 inspCamp:60_map.js:503 engageTargets:60_map.js:517 wireInsp:60_map.js:524 mapLayers:60_map.js:550 mapSVG:60_map.js:653 outlawReport:60_map.js:655 banditDomain:60_map.js:666 campKey:60_map.js:669 banditAutoHTML:60_map.js:671 armyName:60_map.js:680 syncMapTiers:60_map.js:682 mapLinkBad:60_map.js:689 mapLinksHTML:60_map.js:690 wireBanditAuto:60_map.js:701 banditAuto:60_map.js:707 BST:60_map.js:708 bLog:60_map.js:709 hk:60_map.js:711 mapSetts:60_map.js:712 cellPlayer:60_map.js:713 cellClaimed:60_map.js:715 pinNewCell:60_map.js:717 cellSett:60_map.js:723 mapArmies:60_map.js:726 cellArmy:60_map.js:727 cellTitle:60_map.js:730 byDist:60_map.js:734 isWild:60_map.js:738 wildZones:60_map.js:739 outlawZones:60_map.js:741 zoneOf:60_map.js:746 zoneOwners:60_map.js:747 outlawOwners:60_map.js:753 outlawOwner:60_map.js:758 outlawOf:60_map.js:760 campWild:60_map.js:762 wildCount:60_map.js:764 wildDone:60_map.js:765 autoDeploy:60_map.js:771 placeWildOutlaw:60_map.js:797 rescatterWild:60_map.js:819 pieceAura:60_map.js:823 wardMap:60_map.js:829 wardsOf:60_map.js:830 wardRoom:60_map.js:831 wardFill:60_map.js:833 wardCand:60_map.js:835 garrisonTargets:60_map.js:841 presHexes:60_map.js:849 wardAuto:60_map.js:853 wardPrune:60_map.js:863 wardMarks:60_map.js:865 campInRange:60_map.js:877 settleWhere:60_map.js:882 hexFree:60_map.js:886 terrainBlock:60_map.js:889 spawnCamp:60_map.js:895 growCamps:60_map.js:898 outlawSpotOk:60_map.js:906 capitalKey:60_map.js:908 newOutlawSpots:60_map.js:909 placeOutlaw:60_map.js:914 spawnOrPlace:60_map.js:919 setupCamps:60_map.js:922 spawnCampAt:60_map.js:927 fosterSpot:60_map.js:931 immuneUprising:60_map.js:934 banditTargetMods:60_map.js:935 cunningAction:60_map.js:938 endorsedExtort:60_map.js:939 banditSpared:60_map.js:942 banditAct:60_map.js:944 uprisingCheck:60_map.js:983 uprisingSpawn:60_map.js:988 runBanditMechanics:60_map.js:990 banditSpeed:60_map.js:1019 banditAuraList:60_map.js:1021 banditRun:60_map.js:1028 banditFlow:60_map.js:1037 moveCamp:60_map.js:1041 moveBandit:60_map.js:1044 banditReturn:60_map.js:1052 banditSiegeTimer:60_map.js:1057 banditArmyKeys:60_map.js:1060 banditMoves:60_map.js:1061 skimLive:60_map.js:1131 banditSkims:60_map.js:1134 provinceCampExtort:60_map.js:1147 creditSkims:60_map.js:1152 envoyOutcome:60_map.js:1159 banditCunningHTML:60_map.js:1164 dieLookup:60_map.js:1181 terrainTablesHTML:60_map.js:1184 mapToolsHTML:60_map.js:1207 banditPanelHTML:60_map.js:1241 mapAsP:60_map.js:1257 mapLinkEl:60_map.js:1261 mapShow:60_map.js:1270 mapEditBlock:60_map.js:1273 mapGuard:60_map.js:1282 guarded:60_map.js:1284 mapCellClick:60_map.js:1286 wireMap:60_map.js:1324 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:46 siegeDoubleOK:70_rules.js:47 envoyBlocked:70_rules.js:51 pietyBlocked:70_rules.js:52 actRestrict:70_rules.js:55 actRiders:70_rules.js:67 settById:70_rules.js:79 besiegeExempt:70_rules.js:81 settBesieged:70_rules.js:82 armySieging:70_rules.js:84 armyBesieged:70_rules.js:86 armyStateTags:70_rules.js:87 armyHeld:70_rules.js:97 armyBlocked:70_rules.js:100 immuneBlocked:70_rules.js:101 cellBlocked:70_rules.js:102 blockedMoveFails:70_rules.js:104 garrisonSizes:70_rules.js:108 hasGarrisons:70_rules.js:109 garrisonGear:70_rules.js:111 garrisonOf:70_rules.js:112 garrisonsOf:70_rules.js:116 garrisonCard:70_rules.js:117 standingOnceRows:70_rules.js:138 onceEffects:70_rules.js:140 onceState:70_rules.js:141 onceWindowNow:70_rules.js:145 onceHTML:70_rules.js:146 onceUse:70_rules.js:157 noteAdd:70_rules.js:166 recoupNote:70_rules.js:168 UPKEEP:70_rules.js:175 SUPPLY:70_rules.js:176 blackMarketReact:70_rules.js:179 extortReact:70_rules.js:186 cunningExtortMore:70_rules.js:192 extortGroup:70_rules.js:196 extortGold:70_rules.js:200 danegeldRows:70_rules.js:212 loans:70_rules.js:221 loanReqs:70_rules.js:222 loanTerms:70_rules.js:223 loanInterest:70_rules.js:226 loanOK:70_rules.js:228 lentThisTurn:70_rules.js:229 runLoans:70_rules.js:230 loanAmtIn:70_rules.js:236 loansHTML:70_rules.js:237 lendNow:70_rules.js:258 autoExtortRows:70_rules.js:278 extortSlots:70_rules.js:287 exTargets:70_rules.js:290 extortTargetRows:70_rules.js:291 extortCardHTML:70_rules.js:297 runAutoExtort:70_rules.js:317 firstDoubtRed:70_rules.js:345 fdState:70_rules.js:349 gainDoubt:70_rules.js:353 fdGold:70_rules.js:358 siegeOn:70_rules.js:362 endSettlementSieges:70_rules.js:363 besiegedCount:70_rules.js:364 pById:70_rules.js:365 nextId:70_rules.js:366 captureTransfer:70_rules.js:367 vassalizeBy:70_rules.js:381 captureDestroy:70_rules.js:389 sackWards:70_rules.js:397 sackApply:70_rules.js:402 banditSack:70_rules.js:418 resolveRealm:70_rules.js:430 sackLocks:70_rules.js:437 armyHex:70_rules.js:441 settHex:70_rules.js:442 musterLimit:70_rules.js:443 musterTick:70_rules.js:451 musterStep:70_rules.js:454 canMuster:70_rules.js:462 hasMusterField:70_rules.js:463 charterFlags:70_rules.js:466 selArmy:70_rules.js:489 canMoveArmy:70_rules.js:490 armyBesiegeExempt:70_rules.js:492 canEnterSett:70_rules.js:494 armyInside:70_rules.js:496 enterCheck:70_rules.js:499 freeHexNear:70_rules.js:501 kickOut:70_rules.js:504 armiesInside:70_rules.js:507 terrPen:70_rules.js:509 terrBlocked:70_rules.js:510 terrWaterStop:70_rules.js:511 terrStrain:70_rules.js:512 provinceOf:70_rules.js:514 moveTraits:70_rules.js:517 speedOf:70_rules.js:520 hexNb:70_rules.js:552 auraSources:70_rules.js:556 moveRange:70_rules.js:566 harborWaters:70_rules.js:611 byHarborWater:70_rules.js:617 moveInfo:70_rules.js:618 moveStops:70_rules.js:621 moveEndTriggers:70_rules.js:626 waterBlockers:70_rules.js:636 moveArmyTo:70_rules.js:640 moveOverlay:70_rules.js:663 movePanelHTML:70_rules.js:676 set:70_rules.js:687 computeAll:70_rules.js:688 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:235 lockBlock:80_scene_shell.js:244 adminUI:80_scene_shell.js:257 firstHostOpen:80_scene_shell.js:273 firstHostBtn:80_scene_shell.js:274 hudSign:80_scene_shell.js:280 hudData:80_scene_shell.js:281 hudTips:80_scene_shell.js:290 renderHUD:80_scene_shell.js:303 ageStripHTML:80_scene_shell.js:323 setupOn:80_scene_shell.js:337 renderSetup:80_scene_shell.js:338 checkedIn:80_scene_shell.js:369 checkinFD:80_scene_shell.js:370 checkinTxt:80_scene_shell.js:376 checkinHTML:80_scene_shell.js:377 setupHoldHTML:80_scene_shell.js:384 renderTurnStrip:80_scene_shell.js:413 syncBoardEndBtn:80_scene_shell.js:445 mnavSync:80_scene_shell.js:461 herName:80_scene_shell.js:472 setCulture:80_scene_shell.js:473 herKey:80_scene_shell.js:474 lumOf:80_scene_shell.js:475 herMix:80_scene_shell.js:479 herN:80_scene_shell.js:481 herPaths:80_scene_shell.js:482 heraldOf:80_scene_shell.js:487 mapBanner:80_scene_shell.js:490 pTok:80_scene_shell.js:493 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 hudPop:85_ux.js:88 hudPopClose:85_ux.js:89 renderChrome:85_ux.js:95 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:15 welcomeClose:86_welcome.js:17 welcomeProfile:86_welcome.js:20 culHer:86_welcome.js:23 domDots:86_welcome.js:26 radarSVG:86_welcome.js:27 heritagesFor:86_welcome.js:35 seatCard:86_welcome.js:37 seatView:86_welcome.js:47 culDetail:86_welcome.js:52 profileView:86_welcome.js:65 welcomeRender:86_welcome.js:75 welcomeClick:86_welcome.js:87 undoSnap:90_app.js:5 undoRecord:90_app.js:7 undoRebase:90_app.js:13 undoScoped:90_app.js:14 undoApply:90_app.js:15 doUndo:90_app.js:32 doRedo:90_app.js:33 undoButtons:90_app.js:34 actSnap:90_app.js:47 actRebase:90_app.js:48 actJoin:90_app.js:50 actSchedule:90_app.js:53 fmtG:90_app.js:54 boardDiff:90_app.js:55 actFlush:90_app.js:87 gameAllowed:90_app.js:104 gameData:90_app.js:105 refreshGames:90_app.js:106 gameReplace:90_app.js:109 newGameState:90_app.js:114 isReady:90_app.js:140 readyCheck:90_app.js:141 gslug:90_app.js:155 gkLink:90_app.js:173 kwify:90_app.js:178 kwPart:90_app.js:181 wikiA:90_app.js:192 gkHtml:90_app.js:193 openFromHash:90_app.js:214 setLift:90_app.js:245 gkShow:90_app.js:254 gkHide:90_app.js:258 gkFor:90_app.js:259 chatHdr:90_app.js:318 chatTargets:90_app.js:324 chatParse:90_app.js:326 chatColor:90_app.js:334 chatLine:90_app.js:335 chatRender:90_app.js:339 chatSys:90_app.js:345 chatComplete:90_app.js:360
```
