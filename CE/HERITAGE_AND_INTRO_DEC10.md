# Heritage rework + rulebook intro — Dec 10 2026 (proposal, nothing built)

Part 1 is the Heritage question (rework, fold in, or drop). Part 2 is a draft of the rulebook's opening pages.
Part 3 is the Duke advanced rules (Fate rolls, Private Actions), from your Dec 10 notes.
Data keys are canonical (`FACTIONS`, "Faction"); the board and books print "Heritage".

**Dec 10 feedback (yours, folded in below):** Breakers of Walls gets your Bane; Patient Court's Bane changes (voting
last is a Monument effect, Whispering Undercroft, and it's good, not a Bane); Peaceful & Inventive gets a stronger
Boon; the set size moves from ~16 toward ~30, since you liked most of today's Heritages as concepts. The Duke and
Private Actions stay, as advanced rules (Part 3).

---

# Part 1 — Heritages

## What's there now (from `renown_data_d10.py`)

| Finding | Count / detail |
|---|---|
| Heritages in the data | 58, of which **29** are `final_cut` |
| Final Heritages that start you with a free Holding ("no Ward, Natural") | **10** |
| …and do nothing else | 3: Battering Ram (Siege Camp), Boundless Steppe (Stable), Gilded Crescent (Inn) |
| Final Heritages with no drawback at all | **12**: Battering Ram, Boundless Steppe, Entwined Crown, Eternal Court, Final Word, Gilded Crescent, Illuminated Order, Iron Faith, Iron Shore, Sacred Throne, Tunnellers, Velvet Hand |
| How each Heritage is described | by Monuments: every entry has a `pair` (2 Monuments) and a `complement` (1 Monument) |
| Culture → Heritage lists | two of them. `CULTURES[*]['factions']` isn't used by the board, names 3 Heritages that don't exist (Crowned Star, Hermit Crown, Illusionists) and 9 that were cut. `CULTURES[*]['mechanic_name']` is what the board reads; it has a typo ("Fiends in Low Places") the board patches with an alias, and lists cut ones |
| Board vs your intent | you said anyone can take any Heritage; by default the board offers only the culture's list, and every Heritage only if a per-device "all" switch is on |
| Rules precedence | "Faction > Monument > Wonder > Standing > …" (Core Principles 2.3) |

