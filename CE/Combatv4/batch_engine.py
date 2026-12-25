"""
Batched matchup engine (v3) — resolves MANY matchups x n_runs in one set of arrays,
removing the per-matchup Python dispatch overhead that bottlenecks the per-matchup engine.

Strategy: build a StaticArmy per distinct loadout (reusing ALL of its already-computed
fields — AP, base_init, tags, etc.), then GATHER those fields into per-battle-slot arrays.
The skirmish loop then runs once over all slots. Random playstyle first (uniform tactics);
playstyle/Outrider batching layered on after validation.

This module imports the existing engine pieces so the combat RULES are identical — we only
change the data layout (per-slot arrays instead of per-call scalars).
"""
import os as _os
# ── CRITICAL (Windows commit-limit fix) ──────────────────────────────────────────────────────
# Each spawned worker initializes numba. By default numba/LLVM spins up a threadpool sized to the
# CPU count and reserves a large block of virtual memory (Windows COMMIT) per process — several GB
# each. With 14 workers that reserved ~112 GB of commit and exhausted the 128 GB commit limit, so a
# tiny allocation failed even though physical RAM was ~45% free. This is WHY a run that worked with a
# warm numba cache (cheap kernel LOAD) breaks after an edit invalidates the cache (expensive parallel
# COMPILE in every worker). Capping numba/LLVM to a single thread collapses that per-process
# reservation. Must be set BEFORE numba is imported (directly or via vectorized_combat).
_os.environ.setdefault("NUMBA_NUM_THREADS", "1")
_os.environ.setdefault("NUMBA_THREADING_LAYER", "workqueue")
_os.environ.setdefault("OMP_NUM_THREADS", "1")
_os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
_os.environ.setdefault("MKL_NUM_THREADS", "1")
# ─────────────────────────────────────────────────────────────────────────────────────────────
import numpy as np
import dice_config as _dc_dwr   # DW_REROLL_RIPOSTE (Dual Wield test switch)
import renown_combat
from renown_combat import TACTICS
_DF_IDX = TACTICS.index("Defensive Formation")   # Pavisiers' Yard Save +1
import renown_data as _rd_tac
_CHARGE_IDX = TACTICS.index(_rd_tac.CHARGE_TACTIC)   # First Charge (data WEDGE): only while the attacker plays this Tactic
import vectorized_combat as vc
import os as _os
_RENOWN_TRAJ = _os.environ.get('RENOWN_TRAJ')=='1'
# PANIC TIMING: "instant" is the rule (trial Nov 9, adopted Nov 10 2026) -> the side struck first takes its Panic check as
# soon as it has lost 5 or more, before it Strikes back (equal Initiative unchanged). RENOWN_PANIC_TIMING=after runs the
# old rule (after both sides have Struck) for comparison.
INSTANT_PANIC = _os.environ.get("RENOWN_PANIC_TIMING", "instant").strip().lower() != "after"
_RENOWN_TRAJ_LOG = []
from vectorized_combat import StaticArmy, get_tactic_tables
# Keyword constants — point tag checks at VARIABLES, not string literals (rename-safe).
# Morale keywords (Rally/Resolute/Steadfast/Unshakable/Zealot) intentionally excluded
# (slated for removal; stay as literals for now).
from renown_data import (
    DEADLY, CLEAVE, DEFLECT, DESTROY_SHIELD, DRILLED, DUAL_WIELD, FLORENTINE, HALFSWORD,
    MINUS_1_TBH, MINUS_1_PARRY, NEGATE_RIPOSTE, NEGATE_SHIELDED, NEGATE_TEMPERED, NEGATE_UNSTOPPABLE,
    NIMBLE, NO_PARRY, CRUDE, ONE_SHOT, PARRY, PLANISHING, POISON, RECOVER, RIPOSTE, SERRATED,
    STEADY, STRAIN, TWO_H, UNBREAKABLE, UNSTOPPABLE, UNWIELDY, ENDURING,
    IMMUNE_DESTROY_SHIELD, IMMUNE_STRAIN, IMMUNE_UNWIELDY,
)
# Shared combat rules — SAME kernels & primitive math as vectorized_combat (C2).
from combat_kernel import (
    PARRY_BEFORE_SAVE,
    _strikes_kernel as _shared_strikes_kernel,
    _strikes_kernel_dual as _shared_strikes_kernel_dual,
    _saves_kernel as _shared_saves_kernel,
    _saves_kernel3 as _shared_saves_kernel3,
)
import combat_primitives as _cp
import re
from dice_config import FACES, FOCUSED_THR, proc_thr, CAP_THR, AUTO_PASS_FLOOR
from dice_config import NO_FALL_BACK, clamp_init, blunder_at
_AP_FLOOR = AUTO_PASS_FLOOR if AUTO_PASS_FLOOR is not None else 1  # None (rule off) => floor 1, nothing auto-passes
try:
    import numba
    _HAVE_NUMBA = True
except Exception:
    _HAVE_NUMBA = False

# The 9 runtime tags tested inside the loop (besides what's baked into base_init).
RUNTIME_TAGS = ["+1TH", "+1TH first", "+1TH after_first", "Immune Tactic TH", DRILLED, IMMUNE_UNWIELDY, PARRY, POISON,
                STEADY, "Unshakable", UNBREAKABLE, "Zealot", "Rally", "Resolute", UNSTOPPABLE, NEGATE_SHIELDED, NEGATE_RIPOSTE, UNWIELDY, FLORENTINE, ENDURING,
                "Blunder first", "Immune Blunder"]


def _regen_threshold_for(tags_set, opp_tags_set):
    """Mirror vectorized_combat._regen_threshold using already-resolved tag sets."""
    return vc._regen_threshold(tags_set, opp_tags_set)


def pack_side(loadouts, is_attacker):
    """Given a list of loadouts (one per battle slot), build a dict of per-slot arrays
    by GATHERING each loadout's StaticArmy fields. No re-derivation of rules."""
    n = len(loadouts)
    armies = [StaticArmy(ld, is_attacker=is_attacker) for ld in loadouts]

    P = {}
    # Scalar combat stats
    P["to_hit"]      = np.array([a.to_hit for a in armies], dtype=np.int64)
    P["armor_save"]  = np.array([a.armor_save for a in armies], dtype=np.int64)
    P["shaking"]     = np.array([a.shaking for a in armies], dtype=np.int64)
    P["shake_bonus"] = np.array([a.shake_bonus for a in armies], dtype=np.int64)  # Abbey: -1 to shake target
    P["max_init"]    = np.array([a.max_init for a in armies], dtype=np.int64)
    P["endurance_start"] = np.array([a.endurance_start for a in armies], dtype=np.int64)
    P["size_start"]  = np.array([a.size_start for a in armies], dtype=np.int64)
    P["unshakable"]  = np.array([a.unshakable for a in armies], dtype=np.bool_)
    P["has_shield"]  = np.array([a.has_shield for a in armies], dtype=np.bool_)
    # 2H weapon equipped that skirmish ⇒ shield not equipped (behaves as destroyed for that skirmish only)
    P["shield_off_first"]  = np.array([a.shield_off_first for a in armies], dtype=np.bool_)
    P["shield_off_normal"] = np.array([a.shield_off_normal for a in armies], dtype=np.bool_)
    P["shield_immune"] = np.array([a.shield_immune for a in armies], dtype=np.bool_)
    P["hook_immune"] = np.array([getattr(a, "hook_immune", False) for a in armies], dtype=np.bool_)   # Immune Hook (Heater)
    P["shield_wall"] = np.array([getattr(a, "shield_wall", False) for a in armies], dtype=np.bool_)   # Pavisiers' Yard
    P["cleave_guard"] = np.array([getattr(a, "cleave_guard", False) for a in armies], dtype=np.bool_)         # College of Arms: Immune Cleave with a Shield (Dec 18 2026)
    P["cleave_guard_df"] = np.array([getattr(a, "cleave_guard_df", False) for a in armies], dtype=np.bool_)   # Pavisiers' Yard: ...in Defensive Formation
    P["shield_bonus_start"] = np.array([a.shield_bonus_start for a in armies], dtype=np.int64)
    P["shield_tbh_penalty_start"] = np.array([a.shield_tbh_penalty_start for a in armies], dtype=np.int64)
    P["shield_th_penalty_start"]  = np.array([a.shield_th_penalty_start for a in armies], dtype=np.int64)
    # Variant B (destroyed shield returns ALL its negatives): need the shield's init penalty and
    # whether the shield is the sole Unwieldy source, to undo them on destroyed runs.
    P["shield_init"] = np.array([a.shield_init for a in armies], dtype=np.int64)
    P["shield_unwieldy"] = np.array([a.shield_unwieldy for a in armies], dtype=np.bool_)
    P["unwieldy_non_shield"] = np.array([a.unwieldy_non_shield for a in armies], dtype=np.bool_)
    P["gf_armor"]    = np.array([a.gf_armor for a in armies], dtype=np.bool_)
    P["yew_heart"]   = np.array([a.yew_heart for a in armies], dtype=np.bool_)
    P["has_ranged"]  = np.array([a.ranged is not None for a in armies], dtype=np.bool_)
    P["is_dual"] = np.array([a.is_dual_profile for a in armies], dtype=np.bool_)
    # base_init(True) with is_attacker=True is the SEIZE value (+1 first skirmish); with
    # is_attacker=False it's the no-seize value. These must be built explicitly from BOTH
    # StaticArmy variants — NOT from `armies` (whose is_attacker depends on the call), or a
    # Ministry build on the B side would lose its Seize +1. The batch picks per-slot below.
    armies_seize   = [StaticArmy(ld, is_attacker=True)  for ld in loadouts]
    armies_noseize = [StaticArmy(ld, is_attacker=False) for ld in loadouts]
    P["ap_first"]    = np.array([a.ap_first for a in armies], dtype=np.int64)
    P["parry_bonus"] = np.array([a.parry_bonus for a in armies], dtype=np.int64)
    P["foe_parry_first"] = np.array([a.foe_parry_first for a in armies], dtype=np.int64)
    P["charge_ap"] = np.array([a.charge_ap for a in armies], dtype=np.int64)   # Cavalry Charge AP (every Skirmish while Charging)
    P["charge_parry"] = np.array([getattr(a, "charge_parry", 0) for a in armies], dtype=np.int64)   # Cavalry Charge: defender Parry penalty while Charging
    P["foe_parry_normal"] = np.array([a.foe_parry_normal for a in armies], dtype=np.int64)
    P["strike_bonus"] = np.array([a.strike_bonus for a in armies], dtype=np.int64)
    P["strike_bonus_first"] = np.array([a.strike_bonus_first for a in armies], dtype=np.int64)   # skirmish 1
    P["ap_normal"]   = np.array([a.ap_normal for a in armies], dtype=np.int64)
    P["ap_melee_first"]  = np.array([a.ap_melee_first for a in armies], dtype=np.int64)    # Riposte: Equipped melee weapon
    P["ap_melee_normal"] = np.array([a.ap_melee_normal for a in armies], dtype=np.int64)
    # Weapon-imposed tactic restriction (Arquebus) — same flags vectorized_combat reads.
    P["first_tac_restricted"]  = np.array([a.tactic_restricted_first for a in armies], dtype=np.bool_)
    P["normal_tac_restricted"] = np.array([a.tactic_restricted_normal for a in armies], dtype=np.bool_)
    P["tac_mask"] = np.array([(a.tactic_mask_ranged if a.tactic_mask_ranged is not None else np.ones(7, dtype=bool))
                              for a in armies], dtype=np.bool_).reshape(len(armies), 7)
    P["unstop_melee_first"]  = np.array([a.unstop_melee_first for a in armies], dtype=np.bool_)
    P["unstop_melee_normal"] = np.array([a.unstop_melee_normal for a in armies], dtype=np.bool_)
    P["binit_first_seize"]   = np.array([a.base_init(True)  for a in armies_seize],   dtype=np.int64)
    P["binit_first_noseize"] = np.array([a.base_init(True)  for a in armies_noseize], dtype=np.int64)
    P["binit_normal"]= np.array([a.base_init(False) for a in armies], dtype=np.int64)
    P["binit_neg_first"]  = np.array([a.base_init_neg(True)  for a in armies], dtype=np.int64)   # INIT_CAP_FIRST test
    P["binit_neg_normal"] = np.array([a.base_init_neg(False) for a in armies], dtype=np.int64)
    # Ministry innate Seize mode per slot (None/"first"/"first_two"/"every")
    def _seize_mode(tags):
        if "Seize: first_two" in tags: return "first_two"
        if "Seize: every" in tags: return "every"
        if "Seize: first" in tags: return "first"
        return None
    P["seize_mode"] = [_seize_mode(ld.extra_tags) for ld in loadouts]
    P["apo_heal"] = np.array([("Apothecary Heal" in ld.extra_tags) for ld in loadouts], dtype=np.bool_)
    # Runtime tag flags, first and normal (the loop tests these per skirmish)
    for t in RUNTIME_TAGS:
        key = t.replace(" ", "_").replace("+", "p")
        P[f"first_{key}"]  = np.array([t in a.tags_first  for a in armies], dtype=np.bool_)
        P[f"normal_{key}"] = np.array([t in a.tags_normal for a in armies], dtype=np.bool_)
    # Deadly/Cleave/Destroy Shield (first/normal) for strike resolution.
    # Deadly (and the shelved Halfsword, which reuses the proc machinery).
    def _deadly_in(tagset):
        return (DEADLY in tagset) or (HALFSWORD in tagset)
    P["first_Deadly"]  = np.array([_deadly_in(a.tags_first)  for a in armies], dtype=np.bool_)
    P["normal_Deadly"] = np.array([_deadly_in(a.tags_normal) for a in armies], dtype=np.bool_)
    for t in [CLEAVE, DESTROY_SHIELD]:
        key = t.replace(" ", "_")
        P[f"first_{key}"]  = np.array([t in a.tags_first  for a in armies], dtype=np.bool_)
        P[f"normal_{key}"] = np.array([t in a.tags_normal for a in armies], dtype=np.bool_)
    # Per-slot crit_floor (Focused threshold): lowest `Crit N` tag present, else FOCUSED_THR.
    # Mirrors vectorized_combat._crit_floor so Ministry etc. retune in renown_data, not here.
    def _crit_floor(tagset):
        floors = [int(m.group(1)) for t in tagset
                  for m in (re.match(r"^Crit (\d+)$", str(t)),) if m]
        plus = sum(int(m.group(1)) for t in tagset for m in (re.match(r"^Crit \+(\d+)$", str(t)),) if m)
        return (min(floors) if floors else proc_thr(tagset)) - plus
    P["first_crit_floor"]  = np.array([_crit_floor(a.tags_first)  for a in armies], dtype=np.int64)
    P["normal_crit_floor"] = np.array([_crit_floor(a.tags_normal) for a in armies], dtype=np.int64)
    # Dual-profile weapons (same as vectorized_combat): once its shield is DESTROYED a dual-profile
    # army fights with the 2H profile — Deadly/Cleave/Steady/Unwieldy from the 2H tags.
    # Per-phase 2H flags; False for armies without a dual-profile weapon.
    def _dead(tags): return bool(tags) and ((DEADLY in tags) or (HALFSWORD in tags))
    for ph in ("first", "normal"):
        for _kw, _tag in (("Steady", STEADY), ("Unwieldy", UNWIELDY)):
            P[f"{ph}_2h_{_kw}"] = np.array([bool(getattr(a, f"tags_{ph}_2h")) and (_tag in getattr(a, f"tags_{ph}_2h"))
                                            for a in armies], dtype=np.bool_)
        P[f"{ph}_2h_Deadly"] = np.array([_dead(getattr(a, f"tags_{ph}_2h")) for a in armies], dtype=np.bool_)
        P[f"{ph}_2h_Cleave"] = np.array([bool(getattr(a, f"tags_{ph}_2h")) and (CLEAVE in getattr(a, f"tags_{ph}_2h"))
                                          for a in armies], dtype=np.bool_)
    # Per-slot Dual Wield: Parry reroll + Riposte on FOCUSED_THR-1 (read by the saves kernel).
    P["first_Dual_Wield"]  = np.array([(DUAL_WIELD in a.tags_first)  for a in armies], dtype=np.bool_)
    P["normal_Dual_Wield"] = np.array([(DUAL_WIELD in a.tags_normal) for a in armies], dtype=np.bool_)
    # Riposte +1 (List Yard): a successful Parry roll of FOCUSED_THR-1 also Ripostes
    P["first_Riposte_p1"]  = np.array([("Riposte +1" in a.tags_first)  for a in armies], dtype=np.bool_)
    P["normal_Riposte_p1"] = np.array([("Riposte +1" in a.tags_normal) for a in armies], dtype=np.bool_)
    # Per-slot attacker keywords feeding the SHARED save primitives:
    #   Deflect (explicit weapon tag OR ranged — ranged handled via uses_ranged_* at the call site),
    #   Negate Tempered (AP can push save past 6+, defeating Planishing/Tempered).
    P["first_Deflect"]  = np.array([(DEFLECT in a.tags_first)  for a in armies], dtype=np.bool_)
    P["normal_Deflect"] = np.array([(DEFLECT in a.tags_normal) for a in armies], dtype=np.bool_)
    P["first_hook"]  = np.array([_cp.hook_value(a.tags_first)  for a in armies], dtype=np.int64)   # Hook N / Negate Shielded
    P["normal_hook"] = np.array([_cp.hook_value(a.tags_normal) for a in armies], dtype=np.int64)
    P["first_phalanx"]  = np.array([_cp.phalanx_value(a.tags_first)  for a in armies], dtype=np.int64)   # Phalanx X: reduces the enemy's Hook
    P["normal_phalanx"] = np.array([_cp.phalanx_value(a.tags_normal) for a in armies], dtype=np.int64)
    P["first_NegateTempered"]  = np.array([(NEGATE_TEMPERED in a.tags_first)  for a in armies], dtype=np.bool_)
    P["normal_NegateTempered"] = np.array([(NEGATE_TEMPERED in a.tags_normal) for a in armies], dtype=np.bool_)
    # Per-slot defender Planishing (Tempered save cap). Static (armor/spec), not per-skirmish,
    # but stored per-phase for a uniform tflag() read.
    P["first_Planishing"]  = np.array([bool(a.planishing) for a in armies], dtype=np.bool_)
    P["normal_Planishing"] = np.array([bool(a.planishing) for a in armies], dtype=np.bool_)
    P["Articulated"] = np.array([bool(getattr(a, "articulated", False)) for a in armies], dtype=np.bool_)   # armour Save floor (Dec 18 2026)
    # Defender Fluted (armor keyword): incoming AP -1 toward 0, after Deadly. Static per army.
    P["fluted"] = np.array([bool(getattr(a, "fluted", False)) for a in armies], dtype=np.bool_)
    # Keep the StaticArmy objects + tag sets around for regen/parry resolution per slot
    P["_armies"] = armies
    P["tags_first"]  = [a.tags_first for a in armies]
    P["tags_normal"] = [a.tags_normal for a in armies]
    # Per-phase ranged-attack flags (ranged: -1 to defender Parry capped at 6+, never riposted)
    P["first_is_ranged"]  = np.array([a.uses_ranged_first  for a in armies], dtype=np.bool_)
    P["normal_is_ranged"] = np.array([a.uses_ranged_normal for a in armies], dtype=np.bool_)
    return P


