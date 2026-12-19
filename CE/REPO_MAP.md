# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2026-12-18 · data VERSION `0.5.0.11` · HEAD `c42e5698 2026-12-18`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (12 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (61 files)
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
    Simulator/  (28 files)
      engine/  (4 files)
      lab_out/  (4 files, generated/assets — not indexed)
    Tasks/  (22 files)
    ask-the-bot/  (3 files)
    built/  (0 files)
    lab_out/  (2570 files, generated/assets — not indexed)
    mapgen/  (18 files)
      maps/  (20 files)
    references/  (81 files)
      board/  (2 files)
        js/  (63 files)
      cards/  (1 files)
      fonts/  (16 files, generated/assets — not indexed)
      games/  (16 files)
      games_seasons/  (2 files)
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
| `CE\HERITAGE_AND_INTRO_DEC10.md` | 252 | Heritage rework + rulebook intro — Dec 10 2026 (proposal, nothing built) |
| `CE\HOLDING_MECHANICS_AUDIT.md` | 54 | Holding Mechanics Audit |
| `CE\IDEAS_DEC10.md` | 210 | Ideas — Dec 10 2026: implementation proposals (not built) |
| `CE\INFLUENCE_WORDING_AUDIT.md` | 76 | Influence / Authority wording audit |
| `CE\INFO_ACCESS_REVIEW_DEC13.md` | 148 | What the AI looks at, and whether a player can see it — review, Dec 14 2026 |
| `CE\PLAYSTYLE_REVIEW.md` | 105 | Playstyle reference — fit review (SIMPLE build, 2026-10-30) |
| `CE\PRONOUN_WORDING_AUDIT.md` | 85 | "You / this player / the target" wording audit |
| `CE\REPO_MAP.md` | 1576 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 825 | Renown |
| `CE\RULES_reorganized_6.md` | 638 | Renown |
| `CE\SIMPLE_NODES.PY` | 1 |  |
| `CE\SIM_REPORT_2026-12-07.md` | 730 | Renown simulator report — 7 Dec 2026 |
| `CE\STATE_OF_PLAY_2026-11-08.md` | 140 | State of play: Nov 8 2026 |
| `CE\TASK8_NOTES.md` | 152 | claude_task_8 — what changed, open items |
| `CE\TASK9_NOTES.md` | 83 | claude_task_9 — Rules.docx pass: what changed, open items |
| `CE\UX_REVIEW.md` | 103 | Settlement board — UX review (Dec 1 2026) |
| `CE\WIRING_AUDIT.md` | 103 | Wiring audit |
| `CE\army_layers.py` | 535 | army_layers.py — PROTOTYPE: layered army figures at 48x48 (art only, no mechanics; not wired into the board yet). |
| `CE\build_all_CE.bat` | 594 | build_all_CE.bat - regenerate everything downstream of the CE data file. |
| `CE\bump_version.py` | 65 | Bump VERSION in a data file when that version is already in git (Dec 4 2026). |
| `CE\ce_paths.py` | 162 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\infra.py` | 109 |  |
| `CE\keyword_bloat_v2.md` | 101 | Keyword Bloat — v2 |
| `CE\parity_d10.py` | 41 | parity_d10.py — batch_engine and vectorized_combat must agree within dice noise. |
| `CE\patch_cultures.py` | 245 | patch_cultures.py - replace the PLAYSTYLES block (or an existing CULTURES block) |
| `CE\promote_alpha.bat` | 153 | promote_alpha.bat - publish a committed dev state as the public alpha. |
| `CE\rebuild_board.bat` | 20 | rebuild_board.bat - regenerate only the settlement board (no full build). |
| `CE\renown_data.py` | 5780 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10.py` | 5780 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\repo_map.py` | 250 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\run_tournament_d10.bat` | 161 | Renown d10 tournament runner  —  CE build |
| `CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\run_turn_tournament_d10.bat` | 68 | Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat) |
| `CE\run_turn_tournament_d10.py` | 395 | run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn. |
| `CE\sprites.py` | 7440 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
| `CE\verify_d10.py` | 173 | verify_d10.py — prove the CE wiring is live before spending hours on a run. |
| `CE\.claude\launch.json` | 358 |  |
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
| `CE\Combatv4\batch_engine.py` | 1865 | Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays, |
| `CE\Combatv4\build_rank.py` | 568 | build_rank.py — find, group and explain the top-performing builds of a tournament run. |
| `CE\Combatv4\combat_kernel_d10.py` | 312 | combat_kernel.py — SHARED numba kernels for both combat engines. |
| `CE\Combatv4\combat_morale_d10.py` | 188 | combat_morale.py — SHARED morale phase for both combat engines (C2, subsystem 2). |
| `CE\Combatv4\combat_primitives_d10.py` | 246 | combat_primitives.py — SHARED rules-math layer for both combat engines (C2). |
| `CE\Combatv4\dice_config.py` | 171 | dice_config — single source for die size across both combat engines. |
| `CE\Combatv4\display_lab.py` | 103 | display_lab.py — NAME_DISPLAY for the combat lab (notebook tables, plots, printed output, exports). |
| `CE\Combatv4\frame_table.py` | 143 | Frame analysis: groups builds by fighting style (frame) instead of by item, from a finished tournament. |
| `CE\Combatv4\lab_guard.py` | 109 | lab_guard — keep a notebook "Run All" going past a failing cell. |
| `CE\Combatv4\ladder_sweep.py` | 276 | ladder_sweep.py — is the tier ladder wrong, or are individual items wrong? |
| `CE\Combatv4\loadouts.py` | 1879 | Loadout generator for the combat tournament. |
| `CE\Combatv4\make_d10_data.py` | 172 | Generate renown_data_d10.py from renown_data_CE.py. |
| `CE\Combatv4\make_d10_engines.py` | 143 | Generate *_d10.py engine files with FACES parameterised. |
| `CE\Combatv4\normalized_matrix.py` | 277 | Normalized symmetric tactic matrix. |
| `CE\Combatv4\optimal_play.py` | 409 | optimal_play.py — opponent-aware "Optimal" Tactic play for the batch tournament (mode="optimal"). |
| `CE\Combatv4\parser_audit.py` | 184 | parser_audit.py — does every token the Holding-text parser emits actually do its job in the engine? |
| `CE\Combatv4\playstyles.py` | 789 | Playstyle module — playstyles drive tactic selection in combat. |
| `CE\Combatv4\renown_combat_d10.py` | 563 | Renown combat simulator. |
| `CE\Combatv4\run_tournament.py` | 346 | Standalone Renown tournament runner. |
| `CE\Combatv4\swap_test.py` | 221 | swap_test.py — what is one change worth, all else equal? |
| `CE\Combatv4\tactics_analysis.py` | 54 | Tactics analysis helpers for the Renown Combat Lab. |
| `CE\Combatv4\tournament_vec.py` | 356 | Vectorized tournament runner — same interface as tournament.py but ~4x faster |
| `CE\Combatv4\vectorized_combat_d10.py` | 2554 | Vectorized matchup runner. |
| `CE\Combatv4\shims\combat_kernel.py` | 15 | SHIM — do not edit. Redirects `import combat_kernel` to combat_kernel_d10. |
| `CE\Combatv4\shims\combat_morale.py` | 15 | SHIM — do not edit. Redirects `import combat_morale` to combat_morale_d10. |
| `CE\Combatv4\shims\combat_primitives.py` | 15 | SHIM — do not edit. Redirects `import combat_primitives` to combat_primitives_d10. |
| `CE\Combatv4\shims\renown_combat.py` | 15 | SHIM — do not edit. Redirects `import renown_combat` to renown_combat_d10. |
| `CE\Combatv4\shims\renown_data.py` | 15 | SHIM — do not edit. Redirects `import renown_data` to renown_data_d10. |
| `CE\Combatv4\shims\vectorized_combat.py` | 15 | SHIM — do not edit. Redirects `import vectorized_combat` to vectorized_combat_d10. |
| `CE\Simulator\analyse_sim.py` | 189 | analyse_sim.py — turn a simulator run (lab_out/sim/<TAG>/games.jsonl) into tables, a report and end screens. |
| `CE\Simulator\compare_hard.py` | 65 | compare_hard.py <run folder> [<baseline run>] — the hard AI against the normal AI. |
| `CE\Simulator\compare_runs.py` | 38 | compare_runs.py — Bandit and army headline numbers, side by side, for simulator runs in lab_out/sim/. |
| `CE\Simulator\competency.py` | 55 | competency.py <run> [--hard-only] — is each AI seat playing like a competent player? Per culture, from games.jsonl: |
| `CE\Simulator\culture_objectives.py` | 183 | culture_objectives.py <run> [<base run>] [--all-seats] — does each culture play toward its own objectives? |
| `CE\Simulator\diag_hard.py` | 40 | diag_hard.py <run> — the hard seat vs the same seat in its mirror game: trajectories and where the gold went. |
| `CE\Simulator\game_lab.py` | 161 | game_lab.py — load simulated games (sim_runner.js → lab_out/sim/<tag>/games.jsonl) into pandas frames for the Game Lab |
| `CE\Simulator\headsup.json` | 997 |  |
| `CE\Simulator\info_report.js` | 89 | info_report.js — what game information the AI reads at each decision (SIM_INFO=1 runs), grouped into the pieces of |
| `CE\Simulator\lineups.json` | 26 |  |
| `CE\Simulator\make_game_lab.py` | 260 | make_game_lab.py — writes Renown_Game_Lab.ipynb (the Game Lab notebook). Edit the cells here and re-run: |
| `CE\Simulator\monument_trial.py` | 57 | monument_trial.py <run> [<run> ...] — read a Monument trial (sim_runner --plans all --plans-file plans_monuments.json). |
| `CE\Simulator\plans.json` | 9 |  |
| `CE\Simulator\plans_monuments.json` | 316 |  |
| `CE\Simulator\probe_boards.js` | 21 | probe_boards.js — end-of-game board quality per player: Wards used / capacity, efficient riders (Holdings that use no Ward), |
| `CE\Simulator\probe_build.js` | 24 | probe_build.js — every few turns of one all-AI game: can each bot Build, and what beats Build in its scoring? |
| `CE\Simulator\quick_check.py` | 116 | quick_check.py <run> [<base run>] — a one-screen health check of a short simulator run, to catch big problems before a full run. |
| `CE\Simulator\run_sim.bat` | 99 | Renown game simulator  —  CE build |
| `CE\Simulator\seasons_followup.json` | 33 |  |
| `CE\Simulator\seasons_package.json` | 11 |  |
| `CE\Simulator\sim_report.py` | 1083 | sim_report.py <run> [--base <run>] — the simulator run report: lab_out/sim/<run>/report.html (+ report.md). |
| `CE\Simulator\sim_runner.js` | 148 | sim_runner.js — run many all-AI games in parallel (worker threads) and write every game's record to games.jsonl. |
| `CE\Simulator\temper_proposal_dec2.json` | 11 |  |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\whatwins.py` | 100 | whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning? |
| `CE\Simulator\wiring_audit.js` | 83 | wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026) |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\info_probe.js` | 57 | info_probe.js — appended after sim_core.js when env SIM_INFO=1 (load_board.js). Record-only: what game information each AI |
| `CE\Simulator\engine\load_board.js` | 46 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 517 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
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
| `CE\ask-the-bot\renown_faq.txt` | 610 |  |
| `CE\mapgen\app_shell.html` | 787 | Renown — Map Generator |
| `CE\mapgen\build_board.py` | 451 | build_board.py - print-and-tape Renown board from a procedural map. |
| `CE\mapgen\build_mapapp.py` | 243 | build_mapapp.py - assemble renown-maps.html from its sources. |
| `CE\mapgen\gen.js` | 2019 | gen.js — Renown regional map generator, JS port. |
| `CE\mapgen\gen_cli.js` | 20 | gen_cli.js - run gen.js from Python (mapgen_regional.generate_region), so the app, the settlement |
| `CE\mapgen\gen_settlement_board.py` | 5268 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\mapgen\hexgen.py` | 258 | hexgen.py — generate the Renown hex asset set as standalone SVGs. |
| `CE\mapgen\hexmap.py` | 85 | hexmap.py — the territory graph (C1). |
| `CE\mapgen\hexstyle.py` | 270 | hexstyle.py - the ONE source for how a board looks. |
| `CE\mapgen\mapgen.py` | 908 | mapgen.py — procedural Renown map generator. |
| `CE\mapgen\mapgen_regional.py` | 254 | mapgen_regional.py — preset-driven map generation for Renown, through gen.js. |
| `CE\mapgen\presets.js` | 1628 | presets.js - GENERATED from region_presets.py. Do not hand-edit. */ |
| `CE\mapgen\region_presets.py` | 517 | region_presets.py — regional map-generation presets for Renown. |
| `CE\mapgen\renown-maps.html` | 4432 | Renown — Map Generator |
| `CE\references\atlas_art.py` | 685 | Atlas map style for the settlement board (Dec 15 2026, tabled for review; Pixel stays the default). |
| `CE\references\atlas_icons.py` | 384 | Atlas map style (board setting, Dec 15 2026; tabled for review): an ink picture for every Holding, keyed by its PRINTED |
| `CE\references\atlas_ui_icons.py` | 180 | Atlas map style (Dec 15 2026, tabled for review): ink-and-wash versions of the board's small symbols, each drawn in a |
| `CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\references\build_compendium.py` | 394 | build_compendium2.py — redesigned Compendium .docx from compendium_data.json. |
| `CE\references\build_wiki.py` | 1671 | build_wiki.py — multi-page linked HTML wiki from RULES.md + renown_data. |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_icons.py` | 876 | card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF). |
| `CE\references\card_legend.py` | 152 | card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards |
| `CE\references\card_sheet.py` | 679 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 124 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 390 | combat_sheet.py — Renown combat quick-reference (print & laminate). |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\display_pdf.py` | 90 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 727 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
| `CE\references\domain_board.py` | 379 | domain_board.py - landscape Domain Standing Board. |
| `CE\references\effect_registry.py` | 494 | effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time. |
| `CE\references\equipment_sheet.py` | 691 | Renown — Equipment, Infrastructure, Alliance & Retinue card sheet generator. |
| `CE\references\equipment_table.csv` | 42 | columns: Item,Type,Tier,AP_or_Save,Init,Keywords |
| `CE\references\faction_sheet.py` | 446 | Renown — Faction card sheet generator. |
| `CE\references\factions_table.csv` | 60 | columns: Faction,Difficulty,Strength,Mechanic |
| `CE\references\faq_export.py` | 448 | faq_export.py — dump renown_data.GLOSSARY (and a few key rules) into a flat |
| `CE\references\gen_compendium.py` | 185 | gen_compendium.py — generate the Compendium reference as JSON tables from |
| `CE\references\gen_layout.py` | 374 | gen_layout.py — rebuild layout.json (the tech-tree charts) from the pursuit data. |
| `CE\references\gen_layout_roots.py` | 123 | gen_layout_roots.py — SIMPLE: one chart per root Holding (no chain parent) with everything built from it. |
| `CE\references\gen_settlement_board.py` | 1292 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_tree_sheet.py` | 219 | holding_tree_sheet.py - the settlement board's Reference > Holding tree, for print: one chart per page (landscape |
| `CE\references\host_sheet.py` | 288 | host_sheet.py - Host Card, front & back (landscape Letter), generated from |
| `CE\references\icon_mockup.py` | 162 | icon_mockup.py - MOCK-UP (Dec 5 2026): pixel icons for card text ("Gold +1000" -> 1000 + coin), Domain crests with |
| `CE\references\info_mockups.html` | — | generated HTML (686 KB) |
| `CE\references\info_mockups.py` | 375 | info_mockups.py - MOCK-UP (Dec 14 2026): the info-access review's proposals drawn in the board's own look |
| `CE\references\infra_board.py` | 135 | infra_board.py - landscape Infrastructure Board. |
| `CE\references\keyword_audit.py` | 96 | Exact per-strike-die model of the Renown CE strike chain (rules text as written), |
| `CE\references\layout.json` | 1421 |  |
| `CE\references\layout_roots.json` | 1761 |  |
| `CE\references\layout_simple.json` | 1988 |  |
| `CE\references\lobby.html` | 122 | Renown |
| `CE\references\md_to_docx.py` | 342 | md_to_docx.py — render a prose Markdown rules doc to a styled .docx, injecting |
| `CE\references\monument_tracks_sheet.py` | 173 | monument_tracks_sheet.py - "Monument tracks at a glance": two pages, every Monument with the objective its track plays |
| `CE\references\package-lock.json` | 205 |  |
| `CE\references\package.json` | 6 |  |
| `CE\references\parity_efx.js` | 57 | parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at |
| `CE\references\patch_pursuit_domains.py` | 58 | patch_pursuit_domains.py |
| `CE\references\pixel_art64.py` | 619 | pixel_art64.py - Pixel map style at 64 px a hex (designer, Dec 15 2026: everything uplifted so it matches the 64 px |
| `CE\references\pixel_hex.py` | 397 | pixel_hex.py - Pixel map style: Settlements drawn at 64 px that fill their hex (designer, Dec 15 2026). |
| `CE\references\player_mat.py` | 306 | player_mat.py - MOCK-UP (Nov 29 2026): the player playmat for Monument track cards (track_cards.py; card slots take |
| `CE\references\playstyle_reference.py` | 463 | playstyle_reference.py - culture playstyle reference (landscape Letter, banner per culture). |
| `CE\references\pursuit_tiles.py` | 285 | pursuit_tiles.py - print-and-play ward tiles for every pursuit, from renown_data. |
| `CE\references\px64_holdings.py` | 825 | px64_holdings.py - Holdings at the 64 px hex density (pixel_art64.py), 52 x 48 on a ground row; drawn from the printed |
| `CE\references\px64_kit.py` | 209 | px64_kit.py - more parts for the 64 px map art (pixel_art64.py): towers, halls, stalls, water, boats, animals and small |
| `CE\references\px64_props.py` | 113 | px64_props.py - the map's terrain props at the 64 px hex density (3x the old marks, the same size on the map), drawn in |
| `CE\references\px64_tiers.py` | 81 | px64_tiers.py - Settlement tier pictures at the 64 px hex density (map:Hamlet .. map:Metropolis, 48 wide) for the |
| `CE\references\px64_troops.py` | 174 | px64_troops.py - Armies at the 64 px hex density (pixel_art64.py): each Retinue drawn as a body of troops, three ranks of |
| `CE\references\reference_sheets.py` | 873 | Renown — Reference sheet generators. |
| `CE\references\render_tree.py` | 272 | render_tree.py - COORDINATE-DRIVEN tree renderer (no auto-layout). |
| `CE\references\renown_faq.txt` | 606 |  |
| `CE\references\rich_text.py` | 50 | rich_text.py — wrap and draw effect text with bold lead-in labels on a reportlab canvas. |
| `CE\references\rule_numbers.py` | 284 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 109 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 725 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (6092 KB) |
| `CE\references\settlement_mats.py` | 302 | settlement_mats.py - modular ward mats. One Settlement mat (Village -> City, 3 |
| `CE\references\spec_tree_sheet.py` | 1184 | Renown — Specialization Tree renderer. |
| `CE\references\svg_to_pdf.py` | 63 | svg_to_pdf.py - combine SVG pages into ONE PDF. |
| `CE\references\sync_derived.py` | 88 | sync_derived.py — re-derive the fields that MIRROR the pursuit text, after you edit NODES. |
| `CE\references\table_aids.py` | 644 | table_aids.py - printed aids for running Renown at the table (one PDF, one aid per page): |
| `CE\references\tactic_sheet.py` | 448 | Renown — Tactic card sheet generator (v3). |
| `CE\references\track_cards.py` | 415 | track_cards.py - MOCK-UP (Nov 29 2026): a Monument track card (80 x 140 mm), one card per Monument showing |
| `CE\references\wiki_markers.py` | 320 | wiki_markers.py — resolve the {{...}} markers used by the docx rules pipeline |
| `CE\references\world.txt` | 1517 |  |
| `CE\references\worldtxt.py` | 328 | worldtxt.py — parse the hand-maintained world.txt lore book into structured |
| `CE\references\board\body.html` | 226 |  |
| `CE\references\board\js\00_core.js` | 66 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1242 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 734 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\15b_mapfirst.js` | 207 | ---- Map-first Realm view (Dec 13 2026, designer) -------------------------------------------------------------------------------- |
| `CE\references\board\js\15c_upgrades.js` | 130 | 15c_upgrades.js — Dec 13 2026 (designer): map-first upgrades. Settlement badges on the map plates, map lenses (Holdings / Income / |
| `CE\references\board\js\16_tally.js` | 132 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 179 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\18_negotiate.js` | 227 | ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere ===================== |
| `CE\references\board\js\20_state.js` | 735 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1938 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 112 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 453 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1495 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 286 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\53_autobattle.js` | 35 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1166 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
| `CE\references\board\js\56_ai_hard.js` | 277 | ---- Hard AI: seats with PT(p).aiLevel === "hard" (the simulator's --hard; normal seats play 55_ai.js unchanged) ---- |
| `CE\references\board\js\57_escalation.js` | 479 | ---- Escalation Campaign (lobby game type) ---- |
| `CE\references\board\js\58_ai_temper.js` | 247 | ---- Temperament (AI_TEMPERAMENT in the data; its options in AI_TEMPERAMENT_OPTIONS) ---- |
| `CE\references\board\js\59_ai_camps.js` | 67 | ---- Bandit camps (Nov 24 2026): every AI seat clears the camps in its Province while they are small, and walls its |
| `CE\references\board\js\59a_ai_warmachine.js` | 91 | ---- the war machine (Nov 26 2026) ------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59b_ai_alliance.js` | 23 | ---- Alliance membership needs every member's agreement (Nov 26 2026) ------------------------------------------------------ |
| `CE\references\board\js\59c_ai_domains.js` | 36 | ---- Domain points go to the culture's main Domains first (Nov 26 2026) -------------------------------------------------------- |
| `CE\references\board\js\59d_ai_race.js` | 102 | ---- Domain race (Nov 27 2026) ----------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59e_ai_extras.js` | 164 | ---- AI: the player choices the board only offered as buttons (Nov 27 2026) ---------------------------------------------------- |
| `CE\references\board\js\59f_ai_peace.js` | 23 | ---- AI: war weariness (Dec 2 2026) --------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59g_ai_war_effort.js` | 61 | ---- AI: the war effort (Dec 2 2026) -------------------------------------------------------------------------------------------- |
| `CE\references\board\js\59h_ai_hard_plays.js` | 96 | ---- Hard AI: culture plays (Dec 2 2026) ----------------------------------------------------------------------------------------- |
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
| `CE\references\board\js\59t_ai_board_worth.js` | 157 | ---- Board-aware build worth (Dec 4 2026): every seat prices what a Holding / Infrastructure / Wonder does from the board as it |
| `CE\references\board\js\59x_ai_force_lead.js` | 15 | ---- Sim experiment: forced lead Domain (Dec 3 2026; off unless the sim sets AI_FORCE_LEAD) ------------------------------------- |
| `CE\references\board\js\59y_ai_force_mon.js` | 11 | ---- Sim experiment: forced Monument (Dec 4 2026; off unless the sim sets AI_FORCE_MON) ------------------------------------------ |
| `CE\references\board\js\59z_ai_order.js` | 49 | ---- final ordering (Nov 26 2026): rules that must hold whatever the earlier layers scored. This file loads after every other |
| `CE\references\board\js\59zz_ai_domain_cap.js` | 20 | ---- Domain caps by culture shape (Dec 4 2026, designer) — the last word on where an AI seat's Domain Point goes ---- |
| `CE\references\board\js\59zzz_ai_foster_room.js` | 16 | ---- Foster Rebellion needs room (Dec 4 2026, designer): with outlaw_grows off, an AI seat never performs Foster Rebellion against |
| `CE\references\board\js\59zzzz_ai_convert.js` | 25 | ---- AI: keep a Convert target's Public Order down (Dec 4 2026, designer: "while converting, target opponent with Doubt actions") ---- |
| `CE\references\board\js\59zzzz_ai_sacristy.js` | 17 | ---- AI: no Siege its Army can't outlast (Dec 5 2026) ---- |
| `CE\references\board\js\59zzzzz_ai_intercept.js` | 14 | ---- AI: no Move into an Intercept it expects to lose (Dec 5 2026) ---- |
| `CE\references\board\js\59zzzzzz_ai_identity_chains.js` | 30 | ai_identity_chains (Dec 7 2026, designer: "I don't want 95% of players building Coliseum"). Two changes to the chain plan: |
| `CE\references\board\js\59zzzzzzz_ai_prudence.js` | 45 | ---- AI prudence (Dec 10 2026, from the hard_dec10 lore audit: "see where cultures can improve their logic") ---------------- |
| `CE\references\board\js\59zzzzzzzz_ai_solo.js` | 75 | ---- AI: one-Domain cultures play their Domain (Dec 10 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzz_ai_vote_push.js` | 40 | ---- AI votes: back friends and oppose foes with everything (Dec 17 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzzz_ai_infra.js` | 18 | ---- AI: the builders' lean on Infrastructure and Wonders (Dec 18 2026, designer) ---- |
| `CE\references\board\js\59zzzzzzzzzzz_ai_siege.js` | 21 | ---- Siege culture AI (Dec 18 2026, designer): "cheaper, better equipped Companies that sack, pillage and capture" ---- |
| `CE\references\board\js\60_map.js` | 1660 | ---- Map view ---- |
| `CE\references\board\js\61_atlas.js` | 234 | ---- Atlas map style (Dec 15 2026; the default look from Dec 15 2026, designer - Pixel stays one click away) ---- |
| `CE\references\board\js\62_pixhex.js` | 65 | Pixel map style (designer, Dec 15 2026): Settlements drawn at 64 px that fill their hex, the same plan as the Atlas style |
| `CE\references\board\js\63_armyform.js` | 43 | ---- Armies one figure per Retinue (px64_troops.py pieces; designer, Dec 15 2026: "a dude per retinue so it gets bigger and |
| `CE\references\board\js\70_rules.js` | 892 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 526 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\references\board\js\85_ux.js` | 110 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\references\board\js\86_welcome.js` | 109 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\references\board\js\90_app.js` | 402 | ===================== UNDO / REDO ===================== |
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
| `RenownWiki\rules-armies.html` | 34 | Armies — Renown |
| `RenownWiki\rules-armor.html` | 24 | Armor — Renown |
| `RenownWiki\rules-bandits.html` | 98 | Bandits — Renown |
| `RenownWiki\rules-battles.html` | 66 | Battles — Renown |
| `RenownWiki\rules-core-principles.html` | 69 | Core Principles — Renown |
| `RenownWiki\rules-cunning-actions.html` | 23 | Cunning Actions — Renown |
| `RenownWiki\rules-diplomacy-actions.html` | 24 | Diplomacy Actions — Renown |
| `RenownWiki\rules-diplomacy-treaties.html` | 61 | Diplomacy &amp; Treaties — Renown |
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
| `RenownWiki\rules-resources.html` | 32 | Resources — Renown |
| `RenownWiki\rules-seasons.html` | 25 | Seasons — Renown |
| `RenownWiki\rules-settlements.html` | 33 | Settlements — Renown |
| `RenownWiki\rules-setup-order.html` | 33 | Setup Order — Renown |
| `RenownWiki\rules-shields.html` | 23 | Shields — Renown |
| `RenownWiki\rules-siege-warfare.html` | 60 | Siege Warfare — Renown |
| `RenownWiki\rules-table-setup.html` | 26 | Table Setup — Renown |
| `RenownWiki\rules-territory-terrain.html` | 26 | Territory &amp; Terrain — Renown |
| `RenownWiki\rules-the-turn.html` | 74 | The Turn — Renown |
| `RenownWiki\rules-trade-income.html` | 35 | Trade &amp; Income — Renown |
| `RenownWiki\rules-treasury-upkeep.html` | 54 | Treasury &amp; Upkeep — Renown |
| `RenownWiki\search.js` | 7 |  |
| `RenownWiki\seasons-ref.html` | 22 | Seasons — Renown |
| `RenownWiki\settlement_board.html` | — | generated HTML (5124 KB) |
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
| `CLAIM_TERMS` | 17 | bool | True |
| `COMPANY_TERMS` | 21 | bool | True |
| `HERITAGES` | 25 | bool | False |
| `SHORT_GAME` | 37 | bool | True |
| `SHORT_GAME_YEARS` | 38 | bool | True |
| `DECLINE_FROM_COLLAPSE` | 39 | bool | True |
| `VERSION` | 42 | str | '0.5.0.11' |
| `BLUNDER_THR` | 70 | int | 10 |
| `DICE_PROVENANCE` | 71 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `SACK_EXTORT_PER_TIER` | 74 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 75 | int | 10000 |
| `INTERCEPT_EXTORT_PER_CRAFT` | 76 | int | 100 |
| `WEALTH_EDICT_GOLD` | 77 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 84 | int | 34 |
| `GRAND_AUCTION_MIN` | 85 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 86 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 87 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 88 | dict | 5 |
| `MUSTER_RANGE` | 96 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 97 | bool | False |
| `MARCH_MULTIPLIER` | 98 | int | 2 |
| `PO_MIN` | 99 | int | -10 |
| `PO_MAX` | 100 | int | 10 |
| `UPRISING_COOLDOWN` | 101 | int | 4 |
| `INITIATIVE_MIN` | 102 | int | 0 |
| `INITIATIVE_MAX` | 103 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 104 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 105 | bool | True |
| `INIT_FLOOR` | 106 | bool | False |
| `STANDING_THRESHOLDS` | 107 | dict | 4 |
| `STANDING_RANK` | 116 | dict | 4 |
| `STEADY` | 121 | str | 'Steady' |
| `UNWIELDY` | 122 | str | 'Unwieldy' |
| `TWO_H` | 123 | str | '2H' |
| `DEADLY` | 124 | str | 'Deadly' |
| `SHATTER_ARMOR` | 125 | str | 'Deadly' |
| `UNSTOPPABLE` | 126 | str | 'Unstoppable' |
| `CLEAVE` | 127 | str | 'Cleave' |
| `POISON` | 128 | str | 'Poison' |
| `NIMBLE` | 129 | str | 'Nimble' |
| `DRILLED` | 130 | str | 'Drilled' |
| `DESTROY_SHIELD` | 131 | str | 'Destroy Shield' |
| `BLUNDER` | 132 | str | 'Blunder' |
| `ONE_SHOT` | 133 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 134 | str | 'Second Volley' |
| `DEFLECT` | 135 | str | 'Deflect' |
| `IMMUNE_PANIC` | 136 | str | 'Immune Panic' |
| `UNBREAKABLE` | 137 | str | 'Unbreakable' |
| `PARRY` | 138 | str | 'Parry' |
| `RIPOSTE` | 139 | str | 'Riposte' |
| `NO_PARRY` | 140 | str | 'Awkward' |
| `UNBALANCED` | 141 | str | 'Unbalanced' |
| `CRUDE` | 143 | str | 'Unbalanced' |
| `RECOVER` | 144 | str | 'Recover' |
| `SERRATED` | 145 | str | 'Serrated' |
| `SERRATED_MOD` | 146 | int | 2 |
| `ENDURING` | 147 | str | 'Enduring' |
| `STRAIN` | 148 | str | 'Strained' |
| `MINUS_1_TBH` | 149 | str | 'Shielded' |
| `PONDEROUS` | 150 | str | 'Ponderous' |
| `GUSSETED` | 151 | str | 'Gusseted' |
| `PLANISHING` | 153 | str | 'Gusseted' |
| `SHIELD_WALL` | 154 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 155 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 156 | str | 'Advanced Ranger' |
| `RANGER` | 157 | str | 'Ranger' |
| `FIRST_CHARGE` | 158 | str | 'First Charge' |
| `CHARGE_TACTIC` | 159 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 160 | int | -1 |
| `FIRST_CHARGE_PARRY` | 161 | int | 1 |
| `WEDGE` | 162 | str | 'Cavalry Charge' |
| `HARDENED` | 164 | str | 'Hardened' |
| `ARTICULATED` | 166 | str | 'Articulated' |
| `ARTICULATED_SAVE` | 167 | int | 8 |
| `FLUTED` | 168 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 169 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 172 | str | 'Ranged' |
| `BRACED` | 173 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 174 | dict | 1 |
| `FATIGUE_TOKEN` | 178 | str | 'Fatigue Token' |
| `CRUSADER` | 179 | str | 'Righteous Fervour' |
| `EXPOSED` | 182 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 183 | str | 'Cunning' |
| `PREPARED` | 188 | str | 'Prepared' |
| `BOLSTERED` | 191 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 194 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 197 | int | -4 |
| `CONDEMNED_INFLUENCE` | 202 | int | -4 |
| `IMMUNE` | 204 | str | 'Immune' |
| `immune` | 205 | function |  |
| `NEGATE` | 210 | str | 'Negate' |
| `negate` | 211 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 217 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 218 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 219 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 220 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 221 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 222 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 223 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 224 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 226 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 228 | str | 'Negate Gusseted' |
| `NEGATE_TEMPERED` | 229 | str | 'Negate Gusseted' |
| `NEGATE_RIPOSTE` | 230 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 231 | str | 'Negate Shielded' |
| `HOOK` | 232 | str | 'Hook' |
| `HOOK_1` | 233 | str | 'Hook 1' |
| `HOOK_2` | 234 | str | 'Hook 2' |
| `HOOK_3` | 235 | str | 'Hook 3' |
| `PHALANX` | 236 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 237 | str | 'Immune Hook' |
| `SHIELDED_2` | 238 | str | 'Shielded 2' |
| `SHIELDED_3` | 239 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 240 | str | '-1 to Parry' |
| `HALFSWORD` | 241 | str | 'Halfsword' |
| `DUAL_WIELD` | 242 | str | 'Dual Wield' |
| `FLORENTINE` | 243 | str | 'Florentine' |
| `PIVOTAL` | 244 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 247 | int | 5 |
| `GLOSSARY` | 248 | dict | 215 |
| `MORALE_GLOSSARY` | 399 | dict | 4 |
| `ARMY_MAX_RETINUES` | 425 | int | 25 |
| `FRONT_LINE_MAX` | 428 | int | 10 |
| `RESERVE_MAX` | 429 | int | 5 |
| `MORALE_DICE_MAX` | 430 | int | 5 |
| `ENDURANCE_REGAIN` | 431 | int | 1 |
| `RETINUES` | 435 | dict | 5 |
| `WEAPONS` | 443 | dict | 23 |
| `WEAPON_2H_PROFILES` | 477 | dict | 2 |
| `CAVALRY_WEAPONS` | 478 | tuple | 2 |
| `RANGED_WEAPON` | 479 | list | 3 |
| `RANGED` | 480 | dict | 6 |
| `SHIELDS` | 490 | dict | 6 |
| `ARMORS` | 499 | dict | 6 |
| `TIERS` | 510 | list | 5 |
| `TIER_UNLOCK` | 511 | dict | 5 |
| `STANDING_EFFECTS` | 522 | dict | 4 |
| `TACTIC_PAIRS` | 547 | dict | 28 |
| `TACTIC_MATRIX` | 597 | dict | 49 |
| `TACTICS` | 599 | list | 7 |
| `TACTIC_NOTES` | 604 | dict | 6 |
| `BATTLE_NARRATION` | 617 | dict | 19 |
| `CULTURE_SELF_MADE` | 661 | str | 'Self-made' |
| `CULTURES` | 663 | dict | 15 |
| `NODES` | 831 | dict | 152 |
| `DEPRECATED_NODES` | 1908 | dict | 5 |
| `HOLDING_GROUPS` | 1918 | dict | 9 |
| `SCOPES` | 1935 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1936 | dict | 2 |
| `LINE_LABELS` | 1940 | dict | 32 |
| `lines_of` | 1975 | function |  |
| `REQ_KEY` | 1981 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1982 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1984 | list | 10 |
| `CHAIN_TERM` | 1986 | str | 'Mastery Chain' |
| `SHUTTER_TERM` | 1988 | str | 'Shuttered' |
| `UPKEEP_TERM` | 1992 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1993 | str | 'Supply' |
| `PURSUIT_TERM` | 1995 | tuple | 2 |
| `node_parents` | 1997 | function |  |
| `get_data` | 2005 | function |  |
| `MONUMENT_SUMMARY` | 2014 | dict | 27 |
| `MONUMENT_TRACK_OBJECTIVE` | 2046 | dict | 30 |
| `WONDER_SUMMARY` | 2081 | dict | 4 |
| `FACTIONS` | 2091 | dict | 58 |
| `DEPRECATED_FACTIONS` | 2832 | dict | 3 |
| `INFRASTRUCTURE` | 2843 | dict | 20 |
| `WONDERS` | 2968 | dict | 4 |
| `INFRA_TIERS` | 2969 | list | 5 |
| `HAMLET_RANGE` | 2973 | int | 2 |
| `SETTLEMENTS` | 2978 | dict | 5 |
| `PRESENCE_RANGE` | 2992 | int | 1 |
| `WARD_MODEL` | 2996 | str | 'range1' |
| `WARD_RULES` | 2997 | dict | 2 |
| `WARD_RULE` | 3005 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 3008 | int | 0 |
| `ERAS` | 3013 | dict | 5 |
| `YEAR_TRACK` | 3026 | bool | True |
| `SEASONS_PER_YEAR` | 3027 | int | 4 |
| `PO_BANDS` | 3044 | dict | 11 |
| `po_scale` | 3063 | function |  |
| `po_value` | 3070 | function |  |
| `po_effect` | 3075 | function |  |
| `PUBLIC_ORDER` | 3082 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 3083 | dict | 5 |
| `PO_MODIFIERS` | 3089 | dict | 2 |
| `DOMAIN_BOARD` | 3114 | dict | 6 |
| `TALLY_SUPPORT` | 3143 | bool | True |
| `BANDIT_OPTIONS` | 3153 | dict | 6 |
| `WORKS_PHASE_ACTIONS` | 3166 | int | 2 |
| `CUNNING_PHASE_ACTIONS` | 3167 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 3168 | int | 1 |
| `SEASONS` | 3179 | dict | 4 |
| `TRADE_RULES` | 3188 | dict | 6 |
| `efficient_graph` | 3202 | function |  |
| `EFFICIENT_MULTI` | 3212 | dict | 144 |
| `EFFICIENT` | 3213 | dict | 144 |
| `BANDIT_CAMP_START` | 3221 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3222 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3224 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3225 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3226 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3230 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 3234 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3247 | int | 1 |
| `BANDIT_ERA_STANDING` | 3248 | dict | 5 |
| `BANDITS` | 3249 | dict | 5 |
| `TIMERS` | 3259 | dict | 8 |
| `CHARTER_MIN_RANGE` | 3273 | int | 4 |
| `SETTLE_MIN_RANGE` | 3274 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 3275 | int | 2 |
| `OUTLAW_COUNTRY_START` | 3276 | int | 4 |
| `WILD_OUTLAW` | 3284 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3299 | bool | False |
| `WILD_ZONES_FILL` | 3300 | bool | False |
| `WILD_ZONES_FORMULA` | 3301 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3302 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3303 | str | ', at most 1' |
| `wild_outlaw_count` | 3304 | function |  |
| `BANDIT_CAMP_REACH` | 3311 | str | 'province' |
| `VASSAL_EXCHANGE_CAP` | 3314 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3315 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3316 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3319 | bool | True |
| `BUILD_TIMERS` | 3323 | dict | 11 |
| `HOLDING_UPKEEP` | 3339 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3340 | int | 500 |
| `HOLDING_TIER_COST` | 3342 | dict | 4 |
| `HOLDING_BUILD_COST` | 3352 | dict | 4 |
| `INFRA_TIER_COST` | 3353 | dict | 5 |
| `holding_standing` | 3355 | function |  |
| `holding_cost` | 3362 | function |  |
| `holding_build_time` | 3369 | function |  |
| `holding_build_cost` | 3372 | function |  |
| `HOLDING_COST_TEXT` | 3379 | str | 'each Winter, 500 a Holding and 1000 a M |
| `HOLDING_BUILD_TEXT` | 3380 | str | 'by Standing: Untested 0, Rising 1, Esta |
| `TERRAIN` | 3384 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 3405 | dict | 6 |
| `TACTICAL_TERRAIN` | 3417 | dict | 7 |
| `TACTICAL_GLOBAL` | 3433 | list | 1 |
| `INFLUENCE_GAIN` | 3441 | dict | 4 |
| `HOLDING_KEYWORDS` | 3485 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3509 | dict | 4 |
| `CUNNING_EXTORT` | 3534 | int | 3000 |
| `CUNNING_EXTORT_ENDORSED` | 3535 | int | 6000 |
| `CUNNING_DOUBT` | 3536 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3539 | int | 4000 |
| `ENVOY_OUTCOMES` | 3540 | dict | 5 |
| `ACTIONS` | 3567 | dict | 26 |
| `DEPRECATED_ACTIONS` | 3809 | dict | 2 |
| `TREATIES` | 3814 | dict | 5 |
| `ALLIANCE_MAX_MEMBERS` | 3823 | dict | 6 |
| `ALLIANCE_RULES` | 3825 | list | 5 |
| `EDICT_STREAK_TURNS` | 3840 | int | 5 |
| `DURESS_SOURCES` | 3843 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3845 | int | 40 |
| `GAME_YEARS` | 3846 | int | 10 |
| `DECLINE` | 3853 | bool | True |
| `DECLINE_ERA` | 3854 | str | 'Collapse' |
| `DECLINE_RENOWN` | 3855 | int | 33 |
| `DECLINE_YEAR` | 3856 | int | 9 |
| `DECLINE_TABLE` | 3857 | dict | 10 |
| `DECLINE_START` | 3870 | int | 1 |
| `EDICT_UNIQUE` | 3873 | bool | True |
| `EDICT_UNIQUE_RULE` | 3878 | str | "Sovereign Standing, Monument and Wonder |
| `IMPERIUM_PCT` | 3889 | int | 50 |
| `EDICTS` | 3892 | dict | 9 |
| `BANDIT_BEHAVIOR` | 3910 | dict | 8 |
| `PURSUIT_UPKEEP_BY_TYPE` | 3933 | dict | 3 |
| `UPKEEP_TRACKS` | 3941 | dict | 3 |
| `pursuit_upkeep` | 3948 | function |  |
| `ARMY_UPKEEP_NOTE` | 3959 | str | "Net Army Supply = the sum of each Army' |
| `COSTS` | 3963 | dict | 12 |
| `COUNCIL_DOMAIN` | 3987 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 3988 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 3995 | dict | 4 |
| `SEASON_EXTRA` | 4002 | dict | 1 |
| `MUSTER_PHASE_ACTIONS` | 4004 | int | 1 |
| `VOTE_BY_DOMAIN` | 4007 | bool | True |
| `ENVOY_PHASE_SPRING` | 4011 | NoneType |  |
| `FORUM_DOMAIN` | 4012 | NoneType |  |
| `FORUM_ACTIONS` | 4013 | int | 1 |
| `PHASES` | 4014 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 4015 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 4019 | tuple | 2 |
| `STARTING_TREASURY` | 4020 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 4027 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 4028 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 4030 | bool | True |
| `SETUP_CAPITAL_PICKS` | 4031 | int | 1 |
| `SETUP_HAMLET_PICKS` | 4032 | int | 1 |
| `SETUP_HAMLET_STARTER` | 4033 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 4034 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 4035 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 4039 | int | 0 |
| `HAMLET_REPEATABLE` | 4041 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 4042 | str | 'Common Land' |
| `HAMLET_ONLY` | 4044 | tuple | 1 |
| `HAMLET_ONLY_TEXT` | 4045 | str | 'Manor House' |
| `AGES` | 4051 | dict | 5 |
| `AGE_YEAR_SEASON` | 4058 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 4061 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 4062 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 4063 | int | 4 |
| `BOARD_SIZES` | 4065 | dict | 3 |
| `SIEGE_CALCULUS` | 4071 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 4082 | dict | 2 |
| `PO_GLOSS_TERMS` | 4108 | list | 20 |
| `GLOSSARY_POINTERS` | 4123 | dict | 6 |
| `HOVER_NOLINK` | 4126 | list | 1 |
| `NAME_DISPLAY` | 4135 | dict | 166 |
| `TIER_DISPLAY` | 4189 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4195 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4202 | str | 'Authority' |
| `display_score` | 4212 | function |  |
| `ALIASES` | 4222 | dict | 169 |
| `EFFECT_SHORT` | 4226 | dict | 12 |
| `display` | 4249 | function |  |
| `display_tags` | 4254 | function |  |
| `display_tier` | 4268 | function |  |
| `display_text` | 4290 | function |  |
| `TIMING_LABELS` | 4318 | dict | 7 |
| `LEADIN_RE` | 4328 | Pattern |  |
| `leadin_split` | 4331 | function |  |
| `leadin_wrap` | 4347 | function |  |
| `display_list` | 4352 | function |  |
| `display_md` | 4362 | function |  |
| `display_html` | 4369 | function |  |
| `display_obj` | 4381 | function |  |
| `undisplay` | 4394 | function |  |
| `verify_aliases` | 4403 | function |  |
| `BANDIT_FACES` | 4427 | int | 10 |
| `BANDIT_CUNNING_MIN` | 4428 | int | 10 |
| `die_table_ranges` | 4431 | function |  |
| `die_table_rows` | 4439 | function |  |
| `die_table_text` | 4447 | function |  |
| `die_table_lookup` | 4455 | function |  |
| `die_table_verify` | 4462 | function |  |
| `die_table_weights` | 4481 | function |  |
| `BANDIT_CUNNING_TABLE` | 4491 | dict | 4 |
| `bandit_cunning_ranges` | 4498 | function |  |
| `bandit_cunning_rows` | 4499 | function |  |
| `bandit_cunning_lookup` | 4500 | function |  |
| `bandit_cunning_text` | 4502 | function |  |
| `BANDIT_TACTIC_TABLE` | 4509 | dict | 6 |
| `BANDIT_TACTICS` | 4517 | list | 6 |
| `bandit_tactic_ranges` | 4519 | function |  |
| `bandit_tactic_rows` | 4520 | function |  |
| `bandit_tactic_lookup` | 4521 | function |  |
| `verify_bandit_tables` | 4524 | function |  |
| `RENOWN_MAX` | 4616 | int | 40 |
| `RENOWN_PER_TURN` | 4617 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 4618 | int | 1 |
| `DOMAIN_MAX` | 4623 | int | 24 |
| `AI_DOMAIN_POINTS` | 4630 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 4632 | list | 8 |
| `AI_FAITH_AVOID` | 4643 | list | 5 |
| `AI_STYLE` | 4666 | dict | 3 |
| `AI_ARCHETYPE` | 4692 | dict | 8 |
| `AI_PO_GOLD` | 4706 | int | 800 |
| `AI_MUSTER` | 4708 | dict | 3 |
| `AI_DIPLOMACY` | 4710 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 4723 | dict | 24 |
| `AI_TEMPERAMENT` | 4816 | dict | 15 |
| `FACTION_NAMES` | 5192 | dict | 58 |
| `FACTION_TERM` | 5200 | tuple | 2 |
| `faction_body` | 5206 | function |  |
| `GLOSSARY_CATEGORIES` | 5251 | list | 19 |
| `WIKI_NOLINK` | 5284 | list | 7 |
| `GLOSSARY_SEE` | 5293 | dict | 117 |
| `COND_UPKEEP_FACTOR` | 5350 | float | 0.5 |
| `holding_combat_tags` | 5367 | function |  |
| `holding_upkeep` | 5518 | function |  |
| `holding_domain` | 5531 | function |  |
| `HOLDING_SIM` | 5550 | dict | 152 |
| `AI_PROFILES` | 5562 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5587 | list | 3 |
| `ESCALATION` | 5592 | dict | 13 |
| `CLAIM_DISPLAY` | 5661 | dict | 49 |
| `COMPANY_DISPLAY` | 5717 | dict | 9 |
| `SEASONAL_ECONOMY` | 5745 | dict | 12 |

## 4. Build steps — `CE\build_all_CE.bat`

| Label | Line | Scripts | Echo |
|---|---|---|---|
| `:maps` | 292 | `build_mapapp.py` | --- Map generator app ---; skipped - build_mapapp.py not ported |
| `:cards` | 312 | `generate_cards.py` | --- Cards ---; skipped - generate_cards.py not ported |
| `:docs` | 327 | `md_to_docx.py`, `combat_sheet.py`, `spec_tree_sheet.py`, `playstyle_reference.py`, `pursuit_tiles.py`, `gen_layout.py`, `render_tree.py`, `svg_to_pdf.py`, `domain_board.py`, `infra_board.py`, `settlement_mats.py`, `gen_layout_roots.py`, `gen_settlement_board.py`, `faq_export.py`, `host_sheet.py`, `table_aids.py`, `holding_tree_sheet.py`, `monument_tracks_sheet.py`, `track_cards.py` | --- Docs ---; Rules - with Holdings, Equipment, Factions, glossary, index...; Combat quick-reference sheet...; Specialization trees...; Playstyle reference...; Pursuit ward-tiles...; Pursuit tech tree |
| `:wiki` | 377 | `build_wiki.py` | --- Wiki ---; skipped - build_wiki.py not ported; skipped - wiki_markers.py not ported, build_wiki imports it; skipped - %RULES_MD% not found; Wiki build FAILED - skipping repo push.; Syncing into %WI |
| `:pushrepo` | 432 | `repo_map.py` | --- Push repo (v%VERSION%, DIE=%DIE%) -^> %REPO_DIR% ---; Git LFS not installed ^(https://git-lfs.com^) - skipping repo push so a; large file can't be committed without LFS. Install once, then re-run. |
| `:end` | 513 | — | Done (CHANNEL=%CHANNEL%). |
| `:board` | 523 | `build_board.py` | --- Board ---; skipped - build_board.py not ported; Board -^> %BOARD_OUT% |
| `:tactical` | 542 | `build_board.py` | --- Tactical board ---; skipped - build_board.py not ported; Tactical board -^> %TAC_OUT% |
| `:lore` | 564 | `gen_cultures.py`, `gen_intro.py`, `gen_draft.py`, `gen_pdf.py`, `gen_book_json.py` | --- Lore (world documents from renown_worldlore.py) ---; skipped - %DIR_LORE%\gen_cultures.py not ported; Lore -^> %LORE_OUT% |

## 5. Rules markers — `CE\RULES_push_simple.md`

- **{{TABLE}}** (33): `edicts`, `eras`, `timers`, `seasons`, `ages`, `domain_board`, `net_influence`, `envoy_outcomes`, `influence_gain`, `treaties`, `settlements`, `holding_costs`, `infra_tiers`, `infrastructure`, `build_timers`, `public_order`, `po_modifiers`, `decline`, `trade_rules`, `terrain`, `retinues`, `tactic_matrix`, `siege_calculus`, `bandits_by_era`, `bandit_cunning`, `bandit_armaments_hardcore`, `bandit_tactics`, `holdings`, `weapons`, `ranged`, `shields`, `armor`, `factions`
- **{{GLOSSARY}}** (18): `Reading the Rules`, `Turn & Phases`, `Domains & Scoring`, `Envoys & Voting`, `Actions`, `Treaties`, `Settlements & Holdings`, `Public Order`, `Treasury & Trade`, `Map & Range`, `Army States`, `Battle Structure`, `Equipment Keywords`, `Loadout Unlocks`, `War`, `World`, `Holding Keywords`, `Equipment Tiers`
- **{{ACTIONS}}** (5): `Diplomacy`, `Prowess`, `Cunning`, `Piety`, `Industry`
- **{{LIST}}** (1): `ALLIANCE_RULES`
- **{{TERM}}** (12): `Domain Point`, `Prepared [Action] X`, `Pursuit`, `Mastery Chain`, `Supply`, `Craft`, `Speed X`, `Presence`, `Garrison`, `Blocked`, `Seize the Initiative`, `Outlaw Country`
- **{{IDX}}** (35): `Era`, `Empire Phase`, `Diplomacy Phase`, `Piety Phase`, `Works Phase`, `Muster Phase`, `Cunning Phase`, `Envoy Phase`, `Council Phase`, `Rest Phase`, `Intrigue Phase`, `Tally Phase`, `Season`, `Age`, `Max Influence`, `Negotiate`, `Settlement`, `Hamlet`, `Infrastructure`, `Primitive`, `Developed`, `Sophisticated`, `Prodigious`, `Wondrous`, `Wonder`, `Treasury`, `Revenue`, `Decline`, `Trade Agreement`, `Army`, `Garrison`, `Lay Siege`, `Capture`, `Sack`, `Bandit Camp`
- **{{VAL}}** (108): `AGE_YEAR_SEASON`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAP_THR`, `CHAIN_TERM`, `COUNCIL_DOMAIN`, `CUNNING_PHASE_ACTIONS`, `DECLINE_ERA`, `DECLINE_RENOWN`, `DECLINE_YEAR`, `DOMAIN_BOARD.innate_influence_own_envoys.Untested`, `DOMAIN_POINTS_PER_TURN`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ERAS.Ascension.rank`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Eminence.rank`, `ERAS.Founding.diplomacy_agreements`, `ERAS.Founding.rank`, `ERAS.Founding.renown`, `ERAS.Zenith.rank`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `GAME_YEARS`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDING_BUILD_TEXT`, `INFRASTRUCTURE.Cathedral.empire_bonus`, `INFRASTRUCTURE.Library.requirement`, `INFRASTRUCTURE.Magistrate's Hall.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PIETY_PHASE_ACTIONS`, `PO_MAX`, `PO_MIN`, `RENOWN_MAX`, `RENOWN_PER_TURN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Sergeant.to_hit`, `ROUT_THR`, `SACK_EXTORT_PER_TIER`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.holding_upkeep.Holding`, `SEASONAL_ECONOMY.holding_upkeep.Monument`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.Hamlet.tax_income`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENTS.Metropolis.reach`, `SETTLEMENTS.Village.reach`, `SETTLE_MIN_RANGE`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SHUTTER_TERM`, `SIEGE_CALCULUS.Lay Siege.floor`, `SPOILS_OF_WAR_PLAYER`, `STANDING_RANK.Untested`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `STARTING_TURN_PHASE_OPENER`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `UPRISING_COOLDOWN`, `VASSAL_INFLUENCE_TAKE`, `VASSAL_SPRING_EXTORT`, `WARD_RULE`, `WEALTH_EDICT_GOLD`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`, `WORKS_PHASE_ACTIONS`
- **docx_tables.REGISTRY** (36): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `decline`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

Headings:

| Line | Heading |
|---|---|
| 1 | # Renown |
| 6 | # Introduction |
| 10 | ### Game Synopsis |
| 30 | ### How to Win (Renown) |
| 40 | ### Game Structure |
| 46 | # Core Rules |
| 48 | ## Reading These Rules |
| 65 | ## Core Principles |
| 101 | ## Resources |
| 112 | ## The Turn |
| 126 | ### Timers |
| 134 | ### Empire Phase |
| 147 | ### Muster Phase |
| 151 | ### Cunning Phase |
| 155 | ### Piety Phase |
| 163 | ### Envoy Phase |
| 174 | ### Diplomacy Phase |
| 179 | ### Rest Phase |
| 190 | # Seasons |
| 198 | # Setup |
| 200 | ## Table Setup |
| 205 | ## Setup Order |
| 214 | ### Ages |
| 220 | ## Player Setup |
| 229 | # Domains & Standings |
| 231 | ### Domain Standings |
| 237 | ### Domain Identities & Traits |
| 243 | # Actions & Voting |
| 245 | ## Action Mechanics |
| 247 | ### Sending an Envoy |
| 251 | ### Resolving an Envoy |
| 267 | ### Envoy Resolution Table |
| 287 | ## Influence |
| 295 | ## Diplomacy Actions |
| 304 | ## Prowess Actions |
| 310 | ## Cunning Actions |
| 314 | ## Piety Actions |
| 318 | ### Rule: Wavering Devotion |
| 322 | ## Industry Actions |
| 326 | ### Rule: Industry of Peace |
| 334 | # Diplomacy & Treaties |
| 336 | ### Treaties & Alliances |
| 344 | ### Negotiate |
| 360 | ### Vassalization |
| 380 | # Empire Building |
| 382 | ## Settlements |
| 388 | ### Settlement Wards |
| 392 | ### Chartering Settlements |
| 398 | ### Settlement Reach |
| 402 | ### Hamlets |
| 406 | ## Holdings & Mastery Chains |
| 421 | ### Scope |
| 431 | ## Infrastructure |
| 455 | # Economy |
| 457 | ## Public Order |
| 469 | ### Innate Public Order Modifiers |
| 475 | ## Treasury & Upkeep |
| 501 | ### Insolvency & Bankruptcy |
| 517 | ### Decline{{IDX:Decline}} |
| 524 | ## Trade & Income |
| 526 | ### Who Can Trade |
| 538 | ### Income Types |
| 546 | # Map & Movement |
| 548 | ## Territory & Terrain |
| 558 | ## Movement |
| 564 | ### Rule: Commanding Presence |
| 576 | # Armies |
| 578 | ### Armies Overview |
| 582 | ### Garrisons |
| 586 | ### Mustering |
| 596 | ### Blocked Armies |
| 602 | # Battles & Sieges |
| 604 | ## Battles |
| 608 | ### Beginning a Battle |
| 614 | ### The Skirmish Steps |
| 632 | ### Ending a Battle |
| 639 | ### Tactic Matrix |
| 649 | ## Siege Warfare |
| 654 | ### Siege Timer |
| 660 | ### Beginning a Siege |
| 670 | ### Resolving a Siege |
| 682 | ### Breaking off a Siege |
| 688 | # Bandits |
| 690 | ### Outlaw Country |
| 714 | ### Growing Bandit Camps |
| 720 | ### Bandit Rules |
| 734 | ### Bandit Army Behavior |
| 748 | ### Hardcore |
| 769 | ### Bandit Options |
| 780 | ### Attacking a Bandit Camp |
| 790 | # Holdings |
| 798 | # Equipment |
| 800 | ## Melee Weapons |
| 804 | ## Ranged Weapons |
| 808 | ## Shields |
| 812 | ## Armor |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (80): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `glossPointers`, `hoverNolink`, `domainBoard`, `publicOrder`, `domainBoardFx`, `rank`, `poByEra`, `wikiBase`, `wikiHome`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `icons`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `effShort`, `scoreTerm`, `factionTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `sprites`, `efx`, `atlas`, `kwRules`

Python: `pixel_icons`:28, `load`:51, `strip_md`:58, `has_cond`:103, `to_int`:106, `classify`:109, `_iv`:188, `envoy_fx`:189, `combine_parts`:335, `combine_effects`:376, `rules_payload`:380, `tree_payload`:439, `parse_effects`:473, `parse_mreq`:491, `classify_req_token`:499, `build`:508, `font_faces`:625, `_pursuit_term_template`:650, `render_html`:658, `_style_js`:666, `place_names_payload`:677, `sprite_payload`:698, `find_mapgen`:734, `_board_template`:749, `check_rules`:763, `_val`:894, `council_heading`:903, `rules_section`:907, `phase_steps`:926, `battle_data`:943, `bandit_loadouts`:965, `effects_report`:1019, `_esc_find_csv`:1050, `esc_payload`:1063, `main`:1146

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:377, REALM: the play surface :15_realm.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1, NEGOTIATE (Dec 1 2026): one offer, the same everywhere :18_negotiate.js:1, THE HIGHEST BIDDER (Heritage; Dec 2 2026) :18_negotiate.js:203,  :40_realm_data.js:311, Inspect tool :60_map.js:404, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:82, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:198, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, UNDO / REDO :90_app.js:1, ACTIVITY LOG :90_app.js:43, GAME: save · load · new :90_app.js:102, HOVER KEYWORDS :90_app.js:153

JS functions (1961, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:23 dispScore:00_core.js:26 presR:00_core.js:44 presRof:00_core.js:46 POB:00_core.js:49 poNum:00_core.js:50 efxOf:00_core.js:63 hitOf:00_core.js:64 facHit:00_core.js:65 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:34 lockOn:10_table.js:41 claimOf:10_table.js:42 mine:10_table.js:43 myClaimP:10_table.js:44 canEdit:10_table.js:45 boardEndOn:10_table.js:47 TB:10_table.js:48 seatFloor:10_table.js:50 tSeats:10_table.js:51 tTimer:10_table.js:54 tTurn:10_table.js:55 tBegun:10_table.js:56 tPhase:10_table.js:57 PT:10_table.js:59 tCur:10_table.js:60 tCurW:10_table.js:61 sameP:10_table.js:62 meP:10_table.js:63 canAct:10_table.js:64 seatMap:10_table.js:67 seated:10_table.js:71 isSpring:10_table.js:72 seasonPh:10_table.js:76 councilActNow:10_table.js:77 seasonExtra:10_table.js:79 seasonExtraNow:10_table.js:80 councilDomNow:10_table.js:81 councilOff:10_table.js:82 hostP:10_table.js:83 voteOrd:10_table.js:88 tOrder:10_table.js:90 canHost:10_table.js:91 seatsLocked:10_table.js:93 tStand:10_table.js:96 eraRec:10_table.js:97 diploInf:10_table.js:98 diploCap:10_table.js:99 eraActions:10_table.js:100 envActions:10_table.js:105 envSlots:10_table.js:108 endorsedBonus:10_table.js:114 slotLabel:10_table.js:118 slotOpen:10_table.js:119 withSlots:10_table.js:120 boardFx:10_table.js:125 fxOf:10_table.js:138 inProvinceOf:10_table.js:140 provFx:10_table.js:143 supCut:10_table.js:146 scopeOk:10_table.js:148 sgn:10_table.js:149 fxLabel:10_table.js:150 atWarPair:10_table.js:170 opposeBlock:10_table.js:171 domAsFx:10_table.js:179 innateParts:10_table.js:180 modSum:10_table.js:186 innateInf:10_table.js:188 capPer:10_table.js:190 voteCap:10_table.js:191 inflPool:10_table.js:194 personalEnvoys:10_table.js:195 councilEnvoys:10_table.js:196 tOutcome:10_table.js:197 outText:10_table.js:199 tPlan:10_table.js:202 missionWhy:10_table.js:220 domStarted:10_table.js:223 whisperEligibleEnvoys:10_table.js:224 tSim:10_table.js:227 performEval:10_table.js:324 envNoLegal:10_table.js:332 comboEval:10_table.js:339 failPassFx:10_table.js:351 condFailFx:10_table.js:352 inviteHolders:10_table.js:357 inviteOf:10_table.js:363 actionsOf:10_table.js:364 actReqFlag:10_table.js:366 actInfoHTML:10_table.js:370 buildCostOf:10_table.js:384 minBuildCost:10_table.js:391 actCost:10_table.js:393 domCost:10_table.js:397 addFaith:10_table.js:398 alliedP:10_table.js:399 allyGroup:10_table.js:400 topPair:10_table.js:401 actDoubt:10_table.js:404 followMove:10_table.js:410 musterOpts:10_table.js:497 runMuster:10_table.js:507 costTag:10_table.js:529 fxFull:10_table.js:532 fxShort:10_table.js:533 buildOpts:10_table.js:534 buildPlaces:10_table.js:543 buildTarget:10_table.js:548 runBuild:10_table.js:551 improveOpts:10_table.js:556 expandOpts:10_table.js:562 expandEraWhy:10_table.js:570 runExpand:10_table.js:571 runImprove:10_table.js:577 runSettle:10_table.js:584 industryOpen:10_table.js:590 expediteWhy:10_table.js:595 repairOpts:10_table.js:597 runRepair:10_table.js:600 settName:10_table.js:606 warOnFac:10_table.js:609 milJoin:10_table.js:615 warBreach:10_table.js:620 swDeclared:10_table.js:624 swOneOnly:10_table.js:625 warOn:10_table.js:626 grandVizier:10_table.js:630 tributeShieldOf:10_table.js:634 tributeShielded:10_table.js:635 pfSpec:10_table.js:637 pfHardFlags:10_table.js:638 pfTargets:10_table.js:660 pfSubs:10_table.js:673 pfSubLabel:10_table.js:674 evTxt:10_table.js:676 insteadFx:10_table.js:681 actDom:10_table.js:682 pfActs:10_table.js:683 pfInsteadSrc:10_table.js:685 pfOptName:10_table.js:690 pfOptCol:10_table.js:691 pfWhy:10_table.js:692 pfChip:10_table.js:693 pfBuildHost:10_table.js:697 pfTimerOf:10_table.js:698 pfSummary:10_table.js:702 pfForm:10_table.js:706 boardCounts:10_table.js:767 pendingOf:10_table.js:769 apLines:10_table.js:771 resolveEnvoy:10_table.js:774 campTgt:10_table.js:853 campExtort:10_table.js:854 autoRes:10_table.js:855 resolveQueue:10_table.js:861 contestTarget:10_table.js:862 canAlsoBuild:10_table.js:864 contestWait:10_table.js:867 contestMsg:10_table.js:871 resolveNext:10_table.js:872 tApply:10_table.js:874 recAct:10_table.js:888 actTgtName:10_table.js:890 allActs:10_table.js:891 actsAt:10_table.js:896 actLine:10_table.js:897 realmActsHTML:10_table.js:898 tNext:10_table.js:905 tSetPhase:10_table.js:906 tRestartPhase:10_table.js:910 tAdd30:10_table.js:915 dpGained:10_table.js:919 dpRoom:10_table.js:922 grantDP:10_table.js:924 restOpen:10_table.js:928 dpOwed:10_table.js:930 tEndTurn:10_table.js:931 setSeats:10_table.js:955 tAutoSeat:10_table.js:960 tSig:10_table.js:966 tName:10_table.js:969 tVoteTxt:10_table.js:970 envBadges:10_table.js:971 innateTxt:10_table.js:977 tOutCls:10_table.js:979 tPerformHtml:10_table.js:980 summaryLines:10_table.js:1004 chronOn:10_table.js:1021 chron:10_table.js:1022 chronSnap:10_table.js:1025 chronTick:10_table.js:1032 chronDate:10_table.js:1042 empireChecklistHTML:10_table.js:1043 treeSave:10_table.js:1054 mapRaws:10_table.js:1065 refRawAvail:10_table.js:1068 refCulture:10_table.js:1074 refAvail:10_table.js:1075 treeHTML:10_table.js:1078 infraTreeHTML:10_table.js:1157 rulebookHTML:10_table.js:1188 linkifyRules:10_table.js:1191 renderReference:10_table.js:1195 tCountdown:10_table.js:1210 applyTheme:10_table.js:1226 applySkin:10_table.js:1238 doFire:15_realm.js:8 patch:15_realm.js:16 rlCommit:15_realm.js:23 pOf:15_realm.js:24 standingPhaseActions:15_realm.js:25 holdingEpActions:15_realm.js:30 eurekaKey:15_realm.js:41 eurekaCut:15_realm.js:42 eurekaOn:15_realm.js:43 eurekaAction:15_realm.js:44 buildTimersOf:15_realm.js:46 cutBuildTimer:15_realm.js:52 activeCipherTimers:15_realm.js:58 cipherTimerResolve:15_realm.js:64 empWin:15_realm.js:70 empireHoldingHTML:15_realm.js:71 whisperGateHTML:15_realm.js:108 forgeRetryHTML:15_realm.js:112 courierDeferHTML:15_realm.js:116 rlOpen:15_realm.js:184 rlToggle:15_realm.js:185 renderTable:15_realm.js:190 seasonPlateHTML:15_realm.js:213 seasonDock:15_realm.js:217 seasonHerald:15_realm.js:226 renderRealmMap:15_realm.js:232 domCells:15_realm.js:244 relChips:15_realm.js:251 yearFlow:15_realm.js:258 realmTableHTML:15_realm.js:260 spectating:15_realm.js:303 miniCardHTML:15_realm.js:316 imperiumShares:15_realm.js:328 imperiumTugHTML:15_realm.js:336 timerChipsHTML:15_realm.js:347 phaseCardHTML:15_realm.js:351 empireSummaryHTML:15_realm.js:410 dockCard:15_realm.js:426 dockHTML:15_realm.js:427 envoyQueueHTML:15_realm.js:509 inflPaneHTML:15_realm.js:532 inflCardHTML:15_realm.js:544 declInviteHTML:15_realm.js:564 drawersHTML:15_realm.js:608 diploAutoOpen:15_realm.js:619 turnLogItems:15_realm.js:629 turnLogHTML:15_realm.js:649 realmTimersBrief:15_realm.js:658 yourMoveHTML:15_realm.js:664 declActs:15_realm.js:676 awaySnap:15_realm.js:683 awaySeen:15_realm.js:684 awayHTML:15_realm.js:686 turnDeltaHTML:15_realm.js:702 edictProgress:15_realm.js:710 edictTrackHTML:15_realm.js:719 mcRelHTML:15_realm.js:726 mfOn:15b_mapfirst.js:7 mfSave:15b_mapfirst.js:17 mfSt:15b_mapfirst.js:18 mfTemplate:15b_mapfirst.js:20 mfClassicTemplate:15b_mapfirst.js:26 mfPlace:15b_mapfirst.js:32 mfRibbonPlace:15b_mapfirst.js:39 mfTop:15b_mapfirst.js:43 mfAfter:15b_mapfirst.js:45 settChains:15b_mapfirst.js:75 holdChipHTML:15b_mapfirst.js:79 settChainsHTML:15b_mapfirst.js:82 hudIconsFromData:15b_mapfirst.js:99 domIcon:15b_mapfirst.js:101 mfChromeHome:15b_mapfirst.js:104 mfChrome:15b_mapfirst.js:105 phaseStepIdx:15b_mapfirst.js:111 eraNext:15b_mapfirst.js:118 eraNextTxt:15b_mapfirst.js:122 holdCardHTML:15b_mapfirst.js:126 holdPopShow:15b_mapfirst.js:142 mfZoomAt:15b_mapfirst.js:158 inspPlace:15b_mapfirst.js:185 settEconC:15c_upgrades.js:7 kfmt:15c_upgrades.js:9 wardRootQ:15c_upgrades.js:11 settHoldings:15c_upgrades.js:12 settBadge:15c_upgrades.js:14 lensBarHTML:15c_upgrades.js:21 lensLegendHTML:15c_upgrades.js:22 hexPoly:15c_upgrades.js:25 hexMid:15c_upgrades.js:27 lensApply:15c_upgrades.js:29 mySeat:15c_upgrades.js:45 seenKey:15c_upgrades.js:46 seenGet:15c_upgrades.js:48 seenSet:15c_upgrades.js:49 seenHash:15c_upgrades.js:50 sinceItems:15c_upgrades.js:51 sinceHTML:15c_upgrades.js:56 mapHoverHTML:15c_upgrades.js:65 mfStripTitles:15c_upgrades.js:85 chime:15c_upgrades.js:91 turnAlert:15c_upgrades.js:94 mfCompact:15c_upgrades.js:100 mfDockExtra:15c_upgrades.js:105 mfUpgrades:15c_upgrades.js:127 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 resolveOpen:16_tally.js:13 intrigueKinds:16_tally.js:15 intrigueSilenced:16_tally.js:24 whisperPending:16_tally.js:25 intrigueRun:16_tally.js:27 tallyRun:16_tally.js:38 envLabel:16_tally.js:61 tsId:16_tally.js:62 tRow:16_tally.js:63 envSel:16_tally.js:64 amtSel:16_tally.js:65 intrigueHTML:16_tally.js:66 tallyHTML:16_tally.js:94 inTurn:16_tally.js:109 selVal:16_tally.js:110 tallyTurn:16_tally.js:125 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsDealsOnly:17_diplo_step.js:12 dsCap:17_diplo_step.js:13 dsWho:17_diplo_step.js:14 dsAgreed:17_diplo_step.js:15 dsUsed:17_diplo_step.js:16 dsPartner:17_diplo_step.js:17 dsDone:17_diplo_step.js:18 dsAllDone:17_diplo_step.js:19 dsTreaties:17_diplo_step.js:21 dsTypes:17_diplo_step.js:29 dsFlag:17_diplo_step.js:32 dsSnap:17_diplo_step.js:34 dsRestore:17_diplo_step.js:37 dsCourt:17_diplo_step.js:41 dsCourtRefund:17_diplo_step.js:44 dsEmb:17_diplo_step.js:47 dsFailable:17_diplo_step.js:48 dsEmbDue:17_diplo_step.js:49 dsFail:17_diplo_step.js:50 applyTreaty:17_diplo_step.js:54 dsEnds:17_diplo_step.js:62 dsWarTargets:17_diplo_step.js:67 dsWar:17_diplo_step.js:69 dsClose:17_diplo_step.js:73 dsLog:17_diplo_step.js:74 dsOpenFrom:17_diplo_step.js:77 dsOffer:17_diplo_step.js:78 dsAccept:17_diplo_step.js:81 dsEnd:17_diplo_step.js:93 dsEmbHTML:17_diplo_step.js:100 diploStepHTML:17_diplo_step.js:106 aiDiploStep:17_diplo_step.js:148 negBlank:18_negotiate.js:14 negs:18_negotiate.js:15 negDeals:18_negotiate.js:16 negPays:18_negotiate.js:17 negTurnsLeft:18_negotiate.js:20 negSettsOf:18_negotiate.js:22 negArmiesOf:18_negotiate.js:23 negArmyNear:18_negotiate.js:25 negSignOpts:18_negotiate.js:28 negEndOpts:18_negotiate.js:29 negSideProblems:18_negotiate.js:31 negProblems:18_negotiate.js:40 negHasTerms:18_negotiate.js:46 negSideTxt:18_negotiate.js:48 negText:18_negotiate.js:51 negMoveArmy:18_negotiate.js:56 negApply:18_negotiate.js:61 negPayments:18_negotiate.js:77 negAllies:18_negotiate.js:86 negAllyUsed:18_negotiate.js:87 negSiegeKey:18_negotiate.js:88 negSiegeTimer:18_negotiate.js:89 negOffer:18_negotiate.js:90 negOpenFor:18_negotiate.js:92 negAccept:18_negotiate.js:93 negDecline:18_negotiate.js:102 negLapse:18_negotiate.js:105 negSackValue:18_negotiate.js:109 aiDealOK:18_negotiate.js:110 aiSiegeOffer:18_negotiate.js:117 aiNegTick:18_negotiate.js:122 negSiegeDue:18_negotiate.js:128 negDraft:18_negotiate.js:136 negEditorHTML:18_negotiate.js:137 negSetPath:18_negotiate.js:153 negDockHTML:18_negotiate.js:166 hbWindow:18_negotiate.js:208 isHB:18_negotiate.js:210 hbBid:18_negotiate.js:211 hbBest:18_negotiate.js:212 hbPatron:18_negotiate.js:215 hbSign:18_negotiate.js:216 hbLapse:18_negotiate.js:218 hbBreak:18_negotiate.js:219 aiHBBid:18_negotiate.js:222 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:44 dedupeIds:20_state.js:70 activeBoard:20_state.js:72 reindex:20_state.js:73 pActive:20_state.js:86 dmgMark:20_state.js:88 dmgSrc:20_state.js:89 dmgSrcOf:20_state.js:90 chainOK:20_state.js:92 ignHas:20_state.js:96 flagState:20_state.js:97 ignBtn:20_state.js:102 ignNote:20_state.js:105 unlockStatus:20_state.js:111 nameHit:20_state.js:122 missTxt:20_state.js:123 recomputePC:20_state.js:125 buildTimerMod:20_state.js:130 timerMod:20_state.js:131 withBuildMod:20_state.js:138 pursuitBaseTime:20_state.js:139 infraBaseTime:20_state.js:140 repairTime:20_state.js:142 pursuitBuildTime:20_state.js:143 infraBuildTime:20_state.js:144 buildNote:20_state.js:145 settBaseTime:20_state.js:146 settBuildTime:20_state.js:147 itm:20_state.js:148 infraOn:20_state.js:149 shutToggle:20_state.js:152 shutUpkeep:20_state.js:156 checkinAct:20_state.js:162 gameStarted:20_state.js:163 glogTurn:20_state.js:167 glogSea:20_state.js:168 glogPush:20_state.js:169 glogSync:20_state.js:173 insolvent:20_state.js:176 tGold:20_state.js:178 boardOwnerName:20_state.js:183 empTimers:20_state.js:187 empEconomy:20_state.js:188 empEdicts:20_state.js:195 empPO:20_state.js:196 immuneStrainIn:20_state.js:210 siegeStrains:20_state.js:214 endMax:20_state.js:216 capEnd:20_state.js:217 effStrained:20_state.js:218 empArmies:20_state.js:219 endRow:20_state.js:226 boardEndTurn:20_state.js:229 stepRealmTimer:20_state.js:233 siegeFatigue:20_state.js:236 siegeRouts:20_state.js:243 tickRealm:20_state.js:259 expireBlocks:20_state.js:263 expireBlocksTimed:20_state.js:264 restArmies:20_state.js:268 unstrainLifted:20_state.js:270 empirePhase:20_state.js:271 tickTimers:20_state.js:308 facTypeBonus:20_state.js:317 pursuitUpkeep:20_state.js:320 withBoard:20_state.js:323 setOnline:20_state.js:339 clone:20_state.js:349 jeq:20_state.js:350 isObj:20_state.js:351 merge3:20_state.js:353 idList:20_state.js:368 mergeIdList:20_state.js:369 stMerge:20_state.js:381 splitD:20_state.js:383 joinD:20_state.js:389 save:20_state.js:415 saveIfDirty:20_state.js:424 editing:20_state.js:459 cvar:20_state.js:479 fmt:20_state.js:480 cap:20_state.js:481 settUnbuilt:20_state.js:485 unbuiltMeta:20_state.js:486 settMeta:20_state.js:487 pinSettCell:20_state.js:488 settExpand:20_state.js:489 settFinish:20_state.js:490 settTier:20_state.js:493 occupants:20_state.js:494 hamletOK:20_state.js:495 hamletRoot:20_state.js:498 hamletFits:20_state.js:501 effList:20_state.js:510 effLabel:20_state.js:515 exemptionsOf:20_state.js:516 wardExemptions:20_state.js:525 isFreeRider:20_state.js:526 wardCapOf:20_state.js:528 wardUse:20_state.js:529 needsChain:20_state.js:539 canPlace:20_state.js:542 hamletRepeat:20_state.js:563 setupHamletOK:20_state.js:566 setupHamletOpts:20_state.js:567 setupRawOK:20_state.js:569 setupHoldFlags:20_state.js:570 capitalSett:20_state.js:584 setCapital:20_state.js:585 isCityPlus:20_state.js:587 dbActive:20_state.js:588 standingKey:20_state.js:594 armStanding:20_state.js:595 armStartStandings:20_state.js:600 capBonus:20_state.js:605 eraCapBase:20_state.js:606 eraCap:20_state.js:607 settCount:20_state.js:609 capSrc:20_state.js:610 cityCount:20_state.js:611 eraAllows:20_state.js:613 metroWhy:20_state.js:622 rslug:20_state.js:628 dsOverList:20_state.js:631 dsOverFlags:20_state.js:638 dsAudit:20_state.js:644 dsAuditStale:20_state.js:648 boardFlags:20_state.js:649 onBoard:20_state.js:688 scopeOf:20_state.js:690 realmHolder:20_state.js:691 wonderRacing:20_state.js:693 wonderBuilding:20_state.js:695 wonderStart:20_state.js:696 wonderTaken:20_state.js:701 wonderRace:20_state.js:704 scopeBlock:20_state.js:714 nextTier:20_state.js:719 autoFill:20_state.js:721 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:188 tip:30_empire.js:190 itemRow:30_empire.js:191 flash:30_empire.js:201 addInfraByName:30_empire.js:203 placeHolding:30_empire.js:210 addItem:30_empire.js:231 removeInstance:30_empire.js:242 addPursuitByName:30_empire.js:243 moveInstance:30_empire.js:244 infraReqToks:30_empire.js:260 infraTokStatus:30_empire.js:266 infraReqStatus:30_empire.js:280 infraValid:30_empire.js:285 infraActive:30_empire.js:292 infraReqLinesHTML:30_empire.js:293 masteryInfraToks:30_empire.js:297 masteryInfraHTML:30_empire.js:298 annotReqTok:30_empire.js:305 optionMet:30_empire.js:310 reqStatus:30_empire.js:318 instStatus:30_empire.js:325 chainLine:30_empire.js:332 simpleReq:30_empire.js:341 simpleReqHTML:30_empire.js:353 computeEarned:30_empire.js:361 atomEl:30_empire.js:379 FX_CHIP_TEST:30_empire.js:392 fxParts:30_empire.js:393 effectView:30_empire.js:395 atomsBlock:30_empire.js:406 render:30_empire.js:419 renderTopBar:30_empire.js:480 toggleEmpty:30_empire.js:532 sfxNorm:30_empire.js:541 sfxLabel:30_empire.js:542 settFx:30_empire.js:551 settFxPanel:30_empire.js:574 renderPursuitBoard:30_empire.js:581 wardPiles:30_empire.js:693 wardGrid:30_empire.js:705 unitFor:30_empire.js:732 tryMove:30_empire.js:737 scrollHost:30_empire.js:771 dropTargetAt:30_empire.js:772 clearDropHL:30_empire.js:780 armDrag:30_empire.js:781 beginDrag:30_empire.js:798 dragMove:30_empire.js:812 dragEnd:30_empire.js:824 herPicker:30_empire.js:833 factionFree:30_empire.js:847 herOn:30_empire.js:851 setFaction:30_empire.js:852 facGearFlags:30_empire.js:861 armyTokHolder:30_empire.js:868 armyTokNamed:30_empire.js:869 factionFlags:30_empire.js:870 cultureFactions:30_empire.js:888 facOffered:30_empire.js:896 facPicker:30_empire.js:898 culSelectHTML:30_empire.js:916 domStripe:30_empire.js:922 cultureOf:30_empire.js:924 holdDom:30_empire.js:925 cultureSet:30_empire.js:929 cultureKeep:30_empire.js:934 cultureInfra:30_empire.js:937 derivedCulture:30_empire.js:942 nameCulture:30_empire.js:944 usedSettNames:30_empire.js:946 genPlaceName:30_empire.js:947 nameSett:30_empire.js:953 nameAllSetts:30_empire.js:955 renderFaction:30_empire.js:956 dukeCtl:30_empire.js:966 timerCtl:30_empire.js:967 placementSelect:30_empire.js:973 contribAcc:30_empire.js:988 contribChips:30_empire.js:991 accChips:30_empire.js:992 pursuitDetail:30_empire.js:1000 quickChip:30_empire.js:1024 buildsIntoRow:30_empire.js:1028 nextLinksHTML:30_empire.js:1030 pursuitTable:30_empire.js:1038 pursuitCard:30_empire.js:1065 renderInfraSection:30_empire.js:1158 infraStacks:30_empire.js:1214 infraSummaryEl:30_empire.js:1223 armyUnlocks:30_empire.js:1235 unlockedShieldTiers:30_empire.js:1270 tierOK:30_empire.js:1274 gloss:30_empire.js:1275 glossLookup:30_empire.js:1284 openModal:30_empire.js:1294 closeModal:30_empire.js:1298 dispTags:30_empire.js:1300 kwChipHTML:30_empire.js:1303 esc:30_empire.js:1304 inspectKeyword:30_empire.js:1305 inspectItem:30_empire.js:1327 itemBodyHtml:30_empire.js:1336 optionList:30_empire.js:1354 secondaryOptions:30_empire.js:1371 secondaryValue:30_empire.js:1380 setSecondary:30_empire.js:1381 secondaryField:30_empire.js:1382 loadoutFields:30_empire.js:1391 canDualWield:30_empire.js:1411 weaponForbids:30_empire.js:1413 fixWeaponNotes:30_empire.js:1415 renderArmy:30_empire.js:1418 armyCard:30_empire.js:1451 reqMet:30_empire.js:1546 lanceOnlyOK:30_empire.js:1550 weaponUnlockMet:30_empire.js:1551 moraleBase:30_empire.js:1553 importRules:30_empire.js:1556 armyKitToks:30_empire.js:1563 armyImportSupply:30_empire.js:1571 armyUpkeep:30_empire.js:1575 armySupplyGross:30_empire.js:1577 musterSupply:30_empire.js:1582 raiseCost:30_empire.js:1584 retinueSwapCharge:30_empire.js:1585 moraleCap:30_empire.js:1588 moraleStanding:30_empire.js:1591 moralePO:30_empire.js:1594 effMorale:30_empire.js:1596 isRouted:30_empire.js:1597 armyVals:30_empire.js:1600 armyStats:30_empire.js:1608 noUpkeepTiers:30_empire.js:1638 holdsActive:30_empire.js:1640 playersWithout:30_empire.js:1642 winterHoldUp:30_empire.js:1646 winterInfraUp:30_empire.js:1647 winterSupply:30_empire.js:1648 calcMetrics:30_empire.js:1649 computeTotals:30_empire.js:1726 poTaxMod:30_empire.js:1757 poUpkeepMod:30_empire.js:1763 taxPlus:30_empire.js:1767 winterTax:30_empire.js:1768 occupyTaxOnly:30_empire.js:1776 settInside:30_empire.js:1777 settTax:30_empire.js:1778 tradeIncome:30_empire.js:1781 tradeOwn:30_empire.js:1782 tradeRaw:30_empire.js:1792 goldBreak:30_empire.js:1806 treasLive:30_empire.js:1828 fmtK:30_empire.js:1830 renderGlog:30_empire.js:1832 goldBreakHTML:30_empire.js:1839 goldBreakTxt:30_empire.js:1843 seasonNet:30_empire.js:1844 declineEra:30_empire.js:1853 syncCollapse:30_empire.js:1854 declineTurn:30_empire.js:1856 declineRow:30_empire.js:1857 declineArmies:30_empire.js:1858 declineSupplyGold:30_empire.js:1860 declineGold:30_empire.js:1862 seasonEcon:30_empire.js:1865 seasonBase:30_empire.js:1869 yearBase:30_empire.js:1872 seasonStart:30_empire.js:1874 seaFx:30_empire.js:1877 husbandryGoldFor:30_empire.js:1880 SEASON_DBL_TIER:30_empire.js:1887 tierGoldFor:30_empire.js:1889 seasonDblGold:30_empire.js:1896 SEASON_DBL_TYPE:30_empire.js:1897 boardMetrics:30_empire.js:1898 poCurKey:30_empire.js:1906 poBandName:30_empire.js:1907 poActiveKeys:30_empire.js:1909 poActiveEffects:30_empire.js:1911 poImmune:30_empire.js:1918 poDoubled:30_empire.js:1919 renderPO:30_empire.js:1921 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:72 planSteps:35_plan.js:74 planSort:35_plan.js:75 planAdd:35_plan.js:78 planPanel:35_plan.js:81 planPickHTML:35_plan.js:109 planMarks:35_plan.js:110 planCls:35_plan.js:111 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:53 influenceTotal:40_realm_data.js:58 poModRows:40_realm_data.js:62 totTipSimple:40_realm_data.js:100 totTip:40_realm_data.js:103 epSources:40_realm_data.js:114 topSuz:40_realm_data.js:127 royalMarriage:40_realm_data.js:130 sameAlliance:40_realm_data.js:135 poFloor:40_realm_data.js:138 applyPOFloor:40_realm_data.js:139 epRows:40_realm_data.js:140 poModTotal:40_realm_data.js:156 dpButtons:40_realm_data.js:157 dpNextHTML:40_realm_data.js:161 renderDP:40_realm_data.js:165 dpSpend:40_realm_data.js:168 renderMiniStand:40_realm_data.js:175 renderInfluence:40_realm_data.js:189 renderPOMods:40_realm_data.js:193 siegeState:40_realm_data.js:205 siegeCalc:40_realm_data.js:206 siegeHTML:40_realm_data.js:224 realmTimers:40_realm_data.js:239 timerAddHTML:40_realm_data.js:240 boardTimerRows:40_realm_data.js:244 siegeResolveHTML:40_realm_data.js:250 activeTimersHTML:40_realm_data.js:262 seasonsHTML:40_realm_data.js:268 costsHTML:40_realm_data.js:271 wireDashExtras:40_realm_data.js:274 renderDash:40_realm_data.js:307 domBand:40_realm_data.js:310 mods:40_realm_data.js:313 diplo:40_realm_data.js:318 pk:40_realm_data.js:319 isVassal:40_realm_data.js:321 vassalsOf:40_realm_data.js:322 effPair:40_realm_data.js:323 pairOf:40_realm_data.js:326 pname:40_realm_data.js:327 allianceLabel:40_realm_data.js:328 pboard:40_realm_data.js:329 hasRoad:40_realm_data.js:331 eraRank:40_realm_data.js:334 allianceEra:40_realm_data.js:335 allianceMax:40_realm_data.js:339 allianceMembers:40_realm_data.js:340 allianceRoom:40_realm_data.js:342 allianceOK:40_realm_data.js:344 pairFlags:40_realm_data.js:345 dStatus:40_realm_data.js:353 diploHTML:40_realm_data.js:357 swWhyNot:40_realm_data.js:420 wireDiplo:40_realm_data.js:422 newSide:50_battle.js:8 battle:50_battle.js:9 bq:50_battle.js:11 bqSideKey:50_battle.js:14 bqAdd:50_battle.js:15 bqSideName:50_battle.js:17 bqLoad:50_battle.js:20 sideHex:50_battle.js:23 bqStart:50_battle.js:27 hardcore:50_battle.js:32 banLO:50_battle.js:33 banEquip:50_battle.js:34 banWild:50_battle.js:35 banOpt:50_battle.js:37 banArmyAt:50_battle.js:38 banditArmy:50_battle.js:39 spoilsMul:50_battle.js:46 spoilsVs:50_battle.js:47 campStartGold:50_battle.js:48 banditEra:50_battle.js:49 armBandits:50_battle.js:50 sideArmy:50_battle.js:57 blog:50_battle.js:62 d10:50_battle.js:63 seizeForced:50_battle.js:64 facCombat:50_battle.js:67 apMod:50_battle.js:82 sideUnlocks:50_battle.js:86 sideUnlocks0:50_battle.js:88 sideDomains:50_battle.js:95 standingFxOf:50_battle.js:96 hasArmyTok:50_battle.js:101 g2h:50_battle.js:103 g2hPair:50_battle.js:105 r2n:50_battle.js:107 eqWName:50_battle.js:108 eqOptions:50_battle.js:109 eqCode:50_battle.js:123 eqNow:50_battle.js:126 dualOn:50_battle.js:130 eqWeapon:50_battle.js:131 tacAllowedW:50_battle.js:143 tacAllowedW0:50_battle.js:149 tacAllowedT:50_battle.js:155 tacAllowed:50_battle.js:158 fbFirstOK:50_battle.js:162 tacTooEarly:50_battle.js:163 hillNoFB:50_battle.js:165 tacOK:50_battle.js:166 tacWhyNot:50_battle.js:167 randomTacticPool:50_battle.js:168 rngShield:50_battle.js:172 sideCalc:50_battle.js:174 pickKey:50_battle.js:380 picksBlank:50_battle.js:381 viewerSide:50_battle.js:382 banditRollTactic:50_battle.js:407 sideSwaps:50_battle.js:411 mdLite:50_battle.js:426 fmtModLong:50_battle.js:428 fmtMod:50_battle.js:431 dieRow:50_battle.js:436 rollNeed:50_battle.js:438 rollHTML:50_battle.js:439 battleSprites:50_battle.js:446 dsTip:50_battle.js:455 datasheetHTML:50_battle.js:456 tacticPickHTML:50_battle.js:588 whatIf:50_battle.js:622 recFx:50_battle.js:626 woundChance:50_battle.js:629 tacPair:50_battle.js:636 cellMotifs:50_battle.js:645 tacCells:50_battle.js:651 tacCardBody:50_battle.js:652 tacDetailHTML:50_battle.js:667 rollGuideHTML:50_battle.js:680 narrPl:50_battle.js:713 narrDisp:50_battle.js:714 narrate:50_battle.js:715 rollMeta:50_battle.js:721 chronicleHTML:50_battle.js:734 sideHTML:50_battle.js:737 fatigueImmune:50_battle.js:759 fatiguesNow:50_battle.js:761 endLoss:50_battle.js:764 sideNm:50_battle.js:765 bFlow:50_battle.js:770 instantPanic:50_battle.js:814 actionsHTML:50_battle.js:816 battleOwed:50_battle.js:847 battleOutcome:50_battle.js:853 resultHTML:50_battle.js:860 sideTile:50_battle.js:874 onHill:50_battle.js:877 onGrass:50_battle.js:878 seizeDefault:50_battle.js:880 seizeAuto:50_battle.js:882 seizeHTML:50_battle.js:883 bCmdHTML:50_battle.js:890 tacEdge:50_battle.js:898 tacticExplainHTML:50_battle.js:904 battleRulesHTML:50_battle.js:918 renderBattle:50_battle.js:923 battleGlanceHTML:50_battle.js:968 incoming:50_battle.js:1009 glPush:50_battle.js:1014 roll:50_battle.js:1015 rollCore:50_battle.js:1021 autoApplyCas:50_battle.js:1100 cleaveN:50_battle.js:1103 addCleave:50_battle.js:1104 ripN:50_battle.js:1105 addRip:50_battle.js:1106 setPendCas:50_battle.js:1108 pendCas:50_battle.js:1109 ripCasN:50_battle.js:1111 applyCasNow:50_battle.js:1112 applyCas:50_battle.js:1114 rollBreak:50_battle.js:1116 brkPending:50_battle.js:1120 rollBreakBtn:50_battle.js:1121 panicOwed:50_battle.js:1124 endSkirmish:50_battle.js:1127 endBattle:50_battle.js:1149 wireBattle:50_battle.js:1222 edictTimerLen:50_battle.js:1286 edictChoices:50_battle.js:1288 edictHeldNow:50_battle.js:1297 edictScored:50_battle.js:1301 edictCount:50_battle.js:1302 edictTotal:50_battle.js:1304 edictOwners:50_battle.js:1305 bumpRenown:50_battle.js:1306 edictRenown:50_battle.js:1308 edictCond:50_battle.js:1315 isLandHex:50_battle.js:1325 realmLand:50_battle.js:1326 sideOf:50_battle.js:1327 sideUncontested:50_battle.js:1328 uncontestedCount:50_battle.js:1332 edictHeld:50_battle.js:1334 edictPend:50_battle.js:1339 edictIsPending:50_battle.js:1340 edictDone:50_battle.js:1342 edictPer:50_battle.js:1344 edictClosed:50_battle.js:1346 edictSpent:50_battle.js:1349 edictTick:50_battle.js:1351 srcKind:50_battle.js:1364 duressCounts:50_battle.js:1365 duressMark:50_battle.js:1366 duressStart:50_battle.js:1371 duressTick:50_battle.js:1374 duressShow:50_battle.js:1381 poModBy:50_battle.js:1385 edictTaken:50_battle.js:1393 edictWatch:50_battle.js:1394 checkEdicts:50_battle.js:1400 edictNewsText:50_battle.js:1413 edictBoardHTML:50_battle.js:1414 wireEdicts:50_battle.js:1444 currentEra:50_battle.js:1458 pMark:50_battle.js:1466 domTrackHTML:50_battle.js:1468 standingEffectsHTML:50_battle.js:1477 renderRenown:50_battle.js:1490 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:63 bfCamp:52_battlefield.js:68 bfBuild:52_battlefield.js:72 bfState:52_battlefield.js:86 bfQ:52_battlefield.js:91 bfQRun:52_battlefield.js:94 bfLeave:52_battlefield.js:98 bfMount:52_battlefield.js:104 bfRefresh:52_battlefield.js:112 bfFrontAdv:52_battlefield.js:118 bfAdvance:52_battlefield.js:119 bfLayout:52_battlefield.js:122 bfLaySig:52_battlefield.js:139 bfUpdate:52_battlefield.js:140 bfGear:52_battlefield.js:158 bfFeedPaint:52_battlefield.js:165 bfToast:52_battlefield.js:169 bfDefLine:52_battlefield.js:175 bfReportFloats:52_battlefield.js:181 bfSeen:52_battlefield.js:187 bfFx:52_battlefield.js:189 W_heal:52_battlefield.js:191 bfShards:52_battlefield.js:197 bfAnim:52_battlefield.js:204 bfFloat:52_battlefield.js:206 bfPick:52_battlefield.js:212 bfEffects:52_battlefield.js:222 bfShotTime:52_battlefield.js:273 bfShot:52_battlefield.js:274 autoHome:53_autobattle.js:9 autoOn:53_autobattle.js:12 autoSet:53_autobattle.js:13 autoKick:53_autobattle.js:14 autoBusy:53_autobattle.js:15 autoStep:53_autobattle.js:16 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:14 aiNoteHidden:55_ai.js:15 aiNoteShown:55_ai.js:16 aiCashMargin:55_ai.js:22 aiCashOutlook:55_ai.js:23 aiMem:55_ai.js:28 aiRel:55_ai.js:29 aiRelAdd:55_ai.js:30 aiLearn:55_ai.js:32 aiStandSteps:55_ai.js:44 aiPathCfg:55_ai.js:60 aiSeatKnobs:55_ai.js:61 aiLean:55_ai.js:63 aiDPCost:55_ai.js:67 aiPlan:55_ai.js:72 aiTroopRank:55_ai.js:82 aiWantArmies:55_ai.js:84 aiWarFirst:55_ai.js:87 aiTroopChainBias:55_ai.js:89 aiGearChain:55_ai.js:90 aiChainsN:55_ai.js:100 aiGearFirstOk:55_ai.js:105 aiExtraChains:55_ai.js:107 aiChainNow:55_ai.js:109 aiChainStand:55_ai.js:112 aiFreeWards:55_ai.js:115 aiReserved:55_ai.js:118 aiNextMonument:55_ai.js:120 aiDoubtMatch:55_ai.js:124 aiStandGoals:55_ai.js:132 aiPickDomain:55_ai.js:144 aiSpendDP:55_ai.js:150 aiCouncilPick:55_ai.js:153 aiEraAllows:55_ai.js:165 aiFoe:55_ai.js:167 aiFriend:55_ai.js:169 aiHoldNet:55_ai.js:174 aiHoldPO:55_ai.js:179 aiHoldValue:55_ai.js:180 aiBuildEcon:55_ai.js:182 aiMonOff:55_ai.js:183 aiFaithFloor:55_ai.js:185 aiBuildPick:55_ai.js:186 aiImprovePick:55_ai.js:191 aiTreatyType:55_ai.js:196 aiWarEdge:55_ai.js:208 aiTributeAsk:55_ai.js:215 aiTributeYield:55_ai.js:216 aiTributeResolve:55_ai.js:217 aiNegPrice:55_ai.js:224 aiNegOffer:55_ai.js:228 aiNegAccept:55_ai.js:231 aiNapBreak:55_ai.js:235 aiWarGoing:55_ai.js:236 aiTreatyAccept:55_ai.js:238 aiApplyTreaty:55_ai.js:249 aiOffensive:55_ai.js:259 aiImportY:55_ai.js:261 aiKit:55_ai.js:267 aiRetStrength:55_ai.js:285 aiGearRank:55_ai.js:287 aiOutfit:55_ai.js:293 aiMoveTargets:55_ai.js:320 aiMovable:55_ai.js:322 aiSpine:55_ai.js:342 aiKitOf:55_ai.js:347 aiHitRate:55_ai.js:349 aiFightValue:55_ai.js:355 aiWinChance:55_ai.js:361 aiHuntOk:55_ai.js:366 aiBeats:55_ai.js:368 aiInstUsed:55_ai.js:371 aiPicked:55_ai.js:373 aiNeedsWard:55_ai.js:375 aiMoveAct:55_ai.js:380 aiActCost:55_ai.js:381 aiBanditRef:55_ai.js:383 aiGearNeed:55_ai.js:386 aiHomeThreats:55_ai.js:389 aiCanGo:55_ai.js:398 aiDefKeep:55_ai.js:400 aiMoveTo:55_ai.js:404 aiDangerCamps:55_ai.js:412 aiShelter:55_ai.js:418 aiDefend:55_ai.js:428 aiDisband:55_ai.js:452 aiRetire:55_ai.js:456 aiBooks:55_ai.js:468 booksAuto:55_ai.js:469 aiEngageSize:55_ai.js:485 aiMove:55_ai.js:487 aiFollowMove:55_ai.js:537 aiFollowPending:55_ai.js:544 aiSallies:55_ai.js:549 aiFallbackMuster:55_ai.js:559 aiPrioW:55_ai.js:565 aiScore:55_ai.js:566 aiSurvival:55_ai.js:569 aiPassChance:55_ai.js:577 aiArch:55_ai.js:585 aiStyle:55_ai.js:589 aiGearGain:55_ai.js:591 aiHoldTags:55_ai.js:598 aiActTags:55_ai.js:612 aiFaithNeed:55_ai.js:629 aiBanditThreat:55_ai.js:638 aiBanditNear:55_ai.js:645 aiTend:55_ai.js:652 aiStable:55_ai.js:662 aiWarThreat:55_ai.js:664 aiCunningTarget:55_ai.js:667 aiSit:55_ai.js:672 aiCandidates:55_ai.js:684 aiWinterAdd:55_ai.js:839 aiIntents:55_ai.js:844 aiDeclare:55_ai.js:854 aiPlanFor:55_ai.js:860 aiPerform:55_ai.js:862 aiVoteWant:55_ai.js:897 aiVoteOk:55_ai.js:910 aiTallyReserve:55_ai.js:916 aiVoteAll:55_ai.js:922 aiTacticEval:55_ai.js:935 aiTacticU:55_ai.js:941 aiFallBackAt:55_ai.js:948 aiTacticStance:55_ai.js:949 aiPickTactic:55_ai.js:962 aiBattleTick:55_ai.js:974 bqSideAI:55_ai.js:983 bqAiOnly:55_ai.js:984 aiAutoBattle:55_ai.js:985 aiSlotTurn:55_ai.js:1031 aiEdgeDist:55_ai.js:1044 aiClearOutlaw:55_ai.js:1047 aiDeploy:55_ai.js:1051 aiSetupHoldings:55_ai.js:1066 aiSetupTick:55_ai.js:1072 aiSettleWant:55_ai.js:1091 aiSettleOK:55_ai.js:1094 aiSettleNow:55_ai.js:1099 aiHasSettleSite:55_ai.js:1103 aiPlaceSetts:55_ai.js:1105 aiStartReinforce:55_ai.js:1122 aiTick:55_ai.js:1127 booksTick:55_ai.js:1159 aiAfterRender:55_ai.js:1162 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardPlay:56_ai_hard.js:44 aiHardDPLeft:56_ai_hard.js:48 aiHardNeeds:56_ai_hard.js:52 aiHardGapTo:56_ai_hard.js:58 aiHardGoals:56_ai_hard.js:65 aiHardEst:56_ai_hard.js:72 aiHardRival:56_ai_hard.js:75 aiHardRace:56_ai_hard.js:76 aiHardSovRival:56_ai_hard.js:80 aiHardStratEval:56_ai_hard.js:81 aiHardStrat:56_ai_hard.js:112 aiHardPlan:56_ai_hard.js:119 aiHardPickDomain:56_ai_hard.js:125 aiHardReserve:56_ai_hard.js:136 aiHardYearGold:56_ai_hard.js:140 aiHardWorth:56_ai_hard.js:156 aiHardDefCut:56_ai_hard.js:180 aiHardRivalDoubt:56_ai_hard.js:188 capitalOfP:56_ai_hard.js:255 aiSiegeChoice:56_ai_hard.js:259 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:14 aiTemper:58_ai_temper.js:19 aiLeader:58_ai_temper.js:32 aiHarm:58_ai_temper.js:34 aiAffinity:58_ai_temper.js:41 aiTargetWhy:58_ai_temper.js:55 aiCapitalOdds:58_ai_temper.js:78 aiWarReady:58_ai_temper.js:114 aiTroopChain:58_ai_temper.js:151 aiMeansWar:58_ai_temper.js:225 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:8 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:119 aiEnvoyPre:59e_ai_extras.js:139 aiWarSince:59f_ai_peace.js:12 aiWarLen:59f_ai_peace.js:14 aiWarHome:59g_ai_war_effort.js:29 aiWarHomeOk:59g_ai_war_effort.js:34 aiWarRebuild:59g_ai_war_effort.js:36 aiSupplySaved:59g_ai_war_effort.js:48 aiPlayCfg:59h_ai_hard_plays.js:17 aiPlaysOf:59h_ai_hard_plays.js:19 aiSideKey:59h_ai_hard_plays.js:38 aiSides:59h_ai_hard_plays.js:40 aiSideLead:59h_ai_hard_plays.js:42 aiSWOn:59h_ai_hard_plays.js:61 aiSWMay:59h_ai_hard_plays.js:62 aiSWTarget:59h_ai_hard_plays.js:64 aiOddsC:59i_ai_envoy_odds.js:22 aiVoteShare:59i_ai_envoy_odds.js:25 aiDoubtRoom:59j_ai_doubt_room.js:11 aiWinSide:59k_ai_win_odds.js:27 aiWinFx:59k_ai_win_odds.js:34 aiMoralePass:59k_ai_win_odds.js:46 aiWinFeat:59k_ai_win_odds.js:49 aiAimless:59l_ai_po_era.js:14 aiWarReach:59m_ai_war_reach.js:12 aiWarStage:59m_ai_war_reach.js:27 aiExtortTarget:59o_ai_extort_targets.js:9 aiSetExtortTargets:59o_ai_extort_targets.js:11 aiImmUnrest:59p_ai_unrest_path.js:21 aiPOGain:59p_ai_unrest_path.js:22 aiInfraPO:59p_ai_unrest_path.js:27 aiUnrestCand:59p_ai_unrest_path.js:28 aiUnrestChain:59p_ai_unrest_path.js:34 aiBeaconDrain:59q_ai_beacon.js:10 aiEC:59r_ai_edict_check.js:14 settEdictVal:59r_ai_edict_check.js:17 aiEdictLeader:59r_ai_edict_check.js:20 aiSlotRank:59s_ai_host_slot.js:8 aiSlotClaims:59s_ai_host_slot.js:10 aiSlotBarred:59s_ai_host_slot.js:19 aiBWCfg:59t_ai_board_worth.js:21 aiBWOn:59t_ai_board_worth.js:22 aiBWSit:59t_ai_board_worth.js:25 aiBWClause:59t_ai_board_worth.js:38 aiBoardWorth:59t_ai_board_worth.js:135 aiForcedLead:59x_ai_force_lead.js:8 aiDomCapCfg:59zz_ai_domain_cap.js:6 aiDomCap:59zz_ai_domain_cap.js:8 aiFosterRoom:59zzz_ai_foster_room.js:5 aiPODrift:59zzzz_ai_convert.js:10 aiConvertsOf:59zzzz_ai_convert.js:12 aiSiegeDoomed:59zzzz_ai_sacristy.js:6 aiHarnessChain:59zzzzzz_ai_identity_chains.js:11 aiTroopGated:59zzzzzz_ai_identity_chains.js:23 aiPrudCfg:59zzzzzzz_ai_prudence.js:15 aiTurnIncome:59zzzzzzz_ai_prudence.js:17 aiDeclineReserve:59zzzzzzz_ai_prudence.js:19 aiRichArm:59zzzzzzz_ai_prudence.js:29 aiThinForDecline:59zzzzzzz_ai_prudence.js:35 aiSoloCfg:59zzzzzzzz_ai_solo.js:17 aiSoloDom:59zzzzzzzz_ai_solo.js:18 aiOwnMon:59zzzzzzzz_ai_solo.js:19 aiMonTaken:59zzzzzzzz_ai_solo.js:20 aiSoloOpen:59zzzzzzzz_ai_solo.js:21 aiMonPrefs:59zzzzzzzz_ai_solo.js:22 aiThreatChain:59zzzzzzzz_ai_solo.js:36 aiPrefChain:59zzzzzzzz_ai_solo.js:50 aiWardBlocked:59zzzzzzzz_ai_solo.js:65 aiVoteSides:59zzzzzzzzz_ai_vote_push.js:11 aiPushRoom:59zzzzzzzzz_ai_vote_push.js:13 aiPushWants:59zzzzzzzzz_ai_vote_push.js:17 aiPushSpend:59zzzzzzzzz_ai_vote_push.js:23 aiExchangeOnce:59zzzzzzzzz_ai_vote_push.js:29 aiBuilderLean:59zzzzzzzzzz_ai_infra.js:9 aiSiegeSeat:59zzzzzzzzzzz_ai_siege.js:10 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 hexDist:60_map.js:93 decodeGrid:60_map.js:96 seedCode:60_map.js:106 generateMap:60_map.js:107 parseSeedCode:60_map.js:115 mapZoom:60_map.js:127 reachBonus:60_map.js:133 reachOffsets:60_map.js:146 reachOwners:60_map.js:148 resShown:60_map.js:164 nodesMode:60_map.js:165 reachResources:60_map.js:167 settReachHexes:60_map.js:177 rawClaims:60_map.js:188 spr64:60_map.js:207 mapSprId:60_map.js:208 mapSprDefs:60_map.js:209 edictFx:60_map.js:232 edictFxTxt:60_map.js:236 edictFxBehind:60_map.js:238 edictFxFront:60_map.js:240 tMix:60_map.js:253 hStr:60_map.js:258 rng32:60_map.js:259 mapScatter:60_map.js:260 propPaths:60_map.js:282 pxSwatch:60_map.js:286 mapSpr:60_map.js:291 eqSVG:60_map.js:297 sprSVG:60_map.js:300 stIcon:60_map.js:309 armyGear:60_map.js:310 armyUFor:60_map.js:312 stDedup:60_map.js:317 stTip:60_map.js:323 eqTip:60_map.js:325 stIconSVG:60_map.js:331 plateStatus:60_map.js:333 plateFont:60_map.js:335 plateInk:60_map.js:336 plateBox:60_map.js:337 mapPlate:60_map.js:344 settBadgeTip:60_map.js:355 settPlate:60_map.js:358 settBehind:60_map.js:370 settInsideMarks:60_map.js:374 mapBarHTML:60_map.js:389 mapUnplaced:60_map.js:402 terrOwners:60_map.js:407 terrFlags:60_map.js:409 unrestCamps:60_map.js:415 intrudersOf:60_map.js:417 settReach:60_map.js:421 settEcon:60_map.js:423 pillageOK:60_map.js:433 pillageCheck:60_map.js:434 pillageTargets:60_map.js:438 pillageOpts:60_map.js:444 pillageMult:60_map.js:455 runPillage:60_map.js:456 armyStatus:60_map.js:471 mapMarkers:60_map.js:486 inspHTML:60_map.js:497 inspWard:60_map.js:501 inspTerrain:60_map.js:510 inspHead:60_map.js:526 inspCell:60_map.js:529 inspStatTip:60_map.js:535 inspStat:60_map.js:536 g:60_map.js:540 inspCan:60_map.js:541 inspArmy:60_map.js:542 settStatus:60_map.js:563 settStatusMarks:60_map.js:573 inspSett:60_map.js:577 envoyFor:60_map.js:613 armyMusterBtn:60_map.js:616 inspCamp:60_map.js:627 engageTargets:60_map.js:641 wireInsp:60_map.js:648 mapLayers:60_map.js:674 contestBands:60_map.js:805 mapSVG:60_map.js:814 outlawReport:60_map.js:816 banditDomain:60_map.js:827 campKey:60_map.js:830 banditAutoHTML:60_map.js:832 armyName:60_map.js:841 syncMapTiers:60_map.js:843 mapLinkBad:60_map.js:851 mapLinksHTML:60_map.js:852 wireBanditAuto:60_map.js:863 banditAuto:60_map.js:869 BST:60_map.js:870 bLog:60_map.js:871 hk:60_map.js:873 mapSetts:60_map.js:874 cellPlayer:60_map.js:875 cellClaimed:60_map.js:877 pinNewCell:60_map.js:879 cellSett:60_map.js:885 mapArmies:60_map.js:888 cellArmy:60_map.js:889 cellTitle:60_map.js:892 byDist:60_map.js:896 isWild:60_map.js:900 wildZones:60_map.js:901 outlawZones:60_map.js:903 zoneOf:60_map.js:908 zoneOwners:60_map.js:909 outlawOwners:60_map.js:915 outlawOwner:60_map.js:920 outlawOf:60_map.js:922 campWild:60_map.js:924 wildCount:60_map.js:926 wildDone:60_map.js:927 autoDeploy:60_map.js:933 placeWildOutlaw:60_map.js:963 rescatterWild:60_map.js:985 pieceAura:60_map.js:989 wardMap:60_map.js:995 wardsOf:60_map.js:996 wardRoom:60_map.js:997 wardFill:60_map.js:999 wardCand:60_map.js:1001 wardRoomCap:60_map.js:1006 garrisonTargets:60_map.js:1014 presHexes:60_map.js:1022 wardAuto:60_map.js:1026 wardPrune:60_map.js:1038 wardMarks:60_map.js:1041 campInRange:60_map.js:1053 settleWhere:60_map.js:1059 settleLocked:60_map.js:1067 settleBlock:60_map.js:1068 settleOverlay:60_map.js:1074 hexFree:60_map.js:1077 terrainBlock:60_map.js:1080 spawnCamp:60_map.js:1086 growCamps:60_map.js:1089 outlawSpotOk:60_map.js:1097 capitalKey:60_map.js:1099 newOutlawSpots:60_map.js:1100 placeOutlaw:60_map.js:1105 spawnOrPlace:60_map.js:1110 setupCamps:60_map.js:1113 spawnCampAt:60_map.js:1118 fosterSpot:60_map.js:1122 immuneUprising:60_map.js:1125 banditTargetMods:60_map.js:1126 cunningAction:60_map.js:1129 endorsedExtort:60_map.js:1130 banditSpared:60_map.js:1133 seasonCampOffer:60_map.js:1142 seasonCampPlace:60_map.js:1144 seasonPacifyOffer:60_map.js:1150 pacifyCamps:60_map.js:1152 seasonPacify:60_map.js:1153 aiPacifyPick:60_map.js:1161 campDirector:60_map.js:1167 campAiPick:60_map.js:1169 campChosen:60_map.js:1172 campDivert:60_map.js:1175 campKeyOf:60_map.js:1176 banditAct:60_map.js:1177 uprisingCheck:60_map.js:1218 uprisingSpawn:60_map.js:1223 fosterPlace:60_map.js:1227 runBanditMechanics:60_map.js:1233 banditSpeed:60_map.js:1261 banditAuraList:60_map.js:1263 banditRun:60_map.js:1270 banditFlow:60_map.js:1279 moveCamp:60_map.js:1283 moveBandit:60_map.js:1286 banditReturn:60_map.js:1294 siegeTimerVs:60_map.js:1300 banditSiegeTimer:60_map.js:1302 banditArmyKeys:60_map.js:1305 banditMoves:60_map.js:1306 skimLive:60_map.js:1376 destClaims:60_map.js:1379 destCun:60_map.js:1380 destPick:60_map.js:1381 destWho:60_map.js:1382 bhHolders:60_map.js:1387 blackHoldBy:60_map.js:1389 banditSkims:60_map.js:1393 provinceCampExtort:60_map.js:1409 creditSkims:60_map.js:1414 envoyOutcome:60_map.js:1421 banditCunningHTML:60_map.js:1426 dieLookup:60_map.js:1443 terrainTablesHTML:60_map.js:1446 mapToolsHTML:60_map.js:1469 banditPanelHTML:60_map.js:1503 mapAsP:60_map.js:1519 mapLinkEl:60_map.js:1523 mapShow:60_map.js:1532 mapEditBlock:60_map.js:1535 mapGuard:60_map.js:1544 guarded:60_map.js:1546 pfMapCtx:60_map.js:1551 wardHexOf:60_map.js:1554 armyHexOf:60_map.js:1556 pfMapOpts:60_map.js:1557 pfMapPick:60_map.js:1567 pfMapLayer:60_map.js:1572 mapCellClick:60_map.js:1579 wireMap:60_map.js:1619 atlasOn:61_atlas.js:13 atlasMapOn:61_atlas.js:14 setMapStyle:61_atlas.js:15 setPieceStyle:61_atlas.js:16 atlasTile:61_atlas.js:20 atlasSymbol:61_atlas.js:22 applyIconSet:61_atlas.js:24 atlOwn:61_atlas.js:31 atlHex:61_atlas.js:32 atlasBase:61_atlas.js:35 atlasEmblems:61_atlas.js:85 atlasCounterInner:61_atlas.js:95 atlasCounter:61_atlas.js:103 atlasCounterSVG:61_atlas.js:105 atlasBfDefs:61_atlas.js:109 atlasBfGround:61_atlas.js:110 atlasBfCamp:61_atlas.js:125 atlasSwatch:61_atlas.js:133 atlasPiece:61_atlas.js:136 atlasWard:61_atlas.js:148 wardName:61_atlas.js:154 atlasHexSett:61_atlas.js:167 hexRoadRoutes:61_atlas.js:185 atlasRoads:61_atlas.js:206 atlasInsideBehind:61_atlas.js:220 atlasInsideMarks:61_atlas.js:222 atlasCamp:61_atlas.js:229 pixHexSett:62_pixhex.js:7 pixHexPiece:62_pixhex.js:35 pixRoads:62_pixhex.js:45 afMeta:63_armyform.js:5 afHash:63_armyform.js:6 armyRows:63_armyform.js:8 sprRowsPaths:63_armyform.js:27 armyForm:63_armyform.js:32 portSVG:63_armyform.js:37 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:46 siegeDoubleOK:70_rules.js:47 envoyBlocked:70_rules.js:52 waverBlocks:70_rules.js:54 pietyBlocked:70_rules.js:55 actRestrict:70_rules.js:58 actRiders:70_rules.js:71 settById:70_rules.js:83 besiegeExempt:70_rules.js:85 settBesieged:70_rules.js:86 armySieging:70_rules.js:88 armyBesieged:70_rules.js:90 armyStateTags:70_rules.js:91 armyHeld:70_rules.js:101 armyBlocked:70_rules.js:104 immuneBlocked:70_rules.js:105 cellBlocked:70_rules.js:106 blockedMoveFails:70_rules.js:108 garrisonSizes:70_rules.js:112 hasGarrisons:70_rules.js:113 garrisonGear:70_rules.js:115 garrisonOf:70_rules.js:116 garrisonsOf:70_rules.js:120 garrisonCard:70_rules.js:121 standingOnceRows:70_rules.js:142 onceEffects:70_rules.js:144 onceState:70_rules.js:145 onceWindowNow:70_rules.js:149 onceWhere:70_rules.js:155 onceSeasonNow:70_rules.js:162 onceRuleRow:70_rules.js:163 onceRulesHTML:70_rules.js:165 onceAllRulesHTML:70_rules.js:167 onceHTML:70_rules.js:168 onceUse:70_rules.js:182 noteAdd:70_rules.js:191 recoupNote:70_rules.js:193 UPKEEP:70_rules.js:200 SUPPLY:70_rules.js:201 blackMarketReact:70_rules.js:204 extortReact:70_rules.js:211 cunningExtortMore:70_rules.js:217 extortGroup:70_rules.js:221 extortGold:70_rules.js:225 danegeldRows:70_rules.js:241 loans:70_rules.js:250 loanReqs:70_rules.js:251 loanTerms:70_rules.js:252 loanInterest:70_rules.js:255 loanOK:70_rules.js:257 lentThisTurn:70_rules.js:258 runLoans:70_rules.js:259 loanAmtIn:70_rules.js:265 loansHTML:70_rules.js:266 lendNow:70_rules.js:287 autoExtortRows:70_rules.js:307 extortSlots:70_rules.js:316 exTargets:70_rules.js:319 extortTargetRows:70_rules.js:320 extortFlows:70_rules.js:327 extortCardHTML:70_rules.js:338 runAutoExtort:70_rules.js:349 firstDoubtRed:70_rules.js:377 fdState:70_rules.js:381 gainDoubt:70_rules.js:385 fdGold:70_rules.js:390 siegeOn:70_rules.js:394 hamletSett:70_rules.js:397 siegeBlocked:70_rules.js:398 laySiegeStart:70_rules.js:400 siegeDefender:70_rules.js:407 siegeBattleQueued:70_rules.js:409 siegeDefenderHolds:70_rules.js:411 siegeCaptureAt:70_rules.js:412 boardSiegesDue:70_rules.js:416 convertNums:70_rules.js:436 convertOn:70_rules.js:438 convertPick:70_rules.js:441 convertWhyNot:70_rules.js:445 convertStart:70_rules.js:448 convertResolve:70_rules.js:451 endSettlementSieges:70_rules.js:456 besiegedCount:70_rules.js:457 pById:70_rules.js:458 nextId:70_rules.js:459 captureTransfer:70_rules.js:463 wondersIn:70_rules.js:488 wondersMove:70_rules.js:490 vassalizeDue:70_rules.js:497 vassalizeBy:70_rules.js:505 captureDestroy:70_rules.js:515 sackWards:70_rules.js:526 sackApply:70_rules.js:531 banditSack:70_rules.js:550 resolveRealm:70_rules.js:563 sackLocks:70_rules.js:574 armyHex:70_rules.js:578 settHex:70_rules.js:579 musterLimit:70_rules.js:580 musterTick:70_rules.js:588 musterStep:70_rules.js:591 canMuster:70_rules.js:599 hasMusterField:70_rules.js:600 charterFlags:70_rules.js:603 selArmy:70_rules.js:630 canMoveArmy:70_rules.js:631 armyBesiegeExempt:70_rules.js:633 canEnterSett:70_rules.js:635 armyInside:70_rules.js:637 enterCheck:70_rules.js:640 freeHexNear:70_rules.js:642 kickOut:70_rules.js:645 armiesInside:70_rules.js:648 terrPen:70_rules.js:650 terrBlocked:70_rules.js:651 terrWaterStop:70_rules.js:652 terrStrain:70_rules.js:653 provinceOf:70_rules.js:655 moveTraits:70_rules.js:658 moveSpeedFlag:70_rules.js:663 speedOf:70_rules.js:666 hexNb:70_rules.js:699 auraSources:70_rules.js:704 moveRange:70_rules.js:714 harborWaters:70_rules.js:759 byHarborWater:70_rules.js:765 moveInfo:70_rules.js:766 moveStops:70_rules.js:769 siegeRetreat:70_rules.js:776 interceptMove:70_rules.js:795 interceptWho:70_rules.js:802 peaceEndSieges:70_rules.js:811 moveEndTriggers:70_rules.js:818 marchTriggers:70_rules.js:828 prowessEndTriggers:70_rules.js:833 waterBlockers:70_rules.js:835 moveArmyTo:70_rules.js:839 moveOverlay:70_rules.js:865 movePanelHTML:70_rules.js:878 set:70_rules.js:889 computeAll:70_rules.js:890 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:235 lockBlock:80_scene_shell.js:244 adminUI:80_scene_shell.js:258 firstHostOpen:80_scene_shell.js:274 firstHostBtn:80_scene_shell.js:275 hudSign:80_scene_shell.js:281 hudData:80_scene_shell.js:282 hudTips:80_scene_shell.js:291 renderHUD:80_scene_shell.js:304 hudSeasons:80_scene_shell.js:324 hudMoneyRow:80_scene_shell.js:326 ageStripHTML:80_scene_shell.js:338 setupOn:80_scene_shell.js:352 renderSetup:80_scene_shell.js:353 checkedIn:80_scene_shell.js:391 checkinFD:80_scene_shell.js:392 checkinTxt:80_scene_shell.js:398 checkinHTML:80_scene_shell.js:399 setupHoldHTML:80_scene_shell.js:406 renderTurnStrip:80_scene_shell.js:441 syncBoardEndBtn:80_scene_shell.js:476 mnavSync:80_scene_shell.js:492 herName:80_scene_shell.js:503 setCulture:80_scene_shell.js:504 herKey:80_scene_shell.js:505 lumOf:80_scene_shell.js:506 herMix:80_scene_shell.js:510 herN:80_scene_shell.js:512 herPaths:80_scene_shell.js:513 heraldOf:80_scene_shell.js:518 mapBanner:80_scene_shell.js:521 pTok:80_scene_shell.js:524 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 eraPopRow:85_ux.js:95 hudPop:85_ux.js:96 hudPopClose:85_ux.js:97 renderChrome:85_ux.js:103 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:15 welcomeClose:86_welcome.js:17 welcomeProfile:86_welcome.js:20 culHer:86_welcome.js:23 domDots:86_welcome.js:26 radarSVG:86_welcome.js:27 heritagesFor:86_welcome.js:35 seatCard:86_welcome.js:37 seatView:86_welcome.js:47 culDetail:86_welcome.js:52 profileView:86_welcome.js:65 welcomeRender:86_welcome.js:75 welcomeClick:86_welcome.js:87 undoSnap:90_app.js:5 undoRecord:90_app.js:7 undoRebase:90_app.js:13 undoScoped:90_app.js:14 undoApply:90_app.js:15 doUndo:90_app.js:32 doRedo:90_app.js:33 undoButtons:90_app.js:34 actSnap:90_app.js:47 actRebase:90_app.js:48 actJoin:90_app.js:50 actSchedule:90_app.js:53 fmtG:90_app.js:54 boardDiff:90_app.js:55 actFlush:90_app.js:87 gameAllowed:90_app.js:104 gameData:90_app.js:105 refreshGames:90_app.js:106 gameReplace:90_app.js:109 newGameState:90_app.js:114 isReady:90_app.js:140 readyCheck:90_app.js:141 gslug:90_app.js:155 gkLink:90_app.js:177 kwify:90_app.js:182 kwPart:90_app.js:185 wikiA:90_app.js:196 gkHtml:90_app.js:197 openFromHash:90_app.js:218 setLift:90_app.js:249 gkShow:90_app.js:258 gkHide:90_app.js:262 gkFor:90_app.js:263 chatHdr:90_app.js:322 chatTargets:90_app.js:328 chatParse:90_app.js:330 chatColor:90_app.js:338 chatLine:90_app.js:339 chatRender:90_app.js:343 chatSys:90_app.js:349 chatComplete:90_app.js:364
```
