# renown_data — single source of truth (CSV/0.4.8 branch, card-verified)
# Edit THIS file; equipment.csv, cards, and docs are generated from it.
import os as _os
# The board game version has its own file, renown_data_boardgame.py (Dec 23 2026): with RENOWN_GAME=boardgame every `import renown_data` gets
# that one instead. A change meant for both versions is made in both files.
if _os.environ.get("RENOWN_GAME") == "boardgame" and __name__ in ("renown_data", "renown_data_d10"):
    import sys as _sys, renown_data_boardgame
    _sys.modules[__name__] = renown_data_boardgame
# SIMPLE-only. One-stage Holdings, Mastery Chain placement, the Build / Improve actions. Every value below is what
# the game uses; there is no overlay that rewrites it later. The legacy (SIMPLE=0) data is frozen in
# renown_data_d10_legacy.py. SIMPLE stays defined (always True) because the build scripts read it.
SIMPLE = True
# build_all_CE.bat: set PHASES=1|0. On: no Council vote: the Council Phase is the Works Phase (each player performs the Era's
# Industry actions, no Envoy); in Spring the Diplomacy Phase (offers between players) replaces the Works Phase, the only one
PHASE_REFORM = _os.environ.get("RENOWN_PHASES", "1") == "1"
# Toggle (Dec 6 2026, designer): players read another word for Envoy, the Court Phase (was Envoy Phase).
# Dec 7 2026 (designer): the word is Edict ("issue a Prowess Edict", the Edict Table; was Claim, "press a Prowess Claim").
# Display only (CLAIM_DISPLAY below): data keys, data strings, effect_registry patterns and the code keep "Envoy".
# build_all_CE.bat: RENOWN_CLAIMS=1|0. The rules prose that differs sits in {{IF:CLAIM_TERMS}} blocks.
# Dec 7 2026 (designer): the score players win by prints as Renown (data keys, EDICTS and the code still say Edict), and the
# shared progress track that sets the Era is the Season count (+1 each Rest Phase, with the Season; keys still say renown).
CLAIM_TERMS = _os.environ.get("RENOWN_CLAIMS", "1") == "1"
# Toggle (Dec 16 2026, designer): players read "Force" for Army (was "Company" until Dec 20 2026: Force is the umbrella for
# every size; the Era table's Retinue / Company / Battalion / Army ladder names the size and prints as written).
# Display only (COMPANY_DISPLAY below): data keys, data strings, effect_registry patterns and the code keep "Army".
# build_all_CE.bat: RENOWN_COMPANIES=1|0.
COMPANY_TERMS = _os.environ.get("RENOWN_COMPANIES", "1") == "1"
# Toggle (Dec 17 2026, designer): Heritages (FACTIONS) aren't ready. Off: no Heritage at setup on the board or in the simulator, and the
# rules leave out the Select Heritage step, the Heritages chapter and Heritage in the source order ({{IF:HERITAGES}} blocks).
# build_all_CE.bat: RENOWN_HERITAGES=1|0.
HERITAGES = _os.environ.get("RENOWN_HERITAGES", "0") == "1"
# Toggle (Dec 24 2026, designer): the Board Game's war and scoring rules in the RPG. On: Declare War is a Prowess action in Court (Spring too),
# War Weariness also costs Renown 1 and counts Sieges, Spoils of War = the losing Army's own Supply, each player scores their own Renown
# (+1 in the largest Alliance), a Vassal can't win and goes free when its Suzerain is vassalized; Imperial Palace, Outrider Intercept Post
# and the Keep are Immune War Weariness. Off: Declare War in Spring only, an Alliance adds up its Renown. The constants are beside
# ALLIANCE_BONUS_RENOWN. build_all_CE.bat / run_sim.bat: RENOWN_WAR_RULES=1|0.
WAR_RULES = _os.environ.get("RENOWN_WAR_RULES", "1") == "1"
# Toggle (Dec 15 2026, designer; under test): a 43-turn game counted in years. Era thresholds 1/5/13/25/33 (was 1/8/18/30/40):
# Founding 1 year, Ascension 2, Eminence 3, Zenith 2, each Era beginning in a Spring; DOMAIN_MAX 24 (was 21) so the last Domain
# Point arrives as Zenith begins (2 Sovereign + Established + Rising, or 1 Sovereign + 3 Established; 3 Sovereign needs 25);
# Collapse at 33 and the 10 Decline turns are 34-43; Season count cap and game turn limit 43.
# RENOWN_SHORT_GAME=2 (Dec 15 2026, designer: the 10-year game): the same Eras, but the Decline starts on the Collapse turn itself
# (DECLINE_FROM_COLLAPSE) and the game ends after turn 40 (Year 10 Winter): Eras last 1-2-3-2-2 years, the Decline 8 turns on
# DECLINE_TABLE rows 1-8.
# "Each Empire Phase: you may perform a Build or Repair action" (ERAS empire_action): every Season of every Era, as in the Board Game (Dec 24 2026, designer; was Founding and Zenith, before that Zenith only).
# build_all_CE.bat / run_sim.bat: RENOWN_SHORT_GAME=0|1|2 (default 2). The 10-year game counts Years, not the Season count
# (YEAR_TRACK): Year 1 is the starting Year set for the Age at Setup; each Era begins in a Spring.
_SHORT = _os.environ.get("RENOWN_SHORT_GAME", "2")   # Dec 16 2026 (designer): the 10-year game ships as the default
SHORT_GAME = _SHORT in ("1", "2")
SHORT_GAME_YEARS = _SHORT == "2"
DECLINE_FROM_COLLAPSE = SHORT_GAME_YEARS   # Decline turn 1 = the turn the Collapse Era begins (else the turn after)
# Toggles (Dec 23 2026, designer). RENOWN_DECLINE=0: no Decline (the game still runs its 10 Years; the Collapse Era
# only changes its Diplomacy agreements). RENOWN_END_ERA=Zenith: the 10-year game ends after Zenith's last Winter (Year 8, turn 32), so
# there is no Collapse Era and no Decline. It is the default of the short version (RENOWN_SHORT_PATHS=1); RENOWN_END_ERA=Collapse plays
# all 10 Years. The full game's default is all 10 Years.
END_AFTER_ZENITH = SHORT_GAME_YEARS and (_os.environ.get("RENOWN_END_ERA") or ("Zenith" if _os.environ.get("RENOWN_SHORT_PATHS", "0") == "1" else "Collapse")) == "Zenith"
DECLINE = _os.environ.get("RENOWN_DECLINE", "1") != "0" and not END_AFTER_ZENITH
# Dec 19 2026 (designer): Era rework, on trial (off = the current Eras). Founding is a building year: no Edicts, no Court Phase,
# no Diplomacy Phase, no Influence, no Bandit Camps (turn-1 camps tried and reverted Dec 20 2026); the game starts at Ascension. Edicts per turn / actions each 0/0, 1/1, 1/2,
# 2/2, 2/2; Era Influence 0/1/2/3/3; an Empire Phase Build or Repair action every turn of every Era; Summer's Works Phase is 1 Works action
# (any Industry action; designer Dec 19); no City cap; no Expand lock. RENOWN_ERA_REWORK=1 turns it on for a build or a sim board.
ERA_REWORK = _os.environ.get("RENOWN_ERA_REWORK", "0") == "1"
# EDICT_RENOWN removed Dec 7 2026 (designer): the Season count only rises with the Season, so scoring can't move the Era.
vS = "-S"
VERSION = f"0.5.1.11"
# Dec 26 2026 (designer): "some sort of footer note that makes it clear it's an alpha product & a work in progress ... extended to all the outputs". Printed at the foot of the rulebook,
# every sheet, the wiki, the board and the map maker; "" takes it out everywhere. The lobby page (references/lobby.html) has its own copy of the line.
DRAFT_NOTE = "Alpha draft: work in progress, subject to change"


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 01 · DICE & BALANCE NUMBERS — the numbers rules text and Holding text read
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# ── DICE ─────────────────────────────────────────────────────────────────────
# Single source for die size, shared with the combat engines. Every threshold
# string below is an f-string built from these, so changing the die rewrites the
# rules text with it. Values come from dice_config (CE/combatv4) when it is
# importable, so the data file and the engines can never disagree; the fallbacks
# only apply when this file is imported standalone for doc/card generation.
try:
    from dice_config import (FACES, FOCUSED_THR, ROUT_THR, CAP_THR,
                             AUTO_PASS_FLOOR, FATIGUE_STRIKE, FATIGUE_MORALE,
                             PARRY_BASE, RECOVER_BASE, DEADLY_AP, DEADLY_MODE,
                             UNSTOPPABLE_MOD, IMPROVED_PARRY_MOD, SOURCE as DICE_SOURCE)
except ImportError:  # standalone (build_wiki, gen_compendium, card sheets, ...)
    FACES            = 10
    FOCUSED_THR      = FACES
    ROUT_THR         = FACES + 1
    CAP_THR          = FACES
    AUTO_PASS_FLOOR  = 2
    FATIGUE_STRIKE   = 2
    FATIGUE_MORALE   = 2
    PARRY_BASE       = 8
    RECOVER_BASE     = 8
    DEADLY_AP        = 10
    DEADLY_MODE      = "set"
    UNSTOPPABLE_MOD  = 2
    IMPROVED_PARRY_MOD = 1
    DICE_SOURCE      = "renown_data fallback"

BLUNDER_THR = CAP_THR   # Blunder sets to-Strike to the worst printable target
DICE_PROVENANCE = (f"d{FACES} | Focused {FOCUSED_THR}+ | Parry {PARRY_BASE}+ | "
                   f"Recover {RECOVER_BASE}+ | src {DICE_SOURCE}")
# ── Balance constants (rules text + data strings read these) ─────────────────
INSOLVENCY_WIPES_DEBT = True   # Dec 24 2026 (designer): becoming Insolvent (Public Order set to PO_MIN) also sets the Treasury to 0; for now, designer: the full game's debts ran for years
CONQUEST_DOUBT = 5             # Dec 20 2026 (designer): a Captured or Sacked Settlement's owner gains this Doubt once (Bandit Sacks too)
CONQUEST_ATTACKER_DOUBT = 5    # Dec 20 2026 (designer): the player who Captures it gains this Doubt once (was called Imperial Overstretch; was Faith 2 briefly); Dec 21: not on a Sack
CONVERT_DOUBT = 5              # Dec 20 2026 (designer): a successful Convert gives both players this Doubt
SACK_EXTORT_PER_TIER = 10000   # Dec 18 2026 (designer): was 4000
SPOILS_OF_WAR_PLAYER = None    # Dec 20 2026 (designer): Spoils of War = the Era's Army cost (ERAS army_cost); was 10000. Dec 5 2026 (designer): a Battle won against another player Extorts this flat (was the losing Army's Supply); Bandits keep the Retinue type's value
INTERCEPT_EXTORT_PER_CRAFT = 0   # Dec 19 2026 (designer): fallback cut (was 100 x target's Craft when they have no Trade Income)
WEALTH_EDICT_GOLD    = 100000   # Dec 10 2026 (designer): was 50,000
# Grand Auctions (Dec 3 2026, designer) — back end only: not in the rules text or the board yet.
# Every Summer from turn GRAND_AUCTION_FROM_TURN, at the start of Summer (before the Works Phase and every other step), each prize
# below that no player has won yet is auctioned, one at a time in the order listed; each prize is won once per game.
# Open ascending: the first bid is at least GRAND_AUCTION_MIN, each raise at least GRAND_AUCTION_RAISE, and bidding ends when every
# other player has passed. The winner pays the bid, split evenly among all other players (each share rounds down to the nearest 100).
# A prize no one bids on stays for next Summer.
GRAND_AUCTION_FROM_TURN = 34   # a Summer turn (turns 2, 6, 10, ... are Summer)
GRAND_AUCTION_MIN    = 50000
GRAND_AUCTION_RAISE  = 1000
GRAND_AUCTION_DOMAIN_POINTS = 4
GRAND_AUCTION_PRIZES = {
    "Second Heritage":       "Gain a second Heritage that no player holds; you keep your own. You don't gain its starting pieces.",
    "Extra Monument":        "Choose a Monument you don't have (another player may have completed it): place it in a Ward of its own, "
                             "active at once. It doesn't score a Monument's Renown. One no player has completed now counts as taken.",
    "Domain Points":         f"Gain {GRAND_AUCTION_DOMAIN_POINTS} Domain Points and spend them at once.",
    "Additional Settlement": "Max Settlements +1.",   # Dec 13 2026 (designer): written as a stat so cards print it with the icon
    "Additional Army":       "Max Armies +1.",
}
MUSTER_RANGE         = 2
MUSTER_NEEDS_FIELD   = False   # Nov 24 2026: anyone may Muster; the Muster Field is Muster Limit +5 (True = Muster needs an active Muster Field)
MARCH_MULTIPLIER     = 2
PO_MIN               = -10
PO_MAX               = 10
UPRISING_COOLDOWN    = 4    # Nov 27 2026: a return to PO_MIN within this many turns of an Uprising counts as staying at PO_MIN (no new Uprising). Dec 21 2026 (designer): unused — Uprising is once per Year
INITIATIVE_MIN       = 0    # Nov 24 2026: scale moved up by 2 (was -2 .. 2); Blunder at 0 or lower
INITIATIVE_MAX       = 5    # Nov 24 2026: one above Pike so a single bonus no longer erases the reach ladder; Ranged sit here
INITIATIVE_MAX_MINISTRY = INITIATIVE_MAX + 1   # Ministry of Military Strategy: the only way past the cap
INIT_CAP_BEFORE_PENALTIES = True   # bonuses are capped at INITIATIVE_MAX first, then penalties apply (surplus can't absorb them)
INIT_FLOOR           = False  # no lower limit on Initiative; INITIATIVE_MIN is only the Blunder threshold
STANDING_THRESHOLDS = {
    "Untested":    1,
    "Rising":      3,
    "Established": 6,
    "Sovereign":  10,
}
_ST = STANDING_THRESHOLDS
# Standing rank: one number per Standing. Your Envoys in a Domain start at Authority = your rank there, and you may
# Support / Oppose up to your rank on each vote in that Domain (DOMAIN_BOARD's two Influence rows are built from it).
STANDING_RANK = {"Untested": 1, "Rising": 2, "Established": 3, "Sovereign": 4}
# Dec 2 2026: "Standing Rank" retired as a player term; each Standing writes its Authority / Max Influence step (DOMAIN_BOARD)

# Bandit options: per-game choices the Host makes at Setup › Wild Outlaw Country (beside Hardcore). These are the
# defaults the Setup boxes start at = the standard rules. Nov 27 2026: standard is now era_standing on, no Spring camps,
# no Bandit Armies, Outlaw Country doesn't clear (the settings the sims have run on).
BANDIT_OPTIONS = {
    "bandits": _os.environ.get("RENOWN_BANDITS", "0" if _os.environ.get("RENOWN_SHORT_PATHS", "0") == "1" else "1") == "1",   # the short Monument paths (RENOWN_SHORT_PATHS=1) are a Bandits-off version (designer, Dec 22 2026)   # Dec 21 2026 (designer): Bandits in the game (a build setting: RENOWN_BANDITS=0 cuts them). Off: no Bandit Camps, Wild Outlaw Country, Bandit Mechanics or Foster Rebellion camps; an Uprising keeps only its Army clause; Smuggler's Nook, Rogue Network and Inquisitorial Palace take their Bandit-free text; Syndicate Hub and Outlaw Rookery are deprecated
    "outlaw_grows": False,      # Dec 4 2026 (designer): off — Foster Rebellion piled 40+ camps on one seat in sims. New Outlaw Country Territories are placed (Spring with none open, Uprising, Foster Rebellion); off: a Province keeps its OUTLAW_COUNTRY_START
    "outlaw_clearable": False,  # destroying a Bandit Camp clears its Outlaw Country Territory; off: the Territory stays Outlaw Country
    "era_standing": True,       # a camp's Standing follows the Era (BANDIT_ERA_STANDING), not its size ("Bandit Domain Value")
    "spring_spawn": False,      # Bandit Camps Spawn in Spring
    "spring_mechanics": True,   # Spring runs the full Bandit Mechanics (Cunning actions, Uprisings, Bandit Army Moves); off: growth only. Nov 28 2026: on (Spring is a normal turn)
    "bandit_armies": False,     # a camp at BANDIT_ARMY_THRESHOLD sends out a Bandit Army; off: it stays a camp, capped at BANDIT_ARMY_THRESHOLD
}
# Dec 21 2026 (designer): with Bandits off the PO -10 effect is an Insurrection (the Force clause only, no camp)
UPRISING_NAME = "Uprising" if BANDIT_OPTIONS["bandits"] else "Insurrection"
# Infrastructure cut toggle (Dec 21 2026, designer; a build setting, RENOWN_INFRA, default on): see INFRASTRUCTURE_CUT below.
INFRA_ON = _os.environ.get("RENOWN_INFRA", "0" if _os.environ.get("RENOWN_SHORT_PATHS", "0") == "1" else "1") == "1"   # the short Monument paths have no Infrastructure (designer, Dec 22 2026)
_OR_INFRA, _AND_INFRA = (" or Infrastructure", " and Infrastructure") if INFRA_ON else ("", "")   # for texts that name both
INFRA_GARRISONS = _os.environ.get("RENOWN_INFRA_GARRISONS", "1") == "1"   # Infrastructure off: every Settlement has its Garrison
GARRISON_GROWS = True    # Dec 31 2026 (designer): "Garrisons muster in the same step as other forces": each returns to its Garrison value with the Muster Timers, as in the board game version
ONE_RETINUE = False      # board game version only (Dec 23 2026): all of a player's Armies and Garrisons share one Retinue type and the same equipment
MUSTER_FULL = False      # board game version only (Dec 24 2026): no Muster Limits: every Muster is a Timer of 1 to a full Army
EQUIP_PHASE = False      # board game version only (Dec 24 2026): Retinue type and equipment are chosen in the Empire Phase


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 02 · KEYWORDS & CORE GLOSSARY — keyword names, their definitions, Morale glossary
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── Keyword constants ─────────────────────────────────────────────────────
# Rename a keyword here and it renames everywhere (GLOSSARY keys, tags, cards).

STEADY          = "Steady"
UNWIELDY        = "Unwieldy"
TWO_H           = "2H"
DEADLY          = "Deadly"
SHATTER_ARMOR   = DEADLY     # legacy name of Deadly; kept so older scripts still import
UNSTOPPABLE     = "Unstoppable"
CLEAVE          = "Cleave"
POISON          = "Poison"
NIMBLE          = "Nimble"
DRILLED         = "Drilled"
DESTROY_SHIELD  = "Destroy Shield"
BLUNDER         = "Blunder"
ONE_SHOT        = "One-Shot"
SECOND_VOLLEY   = "Second Volley"   # Ballistarium (Nov 18 2026, was Immune One-Shot): One-Shot weapons may also be Equipped in Skirmish 2
DEFLECT         = "Deflect"
IMMUNE_PANIC    = "Immune Panic"
UNBREAKABLE     = "Unbreakable"
PARRY           = "Parry"
RIPOSTE         = "Riposte"
UNBALANCED      = "Unbalanced"   # keyword: can never Parry (Nov 28 2026: was "Crude", which is also a tier). Dec 23 2026 (designer): Awkward merged into it.
                                 # Badly made weapons can't take a blow; a tower shield is too big to swing into one. Board: DATA.rulesConst.UNBALANCED
CRUDE           = UNBALANCED     # legacy constant name (the combat engines import it); the tier "Crude" is unrelated
NO_PARRY        = UNBALANCED     # legacy constant name: was "Awkward"
RECOVER         = "Recover"
SERRATED        = "Serrated"
SERRATED_MOD    = 2          # Serrated: cumulative penalty to the defender's Recover roll
ENDURING        = "Enduring"   # successfully Recovered Strikes don't count toward the Panic check threshold
STRAIN          = "Strained"
MINUS_1_TBH     = "Shielded"
PONDEROUS       = "Ponderous"   # shield drawback: -1 to the bearer's own Strike roll
PROOF = all(_os.environ.get(k, "0") == "1" for k in ("RENOWN_SHORT_PATHS", "RENOWN_TIER_GEAR"))   # = TIER_GEAR below. Dec 23 2026 (designer): one keyword, Proof X
                                  # ("Your Armor Save can't be worse than X+"), for Gusseted (10+) and Articulated (8+); both come from Holdings, none from the armor
GUSSETED        = "Proof 10" if PROOF else "Gusseted"      # ward: a Focused Save succeeds regardless of AP (Gilded Foundry / Armory). The one name for it:
                                  # rules, glossary, sheets, the board (DATA.rulesConst.GUSSETED) and the engines all read this constant
PLANISHING      = GUSSETED        # legacy constant name (was "Planishing", then "Riveted"); the combat engines import it
SHIELD_WALL     = "Shield Wall"   # engine token only (not shown to players): Pavisiers' Yard's Hardened 1 in Defensive Formation with a Shield Equipped
GUIGE_STRAP     = "Guige Strap"   # Buckler School (Nov 9 2026): carry a 1H weapon + Shield and a 2H weapon, Equip one set each Skirmish; no Ranged Weapon. Nov 10: with Florentine the 2H set may be a Dual Wielded pair of another 1H weapon
ADVANCED_RANGER = "Advanced Ranger"   # Archery Butts (Nov 21 2026): a One-Shot Ranged Weapon and a second Ranged Weapon instead of a Melee Weapon
RANGER          = "Ranger"        # Training Grounds (Nov 12 2026): an Army may carry a Ranged Weapon as its secondary weapon, beside a Melee Weapon (engine token "dual-equip")
FIRST_CHARGE    = "First Charge"   # the old "First Charge X" (-X AP for Cavalry weapons), retired Nov 28 2026; the keyword of that name is now WEDGE
CHARGE_TACTIC   = "Charge"         # the Tactic Cavalry Charge needs (engines find its index by this name; board: DATA.rulesConst)
FIRST_CHARGE_AP = -1               # Cavalry Charge: the weapon's extra AP (engine token "Charge AP -1 @<weapon>"), Nov 28 2026
FIRST_CHARGE_PARRY = 1             # Cavalry Charge: the defender's Parry penalty (engine token "Charge FoeParry +1 @<weapon>")
WEDGE           = "Cavalry Charge" # Nov 28 2026: was Wedge, then First Charge. Every Skirmish the Army plays CHARGE_TACTIC: that weapon AP -1 more and
                                   # -1 to the defender's Parry vs its Strikes (engine tokens "Charge AP -1 @<weapon>", "Charge FoeParry +1 @<weapon>"). Board: DATA.rulesConst.WEDGE
HARDENED        = "Hardened"     # Nov 28 2026: the anti-AP keyword, one name (was Articulated on Gothic Plate + Shield Wall from Pavisiers' Yard).
                                 # Hardened X: Strikes against the Army have AP reduced by X, toward 0, after Deadly; sources add up. Board: DATA.rulesConst
ARTICULATED     = "Proof 8" if PROOF else "Articulated"   # Dec 18 2026 (designer): armour keyword (Gothic Plate): the Save can't be worse than ARTICULATED_SAVE+
ARTICULATED_SAVE = 8
FLUTED          = f"{HARDENED} 1"  # armor tag the engines read (Gothic Plate); legacy constant name (was "Fluted", then "Articulated")
SHIELD_WALL_TEXT = f"{HARDENED} 1 in Defensive Formation with a Shield Equipped"   # Pavisiers' Yard's wording; the parser turns it into SHIELD_WALL
# Keyword BUNDLES — display only. Items keep the separate tags (the engines read those); cards, tables, wiki and
# the board show the bundle name where every part is present. A bundle counts as each keyword it lists.
RANGED_KW       = "Ranged"
BRACED          = "Braced"
KEYWORD_BUNDLES = {
    RANGED_KW: {"parts": [DEADLY, UNSTOPPABLE, NO_PARRY], "ranged_only": True},   # Pike also has all three: melee stays unbundled
    # BRACED (Steady + Unwieldy) retired Nov 28 2026: items print Steady, Unwieldy
}
FATIGUE_TOKEN   = "Fatigue Token"
CRUSADER        = "Righteous Fervour"
# Exposed X (player effect): other players may aim an EXPOSED_DOMAIN Envoy at you when it is declared; it gains Authority
# +X and, if it Passes or is Endorsed, its action must target you. Stacks: every Exposed X you have adds its X.
EXPOSED         = "Exposed"
EXPOSED_DOMAIN  = "Cunning"
# Prepared [Action] X (player effect, designer Dec 2 2026): another player's Envoy can perform that action targeting you only
# if its Net Authority is higher than X; its own outcome, Endorsed included, doesn't change.
# Players only: Bandit actions never check it. Replaces the walls' "Authority -2 on Raze / Destabilize actions from players
# targeting you"; both walls carry 1 (net 2+ clears it).
PREPARED        = "Prepared"
# Bolstered X (player effect, designer Dec 2 2026): Exposed's counterpart. Bandit Cunning actions targeting you have Authority -X;
# every Bolstered X you have adds its X. On the walls in place of "Authority -1 on Bandit Cunning actions targeting you".
BOLSTERED       = "Bolstered"
# Industry of Peace (rule, designer Dec 2 2026; was "Ulterior Motive"): unless you're At War with the player sending it, you can't
# Oppose an Industry Envoy. Immune Industry of Peace (Grand Vizier, Established Cunning) lifts it from its holder.
INDUSTRY_OF_PEACE = "Industry of Peace"
# Influence -X while At War with another player, flat (Dec 2 2026: written on Declare War and the At War definition; was an
# INFLUENCE_GAIN row). Bandits don't count: everyone is always At War with them.
AT_WAR_INFLUENCE = -4
# Alliance Influence cut (Dec 2 2026, designer): was +1 per other Alliance member (INFLUENCE_GAIN), then briefly a flat +1 on the
# Military and Defensive Alliance treaties
# Every Condemned outcome: Influence -X at the next Empire Phase (Dec 2 2026: written on each Domain's Condemned outcome in
# ENVOY_OUTCOMES; was the INFLUENCE_GAIN row "Condemned Envoy last turn")
CONDEMNED_INFLUENCE = -4

IMMUNE = "Immune"
def immune(keyword):
    """Immunity to a keyword, referencing the canonical name so renames
    propagate. immune(DESTROY_SHIELD) -> 'Immune Destroy Shield'."""
    return f"{IMMUNE} {keyword}"
	
NEGATE = "Negate"
def negate(keyword):
    """Offensive cancel of an enemy keyword, referencing the canonical name so renames
    propagate. negate(MINUS_1_TBH) -> 'Negate Shielded'."""
    return f"{NEGATE} {keyword}"

# convenience aliases for the immunities currently in use
IMMUNE_DESTROY_SHIELD = immune(DESTROY_SHIELD)
IMMUNE_CLEAVE         = immune(CLEAVE)   # Dec 18 2026 (designer): the shield line answers Cleave (layered: Pavisiers' Yard in Defensive Formation, College of Arms always)
CLEAVE_GUARD_DF_TEXT  = f"{IMMUNE_CLEAVE} in Defensive Formation with a Shield Equipped"   # Pavisiers' Yard (replaced SHIELD_WALL_TEXT, Hardened 1)
CLEAVE_GUARD_TEXT     = f"{IMMUNE_CLEAVE} while a Shield is Equipped"                      # College of Arms
CLEAVE_GUARD_DF       = "Cleave Guard DF"   # engine tokens (holding_combat_tags) for the two texts above
CLEAVE_GUARD          = "Cleave Guard"
IMMUNE_UNWIELDY       = immune(UNWIELDY)
IMMUNE_STRAIN         = immune(STRAIN)
# Negate family (offensive — cancel an enemy keyword) + atomic penalty/bundle terms
NEGATE_UNSTOPPABLE = "Immune Unstoppable"

NEGATE_GUSSETED    = "Negate Proof" if PROOF else f"Negate {GUSSETED}"   # Estoc (Nov 28 2026): Strikes ignore the defender's GUSSETED Save floor
NEGATE_TEMPERED    = NEGATE_GUSSETED        # legacy constant name (the combat engines import it)
NEGATE_RIPOSTE     = "Negate Riposte"           # attacker keyword: the defender cannot Riposte its Strikes. Every Ranged Strike has it; Holdings can grant it ("Gain Negate Riposte")
NEGATE_SHIELDED    = negate(MINUS_1_TBH)   # RETIRED (Nov 7 2026): replaced by Hook X; on no item; engines still read it (ignores all Shielded)
HOOK               = "Hook"                # Hook X: the attacker ignores up to X points of the defender's Shielded
HOOK_1             = f"{HOOK} 1"
HOOK_2             = f"{HOOK} 2"
HOOK_3             = f"{HOOK} 3"
PHALANX            = "Phalanx"             # Phalanx X (Nov 16 2026): enemy Hook against this Army is reduced by X; bare "Phalanx" = Phalanx 1
IMMUNE_HOOK        = immune(HOOK)        # Immune Hook (Heater Shield): the attacker's Hook X ignores none of this Shielded
SHIELDED_2         = f"{MINUS_1_TBH} 2"     # Shielded 2 (Heater Shield): -2 to enemy Strikes
SHIELDED_3         = f"{MINUS_1_TBH} 3"     # Shielded 3 (Tower Shield): -3 to enemy Strikes (Nov 8 2026)
MINUS_1_PARRY      = "-1 to Parry"
HALFSWORD          = "Halfsword"   # RESERVED — engine path intact, no weapon carries it (shelved)
DUAL_WIELD         = "Dual Wield"
FLORENTINE         = "Florentine"  # Two of the same 1H Melee Weapon = Dual Wielding (List Yard). DUAL_WIELD is the loadout tag; its rule lives in FLORENTINE's glossary entry.
PIVOTAL = "Focused"


PANIC_CASUALTY_THRESHOLD = 5  # take a Panic check if casualties this Skirmish reach this (5 or more; Nov 10 2026, was "more than 5")

# ── Pivotal: one word for "an Unmodified FOCUSED_THR" across all combat effects ─────────────
# Pure synonym — Pivotal carries no mechanics of its own; each keyword does the work.
# Swap the term anywhere by editing this one string. Must be defined before use;
# this .update() form can be pasted anywhere after GLOSSARY and the constants exist.


# ─────────────────────────────────────────────────────────────────────────────
# MORALE_GLOSSARY — personal working notes on the morale-immunity keyword family.
# NOT yet merged into GLOSSARY / cards / wiki: these are candidate Knight Templar
# abilities under test (only ONE will see final implementation). All are data-key
# driven: set e.g. {"unbreakable": True} on a retinue (one key only). None of them
# touch Immune Panic, which separately auto-passes the Panic check (>5 casualties).
#
# Background the four interact with:
#   Morale target = base `shaking` + Fatigue tokens - shake bonuses (e.g. Abbey +1).
#   Break check: each Fatigued side rolls every Skirmish (up to 5 dice) before its
#                Fatigue token; failures are casualties. Target ROUT_THR+ is unmakeable = Rout.
#   Panic check: a side that took 5+ casualties this Skirmish rolls once: the side struck first
#                at once, before it Strikes back; otherwise after both sides have Struck.
#                (Handled by Immune Panic, not by these four.)
# ─────────────────────────────────────────────────────────────────────────────
MORALE_GLOSSARY = {
    "Unbreakable": "Skips the Break check entirely while Fatigued: never rolls, never takes "
                   "break casualties. BUT still Routs if the morale target climbs to ROUT_THR+ from "
                   "accumulated Fatigue. Stands fully immune, then collapses all at once — and "
                   "because it stays full-size up to the Rout, it loses MORE soldiers when it "
                   "finally breaks than a unit that bled down gradually.",
    "Unshakable":  "Caps the morale target at CAP_THR permanently. Still TAKES every Break and Panic "
                   "check each Skirmish (keeps bleeding casualties at a CAP_THR+ roll), but the target "
                   "can never reach ROUT_THR, so it NEVER Routs. Bends and bleeds forever, never shatters. "
                   "Makes the `shaking` stat (and the Abbey bonus) irrelevant — it's capped regardless.",
    "Rally":       "Auto-passes the FIRST Break check it is ever required to take in a battle "
                   "(no roll, no casualties, no Rout); every Break check after is normal. One free "
                   "crisis, then mortal. The only one of the four that keeps `shaking` a live dial — "
                   "so it's the one that synergizes with lowering KT base shaking and stacking Abbey +1.",
    "Zealot":      "Locks the morale target at base `shaking`, ignoring ALL modifiers: Fatigue "
                   "tokens don't raise it, shake bonuses (Abbey) don't lower it. Takes checks every "
                   "Skirmish at that fixed number, never escalates, never Routs. A fixed wall whose "
                   "strength is entirely its base stat. Unlike Unshakable (caps at 6), Zealot pins at "
                   "base — which can be better or worse than 6 — and deliberately ignores Abbey synergy.",
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 03 · ARMIES, EQUIPMENT & TACTICS — Retinues, weapons, shields, armour, tiers, Tactics, battle narration
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════


# ── Army / Skirmish structural constants ──────────────────────────────────────
# Caps that the rules prose previously hard-coded. Pull these via {{VAL:...}} so
# the rulebook can never drift from canon.
ARMY_MAX_RETINUES   = 25   # maximum retinues a single Army may hold
# Full-Army Influence cut (Dec 2 2026, designer: Influence comes from Holdings and Standings): was +1 per Army of ARMY_MAX_RETINUES
# Retinues (INFLUENCE_GAIN "Fully Mustered Army")
FRONT_LINE_MAX      = 10   # retinues placed in the front line per Skirmish (one Strike die each)
RESERVE_MAX         = 5    # retinues held in reserve to replace front-line losses
MORALE_DICE_MAX     = 5    # dice rolled on a Break or Panic check
ENDURANCE_REGAIN    = 1    # Dec 10 2026 (designer): was 2 (Muster now restores full Endurance); +Endurance restored to non-Strained armies in the Rest Phase (Recover; Nov 30 2026, was the Empire Phase)


# Simple equipment (Dec 21 2026, designer; build env RENOWN_SIMPLE_GEAR=1, default off): no weapons, armour or shields and no
# Equip step. A Force starts from its Retinue's base Initiative / AP / Save (SIMPLE_GEAR_BASE) and takes the best of each that
# its owner's active Holdings set ("AP -6", "Initiative 3", "Save 6"); signed Initiative lines ("Initiative -1") apply after.
# Keywords ("gain Deadly", "Parry 7", "Ward 8", "gain Shielded 2", "Immune Cleave") go to every Force of the owner.
# Short Monument paths (Dec 22 2026, designer; build env RENOWN_SHORT_PATHS=1, default off): the designer's Holding draft
# (HOLDINGS_DRAFT_DEC22.py): every Monument path is 5 Holdings, and gear comes as packages in the Holding text ("Spear (1, 3)",
# "Chainmail (Save 6)", "Save +1", "Shielded 1"). Its changes are SHORT_PATH_CUTS / SHORT_PATH_NODES / SHORT_PATH_MONUMENTS,
# laid over NODES and CULTURES below. It runs on the simple equipment engine (no Equip step), so SIMPLE_GEAR is turned on
# after NODES; the Holding texts written for RENOWN_SIMPLE_GEAR aren't used. Bandits are off with it (BANDIT_OPTIONS).
# Dec 26 2026 (designer): the Board Game's six new Monuments are in this game too (the Moot Hill tree, Concordant Archlavra, Absolving Seminary). RENOWN_NEW_MONUMENTS=0 = without them.
NEW_MONUMENTS = _os.environ.get("RENOWN_NEW_MONUMENTS", "1") == "1"
# Dec 26 2026 (designer). a Holding's Reach +X counts only for the Settlement it's in ("What if reach
# effects didn't apply to all settlements but only the settlements they're in. Except standings & infrastructure would specifically say each
# settlement"). Reach dropped from Grand Architect, Castle Hall, Tourney Grounds and Cathedral; Monastery and Black Hold to +1. The effects that
# cover every Settlement say "Each Settlement gains". Recounts on recorded games: AI_PLANNING_LOG.md, "Reach only where the Holding is".
# Dec 31 2026 (designer): ON in the RPG too ("I think it needs reach to by default apply to only the settlement it's in"). RENOWN_REACH_LOCAL=0 = the rule before.
REACH_LOCAL = _os.environ.get("RENOWN_REACH_LOCAL", "1") == "1"
# Dec 31 2026 (designer: "make it so there's actual boundary lines between empires"): Borders, an optional rule. A Territory is in one player's Reach
# only, and a Force's Presence lets you Settle only in no one's Reach ("the forces presence is for settling in uncontrolled parts of the map").
# RENOWN_BORDERS=1 = the rules text has it and new games start with it; off, a game can still turn it on (New game, map tools).
BORDERS = _os.environ.get("RENOWN_BORDERS", "0") == "1"
SETTLE_WHERE = ("in your Reach, or in the Presence of one of your Armies if the Territory is in no one's Reach" if BORDERS
                else "in your Reach or in the Presence of one of your Armies")
NEW_MONUMENT_NODES = ("Moot Hill", "Great Hall", "War Hall", "Bishop's Mint", "Prince-Bishopric", "Paymaster's Hall", "Condotta House", "Assize Court", "Star Chamber", "Shire Hall", "Vehmic Court", "Relic Market", "Pardoner's Hall", "Concordant Archlavra", "Absolving Seminary")
SHORT_PATHS = _os.environ.get("RENOWN_SHORT_PATHS", "0") == "1"
SIMPLE_GEAR = _os.environ.get("RENOWN_SIMPLE_GEAR", "0") == "1" and not SHORT_PATHS
# New economy (Dec 23 2026, designer; build env RENOWN_NEW_ECON=1, default off; needs RENOWN_SHORT_PATHS=1; Settlement Upkeep
# itself isn't part of it any more: every version has it, see SETTLEMENTS): no Hamlet and no Natural property (what started a Hamlet is
# a Root); the capital has CAPITAL_EXTRA_WARDS more Wards; both Starting Holdings go in the capital; Merchant King is bought. Upkeep -X stays on the Industry
# Holdings, Quarry and Animal Husbandry, and is plain Gold on the rest (NEW_ECON_NODES).
NEW_ECON = SHORT_PATHS and _os.environ.get("RENOWN_NEW_ECON", "0") == "1"
# Tier gear (Dec 23 2026, designer; build env RENOWN_TIER_GEAR=1, default off; needs RENOWN_SHORT_PATHS=1): Holdings unlock gear by tier
# ("Unlocks Wrought Equipment"), as in the full game, over a short list with its own full tables (TIER_GEAR_WEAPONS, _RANGED,
# _SHIELDS, _ARMORS, below the full game's). It runs on the full equipment engine, not the packages. An Army chooses its equipment at the start of each
# Battle. Holding texts: TIER_GEAR_NODES.
TIER_GEAR = SHORT_PATHS and _os.environ.get("RENOWN_TIER_GEAR", "0") == "1"
try: from dice_config import DEADLY_THR, CLEAVE_THR, SHIELDED_VALUE          # what Deadly / Cleave trigger on: 8+ in the board game version (Dec 23 2026, designer), else Focused; what plain Shielded takes off a Strike roll
except ImportError: DEADLY_THR, CLEAVE_THR, SHIELDED_VALUE = (8, 8, 2) if TIER_GEAR else (FOCUSED_THR, FOCUSED_THR, 1)
FLORENTINE_PARRY = DEADLY_THR if TIER_GEAR else FOCUSED_THR - 1   # Dec 24 2026 (designer): a Florentine pair's Parry can't be worse than this, Deadly Strikes included; in the board game version the number Deadly triggers on (was 9)
try: from dice_config import RIPOSTE_THR, POISON_THR, DEADLY_PARRY_THR   # the unmodified roll a Parry Ripostes on, a Save Poison fails, and the best Parry against a Deadly Strike: 8+ in the board game version (Dec 24 2026, designer)
except ImportError: RIPOSTE_THR = POISON_THR = DEADLY_PARRY_THR = FOCUSED_THR
SIMPLE_GEAR_BASE = {   # designer, Dec 21 2026
    "Levy":           {"init": 2, "ap": 0, "save": 10, "tags": []},
    "Man-at-Arms":    {"init": 2, "ap": 0, "save": 10, "tags": []},
    "Marines":        {"init": 2, "ap": 0, "save": 10, "tags": []},
    "Sergeant":       {"init": 2, "ap": 0, "save": 10, "tags": []},
    "Knight Templar": {"init": 2, "ap": 0, "save": 10, "tags": []},
}

SIMPLE_GEAR_NAMES = {   # Simple equipment (designer, Dec 21 2026): the gear a Holding's stat lines stand for (display only)
    "Stable": "Cavalry Spear", "Farriery": "Cavalry Spear", "Saddlery": "Lance", "Marshal Tiltyard": "Lance",
    "Blacksmith": "Spear", "Forge": "Bastard Sword", "Advanced Blast Furnace": "Poleaxe",
    "Training Grounds": "Javelin", "Skirmish Field": "Longbow", "Archery Butts": "Pilum", "Ballistarium": "Crossbow",
    "Artillery Park": "Arquebus", "Fletchery": "Hunting Bow",
    "Animal Husbandry": "Gambeson", "Tannery": "Leather", "Armory": "Chainmail", "Gilded Foundry": "Full Plate",
    "Court Armoury": "Gothic Plate",
    "Joinery": "Buckler Shield", "Shieldwright": "Targe Shield", "Buckler School": "Kite Shield",
    "Pavisiers' Yard": "Tower Shield", "College of Arms": "Heater Shield",
}

RETINUES = {   # Dec 20 2026 (designer): "cost" no longer prices an Army (the Era's Army cost does); it stays as troop rank for the AI and the combat lab budget. Dec 2 2026 (designer): costs halved (Muster and Winter Supply both read cost). Dec 15 2026 (designer): doubled, with every Supply -X
    "Levy":           {"cost": 2000, "to_hit": 6, "endurance": 3, "shaking": 6, "unbreakable": False, "speed": 5, "max_size": ARMY_MAX_RETINUES},
    "Man-at-Arms":    {"cost": 4000, "to_hit": 5, "endurance": 4, "shaking": 5, "unbreakable": False, "speed": 5, "max_size": ARMY_MAX_RETINUES},
    "Marines":        {"cost": 6000, "to_hit": 5, "endurance": 4, "shaking": 4, "unbreakable": False, "speed": 5, "max_size": ARMY_MAX_RETINUES},   # Nov 28 2026: Endurance 3 -> 4
    "Sergeant":       {"cost": 8000, "to_hit": 3, "endurance": 3, "shaking": 4, "unbreakable": False, "speed": 5, "max_size": ARMY_MAX_RETINUES},
    "Knight Templar": {"cost": 10000, "to_hit": 4, "endurance": 3, "shaking": 3, "unbreakable": False, "speed": 5, "max_size": ARMY_MAX_RETINUES},
}

WEAPONS = {
    "Farm Tools":     {"ap":  0, "init":  2, "tier": "Crude",   "tags": [CRUDE]},
    "Cudgel":         {"ap": -1, "init":  1, "tier": "Crude",   "tags": [TWO_H, CRUDE]},
    "Pitchfork":      {"ap":  0, "init":  3, "tier": "Crude",   "tags": [TWO_H, UNWIELDY, CRUDE]},
    "Bill Hook":      {"ap": -1, "init":  2, "tier": "Cast",   "tags":  [TWO_H, HOOK_1]},
    "Daggers":        {"ap": -1, "init":  1, "tier": "Cast",    "tags": [TWO_H, DEADLY]},
    "Short Sword":    {"ap": -1, "init":  2, "tier": "Cast",    "tags": [STEADY]},
    "Spears":         {"ap": -1, "init":  3, "tier": "Cast",    "tags": [UNWIELDY, DEADLY, NO_PARRY], 'note': 'Each Skirmish, choose its 1H or 2H profile; no Florentine.'},
    "2HSpears":       {"ap": -2, "init":  3, "tier": "Cast",    "tags": [TWO_H, STEADY, DEADLY, UNSTOPPABLE, NO_PARRY]},
    "Arming Sword":   {"ap": -1, "init":  2, "tier": "Wrought", "tags": [STEADY, "Parry +1"]},
    "Flail":          {"ap": -2, "init":  1, "tier": "Wrought", "tags": [UNWIELDY, UNSTOPPABLE, CLEAVE, NO_PARRY]},
    "Halberd":        {"ap": -2, "init":  3, "tier": "Wrought", "tags": [TWO_H, HOOK_1]},
    "Battle Axe":     {"ap": -4, "init":  1, "tier": "Wrought", "tags": [TWO_H, STEADY, UNSTOPPABLE, CLEAVE, HOOK_2]},
    "Cavalry Spear":  {"ap": -2, "init":  3, "tier": "Wrought", "tags": [UNWIELDY, UNSTOPPABLE, NO_PARRY], 'note': "Needs Stable or Farriery; no Tower Shield, Florentine or Ranged Weapon; can't use the Defensive Formation Tactic.", 'tactics_banned': ["Defensive Formation"]},   # AP -2 (Nov 27 build: -1); Cavalry Charge adds AP -1 while Charging. Values confirmed by designer Dec 5 2026
    "Pike":           {"ap": -3, "init":  4, "tier": "Forged",  "tags": [TWO_H, UNWIELDY, DEADLY, UNSTOPPABLE, NO_PARRY]},   # Nov 28 2026: AP -4 -> -3
    "Morningstar":    {"ap": -3, "init":  1, "tier": "Forged",  "tags": [CLEAVE]},   # Nov 8 2026: Unwieldy dropped; Destroy Shield is thrown weapons only
    "Bastard Sword":  {"ap": -2, "init":  2, "tier": "Forged",  "tags": [STEADY, DEADLY, "Parry +1"], 'note': 'Each Skirmish, choose its 1H or 2H profile; no Florentine.'},
    "2HBastard":      {"ap": -2, "init":  2, "tier": "Forged",  "tags": [TWO_H, UNSTOPPABLE, CLEAVE, "Parry +1"]},
    "War Hammer":     {"ap":-10, "init":  1, "tier": "Forged",  "tags": [TWO_H, STEADY, UNSTOPPABLE, HOOK_3]},   # Nov 8 2026: Destroy Shield is thrown weapons only
    "Lance":          {"ap": -5, "init":  3, "tier": "Crafted", "tags": [STEADY, UNWIELDY, UNSTOPPABLE, NO_PARRY, DEADLY], 'note': "Needs Saddlery or Marshal Tiltyard; no Tower Shield, Florentine or Ranged Weapon; can't use the Defensive Formation Tactic.", 'tactics_banned': ["Defensive Formation"]},   # AP -5 (unchanged); Cavalry Charge adds AP -1 while Charging. Values confirmed by designer Dec 5 2026
    "Falchion":       {"ap": -3, "init":  2, "tier": "Crafted", "tags": [STEADY, CLEAVE, "Parry +1"]},   # Nov 28 2026: was the "Estoc" id shown as Falchion; Unstoppable dropped, AP stays -3 (values confirmed by designer Dec 5 2026)
    "Estoc":          {"ap": -3, "init":  2, "tier": "Crafted", "tags": [STEADY, DEADLY, UNSTOPPABLE, "Parry +1", NEGATE_GUSSETED]},   # Nov 28 2026: new; Negate GUSSETED
    "Poleaxe":        {"ap": -5, "init":  3, "tier": "Crafted", "tags": [TWO_H, DEADLY, UNSTOPPABLE, HOOK_2]},   # Nov 8 2026: Destroy Shield is thrown weapons only
    "Claymore":       {"ap": -3, "init":  3, "tier": "Crafted", "tags": [TWO_H, CLEAVE, UNSTOPPABLE, "Parry +2"]},   # Nov 8 2026: Destroy Shield is thrown weapons only
}
# 1H / 2H profiles: an entry named "2H<Name>" is the 2H profile of the weapon named <Name> (or the one weapon
# whose name starts with it: "2HBastard" → "Bastard Sword"). That weapon gets "profile_2h"; it is one item that
# picks its profile each equipment step, and the "2H…" entry is never offered as a weapon of its own.
for _k2 in [k for k in WEAPONS if k.startswith("2H")]:
    _base = [k for k in WEAPONS if not k.startswith("2H") and (k == _k2[2:] or k.startswith(_k2[2:]))]
    _base = [k for k in _base if k == _k2[2:]] or _base
    if len(_base) != 1:
        raise ValueError(f"WEAPONS: 2H profile {_k2!r} matches {_base or 'no weapon'}")
    WEAPONS[_base[0]].setdefault("profile_2h", _k2)
WEAPON_2H_PROFILES = {v["profile_2h"]: k for k, v in WEAPONS.items() if v.get("profile_2h")}   # "2H…" entry → its weapon
CAVALRY_WEAPONS = ("Cavalry Spear", "Lance")   # what "Cavalry" names in rules text (First Charge); keep in step with the Stable/Saddlery unlocks
RANGED_WEAPON = [UNSTOPPABLE, NO_PARRY, DEADLY]
RANGED = {
    "Hunting Bow": {"ap": -1, "init":  5, "tier": "Crude",   "tags": [TWO_H, UNSTOPPABLE, DEADLY, NO_PARRY]},
    "Javelin":     {"ap": -2, "init":  5, "tier": "Cast",    "tags": [DEADLY, UNSTOPPABLE, HOOK_1, DESTROY_SHIELD, ONE_SHOT], 'note': 'Cannot Florentine'},
    "Longbow":     {"ap": -3, "init":  5, "tier": "Wrought", "tags": [TWO_H, UNSTOPPABLE, DEADLY, NO_PARRY]},
    "Pilum":       {"ap": -4, "init":  5, "tier": "Forged",  "tags": [DEADLY, UNSTOPPABLE, HOOK_2, DESTROY_SHIELD, ONE_SHOT], 'note': 'Cannot Florentine'},   # Nov 21 2026: Forged, AP -4 (Nov 20 trial: Crafted AP -5, Hook 1; was AP -4, Hook 2)
    "Crossbow":    {"ap": -5, "init":  5, "tier": "Crafted", "tags": [TWO_H, UNWIELDY, DEADLY, UNSTOPPABLE, HOOK_1, NO_PARRY]},   # Nov 21 2026: Crafted, AP -5 (Nov 20 trial: Forged AP -4, no One-Shot, Hook 1; was AP -5, Hook 2, One-Shot) #'note': "Tower Shield only (no other shield), cannot Dual Wield"
    "Arquebus":    {"ap": -8, "init":  5, "tier": "Crude",   "tags": [TWO_H, STEADY, DEADLY, UNSTOPPABLE, HOOK_2, NO_PARRY], 'note': "May only use the Fighting Formation, Defensive Formation or Fall Back Tactics.", 'requires': ["Artillery Park"], 'tactics_allowed': ["Fighting Formation", "Defensive Formation", "Fall Back"]},   # Dec 28 2026 (designer): + Defensive Formation (a Forest, or a Tower Shield, left it no Tactic in the first Skirmish)
   
}

SHIELDS = {
    None:            {"save_bonus": 0, "init":  0, "tier": None,     "tags": []},
    "Buckler Shield":{"save_bonus": 1, "init":  0, "tier": "Crude",  "tags": [MINUS_1_TBH]},
    "Targe Shield":  {"save_bonus": 1, "init": -1, "tier": "Cast",   "tags": [UNWIELDY, SHIELDED_2]},
    "Kite Shield":   {"save_bonus": 2, "init": -1, "tier": "Wrought","tags": [STEADY, SHIELDED_2]},   # Nov 8 2026: no Steady, Initiative 0
    "Tower Shield":  {"save_bonus": 2, "init": -2, "tier": "Forged", "tags": [UNWIELDY, CRUDE, SHIELDED_3]}, # no Parry + Shielded 3 (Steady dropped, Shielded 3: Nov 8 2026)
    "Heater Shield": {"save_bonus": 3, "init": -1, "tier": "Crafted","tags": [SHIELDED_2, IMMUNE_DESTROY_SHIELD]}, #, IMMUNE_HOOK  # Nov 15 2026: + Immune Hook. Nov 8 2026: Save +2, Shielded 2; Immune Destroy Shield back on the Heater
}

ARMORS = {
    "Cloth":       {"save": 10, "tier": None,      "tags": []},
    "Gambeson":    {"save":  8, "tier": "Crude",   "tags": []},
    "Leather":     {"save":  7, "tier": "Cast",    "tags": []},
    "Chainmail":   {"save":  6, "tier": "Wrought", "tags": []},
    "Full Plate":  {"save":  4, "tier": "Forged",  "tags": ["Init -1"]},   # Nov 9 2026: Initiative -1 every Skirmish (combat only)
    "Gothic Plate":{"save":  4, "tier": "Crafted", "tags": [ARTICULATED]},   # Dec 18 2026 (designer, option C): 4+, Articulated; no Hardened or Immune Strained. Earlier Dec 18: 3+. Nov 9 2026: 3+, Articulated dropped (was Fluted AP -1 + Immune Strained)
}

# ── BOARD GAME VERSION GEAR (RENOWN_TIER_GEAR=1) ───────────────────────────
# The complete lists: edit an item here and it changes in the board game version only. They replace the four tables above there
# (further down, at "if TIER_GEAR:"); nothing is carried over from them. An item not listed doesn't exist in this version.
TIER_GEAR_WEAPONS = {
    #                    AP        Initiative   Tier               Keywords
    "Farm Tools":     {"ap":   0, "init": 2, "tier": "Crude",   "tags": [UNBALANCED]},
    "Spears":         {"ap":  -1, "init": 3, "tier": "Cast",    "tags": [TWO_H, STEADY, DEADLY, UNSTOPPABLE, UNBALANCED]},
    "Arming Sword":   {"ap":  -2, "init": 2, "tier": "Wrought", "tags": [STEADY, "Parry +1"]},
    "Halberd":        {"ap":  -3, "init": 3, "tier": "Wrought", "tags": [TWO_H, HOOK_1, UNSTOPPABLE]},
    "Cavalry Spear":  {"ap":  -2, "init": 3, "tier": "Wrought", "tags": [UNWIELDY, UNSTOPPABLE, UNBALANCED],
                       "note": "No Florentine or Ranged Weapon; can't use the Defensive Formation Tactic.", "tactics_banned": ["Defensive Formation"]},
    "Pike":           {"ap":  -4, "init": 4, "tier": "Forged",  "tags": [TWO_H, UNWIELDY, DEADLY, UNSTOPPABLE, UNBALANCED]},
    "Bastard Sword":  {"ap":  -3, "init": 3, "tier": "Forged",  "tags": [STEADY, "Parry +1"], "note": "Cannot Florentine."},
    "War Hammer":     {"ap":  -6, "init": 1, "tier": "Forged",  "tags": [TWO_H, HOOK_2, CLEAVE]},
    "Lance":          {"ap":  -5, "init": 3, "tier": "Crafted", "tags": [STEADY, UNWIELDY, UNSTOPPABLE, UNBALANCED, DEADLY],
                       "note": "No Florentine or Ranged Weapon; can't use the Defensive Formation Tactic.", "tactics_banned": ["Defensive Formation"]},
    "Estoc":          {"ap":  -5, "init": 2, "tier": "Crafted", "tags": [STEADY, DEADLY, UNSTOPPABLE, "Parry +1", NEGATE_GUSSETED]},
    "Poleaxe":        {"ap":  -5, "init": 3, "tier": "Crafted", "tags": [TWO_H, DEADLY, UNSTOPPABLE, HOOK_2]},
}
TIER_GEAR_RANGED = {
    "Hunting Bow":    {"ap":  -1, "init": 5, "tier": "Crude",   "tags": [TWO_H, UNSTOPPABLE, DEADLY, UNBALANCED]},
    "Longbow":        {"ap":  -2, "init": 5, "tier": "Wrought", "tags": [TWO_H, UNSTOPPABLE, DEADLY, UNBALANCED]},
    "Pilum":          {"ap":  -3, "init": 4, "tier": "Forged",  "tags": [DEADLY, UNSTOPPABLE, HOOK_2, DESTROY_SHIELD, ONE_SHOT], "note": "Cannot Florentine"},
    "Crossbow":       {"ap":  -3, "init": 5, "tier": "Crafted", "tags": [TWO_H, UNWIELDY, DEADLY, UNSTOPPABLE, HOOK_1, UNBALANCED]},
    "Arquebus":       {"ap":  -4, "init": 5, "tier": "Crude",   "tags": [TWO_H, STEADY, DEADLY, UNSTOPPABLE, HOOK_2, UNBALANCED],
                       "note": "May only use the Fighting Formation, Defensive Formation or Fall Back Tactics.", "requires": ["Artillery Park"], "tactics_allowed": ["Fighting Formation", "Defensive Formation", "Fall Back"]},   # Dec 28 2026 (designer): + Defensive Formation (a Forest left it no Tactic in the first Skirmish)
}
TIER_GEAR_SHIELDS = {
    None:             {"save_bonus": 0, "init":  0, "tier": None,      "tags": []},
    "Kite Shield":    {"save_bonus": 1, "init": -1, "tier": "Wrought", "tags": [STEADY, MINUS_1_TBH]},
    "Heater Shield":  {"save_bonus": 2, "init": -1, "tier": "Crafted", "tags": [MINUS_1_TBH, IMMUNE_DESTROY_SHIELD]},
}
TIER_GEAR_ARMORS = {
    "Cloth":          {"save": 10, "tier": None,      "tags": []},
    "Gambeson":       {"save":  8, "tier": "Crude",   "tags": []},
    "Leather":        {"save":  7, "tier": "Cast",    "tags": []},
    "Chainmail":      {"save":  6, "tier": "Wrought", "tags": []},
    "Cuirass":        {"save":  5, "tier": "Forged",  "tags": []},
    "Full Plate":     {"save":  4, "tier": "Crafted", "tags": []},
}
TIER_GEAR_RETINUES = {"Marines": {"endurance": 3}}   # only what differs from RETINUES

# ── Tier ladder ────────────────────────────────────────────────────────────
# Worst → best; each tier unlocked by the named Industry node.
TIERS = ["Crude", "Cast", "Wrought", "Forged", "Crafted"]
TIER_UNLOCK = {
    "Crude":   None,
    "Cast":    "Furnace",
    "Wrought": "Blacksmith",
    "Forged":  "Forge",
    "Crafted": "Advanced Blast Furnace",
}


# ── Domain Standing combat effects (Escalation) ───────────────────────────
# Standings: Rising = 3, Established = 6, Sovereign = 10 domain points.
STANDING_EFFECTS = {
    ("Prowess", "Established"): "Gain Parry.", #Remove "Parry"
    ("Prowess", "Sovereign"): "Immune Blunder",
    #("Piety",   "Sovereign"): "Morale +1",
    #("Piety", "Sovereign"): "Immune Panic",
    ("Cunning", "Established"): "Opponent gains Strained.", #Remove "Foes gain Blunder in first Skirmish"
    ("Cunning", "Sovereign"):   "Opponent gains Blunder in the first Skirmish.", #Remove "Foes gain Strained"
}
	
# ── Tactics ────────────────────────────────────────────────────────────────
def _m(I=0, TH=0, TS=0, end=False, no_combat=False, endurance_loss=True, strain=False, blunder=False):
    """One side's result in a Tactic pairing. blunder=True: that side Blunders this Skirmish (to-Strike set to
    BLUNDER_THR+, as at Initiative INITIATIVE_MIN or lower); Immune Blunder negates it."""
    return {"I": I, "TH": TH, "TS": TS,
            "end": end, "no_combat": no_combat, "endurance_loss": endurance_loss,
            "strain": strain, "blunder": blunder}

# ============================================================================
# TACTIC PAIRINGS — SINGLE SOURCE OF TRUTH. Edit tactic interactions HERE.
# One record per pairing: (X, Y) -> (X's cell, Y's cell). The mirror (Y, X) is filled in below, so each
# interaction is written once; listing both (X, Y) and (Y, X) is an error. Records run in TACTICS order
# (each Tactic against itself and every Tactic after it).
# Each cell is _m(I=, TH=, TS=, end=, no_combat=, strain=, blunder=). All values are the named side's OWN
# modifier (lower TH/TS target = better). TACTIC_MATRIX (both orders) is built from this; nothing edits it.
# ============================================================================
TACTIC_PAIRS = {
    # -- Scout -- Find an Opening: gain Initiative
    ("Scout", "Scout"):                            (_m(I=1)        , _m(I=1)),
    ("Scout", "Ambush"):                           (_m(I=1, TH=1)  , _m(I=-1)),
    ("Scout", "Flank"):                            (_m(TH=1)       , _m()),
    ("Scout", "Charge"):                           (_m(I=-1)       , _m(I=1, TH=1)),
    ("Scout", "Fighting Formation"):               (_m()           , _m(TH=1)),
    ("Scout", "Defensive Formation"):              (_m(I=1)        , _m(I=-1)),
    ("Scout", "Fall Back"):                        (_m(end=True)   , _m(end=True, strain=True)),
    # -- Ambush -- Lie in Wait: gain Initiative & Save when sprung, lose everything when read
    ("Ambush", "Ambush"):                          (_m(I=-1, TS=1) , _m(I=-1, TS=1)),
    ("Ambush", "Flank"):                           (_m(TS=-1)      , _m(TH=1)),
    ("Ambush", "Charge"):                          (_m(I=1, TS=1)  , _m(I=-1, TS=-1)),
    ("Ambush", "Fighting Formation"):              (_m(I=1, TS=1)  , _m(I=-1)),
    ("Ambush", "Defensive Formation"):             (_m(I=1, TH=1)        , _m(TS=1, I=-1)),
    ("Ambush", "Fall Back"):                       (_m(end=True)   , _m(end=True, strain=True)),
    # -- Flank -- Outmanoeuvre: enemy loses Save, risk enemy gains Strike
    ("Flank", "Flank"):                            (_m(no_combat=True), _m(no_combat=True)),
    ("Flank", "Charge"):                           (_m(I=-1, TH=-1), _m(I=1, TH=1)),
    ("Flank", "Fighting Formation"):               (_m()           , _m(TS=-1, TH=1)),
    ("Flank", "Defensive Formation"):              (_m()           , _m(TS=-1)),
    ("Flank", "Fall Back"):                        (_m(I=-1)       , _m(I=1, TH=1)),
    # -- Charge -- Strike Hard: gain Initiative & Strike, risk Save
    ("Charge", "Charge"):                          (_m(TH=1)       , _m(TH=1)),
    ("Charge", "Fighting Formation"):              (_m(I=1, TH=1)  , _m(I=-1, TH=1)),
    ("Charge", "Defensive Formation"):             (_m(TS=-1, I=-1), _m(TS=2, I=1)),   # Nov 28 2026: Initiative flipped (the braced line meets the Charge first); defender Save +2
    ("Charge", "Fall Back"):                       (_m(I=1, TH=1)  , _m(I=-1, blunder=True)),   # Nov 24 2026: caught retreating — Fall Back Blunders
    # -- Fighting Formation -- Close Order: gain Strike, lose Initiative
    ("Fighting Formation", "Fighting Formation"):  (_m(I=-1, TH=1) , _m(I=-1, TH=1)),
    ("Fighting Formation", "Defensive Formation"): (_m(TH=1)       , _m()),
    ("Fighting Formation", "Fall Back"):           (_m(TH=1)       , _m()),
    # -- Defensive Formation -- Braced for Attack: gain Save vs attackers, lose Initiative
    ("Defensive Formation", "Defensive Formation"):(_m(TS=1)       , _m(TS=1)),
    ("Defensive Formation", "Fall Back"):          (_m(end=True)   , _m(end=True, strain=True)),
    # -- Fall Back --
    ("Fall Back", "Fall Back"):                    (_m(end=True)   , _m(end=True)),
}


def _tactic_matrix(pairs):
    """Every ordered pairing from one record each: (X, Y) as written, (Y, X) mirrored."""
    tm = {}
    for (x, y), (cx, cy) in pairs.items():
        if (y, x) in pairs and x != y:
            raise ValueError(f"TACTIC_PAIRS lists both ({x}, {y}) and ({y}, {x}): keep one")
        tm[(x, y)] = (cx, cy)
        tm[(y, x)] = (cy, cx)
    return tm


TACTIC_MATRIX = _tactic_matrix(TACTIC_PAIRS)
 
TACTICS = ["Scout", "Ambush", "Flank", "Charge", "Fighting Formation", "Defensive Formation", "Fall Back"]
_missing = [(x, y) for x in TACTICS for y in TACTICS if (x, y) not in TACTIC_MATRIX]
if _missing:
    raise ValueError(f"TACTIC_PAIRS is missing pairings: {_missing}")
# One line per tactic shown in the board's Tactics matchups panel (objective / risk, in your words). Empty = not shown.
TACTIC_NOTES = {
    "Scout": "Find an Opening",
    "Ambush": "Lie in Wait",
    "Flank": "Outmaneuver",
    "Charge": "Strike Hard",
    "Fighting Formation": "Close Order",
    "Defensive Formation": "Brace for Attack",
}
# Battle chronicle (board, Battle view): one line per event, read as the Battle happens. Each list is a set of variants
# (the board picks one); fill-ins: {side} {foe} player / camp names · {troops} {foe_troops} Retinue plurals ·
# {weapon} {armor} {foe_weapon} {foe_armor} · {tactic} {foe_tactic} · {n} dice · {hits} {saved} {lost} {left} {tens} counts ·
# {need} the number to roll · {mod} the roll modifier ("+1", "−1", "no modifier") · {sk} the Skirmish.
# Strike lines pick by how many dice made it: _high (60%+), _mid, _low, _none. Edit freely; unknown fill-ins print as-is.
BATTLE_NARRATION = {
    # plurals as players see them (NAME_DISPLAY: Man-at-Arms shows as Warriors, Sergeant as Men-at-Arms, Knight Templar as White Princes)
    "plural": {"Levy": "levies", "Man-at-Arms": "warriors", "Sergeant": "men-at-arms", "Marines": "sellswords", "Knight Templar": "white princes"},
    "reveal": ["Skirmish {sk}: {side} commit to {tactic}; {foe} answer with {foe_tactic}.",
               "Skirmish {sk} opens: {tactic} from {side}, {foe_tactic} from {foe}."],
    "first": ["{side} move first.", "{side}'s {troops} are quicker to the blow."],
    "strike_high": ["{side}'s {troops} drive in with {weapon}: {hits} of {n} blows land (needing {need}, {mod}).",
                    "A hard press from {side} — {hits} of {n} {weapon} strikes find their mark."],
    "strike_mid":  ["{side}'s {troops} trade blows with {weapon}; {hits} of {n} land (needing {need}, {mod}).",
                    "{hits} of {side}'s {n} strikes get through the press."],
    "strike_low":  ["{side}'s {troops} swing wide: only {hits} of {n} {weapon} strikes land (needing {need}, {mod}).",
                    "The {foe_troops} hold the line — {side} land just {hits} of {n}."],
    "strike_none": ["Not one of {side}'s {n} strikes lands (needing {need}, {mod}).",
                    "{side}'s {troops} flail at the {foe_troops} and hit nothing."],
    "strike_tens": ["{tens} of them land with full weight ({focus})."],
    "parry":       ["{side}'s {troops} turn aside {saved} of {n} blows.", "Steel rings — {side} parry {saved} of {n}."],
    "parry_none":  ["{side} can't turn a single blow aside."],
    "riposte":     ["{tens} times {side} answer a parry with a riposte."],
    "save_good":   ["{armor} holds: {saved} of {n} saved, {lost} {troops} fall.", "{side}'s {armor} turns {saved} of {n}; {lost} go down."],
    "save_bad":    ["{armor} gives way — {lost} of {side}'s {troops} fall, only {saved} of {n} saved.",
                    "{lost} {troops} of {side} are cut down; their {armor} saves just {saved} of {n}."],
    "save_none":   ["Every blow is turned — {side}'s {armor} saves all {n}."],
    "recover":     ["{saved} of {side}'s fallen {troops} stagger back to their feet."],
    "panic_hold":  ["{side}'s {troops} waver but hold."],
    "panic_lose":  ["Panic runs through {side}'s ranks — {lost} {troops} flee."],
    "break":       ["Exhausted, {side}'s line buckles: {lost} {troops} lost."],
    "skirmish_end":["Skirmish {sk} ends: {side} have {left} {troops} left."],
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 04 · CULTURES — the 15 cultures
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
 


# CULTURES: the 15 worldlore cultures as playstyles (replaces PLAYSTYLES).
# Names/domains match renown_worldlore.CULTURES. Read by references/playstyle_reference.py.
# type      : pure | pair | triple | centre
# domains   : culture's domains, lead first (drives banner colours)
# monuments : Monument nodes (NODES type == 'Monument') - standing path is derived from their unlocks
# wonders   : keys of WONDERS
# actions   : "Action" or "Action: mode" - Action must be a key of ACTIONS
# factions  : keys of FACTIONS; every faction maps to at least one culture (duplicates allowed)
# radar     : relative emphasis 1-5 on the seven reference axes
# archetype : playstyle label "<pace> <style>" — set from AI_TEMPERAMENT (pace, style); edit it there
# Culture view filter (settlement board): a player may pick a culture to focus the Holding tree / catalog on its
# Domains, Monuments and Wonders. No game effect. CULTURE_SELF_MADE is the name of "no culture" (everything shown).
CULTURE_SELF_MADE = "Self-made"

CULTURES = {
    # ---- pure ----
    'Trusteki': {
        'type': 'pure', 'domains': ['Industry'],
        'monuments': ['Office of Works', 'Manor House', 'Polish House', 'Port Authority'],
        'wonders':   (['The Grand Exchange', 'High Chancery'] if INFRA_ON else []),
        'actions':   ['Build', 'Repair', *(['Improve'] if INFRA_ON else [])],
        'factions':  ['The Verdant Kingdom', 'The Illuminated Order', 'The Hermit Crown'],
        'mechanic_name': ['Independent, but Ambitious', 'Knowledge is Power', 'Peaceful & Inventive', 'Mercantile Pact', 'Integrated Arms', 'Friends in High Places', 'Tunnellers', 'Prosperity for All', 'Heart of Trade'],
        'radar': {'military_solutions': 3, 'economy_generators': 5, 'faith_management': 3, 'doubt_warfare': 1,
                  'political_control': 3, 'board_presence': 3, 'degenerate_punishment': 2},
    },
    'Kraghs': {
        'type': 'pure', 'domains': ['Prowess'],
        'monuments': ['Royal Pavilion', 'Marshal Tiltyard', 'Ministry of Military Strategy', 'Baggage Train'],
        'wonders':   (['Colossus'] if INFRA_ON else []),
        'actions':   ['Battle', 'Pillage', 'Raze'],
        'factions':  ['The Boundless Steppe', 'The Final Word', 'The Wandering Crown', 'The Ancient Wilds', 'The Winter Wolves','The Yew Heart'],
        'mechanic_name': ['Horsemasters', 'The Decider', 'Pillagers', 'Archery is a Way of Life', 'Terrain Negotiators', 'Occupy', 'Scavengers', 'Siege Specialists', 'The Highest Bidder'],
        'radar': {'military_solutions': 5, 'economy_generators': 1, 'faith_management': 3, 'doubt_warfare': 2,
                  'political_control': 2, 'board_presence': 5, 'degenerate_punishment': 4},
    },
    'Ithiss': {
        'type': 'pure', 'domains': ['Cunning'],
        'monuments': ["Thieves' Guild", *(['Outlaw Rookery'] if BANDIT_OPTIONS["bandits"] else []), 'Whispering Undercroft', 'Outrider Intercept Post'],
        'wonders':   (['High Chancery'] if INFRA_ON else []),
        'actions':   ['Raze', *(['Foster Rebellion'] if BANDIT_OPTIONS["bandits"] else []), 'Intercept Caravan'],
        'factions':  ['The Bandit King', 'The Crimson Tide', 'The Illusionists'],
        'mechanic_name': ['Fiends in Low Places', 'Uncharted Sea Lanes', 'Pestilence', 'Masters of Duplicity', 'Mimic', 'Double Speak', 'Knowledge is Power', 'Royal Marriage', 'Friends in High Places'],
        'radar': {'military_solutions': 2, 'economy_generators': 3, 'faith_management': 1, 'doubt_warfare': 5,
                  'political_control': 3, 'board_presence': 2, 'degenerate_punishment': 5},
    },
    'Lenavorites': {
        'type': 'pure', 'domains': ['Piety'],
        'monuments': ['Senate Hall', 'Inquisitorial Palace', 'Exalted Basilica', 'Papal Palace'],
        'wonders':   (['The Eternal Sepulchre', 'High Chancery'] if INFRA_ON else []),
        'actions':   ['Tithe', 'Send Missionaries', 'Spread Truth'],
        'factions':  ['The Sacred Throne', 'The Undying Flame','The Iron Faith', 'The Hermit Crown'],
        'mechanic_name': ['Fortress of Faith', 'Sacrosanct', 'Martyrdom', 'Arts & Humanities / Hearts & Minds', 'Friends in High Places', 'Palatine'],
        'radar': {'military_solutions': 2, 'economy_generators': 3, 'faith_management': 5, 'doubt_warfare': 3,
                  'political_control': 3, 'board_presence': 1, 'degenerate_punishment': 3},
    },
    # ---- pairs ----
    'Belvareth': {
        'type': 'pair', 'domains': ['Piety', 'Prowess'],
        'monuments': ["Preceptory of the Knight's Templar", 'Royal Pavilion', 'Exalted Basilica', 'Marshal Tiltyard'],
        'wonders':   (['The Eternal Sepulchre', 'Colossus'] if INFRA_ON else []),
        'actions':   ['Sacred War', 'Battle', 'Spread Truth'],
        'factions':  ['The Bloodied Cross', 'The Blazing Standard', 'The Undying Flame', 'The Iron Faith'],
        'mechanic_name': ['Prophets of War', 'Inexorable', 'Sacrosanct', 'Fortress of Faith', 'Siege Specialists', 'Wise & Suspicious', 'Martyrdom'],
        'radar': {'military_solutions': 5, 'economy_generators': 2, 'faith_management': 4, 'doubt_warfare': 3,
                  'political_control': 2, 'board_presence': 3, 'degenerate_punishment': 2},
    },
    'Vorghith': {
        'type': 'pair', 'domains': ['Prowess', 'Cunning'],
        'monuments': ['Outrider Intercept Post', 'Baggage Train', *(['Outlaw Rookery'] if BANDIT_OPTIONS["bandits"] else []), 'Marshal Tiltyard'],
        'wonders':   (['Colossus'] if INFRA_ON else []),
        'actions':   ['Pillage', 'Intercept Caravan', 'March'],
        'factions':  ["The Squatters' Crown", 'The Winter Wolves', 'The Bandit King','The Smoldering Crown', 'The Elder Grove'],
        'mechanic_name': ['Pillagers', 'Reckless', 'Wandering Nomads', 'Occupy', 'Horsemasters', 'The Decider', 'Wise & Suspicious'],
        'radar': {'military_solutions': 4, 'economy_generators': 2, 'faith_management': 1, 'doubt_warfare': 4,
                  'political_control': 3, 'board_presence': 4, 'degenerate_punishment': 5},
    },
    'Drakteni': {
        'type': 'pair', 'domains': ['Prowess', 'Industry'],
        'monuments': ['Advanced Blast Furnace', 'Ministry of Military Strategy', 'Artillery Park', 'Imperial Palace', 'Baggage Train'],
        'wonders':   (['Colossus'] if INFRA_ON else []),
        'actions':   ['Lay Siege', *(['Improve'] if INFRA_ON else []), 'Negotiate'],
        'factions':  ['The Battering Ram', 'The Yew Heart', 'The Sublime Gate', 'The Final Word'],
        'mechanic_name': ['The Decider','Siege Specialists', 'Archery is a Way of Life', 'Integrated Arms', 'Friends in High Places', 'Tunnellers', 'Horsemasters', 'The Monarch'],
        'radar': {'military_solutions': 5, 'economy_generators': 4, 'faith_management': 2, 'doubt_warfare': 2,
                  'political_control': 3, 'board_presence': 4, 'degenerate_punishment': 2},
    },
    'Prezish': {
        'type': 'pair', 'domains': ['Cunning', 'Industry'],
        'monuments': ['Aristocratic Court', "Thieves' Guild", 'Port Authority', 'Polish House', 'Manor House'],
        'wonders':   (['The Grand Exchange', 'High Chancery'] if INFRA_ON else []),
        'actions':   ['Intercept Caravan', 'Sign Treaty: Trade Agreement', 'Build'],
        'factions':  ['The Merchant Republics', 'The Gilded Path', 'The Grand Compact', 'The Crimson Tide'],
        'mechanic_name': ['Heart of Trade', 'Mercantile Pact', 'Uncharted Sea Lanes', 'Independent, but Ambitious', 'Royal Marriage', 'Patient Court', 'Friends in High Places', 'Double Speak', 'Masters of Duplicity'],
        'radar': {'military_solutions': 2, 'economy_generators': 5, 'faith_management': 2, 'doubt_warfare': 4,
                  'political_control': 3, 'board_presence': 1, 'degenerate_punishment': 3},
    },
    'Shassolin': {
        'type': 'pair', 'domains': ['Cunning', 'Piety'],
        'monuments': ['Senate Hall', 'Inquisitorial Palace', 'Ossuary Crypt', 'Serfdom'],
        'wonders':   (['High Chancery', 'The Eternal Sepulchre'] if INFRA_ON else []),
        'actions':   ['Send Missionaries', 'Tithe', 'Destabilize'],
        'factions':  ['The Ashen Vale','The Forked Tongue', "The Iron Faith"],
        'mechanic_name': ['Friends in High Places', 'Royal Marriage', 'Palatine', 'Pestilence', 'Double Speak', 'Arts & Humanities / Hearts & Minds', 'Fortress of Faith', 'Knowledge is Power', 'Patient Court'],
        'radar': {'military_solutions': 2, 'economy_generators': 2, 'faith_management': 4, 'doubt_warfare': 5,
                  'political_control': 4, 'board_presence': 1, 'degenerate_punishment': 5},
    },
    'Madekites': {
        'type': 'pair', 'domains': ['Piety', 'Industry'],
        'monuments': ['Office of Works', 'Papal Palace', 'Exalted Basilica', 'Port Authority', 'Manor House'],
        'wonders':   (['The Eternal Sepulchre', 'The Grand Exchange'] if INFRA_ON else []),
        'actions':   [*(['Improve'] if INFRA_ON else []), 'Build', 'Spread Truth'],
        'factions':  ['The Iron Faith', 'The Gilded Crescent', 'The Tunnellers', 'The Verdant Kingdom'],
        'mechanic_name': ['Fortress of Faith', 'Palatine', 'Arts & Humanities / Hearts & Minds', 'Knowledge is Power', 'Prosperity for All', 'Unimpeachable', 'Sacrosanct', 'Peaceful & Inventive', 'Terrain Negotiators'],
        'radar': {'military_solutions': 3, 'economy_generators': 5, 'faith_management': 4, 'doubt_warfare': 3,
                  'political_control': 2, 'board_presence': 1, 'degenerate_punishment': 3},
    },
    # ---- triples ----
    'Cailendroffs': {
        'type': 'triple', 'domains': ['Piety', 'Prowess', 'Cunning'],
        'monuments': ['Inquisitorial Palace', 'Royal Pavilion', "Preceptory of the Knight's Templar", 'Whispering Undercroft'],
        'wonders':   (['Colossus', 'High Chancery'] if INFRA_ON else []),
        'actions':   ['Sacred War', 'Negotiate', 'Send Missionaries'],
        'factions':  ['The Crowned Star', 'The Entwined Crown', 'The Hermit Crown', 'The Bloodied Cross'],
        'mechanic_name': ['The Monarch', 'Royal Marriage', 'Independent, but Ambitious', 'Prophets of War', 'The Decider', 'Martyrdom', 'Inexorable', 'Integrated Arms', 'Friends in High Places', 'Wise & Suspicious'],
        'radar': {'military_solutions': 4, 'economy_generators': 1, 'faith_management': 4, 'doubt_warfare': 3,
                  'political_control': 4, 'board_presence': 4, 'degenerate_punishment': 3},
    },
    'Sarkopekt': {
        'type': 'triple', 'domains': ['Cunning', 'Industry', 'Prowess'],
        'monuments': ['Outrider Intercept Post', 'Baggage Train', 'Advanced Blast Furnace', 'Artillery Park'],
        'wonders':   (['Colossus', 'The Grand Exchange'] if INFRA_ON else []),
        'actions':   ['Battle', 'Sabotage', 'March'],
        'factions':  ['The Broken Banner', 'The Sublime Gate', 'The Iron Shore', 'The Boundless Steppe', 'The Ancient Wilds',
                      'The Battering Ram'],
        'mechanic_name': ['Siege Specialists', 'Horsemasters', 'Tunnellers', 'Scavengers', 'Terrain Negotiators', 'The Highest Bidder', 'Reckless', 'Occupy', 'Wandering Nomads', 'Archery is a Way of Life', 'The Decider', 'Uncharted Sea Lanes'],
        'radar': {'military_solutions': 4, 'economy_generators': 4, 'faith_management': 1, 'doubt_warfare': 3,
                  'political_control': 2, 'board_presence': 5, 'degenerate_punishment': 5},
    },
    'Ossensteins': {
        'type': 'triple', 'domains': ['Cunning', 'Piety', 'Industry'],
        'monuments': ['Office of Works', 'Aristocratic Court', 'Whispering Undercroft', 'Studium Generale', 'Ossuary Crypt', 'Exalted Basilica'],
        'wonders':   (['The Grand Exchange', 'High Chancery'] if INFRA_ON else []),
        'actions':   ['Tithe', 'Destabilize', *(['Improve'] if INFRA_ON else [])],
        'factions':  ['The Hall of Masks', 'The Forked Tongue', 'The Velvet Hand', 'The Illusionists', 'The Illuminated Order',
                      'The Eternal Court'],
        'mechanic_name': ['Patient Court', 'Mercantile Pact', 'Knowledge is Power', 'Fortress of Faith', 'Independent, but Ambitious', 'Sacrosanct', 'Heart of Trade', 'Uncharted Sea Lanes', 'Double Speak', 'Friends in Low Places', 'Pestilence'],
        'radar': {'military_solutions': 1, 'economy_generators': 5, 'faith_management': 4, 'doubt_warfare': 3,
                  'political_control': 5, 'board_presence': 1, 'degenerate_punishment': 4},
    },
    'Voldrastel': {
        'type': 'triple', 'domains': ['Piety', 'Industry', 'Prowess'],
        'monuments': ['Papal Palace', 'Imperial Palace', "Preceptory of the Knight's Templar", 'Ministry of Military Strategy', 'Port Authority'],
        'wonders':   (['The Grand Exchange', 'The Eternal Sepulchre'] if INFRA_ON else []),
        'actions':   ['Sacred War', 'Muster', 'Repair'],
        'factions':  ['The Iron Throne', 'The Grand Compact', 'The Pale Throne', 'The Merchant Republics'],
        'mechanic_name': ['Unimpeachable', 'Mercantile Pact', 'Heart of Trade', 'Inexorable', 'Sacrosanct', 'Uncharted Sea Lanes', 'Friends in High Places', 'Siege Specialists', 'Horsemasters', 'The Decider', 'Integrated Arms', 'The Monarch'],
        'radar': {'military_solutions': 3, 'economy_generators': 4, 'faith_management': 4, 'doubt_warfare': 1,
                  'political_control': 3, 'board_presence': 3, 'degenerate_punishment': 2},
    },
    # ---- centre ----
    'Astravantheliad': {
        'type': 'centre', 'domains': ['Piety', 'Prowess', 'Cunning', 'Industry'],
        'monuments': ['Senate Hall', 'Studium Generale', 'Aristocratic Court', 'Office of Works'],
        'wonders':   (['High Chancery', 'The Grand Exchange', 'The Eternal Sepulchre', 'Colossus'] if INFRA_ON else []),
        'actions':   ['Negotiate', 'Sign Treaty', 'End Treaty'],
        'factions':  ['The Dukedom', 'The Eternal Court', 'The Illuminated Order', 'The Luminous Court',
                      'The Inner Circle'],
        'mechanic_name': ['Patient Court', 'Knowledge is Power', 'The Duke', 'Royal Marriage', 'Heart of Trade', 'Friends in High Places', 'The Monarch', 'Peaceful & Inventive', 'Palatine', 'Masters of Duplicity','Luxury Trades'],
        'radar': {'military_solutions': 2, 'economy_generators': 3, 'faith_management': 4, 'doubt_warfare': 3,
                  'political_control': 5, 'board_presence': 2, 'degenerate_punishment': 3},
    },
}
# Monument lists for the short paths (Dec 22 2026, designer): each Monument is the culture fit of one culture, its signature first, by lore
# and Domains. Every other Monument whose Domains are all the culture's own is a general fit (worked out by the AI, no list). The four
# Moot Hill Monuments join when they are in the data: Vehmic Court Cailendroffs, Condotta House Sarkopekt, Pardoner's Hall
# Ossensteins, Prince-Bishopric Voldrastel
SHORT_PATH_MONUMENTS = {
    "Trusteki":        ["Office of Works", "Court Armoury", "Manor House"],
    "Kraghs":          ["Marshal Tiltyard", "Baggage Train"],
    "Ithiss":          ["Thieves' Guild", "Black Hold"],
    "Lenavorites":     ["Papal Palace", "Inquisitorial Palace"],
    "Belvareth":       ["Preceptory of the Knight's Templar", "Royal Pavilion"],
    "Vorghith":        ["Outrider Intercept Post", "Ballistarium"],
    "Drakteni":        ["Advanced Blast Furnace", "Artillery Park", "Ministry of Military Strategy"],
    "Prezish":         ["Aristocratic Court", "Polish House"],
    "Shassolin":       ["Serfdom", "Ossuary Crypt"],
    "Madekites":       ["Exalted Basilica", "Sacristy Redoubt"],
    "Cailendroffs":    ["Imperial Palace"],
    "Sarkopekt":       ["Fleet Anchorage"],
    "Ossensteins":     ["Whispering Undercroft"],
    "Voldrastel":      ["Port Authority", "College of Arms"],
    "Astravantheliad": ["Studium Generale", "Senate Hall"],
}
TIER_GEAR_MONUMENTS = {   # Dec 23 2026, designer: College of Arms is retired; Voldrastel take Court Armoury (and keep Prince-Bishopric to come)
    "Trusteki":        ["Office of Works", "Manor House"],
    "Voldrastel":      ["Port Authority", "Court Armoury"],
}
# The new Monuments' cultures, as in the Board Game
NEW_MONUMENT_CULTURES = {"Lenavorites": "Absolving Seminary", "Shassolin": "Concordant Archlavra", "Cailendroffs": "Vehmic Court",
                         "Sarkopekt": "Condotta House", "Ossensteins": "Pardoner's Hall", "Voldrastel": "Prince-Bishopric"}
if NEW_MONUMENTS:
    for _c, _m in NEW_MONUMENT_CULTURES.items(): CULTURES[_c]["monuments"].append(_m)
if SHORT_PATHS:
    if TIER_GEAR: SHORT_PATH_MONUMENTS.update(TIER_GEAR_MONUMENTS)
    for _c, _m in SHORT_PATH_MONUMENTS.items(): CULTURES[_c]["monuments"] = list(_m)


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 05 · HOLDINGS — NODES (the Holding graph), groups, scope, lines, Monument summaries, Holding keywords
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════


# ── NODES — THE master Holding graph. EDIT HERE. ──
# Per Holding: group (a HOLDING_GROUPS id; `type` is derived from it), root, unlock (Standing gate), innate (the
# Holding's effect), efficient (its Mastery Chain parent(s); `builds_into` is derived), monument, deprecated.
# terrain: Territory types (TERRAIN keys) that supply it — empty or absent = no requirement; otherwise one of them
# must lie within the Reach of the Settlement it's built in. TERRAIN "Raw Materials" and the map generator's resource
# placement are derived from this (main terrain first — see below TERRAIN).
# The sim reads HOLDING_SIM, which is derived from this text at the bottom of this file.
NODES = {
    "Quarry": {
        "group": "g_raw",
        "root": True,
        "terrain": ["Tundra", "Mountains"],
        "unlock": "-",
        "natural": True,
        "innate": "Upkeep -2000; Build Timer -1",   # Dec 23 2026 (designer): as in the board game version
        "monument": False},
    "Salt Works": {
        "group": "g_raw",
        "root": True,
        "terrain": ["Wetlands", "Tundra"],
        "unlock": "-",
        "natural": True,
        "innate": "Gold +2000; Craft +1",
        "monument": False},
    "Apiary": {
        "group": "g_raw",
        #"root": True,
        #"deprecated": True,
        "unlock": "-",
        "natural": True,
        "innate": "Gold +1000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Hamlet"],
        "monument": False},
    "Peat Bog": {
        "group": "g_raw",
        "root": True,
        "terrain": ["Wetlands"],
        "unlock": "-",
        "natural": True,
        "innate": "Gold +2000; Craft +1",
        "monument": False},
    "Forestry": {                 # shown as "Carpentry" (NAME_DISPLAY); took Carpentry's effect and children Nov 8 2026
        "group": "g_raw",
        "root": True,
        "terrain": ["Forest"],
        "unlock": "-",
        "natural": True,
        "innate": "Gold +1000; Build Timer -1",
        "monument": False},
    "Fishmongery": {
        "group": "g_raw",
        "root": True,
        "terrain": ["Water"],
        "unlock": "-",
        "natural": True,
        "innate": "Gold +2000; Craft +2",
        "monument": False},
    "Furnace": {
        "group": "g_raw",
        "root": True,
        "terrain": ["Mountains"],
        "unlock": "-",
        "natural": True,
        "innate": ("Gold +1000; Unlocks Cast Weapons" if not SIMPLE_GEAR else "Gold +1000; Craft +5"),
        "monument": False},
    "Arable Land": {              # DEPRECATED: not a root and nothing builds into it, so it can't be played; its old
        "group": "g_raw",         # dependents build into a Hamlet instead
        "deprecated": True,
        "unlock": "-",
        "natural": True,
        "innate": "+500",
        "efficient": [],
        "monument": False},
    "Common Land": {
        "group": "g_raw",
        "root": True,
        "deprecated":True,
        "unlock": "-",
        "natural": True,
        "innate": "Gold +3000; Doubt +1",
        "efficient": ["Hamlet"],          # may start a Hamlet (Hamlet = location token, not a Holding)
        "monument": False},
    "Plant Nursery": {
        "group": "g_husbandry",
        "unlock": "-",
        "natural": True,
        "innate": "Gold +1000; Craft +4",
        "efficient": "Hamlet",
        "monument": False},
    "Herb Garden": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +2000; Craft +2",
        "efficient": "Plant Nursery",
        "monument": False},
    "Animal Husbandry": {
        "group": "g_husbandry",
        "root": True,
        "terrain": [],
        "unlock": "-",
        "natural": True,
        "innate": ("Upkeep -1000; Unlocks Gambeson" if not SIMPLE_GEAR else "Upkeep -1000; Save 8"),   # Dec 20 2026 (designer): Faith +1 -> Upkeep -2000   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Hamlet",
        "monument": False},
    "Saddlery": {
        "group": "g_husbandry",
        "unlock": "1 Rising",
        "natural": True,
        "innate": ("Gold +1000; Speed +1; Unlocks Lances with Advanced Blast Furnace" if not SIMPLE_GEAR else "Gold +1000; Speed +1; AP -2; Initiative 3"),
        "efficient": ["Stable"],
        "monument": False},
    "Avenery": {
        "group": "g_husbandry",
        "unlock": "Established Prowess",
        "natural": True,
        "innate": (f"Gold +1000; Speed +1; Cavalry Spears gain {WEDGE}" if not SIMPLE_GEAR else "Gold +1000; Speed +1; AP -3; Initiative 4"),
        "efficient": ["Saddlery"],
        "monument": False},
    "Farriery": {
        "group": "g_husbandry",
        "unlock": "Established Prowess",
        "natural": True,
        "innate": (f"Gold +1000; Speed +1; Unlocks Cavalry Spears; Lances gain {WEDGE}" if not SIMPLE_GEAR else "Gold +1000; Speed +1; AP -4; Steady"),
        "efficient": ["Avenery"],
        "monument": False},
    "Marshal Tiltyard": {
        "group": "g_husbandry",
        "unlock": "Sovereign Prowess",
        "natural": True,
        "innate": ("Supply -1000; Unlocks Lances; Armies must be equipped with Lance; Initiative +1" if not SIMPLE_GEAR else "Supply -1000; AP -6; Save 7"),
        "efficient": ["Farriery"],
        "monument": True},
    "Vine Nursery": {
        "group": "g_husbandry",
        "unlock": "-",
        "natural": True,
        "innate": "In Fall: Gold +2000",
        "efficient": "Hamlet",
        "monument": False},
    "Vineyard": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "In Fall: Gold +3000",
        "efficient": "Vine Nursery",
        "monument": False},
    "Arboretum": {
        "group": "g_husbandry",
        "unlock": "-",
        "natural": True,
        "innate": "Gold +1500",
        "efficient": "Hamlet",
        "monument": False},
    "Orchard": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "In Fall: Gold +1000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Arboretum",
        "monument": False},
    "Carpentry": {                # DEPRECATED Nov 8 2026: folded into Forestry (which now displays as Carpentry)
        "group": "g_arms",
        "deprecated": True,
        "unlock": "-",
        "innate": "Gold +1000; Build Timer -1",
        "efficient": "Forestry",
        "monument": False},
    "Alchemy": {
        "group": "g_commerce",
        "unlock": "-",
        "innate": "Gold +2500; Craft +2",
        "efficient": "Peat Bog",
        "monument": False},
    "Masonry": {
        "group": "g_works",
        "unlock": "-",
        "innate": ("Build Timer -1; No Upkeep on Primitive Infrastructure; Upkeep -1000" if INFRA_ON else "Build Timer -1; Upkeep -2000"),   # Dec 21 2026 (designer): Infrastructure off = Upkeep -1000 more
        "efficient": "Quarry",
        "monument": False},
    "Butchery": {
        "group": "g_logistics",
        "unlock": "-",
        "natural": True,
        "innate": "Craft +5; Supply -1000; Gold +2000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Salt Works", "Animal Husbandry"],
        "monument": False},
    "Arable Land": {
        "group": "g_husbandry",
        "unlock": "-",
        "natural": True,
        "innate": "In Fall: Gold +2000",
        "efficient": "Hamlet",
        "hamlet_only": True,   # Dec 19 2026 (designer): built only in a Hamlet
        "monument": False}, 
    "Bakery": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +1000; In Summer: Faith +1",   # Dec 20 2026 (designer): Faith +1 -> Faith +1 in Fall
        "efficient": "Arable Land",
        "monument": False},
    "Weavery": {
        "group": "g_commerce",
        "deprecated": True,
        "unlock": "-",
        "innate": "+3000; Craft +3",
        "efficient": "Market Square",
        "builds_into": ["Artisan Workshop", "Mill"],
        "monument": False},
    "Fletchery": {
        "group": "g_arms",
        "unlock": "Rising Prowess",
        "innate": ("Supply -1000; Unlocks Hunting Bow" if not SIMPLE_GEAR else "Supply -1000; Initiative 3"),   # Nov 21 2026: "Unlocks Ranged Weapons" removed
        "efficient": "Forestry",
        "monument": False},
    "Chandlery": {
        "group": "g_devotion",
        "unlock": "-",
        "innate": f"Craft +1; {PREPARED} Cunning 1; {BOLSTERED} 1",   # Dec 2 2026: was Authority -1 on Cunning actions targeting you (players and Bandits)
        "efficient": "Forestry",
        "monument": False},
    "Tannery": {
        "group": "g_arms",
        "unlock": "-",
        "natural": True,
        "innate": ("Craft +5; Unlocks Leather armor" if not SIMPLE_GEAR else "Craft +5; Save 6"),
        "efficient": ["Animal Husbandry","Joinery"],
        "monument": False},
    "Joinery": {
        "group": "g_arms",
        "unlock": "Rising Industry",
        "innate": ("Craft +2; Unlocks Buckler Shield; Armies Equipped with a 2H Weapon may Equip a Buckler Shield" if not SIMPLE_GEAR else "Craft +2; Save 7"),
        "efficient": ["Forestry","Salt Works", "Furnace"],
        "monument": False},
    # -- Shield line (Nov 8 2026): Joinery > Shieldwright > Buckler School > Pavisiers' Yard > College of Arms --
    "Shieldwright": {
        "group": "g_arms",
        "unlock": "Rising Industry",
        "innate": ("Craft +3; Shield Initiative penalty reduced by 1; Unlocks Targe Shield" if not SIMPLE_GEAR else "Craft +3; Save 6; AP -1"),
        "efficient": ["Joinery"],
        "monument": False},
    "Buckler School": {
        "group": "g_arms",
        "unlock": "Established Industry",
        "innate": ("Unlocks Kite Shield; Guige Strap; Armies gain Phalanx" if not SIMPLE_GEAR else "Craft +5; Save 5; AP -2"),
        "efficient": ["Shieldwright"],
        "monument": False},
    "Pavisiers' Yard": {
        "group": "g_arms",
        "unlock": "Established Industry",
        "innate": (f"Craft +5; Unlocks Tower Shield & Leather; {CLEAVE_GUARD_DF_TEXT}" if not SIMPLE_GEAR else "Craft +5; Save 4; Shielded 1; Initiative -1"),   # Dec 20 2026: unlocks combined   # Dec 18 2026 (designer): was {SHIELD_WALL_TEXT} (Hardened 1)
        "efficient": ["Buckler School"],
        "monument": False},
    #"Furnace": {
    #    "group": "g_arms",
    #    "unlock": "-",
    #    "innate": "Unlocks Cast Weapons; +500",
    #    "efficient": "Mine",
    #    "builds_into": ["Blacksmith"],
    #    "monument": False},
    "Blacksmith": {
        "group": "g_arms",
        "unlock": "Rising Industry",
        "innate": ("Craft +5; Unlocks Wrought Weapons" if not SIMPLE_GEAR else "Craft +5; AP -2; Steady"),
        "efficient": "Furnace",
        "monument": False},
    "Finery": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": ("Craft +3; Weapons gain -1AP" if not SIMPLE_GEAR else "Craft +3; AP -3; Initiative 3"),
        "efficient": ["Blacksmith"],
        "monument": False}, 
    "Jewelry Foundry": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": f"Gold +3000; Craft +5; {EXPOSED} 1",   # Dec 20 2026 (designer): was Gold +5000
        "efficient": ["Forge"],
        "monument": False},
    "Polish House": {
        "group": "g_commerce",
        "unlock": "Sovereign Industry",
        #"infrastructure_req": "Aqueducts",
        "innate": f"Gold +5000; Craft +10; {EXPOSED} 1",   # Dec 20 2026 (designer): was Gold +8000
        "efficient": "Jewelry Foundry",
        "monument": True},
    "Armory": {
        "group": "g_arms",
        "unlock": "Rising Industry",
        "innate": ("Craft +3; Unlocks Chainmail" if not SIMPLE_GEAR else "Craft +3; Save 4; Initiative -1"),
        "efficient": ["Tannery"],
        "monument": False},
    "Master Workshop": {
        "group": "g_arms",
        "unlock": "Established Industry",
        "innate": ("Craft +5; Add Serrated to Weapons" if not SIMPLE_GEAR else "Craft +5; Save 7; AP -5; Serrated"),
        "efficient": "Forge",
        "monument": False},
    "Gilded Foundry": {
        "group": "g_arms",
        "unlock": "Established Industry",
        "innate": (f"Unlocks Wrought Weapons & Full Plate; Gain {GUSSETED}" if not SIMPLE_GEAR else "AP -1; Ward 8"),   # Dec 20 2026: unlocks combined
        "efficient": "Armory",
        "monument": False},
    "Smokehouse": {
        "group": "g_logistics",
        "unlock": "Rising Prowess",
        "natural": True,
        "innate": "Gold +1000; Supply -1000",   # Dec 20 2026 (designer): Faith +1 cut, Upkeep -2000 added   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Charcoal Burner"],
        "monument": False},
    "Workyard": {
        "group": "g_works",
        "unlock": "Rising Cunning",
        "natural": True,
        "innate": "Gold +2000; In Fall: Gold +2000; Doubt +1; Build Timer -1",   # Dec 20 2026 (designer): Build Timer -1 to encourage Infrastructure
        "efficient": ["Salt Works"],
        "monument": False},
    "Storehouse": {
        "group": "g_works",
        "unlock": "Established Cunning",
        "natural": True,
        "innate": "Gold +2000; In Fall: Gold +2000; Craft +2; Doubt +1; Build Timer -1",   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Census Hall"],
        "monument": False},
    "Brewhouse": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +2000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Apiary",
        "monument": False},
    "Meadery": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +2000; In Winter: Faith +1; In Winter: Speed +5",   # Dec 20 2026 (designer): Faith +1 -> Faith +1 in Winter
        "efficient": "Brewhouse",
        "monument": False},
    "Winery": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +1000; Craft +5",
        "efficient": "Vineyard",
        "monument": False},
    "Cidery": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Gold +1000; Craft +4; In Fall: Faith +1",   # Dec 20 2026 (designer): Faith +1 -> Faith +1 in Summer
        "efficient": "Orchard",
        "monument": False},
    "Market Square": {
        "group": "g_commerce",
        "unlock": "1 Rising",   # Dec 4 2026 (designer): was Rising Industry (opens Senate Hall / Inquisitorial Palace lines without Industry)
        #"infrastructure_req": "Town Square",
        "innate": "Gold +2000; Craft +5; In Summer: Faith +1",   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Courtyard",
        "monument": False},
    "Inn": {
        "group": "g_court",
        "root": True,
        "terrain": [],
        "unlock": "-",
        #"infrastructure_req": "Town Square",
        "natural": True,
        "innate": "Gold +500; Influence +1; Reach +1",   # Dec 13 2026 Faith +1 per Trade Partner with Craft 5+, and those Trade Partners gain Faith +1; Faith from Inns is capped at +1 per player each turn
        "monument": False},
    "Spice Merchant": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": f"Gold +4000; Craft +4; {EXPOSED} 1",
        "efficient": "Herb Garden",
        "monument": False},
    "Harbor": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        "innate": "Can Trade; Craft +3; In Spring: Extort 1000 per player without Harbor",
        "efficient": "Fishmongery",
        "monument": False},
    "Merchant Quarter": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        #"infrastructure_req": "Magistrate's Hall",
        "innate": "Craft +5; Trade Partners gain Craft +3",
        "efficient": ["Market Square"],
        "monument": False},
    "Money Lending": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "In Spring: you may loan money to another player at 100 per 1000/turn interest (minimum 100); on Default: you may Declare War on them at once (ignoring Truce Timers); Extort 1000",
        "efficient": ["Merchant Quarter"],
        "monument": False},
    "Esteemed Bank": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "In Spring: Gold +1000 per 10000 in Treasury",   # Dec 19 2026 (designer): was Each Empire Phase
        "efficient": ["Money Lending"],
        "monument": False},
    "Census Hall": {
        "group": "g_works",
        "unlock": "Established Cunning",
        "natural": True,
        "innate": "Gold +2000; In Fall: Gold +2000; Craft +3; Doubt +1",
        "efficient": "Burgages",
        "monument": False},
    "Caravanery": {
        "group": "g_logistics",
        "unlock": "-",
        "natural": True,
        "innate": f"Speed +2; In Winter: Extort 1000; {PREPARED} Intercept Caravan 1; Speed -2 to non-allied Armies in your Reach; In Winter: you may Move one of your Armies in your Reach up to its Speed",   # Dec 3 2026 (designer): was Authority -2 on Intercept Caravan actions targeting you; + the Empire Phase start move (from Beacon Towers), Spring only. Dec 19 2026 (designer): Extort and move both In Winter
        "efficient": ["Courier Network"],
        "monument": False},
    "Stable": {
        "group": "g_arms",
        "unlock": "1 Rising",
        "natural": True,
        "innate": ("Speed +2; Unlocks Cavalry Spears with Blacksmith" if not SIMPLE_GEAR else "Speed +2; AP -1; Unwieldy"),
        "efficient": ["Animal Husbandry","Inn"],
        "monument": False},
    "Ropewalk": { #Quay":
        "group": "g_logistics",
        "unlock": "Rising Prowess",
        "innate": "Unlocks Marines for Muster; Steady; Reinforce 5",#Gold +500; Supply -200   (Nov 23 2026: was "Import Marines Supply +2000")
        "efficient": "Shipyard",
        "monument": False},
    "Sail Loft": { #Wharf":
        "group": "g_logistics",
        "unlock": "Established Prowess",
        "innate": ("Unlocks Wrought Equipment; Speed +2; Whenever you would collect Spoils of War or Sack a Settlement, Extort twice the amount" if not SIMPLE_GEAR else "AP -3; Save 6; Speed +3; Whenever you would collect Spoils of War or Sack a Settlement, Extort twice the amount"), #Gold +500; Upkeep -500   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Ropewalk",
        "monument": False},
    "Shipyard": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        "innate": ("Craft +5; Unlocks Cast Equipment; Sea Lanes" if not SIMPLE_GEAR else "Craft +5; AP -1; Sea Lanes"),#Upkeep -500; Craft +4; Water Territory treated as Grassland for movement
        "efficient": "Harbor",
        "monument": False},
    "False Lights": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "innate": "In Winter: Extort 2000; Non-allied Armies that Move onto a Water Territory in your Reach gain Blocked",
        "efficient": "Harbor",
        "monument": False},
    "Corsair Haven": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Whenever another player who isn't your Trade Partner receives Trade Income, they gain Doubt +1",
        "efficient": "False Lights",
        "monument": False},
    "Fish Weir": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "Gold +1000; Craft +3",
        "efficient": "Harbor",
        "monument": False},
    "Cooperage": {
        "group": "g_works",
        "unlock": "Established Industry",
        "innate": "Gold +1000; Craft +5",
        "efficient": "Fish Weir",
        "monument": False},
    "Coliseum": {
        "group": "g_logistics",
        "unlock": "Rising Prowess",
        #"infrastructure_req": "Muster Field",
        "innate": "Faith +2 while at War; Unlocks Man-at-Arms for Muster",   # Dec 3 2026 (designer): Faith +1 -> +2 #; Armies gain Immune Strained
        "efficient": "Conditioning Field",
        "monument": False},
    "Interrogation Chambers": {
        "group": "g_devotion",
        "unlock": "Rising Piety",
        "innate": "In Spring: Extort 5000; Doubt from actions targeting you is reduced by 1",   # Dec 20 2026 (designer): was Extort 1000   # Dec 10 2026 (designer): '(minimum 0)' dropped, Core Principle 13 covers it
        "efficient": "Episcopal Court",
        "monument": False},
    "Stew Pond": {
        "group": "g_devotion",
        "unlock": "-",
        "innate": "Upkeep -3000",
        "efficient": "Fishmongery",
        "monument": False},
    "Priory": {
        "group": "g_devotion",
        "unlock": "Rising Piety",
        "innate": "Faith +1; If your Piety Envoy would be Condemned, it Fails instead",
        "efficient": ["Masonry", "Stew Pond"],
        "monument": False},
    "Abbey": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        "innate": f"Gold +1000; {PREPARED} Piety 1",   # Dec 3 2026 (designer): was Authority -2 on Piety actions targeting you #Once per Envoy Phase: Authority +2 another player's Piety Envoy;   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Priory",
        "monument": False},
    "Reliquary": {
        "group": "g_devotion",
        "unlock": "Rising Piety",
        "innate": "Faith +1; First two Doubt gained each turn reduced by 1",
        "efficient": "Chandlery",
        "monument": False},
    "Monastery": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        #"infrastructure_req": "Chapel",
        "innate": "Faith +2; Influence +2; Reach +2",   # Dec 4 2026 (designer): Faith +2 added   #Other players with lower Piety value can't Oppose your Piety Envoys
        "efficient": ["Abbey"],
        "monument": False},
    "Execution Dock": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        "innate": f"{PREPARED} 1; Players whose actions targeting you would cause Doubt (before modifiers) gain Doubt +1",   # Dec 20 2026 (designer): was Prepared Foster Rebellion 1   # Dec 3 2026 (designer): was Authority -2 on Foster Rebellion actions targeting you
        "efficient": "Interrogation Chambers",
        "monument": False},
    "Hospitaller": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        #"infrastructure_req": "Chapel",
        "innate": "Recover improved by +1; Enduring",#
        "efficient": "Infirmary",
        "monument": False},
    "Jester's Court": {
        "group": "g_court",
        "unlock": "Rising Piety",
        #"infrastructure_req": "Town Square",
        "innate": "First Oppose on an Envoy of yours each Envoy Phase: reduce by 1", #DEC 15 First and second Oppose on an Envoy of yours each Envoy Phase: reduce by 1
        "efficient": "Market Square",
        "monument": False},
    "Bell Tower": {
        "group": "g_court",
        "unlock": "Rising Piety",
        "innate": "Faith +1; Influence +1; Gold +1000",   # Dec 4 2026 (designer): Faith +1 added   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Jester's Court",
        "monument": False},
    "Embassy": {
        "group": "g_court",
        "unlock": "Established Piety",
        #"infrastructure_req": "Library",
        "innate": "Once per Diplomacy Phase: you may cause a Sign Treaty action to fail; Other non-Vassal players gain Faith +1 per Signed Treaty with you besides Peace",
        "efficient": "Bell Tower",
        "monument": False},
    "Granary": {
        "group": "g_works",
        "deprecated": True,
        "unlock": "Rising Industry",
        "innate": "Supply -1000; Armies and Garrisons within your Settlements gain Immune Strained.",
        "efficient": "",
        "monument": False},
    "Academy": {
        "group": "g_court",
        "unlock": "1 Established",
        ##"infrastructure_req": "Library",
        "innate": "Influence +2; Gold +3000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Alchemy",
        "monument": False},
    "Courtyard": {
        "group": "g_commerce",
        "root": True,
        "terrain": [],
        "unlock": "-",
        #"infrastructure_req": "Town Square",
        "innate": "Faith +1; Craft +5; Trade Partners gain Craft +5",   # Dec 23 2026 (designer): as in the board game version
        #"efficient": "Masonry",
        "monument": False},
    "Episcopal Court": {
        "group": "g_devotion",
        "unlock": "Rising Piety",
        ##"infrastructure_req": "Town Square",
        "innate": "Faith +1; Reduce the first instance of Doubt each turn by 1",   # Dec 10 2026 (designer): ', min 0' dropped, Core Principle 13 covers it
        "efficient": "Market Square",
        "monument": False},
    "Conditioning Field": {
        "group": "g_logistics",
        "unlock": "Rising Prowess",
        "innate": ("Armies gain Nimble; Immune Unwieldy" if not SIMPLE_GEAR else "Initiative 3; Unstoppable"),   # Dec 3 2026 (designer): Faith +1 while not at War moved to Grand Tournament (+2)
        "efficient": ["Courtyard"],
        "monument": False},
    "Grand Tournament": {
        "group": "g_logistics",
        "unlock": "Established Prowess",
        "innate": "Reach +1; Armies gain Riposte",   # Dec 20 2026 (designer): Faith +2 while not at War cut.   # Dec 3 2026 (designer): peace Faith moved here from Conditioning Field; Reach +1 dropped #3x in the Intrigue Phase: exchange 500 gold for Influence +1; ; Parry +1
        "efficient": ["Coliseum"],
        "monument": False},
    "Apothecary": {
        "group": "g_devotion",
        "unlock": "Rising Piety",
        "innate": f'Gold +1500; Recover {RECOVER_BASE}, or improve Recover by +1',
        "efficient": ["Alchemy","Chandlery"],
        "monument": False},
    "Infirmary": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        "innate": "Supply -1000; Recover +1",
        "efficient": "Apothecary",
        "monument": False},
    "Supply Depot": {
        "group": "g_works",
        "unlock": "Rising Industry",
        "innate": "Supply -1000; Armies and Garrisons within your Settlements gain Immune Strained",   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Masonry",
        "monument": False},
    "Artisan Workshop": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "Gold +3000; Faith +1",
        "efficient": "Merchant Quarter",
        "monument": False},
    "University": {
        "group": "g_court",
        "unlock": "2 Established",
        ##"infrastructure_req": "Town Hall",
        "innate": "Faith +1 per Rising Standing; Influence +1 per Rising Standing; Max Influence +1 on every Envoy",
        "efficient": "Academy",
        "monument": False},
    "Collegium Archives": {
        "group": "g_court",
        "unlock": "2 Established",
        #"infrastructure_req": "Library",
        "innate": "Influence +1 per Established Standing; Authority +1 on every Envoy",
        "efficient": "University",
        "monument": False},
    "Trade Guild": {
        "group": "g_works",
        "unlock": "Rising Industry",
        "innate": ("Repair Timer -1; No Upkeep on Developed Infrastructure; Upkeep -1000" if INFRA_ON else "Repair Timer -1; Upkeep -2000"),   # Dec 21 2026 (designer): Infrastructure off = Upkeep -1000 more
        "efficient": "Masonry",
        "monument": False},
    "Court Artists": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "In Spring: Extort 1000 twice; Targets of Extort from Court Artist gain Faith +1",
        "efficient": "Artisan Workshop",
        "monument": False},
    "Courier Network": {
        "group": "g_court",
        "unlock": "-",
        "natural": True,
        "innate": "In Winter: Extort 3000; Intrigue Phase: Authority -1 on one Envoy", # Once per Envoy Phase: select a Personal Action you performed this turn. Next turn, you may perform that action in the Empire Phase, but you send 1 fewer Envoy next turn.   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Inn","Animal Husbandry"],
        "monument": False},
    "Toll House": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "natural": True,
        "innate": "In Winter: Extort 1000; Whenever a non-allied Army ends a Prowess action in your Reach, Extort 2000", # Once per turn: when an Army ends a Move action within your Province, Perform a Diplomacy action targeting that army's player; 
        "efficient": ["Caravanery"],
        "monument": False},
    "College of Engineering": {
        "group": "g_works",
        "unlock": "Established Industry",
        "innate": ("Build Timer -1; No Upkeep on Sophisticated Infrastructure; Upkeep -1000" if INFRA_ON else "Build Timer -1; Upkeep -2000"),   # Dec 21 2026 (designer): Infrastructure off = Upkeep -1000 more
        "efficient": "Trade Guild",
        "monument": False},
    "Masons' Guild": {
        "group": "g_works",
        "unlock": "Established Industry",
        "innate": ("Build Timer -1; No Upkeep on Prodigious Infrastructure; Upkeep -1000" if INFRA_ON else "Build Timer -1; Upkeep -2000"),   # Dec 21 2026 (designer): Infrastructure off = Upkeep -1000 more
        "efficient": "College of Engineering",
        "monument": False},
    "Secret Cellar": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "natural": True,
        "innate": "Passed Cunning envoys Recoup 1000 Gold", #Dec 15 Endorsed Cunning envoys Recoup 1000 Gold
        "efficient": ["Inn"],#"Courier Network"
        "monument": False},
    "Smuggler's Nook": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",   # Dec 7 2026 (designer): was Established Cunning
        "innate": ("Whenever you perform a Cunning Action, gain Faith +1; Both Bandit Camps & you have Authority +1 on Cunning Envoys" if BANDIT_OPTIONS["bandits"] else "Cunning Authority +1; Whenever you perform a Cunning Action, gain Faith +1"),   # Dec 8 2026 (designer): + the Authority clause (from Syndicate Hub)   # Dec 21 2026 (designer): Bandits-off text
        "efficient": ["Secret Cellar"],
        "monument": False},
    "Syndicate Hub": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Whenever a Bandit Camp in your Reach Extorts, you may Extort that amount instead; Endorsed Foster Rebellion places a Bandit Camp of 25 Retinues instead",   # Dec 8 2026 (designer): the Authority clause moved to Smuggler's Nook; + the camp Extort (was Outlaw Rookery's Spring Extort of camp Treasuries). Dec 4 2026: a camp, not an Army
        "efficient": ["Rogue Network"],
        "monument": False,
        "deprecated": not BANDIT_OPTIONS["bandits"]},
    "Rogue Network": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": ("Immune Local Unrest; Bandit Camps and Armies in your Reach don't target you and instead target another player at random" if BANDIT_OPTIONS["bandits"] else "First Oppose on your Cunning Envoy each Envoy Phase: reduce by 2"),   # Dec 8 2026 (designer): Cunning actions Extort 1000 more removed. Dec 3 2026 (designer): + Immune Local Unrest; Dec 6 2026: + the camp redirect (from Outlaw Rookery)   # Dec 21 2026 (designer): Bandits-off text
        "efficient": ["Smuggler's Nook"],
        "monument": False},
    "Black Market": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Whenever another player Extorts or Recoups Gold, Extort 500 from that player; Extorts from a Black Market don't trigger Black Market",
        "efficient": ["Rogue Network", "Corsair Haven"],   # Dec 10 2026 (designer): branches off Rogue Network instead of Smuggler's Nook
        "monument": False},
    "Dark Scriptorium": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "innate": "Influence +2; Whenever a player Opposes an Envoy of yours, they gain Doubt +1",   # Dec 19 2026 (designer): was an Extort
        "efficient": ["Alchemy"],
        "monument": False},
    "Forgery Workshop": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Whenever a player Opposes an Envoy of yours, Extort 1000 from them; Tally Phase end: if a Cunning Envoy you sent Failed, you may send another Cunning Envoy",
        "efficient": ["Dark Scriptorium"],
        "monument": False},
    "Toxicarium": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "innate": ("Weapons gain Poison; Endorsed Cunning envoys give an additional Doubt +1 to Target" if not SIMPLE_GEAR else "Poison; Endorsed Cunning envoys give an additional Doubt +1 to Target"),
        "efficient": ["Alchemy", "Forgotten Catacombs", "Masonry"],
        "monument": False},
    "Charnel House": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "All Piety actions that give Doubt give an additional Doubt +1",
        "efficient": ["Toxicarium"],
        "monument": False},
    "Plague Pit": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Indecisive, Aimless, & Impoverished effects are doubled for all players; Immune Wavering Devotion",#Cunning actions give an additional Doubt +1 to Target; 
        "efficient": ["Charnel House"],
        "monument": False},
    "Ossuary Crypt": {
        "group": "g_secrecy",
        "unlock": "Sovereign Cunning + Rising Piety",   # Dec 20 2026 (designer): was Established Piety
        #"infrastructure_req": "Chapel",
        "innate": "Immune all Public Order effects; Your Settlements gain Immune Convert",   # Dec 4 2026 (designer): was "Convert actions can't target you"; Dec 19 2026: receiver named
        "efficient": ["Plague Pit"],
        "monument": True},
    "Pilgrimage Site": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        "innate": "Faith +1; In Spring: each other player without a Pilgrimage Site gains Doubt +3, and you Extort 1000 from them", # 
        "efficient": "Reliquary",
        "monument": False},
    "Unforgotten Shrine": {
        "group": "g_devotion",
        "unlock": "Established Piety",
        "innate": "When your Piety actions give their target Faith, it gains Faith +1 more; when they give Doubt, it gains Doubt +1 more",
        "efficient": "Pilgrimage Site",
        "monument": False},
    "Beacon Towers": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        #"infrastructure_req": "Dirt Roads",
        "natural": True,
        "innate": "Supply -2000; Whenever an at-War player performs a March action, you may perform a Prowess action",   # Dec 3 2026 (designer): was "Empire Phase start: … move it up to its modified Speed (now Caravanery); Whenever a non-allied Army ends a Prowess action within your Province, you may immediately perform a Prowess action"
        "efficient": "Toll House",
        "monument": False},
    "Forgotten Catacombs": {
        "group": "g_secrecy",
        "unlock": "Rising Cunning",
        "innate": "Whenever you are the target of an Extort, reduce the Extort amount by 1000", #Cunning actions targeting you can't be Endorsed   # Dec 20 2026 (designer): 500 -> 1000
        "efficient": "Inn",
        "monument": False},
    "Charcoal Burner": {
        "group": "g_logistics",
        "unlock": "-",
        "natural": True,
        "innate": "Craft +2; Gold +2000",
        "efficient": ["Butchery"],
        "monument": False},
    "Mill": {
        "group": "g_husbandry",
        "unlock": "Rising Industry",
        "natural": True,
        "innate": "Upkeep -2000; In Fall: Gold +3000",
        "efficient": ["Bakery"],
        "monument": False},
    #"Kiln": {
    #    "group": "g_logistics",
    #    "unlock": "Rising Industry",
    #    "innate": "Natural; +500",
    #    "efficient": ["Forestry","Carpentry"],
    #    "builds_into": ["Charcoal Burner"],
    #    "monument": False},
    "Burgages": {
        "group": "g_works",
        "unlock": "Rising Cunning",
        "natural": True,
        "innate": "Faith +1; Upkeep -4000",
        "efficient": ["Workyard"],
        "monument": False},
    "Levy Hall": {
        "group": "g_logistics",
        "unlock": "Established Prowess",
        ##"infrastructure_req": "Garrison",
        "natural": True,
        "innate": ("Faith +1; Supply -1000; Unlocks Cast Equipment" if not SIMPLE_GEAR else "Faith +1; Supply -1000; AP -2; Initiative 4"),
        "efficient": "Smokehouse",
        "monument": False},
    "Baggage Train": {
        "group": "g_logistics",
        "unlock": "Sovereign Prowess",
        #"infrastructure_req": "Bridges",
        "natural": True,
        "innate": ("Speed +5; Unlocks Wrought Equipment; Immune Blocked; Once per turn: an Army that performs a Prowess action may perform another" if not SIMPLE_GEAR else "Speed +5; Save 6; Immune Blocked; Once per turn: an Army that performs a Prowess action may perform another"),
        "efficient": "Levy Hall",
        "monument": True},
    "Siege Camp": {
        "group": "g_logistics",
        "unlock": "Rising Prowess",
        "innate": "Siege Timer -1; Armies do not pay Supply while laying Siege; Armies gain Immune Strained during Lay Siege, except against an Army outside the Settlement",   # Dec 31 2026 (designer): it counts in Battles with the Garrison and Armies inside, not with attackers from outside. Dec 15 2026 (designer): Supply -500 dropped for no Supply while sieging
        "efficient": ["Forestry","Furnace"],
        "monument": False},
    "Siege Works": {
        "group": "g_logistics",
        "unlock": "Established Prowess",   # Dec 15 2026 (designer): swapped with Abatis Field (was Rising, after Siege Camp)
        "innate": "Siege Timer -1; Siege Timers count down in Winter",
        "efficient": "Abatis Field",
        "monument": False},
    "Battery Park": {
        "group": "g_logistics",
        "unlock": "Established Prowess",
        "innate": "Your Siege Timers count down twice each turn",
        "efficient": ["Siege Works"],
        "monument": False},
    "Abatis Field": {
        "group": "g_logistics",
        "unlock": "Rising Prowess",   # Dec 15 2026 (designer): now follows Siege Camp (was Established, after Battery Park); Siege Timer -1 dropped
        "innate": "Settlements you Siege can't Sally Forth",
        "efficient": "Siege Camp",
        "monument": False},
    "Citadel": {
        "group": "g_works",
        "unlock": "Rising Industry",   # Dec 4 2026 (designer): was Established Industry; the fork (one Citadel, one rider) keeps the fortress Monuments rare
        #"infrastructure_req": "Stone Walls",
        "innate": "Siege Timer +2; May Muster an Army in a Settlement under Siege and its Muster Timers count down",   # Dec 25 2026 (designer): +4 -> +2 as it covers every Settlement (CITADEL_ALL); Industry's Standings have the other 2
        "efficient": ["Supply Depot"],
        "monument": False},
    "Tenebrous Oubliette": {
        "group": "g_works",
        "unlock": "Established Cunning",
        "innate": "Reach +2; Whenever a bordering player Supports, reduce that Support by 2",   # Dec 4 2026 (designer): was "another player within your Province"; Reach +1 -> +2
        "efficient": ["Citadel"],
        "monument": False},
    "Black Hold": {
        "group": "g_works",
        "unlock": "Sovereign Cunning + Rising Industry",   # Dec 4 2026 (designer): was Sovereign Cunning + Established Industry
        "innate": "Reach +3; In Winter, Destabilize each bordering player's closest Settlement; Whenever a bordering player sends an Envoy, it gains Authority -1",   # Dec 23 2026 (designer): once per bordering player, their closest Settlement; was every Settlement within Reach   # Dec 4 2026 (designer): Reach +2 -> +3; + the Winter Destabilize (vampire: it feeds on what its Reach covers); bordering Envoys Authority -2 -> -1 (Prepared -2 tried, reverted)
        "efficient": ["Tenebrous Oubliette"],
        "monument": True},
    "Fortified Church": {
        "group": "g_works",
        "unlock": "Established Piety",
        "innate": "Garrisons gain Immune Fatigue; Immune Mounting Panic, War Weariness & Invasion; Gold +2500",   # Dec 20 2026 (designer): Immune list comma-joined   # Dec 20 2026 (designer): + Upkeep -5000   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Citadel"],
        "monument": False},
    "Sacristy Redoubt": {
        "group": "g_works",
        "unlock": "Sovereign Piety + Rising Industry",   # Dec 4 2026 (designer): was Sovereign Piety + Established Industry
        #"infrastructure_req": "Keep",
        "innate": "Whenever a Siege Timer against a Settlement you Control counts down, the sieging Army gains Fatigue +1; Your Settlements gain Immune Raze",
        "efficient": ["Fortified Church"],
        "monument": True},    
    "Castle Hall": {
        "group": "g_works",
        "unlock": "Established Prowess",
        "innate": "Doubt +1; Faith +1 per Army; Gold +1000; Tax +1000; Reach +2",   # Dec 18 2026 (designer): Faith per Army anywhere (was "per Army within Settlement"). Dec 4 2026 (designer): Faith per Army added (Prowess passive Faith); was Tax Income is Doubled; Tax +1000 -> +2000   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Citadel"],
        "monument": False},
    "War College": {
        "group": "g_logistics",
        "unlock": "Established Prowess",
        ##"infrastructure_req": "Library",
        "innate": "Faith +1; Influence +2 while At War; Unlocks Sergeants for Muster",
        "efficient": "University",
        "monument": False},
    "Forge": {
        "group": "g_arms",
        "unlock": "Established Industry",
        "innate": ("Craft +2; Unlocks Forged Tier Weapons" if not SIMPLE_GEAR else "Craft +2; AP -4; Steady; Save 8"),
        "efficient": "Finery",
        "monument": False},
    "Training Grounds": {         # Nov 8 2026: the old Skirmish Field (dual-equip) under a new name. Nov 12: grants Ranger
        "group": "g_arms",
        "unlock": "Rising Prowess",
        "innate": ("Ranger; Unlocks Javelin" if not SIMPLE_GEAR else "AP -2; Save 9"),
        "efficient": "Fletchery",
        "monument": False},
    "Skirmish Field": {           # Nov 8 2026: takes the old Fighting School slot
        "group": "g_arms",
        "unlock": "Established Prowess",
        "innate": ("Unlocks Longbow & Tower Shield; May use Tower Shield with 2H Ranged Weapons Equipped; while doing so, may only use the Defensive Formation or Fall Back Tactics" if not SIMPLE_GEAR else "AP -3; Save 8"),#Gain Immune Awkward #Call it Pavise
        "efficient": "Training Grounds",
        "monument": False},
    "Archery Butts": {
        "group": "g_arms",
        "unlock": "Established Prowess",
        "innate": ("Unlocks Pilum; Advanced Ranger" if not SIMPLE_GEAR else "AP -4; Initiative 4"),   # Nov 21 2026: Deadly +1 (Ranged Weapons) moved to Ballistarium as +2, Crossbow to Ballistarium; Nov 20 trial: was Upkeep -500 #Ranged Weapons gain -1AP; Ranged Weapons gain +1 to Strike
        "efficient": "Skirmish Field",
        "monument": False},
    "List Yard": {                # Nov 8 2026: moved to the tournament branch
        "group": "g_arms",
        "unlock": "Established Prowess",
        "innate": ("Faith +1 while not at War; Florentine" if not SIMPLE_GEAR else "Supply -1000; Faith +1 while not at War; Parry 7"),   # Dec 20 2026 (designer): Faith +1 only while not at War   # Dec 23 2026 (designer): as in the board game version
        "efficient": "Grand Tournament",
        "monument": False},
    "Fighting School": {          # DEPRECATED Nov 8 2026: replaced by Skirmish Field
        "group": "g_arms",
        "deprecated": True,
        "unlock": "Established Prowess",
        "innate": "Immune Unwieldy", #+1 to Strike;  Dec 23 2026: Immune Awkward gone with the keyword
        "efficient": "List Yard",
        "monument": False},
    "Court Armoury": {
        "group": "g_arms",
        "unlock": "Sovereign Industry",
        #"infrastructure_req": "Aqueducts",
        "innate": ("Gold +2000; Unlocks Forged Weapons & Gothic Plate" if not SIMPLE_GEAR else "Gold +2000; Save 3; AP -2"),   # Dec 20 2026: unlocks combined.   # Dec 18 2026 (designer, option C): + Forged Weapons, Craft +5 dropped. #Supply -500; # the ward (GUSSETED) moved to Armory (Nov 7 2026); Gothic Plate carries Articulated
        "efficient": "Gilded Foundry",
        "monument": True},
    "Serfdom": {
        "group": "g_works",
        "unlock": "Sovereign Cunning",
        #"infrastructure_req": "Magistrate's Hall",
        "natural": True,
        "innate": "Gold +4000; In Fall: Gold +4000; Doubt +2; Build Timer -2; Each Empire Phase: you may perform a Build action",
        "efficient": ["Storehouse"],
        "monument": True},
    "Office of Works": {
        "group": "g_works",
        "unlock": "Sovereign Industry",
        #"infrastructure_req": "Aqueducts",
        "natural": True,
        "innate": "Siege Timer +2; Build Timer -2; Settlements & allied Armies inside them are not affected by 'Settlements being Besieged' restrictions",
        "efficient": ["Masons' Guild"],
        "monument": True},
    "Royal Pavilion": {
        "group": "g_logistics",
        "unlock": "Sovereign Prowess",
        "innate": ("Unlocks Wrought Equipment; Deadly +2 (Melee Weapons); Cleave +2; Immune Strained" if not SIMPLE_GEAR else "Immune Strained; Cleave; AP -4"), #; gain Steady   Nov 13 2026: Deadly melee only
        "efficient": ["List Yard"],
        "monument": True},
    "Ballistarium": {
        "group": "g_arms",
        "unlock": "Sovereign Prowess",
        "innate": ("Unlocks Crossbow; Deadly +2 (Ranged Weapons)" if not SIMPLE_GEAR else "AP -5; Initiative 5; Deadly"),   # Nov 21 2026: was Gain Second Volley; Unlocks Pilum   # Nov 18 2026: Second Volley replaces Immune One-Shot. #Deadly +2 (Ranged Weapons);
        "efficient": "Archery Butts",
        "monument": True},
    "College of Arms": {
        "group": "g_arms",
        "unlock": "Sovereign Industry",
        "innate": (f"Unlocks Wrought Equipment & Heater Shield; {CLEAVE_GUARD_TEXT}" if not SIMPLE_GEAR else "AP -3; Shielded 2; Immune Cleave"),   # Dec 20 2026: unlocks combined.   # Dec 18 2026 (designer): Wrought Equipment (covers Chainmail)   # Nov 16 2026: + Phalanx. Nov 8 2026: "Shields gain Immune Destroy Shield" removed (the Heater carries it)
        "efficient": "Pavisiers' Yard",
        "monument": True},
    "Imperial Palace": {
        "group": "g_works",
        "unlock": "Sovereign Prowess + Rising Industry",   # Dec 4 2026 (designer): was Sovereign Prowess + Established Industry
        #"infrastructure_req": "Keep",
        "innate": "If your Envoy would fail, it passes instead; Each Empire Phase: each non-allied player with a lower Prowess value gains Doubt +2; You don't gain Doubt from Capturing a Settlement" + ("; Immune War Weariness" if WAR_RULES else ""),   # Dec 24 2026 (designer): was Immune Imperial Overstretch (Dec 20)
        "efficient": "Castle Hall",
        "monument": True},
    "Artillery Park": {
        "group": "g_logistics",
        "unlock": "Sovereign Prowess + Rising Industry",   # Dec 4 2026 (designer): was Sovereign Prowess + Established Industry
        ##"infrastructure_req": "Magistrate's Hall",
        "innate": ("Siege Timer -2; Unlocks Arquebus" if not SIMPLE_GEAR else "Siege Timer -2; AP -10; Initiative 5"),   # Dec 20 2026 (designer): was "Siege Timers ignore Wooden & Stone Walls"
        "efficient": "Battery Park",   # Dec 15 2026: the chain's end moved from Abatis Field to Battery Park
        "monument": True},
    "Ministry of Military Strategy": {
        "group": "g_logistics",
        "unlock": "Sovereign Prowess",
        #"infrastructure_req": "Library",
        "innate": ("Always gains Seize the Initiative, and your opponent doesn't; max initiative is increased to " + str(INITIATIVE_MAX_MINISTRY) + "; Drilled" if not SIMPLE_GEAR else "Always gains Seize the Initiative, and your opponent doesn't; Initiative 4; Max Initiative " + str(INITIATIVE_MAX_MINISTRY) + "; Drilled"), #; Initiative +1
        "efficient": "War College",
        "monument": True},
    "Thieves' Guild": {
        "group": "g_secrecy",
        #"infrastructure_req": "Stone Roads",
        "unlock": "Sovereign Cunning",   # Dec 4 2026 (designer): was Sovereign Cunning + Established Industry
        "innate": "Whenever you Extort 2000 or more, Gold +2000",   # Dec 23 2026 (designer): as in the board game version
        "efficient": ["Black Market"],
        "monument": True},
    "Senate Hall": {
        "group": "g_court",
        "unlock": "Sovereign Piety",
        #"infrastructure_req": "Library",
        "innate": "Faith +1; Influence +1 per other player; Intrigue Phase: you may Condemn an At War player's Envoy or Endorse an Ally's Envoy",
        "efficient": "Embassy",
        "monument": True},
    "Papal Palace": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety",   # Dec 4 2026 (designer): was Sovereign Piety + Established Industry
        #"infrastructure_req": "Cathedral",
        "innate": "In Spring: you may perform Tithe on each other player with lower Piety; You no longer pay cost for Piety Envoys",
        "efficient": ["Monastery"],
        "monument": True},
    "Inquisitorial Palace": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety",   # Dec 10 2026 (designer): was Sovereign Piety + Rising Cunning
        #"infrastructure_req": "Cathedral",
        "innate": ("Doubt +1; Players may not target you with Cunning actions if your Piety value is higher than their Cunning value; All player actions that cause Doubt are increased by 1; In Spring: you may remove one Bandit Camp, then gain Faith +1. Its Treasury is lost." if BANDIT_OPTIONS["bandits"] else "Immune Doubt; All player actions that cause Doubt are increased by 1; Public Order can't exceed 2"),   # Dec 10 2026 (designer): Pacify Rebellion lives here, not as a Piety action   # Dec 21 2026 (designer): Bandits-off text
        "efficient": "Execution Dock",
        "monument": True},
    "Preceptory of the Knight's Templar": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety + Established Prowess",
        #"infrastructure_req": "March-Tower",
        "innate": (f"Faith +3 while a Sacred War is active; While a Sacred War is active, gain Fear; Unlocks Knight's Templar for Muster; Unlocks Wrought Equipment" if not SIMPLE_GEAR else "Faith +3 while a Sacred War is active; While a Sacred War is active, gain Fear; Unlocks Knight's Templar for Muster; AP -2; Initiative 3; Save 6"), #Armies gain {CRUSADER}: Automatically pass the first Panic Check of every Battle. 
        "efficient": "Hospitaller",
        "monument": True},
    "Exalted Basilica": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety",
        #"infrastructure_req": "Cathedral",
        "innate": "Faith +2; Whenever you gain Faith, Gold +200 per Faith; Each Empire Phase: you may perform an Endorsed Spread Truth",   # Dec 24 2026 (designer): Gold 500 -> 200 per Faith (it paid about 7,400 a turn in sims). Dec 4 2026 (designer): was Gold +100 per Faith, no Faith
        "efficient": "Unforgotten Shrine",
        "monument": True},
    "Manor House": {
        "group": "g_husbandry",
        "unlock": "Sovereign Industry",
        #"infrastructure_req": "Aqueducts",
        "natural": True,
        "innate": "In Fall: Gold +100 per active Holding in your Hamlet",   # Nov 27 2026: was per active Natural Holding; Dec 4 2026: +200 -> +100 (scaling gold now repeats in Fall)
        "efficient": ["Spice Merchant", "Winery", "Cidery", "Meadery", "Mill"],
        "hamlet_only": True,   # Nov 28 2026: built only in a Hamlet (rules: HAMLET_ONLY_TEXT; board: canPlace; only all-Natural routes lead to it)
        "monument": True},
    "Aristocratic Court": {
        "group": "g_commerce",
        "unlock": "Sovereign Industry + Rising Cunning",
        #"infrastructure_req": "Magistrate's Hall",
        "innate": "Whenever another player performs a Diplomacy action targeting another player, Extort 3000 from both players; Intrigue Phase: up to 3 times, pay 1000 Gold to Support or Oppose an Envoy with 1 of another player's unspent Influence",   # Dec 19 2026 (designer): was "Up to three times in the Intrigue Phase: spend 2000 gold for Influence +1"; it counts as that player's own vote
        "efficient": ["Court Artists","Esteemed Bank"],
        "monument": True},
    "Studium Generale": {
        "group": "g_court",
        "unlock": "3 Established",
        #"infrastructure_req": "Library",
        "innate": "Every Season: Gold +500 per Influence; Max Influence +1 per Established Standing; May gain one Sovereign Domain effect without spending the Domain Points",
        "efficient": "Collegium Archives",
        "monument": True},
    "Outlaw Rookery": {
        "group": "g_secrecy",
        "unlock": "Sovereign Cunning",
        "innate": "In Winter: you may place a Bandit Camp in your Outlaw Country; In Winter: you may perform Endorsed Foster Rebellion; You may choose the targets of Bandit Camps in your Reach & your allies'",   # Dec 8 2026 (designer, 2nd pass): + the Winter camp in your own Outlaw Country (both optional, place first); 1st pass: In Winter: perform Endorsed Foster Rebellion. Was In Spring: Extort the whole Treasury of every Bandit Camp within your Province (now Syndicate Hub's camp Extort); In Spring: you may perform Foster Rebellion. Dec 6 2026 (designer): the camp redirect moved to Rogue Network; + In Spring: you may perform Foster Rebellion. Older note: gain Immune Uprising (your Uprising spawns no Bandit Camps); 
        "efficient": "Syndicate Hub",
        "monument": True,
        "deprecated": not BANDIT_OPTIONS["bandits"]},
    "Advanced Blast Furnace": {
        "group": "g_arms",
        "unlock": "Sovereign Industry + Rising Prowess",
        #"infrastructure_req": "Aqueducts",
        "innate": ("Craft +5; Unlocks Wrought Equipment & Crafted Weapons" if not SIMPLE_GEAR else "Craft +5; Save 6; AP -6; Hook 1"),   # Dec 20 2026: unlocks combined.   # Dec 18 2026 (designer): + Wrought Equipment
        "efficient": "Master Workshop",
        "monument": True},
    "Cipher Chamber": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Influence +2; Each Empire Phase: one Army gains Blocked, or one active Timer +2 (not last turn's target)",
        "efficient": "Forgery Workshop",
        "monument": False},
    "Whispering Undercroft": {
        "group": "g_secrecy",
        "unlock": "Sovereign Cunning",
        "innate": "Influence +3; You vote in the Tally Phase; Intrigue Phase: choose an Envoy. Its player declares the action and target now, and must perform them if it passes",
        "efficient": "Cipher Chamber",
        "monument": True},
    "Outrider Intercept Post": {
        "group": "g_secrecy",
        "unlock": "Sovereign Cunning + Rising Prowess",
        #"infrastructure_req": "Stone Roads",
        "natural": True,
        "innate": "Every Skirmish, you may choose your Tactic after seeing your opponent's; You may Fall Back in the first Skirmish" + ("; Immune War Weariness" if WAR_RULES else ""),
        "efficient": ["Beacon Towers"],
        "monument": True},
    "Emporium": {
        "group": "g_commerce",
        "unlock": "Established Industry",
        "innate": "Gold +3000; Craft +5; Trade Partners gain Craft +5",
        "efficient": ["Cooperage"],
        "monument": False},
    "Port Authority": {
        "group": "g_commerce",
        "unlock": "Sovereign Industry",
        #"infrastructure_req": "Magistrate's Hall",
        "innate": "Craft +10; In Spring: Gold +500 per Craft",
        "efficient": ["Emporium"],
        "monument": True},
    "Fleet Anchorage": { #"Merchant Armoury":
        "group": "g_logistics",
        "unlock": "Sovereign Prowess + Rising Industry",
        "innate": ("Unlocks Forged Equipment; Corsair Fleet" if not SIMPLE_GEAR else "AP -4; Initiative 3; Save 5; Corsair Fleet"),#If your Army begins a Move adjacent to a Water Territory, it may end that Move adjacent to any Water Territory connected to it; If your Army wins a Battle, it Reinforces 10 Retinues of its current type at once (no cost or Muster Timer, up to the Army's Retinue cap)
        "efficient": ["Sail Loft"],
        "monument": True},
    # ── Moot Hill, Concordant Archlavra and Absolving Seminary: from the Board Game, Dec 26 2026 (designer: "bring them all"). Off with RENOWN_NEW_MONUMENTS=0.
    #   Moot Hill > Great Hall > War Hall > Bishop's Mint > Prince-Bishopric        Moot Hill > Assize Court > Star Chamber > Shire Hall > Vehmic Court
    #                                     > Paymaster's Hall > Condotta House                                               > Relic Market > Pardoner's Hall
    "Moot Hill": {
        "group": "g_court",
        "root": True,
        "terrain": [],
        "unlock": "-",
        "innate": "Influence +1; Reach +1",
        "monument": False},
    "Great Hall": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        "innate": "Gold +2000; Craft +5",
        "efficient": ["Moot Hill"],
        "monument": False},
    "War Hall": {
        "group": "g_commerce",
        "unlock": "Established Prowess",
        "innate": "Faith +2 while at War; Unlocks Cast Equipment",
        "efficient": ["Great Hall"],
        "monument": False},
    "Bishop's Mint": {
        "group": "g_devotion",
        "unlock": "Established Piety + Established Industry",
        "innate": "Faith +1; Gold +2000",
        "efficient": ["War Hall"],
        "monument": False},
    "Prince-Bishopric": {
        "group": "g_devotion",
        "unlock": "Established Piety + Established Prowess + Established Industry",
        "innate": "Whenever you gain Faith, Gold +100 per Faith; Unlocks Sergeant for Muster",
        "efficient": ["Bishop's Mint"],
        "monument": True},
    "Paymaster's Hall": {
        "group": "g_logistics",
        "unlock": "Established Prowess + Established Industry",
        "innate": "Upkeep -4000; Supply -2000",
        "efficient": ["War Hall"],
        "monument": False},
    "Condotta House": {
        "group": "g_logistics",
        "unlock": "Established Prowess + Established Cunning + Established Industry",
        "innate": "Siege Timer -2; Unlocks Marines for Muster; Whenever you Extort 1000 or more, Gold +1000",
        "efficient": ["Paymaster's Hall"],
        "monument": True},
    "Assize Court": {
        "group": "g_secrecy",
        "unlock": "Rising Piety",
        "innate": "Influence +1; Faith +2",
        "efficient": ["Moot Hill"],
        "monument": False},
    "Star Chamber": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Reach +1; Intrigue Phase: Authority -2 on one Envoy",
        "efficient": ["Assize Court"],
        "monument": False},
    "Shire Hall": {
        "group": "g_secrecy",
        "unlock": "Established Cunning + Established Piety",
        "innate": "Whenever a bordering player Supports, reduce that Support by 1; Players whose actions targeting you would cause Doubt (before modifiers) gain Doubt +1",
        "efficient": ["Star Chamber"],
        "monument": False},
    "Vehmic Court": {
        "group": "g_secrecy",
        "unlock": "Established Cunning + Established Prowess + Established Piety",
        "innate": "Each Empire Phase: each non-allied player with a lower Prowess value gains Doubt +2; Doubt from actions targeting you is reduced by 1",
        "efficient": ["Shire Hall"],
        "monument": True},
    "Relic Market": {
        "group": "g_commerce",
        "unlock": "Established Industry + Established Cunning",
        "innate": "In Spring: Extort 5000; Doubt +2; Craft +10",
        "efficient": ["Star Chamber"],
        "monument": False},
    "Pardoner's Hall": {
        "group": "g_commerce",
        "unlock": "Established Industry + Established Piety + Established Cunning",
        "innate": "In Spring: you may perform Tithe; Whenever another player gains Doubt +1 or more, Gold +200",
        "efficient": ["Relic Market"],
        "monument": True},
    "Concordant Archlavra": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety + Rising Cunning",
        "innate": "Whenever another player's Public Order falls to -10, you may choose one: Extort 10000 from them and they gain Faith +5, or perform Convert targeting them; You don't gain Doubt from Converting a Settlement",
        "efficient": ["Execution Dock"],
        "monument": True},
    "Absolving Seminary": {
        "group": "g_devotion",
        "unlock": "Sovereign Piety",
        "innate": "Each Empire Phase: While Eureka, you may perform a Build action; Whenever a non-allied player's action causes Doubt, reduce it by 1, then perform Send Missionaries targeting them",
        "efficient": ["Monastery"],
        "monument": True},
}
if not NEW_MONUMENTS:
    for _n in NEW_MONUMENT_NODES: del NODES[_n]
# Short Monument paths (SHORT_PATHS, Dec 22 2026, designer): only what differs from NODES above; None removes a field.
# Numbers: weapons are (AP, Initiative), AP written as the amount it improves; armour is its Save.
SHORT_PATH_CUTS = ("Avenery", "Alchemy", "Masonry", "Buckler School", "Finery", "Harbor", "Merchant Quarter", "Money Lending", "Stew Pond", "Conditioning Field", "Artisan Workshop", "Toll House", "Syndicate Hub", "Rogue Network", "Forgotten Catacombs", "Charcoal Burner", "Burgages", "Abatis Field", "Archery Butts", "Outlaw Rookery")
SHORT_PATH_NODES = {
    "Quarry": {"innate": "Upkeep -4000; Build Timer -1"},
    "Apiary": {"innate": "Gold +1000"},
    "Furnace": {"innate": "Gold +1000; Sword (1, 1)"},
    "Herb Garden": {"unlock": "-"},
    "Animal Husbandry": {"innate": "Upkeep -2000; Gambeson (Save 8)"},
    "Saddlery": {"innate": "Gold +1000; Speed +1; Pierce +1"},
    "Farriery": {"innate": "Gold +1000; Speed +1; Cavalry Spear (2, 2)", "efficient": ["Saddlery"]},
    "Marshal Tiltyard": {"innate": "Supply -1000; Lance (3, 3)"},
    "Vineyard": {"unlock": "-"},
    "Orchard": {"unlock": "-", "innate": "In Fall: Gold +1000"},
    "Butchery": {"innate": "Craft +5; Supply -1000; Gold +2000"},
    "Bakery": {"unlock": "-"},
    "Fletchery": {"innate": "Supply -1000; Hunting Bow (0, 5)"},
    "Chandlery": {"innate": "Influence +2; Cunning Max Influence +1", "root": True, "terrain": ["Forest", "Wetlands"], "natural": True, "efficient": None},
    "Tannery": {"innate": "Craft +5; Leather (Save 7)", "efficient": ["Animal Husbandry"]},
    "Joinery": {"innate": "Craft +2; Save +1"},
    "Shieldwright": {"innate": "Craft +3; Shielded 1; Save +1"},
    "Pavisiers' Yard": {"innate": "Craft +5; Tower Shield (optional: Shielded 2, Initiative -2)", "efficient": ["Shieldwright"]},
    "Blacksmith": {"innate": "Craft +5; Spear (1, 3); Pierce +1"},
    "Armory": {"innate": "Craft +3; Chainmail (Save 6)"},
    "Master Workshop": {"innate": "Craft +5; Halberd (2, 3); Add Serrated to Weapons"},
    "Smokehouse": {"efficient": ["Butchery"]},
    "Brewhouse": {"unlock": "-", "innate": "Gold +2000"},
    "Market Square": {"unlock": "Rising Industry", "innate": "Gold +2000; Craft +5; In Summer: Faith +1"},
    "Esteemed Bank": {"efficient": ["Court Artists"]},
    "Census Hall": {"efficient": ["Workyard"]},
    "Caravanery": {"unlock": "Rising Cunning", "innate": "Speed +2; In Winter: Extort 1000; The first at-War Army to enter your Reach each turn gains Blocked"},
    "Stable": {"innate": "Speed +2; Initiative +1"},
    "Ropewalk": {"innate": "Unlocks Marines for Muster; Steady; Reinforce 5; Leather (Save 7); Sword (1, 1)"},
    "Sail Loft": {"innate": "Spear (1, 3); Chainmail (Save 6); Speed +3; Whenever you would collect Spoils of War or Sack a Settlement, Extort twice the amount"},
    "Shipyard": {"innate": "Sea Lanes; In Spring: Extort 1000 per player without Shipyard", "efficient": ["Fishmongery"]},
    "False Lights": {"efficient": ["Fishmongery"]},
    "Fish Weir": {"efficient": ["Fishmongery"]},
    "Coliseum": {"innate": "Faith +2 while at War; Unlocks Man-at-Arms for Muster; Parry +1", "efficient": ["Courtyard"]},
    "Priory": {"innate": "Faith +1; Upkeep -3000", "efficient": ["Quarry", "Fishmongery"]},
    "Abbey": {"innate": "Upkeep -2000; If your Piety Envoy would be Condemned, it Fails instead"},
    "Jester's Court": {"efficient": ["Courtyard"]},
    "Academy": {"innate": "Upkeep -1000; Influence +2; Gold +2500", "efficient": ["Peat Bog"]},
    "Courtyard": {"innate": "Faith +1; Craft +5; Trade Partners gain Craft +5"},
    "Episcopal Court": {"efficient": ["Courtyard", "Chandlery"]},
    "Apothecary": {"efficient": ["Peat Bog", "Chandlery"]},
    "Supply Depot": {"innate": "Supply -1000; Armies and Garrisons within your Settlements gain Immune Strained", "efficient": ["Quarry"]},
    "Trade Guild": {"efficient": ["Quarry"]},
    "Court Artists": {"efficient": ["Market Square"]},
    "Courier Network": {"unlock": "Rising Cunning", "innate": "In Winter: Extort 3000; Intrigue Phase: Authority -1 on one Envoy"},
    "Black Market": {"efficient": ["Corsair Haven", "Smuggler's Nook"]},
    "Dark Scriptorium": {"efficient": ["Peat Bog"]},
    "Toxicarium": {"efficient": ["Inn", "Quarry", "Peat Bog"]},
    "Charnel House": {"innate": "All Piety actions that give Doubt give an additional Doubt +1; Whenever you are the target of an Extort, reduce the Extort amount by 1000"},
    "Beacon Towers": {"innate": "Supply -2000; In Winter: you may Move one of your Armies in your Reach up to its Speed", "efficient": ["Caravanery"]},
    "Levy Hall": {"innate": "Faith +1; Supply -1000; Sword (1, 1); Leather (Save 7)"},
    "Baggage Train": {"innate": "Speed +5; Spear (1, 3); Chainmail (Save 6); Immune Blocked; Once per turn: an Army that performs a Prowess action may perform another"},
    "Siege Works": {"efficient": ["Siege Camp"]},
    "Forge": {"innate": "Craft +2; Warhammer (4, 1); Pierce +1", "efficient": ["Blacksmith"]},
    "Training Grounds": {"innate": "Longbow (0, 5); Deadly"},
    "Skirmish Field": {"innate": "Throwing Spear (2, 4); Sword (1, 1)"},
    "List Yard": {"innate": "Faith +1 while not at War; Unstoppable"},
    "Royal Pavilion": {"innate": "Sword (1, 1); Leather (Save 7); Pierce +1; Cleave; Immune Strained"},
    "Ballistarium": {"innate": "Crossbow (3, 5)", "efficient": ["Skirmish Field"]},
    "College of Arms": {"innate": "Spear (1, 3); Save +1; Immune Cleave"},
    "Artillery Park": {"innate": "Siege Timer -2; Arquebus (10, 5); Unlocks Marines for Muster"},
    "Manor House": {"efficient": ["Tithe Barn", "Vintner's Hall", "Mead Hall", "Cider Cellar", "Pepper Barn"]},
    "Aristocratic Court": {"efficient": ["Esteemed Bank"]},
    "Advanced Blast Furnace": {"innate": "Craft +5; Poleaxe (3, 3); Pierce +1"},
    "Fleet Anchorage": {"innate": "Bastard Sword (2, 2); Full Plate (Save 4); Corsair Fleet"},
    "Tithe Barn": {"group": "g_husbandry", "unlock": "Established Industry", "natural": True, "innate": "Upkeep -3000; In Fall: Gold +3000", "efficient": ["Mill"], "monument": False},
    "Vintner's Hall": {"group": "g_husbandry", "unlock": "Established Industry", "natural": True, "innate": "Craft +10", "efficient": ["Winery"], "monument": False},
    "Mead Hall": {"group": "g_husbandry", "unlock": "Established Industry", "natural": True, "innate": "In Winter: Faith +1; In Winter: Speed +5", "efficient": ["Meadery"], "monument": False},
    "Cider Cellar": {"group": "g_husbandry", "unlock": "Established Industry", "natural": True, "innate": "Craft +6; Upkeep -4000", "efficient": ["Cidery"], "monument": False},
    "Pepper Barn": {"group": "g_commerce", "unlock": "Established Industry", "natural": True, "innate": "In Fall: Gold +4000; Exposed 1", "efficient": ["Spice Merchant"], "monument": False},
    "Gilded Foundry": {"innate": "Spear (1, 3); Full Plate (Save 4); Gusseted"},
    "Court Armoury": {"innate": "Bastard Sword (2, 2); Articulated Plate (Save 4); Ward 8"},
    "Preceptory of the Knight's Templar": {"innate": "Faith +3 while a Sacred War is active; While a Sacred War is active, gain Fear; Unlocks Knight's Templar for Muster; Spear (1, 3); Chainmail (Save 6)"},
    "Corsair Haven": {"unlock": "Rising Cunning"},
    "Execution Dock": {"innate": "Your first Oppose each Envoy Phase: increase by 1; Players whose actions targeting you would cause Doubt (before modifiers) gain Doubt +1"},
    "Thieves' Guild": {"innate": "Whenever you Extort 2000 or more, Gold +2000"},
    "Inquisitorial Palace": {"innate": "Immune Doubt; All player actions that cause Doubt are increased by 1; Public Order can't exceed 2; Whenever another player gains Doubt +1 or more, Gold +400"},   # Dec 22 2026 (designer): a payoff, since Immune Doubt makes the Doubt protection below it redundant
}
# NEW_ECON (Dec 23 2026, designer), laid over SHORT_PATH_NODES. The six that started a Hamlet are Roots; every "natural" mark goes.
_HAMLET_STARTER = {"root": True, "efficient": None, "hamlet_only": None}
NEW_ECON_NODES = {
    "Apiary": _HAMLET_STARTER, "Arable Land": _HAMLET_STARTER, "Plant Nursery": _HAMLET_STARTER,
    "Animal Husbandry": _HAMLET_STARTER, "Vine Nursery": _HAMLET_STARTER, "Arboretum": _HAMLET_STARTER,
    # Upkeep -X -> plain Gold at about half
    "Priory": {"innate": "Faith +1; Gold +1500"},
    "Bell Tower": {"innate": "Faith +1; Influence +1; Gold +1000"},
    "Abbey": {"innate": "Gold +1000; If your Piety Envoy would be Condemned, it Fails instead"},
    "Fortified Church": {"innate": "Garrisons gain Immune Fatigue; Immune Mounting Panic, War Weariness & Invasion; Gold +2500"},
    "Smokehouse": {"innate": "Gold +1000; Supply -1000"},
    "Castle Hall": {"innate": "Doubt +1; Faith +1 per Army; Gold +1000; Tax +2000; Reach +2"},
    "Storehouse": {"innate": "Gold +1000; Doubt +1; Build Timer -1"},
    "Academy": {"innate": "Influence +2; Gold +3000"},
    "Manor House": {"innate": "Your Holdings' 'In Fall' Gold is collected twice", "hamlet_only": None},
}
# TIER_GEAR (Dec 23 2026), laid over SHORT_PATH_NODES: each Holding unlocks the tier it unlocks in the full game. Armor, Shields, Ranged
# and Cavalry Weapons keep their names. Florentine, Ranger and Guige Strap are back (designer): the first two on the Holdings that have
# them in the full game, Guige Strap on Armory. The Shield line is retired (TIER_GEAR_CUTS): the Kite Shield comes with Wrought Equipment,
# the Heater Shield and Immune Cleave with a Shield from Court Armoury.
TIER_GEAR_CUTS = ("Joinery", "Shieldwright", "Pavisiers' Yard", "College of Arms")
TIER_GEAR_NODES = {
    "Furnace": "Gold +1000; Unlocks Cast Weapons",
    "Animal Husbandry": "Upkeep -2000; Unlocks Gambeson",
    "Saddlery": "Gold +1000; Speed +1; Pierce +1",
    "Farriery": "Gold +1000; Speed +1; Unlocks Cavalry Spear",
    "Marshal Tiltyard": "Supply -1000; Unlocks Lance",
    "Fletchery": "Supply -1000; Unlocks Hunting Bow",
    "Tannery": "Craft +5; Unlocks Leather",
    "Blacksmith": "Craft +5; Unlocks Wrought Weapons; Pierce +1",
    "Armory": f"Craft +3; Unlocks Chainmail; {GUIGE_STRAP}",
    "Master Workshop": "Craft +5; Add Serrated to Weapons; Initiative +1",
    "Grand Tournament": "Reach +1; Riposte",
    "Stable": "Speed +2; Initiative +1",
    "Ropewalk": "Unlocks Marines for Muster; Unlocks Cast Equipment; Steady; Reinforce 5",
    "Sail Loft": "Unlocks Wrought Equipment; Speed +2; Whenever you would collect Spoils of War or Sack a Settlement, Extort twice the amount",
    "Levy Hall": "Faith +1; Supply -1000; Unlocks Cast Equipment",
    "Baggage Train": "Speed +5; Unlocks Wrought Equipment; Immune Blocked; Once per turn: an Army that performs a Prowess action may perform another",
    "Forge": "Craft +5; Unlocks Forged Weapons",
    "Training Grounds": f"{RANGER}; Unlocks Longbow",   # Dec 23 2026: Deadly (Ranged Weapons) cut: every Ranged Weapon already has Deadly
    "Skirmish Field": "Unlocks Pilum; Unlocks Wrought Weapons",
    "List Yard": f"Faith +1 while not at War; {FLORENTINE}",
    "Royal Pavilion": "Unlocks Wrought Equipment; Deadly (Melee Weapons); Immune Strained",
    "Ballistarium": "Unlocks Crossbow; Ranged Strike +1",
    "Artillery Park": "Siege Timer -2; Unlocks Arquebus; Unlocks Marines for Muster",
    "Advanced Blast Furnace": "Craft +5; Unlocks Forged Equipment & Crafted Weapons",
    "Fleet Anchorage": "Unlocks Forged Equipment; Speed +3",
    "Gilded Foundry": f"Unlocks Wrought Weapons & Cuirass; {GUSSETED}",
    "Court Armoury": f"Unlocks Forged Weapons, Full Plate & Heater Shield; {ARTICULATED}; {CLEAVE_GUARD_TEXT}",
    "Preceptory of the Knight's Templar": "Faith +3 while a Sacred War is active; While a Sacred War is active, gain Fear; Unlocks Knight's Templar for Muster; Unlocks Wrought Equipment",
}
TIER_GEAR_SHIELD_FALLBACK = {"Forged": "Wrought"}   # no Forged Shield in the short list: Forged Equipment comes with the Wrought one (Kite)
TIER_GEAR_WORTH = {   # AI only: "weapon|Shield|Ranged Weapon" -> % of Battles won against the others in Open Field, same Retinue, armor and keywords (combat lab, Dec 23 2026, two-Shield list)
    "Farm Tools||Arquebus": 85, "Estoc|Heater Shield|": 79, "Farm Tools||Crossbow": 79, "Estoc|Kite Shield|": 73,
    "Lance|Heater Shield|": 72, "Poleaxe||": 72, "Bastard Sword|Heater Shield|": 66, "Lance|Kite Shield|": 63,
    "Farm Tools||Longbow": 62, "Arming Sword|Kite Shield|Pilum": 62, "Bastard Sword|Kite Shield|": 59, "Estoc||": 58,
    "Arming Sword|Kite Shield|Longbow": 55, "Pike||": 54, "Lance||": 52, "Farm Tools||Hunting Bow": 51,
    "Arming Sword|Heater Shield|": 50, "Bastard Sword||": 45, "Halberd||": 45, "Arming Sword|Kite Shield|": 42,
    "Cavalry Spear|Heater Shield|": 41, "War Hammer||": 39, "Cavalry Spear|Kite Shield|": 33, "Spears||": 28,
    "Arming Sword||": 24, "Cavalry Spear||": 15, "Farm Tools||": 3,
}
if SHORT_PATHS:
    for _n in SHORT_PATH_CUTS: NODES[_n]["deprecated"] = True
    for _n, _v in SHORT_PATH_NODES.items():
        NODES[_n] = {k: v for k, v in {**NODES.get(_n, {}), **_v}.items() if v is not None}
    SIMPLE_GEAR = not TIER_GEAR
if TIER_GEAR:
    for _n, _v in TIER_GEAR_NODES.items(): NODES[_n]["innate"] = _v
    for _t, _v in ((WEAPONS, TIER_GEAR_WEAPONS), (RANGED, TIER_GEAR_RANGED), (SHIELDS, TIER_GEAR_SHIELDS), (ARMORS, TIER_GEAR_ARMORS)):
        _t.clear(); _t.update(_v)
    for _k, _v in TIER_GEAR_RETINUES.items(): RETINUES[_k].update(_v)
    WEAPON_2H_PROFILES.clear()   # each weapon is 1H or 2H, never both
    for _n in TIER_GEAR_CUTS:
        NODES[_n]["deprecated"] = True
        for _v in NODES.values():   # out of every Mastery Chain
            if isinstance(_v.get("efficient"), list) and _n in _v["efficient"]: _v["efficient"] = [x for x in _v["efficient"] if x != _n]
if NEW_ECON:
    for _n, _v in NEW_ECON_NODES.items():
        NODES[_n] = {k: v for k, v in {**NODES[_n], **_v}.items() if v is not None}
    for _v in NODES.values(): _v.pop("natural", None)
# Deprecated Holdings ("deprecated": True) stay written above but leave play: every reader of NODES / NODES
# (board, trees, cards, wiki, sim) skips them. Saved boards holding one count it for nothing.
DEPRECATED_NODES = {_n: NODES.pop(_n) for _n in [_k for _k, _v in NODES.items() if _v.get("deprecated")]}
# builds_into is derived: exactly the Holdings that name this one in their `efficient` (Mastery Chain).
for _bn, _bv in NODES.items():
    _bv["builds_into"] = [_c for _c, _cv in NODES.items()
                          if _bn in ([_cv["efficient"]] if isinstance(_cv.get("efficient"), str) else (_cv.get("efficient") or []))]

# ── HOLDING GROUPS — engine ids neutral; rename a group's label here only. ──
# Not shown to players since Dec 28 2026 (designer): the wiki, the video game and the cards sort Holdings by Domain or by root.
# Each Holding carries "group" (id); "type" is derived from the label below, so every
# reader of `type` (tiles, wiki, compendium, board) follows a rename. Monuments keep their
# group (shown under the Monument category: type "Monument"); `monument: True` marks them. "root": may take its own Ward / start without a parent.
HOLDING_GROUPS = {
    "g_arms": "Arms",
    "g_logistics": "Logistics",
    "g_works": "Construction",   # Dec 24 2026 (designer): was Works (the Works Phase)
    "g_commerce": "Commerce",
    "g_devotion": "Devotion",
    "g_court": "Civic",   # Dec 24 2026 (designer): was Court (the Court Phase)
    "g_secrecy": "Secrecy",
    "g_husbandry": "Husbandry",
    "g_raw": "Raw Materials",
}
for _hn, _hv in {**NODES, **DEPRECATED_NODES}.items():
    _hv["type"] = "Monument" if _hv.get("monument") else HOLDING_GROUPS[_hv["group"]]
# ── RARITY SCOPE — how many of one Holding / Infrastructure may exist ─────────
#   Settlement = one per Settlement · Empire = one per player · Realm = one per game
# Raw Materials and Roots are Settlement (Dec 20 2026, designer: every Root), Monuments and Wonders are Realm, everything else is Empire.
# A Realm piece is taken once any player has placed it (under construction included).
SCOPES = ("Settlement", "Empire", "Realm")
SCOPE_BY_TYPE = {"Raw Materials": "Settlement", "Monument": "Realm"}
for _hn, _hv in {**NODES, **DEPRECATED_NODES}.items():
    _hv.setdefault("scope", "Settlement" if _hv.get("root") else SCOPE_BY_TYPE.get(_hv["type"], "Empire"))
# "Roots", and any Holding with that Scope that isn't one ("Roots and Apiary"), as the rules name them
SCOPE_SETTLEMENT = " and ".join(filter(None, ("Roots", ", ".join(sorted(n for n, v in NODES.items() if v["scope"] == "Settlement" and not v.get("root") and not v.get("deprecated"))))))
# Lines: flavour labels for paths through the graph; a Holding may sit in several.
LINE_LABELS = {
    "l_engineering": {"label": "Engineering", "members": ["Quarry", "Masonry", "Trade Guild", "College of Engineering", "Office of Works"]},
    "l_labor": {"label": "Labor", "members": ["Common Land", "Salt Works", "Workyard", "Burgages", "Census Hall", "Storehouse", "Serfdom"]},
    "l_fortification": {"label": "Fortification", "members": ["Masonry", "Granary", "Supply Depot", "Citadel", "Castle Hall", "Imperial Palace"]},
    "l_maritime": {"label": "Maritime", "members": ["Fishmongery", "Harbor", "Fish Weir", "Cooperage", "Emporium", "Port Authority"]},
    "l_armada": {"label": "Armada", "members": ["Harbor", "Ropewalk", "Sail Loft", "Shipyard", "Fleet Anchorage"]},
    "l_piracy": {"label": "Piracy", "members": ["Harbor", "False Lights", "Corsair Haven", "Black Market", "Thieves' Guild"]},
    "l_training": {"label": "Training", "members": ["Courtyard", "Common Land", "Conditioning Field", "Coliseum", "Grand Tournament", "List Yard", "Royal Pavilion"]},
    "l_siege": {"label": "Siege", "members": ["Forestry", "Mine", "Siege Works", "Siege Camp", "Artillery Park"]},
    "l_command": {"label": "Command", "members": ["University", "War College", "Ministry of Military Strategy"]},
    "l_supply": {"label": "Supply", "members": ["Forestry", "Kiln", "Charcoal Burner", "Salt Works", "Butchery", "Smokehouse", "Levy Hall", "Baggage Train"]},
    "l_medical": {"label": "Medical", "members": ["Alchemy", "Apothecary", "Infirmary", "Hospitaller", "Preceptory of the Knight's Templar"]},
    "l_smithing": {"label": "Smithing", "members": ["Mine", "Furnace", "Blacksmith", "Forge", "Master Workshop", "Advanced Blast Furnace"]},
    "l_bulwark": {"label": "Bulwark", "members": ["Animal Husbandry", "Forestry", "Joinery", "Tannery", "Armory", "Gilded Foundry", "Court Armoury"]},
    "l_shields": {"label": "Shield Wall", "members": ["Forestry", "Joinery", "Shieldwright", "Buckler School", "Pavisiers' Yard", "College of Arms"]},
    "l_archery": {"label": "Archery", "members": ["Forestry", "Fletchery", "Training Grounds", "Archery Butts", "Skirmish Field", "Ballistarium"]},
    "l_cavalry": {"label": "Cavalry", "members": ["Animal Husbandry", "Stable", "Saddlery", "Caravanery"]},
    "l_statecraft": {"label": "Statecraft", "members": ["Courtyard", "Jester's Court", "Bell Tower", "Embassy", "Senate Hall"]},
    "l_trivium": {"label": "Trivium", "members": ["Alchemy", "Academy", "University", "Studium Generale"]},
    "l_smuggling": {"label": "Smuggling", "members": ["Inn", "Courier Network", "Smuggler's Nook", "Rogue Network", "Syndicate Hub", "Outlaw Rookery"]},
    "l_thievery": {"label": "Thievery", "members": ["Smuggler's Nook", "Rogue Network", "Black Market", "Thieves' Guild"]},   # Dec 10 2026: Black Market rides Rogue Network
    "l_whispers": {"label": "Whispers", "members": ["Academy", "University", "Forgery Workshop", "Cipher Chamber", "Whispering Undercroft"]},
    "l_pestilence": {"label": "Pestilence", "members": ["Secret Cellar", "Forgotten Catacombs", "Alchemy", "Toxicarium", "Charnel House", "Plague Pit"]},
    "l_watch": {"label": "Watch", "members": ["Caravanery", "Toll House", "Beacon Towers", "Outrider Intercept Post"]},
    "l_vintage": {"label": "Vintage", "members": ["Vineyard", "Winery", "Orchard", "Cidery"]},
    "l_hearth": {"label": "Hearth", "members": ["Apiary", "Meadery", "Bakery", "Mill"]},
    "l_spice": {"label": "Spice", "members": ["Herb Garden", "Spice Merchant"]},
    "l_patronage": {"label": "Patronage", "members": ["Courtyard", "Market Square", "Weavery", "Artisan Workshop", "Court Artists", "Aristocratic Court"]},
    "l_banking": {"label": "Banking", "members": ["Market Square", "Merchant Quarter", "Money Lending", "Aristocratic Court"]},
    "l_pilgrimage": {"label": "Pilgrimage", "members": ["Apiary", "Chandlery", "Reliquary", "Pilgrimage Site", "Exalted Basilica"]},
    "l_cloister": {"label": "Cloister", "members": ["Masonry", "Abbey", "Monastery", "Papal Palace"]},
    "l_fastday": {"label": "Fast Day", "members": ["Fishmongery", "Stew Pond", "Priory", "Abbey", "Monastery", "Papal Palace"]},
    "l_inquisition": {"label": "Inquisition", "members": ["Courtyard", "Episcopal Court", "Interrogation Chambers", "Execution Dock", "Inquisitorial Palace"]},
}

def lines_of(name):
    """Line labels containing this Holding."""
    return [d["label"] for d in LINE_LABELS.values() if name in d["members"]]

# What a Holding needs besides Standing: infrastructure_req (settlement infrastructure / tags) and placement next
# to an `efficient` parent. Outputs read these instead of hard-coding the field.
REQ_KEY   = "infrastructure_req"
REQ_LABEL = "Infrastructure Req"
# Section/sort order for node `type` (tiles, wiki, compendium).
TYPE_ORDER = list(HOLDING_GROUPS.values()) + ["Monument"]
# Display name for the `efficient` field (the data key stays `efficient`).
CHAIN_TERM = "Mastery Chain"
# Cost words. UPKEEP_TERM: what Holdings and Infrastructure cost each Empire Phase; SUPPLY_TERM: what Armies cost.
# Rules print them via {{VAL:UPKEEP_TERM}} / {{VAL:SUPPLY_TERM}}. Effects read "<UPKEEP_TERM> -X" (lowers Holding and
# Infrastructure costs), "No <UPKEEP_TERM> on <Tier> Infrastructure", and "<SUPPLY_TERM> -X" (lowers Army costs).
UPKEEP_TERM = "Upkeep"
SUPPLY_TERM = "Supply"
# Display name for Pursuits (singular, plural). Data keys, file names and wiki URLs keep "pursuit".
PURSUIT_TERM = ("Holding", "Holdings")

def node_parents(name, nodes=None):
    """Prerequisite Holdings of `name` (names present in `nodes`): its efficient parent(s), any one of which
    allows placement."""
    nodes = NODES if nodes is None else nodes
    d = nodes.get(name, {}) or {}
    e = d.get("efficient")
    e = [e] if isinstance(e, str) else list(e or [])
    return [p for p in e if p in nodes]
def get_data(mode="renown"):
    """Return the node set for a game mode. 'escalation' = the combat subset
    (nodes carrying an 'escalation' key); 'renown' = everything."""
    if mode == "escalation":
        return {k: v for k, v in NODES.items() if "escalation" in v}
    return dict(NODES)

# One-line Monument summaries (playstyle reference). The gist of each Monument's
# innate text, for choosing a playstyle (no numbers) — edit the Monument first, then this line.
MONUMENT_SUMMARY = {
    "Ossuary Crypt":                      "Piety Actions Spread Doubt, Target Anyone with Piety",
    "Baggage Train":                      "Cheaper Armies, Can't be Blocked",
    "Serfdom":                            "High Gold, Extra Build, Builds Faster",
    "Office of Works":                    "Ignores Siege Restrictions, Harder to Siege, Builds Faster",
    "Royal Pavilion":                     "Steady, Deadlier Armies",
    "College of Arms":                    "Unbreakable Shields, Heraldic Heaters",
    "Ballistarium":                       "Deadlier Ranged, Throwing Spears",
    "Imperial Palace":                    "Weaker Rivals Gain Doubt, Your Envoys Can't Fail",
    "Artillery Park":                     "Faster Sieges, Unlocks Gunpowder",
    "Ministry of Military Strategy":      "Professional Tactical Army",
    "Thieves' Guild":                     "Profits from Every Extort",
    "Senate Hall":                        "Faith & Influence Income, Sways Envoys for Allies",
    "Papal Palace":                       "Free Piety Envoys, Tithes Less Pious Rivals",
    "Inquisitorial Palace":               "Amplifies All Doubt, Piety Shields You from Cunning Actions",
    "Preceptory of the Knight's Templar": "Unlocks Knight's Templar, Faith from Sacred War",
    "Exalted Basilica":                   "Spreads Truth Every Turn",
    "Manor House":                        "Gold from Holdings in your Hamlets",
    "Aristocratic Court":                 "Extorts Both Sides of Rivals' Diplomacy",
    "Studium Generale":                   "Influence from Broad Standing, Free Sovereign Effect",
    "Outlaw Rookery":                     "Your Bandits Work for you.",
    "Advanced Blast Furnace":             "Cheaper Supply, Best Weapons",
    "Whispering Undercroft":              "Votes Last, Forces Rivals to Show Their Hand",
    "Outrider Intercept Post":            "Sees Opponents' Tactic Cards First",
    "Port Authority":                     "Gold from Craft",
    "Fleet Anchorage":                    "Armies Sail Between Waters, Reinforce on Victory",
    "Polish House":                       "Massive Income... and Attention",
    "Marshal Tiltyard":                   "Shock Cavalry",
    "Absolving Seminary":                "Extra Builds While Eureka, Softens Rivals' Doubt and Answers It with Send Missionaries",
    "Concordant Archlavra":              "Extorts or Converts the Rebellious",
    "Prince-Bishopric":                  "Gold from Faith, Unlocks Sergeants",
    "Condotta House":                    "Faster Sieges, Unlocks Marines, Gold from Extorts",
    "Vehmic Court":                      "Weaker Rivals Gain Doubt, Less Doubt from Rivals",
    "Pardoner's Hall":                   "Gold from Others' Doubt, Free Tithe",
}
if not NEW_MONUMENTS:
    for _m in NEW_MONUMENT_CULTURES.values(): MONUMENT_SUMMARY.pop(_m)

if SHORT_PATHS:   # the lines the draft's Monument texts no longer match
    MONUMENT_SUMMARY.update({
        "Ossuary Crypt": "Ignores Public Order Effects, Can't be Converted",
        "Baggage Train": "Fast Armies, Extra Prowess Action, Can't be Blocked",
        "Royal Pavilion": "Pierce and Cleave",
        "College of Arms": "Better Saves, Immune Cleave",
        "Ballistarium": "Crossbows",
        "Marshal Tiltyard": "Cheaper Supply, Lances",
        "Inquisitorial Palace": "Immune Doubt, Amplifies and Profits from Others' Doubt",
        "Advanced Blast Furnace": "Poleaxes, Pierce, Craft",
        "Thieves' Guild": "Profits from Large Extorts",
        "Court Armoury": "Articulated Plate, Bastard Swords, Ward Saves",
        "Black Hold": "Destabilizes Neighbors, Weakens Their Envoys",
        "Sacristy Redoubt": "Wears Down Besiegers, Can't be Razed",
        "Studium Generale": "Gold from Influence, Free Sovereign Effect",
        "Fleet Anchorage": "Armies Sail Between Waters, Bastard Swords, Plate",
        "Preceptory of the Knight's Templar": "Unlocks Knight Templar, Faith from Sacred War",
    })
if TIER_GEAR: MONUMENT_SUMMARY.update({"Royal Pavilion": "Deadly Melee Weapons, Immune Strained", "Court Armoury": "Full Plate, Heater Shields, Immune Cleave", "Advanced Blast Furnace": "Tempered Weapons, Cuirasses, Craft",
                                       "Ballistarium": "Crossbows, Better Ranged Strikes", "Fleet Anchorage": "Forged Weapons, Cuirasses, Speed"})

# One-line track objectives (Monument Tracks sheet): the fantasy each Monument's track plays out — what you are building
# toward, read from the track's Holdings and the Monument. DRAFT Nov 28 2026, for the designer's review; no numbers, no rules.
MONUMENT_TRACK_OBJECTIVE = {
    "Advanced Blast Furnace":             "Become the realm's arsenal: climb the smithing tiers from Cast to Crafted and field the best-forged blades.",
    "Aristocratic Court":                 "Grow a merchant aristocracy rich on trade and banking, then skim gold from every deal your rivals strike.",
    "Artillery Park":                     "Master the siege: every step brings walls down faster, until gunpowder ignores them entirely.",
    "Baggage Train":                      "Feed and move your armies cheaply: a supply column that marches fast and can't be pinned down.",
    "Ballistarium":                       "Raise a nation of archers, from hunting bows to longbows and crossbows, and win your battles at range.",
    "Black Hold":                         "Fortify your borders: a stronghold where rivals' Envoys lose their voice.",
    "College of Arms":                    "Train a shield army, from bucklers to tower shields, that holds the line in formation.",
    "Court Armoury":                      "Clad your armies in ever-heavier armor: leather, then mail, then full plate and Gothic harness.",
    "Exalted Basilica":                   "Turn devotion into wealth and spread the Truth: your Faith pays in gold, and the faith spreads every turn.",
    "Fleet Anchorage":                    "Build a navy: marines, galleys and shipyards that carry your armies wherever the water reaches.",
    "Imperial Palace":                    "Build an imperial seat of fortresses and taxes: your word always carries, and weaker rivals tremble.",
    "Inquisitorial Palace":               "Root out heresy: shield yourself from Doubt while every accusation you make cuts deeper.",
    "Manor House":                        "Cultivate your Hamlet into rich estates: orchards, vineyards and mills that pay twice a year.",
    "Marshal Tiltyard":                   "Breed horses and train riders: fast cavalry that ends in the knight's lance charge.",
    "Ministry of Military Strategy":      "School a professional officer corps that always seizes the initiative.",
    "Office of Works":                    "Run the realm's builders: " + ("cheaper Infrastructure, " if INFRA_ON else "") + "faster building, and Settlements a siege can't strangle.",
    "Ossuary Crypt":                      "Trade in death and plague: poison, rot and despair spread to everyone but you.",
    "Outlaw Rookery":                     "Make the bandits your own: their camps stop raiding you, and their loot flows to you.",
    "Outrider Intercept Post":            "Rule the roads: couriers, tolls and beacon towers that see enemy armies, and their plans, coming.",
    "Papal Palace":                       "Found a church that tithes the realm: abbeys that cut your costs and make piety free.",
    "Polish House":                       "Craft luxuries: jewelry and fine goods that make you very rich, and a target.",
    "Port Authority":                     "Grow a trading port whose wealth rises with every Craft you make.",
    "Preceptory of the Knight's Templar": "Tend the sick and wounded, then raise a holy order of warrior-knights for sacred war.",
    "Royal Pavilion":                     "Stage tournaments and games that forge champions: nimble, deadly duellists.",
    "Sacristy Redoubt":                   "Make your Settlements holy fortresses that exhaust any army that besieges them.",
    "Senate Hall":                        "Build a seat of government where allies are swayed and enemies condemned.",
    "Serfdom":                            "Bind labor to the land: build fast, and grow rich on what it yields.",
    "Studium Generale":                   "Found a university of every discipline: influence from breadth, not from one Domain.",
    "Thieves' Guild":                     "Run smugglers and pirates: every coin anyone takes passes through your hands.",
    "Whispering Undercroft":              "Spy and forge: force rivals to reveal their intentions before the vote.",
    "Absolving Seminary":                "School an army of disciples: keep your people inspired, and answer the doubt of the world at your own cost.",
    "Concordant Archlavra":              "Send missions to troubled realms: buy their peace, or bring their Settlements into the fold.",
    "Prince-Bishopric":                  "Join mitre and sword: a lordly church whose Faith pays its men-at-arms.",
    "Condotta House":                    "Run a company of sellswords for hire: quick sieges, cheap armies and a cut of every Extort.",
    "Vehmic Court":                      "Hold a secret court over the realm: rivals weaker in arms live in Doubt.",
    "Pardoner's Hall":                   "Sell pardons to a troubled realm: every rival's Doubt puts coin in your purse.",
}
if not NEW_MONUMENTS:
    for _m in NEW_MONUMENT_CULTURES.values(): MONUMENT_TRACK_OBJECTIVE.pop(_m)
if NEW_ECON:
    MONUMENT_SUMMARY["Manor House"] = "Fall Gold Collected Twice"
    MONUMENT_TRACK_OBJECTIVE["Manor House"] = "Build a rich estate of orchards, vineyards and mills whose harvest pays twice."
if SHORT_PATHS:
    MONUMENT_TRACK_OBJECTIVE.update({
        "Advanced Blast Furnace": "Become the realm's arsenal and field the best-forged blades.",
        "Court Armoury": "Clad your armies in ever-heavier armor: gambeson, leather, mail, then plate.",
    })
if TIER_GEAR: MONUMENT_TRACK_OBJECTIVE["Fleet Anchorage"] = "Hire sellswords, march them fast, and live off the spoils."

# One-line Wonder summaries (playstyle reference). The gist of each Wonder's
# empire_bonus, for choosing a playstyle (no numbers) — edit the Wonder first, then this line.
WONDER_SUMMARY = {
    "Colossus":              "Backs Its Own Prowess Envoys, Faster Armies & Sieges, Immune Panic",
    "The Grand Exchange":    "Trades with More Players, Double Trade Income",
    "The Eternal Sepulchre": "Public Order Never Falls Low",
    "High Chancery":         "Endorses One of Its Own Envoys",
}


# ── Efficient graph (canonical) ──────────────────────────────────────────────
# Source of truth = each node's `efficient` FIELD (str for one target, list for
# Energy multi-targets). Direction is builder -> raw (the node holding the field
# stacks INTO the named target's ward). Card/Compendium render it as "Efficient X".
def efficient_graph():
    """Return {node: [targets]} from the `efficient` field on each NODES entry."""
    out = {}
    for n, v in NODES.items():
        e = v.get("efficient")
        if not e:
            continue
        out[n] = [e] if isinstance(e, str) else list(e)
    return out

EFFICIENT_MULTI = efficient_graph()                       # {node: [targets]}
EFFICIENT = {n: t[0] for n, t in EFFICIENT_MULTI.items()} # first target (1-partner view)

# ── HOLDING KEYWORDS (Nov 23 2026, the Harbor line) ──
# A Holding that says "gain <keyword>" has the rule written here: the glossary prints it, and the board reads it as though
# the Holding's own text said it (effect_registry expands "gain <keyword>" before matching its patterns).
HOLDING_KEYWORDS = {
    "Beachhead Assault":    "Each Skirmish, your Army gains Initiative +1 while it is on or Adjacent to your Harbor's Body of Water.",
    "Reinforce 5": "When your Army collects Spoils of War, it Reinforces 5 Retinues.",   # Dec 3 2026 (designer): any Retinue (was Army of Marines)
    "Sea Lanes":            "Water Territory treated as Grassland for movement by your Armies.",
    "Corsair Fleet":        ("If your Army begins a Move on or Adjacent to a Body of Water, it may end that Move Adjacent to any "
                             "Territory of that Body of Water."),
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 06 · INFRASTRUCTURE & WONDERS
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════


# ── INFRASTRUCTURE (Wonders = the Wondrous tier) ───────────────────────────
# Empire-level builds; Wonders are unique (Realm Scope).
# Master source — edit HERE; reference sheets are generated from these dicts.
# Tiered upkeep/build values (e.g. '50/100/200') are strings.
# Upkeep: the yearly Winter Upkeep (Nov 27 2026: seasonal economy folded in; was per turn, a quarter of these)
# Dec 24 2026 (designer): Infrastructure still works once for the whole empire, but its build cost and Winter Upkeep are paid for each
# Settlement you Control, at half the old values (Upkeep was 500 / 1000 / 1500 / 2000 by tier). Wonders stay flat: one building.
INFRA_PER_SETTLEMENT = True
INFRASTRUCTURE = {'Dirt Roads': {'upkeep': 0,
                'upkeep_frequency': '—',
                'empire_bonus': 'Can Trade; Speed +1',   # Dec 20 2026 (designer): flat (was: If you start a Prowess action within your Province, gain Speed +1)
                'tier': 'Primitive',
                'build_time': 1,
                'requirement': 'None'},
 'Town Square': {'upkeep': 0,
                   'upkeep_frequency': '—',
                   'empire_bonus': 'Craft +2',
                   'tier': 'Primitive',
                   'build_time': 1,
                   'requirement': 'None'},
 'Muster Field': {'upkeep': 250,
                  'upkeep_frequency': 'each Winter',
                  'empire_bonus': 'Muster Limit +5',   # was 'Can Muster' (Nov 24 2026: MUSTER_NEEDS_FIELD False)
                  'tier': 'Primitive',
                  'build_time': 1,
                  'requirement': 'None'},
 'Wooden Walls': {'upkeep': 250,
                  'upkeep_frequency': 'each Winter',
                  'empire_bonus': f"Siege Timer +1; {PREPARED} Raze 1; {BOLSTERED} 1",   # Dec 2 2026: was Authority -2 on Raze actions from players targeting you
                  'tier': 'Primitive',
                  'build_time': 1,
                  'requirement': 'None'},
 'Stone Roads': {'upkeep': 500,
                 'upkeep_frequency': 'each Winter',
                 'empire_bonus': 'Speed +2',   # Dec 20 2026 (designer): flat (was: If you start a Prowess action within your Province, gain additional Speed +2)
                 'tier': 'Developed',
                 'build_time': 2,
                 'requirement': 'Dirt Roads'},
 'Town Hall': {'upkeep': 500,
               'upkeep_frequency': 'each Winter',
               'empire_bonus': 'Upkeep -3000',
               'tier': 'Developed',
               'build_time': 2,
               'requirement': 'Town Square'},
'Barracks': {'upkeep': 500,   # Dec 24 2026 (designer): was Garrison, the name of the Army inside a Settlement
                  'upkeep_frequency': 'each Winter',
                  'empire_bonus': "Each of your Settlements gains Muster Limit +5; Your Settlements gain Garrisons & Presence",
                  'tier': 'Developed',
                  'build_time': 2,
                  'requirement': 'Muster Field'},
 'Stone Walls': {'upkeep': 500,
                 'upkeep_frequency': 'each Winter',
                 'empire_bonus': f"Siege Timer +1; {PREPARED} Destabilize 1; {BOLSTERED} 1",   # Dec 2 2026: was Authority -2 on Destabilize actions from players targeting you
                 'tier': 'Developed',
                 'build_time': 2,
                 'requirement': 'Wooden Walls'},
'March-Tower': {'upkeep': 750,
               'upkeep_frequency': 'each Winter',
               'empire_bonus': "Speed +1; Supply -1000; Your Garrisons may Intercept" + (", and may Intercept Bandit Camps" if BANDIT_OPTIONS["bandits"] else ""),   # Dec 20 2026 (designer): Speed +1; Supply -1000. Dec 19 2026 (designer): was a Garrison Battle instead of a Prowess action
               'tier': 'Sophisticated',
               'build_time': 3,
               'requirement': 'Barracks'},
'Crossroads Market': {'upkeep': 0,   # Dec 20 2026 (designer): replaces Bridges (kept in INFRASTRUCTURE_RETIRED); Upkeep 0 carried over from Bridges
             'upkeep_frequency': '—',
             'empire_bonus': 'In Spring: Gold +100 per Craft',
             'tier': 'Sophisticated',
             'build_time': 3,
             'requirement': 'Stone Roads'},
 'Library': {'upkeep': 750,
             'upkeep_frequency': 'each Winter',
             'empire_bonus': "Influence +2; Max Influence +1",
             'tier': 'Sophisticated',
             'build_time': 3,
             'requirement': 'Town Hall'},
'Chapel': {'upkeep': 750,
             'upkeep_frequency': 'each Winter',
             'empire_bonus': 'Faith +1',
             'tier': 'Sophisticated',
             'build_time': 3,
             'requirement': 'Stone Walls'}, #One Tier Developed
 "Magistrate's Hall": {'upkeep': 1000,
                 'upkeep_frequency': 'each Winter',
                 'empire_bonus': "Tax +3000",   # Dec 27 2026 (designer): was 1000, which its Upkeep of 1000 per Settlement (Dec 24) cancelled. Dec 4 2026: keyword Tax +X
                 'tier': 'Prodigious',
                 'build_time': 4,
                 'requirement': 'Library'},
 'Keep': {'upkeep': 1000,
          'upkeep_frequency': 'each Winter',
          'empire_bonus': "Siege Timer +1; When you Muster, reduce the Muster Timer by 1 and immediately gain Retinues equal to the combined Muster limit; Presence +1" + ("; Immune War Weariness" if WAR_RULES else ""),
          'tier': 'Prodigious',
          'build_time': 4,
          'requirement': 'March-Tower'},
 'Market Hall': {'upkeep': 1000,   # Dec 20 2026 (designer): replaces Aqueducts (kept in INFRASTRUCTURE_RETIRED)
          'upkeep_frequency': 'each Winter',
          'empire_bonus': "Craft +5; Reach +1; Upkeep -4000",
          'tier': 'Prodigious',
          'build_time': 4,
          'requirement': 'Crossroads Market'},#One Tier Sophisticated   # Dec 20 2026: was Bridges
 'Cathedral': {'upkeep': 1000,
               'upkeep_frequency': 'each Winter',
               'empire_bonus': 'Faith +1; Reach +1',   # Dec 20 2026 (designer): Reach +1
               'tier': 'Prodigious',
               'build_time': 4,
               'requirement': 'Chapel'},
 # ── Wondrous tier (Wonders): Realm Scope, one per game, built in your capital
 'Colossus': {'upkeep': 2500,
              'upkeep_frequency': 'per Wonder',
              'empire_bonus': "Speed +2; Siege Timer -2; Gain Immune Panic; Intrigue Phase: you may Support your own Prowess Envoys before other players vote",
              'tier': 'Wondrous',
              'build_time': 10,
              'requirement': 'Keep'},
 'The Grand Exchange': {'upkeep': 2500,
                        'upkeep_frequency': 'per Wonder',
                        'empire_bonus': "In Spring: Gold +400 per Craft; Whenever you would collect Trade Income, collect +200 per Craft rather than the usual +100; Your Trade Partners do the same for their Trade Income from their Trade Agreement with you",   # Dec 20 2026 (designer): In Spring: Gold +400 per Craft replaces 'You count as having 2 more Trade Partners' (the same 400 per Craft with the doubling);   # Dec 20 2026 (designer): partners too, on that Agreement only; was 'whenever you generate Trade Income from a Trade Partner, you generate twice as much for yourself' (same effect)
                        'tier': 'Wondrous',
                        'build_time': 10,
                        'requirement': 'Market Hall'},   # Dec 20 2026: was Aqueducts
 'The Eternal Sepulchre': {'upkeep': 2500,
                        'upkeep_frequency': 'per Wonder',
                        'empire_bonus': "If your Public Order would ever be less than 2, set it to 2 instead",   # Dec 20 2026 (designer): floor 6 -> 2; Reach +2 removed (Cathedral has Reach +1)
                        'tier': 'Wondrous',
                        'build_time': 10,
                        'requirement': 'Cathedral'},
 'High Chancery': {'upkeep': 2500,
                   'upkeep_frequency': 'per Wonder',
                   'empire_bonus': "Upkeep -4000; Tally Phase: you may Endorse one Envoy you sent",
                   'tier': 'Wondrous',
                   'build_time': 10,
                   'requirement': "Magistrate's Hall"}
}
# Infrastructure cut toggle (Dec 21 2026, designer; a build setting): RENOWN_INFRA=0 takes every Infrastructure and Wonder out of
# play (kept below in INFRASTRUCTURE_CUT for reference), drops the Wonder Edict, and every player Can Trade. INFRA_GARRISONS (with
# Infrastructure off; RENOWN_INFRA_GARRISONS): 1 = every Settlement has its Garrison & Presence from the start, 0 = none has.
INFRASTRUCTURE_CUT = {} if INFRA_ON else INFRASTRUCTURE
if not INFRA_ON: INFRASTRUCTURE = {}

# Wonders are the Wondrous tier of INFRASTRUCTURE (combined Oct 2026). WONDERS is a derived view for code
# that needs just them; tables and cards list INFRASTRUCTURE only.
WONDERS = {k: v for k, v in INFRASTRUCTURE.items() if v.get("tier") == "Wondrous"}
# Retired Infrastructure (Dec 20 2026, designer): kept for reference, not in play
INFRASTRUCTURE_RETIRED = {
    'Aqueducts': {'upkeep': 2000, 'upkeep_frequency': 'each Winter', 'tier': 'Prodigious', 'build_time': 4, 'requirement': 'Bridges',
                  'empire_bonus': "Reach +2; Build Timer -1; Supply -1000; Upkeep -5000"},
    'Bridges': {'upkeep': 0, 'upkeep_frequency': '—', 'tier': 'Sophisticated', 'build_time': 3, 'requirement': 'Stone Roads',
                'empire_bonus': 'Armies cross Water Territory at full movement in your Reach; If you start a Prowess action in your Reach, gain additional Speed +1'},
}
INFRA_TIERS = ["Primitive", "Developed", "Sophisticated", "Prodigious", "Wondrous"]
for _n, _v in INFRASTRUCTURE.items():
    _v.setdefault("scope", "Realm" if _v.get("tier") == "Wondrous" else "Empire")


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 07 · REALM: SETTLEMENTS, ERAS, SEASONS, PUBLIC ORDER, MAP & SETUP
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# ── Settlements ─────────────────────────────────────────────────────────────────
HAMLET_RANGE        = 2   # exact range a Hamlet sits from the capital (Dec 15 2026 (designer): back to 2, it looks better; was 1 from Dec 1)
# Settlement tiers: tax is the WINTER collection (once per 4 turns); wards =
# pursuit slots (1 per tier; Hamlet exception); muster = retinues/turn.
# Presence (PRESENCE_RANGE, below SETTLEMENTS) replaced the per-tier / per-Retinue "aura" values: one flat range for every
# Settlement, Army and Bandit Army (Bandit Camps have none).
SETTLEMENTS = {
    # tax_income doubled Nov 27 2026 (was 2000 / 3000 / 4000 / 5000), halved back Dec 4 2026 (designer; Settle / Expand costs follow);
    # Dec 4 2026 (designer): Hamlet tax 1000, and Tax +X applies to Hamlets too
    # Dec 23 2026 (designer): tax doubled, and each Settlement pays Upkeep (half its tax) every Winter instead of its Holdings;
    # Settle / Expand cost the new tier's Upkeep (settle_cost: the same gold as before). The Hamlet has neither.
    "Hamlet":     {"tier": 0, "garrison": 0,  "siege_timer": 0, "sea_variant": None, "tax_income": 0,     "muster_limit":  0, "build_time": 1, "wards": 3, "reach": 0, "notes": f"Natural holdings only; Placed at start of game Range {HAMLET_RANGE} from capital; part of its capital: doesn't count toward Max Settlements, can't be targeted by Lay Siege or Convert or given in a Negotiate, and goes with its capital."},
    "Village":    {"tier": 1, "garrison": 5,  "siege_timer": 1, "sea_variant": None, "tax_income": 4000,  "upkeep": 2000,  "settle_cost": 2000,  "muster_limit":  5, "build_time": 2, "wards": 1, "reach": 2, "notes": ""},
    "Town":       {"tier": 2, "garrison": 10, "siege_timer": 2, "sea_variant": None, "tax_income": 8000,  "upkeep": 4000,  "settle_cost": 4000,  "muster_limit": 10, "build_time": 4, "wards": 2, "reach": 4, "notes": ""},
    "City":       {"tier": 3, "garrison": 15, "siege_timer": 3, "sea_variant": None, "tax_income": 12000, "upkeep": 6000,  "settle_cost": 6000,  "muster_limit": 25, "build_time": 6, "wards": 3, "reach": 6, "notes": ""},
    "Metropolis": {"tier": 4, "garrison": 20, "siege_timer": 4, "sea_variant": None, "tax_income": 16000, "upkeep": 8000,  "settle_cost": 8000,  "muster_limit": 50, "build_time": 8, "wards": 4, "reach": 8, "notes": "Requires Sovereign Industry (Titan of Industry)"},
}
# Siege Timers on trial (Dec 25 2026, designer: "trial doubling siege timers again"): RENOWN_LONG_SIEGES=1, off by default
if _os.environ.get("RENOWN_LONG_SIEGES", "0") == "1":
    for _t, _n in {"Village": 2, "Town": 4, "City": 6, "Metropolis": 8}.items(): SETTLEMENTS[_t]["siege_timer"] = _n# Dec 19 2026 (designer): a Settlement's Tax income is TAX_PER_REACH x its Reach (was 2000/3000/4000/5000), and its Build Timer
# equals its Reach. The Hamlet isn't a Settlement (Your Capital): no Tax income and no Reach (was 1000 / 1).
# Dec 23 2026 (designer): its Upkeep is SETTLEMENT_UPKEEP_PER_REACH x its Reach (2:1 tax to Upkeep), as in renown_data_boardgame.py.
TAX_PER_REACH = 2000
SETTLEMENT_UPKEEP_PER_REACH = 1000
if NEW_ECON: del SETTLEMENTS["Hamlet"]
CAPITAL_EXTRA_WARDS = 2 if NEW_ECON else 0   # the capital's Wards on top of its tier's
assert all(v["tax_income"] == TAX_PER_REACH * v["reach"] and v["build_time"] == v["reach"] for k, v in SETTLEMENTS.items() if k != "Hamlet"), "Settlement tax = TAX_PER_REACH x Reach, Build Timer = Reach"
SETTLEMENT_REACH_RULE = f"A Settlement's Tax Income is {TAX_PER_REACH} \u00d7 its Reach, its Upkeep is {SETTLEMENT_UPKEEP_PER_REACH} \u00d7 its Reach, and its Build Timer equals its Reach."
assert all(v.get("upkeep", 0) == v.get("settle_cost", 0) == SETTLEMENT_UPKEEP_PER_REACH * v["reach"] for v in SETTLEMENTS.values()), "Settlement Upkeep = Settle / Expand cost = SETTLEMENT_UPKEEP_PER_REACH x Reach"
# Dec 25 2026 (designer: "Reach could also instead be 1 per ward"; trialled first as RENOWN_REACH_WARDS=1): a Settlement's Reach is its
# Wards, the capital's extra ones included (its Hamlet's 3). Tax, Upkeep, costs and Build Timers keep their numbers. Grand Architect gains
# Reach +1 (designer: "maybe Industry domain standings can grant it too"), and the Holdings' bonuses shrink (REACH_WARDS_HOLDINGS)
REACH_WARDS = _os.environ.get("RENOWN_REACH_WARDS", "1") == "1"   # LIVE since Dec 25 2026 (designer: yes); RENOWN_REACH_WARDS=0 = Reach 2 / 4 / 6 / 8 by size
CAPITAL_EXTRA_REACH = 0
SETTLEMENT_REACH_VALUES = f"Settlements have a Reach value set by their tier, from {SETTLEMENTS['Village']['reach']} up to {SETTLEMENTS['Metropolis']['reach']}."
if REACH_WARDS:
    CAPITAL_EXTRA_REACH = CAPITAL_EXTRA_WARDS or SETTLEMENTS["Hamlet"]["wards"]
    for _v in SETTLEMENTS.values():
        if _v["tier"]: _v["reach"] = _v["wards"]
    SETTLEMENT_REACH_RULE = (f"For each Ward its tier has, a Settlement's Tax Income is {2 * TAX_PER_REACH}, its Upkeep is {2 * SETTLEMENT_UPKEEP_PER_REACH}, "
                             "and its Build Timer is 2.")
    SETTLEMENT_REACH_VALUES = "A Settlement's Reach equals its Wards. Your capital counts its Hamlet's Wards too."


# Dec 19 2026 (designer): a player's Presence no longer blocks: any non-allied Army entering it may be Intercepted (no war needed); Bandit Armies still block.
# Presence (Prowess rule): an Army can't move within PRESENCE_RANGE of a non-allied Army (Bandit Armies included, Bandit
# Camps not) or a non-allied Settlement whose owner has a Garrison, unless that Move performs a Battle or Lay Siege against it.
# Dec 5 2026: the Presence of a player At War with the mover is open (entered freely; Intercept may follow).
# Presence +N (Keep) raises the Range of its owner's Settlement Presence. Board: DATA.rulesConst.PRESENCE_RANGE; Garrison / Keep via effect_registry.
PRESENCE_RANGE = 1
# Settlement Wards. "abstract": Wards are slots inside the Settlement, never placed on the map.
# "range1" (live): each Ward occupies a Territory within Range 1 of the Settlement.
# Switch WARD_MODEL between them; the rules prose reads WARD_RULE ({{VAL:WARD_RULE}}), the board reads DATA.rulesConst.WARD_MODEL.
WARD_MODEL = "range1"
WARD_RULES = {
    "abstract": ("A Settlement Ward is a slot inside a Settlement that holds one Holding; Wards are never placed on the map. "
                 "A Settlement has one Ward per tier: a Village has {Village}, a Town {Town}, a City {City} and a Metropolis {Metropolis}. "
                 "{extra}"),
    "range1":   ("A Settlement Ward is a slot that holds one Holding. Each Ward occupies a free Grassland Territory (a Hill counts) within Range 1 of its "
                 "Settlement, so a Settlement can fill only as many Wards as it has such Territories. A Settlement has one "
                 "Ward per tier: a Village has {Village}, a Town {Town}, a City {City} and a Metropolis {Metropolis}. {extra}"),
}
WARD_RULE = WARD_RULES[WARD_MODEL].format(**{k: v["wards"] for k, v in SETTLEMENTS.items()},
    extra=f"Your capital has {CAPITAL_EXTRA_WARDS} more." if NEW_ECON else f"A Hamlet has {SETTLEMENTS['Hamlet']['wards']} Wards.")
# Wavering Devotion (Piety rule): while your Public Order is below this value, your Piety Envoys may only perform Hold Rites
# (Dec 12 2026, designer: was "you can't send Piety Envoys"; only Piety Envoys, nothing else is limited).
FAITH_FICKLE_PO = 0

# Era progression: Season count thresholds (the "renown" key; Dec 7 2026 the track prints as the Season count); caps on armies/cities; influence.
# council_actions_per_envoy = Works actions in Summer's Works Phase: 1 in every Era, as in the Board Game: with the Empire Phase's
# Build, Summer has 2 (Dec 24 2026, designer; was a flat 2 since Dec 7 2026, before that 1 / 2 / 3 / 4 in Fall). Keep equal to WORKS_PHASE_ACTIONS.
ERAS = {
    "Founding":  {"renown": 1,  "armies": 2, "cities": 0, "max_settlements": 1, "influence_per_turn": 0, "rank": 1,   # Dec 24 2026 (designer): the board game's Founding Year: a building year, no Edicts, Court Phase, Diplomacy Phase or Influence (were 1 / 1 / 1)
                  "council_envoys": 1, "council_actions_per_envoy": 1, "personal_envoys": 0, "actions_per_envoy": 0, "po_scale_neg": 1, "po_scale_pos": 1,
                  "unlocks": ("No Edicts, Court Phase, Diplomacy Phase or Bandit Camps" if BANDIT_OPTIONS["bandits"] else "No Edicts, Court Phase or Diplomacy Phase")},
    "Ascension": {"renown": 8,  "armies": 3, "cities": 1, "max_settlements": 2, "influence_per_turn": 2, "rank": 2,
                  "council_envoys": 1, "council_actions_per_envoy": 1, "personal_envoys": 1, "actions_per_envoy": 1, "po_scale_neg": 2, "po_scale_pos": 1, "unlocks": "Gain an Edict each Empire Phase; the Court Phase and the Diplomacy Phase begin; " + ("Bandit Camps begin to Spawn; " if BANDIT_OPTIONS["bandits"] else "") + "May Declare War and Expand"},
    "Eminence":  {"renown": 18, "armies": 4, "cities": 2, "max_settlements": 3, "influence_per_turn": 3, "rank": 3,
                  "council_envoys": 1, "council_actions_per_envoy": 1, "personal_envoys": 1, "actions_per_envoy": 2, "po_scale_neg": 3, "po_scale_pos": 1, "unlocks": "May form Military Alliances"},
    "Zenith":    {"renown": 30, "armies": 5, "cities": 3, "max_settlements": 4, "influence_per_turn": 4, "rank": 4,
                  "council_envoys": 1, "council_actions_per_envoy": 1, "personal_envoys": 2, "actions_per_envoy": 2, "po_scale_neg": 4, "po_scale_pos": 1, "unlocks": "May form Defensive Alliances"},
    "Collapse":  {"renown": 40, "armies": 5, "cities": 3, "max_settlements": 4, "influence_per_turn": 4, "rank": 4,
                  "council_envoys": 1, "council_actions_per_envoy": 1, "personal_envoys": 2, "actions_per_envoy": 2, "po_scale_neg": 4, "po_scale_pos": 1, "unlocks": "Begin Decline"},
}
for _e in ERAS.values():
    _e["empire_action"] = "Build or Repair"   # every Season of every Era. "A or B" = one of them; the board offers it in the Empire Phase effect stack (15_realm.js holdingEpActions)
if SHORT_GAME:
    for _en, _r in {"Ascension": 5, "Eminence": 13, "Zenith": 25, "Collapse": 33}.items():
        ERAS[_en]["renown"] = _r
if ERA_REWORK:   # Dec 19 2026 (designer, on trial): see ERA_REWORK
    for _en, (_pe, _ae, _inf, _unl) in {
            "Founding":  (0, 0, 0, "No Edicts, Court Phase, Diplomacy Phase or Bandit Camps" if BANDIT_OPTIONS["bandits"] else "No Edicts, Court Phase or Diplomacy Phase"),   # Dec 20 2026 (designer): turn-1 Bandit Camps tried and reverted (PO -10 by turn 4); camps from Spring of year 2
            "Ascension": (1, 1, 1, "Gain an Edict each Empire Phase; the Court Phase and the Diplomacy Phase begin; " + ("Bandit Camps begin to Spawn; " if BANDIT_OPTIONS["bandits"] else "") + "May Declare War"),
            "Eminence":  (1, 2, 2, "Each Edict performs 2 actions; May form Military Alliances"),
            "Zenith":    (2, 2, 3, "Gain a second Edict each Empire Phase; May form Defensive Alliances"),
            "Collapse":  (2, 2, 3, "Begin Decline")}.items():
        ERAS[_en].update(personal_envoys=_pe, actions_per_envoy=_ae, influence_per_turn=_inf, unlocks=_unl, empire_action="Build or Repair",
                         council_actions_per_envoy=1)   # Works Phase: 1 Works action
# Year track (Dec 16 2026, designer): the 10-year game is read in Years. Year N = Seasons 4N-3 .. 4N (one Year per 4 Seasons, from Spring)
YEAR_TRACK = SHORT_GAME_YEARS
SEASONS_PER_YEAR = 4
for _e in ERAS.values():
    _e["year"] = (_e["renown"] - 1) // SEASONS_PER_YEAR + 1
if not DECLINE:
    ERAS["Collapse"]["unlocks"] = ""
# Army cost by Era (Dec 20 2026, designer): base Supply 2500 per Era, the same for every Retinue type. Winter Supply, Muster and
# Spoils of War (from players and Bandits) all pay it. An Army is still up to 25 Retinues; what it stands for grows with the Era.
ARMY_COST_PER_ERA = 2500
for _i, (_en, _f) in enumerate(zip(ERAS, ["Retinue (25 soldiers)", "Company (25 Retinues)", "Battalion (25 Companies)",
                                          "Army (25 Battalions)", "Army (25 Battalions)"])):   # Dec 20 2026 (designer): Force is the umbrella term; the ladder prints as written (_DISPLAY_KEEP)
    ERAS[_en].update(army_cost=ARMY_COST_PER_ERA * min(_i + 1, 4), formation=_f)   # Collapse stays at Zenith's: Decline Supply rises from there
# PHASE_REFORM, Spring's Diplomacy Phase: how many agreements a player may complete (each with a different partner)
for _en, _n in {"Founding": 0, "Ascension": 1, "Eminence": 2, "Zenith": 2, "Collapse": 1}.items():   # Collapse 1: Dec 5 2026 (designer); no Diplomacy Phase in Founding (Dec 24 2026, designer)
    ERAS[_en]["diplomacy_agreements"] = _n
_LAST_TURN = (40 if SHORT_GAME_YEARS else 43) if SHORT_GAME else 50
if END_AFTER_ZENITH:
    _LAST_TURN = ERAS["Collapse"]["renown"] - 1   # turn 32
    del ERAS["Collapse"]
for _e in ERAS.values():
    # Diplomacy has no Standing: its Envoys use the Era's rank (start Authority, and the cap per Diplomacy vote)
    _e["innate_diplomacy_influence"] = _e["max_influence_per_diplomacy_vote"] = _e["rank"]
    _e["envoys"] = (f"{_e['council_envoys']} Council Envoy{'s' if _e['council_envoys'] > 1 else ''}"
                    f" ({_e['council_actions_per_envoy']} action{'s' if _e['council_actions_per_envoy'] > 1 else ''} each)"
                    f" + {_e['personal_envoys']} Personal Envoy{'s' if _e['personal_envoys'] != 1 else ''}"
                    f" ({_e['actions_per_envoy']} action{'s' if _e['actions_per_envoy'] != 1 else ''} each) per turn")

# Public Order track: state name + effect template + base value.
# Scaling by Era: {n} = base x the Era's scale — ERAS[era]["po_scale_neg"] for bands below 0, ["po_scale_pos"] above 0
# (set po_scale_pos > 1 to scale the positive bands too). {s} = plural "s" when n != 1. A band with no {n} never scales.
_UPR_EFFECT = ("spawn a Bandit Camp in your Outlaw Country" if BANDIT_OPTIONS["bandits"]
               else f"pay the Era's Army {SUPPLY_TERM} (unmodified) for one of your Armies or Disband it")
PO_BANDS = {
    # bands every 2 steps (values between bands sit in the band nearer Neutral; bands stack toward Neutral)
   -10: ("Rebellious",    f"Once per Year, at the first {'Bandit Mechanics' if BANDIT_OPTIONS['bandits'] else UPRISING_NAME} step at {PO_MIN}: {_UPR_EFFECT}", None),   # Dec 23 2026 (designer): with Bandits, only the camp (the Army clause is the Insurrection's, Bandits off). Dec 21 2026 (designer): once per Year, camp at once (was next Spring, re-arm + UPRISING_COOLDOWN); + the Army clause; owner picks the Army; can't pay = Disband   # Dec 3 2026 (designer): always one camp, no Era scaling (was 1 x po_scale_neg = 1-4)
    -8: ("Impoverished",  UPKEEP_TERM + " +{n}", 2000),   # Dec 4 2026 (designer): was Recession, Tax Income -{n} (500) per Settlement
    -6: ("Aimless",       "Speed -{n}", 1),   # Dec 3 2026 (designer): base 2 -> 1 (Speed -1 per Era; q25 neutral in sims)
    -4: ("Indecisive",    "Influence -{n}", 1),
    -2: ("Shaken",        "No effect", None),
     0: ("Neutral",       "No effect", None),
     2: ("Confident",     "Influence +{n}", 1),
     4: ("Motivated",     "Speed +{n}", 1),
     6: ("Prosperous",    UPKEEP_TERM + " -{n}", 2000),   # Dec 4 2026 (designer): was Economic Boom, Tax Income +{n} (500) per Settlement
     8: ("Eureka",        "Each Empire Phase: select an active Build Timer within a Settlement under your control, reduce that Timer by 2", None),   # Dec 5 2026 (designer): every Public Order evaluation at 8+
     #6: ("Devout",        "Influence +1", None),
     #7: ("Pious",         "Immune Deficit", None),
     #8: ("Holy",          "Immune to Spread Gospel", None),
     #9: ("Sanctified",    "Immune to Send Missionaries", None),
    10: ("Living Saints", "Begin Pious Timer", None),
}

def po_scale(level, era="Founding"):
    """The Era multiplier for a Public Order band (1 for Neutral and for bands that don't scale)."""
    e = ERAS.get(era) or ERAS["Founding"]
    if level < 0: return int(e.get("po_scale_neg", 1))
    if level > 0: return int(e.get("po_scale_pos", 1))
    return 1

def po_value(level, era="Founding"):
    """Scaled magnitude of a band's {n} (None if the band has no number)."""
    _nm, _t, base = PO_BANDS[level]
    return None if base is None or "{n}" not in _t else base * po_scale(level, era)

def po_effect(level, era="Founding"):
    """A band's effect text in an Era."""
    _nm, t, _b = PO_BANDS[level]
    n = po_value(level, era)
    return t if n is None else t.replace("{n}", str(n)).replace("{s}", "" if n == 1 else "s")

# Flat (Founding) view for every table that reads (name, effect); PUBLIC_ORDER_BY_ERA for the scaled text.
PUBLIC_ORDER = {k: (v[0], po_effect(k)) for k, v in PO_BANDS.items()}
PUBLIC_ORDER_BY_ERA = {e: {k: (v[0], po_effect(k, e)) for k, v in PO_BANDS.items()} for e in ERAS}

assert (min(PUBLIC_ORDER), max(PUBLIC_ORDER)) == (PO_MIN, PO_MAX), \
    f"PUBLIC_ORDER keys {min(PUBLIC_ORDER)}..{max(PUBLIC_ORDER)} != PO_MIN/PO_MAX {PO_MIN}..{PO_MAX}"

# Innate Faith/Doubt sources (per turn, applied at the Public Order step).
PO_MODIFIERS = {
    "faith": {
        "Triumph":       "Per consecutive Battle won against another player, while At War (Battles against Bandits don't count)",   # Dec 24 2026 (designer): was Victory Rush (Faith +1 for the most recent Battle won); the streak is everyone's now, not Established Prowess's
        "Restored Order":  "Destroyed a Bandit Camp last turn",
    },
    "doubt": {
        "Local Unrest":    "Per active Bandit Camp in your Reach",
        "Border Tension":  "Per other player Army in your Uncontested Reach (not an ally)",
        "Invasion":        "Additional per at-War Army in your Uncontested Reach",
        "State of Alarm":  "If at War",
        "Mounting Panic":  "Per Settlement being Besieged",   # Dec 20 2026 (designer): Doubt 2 each (PO_MODIFIER_AMOUNT)
		"War Weariness":    ("Per consecutive Battle or Siege lost to another player, while At War (Battles against Bandits don't count). Also, Renown −1" if WAR_RULES else
		                     "Per consecutive Battle lost to another player, while At War (Battles against Bandits don't count)")
    },
}
if not BANDIT_OPTIONS["bandits"]:
    PO_MODIFIERS["faith"].pop("Restored Order"); PO_MODIFIERS["doubt"].pop("Local Unrest")
    for _sd, _nm in (("doubt", "War Weariness"), ("faith", "Triumph")): PO_MODIFIERS[_sd][_nm] = PO_MODIFIERS[_sd][_nm].replace(" (Battles against Bandits don't count)", "")

# Dec 20 2026 (designer): Faith / Doubt per count where it isn't 1
PO_MODIFIER_AMOUNT = {"Mounting Panic": 2}

# Dec 25 2026 (designer: "I 100% want cunning to be generating the most influence de facto";
# RENOWN_CUNNING_INFLUENCE=1, the default): Established Cunning is Immune Indecisive (the Public Order band that takes Influence), Cunning's
# Standings give Influence +2 / +3 at Established / Sovereign (were +1 / +2; Claude's numbers. None at Rising: every seat in the sims
# ends with Rising Cunning), Sovereign Piety gives Influence +1 (was +2).
CUNNING_INFLUENCE = _os.environ.get("RENOWN_CUNNING_INFLUENCE", "1") == "1"   # LIVE since Dec 25 2026 (designer: "make all these changes live"); RENOWN_CUNNING_INFLUENCE=0 = the values before

# Dec 25 2026 (trial REACH_WARDS): the Holdings' Reach bonuses were set for 2 Reach per Ward
REACH_WARDS_HOLDINGS = {"Monastery": (2, 1), "Castle Hall": (2, 1), "Tenebrous Oubliette": (2, 1), "Black Hold": (3, 2)}
if REACH_WARDS:
    for _n, (_a, _b) in REACH_WARDS_HOLDINGS.items():
        assert NODES[_n]["innate"].count(f"Reach +{_a}") == 1, _n
        NODES[_n]["innate"] = NODES[_n]["innate"].replace(f"Reach +{_a}", f"Reach +{_b}")

if REACH_LOCAL:   # Dec 26 2026 (designer, trial): see the switch
    assert REACH_WARDS, "RENOWN_REACH_LOCAL needs RENOWN_REACH_WARDS"
    REACH_LOCAL_HOLDINGS = {"Castle Hall": ("Reach +1", ""), "Grand Tournament": ("Reach +1", ""), "Monastery": ("Reach +1", "Reach +1"), "Black Hold": ("Reach +2", "Reach +1"),
                            "Citadel": ("Siege Timer +2", "Each Settlement gains Siege Timer +2"), "Office of Works": ("Siege Timer +2", "Each Settlement gains Siege Timer +2")}
    for _n, (_a, _b) in REACH_LOCAL_HOLDINGS.items():
        _c = NODES[_n]["innate"].split("; ")
        assert _c.count(_a) == 1, _n
        NODES[_n]["innate"] = "; ".join(x for x in (_b if y == _a else y for y in _c) if x)
    import re as _re_reach
    for _n, _v in INFRASTRUCTURE.items():   # the Reach leaves Cathedral; Reach and Siege Timer on the others say every Settlement gets it
        _c = [x for x in _v["empire_bonus"].split("; ") if not (_n == "Cathedral" and x == "Reach +1")]
        _v["empire_bonus"] = "; ".join(("Each Settlement gains " + x) if _re_reach.fullmatch(r"(Reach|Siege Timer) \+\d+", x) else x for x in _c)

# Domain board: empire-side standing effects (combat-side lives in STANDING_EFFECTS).
# Dec 2 2026: every Standing writes out its Standing Rank step ("<Domain> Authority +1; <Domain> Max Influence +1"), which
# was only a "Rank N" in the table header. The step is STANDING_RANK's, and the board still counts it from STANDING_RANK; the
# written step counts on its own only where a Standing's effect is gained without the Standing (Studium Generale's free
# Sovereign effect, which now carries it: designer, Dec 2 2026).
_RANK_PREV = {"Rising": "Untested", "Established": "Rising", "Sovereign": "Established"}
def _rank_step(dom, tier):
    n = STANDING_RANK[tier] - STANDING_RANK[_RANK_PREV[tier]]
    return f"{dom} Authority +{n}; {dom} Max Influence +{n}."
DOMAIN_BOARD = {
    "Industry": {
        "Rising":      f"Trade Secrets: {_rank_step('Industry', 'Rising')} Perform Endorsed Build.",
        "Established": f"Grand Architect: {_rank_step('Industry', 'Established')} Max Settlements +1.{' Reach +1.' if REACH_WARDS and not REACH_LOCAL else ''} {'Each Settlement gains ' if REACH_LOCAL else ''}Siege Timer +1. Perform Endorsed Settle.",   # Dec 25 2026 (designer): + Siege Timer +1
        "Sovereign":   f"Titan of Industry: {_rank_step('Industry', 'Sovereign')} {'Each Settlement gains Reach +1 & Siege Timer +1.' if REACH_LOCAL else 'Reach +1. Siege Timer +1.'} Your capital may Expand to a Metropolis. Perform Endorsed Expand.",   # Dec 25 2026 (designer): + Reach +1, Siege Timer +1
    },
    "Prowess": {
        "Rising":      f"Indomitable Warmonger: {_rank_step('Prowess', 'Rising')} Influence +2 while at War. Intrigue Phase: Authority +2 on one of your Prowess Envoys.",   # Dec 25 2026 (designer): the Authority was "Tally Phase: you may Support one of your own Prowess Envoys"; not tied to being at War (Declare War is a Prowess Envoy)
        "Established": f"Magister Militum: {_rank_step('Prowess', 'Established')} Players may not Oppose your Industry Envoys if your Prowess value is higher. Immune State of Alarm. No longer lose Influence while at War.",
        "Sovereign":   f"High Quartermaster: {_rank_step('Prowess', 'Sovereign')} Supply -2000. Max Armies +1.",   # Dec 15 2026 (designer): + Max Armies +1 (Supply -X off Muster is now everyone's rule). Dec 2 2026: replaced "Empire Phase start: one of your Armies Reinforces 5 Retinues"
    },
    "Cunning": {
        "Rising":      f"Clandestine Councilor: {_rank_step('Cunning', 'Rising')} Intrigue Phase: target an Envoy and a player with a lower Cunning value. That player Abstains on that Envoy.",
        "Established": f"Grand Vizier: {_rank_step('Cunning', 'Established')} Influence +{2 if CUNNING_INFLUENCE else 1}. {immune(INDUSTRY_OF_PEACE)}.{' ' + immune(PO_BANDS[-4][0]) + '.' if CUNNING_INFLUENCE else ''} Players may not target you with Cunning actions if your Cunning value is higher.",   # Dec 2 2026: + Immune Industry of Peace
        "Sovereign":   f"Master Conspirator: {_rank_step('Cunning', 'Sovereign')} Max Influence +1 on your Envoys in every other Domain. Influence +{3 if CUNNING_INFLUENCE else 2}. Once per Envoy Phase, if your non-Cunning Envoy passes or is Endorsed, you may replace any of its actions with Cunning actions.",   # Dec 24 2026 (designer): as many actions as the Envoy has (was: instead perform of its actions with Cunning action, one); Max Influence on every Domain (was Cunning)
    },
    "Piety": {
        "Rising":      f"Herald of Faith: {_rank_step('Piety', 'Rising')} Faith +1 each Empire Phase.",
        "Established": f"Righteous Zealot: {_rank_step('Piety', 'Established')} In Spring: each other non-allied player with a lower Piety value gains Doubt +2. A player gains this Doubt from only one Righteous Zealot each Spring.",   # Dec 2 2026 (designer): one Righteous Zealot a player, not one per Zealot. Dec 19 2026 (designer): Each Empire Phase Doubt +1 -> In Spring Doubt +2
        "Sovereign":   f"Supreme Hierophant: {_rank_step('Piety', 'Sovereign')} Influence +{1 if CUNNING_INFLUENCE else 2}. If your Public Order would be set below 0, set it to 0. In addition, may use the Sacred War action.",   # Dec 20 2026 (designer): floor 4 -> 0
    },
    # Influence scaling by standing (Untested/Rising/Established/Sovereign):
    "max_influence_per_vote":  dict(STANDING_RANK),
    "innate_influence_own_envoys": dict(STANDING_RANK),
}
# each Standing writes one step for both Authority and Max Influence (_rank_step); if these two rows ever differ, it needs two
assert DOMAIN_BOARD["max_influence_per_vote"] == DOMAIN_BOARD["innate_influence_own_envoys"], "Standing rank split: _rank_step writes one step for both"
# Rules flag {{IF:TALLY_SUPPORT}}: the Tally Phase "Supports" step is printed only while a Standing grants a Tally Phase self-Support
# (Dec 25 2026: none does; Indomitable Warmonger's became Authority +2. Dec 4 2026: Indomitable Warmonger has it again; the Industry clause moved to Magister Militum, which lost its additional Army)
TALLY_SUPPORT = any("Tally Phase: you may Support one of your own" in _x for _v in DOMAIN_BOARD.values() if isinstance(_v, dict) for _x in _v.values() if isinstance(_x, str))
# Seasons (turn cycle of 4; Rest Phase advances Season +1).
# Spring (Nov 28 2026): written in full here from PHASE_REFORM and BANDIT_OPTIONS (no later rewrite). The Diplomacy Phase
# takes the Works Phase's place; the Envoy Phase runs as usual. spring_spawn on: every player's Spring camp, after the Spring
# Bandit Mechanics grow the camps. Dec 21 2026 (designer): Uprising camps spawn at once (were held to Spring).
# Dec 7 2026 (designer): actions each player performs in the Summer Works, Winter Cunning and Spring Piety Phases
WORKS_PHASE_ACTIONS = 1   # 1 Works action (any Industry action); Dec 24 2026 (designer): was 2
CUNNING_PHASE_ACTIONS = 1
PIETY_PHASE_ACTIONS = 1
# Dec 19 2026 (designer): option A. False = no Spring Piety Phase and no Winter Cunning Phase (Spring is the Diplomacy Phase only,
# Winter has no action phase); Piety and Cunning act only through Edicts. True restores both phases (Dec 7 layout).
PIETY_CUNNING_PHASES = False
_SPRING_NO = ("" if BANDIT_OPTIONS["spring_mechanics"] else "No Bandit Actions. ") + (
    (f"Diplomacy Phase, then Piety Phase ({PIETY_PHASE_ACTIONS} Piety action each)." if PIETY_CUNNING_PHASES else "Diplomacy Phase.") if PHASE_REFORM
    else "No Council Phase or Diplomacy Actions.")
_SPRING_SPAWN = ("Bandit Camps Spawn." if BANDIT_OPTIONS["spring_spawn"]
                 else "")
# Nov 30 2026: each Season's phase 2 (COUNCIL_SEASON, below) leads its effect. Dec 7 2026 (designer): Works in Summer (2 actions),
# Muster in Fall, a Cunning Phase in Winter (1 Cunning action, alongside tax and the year's bill), a Piety Phase in Spring after
# the Diplomacy Phase (1 Piety action); none is voted. The Season text carries everything that Season does, in one place.
_SUMMER_PH, _FALL_PH, _WINTER_PH = ((f"Works Phase ({WORKS_PHASE_ACTIONS} Industry action{'s' if WORKS_PHASE_ACTIONS != 1 else ''} each). ", "Muster Phase (1 Muster action each). ",
                                     (f"Cunning Phase ({CUNNING_PHASE_ACTIONS} Cunning action each). " if PIETY_CUNNING_PHASES else "")) if PHASE_REFORM else ("", "", ""))
SEASONS = {
    "Winter": {"name": "Freezing",    "effect": f"{_WINTER_PH}All Armies gain Speed -5; Siege Timers don't count down. Tax Income collected."},
    "Spring": {"name": "Planning",    "effect": " ".join(x for x in (_SPRING_NO.strip(), _SPRING_SPAWN, "Trade Income collected.") if x)},
    "Summer": {"name": "Campaigning", "effect": f"{_SUMMER_PH}All Armies gain Speed +5"},
    "Fall":   {"name": "Harvesting",     "effect": _FALL_PH.strip() if NEW_ECON else f"{_FALL_PH}Income from Holdings in Hamlets collected again."},   # Dec 6 2026 (designer): collected a second time, not doubled
}

# Trade & income constants (Rules: Trade & Income Rules).
# Trade Agreements need Can Trade on both players (Dirt Roads, Harbor, …); bordering is not required.
TRADE_BORDER = False   # Board Game trial (Dec 25 2026): a Trade Agreement needs a Border or a shared Trade Partner to sign
TRADE_RULES = {
    "income_per_craft": 100,                # Trade Income each Spring = 100 x (your Craft + your Trade Partner's Craft), per active agreement
    "requirements": "A signed Trade Agreement" + (", and each player has a Can Trade effect" if INFRA_ON else ""),
    "requires_border": False,
    "border_rule": "",                      # rules prose, Who Can Trade
    "no_trade_season": "Spring",            # no Trade Income in Spring
    "tax_season": "Winter",                 # tax collected only in Winter
}

TIMERS = {
    "Build Timer":   {"where": ("Infrastructure / " if INFRA_ON else "") + "Settlement Wards / Holdings", "default": None, "tracks": f"Turns until a Holding{', Infrastructure' if INFRA_ON else ''} or Settlement finishes building and becomes active."},
    "Repair Timer":  {"where": "Damaged Holdings" + (" / Infrastructure" if INFRA_ON else ""), "default": None, "tracks": "Turns until a Damaged piece is repaired and its effects return."},   # default = BUILD_TIMERS["Repair"] (set below)
    "Truce Timer":   {"where": "Treaties / diplomacy outcomes", "default": 4,   # Nov 27 2026: 5 -> 4 (one year; diplomacy is yearly)
                      "tracks": "Turns until a Truce ends; until then neither player may Declare War on the other or End a Treaty with them."},
    "Siege Timer":   {"where": "Lay Siege", "default": None, "tracks": "Turns until a Siege resolves; it doesn't count down in Winter."},
    "Muster Timer":  {"where": "Muster action", "default": 1, "tracks": "Turns until a Muster completes; each turn it counts down, the Army gains Retinues up to the combined Muster Limit."},
    "Sack Timer":    {"where": "After Sacking a Settlement", "default": 4,   # Dec 19 2026 (designer): 2 -> 4
                      "tracks": "Turns until the sacked Settlement may be besieged again."},
    "Capture Timer": {"where": "Capturing a Settlement after Siege", "default": 1, "tracks": "Turns until a Captured Settlement comes under your Control."},
    "Convert Timer": {"where": "Convert (Piety action)", "default": 4,   # Dec 4 2026 (designer): fixed, one year (was Settlement Size + Citadel)
                      "tracks": "Turns until a Convert attempt resolves (it counts down in Winter); it succeeds only if the target's Public Order is still " + str(PO_MIN) + " then."},
}

# ── Chartering / map placement constants (prose-only before; tunable balance) ──
CHARTER_MIN_RANGE   = 4   # map generator spacing for start-zone Towns (Settle itself needs Grassland) · Dec 15 2026: a starting Town goes on a Hill (Setup › Deploy)
SETTLE_MIN_RANGE    = 4   # Dec 4 2026 (designer): a new Village at least Range 4 from every Settlement, so a Town (Reach 4) can Settle on its own Province edge (the pre-Oct 24 2026 rule; 5 tried first)
OUTLAW_BUFFER_RANGE = 2   # new settlements must be at least this far from Outlaw Country
OUTLAW_COUNTRY_START = 4  # Outlaw Country territories demarcated at game start (Dec 4 2026, designer: 3 -> 4 with outlaw_grows off)

TERRAIN = {
	"Grassland": {"Effect": "Where Settlements can be founded and their Wards placed (a Hill counts)."},   # Dec 15 2026 (designer): Wards on Grassland only
	"Wetlands": {"Effect": "Speed -1 per Territory moved through"},
	"Tundra": {"Effect": "An Army that moves onto or through it gains Strained"},
	"Mountains": {"Effect": "Impassable"},
	"Water": {"Effect": "Must end move after moving over 1 Water Territory (must end on land)"},
	"Forest": {"Effect": "Speed -1 per Territory moved through"},
	"Hill":  {"Effect": ""},   # written from TACTICAL_TERRAIN["Hill"] below (Nov 29 2026: was "Gains Seize the Initiative.")
}
# TERRAIN "Raw Materials" is collected from each Holding's 'terrain' list (NODES): Holdings that name the terrain earlier in
# their own list come first, then NODES order. The map generator places a terrain's first Holding on every patch of it
# and the rest on large patches only, so list a Holding's main terrain first.
for _n, _v in NODES.items():
    for _t in _v.get("terrain") or []:
        if _t not in TERRAIN:
            raise ValueError(f"NODES[{_n!r}]['terrain'] names {_t!r}; use one of {sorted(TERRAIN)}")
for _t, _tv in TERRAIN.items():
    if _t != "Hill":    # a Hill counts as Grassland
        _tv["Raw Materials"] = sorted((_n for _n, _v in NODES.items() if not _v.get("deprecated") and _t in (_v.get("terrain") or [])),
                                      key=lambda _n: NODES[_n]["terrain"].index(_t))   # stable: ties keep NODES order

MOVEMENT_MODIFIERS = {
	# Roads: their Speed clause, read from INFRASTRUCTURE (Nov 27 2026: Stone Roads read +1 here while the entry said +2)
	**{_r: {"Effect": next(_c for _c in INFRASTRUCTURE[_r]["empire_bonus"].split("; ") if "Speed" in _c)} for _r in ("Dirt Roads", "Stone Roads") if _r in INFRASTRUCTURE},   # Infrastructure off: no Roads
	"Bridge" : {"Effect": "Immune Water Effect."},
	"Tunneler": {"Effect": "Immune Mountain Effect"},
	"Ancient Wilds": {"Effect": ["Ignore all Speed -X from Terrain", "Other armies gain Speed -2 in your Reach."]},
	"Sea Lanes": {"Effect": "Immune Water Effect"}   # Shipyard (Nov 23 2026: keyed "Shipyard" before)
}

# ── TACTICAL TERRAIN (battle-tile modifiers for the skirmish board) ──
# Seize the Initiative precedence (highest first): Ministry of Military
# Strategy > Hill > Forest (defender) > general rule (attacker).
TACTICAL_TERRAIN = {
    "Hill":       {"identify": "Grassland fully ringed by grassland",
                   "effect": "While your Army is on a Hill: Initiative +1 every Skirmish, and you can't play Fall Back. A Hill counts as Grassland: Ranged Weapons gain Strike +1."},   # Dec 10 2026 (designer): no Fall Back on a Hill (offsets the Initiative); applies to a Garrison or Sally Forth from a Hill Settlement
    "Grassland":  {"identify": "Any other grassland",
                   "effect": "Ranged Weapons gain Strike +1."},
    "Forest":     {"identify": "Forest",
                   "effect": "You may only play Scout, Ambush, Flank, Defensive Formation, or Fall Back. The defending player Seizes the Initiative."},   # Dec 31 2026 (designer): Fall Back is allowed in a Forest
    "Wetlands":   {"identify": "Wetlands",
                   "effect": "Gain Unwieldy and Immune Steady; Save -1."},
    "Tundra":     {"identify": "Tundra",
                   "effect": "An Army here counts as Strained for the whole Battle."},
    "Mountains":  {"identify": "Mountains",
                   "effect": "Impassable."},
    "Water":      {"identify": "Water",
                   "effect": "Must end Move after moving 1 Water Territory. Cannot Skirmish or Siege move."},
}
TACTICAL_GLOBAL = ["Any player may Fall Back after the first Skirmish."]
# The Hill's map line uses its battle wording (designer, Nov 29 2026), so the two tables can't disagree
TERRAIN["Hill"]["Effect"] = TACTICAL_TERRAIN["Hill"]["effect"]

# phase order (currently only in RULES_reorganized)
# PHASE_REFORM: the Works Phase performs COUNCIL_DOMAIN actions (no vote, no Envoy), Spring included (COUNCIL_DOMAIN_SPRING);
# in Spring the Diplomacy Phase replaces the Works Phase (COUNCIL_DOMAIN_SPRING), the only time Diplomacy actions happen;
# the Envoy Phase runs as usual (ENVOY_PHASE_SPRING None).
# FORUM_DOMAIN: a Diplomacy step in the Envoy Phase's Forum as well, FORUM_ACTIONS agreement(s); None = a plain Forum.
COUNCIL_DOMAIN = "Industry" if PHASE_REFORM else None
COUNCIL_DOMAIN_SPRING = "Diplomacy" if PHASE_REFORM else None  # Spring's Works Phase: the Diplomacy Phase instead (Nov 24 2026)
# Nov 30 2026: each Season has its own phase 2 (PHASE_REFORM). Spring: the Diplomacy Phase; Summer: the Muster Phase (each player
# performs MUSTER_PHASE_ACTIONS Muster action, a Prowess action, paying its cost); Fall: the Works Phase (the Era's Works actions,
# Industry); Winter: none (Tax and the Winter bill are the Season's work). Muster and Industry stay Envoy actions in every Season.
# Value per Season: (Domain, the one action it is limited to or None, phase name[, actions each]); None = no phase 2 that Season.
# Dec 7 2026 (designer): Works to Summer at a flat WORKS_PHASE_ACTIONS, Muster to Fall, a Winter Cunning Phase; none is voted
# (each action Passes). Dec 6 2026: no Winter Negotiation Phase; deals run to, and renew in, the Spring Diplomacy Phase.
COUNCIL_SEASON = {
    "Spring": ("Diplomacy", None, "Diplomacy Phase"),
    "Summer": ("Industry", None, "Works Phase", WORKS_PHASE_ACTIONS),
    "Fall":   ("Prowess", "Muster", "Muster Phase"),
    "Winter": ("Cunning", None, "Cunning Phase", CUNNING_PHASE_ACTIONS) if PIETY_CUNNING_PHASES else None,
} if PHASE_REFORM else None
# a second phase-2 step after a Season's Diplomacy Phase: {Season: (Domain, actions each, phase name)} (Dec 7 2026, designer)
SEASON_EXTRA = {"Spring": ("Piety", PIETY_PHASE_ACTIONS, "Piety Phase")} if PHASE_REFORM and PIETY_CUNNING_PHASES else None
assert all(e["council_actions_per_envoy"] == WORKS_PHASE_ACTIONS for e in ERAS.values()), "ERAS Works actions != WORKS_PHASE_ACTIONS"
MUSTER_PHASE_ACTIONS = 1
# Nov 30 2026: on each Envoy, the other players vote in order of their value in its Domain, highest first ("highest Standing first") (ties clockwise from
# the Host); off: clockwise from the Host. Effects that make a player vote last still put them last.
VOTE_BY_DOMAIN = True
ENVOY_PHASE_SPRING = None   # Spring's Envoy Phase runs as in any Season (Nov 24 2026; it was the Diplomacy Phase, with no Envoys)
# Dec 23 2026 (designer): the vote is four Court sessions, one per Domain in this order, {Domain: topic}. In each, a Forum on that
# Domain's Envoys (Dec 24 2026: one Forum before the Intrigue Phase instead), each player in turn (highest value first) votes on all of them. Every player takes part in every session.
COURT_SESSIONS = {
    "Prowess":  "Armies, sieges and war",
    "Cunning":  "Secrets, sabotage and unrest",
    "Piety":    "Faith, doubt and conversion",
    "Industry": "Building, repair and settlement",
}   # session names set aside for now: War Council, Privy Council, Synod, Exchequer
# The Edict cards: one per Domain and this one (another Envoy in the same Domain); a player plays one card per Envoy, face down
ENVOY_CARD_DOUBLE = "Redouble"
# Reminder texts for the Edict cards (Dec 23 2026): what an action does in a line; ACTIONS and ENVOY_OUTCOMES hold the rules.
# edict_cards.py checks every action has one and that each number in it is in the rule it shortens.
ACTION_REMINDERS = {
    "Battle": "Move, then Battle an at-war Army; Seize the Initiative",
    "Lay Siege": "Move, then Siege an at-war Settlement",
    "Muster": "Raise a new Army or Reinforce one",
    "Pillage": "Move near an at-war Settlement; Extort its Holding Income every Season",
    "March": "Move an Army up to 2× its Speed",
    "Intercept Caravan": "Extort a player's Trade Income next Spring",
    "Raze": "Damage a top-most Holding, or its Build Timer +2",
    "Destabilize": "Extort a Settlement's Tax Income next Winter",
    "Sabotage": "An Army gains Blocked",
    "Hold Rites": "Faith +2",
    "Spread Truth": "Doubt +1 to non-allies; Faith +1 to allies",
    "Send Missionaries": "Doubt +2 to a player or Alliance, or Faith +2 to allies",
    "Tithe": "Extort 10% of a player's Treasury",
    "Convert": "Convert Timer 4 on the closest Settlement of a player at Public Order -10",
    "Sacred War": "Declare War, then a Prowess action",
    **({"Declare War": "Move, then Declare War"} if WAR_RULES else {}),
    "Repair": "Restore or Demolish a Damaged Holding",
    "Expedite": "If no other Industry action is possible, highest Build Timer -1",
    "Build": "Start a Holding on an empty Ward or its Mastery Chain",
    "Settle": "New Village on Grassland, Range 4+ from every Settlement",
    "Expand": "Increase a Settlement by one tier",
    **({"Improve": "Start a piece of Infrastructure you've unlocked"} if INFRA_ON else {}),
    **({"Foster Rebellion": "A Bandit Camp in a player's Outlaw Country"} if BANDIT_OPTIONS["bandits"] else {}),
}
ENDORSED_REMINDERS = {
    "Prowess": "Perform another Prowess action",
    "Cunning": "As Passed, but Extort 5000",
    "Piety": "Recoup Doubt",
    "Industry": "Build Timer -1",
}
CONDEMNED_REMINDERS = {
    "Prowess": "Doubt +1; your Armies gain Strained (Blocked if Strained); Influence -4 next turn",
    "Cunning": "Doubt +1; pay 2000, no Recoup; Influence -4 next turn",
    "Piety": "Doubt +1; pay Doubt +1, no Recoup; Influence -4 next turn",
    "Industry": "Doubt +1; pay 4000, no Recoup; Influence -4 next turn",
}
FORUM_DOMAIN = None                   # Diplomacy only in Spring: the Envoy Phase keeps a plain Forum
FORUM_ACTIONS = 1
PHASES = ("Empire", "Works" if PHASE_REFORM else "Council", "Envoy", "Battle", "Rest")
STARTING_TURN_PHASE_OPENER = PHASES[2]   # turn 1 opens at the Envoy Phase, skipping Spring's Diplomacy Phase (Dec 1 2026)
# ACTIONS["Move"] says "March (move up to 2x Speed)"
# STANDING_ARMY_SIEGE_MODIFIER removed from play (an Army within Range 0 no longer adds to the Siege Timer)
# economy.py has this as a local constant (EMPIRE_START)
EMPIRE_START_TIERS = ("Town",) if NEW_ECON else ("Town", "Hamlet")
STARTING_TREASURY = 10000
# Setup › Player Setup: Starting Holdings, placed free and built before Turn 1: SETUP_CAPITAL_PICKS eligible Raw Material
# Holdings in the capital, and SETUP_HAMLET_PICKS in the Hamlet — a Holding efficient into a Hamlet (its parent is the Hamlet:
# Animal Husbandry, Apiary, Arable Land, …) while SETUP_HAMLET_STARTER, else SETUP_HAMLET_HOLDINGS (0 = the Hamlet starts empty).
# Nov 26 2026: was 2 in the capital, 0 in the Hamlet — the two filled the Town's 2 Wards, so no non-Natural Root (e.g. Courtyard,
# the Coliseum chain's root) could be placed before Ascension; one moved to the Hamlet keeps the same starting economy.
# Two-player (heads-up) games (Nov 27 2026): no Alliances, and players don't vote Influence on each other's Envoys
TWO_PLAYER_NO_ALLIANCES = True
TWO_PLAYER_NO_VOTES = True
# Two-player games: a player who Vassalizes the other wins alone (the Vassal doesn't share the Suzerain's victory) (Nov 27 2026)
TWO_PLAYER_SUZERAIN_WINS = True
SETUP_CAPITAL_PICKS = 2 if NEW_ECON else 1
SETUP_HAMLET_PICKS = 0 if NEW_ECON else 1
SETUP_PICK_TYPES = ("Raw Materials", "Husbandry") if NEW_ECON else ("Raw Materials",)   # Root types a Starting Holding may be (NEW_ECON: what could start a Hamlet too)
SETUP_PICK_NOT = " or ".join(filter(None, (lambda L: (", ".join(L[:-1]), *L[-1:]))(sorted(n for n, v in NODES.items() if v.get("root") and not v.get("deprecated") and v["type"] not in SETUP_PICK_TYPES))))   # the Roots a Starting Holding may not be: players don't see the groups (Dec 28 2026)
SETUP_HAMLET_STARTER = True
SETUP_HAMLET_HOLDINGS = ("Common Land",)
SETUP_HAMLET_TEXT = " or ".join(SETUP_HAMLET_HOLDINGS)
# Hamlets › optional: besides the Holdings that start a Hamlet, each Hamlet may hold HAMLET_NATURAL_ROOTS other Natural Root
# Holding (e.g. a Raw Material in its region). 0 = off (Nov 26 2026: tried at 1, then the Hamlet's Starting Holding became a
# Holding efficient into a Hamlet instead)
HAMLET_NATURAL_ROOTS = 0
# Hamlets › special rule: a Hamlet may hold more than one of these (an exception to Settlement Scope, one per Settlement)
HAMLET_REPEATABLE = ("Common Land",)
HAMLET_REPEATABLE_TEXT = " or ".join(HAMLET_REPEATABLE)
# Holdings built only in a Hamlet (NODES "hamlet_only"), Nov 28 2026: the rules print HAMLET_ONLY_TEXT; the board's canPlace flags any other Settlement
HAMLET_ONLY = tuple(n for n, v in NODES.items() if v.get("hamlet_only"))
HAMLET_ONLY_TEXT = " and ".join(HAMLET_ONLY)

# ── Setup: Ages (Setup step 2) ────────────────────────────────────────────────
# Names/years mirror worldbuilding/renown_worldlore.py AGES["names"] + TIMELINE["age_starts"]
# (Year 0 = the Great Fracture). "rising": the Domain every player starts Rising in;
# None = each player chooses their own. "years": (first, last) starting Year players may pick.
AGES = {
    "Age of Fracture":       {"rising": "Prowess",  "years": (0, 1352)},
    "Age of Plenty":         {"rising": "Industry", "years": (1352, 1942)},
    "Age of the Tetramorph": {"rising": "Piety",    "years": (1942, 3066)},
    "Age of Doubt":          {"rising": "Cunning",  "years": (3066, 4516)},
    "Age of Renown":         {"rising": None,       "years": (4516, 4589)},
}
AGE_YEAR_SEASON = "Spring"   # the Year advances by 1 each time the Season changes to this Season
# Board: picking an Age before Turn 1 rolls its starting Year, normally distributed over the Age's "years" range —
# mean at this fraction of the range, standard deviation this fraction of its span, clamped to the range
AGE_YEAR_ROLL_MEAN = 0.45
AGE_YEAR_ROLL_SD = 1 / 6
CAPITAL_EDGE_RANGE = 4       # capital Town is deployed within this range of the board edge (or corner)

# Players: (columns, rows), about 100 hexes a player. The one table: the video game, the sims, the printed map and the map tool all read it.
BOARD_SIZES = {1: (15, 14), 2: (15, 14), 3: (18, 17), 4: (20, 20), 5: (23, 22), 6: (25, 24), 7: (27, 26)}   # Dec 24 2026 (designer)
# Dec 31 2026 (designer: "maps should have more corners depending on how many players are playing", with "the edges starting settlement zones for
# players to deploy and the center meant to be sprawled"): an option. Players -> (outline, columns, rows of the box it fills). Starts are pockets
# ringed by the region's materials, 3-4 in from the edge (mapgen/gen.js), so the box is a little larger than the first one (31x25, 37x28): rivals are as far
# apart and the middle starts as open (about 150 hexes a player). RENOWN_MAP_SHAPES=1 = new games start with it; off, a game can still pick it (New game, Setup, map tools).
BOARD_SHAPES = {5: ("pentagon", 37, 30), 6: ("hexagon", 41, 31)}
MAP_SHAPES = _os.environ.get("RENOWN_MAP_SHAPES", "0") == "1"


# ── Rest Phase gains (turn strip / Table End turn) ─────────────────────────────────────────────
RENOWN_MAX = _LAST_TURN              # the Season count stops here (Dec 7 2026, designer: 40 -> 50 so it runs through the Decline; Dec 5 2026: 30 -> 40)
RENOWN_PER_TURN = 1          # the Season count rises 1 each Rest Phase, with the Season (Dec 7 2026: printed as the Season count)
DOMAIN_POINTS_PER_TURN = 1   # Rest Phase step 4 / Key Resources: "Domain Points — earned 1 per turn"
# Most Domain Points one player gains over the game.
# Points also stop once the Season count is at RENOWN_MAX, and while every Domain is at its maximum (Sovereign).
# Every Domain starts at 1 (Untested) and the Age's Domain at Rising, so 21 reaches 2 Sovereign + 1 Established when
# the Age's Domain is one of the three (4 Established or 1 Sovereign + 2 Established with points to spare).
DOMAIN_MAX = 24 if SHORT_GAME else 21   # SHORT_GAME (Dec 15 2026): 24, the last point lands as Zenith begins on turn 25


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 08 · ECONOMY: BUILD TIMERS, COSTS, UPKEEP, SEASONAL INCOME
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════


# Build durations in turns. Infrastructure keyed by its tier name.
BUILD_TIMERS = {
    "Pursuit": 1,               # Dec 19 2026 (designer): a Holding's Build Timer = its cost / BUILD_TIMER_GOLD (was 0/1/2/3)
    "Rising Pursuit": 2,
    "Established Pursuit": 3,
    "Monument Pursuit": 4,
    "Village": SETTLEMENTS["Village"]["build_time"],
    "Town": SETTLEMENTS["Town"]["build_time"],
    "City": SETTLEMENTS["City"]["build_time"],
    "Metropolis": SETTLEMENTS["Metropolis"]["build_time"],
    "Wonder": 10,
    "Repair": 1,
    "Infrastructure": {"Primitive": 1, "Developed": 2, "Sophisticated": 3, "Prodigious":4},
}

# Holding Upkeep: none since Dec 23 2026 (designer), Settlements pay it by tier (SETTLEMENTS "upkeep"); was 500 a Holding and 1000 a
# Monument each Winter, Natural 0. HOLDING_TIER_COST below keeps the Build Timer by Standing.
HOLDING_UPKEEP = {"Holding": 0, "Monument": 0}
PURSUIT_UPKEEP_DEFAULT = HOLDING_UPKEEP["Holding"]
# Holding upkeep & Build Timer by Standing tier of its unlock. Holdings pay none (Dec 23 2026).
HOLDING_TIER_COST = {                     # standing -> (upkeep, build timer); upkeep is HOLDING_UPKEEP (holding_cost), not by Standing
    None:          (HOLDING_UPKEEP["Holding"], BUILD_TIMERS["Pursuit"]),
    "Rising":      (HOLDING_UPKEEP["Holding"], BUILD_TIMERS["Rising Pursuit"]),
    "Established": (HOLDING_UPKEEP["Holding"], BUILD_TIMERS["Established Pursuit"]),
    "Monument":    (HOLDING_UPKEEP["Holding"], BUILD_TIMERS["Monument Pursuit"]),
}
_STANDINGS = ("Rising", "Established", "Sovereign")

# Dec 23 2026 (designer): the scale is Untested, Rising, Established, Monument, so a Monument unlocked by "3 Established" (Studium
# Generale) costs and takes what every other Monument does (was by its unlock's Standing: 3000 and 3 turns).
# Building costs (Nov 27 2026): a Holding costs gold by the Standing its unlock needs (None = Untested); Infrastructure and Wonders
# by their tier; Settling or Expanding costs the new Settlement tier's Tax Income (SETTLEMENTS "tax_income", read where it's charged).
HOLDING_COST_STEP = 1000   # Dec 19 2026 (designer): a Holding costs this, plus this per Standing tier its unlock needs
HOLDING_BUILD_COST = {None: 1000, "Rising": 2000, "Established": 3000, "Monument": 4000}
BUILD_TIMER_GOLD = 1000    # Dec 19 2026 (designer): a Holding's Build Timer = its cost / this (Infrastructure's is by its tier: BUILD_TIMERS)
assert all(c == HOLDING_COST_STEP * (i + 1) for i, c in enumerate(HOLDING_BUILD_COST.values()))
assert all(HOLDING_TIER_COST[k][1] == c // BUILD_TIMER_GOLD for k, c in HOLDING_BUILD_COST.items()), "Holding Build Timer = cost / BUILD_TIMER_GOLD"
INFRA_TIER_COST = {"Primitive": 500, "Developed": 1000, "Sophisticated": 1500, "Prodigious": 2000, "Wondrous": 5000}   # Dec 24 2026 (designer): per Settlement you Control (INFRA_PER_SETTLEMENT), a Wonder in all; was 1000 / 2000 / 3000 / 4000 flat. Build Timers unchanged
# rules prose {{VAL:HOLDING_BUILD_RULE}} (Dec 19 2026, designer: one line in place of the cost table)
HOLDING_BUILD_RULE = (f"Building a Holding costs {HOLDING_COST_STEP}, plus {HOLDING_COST_STEP} per Standing tier its unlock needs; a Monument costs {HOLDING_BUILD_COST['Monument']}. "
                      f"A Holding's Build Timer is its cost \u00f7 {BUILD_TIMER_GOLD}. If effects lower it to 0, the Holding is finished at once.")

def holding_standing(node):
    """Standing tier from an unlock string ('1 Rising', '4 Established', '-'). Two Standings: the highest sets cost and
    Build Timer (Dec 5 2026, designer; was the first listed tier found, i.e. the lower)."""
    n = NODES.get(node, {}) if isinstance(node, str) else (node or {})
    u = str(n.get("unlock", "") or "")
    return next((t for t in reversed(_STANDINGS) if t in u), None)

def holding_step(node):
    """Step on the cost / Build Timer scale: "Monument" for every Monument, else the Standing its unlock needs (None = Untested)."""
    n = NODES.get(node, {}) if isinstance(node, str) else (node or {})
    st = holding_standing(n)
    return "Monument" if n.get("monument") or st == "Sovereign" else st

def holding_cost(node):
    """(upkeep, build timer) for a Holding — name or node dict."""
    n = NODES.get(node, {}) if isinstance(node, str) else (node or {})
    _up, tm = HOLDING_TIER_COST[holding_step(n)]
    up = 0 if n.get("natural") else HOLDING_UPKEEP["Monument" if n.get("monument") else "Holding"]
    return up, tm

def holding_build_time(node):
    return holding_cost(node)[1]

def holding_build_cost(node):
    """Gold to Build a Holding — name or node dict: HOLDING_BUILD_COST by its step."""
    n = NODES.get(node, {}) if isinstance(node, str) else (node or {})
    return HOLDING_BUILD_COST[holding_step(n)]

_HTC = HOLDING_TIER_COST
_HOLDING_COST_TEXT = "none (Settlements pay it)"
HOLDING_COST_TEXT = _HOLDING_COST_TEXT    # rules prose: {{VAL:HOLDING_COST_TEXT}}
HOLDING_BUILD_TEXT = ("by Standing: Untested " + str(_HTC[None][1]) + ", "
    + ", ".join(f"{t} {_HTC[t][1]}" for t in ("Rising", "Established", "Monument")))    # rules prose: {{VAL:HOLDING_BUILD_TEXT}} (Build Timer only)
TIMERS["Repair Timer"]["default"] = BUILD_TIMERS["Repair"]

# ── UPKEEP — THREE SEPARATE TRACKS ────────────────────────────────────────────
# Renown has three distinct upkeep pools, each reduced by different effects.
# Keep them straight: a reducer that names one track does NOT touch the others.
#
# 1) SETTLEMENT upkeep — SETTLEMENTS "upkeep", by tier (Dec 23 2026; Holdings pay none).
#    "Upkeep -X" lowers the total of 1) and 3).
# 2) ARMY upkeep     — sum of each Army's cost (RETINUES[type]["cost"], per Army)
#    minus "Upkeep -X" modifiers. The "Upkeep -X" effects (Levy Hall, Tannery,
#    Armory, Butchery, Fletchery, Smokehouse, ABF, ...) are summed and subtracted
#    once from the total of all Armies (never below 0).
# 3) INFRASTRUCTURE upkeep — the per-settlement upkeep in INFRASTRUCTURE.
#    Trade Guild removes upkeep on Primitive (innate) and Developed (mastery)
#    infrastructure; College of Engineering removes it on Sophisticated.
PURSUIT_UPKEEP_BY_TYPE = {   # fallback for a bare type string (pursuit_upkeep); Holdings cost HOLDING_UPKEEP (holding_cost)
    "Monument": HOLDING_UPKEEP["Monument"],
    "Energy":   0,
    "Other":    PURSUIT_UPKEEP_DEFAULT,
}
_PU = PURSUIT_UPKEEP_BY_TYPE
_PU_TEXT = (f"Monument {_PU['Monument']}, Natural {_PU['Energy']}, all others {_PU['Other']} (each Winter)")

_SETT_UPKEEP_LIST = [f"{k} {v['upkeep']}" for k, v in SETTLEMENTS.items() if v.get("upkeep")]
_SETT_UPKEEP_TEXT = "Each Winter, by tier: " + ", ".join(_SETT_UPKEEP_LIST) + "."
UPKEEP_TRACKS = {
    f"Settlements ({UPKEEP_TERM})": _SETT_UPKEEP_TEXT,
    f"Armies ({SUPPLY_TERM})": f"Each Winter, per Army: the Era's Army {SUPPLY_TERM} (see the Era table), plus every {SUPPLY_TERM} +X, minus every {SUPPLY_TERM} -X that applies to it, never below 0.",
    f"Infrastructure ({UPKEEP_TERM})": f"Listed per Infrastructure, for each Settlement you Control; {UPKEEP_TERM} -X lowers Settlement and Infrastructure {UPKEEP_TERM}. Masonry removes Primitive; Trade Guild removes Developed; College of Engineering removes Sophisticated.",
}


def pursuit_upkeep(node):
    """Per-turn upkeep: a NODES entry (dict) costs by Standing (holding_cost); a bare type string reads
    PURSUIT_UPKEEP_BY_TYPE."""
    if isinstance(node, dict):
        return holding_cost(node)[0]
    if isinstance(node, dict) and node.get("natural"):
        return 0                                   # GLOSSARY["Natural"]: Natural Pursuits do not cost Upkeep
    t = node.get("type") if isinstance(node, dict) else node
    return PURSUIT_UPKEEP_BY_TYPE.get(t, PURSUIT_UPKEEP_DEFAULT)

# 2) ARMY upkeep — formula note (per-retinue costs in RETINUES[*]["cost"]).
ARMY_UPKEEP_NOTE = f"Net Army {SUPPLY_TERM} = the sum of each Army's {SUPPLY_TERM}: the Era's Army {SUPPLY_TERM}, plus every {SUPPLY_TERM} +X, minus every {SUPPLY_TERM} -X, never below 0."

# ── SEASONAL ECONOMY (folded in from renown_data_d10_seasons.py, Nov 23 2026) ──
# Each Season has its own gold; every bill falls in Winter. The board reads this as DATA.seasonEcon: Setup shows a
# "Seasonal economy" box (Host only), ticked by default ("enabled"); unticked, the board plays the per-turn economy (each
# Holding's / Infrastructure's Upkeep and each Army's Supply every turn). The simulator takes  seasons: false  to turn it off.
#   Spring  Trade Income: for each Trade Agreement, the player and their Trade Partner each gain income_per_craft gold for
#           each Craft the two of them have.
#   Summer  Holding Income: all unconditional and scaling gold from Holdings, Infrastructure and Wonders, as written in their text
#           (Nov 23 2026: each Holding's Gold +X was tripled in its innate text for this).
#   Fall    the Fall Season effect as now (Holdings in Hamlets pay their gold once more), and "Gold +X in Fall" effects.
#   Winter  Tax Income; then the WINTER values below: each Settlement's Upkeep by tier, each active Infrastructure's and
#           Wonder's Upkeep (Masonry / Trade Guild / College of Engineering and faction Infrastructure still pay none), less every
#           Upkeep -X once; and each Army still held pays the Era's Army cost (ERAS army_cost), plus its import Supply (Import X Supply +Y),
#           plus Supply +X, minus its Supply -X, never below 0.
# Muster pays the Era's Army cost up front (plus import Supply and every Supply +X, minus every Supply -X, never below 0; Dec 15 2026). Spoils of War, from Bandits or a
# player, are the Era's Army cost (Dec 20 2026). Season-only gold ("Gold +X in Summer" …) stays in its
# own Season. A player's Pillage takes the Settlement's Holding Income in every pillage_seasons_player Season (Dec 5 2026,
# designer: was Summer only); a Bandit Army's Pillage in pillage_season only; Intercept Caravan takes the target's Spring Trade Income.
SEASONAL_ECONOMY = {
    # Nov 27 2026: the seasonal economy is the only economy (no Setup toggle). Its Winter costs are written where they are
    # defined (HOLDING_UPKEEP, INFRASTRUCTURE "upkeep", RETINUES "cost"); the tables below read them for the board's Winter bill.
    "trade_season": "Spring",
    "holding_season": "Summer",
    "bill_season": "Winter",
    "siege_income_seasons": ["Summer"],                                 # a Siege's Extort (None = every count-down of its Siege Timer). Dec 29 2026 (designer's rulebook edit): Summer only, as in the Board Game
    "pillage_season": "Summer",                                          # Bandit Armies' Pillage
    "pillage_seasons_player": ["Spring", "Summer", "Fall", "Winter"],    # players' Pillage (Dec 5 2026, designer)
    # the game starts in this Season, at start_phase of turn 1 (None = the usual opener, STARTING_TURN_PHASE_OPENER:
    # the Envoy Phase, after Spring's Diplomacy Phase)
    "start_season": "Spring",
    "start_phase": None,

    # Winter bill (paid once a year): Settlements by tier (Dec 23 2026; was Holdings and Monuments), Infrastructure and Wonders, each Army's Supply.
    # Muster pays the Retinue's cost up front.
    "holding_upkeep": dict(HOLDING_UPKEEP),
    "settlement_upkeep": {k: v["upkeep"] for k, v in SETTLEMENTS.items() if v.get("upkeep")},
    "infra_upkeep": {n: int(v.get("upkeep") or 0) for n, v in INFRASTRUCTURE.items()},
    # Dec 20 2026 (designer): Winter Supply and Muster are the Era's Army cost for every Retinue type (was each Retinue's cost)
    "army_cost": {e: v["army_cost"] for e, v in ERAS.items()},
}
# anything missing from the Winter tables (a new Infrastructure, Wonder or Retinue added later) is flagged at build time
for _n in INFRASTRUCTURE:
    if _n not in SEASONAL_ECONOMY["infra_upkeep"]:
        print(f"  WARN seasons: no Winter Upkeep for {_n} in SEASONAL_ECONOMY['infra_upkeep'] (counts 0)")
# Season text shown while the seasonal economy is on (the Speed / "Income from Holdings in Hamlets collected again" wording the board reads stays in SEASONS)
SEASONAL_ECONOMY["effects"] = {
    "Winter": SEASONS["Winter"]["effect"] + f" Pay the year's {UPKEEP_TERM} and each Army's {SUPPLY_TERM}.",
    "Spring": SEASONS["Spring"]["effect"],   # written in full at SEASONS (Trade Income collected)
    "Summer": SEASONS["Summer"]["effect"] + ". Holding Income collected.",
    "Fall": SEASONS["Fall"]["effect"].replace("action each).", "action each). Fall Holding Income collected.", 1),   # Dec 24 2026 (designer): the gold of "In Fall: Gold +X"
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 09 · BANDITS — camps, Outlaw Country, behaviour, die tables
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── Bandit camps ───────────────────────────────────────────────────────────────
BANDIT_CAMP_START = 10
BANDIT_CAMP_GOLD = 0       # gold in a Bandit Camp's Treasury when it spawns (Nov 27 2026: 0, as the board always played it; was 2000,
                           # never read). Its Spoils of War come from the bank; its Treasury is only gold it Extorted
BANDIT_ARMY_THRESHOLD = 25
BANDIT_GROWTH_PER_ERA = {"Founding": 1, "Ascension": 2, "Eminence": 3, "Zenith": 4, "Collapse": 5}   # Nov 25 2026: back to 1/2/3/4 with per-Territory Outlaw Country (Nov 24: 0/1/2/3)
# Eminence and Zenith Levies (Dec 3 2026, designer; Nov 24 2026: Zenith Warriors; was Man-at-Arms Flail / Sergeant 2HBastard)
BANDIT_EQUIPMENT_PER_ERA = {
    "Founding": "Levy: Farm Tools + Cloth",
    "Ascension": "Levy: Spears + Gambeson",
    "Eminence": "Levy: Arming Sword + Kite Shield + Leather",
    "Zenith": "Levy: Bastard Sword + Chainmail",
    "Collapse": "Man-at-Arms: Bastard Sword + Chainmail",
}
# Hardcore (a per-game choice the Host makes at Setup › Wild Outlaw Country): Wild Outlaw Country follows
# HARDCORE_WILD_OUTLAW instead of WILD_OUTLAW, Bandits are armed from HARDCORE_BANDIT_EQUIPMENT_PER_ERA, and Bandit
# Armies Move by BANDIT_BEHAVIOR["Hardcore Army Behavior"].
HARDCORE_BANDIT_EQUIPMENT_PER_ERA = {"Founding": "Levy: Pitchfork + Gambeson", "Ascension": "Man-at-Arms: Spears + Targe Shield + Leather",
                                    "Eminence": "Man-at-Arms: Halberd + Chainmail", "Zenith": "Sergeant: Bastard Sword + Tower Shield + Full Plate",
                                    "Collapse": "Sergeant: Bastard Sword + Tower Shield + Full Plate"}   # Collapse (Dec 5 2026): as Zenith in every Bandit table
                                    
HARDCORE_WILD_OUTLAW = {
    "count": "fill",      # "formula" | "fill"
    "max": 1,             # cap on zones in "fill" mode (None = no cap)
    "border_range": 1,       # min Range from any player's Province
    "spacing": 4,            # min Range from any other Outlaw Country zone
    "per_players": 0,        # "formula": floor(players / 2)
    "plus": 0,               # "formula": + 1
    "spring_spawn": True,    # Spring: each Wild zone spawns a Bandit Camp (full zone -> its camps grow instead)
    "spring_growth": True,   # Spring: Wild camps also grow, like every other camp
    "march": True,           # a Wild Bandit Army Marches like every other Bandit Army
}
# With spring_spawn off, the first Bandit Camps arrive as Ascension begins (Dec 20 2026, designer): each player places this many on open
# Territories of their Outlaw Country, and each Wild zone gains this many.
BANDIT_SETUP_CAMPS = 1
BANDIT_ERA_STANDING = {"Founding": "Untested", "Ascension": "Rising", "Eminence": "Established", "Zenith": "Sovereign", "Collapse": "Sovereign"}
BANDITS = {
    "Bandit Domain Value": (f"Every Bandit Camp and Army has the Era's Standing in every Domain: {', '.join(f'{v} in {k}' for k, v in BANDIT_ERA_STANDING.items())}."
                            if BANDIT_OPTIONS["era_standing"] else "For every 5 Retinues in the Bandit Camp or Army, the Bandit Camp has +2 Cunning and +2 Prowess."),
    "Bandit Camp": f"A collection of Bandits in Outlaw Country, starting with {BANDIT_CAMP_START} Retinues and {f'{BANDIT_CAMP_GOLD:,} gold in its Treasury' if BANDIT_CAMP_GOLD else 'an empty Treasury'}; destroying it gains Spoils of War equal to the Era's Army {SUPPLY_TERM}, and Extorts its Treasury.",
    "Bandit Growth": f"Bandit Camps gain ({'/'.join(str(v) for v in BANDIT_GROWTH_PER_ERA.values())}) Retinues a turn, based on the Era of the Realm.",
    "Bandit Army": f"A Bandit Camp stops growing at {BANDIT_ARMY_THRESHOLD} Retinues and never sends out a Bandit Army." if not BANDIT_OPTIONS["bandit_armies"] else f"A Bandit Camp at {BANDIT_ARMY_THRESHOLD} Retinues sends out a Bandit Army of {BANDIT_ARMY_THRESHOLD}; the camp stays, and the Army returns to it after each Battle to re-muster (if the Army is destroyed, the camp stays and re-musters by growth). Performs Move actions toward the Settlement with the highest Holding Income, Battling or Pillaging if possible, in addition to Bandit Cunning Mechanics. Bandit Armies cannot exceed {BANDIT_ARMY_THRESHOLD}",
    "Spawn a Bandit Camp": ("Each Spring, each player places one Bandit Camp on an open Territory of their Outlaw Country; with none open, they place a new Outlaw Country Territory instead."
                            if BANDIT_OPTIONS["spring_spawn"] else f"In Spring of Year {ERAS['Ascension']['year']}, as Ascension begins, each player places {BANDIT_SETUP_CAMPS} Bandit Camp on an open Territory of their Outlaw Country; camps don't spawn in any other Spring."),
}

# Wild Outlaw Country: neutral zones scattered over the unclaimed board as the last Setup step (after Deploy).
# Each zone is OUTLAW_COUNTRY_START connected Territories (no Water / Mountains), at least Range border_range from every
# player's Province (Settlement Reach) and at least Range spacing from every other Outlaw Country zone.
# count "formula" = floor(players / per_players) + plus; "fill" = as many zones as fit those ranges (capped by max, if set).
# After Setup a Wild zone is ordinary Outlaw Country: a zone is a player's Outlaw Country while any of its Territories is within their Province.
# Wild camps otherwise behave exactly like every other Bandit Camp (the three flags are plumbing; True = same as others).
WILD_OUTLAW = {
    "count": "fill",      # "formula" | "fill"
    "max": 0,             # cap on zones in "fill" mode (None = no cap)
    "border_range": 3,       # min Range from any player's Province
    "spacing": 5,            # min Range from any other Outlaw Country zone
    "per_players": 0,        # "formula": floor(players / 2)
    "plus": 0,               # "formula": + 1
    "spring_spawn": True,    # Spring: each Wild zone spawns a Bandit Camp (full zone -> its camps grow instead)
    "spring_growth": True,   # Spring: Wild camps also grow, like every other camp
    "march": True,           # a Wild Bandit Army Marches like every other Bandit Army
}
# the rules' {{IF:WILD_OUTLAW_ZONES}} / {{IF:WILD_ZONES_FILL}} / {{IF:WILD_ZONES_FORMULA}}: Wild zones at all, "as many as fit" or the formula
WILD_OUTLAW_ZONES = not (WILD_OUTLAW["count"] == "fill" and WILD_OUTLAW.get("max") == 0) and not (WILD_OUTLAW["count"] != "fill" and not WILD_OUTLAW.get("per_players") and not WILD_OUTLAW.get("plus"))
WILD_ZONES_FILL = WILD_OUTLAW_ZONES and WILD_OUTLAW["count"] == "fill"
WILD_ZONES_FORMULA = WILD_OUTLAW_ZONES and WILD_OUTLAW["count"] != "fill"
WILD_OUTLAW_CAP_TEXT = f", at most {WILD_OUTLAW['max']}" if WILD_OUTLAW.get("max") else ""
HARDCORE_WILD_CAP_TEXT = f", at most {HARDCORE_WILD_OUTLAW['max']}" if HARDCORE_WILD_OUTLAW.get("max") else ""   # rules: Hardcore Wild zones
def wild_outlaw_count(players):
    return int(players) // WILD_OUTLAW["per_players"] + WILD_OUTLAW["plus"]

# Bandit targeting. "province": a camp targets the players whose Province (Settlement Reach) covers the camp's hex — any of
# those players' Settlements and Armies, nearest first (the Host breaks ties); a camp in nobody's Province takes no action.
# Alternatives kept as plumbing: None = only pieces within Presence (PRESENCE_RANGE) of the camp;
# an integer N = only pieces within Range N of the camp.
BANDIT_CAMP_REACH = "province"
# Note: consecutive-turn Edicts require the timer to advance each turn; if it
# fails to advance for any reason, remove the timer until restarted.

# ── BANDIT BEHAVIOR ──────────────────────────────────────────────────────────
# Extends BANDITS with the Cunning-mechanic + army-behavior tables from Rules.
BANDIT_BEHAVIOR = {
    "Domain Value":  BANDITS["Bandit Domain Value"] if BANDIT_OPTIONS["era_standing"] else "+2 Cunning and +2 Prowess per 5 retinues in the camp (e.g. 25 retinues = 10 Cunning = Sovereign).",
    "At War":        "All players are At War with all bandits. Players Abstain all bandit actions, but innate modifiers can still cause them to Fail.",
    "Cunning Roll":  "",   # set below from BANDIT_CUNNING_TABLE (bandit_cunning_text)
    "Treasury":      "Bandit camps keep Extorted gold in their treasury and pay no costs or upkeep. Winning a Battle against a camp or army destroys it and Extorts its whole treasury (an army's includes its camp's).",
    "Army Behavior": "After bandit mechanics, a Bandit Army performs a Move: Battle (player army in range) > Pillage (the player settlement with the highest Holding Income in range by a direct route, one Presence doesn't make longer: its Holding Income each Summer) > March (along a direct route toward the player settlement with the highest Holding Income, stopping short of Presence rather than going around it). Host breaks ties. After each Battle it doesn't lose, the Army returns to its camp; losing a Battle destroys it and its camp.",
    "Hardcore Army Behavior": "With Hardcore on, a Bandit Army's Move is instead: Pillage (the player settlement with the highest Holding Income, the closest of them, if it's in range); if it isn't: Battle (the closest player army in range) > Lay Siege (the closest player settlement in range) > March (toward that highest-income settlement). Host breaks ties.",
    "Attacking":     "Move to end adjacent to a camp; another player rolls the Bandits' Tactic on the Bandit Tactic table each Skirmish and resolves to-strike/save as a Battle. Bandits never Fall Back but may Rout as normal. Winning the Battle destroys the camp and Extorts its whole treasury.",
}
 

# ── BANDIT DIE TABLES — dice-agnostic. Keys are a face value or a (lo, hi) range.
# Edit the tables; every renderer (MD, host sheet, cards) recomputes from them.
BANDIT_FACES = FACES          # die bandits roll; tracks dice_config.FACES
BANDIT_CUNNING_MIN = 10       # retinues in camp required to roll the Cunning table

# ── Generic table plumbing (works for any value/range: action table) ─────────
def die_table_ranges(table, faces=None):
    """Normalize {int|(lo,hi): action} to a sorted [(lo, hi, action), ...]."""
    out = []
    for key, action in table.items():
        lo, hi = (key, key) if isinstance(key, int) else (key[0], key[1])
        out.append((lo, hi, action))
    return sorted(out)

def die_table_rows(table, faces=None):
    """Human-readable rows: '1-3 – Intercept Caravan', '10 – Foster Rebellion'."""
    rows = []
    for lo, hi, action in die_table_ranges(table, faces):
        span = f"{lo}" if lo == hi else f"{lo}-{hi}"
        rows.append(f"{span} \u2013 {action}")
    return rows

def die_table_text(table, faces=None):
    """Inline form: '1-3 = Intercept Caravan, 4-6 = Raze, ...'."""
    parts = []
    for lo, hi, action in die_table_ranges(table, faces):
        span = f"{lo}" if lo == hi else f"{lo}-{hi}"
        parts.append(f"{span} = {action}")
    return ", ".join(parts)

def die_table_lookup(table, roll, faces=None):
    """Resolve a rolled value to its action; None if the face is uncovered."""
    for lo, hi, action in die_table_ranges(table, faces):
        if lo <= roll <= hi:
            return action
    return None

def die_table_verify(table, faces=None, label="table"):
    """Return (ok, problems). Checks every face 1..faces is covered exactly once."""
    faces = BANDIT_FACES if faces is None else faces
    ranges = die_table_ranges(table, faces)
    problems, seen = [], {}
    for lo, hi, action in ranges:
        if lo > hi:
            problems.append(f"{label}: inverted range {lo}-{hi} ({action})")
        if lo < 1 or hi > faces:
            problems.append(f"{label}: {lo}-{hi} ({action}) outside 1-{faces}")
        for v in range(max(lo, 1), min(hi, faces) + 1):
            if v in seen:
                problems.append(f"{label}: face {v} claimed by both {seen[v]} and {action}")
            seen[v] = action
    missing = [v for v in range(1, faces + 1) if v not in seen]
    if missing:
        problems.append(f"{label}: faces uncovered: {missing}")
    return (not problems, problems)

def die_table_weights(table, faces=None):
    """{action: face count} — for eyeballing frequency when modulating."""
    faces = BANDIT_FACES if faces is None else faces
    w = {}
    for lo, hi, action in die_table_ranges(table, faces):
        w[action] = w.get(action, 0) + (min(hi, faces) - max(lo, 1) + 1)
    return w

# ── CUNNING TABLE — what a camp of BANDIT_CUNNING_MIN+ retinues does each turn ─
# Tune these ranges freely; die_table_verify() enforces full coverage of 1..FACES.
BANDIT_CUNNING_TABLE = {
    (1, 4):  "Raze",
    (5, 6):  "Intercept Caravan",
    (7, 8):  "Sabotage",
    (9, 10): "Destabilize",
}

def bandit_cunning_ranges(faces=None): return die_table_ranges(BANDIT_CUNNING_TABLE, faces)
def bandit_cunning_rows(faces=None):   return die_table_rows(BANDIT_CUNNING_TABLE, faces)
def bandit_cunning_lookup(roll, faces=None): return die_table_lookup(BANDIT_CUNNING_TABLE, roll, faces)

def bandit_cunning_text(faces=None):
    faces = BANDIT_FACES if faces is None else faces
    return (f"If {BANDIT_CUNNING_MIN}+ retinues in camp, roll a d{faces} each turn: "
            f"{die_table_text(BANDIT_CUNNING_TABLE, faces)}.")
BANDIT_BEHAVIOR["Cunning Roll"] = bandit_cunning_text()      # the d10 table is the rule; the prose follows it

# ── TACTIC TABLE — explicit ranges, same plumbing (replaces the even auto-split)
BANDIT_TACTIC_TABLE = {
         1:  "Scout",
         2:  "Ambush",
         3:  "Flank",
    (4, 6):  "Charge",
    (7, 8):  "Fighting Formation",
   (9, 10):  "Defensive Formation",
}
BANDIT_TACTICS = [a for _, _, a in die_table_ranges(BANDIT_TACTIC_TABLE)]

def bandit_tactic_ranges(faces=None): return die_table_ranges(BANDIT_TACTIC_TABLE, faces)
def bandit_tactic_rows(faces=None):   return die_table_rows(BANDIT_TACTIC_TABLE, faces)
def bandit_tactic_lookup(roll, faces=None): return die_table_lookup(BANDIT_TACTIC_TABLE, roll, faces)

# ── Coverage check (call from verify_d10.py / build step) ────────────────────
def verify_bandit_tables(faces=None):
    ok_c, p_c = die_table_verify(BANDIT_CUNNING_TABLE, faces, "BANDIT_CUNNING_TABLE")
    ok_t, p_t = die_table_verify(BANDIT_TACTIC_TABLE,  faces, "BANDIT_TACTIC_TABLE")
    return (ok_c and ok_t, p_c + p_t)

# ── Wire the generated text back into BANDIT_BEHAVIOR ────────────────────────
# Place after BANDIT_BEHAVIOR is defined, or move the dict below this block.
BANDIT_BEHAVIOR["Cunning Roll"] = bandit_cunning_text()
BANDIT_BEHAVIOR["Targeting"] = (
    ("A camp's Cunning action targets the Settlements and Armies of the players whose Reach covers the camp"
     if BANDIT_CAMP_REACH == "province" else
     f"A camp's Cunning action targets only a player's Settlement or Army within Range {PRESENCE_RANGE} (Presence) of the camp"
     if BANDIT_CAMP_REACH is None else
     f"A camp's Cunning action targets only a player's Settlement or Army within Range {BANDIT_CAMP_REACH} of the camp")
    + ", nearest first; none: no action. Wild Outlaw Country camps spawn, grow" + (" (not in Spring)" if not WILD_OUTLAW["spring_growth"] else "")
    + " and " + ("March" if WILD_OUTLAW["march"] else "hold instead of Marching") + " like any other camp.")
BANDIT_BEHAVIOR["Attacking"] = (
    f"Move to end adjacent to a camp; another player rolls bandit tactics on a "
    f"D{BANDIT_FACES} (see the bandit tactic table) and resolves to-strike/save as a "
    f"Battle. Bandits never Fall Back but may Rout as normal. Winning the Battle destroys the camp and Extorts its whole treasury."
)


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 10 · ACTIONS, ACTION COSTS, EDICTS, TREATIES, WAR & WINNING
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── Vassalage ─────────────────────────────────────────────────────────────────
VASSAL_EXCHANGE_CAP = 5000  # retired Dec 1 2026: the Vassal "mutual exchange" became the allies' once-per-turn Negotiate (no cap)
VASSAL_INFLUENCE_TAKE = 3   # first N Influence the vassal generates each turn goes to Suzerain
VASSAL_SPRING_EXTORT = 5000   # the Suzerain Extorts up to this from each Vassal in Spring's Season step (Dec 6 2026, designer: was Winter's; Dec 2: was half its trade)
# Dec 4 2026 (designer, a toggle): True = Controlling a player's capital is enough to Vassalize them at the end of the Rest Phase;
# False = also needs them to Control no other Settlement (the Dec 1 2026 rule; Dec 25 2026, designer: on trial, RENOWN_VASSAL_CAPITAL_ONLY=0)
VASSAL_CAPITAL_ONLY = _os.environ.get("RENOWN_VASSAL_CAPITAL_ONLY", "1") == "1"
# Dec 25 2026 (designer; RENOWN_SIEGE_BOTH=1, the default): the besieger has to beat every defender inside. An Army there must
# Sally Forth before the Siege Timer reaches 0, then the Garrison Battles when it does; a lost Sally Forth ends the Siege at once only if
# nobody else is left inside (the Dec 20 rule). False = one Battle at 0, against the Army or, without one, the Garrison
SIEGE_BOTH = _os.environ.get("RENOWN_SIEGE_BOTH", "1") == "1"   # LIVE since Dec 25 2026 (designer); RENOWN_SIEGE_BOTH=0 = one Battle at 0
# Dec 31 2026 (designer): any number of the besieger's own and allied Armies may join a Siege with a Lay Siege action. They don't change its Siege
# Timer; the Siege stays the besieger's. One Army fights at a time: once it is beaten, at 0 or before, the next takes the Siege over.
# RENOWN_SIEGE_JOIN=0 = one Army per Siege (the rule before)
SIEGE_JOIN = _os.environ.get("RENOWN_SIEGE_JOIN", "1") == "1"
# Dec 25 2026 (designer: "turn off muster & prowess actions inside the settlement again as another thing to consider"; off by default:
# RENOWN_SIEGE_NO_MUSTER=1): no Raise, Reinforce or Muster Timer inside a Settlement under Siege, except with Citadel's Unlock
SIEGE_NO_MUSTER = _os.environ.get("RENOWN_SIEGE_NO_MUSTER", "0") == "1"
VASSAL_ARMIES_COUNT = False   # with it False: an Army also keeps them free (part of the Dec 1 rule)

# ── Influence ──────────────────────────────────────────────────────────────────
# Influence each Empire Phase: a summary of where Influence +X / -X is written (Dec 2 2026, designer: the rows moved onto their
# components; the board reads these keys). Cut the same day: "Trade Partners" (+1 per Trade Partner), "Monuments & Wonders" (+1 per
# active Monument or Wonder), "Alliances" (+1 per Alliance Member) and "Fully Mustered Army" (+1 per Army of 25 Retinues): Influence
# now comes from the Era, Holdings and Standings.
INFLUENCE_GAIN = {
    "Era": {"change": "/".join(f"+{e['influence_per_turn']}" for e in sorted(ERAS.values(), key=lambda e: e["renown"])),
            "notes": "Based on the Current Era"},
    # "Infrastructure tier completed" removed from play (was +1 per Infrastructure tier fully completed)
    "Condemned Envoy last turn": {"change": f"{CONDEMNED_INFLUENCE}", "notes": "Per Envoy Condemned last turn (Envoy Resolution Table)."},
    "At War": {"change": f"{AT_WAR_INFLUENCE}", "notes": "While At War with any player (Declare War)."},
    "Other sources": {"change": "+X", "notes": "From other effects like Holdings and Standings."},
}
# ── ENVOY OUTCOMES ───────────────────────────────────────────────────────
# Resolution bands for a Sent Envoy, by Net Influence (starting Influence by
# Standing + all Support/Oppose/Influence X):
#   Condemned : Net <= Condemned   (resolve the domain's Condemn effect)
#   Failed    : Net <= Failed      (gain Doubt 1)
#   Passed    : Net >= Passed
#   Endorsed  : Net >= Endorsed    (Passed + the domain's endorsed bonus)
ENVOY_OUTCOME_THRESHOLDS = {
    "Condemned": -4,
    "Failed":     0,
    "Passed":     1,
    "Endorsed":   4,
}
# Outcome glossary entries read the bands above
_ET = ENVOY_OUTCOME_THRESHOLDS
# Per-domain effect at each outcome band. Prowess Condemn is a combat penalty
# (Strained; an Army already Strained gains Blocked) rather than Doubt+Cost,
# since Prowess actions carry no gold/doubt cost.
# Cunning actions Extort from their target once, after the action (and its target) is chosen: CUNNING_EXTORT when
# Passed, CUNNING_EXTORT_ENDORSED in place of it when Endorsed. The Extort lives only in ENVOY_OUTCOMES; the actions
# themselves don't repeat it (Nov 18 2026: 4000 / 6000, was 2000 / 2000 and printed twice).
CUNNING_EXTORT          = 2000
CUNNING_EXTORT_ENDORSED = 5000
SACK_CAPITAL_FLOOR      = "Town"   # Dec 29 2026 (designer): a Sack never brings a capital below this tier (was Village)
CUNNING_DOUBT           = 2      # Dec 20 2026 (designer): tried 1 in batch C, back to 2. Passed or Endorsed, a Cunning action's target also gains this Doubt
# Every Condemned outcome carries Influence CONDEMNED_INFLUENCE at the next Empire Phase (defined with AT_WAR_INFLUENCE)
_COND_INFL              = f"; Influence {CONDEMNED_INFLUENCE} next Empire Phase"
INDUSTRY_CONDEMN_PAY    = 4000   # Dec 2 2026, designer: flat 4000 (was pay 2000)
ENVOY_OUTCOMES = { # condemned: "Doubt +1; <what it costs>; ..." (10_table.js resolveEnvoy reads the parts)
    "Prowess":   {"condemned": "Doubt +1; each of your Armies gains Strained; an Army that already has Strained gains Blocked" + _COND_INFL + ".",
                  "failed": "Doubt +1", "passed": "Perform the action", "endorsed": "Perform a Prowess action"},
    "Cunning":   {"condemned": "Doubt +1; pay 2000; you cannot Recoup" + _COND_INFL,
                  "failed": "Doubt +1", "passed": f"Perform the action; then its target gains Doubt +{CUNNING_DOUBT} and you Extort {CUNNING_EXTORT} from it",
                  "endorsed": f"Extort {CUNNING_EXTORT_ENDORSED} from its target instead of {CUNNING_EXTORT}"},
    "Piety":     {"condemned": "Doubt +1; pay Doubt +1; you cannot Recoup" + _COND_INFL,
                  "failed": "Doubt +1", "passed": "Perform the action", "endorsed": "Recoup Doubt"},
    "Industry":  {"condemned": f"Doubt +1; pay {INDUSTRY_CONDEMN_PAY}; you cannot Recoup" + _COND_INFL,
                  "failed": "Doubt +1", "passed": "Perform the action", "endorsed": "Build Timer -1"},   # Dec 23 2026 (designer): the action's own Build Timer -1, no Wonders to rush (was -2, Dec 19) (Repair keeps its own text); Dec 2 2026: Perform a Repair action, was Recoup 2000
    "Diplomacy": {"condemned": "Doubt +1; you cannot perform or be the target of a diplomacy action this turn or next, unless you are a target of an end treaty action" + _COND_INFL + ".",
                  "failed": "Doubt +1", "passed": "Perform the action", "endorsed": "Faith +1"},
}


# ── ACTIONS ─────────────────────────────────────────────────────────────────
# Every Envoy action, by domain. Fields:
#   domain   : Prowess | Cunning | Piety | Industry | Diplomacy
#   cost     : gold/doubt/None cost to perform (string, as written)
#   requires : standing or other gate to send ("" = none)
#   effect   : the "if passes" description (concise)
#   endorsed : the endorsed bonus
#   notes    : list of rules notes (sub-clauses)
# Nov 27 2026 Prowess rework: every Prowess action moves one of your Armies, then does its effect (Raise excepted); the old Move
# (March / Battle / Lay Siege modes) became three actions, Pillage and Muster include the move, Declare War moved to Diplomacy
# (the Diplomacy Phase, no Prowess requirement) and Demand Tribute is retired. Deprecated actions stay written and leave play below.
_PROWESS_NOTES = []   # Dec 24 2026 (designer): the Presence note is out: since Dec 19 Presence only allows an Intercept. Dec 5 2026 (designer): the one-Prowess-target-per-turn and Battle/Siege-Timer-untargetable notes removed
# a line of prose under a Domain's actions in the rulebook, the wiki and the video game's Reference (Dec 29 2026, designer's rulebook edit): the
# same Doubt and Extort ENVOY_OUTCOMES gives, said where the actions are listed
ACTION_COMMON_NOTE = {
    "Cunning": (f"Whenever you perform a Cunning action, its target gains Doubt +{CUNNING_DOUBT} and you Extort {CUNNING_EXTORT} from it. "
                f"If it's Endorsed, you Extort an additional {CUNNING_EXTORT_ENDORSED - CUNNING_EXTORT}."),
}
ACTIONS = {
    'Battle': {
        'domain': 'Prowess',
        'cost': 'None',
        'requires': '',
        'effect': "Move one of your Armies up to its Speed in Territories, ending Adjacent to an at-war Army, or an Army you Intercept, not in a Settlement, then begin a Battle.",
        'endorsed': 'Perform a Prowess action.',
        'notes': list(_PROWESS_NOTES),
    },
    'Lay Siege': {
        'domain': 'Prowess',
        'cost': 'None',
        'requires': 'Rising Prowess',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': "Move one of your Armies up to its Speed in Territories, ending Adjacent to an at-war Settlement or one of its Wards, then begin a Siege" + (", or join one that you or an ally has there" if SIEGE_JOIN else "") + " (see Siege Warfare). If its Siege Timer counts down in Summer, Extort that Settlement's Holding Income (as Pillage).",
        'endorsed': 'Perform a Prowess action.',
        'notes': list(_PROWESS_NOTES),
    },
    'Muster': {
        'domain': 'Prowess',
        'cost': 'None',
        'requires': '',
        'effect': (f"Choose one: Raise — if you have fewer Armies than your Era allows, choose its Retinue type, pay its Muster cost "
                   f"(the Era's Army cost, plus every {SUPPLY_TERM} +X, minus every {SUPPLY_TERM} -X, never below 0) and place a new Army within a Settlement under your Control; or "
                   f"Reinforce — move one of your Armies up to its Speed in Territories; it must end in your Reach and outside every "
                   f"non-allied Presence, or within a Settlement you Control. Choose how many Retinues to recruit (an Army "
                   f"can't exceed {ARMY_MAX_RETINUES}) and set a Muster Timer equal to that number ÷ your combined muster "
                   f"limit, rounded up. Each turn the Muster Timer counts down, the Army gains Retinues up to your "
                   f"combined Muster Limit; each Army pays its {SUPPLY_TERM} each Winter. Reinforcing costs nothing. Reinforcing an Army that already has an active "
                   f"Muster Timer instead hurries it: reduce that Muster Timer by 1, and the Army gains Retinues up to your "
                   f"combined Muster Limit at once. A Mustered Army (Raised or Reinforced) is restored to full Endurance."),   # Dec 10 2026 (designer): full Endurance. Dec 20 2026: Era's Army cost; Retinue change sentence removed (free, any time but a Battle: Armies rules)
        'endorsed': 'Perform a Prowess action.',
        'notes': list(_PROWESS_NOTES) + ["Combined muster limit: the total muster limit of your Settlements whose Reach includes the Army's Territory.",
                  "While a Settlement is besieged, its muster limit is 0; an active Muster Timer doesn't count down and may be canceled at any time."]
                 + (["You can't Muster in a Settlement under Siege, and an Army inside one doesn't count down its Muster Timer."] if SIEGE_NO_MUSTER else []),
    },
    'Pillage': {
        'domain': 'Prowess',
        'cost': 'None',
        'requires': 'Established Prowess',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': "Move one of your Armies up to its Speed in Territories, ending in the Reach of an at-war player's Settlement without an active Siege Timer. In the Season step of every Season, it Extorts that Settlement's Holding Income (the gold its Holdings give in Summer). While it Pillages, the Army gains Strained. A Settlement can be Pillaged only once per Season: if more than one player's Army is Pillaging it, the player with the highest Prowess value Pillages it (if tied, whoever began Pillaging first). The Pillage ends when the war ends, the Settlement is besieged, or the Army leaves Reach, Battles, Lays Siege or Marches.",   # Dec 19 2026 (designer): no free Supply; one Pillage per Season by Prowess; a Battle ends it
        'endorsed': 'Perform a Prowess action.',
        'notes': list(_PROWESS_NOTES),
    },
    'March': {
        'domain': 'Prowess',
        'cost': 'None',
        'requires': 'Rising Prowess',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': f"Move one of your Armies up to {MARCH_MULTIPLIER}× its Speed in Territories.",
        'endorsed': 'Perform a Prowess action.',
        'notes': list(_PROWESS_NOTES),
    },
    'Move': {   # deprecated Nov 27 2026: split into Battle / Lay Siege / March
        'deprecated': True,
        'domain': 'Prowess',
        'cost': 'None',
        'requires': '',
        'effect': f'Move an Army up to its Speed in Territories. Then choose one: March — move up to {MARCH_MULTIPLIER}× Speed, lose 1 Endurance, take no other action; Battle — end adjacent to an at-war Army not in a Settlement, then begin a Battle; Lay Siege — end adjacent to an at-war Settlement, then begin a Siege.',
        'endorsed': 'Perform a Prowess action.',
    },
    'Demand Tribute': {   # deprecated Nov 27 2026: an ultimatum is a Negotiate, and Declare War is in the Diplomacy Phase
        'deprecated': True,
        'domain': 'Prowess',
        'cost': 'None',
        'requires': '',
        'effect': "Choose a non-allied player you aren't At War with, then negotiate terms. If the target agrees, sign an Alliance. If the target refuses, or later fails to meet the terms, immediately Declare War on them.",
        'endorsed': 'Perform a Prowess action.',
        'notes': ['Terms may include gold, Settlements, Territory, Treaties, or promises. A promise is unenforceable, but breaking one counts as failing the terms.'],
    },
    'Intercept Caravan': {
        'domain': 'Cunning',
        'cost': '2000 gold',
        'requires': 'Rising Cunning',   # Dec 19 2026 (designer): every Cunning action needs Rising Cunning at least
        'effect': f'Choose a player. Next Spring, Extort their Trade Income.',
        'notes': ["This affects only a single turn's Trade Income; normal income resumes afterward."],
    },
    **({'Foster Rebellion': {
        'domain': 'Cunning',
        'cost': '2000 gold',
        'requires': 'Established Cunning',   # Dec 6 2026 (designer): Standing tiers for actions
        # Dec 4 2026 (designer): the camp is placed at once (was: at the next Bandit Mechanics step)
        'effect': (f'Choose a player, then a Territory at least Range {OUTLAW_BUFFER_RANGE} from every Settlement: it becomes Outlaw Country and a Bandit Camp of {BANDIT_CAMP_START} Retinues is placed on it.'
                   if BANDIT_OPTIONS.get("outlaw_grows") else
                   f'Choose a player: place a Bandit Camp of {BANDIT_CAMP_START} Retinues on an open Territory of their Outlaw Country. With none open, no camp is placed.'),
        'notes': [],
    }} if BANDIT_OPTIONS["bandits"] else {}),
    'Raze': {
        'domain': 'Cunning',
        'cost': '2000 gold',
        'requires': 'Rising Cunning',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': f"Choose another player's Settlement, then {'an active Infrastructure in it or ' if INFRA_ON else ''}the top-most Holding of one of its Wards: if it's active, it becomes Damaged until Repaired; if it's under a Build Timer, that Build Timer +2.",   # Dec 19 2026 (designer): reworded, same targets
        'notes': (["A Wonder has Immune Raze and can't be targeted."] if INFRA_ON else []),
    },
    'Destabilize': {
        'domain': 'Cunning',
        'cost': '2000 gold',
        'requires': 'Established Cunning',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': f"Choose another player's Settlement. Next Winter, in the Season step, Extort its Tax Income. Each Settlement's Tax Income is collected only once per Winter.",   # Dec 17 2026 (designer): was "Each settlement can only be Destabilized once per Winter"
        'notes': ["If more than one player Destabilizes the same Settlement, the player with the highest Cunning collects it in Winter; if tied, the player who Destabilized it first."],   # Dec 17 2026 (designer): was "highest Cunning chooses first; ties split the Extort"
    },
    'Sabotage': {
        'domain': 'Cunning',
        'cost': '2000 gold',
        'requires': 'Rising Cunning',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': f'Choose an Army; that Army gains Blocked.',
        'notes': [],
    },
    
    'Hold Rites': {   # Dec 6 2026 (designer): the default Piety action (prayer); Papal Palace waives its cost
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': '',
        'effect': 'Faith +2.',
        'endorsed': 'Recoup Doubt.',
    },
    'Spread Truth': {
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': 'Established Piety',   # Dec 6 2026 (designer): Rising -> Established (its Doubt grows with table size)
        'effect': 'Each non-allied player gains Doubt +1. Each allied player gains Faith +1.',
        'endorsed': 'Recoup Doubt.',
    },
    'Send Missionaries': {
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': 'Rising Piety',   # Dec 6 2026 (designer): Hold Rites is the Untested Piety action
        'effect': 'Choose a target player or Alliance. If the target is outside your Alliance, each player in it gains Doubt +2. If the target is inside your Alliance, each other allied player gains Faith +2.',
        'endorsed': 'Recoup Doubt.',
    },
    'Tithe': {
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': 'Established Piety',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': 'Choose a player. Extort 10% of their Treasury (round down to the nearest 100, minimum 0).',
        'endorsed': 'Recoup Doubt.',
    },
    'Convert': {
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': 'Sovereign Piety',
        'effect': f"Choose another player's Settlement closest to your Reach that isn't their capital, isn't besieged and has no Convert Timer on it; their Public Order must be {PO_MIN} or lower. Set a Convert Timer {TIMERS['Convert Timer']['default']}. When it reaches 0, if their Public Order is still {PO_MIN} or lower, the Settlement joins your empire (see Capture) and you both gain Doubt +{CONVERT_DOUBT}; otherwise the Convert fails.",
        'endorsed': 'Recoup Doubt.',
        'notes': [],   # Dec 4 2026 (designer): checked when the Convert Timer resolves (was: fails early if Public Order rises to 1 or higher)
    },
    'Sacred War': {
        'domain': 'Piety',
        'cost': 'Doubt +1',
        'requires': 'Sovereign Piety',
        'effect': 'Declare War on a non-ally you have no truce with, then immediately perform a Prowess action with one of your Armies.',
        'endorsed': 'Recoup Doubt.',
        'notes': [
            'While a Sacred War is active, neither player may Declare War on, Sign or End a Treaty with, or Negotiate with the other. All previous treaties are immediately Ended.',
            'You may have only one active Sacred War at a time. It ends only when one of the two players is Vassalized or otherwise removed from the game.',
            'While a Sacred War is active, the other player gains Doubt +2 in each Empire Phase.',   # Dec 19 2026 (designer): opens Convert as well as Siege
            'It brings no Alliance into the war, on either side. Any other player may still Declare War themselves.',
            # Dec 17 2026 (designer): no transfer to the Suzerain; the Sacred War ends when either player is Vassalized
        ],
    },
    **({'Improve': {
        'domain': 'Industry',
        'cost': "By its tier, for each Settlement you Control; a Wonder once (see Infrastructure)",
        'requires': 'Rising Industry',   # Dec 6 2026 (designer): Standing tiers for actions
        'effect': 'Choose an unlocked, available Infrastructure and set its Build Timer. When it completes, the Infrastructure becomes active in every Settlement you Control.',
        'endorsed': 'Build Timer -1.',   # Dec 23 2026 (designer): this action's Build Timer -1 (was -2, Dec 19); Dec 2 2026: was Recoup 2000
        'notes': ['You must have at least one Infrastructure from the prior tier before building the next tier.', 'A Wonder is built in your capital; you build one Wonder at a time.'],
    }} if INFRA_ON else {}),
    'Repair': {
        'domain': 'Industry',
        'cost': 'None',
        'requires': '',
        'effect': f'Choose a Damaged Holding{_OR_INFRA} in a Settlement you control and set Repair Timer {TIMERS["Repair Timer"]["default"]}. When it reaches 0, choose one: Restore — reactivate it with all effects; Demolish — remove the Holding from its Ward.',
        'endorsed': 'Perform a Repair action.',   # Dec 2 2026: was Recoup 0
    },
    'Expedite': {
        'domain': 'Industry',
        'cost': 'None',
        'requires': '',
        'effect': 'Only when you have no other Industry action to perform (no gold, nothing available to Build, ' + ('Improve, ' if INFRA_ON else '') + 'Repair, Expand or Settle): reduce your highest active Build Timer by 1.',
        'endorsed': 'Build Timer -1.',   # Dec 23 2026 (designer): the same Build Timer, 1 more (the action itself was 2, now 1); was Perform a Repair action (Dec 2), which Expedite rules out
        'notes': [],
    },
    'Build': {
        'domain': 'Industry',
        'cost': "By the Holding's Standing (see Holdings & Mastery Chains)",
        'requires': '',
        'effect': f'Choose an inactive Settlement Ward you control, then choose a Holding with one complete line of its {CHAIN_TERM} under your control (and meet its other requirements) and set its Build Timer. Only a Root takes an empty Ward; any other Holding must go on a free {CHAIN_TERM} parent in that Settlement. When the Timer resolves, its effect becomes active at once.',
        'endorsed': 'Build Timer -1.',   # Dec 23 2026 (designer): this action's Build Timer -1 (was -2, Dec 19); Dec 2 2026: was Recoup 2000
        'notes': ["Build Timer by Standing: Untested " + str(_HTC[None][1]) + ", "
                  + ", ".join(f"{t} {_HTC[t][1]}" for t in ("Rising", "Established", "Monument")) + "."],
    },
    'Settle': {
        'domain': 'Industry',
        'cost': f"The new Village's unmodified {UPKEEP_TERM} (see Settlements)",
        'requires': '',   # Rising Industry requirement removed Nov 24 2026
        'effect': f'Found a new Village on Grassland {SETTLE_WHERE}, Range {SETTLE_MIN_RANGE}+ from every Settlement' + (f' and Range {OUTLAW_BUFFER_RANGE}+ from Outlaw Country' if BANDIT_OPTIONS['bandits'] else '') + ', and set a Build Timer 2.',
        'endorsed': 'Build Timer -1.',   # Dec 23 2026 (designer): this action's Build Timer -1 (was -2, Dec 19); Dec 2 2026: was Recoup 2000
        'notes': [],
    },
    'Expand': {
        'domain': 'Industry',
        'cost': f"The new tier's unmodified {UPKEEP_TERM} (see Settlements)",
        'requires': '',   # Rising Industry requirement removed Nov 24 2026
        'effect': "Increase a Settlement by one tier (Village to Town, Town to City, City to Metropolis), raising its Wards, Tax Income, Muster Limit and Reach.",
        'endorsed': 'Build Timer -1.',   # Dec 23 2026 (designer): this action's Build Timer -1 (was -2, Dec 19); Dec 2 2026: was Recoup 2000
        'notes': [*([] if ERA_REWORK else ["Not before Ascension."]),   # Dec 5 2026 (designer); ERAS Ascension "unlocks" carries it for the board. ERA_REWORK: no Expand lock
                  "Set the new tier's Build Timer (" + ", ".join(f"{t} {SETTLEMENTS[t]['build_time']}" for t in ("Town", "City", "Metropolis"))
                  + "). Only your capital may Expand to a Metropolis, and only while you have Titan of Industry."   # Dec 5 2026: can't start without it
                  + (" If it would resolve into a Metropolis while you don't have Titan of Industry, it stays at 1 until you do." if ERA_REWORK else   # no City cap
                     " If it would resolve while the Era's City limit (or, for a Metropolis, Titan of Industry) doesn't allow the new tier, it stays at 1 until it does.")],
    },
    'Sign Treaty': {
        'domain': 'Diplomacy',
        'cost': 'None',
        'requires': '',
        'effect': f'Ask players to agree, then choose one and both sign it: Peace Treaty — end the war and every Siege between you, set Truce Timer {TIMERS["Truce Timer"]["default"]}; Trade Agreement — begin trading (its first Trade Income comes next Spring); Alliance — join, form, or invite to a Defensive or Military Alliance (see Alliance Rules).',
        'notes': ['To form or join an Alliance, you must already have a Trade Agreement with every other member. That Agreement is the member\'s yes.', "A player can't be in more than one Alliance."],
    },
    'Negotiate': {
        'domain': 'Diplomacy',
        'cost': 'None',
        'requires': '',
        'effect': 'Propose a deal to a player; they accept or decline. A deal may include gold (now, and/or per turn until next Spring), Settlements (not a capital), Armies, signing or ending Treaties, and promises (non-binding). See Deals.',
        'notes': ['If a promise goes unfulfilled, the affected player may Declare War on the promiser at once, in any phase: it ignores Truce Timers and uses none of their agreements.', 'Also used to resolve Siege surrenders.'],
    },
    'End Treaty': {
        'domain': 'Diplomacy',
        'cost': 'None',
        'requires': '',
        'effect': "Choose a target with whom you have an active Treaty and no active Truce Timer; remove that Treaty. The target doesn't need to agree. Ending an Alliance means leaving it (see Alliance Rules).",
    },    'Declare War': {
        'domain': 'Prowess' if WAR_RULES else 'Diplomacy',
        'cost': 'None',
        'requires': 'Rising Prowess' if WAR_RULES else '',
        'effect': ('Move one of your Armies up to its Speed in Territories, then choose' if WAR_RULES else 'Choose') + ' a non-allied player you have no active truce with. You and that player are now At War, and any Trade Agreements between you end. If the target is in a Defensive Alliance, every member is now At War with you. While At War, each of you has Influence ' + str(AT_WAR_INFLUENCE) + '.',
        **({'endorsed': 'Perform a Prowess action.'} if WAR_RULES else {}),
        'notes': ["Any player may also Declare War in Spring's Diplomacy Phase, without the Move or the Prowess Standing: it doesn't need the target to agree and uses one of your agreements." if WAR_RULES else
                  "Doesn't need the target to agree; it uses one of your agreements.",
                  "If you are in a Military Alliance, every other member is at once At War with the target too, even through a Truce Timer."],
    },
}
# Deprecated actions ('deprecated': True) stay written above but leave play (as DEPRECATED_NODES / DEPRECATED_FACTIONS)
DEPRECATED_ACTIONS = {_a: ACTIONS.pop(_a) for _a in [_k for _k, _v in ACTIONS.items() if _v.get("deprecated")]}

# ── TREATIES ────────────────────────────────────────────────────────────────
# The standing agreements players can hold. signed_via is the action; ended_via
# notes how it ends; era is when it unlocks (alliances scale with Era).
TREATIES = {
    "Peace Treaty":      {"signed_via": "Sign Treaty", "effect": f"Ends war between the two players and every Siege between them (see Breaking off a Siege); sets Truce Timer {TIMERS['Truce Timer']['default']}.", "era": "Any"},   # Dec 5 2026 (designer): Peace ends Sieges
    "Trade Agreement":   {"signed_via": "Sign Treaty", "effect": "Begin trading (Trade Income flows each Spring, the first next Spring)." + (" Requires a Can Trade effect for each player." if INFRA_ON else ""), "era": "Any"},
    "Non-Aggression Pact": {"deprecated": True, "signed_via": "Sign Treaty", "effect": f"Neither player may Declare War on the other. Ending it via End Treaty gives both a Truce Timer {TIMERS['Truce Timer']['default']}.", "era": "Any"},
    "Military Alliance":  {"signed_via": "Sign Treaty", "effect": "Mutual offensive pact: when a member Declares War, every member is at once At War with the target, even through a Truce Timer.", "era": "Eminence"},   # Dec 5 2026 (designer): was next turn, 1 fewer Envoy
    "Defensive Alliance": {"signed_via": "Sign Treaty", "effect": f"Mutual defense: attacking one member puts every member At War with the attacker.", "era": "Zenith"},
}
DEPRECATED_TREATIES = {_t: TREATIES.pop(_t) for _t in [_k for _k, _v in TREATIES.items() if _v.get("deprecated")]}   # Non-Aggression Pact: Dec 23 2026, designer (a Negotiate promise does its job)
# Most members an Alliance may have, by number of players in the game (Nov 27 2026: at most half the players, rounded down).
# Vassals don't count: they share their Suzerain's Alliance without joining it.
# Dec 24 2026, designer (WAR_RULES): ALLIANCE_BONUS_RENOWN > 0 = an Alliance doesn't add up its members' Renown at the end; each player (with
# their Vassals) scores their own, plus this while in the largest Alliance (most members; Dec 29 2026, designer: if Alliances tie for largest, none count). ALLY_NO_OPPOSE = no Oppose on an ally's Envoys.
ALLIANCE_BONUS_RENOWN = 1 if WAR_RULES else 0
ALLY_NO_OPPOSE = False
# War and scoring (Dec 24 2026, designer): live in the Board Game (renown_data_boardgame.py), off here
#   WAR_IN_COURT          Declare War is a Prowess action (its entry in ACTIONS); any player may also declare in Spring's Diplomacy Phase
#   WAR_WEARINESS_RENOWN  Renown lost while War Weariness applies; _MIN = lost Battles in a row before it starts; _SIEGES = a lost Siege counts
#   VASSAL_RENOWN_COUNTS  a Vassal's Renown adds to its Suzerain's; VASSAL_SHARES_WIN = it wins with its Suzerain
#   VASSALS_FREED         when a Suzerain is vassalized its Vassals go free (off: they pass to the new Suzerain)
#   VASSALS_FREED_WEARY   and when it gains War Weariness (a Battle or Siege lost to a player). Off (Dec 25 2026, designer): AI_PLANNING_LOG.md
#   SPOILS_MODIFIED       Spoils of War = the losing Army's own Supply (Supply +X / -X included); off: the Era's Army cost
WAR_IN_COURT = WAR_RULES
WAR_WEARINESS_RENOWN = 1 if WAR_RULES else 0
WAR_WEARINESS_MIN = 1
WAR_WEARINESS_SIEGES = WAR_RULES
VASSAL_RENOWN_COUNTS = not WAR_RULES
VASSAL_SHARES_WIN = not WAR_RULES
VASSALS_FREED = WAR_RULES
VASSALS_FREED_WEARY = False
SPOILS_MODIFIED = WAR_RULES
ALLIANCE_MAX_MEMBERS = {2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3}
# General alliance rules (prose, surfaced for the wiki):
ALLIANCE_RULES = [
    "To form or join an alliance, a player must already have a Trade Agreement with every other member. That Agreement is the member's yes; any one member signs for the alliance.",   # Dec 24 2026 (designer); evening: the Trade Agreement is the yes, no separate vote
    "An alliance may have at most half the players in the game as members, rounded down ("
    + ", ".join(f"{n} players: {m}" for n, m in ALLIANCE_MAX_MEMBERS.items() if m >= 2)
    + "; none with " + " or ".join(str(n) for n, m in ALLIANCE_MAX_MEMBERS.items() if m < 2)
    + " players). Vassals don't count toward it.",
    "A player cannot be in more than one alliance at a time.",
    "An alliance may remove a member via End Treaty if all others agree.",
    "Once per turn, two members of the same alliance may Negotiate (see Deals), in any phase. A Vassal counts as its Suzerain's ally.",
    "A member may leave an alliance via End Treaty; no one else needs to agree. An alliance of two ends when either leaves. Each member left behind may at once Declare War on the player who left; it uses none of their agreements.",   # Dec 24 2026 (designer)
    *([f"At the end of the game, each member of the largest alliance gains Renown +{ALLIANCE_BONUS_RENOWN} (see How to Win)."] if ALLIANCE_BONUS_RENOWN else []),
]

# ── EDICTS / WIN CONDITIONS ──────────────────────────────────────────────────
# Players read Edicts as Renown (Dec 7 2026). Each player may complete each
# Edict once ("unique": once per game, first player only). Whoever has completed the most when the Last Alliance Standing
# condition is met wins.
EDICT_STREAK_TURNS = 5      # consecutive-turn Edicts (Wealth, Living Saints, Duress)
# Duress: what can start a Duress Timer on another player (puts them at Public Order PO_MIN).
#   "cunning" — your Cunning actions and your Holdings' effects;  "any" — any action or effect of yours (Piety, war, Standings, …)
DURESS_SOURCES = "cunning"
_DURESS_BY = ("one of your Cunning actions or one of your Holdings' effects" if DURESS_SOURCES == "cunning" else "an action or effect of yours")
GAME_TURN_LIMIT = _LAST_TURN   # 40 (10 Years), 32 with END_AFTER_ZENITH, 43 / 50 in the older lengths
GAME_YEARS = GAME_TURN_LIMIT // SEASONS_PER_YEAR   # YEAR_TRACK: the game ends after Winter of this Year (Year 1 = the starting Year)        # the game ends after this turn if Last Alliance Standing hasn't ended it first
# Decline (Dec 4 2026, designer): the late game grows costly every turn so gold saved earlier decides the end. Toggle: DECLINE (RENOWN_DECLINE).
# Dec 5 2026 (designer): the Decline begins with the Era whose unlocks name it (Collapse, Season count 40). DECLINE_TABLE rows count
# the turns of the Decline: 1 is the turn after the Collapse Era begins. The Season count rises 1 a turn, so Collapse
# begins on turn 40 and the rows fall on turns 41-50 as before. Each Empire Phase of a listed Decline turn, every player gains
# that row's Doubt, pays its Upkeep once and pays its Supply once for each Army they hold (every Season, on top of the Winter
# bill). Edit the rows to change the ramp; a Decline turn not listed has none.
DECLINE_ERA = next((_e for _e, _v in ERAS.items() if "Decline" in (_v.get("unlocks") or "")), None)
DECLINE_RENOWN = ERAS[DECLINE_ERA]["renown"] if DECLINE_ERA else None
DECLINE_YEAR = ERAS[DECLINE_ERA]["year"] if DECLINE_ERA else None
DECLINE_TABLE = {
    # turn of the Decline: Doubt, Upkeep (gold), Supply (gold per Army)
    1:  {"doubt": 1,  "upkeep": 2000,  "supply": 1000},
    2:  {"doubt": 2,  "upkeep": 4000,  "supply": 2000},
    3:  {"doubt": 3,  "upkeep": 6000,  "supply": 3000},
    4:  {"doubt": 4,  "upkeep": 8000,  "supply": 4000},
    5:  {"doubt": 5,  "upkeep": 10000, "supply": 5000},
    6:  {"doubt": 6,  "upkeep": 12000, "supply": 6000},
    7:  {"doubt": 7,  "upkeep": 14000, "supply": 7000},
    8:  {"doubt": 8,  "upkeep": 16000, "supply": 8000},
    9:  {"doubt": 9,  "upkeep": 18000, "supply": 9000},
    10: {"doubt": 10, "upkeep": 20000, "supply": 10000},
}
DECLINE_START = min(DECLINE_TABLE) if DECLINE_TABLE else None   # the first Decline turn with a row
# Toggle: a Domain / Monument / Wonder counts toward an Edict once per game (first player) or once per player
# (build_all_CE.bat: set EDICT_UNIQUE=1|0).
EDICT_UNIQUE = _os.environ.get("RENOWN_EDICT_UNIQUE", "0") == "1"
# Sovereign Standing, Monument and Wonder score once per Domain / Monument / Wonder (EDICTS[*]["per"]; Monument "first" since Dec 3 2026): "first" = only the first
# player to complete it; "each" = every player who completes it. EDICT_UNIQUE (the old toggle) no longer changes this.
# Nov 26 2026: every other Edict scores once per game, for the first player (races); Vassalize once per player Vassalized for the
# first time; two or more players completing the same one in the same turn: no one scores it, and it can't be scored later.
EDICT_UNIQUE_RULE = ("Sovereign Standing, Monument and Wonder can be completed many times: each Domain's Sovereign Standing scores for the first "
                     "player to reach it, each Monument scores for the player who completes it (each Monument is unique), and each Wonder scores for the first player to complete it. "
                     "A Monument's or Wonder's Renown counts for the player who controls its Settlement (a Wonder stands in its builder's capital); a Monument's doesn't count while it's Damaged. "
                     "Vassalize scores once for each player Vassalized for the first time. Every other achievement scores once per game, for the first player to "
                     "complete it. If two or more players complete the same one in the same turn, no one scores it, and it can't be scored later.")
if not INFRA_ON:   # no Wonders
    EDICT_UNIQUE_RULE = ("Sovereign Standing and Monument can be completed many times: each Domain's Sovereign Standing scores for the first "
                         "player to reach it, and each Monument scores for the player who completes it (each Monument is unique). "
                         "A Monument's Renown counts for the player who controls its Settlement, and doesn't count while it's Damaged. "
                         + EDICT_UNIQUE_RULE[EDICT_UNIQUE_RULE.index("Vassalize scores once"):])
# Publisher pass (Dec 23 2026, trial copy): each row of the Renown table says how often it scores; only the shared rulings stay here
EDICT_UNIQUE_RULE = ("If two or more players complete the same achievement in the same turn and only the first to complete it may score it, no one "
                     "scores it, and it can't be scored later. Renown for a Monument" + (" or a Wonder" if INFRA_ON else "") + " belongs to whoever controls its Settlement. A Damaged "
                     "Monument does not score until it is Repaired.")
_NUMWORD = {1:"one",2:"two",3:"three",4:"four",5:"five",6:"six",7:"seven",8:"eight",9:"nine",10:"ten"}

# Imperium (Dec 30 2026, designer): most Territories in Reach when the game ends, Contested or not, for one player (was: more than 50% of the
# land in a side's Reach alone, for five turns). "end": "reach" = the board counts and scores it as the game ends
MASTERMIND_TOKENS = 10   # Dec 19 2026 (designer): Political Mastermind Renown at this many tokens
# Dec 20 2026 (designer): the names players read for Renown objectives — used only where an objective is named (Renown tables, the
# board's Renown panel and score notes), never as a word rename: Monument, Wonder, Vassalize and Sovereign Standing stay game terms elsewhere
RENOWN_NAMES = {
    "Sovereign Standing":     "Paragon",
    "Monument":               "Monumentalist",
    "Wonder":                 "Wonderworker",
    "Wealth":                 "Merchant King",
    "Vassalize":              "Overlord",
    "Imperium":               "Lord of the Realm",
    "Living Saints":          "Living Saint",
    "Last Alliance Standing": "Pax Regnorum",
}
def renown_name(n): return RENOWN_NAMES.get(n, n)
EDICTS = {
    "Sovereign Standing": {"type": "Standing",  "per": "first", "requirement": f"Be the first player to reach a Sovereign Standing (Domain value {_ST['Sovereign']}) in a Domain. 1 Renown per Domain."},
    "Monument":           {"type": "Build",     "per": "first", "held": True, "requirement": "Complete a Monument Holding. 1 Renown per Monument. It counts for the player who controls its Settlement, while the Monument isn't Damaged."},   # Dec 3 2026 (designer): Monuments are unique, the Edict is tied to each   # Dec 3 2026 (designer): held — Captured with its Settlement, off while Damaged
    **({"Wonder": {"type": "Improve",   "per": "first", "held": True, "requirement": "Be the first player to complete a Wonder (built in your capital). 1 Renown per Wonder. It counts for the player who controls that Settlement."}} if INFRA_ON else {}),   # Dec 3 2026 (designer): held with the capital. Dec 21 2026: no Wonder Edict with Infrastructure off
    "Wealth":             {"type": "Economy", "buy": WEALTH_EDICT_GOLD, "requirement": f"In your Empire Phase, after Extorts, pay {WEALTH_EDICT_GOLD:,} gold. Each player may score it once."} if NEW_ECON else   # Dec 23 2026 (designer): bought, by anyone
                          {"type": "Economy",   "turns": EDICT_STREAK_TURNS, "unique": True, "requirement": f"Hold {WEALTH_EDICT_GOLD:,} gold in your Treasury for {_NUMWORD[EDICT_STREAK_TURNS]} consecutive turns. Only the first player to complete it scores it."},
    "Vassalize":          {"type": "Conquest",  "per": "target", "requirement": "Vassalize a rival player (control their capital" + ("" if VASSAL_CAPITAL_ONLY else " while they Control no other Settlement" + (" or Army" if VASSAL_ARMIES_COUNT else "")) + "). 1 Renown for each player Vassalized for the first time."},
    "Living Saints":      {"type": "Piety",     "turns": EDICT_STREAK_TURNS, "unique": True, "requirement": f"Sustain Public Order {PO_MAX} (Living Saints) for {_NUMWORD[EDICT_STREAK_TURNS]} consecutive turns (Pious Timer). Only the first player to complete it scores it."},   # Dec 4 2026 (designer): once per game, first player (was each player once)   # Dec 3 2026 (designer): per player (was first player only)
    "Imperium":           {"type": "Control",   "unique": True, "end": "reach",
                           "requirement": "When the game ends, have the most Territories in your Reach, Contested or not. If players tie for the most, no one scores it."},
    "Duress":             {"type": "Cunning",   "turns": EDICT_STREAK_TURNS, "per": "target", "deprecated": True,   # Dec 20 2026 (designer): deprecated (Agent of Chaos is the Cunning Renown)   # Dec 3 2026 (designer): once per rival, as Vassalize (was first player only)
                           "requirement": f"When another player reaches Public Order {PO_MIN} ({PO_BANDS[PO_MIN][0]}) and {_DURESS_BY} gave them Doubt this turn or last turn, start a Duress Timer on them. Keep them at {PO_MIN} for {_NUMWORD[EDICT_STREAK_TURNS]} consecutive turns; if their Public Order rises above {PO_MIN}, the timer is removed. One Edict for each player held under Duress for the first time (if two players complete it on the same player in the same turn, no one scores it)."},
    # Dec 19 2026 (designer): Political Mastermind — a decisive vote earns a token (own Influence only; a directed vote counts as its player's own,
    # so it can be the other player's vote); Dec 28 2026 (designer): an Oppose that Fails an Envoy another player Supports earns one (was: only Condemned, and another player Opposing)
    "Political Mastermind": {"type": "Influence",   "unique": True, "tokens": MASTERMIND_TOKENS,
                           "requirement": f"Gain a Mastermind token whenever you Support an Envoy another player Opposes and it Passes or is Endorsed, or you Oppose an Envoy another player Supports and it Fails or is Condemned, and without your Influence it would have had the opposite result. Gain {MASTERMIND_TOKENS} Mastermind tokens. Only the first player to complete it scores it."},
    # Dec 19 2026 (designer): Agent of Chaos — only Cunning Envoys Endorsed by the vote count
    "Agent of Chaos":     {"type": "Cunning",   "unique": True,
                           "requirement": "Have a Cunning action of yours Endorsed against every other player. Only the first player to complete it scores it."},
    "Last Alliance Standing": {"type": "Diplomacy", "requirement": "Every remaining player is in one Alliance (a Vassal counts with its Suzerain) — the game-ending stop condition."},
}

# ── ACTION / EMPIRE GOLD COSTS ───────────────────────────────────────────────
# The flat costs the rules attach to actions and siege outcomes.
COSTS = {
    "Build action":    f"{ACTIONS['Build']['cost']} (the Envoy action)",
    "Pursuit upkeep":  f"{_HOLDING_COST_TEXT[0].upper()}{_HOLDING_COST_TEXT[1:]}",
    "Army upkeep":     f"Each Winter, per Army: the Era's Army {SUPPLY_TERM}, plus every {SUPPLY_TERM} +X, minus every {SUPPLY_TERM} -X, never below 0",
    "Infrastructure upkeep": "Per-settlement (see INFRASTRUCTURE); Masonry removes Primitive, Trade Guild removes Developed, College of Engineering removes Sophisticated",

    "Sack":            f"Raze the top-most Holding of each Ward; Extort {SACK_EXTORT_PER_TIER} per settlement tier; reduce settlement by 1 tier; the controller gains Doubt +{CONQUEST_DOUBT}; the controller removes one Ward (sacker's choice) and its Holdings; Sack Timer {TIMERS['Sack Timer']['default']}; your Army gains Blocked and Strained",
    "Tax per tier":    "Winter tax by Settlement tier: " + " / ".join(f"{k} {v['tax_income']}" for k, v in SETTLEMENTS.items() if k != "Hamlet"),
    "Settlement upkeep": f"Winter {UPKEEP_TERM} by Settlement tier: " + " / ".join(_SETT_UPKEEP_LIST),
    "Trade Income":    f"Each Spring: {TRADE_RULES['income_per_craft']} x (your Craft + your Trade Partner's Craft) per active Trade Agreement",
}
# "<Domain> action" cost lines are read from ACTIONS (grouped by cost).
def _action_costs():
    for _dom in ("Cunning", "Industry", "Piety", "Prowess", "Diplomacy"):
        _g = {}
        for _a, _r in ACTIONS.items():
            if _r.get("domain") == _dom: _g.setdefault(_r.get("cost") or "None", []).append(_a)
        COSTS[f"{_dom} action"] = "; ".join(f"{_c} ({' / '.join(_n)})" for _c, _n in _g.items())
_action_costs()

# Dec 25 2026 (designer: "maybe citadel should apply to all settlements"; RENOWN_CITADEL_ALL=1, the default): its Siege Timer +2 (was +4)
# counts in every Settlement its owner has, as every other "Siege Timer +X" does. False = only in the Settlement it is in
CITADEL_ALL = _os.environ.get("RENOWN_CITADEL_ALL", "1") == "1"   # LIVE since Dec 25 2026 (designer); RENOWN_CITADEL_ALL=0 = only in the Settlement it is in
# Dec 25 2026 (designer: "make siege timers equal to wards? So capitals get +2 basically? Instead of 2/4/6/8"; trialled first as
# RENOWN_SIEGE_WARDS=1): a Settlement's own part of its Siege Timer is its Wards, and a capital its Hamlet's 3 more, Captured or not (designer: "give RPG a flat 3 because of hamlet"; the Board Game's capital has 2 more Wards)
SIEGE_WARDS = _os.environ.get("RENOWN_SIEGE_WARDS", "1") == "1"   # LIVE since Dec 25 2026 (designer: "the only thing needed"); RENOWN_SIEGE_WARDS=0 = a flat 1 / 2 / 3 / 4 by size
SIEGE_CALCULUS = {
    "Lay Siege": {
        "settlement_sources": ["Settlement Size"] + ([] if CITADEL_ALL else ["Citadel"]),   # + every "Siege Timer +X" in the defender's text
        "attacker_sources": True,      # Siege Works, Siege Camp, army effects
        "floor": 1,
    },
    # "Convert" removed Dec 4 2026: its Convert Timer is fixed (TIMERS["Convert Timer"])
}

# Where each listed source's value lives. Every other defender source is its own "Siege Timer +X" text (Infrastructure,
# Holdings, Heritage); Citadel is listed because it counts only in the Settlement it's in (value from its text).
SIEGE_SOURCE_VALUES = {
    "Settlement Size": {"from": "SETTLEMENTS", "field": "wards", "capital": CAPITAL_EXTRA_WARDS or SETTLEMENTS["Hamlet"]["wards"]} if SIEGE_WARDS else {"from": "SETTLEMENTS", "field": "siege_timer"},
    "Citadel":         {"from": "text"},
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 11 · HERITAGES (FACTIONS)
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── FACTIONS ────────────────────────────────────────────────────────────────
# Master source for the 38+ asymmetric factions. Edit HERE; faction cards and
# docs are generated from this dict (factions.csv is retired).
FACTIONS = {
    'The Battering Ram': {
        'final_cut': True,
        'inspiration': 'Siege-focused',
        'feel': 'Offensive, Arrogant',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Siege Specialists',
        'summary': 'Starts with Siege Camp',
        'mechanic': 'You begin the game with a Siege Camp (no Ward, Natural).',
        'pair': 'Artillery Park, Ministry of Military Strategy',
        'complement': 'Baggage Train',
    },
    'The Boundless Steppe': {
        'final_cut': True,
        'inspiration': 'Mongol Horde',
        'feel': 'Fast',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Horsemasters',
        'summary': 'Starts with a Stable',
        'mechanic': "You begin the game with a Stable (no Ward, Natural).",
        'pair': 'Baggage Train, Marshal Tiltyard',
        'complement': 'Outrider Intercept Post',
    },
    'The Bandit King': {
        'final_cut': True,
        'inspiration': 'Brigands',
        'feel': 'Scrappy',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Friends in Low Places',
        'summary': "Starts with Smuggler's Nook; controls a Bandit Camp; no Piety or Prowess Holdings",
        'mechanic': "You begin the game with a Smuggler's Nook (no Ward, Natural). Each Empire Phase: you may control one Bandit Camp outside your Territory. When a Bandit Camp is spawned, you may place it in your Outlaw Country instead. You cannot Build Holdings which require Piety or Prowess Standing.",
        'pair': "Outlaw Rookery, Thieves' Guild",
        'complement': 'Outrider Intercept Post',
    },
    'The Crowned Star': {
        'final_cut': True,
        'inspiration': 'Reigning Sovereign',
        'feel': 'Sovereign Voice',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'The Monarch',
        'deprecated': True,   # its Council-vote mechanic has nothing to act on under PHASE_REFORM
        'summary': "Chooses every Council Envoy's Domain; abstains every Envoy",
        'mechanic': "Each Council Phase, you choose every Council Envoy's Domain. You abstain every Envoy.",
        'pair': 'Senate Hall, Aristocratic Court',
        'complement': 'Royal Pavilion',
    },
    'The Crimson Tide': {
        'final_cut': True,
        'inspiration': 'Pirate',
        'feel': 'Pirate Life',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Uncharted Sea Lanes',
        'summary': 'Immune to Intercept Caravan; starts with a Harbor',
        'mechanic': "Other players can't perform Intercept Caravan on you. You begin the game with a Harbor (no Ward, Natural).",
        'pair': "Port Authority, Thieves' Guild",
        'complement': 'Outrider Intercept Post',
    },
    'The Entwined Crown': {
        'final_cut': True,
        'inspiration': 'Habsburg Dynasty',
        'feel': 'Diplomatic, Inescapable',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Royal Marriage',
        'summary': 'Once, force an Alliance; members gain Faith and Influence',
        'mechanic': "Once per game, you may join an Alliance without unanimous consent, or form one with a player who isn't in an Alliance. While in that Alliance, each member gains Faith +1 and Influence +1 each Empire Phase.",
        'pair': 'Senate Hall, Aristocratic Court',
        'complement': 'Whispering Undercroft',
    },
    'The Eternal Court': {
        'final_cut': True,
        'inspiration': 'Byzantine Empire',
        'feel': 'Patient & Reserved',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Patient Court',
        'summary': 'Banks Influence; up to 5 per Envoy in Zenith',
        'mechanic': "Your unspent Influence isn't discarded in the Rest Phase. While the Era is Zenith, your Max Influence is 5 on every Envoy.",
        'pair': 'Studium Generale, Senate Hall',
        'complement': 'Whispering Undercroft',
    },
    'The Final Word': {
        'final_cut': True,
        'inspiration': 'Warlord Council',
        'feel': 'Cold Steel',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'The Decider',
        'summary': 'Ignores At War Doubt and Influence modifiers',
        'mechanic': 'Ignore the innate Doubt and Influence modifiers for being At War.',
        'pair': 'Imperial Palace, Royal Pavilion',
        'complement': 'Ministry of Military Strategy',
    },
    'The Gilded Crescent': {
        'final_cut': True,
        'inspiration': 'Moorish Caliphate',
        'feel': 'Egalitarian',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Prosperity For All',
        'summary': 'Starts with an Inn',
        'mechanic': "You begin the game with an Inn (no Ward, Natural).",
        'pair': 'Manor House, Port Authority',
        'complement': 'Office of Works',
    },
    'The Gilded Path': {
        'final_cut': False,
        'inspiration': 'Great Income',
        'feel': 'Rich Trader',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Luxury Trades',
        'summary': "Starts with Artisan Workshop; can't refuse trade",
        'mechanic': "You begin the game with an Artisan Workshop (no Ward, Natural). You can't refuse a Trade Agreement.",
        'pair': 'Port Authority, Aristocratic Court',
        'complement': "Thieves' Guild",
    },
    'The Hermit Crown': {
        'final_cut': False,
        'deprecated': True,
        'inspiration': 'Independent',
        'feel': 'Independent',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Independent, but Ambitious',
        'summary': 'Always Abstains; 2 Influence to sway your Envoys by 1; Envoys +1; no votes or Council Envoys',
        'mechanic': "You Abstain on every vote on other players' Envoys, and other players must spend 2 Influence to affect your Envoys by 1. Your Envoys have Authority +1. You can't vote nor send Council Envoys.",
        'pair': 'Studium Generale, Whispering Undercroft',
        'complement': 'Manor House',
    },
    'The Illuminated Order': {
        'final_cut': True,
        'inspiration': 'Scholarly',
        'feel': 'Knowledge is Power',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Knowledge is Power',
        'summary': 'Influence +1 per 3 Holdings',
        'mechanic': 'Influence +1 per 3 Holdings you have.',
        'pair': 'Studium Generale, Office of Works',
        'complement': 'Senate Hall',
    },
    'The Iron Faith': {
        'final_cut': True,
        'inspiration': 'Crusader States',
        'feel': 'Piously Resolute',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Fortress of Faith',
        'summary': 'Sieges against you +2 while Public Order 3+',
        'mechanic': 'While your Public Order is 4 or higher, Lay Siege actions targeting you have Siege Timer +3.',
        'pair': "Office of Works, Preceptory of the Knight's Templar",
        'complement': 'Papal Palace',
    },
    'The Iron Shore': {
        'final_cut': True,
        'inspiration': 'Norse',
        'feel': 'Scavenger',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Scavengers',
        'summary': 'Spoils win or lose; extorts 2000 from whoever Razes you',
        'mechanic': 'You collect the Spoils of War whether you win or lose a Battle. When a Raze action targets you, Extort 2000 from the attacker.',
        'pair': 'Baggage Train, Advanced Blast Furnace',
        'complement': 'Royal Pavilion',
    },
    'The Iron Throne': {
        'final_cut': True,
        'inspiration': 'Defensive',
        'feel': 'Defensive, Impenetrable',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Unimpeachable',
        'summary': "Starts with a Citadel; your Alliance can't Declare War",
        'mechanic': "You begin the game with a Citadel (no Ward, Natural). You (and your Alliance) can't perform Declare War or Sacred War actions.",
        'pair': 'Office of Works, Papal Palace',
        'complement': 'Exalted Basilica',
    },
    'The Merchant Republics': {
        'final_cut': True,
        'inspiration': 'Italian City States',
        'feel': 'Trade Dependent',
        'difficulty': 'Low',
        'strength': 'High',
        'mechanic_name': 'Heart of Trade',
        'summary': 'All trade needs a Trade Agreement with you',
        'mechanic': "You begin the game with Stone Roads (no upkeep, can't be Razed). No player may trade unless they first hold a Trade Agreement with you, or are At War with you. When another player becomes eligible, you must attempt once to Sign a Trade Agreement with them. You can't perform the End Treaty action.",
        'pair': "Port Authority, Thieves' Guild",
        'complement': 'Aristocratic Court',
    },
    'The Sacred Throne': {
        'final_cut': True,
        'inspiration': 'Papal State',
        'feel': 'Pure and Defensive',
        'difficulty': 'Low',
        'strength': 'High',
        'mechanic_name': 'Sacrosanct',
        'summary': 'Declaring War on you costs Doubt',
        'mechanic': 'When a player Declares War on you, that player and their allies gain Doubt +5.',
        'pair': 'Exalted Basilica, Inquisitorial Palace',
        'complement': 'Papal Palace',
    },
    'The Tunnellers': {
        'final_cut': True,
        'inspiration': 'Dwarves',
        'feel': 'Mountain Passers',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Tunnellers',
        'summary': 'Move through Mountains; starts with a Furnace',
        'mechanic': 'You treat mountain Territory as grassland for movement, and begin the game with a Furnace Raw-Material Holding (no Ward, Natural).',
        'pair': 'Advanced Blast Furnace, Office of Works',
        'complement': 'Artillery Park',
    },
    'The Undying Flame': {
        'final_cut': True,
        'inspiration': 'Martyrs',
        'feel': 'Unconvinced',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Martyrdom',
        'summary': 'Faith from wars and heavy losses; Immune War Weariness',
        'mechanic': f"Your Armies' Morale can't be modified beyond {CAP_THR}+, but each Fatigue Token still worsens it by {FATIGUE_MORALE}. Gain Faith +1 for every player you're At War with each Empire Phase, and Faith +1 in every Battle where you lose 20 or more Retinues (win or lose). You gain Immune War Weariness.",
        'pair': "Preceptory of the Knight's Templar, Exalted Basilica",
        'complement': 'Royal Pavilion',
    },
    'The Verdant Kingdom': {
        'final_cut': True,
        'inspiration': 'Industry',
        'feel': 'Pure Economy',
        'difficulty': 'Low',
        'strength': 'High',
        'mechanic_name': 'Peaceful & Inventive',
        'summary': 'Gold per Craft level; no war or Cunning actions',
        'mechanic': "You can't Declare War, enter Military Alliances, perform Cunning actions, or build Holdings that require Prowess or Cunning Standing. Gain 100 gold per total Craft level across all active sources.",
        'pair': 'Port Authority, Manor House',
        'complement': 'Polish House',
    },
    'The Winter Wolves': {
        'final_cut': True,
        'inspiration': 'Vikings',
        'feel': 'Aggressive, Parasitic',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Pillagers',
        'summary': 'At war, Armies extort their upkeep from at-war Settlements; no Alliances',
        'mechanic': "While At War, your Armies in the Reach of at-war Settlements Extort their upkeep from that Settlement's owner. You cannot join an alliance.",
        'pair': 'Baggage Train, Royal Pavilion',
        'complement': 'Outlaw Rookery',
    },
    'The Ancient Wilds': {
        'final_cut': True,
        'inspiration': 'Celtic Kingdoms',
        'feel': 'Oathkeepers',
        'difficulty': 'Medium',
        'strength': 'High',
        'mechanic_name': 'Terrain Negotiators',
        'summary': 'Slows invaders, ignores terrain',
        'mechanic': 'Enemy Armies have Speed -2 in your Reach. You ignore all negative terrain Speed modifiers and may trade without Dirt Roads.',
        'pair': 'Outrider Intercept Post, Ministry of Military Strategy',
        'complement': 'Baggage Train',
    },
    'The Bloodied Cross': {
        'final_cut': True,
        'inspiration': 'Crusading Sect',
        'feel': 'Sacred War Without End',
        'difficulty': 'Medium',
        'strength': 'High',
        'mechanic_name': 'Prophets of War',
        'summary': 'Sacred War at Rising Piety, uncapped; no Convert',
        'mechanic': "You may Sacred War at Rising Piety instead of Sovereign Piety, with no cap on active Sacred Wars. Each other player gains Doubt +1 each Empire Phase per Sacred War you're on. You can't perform Convert or Cunning actions.",
        'pair': "Preceptory of the Knight's Templar, Marshal Tiltyard",
        'complement': 'Exalted Basilica',
    },
    'The Blazing Standard': {
        'final_cut': False,
        'inspiration': 'Teutonic Knight',
        'feel': 'Crusader Feel',
        'difficulty': 'Medium',
        'strength': 'High',
        'mechanic_name': 'Burning Cross',
        'summary': "Starts with a Preceptory; must field 25 Knight's Templar",
        'mechanic': "You begin the game with a Preceptory of the Knight's Templar (no Ward, Natural). When you Declared War via Sacred War, that player takes a Panic Check at the start of every Battle, after lines are formed. During Envoy Declaration, if you don't have an Army of 25 Knight's Templar, you must send a Prowess Envoy; if it passes, you must muster an Army until it holds 25 Knight's Templar Retinues.",
        'pair': 'Royal Pavilion, Imperial Palace',
        'complement': 'Exalted Basilica',
    },
    'The Inner Circle': {
        'final_cut': False,
        'inspiration': 'Natural Leader',
        'feel': 'Strength Through Diplomacy',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Palatine',
        'summary': "Allies' Envoys +1; may spend allies' Influence",
        'mechanic': "Each player allied with you has Authority +1 on their Envoys. Once per Envoy Phase, you may spend 1 of an ally's Influence, targeting your own Envoys if you wish.",
        'pair': 'Senate Hall, Studium Generale',
        'complement': 'Aristocratic Court',
    },
    'The Luminous Court': {
        'final_cut': False,
        'inspiration': 'Renaissance',
        'feel': 'Civic Soft Power',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Arts & Humanities / Hearts & Minds',
        'summary': 'Civic Holdings upgraded; no Craft Holdings',
        'mechanic': "You can't build Industry Holdings. Your Holdings which require Piety have Craft +2 and cost no Upkeep. You must accept a Peace Treaty if one is offered.",
        'pair': 'Exalted Basilica, Office of Works',
        'complement': 'Studium Generale',
    },
    'The Grand Compact': {
        'final_cut': True,
        'inspiration': 'Hanseatic League',
        'feel': 'Peace Through Trade',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Mercantile Pact',
        'summary': 'Trade partners must join your war or cut trade',
        'mechanic': 'Players who sign a Trade Agreement with you are considered to be in a Defensive Alliance with you. You cannot perform the Declare War action.',
        'pair': 'Port Authority, Aristocratic Court',
        'complement': 'Manor House',
    },
    'The Pale Throne': {
        'final_cut': True,
        'inspiration': 'Undead',
        'feel': 'Undead',
        'difficulty': 'Medium',
        'strength': 'Low',
        'mechanic_name': 'Inexorable',
        'summary': 'Unwieldy, Panic-immune Armies; Public Order capped at 1',
        'mechanic': "Your Armies always have Unwieldy; they also gain Recover 8, Speed -1, and Immune Panic. Your Public Order can't exceed 1.",
        'pair': 'Ossuary Crypt, Royal Pavilion',
        'complement': "Preceptory of the Knight's Templar",
    },
    'The Sublime Gate': {
        'final_cut': True,
        'inspiration': 'Ottoman Empire',
        'feel': 'Mercantile Military',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Integrated Arms',
        'summary': "Musters from Trade Partners' Holdings",
        'mechanic': "When you perform a Muster action, you may muster Retinues and equipment from your Trade Partners' Holdings.",
        'pair': 'Advanced Blast Furnace, Artillery Park',
        'complement': 'Port Authority',
    },
    'The Velvet Hand': {
        'final_cut': True,
        'inspiration': 'Patrons',
        'feel': 'Generous Sponsor',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Friends in High Places',
        'summary': 'Rewards players who support your Envoys',
        'mechanic': 'When a player Supports an Envoy you sent and it passes, they gain Faith +1; if that Envoy is Endorsed, they Extort 500 gold from you.',
        'pair': 'Aristocratic Court, Senate Hall',
        'complement': 'Imperial Palace',
    },
    'The Ashen Vale': {
        'final_cut': True,
        'inspiration': 'Plague',
        'feel': 'Sickly',
        'difficulty': 'High',
        'strength': 'Low',
        'mechanic_name': 'Pestilence',
        'summary': 'Neighbors gain Doubt; Retinues have Poison',
        'mechanic': "Each bordering player gains Doubt +1 each Empire Phase. Reach +2. All your Retinues have Poison. You can't build an Apothecary, Infirmary, or Hospitaller.",
        'pair': 'Ossuary Crypt, Inquisitorial Palace',
        'complement': 'Outlaw Rookery',
    },
    'The Broken Banner': {
        'final_cut': False,
        'inspiration': 'Mercenary',
        'feel': 'Always for Sale',
        'difficulty': 'High',
        'strength': 'Low',
        'mechanic_name': 'The Highest Bidder',
        'summary': "Can't war or be warred on; allied to the highest bidder",
        'mechanic': "You can't Declare War and can't be the target of a Declare War action, and you sign an Alliance only as below (the usual Alliance limits don't apply to it). Each Spring Diplomacy Phase you must accept the highest Negotiate that offers you a Military or Defensive Alliance plus gold per turn until the next Spring. Until then you are its mercenary: you must Support each of its Envoys with at least 1 Influence. Leaving that Alliance before then puts you At War with it.",   # Dec 6 2026 (designer): the bid moved from Winter to the Spring Diplomacy Phase
        'pair': 'Aristocratic Court, Manor House',
        'complement': 'Baggage Train',
    },
    'The Forked Tongue': {
        'final_cut': False,
        'inspiration': 'Deceptive',
        'feel': 'Two-Faced',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Masters of Duplicity',
        'summary': 'Unlimited, contradictory Treaties',
        'mechanic': 'You may hold any number of Treaties at once with any number of players, even contradictory ones. Your Treaties are never automatically canceled or voided by game events. When something would normally force a Treaty to cancel, you choose which obligation to honor and keep all your Treaties intact. Other players may still End Treaty with you.',
        'pair': "Whispering Undercroft, Thieves' Guild",
        'complement': 'Senate Hall',
    },
    'The Hall of Masks': {
        'final_cut': False,
        'inspiration': 'Doppelganger',
        'feel': 'Shifting Identity',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Mimic',
        'summary': "Takes another player's Faction each turn",
        'mechanic': "Each Empire Phase: choose another player's Faction; you have that Faction's mechanic this turn. You can't choose that same Faction next turn.",
        'pair': 'Whispering Undercroft, Studium Generale',
        'complement': 'Outrider Intercept Post',
    },
    
    'The Illusionists': {
        'deprecated': True,   # its mechanic is Diplomacy Envoys, which PHASE_REFORM removes
        'final_cut': False,
        'inspiration': 'Political Masterminds',
        'feel': 'Subterfuge, Deception',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Double Speak',
        'summary': 'Diplomacy Envoys run on Cunning Standing and may become Cunning actions; no wars or Alliances',
        'mechanic': "Your Diplomacy Envoys use the Authority and Max Influence your Cunning Standing gives. Whenever your Diplomacy Envoy passes or is endorsed, you may instead perform a Cunning action. You can't perform Declare War or Sacred War actions, and you can't be a member of an Alliance.",
        'pair': "Aristocratic Court, Whispering Undercroft",
        'complement': 'Artillery Park',
    },
    'The Smoldering Crown': {
        'final_cut': True,
        'inspiration': 'Terrorists',
        'feel': 'Aggressive, Destructive',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Reckless',
        'summary': 'Strong Cunning Envoys; Secret Cellar; Prowess Envoys always pass; no Alliances, Diplomacy or Domain Points into Piety; Industry 3 max',
        'mechanic': "Authority +1 on your Cunning actions targeting a player with Public Order 2 or higher. You begin the game with a Secret Cellar (no Ward, Natural). You can't be in an Alliance or participate in the Diplomacy Phase. A Prowess Envoy you send can't fail or be condemned & will instead pass. You cannot put Domain Points into Piety, nor have more than 6 in Industry.",
        'pair': 'Outlaw Rookery, Marshal Tiltyard',
        'complement': 'Outrider Intercept Post',
    },
    "The Squatters' Crown": {
        'final_cut': False,
        'inspiration': 'Insurgents',
        'feel': 'Mobile Occupier',
        'difficulty': 'High',
        'strength': 'Medium',
        'mechanic_name': 'Occupy',
        'summary': 'Armies Occupy Settlements instead of holding them',
        'mechanic': "You start with an additional Army; all your Armies begin inside your Settlements. While you're outside a Settlement, you don't control it — to collect taxes or use its Holdings, end your turn inside it. To Occupy a Settlement, begin a Battle adjacent to it as if Sieging, but instead Battle the Garrison and any Armies at War with you or sharing its owner; if you win (or there's no force to fight), move inside. In the Upkeep Phase, you only pay upkeep on your Armies. You count as having all Infrastructure of your Occupied Settlements, and always count as having Craft 5.",
        'pair': 'Artillery Park, Baggage Train',
        'complement': 'Office of Works',
    },
    'The Wandering Crown': {
        'final_cut': False,
        'inspiration': 'Nomadic',
        'feel': 'Nomads',
        'difficulty': 'High',
        'strength': 'Medium',
        'mechanic_name': 'Wandering Nomads',
        'summary': 'Armies are Settlements; no Infrastructure, no upkeep',
        'mechanic': "Your Armies function as Settlements — a Band, Tribe, or Horde, upgraded accordingly — count as Settlements with Reach 3, and each has a Muster Field. You may have one additional Army per Era, starting with two. Your Armies don't require troops to exist and can't be besieged. You can't build Infrastructure, but may build Holdings; Raw Material Holdings in your Reach are always active and take no Settlement Ward. You may trade so long as you border another player. You may begin a new Army adjacent to any existing Army with a Settle or Muster action. When an Army is destroyed, so is its Settlement. Nomads pay no upkeep.",
        'pair': 'Outrider Intercept Post, Artillery Park',
        'complement': 'Advanced Blast Furnace',
    },
    'The Dukedom': {
        'final_cut': True,
        'inspiration': 'The Game',
        'feel': 'King of the Castle',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'The Duke',
        'summary': 'Hosts the game; attacking the Duke unites the table',
        'mechanic': "The Duke begins the game trading with every player. The Duke can't join Alliances, perform Cunning actions, or Declare War. When a player Declares War on the Duke, that player's Trade Agreements and Defensive Alliances are immediately and permanently voided (their Military Alliance stays intact), and every other player simultaneously Declares War on that player and their Military Alliance; none of these can be reinstated while At War with the Duke. The Duke sees all private actions, resolves player actions, and manages Bandit Mechanics. If the Duke is eliminated, the game ends. The Duke may optionally choose a Faction.",
        'pair': 'Senate Hall, Studium Generale',
        'complement': 'Aristocratic Court',
    },
    'The Elder Grove': {
        'final_cut': True,
        'inspiration': 'Elves',
        'feel': 'Cautious Quickfighters',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Wise & Suspicious',
        'summary': 'Doubt +1; faster, Steady Armies; no Alliances',
        'mechanic': "Gain Doubt +1 each Empire Phase. While your Public Order is 1 or higher, your Armies gain Initiative +1, Steady, and Speed +1. You can't be in an Alliance.",
        'pair': 'Outrider Intercept Post, Marshal Tiltyard',
        'complement': 'Royal Pavilion',
    },
    'The Yew Heart': {
        'final_cut': True,
        'inspiration': 'English Longbows',
        'feel': 'Skilled Volleys',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Archery is a Way of Life',
        'summary': 'Ranged +1 to Strike; no heavy plate or shields',
        'mechanic': "You begin the game with a Fletchery (no Ward, Natural). Your Armies must always have a ranged weapon, and Ranged Weapons gain +1 to Strike. Your Armies can't equip full plate, gothic plate, or shields.",
        'pair': 'Royal Pavilion, Ministry of Military Strategy',
        'complement': 'Outrider Intercept Post',
    },
    # ── New Heritages (2026-11, not final cut — for tinkering) ──
    'The Greenward Charter': {
        'final_cut': False,
        'inspiration': 'Homesteaders',
        'feel': 'Expansive, Rooted',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Open Country',
        'summary': 'May charter Settlements on Grassland as well as Hills',
        'mechanic': 'You may charter Settlements on Grassland in addition to Hills.',
        'pair': 'Manor House, Office of Works',
        'complement': 'Port Authority',
    },
    'The Stonewrights': {
        'final_cut': False,
        'inspiration': 'Master Masons',
        'feel': 'Builders, Patient',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': "Masons' Lodge",
        'summary': 'Starts with a Masonry',
        'mechanic': 'You begin the game with a Masonry (no Ward, Natural).',
        'pair': 'Office of Works, Court Armoury',
        'complement': 'Advanced Blast Furnace',
    },
    'The Reaver Kings': {
        'final_cut': False,
        'inspiration': 'Vikings',
        'feel': 'Raiders, Opportunists',
        'difficulty': 'Medium',
        'strength': 'High',
        'mechanic_name': 'Raiding Season',
        'summary': 'May Pillage while not At War',
        'mechanic': 'You may Pillage while not At War.',
        'pair': 'Baggage Train, Outlaw Rookery',
        'complement': "Thieves' Guild",
    },
    'The Silver Tongues': {
        'final_cut': False,
        'inspiration': 'Diplomatic Corps',
        'feel': 'Talkers, Brokers',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'Standing Embassy',
        'summary': 'A Diplomacy action each Empire Phase',
        'mechanic': 'Each Empire Phase: perform a Diplomacy action.',
        'pair': 'Aristocratic Court, Senate Hall',
        'complement': 'Studium Generale',
    },
    'The Last Arrivals': {
        'final_cut': False,
        'inspiration': 'Latecomers',
        'feel': 'Reactive, Watchful',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Fashionably Late',
        'summary': 'Places its starting Town last, anywhere',
        'mechanic': 'You place your starting Town after every other player has placed theirs; it need not be placed near the board edge.',
        'pair': 'Imperial Palace, Office of Works',
        'complement': 'Black Hold',
    },
    'The Iron Whisper': {
        'final_cut': False,
        'inspiration': 'Military Intelligence',
        'feel': 'Menacing, Calculating',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Armed Diplomacy',
        'summary': 'Cunning Envoys gain Authority per Army',
        'mechanic': 'You have Authority +1 on Cunning Envoys for each Army you control.',
        'pair': 'Outrider Intercept Post, Whispering Undercroft',
        'complement': 'Baggage Train',
    },
    'The Chapter House': {
        'final_cut': False,
        'inspiration': 'Cathedral Chapter',
        'feel': 'Devout, Orderly',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Founding Chapel',
        'summary': 'Starts with a Chapel',
        'mechanic': 'You begin the game with a Chapel (no upkeep).',
        'pair': 'Exalted Basilica, Senate Hall',
        'complement': 'Papal Palace',
    },
    'The Levy Lords': {
        'final_cut': False,
        'inspiration': 'Feudal Levies',
        'feel': 'Martial, Ready',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Mustered Realm',
        'summary': 'Starts with a Muster Field',
        'mechanic': 'You begin the game with a Muster Field (no upkeep).',
        'pair': 'Baggage Train, Royal Pavilion',
        'complement': 'Ministry of Military Strategy',
    },
    'The Endless Host': {
        'final_cut': False,
        'inspiration': 'Horde Empire',
        'feel': 'Relentless, Overextended',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Total Mobilisation',
        'summary': 'Muster Limit 25 everywhere; must keep the most Armies or send all Prowess Envoys',
        'mechanic': "Each of your Settlements has a Muster Limit of 25. You must always have the maximum number of Armies; while you don't, you must send all of your Prowess Envoys in the Envoy Phase.",
        'pair': 'Baggage Train, Imperial Palace',
        'complement': 'Advanced Blast Furnace',
    },
    'The Gilded Shield': {
        'final_cut': False,
        'inspiration': 'Protection Money',
        'feel': 'Wealthy, Placating',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Danegeld',
        'summary': "Pays 2,000 for immunity from a player's Cunning & Prowess",
        'mechanic': "Each Empire Phase: you may give another player 2000 gold. If you do, that player can't target you with Cunning or Prowess actions this turn unless they pay you 5000.",
        'pair': "Thieves' Guild, Polish House",
        'complement': 'Aristocratic Court',
    },
    'The Mirror Court': {
        'final_cut': False,
        'inspiration': 'Tricksters',
        'feel': 'Deceptive, Unpredictable',
        'difficulty': 'High',
        'strength': 'Medium',
        'mechanic_name': 'Turnabout',
        'summary': 'May swap Tactics with the opponent each Skirmish',
        'mechanic': "Each Skirmish, before Tactics are revealed, you may swap your Tactic with your opponent's.",
        'pair': 'Outrider Intercept Post, Ministry of Military Strategy',
        'complement': 'Royal Pavilion',
    },
    'The Ashen Tide': {
        'final_cut': False,
        'inspiration': 'Scorched Earth',
        'feel': 'Destructive, Spiteful',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Salt the Earth',
        'summary': 'May destroy Settlements it Captures',
        'mechanic': 'When you Capture a Settlement, you may instead destroy it, removing it and its Wards from play permanently.',
        'pair': 'Artillery Park, Baggage Train',
        'complement': 'Ossuary Crypt',
    },
    'The Warrior Monks': {
        'final_cut': False,
        'inspiration': 'Militant Order',
        'feel': 'Disciplined, Austere',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Faith of Arms',
        'summary': 'Faith from full Armies; no Piety actions',
        'mechanic': "Each Empire Phase: gain Faith +1 per Army with 25 Retinues. You can't perform Piety actions.",
        'pair': 'Royal Pavilion, Marshal Tiltyard',
        'complement': 'Imperial Palace',
    },
    'The Shadow Ledger': {
        'final_cut': False,
        'inspiration': 'Spymasters',
        'feel': 'Secretive, Frugal',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Off the Books',
        'summary': 'Cunning Envoys cost nothing; no Industry Envoys',
        'mechanic': "You no longer pay cost for Cunning Envoys. You can't send Industry Envoys.",
        'pair': 'Whispering Undercroft, Outlaw Rookery',
        'complement': 'Black Hold',
    },
    "The Builders' Covenant": {
        'final_cut': False,
        'inspiration': 'Cathedral Builders',
        'feel': 'Pious, Industrious',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'First Stone',
        'summary': 'Faith +1 on its first Improve',
        'mechanic': 'Faith +1 the first time you perform an Improve action.',
        'pair': 'Office of Works, Exalted Basilica',
        'complement': 'Studium Generale',
    },
    'The Unshaken': {
        'final_cut': False,
        'inspiration': 'Steadfast Faithful',
        'feel': 'Resolute, Stubborn',
        'difficulty': 'Low',
        'strength': 'Low',
        'mechanic_name': 'Unwavering',
        'summary': 'Immune Wavering Devotion',
        'mechanic': 'Immune Wavering Devotion.',
        'pair': 'Inquisitorial Palace, Exalted Basilica',
        'complement': 'Ossuary Crypt',
    },
    'The Mendicant Orders': {
        'final_cut': False,
        'inspiration': 'Friars',
        'feel': 'Persuasive, Charitable',
        'difficulty': 'Medium',
        'strength': 'Medium',
        'mechanic_name': 'Alms for Absolution',
        'summary': 'Targets of its Missionaries / Spread Truth may pay 2,000 instead of Doubt',
        'mechanic': 'Whenever you perform Send Missionaries or Spread Truth, a player who would gain Doubt from it may instead give you 2000 gold.',
        'pair': 'Papal Palace, Exalted Basilica',
        'complement': 'Senate Hall',
    },
    'The Pulpit': {
        'final_cut': False,
        'inspiration': 'Preachers',
        'feel': 'Eloquent, Devout',
        'difficulty': 'Low',
        'strength': 'Medium',
        'mechanic_name': 'From the Pulpit',
        'summary': 'Piety actions bring Influence next Empire Phase',
        'mechanic': 'Whenever you perform a Piety action, gain Influence +1 next Empire Phase.',
        'pair': 'Senate Hall, Studium Generale',
        'complement': 'Exalted Basilica',
    },
    'The Zealot March': {
        'final_cut': False,
        'inspiration': 'Crusading Zealots',
        'feel': 'Fervent, Narrow',
        'difficulty': 'High',
        'strength': 'High',
        'mechanic_name': 'Early Conversion',
        'summary': 'Converts at Rising Piety; no Cunning or Prowess actions',
        'mechanic': "You may Convert at Rising Piety. You can't perform Cunning actions, and you can't perform Prowess actions.",
        'pair': 'Inquisitorial Palace, Papal Palace',
        'complement': 'Sacristy Redoubt',
    },
    'The Black Tithe': {
        'final_cut': False,
        'inspiration': 'Robber Barons',
        'feel': 'Extortionate, Feared',
        'difficulty': 'Medium',
        'strength': 'High',
        'mechanic_name': 'Toll of Fear',
        'summary': 'Each Spring, may take Doubt +2 to Extort 2,000 from everyone',
        'mechanic': 'In Spring: you may gain Doubt +2. If you do, Extort 2000 from each other player.',
        'pair': "Serfdom, Thieves' Guild",
        'complement': 'Ossuary Crypt',
    },
}
# Deprecated factions ('deprecated': True) stay written above but leave play: lifted out of FACTIONS, and their mechanic
# names dropped from every culture's mechanic_name list (the board offers a culture's factions from that list).
DEPRECATED_FACTIONS = {_f: FACTIONS.pop(_f) for _f in [_k for _k, _v in FACTIONS.items() if _v.get("deprecated")]}
_dep_mech = {_v.get("mechanic_name") for _v in DEPRECATED_FACTIONS.values()} - {_v.get("mechanic_name") for _v in FACTIONS.values()}
for _c in CULTURES.values():
    if isinstance(_c.get("mechanic_name"), list): _c["mechanic_name"] = [_m for _m in _c["mechanic_name"] if _m not in _dep_mech]


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 12 · DISPLAY LAYER — printed names, aliases and the display_* helpers
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# Engine ids stay stable; only printed labels change.
# Add an alias here, never rename an id in NODES/WEAPONS/TIERS/loadouts.
import re as _re_disp

# Entity ids -> printed label (weapons, ranged, shields, armor, nodes).
NAME_DISPLAY = {
    "Tundra": "Barrens",          # terrain: key stays Tundra (mapgen kind "tundra"); players read Barrens
    "Spears": "Spear",
    "Pilum": "Throwing Spear",
    "Farm Tools": "Farm Tool",
    "Artillery Park": "Ordnance Yard",
    #"Coliseum": "Drill Yard",
    "List Yard": "Fairground",             # Dec 24 2026 (designer): was Festival & Games
    "Send Missionaries": "Send Disciples",   # Dec 3 2026 (designer)
    "Missionaries": "Disciples",
    "Forestry": "Carpentry",       # Nov 8 2026: Forestry took Carpentry's place
    "Javelin": "Throwing Axe",
    "Crafted" : "Tempered",
    "Full Plate": "Plate",                 # Dec 4 2026 (designer): key stays Full Plate
    "Gothic Plate": "Articulated Plate",   # Dec 4 2026 (designer): armour key stays Gothic Plate (engines, loadouts)
    #"Gambeson": "Padded",
    #"to-hit", "to-Strike",
    #"Recover", "Heal",
    "Preceptory of the Knight's Templar": "Sacred Preceptory",
    "Knight's Templar": "White Princes",
    "Knight Templar": "White Princes",
    "Levy":"Levies",
    "Levy Hall": "Levy Hall",   # Dec 14 2026: the Holding keeps its name (longest match first, so "Levy" above can't reach it)
    "Man-at-Arms":"Warriors",
    "Sergeant":"Men-at-Arms",
    "Sergeants":"Men-at-Arms",   # plural (War College "Unlocks Sergeants")
    "Recover": "Heal",
    "RECOVER": "HEAL",
    "Recovered" : "Healed",
    "Reliquary": "Reliquary Sanctum",
    "TH": "To Strike",
    "TS": "Armor Save",
    "The Eternal Sepulchre": "The Exalted Basilica",
    "Exalted Basilica":"Eternal Sepulchre",
    "High Chancery": "The Grand Tribunal",   # Wonder atop Town Hall -> Library -> Magistrate's Hall
    "Embassy": "Chancery",                   # Statecraft line: an embassy's office; refuses to seal a Diplomacy action
    "Storehouse":"Labor Fief",
    "Census Hall":"Tally House",
    "Burgages":"Villein Hovels",
    "The Grand Exchange":"The Center of Commerce",
    #"Ballistarium": "Shock Arsenal",
    "Ropewalk": "Hiring Quay",     # Dec 16 2026 (designer): was Marine Barracks; hired swords landed by sea
    "Sail Loft": "Spoils Wharf",   # Dec 16 2026 (designer): was Galley Slips; Reinforce 5 from Spoils of War
    "Marines": "Sellswords",       # Dec 16 2026 (designer): Retinue key stays Marines (engines, loadouts, AI)
    "Fleet Anchorage": "Merchant Armory",
    # Dec 24 2026 (designer): a Holding is a place or an institution, a Standing title a person, a Public Order band an adjective, a part of a Phase a Step
    "Animal Husbandry": "Pasture",
    "Battery Park": "Siege Battery",
    "Caravanery": "Caravanserai",
    "Colossus": "The Colossus",
    "Court Armoury": "Court Armory",
    "Court Artists": "Atelier", "Court Artist": "the Atelier",
    "Grand Tournament": "Tourney Grounds",
    "Hospitaller": "Great Hospital",
    "March-Tower": "March Tower",
    "Polish House": "Lapidary House",
    "Port Authority": "Customs House",
    "Serfdom": "Serf Demesne",
    "Spice Merchant": "Spice Market",
    "Trade Secrets": "Master Artisan",
    "High Quartermaster": "Lord High Constable",
    "Eureka": "Inspired",
    "Living Saints": "Devout",            # the Public Order band; the Renown for holding it prints as Living Saint (RENOWN_NAMES)
    "Intrigue Phase": "Intrigue Step",
    "Tally Phase": "Tally Step",
    

    

    
}

# Equipment tier ids -> printed label. Separate map because tiers are a closed
# set the engine keys on (loadouts.TIER_INDUSTRY_REQ, WEAPONS_BY_TIER, ...).
TIER_DISPLAY = {
    "Crafted": "Tempered",
}
# Per-item tier label, display only. The item keeps its real tier id for the engine
# (Arquebus = Crude: no Industry gate, so Artillery Park, which names it, is its only unlock).
# Labels here are never added to TIERS, so loadouts / the board's tier ladder are untouched.
ITEM_TIER_DISPLAY = {
    "Arquebus": "Gunpowder",
}

# Envoy score term. "Influence" = spendable tokens (gain +X Influence, Support/Oppose X);
# the Envoy's score (innate/net value, postfix "Influence ±X" modifiers) prints as TERM_ENVOY_SCORE.
# Convention relied on: postfix "Influence +1" = score modifier; prefix "+1 Influence" = tokens.
TERM_ENVOY_SCORE = "Authority"
_SCORE_RES = [
    (_re_disp.compile(r"\b([Nn]et|[Ii]nnate|[Ss]tarting|Envoy's net|Envoy's|action's) Influence\b"),
     lambda m: f"{m.group(1)} {TERM_ENVOY_SCORE}"),
    # the data writes the Envoy-score modifier as "Authority ±N" ("Influence ±N" is now always Influence tokens);
    # a different TERM_ENVOY_SCORE renames it here
    (_re_disp.compile(r"\bAuthority(\**\s?)([+\-\u2212\u00b1]\s?\d+|[+\-\u2212\u00b1]?X\b)"),
     lambda m: f"{TERM_ENVOY_SCORE}{m.group(1)}{m.group(2)}"),
]

def display_score(s):
    """Rewrite Envoy-score uses of 'Influence' to TERM_ENVOY_SCORE; token uses untouched."""
    if not s or TERM_ENVOY_SCORE == "Influence":
        return s
    s = str(s)
    for rx, rep in _SCORE_RES:
        s = rx.sub(rep, s)
    return s

# One combined table for free-text rewriting. Keep ids unique across both maps.
# -- Publisher pass (Dec 23 2026, trial copy) ------------------------------------------------------------------------------
# Printed names only; every id stays. The rules they follow: a Holding is a place or an institution (not a person, an event or a
# craft), a Standing title is a person, a Public Order band is an adjective, a part of a Phase is a Step, one spelling (US).
NAME_DISPLAY.update({
    "Animal Husbandry": "Pasture",
    "Battery Park": "Siege Battery",
    "Caravanery": "Caravanserai",
    "Court Armoury": "Court Armory",
    "Court Artists": "Atelier", "Court Artist": "the Atelier",
    "Fleet Anchorage": "Merchant Armory",
    "Grand Tournament": "Tourney Grounds",
    "Hospitaller": "Great Hospital",
    "List Yard": "Fairground",
    "March-Tower": "March Tower",
    "Port Authority": "Customs House",
    "Serfdom": "Serf Demesne",
    "Polish House": "Lapidary House",
    "Spice Merchant": "Spice Market",
    "Trade Secrets": "Master Artisan",
    "High Quartermaster": "Lord High Constable",
    "Eureka": "Inspired",
    "Living Saints": "Devout",            # the Public Order band; the Renown for holding it prints as Living Saint (RENOWN_NAMES)
    "Intrigue Phase": "Intrigue Step",
    "Tally Phase": "Tally Step",
    "Era's Army Supply": "Era's Force cost",
    "Perform a Prowess action": "Perform another Prowess action",   # Endorsed Prowess: the action comes on top of the one that passed
    "Recover improved by +1": "Heal +1",
    "Colossus": "The Colossus", "Init -1": "Initiative -1", "Init \u22121": "Initiative \u22121", "gain -1AP": "gain AP -1", "gain \u22121AP": "gain AP \u22121", "max initiative is increased to 6": "Max Initiative 6",
    "while at War": "while At War", "while not at War": "while not At War", "at-War": "At War",
})
if TIER_GEAR: del NAME_DISPLAY["Full Plate"], NAME_DISPLAY["Gothic Plate"]   # its armor is keyed by the printed name
ALIASES = {**NAME_DISPLAY, **TIER_DISPLAY}

# Short labels for Holding effects that are not keywords — the board's battle datasheet prints these in its boxes, the Holding's
# full text on hover (designer, Dec 15 2026). Keyed by the combat token holding_combat_tags reads from the Holding's text.
EFFECT_SHORT = {
    "Tower 2H Ranged": "Pavise",                                    # Skirmish Field: Tower Shield with a 2H Ranged Weapon
    "Tower 2H Tactics: Defensive Formation|Fall Back": "Pavise",    # …and its Defensive Formation / Fall Back limit
    "Buckler 2H": "Strapped Shield",                                # Joinery: a Buckler Shield with a 2H Weapon
    "Shield Init +1": "Shield Initiative +1",                                 # Shieldwright
    "Cleave Guard DF": "Shield Immune Cleave (DF)",                 # Pavisiers' Yard: Immune Cleave in Defensive Formation with a Shield (Dec 18 2026)
    "Cleave Guard": "Shield Immune Cleave",                         # College of Arms: Immune Cleave while a Shield is Equipped
    "Shield Wall": "Shield Hardened 1",                             # Pavisiers' Yard: Hardened 1 in Defensive Formation with a Shield
    "Seize: first": "Always Seize",                                 # Ministry of Military Strategy
    "AP -1": "AP -1",                                               # Finery: Weapons gain AP -1
    "MaxInit3": "Max Initiative 6",                                           # Ministry of Military Strategy: max Initiative 6
    "Outrider: every": "Force Reveal",                              # Outrider Intercept Post: the opponent reveals their Tactic first
    "Lance only": "Lance Only",                                     # Marshal Tiltyard
}

# Longest-first alternation so "Artillery Park" wins over a hypothetical "Park",
# and \b so "Coliseum" never fires inside "Coliseums" or "GrandColiseum".
_ALIAS_RE = _re_disp.compile(
    r"\b(" + "|".join(_re_disp.escape(k) for k in
                      sorted(ALIASES, key=len, reverse=True)) + r")\b"
) if ALIASES else None


def display(name):
    """Player-facing label for an engine id. Returns the id when unaliased."""
    return ALIASES.get(name, name)


def display_tags(tags, ranged=False):
    """Player-facing keyword list: collapse each KEYWORD_BUNDLES entry whose parts are all present (bundle name
    first, remaining tags in their order). ranged=True for RANGED items (Ranged bundle is ranged-only)."""
    tags = list(tags or [])
    lead = []
    for name, b in KEYWORD_BUNDLES.items():
        if b.get("ranged_only") and not ranged:
            continue
        if all(p in tags for p in b["parts"]):
            lead.append(name)
            tags = [t for t in tags if t not in b["parts"]]
    return lead + tags


if TIER_GEAR: ITEM_TIER_DISPLAY = {**ITEM_TIER_DISPLAY, **{k: RANGED_KW for k in RANGED}, **{k: "Cavalry" for k in CAVALRY_WEAPONS}}   # Dec 23 2026 (designer): Ranged and Cavalry Weapons stand apart from the tiers; a Holding unlocks each by name


def display_tier(tier, item=None):
    """Player-facing label for a tier id. Handles None/'' (shields).
    Pass the item name to honour a per-item label (ITEM_TIER_DISPLAY)."""
    if item is not None and item in ITEM_TIER_DISPLAY:
        return ITEM_TIER_DISPLAY[item]
    return TIER_DISPLAY.get(tier, tier) if tier else tier


_MINUS_RE = _re_disp.compile(r"(?<![\w\-\u2212/.])-(?=\d|X\b)")   # a signed number: "Speed -2", "-1000"; not "1-3", "x-2"

_DISPLAY_KEEP = sorted({v["formation"] for v in ERAS.values() if v.get("formation")}, key=len, reverse=True)


_COMMA_RE = _re_disp.compile("(?<!Year )(?<![0-9A-Za-z.,\u2013#/])([0-9]{1,3})([0-9]{3})(?![0-9A-Za-z%\u2013])(?![.,][0-9])")

def commas(s):
    """Amounts of four digits or more print with a thousands comma (publisher pass, Dec 23 2026: prints mixed "1000" and "1,000").
    A number in a year range ("1352\u20131942") or a version keeps its form. The video game reads the raw data, so its text rules still match."""
    return _COMMA_RE.sub(r"\1,\2", s)


def display_text(s):
    """Rewrite every alias inside a free-text string — mastery_req, effect and
    note text, escalation ranks. Single pass over a combined pattern, so a
    rename can never cascade into another rename's output."""
    if not s:
        return s
    s = commas(_MINUS_RE.sub("\u2212", display_score(s)))
    if _ALIAS_RE is None:
        return s
    keep = [k for k in _DISPLAY_KEEP if k in s]   # phrases that print as written (the Era table's size ladder)
    if keep:
        for i, k in enumerate(keep):
            s = s.replace(k, "\ue000%d\ue001" % i)
        s = display_text(s)
        for i, k in enumerate(keep):
            s = s.replace("\ue000%d\ue001" % i, k)
        return s
    def _rep(m):
        k, v = m.group(1), ALIASES[m.group(1)]
        # idempotent: if this match is already part of its own new name (e.g. "Reliquary" inside
        # "Reliquary Sanctum"), leave it — so running the display layer twice never stacks renames
        st = m.string; i = m.start()
        o = v.find(k)
        while o != -1:
            if st[i - o:i - o + len(v)] == v:
                return k
            o = v.find(k, o + 1)
        return v
    return _ALIAS_RE.sub(_rep, str(s))


# ── Lead-in labels ─────────────────────────────────────────────────────────────
# An effect clause may open with a label and a colon: a timing window ("Each Empire Phase:", "Intrigue Phase:")
# or a keyword / Standing name ("Ranger:", "Indomitable:"). Outputs print these labels bold; the data stays plain.
# Two labels can chain ("Indomitable: Tally Phase: ..."). Timing labels and their meaning:
TIMING_LABELS = {
    "Each Empire Phase":        "every Empire Phase, in its Effects step (step 2, after Timers)",
    "Once per Empire Phase":    "once, during the Empire Phase",
    "Intrigue Phase":           "during the Intrigue Phase",
    "Tally Phase":              "during the Tally Phase",
    "Tally Phase end":          "at the end of the Tally Phase",
    "Once per Diplomacy Phase": "once, during the Diplomacy Phase",
}
_LEADIN_ONE = r"[A-Z][\w'’\-]*(?: (?:of|the|per|start|end|[A-Z][\w'’\-]*)){0,4}:"
LEADIN_RE = _re_disp.compile(r"(?:(?<=^)|(?<=; )|(?<=\. ))(" + _LEADIN_ONE + r")(?: (" + _LEADIN_ONE + r"))?(?= )")


def leadin_split(s):
    """[(text, is_label), ...] for an effect string; labels keep their colon."""
    s = str(s or "")
    out, i = [], 0
    for m in LEADIN_RE.finditer(s):
        if m.start() > i:
            out.append((s[i:m.start()], False))
        out.append((m.group(1), True))
        if m.group(2):
            out += [(" ", False), (m.group(2), True)]
        i = m.end()
    if i < len(s):
        out.append((s[i:], False))
    return out


def leadin_wrap(s, open_tag="**", close_tag="**"):
    """Wrap each lead-in label in open_tag/close_tag (Markdown by default; pass "<b>", "</b>" for HTML)."""
    return "".join(f"{open_tag}{t}{close_tag}" if lab else t for t, lab in leadin_split(s))


def display_list(seq, sep=", "):
    """Join an id list (builds_into, prereqs, requires_all) as labels."""
    return sep.join(display(x) for x in (seq or []))


# ── whole-document helpers: alias everything a player READS, never ids/markers/markup ──
_MD_MARKER_RE = _re_disp.compile(r"(\{\{[^}]*\}\})")
_HTML_SPLIT_RE = _re_disp.compile(r"(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)", _re_disp.S | _re_disp.I)


def display_md(s):
    """display_text for Markdown prose (rules), leaving {{VAL:}}/{{TABLE:}}/{{DEF:}} markers untouched."""
    if not s or _ALIAS_RE is None:
        return s
    return "".join(p if p.startswith("{{") else display_text(p) for p in _MD_MARKER_RE.split(str(s)))


def display_html(html):
    """display_text for a finished HTML page: only text between tags; tags, attributes (hrefs, ids,
    anchors), <script> and <style> are left as-is."""
    if not html or _ALIAS_RE is None:
        return html
    def _txt(p):   # text between tags: match names whose apostrophe was HTML-escaped (&#x27; / &#39; / &apos;)
        q = _re_disp.sub(r"&#x27;|&#39;|&apos;", "'", p)
        r = display_text(q)
        return p if r == q else r.replace("'", "&#x27;")
    return "".join(p if p.startswith("<") else _txt(p) for p in _HTML_SPLIT_RE.split(str(html)))


def display_obj(o):
    """display_text over every string (dict keys included) in a JSON-able structure."""
    if _ALIAS_RE is None:
        return o
    if isinstance(o, str):
        return display_text(o)
    if isinstance(o, dict):
        return {display_obj(k) if isinstance(k, str) else k: display_obj(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return type(o)(display_obj(x) for x in o)
    return o


def undisplay(label):
    """Label -> engine id. For wiki anchors and cross-links that must resolve
    back to a real key. Raises on an ambiguous alias rather than guessing."""
    hits = [k for k, v in ALIASES.items() if v == label]
    if len(hits) > 1:
        raise KeyError(f"alias {label!r} maps back to {hits}")
    return hits[0] if hits else label


def verify_aliases():
    """Return (ok, problems). Run from verify_d10.py."""
    problems = []
    for k, v in ALIASES.items():
        if k == v:
            problems.append(f"{k!r} aliases to itself")
        if v in ALIASES:
            problems.append(f"{k!r} -> {v!r}, but {v!r} is itself an alias key (chain)")
    for label in set(ALIASES.values()):
        owners = [k for k, v in ALIASES.items() if v == label]
        if len(owners) > 1:
            problems.append(f"label {label!r} claimed by {owners}")
    # An alias key that is not a real id is a typo that silently does nothing.
    known = set(NODES) | set(WEAPONS) | set(RANGED) | set(SHIELDS) | set(ARMORS) | set(TIERS)
    for k in ALIASES:
        if k not in known:
            problems.append(f"alias key {k!r} matches no node/weapon/tier id")
    return (not problems, problems)
# AI_PROFILES is built at the end of this file, from CULTURES.


# ── DRAFTS — finish the wording, then uncomment ─────────────────────────
# Rules prose lives in RULES_push_simple.md.
#
# Reach also gates Raw Materials (stated rule; board flags it). Draft glossary wording:
# GLOSSARY["Reach"] = GLOSSARY["Reach"] + " You can only build a Raw Material whose resource lies within your Reach."
#
# TODO (Gage): add "Reach +1" to a couple of thin nodes. Candidates from past data:
#   Interrogation Chambers — innate was empty through Combatv3 (CE now: Extort 500).
#   Charcoal Burner, Mill, Kiln — legacy innate is "Natural" only.
#   (Abbey had no empty slot in any version checked.) Board Reach overlay reads "Reach +N"
#   from active pieces automatically.
#
# Eureka (Public Order 5). Note: Piety's action cost is Doubt 1, not gold.
# PUBLIC_ORDER[5] = ("Eureka", "Once per turn, when you perform an action, you may Recoup its cost.")
#
# Fall / Harvest: Husbandry Mastery -> Natural. Natural Pursuits now carry their
# whole effect (old innate + mastery), so this doubles more than before.
# SEASONS["Fall"]["effect"] = "Natural Pursuit effects are doubled."
#


# ── Pursuit -> PURSUIT_TERM: the data above says "Holding". These display aliases make literals that still say
# "Pursuit" elsewhere (wiki, compendium, rules docx, PDFs, dict keys such as GLOSSARY["Pursuit"]) print "Holding".
_PS, _PP = PURSUIT_TERM
NAME_DISPLAY.update({"Pursuit": _PS, "Pursuits": _PP, "PURSUIT": _PS.upper(), "PURSUITS": _PP.upper()})
ALIASES.update({"Pursuit": _PS, "Pursuits": _PP, "PURSUIT": _PS.upper(), "PURSUITS": _PP.upper()})
_ALIAS_RE = _re_disp.compile(
    r"\b(" + "|".join(_re_disp.escape(k) for k in sorted(ALIASES, key=len, reverse=True)) + r")\b")


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 13 · GLOSSARY: ENTRIES BUILT FROM THE DATA, CATEGORIES, LINKS
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
GLOSSARY = {
    STEADY:         "Initiative cannot be reduced by Tactics.",
    UNWIELDY:       "Initiative cannot be improved by Tactics.",
    RANGED_KW:      f"Every Ranged Weapon counts as {DEADLY}, {UNSTOPPABLE}, {NO_PARRY} and {NEGATE_RIPOSTE}. Immune to one of them removes only that part.",
    TWO_H:          "Cannot use a Shield: while a 2H weapon is Equipped, your Shield gives nothing that Skirmish (no Save bonus, Initiative or keywords).",
    DEADLY:  (f"On a {PIVOTAL} Strike: that Strike has AP -{DEADLY_AP}, the defender can at best Parry it on a {PIVOTAL} roll, and it can't be {RECOVER}ed."
              if DEADLY_MODE == "set" else
              f"On a {PIVOTAL} Strike: that Strike's AP is increased by {DEADLY_AP}, and the defender can at best Parry or {RECOVER} it on a {PIVOTAL} roll.")
             + f" {DEADLY} +X: it also triggers on an Unmodified roll X lower than {PIVOTAL}, and so does {DESTROY_SHIELD}; written \"(Ranged Weapons)\" or \"(Melee Weapons)\", it applies only while that kind of weapon is Equipped.",
    UNSTOPPABLE:    f"-{UNSTOPPABLE_MOD} to the defender's Parry roll.",
    CLEAVE:         f"On a {PIVOTAL} Strike: roll one extra Strike die at your modified to-Strike; a {PIVOTAL} extra die Strikes and rolls another. {CLEAVE} +X: it also triggers on an Unmodified roll X lower than {PIVOTAL}.",
    POISON:         f"When the Defender receives a Strike and rolls a {PIVOTAL} Save, it fails; the resulting wound may only be {RECOVER}ed with a {PIVOTAL} {RECOVER}.",
    NIMBLE:         "Gain Initiative +1 in the first Skirmish of each Battle.",
    DRILLED:        "Does not lose Endurance in the first Skirmish of each Battle.",
    DESTROY_SHIELD: f"On a {PIVOTAL} Strike (Deadly +1 widens it, as it does {DEADLY}): the target loses its Shield attributes for the rest of the Battle.",
    BLUNDER:        f"Your to-Strike is {BLUNDER_THR}+ regardless of modifiers.",   # Dec 19 2026 (designer): flat; the general to-Strike floor is gone
    ONE_SHOT:       "May only be Equipped in the first Skirmish of a Battle; if it isn't Equipped then, it can't be used that Battle.",
    #SECOND_VOLLEY:  f"{ONE_SHOT} weapons may also be Equipped in the second Skirmish of a Battle, if they were Equipped in the first.",
    #DEFLECT:        "-1 to Parry and Negate Riposte against this weapon's Strikes. (All Ranged weapons have Deflect.)",
    #IMMUNE_PANIC:   "Automatically passes Panic checks.",
    #UNBREAKABLE:    "Immune Break: does not take Break checks while Fatigued.",
    PARRY:          f"If your Army has gained {PARRY}, roll a D{FACES} to attempt to Parry a Strike before an Armor Save. On an {PARRY_BASE}+ (better with Parry +1), the Strike is Parried and has no further effect. A Parry that would need more than {CAP_THR}+ can't be made. {PARRY} +X: your Parry rolls succeed X lower; each source adds up.",
    RIPOSTE:        f"If your Army has gained {RIPOSTE} and rolls a Focused Parry against a Melee Weapon's Strike, you Riposte: your opponent immediately takes a Strike from your melee weapon. You can Riposte a Riposte. {RIPOSTE} +X: you also Riposte on a successful Parry roll X lower than {PIVOTAL}.",
    CRUDE:          f"While this weapon or shield is Equipped during a Skirmish, you cannot Parry, and so cannot Riposte.",
    "Shield Initiative": "Shield Initiative penalty reduced by 1: your Shield's negative Initiative is 1 smaller (a Shield with no penalty gains nothing).",
    "Buckler with 2H": "Armies Equipped with a 2H Weapon may Equip a Buckler Shield, and it counts while the 2H Weapon is Equipped.",
    GUIGE_STRAP:    "Your Armies may carry a 2H Melee Weapon as well as a 1H Melee Weapon and Shield, and choose each Skirmish which to Equip: the 1H Weapon and Shield, or the 2H Weapon. With Florentine, that second set may instead be two of the same 1H Melee Weapon, Dual Wielded (it counts as the 2H Weapon). An Army carrying both may not carry a Ranged Weapon.",
    WEDGE:          f"While your Army plays the {CHARGE_TACTIC} Tactic, the weapon that gained it has AP {FIRST_CHARGE_AP} more, and the defender's Parry roll against its Strikes is -{FIRST_CHARGE_PARRY}.",
    # "First Charge X" retired Nov 28 2026 (granted by nothing; folded into WEDGE = Cavalry Charge). The FIRST_CHARGE parser stays for old text.
    "Hook X":       f"Your Strikes ignore up to X {'' if TIER_GEAR else 'modifiers '}of the defender's {MINUS_1_TBH}.",
    "Phalanx X":    f"Strikes against your Army have their Hook reduced by X (to a minimum of 0). {PHALANX} with no number is {PHALANX} 1.",
    RECOVER:        f"If your Army has gained {RECOVER} and a to-Save roll fails, roll a D{FACES} & compare it to your Recover value: a result greater than or equal to your Recover value recovers the Retinue. Recovered Strikes still count toward the Panic check threshold.",
    ENDURING:       "Successfully Recovered Strikes don't count toward the Panic check threshold.",
    SERRATED:       f"A cumulative -{SERRATED_MOD} penalty to the defender's Recover roll.",
    GUSSETED:       f"A {PIVOTAL} Save succeeds, regardless of AP.",
    ARTICULATED:    f"Your Armor Save can't be reduced beyond {ARTICULATED_SAVE}+.",
    "Hardened X":   "Strikes against this Army have their AP reduced by X, toward 0 (an AP 0 Strike is unaffected), after Deadly. Each source adds up.",
    FATIGUE_TOKEN:  f"Each token worsens your Army's Morale by {FATIGUE_MORALE} (a 5+ becomes a {5 + FATIGUE_MORALE}+). If your modified Morale is ever {ROUT_THR}+, your Army Routs. Tokens stack.",
    MINUS_1_TBH:    (f"A -{SHIELDED_VALUE} penalty to the enemy's Strike roll. Hook X ignores up to X of it." if TIER_GEAR else
                     f"A cumulative -1 penalty to the Strike roll. {MINUS_1_TBH} X is -X. Hook X ignores up to X of it."),
    #PONDEROUS:      f"A cumulative -1 penalty to your own Strike roll while this Shield is Equipped (to a maximum of {CAP_THR}+).",
	#NEGATE_UNSTOPPABLE: "Cancels the attacker's Parry from Unstoppable: this shield's -1 to Strike still applies, and the attacker's -1 to Parry does not.",
    #MINUS_1_PARRY: "A stacking -1 penalty to the defender's Parry roll (to a maximum of 6+). Sources: Unstoppable, Deflect, and each Fatigue token.",
    FLORENTINE: f"Your Armies may equip two of the same 1H Melee Weapon. While they do, your Parry can't be worse than {FLORENTINE_PARRY}+, even against Deadly Strikes, and you have Riposte +1. The pair counts as a 2H Weapon.",   # Nov 19 2026: replaces the Parry reroll
    "Immune [keyword]": "That keyword or effect doesn't affect you or your Armies (e.g. Immune Strained, Destroy Shield, Steady, Doubt).",
    "Negate [keyword]": "Your opponent can't gain that keyword's effect as it applies to their Army (e.g. Negate Shielded).",

    # ── Combat keywords ported from the Escalation Campaign glossary ──
    "AP":            "Armor Penetration — a weapon's (negative) modifier to the defender's Save roll; the more negative, the harder to save.",
    "Blocked":       "The Army can't Intercept. Its next Prowess action fails, and so do all its other Prowess actions that turn. It loses Blocked at the end of that turn.",   # Dec 31 2026 (designer): was the next Prowess action only; no Intercept
    "Strained":      "Initiative -1 every Skirmish. The Army doesn't gain Endurance in the Rest Phase; then it loses Strained.",
    #"Improved Parry": "Your Parry succeeds on 4+ instead of 5+.",
    #"Heal X":        "At the end of each Skirmish, for every X casualties you took from Strikes, return 1 retinue to your Army.",
    "Seize the Initiative": "Initiative +1 in the first Skirmish. To determine who has it, check the terrain and any effects that apply; otherwise, the player who performed the Battle action has it.",

    # ── Battle-structure terms (doc glossary, wording updated to current rules) ──
    "Attacker / Defender": "The Attacker performed the Battle or Lay Siege action; the other side is the Defender.",
    "Battle":        "A collection of Skirmishes between two players, continuing until a side's Retinue count is reduced to 0, Routs, or successfully Falls Back, ending the Battle. The other side wins the Battle, unless the same happens to it.",
    "Skirmish":      "One round of a Battle, run through the numbered Battle steps; a Battle repeats Skirmishes until it ends.",
    "Casualty":      "A Retinue removed from the Field — from an unsaved Strike or a failed Panic or Break check.",
    "Field":         "Your Retinues in play — front line (up to 10) plus reserve (up to 5). Casualties leave the field at once, lowering its count.",
    "Endurance":     "A side's stamina. Each side that fights loses 1 per Skirmish; at 0 it becomes Fatigued.",
    "Fatigued":      f"A side at 0 Endurance. Each Skirmish its Field takes a Break check (a Morale check that never triggers a Panic check), then it gains a Fatigue Token.",
    "Panic check":   f"The Morale check a side takes, at most once per Skirmish, once it has suffered {PANIC_CASUALTY_THRESHOLD} or more Casualties in that Skirmish. Immune Panic auto-passes.",
    "Morale":        f"How steady a Retinue is when tested (lower is steadier; see the Retinue table). Break and Panic checks roll it: a D{FACES} per Retinue in the Field, up to 5 dice, each must meet its modified value; failures are Casualties. If the modified value is ever {ROUT_THR}+, the Army Routs.",
    "Rout":          f"The Army breaks and leaves the Battle. Apply Casualties equal to its remaining Retinues. An Army Routs whenever it's reduced to 0 Retinues or its modified Morale is worsened beyond {ROUT_THR - 1}+.",   # Dec 18 2026 (designer wording)
    "Fall Back":     "A controlled retreat that ends the Battle with at least one Retinue left. The side that Falls Back loses the Battle but keeps its remaining Retinues.",
    "Strike":        f"A landed hit. Roll a D{FACES}, apply modifiers to the roll, and Strike on a Modified roll >= the to-Strike number. The target may then Parry, Save, and Recover.",
    "to-Strike number": f"The D{FACES} result a Retinue needs to Strike (see the Retinue table; lower is better). Bonuses add to the roll; penalties subtract (Fatigue Tokens don't: they only worsen Morale). Past {CAP_THR}+, it can't Strike.",
    "Save":          f"The defender's roll to avoid a Casualty: roll a D{FACES}. The weapon's AP lowers the roll and the Shield's Save bonus raises it; the hit is saved on a Modified roll >= the armor value.",
    "Unmodified roll": "The number on the die before any modifiers. Modifiers never change what counts as Unmodified.",
    "Modified roll": "The number on the die after every modifier is applied.",
    "Initiative":    f"Decides who Strikes first each Skirmish (higher first). Add bonuses up to +{INITIATIVE_MAX}, then subtract penalties; there is no minimum. At {INITIATIVE_MIN} or lower you Blunder.",
    "Tactic":        "A choice both players make secretly and reveal together each Skirmish; it can shift Initiative, Strike, and Save rolls.",
    RANGER:         "Your Armies may carry a Ranged Weapon as their secondary weapon, as well as a Melee Weapon and Shield, or a Florentine pair.",
    ADVANCED_RANGER: f"Your Armies may carry a {ONE_SHOT} Ranged Weapon and a second Ranged Weapon instead of a Melee Weapon: the {ONE_SHOT} weapon in the first Skirmish, the other Ranged Weapon after it.",
    "Monument":      "A Domain's capstone Holding. Each Monument is unique: one per game, no duplicates. Its Renown counts for the player who controls its Settlement, while it isn't Damaged.",

    # ── Empire keywords (referenced by Pursuits/Factions; DRAFTED — review wording) ──
    "Faith X":       "Gain X Faith: each Faith raises your Public Order track by 1 when resolved.",
    "Doubt X":       "Gain X Doubt: each Doubt lowers your Public Order track by 1 when resolved.",
    "Extort X":      "Take X from the stated source: the gold goes to you instead of its owner. One effect resolving is one Extort of the total it takes, however many players or times it names.",
    "Recoup X":      "Undo up to X of the cost you paid (refund gold, or remove Doubt gained).",
    "Tax +X":        "Each of your Settlements that pays Tax Income gains X more Tax Income each Winter (Tax -X: X less).",   # Dec 4 2026 (designer)

    # ── Council, Influence & Envoys (from Rules; the political loop) ──
    "Influence":     "The political currency: spend it to Support or Oppose Envoys. Each Empire Phase you gain your Era's Influence plus every Influence +X or -X you have.",
    "[Domain] Authority +X":     "Your Envoys of that Domain start at Authority X higher.",
    "[Domain] Max Influence +X": "Your Max Influence on that Domain's Envoys is X higher.",
    "Authority X":   f"An automatic change to an Envoy's Authority from a Holding{', Infrastructure or Faction' if HERITAGES else _OR_INFRA}, applied while it's sent and resolved (once the action and target are chosen, if it depends on them).",
    "Envoy":         "The currency of actions: send an Envoy to Perform an action during the Envoy Phase. Council Envoys act on the voted Domain; Personal Envoys are sent by Era progression.",
    "Vote":          "On each Envoy, every player except the sender, in clockwise order from the Host, must Support, Oppose, or Abstain. No talking during a vote.",
    "Support X":     "Spend X Influence to increase an Envoy's Net Influence.",
    "Oppose X":      "Spend X Influence to decrease an Envoy's Net Influence.",
    "Abstain":       "Decline to spend Influence on a Vote.",
    "Council Phase": "Before Personal Envoys, a brief Forum, then all players vote on a Domain with no talking (clockwise; Host breaks ties). Each then sends a free Council Envoy of that Domain. Council Envoys auto-Abstain and their net Influence cannot drop below 1.",
    "Council Envoy": "A free Envoy resolved in the Council Phase on the voted Domain; auto-Abstained, Net Influence floored at 1.",
    "Forum":         "The Envoy Phase step after the Envoys are declared: open discussion of all of them, the only talking until every vote is cast.",   # Dec 24 2026 (designer): one, before the Intrigue Phase (was one per Court session)
    "Intrigue Phase": "The Envoy Phase step after the Forum and before the first Court session, when players use their Intrigue Phase effects. No talking.",
    "Tally Phase": "The Envoy Phase step after every Envoy has been voted on and before any of them resolves, when Tally Phase effects happen.",
    "Personal Envoy": "An Envoy you send in the Envoy Phase. How many you get, and how many actions each Performs, rise with the Era.",

    # ── Empire actions ──
    "Settle":        "Found a new Village (Industry action).",
    "Expand":        "Raise a Settlement one tier: Village to Town, Town to City, City to Metropolis (Industry action).",
    "Muster":        "Raise a new Army in a Settlement you Control, or move an Army and Reinforce it in your Reach; Retinues arrive each Empire Phase over a Muster Timer (Prowess action).",
    "Build":         "Build a Holding, spending its purchase cost and a Settlement Ward (Industry action).",
    "Improve":       "Build Infrastructure, a Wonder included (Industry action).",
    "Repair":        f"Restore a Damaged Holding{_OR_INFRA}, or Demolish it (Industry action).",
    "Move":          "Every Prowess action moves one of your Armies up to its Speed in Territories (March: further) before its effect; Raise places a new Army instead.",

    # ── Diplomacy & alliances ──
    "Diplomacy":     "Free Envoy actions for forming and ending Treaties and Trade Agreements; resolved before Domain Envoys.",
    "Treaty":        "A standing agreement between players (Peace Treaty, Trade Agreement, Alliance), signed in the Diplomacy Phase.",
    "Alliance":      "A Treaty binding players to mutual support; Military and Defensive Alliances unlock by Era.",
    "Vassal":        "A player subordinated via Vassalization: the Settlements they founded return to them, they mirror the Suzerain's Treaties, count as allied to the Suzerain, and cannot Perform or be targeted by Diplomacy actions.",
    "Suzerain":      "The player who has Vassalized another; the Vassal mirrors their Treaties.",

    # ── Empire state ──
    "Domain":        "One of the four Domains: Industry, Prowess, Cunning, Piety. Spend Domain Points to raise its value; the value sets your Standing there.",
    "Domain Point":  "Gain {DOMAIN_POINTS_PER_TURN} each Rest Phase; spend to raise a Domain value by 1.",
    "Public Order":  f"A track from {PO_MIN} to {PO_MAX}, adjusted each turn by Faith minus Doubt; its band applies cumulative effects (see the Public Order table).",
    "Renown":        "The score: earned from the achievements in the Renown table. The side with the most Renown wins.",   # Dec 7 2026: was "Edict"

    # ── World ──
    "Bandit":        "Neutral, and hostile to every player; Bandit Camps spawn in Outlaw Country and on low Public Order.",
    "Outlaw Country": "Uncontrollable Territories where Bandit Camps spawn, one camp per Territory. A Territory is in your Outlaw Country while it is in your Reach. {OUTLAW_CLEARS}",
    "Wild Outlaw Country": "Outlaw Country the Host places outside every player's Reach at Setup. After Setup it works like any other Outlaw Country.",
    "Siege":         "An Army holding Adjacent to an at-war Settlement or one of its Wards while a Siege Timer counts down to Capture or Sack it.",
}
GLOSSARY["Standing"] = ((f"How far you've risen in a Domain, set by its value: Untested, Rising ({_ST['Rising']}+), Established ({_ST['Established']}+), "
                        f"Sovereign ({_ST['Sovereign']}+). Each Standing past Untested adds Authority and Max Influence on that Domain's Envoys, and has its own Domain effects."))
GLOSSARY["Max Influence"] = (f"The most Influence you may spend to Support or Oppose on one Vote: {STANDING_RANK['Untested']}, plus the Max Influence your "
                             "Standings in that Domain give (the Era's rank on Diplomacy Envoys). Max Influence +X raises it.")
# Glossary text that quotes a constant defined after GLOSSARY: fill it in here, so the number lives in one place.
GLOSSARY["Outlaw Country"] = GLOSSARY["Outlaw Country"].replace("{OUTLAW_COUNTRY_START}", str(OUTLAW_COUNTRY_START)).replace(
    "{OUTLAW_CLEARS}", "Destroying the Bandit Camp on it removes it." if BANDIT_OPTIONS["outlaw_clearable"] else "Destroying the Bandit Camp on it doesn't remove it.")

# --- Glossary additions (map/spatial, action, and outcome terms) ---
GLOSSARY.update({
    "Border": "You border a player when your Reach is Adjacent to theirs. Overlapping counts.",
    "Realm": "The whole map.",
    "Territory": "1 Hex.",
    "Contested": "In more than one player's Reach. Uncontested: in only one player's.",
    "Adjacent": "Range 1.",
    "Range X": "The distance from one Territory to another, counted in Territories, whatever the terrain.",
    "Reach X": "Set by a Settlement's tier: every Territory within Range X of the Settlement is in its Reach. Your Reach is all your Settlements' Reach together." + (" Where several players' Settlements reach the same Territory, only one player holds it." if BORDERS else ""),
    "Reach +X": "On a Holding, the Settlement it's in gains Reach +X. 'Each Settlement gains Reach +X' covers all your Settlements." if REACH_LOCAL else "Each of your Settlements gains Reach +X.",
	"Host": "The player holding the Host token: every clockwise order starts with them, and ties are settled clockwise from them unless a rule says otherwise. The token passes clockwise each Rest Phase.",
    "Targeting you": "An effect or action targeting you also targets what you own: your Settlements, Armies and Holdings.",
    "Perform": "When you Perform an action, immediately do the description of the action. Pay the action's normal Cost.",
    "Resolve": "Read an Envoy's Net Influence on the Envoy Resolution table and carry out the result.",
    "Cost / Pay": "Cost to Perform an action, usually in Gold or Doubt.",
    "Presence": (f"Territory within Range {PRESENCE_RANGE} of a non-allied Army (Bandit Armies included, Bandit Camps not), "
                 f"or of a Settlement while its owner has a Garrison. Presence +N raises the Range of its owner's Settlement Presence by N."),
    f"{EXPOSED} X": (f"In the Envoy Phase, a player may target you with a {EXPOSED_DOMAIN} Envoy. If they do, that Envoy gains "
                     f"Authority +X. If it Passes or is Endorsed, its action must target you. Stacks: add together every {EXPOSED} X you have."),
    f"{BOLSTERED} X": f"Bandit Cunning actions targeting you have Authority -X. Stacks: add together every {BOLSTERED} X you have.",
    "Can Trade": "You may take part in trade (you still need a signed Trade Agreement). Required by both players of a Trade Agreement.",
    "Body of Water": ("A group of Water Territories that each touch another one in the group. Your Harbor's Body of Water is any "
                      "Body of Water with a Territory in the Reach of a Settlement where you have a Harbor."),
})
GLOSSARY.update(HOLDING_KEYWORDS)
GLOSSARY.update({
    "Net Influence": (f"An Envoy's starting Authority (from your Standings in its Domain) plus every Support, Oppose and Authority X. It sets the outcome: {_ET['Condemned']} or less Condemned, {_ET['Condemned'] + 1} to {_ET['Failed']} Failed (gain Doubt +1), {_ET['Passed']} to {_ET['Endorsed'] - 1} Passed, {_ET['Endorsed']}+ Endorsed. Each Domain's result per outcome is in the Envoy Outcome table."),
    "Condemned": f"Net Authority {_ET['Condemned']} or less.",
    "Failed":    f"Net Authority {_ET['Condemned'] + 1} to {_ET['Failed']}.",
    "Passed":    f"Net Authority {_ET['Passed']} to {_ET['Endorsed'] - 1}.",
    "Endorsed":  f"Net Authority {_ET['Endorsed']}+.",
    # Dec 2 2026 (designer wording): "Net Authority must be higher than Prepared X"; the Envoy's own outcome is unchanged
    f"{PREPARED} [Action] X": ("Another player's Envoy can perform that action targeting you only if its Net Authority is higher "
                                "than X. Its outcome doesn't change. A Domain in place of the action covers every action of that Domain; "
                                f"{PREPARED} X with no action named covers every action."),
})
if VOTE_BY_DOMAIN:
    GLOSSARY["Vote"] = ("On each Envoy, every player except the sender must Support, Oppose, or Abstain. In each Court session, the player with the "
                        "highest value in its Domain votes on every Envoy of that session, then the next highest, and so on (ties clockwise from the "
                        "Host). No talking during a vote.")

# ── Missing glossary definitions (CE) ────────────────────────────────────────
GLOSSARY.update({
    PIVOTAL:        f"An Unmodified {FOCUSED_THR}." if FOCUSED_THR == FACES else f"An Unmodified {FOCUSED_THR} or higher.",
    FATIGUE_TOKEN:  f"Each token worsens your Army's Morale by {FATIGUE_MORALE} (a 5+ becomes a {5 + FATIGUE_MORALE}+). If your modified Morale is ever {ROUT_THR}+, your Army Routs. Tokens stack.",
    "Sally Forth":  "In the Rest Phase (step 3, after Regain Endurance): while a Settlement you control is besieged and you have an Army or Garrison inside it, you may Sally Forth: Battle the besieger at once, without performing an action."
                    + (" An Army inside must do so at least once before the Siege Timer reaches 0." if SIEGE_BOTH else ""),
    "Garrison":     ("An Army that exists within each of your Settlements" + (" while you have a Barracks" if INFRA_ON else "") + ". Each turn, when Muster Timers count down, it returns to that Settlement's "
                     "Garrison value, unless that Settlement is under Siege ("
                     + ", ".join(f"{t} {v['garrison']}" for t, v in SETTLEMENTS.items() if v.get("garrison")) + " Retinues). "
                     "Garrisons can't Perform actions, Intercept or be targeted by actions, but may Sally Forth while their Settlement is under Siege. "
                     f"Garrisons have cost and {SUPPLY_TERM} 0 and don't count toward your Army limit. All your Garrisons share the same "
                     "Retinue type and equipment, and gain the benefits of all unlocked keywords that apply to your Armies."),
    "War Weariness":"While At War, Doubt +1 each Empire Phase per consecutive Battle you've lost to another player" + (", and Renown −1. You lose a Battle if your Army is wiped out, Routs or Falls Back. A Settlement lost to a Siege, or a besieging Army that Routs, also counts." if WAR_RULES else ".") + " A Battle against Bandits neither adds to it nor ends it.",
    "Wavering Devotion": f"While your Public Order is below {FAITH_FICKLE_PO}, your Piety Envoys may only perform Hold Rites.",
    INDUSTRY_OF_PEACE:   "Unless you are At War with the player sending it, you can't Oppose an Industry Envoy.",
    "Settlement Ward": ("A slot in a Settlement that holds one Holding; a Settlement has one Ward per tier"
                        + (f", and your capital has {CAPITAL_EXTRA_WARDS} more." if NEW_ECON else " (a Hamlet has 3 Wards, Natural Holdings only).")
                        + (" Wards are not placed on the map." if WARD_MODEL == "abstract" else " Each Ward occupies a free Grassland Territory (a Hill counts) within Range 1 of the Settlement; a Settlement fills only as many Wards as it has such Territories.")),
    CHAIN_TERM + " X": ((f"On a track card: placed in the same Settlement Ward as X (the Raw Material or Holding named on it), it shares "
                        f"that Ward instead of taking its own. See {CHAIN_TERM}.")),
})

# ── Glossary: Public Order bands and modifiers, Tax Income, Convert — read from PO_BANDS / PO_MODIFIERS / SETTLEMENTS / ACTIONS ──
import re as _re_po
_PO_SC = {lvl: [int(e.get("po_scale_neg" if lvl < 0 else "po_scale_pos", 1)) for e in ERAS.values()] for lvl in PO_BANDS if lvl}
PO_GLOSS_TERMS = [nm for lvl, (nm, t, _b) in sorted(PO_BANDS.items())] + [k for v in PO_MODIFIERS.values() for k in v]   # Dec 18 2026: every band, "No effect" ones too
GLOSSARY.update({
    nm: (f"Public Order band ({'+' if lvl > 0 else ''}{lvl}{'' if lvl in (PO_MIN, PO_MAX, 0) else ' or lower' if lvl < 0 else ' or higher'}): "
         + (_re_po.sub(r"([+-])\{n\}", lambda m: " / ".join(f"{m.group(1)}{b * x}" for x in _PO_SC[lvl]), t) + f", from {next(iter(ERAS))} to {list(ERAS)[-1]}"
            if b is not None and "{n}" in t and any(x != 1 for x in _PO_SC[lvl]) else po_effect(lvl)) + ".")
    for lvl, (nm, t, b) in PO_BANDS.items()})
GLOSSARY.update({k: f"{side.title()} {PO_MODIFIER_AMOUNT.get(k, 1)} each Empire Phase: {d[0].lower() + d[1:]}." for side, v in PO_MODIFIERS.items() for k, d in v.items()
                 if k not in GLOSSARY})   # War Weariness keeps its own entry
GLOSSARY["Fear"] = "At the start of the first Skirmish of a Battle, before any Strikes, the enemy side takes a Fear check."   # Dec 19 2026 (designer)
GLOSSARY["Fear check"] = ("A Morale check taken at the start of a Skirmish, before any Strikes: roll as for a Panic check; each failure is a "
                          "Casualty. It isn't that Skirmish's Panic check, and Immune Panic doesn't pass it.")   # Dec 19 2026 (designer)
GLOSSARY["Intercept"] = ("Once per turn, when a non-allied Army comes within the Presence of one of your Armies, or in the Rest Phase's "
                          "Intercept step if it's already there, that Army may perform a Battle action that targets it, if it's in your Reach "
                          "or no one's.")   # Dec 19 2026 (designer)
GLOSSARY["Tax Income"] = (f"Gold each {TRADE_RULES['tax_season']} from each of your Settlements by tier: "
                          + ", ".join(f"{k} {v['tax_income']}" for k, v in SETTLEMENTS.items() if v.get("tax_income")) + ".")
GLOSSARY["Trade Income"] = (f"Gold each {SEASONAL_ECONOMY['trade_season']} from each of your Trade Agreements: {TRADE_RULES['income_per_craft']} for each Craft you and "
                            "your Trade Partner have together.")
GLOSSARY["Holding Income"] = f"Gold each {SEASONAL_ECONOMY['holding_season']} from your Holdings. Holdings in your Hamlet pay it again in Fall."
GLOSSARY["Convert"] = f"A {ACTIONS['Convert']['domain']} action ({ACTIONS['Convert']['requires']}). {ACTIONS['Convert']['effect']}"
GLOSSARY["Destabilize"] = f"A {ACTIONS['Destabilize']['domain']} action: {ACTIONS['Destabilize']['effect'][0].lower()}{ACTIONS['Destabilize']['effect'][1:]}"   # Dec 18 2026
GLOSSARY["Spoils of War"] = ("When you win a Battle against another player, Extort " + (f"the losing Army's {SUPPLY_TERM}" if SPOILS_MODIFIED else "the Era's Army cost") + " from them. "
                             "Against Bandits, gain the Era's Army cost from the bank instead.")   # Dec 20 2026 (designer): both the Era's Army cost
# Words that hover / link to another entry's definition (board + wiki): the verb forms of Vassal (Dec 18 2026, designer)
GLOSSARY_POINTERS = {"Vassalize": "Vassal", "Vassalizes": "Vassal", "Vassalized": "Vassal", "Vassalization": "Vassal",
                     "Routs": "Rout", "Routed": "Rout"}
# glossary entries that stay plain text everywhere (board hover + wiki links): everyday words ("a Neutral hostile force")
HOVER_NOLINK = ["Neutral"]   # Dec 18 2026: the Public Order band keeps its entry, read from the Public Order table

# ── Keyword glossary: entries built from the data (so hovers/wiki stay in step with it) ──────────
import re
GLOSSARY.update({
    "Natural": f"A Holding property: it may be built in a Hamlet.",
    SUPPLY_TERM: ((f"Gold you pay each Winter for each Army you hold: the Era's Army {SUPPLY_TERM}, "
                   f"plus every {SUPPLY_TERM} +X and minus every {SUPPLY_TERM} -X that applies to it (never below 0 for that Army). "
                   f"Raising an Army pays the same up front. Settlements{_AND_INFRA} pay {UPKEEP_TERM} instead.")),
    UPKEEP_TERM: (f"Gold you pay each Winter for each of your Settlements by tier ({', '.join(_SETT_UPKEEP_LIST)})"
                  f"{', plus each active Infrastructure for each Settlement you Control and each Wonder once' if INFRA_ON else ''}. {UPKEEP_TERM} +X adds to the total, then {UPKEEP_TERM} -X lowers it, never below 0."),
    "Craft":   "Your trade value: the total of every effect that gives Craft +X. Your Craft and your Trade Partner's set the Trade Income of each Trade Agreement in Spring.",
    CHAIN_TERM: ("A Holding's " + CHAIN_TERM + " is the line of Holdings it builds from, usually running from a Raw Material "
                 "up to a Monument."),
    "Speed X":         f"An Army's movement in Territories per Prowess action. Base Speed is {RETINUES['Levy']['speed']}.",
    "Pursuit":   (f"A building you Build into a Settlement Ward, or into its {CHAIN_TERM} parent's Ward. Its effect applies while it's active."),
    "Retinue":   "A single unit within an Army, represented by a single die roll for Strikes, Saves, etc.",
    "At War":    f"Two players At War can't trade, and may Battle, Lay Siege on and Pillage each other. While At War with any player, Influence {AT_WAR_INFLUENCE}.",
    "Equipped":  "The weapon chosen for the Skirmish.",
})
for _k, _v in TIMERS.items():                      # Build Timer, Repair Timer, Truce Timer, …
    GLOSSARY.setdefault(_k, _v["tracks"])

# Unlock lists (Dec 20 2026, designer): "Unlocks A, B & C" reads as "Unlocks A; Unlocks B; Unlocks C" in every parser
# (holding_combat_tags -> board + combat sim, _unlockers -> the Tier glossary). A clause is split only when every item is gear the
# parsers know: a named weapon, ranged weapon, armour or Shield, "<Tier> Equipment / Weapons / armor / Tier", Ranged Weapons,
# Cavalry Weapons (never a bare "shields"). So "Wrought armor & shields", "<Retinue> for Muster" and "X with Y" keep their meaning.
def _unlock_item_ok(x):
    xl = re.sub(r"\*\*", "", x).strip().rstrip(".").strip().lower()
    names = [k for k in list(WEAPONS) + list(RANGED) + list(ARMORS) + list(SHIELDS) if k]
    if any(xl in (k.lower(), k.lower() + "s") for k in names): return True
    if xl in ("ranged weapons", "cavalry weapons", "leather armour", "leather armor"): return True   # a bare "shields" stays out: "Wrought armor & shields" = Wrought Shields
    tiers = "|".join(re.escape(t.lower()) for t in TIERS)
    return bool(re.fullmatch(rf"(?:{tiers})(?:\s+tier)?(?:\s+(?:equipment|weapons|armou?r))?", xl))
def expand_immune_lists(text):
    """Dec 20 2026: a clause "Immune A, B & C" reads as "Immune A; Immune B; Immune C" (each item a capitalised name)."""
    def one(cl):
        m = re.match(r"(\s*)(Immune)\s+(.+?)(\s*)$", cl, re.S)
        if not m: return cl
        items = [x for x in re.split(r"\s*,\s*(?:&\s*|and\s+)?|\s+&\s+|\s+and\s+", m.group(3)) if x.strip()]
        if len(items) < 2 or not all(re.fullmatch(r"[A-Z][\w']*(?: [A-Z][\w']*)*", x.strip()) for x in items): return cl
        return m.group(1) + "; ".join(f"{m.group(2)} {x.strip()}" for x in items) + m.group(4)
    return ";".join(one(c) for c in str(text or "").split(";"))
def expand_unlock_lists(text):
    def one(cl):
        m = re.match(r"(\s*)(Unlocks?)\s+(.+?)(\s*)$", cl, re.I | re.S)
        if not m: return cl
        items = [x for x in re.split(r"\s*,\s*(?:&\s*|and\s+)?|\s+&\s+|\s+and\s+", m.group(3)) if x.strip()]
        if len(items) < 2 or not all(_unlock_item_ok(x) for x in items): return cl
        return m.group(1) + "; ".join(f"{m.group(2)} {x.strip()}" for x in items) + m.group(4)
    return ";".join(one(c) for c in str(text or "").split(";"))
def _tier_items(src, t):
    if TIER_GEAR and src is SHIELDS: t = TIER_GEAR_SHIELD_FALLBACK.get(t, t)
    return [k for k, v in src.items() if k and v.get("tier") == t and k not in ITEM_TIER_DISPLAY and k not in WEAPON_2H_PROFILES]
def _unlockers(tier):
    """[(pursuit, {'weapons','armor','shield'})] from Pursuit text: 'Unlocks Cast Weapons', 'Unlock Wrought armor & shield',
    'Unlocks Forged Tier', 'Crafted Tier Unlocked' (a whole Tier = all three)."""
    out = []
    for n, d in NODES.items():
        for part in ("innate", "mastery"):
            t = expand_unlock_lists(re.sub(r"\*\*", "", d.get(part, "") or "")).lower(); tl = tier.lower(); c = set()
            if re.search(rf"unlocks?\s+{tl}\s+(tier\s+)?equipment|unlocks?\s+{tl}\s+tier(?!\s+weapons)|{tl}\s+tier\s+unlocked", t): c = {"weapons", "armor", "shield"}   # a whole Tier ("Unlocks Cast Equipment")
            else:
                if re.search(rf"unlocks?\s+{tl}\s+(tier\s+)?weapons", t): c.add("weapons")
                if re.search(rf"unlocks?\s+{tl}\s+armor", t): c.add("armor")
                if re.search(rf"unlocks?\s+{tl}\s+(armor\s+(&|and)\s+)?shields?", t): c.add("shield")
                if any(re.search(rf"unlocks?\s+{re.escape(k.lower())}\b", t) for k, v in SHIELDS.items() if k and v.get("tier") == tier): c.add("shield")
                if any(re.search(rf"unlocks?\s+{re.escape(k.lower())}\b", t) for k, v in ARMORS.items() if k and v.get("tier") == tier): c.add("armor")
            if c: out.append((n + ("" if part == "innate" else " (Mastery)"), c))
    return out
def _ulabel(c):
    return "all" if len(c) == 3 else " & ".join(x for x in ("weapons", "armor", "shield") if x in c)
for _t in TIERS:
    _d = TIER_DISPLAY.get(_t, _t)
    _parts = [(lab, _tier_items(src, _t)) for lab, src in
              (("Weapons", WEAPONS), ("Ranged", RANGED), ("Armor", ARMORS), ("Shield", SHIELDS))]
    _u = _unlockers(_t)
    GLOSSARY.setdefault(_d, f"{_d} equipment tier. " + "; ".join(f"{lab}: {', '.join(xs)}" for lab, xs in _parts if xs) + ".")   # effect only: no source list (Nov 27 2026)
for _lbl in sorted(set(ITEM_TIER_DISPLAY.values())):           # label-only tiers (e.g. Gunpowder)
    _its = [k for k, v in ITEM_TIER_DISPLAY.items() if v == _lbl]
    _req = sorted({r for k in _its for src in (WEAPONS, RANGED, SHIELDS, ARMORS) for r in ((src.get(k) or {}).get("requires") or [])})
    GLOSSARY.setdefault(_lbl, f"{_lbl} equipment: {', '.join(_its)}.")
GLOSSARY.setdefault("Ranged Weapons", "Ranged weapons: " + ", ".join(
    f"{k} ({display_tier(v.get('tier'), k)})" for k, v in RANGED.items()) + ".")
GLOSSARY["Root"] = (f"A Holding with no {CHAIN_TERM} requirement: you may start it without controlling a parent. "
                    f"If it names a {CHAIN_TERM} parent, it may still share that Holding's Settlement Ward.")
GLOSSARY["Domain Point"] = (GLOSSARY["Domain Point"].replace("{DOMAIN_POINTS_PER_TURN}", str(DOMAIN_POINTS_PER_TURN))
                            + (" From the first turn of the Zenith Era on, you no longer gain Domain Points and skip this step." if SHORT_GAME_YEARS else   # Dec 29 2026 (designer's rulebook edit): same turns as the cap, DOMAIN_MAX gained by then
                               f" You gain none once you have gained {DOMAIN_MAX}, once the Season count is at {RENOWN_MAX}, or while every Domain is at its maximum."))

# ── Glossary categories: one ordering shared by the rules docx ({{GLOSSARY:Category}}), wiki and board ──
# Constant-keyed terms use their constants.
# ── Glossary: turn, war, economy and empire terms (after ERAS, SEASONS, SETTLEMENTS, INFRA_TIERS) ──
_TRACK_TERM = "Year" if YEAR_TRACK else "Season count"   # Dec 16 2026: the 10-year game's track
GLOSSARY.update({
    "Season count":    (f"How many Seasons the game has run: it starts at {ERAS['Founding']['renown']} and rises {RENOWN_PER_TURN} each Rest Phase, as the Season advances, up to {RENOWN_MAX}; it sets the Era ("
                        + ", ".join(f"{k} at Season {v['renown']}" for k, v in ERAS.items() if v["renown"] > 1) + ")."),   # Dec 7 2026: was the "Renown" track
    "Era":             f"The stage of the game, set by the {_TRACK_TERM}: {', '.join(ERAS)}. It sets Envoys, Influence and other limits.",
    "Season":          f"{', '.join(SEASONS)}: one per turn, each with its own effect; the Rest Phase advances it.",
    "Empire Phase":    f"The first phase of the turn: Timers, Effects, Build, the Season (income; in Winter, {SUPPLY_TERM} and {UPKEEP_TERM}), Bandits, Influence and Envoys, then Public Order.",
    "Envoy Phase":     "Every player sends their Envoys; after one Forum they are voted on without talking, then resolved Domain by Domain.",
    "Rest Phase":      ("The end of the turn: discard unused Envoys and Influence, regain Endurance, Sally Forth, Intercept, advance the Season (" + ("a new Year begins in Spring" if YEAR_TRACK else "and the Season count") + "), gain a Domain Point, pass the Host."),
    "Treasury":        "The gold you Control.",
    "Insolvent":       (f"Your Treasury is below 0 at the end of the Season step. Your Public Order is set to {PO_MIN}. An effect that stops it going that low doesn't prevent this; it applies again in the Public Order step. "
                        "While your Treasury is below 0, you can't spend gold (no actions with a gold cost) or be Extorted, and Revenue pays the debt first."),   # Dec 24 2026 (designer): sets off Rebellious; was: Disband Armies, then Infrastructure Shuttered, Build Timers halted, Doubt +1 an Empire Phase, and Bankrupt with nothing left to cut
    "Trade Agreement": "A Treaty that lets two players trade. While both can trade, each gets Trade Income each Spring.",
    "Trade Partner":   "A player you have a Trade Agreement with and can trade with.",
    "Settlement":      ("A Village, Town, City or Metropolis. It earns Tax Income and pays " + UPKEEP_TERM + " each Winter, holds" + (" Holdings in its Wards, "
                        "a Muster Limit, and a Reach over the land around it.")),
    "Hamlet":          f"Your capital's farmland, placed at setup: {SETTLEMENTS.get('Hamlet', {}).get('wards', 0)} Wards for Natural Holdings only; no Tax Income, {UPKEEP_TERM}, Reach or Muster Limit. It isn't a Settlement: whoever Controls your capital Controls your Hamlet.",
    "Army":            f"Retinues on the map under your Control. Armies Move, Battle and Lay Siege, and pay {SUPPLY_TERM} each Winter.",
    "Infrastructure":  (f"An empire-wide building that applies to every Settlement you have. {len(INFRA_TIERS)} tiers, {INFRA_TIERS[0]} "
                        f"to {INFRA_TIERS[-1]}; each needs one active Infrastructure of the tier below."),
    "Wonder":          "Wondrous-tier Infrastructure, one per game. Several players may build the same Wonder; the first to finish takes it.",
    "Damaged":         f"A Holding{_OR_INFRA} hit by Raze, Sack or Bandits: it has no effect{f' and pays no {UPKEEP_TERM}' if INFRA_ON else ''} until Repaired.",
    "Lay Siege":       "A Prowess action: an Army moves to end Adjacent to an at-war Settlement or one of its Wards, starting its Siege Timer" + (" or joining a Siege that you or an ally has there" if SIEGE_JOIN else "") + ".",
    "Capture":         f"When a Siege resolves in your favor: set a Capture Timer; when it resolves, the Settlement comes under your Control, its previous controller gains Doubt +{CONQUEST_DOUBT} and you gain Doubt +{CONQUEST_ATTACKER_DOUBT}.",   # Dec 20 2026 (designer)
    "Sack":            (f"When a Siege resolves in your favor: Raze the top-most Holding of each Ward (not with Immune Raze), Extort {SACK_EXTORT_PER_TIER} per "
                        "Settlement tier and reduce it one tier (a Village is Destroyed instead; a capital stays a Town). Its controller "
                        f"gains Doubt +{CONQUEST_DOUBT} and it removes one Ward of your choice and its Holdings. Set a Sack Timer "
                        f"{TIMERS['Sack Timer']['default']}: until it resolves the Settlement can't be besieged again. Your Army gains "
                        "Blocked and Strained."),   # Dec 23 2026 (designer): was Strained and unable to Move until the Sack Timer resolved
    "Pillage":         ("A Prowess action: while your Army stays in the Reach of an at-war Settlement, it Extorts that "
                        "Settlement's Holding Income each Season, gaining Strained each time, until it Battles, Lays Siege or Marches."),   # Dec 20 2026: "paying no Supply" removed (Supply dropped from the action Dec 19)
})

GLOSSARY_CATEGORIES = [
    ('Reading the Rules', ['Targeting you', 'Perform', 'Resolve', 'Cost / Pay', 'Unmodified roll', 'Modified roll', PIVOTAL, 'Immune [keyword]', 'Negate [keyword]']),
    ('Turn & Phases', ['Host', 'Era', 'Season', 'Empire Phase', 'Council Phase', 'Envoy Phase', 'Forum', 'Intrigue Phase', 'Tally Phase',
                       'Rest Phase']),
    ('Envoys & Voting', ['Influence', 'Authority X', 'Envoy', 'Personal Envoy', 'Council Envoy', 'Vote', 'Support X', 'Oppose X',
                         'Max Influence', '[Domain] Authority +X', '[Domain] Max Influence +X', 'Abstain', 'Net Influence', 'Condemned', 'Failed', 'Passed', 'Endorsed', EXPOSED + ' X', BOLSTERED + ' X', PREPARED + ' [Action] X', INDUSTRY_OF_PEACE]),
    ('Domains & Scoring', ['Season count', 'Domain', 'Domain Point', 'Standing', 'Renown']),
    ('Actions', ['Muster', 'Build', 'Improve', 'Repair', 'Settle', 'Expand', 'Move', 'Diplomacy', 'Convert', 'Destabilize']),
    ('Treaties', ['Treaty', 'Alliance', 'Vassal', 'Suzerain']),
    ('War', ['At War', 'Lay Siege', 'Siege', 'Capture', 'Sack', 'Pillage', 'Spoils of War', 'Sally Forth']),
    # Nov 28 2026: split; the Public Order bands and modifiers (PO_GLOSS_TERMS) live in the Public Order tables, not the glossary lists
    ('Public Order', ['Public Order', 'Faith X', 'Doubt X', 'Wavering Devotion']),
    ('Treasury & Trade', ['Treasury', 'Trade Income', 'Holding Income', 'Tax Income', 'Tax +X', SUPPLY_TERM, UPKEEP_TERM, 'Insolvent', 'Extort X', 'Recoup X',
                          'Trade Agreement', 'Trade Partner', 'Craft', 'Can Trade']),
    ('Settlements & Holdings', ['Settlement', 'Hamlet', 'Settlement Ward', 'Pursuit', 'Root', 'Natural', 'Monument', CHAIN_TERM,
                                CHAIN_TERM + " X", 'Infrastructure', 'Wonder', 'Damaged']),
    ('Timers', list(TIMERS)),
    ('Map & Range', ['Realm', 'Territory', 'Range X', 'Adjacent', 'Reach X', 'Reach +X', 'Contested', 'Border', 'Body of Water']),
    ('World', ['Bandit', 'Outlaw Country', 'Wild Outlaw Country']),
    ('Army States', ['Army', 'Retinue', 'Garrison', 'Speed X', 'Presence', 'Blocked', 'Strained']),
    ('Holding Keywords', list(HOLDING_KEYWORDS)),
    ('Battle Structure', ['Battle', 'Skirmish', 'Attacker / Defender', 'Seize the Initiative', 'Tactic', 'Field', 'Casualty', 'Initiative', BLUNDER, 'Strike', 'to-Strike number', 'AP', 'Save', 'Endurance', 'Fatigued', FATIGUE_TOKEN, 'Morale', 'Panic check', 'Fear', 'Fear check', 'Rout', 'Fall Back']),
    # Nov 28 2026: the combat keywords split by where they come from. Equipment Keywords: printed on weapons, shields and armour.
    # Loadout Unlocks: gained from Holdings — what an Army may carry, and the combat keywords only Holdings give.
    ('Equipment Keywords', ['Equipped', STEADY, UNWIELDY, TWO_H, ONE_SHOT, RANGED_KW, DEADLY, CLEAVE, UNSTOPPABLE, DESTROY_SHIELD, 'Hook X',
                            PARRY, CRUDE, MINUS_1_TBH, 'Hardened X', ARTICULATED]),   # PONDEROUS commented out Nov 28 2026: on no shield, no definition
    ('Loadout Unlocks', [RANGER, ADVANCED_RANGER, FLORENTINE, SECOND_VOLLEY, GUIGE_STRAP, 'Buckler with 2H', 'Shield Initiative',
                         RIPOSTE, RECOVER, ENDURING, 'Phalanx X', GUSSETED, POISON, SERRATED, WEDGE, NIMBLE, DRILLED]),
    ('Equipment Tiers', [k for k in map(str, GLOSSARY) if k.split()[0] in {display_tier(x) for x in TIERS} | (set(globals().get("ITEM_TIER_DISPLAY", {}).values()) - {RANGED_KW}) or k == "Ranged Weapons"]),
]

# ── WIKI_NOLINK: glossary terms that read as everyday words; the wiki never auto-links them in prose ──
# (they keep their glossary entry; link them by hand if a sentence needs it)
WIKI_NOLINK = ["Adjacent", "Perform", "Save", "Field"] + HOVER_NOLINK

# ── GLOSSARY_SEE: glossary terms whose full rule lives in the rules prose ──
# The rules-doc / wiki glossary tables print the term's first sentence + "See <rule> (<section>)" instead of
# repeating the rule; GLOSSARY keeps the full text for cards, board tooltips and {{TERM:}}/{{DEF:}}.
# Value = anchor id: a {{RULE:id}} marker in the rules md, or a heading slug ("council-phase").
# A (short text, anchor) tuple overrides the first-sentence default. Checked by
# `rule_numbers.py <rules.md> --check` and gen_settlement_board --check-rules. The {{RULE:}} anchors live in
# RULES_push_simple.md.
GLOSSARY_SEE = {
    'Host': 'host',
    'Influence': 'influence', 'Envoy': 'sending-an-envoy',
    'Council Phase': 'council-phase', 'Council Envoy': 'council-envoy', 'Intrigue Phase': 'intrigue', 'Tally Phase': 'tally',
    'Vote': 'vote', 'Support X': 'vote', 'Oppose X': 'vote', 'Abstain': 'vote',
    **{t: 'envoy-resolution-table' for t in ('Net Influence', 'Condemned', 'Failed', 'Passed', 'Endorsed')},
    'Season count': 'season-count', 'Domain': 'domain-standings', 'Domain Point': 'domain-standings',
    'Standing': 'domain-standings', 'Renown': 'how-to-win-renown',
    'Settle': 'industry-actions', 'Expand': 'industry-actions', 'Build': 'industry-actions',
    'Improve': 'industry-actions', 'Repair': 'industry-actions',
    'Muster': 'prowess-actions', 'Move': 'prowess-actions',
    'Diplomacy': 'diplomacy-actions',
    'Treaty': 'treaties-alliances', 'Alliance': 'treaties-alliances', 'Vassal': 'vassalization', 'Suzerain': 'vassalization',
    'Public Order': 'public-order', 'Faith X': 'public-order', 'Doubt X': 'public-order',
    SUPPLY_TERM: 'treasury-upkeep', UPKEEP_TERM: 'treasury-upkeep', 'Craft': 'who-can-trade', 'Can Trade': 'who-can-trade',
    'War Weariness': 'public-order-modifiers',
    'Settlement Ward': 'settlement-wards', CHAIN_TERM: 'mastery-chain', CHAIN_TERM + " X": 'mastery-chain',
    'Root': 'root', 'Garrison': 'garrisons', 'Max Influence': 'resolving-an-envoy', PREPARED + ' [Action] X': 'envoy-resolution-table',
    '[Domain] Authority +X': 'domain-standings', '[Domain] Max Influence +X': 'domain-standings',
    **{t: 'timers' for t in TIMERS},
    **{t: 'territory-terrain' for t in ('Territory', 'Border', 'Contested', 'Range X', 'Adjacent')},
    'Reach X': 'settlement-reach',
    'Reach +X': 'settlement-reach',
    **({'Bandit': 'bandits', 'Outlaw Country': 'outlaw-country', 'Wild Outlaw Country': 'outlaw-country'} if BANDIT_OPTIONS["bandits"] else {}), 'Siege': 'siege-warfare',   # Dec 21 2026: no Bandits chapter with Bandits off
    'Speed X': 'speed', 'Presence': 'rule-commanding-presence', 'Wavering Devotion': 'rule-wavering-devotion', INDUSTRY_OF_PEACE: 'rule-' + INDUSTRY_OF_PEACE.lower().replace(' ', '-'), 'Blocked': 'blocked-armies',
    'Skirmish': 'the-skirmish-steps', 'Seize the Initiative': 'seize', 'Tactic': 'tactic-matrix', 'Field': 'form-line',
    'Initiative': 'initiative', BLUNDER: 'initiative', 'Strike': 'strike', 'to-Strike number': 'strike',
    'Save': 'defend', 'Panic check': 'panic', 'Endurance': 'fatigue', 'Fatigued': 'fatigue', FATIGUE_TOKEN: 'fatigue',
    'Rout': 'end-skirmish',
    'Era': 'game-structure', 'Season': 'seasons', 'Empire Phase': 'empire-phase', 'Envoy Phase': 'envoy-phase',
    'Rest Phase': 'rest-phase', 'Treasury': 'treasury-upkeep', 'Insolvent': 'insolvency',
    'Trade Agreement': 'who-can-trade', 'Trade Partner': 'who-can-trade',
    'Settlement': 'settlements', 'Hamlet': 'your-capital', **({'Infrastructure': 'infrastructure', 'Wonder': 'infrastructure'} if INFRA_ON else {}),
    'Army': 'armies-overview', 'Lay Siege': 'beginning-a-siege', 'Capture': 'resolving-a-siege', 'Sack': 'resolving-a-siege',
    'Pillage': 'prowess-actions',
}
# YEAR_TRACK (Dec 16 2026, designer): the glossary's track entry reads "Year" in the 10-year game (anchor stays season-count)
if YEAR_TRACK:
    GLOSSARY["Year"] = (f"The game lasts {GAME_YEARS} Years of {SEASONS_PER_YEAR} Seasons; Year 1 is the starting Year set for the Age at Setup, and a "
                        f"new Year begins each {AGE_YEAR_SEASON}. The Year sets the Era ("
                        + ", ".join(f"{k} in Year {v['year']}" for k, v in ERAS.items() if v["year"] > 1)
                        + f"); the game ends after Winter of Year {GAME_YEARS}.")
    GLOSSARY.pop("Season count", None)
    GLOSSARY_CATEGORIES = [(c, ["Year" if t == "Season count" else t for t in ts]) for c, ts in GLOSSARY_CATEGORIES]
    GLOSSARY_SEE["Year"] = GLOSSARY_SEE.pop("Season count")


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 14 · AI PLAYERS
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── AI PLAYERS (draft) ───────────────────────────────────────────────────────
# Decision priorities shared by every AI player, highest first. A culture changes HOW a priority is met
# (its Domains, actions, Monuments), not the order. Read by the board's bot seats and the headless simulator.
AI_DOMAIN_POINTS = ("Spend Domain Points one Standing at a time, toward whatever the next priority needs. "
                    "Any culture may take Rising Industry if a priority needs it.")
AI_PRIORITIES = [
    ("economy",    "Be cash positive until next Winter: build income, cut upkeep, or spend less — in the culture's own ways."),
    ("bandits",    "Manage Bandits: build Cunning Holdings, Armies, Walls and modifiers against them; weighted by the local threat."),
    ("faith",      "Keep Public Order above the bands that hurt the plan (AI_FAITH_AVOID)."),
    ("diplomacy",  "Treat with like-minded cultures (AI_DIPLOMACY by Domain)."),
    ("holdings",   "Build the Holdings the priorities above (and Monuments / Renown below) need."),
    ("infra",      "Build Infrastructure that helps those priorities."),
    ("monuments",  "Build up toward the culture's Monuments."),
    ("edicts",     "Act toward Renown (e.g. Declare War to Vassalize)."),
]
# Public Order band (PO_BANDS key) to stay above, and when: always, or only while that band's effect matters to the plan
AI_FAITH_AVOID = [
    (-10, "always"),
    (-8,  "economy"),      # Impoverished: Upkeep +X — avoid when it keeps the economy priority met
    (-6,  "speed"),        # Aimless: Speed — when the plan needs Armies to move
    (-4,  "influence"),    # Indecisive: Influence — when the plan needs Influence
    (-2,  "battle"),       # Shaken — before Battle actions
]
# How each Domain meets a priority (a culture with several Domains uses all of its Domains' ways). Tags the AI scores:
#   holding_income  Build Holdings that make gold          trade          Trade Agreements, trade Holdings
#   infra_upkeep    Holdings that cut Infrastructure upkeep army_upkeep   Holdings with Upkeep -N (Armies)
#   bandit_hunt     Armies hunting Bandit Camps             battle         winning Battles / Declare War
#   pillage         Pillage                                 sack           Lay Siege to (sack / capture) Settlements
#   extort          Cunning actions and Extort Holdings     damage         Raze / Sabotage / Intercept / Destabilize
#   hamlet_income   basic (root) Holdings that make gold    tithe          Tithe
#   low_costs       low-upkeep builds
#   po_cheap        raise Public Order as high as it goes, only through cheap means (low upkeep or paying Holdings)
#   po_saints       raise it to the maximum (Living Saints Edict)   po_above_rivals  keep it above every rival's
#   martial_lowers  war, Moves and Pillage to drag rivals down       cunning_lowers   Cunning actions against rivals
#   war_lowers      war and Doubt actions to lower others'          po_control       Piety actions as leverage on others
#   po_insulate     Holdings that shield you from Doubt
#   walls           Walls (Improve)                         ignore_siege   Holdings against Sieges (Office of Works)
#   equip_armies    combat Holdings for better-equipped Armies   train / basic_armies  Muster
#   harness         Bandit Holdings and Foster Rebellion
AI_STYLE = {
    "economy": {
        "Industry": ["holding_income", "trade", "infra_upkeep", "army_upkeep"],
        "Prowess":  ["bandit_hunt", "army_upkeep", "battle", "pillage", "holding_income", "sack", "infra_upkeep"],
        "Cunning":  ["extort", "damage", "holding_income", "trade"],
        "Piety":    ["hamlet_income", "tithe", "trade", "low_costs", "infra_upkeep"],
    },
    "faith": {
        "Industry": ["po_cheap"],
        "Prowess":  ["po_above_rivals", "martial_lowers"],
        "Piety":    ["po_saints", "po_control"],
        "Cunning":  ["po_above_rivals", "cunning_lowers", "po_insulate"],
    },
    "bandits": {
        "Industry": ["walls", "ignore_siege", "equip_armies"],
        "Prowess":  ["train", "bandit_hunt"],
        "Cunning":  ["harness"],
        "Piety":    ["walls", "basic_armies"],
    },
}
# Archetype (AI_TEMPERAMENT pace + style → CULTURES[...]["archetype"]) in the AI loop — DRAFT weights, tune freely.
# Fighting, Cunning and Piety turned on rivals live in AI_TEMPERAMENT (war, fights, bandits, cunning_harm, piety_harm), so the
# style words no longer weight them (Nov 24 2026: Aggro's battle / pillage / sack / bandit_hunt / martial_lowers, Tempo's
# damage / cunning_lowers / extort and Control's po_control tags were removed so nothing counts twice).
#   prio: × a priority's value · tags: × an action carrying that style tag · reserve: gold kept back when planning
#   lead: × actions in the culture's lead Domain · need_amp: × the most-needed of economy / faith / bandits · vote: × Influence spent
AI_ARCHETYPE = {
    # pace
    "Pure":      {"lead": 1.3},                                                     # leans on its one Domain
    "Sustained": {"reserve": 4000, "tags": {"low_costs": 1.3}},                     # steady: low upkeep, a cash cushion
    "Fluid":     {"need_amp": 1.4},                                                 # follows whatever is most pressing
    "Scaling":   {"prio": {"holdings": 1.3, "infra": 1.3, "monuments": 1.3, "economy": 0.9}},   # invests now, pays later
    # style
    "Engine":    {"prio": {"economy": 1.2, "holdings": 1.3, "infra": 1.2}},
    "Aggro":     {},                                                                # fighting: AI_TEMPERAMENT war / fights / bandits
    "Tempo":     {"prio": {"bandits": 1.1}},
    "Control":   {"prio": {"faith": 1.2, "diplomacy": 1.2}, "vote": 1.5},
}
# Gold per turn a bot treats as equal to 1 Public Order per turn when weighing Holdings (Doubt +1 costs this much, Faith +1
# is worth it). DRAFT — tune with the simulator.
AI_PO_GOLD = 800
# Mustering: the best Retinue and gear unlocked; an offensive Army takes a 2H weapon, a defensive one a 1H weapon and a Shield
AI_MUSTER = {"offensive_when": "Prowess culture or at war", "offensive": "2H", "defensive": "1H + Shield"}
# Diplomacy temperament by Domain; a culture with several Domains mixes them
AI_DIPLOMACY = {
    "Prowess":  "Military Alliances with Prowess players, or anyone who helps the economy or faith priorities; "
                "Declare War on militarily weaker empires.",
    "Industry": "Trade with everyone.",
    "Piety":    "Trade readily.",
    "Cunning":  "Opportunist: works the others' deals and changes sides whenever it is placed to benefit.",
}

# ── AI_TEMPERAMENT (DRAFT, Nov 24 2026 — for review; the AI doesn't read it yet) ──────────────────────────────────
# Each culture's personality, read from worldbuilding/renown_worldlore.py (CULTURES identity, CULTURE_AXES, REPUTATION).
# It shapes who an AI seat treats as a foe or a friend and how it uses its power — not which Edicts it chases.
# AI_TEMPERAMENT_OPTIONS lists every value each attribute can take; edit the cultures below using those values.

AI_TEMPERAMENT_OPTIONS = {
    # ---- numbers: 0 (never / none) to 5 (always / most) ----
    "war":          "0–5   how readily it starts wars",
    "cunning_harm": "0–5   how often it turns Cunning actions on rivals (vs. using them for itself, or not at all)",
    "piety_harm":   "0–5   how often it turns Piety actions on rivals (vs. its own Public Order or its allies)",
    "generosity":   "0–5   how much it helps allies and friends: Faith, gold, joining their defensive wars",
    "grudge":       "0–5   how long it remembers harm done to it, and how hard it pays it back",
    "kingbreak":    "0–5   how strongly it moves against the leader — scaled by how friendly it is with them; "
                    "an ally feeds the leader instead",
    "spread":       "0–2   how far one seat may roll from these values (0 = every seat of this culture plays alike)",

    # ---- targets: a list, in order of preference (any number of these) ----
    "targets": {
        "soft_capital": "the capital it can most likely Capture (Vassalize): its defenders, distance and Siege Timer; it declares, marches on that capital and its Tribute asks no Pact",
        "weaker":     "players with smaller Armies",
        "in_the_way": "neighbors it borders",
        "aggressor":  "whoever attacks or harasses others — it polices",
        "faithless":  "clearly less devout (Piety 2+ below its own); Cunning cultures without Piety",
        "leader":     "the runaway player",
        "rich":       "the largest Treasury or Trade Income",
        "refusers":   "players who turned away its Missionaries",
        "opportune":  "whichever side of a war pays",
    },
    # ---- one value each ----
    "fights": {
        "battle":  "pitched Battles",
        "siege":   "Lay Siege to Settlements",
        "raid":    "Pillage, Intercept Caravan, Sabotage; avoids pitched Battle",
        "defend":  "fights only at home",
        "proxy":   "others fight for it: alliances, Sabotage, bought force",
    },
    "troops": {   # a list, in order of preference: the Retinues it raises and works toward (names as players see them)
        "Levies":        "the basic troops every player starts with",
        "Warriors":      "warlord troops (Coliseum; only Rising Prowess)",
        "Men-at-Arms":   "the professional army (War College)",
        "Marines":       "seafaring troops (Ropewalk)",
        "White Princes": "the holy royal order (Sacred Preceptory)",
        "any":           "whatever is strongest that it has unlocked",
    },
    "troops_try":   "optional list: other troops a seat tries first in some games (same names as troops)",   # Dec 10 2026 (designer): Kraghs / Vorghith experiment with Prowess builds
    "try_share":    "0–1   the share of games a seat puts troops_try ahead of troops (default 0.5)",
    "threat_mon":   "optional list: Monuments or Holdings whose chain a seat puts first once it is threatened (At War, a stronger Prowess neighbor, Bandits at home), worked in order",
    "mon_prefer":   "optional list: Monuments a seat works toward first, in this order, when they are open to it",
    "mon_avoid":    "optional list: Monuments a seat leaves out of its plan while it has anything else to build toward",
    "bandits": {
        "hunt":    "attacks Bandit Camps for Spoils of War",
        "police":  "attacks camps that threaten anyone nearby",
        "harness": "Foster Rebellion, Outlaw Rookery: turns Bandits on rivals",
        "wall":    "Walls and Garrisons; fights them only at home",
    },
    "cunning": {
        "chaos":     "Cunning actions on everyone",
        "profit":    "Intercept Caravan, Extort: for the gold",
        "influence": "votes, treaties, Studium Generale",
        "punish":    "only on those who crossed it",
        "none":      "doesn't use Cunning",
    },
    "piety": {
        "convert":  "Doubt on rivals, Convert",
        "crusade":  "Sacred War",
        "insulate": "keeps its own Public Order high",
        "ally":     "Faith to its allies",
        "none":     "doesn't use Piety",
    },
    "pace": {   # the archetype's first word: how it builds up (weights in AI_ARCHETYPE)
        "Pure":      "leans on its one lead Domain",
        "Sustained": "steady: keeps a gold cushion, favors low upkeep",
        "Fluid":     "follows whatever is most pressing: economy, faith or Bandits",
        "Scaling":   "invests now in Holdings, Infrastructure and Monuments, pays later",
    },
    "style": {  # the archetype's second word: what it puts first (weights in AI_ARCHETYPE)
        "Engine":    "economy and Holdings first",
        "Aggro":     "its fighting is set by war / fights / bandits above",
        "Tempo":     "keeps Bandits answered; its Cunning is set by cunning / cunning_harm above",
        "Control":   "faith and diplomacy first, spends more Influence on votes",
    },
    "trade": {
        "all":     "trades with everyone",
        "friends": "only with allies and friends",
        "cartel":  "with everyone, but squeezes rivals",
        "insular": "little trade",
    },
    # ---- likes / dislikes: starting relations — a list of culture names and / or the groups below ----
    #      a named culture counts most, then "same" / "different", then "all"; a named culture overrides a group
    "likes":    "cultures it starts friendly with",
    "dislikes": "cultures it starts hostile to",
    "groups": {
        "all":       "every other culture",
        "same":      "cultures that share at least one Domain with it",
        "different": "cultures that share no Domain with it",
    },
}

AI_TEMPERAMENT = {

    # ==================== pure cultures ====================
    "Kraghs": {
        "lore":         "glory-or-death warbands of the fractured wastes; perpetually at war",
        "pace":         "Pure",
        "style":        "Aggro",
        "war":          5,
        "targets":      ["soft_capital", "weaker", "in_the_way"],
        "fights":       "battle",
        "troops":       ["Warriors"],
        "troops_try":   ["Men-at-Arms"],   # Dec 10 2026 (designer): experiment with Prowess builds (War College -> Ministry)
        "try_share":    0.7,   # Dec 10 2026 (designer): Men-at-Arms first 70/30 (sims: 41% first vs 12%)
        "bandits":      "hunt",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "none",
        "piety_harm":   1,
        "trade":        "friends",
        "generosity":   2,
        "grudge":       4,
        "kingbreak":    4,
        "spread":       1,
        "likes":        ["Drakteni", "Sarkopekt"],
        "dislikes":     ["different"],
    },
    "Ithiss": {
        "lore":         "anarchic criminal brotherhoods; the game with no rules",
        "pace":         "Pure",
        "style":        "Tempo",
        "war":          1,
        "targets":      ["rich", "leader"],
        "fights":       "raid",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "harness",
        "cunning":      "chaos",
        "cunning_harm": 5,
        "piety":        "none",
        "piety_harm":   0,
        "trade":        "cartel",
        "generosity":   1,
        "grudge":       2,
        "kingbreak":    3,
        "spread":       2,
        "likes":        ["Prezish"],
        "dislikes":     ["all"],
        "mon_prefer":   ["Thieves' Guild", "Black Hold", "Serfdom", "Ossuary Crypt"],   # Dec 10 2026 (designer): better Cunning choices
        "mon_avoid":    ["Outlaw Rookery", "Whispering Undercroft"],                     # (sims: no payoff past their own Edict)
    },
    "Trusteki": {
        "lore":         "insular craft republic; cooperative, the virtue is progress and mastery",
        "threat_mon":   ["Coliseum", "Office of Works", "Court Armoury", "College of Arms", "Advanced Blast Furnace"],   # Dec 11 2026 (designer): threatened Trusteki build Office of Works, then "towards Warriors, Advanced Blast Furnace, Court Armoury, or the shield / armor monument"; order is the AI's
        "pace":         "Pure",
        "style":        "Engine",
        "war":          0,
        "targets":      ["aggressor"],
        "fights":       "defend",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "wall",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "insulate",
        "piety_harm":   0,
        "trade":        "all",
        "generosity":   5,
        "grudge":       2,
        "kingbreak":    1,
        "spread":       0,
        "likes":        ["all"],
        "dislikes":     ["Kraghs", "Vorghith"],
    },
    "Lenavorites": {
        "lore":         "orders of worship: administrators, missionaries, the Inquisition",
        "pace":         "Pure",
        "style":        "Control",
        "war":          1,
        "targets":      ["faithless"],
        "fights":       "defend",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "wall",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "convert",
        "piety_harm":   1,   # Dec 10 2026 (designer): free up actions (was 3: Send Missionaries ~20% of actions, no measurable effect)
        "trade":        "friends",
        "generosity":   3,
        "grudge":       3,
        "kingbreak":    2,
        "spread":       1,
        "likes":        ["same"],
        "dislikes":     ["Shassolin", "Ossensteins", "Ithiss"],
        "threat_mon":   ["Sacristy Redoubt"],   # Dec 10 2026 (designer): "If they're being threatened they need to use the Sacristy Redoubt"
    },

    # ==================== pairs ====================
    "Belvareth": {
        "lore":         "crusader order of the Lost Woods; protector and slaughterer; retreat and doubt are taboo",
        "pace":         "Sustained",
        "style":        "Tempo",
        "war":          4,
        "targets":      ["faithless", "in_the_way"],
        "fights":       "battle",
        "troops":       ["White Princes"],
        "bandits":      "hunt",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "crusade",
        "piety_harm":   3,
        "trade":        "friends",
        "generosity":   1,
        "grudge":       5,
        "kingbreak":    3,
        "spread":       1,
        "likes":        ["Lenavorites"],
        "dislikes":     ["Kraghs", "Shassolin", "Ithiss"],
    },
    "Vorghith": {
        "lore":         "guerrilla warbands; bleed enemies by raids and economic strangulation, evade pitched battle",
        "pace":         "Fluid",
        "style":        "Aggro",
        "war":          4,
        "targets":      ["soft_capital", "rich", "weaker", "leader"],
        "fights":       "raid",
        "troops":       ["Warriors"],
        "troops_try":   ["Men-at-Arms"],   # Dec 10 2026 (designer): experiment with Prowess builds (War College -> Ministry)
        "bandits":      "harness",
        "cunning":      "chaos",
        "cunning_harm": 4,
        "piety":        "none",
        "piety_harm":   0,
        "trade":        "insular",
        "generosity":   1,
        "grudge":       3,
        "kingbreak":    4,
        "spread":       1,
        "likes":        ["Ithiss"],
        "dislikes":     ["all"],
    },
    "Drakteni": {
        "lore":         "youngest culture; their craft is conquest; siegemasters, a professional army",
        "pace":         "Scaling",
        "style":        "Aggro",
        "war":          5,
        "targets":      ["soft_capital", "in_the_way", "weaker"],
        "fights":       "siege",
        "troops":       ["Men-at-Arms", "Marines"],
        "bandits":      "hunt",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "none",
        "piety_harm":   0,
        "trade":        "all",
        "generosity":   2,
        "grudge":       3,
        "kingbreak":    5,
        "spread":       1,
        "likes":        ["Trusteki", "Sarkopekt"],
        "dislikes":     ["Vorghith"],
    },
    "Prezish": {
        "lore":         "pirates, brokers, money-lenders; the trade cartel that corners supply",
        "pace":         "Sustained",
        "style":        "Engine",
        "war":          0,
        "targets":      ["rich", "leader"],
        "fights":       "proxy",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "harness",
        "cunning":      "profit",
        "cunning_harm": 3,
        "piety":        "none",
        "piety_harm":   0,
        "trade":        "cartel",
        "generosity":   1,
        "grudge":       5,
        "kingbreak":    1,
        "spread":       1,
        "likes":        ["Ithiss", "Ossensteins"],
        "dislikes":     ["Voldrastel"],
    },
    "Shassolin": {
        "lore":         "false-religion missionaries; settlements that refuse them find curses",
        "pace":         "Sustained",
        "style":        "Control",
        "war":          0,
        "targets":      ["refusers", "faithless"],
        "fights":       "proxy",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "harness",
        "cunning":      "punish",
        "cunning_harm": 3,
        "piety":        "convert",
        "piety_harm":   4,
        "trade":        "friends",
        "generosity":   2,
        "grudge":       4,
        "kingbreak":    2,
        "spread":       1,
        "likes":        ["Ossensteins"],
        "dislikes":     ["Lenavorites", "Voldrastel"],
    },
    "Madekites": {
        "lore":         "sacred cathedral-builders; labour as devotion; fortress-cathedrals, insular",
        "pace":         "Scaling",
        "style":        "Control",
        "war":          0,
        "targets":      ["aggressor"],
        "fights":       "defend",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "wall",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "insulate",
        "piety_harm":   1,
        "trade":        "all",
        "generosity":   3,
        "grudge":       2,
        "kingbreak":    1,
        "spread":       1,
        "likes":        ["Lenavorites", "Trusteki"],
        "dislikes":     ["Vorghith", "Ithiss"],
    },

    # ==================== triples ====================
    "Cailendroffs": {
        "lore":         "court-in-exile of the true king; a final crusade to reunite the Kraghs; against usurpers",
        "pace":         "Fluid",
        "style":        "Control",
        "war":          3,
        "targets":      ["leader", "in_the_way"],
        "fights":       "battle",
        "troops":       ["Warriors", "Men-at-Arms"],
        "bandits":      "hunt",
        "cunning":      "influence",
        "cunning_harm": 2,
        "piety":        "crusade",
        "piety_harm":   2,
        "trade":        "friends",
        "generosity":   2,
        "grudge":       5,
        "kingbreak":    5,
        "spread":       1,
        "likes":        ["Belvareth"],
        "dislikes":     ["Kraghs", "Sarkopekt", "Voldrastel"],
    },
    "Sarkopekt": {
        "lore":         "mercenary city-states, arms dealers; any tactic for an edge, sold and waged",
        "pace":         "Scaling",
        "style":        "Tempo",
        "war":          3,
        "targets":      ["opportune", "weaker"],
        "fights":       "battle",
        "troops":       ["Men-at-Arms", "Marines"],
        "bandits":      "hunt",
        "cunning":      "profit",
        "cunning_harm": 2,
        "piety":        "none",
        "piety_harm":   0,
        "trade":        "all",
        "generosity":   2,
        "grudge":       2,
        "kingbreak":    1,
        "spread":       2,
        "likes":        ["Drakteni"],
        "dislikes":     ["different"],
    },
    "Ossensteins": {
        "lore":         "the invisible financiers; pull the purse strings, rarely fight openly",
        "pace":         "Scaling",
        "style":        "Engine",
        "war":          0,
        "targets":      ["rich"],
        "fights":       "proxy",
        "troops":       ["Warriors", "Levies"],
        "bandits":      "wall",
        "cunning":      "influence",
        "cunning_harm": 3,
        "piety":        "convert",
        "piety_harm":   3,
        "trade":        "all",
        "generosity":   3,
        "grudge":       5,
        "kingbreak":    5,
        "spread":       1,
        "likes":        ["Shassolin", "Prezish"],
        "dislikes":     ["Voldrastel", "Lenavorites"],
    },
    "Voldrastel": {
        "lore":         "neutral wardens of the trade routes; the peacemakers; defensive might wielded for good",
        "pace":         "Sustained",
        "style":        "Aggro",
        "war":          1,
        "targets":      ["aggressor"],
        "fights":       "defend",
        "troops":       ["Marines", "White Princes"],
        "bandits":      "police",
        "cunning":      "none",
        "cunning_harm": 0,
        "piety":        "ally",
        "piety_harm":   0,
        "trade":        "all",
        "generosity":   5,
        "grudge":       4,
        "kingbreak":    3,
        "spread":       1,
        "likes":        ["Trusteki", "Madekites", "Lenavorites"],
        "dislikes":     ["Vorghith", "Prezish"],
    },

    # ==================== centre ====================
    "Astravantheliad": {
        "lore":         "the court; power by position; they broker and deploy others; taboo: irrelevance, being indebted",
        "pace":         "Fluid",
        "style":        "Tempo",
        "war":          2,
        "targets":      ["leader"],
        "fights":       "proxy",
        "troops":       ["Marines", "Warriors", "Men-at-Arms"],
        "bandits":      "wall",
        "cunning":      "influence",
        "cunning_harm": 2,
        "piety":        "ally",
        "piety_harm":   2,
        "trade":        "all",
        "generosity":   3,
        "grudge":       1,
        "kingbreak":    3,
        "spread":       2,
        "likes":        ["all"],
        "dislikes":     [],
    },
}

# ---- Grudges over what a player does to someone else (Dec 25 2026, designer; AI only, off by default: RENOWN_AI_GRUDGE=1) ----
# "General grudge level of that culture according to lore. Grudge level according to approval of what the player did to another":
#   grudge           0-5, as in AI_TEMPERAMENT (how long it remembers and how hard it pays back); used in its place while this is on
#   really_dislikes / dislikes / minds   how it takes harm done to that culture (3 / 2 / 1)
#   pleased / glad   it approves (-1 / -2). A culture on no list: indifferent
#   fair / foul      kinds of harm it takes one step lighter / one step harder: "conquest" (war, Capture, Sack, Pillage),
#                    "schemes" (Cunning actions), "faith" (Piety actions)
# A Trade Agreement or Alliance with the victim makes it "really dislikes". Someone it is At War with or holds a real grudge against: it is pleased.
# Source of each line: worldlore RELATIONS / FORMATION unless it says designer or AI_TEMPERAMENT (likes / dislikes).
AI_GRUDGE_ON = _os.environ.get("RENOWN_AI_GRUDGE", "0") in ("1", "2")
# RENOWN_AI_GRUDGE=2 (designer, the same day): "more about sequences of behaviours and targets rather than strictly cultures ... players who behave
# similarly should work together and oppose those who obstruct that". Friends and foes then come from what each player does and to whom
# (59zzzzzzzzzzzzzzzzzzz_ai_alike.js); from the table below only the grudge level is used, and AI_TEMPERAMENT's likes / dislikes are not.
AI_GRUDGE_ALIKE = _os.environ.get("RENOWN_AI_GRUDGE", "0") == "2"
AI_GRUDGE = {
    "Kraghs":      {"grudge": 4, "dislikes": ["Trusteki", "Belvareth"], "minds": ["Drakteni", "Sarkopekt"], "pleased": ["Ithiss"], "glad": ["Vorghith"],
                    "fair": ["conquest"], "foul": ["schemes"]},   # fed by the Trusteki but no respect for them (designer: cares less when they are conquered); reveres the Belvareth; "the knife in the dark is beneath them"
    "Ithiss":      {"grudge": 4, "dislikes": ["Prezish"], "minds": ["Vorghith"],
                    "fair": ["conquest", "schemes"]},   # "To debts collected, never forgiven!" (AI_TEMPERAMENT has 2); the Prezish buy its goods; the Vorghith are Ithiss stock
    "Trusteki":    {"grudge": 2, "really_dislikes": ["Madekites", "Voldrastel", "Sarkopekt"], "dislikes": ["Drakteni"],
                    "minds": ["Lenavorites", "Belvareth", "Prezish", "Cailendroffs", "Shassolin", "Ossensteins", "Astravantheliad"], "pleased": ["Ithiss", "Kraghs"], "glad": ["Vorghith"]},   # kin and masons, their shield, their escort; likes everyone else
    "Lenavorites": {"grudge": 4, "really_dislikes": ["Belvareth"], "dislikes": ["Astravantheliad", "Madekites", "Voldrastel"], "minds": ["Trusteki", "Cailendroffs"],
                    "pleased": ["Ithiss"], "glad": ["Shassolin"], "fair": ["faith"]},   # "a self-flagellating, unforgiving people" (AI_TEMPERAMENT has 3); no record of the Ossensteins
    "Belvareth":   {"grudge": 5, "really_dislikes": ["Trusteki", "Lenavorites"], "minds": ["Madekites", "Voldrastel"], "pleased": ["Ithiss", "Shassolin"], "glad": ["Kraghs"]},   # Trusteki: designer; "one does not conquer the faith one broke from"
    "Vorghith":    {"grudge": 3, "dislikes": ["Ithiss"], "pleased": ["Drakteni", "Astravantheliad", "Sarkopekt"], "glad": ["Kraghs", "Voldrastel"],
                    "fair": ["conquest", "schemes"]},
    "Drakteni":    {"grudge": 3, "really_dislikes": ["Sarkopekt"], "dislikes": ["Trusteki", "Astravantheliad"], "pleased": ["Voldrastel"], "glad": ["Madekites", "Kraghs", "Vorghith"],
                    "fair": ["conquest"]},   # Trusteki kin; the Astravantheliad give it political cover
    "Prezish":     {"grudge": 5, "really_dislikes": ["Ithiss", "Sarkopekt"], "dislikes": ["Trusteki", "Astravantheliad", "Ossensteins"], "minds": ["Shassolin"],
                    "pleased": ["Vorghith"], "glad": ["Voldrastel"], "fair": ["schemes"]},   # its suppliers, its arms market, the supply it corners, its best buyer
    "Shassolin":   {"grudge": 4, "dislikes": ["Ossensteins"], "minds": ["Prezish"], "pleased": ["Voldrastel", "Ithiss", "Cailendroffs"], "glad": ["Lenavorites"],
                    "fair": ["schemes", "faith"]},
    "Madekites":   {"grudge": 2, "really_dislikes": ["Trusteki", "Voldrastel"], "dislikes": ["Lenavorites", "Astravantheliad"], "minds": ["Belvareth"],
                    "pleased": ["Ithiss"], "glad": ["Drakteni", "Vorghith"]},   # Trusteki: designer, and kin; the Voldrastel protect them, the Drakteni attack them
    "Cailendroffs":{"grudge": 5, "dislikes": ["Kraghs", "Belvareth"], "pleased": ["Sarkopekt", "Voldrastel", "Lenavorites", "Astravantheliad", "Shassolin"]},   # the Kraghs are its people to reunite: someone else's conquest usurps the claim
    "Sarkopekt":   {"grudge": 2, "really_dislikes": ["Drakteni", "Prezish", "Trusteki"], "glad": ["Vorghith"], "fair": ["conquest", "schemes"]},   # employers, market, the lumber it escorts; "no relation" to the Kraghs
    "Ossensteins": {"grudge": 5, "really_dislikes": ["Prezish", "Shassolin"], "minds": ["Trusteki", "Astravantheliad"], "pleased": ["Voldrastel", "Lenavorites"], "fair": ["schemes"]},   # the cultures it runs
    "Voldrastel":  {"grudge": 4, "really_dislikes": ["Trusteki", "Madekites"], "dislikes": ["Lenavorites"], "minds": ["Astravantheliad", "Sarkopekt", "Belvareth"],
                    "pleased": ["Drakteni"], "glad": ["Prezish", "Vorghith"], "foul": ["conquest", "schemes"]},   # Trusteki: designer, and "shield the Trusteki"; "status-quo enforcers": minds conquest of anyone it isn't against
    "Astravantheliad": {"grudge": 1, "really_dislikes": ["Lenavorites"], "dislikes": ["Prezish", "Madekites", "Drakteni"],
                    "minds": ["Trusteki", "Kraghs", "Ithiss", "Belvareth", "Sarkopekt", "Voldrastel"], "pleased": ["Vorghith"]},   # kin to every culture; shields the record-keepers
}
_GR_LISTS = ("really_dislikes", "dislikes", "minds", "pleased", "glad")
assert set(AI_GRUDGE) == set(AI_TEMPERAMENT), "AI_GRUDGE needs every culture"
for _c, _g in AI_GRUDGE.items():
    _l = [x for k in _GR_LISTS for x in _g.get(k, [])]
    assert len(_l) == len(set(_l)) and _c not in _l and set(_l) <= set(AI_TEMPERAMENT), f"AI_GRUDGE {_c}: a culture listed twice, itself, or unknown"
    assert set(_g) <= {"grudge", "fair", "foul", *_GR_LISTS} and set(_g.get("fair", []) + _g.get("foul", [])) <= {"conquest", "schemes", "faith"}, f"AI_GRUDGE {_c}: unknown key"
for _v in AI_TEMPERAMENT.values():   # no retired Holdings in the chains a threatened seat builds
    if _v.get("threat_mon"): _v["threat_mon"] = [x for x in _v["threat_mon"] if x not in DEPRECATED_NODES]
# a culture's archetype (culture picker, playstyle reference, AI_PROFILES) is its temperament's pace + style
for _c, _t in AI_TEMPERAMENT.items():
    CULTURES[_c]["archetype"] = f"{_t['pace']} {_t['style']}"
# troops are written as players see them (NAME_DISPLAY); troop_keys are the RETINUES keys the AI reads ("any" -> none)
_RET_SHOWN = {NAME_DISPLAY.get(_k, _k): _k for _k in RETINUES}
for _c, _t in AI_TEMPERAMENT.items():
    _t["troop_keys"] = [_RET_SHOWN[_x] for _x in _t.get("troops", []) if _x in _RET_SHOWN]
    if _t.get("troops_try"):
        _t["try_keys"] = [_RET_SHOWN[_x] for _x in _t["troops_try"] if _x in _RET_SHOWN]


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 15 · ESCALATION (lobby game type)
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── ESCALATION CAMPAIGN (lobby game type) ───────────────────────────────────────────────────────
# Heads-up fight-off: two armies, Battle after Battle. No income, upkeep, Influence or map. Each round:
# Battle -> the struggle track moves one node toward the loser -> both players advance (Domain Points or Standings) and place
# Holdings (instant build, combat Holdings only) -> both lock a hidden loadout -> next Battle.
# "defaults" seed the lobby form; "limits" bound what the lobby / server accept.
# AI tuning (board/js/57_escalation.js reads every key; nothing is hard-coded there):
#   bucket      win-rate percentile band of the tournament pool the target build is drawn from
#   pivot       False = never re-target; True = may re-target once the player commits (see PIVOT);
#               "dynamic" = re-targets every round to the best counter of the player's public build
#   tactic      "random" (uniform) | "mixed" (equilibrium blended with `noise` uniform) | "optimal" (equilibrium)
#   exploit     0..1: weight on the best response to the player's REVEALED Tactic history (never the live pick)
#   holdOrder   "random" = target Holdings in random order | "unlock" = cheapest Standing first, then unlocks
#   gear        "target" = target gear, else best by tier | "counter" = best unlocked counter to the
#               player's last REVEALED loadout
# STRUGGLE TRACK (Nov 11 2026): one tracker, starting at the centre (0). After a Battle with a winner it moves one node toward
# the loser and the winner Seizes the Initiative next Battle (no winner: it stays, the last Seizer keeps it; first Battle:
# random). If it now sits on the loser's side at node k, the loser gets the benefits of nodes 1..k for the next round;
# the winner never gets benefits. Reaching the last node on your side loses the campaign. Track length = one node per
# benefit + the losing node: add or remove an entry here to lengthen or shorten it (the lobby can also set the length;
# nodes past this list add no new benefit).
ESCALATION_STRUGGLE = [
    {"key": "terrain",      "label": "Choose the terrain"},   # next Battle's terrain; on a Hill the chooser's army is on it
    {"key": "holding",      "label": "+1 Holding"},           # one more Holding to place this round (kept for good)
    {"key": "immune_panic", "label": "Immune Panic"},         # for the next Battle
]
ESCALATION = {
    "army_size": ARMY_MAX_RETINUES,
    "start": {"retinue": "Levy", "armor": "Cloth", "weapon": "Farm Tools"},
    "defaults": {"adv": "dp", "advN": 1, "holdN": 2, "track": len(ESCALATION_STRUGGLE) + 1, "ai": ""},
    "limits": {"advN": (1, 5), "holdN": (1, 5), "track": (2, 8)},
    "struggle": ESCALATION_STRUGGLE,
    "terrains": ["Grassland", "Hill", "Forest", "Wetlands", "Tundra"],   # TACTICAL_TERRAIN tiles a Battle can be fought on
    "centre_terrain": "Grassland",   # a Battle no one chose the terrain for (the tracker at the centre, or on the winner's side)
    "ai": {
        "novice":       {"label": "Novice",       "bucket": (0.70, 0.80), "pivot": False,     "tactic": "random",
                         "noise": 1.0, "exploit": 0.0, "holdOrder": "random", "gear": "target"},
        "intermediate": {"label": "Intermediate", "bucket": (0.80, 1.00), "pivot": True,      "tactic": "mixed",
                         "noise": 0.35, "exploit": 0.0, "holdOrder": "unlock", "gear": "target"},
        "challenging":  {"label": "Challenging",  "bucket": (0.90, 1.00), "pivot": True,      "tactic": "optimal",
                         "noise": 0.0, "exploit": 0.0, "holdOrder": "unlock", "gear": "counter"},
        "impossible":   {"label": "Impossible",   "bucket": (0.90, 1.00), "pivot": "dynamic", "tactic": "optimal",
                         "noise": 0.0, "exploit": 0.5, "holdOrder": "unlock", "gear": "counter"},
    },
    # re-targeting (pivot True): the player is "committed" once they hold `commit_holdings`+ Holdings and the
    # nearest pool build shares >= `commit_overlap` of them; the AI switches when a candidate's counter score
    # beats its current target's by `margin` (score: -1 lose .. +1 win), at most `max_pivots` times.
    # `candidates` = how many pool builds (best win rate first) are scored per decision; `switch_cost` is taken
    # off a candidate's score per Holding the AI already owns that the candidate doesn't use.
    "pivot": {"commit_holdings": 4, "commit_overlap": 0.5, "margin": 0.08, "max_pivots": 1, "candidates": 24,
              "switch_cost": 0.02},
    "gear_candidates": 12,        # "counter" gear: loadouts scored in full (pre-ranked by a quick neutral-Tactic check)
    "exploit_min_reveals": 3,     # revealed Tactics needed before `exploit` applies
    "solver_iters": 400,          # fictitious-play iterations for the Tactic equilibrium
    "ai_step_ms": 450,            # delay between the AI's dice rolls in the Battle view
}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 16 · SIMULATOR PLUMBING — Holding semantics for the combat sim
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

# ── HOLDING_SIM — Holding semantics for the combat sim, read from NODES (replaces the retired
# legacy NODES[*]['engine'] field). One text parser shared with the settlement board, so the board
# and the tournament can never read a Holding differently.
#   tags     combat / unlock tokens parsed from 'innate' (holding_combat_tags, sim=True)
#   domain   Standing requirement parsed from 'unlock' ({"Industry": 3}; "*" = any Domain, ruling Oct 19 2026)
#   parents  Mastery Chain parents ('efficient'); a Holding needs one complete line unless 'root'
#   upkeep   Army-upkeep reductions parsed from 'innate' ("Upkeep -N"); conditional clauses count
#            at COND_UPKEEP_FACTOR (the sim has no map — ruling Oct 19 2026)
COND_UPKEEP_FACTOR = 0.5
_HT_TIER = r"(Crude|Cast|Wrought|Forged|Crafted)"
_HT_RET_NORM = {"Sergeants": "Sergeant", "Knight's Templar": "Knight Templar",
                "Knights Templar": "Knight Templar", "Man at Arms": "Man-at-Arms"}

def _ht_strip(s):
    s = str(s or "").replace("−", "-")
    s = _re_disp.sub(r"\*\*|\*|__", "", s)
    return s.replace("’", "'").strip()

# Keywords a Holding can grant with "Gain <keyword>" (holding_combat_tags). Only keywords the engines and the
# board read from the Army's tags: shield properties (Shielded, Ponderous, Immune Destroy Shield) and gear facts
# (Two-Handed, One-Shot, Dual Wield) stay on their items. A granted weapon keyword applies to whatever weapon
# the Army has Equipped (Ranged included).
_HT_GAIN_KW = (DEADLY, CLEAVE, POISON, DESTROY_SHIELD, UNSTOPPABLE, SERRATED, NEGATE_SHIELDED, NEGATE_RIPOSTE,
               PARRY, RIPOSTE, ENDURING, GUSSETED, STEADY, NIMBLE, DRILLED, FLORENTINE) + ((ARTICULATED,) if PROOF else ())

def holding_combat_tags(text, sim=False):
    """Combat / unlock tokens a Holding's text grants (settlement board + combat sim).
    sim=True adds the sim-only tokens the board doesn't act on (tactic reveal, Tiltyard equip rules)."""
    t, out = expand_immune_lists(expand_unlock_lists(_ht_strip(text))), []   # "Unlocks A, B & C" (Dec 20 2026)
    # a keyword on its own grants it ("Steady"), as "Gain Steady" did (Dec 22 2026)
    _bare = "|".join(_re_disp.escape(k) for k in _HT_GAIN_KW + (IMMUNE_UNWIELDY, "Unwieldy", ADVANCED_RANGER)) + "|" + _re_disp.escape(PHALANX) + r"(?: \d+)?|Hook \d+|Recover \d+"
    t = _re_disp.sub(r"(^|;\s*)(?=(?:" + _bare + r")\s*\.?\s*(?:[;,]|$))", r"\1Gain ", t, flags=_re_disp.I)
    _I = _re_disp.I
    # "Import <X> Supply +Y" (Nov 23 2026, the Harbor line): unlocks X as "Unlocks <X>" would (a Retinue: "Unlocks <X> for Muster"),
    # and an Army using X pays Supply +Y. Tokens: X's unlock tokens, plus "import:<Y>:<token>" for each of them. One import
    # Supply per Army (the highest); none for anything also unlocked by a non-import source (the board works both out).
    for _m in list(_re_disp.finditer(r"\bImport\s+(.+?)\s+" + _re_disp.escape(SUPPLY_TERM) + r"\s*\+?\s*(\d+)", t, _I)):
        _x, _y = _m.group(1).strip(), int(_m.group(2))
        _r = _HT_RET_NORM.get(_x, _x)
        _r = next((k for k in RETINUES if k.lower() in (_r.lower(), _r.lower().rstrip("s"))), None)
        for _tok in holding_combat_tags(f"Unlocks {_r} for Muster" if _r else f"Unlocks {_x}", sim):
            out += [_tok, f"import:{_y}:{_tok}"]
    t = _re_disp.sub(r"\bImport\s+.+?\s+" + _re_disp.escape(SUPPLY_TERM) + r"\s*\+?\s*\d+", "", t, flags=_I)
    # ranged-only clauses ("Ranged Weapons gain +1 to Strike", "Ranged Weapons gain -1AP", "Deadly +1 (Ranged Weapons)"):
    # read as "Ranged <token>" (the engines apply them only while a Ranged Weapon is Equipped), then cut out of the text
    if _re_disp.search(r"Ranged Weapons (?:have|gain) \+1 to Strike|\bRanged Strike \+1\b", t, _I): out.append("Ranged Strike +1")
    m = _re_disp.search(r"Ranged Weapons gain (-\d+)\s*AP\b", t, _I)
    if m: out.append("Ranged AP " + m.group(1))
    for _k, _sc in _re_disp.findall(r"\b(Deadly|Cleave) \((Ranged|Melee) Weapons\)", t):   # Dec 23 2026: the plain keyword for one kind of weapon
        out.append(f"{_sc} {_k}")
    t = _re_disp.sub(r"\b(?:Deadly|Cleave) \((?:Ranged|Melee) Weapons\)", "", t)
    m = _re_disp.search(r"Deadly \+(\d+) \(Ranged Weapons\)", t, _I)
    if m: out.append("Ranged Crit +" + m.group(1))
    t = _re_disp.sub(r"Ranged Weapons (?:have|gain) \+1 to Strike|\bRanged Strike \+1\b|Ranged Weapons gain -\d+\s*AP\b|Deadly \+\d+ \(Ranged Weapons\)", "", t, flags=_I)
    # first-Skirmish-only AP ("Weapons gain -XAP in the first Skirmish"): read as "First AP -X" (the engines apply
    # it in Skirmish 1 only), then cut out so the all-Skirmish rule below (Finery) doesn't read it too
    # A named weapon ("Cavalry Spears gain AP -1 in the First Skirmish") -> "First AP -1 @Cavalry Spear": only while
    # that weapon is the one Equipped. Both orders read: "gain -1AP" (Finery's) and "gain AP -1".
    _fs = r"\b([A-Z][A-Za-z ]*?) gain (?:(-\d+)\s*AP|AP\s*(-\d+)) in the first Skirmish\b"
    for _who, _a, _b in _re_disp.findall(_fs, t, _I):
        _n = _a or _b
        _who = _who.strip()
        if _who.lower() == "weapons":
            out.append("First AP " + _n)
        else:
            _w = next((w for w in WEAPONS if w.lower() in (_who.lower(), _who.lower().rstrip("s"))), None)
            out.append(f"First AP {_n} @{_w}" if _w else f"First AP {_n} @?{_who}")
    t = _re_disp.sub(_fs, "", t, flags=_I)
    # WEDGE (Cavalry Charge) granted to a named weapon ("Cavalry Spears gain Cavalry Charge") -> "Charge FoeParry +1 @Cavalry Spear"
    # + "Charge AP -1 @Cavalry Spear"; the engines apply both in every Skirmish the Army plays CHARGE_TACTIC
    _wg = r"\b([A-Z][A-Za-z ]*?) gain " + WEDGE + r"\b"
    for _who in _re_disp.findall(_wg, t, _I):
        _who = _who.strip()
        _w = next((w for w in WEAPONS if w.lower() in (_who.lower(), _who.lower().rstrip("s"))), None)
        out.append(f"Charge FoeParry +{FIRST_CHARGE_PARRY} @{_w}" if _w else f"Charge FoeParry +{FIRST_CHARGE_PARRY} @?{_who}")
        out.append(f"Charge AP {FIRST_CHARGE_AP} @{_w}" if _w else f"Charge AP {FIRST_CHARGE_AP} @?{_who}")   # engines: every Skirmish, while Charging
    t = _re_disp.sub(_wg, "", t, flags=_I)
    # (the old "First Charge X" parser, -X AP on Cavalry weapons, is retired: its name is now WEDGE's)
    # unlocks
    # Named weapon unlocks (Nov 12 2026): "Unlocks X" = X outright, whatever its tier -> "anytier:X";
    # "Unlocks X with Y" = X once Holding Y is also built -> "anytier:X@Y". Ranged Weapons -> "ranged:X",
    # Cavalry weapons -> "weapon:X". Old wording still reads: "regardless of Tier Unlock" = outright,
    # "(Still requires Tier Unlock)" = the item's tier still applies. The blanket "Unlocks Ranged Weapons" grants every one.
    if _re_disp.search(r"Unlocks?\s+Ranged\s+Weapons", t, _I): out += ["ranged:" + r for r in RANGED]
    if _re_disp.search(r"Unlocks?\s+Cavalry\s+Weapons", t, _I): out.append("cavalry")
    _named = list(CAVALRY_WEAPONS) + list(RANGED)
    if TIER_GEAR:   # any melee weapon may be unlocked by name
        _I2 = [w for w in WEAPONS if w not in CAVALRY_WEAPONS and w not in WEAPON_2H_PROFILES]
        out += ["anytier:" + w for w in _I2 if _re_disp.search(r"Unlocks?\s+" + _re_disp.escape(w.rstrip("s")) + r"s?\b(?=\s*(?:;|$))", t, _I)]
        out += ["AP -" + n for n in _re_disp.findall(r"(?:^|;\s*)Pierce \+(\d+)\s*(?=;|$)", t)]
    for m in _re_disp.finditer(r"Unlocks?\s+(" + "|".join(_re_disp.escape(r) for r in _named) + r")s?\b([^;]*)", t, _I):
        _it = next(r for r in _named if r.lower() == m.group(1).lower())
        out.append(("ranged:" if _it in RANGED else "weapon:") + _it)
        _tail = m.group(2).strip()
        _w = _re_disp.match(r"with\s+(.+?)\s*\.?$", _tail, _I)
        if _re_disp.search(r"requires Tier Unlock", _tail, _I):
            pass
        elif _w:
            out.append(f"anytier:{_it}@{_w.group(1)}")
        else:
            out.append("anytier:" + _it)
    # "Unlocks <item> regardless of Tier Unlock" for anything else (old wording)
    for wm in _re_disp.finditer(r"Unlocks?\s+([A-Z][\w ]*?)s?\s+regardless of (?:Tier Unlock|Unlock Tier)", t):
        if wm.group(1).strip().title() not in _named:
            out.append("anytier:" + wm.group(1).strip().title())
    m = _re_disp.search(r"Unlocks?\s+([^;]+?)\s+for\s+Muster", t, _I)
    if m:
        r = m.group(1).strip()
        out.append("retinue:" + _HT_RET_NORM.get(r, r))
    # gear tiers
    # "Unlocks Cast Equipment" / "Unlocks Cast Tier" / "Cast Tier Unlocked" (Nov 22 2026): the whole tier — weapons, armour and
    # shield — plus the Shields permission (as a named Shield unlock grants it)
    for m in _re_disp.finditer(r"Unlocks?\s+" + _HT_TIER + r"(?:\s+Tier)?\s+Equipment\b|Unlocks?\s+" + _HT_TIER + r"\s+Tier\b(?!\s+(?:Weapons|Equipment))|\b" + _HT_TIER + r"\s+Tier\s+Unlocked", t, _I):
        x = (m.group(1) or m.group(2) or m.group(3)).title(); out += ["tier:" + x, "armor:" + x, "shield:" + x, "tier:Shields"]
        if TIER_GEAR and x in TIER_GEAR_SHIELD_FALLBACK: out.append("shield:" + TIER_GEAR_SHIELD_FALLBACK[x])
    for m in _re_disp.finditer(_HT_TIER + r"\s+armor\s*(?:and|&)\s*shields?", t, _I):
        x = m.group(1).title(); out += ["armor:" + x, "shield:" + x]
    for m in _re_disp.finditer(r"Unlocks?\s+" + _HT_TIER + r"\s+armor\b(?!\s*(?:and|&))", t, _I):   # armour only (Nov 8 2026 Shield line)
        out.append("armor:" + m.group(1).title())
    # "Unlocks Chainmail": that armour's tier (named armour unlock, Shield line)
    for m in _re_disp.finditer(r"Unlocks?\s+(" + "|".join(_re_disp.escape(k) for k in ARMORS if k and ARMORS[k].get("tier")) + r")\b", t, _I):
        _ar = next(k for k in ARMORS if k and k.lower() == m.group(1).lower())
        out.append("armor:" + ARMORS[_ar]["tier"])
    # "Unlocks Kite Shield": that Shield's tier (each tier has one Shield); every Shield needs the Shields permission
    for m in _re_disp.finditer(r"Unlocks?\s+(" + "|".join(_re_disp.escape(k) for k in SHIELDS if k) + r")\b", t, _I):
        _sh = next(k for k in SHIELDS if k and k.lower() == m.group(1).lower())
        out += ["shield:" + SHIELDS[_sh]["tier"], "tier:Shields"]
    for m in _re_disp.finditer(r"(?:Unlocks?\s+)?" + _HT_TIER + r"(?:\s+Tier)?\s+Weapons", t, _I):
        if _re_disp.search(r"unlock", t[m.start():m.end() + 12], _I): out.append("tier:" + m.group(1).title())
    if _re_disp.search(r"(?<![A-Za-z] )unlocks?\s+Shields\b", t, _I): out.append("tier:Shields")
    # combat keywords
    if PROOF and _re_disp.search(r"\b" + ARTICULATED + r"\b", t): out.append(ARTICULATED)
    for pat, tok in ((r"\b" + GUSSETED + r"\b", GUSSETED), (r"\bSerrated\b", "Serrated"), (r"gain\s+Poison", "Poison"),
                     (r"gain\s+Riposte\b(?!\s*\+\d)", "Riposte"), (r"\bNimble\b", "Nimble"), (r"\bEnduring\b", "Enduring"),
                     (r"\bDrilled\b", "Drilled"), (r"(?<!Settlements gain )Immune Strained(?! during)", IMMUNE_STRAIN),
                     (r"\+1 to Strike", "Strike +1"), (r"\bgain\s+Immune Unwieldy", IMMUNE_UNWIELDY), (r"max initiative is increased to \d+", "MaxInit3"),
                     (r"Always gains Seize the Initiative", "Seize: first"), (r"Righteous Fervour", "Righteous Fervour"),
                     (r"Unlocks Arquebus", "Artillery Park"), (r"(?:^|;\s*)Initiative \+1\b", "Init +1"),
                     (r"Armies must be equipped with (?:a )?Lance", "Lance only")):
        if _re_disp.search(pat, t, _I): out.append(tok)
    if _re_disp.search(r"two of the same 1H Melee Weapon to gain Dual Wield|\bgain\s+Florentine\b", t, _I): out.append(FLORENTINE)
    if SIMPLE_GEAR:   # Simple equipment keywords (Dec 21 2026): read as the tokens the engines already act on
        out = [x for x in out if x != "Init +1"]   # signed Initiative lines are the kit's (simple_gear_spec), not a token
        if _re_disp.search(r"\bgain\s+Unwieldy\b", t, _I): out.append("Always Unwieldy")
        for _m in _re_disp.finditer(r"\bgain\s+Hook\s+(\d+)\b", t, _I): out.append("Hook " + _m.group(1))
        for _m in _re_disp.finditer(r"(?:^|;\s*)Parry\s+(\d+)\+?\s*(?=;|$)", t, _I):   # "Parry 7": gain Parry at 7+ (Parry +1 per step under PARRY_BASE)
            out += ["Parry"] + ["Parry +1"] * max(0, SIMPLE_PARRY_BASE - int(_m.group(1)))
        if _re_disp.search(r"(?:^|;\s*)Immune Cleave\s*(?=;|$)", t, _I): out.append("Cleave Guard")   # every Force carries the kit's shield
        if _re_disp.search(r"(?:^|;\s*)Max Initiative\s+\d+", t, _I) and "MaxInit3" not in out: out.append("MaxInit3")
    m = _re_disp.search(r"Weapons gain (-\d+)\s*AP\b", t, _I)      # e.g. Finery: "Weapons gain -1AP"
    if m: out.append("AP " + m.group(1))
    out += ["Parry +1"] * len(_re_disp.findall(r"Improve Parry by \+1|(?:^|;)\s*(?:Armies gain\s+)?Parry \+1\b", t, _I))
    if _re_disp.search(r"\bRiposte \+1\b", t, _I): out.append("Riposte +1")
    # "Deadly +1; Cleave +1": Focused Strikes one lower (the engines' Crit applies to Deadly and Cleave together); the
    # larger N wins, not the sum. "Deadly +N (Melee Weapons)" counts only while a melee weapon is Equipped, and so does
    # "Cleave +N" (only melee weapons carry Cleave): "Melee Crit +M" adds what melee gets beyond the plain "Crit +N"
    # (Royal Pavilion: "Deadly +2 (Melee Weapons); Cleave +2" -> Melee Crit +2).
    _crit = [int(n) for n in _re_disp.findall(r"\bDeadly \+(\d+)\b(?!\s*\(Melee Weapons\))", t, _I)]
    _mcrit = [int(n) for n in _re_disp.findall(r"\bDeadly \+(\d+) \(Melee Weapons\)|\bCleave \+(\d+)\b", t, _I) for n in [n[0] or n[1]]]
    _c0 = max(_crit) if _crit else 0
    if _c0: out.append(f"Crit +{_c0}")
    if _mcrit and max(_mcrit) > _c0: out.append(f"Melee Crit +{max(_mcrit) - _c0}")
    if _re_disp.search(r"\b" + SECOND_VOLLEY + r"\b", t, _I): out.append(SECOND_VOLLEY)   # Ballistarium (was Immune One-Shot)
    # Shield line (Nov 8 2026)
    if _re_disp.search(r"Shield Initiative penalty reduced by 1", t, _I): out.append("Shield Init +1")
    if _re_disp.search(r"Equipped with a 2H Weapon may Equip a Buckler", t, _I): out.append("Buckler 2H")
    if _re_disp.search(r"May use Tower Shield with 2H Ranged Weapons Equipped", t, _I): out.append("Tower 2H Ranged")   # Skirmish Field (Nov 21 2026)
    m = _re_disp.search(r"May use Tower Shield with 2H Ranged Weapons Equipped; while doing so, may only use the (.+?) Tactics", t, _I)
    if m: out.append("Tower 2H Tactics: " + "|".join(x.strip() for x in _re_disp.split(r",|\bor\b", m.group(1)) if x.strip()))
    if _re_disp.search(r"\bGain\s+" + ADVANCED_RANGER + r"\b", t, _I): out.append(ADVANCED_RANGER)
    if _re_disp.search(_re_disp.escape(CLEAVE_GUARD_DF_TEXT), t, _I): out.append(CLEAVE_GUARD_DF)   # Immune Cleave in Defensive Formation with a Shield
    if _re_disp.search(_re_disp.escape(CLEAVE_GUARD_TEXT), t, _I): out.append(CLEAVE_GUARD)         # Immune Cleave while a Shield is Equipped
    if _re_disp.search(_re_disp.escape(SHIELD_WALL_TEXT), t, _I): out.append(SHIELD_WALL)   # Hardened 1 in Defensive Formation with a Shield
    if _re_disp.search(r"\b" + GUIGE_STRAP + r"\b", t, _I): out.append(GUIGE_STRAP)
    if _re_disp.search(r"Shields gain Immune Destroy Shield", t, _I): out.append(IMMUNE_DESTROY_SHIELD)
    m = _re_disp.search(r"\bgain\s+" + PHALANX + r"\b(?:\s+(\d+))?", t, _I)   # "Armies gain Phalanx" = Phalanx 1
    if m: out.append(f"{PHALANX} {m.group(1) or 1}")
    m = _re_disp.search(r"Focused Strikes on an? (?:natural|Unmodified) (\d+)\+", t, _I)
    if m: out.append("Crit " + m.group(1))
    m = _re_disp.search(r"Gain Recover (\d+)", t, _I)
    if m: out.append("Recover " + m.group(1))            # base; its "or improve" alternative is not a second grant
    else: out += ["Recover +1"] * len(_re_disp.findall(r"(?:Improve Recover by|Recover improved by)\s*\+1|(?:^|;)\s*Recover \+1\b", t, _I))
    # "Gain <keyword>": any combat keyword the engines and board read from the Army's tags
    # (lists too: "gain Deadly and Cleave", "gain Deadly, Cleave & Poison")
    _kw_any = "(?:" + "|".join(_re_disp.escape(k) for k in _HT_GAIN_KW) + ")"
    for kw in _HT_GAIN_KW:
        if kw not in out and _re_disp.search(r"\bgain\s+(?:" + _kw_any + r"\s*(?:,|&|and)\s*)*"
                                             + _re_disp.escape(kw) + r"\b(?!\s*\+\d)", t, _I):
            out.append(kw)
    if sim:
        if _re_disp.search(r"Every Skirmish, you may choose your Tactic after seeing", t, _I): out.append("Outrider: every")
        elif _re_disp.search(r"First Skirmish, you may choose your Tactic after seeing", t, _I): out.append("Outrider: first")
        if _re_disp.search(r"equipped with a Ranged and a Melee Weapon simultaneously|(?<!Advanced )\b" + RANGER + r"\b", t, _I): out.append("dual-equip")
        if _re_disp.search(r"may Fall Back in the first Skirmish", t, _I): out.append("Fall Back: first")   # lifts the Skirmish 1 Fall Back ban (board)
    return out


# Short paths: gear packages in Holding text. A weapon is "<Name> (AP, Initiative)"; armour "<Name> (Save N)"; "Save +X" adds up;
# "Shielded X" uses the highest; "<Name> (Initiative +N)" / "<Name> (Pierce +N)" are modifiers with a name; the Tower Shield is
# taken or not by each Army at the start of a Battle.
PACKAGE_RANGED = {"Hunting Bow": [], "Longbow": [], "Throwing Spear": [ONE_SHOT], "Crossbow": [], "Arquebus": []}   # Ranged Weapons and their keywords
PACKAGE_WORTH = {"ap": 1, "init": 1.4, "shielded": 1.4}   # how the board and the bots score a kit, in AP: fit on 1,828 equal-Retinue pairings, best play (Dec 22 2026); Initiative is worth 3.2 AP against Save 8, 1.3 against Save 6, 0.9 against Save 4
PACKAGE_PAIR = {"Throwing Spear": "Sword"}   # designer: a Ranged and a Melee Weapon together only with the Throwing Spear, and then a Sword
_PK_W = _re_disp.compile(r"([A-Z][A-Za-z' ]*?)\s*\((\d+),\s*(\d+)\)")
_PK_T = _re_disp.compile(r"Tower Shield \(optional: Shielded (\d+), Initiative (-\d+)\)", _re_disp.I)
def package_spec(text):
    """One Holding's gear packages (SHORT_PATHS), in the shape of simple_gear_spec plus weapons / armour names / save_mod / tower."""
    I, out = _re_disp.I, {}
    for c in (x.strip() for x in _ht_strip(text or "").split(";")):
        m = _PK_W.fullmatch(c)
        if m: out.setdefault("weapons", []).append({"n": m.group(1), "ap": -int(m.group(2)), "init": int(m.group(3)), "ranged": m.group(1) in PACKAGE_RANGED})
        m = _PK_T.fullmatch(c)
        if m: out["tower"] = {"shielded": int(m.group(1)), "init": int(m.group(2))}; continue
        m = _re_disp.fullmatch(r"(.+?)\s*\(Save (\d+)\)", c, I)
        if m: out["save"], out["armor"] = int(m.group(2)), m.group(1)
        m = _re_disp.fullmatch(r"Save \+(\d+)", c, I)
        if m: out["save_mod"] = out.get("save_mod", 0) + int(m.group(1))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Shielded (\d+)", c, I)
        if m: out["shielded"] = max(out.get("shielded", 0), int(m.group(1)))
        m = _re_disp.fullmatch(r"(?:.+?\s*\()?Initiative ([+-]\d+)\)?", c, I)
        if m: out["init_mod"] = out.get("init_mod", 0) + int(m.group(1))
        m = _re_disp.fullmatch(r"(?:.+?\s*\()?Pierce \+?(\d+)\)?", c, I)
        if m: out["pierce"] = out.get("pierce", 0) + int(m.group(1))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Ward (\d+)\+?", c, I)
        if m: out["ward"] = int(m.group(1))
    return out

def package_kits(pursuits, retinue):
    """Every kit an Army of this owner may fight with (SHORT_PATHS): one per usable weapon (the Retinue's own arms if there is no
    better), with and without the Tower Shield. Same rule as the board (board/js/52_simple_gear.js sgOptions)."""
    b = SIMPLE_GEAR_BASE.get(retinue) or next(iter(SIMPLE_GEAR_BASE.values()))
    W, k, tower = {}, {"save": b["save"], "mod": 0, "sh": 0, "ward": 0, "sv": 0}, None
    pierce = 0
    for p in pursuits:
        if p not in NODES: continue
        if p not in _SG_SPEC_C: _SG_SPEC_C[p] = simple_gear_spec(NODES[p].get("innate", ""))
        sp = _SG_SPEC_C[p]
        for w in sp.get("weapons", []): W[w["n"]] = w
        if "save" in sp: k["save"] = min(k["save"], sp["save"])
        k["sv"] += sp.get("save_mod", 0); k["mod"] += sp.get("init_mod", 0); pierce += sp.get("pierce", 0)
        k["sh"] = max(k["sh"], sp.get("shielded", 0)); k["ward"] = sp.get("ward") or k["ward"]; tower = sp.get("tower") or tower
    ap = lambda v: max(SIMPLE_AP_CAP, v - pierce)
    own = {"n": "", "ap": b["ap"], "init": b["init"], "ranged": False}
    L = [own] + [w for w in W.values()]
    L = [w for w in L if not any(v is not w and v["ranged"] == w["ranged"] and v["ap"] <= w["ap"] and v["init"] >= w["init"]
                                 and (v["ap"], v["init"]) != (w["ap"], w["init"]) for v in L)] or [own]   # no use for a weapon another one beats on both numbers
    out = []
    for w in L:
        pair = W.get(PACKAGE_PAIR.get(w["n"], "")) if w["ranged"] else None
        for t in ([None, tower] if tower else [None]):
            m = pair or (own if w["ranged"] else w)
            out.append({**k, "name": w["n"], "ap": ap(m["ap"]), "init": m["init"], "tower": bool(t), "paired": bool(pair),
                        "ranged": (w["n"], ap(w["ap"]), w["init"]) if w["ranged"] else None,
                        "sh": max(k["sh"], t["shielded"]) if t else k["sh"], "mod": k["mod"] + (t["init"] if t else 0)})
    return out

SIMPLE_AP_CAP = -10     # designer, Dec 21 2026: Pierce can't take AP past this
SIMPLE_PARRY_BASE = 8   # Parry's base target (the board's BT.parryBase); "Parry 7" = gain Parry at 7+
def simple_gear_spec(text):
    """Simple equipment (SIMPLE_GEAR): the stat lines of one Holding's text. AP / Initiative / Save / Ward are set values
    (a Force takes the best of each across its owner's Holdings); a signed Initiative ("Initiative -1") is a modifier
    applied after; "gain Shielded X" is the kit shield's Shielded. Keywords go through holding_combat_tags."""
    if SHORT_PATHS: return package_spec(text)
    t, I = _ht_strip(text or ""), _re_disp.I
    cl = [c.strip() for c in t.split(";")]
    out = {}
    for c in cl:
        m = _re_disp.fullmatch(r"(?:gain\s+)?(?:AP\s*(-\d+)|(-\d+)\s*AP)", c, I)
        if m: out["ap"] = min(out.get("ap", 0), int(m.group(1) or m.group(2)))
        m = _re_disp.fullmatch(r"Initiative\s+(\d+)", c, I)
        if m: out["init"] = max(out.get("init", 0), int(m.group(1)))
        m = _re_disp.fullmatch(r"Initiative\s+([+-]\d+)", c, I)
        if m: out["init_mod"] = out.get("init_mod", 0) + int(m.group(1))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Save\s+(\d+)\+?", c, I)
        if m: out["save"] = min(out.get("save", 99), int(m.group(1)))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Ward\s+(\d+)\+?", c, I)
        if m:
            if int(m.group(1)) != ARTICULATED_SAVE:
                raise ValueError(f"simple gear: Ward {m.group(1)} — the engines' Ward is {ARTICULATED} ({ARTICULATED_SAVE}+)")
            out["ward"] = int(m.group(1))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Shielded\s+(\d+)", c, I)
        if m: out["shielded"] = max(out.get("shielded", 0), int(m.group(1)))
        m = _re_disp.fullmatch(r"(?:gain\s+)?Pierce\s+\+?(\d+)", c, I)   # Pierce X: AP improved by X after the best set AP (stacks)
        if m: out["pierce"] = out.get("pierce", 0) + int(m.group(1))
    return out

_SG_SPEC_C = {}
def simple_gear_kit(pursuits, retinue):
    """Simple equipment: a Force's kit from its owner's Holdings (best AP / Initiative / Save / Shielded, Ward;
    signed Initiative lines summed). Same rule as the board (board/js/52_simple_gear.js)."""
    b = SIMPLE_GEAR_BASE.get(retinue) or next(iter(SIMPLE_GEAR_BASE.values()))
    k = {"ap": b["ap"], "init": b["init"], "save": b["save"], "mod": 0, "sh": 0, "ward": 0}
    for p in pursuits:
        if p not in NODES:
            continue
        if p not in _SG_SPEC_C:
            _SG_SPEC_C[p] = simple_gear_spec(NODES[p].get("innate", ""))
        sp = _SG_SPEC_C[p]
        if "ap" in sp: k["ap"] = min(k["ap"], sp["ap"])
        if "init" in sp: k["init"] = max(k["init"], sp["init"])
        if "save" in sp: k["save"] = min(k["save"], sp["save"])
        k["mod"] += sp.get("init_mod", 0)
        k["pierce"] = k.get("pierce", 0) + sp.get("pierce", 0)
        k["sh"] = max(k["sh"], sp.get("shielded", 0))
        if sp.get("ward"): k["ward"] = sp["ward"]
    k["ap"] = max(SIMPLE_AP_CAP, k["ap"] - k.pop("pierce", 0))
    return k

def simple_gear_names(k):
    """Item names for a kit (weapon, armour, shield); the name holds the values, so any process can rebuild them."""
    return (f"SG AP{k['ap']} I{k['init']}", f"SG Sv{k['save']}" + (" Ward" if k["ward"] else ""), f"SG Sh{k['sh']} I{k['mod']}" + (f" S{k['sv']}" if k.get("sv") else ""))

def package_ranged_name(k):
    """Ranged item name of a package kit (None without one); " 1" marks a One-Shot weapon."""
    if not k.get("ranged"): return None
    n, ap, i = k["ranged"]
    return f"SG R AP{ap} I{i}" + (" 1" if ONE_SHOT in PACKAGE_RANGED[n] else "")

_SG_RE = _re_disp.compile(r"^SG (?:AP(-?\d+) I(-?\d+)|Sv(\d+)( Ward)?|Sh(\d+) I(-?\d+)(?: S(\d+))?|R AP(-?\d+) I(-?\d+)( 1)?)$")
def simple_gear_register(*names):
    """Put kit items (simple_gear_names) into WEAPONS / ARMORS / SHIELDS; others are left alone."""
    for n in names:
        m = _SG_RE.match(str(n or ""))
        if not m:
            continue
        if m.group(1) is not None and n not in WEAPONS:
            WEAPONS[n] = {"ap": int(m.group(1)), "init": int(m.group(2)), "tier": TIERS[0], "tags": []}
        elif m.group(3) is not None and n not in ARMORS:
            ARMORS[n] = {"save": int(m.group(3)), "tier": TIERS[0], "tags": [ARTICULATED] if m.group(4) else []}
        elif m.group(5) is not None and n not in SHIELDS:
            SHIELDS[n] = {"save_bonus": int(m.group(7) or 0), "init": int(m.group(6)), "tier": TIERS[0],
                          "tags": [f"Shielded {m.group(5)}"] if int(m.group(5)) else []}
        elif m.group(8) is not None and n not in RANGED:
            RANGED[n] = {"ap": int(m.group(8)), "init": int(m.group(9)), "tier": TIERS[0], "tags": [ONE_SHOT] if m.group(10) else []}

def holding_upkeep(text):
    """Army-upkeep reductions in a Holding's text: [{"amount": N, "factor": f}] or [{"all": True, "factor": f}]."""
    out = []
    for c in _re_disp.split(r";|\.\s+|\.$", _ht_strip(text)):
        cond = bool(_re_disp.search(r"\b(while|if|when)\b", c, _re_disp.I))
        f = COND_UPKEEP_FACTOR if cond else 1.0
        if _re_disp.search(rf"\bdo(?:es)? not pay {SUPPLY_TERM}\b|\bdon't pay {SUPPLY_TERM}\b", c, _re_disp.I):
            out.append({"all": True, "factor": f}); continue
        m = _re_disp.search(rf"(?<!No )\b{SUPPLY_TERM}\s*-\s*(\d+)", c, _re_disp.I)
        if m:
            out.append({"amount": int(m.group(1)), "factor": f})
    return out

def holding_domain(unlock):
    """'Rising Industry' -> {"Industry": 3}; 'Sovereign Piety + Established Prowess' -> both;
    '1 Rising' / '4 Established' -> {"*": [(threshold, count)]} (any Domain(s))."""
    out = {}
    for part in str(unlock or "").split("+"):
        part = part.strip()
        m = _re_disp.match(r"(Rising|Established|Sovereign)\s+(Industry|Prowess|Cunning|Piety)$", part)
        if m:
            d, v = m.group(2), STANDING_THRESHOLDS[m.group(1)]
            out[d] = max(out.get(d, 0), v); continue
        m = _re_disp.match(r"(\d+)\s+(?:Domains?\s+at\s+)?(Rising|Established|Sovereign)$", part)
        if m:
            out.setdefault("*", []).append((STANDING_THRESHOLDS[m.group(2)], int(m.group(1))))
    return out

def _ht_parents(v):
    e = v.get("efficient") or []
    return [e] if isinstance(e, str) else list(e)

HOLDING_SIM = {
    name: {"tags": holding_combat_tags(v.get("innate", ""), sim=True),
           "domain": holding_domain(v.get("unlock", "")),
           "parents": _ht_parents(v),
           "root": bool(v.get("root")),
           "monument": bool(v.get("monument")) or v.get("scope") == "Realm",
           "upkeep": holding_upkeep(v.get("innate", ""))}
    for name, v in NODES.items()
}

# Per-culture profile, read straight from CULTURES (no new numbers): Domains, archetype, signature actions,
# Monuments and Wonders to build toward, and the radar ratings as weights.
# Dec 25 2026 (designer: "Set AI to trained", "make all these changes live"): the learned weights a "Trained AI" seat plays with (round r3 + wPro 0.3 = r4, learned from
# 1,008 simulated games, Simulator/learn.py; what each one scales: AI_TW_SPACE in board/js/59zzzzzzzzzzzzz_ai_trained.js). No rules in it; without it Trained = Hard.
AI_TRAINED = {"w": {
    "pStep": -0.5667, "pKeep": -0.1525, "pStick": 0.632, "pSov": 0.6789, "pStand": 0.0689, "pRace": -0.0436, "pChains": 1.1987, "pDecay": -0.0497,
    "pStInd": -0.9577, "pStPro": -0.0265, "pStPie": 0.0348, "pStCun": -0.2651, "vInfl": -0.2645, "vPO": -0.2151, "vAuth": 0.2739, "vBuild": -0.0841,
    "vFx": 0.2172, "qEcon": 0.6885, "qFaith": -0.0153, "qDipl": -0.212, "qHold": -0.0481, "qMon": -0.1473, "qEdict": 0.0559, "aMon": 0.9162,
    "aMonT": 0.0001, "aBuild": -0.4124, "aBuildT": -0.2418, "aRoot": 0.0333, "aSettle": -0.4134, "aSettleT": 0.0502, "aMuster": -0.6095, "aMusterT": -0.203,
    "aWar": 0.0532, "aPillage": 0.7647, "aCun": -0.7347, "aCunT": -0.6321, "aPiety": -0.5114, "aTrade": 1.2029, "aAlly": 0.396, "aGear": -0.7223,
    "aGearT": 0.387, "aTroop": -0.5463, "aDestab": -0.091, "aRaze": -0.5075, "gKeep": -0.5034, "gKing": -0.1311, "nFight": -0.4505, "nWar": -0.0424,
    "vPush": -0.2498, "rHitLead": -0.1741, "rHitMon": -0.4011, "rWarWeak": 0.2939, "rArm": -0.5678, "rPactArm": -0.7338, "rTradeLead": 2.2318, "rBehind": 0.0833,
    "rVoteLead": -1.2981, "rVoteMon": 2.1243, "wPro": 0.3,
}}

AI_PROFILES = {c: {"domains": v["domains"], "archetype": v["archetype"], "actions": v.get("actions", []),
                   "monuments": v.get("monuments", []), "wonders": v.get("wonders", []), "radar": v.get("radar", {}),
                   "prowess_coded": "Prowess" in v["domains"]}
               for c, v in CULTURES.items()}


# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 17 · PRINTED-TERM SWITCHES — PHASE_REFORM / CLAIM_TERMS / COMPANY_TERMS rewrite what players read; they run last
# ══════════════════════════════════════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    ok, problems = verify_bandit_tables()
    print(f"d{BANDIT_FACES} | bandit tables {'OK' if ok else 'FAIL'}")
    for p in problems:
        print("  " + p)
    print("Cunning:", die_table_weights(BANDIT_CUNNING_TABLE))
    print("Tactics:", die_table_weights(BANDIT_TACTIC_TABLE))
    print(bandit_cunning_text())

# ── Faction names: a faction is named by FACTIONS[k]['mechanic_name'] ("The Decider"); the dict key (the AI name)
# stays the engine id (saved games, CULTURES, pairings). Display layer only: NAME_DISPLAY / ALIASES.
# FACTIONS[k]['summary'] is the one-line gist (reference sheets, board selector); 'mechanic' stays the binding text.
FACTION_NAMES = {k: v["mechanic_name"] for k, v in FACTIONS.items() if v.get("mechanic_name")}
_FN_TXT = repr([NODES, FACTIONS, MOVEMENT_MODIFIERS, INFRASTRUCTURE, WONDERS, GLOSSARY, ACTIONS])
for _k, _v in list(FACTION_NAMES.items()):
    NAME_DISPLAY[_k] = _v; ALIASES[_k] = _v
    if _k.startswith("The ") and _re_disp.search(r"(?<!The )\b" + _re_disp.escape(_k[4:]) + r"\b", _FN_TXT):
        ALIASES[_k[4:]] = _v                                   # bare form where the data uses it ("Ancient Wilds")
# ── Faction -> FACTION_TERM: what players read for "Faction" (cards, rules, wiki, board). Engine ids stay
# (FACTIONS, CULTURES[*]['factions'], board state 'faction', {{TABLE:factions}}); display layer only.
FACTION_TERM = ("Heritage", "Heritages")
if FACTION_TERM[0] != "Faction":
    _FS, _FP = FACTION_TERM
    for _k, _v in {"Faction": _FS, "Factions": _FP, "faction": _FS.lower(), "factions": _FP.lower(),
                   "FACTION": _FS.upper(), "FACTIONS": _FP.upper()}.items():
        NAME_DISPLAY[_k] = _v; ALIASES[_k] = _v
def faction_body(k):
    """A faction's mechanic text (its title is FACTIONS[k]['mechanic_name'], the faction's displayed name)."""
    return str(FACTIONS.get(k, {}).get("mechanic", ""))
_ALIAS_RE = _re_disp.compile(
    r"\b(" + "|".join(_re_disp.escape(k) for k in sorted(ALIASES, key=len, reverse=True)) + r")\b")

# ── PHASE_REFORM text (runs last, after GLOSSARY_SEE / NAME_DISPLAY) ──────────────────────────────────────────
if PHASE_REFORM:
    GLOSSARY["Council Phase"] = (f"Summer's phase after the Empire Phase: clockwise from the Host, each player performs {WORKS_PHASE_ACTIONS} "
                                 f"{COUNCIL_DOMAIN} action{'s' if WORKS_PHASE_ACTIONS != 1 else ''}, paying {'its' if WORKS_PHASE_ACTIONS == 1 else 'each'} cost. " + ("It isn't an Envoy: no Influence or votes, and it Passes." if WORKS_PHASE_ACTIONS == 1 else "They aren't Envoys: no Influence or votes, and each one Passes."))
    if PIETY_CUNNING_PHASES:
        GLOSSARY["Cunning Phase"] = (f"Winter's phase after the Empire Phase: clockwise from the Host, each player may perform {CUNNING_PHASE_ACTIONS} "
                                     "Cunning action, paying its cost. It isn't an Envoy: no Influence or votes, and it Passes.")
        GLOSSARY_SEE["Cunning Phase"] = "cunning-phase"
        GLOSSARY["Piety Phase"] = (f"Spring's step after the Diplomacy Phase: clockwise from the Host, each player may perform {PIETY_PHASE_ACTIONS} "
                                   "Piety action, paying its cost. It isn't an Envoy: no Influence or votes, and it Passes.")
        GLOSSARY_SEE["Piety Phase"] = "piety-phase"
    GLOSSARY["Muster Phase"] = (f"Fall's phase after the Empire Phase: clockwise from the Host, each player performs "
                                f"{MUSTER_PHASE_ACTIONS} Muster action, paying its cost. It isn't an Envoy: no Influence or votes, and it Passes.")
    GLOSSARY_SEE["Muster Phase"] = "muster-phase"
    NAME_DISPLAY["Council Phase"] = ALIASES["Council Phase"] = "Works Phase"
    _ALIAS_RE = _re_disp.compile(r"\b(" + "|".join(_re_disp.escape(k) for k in sorted(ALIASES, key=len, reverse=True)) + r")\b")   # include the rename
    if "Council Phase" in GLOSSARY_SEE: GLOSSARY_SEE["Council Phase"] = "works-phase"
    # no Council Envoys: the Works Phase performs actions directly
    GLOSSARY.pop("Council Envoy", None); GLOSSARY_SEE.pop("Council Envoy", None)
    # every Envoy is sent in the Envoy Phase, so "Personal Envoy" names nothing apart (Dec 4 2026)
    GLOSSARY.pop("Personal Envoy", None); GLOSSARY_SEE.pop("Personal Envoy", None)
    GLOSSARY_CATEGORIES = [(c, [t for t in L if t not in ("Council Envoy", "Personal Envoy")]) for c, L in GLOSSARY_CATEGORIES]
    GLOSSARY["Diplomacy Phase"] = ("Spring's phase after the Empire Phase: players make Diplomacy offers to one another. "
                                   "The only time Diplomacy actions happen.")
    GLOSSARY_SEE["Diplomacy Phase"] = "diplomacy-phase"
    GLOSSARY_CATEGORIES = [(c, (lambda i: L[:i + 1] + (["Diplomacy Phase", "Piety Phase", "Muster Phase", "Cunning Phase"] if PIETY_CUNNING_PHASES else ["Diplomacy Phase", "Muster Phase"]) + L[i + 1:])(L.index("Council Phase")) if "Council Phase" in L else L) for c, L in GLOSSARY_CATEGORIES]   # beside the Works Phase
    # no Council vote and no Diplomacy Envoys
    GLOSSARY["Envoy"] = "Your means of acting: declare a Domain and spend 1 Envoy, and if it passes, choose and Perform an action of that Domain. How many you get, and how many actions each Performs, rise with the Era."
    GLOSSARY["Host"] = GLOSSARY["Host"].replace("(Council vote, ", "(")
    GLOSSARY["Max Influence"] = GLOSSARY["Max Influence"].replace(" (the Era's rank on Diplomacy Envoys)", "")
    GLOSSARY["Diplomacy"] = ("Sign Treaty, Negotiate and End Treaty: offers between players in the Diplomacy Phase "
                             "(Spring's Diplomacy Phase, the only one each year), not sent as Envoys.")
    for _e in ERAS.values():
        # every turn: the Era's Empire Phase action (Build or Repair) and its Envoys; Summer's Works and Fall's Muster come on top (Dec 22 2026)
        _pe, _ae, _wa = _e["personal_envoys"], _e["actions_per_envoy"], _e["council_actions_per_envoy"]
        _each = [f"1 {_e['empire_action']} action"] if _e.get("empire_action") else []
        if _pe: _each.append(f"{_pe} Envoy{'s' if _pe > 1 else ''} ({_ae} action{'s' if _ae > 1 else ''}{' each' if _pe > 1 else ''})")
        _e["envoys"] = (" + ".join(_each) + " per turn; " if _each else "") + (
            f"+{_wa} {COUNCIL_DOMAIN} action{'s' if _wa > 1 else ''} in Summer, +{MUSTER_PHASE_ACTIONS} Muster action{'s' if MUSTER_PHASE_ACTIONS > 1 else ''} in Fall")

# ── Glossary for the reduced games (Dec 22 2026): what a game without Bandits, or with the short Monument paths, never uses is
# taken out, so the wiki, the bot and the printed aids don't list it. Runs after every other glossary edit but the display ones.
def _gloss_drop(terms):
    global GLOSSARY_CATEGORIES
    for t in terms: GLOSSARY.pop(t, None); GLOSSARY_SEE.pop(t, None)
    GLOSSARY_CATEGORIES = [(c, [t for t in L if t not in terms]) for c, L in GLOSSARY_CATEGORIES]
    GLOSSARY_CATEGORIES = [(c, L) for c, L in GLOSSARY_CATEGORIES if L]
if not BANDIT_OPTIONS["bandits"]:
    _gloss_drop({"Bandit", "Outlaw Country", "Wild Outlaw Country", "Restored Order", "Local Unrest"})
    for _t, _a, _b in (("Presence", " (Bandit Armies included, Bandit Camps not)", ""),
                       ("War Weariness", " A Battle against Bandits neither adds to it nor ends it.", ""),
                       ("Spoils of War", " Against Bandits, gain the Era's Army cost from the bank instead.", ""),
                       ("Empire Phase", "), Bandits, ", "), Insurrection, "), ("Damaged", "Raze, Sack or Bandits", "Raze or Sack"),
                       ("Convert Timer", "", "")):
        if _t in GLOSSARY:
            if _a not in GLOSSARY[_t]: raise ValueError(f"GLOSSARY[{_t!r}]: no {_a!r} to take out with Bandits off")
            GLOSSARY[_t] = GLOSSARY[_t].replace(_a, _b)
if not INFRA_ON:
    _gloss_drop({"Improve", "Infrastructure", "Wonder", "Can Trade"})
    UPKEEP_TRACKS.pop(f"Infrastructure ({UPKEEP_TERM})", None); COSTS.pop("Infrastructure upkeep", None)
if NEW_ECON: _gloss_drop({"Hamlet", "Natural"})
PREPARED_ON = PREPARED in " ; ".join([str(v.get("innate", "")) for v in NODES.values()] + ([str(INFRASTRUCTURE)] if INFRA_ON else []))   # anything in play gives it
if not PREPARED_ON: _gloss_drop({PREPARED + " [Action] X"})
if SHORT_PATHS and not BANDIT_OPTIONS["bandits"]: _gloss_drop({BOLSTERED + " X"})   # nothing in the short paths gives it
if SHORT_PATHS:   # no weapon tiers (nor, with packages, shields or an Equip step): keep an equipment term only if something in play still names it
    _live = " ; ".join([str(v.get("innate", "")) for v in NODES.values() if not v.get("deprecated")]
                       + [str(INFRASTRUCTURE), str(STANDING_EFFECTS), str(TACTIC_MATRIX), str(TACTIC_NOTES), str(PACKAGE_RANGED), str(TERRAIN), str(globals().get("TACTICAL_TERRAIN", ""))]
                       + [str(c.get("mechanic", "")) for c in CULTURES.values()]
                       + ([str(x) for x in (WEAPONS, RANGED, ARMORS, SHIELDS)] if TIER_GEAR else []))
    _eq = [str(t) for c, L in GLOSSARY_CATEGORIES if c in ("Equipment Keywords", "Loadout Unlocks", "Equipment Tiers") for t in L]
    _live += " ; " + " ; ".join(str(d) for r, d in TIER_DISPLAY.items() if r and d and _re_disp.search(r"\b" + r + r"\b", _live))   # a tier counts under the name players read
    _stem = lambda t: _re_disp.sub(r" (X|\[.*?\])$", "", t)
    GLOSSARY_UNUSED_GEAR = {t for t in _eq if not _re_disp.search(r"\b" + _re_disp.escape(_stem(t)) + r"\b", _live)}
    if PACKAGE_RANGED: GLOSSARY_UNUSED_GEAR.discard(NO_PARRY)   # Ranged names it
    _gloss_drop(GLOSSARY_UNUSED_GEAR)
    for _t, _w, _a in ((DEADLY, DESTROY_SHIELD, f", and so does {DESTROY_SHIELD};"), (MINUS_1_TBH, "Hook X", " Hook X ignores up to X of it.")):   # Dec 23 2026: no mention of gear nothing here gives
        if _w in GLOSSARY_UNUSED_GEAR:
            if _a not in GLOSSARY[_t]: raise ValueError(f"GLOSSARY[{_t!r}]: no {_a!r} to take out")
            GLOSSARY[_t] = GLOSSARY[_t].replace(_a, ";" if _a.endswith(";") else "")
    _gloss_drop({k for k in HOLDING_KEYWORDS if k not in _live})   # Dec 23 2026: Holding keywords nothing here gives (Beachhead Assault went with the Harbor)
    GLOSSARY["Body of Water"] = GLOSSARY["Body of Water"].split(" Your Harbor's")[0]
    if "Ranged Weapons" in GLOSSARY: GLOSSARY["Ranged Weapons"] = "Ranged weapons: " + ", ".join(RANGED if TIER_GEAR else PACKAGE_RANGED) + "."

if TIER_GEAR: _gloss_drop({"Body of Water"})   # only Corsair Fleet named it
if PROOF:
    for _k in (GUSSETED, ARTICULATED): GLOSSARY.pop(_k, None)
    GLOSSARY["Proof X"] = "Your Armor Save can't be worse than X+. The lowest X applies."
    for _c, _L in GLOSSARY_CATEGORIES:
        if ARTICULATED in _L: _L[_L.index(ARTICULATED)] = "Proof X"
        if GUSSETED in _L: _L.remove(GUSSETED)
if TIER_GEAR and DEADLY_THR < FOCUSED_THR:   # Deadly, Cleave and Destroy Shield on an Unmodified 8+
    GLOSSARY[DEADLY] = (f"On an Unmodified {DEADLY_THR}+ Strike: that Strike has AP -{DEADLY_AP}, the defender can at best Parry it on a {PIVOTAL} roll, and it can't be {RECOVER}ed."
                        " Written \"(Ranged Weapons)\" or \"(Melee Weapons)\", it applies only while that kind of weapon is Equipped.")
    GLOSSARY[CLEAVE] = f"On an Unmodified {CLEAVE_THR}+ Strike: roll one extra Strike die at your modified to-Strike. If it Strikes on an Unmodified {CLEAVE_THR}+, roll another."
    if DESTROY_SHIELD in GLOSSARY: GLOSSARY[DESTROY_SHIELD] = f"On an Unmodified {DEADLY_THR}+ Strike: the target loses its Shield attributes for the rest of the Battle."
if TIER_GEAR:   # the draft's gear words the full game doesn't have
    GLOSSARY.update({"Pierce +X": "Your weapons gain -X AP. Adds up across Holdings.", "Ranged Strike +X": "Your Ranged Weapons gain +X to Strike."})
    next(L for c, L in GLOSSARY_CATEGORIES if c == "Loadout Unlocks").extend(["Pierce +X", "Ranged Strike +X"])

def gear_sources():
    """{item: [tier, Holdings]}: what unlocks each weapon, armour and Shield (TIER_GEAR): the tier a Holding unlocks it with, then the
    Holdings that name it; none for what every Army has."""
    out = {k: [] for t in (WEAPONS, RANGED, ARMORS, SHIELDS) for k in t if k and k not in WEAPON_2H_PROFILES}
    for n, v in NODES.items():
        for c in expand_unlock_lists(_ht_strip(v.get("innate", ""))).split(";"):
            m = _re_disp.fullmatch(r"\s*Unlocks\s+(.+?)\s*", c)
            if m and m.group(1) in out: out[m.group(1)].append(n)
    txt = " ; ".join(str(v.get("innate", "")) for v in NODES.values())
    for tbl, what in ((WEAPONS, "(?:Weapons|Equipment)"), (ARMORS, "Equipment"), (SHIELDS, "Equipment")):
        for k, x in tbl.items():
            if k in out and k not in CAVALRY_WEAPONS and x.get("tier") and _re_disp.search(r"\b" + x["tier"] + " " + what, txt):
                out[k].insert(0, display_tier(x["tier"]))
                if tbl is SHIELDS: out[k][1:1] = [display_tier(a) for a, b in TIER_GEAR_SHIELD_FALLBACK.items() if b == x["tier"] and _re_disp.search(r"\b" + a + " " + what, txt)]
    return out

def package_rows():
    """[(gear, Holding), ...] for the short paths' gear list: every gear line an active Holding prints, weapons first."""
    kinds = {"weapon": [], "armor": [], "shield": [], "other": []}
    for n, v in NODES.items():
        if v.get("deprecated"): continue
        for c in (x.strip() for x in _ht_strip(v.get("innate", "")).split(";")):
            sp = package_spec(c)
            if not sp: continue
            k = "weapon" if "weapons" in sp else "armor" if "armor" in sp else "shield" if ("tower" in sp or "shielded" in sp or "save_mod" in sp) else "other"
            kinds[k].append((c, n))
    return kinds

# ── CLAIM_TERMS: what players read for "Envoy" (runs after PHASE_REFORM, whose glossary text says "Envoy"). Phrases first
# (longest wins) fix the grammar ("send an Envoy" -> "issue an Edict"); the bare nouns catch the rest.
CLAIM_DISPLAY = {
    'an Envoy of yours': 'your Edict',
    'Every player sends their Envoys; they are voted on': 'Every player issues their Edicts; they are voted on',
    'declare a Domain and spend 1 Envoy': 'issue an Edict in a Domain',
    'a Cunning Envoy you sent Failed': 'a Cunning Edict you issued Failed',
    'send all of your Prowess Envoys': 'issue all of your Edicts in Prowess',
    "You can't send Industry Envoys": "You can't issue Industry Edicts",
    "you can't send Piety Envoys": "you can't issue Piety Edicts",
    'you must send a Prowess Envoy': 'you must issue a Prowess Edict',
    'A Prowess Envoy you send': 'A Prowess Edict you issue',
    'send another Cunning Envoy': 'issue another Cunning Edict',
    'Supports an Envoy you sent': 'Supports an Edict you issued',
    'send all Prowess Envoys': 'issue all Prowess Edicts',
    "while it's sent and resolved": "while it's issued and resolved",
    'choose an Envoy: its sender': 'choose an Edict: the player issuing it',
    'the player sending it': 'the player issuing it',
    'except the sender': 'except the player issuing it',
    'one Envoy you sent': 'one Edict you issued',
    'sent in the Envoy Phase': 'issued in the Court Phase',
    'Envoy you sent': 'Edict you issued',
    'Envoys sent': 'Edicts issued',
    'Envoy you send': 'Edict you issue',
    'sent as Envoys': 'issued as Edicts',
    'sends their Envoys': 'issues their Edicts',
    'send another Envoy': 'issue another Edict',
    'send all Envoys': 'issue all Edicts',
    'sends a free Envoy': 'issues a free Edict',
    'Sent Envoy': 'Issued Edict',
    'Send an Envoy': 'Issue an Edict',
    'sends an Envoy': 'issues an Edict',
    'send an Envoy': 'issue an Edict',
    'Envoys lose their voice': 'Edicts lose their force',
    'Envoy Resolution Table': 'Edict Table',
    'Envoy Resolution table': 'Edict table',
    'Envoy Outcome table': 'Edict Outcome table',
    'Resolving an Envoy': 'Resolving an Edict',
    'Sending an Envoy': 'Issuing an Edict',
    'During Envoy Declaration': 'While issuing Edicts',
    'Envoy Declaration': 'Issue Edicts',
    'Declare Envoys': 'Issue Edicts',
    'Envoy Phase': 'Court Phase',
    'Envoys & Voting': 'Edicts & Voting',
    'envoys Recoup': 'Edicts Recoup',
    'envoys give': 'Edicts give',
    "An Envoy's": "An Edict's",
    'an Envoy': 'an Edict',
    'An Envoy': 'An Edict',
    "Envoy's": "Edict's",
    'Envoys': 'Edicts',
    'Envoy': 'Edict',
}
if CLAIM_TERMS:
    NAME_DISPLAY.update(CLAIM_DISPLAY); ALIASES.update(CLAIM_DISPLAY)
    _ALIAS_RE = _re_disp.compile(r"\b(" + "|".join(_re_disp.escape(k) for k in sorted(ALIASES, key=len, reverse=True)) + r")\b")

# ── COMPANY_TERMS: what players read for "Army" (Force since Dec 20 2026). Article phrases first; the bare nouns catch the rest.
COMPANY_DISPLAY = {
    'an Army': 'a Force', 'An Army': 'A Force', 'an army': 'a force', 'AN ARMY': 'A FORCE',
    'Armies': 'Forces', 'Army': 'Force', 'armies': 'forces', 'army': 'force',
    'ARMIES': 'FORCES', 'ARMY': 'FORCE',
}
if COMPANY_TERMS:
    NAME_DISPLAY.update(COMPANY_DISPLAY); ALIASES.update(COMPANY_DISPLAY)
    _ALIAS_RE = _re_disp.compile(r"\b(" + "|".join(_re_disp.escape(k) for k in sorted(ALIASES, key=len, reverse=True)) + r")\b")


# ══════════════════════════════════════════════════════════════════════════════
# RULEBOOK VALUES (publisher pass, Dec 23 2026): lists and worked examples the rules print. Every number is read from the
# data above; the asserts stop the build if a rule change makes an example wrong.
# ══════════════════════════════════════════════════════════════════════════════
PLAYER_COUNT_TEXT = "3–7"
SETUP_STEP_PLAYERS = 5 + int(bool(HERITAGES)) + int(bool(BANDIT_OPTIONS["bandits"]))
SETUP_STEP_FIRST = SETUP_STEP_PLAYERS + 1
_NUMWORD_CARDS = {4: "four", 5: "five", 6: "six"}
_EDICT_CARDS = _NUMWORD_CARDS[len(COURT_SESSIONS) + 1]
PLAYER_PIECES = f"a player mat, your {_EDICT_CARDS} Edict cards, a deck of Tactic cards and the pieces of one color"
COMPONENTS = [
    "**For the table:** a map for your number of players, the Realm panel, the Court mat, the Infrastructure Board, the Host token, and the Monument track cards.",
    f"**For each player:** a player mat, {_EDICT_CARDS} Edict cards (one for each Domain, and a {ENVOY_CARD_DOUBLE}), a deck of Tactic cards, and pieces in one color to mark Forces, Settlements, Wards, Domains and Public Order.",
    f"**Shared:** ten-sided dice (D{FACES}), gold, Influence tokens, markers for Outlaw Country and Bandit Camps, and counters for Timers, Retinues, Endurance and Fatigue.",
]
HOLDINGS_INTRO = ("Each Holding is listed once. Holdings that need a Standing in one Domain are under that Domain; those that need Standings in "
                  "several are together at the end." + (" *(Natural)* marks a Holding that can be built in a Hamlet." if not NEW_ECON else ""))

def _rule_examples():
    n = lambda x: f"{x:,}"
    base, up = STANDING_RANK["Untested"], STANDING_RANK["Rising"]
    # vote: a Rising player's Edict, a Rising rival Opposes the most they can, an Untested player Supports 1
    net = up - up + base
    assert ENVOY_OUTCOME_THRESHOLDS["Passed"] <= net < ENVOY_OUTCOME_THRESHOLDS["Endorsed"]
    vote = (f"**Example.** Anna, Rising in Prowess, issues a Prowess Edict: its Authority is {up}. Ben, also Rising, Opposes {up}, the most a Rising "
            f"player can spend. Cara, Untested, Supports {base}. The Net Authority is {up} − {up} + {base} = {net}, so the Edict Passes.")
    # chain: the first three links of a real line
    a, b, c = "Furnace", "Blacksmith", "Finery"
    line = lambda x: NODES[x].get("efficient") if isinstance(NODES[x].get("efficient"), list) else [NODES[x].get("efficient")]
    assert NODES[a].get("root") and a in line(b) and b in line(c)
    chain = (f"**Example.** Anna's capital has a {display(a)}, a Root, on one of its Wards. Once it's finished, and Anna has the Standing it needs, a "
             f"{display(b)} can go on top of it, and later a {display(c)} on top of that. All three stay active and share the one Ward.")
    # winter: a Town, a Village and one Army in Ascension
    T, V, A = SETTLEMENTS["Town"], SETTLEMENTS["Village"], ERAS["Ascension"]["army_cost"]
    tax, upk = T["tax_income"] + V["tax_income"], T["upkeep"] + V["upkeep"]
    winter = (f"**Example.** In Ascension, Anna has a Town, a Village and one Force. In Winter the Town's Tax Income is {n(T['tax_income'])} and the "
              f"Village's {n(V['tax_income'])}. Their {UPKEEP_TERM} is {n(T['upkeep'])} + {n(V['upkeep'])}, and the Force's {SUPPLY_TERM} is {n(A)}. "
              f"The Winter leaves {n(tax)} − {n(upk)} − {n(A)} = {n(tax - upk - A)} gold.")
    assert tax - upk - A > 0
    x, y = 12, 8
    trade = (f"**Example.** Anna has Craft {x} and Ben has Craft {y}. In {SEASONAL_ECONOMY['trade_season']}, their Trade Agreement pays each of them "
             f"({x} + {y}) × {TRADE_RULES['income_per_craft']} = {n((x + y) * TRADE_RULES['income_per_craft'])} gold.")
    # skirmish: ten Warriors charge ten Levies; dice results are chosen, every target number is computed
    R1, R2, W1, W2, A1, A2 = "Man-at-Arms", "Levy", "Arming Sword", "Farm Tools", "Chainmail", "Gambeson"
    r1, r2, w1, w2, a1, a2 = RETINUES[R1], RETINUES[R2], WEAPONS[W1], WEAPONS[W2], ARMORS[A1], ARMORS[A2]
    m1, m2 = TACTIC_MATRIX[("Charge", "Flank")]
    i1, i2 = w1["init"] + m1["I"], w2["init"] + m2["I"]
    s1, s2 = r1["to_hit"] - m1["TH"], r2["to_hit"] - m2["TH"]                # the roll each side needs
    d2, d1 = a2["save"] - w1["ap"] - m2["TS"], a1["save"] - w2["ap"] - m1["TS"]
    assert INITIATIVE_MAX >= i1 > i2 > INITIATIVE_MIN and not m1["TS"] and not m2["TS"] and d2 <= FACES
    k, hit, saved, panic = 10, 7, 1, 2
    lost = hit - saved; left = k - lost; dice = min(left, MORALE_DICE_MAX); back = left - panic
    assert k <= FRONT_LINE_MAX and lost >= PANIC_CASUALTY_THRESHOLD and dice >= panic and back > 0
    W = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 9: "nine", 10: "ten"}
    dt = lambda t: display(t)
    skirmish = "\n".join([
        f"**Example.** Anna's Force attacks Ben's. Each has {W[k]} Retinues and no shields. Anna has {display(R1)} with {display(W1)}s "
        f"(AP {str(w1['ap']).replace('-', '−')}, Initiative +{w1['init']}) and {display(A1)} ({a1['save']}+). Ben has {display(R2)} with {display(W2)}s "
        f"(AP {w2['ap']}, Initiative +{w2['init']}) and {display(A2)} ({a2['save']}+).",
        f"**Tactics.** Anna plays {dt('Charge')}, Ben plays {dt('Flank')}. The Tactic Matrix gives Anna Initiative {m1['I']:+d} and Strike {m1['TH']:+d}, and Ben "
        f"Initiative {m2['I']:+d} and Strike {m2['TH']:+d}.".replace("-", "−"),
        f"**Initiative.** Anna has {i1} and Ben {i2}, so Anna Strikes first.",
        f"**Strike.** {display(R1)} Strike on {r1['to_hit']}+. With +{m1['TH']}, a roll of {s1} is enough. {W[hit].capitalize()} of the {W[k]} dice Strike.",
        f"**Defend.** {display(A2)} saves on {a2['save']}+. Against AP {str(w1['ap']).replace('-', '−')}, that takes a roll of {d2}{'' if d2 == FACES else ' or more'}. {W[saved].capitalize()} "
        f"Strike is saved; {W[lost]} {display(R2)} are casualties.",
        f"**Panic check.** {W[lost].capitalize()} casualties is {W[PANIC_CASUALTY_THRESHOLD]} or more, so Ben checks at once: {W[dice]} dice, one for each "
        f"Retinue left, each needing {r2['shaking']}+. {W[panic].capitalize()} fail, and {W[panic]} more leave the field.",
        f"**Strike back.** Ben's last {W[back]} Strike on {r2['to_hit']}+, which at −{-m2['TH']} takes a roll of {s2}. One does. Anna's {display(A1)} needs {d1}+, and fails. "
        f"{W[k - 1].capitalize()} {display(R1)} remain.",
        f"**Fatigue.** Each Force loses 1 Endurance. Neither is at 0, so the next Skirmish begins."])
    return {"vote": vote, "chain": chain, "winter": winter, "trade": trade, "skirmish": skirmish}
RULE_EXAMPLES = _rule_examples()

# ── long actions, step by step ──
# [opening line, step, step, ...] for actions whose effect ran to a paragraph; the action's `effect` (what the video game shows) is the same text joined.
ACTION_STEPS = {
    "Muster": [
        "Raise a new Army or Reinforce one you have, then set its Muster Timer.",
        "**Raise** \u2014 if you have fewer Armies than your Era allows, choose a Retinue type, pay the Era's Army cost (plus every Supply +X, minus every Supply -X, never below 0) and place a new Army in a Settlement you Control.",
        "**Reinforce** \u2014 move one of your Armies up to its Speed. It must end in your Reach and outside every non-allied Presence, or in a Settlement you Control. Reinforcing costs nothing.",
        "**Muster Timer** \u2014 choose how many Retinues to recruit; an Army can't exceed 25. Set a Muster Timer of that number \u00f7 your combined Muster Limit, rounded up. Each turn it counts down, the Army gains Retinues up to your combined Muster Limit.",
        "**Hurry** \u2014 Reinforcing an Army that already has a Muster Timer lowers that Timer by 1 instead, and the Army gains Retinues up to your combined Muster Limit at once.",
        "**Combined Muster Limit** \u2014 the total Muster Limit of your Settlements whose Reach includes the Army's Territory. A besieged Settlement's Muster Limit is 0; an active Muster Timer there doesn't count down and may be canceled at any time.",
        "A Mustered Army (Raised or Reinforced) is restored to full Endurance.",
    ],
    "Pillage": [
        "Move one of your Armies up to its Speed, ending in the Reach of an at-war player's Settlement that has no Siege Timer.",
        "In the Season step of every Season, the Army Extorts that Settlement's Holding Income (the gold its Holdings give in Summer).",
        "While it Pillages, the Army gains Strained.",
        "A Settlement is Pillaged once per Season. If more than one player's Army is Pillaging it, the player with the highest Prowess value Pillages it (if tied, whoever began first).",
        "The Pillage ends when the war ends, the Settlement is besieged, or the Army leaves its Reach, Battles, Lays Siege or Marches.",
    ],
    "Convert": [
        "Choose another player's Settlement closest to your Reach. It can't be their capital, besieged or under a Convert Timer, and their Public Order must be -10 or lower. Set a Convert Timer 4.",
        "When it reaches 0, if their Public Order is still -10 or lower, the Settlement joins your empire (see Capture) and you both gain Doubt +5. Otherwise the Convert fails.",
    ],
    "Sign Treaty": [
        "Ask players to agree, then choose one and both sign it:",
        "**Peace Treaty** \u2014 end the war and every Siege between you; set Truce Timer 4.",
        "**Trade Agreement** \u2014 begin trading. Its first Trade Income comes next Spring.",
        "**Alliance** \u2014 join, form or invite to a Defensive or Military Alliance. A player can't be in more than one Alliance.",
        "When acting on behalf of an Alliance, End Treaty requires all allies to agree.",
    ],
}
for _n, _s in ACTION_STEPS.items():
    ACTIONS[_n]["effect"] = " ".join(_s).replace("**", "")
    ACTIONS[_n]["notes"] = []


# How a culture plays, in plain words ("Pure Engine" and the like are card-game terms); the AI keeps reading CULTURES' archetype
ARCHETYPE_DISPLAY = {"Pure": "single-Domain", "Sustained": "steady", "Scaling": "late-game", "Fluid": "adaptable",
                     "Engine": "economy", "Aggro": "attack", "Tempo": "disruption", "Control": "defense"}
def archetype_text(a):
    t = " ".join(ARCHETYPE_DISPLAY.get(w, w) for w in str(a or "").split()); return t[:1].upper() + t[1:]

# ── reminders for the printed aids ──
# The turn, a Skirmish and each achievement in a few words (player_aid.py, combat_sheet.py). Step names are the rulebook's; the aids check that,
# and that every number here is in the rule it shortens.
_LAT = [e for e, v in ERAS.items() if v.get("empire_action")]                # the Eras that give a Build or Repair action each turn
TURN_CUES = {
    "Empire Phase": {
        "Timers": "Every Timer -1. Resolve each one at 0",
        "Start of the phase": "Each Empire Phase effects",
        "Build": ("" if len(_LAT) == len(ERAS) else f"In {' and '.join(_LAT)}: ") + f"1 {ERAS[_LAT[0]]['empire_action']} action each, no vote",
        "Season": "Collect the Season's gold. In Winter, pay Upkeep and Supply. Then Extorts",
        **({"Bandit Mechanics": "Bandit Camps grow, then act"} if BANDIT_OPTIONS["bandits"] else
           {"Insurrection": f"At Public Order {PO_MIN}, once per Year: pay the Era's Army cost or Disband an Army"}),
        "Influence & Envoys": "Gain the Era's, plus every Influence +X you have",
        "Public Order": "Add your Faith, subtract your Doubt",
    },
    "Season Phase": {
        "Spring": "Diplomacy Phase: offers, Treaties and deals",
        "Summer": f"Works Phase: {WORKS_PHASE_ACTIONS} Industry action{'s' if WORKS_PHASE_ACTIONS > 1 else ''}, no vote",
        "Fall": "Muster Phase: 1 Muster action, no vote",
        "Winter": "None",
    },
    "Envoy Phase": {
        "Issue Envoys": "One Envoy card face down for each Envoy you have. Reveal together",
        "Forum": "Talk over every Envoy. No more talking about them until the votes are in",
        "Intrigue Step": "Host first, clockwise: Intrigue Step effects",
        "Vote": "No talking. Prowess, Cunning, Piety, Industry. In each, the highest value in the Domain votes first",
        "Tally Step": "Clockwise from the Host: Tally Step effects",
        "Resolve": "In the same order, highest value first: choose the action, pay its cost, carry it out",
    },
    "Rest Phase": {
        "Discard": "Unused Envoys and Influence",
        "Regain Endurance": "+1 for each Army without Strained. Then remove Strained",
        "Sally Forth": "The besieged may Sally Forth; " + ("a Force inside must before the Siege Timer reaches 0. Either" if SIEGE_BOTH else "either") + " side of a Siege may offer a deal",
        "Intercept": "Each Army may Battle a non-allied Army in its Presence",
        "Season": "Advance it. In Spring, a new Year begins",
        "Domain Point": "Raise one of your Domains by 1",
        "Change Host": "Pass the Host token clockwise",
    },
}
SKIRMISH_CUES = {
    "Form the line": f"Up to {FRONT_LINE_MAX} Retinues in front, up to {RESERVE_MAX} in reserve",
    "Choose Tactics": "Both in secret, then reveal. No Fall Back in the first Skirmish",
    "Initiative": f"Add your bonuses (up to +{INITIATIVE_MAX}), then subtract your penalties. Higher Strikes first; if tied, both at once. At {INITIATIVE_MIN} or lower you Blunder",
    "Strike": f"A D{FACES} for each Retinue in front, at or above its Strike number. An Unmodified {DEADLY_THR}+ may trigger Cleave, Deadly or Destroy Shield",
    "Defend": f"For each Strike: Parry, then Save (D{FACES}, lowered by AP and raised by the shield, at or above the armor's value), then Heal. Then the other side fills its line and Strikes back",
    "Panic check": f"A side with {PANIC_CASUALTY_THRESHOLD} or more casualties tests Morale",
    "Fatigue": f"Each side loses 1 Endurance. At 0: a Break check, then a Fatigue token (Morale -{FATIGUE_MORALE})",
    "End the Skirmish": "Refill the lines and begin again",
}
RENOWN_REMINDERS = {
    "Sovereign Standing": "First to reach Sovereign in a Domain",
    "Monument": "Complete a Monument",
    **({"Wonder": "First to complete a Wonder"} if INFRA_ON else {}),
    "Wealth": "Pay 100000 gold in your Empire Phase, once" if NEW_ECON else "First to hold 100000 gold for five turns",
    "Vassalize": "Control a rival's capital",
    **({"Metropolis": "Expand your capital to a Metropolis, once"} if "Metropolis" in EDICTS and not EDICTS["Metropolis"].get("deprecated") else {}),
    "Living Saints": f"First to hold Public Order {PO_MAX} for five turns",
    "Imperium": "Most Territories in your Reach when the game ends",
    "Political Mastermind": "First to gain 10 Mastermind tokens, one for each vote your Influence decides",
    "Agent of Chaos": "First with a Cunning action Endorsed against every other player",
    "Last Alliance Standing": "Every remaining player is in one Alliance. The game ends",
}
