"""effect_registry.py -- every rules-text pattern the settlement board acts on, matched once at build time.

The board used to re-split and regex every active piece's text at runtime (srcMatch / srcHas and a few dozen
direct regexes). Here each pattern has an id; `build_efx` runs them over every piece's text and ships the hits
in DATA.efx, so the board reads fields (JS `srcMatch(board, "id")`) instead of text.

Sources (the same text the board used to read; keys in DATA.efx):
    h:<Holding>   NODES[*].innate (strip_md)         hm:<Holding>  NODES[*].mastery (strip_md)
    i:<Infra>     INFRASTRUCTURE[*].empire_bonus     w:<Wonder>    Wondrous-tier empire_bonus
    f:<Faction>   FACTIONS[*].mechanic, ** removed   F:<Faction>   FACTIONS[*].mechanic as written
    s:<Domain>:<Standing>  DOMAIN_BOARD text (windows report + _once rows for "Once per <Phase>" clauses)

Scopes:
    clause  text split like the board (/;|\\.\\s+|\\.$/), each clause trimmed, first match per clause -> [m0, m1, ...]
    craw    same split, clauses NOT trimmed
    text    whole text, first match -> one hit
    all     whole text, every match
    json    first match in the JSON of the infra / wonder record (Reach on Infrastructure)

Patterns are written in the subset shared by Python `re` and JavaScript RegExp (ASCII \\w, IGNORECASE), so
parity_efx.js can replay them in node and compare. Every clause also gets a timing window (see `window_of`)
for the once-per tracker, the Realm action dock and ENVOY_WINDOW_REVIEW.md.
"""
import json, re

SPLIT = re.compile(r";|\.\s+|\.$")
try:                                   # cost words (renown_data): Holdings / Infrastructure, and Armies
    from renown_data import UPKEEP_TERM as _UPKEEP, SUPPLY_TERM as _SUPPLY
except Exception:
    _UPKEEP, _SUPPLY = "Upkeep", "Supply"
try:                                   # player-effect keyword (renown_data EXPOSED)
    from renown_data import EXPOSED as _EXPOSED
except Exception:
    _EXPOSED = "Exposed"
try:                                   # Industry rule name (renown_data INDUSTRY_OF_PEACE; was "Ulterior Motive")
    from renown_data import INDUSTRY_OF_PEACE as _IOP
except Exception:
    _IOP = "Industry of Peace"
_COST = "(?:" + "|".join(sorted({"Upkeep", re.escape(_UPKEEP)})) + ")"
F = re.I | re.A

