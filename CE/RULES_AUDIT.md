# Rules audit — RULES_push_simple.md (Nov 18)

Scope: the full rendered rules (prose plus every table, action, glossary, Holding and Heritage, about 24.5k words), build `0.4.9.9.16-d10`, PHASE_REFORM on.
Checks: `--check-rules` shows 0 mismatches and `wiki_markers.py` shows no unresolved markers, so the numbers are in sync. Everything below is about wording, structure and logic, which those checks don't cover.

## Status after the Nov 18 pass

**Fixed:**
- **B6:** Cunning Extorts once, after the action and its target are chosen: 4000 on a Pass, 6000 instead on an Endorse. The Extort now lives only in the Envoy outcomes table.
- **B7:** Expand uses the new tier's build time and stays at 1 while the Era's City limit or Titan of Industry blocks it.
- **B11:** Fatigue "worsens" Morale. The to-Strike glossary no longer says Fatigue Tokens affect Strikes, which matches the sim and the board.
- **B13:** Battle win is defined in Ending a Battle and in the Battle and Fall Back glossary rows. If both sides are wiped out, Rout or Fall Back at once, neither wins. The board and sim now name the other side as winner after a Fall Back, so Spoils of War applies.
- **C:** Yields & Expenditures now has the sub-steps Income → Trade → Upkeep → Extort → Edict check. "Upkeep Phase" is now "Upkeep step", "Winter phase" is now "Winter", and "your next turn" is now "next turn" (Military Alliance).
- **B3:** Demand Tribute and Siege negotiation are written as forced Negotiates.
- **A3, A7:** fixed. Phalanx X wording fixed. The garbled Craft line is replaced.
- **E1:** Core Principles 13–14 moved to Empire Building › Holdings & Mastery Chains. The Wonder race moved into Infrastructure. "Nothing below zero" is now Principle 13.
- **E2:** Domains & Standings now sits before Actions & Voting. The Rising-means-+1 text is folded into Standing Rank.
- **E4:** new Map & Movement chapter (Territory & Terrain, then Movement: Speed and Commanding Presence) before Armies.
- **E8 (GLOSSARY is the source of truth):**
  - Definitions live in `GLOSSARY` and the rules print them with `{{TERM:x}}` / `{{DEF:x}}`. This covers Holding, Mastery Chain, Standing Rank, Domain Point, Presence, Garrison, Blocked, Supply, Seize the Initiative, Outlaw Country, Craft and Wavering Devotion. The wiki now supports `{{DEF:}}`.
  - Glossary rows that copied procedures are cut back to definitions: Intrigue, Tally, Host, Influence, Break check, Panic check, Outlaw Country, Upkeep, Craft, Mastery Chain and Presence.
  - Holdings name the keyword instead of restating it: Gilded Foundry "Gain Gusseted", Buckler School "Gain Guige Strap", Hospitaller "Gain Enduring", Training Grounds "Gain Ranger".

**Still open:** A1, A2, A4–A6, A8, A9, B1, B2, B4, B5, B8–B10, B12, B14–B26, D, E3, E5–E7, E9, E10, F, and Occupy's "end your turn".

**Notes:**
- Joinery keeps its long wording, because the board detects "Buckler with 2H" from that exact text.
- A4: the wiki prints sub-items as written (13.2, 6.3), while the Word file letters them (13b, 6c). Cross-references use the letters.

## Overall verdict

- **Strong:** the "Reading These Rules" conventions, the numbered Core Principles, step-numbered phases, per-section glossaries, and data-driven numbers. The Skirmish procedure and the Envoy/Tally sequence are precise.
- **Weak:**
  1. **PHASE_REFORM residue.** The intro, some tables and some actions still describe the old Council/Diplomacy-Envoy game.
  2. **Rules for one topic are spread across chapters.** This applies to movement, equipment changes, Pillage, trade and Muster.
  3. **Names drift.** The rules refer to steps and phases that don't exist, and mix up names (Upkeep/Supply, Doubt 1/Doubt +1, Crude tier vs the Crude keyword).
  4. **Glossaries copy the rule text** instead of summarising it, and the copies have already started to drift from the rules.

---

## A. Rendering / build bugs (objective)

