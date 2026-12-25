# Monument paths — worksheet for cutting one step (Dec 21 2026)

Generated from `renown_data_d10.py` (NODES, Efficient links; deprecated Holdings left out; display names). Every path below runs root Holding › 4 steps › Monument (6 Holdings), except Manor House (4) and Court Armoury's Animal Husbandry route (5). Cutting one step = deprecate it, fold or drop its effect, and point its child's Efficient at its parent.

## Shared steps (one cut shortens every Monument listed)

| Step | Unlock | Effect | Monuments through it | Named in board/AI code |
|---|---|---|---|---|
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Imperial Palace, Office of Works, Ossuary Crypt, Papal Palace, Sacristy Redoubt |  |
| Alchemy | - | Gold +2500; Craft +2 | Ministry of Military Strategy, Ossuary Crypt, Sacred Preceptory, Studium Generale, Whispering Undercroft |  |
| Supply Depot | Rising Industry | Upkeep -2000; Armies and Garrisons within your Settlements gain Immune Strained | Black Hold, Imperial Palace, Sacristy Redoubt |  |
| Citadel | Rising Industry | Siege Timer +4; May Muster an Army in a Settlement under Siege and its Muster Timers count down | Black Hold, Imperial Palace, Sacristy Redoubt | 1 |
| Harbor | Rising Industry | Can Trade; Craft +3; In Spring: Extort 1000 per player without Harbor | Merchant Armoury, Port Authority, Thieves' Guild | 1 |
| Market Square | 1 Rising | Gold +1000; Craft +2 | Aristocratic Court, Inquisitorial Palace, Senate Hall |  |
| Blacksmith | Rising Industry | Craft +5; Unlocks Wrought Weapons | Advanced Blast Furnace, Polish House |  |
| Finery | Established Industry | Craft +3; Weapons gain -1AP | Advanced Blast Furnace, Polish House |  |
| Forge | Established Industry | Craft +2; Unlocks Forged Tier Weapons | Advanced Blast Furnace, Polish House |  |
| Joinery | Rising Industry | Craft +2; Unlocks Buckler Shield; Armies Equipped with a 2H Weapon may Equip a Buckler Shield | College of Arms, Court Armoury |  |
| Academy | 1 Established | Upkeep -1000; Influence +2 | Ministry of Military Strategy, Studium Generale |  |
| University | 2 Established | Faith +1 per Rising Standing; Influence +1 per Rising Standing; Max Influence +1 on every Envoy | Ministry of Military Strategy, Studium Generale |  |
| Secret Cellar | Rising Cunning | Passed Cunning envoys Recoup 1000 Gold | Outlaw Rookery, Thieves' Guild |  |
| Smuggler's Nook | Rising Cunning | Whenever you perform a Cunning Action, gain Faith +1; Both Bandit Camps & you have Authority +1 on Cunning Envoys | Outlaw Rookery, Thieves' Guild |  |
| Rogue Network | Established Cunning | Immune Local Unrest; Bandit Camps and Armies within your Province don't target you and instead target another player at random | Outlaw Rookery, Thieves' Guild | 1 |
| Chandlery | - | Craft +1; Prepared Cunning 1; Bolstered 1 | Eternal Sepulchre, Sacred Preceptory |  |

## Each Monument

### Advanced Blast Furnace (Sovereign Industry + Rising Prowess)
Craft +5; Unlocks Wrought Equipment & Crafted Weapons

- Furnace › Blacksmith › Finery › Forge › Master Workshop › Advanced Blast Furnace

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Furnace | - | Gold +1000; Unlocks Cast Weapons | — |
| Blacksmith | Rising Industry | Craft +5; Unlocks Wrought Weapons | Polish House |
| Finery | Established Industry | Craft +3; Weapons gain -1AP | Polish House |
| Forge | Established Industry | Craft +2; Unlocks Forged Tier Weapons | Polish House |
| Master Workshop | Established Industry | Craft +5; Add Serrated to Weapons | — |

### Aristocratic Court (Sovereign Industry + Rising Cunning)
Whenever another player performs a Diplomacy action targeting another player, Extort 3000 from both players; Up to three times in the Intrigue Phase: spend 1000 Gold to choose another player with unspent Influence and an Envoy; 1 of their Influence Supports or Opposes it, as you choose

