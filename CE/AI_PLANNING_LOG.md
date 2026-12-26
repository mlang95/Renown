# AI planning log (from Dec 24 2026, overnight)

Undo point: commit `017c9578` on `escalation-on-nov10`. Nothing here is pushed or published.
Each entry: what was found, what I decided and why, what changed, what the test said.

## Where it ended (Dec 25 2026, 4 am)
- **AI:** the planner is even with Trained in both games (section 18). Trained stays the best; nothing in the menu changed.
- **Rule I turned on overnight, OFF again since Dec 25 (designer):** a Suzerain that gains War Weariness loses its Vassals ("Rules changes" at the end).
- **For you to decide:** Board Game gold has no use after Merchant King; a player at war gets about half their Prowess Edicts through ("Foundational issues").

## Ground rules I set
- The Hard AI stays exactly as it is, so it can be the yardstick. New work is a third skill level (`planner`), not in the New game menu yet.
- Two AIs are compared at the same tables (`--variants`), seats dealt evenly, both games.
- A rules change is made only for a problem the games show, in a direction already set, and is logged under "Rules changes" with how to undo it.

## 1. Where the Hard AI loses time (games already played, Dec 24 numbers)
Board Game `dec24_labor_bg_ctrl` (42 games, 168 seats), RPG `dec24_labor_rpg_ctrl` (42 games, 168 seats, old RPG war rules).

| | Board Game | RPG |
|---|---|---|
| Turns between a Monument's Standing being met and the Monument finishing | 6.5 | 9.3 |
| Finished within 1 turn of the Standing | 4% | 7% |
| Holdings that are on no finished Monument's line | 48% | 51% |
| Monuments, winners / others | 5.9 / 3.4 | 3.6 / 2.4 |

Sovereign Domains don't separate winners from the rest (2.0 each). Monuments do.

What the waiting turns were made of (instrumented games): 1.5 Holdings a turn built off the Monument's line and 0.35 on it. When the lead
Monument's next step could be started, the AI built it 25% of the time. The rest: another line or an early weapon first, no free Ward (it had
filled the Wards its own lines needed), not enough gold for the Monument, or a damaged line Holding nobody Repaired. It changed lead Monument
2 to 3 times a game.

## 2. Planner v1: a build schedule (`references/board/js/59zzzzzzzzzzzzzzzz_ai_planner.js`)
Decisions
- It sits on top of Hard and keeps every culture rule: one-Domain cultures, Domain caps, seat styles, avoided Monuments, emergencies, home defence.
- One ordered list of Monuments. Domain Points, Builds, Wards and Build Timers are counted once across the whole list, so lines that share Holdings come out together.
- Builds, repairs, Domain Points, saving gold and starting Holdings all follow the list.
- Starting Holdings went through a new `aiSetupValue` (55_ai.js, sim_core.js). For every other AI it is the same value as before.

Result, Board Game, 42 games, 2 planner + 2 Hard seats a table (`pln1_bg`): planner wins 32.7%, Hard 17.3%. Renown margin +0.90 +/- 0.53. Monuments 4.9 against 4.0.
Weak spots: 43% of its waiting turns had under 4,000 gold, and Public Order ran lower (1.9 against 3.1).

## 3. Planner v2: Build Timer cuts, income and gold
Idea: a line's Holdings are Built one after another with Build Timers of 1, 2, 3 and 4, so on paper each "Build Timer -1" takes 4 to 5 turns off a whole line.

**Correction.** I first reported that seats with the most early cuts averaged 5.2 Monuments and won 41 to 54%. That was wrong: tied seats had been sorted by their
Monument count. Grouped properly (cut over turns 1-8, four runs of 42 games), there is no clear effect: Board Game Hard seats 4.1 / 4.0 / 4.9 Monuments for low / middle /
high (only 8 seats in the high group), and every win-rate gap is inside its error bar. So the timer cuts are an idea to test in matches, not a finding.

