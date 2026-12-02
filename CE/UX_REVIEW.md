# Settlement board — UX review (Dec 1 2026)

How this was gathered: a fresh 3-seat server game (me + 2 AI) from the lobby through setup, Turn 1 (Spring Envoy Phase) and into
Turn 2, playing only through the UI; then the qqq-f909 save (Turn 23) opened cold from the lobby, as a returning player on
another device. Each time I had to look something up, scroll for it, or couldn't find it, it went in the log below.

## 1. What a player needs at each moment

| Moment | What I needed | Paired with | Where it is now | Gap |
|---|---|---|---|---|
| Opening the game (returning) | What happened since I last played; whose move; what's waiting on me | My plan / Edict progress | Turn log + Story at the bottom of the page; lobby shows "Turn 23 · active 7 days ago" | No "since you were away" summary; Story is collapsed below the map and Tools |
| Start of turn (Empire Phase) | Why gold and Public Order changed (PO went 0 → −2) | Who targeted me; Season effect | Inbox has "Targeted" rows (good); PO tooltip is truncated; HUD drill-down needs a click | No per-turn delta card ("+1,600 gold: …, PO −2: Raze −1, … −1") |
| Declaring Envoys | What each Domain's Envoy could do *for me now* (actions, cost, my Authority) | Gold on hand; likely opposition | Declare card is only −/+ per Domain | No action preview per Domain; actions list lives in Reference |
| Voting (20 s clock) | What the sender will probably do, and whether it hurts me | My Influence left + cap; our Treaty / War state; what they did to me last turn | Vote card shows cap + Influence left (good) and Ulterior Motive (good) | Sender context is scattered (Table row, Inbox, Diplomacy); timer is short for a new player |
| Perform (Build / Improve) | What each option gives (Summer gold, Upkeep, effect) and where it leads (chain → Monument, Edict) | Gold after; free Wards; culture's Monuments | Dropdown shows name · cost · timer only; "rules" collapsible shows the action, not the option | Choosing blind; the Holding tree is in the Empire tab |
| Domain Point | How far each Domain is from the next Standing and what that Standing unlocks | Culture plan | "Industry +1 / Prowess +1 …" buttons | No progress or payoff shown |
| Army moves | Speed now (and why), reachable targets, Presence | Season (Winter −5), Muster Timer | Move panel shows Speed parts (good); Speed 0 flag now added | Engage list ignores whether an action was performed |
| Siege / Capture | What's blocking (defender inside), what Capture vs Sack gives | Timer state | Timer row now says "Siege Battle due / queued" | Capture/Sack outcome preview missing |
| Win progress | Edicts done (4★) and which are close | Renown / Era thresholds | HUD "EDICTS 4★"; Edicts panel collapsed below the map | No "closest Edicts" view |

The pairs that came up most: **gold ↔ what it buys**, **Domain value ↔ next Standing**, **a player ↔ our relationship and what they
did to me**, **an option ↔ its effect and where it leads**.

## 2. Bugs found while playing

| # | Bug | Status |
|---|---|---|
| P1 | The Table's Status column shows AI plans, declared Domains and pre-votes ("Envoys → Prowess … declared ✓", "Support 1 on Player 1's Industry Envoy") before the human declares — hidden information leaks | **fixed** (secret notes hidden until the phase / Battle moves on; Duke sees all) |
| P2 | HUD gold lags after an action (showed 10,000 while the Treasury was 9,000) until a full re-render | **fixed** (Table redraws refresh the HUD and Inbox) |
| P3 | The page re-renders every second or so: open `<details>` (Host settings) collapse and element focus is lost mid-click | **fixed** (panels keep open/closed state and focus across redraws) |
| P4 | The map's Place palette (Town selected) stays armed after setup; a stray click places a Town mid-game | **fixed** (each phase change resets the tool to Select) |
| P5 | Chronicle: Vassalization logged reversed and twice ("Player 1 bent the knee to Player 2" + "Player 2 swore fealty to Player 1") | **fixed** (duplicate, reversed call removed) |
| P6 | After a Capture: false flag "Settle: Hamlet … range 13 from the capital", and "2× Arboretum (one per player)" for captured Holdings | **fixed** — ruling: captured copies are allowed (marked `captured`, not flagged); the Hamlet range check looks only at your own Hamlet |
| P7 | Setup step 3 looked like "Select Faction" — a misread (the display layer shows "Select Heritage"); now the board reads `FACTION_TERM` directly (`FAC_TERM`) | **fixed** (pre-game HUD still shows the Season and phase strip) |
| P8 | Start game's tooltip read "wipe all but the map …" | **fixed** (reworded tooltip and confirm) |
| P9 | AI vote note seemed to give the wrong reason — the Status cell ran the AI note into the seat's live status ("sending Prowess") | **fixed** (the AI note sits on its own line) |
| P10 | Returning on another device: own seat shows "taken" with no reclaim path on the card | won't fix for now — the Duke frees seats |