# id -> (scope, source kinds, pattern); kinds are letters: h i w f F, M = hm (Holding Mastery text)
REG = {
    # ---- action riders / Doubt ----
    "doubt_all_plus":      ("clause", "hiwf", r"All player actions that cause Doubt are increased by (\d+)"),
    # Absolving Seminary (trial RENOWN_SEMINARY, Dec 26 2026): 1 less Doubt to each player a non-allied player's action gives it to, then one Send Missionaries on whoever performed it
    "doubt_absolve":       ("clause", "hiwf", r"^Whenever a non-allied player.s action causes Doubt, reduce it by (\d+), then perform (Endorsed )?Send (?:Missionaries|Disciples) targeting them$"),
    "doubt_absolve_t":     ("clause", "hiwf", r"^Whenever a non-allied player.s action causes Doubt, (reduce it by \d+, then perform (?:Endorsed )?Send (?:Missionaries|Disciples)) targeting them$"),
    "doubt_target_minus":  ("clause", "hiwf", r"^Doubt from (?:(\w+) )?actions targeting you is reduced by (\d+)"),
    "cunning_extra_doubt": ("clause", "hiwf", r"^(?:All )?(Endorsed )?Cunning (?:actions|envoys) give an additional \**Doubt \+?(\d+)\** to Target"),
    # Charnel House: realm-wide, its Doubt rider applies to every player a Piety action gives Doubt. Plague Pit: its Immune Wavering Devotion is owner-only.
    "piety_extra_doubt":   ("clause", "hiwf", r"All Piety actions that give Doubt give an additional \**Doubt \+?(\d+)\**"),
    "wavering_immune":     ("clause", "hiwf", r"Immune Wavering Devotion"),
    "peace_immune":        ("clause", "hiwfs", r"Immune " + re.escape(_IOP)),   # Grand Vizier (Established Cunning): may Oppose Industry Envoys at peace
    # "When your Piety actions give their target Faith, it gains Faith +1 more; when they give Doubt, it gains Doubt +1 more" (Unforgotten Shrine):
    # whole text (the clause split would cut it at the ";"); m[1] Domain, m[2] extra Faith, m[3] extra Doubt — each only where the action gave it
    "basilica_amp":        ("text", "hiwf", r"When your (\w+) actions give their target \**Faith\**, it gains \**Faith \+(\d+)\** more; when they give \**Doubt\**, it gains \**Doubt \+(\d+)\** more"),
    "doubt_backlash":      ("clause", "hiwf", r"Players whose actions targeting you would cause Doubt( \(before modifiers\))? gain Doubt \+(\d+)"),
    "rider_extra":         ("clause", "hiwf", r"^((?:Endorsed )?(\w+) (?:actions|envoys) (?:give|cause) an additional (?:Doubt|Faith)[^.;]*)"),
    "rider_your_extra":    ("clause", "hiwf", r"(Your (\w+) actions cause an additional[^.;]*)"),
    "doubt_all_plus_t":    ("clause", "hiwf", r"(All player actions that cause Doubt are increased by \d+)"),
    "doubt_target_minus_t":("clause", "hiwf", r"(Doubt from (?:(\w+) )?actions targeting you is reduced by \d+[^.;]*)"),
    "doubt_backlash_t":    ("clause", "hiwf", r"(Players whose actions targeting you would cause Doubt(?: \(before modifiers\))? gain Doubt \+\d+)"),
    "cant_target":         ("clause", "hiwf", r"(?:(?:can.t|cannot) be the target of (?:a |an )?(?=[\w ]+? action)|^(?=[\w ]+? actions can.t target you))([\w ]+?) action"),
    # ---- Envoys / actions ----
    "foster_endorsed":     ("clause", "hiwf", r"Endorsed Foster Rebellion (?:instead )?places (?:Bandit Armies with|a Bandit Camp of) (\d+) [Rr]etinues"),
    "grand_vizier_alt":    ("clause", "hiwf", r"(?:Unlocks Grand Vizier which uses your |Players may not target you with Cunning actions if your )(Piety Value|Public Order)"),
    "no_envoy_cost":       ("clause", "hiwf", r"no longer pay cost for (\w+) Envoys"),
    "recoup_envoy":        ("clause", "hiwf", r"(Passed|Endorsed) (\w+) envoys \**Recoup (\d+) Gold"),
    "recoup_on_cunning":   ("clause", "hiwf", r"Whenever another player performs a Cunning action, you may recoup (\d+) gold"),
    # Black Market: m[1] from the player who Extorted or Recouped (once per Extort, i.e. per effect resolving)
    "black_market":        ("clause", "hiwf", r"Whenever another player Extorts or Recoups Gold, Extort (\d+) from that player"),
    # Thieves' Guild: an Extort of m[1]+ (one effect's total) pays Gold m[2]
    "extort_bonus":        ("clause", "hiwf", r"Whenever you Extort (\d+) or more, Gold \+(\d+)"),
    # Pardoner's Hall: each instance of Doubt m[1]+ another player gains (after first-Doubt reductions) pays Gold m[2]
    "doubt_gold":          ("clause", "hiwf", r"Whenever another player gains Doubt \+(\d+) or more, Gold \+(\d+)"),
    # Inquisitorial Palace (trial, Dec 25 2026, designer): Gold m[1] for each other player an action or effect of its owner gives Doubt (what is left after reductions)
    "doubt_gold_own":      ("clause", "hiwf", r"Whenever an action or effect of yours makes other players gain Doubt, Gold \+(\d+) per player"),
    # Rogue Network: every Cunning action (player or Bandit) that Passes Extorts m[1] more from its target
    "cunning_extort_more": ("clause", "hiwf", r"Whenever any player or Bandit performs a Cunning action, it Extorts (\d+) more from its target"),
    # Corsair Haven: non-Trade Partners who receive Trade Income gain Doubt m[1]
    "trade_doubt":         ("clause", "hiwf", r"Whenever (?:a|another) player who isn.t your Trade Partner receives Trade Income, they gain Doubt \+(\d+)"),
    # Outlaw Rookery: in the Extort step, every Bandit Camp in its owner's Province is emptied into their Treasury
    "province_camp_extort":("clause", "hiwf", r"(?:Each Empire Phase|In (?:Spring|Summer|Fall|Winter))[,:] Extort the whole Treasury of every Bandit Camp (?:in|within) your (?:Reach|Province)"),
    # Syndicate Hub (Dec 8 2026): a camp in your Province that Extorts pays you instead of its own Treasury ("you may": always taken)
    "camp_extort_divert":  ("clause", "hiwf", r"Whenever a Bandit Camp (?:in|within) your (?:Reach|Province) Extorts, you may Extort that amount instead"),
    # Outlaw Rookery (Dec 8 2026): you pick the player that Bandit Camps within your Province (and your allies' Territory) act on
    "bandit_choose":       ("clause", "hiwf", r"You may choose the targets of Bandit Camps (?:in|within) your (?:Reach|Province)( & your allies'| & allied Territory)?"),
    "syndicate_camp_extort":("clause", "hiwf",r"Whenever a Bandit Camp (?:in|within) your (?:Reach|Province) Extorts, you Extort the Bandit Camp for half the amount"),
    # Dec 19 2026 (designer): Dark Scriptorium — the opposer gains Doubt
    # Dec 19 2026 (designer): Aristocratic Court — m[1] uses, m[2] gold: 1 of another player's Influence Supports / Opposes an Envoy (their own vote)
    "puppet_vote":        ("clause", "hiwf", r"Intrigue Phase: up to (\w+) times, pay (\d+) Gold to Support or Oppose an Envoy with 1 of another player's unspent Influence"),
    # Dec 19 2026 (designer): Sacred Preceptory — Fear while a Sacred War is active (the enemy takes a Fear check before the first Strikes)
    "fear_sacred":        ("clause", "hiwf", r"While a Sacred War is active, gain Fear"),
    "oppose_doubt":       ("clause", "hiwf", r"Whenever a player Opposes an Envoy of yours, they gain Doubt \+(\d+)"),
    "forge_oppose_extort":("clause", "hiwf", r"Whenever a player Opposes an Envoy of yours, Extort (?:an additional )?(\d+) from them"),   # Dec 3 2026: + Forgery Workshop's "an additional"
    "forge_retry":         ("clause", "hiwf", r"Once per Envoy Phase: attempt another Cunning Envoy if your Cunning Envoy Failed|(?:At the end of the Tally Phase,|Tally Phase end:) if a Cunning Envoy you sent Failed, you may send another Cunning Envoy"),
    # Jewelry Foundry / Polish House / Spice Merchant: m[1] Domain, m[2] Authority; aimed at declaration, target locked at Perform
    # Exposed X keyword: the same effect, Domain from DATA.rulesConst.EXPOSED_DOMAIN, m[1] = X (stacks)
    "exposed":             ("clause", "hiwf", r"^" + re.escape(_EXPOSED) + r" (\d+)$"),
    "envoy_invite":        ("text", "hiwf", r"a player may target you with a (\w+) Envoy\. If they do, that Envoy gains Authority \+(\d+)\. If it Passes or is Endorsed, the action must target you"),
    "whisper_declare":   ("clause", "hiwf", r"Intrigue Phase: choose an Envoy(?:$|\. Its player declares the action and target now)"),
    "envoy_next_fewer":    ("clause", "hiwf", r"send (\d+) fewer Envoys? next turn"),
    # Black Hold (Dec 4 2026): each Winter the closest Settlement of each player bordering the holder pays its tax to the holder (60_map.js blackHoldBy; one per player since Dec 23 2026)
    "bh_drain":            ("clause", "hiwf", r"^In Winter,? Destabilize each bordering player's closest Settlement$"),
    "courier_defer":       ("clause", "hiwf", r"successfully Performed Personal Envoy can be Performed next turn|select a Personal Action you performed this turn"),
    "courier_auth_minus":  ("clause", "hiwf", r"(?:Once per (?:turn|Envoy Phase)(?: before voting)?|(?:In the )?Intrigue Phase): Authority (?:−|-)(\d+) on (?:Target|one) Envoy"),
    "senate_intervene":    ("clause", "hiwf", r"Once per Envoy Phase: before players vote on an Envoy you choose, you may Condemn it if it's an At War player's Envoy, or Endorse it if it's an Ally's Envoy|(?:In the )?Intrigue Phase[,:] you may Condemn an At War player's Envoy or Endorse an Ally's Envoy"),
    # ---- Intrigue / Tally Phase effects (RULES: Envoy Phase steps 3 and 5); kind s = Domain Standing text ----
    "colossus_self":       ("clause", "hiwf", r"(?:In the )?Intrigue Phase[,:] you may support your own (Personal )?(\w+) Envoys"),
    "intrigue_silence":    ("clause", "s", r"(?:In the )?Intrigue Phase[,:] target an Envoy and a player with a lower (\w+) value"),
    "envoy_auth_plus":     ("clause", "s", r"(?:In the )?Intrigue Phase[,:] Authority \+(\d+) on one of your (\w+) Envoys"),
    "tally_support":       ("clause", "s", r"(?:In the )?Tally Phase[,:] you may Support one of your own (\w+) Envoys"),
    "tally_endorse":       ("clause", "hiwf", r"(?:In the )?Tally Phase[,:] you may Endorse one Envoy you sent"),
    "tally_votes":         ("clause", "hiwf", r"You vote in the Tally Phase"),
    "no_alliance":         ("clause", "hiwf", r"(?:can.t|cannot) (?:be in|join) an Alliance"),
    # ---- armies / sieges ----
    "immune_strain_home":  ("clause", "hiwf", r"Armies and Garrisons within your Settlements gain\s+Immune Strained"),
    "immune_strained":     ("clause", "hiwf", r"^Immune Strained$"),
    "immune_strain_siege": ("clause", "hiwf", r"Immune Strained during Lay Siege"),
    "besiege_exempt":      ("clause", "hiwf", r"not affected by .Settlements being Besieged. restrictions"),
    "muster_plus":         ("clause", "hiwf", r"^Muster Limit\s*\+\s?(\d+)"),                     # once, on the combined limit
    "muster_plus_each":    ("clause", "hiwf", r"Each of your Settlements gains Muster Limit\s*\+\s?(\d+)"),   # Garrison: every Settlement, Hamlets too
    "fall_twice":          ("clause", "hiwf", r"^Your Holdings' 'In Fall' Gold is collected twice$"),   # Manor House with NEW_ECON (Dec 23 2026)
    "muster_besieged":     ("clause", "hiwf", r"May Muster an Army in a Settlement under Siege|not affected by .Settlements being Besieged. restrictions"),
    "siege_def_plus":      ("clause", "hiwfs", r"^(?!.*While your Public Order)(?!.*by players with lower).*?Siege Timer\s*\+\s?(\d+)"),
    "siege_def_po":        ("clause", "hiwf", r"While your Public Order is (-?\d+) or higher, Lay Siege actions targeting you have Siege Timer \+(\d+)"),
    "siege_def_lower":     ("clause", "hiwf", r"Lay Siege actions targeting you by players with lower (Piety|Prowess|Cunning|Industry) have Siege Timer \+(\d+)"),   # Papal Palace trial (Dec 25 2026)
    "siege_att_minus":     ("clause", "hiwf", "Siege Timer\\s*[\\-−]\\s?(\\d+)"),
    "siege_ignore_walls":  ("clause", "hiwf", r"Siege Timers ignore ([\w &]+?) Walls"),
    "siege_winter":        ("clause", "hiwf", r"Sieges Increment in Winter|Siege Timers count down in Winter"),
    "siege_double":        ("clause", "hiwf", r"Siege Timers (?:increment|count down) twice each turn"),
    # Sacristy Redoubt: each count-down step of a Siege Timer on the owner's Settlement worsens the sieging Army's Morale by m[1] (Dec 5 2026)
    "siege_fatigue":       ("clause", "hiwf", r"Whenever a Siege Timer against a Settlement you Control counts down, the sieging Army gains Fatigue \+(\d+)"),
    "immune_raze":         ("clause", "hiwf", r"Your Settlements gain Immune Raze"),
    # Fortified Church: the owner's Garrisons are never Fatigued (no Break check, no Fatigue token)
    "immune_fatigue_garrison":("clause", "hiwf", r"Garrisons gain Immune Fatigue"),
    "spoils_always":       ("clause", "hiwf", r"collect the Spoils of War whether you win or lose"),
    "faith_battle_loss":   ("clause", "hiwf", r"Faith \+(\d+) in every Battle where you lose (\d+) or more Retinues"),
    "army_free_province":  ("clause", "hiwf", r"Armies do not pay " + _SUPPLY + r" while in (?:your )?(?:Reach|Province)"),
    "army_free_siege":     ("clause", "hiwf", r"Armies do not pay " + _SUPPLY + r" while laying Siege"),
    "army_upkeep_outside": ("clause", "hiwf", _SUPPLY + r" -(\d+) while not in (?:your )?(?:Reach|Province)"),
    "army_upkeep_home":    ("clause", "hiwf", _SUPPLY + r" -(\d+) while an army is (?:within )?range 0 of (?:controlled settlement|a Settlement you Control)"),
    "danegeld":            ("clause", "hiwf", r"While At War, your Armies (?:(?:with)?in (?:the )?reach of at-war Settlements Extort their upkeep|pay no upkeep in Territory your at-war player controls)"),
    # ---- movement triggers (Toll House, Beacon Towers, False Lights, Fleet Anchorage) ----
    "first_war_blocked":   ("clause", "hiwf", r"The first at-War Army to enter your (?:Reach|Province) each turn gains Blocked"),   # Caravanery (short paths)
    "water_blocked":       ("clause", "hiwf", r"Non-allied Armies that Move onto a Water Territory in your (?:Reach|Province) gain Blocked"),
    # Beachhead Assault keyword (Nov 23 2026): m[1] = the Initiative bonus while on or adjacent to the owner's Harbor's Body of Water
    "beachhead":           ("clause", "hiwf", r"Each Skirmish, your Army gains Initiative \+(\d+) while it is on or adjacent to your Harbor['’]s Body of Water"),
    # sail between waters: the old Fleet Anchorage wording, or the Corsair Fleet keyword's (Body of Water)
    "sail_water":          ("clause", "hiwf", r"If your Army begins a Move (?:on or )?adjacent to a (?:Water Territory|Body of Water), it may end that Move adjacent to any (?:Water Territory connected to it|Territory of that Body of Water)"),
    # "If your Army [of <Retinue>] wins a Battle, it Reinforces N Retinues": m[1] = the Retinue it is limited to (any when absent), m[2] = N
    "win_reinforce":       ("clause", "hiwf", r"If your Army(?: of ([A-Z][\w' -]*?))? wins a Battle, it Reinforces (\d+) Retinues"),
    # "When your Army [of <Retinue>] collects Spoils of War, it Reinforces N Retinues" (Marines line): fires when that Army
    # actually collects Spoils (from a player's Army or from Bandits); m[1] = the Retinue it is limited to, m[2] = N
    "spoils_reinforce":    ("clause", "hiwf", r"(?:When your Army(?: of ([A-Z][\w' -]*?))? collects Spoils of War, it Reinforces |After Spoils of War: \+)(\d+) Retinues"),   # the short form is the board game's (Dec 24 2026)
    # Outrider Intercept Post, board game (Dec 24 2026): each of its Armies regains N Endurance when a Battle ends, up to its full value
    "battle_endurance":    ("clause", "hiwf", r"^After a Battle: Endurance \+(\d+)"),
    # Spoils Wharf (Dec 17 2026): "When you would collect Spoils of War or Sack a Settlement, Extort twice the amount"
    "spoils_double":       ("clause", "hiwf", r"Whenever you would collect Spoils of War or Sack a Settlement, Extort twice the amount"),
    "toll_extort":         ("clause", "hiwf", r"Whenever a non-allied Army ends a (?:Move|Prowess) action (?:in|within) your (?:Reach|Province), Extort (\d+)"),
    "toll_diplomacy":      ("clause", "hiwf", r"when an Army ends a (?:Move|Prowess) action (?:in|within) your (?:Reach|Province),? Perform a Diplomacy action targeting that army.s player"),
    # Beacon Towers (Dec 3 2026): any March action by a player you're at War with lets you perform a Prowess action
    "march_war_act":       ("clause", "hiwf", r"Whenever an at-War player performs a March action, you may (?:immediately )?perform a Prowess action"),
    "beacon_move":         ("clause", "hiwf", r"Whenever a non-allied Army ends a (?:Move|Prowess) action (?:in|within) your (?:Reach|Province), you may immediately perform a (?:Move|Prowess) action"),
    # m[1] = the season it is limited to ("In Spring: …", Caravanery Dec 3 2026), none = every turn
    "beacon_start_move":   ("clause", "hiwf", r"(?:In (Spring|Summer|Fall|Winter):\s*|(?:At the Start of the Empire Phase,|Each Empire Phase:)\s*)you may move one (?:of your Armies|Army) in your (?:Reach|Province) up to its Speed"),
    "start_empire_move":   ("clause", "hiwf", r"(?:At the Start of the Empire Phase,|Each Empire Phase:) you may perform a Move action"),
    "follow_move":         ("clause", "hiwf", r"Once per turn: an Army that performs a Prowess action may perform another"),   # Baggage Train (Nov 27 2026)
    "start_empire_spread": ("clause", "hiwf", r"(?:At the Start of the Empire Phase,|Each Empire Phase:) you may perform an Endorsed Spread Truth"),
    # High Quartermaster (Sovereign Prowess): one of your Armies, anywhere, gains N Retinues of its type (no cost or Muster Timer, up to its cap)
    # High Quartermaster (Sovereign Prowess, Dec 2 2026): Muster pays the Army's Supply after every flat Supply -X (never below 0)
    "muster_supply_cut":   ("clause", "hiwfs", r"Supply -X also lowers your Muster cost"),
    "start_reinforce":     ("clause", "hiwfs", r"(?:At the Start of the Empire Phase,|Each Empire Phase:) one of your Armies Reinforces (\d+) Retinues"),
    # Cipher Chamber: "choose one" of the two each Empire Phase (the board offers both until one is used)
    "cipher_block_army":   ("text", "hiwf", r"(?:At the Start of the Empire Phase,?|Each Empire Phase:) one army gains Blocked"),
    "cipher_timer_plus":   ("text", "hiwf", r"(?:Each Empire Phase: |, or )one active Timer \+(\d+)"),
    "cipher_choose_one":   ("text", "hiwf", r"(?:At the Start of the Empire Phase,|Each Empire Phase:) one army gains Blocked, or "),
    # Keep: every Muster is hurried once (the Muster Timer -1, the Army gains up to the combined muster limit at once)
    "muster_rush":         ("clause", "hiwf", r"When you Muster, (?:reduce the Muster Timer by 1 and )?immediately gain Retinues equal to the combined muster limit"),
    # ---- Public Order / Faith / Doubt ----
    "po_cap":              ("clause", "hiwf", r"Public Order can.t exceed (-?\d+)"),
    "po_floor":            ("clause", "hiwf", r"Public Order would ever be less than (-?\d+),? set it to (-?\d+)"),
    "immune_war_weariness":("clause", "hiwf", r"Immune War Weariness"),
    "immune_po_band":     ("clause", "hiwfs", r"Immune (Shaken|Indecisive|Aimless|Impoverished|Rebellious)$"),   # one Public Order band: Grand Vizier (Dec 25 2026)
    "immune_state_of_alarm":("clause", "hiwfs", r"Immune State of Alarm"),   # Warlord (Established Prowess)
    "immune_mounting_panic":("clause", "hiwf", r"Immune Mounting Panic"),
    "no_capture_doubt":    ("clause", "hiwfs", r"You don.t gain Doubt from Capturing a Settlement"),   # Dec 24 2026: Imperial Palace (was Immune Imperial Overstretch)
    "immune_invasion":     ("clause", "hiwf", r"Immune Invasion"),
    "immune_local_unrest": ("clause", "hiwf", r"Immune Local Unrest"),
    "immune_doubt":        ("clause", "hiwf", r"^Immune Doubt$"),   # Dec 21 2026: Inquisitorial Palace (Bandits off) gains no Doubt   # Rogue Network (Dec 3 2026)
    # Baggage Train: your Armies never have Blocked (Siege, Sack, Sabotage, Cipher Chamber, a condemned Prowess Envoy)
    "immune_blocked":      ("clause", "hiwf", r"^(?:Gain |Your Armies gain )?Immune Blocked"),
    "fd_per_empire":       ("clause", "hiwf", r"^(?:[^:]+:\s*)?(?:Gain )?(Faith|Doubt) \+(\d+) (?:per|each) Empire Phase$"),
    "sacred_war_each":     ("clause", "hiwf", r"Each other player gains (Doubt|Faith) \+(\d+) (?:per|each) Empire Phase per Sacred War you.re on"),
    "border_fd":           ("clause", "hiwf", r"Each bordering player gains (Doubt|Faith) \+(\d+)"),
    "faith_war":           ("clause", "hiwf", r"Faith \+(\d+) while (not )?at War"),
    "faith_sacred_war":    ("clause", "hiwf", r"(?:While a Sacred War is active, gain (\d+) Faith during each Empire Phase|Faith \+(\d+) while a Sacred War is active)"),
    "faith_per_war":       ("clause", "hiwf", r"Faith \+(\d+) for every player you.re At War with"),
    "faith_per_standing":  ("clause", "hiwf", r"Faith \+(\d+) per (Rising|Established|Sovereign) Standing"),   # University (Dec 16 2026): each Domain at that Standing or higher
    "faith_per_army":      ("clause", "hiwf", r"Faith \+(\d+) per Army(?! with)"),   # Castle Hall (Dec 18 2026): every Army you have (with Companies; not Garrisons)
    "faith_army_inside":   ("clause", "hiwf", r"Faith \+(\d+) per Army within (?:its |this )?Settlement"),   # Castle Hall (Dec 4 2026): your Armies inside its Settlement
    # Inn (Dec 8 2026): all Inn Faith a player gains in a turn (own Inn + Trade Partners' Inns) together, at most m[1]
    "inn_faith_cap":       ("clause", "hiwf", r"Faith from Inns is capped at \+(\d+) per player each turn"),
    "trade_partner_faith": ("clause", "hiwf", r"Faith \+(\d+) per Trade Partner with Craft (\d+)\+, and (?:each of those partners gains|those Trade Partners gain) Faith \+(\d+)"),
    # ---- economy ----
    "gold_per_craft":      ("clause", "hiwf", r"(?:In (?:Spring|Summer|Fall|Winter)[,:]\s*)?(?:Gain \+?|Gold \+)(\d+)(?: gold)? per (?:total )?Craft"),   # Dec 20 2026: may name its Season (Crossroads Market: In Spring)
    # Esteemed Bank: "In Spring: Gold +1000 per 10000 in Treasury" — m[1] gold per m[2] in the Treasury; an "In <Season>:" lead pays in that Season only (else with Holding Income)
    "gold_per_treasury":   ("clause", "hiwf", r"(?:In (?:Spring|Summer|Fall|Winter)[,:]\s*)?(?:Gain \+?|Gold \+)(\d+)(?: gold)? per (\d+)(?: gold)? in (?:your )?Treasury"),
    # Exalted Basilica / Serfdom: "Gain +300 per Faith", "Gain +500 per Doubt" — m[1] gold per m[2] gained, whenever gained;
    # "per Influence" pays on the turn's Influence total each Empire Phase, every Season (designer, Dec 22 2026)
    "gold_per_fd":         ("clause", "hiwf", r"(?:Every Season: |Whenever you gain (?:Faith|Doubt), )?(?:Gain \+?|Gold \+)(\d+)(?: gold)? per (Faith|Doubt|Influence)$"),
    "partner_craft":       ("clause", "hiwf", r"(?:Trade Partners|Players who trade with you) gain Craft \+(\d+)"),
    "trade_extra":         ("clause", "hiwf", r"count as (?:Trading with an additional|having) (\d+) (?:more Trade Partners|players?)"),
    "trade_mult":          ("clause", "hiwf", r"generate (thrice|twice) as much for yourself"),
    "trade_rate":          ("clause", "hiwf", r"collect \+?(\d+) per Craft rather than the usual \+?(\d+)"),   # Dec 20 2026: The Center of Commerce (Trade Income x new/usual)
    "trade_rate_partner":  ("clause", "hiwf", r"Your Trade Partners do the same for their Trade Income from their Trade Agreement with you"),   # Dec 20 2026: the holder's rate on each partner's Agreement with the holder
    "trade_no_roads":      ("clause", "hiwf", r"may trade without Dirt Roads|^Can Trade$"),
    "trade_border":        ("clause", "hiwf", r"may trade so long as (?:your border touches|you border) another player"),
    "loan_terms":          ("clause", "hiwf", r"loan money to (Trade Partners|another player) at (\d+) per (\d+)\s*/\s*turn interest\s*\(minimum (\d+)\)"),
    "loan_default":        ("clause", "hiwf", r"^on Default:\s*(?:Perform |you may )?(.+)$"),
    "loan_once":           ("clause", "hiwf", r"(?:Once per (turn|Empire Phase)|In (Spring|Summer|Fall|Winter))[,:]? (?:you )?may loan money"),
    "tithe_lower":         ("clause", "hiwf", r"(?:In (?:Spring|Summer|Fall|Winter)[,:]\s*(?:you may perform )?)?Tithe (?:on )?each other player with lower ((?:Piety|Prowess|Cunning|Industry|Public Order)(?: or (?:Piety|Prowess|Cunning|Industry|Public Order))?)"),
    "tithe_all":           ("clause", "hiwf", r"(?:In (?:Spring|Summer|Fall|Winter)[,:]\s*(?:you may perform )?)?Tithe (?:on )?each other player$"),   # Papal Palace, trial RENOWN_PAPAL_LINE (Dec 25 2026)
    "extort_half_trade":   ("clause", "hiwf", r"Extort half of Trade Income from players who (?:don.t trade with you|aren.t your Trade Partners)"),
    # m[1] gold, m[2] "non-allied " when only non-allies pay, m[3] the value compared (Treasury, a Domain, Public Order)
    "extort_lower_treasury":("clause", "hiwf", r"Each Empire Phase[,:]? Extort (\d+) from each (non-allied )?player with a lower (Treasury|Piety|Prowess|Cunning|Industry|Public Order)(?: value)?"),
    # Diplomacy Phase (PHASE_REFORM): Embassy makes one Diplomacy action fail; Aristocratic Court Extorts both parties of others' actions
    "embassy_fail":        ("clause", "hiwf", r"Once per Diplomacy (?:step|Phase)[,:] you may cause a (?:Diplomacy|Sign Treaty) action to fail"),
    "diplo_extort":        ("clause", "hiwf", r"Whenever another player performs a Diplomacy action targeting another player, Extort (\d+) from both players"),
    # Aristocratic Court: m[1] outcome word (Endorsed / Passed, default Passed), m[2] Domain
    # "In Spring: you may perform Foster Rebellion" (Outlaw Rookery, Dec 6 2026): once that Season's Empire Phase; m[1] Season, m[2] outcome, m[3] the action
    # Outlaw Rookery (Dec 8 2026): once in that Season's Empire Phase, a new Bandit Camp on an open Territory of your own Outlaw Country
    "season_place_camp":   ("clause", "hiwf", r"^In (Spring|Summer|Fall|Winter)[,:] you may place a Bandit Camp in your Outlaw Country$"),
    # Inquisitorial Palace (Dec 10 2026): once in that Season's Empire Phase, remove any one Bandit Camp, then gain Faith +m[2]
    "season_remove_camp":  ("clause", "hiwf", r"^In (Spring|Summer|Fall|Winter)[,:] you may remove one Bandit Camp, then gain Faith \+(\d+)$"),
    "camp_treasury_lost":  ("clause", "hiwf", r"^Its Treasury is lost$"),
    "empire_build":        ("clause", "hiwf", r"^Each Empire Phase[,:] you may perform an? (Build|Repair|Expand) action$"),   # Serfdom (Dec 24 2026): one more, beside the Era's
    "empire_build_band":   ("clause", "hiwf", r"^Each Empire Phase[,:] [Ww]hile ([A-Z][a-z]+(?: [A-Z][a-z]+)?), you may perform an? (Build|Repair|Expand) action$"),   # Absolving Seminary (trial, Dec 26 2026): the same, while that Public Order band is active
    # Syndicate Hub (trial RENOWN_ROOKERY, Dec 26 2026): Holdings its owner Razes (the action, or a Sack) take Repair Timer m[1]
    "raze_repair":         ("clause", "hiwf", r"^The Repair Timer of Holdings you Raze is (\d+)$"),
    "season_action":       ("clause", "hiwf", r"^In (Spring|Summer|Fall|Winter)[,:] (?:you may )?perform (?:an? )?(?:(Endorsed|Passed) )?([A-Z][A-Za-z' ]*[a-z])$"),
    "ep_action":           ("clause", "hiwf", r"Each Empire Phase[,:] perform an? (?:(Endorsed|Passed) )?(Diplomacy|Prowess|Cunning|Piety|Industry) action"),
    "extort_target_faith": ("clause", "hiwf", r"Targets of Extort from (.+?) gain Faith \+(\d+)"),
    "no_sally_forth":     ("clause", "hiwf", r"Settlements you Siege can.t Sally Forth"),
    # ---- Presence (Commanding Presence): Settlements via Garrison; Keep: Presence +N on those Settlements; Armies always ----
    "settlement_presence": ("clause", "hiwf", r"Your Settlements (?:have|gain (?:Garrisons & )?)Presence"),
    "presence_plus":       ("clause", "hiwf", r"^Presence \+(\d+)$"),
    # ---- bandits ----
    # m[1] set when Bandit Armies are redirected too; m[2] where: your Outlaw Country (Smuggler's Nook) or your Province (Outlaw Rookery)
    "bandit_redirect":     ("clause", "hiwf", r"Bandit Camps( and Armies)? (in your Outlaw Country|(?:in|within) (?:your )?(?:Reach|Province)) don.t target you and instead target another player at random"),
    "bandit_cunning_auth": ("clause", "hiwf", r"Both Bandit Camps & you have (?:Authority|Influence) \+(\d+) on (?:Personal )?Cunning Envoys"),
    # ---- direct text readers (whole text of one source kind) ----
    "first_doubt":         ("text", "h", r"first\s+(?:(one|two|three|four|five|\d+)\s+)?\**Doubt\**\s+(?:gained\s+)?(?:(?:per|each) turn|each Empire Phase) reduced by (\d+)|reduce the first instance of Doubt[^.;]*?by (\d+)"),
    "extort_slot":         ("craw", "h", r"^\s*(?:In (?:Spring|Summer|Fall|Winter)[,:]\s*)?Extort\s*(\d+)(\s+twice)?\.?\s*$"),
    "no_upkeep_tier":      ("all", "h", r"No " + _COST + r" on (\w+) Infrastructure"),
    "tax_plus":            ("clause", "hiwf", r"^Tax\s*([+\-−])\s?(\d+)$"),   # keyword Tax +X / Tax -X (Dec 4 2026): each tax-paying Settlement
    "po_immune":           ("text", "h", r"Immune all Public Order effects"),
    "po_band_double":      ("text", "h", r"^(.+?) effects are doubled for all players"),
    "immune_uprising":     ("text", "h", r"Immune Uprising"),
    "fd_others_without":   ("text", "h", r"(?:In (Spring|Summer|Fall|Winter): )?each other player without (?:an? )?([^.;]+?) gains (Faith|Doubt)\s*\+(\d+)"),
    "fd_per_treaty":       ("text", "h", r"Other non-vassal players gain (Faith|Doubt)\s*\+(\d+) per Signed Treaty with you besides Peace"),
    "ep_lower":            ("text", "hM", r"Each Empire Phase[,:] each (?:other )?non-allied player with a lower (\w+) value gains (Faith|Doubt)\s*\+(\d+)"),
    "build_timer":         ("all", "hiwM", "Build Timer\\s*([+\\-−])\\s?(\\d+)"),
    "repair_timer":        ("all", "hiwM", "Repair Timer\\s*([+\\-−])\\s?(\\d+)"),
    "reach_plus":          ("text", "hMF", r"Reach\s*\+\s*(\d+)"),
    "reach_plus_rec":      ("json", "iw", r"Reach\s*\+\s*(\d+)"),
    "reach_plus_standing": ("clause", "s", r"^(?:Each Settlement gains )?Reach \+(\d+)(?: & Siege Timer \+\d+)?$"),   # Grand Architect, Titan of Industry (Dec 25 2026; "Each Settlement gains": REACH_LOCAL)
    "garrison":            ("text", "i", r"Your Settlements gain Garrisons"),
    # March-Tower: in place of a Move, one of your Garrisons Battles a non-allied Army within its Settlement's Presence
    # Dec 19 2026 (designer): March-Tower: your Garrisons may Intercept (and Intercept Bandit Camps)
    "garrison_intercept":  ("text", "i", r"Your Garrisons may Intercept"),
    "garrison_icpt_camps": ("text", "i", r"may Intercept Bandit Camps"),
    "garrison_battle":     ("text", "i", r"Instead of performing a (?:Move|Prowess) action, you may have a Garrison Battle a Bandit Camp, Bandit Army, or an Army you're At War with within its Presence"),
    "muster_field":        ("text", "i", r"Can Muster"),
    "shipyard":            ("text", "hi", r"Water Territory treated as Grassland|Move over Water as if it were Grassland"),
    "bridges":             ("text", "hi", r"cross Water Territory at full movement (?:in|within) (?:your )?(?:Reach|Province)"),
    # ---- faction mechanic as written ----
    "ignore_terrain":      ("text", "F", r"ignore all (?:negative )?terrain Speed modifiers"),
    "fac_type_bonus":      ("text", "f", r"Your ([\w &,]+?) (?:Pursuits|Holdings) have Craft \+(\d+)( and cost no " + _COST + r")?"),
    "fac_dom_bonus":       ("text", "f", r"Your (?:Pursuits|Holdings) (?:which|that) require (\w+)(?: Standing)? have Craft \+(\d+)( and cost no " + _COST + r")?"),
    "occupy_tax":          ("text", "F", r"to collect taxes[^.]*end your turn inside it"),
    "morale_cap":          ("text", "F", r"Morale can't be modified beyond (\d+)\+"),
    "raw_noclaim":         ("text", "F", r"Raw Material\s+\w+\s+(?:in|within) (?:your )?Reach are always active"),
    "royal_marriage":      ("text", "F", r"While in that Alliance, each member gains Faith \+(\d+) and (?:\+(\d+) Influence|Influence \+(\d+)) (?:per turn|each Empire Phase)"),
    "mountain_grass":      ("text", "F", r"treat mountain Territory as grassland for movement"),
    "war_on_you_doubt":    ("text", "F", r"When a player Declares War on you, that player and their allies gain Doubt \+(\d+)"),
    "raze_extort":         ("text", "F", r"When a Raze action targets you, Extort (\d+) from the attacker"),
    "trade_gate":          ("text", "F", r"No player may trade unless they first hold a Trade Agreement with you(, or are At War with you)?"),
    "build_edict":         ("text", "F", r"When a player builds an? ([\w ]+?), you must (\w+) it as an Edict"),
    "ally_cant":           ("text", "F", r"You \(and your Alliance\) can.t perform ([\w ]+?) actions"),
    "cant_on_you":         ("text", "F", r"Other players can.t perform ([\w ]+?) on you"),
    "no_renown_into":      ("text", "F", r"(?:can.t|cannot) put (?:Renown|Domain Points) into (\w+)"),
    "domain_max":          ("text", "F", r"(?:nor|can.t|cannot) have more than (\d+) in (\w+)"),
    "duke_war":            ("text", "F", r"When a player Declares War on the Duke"),
    # ---- Heritages added 2026-11 (final_cut False) ----
    "pillage_peace":       ("text", "F", r"You may Pillage while not At War"),
    "settle_late":         ("text", "F", r"You place your starting Town after every other player has placed theirs"),
    "max_armies":          ("text", "F", r"You must always have the maximum number of Armies; while you don.t, you must send all of your Prowess Envoys"),
    "tribute_shield":      ("text", "F", r"(?:At the Start of the Empire Phase,|Each Empire Phase:) you may give another player (\d+) gold\. If you do, that player can.t target you with ([\w ]+?) actions this turn unless they pay you (\d+)"),
    "swap_tactic":         ("text", "F", r"you may swap your Tactic with your opponent.s"),
    "capture_destroy":     ("text", "F", r"When you Capture a Settlement, you may instead destroy it"),
    "doubt_buyout":        ("text", "F", r"a player who would gain Doubt from it may instead give you (\d+) gold"),
    "doubt_for_extort":    ("text", "F", r"(?:Each Empire Phase|In (?:Spring|Summer|Fall|Winter))[,:] you may gain Doubt \+(\d+)\. If you do, Extort (\d+) from each other player"),
    "cant_send_envoy":     ("clause", "hiwf", r"can.t send (\w+) Envoys"),
    "muster_set_each":     ("clause", "hiwf", r"Each of your Settlements has a Muster Limit of (\d+)"),
    "faith_full_army":     ("clause", "hiwf", r"Each Empire Phase[,:] gain Faith \+(\d+) per Army with (\d+) Retinues"),
    "faith_first_improve": ("clause", "hiwf", r"Faith \+(\d+) the first time you perform an Improve action"),
    "piety_influence_next":("clause", "hiwf", r"Whenever you perform a Piety action, gain Influence \+(\d+) next Empire Phase"),
    "cunning_act_faith":   ("clause", "hiwf", r"Whenever you perform a Cunning [Aa]ction, gain Faith \+(\d+)"),   # Smuggler's Nook (Dec 3 2026)
    "extort_reduce":       ("clause", "hiwf", r"Whenever you are the target of an Extort, reduce the Extort amount by (\d+)"),   # Forgotten Catacombs (Dec 3 2026)
    "convert_rising":      ("clause", "hiwf", r"You may Convert at Rising Piety"),
    # Concordant Archlavra (trial RENOWN_ARCHLAVRA, Dec 25 2026): each time another player's Public Order falls to m[1] its owner may Extort m[2] (the target gains Faith +m[3]) or perform Convert on them
    "fall_choice":         ("clause", "hiwf", r"^Whenever another player.s Public Order falls to (-\d+), you may choose one: Extort (\d+) from them and they gain Faith \+(\d+), or perform Convert targeting them$"),
    "no_convert_doubt":    ("clause", "hiwfs", r"You don.t gain Doubt from Converting a Settlement"),
    "convert_immune":      ("clause", "hiwf", r"Immune Convert|Convert actions can.t target you"),
}

