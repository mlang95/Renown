# Wiring audit

Board: `references\settlement_board.html` · 556 clauses: 468 wired, 49 matched only by a board regex (check by hand), **39 unwired**.

efx key prefixes in this build: h, i, w, f, F, s

## Unwired: no rules code reads it (39)

| Kind | Piece | Clause | Read only by the AI |
|---|---|---|---|
| Holding | Esteemed Bank | Each Empire Phase |  |
| Holding | Sail Loft | gain Reinforce 5 |  |
| Holding | Priory | it Fails instead |  |
| Holding | Episcopal Court | min 0 |  |
| Holding | Black Market | Extorts from a Black Market don't trigger Black Market |  |
| Holding | Skirmish Field | while doing so |  |
| Holding | Imperial Palace | it passes instead |  |
| Holding | Ministry of Military Strategy | and your opponent doesn't |  |
| Holding | Ministry of Military Strategy | max initiative is increased to 6 |  |
| Holding | Studium Generale | May gain one Sovereign Domain effect without spending the Domain Points |  |
| Holding | Whispering Undercroft | they must Perform that declared action at the declared target |  |
| Infrastructure | Bridges | Stone Roads may be built over Water |  |
| Wonder | Colossus | you may support your own Prowess Envoys before other players vote |  |
| Wonder | The Grand Exchange | In addition |  |
| Wonder | The Grand Exchange | whenever you generate Trade Income from a Trade Partner |  |
| Wonder | The Eternal Sepulchre | If your Public Order would ever be less than 6 |  |
| Wonder | The Eternal Sepulchre | set it to 6 instead |  |
| Faction | The Bandit King | Empire Phase start: you may control one Bandit Camp outside your Territory |  |
| Faction | The Gilded Path | You can't refuse a Trade Agreement |  |
| Faction | The Ancient Wilds | You must accept the first Non-Aggression Pact each player or Alliance offers you |  |
| Faction | The Luminous Court | You must accept a Peace Treaty if one is offered |  |
| Faction | The Grand Compact | Players who sign a Trade Agreement with you are considered to be in a Defensive Alliance with you |  |
| Faction | The Broken Banner | Each Winter Negotiation Phase you must accept the highest Negotiate that offers you a Military or Defensive Alliance plus gold next Winter |  |
| Faction | The Broken Banner | Until that gold is paid you are its mercenary: you must Support each of its Envoys with at least 1 Influence |  |
| Faction | The Broken Banner | Leaving that Alliance before then puts you At War with it |  |
| Faction | The Forked Tongue | Your Treaties are never automatically canceled or voided by game events |  |
| Faction | The Forked Tongue | Other players may still End Treaty with you |  |
| Faction | The Hall of Masks | you have that Faction's mechanic this turn |  |
| Faction | The Hall of Masks | You can't choose that same Faction next turn |  |
| Faction | The Squatters' Crown | all your Armies begin inside your Settlements |  |
| Faction | The Wandering Crown | Raw Material Holdings within your Reach are always active and take no Settlement Ward | registry:raw_noclaim |
| Faction | The Wandering Crown | You may begin a new Army adjacent to any existing Army with a Settle or Muster action |  |
| Faction | The Wandering Crown | Nomads pay no upkeep |  |
| Faction | The Dukedom | The Duke begins the game trading with every player under a Non-Aggression Pact |  |
| Faction | The Dukedom | none of these can be reinstated while At War with the Duke |  |
| Faction | The Dukedom | The Duke may optionally choose a Faction |  |
| Faction | The Greenward Charter | You may charter Settlements on Grassland in addition to Hills |  |
| Faction | The Last Arrivals | You place your starting Town after every other player has placed theirs | registry:settle_late |
| Faction | The Last Arrivals | it need not be placed near the board edge |  |

## Only a rules-code regex matches (check it acts) (49)