- Courtyard › Market Square › Merchant Quarter › Artisan Workshop › Court Artists › Aristocratic Court
- Courtyard › Market Square › Merchant Quarter › Money Lending › Esteemed Bank › Aristocratic Court

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Courtyard | - | Craft +1; Faith +1 | — |
| Market Square | 1 Rising | Gold +1000; Craft +2 | Inquisitorial Palace, Senate Hall |
| Merchant Quarter | Rising Industry | Craft +5; Trade Partners gain Craft +3 | — |
| Artisan Workshop | Established Industry | Gold +3000; Faith +1 | — |
| Court Artists | Established Industry | In Spring: Extort 1000 twice; Targets of Extort from Court Artist gain Faith +1 | — |
| Money Lending | Established Industry | In Spring: you may loan money to another player at 100 per 1000/turn interest (minimum 100); on Default: you may Declare War on them at once (ignoring Non-Aggression Pacts and Truce Timers); Extort 1000 | — |
| Esteemed Bank | Established Industry | In Spring: Gold +1000 per 10000 in Treasury | — |

### Baggage Train (Sovereign Prowess)
Speed +5; Unlocks Wrought Equipment; Gain Immune Blocked; Once per turn: when one of your Armies performs a Prowess action, that Army may perform another Prowess action

- Salt Works › Butchery › Charcoal Burner › Smokehouse › Levy Hall › Baggage Train
- Animal Husbandry › Butchery › Charcoal Burner › Smokehouse › Levy Hall › Baggage Train

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Salt Works | - | Gold +2000; Craft +1 | — |
| Butchery | - | Craft +5; Supply -1000 | — |
| Charcoal Burner | - | Craft +2; Gold +2000 | — |
| Smokehouse | Rising Prowess | Upkeep -2000; Supply -1000 | — |
| Levy Hall | Established Prowess | Faith +1; Supply -1000; Unlocks Cast Equipment | — |
| Animal Husbandry | - | Upkeep -2000; Unlocks Gambeson | — |

### Ballistarium (Sovereign Prowess)
Unlocks Crossbow; Deadly +2 (Ranged Weapons)

- Carpentry › Fletchery › Training Grounds › Skirmish Field › Archery Butts › Ballistarium

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Fletchery | Rising Prowess | Supply -1000; Unlocks Hunting Bow | — |
| Training Grounds | Rising Prowess | Gain Ranger; Unlocks Javelin | — |
| Skirmish Field | Established Prowess | Unlocks Longbow & Tower Shield; May use Tower Shield with 2H Ranged Weapons Equipped; while doing so, may only use the Defensive Formation or Fall Back Tactics | — |
| Archery Butts | Established Prowess | Unlocks Pilum; Gain Advanced Ranger | — |

### Black Hold (Sovereign Cunning + Rising Industry)
Reach +3; In Winter, Destabilize every other player's Settlement within your Reach; Whenever a bordering player sends an Envoy, it gains Authority -1

- Quarry › Masonry › Supply Depot › Citadel › Tenebrous Oubliette › Black Hold

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Imperial Palace, Office of Works, Ossuary Crypt, Papal Palace, Sacristy Redoubt |
| Supply Depot | Rising Industry | Upkeep -2000; Armies and Garrisons within your Settlements gain Immune Strained | Imperial Palace, Sacristy Redoubt |
| Citadel | Rising Industry | Siege Timer +4; May Muster an Army in a Settlement under Siege and its Muster Timers count down | Imperial Palace, Sacristy Redoubt |
| Tenebrous Oubliette | Established Cunning | Reach +2; Whenever a bordering player Supports, reduce that Support by 2 | — |

### College of Arms (Sovereign Industry)
Unlocks Wrought Equipment & Heater Shield; Immune Cleave while a Shield is Equipped

- Carpentry › Joinery › Shieldwright › Buckler School › Pavisiers' Yard › College of Arms
- Salt Works › Joinery › Shieldwright › Buckler School › Pavisiers' Yard › College of Arms
- Furnace › Joinery › Shieldwright › Buckler School › Pavisiers' Yard › College of Arms

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Joinery | Rising Industry | Craft +2; Unlocks Buckler Shield; Armies Equipped with a 2H Weapon may Equip a Buckler Shield | Court Armoury |
| Shieldwright | Rising Industry | Craft +3; Shield Initiative penalty reduced by 1; Unlocks Targe Shield | — |
| Buckler School | Established Industry | Unlocks Kite Shield; Gain Guige Strap; Armies gain Phalanx | — |
| Pavisiers' Yard | Established Industry | Craft +5; Unlocks Tower Shield & Leather; Immune Cleave in Defensive Formation with a Shield Equipped | — |
| Salt Works | - | Gold +2000; Craft +1 | — |
| Furnace | - | Gold +1000; Unlocks Cast Weapons | — |

