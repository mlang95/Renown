# Turn-matched tournament — TM_smoke_test

Simulator runs: TM_smoke · 2 games · 200 player-turns · 130 with an Army of 5+ · 23 turn buckets of 1 · 660 pairings × 10 battles (optimal play)

Dice: d10 | Focused 10+ | Rout 11+ | cap 10+ | Fatigue -0/-2 | auto-pass 2 | Parry 8+ | Recover 8+ | Deadly set 10 | Unstoppable +2 | ImpParry -1 | src last_run d10_foc10_fat02_par8_dea10s_uns2_imp1_pinst @ 2026-11-22T01:06:28+00:00

Field score = win share against every Army raised on the same turn, each opponent weighted by how many player-turns field it (draws count half). Demolition = share of the opponent's Retinues removed. Vs top = win share against that turn's strongest quarter.

![plans](plans_by_turn.png)

![retinues](retinue_by_turn.png)

## A. Economy and Public Order by plan

| plan | band | seats | treasury | net | neg_net | po | uprising | army | size | army_upkeep | at_war | target |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Knight | 01-05 | 10 | 3,300.00 | 2,220.00 | 0.00 | 3.30 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| Knight | 06-10 | 10 | 3,050.00 | 3,880.00 | 0.00 | 7.60 | 0.00 | 0.20 | 0.00 | 50.00 | 0.20 | 0.00 |
| Knight | 11-15 | 10 | 11,250.00 | 6,340.00 | 0.00 | 9.10 | 0.00 | 0.60 | 18.50 | 50.00 | 0.50 | 0.00 |
| Knight | 16-20 | 10 | 21,600.00 | 6,130.00 | 0.00 | 9.70 | 0.00 | 1.00 | 25.00 | 0.00 | 0.20 | 0.50 |
| Knight | 21-25 | 10 | 21,500.00 | 6,040.00 | 0.00 | 9.30 | 0.00 | 1.00 | 25.00 | 700.00 | 0.00 | 0.10 |
| Levy | 01-05 | 10 | 5,600.00 | 2,080.00 | 0.00 | 0.40 | 0.00 | 0.30 | 0.00 | 0.00 | 0.00 | 0.00 |
| Levy | 06-10 | 10 | 5,000.00 | 3,120.00 | 0.00 | -3.00 | 0.40 | 0.90 | 12.00 | 0.00 | 0.20 | 0.00 |
| Levy | 11-15 | 10 | 2,100.00 | 5,400.00 | 0.30 | 1.10 | 0.00 | 0.70 | 12.00 | 200.00 | 0.50 | 0.00 |
| Levy | 16-20 | 10 | 2,100.00 | 5,540.00 | 0.20 | 6.90 | 0.00 | 0.70 | 17.00 | 200.00 | 0.00 | 0.00 |
| Levy | 21-25 | 10 | 2,800.00 | 4,330.00 | 0.40 | 7.20 | 0.00 | 0.90 | 25.00 | 1,350.00 | 0.00 | 0.00 |
| Man-at-Arms | 01-05 | 10 | 5,000.00 | 2,370.00 | 0.00 | -0.70 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| Man-at-Arms | 06-10 | 10 | 7,950.00 | 5,030.00 | 0.00 | -8.00 | 0.30 | 0.50 | 5.00 | 0.00 | 0.00 | 0.20 |
| Man-at-Arms | 11-15 | 10 | 15,400.00 | 7,140.00 | 0.10 | -3.10 | 0.00 | 0.90 | 22.50 | 1,100.00 | 0.00 | 0.90 |
| Man-at-Arms | 16-20 | 10 | 15,600.00 | 6,330.00 | 0.00 | 6.30 | 0.00 | 0.70 | 25.00 | 200.00 | 0.00 | 1.00 |
| Man-at-Arms | 21-25 | 10 | 3,950.00 | 4,790.00 | 0.10 | 4.50 | 0.00 | 0.40 | 0.00 | 1,700.00 | 0.00 | 1.00 |
| Natural | 01-05 | 5 | 1,600.00 | 2,220.00 | 0.00 | 2.20 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| Natural | 06-10 | 5 | 1,900.00 | 4,860.00 | 0.00 | -6.20 | 0.00 | 1.00 | 14.00 | 0.00 | 0.00 | 0.00 |
| Natural | 11-15 | 5 | 7,400.00 | 7,080.00 | 0.00 | 2.40 | 0.00 | 1.00 | 15.00 | 0.00 | 0.00 | 0.00 |
| Natural | 16-20 | 5 | 7,100.00 | 5,380.00 | 0.00 | 6.20 | 0.00 | 1.00 | 7.00 | 0.00 | 0.40 | 0.00 |
| Natural | 21-25 | 5 | 15,600.00 | 7,660.00 | 0.00 | 7.60 | 0.00 | 0.80 | 25.00 | 0.00 | 0.00 | 0.00 |
| Sergeant | 01-05 | 5 | 5,900.00 | 2,280.00 | 0.00 | 2.60 | 0.00 | 0.60 | 10.00 | 0.00 | 0.00 | 0.00 |
| Sergeant | 06-10 | 5 | 2,800.00 | 4,280.00 | 0.00 | 0.40 | 0.00 | 1.00 | 23.00 | 0.00 | 0.20 | 0.00 |
| Sergeant | 11-15 | 5 | 3,300.00 | 7,320.00 | 0.00 | 9.40 | 0.00 | 1.00 | 13.00 | 0.00 | 0.20 | 0.00 |
| Sergeant | 16-20 | 5 | 16,900.00 | 5,800.00 | 0.00 | 10.00 | 0.00 | 1.00 | 25.00 | 0.00 | 0.00 | 0.20 |
| Sergeant | 21-25 | 5 | 32,400.00 | 2,160.00 | 0.40 | 9.60 | 0.00 | 1.00 | 17.00 | 3,600.00 | 0.00 | 1.00 |