# ---- once-per / "may" tracker rows (the board's Once-per card) ----
ONCE_RE = re.compile(r"\b(?:Once\s*/\s*turn|Once per turn|Once per game|Once per \w+ Phase|\d+x\s*(?:/\s*turn|per \w+ Phase|in the \w+ Phase)|Up to (?:\w+) times (?:per turn|per \w+ Phase|in the \w+ Phase)|Each turn|Every turn|Every Skirmish|At the Start of the Empire Phase|Each Empire Phase(?=: one Army))\b|\bmay\b(?!\s+not)", F)
ONCE_AUTO = re.compile(REG["siege_double"][2] + "|" + REG["first_doubt"][2] + "|" + REG["forge_retry"][2] + "|" + REG["puppet_vote"][2], F)   # clauses the board applies or prompts itself: no Once-per tracker row
# "3x in the Intrigue Phase: exchange 500 gold for Influence +1" (old Grand Tournament) or
# "Up to three times in the Intrigue Phase: spend 2000 gold for Influence +1" (Aristocratic Court, Dec 17 2026); m[1] is always digits
XCH_RE = re.compile(r"(?:(\d+)x|Up to (\w+) times)\s*(?:/\s*turn|per turn|per \w+ Phase|in the \w+ Phase):?\s*(?:exchange|spend) (\d+) gold for (?:(\d+) Influence|Influence \+(\d+))", F)
_NUMW = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "twice": "2"}
def _xch(m):   # [whole, times, gold, n Influence, Influence +n]: the shape the board's exchange reads
    t = m.group(1) or _NUMW.get((m.group(2) or "").lower(), m.group(2))
    return [m.group(0), t, m.group(3), m.group(4), m.group(5)]
