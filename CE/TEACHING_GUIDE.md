# Renown

HOW TO TEACH A FIRST GAME

For the player who explains the rules. The rulebook holds every rule; this guide says what to explain, when to explain it, and what can wait.

# Before the Game

- Read three chapters of the rulebook: Introduction, The Turn and The Court. Look up the rest when it comes up (see When It Comes Up).
- Set the table (see Setup in the rulebook).
- Give every player a player aid. Put the combat aids aside until the first Battle.
- Call out each step of the turn yourself, all game, whoever holds the Host token. The steps are on the front of the player aid.

## A First Game

| Choose | For a first game | Why |
|---|---|---|
| Players | 3 or 4 | Every player votes on every Edict. |
| Age | Age of Plenty | Everyone starts Rising in Industry, so everyone's first move is to Build. |
| Length | {{TEACH:years}} Years ({{TEACH:turns}} turns) | Long enough to reach {{TEACH:era}} and to score. |
| Cultures | {{TEACH:cultures}} | Each follows one Domain. Its Monuments tell a new player what to raise and what to build. |
{{IF:BANDIT_OPTIONS.bandits}}| Hardcore | Off | |
{{ENDIF}}
A Culture has no rules of its own. Its box on the Cultures sheet names Monuments to aim for and the Standings they need. The Holding tree shows the line of Holdings that leads to each.

# Say This First

> "Each of us is the lord of one Town. We have {{TEACH:years}} Years to build it into an empire, and the most Renown wins. You score 1 Renown each time you do something on this list." *(Show the back of the player aid.)*\n"Four turns make a Year, one for each Season. The first Year is for building. After that we each issue an Edict every turn, which is the big thing we do, and everyone else votes on it."\n"You don't have to remember the turn. It's on the front of your aid, and I'll call each step."

# Teach in This Order

Take a minute or two on each, and point at the piece as you talk. Stop after the fourth and play the first Year. There are no Edicts until Year {{VAL:ERAS.Ascension.year}}, so the Court can wait until then.

