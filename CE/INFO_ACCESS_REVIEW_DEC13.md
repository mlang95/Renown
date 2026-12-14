# What the AI looks at, and whether a player can see it — review, Dec 14 2026

Run `info_dec13`: 420 games, 4 players, all 21 maps, 50 turns, Hard AI. It ran for 4 h 3 min on 15 workers, with 0 errors and 0 stuck games.
755,215 AI decisions were recorded. The full table is `lab_out/sim/info_dec13/info_access.md`, made by `node Simulator/info_report.js info_dec13`.

## How it was measured

- **What counts.** At every AI decision (Declare, Vote, Perform, Diplomacy step, Spend Domain point, Outfit, Pick Tactic, …), the probe records each board function the AI's own code calls. It also records each field the AI reads on its own board or a rival's.
- **Only direct reads.** A function used inside another calculation does not count.
- **Grouping.** Reads are grouped into 30 pieces of information, such as "Your income next Season", "Relations" and "Duress".
- **Where it is shown.** Each piece is matched to where the Realm view shows it at that moment:
  - on screen;
  - one click (popup, hover card, drawer);
  - elsewhere (another tab, or a rival's Empire);
  - not shown.
- **Effect on the games.** The probe changes nothing in the game: same winners and same numbers with it on or off. Games run about 30% slower with it on.

**Read the percentages as "the AI's scoring used this".** They do not mean a person would look at it every time. Declare and Perform score every legal action, so they read almost everything. A human glances at the parts that matter to the action they are weighing. The ranking still shows which information decisions depend on most.

## Headline

**Nothing the AI uses is hidden from players.** My early findings said three things were "not shown": income next Season, Duress, and rival yearly income. That was wrong. When I checked the board:
- the **Gold section on the Empire tab** has a Season strip with each Season's gold;
- the **Renown drawer** shows each player's Duress timer.

The report script is corrected.

The real problem is **distance**. The most-read information is one or two clicks away from the Realm view, and some of it is on another tab entirely.

## Gaps, ranked (share of all decisions × distance)

| # | Information | Read in | Where it is now | Leans on it hardest |
|--:|---|--:|---|---|
| 1 | **Your income next Season / over the year** | 71% | Empire tab → Gold → Season strip. The HUD Gold popup shows this Season only, plus a "go ▸" link | Declare, every Perform, Outfit: 100%. Winter Infrastructure upkeep in 84% of Declares |
| 2 | **Relations** (war, treaties, alliances, Vassals) | 69% | Diplomacy table (now opens itself each Diplomacy step) · Players-row hover card | Vote, Declare: 100% · Diplomacy step: 95% |
| 3 | **Your Holdings, Infrastructure & keywords** | 63% | Empire tab · Settlement card · Holding popover | Declare, Diplomacy step: 100% · Spend Domain point: 92% |
| 4 | **Sieges & other Realm Timers** | 59% | map badges · Settlement card · log Timers | Spend Domain point, Declare: 100% · Prowess: 90% |
| 5 | **Rival Settlements & Holdings** | 53% | map card · their Empire (click their row) | Declare: 100% · Cunning: 89% |
| 6 | **Army costs** (Supply, Muster, Retinue change) | 33% | Muster / Outfit options | Declare: 66% · Cunning: 59% |
| 7 | **Duress** (who is pushing whom to the PO floor) | 23% | Renown drawer: the target's Duress timer only. **Who is applying it is not named anywhere** | Cunning: 61% · Declare: 50% |
| 8 | **Rival income over the year** | 20% | their Empire tab Season strip; the Players table has this Season's net only | Cunning: 57% · Declare: 43% |

On screen and fine: Era/Season (98%), Domains (77%), your Armies (74%), Renown (68%), Gold (68%), this Season's income (66%), rival Armies (65%), the Edict tally (65%), Bandits (61%), Highest Bidder (60%).

**Rival culture (64%) is left out on purpose.** Most of those reads are the AI's temperament code (it plays its culture) or Battle-screen stat code. Pick Tactic "reading rival Holdings" is the same Battle-screen artifact. A player sees culture on the seat tooltip, and that is enough.

## Your ideas, mapped to the gaps (proposals, nothing built)

### 1. A third HUD row under the Domain Standings: each Season's income under its tree symbol, with Extort beside Craft → gap 1

- **What it is.** Four cells, one per Season, each with its tree symbol and that Season's gold. This brings the Empire tab's Season strip onto the HUD, so next Season and the whole year are on screen. That closes gap 1.
- **Data.** The same per-Season sum the strip already uses (Holding gold in its Season, seasonal additions, Winter tax, Trade, and the Winter bill in Winter).
- **Extort.** Extort already has its own data (`extortSlots` / `extortCardHTML`). Today it only shows on the Empire Phase card.
- **What else makes sense on that row:**
  - **Highlight the current Season's tree** and mark the next one, so "what's coming" reads at a glance.
  - **Show the Winter cell's bill** (Holdings + Infrastructure upkeep + Army Supply) in the hover, or as a negative figure under the Winter tree. The AI checks Winter Infrastructure upkeep in 84% of Declares; a player only meets it on the Empire tab.
  - **Trade income** in the hover of the Season it pays in (with the Host's name), because it changes with treaties.
- Open question: a year total at the end of the row, or leave the four Seasons to speak for themselves?

### 2. Map effects for Edicts in progress → gap 7, plus Edicts nobody tracks

- **Duress:** the target's Settlements on fire. The hover should name who is applying it, because that is the piece no screen has today.
- **Living Saints:** a holy glow on the holder's Settlements.
- **Wealth:** options to pick from:
  - gilded roofs;
  - a coin glint over each Settlement;
  - a laden merchant cart by the capital.

  I'd lean gilded roofs, since they read at map zoom.
- **Imperium tracker:** two parts. The side's share of the Realm's land against the >50% line, and the "uncontested" turn count out of 5. It could sit on the Season plate, since it is a timer for the whole Realm.
- **How often these happen** (completions per game, all seats): Wealth 0.90, Living Saints 0.89, Duress 0.27, Imperium 0.26. Runs in progress are more common than completions. The effects matter most as a warning to the other players.

### 3. Players table: Total yield and Total expenditure columns → gap 8 (and part of 1)

- The data is there: rival yearly net is `yearNet` / `yearBase`, and this Season's in/out comes from `goldBreak`.
- Open question: **this Season** or **over the year**? Over the year fixes gap 8, because the AI's Cunning targeting compares rivals' year totals. This Season matches the net column the table already has. Suggestion: year totals in the cells, this Season in the tooltip.

### Smaller ones I'd add (also proposals)

- **Relations on the Players row itself** → gap 2. Small icons: crossed swords for war, a handshake for treaty, a shield for alliance, a crown with a link for Vassal. Then the most-read thing behind a click is on screen in every phase, not just in the Diplomacy step.
- **Realm Timers count on the Season plate** → gap 4. For example "3 Sieges · 2 Builds", clicking through to the log Timers. Spend Domain point reads timers in 100% of decisions.

## Recommendations (in order) and mock-ups

Mock-ups: `references/info_mockups.html` (made by `references/info_mockups.py`, using the board's own CSS, card icons and map sprites; nothing is wired into the board). There is a full-page picture at `lab_out/mockups/info_mockups_full.png`. Numbers come from the dev test game unless marked as examples.

| # | Recommendation | Fixes | Effort | Mock-up |
|--:|---|---|---|---|
| 1 | **Season row on the HUD (option A):** four Season cells, each under its tree symbol, then Year and Extort. The current Season is outlined, the next one tinted, Winter shows its bill, and hovering a Season shows its lines | gap 1 (71%) | small: the figures already exist in the Empire tab's Season strip | §1 A (B and C are alternatives) |
| 2 | **Relation chips on Players rows** (War, Trade · NAP, Ally, Vassal, seen from your seat) | gap 2 (69%) in every phase, not just the Diplomacy step | small: `effPair` / alliance / Vassal data is already read for the hover card | §2 |
| 3 | **Yield / yr and Spend / yr columns** in the Players table, with this Season's figures in the tooltip | gap 8, part of gap 1 | small | §2 |
| 4 | **Duress fire on the target's Settlements**, with a hover naming who is applying it | gap 7 (Cunning 61%) | medium: a map layer plus the name | §3 |
| 5 | **Imperium tracker + Realm Timer chips on the Phase panel** | Imperium has no tracker today; gap 4 (59%) | medium | §4 |
| 6 | **Living Saints glow, Wealth gilding** | visibility of the other Edict races | medium: same map layer as 4 | §3 |

I'd do 1 to 3 together as one change (all HUD and table work that reads existing figures), then 4 to 6 as a second change (map layer and Phase panel).

**Winter figures (found Dec 14):** the strip and the popup's **Net** agree. The popup just has no line for the Public Order band's Upkeep +X. At PO −10, Player 2 and AI psycho carry "Impoverished +4,000" in the Winter bill (`poUpkeepMod`, added in `calcMetrics` → `winterUp`), but `goldBreak` doesn't list it, so its lines add up to 4,000 more than its own Net. **Fixed Dec 14:** `goldBreak` now lists "Upkeep +X (Impoverished) −4,000" in Winter, and the lines add up to the Net for all three players in the test game. The mock-up's Spend / yr counts it.

## Built Dec 14 (not committed)
Your picks: HUD **B**, chips, Yield/Spend, Duress fire, **Imperium A** (every side's share), Saints glow, **Wealth = coin stacks** around ordinary Settlements.

| # | What | Where |
|---|---|---|
| 1 | Third HUD row: four Season cells from this Season on (tree icon, net, Winter bill; this Season outlined, next tinted), Year, Craft (moved down), Extort (net; in / out when both). Click a Season for its gold lines; Year / Extort have popups too | `80_scene_shell.js` `hudMoneyRow`, `85_ux.js`, `70_rules.js` `extortFlows` (split from `extortCardHTML`) |
| 2 | Players row: your relations with that player as chips (War / Truce n / Trade / NAP / Ally / Vassal / Suzerain) | `15_realm.js` `relChips` |
| 3 | Players table: Yield / yr and Spend / yr (the four Seasons' `goldBreak` lines; this Season in the hover) | `15_realm.js` `yearFlow` |
| 4 | Map: a player held under Duress has every Settlement on fire (two flicker frames, smoke). The hover names who applies it, with its timer | `60_map.js` `edictFx*` |
| 5 | Phase panel: Imperium tug of war (each side's uncontested land as a share of the Realm's land, with the over-50% line and timer pips), and Realm Timer chips by kind plus Duress in progress | `15_realm.js` `imperiumTugHTML`, `timerChipsHTML` |
| 6 | Map: Living Saints adds a glow, light and rays on every Settlement while its timer runs. Wealth adds pixel coin stacks, a pile and glints while its timer runs | `60_map.js` |

- **Imperium figures:** they match `sideUncontested` (test game 43 / 41 / 38 of the Realm's land).
- **Map-first ribbon:** widened 560 → 640 px so the money row fits on one line.
- **Checks:**
  - check-rules: 0 mismatches.
  - Parity: 36825 checks, 0 differences.
  - Parse: 0 bad scripts.
  - No console errors.
  - 7-game Hard AI smoke sim (`lab_out/sim/smoke_info_dec14`, stopped early by me): 0 errors.
- **Screenshots:** `lab_out/mockups/built_map_effects.png`, `lab_out/mockups/built_imperium_tracker.png`.

## Diplomacy table (done, not committed)

- **On by default.** Games that never touched the module checkbox get it too.
- **Map-first view:** it has its own panel and dock chip.
- **Classic view:** it has its own drawer, open by default.
- **Auto-open:** it opens itself and comes to the front at the start of every Diplomacy step, once per step on each device.
- **Checks:** rules check 0 mismatches, parity OK, smoke sim OK.

This covers gap 2 during the Diplomacy step. Votes (100% Relations) still happen with the table minimised; that is the reason for the Players-row icons above.

## Run health (side notes, not part of the question)

- 0 errors and 0 stuck games in 420. 363 games went to the turn limit and 57 ended by Last Alliance Standing (average 48.6 turns of 50).
- **Wide win spread for 4 players** (25% would be even):
  - Astravantheliad 49%, Sarkopekt 42%;
  - Belvareth 12%, Kraghs 12%.
  - These are Hard-AI, 4-player games only, so treat them as a pointer for a balance batch, not a verdict.
- The most common board flag left for a human is a ruling on several Destabilizes against one player (who chooses first): 3.4 per game.

## Files (all uncommitted)

- `Simulator/engine/info_probe.js`, `Simulator/engine/load_board.js` (`SIM_INFO=1` hook), `Simulator/info_report.js`
- Gold popup Winter line: `references/board/js/30_empire.js`
- Diplomacy table: `references/board/js/40_realm_data.js`, `15_realm.js`, `15b_mapfirst.js`, `board.css`, `settlement_board.html`
- this review
- `references/info_mockups.py`, `references/info_mockups.html` (mock-ups)