CANT_RE = re.compile(r"(?:can.t|cannot)\s+(.+?)(?=,?\s+and\s+(?:you\s+)?(?:can.t|cannot)\b|$)", F)
CANT_SKIP = re.compile(r"^(?:be the target|be in an Alliance|pursue|build|equip|use shields|gain Immune|exceed|refuse|choose|vote|be modified|be Razed)|\bon you$|^target you\b", F)   # "X actions can't target you" restricts other players, not you
# A clause's leading timing label (renown_data.TIMING_LABELS; e.g. "Intrigue Phase: "), optionally after a Standing name
TIMING_LEAD = re.compile(r"^(?:Each Empire Phase|Once per \w+ Phase|Intrigue Phase|Tally Phase(?: end)?): ", F)
SP_RE = re.compile("Speed\\s*([+\\-−])\\s?(\\d+)", F)


def once_phase(c):
    if re.search(r"\bOnce per turn\b", c, F): return "turn"
    m = re.search(r"per (\w+) Phase|At the (Start) of the Empire Phase|\bin the (\w+) Phase\b|(?:^|: )(Intrigue|Tally) Phase(?: end)?:|Each (Empire) Phase:", c, F)
    if not m: return ""
    return m.group(1).lower() if m.group(1) else m.group(3).lower() if m.group(3) else m.group(4).lower() if m.group(4) else "empire"


