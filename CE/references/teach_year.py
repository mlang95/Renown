"""teach_year.py - the worked first Year of the Teaching Guide, computed from renown_data.

One player (Anna, in the Age of Plenty) plays turns 1-4. Every cost, Build Timer and Season total is worked out from the data, and the checks below stop the
build if a Holding in the example no longer stacks, needs a Standing Anna doesn't have, or she can't pay. Simulator/teach_test.js replays the same Year
in the video game's own rules (`python teach_year.py --json out.json` writes it).
"""
import json, re, sys
import renown_data as rd

FULL = not getattr(rd, "NEW_ECON", False)                             # the RPG: a Hamlet, whose Holdings pay again in Fall
F1, F2 = rd.ERAS["Founding"], rd.ERAS["Ascension"]
g = lambda x: f"{x:,}"
D = rd.display_text
START = [("Furnace", "Town"), ("Arable Land", "Hamlet" if FULL else "Town")]


def tier(n):
    m = re.search(r"Rising|Established|Sovereign", str(rd.NODES[n].get("unlock") or "")); return m.group(0) if m else None


def on(n):
    e = rd.NODES[n].get("efficient"); return e if isinstance(e, list) else [e] if e else []


def cost(n): return rd.HOLDING_BUILD_COST[tier(n)]
def timer(n): return cost(n) // rd.HOLDING_COST_STEP


def effects(n):
    """What this Holding adds to the gold sums; anything about gold this module can't read stops the build."""
    out = {"plain": 0, "Upkeep": 0, "Supply": 0, "Spring": 0, "Summer": 0, "Fall": 0, "Winter": 0}
    for t in str(rd.NODES[n]["innate"]).split(";"):
        t = t.strip()
        m = re.fullmatch(r"Gold \+(\d+)", t); s = re.fullmatch(r"In (\w+): Gold \+(\d+)", t); u = re.fullmatch(r"(Upkeep|Supply) -(\d+)", t)
        if m: out["plain"] += int(m.group(1))
        elif s: out[s.group(1)] += int(s.group(2))
        elif u: out[u.group(1)] += int(u.group(2))
        else: assert not re.search(r"Gold|Tax|Upkeep|Supply", t), f"{n}: {t}"
    return out


class Year:
    def __init__(s):
        s.gold = rd.STARTING_TREASURY; s.done = dict(START); s.build = {}; s.ind = rd.STANDING_THRESHOLDS["Rising"]; s.army = 0; s.village = None; s.log = []; s.turn = 0; s.prices = []

    def rank(s): return [t for t, v in rd.STANDING_THRESHOLDS.items() if v <= s.ind][-1]

    def begin(s, season):
        s.turn += 1; s.season = season; s.t = {"turn": s.turn, "season": season, "start": s.gold}; fin = []
        for n in list(s.build):
            s.build[n][0] -= 1
            if s.build[n][0] <= 0: s.done[n] = s.build.pop(n)[1]; fin.append(n)
        return fin

    def start(s, n, endorsed=False):
        """Build n; returns its cost and Build Timer."""
        root = rd.NODES[n].get("root") or "Hamlet" in on(n); need = tier(n); par = [x for x in on(n) if x in s.done]
        assert root or par, f"{n} has nothing to go on"
        assert need is None or rd.STANDING_THRESHOLDS[need] <= s.ind, f"{n} needs {need}"
        sid = s.done[par[0]] if par else ("Hamlet" if FULL else "Town")
        c, t = cost(n), max(0, timer(n) - (1 if endorsed else 0)); assert c <= s.gold; s.gold -= c; s.prices.append([n, c, timer(n)])
        if t: s.build[n] = [t, sid]
        else: s.done[n] = sid
        return c, t

    def cut(s, k): return sum(effects(n)[k] for n in s.done)

    def income(s):
        e = {n: effects(n) for n in s.done}; L = []
        for n, x in e.items():
            v = x[s.season] + (x["plain"] if s.season == rd.SEASONAL_ECONOMY["holding_season"] else 0) + (x["plain"] if FULL and s.season == "Fall" and s.done[n] == "Hamlet" else 0)
            if v: L.append((n, v))
        return L

    def end(s, dom="Industry"):
        s.ind += 1; s.t["end"] = s.gold; s.t["industry"] = s.ind; s.log.append(s.t)

    def state(s, net): s.t.update(active=[[n, k] for n, k in s.done.items()], armies=s.army, village=bool(s.village), net=net)


