# Renown
 A turn-based strategy game of empire building, diplomacy, and domain mastery.

{{TOC}}

# Introduction

You begin as the lord of a single Town at the edge of the Realm. Over the years you'll raise it into an empire: found Villages and grow them into Cities, build Holdings from timber and ore up to great Monuments, trade with your neighbors, pray, scheme and, when words fail, march.

Little of it happens on your word alone. The boldest things you do are **Edicts**, and every other player votes on them. They spend **Influence** to Support you or Oppose you. An Edict that is Endorsed does more; one that is Condemned costs you.

**Renown** is a game for 1–7 players (3+ preferred).

### What You'll Do

- **Raise four Domains.** Prowess fights, Cunning schemes, Piety preaches and Industry builds. As a Domain rises, your Edicts in it are harder to stop and new Holdings open to you.
- **Follow the year.** Every turn is one Season. Trade pays in Spring, Holdings in Summer and taxes in Winter, when the year's bill comes due.
- **Keep the peace at home.** Faith raises your Public Order and Doubt lowers it. Its bands help you or hold you back.
- **Bargain.** Votes, Treaties and deals decide which plans succeed.

### How to Win (Renown)

The game ends when the Last Alliance Standing condition is met (every remaining player is in one Alliance; a Vassal counts with its Suzerain), {{IF:YEAR_TRACK}}after Winter of Year {{VAL:GAME_YEARS}} (turn {{VAL:GAME_TURN_LIMIT}}){{ENDIF}}{{IF:!YEAR_TRACK}}at the end of turn {{VAL:GAME_TURN_LIMIT}}{{ENDIF}}, or as long as players would like. {{IF:!ALLIANCE_BONUS_RENOWN}}Each Alliance that existed at the end of the game then adds up the **Renown** its members have earned from the list below; a Vassal counts with its Suzerain, and a player in no Alliance counts alone (with their own Vassals). The side with the most Renown wins, and every player on it shares the victory. If sides tie for the most, every player on the tied sides shares the victory.{{ENDIF}}{{IF:ALLIANCE_BONUS_RENOWN}}Each player then counts the **Renown** they have earned from the list below. Each member of the largest Alliance gains Renown +{{VAL:ALLIANCE_BONUS_RENOWN}}; if Alliances tie for largest, all their members do. Each player with War Weariness has Renown −{{VAL:WAR_WEARINESS_RENOWN}} ({{SEE:innate-public-order-modifiers}}). The player with the most Renown wins, and players tied for the most share the victory. A Vassal can't win, and its Renown isn't added to its Suzerain's.{{ENDIF}}

{{VAL:EDICT_UNIQUE_RULE}}

{{TABLE:edicts}}

An achievement that requires consecutive turns uses a timer that must advance each turn. If for any reason it doesn't advance, remove the timer until it's restarted.

### Game Structure

A game of Renown runs over many turns, grouped into Eras. Each Era grants bonuses to all players once it becomes active, and an Era becomes active {{IF:YEAR_TRACK}}in the {{VAL:AGE_YEAR_SEASON}} its Year begins{{ENDIF}}{{IF:!YEAR_TRACK}}once the Season count reaches its requirement{{ENDIF}}.{{IDX:Era}}

{{TABLE:eras}}

# Core Rules

## Reading These Rules

A few conventions make every rule in this book read the same way:

- **may** marks something optional. If a rule doesn't say *may*, it's mandatory.
- **can't** and **doesn't** are hard stops (see Core Principle 2).
- Effects are written by *when* they apply: **While X** is always on; **When X** / **At X** happens once, at that moment; an action's **Cost / Effect / Endorsed** happens when you take the action.
- Limits are written by *window*: **Each <Phase>** happens every time that phase does; **Once per <Phase>** can be used once, only during that phase; **Once per turn** can be used once, in any phase — a trigger such as *when an Army ends a Prowess action* fires in whichever phase the Move happens.
- A **bold label** opening an effect names when it happens or the keyword it grants. **Each Empire Phase:** happens every Empire Phase, in its Effects step; **Intrigue Phase:**, **Tally Phase:** and **Tally Phase end:** happen in those steps of the Envoy Phase; **Once per … Phase:** can be used once in that phase. A keyword label (*Ranger:*, *Guige Strap:*) is followed by what the keyword does.
- **Choose one:** marks a set of options from which you pick exactly one.
{{IF:TIER_GEAR}}- When you **perform** an action, pay its normal cost, then do what its description says.
- The **Attacker** is the side that performed the Battle or Lay Siege action. The other side is the **Defender**.
{{ENDIF}}- **You** and **your** mean the player whose Holding{{IF:INFRA_ON}}, Infrastructure{{ENDIF}}{{IF:HERITAGES}}, Faction{{ENDIF}} or Standing it is. Anything **targeting you** also covers what you own — your Settlements, Armies and Holdings.
- **Gain X** with no receiver named: a keyword goes to your Armies; gold, Faith, Doubt and other amounts go to you.
- **Influence +X** gives you X Influence tokens in the Empire Phase, unless it names another time. **Authority ±X** changes an Envoy's Authority while it's sent and resolved. **Max Influence +X** raises how much you may spend on one vote.
- *Italic text is reminder, example, or strategy — it explains the rule but never changes it; the plain-text rule governs.*
- Capitalized terms (Army, Envoy, Standing, Holding, Treaty…) are defined terms — each section closes with a glossary of the terms it introduces, and the Index at the back lists every term with its page numbers.

{{GLOSSARY:Reading the Rules}}

## Core Principles

1. **Granted Power.** Any mechanic not explicitly described doesn't function.

2. **Specific over general.** A more specific rule overrides a general one.
    2.1 *Example: Inquisitorial Palace ≥ Established Cunning > general Cunning rule.*
    2.2 When two effects conflict, the one that says can't (or doesn't) takes precedence over one that says you may or must.
    2.3 When effects from different sources conflict, the higher source wins: {{IF:HERITAGES}}Faction > {{ENDIF}}{{IF:INFRA_ON}}Monument > Wonder > Standing > Infrastructure = Holding > Action{{ELSE}}Monument > Standing > Holding > Action{{ENDIF}} > general rule. Between two effects from the same level, 2.2 decides.

3. **Public information.** All information is public: resources, Domains, Treaties, Armies, Holdings, and Garrisons are known to all players.

4. **Once per turn, same target.** A once-per-turn effect can't be used on the same target twice in a turn.

5. **Active Holdings.** A Holding's effects apply while it's active.

6. **Damaged means inactive.** A Damaged Holding{{IF:INFRA_ON}} or Infrastructure{{ENDIF}} has no effect.

7. **Timer 0 resolves immediately.** Any Timer whose initial value is 0 or less resolves at once.

8. **Do as much as possible.** Follow as much of an effect as you can; ignore any part you can't carry out.

9. **Dice.**
    9.1 If the number a roll needs is modified beyond {{VAL:CAP_THR}}+, the roll automatically fails.
    9.2 You can't re-roll a re-roll, and you can't re-roll a successful roll.
    9.3 {{IF:TIER_GEAR}}An effect that names an Unmodified roll uses the number on the die, before any modifiers.{{ELSE}}Effects that occur on a 1 or {{VAL:FACES}} occur on Unmodified rolls of 1 or {{VAL:FACES}}.{{ENDIF}}

10. **Rounding (denomination of 100).**
    10.1 When a gold amount isn't divisible by 100, round down to the nearest 100, minimum 0.
    10.2 If your Treasury is negative, round up to the nearest 100 instead.

11. **Order of operations.** When adding and multiplying, add all values first, then multiply. If several things multiply against the same sum, add the multiplication values together first.

12. **Equal values.** If one value equals a second, and the second equals a third, then the first and third are equal.

13. **Nothing below zero.** An effect that reduces an amount — income, cost, Influence, Speed, Retinues — stops at 0. *Example: Prosperous can't make your Upkeep negative.* Only your Treasury (see Insolvency) and Public Order (down to {{VAL:PO_MIN}}) go below 0.

## Resources

- **Gold / Treasury** — your spendable wealth. Pays for Actions, Muster recruitment, and the Winter bill ({{VAL:SUPPLY_TERM}} and {{VAL:UPKEEP_TERM}}). Running out triggers Insolvency (see Treasury & Upkeep).
- {{TERM:Domain Point}}
- **Influence** — the weight you bring to Envoy votes: spend it to Support or Oppose other players' Envoys (see Actions & Voting).
{{IF:CLAIM_TERMS}}- **Edicts** — the actions you issue in the Envoy Phase. You gain them each Empire Phase by the Era (see Empire Phase); unused Edicts are discarded in the Rest Phase.{{ELSE}}- **Envoys** — the actions you send in the Envoy Phase. You gain them each Empire Phase by the Era (see Empire Phase); unused Envoys are discarded in the Rest Phase.{{ENDIF}}
{{IF:YEAR_TRACK}}- **Year** — the game lasts {{VAL:GAME_YEARS}} Years of four Seasons. Year 1 is the starting Year set for the Age at Setup, a new Year begins each {{VAL:AGE_YEAR_SEASON}}, and the Year sets the Era. {{RULE:season-count}}{{ENDIF}}{{IF:!YEAR_TRACK}}- **Season count** — how many Seasons the game has run: it rises by {{VAL:RENOWN_PER_TURN}} each Rest Phase as the Season advances, up to {{VAL:RENOWN_MAX}}, and it sets the Era. {{RULE:season-count}}{{ENDIF}}
- **Renown** — the score: earned from the achievements in the Renown table (see How to Win). The side with the most Renown wins.
- **Public Order** — the stability of your realm, raised by Faith and lowered by Doubt. Its band sets ongoing effects (see Public Order).
- **Faith** — devotion, generated mostly by Piety Holdings; each Faith raises your Public Order by 1.
- **Doubt** — instability; each Doubt lowers your Public Order by 1. Some powerful Holdings cost you Doubt; Cunning and Piety actions give it to others.

## The Turn

Each turn runs through four phases in order, then passes the Host and repeats:

