# Ideas — Dec 10 2026: implementation proposals (not built)

Proposals only: nothing below is in the data, rules or board yet. Anything written as **X** is a number for you to set,
because I haven't invented any. Every rules sentence would live in `renown_data_d10.py` and reach the rules, wiki,
board and sims through the usual markers and registry.

---

## 1. On a Hill, you can't Fall Back — **built Dec 10**

**Why.** A Hill gives +1 Initiative every Skirmish. That edge has no cost, and Fall Back lets the Hill army leave
whenever the dice turn. Holding the high ground should mean committing to it.

**Rules / data.** One sentence goes onto the Hill line in `TACTICAL_TERRAIN` (`renown_data_d10.py:3377`).
`TERRAIN["Hill"]` already copies it, so the map, rules and wiki all follow:

> "If you Battle while your army is on a Hill, gain +1 Initiative every Skirmish, **and you can't play Fall Back**. A Hill counts as Open Field: Ranged Weapons gain +1 to Strike."

`TACTICAL_GLOBAL` ("Any player may Fall Back after the first Skirmish") stays as it is: the Hill is the exception, as
Forest is for its Tactic list.

**Board.** In `50_battle.js`, `tacOK(X,t)` / `tacAllowed(X)` already limit Tactics by terrain (Forest), Skirmish 1
(`tacTooEarly`) and weapon (`tactics_allowed`, Arquebus). Add `onHill(X) && t==="Fall Back"` there, read from the
Hill text through a registry pattern (`effect_registry.py`, e.g. `hill_no_fallback`), so the rule lives in the data.
Following "flags, not locks", the tactic picker shows the flag. AI sides never pick it, because `aiPickTactic` filters
through `tacOK`.

**Built Dec 10:** the Hill line in `TACTICAL_TERRAIN` now reads "…gain +1 Initiative every Skirmish, and you can't
play Fall Back…"; `50_battle.js` `hillNoFB` reads that sentence and keeps Fall Back out of `tacOK` (picker, AI, random
pool) for a side whose army is on a Hill ("not on a Hill").

**Rulings (Dec 10):** two armies can't share a Territory, so each side's own tile decides; Sieges and Intercepts from a
Hill: yes, no Fall Back; Bandits: the Hill was already pure upside; a Garrison or Sally Forth from a Hill Settlement is
on the Hill; the four automatic consequences below are confirmed.

**Interactions (as proposed):**
- **Arquebus** may play only Fighting Formation or Fall Back, so on a Hill it plays Fighting Formation every Skirmish.
- **Tower Shield with a 2H Ranged weapon** plays only Defensive Formation or Fall Back, so on a Hill it plays Defensive Formation every Skirmish.
- **"You may Fall Back in the first Skirmish"** (`fbFirstOK`) does nothing on a Hill.
- **Settlements.** Settlements can be chartered on Hills. Is a Garrison or Sally Forth from a Hill Settlement "on a Hill"? Today `sideTile` decides by the army's own tile.
- **Bandits** never Fall Back anyway, so for them the Hill is pure upside. Intended?
- **Rout** still ends a Battle for the Hill side; only the chosen retreat is gone.
- **Locked Tactics become readable.** Arquebus and Tower Shield + 2H Ranged armies on a Hill have exactly one legal
  Tactic, so the opponent knows it every Skirmish and can counter-pick. That's a real cost on top of losing Fall Back.
- **Outrider Intercept Post** (`renown_data_d10.py:1853`: reveal the opponent's Tactic, and "may Fall Back in the
  first Skirmish") loses its second clause on a Hill.
- **Who is on the Hill.** The board decides by each army's own tile (`sideTile`); with set terrain (Escalation) it's
  the one army in `hillX`. If an attacker moves onto a defender's Hill hex, are both on the Hill (both +1 Initiative,
  both can't Fall Back)?
- **Sieges and Intercepts on a Hill:** a besieger whose army stands on a Hill can't Fall Back from a Sally Forth or
  an Intercept. Intended?
- **Bandit roll inconsistency (fixed Dec 10: the line now points at the Bandit Tactic table):** the Bandit tactic roll text says "a Focused result = Fall Back" while the
  same rule says "Bandits never Fall Back" (`renown_data_d10.py:3874`). Which is it?
- **AI Stall motivation (§4):** an army on a Hill can never meet "Stall", so the motivation should steer it off Hills
  or switch to Survive.

**Testing.** The combat lab has no terrain, and the tournament runs with `NO_FALL_BACK=1`, so it can't see this. Use the
game sims instead: `analyse_sim.py` already records `end` ("fall back") per Battle. Compare Hill-side win rate and
casualties before and after, from existing runs first.

---

## 2. Army and Bandit cards (equipment + Standings)

**Bandit cards** come entirely from the data, so they can be printed ahead of time. One card per Era:
- **Front (normal):** `BANDIT_EQUIPMENT_PER_ERA[era]`
- **Back (Hardcore):** `HARDCORE_BANDIT_EQUIPMENT_PER_ERA[era]`
- **Each side lists:**
  - Retinue to-Strike / Shaking
  - weapon AP / Initiative / keywords
  - shield
  - armour Save
  - the Era's Standing (`BANDIT_ERA_STANDING`) and its combat effects (`STANDING_EFFECTS`): Prowess Established = Parry, Sovereign = Immune Blunder; Cunning Established = opponent Strained, Sovereign = opponent Blunders in Skirmish 1
  - the Bandit Tactic table (`BANDIT_TACTIC_TABLE`)
  - growth per turn (`BANDIT_GROWTH_PER_ERA`)
  - Spoils of War

This is 5 cards (Collapse prints the same as Zenith in Hardcore).

**Army cards** depend on what was Mustered, so there are two options:
- **(a) Blank template card** for the table: Retinue, weapon, shield, armour, ranged boxes to fill in, with the
  Standing effects pre-printed as tick boxes. Cheap, works without the board.
- **(b) Print from the board:** an Army panel button renders that Army's card from `sideCalc` (to-Strike,
  Save, Initiative breakdown, keywords, Standings that apply), using the same layout as the Bandit cards. The values
  stay correct because the board already computes them for Battles.