### Court Armoury (Sovereign Industry)
Gold +2000; Unlocks Forged Weapons & Gothic Plate

- Animal Husbandry › Tannery › Armory › Gilded Foundry › Court Armoury
- Carpentry › Joinery › Tannery › Armory › Gilded Foundry › Court Armoury
- Salt Works › Joinery › Tannery › Armory › Gilded Foundry › Court Armoury
- Furnace › Joinery › Tannery › Armory › Gilded Foundry › Court Armoury

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Animal Husbandry | - | Upkeep -2000; Unlocks Gambeson | — |
| Tannery | - | Craft +5; Unlocks Leather Armour | — |
| Armory | Rising Industry | Craft +3; Unlocks Chainmail | — |
| Gilded Foundry | Established Industry | Unlocks Wrought Weapons & Full Plate; Gain Gusseted | — |
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Joinery | Rising Industry | Craft +2; Unlocks Buckler Shield; Armies Equipped with a 2H Weapon may Equip a Buckler Shield | College of Arms |
| Salt Works | - | Gold +2000; Craft +1 | — |
| Furnace | - | Gold +1000; Unlocks Cast Weapons | — |

### Eternal Sepulchre (Sovereign Piety)
Faith +2; Gold +500 per Faith; Empire Phase start: you may perform an Endorsed Spread Truth

- Carpentry › Chandlery › Reliquary Sanctum › Pilgrimage Site › Unforgotten Shrine › Eternal Sepulchre

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Chandlery | - | Craft +1; Prepared Cunning 1; Bolstered 1 | Sacred Preceptory |
| Reliquary Sanctum | Rising Piety | Faith +1; First two Doubt gained each turn reduced by 1 | — |
| Pilgrimage Site | Established Piety | Faith +1; In Spring: Extort 1000 from each other player without a Pilgrimage Site; each other player without a Pilgrimage Site gains Doubt +1 | — |
| Unforgotten Shrine | Established Piety | When your Piety actions give their target Faith, it gains Faith +1 more; when they give Doubt, it gains Doubt +1 more | — |

### Imperial Palace (Sovereign Prowess + Rising Industry)
If your Envoy would fail, it passes instead; Each Empire Phase: each non-allied player with a lower Prowess value gains Doubt +2; Immune Imperial Overstretch

- Quarry › Masonry › Supply Depot › Citadel › Castle Hall › Imperial Palace

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Office of Works, Ossuary Crypt, Papal Palace, Sacristy Redoubt |
| Supply Depot | Rising Industry | Upkeep -2000; Armies and Garrisons within your Settlements gain Immune Strained | Black Hold, Sacristy Redoubt |
| Citadel | Rising Industry | Siege Timer +4; May Muster an Army in a Settlement under Siege and its Muster Timers count down | Black Hold, Sacristy Redoubt |
| Castle Hall | Established Prowess | Doubt +1; Faith +1 per Army; Upkeep -2000; Tax +2000; Reach +2 | — |

### Inquisitorial Palace (Sovereign Piety)
Doubt +1; Unlocks Grand Vizier which uses your Piety Value instead of Cunning; All player actions that cause Doubt are increased by 1; In Spring: you may remove one Bandit Camp, then gain Faith +1. Its Treasury is lost.

- Courtyard › Market Square › Episcopal Court › Interrogation Chambers › Execution Dock › Inquisitorial Palace

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Courtyard | - | Craft +1; Faith +1 | — |
| Market Square | 1 Rising | Gold +1000; Craft +2 | Aristocratic Court, Senate Hall |
| Episcopal Court | Rising Piety | Faith +1; Reduce the first instance of Doubt each turn by 1 | — |
| Interrogation Chambers | Rising Piety | In Spring: Extort 5000; Doubt from actions targeting you is reduced by 1 | — |
| Execution Dock | Established Piety | Prepared 1; Players whose actions targeting you would cause Doubt (before modifiers) gain Doubt +1 | — |

### Manor House (Sovereign Industry)
In Fall: Gold +100 per active Holding in your Hamlet

