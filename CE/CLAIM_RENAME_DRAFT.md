# Draft: "Envoy" → "Claim" (for review — nothing built)

Dec 6 2026, third pass: "Will" read awkwardly as a countable unit, so this pass uses **Claim**, a countable noun. "Press a Prowess Claim."
Display only: data keys, data strings and code stay "Envoy"; printed text changes through `NAME_DISPLAY` plus the few rules edits below.
The tables come from running the proposed aliases over the real text, so they show exactly what the build would print.

## Conventions

| Idea | Wording |
|---|---|
| The unit you gain each turn | **Claim** / **Claims**: "gain Claims according to the Era", "1 Claim" |
| Committing one | **press a [Domain] Claim** ("Press a Prowess Claim"); the player doing it is "the player pressing it" (was "sender") |
| Its score | **Authority**; Net Influence prints as **Net Authority** |
| Authority ±X | "changes a Claim's Authority while it's pressed and resolved" |
| The phase | **Court Phase**; first step **Press Claims** |
| Headings | **Pressing a Claim**, **Resolving a Claim**, **Claim Table** |

## Decided so far (from your messages, Dec 6; still a draft)

- Phase name: **Court Phase**. Display only.
- Empire Phase: **gain Claims according to the Era**.
- At Untested **your Authority starts at 1**.
- **Net Influence → Net Authority** everywhere.
- The unit is **Claim**, pressed: this pass, pending your OK.

Both earlier open questions go away with Claim: the Era table prints "1 Claim (2 actions each)" with no data edit, and "a Claim's Authority" covers effects on anyone's Claim.

---

## Rules: direct prose edits (the display layer can't fix this grammar)

| Line | Now | Proposed |
|---|---|---|
| 118 | send all Envoys | press all Claims |
| 139 | then gain the Era's Envoys. | then gain Claims according to the Era. |
| 156 | all players place every Envoy they have | all players press every Claim they have |
| 159 | the sender with the highest Domain value | the player with the highest Domain value |
| 160 | effects that send another Envoy | effects that press another Claim |
| 240 | to perform an action you send an Envoy during the Envoy Phase. Sending costs 1 Envoy, and you must be able to pay the action's cost before you send it. Declare the Domain but not the action — *"I'd like to send a [Domain] Envoy."* | to perform an action you press a Claim during the Court Phase. Pressing costs 1 Claim, and you must be able to pay the action's cost before you press it. Declare the Domain but not the action — *"I press a [Domain] Claim."* |
| 244 | Your Envoy begins at Authority {{VAL:STANDING_RANK.Untested}}, plus | Your Authority starts at {{VAL:STANDING_RANK.Untested}}, plus |
| 256 | at Untested your Envoy starts at | at Untested your Authority starts at |
| 290 | aren't sent as Envoys | aren't pressed as Claims |

## Rules: every Envoy sentence as it would print

Markers (`{{VAL:…}}`, `{{IF:…}}`) are left as in the source. Legacy-only text (lines 117, 152, 293, inside `{{IF:!PHASE_REFORM}}`) is left out.

