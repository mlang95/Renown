# Wiring audit

Board: `references\settlement_board.html` · 585 clauses: 499 wired, 64 matched only by a board regex (check by hand), **22 unwired**.

efx key prefixes in this build: h, i, w, f, F, s

## Unwired: no rules code reads it (22)

| Kind | Piece | Clause | Read only by the AI |
|---|---|---|---|
| Holding | Esteemed Bank | Each Empire Phase |  |
| Holding | Priory | it Fails instead |  |
| Holding | Black Market | Extorts from a Black Market don't trigger Black Market |  |
| Holding | Ossuary Crypt | Living Saints or Duress |  |
| Holding | Skirmish Field | while doing so |  |
| Holding | Studium Generale | May gain one Sovereign Domain effect without spending the Domain Points |  |
| Holding | Whispering Undercroft | they must Perform that declared action at the declared target |  |
| Wonder | The Grand Exchange | In addition |  |
| Wonder | The Grand Exchange | whenever you generate Trade Income from a Trade Partner |  |
| Wonder | The Eternal Sepulchre | If your Public Order would ever be less than 6 |  |
| Wonder | The Eternal Sepulchre | set it to 6 instead |  |
| Faction | The Bandit King | Empire Phase start: you may control one Bandit Camp outside your Territory |  |
| Faction | The Hall of Masks | you have that Faction's mechanic this turn |  |
| Faction | The Hall of Masks | You can't choose that same Faction next turn |  |
| Faction | The Wandering Crown | Raw Material Holdings within your Reach are always active and take no Settlement Ward | registry:raw_noclaim |
| Faction | The Wandering Crown | Nomads pay no upkeep |  |
| Faction | The Dukedom | The Duke begins the game trading with every player under a Non-Aggression Pact |  |
| Faction | The Dukedom | none of these can be reinstated while At War with the Duke |  |
| Faction | The Dukedom | The Duke may optionally choose a Faction |  |
| Faction | The Greenward Charter | You may charter Settlements on Grassland in addition to Hills |  |
| Faction | The Last Arrivals | You place your starting Town after every other player has placed theirs | registry:settle_late |
| Faction | The Last Arrivals | it need not be placed near the board edge |  |

## Only a rules-code regex matches (check it acts) (64)