PHASES = ("empire", "council", "envoy", "intrigue", "tally", "battle", "rest")


def window_of(c):
    """Timing window of one clause: {win, lim, may, trig, envoy, scope} (empty strings when the clause has none).
      win   start-empire | empire | council | envoy | battle | rest | turn (any phase, resets each turn) | game | skirmish
      lim   once | Nx | each
      trig  the condition after Whenever / When / If / Before / After (up to the comma)
      scope Envoy predicate: personal | council | '' (the clause names Envoys without either)"""
    w = {"win": "", "lim": "", "may": bool(re.search(r"\bmay\b(?!\s+not)", c, F)), "trig": "", "envoy": bool(re.search(r"\benvoys?\b", c, F)), "scope": ""}
    if re.search(r"\bOnce per game\b", c, F): w.update(win="game", lim="once")
    elif re.search(r"\bAt the Start of the Empire Phase\b|\bEach Empire Phase: (?:you may|one Army|choose)", c, F): w.update(win="start-empire", lim="each")
    elif re.search(r"\bOnce per turn\b|\bOnce\s*/\s*turn\b", c, F): w.update(win="turn", lim="once")
    else:
        m = re.search(r"\b(\d+)x\s*/\s*turn\b", c, F)
        if m: w.update(win="turn", lim=m.group(1) + "x")
        else:
            m = re.search(r"\b(Once|\d+x) per (\w+) Phase\b", c, F)
            if m and m.group(2).lower() in PHASES: w.update(win=m.group(2).lower(), lim="once" if m.group(1).lower() == "once" else m.group(1).lower())
            # Intrigue / Tally: Envoy Phase steps that happen once, so an effect placed in one is once unless it says Nx
            elif re.search(r"\b(?:in|during|at the (?:start|end) of) the (?:Intrigue|Tally) Phase\b|(?:^|: )(?:Intrigue|Tally) Phase(?: end)?:", c, F):
                n = re.search(r"\b(\d+)x in the (?:Intrigue|Tally) Phase\b", c, F)
                w.update(win=re.search(r"\b(Intrigue|Tally) Phase\b", c, F).group(1).lower(), lim=n.group(1) + "x" if n else "once")
            elif re.search(r"\bEach turn\b|\bEvery turn\b|\bper turn\b", c, F): w.update(win="turn", lim="each")
            elif re.search(r"\bEvery Skirmish\b", c, F): w.update(win="skirmish", lim="each")
            else:
                m = re.search(r"\b(?:each|per|every) (\w+) Phase\b|\bin the (\w+) Phase\b|\bduring the (\w+) Phase\b", c, F)
                ph = m and (m.group(1) or m.group(2) or m.group(3) or "").lower()
                if ph in PHASES: w.update(win=ph, lim="each")
    m = re.search(r"\b(?:Whenever|When|If|Before|After)\b\s+([^,:]+)", c, F)
    if m: w["trig"] = m.group(1).strip()
    if w["envoy"]:
        if re.search(r"\bPersonal (?:\w+ )?(?:Actions?|Envoys?)\b|\bnon-Council Envoys?\b", c, F): w["scope"] = "personal"
        elif re.search(r"\bCouncil (?:Envoys?|Phase)\b|\bsent during the Council Phase\b", c, F): w["scope"] = "council"
        # no predicate, but limited to one Phase: Envoy Phase = Personal Envoys, Council Phase = Council Envoys
        elif w["win"] in ("envoy", "intrigue", "tally"): w.update(scope="personal", implied=True)
        elif w["win"] == "council": w.update(scope="council", implied=True)
    return w


