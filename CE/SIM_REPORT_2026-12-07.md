# Renown simulator report — 7 Dec 2026

**Main dataset:** `lab_out/sim/hard_troopgate`. It has 224 games:
- 4 players per game.
- Four maps (Default, Bleak Highlands, Wheat Fields, Dreadwood), 56 games each.
- Up to 50 turns per game.
- Every seat played by the Hard AI.
- Random Age and cultures.

These games run the rules now in the data:
- Spring: Diplomacy Phase, then Piety Phase (1 action).
- Summer: Works Phase (flat 2 actions).
- Fall: Muster Phase (1 action).
- Winter: Cunning Phase (1 action).
- Action Standing tiers.
- Hold Rites.
- The Dec 7 AI changes: troops boost for war cultures only, and the troop gate for peaceful wall and harness cultures.

Terms follow the new names. **Renown** is the score (data: Edicts). **Edict** is an action you issue (data: Envoy). The **Season count** is the Era timer (data: renown).

**Caveat:** these are AI-only games. The numbers show what the rules reward when every seat plays its culture's AI temperament. They don't show how people will play. Humans will form and break alliances very differently, and that matters most for finding 1 below.

---

## Headlines

1. **Sides decide the game more than seats.** Final Renown is summed per side (an Alliance plus its Vassals):
   - In games that reach turn 50, a player alone wins **9%** of the time.
   - A side of 2 wins **67%**, and a side of 3 (2 allies plus a Vassal) wins **100%**.
   - 70% of seats are in an Alliance from turn 35 on.
2. **Monuments are the game.** They give 54% of all Renown, and 92% of seats score at least one. The six race goals (Wealth, Living Saints, Vassalize, Imperium, Duress, Wonders) share the rest, and Duress hardly ever scores (4% of seats).
3. **Renown comes early.** A seat has about 2.0 of its final 4.7 Renown by turn 20. After that it gains only about 0.9 per 10 turns. The Renown leader at turn 30 finishes on top 71% of the time.
4. **Players take more gold from each other than from Bandits.** Extortion between players (123k per seat over a game) is about the size of Winter tax (127k). Tithe alone moves 167k per game. Bandits take 25k per seat.
5. **The Decline does its job, and lands hardest on war cultures.** Treasuries peak around 118k at turn 45. Insolvency rises from 5% at turn 40 to 26% at turn 50. Drakteni goes from 59k to −19k over the last 10 turns.
6. **Culture spread is 2.25 Renown,** from Trusteki 5.89 down to Ithiss 3.64. All four harness cultures are in the bottom six. Wall and police are the strongest Bandit stances.

---

## 1. How games end

| | Games |
|---|---|
| Reached the turn limit (50) | 184 (82%) |
| Last Alliance Standing | 40 (18%); median turn 43.5, earliest 27 |

**Winners per game** (the whole winning side shares the victory):

| Winners | Games |
|---|---|
| 1 | 14 |
| 2 | 87 |
| 3 | 77 |
| 4 | 46 (40 of them Last Alliance Standing) |

That's 2.7 winners per game on average, so a "win rate" per culture is high for everyone (50–80%). The tables below use **win share** instead: 1/k for each of k winners, so a fair seat scores 0.25.

**Win rate by side size** (turn-limit games only):

| Side size at the end | Sides | Won |
|---|---|---|
| 1 (alone) | 213 | **9%** |
| 2 | 152 | 67% |
| 3 | 73 | **100%** |

- In 4-player games an Alliance holds at most 2 members (`ALLIANCE_MAX_MEMBERS`). A side of 3 or 4 is therefore an Alliance plus Vassals.
- In turn-limit games the winning side leads the next side by a median of 6 Renown. Only 11 of 184 ended in a tie.

> **Design flag (not changed):** summing Renown across a side means any 2-member Alliance outscores a lone player unless that player has doubled each ally. In these games the race to *join* an Alliance, or to take a Vassal, matters more than individual play. Options if that's not the intent: average per member, count the side's best member, or scale a side's total by its size. This needs human playtesting before any change; the AI's Alliance behaviour isn't a good model of people.

**Seat order** (Host rotation) doesn't matter much:

| Seat | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Mean Renown | 4.56 | 4.44 | 4.75 | 4.79 |

**Snowballing:**

| Sole Renown leader at | Turn 15 | Turn 20 | Turn 30 |
|---|---|---|---|
| Finishes with the most Renown | 53% | 57% | 71% |

---

## 2. Cultures

Sorted by mean final Renown (each culture has 57–61 seats).

| Culture | War | Bandit stance | Renown ±SE | Win share | Vassal at end | Insolvent at end |
|---|---|---|---|---|---|---|
| Trusteki | 0 | wall | **5.89** ±0.31 | 0.328 | 30% | 16% |
| Sarkopekt | 3 | hunt | 5.88 ±0.36 | 0.310 | 7% | 26% |
| Astravantheliad | 2 | wall | 5.78 ±0.30 | 0.292 | 12% | 12% |
| Madekites | 0 | wall | 5.36 ±0.26 | 0.249 | 20% | 12% |
| Voldrastel | 1 | police | 5.14 ±0.31 | 0.278 | 10% | 36% |
| Cailendroffs | 3 | hunt | 4.70 ±0.27 | 0.280 | 10% | 15% |
| Drakteni | 5 | hunt | 4.63 ±0.30 | 0.229 | 10% | **47%** |
| Ossensteins | 0 | wall | 4.57 ±0.29 | 0.182 | 28% | 12% |
| Vorghith | 4 | harness | 4.08 ±0.26 | 0.266 | 13% | 38% |
| Lenavorites | 1 | wall | 4.07 ±0.21 | 0.251 | 34% | 11% |
| Belvareth | 4 | hunt | 4.02 ±0.19 | 0.222 | 12% | 14% |
| Kraghs | 5 | hunt | 3.97 ±0.27 | 0.233 | 20% | 36% |
| Shassolin | 0 | harness | 3.93 ±0.23 | 0.193 | 25% | 7% |
| Prezish | 0 | harness | 3.92 ±0.24 | 0.225 | 30% | 13% |
| Ithiss | 1 | harness | **3.64** ±0.24 | 0.210 | 30% | 23% |

