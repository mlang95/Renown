#!/usr/bin/env python3
"""player_aid.py - the player aid: one Letter sheet, printed double-sided, one for each player.

  front  your turn, step by step (rd.TURN_CUES), and what each Season does
  back   voting on an Edict, what each result does, every action (rd.ACTION_REMINDERS) and how to score Renown

Step names are checked against the rulebook and every number against the rule it shortens; nothing else is typed here.
Usage:  python player_aid.py [out.pdf]
"""
import os, re, sys
import renown_data as rd
import docx_tables as dt
from aid_kit import *
from aid_kit import h as H1

DOMS = list(rd.COURT_SESSIONS)
DCOL = {"Prowess": "#9E2B25", "Cunning": "#3b3b46", "Piety": "#7d5e0c", "Industry": "#2f5f94", "Diplomacy": "#4f7a3a"}
Z = {"Condemned": "#ecc9bf", "Failed": "#ebe6db", "Passed": "#f6ebc4", "Endorsed": "#cfe3c9"}      # the Court mat's result colours as tints


def check():
    for a in ("Empire Phase", "Envoy Phase", "Rest Phase"): check_cues(rd.TURN_CUES[a], a)
    live = {k for k, v in rd.EDICTS.items() if not v.get("deprecated")}
    if set(rd.RENOWN_REMINDERS) != live: raise SystemExit(f"player_aid: RENOWN_REMINDERS and EDICTS differ: {set(rd.RENOWN_REMINDERS) ^ live}")
    num = lambda t: set(re.findall(r"\d+", str(t).replace(",", "")))
    bad = [k for k, t in rd.RENOWN_REMINDERS.items() if num(t) - num(rd.EDICTS[k]["requirement"])]
    bad += [n for n, t in rd.ACTION_REMINDERS.items() if num(t) - num(rd.ACTIONS[n]["effect"])]
    if bad: raise SystemExit(f"player_aid: a number in these reminders isn't in the rule: {bad}")


def cost(a):
    t = re.sub(r"\s*\(see [^)]*\)", "", str(a.get("cost") or "")); return "" if t in ("", "None", "0 gold") else t if t.startswith("Doubt") else t[0].lower() + t[1:]


def actions(d):
    """A Domain's actions, those that need no Standing first."""
    L = [(n, a) for n, a in rd.ACTIONS.items() if a.get("domain") == d and n in rd.ACTION_REMINDERS]
    tier = lambda a: next((i for i, t in enumerate(("Rising", "Established", "Sovereign"), 1) if t in str(a.get("requires") or "")), 0)
    L.sort(key=lambda x: tier(x[1])); cs = {cost(a) for _, a in L}; same = cs.pop() if len(cs) == 1 else None
    rows, last = [], 0
    for n, a in L:
        need = ("Rising", "Established", "Sovereign")[tier(a) - 1] if tier(a) else ""
        rows.append(f"**{n}**" + (f" *({need})*" if need else "") + f": {rd.ACTION_REMINDERS[n]}" + (f". Cost: {cost(a)}" if same is None and cost(a) else ""))
    return (f"each costs {same}" if same else "no cost" if same == "" else ""), rows


