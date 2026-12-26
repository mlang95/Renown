"""dice_config — single source for die size across both combat engines.

Import this; never hardcode a face count. Changing FACES here changes every
threshold, RNG bound, cap clip and rout test in the vectorized and scalar
engines simultaneously.

Values can be overridden per-run via environment variables (RENOWN_FACES,
RENOWN_FOCUSED_THR, RENOWN_FATIGUE_STRIKE, RENOWN_FATIGUE_MORALE,
RENOWN_AUTO_PASS_FLOOR). run_tournament_d10.py sets these so multiprocessing
workers spawned on Windows inherit the same dice settings as the parent —
without them a worker would silently re-read the file defaults and produce
results from a different die than the one you asked for.
"""
import os
import re as _re
_BONUS_STATS = ("Parry", "Save", "Strike", "Shake", "Init", "AP", "FoeParry")   # FoeParry +N: foes Parry this army N worse
_BONUS_RE = _re.compile(r'^(Parry|Save|Strike|Shake|Init|AP|FoeParry)\s*([+-]\d+)$')
_LEGACY = {"+1I": ("Init", 1), "+1TH": ("Strike", 1), "Improved Parry": ("Parry", 1)}
# NB: "Shake +1" is NOT in _LEGACY — it already matches the regex natively.

def parse_bonuses(tags):
    """Sum every '<Stat> +N' tag (+ legacy aliases) into {stat: total}, cumulative.
    +N = better for the wielder for every stat; AP uses -N (more negative = more AP)."""
    out = {s: 0 for s in _BONUS_STATS}
    for t in tags:
        t = str(t).strip()
        if t in _LEGACY:
            s, a = _LEGACY[t]; out[s] += a; continue
        m = _BONUS_RE.match(t)
        if m:
            out[m.group(1)] += int(m.group(2))
    return out

def _env_int(name, default):
    raw = os.environ.get(name)
    if raw is None or str(raw).strip() == "":
        return default
    raw = str(raw).strip()
    if raw.lower() in ("none", "null"):
        return None
    try:
        return int(raw)
    except ValueError:
        return default

import json

# ── Run manifest ─────────────────────────────────────────────────────────────
# run_tournament_d10.py writes lab_out/last_run.json with every resolved knob.
# Doc/card builds read it so printed rules match the last simulated ruleset.
# Opt-in: without RENOWN_USE_LAST_RUN=1 the file defaults below apply, so a
# stray sweep can never silently repaint the rulebook.
_MANIFEST = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                         os.pardir, "lab_out", "last_run.json")
_RUN = {}
SOURCE = "defaults"
if os.environ.get("RENOWN_USE_LAST_RUN") == "1":
    try:
        with open(_MANIFEST, encoding="utf-8") as fh:
            _RUN = json.load(fh)
        SOURCE = f"last_run {_RUN.get('tag', '?')} @ {_RUN.get('utc', '?')}"
    except (OSError, ValueError):
        _RUN = {}          # no run yet, or mid-write — defaults stand

def _knob(name, default):
    """env var > manifest > file default."""
    raw = os.environ.get(f"RENOWN_{name}")
    if raw is not None and str(raw).strip() != "":
        return _env_int(f"RENOWN_{name}", default)
    if name in _RUN.get("dice", {}):
        v = _RUN["dice"][name]
        return None if v in (None, "None") else int(v)
    return default
    
# ── Core dice settings ───────────────────────────────────────────────────────
FACES           = _knob("FACES", 10)                    # die size for every combat roll
ROUT_THR        = _knob("ROUT_THR", FACES + 1)          # modified Morale target >= this Routs
_TIER_GEAR      = os.environ.get("RENOWN_GAME") == "boardgame" or os.environ.get("RENOWN_SHORT_PATHS", "0") == "1" and os.environ.get("RENOWN_TIER_GEAR", "0") == "1"   # the board game version (data: TIER_GEAR)
FOCUSED_THR     = _knob("FOCUSED_THR", 8 if _TIER_GEAR else FACES)     # Focused fires on this natural result or higher (Dec 24 2026, designer: 8+ for every trigger in the board game version)
DEADLY_THR      = _knob("DEADLY_THR", 8 if _TIER_GEAR else FOCUSED_THR)      # Deadly triggers on this natural result or higher (Dec 23 2026, designer: 8+ in the board game version)
CLEAVE_THR      = _knob("CLEAVE_THR", 8 if _TIER_GEAR else FOCUSED_THR)      # Cleave: the same (a weapon with both uses the lower one)
RIPOSTE_THR     = _knob("RIPOSTE_THR", FOCUSED_THR)     # a Parry of this natural result or higher Ripostes
POISON_THR      = _knob("POISON_THR", FOCUSED_THR)      # Poison: a Save of this natural result or higher fails, and only this Heals the wound
DEADLY_PARRY_THR = _knob("DEADLY_PARRY_THR", FOCUSED_THR)   # the best a Parry against a Deadly Strike can be
DEADLY_PARRY_MOD = _knob("DEADLY_PARRY_MOD", 1 if _TIER_GEAR else 0)   # Dec 24 2026 (designer), board game version: a Deadly Strike's Parry is this much worse, instead of the limit above (0 = that limit)
DEADLY_HEAL_MOD  = _knob("DEADLY_HEAL_MOD", 1 if _TIER_GEAR else 0)    # the same ruling: a Deadly Strike can be Healed, at this much worse (0 = never)
SHIELDED_VALUE  = _knob("SHIELDED_VALUE", 2 if _TIER_GEAR else 1)            # what plain "Shielded" takes off the attacker's Strike roll (Dec 23 2026, designer: the board game version has one value, 2)
CAP_THR         = _knob("CAP_THR", FACES)               # worst printable target (the "6+" ceiling on d6)
AUTO_PASS_FLOOR = _knob("AUTO_PASS_FLOOR", 2)           # target below this auto-passes; None deletes the rule
FATIGUE_STRIKE  = _knob("FATIGUE_STRIKE", 2)            # per-token Strike penalty (magnitude)
FATIGUE_MORALE  = _knob("FATIGUE_MORALE", 2)            # per-token Morale penalty (magnitude)