1. **Empire Phase**{{IDX:Empire Phase}} — Timers, Effects, Build (1 {{VAL:ERAS.Founding.empire_action}} action each), the Season (its effect, income and Extorts; in Winter, tax then the year's {{VAL:SUPPLY_TERM}} and {{VAL:UPKEEP_TERM}}), {{IF:BANDIT_OPTIONS.bandits}}Bandit Mechanics{{ELSE}}Insurrection{{ENDIF}}, Influence & Envoys, Public Order{{IF:EQUIP_PHASE}}, Equip{{ENDIF}}.
{{IF:PHASE_REFORM}}2. **Season's phase** — each Season has its own, and none is voted: in Spring the **Diplomacy Phase**{{IDX:Diplomacy Phase}} (Diplomacy offers between players){{IF:PIETY_CUNNING_PHASES}}, then the **Piety Phase**{{IDX:Piety Phase}} ({{VAL:PIETY_PHASE_ACTIONS}} Piety action each){{ENDIF}}; in Summer the **Works Phase**{{IDX:Works Phase}} ({{VAL:WORKS_PHASE_ACTIONS}} {{VAL:COUNCIL_DOMAIN}} action each); in Fall the **Muster Phase**{{IDX:Muster Phase}} ({{VAL:MUSTER_PHASE_ACTIONS}} Muster action each){{IF:PIETY_CUNNING_PHASES}}; in Winter the **Cunning Phase**{{IDX:Cunning Phase}} ({{VAL:CUNNING_PHASE_ACTIONS}} Cunning action each), alongside tax and the year's bill.{{ELSE}}; Winter has none.{{ENDIF}}
3. **Envoy Phase**{{IDX:Envoy Phase}} — send all Envoys, the Forum,{{ELSE}}2. **Council Phase**{{IDX:Council Phase}} — a Council vote on a Domain; each player then performs one action of that Domain.
3. **Envoy Phase**{{IDX:Envoy Phase}} — {{IF:CLAIM_TERMS}}issue all Edicts,{{ELSE}}send all Envoys,{{ENDIF}}{{ENDIF}} {{IF:!PHASE_REFORM}}a Forum, {{ENDIF}}the Intrigue Phase, four Court sessions (a vote on each Domain's Envoys), the Tally Phase, then resolve them all ({{IF:!PHASE_REFORM}}Diplomacy → {{ENDIF}}Prowess → Cunning → Piety → Industry).
4. **Rest Phase**{{IDX:Rest Phase}} — cleanup, Armies recover Endurance, Sally Forth, Intercept, advance the Season{{IF:YEAR_TRACK}} (a new Year begins in {{VAL:AGE_YEAR_SEASON}}){{ENDIF}}{{IF:!YEAR_TRACK}} and the Season count{{ENDIF}}, spend one Domain Point, pass the Host.

**Battles** have no phase of their own: a Battle resolves the moment the action or Timer that causes it resolves. When the order makes no difference, the players may agree to fight the turn's Battles after every Envoy has resolved.

**The Host.** One player holds the Host token, and every clockwise order starts with them. The token passes clockwise each Rest Phase. Ties are settled clockwise from the Host unless a rule says otherwise. {{IF:BANDIT_OPTIONS.bandits}}The Host also holds the Bandit Card and resolves Bandit Mechanics. {{ENDIF}}{{RULE:host}}

### Timers

Many actions set a Timer to a number of turns. Each Empire Phase, every active Timer counts down by 1; when a Timer reaches 0 it resolves and is removed (a Timer set to 0 or less resolves immediately). Each action states its own Timer's length — the named types (Build, Repair, Muster, Siege, Sack, Capture, Convert, Truce) are labels for *what* resolves; the rule is the same for all of them.

{{TABLE:timers}}

*(Siege shows "—" in this table because it's computed — see Siege Warfare.)*

### Empire Phase

1. **Timers** — count down every active Timer by 1 (Build, Repair, Truce, Siege, Muster, Sack, Capture, Convert, in that order), then resolve each Timer that reached 0.{{IF:GARRISON_GROWS}} {{IF:MUSTER_FULL}}Garrisons return to full{{ELSE}}Garrisons gain Retinues{{ENDIF}} with the Muster Timers (see Garrisons).{{ENDIF}}
2. **Effects** — resolve every *Each Empire Phase* effect, including Domain Standing effects (see Domain Standings).
3. **Build** — each player may perform 1 {{VAL:ERAS.Founding.empire_action}} action, in every Season and Era, paying its cost as usual. It isn't an Envoy: there is no Influence and no vote, and it Passes.
4. **Season** — apply this turn's Season effect. Then collect the Season's income (each Season has its own, and every bill is paid in Winter; see Treasury & Upkeep): in {{VAL:SEASONAL_ECONOMY.trade_season}}, Trade Income from each Trade Agreement; in {{VAL:SEASONAL_ECONOMY.holding_season}}, Holding income from your Holdings;{{IF:!NEW_ECON}} in Fall, the Holding income of your Holdings in Hamlets and Fall Holding income;{{ELSE}} in Fall, Fall Holding income;{{ENDIF}} in Winter, tax income from each of your Settlements by tier (see Settlements). Gold that names a Season ("In Fall: Gold +X", Fall Holding income) is gained in that Season, and gold gained Each Empire Phase is gained here. In {{VAL:SEASONAL_ECONOMY.bill_season}}, after tax income, pay the year's {{VAL:UPKEEP_TERM}} for your Settlements{{IF:INFRA_ON}} and Infrastructure{{ENDIF}} and each Army's {{VAL:SUPPLY_TERM}}, and any other costs. In every Season, pay any per-turn gold you owe from a Negotiate (see Negotiate).{{IF:DECLINE}} In a turn of Decline, pay its {{VAL:UPKEEP_TERM}} and {{VAL:SUPPLY_TERM}} in every Season (see Decline).{{ENDIF}} Then resolve every Extort effect; one that names a Season ("In Spring: Extort …") resolves only in that Season. {{IF:NEW_ECON}}Then you may pay for Merchant King, and check your side's Reach for Lord of the Realm.{{ELSE}}Then check your Treasury for Merchant King and your side's Reach for Lord of the Realm.{{ENDIF}} If your Treasury is now below 0, you're Insolvent (see Insolvency).
{{IF:BANDIT_OPTIONS.bandits}}5. **Bandit Mechanics** (the Host resolves) — first place new Bandit Camps: a Bandit Foster Rebellion's camp, and {{IF:BANDIT_OPTIONS.spring_spawn}}in Spring the Spring camps{{ELSE}}in Spring of Year {{VAL:ERAS.Ascension.year}} each player's first camp (see Spawning Bandit Camps){{ENDIF}}. Then grow every Bandit Camp by the Era; {{IF:BANDIT_OPTIONS.bandit_armies}}any camp at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues sends out a Bandit Army; {{ENDIF}}Bandit Camps perform Cunning actions; {{IF:BANDIT_OPTIONS.bandit_armies}}Bandit Armies perform Move actions; {{ENDIF}}then check for Uprisings (an Uprising's camp is placed at once). A Bandit Camp grows and acts in the Bandit Mechanics step it's placed in. {{IF:!BANDIT_OPTIONS.spring_mechanics}}In Spring, Bandit Mechanics only places and grows Bandit Camps.{{ENDIF}}{{ELSE}}5. **Insurrection** — check for Insurrections (see Public Order).{{ENDIF}}
6. **Influence & Envoys** — gain the Era's Influence plus every Influence +X or -X you have (see Influence); {{IF:CLAIM_TERMS}}then gain Edicts according to the Era.{{ELSE}}then gain the Era's Envoys.{{ENDIF}}
7. **Public Order** — total every innate Faith / Doubt source in the Public Order tables and adjust your Public Order by the net change. *(Faith and Doubt from actions are applied the moment they're generated; see Public Order.)*
{{IF:EQUIP_PHASE}}8. **Equip** {{RULE:choose-equipment}} — clockwise from the Host, each player chooses one Retinue type and one set of equipment for all their Armies and Garrisons, from what their active Holdings unlock: one weapon, one armor and, unless the weapon is 2H, one Shield, plus what Ranger, Florentine or Guige Strap let them carry. With Ranger, a Ranged Weapon goes beside a Melee Weapon and Shield, or beside a Florentine pair. Everyone can see it, and it lasts until the next Equip step.{{ENDIF}}

{{IF:PHASE_REFORM}}### Works Phase

In Summer, clockwise from the Host, each player performs {{VAL:WORKS_PHASE_ACTIONS}} {{VAL:COUNCIL_DOMAIN}} action, paying its cost as usual. It isn't an Envoy: there is no Influence and no vote, and it Passes — it is never Endorsed, Failed, or Condemned. The Works Phase happens only in Summer. Industry Envoys still perform Industry actions in every Season.

### Muster Phase

In Fall, clockwise from the Host, each player performs {{VAL:MUSTER_PHASE_ACTIONS}} Muster action (Raise or Reinforce; see Prowess Actions), paying its cost as usual. It isn't an Envoy: there is no Influence and no vote, and it Passes. You may pass instead.

{{IF:PIETY_CUNNING_PHASES}}### Cunning Phase

In Winter, clockwise from the Host, each player may perform {{VAL:CUNNING_PHASE_ACTIONS}} Cunning action, paying its cost as usual; the action's Standing requirement still applies. It isn't an Envoy: there is no Influence and no vote, and it Passes. You may pass instead. Cunning Envoys still perform Cunning actions in every Season.

### Piety Phase

In Spring, once the Diplomacy Phase ends, clockwise from the Host, each player may perform {{VAL:PIETY_PHASE_ACTIONS}} Piety action, paying its cost as usual; the action's Standing requirement still applies. It isn't an Envoy: there is no Influence and no vote, and it Passes. You may pass instead. Piety Envoys still perform Piety actions in every Season.{{ENDIF}}{{ELSE}}### Council Phase

1. **Forum** — a brief open discussion of which Domain the Council should choose.
2. **Vote** — no talking. Clockwise from the Host, each player votes for a Domain. The Host's vote breaks a tie; if the Host's vote isn't one of the tied Domains, the Host chooses among them.
3. **Council actions** — clockwise from the Host, each player sends a free Envoy of that Domain, starting with innate Influence equal to their Domain Standing. Council Envoys **auto-Abstain** — other players can't Support or Oppose them, though automatic Authority ±X modifiers still apply — and their net Influence can't be lower than 1, so they can't fail or be Condemned. A passed Council Envoy performs actions of that Domain equal to the Era's Council actions per Envoy (see Eras), paying each action's cost as usual (see Envoy Resolution Table for Endorsed refunds). {{RULE:council-envoy}}{{ENDIF}}

### Envoy Phase

1. **Envoy Declaration** — {{IF:CLAIM_TERMS}}all players issue every Edict they have{{ELSE}}all players place every Envoy they have{{ENDIF}} in the Domains of their choice at the same time. Each player places one card face down per Envoy, then all players reveal together. A Domain card is an Envoy in that Domain; *{{VAL:ENVOY_CARD_DOUBLE}}* is another Envoy in the Domain of a card you placed with it.
2. **Forum**{{IDX:Forum}} — open discussion of every Envoy: who should be Supported, Opposed, or left alone. It is the only talking in the Envoy Phase: from the Intrigue Phase until the last vote is cast, no one discusses the Envoys. {{RULE:forum}}
3. **Intrigue Phase**{{IDX:Intrigue Phase}} — no talking. The Host uses all of their Intrigue Phase effects, then each player clockwise does the same. Each choice is announced and takes effect at once, before the first vote. An action declared in this phase includes every choice within it, such as Raise or Reinforce for Muster. {{RULE:intrigue}}
4. **Vote** — no talking. The court sits in four sessions, one for each Domain (see Court Sessions). Every player takes part in all four.
5. **Tally Phase**{{IDX:Tally Phase}} — once every Envoy has been voted on, resolve Tally Phase effects clockwise from the Host, in this order: {{IF:TALLY_SUPPORT}}Supports (each its own vote, with its own per-vote limit); then players{{ELSE}}players{{ENDIF}} who vote in the Tally Phase vote on every Envoy, in the session order; then Endorse effects; then {{IF:CLAIM_TERMS}}effects that issue another Edict{{ELSE}}effects that send another Envoy{{ENDIF}} (each is voted on at once, with Tally Phase voters last, then resolves with the others). {{RULE:tally}}
6. **Resolve** — once the Tally Phase ends, resolve every Envoy, one Domain at a time in the session order. Within a Domain, players resolve in the order they voted: the player with the highest value in it resolves all of their Envoys, then the next highest, and so on (ties clockwise from the Host). To resolve an Envoy, choose and perform its action according to its net Influence.

### Court Sessions

{{TABLE:court_sessions}}

Hold the sessions in this order, skipping any whose Domain has no Envoys. In each, the player with the highest value in that Domain votes on every Envoy of the session, then the next highest, and so on (ties clockwise from the Host; see Resolving an Envoy). A player whose effect says they vote in the Tally Phase doesn't vote here.

*All votes are cast before anything resolves, so At War status (for Opposing Industry Envoys) and Treaties are as they stood during the vote.*
{{IF:PHASE_REFORM}}
### Diplomacy Phase

The Diplomacy Phase is Spring's phase after the Empire Phase, from the Ascension Era on. This is the only time players take Diplomacy actions. Players make Diplomacy offers to one another, in any order: each offer is a Sign Treaty (name the Treaty) or a Negotiate (see Negotiate). An accepted offer is a Passed Diplomacy action for both players, and the Treaty is signed at once. Each player completes up to {{VAL:ERAS.Ascension.diplomacy_agreements}} agreement in Ascension{{IF:!END_AFTER_ZENITH}} and Collapse{{ENDIF}} and up to {{VAL:ERAS.Eminence.diplomacy_agreements}} in Eminence and Zenith, each with a different player; once you have, your other offers are withdrawn and you can't accept another. End Treaty needs no answer and also uses one. {{IF:!WAR_IN_COURT}}Declare War needs no answer and also uses one.{{ENDIF}}{{IF:WAR_IN_COURT}}Any player may Declare War here, without its Move or its Prowess Standing: it needs no answer and also uses one.{{ENDIF}} You may pass instead. The Diplomacy Phase ends once every player has completed their agreements or passed. Vassals take no part. A Negotiate between allies, or in a Siege, happens outside the Diplomacy Phase and doesn't use an agreement (see Negotiate). This is when players renew the payments and promises that end each Spring. {{IF:PIETY_CUNNING_PHASES}}The Piety Phase follows it.{{ENDIF}} {{RULE:diplomacy-step}}
{{ENDIF}}

### Rest Phase

1. **Discard** any unused Envoy and Influence tokens.
2. **Regain Endurance** — every Army without **Strained** gains +{{VAL:ENDURANCE_REGAIN}} Endurance, then Strained is removed from all Armies. An Army in or besieging a Settlement under Siege stays Strained; if that Siege ends in the next Empire Phase's Timers step, its Armies lose that Strained. *(An Army can immediately regain these effects after losing them, if applicable.)*
3. **Sally Forth** — each player with a besieged Settlement may Sally Forth{{IF:SIEGE_BOTH}} (an Army inside must, at least once before the Siege Timer reaches 0){{ENDIF}}, and besieged and besieger may Negotiate (see Negotiate), Host first, then clockwise; each Sally Forth Battles at once.
4. **Intercept** — clockwise from the Host, each player may Intercept with each of their Armies (see Intercept).
5. **Season** — advance the Season by 1{{IF:YEAR_TRACK}}; moving to {{VAL:AGE_YEAR_SEASON}} begins a new Year{{ENDIF}}{{IF:!YEAR_TRACK}}, and the Season count by {{VAL:RENOWN_PER_TURN}} (it stops at {{VAL:RENOWN_MAX}}){{ENDIF}}.
6. **Domain Point** — gain and spend {{VAL:DOMAIN_POINTS_PER_TURN}} Domain Point.
7. **Change Host** — pass the Host token clockwise.

{{GLOSSARY:Turn & Phases}}

# Seasons

The Realm cycles through four Seasons.{{IDX:Season}} The current Season's effect is applied during the Empire Phase, and the Rest Phase advances the Season by one. Each time the Season changes to {{VAL:AGE_YEAR_SEASON}}, the Year advances by 1.

The Seasons are also the economy's calendar: trade pays in {{VAL:SEASONAL_ECONOMY.trade_season}}, Holdings pay in {{VAL:SEASONAL_ECONOMY.holding_season}},{{IF:!NEW_ECON}} Holdings in Hamlets pay again in Fall,{{ENDIF}} and Winter brings tax income and the year's bills (see Treasury & Upkeep). The game begins in {{VAL:SEASONAL_ECONOMY.start_season}}.

{{TABLE:seasons}}

# Setup

## Table Setup

- Domain Board: {{IF:YEAR_TRACK}}set the Year to 1{{ENDIF}}{{IF:!YEAR_TRACK}}set the Season count to {{VAL:ERAS.Founding.renown}}{{ENDIF}}, set each player's Standing in each Domain to {{VAL:STANDING_THRESHOLDS.Untested}}, set Season to {{VAL:SEASONAL_ECONOMY.start_season}}, and set Public Order to 0.
- {{IF:SHORT_PATHS}}Tactic Decks, Edict cards, Monument track cards, the Combat reference{{ELSE}}Tactic Decks, {{IF:SIMPLE_GEAR}}Retinue Cards{{ELSE}}Equipment & Retinue Cards{{ENDIF}}, Holding Tiles{{ENDIF}}, {{IF:BANDIT_OPTIONS.bandits}}Bandit Camps, {{ENDIF}}and the various tokens.

## Setup Order

1. **Select Map** — choose the Hex Map.
2. **Select Age** — choose an Age and a starting Year within its range (see Ages). Every player starts Rising in that Age's Domain: set that Domain to {{VAL:STANDING_THRESHOLDS.Rising}}. In the Age of Renown, each player chooses their own Rising Domain. Turn 1 takes place in the starting Year.
{{IF:HERITAGES}}3. **Select Faction** — pick a Faction Card (optional for new players).
{{ENDIF}}{{IF:HERITAGES}}4{{ELSE}}3{{ENDIF}}. **Determine Host** — give the Host token{{IF:BANDIT_OPTIONS.bandits}} and the Bandit Card{{ENDIF}} to the most experienced player. If tied, to whoever wants to Host; if still tied, roll off.
{{IF:HERITAGES}}5{{ELSE}}4{{ENDIF}}. **Deploy** — taking turns from the Host, each player places their capital Town on a Hill within Range {{VAL:CAPITAL_EDGE_RANGE}} of the board edge or corner.{{IF:!NEW_ECON}} Then each player places their Hamlet exactly Range {{VAL:HAMLET_RANGE}} from their Town.{{ENDIF}}{{IF:BANDIT_OPTIONS.bandits}} Then each player places their Outlaw Country: its first Territory exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from their Town{{IF:!NEW_ECON}}, and no Outlaw Country Territory within Range {{VAL:OUTLAW_BUFFER_RANGE}} of their Hamlet{{ENDIF}}.{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandits}}{{IF:HERITAGES}}6{{ELSE}}5{{ENDIF}}. **Wild Outlaw Country** — the Host chooses whether the game is Hardcore (see Hardcore) and sets the Bandit Options (see Bandit Options){{IF:WILD_OUTLAW_ZONES}}, then places Wild zones on the parts of the map outside every player's Reach (see Outlaw Country){{ELSE}}; in a Hardcore game, the Host then places its Wild zones (see Hardcore){{ENDIF}}.{{ENDIF}}

### Ages

An Age{{IDX:Age}} sets the starting Year and which Domain every player starts Rising in.

{{TABLE:ages}}

## Player Setup

- Empire Tableau.
- Collect {{VAL:STARTING_TREASURY}} Gold.
- You don't begin the game with any Armies.
- **Starting Holdings** — {{IF:NEW_ECON}}Select {{VAL:SETUP_CAPITAL_PICKS}} different Root Holdings for your capital, each an eligible {{VAL:SETUP_PICK_TEXT}} Holding.{{ELSE}}Select {{VAL:SETUP_CAPITAL_PICKS}} eligible Raw Material Holding for your capital and {{VAL:SETUP_HAMLET_PICKS}} Holding that can start a Hamlet (one whose parent is the Hamlet) for your Hamlet.{{ENDIF}} Starting Holdings are free and begin the game built.
- **Two-player games** — there are no Alliances, and players don't vote Influence on each other's Envoys: every Envoy resolves on its own Authority. A player who Vassalizes the other wins the game alone.
- **Start of Turn 1 check-in** — before the first turn, each player resolves their Empire Phase Effects step: *Each Empire Phase* effects and Domain Standing effects (such as a *Perform …* Standing action), and 1 {{VAL:ERAS.Founding.empire_action}} action (see Empire Phase). Then turn 1 goes to the Rest Phase.

# Domains & Standings

### Domain Standings

Domains are the identity of your character in Renown. Each Rest Phase you gain a Domain Point, which you may spend in any of the four Domains. Each Domain Point raises your Domain value by 1 in that Domain. When your Domain value reaches *{{VAL:STANDING_THRESHOLDS.Rising}}* you become Rising in that Domain, at *{{VAL:STANDING_THRESHOLDS.Established}}* Established, and at *{{VAL:STANDING_THRESHOLDS.Sovereign}}* Sovereign. In every Domain you start Untested, at Authority {{VAL:STANDING_RANK.Untested}} and Max Influence {{VAL:STANDING_RANK.Untested}} on its Envoys; each Standing you reach there adds the *[Domain] Authority +X* and *[Domain] Max Influence +X* written at that Standing on the domain board.

Each Standing you gain in a Domain raises your Authority and Max Influence on its Envoys, so you're harder to oppose there and can oppose others more easily with your Influence. You also gain a unique effect at each Standing that makes it easier to achieve that Domain's objectives. A Standing effect that lets you perform an action (*Perform …*) is one-time: you use it in the Effects step of the next Empire Phase after you reach that Standing (a Standing you start the game with: the Start of Turn 1 check-in). Every other Standing effect applies for as long as you hold that Standing; its *Each Empire Phase* effects resolve in the Effects step.

### Domain Identities & Traits

{{TABLE:domain_board}}

{{GLOSSARY:Domains & Scoring}}

# Actions & Voting

## Action Mechanics

### Sending an Envoy

Envoys are the currency of actions: {{IF:CLAIM_TERMS}}to perform an action you issue an Edict during the Court Phase. Issuing costs 1 Edict, and you must be able to pay the action's cost before you issue it. Declare the Domain but not the action — *"I issue a [Domain] Edict."*{{ELSE}}to perform an action you send an Envoy during the Envoy Phase. Sending costs 1 Envoy, and you must be able to pay the action's cost before you send it. Declare the Domain but not the action — *"I'd like to send a [Domain] Envoy."*{{ENDIF}} Envoys never target: you choose the action, and its target, only after the Envoy passes, so no one knows exactly what will happen until then.

### Resolving an Envoy

{{IF:CLAIM_TERMS}}Your Authority starts at {{VAL:STANDING_RANK.Untested}}, plus{{ELSE}}Your Envoy begins at Authority {{VAL:STANDING_RANK.Untested}}, plus{{ENDIF}} the Authority your Standings in its Domain give (domain board), plus any automatic Authority ±X modifiers. *(These come from your Holdings{{IF:HERITAGES}}{{IF:INFRA_ON}}, Infrastructure,{{ENDIF}} and Faction{{ELSE}}{{IF:INFRA_ON}} and Infrastructure{{ENDIF}}{{ENDIF}}, and apply on their own; you never spend Influence for them.)*{{IF:!PHASE_REFORM}} Diplomacy has no Standing; a Diplomacy Envoy uses the Era's rank instead: Founding {{VAL:ERAS.Founding.rank}}, Ascension {{VAL:ERAS.Ascension.rank}}, Eminence {{VAL:ERAS.Eminence.rank}}, Zenith {{VAL:ERAS.Zenith.rank}}.{{ENDIF}}

{{IF:VOTE_BY_DOMAIN}}Then, in that Domain's session, every other player may respond, with no talking during the vote:{{ELSE}}Then, clockwise from the Host and skipping the sender, every other player may respond, with no talking during the vote:{{ENDIF}} {{RULE:vote}}

- **Support X** — spend X of your Influence to raise the Envoy's net Influence.
- **Oppose X** — spend X of your Influence to lower it.
- **Abstain** — spend nothing.

You spend Influence only when you **Support** or **Oppose**; abstaining is free. **You can't vote on your own Envoy.** On a single vote, each player may spend up to their Max Influence{{IDX:Max Influence}}: {{VAL:STANDING_RANK.Untested}}, plus the Max Influence their Standings in that Domain give{{IF:!PHASE_REFORM}} (on Diplomacy Envoys, the Era's rank){{ENDIF}}. Holdings{{IF:HERITAGES}}, Infrastructure, and Factions{{ELSE}}{{IF:INFRA_ON}} and Infrastructure{{ENDIF}}{{ENDIF}} may raise it (*Max Influence +X*). Unused Influence is discarded in the Rest Phase.

*Each player declares in turn, so the running net Influence is public — later voters can react to it.{{IF:VOTE_BY_DOMAIN}} The strongest in a Domain commit first on every Envoy of its session; the rest of the table answers.{{ENDIF}}*

*Why this is the heart of the game: {{IF:CLAIM_TERMS}}at Untested your Authority starts at{{ELSE}}at Untested your Envoy starts at{{ENDIF}} {{VAL:DOMAIN_BOARD.innate_influence_own_envoys.Untested}}, and you can't support it yourself — so it can fail if another player opposes you, and be saved if another supports you. Unless players back each other, Envoys fall to cheap opposition; deciding whose actions to lift and whose to bury is the core of every turn.*

### Envoy Resolution Table

Add everything together for the net Influence, then read the outcome:

{{TABLE:net_influence}}

Effects that modify a specific action's Influence — including effects on actions targeting a player — apply after the net Influence is totalled, once the action and its target are chosen. They can raise or lower the result: a would-be pass can become a fail, or be Condemned. On a would-be fail, the player may instead perform a different action of the same Domain targeting the same player or Settlement.

{{IF:PREPARED_ON}}{{TERM:Prepared [Action] X}}{{ENDIF}}

When you perform an action, pay its cost (gold or Doubt) and follow the pass effect. If the action is **endorsed**, also perform the Domain's endorsed effect.

**Envoys with more than one action.** When the Era gives each Envoy more than one action (see Eras), perform each in turn. Every one is an action of the Envoy's Domain, they may target the same player or Settlement, and {{IF:PREPARED_ON}}Prepared X and the endorsed effect apply{{ELSE}}the endorsed effect applies{{ENDIF}} to each action on its own.

Each outcome resolves differently by Domain — what Condemned, Failed, Passed, and Endorsed each do:

{{TABLE:envoy_outcomes}}

{{GLOSSARY:Envoys & Voting}}

## Influence

Each Empire Phase, gain the Era's Influence plus every Influence +X or -X you have. Where they are written:

{{TABLE:influence_gain}}

{{COLS:1}}

## Diplomacy Actions

{{ACTIONS:Diplomacy}}

{{IF:PHASE_REFORM}}Diplomacy actions {{IF:CLAIM_TERMS}}aren't issued as Edicts{{ELSE}}aren't sent as Envoys{{ENDIF}}: they happen only in Spring's Diplomacy Phase (see Diplomacy Phase).
{{ELSE}}### Rule: Diplomatic Mission

If your Diplomacy Envoy passes or is endorsed but its action fails, you may send another Envoy in another Domain, resolved in the order it would be resolved alongside other Envoys. A Diplomacy Envoy that fails or is condemned doesn't allow one.
{{ENDIF}}
## Prowess Actions

A Prowess action that uses one of your Armies moves it up to its modified Speed, then does its effect.

{{ACTIONS:Prowess}}

## Cunning Actions

{{ACTIONS:Cunning}}

## Piety Actions

{{ACTIONS:Piety}}

### Rule: Wavering Devotion

{{DEF:Wavering Devotion}}

## Industry Actions

{{ACTIONS:Industry}}

### Rule: Industry of Peace

{{DEF:Industry of Peace}}

{{COLS:2}}

{{GLOSSARY:Actions}}

# Diplomacy & Treaties

### Treaties & Alliances

{{TABLE:treaties}}

**Alliance Rules:**

{{LIST:ALLIANCE_RULES}}

### Negotiate

A Negotiate{{IDX:Negotiate}} is an offer from one player to another. It may hold any mix of the following, in either direction:

- **Gold** — paid at once, and/or an amount paid in every Season step until the next Spring's Diplomacy Phase (a payer who can't cover it owes the rest; see Insolvency).
- **Settlements** — any but a capital, with none of the giver's Armies inside. A Settlement keeps its Holdings when it changes hands (they may exceed their Scope), and any Siege on it ends.
- **Armies** — each adjacent to (or in the Territory of) one of the receiver's Armies or Settlements. An Army that changes hands leaves any Siege it was laying.
- **Treaties** — any the two players could sign now, and any between them to end.
- **A promise** — written down for everyone to see, but not enforced.

If the other player accepts, everything in it happens at once; if they decline, nothing does. Gold owed per turn and promises last until the next Spring's Diplomacy Phase: the last payment is made in that Spring's Season step, then both end. If a promise goes unfulfilled, the affected player may Declare War on the promiser at once, in any phase: it ignores Truce Timers and uses none of their agreements. Treaties signed and Settlements or Armies handed over stay as normal. Players renew a deal by negotiating again. A Negotiate happens:

- in Spring's Diplomacy Phase, as one of that phase's agreements;
- between two players in the same Alliance, once per turn per pair, in any phase (a Vassal counts as its Suzerain's ally);
- in a Siege: the besieged player or the besieger may offer one in any Rest Phase while the Siege lasts, and once more when the Siege Timer reaches 0. If the other accepts, the Siege ends.

### Vassalization

To vassalize a player:

{{IF:VASSAL_CAPITAL_ONLY}}1. **Control** that player's capital Settlement.{{ELSE}}1. **Control** that player's capital Settlement while they Control no other Settlements{{IF:VASSAL_ARMIES_COUNT}} or Armies{{ENDIF}}.{{ENDIF}}

2. At the end of the Rest Phase, return every Settlement you Control that was chartered by that player to that player. You become their Suzerain, and they become your Vassal.

**While Suzerain:**

- The Vassal immediately ends all existing Treaties and inherits every Treaty the Suzerain holds. For the rest of the game the Vassal's Treaties mirror the Suzerain's exactly — any Treaty the Suzerain signs, ends, or has ended for them applies identically to the Vassal. The Vassal counts as being in a military and defensive Alliance with the Suzerain, but has no say in other players joining the Suzerain's Alliances.
- The Vassal can't perform Diplomacy actions and can't be the target of Diplomacy actions, except a Negotiate with a member of its Alliance (see Negotiate).
- The Suzerain collects:
    - In Spring's Season step, after Trade Income, the Suzerain Extorts up to {{VAL:VASSAL_SPRING_EXTORT}} from the Vassal.
    - The first {{VAL:VASSAL_INFLUENCE_TAKE}} Influence the Vassal generates each turn.

{{IF:!VASSALS_FREED}}If the Suzerain is vassalized, both the original Vassal and the Suzerain become Vassals of the new Suzerain, and the new Suzerain gains the benefits of each Vassal.{{ENDIF}}{{IF:VASSALS_FREED}}If a Suzerain is vassalized{{IF:VASSALS_FREED_WEARY}} or gains War Weariness{{ENDIF}}, its Vassals go free, with no Treaties and At War with no one.{{ENDIF}}

{{GLOSSARY:Treaties}}

# Empire Building

## Settlements

Settlements are the primary vehicle of your Empire.{{IDX:Settlement}} They come in tiers: Village, Town, City, and a capital Metropolis. Each tier provides tax income and pays {{VAL:UPKEEP_TERM}} each Winter, and has Settlement Wards that a Holding can fill{{IF:!MUSTER_FULL}}, and a per-turn Muster limit of Retinues{{ENDIF}}. Settling a Village or Expanding a Settlement costs the new tier's unmodified {{VAL:UPKEEP_TERM}} (Cost). {{VAL:SETTLEMENT_REACH_RULE}} {{IF:!ERA_REWORK}}You can't Expand before Ascension. Your Era's Cities limit counts your Cities and your Metropolis together. {{ENDIF}}The values per tier are below:

{{TABLE:settlements}}

### Settlement Wards

{{VAL:WARD_RULE}}

### Chartering Settlements

When you Settle a new Village, place it on Grassland (a Hill counts) that is in your Reach or in the Presence of one of your Armies, at least Range {{VAL:SETTLE_MIN_RANGE}} from every Settlement{{IF:BANDIT_OPTIONS.bandits}}, and at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from any Outlaw Country{{ENDIF}}.

You can't Settle while you Control your Era's Max Settlements (see the Eras table) or more. Every Settlement you Control counts, captured ones included.

### Settlement Reach

{{VAL:SETTLEMENT_REACH_VALUES}} At Reach X, every Territory within Range X of the Settlement is in its Reach. Your Reach is all your Settlements' Reach together. A Territory in more than one player's Reach is Contested.

### Your Capital

Your capital is the Town you Deploy at Setup.{{IF:!NEW_ECON}} Its **Hamlet** is placed *exactly* Range {{VAL:HAMLET_RANGE}} from it at Setup.{{IDX:Hamlet}} A Hamlet isn't a Settlement: whoever Controls your capital Controls your Hamlet.{{ENDIF}}

{{IF:NEW_ECON}}- **Wards:** your capital has {{VAL:CAPITAL_EXTRA_WARDS}} more Wards than its tier, and keeps them if it's Captured.{{ELSE}}- **Hamlet:** {{VAL:SETTLEMENTS.Hamlet.wards}} Wards; no tax income, {{VAL:UPKEEP_TERM}}, Reach or Muster limit. You may only build **Natural** Holdings in it. {{VAL:HAMLET_ONLY_TEXT}} can only be built in a Hamlet.{{ENDIF}}
{{IF:INFRA_ON}}- **Wonders:** are built in your capital and go with it if it's Captured (see Infrastructure).{{ENDIF}}
- **Your capital** can't be destroyed, given in a Negotiate or Converted.
- **Metropolis:** only your capital may Expand to a Metropolis.

## Holdings & Mastery Chains

{{TERM:Pursuit}} The full list is in the Holdings chapter.

{{TERM:Mastery Chain}} {{RULE:mastery-chain}}

1. You may start building a Holding only while you control one complete line of its {{VAL:CHAIN_TERM}}, anywhere in your empire; this is checked only when you start it.
2. A Root Holding has no {{VAL:CHAIN_TERM}} requirement. {{RULE:root}}
3. A Holding placed in the same Settlement Ward as its immediate parent shares that Ward, and the chain can continue upward the same way. Each Holding carries at most one descendant in its Ward.
4. You can't build a Holding onto one whose Build Timer is still active. A Damaged Holding under a Repair Timer can still be built onto.

{{VAL:HOLDING_BUILD_RULE}}

### Scope

Each Holding{{IF:INFRA_ON}} and Infrastructure{{ENDIF}} has a Scope that limits how many of it can exist.

- *Settlement* — one per Settlement (Raw Materials and Roots).
- *Empire* — one per player (every other Holding{{IF:INFRA_ON}} and Infrastructure{{ENDIF}}).
- *Realm* — one per game (Monuments{{IF:INFRA_ON}} and Wonders{{ENDIF}}). A Monument is taken once any player has placed it, including while it's under construction.{{IF:INFRA_ON}} A Wonder is taken only once it's built (see Infrastructure).{{ENDIF}}

{{GLOSSARY:Settlements & Holdings}}

{{IF:INFRA_ON}}
## Infrastructure

Infrastructure is the foundation of your Settlements.{{IDX:Infrastructure}} Each active Infrastructure provides an effect that applies to your entire empire and all its Settlements.

*Example: Wooden Walls defend every one of your Settlements, and a Cathedral gives you {{VAL:INFRASTRUCTURE.Cathedral.empire_bonus}} each turn, however many Settlements you have.*

Infrastructure comes in 5 ascending tiers.{{IDX:Primitive}}{{IDX:Developed}}{{IDX:Sophisticated}}{{IDX:Prodigious}}{{IDX:Wondrous}} Primitive Infrastructure builds the basic blocks of your empire. Developed Infrastructure expands and replaces some Primitive Infrastructure. Sophisticated Infrastructure allows more powerful effects and helps unlock unique Monument Holdings. Prodigious Infrastructure comes next, and Wondrous Infrastructure — the world Wonders — is the highest tier.

Building Infrastructure costs gold by its tier for each Settlement you Control, not counting Hamlets. A Wonder's cost is paid once. The tier also sets the Build Timer:

{{TABLE:infra_tiers}}

To build any Infrastructure, you need at least one active Infrastructure of the tier below it — so Developed needs one Primitive, Sophisticated needs one Developed (and therefore one Primitive), and so on up to Wondrous. *One Tier Primitive* means any one Primitive Infrastructure. Some Infrastructure also names its own requirement on top of this: a Library needs a {{VAL:INFRASTRUCTURE.Library.requirement}}, and a Magistrate's Hall needs a {{VAL:INFRASTRUCTURE.Magistrate's Hall.requirement}}.

Wonders{{IDX:Wonder}} are the Wondrous tier, with Realm Scope: each is built once per game and needs the Infrastructure named in its requirement. They score Renown and have very powerful effects. A Wonder exists inside your capital and can't be Razed or Damaged. Its Renown counts for the player who Controls that capital: if your capital is Captured, its Wonders go with it. Your capital can hold every Wonder, but you build one Wonder at a time: you can't start a Wonder while another of yours is under its Build Timer. A Wonder is taken only once it's built: any number of players may build the same Wonder at once, and the first whose Build Timer resolves takes it; every other build of it is lost. If several resolve in the same Empire Phase, the one whose build began on the earliest turn takes it; if the earliest began on the same turn, each of those Build Timers stays at 1.

The full list of Infrastructure — tiers, build times, {{VAL:UPKEEP_TERM}}, requirements, and effects:

{{TABLE:infrastructure}}

Build times, in turns, by what you're building:

{{TABLE:build_timers}}


{{ENDIF}}
# Economy

## Public Order

Faith and Doubt adjust your Public Order the moment they're generated — each Faith raises it by 1, each Doubt lowers it by 1, applied immediately. Public Order is capped between {{VAL:PO_MIN}} and {{VAL:PO_MAX}}. Bands stack: every band between Neutral and your current value is active, so each step further from Neutral adds its effect to the ones before it. A band's X is its value in the current Era (the Era columns of the table).

**First Doubt of the turn.** Some effects reduce *the first Doubt (or first two) you gain each turn, from any source* — each instance of Doubt uses up one reduction, and each Holding that gives Doubt is its own instance. Because Doubt applies immediately, this is whichever Doubt lands first in the turn — usually your innate modifiers in the Empire Phase, but it can be an opponent's action if that resolves first. Track whether you've taken Doubt yet this turn; the marker resets at the Start of each Empire Phase, before innate modifiers apply.

Your innate Faith and Doubt — from Holdings, {{IF:INFRA_ON}}Infrastructure, {{ENDIF}}and the modifiers below — are checked once each turn during the Empire Phase. Add them all up (after any first-Doubt reductions), apply the net change, then cap the result: at {{VAL:PO_MIN}}, Doubt 6 and Faith 3 net to Doubt 3, and you stay at {{VAL:PO_MIN}}.

{{IF:BANDIT_OPTIONS.bandits}}**Uprising** triggers once per Year, at the first Bandit Mechanics step{{ELSE}}**Insurrection** triggers once per Year, at the first Insurrection step{{ENDIF}} that finds you at {{VAL:PO_MIN}}{{IF:BANDIT_OPTIONS.bandits}}. Its Bandit Camp spawns at once, and grows and acts in that step.{{ELSE}}:

Choose one of your Armies: pay the Era's Army {{VAL:SUPPLY_TERM}} for it (see the Era table; no {{VAL:SUPPLY_TERM}} +X or {{VAL:SUPPLY_TERM}} −X applies), or Disband it. If your Treasury can't pay, that Army is Disbanded. With no Army, nothing happens.{{ENDIF}}

{{TABLE:public_order}}

### Innate Public Order Modifiers

{{TABLE:po_modifiers}}

{{GLOSSARY:Public Order}}

## Treasury & Upkeep

Your Treasury is the gold you Control.{{IDX:Treasury}}{{IDX:Revenue}} Your Revenue comes in by Season, and you pay your bills once a year, in Winter; costs you pay during the turn come out of the same Treasury.

- **{{VAL:SEASONAL_ECONOMY.trade_season}}** — Trade Income from each of your Trade Agreements (see Trade & Income).
- **{{VAL:SEASONAL_ECONOMY.holding_season}}** — all your Holdings gain gold equal to their relevant innate effects.
- **Fall** — Fall Holding income: gold from effects that name Fall ("In Fall: Gold +X").{{IF:!NEW_ECON}} All your Holdings in Hamlets also gain gold equal to their relevant innate effects again.{{ENDIF}}
- **Winter** — tax income from each of your Settlements by tier, then the Winter bill.

**The Winter bill.** In Winter's Season step, after tax income, pay your **Net {{VAL:UPKEEP_TERM}}**:{{IDX:Net Upkeep}}

- **{{VAL:UPKEEP_TERM}}** — each Settlement's {{VAL:UPKEEP_TERM}} by tier (see Settlements){{IF:INFRA_ON}}, plus each active Infrastructure's Winter {{VAL:UPKEEP_TERM}} for each Settlement you Control, not counting Hamlets, and each active Wonder's once (see Infrastructure){{ENDIF}}, minus every {{VAL:UPKEEP_TERM}} −X, never below 0.
- **{{VAL:SUPPLY_TERM}}** — each Army's {{VAL:SUPPLY_TERM}}: the Era's Army {{VAL:SUPPLY_TERM}} (see the Era table), plus every {{VAL:SUPPLY_TERM}} +X, minus every {{VAL:SUPPLY_TERM}} −X that applies to it, never below 0 for that Army.
- **Negotiated gold** — any per-turn gold you owe from a Negotiate.

Holdings pay no {{VAL:UPKEEP_TERM}}. A Settlement being built pays none; one being Expanded pays its current tier's. A Settlement whose tax is taken by Destabilize still pays its {{VAL:UPKEEP_TERM}}.{{IF:INFRA_ON}} Infrastructure only pays while active: none while being built, Damaged, or under repair.{{ENDIF}}

**Mustering** pays up front: raising an Army pays the Era's Army {{VAL:SUPPLY_TERM}} (see the Era table), plus every {{VAL:SUPPLY_TERM}} +X, minus every {{VAL:SUPPLY_TERM}} −X, never below 0. Reinforcing costs nothing.

{{TERM:Supply}}

*Tracking tip: keep a running Winter bill. When you Settle, Expand{{IF:INFRA_ON}}, build Infrastructure{{ENDIF}} or Muster an Army, add its Winter cost; when you lose a Settlement or an Army{{IF:INFRA_ON}}, or Infrastructure is Damaged{{ENDIF}}, subtract it. Each Winter you pay the total, with no recounting.*

### Insolvency

*This is an exception path — skip it until it happens.*

When you can't cover a bill in full, pay what you can and owe the rest: your Treasury goes below 0 by the unpaid amount (a Debt Marker). While it's below 0 you can't spend gold (so you can't choose an action with a gold cost) or be Extorted, and Revenue pays down the debt first. *(If you're Vassalized while in debt, the debt is forgiven and your Suzerain pays your Treasury up to a minimum of 0.)*

If your Treasury is below 0 at the end of the Season step, you're Insolvent: your Public Order is set to {{VAL:PO_MIN}}, even if an effect says it can't go that low{{IF:INSOLVENCY_WIPES_DEBT}}, and your debt is wiped (your Treasury becomes 0){{ENDIF}}. {{IF:BANDIT_OPTIONS.bandits}}An Uprising{{ELSE}}An Insurrection{{ENDIF}} follows in the next step, unless you've already had one this Year (see Public Order).

{{IF:DECLINE}}
### Decline{{IDX:Decline}}

When {{IF:YEAR_TRACK}}Year {{VAL:DECLINE_YEAR}} begins{{ENDIF}}{{IF:!YEAR_TRACK}}the Season count reaches {{VAL:DECLINE_RENOWN}}{{ENDIF}}, the {{VAL:DECLINE_ERA}} Era begins and the realm declines {{IF:DECLINE_FROM_COLLAPSE}}at once{{ENDIF}}{{IF:!DECLINE_FROM_COLLAPSE}}from the next turn{{ENDIF}}. In the Empire Phase of each turn of the Decline in the table below (turn 1 is {{IF:DECLINE_FROM_COLLAPSE}}the turn {{VAL:DECLINE_ERA}} begins{{ENDIF}}{{IF:!DECLINE_FROM_COLLAPSE}}the turn after {{VAL:DECLINE_ERA}} begins{{ENDIF}}), every player pays that turn's {{VAL:UPKEEP_TERM}} once and its {{VAL:SUPPLY_TERM}} once for each Army they hold, at the Season step (every Season, on top of the Winter bill), and gains that turn's Doubt with their innate Public Order modifiers. {{VAL:UPKEEP_TERM}} -X doesn't reduce it. {{VAL:SUPPLY_TERM}} -X beyond an Army's own {{VAL:SUPPLY_TERM}} reduces that Army's Decline {{VAL:SUPPLY_TERM}} by the excess.

{{TABLE:decline}}
{{ENDIF}}

## Trade & Income

### Who Can Trade

**Who can trade:** a player needs a signed Trade Agreement{{IDX:Trade Agreement}}{{IF:INFRA_ON}} and a **Can Trade** effect{{ENDIF}}.{{IF:!TRADE_BORDER}} Players don't need to border to sign or keep one.{{ENDIF}}{{IF:TRADE_BORDER}} You can trade with a player only while you border them or share a Trade Partner with them. While you can't, you can't sign a Trade Agreement with them, and one you already have pays nothing.{{ENDIF}}

{{TERM:Craft}}

**Trade income:** each {{VAL:SEASONAL_ECONOMY.trade_season}}, for each active Trade Agreement, both players gain {{VAL:TRADE_RULES.income_per_craft}} gold for each Craft the two of them have (your Craft + your Trade Partner's Craft).

**When income flows:** an Agreement pays in the Season step of each {{VAL:SEASONAL_ECONOMY.trade_season}} while it's active. One signed in the Diplomacy Phase first pays the next {{VAL:SEASONAL_ECONOMY.trade_season}}; one ended before {{VAL:SEASONAL_ECONOMY.trade_season}}'s Season step pays nothing that year.

{{TABLE:trade_rules}}

### Income Types

- **Taxes:** each Winter, in the Season step of the Empire Phase, gain tax income from each of your Settlements by tier, after modifiers.
- **Trade:** each {{VAL:SEASONAL_ECONOMY.trade_season}}; see above.
- **Holdings:** each {{VAL:SEASONAL_ECONOMY.holding_season}}, gain Holding income in the Season step of the Empire Phase{{IF:!NEW_ECON}}; Holdings in Hamlets pay again in Fall{{ENDIF}}. "Every Season:" income is gained each Empire Phase.

{{GLOSSARY:Treasury & Trade}}

# Map & Movement

## Territory & Terrain

Territory is the smallest unit of land. Range is the distance from one Territory to another, counted in Territories, whatever the terrain. Adjacent is Range 1.

Territories carry modifiers by hex type (grassland, forest, barrens, wetlands, water, mountain). Each starts in no one's Reach; the Settlements you charter bring Territories into yours ({{SEE:settlement-reach}}).

{{TERM:Border}}

{{TABLE:terrain}}

## Movement

{{TERM:Speed X}} {{RULE:speed}}

A Prowess action that uses one of your Armies moves it up to its modified Speed, then does its effect (see Prowess Actions). It can't end a Move on another player's Settlement Ward.

### Rule: Commanding Presence

{{TERM:Presence}}

**Intercept**{{IDX:Intercept}}

1. Once per turn, each of your Armies may Intercept a non-allied Army in your Reach or no one's: when it comes within your Army's Presence, or in the Rest Phase's Intercept step if it's already there.
2. To Intercept, perform a Battle action that targets that Army.
3. The target of a Battle or Lay Siege action can't Intercept the Army performing it.

{{IF:BANDIT_OPTIONS.bandits}}A Bandit Army Intercepts each Army that comes within its Presence (the Host resolves it).{{ENDIF}}

{{GLOSSARY:Map & Range}}

# Armies

### Armies Overview

Armies{{IDX:Army}} are collections of Retinues on the Realm, and are the target of Prowess actions. An Army holds up to {{VAL:ARMY_MAX_RETINUES}} Retinues {{IF:SIMPLE_GEAR}}of a single Retinue type.{{ELSE}}and up to a single piece of equipment of each type (armor, weapon, shield, and Retinue).{{ENDIF}} Raising an Army pays its Muster cost, and each Army pays {{VAL:SUPPLY_TERM}} each Winter (see Treasury & Upkeep).

### Garrisons

{{TERM:Garrison}}{{IDX:Garrison}}

### Mustering

Armies are raised and reinforced with the Muster action (see Prowess Actions).

{{IF:ONE_RETINUE}}All your Armies and Garrisons share one Retinue type and the same equipment, any you've unlocked. {{IF:EQUIP_PHASE}}You choose both in each Empire Phase{{ELSE}}You may change the Retinue type at any time, except during a Battle; you choose equipment at the start of each Battle{{ENDIF}} ({{SEE:choose-equipment}}).{{ELSE}}An Army in your Reach may change to any unlocked {{IF:SIMPLE_GEAR}}{{ELSE}}{{IF:TIER_GEAR}}{{ELSE}}equipment or {{ENDIF}}{{ENDIF}}Retinue type, except during a Battle.{{ENDIF}}

Retinue types — to-Strike and base profile:

{{TABLE:retinues}}

### Blocked Armies

{{TERM:Blocked}} An Army gains **Blocked** when a condemned Prowess Envoy gives your Armies Strained and it already has Strained, when it Sacks a Settlement, or from an effect that says so. *(Besieged Armies can't Move for as long as that lasts; see Siege Warfare. That isn't Blocked.)*

{{GLOSSARY:Army States}}

# Battles & Sieges

## Battles

A Battle is fought as a series of Skirmishes, run through the steps below until one side is wiped out, Routs, or successfully Falls Back. Full keyword detail is in the glossary tables at the end of this section.

### Beginning a Battle

1. **Declare Army** — declare which Army will Skirmish (if more than one is adjacent to either Army in the Battle).

2. **Seize the Initiative** — to determine who has gained Seize the Initiative (Initiative +1 in the first Skirmish), check the terrain and any applicable effects. Otherwise, the player who performed the Battle action gains it. {{RULE:seize}}{{IF:SHORT_PATHS}}

{{IF:TIER_GEAR}}{{IF:!EQUIP_PHASE}}3. **Choose equipment** {{RULE:choose-equipment}} — each Army Equips one weapon, one armor and, unless the weapon is 2H, one Shield from what its owner's active Holdings unlock, plus what Ranger, Florentine or Guige Strap let it carry. With Ranger, a Ranged Weapon goes beside a Melee Weapon and Shield, or beside a Florentine pair. They last for the whole Battle.{{ENDIF}}{{ELSE}}3. **Choose gear** — each Army picks one weapon its owner's active Holdings give, and whether it takes the Tower Shield, if a Holding gives it. Both last for the whole Battle.{{ENDIF}}{{ENDIF}}

### The Skirmish Steps

1. **Form the line.** Each side places up to {{VAL:FRONT_LINE_MAX}} Retinues in its front line — one Strike die each — and may keep up to {{VAL:RESERVE_MAX}} in reserve to replace losses as they fall. An Army of {{VAL:ARMY_MAX_RETINUES}} keeps the remainder in camp; between Skirmishes, camp and reserves refill the front line and reserve to their maximums. {{RULE:form-line}}

{{IF:SIMPLE_GEAR}}2. **Choose Tactics.** Both players secretly pick one Tactic, then reveal together. No one may Fall Back in the first Skirmish.{{ELSE}}2. **Choose Tactics and equipment.** Both players secretly pick one Tactic and, if they have a choice, the equipment they'll use this Skirmish (an Army carrying both a Ranged and a Melee weapon picks one; {{IF:!TIER_GEAR}}a Bastard Sword picks its 1H or 2H profile; {{ENDIF}}an Army with Guige Strap picks its 1H Weapon and Shield or its 2H Weapon (with Florentine, that 2H Weapon may be a Dual Wielded pair of another 1H Weapon); an Army with Florentine may Dual Wield its 1H Melee Weapon instead of using its Shield), then reveal together. No one may Fall Back in the first Skirmish. Only Equipped gear counts; {{IF:TIER_GEAR}}a weapon marked One-Shot can't be Equipped later in the Battle, and a 2H weapon can't use a Shield{{ELSE}}One-Shot and 2H limit what you can Equip{{ENDIF}}.{{ENDIF}}

3. **Initiative.** Add your Initiative bonuses from Tactics, {{IF:SIMPLE_GEAR}}your Army's Initiative{{ELSE}}weapon profiles{{ENDIF}} and any other source, to a maximum of +{{VAL:INITIATIVE_MAX}}, then subtract your penalties. Initiative has no minimum. The higher Initiative Strikes first this Skirmish. If tied, both armies strike simultaneously. Resolve this taking turns rolling strikes and saves, but do not apply casualties until both sides have fought. At {{VAL:INITIATIVE_MIN}} or lower you Blunder — your to-Strike is {{VAL:BLUNDER_THR}}+ regardless of modifiers. {{RULE:initiative}}

4. **Strike.** The side with the higher Initiative rolls a D{{VAL:FACES}} for each front-line Retinue, applying its modifiers. It Strikes on a Modified roll ≥ its to-Strike number (Levy {{VAL:RETINUES.Levy.to_hit}}+, Man-at-Arms {{VAL:RETINUES.Man-at-Arms.to_hit}}+, Marines {{VAL:RETINUES.Marines.to_hit}}+, Sergeant {{VAL:RETINUES.Sergeant.to_hit}}+, Knight Templar {{VAL:RETINUES.Knight Templar.to_hit}}+). An Unmodified {{IF:TIER_GEAR}}{{VAL:DEADLY_THR}}+{{ELSE}}{{VAL:FOCUSED_THR}}{{ENDIF}} may trigger Cleave, Deadly, or Destroy Shield. {{RULE:strike}}

5. **Defend.** For each Strike, a defender with Parry may Parry (D{{VAL:FACES}}, {{VAL:PARRY_BASE}}+ cancels; an Unmodified {{IF:TIER_GEAR}}{{VAL:RIPOSTE_THR}}+{{ELSE}}{{VAL:RIPOSTE_THR}}{{ENDIF}} Ripostes if the defender has Riposte), then Saves (a Modified roll: D{{VAL:FACES}}{{IF:SIMPLE_GEAR}} + the attacker's AP ≥ your Save{{ELSE}}, lowered by the weapon's AP and raised by the shield's bonus, ≥ the armor value{{ENDIF}}), then a defender with Recover may Recover (after a failed Save, a final D{{VAL:FACES}} ≥ the Recover value). Strikes that aren't Parried, Saved or Recovered are casualties, and leave the field at once; reserves then fill the gaps in the front line. Then the other side takes its Panic check if it owes one ({{SEE:panic}}), and Strikes with the Retinues now in its front line, and is defended against, the same way, if able. {{RULE:defend}}

6. **Panic check.** A side that has taken {{VAL:PANIC_CASUALTY_THRESHOLD}} or more casualties this Skirmish (Strikes that were Recovered count toward it{{IF:!TIER_GEAR}}, unless it has Enduring{{ENDIF}}) takes a Panic check: roll its Morale, {{VAL:MORALE_DICE_MAX}} dice; failures are casualties. The side Struck first takes it at once — when its casualties have left the field, before it Strikes back — and if it Routs, it doesn't Strike back. Otherwise (the side that Struck first, or both sides when they Strike simultaneously) it is taken after both sides have Struck. A side takes at most one Panic check each Skirmish. A check ever modified to {{VAL:ROUT_THR}} or more Routs the whole Army. {{RULE:panic}}

7. **Fatigue.** Each side that fought loses 1 Endurance; a side at 0 Endurance is Fatigued. Each Fatigued side's field then takes a Break check — roll {{VAL:MORALE_DICE_MAX}} D{{VAL:FACES}}, each ≥ its modified Morale value; failures are casualties, and a Break check never triggers a Panic check — and then gains a Fatigue token: each token worsens that Army's Morale by {{VAL:FATIGUE_MORALE}}; tokens stack and last until the Battle ends. A check ever modified to {{VAL:ROUT_THR}} or more Routs the whole Army. {{RULE:fatigue}}

8. **End the Skirmish.** Both sides first finish applying casualties, their Panic checks and their Break checks; only then is the winner decided. The Battle ends if a side is wiped out, Routs (modified Morale {{VAL:ROUT_THR}}+), or successfully Falls Back. Otherwise refill the lines and begin the next Skirmish. {{RULE:end-skirmish}}

### Ending a Battle

You win a Battle when your opponent is reduced to 0 Retinues, Routs, or successfully Falls Back. This does not apply if your Army is reduced to 0 Retinues, Routs, or successfully Falls Back.

1. **Clean up** — remove all Fatigue tokens.
2. **Spoils of War** — the player who won Extorts {{IF:SPOILS_MODIFIED}}the losing Army's {{VAL:SUPPLY_TERM}} (see Treasury & Upkeep){{ENDIF}}{{IF:!SPOILS_MODIFIED}}the Era's Army {{VAL:SUPPLY_TERM}}{{ENDIF}} from the losing player.{{IF:BANDIT_OPTIONS.bandits}} Against Bandits, see Attacking a Bandit Camp.{{ENDIF}}

### Tactic Matrix

{{TABLE:tactic_matrix}}

{{GLOSSARY:Battle Structure}}

{{GLOSSARY:Equipment Keywords}}

{{GLOSSARY:Loadout Unlocks}}

## Siege Warfare

- When you Lay Siege{{IDX:Lay Siege}} during the Envoy Phase, track the relevant Siege Timer(s).
- When a Siege Timer reaches 0, resolve the Siege before the Rest Phase: negotiate, then Battle if needed, then Capture or Sack.

### Siege Timer

A Siege Timer is the sum of the besieged Settlement's defenses minus the attacker's Siege effects, to a minimum of {{VAL:SIEGE_CALCULUS.Lay Siege.floor}} (no maximum). Every source below stacks{{IF:INFRA_ON}} — Wooden Walls and Stone Walls both count{{ENDIF}}.

{{TABLE:siege_calculus}}

### Beginning a Siege

1. Perform a Lay Siege action: end with your Army adjacent to another player's Settlement you're At War with, or to any of its Wards.

2. Your Army must stay there for the Siege Timer and can't take other actions. In each Rest Phase while the Siege lasts, the besieged player may Sally Forth, and either of you may offer the other a Negotiate; if it's accepted, the Siege ends. If the besieged player loses a Sally Forth Battle, {{IF:SIEGE_BOTH}}the Siege goes on while another Army or Garrison inside hasn't Battled you; otherwise it{{ELSE}}the Siege{{ENDIF}} resolves at once in your favour (see Resolving a Siege).

3. If you're attacked while sieging and you Fall Back, the Siege is broken and the Siege Timer is removed from play.

4. While a Settlement is besieged: it can't count Holdings toward Craft X; its Armies gain **Strained** and can't perform Prowess actions, though they may **Sally Forth** in the Rest Phase; Timers targeting the Settlement don't count down; and Industry actions can't target it.

### Resolving a Siege

When a Siege Timer reaches 0:

1. The besieger and the besieged player may each make one more Negotiate offer, the besieged player first; if either is accepted, the Siege ends.

2. If no deal is made{{IF:SIEGE_BOTH}}, Battle the Garrison inside at once, after any Army inside that hasn't Sallied Forth in this Siege.{{ELSE}} and there's an Army or Garrison inside, Battle at once.{{ENDIF}}

3. If the besieging player wins{{IF:SIEGE_BOTH}} every Battle{{ENDIF}}, or there's no {{IF:SIEGE_BOTH}}one left to Battle{{ELSE}}eligible Army or Garrison{{ENDIF}}, choose one:
    - **Capture:**{{IDX:Capture}} set a Capture Timer {{VAL:TIMERS.Capture Timer.default}}. When it resolves, the Settlement comes under your Control, its previous controller gains Doubt +{{VAL:CONQUEST_DOUBT}} and you gain Doubt +{{VAL:CONQUEST_ATTACKER_DOUBT}} — {{IF:INFRA_ON}}it receives your active Infrastructure effects, and {{ENDIF}}you gain its Holdings, tax income, and Reach. Its Monuments' Renown {{IF:INFRA_ON}}(and, for a capital, its Wonders' Renown) {{ENDIF}} now counts for you. A Capture may take you over your Era's Max Settlements (see Chartering Settlements).
    - **Sack:**{{IDX:Sack}} Raze the top-most Holding of each Ward in the Settlement, Extort {{VAL:SACK_EXTORT_PER_TIER}} per Settlement tier; reduce the Settlement by 1 tier; its controller gains Doubt +{{VAL:CONQUEST_DOUBT}}. A Sacked Village is Destroyed instead: it, its Holdings and its Wards leave play. Its controller removes all Holdings from one Settlement Ward of the sacking player's choice, then removes that Ward from play. Unless it was Destroyed, set a Sack Timer {{VAL:TIMERS.Sack Timer.default}}: the Settlement can't be besieged again until it resolves. Your Army gains Blocked and Strained.

### Breaking off a Siege

When a Siege ends any other way (a Negotiate is accepted, a Peace Treaty is signed, or your Army loses a Battle or Falls Back) and your Army survives, it stays where it is. It can be Intercepted like any other Army (see Commanding Presence).

{{GLOSSARY:War}}

{{IF:BANDIT_OPTIONS.bandits}}
# Bandits

### Outlaw Country

{{TERM:Outlaw Country}}

Outlaw Country is counted by Territory, and each Territory holds at most one Bandit Camp. {{IF:WILD_OUTLAW_ZONES}}Setup places it in two ways; after Setup, all Outlaw Country works the same. {{ENDIF}}Each player starts the game with {{VAL:OUTLAW_COUNTRY_START}} Outlaw Country Territories.

- **Your Outlaw Country (Deploy):** demarcate {{VAL:OUTLAW_COUNTRY_START}} Territories in your Reach, each within Range 1 of at least one other Outlaw Country Territory and at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from any Settlement — the first exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from your Town{{IF:!NEW_ECON}}, and none within Range {{VAL:OUTLAW_BUFFER_RANGE}} of your Hamlet{{ENDIF}}. If that's not possible, place them Range 2 from your capital Settlement.
{{IF:WILD_ZONES_FORMULA}}- **Wild zones (last Setup step):** the Host places Wild zones on the parts of the map outside every player's Reach — the number of players ÷ {{VAL:WILD_OUTLAW.per_players}}, rounded down, + {{VAL:WILD_OUTLAW.plus}}. Each is {{VAL:OUTLAW_COUNTRY_START}} connected Territories, none on mountain or water Territory, at least Range {{VAL:WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:WILD_OUTLAW.spacing}} from every other Outlaw Country zone.
{{ENDIF}}{{IF:WILD_ZONES_FILL}}- **Wild zones (last Setup step):** the Host places Wild zones on the parts of the map outside every player's Reach{{VAL:WILD_OUTLAW_CAP_TEXT}}. Each is {{VAL:OUTLAW_COUNTRY_START}} connected Territories, none on mountain or water Territory, at least Range {{VAL:WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:WILD_OUTLAW.spacing}} from every other Outlaw Country zone.
{{ENDIF}}
An Outlaw Country Territory in no player's Reach belongs to no one: its camp {{IF:BANDIT_OPTIONS.bandit_armies}}spawns and grows, but takes no action until it's in a player's Reach; a camp that grows into a Bandit Army Marches like any other.{{ELSE}}grows, but takes no action until it's in a player's Reach.{{ENDIF}}

{{IF:BANDIT_OPTIONS.outlaw_clearable}}**Clearing Outlaw Country.** When you destroy the Bandit Camp on an Outlaw Country Territory, that Territory is no longer Outlaw Country.{{ELSE}}**Outlaw Country stays.** Destroying the Bandit Camp on an Outlaw Country Territory leaves the Territory open: it's still Outlaw Country, and a new camp can be placed on it.{{ENDIF}}

{{IF:BANDIT_OPTIONS.outlaw_grows}}**New Outlaw Country.** A player who places a new Outlaw Country Territory (see Spawning Bandit Camps) places it at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from every Settlement, either adjacent to their Outlaw Country or exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from their capital Settlement.

{{ENDIF}}### Spawning Bandit Camps

Every new Bandit Camp has {{VAL:BANDIT_CAMP_START}} Bandits (Retinues) and {{IF:BANDIT_CAMP_GOLD}}{{VAL:BANDIT_CAMP_GOLD}} gold in its Treasury{{ELSE}}an empty Treasury{{ENDIF}}. An open Territory is an Outlaw Country Territory with no Bandit Camp on it.

{{IF:BANDIT_OPTIONS.spring_spawn}}- **Spring:** in the Empire Phase each Spring, each player places one Bandit Camp on an open Territory of their Outlaw Country. If none is open, {{IF:BANDIT_OPTIONS.outlaw_grows}}they place a new Outlaw Country Territory instead; its camp comes the next Spring.{{ELSE}}they place no camp.{{ENDIF}} Each Wild zone gains one Bandit Camp on an open Territory{{IF:BANDIT_OPTIONS.outlaw_clearable}}; a cleared Wild Territory doesn't return{{ENDIF}}.{{ELSE}}- **Ascension:** in Spring of Year {{VAL:ERAS.Ascension.year}}, as Ascension begins, each player places {{VAL:BANDIT_SETUP_CAMPS}} Bandit Camp on an open Territory of their Outlaw Country, and each Wild zone gains {{VAL:BANDIT_SETUP_CAMPS}}. There are no Bandit Camps before that, and none spawn in any other Spring.{{ENDIF}}
- **Uprising:** each of its camps goes on an open Territory of your Outlaw Country; if none is open, {{IF:BANDIT_OPTIONS.outlaw_grows}}place a new Outlaw Country Territory and the camp on it.{{ELSE}}that camp isn't placed.{{ENDIF}}
- **Foster Rebellion:** {{IF:BANDIT_OPTIONS.outlaw_grows}}places a new Outlaw Country Territory and its camp together{{ELSE}}places its camp on an open Territory of the target's Outlaw Country, if any{{ENDIF}} (see Foster Rebellion).

### Growing Bandit Camps

{{IF:BANDIT_OPTIONS.bandit_armies}}A Bandit Camp{{IDX:Bandit Camp}} grows each Empire Phase by the Era's Retinues per turn. When it reaches {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues it sends out a Bandit Army of {{VAL:BANDIT_ARMY_THRESHOLD}}, and the camp stays on its Territory. While its Army is out, the camp doesn't grow or send out another Army, and no camp can spawn on its Territory. The camp can't be attacked while its Army is out. After each Battle it doesn't lose, the Army returns to its camp, and the camp re-musters toward {{VAL:BANDIT_ARMY_THRESHOLD}} from the Retinues that come back; a Bandit Army that loses a Battle is destroyed, but its camp stays and re-musters by growth. Its Retinues carry the Era's armament.{{ELSE}}A Bandit Camp{{IDX:Bandit Camp}} grows each Empire Phase by the Era's Retinues per turn, up to {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues; it never sends out a Bandit Army. Its Retinues carry the Era's armament.{{ENDIF}}

{{TABLE:bandits_by_era}}

### Bandit Rules

{{VAL:BANDITS.Bandit Domain Value}}

All players are At War with all Bandits and their camps. Players abstain on all Bandit actions, but innate modifiers can still apply and cause the action to Fail.

While there are {{VAL:BANDIT_CUNNING_MIN}}+ Bandits (Retinues) in a camp, roll a d{{VAL:BANDIT_FACES}} each turn:

{{TABLE:bandit_cunning}}

A camp's action targets the Settlements and Armies of every player whose Reach covers the camp, the nearest first. If the camp is in no player's Reach, it takes no action.

A Bandit Camp keeps Extorted money in its Treasury and doesn't pay costs, {{VAL:SUPPLY_TERM}}, {{VAL:UPKEEP_TERM}}, or recoup. When you destroy a Bandit Camp{{IF:BANDIT_OPTIONS.bandit_armies}} or Army{{ENDIF}}, you gain its Spoils of War from the bank (see Attacking a Bandit Camp) and Extort its whole Treasury{{IF:BANDIT_OPTIONS.bandit_armies}} (a Bandit Army's own; its camp keeps its Treasury){{ENDIF}}. A destroyed camp's Destabilize or Intercept Caravan that hasn't resolved yet ends: you keep that gold.

### Bandit Army Behavior

{{IF:!BANDIT_OPTIONS.bandit_armies}}*Bandit Armies are a Bandit Option (see Bandit Options).*

{{ENDIF}}After Bandit Mechanics resolve, a Bandit Army performs a Move action based on, in order:

1. **Battle** — if another player's Army is in range.

2. **Pillage** — if a player's Settlement is in range by a direct route (one that Presence doesn't make longer): end adjacent to the one with the highest Holding income. Each {{VAL:SEASONAL_ECONOMY.pillage_season}}, in the Season step, the Bandit Army Extorts that Settlement's Holding income into its camp's Treasury, until it fights a Battle or leaves. A Settlement can have only one Bandit Army Pillaging it.

3. **March** — toward the player's Settlement with the highest Holding income, along a direct route; where Presence blocks that route, stop short of it rather than going around.

*Note: if targets tie, the Host chooses the target.*

### Hardcore

The Host may make the game Hardcore at the Wild Outlaw Country Setup step. In a Hardcore game:

- **Wild zones:** the Host places Wild zones on the parts of the map outside every player's Reach{{VAL:HARDCORE_WILD_CAP_TEXT}}, each at least Range {{VAL:HARDCORE_WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:HARDCORE_WILD_OUTLAW.spacing}} from every other Outlaw Country zone.
- **Armament:** Bandits are armed by Era from this table instead:

{{TABLE:bandit_armaments_hardcore}}

- **Bandit Army Behavior:** {{IF:!BANDIT_OPTIONS.bandit_armies}}with Bandit Armies on, {{ENDIF}}a Bandit Army targets the player's Settlement with the highest Holding income (if several tie, the closest), and performs its Move action based on, in order:

1. **Pillage** — if that Settlement is in range: end adjacent to it and Pillage it as above.

2. **Battle** — otherwise, if another player's Army is in range: the closest.

3. **Lay Siege** — otherwise, if a player's Settlement is in range: the closest.

4. **March** — otherwise, toward that Settlement, along a direct route; where Presence blocks that route, stop short of it rather than going around.

*Note: if targets tie, the Host chooses the target.*

### Bandit Options

At the Wild Outlaw Country Setup step the Host may change any of these from the standard rules:

{{IF:BANDIT_OPTIONS.outlaw_grows}}- **Outlaw Country doesn't grow:** no new Outlaw Country Territory is ever placed. With no open Territory, a Spring or Uprising camp isn't placed; Foster Rebellion places its camp on an open Territory of the target's Outlaw Country, if any.{{ELSE}}- **Outlaw Country grows:** with no open Territory, a Spring or Uprising camp goes on a new Outlaw Country Territory, and Foster Rebellion places a new Outlaw Country Territory and its camp together. A new Territory goes at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from every Settlement, either adjacent to the player's Outlaw Country or exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from their capital Settlement.{{ENDIF}}
{{IF:BANDIT_OPTIONS.outlaw_clearable}}- **Outlaw Country doesn't clear:** destroying a Bandit Camp doesn't clear its Territory; it stays Outlaw Country.{{ELSE}}- **Outlaw Country clears:** destroying a Bandit Camp clears its Territory; it's no longer Outlaw Country.{{ENDIF}}
{{IF:BANDIT_OPTIONS.era_standing}}- **Bandit Standing by size:** a Bandit Camp or Army has +2 Cunning and +2 Prowess for every 5 Retinues in it, instead of the Era's Standing.{{ELSE}}- **Bandit Standing by Era:** every Bandit Camp and Army has the Era's Standing in every Domain, whatever its size: {{VAL:BANDIT_ERA_STANDING.Founding}} in Founding, {{VAL:BANDIT_ERA_STANDING.Ascension}} in Ascension, {{VAL:BANDIT_ERA_STANDING.Eminence}} in Eminence, {{VAL:BANDIT_ERA_STANDING.Zenith}} in Zenith.{{ENDIF}}
{{IF:BANDIT_OPTIONS.spring_spawn}}- **No Spring camps:** Bandit Camps don't spawn each Spring. Instead, in Spring of Year {{VAL:ERAS.Ascension.year}} each player places {{VAL:BANDIT_SETUP_CAMPS}} Bandit Camp on an open Territory of their Outlaw Country, and each Wild zone gains {{VAL:BANDIT_SETUP_CAMPS}}.{{ELSE}}- **Spring camps:** in the Empire Phase each Spring, not only as Ascension begins, each player places one Bandit Camp on an open Territory of their Outlaw Country (if none is open, a new Outlaw Country Territory instead; its camp comes the next Spring), and each Wild zone gains one.{{ENDIF}}
{{IF:BANDIT_OPTIONS.spring_mechanics}}- **Bandit Mechanics in Spring only grow camps:** in Spring, Bandit Mechanics only grows Bandit Camps and spawns any Spring camps.{{ELSE}}- **Bandit Mechanics in Spring:** Spring runs the full Bandit Mechanics — Bandit actions, Uprisings and Bandit Army Moves — as in any other Season.{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandit_armies}}- **No Bandit Armies:** a Bandit Camp stops growing at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues and never sends out a Bandit Army.{{ELSE}}- **Bandit Armies:** a Bandit Camp at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues sends out a Bandit Army of {{VAL:BANDIT_ARMY_THRESHOLD}}, and the camp stays on its Territory. While its Army is out, the camp doesn't grow or send out another Army, can't be attacked, and no camp can spawn on its Territory. After each Battle it doesn't lose, the Army returns and the camp re-musters toward {{VAL:BANDIT_ARMY_THRESHOLD}}; a Bandit Army that loses a Battle is destroyed, and its camp re-musters by growth. Destroying a Bandit Army gains its Spoils of War and Extorts its own Treasury. Bandit Armies Move by Bandit Army Behavior.{{ENDIF}}