def _clauses(text, trim=True):
    out = []
    for c in SPLIT.split(text or ""):
        out.append(c.strip() if trim else c)
    return out


def _groups(m):
    return [m.group(0)] + [m.group(i) for i in range(1, (m.re.groups or 0) + 1)]


def kw_expand(ns, text):
    """"gain <keyword>" -> the keyword's rule (renown_data HOLDING_KEYWORDS), so patterns match a keyword as they match its
    rule written out. parity_efx.js does the same with DATA.kwRules."""
    t = text or ""
    if callable(ns.get("expand_immune_lists")): t = ns["expand_immune_lists"](t)   # Dec 20 2026: "Immune A, B & C" (parity_efx.js does the same)
    for k, rule in (ns.get("HOLDING_KEYWORDS") or {}).items():
        r = str(rule).rstrip(". ")
        t = re.sub(r"\bgains?\s+" + re.escape(k) + r"\b", lambda m: r, t, flags=F)
        t = re.sub(r"(^|;\s*)" + re.escape(k) + r"(?=\s*\.?\s*(?:;|$))", lambda m: m.group(1) + r, t, flags=F)   # the keyword on its own (Dec 22 2026)
    return t


def sources(ns, records, infra, wonders, strip_md):
    """[(key, name, kind, text)] in the order the board reads them (Holding keywords expanded, see kw_expand)."""
    out = []
    X = lambda t: kw_expand(ns, t)
    for n, r in records.items():
        out.append(("h:" + n, n, "h", X(r.get("innate_raw") or "")))
        if r.get("mastery_raw"): out.append(("hm:" + n, n, "hm", X(r.get("mastery_raw") or "")))
    for n, r in infra.items(): out.append(("i:" + n, n, "i", X(r.get("effect_raw") or "")))
    for n, r in wonders.items(): out.append(("w:" + n, n, "w", X(r.get("effect_raw") or "")))
    for n, v in {**(ns.get("FACTIONS") or {}), **(ns.get("DEPRECATED_FACTIONS") or {})}.items():   # deprecated: saved games still read them
        mech = X(str(v.get("mechanic") or ""))
        if not mech: continue
        out.append(("f:" + n, n, "f", mech.replace("**", "")))
        out.append(("F:" + n, n, "F", mech))
    for d, v in (ns.get("DOMAIN_BOARD") or {}).items():
        if isinstance(v, dict):
            for t, x in v.items():
                if isinstance(x, str) and t in ("Rising", "Established", "Sovereign"):
                    out.append(("s:%s:%s" % (d, t), x.split(":")[0].strip(), "s", x))
    return out