**By AI temperament:**

| Group | Mean Renown | Win share |
|---|---|---|
| Bandit stance: police | 5.14 | 0.278 |
| Bandit stance: wall | 5.13 | 0.261 |
| Bandit stance: hunt | 4.64 | 0.255 |
| Bandit stance: harness | **3.89** | 0.224 |
| War 0 / 1 / 2 / 3 / 4 / 5 | 4.73 / 4.27 / 5.78 / 5.28 / 4.05 / 4.30 | — |
| Pace: Scaling / Fluid / Pure / Sustained | 5.10 / 4.85 / 4.39 / 4.25 | — |
| Style: Tempo / Engine / Control / Aggro | 4.83 / 4.80 / 4.51 / 4.45 | — |

**Notes:**
- **Harness (the Cunning cultures that use Bandits) is the weakest stance by about a full point.** Rogue Network keeps camps off them but doesn't turn into Renown.

  | Renown per seat | Monuments | Wonders | Wealth | Duress |
  |---|---|---|---|---|
  | Harness | 1.90 | 0.29 | 0.40 | 0.12 |
  | Wall | 2.51 | 1.15 | 0.24 | — |
  | Police | 2.98 | 1.12 | 0.10 | — |
  | Hunt | 2.83 | 0.37 | 0.09 | — |

  Harness seats lead only on Wealth and Duress, and those two are small. They trail most on Monuments and Wonders.
- **Moderate war (2–3) does best; heavy war (4–5) does worse.** Kraghs, Drakteni and Vorghith carry 3.4–3.5 Armies into the Decline, and their Supply bills bankrupt them (section 5).
- **Being a Vassal and still scoring well:** Trusteki is the top culture yet ends as a Vassal 30% of the time. A Vassal's Renown counts for its Suzerain's side, so a strong Vassal is a prize, which feeds back into finding 1.

---

## 3. Where Renown comes from

| Source | Share of all Renown | Per seat | Seats that score it | Median first turn | Top cultures |
|---|---|---|---|---|---|
| Monument | **54%** | 2.48 | 92% | 15 | Sarkopekt, Drakteni, Cailendroffs |
| Sovereign Standing | 16% | 0.74 | 66% | 12 | Shassolin, Vorghith, Cailendroffs |
| Wonder | 14% | 0.66 | 31% | 41 | Trusteki, Madekites, Astravantheliad |
| Wealth | 5% | 0.23 | 23% | 26 | Prezish, Ithiss, Ossensteins |
| Living Saints | 4% | 0.19 | 19% | 13 | Cailendroffs, Madekites, Lenavorites |
| Vassalize | 3% | 0.15 | 14% | 35 | Drakteni, Belvareth, Cailendroffs |
| Imperium | 2% | 0.11 | 11% | 38 | Astravantheliad, Drakteni, Cailendroffs |
| Duress | 1% | 0.04 | **4%** | 34 | Ithiss, Vorghith, Shassolin |

**Renown gained per 10 turns:**

| Turns | 1–10 | 11–20 | 21–30 | 31–40 | 41–50 |
|---|---|---|---|---|---|
| Renown gained | 0.23 | **1.80** | 0.98 | 0.94 | 0.74 |

- About 10 of the 30 Monuments are built per game (every one appears somewhere). Manor House is in 93% of games; Marshal Tiltyard, Royal Pavilion, College of Arms and Baggage Train in 60–68%.
- Turns 11–20 hold the Sovereign Standing race (first Sovereign per Domain, Domain Points 1 per turn) and the first Monuments. After that Renown trickles in.
- **Duress (4%) and Imperium (11%) barely matter** to the outcome. Duress needs a rival held at Public Order −10 for 5 turns, and Public Order sits around +7 from turn 15 (section 6).

---

## 4. Timeline (all seats)

| Turn (Season count) | Renown | Holdings | Settlements | Treasury | Public Order | Insolvent | Camps on the map | Armies | Wars | In an Alliance |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 2.2 | 2.0 | 9.0k | 1.0 | 0% | 4.00 | 1.0 | 0 | 0% |
| 5 | 0.00 | 6.9 | 2.0 | 9.0k | −0.7 | 0% | 0.23 | 1.0 | 0 | 0% |
| 8 (Ascension) | 0.04 | 10.5 | 2.4 | 8.4k | 2.0 | 1% | 0.08 | 1.1 | 0 | 0% |
| 10 | 0.23 | 12.8 | 2.6 | 6.3k | 4.6 | 0% | 0.13 | 1.2 | 0 | 0% |
| 15 | 1.25 | 16.7 | 2.8 | 10.9k | 6.9 | 0% | 0.16 | 2.3 | 0.01 | 0% |
| 18 (Eminence) | 1.68 | 19.4 | 3.2 | 16.2k | 7.1 | 0% | 0.27 | 2.3 | 0.04 | 0% |
| 20 | 2.03 | 20.8 | 3.4 | 19.6k | 7.3 | 3% | 0.34 | 2.9 | 0.05 | 0% |
| 25 | 2.64 | 25.3 | 3.9 | 32.9k | 7.0 | 2% | 0.81 | 3.1 | 0.23 | 34% |
| 30 (Zenith) | 3.02 | 30.8 | 4.8 | 56.9k | 7.1 | 1% | 1.14 | 3.1 | 0.27 | 35% |
| 35 | 3.45 | 38.0 | 5.4 | 75.7k | 6.5 | 1% | 1.37 | 3.5 | 0.32 | 67% |
| 40 (Collapse) | 3.96 | 42.2 | 5.7 | 110.2k | 6.6 | 5% | 1.80 | 3.5 | 0.34 | 69% |
| 45 | 4.45 | 44.9 | 6.2 | 117.7k | 5.9 | 12% | 2.02 | 3.4 | 0.32 | 70% |
| 50 | 4.70 | 47.3 | 6.8 | 86.6k | 4.8 | **26%** | 2.08 | 3.2 | 0.22 | 70% |