*neg_net, uprising, army, at_war, target = share of seats; target = the plan's Holding is active.*

## D. When builds spike: win share against the same turn's field

By plan:

| band | Knight | Levy | Man-at-Arms | Natural | Sergeant |
|---|---|---|---|---|---|
| 01-05 |  | 0.49 |  |  | 0.51 |
| 06-10 | 0.29 | 0.44 | 0.41 | 0.73 | 0.55 |
| 11-15 | 0.73 | 0.18 | 0.61 | 0.60 | 0.35 |
| 16-20 | 0.56 | 0.45 | 0.52 | 0.27 | 0.64 |
| 21-25 | 0.35 | 0.28 | 0.81 | 0.72 | 0.76 |

By Retinue fielded:

| band | Knight Templar | Levy | Man-at-Arms | Sergeant |
|---|---|---|---|---|
| 01-05 |  | 0.50 |  |  |
| 06-10 |  | 0.50 |  |  |
| 11-15 |  | 0.50 | 0.51 |  |
| 16-20 |  | 0.43 | 0.91 |  |
| 21-25 | 0.28 | 0.34 | 0.74 | 0.92 |

## B. Cost-effective defence

Per turn band: the cheapest builds that still win at least 45% against that turn's strongest quarter. Cheapest = lowest Army upkeep per Empire Phase (the Retinue's cost less the build's Supply), then fewest Holdings with a combat effect (each one a build action).

**Turns 06-10**

| short | vs_top | field_score | army_upkeep | combat_holdings | weight |
|---|---|---|---|---|---|
| Levy/Farm Tools/Leather/- ×21 | 0.75 | 0.86 | 0.00 | 3.00 | 1.00 |
| Levy/Farm Tools/Leather/- ×18 | 0.60 | 0.83 | 0.00 | 3.00 | 1.00 |
| Levy/Battle Axe/Leather/- ×20 | 0.82 | 0.89 | 0.00 | 4.00 | 1.00 |
| Levy/Battle Axe/Leather/- ×25 | 0.60 | 0.87 | 0.00 | 4.00 | 1.00 |

**Turns 11-15**

| short | vs_top | field_score | army_upkeep | combat_holdings | weight |
|---|---|---|---|---|---|
| Levy/Battle Axe/Leather/- ×22 | 0.65 | 0.87 | 0.00 | 4.00 | 1.00 |
| Levy/Battle Axe/Leather/- ×24 | 0.45 | 0.80 | 0.00 | 4.00 | 1.00 |
| Levy/Flail/Leather/- ×20 | 0.62 | 0.72 | 0.00 | 5.00 | 1.00 |
| Levy/Cudgel/Leather/- ×22 | 0.57 | 0.76 | 0.00 | 5.00 | 1.00 |
| Levy/Cudgel/Leather/- ×25 | 0.55 | 0.82 | 0.00 | 5.00 | 1.00 |

**Turns 16-20**