| # | Where | Problem |
|---|---|---|
| A1 | Bandits › Outlaw Country, Wild zones (md:616) | Renders **"the number of players ÷ 0, rounded down, + 0"**. In the data, `WILD_OUTLAW.count` is `"fill"` with `max: 0`, but the prose is written for `"formula"` mode. The prose needs to follow `count` mode, and `max: 0` needs checking: does it mean no cap, or zero zones? |
| A2 | Wiki only (`wiki_markers.py` table renderers) | Some tables skip the display layer. The wiki shows **"Net Influence"** (net_influence header), **"Man-at-Arms"** (hardcore armaments) and **"The Eternal Sepulchre"** as the Wonder, which collides with the Monument *Eternal Sepulchre*. The docx versions are correct (Net Authority / Warriors / Exalted Basilica). |
| A3 | Skirmish step 5 (md:547) | The display layer turns "Recover" into "Heal", but the lowercase **"unrecovered"** is left as it is. In print it reads "Unsaved, unrecovered Strikes". |
| A4 | Glossary "Root" | Points to **"2.2.13b"**, but the list numbers that clause **13.2**. |
| A5 | `{{SEE:}}` output | Prints doubled parentheses: "(11.1.3.6 (The Skirmish Steps))". |
| A6 | Equipment Tiers glossary › Ranged Weapons | "Unlocked by: **Fletchery** (Hunting Bow, Longbow, Throwing Axe, Crossbow, Throwing Spear, Arquebus)". This comes from Fletchery's "Unlocks Ranged Weapons" line, so every ranged weapon gets credited to Fletchery. |
| A7 | Florentine glossary | "Gain **Two-Handed**". The keyword is **2H** everywhere else. |
| A8 | Holdings table | The **Infrastructure Req** column is "—" on every row. |
| A9 | Bold labels in tables | "Intrigue Phase:  Authority" has a double space after the label, on every labelled effect. |

## B. Contradictions and gaps (flag, design call needed)

