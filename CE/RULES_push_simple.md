# Renown

MOST EMPIRES ARE FORGOTTEN. MAKE YOURS RENOWNED.

A strategy game of empire, politics and war for {{VAL:PLAYER_COUNT_TEXT}} players.

{{TOC}}

# Introduction

You begin as the lord of a single Town at the edge of the Realm. Over the years you'll raise it into an empire: found Villages and grow them into Cities, build Holdings from nearby raw materials into unique Monuments, trade with your neighbors, pray, scheme and, when words fail, march.

Little of it happens on your word alone. The boldest things you do are **Edicts**, and every other player votes on them. They spend **Influence** to Support you or Oppose you. An Edict that is Endorsed does more; one that is Condemned costs you.

## What You'll Do

- **Raise four Domains.** Prowess fights, Cunning schemes, Piety preaches and Industry builds. As a Domain rises, your Edicts in it gain Authority and new Holdings open to you.
- **Follow the year.** Every turn is one Season. Trade pays in Spring, Holdings in Summer and taxes in Winter, when the year's bill comes due.
- **Keep the peace at home.** Faith raises your Public Order and Doubt lowers it. Its bands help you or hold you back.
- **Bargain.** Votes, Treaties and deals decide which plans succeed.

## How to Win (Renown)

**Renown** is the score.{{IDX:Renown}} Each achievement below is worth 1 Renown each time you score it.

The game ends after Winter of Year {{VAL:GAME_YEARS}} (turn {{VAL:GAME_TURN_LIMIT}}), or as soon as every remaining player is in one Alliance (Pax Regnorum; a Vassal counts with its Suzerain). Players may agree on another length before the game.

When the game ends, score Lord of the Realm. {{IF:ALLIANCE_BONUS_RENOWN}}Each player then counts their own Renown. Each member of the largest Alliance gains Renown +{{VAL:ALLIANCE_BONUS_RENOWN}}; if Alliances tie for largest, none of their members do. Each player with War Weariness has Renown −{{VAL:WAR_WEARINESS_RENOWN}} (see Public Order Modifiers). The player with the most Renown wins, and players tied for the most share the victory.{{ELSE}}Each side then adds up its members' Renown. An Alliance is one side, a Vassal counts with its Suzerain, and a player in no Alliance is a side of their own (with their Vassals). The side with the most Renown wins, and every player on it shares the victory. If sides tie for the most, they share it.{{ENDIF}}

{{TABLE:edicts}}

{{VAL:EDICT_UNIQUE_RULE}}

An achievement that needs consecutive turns uses a timer that advances once each turn. If it fails to advance on a turn, remove it; it starts again from the beginning.

## Your Resources

- **Gold** — kept in your Treasury. It pays for actions, Forces and the Winter bill (see Treasury & Upkeep).
- **Influence** — spent to vote on other players' Edicts (see Voting).
- **Edicts** — the actions you issue in the Court Phase. The Era sets how many you gain each turn.
- **Domain Points** — raise your four Domains (see Domains & Standings).
- **Public Order** — how content your empire is, from {{VAL:PO_MIN}} to {{VAL:PO_MAX}}. Each Faith raises it by 1; each Doubt lowers it by 1 (see Public Order).
- **Craft** — how much your trade is worth (see Trade).

## Golden Rules

1. **The specific beats the general.** A more specific rule overrides a general one and *can't* overrides *may* and *must*.
2. **Everything is open.** Gold, Domains, Treaties, Forces, Holdings and Garrisons are known to all players. Only cards placed face down are hidden, until they're revealed.
3. **Do as much as you can.** Follow as much of an effect as possible and ignore any part you can't carry out.
4. **Nothing falls below 0.** An effect that lowers an amount stops at 0. Only your Treasury (see Insolvency & Bankruptcy) and your Public Order (down to {{VAL:PO_MIN}}) go below it.
5. **Round gold down** to the nearest 100.
6. **The Host goes first.** Every clockwise order starts with the Host.

The finer points are in the Rules Reference at the back of this book.

## Components

{{LIST:COMPONENTS}}

# Setup

## Table Setup

- **Tracks.** Set the Year to 1, the Season to {{VAL:SEASONAL_ECONOMY.start_season}}, every player's value in each Domain to {{VAL:STANDING_THRESHOLDS.Untested}}, and every player's Public Order to 0.
- **Supply.** Within reach of everyone, set out gold, Influence tokens, dice, counters and the Monument track cards{{IF:BANDIT_OPTIONS.bandits}}, and the Bandit Camp and Outlaw Country markers{{ENDIF}}.

## Setup Order

1. **Select Map** — choose a map for your number of players.
2. **Select Age** — choose an Age and a starting Year within its range (see Ages). Every player starts Rising in that Age's Domain: set that Domain to {{VAL:STANDING_THRESHOLDS.Rising}}. In the Age of Renown, each player chooses their own. The starting Year is Year 1.
{{IF:HERITAGES}}3. **Select Faction** — each player picks a Faction card.
{{ENDIF}}{{IF:HERITAGES}}4{{ELSE}}3{{ENDIF}}. **Determine Host** — give the Host token to the most experienced player. If tied, to whoever wants it; if still tied, roll for it.
{{IF:HERITAGES}}5{{ELSE}}4{{ENDIF}}. **Deploy** — one at a time from the Host, each player places their capital, a Town, on a Hill within Range {{VAL:CAPITAL_EDGE_RANGE}} of an edge or corner of the map.{{IF:!NEW_ECON}} Then each player places their Hamlet exactly Range {{VAL:HAMLET_RANGE}} from their Town.{{ENDIF}}{{IF:BANDIT_OPTIONS.bandits}} Then each player places their Outlaw Country (see Outlaw Country).{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandits}}{{IF:HERITAGES}}6{{ELSE}}5{{ENDIF}}. **Wild Outlaw Country** — the Host chooses whether the game is Hardcore (see Hardcore) and sets the Bandit Options (see Bandit Options){{IF:WILD_OUTLAW_ZONES}}, then places Wild zones on the parts of the map outside every player's Reach (see Outlaw Country){{ELSE}}; in a Hardcore game, the Host then places its Wild zones{{ENDIF}}.
{{ENDIF}}{{VAL:SETUP_STEP_PLAYERS}}. **Prepare your empire** — each player sets up their own pieces (see Player Setup).
{{VAL:SETUP_STEP_FIRST}}. **Begin** — play the first turn (see The First Turn).

## Ages

An Age{{IDX:Age}} sets the starting Year and the Domain every player starts Rising in.

{{TABLE:ages}}

## Player Setup

- Take {{VAL:PLAYER_PIECES}}.
- Collect {{VAL:STARTING_TREASURY}} gold.
- **Starting Holdings** — {{IF:NEW_ECON}}choose {{VAL:SETUP_CAPITAL_PICKS}} different Roots that your capital can take, other than {{VAL:SETUP_PICK_NOT}}.{{ELSE}}choose {{VAL:SETUP_CAPITAL_PICKS}} Raw Material Holding that your capital can take, and {{VAL:SETUP_HAMLET_PICKS}} Holding that can start a Hamlet (one whose Mastery Chain names the Hamlet) for your Hamlet.{{ENDIF}} They're free and begin the game built.
- You begin with no Forces.

## The First Turn

Turn 1 is short. Each player resolves every effect they have at the start of the Empire Phase, their Standing's included, and may perform 1 {{VAL:ERAS.Founding.empire_action}} action. Then go straight to the Rest Phase.

# The Turn

A turn is one Season. Four turns make a Year, and the Years are grouped into Eras. Every turn has four phases, played by everyone together:

1. **Empire Phase**{{IDX:Empire Phase}} — Timers count down, you may Build, the Season pays, and you gain Influence and Edicts.
2. **Season Phase**{{IDX:Season Phase}} — in Spring, the Diplomacy Phase{{IF:PIETY_CUNNING_PHASES}}, then the Piety Phase{{ENDIF}}; in Summer, the Works Phase; in Fall, the Muster Phase; in Winter, {{IF:PIETY_CUNNING_PHASES}}the Cunning Phase{{ELSE}}nothing{{ENDIF}}.
3. **Court Phase**{{IDX:Court Phase}} — issue Edicts, talk them over, vote on them, then resolve them.
4. **Rest Phase**{{IDX:Rest Phase}} — Forces recover and may Intercept, the Season advances, you gain a Domain Point, and the Host token passes.

**The Host.** The player with the Host token goes first in every clockwise order. The Host also leads the Empire Phase. Ties are settled clockwise from the Host, unless a rule says otherwise. {{RULE:host}}

**Battles** have no phase of their own. A Battle is fought at once, when the action or Timer that causes it resolves. When the order makes no difference, players may agree to fight the turn's Battles after every Edict has resolved.

## Timers

Many actions set a Timer to a number of turns. In each Empire Phase, every Timer counts down by 1. At 0 it resolves and is removed. A Timer set to 0 or less resolves at once.

## Seasons