| short | vs_top | field_score | army_upkeep | combat_holdings | weight |
|---|---|---|---|---|---|
| Man-at-Arms/Battle Axe/Leather/- ×25 | 0.95 | 0.97 | 0.00 | 7.00 | 1.00 |
| Levy/Battle Axe/Leather/- ×22 | 0.68 | 0.89 | 0.00 | 7.00 | 1.00 |
| Man-at-Arms/Flail/Leather/- ×25 | 0.60 | 0.82 | 0.00 | 7.00 | 1.00 |
| Man-at-Arms/Battle Axe/Leather/- ×25 | 0.95 | 0.96 | 0.00 | 9.00 | 1.00 |
| Man-at-Arms/Flail/Leather/Buckler Shield ×25 | 0.90 | 0.93 | 0.00 | 9.00 | 1.00 |

**Turns 21-25**

| short | vs_top | field_score | army_upkeep | combat_holdings | weight |
|---|---|---|---|---|---|
| Levy/Battle Axe/Leather/- ×25 | 0.50 | 0.71 | 0.00 | 4.00 | 1.00 |
| Levy/Flail/Leather/Targe Shield ×25 | 0.55 | 0.68 | 0.00 | 9.00 | 1.00 |
| Man-at-Arms/Battle Axe/Leather/- ×17 | 0.50 | 0.71 | 0.00 | 9.00 | 1.00 |
| Sergeant/Battle Axe/Leather/- ×25 | 0.75 | 0.95 | 0.00 | 10.00 | 1.00 |
| Sergeant/Battle Axe/Leather/- ×25 | 0.45 | 0.89 | 0.00 | 11.00 | 1.00 |

## C. Demolition: the strongest builds per turn band

**Turns 01-05**

| short | field_score | demolition | own_losses | vs_top | weight |
|---|---|---|---|---|---|
| Levy/Cudgel/Leather/- ×23 | 0.72 | 0.97 | 0.62 |  | 1.00 |
| Levy/Cudgel/Leather/- ×20 | 0.60 | 0.93 | 0.85 |  | 1.00 |
| Levy/Cudgel/Leather/- ×10 | 0.60 | 0.90 | 0.70 |  | 1.00 |
| Levy/Cudgel/Leather/- ×20 | 0.40 | 0.85 | 0.93 | 0.40 | 1.00 |
| Levy/Cudgel/Leather/- ×10 | 0.40 | 0.70 | 0.90 | 0.40 | 1.00 |

**Turns 06-10**

| short | field_score | demolition | own_losses | vs_top | weight |
|---|---|---|---|---|---|
| Levy/Battle Axe/Leather/- ×20 | 0.89 | 0.97 | 0.53 | 0.82 | 1.00 |
| Levy/Cudgel/Leather/- ×23 | 0.88 | 0.96 | 0.56 |  | 1.00 |
| Levy/Battle Axe/Leather/- ×25 | 0.87 | 0.97 | 0.61 | 0.60 | 1.00 |
| Levy/Farm Tools/Leather/- ×21 | 0.86 | 0.98 | 0.59 | 0.75 | 1.00 |
| Levy/Farm Tools/Leather/- ×18 | 0.83 | 0.97 | 0.55 | 0.60 | 1.00 |

**Turns 11-15**

| short | field_score | demolition | own_losses | vs_top | weight |
|---|---|---|---|---|---|
| Man-at-Arms/Flail/Leather/- ×25 | 0.93 | 0.99 | 0.47 | 0.93 | 1.00 |
| Levy/Battle Axe/Leather/- ×22 | 0.87 | 0.97 | 0.48 | 0.65 | 1.00 |
| Levy/Cudgel/Leather/- ×25 | 0.82 | 0.96 | 0.60 | 0.55 | 1.00 |
| Levy/Battle Axe/Leather/- ×24 | 0.80 | 0.94 | 0.53 | 0.45 | 1.00 |
| Levy/Cudgel/Leather/- ×22 | 0.79 | 0.96 | 0.70 | 0.35 | 1.00 |

**Turns 16-20**

| short | field_score | demolition | own_losses | vs_top | weight |
|---|---|---|---|---|---|
| Man-at-Arms/Battle Axe/Leather/- ×25 | 0.97 | 0.99 | 0.39 | 0.95 | 1.00 |
| Man-at-Arms/Battle Axe/Leather/- ×25 | 0.96 | 0.99 | 0.39 | 0.95 | 1.00 |
| Man-at-Arms/Flail/Leather/Buckler Shield ×25 | 0.93 | 0.98 | 0.50 | 0.90 | 1.00 |
| Levy/Battle Axe/Leather/- ×22 | 0.89 | 0.98 | 0.53 | 0.68 | 1.00 |
| Man-at-Arms/Battle Axe/Leather/- ×25 | 0.88 | 0.96 | 0.47 | 0.33 | 1.00 |