- Plant Nursery › Herb Garden › Spice Merchant › Manor House
- Vine Nursery › Vineyard › Winery › Manor House
- Arboretum › Orchard › Cidery › Manor House
- Apiary › Brewhouse › Meadery › Manor House
- Arable Land › Bakery › Mill › Manor House

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Plant Nursery | - | Gold +1000; Craft +4 | — |
| Herb Garden | Rising Industry | Gold +2000; Craft +2 | — |
| Spice Merchant | Rising Industry | Gold +4000; Craft +4; Exposed 1 | — |
| Vine Nursery | - | Gold +2000 in Fall | — |
| Vineyard | Rising Industry | Gold +3000 in Fall | — |
| Winery | Rising Industry | Gold +1000; Craft +5 | — |
| Arboretum | - | Gold +1500 | — |
| Orchard | Rising Industry | Gold +1000; Gold +1000 in Fall | — |
| Cidery | Rising Industry | Gold +1000; Craft +4; Faith +1 in Fall | — |
| Apiary | - | Gold +1000; Craft +1 | — |
| Brewhouse | Rising Industry | Gold +2000; Craft +3 | — |
| Meadery | Rising Industry | Gold +2000; Faith +1 in Winter; Speed +5 in Winter | — |
| Arable Land | - | Gold +2000 in Fall | — |
| Bakery | Rising Industry | Gold +1000; Faith +1 in Summer | — |
| Mill | Rising Industry | Upkeep -2000; Gold +3000 in Fall | — |

### Marshal Tiltyard (Sovereign Prowess)
Supply -1000; Unlocks Lances; Armies must be equipped with Lance; Initiative +1

- Animal Husbandry › Stable › Saddlery › Avenery › Farriery › Marshal Tiltyard
- Inn › Stable › Saddlery › Avenery › Farriery › Marshal Tiltyard

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Animal Husbandry | - | Upkeep -2000; Unlocks Gambeson | — |
| Stable | 1 Rising | Speed +2; Unlocks Cavalry Spears with Blacksmith | — |
| Saddlery | 1 Rising | Gold +1000; Speed +1; Unlocks Lances with Advanced Blast Furnace | — |
| Avenery | Established Prowess | Gold +1000; Speed +1; Cavalry Spears gain Cavalry Charge | — |
| Farriery | Established Prowess | Gold +1000; Speed +1; Unlocks Cavalry Spears; Lances gain Cavalry Charge | — |
| Inn | - | Gold +500; Influence +1; Reach +1 | — |

### Merchant Armoury (Sovereign Prowess + Rising Industry)
Unlocks Forged Equipment; gain Corsair Fleet

- Fishmongery › Harbor › Shipyard › Hiring Quay › Spoils Wharf › Merchant Armoury

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Fishmongery | - | Gold +2000; Craft +2 | — |
| Harbor | Rising Industry | Can Trade; Craft +3; In Spring: Extort 1000 per player without Harbor | Port Authority, Thieves' Guild |
| Shipyard | Rising Industry | Craft +5; Unlocks Cast Equipment; gain Sea Lanes | — |
| Hiring Quay | Rising Prowess | Unlocks Marines for Muster; gain Steady; gain Reinforce 5 | — |
| Spoils Wharf | Established Prowess | Unlocks Wrought Equipment; Speed +3; When you would collect Spoils of War or Sack a Settlement, Extort twice the amount | — |

### Ministry of Military Strategy (Sovereign Prowess)
Always gains Seize the Initiative, and your opponent doesn't; max initiative is increased to 6; Gain Drilled

- Peat Bog › Alchemy › Academy › University › War College › Ministry of Military Strategy

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Peat Bog | - | Gold +2000; Craft +1 | — |
| Alchemy | - | Gold +2500; Craft +2 | Ossuary Crypt, Sacred Preceptory, Studium Generale, Whispering Undercroft |
| Academy | 1 Established | Upkeep -1000; Influence +2 | Studium Generale |
| University | 2 Established | Faith +1 per Rising Standing; Influence +1 per Rising Standing; Max Influence +1 on every Envoy | Studium Generale |
| War College | Established Prowess | Faith +1; Influence +2 while At War; Unlocks Sergeants for Muster | — |

### Office of Works (Sovereign Industry)
Siege Timer +2; Build Timer -2; Settlements & allied Armies inside them are not affected by 'Settlements being Besieged' restrictions