**Build.** New `references/army_cards.py`, same 80 x 140 mm size as `track_cards.py` (every card one size) and the
`card_icons.py` stat icons (strike / save / initiative / parry already exist). It joins the `build_all_CE.bat` card
step. Option (b) adds a small `army_card.js` that draws the same layout in the board.

**Open:** one card per Era, or one per Retinue type with an Era strip? Do Bandit cards show both
Standing branches (era_standing off = "+2 per 5 Retinues")?

---

## 3. Pacify Rebellion (Inquisitorial Palace) — **Dec 10: Palace only, no new Piety action**

**Built Dec 10:** the Palace innate now ends "…; In Spring: you may remove one Bandit Camp, then gain Faith +1. Its
Treasury is lost." (your full wording, Doubt +1 kept), and its unlock is **Sovereign Piety** only (was + Rising Cunning).
Board: `season_remove_camp` / `camp_treasury_lost` patterns; an Empire Phase row in Spring with a camp picker
(`seasonPacify`, `60_map.js`); the AI removes the biggest camp in its own Province, then an ally's, then anywhere.
Open: a camp whose Bandit Army is out — the Army stays on the map and re-founds its camp if it gets home to an empty hex.

Counterplay to Foster Rebellion. Foster Rebellion (Established Cunning, 1,000 gold) places a camp in a rival's Outlaw
Country; Piety has nothing that removes one. You ruled out a new Piety action (the Piety list is long enough), so
Pacify lives on the Inquisitorial Palace and nowhere else. That makes the Palace the Piety answer to Outlaw Rookery
("In Winter: Endorsed Foster Rebellion").

**Today's Palace** (`renown_data_d10.py:1779`, Monument, Sovereign Piety + Rising Cunning): "Doubt +1; Unlocks Grand
Vizier which uses your Piety Value instead of Cunning; All player actions that cause Doubt are increased by 1." Its
headline effect costs its owner Doubt, and the global Doubt +1 helps whoever is causing Doubt, not necessarily you.

**Your wording (Dec 10):** "In Spring: you may remove one Bandit Camp, then gain Faith +1. Its Treasury is lost."
The Palace keeps its Doubt +1 (the default). Concern: text length next to the Grand Vizier clause.

Full innate as it would read: "Doubt +1; Unlocks Grand Vizier which uses your Piety Value instead of Cunning; All
player actions that cause Doubt are increased by 1; In Spring: you may remove one Bandit Camp, then gain Faith +1. Its
Treasury is lost." (~230 characters; the card prints at 10 pt today, the largest size, so there is room to shrink.)

Ways to shorten:
- Move "uses your Piety Value instead of Cunning" onto the Grand Vizier's own entry, leaving "Unlocks Grand Vizier".
- "Every action that causes Doubt causes 1 more" for the global clause.

**To decide alongside it:** the parked Living Saints reward also clears Outlaw Country in your Province. If both
exist, the Palace is the active, targeted version and Living Saints the permanent, passive one.

**Plumbing:**
- Only the Palace's `innate` text changes in data; no new `ACTIONS` entry.
- Add a registry pattern in `effect_registry.py` for the Spring clause, and a Spring prompt on the board, as the
  Rookery's Winter clause has.
- AI: `59_ai_camps.js` already values camp removal; the Palace's AI value in `55_ai.js` path weights goes up.
- Check with `Simulator/wiring_audit.js`.

**Measure in sims:** camps per seat, the Duress Edict rate, and how often the Palace gets built (before vs after).

---

## 4. Army Motivations (game simulator AI only, for now)

Per your note, this is for the AI in the game sims, not the combat tournament.

**What exists.** `55_ai.js`:
- `aiPickTactic` scores each Tactic with `aiTacticU`, weighted by a stance from `aiTacticStance`:
  `wI` (Initiative), `wD` (damage dealt), `wT` (damage taken), plus a Fall Back bonus when `losing`.