| Kind | Piece | Clause | Regex |
|---|---|---|---|
| Holding | Imperial Palace | it passes instead | `/skip/pass/abstain/done/continue/no offer/^ok$/` 15c_upgrades.js:124 |
| Holding | Ministry of Military Strategy | and your opponent doesn't | `/defender/opponent/enemy/Deadly/Cleave/\bAP\b/Weapons? gain/` 50_battle.js:511 |
| Holding | Ministry of Military Strategy | max initiative is increased to 6 | `/initiative/Seize/` 50_battle.js:508 |
| Wonder | Colossus | Gain Immune Panic | `/Morale/Panic/Rout/Break/` 50_battle.js:514 · `/Gain Immune Panic/` 50_battle.js:91 |
| Wonder | Colossus | you may support your own Prowess Envoys before other players vote | `/Envoy/Condemn/Endorse/\bvote/` 70_rules.js:157 |
| Faction | The Battering Ram | You begin the game with a Siege Camp (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Boundless Steppe | You begin the game with a Stable (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Bandit King | You begin the game with a Smuggler's Nook (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Bandit King | When a Bandit Camp is spawned, you may place it in your Outlaw Country instead | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Bandit King | You cannot Build Holdings which require Piety or Prowess Standing | `/(?:can't/cannot)\b[^.]*\bbuild (?:Holdings/Pursuits) (?:that/which) re/` 30_empire.js:874 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:877 |
| Faction | The Crimson Tide | You begin the game with a Harbor (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Entwined Crown | Once per game, you may join an Alliance without unanimous consent, or form one with a player who isn't in an Alliance | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Gilded Crescent | You begin the game with an Inn (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Gilded Path | You begin the game with an Artisan Workshop (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Gilded Path | You can't refuse a Trade Agreement | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Iron Throne | You begin the game with a Citadel (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Merchant Republics | You begin the game with Stone Roads (no upkeep, can't be Razed) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Merchant Republics | When another player becomes eligible, you must attempt once to Sign a Trade Agreement with them | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Ancient Wilds | You must accept the first Non-Aggression Pact each player or Alliance offers you | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Ancient Wilds | If that player later joins an Alliance, this is considered satisfied for that Alliance | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Bloodied Cross | You may Sacred War at Rising Piety instead of Sovereign Piety, with no cap on active Sacred Wars | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/(Rising/Established/Sovereign)\s+(Industry/Prowess/Cunning/Piety)/` 10_table.js:1082 |
| Faction | The Blazing Standard | You begin the game with a Preceptory of the Knight's Templar (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Blazing Standard | When you Declared War via Sacred War, that player takes a Panic Check at the start of every Battle, after lines are formed | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Blazing Standard | During Envoy Declaration, if you don't have an Army of 25 Knight's Templar, you must send a Prowess Envoy | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Blazing Standard | if it passes, you must muster an Army until it holds 25 Knight's Templar Retinues | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Inner Circle | Once per Envoy Phase, you may spend 1 of an ally's Influence, targeting your own Envoys if you wish | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/Envoy/Condemn/Endorse/\bvote/` 70_rules.js:157 |
| Faction | The Luminous Court | You can't build Industry Holdings | `/(?:can't/cannot) (pursue/build)/` 30_empire.js:877 |
| Faction | The Luminous Court | You must accept a Peace Treaty if one is offered | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Grand Compact | Players who sign a Trade Agreement with you are considered to be in a Defensive Alliance with you | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Pale Throne | Your Armies always have Unwieldy | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/Armies always have Unwieldy/` 50_battle.js:69 |
| Faction | The Sublime Gate | When you perform a Muster action, you may muster Retinues and equipment from your Trade Partners' Holdings | `/\bPerform endorsed (Build/Improve/Settle/Expand)\b/\bPerform (?:a )?(M/` 20_state.js:593 · `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 |
| Faction | The Velvet Hand | When a player Supports an Envoy you sent and it passes, they gain Faith +1 | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/skip/pass/abstain/done/continue/no offer/^ok$/` 15c_upgrades.js:124 |
| Faction | The Velvet Hand | if that Envoy is Endorsed, they Extort 500 gold from you | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/Envoy/Condemn/Endorse/\bvote/` 70_rules.js:157 |
| Faction | The Ashen Vale | All your Retinues have Poison | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/Retinues have Poison/` 50_battle.js:74 |
| Faction | The Ashen Vale | You can't build an Apothecary, Infirmary, or Hospitaller | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:877 |
| Faction | The Broken Banner | Each Spring Diplomacy Phase you must accept the highest Negotiate that offers you a Military or Defensive Alliance plus gold per turn until the next Spring | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Broken Banner | Until then you are its mercenary: you must Support each of its Envoys with at least 1 Influence | `/Envoy/Condemn/Endorse/\bvote/` 70_rules.js:157 |
| Faction | The Broken Banner | Leaving that Alliance before then puts you At War with it | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Forked Tongue | You may hold any number of Treaties at once with any number of players, even contradictory ones | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Forked Tongue | Your Treaties are never automatically canceled or voided by game events | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Forked Tongue | When something would normally force a Treaty to cancel, you choose which obligation to honor and keep all your Treaties intact | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Forked Tongue | Other players may still End Treaty with you | `/Declare War/Treat/Alliance/Trade Agreement/Default/Sacred War/` 70_rules.js:158 |
| Faction | The Hall of Masks | Empire Phase start: choose another player's Faction | `/another player/` 70_rules.js:254 |
| Faction | The Smoldering Crown | You begin the game with a Secret Cellar (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Squatters' Crown | You start with an additional Army | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/additional Army/Max Armies \+1/` 20_state.js:604 |
| Faction | The Squatters' Crown | all your Armies begin inside your Settlements | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 |
| Faction | The Squatters' Crown | To Occupy a Settlement, begin a Battle adjacent to it as if Sieging, but instead Battle the Garrison and any Armies at War with you or sharing its owner | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Squatters' Crown | if you win (or there's no force to fight), move inside | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Squatters' Crown | In the Upkeep Phase, you only pay upkeep on your Armies | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Squatters' Crown | You count as having all Infrastructure of your Occupied Settlements, and always count as having Craft 5 | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Wandering Crown | Your Armies function as Settlements — a Band, Tribe, or Horde, upgraded accordingly — count as Settlements with Reach 3, and each has a Muster Field | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Wandering Crown | You may have one additional Army per Era, starting with two | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Wandering Crown | You can't build Infrastructure, but may build Holdings | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:877 |
| Faction | The Wandering Crown | You may begin a new Army adjacent to any existing Army with a Settle or Muster action | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 |
| Faction | The Wandering Crown | When an Army is destroyed, so is its Settlement | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Dukedom | The Duke sees all private actions, resolves player actions, and manages Bandit Mechanics | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Dukedom | If the Duke is eliminated, the game ends | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Yew Heart | You begin the game with a Fletchery (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Yew Heart | Your Armies must always have a ranged weapon, and Ranged Weapons gain +1 to Strike | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/defender/opponent/enemy/Deadly/Cleave/\bAP\b/Weapons? gain/` 50_battle.js:511 |
| Faction | The Yew Heart | Your Armies can't equip full plate, gothic plate, or shields | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 |
| Faction | The Stonewrights | You begin the game with a Masonry (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Chapter House | You begin the game with a Chapel (no upkeep) | `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Levy Lords | You begin the game with a Muster Field (no upkeep) | `/Equip/Shield/Weapon/Muster/Retinue/\bArm(y/ies)\b/Pillage/\bMove\b/` 70_rules.js:159 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:847 |
| Faction | The Endless Host | while you don't, you must send all of your Prowess Envoys in the Envoy Phase | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:62 · `/Envoy/Condemn/Endorse/\bvote/` 70_rules.js:157 |