- Quarry › Masonry › Trade Guild › College of Engineering › Masons' Guild › Office of Works

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Imperial Palace, Ossuary Crypt, Papal Palace, Sacristy Redoubt |
| Trade Guild | Rising Industry | Repair Timer -1; No Upkeep on Developed Infrastructure; Upkeep -1000 | — |
| College of Engineering | Established Industry | Build Timer -1; No Upkeep on Sophisticated Infrastructure; Upkeep -1000 | — |
| Masons' Guild | Established Industry | Build Timer -1; No Upkeep on Prodigious Infrastructure; Upkeep -1000 | — |

### Ordnance Yard (Sovereign Prowess + Rising Industry)
Siege Timer -2; Unlocks Arquebus

- Carpentry › Siege Camp › Abatis Field › Siege Works › Battery Park › Ordnance Yard
- Furnace › Siege Camp › Abatis Field › Siege Works › Battery Park › Ordnance Yard

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Siege Camp | Rising Prowess | Siege Timer -1; Armies do not pay Supply while laying Siege; Armies gain Immune Strained during Lay Siege | — |
| Abatis Field | Rising Prowess | Settlements you Siege can't Sally Forth | — |
| Siege Works | Established Prowess | Siege Timer -1; Siege Timers count down in Winter | — |
| Battery Park | Established Prowess | Your Siege Timers count down twice each turn instead of once | — |
| Furnace | - | Gold +1000; Unlocks Cast Weapons | — |

### Ossuary Crypt (Sovereign Cunning + Rising Piety)
No longer affected by all Public Order effects (positive or negative): no Uprisings or Living Saints; Your Settlements gain Immune Convert

- Peat Bog › Alchemy › Toxicarium › Charnel House › Plague Pit › Ossuary Crypt
- Inn › Forgotten Catacombs › Toxicarium › Charnel House › Plague Pit › Ossuary Crypt
- Quarry › Masonry › Toxicarium › Charnel House › Plague Pit › Ossuary Crypt

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Peat Bog | - | Gold +2000; Craft +1 | — |
| Alchemy | - | Gold +2500; Craft +2 | Ministry of Military Strategy, Sacred Preceptory, Studium Generale, Whispering Undercroft |
| Toxicarium | Rising Cunning | Weapons gain Poison; Endorsed Cunning envoys give an additional Doubt +1 to Target | — |
| Charnel House | Established Cunning | All Piety actions that give Doubt give an additional Doubt +1 | — |
| Plague Pit | Established Cunning | Indecisive, Aimless, & Impoverished effects are doubled for all players; Immune Wavering Devotion | — |
| Inn | - | Gold +500; Influence +1; Reach +1 | — |
| Forgotten Catacombs | Rising Cunning | Whenever you are the target of an Extort, reduce the Extort amount by 1000 | — |
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Imperial Palace, Office of Works, Papal Palace, Sacristy Redoubt |

### Outlaw Rookery (Sovereign Cunning)
In Winter: you may place a Bandit Camp in your Outlaw Country; In Winter: you may perform Endorsed Foster Rebellion; You may choose the targets of Bandit Camps within your Province & allied Territory

- Inn › Secret Cellar › Smuggler's Nook › Rogue Network › Syndicate Hub › Outlaw Rookery

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Inn | - | Gold +500; Influence +1; Reach +1 | — |
| Secret Cellar | Rising Cunning | Passed Cunning envoys Recoup 1000 Gold | Thieves' Guild |
| Smuggler's Nook | Rising Cunning | Whenever you perform a Cunning Action, gain Faith +1; Both Bandit Camps & you have Authority +1 on Cunning Envoys | Thieves' Guild |
| Rogue Network | Established Cunning | Immune Local Unrest; Bandit Camps and Armies within your Province don't target you and instead target another player at random | Thieves' Guild |
| Syndicate Hub | Established Cunning | Whenever a Bandit Camp within your Province Extorts, you may Extort that amount instead; Endorsed Foster Rebellion places a Bandit Camp of 25 Retinues instead | — |

### Outrider Intercept Post (Sovereign Cunning + Rising Prowess)
Every Skirmish, you may force your opponent to reveal their Tactic Card they selected before you select your own; You may Fall Back in the first Skirmish