| Kind | Piece | Clause | Regex |
|---|---|---|---|
| Wonder | Colossus | Gain Immune Panic | `/Gain Immune Panic/` 50_battle.js:87 |
| Faction | The Battering Ram | You begin the game with a Siege Camp (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Boundless Steppe | You begin the game with a Stable (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Bandit King | You begin the game with a Smuggler's Nook (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Bandit King | When a Bandit Camp is spawned, you may place it in your Outlaw Country instead | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Bandit King | You cannot Build Holdings which require Piety or Prowess Standing | `/(?:can't/cannot)\b[^.]*\bbuild (?:Holdings/Pursuits) (?:that/which) re/` 30_empire.js:869 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:872 |
| Faction | The Crimson Tide | You begin the game with a Harbor (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Entwined Crown | Once per game, you may join an Alliance without unanimous consent, or form one with a player who isn't in an Alliance | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Gilded Crescent | You begin the game with an Inn (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Gilded Path | You begin the game with an Artisan Workshop (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Iron Throne | You begin the game with a Citadel (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Merchant Republics | You begin the game with Stone Roads (no upkeep, can't be Razed) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Merchant Republics | When another player becomes eligible, you must attempt once to Sign a Trade Agreement with them | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/another player/` 70_rules.js:229 |
| Faction | The Ancient Wilds | If that player later joins an Alliance, this is considered satisfied for that Alliance | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Bloodied Cross | You may Sacred War at Rising Piety instead of Sovereign Piety, with no cap on active Sacred Wars | `/(Rising/Established/Sovereign)\s+(Industry/Prowess/Cunning/Piety)/` 10_table.js:966 · `/(Rising/Established/Sovereign)\s+(Industry/Prowess/Cunning/Piety)/` 30_empire.js:925 |
| Faction | The Blazing Standard | You begin the game with a Preceptory of the Knight's Templar (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Blazing Standard | When you Declared War via Sacred War, that player takes a Panic Check at the start of every Battle, after lines are formed | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Blazing Standard | During Envoy Declaration, if you don't have an Army of 25 Knight's Templar, you must send a Prowess Envoy | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Blazing Standard | if it passes, you must muster an Army until it holds 25 Knight's Templar Retinues | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Inner Circle | Once per Envoy Phase, you may spend 1 of an ally's Influence, targeting your own Envoys if you wish | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Luminous Court | You can't build Industry Holdings | `/(?:can't/cannot) (pursue/build)/` 30_empire.js:872 |
| Faction | The Pale Throne | Your Armies always have Unwieldy | `/Armies always have Unwieldy/` 50_battle.js:65 |
| Faction | The Sublime Gate | When you perform a Muster action, you may muster Retinues and equipment from your Trade Partners' Holdings | `/\bPerform endorsed (Build/Improve/Settle/Expand)\b/\bPerform (?:a )?(M/` 20_state.js:546 · `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Velvet Hand | When a player Supports an Envoy you sent and it passes, they gain Faith +1 | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Velvet Hand | if that Envoy is Endorsed, they Extort 500 gold from you | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Ashen Vale | All your Retinues have Poison | `/Retinues have Poison/` 50_battle.js:70 |
| Faction | The Ashen Vale | You can't build an Apothecary, Infirmary, or Hospitaller | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:872 |
| Faction | The Forked Tongue | You may hold any number of Treaties at once with any number of players, even contradictory ones | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Forked Tongue | When something would normally force a Treaty to cancel, you choose which obligation to honor and keep all your Treaties intact | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Hall of Masks | Empire Phase start: choose another player's Faction | `/another player/` 70_rules.js:229 |
| Faction | The Smoldering Crown | You begin the game with a Secret Cellar (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Squatters' Crown | You start with an additional Army | `/additional Army/` 20_state.js:552 |
| Faction | The Squatters' Crown | To Occupy a Settlement, begin a Battle adjacent to it as if Sieging, but instead Battle the Garrison and any Armies at War with you or sharing its owner | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Squatters' Crown | if you win (or there's no force to fight), move inside | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Squatters' Crown | In the Upkeep Phase, you only pay upkeep on your Armies | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Squatters' Crown | You count as having all Infrastructure of your Occupied Settlements, and always count as having Craft 5 | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Wandering Crown | Your Armies function as Settlements — a Band, Tribe, or Horde, upgraded accordingly — count as Settlements with Reach 3, and each has a Muster Field | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Wandering Crown | You may have one additional Army per Era, starting with two | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/additional Army/` 20_state.js:552 |
| Faction | The Wandering Crown | You can't build Infrastructure, but may build Holdings | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/(?:can't/cannot) (pursue/build)/` 30_empire.js:872 |
| Faction | The Wandering Crown | When an Army is destroyed, so is its Settlement | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Dukedom | The Duke sees all private actions, resolves player actions, and manages Bandit Mechanics | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Dukedom | If the Duke is eliminated, the game ends | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Yew Heart | You begin the game with a Fletchery (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Yew Heart | Your Armies must always have a ranged weapon, and Ranged Weapons gain +1 to Strike | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/must always (?:equip/have) a ranged weapon/` 30_empire.js:857 |
| Faction | The Yew Heart | Your Armies can't equip full plate, gothic plate, or shields | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |
| Faction | The Stonewrights | You begin the game with a Masonry (no Ward, Natural) | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 · `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Chapter House | You begin the game with a Chapel (no upkeep) | `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Levy Lords | You begin the game with a Muster Field (no upkeep) | `/begin the game with (?:an? )?([^(.;]+?)\s*\((?:no Ward/no upkeep)/` 30_empire.js:843 |
| Faction | The Endless Host | while you don't, you must send all of your Prowess Envoys in the Envoy Phase | `/,\s*(?:or\s+)?/\s+or\s+(?=(?:perform/build/enter/declare/sign/target)\/` 70_rules.js:59 |