Decisions
- The schedule now counts gold (a list can't finish faster than it can be paid for).
- Before each Build, the whole list is re-timed with each Holding it could Build first (cuts and income). If the list comes out sooner, that Holding goes first.
- Setup values a cut directly (`cutW`). To test: with it, without it, and without the re-timing (`boost`), at the same tables.

Matches from here on seat Hard, Trained (weights `center_r3.json`), the planner, and the planner with Trained's non-planning weights at the same tables.
v1 was only ever compared with Hard. A version counts as better only if it beats Trained as well.

## 4. Planner v3: a guard for the capital, gold held against Muster
Seen: about one capital is captured per Board Game game (1.0 to 1.2). Three turns earlier the loser had 13 to 20 Retinues, the attacker 50 to 60. In the Board Game nobody
who lost a capital has won. The AI's home defence only watches Bandits.
Decisions
- `guard`: when the best Force of a bordering rival (a war culture, or one it is at war with) would beat everything it has at home, raising or Reinforcing goes first. One Force in peace, two at war.
- `holdM`: when nobody threatens it, Muster also waits if it would leave the next Monument unpaid.
- Both are off by default until games say otherwise. Instead of one match per idea, one run varies 25 settings at once (each seat gets its own mix, opposite mixes in pairs) and a regression reads the effect of each.

## 5. Against Trained: the planner loses (`pln2_bg_4way`, Board Game, 58 games, one of each at every table)
| AI | Wins (even share 25%) | Renown margin | Monuments' Renown |
|---|---|---|---|
| Trained (r3) | 45.4% | +1.94 | 6.1 |
| planner v2 + Trained's non-planning weights | 20.7% | -0.07 | 4.8 |
| planner v2 | 18.7% | +0.14 | 4.7 |
| Hard | 15.2% | -2.02 | 3.5 |

(Monument column from the first 46 games. The match was meant to be 84 games; stopped at 58 because of the bug below.)
- The planner beats Hard on Renown, but Trained is far ahead of both. Beating Hard was the wrong bar.
- Trained already does most of what the planner was built for: 33% of its Holdings are off its lines (planner 35%, Hard 48%), it changes its lead Monument least (1.7 times a game), and it is short of gold least often.
- **Bug found:** the planner worked out its list without Trained's weights in force, so "planner + weights" was not a fair test of the two together. Fixed in v5.

Decision: v5 is Trained with add-ons, not a replacement. Every part has its own switch: `list` (own list or Trained's plan), `lift`, `gold`, `stray`, `repair`, `boost`, `cutW`, `setupW`, `dp`, `tidy`, `guard`, `holdM`.
Check: with every part off it plays the same game as Trained, move for move (two seeds, 13 turns). Next run: each part on or off at random over 84 games (`pln5_bg_parts`), then keep only the parts that help.

## 6. Planner v5 parts on top of Trained (`pln5_bg_parts`, Board Game, 84 games)
None of the 12 parts clearly beats plain Trained (all together the results look like chance). Three lean clearly the wrong way and are dropped:
own Monument list (wins -9.5 +/- 8.8 points, half a Monument fewer), `boost` (Renown -0.90 +/- 0.74), choosing starting Holdings by line (-0.68 +/- 0.74).
`lift` (+5.4 +/- 9.1 points) and `gold` (+4.1 +/- 9.1) are kept as maybes.

## 7. Why capitals fall
Losing the capital means no win, and it happens to 24% of Trained-weight seats. In 541 seat-turns at war with no Retinues, the seat Mustered in 17% of them. Reasons, from tracing single games:
- The AI spends only what leaves next Winter's bill covered, so it judged it couldn't afford a Force with 13,500 gold in hand, and its "any legal Build" fallback then spent the gold.
- At peace it never wants a Force. The first war is declared around turn 5, and the Siege is laid the turn after. A besieged Settlement can't Muster, so by then it is too late.
Decisions (planner only): `save` (at war with no Force: raise one first, ignore next Winter's bill, keep the gold for it), `insure` (from the first Fall, have a Force if a culture of war temper 2+ could March there within 3 turns).
Also `king`: gold is planned to the end of the game, and once Merchant King's price is within reach nothing is spent on Holdings that lead to no Monument and don't pay for themselves
(from turn 25 most Builds were like that, about 45,000 gold a seat).

## 8. RPG with the new war rules on and off (63 shared games, Hard AI, 40 turns)
Vassals at the end: 1.05 a game with the rules on, 1.03 off. **The rules don't make more Vassals**; the rise in the first four games was chance. Wars declared 2.98 against 2.19, winners a game 1.19 against 2.71.
Decision: leave the switch on, no number changes.

## 9. Merchant King saving: my bug (v9), corrected in v10
In the first 41 games of `pln9_bg_p3` the saving did harm: by turn 24 those seats had 6 fewer Holdings and 11,000 less gold (seats that kept their capital: 98,000 gold at the end without it, 54,000 with it).
Cause: it was meant to let through any Build that pays for itself, but it read the AI's vote margin (`c.net`) as if it were income, so it refused paying Builds from about turn 14.
A Holding costs 1,000 and earns 2,000 to 10,000 by the end of the game in most cases checked.
Now: the Holding's real income is worked out Season by Season with its Build Timer (`aiPlnEarn`; the trial placement leaves the board unchanged, checked on 237 Builds in three games),
and a purchase is refused only if it takes Merchant King out of reach. The repeat run (`pln10_bg_p3b`) uses the corrected version. The `king` rows of `pln9_bg_p3` say nothing about the idea itself.

## 10. First parts test on Trained with defence (`pln9_bg_p3`, 84 games)
Win-rate change when a part is on: planning gold +3.0 +/- 8.6 points, defence (`save` + `guard` + `insure`) +3.2 +/- 8.6, `near` +1.7 +/- 8.6, `lift` -6.4 +/- 8.6 (Renown -0.64 +/- 0.81, dropped),
`king` -8.9 +/- 8.6 (the bug above). The leads seen after 40 games shrank, so nothing is proven yet.
The defence part did what it was built for (seat-turns at war with no Retinues 34% -> 17%) and **capitals fell just as often** (30% -> 32%).

## 11. What does protect a capital (168 games already played)
- 184 Sieges of a capital in 84 games, 106 captured. The attacker had 64 Retinues on average the turn before, the defender 15. Only 11 of the 106 followed a Sally Forth that failed; the AI wins 70% of the Sallies it makes,
  so its Sally rule stays as it is (I suspected it first and was wrong).
- Retinues at turn 16 and the capital lost later: none 25%, up to one Force 26%, one to two 20%, more than two 8% (won: 19 / 27 / 33 / 51%). One Force is no better than none.
- With everything else equal, each extra Settlement goes with -6.1 +/- 4.0 points of losing the capital and +5.8 +/- 4.3 points of winning; each Trade Agreement -5.2 +/- 4.1; each 25 Retinues of the strongest rival +7.1 +/- 3.4.
  This is correlation: strong seats also have more of everything.
Decisions: two new parts to test, `match` (keep as many Forces as the strongest rival in reach, while next Winter's bill stays covered) and `sett` (a new Settlement whenever one is allowed). `lift` and `near` are out.

## 12. The same test again, new maps, corrected saving (`pln10_bg_p3b`, 84 games)
| Part | First run | Second run | Both |
|---|---|---|---|
| `king` (save for Merchant King) | bug, not comparable | **wins +7.8 +/- 8.3, Renown +1.00 +/- 0.90** | second run only |
| `gold` (plan gold ahead) | +3.0 +/- 8.6 | +4.3 +/- 8.3 | +4.1 +/- 6.0 |
| `save` + `guard` + `insure` (an early Force) | +3.2 +/- 8.6 | -2.1 +/- 8.4 | 0.0 +/- 6.0 |
| `near` | +1.7 +/- 8.6 | -5.5 +/- 8.3 | -2.5 +/- 6.0 |
| `lift` | -6.4 +/- 8.6 | +0.2 +/- 8.5 | -3.6 +/- 6.0 |
- `king` is the first part whose Renown range stays above 0, but it is one of five looked at, so it needs the next run to agree. Odd: seats with it don't score Merchant King more often (0.5 either way);
  the gain shows up as Monuments (5.5 against 4.8). I can't say yet why.
- An early single Force is worth nothing either way. It stays in the next test as a control, and goes if it is flat again.
Next: `pln11_bg_p4` (match, sett, king, gold, defence; 84 games).

## 13. Second set of parts (`pln11_bg_p4`, Board Game, 84 games, all on Trained's weights)
| Part | Wins, points | Renown |
|---|---|---|
| `sett` (a new Settlement whenever allowed) | +6.2 +/- 8.7 | +1.03 +/- 0.82 |
| defence (`save` + `guard` + `insure`) | +8.6 +/- 8.7 | -0.39 +/- 0.82 |
| `match` (as many Forces as the strongest rival) | +3.1 +/- 8.7 | +0.03 +/- 0.82 |
| `gold` | +2.2 +/- 8.7 | +0.23 +/- 0.82 |
| `king` | +0.7 +/- 8.6 | +0.04 +/- 0.81 |
- **`king` did not repeat** its +7.8. Both runs with the corrected saving together: +5.0 +/- 6.0 points, Renown +0.52 +/- 0.61. Treat it as unproven.
- `match` lowers capital losses (21% against 29%) and halves the seat-turns at war with no Retinues (14% against 25%), so the reading in section 11 points the right way, but the win gain is small.
- Taken together the results of this run look like chance (chi2/df 1.02), so no single part is proven.
Decision: stop testing parts one by one, since effects of 2 to 6 points would need several hundred games each. Play all five together against plain Trained, two seats each at every table:
168 Board Game games (`pln12_bg_h2h`, `_h2h2`) and 84 RPG games (`pln12_rpg_h2h`). These are the first RPG games for these parts, and the first games of the planner with the new Vassal rule on.
**Set before looking:** the planner counts as better only if its win share beats Trained's by more than the margin of error in the Board Game and isn't worse in the RPG.

## 14. Planner against Trained, two seats each at every table
| | Planner | Trained | Difference |
|---|---|---|---|
| Board Game (168 games): wins per seat | 27.1% | 22.9% | +4.2 +/- 7.1 |
| Board Game: lost its capital | 20.2% | 32.4% | **-12.2 +/- 5.8** |
| Board Game: Renown | 7.03 | 6.83 | +0.19 +/- 0.54 |
| RPG (84 games): wins per seat | 22.4% | 27.6% | -5.2 +/- 10.3 |
| RPG: Renown | 6.02 | 6.72 | -0.70 +/- 0.78 |
**It misses the bar set in section 13.** It keeps its capital much more often in the Board Game (both halves of the run agree), but that doesn't turn into clearly more wins, and in the RPG it leans the wrong way.
`pln12_rpg_p4` (84 games) looks for the part that hurts in the RPG.

## 15. Two bigger leaks, found in the same games
**Doomed Edicts.** A seat puts about one Edict a turn to the vote and a quarter fail. After a failure the AI tries the same Domain again:
| Failed turns running | Same Domain again passes (Board Game / RPG) | Another Domain passes |
|---|---|---|
| 0 | 86% / 86% | |
| 1 | 31% / 33% | 65% / 71% |
| 2 | 25% / 26% | 63% / 59% |
| 3+ | 16% / 17% | 56% / 57% |
One Edict in six is such a repeat. The AI's vote forecast misses it: at a forecast Net of 3+ an Edict passes 93% of the time, but 56 / 47 / 39% after 1 / 2 / 3+ failures. One seat had its march Condemned twelve turns running.
Part `mem`: the planner remembers its own results (public) and cuts its chance in that Domain to 0.55 / 0.48 / 0.35, fading 15% a turn.
**Armed and idle.** From turn 16, taking a capital goes with +3.2 Renown two turns later (+0.6 for any free seat), mostly the Monuments in it. About 30% of free seats sit at peace with two or more Forces and 36,000 to 68,000 gold.
In six games, 49 of 75 such seat-turns had a rival in reach it should beat with its own home safe. Declaring with half or more of the two sides' Retinues cost the declarer its capital to that rival in 0 to 2% of 477 wars.
Part `late`: with 13 turns or fewer left, a culture with war temper 1+ declares on the beatable rival with the most Monuments, raises Forces to the Era's cap, and its march outranks more preparation. War-0 cultures
(Trusteki, Prezish, Shassolin, Madekites, Ossensteins) never do: the AI plays its culture.
Checked: with every part off the planner still plays move for move like Trained (seeds 51 and 53, 13 turns). Test running: `pln14_bg_p6` and `_p6b`, 168 games, parts `mem`, `late`, `king` and the earlier set as one.

## 16. The five parts in the RPG (`pln12_rpg_p4`, 84 games)
Wins, points: `sett` +4.3 +/- 8.6, `gold` +1.2 +/- 8.5, `king` +1.1 +/- 8.5, `match` +0.8 +/- 8.6, defence -1.9 +/- 8.5. **No part hurts and none helps**; the -5.2 of section 14 was most likely chance.
`match` cuts lost capitals from 34% to 19% and leaves wins at 25%: the seats it saves have 0.4 fewer Monuments. Keeping a capital and winning are different things; the gold and Edicts for the extra Forces come out of the Monuments.
Next: `pln14_rpg_p6` (84 games, `mem` and `late` in the RPG), after the Board Game run.

## 17. Vote memory and late wars (`pln14_bg_p6`, `_p6b`, Board Game, 168 games)
| Part | First half | Second half | Both, wins in points | Renown |
|---|---|---|---|---|
| `late` (late wars) | +5.5 | +4.6 | **+5.0 +/- 6.1** | +0.36 +/- 0.60 |
| `mem` (remembers voted-down Domains) | -2.3 | -3.1 | -3.1 +/- 6.2 | +0.03 +/- 0.61 |
| `king` | 0.0 | -6.7 | -2.8 +/- 6.1 | -0.09 +/- 0.60 |
| the set of section 14 without `king` | -1.9 | -2.8 | -1.8 +/- 6.1 | -0.42 +/- 0.60 |
- **`mem` is out.** It hardly changes play: repeats go from 16% to 14% of Edicts, passed Edicts stay at 73%. The action in another Domain is mostly worth much less to that seat, so section 15 overstated this leak: the low pass rate is real, but little of it can be won back by switching.
- **`king` is out** after three runs that don't agree.
- **`late` stays.** It does what it is for: from turn 20 a seat declares 42% more wars (0.37 against 0.26), takes 44% more Settlements (0.36 against 0.25) and Sacks more. The Renown gain is about what those captures are worth. Still inside the margin of error.
- The set of section 14 adds nothing to the win rate here; over all runs it is about even. It stays for one reason only: fewer seats lose their capital, so fewer players are out of the game early.
- A slip, checked: I first named the late war `late`, which the planner already used for something else (how it ranks Monuments when its own list is on). That list was off in every one of these games, so nothing read it. Renamed `lwar`.

### The same parts in the RPG (`pln14_rpg_p6`, 84 games)
Wins, points: `late` **+6.1 +/- 8.4**, `mem` -2.4 +/- 8.5, the set of section 14 without `king` -3.3 +/- 8.3, `king` -6.5 +/- 8.5. Same signs as the Board Game, each inside its margin, so the choice in section 18 stands.
From turn 28, late wars: 0.22 declared a seat against 0.11, 0.43 Settlements taken against 0.30. They cost some defence here: 33% of those seats lose their capital against 28%.

## 18. Final planner (v15)
Trained's weights and plan, plus: `gold`, `match`, `sett`, defence (`save`, `guard`, `insure`) and `lwar`. Everything else is off. It plays move for move like the version tested (seeds 84 and 85, 26 turns).
**Bar, set before looking:** better than Trained only if its win share beats Trained's by more than the margin of error over 168 Board Game games, and it isn't worse in 84 RPG games. Runs: `pln15_bg_fin`, `_fin2`, `pln15_rpg_fin`.
This is the last round tonight, whatever it shows.

### Result: missed. Planner and Trained are even
| | Planner | Trained | Difference |
|---|---|---|---|
| Board Game (168 games): wins per seat | 25.3% | 24.7% | +0.7 +/- 7.3 |
| Board Game: Renown | 6.80 | 6.94 | -0.14 +/- 0.50 |
| Board Game: lost its capital | 22.9% | 39.3% | **-16.4 +/- 6.0** |
| RPG (84 games): wins per seat | 25.6% | 24.4% | +1.2 +/- 10.6 |
| RPG: Renown | 6.21 | 6.36 | -0.15 +/- 0.91 |
| RPG: lost its capital | 31.5% | 31.5% | 0.0 +/- 11.3 |

**Decision:** Trained with the r3 weights stays the best AI. The planner stays in the code, off the seat menu, and no seat uses it.

### Correction: the planner moves capital losses, it doesn't remove them
Sections 14 and 17 read the lower loss rate as fewer players out of the game. It isn't. Capitals lost per 100 seats, whole table: 26 and 31 in the two Board Game matches, 30 at Hard tables (`dec24_labor_bg_ctrl`, 42 games).
Who took whose, final Board Game match: planner seats took 99 capitals from Trained seats and 32 from each other; Trained seats took 45 from planner seats and 33 from each other. Per available target a planner seat is taken about a third less often, so attackers go for the Trained seats instead.
Not played: a table of four planner seats. The numbers above suggest it would lose about as many capitals as any other.

### What I would try next
- Not more add-ons. 19 parts were tested tonight (12 in section 6, then `near`, `king`, defence, `match`, `sett`, `mem`, `late`) and none is proven to help.
- `late` is the only part that leaned the same way every time (+5.5, +4.6, +6.1), and it didn't show in the match.
- The margin is the limit: 168 games settle a difference of about 7 points. Smaller gains need about four times the games for half the margin.

## Foundational issues noticed
1. **A Vassal has no way back.** Since a Vassal can't win, losing the capital ends that player's game. 26 to 30% of Board Game seats lose theirs, with about a third of the game left
   (median 9 to 12 of 32 turns; RPG 14 to 17 of 40). Of 93 Board Game seats that lost a capital under the live rules (2 runs), 91 were still Vassals at the end and none won. The only way free today is
   their Suzerain being vassalized too, which almost never happens. Part of it is the AI (it doesn't defend its capital, see v3), part is the rule.
   Trial below: "Vassals go free when their Suzerain loses".

(Withdrawn: "Quarry and Carpentry are a must-open". Seats that opened with one won 1.14, 1.02, 1.11 and 1.04 times their fair share over four runs, all inside the error bars.)

### 2. Board Game: gold stops mattering after Merchant King (no rule changed)
- 32% of the seats that aren't Vassals end with 100,000+ gold left over in `dec24_labor_bg_ctrl` (Hard AI, 42 games), 42% in `pln9_bg_p3` (Trained weights, 61 games). Nine in ten of them had already bought Merchant King;
  the rest passed 100,000 only on the last turn. The top tenth ends with about 260,000, the most seen is 634,000.
- Where it comes from (those seats, turn 20 on): tax 140,000 to 150,000, trade 49,000 to 68,000, Season gold 35,000 to 52,000, Extorts 23,000 to 28,000.
- Merchant King scores once by the designer's choice, and Holdings cost only 1,000, so nothing is left to buy. Builds are limited by actions, not gold.
- The RPG is different: median 2,000 at the end, 12% over 100,000 (the Decline's bills take it).
- Not changed: it is a scoring or price decision. Ways it could go: a dearer second Merchant King, less tax in the last Era, or something late that costs gold instead of an action.

### 3. A player at war loses half their Prowess Edicts in Court (no rule changed)
| Passed or Endorsed, Sovereign in the Domain | Board Game, at peace | at war | RPG, at peace | at war |
|---|---|---|---|---|
| Industry | 85% | 70% | 87% | 73% |
| Piety | 81% | 63% | 76% | 63% |
| Prowess | 53% (202 Edicts) | 54% | 91% | 53% |
| Cunning | 78% | 47% (129) | 90% (58) | 45% (38) |
- 252 games, AI voters. At war with Sovereign Prowess, 34% of Prowess Edicts are Condemned in the Board Game and 29% in the RPG, so a march needs two tries on average. The enemy Opposes in full and others join in.
- Partly the voters: AI rivals Oppose everything from someone they are at war with. Human tables may trade votes instead.
- It fits the aim that every action faces a vote, but it slows wars after the declaration, which was a worry of yours (Battles soon after declaring, several a war).
- Not changed: it is a question of taste. The smallest lever would be the march itself (the Move toward someone you're at war with), not the whole Domain.

## Serf Demesne pairings, both games (Dec 24 numbers, old RPG war rules, 40 paired games each)
| Told to go for | Board Game wins | RPG win index (fair share = 1) |
|---|---|---|
| left alone | 17% | 0.85 |
| Serf Demesne | 30% | 1.01 |
| + Ossuary Crypt | 34% | 1.12 |
| + Sovereign Piety | 30% | 1.01, with 0.55 less Renown |

Decision: no number changes. Ossuary Crypt is the partner that works in both games. Sovereign Piety costs too many points to add anything.

## Rules changes
### Trial, Dec 25 (designer): a player becomes a Vassal only when they have no Settlement left
- "Let's go back & trial old rules": the Dec 1 rule, used until Dec 4. Switch `VASSAL_CAPITAL_ONLY` (False = this rule), environment `RENOWN_VASSAL_CAPITAL_ONLY=0`; the default is still capital only until the trial is in.
- The Dec 1 rule also asked for no Army. The designer named Settlements only, so an Army doesn't count: `VASSAL_ARMIES_COUNT` (False).
- Everything Captured from them that they chartered comes back when they become a Vassal, as before.
- AI: a seat that holds a rival's capital Captures that rival's other Settlements, past its own cap too (it would Sack them, and never finish).
- Test: `vas_old_bg_h`, `vas_old_rpg_h` against `pln4_bg_h`, `pln4_rpg_h` (63 games each, same maps, Hard AI). With the switch at its default the new build plays the same game codes as those runs.

**Result (63 games each, same maps, Hard AI):**
| | Board Game: capital only | no Settlement left | RPG: capital only | no Settlement left |
|---|---|---|---|---|
| Vassals at the end, a game | 1.06 | 0.81 (-0.25 +/- 0.15) | 0.97 | 0.71 (-0.25 +/- 0.14) |
| Seats that lost their capital | 71 | 69 | 61 | 60 |
| of those: got a capital back / won | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |
| Overlord Renown a game | 0.94 | 0.67 | 0.86 | 0.70 |
| Conquerors win, times their share | 1.86 | 2.01 | 1.91 | 1.95 |

Only seats with another Settlement when the capital fell (about 60% of them), the ones the rule is for:
| | Board Game: capital only (41) | no Settlement left (41) | RPG: capital only (41) | no Settlement left (40) |
|---|---|---|---|---|
| Vassal by the end | 100% | 59% | 100% | 68% |
| Turns free after the capital falls, more than now | - | about 5 | - | about 7 |
| Renown gained afterwards | 1.71 | 0.34 | 1.73 | 1.82 |
| Retinues when it fell, 4 turns later | 8, 15 | 8, 8 | 6, 18 | 8, 9 |
- It delays becoming a Vassal; it gives no way back. Becoming one hands every Captured Settlement back and ends the war, so holding out is worse than giving in, clearly so in the Board Game.
- Limit: the AI has no aim of retaking its own capital, so this doesn't show what a player who fights back could do.
- No default changed: capital only.

- Correction: `sim_core.js` marked a capital only while its original owner held it, so a capital taken back never showed. The count above could hide at most 1 (RPG, turn 37), none in the Board Game. Recorded as `capOf` from here on.

### Trial, Dec 25 (designer): the AI fights for its capital, and Siege Timers doubled
- "What if the ai prioritised taking its own capital back & nullifying threat right away?" New piece `59zzzzzzzzzzzzzzzzz_ai_home_fight.js`, knobs `AI_RECLAIM`, **off by default**:
  a rival's Army besieging its Settlements is its first target (the AI's home defence only knew Bandits); a lost capital is the next: the holder's Armies beside it, then the capital.
  It marches when some Army has 45% to win, raises or refills Armies when none has, and declares War again if there's peace. That scores 1.3 times its best other action.
- "Can also trial doubling siege timers again": `RENOWN_LONG_SIEGES=1`, off by default. The Settlement's own part goes from 1 / 2 / 3 / 4 to 2 / 4 / 6 / 8; walls and Siege effects stay as they are. I found no record of the earlier test.
- "Maybe the force & garrison stay inside and become an unstoppable fortress": one unit defends, the Army inside or else the Garrison. Board Game: a captured City's Garrison is full (25) on the next turn, with its new owner's equipment. RPG: mostly no Garrison.
- The first runs of this (`hf_*`) were stopped twice and hold only part of their games: don't use them. The versions were replayed as `sb_*`, below.
- Designer: "Why would peace be signed if it doesn't want it". The AI now neither offers nor accepts peace with the player holding its capital (it did for 2 of 69 lost capitals in the Board Game, 9 of 60 in the RPG).

### Trial, Dec 25 (designer): the Force Sallies Forth, then the Garrison fights
- "If there's a siege that you'd have to kill both the force inside & the garrison right?", then "a force sallys forth before the siege timer hits 0 & then the garrison fights when the siege timer resolves", then "a good player would sally the turn before the timer resolves unless they think they could win sooner".
- Switch `RENOWN_SIEGE_BOTH=1` (`SIEGE_BOTH`, both games), **off by default** until decided. An Army inside must Sally Forth at least once before the Siege Timer reaches 0; the Garrison Battles when it does.
- My choices, to confirm:
  - A lost Sally Forth no longer ends the Siege while a Garrison is inside. With nobody else inside it still resolves at once (the Dec 20 rule).
  - An Army that can't Sally Forth (the besieger's "Settlements you Siege can't Sally Forth") Battles at 0, just before the Garrison.
  - Bandit Sieges work the same way (RPG).
- AI: Sallies Forth in the last Rest Phase before 0, earlier with a 60% chance to win. As besieger it weighs both Battles, and leaves a Settlement holding two defenders alone below a 40% chance.
- A besieging Army stays Strained, so it regains no Endurance between the two Battles.
- **Simulator and board disagreed.** On the board, a Garrison left standing after the Army lost already fought, one turn later, when the Capture Timer ran out. The simulator skipped that Battle: 69 won Sieges in 63 Board Game games (26 of them capitals), 1 in the RPG. Every Board Game batch so far therefore made Settlements holding both too easy to take.
- With the switch off, both games replay exactly as before (same game codes).
- Runs: `sb_now1`, `sb_old1`, `sb_now2`, `sb_old2` (Vassal rule now / old, Timers normal / doubled), 63 games each in both games, all with the new Siege rule and `AI_RECLAIM` on. `pln4_*_h` is the reference before any of it.

### Trial, Dec 25 (designer): no Muster inside a besieged Settlement
- "If we need to then can turn off muster & prowess actions inside the settlement again as another thing to consider."
- Where it stood: the rules already say Armies in a besieged Settlement can't perform Prowess actions, and Citadel's Unlock ("May Muster an Army in a Settlement under Siege") only makes sense if nobody else may. But Muster doesn't say so, and the board let anyone Raise there; the new Army filled to 25 when another Settlement of theirs was in reach.
- Switch `RENOWN_SIEGE_NO_MUSTER=1` (`SIEGE_NO_MUSTER`, both games), **off by default**: no Raise or Reinforce in a Settlement under Siege, and an Army inside one doesn't count down its Muster Timer. Citadel's owner still may. AI seats aren't offered it; a person sees it flagged.
- Run `sb_shut`: as `sb_now1`, plus this switch, on the same maps.

### What the Siege numbers can and can't say (Dec 25)
- Designer: "How much of this is self fulfilling ... just fewer sieges with the same confidence band", then "that's how the game would play, so it's really trying to determine how to make the payoff structure worth it for prowess and how accessible it should be ... while giving other players counter mechanisms".
- He's right, and an early claim of mine was wrong. "The share of capital Sieges won is unchanged, so no fortress" hid a change of target. Board Game, `pln4` to `sb_now1`, 63 games: Sieges on a Settlement holding both an Army and a Garrison fell from 2.22 to 1.52 a game (-0.70 +/- 0.44) and were won 35% of the time (34 of 96), from 54% (76 of 140); Garrison-only Sieges rose 3.75 to 4.63 (+0.89 +/- 0.62). Read success rates only beside how many Sieges are laid, and on what. `select.py` prints both.
- **Payoff, Sovereign Prowess, `sb_now1`** (Renown over the next 6 turns, Board Game / RPG): took a capital +2.56 / +2.09; Sacked +2.17 / +1.26; took another Settlement +1.78 / +1.40; at peace +1.92 / +1.00; Siege failed +1.32 / +0.94; at war with no Siege near +0.93 / +0.59. Correlations, not effects: "at war" includes being attacked.
- Sovereign Prowess wins 1.27 +/- 0.29 / 1.23 +/- 0.29 times its fair share. 3+ Sieges won: 2.25 / 2.07; Sieges but none won: 0.80 / 0.31; never lays one: 0.78 / 0.73.
- **Who lays Sieges** (final Prowess, Board Game / RPG): Rising 15% / 26%, Established 32% / 28%, Sovereign 69% / 61%.

### Trial, Dec 25 (designer): Citadel covers every Settlement
- "Maybe citadel should apply to all settlements?" Its Siege Timer +4 counts only in the Settlement it's in; every other "Siege Timer +X" counts in all of its owner's, and the card doesn't say which. Its Muster under Siege already covers all of them.
- Switch `RENOWN_CITADEL_ALL=1` (`CITADEL_ALL`, both games), **off by default**. A second Citadel doesn't add up.
- Today, `sb_now1`: owners lost their capital 16% against 28% (Board Game), 10% against 30% (RPG). Their other Settlements start at Timer 1.4, as everyone's do.
- Run `sb_cit`: as `sb_shut` plus this, so compare it with `sb_shut`. After it, `fixed.js`: the same matched armies fight each Siege over and over, so no AI choice is in it.

### Trial, Dec 25 (designer): Siege Timers equal to Wards
- "Make siege timers equal to wards? So capitals get +2 basically? Instead of 2/4/6/8?" Switch `RENOWN_SIEGE_WARDS=1` (`SIEGE_WARDS`), **off by default**. Village 1, Town 2, City 3, Metropolis 4 as now; a capital 2 more.
- RPG capitals don't have the Board Game's 2 extra Wards. Designer: "Give RPG a flat 3 because of hamlet" (the Hamlet's 3 Wards), so there a capital gets +3. A Captured capital keeps its +2, so it's also slower to take back.
- It replaces doubled Timers with the old Vassal rule (`sb_old2`), stopped at 12 of 126 games: don't use that run. Order now: `sb_ward` (`sb_now1` + this), `sb_shut`, `sb_cit`.

### Results so far, Dec 25: old Vassal rule and doubled Timers under the new Siege rule
63 shared games each, against `sb_now1` (Board Game / RPG):

| | `sb_now1` | Old Vassal rule, `sb_old1` | Doubled Timers, `sb_now2` |
|---|---|---|---|
| Capitals taken a game | 1.02 / 1.00 | 1.02 / 1.03 | 0.76 (-0.25 +/- 0.20) / 0.83 (-0.17 +/- 0.17) |
| Vassals at the end | 0.94 / 0.95 | 0.79 (-0.14 +/- 0.13) / 0.71 (-0.24 +/- 0.12) | 0.71 (-0.22 +/- 0.19) / 0.75 (-0.21 +/- 0.15) |
| Battles a game | 11.8 / 21.4 | 12.0 / 21.5 | 9.6 (-2.1 +/- 1.4) / 21.4 |
| Sacks a game | 1.33 / 0.70 | - | 0.97 (-0.37 +/- 0.27) / 0.65 |
| Lost capitals taken back | 0 of 59 / 0 of 61 | 0 of 60 / 1 of 61 | 0 of 46 / 0 of 48 |
| Games won by a seat that lost its capital | 0 / 0 | 0 / 0 | 0 / 0 |

- The AI fighting for its capital (`AI_RECLAIM`) hardly ever gets there: 3 and 2 Sieges to take one back in all.
- Doubling protects capitals, but it also removes Battles and Sacks in the Board Game, because it slows every Siege.

### Result, Dec 25: Siege Timers equal to Wards (`sb_ward` against `sb_now1`, 63 shared games each)
| Per game (Board Game / RPG) | Normal | Wards | Change |
|---|---|---|---|
| Capitals taken | 1.02 / 1.00 | 0.81 / 0.87 | -0.21 +/- 0.19 / -0.13 +/- 0.16 |
| Sieges on capitals | 2.03 / 1.84 | 2.03 / 1.97 | 0.00 +/- 0.29 / +0.13 +/- 0.31 |
| All Sieges | 6.41 / 5.02 | 6.60 / 5.29 | +0.19 +/- 0.90 / +0.27 +/- 0.75 |
| Battles | 11.8 / 21.4 | 11.7 / 20.6 | -0.10 +/- 1.38 / -0.79 +/- 1.40 |
| Sacks | 1.33 / 0.70 | 1.49 / 0.71 | +0.16 +/- 0.37 / +0.02 +/- 0.16 |

- Capitals are tried as often and fall less; no sign of the Battles and Sacks that doubling cost the Board Game (-2.1 Battles, -0.37 Sacks). So this drop isn't the AI avoiding capitals.

### Result, Dec 25: no Muster under Siege (`sb_shut` against `sb_now1`, 63 shared games each)
- No measurable effect. Capitals taken +0.02 +/- 0.09 (Board Game) / +0.05 +/- 0.09 (RPG); Sieges +0.13 +/- 0.32 / -0.13 +/- 0.27; Battles -0.24 +/- 0.41 / -0.14 +/- 0.49; Sacks +0.14 +/- 0.18 / +0.05 +/- 0.13. An extra rule that buys nothing.

### Trial, Dec 25 (designer): AI grudges over what a player does to others
- "Set an ai grudge according to: general grudge level of that culture according to lore; grudge level according to approval of what the player did to another. I.e. if a Trusteki was conquered a madekite would not like that. A Kragh would care lesss. A voldrastel or belverath (& any trade partners to Trusteki) would really dislike that." Then: "if another player improves their board position & it hurts other players board positions, they're not gonna like that are they?"
- Switch `RENOWN_AI_GRUDGE=1` (`AI_GRUDGE_ON`), **off by default**. Culture table `AI_GRUDGE` in both data files, next to `AI_TEMPERAMENT`; code `59zzzzzzzzzzzzzzzzzz_ai_grudge.js`, its weights in `AI_GR_DEF` (AI weights, mine, not rules numbers).
- Correction: I had told the designer only a Cunning AI goes after the leader. `AI_TEMPERAMENT` already had a grudge number (harm to itself), `kingbreak` and "aggressor" / "leader" targets. What was missing: a Capture or Sack wasn't remembered by anyone, its victim included.
- **From the lore** (RELATIONS, FORMATION, doctrine): the ties. **From the designer:** Trusteki to Madekites, Kraghs, Voldrastel, Belvareth, trade partners. The lore has no Belvareth to Trusteki line.
- **My readings, to confirm:** grudge Ithiss 2 to 4 ("To debts collected, never forgiven!") and Lenavorites 3 to 4 ("unforgiving people"); the Cailendroffs dislike the Kraghs being conquered (their people to reunite), though AI_TEMPERAMENT lists the Kraghs under dislikes; "fair" / "foul" kinds of harm (Kraghs shrug at conquest and hate schemes).
- A rival's gain counts when it costs the seat something: a first-come Renown it was working toward, times its progress; Territories of its Reach made Contested; gold Extorted. Lighter than an attack and fades faster.
- What a grudge does: Opposes that player's Edicts, no Support, no Treaties, leaves an Alliance with them, Supports a war on them, declares war itself (cultures with war 1+; easier odds when others are already at war with them). An AI Vassal with a grudge Opposes its Suzerain: before, 17 of about 2,270 votes did (corrected; I first wrote 0 of 2,950, from a script that misread the vote records).
- The culture version was never played as a set: replaced by the behaviour version below before its run started (two single test games only).

### Trial, Dec 25 (designer): relations from behaviour and targets, not culture
- "Maybe it should be more about sequences of behaviours and targets rather than strictly cultures. Like players who behave similarly should work together and oppose those who obstruct that, right? Rather than strict relations according to arbitrary culture tropes."
- Switch `RENOWN_AI_GRUDGE=2` (`AI_GRUDGE_ALIKE`), **off by default**; code `59zzzzzzzzzzzzzzzzzzz_ai_alike.js` on top of the grudge file, weights in `AI_AL_DEF` (AI weights, mine). `=1` is still the culture version.
- **Alignment** of two players, -1 to 1, from public information only: 40% the same mix of actions compared with the table's average (conquest, schemes, preaching, armies, Hold Rites, building, growth), 60% treating the same other players the same way (votes, hostile actions, wars, treaties, captures). Old turns fade (15% a turn).
- It replaces: the cultures' likes and dislikes, "like-minded" (shared Domains), and the culture ties in the grudge table. **Culture still sets** how each one plays and how long it holds a grudge (0-5).
- Aligned players Support each other, prefer each other for Alliances, resent harm to each other, and don't pick each other as easy prey. Opposing someone's Edict counts as a small harm to them, so their partners mind it too.
- A player's 2nd and later conquest within 10 turns is minded by everyone, stake or not (my addition, for "gang up on anti-social play").
- Unchanged: at war, hostile, and "the leader" still override alignment; a rival's gain that costs a seat something still counts, so two players chasing the same first-come Renown fall out over it.
- Baseline (`sb_now1`, `alike.py`; corrected, the first version counted Opposes as Supports): alikeness against Supports minus Opposes, correlation +0.09 (Board Game) / +0.12 (RPG); treaties +0.07 / +0.06; wars -0.03 / +0.01; 378 pairs each. Weak at best.
- Run `sb_alike` = `sb_now1` + this, same seeds.
- To watch in that run: in the Board Game test game the only free player left allied with the conqueror instead of turning on them (both had fought the same player, so they counted as aligned), and the game ended by Pax Regnorum on turn 21. One game, so not tuned on; compare how often games end that way.
- **Result** (63 shared games each; Board Game / RPG):

| | Baseline | Behaviour AI | Change |
|---|---|---|---|
| Alikeness against Supports minus Opposes, correlation | +0.09 / +0.12 | +0.24 / +0.08 | |
| Bystanders who declare war on a player within 8 turns of their taking a capital | 4 of 128 / 2 of 126 | 3 of 114 / 9 of 138 | |
| That player's Edicts fail, minus everyone else's in the same turns | -13 +/- 8 / -12 +/- 5 points | -3 +/- 8 / -8 +/- 8 | |
| Players who took a capital and won | 29 of 47 / 30 of 49 | 23 of 48 / 32 of 50 | |
| A Vassal's votes on its Suzerain's Edicts, Support / Oppose | 281/16, 266/1 | 39/100, 115/259 | |
| Trade Agreements | 5.54 / 4.10 | 4.37 / 2.76 | -1.17 +/- 0.58 / -1.33 +/- 0.58 |
| Battles | 11.8 / 21.4 | 9.4 / 22.6 | -2.35 +/- 1.74 / +1.27 +/- 1.98 |

- Similar players team up more in the Board Game, not in the RPG; nobody stops a conqueror; trade suffers for everyone.
- With one capital taken, players win 35 of 69 (both games, baseline); with two or more, 24 of 27. The second falls a median 8 turns after the first, and with four players leaves one free player.
- **Second version** (`AI_AL_DEF.capital` 2; `AI_GR_DEEDS_ONLY`): taking a capital, the first included, is minded by every player not allied with the taker; blocked Edicts and lost races no longer count when a Trade Agreement is offered.
- Runs, same seeds: `sb_fin` = Wards + Authority +2, today's AI; `sb_fal` = the same with the second version. `AI_RECLAIM` on in both.

### Design intent, Dec 25 (designer; no change asked for): what Vassals are for
- A Vassal is a player who would otherwise be out and keeps playing. It should basically never win, but should affect who does, and may get freed by someone else. Being vassalized should be stoppable by a player who invests in it. Wanted: kingmaking, the table ganging up on anti-social play, "ai or not".
- So "no Vassal won" and "capitals aren't retaken" aren't faults. Measured on `sb_now1` (Board Game / RPG, 63 games each; correlations):
  - Sieges on a capital won by the besieger, by how many of seven defences the owner had (Citadel, Office of Works, wall Infrastructure, Established Prowess, at least as many Retinues as the besieger, an Army inside, an Alliance): Board Game none 25 of 33, one 30 of 51, two or more 13 of 44; RPG none or one 29 of 36, two 23 of 42, three or more 14 of 38.
  - Wall Infrastructure (Wooden Walls, Stone Walls, Keep: Siege Timer +1 each, RPG only) does reach the Timer. RPG capitals without any: 21 of 27 taken; with one or more: 45 of 89. The Board Game has no Infrastructure.
  - Vassals send as many Edicts as others (1.35 against 1.23 / 1.57 against 1.36 a turn) and oppose about half as much. 1 of 105 was freed.
  - Nobody gangs up. Wars declared on the taker by a bystander, 8 turns before and after a capital falls: 0.05 to 0.03 / 0.02 to 0.04 a capital. Influence against the taker's Edicts is below everyone else's: -0.33 +/- 0.46 / -0.50 +/- 0.33. Only a Cunning AI outside an Alliance has a "punish the leader" rule.

### OFF (was on overnight, Dec 25): a Suzerain that gains War Weariness loses its Vassals
- Switch `VASSALS_FREED_WEARY` in `renown_data_d10.py` (+ `renown_data.py`) and `renown_data_boardgame.py`. The rulebook line follows the switch: "If a Suzerain is vassalized *or gains War Weariness*, its Vassals go free, with no Treaties and At War with no one."
- Why this one: it extends a rule already chosen (Vassals go free when their Suzerain is vassalized) with a condition already in play (one lost Battle or Siege against a player). It gives everyone else a reason to fight the conqueror, and the Imperial Palace's immunity protects its Vassals too.
- When: at the end of the Rest Phase, only if the Suzerain lost to a player that same turn. Someone who was already weary keeps a Vassal they take that turn.
- From earlier games: 12 to 34% of Board Game Suzerains pick up War Weariness after taking a Vassal, 3 to 4 turns later (median).
- Board Game result (63 games each way on the same seeds, Hard AI): Vassals at the end 0.81 a game with it, 1.06 without (-0.25 +/- 0.17). 19 of 56 Vassals got free, about turn 20 (2 of 59 without);
  6 were taken again and 2 went on to win. Wars declared 3.43 against 3.11 (+0.32 +/- 0.21). Battles, game length and the number of winners don't change. Taking a capital still pays, a little less:
  conquerors win 1.55 times their fair share, was 1.86. 
- RPG result (63 games each way, Hard AI, 40 turns): Vassals at the end 0.70 against 0.97 (-0.27 +/- 0.15), wars 2.98 against 2.83 (+0.16 +/- 0.14), capitals captured 0.94 against 1.06 (-0.13 +/- 0.11).
  14 of 52 Vassals got free, about turn 24 (1 of 54 without); 2 were taken again and none won. Battles, length, winners and best Renown don't change; conquerors win 1.92 times their share (1.91 without).
- **Decision that night: ON in both games. The designer took it out in the morning.** Both agree, it does what it is for, and I see no harm: wars rise a little in both games, and in the Board Game conquering pays a little less. It doesn't make a freed player a contender: 2 wins from 33 freed. It gives them a turn of their own again.
- In the RPG it follows `RENOWN_WAR_RULES` like the rest of the war rules. To switch it off: `VASSALS_FREED_WEARY = False` in `renown_data_d10.py` (and its copy `renown_data.py`) and `renown_data_boardgame.py`; the rulebook line follows.
- Checked: 18 tests of this rule and 71 of the war rules pass (both games, and the RPG with the war rules off); rule check 0 mismatches; no unresolved markers.
- Not chosen: letting the Vassal declare War on its Suzerain. Six turns after the capital falls it has 17 to 27 Retinues against 62 to 80, so it would seldom work, and it needs more rules.
- Undo: delete the constant and `lossT` in 50_battle.js, the block at the top of `vassalizeDue` in 70_rules.js, the marker in RULES_push_simple.md, the name in gen_settlement_board.py.

### Result, Dec 25: Citadel on all Settlements (`sb_cit` against `sb_shut`, which it is built on; 63 shared games each)
- Capitals taken +0.02 +/- 0.11 (Board Game) / 0.00 +/- 0.06 (RPG). Settlements taken -0.17 +/- 0.19 / -0.11 +/- 0.17. Battles -0.89 +/- 0.78 / -0.05 +/- 0.26. Nothing gained, slightly fewer Battles in the Board Game.
- Designer, on all of these: "It looks like the only thing needed is siege timer = Ward which is actually more elegant too."
- `sb_ward` also had the Sally-first rule on. Run `sb_wonly`: Wards alone on today's rules (`SIEGE_BOTH` off, `AI_RECLAIM` on), same seeds.

### Result, Dec 25: matched-army Siege test (`fixed.js`, 5,573 Sieges, Board Game)
- One full besieging Force (25, Halberd and Chainmail, no Holdings or other bonuses) against a Garrison alone, or a Force and then the Garrison (the Sally-first rule).
- Same Retinue type: 6 of 1,403 won against the Garrison alone, 0 of 1,400 against both. One Retinue tier better: 39 of 1,386 and 0 of 1,384.
- It can't separate the two rules: with no advantage a besieger almost never wins either way. In the played games 63% of Sieges on a Garrison alone are won, because the AI only lays one when it has the better army. Don't use it for balance.

### Question, Dec 25 (designer): is Indomitable Warmonger worth it, or a one-time Authority +2?
- `sb_now1`, `sb_ward`, `sb_shut` together (189 games each, same 63 seeds), Prowess Edicts of players at Rising or higher; Board Game / RPG:

| Prowess Edicts that pass (Endorsed) | All | At War | At peace |
|---|---|---|---|
| Without the self-Support | 54 (21) / 64 (16) % | 53 (21) / 44 (13) | 62 (19) / 89 (19) |
| Today | 67 (34) / 75 (32) | 67 (35) / 62 (28) | 68 (22) / 91 (38) |
| Authority +2 instead | 73 (43) / 78 (52) | 72 (42) / 65 (34) | 82 (53) / 95 (75) |
| Authority +2 only while At War | 71 (40) / 76 (27) | 72 (42) / 65 (34) | 62 (19) / 89 (19) |

- Used on 30% of them, about 2 Influence each time. When it could have saved an Edict, the player could pay in 71% / 65% of cases at war, 22% / 39% at peace.
- Same votes replayed, so opponents don't react: an Authority bonus is seen before the vote, the self-Support comes after it.
- Rising's own Authority is 2, so +2 reaches Endorsed (4) with no votes at all.
- It is the only source of the Tally Phase's Supports step (`TALLY_SUPPORT`); replacing it removes that step from the rules.
- **Built, Dec 25 (designer), both games, on by default:** Influence +2 while at War stays; "Intrigue Phase: Authority +2 on one of your Prowess Envoys" replaces the self-Support, at War or not ("it's already tied to prowess"; it helps Declare War, a Prowess Edict). A lone Prowess Edict gets it by itself, with two or more the player picks in the Intrigue Phase. The Tally Phase's Supports step is gone from the rules. Registry id `envoy_auth_plus`, code `authPlus*` in `16_tally.js`; the AI counts it in its odds. Live boards, Video game page and wiki rebuilt.

### Question, Dec 25 (designer): Reach = 2x Wards?
- Already true of every tier (Wards 1/2/3/4, Reach 2/4/6/8). Only the capital's bonus Wards would change anything: starting Reach 4 to 8 (Board Game), 4 to 10 (RPG).
- Turn 1, Default map, 3/4/5 players, 4 seeds each: Contested share of all Territories in a Reach goes from 0% to 21/14/26% (Board Game), from 0-1% to 44/45/55% (RPG); land in a Reach about 2.1-2.4x. Tax and Build Timers are pegged to Reach in the data and would have to stay on size. Not built.

### Idea, Dec 25 (designer): Reach from Wards, 2 per Ward or 1 per Ward, capital's bonus Wards included
- "I'm not sure this is bad. This would allow me to force more sprawl on settlements, too." / "Reach could also instead be 1 per ward ... basically require reach +1 or an army to chain settlements at a range 4 restriction. But basing off the capital would be automatic with reach 4." / "I could make Reach a more used mechanism in holdings as well. Maybe Industry domain standings can grant it too."
- Same positions (3 maps, 4 players, played under today's rule), Reach recounted; Board Game / RPG:

| | Turn | Today | 2 per Ward | 1 per Ward |
|---|---|---|---|---|
| Contested | 2 | 0 / 0% | 10 / 44% | 0 / 1% |
| Contested | 13 | 6 / 9% | 39 / 60% | 2 / 7% |
| Contested | 19 | 27 / 11% | 57 / 66% | 15 / 9% |
| Land in someone's Reach | 2 | 41 / 42% | 91 / 98% | 41 / 55% |
| Land in someone's Reach | 19 | 90 / 73% | 99 / 100% | 81 / 70% |
| Legal Village sites a player, spacing 4 | 2 | 5.6 / 1.7 | 33 / 40 | 5.6 / 6.8 |
| Legal Village sites a player, spacing 4 | 13 | 15.0 / 6.4 | 38 / 41 | 11.9 / 8.2 |
| Legal Village sites a player, spacing 4 | 19 | 19.5 / 3.8 | 35 / 24 | 12.8 / 3.1 |

- 2 per Ward with spacing 6: 21 / 21 sites a player on turn 2, 18 / 22 on turn 13, 7 / 7 on turn 19.
- 1 per Ward at spacing 4: the capital chains by itself (Town 4, or 5 in the RPG); a City (3) needs Reach +1, a Town (2) +2, a Village (1) +3, or an Army's Presence.
- Reach sources today: Prowess (Tourney Grounds +1, Castle Hall +2), Piety (Monastery +2), Cunning (Tenebrous Oubliette +2, Star Chamber +2, Black Hold +3), Inn +1; RPG Infrastructure Market Hall and Cathedral +1. Industry has none. Those numbers were set for 2 per Ward.
- Recommended to the designer: 1 per Ward, and Reach +1 on Grand Architect (Established Industry). Tax, Upkeep, costs and Build Timers keep their numbers. Not built.

### Question, Dec 25 (designer): a Suzerain calling on its Vassal's Support
- Not a rule today: it is the Dec 24 idea "Dues on demand", never built. Today the Suzerain takes the Vassal's first 3 Influence each turn and the Vassal votes as it likes.
- In `sb_alike`, a Vassal's Oppose stopped 11 of the 100 / 38 of the 259 Suzerain's Edicts it was cast on, and cost another 26 / 51 their Endorsement (Board Game / RPG). A Vassal has 5.0 / 4.7 Influence a turn, others 8.6 / 7.7.

### Parked, Dec 25 (designer): a Force's Reach by Era
- "maybe forces can scale their reach by era ... base 1 & scale up to 4 in zenith. Park it tho." Not built, not tested.
- Forces have Presence today, not Reach: Range 2 in the Board Game, 1 in the RPG, the same in every Era. It sets where a Force blocks movement, where it can Intercept, and where its owner can Settle outside their Reach.
- 1 / 2 / 3 / 4 for Founding / Ascension / Eminence / Zenith is my reading of "base 1 up to 4".
- Designer's reason, same day: it "plays into the fantasy of increasing supply costs & going from a retinue to battalions". Still parked.

### Result, Dec 25: Siege Timer = Wards as the only rule change (`sb_wonly`, 63 games each) against today's rules (`pln4`)
| | Board Game | RPG |
|---|---|---|
| Capitals taken a game | 1.16 -> 0.98 (-0.17 ± 0.19) | 1.06 -> 0.81 (-0.25 ± 0.20) |
| Capital Sieges that end in a capture | 53% -> 46% | 59% -> 42% |
| Starting Timer on a capital | 3.3 -> 5.4 | 4.2 -> 7.0 |
| Vassals at the end | 1.06 -> 0.92 (± 0.15) | 0.97 -> 0.73 (± 0.16) |
| Sieges a game | 6.19 -> 6.67 (± 0.85) | 5.44 -> 5.41 (± 0.79) |
| Battles a game | 9.8 -> 10.4 (± 1.0) | 21.5 -> 20.7 (± 1.5) |

- Both games together: capitals -0.21 ± 0.14 a game; capital Sieges ending in a capture 56% -> 44% (-12 ± 8 points).
- As many Sieges, wars and Battles as before, so the longer Timers don't stop players trying. The Sally-first rule on top (`sb_ward`) adds nothing beyond chance.
- `sb_wonly` also has the AI's retake-your-capital knob on, `pln4` doesn't; it was used once or not at all, so it doesn't explain the difference.

### Built as a trial, Dec 25 (designer said yes): 1 Reach per Ward, `RENOWN_REACH_WARDS=1`, off by default, both games
- Village 1, Town 2, City 3, Metropolis 4; the capital adds its extra Wards (Board Game 2, RPG its Hamlet's 3), Captured or not. Tax, Upkeep, costs and Build Timers unchanged.
- Grand Architect: Reach +1. Monastery, Castle Hall, Tenebrous Oubliette and (Board Game) Star Chamber +2 -> +1, Black Hold +3 -> +2 (these numbers are mine). Inn, Tourney Grounds, Market Hall and Cathedral stay +1, Pestilence +2.
- Checks: off = no game value changes and full games play out identically; on = Reach matched a separate count in 19 of 20 snapshots. The other one is an old quirk, also under today's rules: a Settlement that Expands keeps its old size on the map until the next redraw.
- check-rules 0 mismatches, parity 0 differences, wire_test and wartest pass, both games. Not opened in a browser.
- Games `sb_reach` (Wards Siege Timers + Authority +2 + this) queued behind `sb_fin` / `sb_fal`; compare with `sb_fin`.
- Known gap: the AI Settles only where it already has a legal site. It never moves a Force to open one, so it can't use that route.
- Added before the games started (designer: "Moot Hill can give Reach +1 I think & 1 less influence"): Moot Hill (Board Game only) Influence +2 -> Influence +1; Reach +1, inside the same switch. In the `sb_wonly` games 22% of players hold it on turn 20 and 33% on turn 30; those holding it at the end won 34% of the time, the others 20%.
- Force Reach by Era, still parked. Designer: "Forces gaining reach will make them better stewards of their settlements too."

### LIVE, Dec 25 12:25: Siege Timer = Wards is the default in both games
- Designer's pick ("the only thing needed"). `RENOWN_SIEGE_WARDS=0` brings back a flat 1 / 2 / 3 / 4 by size. Only capitals change: +2 in the Board Game, +3 in the RPG.
- Rebuilt: both live boards, the Video game page, the wiki. check-rules 0 mismatches, parity 0 differences; wire_test, wartest, wardtest, vastest and aptest pass on both boards. Rulebook.docx updates at the next full build.

### Results, Dec 25: the combined versions (63 games each per game, same seeds; Board Game / RPG)
| | Wards alone `sb_wonly` | + Authority +2 `sb_fin` | + behaviour AI, second version `sb_fal` |
|---|---|---|---|
| Capitals taken a game | 0.98 / 0.81 | 1.13 / 0.86 | 1.08 / 0.76 |
| Battles | 10.4 / 20.7 | 11.1 / 23.4* | 8.8* / 23.4 |
| Sacks | 1.54 / 0.76 | 1.21 / 1.14* | 1.24 / 1.05 |
| Prowess Edicts sent a game | 33.9 / 62.0 | 40.9 / 77.2 | 36.8 / 79.3 |
| ... that pass | 60 / 72% | 57 / 65% | 54 / 62% |
| Sovereign Prowess players, wins (1 = fair, ±0.3) | 1.15 / 1.21 | 1.33 / 1.19 | 1.25 / 0.98 |

(* beyond chance: Authority +2 against Wards alone; the behaviour AI against Authority +2.)
- Today's rules to Wards + Authority +2: capitals -0.12 ± 0.16 a game, both games together (Wards alone -0.21 ± 0.14).
- Authority +2: players send about a fifth more Prowess Edicts, so more get through (20 -> 23 and 45 -> 50 a game), but a slightly smaller share passes. The earlier estimate (73 / 78% passing) assumed they'd send the same ones.
- Behaviour AI, second version, against today's AI (`sb_fin`): alike players back each other more (correlation of net Support +0.01 -> +0.14 and +0.12 -> +0.18); Vassals turn on their Suzerain (Support / Oppose 352/12 -> 161/139 and 203/1 -> 33/196). It does NOT gang up on a conqueror: bystanders declare war on the taker 5% -> 4% and 4% -> 4%. Takers win 70% -> 59% and 61% -> 60% (about 50 takers each, within chance). It costs trade (-0.86 ± 0.63, -0.71 ± 0.54 agreements) and Board Game Battles (-2.2 ± 1.6). Left off by default.

### Result, Dec 25: 1 Reach per Ward (`sb_reach`) against the live rules (`sb_fin`)
Conditions: 4 players, 21 maps x 3 games per game type, same seeds, all Hard AI, 32 turns (Board Game) / 40 (RPG). Both sides have Siege Timer = Wards and Authority +2; `sb_reach` adds 1 Reach per Ward, Grand Architect +1, the smaller Holding bonuses and Moot Hill Influence +1; Reach +1.

- Beyond chance: Board Game wars declared 3.27 -> 2.84 (-0.43 ± 0.35); RPG Settlements a player on turn 9 1.83 -> 2.06 (+0.24 ± 0.08) and turn 13 2.17 -> 2.39 (+0.22 ± 0.09), level again by turn 17.
- Within chance: capitals 1.13 -> 1.02 and 0.86 -> 0.71, Battles 11.1 -> 10.7 and 23.4 -> 23.1, Monuments, best and last Renown, Settlements later on.
- Moot Hill holders at the end 74 -> 42 of 252. The AI prices a point of Reach at a flat 250 gold, set for 2 Reach per Ward, so it probably undervalues it now.

The map, 8 matched games each on the Default map (Board Game / RPG):

| Turn 20 | Live | 1 per Ward |
|---|---|---|
| Contested | 34 / 20% | 18 / 21% |
| Land in someone's Reach | 94 / 84% | 84 / 92% |
| Territories in a player's Reach | 130 / 100 | 99 / 111 |
| Rivals bordered | 2.2 / 1.8 | 1.8 / 2.2 |
| Range to a player's own nearest Settlement | 4.5 / 5.2 | 4.4 / 5.0 |
| Players with room for a Village but no legal site | 1 of 21 / 8 of 18 | 3 of 18 / 2 of 17 |

- RPG, turn 8: players with room but no site 14 of 18 -> 3 of 12, because the capital goes from Reach 4 to 5.
- It does not add sprawl: Settlements sit as close together as before. The minimum Range of 4 and the AI's liking for sites near its capital set that.
- Recommended to the designer: turn it on in both games; if Board Game borders get too quiet, add Reach +1 to more Holdings.

### Dec 25: 1 Reach per Ward is live in both games (designer: yes)
`RENOWN_REACH_WARDS` now defaults to 1; `=0` brings back Reach 2 / 4 / 6 / 8. Boards, the Video game page and the wiki rebuilt; checks pass. Rulebook.docx follows at the next full build.

### Dec 25: does anyone go for Lord of the Realm (Imperium)?
378 games (`sb_wonly`, `sb_fin`, `sb_reach`, both games, Hard AI, 4 players).
- Scored in 61: 38 of 189 Board Game, 23 of 189 RPG, turns 21-40.
- Scored by a player who had taken a capital 35 times (32 of them won), by a Vassal 19 times (none won: a Vassal can't), by an Alliance member with no capital 7 times (5 won). Never by a player with neither.
- The AI doesn't aim for it: `AI_HARD_AGENDA` lists it for Prowess, but no scoring reads that entry.
- 12 games on the live boards to turn 28: the best share by a player with no Alliance or Vassal was 41% (over 50% is needed).
- Open: the rule gives the Renown to the side's member with the most land, so a Vassal can take it from its Suzerain, and it is once per game.

### Dec 25: who needs help scoring (252 games: `sb_fin` + `sb_reach`, 126 a game type, Hard AI, 4 players)
Every seat ends with two Sovereign Domains on average. Win rate against an average seat, own Renown:
| | Board Game | RPG |
|---|---|---|
| Sovereign Industry | 0.90 (±0.21), 5.31 | 0.86 (±0.21), 4.41 |
| Sovereign Prowess | 1.34 (±0.20), 5.44 | 1.07 (±0.20), 4.65 |
| Sovereign Cunning | 0.74 (±0.26), 4.71 | 0.96 (±0.27), 4.24 |
| Sovereign Piety | 0.92 (±0.19), 5.27 | 1.08 (±0.19), 4.72 |
| Took a capital | 2.37, 7.23 | 2.34, 6.40 |
| Sovereign Prowess, no capital taken | 0.71, 4.38 | 0.57, 4.00 |
Everyone: Renown 5.23 / 4.55. Lord of the Realm is 0.06 / 0.03 of it.
- Changing Lord of the Realm to "over Max Settlements" would mostly pay players who took land already, who win most. Suggestion withdrawn; the designer doubts it needs changing. Rule left as it is.
- Agent of Chaos scored in 22 of 126 / 11 of 126 games. Political Mastermind goes to Sovereign Piety and Industry seats (22-27%) more than Sovereign Cunning (15-17%).

### Dec 25: Agent of Chaos and Political Mastermind (same 252 games)
- Agent of Chaos: the AI only gives it a small extra score, at Sovereign Cunning and only for a culture with Cunning among its Domains. 92 of 168 Board Game Sovereign Cunning seats got 3 or more Cunning Edicts Endorsed, but the Renown was scored 22 times: they keep targeting the same rival. RPG: 82 of 156 had no Cunning Edict Endorsed at all.
- Political Mastermind, share of Sovereign Cunning seats that would score it (Board Game / RPG): today's 10 tokens 17 / 15%; most Influence generated on the last turn 13 / 28%; most Influence left after voting on the last turn 7 / 6%; most generated over the game 18 / 29%.
- Last-turn Influence in the Board Game: Sovereign Piety 12.3, Prowess 11.5, Industry 9.8, Cunning 8.6. RPG: 9.6, 7.7, 6.7, 7.5.
- "Generated most on the last turn" goes to the game's winner 60 / 65% of the time (today's rule 41 / 46%).
- Nothing changed yet. Suggested: have AIs spread their Cunning Edicts first, then judge the rules.

### Dec 25: the designer wants Cunning to generate the most Influence de facto
Last-turn Influence by Sovereign Domain (`sb_fin` + `sb_reach`, 126 games a type), Cunning / Piety / Prowess / Industry:
| | Board Game | RPG |
|---|---|---|
| As played | 8.4 / 12.2 / 11.1 / 9.4 | 7.5 / 9.6 / 7.6 / 6.7 |
| A: Established Cunning no longer loses Influence from Public Order | 9.7 / 12.2 / 11.4 / 10.1 | 9.5 / 9.6 / 8.5 / 7.7 |
| A + Sovereign Cunning Influence +2 -> +4 | 11.7 / 12.6 / 11.8 / 10.5 | 11.5 / 9.9 / 8.8 / 8.2 |
| A + that + Sovereign Piety's Influence +2 cut | 11.1 / 10.6 / 10.9 / 9.6 | 10.8 / 8.0 / 7.8 / 7.3 |
Worked out from finished games, not replayed.
- Why Cunning is behind: low Public Order takes 1.6 / 2.1 Influence from Sovereign Cunning seats and none from Sovereign Piety (its Public Order can't go below 0); Board Game Chandlery pays Piety seats 2.4 and Cunning seats 0.7; both Sovereigns give Influence +2.
- Cunning's own line (Dark Scriptorium +2, Cipher Chamber +2, Whispering Undercroft +3) is built by about 2% of Sovereign Cunning seats. Board Game seats with two or more of them (11, over three runs of the same seeds) averaged 21 Influence and won none.
- Proposed as an off-by-default trial; not built, waiting for the designer.

### Dec 25: Cunning Influence trial built (`RENOWN_CUNNING_INFLUENCE=1`, off by default)
Designer's calls: Sovereign Piety gives no Influence ("since devout pays now"), Established Cunning is Immune Indecisive, Chandlery trades its Influence +2 for "Tally Phase: Authority -1 on one Cunning Envoy" (first built as Intrigue Phase -2). Cunning Max Influence +1 stays on Chandlery.
Claude's calls, flagged: Influence +2 at Established and +3 at Sovereign Cunning (were +1 / +2), none at Rising because every seat ends with Rising Cunning; Sovereign Piety's cut applies to both games although Devout pays no Influence in the RPG.
- New rules step in the Tally Phase, after the Tally votes and before Endorse effects, printed only while a Holding has it.
- AI: takes a rival's Cunning Envoy from Passed to Failed, else from Endorsed to Passed, else passes. It doesn't value Influence when it picks which Standing to raise.
- Checks: rules 0 mismatches on and off, parity 0 differences, off plays the same games as before.
- Runs: `sb_cun` (both games, Chandlery at -2 in Intrigue), then `sb_cunT` (Board Game, Tally -1); the RPG has a different Chandlery, so it needs no second run.

### Dec 25, parked idea (designer, a thought experiment): Siege Timer on Industry's Standings
"Worst case I can give Sovereign Industry Siege Timer +2 or give both established @ sovereign Siege Timer +1 & Reach +1." Not built, not to be tested. Grand Architect already has Reach +1.
From `sb_fin` + `sb_reach` (126 games a type, Board Game / RPG): Sovereign Industry seats lose their capital 26 / 21% of the time, the same as Sovereign Piety (26 / 20%); Cunning 37 / 29%, Prowess 15 / 10%. Seats that lost no Settlement and have no Sovereign Prowess win: Industry x1.16 / x1.47, Piety x1.05 / x1.58, Cunning x0.73 / x1.50. Capitals fall on turn 20 / 25 (median).
Standings that pay off most (189 games a type, holders at turn 17 / 21): Sovereign Prowess x1.38 / x1.15; Sovereign Cunning x0.40 / x0.90; Sovereign Industry x0.87 / x0.81.

### Dec 25: Chandlery in the Cunning trial is now worded like Execution Dock (designer: yes)
Trial only (`RENOWN_CUNNING_INFLUENCE=1`, still off by default), Board Game: "Your first Oppose on a Cunning Envoy each Envoy Phase: increase by 1; Cunning Max Influence +1". Why: a Tally Phase Authority -1 isn't a vote, so Clandestine Councilor couldn't stop it; an Oppose costs Influence and can be stopped. The Tally Step version and its code, rules step and flag are gone. The first Oppose on a Cunning Envoy is counted apart from Execution Dock's first Oppose; both can land on the same one.
Results of the two earlier versions, 63 Board Game games each, same seeds (live rules / -2 in Intrigue / -1 in Tally): Sovereign Cunning Influence at the end 8.1 / 10.2 / 10.5 (Piety 12.1 / 8.6 / 8.9, Prowess 11.2 / 9.5 / 9.7, Industry 9.7 / 8.6 / 8.7); win x0.76 / 0.74 / 0.80 (±0.38); Cunning Edicts Failed or Condemned 18 / 37 / 25%; Agent of Chaos in 19 / 8 / 11% of games. RPG (63): Cunning Influence 7.5 -> 11.1, win x0.97 -> 1.28 (±0.38); Piety 9.7 -> 7.8.
AI fix (both games, all levels): Clandestine Councilor made an Envoy's own sender Abstain on it 27-38% of the time, which does nothing. It now picks the biggest expected Support on a rival's Envoy. Older sims undersell Cunning a little.
Replays `sb_base2_bg_h` (trial off) and `sb_dock_bg_h` (on) run with the fix in both, same 63 games.

### Dec 25: full batch with the designer's settings (queued)
Designer: "Set AI to trained for both. Citadel in every settlement on for both. Sally before timer hits 0 then fight garrison. Send the chandlery changes." Read as settings for the next batch, both games; the live defaults are unchanged.
`sb_full_tr_{bg,rpg}` = Trained AI (r3 weights, no style, `variants_trained_r3.json`), RENOWN_CITADEL_ALL=1, RENOWN_SIEGE_BOTH=1, RENOWN_CUNNING_INFLUENCE=1 (the whole Cunning trial, Chandlery included), AI_RECLAIM on; 63 games a type, seeds 9300 / 9400.
`sb_base2_tr_{bg,rpg}` = the same games on today's rules with the Trained AI: earlier batches on these rules were Hard, so they can't be compared with it.
Checked: a Citadel gives +4 to every Settlement of its owner (today: only its own); Board Game wire test 130 of 131 before its Chandlery check read the card, then passes; RPG 58 of 58; one Trained game each without warnings.

### Dec 25, LIVE in both games' data (designer: "sovereign piety can have influence +1", "make all these changes live")
Not published: dev boards, video game page and local wiki only. Old values come back with the switch set to 0.
- `CUNNING_INFLUENCE` on: Established Cunning Influence +2 and Immune Indecisive, Sovereign Cunning Influence +3 (so +5 in all, was +3), Sovereign Piety Influence +1 (was +2, 0 in the trial), Board Game Chandlery "Your first Oppose on a Cunning Envoy each Envoy Phase: increase by 1; Cunning Max Influence +1".
- `CITADEL_ALL` on: a Citadel's Siege Timer +4 counts in every Settlement of its owner.
- `SIEGE_BOTH` on: an Army inside must Sally Forth before the Siege Timer reaches 0, then the Garrison Battles; the rules text for it was already behind the switch.
- `AI_TRAINED` = the r3 weights, new in both data files: a "Trained AI" seat used to play as Hard on the live boards, because the weights were never in the data. The seat picker still decides; no seat's level changes by itself.
- Not live: `AI_RECLAIM` (on in sims only).
Checks: rules 0 mismatches, wire 131 / 58, war 36 / 35, parity 0 differences, both boards and wikis opened.

### Dec 25: Cunning replays, Board Game, 63 games each, Hard AI, same seeds (`sb_base2` off / `sb_dock` on, Sovereign Piety 0, Councilor fix in both)
| | Influence, last turn | Win rate x average |
|---|---|---|
| Sovereign Cunning | 8.4 -> 10.5 | 0.66 -> 0.96 (+0.30, 95% -0.04 to +0.64) |
| Sovereign Piety | 12.3 -> 8.7 | 0.89 -> 0.90 |
| Sovereign Prowess | 11.6 -> 9.8 | 1.43 -> 1.31 |
| Sovereign Industry | 9.9 -> 8.6 | 0.89 -> 0.81 |
Cunning Edicts Failed or Condemned 21% -> 17% (25% with the Tally Step Chandlery, 37% with -2 in Intrigue). With Piety at +1 instead of 0, about 10.9 / 9.7 / 10.3 / 9.1 (arithmetic on these games, not replayed): Cunning still first, by less. The Councilor fix alone moved nothing clearly.

### Dec 25, idea (designer): Citadel Siege Timer +4 -> +2, Sovereign Industry gains Siege Timer +2
"If I like where the timers are at with citadel I can drop it by 2 & then give industry +2 specifically"; "citadel kinda isnt for industry in the way that all the monuments require a non industry domain". Not built: waits for `sb_full_tr_*`. True in both games: Citadel leads only to Black Hold (Sovereign Cunning), Sacristy Redoubt (Sovereign Piety) and Imperial Palace (Sovereign Prowess), each + Rising Industry. The only other Siege Timer +X is Office of Works (+2, Sovereign Industry).
Who has a Citadel (252 games in all, Hard, Citadel in its own Settlement only; Board Game / RPG): 40 / 28% of seats, 48 / 27% of Sovereign Industry seats; 59 / 50% of owners end Sovereign Industry. Owners lost their capital 21 against 27% / 8 against 23%, win x0.95 against 1.03 / x1.33 against 0.87. First held turn 10.5 / 13, Sovereign Industry reached turn 16 / 16.

### Dec 25, LIVE in both games' data (designer): Citadel +2, Siege Timers and Reach for Industry
"Drop citadel to +2. Make established industry +1. Make sovereign industry reach +1 & siege timer +1" and "Established still has reach +1".
- Citadel Siege Timer +4 -> +2, still in every Settlement of its owner. Established Industry: Reach +1 (as before) and Siege Timer +1. Sovereign Industry: Reach +1 and Siege Timer +1. In all: Reach +2, Siege Timer +2.
- The board counted "Siege Timer +X" from Holdings, Infrastructure, Wonders and factions, never from a Standing: fixed (`siege_def_plus` now reads Standings, `siegeTextMods` adds them).
- Bonus Reach pays no tax: a Settlement's tax goes by its size.
- The AI doesn't weigh Siege Timer or Reach when it picks a Standing.
- The batch `sb_full_tr_*` (Citadel +4) was stopped at about 30 of 126 games: don't use it as a full run. Restarted as `sb_ind_tr_{bg,rpg}` on these rules, Trained AI; the old-rules games `sb_base2_tr_*` follow.
Checks: Timers and Reach right at Industry 5 / 6 / 10 with and without a Citadel, rules 0 mismatches, wire 131 (Board Game), war 36 / 35, parity 0 differences.

### Dec 25, idea (designer): a Trade rule that uses Reach
"In order to Trade you must either: A) be within reach of the player, or B) be within reach of a trade partner of that player & trading with the trade partner. Too complicated? Useless? Flavourful, yes." Not built.
Measured on the live rules, 3 games a type, 18 pairs, after turn 12 (Board Game / RPG): Reach overlaps 27 / 33% of pairs, they border (overlap or adjacent) 33 / 38%, and nearly all the rest (66 / 61%) are linked through one other player. After turn 8 borders are 22 / 27%. Small sample. Joining an Alliance needs a Trade Agreement with every member, so this would gate Alliances by the map too.

### Dec 25, TRIAL built (designer): Trade needs a route (`TRADE_BORDER`, Board Game only, env RENOWN_TRADE_BORDER=1, off by default)
"I like this. Do a full run with all these settings incorporated for just board game." and "It makes sense too how a war could cut off a trade route & make trading with another player impossible."
- Rule: you can trade with a player only while you border them or share a Trade Partner with them. Without a route you can't sign, and an Agreement already signed stays but pays nothing (my reading of the war message; my first version only checked at signing).
- Every route starts at a real border: three signed players with no border among them don't trade. The printed wording doesn't spell that out.
- "Trade Partner" effects (Craft for partners, Faith, loans, Corsair Haven) also need the route. Alliances need the signed Agreement only, so a cut route doesn't undo one.
- War ends the Agreement between the two at war, as before; that is what cuts third players off.
- AI: offers and takes only what it can sign, and courts the best connected partner first. It doesn't expand towards a border for trade, and doesn't declare war to cut a rival's route.
- Checks: 19 rule tests on and off, wire 131, war 36, parity 0 differences, rules 0 mismatches; switched off, the page plays the identical game.
- Runs: `sb_trade_tr_bg` (with the rule) against `sb_ind_tr_bg` (without), same 63 games, Trained AI. The RPG half of `sb_ind_tr` was stopped at the designer's "just board game".
- "Do more games afterwards pending the report": `sb_trade2_tr_bg` and `sb_ind2_tr_bg` (seed 9500, 63 games each) are queued behind `sb_trade_tr_bg`.

### Dec 25, idea (designer): a Renown for the first player to build 4 Cities, to help Industry
Not built; asked. Rescored on `sb_ind_tr_bg` (63 games, no AI aiming for it): scored in 42 games (median turn 28), winners change in 10. Sovereign Industry 0.81 -> 0.88, Prowess 1.26 -> 1.26, Cunning 1.01 -> 0.97, Piety 0.90 -> 0.87. First to 3 Cities: Industry 0.83, Cunning 1.06. The Board Game has no City cap; Max Settlements is the limit (3 in Eminence, 4 in Zenith, +1 with Established Industry). Captured Cities hardly matter (Prowess 28 -> 26 games).
- "Maybe it should only apply to settlements you settled?" Rescored on the same 63 games (scored in / Industry wins from 0.81): 3 Cities you Settled, capital not counted: 38 games, 0.86 (the same as 4 with the capital); 4 Cities you Settled, capital not counted: 23 games, 0.83, every time by a seat with Established Industry (it takes 5 Settlements). Leaving out every captured or converted Settlement moves Prowess from 28 to 23 (the 26 above only left out ones that were Cities when captured).

### Dec 25, old rules against today's live rules: `sb_base2_tr_bg` -> `sb_ind_tr_bg` (Board Game, 63 matched games, Trained AI)
Settlements captured or sacked 4.02 -> 3.11 a game (95% -1.57 to -0.24): the only clear change. Capitals 1.13 -> 0.95, wars 3.06 -> 3.25, sieges 6.59 -> 5.89 (all within noise). Wins at Sovereign: Prowess 1.18 -> 1.26, Cunning 1.23 -> 1.01, Piety 0.81 -> 0.90, Industry 0.86 -> 0.81 (all within noise). Influence at the end: Cunning 11.9 -> 13.7, Piety 12.6 -> 9.9, Prowess 11.0 -> 10.1, Industry 8.9 -> 8.8. Capitals with a Citadel taken 58% (31 sieges) -> 20% (20).

### Dec 25, results: the Trade rule, `sb_ind_tr_bg` -> `sb_trade_tr_bg` (Board Game, 63 matched games, Trained AI)
- Agreements signed a game at turn 8 / 16 / 32: 1.52 / 2.90 / 1.90 -> 0.27 / 0.81 / 1.61. First one: turn 5 -> 9. Trade gold a seat a game 56,700 -> 29,100 (16.2% -> 9.3% of trade + tax + Holding + Season gold). Seats in an Alliance at turn 16: 6% -> 2%; at the end 11% -> 12%.
- War cutting a route hardly shows: Springs with an Agreement and Craft that paid nothing 23 of 1355 -> 18 of 708. Few chains form; most Agreements are between neighbours.
- Wins at Sovereign: Industry 0.81 -> 0.92, Prowess 1.26 -> 1.16, Cunning 1.01 -> 1.03, Piety 0.90 -> 0.89, all within noise. Industry keeps the most Trade gold (34,500; Prowess 23,800).
- Settlements captured or sacked 3.11 -> 2.03 a game (95% -1.68 to -0.48), capitals 0.95 -> 0.60, Renown scored 27.8 -> 26.3. Treasury about 25% lower, Retinues about 9% fewer at turns 17-24: likely the cause, not proven. The report's stricter test calls every difference possible chance; `sb_trade2` / `sb_ind2` decide.
- Capitals taken: 52% without a Citadel (66 sieges), 17% with (23).

### Dec 25, TRIAL built (designer: "Yes"): City Founder (placeholder name), Board Game only, env RENOWN_CITY_RENOWN=1, off by default
"Control 3 Cities you Settled. Your capital doesn't count. Only the first player to complete it scores it." A Settlement remembers who Settled it (`stl`), so one that is captured counts for nobody else and counts again if its founder takes it back. Two players in the same turn: nobody scores, as with every first-only Renown. Losing a City later doesn't lose the Renown.
AI (`59zzzzzzzzzzzzzzzzzzzz_ai_cities.js`): while it can still get there in time, lifts Settle and Expand, more the fewer actions are left, a bit less for cultures whose Domains aren't Industry; gives up when a rival is nearly there.
Checks: 20 rule tests, wire 131, war 36, parity 0 differences, rules 0 mismatches; off, the page plays the identical game.
Big run queued: `big_dec25_bg`, the normal 420 (2-6 players, 21 maps, 4 games each, seed 8101 as `dec24_eve`), Trained AI, every live change + Trade rule + City Founder.

### Dec 25, the Trade rule over 126 matched games (`sb_ind` + `sb_ind2` -> `sb_trade` + `sb_trade2`)
- Holds up: sieges 6.03 -> 4.79 a game (95% -1.91 to -0.56), Settlements captured or sacked 3.23 -> 2.35 (-1.37 to -0.39), capitals 0.96 -> 0.74 (-0.40 to -0.04), Renown scored 27.7 -> 26.1 (-2.33 to -0.84). Agreements at turn 16 about 3.0 -> 0.8 a game, Trade's share of income about 17% -> 9%.
- Wins at Sovereign move closer together: Prowess 1.31 -> 1.17, Cunning 0.91 -> 1.03, Industry 0.91 -> 0.97, Piety 0.83 -> 0.86; no single change is clear of noise (Prowess -0.30 to +0.02).
- Citadel, all four runs pooled: capitals taken 31% with one (86 sieges), 63% without (305). The 17% and 20% from the first two runs were low.

### Dec 25, designer's questions on the economy (252 Board Game games: `sb_ind`, `sb_ind2`, `sb_trade`, `sb_trade2`)
- "~other" in the report was Customs House's own gold: the recorder booked "In Spring: Gold +500 per Craft" in Summer and left the Spring payment as ~other, shown as a total instead of per player. Fixed in the report (`report_pack.own_gold`). STILL TO DO when no run is going: the same in `sim_core.js` goldBySource (read the Season in the clause).
- Also fixed in the report: Board Game runs were read with the RPG's Monument list (Condotta House, Pardoner's Hall, Prince-Bishopric and Vehmic Court missing from the Monument tables); the Spring paid after the last Winter is left out of the gold tables (the simulator pays one Season past the rules' end; it goes into the final Treasury, so it can touch a tiebreak). Every income table has a "per player who had it" column.
- Customs House: 38,300 gold a Spring, 94,000 a game over 2.4 Springs, 13% of its owner's gold. Merchant King scored by 73% of owners, 41% of others. Wins against players with as many Monuments: -0.16 (95% -0.41 to +0.08). At +300 per Craft: 56,000 a game.
- Papal Palace: 29,500 a game (10,000 a Spring, 4,300 a Tithe), 6% of its owner's gold; Inquisitorial Palace 82,000. The free Piety Edicts save a Doubt only when the Edict isn't Endorsed (an Endorsed one recoups it): about 0.34 Doubt a turn. Wins at equal Monuments +0.10 (-0.07 to +0.28).
- Pillage: the largest Extort, 57,700 a game in 7.6 payments; 40,500 for a player who Pillages (8% of their gold), 38,000 from a player who is Pillaged (10%). It takes a Settlement's whole Summer Holding income every Season, so up to 4 times a Year; 56 of 614 Pillages ran 8+ Seasons. Limited to 2 payments per Settlement a Year: 43,700 a game; 1: 26,500. Sovereign Prowess players who Pillage win 1.53 to 1.82, those at war who don't 0.71, but winners at war also Pillage more.

### Dec 25, TRIAL built (designer): Customs House, Inquisitorial Palace and Pillage, Board Game only, env RENOWN_GOLD_CUTS=1 and RENOWN_PILLAGE_SUMMER=1, off by default
- Customs House: Gold +500 -> +200 per Craft. Inquisitorial Palace: "Whenever an action or effect of yours makes other players gain Doubt, Gold +400 per player" (was +400 each time any rival gained any Doubt). The designer said +100 and "it shouldn't be 3x Manor House"; +100 pays 5,000 a game, so +400 is my number.
- Pillage: Extorts that Settlement's Holding income in Summer only, and the Force pays no Supply while it Pillages. My readings: every Summer while it stays, Strained only then, one Settlement. (Free Supply had been taken out of Pillage on Dec 19.)
- FAULT fixed in the board code, both games: one action's Doubt landed in parts (the action, Unforgotten Shrine's +1, Charnel House's +1), so Inquisitorial Palace's "increased by 1" was added to each part and each part paid its gold. Spread Truth with all three: Doubt 6 and 3,600 gold; now one hit per player, Doubt 4 and 1,200. Runs before this have the fault. Live pages not rebuilt yet.
- Old games replayed with the new numbers (252 games, play unchanged), gold a game for a player who had it: Manor House 26,400; Customs House 85,600 -> 34,300; Inquisitorial Palace 83,400 -> 20,000 (50 payments: 22 from actions, 23 from Standings and other effects, 5 from Holdings and the rest; middle owner 17,200, top tenth 42,400); Papal Palace 29,500; Pillage 38,500 -> 11,000 for a player who does it (Extort + Supply saved), 35,800 -> 6,600 from a player it hits.
- Papal Palace owners (238; 85 won): winners vs losers had Monuments 7.5 vs 4.7, Vassal at the end 0% vs 33%, Settlements lost 0.1 vs 0.8, Treasury 98,600 vs 50,200. Doubt a turn only 0.3-0.4, Faith 8-9: they have more Piety than they need, and "no cost for Piety Edicts" saves about 0.34 Doubt a turn.
- Checks: piltest 13 + 13, wire 129 / 132 / 59, war 36, city 20, trade 19, parity 41,149 with 0 differences, rules 0 mismatches. Queued: `big_pil_bg`, the same 420 games as `big_dec25_bg`.

### Dec 25, the big run `big_dec25_bg`: 420 Board Game games, 2-6 players, Trained AI, every live change + Trade rule + 3 Cities Renown
(`dec24_eve` has the same seeds but the Hard AI and older rules, so it isn't a like-for-like base.)
- Wins at Sovereign (1 = fair share, 95% range): Prowess 1.21 (1.14 to 1.28), Industry 1.02 (0.92 to 1.11), Cunning 0.90 (0.76 to 1.02), Piety 0.85 (0.78 to 0.92). By players 2/3/4/5/6: Industry 0.90/0.82/0.95/1.17/1.09, Prowess 1.30/1.37/1.32/1.04/1.17, Cunning 1.03/1.05/0.88/0.81/0.85, Piety 0.79/0.76/0.81/0.94/0.86. Cunning makes the most Influence (7.3 a turn; Prowess 5.9, Piety 5.8, Industry 4.8).
- 3 Cities Renown: scored in 58% of games (42% at 2 players, 67-68% at 4-6). 66% of its holders are Sovereign Industry (46% of all players are), but so are 56% Sovereign Prowess. Rescored without it (rebuilt winners match all 361 turn-limit games): no game changes to a different winner, 43 of 420 have a tie made or broken. Industry +0.02 wins from it (-0.01 to +0.05). It leans Industry without helping it win. Rescoring can't show what the AI would have done instead of chasing it.
- Trade rule by players: share of income 5.6 / 6.3 / 8.0 / 10.4 / 10.3%; Agreements a player at turn 16 0.4-0.5 at every count; in an Alliance at the end 0 / 0 / 6 / 8 / 8%.
- War by players: sieges a game 2.2 / 4.2 / 5.5 / 6.3 / 7.6, Settlements taken 1.1 / 2.1 / 2.8 / 3.2 / 3.8, capitals 0.44 / 0.75 / 0.86 / 1.08 / 1.44. Ended by conquest (Last Alliance Standing): 44 / 24 / 2 / 0 / 0%.
- Gold a game for a player who had it, 2 to 6 players: Manor House 26k/20k/23k/29k/30k (all 26,200); Customs House 67k/68k/58k/76k/84k (71,400, at +200 per Craft 28,500); Inquisitorial Palace 28k/49k/80k/123k/153k (92,400; replayed under the new rule 11k/15k/20k/28k/29k, all 21,600); Papal Palace 19k/17k/26k/27k/35k (25,700); Pillage 38,400.

### Dec 25, TRIAL built (designer): Papal Palace, Board Game only, env RENOWN_PAPAL_WALLS=1, off by default
"In Spring: you may perform Tithe on each other player with lower Piety; While your Public Order is 4 or higher, Lay Siege actions targeting you have Siege Timer +2" (replaces "You no longer pay cost for Piety Envoys"; the wording is the Heritage The Iron Faith's, which gives +3 at 4). Public Order is read when the siege is laid.
- From `big_dec25_bg` (365 owners): 60% also hold Inquisitorial Palace (Public Order can't exceed 2), so they never get it. The others stand at 4+ on 81% of their turns. 55 of the 217 sieges laid on an owner would have got the +2.
- AI values it as other Siege Timer Holdings do, at nothing while one of its own Holdings caps its Public Order below 4.
- Checks: 6 rule tests on and off, wire 129 / 59, parity 41,149 with 0 differences, rules 0 mismatches. Page `sb_papal_bg.html`. Not played yet: goes in the next batch.
- Seen, not changed: The Iron Faith's summary says "+2 while Public Order 3+", its rule says 4 or higher and +3 (Heritages are off).

### Dec 25, Papal Palace trial changed (designer: "Do siege +4 if piety is higher"), still RENOWN_PAPAL_WALLS=1, off by default
"Lay Siege actions targeting you by players with lower Piety have Siege Timer +4" in place of +2 at Public Order 4+ (my reading: it replaces it, and compares the owner's Piety with the besieger's, as its Tithe does). Equal Piety gets nothing.
- From `big_dec25_bg`: 140 of the 217 sieges laid on an owner came from a player with lower Piety (76 equal, 1 higher). Those timers started at 2.6 on average, so +4 makes them about 6.6; 42 ended in a Capture and 28 in a Sack. It works beside Inquisitorial Palace (60% of owners hold both).
- Checks: 9 rule tests on and off, a real Lay Siege by each kind of besieger, wire 129 / 59, parity 41,385 with 0 differences, rules 0 mismatches in both games. Not played yet: next batch.

### Dec 25, results: Customs House, Inquisitorial Palace and Pillage trial, `big_dec25_bg` -> `big_pil_bg` (the same 420 Board Game games, 2-6 players, Trained AI; the new run also has the one-hit Doubt fix)
- Gold a game for a player who had it: Inquisitorial Palace 92,400 -> 22,300 (2 to 6 players: 10.7k/14.9k/20.2k/29.7k/31.8k), Customs House 71,400 -> 26,600, Papal Palace 25,700 -> 22,500 and Pardoner's Hall 18,400 -> 12,600 (Tithes take 10% of smaller Treasuries; Pardoner's Hall also loses the double-counted Doubt); Manor House 26,200 -> 26,800. The replay had said 21,600 and 28,500.
- Wins at Sovereign: Industry 1.02 -> 1.05, Prowess 1.21 -> 1.18, Cunning 0.90 -> 0.99 (change -0.02 to +0.21), Piety 0.85 -> 0.81: none clear of noise. Owners' wins: Inquisitorial Palace 1.33 -> 1.18 (-0.31 to +0.03), Customs House 1.69 -> 1.57, Papal Palace 1.27 -> 1.19, Manor House 1.33 -> 1.43.
- Treasury at the end 53,700 -> 43,300 a player (clear), Monuments 4.61 -> 4.63, Renown the same. Sieges 5.15 -> 5.45 a game (+0.05 to +0.60), Settlements taken 2.60 -> 2.75 (noise), wars and battles the same.
- Pillage fell too far to judge: 52,100 -> 7,700 gold a game, players paid by one 34% -> 15%, 38,400 -> 12,600 each. Actions a game 11.3 -> 7.7, payments 7.4 -> 1.0. 68% of Pillages never pay (34% before): the AI starts them in every Season (26% in Spring) and moves the Force off before Summer; of Spring starts about 45% pay. Army Supply paid 156,600 -> 147,500 a player. The AI's `AI_PILLAGE.keep` 0.65 is too hopeful (about 0.45 stay a Season), so fix its timing before changing the rule.

### Dec 25, AI: a running Pillage is held until it pays (`59zzzzzzzzzzzzzzzzzzzzz_ai_pillage.js`; only with RENOWN_PILLAGE_SUMMER)
While the next Season step pays (Summer's Extort, Winter's Supply not owed) a Pillaging Force is left out of the AI's movable Forces, unless one of its own Settlements is besieged. The worth of starting one follows from that: Spring 0.49, Fall 0.37, Winter 0.25, Summer 0.19. Same eight games: Spring Pillages paid 2 of 5 -> 5 of 7. Board fix, both games: a Force laying Siege is no longer offered a Pillage from where it stands (it ended at once).
Checks: piltest 13, wire 129 / 59, war 36, papal 9, parity 41,385 with 0 differences. Running: `big_next_bg` (`sb_next_bg.html`), the same 420 games with this and Papal Palace's +4, to compare with `big_pil_bg`.

### Dec 25, designer: "examine what is causing a lack of renown for piety" (`big_pil_bg`, 993 Sovereign Piety players of 1,680)
- Renown 5.65 with Sovereign Piety, 6.58 without; wins 0.81 / 1.28. By source: Monuments -0.68, Paragon -0.15, Overlord -0.12, 3 Cities -0.09, Merchant King -0.03, Devout +0.21. Even by T20, then behind: Monuments 4.5 / 5.1 at T32. With each culture held equal the gap to Industry closes and Prowess stays 0.7 ahead, so part of it is which cultures play Piety.
- NOT crowding: alone in Sovereign Piety is worse still (wins 0.56, Renown 6.5 against 7.8 for the rest; Prowess alone 1.51). NOT path length (5 / 9 / 13 / 18 Builds for 1-4 Monuments, as the others). NOT lost Monument races (0.99 a player; Prowess 1.33). NOT Devout being first-come: open to all who hold it 5 turns (1.58 a game) Piety goes 0.81 -> 0.82.
- What it is: Piety actions don't turn into Renown. 16.7 a game against 4.1 for everyone else; among Sovereign Piety players in full games each Build goes with +0.167 Renown (±0.013), each Settlement taken +0.46, each Piety action +0.036 (±0.011). Devout is scored on turn 10 on average, by one player, who then performs 19 more Piety actions. Supreme Hierophant gives Influence +1, a Public Order floor and Sacred War: nothing that builds.
- Suggested (not built): Supreme Hierophant "Once per Year, when one of your Piety Edicts is Endorsed, you may also perform Build". Sovereign comes on turn 15-16, so about 4 Builds, about +0.67 Renown of the 0.93 gap.

### Dec 25, trial: Supreme Hierophant's extra Industry action (`RENOWN_PIETY_INDUSTRY=1`, Board Game, off by default)
Designer: "Replace the public order not going below zero with: Whenever a Piety Edict is Endorsed, you may perform an industry action. (Additional effect)".
- Text: "Whenever a Piety Envoy you send is Endorsed, you may also perform an Industry action." My readings: your own Edicts only; once per Edict, not per action; the action is Passed (never Endorsed again) and paid for as usual; Rites, Works and Standing actions aren't Edicts, so they don't give it; skipping the Piety action still leaves it; Sacred War and Influence +1 stay.
- Board: `envoy_fx` kind `endorseAct`; `endorseActs` in 10_table.js adds one more slot after the Edict's own, of that Domain. Nothing changes without the text.
- AI (`59zzzzzzzzzzzzzzzzzzzzzz_ai_endorsed.js`): a Piety Edict is worth its own score + the chance to be Endorsed x the best Industry action (x0.7 for each further one); Sovereign Piety is worth 2.5x what it was with the floor; a rival behind on Renown Opposes with 1 when the owner starts at Endorsed, as it already does against Industry.
- Before (`big_pil_bg`): 7.1 Piety Edicts issued after reaching Sovereign, 3.0 Endorsed (half the players 2 or fewer, a quarter none; 6.4 in 2-player games). Public Order stood at exactly 0, where the floor stops it, on 16% of those turns.
- Checks: hiertest 16 on / 12 off, wire 129 / 59, parity 41,385 with 0 differences, rules 0 mismatches; switched off it plays the identical game.
- Test games (5, Trained): the AI uses the extra action for Build, Expand, Settle and Expedite; skips were a seat with no gold for next Winter. Eternal Sepulchre's Endorsed Spread Truth is an action, not an Edict, so it doesn't give one.
- Parked, not built. Designer's other wording: "Whenever an industry edict you support is endorsed, you may perform an industry action." In `big_pil_bg` a Sovereign Piety player could have reached it 13 / 21 times with 1 / 2 Influence an Edict (6 players: 17 / 26), 8 / 11 times if once per Court Phase, against 3.0 Endorsed Piety Edicts. Concerns: 1-2 Influence for a whole action, Industry of Peace stops anyone Opposing it, 53% of the chances come from a player ahead on Renown. Designer: "let's just see where the piety edict one lands".

### Dec 25, parked trial: the designer's Papal Palace line (`RENOWN_PAPAL_LINE=1`, off by default; "If Papal Palace is still underperforming, this is the next step")
| Holding | Now | Draft |
|---|---|---|
| Priory | Faith +1; Gold +1500 | Faith +1; Upkeep -2000; First Oppose on your Piety Edict each Court Phase: reduce by 1 |
| Abbey | Gold +1000; Condemned Piety Edict Fails | Upkeep -2000; Condemned Piety Edict Fails; Faith +1 |
| Monastery | Faith +2; Influence +2; Reach +1 | Faith +1; Influence +2; Reach +2 |
| Papal Palace (with PAPAL_WALLS) | Tithe each other player with lower Piety; Siege Timer +4 against lower Piety | Tithe each other player; Siege Timer +4 against lower Piety |
- Tithe on everyone: in `big_pil_bg` an owner's Springs (3.5) brought 12,100 from lower Piety; the equal and higher players would have added 10,300 (+85%).
- Priory's Oppose line goes with Supreme Hierophant's trial: 57% of a Sovereign's Piety Edicts are Opposed, and one Oppose is enough to stop most of them being Endorsed.
- Yardstick, `big_pil_bg`, Sovereign Piety players at the same Monument count, owners / others: 4 Monuments 0.20 / 0.34 wins, 5: 0.83 / 1.09, 6+: 2.37 / 2.18.
- New: pattern `tithe_all`; the AI values the Tithe for every rival and the Oppose line. linetest 7.

### Dec 25, next run: designer's Holdings + the Standing together (`RENOWN_HOLDINGS_DEC25=1`, off by default)
Designer pasted an editor export: "Copy these changes in to the next run, also". It is the Papal Palace line above plus:
| Holding | Now | Next run |
|---|---|---|
| Jester's Court | First Oppose on an Edict of yours each Court Phase: reduce by 1 | First and Second Oppose on your Edict each Court Phase: reduce by 1 |
| Forgery Workshop | Extort 1,000 from each player who Opposes an Edict of yours | Extort 2,000 |
| Ordnance Yard | Siege Timer -2 | Siege Timer -1 |
- With Priory, a Piety Edict's first Oppose counts 2 less.
- Board bug found on the way: "First and Second Oppose" was read as the second Oppose only. Fixed in `envoy_fx`; no live text in either game used it.
- Checks: hdtest 8, linetest 7, hiertest 17, wire 129, parity 41,621 with 0 differences, rules 0 mismatches.
- Run: `big_hd_bg` (`sb_hd_bg.html`), the same 420 games, 11 workers (the designer asked for 2 cores), compared with `big_next_bg`. It changes the Standing and seven Holdings at once, so it can't say which of them did what.

### Dec 25, `big_next_bg` (timed Pillages, Papal Palace Siege Timer +4) against `big_pil_bg`, the same 420 games
- Papal Palace: Settlements lost per siege by a besieger with lower Piety 53% -> 35% (103 of 194 -> 61 of 175); the control, other Sovereign Piety players, 56% -> 57%. Owners' wins 1.19 -> 1.30 (change +0.10, 95% -0.05 to +0.26). At the same Monument count, among Sovereign Piety players, owners / others: 4 Monuments 0.47 / 0.22, 5: 1.14 / 1.08, 6+: 2.36 / 2.02. No longer behind.
- Pillage: payments a game 1.02 -> 1.66, never paid 68% -> 56%, 13,900 for a player paid.
- Sovereign Piety wins 0.81 -> 0.83 (within the margin).
- Designer's aim: the report's "Popular or strong?" chart, against everyone (Senate Hall, Inquisitorial Palace, Papal Palace, Sacred Preceptory at the bottom right, all Sovereign Piety; Ordnance Yard, Baggage Train at the top). That height follows how many Monuments the owners finish with (r 0.72 leaving out the two rare ones): 5.1-5.3 for the bottom right, 6.2-6.5 for the top. Against players with as many Monuments, both runs together: Condotta House (-0.74), Sacristy Redoubt (-0.55) and, less surely, Sacred Preceptory (-0.25) are the weak ones, Papal Palace +0.01, Inquisitorial Palace -0.02, Senate Hall -0.12, Ordnance Yard +0.05, Baggage Train +0.25.

### Dec 25, Shassolin: worst culture (0.41 of a fair share over big_dec25_bg / big_pil_bg / big_next_bg), mostly an AI problem
- Ever a Vassal 37% (others 16%), most of them on turns 12-17. Never a Vassal: 0.64 against 1.24, Monuments 4.10 against 4.96. Other cultures with Sovereign Cunning + Piety, never a Vassal: 1.21 (179 players).
- Raising its Prowess cap to Established alone does nothing: one more point, on turn 24. It sat at 1.4 Prowess until turn 20 because both its own Domains come first.
- **Cause found, all peaceful cultures:** `55_ai.js` only offers a first Muster to a seat with Bandits near, at war, under threat 0.6+ or with a Prowess culture. The Board Game has no Bandits, so a peaceful culture has no Force until it is attacked. On turn 12 in big_next_bg: no Force -> ever a Vassal 34-46%, one Force 9-20%, two or more 4-13%. Shassolin, Prezish, Ossensteins, Madekites, Trusteki, Lenavorites and Ithiss average under one Force and are the seven most conquered.
- So Board Game sims up to now probably overrate war and underrate the peaceful Domains. Don't balance Prowess against the rest on them alone.
- Not Piety crowding: 59% reach Sovereign Piety, 58% Sovereign Prowess; Renown per extra rival with the same Sovereign: Piety +0.14 ±0.16, Prowess -0.51 ±0.18, Cunning -0.93 ±0.36.
- New test settings, off by default (`AI_DOM_CAP` in the environment): `early:{Culture:{Domain:[to, reach, n]}}` (59zz_ai_domain_cap.js), `home:{Culture:1}` or `{"*":1}` = always wants one Force (59z_ai_order.js, 55_ai.js). Off = the identical game (code -1836785665 on both pages). `sim_runner.js --ids 3,8,20` plays only those games of a job list.
- Tests, on the 114 games of `big_hd_bg` with Shassolin (page `sb_hd2_bg.html`): `shas_pro_bg` = 6 Prowess after the first Sovereign; `shas_home_bg` = that + always a Force.

### Dec 25, `big_hd_bg` (new Supreme Hierophant + the designer's seven Holdings) against `big_next_bg`, the same 420 games
- **Sovereign Piety wins 0.83 -> 0.85 (change +0.02, 95% -0.07 to +0.11): no clear gain.** Piety Edicts after the Standing 7.1 -> 8.5, Endorsed 3.0 -> 4.7 (when Opposed 24% -> 42%), so Priory / Jester's Court do work.
- The extra Industry action **replaced** Edicts instead of adding to them: 5 a game, 2.0 skipped, 1.4 Build, 0.8 Expand, 0.6 Expedite; Builds in all 39.9 -> 40.0 because fewer Industry and Prowess Edicts were sent.
- Builds aren't what Piety lacks. Never conquered: Piety 42.1 Builds, 44.0 Holdings, 4.53 Monuments, wins 1.06; the rest 43.3, 44.1, 5.33, 1.53. About 3 more of its Holdings are on no finished Monument line, mostly last steps (Embassy, Execution Dock, Monastery).
- Monuments are one per game. Sovereign Piety unlocks 6 for 2.8 Sovereign players a game (2.2 each); Prowess 8 (3.8 each), Industry 7 (4.0), Cunning 6 (4.6). The designer's "too many go Piety" fits this. Against it: Piety players hold about as many lost lines as Prowess players (2.74 / 2.61), and Piety players' Monuments don't fall with more Piety rivals (+0.18 each).
- Sovereign Piety players 1001 -> 1158: the AI rates the new Standing higher and pulls in Ithiss, Trusteki, Kraghs.
- **Papal Palace income 22,500 -> 39,100** (Manor House 25,700); 6 players 64,700 (30,300). Wins 1.30 -> 1.33, against players with as many Monuments -0.11 ±0.22. Tithe on everyone is too much gold for no clear win gain.
- Ordnance Yard with Siege Timer -1: 1.23 -> 1.03 against everyone, -0.12 ±0.29 with as many Monuments: average. Jester's Court owners 1.17 -> 1.23, Senate Hall 1.11 -> 1.26 (both within the margin).
- Baggage Train (+0.31 -> -0.01), Sacristy Redoubt (-0.58 -> +0.17) and Condotta House (-0.44 -> +0.05) with as many Monuments moved back to average: their earlier gaps were probably mostly chance.

### Dec 25, Shassolin's AI, the same 114 games three ways (rules of `big_hd_bg`)
| | `big_hd_bg` | `shas_pro_bg`: Prowess to Established, taken early | `shas_home_bg`: that + always one Force |
|---|---|---|---|
| Wins | 0.35 | 0.36 | 0.60 (change +0.26, 95% -0.06 to +0.59) |
| Ever a Vassal | 37% | 35% | **16%** (-21 points, -30 to -11) |
| Settlements lost to Sieges | 0.82 | 0.65 | 0.55 |
| Monuments | 3.17 | 3.28 | 3.49 (others 4.62) |
| Builds | 32.3 | 32.5 | 34.1 (others 41.6) |
| Supply paid a game | 163,000 | 162,000 | 220,000 (others 145,000) |
- Earlier Prowess alone does nothing; the Force is what counts. Always a Force without the earlier Prowess wasn't played.
- Other players: wins 1.19 -> 1.11 (-0.16 to +0.02), Sieges started 1.35 -> 1.13. Ever a Vassal unchanged at 14%.
- Still weak when never conquered: 2.3 Settlements on turn 16 (others 2.9), 6.0 Builds from Industry Edicts (10.5), and about 40-50% more Supply per Force (it has few Supply reductions).
- Next, started: `big_home_bg` = all 420 games, same rules, `home:{"*":1}` + Shassolin's setting, against `big_hd_bg`.

### Dec 25, what Sovereign Piety Monuments lack (asked by the designer; ideas only, nothing built)
- Convert: started 0.71 a game, 58% succeed (0.41 a game); no Monument supports it, Ossuary Crypt blocks it. No payoff for rivals' low Public Order (45% of players reach -10; 29% stay there 4+ turns running) or for giving allies Faith.
- One Holding carries one descendant in its Ward and each non-Root Holding is one per player, so a second Monument off Execution Dock is one or the other, never both. Idea: Sovereign Piety + Rising Cunning Monument there.

### Dec 25, `big_home_bg` (every culture always keeps one Force) against `big_hd_bg`, the same 420 games and rules
| | `big_hd_bg` | `big_home_bg` |
|---|---|---|
| Ever a Vassal | 17% | **10%** (-7 points, 95% -9 to -5) |
| Settlements lost to Sieges | 0.60 | 0.46 (-0.21 to -0.10) |
| Supply paid a game | 144,000 | 169,700 |
| Monuments / Renown / Builds | 4.48 / 6.10 / 40.4 | 4.66 / 6.29 / 41.5 |
| Wins, Sovereign Prowess | 1.20 | **1.01** (-0.29 to -0.11) |
| Wins, Sovereign Industry | 1.09 | 1.16 (-0.05 to +0.20) |
| Wins, Sovereign Cunning | 0.89 | 1.04 (0.00 to +0.32) |
| Wins, Sovereign Piety | 0.85 | **0.87** (-0.05 to +0.10) |
- Much of Prowess's lead was undefended opponents. Piety stays lowest: never a Vassal, Piety 4.57 Monuments and 0.98 wins, the rest 5.36 and 1.40. Its Monument shortage is real.
- Ever a Vassal by Domain: Industry 21 -> 11%, Cunning 25 -> 12%, Piety 20 -> 11%, Prowess 8 -> 7%. Shassolin 37 -> 16%, wins 0.35 -> 0.49.
- `home:{"*":1}` + Shassolin's setting is the new baseline for sims.

### Dec 25, Concordant Archlavra (Board Game trial `RENOWN_ARCHLAVRA=1`, off by default)
- Designer's card: Sovereign Piety + Rising Cunning, onto Monastery, the Order of Lorenthal, on Shassolin's list. "Whenever another player's Public Order falls to -10, you may choose one: Extort 10000 from them and they gain Faith +5, or perform Convert targeting them; You don't gain Doubt from Converting a Settlement".
- My readings: once per fall, answered that turn; the Extort takes what the Treasury holds and gives no Faith if it takes nothing; the Convert is Passed and paid as usual (Doubt +1), only the Doubt +5 of a successful Convert is waived.
- Monastery carries one Holding, so a player builds it or Papal Palace, never both.
- Code: `poFell` / `fallOffers` / `fallTake` (70_rules.js), the prompt `fallHTML` (15_realm.js), the AI's choice `AI_FALL` (59zzzz_ai_convert.js), its value (59t), registry `fall_choice` / `no_convert_doubt`, sim events `fall_extort` / `fall_convert` / `fall_none`. Trial tree position is worked out in `gen_settlement_board.py`; run `gen_layout_roots.py` if it goes live.
- Off = the same games as before in both versions (game codes match).
- 21 test games (4 players, `arch_smoke`), 0 errors: owned in 16, built on turn 20.8 on average; 5.8 falls answered per owner (57% Extort, 19% Convert, 24% neither, mostly rivals with no gold); 6,700 gold an Extort, 22,000 an owner (Manor House 25,700); Converts 7 succeeded, 6 failed, 4 ended early. **Most repeat falls (47 of 74) come one turn after the last: the Faith +5 lifts a sinking rival to -5 and they're back at -10 next turn, so one rival can be Extorted turn after turn.** Win rates need the full run.
- Started: `big_arch_bg` = the 420 games of `big_home_bg` with only this Monument added (page `sb_arch2_bg.html`).

### Dec 25, Absolving Seminary (Board Game trial `RENOWN_SEMINARY=1`, off by default) and the swap (`RENOWN_PIETY_SWAP=1`)
- Designer's card: Sovereign Piety, onto Execution Dock. "All other players' actions that cause Doubt are decreased by 1; Whenever another player's action causes Doubt, you may perform Endorsed Send Missionaries". Designer's yes to: once per action (not per player hit), "you may", actions only.
- Readings: the -1 lands with Inquisitorial Palace's +1 (they cancel), covers every player, never a cost, and never its owner's own actions. An action whose Doubt is cut to 0 doesn't trigger. Doubt from Holdings, wars, Opposes and a finished Convert doesn't trigger, so Execution Dock's rebound can't loop. Answered that turn. Not an Edict: no extra Industry action from Supreme Hierophant.
- Expected use (big_home_bg, 338 late Piety players): 0.22 / 0.55 / 0.89 such actions a turn with 2 / 4 / 6 players.
- Lenavorites' list and the Order of Penance are Claude's picks (flagged to the designer).
- **Swap** (designer: "I wonder if lavra & seminary should swap spots"): Archlavra onto Execution Dock, Seminary onto Monastery. One Holding carries one descendant, so the host decides which pairs one player can own. Now: Archlavra + Inquisitorial Palace possible, Seminary + Papal Palace possible. Swapped: Archlavra + Papal Palace, Seminary + Inquisitorial Palace. Both layouts allow Archlavra + Seminary.
- **Wavering Devotion**: the rule limits "your Piety Envoys", but the board also blocked free Piety actions below 0 Public Order. It dropped 9 of 115 Archlavra Converts in the first 276 games of `big_arch_bg`. Fixed for the two trial Monuments only; Eternal Sepulchre's free Endorsed Spread Truth has the same block in the live game (left alone, flagged).
- Pages: `sb_sem_bg.html`, `sb_swap_bg.html`. All switches off = the same game code (553682814).
- Smoke (3 four-player games per layout): 0 errors; built in 2 of 3, turns 21 to 27; 0 to 3 free sends per owner. Low because rivals were already at -10 or immune to Doubt, not because the AI chose badly. Too few games to judge the card.
- **Decided (designer): swapped.** "swap their efficient parents too inq palace + seminary would not be a smart combo". Concordant Archlavra builds onto Execution Dock, Absolving Seminary onto Monastery. `RENOWN_PIETY_SWAP` is gone. `big_arch_bg` was played with Archlavra on Monastery.
- **Decided (designer: "Yes"), LIVE in both games' boards locally, not published:** Wavering Devotion limits Piety Envoys only. `waverBlocks` skips any action a Holding or Standing gives: Eternal Sepulchre's Endorsed Spread Truth, Pardoner's Hall's Tithe, the two trial Monuments. No rules text changed. This replaces the trial-only fix above.
- Checks after both: semtest 31, archtest 33, wavetest 5 (Board Game) and 4 (RPG); wire_test 129/0 and 59/0; check-rules 0 mismatches in both; parity 0 differences; switches off = the same games (553682814, 388523938).
- Local boards rebuilt with every trial off: `settlement_board.html`, `settlement_board_boardgame.html`, `a_boardgame_d10/5 Video game/Renown.html`. Wiki not rebuilt.

### Dec 25, `big_arch_bg` (420 games, Archlavra on Monastery) against `big_home_bg`, same seeds
- 0 errors. Archlavra built in 283 of 420 games, turn 20.9 on average.
- Same seats, before and after: Renown 5.97 -> 6.69, Monuments 4.42 -> 5.16, wins 0.90 -> 1.11 (range on the gain +0.02 to +0.40). These seats are picked by having built it, so the gain is flattering.
- Those wins come from other Sovereign Piety players (0.93 -> 0.82); everyone else 1.25 -> 1.28. Sovereign Piety's average is unchanged at 0.87.
- **Why it can't move much:** 70% of players are Sovereign Piety. With one of the Piety Monuments (Papal, Inquisitorial, Aristocratic Court, Archlavra) they win 1.00; without any, 0.58 (373 players).
- Shassolin: 50 owners, same seats 0.18 -> 0.45 wins; all Shassolin 0.49 -> 0.50.
- Gold: 6,930 per Extort, 29,200 per owner. 72% comes from hitting a rival already hit; 45% from a 2nd or later Extort on them within a Year, 7% within a turn. Longest: 24 on one rival (159,500 gold). Ithiss sit at -10 and are hit most, yet the players who paid most still win most (1.77), so it isn't crushing them.
- With Inquisitorial Palace 38,000 gold per owner, without 28,100; wins 0.92 and 1.03. The pair pays more but doesn't win more. (The swap removes it anyway.)
- Converts by owners: 76 won, 186 failed. **AI mistake:** 145 of 198 failures had its own Extort (Faith +5) on that rival while the Timer ran. Fixed: `aiFallPick` returns "" (leave the offer open) when undoing the Convert costs more than the Extort brings; knob `AI_FALL.undo`.
- `big_sem_bg` was stopped at about 30 games for that fix. **Started: `big_both_bg`** (page `sb_sem3_bg.html`): both Monuments, swapped hosts, AI fix, same seeds. Differences from `big_arch_bg` come from all three together.
- The sim now records Seminary answers (`sem_send`, `sem_none`).
- Report rebuilt with the trial switches set: without them `analyse_sim.py` reads the plain Board Game data and doesn't count a trial Monument as one. **Always set the run's RENOWN_* switches when analysing a trial run.**
- Free Send Missionaries turned down early in `big_both_bg` (71 of the first 97 games' answers): 58 had every rival at -10 or immune to Doubt; the rest I traced were rivals whose Interrogation Chambers / Vehmic Court cut it to little or nothing. The AI is choosing sensibly.
- Same-seed games aren't perfectly repeatable: some ids are made from the clock, and a replay of game 5 split off at turn 13. Matched games still play alike until a rule differs (about a third of 30 never differ), so run-to-run comparisons hold; single games can't always be replayed.

### Dec 25, too much Piety, too little Cunning: an AI pricing problem (designer: "Isn't that too much piety representation? I imagine cunning is underrepresented")
- Design is even: each Domain belongs to 8 of the 15 cultures. Players ending Sovereign in `big_arch_bg`: Piety 70%, Prowess 53%, Industry 43%, Cunning 33% (even = 50% each).
- Who drifts: Ithiss 91%, Trusteki 88%, Kraghs 86% take Piety second ("strategy: Piety to 10 (Sovereign race)"). Triples / Astravantheliad with Piety in their list: 94-99% Piety, 9-33% Cunning.
- Cause, `56_ai_hard.js` aiHardStratEval, worth of taking a second Domain to 10 (Kraghs): Piety 3.35, Industry 1.76, Cunning 0.65. Counting only Monuments and Renown: 1.20 / 0.86 / 0.47. The rest is the Standing bonuses: Piety +2.15, Industry +0.9, Prowess +0.6, Cunning +0.18.
  - `stdPieE` still prices Righteous Zealot at Doubt +2 a TURN; the rule is once a Year since Dec 19.
  - `stdPieS` x2.5 (`AI_ENDACT.sov`) is Claude's guess for the Supreme Hierophant trial. Piety went 60% -> 69% between `big_next_bg` and `big_hd_bg`, when it came in.
  - Influence from a Standing isn't priced for any Domain, and Cunning gets the most (+2 / +3). `stdCunR` / `stdCunE` hang on Duress, which is deprecated, so they are always 0.
- It isn't paying: the three solo cultures win 0.90 (0.77 to 1.03, n=1054) with Piety second and 1.17 (0.91 to 1.37, n=262) with anything else, over arch / home / hd / next. Ranges overlap.
- So the "Piety lacks Renown" numbers since `big_hd_bg` are partly this crowding. Proposed, not built: price each Standing as its rule reads now, then rerun.

### Dec 26, every Standing priced from its rules text (`59u_ai_stand_worth.js`, knob `AI_STAND`, on by default; designer: "Yes")
- `aiStandWorth` splits each Standing in DATA.domainBoard into clauses, prices them in gold a year with the Holding effect pricer (`aiBWClause`), and turns that into Renown at one rate: Faith +1 a turn = `stdPieR`. One-time endorsed actions, extra Settlement / Force and the vote powers keep their tested weights. The Authority / Max Influence step is left out (the same for every Domain). A changed Standing text reprices itself.
- Claude's own numbers: `endAct` 0.21 (measured: 3 extra Industry actions used a game), `act` 3000 (AI_FX empire_build), `immune` 0.3, `peace` 0.2. AI weights only, no rules change.
- Correction to the entry above: the table there left out the Trained AI's own multipliers. With them Piety's Standings were about 3.0 and Industry's 0.5.
- Worth of a second Domain to 10, old -> new: Kraghs Cunning 0.67 -> 2.96, Piety 3.93 -> 2.89, Industry 1.20 -> 1.35; Trusteki Cunning 0.84 -> 3.13, Piety 4.10 -> 3.06, Prowess 1.84 -> 2.36.
- Checks: every clause of both games' Standings read; `AI_STAND={"on":0}` gives the same games as before (553682814).
- `stand_smoke` (24 three-player games, page `sb_stand_bg.html`) against the same games of `big_both_bg`: Sovereign Piety 71% -> 50%, Cunning 36% -> 62%, Industry 40% -> 38%, Prowess 50% -> 50%. But Renown 8.07 -> 7.35 (-1.21 to -0.19), Monuments 6.00 -> 5.42, gold -15%. Seats that changed Domains went up (7.26 -> 7.85), seats that kept them went down (8.56 -> 7.04): the third Domain moved from Industry / Prowess to Cunning, Industry reached 6 a turn later, 36 Holdings instead of 40 by turn 28.
- Cause: the Trained weight `pStInd` (x0.38) was learned against the old numbers. In 59u the four `pSt...` weights are now taken out and replaced by `wInd / wPro / wCun / wPie` (0 = the text price).
- Added `--learn-keys` to sim_runner.js (vary only those weights) and learn.py keeps the ones held still. Queued: `learn_stand`, 252 games with 3 to 5 players, seed 8201, only those four varied around r3.
- `big_both_bg` finishes first as the "before". Then the 420-game replay with the learned prices.

### Dec 26, `big_both_bg` (Archlavra on Execution Dock, Seminary on Monastery, the Convert fix; old Standing prices) against `big_arch_bg`, the same 420 games
- 0 errors. Sovereign Piety wins 0.87 -> 0.93 (+0.00 to +0.12), Industry 1.18 -> 1.08, Prowess 1.01 -> 0.97, Cunning 1.04 -> 1.09. Shares unchanged (Piety 70%, Cunning 33%). War figures unchanged. Drakteni 1.53 -> 1.03 (its jump in `big_arch_bg` from 1.22 looks like luck).
- **Archlavra**: built in 311 games, turn 22.6. Converts 168 won, 73 failed (was 76 / 186). 24,200 gold per owner. Same seats 1.12 -> 1.55 (+0.22 to +0.65), but at the same number of Monuments 1.56 against 1.48 expected: about normal for a Monument.
- **Seminary**: built in 295 games, turn 19.4. 11.3 free Send Missionaries per owner over 13 turns (6 players 16.7, 2 players 0.2); Doubt from actions on its owner after turn 16 38.0 -> 26.9, Public Order 3.5 -> 4.4. Same seats 0.98 -> 1.13 (-0.05 to +0.34). At the same number of Monuments 1.03 against 1.22 expected: second lowest of all, only Imperial Palace is lower.
- Pairs (end of game): Archlavra + Seminary 1.78 (n=99), Archlavra + Papal 1.68 (81), Papal + Inquisitorial 1.27 (189), Seminary + Inquisitorial 0.76 (71), Seminary alone 0.33 (83). No Piety Monument of the four 0.51 (396).
- At the same number of Monuments the six best are all Cunning's: Whispering Undercroft +0.33, Ossuary Crypt +0.29, Thieves' Guild +0.28, Outrider Intercept Post +0.24, Serfdom +0.22, Black Hold +0.19. Another sign the AI underpicks Cunning.

### Dec 26, `learn_stand` (252 games, 1,008 seats, 3 to 5 players, page `sb_stand2_bg.html`): the four Standing weights varied around the rules-text price
- Sovereign shares with the new prices: Industry 44%, Prowess 53%, Cunning 55%, Piety 47% (nothing tuned toward 50%).
- `wPro` matters (z 2.9): win score by thirds of the weight x0.58 / x1.00 / x1.71 = 0.73 / 1.17 / 1.09. `wInd` 0.8, `wCun` 0.5, `wPie` 0.1: lost in the noise, left at 0.
- Set `wPro` 0.3 (x1.35), between the two good thirds; learn.py's own step was 0.73. File: `variants_trained_r4.json` = r3 + that. Not in the data files yet.
- **Started: `big_even_bg`**, the same 420 games as `big_both_bg`, page `sb_stand2_bg.html`, r4 weights. Only the AI's prices differ.
- Checks on `sb_stand2_bg` / `_rpg` (new prices): semtest 31, archtest 33, holdtest 7, wavetest 5 and 4, wire_test 129 and 59, no failures; parity 43,157 and 43,045 checks, 0 differences. No full RPG games played with the new prices yet.

### Dec 26, `big_even_bg` (new Standing prices, r4 weights) against `big_both_bg` (old prices), the same 420 games
- 0 errors. Sovereign shares: Industry 43% -> 40%, Prowess 53% -> 57%, Cunning 33% -> 58%, Piety 70% -> 43%.
- Wins by Sovereign Domain: Industry 1.08 -> 0.95 (-0.28 to +0.03), Prowess 0.97 -> 1.17 (+0.09 to +0.31), Cunning 1.09 -> 0.99 (-0.24 to +0.09), Piety 0.93 -> 0.84 (-0.20 to +0.02).
- **Renown 6.50 -> 5.99, Monuments 4.90 -> 4.43, Builds 41.7 -> 38.4, gold -7%**, Public Order at turn 24 2.7 -> 1.8. Also in the 957 seats that kept the same Sovereigns (6.44 -> 6.03). Doubt from actions about the same (54.3 -> 55.4).
- Cultures: Kraghs 0.82 -> 1.66 (Cunning instead of Piety), Belvareth 0.35 -> 0.75; Ossensteins 1.26 -> 0.82, Lenavorites 0.94 -> 0.61 (range touches 0). Spread of cultures wider: 0.56 to 1.66 (was 0.35 to 1.39).
- Seminary at equal Monuments 0.65 against 1.04 expected (n=175), still among the weakest with fewer Piety seats. Archlavra 1.21 against 1.35. 
- Every seat plays the same AI in these runs, so they can't say whether the new prices play better. **Started `stand_h2h`**: 252 games, 3 to 5 players, seed 8301, old-price seats (r3, weight `stand` 0) and new-price seats (r4) at the same tables. The seat switch gives the same games as `AI_STAND={"on":0}` (2 games of 12 turns).

### Dec 26, `stand_h2h`: old-price and new-price AIs at the same tables (252 games, 504 seats each, 0 errors)
- **Even**: win score 0.96 old, 1.04 new (difference -0.18 to +0.31); Renown 6.50 / 6.57, Monuments 4.90 / 4.89, Builds 40.4 / 41.0. New-price seats hold lower Public Order (-0.6 to -2.1). **The new prices stay on** (`AI_STAND`), weights r4 (`wPro` 0.3; not copied into the data files yet).
- Why whole tables score less with them: on games of 3 to 5 players, Builds a player 42.2 (all old) / 40.8 (mixed) / 39.2 (all new). Industry Edicts failed 9.6% / 11.2% / 13.4%, sent 21.2 / 20.1 / 19.6 a player, Influence spent opposing them 14.2 / 14.6 / 17.0. A table with more Sovereign Cunning Builds less (per full share of the table: -8.9, -11.5, -13.8, all outside noise). So Cunning's extra Influence goes into opposing.
- Monuments against seats of the same culture, table size and Monument count (`monadj.py`, 4,368 seats of `big_both_bg`, `big_even_bg`, `stand_h2h`): Absolving Seminary -0.20 (-0.31 to -0.10; -0.32 in `big_even_bg` alone), Prince-Bishopric -0.22 (-0.41 to -0.04), Polish House -0.17 (-0.28 to -0.05), Imperial Palace -0.14, Office of Works -0.14, Preceptory -0.11. Best: Whispering Undercroft +0.23, Ossuary Crypt +0.16, Outrider Intercept Post +0.15, Thieves' Guild +0.13. Archlavra -0.03 (even), Papal Palace +0.01. Archlavra + Seminary -0.29 (n=203).
- The first Seminary figure (0.65 against 1.04) didn't allow for culture: it's mostly built by Belvareth, Voldrastel and Shassolin, who win less anyway.
- Sovereign Domains against like seats: Industry 0.00, Prowess +0.01, Cunning +0.06, Piety -0.05 (-0.10 to -0.01).
- Still to do before live boards: full RPG games with the new prices; copy the r4 weight into the data.

### Dec 26, drafting stronger versions of Absolving Seminary (designer: "Sure"). Nothing built.
- Owners (492 seats of `big_both_bg` + `big_even_bg`) against like seats: Public Order +1.1, gold -156 a turn (noise), Builds -1.0, Influence +0.4, Sovereign Standing Renown -0.11, wins -0.24. The protection isn't turning into anything.
- `big_even_bg`, per owner: 12 triggers a game (2 players 5.7, 6 players 15.5), about 9 from the same rival (90th 23, most 45); 6.6 turns at Public Order 8+; Devout Renown is untaken in 33% of their games. Yardsticks: Manor House 27,800 gold a game, Customs House 33,800, Archlavra 38,700, Papal Palace 46,000.
- Drafts offered: (1) Extort 3,000 from the player whose action caused the Doubt, once per player a turn (7.1 times a game = about 21,000; 5.5 of them from the same rival); (2) a Build each Empire Phase at Public Order 8+; (3) other players' actions can't cause you Doubt. Dropped: any Endorsed Piety action as the free one (Tithe alone would be about 3x Manor House).

### Dec 26, Absolving Seminary, second text (designer's own, instead of the three drafts)
- Designer: "Each Empire Phase: While Inspired, you may perform a build action. Whenever another player's action causes doubt, you must perform Send Disciples." It replaces both old lines (the Doubt -1 is gone). Trial `RENOWN_SEMINARY=1`, Board Game, off by default.
- Read literally: no "Endorsed", so each Send Missionaries costs its owner Doubt +1; "must" = no declining while there's a legal target (the prompt has no No button; one a person leaves unanswered still ends with the turn). "While Inspired" = Public Order 8 or higher (bands stack, so Devout counts); with Ossuary Crypt the band never applies. One trigger per action, as before.
- Rivals' Doubt actions with nothing taken off them: 0.45 a player a turn after turn 18 (4 players 0.42, 6 players 0.28), so about 1.3 forced sends a turn at 4 players.
- AI (Claude's weights): `empire_build_band` 1200, the forced answer priced with its cost, Hold Rites x1.5 from 3 below the band, always picks a target. Rivals' AI doesn't try to bait the owner out of Inspired.
- Checks on `sb_sem4`: semtest2 34, archtest 33, holdtest 7, wavetest 5 and 4, wire_test 129 and 59, no failures; parity 43,395 and 43,283, 0 differences; check-rules 0 both; trials off + `AI_STAND` off = 553682814 and 388523938 as before.
- **Started: `big_sem2_bg`**, the same 420 games as `big_even_bg`; only the Seminary (and the AI's handling of it) differs.

### Dec 26, Absolving Seminary, third text (designer, final wording)
- "Each Empire Phase: While Inspired, you may perform a Build action. Whenever a non-allied player's action causes Doubt, reduce it by 1, then perform Send Disciples targeting them." Designer: "They're compelled to stop the doubt in the world even though it costs them." So it is not Endorsed on purpose: the owner pays Doubt +1 each time. ("a non-allied player's" was Claude's suggestion, accepted.)
- `big_sem2_bg` (second text) stopped by Claude with the designer's yes; its partial folder is not a result.
- Nothing to choose, so the board answers by itself right after the action (`absolveAll` / `absolveSend`, 70_rules.js); the old prompt, its buttons and the AI's target pick are removed. Once per action. Counted before the reduction, so Spread Truth (1 -> 0) is still answered. Not counted: a target that's Immune Doubt, allies, Failed Edicts, a finished Convert's Doubt +5, Doubt from Holdings, wars or costs. An answer is never answered.
- AI (Claude's weights): a rival's Doubt actions x0.4 (Piety) / x0.8 (Cunning), less so near -10, and 2 more Doubt in its plan; the owner still favors Hold Rites near 8.
- Checks on `sb_sem5`: semtest3 37, archtest 33, holdtest 7, wavetest 5 and 4, wire_test 129 and 59, no failures; parity 43,157 and 43,045, 0 differences; check-rules 0 both; trials off + `AI_STAND` off = 553682814 and 388523938 as before.
- **Started: `big_sem3_bg`**, the same 420 games as `big_even_bg`.

### Dec 26, Syndicate Hub and Outlaw Rookery (trial `RENOWN_ROOKERY=1`, Board Game, off by default)
- The designer's Dec 23 draft (`HOLDINGS_ROOKERY_DEC23.py`), which had never gone into the data. Syndicate Hub (Established Cunning): "The Repair Timer of Holdings you Raze is 2". Outlaw Rookery (Sovereign Cunning): "In Winter: you may perform Endorsed Raze; Endorsed Cunning Edicts may perform an additional Cunning action". The second clause is the designer's Dec 26 replacement for "Whenever a Cunning Edict of yours passes, it's Endorsed instead" (worth little: 0.42 Passed Cunning Edicts a game per Sovereign Cunning seat in big_even_bg; 700 Endorsed for 971 such seats).
- The line splits at Smuggler's Nook: Black Market > Thieves' Guild, or Syndicate Hub > Outlaw Rookery. Designer likes a capstone choice at the end of a line, and as a way to cull Holdings later.
- Readings (Claude's): the additional action is one of the Edict's own, so it is Endorsed too (Extort 5,000) and paid for; once per Edict; not for a Prowess, Piety or Industry Edict whose actions Master Conspirator turned into Cunning ones, nor for the Winter Raze. The Hub's Repair Timer also covers Holdings a Sack by its owner Razes. The Winter Raze doesn't count for Agent of Chaos (Dec 19 rule: Edicts Endorsed by the vote); the board had let any Endorsed Holding action count, fixed.
- AI (Claude's weights, `59zzzz…_ai_rookery.js`, only for a seat holding either): picks what to Raze (a Monument about to finish or standing at the end, any Monument, an enemy's arms, income; the leader first). On Ithiss' and Vorghith's Monument lists.
- Checks on `sb_rook1`: rooktest 32, semtest3 37, archtest 33, holdtest 7, wavetest 5, wire_test 129 and 59, no failures; parity 43,283 and 43,395, 0 differences; check-rules 0 both; trials off = 553682814 and 388523938.
- Next, once `big_sem3_bg` is done: a short game check, then the same 420 games.

### Dec 26, the designer's toggle decisions (dev only, not published)
- On in the Board Game, now the defaults in `renown_data_boardgame.py` (set the switch to 0 for the old rule): Trade route, gold cuts, Summer Pillage, the seven Holding texts, Papal Palace Siege Timer +4, Concordant Archlavra, Absolving Seminary, Syndicate Hub / Outlaw Rookery. 35 Monuments.
- Supreme Hierophant's Industry action stays off ("feels more like a reverse engineered solution"), so its Public Order floor of 0 is back. Longer Zenith: "def no"; its switch and run are removed.
- 3 Cities Renown replaced by a **Metropolis Renown**, trial `RENOWN_METROPOLIS=1`, off by default: "Expand your capital to a Metropolis. Only the first player to complete it scores it." First-only is Claude's choice, as with the 3 Cities.
- Recorded games, with the AI not aiming for it: a Metropolis in 56-57% of games, median turn 26, two or more in 18-20%. Of players who reach Sovereign Industry but not first, 50-56% built one and 24-28% were first in the game to. Rescoring `big_even_bg` / `big_sem3_bg`: Sovereign Industry wins 0.92 to 1.02 / 0.95 to 1.06 (3 Cities gave 0.95 / 0.96), Cunning 1.01 to 0.96 / 0.95; winners change in about 50 of 420 games. Studium Generale's borrowed Titan of Industry also gets there: 61 of 125 owners built one, 16 of them without 10 Industry of their own.
- AI (Claude's weights, `AI_METRO`): prices the capital's Expand, Titan of Industry and the Studium's Titan effect while the Renown is still open.
- Checks on `sb_met1`: old switches give the same games as before in both (-925279410, -1679047284); parity 43,395 and 43,283, 0 differences; check-rules 0 both; wire_test, metrotest 19, holdtest 7, wavetest 5 pass; semtest3 37, rooktest 32, archtest 33 pass on `sb_met1pi` (those three need the floor off).

### Dec 26, `big_sem3_bg`: Absolving Seminary's final text (420 games, 0 errors) against `big_even_bg`
- Built in 193 games, turn 18.4. Same seats with and without it: wins 0.80 / 0.80 (+-0.20), Renown 5.88 / 5.87, Monuments 4.54 / 4.61. Against like seats -0.33 (-0.48 to -0.18), the weakest Monument.
- It does what it says: Doubt from actions on others after turn 16 fell 63.7 to 55.4 a game; owners took 21.2 / 20.3 and hold slightly lower Public Order (4.5 / 4.2). 9.2 Send Disciples an owner (2.3 at 2 players, 11.9 at 6); 21% of owners never triggered it.
- The rest of the table: Renown 5.99 / 6.00, Monuments 4.43 / 4.46. Sovereign wins Industry 0.96, Prowess 1.22, Cunning 0.98, Piety 0.84 to 0.78 (-0.11 to +0.01). Archlavra 202 games, -0.11 (-0.28 to +0.06).
- **Started: `big_dec26_bg`**, the same 420 games on the new defaults with the Metropolis Renown on. Three things differ from `big_sem3_bg` at once: Rookery line, Hierophant's floor back, Metropolis in place of 3 Cities.

### Dec 26, alpha note on every output
- `DRAFT_NOTE` in both data files; printed by md_to_docx (rulebook footer), display_pdf (`install_note`, every PDF), build_wiki, the board, the map maker, the world book (PDF and Word), CONTENTS.txt. `lobby.html` has its own copy.
- Turn Aid page fixed: The Year box ran off the bottom in both games; the page now shrinks its text until it fits.

### Dec 26, Metropolis Renown open to everyone, War Weariness in How to Win (designer; dev only, not published)
- Designer: "Anyone can build a metropolis & gain renown default on". `EDICTS["Metropolis"]`: "Expand your capital to a Metropolis. Each player may score it once." `RENOWN_METROPOLIS` is 1 by default. It stays with its builder if the capital is Captured, and the captor scores nothing.
- The rulebook said every other achievement is for the first player only, which was already wrong for Merchant King; it now names Merchant King and Metropolis as scoring for every player.
- `edictWatch` (50_battle.js) no longer lets `EDICT_UNIQUE=1` (set by build_all_CE.bat) close a repeatable held Renown after its first scorer. Only Metropolis was affected: Paragon, Monumentalist and Wonderworker have their own rule, Merchant King and Overlord score by another path (edtest.js, 9 checks with EDICT_UNIQUE on).
- AI (Claude's weights): no more racing (`behind` removed), `sov` 0.4 to 0.6 (648 of 1,360 Sovereign Industry seats built one without aiming for it).
- How to Win: "Each player with War Weariness has Renown -1", both games (designer: "yes to war weariness").
- Checks on `sb_met2`: metrotest2 20 (also with EDICT_UNIQUE on), wire_test 129 and 59, holdtest 7, wavetest 5, semtest3 swap 37, rooktest 32, archtest 33 (these three on `sb_met2pi`), no failures; parity 43,395 and 43,283, 0 differences; check-rules 0 both; old switches give the same games as `sb_metoff1` in both.
- `big_dec26_bg` (first-only) stopped at 228 games by Claude; not a result. **Started: `big_metro_bg`**, the same 420 games as `big_sem3_bg`.

### Dec 26, idea, not built: Rebellious also costs Renown -1 until next Spring (designer: "I'm wondering if")
- Rescored `big_even_bg` / `big_sem3_bg`, the AI not reacting. At -10 some time in the last Year: 30% / 28% of players, winners change in 44 / 48 of 420, a winner is hit in 80 / 82. Sovereign wins: Piety 0.86 to 0.93 / 0.80 to 0.86, Prowess 1.14 to 1.12 / 1.18 to 1.15, Cunning 1.01 to 0.99 both, Industry level.
- Only while at -10 (as War Weariness works): 20% / 18% of players, winners change in 25 / 30, Piety +0.02.
- A penalty that ends in Spring reaches the final score only from the last Year. About 40% of those at -10 at the end also have War Weariness, so they'd lose 2.
### Dec 26, `big_metro_bg`: the new Board Game defaults (420 games, 0 errors) against `big_sem3_bg`, same seeds
Three rules differ at once: Metropolis Renown (every player) for 3 Cities, the Hub / Rookery line, Supreme Hierophant's floor for its Industry action. The AI also aims for a Metropolis.
- Metropolis Renown scored by 809 of 1,680 players (48%), median turn 23 (quartiles 18 and 26); at least one in 89% of games, two or more in 60%. By 801 of 1,024 Sovereign Industry players (78%), 469 of them not the first there; 9 by Studium Generale owners without it.
- Sovereign wins: Industry 0.96 to 1.17 (+0.09 to +0.33), Prowess 1.22 to 1.16, Cunning 0.98 to 0.93, Piety 0.78 to 0.68 (-0.23 to +0.01). Players reaching Sovereign Industry 41% to 61%, Prowess 58 to 47, Cunning 57 to 46, Piety 43 to 45. Renown a player 6.00 to 6.57, Monuments 4.46 to 4.47.
- Same games rescored without it: Industry 1.02, Prowess 1.17, Cunning 1.07, Piety 0.71 (with it 1.15 / 1.15 / 0.97 / 0.66); winners differ in 67 games.
- Cultures the AI never takes into Industry (Belvareth, Cailendroffs, Shassolin, Vorghith): 0.89 to 0.65 (-0.41 to -0.07). Cultures that moved into it: 1.03 to 1.17 (+0.03 to +0.26). Already in it: 1.07 to 1.05.
- Rookery line: Syndicate Hub 174 seats, Outlaw Rookery 123, level with like seats (-0.01, -0.27 to +0.29). Razes 29 to 725 in all, 358 from the Rookery's Winter Raze.
- Absolving Seminary, both runs together: -0.21 (-0.35 to -0.06). Vehmic Court -0.29, Advanced Blast Furnace -0.31.
- Rebellious idea rescored here: at -10 in the last Year 16% of players (was 28-30%), winners change in 28-30 of 420, Piety +0.04, the others -0.01. The earlier figures came from games with the Hierophant's Industry action on.
- Cities are win-more, not a route: 4 or more Cities (Metropolis included) at the end 329 players (20%), median turn 29, already +2.27 Renown on their rivals the turn before; those behind when they get there win 0.31 (anyone behind at turn 28: 0.23). 3 Cities: +1.65, behind 0.48. Metropolis scorers are level with their rivals the turn before (+0.09), and those behind win 0.86. Overlord +3.22 and Merchant King +1.22 also go to players already ahead.

### Dec 26, v0.5.0.12: everything since v0.5.0.11 to alpha (designer: "commit this all to alpha")
- The Trained AI's `wPro` 0.3 (r4) is now in both data files: the release board plays the same game with its own weights as the tested board did with `variants_trained_r4.json`.
- Built with the switches of build_all_CE.bat. wire_test 129 and 59, metrotest2 20, holdtest 7, wavetest 5, edtest 9, no failures; parity 43,395 and 43,283, 0 differences; check-rules 0 both. The new server opens a copy of the public server's saved games and adds the game column.
- `rel_rpg`: 42 full RPG games (3 and 5 players, 40 turns) on the new Standing prices, 0 errors, none stuck. Sovereign wins Prowess 1.42 (94 seats), Cunning 1.24 (97), Industry 0.60 (69), Piety 0.53 (76); too few games to act on, but Industry and Piety look low in the RPG.

### Dec 26, v0.5.0.13: Supreme Hierophant's Industry action back on (designer: "revert back to the prior hierophant clause tbh and push that variant too")
- Board Game only: `RENOWN_PIETY_INDUSTRY` is 1 by default ("Whenever a Piety Edict you send is Endorsed, you may also perform an Industry action") and the Public Order floor of 0 is gone. The RPG keeps the floor.
- Checks: wire_test 129 and 59, hiertest 17, metrotest2 20, holdtest 7, semtest3 swap 37, rooktest 32, archtest 33, wavetest 5, edtest 9, no failures; parity 43,395 and 43,283, 0 differences; check-rules 0 both.
- `rel13_bg`: 42 full games (2 and 4 players), 0 errors, none stuck. Too few for balance. Not yet replayed on the 420 games with the Metropolis Renown and the Rookery line.
- Discord bot (~/Github/discordBot-2.0, not committed): `!renown [game] [target]` posts the RPG to its three threads, the Board Game's print folder to its own channel, and Tactic cards + world book to a shared one. The two new channel ids are still to be filled in.

## Dec 26 2026: a Siege Extorts in Summer only (Board Game)

Designer: "This should likely now only trigger during Summer like a Pillage." Lay Siege in the Board Game now reads "Each time its Siege Timer counts down in Summer, Extort that Settlement's Holding income (as Pillage)." The RPG keeps every count-down, because its Pillage still pays every Season. Siege Battery's two count-downs in a Summer still collect twice.

- Switch `RENOWN_SIEGE_SUMMER` (Board Game data file), on by default; 0 = the rule before, and the page then plays the same game as before (code 1195807823).
- Board: `siegePays` (20_state.js) reads SEASONAL_ECONOMY `siege_income_seasons`. AI: the gold it expects from a Siege before declaring war counts only the Summer count-downs (`aiSiegePaid`, 59g).
- In `big_metro_bg` (420 games, the rule before) Sieges Extorted about 27,000 gold a game, 5,200 of it in Summer.

## Dec 26 2026: the Board Game's six new Monuments join the RPG (0.5.1.0)

Designer: "bring them all to alpha and 0.5.1.0". The Moot Hill tree (13 Holdings: Prince-Bishopric, Condotta House, Vehmic Court, Pardoner's Hall and the nine under them), Concordant Archlavra (on Execution Dock) and Absolving Seminary (on Monastery) are in `renown_data_d10.py`, each effect word for word as in the Board Game, and on the same culture's list. The RPG goes from 30 Monuments to 36 and from 152 Holdings to 167. `RENOWN_NEW_MONUMENTS=0` takes them out again.

What differs in the RPG because its own rules differ:
- The four Moot Hill Monuments take 5 Builds. Most RPG Monuments take 6 (Court Armory 5, Manor House 4).
- Supreme Hierophant still keeps Public Order at 0 or more, so an Absolving Seminary owner at Sovereign Piety pays no lasting Doubt for its answers below 0.
- RPG Holdings with Prepared 1 (Execution Dock, Abbey for Piety Edicts) block the Seminary's answer and the Archlavra's Convert, which act at Net Authority 1.
- Syndicate Hub and Outlaw Rookery keep their Bandit versions in the RPG; the Siege still Extorts on every count-down there.