A Season's effects apply from the Season step of the Empire Phase until the Rest Phase advances it. The game begins in {{VAL:SEASONAL_ECONOMY.start_season}}, and a new Year begins each {{VAL:AGE_YEAR_SEASON}}.

{{TABLE:seasons}}

## Eras

The Year sets the Era, and each Era raises everyone's limits. An Era begins in the {{VAL:AGE_YEAR_SEASON}} of the Year shown. {{RULE:game-structure}}{{RULE:season-count}}

{{TABLE:eras}}

**Force cost** is one number with three uses. You pay it to raise a Force, you pay it each Winter as that Force's Supply, and the winner of a Battle takes {{IF:SPOILS_MODIFIED}}the loser's Supply{{ELSE}}it{{ENDIF}} as Spoils of War.{{IDX:Force cost}}

## Empire Phase

1. **Timers** — count down every Timer by 1, in this order: Build, Repair, Truce, Siege, Muster, Sack, Capture, Convert. Resolve each one that reaches 0.{{IF:GARRISON_GROWS}} Garrisons return to full along with the Muster Timers (see Garrisons).{{ENDIF}}
2. **Start of the phase** — resolve every effect that happens at the start of the Empire Phase or Each Empire Phase, Standing effects included.
3. **Build** — in every Season and Era, each player may perform 1 {{VAL:ERAS.Founding.empire_action}} action, paying its cost.
4. **Season** — resolve these in order:
    - **Income.** In {{VAL:SEASONAL_ECONOMY.trade_season}}, collect Trade Income; in {{VAL:SEASONAL_ECONOMY.holding_season}}, Holding Income; in Fall, Fall Holding Income{{IF:!NEW_ECON}}, and the Holding Income of your Hamlet again{{ENDIF}}; in Winter, Tax Income. Gold that names a Season is gained in that Season. Gold gained Every Season is gained here each turn.
    - **Bills.** In {{VAL:SEASONAL_ECONOMY.bill_season}}, pay the Winter bill (see Treasury & Upkeep). In every Season, pay any gold per turn you owe from a deal.{{IF:DECLINE}} In the Decline, pay its Upkeep and Supply in every Season (see The Decline).{{ENDIF}}
    - **Extorts.** Resolve every Extort effect. One that names a Season ("In Spring: Extort …") resolves only in that Season.
    - **Renown.** {{IF:NEW_ECON}}You may pay for Merchant King.{{ELSE}}Check your Treasury for Merchant King.{{ENDIF}}
    - **Debt.** If your Treasury is now below 0, you're Insolvent (see Insolvency).
{{IF:BANDIT_OPTIONS.bandits}}5. **Bandit Mechanics** — the Host resolves these in order: place the camp of any Bandit Foster Rebellion, and {{IF:BANDIT_OPTIONS.spring_spawn}}in Spring the Spring camps{{ELSE}}in Spring of Year {{VAL:ERAS.Ascension.year}} each player's first camp{{ENDIF}}; grow every Bandit Camp by the Era; {{IF:BANDIT_OPTIONS.bandit_armies}}send out a Bandit Force from every camp at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues; {{ENDIF}}perform the camps' Cunning actions; {{IF:BANDIT_OPTIONS.bandit_armies}}Move every Bandit Force; {{ENDIF}}then check for Uprisings. A camp grows and acts in the step it's placed in (see Bandits).{{IF:!BANDIT_OPTIONS.spring_mechanics}} In Spring, only place and grow camps.{{ENDIF}}{{ELSE}}5. **Insurrection** — check each player whose Public Order is {{VAL:PO_MIN}} for an Insurrection (see Public Order).{{ENDIF}}
6. **Influence & Edicts** — gain the Era's Influence, plus every Influence +X and minus every Influence −X you have (see Influence). Then gain the Era's Edicts.
7. **Public Order** — add up the Faith and Doubt from your Holdings{{IF:INFRA_ON}}, Infrastructure{{ENDIF}} and the Public Order modifiers, and move your Public Order by the net change (see Public Order).
{{IF:EQUIP_PHASE}}8. **Equip** {{RULE:choose-equipment}} — clockwise from the Host, each player chooses one Retinue type and one set of equipment for all their Forces and Garrisons, from what their active Holdings unlock: one weapon, one armor and, unless the weapon is 2H, one Shield, plus what Ranger, Florentine or Guige Strap let them carry (see Choosing Equipment). Everyone can see it, and it lasts until the next Equip step.{{ENDIF}}

## Season Phase

The second phase of the turn depends on the Season. Nothing in it is an Edict: there is no Influence and no vote, and every action Passes. It is never Endorsed, Failed or Condemned. You still pay each action's cost, and you may pass instead.

### Diplomacy Phase

In Spring, from the Ascension Era on, players make Diplomacy offers to one another, in any order. This is the only time players take Diplomacy actions. {{RULE:diplomacy-step}}

- An offer is a Sign Treaty (name the Treaty) or a Negotiate. An accepted offer happens at once, for both players.
- Each player completes up to {{VAL:ERAS.Ascension.diplomacy_agreements}} agreement in Ascension{{IF:!END_AFTER_ZENITH}} and Collapse{{ENDIF}}, and up to {{VAL:ERAS.Eminence.diplomacy_agreements}} in Eminence and Zenith, each with a different player. Once you have, your other offers are withdrawn and you can't accept another.
- End Treaty and Declare War need no answer. Each uses one of your agreements.{{IF:WAR_IN_COURT}} Any player may Declare War here, without its Move or its Prowess Standing.{{ENDIF}}
- The phase ends once every player has completed their agreements or passed.
- Allies may Negotiate in any phase, and so may the two sides of a Siege (see Deals).

### Works Phase

In Summer, clockwise from the Host, each player may perform {{VAL:WORKS_PHASE_ACTIONS}} Industry action, paying its cost.

### Muster Phase

In Fall, clockwise from the Host, each player may perform {{VAL:MUSTER_PHASE_ACTIONS}} Muster action (Raise or Reinforce; see Prowess Actions), paying its cost.

{{IF:PIETY_CUNNING_PHASES}}### Cunning Phase

In Winter, clockwise from the Host, each player may perform {{VAL:CUNNING_PHASE_ACTIONS}} Cunning action they have the Standing for, paying its cost.

### Piety Phase

In Spring, after the Diplomacy Phase, clockwise from the Host, each player may perform {{VAL:PIETY_PHASE_ACTIONS}} Piety action they have the Standing for, paying its cost.

{{ENDIF}}## Court Phase

1. **Issue Edicts** — every player places one Edict card face down for each Edict they have. Then all players reveal together. A Domain card is an Edict in that Domain. *{{VAL:ENVOY_CARD_DOUBLE}}* is another Edict in the Domain of the same card you placed with it. {{RULE:envoy-phase}}
2. **Forum**{{IDX:Forum}} — talk over every Edict: who should be Supported, Opposed or left alone. This is the only talking in the Court Phase. From the Intrigue Step until the last vote is cast, no one discusses the Edicts; players simply perform the mechanics. {{RULE:forum}}
3. **Intrigue Step** — The Host uses all of their Intrigue Step effects, then each player clockwise does the same. Announce each choice; it takes effect at once, before the first vote. An action declared here includes every choice within it, such as Raise or Reinforce for Muster. {{RULE:intrigue}}
4. **Vote** — no talking. Hold the four Court sessions, one for each Domain (see Court Sessions).
5. **Tally Step** — once every Edict has been voted on, resolve Tally Step effects clockwise from the Host, in this order: {{RULE:tally}}
{{IF:TALLY_SUPPORT}}    - **Supports.** Each is its own vote, with its own per-vote limit.
{{ENDIF}}    - **Late votes.** Players who vote in the Tally Step vote on every Edict, in session order.
{{IF:INFRA_ON}}    - **Endorse effects.** The Edict's result becomes Endorsed.
{{ENDIF}}    - **New Edicts.** An effect that issues another Edict: it is voted on at once, Tally Step voters last, then resolves with the others.
6. **Resolve** — resolve every Edict, one Domain at a time in session order. Within a Domain, players resolve in the order they voted: the player with the highest value in it resolves all their Edicts, then the next highest, and so on (ties clockwise from the Host). To resolve an Edict, choose its action and perform it (see The Result).

## Rest Phase

1. **Discard** — discard every unused Edict and Influence.
2. **Regain Endurance** — every Force without Strained gains +{{VAL:ENDURANCE_REGAIN}} Endurance. Then remove Strained from every Force, except one that is in a besieged Settlement or besieging it. If that Siege ends in the next Empire Phase's Timers step, its Forces lose Strained then.
3. **Sally Forth** — the Host first, then clockwise, each player with a besieged Settlement may Sally Forth{{IF:SIEGE_BOTH}} (a Force inside must, at least once before the Siege Timer reaches 0){{ENDIF}}, and besieged and besieger may offer each other a deal (see While a Settlement is Besieged). Each Sally Forth is fought at once.
4. **Intercept** — clockwise from the Host, each player may Intercept with each of their Forces (see Intercept).
5. **Season** — advance the Season. If it is now {{VAL:AGE_YEAR_SEASON}}, a new Year begins.
6. {{TERM:Domain Point}}
7. **Change Host** — pass the Host token clockwise.