## 3. Recommendations — built Dec 2 (except seat reclaim, left to the Duke)

Built: Your move card above the player table · effect text in Build/Improve options and the chosen option's full effect ·
Declare lists each Domain's affordable actions + Authority · Domain Point shows each Domain's next Standing and what it gives ·
guided Deploy (rules + arm buttons, suggested spots on) · no phase strip / End turn before Turn 1, End turn in the strip only in the
Rest Phase · voter's own +20s once per vote · map editor hidden from players after Turn 1 (Duke keeps it) · Since you were away
panel · This turn card (gold with reasons, Public Order) · lobby cards: Season, phase, Host, your seat, waiting on you · Edict
tracker (done + two closest) · hover card shows your relationship and their recent actions on you · darker map borders.

### Original recommendations

### For a new player
1. **One "Your move" card pinned at the top** (under the HUD), replacing the hunt below the map: what the current step needs from
   you, with the controls inline (Declare / Vote / Perform / Domain Point). Today the dock sits below the Turn log, Edicts and Tools.
2. **Effect previews in every picker.** Build/Improve options show `+X gold (Summer) · −Y Upkeep · effect · leads to …`. Declare
   shows the Domain's actions you can afford. Domain Point shows `Industry 4 → Established at 6: <effect>`.
3. **Setup as a guided flow.** Deploy highlights legal hexes for the piece being placed (suggested spots on by default during
   Deploy) and says the rule ("Town within Range 2 of the edge"). Hide the phase strip and End turn until Turn 1 begins.
4. **One End turn.** Four buttons say End turn; keep the top-bar one and the Rest-phase card one.
5. **Longer first-game vote timer**, or a pause-on-hover for the 20 s clock.
6. **Hide the map editor** (Place palette) once the game starts, except for the Duke.

### For a returning player
1. **"Since you were away" panel** on load: last N turns from the Story, gold / PO / Standing deltas, Battles and Sieges, what's
   queued for you (Inbox items), and the current step. The Story already exists — surface it first.
2. **Lobby cards with state**: Season, current phase, whose move, "waiting on you", last played date.
3. **Reclaim a seat on a new device** (Duke PIN or a seat code shown to the owner).
4. **Edict tracker**: completed ★ plus the two closest, with what's missing.
5. **Season contrast**: the Fall tint washes out red territory; keep player borders and the reach outline at full saturation.

### Both
- **Per-turn delta card** in the Empire Phase (gold and PO with reasons), next to the existing Season preview.
- **Player card on hover/tap** anywhere a name appears: Treaties / War / Truce with you, their last actions on you, Standing, Armies.
- **Stop the per-second re-render from touching open panels** (P3), and fix the hidden-info leak (P1) before anything else.

## 4. Negotiate — built Dec 1 (as below, with your changes)

Built in `references/board/js/18_negotiate.js` and RULES › Negotiate. Changes from this proposal: Negotiate is the same
everywhere; the besieged player may offer in any Rest Phase as well as at Siege Timer 0; allies (a Vassal counts as its
Suzerain's ally) get one Negotiate per turn per pair in any phase, replacing the Vassal "mutual exchange"; Settlements can change
hands in any Negotiate (not a capital); per-turn payments make an unpaying payer Insolvent; promises have no mechanical hook.

### Original proposal

The rules mention Negotiate ("state the terms") and a Siege's forced Negotiate, but there's no tool for either. Proposal:

**What a Negotiate offer can contain** (any mix, both directions):
- Gold (one-off, or "X per turn for N turns" — tracked as a Timer and auto-paid each Empire Phase)
- Settlements (transfer at once; uses the Capture transfer, Wards and Holdings move with it)
- Armies (transfer: must be adjacent to the receiver's Army or a Settlement they Control, as in the Vassal exchange rule)
- Treaties: sign (Trade / NAP / Peace / Alliance) or end existing ones, as part of the deal
- Promises: free text, recorded and shown on both players' boards and in the Story — not enforced

**When**
- Spring Diplomacy Phase: as today's offer, counts as the agreement (one per partner).
- Siege at 0: before the Siege Battle, the defender and besieger get one forced Negotiate; accepted = the terms happen and the
  Siege ends; declined / timed out = Siege Battle.
- (Optional) Vassal mutual exchange each Empire Phase uses the same form, capped at VASSAL_EXCHANGE_CAP gold.

**How it plays on the board**: an offer form with "You give / You get" columns, a preview of both sides' Treasury, Settlements and
Treaties after the deal, Accept / Decline / Counter. The AI evaluates the same structure (it already prices Negotiate gold today).

Open questions for you: may Negotiate move Settlements outside the Diplomacy Phase (only in a Siege)? Should "per turn" payments
stop if the payer goes Insolvent? Do promises need any mechanical hook?
