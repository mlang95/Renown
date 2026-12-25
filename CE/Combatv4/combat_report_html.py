"""The page combat_report.py writes: lab_out/combat/report.html (one file, no network). real(): the Battles of a simulated batch, each
fought again in the lab with the same gear, Retinue, Holdings and numbers, so the lab can be checked against the board."""
import os, json, collections as C
import numpy as np
import combat_report as R
from combat_report import rd, L, D, OUT, CE, STAGES, TI

def load(k):
    f = os.path.join(OUT, k + ".json")
    return json.load(open(f, encoding="utf-8")) if os.path.exists(f) else None

FILTERS = [("melee", "Melee", lambda o: not o["raw"][2])]
SHOW = {"MaxInit3": "max Initiative 6", "Seize: first": "always Seizes the Initiative", "Fall Back: first": "Fall Back in the first Skirmish", "Outrider: every": "sees the enemy Tactic", "Cleave Guard": "Immune Cleave with a Shield"}
def words(tags):
    """Engine tokens as players read them."""
    f = lambda t: SHOW.get(t) or ("opponent gains " + ("Blunder in the first Skirmish" if t == "confers:Blunder first" else t[8:]) if t.startswith("confers:") else D(t.replace("Init +", "Initiative +")))
    return ", ".join(f(t) for t in tags)

def views(S, runs):
    out = {}
    for st in STAGES:
        v = S[st]; M = np.array(v["M"]); out[st] = {}
        for key, _, keep in FILTERS:
            ix = [i for i, o in enumerate(v["options"]) if keep(o)]; m = M[np.ix_(ix, ix)]; p = R.mix(m, runs * 6); vs = m @ p; nb = np.bincount(np.argmax(m, 0), minlength=len(ix)); rows = []
            for a, i in enumerate(ix):
                o, cost = v["options"][i], float(.5 - vs[a])
                verdict = "Main pick" if p[a] >= .1 else "Good answer" if nb[a] and cost < .1 else "Close second" if cost < .03 else "Counter only" if nb[a] else "Behind" if cost < .1 else "Never"
                rows.append({"i": i, "kit": o["kit"], "tier": o["tier"], "share": float(p[a]), "cost": cost, "best": int(nb[a]), "verdict": verdict, "off": o["off"], "ranged": bool(o["raw"][2])})
            out[st][key] = sorted(rows, key=lambda r: (r["cost"] - .2 * r["share"]))
    return out