def proc_thr(tags):
    """The natural Strike result a weapon's Deadly / Cleave triggers on, before any "Crit +N"."""
    return min([FOCUSED_THR] + ([DEADLY_THR] if "Deadly" in tags else []) + ([CLEAVE_THR] if "Cleave" in tags else []))


# ── Derived helpers ──────────────────────────────────────────────────────────
def p_success(target):
    """Probability one die meets `target`+, honouring the auto-pass floor."""
    if AUTO_PASS_FLOOR is not None and target < AUTO_PASS_FLOOR:
        return 1.0
    if target > FACES:
        return 0.0
    return (FACES - target + 1) / FACES


def p_fail(target):
    return 1.0 - p_success(target)


def describe():
    return (f"d{FACES} | Focused {FOCUSED_THR}+ | Rout {ROUT_THR}+ | cap {CAP_THR}+ | "
            f"Fatigue -{FATIGUE_STRIKE}/-{FATIGUE_MORALE} | auto-pass {AUTO_PASS_FLOOR} | "
            f"Parry {PARRY_BASE}+ | Recover {RECOVER_BASE}+ | "
            f"Deadly {DEADLY_MODE} {DEADLY_AP} | Unstoppable +{UNSTOPPABLE_MOD} | ImpParry -{IMPROVED_PARRY_MOD}" + f" | src {SOURCE}")


# ── Additional printed thresholds (data-side defaults, engine-visible) ───────
PARRY_BASE    = _knob("PARRY_BASE", 8)    # base Parry target
RECOVER_BASE  = _knob("RECOVER_BASE", 8) # worst rung of the Recover ladder
DEADLY_AP     = _knob("DEADLY_AP", 10)    # Deadly AP: "set" mode (default since Nov 7 2026) = a Deadly Strike HAS AP -N; "additional" = +N on top of the weapon
def _env_str(name, default):
    raw = os.environ.get(name)
    return default if raw is None or str(raw).strip() == "" else str(raw).strip()
# Tournament only: 1 = no army picks the Fall Back Tactic (a weapon limited to Fighting Formation / Fall Back,
# e.g. the Arquebus, then always plays Fighting Formation). 0 = Fall Back allowed from the second Skirmish.
NO_FALL_BACK = str(os.environ.get("RENOWN_NO_FALL_BACK", "1")).strip() not in ("0", "", "false", "False")
# Rout timing (Dec 23 2026, lab brought in line with RULES Skirmish steps 7-8 and the board): a side Routs in the Skirmish whose Fatigue
# token takes its Morale to ROUT_THR or worse. 0 = the old lab timing (it Routed at its next check, one Skirmish later).
ROUT_ON_TOKEN = str(os.environ.get("RENOWN_ROUT_ON_TOKEN", "1")).strip() not in ("0", "false", "False")
# Dual Wield (Nov 10 2026): a rerolled Parry can't Riposte (the rule, default 0); 1 = the old rule (a rerolled Parry can Riposte)
DW_REROLL_RIPOSTE = str(os.environ.get("RENOWN_DW_REROLL_RIPOSTE", "0")).strip() not in ("0", "", "false", "False")
# Florentine (Nov 19 2026 trial). "floor" = while Dual Wielding, Parry can't be worse than FOCUSED_THR-1 (9+ on d10),
# Deadly Strikes included, and the Army has Riposte +1; no reroll. "reroll" = the Nov 10 rule (a failed Parry is rerolled once).
FLORENTINE_MODE = _env_str("RENOWN_FLORENTINE", "floor").lower()
DW_PARRY_FLOOR = _knob("DW_PARRY_FLOOR", 8 if _TIER_GEAR else FOCUSED_THR - 1) if FLORENTINE_MODE == "floor" else 0   # 0 = reroll rule
# Initiative rules (defaults from the data: INIT_CAP_BEFORE_PENALTIES / INIT_FLOOR; env overrides for tests).
#   INIT_CAP_FIRST 1 = bonuses are capped at the maximum BEFORE penalties apply; 0 = sum everything, then cap.
#   INIT_FLOOR     1 = Initiative can't go below INITIATIVE_MIN;      0 = no lower limit (Blunder is still <= INITIATIVE_MIN).
# Resolved on first use, not at import: the data file imports this module before it defines the two flags.
INIT_CAP_FIRST = None
INIT_FLOOR = None
def _env_bool(name, default):
    raw = os.environ.get(name)
    return default if raw is None or str(raw).strip() == "" else str(raw).strip() not in ("0", "false", "False")