# The Court

Edicts are how you exert your will across the table. You issue them, the other players vote on them, and the result decides what happens.

## Issuing an Edict

Issuing an Edict costs 1 Edict. Name the Domain of the Edict, but not the action: *"I issue a Prowess Edict."* {{RULE:sending-an-envoy}}

Edicts do not declare targets or actions. You choose the action and its target only if the Edict resolves.

## Court Sessions

The court sits in four sessions, one for each Domain. Hold them in this order, skipping any Domain with no Edicts. Every player takes part in all of them.

{{TABLE:court_sessions}}

In each session, the player with the highest value in that Domain votes on every Edict of the session first, then the next highest, and so on (ties clockwise from the Host). A player whose effect says they vote in the Tally Step doesn't vote here.

Every vote is cast before any Edict resolves, so wars and Treaties count as they stood during the vote.

## Voting

An Edict's **Authority**{{IDX:Authority}} is set by your Standing in its Domain ({{VAL:STANDING_RANK.Untested}} if Untested, {{VAL:STANDING_RANK.Rising}} Rising, {{VAL:STANDING_RANK.Established}} Established, {{VAL:STANDING_RANK.Sovereign}} Sovereign), plus any automatic Authority ±X. *(Those come from Holdings{{IF:INFRA_ON}}{{IF:HERITAGES}}, Infrastructure and your Faction{{ELSE}} and Infrastructure{{ENDIF}}{{ELSE}}{{IF:HERITAGES}} and your Faction{{ENDIF}}{{ENDIF}}. You never spend Influence for them.)* {{RULE:resolving-an-envoy}}

In turn, every other player answers the Edict out loud in one of three ways: {{RULE:vote}}

- **Support X** — spend X Influence to raise its Net Authority by X.
- **Oppose X** — spend X Influence to lower its Net Authority by X.
- **Abstain** — spend nothing.

You can't vote on your own Edict.

On each Edict you may spend up to your **Max Influence**{{IDX:Max Influence}}: the same number for your Standing in that Domain, plus any *Max Influence +X*.

## The Result

An Edict's **Net Authority** is its Authority, plus every Support, minus every Oppose. {{RULE:envoy-resolution-table}}

{{FIG:edict_scale}}

{{TABLE:net_influence}}

> {{VAL:RULE_EXAMPLES.vote}}

When you perform an action, pay its cost and follow its effect. What each result does depends on the Domain:

{{TABLE:envoy_outcomes}}

Some effects change an Edict's Authority because of its action or its target. Apply them after the total, once you've chosen both. They can raise or lower the result. If one turns a pass into a fail, you may instead perform a different action of the same Domain on the same player or Settlement.

{{IF:PREPARED_ON}}{{TERM:Prepared [Action] X}}

{{ENDIF}}**Edicts with more than one action.** Some Eras give each Edict more than one action (see Eras). Perform them one after another. Each is an action of the Edict's Domain, they may share a target, and {{IF:PREPARED_ON}}Prepared X and the Endorsed effect apply{{ELSE}}the Endorsed effect applies{{ENDIF}} to each one on its own.

## Influence

In each Empire Phase, gain the Era's Influence, plus every Influence +X and minus every Influence −X you have:

{{TABLE:influence_gain}}

# Actions

An action belongs to a Domain, and an Edict performs actions of its own Domain. An action that Requires a Standing needs you to have at least that Standing in its Domain.

## Prowess Actions

A Prowess action that uses one of your Forces first Moves it up to its Speed, then does its effect. A Force that Moves into another player's Presence can be Intercepted (see Intercept).

{{ACTIONS:Prowess}}

## Cunning Actions

{{ACTIONS:Cunning}}

## Piety Actions

{{TERM:Wavering Devotion}} {{RULE:rule-wavering-devotion}}

{{ACTIONS:Piety}}

## Industry Actions

{{TERM:Industry of Peace}} {{RULE:rule-industry-of-peace}}

{{ACTIONS:Industry}}

## Diplomacy Actions

Diplomacy actions aren't issued as Edicts. They happen in Spring's Diplomacy Phase.

{{ACTIONS:Diplomacy}}

# Your Empire

## Domains & Standings

In each Rest Phase you gain a Domain Point and spend it to raise one of your four Domain values by 1. A Domain's value sets your **Standing** in it: Rising at {{VAL:STANDING_THRESHOLDS.Rising}}, Established at {{VAL:STANDING_THRESHOLDS.Established}} and Sovereign at {{VAL:STANDING_THRESHOLDS.Sovereign}}. Below Rising you are Untested. {{RULE:domain-standings}}

Your Standing in a Domain sets three things:

- **Authority**: what your Edicts in that Domain start with.
- **Max Influence**: the most you may spend on one vote, on every Edict in that Domain.
- **An effect of its own**, for as long as you hold the Standing. An effect that lets you perform an action (*Perform …*) is used once, at the start of the next Empire Phase (turn 1 if you begin with it).

{{TABLE:domain_board}}

## Settlements

Settlements{{IDX:Settlement}} come in four tiers: Village, Town, City and Metropolis. Each Winter a Settlement collects Tax Income and pays {{VAL:UPKEEP_TERM}}. It also has Wards for your Holdings{{IF:MUSTER_FULL}} and a Reach.{{ELSE}}, a Reach, and a Muster Limit: the number of Retinues it can raise in a turn.{{ENDIF}}

{{TABLE:settlements}}

{{VAL:SETTLEMENT_REACH_RULE}} Settling a Village or Expanding a Settlement costs the new tier's {{VAL:UPKEEP_TERM}}, whatever modifies the {{VAL:UPKEEP_TERM}} you pay.{{IF:!ERA_REWORK}} You can't Expand before Ascension.{{ENDIF}}

## Settlement Wards

{{VAL:WARD_RULE}}

## Settling a Village

Place a new Village on Grassland (a Hill counts), in your Reach{{IF:BORDERS}}, or in the Presence of one of your Forces if the Territory is in no one's Reach{{ELSE}} or in the Presence of one of your Forces{{ENDIF}}. It must be at least Range {{VAL:SETTLE_MIN_RANGE}} from every Settlement{{IF:BANDIT_OPTIONS.bandits}}, and at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from any Outlaw Country{{ENDIF}}.

You can't Settle while you control as many Settlements as your Era's Max Settlements, or more. Every Settlement you control counts, captured ones included.{{IF:!ERA_REWORK}} Your Era's Max Cities limits how many of them may be Cities or a Metropolis.{{ENDIF}}

## Settlement Reach

At Reach X, every Territory within Range X of a Settlement is in its Reach. Your Reach is the Reach of all your Settlements together. {{IF:REACH_LOCAL}}A Holding's Reach +X counts only for the Settlement it's in. Copies of the same Holding in one Settlement count once. {{ENDIF}}{{IF:BORDERS}}Where several players' Settlements reach the same Territory, only one player holds it, and it's in no other player's Reach:

- **Kept land.** A Settlement always holds the Territories within its tier's Reach: {{VAL:SETTLEMENTS.Village.reach}} for a Village, {{VAL:SETTLEMENTS.Town.reach}} for a Town, {{VAL:SETTLEMENTS.City.reach}} for a City and {{VAL:SETTLEMENTS.Metropolis.reach}} for a Metropolis. Where that land overlaps, the closest Settlement holds the Territory. If they tie, it's the one with the most Reach left there.
- **Any other Territory** goes to the Settlement with the most Reach left there: its Reach minus its Range to the Territory. If they tie, the closest one holds it.
- If they're still tied, the Territory is in the Reach of each of those players, and is **Contested**.{{IDX:Contested}}{{ELSE}}A Territory in more than one player's Reach is **Contested**.{{IDX:Contested}}{{ENDIF}}

{{TERM:Border}}

{{FIG:map_terms}}

## Your Capital

Your capital is the Town you place at Setup.{{IF:!NEW_ECON}} Its **Hamlet**{{IDX:Hamlet}} stands exactly Range {{VAL:HAMLET_RANGE}} from it.{{ENDIF}}

{{IF:NEW_ECON}}- **Wards.** Your capital has {{VAL:CAPITAL_EXTRA_WARDS}} more Wards than its tier, and keeps them if it's Captured.
{{ELSE}}- **Hamlet.** A Hamlet isn't a Settlement: whoever controls your capital controls it. It has {{VAL:SETTLEMENTS.Hamlet.wards}} Wards, and no Tax Income, {{VAL:UPKEEP_TERM}}, Reach or Muster Limit. Only **Natural** Holdings can be built in it. {{VAL:HAMLET_ONLY_TEXT}} can only be built in a Hamlet.
{{ENDIF}}{{IF:INFRA_ON}}- **Wonders.** They're built in your capital and go with it if it's Captured (see Wonders).
{{ENDIF}}- **Metropolis.** Only your capital can Expand to a Metropolis.
- **Protected.** Your capital can't be destroyed, sacked below a Town, Converted or given away in a deal.