def _speed_rows(text, fac=False):
    """Speed clauses as the board's speedOf scanned them: {c, v, k (startProv|others|season|cond|plain), s, yp, en, na}"""
    t = str(text or "").replace("**", "")
    if fac: t = re.sub(r"don.t gain Speed[^.;]*", "", t, flags=F)
    rows = []
    for c in re.split(r"[;.]\s*", t):
        m = SP_RE.search(c)
        if not m: continue
        v = (1 if m.group(1) == "+" else -1) * int(m.group(2))
        r = {"c": c, "v": v, "yp": bool(re.search(r"your (?:Reach|Province)", c, F)), "en": bool(re.search(r"Enemy", c, F)), "na": bool(re.search(r"non-allied", c, F))}
        if re.search(r"start a (?:Move|Prowess) action (?:in|within) (?:your )?(?:Reach|Province)", c, F): r["k"] = "startProv"
        elif re.search(r"your (?:Reach|Province)|non-allied|Enemy", c, F): r["k"] = "others"
        else:
            ms = re.search(r"in (Spring|Summer|Fall|Winter)", c, F)
            if ms: r.update(k="season", s=ms.group(1))
            elif re.search(r"\b(while|if|when)\b", c, F): r["k"] = "cond"
            else: r["k"] = "plain"
        rows.append(r)
    return rows