- Inn › Courier Network › Caravanery › Toll House › Beacon Towers › Outrider Intercept Post
- Animal Husbandry › Courier Network › Caravanery › Toll House › Beacon Towers › Outrider Intercept Post

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Inn | - | Gold +500; Influence +1; Reach +1 | — |
| Courier Network | - | In Winter: Extort 1000; Intrigue Phase: Authority -1 on one Envoy | — |
| Caravanery | - | Speed +2; In Winter: Extort 1000; Prepared Intercept Caravan 1; Speed -2 to non-allied Armies in your Province; In Winter: you may select an Army within your Province and move it up to its modified Speed | — |
| Toll House | Rising Cunning | In Winter: Extort 1000; Extort 2000 when non-allied Army ends a Prowess action within your Province | — |
| Beacon Towers | Established Cunning | Supply -2000; Whenever an at-War player performs a March action, you may perform a Prowess action | — |
| Animal Husbandry | - | Upkeep -2000; Unlocks Gambeson | — |

### Papal Palace (Sovereign Piety)
In Spring: you may perform Tithe on each other player with lower Piety; You no longer pay cost for Piety Envoys

- Quarry › Masonry › Priory › Abbey › Monastery › Papal Palace
- Fishmongery › Stew Pond › Priory › Abbey › Monastery › Papal Palace

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Imperial Palace, Office of Works, Ossuary Crypt, Sacristy Redoubt |
| Priory | Rising Piety | Faith +1; If your Piety Envoy would be Condemned, it Fails instead | — |
| Abbey | Established Piety | Upkeep -2000; Prepared Piety 1 | — |
| Monastery | Established Piety | Faith +2; Influence +2; Reach +2 | — |
| Fishmongery | - | Gold +2000; Craft +2 | — |
| Stew Pond | - | Upkeep -3000 | — |

### Polish House (Sovereign Industry)
Gold +5000; Craft +10; Exposed 1

- Furnace › Blacksmith › Finery › Forge › Jewelry Foundry › Polish House

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Furnace | - | Gold +1000; Unlocks Cast Weapons | — |
| Blacksmith | Rising Industry | Craft +5; Unlocks Wrought Weapons | Advanced Blast Furnace |
| Finery | Established Industry | Craft +3; Weapons gain -1AP | Advanced Blast Furnace |
| Forge | Established Industry | Craft +2; Unlocks Forged Tier Weapons | Advanced Blast Furnace |
| Jewelry Foundry | Established Industry | Gold +3000; Craft +5; Exposed 1 | — |

### Port Authority (Sovereign Industry)
Craft +10; Gold +200 per Craft

- Fishmongery › Harbor › Fish Weir › Cooperage › Emporium › Port Authority

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Fishmongery | - | Gold +2000; Craft +2 | — |
| Harbor | Rising Industry | Can Trade; Craft +3; In Spring: Extort 1000 per player without Harbor | Merchant Armoury, Thieves' Guild |
| Fish Weir | Established Industry | Gold +2500 | — |
| Cooperage | Established Industry | Gold +1000; Craft +5 | — |
| Emporium | Established Industry | Gold +3000; Trade Partners gain Craft +3 | — |

### Royal Pavilion (Sovereign Prowess)
Unlocks Wrought Equipment; Deadly +2 (Melee Weapons); Cleave +2; Immune Strained

- Courtyard › Conditioning Field › Coliseum › Grand Tournament › Festival & Games › Royal Pavilion

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Courtyard | - | Craft +1; Faith +1 | — |
| Conditioning Field | Rising Prowess | Armies gain Nimble; gain Immune Unwieldy | — |
| Coliseum | Rising Prowess | Faith +2 while at War; Unlocks Man-at-Arms for Muster | — |
| Grand Tournament | Established Prowess | Reach +1; Armies gain Riposte | — |
| Festival & Games | Established Prowess | Supply -1000; Faith +1 while not at War; Gain Florentine | — |

### Sacred Preceptory (Sovereign Piety + Established Prowess)
Faith +3 while a Sacred War is active; While a Sacred War is active, gain Fear; Unlocks Knight's Templar for Muster; Unlocks Wrought Equipment

- Peat Bog › Alchemy › Apothecary › Infirmary › Hospitaller › Sacred Preceptory
- Carpentry › Chandlery › Apothecary › Infirmary › Hospitaller › Sacred Preceptory

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Peat Bog | - | Gold +2000; Craft +1 | — |
| Alchemy | - | Gold +2500; Craft +2 | Ministry of Military Strategy, Ossuary Crypt, Studium Generale, Whispering Undercroft |
| Apothecary | Rising Piety | Gold +1500; Gain Recover 8, or improve Recover by +1 | — |
| Infirmary | Established Piety | Supply -1000; Recover +1 | — |
| Hospitaller | Established Piety | Recover improved by +1; Gain Enduring | — |
| Carpentry | - | Gold +1000; Build Timer -1 | — |
| Chandlery | - | Craft +1; Prepared Cunning 1; Bolstered 1 | Eternal Sepulchre |