if __name__ == "__main__":
    # Validate packing reproduces StaticArmy scalars exactly on a sample.
    import sys, random
    sys.path.insert(0, "/home/claude/v3")
    import loadouts, playstyles
    pool = loadouts.archetype_pool(csv_path="/home/claude/v3/loadouts.csv")
    random.seed(1)
    sample = [ld._replace(playstyle=playstyles.assign_default_playstyle(ld)) for ld in random.sample(pool, 50)]
    Pa = pack_side(sample, is_attacker=True)
    # Spot-check 5 slots against fresh StaticArmy
    ok = True
    for i in [0, 10, 25, 40, 49]:
        sa = StaticArmy(sample[i], is_attacker=True)
        checks = [
            ("to_hit", Pa["to_hit"][i], sa.to_hit),
            ("armor_save", Pa["armor_save"][i], sa.armor_save),
            ("ap_first", Pa["ap_first"][i], sa.ap_first),
            ("binit_first", Pa["binit_first_seize"][i], sa.base_init(True)),
            ("binit_normal", Pa["binit_normal"][i], sa.base_init(False)),
            ("max_init", Pa["max_init"][i], sa.max_init),
            ("first_Steady", Pa["first_Steady"][i], STEADY in sa.tags_first),
            ("first_Unstoppable", Pa["first_Unstoppable"][i], UNSTOPPABLE in sa.tags_first),
        ]
        for name, packed, ref in checks:
            if packed != ref:
                ok = False; print(f"  MISMATCH slot {i} {name}: packed={packed} ref={ref}")
    print("PACKING VALIDATED — all spot checks match" if ok else "PACKING HAS ERRORS")


# ──────────────────────────────────────────────────────────────────────────
# Batched strike/save resolution: per-slot flag arrays instead of a tag set.
# These mirror _roll_strikes_vec / _roll_saves_vec but vectorize the tag tests.
# ──────────────────────────────────────────────────────────────────────────

if _HAVE_NUMBA:
    # Strike/save kernels now come from combat_kernel (shared). Only _shake_kernel
    # remains batch-local (morale shaking is identical in both engines and unchanged).
    @numba.njit(cache=True)
    def _shake_kernel(field_size, shaking_value, mask, rolls):
        n = rolls.shape[0]; out = np.zeros(n, np.int32)
        for i in range(n):
            if not mask[i]:
                continue
            fs = field_size[i]; sv = shaking_value[i]; cnt = 0
            for j in range(fs):
                if rolls[i, j] < sv:
                    cnt += 1
            out[i] = cnt
        return out


def _roll_strikes_batch(rng, n, target_th, front_line, has_deadly, has_cleave,
                        has_destroy, def_has_shield, def_shield_destroyed, def_shield_immune,
                        crit_floor, has_dual_wield=None):
    """Batched strikes via the SHARED kernel (combat_kernel._strikes_kernel) — identical
    per-die logic to vectorized_combat. Per-slot arrays (n,):
      has_deadly  : attacker's strike carries Deadly
      has_cleave  : attacker's strike carries Cleave
      has_destroy : attacker can Destroy Shield (proc = a Focused strike, roll >= FOCUSED_THR)
      crit_floor  : FOCUSED_THR (Focused) or lower via a `Crit N` tag — proc threshold per slot
      has_dual_wield : Daggers-style reroll-misses (optional; default all-False)
    Returns (strikes incl. cleave extras, deadly_strikes, destroyed_shield)."""
    target_th_c = np.clip(target_th, _AP_FLOOR, FACES + 1).astype(np.int64)
    auto_fail = (target_th_c > FACES)
    auto_pass = (np.asarray(target_th) < _AP_FLOOR)
    rolls = rng.integers(1, FACES + 1, size=(n, 20), dtype=np.int8)
    cleave_rolls = rng.integers(1, FACES + 1, size=(n, 20), dtype=np.int8)
    if np.asarray(has_cleave).any():       # Cleave chain pool (kernel reads columns 20+); see vectorized_combat
        cleave_rolls = np.concatenate(
            [cleave_rolls, rng.integers(1, FACES + 1, size=(n, vc.CLEAVE_CHAIN_POOL), dtype=np.int8)], axis=1)
    fl = front_line.astype(np.int64)
    af = auto_fail.astype(np.bool_).copy()
    ap = auto_pass.astype(np.bool_).copy()
    cf = np.asarray(crit_floor, dtype=np.int64)
    if has_dual_wield is None:
        has_dual_wield = np.zeros(n, dtype=np.bool_)
    # The shared kernel takes SCALAR has_deadly/has_cleave/crit_floor/reroll. Batch slots vary
    # per-element, so we use the DUAL kernel (per-slot deadly/cleave arrays) for the general path
    # and pass a per-slot crit_floor by widening the kernel call across the (already per-slot)
    # masks. crit_floor varies per slot, but the kernel signature takes one int — so we resolve
    # it the same way vectorized does for the rare Crit build: split by the distinct crit_floor
    # values present (almost always just {6}, sometimes {6,4}). This keeps one shared kernel.
    strikes = np.zeros(n, dtype=np.int32)
    deadly = np.zeros(n, dtype=np.int32)
    procs = np.zeros(n, dtype=np.int32)
    hd = np.asarray(has_deadly, dtype=np.bool_)
    hc = np.asarray(has_cleave, dtype=np.bool_)
    for floor_val in np.unique(cf):
        m = (cf == floor_val)
        if not m.any():
            continue
        s_m, d_m, p_m = _shared_strikes_kernel_dual(
            rolls[m], cleave_rolls[m], fl[m], target_th_c[m], af[m], ap[m],
            hd[m].copy(), hc[m].copy(), int(floor_val),
            np.asarray(has_dual_wield, dtype=np.bool_)[m].copy())     # Dual Wield reroll was dropped here
        strikes[m] = s_m; deadly[m] = d_m; procs[m] = p_m
    # Destroy Shield: proc (natural-6) destroys an existing, non-immune shield.
    can_destroy = np.asarray(has_destroy, dtype=np.bool_) & def_has_shield & (~def_shield_immune)
    destroyed_shield = can_destroy & (procs > 0) & (~def_shield_destroyed)
    return strikes, deadly, destroyed_shield


def _roll_saves_batch(rng, n, save_target, n_strikes, deadly_strikes,
                      atk_poison, parry_mask, regen_thr, regen_reroll_mask,
                      atk_unstoppable=None, def_riposte=None,
                      def_parry_improved=None, def_can_parry_shatter=None, atk_is_ranged=None,
                      def_fat=None, def_planishing=None, atk_has_deflect=None,
                      atk_ignores_tempered=None, rec_out=None, def_dual_wield=None,
                      def_deadly_shift=0, atk_negate_riposte=None, def_riposte_plus=None, atk_parry_pen=0, def_artic=None):
    """Batched saves via the SHARED kernel (combat_kernel._saves_kernel) and SHARED primitive
    math (combat_primitives). Identical rules to vectorized_combat — this is the C2 fix.

    Per-slot arrays (n,):
      deadly_strikes   : count of Deadly strikes among the n_strikes (resolve at AP-5, parry/
                         recover on natural-6 only)
      parry_mask       : defender can Parry
      regen_thr        : defender Recover threshold (0 = none; already incl. Serrated + the
                         opponent's Rend from _precompute_regen_parry)
      atk_unstoppable  : attacker Unstoppable (+1 to defender parry threshold)
      def_riposte      : defender has Riposte (natural-6 parry strikes back)
      def_parry_improved : Improved Parry (parry base 4+ not 5+)
      atk_is_ranged    : the attack is ranged (implies Deflect)
      def_fat          : defender fatigue tokens (ignored: Fatigue no longer affects Parry/Recover)
      def_planishing   : defender Tempered cap (save never beyond 6+)
      atk_has_deflect  : attacker weapon carries Deflect (+1 parry, negate riposte)
      atk_ignores_tempered : attacker Negate Tempered (AP can push save past 6+)
      def_dual_wield   : defender Dual Wields: a failed Parry is rerolled once; the reroll Ripostes only
                         under the old rule (dice_config.DW_REROLL_RIPOSTE)
    Returns (casualties (n,), ripostes (n,)).
    (def_can_parry_shatter / regen_reroll_mask retained for call-site compat; the shared kernel
     handles Deadly parry-on-6 intrinsically and reroll is deprecated.)"""
    max_strikes = int(n_strikes.max()) if n_strikes.any() else 0
    if max_strikes == 0:
        return np.zeros(n, dtype=np.int32), np.zeros(n, dtype=np.int32)
    max_strikes = min(max_strikes, 40)

    # Defaults for optional per-slot arrays.
    if atk_unstoppable is None:    atk_unstoppable = np.zeros(n, dtype=np.bool_)
    if def_riposte is None:        def_riposte = np.zeros(n, dtype=np.bool_)
    if def_parry_improved is None: def_parry_improved = np.zeros(n, dtype=np.bool_)
    if atk_is_ranged is None:      atk_is_ranged = np.zeros(n, dtype=np.bool_)
    if def_planishing is None:     def_planishing = np.zeros(n, dtype=np.bool_)
    if atk_has_deflect is None:    atk_has_deflect = np.zeros(n, dtype=np.bool_)
    if atk_ignores_tempered is None: atk_ignores_tempered = np.zeros(n, dtype=np.bool_)
    if def_fat is None:            def_fat = np.zeros(n, dtype=np.int64)
    dw = _cp._as_bool_arr(False if def_dual_wield is None else def_dual_wield, n)

    # ── SHARED primitive math (combat_primitives) — same code vectorized calls ──
    save_clip_arr, deadly_clip_arr, ap_arr = _cp.build_save_clips(
        n, save_target, def_planishing, atk_ignores_tempered, def_deadly_shift, def_artic)
    parry_thr_arr, deflect = _cp.build_parry_thr(
        n, def_parry_improved, atk_unstoppable, atk_is_ranged, atk_has_deflect, def_fat,
        False if atk_negate_riposte is None else atk_negate_riposte, atk_parry_pen)
    regen_thr_arr = _cp.build_regen_thr(n, regen_thr, def_fat)
    pmask = _cp._as_bool_arr(parry_mask, n)
    riposte_mask = _cp.build_riposte_mask(n, def_riposte, deflect)

    n_strikes_arr = np.asarray(n_strikes, dtype=np.int64)
    deadly_arr = np.asarray(deadly_strikes, dtype=np.int64)
    poison = _cp._as_bool_arr(atk_poison, n)

    any_parry = bool(pmask.any())
    any_regen = bool((regen_thr_arr > 0).any())

    # RNG draw order MUST match vectorized: rolls, parry_rolls, regen_rolls.
    rolls = rng.integers(1, FACES + 1, size=(n, max_strikes), dtype=np.int8)
    parry_rolls = (rng.integers(1, FACES + 1, size=(n, max_strikes), dtype=np.int8)
                   if any_parry else np.zeros((n, max_strikes), dtype=np.int8))
    regen_rolls = (rng.integers(1, FACES + 1, size=(n, max_strikes), dtype=np.int8)
                   if any_regen else np.zeros((n, max_strikes), dtype=np.int8))

    # Dual Wield Parry reroll dice: drawn AFTER the others (and only when used) so battles without
    # Dual Wield keep their RNG stream. Same order as vectorized_combat._roll_saves_vec.
    prr = dw & pmask
    parry_rolls2 = (rng.integers(1, FACES + 1, size=(n, max_strikes), dtype=np.int8)
                    if bool(prr.any()) else parry_rolls)
    rip5_arr = _cp._as_bool_arr(def_riposte_plus if def_riposte_plus is not None else False, n)   # Riposte +1
    halfsword = False                              # deprecated; never set in the pool

    cas, rip, rec = _shared_saves_kernel3(
        rolls, parry_rolls, regen_rolls,
        n_strikes_arr, deadly_arr, save_clip_arr, deadly_clip_arr, ap_arr,
        _cp._as_bool_arr(poison, n), pmask, parry_thr_arr, regen_thr_arr,
        riposte_mask, rip5_arr, prr, parry_rolls2,
        bool(PARRY_BEFORE_SAVE), bool(halfsword), bool(_cp.DEADLY_NO_RECOVER), bool(_dc_dwr.DW_REROLL_RIPOSTE), int(_dc_dwr.DW_PARRY_FLOOR))
    if rec_out is not None:          # Recovered Strikes (Panic tally unless Enduring)
        rec_out += rec
    return cas, rip


def _riposte_chain_batch(rng, n, rip, recv, rip_side, max_depth=12):
    """Resolve a Riposte exchange (mirrors vectorized_combat._riposte_chain_vec). `rip` = Ripostes
    `rip_side` just made, each a clean melee Strike onto `recv`; the receiver may Parry and Riposte it
    back ("You can Riposte a Riposte") until a round produces none.
    Returns (casualties on recv, casualties on rip_side)."""
    out = [np.zeros(n, dtype=np.int64), np.zeros(n, dtype=np.int64)]
    sides = (recv, rip_side)
    tgt, cur = 0, np.asarray(rip, dtype=np.int64)
    zero = np.zeros(n, dtype=np.int32)
    for _ in range(max_depth):
        if not np.any(cur > 0):
            break
        D, S = sides[tgt], sides[1 - tgt]
        c, nxt = _roll_saves_batch(rng, n, D["save"], cur, zero, S["poison"], D["parry"], D["regen"], D["reroll"],
                                   atk_unstoppable=S["unstop"], def_riposte=D["riposte"],
                                   def_parry_improved=D["parry_bonus"], def_can_parry_shatter=D["riposte"],
                                   def_fat=D["fat"], def_planishing=D["planishing"], def_artic=D.get("artic"), rec_out=D["rec"],
                                   def_dual_wield=D["dw"], atk_negate_riposte=S["negrip"], def_riposte_plus=D["rp1"])
        out[tgt] = out[tgt] + c
        cur = np.asarray(nxt, dtype=np.int64)
        tgt = 1 - tgt
    return out[0], out[1]