## Holdings & Mastery Chains

{{TERM:Pursuit}} {{VAL:HOLDING_BUILD_RULE}} A Damaged Holding has no effect until it's Repaired.

{{TERM:Mastery Chain}} {{RULE:mastery-chain}}

1. You may start building a Holding only while you control one complete line of its {{VAL:CHAIN_TERM}}, anywhere in your empire. This is checked only when you start it.
2. A Root has no {{VAL:CHAIN_TERM}} requirement: you may start it without controlling a parent. If it names a parent, it may still go on that Holding's Ward. {{RULE:root}}
3. A Root takes an empty Ward. Any other Holding goes on top of its parent, the Holding just before it in the line, and shares that Ward. A Holding carries at most one descendant, and the chain can go on growing there.
4. You can't build onto a Holding that is inactive (Damaged or under a Build Timer), unless it has a Repair Timer.

> {{VAL:RULE_EXAMPLES.chain}}

## Scope

A Holding{{IF:INFRA_ON}} or Infrastructure{{ENDIF}}'s Scope limits how many of it there can be.

- **Settlement** — one in each Settlement: {{VAL:SCOPE_SETTLEMENT}}.
- **Empire** — one for each player: every other Holding{{IF:INFRA_ON}}, and Infrastructure{{ENDIF}}.
- **Realm** — one in the whole game: Monuments{{IF:INFRA_ON}} and Wonders{{ENDIF}}. A Monument is taken as soon as any player starts to build it.{{IF:INFRA_ON}} A Wonder is taken only once it's finished (see Wonders).{{ENDIF}}

# Economy

## Public Order

Your Public Order is capped between {{VAL:PO_MIN}} and {{VAL:PO_MAX}}. Each Faith raises it by 1, and each Doubt lowers it by 1. Faith and Doubt from an action apply at once. Those from Holdings{{IF:INFRA_ON}}, Infrastructure{{ENDIF}} and the modifiers below are added up once each turn, in the Public Order step of the Empire Phase.

**Bands stack.** Every band between Neutral and your current value is active, so each step away from Neutral adds its effect to the ones before it. A band's X is its number for the current Era.

{{TABLE:public_order}}

**The net change.** In the Public Order step, add everything up, apply the net change, then cap the result. *At {{VAL:PO_MIN}}, Doubt 6 and Faith 3 net to Doubt 3, and you stay at {{VAL:PO_MIN}}.*

**First Doubt of the turn.** Some effects reduce the first Doubt (or first two) you gain each turn, from any source. Each instance of Doubt uses up one reduction, and each Holding that gives Doubt is its own instance. For these effects a turn begins at the start of the Empire Phase.

{{IF:BANDIT_OPTIONS.bandits}}**Uprising.** Once per Year, at the first Bandit Mechanics step that finds your Public Order at {{VAL:PO_MIN}}, a Bandit Camp is placed in your Outlaw Country. It grows and acts in that same step.{{ELSE}}**Insurrection.** Once per Year, at the first Insurrection step that finds your Public Order at {{VAL:PO_MIN}}, choose one of your Forces and either pay the Era's Force cost for it, unmodified, or Disband it. If your Treasury can't pay, that Force is Disbanded. With no Force, nothing happens.{{ENDIF}}

## Public Order Modifiers

{{TABLE:po_modifiers}}

## Treasury & Upkeep

Your Treasury{{IDX:Treasury}} is the gold you hold. You pay for actions from it during the turn. Income arrives by Season, and your bills come once a year, in Winter.

- **{{VAL:SEASONAL_ECONOMY.trade_season}}** — Trade Income from each of your Trade Agreements (see Trade).
- **{{VAL:SEASONAL_ECONOMY.holding_season}}** — gold from your Holdings.
- **Fall** — Fall Holding Income: gold from effects that name Fall ("In Fall: Gold +X").{{IF:!NEW_ECON}} The Holdings in your Hamlets also pay a second time.{{ENDIF}}
- **Winter** — Tax Income from each of your Settlements by tier, then the Winter bill.

**The Winter bill.**{{IDX:Winter bill}} After Tax Income, pay:

- **{{VAL:UPKEEP_TERM}}** — each Settlement's {{VAL:UPKEEP_TERM}} by tier (see Settlements){{IF:INFRA_ON}}, plus the {{VAL:UPKEEP_TERM}} of each active Infrastructure for each Settlement you Control, not counting Hamlets, and of each active Wonder once (see Infrastructure){{ENDIF}}, plus every {{VAL:UPKEEP_TERM}} +X and minus every {{VAL:UPKEEP_TERM}} −X you have, never below 0.
- **{{VAL:SUPPLY_TERM}}** — for each Force, the Era's Force cost, plus every {{VAL:SUPPLY_TERM}} +X and minus every {{VAL:SUPPLY_TERM}} −X that applies to it, never below 0 for that Force.

Holdings pay no {{VAL:UPKEEP_TERM}}. A Settlement being built pays none, and one being Expanded pays its current tier's. A Settlement whose Tax Income is taken by Destabilize still pays its {{VAL:UPKEEP_TERM}}.{{IF:INFRA_ON}} Infrastructure pays none while it's being built, Damaged or under repair.{{ENDIF}}

> {{VAL:RULE_EXAMPLES.winter}}

**Raising a Force** costs the same {{VAL:SUPPLY_TERM}}, paid up front. Reinforcing one costs nothing.

## Trade

Two players trade through a **Trade Agreement**{{IDX:Trade Agreement}}, a Treaty they sign in the Diplomacy Phase.{{IF:INFRA_ON}} Each of them also needs a **Can Trade** effect.{{ENDIF}} {{IF:TRADE_BORDER}}You can trade with a player only while you border them or share a Trade Partner with them. While you can't, you can't sign a Trade Agreement with them, and one you already have pays nothing.{{ELSE}}They don't need to border each other.{{ENDIF}} {{RULE:who-can-trade}}

Your **Craft**{{IDX:Craft}} is the total of every *Craft +X* you have. Each {{VAL:SEASONAL_ECONOMY.trade_season}}, in the Season step, each Trade Agreement pays both of its players {{VAL:TRADE_RULES.income_per_craft}} gold for each Craft the two of them have together.

> {{VAL:RULE_EXAMPLES.trade}}

An Agreement signed in the Diplomacy Phase first pays the next {{VAL:SEASONAL_ECONOMY.trade_season}}. One that ends before {{VAL:SEASONAL_ECONOMY.trade_season}}'s Season step pays nothing that Year.

## Insolvency

**Debt.**{{IDX:Debt}} When you can't cover a bill in full, pay what you can and owe the rest: your Treasury goes below 0 by the unpaid amount. While it's below 0:

- You can't spend gold, so you can't choose an action with a gold cost.
- You can't be Extorted.
- Gold you gain pays the debt first.

**Insolvent.**{{IDX:Insolvent}} If your Treasury is below 0 at the end of the Season step, your Public Order is set to {{VAL:PO_MIN}}{{IF:INSOLVENCY_WIPES_DEBT}}, and your debt is wiped: your Treasury becomes 0{{ENDIF}}. {{IF:BANDIT_OPTIONS.bandits}}An Uprising{{ELSE}}An Insurrection{{ENDIF}} follows in the next step, unless you've already had one this Year (see Public Order). An effect that stops your Public Order going that low doesn't prevent this; it applies again in the Public Order step.

If you're Vassalized while in debt, your Suzerain pays your Treasury up to 0.

# The Map

## Territory & Terrain

The map is divided into hexes called **Territories**.{{IDX:Territory}} **Range**{{IDX:Range}} is the distance between two Territories, counted in Territories whatever the terrain. **Adjacent** is Range 1.

{{TABLE:terrain}}

## Movement

{{TERM:Speed X}} {{RULE:speed}}

A Force Moves as part of a Prowess action (see Prowess Actions). It can't end a Move on another player's Ward.

## Commanding Presence

{{TERM:Presence}} {{RULE:rule-commanding-presence}}

A Force may Move through another player's Presence, but doing so lets them Intercept it.

## Intercept

Once per turn, each of your Forces may Intercept a non-allied Force that is in your Reach or in no one's. You may do it when that Force comes within your Force's Presence, or in the Rest Phase's Intercept step if it's already there. You don't need to be At War.

To Intercept, perform a Battle action that targets that Force. A Force that is the target of a Battle or Lay Siege action can't Intercept the Force performing it. A Blocked Force can't Intercept (see Blocked).

{{IF:BANDIT_OPTIONS.bandit_armies}}A Bandit Force Intercepts each Force that comes within its Presence. The Host resolves it.

{{ENDIF}}# Forces

## Your Forces

A Force{{IDX:Force}} is up to {{VAL:ARMY_MAX_RETINUES}} Retinues of one type, moving and fighting together. It carries at most one weapon, one armor and one shield, unless an effect lets it carry more. The Era sets how many Forces you can have. {{RULE:armies-overview}}