### Attacking a Bandit Camp

Use the Battle action to end adjacent to a Bandit Camp; the Battle resolves at once. Another player rolls the Bandits' Tactic each Skirmish and makes their to-Strike and Save rolls:

{{TABLE:bandit_tactics}}

Winning the Battle destroys the Bandit Camp, whether its Bandits are wiped out or Rout: gain Spoils of War from the bank equal to the Era's Army {{VAL:SUPPLY_TERM}} (see the Era table), then Extort its whole Treasury. Bandits never Fall Back, but they may Rout as normal.


{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandits}}{{GLOSSARY:World}}{{ENDIF}}

# Holdings

Holdings are listed by the Standing they require, Domain by Domain; Monuments are marked *(Monument)*{{IF:!NEW_ECON}} and Natural Holdings *(Natural)*{{ENDIF}}. A Holding that requires two Standings appears under both.

{{TABLE:holdings}}

{{IF:!TIER_GEAR}}{{GLOSSARY:Holding Keywords}}{{ENDIF}}

{{IF:SIMPLE_GEAR}}# Equipment

{{IF:SHORT_PATHS}}An Army fights with its Retinue's profile below, improved by the gear its owner's active Holdings give. Gear applies to all your Armies.

- **Weapons** are written as Weapon (AP, Initiative): Spear (1, 3) is AP −1 and Initiative +3. At the start of a Battle each Army picks one weapon and uses its AP and Initiative, or keeps its Retinue's own.
- **Throwing Spear** — an Army that picks it may also carry a Sword, if a Holding gives one. The Throwing Spear is One-Shot; the Sword is used in the other Skirmishes.
- **Armor** is written as Armor (Save X). Use your best Save.
- **Save +X** improves your Save by X. It adds up across Holdings.
- **Shielded X** — use your highest.
- **Tower Shield** — at the start of a Battle each Army chooses whether to take it. An Army that does has the Shielded and Initiative written with it.
- **Pierce +X** improves your AP by X, to at best {{VAL:SIMPLE_AP_CAP}}. It adds up across Holdings.
- **Ward X** — AP can't make your Save worse than X+.{{ELSE}}An Army has no weapons, armor or shields. It fights with its Retinue's profile below. For each of AP, Initiative and Save, use the best value set by any of your active Holdings ("AP −6", "Initiative 3", "Save 6"); a signed line ("Initiative −1") is applied after. Pierce X improves your AP by X after that, to at best {{VAL:SIMPLE_AP_CAP}}; Pierce from several Holdings adds up. Keywords your Holdings grant apply to all your Armies. Parry X: gain Parry, which succeeds on X+. Ward X: AP can't make your Save worse than X+.{{ENDIF}}