def build_efx(ns, records, infra, wonders, strip_md):
    """DATA.efx: {source key: {id: hits}} plus per-clause rows: _once (tracker), _cant (restrictions), _sp / _spo (Speed),
    _win (every clause with a timing window or an Envoy mention: [clause, window])."""
    comp = {k: (sc, kinds, re.compile(p, F)) for k, (sc, kinds, p) in REG.items()}
    recs = dict(infra); recs.update(wonders)
    efx = {}
    for key, name, kind, text in sources(ns, records, infra, wonders, strip_md):
        e = {}
        for rid, (sc, kinds, rx) in comp.items():
            if {"hm": "M"}.get(kind, kind) not in kinds: continue
            hits = []
            if sc == "clause":
                for c in _clauses(text):
                    m = rx.search(c)
                    if m: hits.append(_groups(m))
            elif sc == "craw":
                for c in _clauses(text, trim=False):
                    m = rx.search(c)
                    if m: hits.append(_groups(m))
            elif sc == "text":
                m = rx.search(text)
                if m: hits.append(_groups(m))
            elif sc == "all":
                hits = [_groups(m) for m in rx.finditer(text)]
            elif sc == "json":
                m = rx.search(json.dumps(recs.get(name, {}), ensure_ascii=False, separators=(",", ":")))
                if m: hits.append(_groups(m))
            if hits: e[rid] = hits
        if kind in "hiwf":
            once, cant = [], []
            for c in _clauses(text):
                if c and ONCE_RE.search(c) and not ONCE_AUTO.search(c):
                    i = ONCE_RE.search(c).start(); cm = c.rfind(", ", 0, i + 2)
                    lm = TIMING_LEAD.match(c)   # a leading "Intrigue Phase: " cuts like the old "In the Intrigue Phase, "
                    if lm and lm.end() <= i and lm.end() - 2 > cm: cm = lm.end() - 2
                    cc = c[cm + 2:] if cm > 0 else c
                    x = XCH_RE.search(cc)
                    once.append({"c": cc, "ph": once_phase(cc), "game": bool(re.search(r"Once per game", cc, F)),
                                 "x": _xch(x) if x else None, "w": window_of(cc), **({"full": c} if cc != c else {})})   # full: the whole clause (board shows it)
            for cl in _clauses(text, trim=False):
                for m in CANT_RE.finditer(cl):
                    if not CANT_SKIP.search(m.group(1)): cant.append(m.group(1))
            if once: e["_once"] = once
            if cant: e["_cant"] = cant
        if kind == "s":   # Standing: once-per rows only where the clause names its window ("Once per Envoy Phase"), name prefix dropped
            body = text.split(":", 1)[1] if ":" in text else text
            once = [{"c": c, "ph": once_phase(c), "game": bool(re.search(r"Once per game", c, F)), "x": None, "w": window_of(c)}
                    for c in _clauses(body) if c and re.search(r"\bOnce per\b", c, F) and once_phase(c)]
            if once: e["_once"] = once
        if kind in ("h", "i", "w"):   # Dec 4 2026: Wonders too (Colossus Speed +2 was never applied)
            sp = _speed_rows(text)
            if sp: e["_sp"] = sp
        if kind == "F":
            sp = _speed_rows(text, fac=True)
            if sp: e["_sp"] = sp
            spo = _speed_rows(text)
            if spo: e["_spo"] = spo
        if kind in "hiwfs":
            wins = [[c, window_of(c)] for c in _clauses(text) if c]
            wins = [x for x in wins if x[1]["win"] or x[1]["envoy"]]
            if wins: e["_win"] = wins
        if e: efx[key] = e
    return efx


def envoy_window_review(ns, records, infra, wonders, strip_md):
    """ENVOY_WINDOW_REVIEW.md rows: every clause that names Envoys, with its window and its Personal / Council predicate.
    A clause with no predicate covers Council Envoys (Council Phase) and Personal Envoys (Envoy Phase)."""
    efx = build_efx(ns, records, infra, wonders, strip_md)
    label = {"h": "Holding", "i": "Infrastructure", "w": "Wonder", "f": "Faction", "s": "Standing"}
    rows = []
    for key, e in efx.items():
        kind, _, name = key.partition(":")
        if kind not in label: continue
        for c, w in e.get("_win", []):
            if not w["envoy"]: continue
            issue = ""
            if not w["scope"] and w["win"] in ("council", "envoy"):
                issue = "names a Phase but no Personal / Council predicate: Envoys of the other Phase are out of reach"
            elif not w["scope"] and not w["win"]:
                issue = "no window: applies in both Council and Envoy Phases"
            rows.append({"kind": label[kind], "name": name if kind != "s" else key[2:].replace(":", " "), "clause": c,
                         "window": w["win"] or "-", "limit": w["lim"] or "-", "scope": (w["scope"] + (" (by Phase)" if w.get("implied") else "")) or "-", "issue": issue})
    return rows
