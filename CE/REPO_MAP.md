# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2026-12-06 · data VERSION `0.5.0.4` · HEAD `0d6bdf92 2026-12-06`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (12 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (57 files)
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
    Simulator/  (24 files)
      engine/  (3 files)
    Tasks/  (22 files)
    ask-the-bot/  (3 files)
    built/  (0 files)
    lab_out/  (1677 files, generated/assets — not indexed)
    mapgen/  (18 files)
      maps/  (20 files)
    references/  (68 files)
      board/  (2 files)
        js/  (52 files)
      fonts/  (16 files, generated/assets — not indexed)
      games/  (15 files)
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
| `CE\CLAIM_RENAME_DRAFT.md` | 229 | Draft: "Envoy" → "Claim" (for review — nothing built) |
| `CE\CLAUDE.md` | 77 | CLAUDE.md — Renown repo orientation (lives in `CE/`; paths below are relative to `CE/`) |
| `CE\COMPREHENSIVE_RULES_OUTLINE.md` | 180 | Renown — Comprehensive Rules: outline |
| `CE\ENVOY_WINDOW_REVIEW.md` | 101 | Envoy timing windows — review list |
| `CE\HOLDING_MECHANICS_AUDIT.md` | 54 | Holding Mechanics Audit |
| `CE\INFLUENCE_WORDING_AUDIT.md` | 76 | Influence / Authority wording audit |
| `CE\PLAYSTYLE_REVIEW.md` | 105 | Playstyle reference — fit review (SIMPLE build, 2026-10-30) |
| `CE\PRONOUN_WORDING_AUDIT.md` | 85 | "You / this player / the target" wording audit |
| `CE\REPO_MAP.md` | 1548 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 816 | Renown |
| `CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\UX_REVIEW.md` | 103 | Settlement board — UX review (Dec 1 2026) |
| `CE\WIRING_AUDIT.md` | 105 | Wiring audit |
| `CE\army_layers.py` | 535 | army_layers.py — PROTOTYPE: layered army figures at 48x48 (art only, no mechanics; not wired into the board yet). |
| `CE\build_all_CE.bat` | 581 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\bump_version.py` | 65 | Bump VERSION in a data file when that version is already in git (Dec 4 2026). |
| `CE\ce_paths.py` | 161 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\infra.py` | 109 |  |
| `CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\promote_alpha.bat` | 153 | promote_alpha.bat - publish a committed dev state as the public alpha. |
| `CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\renown_data.py` | 5634 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10.py` | 5634 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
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
| `CE\.claude\launch.json` | 332 |  |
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
| `CE\Simulator\analyse_sim.py` | 324 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\Simulator\compare_hard.py` | 65 | compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI. |
| `CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\Simulator\competency.py` | 55 | competency.py <run> [--hard-only] — is each AI seat playing like a competent player? Per culture, from games.jsonl: |
| `CE\Simulator\culture_objectives.py` | 183 | culture_objectives.py <run> [<base run>] [--all-seats] — does each culture play toward its own objectives? |
| `CE\Simulator\diag_hard.py` | 40 | diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went. |
| `CE\Simulator\game_lab.py` | 161 | game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab |
| `CE\Simulator\headsup.json` | 997 |  |
| `CE\Simulator\lineups.json` | 26 |  |
| `CE\Simulator\make_game_lab.py` | 260 | make_game_lab.py — writes Renown_Game_Lab.ipynb (the Game Lab notebook). Edit the cells here and re-run: |
| `CE\Simulator\monument_trial.py` | 57 | monument_trial.py <run> [<run> ...] — read a Monument trial (sim_runner --plans all --plans-file plans_monuments.json). |
| `CE\Simulator\plans.json` | 9 |  |
| `CE\Simulator\plans_monuments.json` | 316 |  |
| `CE\Simulator\probe_boards.js` | 21 | probe_boards.js — end-of-game board quality per player: Wards used / capacity, efficient riders (Holdings that use no Ward), |
| `CE\Simulator\probe_build.js` | 24 | probe_build.js — every few turns of one all-AI game: can each bot Build, and what beats Build in its scoring? |
| `CE\Simulator\quick_check.py` | 116 | quick_check.py <run> [<base run>] — a one-screen health check of a short simulator run, to catch big problems before a full run. |
| `CE\Simulator\run_sim.bat` | 94 | Renown game simulator  —  CE build |
| `CE\Simulator\sim_runner.js` | 138 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\Simulator\temper_proposal_dec2.json` | 11 |  |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\whatwins.py` | 100 | whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning? |
| `CE\Simulator\wiring_audit.js` | 83 | wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026) |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\load_board.js` | 42 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 500 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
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
| `CE\ask-the-bot\renown_faq.txt` | 604 |  |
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
| `CE\references\build_wiki.py` | 1660 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_icons.py` | 683 | card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF). |
| `CE\references\card_legend.py` | 145 | card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards |
| `CE\references\card_sheet.py` | 679 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 123 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 390 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\display_pdf.py` | 90 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 722 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\references\domain_board.py` | 343 | domain_board.py - landscape Domain Standing Board. |
| `CE\references\effect_registry.py` | 470 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\references\equipment_sheet.py` | 691 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\references\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\references\faction_sheet.py` | 446 | Renown — Faction card sheet generator. |
| `CE\references\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\references\faq_export.py` | 445 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\references\gen_layout_roots.py` | 123 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\references\gen_settlement_board.py` | 1231 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_tree_sheet.py` | 219 | holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print: one chart per page (landscape |
| `CE\references\host_sheet.py` | 288 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `CE\references\icon_mockup.py` | 162 | icon_mockup.py - MOCK-UP (Dec 5 2026): pixel icons for card text ("Gold +1000" -> 1000 + coin), Domain crests with |
| `CE\references\infra_board.py` | 135 | infra_board.py - landscape Infrastructure Board. |
| `CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\references\layout.json` | 1421 |  |
| `CE\references\layout_roots.json` | 1761 |  |
| `CE\references\layout_simple.json` | 1980 |  |
| `CE\references\lobby.html` | 122 | Renown |
| `CE\references\md_to_docx.py` | 342 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\references\monument_tracks_sheet.py` | 173 | monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays |
| `CE\references\package-lock.json` | 205 |  |
| `CE\references\package.json` | 6 |  |
| `CE\references\parity_efx.js` | 56 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\references\player_mat.py` | 306 | player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py; card slots take |
| `CE\references\playstyle_reference.py` | 463 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\references\pursuit_tiles.py` | 285 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\references\reference_sheets.py` | 873 | Renown — Reference sheet generators. |
| `CE\references\render_tree.py` | 272 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\references\renown_faq.txt` | 598 |  |
| `CE\references\rich_text.py` | 50 | rich_text.py — wrap and draw effect text with bold lead-in labels on a reportlab canvas. |
| `CE\references\rule_numbers.py` | 284 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 99 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 725 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (4677 KB) |
| `CE\references\settlement_mats.py` | 302 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\references\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\references\table_aids.py` | 489 | table_aids.py - printed aids for running Renown at the table (one PDF, one aid per page): |
| `CE\references\tactic_sheet.py` | 448 | Renown — Tactic card sheet generator (v3). |
| `CE\references\track_cards.py` | 415 | track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card (80 x 140 mm), one card per Monument showing |
| `CE\references\wiki_markers.py` | 320 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\references\world.txt` | 1517 |  |
| `CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\references\board\body.html` | 218 |  |
| `CE\references\board\js\00_core.js` | 66 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1151 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 668 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\16_tally.js` | 132 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 174 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\18_negotiate.js` | 227 | ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere ===================== |
| `CE\references\board\js\20_state.js` | 680 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1920 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 100 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 439 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1388 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 276 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\53_autobattle.js` | 30 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1146 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\references\board\js\56_ai_hard.js` | 277 | ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ---- |
| `CE\references\board\js\57_escalation.js` | 479 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\references\board\js\58_ai_temper.js` | 243 | ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ---- |
| `CE\references\board\js\59_ai_camps.js` | 67 | ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its |
| `CE\references\board\js\59a_ai_warmachine.js` | 91 | ---- the war machine (Nov 26 2026) ------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59b_ai_alliance.js` | 23 | ---- Alliance membership needs every member's agreement (Nov 26 2026) ------------------------------------------------------ |
| `CE\references\board\js\59c_ai_domains.js` | 36 | ---- Domain points go to the culture's main Domains first (Nov 26 2026) -------------------------------------------------------- |
| `CE\references\board\js\59d_ai_race.js` | 102 | ---- Domain race (Nov 27 2026) ----------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59e_ai_extras.js` | 160 | ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ---------------------------------------------------- |
| `CE\references\board\js\59f_ai_peace.js` | 23 | ---- AI: war weariness (Dec 2 2026) --------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59g_ai_war_effort.js` | 61 | ---- AI: the war effort (Dec 2 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59h_ai_hard_plays.js` | 95 | ---- Hard AI: culture plays (Dec 2 2026) ----------------------------------------------------------------------------------------- |
| `CE\references\board\js\59i_ai_envoy_odds.js` | 63 | ---- AI: Envoy odds that count the voters' Influence (Dec 2 2026) --------------------------------------------------------------- |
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
| `CE\references\board\js\59t_ai_board_worth.js` | 152 | ---- Board-aware build worth (Dec 4 2026): every seat prices what a Holding / Infrastructure / Wonder does from the board as it |
| `CE\references\board\js\59x_ai_force_lead.js` | 15 | ---- Sim experiment: forced lead Domain (Dec 3 2026; off unless the sim sets AI_FORCE_LEAD) ------------------------------------- |
| `CE\references\board\js\59y_ai_force_mon.js` | 11 | ---- Sim experiment: forced Monument (Dec 4 2026; off unless the sim sets AI_FORCE_MON) ------------------------------------------ |
| `CE\references\board\js\59z_ai_order.js` | 49 | ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other |
| `CE\references\board\js\59zz_ai_domain_cap.js` | 20 | ---- Domain caps by culture shape (Dec 4 2026, designer) — the last word on where an AI seat's Domain Point goes ---- |
| `CE\references\board\js\59zzz_ai_foster_room.js` | 16 | ---- Foster Rebellion needs room (Dec 4 2026, designer): with outlaw_grows off, an AI seat never performs Foster Rebellion against |
| `CE\references\board\js\59zzzz_ai_convert.js` | 25 | ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ---- |
| `CE\references\board\js\59zzzz_ai_sacristy.js` | 17 | ---- AI: no Siege its Army can't outlast (Dec 5 2026) ---- |
| `CE\references\board\js\59zzzzz_ai_intercept.js` | 14 | ---- AI: no Move into an Intercept it expects to lose (Dec 5 2026) ---- |
| `CE\references\board\js\60_map.js` | 1422 | ---- Map view ---- |
| `CE\references\board\js\70_rules.js` | 863 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 505 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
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
| `RenownWiki\rules-action-mechanics.html` | 45 | Action Mechanics — Renown |
| `RenownWiki\rules-armies.html` | 34 | Armies — Renown |
| `RenownWiki\rules-armor.html` | 24 | Armor — Renown |
| `RenownWiki\rules-bandits.html` | 98 | Bandits — Renown |
| `RenownWiki\rules-battles.html` | 66 | Battles — Renown |
| `RenownWiki\rules-core-principles.html` | 69 | Core Principles — Renown |
| `RenownWiki\rules-cunning-actions.html` | 23 | Cunning Actions — Renown |
| `RenownWiki\rules-diplomacy-actions.html` | 24 | Diplomacy Actions — Renown |
| `RenownWiki\rules-diplomacy-treaties.html` | 62 | Diplomacy &amp; Treaties — Renown |
| `RenownWiki\rules-domains-standings.html` | 28 | Domains &amp; Standings — Renown |
| `RenownWiki\rules-factions.html` | 23 | Heritages — Renown |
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
| `RenownWiki\rules-resources.html` | 31 | Resources — Renown |
| `RenownWiki\rules-seasons.html` | 25 | Seasons — Renown |
| `RenownWiki\rules-settlements.html` | 33 | Settlements — Renown |
| `RenownWiki\rules-setup-order.html` | 33 | Setup Order — Renown |
| `RenownWiki\rules-shields.html` | 23 | Shields — Renown |
| `RenownWiki\rules-siege-warfare.html` | 60 | Siege Warfare — Renown |
| `RenownWiki\rules-table-setup.html` | 26 | Table Setup — Renown |
| `RenownWiki\rules-territory-terrain.html` | 26 | Territory &amp; Terrain — Renown |
| `RenownWiki\rules-the-turn.html` | 72 | The Turn — Renown |
| `RenownWiki\rules-trade-income.html` | 35 | Trade &amp; Income — Renown |
| `RenownWiki\rules-treasury-upkeep.html` | 54 | Treasury &amp; Upkeep — Renown |
| `RenownWiki\search.js` | 7 |  |
| `RenownWiki\seasons-ref.html` | 22 | Seasons — Renown |
| `RenownWiki\settlement_board.html` | — | generated HTML (4674 KB) |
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
| `RenownWiki\mapgen\renown-maps.html` | 4438 | Renown — Map Generator |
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
| `CLAIM_TERMS` | 14 | bool | True |
| `EDICT_RENOWN` | 17 | bool | False |
| `VERSION` | 19 | str | '0.5.0.4' |
| `BLUNDER_THR` | 47 | int | 10 |
| `DICE_PROVENANCE` | 48 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `SACK_EXTORT_PER_TIER` | 51 | int | 4000 |
| `SPOILS_OF_WAR_PLAYER` | 52 | int | 10000 |
| `INTERCEPT_EXTORT_PER_CRAFT` | 53 | int | 100 |
| `WEALTH_EDICT_GOLD` | 54 | int | 50000 |
| `GRAND_AUCTION_FROM_TURN` | 61 | int | 34 |
| `GRAND_AUCTION_MIN` | 62 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 63 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 64 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 65 | dict | 5 |
| `MUSTER_RANGE` | 73 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 74 | bool | False |
| `MARCH_MULTIPLIER` | 75 | int | 2 |
| `PO_MIN` | 76 | int | -10 |
| `PO_MAX` | 77 | int | 10 |
| `UPRISING_COOLDOWN` | 78 | int | 4 |
| `INITIATIVE_MIN` | 79 | int | 0 |
| `INITIATIVE_MAX` | 80 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 81 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 82 | bool | True |
| `INIT_FLOOR` | 83 | bool | False |
| `STANDING_THRESHOLDS` | 84 | dict | 4 |
| `STANDING_RANK` | 93 | dict | 4 |
| `STEADY` | 98 | str | 'Steady' |
| `UNWIELDY` | 99 | str | 'Unwieldy' |
| `TWO_H` | 100 | str | '2H' |
| `DEADLY` | 101 | str | 'Deadly' |
| `SHATTER_ARMOR` | 102 | str | 'Deadly' |
| `UNSTOPPABLE` | 103 | str | 'Unstoppable' |
| `CLEAVE` | 104 | str | 'Cleave' |
| `POISON` | 105 | str | 'Poison' |
| `NIMBLE` | 106 | str | 'Nimble' |
| `DRILLED` | 107 | str | 'Drilled' |
| `DESTROY_SHIELD` | 108 | str | 'Destroy Shield' |
| `BLUNDER` | 109 | str | 'Blunder' |
| `ONE_SHOT` | 110 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 111 | str | 'Second Volley' |
| `DEFLECT` | 112 | str | 'Deflect' |
| `IMMUNE_PANIC` | 113 | str | 'Immune Panic' |
| `UNBREAKABLE` | 114 | str | 'Unbreakable' |
| `PARRY` | 115 | str | 'Parry' |
| `RIPOSTE` | 116 | str | 'Riposte' |
| `NO_PARRY` | 117 | str | 'Awkward' |
| `UNBALANCED` | 118 | str | 'Unbalanced' |
| `CRUDE` | 120 | str | 'Unbalanced' |
| `RECOVER` | 121 | str | 'Recover' |
| `SERRATED` | 122 | str | 'Serrated' |
| `SERRATED_MOD` | 123 | int | 2 |
| `ENDURING` | 124 | str | 'Enduring' |
| `STRAIN` | 125 | str | 'Strained' |
| `MINUS_1_TBH` | 126 | str | 'Shielded' |
| `PONDEROUS` | 127 | str | 'Ponderous' |
| `GUSSETED` | 128 | str | 'Gusseted' |
| `PLANISHING` | 130 | str | 'Gusseted' |
| `SHIELD_WALL` | 131 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 132 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 133 | str | 'Advanced Ranger' |
| `RANGER` | 134 | str | 'Ranger' |
| `FIRST_CHARGE` | 135 | str | 'First Charge' |
| `CHARGE_TACTIC` | 136 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 137 | int | -1 |
| `FIRST_CHARGE_PARRY` | 138 | int | 1 |
| `WEDGE` | 139 | str | 'Cavalry Charge' |
| `HARDENED` | 141 | str | 'Hardened' |
| `FLUTED` | 143 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 144 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 147 | str | 'Ranged' |
| `BRACED` | 148 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 149 | dict | 1 |
| `FATIGUE_TOKEN` | 153 | str | 'Fatigue Token' |
| `CRUSADER` | 154 | str | 'Righteous Fervour' |
| `EXPOSED` | 157 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 158 | str | 'Cunning' |
| `PREPARED` | 163 | str | 'Prepared' |
| `BOLSTERED` | 166 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 169 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 172 | int | -4 |
| `CONDEMNED_INFLUENCE` | 177 | int | -4 |
| `IMMUNE` | 179 | str | 'Immune' |
| `immune` | 180 | function |  |
| `NEGATE` | 185 | str | 'Negate' |
| `negate` | 186 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 192 | str | 'Immune Destroy Shield' |
| `IMMUNE_UNWIELDY` | 193 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 194 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 196 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 198 | str | 'Negate Gusseted' |
| `NEGATE_TEMPERED` | 199 | str | 'Negate Gusseted' |
| `NEGATE_RIPOSTE` | 200 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 201 | str | 'Negate Shielded' |
| `HOOK` | 202 | str | 'Hook' |
| `HOOK_1` | 203 | str | 'Hook 1' |
| `HOOK_2` | 204 | str | 'Hook 2' |
| `HOOK_3` | 205 | str | 'Hook 3' |
| `PHALANX` | 206 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 207 | str | 'Immune Hook' |
| `SHIELDED_2` | 208 | str | 'Shielded 2' |
| `SHIELDED_3` | 209 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 210 | str | '-1 to Parry' |
| `HALFSWORD` | 211 | str | 'Halfsword' |
| `DUAL_WIELD` | 212 | str | 'Dual Wield' |
| `FLORENTINE` | 213 | str | 'Florentine' |
| `PIVOTAL` | 214 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 217 | int | 5 |
| `GLOSSARY` | 218 | dict | 208 |
| `MORALE_GLOSSARY` | 368 | dict | 4 |
| `ARMY_MAX_RETINUES` | 394 | int | 25 |
| `FRONT_LINE_MAX` | 397 | int | 10 |
| `RESERVE_MAX` | 398 | int | 5 |
| `MORALE_DICE_MAX` | 399 | int | 5 |
| `ENDURANCE_REGAIN` | 400 | int | 2 |
| `RETINUES` | 404 | dict | 5 |
| `WEAPONS` | 412 | dict | 23 |
| `WEAPON_2H_PROFILES` | 446 | dict | 2 |
| `CAVALRY_WEAPONS` | 447 | tuple | 2 |
| `RANGED_WEAPON` | 448 | list | 3 |
| `RANGED` | 449 | dict | 6 |
| `SHIELDS` | 459 | dict | 6 |
| `ARMORS` | 468 | dict | 6 |
| `TIERS` | 479 | list | 5 |
| `TIER_UNLOCK` | 480 | dict | 5 |
| `STANDING_EFFECTS` | 491 | dict | 4 |
| `TACTIC_PAIRS` | 516 | dict | 28 |
| `TACTIC_MATRIX` | 566 | dict | 49 |
| `TACTICS` | 568 | list | 7 |
| `TACTIC_NOTES` | 573 | dict | 6 |
| `BATTLE_NARRATION` | 586 | dict | 19 |
| `CULTURE_SELF_MADE` | 630 | str | 'Self-made' |
| `CULTURES` | 632 | dict | 15 |
| `NODES` | 800 | dict | 152 |
| `DEPRECATED_NODES` | 1877 | dict | 5 |
| `HOLDING_GROUPS` | 1887 | dict | 9 |
| `SCOPES` | 1904 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1905 | dict | 2 |
| `LINE_LABELS` | 1909 | dict | 32 |
| `lines_of` | 1944 | function |  |
| `REQ_KEY` | 1950 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1951 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1953 | list | 10 |
| `CHAIN_TERM` | 1955 | str | 'Mastery Chain' |
| `SHUTTER_TERM` | 1957 | str | 'Shuttered' |
| `UPKEEP_TERM` | 1961 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1962 | str | 'Supply' |
| `PURSUIT_TERM` | 1964 | tuple | 2 |
| `node_parents` | 1966 | function |  |
| `get_data` | 1974 | function |  |
| `MONUMENT_SUMMARY` | 1983 | dict | 27 |
| `MONUMENT_TRACK_OBJECTIVE` | 2015 | dict | 30 |
| `WONDER_SUMMARY` | 2050 | dict | 4 |
| `FACTIONS` | 2060 | dict | 58 |
| `DEPRECATED_FACTIONS` | 2801 | dict | 3 |
| `INFRASTRUCTURE` | 2812 | dict | 20 |
| `WONDERS` | 2937 | dict | 4 |
| `INFRA_TIERS` | 2938 | list | 5 |
| `HAMLET_RANGE` | 2942 | int | 1 |
| `SETTLEMENTS` | 2947 | dict | 5 |
| `PRESENCE_RANGE` | 2961 | int | 1 |
| `WARD_MODEL` | 2965 | str | 'range1' |
| `WARD_RULES` | 2966 | dict | 2 |
| `WARD_RULE` | 2974 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2976 | int | 0 |
| `ERAS` | 2980 | dict | 5 |
| `PO_BANDS` | 3001 | dict | 11 |
| `po_scale` | 3020 | function |  |
| `po_value` | 3027 | function |  |
| `po_effect` | 3032 | function |  |
| `PUBLIC_ORDER` | 3039 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 3040 | dict | 5 |
| `PO_MODIFIERS` | 3046 | dict | 2 |
| `DOMAIN_BOARD` | 3071 | dict | 6 |
| `TALLY_SUPPORT` | 3100 | bool | True |
| `BANDIT_OPTIONS` | 3110 | dict | 6 |
| `SEASONS` | 3129 | dict | 4 |
| `TRADE_RULES` | 3138 | dict | 6 |
| `efficient_graph` | 3152 | function |  |
| `EFFICIENT_MULTI` | 3162 | dict | 144 |
| `EFFICIENT` | 3163 | dict | 144 |
| `BANDIT_CAMP_START` | 3171 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3172 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3174 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3175 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3176 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3180 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 3184 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3197 | int | 1 |
| `BANDIT_ERA_STANDING` | 3198 | dict | 5 |
| `BANDITS` | 3199 | dict | 5 |
| `TIMERS` | 3209 | dict | 8 |
| `CHARTER_MIN_RANGE` | 3223 | int | 4 |
| `SETTLE_MIN_RANGE` | 3224 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 3225 | int | 2 |
| `OUTLAW_COUNTRY_START` | 3226 | int | 4 |
| `WILD_OUTLAW` | 3234 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3249 | bool | False |
| `WILD_ZONES_FILL` | 3250 | bool | False |
| `WILD_ZONES_FORMULA` | 3251 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3252 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3253 | str | ', at most 1' |
| `wild_outlaw_count` | 3254 | function |  |
| `BANDIT_CAMP_REACH` | 3261 | str | 'province' |
| `VASSAL_EXCHANGE_CAP` | 3264 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3265 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3266 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3269 | bool | True |
| `BUILD_TIMERS` | 3273 | dict | 11 |
| `HOLDING_UPKEEP` | 3289 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3290 | int | 500 |
| `HOLDING_TIER_COST` | 3292 | dict | 4 |
| `HOLDING_BUILD_COST` | 3302 | dict | 4 |
| `INFRA_TIER_COST` | 3303 | dict | 5 |
| `holding_standing` | 3305 | function |  |
| `holding_cost` | 3312 | function |  |
| `holding_build_time` | 3319 | function |  |
| `holding_build_cost` | 3322 | function |  |
| `HOLDING_COST_TEXT` | 3329 | str | 'each Winter, 500 a Holding and 1000 a M |
| `HOLDING_BUILD_TEXT` | 3330 | str | 'by Standing: Untested 0, Rising 1, Esta |
| `TERRAIN` | 3334 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 3355 | dict | 6 |
| `TACTICAL_TERRAIN` | 3367 | dict | 7 |
| `TACTICAL_GLOBAL` | 3383 | list | 1 |
| `INFLUENCE_GAIN` | 3391 | dict | 4 |
| `HOLDING_KEYWORDS` | 3435 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3459 | dict | 4 |
| `CUNNING_EXTORT` | 3484 | int | 3000 |
| `CUNNING_EXTORT_ENDORSED` | 3485 | int | 5000 |
| `CUNNING_DOUBT` | 3486 | int | 1 |
| `INDUSTRY_CONDEMN_PAY` | 3489 | int | 4000 |
| `ENVOY_OUTCOMES` | 3490 | dict | 5 |
| `ACTIONS` | 3517 | dict | 25 |
| `DEPRECATED_ACTIONS` | 3752 | dict | 2 |
| `TREATIES` | 3757 | dict | 5 |
| `ALLIANCE_MAX_MEMBERS` | 3766 | dict | 6 |
| `ALLIANCE_RULES` | 3768 | list | 5 |
| `EDICT_STREAK_TURNS` | 3783 | int | 5 |
| `DURESS_SOURCES` | 3786 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3788 | int | 50 |
| `DECLINE` | 3795 | bool | True |
| `DECLINE_ERA` | 3796 | str | 'Collapse' |
| `DECLINE_RENOWN` | 3797 | int | 40 |
| `DECLINE_TABLE` | 3798 | dict | 10 |
| `DECLINE_START` | 3811 | int | 1 |
| `EDICT_UNIQUE` | 3814 | bool | True |
| `EDICT_UNIQUE_RULE` | 3819 | str | "Sovereign Standing, Monument and Wonder |
| `IMPERIUM_PCT` | 3830 | int | 50 |
| `EDICTS` | 3833 | dict | 9 |
| `BANDIT_BEHAVIOR` | 3851 | dict | 9 |
| `PURSUIT_UPKEEP_BY_TYPE` | 3875 | dict | 3 |
| `UPKEEP_TRACKS` | 3883 | dict | 3 |
| `pursuit_upkeep` | 3890 | function |  |
| `ARMY_UPKEEP_NOTE` | 3901 | str | "Net Army Supply = the sum of each Army' |
| `COSTS` | 3905 | dict | 12 |
| `COUNCIL_DOMAIN` | 3929 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 3930 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 3935 | dict | 4 |
| `MUSTER_PHASE_ACTIONS` | 3941 | int | 1 |
| `VOTE_BY_DOMAIN` | 3944 | bool | True |
| `ENVOY_PHASE_SPRING` | 3948 | NoneType |  |
| `FORUM_DOMAIN` | 3949 | NoneType |  |
| `FORUM_ACTIONS` | 3950 | int | 1 |
| `PHASES` | 3951 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 3952 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 3956 | tuple | 2 |
| `STARTING_TREASURY` | 3957 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 3964 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 3965 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 3967 | bool | True |
| `SETUP_CAPITAL_PICKS` | 3968 | int | 1 |
| `SETUP_HAMLET_PICKS` | 3969 | int | 1 |
| `SETUP_HAMLET_STARTER` | 3970 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 3971 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 3972 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 3976 | int | 0 |
| `HAMLET_REPEATABLE` | 3978 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 3979 | str | 'Common Land' |
| `HAMLET_ONLY` | 3981 | tuple | 1 |
| `HAMLET_ONLY_TEXT` | 3982 | str | 'Manor House' |
| `AGES` | 3988 | dict | 5 |
| `AGE_YEAR_SEASON` | 3995 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 3998 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 3999 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 4000 | int | 4 |
| `BOARD_SIZES` | 4002 | dict | 3 |
| `SIEGE_CALCULUS` | 4008 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 4019 | dict | 2 |
| `PO_GLOSS_TERMS` | 4045 | list | 18 |
| `NAME_DISPLAY` | 4064 | dict | 144 |
| `TIER_DISPLAY` | 4116 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4122 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4129 | str | 'Authority' |
| `display_score` | 4139 | function |  |
| `ALIASES` | 4149 | dict | 147 |
| `display` | 4159 | function |  |
| `display_tags` | 4164 | function |  |
| `display_tier` | 4178 | function |  |
| `display_text` | 4200 | function |  |
| `TIMING_LABELS` | 4228 | dict | 7 |
| `LEADIN_RE` | 4238 | Pattern |  |
| `leadin_split` | 4241 | function |  |
| `leadin_wrap` | 4257 | function |  |
| `display_list` | 4262 | function |  |
| `display_md` | 4272 | function |  |
| `display_html` | 4279 | function |  |
| `display_obj` | 4291 | function |  |
| `undisplay` | 4304 | function |  |
| `verify_aliases` | 4313 | function |  |
| `BANDIT_FACES` | 4337 | int | 10 |
| `BANDIT_CUNNING_MIN` | 4338 | int | 10 |
| `die_table_ranges` | 4341 | function |  |
| `die_table_rows` | 4349 | function |  |
| `die_table_text` | 4357 | function |  |
| `die_table_lookup` | 4365 | function |  |
| `die_table_verify` | 4372 | function |  |
| `die_table_weights` | 4391 | function |  |
| `BANDIT_CUNNING_TABLE` | 4401 | dict | 4 |
| `bandit_cunning_ranges` | 4408 | function |  |
| `bandit_cunning_rows` | 4409 | function |  |
| `bandit_cunning_lookup` | 4410 | function |  |
| `bandit_cunning_text` | 4412 | function |  |
| `BANDIT_TACTIC_TABLE` | 4419 | dict | 6 |
| `BANDIT_TACTICS` | 4427 | list | 6 |
| `bandit_tactic_ranges` | 4429 | function |  |
| `bandit_tactic_rows` | 4430 | function |  |
| `bandit_tactic_lookup` | 4431 | function |  |
| `verify_bandit_tables` | 4434 | function |  |
| `RENOWN_MAX` | 4526 | int | 40 |
| `RENOWN_PER_TURN` | 4527 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 4528 | int | 1 |
| `DOMAIN_MAX` | 4533 | int | 21 |
| `AI_DOMAIN_POINTS` | 4540 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 4542 | list | 8 |
| `AI_FAITH_AVOID` | 4553 | list | 5 |
| `AI_STYLE` | 4576 | dict | 3 |
| `AI_ARCHETYPE` | 4602 | dict | 8 |
| `AI_PO_GOLD` | 4616 | int | 800 |
| `AI_MUSTER` | 4618 | dict | 3 |
| `AI_DIPLOMACY` | 4620 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 4633 | dict | 19 |
| `AI_TEMPERAMENT` | 4721 | dict | 15 |
| `FACTION_NAMES` | 5088 | dict | 58 |
| `FACTION_TERM` | 5096 | tuple | 2 |
| `faction_body` | 5102 | function |  |
| `GLOSSARY_CATEGORIES` | 5143 | list | 19 |
| `WIKI_NOLINK` | 5176 | list | 6 |
| `GLOSSARY_SEE` | 5185 | dict | 115 |
| `COND_UPKEEP_FACTOR` | 5233 | float | 0.5 |
| `holding_combat_tags` | 5250 | function |  |
| `holding_upkeep` | 5399 | function |  |
| `holding_domain` | 5412 | function |  |
| `HOLDING_SIM` | 5431 | dict | 152 |
| `AI_PROFILES` | 5443 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5468 | list | 3 |
| `ESCALATION` | 5473 | dict | 13 |
| `CLAIM_DISPLAY` | 5536 | dict | 38 |
| `SEASONAL_ECONOMY` | 5599 | dict | 12 |

## 4. Build steps — `CE\build_all_CE.bat`

| Label | Line | Scripts | Echo |
|---|---|---|---|
| `:maps` | 279 | `build_mapapp.py` | --- Map generator app ---; skipped - build_mapapp.py not ported |
| `:cards` | 299 | `generate_cards.py` | --- Cards ---; skipped - generate_cards.py not ported |
| `:docs` | 314 | `md_to_docx.py`, `combat_sheet.py`, `spec_tree_sheet.py`, `playstyle_reference.py`, `pursuit_tiles.py`, `gen_layout.py`, `render_tree.py`, `svg_to_pdf.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `gen_layout_roots.py`, `gen_settlement_board.py`, `faq_export.py`, `host_sheet.py`, `table_aids.py`, `holding_tree_sheet.py`, `monument_tracks_sheet.py`, `track_cards.py` | --- Docs ---; Rules - with Holdings, Equipment, Factions, glossary, index...; Combat quick-reference sheet...; Specialization trees...; Playstyle reference...; Pursuit ward-tiles...; Pursuit tech tree |
| `:wiki` | 364 | `build_wiki.py` | --- Wiki ---; skipped - build_wiki.py not ported; skipped - wiki_markers.py not ported, build_wiki imports it; skipped - %RULES_MD% not found; Wiki build FAILED - skipping repo push.; Syncing into %WI |
| `:pushrepo` | 419 | `repo_map.py` | --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---; Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a; large file can't be committed without LFS. Install once, then re-run. |
| `:end` | 500 | — | Done (CHANNEL=%CHANNEL%). |
| `:board` | 510 | `build_board.py` | --- Board ---; skipped - build_board.py not ported; Board -^> %BOARD_OUT% |
| `:tactical` | 529 | `build_board.py` | --- Tactical board ---; skipped - build_board.py not ported; Tactical board -^> %TAC_OUT% |
| `:lore` | 551 | `gen_cultures.py`, `gen_intro.py`, `gen_draft.py`, `gen_pdf.py`, `gen_book_json.py` | --- Lore (world documents from renown_worldlore.py) ---; skipped - %DIR_LORE%\gen_cultures.py not ported; Lore -^> %LORE_OUT% |

## 5. Rules markers — `CE\RULES_push_simple.md`

- **{{TABLE}}** (33): `edicts`, `eras`, `timers`, `seasons`, `ages`, `domain_board`, `net_influence`, `envoy_outcomes`, `influence_gain`, `treaties`, `settlements`, `holding_costs`, `infra_tiers`, `infrastructure`, `build_timers`, `public_order`, `po_modifiers`, `decline`, `trade_rules`, `terrain`, `retinues`, `tactic_matrix`, `siege_calculus`, `bandits_by_era`, `bandit_cunning`, `bandit_armaments_hardcore`, `bandit_tactics`, `holdings`, `weapons`, `ranged`, `shields`, `armor`, `factions`
- **{{GLOSSARY}}** (18): `Reading the Rules`, `Turn & Phases`, `Domains & Scoring`, `Envoys & Voting`, `Actions`, `Treaties`, `Settlements & Holdings`, `Public Order`, `Treasury & Trade`, `Map & Range`, `Army States`, `Battle Structure`, `Equipment Keywords`, `Loadout Unlocks`, `War`, `World`, `Holding Keywords`, `Equipment Tiers`
- **{{ACTIONS}}** (5): `Diplomacy`, `Prowess`, `Cunning`, `Piety`, `Industry`
- **{{LIST}}** (1): `ALLIANCE_RULES`
- **{{TERM}}** (12): `Domain Point`, `Prepared [Action] X`, `Pursuit`, `Mastery Chain`, `Supply`, `Craft`, `Speed X`, `Presence`, `Garrison`, `Blocked`, `Seize the Initiative`, `Outlaw Country`
- **{{IDX}}** (33): `Era`, `Empire Phase`, `Diplomacy Phase`, `Muster Phase`, `Works Phase`, `Envoy Phase`, `Council Phase`, `Rest Phase`, `Intrigue Phase`, `Tally Phase`, `Season`, `Age`, `Max Influence`, `Negotiate`, `Settlement`, `Hamlet`, `Infrastructure`, `Primitive`, `Developed`, `Sophisticated`, `Prodigious`, `Wondrous`, `Wonder`, `Treasury`, `Revenue`, `Decline`, `Trade Agreement`, `Army`, `Garrison`, `Lay Siege`, `Capture`, `Sack`, `Bandit Camp`
- **{{VAL}}** (102): `AGE_YEAR_SEASON`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAP_THR`, `CHAIN_TERM`, `COUNCIL_DOMAIN`, `DECLINE_ERA`, `DECLINE_RENOWN`, `DOMAIN_BOARD.innate_influence_own_envoys.Untested`, `DOMAIN_POINTS_PER_TURN`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ERAS.Ascension.rank`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Eminence.rank`, `ERAS.Founding.diplomacy_agreements`, `ERAS.Founding.rank`, `ERAS.Founding.renown`, `ERAS.Zenith.rank`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDING_BUILD_TEXT`, `INFRASTRUCTURE.Cathedral.empire_bonus`, `INFRASTRUCTURE.Library.requirement`, `INFRASTRUCTURE.Magistrate's Hall.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PO_MAX`, `PO_MIN`, `RENOWN_PER_TURN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Sergeant.to_hit`, `ROUT_THR`, `SACK_EXTORT_PER_TIER`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.holding_upkeep.Holding`, `SEASONAL_ECONOMY.holding_upkeep.Monument`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.Hamlet.tax_income`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENTS.Metropolis.reach`, `SETTLEMENTS.Village.reach`, `SETTLE_MIN_RANGE`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SHUTTER_TERM`, `SIEGE_CALCULUS.Lay Siege.floor`, `SPOILS_OF_WAR_PLAYER`, `STANDING_RANK.Untested`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `STARTING_TURN_PHASE_OPENER`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `UPRISING_COOLDOWN`, `VASSAL_INFLUENCE_TAKE`, `VASSAL_SPRING_EXTORT`, `WARD_RULE`, `WEALTH_EDICT_GOLD`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`
- **docx_tables.REGISTRY** (36): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `decline`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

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
| 228 | ### Domain Identities & Traits |
| 234 | # Actions & Voting |
| 236 | ## Action Mechanics |
| 238 | ### Sending an Envoy |
| 242 | ### Resolving an Envoy |
| 258 | ### Envoy Resolution Table |
| 278 | ## Influence |
| 286 | ## Diplomacy Actions |
| 295 | ## Prowess Actions |
| 301 | ## Cunning Actions |
| 305 | ## Piety Actions |
| 309 | ### Rule: Wavering Devotion |
| 313 | ## Industry Actions |
| 317 | ### Rule: Industry of Peace |
| 325 | # Diplomacy & Treaties |
| 327 | ### Treaties & Alliances |
| 335 | ### Negotiate |
| 351 | ### Vassalization |
| 371 | # Empire Building |
| 373 | ## Settlements |
| 379 | ### Settlement Wards |
| 383 | ### Chartering Settlements |
| 389 | ### Settlement Reach |
| 393 | ### Hamlets |
| 397 | ## Holdings & Mastery Chains |
| 412 | ### Scope |
| 422 | ## Infrastructure |
| 446 | # Economy |
| 448 | ## Public Order |
| 460 | ### Innate Public Order Modifiers |
| 466 | ## Treasury & Upkeep |
| 492 | ### Insolvency & Bankruptcy |
| 508 | ### Decline{{IDX:Decline}} |
| 515 | ## Trade & Income |
| 517 | ### Who Can Trade |
| 529 | ### Income Types |
| 537 | # Map & Movement |
| 539 | ## Territory & Terrain |
| 549 | ## Movement |
| 555 | ### Rule: Commanding Presence |
| 567 | # Armies |
| 569 | ### Armies Overview |
| 573 | ### Garrisons |
| 577 | ### Mustering |
| 587 | ### Blocked Armies |
| 593 | # Battles & Sieges |
| 595 | ## Battles |
| 599 | ### Beginning a Battle |
| 605 | ### The Skirmish Steps |
| 623 | ### Ending a Battle |
| 630 | ### Tactic Matrix |
| 640 | ## Siege Warfare |
| 645 | ### Siege Timer |
| 651 | ### Beginning a Siege |
| 661 | ### Resolving a Siege |
| 673 | ### Breaking off a Siege |
| 679 | # Bandits |
| 681 | ### Outlaw Country |
| 705 | ### Growing Bandit Camps |
| 711 | ### Bandit Rules |
| 725 | ### Bandit Army Behavior |
| 739 | ### Hardcore |
| 760 | ### Bandit Options |
| 771 | ### Attacking a Bandit Camp |
| 781 | # Holdings |
| 789 | # Equipment |
| 791 | ## Melee Weapons |
| 795 | ## Ranged Weapons |
| 799 | ## Shields |
| 803 | ## Armor |
| 809 | # Factions |
| 813 | # Index |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (75): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `domainBoard`, `publicOrder`, `domainBoardFx`, `rank`, `poByEra`, `wikiBase`, `wikiHome`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `scoreTerm`, `factionTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `sprites`, `efx`, `kwRules`

Python: `load`:27, `strip_md`:34, `has_cond`:79, `to_int`:82, `classify`:85, `_iv`:162, `envoy_fx`:163, `combine_parts`:309, `combine_effects`:350, `rules_payload`:354, `tree_payload`:413, `parse_effects`:447, `parse_mreq`:465, `classify_req_token`:473, `build`:482, `font_faces`:587, `_pursuit_term_template`:612, `render_html`:620, `_style_js`:628, `place_names_payload`:639, `sprite_payload`:660, `find_mapgen`:683, `_board_template`:698, `check_rules`:712, `_val`:843, `council_heading`:852, `rules_section`:856, `phase_steps`:875, `battle_data`:892, `bandit_loadouts`:914, `effects_report`:968, `_esc_find_csv`:999, `esc_payload`:1012, `main`:1095

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:361, REALM: the play surface :15_realm.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1, NEGOTIATE (Dec 1 2026): one offer, the same everywhere :18_negotiate.js:1, THE HIGHEST BIDDER (Heritage; Dec 2 2026) :18_negotiate.js:203,  :40_realm_data.js:305, Inspect tool :60_map.js:343, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:79, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:174, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, UNDO / REDO :90_app.js:1, ACTIVITY LOG :90_app.js:43, GAME: save · load · new :90_app.js:102, HOVER KEYWORDS :90_app.js:153

JS functions (1761, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:23 dispScore:00_core.js:26 presR:00_core.js:44 presRof:00_core.js:46 POB:00_core.js:49 poNum:00_core.js:50 efxOf:00_core.js:63 hitOf:00_core.js:64 facHit:00_core.js:65 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:34 lockOn:10_table.js:41 claimOf:10_table.js:42 mine:10_table.js:43 myClaimP:10_table.js:44 canEdit:10_table.js:45 boardEndOn:10_table.js:47 TB:10_table.js:48 seatFloor:10_table.js:50 tSeats:10_table.js:51 tTimer:10_table.js:52 tTurn:10_table.js:53 tBegun:10_table.js:54 tPhase:10_table.js:55 PT:10_table.js:57 tCur:10_table.js:58 tCurW:10_table.js:59 sameP:10_table.js:60 meP:10_table.js:61 canAct:10_table.js:62 seatMap:10_table.js:65 seated:10_table.js:69 isSpring:10_table.js:70 seasonPh:10_table.js:74 councilActNow:10_table.js:75 councilDomNow:10_table.js:76 councilOff:10_table.js:77 hostP:10_table.js:78 voteOrd:10_table.js:83 tOrder:10_table.js:85 canHost:10_table.js:86 seatsLocked:10_table.js:88 tStand:10_table.js:91 eraRec:10_table.js:92 diploInf:10_table.js:93 diploCap:10_table.js:94 eraActions:10_table.js:95 envActions:10_table.js:99 envSlots:10_table.js:102 endorsedBonus:10_table.js:108 slotLabel:10_table.js:112 slotOpen:10_table.js:113 withSlots:10_table.js:114 boardFx:10_table.js:119 fxOf:10_table.js:132 inProvinceOf:10_table.js:134 provFx:10_table.js:137 supCut:10_table.js:140 scopeOk:10_table.js:142 sgn:10_table.js:143 fxLabel:10_table.js:144 atWarPair:10_table.js:164 opposeBlock:10_table.js:165 domAsFx:10_table.js:173 innateParts:10_table.js:174 modSum:10_table.js:180 innateInf:10_table.js:182 capPer:10_table.js:184 voteCap:10_table.js:185 inflPool:10_table.js:188 personalEnvoys:10_table.js:189 councilEnvoys:10_table.js:190 tOutcome:10_table.js:191 outText:10_table.js:193 tPlan:10_table.js:196 missionWhy:10_table.js:214 domStarted:10_table.js:217 whisperEligibleEnvoys:10_table.js:218 tSim:10_table.js:221 performEval:10_table.js:317 comboEval:10_table.js:323 failPassFx:10_table.js:335 condFailFx:10_table.js:336 inviteHolders:10_table.js:341 inviteOf:10_table.js:347 actionsOf:10_table.js:348 actReqFlag:10_table.js:350 actInfoHTML:10_table.js:354 buildCostOf:10_table.js:368 minBuildCost:10_table.js:375 actCost:10_table.js:377 domCost:10_table.js:381 addFaith:10_table.js:382 alliedP:10_table.js:383 allyGroup:10_table.js:384 topPair:10_table.js:385 actDoubt:10_table.js:388 followMove:10_table.js:394 musterOpts:10_table.js:476 runMuster:10_table.js:486 costTag:10_table.js:506 fxFull:10_table.js:509 fxShort:10_table.js:510 buildOpts:10_table.js:511 buildPlaces:10_table.js:520 buildTarget:10_table.js:525 runBuild:10_table.js:528 improveOpts:10_table.js:533 expandOpts:10_table.js:539 expandEraWhy:10_table.js:547 runExpand:10_table.js:548 runImprove:10_table.js:554 runSettle:10_table.js:561 industryOpen:10_table.js:567 expediteWhy:10_table.js:572 repairOpts:10_table.js:574 runRepair:10_table.js:577 settName:10_table.js:583 warOnFac:10_table.js:586 milJoin:10_table.js:592 warBreach:10_table.js:597 warOn:10_table.js:600 grandVizier:10_table.js:604 tributeShieldOf:10_table.js:608 tributeShielded:10_table.js:609 pfSpec:10_table.js:611 pfHardFlags:10_table.js:612 pfTargets:10_table.js:632 pfSubs:10_table.js:645 pfSubLabel:10_table.js:646 evTxt:10_table.js:648 insteadFx:10_table.js:653 actDom:10_table.js:654 pfActs:10_table.js:655 pfInsteadSrc:10_table.js:657 pfForm:10_table.js:658 boardCounts:10_table.js:695 pendingOf:10_table.js:697 apLines:10_table.js:699 resolveEnvoy:10_table.js:702 campTgt:10_table.js:778 campExtort:10_table.js:779 autoRes:10_table.js:780 resolveNext:10_table.js:783 tApply:10_table.js:785 recAct:10_table.js:798 actTgtName:10_table.js:800 allActs:10_table.js:801 actsAt:10_table.js:806 actLine:10_table.js:807 realmActsHTML:10_table.js:808 tNext:10_table.js:815 tSetPhase:10_table.js:816 tRestartPhase:10_table.js:820 tAdd30:10_table.js:825 dpGained:10_table.js:829 dpRoom:10_table.js:832 grantDP:10_table.js:834 restOpen:10_table.js:838 dpOwed:10_table.js:840 tEndTurn:10_table.js:841 setSeats:10_table.js:865 tAutoSeat:10_table.js:870 tSig:10_table.js:876 tName:10_table.js:879 tVoteTxt:10_table.js:880 envBadges:10_table.js:881 innateTxt:10_table.js:887 tOutCls:10_table.js:889 tPerformHtml:10_table.js:890 summaryLines:10_table.js:913 chronOn:10_table.js:930 chron:10_table.js:931 chronSnap:10_table.js:934 chronTick:10_table.js:941 chronDate:10_table.js:951 empireChecklistHTML:10_table.js:952 treeSave:10_table.js:963 mapRaws:10_table.js:974 refRawAvail:10_table.js:977 refCulture:10_table.js:983 refAvail:10_table.js:984 treeHTML:10_table.js:987 infraTreeHTML:10_table.js:1066 rulebookHTML:10_table.js:1097 linkifyRules:10_table.js:1100 renderReference:10_table.js:1104 tCountdown:10_table.js:1119 applyTheme:10_table.js:1135 applySkin:10_table.js:1147 doFire:15_realm.js:8 patch:15_realm.js:16 rlCommit:15_realm.js:23 pOf:15_realm.js:24 standingPhaseActions:15_realm.js:25 holdingEpActions:15_realm.js:30 eurekaKey:15_realm.js:35 eurekaCut:15_realm.js:36 eurekaOn:15_realm.js:37 eurekaAction:15_realm.js:38 buildTimersOf:15_realm.js:40 cutBuildTimer:15_realm.js:46 activeCipherTimers:15_realm.js:51 cipherTimerResolve:15_realm.js:57 empWin:15_realm.js:63 empireHoldingHTML:15_realm.js:64 whisperGateHTML:15_realm.js:97 forgeRetryHTML:15_realm.js:101 courierDeferHTML:15_realm.js:105 rlOpen:15_realm.js:170 rlToggle:15_realm.js:171 renderTable:15_realm.js:176 seasonPlateHTML:15_realm.js:199 seasonDock:15_realm.js:203 seasonHerald:15_realm.js:212 renderRealmMap:15_realm.js:218 domCells:15_realm.js:230 realmTableHTML:15_realm.js:236 spectating:15_realm.js:277 miniCardHTML:15_realm.js:289 phaseCardHTML:15_realm.js:299 empireSummaryHTML:15_realm.js:358 dockCard:15_realm.js:374 dockHTML:15_realm.js:375 envoyQueueHTML:15_realm.js:457 inflPaneHTML:15_realm.js:479 inflCardHTML:15_realm.js:491 declInviteHTML:15_realm.js:511 drawersHTML:15_realm.js:551 turnLogItems:15_realm.js:563 turnLogHTML:15_realm.js:583 realmTimersBrief:15_realm.js:592 yourMoveHTML:15_realm.js:598 declActs:15_realm.js:610 awaySnap:15_realm.js:617 awaySeen:15_realm.js:618 awayHTML:15_realm.js:620 turnDeltaHTML:15_realm.js:636 edictProgress:15_realm.js:644 edictTrackHTML:15_realm.js:653 mcRelHTML:15_realm.js:660 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 resolveOpen:16_tally.js:13 intrigueKinds:16_tally.js:15 intrigueSilenced:16_tally.js:24 whisperPending:16_tally.js:25 intrigueRun:16_tally.js:27 tallyRun:16_tally.js:38 envLabel:16_tally.js:61 tsId:16_tally.js:62 tRow:16_tally.js:63 envSel:16_tally.js:64 amtSel:16_tally.js:65 intrigueHTML:16_tally.js:66 tallyHTML:16_tally.js:94 inTurn:16_tally.js:109 selVal:16_tally.js:110 tallyTurn:16_tally.js:125 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsDealsOnly:17_diplo_step.js:12 dsCap:17_diplo_step.js:13 dsWho:17_diplo_step.js:14 dsAgreed:17_diplo_step.js:15 dsUsed:17_diplo_step.js:16 dsPartner:17_diplo_step.js:17 dsDone:17_diplo_step.js:18 dsAllDone:17_diplo_step.js:19 dsTreaties:17_diplo_step.js:21 dsTypes:17_diplo_step.js:29 dsFlag:17_diplo_step.js:32 dsSnap:17_diplo_step.js:34 dsRestore:17_diplo_step.js:37 dsCourt:17_diplo_step.js:41 dsCourtRefund:17_diplo_step.js:44 dsEmb:17_diplo_step.js:47 dsFailable:17_diplo_step.js:48 dsEmbDue:17_diplo_step.js:49 dsFail:17_diplo_step.js:50 applyTreaty:17_diplo_step.js:54 dsEnds:17_diplo_step.js:62 dsWarTargets:17_diplo_step.js:67 dsWar:17_diplo_step.js:69 dsClose:17_diplo_step.js:73 dsLog:17_diplo_step.js:74 dsOffer:17_diplo_step.js:75 dsAccept:17_diplo_step.js:77 dsEnd:17_diplo_step.js:88 dsEmbHTML:17_diplo_step.js:95 diploStepHTML:17_diplo_step.js:101 aiDiploStep:17_diplo_step.js:143 negBlank:18_negotiate.js:14 negs:18_negotiate.js:15 negDeals:18_negotiate.js:16 negPays:18_negotiate.js:17 negTurnsLeft:18_negotiate.js:20 negSettsOf:18_negotiate.js:22 negArmiesOf:18_negotiate.js:23 negArmyNear:18_negotiate.js:25 negSignOpts:18_negotiate.js:28 negEndOpts:18_negotiate.js:29 negSideProblems:18_negotiate.js:31 negProblems:18_negotiate.js:40 negHasTerms:18_negotiate.js:46 negSideTxt:18_negotiate.js:48 negText:18_negotiate.js:51 negMoveArmy:18_negotiate.js:56 negApply:18_negotiate.js:61 negPayments:18_negotiate.js:77 negAllies:18_negotiate.js:86 negAllyUsed:18_negotiate.js:87 negSiegeKey:18_negotiate.js:88 negSiegeTimer:18_negotiate.js:89 negOffer:18_negotiate.js:90 negOpenFor:18_negotiate.js:92 negAccept:18_negotiate.js:93 negDecline:18_negotiate.js:102 negLapse:18_negotiate.js:105 negSackValue:18_negotiate.js:109 aiDealOK:18_negotiate.js:110 aiSiegeOffer:18_negotiate.js:117 aiNegTick:18_negotiate.js:122 negSiegeDue:18_negotiate.js:128 negDraft:18_negotiate.js:136 negEditorHTML:18_negotiate.js:137 negSetPath:18_negotiate.js:153 negDockHTML:18_negotiate.js:166 hbWindow:18_negotiate.js:208 isHB:18_negotiate.js:210 hbBid:18_negotiate.js:211 hbBest:18_negotiate.js:212 hbPatron:18_negotiate.js:215 hbSign:18_negotiate.js:216 hbLapse:18_negotiate.js:218 hbBreak:18_negotiate.js:219 aiHBBid:18_negotiate.js:222 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:44 dedupeIds:20_state.js:70 activeBoard:20_state.js:72 reindex:20_state.js:73 pActive:20_state.js:86 dmgMark:20_state.js:88 dmgSrc:20_state.js:89 dmgSrcOf:20_state.js:90 chainOK:20_state.js:92 ignHas:20_state.js:96 flagState:20_state.js:97 ignBtn:20_state.js:102 ignNote:20_state.js:105 unlockStatus:20_state.js:111 nameHit:20_state.js:122 missTxt:20_state.js:123 recomputePC:20_state.js:125 buildTimerMod:20_state.js:130 timerMod:20_state.js:131 withBuildMod:20_state.js:138 pursuitBaseTime:20_state.js:139 infraBaseTime:20_state.js:140 repairTime:20_state.js:142 pursuitBuildTime:20_state.js:143 infraBuildTime:20_state.js:144 buildNote:20_state.js:145 settBaseTime:20_state.js:146 settBuildTime:20_state.js:147 itm:20_state.js:148 infraOn:20_state.js:149 shutToggle:20_state.js:152 shutUpkeep:20_state.js:156 checkinAct:20_state.js:162 gameStarted:20_state.js:163 glogTurn:20_state.js:167 glogSea:20_state.js:168 glogPush:20_state.js:169 glogSync:20_state.js:173 insolvent:20_state.js:176 tGold:20_state.js:178 boardOwnerName:20_state.js:183 empTimers:20_state.js:187 empEconomy:20_state.js:188 empEdicts:20_state.js:195 empPO:20_state.js:196 immuneStrainIn:20_state.js:210 siegeStrains:20_state.js:214 endMax:20_state.js:216 capEnd:20_state.js:217 effStrained:20_state.js:218 empArmies:20_state.js:219 endRow:20_state.js:226 boardEndTurn:20_state.js:229 stepRealmTimer:20_state.js:233 siegeFatigue:20_state.js:236 siegeRouts:20_state.js:243 tickRealm:20_state.js:259 expireBlocks:20_state.js:263 expireBlocksTimed:20_state.js:264 restArmies:20_state.js:268 unstrainLifted:20_state.js:270 empirePhase:20_state.js:271 tickTimers:20_state.js:308 facTypeBonus:20_state.js:317 pursuitUpkeep:20_state.js:320 withBoard:20_state.js:323 setOnline:20_state.js:339 clone:20_state.js:349 jeq:20_state.js:350 isObj:20_state.js:351 merge3:20_state.js:353 splitD:20_state.js:362 joinD:20_state.js:368 save:20_state.js:394 saveIfDirty:20_state.js:402 editing:20_state.js:437 cvar:20_state.js:457 fmt:20_state.js:458 cap:20_state.js:459 settUnbuilt:20_state.js:463 unbuiltMeta:20_state.js:464 settMeta:20_state.js:465 pinSettCell:20_state.js:466 settExpand:20_state.js:467 settFinish:20_state.js:468 settTier:20_state.js:471 occupants:20_state.js:472 hamletOK:20_state.js:473 hamletRoot:20_state.js:476 hamletFits:20_state.js:479 effList:20_state.js:488 effLabel:20_state.js:493 exemptionsOf:20_state.js:494 wardExemptions:20_state.js:503 isFreeRider:20_state.js:504 wardUse:20_state.js:505 needsChain:20_state.js:515 canPlace:20_state.js:518 hamletRepeat:20_state.js:539 setupHamletOK:20_state.js:542 setupHamletOpts:20_state.js:543 setupRawOK:20_state.js:545 setupHoldFlags:20_state.js:546 capitalSett:20_state.js:560 setCapital:20_state.js:561 isCityPlus:20_state.js:563 dbActive:20_state.js:564 standingKey:20_state.js:570 armStanding:20_state.js:571 capBonus:20_state.js:576 eraCapBase:20_state.js:577 eraCap:20_state.js:578 settCount:20_state.js:580 capSrc:20_state.js:581 cityCount:20_state.js:582 eraAllows:20_state.js:584 metroWhy:20_state.js:593 rslug:20_state.js:599 boardFlags:20_state.js:600 onBoard:20_state.js:638 scopeOf:20_state.js:640 realmHolder:20_state.js:641 wonderRacing:20_state.js:643 wonderBuilding:20_state.js:645 wonderStart:20_state.js:646 wonderRace:20_state.js:649 scopeBlock:20_state.js:659 nextTier:20_state.js:664 autoFill:20_state.js:666 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:188 tip:30_empire.js:190 itemRow:30_empire.js:191 flash:30_empire.js:201 addInfraByName:30_empire.js:203 placeHolding:30_empire.js:210 addItem:30_empire.js:231 removeInstance:30_empire.js:242 addPursuitByName:30_empire.js:243 moveInstance:30_empire.js:244 infraReqToks:30_empire.js:260 infraTokStatus:30_empire.js:266 infraReqStatus:30_empire.js:280 infraValid:30_empire.js:285 infraActive:30_empire.js:292 infraReqLinesHTML:30_empire.js:293 masteryInfraToks:30_empire.js:297 masteryInfraHTML:30_empire.js:298 annotReqTok:30_empire.js:305 optionMet:30_empire.js:310 reqStatus:30_empire.js:318 instStatus:30_empire.js:325 chainLine:30_empire.js:332 simpleReq:30_empire.js:341 simpleReqHTML:30_empire.js:353 computeEarned:30_empire.js:361 atomEl:30_empire.js:379 FX_CHIP_TEST:30_empire.js:392 fxParts:30_empire.js:393 effectView:30_empire.js:395 atomsBlock:30_empire.js:406 render:30_empire.js:419 renderTopBar:30_empire.js:480 toggleEmpty:30_empire.js:528 sfxNorm:30_empire.js:537 sfxLabel:30_empire.js:538 settFx:30_empire.js:547 settFxPanel:30_empire.js:570 renderPursuitBoard:30_empire.js:577 wardPiles:30_empire.js:689 wardGrid:30_empire.js:701 unitFor:30_empire.js:728 tryMove:30_empire.js:733 scrollHost:30_empire.js:767 dropTargetAt:30_empire.js:768 clearDropHL:30_empire.js:776 armDrag:30_empire.js:777 beginDrag:30_empire.js:794 dragMove:30_empire.js:808 dragEnd:30_empire.js:820 herPicker:30_empire.js:829 factionFree:30_empire.js:843 setFaction:30_empire.js:847 facGearFlags:30_empire.js:856 armyTokHolder:30_empire.js:863 armyTokNamed:30_empire.js:864 factionFlags:30_empire.js:865 cultureFactions:30_empire.js:883 facOffered:30_empire.js:891 facPicker:30_empire.js:893 culSelectHTML:30_empire.js:911 domStripe:30_empire.js:917 cultureOf:30_empire.js:919 holdDom:30_empire.js:920 cultureSet:30_empire.js:924 cultureKeep:30_empire.js:929 cultureInfra:30_empire.js:932 derivedCulture:30_empire.js:937 nameCulture:30_empire.js:939 usedSettNames:30_empire.js:941 genPlaceName:30_empire.js:942 nameSett:30_empire.js:948 nameAllSetts:30_empire.js:950 renderFaction:30_empire.js:951 dukeCtl:30_empire.js:961 timerCtl:30_empire.js:962 placementSelect:30_empire.js:968 contribAcc:30_empire.js:983 contribChips:30_empire.js:986 accChips:30_empire.js:987 pursuitDetail:30_empire.js:995 quickChip:30_empire.js:1019 buildsIntoRow:30_empire.js:1023 nextLinksHTML:30_empire.js:1025 pursuitTable:30_empire.js:1033 pursuitCard:30_empire.js:1060 renderInfraSection:30_empire.js:1153 infraStacks:30_empire.js:1209 infraSummaryEl:30_empire.js:1218 armyUnlocks:30_empire.js:1230 unlockedShieldTiers:30_empire.js:1265 tierOK:30_empire.js:1269 gloss:30_empire.js:1270 glossLookup:30_empire.js:1279 openModal:30_empire.js:1289 closeModal:30_empire.js:1293 dispTags:30_empire.js:1295 kwChipHTML:30_empire.js:1298 esc:30_empire.js:1299 inspectKeyword:30_empire.js:1300 inspectItem:30_empire.js:1322 itemBodyHtml:30_empire.js:1331 optionList:30_empire.js:1349 secondaryOptions:30_empire.js:1366 secondaryValue:30_empire.js:1375 setSecondary:30_empire.js:1376 secondaryField:30_empire.js:1377 loadoutFields:30_empire.js:1386 canDualWield:30_empire.js:1406 weaponForbids:30_empire.js:1408 fixWeaponNotes:30_empire.js:1410 renderArmy:30_empire.js:1413 armyCard:30_empire.js:1446 reqMet:30_empire.js:1541 lanceOnlyOK:30_empire.js:1545 weaponUnlockMet:30_empire.js:1546 moraleBase:30_empire.js:1548 importRules:30_empire.js:1551 armyKitToks:30_empire.js:1558 armyImportSupply:30_empire.js:1566 armyUpkeep:30_empire.js:1570 armySupplyGross:30_empire.js:1572 musterSupply:30_empire.js:1577 raiseCost:30_empire.js:1579 retinueSwapCharge:30_empire.js:1580 moraleCap:30_empire.js:1583 moraleStanding:30_empire.js:1586 moralePO:30_empire.js:1589 effMorale:30_empire.js:1591 isRouted:30_empire.js:1592 armyVals:30_empire.js:1595 armyStats:30_empire.js:1603 noUpkeepTiers:30_empire.js:1633 holdsActive:30_empire.js:1635 playersWithout:30_empire.js:1637 winterHoldUp:30_empire.js:1641 winterInfraUp:30_empire.js:1642 winterSupply:30_empire.js:1643 calcMetrics:30_empire.js:1644 computeTotals:30_empire.js:1715 poTaxMod:30_empire.js:1746 poUpkeepMod:30_empire.js:1752 taxPlus:30_empire.js:1756 winterTax:30_empire.js:1757 occupyTaxOnly:30_empire.js:1765 settInside:30_empire.js:1766 settTax:30_empire.js:1767 tradeIncome:30_empire.js:1770 tradeOwn:30_empire.js:1771 tradeRaw:30_empire.js:1781 goldBreak:30_empire.js:1795 treasLive:30_empire.js:1815 fmtK:30_empire.js:1817 renderGlog:30_empire.js:1819 goldBreakHTML:30_empire.js:1826 goldBreakTxt:30_empire.js:1830 seasonNet:30_empire.js:1831 declineEra:30_empire.js:1838 syncCollapse:30_empire.js:1839 declineTurn:30_empire.js:1841 declineRow:30_empire.js:1842 declineArmies:30_empire.js:1843 declineGold:30_empire.js:1844 seasonEcon:30_empire.js:1847 seasonBase:30_empire.js:1851 yearBase:30_empire.js:1854 seasonStart:30_empire.js:1856 seaFx:30_empire.js:1859 husbandryGoldFor:30_empire.js:1862 SEASON_DBL_TIER:30_empire.js:1869 tierGoldFor:30_empire.js:1871 seasonDblGold:30_empire.js:1878 SEASON_DBL_TYPE:30_empire.js:1879 boardMetrics:30_empire.js:1880 poCurKey:30_empire.js:1888 poBandName:30_empire.js:1889 poActiveKeys:30_empire.js:1891 poActiveEffects:30_empire.js:1893 poImmune:30_empire.js:1900 poDoubled:30_empire.js:1901 renderPO:30_empire.js:1903 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:60 planSteps:35_plan.js:62 planSort:35_plan.js:63 planAdd:35_plan.js:66 planPanel:35_plan.js:69 planPickHTML:35_plan.js:97 planMarks:35_plan.js:98 planCls:35_plan.js:99 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:53 influenceTotal:40_realm_data.js:58 poModRows:40_realm_data.js:62 totTipSimple:40_realm_data.js:94 totTip:40_realm_data.js:97 epSources:40_realm_data.js:108 topSuz:40_realm_data.js:121 royalMarriage:40_realm_data.js:124 sameAlliance:40_realm_data.js:129 poFloor:40_realm_data.js:132 applyPOFloor:40_realm_data.js:133 epRows:40_realm_data.js:134 poModTotal:40_realm_data.js:150 dpButtons:40_realm_data.js:151 dpNextHTML:40_realm_data.js:155 renderDP:40_realm_data.js:159 dpSpend:40_realm_data.js:162 renderMiniStand:40_realm_data.js:169 renderInfluence:40_realm_data.js:183 renderPOMods:40_realm_data.js:187 siegeState:40_realm_data.js:199 siegeCalc:40_realm_data.js:200 siegeHTML:40_realm_data.js:218 realmTimers:40_realm_data.js:233 timerAddHTML:40_realm_data.js:234 boardTimerRows:40_realm_data.js:238 siegeResolveHTML:40_realm_data.js:244 activeTimersHTML:40_realm_data.js:256 seasonsHTML:40_realm_data.js:262 costsHTML:40_realm_data.js:265 wireDashExtras:40_realm_data.js:268 renderDash:40_realm_data.js:301 domBand:40_realm_data.js:304 mods:40_realm_data.js:307 diplo:40_realm_data.js:312 pk:40_realm_data.js:313 isVassal:40_realm_data.js:315 vassalsOf:40_realm_data.js:316 effPair:40_realm_data.js:317 pairOf:40_realm_data.js:320 pname:40_realm_data.js:321 allianceLabel:40_realm_data.js:322 pboard:40_realm_data.js:323 hasRoad:40_realm_data.js:325 eraRank:40_realm_data.js:328 allianceEra:40_realm_data.js:329 allianceMax:40_realm_data.js:333 allianceMembers:40_realm_data.js:334 allianceRoom:40_realm_data.js:336 allianceOK:40_realm_data.js:338 pairFlags:40_realm_data.js:339 dStatus:40_realm_data.js:347 diploHTML:40_realm_data.js:351 wireDiplo:40_realm_data.js:410 newSide:50_battle.js:7 battle:50_battle.js:8 bq:50_battle.js:10 bqSideKey:50_battle.js:13 bqAdd:50_battle.js:14 bqSideName:50_battle.js:16 bqLoad:50_battle.js:19 sideHex:50_battle.js:22 bqStart:50_battle.js:26 hardcore:50_battle.js:31 banLO:50_battle.js:32 banEquip:50_battle.js:33 banWild:50_battle.js:34 banOpt:50_battle.js:36 banArmyAt:50_battle.js:37 banditArmy:50_battle.js:38 spoilsVs:50_battle.js:45 campStartGold:50_battle.js:46 banditEra:50_battle.js:47 armBandits:50_battle.js:48 sideArmy:50_battle.js:55 blog:50_battle.js:60 d10:50_battle.js:61 seizeForced:50_battle.js:62 facCombat:50_battle.js:65 apMod:50_battle.js:80 sideUnlocks:50_battle.js:84 sideUnlocks0:50_battle.js:86 sideDomains:50_battle.js:93 standingFxOf:50_battle.js:94 hasArmyTok:50_battle.js:99 g2h:50_battle.js:101 g2hPair:50_battle.js:103 r2n:50_battle.js:105 eqWName:50_battle.js:106 eqOptions:50_battle.js:107 eqCode:50_battle.js:121 eqNow:50_battle.js:124 dualOn:50_battle.js:128 eqWeapon:50_battle.js:129 tacAllowedW:50_battle.js:141 tacAllowedW0:50_battle.js:147 tacAllowedT:50_battle.js:153 tacAllowed:50_battle.js:156 fbFirstOK:50_battle.js:160 tacTooEarly:50_battle.js:161 tacOK:50_battle.js:162 tacWhyNot:50_battle.js:163 randomTacticPool:50_battle.js:164 rngShield:50_battle.js:168 sideCalc:50_battle.js:170 pickKey:50_battle.js:364 viewerSide:50_battle.js:365 banditRollTactic:50_battle.js:385 sideSwaps:50_battle.js:389 mdLite:50_battle.js:404 fmtModLong:50_battle.js:406 fmtMod:50_battle.js:409 dieRow:50_battle.js:414 rollNeed:50_battle.js:416 rollHTML:50_battle.js:417 battleSprites:50_battle.js:424 datasheetHTML:50_battle.js:431 tacticPickHTML:50_battle.js:494 whatIf:50_battle.js:528 recFx:50_battle.js:532 woundChance:50_battle.js:535 tacPair:50_battle.js:542 cellMotifs:50_battle.js:551 tacCells:50_battle.js:557 tacCardBody:50_battle.js:558 tacDetailHTML:50_battle.js:573 rollGuideHTML:50_battle.js:586 narrPl:50_battle.js:619 narrDisp:50_battle.js:620 narrate:50_battle.js:621 rollMeta:50_battle.js:627 chronicleHTML:50_battle.js:639 sideHTML:50_battle.js:642 fatigueImmune:50_battle.js:663 fatiguesNow:50_battle.js:665 endLoss:50_battle.js:668 sideNm:50_battle.js:669 bFlow:50_battle.js:674 instantPanic:50_battle.js:718 actionsHTML:50_battle.js:720 battleOwed:50_battle.js:751 battleOutcome:50_battle.js:757 resultHTML:50_battle.js:764 sideTile:50_battle.js:778 onHill:50_battle.js:781 onGrass:50_battle.js:782 seizeDefault:50_battle.js:784 seizeHTML:50_battle.js:785 bCmdHTML:50_battle.js:792 tacEdge:50_battle.js:800 tacticExplainHTML:50_battle.js:806 battleRulesHTML:50_battle.js:820 renderBattle:50_battle.js:824 battleGlanceHTML:50_battle.js:864 incoming:50_battle.js:905 glPush:50_battle.js:910 roll:50_battle.js:911 rollCore:50_battle.js:917 autoApplyCas:50_battle.js:996 cleaveN:50_battle.js:999 addCleave:50_battle.js:1000 ripN:50_battle.js:1001 addRip:50_battle.js:1002 setPendCas:50_battle.js:1004 pendCas:50_battle.js:1005 ripCasN:50_battle.js:1007 applyCasNow:50_battle.js:1008 applyCas:50_battle.js:1010 rollBreak:50_battle.js:1012 brkPending:50_battle.js:1016 rollBreakBtn:50_battle.js:1017 panicOwed:50_battle.js:1020 endSkirmish:50_battle.js:1023 endBattle:50_battle.js:1045 wireBattle:50_battle.js:1117 edictTimerLen:50_battle.js:1179 edictChoices:50_battle.js:1181 edictHeldNow:50_battle.js:1190 edictScored:50_battle.js:1194 edictCount:50_battle.js:1195 edictTotal:50_battle.js:1197 edictOwners:50_battle.js:1198 bumpRenown:50_battle.js:1199 edictRenown:50_battle.js:1201 edictCond:50_battle.js:1208 isLandHex:50_battle.js:1218 realmLand:50_battle.js:1219 sideOf:50_battle.js:1220 sideUncontested:50_battle.js:1221 uncontestedCount:50_battle.js:1225 edictHeld:50_battle.js:1227 edictPend:50_battle.js:1232 edictIsPending:50_battle.js:1233 edictDone:50_battle.js:1235 edictPer:50_battle.js:1237 edictClosed:50_battle.js:1239 edictSpent:50_battle.js:1242 edictTick:50_battle.js:1244 srcKind:50_battle.js:1257 duressCounts:50_battle.js:1258 duressMark:50_battle.js:1259 duressStart:50_battle.js:1264 duressTick:50_battle.js:1267 duressShow:50_battle.js:1274 poModBy:50_battle.js:1278 edictTaken:50_battle.js:1286 edictWatch:50_battle.js:1287 checkEdicts:50_battle.js:1293 edictNewsText:50_battle.js:1306 edictBoardHTML:50_battle.js:1307 wireEdicts:50_battle.js:1337 currentEra:50_battle.js:1351 pMark:50_battle.js:1359 domTrackHTML:50_battle.js:1361 standingEffectsHTML:50_battle.js:1370 renderRenown:50_battle.js:1383 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:62 bfCamp:52_battlefield.js:67 bfBuild:52_battlefield.js:71 bfState:52_battlefield.js:85 bfQ:52_battlefield.js:90 bfQRun:52_battlefield.js:93 bfLeave:52_battlefield.js:97 bfMount:52_battlefield.js:103 bfRefresh:52_battlefield.js:111 bfFrontAdv:52_battlefield.js:117 bfAdvance:52_battlefield.js:118 bfLayout:52_battlefield.js:121 bfLaySig:52_battlefield.js:138 bfUpdate:52_battlefield.js:139 bfGear:52_battlefield.js:157 bfFeedPaint:52_battlefield.js:164 bfToast:52_battlefield.js:168 bfDefLine:52_battlefield.js:174 bfReportFloats:52_battlefield.js:180 bfSeen:52_battlefield.js:186 bfFx:52_battlefield.js:188 W_heal:52_battlefield.js:190 bfAnim:52_battlefield.js:194 bfFloat:52_battlefield.js:196 bfPick:52_battlefield.js:202 bfEffects:52_battlefield.js:212 bfShotTime:52_battlefield.js:263 bfShot:52_battlefield.js:264 autoOn:53_autobattle.js:7 autoSet:53_autobattle.js:8 autoKick:53_autobattle.js:9 autoBusy:53_autobattle.js:10 autoStep:53_autobattle.js:11 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:14 aiNoteHidden:55_ai.js:15 aiNoteShown:55_ai.js:16 aiCashMargin:55_ai.js:22 aiCashOutlook:55_ai.js:23 aiMem:55_ai.js:28 aiRel:55_ai.js:29 aiRelAdd:55_ai.js:30 aiLearn:55_ai.js:32 aiStandSteps:55_ai.js:44 aiPathCfg:55_ai.js:60 aiSeatKnobs:55_ai.js:61 aiLean:55_ai.js:63 aiDPCost:55_ai.js:67 aiPlan:55_ai.js:72 aiTroopRank:55_ai.js:82 aiWantArmies:55_ai.js:84 aiWarFirst:55_ai.js:87 aiTroopChainBias:55_ai.js:89 aiGearChain:55_ai.js:90 aiChainsN:55_ai.js:100 aiExtraChains:55_ai.js:105 aiChainNow:55_ai.js:107 aiChainStand:55_ai.js:110 aiFreeWards:55_ai.js:113 aiReserved:55_ai.js:116 aiNextMonument:55_ai.js:118 aiDoubtMatch:55_ai.js:122 aiStandGoals:55_ai.js:130 aiPickDomain:55_ai.js:142 aiSpendDP:55_ai.js:148 aiCouncilPick:55_ai.js:151 aiEraAllows:55_ai.js:163 aiFoe:55_ai.js:165 aiFriend:55_ai.js:167 aiHoldNet:55_ai.js:172 aiHoldPO:55_ai.js:177 aiHoldValue:55_ai.js:178 aiBuildEcon:55_ai.js:180 aiMonOff:55_ai.js:181 aiFaithFloor:55_ai.js:183 aiBuildPick:55_ai.js:184 aiImprovePick:55_ai.js:189 aiTreatyType:55_ai.js:194 aiWarEdge:55_ai.js:205 aiTributeAsk:55_ai.js:212 aiTributeYield:55_ai.js:213 aiTributeResolve:55_ai.js:214 aiNegPrice:55_ai.js:221 aiNegOffer:55_ai.js:225 aiNegAccept:55_ai.js:228 aiNapBreak:55_ai.js:232 aiWarGoing:55_ai.js:233 aiTreatyAccept:55_ai.js:235 aiApplyTreaty:55_ai.js:246 aiOffensive:55_ai.js:256 aiImportY:55_ai.js:258 aiKit:55_ai.js:264 aiRetStrength:55_ai.js:282 aiGearRank:55_ai.js:284 aiOutfit:55_ai.js:290 aiMoveTargets:55_ai.js:317 aiMovable:55_ai.js:319 aiSpine:55_ai.js:339 aiKitOf:55_ai.js:344 aiHitRate:55_ai.js:346 aiFightValue:55_ai.js:352 aiWinChance:55_ai.js:358 aiHuntOk:55_ai.js:363 aiBeats:55_ai.js:365 aiInstUsed:55_ai.js:368 aiPicked:55_ai.js:370 aiNeedsWard:55_ai.js:372 aiMoveAct:55_ai.js:377 aiActCost:55_ai.js:378 aiBanditRef:55_ai.js:380 aiGearNeed:55_ai.js:383 aiHomeThreats:55_ai.js:386 aiCanGo:55_ai.js:395 aiDefKeep:55_ai.js:397 aiMoveTo:55_ai.js:401 aiDangerCamps:55_ai.js:409 aiShelter:55_ai.js:415 aiDefend:55_ai.js:425 aiDisband:55_ai.js:449 aiRetire:55_ai.js:453 aiBooks:55_ai.js:465 booksAuto:55_ai.js:466 aiEngageSize:55_ai.js:482 aiMove:55_ai.js:484 aiFollowMove:55_ai.js:534 aiFollowPending:55_ai.js:541 aiSallies:55_ai.js:546 aiFallbackMuster:55_ai.js:556 aiPrioW:55_ai.js:562 aiScore:55_ai.js:563 aiSurvival:55_ai.js:566 aiPassChance:55_ai.js:574 aiArch:55_ai.js:582 aiStyle:55_ai.js:586 aiGearGain:55_ai.js:588 aiHoldTags:55_ai.js:595 aiActTags:55_ai.js:609 aiFaithNeed:55_ai.js:626 aiBanditThreat:55_ai.js:635 aiBanditNear:55_ai.js:642 aiTend:55_ai.js:649 aiStable:55_ai.js:659 aiWarThreat:55_ai.js:661 aiCunningTarget:55_ai.js:664 aiSit:55_ai.js:669 aiCandidates:55_ai.js:681 aiWinterAdd:55_ai.js:829 aiIntents:55_ai.js:834 aiDeclare:55_ai.js:844 aiPlanFor:55_ai.js:850 aiPerform:55_ai.js:852 aiVoteWant:55_ai.js:887 aiVoteOk:55_ai.js:900 aiTallyReserve:55_ai.js:906 aiVoteAll:55_ai.js:912 aiTacticEval:55_ai.js:925 aiTacticU:55_ai.js:931 aiFallBackAt:55_ai.js:938 aiTacticStance:55_ai.js:939 aiPickTactic:55_ai.js:952 aiBattleTick:55_ai.js:964 bqSideAI:55_ai.js:973 bqAiOnly:55_ai.js:974 aiAutoBattle:55_ai.js:975 aiSlotTurn:55_ai.js:1021 aiEdgeDist:55_ai.js:1034 aiClearOutlaw:55_ai.js:1037 aiDeploy:55_ai.js:1040 aiSetupHoldings:55_ai.js:1055 aiSetupTick:55_ai.js:1061 aiSettleWant:55_ai.js:1080 aiSettleOK:55_ai.js:1083 aiHasSettleSite:55_ai.js:1087 aiPlaceSetts:55_ai.js:1089 aiStartReinforce:55_ai.js:1106 aiTick:55_ai.js:1111 booksTick:55_ai.js:1139 aiAfterRender:55_ai.js:1142 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardPlay:56_ai_hard.js:44 aiHardDPLeft:56_ai_hard.js:48 aiHardNeeds:56_ai_hard.js:52 aiHardGapTo:56_ai_hard.js:58 aiHardGoals:56_ai_hard.js:65 aiHardEst:56_ai_hard.js:72 aiHardRival:56_ai_hard.js:75 aiHardRace:56_ai_hard.js:76 aiHardSovRival:56_ai_hard.js:80 aiHardStratEval:56_ai_hard.js:81 aiHardStrat:56_ai_hard.js:112 aiHardPlan:56_ai_hard.js:119 aiHardPickDomain:56_ai_hard.js:125 aiHardReserve:56_ai_hard.js:136 aiHardYearGold:56_ai_hard.js:140 aiHardWorth:56_ai_hard.js:156 aiHardDefCut:56_ai_hard.js:180 aiHardRivalDoubt:56_ai_hard.js:188 capitalOfP:56_ai_hard.js:255 aiSiegeChoice:56_ai_hard.js:259 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:14 aiTemper:58_ai_temper.js:19 aiLeader:58_ai_temper.js:28 aiHarm:58_ai_temper.js:30 aiAffinity:58_ai_temper.js:37 aiTargetWhy:58_ai_temper.js:51 aiCapitalOdds:58_ai_temper.js:74 aiWarReady:58_ai_temper.js:110 aiTroopChain:58_ai_temper.js:147 aiMeansWar:58_ai_temper.js:221 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:8 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:115 aiEnvoyPre:59e_ai_extras.js:135 aiWarSince:59f_ai_peace.js:12 aiWarLen:59f_ai_peace.js:14 aiWarHome:59g_ai_war_effort.js:29 aiWarHomeOk:59g_ai_war_effort.js:34 aiWarRebuild:59g_ai_war_effort.js:36 aiSupplySaved:59g_ai_war_effort.js:48 aiPlayCfg:59h_ai_hard_plays.js:17 aiPlaysOf:59h_ai_hard_plays.js:18 aiSideKey:59h_ai_hard_plays.js:37 aiSides:59h_ai_hard_plays.js:39 aiSideLead:59h_ai_hard_plays.js:41 aiSWOn:59h_ai_hard_plays.js:60 aiSWMay:59h_ai_hard_plays.js:61 aiSWTarget:59h_ai_hard_plays.js:63 aiOddsC:59i_ai_envoy_odds.js:22 aiVoteShare:59i_ai_envoy_odds.js:25 aiDoubtRoom:59j_ai_doubt_room.js:11 aiWinSide:59k_ai_win_odds.js:27 aiWinFx:59k_ai_win_odds.js:34 aiMoralePass:59k_ai_win_odds.js:46 aiWinFeat:59k_ai_win_odds.js:49 aiAimless:59l_ai_po_era.js:14 aiWarReach:59m_ai_war_reach.js:12 aiWarStage:59m_ai_war_reach.js:27 aiExtortTarget:59o_ai_extort_targets.js:9 aiSetExtortTargets:59o_ai_extort_targets.js:11 aiImmUnrest:59p_ai_unrest_path.js:21 aiPOGain:59p_ai_unrest_path.js:22 aiInfraPO:59p_ai_unrest_path.js:27 aiUnrestCand:59p_ai_unrest_path.js:28 aiUnrestChain:59p_ai_unrest_path.js:34 aiBeaconDrain:59q_ai_beacon.js:10 aiEC:59r_ai_edict_check.js:14 settEdictVal:59r_ai_edict_check.js:17 aiEdictLeader:59r_ai_edict_check.js:20 aiSlotRank:59s_ai_host_slot.js:8 aiSlotClaims:59s_ai_host_slot.js:10 aiSlotBarred:59s_ai_host_slot.js:19 aiBWCfg:59t_ai_board_worth.js:21 aiBWOn:59t_ai_board_worth.js:22 aiBWSit:59t_ai_board_worth.js:25 aiBWClause:59t_ai_board_worth.js:38 aiBoardWorth:59t_ai_board_worth.js:130 aiForcedLead:59x_ai_force_lead.js:8 aiDomCapCfg:59zz_ai_domain_cap.js:6 aiDomCap:59zz_ai_domain_cap.js:8 aiFosterRoom:59zzz_ai_foster_room.js:5 aiPODrift:59zzzz_ai_convert.js:10 aiConvertsOf:59zzzz_ai_convert.js:12 aiSiegeDoomed:59zzzz_ai_sacristy.js:6 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 hexDist:60_map.js:93 decodeGrid:60_map.js:96 seedCode:60_map.js:106 generateMap:60_map.js:107 parseSeedCode:60_map.js:115 mapZoom:60_map.js:127 reachBonus:60_map.js:133 reachOffsets:60_map.js:146 reachOwners:60_map.js:148 resShown:60_map.js:164 nodesMode:60_map.js:165 reachResources:60_map.js:167 settReachHexes:60_map.js:177 rawClaims:60_map.js:188 mapSprId:60_map.js:206 mapSprDefs:60_map.js:207 tMix:60_map.js:217 hStr:60_map.js:222 rng32:60_map.js:223 mapScatter:60_map.js:224 propPaths:60_map.js:246 pxSwatch:60_map.js:250 mapSpr:60_map.js:255 eqSVG:60_map.js:261 sprSVG:60_map.js:263 stIcon:60_map.js:272 armyGear:60_map.js:273 armyUFor:60_map.js:275 stDedup:60_map.js:280 stIconSVG:60_map.js:282 plateStatus:60_map.js:284 plateBox:60_map.js:285 mapPlate:60_map.js:287 settPlate:60_map.js:298 settBehind:60_map.js:309 settInsideMarks:60_map.js:313 mapBarHTML:60_map.js:328 mapUnplaced:60_map.js:341 terrOwners:60_map.js:346 terrFlags:60_map.js:348 unrestCamps:60_map.js:354 intrudersOf:60_map.js:356 settReach:60_map.js:360 settEcon:60_map.js:362 pillageOK:60_map.js:372 pillageCheck:60_map.js:373 pillageTargets:60_map.js:377 pillageOpts:60_map.js:383 pillageMult:60_map.js:394 runPillage:60_map.js:395 armyStatus:60_map.js:408 mapMarkers:60_map.js:423 inspHTML:60_map.js:434 inspHead:60_map.js:437 inspCell:60_map.js:440 g:60_map.js:441 inspCan:60_map.js:442 inspArmy:60_map.js:443 settStatus:60_map.js:463 settStatusMarks:60_map.js:473 inspSett:60_map.js:477 envoyFor:60_map.js:509 armyMusterBtn:60_map.js:512 inspCamp:60_map.js:523 engageTargets:60_map.js:537 wireInsp:60_map.js:544 mapLayers:60_map.js:570 mapSVG:60_map.js:676 outlawReport:60_map.js:678 banditDomain:60_map.js:689 campKey:60_map.js:692 banditAutoHTML:60_map.js:694 armyName:60_map.js:703 syncMapTiers:60_map.js:705 mapLinkBad:60_map.js:713 mapLinksHTML:60_map.js:714 wireBanditAuto:60_map.js:725 banditAuto:60_map.js:731 BST:60_map.js:732 bLog:60_map.js:733 hk:60_map.js:735 mapSetts:60_map.js:736 cellPlayer:60_map.js:737 cellClaimed:60_map.js:739 pinNewCell:60_map.js:741 cellSett:60_map.js:747 mapArmies:60_map.js:750 cellArmy:60_map.js:751 cellTitle:60_map.js:754 byDist:60_map.js:758 isWild:60_map.js:762 wildZones:60_map.js:763 outlawZones:60_map.js:765 zoneOf:60_map.js:770 zoneOwners:60_map.js:771 outlawOwners:60_map.js:777 outlawOwner:60_map.js:782 outlawOf:60_map.js:784 campWild:60_map.js:786 wildCount:60_map.js:788 wildDone:60_map.js:789 autoDeploy:60_map.js:795 placeWildOutlaw:60_map.js:821 rescatterWild:60_map.js:843 pieceAura:60_map.js:847 wardMap:60_map.js:853 wardsOf:60_map.js:854 wardRoom:60_map.js:855 wardFill:60_map.js:857 wardCand:60_map.js:859 garrisonTargets:60_map.js:865 presHexes:60_map.js:873 wardAuto:60_map.js:877 wardPrune:60_map.js:889 wardMarks:60_map.js:891 campInRange:60_map.js:903 settleWhere:60_map.js:909 settleLocked:60_map.js:917 settleBlock:60_map.js:918 settleOverlay:60_map.js:924 hexFree:60_map.js:927 terrainBlock:60_map.js:930 spawnCamp:60_map.js:936 growCamps:60_map.js:939 outlawSpotOk:60_map.js:947 capitalKey:60_map.js:949 newOutlawSpots:60_map.js:950 placeOutlaw:60_map.js:955 spawnOrPlace:60_map.js:960 setupCamps:60_map.js:963 spawnCampAt:60_map.js:968 fosterSpot:60_map.js:972 immuneUprising:60_map.js:975 banditTargetMods:60_map.js:976 cunningAction:60_map.js:979 endorsedExtort:60_map.js:980 banditSpared:60_map.js:983 banditAct:60_map.js:985 uprisingCheck:60_map.js:1026 uprisingSpawn:60_map.js:1031 fosterPlace:60_map.js:1035 runBanditMechanics:60_map.js:1041 banditSpeed:60_map.js:1065 banditAuraList:60_map.js:1067 banditRun:60_map.js:1074 banditFlow:60_map.js:1083 moveCamp:60_map.js:1087 moveBandit:60_map.js:1090 banditReturn:60_map.js:1098 banditSiegeTimer:60_map.js:1103 banditArmyKeys:60_map.js:1106 banditMoves:60_map.js:1107 skimLive:60_map.js:1177 bhHolders:60_map.js:1182 blackHoldBy:60_map.js:1184 banditSkims:60_map.js:1188 provinceCampExtort:60_map.js:1203 creditSkims:60_map.js:1208 envoyOutcome:60_map.js:1215 banditCunningHTML:60_map.js:1220 dieLookup:60_map.js:1237 terrainTablesHTML:60_map.js:1240 mapToolsHTML:60_map.js:1263 banditPanelHTML:60_map.js:1297 mapAsP:60_map.js:1313 mapLinkEl:60_map.js:1317 mapShow:60_map.js:1326 mapEditBlock:60_map.js:1329 mapGuard:60_map.js:1338 guarded:60_map.js:1340 mapCellClick:60_map.js:1342 wireMap:60_map.js:1381 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:46 siegeDoubleOK:70_rules.js:47 envoyBlocked:70_rules.js:51 pietyBlocked:70_rules.js:52 actRestrict:70_rules.js:55 actRiders:70_rules.js:68 settById:70_rules.js:80 besiegeExempt:70_rules.js:82 settBesieged:70_rules.js:83 armySieging:70_rules.js:85 armyBesieged:70_rules.js:87 armyStateTags:70_rules.js:88 armyHeld:70_rules.js:98 armyBlocked:70_rules.js:101 immuneBlocked:70_rules.js:102 cellBlocked:70_rules.js:103 blockedMoveFails:70_rules.js:105 garrisonSizes:70_rules.js:109 hasGarrisons:70_rules.js:110 garrisonGear:70_rules.js:112 garrisonOf:70_rules.js:113 garrisonsOf:70_rules.js:117 garrisonCard:70_rules.js:118 standingOnceRows:70_rules.js:139 onceEffects:70_rules.js:141 onceState:70_rules.js:142 onceWindowNow:70_rules.js:146 onceHTML:70_rules.js:147 onceUse:70_rules.js:158 noteAdd:70_rules.js:167 recoupNote:70_rules.js:169 UPKEEP:70_rules.js:176 SUPPLY:70_rules.js:177 blackMarketReact:70_rules.js:180 extortReact:70_rules.js:187 cunningExtortMore:70_rules.js:193 extortGroup:70_rules.js:197 extortGold:70_rules.js:201 danegeldRows:70_rules.js:216 loans:70_rules.js:225 loanReqs:70_rules.js:226 loanTerms:70_rules.js:227 loanInterest:70_rules.js:230 loanOK:70_rules.js:232 lentThisTurn:70_rules.js:233 runLoans:70_rules.js:234 loanAmtIn:70_rules.js:240 loansHTML:70_rules.js:241 lendNow:70_rules.js:262 autoExtortRows:70_rules.js:282 extortSlots:70_rules.js:291 exTargets:70_rules.js:294 extortTargetRows:70_rules.js:295 extortCardHTML:70_rules.js:301 runAutoExtort:70_rules.js:321 firstDoubtRed:70_rules.js:349 fdState:70_rules.js:353 gainDoubt:70_rules.js:357 fdGold:70_rules.js:362 siegeOn:70_rules.js:366 hamletSett:70_rules.js:369 siegeBlocked:70_rules.js:370 laySiegeStart:70_rules.js:372 siegeDefender:70_rules.js:379 siegeBattleQueued:70_rules.js:381 siegeDefenderHolds:70_rules.js:383 siegeCaptureAt:70_rules.js:384 boardSiegesDue:70_rules.js:388 convertNums:70_rules.js:408 convertOn:70_rules.js:410 convertPick:70_rules.js:413 convertWhyNot:70_rules.js:417 convertStart:70_rules.js:420 convertResolve:70_rules.js:423 endSettlementSieges:70_rules.js:428 besiegedCount:70_rules.js:429 pById:70_rules.js:430 nextId:70_rules.js:431 captureTransfer:70_rules.js:435 wondersIn:70_rules.js:460 wondersMove:70_rules.js:462 vassalizeDue:70_rules.js:469 vassalizeBy:70_rules.js:477 captureDestroy:70_rules.js:487 sackWards:70_rules.js:498 sackApply:70_rules.js:503 banditSack:70_rules.js:522 resolveRealm:70_rules.js:535 sackLocks:70_rules.js:546 armyHex:70_rules.js:550 settHex:70_rules.js:551 musterLimit:70_rules.js:552 musterTick:70_rules.js:560 musterStep:70_rules.js:563 canMuster:70_rules.js:571 hasMusterField:70_rules.js:572 charterFlags:70_rules.js:575 selArmy:70_rules.js:601 canMoveArmy:70_rules.js:602 armyBesiegeExempt:70_rules.js:604 canEnterSett:70_rules.js:606 armyInside:70_rules.js:608 enterCheck:70_rules.js:611 freeHexNear:70_rules.js:613 kickOut:70_rules.js:616 armiesInside:70_rules.js:619 terrPen:70_rules.js:621 terrBlocked:70_rules.js:622 terrWaterStop:70_rules.js:623 terrStrain:70_rules.js:624 provinceOf:70_rules.js:626 moveTraits:70_rules.js:629 moveSpeedFlag:70_rules.js:634 speedOf:70_rules.js:637 hexNb:70_rules.js:670 auraSources:70_rules.js:675 moveRange:70_rules.js:685 harborWaters:70_rules.js:730 byHarborWater:70_rules.js:736 moveInfo:70_rules.js:737 moveStops:70_rules.js:740 siegeRetreat:70_rules.js:747 interceptMove:70_rules.js:766 interceptWho:70_rules.js:773 peaceEndSieges:70_rules.js:782 moveEndTriggers:70_rules.js:789 marchTriggers:70_rules.js:799 prowessEndTriggers:70_rules.js:804 waterBlockers:70_rules.js:806 moveArmyTo:70_rules.js:810 moveOverlay:70_rules.js:836 movePanelHTML:70_rules.js:849 set:70_rules.js:860 computeAll:70_rules.js:861 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:235 lockBlock:80_scene_shell.js:244 adminUI:80_scene_shell.js:257 firstHostOpen:80_scene_shell.js:273 firstHostBtn:80_scene_shell.js:274 hudSign:80_scene_shell.js:280 hudData:80_scene_shell.js:281 hudTips:80_scene_shell.js:290 renderHUD:80_scene_shell.js:303 ageStripHTML:80_scene_shell.js:323 setupOn:80_scene_shell.js:337 renderSetup:80_scene_shell.js:338 checkedIn:80_scene_shell.js:376 checkinFD:80_scene_shell.js:377 checkinTxt:80_scene_shell.js:383 checkinHTML:80_scene_shell.js:384 setupHoldHTML:80_scene_shell.js:391 renderTurnStrip:80_scene_shell.js:422 syncBoardEndBtn:80_scene_shell.js:455 mnavSync:80_scene_shell.js:471 herName:80_scene_shell.js:482 setCulture:80_scene_shell.js:483 herKey:80_scene_shell.js:484 lumOf:80_scene_shell.js:485 herMix:80_scene_shell.js:489 herN:80_scene_shell.js:491 herPaths:80_scene_shell.js:492 heraldOf:80_scene_shell.js:497 mapBanner:80_scene_shell.js:500 pTok:80_scene_shell.js:503 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 hudPop:85_ux.js:88 hudPopClose:85_ux.js:89 renderChrome:85_ux.js:95 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:15 welcomeClose:86_welcome.js:17 welcomeProfile:86_welcome.js:20 culHer:86_welcome.js:23 domDots:86_welcome.js:26 radarSVG:86_welcome.js:27 heritagesFor:86_welcome.js:35 seatCard:86_welcome.js:37 seatView:86_welcome.js:47 culDetail:86_welcome.js:52 profileView:86_welcome.js:65 welcomeRender:86_welcome.js:75 welcomeClick:86_welcome.js:87 undoSnap:90_app.js:5 undoRecord:90_app.js:7 undoRebase:90_app.js:13 undoScoped:90_app.js:14 undoApply:90_app.js:15 doUndo:90_app.js:32 doRedo:90_app.js:33 undoButtons:90_app.js:34 actSnap:90_app.js:47 actRebase:90_app.js:48 actJoin:90_app.js:50 actSchedule:90_app.js:53 fmtG:90_app.js:54 boardDiff:90_app.js:55 actFlush:90_app.js:87 gameAllowed:90_app.js:104 gameData:90_app.js:105 refreshGames:90_app.js:106 gameReplace:90_app.js:109 newGameState:90_app.js:114 isReady:90_app.js:140 readyCheck:90_app.js:141 gslug:90_app.js:155 gkLink:90_app.js:173 kwify:90_app.js:178 kwPart:90_app.js:181 wikiA:90_app.js:192 gkHtml:90_app.js:193 openFromHash:90_app.js:214 setLift:90_app.js:245 gkShow:90_app.js:254 gkHide:90_app.js:258 gkFor:90_app.js:259 chatHdr:90_app.js:318 chatTargets:90_app.js:324 chatParse:90_app.js:326 chatColor:90_app.js:334 chatLine:90_app.js:335 chatRender:90_app.js:339 chatSys:90_app.js:345 chatComplete:90_app.js:360
```