def _precompute_regen_parry(Pa, Pb):
    """Per-slot regen thresholds (A defending vs B's tags, and B vs A) and parry/reroll flags.
    Uses the StaticArmy tag sets gathered in pack_side. Done once per block (not per skirmish)
    because tags_first/normal regen content doesn't change mid-battle — but the regen THRESHOLD
    depends on the opponent's Rend, so it's a per-slot pair value. We compute for first & normal.
    """
    n = len(Pa["_armies"])
    out = {}
    for skl in ("first", "normal"):
        a_tags_list = Pa["tags_first"] if skl == "first" else Pa["tags_normal"]
        b_tags_list = Pb["tags_first"] if skl == "first" else Pb["tags_normal"]
        a_regen = np.zeros(n, dtype=np.int64)
        b_regen = np.zeros(n, dtype=np.int64)
        a_parry = np.zeros(n, dtype=np.bool_)
        b_parry = np.zeros(n, dtype=np.bool_)
        a_reroll = np.zeros(n, dtype=np.bool_)
        b_reroll = np.zeros(n, dtype=np.bool_)
        a_riposte = np.zeros(n, dtype=np.bool_)
        b_riposte = np.zeros(n, dtype=np.bool_)
        a_imp_parry = np.zeros(n, dtype=np.bool_)
        b_imp_parry = np.zeros(n, dtype=np.bool_)
        a_florentine = np.zeros(n, dtype=np.bool_)
        b_florentine = np.zeros(n, dtype=np.bool_)
        for i in range(n):
            at, bt = a_tags_list[i], b_tags_list[i]
            ra = vc._regen_threshold(at, bt)   # A regenerates, B's Rend worsens it
            rb = vc._regen_threshold(bt, at)
            a_regen[i] = ra if ra is not None else 0
            b_regen[i] = rb if rb is not None else 0
            a_flor = (FLORENTINE in at) and (DUAL_WIELD in at)   # Florentine only active while dual-wielding
            b_flor = (FLORENTINE in bt) and (DUAL_WIELD in bt)
            a_parry[i] = ((PARRY in at) or ("Improved Parry" in at)) and CRUDE not in at   # Florentine no longer grants Parry
            b_parry[i] = ((PARRY in bt) or ("Improved Parry" in bt)) and CRUDE not in bt
            a_reroll[i] = vc._has_regen_reroll(at)
            b_reroll[i] = vc._has_regen_reroll(bt)
            a_riposte[i] = (RIPOSTE in at)
            b_riposte[i] = (RIPOSTE in bt)
            a_imp_parry[i] = ("Improved Parry" in at)
            b_imp_parry[i] = ("Improved Parry" in bt)
            a_florentine[i] = a_flor
            b_florentine[i] = b_flor
        out[skl] = dict(a_regen=a_regen, b_regen=b_regen, a_parry=a_parry, b_parry=b_parry,
                        a_reroll=a_reroll, b_reroll=b_reroll,
                        a_riposte=a_riposte, b_riposte=b_riposte,
                        a_imp_parry=a_imp_parry, b_imp_parry=b_imp_parry,
                        a_florentine=a_florentine, b_florentine=b_florentine)
    return out