- `aiFallBackAt` (0.3, set by culture in `58_ai_temper.js`) decides when retreating looks good.
- Battle records in the sims already carry `casA` / `casB`, `end`, `win` and the Tactics played.

**Proposal.** Each Army gets a Motivation when Mustered. The default comes from the culture's `AI_TEMPERAMENT`
(a new `motivation` weight list, like `targets`); the per-seat `spread` can vary it. The Motivation reweights the
stance, so the existing tactic picker does the rest:

| Motivation | Goal | Success test (from the sim's Battle record) | Stance change |
|---|---|---|---|
| **Tire** | drain the enemy's Endurance | enemy ends with ≥ **X** Fatigue tokens | wT ↓, prefer Tactic pairings whose matrix cell gives the opponent Strained (`TACTIC_MATRIX` strain) |
| **Stall** | Fall Back successfully | `end == "fall back"` by this side, Retinues > 0 | Fall Back utility ↑ earlier (`aiFallBackAt` ↑), wT ↑ |
| **Survive** | end the Battle with > 0 Retinues | own count > 0 at the end, whatever the result | wT ↑↑, Defensive Formation ↑ |
| **Kill** | collect Spoils of War | `win` and Spoils paid | wD ↑↑, never Fall Back unless losing badly |
| **Sustain** | fight and keep your Retinues | win (or survive) losing ≤ **X**% of starting Retinues | wD and wT balanced, Fighting / Defensive Formation ↑, Fall Back only when losing |

**Where it shows.** `analyse_sim.py` gains a Motivation table: success rate per Motivation, per culture, and the
win-rate cost of each. That tells you whether a Motivation is a real playstyle or just a worse "Kill". Nothing
reaches the rules until the sims show the Motivations are distinct.

**Open questions:**
- Does a Motivation pay off on success (e.g. Renown, Faith, refund), or is it AI flavour only?
- "Sustain" overlaps Survive and Kill. Is the difference "win *and* keep Retinues" or "fight every Skirmish, never Fall Back"?
- Fixed at Muster, or re-chosen per Battle (e.g. Stall when defending a Siege)?
- If idea 1 is built, Stall is impossible on a Hill. That's a nice tension; the AI should avoid choosing a Hill
  with a Stall Army.

---

## 5. Map size by player count (Dec 10: 20×20 standard for 4 players)

**Built Dec 10:** 4 players now play on 20×20 in the board (`60_map.js` `BOARD_SIZE`), the sims (`sim_core.js`) and
`renown-maps.html`. The other player counts are unchanged (3p is now 23×18 = 414 hexes, more than 4p's 400) until the
table above is decided.

**What's there now (three tables that disagree):**
- `renown_data_d10.py` `BOARD_SIZES` (line ~4022) already has **Standard 4p = 20×20**, plus Tight and Campaign rows.
  Nothing reads it.
- The board (`60_map.js` `BOARD_SIZE`, "mirrors renown-maps.html") and the sims (`sim_core.js`) use their own table:
  2p 19×15, 3p 23×18, **4p 26×21** (546 hexes), 5p 29×24, 6p 32×26, 7p 35×28. So every sim so far ran on a 4p map
  about 37% larger than 20×20.
- The data's Standard row isn't monotonic per player (4p 400 hexes = 100 each; 5p 22×18 = 396 = 79 each).

**Proposal: a fixed hexes-per-player budget, with the size presets as multipliers on it.**
20×20 / 4 = 100 hexes per player. Sizes are kept near-square and written out as numbers (no multiplier knob):

| Players | Tight (~75/player) | **Standard (~100/player)** | Campaign (~150/player) |
|---|---|---|---|
| 2 | 13×12 (156) | 15×14 (210) | 18×17 (306) |
| 3 | 15×15 (225) | 18×17 (306) | 22×21 (462) |
| 4 | 18×17 (306) | **20×20 (400)** | 25×24 (600) |
| 5 | 20×19 (380) | 23×22 (506) | 28×27 (756) |
| 6 | 22×21 (462) | 25×24 (600) | 30×30 (900) |
| 7 | 23×23 (529) | 27×26 (702) | 33×32 (1,056) |

**Plumbing:** `BOARD_SIZES` in data becomes the only table. `gen_settlement_board.py` ships it in `DATA`; `60_map.js`
and `sim_core.js` read it (with a Tight / Standard / Campaign pick on the map panel and a `--map-size` sim flag);
`renown-maps.html` follows.

**"Then based on map size": values written as absolute hex distances that may need to follow the preset:**
- `CAPITAL_EDGE_RANGE` 4 (capital within 4 of the edge): on a 15×14 map that's most of the board.
- Range X effects, Movement, Outlaw Country placement, Bandit camp spawn density.
- Imperium (>50% of the Realm's land) is already relative, so it scales on its own.

**Before switching:** a 20×20 4p batch against the 26×21 runs will show the change (more contact, earlier wars), so
compare Battles per game, first war turn and Renown sources.