So the overlap you're feeling is real, and it's built in. A third of the final Heritages are a head start on a Monument
chain (a free low Holding from the Monument they're `pair`ed with). Another third are plain passives ("Influence +1 per
3 Holdings", "Siege Timer +3") that a Holding could carry just as well.

## Where the line could be

Each layer answers a different question:

| Layer | Answers | Properties |
|---|---|---|
| **Domain / Standing** | *What can you do, and how loudly?* | Grows every turn (1 Domain Point); Authority, Max Influence, unlocks |
| **Monument** | *What are you building toward?* | Earned mid/late game, built in a Settlement, **can be captured**, scores Renown |
| **Heritage** | *How must the table deal with you?* | Fixed from turn 1, public, can't be built, lost or captured |

Domains and Monuments describe your **engine**. Nothing else in the game tells the other players how to **vote on you,
trade with you, or fight you**. In a game where every action is voted on, that's the one identity the other layers
can't supply. That's the case for keeping Heritages, but only that part of them.

**A test for every Heritage:** *could this be a Holding?* If yes (a free building, +Influence, +Faith, a stat), it
belongs in the Holding tree, not on the Heritage card.

## Three options

**A. Rework: every Heritage is a Boon and a Bane (recommended).** Cosmic Encounter style: each one breaks one rule for
you and binds you to another, both public, both about the table rather than your economy.
- Gains: the vote and diplomacy get asymmetry. A new player gets a game plan from one card ("I can't be
  Intercepted, so I trade hard"). The Monument overlap disappears.
- Costs: rewriting ~16–20 cards, re-plumbing their effects in the board and AI, re-running sims.

**B. Drop them.** Cultures (Domains + Monument lists) carry identity alone.
- Gains: one fewer layer to learn, balance or print. The two messy culture lists go.
- Costs: everyone at the table is symmetric in how they're treated. The game loses its best "talk about it" hooks
  (Merchant Republics' trade lock, Sacred Throne's Doubt on aggressors, Velvet Hand's paid Supports).
- Data handling: per your deprecate-don't-delete rule, every entry gets `"deprecated": True`; the board hides the
  picker; the rules chapter and Setup step 3 go.

**C. Fold into cultures.** Each of the 15 cultures gets one fixed Boon/Bane. Fewer cards and no separate pick, but
culture becomes a bigger, locked choice, and you lose mix-and-match. You've said culture → Heritage is only flavour, so
C runs against that.

**My recommendation is A**, all available to everyone. The culture lists shrink to a "suggested"
hint (one list, not two), and the board offers every Heritage with the culture's suggestions on top. If A doesn't
excite you after seeing the samples below, B is cleaner than keeping today's set.

**Dec 10 (later):** you're not in love with all of today's Heritages, and there's a drafted set to review first
(the 29 non-final entries in `FACTIONS`). Converting is on hold until then.

**How many (your Dec 10 note: ~8 per Domain or ~2 per culture, maybe).** Two per culture is ~30, which is about
today's 29 finals, so it means converting the current set rather than cutting it to 16. "8 per Domain" (32) needs a
new `domain` field: Heritages have none today (fields are pair, complement, mechanic, summary, feel, difficulty,
strength, inspiration, final_cut). Either way the Holding-in-disguise ones listed under "Cut or folded" still need a
new Boon/Bane rather than a light edit.

## Design rules for A

1. **Boon + Bane, both public.** The Bane is something other players can see, plan around and exploit.
2. **About other players or table rules.** No starting Holdings, no flat gold / Influence / Faith / stat bonuses
   (those are the Holding tree's job).
3. **Mirrors are best.** "Immune to X, but you can't do X." The same rule cuts both ways, so it's easy to remember.
4. **Points at a game plan.** Each one makes at least one Renown achievement more or less attractive, so the card tells
   you what to aim for.
5. **One per player, chosen at Setup**, open to every culture. Optional draft: deal two, keep one.
6. **Precedence** stays at the top of 2.3 (Heritage > Monument > …), since a Heritage is by design a rule exception.

## Samples (wording is a draft; **X** = a number for you to set)

Mostly converted from today's finals, so the flavour you liked survives. "Today" says where each comes from.

| Heritage (display) | Boon | Bane | Today | Pushes toward |
|---|---|---|---|---|
| **Uncharted Sea Lanes** | Other players can't perform Intercept Caravan on you. | You can't perform Intercept Caravan. | Crimson Tide (drops the free Harbor) | Trade, Wealth |
| **Heart of Trade** | No player may trade unless they hold a Trade Agreement with you, or are At War with you. | You must attempt to sign with each newly eligible player; you can't End Treaty. | Merchant Republics (drops Stone Roads) | Wealth, Imperium via partners |
| **Sacrosanct** | When a player Declares War on you, they and their allies gain Doubt +X. | You can't Declare War (Sacred War only). | Sacred Throne (+ a Bane) | Living Saints, Monuments |
| **Breakers of Walls** | Your Siege Timers are −X. | **(yours)** You can't be in a Defensive Alliance. You must accept a Military Alliance when one is offered. You can't sign a treaty with a player who holds a Citadel. | Battering Ram (drops the free Siege Camp) | Vassalize |
| **Unimpeachable** | Lay Siege on your Settlements has Siege Timer +X. | You and your Alliance can't Declare War or Sacred War. | Iron Throne (drops the free Citadel) | Monuments, Wonder |
| **Scavengers** | You collect Spoils of War whether you win or lose. | You can't Fall Back. | Iron Shore (Raze-Extort clause dropped) | fighting often |
| **Friends in Low Places** | Bandit Camps in your Outlaw Country never target you. | You can't attack Bandit Camps or take their Spoils. | Bandit King (drops the free Nook + camp control) | Duress, Cunning |
| **Patient Court** | Your unspent Influence isn't discarded in the Rest Phase. | **(yours)** When a player asks for your Support on their Edict and you have Influence, you can't Abstain: you must Support or Oppose. | Eternal Court (Zenith Max Influence dropped) | banking Influence, if you farm Influence Holdings |
| **The Decider** | Ignore the Doubt and Influence penalties for being At War. | You can't propose a Peace Treaty; you may only accept one. | Final Word | long wars, Vassalize |
| **Royal Marriage** | Once per game, join an Alliance without unanimous consent. | You can never leave that Alliance or End Treaty with its members. | Entwined Crown (the Faith/Influence bonus dropped) | sharing a side's win |
| **Integrated Arms** | You may Muster Retinues and equipment from your Trade Partners' Holdings. | Your Trade Partners may Muster from yours. | Sublime Gate (+ a mirror Bane) | trade-backed war |
| **Friends in High Places** | When a player Supports your Edict and it passes, they gain Faith +1. | If that Edict is Endorsed, they Extort X gold from you. | Velvet Hand (already a Boon/Bane) | buying votes |
| **Pestilence** | Each bordering player gains Doubt +1 each Empire Phase. | You can't build Apothecary, Infirmary or Hospitaller. | Ashen Vale (the Reach +2 and Poison dropped) | Duress |
| **Wise & Suspicious** | While your Public Order is 1+, your Armies gain Initiative +1 and Steady. | You can't be in an Alliance. | Elder Grove (the self-Doubt dropped) | lone-wolf Renown |
| **Peaceful & Inventive** | **(yours)** You can't be the target of a Declare War while your Public Order is X or higher. | You can't Declare War, join a Military Alliance or perform Cunning actions. | Verdant Kingdom (the gold-per-Craft dropped) | Wealth, Wonder |

**Open points on your three:**
- *Breakers of Walls, "can't be at Peace":* **ruled Dec 10: no treaty with a Citadel holder.**
- *Breakers of Walls, "must accept":* if two Military Alliances are offered in the same Diplomacy Phase, which one?
  The mercenary Heritage today takes the highest Negotiate; the same rule would fit. Note that Defensive Alliances
  only unlock at Zenith (`ERAS`), so that clause bites late.
- *Patient Court:* **ruled Dec 10: minimum spend 1 Influence.** The formal ask step can wait.
- *Peaceful & Inventive:* today's text also bans Holdings that need Prowess or Cunning Standing; my draft dropped it.
  Keep it?
| **Archery is a Way of Life** | Your Ranged Weapons gain +1 to Strike. | Your Armies must carry a ranged weapon and can't use plate or shields. | Yew Heart (drops the free Fletchery) | defensive war |

**Cut or folded** under rule 2 (they're Holdings in disguise): Boundless Steppe and Gilded Crescent (only a free
Holding), Illuminated Order (Influence per Holdings), Tunnellers (free Furnace plus movement; the movement half could
become a Boon if you want a map one), Iron Faith (a Siege Timer passive, now covered by Unimpeachable),
Undying Flame / Pale Throne (Army stat packages: could be Monument innates instead), Dukedom (it's the Duke variant
under another name; it moves to the Advanced Rules, Part 3).

## Plumbing (when you pick A or B)

- **Data:** `FACTIONS[*]` gains `boon` / `bane` text (the card prints them as two lines); `mechanic` becomes `boon + " " + bane`, so every existing reader keeps working. Retired entries get `"deprecated": True`.
- **Cultures:** merge the two lists into one `suggested_heritages` (the 3 phantom names and the typo go); the board shows every Heritage, suggestions first (fixes the default culture lock).
- **Board:** new clauses go through `effect_registry.py` patterns; `Simulator/wiring_audit.js` lists any left unwired (most Banes are flags: "can't Declare War", "must Declare War").
- **AI:** `58_ai_temper.js` already reads Heritage limits (no Alliance, no war); new Banes need the same.
- **Print:** `faction_sheet.py` (cards) and the rules `{{TABLE:factions}}` chapter render from the data.
- **Sims:** one standard batch before/after, comparing Heritage win rates and Renown sources.

---

# Part 2 — Rulebook intro

## What's wrong with the current opening (lines 1–45)

1. **Old terms:** "Pick your Faction", "pursue your Craft" (Craft is now a trade number), "endorsed or condemned"
   for *every* action (Season-phase actions aren't voted any more).
2. **Win condition is out of date:** the Synopsis lists ways to "win" (build a Wonder, hold the gold, Vassalize…). Those are now
   Renown achievements, and the game is won by the side with the most Renown. The "How to Win" section right after
   is correct, so the two disagree.
3. **Promises things the rules don't have:** "the Duke variant" (a GM referee) and "Private Actions / asymmetric
   information" appear only in the intro; no rules section covers them yet. **Dec 10: they stay, as Advanced Rules (Part 3).**
4. **Player count:** "1–7 players (3+ preferred)". The rules do have two-player settings (`TWO_PLAYER_*`), but no
   solo rules. Is it 2–7? (`CLAUDE.md` says 3–7.)
5. **It sells, then stops.** Nothing tells a new player what a turn looks like or what the four Domains are before
   the rules start.

## Draft (reads as printed; on insertion I'd convert terms to the source's canonical words and `{{VAL}}` markers)

> # Introduction
>
> You rule a small Province on the edge of the Realm. Over the coming Seasons you'll grow it into an empire: found
> Villages and raise them into Cities, build Holdings from timber and ore up to great Monuments, trade with your
> neighbours, pray, scheme — and, when words fail, march.
>
> But nothing happens on your word alone. Each turn you issue **Edicts**, your orders to the Realm, and every other
> player votes on them. They spend **Influence** to Support you or Oppose you; an Edict that's **Endorsed** does more,
> one that's **Condemned** costs you. The friends you keep and the favours you owe decide more games than Armies do.
>
> ### What you'll do
>
> - **Grow four Domains.** *Industry* builds, *Prowess* fights, *Cunning* schemes, *Piety* preaches. You gain one
>   Domain Point each turn; as a Domain rises to Rising, Established and Sovereign, your Edicts there grow harder to
>   stop and new Holdings open up.
> - **Follow the year.** Every turn is a Season, and each Season has its own phase: Diplomacy and Piety in Spring,
>   building in Summer, mustering in Fall, scheming in Winter. Each also has its own income, and Winter brings the bill.
> - **Climb the Eras.** As Seasons pass, the Realm moves from Founding to Collapse. Each Era gives everyone more
>   Edicts, Armies and Settlements, and opens war, Alliances and finally Decline.
> - **Play your Heritage.** Your Heritage is who you are to the table: a rule you break and a rule you're bound by.
>
> ### How you win
>
> You score **Renown** for great achievements: completing Monuments and Wonders, being first to a Sovereign Domain,
> great Wealth, Vassalizing a rival, a realm of Living Saints, Imperium over half the Realm, breaking a rival under
> Duress. The game ends when every remaining player stands in one Alliance, or after turn {{VAL:GAME_TURN_LIMIT}}.
> Then each Alliance adds up its members' Renown, and the side with the most wins **together**. Choose your friends
> well: you'll share the victory, or the defeat.
>
> ### This game is for
>
> 1. Groups who want a long, deep game to invest in over an evening or a campaign.
> 2. Players who love negotiation, table talk and shifting alliances as much as the engine.
> 3. Strategy players who want economy, war and politics in one game, where none of them wins alone.
> 4. Groups who want a storyteller: the **Advanced Rules** add a Duke, a referee who runs the world around you
>    and resolves secret Private Actions with a Fate roll.

Then **How to Win (Renown)** and **Game Structure** stay as they are (they're accurate and data-driven).
The Synopsis's four paragraphs are folded into the draft above.

## Decisions I need from you

- Heritage: **A** (rework), **B** (drop) or **C** (fold into cultures)? (Your notes read as A.)
- ~~Intro: cut the Duke variant and Private Actions lines?~~ **Kept (Dec 10): Advanced Rules, see Part 3.**
- Player count to print.

---

# Part 3 — Advanced Rules: the Duke, Fate rolls, Private Actions (your Dec 10 notes)

Nothing here is in the data or rules yet. This records what you said and works out the odds.

## As you described it

- **The Duke** is a referee (GM) seat in the advanced rules. Today the data has it as a Heritage ("The Dukedom",
  mechanic name The Duke: hosts the game, sees all private actions, resolves player actions, runs Bandits). That entry
  would move out of the Heritage list into this chapter.
- **Fate roll:** 2d10 + Authority (corrected Dec 10 from 2d6; the values below are placeholders you'll redo) against a hurdle set by the Standing the action requires:

  | Action requires | Hurdle | Private hurdle (+2) |
  |---|---|---|
  | Untested | 6 | 8 |
  | Rising | 7 | 9 |
  | Established | 8 | 10 |
  | Sovereign | 9 | 11 |

- **Private Action:** written and handed to the Duke **in place of issuing an Edict** (it uses that Edict). It skips
  the Court Phase entirely: no vote, no Support or Oppose, nobody else sees it. The Duke resolves it with a Fate
  roll at the +2 hurdle.

## The odds (2d10; your hurdle values to be redone)

You want it normally distributed. Strictly, 2d10 is triangular (mean 11, SD ≈ 4.06, flat-sided peak), not a bell; 3d10
(mean 16.5, SD ≈ 4.97) is much closer to normal. 2d10 still gives a clear middle, which is most of what matters.

P(2d10 ≥ n):

| n | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| % | 100 | 99 | 97 | 94 | 90 | 85 | 79 | 72 | 64 | 55 | 45 | 36 | 28 | 21 | 15 | 10 | 6 | 3 | 1 |

(n ≤ 11: 1 − (n−2)(n−1)/200; n ≥ 12: (21−n)(22−n)/200.)

What carries over from the 2d6 working:
1. **Only the gap matters while hurdle and Authority both step by 1.** With hurdle = 5 + required rank, you need
   2d10 ≥ 5 − gap in public and 7 − gap in private, where gap = your Authority − the required rank.
   That's 94% public / 85% private at gap 0. With 2d10 the 6/7/8/9 ladder is too easy, so the hurdles need to go up
   roughly 4–5 across the board.
2. **Steps are coarse near the middle.** Each point of hurdle or Authority moves the odds by 8–10 points around 9–13,
   and only 1–3 points at the tails. So *Authority +1* is worth the most when the hurdle sits near 11.
3. If Sovereign actions should feel riskier than Untested ones, the hurdle has to climb faster than Authority does.
4. Still open: is there a degree-of-success read (an Endorsed/Condemned equivalent), or is it pass/fail?
