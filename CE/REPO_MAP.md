# REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`)

Generated 2026-12-26 · data VERSION `0.5.1.2` · HEAD `9cc089b4 2026-12-26`

Hand-written orientation: `CLAUDE.md` (same folder). Paths below are relative to the repo root.

## 1. Folder tree

```
./  (12 files)
  0.4.8 Updated Docs/  (7 files)
  0.4.8.1/  (36 files)
  Assets/  (102 files, generated/assets — not indexed)
  CE/  (71 files)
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
    Simulator/  (38 files)
      engine/  (4 files)
      lab_out/  (4 files, generated/assets — not indexed)
      report/  (4 files)
    Tasks/  (22 files)
    ask-the-bot/  (3 files)
    built/  (0 files)
    lab_out/  (4612 files, generated/assets — not indexed)
    mapgen/  (21 files)
      maps/  (20 files)
    outputs/  (370 files, generated/assets — not indexed)
    references/  (111 files)
      board/  (4 files)
        js/  (83 files)
      cards/  (3 files)
      fonts/  (22 files, generated/assets — not indexed)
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
  RenownWiki/  (164 files)
    boardgame/  (150 files)
      fonts/  (3 files, generated/assets — not indexed)
      mapgen/  (1 files)
    fonts/  (3 files, generated/assets — not indexed)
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
| `CE\REPO_MAP.md` | 2517 | REPO_MAP — generated index (do not edit; run `python CE/repo_map.py`) |
| `CE\RULES_AUDIT.md` | 130 | Rules audit — RULES_push_simple.md (Nov 18) |
| `CE\RULES_push.md` | 649 | Renown |
| `CE\RULES_push_simple.md` | 796 | Renown |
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
| `CE\renown_data.py` | 7127 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_CE.py` | 2718 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_boardgame.py` | 6410 | renown_data_boardgame — the board game version of Renown: Holdings, gear, rules numbers and texts. EDIT THIS FILE for that version. |
| `CE\renown_data_d10.py` | 7127 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d10_legacy.py` | 5076 | renown_data_d10_legacy — FROZEN 2026-10-30. The legacy (SIMPLE=0) data: innate + mastery Pursuits, the |
| `CE\renown_data_d10_pre_tree_2026-11-08.py` | 4524 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_data_d8.py` | 2801 | renown_data — single source of truth (CSV/0.4.8 branch, card-verified) |
| `CE\renown_server.bat` | 16 | renown_server.bat - (re)start the Renown board server in WSL. |
| `CE\repo_map.py` | 258 | repo_map.py — write REPO_MAP.md next to this file (CE/, beside CLAUDE.md): a generated index of the Renown repo for |
| `CE\run_tournament_d10.bat` | 175 | Renown d10 tournament runner  —  CE build |
| `CE\run_tournament_d10.py` | 139 | run_tournament_d10.py — run the Renown tournament against the d10 build. |
| `CE\run_turn_tournament_d10.bat` | 68 | Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat) |
| `CE\run_turn_tournament_d10.py` | 395 | run_turn_tournament_d10.py — turn-matched tournament: armies from simulated games fight only armies of the same turn. |
| `CE\sprites.py` | 7780 | sprites.py — pixel sprites for the settlement board scene (skins: farmstead, blackletter, scene). |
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
| `CE\Simulator\teach_test.js` | 18 | teach_test.js — replays the Teaching Guide's first Year in the board's own rules: each turn's Season gold, each Holding's price and Build Timer. |
| `CE\Simulator\temper_proposal_dec2.json` | 11 |  |
| `CE\Simulator\trace_game.js` | 26 | trace_game.js — play one all-AI game and print, turn by turn, what each bot considered and chose. |
| `CE\Simulator\treaty_test.js` | 67 | treaty_test.js — live test of the Dec 24 2026 rules: Alliances (Trade Agreement with every member, every member agrees, leaving and |
| `CE\Simulator\war_report.py` | 164 | Wars and conquest digest for sim_report (section 7c). Dec 21 2026. |
| `CE\Simulator\whatwins.py` | 100 | whatwins.py <run> [<run> ...] [--hard-only] [--min N] — which Monuments, Wonders, Holdings, Edicts and actions go with winning? |
| `CE\Simulator\wire_test.js` | 269 | wire_test.js — live test of the Holding clauses the wiring audit can only read in parts (Dec 22 2026): Abbey, Aristocratic Court, Black Market, |
| `CE\Simulator\wiring_audit.js` | 94 | wiring_audit.js — is every effect clause in the data acted on by the board?  (Dec 4 2026) |
| `CE\Simulator\engine\dom_shim.js` | 81 | dom_shim.js — a do-nothing browser for running the settlement board's script headless. |
| `CE\Simulator\engine\info_probe.js` | 57 | info_probe.js — appended after sim_core.js when env SIM_INFO=1 (load_board.js). Record-only: what game information each AI |
| `CE\Simulator\engine\load_board.js` | 47 | load_board.js — read the built settlement board once and hand back its script, ready to run in a sandbox. |
| `CE\Simulator\engine\sim_core.js` | 578 | sim_core.js — appended inside the settlement board's script (same scope: D, tSim, aiTick, roll, … are all in reach). |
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
| `CE\references\aid_kit.py` | 192 | aid_kit.py - the printed aids' shared look (player_aid, combat_sheet, host_sheet, setup_sheet): Letter pages in the rulebook's fonts and colours. |
| `CE\references\atlas_art.py` | 724 | Atlas map style for the settlement board (Dec 15 2026, tabled for review; Pixel stays the default). |
| `CE\references\atlas_icons.py` | 409 | Atlas map style (board setting, Dec 15 2026; tabled for review): an ink picture for every Holding, keyed by its PRINTED |
| `CE\references\atlas_ui_icons.py` | 181 | Atlas map style (Dec 15 2026, tabled for review): ink-and-wash versions of the board's small symbols, each drawn in a |
| `CE\references\bandit_card.py` | 230 | bandit_card.py - Bandit Card (landscape Letter), held by the Host with the Host token: Bandit Mechanics, what camps do, how to |
| `CE\references\build_compendium.js` | 133 | build_compendium.js — render the Compendium .docx from renown_data JSON, |
| `CE\references\build_compendium.py` | 394 | build_compendium2.py — redesigned Compendium .docx from compendium_data.json. |
| `CE\references\build_wiki.py` | 803 | build_wiki.py - the wiki: the rulebook, look-up pages, every Holding, the world and the video game, as linked HTML pages. |
| `CE\references\build_wiki_both.py` | 36 | build_wiki_both.py - the wiki of both games in one folder (Dec 24 2026): the RPG (renown_data_d10.py) at its top, so its addresses |
| `CE\references\card_copies.py` | 68 | card_copies.py — print-quantity logic for pursuit cards, driven by the spec |
| `CE\references\card_icons.py` | 876 | card_icons.py - MOCK-UP (Dec 5 2026): pixel icons for card text, shared by icon_mockup.py (HTML) and track_cards.py (PDF). |
| `CE\references\card_legend.py` | 154 | card_legend.py - MOCK-UP (Dec 5 2026): a printable legend (one letter page) for the track cards: the icons the cards |
| `CE\references\card_sheet.py` | 680 | Renown — Specialization card sheet generator. |
| `CE\references\ce_paths.py` | 125 | ce_paths.py — path bootstrap for the d10 build. |
| `CE\references\combat_sheet.py` | 71 | combat_sheet.py - the combat aid: one Letter sheet, printed double-sided, one for each two players. |
| `CE\references\combine_docx.py` | 257 | combine_docx.py — append the Compendium after the Rules doc as one book: |
| `CE\references\compendium_data.json` | 3273 |  |
| `CE\references\court_mat.py` | 144 | court_mat.py - the Court Phase board (Dec 22 2026), 17 x 11 in, the Realm panel's size. |
| `CE\references\cover.py` | 45 | cover.py — the rulebook's cover art: a stretch of map in the Atlas style, drawn by the video game's own map code (as the printed map is). |
| `CE\references\culture_sheet.py` | 73 | culture_sheet.py - the Cultures: who each one is, what it builds and what it needs for that (Letter pages, five to a page). |
| `CE\references\display_pdf.py` | 122 | display_pdf.py — NAME_DISPLAY for every reportlab sheet (cards, tiles, equipment, combat). |
| `CE\references\docx_tables.py` | 896 | docx_tables.py — generate Word table fragments (OOXML) from renown_data. |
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
| `CE\references\gen_settlement_board.py` | 1333 | gen_settlement_board.py  --  Renown settlement-board emulator generator. |
| `CE\references\generate_cards.py` | 93 | generate_cards.py — one entry point for ALL card generation, driven entirely |
| `CE\references\holding_editor.html` | — | generated HTML (425 KB) |
| `CE\references\holding_editor_boardgame.html` | — | generated HTML (208 KB) |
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
| `CE\references\rule_figs.py` | 192 | rule_figs.py — the rulebook's diagrams ({{FIG:name}}), drawn once and written two ways: |
| `CE\references\rule_numbers.py` | 294 | rule_numbers.py — MTG-style rule numbers for the rules markdown, computed at render time. |
| `CE\references\rules_extract.py` | 109 | rules_extract.py — read step lists and paragraphs out of RULES_push_simple.md for the printed aids |
| `CE\references\server.py` | 730 | Renown settlement-board server  —  stdlib only, no pip installs. |
| `CE\references\settlement_board.html` | — | generated HTML (6177 KB) |
| `CE\references\settlement_board_boardgame.html` | — | generated HTML (5670 KB) |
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
| `CE\references\board\body.html` | 228 |  |
| `CE\references\board\showcase_boardgame.json` | 1 |  |
| `CE\references\board\showcase_full.json` | 1 |  |
| `CE\references\board\js\00_core.js` | 68 | __DATA__*/; |
| `CE\references\board\js\10_table.js` | 1357 | ===================== TABLE: seating, Council & Envoy phases ===================== |
| `CE\references\board\js\15_realm.js` | 778 | ===================== REALM: the play surface ===================== |
| `CE\references\board\js\15b_mapfirst.js` | 211 | ---- Map-first Realm view (Dec 13 2026, designer) -------------------------------------------------------------------------------- |
| `CE\references\board\js\15c_upgrades.js` | 130 | 15c_upgrades.js — Dec 13 2026 (designer): map-first upgrades. Settlement badges on the map plates, map lenses (Holdings / Income / |
| `CE\references\board\js\16_tally.js` | 160 | ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) ===================== |
| `CE\references\board\js\17_diplo_step.js` | 184 | ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players ===================== |
| `CE\references\board\js\17a_alliance.js` | 39 | ===================== ALLIANCES: joining and leaving (Dec 24 2026, designer) ===================== |
| `CE\references\board\js\18_negotiate.js` | 242 | ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere ===================== |
| `CE\references\board\js\20_state.js` | 757 | ---- state: multiplayer dashboard ---- |
| `CE\references\board\js\30_empire.js` | 1963 | ---- catalog ---- |
| `CE\references\board\js\35_plan.js` | 112 | ---- Plans (this device only): goal Holdings / Infrastructure / Wonders per player, in priority order. Each goal's path is worked |
| `CE\references\board\js\40_realm_data.js` | 471 | ---- Dashboards view ---- |
| `CE\references\board\js\50_battle.js` | 1561 | ---- Battle ---- |
| `CE\references\board\js\52_battlefield.js` | 286 | ---- Battle field: a top-down view between the two datasheets ---- |
| `CE\references\board\js\52_simple_gear.js` | 68 | Simple equipment (build RENOWN_SIMPLE_GEAR=1, DATA.simpleGear): no Equip step. Each Force's kit is its Retinue's base |
| `CE\references\board\js\53_autobattle.js` | 35 | ---- Auto battle: plays the open Battle with emulated dice, one step at a time, at the battle field's pace ---- |
| `CE\references\board\js\55_ai.js` | 1215 | ---- AI players: culture-driven bots for seats marked AI (and, later, the headless simulator) ---- |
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
| `CE\references\board\js\59k_ai_win_odds.js` | 62 | ---- AI: Battle odds that count Standings (Dec 2 2026) ------------------------------------------------------------------------- |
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
| `CE\references\board\js\60_map.js` | 1694 | ---- Map view ---- |
| `CE\references\board\js\61_atlas.js` | 234 | ---- Atlas map style (Dec 15 2026; the default look from Dec 15 2026, designer - Pixel stays one click away) ---- |
| `CE\references\board\js\62_pixhex.js` | 65 | Pixel map style (designer, Dec 15 2026): Settlements drawn at 64 px that fill their hex, the same plan as the Atlas style |
| `CE\references\board\js\63_armyform.js` | 43 | ---- Armies one figure per Retinue (px64_troops.py pieces; designer, Dec 15 2026: "a dude per retinue so it gets bigger and |
| `CE\references\board\js\70_rules.js` | 1008 | ===================== EFFECT PLUMBING: the effect registry (references/effect_registry.py) ===================== |
| `CE\references\board\js\80_scene_shell.js` | 551 | ---- pixel scene: every settlement of the active player, drawn from sprites.py (every theme) ---- |
| `CE\references\board\js\85_ux.js` | 110 | ===================== CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper ===================== |
| `CE\references\board\js\86_welcome.js` | 109 | ===================== WELCOME: seats + profile (server games) ===================== |
| `CE\references\board\js\87_newgame.js` | 33 | ===================== NEW GAME: the first screen of a local game that hasn't started (publisher pass, Dec 24 2026) ===================== |
| `CE\references\board\js\89_ai_memo.js` | 33 | ---- AI speed: totals remembered while one decision is worked out (Dec 22 2026) -------------------------------------------------- |
| `CE\references\board\js\90_app.js` | 410 | ===================== UNDO / REDO ===================== |
| `CE\references\board\js\92_guide.js` | 158 | ===================== GUIDED FIRST GAME (Dec 24 2026, designer) ===================== |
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
| `RenownWiki\actions-ref.html` | 1 | Moved |
| `RenownWiki\bandits-ref.html` | 1 | Moved |
| `RenownWiki\board.html` | 8 | Video Game — Renown |
| `RenownWiki\cultures.html` | 8 | Cultures — Renown |
| `RenownWiki\domain-board-ref.html` | 1 | Moved |
| `RenownWiki\domain-cunning.html` | 1 | Moved |
| `RenownWiki\domain-industry.html` | 1 | Moved |
| `RenownWiki\domain-piety.html` | 1 | Moved |
| `RenownWiki\domain-prowess.html` | 1 | Moved |
| `RenownWiki\economy-ref.html` | 1 | Moved |
| `RenownWiki\edicts-ref.html` | 1 | Moved |
| `RenownWiki\envoy-outcomes-ref.html` | 1 | Moved |
| `RenownWiki\equipment-ref.html` | 17 | Equipment &amp; Keywords — Renown |
| `RenownWiki\eras-ref.html` | 1 | Moved |
| `RenownWiki\glossary.html` | 8 | Glossary — Renown |
| `RenownWiki\index.html` | 10 | Renown |
| `RenownWiki\infrastructure-ref.html` | 8 | Infrastructure List — Renown |
| `RenownWiki\keywords-ref.html` | 1 | Moved |
| `RenownWiki\lore-ages.html` | 8 | The Timeline — Renown |
| `RenownWiki\lore-cultures.html` | 8 | The Fifteen — Renown |
| `RenownWiki\lore-darkness.html` | 8 | The Age of Darkness — Renown |
| `RenownWiki\lore-map.html` | 8 | The Map of Vaelohk — Renown |
| `RenownWiki\lore.html` | 8 | Vaelohk — Renown |
| `RenownWiki\maps.html` | 8 | Map Generator — Renown |
| `RenownWiki\paths.html` | 8 | Paths to Monuments — Renown |
| `RenownWiki\public-order-ref.html` | 1 | Moved |
| `RenownWiki\pursuits.html` | — | generated HTML (205 KB) |
| `RenownWiki\quick-reference.html` | 8 | Quick Reference — Renown |
| `RenownWiki\reference-tables.html` | 1 | Moved |
| `RenownWiki\rules-action-mechanics.html` | 1 | Moved |
| `RenownWiki\rules-actions.html` | 23 | Actions — Renown |
| `RenownWiki\rules-ages.html` | 1 | Moved |
| `RenownWiki\rules-armies.html` | 1 | Moved |
| `RenownWiki\rules-armor.html` | 1 | Moved |
| `RenownWiki\rules-attacking-a-bandit-camp.html` | 1 | Moved |
| `RenownWiki\rules-bandit-army-behavior.html` | 1 | Moved |
| `RenownWiki\rules-bandit-camps.html` | 1 | Moved |
| `RenownWiki\rules-bandit-options.html` | 1 | Moved |
| `RenownWiki\rules-bandits.html` | 70 | Bandits — Renown |
| `RenownWiki\rules-battles.html` | 70 | Battles — Renown |
| `RenownWiki\rules-beginning-a-battle.html` | 1 | Moved |
| `RenownWiki\rules-beginning-a-siege.html` | 1 | Moved |
| `RenownWiki\rules-blocked.html` | 1 | Moved |
| `RenownWiki\rules-breaking-off-a-siege.html` | 1 | Moved |
| `RenownWiki\rules-building-infrastructure.html` | 1 | Moved |
| `RenownWiki\rules-choosing-equipment.html` | 1 | Moved |
| `RenownWiki\rules-commanding-presence.html` | 1 | Moved |
| `RenownWiki\rules-components.html` | 1 | Moved |
| `RenownWiki\rules-core-principles.html` | 1 | Moved |
| `RenownWiki\rules-court-phase.html` | 1 | Moved |
| `RenownWiki\rules-court-sessions.html` | 1 | Moved |
| `RenownWiki\rules-cunning-actions.html` | 1 | Moved |
| `RenownWiki\rules-deals.html` | 1 | Moved |
| `RenownWiki\rules-diplomacy-actions.html` | 1 | Moved |
| `RenownWiki\rules-diplomacy-phase.html` | 1 | Moved |
| `RenownWiki\rules-diplomacy-treaties.html` | 50 | Diplomacy &amp; Treaties — Renown |
| `RenownWiki\rules-domains-standings.html` | 1 | Moved |
| `RenownWiki\rules-economy.html` | 53 | Economy — Renown |
| `RenownWiki\rules-empire-phase.html` | 1 | Moved |
| `RenownWiki\rules-ending-a-battle.html` | 1 | Moved |
| `RenownWiki\rules-equipment.html` | 1 | Moved |
| `RenownWiki\rules-eras.html` | 1 | Moved |
| `RenownWiki\rules-forces.html` | 16 | Forces — Renown |
| `RenownWiki\rules-garrisons.html` | 1 | Moved |
| `RenownWiki\rules-glossary.html` | 1 | Moved |
| `RenownWiki\rules-golden-rules.html` | 1 | Moved |
| `RenownWiki\rules-hardcore.html` | 1 | Moved |
| `RenownWiki\rules-holdings-mastery-chains.html` | 1 | Moved |
| `RenownWiki\rules-holdings.html` | 1 | Moved |
| `RenownWiki\rules-how-rules-are-written.html` | 1 | Moved |
| `RenownWiki\rules-how-to-win-renown.html` | 1 | Moved |
| `RenownWiki\rules-industry-actions.html` | 1 | Moved |
| `RenownWiki\rules-influence.html` | 1 | Moved |
| `RenownWiki\rules-infrastructure.html` | 21 | Infrastructure — Renown |
| `RenownWiki\rules-insolvency-bankruptcy.html` | 1 | Moved |
| `RenownWiki\rules-insolvency.html` | 1 | Moved |
| `RenownWiki\rules-intercept.html` | 1 | Moved |
| `RenownWiki\rules-introduction.html` | 59 | Introduction — Renown |
| `RenownWiki\rules-issuing-an-edict.html` | 1 | Moved |
| `RenownWiki\rules-melee-weapons.html` | 1 | Moved |
| `RenownWiki\rules-morale.html` | 1 | Moved |
| `RenownWiki\rules-movement.html` | 1 | Moved |
| `RenownWiki\rules-muster-phase.html` | 1 | Moved |
| `RenownWiki\rules-outlaw-country.html` | 1 | Moved |
| `RenownWiki\rules-piety-actions.html` | 1 | Moved |
| `RenownWiki\rules-player-setup.html` | 1 | Moved |
| `RenownWiki\rules-prowess-actions.html` | 1 | Moved |
| `RenownWiki\rules-public-order-modifiers.html` | 1 | Moved |
| `RenownWiki\rules-public-order.html` | 1 | Moved |
| `RenownWiki\rules-ranged-weapons.html` | 1 | Moved |
| `RenownWiki\rules-reading-these-rules.html` | 1 | Moved |
| `RenownWiki\rules-renown.html` | 1 | Moved |
| `RenownWiki\rules-resolving-a-siege.html` | 1 | Moved |
| `RenownWiki\rules-resources.html` | 1 | Moved |
| `RenownWiki\rules-rest-phase.html` | 1 | Moved |
| `RenownWiki\rules-rules-reference.html` | 46 | Rules Reference — Renown |
| `RenownWiki\rules-scope.html` | 1 | Moved |
| `RenownWiki\rules-season-phase.html` | 1 | Moved |
| `RenownWiki\rules-seasons.html` | 1 | Moved |
| `RenownWiki\rules-settlement-reach.html` | 1 | Moved |
| `RenownWiki\rules-settlement-wards.html` | 1 | Moved |
| `RenownWiki\rules-settlements.html` | 1 | Moved |
| `RenownWiki\rules-settling-a-village.html` | 1 | Moved |
| `RenownWiki\rules-setup-order.html` | 1 | Moved |
| `RenownWiki\rules-setup.html` | 45 | Setup — Renown |
| `RenownWiki\rules-shields.html` | 1 | Moved |
| `RenownWiki\rules-siege-timer.html` | 1 | Moved |
| `RenownWiki\rules-siege-warfare.html` | 47 | Siege Warfare — Renown |
| `RenownWiki\rules-table-setup.html` | 1 | Moved |
| `RenownWiki\rules-tactic-matrix.html` | 1 | Moved |
| `RenownWiki\rules-territory-terrain.html` | 1 | Moved |
| `RenownWiki\rules-the-court.html` | 42 | The Court — Renown |
| `RenownWiki\rules-the-decline.html` | 16 | The Decline — Renown |
| `RenownWiki\rules-the-first-turn.html` | 1 | Moved |
| `RenownWiki\rules-the-map.html` | 20 | The Map — Renown |
| `RenownWiki\rules-the-result.html` | 1 | Moved |
| `RenownWiki\rules-the-skirmish-steps.html` | 1 | Moved |
| `RenownWiki\rules-the-turn.html` | 112 | The Turn — Renown |
| `RenownWiki\rules-timers.html` | 1 | Moved |
| `RenownWiki\rules-trade-income.html` | 1 | Moved |
| `RenownWiki\rules-trade.html` | 1 | Moved |
| `RenownWiki\rules-treasury-upkeep.html` | 1 | Moved |
| `RenownWiki\rules-treaties-alliances.html` | 1 | Moved |
| `RenownWiki\rules-two-player-games.html` | 16 | Two-Player Games — Renown |
| `RenownWiki\rules-vassalization.html` | 1 | Moved |
| `RenownWiki\rules-voting.html` | 1 | Moved |
| `RenownWiki\rules-war.html` | 1 | Moved |
| `RenownWiki\rules-what-bandits-do.html` | 1 | Moved |
| `RenownWiki\rules-what-you-ll-do.html` | 1 | Moved |
| `RenownWiki\rules-while-a-settlement-is-besieged.html` | 1 | Moved |
| `RenownWiki\rules-wonders.html` | 1 | Moved |
| `RenownWiki\rules-works-phase.html` | 1 | Moved |
| `RenownWiki\rules-your-capital.html` | 1 | Moved |
| `RenownWiki\rules-your-empire.html` | 65 | Your Empire — Renown |
| `RenownWiki\rules-your-forces.html` | 1 | Moved |
| `RenownWiki\rules-your-resources.html` | 1 | Moved |
| `RenownWiki\search.js` | 7 |  |
| `RenownWiki\seasons-ref.html` | 1 | Moved |
| `RenownWiki\settlement_board.html` | — | generated HTML (7813 KB) |
| `RenownWiki\settlements-ref.html` | 1 | Moved |
| `RenownWiki\standing-established.html` | 1 | Moved |
| `RenownWiki\standing-rising.html` | 1 | Moved |
| `RenownWiki\standing-sovereign.html` | 1 | Moved |
| `RenownWiki\systems-ref.html` | 1 | Moved |
| `RenownWiki\tactic-matrix-ref.html` | 1 | Moved |
| `RenownWiki\teaching-guide.html` | 108 | Teaching Guide — Renown |
| `RenownWiki\terrain-ref.html` | 1 | Moved |
| `RenownWiki\treaties-ref.html` | 1 | Moved |
| `RenownWiki\turn-sequence.html` | 1 | Moved |
| `RenownWiki\type-arms.html` | 8 | Arms — Renown |
| `RenownWiki\type-civic.html` | 8 | Civic — Renown |
| `RenownWiki\type-commerce.html` | 8 | Commerce — Renown |
| `RenownWiki\type-construction.html` | 8 | Construction — Renown |
| `RenownWiki\type-devotion.html` | 8 | Devotion — Renown |
| `RenownWiki\type-husbandry.html` | 8 | Husbandry — Renown |
| `RenownWiki\type-logistics.html` | 8 | Logistics — Renown |
| `RenownWiki\type-monument.html` | 8 | Monuments — Renown |
| `RenownWiki\type-raw-materials.html` | 8 | Raw Materials — Renown |
| `RenownWiki\type-secrecy.html` | 8 | Secrecy — Renown |
| `RenownWiki\ui.js` | 31 | nav groups remember whether they're open; the one that holds this page is always open |
| `RenownWiki\boardgame\actions-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\board.html` | 8 | Video Game — Renown |
| `RenownWiki\boardgame\cultures.html` | 8 | Cultures — Renown |
| `RenownWiki\boardgame\domain-board-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\domain-cunning.html` | 1 | Moved |
| `RenownWiki\boardgame\domain-industry.html` | 1 | Moved |
| `RenownWiki\boardgame\domain-piety.html` | 1 | Moved |
| `RenownWiki\boardgame\domain-prowess.html` | 1 | Moved |
| `RenownWiki\boardgame\economy-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\edicts-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\envoy-outcomes-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\equipment-ref.html` | 17 | Equipment &amp; Keywords — Renown |
| `RenownWiki\boardgame\eras-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\glossary.html` | 8 | Glossary — Renown |
| `RenownWiki\boardgame\index.html` | 10 | Renown |
| `RenownWiki\boardgame\keywords-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\lore-ages.html` | 8 | The Timeline — Renown |
| `RenownWiki\boardgame\lore-cultures.html` | 8 | The Fifteen — Renown |
| `RenownWiki\boardgame\lore-darkness.html` | 8 | The Age of Darkness — Renown |
| `RenownWiki\boardgame\lore-map.html` | 8 | The Map of Vaelohk — Renown |
| `RenownWiki\boardgame\lore.html` | 8 | Vaelohk — Renown |
| `RenownWiki\boardgame\maps.html` | 8 | Map Generator — Renown |
| `RenownWiki\boardgame\paths.html` | 8 | Paths to Monuments — Renown |
| `RenownWiki\boardgame\public-order-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\pursuits.html` | 8 | All Holdings — Renown |
| `RenownWiki\boardgame\quick-reference.html` | 8 | Quick Reference — Renown |
| `RenownWiki\boardgame\reference-tables.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-action-mechanics.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-actions.html` | 23 | Actions — Renown |
| `RenownWiki\boardgame\rules-ages.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-armies.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-armor.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-battles.html` | 68 | Battles — Renown |
| `RenownWiki\boardgame\rules-beginning-a-battle.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-beginning-a-siege.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-blocked.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-breaking-off-a-siege.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-choosing-equipment.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-commanding-presence.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-components.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-core-principles.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-court-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-court-sessions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-cunning-actions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-deals.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-diplomacy-actions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-diplomacy-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-diplomacy-treaties.html` | 50 | Diplomacy &amp; Treaties — Renown |
| `RenownWiki\boardgame\rules-domains-standings.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-economy.html` | 53 | Economy — Renown |
| `RenownWiki\boardgame\rules-empire-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-ending-a-battle.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-equipment.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-eras.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-forces.html` | 16 | Forces — Renown |
| `RenownWiki\boardgame\rules-garrisons.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-glossary.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-golden-rules.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-holdings-mastery-chains.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-holdings.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-how-rules-are-written.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-how-to-win-renown.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-industry-actions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-influence.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-insolvency-bankruptcy.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-insolvency.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-intercept.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-introduction.html` | 59 | Introduction — Renown |
| `RenownWiki\boardgame\rules-issuing-an-edict.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-melee-weapons.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-morale.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-movement.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-muster-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-piety-actions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-player-setup.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-prowess-actions.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-public-order-modifiers.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-public-order.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-ranged-weapons.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-reading-these-rules.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-renown.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-resolving-a-siege.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-resources.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-rest-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-rules-reference.html` | 50 | Rules Reference — Renown |
| `RenownWiki\boardgame\rules-scope.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-season-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-seasons.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-settlement-reach.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-settlement-wards.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-settlements.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-settling-a-village.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-setup-order.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-setup.html` | 43 | Setup — Renown |
| `RenownWiki\boardgame\rules-shields.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-siege-timer.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-siege-warfare.html` | 47 | Siege Warfare — Renown |
| `RenownWiki\boardgame\rules-table-setup.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-tactic-matrix.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-territory-terrain.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-the-court.html` | 41 | The Court — Renown |
| `RenownWiki\boardgame\rules-the-first-turn.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-the-map.html` | 20 | The Map — Renown |
| `RenownWiki\boardgame\rules-the-result.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-the-skirmish-steps.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-the-turn.html` | 112 | The Turn — Renown |
| `RenownWiki\boardgame\rules-timers.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-trade-income.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-trade.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-treasury-upkeep.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-treaties-alliances.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-two-player-games.html` | 16 | Two-Player Games — Renown |
| `RenownWiki\boardgame\rules-vassalization.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-voting.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-war.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-what-you-ll-do.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-while-a-settlement-is-besieged.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-works-phase.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-your-capital.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-your-empire.html` | 63 | Your Empire — Renown |
| `RenownWiki\boardgame\rules-your-forces.html` | 1 | Moved |
| `RenownWiki\boardgame\rules-your-resources.html` | 1 | Moved |
| `RenownWiki\boardgame\search.js` | 7 |  |
| `RenownWiki\boardgame\seasons-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\settlement_board.html` | — | generated HTML (5681 KB) |
| `RenownWiki\boardgame\settlements-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\standing-established.html` | 1 | Moved |
| `RenownWiki\boardgame\standing-rising.html` | 1 | Moved |
| `RenownWiki\boardgame\standing-sovereign.html` | 1 | Moved |
| `RenownWiki\boardgame\systems-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\tactic-matrix-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\teaching-guide.html` | 104 | Teaching Guide — Renown |
| `RenownWiki\boardgame\terrain-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\treaties-ref.html` | 1 | Moved |
| `RenownWiki\boardgame\turn-sequence.html` | 1 | Moved |
| `RenownWiki\boardgame\type-arms.html` | 8 | Arms — Renown |
| `RenownWiki\boardgame\type-civic.html` | 8 | Civic — Renown |
| `RenownWiki\boardgame\type-commerce.html` | 8 | Commerce — Renown |
| `RenownWiki\boardgame\type-construction.html` | 8 | Construction — Renown |
| `RenownWiki\boardgame\type-devotion.html` | 8 | Devotion — Renown |
| `RenownWiki\boardgame\type-husbandry.html` | 8 | Husbandry — Renown |
| `RenownWiki\boardgame\type-logistics.html` | 8 | Logistics — Renown |
| `RenownWiki\boardgame\type-monument.html` | 8 | Monuments — Renown |
| `RenownWiki\boardgame\type-raw-materials.html` | 8 | Raw Materials — Renown |
| `RenownWiki\boardgame\type-secrecy.html` | 8 | Secrecy — Renown |
| `RenownWiki\boardgame\ui.js` | 31 | nav groups remember whether they're open; the one that holds this page is always open |
| `RenownWiki\boardgame\mapgen\renown-maps.html` | 4429 | Renown — Map Generator |
| `RenownWiki\mapgen\renown-maps.html` | 4429 | Renown — Map Generator |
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
| `VERSION` | 65 | str | '0.5.1.2' |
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
| `GARRISON_GROWS` | 172 | bool | False |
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
| `NEW_MONUMENT_NODES` | 386 | tuple | 15 |
| `SHORT_PATHS` | 387 | bool | False |
| `SIMPLE_GEAR` | 388 | bool | False |
| `NEW_ECON` | 393 | bool | False |
| `TIER_GEAR` | 398 | bool | False |
| `FLORENTINE_PARRY` | 401 | int | 9 |
| `SIMPLE_GEAR_BASE` | 404 | dict | 5 |
| `SIMPLE_GEAR_NAMES` | 412 | dict | 23 |
| `RETINUES` | 423 | dict | 5 |
| `WEAPONS` | 431 | dict | 23 |
| `WEAPON_2H_PROFILES` | 465 | dict | 2 |
| `CAVALRY_WEAPONS` | 466 | tuple | 2 |
| `RANGED_WEAPON` | 467 | list | 3 |
| `RANGED` | 468 | dict | 6 |
| `SHIELDS` | 478 | dict | 6 |
| `ARMORS` | 487 | dict | 6 |
| `TIER_GEAR_WEAPONS` | 499 | dict | 11 |
| `TIER_GEAR_RANGED` | 515 | dict | 5 |
| `TIER_GEAR_SHIELDS` | 523 | dict | 3 |
| `TIER_GEAR_ARMORS` | 528 | dict | 6 |
| `TIER_GEAR_RETINUES` | 536 | dict | 1 |
| `TIERS` | 540 | list | 5 |
| `TIER_UNLOCK` | 541 | dict | 5 |
| `STANDING_EFFECTS` | 552 | dict | 4 |
| `TACTIC_PAIRS` | 577 | dict | 28 |
| `TACTIC_MATRIX` | 627 | dict | 49 |
| `TACTICS` | 629 | list | 7 |
| `TACTIC_NOTES` | 634 | dict | 6 |
| `BATTLE_NARRATION` | 647 | dict | 19 |
| `CULTURE_SELF_MADE` | 695 | str | 'Self-made' |
| `CULTURES` | 697 | dict | 15 |
| `SHORT_PATH_MONUMENTS` | 860 | dict | 15 |
| `TIER_GEAR_MONUMENTS` | 877 | dict | 2 |
| `NEW_MONUMENT_CULTURES` | 882 | dict | 6 |
| `NODES` | 903 | dict | 167 |
| `SHORT_PATH_CUTS` | 2079 | tuple | 20 |
| `SHORT_PATH_NODES` | 2080 | dict | 77 |
| `NEW_ECON_NODES` | 2161 | dict | 15 |
| `TIER_GEAR_CUTS` | 2179 | tuple | 4 |
| `TIER_GEAR_NODES` | 2180 | dict | 28 |
| `TIER_GEAR_SHIELD_FALLBACK` | 2210 | dict | 1 |
| `TIER_GEAR_WORTH` | 2211 | dict | 27 |
| `DEPRECATED_NODES` | 2241 | dict | 5 |
| `HOLDING_GROUPS` | 2251 | dict | 9 |
| `SCOPES` | 2268 | tuple | 3 |
| `SCOPE_BY_TYPE` | 2269 | dict | 2 |
| `LINE_LABELS` | 2273 | dict | 32 |
| `lines_of` | 2308 | function |  |
| `REQ_KEY` | 2314 | str | 'infrastructure_req' |
| `REQ_LABEL` | 2315 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 2317 | list | 10 |
| `CHAIN_TERM` | 2319 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 2323 | str | 'Upkeep' |
| `SUPPLY_TERM` | 2324 | str | 'Supply' |
| `PURSUIT_TERM` | 2326 | tuple | 2 |
| `node_parents` | 2328 | function |  |
| `get_data` | 2336 | function |  |
| `MONUMENT_SUMMARY` | 2345 | dict | 33 |
| `MONUMENT_TRACK_OBJECTIVE` | 2406 | dict | 36 |
| `WONDER_SUMMARY` | 2458 | dict | 4 |
| `efficient_graph` | 2470 | function |  |
| `EFFICIENT_MULTI` | 2480 | dict | 158 |
| `EFFICIENT` | 2481 | dict | 158 |
| `HOLDING_KEYWORDS` | 2486 | dict | 4 |
| `INFRA_PER_SETTLEMENT` | 2507 | bool | True |
| `INFRASTRUCTURE` | 2508 | dict | 20 |
| `INFRASTRUCTURE_CUT` | 2633 | dict | 0 |
| `WONDERS` | 2638 | dict | 4 |
| `INFRASTRUCTURE_RETIRED` | 2640 | dict | 2 |
| `INFRA_TIERS` | 2646 | list | 5 |
| `HAMLET_RANGE` | 2655 | int | 2 |
| `SETTLEMENTS` | 2660 | dict | 5 |
| `TAX_PER_REACH` | 2676 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2677 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2679 | int | 0 |
| `SETTLEMENT_REACH_RULE` | 2681 | str | "For each Ward its tier has, a Settlemen |
| `REACH_WARDS` | 2686 | bool | True |
| `CAPITAL_EXTRA_REACH` | 2687 | int | 3 |
| `SETTLEMENT_REACH_VALUES` | 2688 | str | "A Settlement's Reach equals its Wards.  |
| `PRESENCE_RANGE` | 2703 | int | 1 |
| `WARD_MODEL` | 2707 | str | 'range1' |
| `WARD_RULES` | 2708 | dict | 2 |
| `WARD_RULE` | 2716 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2720 | int | 0 |
| `ERAS` | 2725 | dict | 5 |
| `YEAR_TRACK` | 2753 | bool | True |
| `SEASONS_PER_YEAR` | 2754 | int | 4 |
| `ARMY_COST_PER_ERA` | 2761 | int | 2500 |
| `PO_BANDS` | 2785 | dict | 11 |
| `po_scale` | 2804 | function |  |
| `po_value` | 2811 | function |  |
| `po_effect` | 2816 | function |  |
| `PUBLIC_ORDER` | 2823 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2824 | dict | 5 |
| `PO_MODIFIERS` | 2830 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2850 | dict | 1 |
| `CUNNING_INFLUENCE` | 2856 | bool | True |
| `REACH_WARDS_HOLDINGS` | 2859 | dict | 4 |
| `DOMAIN_BOARD` | 2874 | dict | 6 |
| `TALLY_SUPPORT` | 2903 | bool | False |
| `WORKS_PHASE_ACTIONS` | 2909 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2910 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2911 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2914 | bool | False |
| `SEASONS` | 2925 | dict | 4 |
| `TRADE_BORDER` | 2934 | bool | False |
| `TRADE_RULES` | 2935 | dict | 6 |
| `TIMERS` | 2944 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2959 | int | 4 |
| `SETTLE_MIN_RANGE` | 2960 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2961 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2962 | int | 4 |
| `TERRAIN` | 2964 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 2985 | dict | 6 |
| `TACTICAL_TERRAIN` | 2997 | dict | 7 |
| `TACTICAL_GLOBAL` | 3013 | list | 1 |
| `COUNCIL_DOMAIN` | 3022 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 3023 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 3030 | dict | 4 |
| `SEASON_EXTRA` | 3037 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 3039 | int | 1 |
| `VOTE_BY_DOMAIN` | 3042 | bool | True |
| `ENVOY_PHASE_SPRING` | 3043 | NoneType |  |
| `COURT_SESSIONS` | 3046 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 3053 | str | 'Redouble' |
| `ACTION_REMINDERS` | 3056 | dict | 23 |
| `ENDORSED_REMINDERS` | 3081 | dict | 4 |
| `CONDEMNED_REMINDERS` | 3087 | dict | 4 |
| `FORUM_DOMAIN` | 3093 | NoneType |  |
| `FORUM_ACTIONS` | 3094 | int | 1 |
| `PHASES` | 3095 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 3096 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 3100 | tuple | 2 |
| `STARTING_TREASURY` | 3101 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 3108 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 3109 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 3111 | bool | True |
| `SETUP_CAPITAL_PICKS` | 3112 | int | 1 |
| `SETUP_HAMLET_PICKS` | 3113 | int | 1 |
| `SETUP_PICK_TYPES` | 3114 | tuple | 1 |
| `SETUP_PICK_TEXT` | 3115 | str | 'Raw Material' |
| `SETUP_HAMLET_STARTER` | 3116 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 3117 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 3118 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 3122 | int | 0 |
| `HAMLET_REPEATABLE` | 3124 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 3125 | str | 'Common Land' |
| `HAMLET_ONLY` | 3127 | tuple | 2 |
| `HAMLET_ONLY_TEXT` | 3128 | str | 'Arable Land and Manor House' |
| `AGES` | 3134 | dict | 5 |
| `AGE_YEAR_SEASON` | 3141 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 3144 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 3145 | float | 0.16666666666666666 |
| `CAPITAL_EDGE_RANGE` | 3146 | int | 4 |
| `BOARD_SIZES` | 3149 | dict | 7 |
| `RENOWN_MAX` | 3153 | int | 40 |
| `RENOWN_PER_TURN` | 3154 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 3155 | int | 1 |
| `DOMAIN_MAX` | 3160 | int | 24 |
| `BUILD_TIMERS` | 3169 | dict | 11 |
| `HOLDING_UPKEEP` | 3185 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 3186 | int | 0 |
| `HOLDING_TIER_COST` | 3188 | dict | 4 |
| `HOLDING_COST_STEP` | 3200 | int | 1000 |
| `HOLDING_BUILD_COST` | 3201 | dict | 4 |
| `BUILD_TIMER_GOLD` | 3202 | int | 1000 |
| `INFRA_TIER_COST` | 3205 | dict | 5 |
| `HOLDING_BUILD_RULE` | 3207 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 3210 | function |  |
| `holding_step` | 3217 | function |  |
| `holding_cost` | 3223 | function |  |
| `holding_build_time` | 3230 | function |  |
| `holding_build_cost` | 3233 | function |  |
| `HOLDING_COST_TEXT` | 3240 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 3241 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 3258 | dict | 3 |
| `UPKEEP_TRACKS` | 3268 | dict | 3 |
| `pursuit_upkeep` | 3275 | function |  |
| `ARMY_UPKEEP_NOTE` | 3286 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 3305 | dict | 13 |
| `BANDIT_CAMP_START` | 3345 | int | 10 |
| `BANDIT_CAMP_GOLD` | 3346 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 3348 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 3349 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 3351 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 3361 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 3365 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 3378 | int | 1 |
| `BANDIT_ERA_STANDING` | 3379 | dict | 5 |
| `BANDITS` | 3380 | dict | 5 |
| `WILD_OUTLAW` | 3396 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 3408 | bool | False |
| `WILD_ZONES_FILL` | 3409 | bool | False |
| `WILD_ZONES_FORMULA` | 3410 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 3411 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 3412 | str | ', at most 1' |
| `wild_outlaw_count` | 3413 | function |  |
| `BANDIT_CAMP_REACH` | 3420 | str | 'province' |
| `BANDIT_BEHAVIOR` | 3426 | dict | 8 |
| `BANDIT_FACES` | 3439 | int | 10 |
| `BANDIT_CUNNING_MIN` | 3440 | int | 10 |
| `die_table_ranges` | 3443 | function |  |
| `die_table_rows` | 3451 | function |  |
| `die_table_text` | 3459 | function |  |
| `die_table_lookup` | 3467 | function |  |
| `die_table_verify` | 3474 | function |  |
| `die_table_weights` | 3493 | function |  |
| `BANDIT_CUNNING_TABLE` | 3503 | dict | 4 |
| `bandit_cunning_ranges` | 3510 | function |  |
| `bandit_cunning_rows` | 3511 | function |  |
| `bandit_cunning_lookup` | 3512 | function |  |
| `bandit_cunning_text` | 3514 | function |  |
| `BANDIT_TACTIC_TABLE` | 3521 | dict | 6 |
| `BANDIT_TACTICS` | 3529 | list | 6 |
| `bandit_tactic_ranges` | 3531 | function |  |
| `bandit_tactic_rows` | 3532 | function |  |
| `bandit_tactic_lookup` | 3533 | function |  |
| `verify_bandit_tables` | 3536 | function |  |
| `VASSAL_EXCHANGE_CAP` | 3564 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3565 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3566 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3569 | bool | True |
| `SIEGE_BOTH` | 3573 | bool | True |
| `SIEGE_NO_MUSTER` | 3576 | bool | False |
| `VASSAL_ARMIES_COUNT` | 3577 | bool | False |
| `INFLUENCE_GAIN` | 3584 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3599 | dict | 4 |
| `CUNNING_EXTORT` | 3613 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 3614 | int | 5000 |
| `CUNNING_DOUBT` | 3615 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3618 | int | 4000 |
| `ENVOY_OUTCOMES` | 3619 | dict | 5 |
| `ACTIONS` | 3646 | dict | 26 |
| `DEPRECATED_ACTIONS` | 3886 | dict | 2 |
| `TREATIES` | 3891 | dict | 4 |
| `DEPRECATED_TREATIES` | 3898 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3903 | int | 1 |
| `ALLY_NO_OPPOSE` | 3904 | bool | False |
| `WAR_IN_COURT` | 3912 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3913 | int | 1 |
| `WAR_WEARINESS_MIN` | 3914 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3915 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3916 | bool | False |
| `VASSAL_SHARES_WIN` | 3917 | bool | False |
| `VASSALS_FREED` | 3918 | bool | True |
| `VASSALS_FREED_WEARY` | 3919 | bool | False |
| `SPOILS_MODIFIED` | 3920 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3921 | dict | 6 |
| `ALLIANCE_RULES` | 3923 | list | 7 |
| `EDICT_STREAK_TURNS` | 3940 | int | 5 |
| `DURESS_SOURCES` | 3943 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3945 | int | 40 |
| `GAME_YEARS` | 3946 | int | 10 |
| `DECLINE_ERA` | 3953 | str | 'Collapse' |
| `DECLINE_RENOWN` | 3954 | int | 33 |
| `DECLINE_YEAR` | 3955 | int | 9 |
| `DECLINE_TABLE` | 3956 | dict | 10 |
| `DECLINE_START` | 3969 | int | 1 |
| `EDICT_UNIQUE` | 3972 | bool | True |
| `EDICT_UNIQUE_RULE` | 3977 | str | "If two or more players complete the sam |
| `IMPERIUM_PCT` | 3997 | int | 50 |
| `MASTERMIND_TOKENS` | 4000 | int | 10 |
| `RENOWN_NAMES` | 4003 | dict | 8 |
| `renown_name` | 4013 | function |  |
| `EDICTS` | 4014 | dict | 11 |
| `COSTS` | 4038 | dict | 13 |
| `CITADEL_ALL` | 4060 | bool | True |
| `SIEGE_WARDS` | 4063 | bool | True |
| `SIEGE_CALCULUS` | 4064 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 4075 | dict | 2 |
| `FACTIONS` | 4088 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4829 | dict | 3 |
| `NAME_DISPLAY` | 4844 | dict | 198 |
| `TIER_DISPLAY` | 4918 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4924 | dict | 1 |
| `TERM_ENVOY_SCORE` | 4931 | str | 'Authority' |
| `display_score` | 4941 | function |  |
| `ALIASES` | 4982 | dict | 201 |
| `EFFECT_SHORT` | 4986 | dict | 12 |
| `display` | 5009 | function |  |
| `display_tags` | 5014 | function |  |
| `display_tier` | 5031 | function |  |
| `commas` | 5046 | function |  |
| `display_text` | 5052 | function |  |
| `TIMING_LABELS` | 5087 | dict | 6 |
| `LEADIN_RE` | 5096 | Pattern |  |
| `leadin_split` | 5099 | function |  |
| `leadin_wrap` | 5115 | function |  |
| `display_list` | 5120 | function |  |
| `display_md` | 5130 | function |  |
| `display_html` | 5137 | function |  |
| `display_obj` | 5149 | function |  |
| `undisplay` | 5162 | function |  |
| `verify_aliases` | 5171 | function |  |
| `GLOSSARY` | 5225 | dict | 209 |
| `PO_GLOSS_TERMS` | 5428 | list | 19 |
| `GLOSSARY_POINTERS` | 5452 | dict | 6 |
| `HOVER_NOLINK` | 5455 | list | 1 |
| `expand_immune_lists` | 5489 | function |  |
| `expand_unlock_lists` | 5498 | function |  |
| `GLOSSARY_CATEGORIES` | 5580 | list | 19 |
| `WIKI_NOLINK` | 5613 | list | 5 |
| `GLOSSARY_SEE` | 5622 | dict | 107 |
| `AI_DOMAIN_POINTS` | 5676 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 5678 | list | 8 |
| `AI_FAITH_AVOID` | 5689 | list | 5 |
| `AI_STYLE` | 5712 | dict | 3 |
| `AI_ARCHETYPE` | 5738 | dict | 8 |
| `AI_PO_GOLD` | 5752 | int | 800 |
| `AI_MUSTER` | 5754 | dict | 3 |
| `AI_DIPLOMACY` | 5756 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5769 | dict | 24 |
| `AI_TEMPERAMENT` | 5862 | dict | 15 |
| `AI_GRUDGE_ON` | 6204 | bool | False |
| `AI_GRUDGE_ALIKE` | 6208 | bool | False |
| `AI_GRUDGE` | 6209 | dict | 15 |
| `ESCALATION_STRUGGLE` | 6280 | list | 3 |
| `ESCALATION` | 6285 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 6329 | float | 0.5 |
| `holding_combat_tags` | 6346 | function |  |
| `PACKAGE_RANGED` | 6521 | dict | 5 |
| `PACKAGE_WORTH` | 6522 | dict | 3 |
| `PACKAGE_PAIR` | 6523 | dict | 1 |
| `package_spec` | 6526 | function |  |
| `package_kits` | 6548 | function |  |
| `SIMPLE_AP_CAP` | 6577 | int | -10 |
| `SIMPLE_PARRY_BASE` | 6578 | int | 8 |
| `simple_gear_spec` | 6579 | function |  |
| `simple_gear_kit` | 6608 | function |  |
| `simple_gear_names` | 6629 | function |  |
| `package_ranged_name` | 6633 | function |  |
| `simple_gear_register` | 6640 | function |  |
| `holding_upkeep` | 6656 | function |  |
| `holding_domain` | 6669 | function |  |
| `HOLDING_SIM` | 6688 | dict | 167 |
| `AI_TRAINED` | 6702 | dict | 1 |
| `AI_PROFILES` | 6713 | dict | 15 |
| `FACTION_NAMES` | 6735 | dict | 58 |
| `FACTION_TERM` | 6743 | tuple | 2 |
| `faction_body` | 6749 | function |  |
| `PREPARED_ON` | 6816 | bool | True |
| `gear_sources` | 6854 | function |  |
| `package_rows` | 6870 | function |  |
| `CLAIM_DISPLAY` | 6884 | dict | 49 |
| `COMPANY_DISPLAY` | 6940 | dict | 10 |
| `PLAYER_COUNT_TEXT` | 6954 | str | '3–7' |
| `SETUP_STEP_PLAYERS` | 6955 | int | 6 |
| `SETUP_STEP_FIRST` | 6956 | int | 7 |
| `PLAYER_PIECES` | 6959 | str | 'a player mat, your five Edict cards, a  |
| `COMPONENTS` | 6960 | list | 3 |
| `HOLDINGS_INTRO` | 6965 | str | 'Each Holding is listed once. Holdings t |
| `RULE_EXAMPLES` | 7021 | dict | 5 |
| `ACTION_STEPS` | 7025 | dict | 4 |
| `ARCHETYPE_DISPLAY` | 7060 | dict | 8 |
| `archetype_text` | 7062 | function |  |
| `TURN_CUES` | 7069 | dict | 4 |
| `SKIRMISH_CUES` | 7104 | dict | 8 |
| `RENOWN_REMINDERS` | 7114 | dict | 10 |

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
| `GOLD_CUTS` | 29 | bool | True |
| `PILLAGE_SUMMER` | 30 | bool | True |
| `SIEGE_SUMMER` | 32 | bool | True |
| `HOLDINGS_DEC25` | 36 | bool | True |
| `PAPAL_LINE` | 37 | bool | True |
| `PAPAL_WALLS` | 38 | bool | True |
| `PIETY_INDUSTRY` | 40 | bool | True |
| `ARCHLAVRA` | 42 | bool | True |
| `SEMINARY` | 45 | bool | True |
| `ROOKERY` | 48 | bool | True |
| `CLAIM_TERMS` | 49 | bool | True |
| `COMPANY_TERMS` | 54 | bool | True |
| `HERITAGES` | 58 | bool | False |
| `DECLINE_FROM_COLLAPSE` | 59 | bool | True |
| `END_AFTER_ZENITH` | 62 | bool | True |
| `DECLINE` | 63 | bool | False |
| `VERSION` | 66 | str | '0.5.1.2' |
| `DRAFT_NOTE` | 69 | str | 'Alpha draft: work in progress, subject  |
| `BLUNDER_THR` | 102 | int | 10 |
| `DICE_PROVENANCE` | 103 | str | 'd10 / Focused 10+ / Parry 8+ / Recover  |
| `INSOLVENCY_WIPES_DEBT` | 106 | bool | False |
| `CONQUEST_DOUBT` | 107 | int | 5 |
| `CONQUEST_ATTACKER_DOUBT` | 108 | int | 5 |
| `CONVERT_DOUBT` | 109 | int | 5 |
| `SACK_EXTORT_PER_TIER` | 110 | int | 10000 |
| `SPOILS_OF_WAR_PLAYER` | 111 | NoneType |  |
| `INTERCEPT_EXTORT_PER_CRAFT` | 112 | int | 0 |
| `WEALTH_EDICT_GOLD` | 113 | int | 100000 |
| `GRAND_AUCTION_FROM_TURN` | 120 | int | 34 |
| `GRAND_AUCTION_MIN` | 121 | int | 50000 |
| `GRAND_AUCTION_RAISE` | 122 | int | 1000 |
| `GRAND_AUCTION_DOMAIN_POINTS` | 123 | int | 4 |
| `GRAND_AUCTION_PRIZES` | 124 | dict | 5 |
| `MUSTER_RANGE` | 132 | int | 2 |
| `MUSTER_NEEDS_FIELD` | 133 | bool | False |
| `MARCH_MULTIPLIER` | 134 | int | 2 |
| `PO_MIN` | 135 | int | -10 |
| `PO_MAX` | 136 | int | 10 |
| `UPRISING_COOLDOWN` | 137 | int | 4 |
| `INITIATIVE_MIN` | 138 | int | 0 |
| `INITIATIVE_MAX` | 139 | int | 5 |
| `INITIATIVE_MAX_MINISTRY` | 140 | int | 6 |
| `INIT_CAP_BEFORE_PENALTIES` | 141 | bool | True |
| `INIT_FLOOR` | 142 | bool | False |
| `STANDING_THRESHOLDS` | 143 | dict | 4 |
| `STANDING_RANK` | 152 | dict | 4 |
| `BANDIT_OPTIONS` | 158 | dict | 7 |
| `UPRISING_NAME` | 168 | str | 'Insurrection' |
| `INFRA_GARRISONS` | 169 | bool | True |
| `GARRISON_GROWS` | 170 | bool | True |
| `MUSTER_FULL` | 171 | bool | True |
| `EQUIP_PHASE` | 172 | bool | True |
| `ONE_RETINUE` | 173 | bool | True |
| `STEADY` | 183 | str | 'Steady' |
| `UNWIELDY` | 184 | str | 'Unwieldy' |
| `TWO_H` | 185 | str | '2H' |
| `DEADLY` | 186 | str | 'Deadly' |
| `SHATTER_ARMOR` | 187 | str | 'Deadly' |
| `UNSTOPPABLE` | 188 | str | 'Unstoppable' |
| `CLEAVE` | 189 | str | 'Cleave' |
| `POISON` | 190 | str | 'Poison' |
| `NIMBLE` | 191 | str | 'Nimble' |
| `DRILLED` | 192 | str | 'Drilled' |
| `DESTROY_SHIELD` | 193 | str | 'Destroy Shield' |
| `BLUNDER` | 194 | str | 'Blunder' |
| `ONE_SHOT` | 195 | str | 'One-Shot' |
| `SECOND_VOLLEY` | 196 | str | 'Second Volley' |
| `DEFLECT` | 197 | str | 'Deflect' |
| `IMMUNE_PANIC` | 198 | str | 'Immune Panic' |
| `UNBREAKABLE` | 199 | str | 'Unbreakable' |
| `PARRY` | 200 | str | 'Parry' |
| `RIPOSTE` | 201 | str | 'Riposte' |
| `UNBALANCED` | 202 | str | 'Unbalanced' |
| `CRUDE` | 204 | str | 'Unbalanced' |
| `NO_PARRY` | 205 | str | 'Unbalanced' |
| `RECOVER` | 206 | str | 'Recover' |
| `SERRATED` | 207 | str | 'Serrated' |
| `SERRATED_MOD` | 208 | int | 2 |
| `ENDURING` | 209 | str | 'Enduring' |
| `TOKEN_TEXT` | 212 | dict | 3 |
| `STRAIN` | 215 | str | 'Strained' |
| `MINUS_1_TBH` | 216 | str | 'Shielded' |
| `PONDEROUS` | 217 | str | 'Ponderous' |
| `PROOF` | 218 | bool | True |
| `GUSSETED` | 219 | str | 'Proof 10' |
| `PLANISHING` | 221 | str | 'Proof 10' |
| `SHIELD_WALL` | 222 | str | 'Shield Wall' |
| `GUIGE_STRAP` | 223 | str | 'Guige Strap' |
| `ADVANCED_RANGER` | 224 | str | 'Advanced Ranger' |
| `RANGER` | 225 | str | 'Ranger' |
| `FIRST_CHARGE` | 226 | str | 'First Charge' |
| `CHARGE_TACTIC` | 227 | str | 'Charge' |
| `FIRST_CHARGE_AP` | 228 | int | -1 |
| `FIRST_CHARGE_PARRY` | 229 | int | 1 |
| `WEDGE` | 230 | str | 'Cavalry Charge' |
| `HARDENED` | 232 | str | 'Hardened' |
| `ARTICULATED` | 234 | str | 'Proof 8' |
| `ARTICULATED_SAVE` | 235 | int | 8 |
| `FLUTED` | 236 | str | 'Hardened 1' |
| `SHIELD_WALL_TEXT` | 237 | str | 'Hardened 1 in Defensive Formation with  |
| `RANGED_KW` | 240 | str | 'Ranged' |
| `BRACED` | 241 | str | 'Braced' |
| `KEYWORD_BUNDLES` | 242 | dict | 1 |
| `FATIGUE_TOKEN` | 246 | str | 'Fatigue Token' |
| `CRUSADER` | 247 | str | 'Righteous Fervour' |
| `EXPOSED` | 250 | str | 'Exposed' |
| `EXPOSED_DOMAIN` | 251 | str | 'Cunning' |
| `PREPARED` | 256 | str | 'Prepared' |
| `BOLSTERED` | 259 | str | 'Bolstered' |
| `INDUSTRY_OF_PEACE` | 262 | str | 'Industry of Peace' |
| `AT_WAR_INFLUENCE` | 265 | int | -4 |
| `CONDEMNED_INFLUENCE` | 270 | int | -4 |
| `IMMUNE` | 272 | str | 'Immune' |
| `immune` | 273 | function |  |
| `NEGATE` | 278 | str | 'Negate' |
| `negate` | 279 | function |  |
| `IMMUNE_DESTROY_SHIELD` | 285 | str | 'Immune Destroy Shield' |
| `IMMUNE_CLEAVE` | 286 | str | 'Immune Cleave' |
| `CLEAVE_GUARD_DF_TEXT` | 287 | str | 'Immune Cleave in Defensive Formation wi |
| `CLEAVE_GUARD_TEXT` | 288 | str | 'Immune Cleave while a Shield is Equippe |
| `CLEAVE_GUARD_DF` | 289 | str | 'Cleave Guard DF' |
| `CLEAVE_GUARD` | 290 | str | 'Cleave Guard' |
| `IMMUNE_UNWIELDY` | 291 | str | 'Immune Unwieldy' |
| `IMMUNE_STRAIN` | 292 | str | 'Immune Strained' |
| `NEGATE_UNSTOPPABLE` | 294 | str | 'Immune Unstoppable' |
| `NEGATE_GUSSETED` | 296 | str | 'Negate Proof' |
| `NEGATE_TEMPERED` | 297 | str | 'Negate Proof' |
| `NEGATE_RIPOSTE` | 298 | str | 'Negate Riposte' |
| `NEGATE_SHIELDED` | 299 | str | 'Negate Shielded' |
| `HOOK` | 300 | str | 'Hook' |
| `HOOK_1` | 301 | str | 'Hook 1' |
| `HOOK_2` | 302 | str | 'Hook 2' |
| `HOOK_3` | 303 | str | 'Hook 3' |
| `PHALANX` | 304 | str | 'Phalanx' |
| `IMMUNE_HOOK` | 305 | str | 'Immune Hook' |
| `SHIELDED_2` | 306 | str | 'Shielded 2' |
| `SHIELDED_3` | 307 | str | 'Shielded 3' |
| `MINUS_1_PARRY` | 308 | str | '-1 to Parry' |
| `HALFSWORD` | 309 | str | 'Halfsword' |
| `DUAL_WIELD` | 310 | str | 'Dual Wield' |
| `FLORENTINE` | 311 | str | 'Florentine' |
| `PIVOTAL` | 312 | str | 'Focused' |
| `PANIC_CASUALTY_THRESHOLD` | 315 | int | 5 |
| `MORALE_GLOSSARY` | 338 | dict | 4 |
| `ARMY_MAX_RETINUES` | 368 | int | 25 |
| `FRONT_LINE_MAX` | 371 | int | 10 |
| `RESERVE_MAX` | 372 | int | 5 |
| `MORALE_DICE_MAX` | 373 | int | 5 |
| `ENDURANCE_REGAIN` | 374 | int | 1 |
| `FLORENTINE_PARRY` | 379 | int | 10 |
| `RETINUES` | 382 | dict | 5 |
| `WEAPONS` | 391 | dict | 11 |
| `WEAPON_2H_PROFILES` | 407 | dict | 0 |
| `CAVALRY_WEAPONS` | 408 | tuple | 2 |
| `RANGED_WEAPON` | 409 | list | 3 |
| `RANGED` | 410 | dict | 5 |
| `SHIELDS` | 418 | dict | 3 |
| `ARMORS` | 423 | dict | 6 |
| `TIERS` | 434 | list | 5 |
| `TIER_UNLOCK` | 435 | dict | 5 |
| `STANDING_EFFECTS` | 446 | dict | 4 |
| `TACTIC_PAIRS` | 471 | dict | 28 |
| `TACTIC_MATRIX` | 521 | dict | 49 |
| `TACTICS` | 523 | list | 7 |
| `TACTIC_NOTES` | 528 | dict | 6 |
| `BATTLE_NARRATION` | 541 | dict | 19 |
| `CULTURE_SELF_MADE` | 589 | str | 'Self-made' |
| `CULTURES` | 593 | dict | 15 |
| `NODES` | 766 | dict | 150 |
| `TIER_GEAR_SHIELD_FALLBACK` | 1864 | dict | 1 |
| `TIER_GEAR_WORTH` | 1865 | dict | 27 |
| `DEPRECATED_NODES` | 1907 | dict | 27 |
| `HOLDING_GROUPS` | 1917 | dict | 9 |
| `SCOPES` | 1934 | tuple | 3 |
| `SCOPE_BY_TYPE` | 1935 | dict | 2 |
| `LINE_LABELS` | 1939 | dict | 32 |
| `lines_of` | 1974 | function |  |
| `REQ_KEY` | 1980 | str | 'infrastructure_req' |
| `REQ_LABEL` | 1981 | str | 'Infrastructure Req' |
| `TYPE_ORDER` | 1983 | list | 10 |
| `CHAIN_TERM` | 1985 | str | 'Mastery Chain' |
| `UPKEEP_TERM` | 1989 | str | 'Upkeep' |
| `SUPPLY_TERM` | 1990 | str | 'Supply' |
| `PURSUIT_TERM` | 1992 | tuple | 2 |
| `node_parents` | 1994 | function |  |
| `get_data` | 2002 | function |  |
| `MONUMENT_SUMMARY` | 2011 | dict | 36 |
| `MONUMENT_TRACK_OBJECTIVE` | 2058 | dict | 36 |
| `WONDER_SUMMARY` | 2104 | dict | 4 |
| `efficient_graph` | 2116 | function |  |
| `EFFICIENT_MULTI` | 2126 | dict | 134 |
| `EFFICIENT` | 2127 | dict | 134 |
| `HOLDING_KEYWORDS` | 2132 | dict | 2 |
| `INFRASTRUCTURE` | 2146 | dict | 0 |
| `WONDERS` | 2147 | dict | 0 |
| `INFRA_TIERS` | 2148 | list | 5 |
| `HAMLET_RANGE` | 2155 | int | 2 |
| `SETTLEMENTS` | 2163 | dict | 4 |
| `TAX_PER_REACH` | 2172 | int | 2000 |
| `SETTLEMENT_UPKEEP_PER_REACH` | 2173 | int | 1000 |
| `CAPITAL_EXTRA_WARDS` | 2174 | int | 2 |
| `SETTLEMENT_REACH_RULE` | 2176 | str | "For each Ward its tier has, a Settlemen |
| `REACH_WARDS` | 2181 | bool | True |
| `CAPITAL_EXTRA_REACH` | 2182 | int | 2 |
| `SETTLEMENT_REACH_VALUES` | 2183 | str | "A Settlement's Reach equals its Wards.  |
| `PRESENCE_RANGE` | 2198 | int | 2 |
| `WARD_MODEL` | 2202 | str | 'range1' |
| `WARD_RULES` | 2203 | dict | 2 |
| `WARD_RULE` | 2211 | str | 'A Settlement Ward is a slot that holds  |
| `FAITH_FICKLE_PO` | 2215 | int | 0 |
| `ERAS` | 2222 | dict | 4 |
| `YEAR_TRACK` | 2244 | bool | True |
| `SEASONS_PER_YEAR` | 2245 | int | 4 |
| `ARMY_COST_PER_ERA` | 2250 | int | 2500 |
| `PO_BANDS` | 2266 | dict | 11 |
| `po_scale` | 2285 | function |  |
| `po_value` | 2292 | function |  |
| `po_effect` | 2297 | function |  |
| `PUBLIC_ORDER` | 2304 | dict | 11 |
| `PUBLIC_ORDER_BY_ERA` | 2305 | dict | 4 |
| `PO_MODIFIERS` | 2311 | dict | 2 |
| `PO_MODIFIER_AMOUNT` | 2325 | dict | 1 |
| `CUNNING_INFLUENCE` | 2331 | bool | True |
| `REACH_WARDS_HOLDINGS` | 2337 | dict | 5 |
| `DOMAIN_BOARD` | 2366 | dict | 6 |
| `TALLY_SUPPORT` | 2395 | bool | False |
| `WORKS_PHASE_ACTIONS` | 2401 | int | 1 |
| `CUNNING_PHASE_ACTIONS` | 2402 | int | 1 |
| `PIETY_PHASE_ACTIONS` | 2403 | int | 1 |
| `PIETY_CUNNING_PHASES` | 2406 | bool | False |
| `SEASONS` | 2417 | dict | 4 |
| `TRADE_BORDER` | 2428 | bool | True |
| `TRADE_RULES` | 2429 | dict | 6 |
| `TIMERS` | 2438 | dict | 8 |
| `CHARTER_MIN_RANGE` | 2453 | int | 4 |
| `SETTLE_MIN_RANGE` | 2454 | int | 4 |
| `OUTLAW_BUFFER_RANGE` | 2455 | int | 2 |
| `OUTLAW_COUNTRY_START` | 2456 | int | 4 |
| `TERRAIN` | 2458 | dict | 7 |
| `MOVEMENT_MODIFIERS` | 2479 | dict | 4 |
| `TACTICAL_TERRAIN` | 2491 | dict | 7 |
| `TACTICAL_GLOBAL` | 2507 | list | 1 |
| `COUNCIL_DOMAIN` | 2516 | str | 'Industry' |
| `COUNCIL_DOMAIN_SPRING` | 2517 | str | 'Diplomacy' |
| `COUNCIL_SEASON` | 2524 | dict | 4 |
| `SEASON_EXTRA` | 2531 | NoneType |  |
| `MUSTER_PHASE_ACTIONS` | 2533 | int | 1 |
| `VOTE_BY_DOMAIN` | 2536 | bool | True |
| `ENVOY_PHASE_SPRING` | 2537 | NoneType |  |
| `COURT_SESSIONS` | 2540 | dict | 4 |
| `ENVOY_CARD_DOUBLE` | 2547 | str | 'Redouble' |
| `ACTION_REMINDERS` | 2550 | dict | 22 |
| `ENDORSED_REMINDERS` | 2576 | dict | 4 |
| `CONDEMNED_REMINDERS` | 2582 | dict | 4 |
| `FORUM_DOMAIN` | 2588 | NoneType |  |
| `FORUM_ACTIONS` | 2589 | int | 1 |
| `PHASES` | 2590 | tuple | 5 |
| `STARTING_TURN_PHASE_OPENER` | 2591 | str | 'Envoy' |
| `EMPIRE_START_TIERS` | 2595 | tuple | 1 |
| `STARTING_TREASURY` | 2596 | int | 10000 |
| `TWO_PLAYER_NO_ALLIANCES` | 2603 | bool | True |
| `TWO_PLAYER_NO_VOTES` | 2604 | bool | True |
| `TWO_PLAYER_SUZERAIN_WINS` | 2606 | bool | True |
| `SETUP_CAPITAL_PICKS` | 2607 | int | 2 |
| `SETUP_HAMLET_PICKS` | 2608 | int | 0 |
| `SETUP_PICK_TYPES` | 2609 | tuple | 2 |
| `SETUP_PICK_TEXT` | 2610 | str | 'Raw Material or Husbandry' |
| `SETUP_HAMLET_STARTER` | 2611 | bool | True |
| `SETUP_HAMLET_HOLDINGS` | 2612 | tuple | 1 |
| `SETUP_HAMLET_TEXT` | 2613 | str | 'Common Land' |
| `HAMLET_NATURAL_ROOTS` | 2617 | int | 0 |
| `HAMLET_REPEATABLE` | 2619 | tuple | 1 |
| `HAMLET_REPEATABLE_TEXT` | 2620 | str | 'Common Land' |
| `HAMLET_ONLY` | 2622 | tuple | 0 |
| `HAMLET_ONLY_TEXT` | 2623 | str | '' |
| `AGES` | 2629 | dict | 5 |
| `AGE_YEAR_SEASON` | 2636 | str | 'Spring' |
| `AGE_YEAR_ROLL_MEAN` | 2639 | float | 0.45 |
| `AGE_YEAR_ROLL_SD` | 2640 | float | 0.16666666666666666 |
| `GUIDED_GAME` | 2644 | dict | 8 |
| `CAPITAL_EDGE_RANGE` | 2654 | int | 4 |
| `BOARD_SIZES` | 2657 | dict | 7 |
| `RENOWN_MAX` | 2661 | int | 32 |
| `RENOWN_PER_TURN` | 2662 | int | 1 |
| `DOMAIN_POINTS_PER_TURN` | 2663 | int | 1 |
| `DOMAIN_MAX` | 2668 | int | 24 |
| `BUILD_TIMERS` | 2677 | dict | 11 |
| `HOLDING_UPKEEP` | 2693 | dict | 2 |
| `PURSUIT_UPKEEP_DEFAULT` | 2694 | int | 0 |
| `HOLDING_TIER_COST` | 2696 | dict | 4 |
| `HOLDING_COST_STEP` | 2708 | int | 1000 |
| `HOLDING_BUILD_COST` | 2709 | dict | 4 |
| `BUILD_TIMER_GOLD` | 2710 | int | 1000 |
| `INFRA_TIER_COST` | 2713 | dict | 5 |
| `HOLDING_BUILD_RULE` | 2716 | str | "Building a Holding costs 1000, plus 100 |
| `holding_standing` | 2719 | function |  |
| `holding_step` | 2726 | function |  |
| `holding_cost` | 2732 | function |  |
| `holding_build_time` | 2739 | function |  |
| `holding_build_cost` | 2742 | function |  |
| `HOLDING_COST_TEXT` | 2749 | str | 'none (Settlements pay it)' |
| `HOLDING_BUILD_TEXT` | 2750 | str | 'by Standing: Untested 1, Rising 2, Esta |
| `PURSUIT_UPKEEP_BY_TYPE` | 2767 | dict | 3 |
| `UPKEEP_TRACKS` | 2776 | dict | 2 |
| `pursuit_upkeep` | 2783 | function |  |
| `ARMY_UPKEEP_NOTE` | 2794 | str | "Net Army Supply = the sum of each Army' |
| `SEASONAL_ECONOMY` | 2813 | dict | 14 |
| `BANDIT_CAMP_START` | 2850 | int | 10 |
| `BANDIT_CAMP_GOLD` | 2851 | int | 0 |
| `BANDIT_ARMY_THRESHOLD` | 2853 | int | 25 |
| `BANDIT_GROWTH_PER_ERA` | 2854 | dict | 5 |
| `BANDIT_EQUIPMENT_PER_ERA` | 2856 | dict | 5 |
| `HARDCORE_BANDIT_EQUIPMENT_PER_ERA` | 2866 | dict | 5 |
| `HARDCORE_WILD_OUTLAW` | 2870 | dict | 9 |
| `BANDIT_SETUP_CAMPS` | 2883 | int | 1 |
| `BANDIT_ERA_STANDING` | 2884 | dict | 5 |
| `BANDITS` | 2885 | dict | 5 |
| `WILD_OUTLAW` | 2901 | dict | 9 |
| `WILD_OUTLAW_ZONES` | 2913 | bool | False |
| `WILD_ZONES_FILL` | 2914 | bool | False |
| `WILD_ZONES_FORMULA` | 2915 | bool | False |
| `WILD_OUTLAW_CAP_TEXT` | 2916 | str | '' |
| `HARDCORE_WILD_CAP_TEXT` | 2917 | str | ', at most 1' |
| `wild_outlaw_count` | 2918 | function |  |
| `BANDIT_CAMP_REACH` | 2925 | str | 'province' |
| `BANDIT_BEHAVIOR` | 2931 | dict | 8 |
| `BANDIT_FACES` | 2944 | int | 10 |
| `BANDIT_CUNNING_MIN` | 2945 | int | 10 |
| `die_table_ranges` | 2948 | function |  |
| `die_table_rows` | 2956 | function |  |
| `die_table_text` | 2964 | function |  |
| `die_table_lookup` | 2972 | function |  |
| `die_table_verify` | 2979 | function |  |
| `die_table_weights` | 2998 | function |  |
| `BANDIT_CUNNING_TABLE` | 3008 | dict | 4 |
| `bandit_cunning_ranges` | 3015 | function |  |
| `bandit_cunning_rows` | 3016 | function |  |
| `bandit_cunning_lookup` | 3017 | function |  |
| `bandit_cunning_text` | 3019 | function |  |
| `BANDIT_TACTIC_TABLE` | 3026 | dict | 6 |
| `BANDIT_TACTICS` | 3034 | list | 6 |
| `bandit_tactic_ranges` | 3036 | function |  |
| `bandit_tactic_rows` | 3037 | function |  |
| `bandit_tactic_lookup` | 3038 | function |  |
| `verify_bandit_tables` | 3041 | function |  |
| `VASSAL_EXCHANGE_CAP` | 3069 | int | 5000 |
| `VASSAL_INFLUENCE_TAKE` | 3070 | int | 3 |
| `VASSAL_SPRING_EXTORT` | 3071 | int | 5000 |
| `VASSAL_CAPITAL_ONLY` | 3074 | bool | True |
| `SIEGE_BOTH` | 3078 | bool | True |
| `SIEGE_NO_MUSTER` | 3081 | bool | False |
| `VASSAL_ARMIES_COUNT` | 3082 | bool | False |
| `INFLUENCE_GAIN` | 3089 | dict | 4 |
| `ENVOY_OUTCOME_THRESHOLDS` | 3104 | dict | 4 |
| `CUNNING_EXTORT` | 3118 | int | 2000 |
| `CUNNING_EXTORT_ENDORSED` | 3119 | int | 5000 |
| `CUNNING_DOUBT` | 3120 | int | 2 |
| `INDUSTRY_CONDEMN_PAY` | 3123 | int | 4000 |
| `ENVOY_OUTCOMES` | 3124 | dict | 5 |
| `ACTIONS` | 3151 | dict | 25 |
| `DEPRECATED_ACTIONS` | 3384 | dict | 2 |
| `TREATIES` | 3389 | dict | 4 |
| `DEPRECATED_TREATIES` | 3396 | dict | 1 |
| `ALLIANCE_BONUS_RENOWN` | 3401 | int | 1 |
| `ALLY_NO_OPPOSE` | 3402 | bool | False |
| `WAR_IN_COURT` | 3410 | bool | True |
| `WAR_WEARINESS_RENOWN` | 3411 | int | 1 |
| `WAR_WEARINESS_MIN` | 3412 | int | 1 |
| `WAR_WEARINESS_SIEGES` | 3413 | bool | True |
| `VASSAL_RENOWN_COUNTS` | 3414 | bool | False |
| `VASSAL_SHARES_WIN` | 3415 | bool | False |
| `VASSALS_FREED` | 3416 | bool | True |
| `VASSALS_FREED_WEARY` | 3417 | bool | False |
| `SPOILS_MODIFIED` | 3418 | bool | True |
| `ALLIANCE_MAX_MEMBERS` | 3419 | dict | 6 |
| `ALLIANCE_RULES` | 3421 | list | 7 |
| `EDICT_STREAK_TURNS` | 3438 | int | 5 |
| `DURESS_SOURCES` | 3441 | str | 'cunning' |
| `GAME_TURN_LIMIT` | 3443 | int | 32 |
| `GAME_YEARS` | 3444 | int | 8 |
| `DECLINE_ERA` | 3451 | NoneType |  |
| `DECLINE_RENOWN` | 3452 | NoneType |  |
| `DECLINE_YEAR` | 3453 | NoneType |  |
| `DECLINE_TABLE` | 3454 | dict | 10 |
| `DECLINE_START` | 3467 | int | 1 |
| `EDICT_UNIQUE` | 3470 | bool | True |
| `EDICT_UNIQUE_RULE` | 3475 | str | "If two or more players complete the sam |
| `IMPERIUM_PCT` | 3495 | int | 50 |
| `MASTERMIND_TOKENS` | 3498 | int | 10 |
| `RENOWN_NAMES` | 3501 | dict | 8 |
| `renown_name` | 3511 | function |  |
| `EDICTS` | 3512 | dict | 11 |
| `CITY_RENOWN` | 3534 | bool | False |
| `CITY_RENOWN_CITIES` | 3535 | int | 3 |
| `METRO_RENOWN` | 3544 | bool | True |
| `COSTS` | 3556 | dict | 12 |
| `CITADEL_ALL` | 3578 | bool | True |
| `SIEGE_WARDS` | 3581 | bool | True |
| `SIEGE_CALCULUS` | 3582 | dict | 1 |
| `SIEGE_SOURCE_VALUES` | 3593 | dict | 2 |
| `FACTIONS` | 3606 | dict | 58 |
| `DEPRECATED_FACTIONS` | 4347 | dict | 3 |
| `NAME_DISPLAY` | 4362 | dict | 195 |
| `TIER_DISPLAY` | 4437 | dict | 1 |
| `ITEM_TIER_DISPLAY` | 4443 | dict | 7 |
| `TERM_ENVOY_SCORE` | 4450 | str | 'Authority' |
| `display_score` | 4460 | function |  |
| `ALIASES` | 4501 | dict | 198 |
| `EFFECT_SHORT` | 4505 | dict | 12 |
| `display` | 4528 | function |  |
| `display_tags` | 4533 | function |  |
| `display_tier` | 4550 | function |  |
| `commas` | 4565 | function |  |
| `display_text` | 4571 | function |  |
| `TIMING_LABELS` | 4606 | dict | 6 |
| `LEADIN_RE` | 4615 | Pattern |  |
| `leadin_split` | 4618 | function |  |
| `leadin_wrap` | 4634 | function |  |
| `display_list` | 4639 | function |  |
| `display_md` | 4649 | function |  |
| `display_html` | 4656 | function |  |
| `display_obj` | 4668 | function |  |
| `undisplay` | 4681 | function |  |
| `verify_aliases` | 4690 | function |  |
| `GLOSSARY` | 4744 | dict | 148 |
| `PO_GLOSS_TERMS` | 4918 | list | 15 |
| `GLOSSARY_UNPRINTED` | 4919 | list | 15 |
| `GLOSSARY_POINTERS` | 4941 | dict | 23 |
| `HOVER_NOLINK` | 4947 | list | 0 |
| `expand_immune_lists` | 4981 | function |  |
| `expand_unlock_lists` | 4990 | function |  |
| `GLOSSARY_CATEGORIES` | 5063 | list | 16 |
| `WIKI_NOLINK` | 5095 | list | 4 |
| `GLOSSARY_SEE` | 5104 | dict | 81 |
| `AI_DOMAIN_POINTS` | 5147 | str | 'Spend Domain Points one Standing at a t |
| `AI_PRIORITIES` | 5149 | list | 8 |
| `AI_FAITH_AVOID` | 5160 | list | 5 |
| `AI_STYLE` | 5183 | dict | 3 |
| `AI_ARCHETYPE` | 5209 | dict | 8 |
| `AI_PO_GOLD` | 5223 | int | 800 |
| `AI_MUSTER` | 5225 | dict | 3 |
| `AI_DIPLOMACY` | 5227 | dict | 4 |
| `AI_TEMPERAMENT_OPTIONS` | 5240 | dict | 24 |
| `AI_TEMPERAMENT` | 5333 | dict | 15 |
| `AI_GRUDGE_ON` | 5675 | bool | False |
| `AI_GRUDGE_ALIKE` | 5679 | bool | False |
| `AI_GRUDGE` | 5680 | dict | 15 |
| `ESCALATION_STRUGGLE` | 5751 | list | 3 |
| `ESCALATION` | 5756 | dict | 13 |
| `COND_UPKEEP_FACTOR` | 5800 | float | 0.5 |
| `holding_combat_tags` | 5817 | function |  |
| `holding_upkeep` | 5982 | function |  |
| `holding_domain` | 5995 | function |  |
| `HOLDING_SIM` | 6014 | dict | 150 |
| `AI_TRAINED` | 6028 | dict | 1 |
| `AI_PROFILES` | 6039 | dict | 15 |
| `FACTION_NAMES` | 6061 | dict | 58 |
| `FACTION_TERM` | 6069 | tuple | 2 |
| `faction_body` | 6075 | function |  |
| `PREPARED_ON` | 6132 | bool | False |
| `GLOSSARY_UNUSED_GEAR` | 6143 | set | 8 |
| `gear_sources` | 6148 | function |  |
| `CLAIM_DISPLAY` | 6166 | dict | 49 |
| `COMPANY_DISPLAY` | 6222 | dict | 10 |
| `PLAYER_COUNT_TEXT` | 6236 | str | '3–5' |
| `SETUP_STEP_PLAYERS` | 6237 | int | 5 |
| `SETUP_STEP_FIRST` | 6238 | int | 6 |
| `PLAYER_PIECES` | 6241 | str | 'a player mat, your five Edict cards, a  |
| `COMPONENTS` | 6242 | list | 3 |
| `HOLDINGS_INTRO` | 6247 | str | 'Each Holding is listed once. Holdings t |
| `RULE_EXAMPLES` | 6303 | dict | 5 |
| `ACTION_STEPS` | 6307 | dict | 4 |
| `ARCHETYPE_DISPLAY` | 6342 | dict | 8 |
| `archetype_text` | 6344 | function |  |
| `TURN_CUES` | 6351 | dict | 4 |
| `SKIRMISH_CUES` | 6387 | dict | 8 |
| `RENOWN_REMINDERS` | 6397 | dict | 10 |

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
- **{{IDX}}** (33): `Renown`, `Age`, `Empire Phase`, `Season Phase`, `Court Phase`, `Rest Phase`, `Force cost`, `Forum`, `Authority`, `Max Influence`, `Settlement`, `Contested`, `Hamlet`, `Treasury`, `Winter bill`, `Trade Agreement`, `Craft`, `Debt`, `Insolvent`, `Territory`, `Range`, `Force`, `Garrison`, `Lay Siege`, `Sally Forth`, `Capture`, `Sack`, `Deal`, `Vassal`, `Bandit Camp`, `Infrastructure`, `Wonder`, `Decline`
- **{{VAL}}** (113): `AGE_YEAR_SEASON`, `ALLIANCE_BONUS_RENOWN`, `ARMY_MAX_RETINUES`, `BANDITS.Bandit Domain Value`, `BANDIT_ARMY_THRESHOLD`, `BANDIT_CAMP_GOLD`, `BANDIT_CAMP_START`, `BANDIT_CUNNING_MIN`, `BANDIT_ERA_STANDING.Ascension`, `BANDIT_ERA_STANDING.Eminence`, `BANDIT_ERA_STANDING.Founding`, `BANDIT_ERA_STANDING.Zenith`, `BANDIT_FACES`, `BANDIT_SETUP_CAMPS`, `BLUNDER_THR`, `CAPITAL_EDGE_RANGE`, `CAPITAL_EXTRA_WARDS`, `CAP_THR`, `CHAIN_TERM`, `CONQUEST_ATTACKER_DOUBT`, `CONQUEST_DOUBT`, `CUNNING_PHASE_ACTIONS`, `DEADLY_THR`, `DECLINE_ERA`, `DECLINE_YEAR`, `EDICT_UNIQUE_RULE`, `ENDURANCE_REGAIN`, `ENVOY_CARD_DOUBLE`, `ERAS.Ascension.diplomacy_agreements`, `ERAS.Ascension.year`, `ERAS.Eminence.diplomacy_agreements`, `ERAS.Founding.empire_action`, `FACES`, `FATIGUE_MORALE`, `FOCUSED_THR`, `FRONT_LINE_MAX`, `GAME_TURN_LIMIT`, `GAME_YEARS`, `HAMLET_ONLY_TEXT`, `HAMLET_RANGE`, `HARDCORE_WILD_CAP_TEXT`, `HARDCORE_WILD_OUTLAW.border_range`, `HARDCORE_WILD_OUTLAW.spacing`, `HOLDINGS_INTRO`, `HOLDING_BUILD_RULE`, `INFRASTRUCTURE.Library.requirement`, `INITIATIVE_MAX`, `INITIATIVE_MIN`, `MORALE_DICE_MAX`, `MUSTER_PHASE_ACTIONS`, `OUTLAW_BUFFER_RANGE`, `OUTLAW_COUNTRY_START`, `PANIC_CASUALTY_THRESHOLD`, `PARRY_BASE`, `PIETY_PHASE_ACTIONS`, `PLAYER_COUNT_TEXT`, `PLAYER_PIECES`, `PO_MAX`, `PO_MIN`, `RESERVE_MAX`, `RETINUES.Knight Templar.to_hit`, `RETINUES.Levy.to_hit`, `RETINUES.Man-at-Arms.to_hit`, `RETINUES.Marines.to_hit`, `RETINUES.Sergeant.to_hit`, `RIPOSTE_THR`, `ROUT_THR`, `RULE_EXAMPLES.chain`, `RULE_EXAMPLES.skirmish`, `RULE_EXAMPLES.trade`, `RULE_EXAMPLES.vote`, `RULE_EXAMPLES.winter`, `SACK_EXTORT_PER_TIER`, `SEASONAL_ECONOMY.bill_season`, `SEASONAL_ECONOMY.holding_season`, `SEASONAL_ECONOMY.pillage_season`, `SEASONAL_ECONOMY.siege_income_seasons.0`, `SEASONAL_ECONOMY.start_season`, `SEASONAL_ECONOMY.trade_season`, `SETTLEMENTS.Hamlet.wards`, `SETTLEMENT_REACH_RULE`, `SETTLE_MIN_RANGE`, `SETUP_CAPITAL_PICKS`, `SETUP_HAMLET_PICKS`, `SETUP_PICK_TEXT`, `SETUP_STEP_FIRST`, `SETUP_STEP_PLAYERS`, `SIEGE_CALCULUS.Lay Siege.floor`, `STANDING_RANK.Established`, `STANDING_RANK.Rising`, `STANDING_RANK.Sovereign`, `STANDING_RANK.Untested`, `STANDING_THRESHOLDS.Established`, `STANDING_THRESHOLDS.Rising`, `STANDING_THRESHOLDS.Sovereign`, `STANDING_THRESHOLDS.Untested`, `STARTING_TREASURY`, `SUPPLY_TERM`, `TIMERS.Capture Timer.default`, `TIMERS.Sack Timer.default`, `TIMERS.Truce Timer.default`, `TRADE_RULES.income_per_craft`, `UPKEEP_TERM`, `VASSAL_INFLUENCE_TAKE`, `VASSAL_SPRING_EXTORT`, `WARD_RULE`, `WAR_WEARINESS_RENOWN`, `WILD_OUTLAW.border_range`, `WILD_OUTLAW.per_players`, `WILD_OUTLAW.plus`, `WILD_OUTLAW.spacing`, `WILD_OUTLAW_CAP_TEXT`, `WORKS_PHASE_ACTIONS`
- **docx_tables.REGISTRY** (37): `ages`, `armor`, `bandit_armaments`, `bandit_armaments_hardcore`, `bandit_cunning`, `bandit_growth`, `bandit_tactics`, `bandits_by_era`, `build_timers`, `court_sessions`, `decline`, `domain_board`, `edicts`, `envoy_outcomes`, `eras`, `factions`, `holding_costs`, `holdings`, `influence_gain`, `infra_tiers`, `infrastructure`, `net_influence`, `po_modifiers`, `public_order`, `ranged`, `retinues`, `seasons`, `settlements`, `shields`, `siege_calculus`, `tactic_matrix`, `tactical_terrain`, `terrain`, `timers`, `trade_rules`, `treaties`, `weapons`

Headings:

| Line | Heading |
|---|---|
| 1 | # Renown |
| 9 | # Introduction |
| 15 | ## What You'll Do |
| 22 | ## How to Win (Renown) |
| 38 | ## Your Resources |
| 47 | ## Golden Rules |
| 58 | ## Components |
| 62 | # Setup |
| 64 | ## Table Setup |
| 69 | ## Setup Order |
| 80 | ## Ages |
| 86 | ## Player Setup |
| 93 | ## The First Turn |
| 97 | # The Turn |
| 110 | ## Timers |
| 114 | ## Seasons |
| 120 | ## Eras |
| 128 | ## Empire Phase |
| 144 | ## Season Phase |
| 148 | ## Diplomacy Phase |
| 158 | ## Works Phase |
| 162 | ## Muster Phase |
| 170 | ## Piety Phase |
| 187 | ## Rest Phase |
| 197 | # The Court |
| 201 | ## Issuing an Edict |
| 207 | ## Court Sessions |
| 217 | ## Voting |
| 231 | ## The Result |
| 251 | ## Influence |
| 257 | # Actions |
| 261 | ## Prowess Actions |
| 267 | ## Cunning Actions |
| 271 | ## Piety Actions |
| 277 | ## Industry Actions |
| 283 | ## Diplomacy Actions |
| 289 | # Your Empire |
| 291 | ## Domains & Standings |
| 303 | ## Settlements |
| 311 | ## Settlement Wards |
| 315 | ## Settling a Village |
| 321 | ## Settlement Reach |
| 329 | ## Your Capital |
| 339 | ## Holdings & Mastery Chains |
| 352 | ## Scope |
| 360 | # Economy |
| 362 | ## Public Order |
| 376 | ## Public Order Modifiers |
| 380 | ## Treasury & Upkeep |
| 400 | ## Trade |
| 410 | ## Insolvency |
| 422 | # The Map |
| 424 | ## Territory & Terrain |
| 430 | ## Movement |
| 436 | ## Commanding Presence |
| 442 | ## Intercept |
| 452 | ## Your Forces |
| 460 | ## Garrisons |
| 464 | ## Blocked |
| 468 | # Battles |
| 472 | ## Beginning a Battle |
| 478 | ## The Skirmish Steps |
| 497 | ## Morale |
| 501 | ## Choosing Equipment |
| 510 | ## Ending a Battle |
| 517 | ## Tactic Matrix |
| 521 | # Siege Warfare |
| 523 | ## Beginning a Siege |
| 527 | ## Siege Timer |
| 533 | ## While a Settlement is Besieged |
| 549 | ## Resolving a Siege |
| 559 | ## Breaking off a Siege |
| 563 | # Diplomacy & Treaties |
| 565 | ## War |
| 571 | ## Treaties & Alliances |
| 579 | ## Deals |
| 601 | ## Vassalization |
| 610 | # Two-Player Games |
| 622 | ## Outlaw Country |
| 648 | ## What Bandits Do |
| 660 | ## Attacking a Bandit Camp |
| 682 | ## Hardcore |
| 692 | ## Bandit Options |
| 705 | ## Building Infrastructure |
| 713 | ## Wonders |
| 734 | ## How Rules Are Written |
| 749 | ## Core Principles |
| 759 | # Glossary |
| 763 | # Holdings |
| 769 | # Equipment |
| 773 | ## Melee Weapons |
| 777 | ## Ranged Weapons |
| 781 | ## Shields |
| 785 | ## Armor |

## 6. Settlement board — `CE\references\gen_settlement_board.py` + `CE\references\board\js/*.js` (+ `board.css`, `body.html`)

Payload keys passed to the HTML as `DATA` (85): `records`, `naturalNames`, `externalTokens`, `simple`, `chainTerm`, `pursuitTerm`, `infra`, `wonders`, `armySrc`, `equip`, `glossary`, `glossPointers`, `hoverNolink`, `domainBoard`, `publicOrder`, `domainBoardFx`, `rank`, `poByEra`, `wikiBase`, `wikiHome`, `game`, `tree`, `rulebook`, `limits`, `eras`, `edicts`, `envoyOutcomes`, `outcomeThresh`, `startPhase`, `actions`, `phaseRules`, `phaseSteps`, `rulesConst`, `simpleGear`, `icons`, `ages`, `domains`, `standings`, `tradePerCraft`, `noTradeSeason`, `seasonEcon`, `tradeBorder`, `renownPerTurn`, `dpPerTurn`, `settlements`, `battle`, `escalation`, `terrainRef`, `banditLoadouts`, `banditLoadoutsHardcore`, `bandits`, `treaties`, `allianceRules`, `startTiers`, `startTreasury`, `pursuitUpkeep`, `buildTimers`, `infraTierCost`, `infraTiers`, `timers`, `seasons`, `poModifiers`, `vassalInfluenceTake`, `aliases`, `renownNames`, `effShort`, `scoreTerm`, `factionTerm`, `costs`, `influenceGain`, `siege`, `factions`, `cultures`, `monSummary`, `wonSummary`, `cultureSelf`, `placeNames`, `warnings`, `version`, `draftNote`, `sprites`, `efx`, `atlas`, `showcase`, `kwRules`

Python: `pixel_icons`:28, `load`:51, `strip_md`:58, `has_cond`:103, `to_int`:106, `classify`:109, `_iv`:191, `envoy_fx`:192, `combine_parts`:354, `combine_effects`:395, `rules_payload`:399, `tree_payload`:432, `parse_effects`:477, `parse_mreq`:506, `classify_req_token`:514, `build`:523, `font_faces`:641, `_pursuit_term_template`:668, `render_html`:676, `_style_js`:684, `place_names_payload`:695, `showcase_payload`:716, `sprite_payload`:724, `find_mapgen`:760, `_board_template`:776, `check_rules`:790, `_val`:924, `council_heading`:933, `rules_section`:937, `phase_steps`:960, `battle_data`:977, `bandit_loadouts`:999, `effects_report`:1053, `_esc_find_csv`:1084, `esc_payload`:1097, `main`:1180

JS sections: TABLE: seating, Council & Envoy phases :10_table.js:1, Action automation: Perform picker + resolution :10_table.js:438, REALM: the play surface :15_realm.js:1, INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) :16_tally.js:1, DIPLOMACY STEP (PHASE_REFORM): offers between players :17_diplo_step.js:1, ALLIANCES: joining and leaving (Dec 24 2026, designer) :17a_alliance.js:1, NEGOTIATE (Dec 1 2026): one offer, the same everywhere :18_negotiate.js:1, THE HIGHEST BIDDER (Heritage; Dec 2 2026) :18_negotiate.js:218,  :40_realm_data.js:311, Inspect tool :60_map.js:407, EFFECT PLUMBING: the effect registry (references/effect_registry.py) :70_rules.js:1, ARMY STATES · GARRISONS · ONCE-PER-TURN EFFECTS :70_rules.js:86, RULES MECHANICS: extort · siege outcomes · muster · first Doubt · movement :70_rules.js:220, CHROME: Inbox · HUD drill-down · read-only badge · phone phase pill · setup stepper :85_ux.js:1, WELCOME: seats + profile (server games) :86_welcome.js:1, NEW GAME: the first screen of a local game that hasn't started (publisher pass, Dec 24 2026) :87_newgame.js:1, UNDO / REDO :90_app.js:2, ACTIVITY LOG :90_app.js:44, GAME: save · load · new :90_app.js:103, HOVER KEYWORDS :90_app.js:157, GUIDED FIRST GAME (Dec 24 2026, designer) :92_guide.js:1

JS functions (2208, name:file:line):

```
prof2h:00_core.js:10 fixBastard:00_core.js:11 retinueSupply:00_core.js:23 dispScore:00_core.js:26 presR:00_core.js:44 presRof:00_core.js:46 POB:00_core.js:49 poClauses:00_core.js:51 poCamps:00_core.js:52 efxOf:00_core.js:65 hitOf:00_core.js:66 facHit:00_core.js:67 razeHoldings:10_table.js:12 razeTimerPlus:10_table.js:16 cTag:10_table.js:21 springDiplo:10_table.js:22 springWorksDiplo:10_table.js:24 tnow:10_table.js:27 noteServerDate:10_table.js:28 gkey:10_table.js:39 lkey:10_table.js:40 lockOn:10_table.js:47 claimOf:10_table.js:48 mine:10_table.js:49 myClaimP:10_table.js:50 canEdit:10_table.js:51 boardEndOn:10_table.js:53 TB:10_table.js:54 seatFloor:10_table.js:56 tSeats:10_table.js:57 tTimer:10_table.js:60 tTurn:10_table.js:61 tBegun:10_table.js:62 tPhase:10_table.js:63 PT:10_table.js:65 tCur:10_table.js:66 tCurW:10_table.js:67 sameP:10_table.js:68 meP:10_table.js:69 canAct:10_table.js:70 seatMap:10_table.js:73 seated:10_table.js:77 isSpring:10_table.js:78 seasonPh:10_table.js:82 councilActNow:10_table.js:83 seasonExtra:10_table.js:85 seasonExtraNow:10_table.js:86 councilDomNow:10_table.js:87 councilOff:10_table.js:88 hostP:10_table.js:89 voteOrd:10_table.js:94 tOrder:10_table.js:96 canHost:10_table.js:97 seatsLocked:10_table.js:99 tStand:10_table.js:102 eraRec:10_table.js:103 diploInf:10_table.js:104 diploCap:10_table.js:105 eraActions:10_table.js:106 envActions:10_table.js:111 envSlots:10_table.js:114 endorseActs:10_table.js:122 endorseMore:10_table.js:126 endorsedBonus:10_table.js:130 slotLabel:10_table.js:134 slotOpen:10_table.js:135 withSlots:10_table.js:136 boardFx:10_table.js:141 fxOf:10_table.js:154 inProvinceOf:10_table.js:156 provFx:10_table.js:159 supCut:10_table.js:162 scopeOk:10_table.js:164 sgn:10_table.js:165 fxLabel:10_table.js:166 atWarPair:10_table.js:189 opposeBlock:10_table.js:190 domAsFx:10_table.js:199 innateParts:10_table.js:200 modSum:10_table.js:206 innateInf:10_table.js:208 capPer:10_table.js:210 voteCap:10_table.js:211 inflGained:10_table.js:216 inflGenerate:10_table.js:217 inflPool:10_table.js:218 personalEnvoys:10_table.js:219 councilEnvoys:10_table.js:220 tOutcome:10_table.js:221 outText:10_table.js:223 tPlan:10_table.js:226 voteCast:10_table.js:242 missionWhy:10_table.js:246 domStarted:10_table.js:249 whisperEligibleEnvoys:10_table.js:250 tSim:10_table.js:253 performEval:10_table.js:385 envNoLegal:10_table.js:393 comboEval:10_table.js:400 failPassFx:10_table.js:412 condFailFx:10_table.js:413 inviteHolders:10_table.js:418 inviteOf:10_table.js:424 actionsOf:10_table.js:425 actReqFlag:10_table.js:427 actInfoHTML:10_table.js:431 buildCostOf:10_table.js:445 minBuildCost:10_table.js:453 actCost:10_table.js:455 domCost:10_table.js:459 addFaith:10_table.js:460 alliedP:10_table.js:461 allyGroup:10_table.js:462 topPair:10_table.js:463 actDoubt:10_table.js:466 followMove:10_table.js:474 musterOpts:10_table.js:560 runMuster:10_table.js:571 costTag:10_table.js:594 fxFull:10_table.js:597 fxShort:10_table.js:598 buildOpts:10_table.js:599 buildPlaces:10_table.js:608 buildTarget:10_table.js:613 runBuild:10_table.js:616 endorsedBT:10_table.js:623 improveOpts:10_table.js:625 expandOpts:10_table.js:631 expandEraWhy:10_table.js:639 runExpand:10_table.js:640 runImprove:10_table.js:647 runSettle:10_table.js:655 industryOpen:10_table.js:661 expediteWhy:10_table.js:666 repairOpts:10_table.js:668 runRepair:10_table.js:671 settName:10_table.js:679 warInCourt:10_table.js:682 warMove:10_table.js:683 warThenAct:10_table.js:686 warOnFac:10_table.js:688 milJoin:10_table.js:694 warBreach:10_table.js:699 swDeclared:10_table.js:703 swOneOnly:10_table.js:704 warOn:10_table.js:705 grandVizier:10_table.js:709 tributeShieldOf:10_table.js:713 tributeShielded:10_table.js:714 pfSpec:10_table.js:716 pfHardFlags:10_table.js:717 pfTargets:10_table.js:738 pfSubs:10_table.js:751 pfSubLabel:10_table.js:752 evTxt:10_table.js:754 envRoot:10_table.js:761 instSpent:10_table.js:762 insteadFx:10_table.js:763 actDom:10_table.js:764 pfActs:10_table.js:765 pfInsteadSrc:10_table.js:767 pfOptName:10_table.js:772 pfOptCol:10_table.js:773 pfWhy:10_table.js:774 pfChip:10_table.js:775 pfBuildHost:10_table.js:779 pfTimerOf:10_table.js:780 pfSummary:10_table.js:784 pfForm:10_table.js:788 boardCounts:10_table.js:849 pendingOf:10_table.js:851 apLines:10_table.js:853 chaosNeed:10_table.js:858 chaosMark:10_table.js:859 resolveEnvoy:10_table.js:862 campTgt:10_table.js:951 campExtort:10_table.js:952 autoRes:10_table.js:953 resolveQueue:10_table.js:959 contestTarget:10_table.js:960 canAlsoBuild:10_table.js:962 contestWait:10_table.js:965 contestMsg:10_table.js:969 resolveBefore:10_table.js:972 resolveNext:10_table.js:974 tApply:10_table.js:976 recAct:10_table.js:990 actTgtName:10_table.js:992 allActs:10_table.js:993 actsAt:10_table.js:998 actLine:10_table.js:999 realmActsHTML:10_table.js:1000 tNext:10_table.js:1008 courtOff:10_table.js:1010 tSetPhase:10_table.js:1011 tRestartPhase:10_table.js:1016 tAdd30:10_table.js:1021 dpGained:10_table.js:1025 dpRoom:10_table.js:1028 grantDP:10_table.js:1030 restOpen:10_table.js:1034 atTable:10_table.js:1038 dpOwed:10_table.js:1039 tEndTurn:10_table.js:1040 setSeats:10_table.js:1064 tAutoSeat:10_table.js:1069 tSig:10_table.js:1075 tName:10_table.js:1078 tVoteTxt:10_table.js:1079 oppUpNow:10_table.js:1082 envBadges:10_table.js:1083 innateTxt:10_table.js:1090 tOutCls:10_table.js:1092 tPerformHtml:10_table.js:1093 summaryLines:10_table.js:1117 chronOn:10_table.js:1134 chron:10_table.js:1135 chronSnap:10_table.js:1138 chronTick:10_table.js:1145 chronDate:10_table.js:1155 empireChecklistHTML:10_table.js:1156 treeSave:10_table.js:1169 mapRaws:10_table.js:1180 refRawAvail:10_table.js:1183 refCulture:10_table.js:1189 refAvail:10_table.js:1190 treeHTML:10_table.js:1193 infraTreeHTML:10_table.js:1272 rulebookHTML:10_table.js:1303 linkifyRules:10_table.js:1306 renderReference:10_table.js:1310 tCountdown:10_table.js:1325 applyTheme:10_table.js:1341 applySkin:10_table.js:1353 doFire:15_realm.js:8 patch:15_realm.js:16 rlCommit:15_realm.js:23 pOf:15_realm.js:24 standingPhaseActions:15_realm.js:25 holdingEpActions:15_realm.js:30 poBandOn:15_realm.js:45 eurekaKey:15_realm.js:46 eurekaCut:15_realm.js:47 eurekaOn:15_realm.js:48 poExpedites:15_realm.js:50 poExpLeft:15_realm.js:51 expediteBest:15_realm.js:52 poExpedite:15_realm.js:53 eurekaAction:15_realm.js:55 buildTimersOf:15_realm.js:57 cutBuildTimer:15_realm.js:63 activeCipherTimers:15_realm.js:69 cipherTimerResolve:15_realm.js:75 empWin:15_realm.js:81 empireHoldingHTML:15_realm.js:82 whisperGateHTML:15_realm.js:122 fallHTML:15_realm.js:126 forgeRetryHTML:15_realm.js:130 courierDeferHTML:15_realm.js:134 rlOpen:15_realm.js:205 rlToggle:15_realm.js:206 renderTable:15_realm.js:211 seasonPlateHTML:15_realm.js:234 seasonDock:15_realm.js:238 seasonHerald:15_realm.js:247 openingScene:15_realm.js:256 openingLayers:15_realm.js:261 renderRealmMap:15_realm.js:263 domCells:15_realm.js:281 relChips:15_realm.js:288 yearFlow:15_realm.js:295 realmTableHTML:15_realm.js:297 spectating:15_realm.js:340 miniCardHTML:15_realm.js:353 imperiumShares:15_realm.js:365 imperiumTugHTML:15_realm.js:373 timerChipsHTML:15_realm.js:384 phaseCardHTML:15_realm.js:388 empireSummaryHTML:15_realm.js:448 dockCard:15_realm.js:464 dockHTML:15_realm.js:465 envoyQueueHTML:15_realm.js:548 inflPaneHTML:15_realm.js:571 inflCardHTML:15_realm.js:583 declInviteHTML:15_realm.js:603 drawersHTML:15_realm.js:647 diploAutoOpen:15_realm.js:658 turnLogItems:15_realm.js:669 turnLogHTML:15_realm.js:689 realmTimersBrief:15_realm.js:698 yourMoveHTML:15_realm.js:704 declActs:15_realm.js:716 awaySnap:15_realm.js:723 awaySeen:15_realm.js:724 awayHTML:15_realm.js:726 turnDeltaHTML:15_realm.js:742 edictProgress:15_realm.js:750 edictTrackHTML:15_realm.js:763 mcRelHTML:15_realm.js:770 mfOn:15b_mapfirst.js:7 mfSave:15b_mapfirst.js:17 mfSt:15b_mapfirst.js:18 mfTemplate:15b_mapfirst.js:20 mfClassicTemplate:15b_mapfirst.js:26 mfPlace:15b_mapfirst.js:32 mfRibbonPlace:15b_mapfirst.js:39 mfTop:15b_mapfirst.js:43 mfAfter:15b_mapfirst.js:45 settChains:15b_mapfirst.js:75 holdChipHTML:15b_mapfirst.js:79 settChainsHTML:15b_mapfirst.js:82 hudIconsFromData:15b_mapfirst.js:99 domIcon:15b_mapfirst.js:101 mfChromeHome:15b_mapfirst.js:104 mfChrome:15b_mapfirst.js:105 phaseStepIdx:15b_mapfirst.js:111 markPhaseStep:15b_mapfirst.js:119 eraNext:15b_mapfirst.js:122 eraNextTxt:15b_mapfirst.js:126 holdCardHTML:15b_mapfirst.js:130 holdPopShow:15b_mapfirst.js:146 mfZoomAt:15b_mapfirst.js:162 inspPlace:15b_mapfirst.js:189 settEconC:15c_upgrades.js:7 kfmt:15c_upgrades.js:9 wardRootQ:15c_upgrades.js:11 settHoldings:15c_upgrades.js:12 settBadge:15c_upgrades.js:14 lensBarHTML:15c_upgrades.js:21 lensLegendHTML:15c_upgrades.js:22 hexPoly:15c_upgrades.js:25 hexMid:15c_upgrades.js:27 lensApply:15c_upgrades.js:29 mySeat:15c_upgrades.js:45 seenKey:15c_upgrades.js:46 seenGet:15c_upgrades.js:48 seenSet:15c_upgrades.js:49 seenHash:15c_upgrades.js:50 sinceItems:15c_upgrades.js:51 sinceHTML:15c_upgrades.js:56 mapHoverHTML:15c_upgrades.js:65 mfStripTitles:15c_upgrades.js:85 chime:15c_upgrades.js:91 turnAlert:15c_upgrades.js:94 mfCompact:15c_upgrades.js:100 mfDockExtra:15c_upgrades.js:105 mfUpgrades:15c_upgrades.js:127 tallyVoter:16_tally.js:7 standingHit:16_tally.js:9 tallySupportOf:16_tally.js:10 tallyEndorseOf:16_tally.js:11 authPlusOf:16_tally.js:14 authPlusOwn:16_tally.js:15 authPlusEnvoy:16_tally.js:16 resolveOpen:16_tally.js:18 intrigueKinds:16_tally.js:20 intrigueSilenced:16_tally.js:31 whisperPending:16_tally.js:32 intrigueRun:16_tally.js:34 tallyRun:16_tally.js:45 envLabel:16_tally.js:68 tsId:16_tally.js:69 tRow:16_tally.js:70 envSel:16_tally.js:71 amtSel:16_tally.js:72 intrigueHTML:16_tally.js:73 tallyHTML:16_tally.js:109 inTurn:16_tally.js:124 selVal:16_tally.js:125 puppetMax:16_tally.js:129 puppetUses:16_tally.js:130 puppetAdd:16_tally.js:131 courierSources:16_tally.js:141 courierUses:16_tally.js:142 courierUse:16_tally.js:143 tallyTurn:16_tally.js:153 dsOn:17_diplo_step.js:8 dsKey:17_diplo_step.js:9 DS:17_diplo_step.js:10 dsDealsOnly:17_diplo_step.js:12 dsCap:17_diplo_step.js:13 dsWho:17_diplo_step.js:14 dsAgreed:17_diplo_step.js:15 dsUsed:17_diplo_step.js:16 dsPartner:17_diplo_step.js:17 dsDone:17_diplo_step.js:18 dsAllDone:17_diplo_step.js:19 dsTreaties:17_diplo_step.js:21 dsTypes:17_diplo_step.js:29 dsFlag:17_diplo_step.js:32 dsSnap:17_diplo_step.js:34 dsRestore:17_diplo_step.js:37 dsCourt:17_diplo_step.js:41 dsCourtRefund:17_diplo_step.js:44 dsEmb:17_diplo_step.js:47 dsFailable:17_diplo_step.js:48 dsEmbDue:17_diplo_step.js:49 dsFail:17_diplo_step.js:50 applyTreaty:17_diplo_step.js:54 dsEnds:17_diplo_step.js:59 dsWarTargets:17_diplo_step.js:64 dsWar:17_diplo_step.js:66 dsClose:17_diplo_step.js:70 dsLog:17_diplo_step.js:71 dsOpenFrom:17_diplo_step.js:74 dsOffer:17_diplo_step.js:75 dsAccept:17_diplo_step.js:78 dsEnd:17_diplo_step.js:92 dsEmbHTML:17_diplo_step.js:100 diploStepHTML:17_diplo_step.js:106 aiDiploStep:17_diplo_step.js:151 allyPlan:17a_alliance.js:7 allyWhyNot:17a_alliance.js:12 allyJoin:17a_alliance.js:16 allyTidy:17a_alliance.js:22 allyLeave:17a_alliance.js:24 allyRights:17a_alliance.js:30 allyRightsDue:17a_alliance.js:31 allyWar:17a_alliance.js:32 allyRightsHTML:17a_alliance.js:33 allyOffered:17a_alliance.js:38 negBlank:18_negotiate.js:14 negs:18_negotiate.js:15 negDeals:18_negotiate.js:16 negPays:18_negotiate.js:17 negTurnsLeft:18_negotiate.js:20 negSettsOf:18_negotiate.js:22 negArmiesOf:18_negotiate.js:23 negArmyNear:18_negotiate.js:25 negSignOpts:18_negotiate.js:28 negEndOpts:18_negotiate.js:29 negSideProblems:18_negotiate.js:31 negProblems:18_negotiate.js:40 negHasTerms:18_negotiate.js:46 negSideTxt:18_negotiate.js:48 negText:18_negotiate.js:51 negMoveArmy:18_negotiate.js:56 negApply:18_negotiate.js:61 negPayments:18_negotiate.js:77 negAllies:18_negotiate.js:86 negAllyUsed:18_negotiate.js:87 negSiegeKey:18_negotiate.js:88 negSiegeTimer:18_negotiate.js:89 negOffer:18_negotiate.js:90 negOpenFor:18_negotiate.js:92 negAccept:18_negotiate.js:93 negDecline:18_negotiate.js:102 negSidePass:18_negotiate.js:105 negLapse:18_negotiate.js:107 negSackValue:18_negotiate.js:111 aiDealOK:18_negotiate.js:112 siegeLoseP:18_negotiate.js:121 aiBesiegerOffer:18_negotiate.js:126 aiSiegeOffer:18_negotiate.js:128 aiNegTick:18_negotiate.js:133 negSiegeDue:18_negotiate.js:139 negDraft:18_negotiate.js:150 negEditorHTML:18_negotiate.js:151 negSetPath:18_negotiate.js:168 negDockHTML:18_negotiate.js:181 hbWindow:18_negotiate.js:223 isHB:18_negotiate.js:225 hbBid:18_negotiate.js:226 hbBest:18_negotiate.js:227 hbPatron:18_negotiate.js:230 hbSign:18_negotiate.js:231 hbLapse:18_negotiate.js:233 hbBreak:18_negotiate.js:234 aiHBBid:18_negotiate.js:237 startDoms:20_state.js:2 ageRec:20_state.js:5 ageRisingOf:20_state.js:6 startDomsFor:20_state.js:7 startDomTotal:20_state.js:8 curYear:20_state.js:9 rollAgeYear:20_state.js:11 applyAgeStart:20_state.js:14 startSettlements:20_state.js:16 startSig:20_state.js:19 reseedIfPristine:20_state.js:21 newBoard:20_state.js:26 newPlayer:20_state.js:28 normalizeD:20_state.js:48 dedupeIds:20_state.js:75 activeBoard:20_state.js:77 reindex:20_state.js:78 pActive:20_state.js:91 dmgMark:20_state.js:93 dmgSrc:20_state.js:94 dmgSrcOf:20_state.js:95 chainOK:20_state.js:97 ignHas:20_state.js:101 flagState:20_state.js:102 ignBtn:20_state.js:107 ignNote:20_state.js:110 unlockStatus:20_state.js:116 nameHit:20_state.js:127 missTxt:20_state.js:128 recomputePC:20_state.js:130 buildTimerMod:20_state.js:135 timerMod:20_state.js:136 withBuildMod:20_state.js:143 pursuitBaseTime:20_state.js:144 infraBaseTime:20_state.js:145 repairTime:20_state.js:147 razeRepair:20_state.js:149 razeTime:20_state.js:150 razeMark:20_state.js:151 pursuitBuildTime:20_state.js:152 infraBuildTime:20_state.js:153 buildNote:20_state.js:154 settBaseTime:20_state.js:155 settBuildTime:20_state.js:156 itm:20_state.js:157 infraOn:20_state.js:158 checkinAct:20_state.js:160 gameStarted:20_state.js:161 glogTurn:20_state.js:165 glogSea:20_state.js:166 glogPush:20_state.js:167 glogSync:20_state.js:171 insolvent:20_state.js:174 insolvencyCheck:20_state.js:175 tGold:20_state.js:178 boardOwnerName:20_state.js:183 empTimers:20_state.js:187 empEconomy:20_state.js:188 empEdicts:20_state.js:193 empPO:20_state.js:194 immuneStrainIn:20_state.js:211 siegeStrains:20_state.js:215 endMax:20_state.js:217 capEnd:20_state.js:218 effStrained:20_state.js:219 empArmies:20_state.js:220 endRow:20_state.js:227 boardEndTurn:20_state.js:230 stepRealmTimer:20_state.js:234 siegePays:20_state.js:239 siegeIncome:20_state.js:241 siegeFatigue:20_state.js:245 siegeRouts:20_state.js:252 tickRealm:20_state.js:269 expireBlocks:20_state.js:273 expireBlocksTimed:20_state.js:274 restArmies:20_state.js:278 unstrainLifted:20_state.js:280 empirePhase:20_state.js:281 tickTimers:20_state.js:322 facTypeBonus:20_state.js:331 pursuitUpkeep:20_state.js:334 withBoard:20_state.js:337 pcOf:20_state.js:340 setOnline:20_state.js:357 clone:20_state.js:367 jeq:20_state.js:368 isObj:20_state.js:369 merge3:20_state.js:371 idList:20_state.js:386 mergeIdList:20_state.js:387 stMerge:20_state.js:399 splitD:20_state.js:401 joinD:20_state.js:407 save:20_state.js:433 saveIfDirty:20_state.js:442 editing:20_state.js:477 cvar:20_state.js:497 fmt:20_state.js:498 cap:20_state.js:499 settUnbuilt:20_state.js:503 unbuiltMeta:20_state.js:504 settMeta:20_state.js:505 capWards:20_state.js:507 hamletOn:20_state.js:508 pinSettCell:20_state.js:509 settExpand:20_state.js:510 settFinish:20_state.js:511 settTier:20_state.js:514 occupants:20_state.js:515 hamletOK:20_state.js:516 hamletRoot:20_state.js:519 hamletFits:20_state.js:522 effList:20_state.js:531 effLabel:20_state.js:536 exemptionsOf:20_state.js:537 wardExemptions:20_state.js:546 isFreeRider:20_state.js:547 wardCapOf:20_state.js:549 wardUse:20_state.js:550 needsChain:20_state.js:560 canPlace:20_state.js:563 hamletRepeat:20_state.js:584 setupHamletOK:20_state.js:587 setupHamletOpts:20_state.js:588 setupRawOK:20_state.js:591 setupHoldFlags:20_state.js:592 capitalSett:20_state.js:606 setCapital:20_state.js:607 isCityPlus:20_state.js:609 dbActive:20_state.js:610 standingKey:20_state.js:616 armStanding:20_state.js:617 armStartStandings:20_state.js:622 capBonus:20_state.js:627 eraCapBase:20_state.js:628 eraCap:20_state.js:629 settCount:20_state.js:631 capSrc:20_state.js:632 cityCount:20_state.js:633 eraAllows:20_state.js:635 metroWhy:20_state.js:644 rslug:20_state.js:650 dsOverList:20_state.js:653 dsOverFlags:20_state.js:660 dsAudit:20_state.js:666 dsAuditStale:20_state.js:670 boardFlags:20_state.js:671 onBoard:20_state.js:710 scopeOf:20_state.js:712 realmHolder:20_state.js:713 wonderRacing:20_state.js:715 wonderBuilding:20_state.js:717 wonderStart:20_state.js:718 wonderTaken:20_state.js:723 wonderRace:20_state.js:726 scopeBlock:20_state.js:736 nextTier:20_state.js:741 autoFill:20_state.js:743 buildFilters:30_empire.js:8 monChip:30_empire.js:10 catSave:30_empire.js:17 catMode:30_empire.js:19 catAvail:30_empire.js:20 catSeg:30_empire.js:21 catCulKeep:30_empire.js:22 catGroups:30_empire.js:39 catRows:30_empire.js:41 pAvail:30_empire.js:45 legalCtx:30_empire.js:49 rawRes:30_empire.js:51 rawInSett:30_empire.js:52 rawOK:30_empire.js:56 pLegal:30_empire.js:57 pReqMiss:30_empire.js:63 autoHamlet:30_empire.js:66 autoOK:30_empire.js:67 effSpot:30_empire.js:69 facRide:30_empire.js:76 smartSid:30_empire.js:77 iAvail:30_empire.js:84 catUpkeep:30_empire.js:85 seg:30_empire.js:86 renderList:30_empire.js:88 wardPick:30_empire.js:143 wpRender:30_empire.js:145 wpPlace:30_empire.js:168 settLbl:30_empire.js:173 reqRow:30_empire.js:175 pursuitRow:30_empire.js:177 sub:30_empire.js:188 tip:30_empire.js:190 itemRow:30_empire.js:191 flash:30_empire.js:201 addInfraByName:30_empire.js:203 placeHolding:30_empire.js:210 addItem:30_empire.js:231 removeInstance:30_empire.js:242 addPursuitByName:30_empire.js:243 moveInstance:30_empire.js:244 infraReqToks:30_empire.js:260 infraTokStatus:30_empire.js:266 infraReqStatus:30_empire.js:280 infraValid:30_empire.js:285 infraActive:30_empire.js:292 infraReqLinesHTML:30_empire.js:293 masteryInfraToks:30_empire.js:297 masteryInfraHTML:30_empire.js:298 annotReqTok:30_empire.js:305 optionMet:30_empire.js:310 reqStatus:30_empire.js:318 instStatus:30_empire.js:325 chainLine:30_empire.js:332 simpleReq:30_empire.js:341 simpleReqHTML:30_empire.js:353 computeEarned:30_empire.js:361 atomEl:30_empire.js:379 FX_CHIP_TEST:30_empire.js:392 fxParts:30_empire.js:393 effectView:30_empire.js:395 atomsBlock:30_empire.js:406 render:30_empire.js:419 renderTopBar:30_empire.js:480 toggleEmpty:30_empire.js:532 sfxNorm:30_empire.js:541 sfxLabel:30_empire.js:542 settFx:30_empire.js:552 settFxPanel:30_empire.js:575 renderPursuitBoard:30_empire.js:582 wardPiles:30_empire.js:694 wardGrid:30_empire.js:706 unitFor:30_empire.js:733 tryMove:30_empire.js:738 scrollHost:30_empire.js:772 dropTargetAt:30_empire.js:773 clearDropHL:30_empire.js:781 armDrag:30_empire.js:782 beginDrag:30_empire.js:799 dragMove:30_empire.js:813 dragEnd:30_empire.js:825 herPicker:30_empire.js:834 factionFree:30_empire.js:848 herOn:30_empire.js:852 setFaction:30_empire.js:853 facGearFlags:30_empire.js:862 armyTokHolder:30_empire.js:869 armyTokNamed:30_empire.js:870 factionFlags:30_empire.js:871 cultureFactions:30_empire.js:889 facOffered:30_empire.js:897 facPicker:30_empire.js:899 culSelectHTML:30_empire.js:917 domStripe:30_empire.js:923 cultureOf:30_empire.js:925 holdDom:30_empire.js:926 cultureSet:30_empire.js:930 cultureKeep:30_empire.js:935 cultureInfra:30_empire.js:938 derivedCulture:30_empire.js:943 nameCulture:30_empire.js:945 usedSettNames:30_empire.js:947 genPlaceName:30_empire.js:948 nameSett:30_empire.js:954 nameAllSetts:30_empire.js:956 renderFaction:30_empire.js:957 dukeCtl:30_empire.js:967 timerCtl:30_empire.js:968 placementSelect:30_empire.js:974 contribAcc:30_empire.js:989 contribChips:30_empire.js:992 accChips:30_empire.js:993 pursuitDetail:30_empire.js:1001 quickChip:30_empire.js:1025 buildsIntoRow:30_empire.js:1029 nextLinksHTML:30_empire.js:1031 pursuitTable:30_empire.js:1039 pursuitCard:30_empire.js:1066 renderInfraSection:30_empire.js:1158 infraStacks:30_empire.js:1212 infraSummaryEl:30_empire.js:1221 armyUnlocks:30_empire.js:1233 unlockedShieldTiers:30_empire.js:1269 tierOK:30_empire.js:1273 tokText:30_empire.js:1275 gloss:30_empire.js:1276 glossLookup:30_empire.js:1285 openModal:30_empire.js:1295 closeModal:30_empire.js:1299 dispTags:30_empire.js:1301 kwChipHTML:30_empire.js:1304 esc:30_empire.js:1305 inspectKeyword:30_empire.js:1306 inspectItem:30_empire.js:1328 itemBodyHtml:30_empire.js:1337 optionList:30_empire.js:1355 secondaryOptions:30_empire.js:1372 secondaryValue:30_empire.js:1381 setSecondary:30_empire.js:1382 secondaryField:30_empire.js:1383 loadoutFields:30_empire.js:1392 canDualWield:30_empire.js:1413 weaponForbids:30_empire.js:1415 fixWeaponNotes:30_empire.js:1417 renderArmy:30_empire.js:1420 armyCard:30_empire.js:1453 reqMet:30_empire.js:1548 lanceOnlyOK:30_empire.js:1552 weaponUnlockMet:30_empire.js:1553 moraleBase:30_empire.js:1555 importRules:30_empire.js:1558 armyKitToks:30_empire.js:1565 armyImportSupply:30_empire.js:1573 eraArmyCost:30_empire.js:1578 armyUpkeep:30_empire.js:1579 armySupplyGross:30_empire.js:1581 musterSupply:30_empire.js:1586 raiseCost:30_empire.js:1588 retinueSwapCharge:30_empire.js:1589 moraleCap:30_empire.js:1593 moraleStanding:30_empire.js:1596 moralePO:30_empire.js:1599 effMorale:30_empire.js:1601 isRouted:30_empire.js:1602 armyVals:30_empire.js:1605 armyStats:30_empire.js:1613 noUpkeepTiers:30_empire.js:1647 holdsActive:30_empire.js:1649 playersWithout:30_empire.js:1651 winterHoldUp:30_empire.js:1655 settUp:30_empire.js:1657 infraMult:30_empire.js:1660 infraPer:30_empire.js:1661 winterInfraUp:30_empire.js:1662 winterSupply:30_empire.js:1663 calcMetrics:30_empire.js:1664 computeTotals:30_empire.js:1745 poTaxMod:30_empire.js:1776 poUpkeepMod:30_empire.js:1782 taxPlus:30_empire.js:1785 winterTax:30_empire.js:1786 occupyTaxOnly:30_empire.js:1794 settInside:30_empire.js:1795 settTax:30_empire.js:1796 tradeIncome:30_empire.js:1799 tradeOwn:30_empire.js:1800 tradeRaw:30_empire.js:1811 goldBreak:30_empire.js:1827 treasLive:30_empire.js:1849 fmtK:30_empire.js:1851 renderGlog:30_empire.js:1853 goldBreakHTML:30_empire.js:1860 goldBreakTxt:30_empire.js:1864 seasonNet:30_empire.js:1865 declineEra:30_empire.js:1874 syncCollapse:30_empire.js:1875 declineTurn:30_empire.js:1877 declineRow:30_empire.js:1878 declineArmies:30_empire.js:1879 declineSupplyGold:30_empire.js:1881 declineGold:30_empire.js:1883 seasonEcon:30_empire.js:1886 seasonBase:30_empire.js:1890 yearBase:30_empire.js:1893 seasonStart:30_empire.js:1895 seaFx:30_empire.js:1898 husbandryGoldFor:30_empire.js:1902 SEASON_DBL_TIER:30_empire.js:1909 tierGoldFor:30_empire.js:1911 seasonDblGold:30_empire.js:1918 SEASON_DBL_TYPE:30_empire.js:1919 boardMetrics:30_empire.js:1920 poCurKey:30_empire.js:1928 poBandName:30_empire.js:1929 poActiveKeys:30_empire.js:1931 poBandImmune:30_empire.js:1935 poActiveEffects:30_empire.js:1936 poImmune:30_empire.js:1943 poDoubled:30_empire.js:1944 renderPO:30_empire.js:1946 planSave:35_plan.js:7 planKey:35_plan.js:8 planOf:35_plan.js:9 planSet:35_plan.js:10 planToggle:35_plan.js:11 planMove:35_plan.js:12 rawWhere:35_plan.js:14 planHStep:35_plan.js:17 planIStep:35_plan.js:29 planHPath:35_plan.js:39 planIPath:35_plan.js:48 planCtx:35_plan.js:49 planGoal:35_plan.js:51 planGoals:35_plan.js:72 planSteps:35_plan.js:74 planSort:35_plan.js:75 planAdd:35_plan.js:78 planPanel:35_plan.js:81 planPickHTML:35_plan.js:109 planMarks:35_plan.js:110 planCls:35_plan.js:111 curSeason:40_realm_data.js:4 stepSeason:40_realm_data.js:5 nextSeason:40_realm_data.js:6 seaLook:40_realm_data.js:9 seaLine:40_realm_data.js:11 playerOfBoard:40_realm_data.js:14 igVal:40_realm_data.js:15 eraIdx:40_realm_data.js:16 playerAtWar:40_realm_data.js:17 influenceRowsBase:40_realm_data.js:18 influenceRows:40_realm_data.js:53 influenceTotal:40_realm_data.js:58 poModRows:40_realm_data.js:61 totTipSimple:40_realm_data.js:101 totTip:40_realm_data.js:104 epSources:40_realm_data.js:115 topSuz:40_realm_data.js:128 royalMarriage:40_realm_data.js:131 sameAlliance:40_realm_data.js:136 poFloor:40_realm_data.js:139 applyPOFloor:40_realm_data.js:140 epRows:40_realm_data.js:141 poModTotal:40_realm_data.js:157 dpButtons:40_realm_data.js:158 dpNextHTML:40_realm_data.js:162 renderDP:40_realm_data.js:166 dpSpend:40_realm_data.js:169 renderMiniStand:40_realm_data.js:176 renderInfluence:40_realm_data.js:190 renderPOMods:40_realm_data.js:194 siegeState:40_realm_data.js:206 siegeCalc:40_realm_data.js:207 siegeHTML:40_realm_data.js:225 realmTimers:40_realm_data.js:240 timerAddHTML:40_realm_data.js:241 boardTimerRows:40_realm_data.js:245 siegeResolveHTML:40_realm_data.js:251 activeTimersHTML:40_realm_data.js:263 seasonsHTML:40_realm_data.js:269 costsHTML:40_realm_data.js:272 wireDashExtras:40_realm_data.js:275 renderDash:40_realm_data.js:307 domBand:40_realm_data.js:310 mods:40_realm_data.js:313 diplo:40_realm_data.js:318 pk:40_realm_data.js:319 isVassal:40_realm_data.js:321 vassalsOf:40_realm_data.js:322 effPair:40_realm_data.js:323 pairOf:40_realm_data.js:326 pname:40_realm_data.js:327 allianceLabel:40_realm_data.js:328 pboard:40_realm_data.js:329 hasRoad:40_realm_data.js:331 tradeBorders:40_realm_data.js:336 tradeRoutes:40_realm_data.js:340 tradeOpen:40_realm_data.js:345 tradePartners:40_realm_data.js:346 tradeVia:40_realm_data.js:347 tradeLinkNo:40_realm_data.js:348 tradeNo:40_realm_data.js:349 eraRank:40_realm_data.js:351 allianceEra:40_realm_data.js:352 allianceMax:40_realm_data.js:356 allianceMembers:40_realm_data.js:357 allianceRoom:40_realm_data.js:359 allianceOK:40_realm_data.js:361 pairFlags:40_realm_data.js:362 dStatus:40_realm_data.js:370 diploHTML:40_realm_data.js:374 swWhyNot:40_realm_data.js:436 wireDiplo:40_realm_data.js:438 ripThr:50_battle.js:7 pzThr:50_battle.js:8 dpThr:50_battle.js:9 trigTxt:50_battle.js:12 newSide:50_battle.js:16 battle:50_battle.js:17 bq:50_battle.js:19 bqSideKey:50_battle.js:22 bqAdd:50_battle.js:23 bqSideName:50_battle.js:25 bqLoad:50_battle.js:28 sideHex:50_battle.js:32 bqStart:50_battle.js:36 hardcore:50_battle.js:41 banLO:50_battle.js:42 banEquip:50_battle.js:43 banWild:50_battle.js:44 banOpt:50_battle.js:46 banArmyAt:50_battle.js:47 banditArmy:50_battle.js:48 spoilsMul:50_battle.js:55 spoilsVs:50_battle.js:56 campStartGold:50_battle.js:59 banditEra:50_battle.js:60 armBandits:50_battle.js:61 sideArmy:50_battle.js:68 blog:50_battle.js:73 d10:50_battle.js:74 seizeForced:50_battle.js:75 facCombat:50_battle.js:78 apMod:50_battle.js:93 sideUnlocks:50_battle.js:97 sideUnlocks0:50_battle.js:99 sideDomains:50_battle.js:105 standingFxOf:50_battle.js:106 hasArmyTok:50_battle.js:111 g2h:50_battle.js:113 g2hPair:50_battle.js:115 r2n:50_battle.js:117 eqWName:50_battle.js:118 eqOptions:50_battle.js:119 eqCode:50_battle.js:133 eqNow:50_battle.js:136 dualOn:50_battle.js:140 eqWeapon:50_battle.js:141 tacAllowedW:50_battle.js:153 tacAllowedW0:50_battle.js:159 tacAllowedT:50_battle.js:165 tacAllowed:50_battle.js:168 fbFirstOK:50_battle.js:173 tacTooEarly:50_battle.js:174 hillNoFB:50_battle.js:176 tacOK:50_battle.js:177 tacWhyNot:50_battle.js:178 randomTacticPool:50_battle.js:179 rngShield:50_battle.js:183 sideCalc:50_battle.js:185 pickKey:50_battle.js:392 picksBlank:50_battle.js:393 viewerSide:50_battle.js:394 banditRollTactic:50_battle.js:419 sideSwaps:50_battle.js:423 mdLite:50_battle.js:438 fmtModLong:50_battle.js:440 fmtMod:50_battle.js:443 dieRow:50_battle.js:448 rollNeed:50_battle.js:450 rollHTML:50_battle.js:451 battleSprites:50_battle.js:459 dsTip:50_battle.js:468 datasheetHTML:50_battle.js:469 tacticPickHTML:50_battle.js:601 whatIf:50_battle.js:635 recFx:50_battle.js:639 woundChance:50_battle.js:642 tacPair:50_battle.js:649 cellMotifs:50_battle.js:658 tacCells:50_battle.js:664 tacCardBody:50_battle.js:665 tacDetailHTML:50_battle.js:680 rollGuideHTML:50_battle.js:693 narrPl:50_battle.js:726 narrDisp:50_battle.js:727 narrate:50_battle.js:728 rollMeta:50_battle.js:734 chronicleHTML:50_battle.js:747 sideHTML:50_battle.js:750 fatigueImmune:50_battle.js:772 fatiguesNow:50_battle.js:774 endLoss:50_battle.js:777 sideNm:50_battle.js:778 sideFear:50_battle.js:785 bFlow:50_battle.js:787 instantPanic:50_battle.js:835 actionsHTML:50_battle.js:837 battleOwed:50_battle.js:868 battleOutcome:50_battle.js:874 resultHTML:50_battle.js:881 sideTile:50_battle.js:895 onHill:50_battle.js:898 onGrass:50_battle.js:899 seizeDefault:50_battle.js:901 seizeAuto:50_battle.js:903 seizeHTML:50_battle.js:904 bCmdHTML:50_battle.js:911 tacEdge:50_battle.js:919 tacticExplainHTML:50_battle.js:925 battleRulesHTML:50_battle.js:939 renderBattle:50_battle.js:944 battleGlanceHTML:50_battle.js:989 incoming:50_battle.js:1030 glPush:50_battle.js:1035 roll:50_battle.js:1036 rollCore:50_battle.js:1042 autoApplyCas:50_battle.js:1127 cleaveN:50_battle.js:1130 addCleave:50_battle.js:1131 ripN:50_battle.js:1132 addRip:50_battle.js:1133 setPendCas:50_battle.js:1135 pendCas:50_battle.js:1136 ripCasN:50_battle.js:1138 applyCasNow:50_battle.js:1139 applyCas:50_battle.js:1141 rollBreak:50_battle.js:1143 brkPending:50_battle.js:1147 rollBreakBtn:50_battle.js:1148 panicOwed:50_battle.js:1151 endSkirmish:50_battle.js:1154 endBattle:50_battle.js:1176 wireBattle:50_battle.js:1261 rnName:50_battle.js:1325 edictTimerLen:50_battle.js:1327 edictChoices:50_battle.js:1329 edictHeldNow:50_battle.js:1338 edictScored:50_battle.js:1342 edictCount:50_battle.js:1343 warLosses:50_battle.js:1348 siegeLost:50_battle.js:1349 warWeary:50_battle.js:1351 renownLost:50_battle.js:1352 renownNote:50_battle.js:1354 edictScoredTotal:50_battle.js:1355 edictTotal:50_battle.js:1356 sideScores:50_battle.js:1360 edictOwners:50_battle.js:1365 bumpRenown:50_battle.js:1366 edictRenown:50_battle.js:1368 edictCond:50_battle.js:1375 isLandHex:50_battle.js:1385 realmLand:50_battle.js:1386 sideOf:50_battle.js:1387 sideUncontested:50_battle.js:1388 uncontestedCount:50_battle.js:1392 foundedCities:50_battle.js:1395 edictHeld:50_battle.js:1396 edictBuyable:50_battle.js:1404 edictBuy:50_battle.js:1405 edictPend:50_battle.js:1406 edictIsPending:50_battle.js:1407 edictDone:50_battle.js:1409 edictPer:50_battle.js:1411 edictClosed:50_battle.js:1413 edictSpent:50_battle.js:1416 edictTick:50_battle.js:1418 srcKind:50_battle.js:1431 duressCounts:50_battle.js:1432 duressMark:50_battle.js:1433 duressStart:50_battle.js:1438 duressTick:50_battle.js:1441 duressShow:50_battle.js:1448 poModBy:50_battle.js:1452 edictTaken:50_battle.js:1459 edictWatch:50_battle.js:1460 checkEdicts:50_battle.js:1466 edictNewsText:50_battle.js:1479 edictBoardHTML:50_battle.js:1480 wireEdicts:50_battle.js:1510 currentEra:50_battle.js:1524 pMark:50_battle.js:1532 domTrackHTML:50_battle.js:1534 standingEffectsHTML:50_battle.js:1543 renderRenown:50_battle.js:1556 bfLine:52_battlefield.js:14 bfForm:52_battlefield.js:17 bfXY:52_battlefield.js:25 bfPlace:52_battlefield.js:28 bfTerrain:52_battlefield.js:39 bfSideInfo:52_battlefield.js:46 bfFigure:52_battlefield.js:58 bfGround:52_battlefield.js:63 bfCamp:52_battlefield.js:68 bfBuild:52_battlefield.js:72 bfState:52_battlefield.js:86 bfQ:52_battlefield.js:91 bfQRun:52_battlefield.js:94 bfLeave:52_battlefield.js:98 bfMount:52_battlefield.js:104 bfRefresh:52_battlefield.js:112 bfFrontAdv:52_battlefield.js:118 bfAdvance:52_battlefield.js:119 bfLayout:52_battlefield.js:122 bfLaySig:52_battlefield.js:139 bfUpdate:52_battlefield.js:140 bfGear:52_battlefield.js:158 bfFeedPaint:52_battlefield.js:165 bfToast:52_battlefield.js:169 bfDefLine:52_battlefield.js:175 bfReportFloats:52_battlefield.js:181 bfSeen:52_battlefield.js:187 bfFx:52_battlefield.js:189 W_heal:52_battlefield.js:191 bfShards:52_battlefield.js:197 bfAnim:52_battlefield.js:204 bfFloat:52_battlefield.js:206 bfPick:52_battlefield.js:212 bfEffects:52_battlefield.js:222 bfShotTime:52_battlefield.js:273 bfShot:52_battlefield.js:274 sgOn:52_simple_gear.js:6 sgKitOf:52_simple_gear.js:7 sgKeys:52_simple_gear.js:19 sgOptions:52_simple_gear.js:24 sgWorth:52_simple_gear.js:35 sgPick:52_simple_gear.js:37 sgItems:52_simple_gear.js:39 sgSet:52_simple_gear.js:44 sgFields:52_simple_gear.js:46 sgSync:52_simple_gear.js:53 sgSyncAll:52_simple_gear.js:60 sgAiKit:52_simple_gear.js:62 autoHome:53_autobattle.js:9 autoOn:53_autobattle.js:12 autoSet:53_autobattle.js:13 autoKick:53_autobattle.js:14 autoBusy:53_autobattle.js:15 autoStep:53_autobattle.js:16 aiOn:55_ai.js:6 aiProfile:55_ai.js:7 aiHumanDriver:55_ai.js:10 aiDriver:55_ai.js:11 aiNote:55_ai.js:14 aiNoteHidden:55_ai.js:15 aiNoteShown:55_ai.js:16 aiWarReserve:55_ai.js:28 aiCashMargin:55_ai.js:33 aiCashOutlook:55_ai.js:34 aiMem:55_ai.js:39 aiRel:55_ai.js:40 aiRelAdd:55_ai.js:41 aiLearn:55_ai.js:43 aiStandSteps:55_ai.js:55 aiPathCfg:55_ai.js:71 aiSeatKnobs:55_ai.js:72 aiLean:55_ai.js:74 aiDPCost:55_ai.js:78 aiPlan:55_ai.js:83 aiTroopRank:55_ai.js:93 aiWantArmies:55_ai.js:95 aiWarFirst:55_ai.js:98 aiTroopChainBias:55_ai.js:100 aiGearChain:55_ai.js:101 aiChainsN:55_ai.js:111 aiGearFirstOk:55_ai.js:116 aiExtraChains:55_ai.js:118 aiChainNow:55_ai.js:120 aiChainStand:55_ai.js:123 aiFreeWards:55_ai.js:126 aiReserved:55_ai.js:129 aiNextMonument:55_ai.js:131 aiDoubtMatch:55_ai.js:135 aiStandGoals:55_ai.js:143 aiPickDomain:55_ai.js:155 aiSpendDP:55_ai.js:161 aiCouncilPick:55_ai.js:164 aiEraAllows:55_ai.js:176 aiFoe:55_ai.js:178 aiFriend:55_ai.js:180 aiHoldNet:55_ai.js:185 aiHoldPO:55_ai.js:190 aiDoubtCovered:55_ai.js:192 aiHoldValue:55_ai.js:193 aiBuildEcon:55_ai.js:195 aiMonOff:55_ai.js:196 aiFaithFloor:55_ai.js:198 aiBuildPick:55_ai.js:199 aiImprovePick:55_ai.js:204 aiTreatyType:55_ai.js:209 aiWarEdge:55_ai.js:221 aiTributeAsk:55_ai.js:228 aiTributeYield:55_ai.js:229 aiTributeResolve:55_ai.js:230 aiNegPrice:55_ai.js:237 aiNegOffer:55_ai.js:240 aiNegAccept:55_ai.js:243 aiWarGoing:55_ai.js:246 aiTreatyAccept:55_ai.js:248 aiApplyTreaty:55_ai.js:258 aiOffensive:55_ai.js:265 aiImportY:55_ai.js:267 ngBest:55_ai.js:274 ngU:55_ai.js:280 ngGain:55_ai.js:283 aiKit:55_ai.js:291 aiRetStrength:55_ai.js:309 aiGearRank:55_ai.js:311 aiOutfit:55_ai.js:318 aiMoveTargets:55_ai.js:354 aiMovable:55_ai.js:360 aiSiegeWin:55_ai.js:371 aiWarFit:55_ai.js:373 aiSpine:55_ai.js:396 aiKitOf:55_ai.js:401 aiProofOf:55_ai.js:404 aiHitRate:55_ai.js:405 aiFightValue:55_ai.js:411 aiWinChance:55_ai.js:417 aiHuntOk:55_ai.js:422 aiBeats:55_ai.js:424 aiInstUsed:55_ai.js:427 aiPicked:55_ai.js:429 aiNeedsWard:55_ai.js:431 aiMoveAct:55_ai.js:436 aiActCost:55_ai.js:437 aiBanditRef:55_ai.js:439 aiGearNeed:55_ai.js:442 aiHomeThreats:55_ai.js:445 aiCanGo:55_ai.js:454 aiDefKeep:55_ai.js:456 aiMoveTo:55_ai.js:460 aiDangerCamps:55_ai.js:468 aiShelter:55_ai.js:474 aiDefend:55_ai.js:484 aiDisband:55_ai.js:506 aiRetire:55_ai.js:510 aiEngageSize:55_ai.js:518 aiMove:55_ai.js:520 aiFollowMove:55_ai.js:573 aiFollowPending:55_ai.js:580 aiSallies:55_ai.js:585 aiFallbackMuster:55_ai.js:595 aiPrioW:55_ai.js:601 aiScore:55_ai.js:602 aiSurvival:55_ai.js:605 aiAuthPlus:55_ai.js:613 aiPassChance:55_ai.js:614 aiArch:55_ai.js:622 aiStyle:55_ai.js:626 aiGearGain:55_ai.js:628 aiHoldTags:55_ai.js:635 aiActTags:55_ai.js:649 aiFaithNeed:55_ai.js:666 aiBanditThreat:55_ai.js:675 aiBanditNear:55_ai.js:682 aiTend:55_ai.js:689 aiStable:55_ai.js:699 aiWarThreat:55_ai.js:701 aiCunningTarget:55_ai.js:704 aiSit:55_ai.js:709 aiPillageWorth:55_ai.js:724 aiCandidates:55_ai.js:727 aiWinterAdd:55_ai.js:885 aiIntents:55_ai.js:890 aiDeclare:55_ai.js:900 aiPlanFor:55_ai.js:906 aiPerform:55_ai.js:908 aiVoteWant:55_ai.js:943 aiVoteOk:55_ai.js:957 aiTallyReserve:55_ai.js:963 aiVoteAll:55_ai.js:969 aiTacticEval:55_ai.js:982 aiTacticU:55_ai.js:988 aiFallBackAt:55_ai.js:995 aiTacticStance:55_ai.js:996 aiPickTactic:55_ai.js:1009 aiBattleTick:55_ai.js:1021 bqSideAI:55_ai.js:1030 bqAiOnly:55_ai.js:1031 aiAutoBattle:55_ai.js:1032 aiSlotTurn:55_ai.js:1079 aiEdgeDist:55_ai.js:1092 aiClearOutlaw:55_ai.js:1095 aiDeploy:55_ai.js:1099 aiSetupValue:55_ai.js:1114 aiSetupHoldings:55_ai.js:1115 aiSetupTick:55_ai.js:1121 aiSettleWant:55_ai.js:1141 aiSettleOK:55_ai.js:1144 aiSettleNow:55_ai.js:1149 aiHasSettleSite:55_ai.js:1153 aiPlaceSetts:55_ai.js:1155 aiStartReinforce:55_ai.js:1172 aiTick:55_ai.js:1177 aiAfterRender:55_ai.js:1210 aiHardFit:56_ai_hard.js:39 aiHardCfg:56_ai_hard.js:41 aiHard:56_ai_hard.js:42 aiHardPlay:56_ai_hard.js:44 aiHardDPLeft:56_ai_hard.js:48 aiHardNeeds:56_ai_hard.js:52 aiHardGapTo:56_ai_hard.js:58 aiHardGoals:56_ai_hard.js:65 aiHardEst:56_ai_hard.js:72 aiHardRival:56_ai_hard.js:75 aiHardRace:56_ai_hard.js:76 aiHardSovRival:56_ai_hard.js:80 aiHardStratEval:56_ai_hard.js:81 aiHardStrat:56_ai_hard.js:115 aiHardPlan:56_ai_hard.js:122 aiHardPickDomain:56_ai_hard.js:128 aiHardReserve:56_ai_hard.js:139 aiHardYearGold:56_ai_hard.js:143 aiHardWorth:56_ai_hard.js:161 aiHardDefCut:56_ai_hard.js:185 aiHardRivalDoubt:56_ai_hard.js:193 capitalOfP:56_ai_hard.js:264 aiSiegeChoice:56_ai_hard.js:268 escOn:57_escalation.js:8 escO:57_escalation.js:9 escAiKey:57_escalation.js:10 escAiCfg:57_escalation.js:11 escIsAi:57_escalation.js:12 escAiP:57_escalation.js:13 escMe:57_escalation.js:14 escFoe:57_escalation.js:15 escPB:57_escalation.js:16 escDriver:57_escalation.js:17 escStartLoad:57_escalation.js:21 escArmy:57_escalation.js:22 escRefit:57_escalation.js:26 escInit:57_escalation.js:31 escReset:57_escalation.js:39 escTrackN:57_escalation.js:42 escBoonKeys:57_escalation.js:43 escBoonLabel:57_escalation.js:44 escBoon:57_escalation.js:45 escTrackMove:57_escalation.js:46 escHoldN:57_escalation.js:50 escRoundStart:57_escalation.js:51 escLog:57_escalation.js:55 escOwn:57_escalation.js:58 escHoldWhy:57_escalation.js:59 escHoldOK:57_escalation.js:65 escNeeds:57_escalation.js:67 escKids:57_escalation.js:68 escLeads:57_escalation.js:69 escNoFx:57_escalation.js:73 escFxHTML:57_escalation.js:74 escKidsHTML:57_escalation.js:75 escPlace:57_escalation.js:78 escAdvance:57_escalation.js:80 escRoundReset:57_escalation.js:82 escU:57_escalation.js:86 escGear:57_escalation.js:87 escFixLoad:57_escalation.js:98 escSeizer:57_escalation.js:110 escTerrain:57_escalation.js:118 escReveal:57_escalation.js:120 escAfterBattle:57_escalation.js:128 escStep:57_escalation.js:144 escPool:57_escalation.js:154 escRow:57_escalation.js:161 escBucket:57_escalation.js:162 escNeedDoms:57_escalation.js:164 escAiMem:57_escalation.js:168 escAiNote:57_escalation.js:169 escAiInitTarget:57_escalation.js:170 escSandbox:57_escalation.js:179 escThrough:57_escalation.js:188 escPay:57_escalation.js:190 escGame:57_escalation.js:198 escSolve:57_escalation.js:206 escMatch:57_escalation.js:213 escShownLoad:57_escalation.js:217 escArch:57_escalation.js:218 escRowState:57_escalation.js:224 escAiRetarget:57_escalation.js:225 escAiOrder:57_escalation.js:236 escAiAdvance:57_escalation.js:250 escAiTerrain:57_escalation.js:266 escRank:57_escalation.js:273 escBest:57_escalation.js:275 escAiLoad:57_escalation.js:276 escAiSide:57_escalation.js:297 escAiTactic:57_escalation.js:298 escAiBattle:57_escalation.js:310 escAiTick:57_escalation.js:323 escAfterRender:57_escalation.js:329 escW2Txt:57_escalation.js:334 escLoadTxt:57_escalation.js:335 escTok:57_escalation.js:336 escSideHTML:57_escalation.js:338 escAdvHTML:57_escalation.js:351 escLoadHTML:57_escalation.js:370 escTrackHTML:57_escalation.js:392 escBoonHTML:57_escalation.js:399 escPaneHTML:57_escalation.js:408 escWire:57_escalation.js:428 escSeizeHTML:57_escalation.js:446 escReferenceHTML:57_escalation.js:449 escHoldRefHTML:57_escalation.js:452 escArmoryHTML:57_escalation.js:460 escRoute:57_escalation.js:468 aiTemperCfg:58_ai_temper.js:14 aiTemper:58_ai_temper.js:19 aiCunSide:58_ai_temper.js:35 aiLeader:58_ai_temper.js:40 aiHarm:58_ai_temper.js:42 aiAffinity:58_ai_temper.js:49 aiTargetWhy:58_ai_temper.js:63 aiCapitalOdds:58_ai_temper.js:86 aiEarlyWar:58_ai_temper.js:135 aiWarFoe:58_ai_temper.js:136 aiWarReady:58_ai_temper.js:138 aiTroopChain:58_ai_temper.js:175 aiMeansWar:58_ai_temper.js:249 aiMyCamps:59_ai_camps.js:8 aiSoftenTargets:59_ai_camps.js:44 aiSoften:59_ai_camps.js:48 aiWMCfg:59a_ai_warmachine.js:19 aiWM:59a_ai_warmachine.js:25 aiAllyWelcome:59b_ai_alliance.js:5 aiPunish:59b_ai_alliance.js:25 aiAllyLeft:59b_ai_alliance.js:30 aiAllyLeaves:59b_ai_alliance.js:35 aiDomCfg:59c_ai_domains.js:17 aiDomMainSteps:59c_ai_domains.js:19 aiDomTroopSteps:59c_ai_domains.js:20 aiRaceCfg:59d_ai_race.js:20 aiRivalETA:59d_ai_race.js:23 aiRace:59d_ai_race.js:27 aiDPLeft:59d_ai_race.js:85 aiCmpDomains:59d_ai_race.js:89 aiCmpPick:59d_ai_race.js:92 aiFxCfg:59e_ai_extras.js:22 aiFxFit:59e_ai_extras.js:26 aiFxValue:59e_ai_extras.js:30 aiRecFor:59e_ai_extras.js:40 aiRivalEnvoys:59e_ai_extras.js:52 aiFreeMove:59e_ai_extras.js:56 aiEmpireExtras:59e_ai_extras.js:59 aiIntrigue:59e_ai_extras.js:122 aiEnvoyPre:59e_ai_extras.js:167 aiWarSince:59f_ai_peace.js:12 aiWarLen:59f_ai_peace.js:14 aiWarHome:59g_ai_war_effort.js:29 aiSiegeGain:59g_ai_war_effort.js:43 aiSiegePaid:59g_ai_war_effort.js:46 aiSiegeTimeOn:59g_ai_war_effort.js:48 aiSiegeHolds:59g_ai_war_effort.js:51 aiWarHomeOk:59g_ai_war_effort.js:56 aiWarRebuild:59g_ai_war_effort.js:58 aiSupplySaved:59g_ai_war_effort.js:70 aiOutmatched:59g_ai_war_effort.js:90 aiPlayCfg:59h_ai_hard_plays.js:17 aiPlaysOf:59h_ai_hard_plays.js:19 aiSideKey:59h_ai_hard_plays.js:38 aiSides:59h_ai_hard_plays.js:40 aiSideLead:59h_ai_hard_plays.js:42 aiSWOn:59h_ai_hard_plays.js:61 aiSWMay:59h_ai_hard_plays.js:62 aiSWTarget:59h_ai_hard_plays.js:64 aiOddsC:59i_ai_envoy_odds.js:22 aiVoteShare:59i_ai_envoy_odds.js:25 aiDoubtRoom:59j_ai_doubt_room.js:11 aiWinSide:59k_ai_win_odds.js:27 aiWinFx:59k_ai_win_odds.js:34 aiMoralePass:59k_ai_win_odds.js:46 aiWinFeat:59k_ai_win_odds.js:49 aiAimless:59l_ai_po_era.js:14 aiWarReach:59m_ai_war_reach.js:12 aiWarStage:59m_ai_war_reach.js:27 aiExtortTarget:59o_ai_extort_targets.js:9 aiSetExtortTargets:59o_ai_extort_targets.js:11 aiImmUnrest:59p_ai_unrest_path.js:21 aiPOGain:59p_ai_unrest_path.js:22 aiInfraPO:59p_ai_unrest_path.js:27 aiUnrestCand:59p_ai_unrest_path.js:28 aiUnrestChain:59p_ai_unrest_path.js:34 aiBeaconDrain:59q_ai_beacon.js:10 aiEC:59r_ai_edict_check.js:14 settEdictVal:59r_ai_edict_check.js:17 aiEdictLeader:59r_ai_edict_check.js:20 aiSlotRank:59s_ai_host_slot.js:8 aiSlotClaims:59s_ai_host_slot.js:10 aiSlotBarred:59s_ai_host_slot.js:19 aiBWCfg:59t_ai_board_worth.js:22 aiBWOn:59t_ai_board_worth.js:23 aiBWSit:59t_ai_board_worth.js:26 aiBWClause:59t_ai_board_worth.js:39 aiBoardWorth:59t_ai_board_worth.js:163 aiStandCfg:59u_ai_stand_worth.js:17 aiStandClause:59u_ai_stand_worth.js:19 aiStandWorth:59u_ai_stand_worth.js:44 aiForcedLead:59x_ai_force_lead.js:8 aiHomeForce:59z_ai_order.js:17 aiDomCapCfg:59zz_ai_domain_cap.js:6 aiDomCap:59zz_ai_domain_cap.js:8 aiDomCult:59zz_ai_domain_cap.js:25 aiDomGoal:59zz_ai_domain_cap.js:26 aiFosterRoom:59zzz_ai_foster_room.js:5 aiFallConvert:59zzzz_ai_convert.js:13 aiGameTurnsLeft:59zzzz_ai_convert.js:16 aiFallPick:59zzzz_ai_convert.js:19 aiPODrift:59zzzz_ai_convert.js:46 aiConvertsOf:59zzzz_ai_convert.js:48 aiSiegeDoomed:59zzzz_ai_sacristy.js:6 aiHarnessChain:59zzzzzz_ai_identity_chains.js:11 aiTroopGated:59zzzzzz_ai_identity_chains.js:23 aiPrudCfg:59zzzzzzz_ai_prudence.js:15 aiTurnIncome:59zzzzzzz_ai_prudence.js:17 aiDeclineReserve:59zzzzzzz_ai_prudence.js:19 aiRichArm:59zzzzzzz_ai_prudence.js:29 aiThinForDecline:59zzzzzzz_ai_prudence.js:35 aiSoloCfg:59zzzzzzzz_ai_solo.js:17 aiSoloDom:59zzzzzzzz_ai_solo.js:18 aiOwnMon:59zzzzzzzz_ai_solo.js:19 aiMonTaken:59zzzzzzzz_ai_solo.js:20 aiSoloOpen:59zzzzzzzz_ai_solo.js:21 aiMonPrefs:59zzzzzzzz_ai_solo.js:22 aiThreatChain:59zzzzzzzz_ai_solo.js:36 aiPrefChain:59zzzzzzzz_ai_solo.js:50 aiWardBlocked:59zzzzzzzz_ai_solo.js:65 aiVoteSides:59zzzzzzzzz_ai_vote_push.js:11 aiPushRoom:59zzzzzzzzz_ai_vote_push.js:13 aiPushWants:59zzzzzzzzz_ai_vote_push.js:17 aiPushSpend:59zzzzzzzzz_ai_vote_push.js:23 aiExchangeOnce:59zzzzzzzzz_ai_vote_push.js:29 aiBuilderLean:59zzzzzzzzzz_ai_infra.js:9 aiSpareGold:59zzzzzzzzzz_ai_infra.js:24 aiSiegeSeat:59zzzzzzzzzzz_ai_siege.js:10 aiExposedOf:59zzzzzzzzzzzz_ai_exposed.js:9 aiMerchCfg:59zzzzzzzzzzzz_ai_merchant.js:10 aiMerchHorizon:59zzzzzzzzzzzz_ai_merchant.js:11 aiMerchPay:59zzzzzzzzzzzz_ai_merchant.js:12 aiMerchSaving:59zzzzzzzzzzzz_ai_merchant.js:16 aiTaxRisk:59zzzzzzzzzzzz_ai_taxrisk.js:8 aiTW:59zzzzzzzzzzzzz_ai_trained.js:38 aiReadMon:59zzzzzzzzzzzzz_ai_trained.js:80 aiRead:59zzzzzzzzzzzzz_ai_trained.js:82 aiTwFeat:59zzzzzzzzzzzzz_ai_trained.js:97 aiTwTreaty:59zzzzzzzzzzzzz_ai_trained.js:129 aiStyleCfg:59zzzzzzzzzzzzz_ai_trained.js:139 aiShapeOk:59zzzzzzzzzzzzz_ai_trained.js:142 aiOwnScore:59zzzzzzzzzzzzzz_ai_own_score.js:10 aiOwnAlly:59zzzzzzzzzzzzzz_ai_own_score.js:16 aiOwnWorth:59zzzzzzzzzzzzzz_ai_own_score.js:19 aiAnyAct:59zzzzzzzzzzzzzz_ai_own_score.js:37 aiWarMove:59zzzzzzzzzzzzzzz_ai_war_court.js:11 aiScoreNow:59zzzzzzzzzzzzzzz_ai_war_court.js:20 aiPlnCfg:59zzzzzzzzzzzzzzzz_ai_planner.js:42 aiPlnSeq:59zzzzzzzzzzzzzzzz_ai_planner.js:54 aiPlnOpen:59zzzzzzzzzzzzzzzz_ai_planner.js:104 aiPlnDue:59zzzzzzzzzzzzzzzz_ai_planner.js:106 aiPlnThreat:59zzzzzzzzzzzzzzzz_ai_planner.js:112 aiPlnShort:59zzzzzzzzzzzzzzzz_ai_planner.js:120 aiPlnMem:59zzzzzzzzzzzzzzzz_ai_planner.js:127 aiPlnLate:59zzzzzzzzzzzzzzzz_ai_planner.js:130 aiPlnPrey:59zzzzzzzzzzzzzzzz_ai_planner.js:132 aiPlnEarn:59zzzzzzzzzzzzzzzz_ai_planner.js:140 aiPlnKing:59zzzzzzzzzzzzzzzz_ai_planner.js:144 aiPlnMarch:59zzzzzzzzzzzzzzzz_ai_planner.js:153 aiPlnWary:59zzzzzzzzzzzzzzzz_ai_planner.js:155 aiPlnBare:59zzzzzzzzzzzzzzzz_ai_planner.js:156 aiPlnDeny:59zzzzzzzzzzzzzzzz_ai_planner.js:163 aiPlnRank:59zzzzzzzzzzzzzzzz_ai_planner.js:178 aiHomeFight:59zzzzzzzzzzzzzzzzz_ai_home_fight.js:9 aiGrMem:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:25 aiGrudge:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:30 aiCare:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:33 aiFeel:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:37 aiDeed:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:40 aiRivalHurt:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:55 aiGrStock:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:59 aiGrWatch:59zzzzzzzzzzzzzzzzzz_ai_grudge.js:65 aiObs:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:21 aiObsLearn:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:25 aiAlign:59zzzzzzzzzzzzzzzzzzz_ai_alike.js:35 aiCityName:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:7 aiCityWay:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:9 aiCityPlan:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:14 aiRenLift:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:20 aiMetroName:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:38 aiMetroWay:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:40 aiMetroOpen:59zzzzzzzzzzzzzzzzzzzz_ai_cities.js:43 aiSovActW:59zzzzzzzzzzzzzzzzzzzzzz_ai_endorsed.js:8 aiRookVal:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:7 aiRookPick:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:15 aiRookAct:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:23 aiRookShare:59zzzzzzzzzzzzzzzzzzzzzzz_ai_rookery.js:24 mapClimate:60_map.js:17 mapPal:60_map.js:22 seaProfile:60_map.js:56 seaPropLook:60_map.js:58 tShift:60_map.js:63 seasonPal:60_map.js:71 tLum:60_map.js:74 tTone:60_map.js:76 tLighten:60_map.js:77 tGlyph:60_map.js:80 tSwatch:60_map.js:85 mapState:60_map.js:92 hexDist:60_map.js:93 decodeGrid:60_map.js:96 seedCode:60_map.js:106 generateMap:60_map.js:107 parseSeedCode:60_map.js:115 mapZoom:60_map.js:127 reachBonus:60_map.js:133 capReach:60_map.js:147 reachOffsets:60_map.js:149 reachOwners:60_map.js:151 resShown:60_map.js:167 nodesMode:60_map.js:168 reachResources:60_map.js:170 settReachHexes:60_map.js:180 rawClaims:60_map.js:191 spr64:60_map.js:210 mapSprId:60_map.js:211 mapSprDefs:60_map.js:212 edictFx:60_map.js:235 edictFxTxt:60_map.js:239 edictFxBehind:60_map.js:241 edictFxFront:60_map.js:243 tMix:60_map.js:256 hStr:60_map.js:261 rng32:60_map.js:262 mapScatter:60_map.js:263 propPaths:60_map.js:285 pxSwatch:60_map.js:289 mapSpr:60_map.js:294 eqSVG:60_map.js:300 sprSVG:60_map.js:303 stIcon:60_map.js:312 armyGear:60_map.js:313 armyUFor:60_map.js:315 stDedup:60_map.js:320 stTip:60_map.js:326 eqTip:60_map.js:328 stIconSVG:60_map.js:334 plateStatus:60_map.js:336 plateFont:60_map.js:338 plateInk:60_map.js:339 plateBox:60_map.js:340 mapPlate:60_map.js:347 settBadgeTip:60_map.js:358 settPlate:60_map.js:361 settBehind:60_map.js:373 settInsideMarks:60_map.js:377 mapBarHTML:60_map.js:392 mapUnplaced:60_map.js:405 terrOwners:60_map.js:410 terrFlags:60_map.js:412 unrestCamps:60_map.js:418 intrudersOf:60_map.js:420 settReach:60_map.js:424 settEcon:60_map.js:426 pillageOK:60_map.js:436 pillageCheck:60_map.js:437 pillageTargets:60_map.js:441 pillageOpts:60_map.js:447 pillageMult:60_map.js:458 runPillage:60_map.js:459 armyStatus:60_map.js:477 mapMarkers:60_map.js:492 inspHTML:60_map.js:503 inspWard:60_map.js:507 inspTerrain:60_map.js:516 inspHead:60_map.js:532 inspCell:60_map.js:535 inspStatTip:60_map.js:541 inspStat:60_map.js:542 g:60_map.js:546 inspCan:60_map.js:547 inspArmy:60_map.js:548 settStatus:60_map.js:569 settStatusMarks:60_map.js:579 inspSett:60_map.js:583 envoyFor:60_map.js:619 armyMusterBtn:60_map.js:622 inspCamp:60_map.js:633 engageTargets:60_map.js:647 wireInsp:60_map.js:658 mapLayers:60_map.js:684 contestBands:60_map.js:815 mapSVG:60_map.js:824 outlawReport:60_map.js:826 banditDomain:60_map.js:837 campKey:60_map.js:840 banditsOff:60_map.js:842 banditAutoHTML:60_map.js:843 armyName:60_map.js:852 syncMapTiers:60_map.js:854 mapLinkBad:60_map.js:862 mapLinksHTML:60_map.js:863 wireBanditAuto:60_map.js:874 banditAuto:60_map.js:880 BST:60_map.js:881 bLog:60_map.js:882 hk:60_map.js:884 mapSetts:60_map.js:885 cellPlayer:60_map.js:886 cellClaimed:60_map.js:888 pinNewCell:60_map.js:890 cellSett:60_map.js:896 mapArmies:60_map.js:899 cellArmy:60_map.js:900 cellTitle:60_map.js:903 byDist:60_map.js:907 isWild:60_map.js:911 wildZones:60_map.js:912 outlawZones:60_map.js:914 zoneOf:60_map.js:919 zoneOwners:60_map.js:920 outlawOwners:60_map.js:926 outlawOwner:60_map.js:931 outlawOf:60_map.js:933 campWild:60_map.js:935 wildCount:60_map.js:937 wildDone:60_map.js:938 autoDeploy:60_map.js:944 placeWildOutlaw:60_map.js:976 rescatterWild:60_map.js:998 pieceAura:60_map.js:1002 wardMap:60_map.js:1008 wardsOf:60_map.js:1009 wardRoom:60_map.js:1010 wardFill:60_map.js:1012 wardCand:60_map.js:1014 wardRoomCap:60_map.js:1019 garrisonTargets:60_map.js:1027 presHexes:60_map.js:1035 settPres:60_map.js:1039 wardAuto:60_map.js:1042 wardPrune:60_map.js:1054 wardMarks:60_map.js:1057 campInRange:60_map.js:1069 settleWhere:60_map.js:1075 settleLocked:60_map.js:1083 settleBlock:60_map.js:1084 settleOverlay:60_map.js:1090 hexFree:60_map.js:1093 terrainBlock:60_map.js:1096 spawnCamp:60_map.js:1102 growCamps:60_map.js:1105 outlawSpotOk:60_map.js:1113 capitalKey:60_map.js:1115 newOutlawSpots:60_map.js:1116 placeOutlaw:60_map.js:1121 spawnOrPlace:60_map.js:1126 setupCamps:60_map.js:1129 spawnCampAt:60_map.js:1134 fosterSpot:60_map.js:1138 immuneUprising:60_map.js:1141 banditTargetMods:60_map.js:1142 cunningAction:60_map.js:1145 endorsedExtort:60_map.js:1146 banditSpared:60_map.js:1149 seasonCampOffer:60_map.js:1158 seasonCampPlace:60_map.js:1160 seasonPacifyOffer:60_map.js:1166 pacifyCamps:60_map.js:1168 seasonPacify:60_map.js:1169 aiPacifyPick:60_map.js:1177 campDirector:60_map.js:1183 campAiPick:60_map.js:1185 campChosen:60_map.js:1188 campDivert:60_map.js:1191 campKeyOf:60_map.js:1192 banditAct:60_map.js:1193 uprisingCheck:60_map.js:1236 poArmyCheck:60_map.js:1241 uprisingSpawn:60_map.js:1250 fosterPlace:60_map.js:1254 runBanditMechanics:60_map.js:1260 banditSpeed:60_map.js:1289 banditAuraList:60_map.js:1291 banditRun:60_map.js:1298 banditFlow:60_map.js:1307 moveCamp:60_map.js:1311 moveBandit:60_map.js:1314 banditReturn:60_map.js:1322 siegeTimerVs:60_map.js:1328 banditSiegeTimer:60_map.js:1330 banditArmyKeys:60_map.js:1333 banditMoves:60_map.js:1334 skimLive:60_map.js:1404 destClaims:60_map.js:1407 destCun:60_map.js:1408 destPick:60_map.js:1409 destWho:60_map.js:1410 bhBorders:60_map.js:1415 bhHolders:60_map.js:1419 bhPick:60_map.js:1421 blackHoldBy:60_map.js:1423 banditSkims:60_map.js:1426 provinceCampExtort:60_map.js:1442 creditSkims:60_map.js:1447 envoyOutcome:60_map.js:1454 banditCunningHTML:60_map.js:1459 dieLookup:60_map.js:1476 terrainTablesHTML:60_map.js:1479 mapToolsHTML:60_map.js:1502 banditPanelHTML:60_map.js:1536 mapAsP:60_map.js:1553 mapLinkEl:60_map.js:1557 mapShow:60_map.js:1566 mapEditBlock:60_map.js:1569 mapGuard:60_map.js:1578 guarded:60_map.js:1580 pfMapCtx:60_map.js:1585 wardHexOf:60_map.js:1588 armyHexOf:60_map.js:1590 pfMapOpts:60_map.js:1591 pfMapPick:60_map.js:1601 pfMapLayer:60_map.js:1606 mapCellClick:60_map.js:1613 wireMap:60_map.js:1653 atlasOn:61_atlas.js:13 atlasMapOn:61_atlas.js:14 setMapStyle:61_atlas.js:15 setPieceStyle:61_atlas.js:16 atlasTile:61_atlas.js:20 atlasSymbol:61_atlas.js:22 applyIconSet:61_atlas.js:24 atlOwn:61_atlas.js:31 atlHex:61_atlas.js:32 atlasBase:61_atlas.js:35 atlasEmblems:61_atlas.js:85 atlasCounterInner:61_atlas.js:95 atlasCounter:61_atlas.js:103 atlasCounterSVG:61_atlas.js:105 atlasBfDefs:61_atlas.js:109 atlasBfGround:61_atlas.js:110 atlasBfCamp:61_atlas.js:125 atlasSwatch:61_atlas.js:133 atlasPiece:61_atlas.js:136 atlasWard:61_atlas.js:148 wardName:61_atlas.js:154 atlasHexSett:61_atlas.js:167 hexRoadRoutes:61_atlas.js:185 atlasRoads:61_atlas.js:206 atlasInsideBehind:61_atlas.js:220 atlasInsideMarks:61_atlas.js:222 atlasCamp:61_atlas.js:229 pixHexSett:62_pixhex.js:7 pixHexPiece:62_pixhex.js:35 pixRoads:62_pixhex.js:45 afMeta:63_armyform.js:5 afHash:63_armyform.js:6 armyRows:63_armyform.js:8 sprRowsPaths:63_armyform.js:27 armyForm:63_armyform.js:32 portSVG:63_armyform.js:37 srcKeys:70_rules.js:6 inSeasonOK:70_rules.js:14 srcMatch:70_rules.js:15 srcHas:70_rules.js:16 standingMatch:70_rules.js:18 anyMatch:70_rules.js:19 armyCapOf:70_rules.js:20 startReinforce:70_rules.js:23 srcRows:70_rules.js:27 bordersOf:70_rules.js:31 poCap:70_rules.js:35 poTextFloor:70_rules.js:36 siegeTextMods:70_rules.js:39 siegeWinterOK:70_rules.js:48 siegeDoubleOK:70_rules.js:49 envoyBlocked:70_rules.js:54 waverBlocks:70_rules.js:56 pietyBlocked:70_rules.js:58 actRestrict:70_rules.js:61 actRiders:70_rules.js:74 settById:70_rules.js:87 besiegeExempt:70_rules.js:89 settBesieged:70_rules.js:90 armySieging:70_rules.js:92 armyBesieged:70_rules.js:94 armyStateTags:70_rules.js:95 armyHeld:70_rules.js:104 armyBlocked:70_rules.js:107 immuneBlocked:70_rules.js:108 cellBlocked:70_rules.js:109 blockedMoveFails:70_rules.js:111 garrisonSizes:70_rules.js:115 hasGarrisons:70_rules.js:116 garrisonGear:70_rules.js:118 shareKit:70_rules.js:120 oneRet:70_rules.js:121 setOneRet:70_rules.js:122 equipOn:70_rules.js:124 equipKit:70_rules.js:125 equipLock:70_rules.js:126 equipFlag:70_rules.js:127 equipListHTML:70_rules.js:129 garrisonOf:70_rules.js:131 garrisonTick:70_rules.js:138 garrisonsOf:70_rules.js:142 garrisonCard:70_rules.js:143 standingOnceRows:70_rules.js:164 onceEffects:70_rules.js:166 onceState:70_rules.js:167 onceWindowNow:70_rules.js:171 onceWhere:70_rules.js:177 onceSeasonNow:70_rules.js:184 onceRuleRow:70_rules.js:185 onceRulesHTML:70_rules.js:187 onceAllRulesHTML:70_rules.js:189 onceHTML:70_rules.js:190 onceUse:70_rules.js:204 noteAdd:70_rules.js:213 recoupNote:70_rules.js:215 UPKEEP:70_rules.js:222 SUPPLY:70_rules.js:223 blackMarketReact:70_rules.js:226 extortReact:70_rules.js:233 cunningExtortMore:70_rules.js:239 extortGroup:70_rules.js:243 extortGold:70_rules.js:247 danegeldRows:70_rules.js:263 loans:70_rules.js:272 loanReqs:70_rules.js:273 loanTerms:70_rules.js:274 loanInterest:70_rules.js:277 loanOK:70_rules.js:279 loanSeasonOff:70_rules.js:280 lentThisTurn:70_rules.js:281 runLoans:70_rules.js:282 loanAmtIn:70_rules.js:288 loansHTML:70_rules.js:289 lendNow:70_rules.js:311 autoExtortRows:70_rules.js:332 extortSlots:70_rules.js:341 exTargets:70_rules.js:344 extortTargetRows:70_rules.js:345 extortFlows:70_rules.js:352 extortCardHTML:70_rules.js:363 runAutoExtort:70_rules.js:374 firstDoubtRed:70_rules.js:402 fdState:70_rules.js:406 gainDoubt:70_rules.js:410 doubtGold:70_rules.js:415 doubtGoldOwn:70_rules.js:419 fdGold:70_rules.js:422 siegeOn:70_rules.js:426 hamletSett:70_rules.js:429 siegeBlocked:70_rules.js:430 laySiegeStart:70_rules.js:432 siegeDefenders:70_rules.js:441 siegeDefender:70_rules.js:443 sallyDue:70_rules.js:445 siegeNext:70_rules.js:449 siegeBattleQueued:70_rules.js:450 siegeDefenderHolds:70_rules.js:452 siegeCaptureAt:70_rules.js:453 boardSiegesDue:70_rules.js:457 convertNums:70_rules.js:477 convertOn:70_rules.js:479 convertPick:70_rules.js:482 convertWhyNot:70_rules.js:486 convertStart:70_rules.js:489 convertResolve:70_rules.js:492 absolveSend:70_rules.js:502 absolveAll:70_rules.js:505 poFell:70_rules.js:511 preparedWhy:70_rules.js:512 fallOffers:70_rules.js:514 fallTake:70_rules.js:516 endSettlementSieges:70_rules.js:523 besiegedCount:70_rules.js:524 pById:70_rules.js:525 nextId:70_rules.js:526 conquestFD:70_rules.js:531 captureTransfer:70_rules.js:534 wondersIn:70_rules.js:559 wondersMove:70_rules.js:561 vassalizeDue:70_rules.js:568 vassalizeBy:70_rules.js:579 captureDestroy:70_rules.js:589 sackWards:70_rules.js:600 sackApply:70_rules.js:606 banditSack:70_rules.js:627 resolveRealm:70_rules.js:641 sackLocks:70_rules.js:651 musterFull:70_rules.js:657 armyHex:70_rules.js:658 settHex:70_rules.js:659 musterLimit:70_rules.js:660 musterTick:70_rules.js:670 musterStep:70_rules.js:673 canMuster:70_rules.js:682 hasMusterField:70_rules.js:683 charterFlags:70_rules.js:686 selArmy:70_rules.js:713 canMoveArmy:70_rules.js:714 armyBesiegeExempt:70_rules.js:716 canEnterSett:70_rules.js:718 armyInside:70_rules.js:720 enterCheck:70_rules.js:723 freeHexNear:70_rules.js:725 kickOut:70_rules.js:728 armiesInside:70_rules.js:731 terrPen:70_rules.js:733 terrBlocked:70_rules.js:734 terrWaterStop:70_rules.js:735 terrStrain:70_rules.js:736 provinceOf:70_rules.js:738 moveTraits:70_rules.js:741 moveSpeedFlag:70_rules.js:746 speedOf:70_rules.js:749 hexNb:70_rules.js:781 auraSources:70_rules.js:787 settWardHexes:70_rules.js:799 moveRange:70_rules.js:800 harborWaters:70_rules.js:849 byHarborWater:70_rules.js:855 moveInfo:70_rules.js:856 moveStops:70_rules.js:859 siegeRetreat:70_rules.js:865 banditIntercept:70_rules.js:873 icptPath:70_rules.js:881 interceptMove:70_rules.js:882 icptCtrlOk:70_rules.js:892 icptUsed:70_rules.js:893 icptMark:70_rules.js:894 interceptSweep:70_rules.js:895 interceptWho:70_rules.js:913 peaceEndSieges:70_rules.js:922 moveEndTriggers:70_rules.js:929 marchTriggers:70_rules.js:939 prowessEndTriggers:70_rules.js:944 waterBlockers:70_rules.js:946 moveArmyTo:70_rules.js:953 moveOverlay:70_rules.js:981 movePanelHTML:70_rules.js:994 set:70_rules.js:1005 computeAll:70_rules.js:1006 sceneInfra:80_scene_shell.js:14 wardChains:80_scene_shell.js:20 sceneLots:80_scene_shell.js:27 renderEsBar:80_scene_shell.js:40 sceneArmies:80_scene_shell.js:48 renderScene:80_scene_shell.js:55 renderSettlements:80_scene_shell.js:172 lockTarget:80_scene_shell.js:236 lockBlock:80_scene_shell.js:245 adminUI:80_scene_shell.js:259 firstHostOpen:80_scene_shell.js:275 firstHostBtn:80_scene_shell.js:276 hudSign:80_scene_shell.js:282 hudData:80_scene_shell.js:283 hudTips:80_scene_shell.js:292 renderHUD:80_scene_shell.js:305 hudSeasons:80_scene_shell.js:325 hudMoneyRow:80_scene_shell.js:327 ageStripHTML:80_scene_shell.js:339 setupOn:80_scene_shell.js:353 localGame:80_scene_shell.js:355 setupAutoMap:80_scene_shell.js:361 renderSetup:80_scene_shell.js:371 checkedIn:80_scene_shell.js:411 checkinFD:80_scene_shell.js:412 checkinTxt:80_scene_shell.js:418 checkinHTML:80_scene_shell.js:419 setupHoldHTML:80_scene_shell.js:426 renderTurnStrip:80_scene_shell.js:462 syncBoardEndBtn:80_scene_shell.js:497 mnavSync:80_scene_shell.js:517 herName:80_scene_shell.js:528 setCulture:80_scene_shell.js:529 herKey:80_scene_shell.js:530 lumOf:80_scene_shell.js:531 herMix:80_scene_shell.js:535 herN:80_scene_shell.js:537 herPaths:80_scene_shell.js:538 heraldOf:80_scene_shell.js:543 mapBanner:80_scene_shell.js:546 pTok:80_scene_shell.js:549 inboxItems:85_ux.js:10 renderInbox:85_ux.js:25 evIn:85_ux.js:44 hudPopBack:85_ux.js:59 hudPopFill:85_ux.js:61 eraPopRow:85_ux.js:95 hudPop:85_ux.js:96 hudPopClose:85_ux.js:97 renderChrome:85_ux.js:103 welcomeOn:86_welcome.js:11 welcomeLinks:86_welcome.js:15 welcomeClose:86_welcome.js:17 welcomeProfile:86_welcome.js:20 culHer:86_welcome.js:23 domDots:86_welcome.js:26 radarSVG:86_welcome.js:27 heritagesFor:86_welcome.js:35 seatCard:86_welcome.js:37 seatView:86_welcome.js:47 culDetail:86_welcome.js:52 profileView:86_welcome.js:65 welcomeRender:86_welcome.js:75 welcomeClick:86_welcome.js:87 newGameOn:87_newgame.js:5 newGameN:87_newgame.js:6 newGameFrom:87_newgame.js:9 newGameHTML:87_newgame.js:10 undoSnap:90_app.js:6 undoRecord:90_app.js:8 undoRebase:90_app.js:14 undoScoped:90_app.js:15 undoApply:90_app.js:16 doUndo:90_app.js:33 doRedo:90_app.js:34 undoButtons:90_app.js:35 actSnap:90_app.js:48 actRebase:90_app.js:49 actJoin:90_app.js:51 actSchedule:90_app.js:54 fmtG:90_app.js:55 boardDiff:90_app.js:56 actFlush:90_app.js:88 gameAllowed:90_app.js:105 gameData:90_app.js:106 refreshGames:90_app.js:107 gameReplace:90_app.js:110 newGameState:90_app.js:115 isReady:90_app.js:141 readyCheck:90_app.js:142 gslug:90_app.js:159 gkLink:90_app.js:181 kwify:90_app.js:191 kwPart:90_app.js:194 wikiA:90_app.js:204 gkHtml:90_app.js:205 openFromHash:90_app.js:226 setLift:90_app.js:257 gkShow:90_app.js:266 gkHide:90_app.js:270 gkFor:90_app.js:271 chatHdr:90_app.js:330 chatTargets:90_app.js:336 chatParse:90_app.js:338 chatColor:90_app.js:346 chatLine:90_app.js:347 chatRender:90_app.js:351 chatSys:90_app.js:357 chatComplete:90_app.js:372 guideBtnHTML:92_guide.js:6 guideSet:92_guide.js:13 guideMe:92_guide.js:14 guideOn:92_guide.js:15 guideNewGame:92_guide.js:18 gA:92_guide.js:38 guideForm:92_guide.js:40 guideOnto:92_guide.js:48 guideBuildLine:92_guide.js:50 guidePaid:92_guide.js:52 guideNews:92_guide.js:53 guidePhaseTo:92_guide.js:56 guideNow:92_guide.js:58 guideSites:92_guide.js:104 guideTarget:92_guide.js:110 guideBox:92_guide.js:116 guideDraw:92_guide.js:117 guideArea:92_guide.js:131 guidePut:92_guide.js:134 guideRefresh:92_guide.js:145
```