| # | Topic | Conflict |
|---|---|---|
| B1 | **Synopsis vs PHASE_REFORM** (md:14, 18) | Says "Every action you want to take has to survive a vote", but Works actions and Spring Diplomacy have no vote, and Industry can only be Opposed while At War. It also lists Wonder, Wealth and the others as ways to "win by", while How to Win says the winner is whoever has the **most Edicts**. It says "1–7 players" where CLAUDE.md says 3–7. It mentions a "Duke variant" and "Private Actions" that the rules never define (only the Duke Heritage hints at them). |
| B2 | **Edict tiebreak** (md:32) | There is no tiebreak when two players have the same Edict count. "Each player may complete each **other** Edict once" is also hard to parse. |
| B3 | **Negotiate outside Spring** | Diplomacy actions are "only in Spring's Diplomacy Phase", yet Resolving a Siege (md:599) says "negotiate now", and Demand Tribute negotiates in the Envoy Phase. |
| B4 | **Lay Siege timing** | The Battle Phase (md:185) says "If a player performed a … Lay Siege Move action this turn, resolve it now". Siege Warfare says a Siege resolves when its Timer reaches 0. |
| B5 | **Envoys never target** (md:238) | The Exposed X glossary says "a player may target you with a Cunning Envoy". |
| B6 | **Cunning pass Extort** | The Envoy outcomes table (Cunning, Passed) already says "Extort 2000 from its target", and every Cunning action repeats "Extort 2000 from its target". It isn't clear whether that's 2000 or 4000 in total. The Endorsed column says "instead". Each action also Extorts from "its target" before it says "Then, choose a player". |
| B7 | **Expand build time** | The Expand action says "otherwise set Build Timer 1". The Settlements table and build-time table give Town 4 / City 6 / Metropolis 8. |
| B8 | **Build action "(usually 1)"** | Untested Holdings take Build Timer 0 (build-time table: Holding 0). |
| B9 | **Garrison size** (md:507) | A Metropolis Garrison is **50** Retinues, but an Army holds up to **25**, and a Garrison "is an Army". |
| B10 | **Muster cost wording** | Muster says "you begin paying their **upkeep**". Armies pay **Supply**, and Supply is per Army (the board agrees), not per Retinue as that line implies. |
| B11 | **Fatigue direction** | Step 7 says "−2 to Morale rolls". The glossary says a token "reduces Morale by 2". Morale is a target where lower is steadier, and you Rout at a modified value of 11 or more. All three phrasings need to point the same way. |
| B12 | **Host pass in Spring** (md:192) | Rest step 2 advances the Season and step 4 then says "unless it's Spring". It's unclear whether that means the Season just entered or the Season just ended. |
| B13 | **Battle "win"** | The rules never define who wins a Battle. Spoils of War, Lasting Legacy, Fleet Anchorage and Scavengers all depend on it, especially after a Fall Back ("a partial success"). |
| B14 | **Endurance** | No starting value or cap is given. The Empire Phase adds +2 each turn with no limit stated. |
| B15 | **Sack** (md:605) | Sack reduces the Settlement by 1 tier, which already removes a Ward because there is one Ward per tier, and then removes a second Ward. The glossary says "Damage the top Holding" where the rule says "Raze". |
| B16 | **Max Settlements / Hamlet** | It isn't clear whether the Hamlet counts toward the Era's Max Settlements (Founding = 2). |
| B17 | **Timer order** | Three different orders appear: the Timers intro, the table, and Empire step 3. Step 3 leaves out **Convert**. |
| B18 | **Terrain: Hill** | Hill appears inside the Grassland row ("+1 Initiative every Skirmish") and again as its own row ("Gains Seize the Initiative"). The hex-type list (md:423) has no Hill. |
| B19 | **Open Country Heritage** | "May charter on Grassland in addition to Hills". The base rule already allows Grassland, with Hills counting, so the Heritage does nothing. |
| B20 | **Move action** | Mentions "While an Army's **Battle or Siege Timer** is active", but there is no Battle Timer. "Move… Then choose one: March / Battle / Lay Siege" reads as if you choose after moving. |
| B21 | **Era gating** | Declare War lists only "Rising Prowess", but the Eras table also requires Ascension. Sign Treaty offers Military and Defensive Alliances with no Era gate (they unlock in Eminence and Zenith). |
| B22 | **Dead Diplomacy residue** | The Envoy outcomes table still has a Diplomacy row, and the Eras table still has a "Diplo Authority" column. Diplomacy actions' "Endorsed: Faith +1" can never trigger, because Diplomacy Phase offers are always Passed. |
| B23 | **Bandits** | Their Authority isn't defined: Domain value is +2 per 5 Retinues, but there's no Standing Rank mapping. "Share the same Renown level as players" has no stated use. The Hardcore Bandit **Lay Siege** has no outcome (Capture or Sack by whom?). |
| B24 | **Equipment change rules** | There are three versions: Yields & Expenditures within Range 0 (Armies), any time during a Muster Timer (Muster), and "any Upkeep step within your Province" (High Quartermaster). |
| B25 | **Armies Overview** | "One piece of equipment of each type (armor, weapon, shield, and Retinue)". This conflicts with carrying a Ranged and a Melee weapon (Ranger) or a 1H and a 2H weapon (Guige Strap), and a Retinue isn't equipment. |
| B26 | Table setup (md:206) | "Set each player's **Standing** … to 1". That is the Domain *value*; the Standing would be Untested. |

## C. Steps and phases that don't exist

The rules name steps the turn structure doesn't have. Either name the sub-steps of Yields & Expenditures, or reword these:

- **"Upkeep step"**: High Quartermaster
- **"Upkeep Phase"**: Deficit and Bankruptcy PO modifiers, Occupy
- **"Extort step"**: Pillage, Destabilize, Papal Palace, Bandit Pillage (md:654). Empire step 6 only says "resolve Extort effects".
- **"Winter phase"**: Destabilize
- **"start of your next turn" / "end your turn"**: Military Alliance, Declare War, Occupy. Players don't take individual turns.

## D. Terminology and notation drift