### Sacristy Redoubt (Sovereign Piety + Rising Industry)
Whenever a Siege Timer against a Settlement you Control counts down, the sieging Army gains Fatigue +1; Your Settlements gain Immune Raze

- Quarry › Masonry › Supply Depot › Citadel › Fortified Church › Sacristy Redoubt

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Quarry | - | Gold +2000; Craft +1 | — |
| Masonry | - | Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000 | Black Hold, Imperial Palace, Office of Works, Ossuary Crypt, Papal Palace |
| Supply Depot | Rising Industry | Upkeep -2000; Armies and Garrisons within your Settlements gain Immune Strained | Black Hold, Imperial Palace |
| Citadel | Rising Industry | Siege Timer +4; May Muster an Army in a Settlement under Siege and its Muster Timers count down | Black Hold, Imperial Palace |
| Fortified Church | Established Piety | Garrisons gain Immune Fatigue; Immune Mounting Panic, War Weariness & Invasion; Upkeep -5000 | — |

### Senate Hall (Sovereign Piety)
Faith +1; Influence +1 per other player; Intrigue Phase: you may Condemn an At War player's Envoy or Endorse an Ally's Envoy

- Courtyard › Market Square › Jester's Court › Bell Tower › Chancery › Senate Hall

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Courtyard | - | Craft +1; Faith +1 | — |
| Market Square | 1 Rising | Gold +1000; Craft +2 | Aristocratic Court, Inquisitorial Palace |
| Jester's Court | Rising Piety | First Oppose on an Envoy of yours each Envoy Phase: reduce by 1 | — |
| Bell Tower | Rising Piety | Faith +1; Influence +1; Upkeep -1500 | — |
| Chancery | Established Piety | Once per Diplomacy Phase: you may cause a Sign Treaty action to fail; Other non-vassal players gain Faith +1 per Signed Treaty with you besides Peace | — |

### Serfdom (Sovereign Cunning)
Build Timer -2; Gold +500 per Doubt

- Salt Works › Workyard › Villein Hovels › Tally House › Labor Fief › Serfdom

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Salt Works | - | Gold +2000; Craft +1 | — |
| Workyard | Rising Cunning | Gold +2500; Doubt +1; Build Timer -1 | — |
| Villein Hovels | Rising Cunning | Faith +1; Upkeep -4000 | — |
| Tally House | Established Cunning | Gold +2500; Craft +3; Doubt +1 | — |
| Labor Fief | Established Cunning | Upkeep -2000; Doubt +1; Build Timer -1 | — |

### Studium Generale (3 Established)
Gold +500 per Influence; Max Influence +1 per Established Standing; May gain one Sovereign Domain effect without spending the Domain Points

- Peat Bog › Alchemy › Academy › University › Collegium Archives › Studium Generale

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Peat Bog | - | Gold +2000; Craft +1 | — |
| Alchemy | - | Gold +2500; Craft +2 | Ministry of Military Strategy, Ossuary Crypt, Sacred Preceptory, Whispering Undercroft |
| Academy | 1 Established | Upkeep -1000; Influence +2 | Ministry of Military Strategy |
| University | 2 Established | Faith +1 per Rising Standing; Influence +1 per Rising Standing; Max Influence +1 on every Envoy | Ministry of Military Strategy |
| Collegium Archives | 2 Established | Influence +1 per Established Standing; Authority +1 on every Envoy | — |

### Thieves' Guild (Sovereign Cunning)
Whenever you Extort 500 or more, Gold +500