def init_rules():
    """(cap_first, floor) — env RENOWN_INIT_CAP_FIRST / RENOWN_INIT_FLOOR, else the data's
    INIT_CAP_BEFORE_PENALTIES / INIT_FLOOR. Setting the module globals directly also works (tests)."""
    global INIT_CAP_FIRST, INIT_FLOOR
    if INIT_CAP_FIRST is None or INIT_FLOOR is None:
        try:
            import renown_data as _rd_init
            icf, ifl = bool(getattr(_rd_init, "INIT_CAP_BEFORE_PENALTIES")), bool(getattr(_rd_init, "INIT_FLOOR"))
        except Exception:
            icf, ifl = False, True
        if INIT_CAP_FIRST is None:
            INIT_CAP_FIRST = _env_bool("RENOWN_INIT_CAP_FIRST", icf)
        if INIT_FLOOR is None:
            INIT_FLOOR = _env_bool("RENOWN_INIT_FLOOR", ifl)
    return INIT_CAP_FIRST, INIT_FLOOR
# Initiative scale from the data (Nov 24 2026: 0 .. 5, Ministry 6; was -2 .. 2, Ministry 3). Resolved on first use.
INIT_MIN = INIT_MAX = INIT_MAX_MINISTRY = None
def init_limits():
    """(Blunder threshold / floor, cap, Ministry cap) — the data's INITIATIVE_MIN / INITIATIVE_MAX /
    INITIATIVE_MAX_MINISTRY (cap + 1 when the data has no Ministry constant)."""
    global INIT_MIN, INIT_MAX, INIT_MAX_MINISTRY
    if INIT_MIN is None:
        try:
            import renown_data as _rd_lim
            INIT_MIN, INIT_MAX = int(_rd_lim.INITIATIVE_MIN), int(_rd_lim.INITIATIVE_MAX)
            INIT_MAX_MINISTRY = int(getattr(_rd_lim, "INITIATIVE_MAX_MINISTRY", INIT_MAX + 1))
        except Exception:
            INIT_MIN, INIT_MAX, INIT_MAX_MINISTRY = -2, 2, 3
    return INIT_MIN, INIT_MAX, INIT_MAX_MINISTRY
def blunder_at():
    """Initiative at or below this Blunders (the data's INITIATIVE_MIN)."""
    return init_limits()[0]
def clamp_init(total, neg, cap, np):
    """Final Initiative. total = every modifier summed; neg = the sum of its negative parts (<= 0)."""
    init_rules()
    if INIT_CAP_FIRST:
        total = np.minimum(total - neg, cap) + neg
    return np.clip(total, blunder_at() if INIT_FLOOR else -99, cap)
DEADLY_MODE = _env_str("RENOWN_DEADLY_MODE", _RUN.get("deadly_mode", "set"))  # "set" (Version D): Deadly Strike = AP -DEADLY_AP, Parry only Focused, no Recover; "additional" = old rule
UNSTOPPABLE_MOD    = _knob("UNSTOPPABLE_MOD", 2)         # +N to the defender's Parry target when the attacker is Unstoppable
IMPROVED_PARRY_MOD = _knob("IMPROVED_PARRY_MOD", 1)      # -N to the defender's own Parry target with Improved Parry


def _own_numba_cache():
    """numba files a compiled kernel under its source file only, while the kernels have these values compiled into them: a run with other
    values would silently reuse the old ones (Dec 24 2026: it did, for every knob read inside a kernel). So each set of values, and each
    version of this rule, gets a cache folder of its own."""
    import hashlib, sys
    vals = sorted((k, v) for k, v in globals().items() if k.isupper() and isinstance(v, (int, str, bool, type(None))) and k not in ("SOURCE", "NUMBA_KEY"))
    key = hashlib.md5(repr(vals).encode()).hexdigest()[:10]
    root = os.environ.get("NUMBA_CACHE_DIR") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "__pycache__")
    d = root if os.path.basename(root).startswith("nb_") else os.path.join(root, "nb_" + key)
    if os.path.basename(d) != "nb_" + key: d = os.path.join(os.path.dirname(d), "nb_" + key)      # a child process with other values
    os.environ["NUMBA_CACHE_DIR"] = d
    if "numba" in sys.modules: sys.modules["numba"].config.CACHE_DIR = d
    return key
NUMBA_KEY = _own_numba_cache()