def front(c):
    T = rd.TURN_CUES
    top = head(c, "Your turn", "One turn is one Season; four turns make a Year")
    ph = lambda i, n, note="": H1(f"{i}  {n}", note)
    L = [ph(1, "Empire Phase", "clockwise from the Host"), steps(list(T["Empire Phase"].items())),
         ph(2, "Season Phase", "see The Year"), p("Diplomacy, Works or Muster Phase, by the Season. No votes: every action Passes.")]
    R = [ph(3, "Envoy Phase", "" if rd.ERAS["Founding"].get("personal_envoys") else "from Ascension"), steps(list(T["Envoy Phase"].items())),
         ph(4, "Rest Phase"), steps(list(T["Rest Phase"].items()))]
    hd, rows = rows_of("seasons"); hs, st = rows_of("settlements"); hc, cost_ = rows_of("holding_costs"); he, er = rows_of("eras")
    bold = lambda R: [[f"**{r[0]}**"] + r[1:] for r in R]
    if all(r[-1] in ("\u2014", "") or r[0] == "Metropolis" for r in st): hs, st = hs[:-1], [r[:-1] for r in st]      # the one note is the capital's rule
    if not getattr(rd, "GARRISON_GROWS", False) and "Garrison" in hs: i = hs.index("Garrison"); hs, st = hs[:i] + hs[i + 1:], [r[:i] + r[i + 1:] for r in st]     # only with that Infrastructure
    size = bands(c, [[(1, L), (1, R)], [(1, [H1("The Year"), table(hd, bold(rows))])],
                     [(2.2, [H1("Settlements", "tax and Upkeep are yearly, in Winter"), table(hs, bold(st), center=range(1, 9))]), (1, [H1("Building a Holding"), table(hc, bold(cost_), center=(1, 2))])],
                     [(1, [H1("Eras"), table(he, bold(er))])]], top)
    print(f"  front {size:.1f} pt")
    foot(c, "player aid, front")


def back(c):
    top = head(c, "The Court and your actions", "Edicts are voted on; the results decide what happens")
    st = getattr(rd, "STANDING_RANK", {})
    vote = [H1("Voting on an Edict"),
            bullets([f"**Authority** starts at {st['Untested']}, +1 for each Standing its player has in the Domain",
                     "**Support X** spend X Influence to raise it, **Oppose X** to lower it, or **Abstain**",
                     f"**Max Influence** on one Edict, by your Standing in its Domain: {', '.join(f'{k} {v}' for k, v in st.items())}",
                     "You can't vote on your own Edict"]), fig("edict_scale")]
    ren = [H1("Renown", "1 each time you score one"), bullets([f"**{rd.renown_name(k)}:** {t}" for k, t in rd.RENOWN_REMINDERS.items()])]
    o = rd.ENVOY_OUTCOMES; t = rd.ENVOY_OUTCOME_THRESHOLDS
    res = [["Failed" and f"**{d}**", rd.CONDEMNED_REMINDERS[d], o[d]["failed"].rstrip("."), o[d]["passed"].rstrip("."), rd.ENDORSED_REMINDERS[d]] for d in DOMS]
    hd = ["Domain", f"Condemned ({t['Condemned']} or less)", f"Failed ({t['Condemned'] + 1} to {t['Failed']})", f"Passed ({t['Passed']} to {t['Endorsed'] - 1})", f"Endorsed ({t['Endorsed']} or more)"]
    fills = {(r, i): Z[z] for r in range(len(DOMS)) for i, z in enumerate(("Condemned", "Failed", "Passed", "Endorsed"), 1)}
    results = [H1("Results", "Net Authority: its Authority, plus Supports, minus Opposes"), table(hd, res, cols=(.75, 2.5, 1.05, 2.05, 1.5), fills=fills)]
    def dom(d):
        n, rows = actions(d); return [H1(d, n, HexColor(DCOL[d]), 1.3), bullets(rows)]
    dip = [n for n, a in rd.ACTIONS.items() if a.get("domain") == "Diplomacy"]
    dipl = [H1("Diplomacy", "in Spring's Diplomacy Phase; no Envoy", HexColor(DCOL["Diplomacy"]), 1.3), p(", ".join(f"**{n}**" for n in dip))]
    size = bands(c, [[(1, vote), (1.08, ren)], [(1, results)], [(1, dom("Prowess") + dom("Piety")), (1, dom("Cunning") + dom("Industry") + dipl)]], top)
    print(f"  back {size:.1f} pt")
    foot(c, "player aid, back")


def main(out):
    check(); c = book(out, "player aid"); front(c); c.showPage(); back(c); c.showPage(); c.save(); print("wrote", out)


if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else os.path.join("cards", "player_aid.pdf"))