**Turns 21-25**

| short | field_score | demolition | own_losses | vs_top | weight |
|---|---|---|---|---|---|
| Sergeant/Battle Axe/Leather/- ×25 | 0.95 | 0.99 | 0.51 | 0.75 | 1.00 |
| Man-at-Arms/Lance/Leather/- ×25 | 0.89 | 0.98 | 0.49 | 0.95 | 1.00 |
| Sergeant/Battle Axe/Leather/- ×25 | 0.89 | 0.97 | 0.51 | 0.45 | 1.00 |
| Man-at-Arms/Morningstar/Chainmail/Heater Shield ×25 | 0.87 | 0.95 | 0.62 | 0.55 | 1.00 |
| Man-at-Arms/Morningstar/Chainmail/Heater Shield ×25 | 0.86 | 0.97 | 0.58 | 0.68 | 1.00 |

## Cultures and plans

Field score (Army entries) and economy by culture archetype × plan:

| archetype | plan | seats | field | po | uprising | net | target |
|---|---|---|---|---|---|---|---|
| Fluid Tempo | Knight | 25 | 0.45 | 7.16 | 0.00 | 5,872.00 | 0.24 |
| Pure Aggro | Natural | 25 | 0.57 | 2.44 | 0.00 | 5,440.00 | 0.00 |
| Pure Control | Knight | 25 | 0.57 | 8.44 | 0.00 | 3,972.00 | 0.00 |
| Scaling Engine | Man-at-Arms | 25 | 0.53 | -0.36 | 0.08 | 4,708.00 | 0.56 |
| Sustained Aggro | Levy | 25 | 0.34 | 3.40 | 0.00 | 6,424.00 | 0.00 |
| Sustained Control | Levy | 25 | 0.37 | 1.64 | 0.16 | 1,764.00 | 0.00 |
| Sustained Engine | Man-at-Arms | 25 | 0.63 | -0.04 | 0.04 | 5,556.00 | 0.68 |
| Sustained Tempo | Sergeant | 25 | 0.57 | 6.40 | 0.00 | 4,368.00 | 0.24 |

## Battles against Bandits (separate)

| plan | band | battles | won | lost | cas | cas_bandit |
|---|---|---|---|---|---|---|
| Knight | 11-15 | 5 | 0.60 | 0.20 | 13.20 | 13.60 |
| Knight | 16-20 | 3 | 0.67 | 0.33 | 9.67 | 10.33 |
| Knight | 21-25 | 6 | 0.33 | 0.50 | 16.00 | 13.50 |
| Levy | 01-05 | 1 | 1.00 | 0.00 | 13.00 | 11.00 |
| Levy | 06-10 | 2 | 1.00 | 0.00 | 3.50 | 12.00 |
| Levy | 11-15 | 1 | 0.00 | 0.00 | 18.00 | 20.00 |
| Levy | 16-20 | 3 | 0.00 | 1.00 | 15.33 | 12.00 |
| Levy | 21-25 | 2 | 0.00 | 1.00 | 19.00 | 19.00 |
| Man-at-Arms | 06-10 | 2 | 0.50 | 0.00 | 9.50 | 13.00 |
| Man-at-Arms | 11-15 | 4 | 0.50 | 0.25 | 17.25 | 18.00 |
| Man-at-Arms | 16-20 | 3 | 0.00 | 0.67 | 10.33 | 7.00 |
| Man-at-Arms | 21-25 | 4 | 0.50 | 0.50 | 12.25 | 16.25 |
| Natural | 06-10 | 1 | 1.00 | 0.00 | 11.00 | 17.00 |
| Natural | 11-15 | 1 | 1.00 | 0.00 | 10.00 | 12.00 |
| Natural | 16-20 | 3 | 0.33 | 0.67 | 11.00 | 10.67 |
| Natural | 21-25 | 4 | 0.75 | 0.25 | 10.25 | 16.00 |
| Sergeant | 01-05 | 1 | 1.00 | 0.00 | 2.00 | 11.00 |
| Sergeant | 06-10 | 1 | 1.00 | 0.00 | 4.00 | 12.00 |
| Sergeant | 11-15 | 1 | 1.00 | 0.00 | 6.00 | 12.00 |
| Sergeant | 16-20 | 1 | 1.00 | 0.00 | 11.00 | 16.00 |
| Sergeant | 21-25 | 2 | 1.00 | 0.00 | 4.00 | 13.50 |