def run_batch_random(pairs, n_runs=50, seed=2026, max_skirmishes=40, mode="random",
                     force_a=0, force_b=0, return_first_tactics=False):
    """Resolve a BLOCK of matchups in one set of arrays.
       mode="random"    → uniform-over-6 tactics + fatigue-conditional Fall Back (Random playstyle)
       mode="playstyle" → each slot uses its loadout's assigned playstyle (per-slot weights)
       mode="optimal"   → both sides play the per-pairing equilibrium mix (optimal_play.py), Outrider
                          reveals answered with maximin / best response
    Returns dict of per-pair result arrays. NOTE: Outrider counter-pick is inert for the
    real pool (no "Outrider:" extra_tag is emitted), matching the per-matchup engine, so
    playstyle mode does NOT run a live counter-pick.
    """
    npairs = len(pairs)
    if npairs == 0:
        return {}
    a_loadouts = [p[0] for p in pairs]
    b_loadouts = [p[1] for p in pairs]
    # === Domain-standing OPPONENT debuffs (confers:*) — mirror the scalar engine ===
    # A build with Established Cunning carries "confers:Blocked"; Sovereign Cunning "confers:Strained".
    # These debuff the OPPONENT, not self. Strip 'confers:X' from each side and add X to the other
    # side's extra_tags BEFORE pack_side builds the StaticArmys — base_init already reads Blocked
    # (-1 init first skirmish unless Immune Blocked) and Strained (-1 init unless Immune Strained), so the
    # init effect is honored automatically once the tag lands on the right army.
    def _apply_confers_pair(ld_self, ld_opp):
        confers = {t.split(":", 1)[1] for t in ld_self.extra_tags if t.startswith("confers:")}
        self_clean = frozenset(t for t in ld_self.extra_tags if not t.startswith("confers:"))
        ld_self2 = ld_self._replace(extra_tags=self_clean)
        ld_opp2 = ld_opp._replace(extra_tags=frozenset(set(ld_opp.extra_tags) | confers)) if confers else ld_opp
        return ld_self2, ld_opp2
    _any_confers = any(any(t.startswith("confers:") for t in ld.extra_tags)
                       for ld in a_loadouts) or \
                   any(any(t.startswith("confers:") for t in ld.extra_tags)
                       for ld in b_loadouts)
    if _any_confers:
        na, nb = [], []
        for la, lb in zip(a_loadouts, b_loadouts):
            la2, lb2 = _apply_confers_pair(la, lb)   # A's confers -> B
            lb2, la2 = _apply_confers_pair(lb2, la2)  # B's confers -> A
            na.append(la2); nb.append(lb2)
        a_loadouts, b_loadouts = na, nb
    # Equipment declaration (playstyle choice in the sim) — same resolver as vectorized_combat.
    a_loadouts, b_loadouts = vc.resolve_equipment_batch(a_loadouts, b_loadouts)
    Pa = pack_side(a_loadouts, is_attacker=True)
    Pb = pack_side(b_loadouts, is_attacker=False)
    RP = _precompute_regen_parry(Pa, Pb)
    # Second Volley (Ballistarium): Skirmish 2 (index 1) reads a second pack in which each such army's One-Shot
    # weapon is still Equipped (vc.second_volley_variant); every other army is packed unchanged.
    _sva = [vc.second_volley_variant(ld) for ld in a_loadouts]
    _svb = [vc.second_volley_variant(ld) for ld in b_loadouts]
    _sv_any = any(v is not None for v in _sva) or any(v is not None for v in _svb)
    if _sv_any:
        Pa_sv = pack_side([v if v is not None else ld for v, ld in zip(_sva, a_loadouts)], is_attacker=True)
        Pb_sv = pack_side([v if v is not None else ld for v, ld in zip(_svb, b_loadouts)], is_attacker=False)
        RP_sv = _precompute_regen_parry(Pa_sv, Pb_sv)
    # Outrider counter-pick precompute (per-pair best-response tables + modes). Inert pairs
    # have mode=None and are skipped. Counter index tables are (npairs, 7) per side.
    a_omode, b_omode, a_ct, b_ct = _precompute_outrider_tables(list(zip(a_loadouts, b_loadouts)), Pa, Pb)
    _any_outrider = any(m is not None for m in a_omode) or any(m is not None for m in b_omode)
    if _any_outrider:
        # Stack per-pair (7,) counter tables into (npairs,7) arrays; None → identity (unused).
        a_ct_arr = np.array([(c if c is not None else np.arange(7)) for c in a_ct], dtype=np.int64)
        b_ct_arr = np.array([(c if c is not None else np.arange(7)) for c in b_ct], dtype=np.int64)
        # These tables are static across skirmishes, so tile to (N,7) ONCE here rather than
        # re-running np.repeat every skirmish inside the loop.
        pair_ct_a = np.repeat(a_ct_arr, n_runs, axis=0)            # (N,7)
        pair_ct_b = np.repeat(b_ct_arr, n_runs, axis=0)            # (N,7)
    # Per-slot playstyle name arrays (used only in playstyle mode)
    a_ps_slot = np.repeat(np.array([(ld.playstyle or "Random") for ld in a_loadouts]), n_runs)
    b_ps_slot = np.repeat(np.array([(ld.playstyle or "Random") for ld in b_loadouts]), n_runs)

    N = npairs * n_runs                    # total battle slots
    # pair index for each slot (so we can scatter results back per pair)
    pair_of_slot = np.repeat(np.arange(npairs), n_runs)

    def tile(arr):  # (npairs,) -> (N,) by repeating each pair's value n_runs times
        return np.repeat(arr, n_runs)

    rng = np.random.default_rng(seed)
    tab = get_tactic_tables()
    FB_IDX = 6
    TAC = renown_combat.TACTICS

    # Per-slot static arrays (tiled from per-pair)
    a_to_hit = tile(Pa["to_hit"]); b_to_hit = tile(Pb["to_hit"])
    a_armor = tile(Pa["armor_save"]); b_armor = tile(Pb["armor_save"])
    a_shaking = tile(Pa["shaking"]); b_shaking = tile(Pb["shaking"])
    a_shake_bonus = tile(Pa["shake_bonus"]); b_shake_bonus = tile(Pb["shake_bonus"])
    a_maxinit = tile(Pa["max_init"]); b_maxinit = tile(Pb["max_init"])
    a_unshak = tile(Pa["unshakable"]); b_unshak = tile(Pb["unshakable"])
    a_hasshield = tile(Pa["has_shield"]); b_hasshield = tile(Pb["has_shield"])
    a_shimm = tile(Pa["shield_immune"]); b_shimm = tile(Pb["shield_immune"])
    a_swall = tile(Pa["shield_wall"]); b_swall = tile(Pb["shield_wall"])
    _zb = np.zeros(N, dtype=np.bool_)
    a_cg = tile(Pa["cleave_guard"]) if "cleave_guard" in Pa else _zb; b_cg = tile(Pb["cleave_guard"]) if "cleave_guard" in Pb else _zb
    a_cgdf = tile(Pa["cleave_guard_df"]) if "cleave_guard_df" in Pa else _zb; b_cgdf = tile(Pb["cleave_guard_df"]) if "cleave_guard_df" in Pb else _zb
    a_shbonus = tile(Pa["shield_bonus_start"]); b_shbonus = tile(Pb["shield_bonus_start"])
    # variant-B shield restoration inputs
    a_shinit = tile(Pa["shield_init"]); b_shinit = tile(Pb["shield_init"])
    a_sh_only_unw = tile(Pa["shield_unwieldy"]) & (~tile(Pa["unwieldy_non_shield"]))
    b_sh_only_unw = tile(Pb["shield_unwieldy"]) & (~tile(Pb["unwieldy_non_shield"]))
    a_shtbh = tile(Pa["shield_tbh_penalty_start"]); b_shtbh = tile(Pb["shield_tbh_penalty_start"])
    a_shth = tile(Pa["shield_th_penalty_start"]); b_shth = tile(Pb["shield_th_penalty_start"])
    a_gf = tile(Pa["gf_armor"]); b_gf = tile(Pb["gf_armor"])
    a_size0 = tile(Pa["size_start"]); b_size0 = tile(Pb["size_start"])

    # first/normal AP, base_init
    a_ap_f = tile(Pa["ap_first"]); a_ap_n = tile(Pa["ap_normal"])
    b_ap_f = tile(Pb["ap_first"]); b_ap_n = tile(Pb["ap_normal"])
    # === Seize the Initiative assignment (matches the per-matchup engine, balanced mode) ===
    # Absent Ministry, the initiator (who gets first-skirmish +1) is a 50/50 split across runs,
    # NOT always A. Ministry ("Seize: ...") overrides: that side always seizes, opponent never
    # does; if BOTH have Ministry the claims cancel and the 50/50 split stands.
    a_min = np.array([m is not None for m in Pa["seize_mode"]], dtype=bool)
    b_min = np.array([m is not None for m in Pb["seize_mode"]], dtype=bool)
    # Per-slot 50/50 initiator split (first half of each pair's runs → A initiates), matching
    # the engine's alternate_attacker split (a_initiates[:n_runs//2]=True per matchup).
    half = n_runs // 2
    init_pattern = np.zeros(n_runs, dtype=bool); init_pattern[:half] = True   # A initiates these runs
    a_initiates = np.tile(init_pattern, npairs)
    a_seizes = a_initiates.copy(); b_seizes = ~a_initiates
    both_min = tile(a_min & b_min)
    a_min_t = tile(a_min); b_min_t = tile(b_min)
    # Single-Ministry override (not both): that side always seizes, opponent never.
    only_a_min = a_min_t & (~b_min_t)
    only_b_min = b_min_t & (~a_min_t)
    a_seizes = np.where(only_a_min, True, np.where(only_b_min, False, a_seizes))
    b_seizes = np.where(only_b_min, True, np.where(only_a_min, False, b_seizes))
    # (both_min → keep the initiate-driven split: the two Ministries cancel.)
    a_bi_f = np.where(a_seizes, tile(Pa["binit_first_seize"]), tile(Pa["binit_first_noseize"]))
    b_bi_f = np.where(b_seizes, tile(Pb["binit_first_seize"]), tile(Pb["binit_first_noseize"]))
    a_bi_n = tile(Pa["binit_normal"]); b_bi_n = tile(Pb["binit_normal"])
    # Seize-second (Ministry mastery "first_two"/"every"): +1 on skirmish index 1 too, only for
    # the side that retained its Seize claim.
    a_seize_second = tile(np.array([m in ("first_two", "every") for m in Pa["seize_mode"]], dtype=bool)) & (~both_min)
    b_seize_second = tile(np.array([m in ("first_two", "every") for m in Pb["seize_mode"]], dtype=bool)) & (~both_min)
    a_seize_persist = tile(np.array([m == "every" for m in Pa["seize_mode"]], dtype=bool))
    b_seize_persist = tile(np.array([m == "every" for m in Pb["seize_mode"]], dtype=bool))
    # "every" seize adds +1 to the normal base_init too (persistent).
    a_bi_n = a_bi_n + a_seize_persist.astype(np.int64)
    b_bi_n = b_bi_n + b_seize_persist.astype(np.int64)
    if _sv_any:
        a_ap_sv = tile(Pa_sv["ap_normal"]); b_ap_sv = tile(Pb_sv["ap_normal"])
        a_bi_sv = tile(Pa_sv["binit_normal"]) + a_seize_persist.astype(np.int64)
        b_bi_sv = tile(Pb_sv["binit_normal"]) + b_seize_persist.astype(np.int64)
        Pa_base, Pb_base, RP_base = Pa, Pb, RP
        a_ap_nb, b_ap_nb, a_bi_nb, b_bi_nb = a_ap_n, b_ap_n, a_bi_n, b_bi_n

    def tflag(P, skl, tag):
        key = tag.replace(" ", "_").replace("+", "p")
        return tile(P[f"{skl}_{key}"])

    # OPTIMAL: per-pair equilibrium mixes of each Skirmish state (A holds Seize / B holds Seize / later).
    if mode == "optimal":
        import optimal_play as _OP
        _ev = lambda P: np.array([m == "every" for m in P["seize_mode"]], dtype=np.int64)
        _opt = _OP.precompute(Pa, Pb, RP, Pa["binit_first_seize"], Pa["binit_first_noseize"],
                              Pb["binit_first_seize"], Pb["binit_first_noseize"],
                              Pa["binit_normal"] + _ev(Pa), Pb["binit_normal"] + _ev(Pb),
                              tab, vc.FRONT_CAP, vc.RESERVE_CAP)
        if _sv_any:
            _opt_sv = _OP.precompute(Pa_sv, Pb_sv, RP_sv, None, None, None, None,
                                     Pa_sv["binit_normal"] + _ev(Pa_sv), Pb_sv["binit_normal"] + _ev(Pb_sv),
                                     tab, vc.FRONT_CAP, vc.RESERVE_CAP, states=("normal",))
            _opt_base = _opt

    # state
    a_size = a_size0.copy(); b_size = b_size0.copy()
    a_end = tile(Pa["endurance_start"]).copy(); b_end = tile(Pb["endurance_start"]).copy()
    a_fat = np.zeros(N, dtype=np.int64); b_fat = np.zeros(N, dtype=np.int64)
    a_break_used = np.zeros(N, dtype=bool); b_break_used = np.zeros(N, dtype=bool)  # Rally
    a_panic_used = np.zeros(N, dtype=bool); b_panic_used = np.zeros(N, dtype=bool)  # Resolute
    a_shdest = np.zeros(N, dtype=bool); b_shdest = np.zeros(N, dtype=bool)
    active = (a_size > 0) & (b_size > 0)
    a_cause = np.zeros(N, dtype=np.int8); b_cause = np.zeros(N, dtype=np.int8)
    # casualty totals
    a_kill = np.zeros(N); b_kill = np.zeros(N)
    a_waver = np.zeros(N); b_waver = np.zeros(N)   # losses to the Waver test (>5 net combat)
    a_pchk = np.zeros(N); b_pchk = np.zeros(N); a_pinst = np.zeros(N); b_pinst = np.zeros(N)   # Panic checks taken (instant = before striking back)
    a_shake = np.zeros(N); b_shake = np.zeros(N)
    a_rout = np.zeros(N); b_rout = np.zeros(N)
    skirm_count = np.zeros(N, dtype=np.int64)
    # Apothecary Heal: at start of each skirmish after the first, heal 1 retinue per 4
    # casualties taken in the PREVIOUS skirmish (capped at size_start). Per-slot flag.
    a_apo = tile(Pa["apo_heal"]); b_apo = tile(Pb["apo_heal"])
    a_prev_cas = np.zeros(N, dtype=np.int64); b_prev_cas = np.zeros(N, dtype=np.int64)
    # Combat-only prev casualties: heal restores ONLY combat losses (shake/rout can't be healed).
    a_prev_combat = np.zeros(N, dtype=np.int64); b_prev_combat = np.zeros(N, dtype=np.int64)
    # Combat-only prev casualties: heal restores ONLY combat losses (shake/rout can't be healed).
    a_prev_combat = np.zeros(N, dtype=np.int64); b_prev_combat = np.zeros(N, dtype=np.int64)
    a_cap = a_size0.copy(); b_cap = b_size0.copy()

    for sk in range(max_skirmishes):
        active = active & (a_size > 0) & (b_size > 0)
        if not active.any():
            break
        first = (sk == 0)
        skl = "first" if first else "normal"
        if _sv_any:                           # Skirmish 2: Second Volley packs; otherwise the base packs
            _s2 = sk == 1
            Pa, Pb, RP = (Pa_sv, Pb_sv, RP_sv) if _s2 else (Pa_base, Pb_base, RP_base)
            a_ap_n, b_ap_n = (a_ap_sv, b_ap_sv) if _s2 else (a_ap_nb, b_ap_nb)
            a_bi_n, b_bi_n = (a_bi_sv, b_bi_sv) if _s2 else (a_bi_nb, b_bi_nb)
            if mode == "optimal":
                _opt = _opt_sv if _s2 else _opt_base
        _a_shoff = tile(Pa[f"shield_off_{skl}"]); _b_shoff = tile(Pb[f"shield_off_{skl}"])

        # Apothecary mastery: heal at start of skirmish (after first), 1 per 4 prev-skirmish COMBAT
        # casualties, only for active runs, capped at starting size. Heal cannot restore shake/rout.
        a_heal = np.zeros(N, dtype=np.int64); b_heal = np.zeros(N, dtype=np.int64)
        if not first:
            if a_apo.any():
                a_heal = np.where(active & a_apo, a_prev_combat // 4, 0)
                a_size = np.minimum(a_size + a_heal, a_cap)
            if b_apo.any():
                b_heal = np.where(active & b_apo, b_prev_combat // 4, 0)
                b_size = np.minimum(b_size + b_heal, b_cap)

        a_ap = a_ap_f if first else a_ap_n
        b_ap = b_ap_f if first else b_ap_n
        a_bi = a_bi_f if first else a_bi_n
        b_bi = b_bi_f if first else b_bi_n
        # Ministry mastery: Seize also applies on the SECOND skirmish (index 1) for the side
        # that holds the "first_two"/"every" claim (already excludes the persistent "every" path,
        # which baked +1 into a_bi_n above, so guard against double-adding).
        if sk == 1:
            a_bi = a_bi + (a_seize_second & (~a_seize_persist)).astype(np.int64)
            b_bi = b_bi + (b_seize_second & (~b_seize_persist)).astype(np.int64)

        # tags per-slot (first/normal)
        a_steady = tflag(Pa, skl, STEADY); b_steady = tflag(Pb, skl, STEADY)
        a_unw = tflag(Pa, skl, UNWIELDY); b_unw = tflag(Pb, skl, UNWIELDY)
        a_imunw = tflag(Pa, skl, IMMUNE_UNWIELDY); b_imunw = tflag(Pb, skl, IMMUNE_UNWIELDY)
        a_unstop = tflag(Pa, skl, UNSTOPPABLE); b_unstop = tflag(Pb, skl, UNSTOPPABLE)
        a_negshield = tflag(Pa, skl, NEGATE_SHIELDED); b_negshield = tflag(Pb, skl, NEGATE_SHIELDED)
        a_is_rng = tile(Pa[f"{skl}_is_ranged"]); b_is_rng = tile(Pb[f"{skl}_is_ranged"])
        a_immtac = tflag(Pa, skl, "Immune Tactic TH"); b_immtac = tflag(Pb, skl, "Immune Tactic TH")
        a_p1th = tflag(Pa, skl, "+1TH"); b_p1th = tflag(Pb, skl, "+1TH")
        # First-skirmish-only +1TH (Ministry innate): applies only on the first skirmish.
        a_p1th_first = tflag(Pa, skl, "+1TH first") & first
        b_p1th_first = tflag(Pb, skl, "+1TH first") & first
        # After-first +1TH (Ministry mastery): applies on every skirmish except the first.
        a_p1th_rest = tflag(Pa, skl, "+1TH after_first") & (~first)
        b_p1th_rest = tflag(Pb, skl, "+1TH after_first") & (~first)
        a_dead = tile(Pa[f"{skl}_Deadly"]); b_dead = tile(Pb[f"{skl}_Deadly"])
        a_clv = tflag(Pa, skl, CLEAVE); b_clv = tflag(Pb, skl, CLEAVE)
        a_dstr = tflag(Pa, skl, DESTROY_SHIELD); b_dstr = tflag(Pb, skl, DESTROY_SHIELD)
        a_crit = tile(Pa[f"{skl}_crit_floor"]); b_crit = tile(Pb[f"{skl}_crit_floor"])
        a_dw = tile(Pa[f"{skl}_Dual_Wield"]); b_dw = tile(Pb[f"{skl}_Dual_Wield"])
        a_rp1 = tile(Pa[f"{skl}_Riposte_p1"]); b_rp1 = tile(Pb[f"{skl}_Riposte_p1"])
        # Dual-profile 2H runs: shield destroyed at the start of this skirmish (not merely unequipped)
        a_bd = tile(Pa["is_dual"]); b_bd = tile(Pb["is_dual"])
        a_b2h = a_bd & a_shdest; b_b2h = b_bd & b_shdest
        a_dead = np.where(a_bd, np.where(a_b2h, tile(Pa[f"{skl}_2h_Deadly"]), a_dead), a_dead)
        b_dead = np.where(b_bd, np.where(b_b2h, tile(Pb[f"{skl}_2h_Deadly"]), b_dead), b_dead)
        a_clv = np.where(a_bd, np.where(a_b2h, tile(Pa[f"{skl}_2h_Cleave"]), a_clv), a_clv)
        b_clv = np.where(b_bd, np.where(b_b2h, tile(Pb[f"{skl}_2h_Cleave"]), b_clv), b_clv)
        # Deflect = explicit weapon tag OR a ranged attack this skirmish.
        # Nov 9 2026: Deflect tag only. Ranged Strikes block Riposte through atk_is_ranged and take Parry's penalty only
        # through Unstoppable (RANGED_KW), as in vectorized_combat and optimal_play; folding ranged in here added +1.
        a_deflect = tile(Pa[f"{skl}_Deflect"])
        b_deflect = tile(Pb[f"{skl}_Deflect"])
        a_negtemp = tile(Pa[f"{skl}_NegateTempered"]); b_negtemp = tile(Pb[f"{skl}_NegateTempered"])
        a_negrip = tflag(Pa, skl, NEGATE_RIPOSTE); b_negrip = tflag(Pb, skl, NEGATE_RIPOSTE)
        a_planish = tile(Pa[f"{skl}_Planishing"]); b_planish = tile(Pb[f"{skl}_Planishing"])
        a_artic = tile(Pa["Articulated"]) if "Articulated" in Pa else np.zeros(N, dtype=np.bool_)
        b_artic = tile(Pb["Articulated"]) if "Articulated" in Pb else np.zeros(N, dtype=np.bool_)

        # === Tactic selection ===
        if mode == "random":
            # Random: uniform over the 6 non-Fall-Back tactics. No Fall Back in Random play
            # (matches playstyles.resolve_playstyle_weights("Random")).
            a_tac = rng.integers(0, 6, size=N)
            b_tac = rng.integers(0, 6, size=N)
        elif mode == "forced":
            # Force a fixed tactic every skirmish. A side with force = -1 plays the RANDOM mix
            # (uniform over the 6 non-Fall-Back tactics) — used for "tactic X into the field".
            a_tac = (np.full(N, int(force_a), dtype=np.int64) if int(force_a) >= 0
                     else rng.integers(0, 6, size=N))
            b_tac = (np.full(N, int(force_b), dtype=np.int64) if int(force_b) >= 0
                     else rng.integers(0, 6, size=N))
        elif mode == "optimal":
            a_w, b_w = _OP.weights_for_slots(_opt, a_seizes, first, n_runs)
            a_tac = _sample_from_weights(a_w, rng)
            b_tac = _sample_from_weights(b_w, rng)
        else:
            # PLAYSTYLE: per-slot weights from each loadout's assigned playstyle, rebuilt each
            # skirmish (adaptive playstyles read live per-slot size/endurance/fatigue).
            state_full = {"a_size": a_size, "b_size": b_size, "a_end": a_end,
                          "b_end": b_end, "a_fat": a_fat, "b_fat": b_fat}
            state_full_b = {"a_size": b_size, "b_size": a_size, "a_end": b_end,
                            "b_end": a_end, "a_fat": b_fat, "b_fat": a_fat}
            a_w = _batched_weights(a_ps_slot, state_full, N, rng)
            b_w = _batched_weights(b_ps_slot, state_full_b, N, rng)
            a_tac = _sample_from_weights(a_w, rng)
            b_tac = _sample_from_weights(b_w, rng)

        # === Weapon-imposed tactic restriction (Arquebus) — mirrors vectorized_combat ===
        # While the restricted weapon is the active one, disallowed tactics are zeroed and the
        # remaining weights renormalised before sampling.
        if mode not in ("forced", "optimal"):
            for _P, _side in ((Pa, "a"), (Pb, "b")):
                _r = tile(_P[f"{skl}_tac_restricted"])
                if _r.any():
                    if mode == "playstyle":
                        _w = (a_w if _side == "a" else b_w).copy()
                    else:
                        _w = np.zeros((N, 7)); _w[:, :6] = 1.0 / 6.0      # Random: uniform, no Fall Back
                    _w = np.where(np.repeat(_P["tac_mask"], n_runs, axis=0), _w, 0.0)
                    _sum = _w.sum(axis=1, keepdims=True)
                    _ok = _sum[:, 0] > 0
                    _w = np.where(_sum > 0, _w / np.where(_sum > 0, _sum, 1.0), _w)
                    _new = _sample_from_weights(np.where(_ok[:, None], _w, 1.0 / 7.0), rng)
                    _sel = _r & _ok
                    if _side == "a":
                        a_tac = np.where(_sel, _new, a_tac)
                    else:
                        b_tac = np.where(_sel, _new, b_tac)

        # === Outrider counter-pick override ===
        # When a side's Outrider fires this skirmish, it reveals the opponent's pick and plays
        # the weapon-aware best response (counter_weight=0.8 on the best-response tactic, rest
        # spread over the other 6). Matches the per-matchup engine. Inert pairs untouched.
        if _any_outrider:
            a_fires = _outrider_fires(a_omode, sk, n_runs)   # (N,) bool
            b_fires = _outrider_fires(b_omode, sk, n_runs)
            if mode == "optimal":
                if a_fires.any():
                    _bt, _at = _OP.outrider_answer(_opt, a_seizes, first, n_runs, revealed_side="b")
                    a_tac = np.where(a_fires, _at, a_tac); b_tac = np.where(a_fires, _bt, b_tac)
                if b_fires.any():
                    _at, _bt = _OP.outrider_answer(_opt, a_seizes, first, n_runs, revealed_side="a")
                    a_tac = np.where(b_fires, _at, a_tac); b_tac = np.where(b_fires, _bt, b_tac)
                a_fires = b_fires = np.zeros(N, dtype=bool)
            # A's Outrider fires: B already picked; A plays best response to B's pick.
            # Match reference _counter_weights_from_table: 0.8 on best response, 0.2/6 on each
            # of the other six tactics, then sample.
            if a_fires.any():
                a_best = pair_ct_a[np.arange(N), b_tac]                 # (N,)
                w = np.full((N, 7), 0.2 / 6.0)
                w[np.arange(N), a_best] = 0.8
                a_counter = _sample_from_weights(w, rng)
                a_tac = np.where(a_fires, a_counter, a_tac)
            if b_fires.any():
                b_best = pair_ct_b[np.arange(N), a_tac]
                w = np.full((N, 7), 0.2 / 6.0)
                w[np.arange(N), b_best] = 0.8
                b_counter = _sample_from_weights(w, rng)
                b_tac = np.where(b_fires, b_counter, b_tac)

        # === Fall Back gate (TACTICAL_GLOBAL: Fall Back only after the first Skirmish) — mirrors
        # vectorized_combat's fb_min_skirmish=1. Any first-Skirmish Fall Back (playstyle, Arquebus
        # re-pick, Outrider counter, forced) is re-picked from that side's weights with Fall Back
        # zeroed and renormalised; uniform over the other 6 when no weights apply.
        if first or NO_FALL_BACK:                          # NO_FALL_BACK (dice_config): never Fall Back
            for _side in ("a", "b"):
                _tac = a_tac if _side == "a" else b_tac
                _fb = _tac == FB_IDX
                if not _fb.any():
                    continue
                if mode in ("playstyle", "optimal"):
                    _w = (a_w if _side == "a" else b_w).copy()
                else:
                    _w = np.zeros((N, 7)); _w[:, :6] = 1.0
                _P = Pa if _side == "a" else Pb
                _r = tile(_P[f"{skl}_tac_restricted"])
                _w = np.where(_r[:, None] & ~np.repeat(_P["tac_mask"], n_runs, axis=0), 0.0, _w)
                _w[:, FB_IDX] = 0.0
                _sum = _w.sum(axis=1, keepdims=True)
                _w = np.where(_sum > 0, _w / np.where(_sum > 0, _sum, 1.0), np.r_[np.ones(6), 0.0] / 6.0)
                _tac = np.where(_fb, _sample_from_weights(_w, rng), _tac)
                if _side == "a":
                    a_tac = _tac
                else:
                    b_tac = _tac

        a_I_mod = tab["a_I"][a_tac, b_tac]; a_TH_mod = tab["a_TH"][a_tac, b_tac]; a_TS_mod = tab["a_TS"][a_tac, b_tac]
        b_I_mod = tab["b_I"][a_tac, b_tac]; b_TH_mod = tab["b_TH"][a_tac, b_tac]; b_TS_mod = tab["b_TS"][a_tac, b_tac]
        # Shield Wall (Pavisiers' Yard): Defensive Formation with the Shield Equipped -> incoming AP -1 more (see a_flut)
        a_sw_on = a_swall & (a_tac == _DF_IDX) & ~(a_shdest | _a_shoff)
        b_sw_on = b_swall & (b_tac == _DF_IDX) & ~(b_shdest | _b_shoff)
        # Record the ACTUAL first-skirmish tactics (after any Outrider override) for the
        # empirical tactic matrix. Captured once, on the first skirmish.
        if first:
            a_tac0 = a_tac.copy(); b_tac0 = b_tac.copy()
        end_pair = tab["end"][a_tac, b_tac]
        no_combat_pair = tab["no_combat"][a_tac, b_tac]
        no_combat_endurance_pair = tab["no_combat_endurance"][a_tac, b_tac]

        # Steady/Unwieldy init clamps. Dual profile: 2H runs read the 2H profile's tags (Unwieldy unless immune).
        a_I_mod = np.where(np.where(a_b2h, tile(Pa[f"{skl}_2h_Steady"]), a_steady) & (a_I_mod < 0), 0, a_I_mod)
        b_I_mod = np.where(np.where(b_b2h, tile(Pb[f"{skl}_2h_Steady"]), b_steady) & (b_I_mod < 0), 0, b_I_mod)
        # Unwieldy positive-init clamp. Variant B: if the shield is the SOLE Unwieldy source, the
        # clamp is lifted on runs where that shield is destroyed (a destroyed shield stops being
        # Unwieldy). Non-shield Unwieldy (weapon/armor/dual) still clamps regardless.
        a_unw_active = a_unw & (~a_imunw) & ~(a_sh_only_unw & (a_shdest | _a_shoff))
        b_unw_active = b_unw & (~b_imunw) & ~(b_sh_only_unw & (b_shdest | _b_shoff))
        a_unw_active = np.where(a_b2h, tile(Pa[f"{skl}_2h_Unwieldy"]) & (~a_imunw), a_unw_active)
        b_unw_active = np.where(b_b2h, tile(Pb[f"{skl}_2h_Unwieldy"]) & (~b_imunw), b_unw_active)
        a_I_mod = np.where(a_unw_active & (a_I_mod > 0), 0, a_I_mod)
        b_I_mod = np.where(b_unw_active & (b_I_mod > 0), 0, b_I_mod)

        # Variant B: a destroyed shield returns its initiative penalty too — add back shield_init on
        # destroyed runs (shield_init is negative for Wooden/Scutum/Tower, so -shield_init cancels it).
        a_init_restore = np.where((a_shdest | _a_shoff), -a_shinit, 0)
        b_init_restore = np.where((b_shdest | _b_shoff), -b_shinit, 0)
        a_init = clamp_init(a_bi + a_I_mod + a_init_restore,
                            tile(Pa[f"binit_neg_{skl}"]) + np.minimum(a_I_mod, 0) + a_init_restore, a_maxinit, np)
        b_init = clamp_init(b_bi + b_I_mod + b_init_restore,
                            tile(Pb[f"binit_neg_{skl}"]) + np.minimum(b_I_mod, 0) + b_init_restore, b_maxinit, np)

        ending = end_pair & active
        no_combat_this = no_combat_pair & active
        proceed = active & (~ending) & (~no_combat_this)

        # Blunder: Initiative INITIATIVE_MIN or lower, a Tactic pairing that says so, or "Blunder first" in the first Skirmish; Immune Blunder negates (mirrors vectorized)
        a_tripped = ((a_init <= blunder_at()) | tab["a_blunder"][a_tac, b_tac] | (tflag(Pa, skl, "Blunder first") & first)) & proceed & (~tflag(Pa, skl, "Immune Blunder"))
        b_tripped = ((b_init <= blunder_at()) | tab["b_blunder"][a_tac, b_tac] | (tflag(Pb, skl, "Blunder first") & first)) & proceed & (~tflag(Pb, skl, "Immune Blunder"))
        a_first_mask = (a_init > b_init) & proceed
        b_first_mask = (b_init > a_init) & proceed
        simul_mask = (a_init == b_init) & proceed

        a_front = np.minimum(vc.FRONT_CAP, a_size); b_front = np.minimum(vc.FRONT_CAP, b_size)
        a_res = np.minimum(vc.RESERVE_CAP, np.maximum(0, a_size - vc.FRONT_CAP)); b_res = np.minimum(vc.RESERVE_CAP, np.maximum(0, b_size - vc.FRONT_CAP))

        # to-hit (random mode: Yew only first skirmish w/ ranged — but random pool rarely; include for parity)
        yew_a = 0; yew_b = 0  # Yew Heart handled via tags? It's an extra_tag, not in RUNTIME_TAGS; skip (matches: random uses same)
        # === To-hit with the FATIGUE CAP_THR+ CAP (matches vectorized_combat) ===
        wth_a = -tile(Pa["strike_bonus_first" if skl == "first" else "strike_bonus"]) + np.where(a_p1th_first, -1, 0) + np.where(a_p1th_rest, -1, 0)
        wth_b = -tile(Pb["strike_bonus_first" if skl == "first" else "strike_bonus"]) + np.where(b_p1th_first, -1, 0) + np.where(b_p1th_rest, -1, 0)
        b_tbh = np.where((b_shdest | _b_shoff), 0, b_shtbh); a_tbh = np.where((a_shdest | _a_shoff), 0, a_shtbh)
        a_th_self = np.where((a_shdest | _a_shoff), 0, a_shth); b_th_self = np.where((b_shdest | _b_shoff), 0, b_shth)
        # Hook N: attacker ignores up to N points of the defender's Shielded (Negate Shielded = all of it)
        a_tbh_eff = np.maximum(b_tbh - np.where(tile(Pb["hook_immune"]), 0, np.maximum(tile(Pa[f"{skl}_hook"]) - tile(Pb[f"{skl}_phalanx"]), 0)), 0)   # Immune Hook (defender's shield)
        b_tbh_eff = np.maximum(a_tbh - np.where(tile(Pa["hook_immune"]), 0, np.maximum(tile(Pb[f"{skl}_hook"]) - tile(Pa[f"{skl}_phalanx"]), 0)), 0)
        # improving (lower target): weapon +1TH (wth, =-1), positive tactic TH. (Yew skipped.)
        # worsening (raise target): own/enemy shield TH, negative tactic TH.
        # Cap (base + improving) at CAP_THR; then worsening mods apply, capped at CAP_THR+ again (no auto-fail). Fatigue only worsens Morale.
        a_th_improve = wth_a - np.maximum(a_TH_mod, 0)
        b_th_improve = wth_b - np.maximum(b_TH_mod, 0)
        a_tac_worsen = np.where(a_immtac, 0, np.maximum(-a_TH_mod, 0))   # Immune Tactic TH (Ministry innate)
        a_th_worsen = a_tbh_eff + a_th_self + a_tac_worsen
        b_tac_worsen = np.where(b_immtac, 0, np.maximum(-b_TH_mod, 0))
        b_th_worsen = b_tbh_eff + b_th_self + b_tac_worsen
        a_th_pre = np.minimum(a_to_hit + a_th_improve, CAP_THR)
        b_th_pre = np.minimum(b_to_hit + b_th_improve, CAP_THR)
        # Blunder: clamp to CAP_THR+ at this step (then worsening mods can push beyond).
        a_th_pre = np.where(a_tripped, np.maximum(a_th_pre, CAP_THR), a_th_pre)
        b_th_pre = np.where(b_tripped, np.maximum(b_th_pre, CAP_THR), b_th_pre)
        a_tt = np.where(a_tripped, CAP_THR, a_th_pre + a_th_worsen)   # Dec 19 2026: Blunder flat CAP_THR+; no floor otherwise
        b_tt = np.where(b_tripped, CAP_THR, b_th_pre + b_th_worsen)

        # Fluted (defender's armor): incoming AP -1 toward 0 (Ranged and Riposte included);
        # Deadly strikes get the after-Deadly correction via *_dshift.
        a_flut = tile(Pa["fluted"]).astype(np.int64) + a_sw_on.astype(np.int64)
        b_flut = tile(Pb["fluted"]).astype(np.int64) + b_sw_on.astype(np.int64)
        # Cavalry Charge: its AP counts in every Skirmish that side plays the Charge Tactic
        a_ap = a_ap + np.where(a_tac == _CHARGE_IDX, tile(Pa["charge_ap"]), 0); b_ap = b_ap + np.where(b_tac == _CHARGE_IDX, tile(Pb["charge_ap"]), 0)
        b_ap_vs_a = _cp.fluted_ap(b_ap, a_flut)
        a_ap_vs_b = _cp.fluted_ap(a_ap, b_flut)
        a_dshift = _cp.deadly_shift(a_ap, b_flut)   # A's Deadly strikes on B (mode-aware)
        b_dshift = _cp.deadly_shift(b_ap, a_flut)   # B's Deadly strikes on A
        # Riposte strikes use the riposter's MELEE weapon (AP and Unstoppable).
        b_apm_vs_a = _cp.fluted_ap(tile(Pb[f"ap_melee_{skl}"]), a_flut)
        a_apm_vs_b = _cp.fluted_ap(tile(Pa[f"ap_melee_{skl}"]), b_flut)
        a_unstop_m = tile(Pa[f"unstop_melee_{skl}"]); b_unstop_m = tile(Pb[f"unstop_melee_{skl}"])
        a_sv = a_armor - b_ap_vs_a - np.where((a_shdest | _a_shoff), 0, a_shbonus) - a_TS_mod
        b_sv = b_armor - a_ap_vs_b - np.where((b_shdest | _b_shoff), 0, b_shbonus) - b_TS_mod

        rr = RP[skl]
        # regen/parry per-slot (tiled)
        a_regen = np.repeat(RP[skl]["a_regen"], n_runs); b_regen = np.repeat(RP[skl]["b_regen"], n_runs)
        a_parry = np.repeat(RP[skl]["a_parry"], n_runs); b_parry = np.repeat(RP[skl]["b_parry"], n_runs)
        a_reroll = np.repeat(RP[skl]["a_reroll"], n_runs); b_reroll = np.repeat(RP[skl]["b_reroll"], n_runs)
        a_riposte = np.repeat(RP[skl]["a_riposte"], n_runs); b_riposte = np.repeat(RP[skl]["b_riposte"], n_runs)
        a_imp_parry = np.repeat(RP[skl]["a_imp_parry"], n_runs); b_imp_parry = np.repeat(RP[skl]["b_imp_parry"], n_runs)
        a_florentine = np.repeat(RP[skl]["a_florentine"], n_runs); b_florentine = np.repeat(RP[skl]["b_florentine"], n_runs)
        # Fatigue no longer affects Parry, Riposte or Recover.
        a_parry_eff = a_parry; b_parry_eff = b_parry
        a_regen_eff = a_regen; b_regen_eff = b_regen
        a_riposte_eff = a_riposte; b_riposte_eff = b_riposte

        # poison per-slot: Poison in attacker's tags AND not Immune Poison in defender's tags
        a_poison = _poison_batch(Pa, Pb, skl, n_runs)
        b_poison = _poison_batch(Pb, Pa, skl, n_runs)

        # Recovered Strikes per side this skirmish (count toward the Panic tally unless Enduring)
        _b_rec_main = np.zeros(N, dtype=np.int64); _a_rec_rip = np.zeros(N, dtype=np.int64)
        _a_rec_main = np.zeros(N, dtype=np.int64); _b_rec_rip = np.zeros(N, dtype=np.int64)

        def _instant_panic_side(P, shaking, shake_bonus, fat, heal, size_now, cas, rec, struck_first_mask, panic_used):
            """INSTANT_PANIC: this side was struck first; Panic check now, same rules as the morale phase."""
            import combat_morale as _cm
            _tags = P["tags_first"] if first else P["tags_normal"]
            steadfast = tile(np.array([("Steadfast" in t) or ("Immune Panic" in t) for t in _tags], dtype=bool))
            net = np.maximum(0, cas - heal) + np.where(active & ~tflag(P, skl, ENDURING), rec, 0)
            return _cm.instant_panic(rng, N, _shake_batch, vc.SHAKE_CAP, np.maximum(0, size_now), fat,
                                     struck_first_mask & active & ~ending, net, shaking, shake_bonus, steadfast,
                                     field_used=cas, field_cap=(vc.FRONT_CAP + vc.RESERVE_CAP),
                                     morale_cap_mask=tflag(P, skl, "Unshakable"), zealot_mask=tflag(P, skl, "Zealot"),
                                     resolute_firstpass_mask=tflag(P, skl, "Resolute"), panic_used=panic_used)
        # A strikes B
        b_cimm = (b_cg | (b_cgdf & (b_tac == _DF_IDX))) & ~(b_shdest | _b_shoff)   # defender Immune Cleave (Shield Equipped)
        a_strk, a_sh, a_destroys = _roll_strikes_batch(rng, N, a_tt, a_front, a_dead, a_clv & ~b_cimm, a_dstr,
                                                       b_hasshield, (b_shdest | _b_shoff), b_shimm, a_crit)
        a_fights = proceed & (a_size > 0)
        a_strk = np.where(a_fights, a_strk, 0); a_sh = np.where(a_fights, a_sh, 0)
        a_parry_bonus = tile(Pa["parry_bonus"])
        a_foe_parry = tile(Pa["foe_parry_first" if first else "foe_parry_normal"])
        b_foe_parry = tile(Pb["foe_parry_first" if first else "foe_parry_normal"])
        if first:   # First Charge: only while that side plays the Charge Tactic
            a_foe_parry = np.where(a_tac == _CHARGE_IDX, a_foe_parry, 0); b_foe_parry = np.where(b_tac == _CHARGE_IDX, b_foe_parry, 0)
        a_foe_parry = a_foe_parry + np.where(a_tac == _CHARGE_IDX, tile(Pa["charge_parry"]), 0); b_foe_parry = b_foe_parry + np.where(b_tac == _CHARGE_IDX, tile(Pb["charge_parry"]), 0)   # Cavalry Charge, every Skirmish
        b_parry_bonus = tile(Pb["parry_bonus"])
        a_destroys = a_destroys & a_fights
        b_cas, b_rip = _roll_saves_batch(rng, N, b_sv, a_strk, a_sh, a_poison, b_parry_eff, b_regen_eff, b_reroll,
                                         atk_unstoppable=a_unstop, def_riposte=b_riposte_eff,
                                         def_parry_improved=b_parry_bonus, def_can_parry_shatter=b_riposte,
                                         atk_is_ranged=a_is_rng, def_fat=b_fat, def_planishing=b_planish, def_artic=b_artic,
                                         atk_has_deflect=a_deflect, atk_ignores_tempered=a_negtemp, atk_negate_riposte=a_negrip, rec_out=_b_rec_main, atk_parry_pen=a_foe_parry,
                                         def_dual_wield=b_dw, def_deadly_shift=a_dshift, def_riposte_plus=b_rp1)
        b_cas = np.minimum(b_cas, b_front)
        b_shdest = b_shdest | a_destroys
        # B's riposte: each Focused parry Strikes A back once with B's melee weapon, single clean Strikes
        # (no Cleave / Deadly). A Riposte is a melee Strike, so A may Parry and Riposte it back, and so on
        # (_riposte_chain_batch). The exchange's casualties land on both sides this Skirmish.
        def _rs(side, rec):
            if side == "a":
                return dict(save=a_armor - b_apm_vs_a - np.where((a_shdest | _a_shoff), 0, a_shbonus) - a_TS_mod,
                            poison=a_poison, parry=a_parry_eff, regen=a_regen_eff, reroll=a_reroll,
                            unstop=a_unstop_m, riposte=a_riposte_eff, parry_bonus=a_parry_bonus, fat=a_fat,
                            planishing=a_planish, artic=a_artic, rec=rec, dw=a_dw, negrip=a_negrip, rp1=a_rp1)
            return dict(save=b_armor - a_apm_vs_b - np.where((b_shdest | _b_shoff), 0, b_shbonus) - b_TS_mod,
                        poison=b_poison, parry=b_parry_eff, regen=b_regen_eff, reroll=b_reroll,
                        unstop=b_unstop_m, riposte=b_riposte_eff, parry_bonus=b_parry_bonus, fat=b_fat,
                        planishing=b_planish, artic=b_artic, rec=rec, dw=b_dw, negrip=b_negrip, rp1=b_rp1)
        _z = lambda: np.zeros(N, dtype=np.int64)
        _r1a, _r1b, _r2a, _r2b, _r3a, _r3b = _z(), _z(), _z(), _z(), _z(), _z()
        _c1a = _c1b = _c2a = _c2b = _c3a = _c3b = _z()
        if b_riposte_eff.any():
            _c1a, _c1b = _riposte_chain_batch(rng, N, b_rip, _rs("a", _r1a), _rs("b", _r1b))

        _a_ip = _b_ip = None
        if INSTANT_PANIC:
            _b_ip = _instant_panic_side(Pb, b_shaking, b_shake_bonus, b_fat, b_heal, b_size - b_cas,
                                        b_cas, _b_rec_main, a_first_mask, b_panic_used)
            b_panic_used = _b_ip["panic_used"]
            _b_ipc = _b_ip["cas"]
            _b_gone = _b_ip["rout"]
        else:
            _b_ipc = 0; _b_gone = False
        b_front_after = np.maximum(0, b_front - b_cas)
        b_front_refill = np.minimum(vc.FRONT_CAP, np.maximum(0, b_front + b_res - b_cas - _b_ipc))
        b_eff_front = np.where(a_first_mask, b_front_refill, b_front)
        b_alive = np.where(a_first_mask, ((b_size - b_cas - _b_ipc) > 0) & ~np.asarray(_b_gone), b_size > 0)
        b_fights = proceed & b_alive
        a_cimm = (a_cg | (a_cgdf & (a_tac == _DF_IDX))) & ~(a_shdest | _a_shoff)
        b_strk, b_sh, b_destroys = _roll_strikes_batch(rng, N, b_tt, b_eff_front, b_dead, b_clv & ~a_cimm, b_dstr,
                                                       a_hasshield, (a_shdest | _a_shoff), a_shimm, b_crit)
        b_strk = np.where(b_fights, b_strk, 0); b_sh = np.where(b_fights, b_sh, 0)
        b_destroys = b_destroys & b_fights
        a_cas, a_rip = _roll_saves_batch(rng, N, a_sv, b_strk, b_sh, b_poison, a_parry_eff, a_regen_eff, a_reroll,
                                         atk_unstoppable=b_unstop, def_riposte=a_riposte_eff,
                                         def_parry_improved=a_parry_bonus, def_can_parry_shatter=a_riposte,
                                         atk_is_ranged=b_is_rng, def_fat=a_fat, def_planishing=a_planish, def_artic=a_artic,
                                         atk_has_deflect=b_deflect, atk_ignores_tempered=b_negtemp, atk_negate_riposte=b_negrip, rec_out=_a_rec_main, atk_parry_pen=b_foe_parry,
                                         def_dual_wield=a_dw, def_deadly_shift=b_dshift, def_riposte_plus=a_rp1)
        a_cas = np.minimum(a_cas, a_front)
        # A's riposte back onto B (A's weapon AP a_ap_vs_b, single clean strikes). Plus any riposte B
        # already dealt to A from A's opening strike (a_rip_cas) folds into A's casualties.
        if a_riposte_eff.any():
            _c2b, _c2a = _riposte_chain_batch(rng, N, a_rip, _rs("b", _r2b), _rs("a", _r2a))

        # recompute A for b_first
        recompute_a = b_first_mask
        if INSTANT_PANIC:
            _a_ip = _instant_panic_side(Pa, a_shaking, a_shake_bonus, a_fat, a_heal, a_size - a_cas,
                                        a_cas, _a_rec_main, b_first_mask, a_panic_used)
            a_panic_used = _a_ip["panic_used"]
            _a_ipc = _a_ip["cas"]; _a_gone = _a_ip["rout"]
        else:
            _a_ipc = 0; _a_gone = False
        if recompute_a.any():
            a_front_after = np.maximum(0, a_front - a_cas)
            a_front_refill = np.minimum(vc.FRONT_CAP, np.maximum(0, a_front + a_res - a_cas - _a_ipc))
            a_eff_front = np.where(recompute_a, a_front_refill, a_front)
            na_strk, na_sh, na_destroys = _roll_strikes_batch(rng, N, a_tt, a_eff_front, a_dead, a_clv & ~((b_cg | (b_cgdf & (b_tac == _DF_IDX))) & ~(b_shdest | _b_shoff)), a_dstr,
                                                              b_hasshield, (b_shdest | _b_shoff), b_shimm, a_crit)
            a_alive_back = ((a_front + a_res - a_cas - _a_ipc) > 0) & ~np.asarray(_a_gone)
            na_fights = recompute_a & a_alive_back
            a_strk = np.where(recompute_a, np.where(na_fights, na_strk, 0), a_strk)
            a_sh = np.where(recompute_a, np.where(na_fights, na_sh, 0), a_sh)
            a_destroys = np.where(recompute_a, na_destroys & na_fights, a_destroys)
            _nb_rec = np.zeros(N, dtype=np.int64)
            nb_cas, nb_rip = _roll_saves_batch(rng, N, b_sv, a_strk, a_sh, a_poison, b_parry_eff, b_regen_eff, b_reroll,
                                               atk_unstoppable=a_unstop, def_riposte=b_riposte_eff,
                                               def_parry_improved=b_parry_bonus, def_can_parry_shatter=b_riposte,
                                               atk_is_ranged=a_is_rng, def_fat=b_fat, def_planishing=b_planish, def_artic=b_artic,
                                               atk_has_deflect=a_deflect, atk_ignores_tempered=a_negtemp, atk_negate_riposte=a_negrip, rec_out=_nb_rec, atk_parry_pen=a_foe_parry,
                                               def_dual_wield=b_dw, def_deadly_shift=a_dshift, def_riposte_plus=b_rp1)
            nb_cas = np.minimum(nb_cas, b_front)
            b_cas = np.where(recompute_a, nb_cas, b_cas)
            _b_rec_main = np.where(recompute_a, _nb_rec, _b_rec_main)
            b_shdest = b_shdest | (a_destroys & recompute_a)
            # recompute B's riposte onto A for the b_first branch
            if b_riposte_eff.any():
                _c3a, _c3b = _riposte_chain_batch(rng, N, nb_rip, _rs("a", _r3a), _rs("b", _r3b))
        a_shdest = a_shdest | b_destroys
        # Riposte exchanges: b_first runs use the recomputed first exchange (A's Strike came second).
        _rc = recompute_a
        a_rip_cas = np.where(_rc, _c3a, _c1a) + _c2a
        b_rip_cas = np.where(_rc, _c3b, _c1b) + _c2b
        _a_rec_rip = _a_rec_rip + np.where(_rc, _r3a, _r1a) + _r2a
        _b_rec_rip = _b_rec_rip + np.where(_rc, _r3b, _r1b) + _r2b

        # Fold riposte counter-damage; cap COMBINED combat+riposte at the FIELD (front+reserve=15)
        # per side per skirmish. Each initiative-step bundle was already front(10)-capped upstream;
        # the rear ("at camp") cannot die this skirmish. Matches vectorized_combat.
        FIELD_CAP = vc.FRONT_CAP + vc.RESERVE_CAP
        a_cas = np.minimum(a_cas + a_rip_cas, FIELD_CAP)
        b_cas = np.minimum(b_cas + b_rip_cas, FIELD_CAP)

        a_pre = a_size.copy(); b_pre = b_size.copy()
        a_size = np.maximum(0, a_size - a_cas); b_size = np.maximum(0, b_size - b_cas)
        skirm_count = skirm_count + active.astype(np.int64)
        a_clost = a_pre - a_size; b_clost = b_pre - b_size
        if _RENOWN_TRAJ:
            _RENOWN_TRAJ_LOG.append((int(sk),
                float(a_clost[active].mean()) if active.any() else 0.0,
                float(b_clost[active].mean()) if active.any() else 0.0,
                int(active.sum())))
        a_kill += a_clost; b_kill += b_clost
        a_nd = (a_size <= 0) & (a_cause == 0) & active; b_nd = (b_size <= 0) & (b_cause == 0) & active
        a_cause = np.where(a_nd, 1, a_cause).astype(np.int8); b_cause = np.where(b_nd, 1, b_cause).astype(np.int8)
        _a_ip_used = np.zeros(N, dtype=np.int64); _b_ip_used = np.zeros(N, dtype=np.int64)
        if INSTANT_PANIC:
            # instant Panic losses (and a Panic rout) land now; the end-of-Skirmish check skips these runs
            a_pinst = a_pinst + (_a_ip["done"] & active); b_pinst = b_pinst + (_b_ip["done"] & active)
            _al = np.minimum(_a_ip["cas"], a_size); a_size = a_size - _al; a_waver = a_waver + _al
            _bl = np.minimum(_b_ip["cas"], b_size); b_size = b_size - _bl; b_waver = b_waver + _bl
            a_cause = np.where((a_size <= 0) & (a_cause == 0) & active & (_al > 0), 4, a_cause).astype(np.int8)
            b_cause = np.where((b_size <= 0) & (b_cause == 0) & active & (_bl > 0), 4, b_cause).astype(np.int8)
            _ar = _a_ip["rout"] & (a_size > 0) & active; _br = _b_ip["rout"] & (b_size > 0) & active
            a_rout = a_rout + np.where(_ar, a_size, 0); b_rout = b_rout + np.where(_br, b_size, 0)
            a_cause = np.where(_ar & (a_cause == 0), 3, a_cause).astype(np.int8)
            b_cause = np.where(_br & (b_cause == 0), 3, b_cause).astype(np.int8)
            a_size = np.where(_ar, 0, a_size); b_size = np.where(_br, 0, b_size)
            _a_ip_used = _al; _b_ip_used = _bl
        a_scas = a_clost.copy(); b_scas = b_clost.copy()

        # endurance / fatigue
        a_drilled = tflag(Pa, skl, DRILLED); b_drilled = tflag(Pb, skl, DRILLED)
        no_combat_free = no_combat_this & (~no_combat_endurance_pair)
        a_lose = active & (~(a_drilled & first)) & (a_size > 0) & (~no_combat_free)
        b_lose = active & (~(b_drilled & first)) & (b_size > 0) & (~no_combat_free)
        a_afat = a_fat > 0; b_afat = b_fat > 0
        a_lose_act = a_lose & (~a_afat); b_lose_act = b_lose & (~b_afat)
        a_end = a_end - a_lose_act.astype(np.int64); b_end = b_end - b_lose_act.astype(np.int64)
        # Token accrual deferred to AFTER the shaking test/rout (shake test fires at pre-token
        # target on the skirmish endurance hits 0). See token block below.

        # ── MORALE PHASE (shared, single-sourced in combat_morale) ──────────────────
        # Identical to vectorized_combat: PANIC (>5 net combat) -> BREAK (exhausted) -> ROUT.
        import combat_morale as _cm
        a_steadfast = tile(np.array([(("Steadfast" in t) or ("Immune Panic" in t))
                                     for t in (Pa["tags_first"] if first else Pa["tags_normal"])], dtype=bool))
        b_steadfast = tile(np.array([(("Steadfast" in t) or ("Immune Panic" in t))
                                     for t in (Pb["tags_first"] if first else Pb["tags_normal"])], dtype=bool))
        a_unbreak_eff = a_unshak | tflag(Pa, skl, UNBREAKABLE)
        a_mcap = tflag(Pa, skl, "Unshakable")
        a_zealot = tflag(Pa, skl, "Zealot"); a_rally = tflag(Pa, skl, "Rally"); a_resolute = tflag(Pa, skl, "Resolute")
        b_unbreak_eff = b_unshak | tflag(Pb, skl, UNBREAKABLE)
        b_mcap = tflag(Pb, skl, "Unshakable")
        b_zealot = tflag(Pb, skl, "Zealot"); b_rally = tflag(Pb, skl, "Rally"); b_resolute = tflag(Pb, skl, "Resolute")
        a_netc = np.maximum(0, a_clost - a_heal); b_netc = np.maximum(0, b_clost - b_heal)
        # Recovered Strikes still count toward the Panic check threshold unless Enduring.
        a_netc = a_netc + np.where(active & ~tflag(Pa, skl, ENDURING), _a_rec_main + _a_rec_rip, 0)
        b_netc = b_netc + np.where(active & ~tflag(Pb, skl, ENDURING), _b_rec_main + _b_rec_rip, 0)
        _aM = _cm.resolve_side_morale(
            rng, N, _shake_batch, vc.SHAKE_CAP,
            a_size, a_end, a_fat, active, ending,
            a_netc, a_shaking, a_shake_bonus, a_unbreak_eff, a_steadfast,
            a_cause, a_waver, a_shake, a_rout,
            field_budget=a_clost + _a_ip_used, field_cap=(vc.FRONT_CAP + vc.RESERVE_CAP),
            morale_cap_mask=a_mcap, zealot_mask=a_zealot,
            steadfast_firstpass_mask=a_rally, break_used=a_break_used,
            resolute_firstpass_mask=a_resolute, panic_used=a_panic_used,
            panic_done=(_a_ip["done"] if INSTANT_PANIC else None))
        _bM = _cm.resolve_side_morale(
            rng, N, _shake_batch, vc.SHAKE_CAP,
            b_size, b_end, b_fat, active, ending,
            b_netc, b_shaking, b_shake_bonus, b_unbreak_eff, b_steadfast,
            b_cause, b_waver, b_shake, b_rout,
            field_budget=b_clost + _b_ip_used, field_cap=(vc.FRONT_CAP + vc.RESERVE_CAP),
            morale_cap_mask=b_mcap, zealot_mask=b_zealot,
            steadfast_firstpass_mask=b_rally, break_used=b_break_used,
            resolute_firstpass_mask=b_resolute, panic_used=b_panic_used,
            panic_done=(_b_ip["done"] if INSTANT_PANIC else None))
        a_size = _aM["size"]; a_cause = _aM["cause"]
        a_waver = _aM["cas_panic_total"]; a_shake = _aM["cas_break_total"]; a_rout = _aM["cas_rout_total"]
        a_exh = _aM["exhausted"]; a_break_used = _aM["break_used"]; a_panic_used = _aM["panic_used"]; a_slost = _aM["break_lost"]; a_wvlost = _aM["panic_lost"]
        a_pchk = a_pchk + _aM["panic_checks"]
        b_size = _bM["size"]; b_cause = _bM["cause"]
        b_waver = _bM["cas_panic_total"]; b_shake = _bM["cas_break_total"]; b_rout = _bM["cas_rout_total"]
        b_exh = _bM["exhausted"]; b_break_used = _bM["break_used"]; b_panic_used = _bM["panic_used"]; b_slost = _bM["break_lost"]; b_wvlost = _bM["panic_lost"]
        b_pchk = b_pchk + _bM["panic_checks"]
        # Heal next skirmish reads COMBAT-only casualties (shake/panic/rout can't be healed).
        a_prev_combat = a_clost.copy(); b_prev_combat = b_clost.copy()
        a_prev_cas = a_scas + a_slost + a_wvlost; b_prev_cas = b_scas + b_slost + b_wvlost

        # Fatigue token accrual (AFTER shake/rout): +1 per exhausted skirmish. Raises next
        # skirmish's to-hit (-1, capped 6+) and shake (-1). Cap to avoid overflow.
        a_fat = np.minimum(a_fat + (a_exh & active & (~ending)).astype(np.int64), 99)
        b_fat = np.minimum(b_fat + (b_exh & active & (~ending)).astype(np.int64), 99)

        active = active & (~ending)

    # outcomes
    a_dead = a_size <= 0; b_dead = b_size <= 0
    a_w = (~a_dead) & b_dead; b_w = a_dead & (~b_dead)
    mw = a_dead & b_dead; ind = (~a_dead) & (~b_dead)
    # scatter per-pair
    def per_pair_sum(x): return np.add.reduceat(x, np.arange(0, N, n_runs))
    res = {
        "a_wins": per_pair_sum(a_w.astype(np.int64)),
        "b_wins": per_pair_sum(b_w.astype(np.int64)),
        "mut_wipe": per_pair_sum(mw.astype(np.int64)),
        "indecisive": per_pair_sum(ind.astype(np.int64)),
        "avg_a_rem": per_pair_sum(a_size) / n_runs,
        "avg_b_rem": per_pair_sum(b_size) / n_runs,
        "avg_a_killed_combat": per_pair_sum(a_kill) / n_runs,
        "avg_b_killed_combat": per_pair_sum(b_kill) / n_runs,
        "avg_a_killed_shake": per_pair_sum(a_shake) / n_runs,
        "avg_b_killed_shake": per_pair_sum(b_shake) / n_runs,
        "avg_a_killed_waver": per_pair_sum(a_waver) / n_runs,
        "avg_b_killed_waver": per_pair_sum(b_waver) / n_runs,
        "avg_a_panic_checks": per_pair_sum(a_pchk + a_pinst) / n_runs,      # per Battle
        "avg_b_panic_checks": per_pair_sum(b_pchk + b_pinst) / n_runs,
        "avg_a_panic_instant": per_pair_sum(a_pinst) / n_runs,               # of which before striking back
        "avg_b_panic_instant": per_pair_sum(b_pinst) / n_runs,
        "avg_a_killed_rout": per_pair_sum(a_rout) / n_runs,
        "avg_b_killed_rout": per_pair_sum(b_rout) / n_runs,
        "avg_skirm": per_pair_sum(skirm_count) / n_runs,
        # Fraction of runs in which each side's shield got destroyed (DEFENDER perspective:
        # a_shield_destroyed_rate = how often A's own shield was destroyed by B's Destroy Shield).
        "a_shield_destroyed_rate": per_pair_sum(a_shdest.astype(np.int64)) / n_runs,
        "b_shield_destroyed_rate": per_pair_sum(b_shdest.astype(np.int64)) / n_runs,
        # Wipe-cause counts per matchup: how each side's destruction happened across runs.
        # cause codes: 1=combat, 2=shake, 3=rout. (Counts, summed over the n_runs of each pair.)
        "a_wipe_combat": per_pair_sum((a_cause == 1).astype(np.int64)),
        "a_wipe_shake":  per_pair_sum((a_cause == 2).astype(np.int64)),
        "a_wipe_waver":  per_pair_sum((a_cause == 4).astype(np.int64)),
        "a_wipe_rout":   per_pair_sum((a_cause == 3).astype(np.int64)),
        "b_wipe_combat": per_pair_sum((b_cause == 1).astype(np.int64)),
        "b_wipe_shake":  per_pair_sum((b_cause == 2).astype(np.int64)),
        "b_wipe_waver":  per_pair_sum((b_cause == 4).astype(np.int64)),
        "b_wipe_rout":   per_pair_sum((b_cause == 3).astype(np.int64)),
    }
    if return_first_tactics:
        # Per-run (length-N) arrays for empirical tactic-matrix accumulation.
        res["a_tac0"] = a_tac0
        res["b_tac0"] = b_tac0
        res["a_w_run"] = a_w.astype(np.int8)
        res["b_w_run"] = b_w.astype(np.int8)
    return res


def _shake_batch(rng, n, field_size, shaking_value, mask):
    """Batched shaking: per-slot shaking_value (n,) and field_size (n,)."""
    max_field = int(field_size.max()) if field_size.any() else 0
    if max_field == 0 or not mask.any():
        return np.zeros(n, dtype=np.int32)
    rolls = rng.integers(1, FACES + 1, size=(n, max_field), dtype=np.int8)
    if _HAVE_NUMBA:
        return _shake_kernel(field_size.astype(np.int64),
                             shaking_value.astype(np.int64), mask, rolls)
    field_idx = np.arange(max_field)[None, :]
    in_field = field_idx < field_size[:, None]
    flees = (rolls < shaking_value[:, None]) & in_field & mask[:, None]
    return flees.sum(axis=1).astype(np.int32)


def _poison_batch(P_atk, P_def, skl, n_runs):
    """Attacker's effective poison per-slot, tiled to N: Poison in attacker's tags
    AND not Immune Poison in the defender's tags."""
    atk = P_atk["tags_first"] if skl == "first" else P_atk["tags_normal"]
    dfn = P_def["tags_first"] if skl == "first" else P_def["tags_normal"]
    per_pair = np.array([(POISON in atk[i]) and ("Immune Poison" not in dfn[i])
                         for i in range(len(atk))], dtype=bool)
    return np.repeat(per_pair, n_runs)


# ──────────────────────────────────────────────────────────────────────────
# Playstyle-mode batching: per-slot playstyle weights + Outrider counter-pick.
# ──────────────────────────────────────────────────────────────────────────

def _batched_weights(playstyle_per_slot, state_full, n_slots, rng):
    """Return an (n_slots, 7) tactic-weight matrix where each slot uses its own playstyle.
    Groups slots by playstyle name and calls resolve_playstyle_weights on each subgroup
    with a sliced state, then scatters back. Adaptive playstyles are already vectorized
    over the run axis, so a subgroup call returns (len(subgroup), 7) correctly.
    """
    from playstyles import resolve_playstyle_weights
    out = np.zeros((n_slots, 7), dtype=np.float64)
    unique_ps = set(playstyle_per_slot.tolist()) if hasattr(playstyle_per_slot, "tolist") else set(playstyle_per_slot)
    for ps_name in unique_ps:
        idx = np.where(playstyle_per_slot == ps_name)[0]
        if idx.size == 0:
            continue
        sub_state = {k: v[idx] for k, v in state_full.items()}
        w = resolve_playstyle_weights(ps_name, sub_state, idx.size)
        out[idx] = w
    return out


def _sample_from_weights(weights, rng):
    """Vectorized categorical sample from an (n,7) weight matrix → (n,) tactic indices."""
    cdf = np.cumsum(weights, axis=1)
    cdf = cdf / cdf[:, -1:]                      # normalize
    u = rng.random(weights.shape[0])
    return (u[:, None] < cdf).argmax(axis=1).astype(np.int64)


def _precompute_outrider_tables(pairs, Pa, Pb):
    """For each pair, if a side has Outrider, precompute its (7,) best-response table.
    Returns (a_has_out, b_has_out, a_ct, b_ct, a_mode, b_mode) — per-pair arrays/lists.
    a_ct[i] is a length-7 int array (best response to each opp tactic) or None.
    """
    from vectorized_combat import _best_response_table, get_tactic_tables, StaticArmy
    tab = get_tactic_tables()
    npairs = len(pairs)
    def omode(tags):
        if "Outrider: first_two" in tags: return "first_two"
        if "Outrider: every" in tags: return "every"
        if "Outrider: first" in tags: return "first"
        if "Outrider: once" in tags: return "once"
        return None
    a_mode = []; b_mode = []
    a_ct = [None]*npairs; b_ct = [None]*npairs
    # Same static refs as vectorized_combat's counter table: the confers/equipment-resolved
    # loadouts, built WITHOUT Seize (Seize only changes first-skirmish init, per run).
    sa_list = [StaticArmy(la, is_attacker=False) for la, _ in pairs]
    sb_list = [StaticArmy(lb, is_attacker=False) for _, lb in pairs]
    for i,(la,lb) in enumerate(pairs):
        am = omode(la.extra_tags); bm = omode(lb.extra_tags)
        if am and bm:           # both have it → engine disables both
            am = bm = None
        a_mode.append(am); b_mode.append(bm)
        if am is not None:
            a_ct[i] = _best_response_table(tab, sa_list[i], sb_list[i], me_first=True, opp_first=True)
        if bm is not None:
            tab_b = {"a_I":tab["b_I"].T,"a_TH":tab["b_TH"].T,"b_I":tab["a_I"].T,"b_TH":tab["a_TH"].T,
                     "a_blunder":tab["b_blunder"].T,"b_blunder":tab["a_blunder"].T,
                     "end":tab["end"].T,"no_combat":tab["no_combat"].T}
            b_ct[i] = _best_response_table(tab_b, sb_list[i], sa_list[i], me_first=True, opp_first=True)
    return a_mode, b_mode, a_ct, b_ct


def _outrider_fires(mode_per_pair, sk, n_runs):
    """Per-slot boolean: does Outrider fire this skirmish? mode_per_pair is a list of
    per-pair mode strings (None/'first'/'first_two'/'every')."""
    first = (sk == 0)
    per_pair = np.array([
        (m == "every") or (m in ("first", "once") and first) or (m == "first_two" and sk <= 1)
        if m is not None else False
        for m in mode_per_pair], dtype=bool)
    return np.repeat(per_pair, n_runs)


def run_batch_playstyle(pairs, n_runs=50, seed=2026, max_skirmishes=40):
    """Playstyle mode: each slot uses its loadout's assigned playstyle. Thin wrapper."""
    return run_batch_random(pairs, n_runs=n_runs, seed=seed,
                            max_skirmishes=max_skirmishes, mode="playstyle")


# ──────────────────────────────────────────────────────────────────────────
# Batched tournament: round-robin in blocks, both modes, one master CSV.
# ──────────────────────────────────────────────────────────────────────────

def run_tournament_batched(pool, n_runs=50, output_dir=".", base_seed=2026,
                           modes=("random", "playstyle"), block_size=None, verbose=True,
                           slot_budget=250_000):
    """Full round-robin using the batched engine. Builds the list of valid (A,B) pairs,
    chunks into blocks, resolves each block in one batched call per mode, and streams rows to a
    single master matchups.csv with a `mode` column. Skips pairs sharing a unique monument.

    block_size is DERIVED from slot_budget (block_size = slot_budget // n_runs) so peak memory per
    block stays bounded regardless of n_runs — a fixed pair count would OOM at high run counts."""
    import csv, time
    from pathlib import Path
    from tournament_vec import _matchup_header, _unique_conflict
    if block_size is None:
        block_size = max(200, slot_budget // max(1, n_runs))
    out_dir = Path(output_dir); out_dir.mkdir(exist_ok=True)
    modes = list(modes)
    npool = len(pool)

    # Build valid pair index list (i,j); skip unique-monument conflicts for i!=j.
    pair_idx = []
    for i in range(npool):
        for j in range(npool):
            if i != j and _unique_conflict(pool[i], pool[j]):
                continue
            pair_idx.append((i, j))
    total = len(pair_idx)
    if verbose:
        print(f"Batched tournament: {npool}x{npool} → {total:,} valid matchups × {n_runs} runs × {len(modes)} modes")
        print(f"  = {total*n_runs*len(modes):,} battles, block_size={block_size}")

    start = time.time()
    matchup_path = out_dir / "matchups.csv"
    f = open(matchup_path, "w", newline=""); w = csv.writer(f); w.writerow(_matchup_header())

    # Per-loadout, per-mode summary accumulators (mirror tournament_vec's summary CSVs so the
    # notebook's downstream cells that read summary_{mode}.csv work unchanged).
    name_to_ld = {ld.name: ld for ld in pool}
    summary = {m: {ld.name: dict(loadout=ld, wins=0, losses=0, mut_wipe=0, indecisive=0,
                                 rem_self=0.0, rem_opp=0.0, n_battles=0) for ld in pool}
               for m in modes}

    done = 0
    for bstart in range(0, total, block_size):
        block = pair_idx[bstart:bstart + block_size]
        pairs = [(pool[i], pool[j]) for (i, j) in block]
        for m_idx, mode in enumerate(modes):
            seed = base_seed + (bstart * len(modes)) + m_idx
            res = run_batch_random(pairs, n_runs=n_runs, seed=seed, mode=mode)
            _write_block_rows(w, pairs, res, mode, n_runs)
            # Accumulate A-side summary for each pair (matches _update_summary; A-side only).
            sm = summary[mode]
            for k, (la, lb) in enumerate(pairs):
                s = sm[la.name]
                s["wins"] += int(res["a_wins"][k]); s["losses"] += int(res["b_wins"][k])
                s["mut_wipe"] += int(res["mut_wipe"][k]); s["indecisive"] += int(res["indecisive"][k])
                s["rem_self"] += float(res["avg_a_rem"][k]); s["rem_opp"] += float(res["avg_b_rem"][k])
                s["n_battles"] += n_runs
        done += len(block)
        if verbose:
            el = time.time() - start
            eta = el / done * (total - done) if done else 0
            print(f"  [{done:,}/{total:,}] elapsed {el:.0f}s eta {eta:.0f}s", flush=True)
    f.close()
    # Write per-mode summaries + a primary summary.csv alias (first mode), like tournament_vec.
    for m in modes:
        _write_batch_summary(summary[m], out_dir / f"summary_{m}.csv", n_runs)
    _write_batch_summary(summary[modes[0]], out_dir / "summary.csv", n_runs)
    if verbose:
        el = time.time() - start
        print(f"Done. {total*n_runs*len(modes):,} battles in {el:.0f}s ({total*n_runs*len(modes)/el:,.0f}/s)")
        print(f"  Master CSV: {matchup_path}")
    return matchup_path


def _block_to_table(pairs, res, mode, n_runs):
    """Build a pyarrow Table for one block's matchup rows (columnar — far faster than
    per-row csv.writerow and writes straight to a Parquet row group)."""
    import pyarrow as pa
    from tournament_vec import _matchup_header
    cols = _matchup_header()
    K = len(pairs)
    def col(name): return res[name]
    data = {
        "a_name": [la.name for la, _ in pairs], "b_name": [lb.name for _, lb in pairs],
        "mode": [mode] * K,
        "a_wins": col("a_wins").astype("int32"), "b_wins": col("b_wins").astype("int32"),
        "mut_wipe": col("mut_wipe").astype("int32"), "indecisive": col("indecisive").astype("int32"),
        "avg_skirm": col("avg_skirm").astype("float32"),
        "avg_a_rem": col("avg_a_rem").astype("float32"), "avg_b_rem": col("avg_b_rem").astype("float32"),
        "avg_a_killed_combat": col("avg_a_killed_combat").astype("float32"),
        "avg_a_killed_shake": col("avg_a_killed_shake").astype("float32"),
        "avg_a_killed_waver": col("avg_a_killed_waver").astype("float32"),
        "avg_a_killed_rout": col("avg_a_killed_rout").astype("float32"),
        "avg_b_killed_combat": col("avg_b_killed_combat").astype("float32"),
        "avg_b_killed_shake": col("avg_b_killed_shake").astype("float32"),
        "avg_b_killed_waver": col("avg_b_killed_waver").astype("float32"),
        "avg_b_killed_rout": col("avg_b_killed_rout").astype("float32"),
        "a_wipe_combat": col("a_wipe_combat").astype("int32"), "a_wipe_shake": col("a_wipe_shake").astype("int32"), "a_wipe_waver": col("a_wipe_waver").astype("int32"), "a_wipe_rout": col("a_wipe_rout").astype("int32"),
        "b_wipe_combat": col("b_wipe_combat").astype("int32"), "b_wipe_shake": col("b_wipe_shake").astype("int32"), "b_wipe_waver": col("b_wipe_waver").astype("int32"), "b_wipe_rout": col("b_wipe_rout").astype("int32"),
        "a_shield_destroyed_rate": col("a_shield_destroyed_rate").astype("float32"),
        "b_shield_destroyed_rate": col("b_shield_destroyed_rate").astype("float32"),
        "a_retinue": [la.retinue for la,_ in pairs], "a_weapon": [la.weapon or "" for la,_ in pairs],
        "a_shield": [la.shield or "" for la,_ in pairs], "a_armor": [la.armor for la,_ in pairs],
        "a_ranged": [la.ranged or "" for la,_ in pairs], "a_tiltyard": [la.has_tiltyard for la,_ in pairs],
        "a_size": [la.size for la,_ in pairs], "a_tags": [",".join(la.extra_tags) for la,_ in pairs],
        "a_playstyle": [la.playstyle or "Random" for la,_ in pairs],
        "b_retinue": [lb.retinue for _,lb in pairs], "b_weapon": [lb.weapon or "" for _,lb in pairs],
        "b_shield": [lb.shield or "" for _,lb in pairs], "b_armor": [lb.armor for _,lb in pairs],
        "b_ranged": [lb.ranged or "" for _,lb in pairs], "b_tiltyard": [lb.has_tiltyard for _,lb in pairs],
        "b_size": [lb.size for _,lb in pairs], "b_tags": [",".join(lb.extra_tags) for _,lb in pairs],
        "b_playstyle": [lb.playstyle or "Random" for _,lb in pairs],
        "a_military_pursuit_count": [getattr(la,"military_pursuit_count",0) for la,_ in pairs],
        "a_domain_count": [getattr(la,"domain_count",0) for la,_ in pairs],
        "a_pursuits": ["|".join(sorted(la.pursuits)) for la,_ in pairs],
        "b_military_pursuit_count": [getattr(lb,"military_pursuit_count",0) for _,lb in pairs],
        "b_domain_count": [getattr(lb,"domain_count",0) for _,lb in pairs],
        "b_pursuits": ["|".join(sorted(lb.pursuits)) for _,lb in pairs],
    }
    # Pin an explicit schema so a column that happens to be all-None in some block (e.g. a block of
    # weaponless builds) doesn't get inferred as `null` and clash with the file's locked schema. The
    # `or ""` normalizations above prevent the common case; this makes it robust for any string column.
    _string_cols = {
        "a_name", "b_name", "mode", "a_retinue", "a_weapon", "a_shield", "a_armor", "a_ranged",
        "a_tags", "a_playstyle", "a_pursuits", "b_retinue", "b_weapon", "b_shield", "b_armor",
        "b_ranged", "b_tags", "b_playstyle", "b_pursuits",
    }
    _int32_cols = {"a_wins", "b_wins", "mut_wipe", "indecisive", "a_wipe_combat", "a_wipe_shake",
                   "a_wipe_waver", "a_wipe_rout", "b_wipe_combat", "b_wipe_shake", "b_wipe_waver", "b_wipe_rout"}
    _float_cols = {"avg_skirm", "avg_a_rem", "avg_b_rem", "avg_a_killed_combat", "avg_a_killed_shake",
                   "avg_a_killed_waver", "avg_a_killed_rout", "avg_b_killed_combat", "avg_b_killed_shake",
                   "avg_b_killed_waver", "avg_b_killed_rout", "a_shield_destroyed_rate", "b_shield_destroyed_rate"}
    _int64_cols = {"a_size", "b_size", "a_military_pursuit_count", "a_domain_count",
                   "b_military_pursuit_count", "b_domain_count"}
    _bool_cols = {"a_tiltyard", "b_tiltyard"}
    def _ptype(c):
        if c in _string_cols: return pa.string()
        if c in _int32_cols:  return pa.int32()
        if c in _float_cols:  return pa.float32()
        if c in _int64_cols:  return pa.int64()
        if c in _bool_cols:   return pa.bool_()
        return None  # let pyarrow infer anything unlisted
    schema = pa.schema([(c, _ptype(c)) for c in cols]) if all(_ptype(c) is not None for c in cols) else None
    if schema is not None:
        return pa.table({c: data[c] for c in cols}, schema=schema)
    return pa.table({c: data[c] for c in cols})


def _write_block_rows(writer, pairs, res, mode, n_runs):
    """Write one matchup row per pair for this mode, matching tournament_vec schema."""
    for k, (la, lb) in enumerate(pairs):
        aw = int(res["a_wins"][k]); bw = int(res["b_wins"][k])
        mw = int(res["mut_wipe"][k]); ind = int(res["indecisive"][k])
        a_mpc = getattr(la, "military_pursuit_count", 0); a_dc = getattr(la, "domain_count", 0)
        b_mpc = getattr(lb, "military_pursuit_count", 0); b_dc = getattr(lb, "domain_count", 0)
        writer.writerow([
            la.name, lb.name, mode,
            aw, bw, mw, ind,
            f"{res['avg_skirm'][k]:.2f}", f"{res['avg_a_rem'][k]:.2f}", f"{res['avg_b_rem'][k]:.2f}",
            f"{res['avg_a_killed_combat'][k]:.2f}", f"{res['avg_a_killed_shake'][k]:.2f}", f"{res['avg_a_killed_waver'][k]:.2f}", f"{res['avg_a_killed_rout'][k]:.2f}",
            f"{res['avg_b_killed_combat'][k]:.2f}", f"{res['avg_b_killed_shake'][k]:.2f}", f"{res['avg_b_killed_waver'][k]:.2f}", f"{res['avg_b_killed_rout'][k]:.2f}",
            res['a_wipe_combat'][k], res['a_wipe_shake'][k], res['a_wipe_waver'][k], res['a_wipe_rout'][k],
            res['b_wipe_combat'][k], res['b_wipe_shake'][k], res['b_wipe_waver'][k], res['b_wipe_rout'][k],
            f"{res['a_shield_destroyed_rate'][k]:.4f}", f"{res['b_shield_destroyed_rate'][k]:.4f}",
            la.retinue, la.weapon, la.shield or "", la.armor, la.ranged or "", la.has_tiltyard, la.size, ",".join(la.extra_tags), la.playstyle or "Random",
            lb.retinue, lb.weapon, lb.shield or "", lb.armor, lb.ranged or "", lb.has_tiltyard, lb.size, ",".join(lb.extra_tags), lb.playstyle or "Random",
            a_mpc, a_dc, "|".join(sorted(la.pursuits)),
            b_mpc, b_dc, "|".join(sorted(lb.pursuits)),
        ])


def _write_batch_summary(summary, summary_path, n_runs):
    """Write a per-loadout summary CSV matching tournament_vec._write_summary's schema, so the
    notebook's summary_{mode}.csv consumers work unchanged."""
    import csv as _csv
    with open(summary_path, "w", newline="") as f:
        writer = _csv.writer(f)
        writer.writerow([
            "name", "retinue", "weapon", "shield", "armor", "ranged", "tiltyard", "size", "tags", "playstyle",
            "wins", "losses", "mut_wipe", "indecisive", "n_battles",
            "win_rate", "loss_rate", "decisive_rate", "decisive_win_rate",
            "avg_self_survivors", "avg_opp_survivors", "kill_efficiency",
            "upkeep_per_retinue", "army_upkeep", "wins_per_1000_upkeep",
            "military_pursuit_count", "domain_count", "pursuits", "weapon_2h", "ranged2",
        ])
        for name, s in summary.items():
            ld = s["loadout"]
            n = max(1, s["n_battles"])
            win_rate = s["wins"] / n
            loss_rate = s["losses"] / n
            decisive_rate = (s["wins"] + s["losses"] + s["mut_wipe"]) / n
            decisive_total = s["wins"] + s["losses"]
            decisive_win_rate = (s["wins"] / decisive_total) if decisive_total > 0 else 0.0
            n_opps = (n // n_runs) or 1
            avg_self_rem = s["rem_self"] / n_opps
            avg_opp_rem = s["rem_opp"] / n_opps
            kill_eff = avg_self_rem - avg_opp_rem
            army_upkeep = ld.upkeep_per_retinue   # cost is the TOTAL army cost, not per-soldier
            wins_per_1k = s["wins"] / (army_upkeep / 1000) if army_upkeep else 0
            mpc = getattr(ld, "military_pursuit_count", 0)
            dc = getattr(ld, "domain_count", 0)
            pursuits = getattr(ld, "pursuits", frozenset())
            writer.writerow([
                name, ld.retinue, ld.weapon, ld.shield or "", ld.armor, ld.ranged or "", ld.has_tiltyard, ld.size, ",".join(ld.extra_tags), ld.playstyle or "Random",
                s["wins"], s["losses"], s["mut_wipe"], s["indecisive"], s["n_battles"],
                f"{win_rate:.4f}", f"{loss_rate:.4f}", f"{decisive_rate:.4f}", f"{decisive_win_rate:.4f}",
                f"{avg_self_rem:.2f}", f"{avg_opp_rem:.2f}", f"{kill_eff:.2f}",
                ld.upkeep_per_retinue, army_upkeep, f"{wins_per_1k:.2f}",
                mpc, dc, "|".join(sorted(pursuits)), getattr(ld, "weapon_2h", None) or "", getattr(ld, "ranged2", None) or "",
            ])


def _warm_numba_kernels():
    """Compile (or load) the numba kernels ONCE in the calling process by running each on tiny
    inputs. Populates the on-disk cache so freshly-spawned workers load the compiled artifact
    instead of all recompiling at once (which, after a source edit, spikes memory — each worker
    also imports scipy via numba's registry load — and can OOM the pool at startup). No-op if numba
    isn't available."""
    if not _HAVE_NUMBA:
        return
    try:
        import numpy as _np
        rng = _np.random.default_rng(0)
        n = 4
        # SHARED _strikes_kernel (combat_kernel) — full current signature.
        rolls = rng.integers(1, 7, size=(n, 20), dtype=_np.int8)
        crolls = rng.integers(1, 7, size=(n, 20), dtype=_np.int8)
        fl = _np.full(n, 3, _np.int64); th = _np.full(n, 4, _np.int64)
        af = _np.zeros(n, _np.bool_); ap = _np.zeros(n, _np.bool_)
        _shared_strikes_kernel(rolls, crolls, fl, th, af, ap, True, False, 4, False)
        _shared_strikes_kernel_dual(rolls, crolls, fl, th, af, ap,
                                    _np.ones(n, _np.bool_), _np.zeros(n, _np.bool_), 4, _np.zeros(n, _np.bool_))
        # SHARED _saves_kernel (combat_kernel) — full current signature.
        srolls = rng.integers(1, 7, size=(n, 5), dtype=_np.int8)
        prolls = rng.integers(1, 7, size=(n, 5), dtype=_np.int8)
        rrolls = rng.integers(1, 7, size=(n, 5), dtype=_np.int8)
        ns = _np.full(n, 3, _np.int64); dl = _np.zeros(n, _np.int64)
        sc = _np.full(n, 4, _np.int64); dsc = _np.full(n, 6, _np.int64)
        aps = _np.zeros(n, _np.bool_); pois = _np.zeros(n, _np.bool_)
        pm = _np.zeros(n, _np.bool_); pthr = _np.full(n, 5, _np.int64)
        rt = _np.zeros(n, _np.int64); ripm = _np.zeros(n, _np.bool_); rip5 = _np.zeros(n, _np.bool_)
        _shared_saves_kernel(srolls, prolls, rrolls, ns, dl, sc, dsc, aps,
                             pois, pm, pthr, rt, ripm, rip5, bool(PARRY_BEFORE_SAVE), False)
        # _shake_kernel (batch-local, unchanged)
        fs = _np.full(n, 3, _np.int64); sv = _np.full(n, 3, _np.int64)
        mask = _np.ones(n, _np.bool_); krolls = rng.integers(1, 7, size=(n, 3), dtype=_np.int8)
        _shake_kernel(fs, sv, mask, krolls)
    except Exception as e:
        # Warming is an optimization; if anything about the signatures drifts, don't hard-fail —
        # workers will just compile on demand (the original behavior).
        print(f"  (numba warmup skipped: {e})", flush=True)


def _batch_block_worker(args):
    """Top-level worker (picklable for ProcessPoolExecutor on spawn/Windows). Resolves one block
    of pairs and returns the result dict. Seed is fixed by the block's position so results are
    identical regardless of how blocks are distributed across workers."""
    block_pairs, n_runs, seed, mode = args
    if getattr(_rd_tac, "SIMPLE_GEAR", False):   # simple equipment kits: rebuild their items in this worker process
        for _pr in block_pairs:
            for _ld in _pr[:2]:
                _rd_tac.simple_gear_register(_ld.weapon, _ld.armor, _ld.shield, _ld.ranged)
    import os as _os
    _dbg = _os.environ.get("RENOWN_MEM_DEBUG")
    _t0 = _proc = None
    if _dbg:
        try:
            import psutil as _ps, time as _t
            _proc = _ps.Process(); _t0 = _t.perf_counter()
        except Exception:
            _proc = None
    # SINGLE real call — debug only wraps it (never duplicates args, so kwargs can't drift).
    res = run_batch_random(block_pairs, n_runs=n_runs, seed=seed, mode=mode,
                           return_first_tactics=True)
    if _dbg and _proc is not None:
        import time as _t
        _gb = 1024**3
        _slots = len(block_pairs) * n_runs
        _rss = _proc.memory_info().rss
        print(f"[MEM] block: {len(block_pairs)} pairs x {n_runs} = {_slots:,} slots "
              f"| RSS={_rss/_gb:.2f}GB | bytes/slot~={_rss/max(1,_slots):,.0f} "
              f"| {_t.perf_counter()-_t0:.1f}s", flush=True)
    return res


def auto_slot_budget(n_workers, bytes_per_slot=1400, safety=0.35, floor=40_000, cap=400_000):
    """Conservative per-block slot budget. Peak ~= slot_budget * bytes_per_slot * n_workers.
        budget = free_bytes * safety / (bytes_per_slot * n_workers)
    bytes_per_slot=2000 is DELIBERATELY pessimistic: earlier 220/700 estimates under-predicted and the
    pool kept OOMing on tiny allocations at 'safe' sizes, so the real transient footprint (numba temps,
    broadcasts, IPC pickling, heap fragmentation) is far higher than a naive array count. 2000 + 120k cap
    keeps blocks small enough that a 5x modelling error still fits. Finishing > a little speed.
    Uses min(available, total*0.4): 'available' can read high on Windows while big contiguous allocs
    still fail. psutil-missing -> blind 2 GB. Override with slot_budget=N / SLOT_BUDGET anytime."""
    have_psutil = False
    try:
        import psutil
        vm = psutil.virtual_memory()
        free = min(vm.available, int(vm.total * 0.40))
        have_psutil = True
    except Exception:
        free = 2 * 1024**3
    raw = int(free * safety / (bytes_per_slot * max(1, n_workers)))
    budget = max(floor, min(cap, raw))
    import os as _os
    if _os.environ.get("RENOWN_MEM_DEBUG"):
        gb = 1024**3
        clamp = "raw" if budget == raw else ("CAP" if budget == cap else "FLOOR")
        print(f"[MEM] auto_slot_budget: psutil={have_psutil} "
              f"free_used={free/gb:.1f}GB workers={n_workers} bytes/slot={bytes_per_slot} "
              f"safety={safety} -> raw={raw:,} clamped={budget:,} ({clamp})", flush=True)
    return budget, have_psutil


def run_mode_batched(pool, mode="random", n_runs=100, output_dir=".", suffix="",
                     base_seed=2026, block_size=None, verbose=True, n_workers=None,
                     slot_budget=None):
    """Run ONE mode (random or playstyle) over the full pool with the batched engine, writing
    the notebook's expected per-mode files:
        matchups{suffix}.csv, summary{suffix}.csv, tactic_matrix{suffix}.csv
    Also builds the empirical first-skirmish tactic matrix from the batched runs.

    n_workers: parallel processes for block resolution. None → max(1, cpu_count()-2). 1 → serial.
    Block seeds are keyed by block position, so the output is bit-identical for any n_workers.

    MEMORY: each block allocates N = block_size * n_runs rows; ~2*n_workers blocks are in flight.
    block_size is DERIVED from slot_budget so peak memory is bounded regardless of n_runs.
    slot_budget=None (default) AUTO-SIZES from free RAM (needs psutil; falls back SMALL/safe without
    it). Pass an int to fix it, or block_size to override. Bigger budget = faster, more memory."""
    import os, csv as _csv, numpy as _np, time as _time, gc as _gc
    from renown_combat import TACTICS as _TACTICS
    import tournament_vec as _tv
    from tournament_vec import _matchup_header
    if n_workers is None:
        n_workers = max(1, (os.cpu_count() or 2) - 2)
    # Auto-size the slot budget from free RAM unless caller fixed slot_budget or block_size.
    _auto_psutil = None
    if slot_budget is None and block_size is None:
        slot_budget, _auto_psutil = auto_slot_budget(n_workers)
    # Derive block_size so N = block_size * n_runs ≈ slot_budget (bounded peak memory per block).
    if block_size is None:
        block_size = max(200, slot_budget // max(1, n_runs))
    out = output_dir
    os.makedirs(out, exist_ok=True)
    pool = [ld._replace(playstyle=__import__("playstyles").assign_default_playstyle(ld))
            if (mode == "playstyle" and (ld.playstyle in (None, "Random"))) else ld for ld in pool]
    if mode == "optimal":
        pool = [ld._replace(playstyle="Optimal") for ld in pool]
    n_load = len(pool)
    pair_idx = [(i, j) for i in range(n_load) for j in range(n_load)
                if i != j and not _tv._unique_conflict(pool[i], pool[j])]
    total = len(pair_idx)
    if verbose:
        _peak_gb = (block_size * n_runs * 2000 * n_workers) / 1024**3
        print(f"[batch mode={mode}] {n_load} loadouts → {total:,} pairs × {n_runs} runs "
              f"| n_workers={n_workers}", flush=True)
        print(f"  slot_budget={slot_budget if slot_budget else 'fixed'} → block_size={block_size:,} pairs "
              f"({block_size*n_runs:,} slots/block); est. peak ≈ {_peak_gb:.1f} GB "
              f"({n_workers} blocks in flight)", flush=True)
        if _auto_psutil is False:
            print("  ⚠ psutil not found in THIS Python — used a blind 2 GB estimate. "
                  "(You may have psutil in a different interpreter.)", flush=True)

    summary = {ld.name: dict(loadout=ld, wins=0, losses=0, mut_wipe=0, indecisive=0,
                             rem_self=0.0, rem_opp=0.0, n_battles=0) for ld in pool}
    nT = len(_TACTICS)
    tac_cnt = _np.zeros((nT, nT), dtype=_np.int64)
    tac_aw = _np.zeros((nT, nT), dtype=_np.int64)
    tac_bw = _np.zeros((nT, nT), dtype=_np.int64)

    mpath_csv = os.path.join(out, f"matchups{suffix}.csv")
    mpath_pq = os.path.join(out, f"matchups{suffix}.parquet")
    # Prefer Parquet (~20x smaller, ~9x faster to load; analysis.load_tournament auto-detects
    # the .parquet sibling). Stream one row group per block so memory stays bounded.
    try:
        import pyarrow as _pa, pyarrow.parquet as _pq
        use_pq = True
    except Exception:
        use_pq = False
    pqw = {"w": None}
    w = None; f = None
    if not use_pq:
        f = open(mpath_csv, "w", newline=""); w = _csv.writer(f); w.writerow(_matchup_header())
    start = _time.time(); done = 0

    block_starts = list(range(0, total, block_size))

    def _consume(bstart, res):
        # write rows + accumulate summary & tactic matrix for one finished block
        nonlocal done
        block = pair_idx[bstart:bstart + block_size]
        pairs = [(pool[i], pool[j]) for (i, j) in block]
        if use_pq:
            tbl = _block_to_table(pairs, res, mode, n_runs)
            if pqw["w"] is None:
                pqw["w"] = _pq.ParquetWriter(mpath_pq, tbl.schema, compression="snappy")
            pqw["w"].write_table(tbl)
        else:
            _write_block_rows(w, pairs, res, mode, n_runs)
        for k, (la, lb) in enumerate(pairs):
            s = summary[la.name]
            s["wins"] += int(res["a_wins"][k]); s["losses"] += int(res["b_wins"][k])
            s["mut_wipe"] += int(res["mut_wipe"][k]); s["indecisive"] += int(res["indecisive"][k])
            s["rem_self"] += float(res["avg_a_rem"][k]); s["rem_opp"] += float(res["avg_b_rem"][k])
            s["n_battles"] += n_runs
        _np.add.at(tac_cnt, (res["a_tac0"], res["b_tac0"]), 1)
        _np.add.at(tac_aw, (res["a_tac0"], res["b_tac0"]), res["a_w_run"])
        _np.add.at(tac_bw, (res["a_tac0"], res["b_tac0"]), res["b_w_run"])
        done += len(block)
        if verbose:
            el = _time.time() - start; eta = el / done * (total - done) if done else 0
            print(f"  [{done:,}/{total:,}] {el:.0f}s eta {eta:.0f}s", flush=True)

    if n_workers <= 1:
        for bstart in block_starts:
            block = pair_idx[bstart:bstart + block_size]
            pairs = [(pool[i], pool[j]) for (i, j) in block]
            res = run_batch_random(pairs, n_runs=n_runs, seed=base_seed + bstart, mode=mode,
                                   return_first_tactics=True)
            _consume(bstart, res)
    else:
        from concurrent.futures import ProcessPoolExecutor, FIRST_COMPLETED, wait
        # Warm the numba kernels ONCE in the parent before spawning workers. After an edit the
        # cached compiled artifacts are stale, so otherwise all N workers cold-compile the kernels
        # AND trigger numba's registry load (which imports scipy) simultaneously at startup — a
        # memory spike big enough to OOM the whole pool on launch. Running each kernel once here
        # compiles + writes the disk cache so workers just load it.
        _warm_numba_kernels()
        # Bounded submission window: keep at most n_workers blocks in flight. (Was 2*n_workers,
        # which doubled peak memory — 28 live result dicts + 28 pending pair-lists on a 14-core box.)
        max_inflight = max(2, n_workers)
        ex = ProcessPoolExecutor(max_workers=n_workers)
        try:
            it = iter(block_starts)
            fut_to_bstart = {}
            # prime the window
            for _ in range(max_inflight):
                try:
                    bstart = next(it)
                except StopIteration:
                    break
                block = pair_idx[bstart:bstart + block_size]
                pairs = [(pool[i], pool[j]) for (i, j) in block]
                fut = ex.submit(_batch_block_worker, (pairs, n_runs, base_seed + bstart, mode))
                fut_to_bstart[fut] = bstart
            while fut_to_bstart:
                done_set, _ = wait(list(fut_to_bstart), return_when=FIRST_COMPLETED)
                for fut in done_set:
                    bstart = fut_to_bstart.pop(fut)
                    res = fut.result()
                    _consume(bstart, res)
                    # Free the block's result arrays IMMEDIATELY. ProcessPoolExecutor pins a
                    # future's result inside the Future object until the future is dropped; on a
                    # multi-million-pair run that retention (plus heap fragmentation from hundreds
                    # of multi-MB result dicts) slowly exhausts RAM and a later tiny allocation
                    # fails. Dropping res + the future here keeps the parent's footprint flat.
                    del res
                    del fut
                    # backfill the window with the next block
                    try:
                        nb = next(it)
                    except StopIteration:
                        continue
                    block = pair_idx[nb:nb + block_size]
                    pairs = [(pool[i], pool[j]) for (i, j) in block]
                    f2 = ex.submit(_batch_block_worker, (pairs, n_runs, base_seed + nb, mode))
                    fut_to_bstart[f2] = nb
                del done_set
                _gc.collect()
        finally:
            # Force the worker processes down NOW so Windows reclaims their committed (virtual)
            # memory immediately — on success OR on error. The plain `with` block calls
            # shutdown(wait=True) but doesn't kill_workers; on Windows, numba/LLVM's per-worker
            # commit reservation can linger until the pool is fully torn down. Killing workers and
            # collecting here releases that commit at end-of-run instead of holding it until the
            # interpreter exits (which, across repeated runs, was ratcheting committed memory up).
            try:
                ex.shutdown(wait=True, cancel_futures=True)
            except TypeError:
                ex.shutdown(wait=True)   # Python 3.8 has no cancel_futures
            del ex
            _gc.collect()
    if use_pq:
        if pqw["w"] is not None: pqw["w"].close()
        mpath = mpath_pq
    else:
        f.close(); mpath = mpath_csv
    _write_batch_summary(summary, os.path.join(out, f"summary{suffix}.csv"), n_runs)

    # Tactic matrix CSV (matches tournament_vec's schema/columns).
    tmpath = os.path.join(out, f"tactic_matrix{suffix}.csv")
    with open(tmpath, "w", newline="") as tf:
        tw = _csv.writer(tf)
        tw.writerow(["a_tactic", "b_tactic", "n_battles", "a_wins", "b_wins",
                     "a_win_rate", "b_win_rate", "stalemate_rate"])
        for i, a_t in enumerate(_TACTICS):
            for j, b_t in enumerate(_TACTICS):
                n = int(tac_cnt[i, j]); aw = int(tac_aw[i, j]); bw = int(tac_bw[i, j])
                stale = max(0, n - aw - bw)
                tw.writerow([a_t, b_t, n, aw, bw,
                             f"{(aw/n if n else 0):.4f}", f"{(bw/n if n else 0):.4f}",
                             f"{(stale/n if n else 0):.4f}"])
    if verbose:
        print(f"  wrote {mpath}, summary{suffix}.csv, tactic_matrix{suffix}.csv", flush=True)