def real(tag, lab):
    f = os.path.join(CE, "lab_out", "sim", os.path.basename(tag.rstrip("/\\")), "games.jsonl"); B, games = [], 0
    no = lambda x: None if x in (None, "", "None") else x
    for line in open(f, encoding="utf-8"):
        g = json.loads(line); rec = g.get("rec"); games += 1
        if not rec: continue
        seat = {(t["t"], t["pid"]): t for t in rec["turns"]}
        def side(b, X):
            s, k = b[X], b["kit" + X]; pid = int(s["pid"]) if s.get("pid") is not None else None; t = seat.get((b["t"], pid)) or seat.get((b["t"] - 1, pid))
            if not t or not k["ret"]: return None
            tags = {x for x in L.compute_pursuit_cost(set(t["held"]))[2]}
            for d in ("Industry", "Prowess", "Cunning", "Piety"): tags -= set(L.standing_tags({d: 10}))
            own = {x for h in t["held"] for x in L._SIM.get(h, {"tags": []})["tags"]} & {rd.PARRY}
            tags |= own | set(L.standing_tags({"Industry": t["ind"], "Prowess": t["pro"], "Cunning": t["cun"], "Piety": t["pie"]}))
            tags = {x for x in tags if not str(x).startswith(L._INFO_PREFIX) and x not in L._INFO_EXACT and x not in (rd.GUIGE_STRAP, rd.FLORENTINE)}
            if k.get("end") is not None: tags.add(f"StartEnd:{k['end']}")
            w, s_ = no(k["w"]) or "Farm Tools", no(k["s"])
            if s_ is None and rd.WEAPONS.get(w, {}).get("profile_2h"): w = rd.WEAPONS[w]["profile_2h"]
            a = R.army((w, s_, no(k["ar"]) or "Cloth", no(k["r"])), k["ret"], tags)
            return a._replace(size=int(b["start" + X])), str(b[X].get("aid", "")).startswith("g:"), t["era"], k
        for b in rec["battles"]:
            if "kitA" not in b or min(b["startA"], b["startB"]) <= 0: continue
            x, y = side(b, "A"), side(b, "B")
            if x and y: B.append((x, y, b))
    p, ex = lab.fight([(x[0], y[0]) for x, y, _ in B], 200, both=False); drew = np.array([b["win"] not in ("A", "B") for *_, b in B])
    if os.environ.get("COMBAT_DUMP"):
        json.dump([{"p": float(q), "pA": b.get("pA"), "win": b["win"], "end": b["end"], "A": [b["kitA"], sorted(map(str, x[0].extra_tags)), b["startA"], b["casA"]], "B": [b["kitB"], sorted(map(str, y[0].extra_tags)), b["startB"], b["casB"]], "tac": b["tactics"], "first": b["first"], "src": b["src"], "t": b["t"]} for (x, y, b), q in zip(B, p)], open(os.environ["COMBAT_DUMP"], "w"))
    won = np.array([1. if b["win"] == "A" else 0. if b["win"] == "B" else .5 for *_, b in B]); gar = np.array([y[1] for _, y, _ in B]); full = np.array([b["startA"] >= 20 and b["startB"] >= 20 for *_, b in B])
    ai = np.array([b["pA"] if b.get("pA") is not None else np.nan for *_, b in B], float)
    cal = []
    for lo in np.arange(0, 1, .1):
        m = (p >= lo) & (p < lo + .1 + (lo > .85))
        if m.sum(): cal.append({"lo": float(lo), "n": int(m.sum()), "lab": float(p[m].mean()), "won": float(won[m].mean())})
    def grp(m): q = np.maximum(p[m], 1 - p[m]); return {"n": int(m.sum()), "won": float(won[m].mean()) if m.any() else None, "lab": float(p[m].mean()) if m.any() else None, "drew": float(drew[m].mean()) if m.any() else None, "labdrew": float(ex["draw"][m].mean()) if m.any() else None, "close": float((q < .65).mean()) if m.any() else None, "sure": float((q > .95).mean()) if m.any() else None}
    kinds = [("A Garrison", gar), ("A Force under 20 strong", ~gar & ~full), ("A Force of 20 or more", ~gar & full)]
    use = C.defaultdict(lambda: [0, 0., 0.]); under = C.Counter()
    for (x, y, b), v, w in zip(B, p, won):
        for s, vv, ww in ((x, v, w), (y, 1 - v, 1 - w)):
            if s[1]: continue
            k = s[0]; nm = R.kit_name((k.weapon, k.shield, None, k.ranged)); e = use[nm]; e[0] += 1; e[1] += ww; e[2] += vv
            under[D(k.retinue)] += 1
    return {"tag": tag, "games": games, "battles": len(B), "per": len(B) / max(1, games), "kinds": [dict(name=n, **grp(m)) for n, m in kinds], "cal": cal, "hist": [int(x) for x in np.histogram(np.maximum(p, 1 - p), bins=[.5, .6, .7, .8, .9, .95, 1.001])[0]],
            "ai_err": float(np.nanmean(np.abs(ai - p))), "brier": [float(np.mean((p - won) ** 2)), float(np.nanmean((ai - won) ** 2))],
            "use": sorted([{"kit": k, "n": e[0], "won": e[1] / e[0], "lab": e[2] / e[0]} for k, e in use.items()], key=lambda r: -r["n"])[:14], "ret": under.most_common()}