{{IF:ONE_RETINUE}}All your Forces and Garrisons share one Retinue type and the same equipment, from what you've unlocked. {{IF:EQUIP_PHASE}}You choose both in each Empire Phase{{ELSE}}You may change the Retinue type at any time except during a Battle. You choose equipment at the start of each Battle{{ENDIF}} ({{SEE:choose-equipment}}).{{ELSE}}A Force in your Reach may change to any {{IF:TIER_GEAR}}{{ELSE}}equipment or {{ENDIF}}Retinue type you've unlocked, at any time except during a Battle.{{ENDIF}}

{{TABLE:retinues}}

## Garrisons

{{TERM:Garrison}}{{IDX:Garrison}}

## Blocked

{{TERM:Blocked}} {{RULE:blocked-armies}} A Force gains Blocked when a Condemned Prowess Edict gives your Forces Strained and it already has Strained, when it Sacks a Settlement, or from an effect that says so.

# Battles

A Battle is a series of Skirmishes. Repeat the Skirmish steps until one side has no Retinues left, Routs or Falls Back.

## Beginning a Battle

1. **Declare Forces** — if more than one Force is Adjacent to either side, declare which one fights.
2. **Seize the Initiative** — to determine who has gained Seize the Initiative (Initiative +1 in the first Skirmish), check the terrain and any applicable effects. Otherwise, the player who performed the Battle action gains it. {{RULE:seize}}
{{IF:SHORT_PATHS}}{{IF:!EQUIP_PHASE}}3. **Choose equipment** {{RULE:choose-equipment}} — each Force Equips one weapon, one armor and, unless the weapon is 2H, one Shield from what its owner's active Holdings unlock, plus what Ranger, Florentine or Guige Strap let it carry (see Choosing Equipment). They last for the whole Battle.
{{ENDIF}}{{ENDIF}}
## The Skirmish Steps

1. **Form the line.** Each side places up to {{VAL:FRONT_LINE_MAX}} Retinues in its front line, one Strike die each, and up to {{VAL:RESERVE_MAX}} in reserve. Reserves replace losses as they fall. Any others wait in camp and refill the line and the reserve between Skirmishes. {{RULE:form-line}}
2. **Choose Tactics.** Both players secretly pick one Tactic and, if they have a choice, the equipment they'll use this Skirmish (see Choosing Equipment). Reveal together. No one may Fall Back in the first Skirmish.
3. **Initiative.** Add up your Initiative bonuses from your Tactic, your weapon and any other source, to a maximum of +{{VAL:INITIATIVE_MAX}}, then subtract your penalties. There is no minimum. The higher Initiative Strikes first. If tied, both sides Strike at once: roll for both before you remove any casualties. At {{VAL:INITIATIVE_MIN}} or lower you **Blunder**: your to-Strike number is {{VAL:BLUNDER_THR}}+, whatever your modifiers. {{RULE:initiative}}
4. **Strike.** The side with the higher Initiative rolls a D{{VAL:FACES}} for each front-line Retinue and applies its modifiers. Each Modified roll at or above its to-Strike number is a Strike: Levy {{VAL:RETINUES.Levy.to_hit}}+, Man-at-Arms {{VAL:RETINUES.Man-at-Arms.to_hit}}+, Marines {{VAL:RETINUES.Marines.to_hit}}+, Knight Templar {{VAL:RETINUES.Knight Templar.to_hit}}+, Sergeant {{VAL:RETINUES.Sergeant.to_hit}}+. An Unmodified {{IF:TIER_GEAR}}{{VAL:DEADLY_THR}}+{{ELSE}}{{VAL:FOCUSED_THR}}{{ENDIF}} may trigger Cleave, Deadly or Destroy Shield. {{RULE:strike}}
5. **Defend.** The defender answers each Strike in this order. A Strike that nothing stops is a casualty, and casualties leave the field at once. {{RULE:defend}}
    - **Parry**, if it has Parry: a D{{VAL:FACES}}, and {{VAL:PARRY_BASE}}+ cancels the Strike. With Riposte, an Unmodified {{IF:TIER_GEAR}}{{VAL:RIPOSTE_THR}}+{{ELSE}}{{VAL:RIPOSTE_THR}}{{ENDIF}} also Strikes back.
    - **Save**: a D{{VAL:FACES}}, lowered by the weapon's AP and raised by the shield's bonus. At or above the armor's value, the Strike is saved.
    - **Recover**, if it has Recover: after a failed Save, a D{{VAL:FACES}} at or above the Recover value.
    - **Strike back.** Reserves fill the gaps in the front line. Then the other side takes its Panic check if it owes one, Strikes with the Retinues now in its front line if it's able, and is defended against in the same way.
6. **Panic check.** A side that has taken {{VAL:PANIC_CASUALTY_THRESHOLD}} or more casualties this Skirmish tests its Morale (see Morale). Strikes that were Recovered count toward the {{VAL:PANIC_CASUALTY_THRESHOLD}}{{IF:!TIER_GEAR}}, unless it has Enduring{{ENDIF}}. A side takes at most one Panic check each Skirmish. {{RULE:panic}}
    - The side Struck first takes it at once, when its casualties have left the field and before it Strikes back. If it Routs, it doesn't Strike back.
    - Otherwise it's taken after both sides have Struck: by the side that Struck first, or by both sides when they Strike at once.
7. **Fatigue.** Each side that fought loses 1 Endurance. A side at 0 Endurance is Fatigued: it takes a Break check, which tests its Morale and never causes a Panic check, and then gains a Fatigue token. Each token worsens its Morale by {{VAL:FATIGUE_MORALE}} until the Battle ends. Both sides' Break checks happen at once, but a side whose opponent was destroyed or Routed before this step takes no Break check and gains no Fatigue token. {{RULE:fatigue}}
8. **End the Skirmish.** Finish every casualty, Panic check and Break check on both sides. Then, if the Battle isn't over, refill the lines and begin the next Skirmish. {{RULE:end-skirmish}}

> {{VAL:RULE_EXAMPLES.skirmish}}

## Morale

To test Morale, roll a D{{VAL:FACES}} for each Retinue in the Field, up to {{VAL:MORALE_DICE_MAX}} dice. Each die must meet the Retinue's Morale value after modifiers; each failure is a casualty. If a check is ever modified to {{VAL:ROUT_THR}} or more, the whole Force **Routs**.

## Choosing Equipment

In each Skirmish, only Equipped gear counts{{IF:TIER_GEAR}}. A weapon marked One-Shot can't be Equipped later in the Battle, and a 2H weapon can't use a Shield{{ELSE}}, and One-Shot and 2H limit what you can Equip{{ENDIF}}. In the Choose Tactics step you may have one of these choices:

- **Ranger** — a Force that carries both a Ranged and a Melee weapon picks one. The Melee choice comes with its Shield, or is a Florentine pair.
{{IF:!TIER_GEAR}}- **Spear or Bastard Sword** — pick its 1H or its 2H profile.
{{ENDIF}}- **Guige Strap** — pick the 1H Weapon and Shield, or the 2H Weapon. With Florentine, that 2H Weapon may be a Dual Wielded pair of another 1H Weapon.
- **Florentine** — you may Dual Wield your 1H Melee Weapon instead of using your Shield.

## Ending a Battle

You win when your opponent has no Retinues left, Routs or successfully Falls Back. If the same happens to both sides, no one wins.

1. **Clean up** — remove all Fatigue tokens.
2. **Spoils of War** — the winner Extorts {{IF:SPOILS_MODIFIED}}the losing Force's {{VAL:SUPPLY_TERM}} (see Treasury & Upkeep){{ELSE}}the Era's Force cost{{ENDIF}} from the losing player.{{IF:BANDIT_OPTIONS.bandits}} Against Bandits, see Attacking a Bandit Camp.{{ENDIF}}

## Tactic Matrix

{{TABLE:tactic_matrix}}

# Siege Warfare

## Beginning a Siege

Perform a Lay Siege action with a Force. It ends its Move Adjacent to a Settlement of a player you're At War with, or to one of its Wards. Set a Siege Timer on the Settlement.{{IDX:Lay Siege}}

## Siege Timer

A Siege Timer is the total of the Settlement's defenses, minus the besieger's Siege effects, and at least {{VAL:SIEGE_CALCULUS.Lay Siege.floor}}. Every source stacks{{IF:INFRA_ON}}, Wooden Walls and Stone Walls included{{ENDIF}}.

{{TABLE:siege_calculus}}

{{IF:SIEGE_JOIN}}## Joining a Siege

A Force may also Lay Siege to a Settlement that you or an ally is already besieging, if you're At War with its owner. It joins that Siege instead of starting one. Any number of Forces may join.{{IDX:Joining a Siege}}

- The Siege Timer doesn't change, whatever Siege Timer effects the player joining has.
- The Siege still belongs to the player who started it. They are the besieger: they collect its gold, make its deals, and Capture or Sack the Settlement.
- The besieging Force is the one that started the Siege. The others wait their turn, in the order they joined. Each must stay where it is and can't take other actions.
- When the besieging Force is beaten, the next in turn becomes the besieging Force, and the Siege goes on with the same Siege Timer.
- A Force leaves the Siege if its player is no longer the besieger's ally, or no longer At War with the besieged player.