| Retinue | Initiative | AP | Save |
|---|---|---|---|
| Levy | +{{VAL:SIMPLE_GEAR_BASE.Levy.init}} | {{VAL:SIMPLE_GEAR_BASE.Levy.ap}} | {{VAL:SIMPLE_GEAR_BASE.Levy.save}}+ |
| Man-at-Arms | +{{VAL:SIMPLE_GEAR_BASE.Man-at-Arms.init}} | {{VAL:SIMPLE_GEAR_BASE.Man-at-Arms.ap}} | {{VAL:SIMPLE_GEAR_BASE.Man-at-Arms.save}}+ |
| Marines | +{{VAL:SIMPLE_GEAR_BASE.Marines.init}} | {{VAL:SIMPLE_GEAR_BASE.Marines.ap}} | {{VAL:SIMPLE_GEAR_BASE.Marines.save}}+ |
| Sergeant | +{{VAL:SIMPLE_GEAR_BASE.Sergeant.init}} | {{VAL:SIMPLE_GEAR_BASE.Sergeant.ap}} | {{VAL:SIMPLE_GEAR_BASE.Sergeant.save}}+ |
| Knight Templar | +{{VAL:SIMPLE_GEAR_BASE.Knight Templar.init}} | {{VAL:SIMPLE_GEAR_BASE.Knight Templar.ap}} | {{VAL:SIMPLE_GEAR_BASE.Knight Templar.save}}+ |

{{ELSE}}# Equipment

{{IF:TIER_GEAR}}Your active Holdings unlock gear for all your Armies{{IF:ONE_RETINUE}} and Garrisons{{ENDIF}}. {{IF:EQUIP_PHASE}}You Equip it in the Empire Phase{{ELSE}}An Army Equips it at the start of a Battle{{ENDIF}} ({{SEE:choose-equipment}}).

{{ENDIF}}## Melee Weapons

{{TABLE:weapons}}

## Ranged Weapons

{{TABLE:ranged}}

## Shields

{{TABLE:shields}}

## Armor

{{TABLE:armor}}

{{GLOSSARY:Equipment Tiers}}{{ENDIF}}

{{IF:HERITAGES}}# Factions

{{TABLE:factions}}

{{ENDIF}}# Index

{{INDEX}}