| Line | Prints as |
|---|---|
| 56 | **Intrigue Phase:**, **Tally Phase:** and **Tally Phase end:** happen in those steps of the Court Phase; |
| 59 | **Authority ±X** changes a Claim's Authority while it's pressed and resolved. |
| 61 | - Capitalized terms (Army, Claim, Standing, Holding, Treaty…) are defined terms — each section closes with a glossary of the terms it introduces, and the Index at the back lists every term with its page numbers. |
| 105 | - **Influence** — the weight you bring to Claim votes: spend it to Support or Oppose other players' Claims (see Actions & Voting). |
| 115 | **Empire Phase**{{IDX:Empire Phase}} — Timers, Empire Phase start, the Season (its effect, income and Extorts; in Winter, tax then the year's {{VAL:SUPPLY_TERM}} and {{VAL:UPKEEP_TERM}}), Bandit Mechanics, Influence & Claims, Public Order. |
| 118 | **Court Phase**{{IDX:Court Phase}} — press all Claims, a Forum,{{ENDIF}} the Intrigue Phase, vote on every Claim, the Tally Phase, then resolve them all (Prowess → Cunning → Piety → Industry). |
| 121 | When the order makes no difference, the players may agree to fight the turn's Battles after every Claim has resolved. |
| 139 | **Influence & Claims** — gain the Era's Influence plus every Influence +X or -X you have (see Influence); then gain Claims according to the Era. |
| 144 | Works actions aren't Claims: there is no Influence and no vote, and each one Passes — it is never Endorsed, Failed, or Condemned. |
| 144 | Industry Claims still perform Industry actions in every Season. |
| 148 | Like a Works action it isn't a Claim: there is no Influence and no vote, and it Passes. |
| 148 | Prowess Claims may still Muster in every Season.{{ELSE}}### Council Phase |
| 154 | ### Court Phase |
| 156 | **Press Claims** — all players press every Claim they have in the Domains of their choice at the same time, then reveal them together. |
| 157 | **Forum** — a brief open discussion of every Claim on the table: who should be Supported, Opposed, or left alone. |
| 159 | Vote on every Claim (see Resolving a Claim): |
| 159 | Prowess → Cunning → Piety → Industry, where within each Domain the player with the highest Domain value has all of their Claims of that Domain voted on, then the next highest, and so on (ties clockwise from the Host). |
| 160 | **Tally Phase**{{IDX:Tally Phase}} — once every Claim has been voted on, resolve Tally Phase effects clockwise from the Host, in this order: |
| 160 | {{IF:TALLY_SUPPORT}}Supports (each its own vote, with its own per-vote limit); then players{{ELSE}}players{{ENDIF}} who cast their votes in the Tally Phase vote on every Claim, in the Vote order; then Endorse effects; then effects that press another Claim (each is voted on at once, with Tally Phase voters last, then resolves with the others). |
| 161 | **Resolve** — once the Tally Phase ends, resolve each Claim in the same order: choose and perform its action according to its net Authority. |
| 163 | *All votes are cast before anything resolves, so At War status (for Opposing Industry Claims) and Treaties are as they stood during the vote.* |
| 172 | **Discard** any unused Claim and Influence tokens. |
| 214 | - Collect {{VAL:STARTING_TREASURY}} Gold, 2 Influence Tokens, and 1 Claim. |
| 217 | - **Two-player games** — there are no Alliances, and players don't vote Influence on each other's Claims: every Claim resolves on its own Authority. |
| 224 | In every Domain you start Untested, at Authority {{VAL:STANDING_RANK.Untested}} and Max Influence {{VAL:STANDING_RANK.Untested}} on its Claims; each Standing you reach there adds the *[Domain] Authority +X* and *[Domain] Max Influence +X* written at that Standing on the domain board. |
| 226 | Each Standing you gain in a Domain raises your Authority and Max Influence on its Claims, so you're harder to oppose there and can oppose others more easily with your Influence. |
| 238 | ### Pressing a Claim |
| 240 | Claims are the currency of actions: to perform an action you press a Claim during the Court Phase. |
| 240 | Declare the Domain but not the action — *"I press a [Domain] Claim."* Claims never target: you choose the action, and its target, only after the Claim passes, so no one knows exactly what will happen until then. |
| 242 | ### Resolving a Claim |
| 244 | Your Authority starts at {{VAL:STANDING_RANK.Untested}}, plus the Authority your Standings in its Domain give (domain board), plus any automatic Authority ±X modifiers. |
| 246 | {{IF:VOTE_BY_DOMAIN}}Then every other player may respond, highest Standing first: by value in the Claim's Domain, highest first (ties clockwise from the Host), with no talking during the vote:{{ELSE}}Then, clockwise from the Host and skipping the sender, every other player may respond, with no talking during the vote:{{ENDIF}} {{RULE:vote}} |
| 248 | - **Support X** — spend X of your Influence to raise the Claim's net Authority. |
| 252 | **You can't vote on your own Claim.** On a single vote, each player may spend up to their Max Influence{{IDX:Max Influence}}: |
| 256 | *Why this is the heart of the game: at Untested your Authority starts at {{VAL:DOMAIN_BOARD.innate_influence_own_envoys.Untested}}, and you can't support it yourself — so it can fail if another player opposes you, and be saved if another supports you. |
| 256 | Unless players back each other, Claims fall to cheap opposition; deciding whose actions to lift and whose to bury is the core of every turn.* |
| 258 | ### Claim Table |
| 270 | **Claims with more than one action.** When the Era gives each Claim more than one action (see Eras), perform each in turn. |
| 270 | Every one is an action of the Claim's Domain, they may target the same player or Settlement, and Prepared X and the endorsed effect apply to each action on its own. |
| 274 | {{TABLE:envoy_outcomes}} |
| 276 | {{GLOSSARY:Claims & Voting}} |
| 290 | {{IF:PHASE_REFORM}}Diplomacy actions aren't pressed as Claims: they happen only in Spring's Diplomacy Phase (see Diplomacy Phase). |
| 589 | {{TERM:Blocked}} An Army gains **Blocked** when a condemned Prowess Claim gives your Armies Strained and it already has Strained, or from an effect that says so. |
| 642 | - When you Lay Siege{{IDX:Lay Siege}} during the Court Phase, track the relevant Siege Timer(s). |

## Data: every live string as it would print (`renown_data_d10.py`)

Glossary, Standings, Holdings / Monuments, Factions and Eras. f-string placeholders are left as in the source.

| Line | Prints as |
|---|---|
| 299 | The political currency: spend it to Support or Oppose Claims. Each Empire Phase you gain your Era's Influence plus every Influence +X or -X you have. |
| 300 | Your Claims of that Domain start at Authority X higher. |
| 301 | Your Max Influence on that Domain's Claims is X higher. |
| 302 | An automatic change to a Claim's Authority from a Holding, Infrastructure or Faction, applied while it's pressed and resolved (once the action and target are chosen, if it depends on them). |
| 304 | On each Claim, every player except the player pressing it, in clockwise order from the Host, must Support, Oppose, or Abstain. No talking during a vote. |
| 305 | Spend X Influence to increase a Claim's Net Authority. |
| 306 | Spend X Influence to decrease a Claim's Net Authority. |
| 310 | The no-talking Court Phase step after the Forum and before the first Vote, when players use their Intrigue Phase effects. |
| 311 | The Court Phase step after every Claim has been voted on and before any of them resolves, when Tally Phase effects happen. |
| 1274 | Faith +1; If your Piety Claim would be Condemned, it Fails instead |
| 1313 | First and second Oppose on your Claim each Court Phase: reduce by 1 |
| 1399 | Influence +1 per Domain you are Rising; Max Influence +1 on every Claim |
| 1406 | Influence +1 per Established Standing; Authority +1 on every Claim |
| 1425 | In Spring: Extort 1000; Intrigue Phase: Authority -1 on one Claim |
| 1451 | Passed Cunning Claims Recoup 500 Gold; Endorsed Cunning Claims Recoup 1000 Gold |
| 1463 | Both Bandit Camps & you have Authority +1 on Cunning Claims; Endorsed Foster Rebellion places a Bandit Camp of 25 Retinues instead |
| 1481 | Influence +1; Extort 500 anytime a player Opposes your Claim |
| 1487 | Extort an additional 500 anytime a player Opposes your Claim; Tally Phase end: if a Cunning Claim you pressed Failed, you may press another Cunning Claim |
| 1493 | Weapons gain Poison; Endorsed Cunning Claims give an additional Doubt +1 to Target |
| 1625 | Reach +3; In Winter, Destabilize every other player's Settlement within your Reach; Whenever a bordering player presses a Claim, it gains Authority -1 |
| 1736 | If your Claim would fail, it passes instead; Each Empire Phase: each non-allied player with a lower Prowess value gains Doubt +2 |
| 1764 | Faith +1; Influence +1 per other player; Intrigue Phase: you may Condemn an At War player's Claim or Endorse an Ally's Claim |
| 1771 | In Fall: you may perform Tithe on each other player with lower Piety; You no longer pay cost for Piety Claims |
| 1840 | You cast all of your votes in the Tally Phase; Intrigue Phase: choose a Claim: the player pressing it must declare the specific action & target they would Perform if it passes (including sub-Actions). If it passes, they must Perform that declared action at the declared target |
| 1987 | Weaker Rivals Gain Doubt, Your Claims Can't Fail |
| 1991 | Faith & Influence Income, Sways Claims for Allies |
| 1992 | Free Piety Claims, Tithes Less Pious Rivals |
| 2017 | Fortify your Province into a stronghold where rivals' Claims lose their force. |
| 2047 | Backs Its Own Prowess Claims, Faster Armies & Sieges, Immune Panic |
| 2050 | Endorses One of Its Own Claims |
| 2137 | Banks Influence; up to 5 per Claim in Zenith |
| 2138 | Your unspent Influence isn't discarded in the Rest Phase. While the Era is Zenith, your Max Influence is 5 on every Claim. |
| 2343 | You begin the game with a Preceptory of the Knight's Templar (no Ward, Natural). When you Declared War via Sacred War, that player takes a Panic Check at the start of every Battle, after lines are formed. While pressing Claims, if you don't have an Army of 25 Knight's Templar, you must press a Prowess Claim; if it passes, you must muster an Army until it holds 25 Knight's Templar Retinues. |
| 2354 | Allies' Claims +1; may spend allies' Influence |
| 2355 | Each player allied with you has Authority +1 on their Claims. Once per Court Phase, you may spend 1 of an ally's Influence, targeting your own Claims if you wish. |
| 2414 | Rewards players who support your Claims |
| 2415 | When a player Supports a Claim you pressed and it passes, they gain Faith +1; if that Claim is Endorsed, they Extort 500 gold from you. |
| 2439 | You can't Declare War and can't be the target of a Declare War action, and you sign an Alliance only as below (the usual Alliance limits don't apply to it). Each Spring Diplomacy Phase you must accept the highest Negotiate that offers you a Military or Defensive Alliance plus gold per turn until the next Spring. Until then you are its mercenary: you must Support each of its Claims with at least 1 Influence. Leaving that Alliance before then puts you At War with it. |
| 2488 | Strong Cunning Claims; Secret Cellar; Prowess Claims always pass; no Alliances, Diplomacy or Renown into Piety; Industry 3 max |
| 2489 | Authority +1 on your Cunning actions targeting a player with Public Order 2 or higher. You begin the game with a Secret Cellar (no Ward, Natural). You can't be in an Alliance or participate in the Diplomacy Phase. A Prowess Claim you press can't fail or be condemned & will instead pass. You cannot put Domain Points into Piety, nor have more than 6 in Industry. |
| 2621 | Cunning Claims gain Authority per Army |
| 2622 | You have Authority +1 on Cunning Claims for each Army you control. |
| 2657 | Muster Limit 25 everywhere; must keep the most Armies or press all Prowess Claims |
| 2658 | Each of your Settlements has a Muster Limit of 25. You must always have the maximum number of Armies; while you don't, you must press all of your Claims in Prowess in the Court Phase. |
| 2717 | Cunning Claims cost nothing; no Industry Claims |
| 2718 | You no longer pay cost for Cunning Claims. You can't press Industry Claims. |
| 2907 | Speed +2; Siege Timer -2; Gain Immune Panic; Intrigue Phase: you may support your own Prowess Claims before other players vote |
| 2925 | Upkeep -4000; Tally Phase: you may Endorse one Claim you pressed |
| 3074 | Indomitable Warmonger: {_rank_step('Prowess', 'Rising')} Influence +2 while at War. Tally Phase: you may Support one of your own Prowess Claims. |
| 3075 | Magister Militum: {_rank_step('Prowess', 'Established')} Players may not Oppose your Industry Claims if your Prowess value is higher. Immune State of Alarm. No longer lose Influence while at War. |
| 3079 | Clandestine Councilor: {_rank_step('Cunning', 'Rising')} Influence +1. Intrigue Phase: target a Claim and a player with a lower Cunning value - that player Abstains that Claim. |
| 3081 | Master Conspirator: {_rank_step('Cunning', 'Sovereign')} Influence +1. Once per Court Phase, if your non-Cunning Claim passes or is endorsed, you may instead perform a Cunning action. |
| 3098 | Sovereign ({_ST['Sovereign']}+). Each Standing past Untested adds Authority and Max Influence on that Domain's Claims, and has its own Domain effects. |
| 3100 | Standings in that Domain give (the Era's rank on Diplomacy Claims). Max Influence +X raises it. |
| 3391 | Per Claim Condemned last turn (Claim Table). |
| 3416 | Read a Claim's Net Authority on the Claim table and carry out the result. |
| 3420 | In the Court Phase, a player may target you with a {EXPOSED_DOMAIN} Claim. If they do, that Claim gains  |
| 3464 | A Claim's starting Authority (from your Standings in its Domain) plus every Support, Oppose and Authority X. It sets the outcome: {_ET['Condemned']} or less Condemned, {_ET['Condemned'] + 1} to {_ET['Failed']} Failed (gain Doubt 1), {_ET['Passed']} to {_ET['Endorsed'] - 1} Passed, {_ET['Endorsed']}+ Endorsed. Each Domain's result per outcome is in the Claim Outcome table. |
| 3470 | Another player's Claim can perform that action targeting you only if its Net Authority is higher  |
| 3902 | {ACTIONS['Build']['cost']} (the Claim action; the Holding then pays Holding upkeep each Winter) |
| 3942 | On each Claim, every player except the player pressing it, highest Standing first: by value in the Claim's Domain,  |
| 4031 | While your Public Order is below {FAITH_FICKLE_PO}, you can't press Piety Claims. |
| 4032 | Unless you are At War with the player pressing it, you can't Oppose an Industry Claim. |
| 5110 | The stage of the game, set by Renown: {', '.join(ERAS)}. It sets Claims, Influence and other limits. |
| 5112 | The first phase of the turn: Timers, Bandits, Influence and Claims, income, {SUPPLY_TERM} and {UPKEEP_TERM}, then Public Order. |
| 5113 | Every player presses their Claims; they are voted on, then resolved Domain by Domain. |
| 5114 | The end of the turn: discard unused Claims and Influence, advance the Season, score Renown and a Domain Point, pass the Host. |
| 5503 | Works actions (Industry), paying each cost. They aren't Claims: no Influence or votes, and each one Passes. |
| 5505 | {MUSTER_PHASE_ACTIONS} Muster action, paying its cost. It isn't a Claim: no Influence or votes, and it Passes. |
| 5520 | Your means of acting: press a Claim in a Domain, and if it passes, choose and Perform an action of that Domain. How many you get, and how many actions each Performs, rise with the Era. |

## Legacy / deprecated (not printed in the live build)

Council Envoy, Personal Envoy and Diplomacy Envoy text (glossary 303, 308, 309, 312, 324, 5511–5514, 5522, 5524; ERAS `envoys` text 2989–2992), and deprecated Factions The Crowned Star (2101), The Hermit Crown (2186), The Illusionists (2476). Proposal: leave untouched.

## Not prose: stays "Envoy"

- Data keys and fields: the `"Envoy"` glossary key, `personal_envoys`, `actions_per_envoy`, `innate_influence_own_envoys`, `TERM_ENVOY_SCORE`, the `envoy_outcomes` table name, the score rewrite (4127–4136).
- `effect_registry.py` matches "Envoy" in data text (45 patterns), which is why the data strings themselves stay unchanged.
- Rule anchors (`sending-an-envoy`, `resolving-an-envoy`, `envoy-resolution-table`, `envoy-phase`) come from the source headings, so links don't break.
- Glossary category key `'Envoys & Voting'` stays; it prints "Claims & Voting".

## How it would be built

`NAME_DISPLAY` entries (longest phrase first) rewrite every printed surface: the board (every text node and tooltip, `90_app.js`), rulebook and wiki (`display_md` / `display_text`), and cards. Then the rules edits above. Checks after: rules check, wiki markers, parity, a screenshot of the Court Phase dock, one card sheet, and a pass over board-only UI strings and AI log lines.

### Proposed `NAME_DISPLAY` entries (38)

| Source phrase | Prints as |
|---|---|
| Every player sends their Envoys; they are voted on | Every player presses their Claims; they are voted on |
| declare a Domain and spend 1 Envoy | press a Claim in a Domain |
| a Cunning Envoy you sent Failed | a Cunning Claim you pressed Failed |
| send all of your Prowess Envoys | press all of your Claims in Prowess |
| You can't send Industry Envoys | You can't press Industry Claims |
| you must send a Prowess Envoy | you must press a Prowess Claim |
| while it's sent and resolved | while it's pressed and resolved |
| you can't send Piety Envoys | you can't press Piety Claims |
| choose an Envoy: its sender | choose a Claim: the player pressing it |
| send another Cunning Envoy | press another Cunning Claim |
| Supports an Envoy you sent | Supports a Claim you pressed |
| A Prowess Envoy you send | A Prowess Claim you press |
| During Envoy Declaration | While pressing Claims |
| send all Prowess Envoys | press all Prowess Claims |
| Envoys lose their voice | Claims lose their force |
| Envoy Resolution Table | Claim Table |
| Envoy Resolution table | Claim table |
| the player sending it | the player pressing it |
| Envoy Outcome table | Claim Outcome table |
| one Envoy you sent | one Claim you pressed |
| Resolving an Envoy | Resolving a Claim |
| an Envoy of yours | your Claim |
| except the sender | except the player pressing it |
| Envoy Declaration | Press Claims |
| Sending an Envoy | Pressing a Claim |
| Envoys & Voting | Claims & Voting |
| sends an Envoy | presses a Claim |
| Declare Envoys | Press Claims |
| send an Envoy | press a Claim |
| envoys Recoup | Claims Recoup |
| Envoy Phase | Court Phase |
| envoys give | Claims give |
| An Envoy's | A Claim's |
| an Envoy | a Claim |
| An Envoy | A Claim |
| Envoy's | Claim's |
| Envoys | Claims |
| Envoy | Claim |