{{ENDIF}}## While a Settlement is Besieged

The besieging Force must stay where it is and can't take other actions. Until the Siege ends, the besieged Settlement is cut off:

- Its Holdings don't count toward your Craft, {{IF:MUSTER_FULL}}and its{{ELSE}}its Muster Limit is 0, and its{{ENDIF}} Garrison doesn't regain Retinues.
- Forces in it gain Strained and can't perform Prowess actions.
- Timers on it don't count down, and Industry actions can't target it.
- Each time the Siege Timer counts down{{IF:SEASONAL_ECONOMY.siege_income_seasons}} in {{VAL:SEASONAL_ECONOMY.siege_income_seasons.0}}{{ENDIF}}, the besieger Extorts its Holding Income.

In each Rest Phase:

- The besieged player and the besieger may each **offer a deal** (see Deals). If the other accepts, the Siege ends.
- The besieged player may **Sally Forth**{{IDX:Sally Forth}} with a Force or Garrison inside: Battle the besieger at once, without performing an action.{{IF:SIEGE_BOTH}} A Force inside must do so at least once before the Siege Timer reaches 0. If the besieged player loses, the Siege goes on while another Force or Garrison inside hasn't {{IF:SIEGE_JOIN}}lost a Battle in this Siege{{ELSE}}Battled the besieger{{ENDIF}}; otherwise it resolves at once in the besieger's favor.{{ELSE}} If the besieged player loses, the Siege resolves at once in the besieger's favor.{{ENDIF}}

{{IF:SIEGE_JOIN}}If the besieging Force loses a Battle or Falls Back, whoever attacked it, it leaves the Siege. If no other Force has joined, the Siege ends and its Timer is removed.{{ELSE}}If the besieging Force loses a Battle or Falls Back, whoever attacked it, the Siege ends and its Timer is removed.{{ENDIF}}

## Resolving a Siege

When a Siege Timer reaches 0, resolve the Siege at once:

1. **Last offer** — the besieged player, then the besieger, may each offer one more deal. If the other accepts, the Siege ends.
2. **Battle** — otherwise, {{IF:SIEGE_BOTH}}Battle the Garrison inside at once, after any Force inside that hasn't {{IF:SIEGE_JOIN}}lost a Battle{{ELSE}}Sallied Forth{{ENDIF}} in this Siege.{{ELSE}}if there's a Force or Garrison inside, Battle at once.{{ENDIF}}{{IF:SIEGE_JOIN}} If the besieging Force doesn't win, the next Force in the Siege Battles whoever is left at once. The defenders recover nothing in between.{{ENDIF}}
3. **Capture or Sack** — {{IF:SIEGE_JOIN}}once every defender inside has lost, or if no one is there to fight{{ELSE}}if the besieger wins{{IF:SIEGE_BOTH}} every Battle{{ENDIF}}, or no one is left to fight{{ENDIF}}, the besieger chooses one:
    - **Capture**{{IDX:Capture}} — set Capture Timer {{VAL:TIMERS.Capture Timer.default}}. When it resolves, you control the Settlement, with its Holdings, Tax Income and Reach. {{IF:INFRA_ON}}It receives your active Infrastructure's effects. {{ENDIF}}Its Monuments' Renown{{IF:INFRA_ON}} (and, for a capital, its Wonders' Renown){{ENDIF}} now counts for you. Its previous controller gains Doubt +{{VAL:CONQUEST_DOUBT}}, and you gain Doubt +{{VAL:CONQUEST_ATTACKER_DOUBT}}. A Capture may take you over your Era's Max Settlements.
    - **Sack**{{IDX:Sack}} — Raze the top-most Holding of each of its Wards (not with Immune Raze). Extort {{VAL:SACK_EXTORT_PER_TIER}} for each of its tiers, then reduce it by 1 tier. Its controller removes one Ward of your choice, with every Holding in it, and gains Doubt +{{VAL:CONQUEST_DOUBT}}. A Sacked Village is Destroyed instead: it leaves play with its Holdings and Wards. (A capital stays a Town.) Unless it was Destroyed, set Sack Timer {{VAL:TIMERS.Sack Timer.default}}: the Settlement can't be besieged again until it resolves. {{IF:SIEGE_JOIN}}The besieging Force{{ELSE}}Your Force{{ENDIF}} gains Blocked and Strained.

## Breaking off a Siege

{{IF:SIEGE_JOIN}}When a Siege ends any other way, or a Force leaves it, each Force that survives stays where it is. It{{ELSE}}When a Siege ends any other way and the besieging Force survives, it stays where it is. It{{ENDIF}} can be Intercepted like any other Force (see Intercept).

# Diplomacy & Treaties

## War

{{TERM:At War}}

You go to war with the Declare War action{{IF:WAR_IN_COURT}}: with a Prowess Edict, or in Spring's Diplomacy Phase{{ELSE}}, in the Diplomacy Phase{{ENDIF}}. A Sacred War or an Alliance can also bring you into one. A Sacred War is only between its two players: no one's Alliance joins it. A Peace Treaty ends a war and sets Truce Timer {{VAL:TIMERS.Truce Timer.default}}: until it ends, neither player may Declare War on the other or End a Treaty with them.

## Treaties & Alliances

{{TABLE:treaties}}

**Alliances:**

{{LIST:ALLIANCE_RULES}}

## Deals

A deal{{IDX:Deal}} is an offer made with the Negotiate action. It may hold any mix of these, in either direction: {{RULE:negotiate}}

- **Gold** — paid at once, or an amount paid in every Season step until the next Spring's Diplomacy Phase, or both. A player who can't cover a payment goes into debt (see Insolvency).
- **Settlements** — any but a capital, with none of the giver's Forces inside. A Settlement keeps its Holdings, even beyond their Scope, and any Siege on it ends.
- **Forces** — each Adjacent to one of the receiver's Forces or Settlements, or in the same Territory. A Force that changes hands leaves any Siege it was laying.
- **Treaties** — any the two players could sign now, and any between them to end.
- **A promise** — written down for everyone to see, but not enforced.

If the other player accepts, all of it happens at once. If they decline, none of it does.

**How long it lasts.** Gold owed each turn and promises end with the next Spring's Diplomacy Phase; the last payment is made in that Spring's Season step. Treaties, Settlements and Forces stay as they are.

**Broken promises.** If a promise goes unfulfilled, the wronged player may Declare War on the promiser at once, in any phase. It ignores Truce Timers and uses none of their agreements.

**When you may offer one:**

- In Spring's Diplomacy Phase, as one of that phase's agreements.
- In any phase, to a member of your Alliance, once per turn for each pair of players. A Vassal counts as its Suzerain's ally.
- In a Siege: the besieged player and the besieger may each offer one in each Rest Phase, and once more when the Siege Timer reaches 0.

## Vassalization

If you control another player's capital at the end of the Rest Phase{{IF:!VASSAL_CAPITAL_ONLY}}, and they control no other Settlements{{IF:VASSAL_ARMIES_COUNT}} or Forces{{ENDIF}}{{ENDIF}}, you become their **Suzerain** and they become your **Vassal**.{{IDX:Vassal}} Return to them every Settlement you control that they founded, their capital included.

- **Treaties.** The Vassal's own Treaties end. From then on its Treaties mirror the Suzerain's exactly: whatever the Suzerain signs or ends, the Vassal does too. The two count as allies in a Military and a Defensive Alliance.
- **Diplomacy.** The Vassal can't perform Diplomacy actions or be the target of them, except a deal with a member of its Alliance.
- **Dues.** In Spring's Season step, after Trade Income, the Suzerain Extorts up to {{VAL:VASSAL_SPRING_EXTORT}} from the Vassal. The Suzerain also takes the first {{VAL:VASSAL_INFLUENCE_TAKE}} Influence the Vassal gains each turn.
{{IF:ALLIANCE_BONUS_RENOWN}}- **Winning.** A Vassal can't win, and its Renown isn't added to its Suzerain's.
{{ENDIF}}- **A Suzerain who is Vassalized**{{IF:VASSALS_FREED_WEARY}}, or gains War Weariness,{{ENDIF}} {{IF:VASSALS_FREED}}frees their Vassals, who then have no Treaties and are At War with no one.{{ELSE}}passes their Vassals on: all of them become Vassals of the new Suzerain.{{ENDIF}}

# Two-Player Games

With two players, these rules change:

- There are no Alliances.
- Players don't vote on each other's Edicts. Every Edict resolves on its own Authority.
- A player who Vassalizes the other wins the game.

{{IF:BANDIT_OPTIONS.bandits}}# Bandits

Bandits belong to no player. Their camps stand in Outlaw Country, grow each turn and act against the players around them. The Host resolves everything they do, in the Bandit Mechanics step of the Empire Phase, and chooses the target if targets tie.

## Outlaw Country

{{TERM:Outlaw Country}}

Each player starts with {{VAL:OUTLAW_COUNTRY_START}} Outlaw Country Territories, marked in their own Reach at Deploy. The first is exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from your Town, and each of the others is Adjacent to one already marked. All are at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from every Settlement{{IF:!NEW_ECON}}, and none is within Range {{VAL:OUTLAW_BUFFER_RANGE}} of your Hamlet{{ENDIF}}. If that's not possible, mark Territories at Range 2 from your capital.

{{IF:WILD_ZONES_FORMULA}}**Wild zones.** As the last step of Setup, the Host places Wild zones on the parts of the map outside every player's Reach: the number of players ÷ {{VAL:WILD_OUTLAW.per_players}}, rounded down, + {{VAL:WILD_OUTLAW.plus}}. Each is {{VAL:OUTLAW_COUNTRY_START}} connected Territories, none on mountain or water, at least Range {{VAL:WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:WILD_OUTLAW.spacing}} from every other Outlaw Country zone.

{{ENDIF}}{{IF:WILD_ZONES_FILL}}**Wild zones.** As the last step of Setup, the Host places Wild zones on the parts of the map outside every player's Reach{{VAL:WILD_OUTLAW_CAP_TEXT}}. Each is {{VAL:OUTLAW_COUNTRY_START}} connected Territories, none on mountain or water, at least Range {{VAL:WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:WILD_OUTLAW.spacing}} from every other Outlaw Country zone.

{{ENDIF}}{{IF:BANDIT_OPTIONS.outlaw_clearable}}**Clearing it.** When you destroy the Bandit Camp on an Outlaw Country Territory, that Territory is no longer Outlaw Country.

{{ENDIF}}{{IF:BANDIT_OPTIONS.outlaw_grows}}**New Outlaw Country.** A new Outlaw Country Territory goes at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from every Settlement, either Adjacent to the player's Outlaw Country or exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from their capital.

{{ENDIF}}## Bandit Camps

A new Bandit Camp{{IDX:Bandit Camp}} has {{VAL:BANDIT_CAMP_START}} Bandits (Retinues) and {{IF:BANDIT_CAMP_GOLD}}{{VAL:BANDIT_CAMP_GOLD}} gold in its Treasury{{ELSE}}an empty Treasury{{ENDIF}}. It goes on an open Territory: Outlaw Country with no camp on it. Camps come from three places:

{{IF:BANDIT_OPTIONS.spring_spawn}}- **Spring** — in the Empire Phase each Spring, each player places one Bandit Camp on an open Territory of their Outlaw Country. If none is open, {{IF:BANDIT_OPTIONS.outlaw_grows}}they place a new Outlaw Country Territory instead; its camp comes the next Spring.{{ELSE}}they place no camp.{{ENDIF}} Each Wild zone gains one Bandit Camp on an open Territory{{IF:BANDIT_OPTIONS.outlaw_clearable}}; a cleared Wild Territory doesn't return{{ENDIF}}.{{ELSE}}- **Ascension** — in Spring of Year {{VAL:ERAS.Ascension.year}}, as Ascension begins, each player places {{VAL:BANDIT_SETUP_CAMPS}} Bandit Camp on an open Territory of their Outlaw Country, and each Wild zone gains {{VAL:BANDIT_SETUP_CAMPS}}. There are no Bandit Camps before that, and none spawn in any other Spring.{{ENDIF}}
- **An Uprising** — its camp goes in the player's own Outlaw Country (see Public Order). If no Territory there is open, {{IF:BANDIT_OPTIONS.outlaw_grows}}place a new Outlaw Country Territory with the camp on it.{{ELSE}}no camp is placed.{{ENDIF}}
- **Foster Rebellion** — {{IF:BANDIT_OPTIONS.outlaw_grows}}places a new Outlaw Country Territory and its camp together{{ELSE}}places its camp in the target's Outlaw Country, if a Territory there is open{{ENDIF}} (see Cunning Actions).

{{IF:BANDIT_OPTIONS.bandit_armies}}**Growth.** A camp grows each Empire Phase by the Era's Retinues per turn. At {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues it sends out a Bandit Force of {{VAL:BANDIT_ARMY_THRESHOLD}}, and the camp stays on its Territory. While its Force is out, the camp doesn't grow, send out another Force or accept a new camp on its Territory, and it can't be attacked. After each Battle it doesn't lose, the Force returns, and the camp builds up toward {{VAL:BANDIT_ARMY_THRESHOLD}} from the Retinues that come back. A Bandit Force that loses a Battle is destroyed, but its camp stays and builds up by growth.{{ELSE}}**Growth.** A camp grows each Empire Phase by the Era's Retinues per turn, up to {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues.{{ENDIF}} Its Retinues carry the Era's armament.

{{TABLE:bandits_by_era}}

## What Bandits Do

All players are At War with all Bandits. {{VAL:BANDITS.Bandit Domain Value}}

While a camp has {{VAL:BANDIT_CUNNING_MIN}} or more Bandits, roll a D{{VAL:BANDIT_FACES}} for it each turn. It performs that action:

{{TABLE:bandit_cunning}}

The action targets the Settlements and Forces of every player whose Reach covers the camp, the nearest first. A camp in no player's Reach takes no action. Players don't vote on a Bandit action, but automatic modifiers apply and can make it Fail.

A camp keeps the gold it Extorts in its Treasury. It pays no costs, {{VAL:SUPPLY_TERM}} or {{VAL:UPKEEP_TERM}}, and never recoups.

## Attacking a Bandit Camp

Use the Battle action and end Adjacent to the camp. The Battle resolves at once. Another player rolls the Bandits' Tactic each Skirmish and makes their to-Strike and Save rolls:

{{TABLE:bandit_tactics}}

Bandits never Fall Back, but they can Rout. Win the Battle and the camp is destroyed: gain Spoils of War equal to the Era's Force cost from the bank, then Extort the camp's whole Treasury. If the camp's Destabilize or Intercept Caravan hasn't resolved yet, it ends and you keep that gold.

{{IF:BANDIT_OPTIONS.outlaw_clearable}}{{ELSE}}The Territory stays Outlaw Country, and a new camp can be placed on it.

{{ENDIF}}## Bandit Army Behavior

{{IF:!BANDIT_OPTIONS.bandit_armies}}*Bandit Forces are a Bandit Option (see Bandit Options).*

{{ENDIF}}After the other Bandit Mechanics resolve, each Bandit Force Moves. It does the first of these that it can:

1. **Battle** — if a player's Force is in range.
2. **Pillage** — if a player's Settlement is in range by a direct route: end Adjacent to the one with the highest Holding Income. Each {{VAL:SEASONAL_ECONOMY.pillage_season}}, in the Season step, the Bandit Force Extorts that Settlement's Holding Income into its camp's Treasury, until it fights a Battle or leaves. Only one Bandit Force can Pillage a Settlement.
3. **March** — toward the player's Settlement with the highest Holding Income, along a direct route. Where Presence blocks that route, it stops short of it.

When you destroy a Bandit Force you gain its Spoils of War and Extort its own Treasury. Its camp keeps its own.

## Hardcore

The Host may make the game Hardcore at the Wild Outlaw Country step of Setup. In a Hardcore game:

- **Wild zones.** The Host places Wild zones on the parts of the map outside every player's Reach{{VAL:HARDCORE_WILD_CAP_TEXT}}, each at least Range {{VAL:HARDCORE_WILD_OUTLAW.border_range}} from every player's Reach and at least Range {{VAL:HARDCORE_WILD_OUTLAW.spacing}} from every other Outlaw Country zone.
- **Bandit Forces.** {{IF:!BANDIT_OPTIONS.bandit_armies}}With that option on, a{{ELSE}}A{{ENDIF}} Bandit Force targets the player's Settlement with the highest Holding Income (if several tie, the closest). It does the first of these that it can: Pillage that Settlement, if it's in range; Battle the closest player's Force in range; Lay Siege to the closest player's Settlement in range; March toward its target along a direct route, stopping short of any Presence.
- **Armament.** Bandits are armed by Era from this table instead:

{{TABLE:bandit_armaments_hardcore}}

## Bandit Options

At the Wild Outlaw Country step of Setup, the Host may change any of these:

{{IF:BANDIT_OPTIONS.outlaw_grows}}- **Outlaw Country doesn't grow.** No new Outlaw Country Territory is ever placed. With no open Territory, a Spring or Uprising camp isn't placed, and Foster Rebellion places its camp in the target's Outlaw Country only if a Territory there is open.{{ELSE}}- **Outlaw Country grows.** With no open Territory, a Spring or Uprising camp goes on a new Outlaw Country Territory, and Foster Rebellion places a new Territory and its camp together. A new Territory goes at least Range {{VAL:OUTLAW_BUFFER_RANGE}} from every Settlement, either Adjacent to the player's Outlaw Country or exactly Range {{VAL:OUTLAW_BUFFER_RANGE}} from their capital.{{ENDIF}}
{{IF:BANDIT_OPTIONS.outlaw_clearable}}- **Outlaw Country doesn't clear.** Destroying a Bandit Camp leaves its Territory Outlaw Country.{{ELSE}}- **Outlaw Country clears.** When a Bandit Camp is destroyed, its Territory is no longer Outlaw Country.{{ENDIF}}
{{IF:BANDIT_OPTIONS.era_standing}}- **Bandit Standing by size.** Instead of the Era's Standing, a camp or Bandit Force has +2 Cunning and +2 Prowess for every 5 Retinues in it.{{ELSE}}- **Bandit Standing by Era.** Every camp and Bandit Force has the Era's Standing in every Domain, whatever its size: {{VAL:BANDIT_ERA_STANDING.Founding}} in Founding, {{VAL:BANDIT_ERA_STANDING.Ascension}} in Ascension, {{VAL:BANDIT_ERA_STANDING.Eminence}} in Eminence, {{VAL:BANDIT_ERA_STANDING.Zenith}} in Zenith.{{ENDIF}}
{{IF:BANDIT_OPTIONS.spring_spawn}}- **No Spring camps.** Bandit Camps don't spawn each Spring. Instead, in Spring of Year {{VAL:ERAS.Ascension.year}} each player places {{VAL:BANDIT_SETUP_CAMPS}} Bandit Camp on an open Territory of their Outlaw Country, and each Wild zone gains {{VAL:BANDIT_SETUP_CAMPS}}.{{ELSE}}- **Spring camps.** In the Empire Phase each Spring, not only as Ascension begins, each player places one Bandit Camp on an open Territory of their Outlaw Country, and each Wild zone gains one. If a player has no open Territory, they place a new Outlaw Country Territory instead, and its camp comes the next Spring.{{ENDIF}}
{{IF:BANDIT_OPTIONS.spring_mechanics}}- **Quiet Springs.** In Spring, Bandit Mechanics only places and grows camps.{{ELSE}}- **Restless Springs.** Spring runs the full Bandit Mechanics, as in any other Season.{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandit_armies}}- **No Bandit Forces.** A camp stops growing at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues and never sends out a Bandit Force.{{ELSE}}- **Bandit Forces.** A camp at {{VAL:BANDIT_ARMY_THRESHOLD}} Retinues sends out a Bandit Force of {{VAL:BANDIT_ARMY_THRESHOLD}}, and the camp stays on its Territory. While its Force is out, the camp doesn't grow or send out another, can't be attacked, and no camp can be placed on its Territory. After each Battle it doesn't lose, the Force returns and the camp builds up toward {{VAL:BANDIT_ARMY_THRESHOLD}}. A Bandit Force that loses a Battle is destroyed, and its camp builds up by growth.{{ENDIF}}