def play():
    """The Year, and each turn's example as lines: "**Step.** what Anna does"."""
    y = Year(); out = []; L = []
    j = lambda x: ", ".join(x[:-1]) + " and " + x[-1] if len(x) > 1 else x[0]
    say = lambda step, text: L.append(f"**{step}.** {text}")

    def rest(note=""):
        y.end(); say("Rest Phase", f"Anna raises Industry to {y.ind}.{note} **She has {g(y.gold)} gold.**"); out.append("\\n".join(L)); L.clear()

    def pays():
        I = y.income(); n = sum(v for _, v in I); y.state(n); y.gold += n
        return j([f"{g(v)} from the {D(k)}" for k, v in I])

    act = F1.get("empire_action", "").split(" or ")[0]                          # "Build or Repair" -> what she does with it
    # ── turn 1 ──
    y.begin(rd.SEASONAL_ECONOMY["start_season"]); y.state(0); c, t = y.start("Animal Husbandry", True); assert t == 0
    say("Start of the phase", f"Anna's starting Holdings are {'a ' + D('Furnace') + ' in her Town and ' + D('Arable Land') + ' in her Hamlet' if FULL else 'a ' + D('Furnace') + ' and ' + D('Arable Land')}. Her Rising Standing in Industry performs an "
        f"Endorsed Build: a {D('Animal Husbandry')}, {g(c)} gold. Being Endorsed lowers its Build Timer from {timer('Animal Husbandry')} to {t}, so it's finished at once.")
    c, t = y.start("Blacksmith"); what = f"a {D('Blacksmith')} on the {D('Furnace')}: {g(c)} gold, Build Timer {t}."
    say(f"{act} action", what[0].upper() + what[1:])
    rest()
    # ── turn 2 ──
    y.begin("Summer"); say("Timers", f"The {D('Blacksmith')}'s Build Timer drops to {y.build['Blacksmith'][0]}.")
    c, t = y.start("Bakery"); say(f"{act} action", f"A {D('Bakery')} on the {D('Arable Land')}" + (f". It needs Rising Industry, so it costs {g(c)} and has a Build Timer of {t}." if tier("Bakery") else f": {g(c)} gold."))
    say("Season", f"Summer pays {pays()}."); c, t = y.start("Butchery"); assert t == 1 and rd.WORKS_PHASE_ACTIONS == 1; say("Works Phase", f"A {D('Butchery')} on the {D('Animal Husbandry')}: {g(c)} gold.")
    rest()
    # ── turn 3 ──
    fin = y.begin("Fall"); assert len(fin) > 1; say("Timers", f"The {j([D(x) for x in fin])} are finished.")
    if FULL: c, t = y.start("Arboretum"); assert t == 1; say(f"{act} action", f"An {D('Arboretum')} on the last empty Ward of her Hamlet: {g(c)} gold.")
    else: c, t = y.start("Mill"); assert tier("Mill") == "Rising"; say(f"{act} action", f"A {D('Mill')} on the {D('Bakery')}. It needs Rising Industry, so it costs {g(c)} and has a Build Timer of {t}.")
    say("Season", f"Fall pays {pays()}.{' Holdings in a Hamlet pay again in Fall.' if FULL else ''}")
    lim = rd.ARMY_MAX_RETINUES if getattr(rd, "MUSTER_FULL", False) else rd.SETTLEMENTS["Town"]["muster_limit"]
    pay = max(0, F1["army_cost"] - y.cut("Supply")); assert pay <= y.gold; y.gold -= pay; y.army = 1; y.t["raise"] = pay
    say("Muster Phase", f"She Raises her first Force. The Era's Force cost is {g(F1['army_cost'])}" + (f", and the {D('Butchery')}'s Supply −{g(y.cut('Supply'))} makes it {g(pay)}" if pay != F1["army_cost"] else "") + (f". Its Muster Timer is {rd.TIMERS['Muster Timer']['default']}: next turn it has {lim} Levies." if getattr(rd, "MUSTER_FULL", False) else f". Her Muster Limit is {lim}, so {lim} Levies take a Muster Timer of 1."))
    y.ind += 1; assert y.rank() == "Established"; y.ind -= 1; rest(" She is Established.")
    # ── turn 4 ──
    y.begin("Winter"); v = rd.SETTLEMENTS["Village"]; vt = v["build_time"] - 1; y.gold -= v["settle_cost"]; y.village = vt
    assert vt > 0 and "Perform Endorsed Settle" in rd.DOMAIN_BOARD["Industry"]["Established"] and "Max Settlements +1" in rd.DOMAIN_BOARD["Industry"]["Established"]
    say("Timers", f"Her {lim} Levies arrive.")
    say("Start of the phase", f"Being Established raises her Max Settlements by 1 and performs an Endorsed Settle: a Village, {g(v['settle_cost'])} gold, with a Build Timer of {v['build_time']} − 1 = {vt}.")
    if FULL: assert "Bakery" in y.done; c, t = y.start("Mill"); say(f"{act} action", f"A {D('Mill')} on the {D('Bakery')}: {g(c)} gold, Build Timer {t}.")
    else: c, t = y.start("Arboretum"); say(f"{act} action", f"An {D('Arboretum')} on an empty Ward: {g(c)} gold.")
    T = rd.SETTLEMENTS["Town"]; up = max(0, T["upkeep"] - y.cut("Upkeep")); su = max(0, F1["army_cost"] - y.cut("Supply")); net = T["tax_income"] - up - su
    assert not y.income(); y.state(net); y.gold += net
    say("Season", f"Winter pays {g(T['tax_income'])} in tax. Her Town's Upkeep is {g(T['upkeep'])}" + (f", less {g(y.cut('Upkeep'))} for the {D('Animal Husbandry')}" if y.cut("Upkeep") else "") + f". Her Force's Supply is {g(F1['army_cost'])}"
        + (f", less {g(y.cut('Supply'))} for the {D('Butchery')}" if y.cut("Supply") else "") + f". That leaves {g(T['tax_income'])} − {g(up)} − {g(su)} = {g(net)}.")
    rest()
    assert [x["season"] for x in y.log] == ["Spring", "Summer", "Fall", "Winter"]
    return y, out


YEAR, TEXT = play()
if __name__ == "__main__":
    if "--json" in sys.argv: json.dump({"full": FULL, "start": rd.STARTING_TREASURY, "turns": YEAR.log, "prices": YEAR.prices, "village": [rd.SETTLEMENTS["Village"]["settle_cost"], rd.SETTLEMENTS["Village"]["build_time"]]}, open(sys.argv[sys.argv.index("--json") + 1], "w", encoding="utf-8"), indent=1)
    else: [print(f"T{i + 1}\n" + t.replace("\\n", "\n") + "\n") for i, t in enumerate(TEXT)]