(Games that ended by Last Alliance Standing drop out of the later rows: 188 of 224 reach turn 50.)

- Alliances arrive in two waves. Military Alliances unlock in Eminence (turn 18) and show up from turn 25. Defensive Alliances unlock in Zenith (turn 30) and appear from turn 35.
- Public Order climbs to +7 by turn 15 and stays there until the Decline. Hold Rites in Spring's Piety Phase is most of that (section 9).

---

## 5. Economy

**Gold per seat over a whole game, by source:**

| Source | Per seat |
|---|---|
| Winter tax | 127k |
| Extortion taken *from other players* | **124k** |
| Summer Holding income | 108k |
| Trade Income (Spring) | 50k |
| Fall (Hamlets' second Holding income) | 50k |
| Extortion taken from Bandits | 20k |
| Exalted Basilica | 17k |
| Intercept Caravan | 11k |
| Spoils of War | 4k |
| Lost to Bandits | −25k |

**Extortion between players, per game, by source:**

| Source | Per game |
|---|---|
| Tithe | **167k** |
| Cunning actions | 138k |
| Papal Palace | 25k |
| Toll House | 21k |
| Courier Network | 19k |
| Caravanery | 17k |
| Harbor | 14k |
| Sack | 8k |
| Suzerain's Spring Extort | 8k |

> **Design flag (not changed):** Tithe takes 10% of the target's Treasury, and Treasuries reach about 110k by turn 40, so each Tithe late on is worth over 10k. Papal Palace's Fall Tithe on every lower-Piety player multiplies it. It's the biggest single transfer of gold in the game. That's fine if intended; if not, cap it per Tithe.

**The Decline** (turns 41–50): Treasury at turn 40 → turn 50:

| | Cultures |
|---|---|
| Gold falls hard | Drakteni 59k → **−19k**; Vorghith 87k → 13k; Kraghs 53k → 14k; Voldrastel 87k → 25k; Sarkopekt 122k → 67k |
| Gold holds or grows | Lenavorites 101k → 163k; Shassolin 166k → 181k; Cailendroffs 85k → 119k; Belvareth 78k → 108k |

- First insolvency comes late (median turns 42–47) for every culture except Kraghs and Belvareth (around turn 34).
- The Decline's every-Season Upkeep and Supply is what separates "saved gold" from "spent it on Armies", as designed.

---

## 6. War, Diplomacy and Vassals

| | Per game |
|---|---|
| Games with any war declared | 57% |
| First war (median turn) | 33 |
| Wars declared | 1.38 |
| Battles between players | 4.25 (attacker wins 68%) |
| Sieges ending in Capture | 1.08 |
| Sieges ending in Sack | 1.22 |
| Captures | 0.93 (0.79 of them capitals) |
| Seats that end as a Vassal | **20%** |
| Treaties signed | 9.7: Trade Agreement 4.6, Non-Aggression Pact 2.5, Defensive Alliance 1.0, Military Alliance 0.9, Peace Treaty 0.6 |
| Convert attempts | 0.58 (0.37 complete) |

**By map:**

| Map | Renown per seat | Games to turn 50 | Player battles per game | Bandit battles per game |
|---|---|---|---|---|
| Default | 4.70 | 79% | 4.6 | 13.2 |
| Bleak Highlands | 4.54 | 86% | 3.5 | 13.8 |
| Wheat Fields | **4.78** | 80% | **5.4** | 14.0 |
| Dreadwood | 4.52 | 84% | 3.5 | **15.4** |

**By Age:** Renown per seat runs from 4.44 (Age of Doubt) to 4.79 (Age of Renown). No Age is out of line.

---

## 7. Bandits

| | Per game / per seat |
|---|---|
| Camps placed at Setup | 4.0 per game |
| Camps placed by Foster Rebellion | **8.5** per game |
| Camps placed by Uprisings | 1.0 per game |
| Camps on the map at turns 20 / 40 / 50 | 0.34 / 1.80 / 2.08 |
| Battles against Bandits | 14.1 per game; players win **81%** |
| Gold lost to Bandits | 24.7k per seat |

- Most camps come from Foster Rebellion (players' own actions, Outlaw Rookery's Spring Foster, Bandit Fosters). Uprisings are rare because Public Order stays high.
- **Bandit stance results:**

| Stance | Gold lost to Bandits | Renown |
|---|---|---|
| police | 14.4k | 5.14 |
| hunt | 22.9k | 4.64 |
| harness | 23.0k | 3.89 |
| wall | 29.7k | 5.13 |

  Wall seats lose the most gold and still score well. Losing gold to Bandits isn't what holds a seat back.

---

## 8. Edicts and voting (the Court Phase)

**Edicts issued per seat, and how they resolved:**

| Domain | Per seat | Endorsed | Passed | Failed | Condemned | Main actions (per seat) |
|---|---|---|---|---|---|---|
| Industry | 35.1 | 71% | 24% | 5% | 1% | Build 20.1, Improve 3.6, Repair 3.3, Expand 2.6, Settle 1.7, Expedite 1.6 |
| Piety | 13.6 | 71% | 21% | 8% | 0% | Send Missionaries 5.5, Hold Rites 3.8, Spread Truth 1.7, Tithe 1.3 |
| Prowess | 10.4 | 50% | 41% | 5% | 3% | Battle 3.4, March 3.2, Muster 2.7, Lay Siege 0.3 |
| Cunning | 6.7 | 49% | 38% | **13%** | 0% | Raze 2.6, Intercept Caravan 1.1, Sabotage 0.9, Foster Rebellion 0.7, Destabilize 0.6 |

(Holding-granted free actions, such as Grand Settle, Titan Expand, Trade Build and Outlaw Foster, add about 2.3 per seat.)

- About 422 votes per game; 53% draw any Support or Opposition.
- Average Support per Edict is 2.40 and average Opposition 0.79. **The AI table is cooperative.** Only Cunning Edicts fail often, at 13%.
- Real tables will oppose more. The 5% fail rate on Industry is a floor, not a forecast.

---

## 9. Season phases

| Season step | Used | What players did |
|---|---|---|
| Spring: Piety Phase | 100% | Hold Rites 7,150 · Send Missionaries 2,201 · Spread Truth 1,063 · Tithe 388 |
| Summer: Works Phase (2) | 95% | Build 12,815 · Expand 2,296 · Improve 2,292 · Repair 1,468 |
| Fall: Muster Phase (1) | 52% | Muster 5,487 (the rest: every Army already full) |
| Winter: Cunning Phase (1) | 17% | Intercept Caravan 747 · Raze 425 · Sabotage 266 · Foster Rebellion 238 |

The Winter step is optional, and the AI mostly passes. Only Intercept Caravan is open at Untested Cunning, and peaceful cultures decline harmful Cunning.

---

## 10. Today's rule and AI changes in sequence

The same 224 game setups (seed 1, 4 players, 4 maps, Hard AI) in every run:

| | `hard_base` (old layout) | `hard_colfix` (season layout) | `hard_troopgate` (+ troop gate) |
|---|---|---|---|
| Season layout | Summer Muster · Fall Works 1–4 | Summer Works 2 · Fall Muster · Winter Cunning · Spring Piety | same |
| Holdings at turn 10 | 10.4 | 12.8 | 12.9 |
| Public Order at turn 10 | 1.8 | 4.9 | 4.6 |
| Treasury at turn 30 | 44.8k | 51.2k | 56.9k |
| Holdings at turn 50 | 48.3 | 46.4 | 47.3 |
| Final Renown per seat | **4.73** | 4.51 | 4.64 |
| Insolvent at end | 28.7% | 27.0% | **23.0%** |
| Gold lost to Bandits per seat | 21.2k | 24.5k | 24.7k |
| Gated cultures that ever build the Coliseum | — | 72–97% | 17–56% |

- The season layout makes the early game stronger and the late game weaker, which was the intent.
- The troop gate won back about half the Renown the flat-2 Works cap cost, by not spending peaceful seats' Build actions on troops they didn't need.

---

## 11. Faith, Doubt and Duress

Public Order runs from −10 (Uprising) to +10 (Living Saints). Each Empire Phase it moves by the seat's innate Faith minus Doubt (Holdings plus modifiers such as Local Unrest, Insolvent and Decline). Actions add or remove Faith and Doubt the moment they resolve.

"Piety culture" below means an AI temperament with a Piety plan (insulate, convert, crusade or ally). "No Piety plan" means the other six: Kraghs, Drakteni, Ithiss, Vorghith, Prezish and Sarkopekt.

### How much Faith is there?

**Share of seat-turns in each Public Order band:**

| | −10 Uprising | −9 to −5 | −4 to −1 | 0 to 5 | 6 to 9 | 10 Living Saints |
|---|---|---|---|---|---|---|
| All seats | 4% | 3% | 9% | 22% | 29% | **32%** |
| Piety cultures | 1% | 2% | 8% | 23% | 33% | 33% |
| No Piety plan | 7% | 4% | 11% | 21% | 25% | 31% |

**The same bands over the game (all seats):**

| | −10 | −9 to −5 | −4 to −1 | 0 to 5 | 6 to 9 | 10 |
|---|---|---|---|---|---|---|
| Turns 1–10 | 1% | 5% | **37%** | 43% | 8% | 5% |
| Turns 11–25 | 3% | 3% | 3% | 14% | 32% | **45%** |
| Turns 26–40 | 4% | 2% | 1% | 17% | 37% | 39% |
| Turns 41–50 (Decline) | 6% | 2% | 1% | 22% | 37% | 32% |

**Innate Faith minus Doubt each Empire Phase** (before any action):

| | Mean | Median | Below 0 | +3 or more |
|---|---|---|---|---|
| All seats | +4.5 | +4 | 11% | 63% |
| Piety cultures | +5.1 | +5 | 9% | 66% |
| No Piety plan | +3.5 | +4 | 13% | 58% |

**Faith is far from "not enough" and often too much:**
- From turn 11 a third to almost half of all seat-turns sit at the +10 cap.
- At the cap, the innate surplus that goes nowhere averages **+7.5 a turn for Piety cultures** and **+6.0 for the rest**.
- A typical seat recovers 4–5 Public Order a turn from Holdings alone. Anyone trying to push it down must land more Doubt than that every turn just to stand still.
- The early game is the exception: in turns 1–10, 37% of seat-turns are slightly negative (−1 to −4), which matches Wavering Devotion and the Hold Rites design.

**Lowest Public Order each seat reaches in a game:**

| | Median | Ever below 0 | Ever −5 or lower | Ever −10 |
|---|---|---|---|---|
| All seats | −3 | 86% | 29% | 19% |
| Piety cultures | −2 | 85% | 18% | **9%** |
| No Piety plan | −4 | 89% | 46% | **35%** |

### Who causes Doubt?

**Doubt received from other players' actions, per seat-turn:**

| Received by | From Piety actions | From Cunning actions | From Holdings |
|---|---|---|---|
| Piety cultures | 0.85 | 0.31 | 0.02 |
| No Piety plan | 1.25 | 0.34 | 0.00 |

**Doubt dealt per game:**
- Piety actions, mostly Send Missionaries and Spread Truth: Shassolin 32, Lenavorites 30, Ossensteins 26, Astravantheliad 20, Cailendroffs 20, Belvareth 19.
- Cunning actions: Ithiss 17, Vorghith 13, Prezish 11, Shassolin 9, Sarkopekt 7.

Each Cunning action gives 1 Doubt (`CUNNING_DOUBT`); Toxicarium adds 1 more when the Edict is Endorsed. **Piety cultures throw two to three times the Doubt the Cunning cultures do.**

**When a seat first drops to −10:**
- In 209 of the 368 drops, Piety-action Doubt landed that turn or the turn before.
- In 155, Cunning Doubt landed.
- In 78, no player had added Doubt: the drop came from the seat's own modifiers.
- The innate Doubt on a seat at that moment averages Decline 1.8, Insolvent 1.5, Local Unrest 1.0, Righteous Zealot 0.8, Border Tension 0.5 and Invasion 0.4. A seat reaches −10 when the late-game modifiers have already pulled it down.

### The Duress chain

| Step | Count |
|---|---|
| Drops to −10 | 368 (1.64 per game); median stay **3 turns**; 29% last 5 turns or more |
| …that start a Duress Timer (Cunning or Holding Doubt that turn or the last) | 155 (0.69 per game) |
| …that also last 5 turns | 60 (39% of those) |
| Duress scored | **33** (0.15 per game): Ithiss 10, Vorghith 9, Shassolin 6, Prezish 4, others 4 |

- **The bottleneck is the 5-turn hold, not reaching −10.** A third of the non-Piety seats hit −10 at some point, and the Cunning cultures are there to start the timer 42% of the time. Then the target's +4 a turn innate Faith pulls it back above −10 within about 3 turns.
- 60 qualifying stays became 33 Duress. The other 27 most likely failed the scoring rules: first time per target only, and no score when two players complete it on the same turn.

### Do the Duress cultures build for it?

**Doubt amplifiers held at the end of the game** (share of that culture's seats):

| Culture (AI Cunning plan) | Toxicarium | Charnel House | Corsair Haven | Inquisitorial Palace | Unforgotten Shrine | Pilgrimage Site |
|---|---|---|---|---|---|---|
| Ithiss (chaos 5) | 2% | — | 2% | 15% | 21% | 25% |
| Vorghith (chaos 4) | — | — | 2% | — | 23% | 26% |
| Shassolin (punish 3) | 10% | 10% | — | 22% | 50% | 52% |
| Prezish (profit 3) | 2% | 2% | — | — | 3% | 8% |
| All seats | 3% | 1% | 1% | 4% | 18% | 20% |

**No.** Ithiss and Vorghith, the two cultures that score most of the Duress, almost never build the Cunning amplifiers (Toxicarium, Corsair Haven). Their AI chain now goes Secret Cellar → Smuggler's Nook → Rogue Network.
- That harness line gives the Cunning player Faith (Smuggler's Nook) and protection (Rogue Network), but **adds no Doubt to anyone**.
- The amplifiers they do hold are Piety ones (Unforgotten Shrine, Pilgrimage Site) they pass through on other paths.
- Charnel House amplifies *Piety* Doubt, so it does nothing for a Cunning culture without a Piety plan.

### Outlaw Rookery

| | |
|---|---|
| Seats holding it | 11% (median turn built: 23) |
| Built by | Shassolin 38, Vorghith 21, Prezish 20, Ithiss 9, Belvareth 6, others 6 |
| Spring Foster Rebellions it grants | about 4 per holder per game |
| Gold taken from Bandit Camps per holder | 27k per game |

**Renown, holders vs the same culture without it:**

| Culture | With Rookery | Without |
|---|---|---|
| Vorghith | 5.05 | 3.58 |
| Prezish | 4.75 | 3.50 |
| Shassolin | 4.16 | 3.55 |
| Ithiss | 4.11 | 3.56 |
| Belvareth | 5.17 | 3.88 |

The Rookery is a Monument, so it scores 1 Renown by itself. The gaps above (+0.6 to +1.5) are about that 1 Renown plus the strength of seats that get to Sovereign Cunning. **Its two abilities add little on top.** The Spring Foster drops a 10-Retinue camp on a rival's Outlaw Country, and Local Unrest Doubt only counts camps inside a seat's *controlled* Territory: it appears on 14% of seat-turns, averaging 2. So Foster camps rarely turn into Doubt.

### Answers to the questions

**1. Is Faith closer to "not enough" or "too much"?**
Too much, from turn 11 on:
- Innate net is +4.5 a turn, and only 11% of seat-turns are below 0.
- A third of all seat-turns sit at +10 with about 6–7 Faith wasted each turn.
- Only the first 10 turns run slightly short.

**2. Make it harder for non-Piety players so Duress comes easier?**
Not across the board:
- Non-Piety seats are already the Duress targets: 35% reach −10 against 9% of Piety cultures.
- What stops Duress is the 5-turn hold against +3.5–4 innate Faith a turn.
- Cutting non-Piety Faith across the board would also raise Uprisings, Bandit camps and Wavering Devotion for every non-Piety culture, including the war cultures that are already going broke in the Decline.
- A Duress-specific lever hits only the attacker's target.

**3. Are the Doubt/Cunning players building Holdings for the plan?**
No (table above). The harness chain the AI now follows adds no Doubt, and the Cunning amplifiers that exist sit off that line.

**4. Do Cunning players need more Doubt?**
The data says the Cunning Doubt supply is small:
- 1 per action.
- About 0.3 per seat-turn landed, against +4.5 innate recovery.
- Two to three times less than the Piety cultures throw.

If Duress is meant to be the Cunning Renown path (harness is the weakest stance at 3.89 Renown, section 2), the Cunning side needs either more Doubt or a shorter hold.

**5. Should Outlaw Rookery let you choose the Bandits' targets in your Province, instead of Foster Rebellion?**
The current Spring Foster barely shows up as Doubt (Foster camps sit in Outlaw Country, outside Local Unrest).
- Rogue Network already sends camps in your Province at a *random* other player, so a Rookery that lets you *choose* is a natural Sovereign step up from it.
- For it to feed Duress, the wording would have to make the Bandits' Doubt count as *your Holding's effect* (Duress counts "one of your Holdings' effects"). As written, a Bandit action is the Bandits', not yours.

That's a rules-wording decision; I haven't changed anything.

**6. Does it need another Doubt amplifier?**
- The harness line (Secret Cellar → Smuggler's Nook → Rogue Network → Syndicate Hub / Outlaw Rookery) has none.
- Toxicarium (Endorsed Cunning +1) and Corsair Haven (Trade Income) sit off it.
- Charnel House amplifies Piety Doubt, which Cunning cultures don't use.

If a Duress culture is meant to build toward Duress, an amplifier on its own line would line them up. Smuggler's Nook's "Faith +1 per Cunning action" is the obvious slot to reconsider, since it helps the attacker, not the attack.

**Cheapest tests, one variable each** (each about 3 hours on 7 cores, compared with this run):
1. `CUNNING_DOUBT` 1 → 2: all Cunning actions double their Doubt.
2. Duress hold 5 → 3 turns, matching the median stay at −10.
3. A Rookery that directs its Province's Bandits, with their Doubt counting toward Duress.

---

## 12. Monuments

From `hard_troopgate` (224 games, 896 seats). Every Monument sits at the top of a line of 5 Holdings.

### How many get built

- **10.5 Monuments a game** (range 4–16). The first one lands at a median of **turn 15**.
- Monuments held per seat at the end:

| Held | Seats |
|---|---|
| 0 | 54 (6%) |
| 1 | 163 (18%) |
| 2 | 259 (29%) |
| 3 | 244 (27%) |
| 4 | 111 (12%) |
| 5+ | 65 (7%) |

**Built per game, by the Sovereign Standing that unlocks them:**

| Unlock | Monuments | Built per game | Per Monument |
|---|---|---|---|
| Prowess | 8 | 4.06 | 0.51 |
| Industry | 8 | 3.29 | 0.41 |
| Piety | 6 | 2.04 | 0.34 |
| Cunning | 7 | 0.94 | 0.13 |
| 3 Established | 1 | 0.15 | 0.15 |

Cunning Monuments are built a third as often as Prowess ones.

### Each Monument

Share of games where it was built, the median turn it was built, and the cultures that built it most.

| Monument | Unlock | Built | Turn | Main builders |
|---|---|---|---|---|
| Manor House | Ind | 94% | 15 | Trusteki, Madekites |
| Royal Pavilion | Pro | 76% | 18 | Kraghs, Vorghith |
| College of Arms | Ind | 69% | 33 | Madekites |
| Marshal Tiltyard | Pro | 68% | 19 | Voldrastel, Belvareth |
| Ministry of Military Strategy | Pro | 65% | 23 | Drakteni |
| Baggage Train | Pro | 65% | 17 | Cailendroffs |
| Ordnance Yard | Pro + Ind | 57% | 34 | Drakteni |
| Sacred Preceptory | Pie + Pro | 50% | 24 | Belvareth |
| Ballistarium | Pro | 48% | 30 | Kraghs, Cailendroffs |
| Polish House | Ind | 47% | 17 | Trusteki |
| Eternal Sepulchre | Pie | 43% | 30 | Astravantheliad |
| Papal Palace | Pie | 42% | 23 | Lenavorites, Belvareth |
| Outlaw Rookery | Cun | 39% | 23 | Shassolin |
| Court Armoury | Ind | 37% | 28 | Drakteni, Madekites |
| Senate Hall | Pie | 34% | 18 | Madekites |
| Aristocratic Court | Ind + Cun | 29% | 23 | Trusteki, Ossensteins |
| Outrider Intercept Post | Cun + Pro | 23% | 24 | Vorghith |
| Advanced Blast Furnace | Ind + Pro | 18% | 33 | Madekites |
| Sacristy Redoubt | Pie + Ind | 18% | 23 | (spread) |
| Port Authority | Ind | 18% | 22 | (spread) |
| Office of Works | Ind | 17% | 14 | (spread) |
| Inquisitorial Palace | Pie + Cun | 17% | 28 | Shassolin |
| Studium Generale | 3 Est. | 15% | 30 | Prezish |
| Imperial Palace | Pro + Ind | 13% | 20 | Drakteni, Vorghith |
| Merchant Armoury | Pro + Ind | 13% | 35 | Voldrastel |
| Serfdom | Cun | 12% | 30 | Shassolin |
| Thieves' Guild | Cun | 12% | 17 | Ossensteins, Sarkopekt |
| Ossuary Crypt | Cun + Pie | 4% | 32 | Shassolin |
| Black Hold | Cun + Ind | 3% | 20 | Sarkopekt |
| Whispering Undercroft | Cun | 2% | 27 | Prezish, Ithiss |

The first unlock listed is the Sovereign one; a second is Rising or Established.

### Going up the line vs getting the Monument

A "chase" here is a seat whose AI had that Monument as a chain target at any point in the game. There were 6,396 chases, **7.1 per seat**, against about 2.6 Monuments held per seat at the end.

- **35%** of chases got the Monument.
- **8%** never built a Holding on its line.
- **57%** started up the line and stopped. Those seats got a mean **57%** of the way up (about 3 of 5 Holdings).
  - **21%** of them stopped one Holding short.
  - **72%** had the Standing for the Monument by the end of the game, so Standing is usually not what stops them.
  - **39%** were beaten to it: someone else built that Monument first.

| Monument | Chases | Got it | Started, stopped | Mean way up | One short | Beaten to it |
|---|---|---|---|---|---|---|
| Court Armoury | 683 | 12% | 88% | 63% | 10% | 26% |
| Senate Hall | 544 | 14% | 73% | 31% | 4% | 29% |
| Royal Pavilion | 418 | 45% | 44% | 62% | 44% | 78% |
| Manor House | 407 | 55% | 45% | 99% | 95% | 95% |
| Marshal Tiltyard | 381 | 43% | 57% | 47% | 31% | 67% |
| Polish House | 380 | 30% | 62% | 71% | 35% | 85% |
| Baggage Train | 277 | 52% | 48% | 60% | 44% | 55% |
| Ministry of Military Strategy | 265 | 52% | 26% | 71% | 38% | 58% |
| College of Arms | 263 | 48% | 52% | 51% | 20% | 62% |
| Ballistarium | 249 | 37% | 57% | 67% | 42% | 52% |
| Sacred Preceptory | 220 | 49% | 50% | 57% | 25% | 25% |
| Inquisitorial Palace | 204 | 17% | 78% | 34% | 3% | 17% |
| Eternal Sepulchre | 189 | 41% | 58% | 47% | 15% | 45% |
| Sacristy Redoubt | 189 | 21% | 40% | 55% | 7% | 26% |
| Papal Palace | 184 | 48% | 45% | 54% | 25% | 21% |
| Thieves' Guild | 160 | 16% | 83% | 71% | 1% | 1% |
| Ordnance Yard | 159 | 55% | 42% | 61% | 32% | 42% |
| Aristocratic Court | 158 | 39% | 56% | 35% | 6% | 20% |
| Studium Generale | 155 | 21% | 59% | 75% | 3% | 8% |
| Advanced Blast Furnace | 146 | 23% | 77% | 78% | 2% | 31% |
| Office of Works | 139 | 27% | 37% | 46% | 10% | 15% |
| Outlaw Rookery | 117 | 70% | 30% | 50% | 9% | 14% |
| Port Authority | 102 | 35% | 35% | 44% | 11% | 9% |
| Serfdom | 84 | 30% | 46% | 29% | 8% | 2% |
| Imperial Palace | 76 | 38% | 47% | 63% | 14% | 9% |
| Ossuary Crypt | 70 | 11% | 87% | 27% | 2% | 2% |
| Merchant Armoury | 65 | 34% | 42% | 47% | 15% | 14% |
| Outrider Intercept Post | 55 | 82% | 18% | 34% | 0% | 0% |
| Whispering Undercroft | 33 | 15% | 55% | 39% | 0% | 0% |
| Black Hold | 24 | 25% | 38% | 38% | 0% | 0% |

"One short" and "Beaten to it" are shares of the seats that didn't get it. "Mean way up" covers only seats that started and stopped.

### What the chase data shows

- **Races:** Manor House, Royal Pavilion, Polish House and Marshal Tiltyard are contested. Losers usually had the line nearly done: Manor House losers stood one Holding short 95% of the time, and 95% were beaten to it. A finished line under a Monument someone else holds is a sunk cost.
- **Long-haul targets that rarely land:** Court Armoury (683 chases, 12% got) and Senate Hall (544, 14%) are the most-chased Monuments and among the least finished. Senate Hall chasers stop about a third of the way up, so the AI names it as a target early and then spends elsewhere.
- **Stalled with nobody in the way:**
  - Thieves' Guild: 83% stop, 92% had Sovereign Cunning, 1% beaten, 71% of the way up.
  - Advanced Blast Furnace: 77% stop at 78% of the way up.
  - Ossuary Crypt: 87% stop, at 27%.

  Here the cost of the last Holdings, or the AI's priority, is the block, not Standing and not rivals. The Thieves' Guild line is worth a look in the AI (does `aiChains` drop it once Sovereign Cunning is reached?) before any data change.
- **Cunning Monuments** are chased least (Whispering Undercroft 33, Black Hold 24) and built least (0.94 a game). Outlaw Rookery (70%) and Outrider (82%) convert well once chased. The low count comes from few seats choosing the line, not from seats failing on it.

---

## 13. Follow-up tests (8 Dec): Cunning Doubt 2 and the new Cunning line

Each run is 224 Hard-AI games with the same settings as `hard_troopgate`, changing one thing.
- `hard_cdoubt2`: `CUNNING_DOUBT` 1 → 2, old Cunning line.
- `hard_cunline`: the designer's Cunning-line rewrite, Cunning Doubt still 1:
  - Smuggler's Nook gains the Bandit/you Authority +1 on Cunning Edicts.
  - Rogue Network loses "Cunning actions Extort 1000 more".
  - Syndicate Hub: camps in your Province Extort for you instead.
  - Outlaw Rookery: Endorsed Foster Rebellion in Winter, and you choose the targets of camps in your Province and allied Territory. Their Doubt counts toward your Duress.

Caveat: `hard_troopgate` got the season layout from the `--seasons` flag; these runs got it from the data. The layouts should be the same, but no seeded game has been run on both boards to prove it.

| | Troop gate | Cunning Doubt 2 | New Cunning line |
|---|---|---|---|
| Duress scored per game | 0.15 | **0.29** | 0.13 |
| Seats reaching −10 | 19% | **27%** | 20% |
| Times a seat drops to −10, per game | 1.64 | **2.42** | 1.58 |
| Cunning Doubt per seat-turn | 0.32 | **0.58** | 0.32 |
| Mean Public Order | 5.4 | 4.5 | 5.4 |
| Seat-turns at +10 | 32% | 30% | 32% |
| Mean final Renown | 4.60 | 4.55 | 4.52 |

**Cunning Doubt 2** doubles Duress and adds half again to drops to −10. Faith still caps out for 30% of seat-turns.
- Renown changes: Prezish +0.55, Ossensteins +0.47, Ithiss +0.46; Trusteki −0.95, Drakteni −0.54, Vorghith −0.41.
- A culture's swing needs about ±0.7 to stand out from chance, and only Trusteki's drop is past that.

**The new Cunning line** changes almost nothing at the game level:
- About 0.37 seats a game hold the Rookery, as before.
- Rookery-directed camps land about **3.9 extra Doubt per game**, about 12 per holder over the turns after it's built (median turn 23), so roughly 0.5 a turn against +4.5 innate recovery.
- Syndicate Hub took camp Extorts **1.8 times a game, 7.1k gold**.
- Rookery holders scored 4.38 Renown against 4.68 before (about 100 seats each, within noise). They lost the Spring sweep of camp Treasuries.
- The reason is the one found before the run: the harness seats that climb this line clear or redirect the camps in their own Province first (Rogue Network), so "within your Province" has little to act on. Directed camps happen mainly through allied Territory and new Uprisings.

### Rookery with a Winter camp, plus Cunning Doubt 2 (`hard_rook2cd2`)

The Rookery now reads "In Winter: you may place a Bandit Camp in your Outlaw Country; In Winter: you may perform Endorsed Foster Rebellion; You may choose the targets of Bandit Camps within your Province & allied Territory". This run also has Cunning Doubt 2, so compare it with `hard_cdoubt2`.

| | Cunning Doubt 2 (old line) | Winter-camp Rookery + Cunning Doubt 2 |
|---|---|---|
| Duress scored per game | 0.29 | 0.31 |
| …scored by Rookery holders (total) | 29 | 27 |
| Seats reaching −10 | 27% | 29% |
| Times a seat drops to −10, per game | 2.42 | 2.54 |
| Doubt from Rookery holders' Holdings, per game | 0.6 | **13.6** |
| Winter camps placed per game | – | 2.4 |
| Rookery holders' final Renown | 5.01 | 4.66 |
| Mean final Renown | 4.55 | 4.49 |

- **The Winter camp works as a supply:** directed Doubt rises twenty-fold, to about 30 per Rookery holder per game, or about 1 a turn after the median build at turn 23.
- **It still doesn't make Duress.** Rookery holders scored Duress 27 times against 29, and Duress per game moved within noise. Their targets fall to −10 slightly more often but climb back before the 5-turn hold ends: +4.5 innate recovery outpaces about 1 directed Doubt a turn.
- **Rookery holders score less** (−0.35). They lost the Spring sweep of camp Treasuries (now Syndicate Hub's camp Extort), and the extra camps don't score. Prezish −0.65 and Shassolin −0.37 against the Cunning Doubt 2 run; Drakteni +0.37.

**Conclusion:** the Doubt supply is no longer the limit; the 5-turn hold is. The next single-variable test is the Duress hold 5 → 3 turns, on top of this run.

### Inn Faith capped at +1 a turn (`hard_inncap_cd2`)

Same as `hard_rook2cd2`, plus the Inn rule "Faith from Inns is capped at +1 per player each turn" (own Inn and partners' Inns together).

| | Winter-camp Rookery + Cunning Doubt 2 | + Inn cap |
|---|---|---|
| Inn Faith per seat-turn, non-Piety / Piety | 1.54 / 2.04 | **0.49 / 0.58** |
| Mean Public Order | 4.41 | 4.14 |
| Seat-turns at +10 | 29% | 28% |
| Seats reaching −10 | 29% | 30% |
| …non-Piety / Piety cultures | 44% / 18% | 47% / 19% |
| Times a seat drops to −10, per game | 2.54 | 2.67 |
| Duress scored per game | 0.31 | 0.33 |
| Trade pacts per seat-turn | 1.04 | 1.03 |
| Mean final Renown | 4.49 | 4.46 |

- **The cap removes 1.0–1.5 Faith a turn, but Public Order falls only 0.27.** Most of the Inn Faith landed on seats already at +10 and was wasted anyway.
- **Duress and drops to −10 barely move.** The changes are within noise.
- **Trade is unchanged** (pacts per seat-turn the same). No culture's Renown moves beyond ±0.3, all within noise.
- **Verdict:** the cap removes the Inn's runaway stacking at no visible cost, but it isn't a Duress lever. Duress is still gated by the 5-turn hold.

**What follows:** Cunning Doubt 2 is the lever that moves Duress. The new line is neutral in Renown and gives the Cunning cultures a coherent identity, but the camps it directs are too few to push anyone to −10. Ways to give it bite:
- Pair it with Cunning Doubt 2.
- Widen the Rookery's reach, for example to camps in rivals' Outlaw Country.
- Shorten the Duress hold.

---

## Open design questions raised by these games

1. **Side scoring** (finding 1): summed Renown makes a lone player a 9% shot at turn 50. Is that the intended pull toward Alliances and Vassals?
2. **Harness stance** is 1.2 Renown behind wall and police. Rogue Network protects but doesn't score. Does the Cunning identity need a Renown source of its own, since Duress scores for only 4% of seats?
3. **Duress and Imperium** together are 3% of Renown. Keep them as rare prestige wins, or make them reachable?
4. **Tithe magnitude** late in the game (10% of a 100k+ Treasury).
5. **Heavy-war cultures in the Decline:** Drakteni ends insolvent 47% of the time. That's intended pressure, but their AI may need to disband Armies before turn 40.
6. **Monuments at 54% of Renown:** fine if Monuments are meant to be the spine of the game.
7. **Faith surplus and Duress:** Faith overflows at +10 for a third of the game, and Duress (0.15 per game) fails on the 5-turn hold. The Cunning cultures' own Holding line adds no Doubt (section 11).
8. **Monument races and stalls** (section 12): 57% of Monument chases stop partway, and 39% of those lose the race. Court Armoury and Senate Hall are chased most but finished least. Thieves' Guild stalls with the Standing and no rival in the way. Should a line under a lost Monument keep some value, and is the stall an AI priority issue?

## Data and how to reproduce

- Runs: `lab_out/sim/hard_base`, `hard_colfix` and `hard_troopgate` (`games.jsonl` plus `config.json` in each).
  - `hard_troopgate` used the board at `lab_out/sim/boards/sb_troopgate.html`.
  - The live board now carries the same rules and AI.
- Command:
  `node sim_runner.js --players 4 --maps Default,"Bleak Highlands","Wheat Fields",Dreadwood --games 56 --turns 50 --workers 7 --seed 1 --hard all`
  - The season layout is the data default now. `--seasons` was needed only before 7 Dec.