CSS = """
:root{color-scheme:light;--bg:#f9f9f9;--card:#fff;--ink:#191919;--mute:#666;--line:#e7e7e7;--axis:#c2c2c2;--bar:#257de0;--bar2:#f47230;--mid:#efefef;--pos:#257de0;--neg:#dc3c3d}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0b0b0b;--card:#191919;--ink:#efefef;--mute:#9c9c9c;--line:#303030;--axis:#474747;--bar:#338ced;--bar2:#e76624;--mid:#383838;--pos:#338ced;--neg:#dc3c3d}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:1080px;margin:0 auto;padding:28px 18px 60px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:0 0 4px}p{margin:4px 0 12px}.m{color:var(--mute)}section{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px;margin:16px 0}
.x{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}th{color:var(--mute);font-weight:500;text-align:left;border-bottom:1px solid var(--axis);padding:6px 8px;vertical-align:bottom}td{border-bottom:1px solid var(--line);padding:5px 8px}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
th.w{white-space:normal;min-width:84px}.b{display:block;height:12px;border-radius:0 4px 4px 0;background:var(--bar);min-width:1px}.b.neg{background:var(--neg)}.row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}button{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--axis);border-radius:7px;padding:5px 12px;cursor:pointer}button[aria-pressed=true]{background:var(--ink);color:var(--card);border-color:var(--ink)}
.v{white-space:nowrap}.v b{font-weight:600}.hm{border-collapse:separate;border-spacing:2px;width:auto;font-size:12px}.hm td{border:0;padding:0;width:34px;height:26px;text-align:center;border-radius:3px;font-variant-numeric:tabular-nums}.hm th{border:0;padding:2px 6px;color:var(--ink);font-weight:400;white-space:nowrap}.hm th.c{height:150px;padding:0;width:34px}.hm th.c span{writing-mode:vertical-rl;transform:rotate(180deg);max-height:150px;overflow:hidden}
details{margin-top:12px}summary{cursor:pointer;color:var(--mute)}#tip{position:fixed;pointer-events:none;background:var(--ink);color:var(--card);padding:6px 9px;border-radius:6px;font-size:13px;max-width:320px;display:none;z-index:9}
.rng{position:relative;height:14px;min-width:220px}.rng i{position:absolute;top:1px;height:12px;background:var(--bar);border-radius:0 4px 4px 0}.rng i.neg{background:var(--neg);border-radius:4px 0 0 4px}.rng u{position:absolute;top:6px;height:2px;background:var(--mute)}.rng s{position:absolute;top:0;width:1px;height:14px;background:var(--axis)}
"""
JS = r"""
const $=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild},pc=(x,d=0)=>x==null?'–':(100*x).toFixed(d)+'%',pt=(x)=>(x>0?'+':'')+(100*x).toFixed(0),T={Crude:'Crude',Cast:'Cast',Wrought:'Wrought',Forged:'Forged',Crafted:'Tempered'},esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const tip=document.getElementById('tip');document.addEventListener('mousemove',e=>{const t=e.target.closest('[data-t]');if(!t){tip.style.display='none';return}tip.textContent=t.dataset.t;tip.style.display='block';tip.style.left=Math.min(e.clientX+14,innerWidth-330)+'px';tip.style.top=(e.clientY+16)+'px'});
const dark=matchMedia('(prefers-color-scheme:dark)').matches,mixc=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t)),MID=dark?[56,56,56]:[239,239,239],POS=dark?[51,140,237]:[37,125,224],NEG=[220,60,61];
const col=v=>{const t=Math.min(1,Math.abs(v-.5)/.45);return `background:rgb(${mixc(MID,v>=.5?POS:NEG,t)});color:${t>.55||dark?'#fff':'#191919'}`};
function heat(names,M,sub){return `<div class=x><table class=hm><tr><th></th>${names.map(n=>`<th class=c><span>${esc(n)}</span></th>`).join('')}</tr>${names.map((n,i)=>`<tr><th>${esc(n)}</th>${names.map((o,j)=>i===j?'<td></td>':`<td style="${col(M[i][j])}" data-t="${esc(n)} beats ${esc(o)} ${pc(M[i][j])} of the time">${Math.round(100*M[i][j])}</td>`).join('')}</tr>`).join('')}</table></div>`}
const main=document.querySelector('main'),sec=(h,p)=>{const s=$(`<section><h2>${h}</h2><p class=m>${p}</p></section>`);main.append(s);return s};
{const s=sec('1. Which melee weapon would you bring?','Both players have the same Retinue and the same tier unlocked, and choose without seeing the other. “Good play picks it” is how often a player who can\'t be out-guessed brings it. “Cost of picking it” is the win chance given up against that player. “Best answer to” counts the sets it beats better than anything else does. Tempered weapons are tested with the Cuirass and Kite Shield: Full Plate and the Heater Shield come only from Court Armoury.');
 let st='Cast',f=DATA.filters[0][0];const c=$('<div></div>'),r1=$('<div class=row></div>'),r2=$('<div class=row></div>');s.append(r1,r2,c);
 const draw=()=>{r1.replaceChildren(...DATA.order.map(k=>{const b=$(`<button aria-pressed=${k===st}>${T[k]}</button>`);b.onclick=()=>{st=k;draw()};return b}));if(DATA.filters.length>1)r2.replaceChildren(...DATA.filters.map(([k,n])=>{const b=$(`<button aria-pressed=${k===f}>${n}</button>`);b.onclick=()=>{f=k;draw()};return b}));
  const R=DATA.views[st][f],M=DATA.stages[st].M;c.innerHTML=`<div class=x><table><tr><th>Weapon set<th>Verdict<th class=n>Good play picks it<th>Cost of picking it<th class=n><th class=n>Best answer to<th>Unlocked at</tr>${R.map(o=>`<tr><td>${esc(o.kit)}<td class=v>${o.verdict==='Main pick'?'<b>Main pick</b>':o.verdict}<td class=n>${o.share<.005?'–':pc(o.share)}<td style="width:26%"><span class=b style="width:${Math.max(0,o.cost)*200}%"></span><td class=n>${Math.max(0,100*o.cost).toFixed(0)}<td class=n>${o.best||'–'}<td>${DATA.tiers[o.tier]}</tr>`).join('')}</table></div>
  <details><summary>Every set against every other</summary>${heat(R.map(o=>o.kit),R.map(a=>R.map(b=>M[a.i][b.i])))}</details>`};draw();
 const G=DATA.order.map(t=>DATA.stages[t].ranged);s.append($(`<div class=x style="margin-top:16px"><table><tr><th>Ranged or Cavalry Weapon, against each tier's best melee (Open Field / elsewhere)${DATA.order.map(t=>`<th class=n>${T[t]}`).join('')}</tr>${G[0].map((q,i)=>`<tr><td>${esc(q.kit)}${G.map(g=>`<td class=n>${pc(g[i].field)} / ${pc(g[i].off)}`).join('')}</tr>`).join('')}</table></div>`));}
{const s=sec('2. What does the next tier buy?','Melee gear only. The best a player can do with the new tier against the best the tier below can do, with the same Retinue. The other columns upgrade one part and leave the rest behind.');
 s.append($(`<div class=x><table><tr><th>Step<th>Everything<th class=n><th class=n>Weapons only<th class=n>Shields only<th class=n>Armour only</tr>${DATA.steps.map(r=>`<tr><td>${T[r.from]} to ${T[r.to]}<td style="width:34%"><span class=b style="width:${100*r.all}%"></span><td class=n>${pc(r.all)}<td class=n>${pc(r.weapon)}<td class=n>${pc(r.shield)}<td class=n>${pc(r.armor)}</tr>`).join('')}</table></div>`))}
{const s=sec('3. What is one upgrade worth?','Two identical armies, one with the upgrade: points of win chance gained over 50. The thin line runs from the worst to the best of eight armies it was tried on. “Answer” rows are tested against an army that has what they counter.');
 const X=v=>50+100*v;let k='';const r=$('<div class=row></div>'),c=$('<div class=x></div>');s.append(r,c);const kinds=[['','All'],['Holding','Holdings'],['Answer','Answers'],['Carry','Second weapon'],['Retinue','Retinues'],['Standing','Domain Standings'],['Ground','Terrain']];
 const draw=()=>{r.replaceChildren(...kinds.map(([a,n])=>{const b=$(`<button aria-pressed=${a===k}>${n}</button>`);b.onclick=()=>{k=a;draw()};return b}));
 c.innerHTML=`<table><tr><th>Upgrade<th>Gives<th style="width:36%">Win chance gained<th class=n></tr>${DATA.upgrades.filter(u=>!k||u.kind===k).map(u=>`<tr data-t="${esc(u.name)}: ${pt(u.lo)} to ${pt(u.hi)} points"><td>${esc(u.name)}<td class=m>${esc(u.tags)}<td><div class=rng><s style="left:50%"></s><i class="${u.gain<0?'neg':''}" style="left:${Math.min(50,X(u.gain))}%;width:${Math.abs(100*u.gain)}%"></i><u style="left:${X(u.lo)}%;width:${100*(u.hi-u.lo)}%"></u></div><td class=n>${pt(u.gain)}</tr>`).join('')}</table>`};draw();}
{const s=sec('4. Which Monument paths field the best army?','Each path is its five Holdings and nothing else: the Retinue, gear and keywords they give. Each army brings its best weapon set for the opponent. Paths that field the same army share a row.');
 const P=DATA.paths,ix=P.rows.map((_,i)=>i).sort((a,b)=>P.rows[b].avg-P.rows[a].avg),nm=r=>r.names.length>2?`${r.names.length} paths with ${r.tags.length?'Cunning Standing only':'no war gear'}`:r.names.join(', ');
 s.append($(`<div class=x><table><tr><th>Path<th>Army it fields<th style="width:24%">Win chance against the other paths<th class=n><th class=n>With a second Monument, average<th>Best partner</tr>${ix.map(i=>{const r=P.rows[i],q=P.partner[r.names[0]]||{};return `<tr data-t="${esc(r.names.join(', '))}: ${esc(r.tags.join(', ')||'no combat keywords')}"><td>${esc(nm(r))}<td class=m>${esc(r.retinue)}, ${esc(r.kit)}, ${esc(r.armor)}<td><span class=b style="width:${100*r.avg}%"></span><td class=n>${pc(r.avg)}<td class=n>${pc(q.avg)}<td>${q.best?esc(q.best[1])+' '+pc(q.best[0]):''}</tr>`}).join('')}</table></div>`));
 s.append($(`<details><summary>Every path against every other</summary>${heat(ix.map(i=>nm(P.rows[i])),ix.map(i=>ix.map(j=>P.V[i][j])))}</details>`));}
{const s=sec('5. How do Battles end?','Two equal armies bringing the melee sets good play brings, both with Parry. Fatigue Routs an army at a fixed Skirmish for its Retinue, so equal armies that last that long Rout together and nobody wins.');
 const R=DATA.shape,rets=[...new Set(R.map(r=>r.ret))],g=(r,t)=>R.find(x=>x.ret===r&&x.stage===t),M=DATA.order.map(t=>{const q=R.filter(r=>r.stage===t),a=k=>q.reduce((s,r)=>s+r[k],0)/q.length;return {t,sk:a('skirmishes'),left:q.reduce((s,r)=>s+r.left*(1-r.draw),0)/q.reduce((s,r)=>s+1-r.draw,0),st:a('strikes')}});const e=(t,k)=>{const q=R.filter(r=>r.stage===t);return q.reduce((s,r)=>s+r.ends[k],0)/q.length};
 s.append($(`<div class=x><table><tr><th>No winner, by Retinue<th class=n>Fatigue Routs it at Skirmish${DATA.order.map(t=>`<th class=n>${T[t]}`).join('')}</tr>${rets.map(r=>`<tr><td>${r}<td class=n>${g(r,'Cast').clock}${DATA.order.map(t=>`<td class=n>${pc(g(r,t).draw)}`).join('')}</tr>`).join('')}</table></div>`));
 s.append($(`<div class=x style="margin-top:16px"><table><tr><th>Average over the Retinues${M.map(m=>`<th class=n>${T[m.t]}`).join('')}</tr><tr><td>Skirmishes${M.map(m=>`<td class=n>${m.sk.toFixed(1)}`).join('')}</tr><tr><td>Winner's Retinues left, of 25${M.map(m=>`<td class=n>${m.left.toFixed(0)}`).join('')}</tr><tr><td>Losses from Strikes${M.map(m=>`<td class=n>${pc(m.st)}`).join('')}</tr></table></div>`));
 s.append($(`<div class=x style="margin-top:16px"><table><tr><th>What takes a beaten army off the field${M.map(m=>`<th class=n>${T[m.t]}`).join('')}</tr>${[['Rout','rout'],['Strikes','strikes'],['Other Morale losses','morale']].map(([n,k])=>`<tr><td>${n}${M.map(m=>`<td class=n>${pc(e(m.t,k))}`).join('')}</tr>`).join('')}</table></div>`));}
{const s=sec('6. Do Tactics matter?','Two equal melee armies of Men-at-Arms. One plays the lab\'s mix of Tactics; the table is its win chance against each habit. Under 50 means the habit beats the lab\'s mix.');
 const H=['random',...DATA.tactics0];s.append($(`<div class=x><table><tr><th>Tier<th class=n>Picks at random${DATA.tactics0.map(t=>`<th class="n w">Always ${t}`).join('')}<th class="n w">Seeing the enemy Tactic first</tr>${DATA.tactics.map(r=>`<tr><td>${T[r.stage]}${H.map(h=>`<td class=n>${pc(r[h])}`).join('')}<td class=n>${pc(r.see)}</tr>`).join('')}</table></div>`));
 s.append($(`<details><summary>How often the lab\'s mix plays each Tactic</summary><div class=x><table><tr><th>Tier${DATA.tactics0.map(t=>`<th class=n>${t}`).join('')}</tr>${DATA.tactics.map(r=>`<tr><td>${T[r.stage]}${DATA.tactics0.map(t=>`<td class=n>${pc(r.mix[t])}`).join('')}</tr>`).join('')}</table></div></details>`));}
if(DATA.real){const Q=DATA.real,s=sec('7. What happens in whole games?',`${Q.battles} player Battles from ${Q.games} all-AI games. Each was fought again 200 times in the lab with the same armies, Holdings and numbers.`);
 s.append($(`<div class=x><table><tr><th>The attacker fights<th class=n>Battles<th class=n>Attacker won<th class=n>Lab says<th class=n>No winner<th class=n>Lab says<th class=n>Close (under 65%)<th class=n>Decided before it starts (over 95%)</tr>${Q.kinds.map(r=>`<tr><td>${r.name}<td class=n>${r.n}<td class=n>${pc(r.won)}<td class=n>${pc(r.lab)}<td class=n>${pc(r.drew)}<td class=n>${pc(r.labdrew)}<td class=n>${pc(r.close)}<td class=n>${pc(r.sure)}</tr>`).join('')}</table></div>`));
 s.append($(`<div class=x style="margin-top:16px"><table><tr><th>Weapon set the AI fielded<th class=n>Times<th class=n>Won<th class=n>Lab says</tr>${Q.use.map(r=>`<tr><td>${esc(r.kit)}<td class=n>${r.n}<td class=n>${pc(r.won)}<td class=n>${pc(r.lab)}</tr>`).join('')}</table></div>`));
 s.append($(`<details><summary>Lab against board: does the lab\'s chance come true?</summary><div class=x><table><tr><th>Lab gives the attacker<th class=n>Battles<th class=n>Lab average<th class=n>Attacker won</tr>${Q.cal.map(r=>`<tr><td>${Math.round(100*r.lo)} to ${Math.round(100*r.lo)+10}%<td class=n>${r.n}<td class=n>${pc(r.lab)}<td class=n>${pc(r.won)}</tr>`).join('')}</table></div></details>`));}
"""
def write(a):
    P = {k: load(k) for k in ("stages", "steps", "upgrades", "paths", "shape", "tactics")}; miss = [k for k, v in P.items() if not v]
    if miss: raise SystemExit("run these parts first: " + ", ".join(miss))
    f = os.path.join(OUT, "real.json"); Q = None
    if a.sim: Q = real(a.sim, R.Lab(a.workers, 200)); json.dump(Q, open(f, "w", encoding="utf-8"), ensure_ascii=False)
    elif os.path.exists(f): Q = json.load(open(f, encoding="utf-8"))
    for u in P["upgrades"]["upgrades"]: u["tags"] = words(u["tags"].split(", ")) if u["tags"] else ""
    for r in P["paths"]["paths"]["rows"]: r["tags"] = [words([t]) for t in r["tags"]]
    S = P["stages"]["stages"]; n = sum(v["n"] for v in P.values())
    data = {"order": STAGES, "stages": {k: {"M": v["M"], "shape": v["shape"], "ranged": v["ranged"]} for k, v in S.items()}, "views": views(S, P["stages"]["runs"]), "filters": [[k, n_] for k, n_, _ in FILTERS], "tiers": ["Start"] + [rd.TIER_DISPLAY.get(t, t) if isinstance(rd.TIER_DISPLAY, dict) else t for t in STAGES],
            "steps": P["steps"]["steps"], "upgrades": P["upgrades"]["upgrades"], "paths": P["paths"]["paths"], "tactics": P["tactics"]["tactics"], "shape": P["shape"]["shape"], "tactics0": rd.TACTICS[:6], "real": Q}
    json.dump(data["views"], open(os.path.join(OUT, "views.json"), "w", encoding="utf-8"), ensure_ascii=False)
    page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Renown combat balance</title><style>{CSS}</style></head><body><main>
<h1>Renown combat balance</h1><p class="m">Short version, tier gear. {n / 1e6:.1f} million lab Battles, all in Open Field, each pairing fought from both sides. A Battle with no winner counts half.</p></main><div id="tip"></div><script>const DATA={json.dumps(data, ensure_ascii=False)};{JS}</script></body></html>"""
    open(os.path.join(OUT, "report.html"), "w", encoding="utf-8").write(page); print("wrote", os.path.join(OUT, "report.html"), f"{len(page) // 1024} KB")