- Inn › Secret Cellar › Smuggler's Nook › Rogue Network › Black Market › Thieves' Guild
- Fishmongery › Harbor › False Lights › Corsair Haven › Black Market › Thieves' Guild

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Inn | - | Gold +500; Influence +1; Reach +1 | — |
| Secret Cellar | Rising Cunning | Passed Cunning envoys Recoup 1000 Gold | Outlaw Rookery |
| Smuggler's Nook | Rising Cunning | Whenever you perform a Cunning Action, gain Faith +1; Both Bandit Camps & you have Authority +1 on Cunning Envoys | Outlaw Rookery |
| Rogue Network | Established Cunning | Immune Local Unrest; Bandit Camps and Armies within your Province don't target you and instead target another player at random | Outlaw Rookery |
| Black Market | Established Cunning | Whenever another player Extorts or Recoups Gold, Extort 500 from that player; Extorts from a Black Market don't trigger Black Market | — |
| Fishmongery | - | Gold +2000; Craft +2 | — |
| Harbor | Rising Industry | Can Trade; Craft +3; In Spring: Extort 1000 per player without Harbor | Merchant Armoury, Port Authority |
| False Lights | Rising Cunning | In Winter: Extort 2000; Non-allied Armies that Move onto a Water Territory in your Province gain Blocked | — |
| Corsair Haven | Established Cunning | Whenever another player who isn't your Trade Partner receives Trade Income, they gain Doubt +1 | — |

### Whispering Undercroft (Sovereign Cunning)
Influence +3; You cast all of your votes in the Tally Phase; Intrigue Phase: choose an Envoy: its sender must declare the specific action & target they would Perform if it passes (including sub-Actions). If it passes, they must Perform that declared action at the declared target

- Peat Bog › Alchemy › Dark Scriptorium › Forgery Workshop › Cipher Chamber › Whispering Undercroft

| Step | Unlock | Effect | Also on the path to |
|---|---|---|---|
| Peat Bog | - | Gold +2000; Craft +1 | — |
| Alchemy | - | Gold +2500; Craft +2 | Ministry of Military Strategy, Ossuary Crypt, Sacred Preceptory, Studium Generale |
| Dark Scriptorium | Rising Cunning | Influence +2; Whenever a player Opposes an Envoy of yours, they gain Doubt +1 | — |
| Forgery Workshop | Established Cunning | Extort 1000 anytime a player Opposes an Envoy of yours; Tally Phase end: if a Cunning Envoy you sent Failed, you may send another Cunning Envoy | — |
| Cipher Chamber | Established Cunning | Influence +2; Empire Phase start: choose one: select an army you did not select last turn; that army gains Blocked; or select any active Timer you did not select last turn; increase it by 2 | — |

## Cut plan: every path to 5 (Dec 22 2026; proposed, not built)

19 cuts, 152 live Holdings to 133. Every Monument path becomes 5 Holdings (Manor House stays 4) and no remaining Holding is off a path. The parent of a cut Holding opens its children.

| Cut | Text today | Where its effect goes |
|---|---|---|
| Masonry | Build Timer −1; No Upkeep on Primitive Infrastructure; Upkeep −1000 | No Upkeep on Primitive Infrastructure to Trade Guild; rest dropped |
| Alchemy | Gold +2500; Craft +2 | dropped |
| Chandlery | Craft +1; Prepared Cunning 1; Bolstered 1 | dropped |
| Joinery | Craft +2; Unlocks Buckler Shield; Forces Equipped with a 2H Weapon may Equip a Buckler Shield | Save +1 to Shieldwright |
| Market Square | Gold +1000; Craft +2 | dropped |
| Courier Network | In Winter: Extort 1000; Intrigue Phase: Authority −1 on one Edict | dropped |
| Secret Cellar | Passed Cunning Edicts Recoup 1000 Gold | Recoup to Smuggler's Nook |
| Forgotten Catacombs | Whenever you are the target of an Extort, reduce the Extort amount by 1000 | dropped |
| Stew Pond | Upkeep −3000 | dropped |
| Workyard | Gold +2500; Doubt +1; Build Timer −1 | dropped |
| Charcoal Burner | Craft +2; Gold +2000 | dropped |
| Shipyard | Craft +5; Unlocks Cast Equipment; gain Sea Lanes | Sea Lanes to Hiring Quay |
| Fish Weir | Gold +2500 | dropped |
| False Lights | In Winter: Extort 2000; Non-allied Forces that Move onto a Water Territory in your Province gain Blocked | dropped |
| Finery | Craft +3; Weapons gain −1AP | dropped (designer); Bastard Sword only from Court Armoury / Merchant Armoury |
| Avenery | Gold +1000; Speed +1; Cavalry Spear gain Cavalry Charge | dropped (designer) |
| Archery Butts | Unlocks Throwing Spear; Gain Advanced Ranger | dropped (designer) |
| Grand Tournament | Reach +1; Forces gain Riposte | Riposte to Festival & Games, with Parry, in place of Parry 7; Reach +1 dropped |
| Abatis Field | Settlements you Siege can't Sally Forth | dropped (designer) |