- **Faith and Doubt notation:** "Doubt 1" (outcomes table, costs), "Doubt +1" (Holdings), "gains Doubt 2" (actions), "gain 3 Faith" (Sacred Preceptory), "Faith 1" (glossary). Pick one form, such as **Doubt +1**.
- **Gold:** "Extort 2000" / "2000 gold" / "500 Gold" / "Gold +500" / "Recoup 0" / Repair's "0 gold" vs Expedite's "None". The Recoup 0 Endorsed lines do nothing.
- **Capitalisation:** army/Army, settlement, range 2, envoys, upkeep, at-war/At War, outlaw country, d10/D10, Panic check/Panic Check, Fatigue token/Token, "Tactic Card".
- **"Crude" means two things:** it's an equipment *tier* (Hunting Bow, Buckler) and also a *keyword* ("can't Parry"). The Equipment Tiers glossary defines Crude as the keyword. Rename one of them.
- **Weapon names:** "2HSpears" and "2HBastard" have no space; the hardcore table has "Spears".
- **Restated keywords drift from the glossary:** Gusseted ("to-Save can't be reduced beyond 10+" vs "a Focused Save succeeds"), Guige Strap (short form on Buckler School), Enduring (restated on Hospitaller), Phalanx ("Hook X of Strikes against your Army is reduced by X" is garbled).
- **"Next to = Range 2"** (md:419) is a trap, because in plain English "next to" means adjacent. Consider dropping the term.
- **Province / Territory / Empire / Realm:** used loosely, e.g. Friends in Low Places "outside your Territory", or Armies "on the Realm".
- **Personal Envoy:** used in the Eras table, Colossus, Black Hold and Heritages, but the Envoy Phase prose never uses the term.

## E. Organisation

1. **Core Principles 13–14 (Mastery Chain, Scope)** are Holding rules. They sit before Holdings, Wards or Settlements have been introduced. Move them to Empire Building › Holdings and keep the Principles universal.
2. **Domains & Standings comes after Actions & Voting**, but voting depends on Standing Rank (md:242 refers forward). Put Standings first, or fold Standing Rank into Resolving an Envoy.
3. **Diplomacy Actions sit under Actions & Voting** even though they're no longer Envoys. Move them to Diplomacy & Treaties next to the Diplomacy Phase.
4. **Movement is spread across four chapters:** Range and Speed (Empire Building › Territory), Presence (under Prowess Actions), March (Move action), Winter/Summer Speed (Seasons). A single **Map & Movement** chapter would collect them.
5. **Pillage has two geometries:** the Prowess action works "within Reach" and Bandits "end adjacent". Pillagers and Raiding Season are a third and fourth reference.
6. **Trade is in four places:** Treaties, Economy › Trade, Empire step 6, Seasons/Spring. The "Who Can Trade" heading is followed by a bold "Who can trade:" line, and the trade_rules table repeats the prose.
7. **Two headings are both "Battle Phase"** (The Turn and Battles & Sieges).
8. **The glossaries copy the rules.** Garrison and Convert are copied word for word, and the Economy glossary repeats all 19 PO bands and modifiers already in the tables above it. Each copy is a chance to drift (B15, Gusseted, Guige Strap already have). Make glossary rows one line plus a *See* reference.
9. **The Heritages table has 58 entries in no order.** Group them by Difficulty or theme, or sort them alphabetically. "Knowledge is Power" has the same Feel as its name. "Arts & Humanities / Hearts & Minds" has two names.
10. **Setup comes after the turn structure.** That's fine for reference use. A one-page "First Game" path (setup, then turn 1) at the front would help new players, and Setup currently refers forward to Hardcore, Outlaw Country, Hamlet and Standings.

## F. Phrasing and legibility hot spots

- **Skirmish step 2 (md:541)** is one sentence with nested parentheses covering Ranged/Melee, Bastard, Guige Strap, Florentine and the Dual Wielded pair. Split it into a sub-list.
- **Skirmish step 3** says "Resolve this taking turns rolling strikes and saves, but do not apply casualties until both sides have fought". That's awkward, and it contradicts step 5's "leave the field at once" unless the reader connects the two. State the simultaneous case once, in one place.
- **"An Army of 25 keeps the remainder in camp"** should read "Retinues beyond the front line and reserve stay in camp".
- **Trade:** "Craft X: Craft Holdings count toward how much income… — any effect that grants Craft +X" is garbled. The point that **the Host's** Craft sets income for both players is the key fact, and it's buried.
- **Pillage action** uses a placeholder-style "[war ends / army leaves Reach / Settlement is besieged]".
- **Small fixes:** "1 Monument Holdings per settlement"; "Choose an *inactive* Settlement Ward" (you mean empty); "Most recent Battle was Won"; "Per other player Army" (other player's); "Weapons gain −1AP"; "&" used in rules text (Heal, Piety Condemned, Reckless); "When you Declared War via Sacred War" (Burning Cross).
- **Winter "Speed −5"** against a base Speed of 5 means Armies can't move in Winter without roads. That's a big rule hidden in a table cell. If it's intended, say it in the Seasons prose.