1. **Renown** — the back of the player aid. Read the list aloud. Point out two: {{TEACH:sovereign}} goes to the first player to reach Sovereign in a Domain, and {{TEACH:monument}} to each player who completes a Monument.
2. **Your capital** — the player mat. A Ward holds a Holding. A Holding costs gold and takes time: put a counter on it for its Build Timer. Once it's finished, another Holding can go on top of it, and both keep working. Show one line of Holdings up to its Monument.
3. **The Year** — the front of the player aid. Holdings pay in {{VAL:SEASONAL_ECONOMY.holding_season}}{{IF:!NEW_ECON}} (and a Hamlet's again in Fall){{ENDIF}}, trade in {{VAL:SEASONAL_ECONOMY.trade_season}} and taxes in Winter. The bills all come in Winter.
4. **Domains** — the Realm panel. You raise one Domain by 1 each turn. At {{VAL:STANDING_THRESHOLDS.Rising}}, {{VAL:STANDING_THRESHOLDS.Established}} and {{VAL:STANDING_THRESHOLDS.Sovereign}} you gain a Standing. A Standing makes your Edicts in that Domain harder to stop, opens new Holdings, and has an effect of its own.
5. **The Court** — the Court mat and the Edict cards. An Edict names a Domain, not an action. Its Authority starts at {{VAL:STANDING_RANK.Untested}} plus your Standing in that Domain. The others spend Influence to Support or Oppose it, and the total gives one of four results. Then run a vote with this example:

> {{VAL:RULE_EXAMPLES.vote}}

Leave out Battles, Sieges, Treaties, Public Order's bands{{IF:INFRA_ON}}, Infrastructure{{ENDIF}} and Insolvency. If someone asks, say what they do in one sentence and that you'll explain them when they matter.

# The First Year

Play the first four turns together. Read each step aloud, and let everyone finish it before you go on. The examples follow one player, Anna. She starts with {{VAL:STARTING_TREASURY}} gold, like everyone.

## Turn 1: Spring

- Each player's Rising Standing performs an Endorsed Build. Then each may perform 1 {{VAL:ERAS.Founding.empire_action}} action. Go straight to the Rest Phase.
- Explain the Build Timer: what a Holding costs, how long it takes, and what a Standing adds to both.

> {{TEACH:turn1}}

## Turn 2: Summer

- Count every Timer down before anything else. Then the {{VAL:ERAS.Founding.empire_action}} actions, then Summer's gold.
- In the Works Phase, each player has {{VAL:WORKS_PHASE_ACTIONS}} more Industry action. Nobody votes on it.
- Explain building on top of a Holding.

> {{TEACH:turn2}}

## Turn 3: Fall

- In the Muster Phase, each player may Raise a Force. Explain what it's for and what it costs: its price now, and the same again every Winter.
- Explain Presence with the first Force on the map: another player's Force that comes within its Presence may be Intercepted.

> {{TEACH:turn3}}

## Turn 4: Winter

- Work out one player's Winter aloud: taxes, then Upkeep for each Settlement{{IF:INFRA_ON}} and each piece of Infrastructure{{ENDIF}}, then Supply for each Force.
- Show them the Treasury Ledger. Keep a running Winter bill on it: add to it when you Settle, Expand{{IF:INFRA_ON}}, Improve{{ENDIF}} or Raise a Force, and subtract when you lose one. Then there is nothing to recount next Winter.

> {{TEACH:turn4}}

## Turn 5: Spring of Year {{VAL:ERAS.Ascension.year}}

- Read the {{TEACH:era2}} row of the Eras table aloud. Do the same whenever an Era begins.
- Hold the first Diplomacy Phase. Explain two offers, a Trade Agreement and Negotiate, and leave the rest.{{IF:INFRA_ON}} Before two players can trade, each needs Dirt Roads or a Harbor.{{ENDIF}}{{IF:TRADE_BORDER}} Two players can trade only while they border each other or share a Trade Partner.{{ENDIF}}
{{IF:BANDIT_OPTIONS.bandits}}- Place the first Bandit Camps. Explain that each camp grows every turn, and that one with {{VAL:BANDIT_CUNNING_MIN}} Retinues or more starts to act.
{{ENDIF}}- Teach the Court, then hold the first one slowly. Before each session, say who votes first and why.

# When It Comes Up

| When | Explain | Read |
|---|---|---|
| A player Declares War | With a Prowess Edict, or in Spring's Diplomacy Phase. Both sides lose {{TEACH:war}} Influence each turn while At War, and their Forces may now Battle, Lay Siege and Pillage. | War |
| Two Forces Battle | Put a combat aid between the two players and follow the steps on its front, one line at a time. | Battles |
| A Force moves close to another | It may be Intercepted at once, or in the Rest Phase. | Intercept |
| A Settlement is besieged | What the Siege Timer does, and what each side may offer. | Siege Warfare |
| Public Order leaves the middle | Its band's effect. Faith raises it, Doubt lowers it. | Public Order |
| A player can't pay a bill | What they lose, and how it ends. | Insolvency & Bankruptcy |
| A capital changes hands | Suzerain and Vassal. | Vassalization |
{{IF:BANDIT_OPTIONS.bandits}}| A Bandit Camp comes near | What it does, and how to attack it. | Bandits |
{{ENDIF}}{{IF:INFRA_ON}}| Someone wants to Improve | The Infrastructure Board: each piece needs the one to its left. | Infrastructure |
{{ENDIF}}
# What New Players Get Wrong

- **Naming the action.** *"I issue a Prowess Edict"* is all you say. You choose the action and its target when the Edict resolves.
- **Resolving too soon.** Finish every vote in every session. Then resolve.
- **Saving up.** Unused Edicts and Influence are discarded in the Rest Phase.
- **Voting on the Season Phase.** Works and Muster actions Pass without a vote.
- **Voting on your own Edict.** You can't, and you can't spend more on a vote than your Max Influence in that Domain.
- **Using a Holding early.** It does nothing until its Build Timer resolves.
- **Removing the Holding underneath.** A Holding on top adds to it. Both stay active.
- **Paying Holdings every turn.** A plain Gold +X pays in {{VAL:SEASONAL_ECONOMY.holding_season}}{{IF:!NEW_ECON}} (in a Hamlet, again in Fall){{ENDIF}}. One that names a Season pays in that Season.
- **Mixing up Reach and Presence.** Reach comes from your Settlements. Presence is the ground around a Force{{IF:GARRISON_GROWS}} or a Settlement with a Garrison{{ENDIF}}.
- **Forgetting Winter.** Before anyone Raises a Force or Settles, ask what their next Winter will cost.

# After the First Game

- Play all {{VAL:GAME_YEARS}} Years.
- Let each player choose a Culture with two or three Domains, or none.
- Try another Age. In the Age of Renown, each player chooses the Domain they start Rising in.
{{IF:BANDIT_OPTIONS.bandits}}- Turn on Hardcore Bandits once everyone has fought a camp.
{{ENDIF}}