{{ENDIF}}{{IF:INFRA_ON}}# Infrastructure

## Building Infrastructure

Infrastructure{{IDX:Infrastructure}} is built with the Improve action. Each active piece gives its effect to your whole empire, however many Settlements you have.

It comes in five tiers: Primitive, Developed, Sophisticated, Prodigious and Wondrous. To build a piece you need an active one of the tier below, and whatever else its requirement names. *A Library needs a {{VAL:INFRASTRUCTURE.Library.requirement}}.* Each piece costs gold by its tier for each Settlement you Control, not counting Hamlets; a Wonder's cost is paid once. The tier also sets its Build Timer.

{{TABLE:infrastructure}}

## Wonders

The Wondrous tier are the Wonders.{{IDX:Wonder}} Each is built once in the game, needs the Infrastructure its requirement names, and scores Renown.

- A Wonder stands in your capital and goes with it if it's Captured. Its Renown counts for whoever controls that capital. It can't be Razed or Damaged.
- Your capital can hold every Wonder, but you can't start one while another of yours is still being built.
- **Races.** Any number of players may build the same Wonder at once. The first whose Build Timer resolves takes it, and every other build of it is lost. If several resolve in the same Empire Phase, the build that began on the earliest turn takes it. If those began on the same turn too, each of those Build Timers stays at 1.

{{ENDIF}}{{IF:DECLINE}}# The Decline

When Year {{VAL:DECLINE_YEAR}} begins, the {{VAL:DECLINE_ERA}} Era begins and the Realm declines at once.{{IDX:Decline}} That turn is turn 1 of the table. On each turn of the Decline, every player:

- pays that turn's {{VAL:UPKEEP_TERM}} once, and its {{VAL:SUPPLY_TERM}} once for each Force they hold, in the Season step of every Season, on top of the Winter bill;
- gains that turn's Doubt in the Public Order step.

{{VAL:UPKEEP_TERM}} −X doesn't reduce the Decline's {{VAL:UPKEEP_TERM}}. {{VAL:SUPPLY_TERM}} −X beyond a Force's own {{VAL:SUPPLY_TERM}} reduces that Force's Decline {{VAL:SUPPLY_TERM}} by the excess.

{{TABLE:decline}}

{{ENDIF}}# Rules Reference

## How Rules Are Written

- **May** marks something optional. A rule that doesn't say *may* is mandatory. **Can't** and **doesn't** win over both.
- **While X** applies for as long as X is true. **When X** and **At X** happen once, at that moment. **Whenever X** happens every time X does. An action's Cost, Effect and Endorsed effect happen when you perform it.
- **Each [Phase]** happens every time that phase does. **Once per [Phase]** can be used once in that phase. **Once per turn** can be used once, in any phase.
- **A bold label** that opens an effect says when it happens (*Each Empire Phase:*, *In Fall:*, *Intrigue Step:*) or names the keyword it gives (*Ranger:*).
- **Choose one:** means exactly one.
{{IF:TIER_GEAR}}- When you **perform** an action, pay its normal cost, then do what its description says.
- The **Attacker** is the side that performed the Battle or Lay Siege action. The other side is the **Defender**.
{{ENDIF}}- **You** and **your** mean the player whose Holding{{IF:INFRA_ON}}, Infrastructure{{ENDIF}}{{IF:HERITAGES}}, Faction{{ENDIF}} or Standing it is. Anything that targets you also covers what you own: your Settlements, Forces and Holdings.
- **Gain X**, with no receiver named: a keyword goes to your Forces; gold, Faith, Doubt and other amounts go to you.
- **Influence +X** gives you X Influence in the Empire Phase, unless it names another time. **Authority ±X** changes an Edict's Authority while it's issued and resolved. **Max Influence +X** raises how much you may spend on one vote.
- **Italic text** is a reminder or an example. It never changes a rule.
- **Capitalized terms** are defined in the Glossary. The Index lists the pages each one appears on.

## Core Principles

1. **Granted power.** If no rule or effect describes something, it can't be done.
2. **Conflicts.** The more specific rule wins. If two effects still conflict, *can't* and *doesn't* beat *may* and *must*. If they come from different sources, the higher source wins: {{IF:HERITAGES}}Faction > {{ENDIF}}{{IF:INFRA_ON}}Monument > Wonder > Standing > Infrastructure = Holding > Action{{ELSE}}Monument > Standing > Holding > Action{{ENDIF}} > general rule.
3. **Once per turn, same target.** A once-per-turn effect can't be used on the same target twice in a turn.
4. **Active and Damaged.** A Holding{{IF:INFRA_ON}} or Infrastructure{{ENDIF}}'s effects apply while it's active. While Damaged, it has none.
5. **Dice.** A roll whose number is modified beyond {{VAL:CAP_THR}}+ fails automatically. You can't re-roll a re-roll or a success. {{IF:TIER_GEAR}}An effect that names an Unmodified roll uses the number on the die, before any modifiers.{{ELSE}}Effects that happen on a 1 or a {{VAL:FACES}} need an Unmodified 1 or {{VAL:FACES}}.{{ENDIF}}
6. **Rounding.** Round a gold amount down to the nearest 100. If your Treasury is below 0, round it up instead.
7. **Order of operations.** Add everything first, then multiply. If several things multiply the same sum, add the multipliers together first.

# Glossary

{{GLOSSARY:All}}

# Holdings

{{VAL:HOLDINGS_INTRO}}

{{TABLE:holdings}}

# Equipment

{{IF:TIER_GEAR}}Your active Holdings unlock gear for all your Forces{{IF:ONE_RETINUE}} and Garrisons{{ENDIF}}. {{IF:EQUIP_PHASE}}You Equip it in the Empire Phase{{ELSE}}A Force Equips it at the start of a Battle{{ENDIF}} ({{SEE:choose-equipment}}).{{ELSE}}Your active Holdings unlock gear for your Forces. A Force in your Reach may change its equipment at any time except during a Battle.{{ENDIF}}

## Melee Weapons

{{TABLE:weapons}}

## Ranged Weapons

{{TABLE:ranged}}

## Shields

{{TABLE:shields}}

## Armor

{{TABLE:armor}}

{{IF:HERITAGES}}# Factions

{{TABLE:factions}}

{{ENDIF}}# Index

{{INDEX}}
