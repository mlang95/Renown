// ---- Battle ----
const BT=DATA.battle||{tactics:[],matrix:[]};
const GUSS=(DATA.rulesConst||{}).GUSSETED,NEG_GUSS=(DATA.rulesConst||{}).NEGATE_GUSSETED;   // the ward and its Negate: one name, from the data (GUSSETED)
const UNBAL=(DATA.rulesConst||{}).UNBALANCED;   // the no-Parry keyword, named in the data
const HARD=(DATA.rulesConst||{}).HARDENED,HARD_AR=(DATA.rulesConst||{}).FLUTED;
// the unmodified roll each effect needs: a Parry that Ripostes, a Save Poison fails (and the Recover it allows), the best Parry against a Deadly Strike
function ripThr(plus){return (BT.riposteThr||BT.focusedThr||10)-(plus?1:0);}
function pzThr(){return BT.poisonThr||BT.focusedThr||10;}
function dpThr(){return BT.deadlyParryThr||BT.focusedThr||10;}
// Deadly in the board game version (Dec 24 2026, designer): Parry and Recover rolls against it are this much worse; 0 = Parried only on dpThr(), never Recovered
const DPM=+BT.deadlyParryMod||0,DHM=+BT.deadlyHealMod||0;
function trigTxt(n){return n>=(BT.faces||10)?String(n):n+"+";}
const FLOR_PARRY=+((DATA.rulesConst||{}).FLORENTINE_PARRY)||9;   // Florentine: the pair's Parry can't be worse than this
const ARTIC=(DATA.rulesConst||{}).ARTICULATED,ARTIC_SV=+((DATA.rulesConst||{}).ARTICULATED_SAVE)||8;   // Articulated (armour, Dec 18 2026): the Save can't be worse than ARTIC_SV+   // Hardened X (anti-AP): the name, and the armor tag (Gothic Plate) the board reads
const TMX={};(BT.matrix||[]).forEach(([a,b,ma,mb])=>{TMX[a+"|"+b]=[ma,mb];});
function newSide(){return {pid:null,aid:null,front:null,adj:{I:0,TH:0,TS:0,M:0,P:0,R:0},cas:0};}
function battle(){D.battle=D.battle||{id:null,sk:1,round:0,dice:true,seize:"",A:newSide(),B:newSide(),rev:null,rolls:{},log:[],start:{}};return D.battle;}
// ---- Battle queue: "battle objects" made from the map (attacker = side A, defender = side B); the Battle view loads one ----
function bq(){D.bqueue=D.bqueue||[];return D.bqueue;}
let AI_AUTO_BATTLE=true,AUTO_FIGHT=false;   // aiAutoBattle (55_ai.js): AI-only Battles fought at once; the simulator turns it off
// the same Battle (kind, both sides) already queued: kept once
function bqSideKey(sd){return !sd?"":sd.kind==="bandit"?"b:"+sd.camp:"p:"+sd.pid+":"+sd.aid;}
function bqAdd(o){const dup=bq().find(x=>x.kind===o.kind&&bqSideKey(x.A)===bqSideKey(o.A)&&bqSideKey(x.B)===bqSideKey(o.B));if(dup)return dup;
  o.id=Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);o.turn=tTurn();bq().push(o);return o;}
function bqSideName(sd){if(sd.kind==="bandit")return "Bandits @ "+sd.camp;const q=pById(sd.pid);if(!q)return "?";
  if(String(sd.aid||"").startsWith("g:")){const st=settById(q,String(sd.aid).slice(2));return q.name+" Garrison · "+(st?(st.name||st.tier):"?");}
  const a=(q.board.armies||[]).find(x=>String(x.id)===String(sd.aid));return q.name+" · "+(a?(a.label||("Army "+a.id)):"?");}
function bqLoad(o){const B=battle();if(B.qid===o.id)return true;   // already on the Battle page: opening it again must not start it over
  if(B.id&&!confirm("A Battle is in progress — replace it?"))return false;
  D.battle=null;const N=battle();N.A=Object.assign(newSide(),JSON.parse(JSON.stringify(o.A)));N.B=Object.assign(newSide(),JSON.parse(JSON.stringify(o.B)));N.seize=o.seize||"";N.seizeSet=true;N.qid=o.id;return true;}
// where a battle side stands on the map
function sideHex(sd){if(!sd)return null;if(sd.kind==="bandit")return mapState().camps[sd.camp]?sd.camp:null;const q=pById(sd.pid);if(!q)return null;
  if(String(sd.aid||"").startsWith("g:")){const st=settById(q,String(sd.aid).slice(2));return st?settHex(q,st):null;}
  const a=(q.board.armies||[]).find(x=>String(x.id)===String(sd.aid));return a?armyHex(q,a):null;}
// queue a battle from the map and open it in the Battle view when that view is on
function bqStart(o){o=bqAdd(o);
  if(MV_RUN){setTimeout(()=>{if(bq().some(x=>x.id===o.id))bqStart(o);},0);return o;}   // part of an action still being recorded: opens right after it
  if(typeof bqAiOnly==="function"&&bqAiOnly(o)&&AI_AUTO_BATTLE)return o;   // AI-only: fought by aiAutoBattle
  if(mods().battle){if(!battle().id)bqLoad(o);D.view="battle";flash("Battle queued: "+bqSideName(o.A)+" vs "+bqSideName(o.B));}
  else flash("Battle queued — turn on modules ▸ Battle tab to resolve it");save();render();return o;}
const BLO=DATA.banditLoadouts||{},BLO_HC=DATA.banditLoadoutsHardcore||BLO;
// Hardcore (Host's choice at Setup › Wild Outlaw Country): Hardcore Bandit loadouts, Wild Outlaw Country and Bandit Army Move
function hardcore(){return !!D.hardcore;}
function banLO(){return hardcore()?BLO_HC:BLO;}
function banEquip(){return (hardcore()?(BAN.hardcore||{}).equipment:null)||BAN.equipment||{};}
function banWild(){return (hardcore()?(BAN.hardcore||{}).wild:null)||BAN.wild||{};}
// Bandit options (BANDIT_OPTIONS; the Host's choices at Setup › Wild Outlaw Country): D.banditOpts overrides the data default
function banOpt(k){const o=D.banditOpts||{};return k in o?!!o[k]:!!(BAN.options||{})[k];}
function banArmyAt(n){return banOpt("bandit_armies")&&+n>=(BAN.armyThreshold||25);}   // a camp this size is a Bandit Army
function banditArmy(camp){camp.army=camp.army||{retinue:"",endurance:0,fatigue:0,weapon:"",ranged:"None",armor:"",shield:"None",strained:false};
  return new Proxy(camp.army,{get:(t,k)=>k==="count"?camp.n:k==="label"?"Bandits":t[k],
    set:(t,k,v)=>{if(k==="count")camp.n=v;else t[k]=v;return true;}});}
const BANDIT_DEFAULT_RETINUE="Levy";   // ruling: bandits default to Levies, changeable per battle
// the era whose Bandit loadout this camp uses: the current era, unless an era was picked for it during this era
// a new Bandit Camp's Treasury (Nov 22 2026): empty
// Spoils of War (Dec 5 2026, designer): a flat SPOILS_OF_WAR_PLAYER from a player; from Bandits, their Retinue type's Spoils value (its cost)
function spoilsMul(b){return b&&srcMatch(b,"spoils_double").length?2:1;}   // Spoils Wharf: twice the Spoils of War and Sack Extort (Dec 17 2026)
function spoilsVs(player,rt,b,a){const ec=eraArmyCost();if(ec!=null)return RC.SPOILS_MODIFIED&&player&&b?musterSupply(b,a||{retinue:"Levy"}):ec;   // trial (Dec 24 2026): what an Army costs the loser
    // Dec 20 2026: the Era's Army cost, from players and Bandits
  return player&&RC.SPOILS_OF_WAR_PLAYER!=null?+RC.SPOILS_OF_WAR_PLAYER:+((rt&&rt.cost)||0);}
function campStartGold(){return +((DATA.bandits||{}).campGold)||0;}   // BANDIT_CAMP_GOLD (0: a camp holds only what it steals; its Spoils of War are paid fresh from the bank when it falls)
function banditEra(a){const cur=currentEra();return a.eraPick&&a.eraPickAt===cur&&banLO()[a.eraPick]?a.eraPick:cur;}
function armBandits(camp){const a=banditArmy(camp),era=banditEra(a),lo=banLO()[era],tag=era+(hardcore()?"/hc":"");
  // Apply that era's loadout (retinue and gear) when the camp is first armed, the game enters a new era, or another era is picked.
  if(a.loadoutEra===tag)return;
  const rn=(lo&&lo.retinue&&EQ.retinues[lo.retinue])?lo.retinue:BANDIT_DEFAULT_RETINUE,rt=EQ.retinues[rn];
  if(rt){a.retinue=rn;a.endurance=rt.endurance;}
  if(lo){a.weapon=lo.weapon||"";a.armor=lo.armor||"";a.shield=lo.shield||"None";}
  a.loadoutEra=tag;}
function sideArmy(sd){
  if(sd.kind==="bandit"){const camp=mapState().camps[sd.camp];if(!camp)return {};armBandits(camp);return {p:null,a:banditArmy(camp),camp,bandit:true};}
  const p=D.players.find(q=>String(q.id)===String(sd.pid));if(!p)return {};
  if(String(sd.aid||"").startsWith("g:"))return {p,a:garrisonOf(p,String(sd.aid).slice(2)),garrison:true};
  return {p,a:(p.board.armies||[]).find(x=>String(x.id)===String(sd.aid))};}
function blog(msg){const B=battle();B.log.unshift("S"+B.sk+": "+msg);B.log=B.log.slice(0,80);}
function d10(n){const r=[];for(let i=0;i<n;i++)r.push(1+Math.floor(Math.random()*10));return r;}
function seizeForced(){const B=battle(),h=Y=>!!B&&!!B[Y]&&sideUnlocks(sideArmy(B[Y]).p).mods.some(m=>m.tok==="Seize: first");
  const a=h("A"),b=h("B");return a&&!b?"A":b&&!a?"B":null;}   // "Always gains Seize the Initiative, and your opponent doesn't"
// Faction mechanic text -> army tokens (same tokens as Holdings). Conditions in the text are honoured; nothing is named.
function facCombat(b){const f=FAC[(b||{}).faction||""];if(!f)return [];const t=String(f.mechanic||""),out=[],src=(b.faction||"")+" (faction)";
  const add=tok=>out.push({tok,node:src,via:"faction"});
  if(/Armies always have Unwieldy/i.test(t))add("Always Unwieldy");
  if(/can't gain Immune Unwieldy/i.test(t))add("No Immune Unwieldy");
  if(/(?:Armies|they)[^.]*?\bRecover \+1/i.test(t))add("Recover +1");
  {const rm=t.match(/(?:Armies|they)[^.]*?\bRecover (\d+)\b/i);if(rm)add("Recover "+rm[1]);}         // set base ("gain Recover 8")
  if(/(?:Armies|they)[^.]*?\bImmune Panic/i.test(t))add("Immune Panic");
  if(/Retinues have Poison/i.test(t))add("Poison");
  if(/Ranged Weapons (?:have|gain) \+1 to Strike|\bRanged Strike \+1\b/i.test(t))add("Ranged Strike +1");
  const m=t.match(/While your Public Order is (-?\d+) or higher, your Armies (?:have|gain) ([^.]+)/i);
  if(m&&(b.po||0)>=+m[1]){if(/\+1 Initiative|Initiative \+1/i.test(m[2]))add("Init +1");if(/\bSteady\b/i.test(m[2]))add("Steady");}
  return out;}
// total weapon AP bonus from an army's Holding tokens ("AP -1" per Finery-style text); 0 for none
// "First AP -X" (first Skirmish only; " @<weapon>" = only while that melee weapon is Equipped, e.g. First Charge), as Combatv4
// "Charge AP -X @<weapon>" (First Charge, data WEDGE): the same, only while that side plays the Charge Tactic (chg)
function apMod(u,rng,first,wn,chg){return (u&&u.mods||[]).reduce((s,m)=>{const x=(rng?/^(?:Ranged )?AP ([+-]\d+)$/:/^AP ([+-]\d+)$/).exec(m.tok);if(x)return s+(+x[1]);
  const c=chg&&!rng?/^Charge AP ([+-]\d+) @(.+)$/.exec(m.tok):null;   // Cavalry Charge: every Skirmish while Charging
  if(c)return s+(c[2]===wn?+c[1]:0);
  const f=first?/^First AP ([+-]\d+)(?: @(.+))?$/.exec(m.tok):null;return s+(f&&(!f[2]||(!rng&&f[2]===wn))?+f[1]:0);},0);}
function sideUnlocks(p){const u=sideUnlocks0(p);u.outEvery=u.mods.some(m=>m.tok==="Outrider: every");u.outFirst=u.mods.some(m=>m.tok==="Outrider: first");return u;}
// Outrider reveal read from the Holding text ("Every Skirmish, you may force your opponent to reveal…" / "First Skirmish, …")
function sideUnlocks0(p){if(SG&&p)sgSync(p);return p?withBoard(p.board,()=>{const have=new Set(Object.keys(PC));const {earned}=computeEarned(have);
    // an active Wonder's "Gain Immune Panic" (Colossus, Dec 4 2026: was Immune Blunder) applies to your Armies
    const won=Object.keys(S.wonders||{}).filter(n=>S.wonders[n]&&infraOn(n)&&/Gain Immune Panic/i.test(String((WON[n]||{}).effect_raw||""))).map(n=>({tok:"Immune Panic",node:n,via:"wonder"}));
    return {mods:armyUnlocks(earned).mods.concat(facCombat(p.board),won),outEvery:false,outFirst:false};})
    :{mods:[],outEvery:false,outFirst:false};}
// combat standing effects (STANDING_EFFECTS) by Domain value; bandits use their camp's Domain value (Prowess = Cunning = banditDomain)
function sideDomains(sd,p){if(sd.kind==="bandit"){const cp=mapState().camps[sd.camp],v=cp?banditDomain(cp.n):0;return {Prowess:v,Cunning:v};}return (p&&p.board.domains)||{};}
function standingFxOf(dv){const out=[],F=BT.standingFx||{},TH={Rising:RIS,Established:EST,Sovereign:SOV};
  Object.keys(F).forEach(k=>{const [d,t]=k.split("|");if((dv[d]||0)>=TH[t])out.push({d,t,text:F[k]});});return out;}
// ---- Equipment (declared with the Tactic; only Equipped gear counts) ----
let EQSEL={};                                   // this device's pending choice per side, before it is submitted
// gear permissions from Holding text: carry Ranged + Melee ("dual-equip", Skirmish Field) · Dual Wield ("Florentine", List Yard)
function hasArmyTok(p,tok){return !!p&&withBoard(p.board,()=>!!armyTokHolder(tok));}
// Guige Strap (Buckler School): a 2H weapon carried beside the 1H weapon + Shield (a.weapon2h), Equipped instead of them
function g2h(a){return a&&a.weapon2h&&a.weapon2h!=="None"&&EQ.weapons[a.weapon2h]?a.weapon2h:"";}
// ...with Florentine that second set may be two of a 1H weapon, Dual Wielded (it counts as the 2H weapon)
function g2hPair(a){const n=g2h(a);return !!n&&!((EQ.weapons[n].tags||[]).includes("2H"));}
// Advanced Ranger (Archery Butts): a One-Shot Ranged Weapon (a.ranged) and a second Ranged Weapon (a.ranged2), no Melee Weapon
function r2n(a){return a&&a.ranged2&&a.ranged2!=="None"&&EQ.ranged[a.ranged2]?a.ranged2:"";}
function eqWName(a,e){return e.mode==="ranged"?(e.r2&&r2n(a)?a.ranged2:a.ranged):e.mode==="2h"&&g2h(a)?a.weapon2h:(a.weapon||"");}
function eqOptions(X){const B=battle(),{p,a}=sideArmy(B[X]);if(!a)return {opts:["melee"],bastard:false};fixBastard(a);
  const r=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,real=!!a.weapon&&a.weapon!=="Farm Tools",
        one=!!r&&(r.tags||[]).includes("One-Shot"),sk1=(B.sk||1)===1,
        volley2=one&&(B.sk||1)===2&&hasArmyTok(p,"Second Volley")&&String((B.eq1||{})[X]||"").split(":")[0]==="ranged",bastard=!!prof2h(a.weapon);
  if(r&&r2n(a))return {opts:sk1?["ranged","ranged2"]:["ranged2"],bastard:false,dual:false,carry:true,flor:false,one:false};   // Advanced Ranger: One-Shot in Skirmish 1, the second Ranged Weapon after
  let opts;
  if(!r)opts=["melee"];
  else if(one)opts=sk1||volley2?["ranged","melee"]:["melee"];    // One-Shot: the first Skirmish only (Second Volley: also the second, if Equipped in the first)
  else if(!real)opts=["ranged"];                         // ranged-only (Farm Tools sidearm) keeps firing
  else opts=["ranged","melee"];                          // carries both (dual-equip)
  const flor=hasArmyTok(p,"Florentine");
  if(opts.includes("melee")&&flor&&canDualWield(a.weapon))opts.push("dual");   // Florentine: Dual Wield the 1H this Skirmish
  if(opts.includes("melee")&&g2h(a))opts.push("2h");                             // Guige Strap: the 2H weapon this Skirmish
  return {opts,bastard,dual:!!r&&real,carry:hasArmyTok(p,"dual-equip"),flor,one};}
function eqCode(X){const o=eqOptions(X),s=EQSEL[X]||{},m=o.opts.includes(s.mode)?s.mode:o.opts[0],a=sideArmy(battle()[X]).a||{};
  const b2h=s.b2h!=null?s.b2h:(a.b2h!=null?!!a.b2h:!(a.shield&&a.shield!=="None"));   // default: 2H without a shield
  return m+(o.bastard&&m==="melee"&&b2h?":2H":"");}
function eqNow(X){const B=battle(),rv=B.rev&&B.rev.sk===B.sk?B.rev:null,o=eqOptions(X);
  let code=rv&&rv["eq"+X]?rv["eq"+X]:eqCode(X);const [mode,prof]=code.split(":");
  const m=o.opts.includes(mode)?mode:o.opts[0];return {mode:m==="ranged2"?"ranged":m,r2:m==="ranged2",b2h:prof==="2H"&&o.bastard&&m==="melee",revealed:!!(rv&&rv["eq"+X])};}
// Dual Wield: chosen in the equipment step (Florentine), only for a 1H melee weapon that allows it; it confers 2H, so the Shield gives nothing
function dualOn(a,e){return !!e&&e.mode==="dual"&&canDualWield(a.weapon);}
function eqWeapon(a,e,shDest){if(!a)return {ap:0};const r=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,w=EQ.weapons[a.weapon]||{};
  if(e.mode==="ranged"&&e.r2&&r2n(a))return EQ.ranged[a.ranged2];                    // Advanced Ranger: the second Ranged Weapon
  if(e.mode==="ranged"&&r)return r;
  if(e.mode==="2h"&&g2h(a)){const w2=EQ.weapons[a.weapon2h];                         // Guige Strap: the 2H weapon (or Florentine pair)
    return g2hPair(a)?Object.assign({},w2,{tags:[].concat(w2.tags||[],["2H","Dual Wield"])}):w2;}
  if(dualOn(a,e))return Object.assign({},w,{tags:[].concat(w.tags||[],["2H","Dual Wield"])});   // two of the same melee weapon: Dual Wield confers 2H
  if(prof2h(a.weapon)&&(e.b2h||shDest))return prof2h(a.weapon);                       // 2H profile (also forced once the shield is gone)
  return w;}
// Random Tactic: uniform over the Tactics other than Fall Back (as the sim's Random mode), limited to
// those an equipped weapon allows when its note says "May only use …" (e.g. Arquebus).
// Weapon-imposed Tactic limit (tactics_allowed, e.g. Arquebus; tactics_banned, e.g. Lance): applies while that weapon is the one
// Equipped this Skirmish — same rule as Combatv4 (tactic_mask_ranged). Returns the allowed list, or null.
function tacAllowedW(X){const B=battle(),{p,a}=sideArmy(B[X]||{});if(!a)return null;
  const e=eqNow(X),w=eqWeapon(a,e,!!((B.shDest||{})[X])),wl=tacAllowedW0(w);
  const um=a.shield==="Tower Shield"&&e.mode==="ranged"&&(w.tags||[]).includes("2H")?sideUnlocks(p).mods:[],
        tt=um.some(m=>m.tok==="Tower 2H Ranged")&&(um.find(m=>String(m.tok).startsWith("Tower 2H Tactics: "))||{}).tok;   // Skirmish Field
  if(!tt)return wl;const tw=tt.split(": ")[1].split("|").filter(t=>BT.tactics.includes(t));
  return wl?wl.filter(t=>tw.includes(t)):tw;}
function tacAllowedW0(w){
  if(Array.isArray(w.tactics_allowed)&&w.tactics_allowed.length)return w.tactics_allowed.filter(t=>BT.tactics.includes(t));
  if(Array.isArray(w.tactics_banned)&&w.tactics_banned.length)return BT.tactics.filter(t=>!w.tactics_banned.includes(t));   // e.g. Lance: no Defensive Formation
  const n=String(w.note||"");if(/May only use/i.test(n)){const ok=BT.tactics.filter(t=>n.includes(t));if(ok.length)return ok;}
  return null;}
// Battle-tile limit (TACTICAL_TERRAIN "You may only play A, B, or C", e.g. Forest): Fall Back stays open (TACTICAL_GLOBAL)
function tacAllowedT(){const T=typeof bfTerrain==="function"?bfTerrain():null,e=T&&((TREF.tactical||{})[T.tile]||{}).effect;
  const m=/may only play ([^.]+)/i.exec(String(e||""));if(!m)return null;const ok=BT.tactics.filter(t=>new RegExp("\\b"+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b").test(m[1]));
  return ok.length?ok.concat(BT.tactics.includes("Fall Back")&&!ok.includes("Fall Back")?["Fall Back"]:[]):null;}
function tacAllowed(X){const w=tacAllowedW(X),t=tacAllowedT();if(!w)return t;if(!t)return w;const both=w.filter(x=>t.includes(x));
  return both.some(x=>!tacTooEarly(x,X)&&!hillNoFB(x,X))?both:w;}   // nothing playable is left: the weapon's own list (no weapon meets this since Dec 28 2026: the Arquebus gained Defensive Formation)
// TACTICAL_GLOBAL "Any player may Fall Back after the first Skirmish": Fall Back is off the table in Skirmish 1
const FB_LATE=(BT.tacticalGlobal||[]).some(s=>/Fall Back after the first Skirmish/i.test(s));
// a side whose Holding text says "You may Fall Back in the first Skirmish" (Outrider Intercept Post) is exempt
function fbFirstOK(X){const B=battle();return !!B&&!!B[X]&&sideUnlocks(sideArmy(B[X]).p).mods.some(m=>m.tok==="Fall Back: first");}
function tacTooEarly(t,X){return FB_LATE&&t==="Fall Back"&&battle().sk<=1&&!(X&&fbFirstOK(X));}
// TACTICAL_TERRAIN Hill "you can't play Fall Back" (Dec 10 2026): a side whose army is on a Hill has no Fall Back
function hillNoFB(t,X){return t==="Fall Back"&&!!X&&/can't play Fall Back/i.test(String(((TREF.tactical||{}).Hill||{}).effect||""))&&onHill(X);}
function tacOK(X,t){const al=tacAllowed(X);return (!al||al.includes(t))&&!tacTooEarly(t,X)&&!hillNoFB(t,X);}
function tacWhyNot(X,t){if(tacTooEarly(t,X))return "not in the first Skirmish";if(hillNoFB(t,X))return "not on a Hill";const T=tacAllowedT();return T&&!T.includes(t)?"not on this terrain ("+bfTerrain().tile+")":"not with your weapon";}
function randomTacticPool(X){let pool=BT.tactics.filter(t=>t!=="Fall Back");const al=tacAllowed(X);
  if(al){const nf=al.filter(t=>t!=="Fall Back");pool=nf.length?nf:al.filter(t=>tacOK(X,t));}
  return pool;}
// the Shield stays Equipped while firing: a non-2H ranged weapon, or a Tower Shield with Skirmish Field ("Tower 2H Ranged")
function rngShield(sd,rn){const {p,a}=sideArmy(sd);if(!a||!a.shield||a.shield==="None")return false;
  return !((EQ.ranged[rn||a.ranged]||{}).tags||[]).includes("2H")||(a.shield==="Tower Shield"&&sideUnlocks(p).mods.some(m=>m.tok==="Tower 2H Ranged"));}
function sideCalc(X){
  const B=battle(),sd=B[X],o=B[X==="A"?"B":"A"],{p,a}=sideArmy(sd);if(!a)return null;
  const eo=sideArmy(o).a;
  if(!p&&!a.retinue)return null;
  const u=sideUnlocks(p);
  const rt=EQ.retinues[a.retinue]||{},w=EQ.weapons[a.weapon]||{},r=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,
        ar=EQ.armors[a.armor]||{},shRaw=EQ.shields[(a.shield==="None"||!a.shield)?"null":a.shield]||{save_bonus:0,init:0,tags:[]};
  const O=X==="A"?"B":"A",shDest=!!((B.shDest||{})[X]);
  const eqX=eqNow(X),wpn=eqWeapon(a,eqX,shDest),is2H=(wpn.tags||[]).includes("2H"),dualW=(wpn.tags||[]).includes("Dual Wield");
  const buck2h=a.shield==="Buckler Shield"&&!dualW&&u.mods.some(m=>m.tok==="Buckler 2H");   // Buckler School
  const tow2h=a.shield==="Tower Shield"&&eqX.mode==="ranged"&&u.mods.some(m=>m.tok==="Tower 2H Ranged");   // Skirmish Field: Tower Shield with a 2H ranged weapon
  const shOff=is2H&&!!a.shield&&a.shield!=="None"&&!buck2h&&!tow2h;         // 2H: "Cannot use a Shield" — not Equipped this Skirmish
  const sh0=(shDest||shOff)?{save_bonus:0,init:0,tags:[]}:shRaw;             // a destroyed or unequipped shield gives nothing
  const sh=(sh0.init<0&&u.mods.some(m=>m.tok==="Shield Init +1"))?Object.assign({},sh0,{init:sh0.init+1}):sh0;   // Shieldwright
  const eqO=eqNow(O),eShD=!!((B.shDest||{})[O]);
  let ewpn={ap:0},ewm={ap:0};if(eo){ewpn=eqWeapon(eo,eqO,eShD);ewm=eqWeapon(eo,{mode:eqO.mode==="ranged"?"melee":eqO.mode,b2h:eqO.b2h},eShD);}   // Riposte = the Equipped melee weapon (the 1H one while firing)
  const strikePlus=u.mods.filter(m=>m.tok==="Strike +1").length,initPlus=u.mods.filter(m=>m.tok==="Init +1").length,
        nimI=(B.sk||1)===1&&u.mods.some(m=>m.tok==="Nimble")?1:0;   // Nimble (Conditioning Field): +1 Initiative in the first Skirmish
  const rev=B.rev&&B.rev.sk===B.sk?B.rev:null,cell=rev?TMX[rev.A+"|"+rev.B]:null,tm0=cell?(X==="A"?cell[0]:cell[1]):{I:0,TH:0,TS:0};
  const swall=!!(rev&&(X==="A"?rev.A:rev.B)==="Defensive Formation"&&!(shDest||shOff)&&!!a.shield&&a.shield!=="None"&&u.mods.some(m=>m.tok==="Shield Wall")),
        tm=tm0;                                                              // Shield Wall (Pavisiers' Yard): incoming AP -1 in Defensive Formation
  const forced=seizeForced(),seize=B.sk===1&&(forced?forced===X:B.seize===X)?1:0,   // Ministry: always Seizes, its opponent never
        hillI=onHill(X)?1:0;                                                            // Hill: +1 Initiative every Skirmish (TACTICAL_TERRAIN)
  // Beachhead Assault: Initiative +N each Skirmish while this Army (not a Garrison) is on or adjacent to its owner's Harbor's Body of Water
  const bhN=p&&!String(sd.aid||"").startsWith("g:")?srcMatch(p.board,"beachhead").reduce((v,x)=>Math.max(v,+x.m[1]||0),0):0,beachI=bhN&&byHarborWater(p,a)?bhN:0;
  // Wetlands: gain Unwieldy and Immune Steady, -1 to Save · Tundra: gain Strained (TACTICAL_TERRAIN)
  const tTile=sideTile(X),mire=!!tTile&&tTile.t==="wetland",tundra=!!tTile&&tTile.t==="tundra",mireS=mire?1:0;
  // Unwieldy: Initiative can't be improved by Tactics (clamp a positive Tactic I to 0) unless Immune Unwieldy.
  // tmEff = the Tactic modifiers that actually apply (display); tmBlk = what was blocked and why.
  // Steady: a negative Tactic I is clamped to 0. Same rule as Combatv4/batch_engine.py.
  const eqInfo=eqOptions(X),dualCarry=eqInfo.dual;                            // carrying both (no longer gives Unwieldy)
  const hasM=tok=>u.mods.some(m=>m.tok===tok);
  const eqTags=[].concat(wpn.tags||[],ar.tags||[],sh.tags||[],rt.tags||[],hasM("Always Unwieldy")||mire?["Unwieldy"]:[],hasM("Steady")?["Steady"]:[],
        (ar.tags||[]).includes(HARD_AR)?["Immune Strained"]:[]);   // Gothic Plate: Hardened 1 + Immune Strained (both printed on it)
  const unw=eqTags.includes("Unwieldy")&&(hasM("No Immune Unwieldy")||!hasM("Immune Unwieldy")),stdy=eqTags.includes("Steady")&&!mire;   // Wetlands: Immune Steady
  let tmI=tm.I||0,tmNote="";
  if(unw&&tmI>0){tmNote="Unwieldy: ignores the Tactic's +"+tmI+" Initiative";tmI=0;}
  if(stdy&&tmI<0){tmNote="Steady: ignores the Tactic's −"+(-tmI)+" Initiative";tmI=0;}
  const mt=new Set(u.mods.map(m=>m.tok).concat(eqTags));
  // the opponent's Standing effects aimed at this side (STANDING_EFFECTS: "Opponent gains Strained" / "… Blunder in the first Skirmish")
  // this side's own Standing effects (STANDING_EFFECTS: "Immune Blunder", "Immune Panic")
  const sFx=standingFxOf(sideDomains(sd,p)),immBlunder=sFx.some(f=>/Immune Blunder/i.test(f.text)),stImmPanic=sFx.some(f=>/Immune Panic/i.test(f.text));
  const oFx=standingFxOf(sideDomains(o,sideArmy(o).p)),oStrain=oFx.find(f=>/Opponent gains Strained/i.test(f.text)),
        oBlunder=(B.sk||1)===1?oFx.find(f=>/Opponent gains Blunder in the first Skirmish/i.test(f.text)):null;
  const sgImm=siegeStrainImm(p,a,o),strainI=((effStrained(p,a)||tundra||(oStrain&&!immuneStrainIn(p,a)))&&!mt.has("Immune Strained")&&!sgImm)?-1:0;   // Strained: −1 Init unless Immune Strained (or inside a controlled Settlement: Granary)
  const maxI=mt.has("MaxInit3")?INIT_MAX+1:INIT_MAX;   // Ministry of Military Strategy only: ceiling +1
  const rawI=(wpn.init||0)+(sh.init||0)+initPlus+nimI+tmI+seize+hillI+beachI+strainI+sd.adj.I;
  // INIT_CAP_FIRST: bonuses are capped at the maximum, then penalties apply · INIT_FLOOR off: no lower limit (Blunder at INIT_MIN or lower)
  const negI=[wpn.init||0,sh.init||0,initPlus,nimI,tmI,seize,hillI,beachI,strainI,sd.adj.I].reduce((s,v)=>s+Math.min(v,0),0);
  const I0=INIT_CAP_FIRST?Math.min(maxI,rawI-negI)+negI:Math.min(maxI,rawI);
  const tacBlunder=!!tm.blunder;   // Tactic pairing that says this side Blunders (TACTIC_PAIRS blunder=True)
  const I=INIT_FLOOR?Math.max(INIT_MIN,I0):I0,blunDue=I<=INIT_MIN||!!oBlunder||tacBlunder,blunder=blunDue&&!immBlunder,blunImm=blunDue&&immBlunder;
  // where Initiative comes from, part by part (datasheet breakdown); a Tactic modifier its gear ignores is listed as ignored
  const initParts=[[eqWName(a,eqX)||"weapon",wpn.init||0]];
  if(sh.init)initParts.push([a.shield,sh.init]);
  u.mods.filter(m=>m.tok==="Init +1").forEach(m=>initParts.push([m.node||"Init +1",1]));
  if(nimI)initParts.push(["Nimble",nimI]);
  if(tm.I)initParts.push(["Tactic",tmNote?tm.I:tmI,tmNote?"ignored ("+tmNote.split(":")[0]+")":""]);
  if(seize)initParts.push(["Seize",seize]);if(hillI)initParts.push(["Hill",hillI]);if(beachI)initParts.push(["Beachhead Assault",beachI]);
  if(strainI)initParts.push(["Strained"+(a.strained?"":tundra?" (Tundra)":siegeStrains(p,a)?" (Besieged)":oStrain?" (enemy "+oStrain.t+" "+oStrain.d+")":""),strainI]);
  if(sd.adj.I)initParts.push(["Duke adjust",sd.adj.I]);
  // to-Strike (same order as Combatv4): base − improving, capped at CAP; Blunder clamps to CAP (Fatigue tokens only worsen Morale);
  // then worsening mods (enemy Shielded, own shield Ponderous, negative Tactic TH) apply; past CAP+ the roll fails (Dec 19 2026: no floor).
  const CAP=BT.capThr||10,tacTH=tm.TH||0;
  const th1=(mt.has("+1TH")?1:0)+(mt.has("+1TH first")&&B.sk===1?1:0)+(mt.has("+1TH after_first")&&B.sk>1?1:0);
  const rngPlus=eqX.mode==="ranged"?u.mods.filter(m=>m.tok==="Ranged Strike +1").length:0;   // e.g. "Ranged Weapons have +1 to Strike"
  const terrR=eqX.mode==="ranged"&&onGrass(X)?1:0;                                          // Grassland (a Hill counts): Ranged +1 to Strike
  const improve=strikePlus+rngPlus+terrR+th1+Math.max(tacTH,0);
  const eShOff=(ewpn.tags||[]).includes("2H")&&!(eo&&eo.shield==="Buckler Shield"&&!(ewpn.tags||[]).includes("Dual Wield")
        &&sideUnlocks(sideArmy(o).p).mods.some(m=>m.tok==="Buckler 2H"))
        &&!(eo&&eo.shield==="Tower Shield"&&eqO.mode==="ranged"&&sideUnlocks(sideArmy(o).p).mods.some(m=>m.tok==="Tower 2H Ranged"));   // enemy's 2H Equipped: its Shield gives nothing this Skirmish (Buckler School, Skirmish Field excepted)
  const esh=(eo&&!((B.shDest||{})[O])&&!eShOff)?(EQ.shields[(eo.shield==="None"||!eo.shield)?"null":eo.shield]||{tags:[]}):{tags:[]};
  // Shielded N, or plain Shielded (data SHIELDED_VALUE) vs the attacker's Hook X (Negate Shielded = all of it)
  const shVal=tg=>[].concat(tg||[]).reduce((b,t)=>{const m=String(t).match(/^Shielded (\d+)$/);return m?Math.max(b,+m[1]):t==="Shielded"?Math.max(b,BT.shielded||1):b;},0);
  const ePhal=sideUnlocks(sideArmy(o).p).mods.reduce((b,m)=>(x=>x?Math.max(b,+(x[1]||1)):b)(String(m.tok).match(/^Phalanx(?: (\d+))?$/)),0);   // Phalanx X: their Army cuts our Hook by X
  const hookV=[].concat(esh.tags||[]).includes("Immune Hook")?0:Math.max(0,[...mt].reduce((b,t)=>t==="Negate Shielded"?99:(m=>m?Math.max(b,+m[1]):b)(String(t).match(/^Hook (\d+)$/)),0)-ePhal);
  const eShN=shVal(esh.tags),eShEff=Math.max(0,eShN-hookV),eShielded=eShEff>0;
  const worsen=eShEff+((sh.tags||[]).includes("Ponderous")?1:0)+(mt.has("Immune Tactic TH")?0:Math.max(-tacTH,0));
  let pre=Math.min((rt.to_hit||0)-improve,CAP);if(blunder)pre=Math.max(pre,CAP);
  let toStrike=blunder?CAP:pre+worsen-sd.adj.TH;   // Dec 19 2026 (designer): Blunder is CAP+ regardless of modifiers; otherwise no floor (past CAP+ it can't Strike)
  // Save: the ward (data GUSSETED, via DATA.rulesConst): AP can't push the save past CAP+
  // (normal or Deadly) unless the attacker's weapon has NEGATE_GUSSETED. Deadly strikes save at +DEADLY_AP.
  const FACES_=BT.faces||10,FOC=BT.focusedThr||10,DAP=BT.deadlyAp??5;
  const planTok=[GUSS,"GF Armor"].find(t=>t&&mt.has(t)),plan=!!planTok;   // GF Armor: the combat lab's Gilded Foundry token
  const eTags=new Set([].concat(ewpn.tags||[]));
  const artTok=!!ARTIC&&((ar.tags||[]).includes(ARTIC)||mt.has(ARTIC)),artVs=tg=>artTok&&!((DATA.rulesConst||{}).PROOF&&tg.has(NEG_GUSS)),artOn=artVs(eTags);   // Articulated armour, or Proof 8 from a Holding (stopped by Negate Proof)
  const planOn=plan&&!artOn&&!eTags.has(NEG_GUSS);
  const eUap=sideUnlocks(sideArmy(o).p),sk1AP=(B.sk||1)===1,chgO=!!rev&&(O==="A"?rev.A:rev.B)===(DATA.rulesConst||{}).CHARGE_TACTIC,chgX=!!rev&&(X==="A"?rev.A:rev.B)===(DATA.rulesConst||{}).CHARGE_TACTIC,
        eApMod=apMod(eUap,!!(eqO&&eqO.mode==="ranged"),sk1AP,eo?eqWName(eo,eqO):"",chgO),
        eApModM=apMod(eUap,false,sk1AP,eo?eqWName(eo,{mode:eqO.mode==="ranged"?"melee":eqO.mode}):"",chgO),apOwn=apMod(u,eqX.mode==="ranged",sk1AP,eqWName(a,eqX),chgX);                     // "AP -N" (Finery: Weapons gain -1AP): more negative = more AP
  // Fluted (armor): incoming AP reduced by 1 toward 0 (Ranged and Riposte too), applied after Deadly; AP 0 unaffected.
  const flutN=((ar.tags||[]).includes(HARD_AR)?1:0)+(swall?1:0),flut=flutN>0,flAP=ap=>flutN?Math.min(ap+flutN,0):ap;   // Hardened: Gothic Plate (HARD_AR) + Pavisiers' Yard in Defensive Formation
  const saveNoFl=(ar.save||0)-((ewpn.ap||0)+eApMod)-(sh.save_bonus||0)-(tm.TS||0)-sd.adj.TS+mireS;
  const saveRaw=(ar.save||0)-flAP((ewpn.ap||0)+eApMod)-(sh.save_bonus||0)-(tm.TS||0)-sd.adj.TS+mireS;
  const artC=v=>artOn?Math.min(v,ARTIC_SV):v;   // Articulated: a floor on the Save, Deadly included
  const save=artC(planOn?Math.min(saveRaw,CAP):Math.min(saveRaw,FACES_+1));   // FACES+1 = auto-fail
  // Deadly: "set" (Version D) = the Strike HAS AP −DAP (Fluted −1 of it), no Recover; "additional" = +DAP on top of the weapon
  const dSet=BT.deadlyMode==="set";
  const deadlyRaw=Math.min(dSet?(ar.save||0)+DAP-flutN-(sh.save_bonus||0)-(tm.TS||0)-sd.adj.TS+mireS:saveNoFl+DAP-flutN,FACES_+1),deadlySave=artC(planOn?Math.min(deadlyRaw,CAP):deadlyRaw);
  const saveVs=wp=>{const tg=new Set([].concat(wp.tags||[])),po=plan&&!tg.has(NEG_GUSS),
    raw=(ar.save||0)-flAP((wp.ap||0)+eApModM)-(sh.save_bonus||0)-(tm.TS||0)-sd.adj.TS+mireS,v=po?Math.min(raw,CAP):Math.min(raw,FACES_+1);return artVs(tg)?Math.min(v,ARTIC_SV):v;};
  const saveMelee=saveVs(ewm);                                  // vs a Riposte (always the riposting side's melee weapon)
  // own strike profile (Focused procs)
  const critN=[...mt].map(t=>(t.match(/^Crit (\d+)$/)||[])[1]).filter(Boolean).map(Number);
  const critPlus=[...mt].reduce((s,t)=>{const m=String(t).match(eqX.mode==="ranged"?/^(?:Ranged )?Crit \+(\d+)$/:/^(?:Melee )?Crit \+(\d+)$/);return s+(m?+m[1]:0);},0);
  const wTags=new Set([].concat(wpn.tags||[]));
  const wk=k=>wTags.has(k)||mt.has(k)||mt.has((eqX.mode==="ranged"?"Ranged ":"Melee ")+k);   // weapon keyword, or granted by a Holding ("Gain Deadly")
  // Immune Cleave on the defender (Dec 18 2026, designer): College of Arms while a Shield is Equipped ("Cleave Guard"), Pavisiers' Yard
  // only in Defensive Formation ("Cleave Guard DF"). Equipped = carried, not destroyed, not set aside for a 2H weapon (Buckler / Tower exceptions)
  const eShEq=!!eo&&!!eo.shield&&eo.shield!=="None"&&!eShD&&!((ewpn.tags||[]).includes("2H")&&!(eo.shield==="Buckler Shield"&&eUap.mods.some(m=>m.tok==="Buckler 2H"))&&!(eo.shield==="Tower Shield"&&eqO.mode==="ranged"&&eUap.mods.some(m=>m.tok==="Tower 2H Ranged")));
  const cGuard=eShEq&&(eUap.mods.some(m=>m.tok==="Cleave Guard")||(eUap.mods.some(m=>m.tok==="Cleave Guard DF")&&!!rev&&(O==="A"?rev.A:rev.B)==="Defensive Formation"));
  const hasDeadly=wk("Deadly"),hasCleave=wk("Cleave")&&!cGuard,hasDestroy=wk("Destroy Shield");
  const critFloor=Math.min(FOC,...critN,...(hasDeadly?[BT.deadlyThr||FOC]:[]),...(hasCleave?[BT.cleaveThr||FOC]:[]))-critPlus;   // what Deadly / Cleave trigger on (data DEADLY_THR / CLEAVE_THR)
  const trig=[],mtr=[],tmx=s=>{trig.push(s);mtr.push(s);};   // mtr: the datasheet's Rules in play — only what this opponent, ground, Tactic or the Battle so far changes (designer, Dec 15 2026)
  if(wk("Cleave")&&cGuard)tmx("Enemy Immune Cleave (Shield"+(eUap.mods.some(m=>m.tok==="Cleave Guard")?"":", Defensive Formation")+"): no Cleave");
  if(tmNote)tmx(tmNote);
  if(shDest)tmx("Shield destroyed: its Save, Initiative and keywords are gone");
  if(eShielded)tmx("Enemy Shielded"+(eShN>(BT.shielded||1)?" "+eShN:"")+": Strike -"+eShEff+(hookV&&hookV<99?" (Hook "+hookV+" ignores "+Math.min(hookV,eShN)+")":""));
  else if(eShN&&hookV)tmx((hookV>=99?"Negate Shielded":"Hook "+hookV)+": enemy Shielded ignored");
  if(mt.has("Immune Tactic TH")&&tacTH<0)tmx("Immune Tactic TH: Tactic "+tacTH+" ignored");
  if(th1)trig.push("Strike +"+th1+" (Ministry)");
  if(rngPlus)trig.push("Ranged Strike +"+rngPlus);
  if(apOwn)trig.push("Weapons: AP "+apOwn+" ("+u.mods.filter(m=>/^AP -\d+$/.test(m.tok)).map(m=>m.node).join(", ")+")");
  if(terrR)tmx((onHill(X)?"Hill (Grassland)":"Grassland")+": Ranged Weapons gain Strike +1");
  if(hasM("Always Unwieldy"))trig.push(FAC_TERM+": always Unwieldy"+(hasM("No Immune Unwieldy")?", can't gain Immune Unwieldy":""));
  if(blunImm)tmx("Immune Blunder (Standing): no Blunder");
  if(blunder)tmx("Blunder: to-Strike "+CAP+"+"+(I<=INIT_MIN?" (Initiative "+I+")":tacBlunder&&I>INIT_MIN?" (Tactic matchup)":oBlunder&&I>INIT_MIN?" (enemy "+oBlunder.t+" "+oBlunder.d+", first Skirmish)":""));
  if(mire)tmx("Wetlands: Unwieldy, Immune Steady, Save −1");
  if(a.strained||tundra||siegeStrains(p,a)||oStrain)tmx(strainI?"Strained: Initiative −1"+(a.strained?"":tundra?" (Tundra)":siegeStrains(p,a)?" (Besieged)":" (enemy "+oStrain.t+" "+oStrain.d+")"):"Immune Strained"+(sgImm?" ("+sgImm+")":"")+": no Initiative loss");
  {const ms=moraleStanding(a);if(ms)trig.push(ms.src+" Morale +"+ms.n+": Morale value −"+ms.n+" (steadier)");}
  {const mp=moralePO(a);if(mp)trig.push(mp.src+" (Public Order) Morale −"+mp.n+": Morale value +"+mp.n);}
  if(maxI>INIT_MAX)trig.push("Max Initiative +"+maxI);
  if(plan&&(!planOn||saveRaw>CAP||deadlyRaw>CAP))mtr.push(planOn?planTok+": save capped "+CAP+"+ (was "+saveRaw+"+ / Deadly "+deadlyRaw+"+)":planTok+" negated by enemy weapon");
  if(plan)trig.push(planOn?planTok+": save capped "+CAP+"+"+(saveRaw>CAP||deadlyRaw>CAP?" (was "+saveRaw+"+ / Deadly "+deadlyRaw+"+)":""):planTok+" negated by enemy weapon");
  if(artOn&&(saveRaw>ARTIC_SV||deadlyRaw>ARTIC_SV))mtr.push(ARTIC+": Save no worse than "+ARTIC_SV+"+ (was "+Math.min(saveRaw,FACES_+1)+"+ / Deadly "+Math.min(deadlyRaw,FACES_+1)+"+)");
  if(flut&&swall)mtr.push(HARD+" "+flutN+": enemy AP reduced by "+flutN+" (Defensive Formation with a Shield)");
  if(flut)trig.push(HARD+" "+flutN+": enemy AP reduced by "+flutN+" ("+[(ar.tags||[]).includes(HARD_AR)?(a.armor||"armor"):"",swall?"Defensive Formation with a Shield":""].filter(Boolean).join(" + ")+")");
  if(hasDeadly&&(ewpn.tags||[]).includes("Dual Wield"))mtr.push("Deadly: their Florentine Parries it on "+FLOR_PARRY+"+");
  if(hasDeadly)trig.push(BT.deadlyMode==="set"?"Deadly: strikes on "+critFloor+"+ are AP −"+DAP+(DPM?", −"+DPM+" to their Parry"+((ewpn.tags||[]).includes("Dual Wield")?" (their Florentine still Parries on "+FLOR_PARRY+"+)":""):", Parried only on "+((ewpn.tags||[]).includes("Dual Wield")?FLOR_PARRY+"+ (their Florentine)":trigTxt(dpThr())))+(DHM?", −"+DHM+" to their Recover":", can't be Recovered"):"Deadly: strikes on "+critFloor+"+ save at +"+DAP);
  if(hasCleave)trig.push("Cleave: strikes on "+critFloor+"+ roll an extra die");
  if(hasDestroy)trig.push("Destroy Shield: any "+critFloor+"+ strike destroys the enemy shield");
  const morale=(c=>c!=null?Math.min(c,effMorale(a)+sd.adj.M):effMorale(a)+sd.adj.M)(moraleCap(a));
  // ---- Parry / Riposte / Recover (defending against O's Strikes) — same model as Combatv4 build_parry_thr / build_regen_thr ----
  const eSd=o,eU=sideUnlocks(sideArmy(eSd).p),eTok=new Set(eU.mods.map(m=>m.tok)),eW=new Set([].concat(ewpn.tags||[])),eRanged=!!(eo&&eo.ranged&&eo.ranged!=="None"&&eqO&&eqO.mode==="ranged");   // Negate Riposte only while their Ranged weapon is Equipped
  const sfx=standingFxOf(sideDomains(sd,p)),gainParry=sfx.find(x=>/Gain Parry/i.test(x.text));
  const crudeSh=(sh.tags||[]).includes(UNBAL),crude=wTags.has(UNBAL)||crudeSh,canParry=(!!gainParry||mt.has("Parry"))&&!crude;       // UNBALANCED: no Parry, so no Riposte
  // Parry +1 from Holdings and from the Equipped weapon's own tag (Arming Sword, Bastard Sword, Falchion, Claymore); they stack, as Combatv4
  const parryPlus=u.mods.filter(m=>m.tok==="Parry +1").length+(wpn.tags||[]).filter(t=>t==="Parry +1").length,IPM=BT.improvedParryMod??1,UM=BT.unstoppableMod??2;
  const eUnstop=eW.has("Unstoppable")||eTok.has("Unstoppable"),adjP=+(sd.adj.P||0),adjR=+(sd.adj.R||0),fatN=a.fatigue||0;
  const eWm=new Set([].concat(ewm.tags||[]));
  // First Charge ("First FoeParry +1 @Lance"): our Parry is worse against Strikes from that weapon, first Skirmish only and only while the enemy plays
  // the Charge Tactic (DATA.rulesConst.CHARGE_TACTIC); an unscoped / non-First FoeParry token always applies
  const foeP=wn=>eo?eU.mods.reduce((s,m)=>{const x=/^(First |Charge )?FoeParry \+(\d+)(?: @(.+))?$/.exec(m.tok),chg=!!rev&&(O==="A"?rev.A:rev.B)===(DATA.rulesConst||{}).CHARGE_TACTIC;return s+(x&&(!x[1]||(x[1]==="Charge "?chg:((B.sk||1)===1&&chg)))&&(!x[3]||x[3]===wn)?+x[2]:0);},0):0;   // Cavalry Charge ("Charge FoeParry"): every Skirmish while Charging
  const eWedge=foeP(eo?eqWName(eo,eqO):""),eWedgeM=foeP(eo?eqWName(eo,{mode:eqO.mode==="ranged"?"melee":eqO.mode}):"");
  // no cap: a Parry that would need more than FACES+ can't be made (glossary Parry; Combatv4 since Nov 9 2026)
  const parryThr=(BT.parryBase||8)-parryPlus*IPM+(eUnstop?UM:0)+eWedge-adjP;                 // Fatigue no longer affects Parry
  const parryThrMelee=(BT.parryBase||8)-parryPlus*IPM+(eWm.has("Unstoppable")?UM:0)+eWedgeM-adjP;
  // Florentine (Dual Wield): Parry can't be worse than FLOR_PARRY, Deadly Strikes included, and Riposte +1
  const dwFloor=FLOR_PARRY,pThr=dualW?Math.min(parryThr,dwFloor):parryThr,pThrMelee=dualW?Math.min(parryThrMelee,dwFloor):parryThrMelee,
        parryThrD0=DPM?parryThr+DPM:Math.max(dpThr(),parryThr),parryThrD=dualW?Math.min(parryThrD0,dwFloor):parryThrD0;   // Deadly Strikes: Parry at best on dpThr() (none if the normal target is already past it), or the floor
  // what makes the Parry number, as changes to the roll (the stat tile and its row list them)
  const WDG=(DATA.rulesConst||{}).WEDGE||"Cavalry Charge",parryParts=[parryPlus?["Parry +"+parryPlus*IPM,parryPlus*IPM]:0,eUnstop?["Unstoppable",-UM]:0,eWedge?[WDG,-eWedge]:0,adjP?["Duke adjust",adjP]:0].filter(Boolean);
  const ripP=mt.has("Riposte +1")||dualW,hasRip=mt.has("Riposte"),eNegRip=eTok.has("Negate Riposte"),riposte=hasRip&&!eW.has("Negate Riposte")&&!eNegRip&&!eRanged,riposteMelee=hasRip&&!eWm.has("Negate Riposte")&&!eNegRip;   // Florentine (Dual Wield) gives Riposte +1
  // Poison (attacker keyword): a Save of pzThr() or more fails, and that wound Recovers only on the same roll
  const imPz=mt.has("Immune Poison"),ePzAll=eTok.has("Poison");
  const poisoned=!imPz&&(ePzAll||eW.has("Poison")),poisonedMelee=!imPz&&(ePzAll||eWm.has("Poison"));
  const recs=[...mt].map(t=>(t.match(/^Recover (\d+)$/)||[])[1]).filter(Boolean).map(Number);
  const enduring=mt.has("Enduring"),serrN=eU.mods.filter(m=>m.tok==="Serrated").length+(eW.has("Serrated")?1:0),SM=BT.serratedMod??2;
  let recThr=null,recNote="";
  const recPlus=[...u.mods].filter(m=>m.tok==="Recover +1").length;              // each "improve Recover +1" lowers the base by 1
  if(recs.length){const rv=Math.min(...recs)-recPlus,base=Math.min(CAP,rv+serrN*SM);
    recThr=Math.min(CAP,base-adjR);                                                  // Fatigue no longer affects Recover
    recNote="Recover "+rv+"+"+(recPlus?" (base "+Math.min(...recs)+" −"+recPlus+")":"")+(serrN?(tokText("Serrated")==="Serrated"?" · Serrated +":" · enemy penalty +")+serrN*SM:"")+(enduring?(tokText("Enduring")==="Enduring"?" · Enduring: Recovered Strikes don't count for Panic":" · "+tokText("Enduring")):"");}
  if(canParry&&(eUnstop||eWedge))mtr.push("Parry "+tgtTxt(pThr)+(eUnstop?" · enemy Unstoppable +"+UM:"")+(eWedge?" · enemy "+(DATA.rulesConst||{}).WEDGE+" +"+eWedge:""));
  if(canParry)trig.push("Parry "+tgtTxt(pThr)+(parryPlus?" (Improved −"+parryPlus*IPM+")":"")+(eUnstop?" · enemy Unstoppable +"+UM:"")+(eWedge?" · enemy "+(DATA.rulesConst||{}).WEDGE+" +"+eWedge:"")+(dualW?" · Dual Wield: never worse than "+dwFloor+"+, Deadly too":"")+(riposte?" · Riposte on "+trigTxt(ripThr(ripP)):""));
  else if(crude)trig.push("No Parry: "+(crudeSh&&!wTags.has(UNBAL)?a.shield:eqWName(a,eqX))+" is "+UNBAL);
  else trig.push("No Parry (needs "+(Object.keys(BT.standingFx||{}).find(k=>/Gain Parry/i.test(BT.standingFx[k]))||"Parry").replace("|"," ").split(" ").reverse().join(" ")+")");
  if(poisoned||poisonedMelee)tmx("Enemy Poison: a "+trigTxt(pzThr())+" Save fails; Recover it only on "+trigTxt(pzThr())+(poisoned?"":" (melee only)"));
  if(recNote)trig.push(recNote);
  if(recThr!=null&&serrN)mtr.push((tokText("Serrated")==="Serrated"?"Enemy Serrated: Recover ":"Enemy penalty: Recover ")+(Math.min(...recs)-recPlus)+"+ → "+Math.min(CAP,Math.min(...recs)-recPlus+serrN*SM)+"+");
  // Form the line: up to FRONT_LINE_MAX in front, up to RESERVE_MAX in reserve, the rest in camp. This Skirmish's casualties
  // leave the field and reserves step up into the gaps, so the front only shrinks once the reserve is spent.
  const FM=BT.frontMax||10,RM=BT.reserveMax??5,skCas=B.id?(sd.cas||0):0,
        field=Math.max(0,Math.min((a.count||0)+skCas,FM+RM)-skCas);
  const front=Math.min(a.count||0,field,sd.front!=null?sd.front:FM);
  const tags=[...new Set([...eqTags,...u.mods.map(m=>m.tok)])];
  // the Equipped weapon itself is in the datasheet's wargear table; only its conditions are listed as rules
  trig.unshift(...[shOff?"Shield not usable (2H)":"",dualCarry&&!eqInfo.carry&&p?"Carrying both needs "+armyTokNamed("dual-equip"):"",
    dualW&&!eqInfo.flor&&p?"Dual Wield needs Florentine ("+armyTokNamed("Florentine")+")":""].filter(Boolean));
  // the Strike and Save targets part by part, for the explainers: [label, change to the target] (a lower target is easier)
  const wName=eqWName(a,eqX)||"melee weapon",eWName=eo?(eqWName(eo,eqO)||"melee weapon"):"",
        nodes=tok=>u.mods.filter(m=>m.tok===tok).map(m=>m.node).filter(Boolean).join(", ");
  const strikeParts=[[(a.retinue||"Retinue")+" base",rt.to_hit||0]];
  if(strikePlus)strikeParts.push(["Strike +1"+(nodes("Strike +1")?" ("+nodes("Strike +1")+")":""),-strikePlus]);
  if(rngPlus)strikeParts.push(["Ranged Strike +1",-rngPlus]);if(terrR)strikeParts.push([(onHill(X)?"Hill":"Grassland")+" (Ranged)",-terrR]);
  if(th1)strikeParts.push(["Ministry",-th1]);if(tacTH>0)strikeParts.push(["Tactic",-tacTH]);
  if(eShielded)strikeParts.push(["their "+eo.shield+" (Shielded"+(eShN>(BT.shielded||1)?" "+eShN:"")+(eShEff<eShN?", Hook −"+(eShN-eShEff):"")+")",eShEff]);if((sh.tags||[]).includes("Ponderous"))strikeParts.push(["your "+a.shield+" (Ponderous)",1]);
  if(tacTH<0&&!mt.has("Immune Tactic TH"))strikeParts.push(["Tactic",-tacTH]);if(sd.adj.TH)strikeParts.push(["Duke adjust",-sd.adj.TH]);
  if(blunder)strikeParts.push(["Blunder: "+CAP+"+",0]);
  const eAP=(ewpn.ap||0)+eApMod,saveParts=[[(a.armor||"Cloth")+" base",ar.save||0]];
  if(eAP)saveParts.push(["their "+(eWName||"weapon")+" (AP "+String(eAP).replace("-","−")+")",-eAP]);if(flut&&eAP<0)saveParts.push([HARD+" "+flutN,-Math.min(flutN,-eAP)]);if(sh.save_bonus)saveParts.push([a.shield,-sh.save_bonus]);
  if(tm.TS)saveParts.push(["Tactic",-tm.TS]);if(mireS)saveParts.push(["Wetlands",mireS]);if(sd.adj.TS)saveParts.push(["Duke adjust",-sd.adj.TS]);
  if(planOn&&saveRaw>CAP)saveParts.push([planTok+": no worse than "+CAP+"+",0]);
  return {mtrig:mtr,dualW,ripP,drilled:mt.has("Drilled"),immunePanic:mt.has("Immune Panic")||stImmPanic||(typeof escOn==="function"&&escOn()&&escBoon(p,"immune_panic")),eqX,shOff,enduring,canParry,noParry:!canParry&&crude&&(!!gainParry||mt.has("Parry")),parryParts,parryFloor:dualW&&parryThr>dwFloor?dwFloor:0,parryThr:pThr,parryThrMelee:pThrMelee,parryThrD,riposte,riposteMelee,saveMelee,poisoned,poisonedMelee,recThr,serrN,p,a,rt,I,rawI,tmNote,initParts,strainI,strainBy:a.strained?"":tundra?"Tundra":siegeStrains(p,a)?"Besieged":oStrain&&!immuneStrainIn(p,a)?"enemy "+oStrain.t+" "+oStrain.d:"",tmEff:Object.assign({},tm,{I:tmI,TH:mt.has("Immune Tactic TH")&&tacTH<0?0:tacTH}),tmBlk:[tmNote,mt.has("Immune Tactic TH")&&tacTH<0?"Immune Tactic TH: Tactic "+tacTH+" ignored":""].filter(Boolean),blunder,blunImm,toStrike,save,saveRaw,deadlySave,planOn,critFloor,hasDeadly,hasCleave,hasDestroy,shDest,trig,apOwn,morale,front,field,reserve:Math.max(0,field-front),camp:Math.max(0,(a.count||0)-field),skCas,tags,tm,seize,cell:!!cell,outrider:(u.outEvery||(u.outFirst&&B.sk===1)),outEvery:u.outEvery,
    wName,wpn,eWName,strikeParts,saveParts,ar};
}
// hidden picks: server when online, in-page when not
const LOCAL_PICKS={};let PICKS={A:{picked:false},B:{picked:false},revealed:false},PEEK=false,_pickT=null;
function pickKey(){const B=battle();return B.sk*10+(B.round||0)%10;}
function picksBlank(){const B=battle();PICKS={A:{picked:false},B:{picked:false},revealed:false,key:B.id+":"+pickKey()};}   // a new pick round: nothing picked yet
function viewerSide(){const B=battle(),me=(D.players[D.active]||{}).id;
  return String(B.A.pid)===String(me)?"A":String(B.B.pid)===String(me)?"B":"-";}
// Dec 12 2026: PICKS carries the Battle + pick key it was fetched for. A fetch still in flight when the Skirmish ends (the 2 s
// poll, a pick's own reload) used to land afterwards and reveal the last Skirmish's Tactics for the new one, so it was fought
// again with nobody picking; a failed fetch kept the old picks the same way. Now a stale answer is dropped.
async function loadPicks(){
  if(AUTO_FIGHT)return;   // an AI-only Battle is being fought (aiAutoBattle): no picks to load
  const B0=battle();if(!B0.id)return;const bid=B0.id,key=pickKey(),tag=bid+":"+key;let P=null;
  if(API.online){
    const res=await apiRaw("GET","/api/battle/"+bid+"/"+key+"?viewer="+viewerSide()+"&peek="+(PEEK?1:0));
    if(res&&res.status===200&&res.json)P=res.json;
  }else{const L=LOCAL_PICKS[tag]||{},v=viewerSide(),both=!!(L.A&&L.B),opp=v==="A"?"B":v==="B"?"A":null;
    P={revealed:both};["A","B"].forEach(s=>{P[s]={picked:!!L[s]};if(L[s]&&(both||s===v||(PEEK&&s===opp)))P[s].tactic=L[s];});}
  const B=battle();if(B.id!==bid||pickKey()!==key)return;   // a newer Skirmish (or Battle) began meanwhile: these picks aren't its
  if(P){P.key=tag;PICKS=P;}else if(PICKS.key!==tag)PICKS={A:{picked:false},B:{picked:false},revealed:false,key:tag};
  ["A","B"].forEach(s=>{const v=PICKS[s]&&PICKS[s].tactic;if(v&&v.includes("|")){const [t,e,w]=v.split("|");PICKS[s].tactic=t;PICKS[s].eq=e;PICKS[s].swap=w==="S";}});
  if(PICKS.key===tag&&PICKS.revealed&&PICKS.A.tactic&&PICKS.B.tactic&&!(B.rev&&B.rev.sk===B.sk)){
    B.rev={sk:B.sk,A:PICKS.A.tactic,B:PICKS.B.tactic,eqA:PICKS.A.eq||eqCode("A"),eqB:PICKS.B.eq||eqCode("B")};
    if(B.sk===1)B.eq1={A:B.rev.eqA,B:B.rev.eqB};   // Second Volley reads what each side Equipped in Skirmish 1
    // Heritage "before Tactics are revealed, you may swap your Tactic with your opponent's" (chosen blind with the pick)
    {const sw=["A","B"].filter(X=>PICKS[X].swap&&sideSwaps(X));if(sw.length===1){const t=B.rev.A;B.rev.A=B.rev.B;B.rev.B=t;blog(sideNm(sw[0])+" swaps Tactics ("+sideSwaps(sw[0])+")");}}
    blog("Tactics revealed — A: "+B.rev.A+" ("+B.rev.eqA+"), B: "+B.rev.B+" ("+B.rev.eqB+")");
    narrate("reveal","A",{tactic:B.rev.A,foe_tactic:B.rev.B});{const cA=sideCalc("A"),cB=sideCalc("B");if(cA&&cB&&cA.I!==cB.I)narrate("first",cA.I>cB.I?"A":"B");}save();}
}
// Bandit side on the bandit table: roll its Tactic (d FACES on BAN.tacticTable) and lock it in
function banditRollTactic(X){const v=1+Math.floor(Math.random()*(BAN.faces||10)),t=dieLookup(BAN.tacticTable,v);
  blog(X+" bandits roll d"+(BAN.faces||10)+": "+v+" → "+t);save();return pickTactic(X,t);}
// the side's player holds a "swap your Tactic with your opponent's" Heritage: its name, else ""
const SWAP_SEL={};
function sideSwaps(X){const sd=battle()[X]||{};if(sd.kind==="bandit"||String(sd.aid||"").startsWith("g:"))return "";const p=sd.pid!=null?pById(sd.pid):null;return p&&srcHas(p.board,"swap_tactic")?p.board.faction:"";}
async function pickTactic(side,t){
  const B=battle();
  if(!tacOK(side,t)){
    if((B[side]||{}).kind==="bandit"){const pool=randomTacticPool(side);if(!pool.length)return;const t2=pool[Math.floor(Math.random()*pool.length)];blog(side+" bandits can't play "+t+" ("+tacWhyNot(side,t)+") → "+t2);t=t2;}
    else{flash(t+" "+tacWhyNot(side,t)+" — "+(tacAllowed(side)||[]).join(", "));return;}}
  const tv=t+"|"+eqCode(side)+(SWAP_SEL[side]&&sideSwaps(side)?"|S":"");   // Tactic and equipment (and a blind Tactic swap) are submitted together
  if(API.online){const r=await apiRaw("PUT","/api/battle/"+B.id+"/"+pickKey()+"/"+side,{tactic:tv});if(r&&r.status===409)flash("both sides already locked in");}
  else{const k=B.id+":"+pickKey();LOCAL_PICKS[k]=LOCAL_PICKS[k]||{};if(!(LOCAL_PICKS[k].A&&LOCAL_PICKS[k].B))LOCAL_PICKS[k][side]=tv;}
  await loadPicks();
  // the other side locked in: Bandits on the bandit table roll theirs at once
  const O=side==="A"?"B":"A",od=B[O]||{};
  if(B[side].kind!=="bandit"&&od.kind==="bandit"&&!od.tmode&&!(PICKS[O]||{}).picked&&!(B.rev&&B.rev.sk===B.sk)){await banditRollTactic(O);return;}
  render();
}
function mdLite(t){return esc(t||"").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<i>$1</i>").replace(/\n/g,"<br>");}
// long form for the side panel: "Initiative -1, Strike +1" (the matrix table keeps the short codes)
function fmtModLong(m){if(!m)return "—";const L={I:"Initiative",TH:"Strike",TS:"Save"},o=[];
  ["I","TH","TS"].forEach(k=>{if(m[k])o.push(L[k]+" "+(m[k]>0?"+":"")+m[k]);});
  if(m.no_combat)o.push("no combat");if(m.end)o.push("ends");if(m.strain)o.push("Strained");if(m.blunder)o.push("Blunder");return o.join(", ")||"no modifier";}
// a revealed side: its Tactic modifiers as they apply (what its gear ignores is named), and whether it Blunders
function tacEffTxt(c){return fmtModLong(Object.assign({},c.tmEff,{blunder:false}))+c.tmBlk.map(t=>' · '+t).join("");}
function blunTxt(c){return c.tm&&c.tm.no_combat?"":c.blunder?"Blunder":c.blunImm?"Immune Blunder":"";}
function initLineHTML(c){const b=blunTxt(c);return 'Initiative '+String(c.I).replace("-","−")+(b?' · <span style="color:var(--'+(c.blunder?'upkeep':'income')+')">'+b+'</span>':'');}
function fmtMod(m){if(!m)return"—";const o=[];["I","TH","TS"].forEach(k=>{if(m[k])o.push(k+" "+(m[k]>0?"+":"")+m[k]);});
  if(m.no_combat)o.push("no combat");if(m.end)o.push("ends");if(m.strain)o.push("Strained");if(m.blunder)o.push("Blunder");return o.join(" ")||"·";}
// roll modifiers go on the dice, not the target: a die shows its natural roll + mod and succeeds at base+ (same maths as
// natural >= target, with mod = base - target); positive is good. Filled = made it, outlined gold = a natural 10 (Focused).
const sgnD=m=>m>0?"+"+m:m<0?"\u2212"+(-m):"±0";
function dieRow(dice,target,mod){const FOC=BT.focusedThr||10;mod=mod||0;return dice.map(v=>'<span class="dq'+(v>=target?' ok':'')+(v>=FOC?' ten':'')+'" title="rolled '+v+(mod?' '+sgnD(mod)+' = '+(v+mod):'')+(v>=target?' — made it':' — missed')+(v>=FOC?' · unmodified '+trigTxt(FOC):'')+'">'+(v+mod)+'</span>').join('');}
const DQ_KEY='<span class="note dq-key"><span class="dq ok">7</span> made it · <span class="dq">3</span> missed · <span class="dq ok ten">10</span> natural 10</span>';
function rollNeed(t,base){const F=BT.faces||10,m=base-t;return t>F?"can't succeed (it would need more than an Unmodified "+F+")":"need <b>"+base+"+</b>"+(m?" · each die "+sgnD(m):"");}
function rollHTML(X){const R=(battle().rolls||{})[X];if(!R)return"";const base=R.base!=null?R.base:R.target,mod=base-R.target;
  const word=R.kind==="Strike"?(R.succ===1?"hit":"hits"):R.kind==="Parry"?"parried":R.kind==="Save"?"saved":R.kind==="Recover"?"recovered":"held";
  let h=esc(R.rr?"Dual Wield re-roll":R.cleave?"Cleave":R.kind)+' — '+rollNeed(R.target,base)+': '+dieRow(R.dice,R.target,mod)+' → <b>'+R.succ+'</b> '+word+(R.kind==="Strike"&&R.deadly?' · <b>'+R.deadly+'</b> Deadly':'');
  if(R.dl)h+='<br>'+(R.dl.lab||'Deadly')+' — '+rollNeed(R.dl.target,base)+': '+dieRow(R.dl.dice,R.dl.target,base-R.dl.target)+' → <b>'+R.dl.succ+'</b> '+word;
  (R.dl2||[]).forEach(g=>{h+='<br>'+g.lab+' — '+rollNeed(g.target,base)+': '+dieRow(g.dice,g.target,base-g.target)+' → <b>'+g.succ+'</b> '+word;});
  if(R.cas!=null)h+='<br>Casualties: <b>'+R.cas+'</b>';
  return '<div class="note" style="margin-top:4px">'+h+' '+DQ_KEY+'</div>';}
// pixel strip for a Battle side: retinue sprite in the owner's colour, then its gear (same sprites as the map plate)
function battleSprites(sd,pl){if(!SPR)return "";const {a}=sideArmy(sd)||{};if(!a)return "";
  const col=pl?pl.color:"#8b2b2b",rk="army:"+(a.retinue||BANDIT_DEFAULT_RETINUE),g=armyGear(a);
  return '<div class="bspr" style="display:flex;align-items:flex-end;gap:4px;margin:4px 0">'+(SPR.S[rk]?portSVG(rk,col,a.count||1,48):"")+g.map(n=>'<span title="'+esc(n)+'">'+eqSVG(n,28)+'</span>').join("")+
    '<span class="note" style="margin-left:4px">'+esc(a.retinue||"")+' ×'+(a.count||0)+'</span></div>';}
// unit datasheet for a Battle side (Dec 15 2026, designer: modular and pared down, like the map's Army card): a header (the
// Retinue — a counter in Atlas — with Strained and the Duke's adjusters), a strip of stat tiles (icon + value; the stat's
// definition and how the value is made up on hover), one card per piece of wargear, the rules in play, leftover keywords.
// Tiles that can't apply (no Parry, no Recover, Fatigue 0) are left out.
const BADJ={};
function dsTip(name,term,extra){const d=term?glossLookup(term).def:"";return ' data-tipl="'+esc([name,d,extra].filter(Boolean).join("\n"))+'"';}
function datasheetHTML(X,c,pl){
  const B=battle(),sd=B[X],a=c.a,F=BT.faces||10,sg=v=>(v>0?"+":"")+(v||0),sg2=v=>(v>0?"+":v<0?"−":"")+Math.abs(v),tgt=v=>v>F?"—":v+"+",
        rt=c.rt||{},rk="army:"+(a.retinue||BANDIT_DEFAULT_RETINUE),col=pl?pl.color:"#8b2b2b",I=DATA.icons||{},
        kwc=t=>'<span class="kw" data-tok="'+esc(t)+'">'+esc(t)+'</span>';
  const por=typeof atlasOn==="function"&&atlasOn()?atlasCounterSVG(a,44,col):(SPR&&SPR.S[rk]?portSVG(rk,col,a.count||1,44):'');
  const strain=c.strainBy?'<label class="ds-flag on" title="from '+esc(c.strainBy)+', not the Army\'s own Strained"><input type="checkbox" checked disabled>'+stIcon("strained",14)+'Strained'+(c.strainI?'':' (Immune)')+'</label>'
    :'<label class="ds-flag'+(a.strained?' on':'')+'"'+(a.strained?dsTip("Strained","Strained"," From: "+(whyOf(a,"strained")||WHY_NONE).split("\n").join("\n From: ")):'')+'><input type="checkbox" class="bstr" data-x="'+X+'"'+(a.strained?' checked':'')+'>'+stIcon("strained",14)+'Strained'+(a.strained&&!c.strainI?' (Immune)':'')+'</label>';
  let h='<div class="ds"><div class="ds-hd">'+por+'<div class="ds-name">'+esc(a.retinue||"")+' <span class="ds-n">×'+(a.count||0)+'</span></div>'+
    '<span class="ds-hx">'+strain+(ADMIN?'<button class="bdsadj'+(BADJ[X]?' on':'')+'" data-x="'+X+'" title="Duke: manual adjust">±</button>':'')+'</span></div>';
  // ---- the Army's Holding rules (designer, Dec 15 2026): each goes with the part of the datasheet it changes — a stat tile, a gear card — and only
  // what changes neither (loadout permissions, Tactic options) is left for Special Rules. Boxes are net effects: Recover N with each Recover +1
  // (the engine's sum), a keyword whose definition says its sources add up summed; an effect that is not a keyword prints in its Holding's own words.
  const rwP=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,mwP=EQ.weapons[a.weapon]||null,shP=(a.shield&&a.shield!=="None")?EQ.shields[a.shield]:null,
        gearTags=new Set([rwP,mwP,shP,a.armor!=="None"?EQ.armors[a.armor||"Cloth"]:null,g2h(a)?EQ.weapons[g2h(a)]:null,r2n(a)?EQ.ranged[a.ranged2]:null,
          c.eqX.b2h&&prof2h(a.weapon)?prof2h(a.weapon):null].filter(Boolean).flatMap(it=>it.tags||[]));
  const mods=(()=>{try{const s=sideArmy(sd);return s&&s.p?sideUnlocks(s.p).mods:[];}catch(e){return [];}})(),byTok={};
  mods.forEach(m=>{(byTok[m.tok]=byTok[m.tok]||[]).push(m.node);});
  const kw=c.tags.filter(t=>!gearTags.has(t)),sa0=sideArmy(sd),built=new Set(((sa0&&sa0.p&&sa0.p.board.placed)||[]).map(q=>q.name)),
      // the Monument a Holding leads to (builds_into); where a chain branches: a built Monument, else the one the player has built most toward, else the nearest
      monsOf=n=>{const r0=R[n];if(!r0)return [];if(r0.type==="Monument")return [n];const seen=new Set([n]),Q=[n],found=[];
        while(Q.length){const x=Q.shift();((R[x]||{}).builds_into||[]).forEach(y=>{if(seen.has(y)||!R[y])return;seen.add(y);if(R[y].type==="Monument")found.push(y);else Q.push(y);});}
        return found;},inv={};
    built.forEach(n=>monsOf(n).forEach(m=>{inv[m]=(inv[m]||0)+1;}));
    built.forEach(n=>monsOf(n).forEach(m=>{inv[m]=(inv[m]||0)+1;}));
    const pathOf=n=>{let best="",bs=-1;monsOf(n).forEach(m=>{const s=(built.has(m)?1000:0)+(inv[m]||0);if(s>bs){bs=s;best=m;}});return best;},
          def=t=>glossLookup(t).def||"",src=t=>[...new Set(byTok[t]||[])].filter(n=>R[n]),
          clause=(t,n)=>((((DATA.armySrc||{})[n]||{}).clause)||{})[t]||"",
          items=[],add=(key,label,isKw,tip,from)=>{const o=items.find(x=>x.key===key);if(o){from.forEach(n=>{if(!o.from.includes(n))o.from.push(n);});return;}items.push({key,label,isKw,tip,from:[...from]});};
    let rest=kw;
    {const rb=kw.filter(t=>/^Recover \d+$/.test(t)),rp=mods.filter(m=>m.tok==="Recover +1");   // Recover: the best base, −1 per Recover +1 source
      if(rb.length&&rp.length){const n0=Math.min(...rb.map(t=>+t.split(" ")[1])),bt="Recover "+n0;
        add("Recover","Recover "+(n0-rp.length),true,[bt+" ("+src(bt).join(", ")+")"].concat(rp.map(m=>"+1 ("+m.node+")")).join("\n")+"\n"+def(bt),src(bt).concat(rp.map(m=>m.node)));
        rest=kw.filter(t=>!rb.includes(t)&&t!=="Recover +1");}}
    rest.forEach(t=>{const from=src(t);
      if(def(t)){const m=/^(.+) (\d+)$/.exec(t),k=mods.filter(x=>x.tok===t).length;   // "each source adds up": two Hardened 1 are Hardened 2
        if(m&&k>1&&/adds up/i.test(def(t)))add(t,m[1]+" "+(+m[2]*k),true,from.map(n=>t+" ("+n+")").join("\n")+"\n"+def(t),from);
        else add(t,t,true,def(t),from);return;}
      if(!from.length){add(t,t,true,"",from);return;}
      from.forEach(n=>{const s=clause(t,n)||String(R[n].combo||"");const g=/^(?:[A-Z][\w']*(?: [\w']+)?? )?gains? (.+)$/i.exec(s);   // "Gain Ranger" → the Ranger keyword
        if(g&&def(g[1]))add(g[1],g[1],true,def(g[1]),[n]);else add(n+"|"+s,(DATA.effShort||{})[t]||s.split("; ")[0],false,s,[n]);});});   // the box: the data's short label (EFFECT_SHORT), else the first clause   // the box: the first clause; hover / open: all of it
    // a clause already inside a longer one from the same Holding ("May use Tower Shield…" and "May use Tower Shield…; while doing so…") prints once
    const live=items.filter(x=>x.isKw||!items.some(y=>y!==x&&!y.isKw&&y.from[0]===x.from[0]&&y.tip.length>x.tip.length&&y.tip.includes(x.tip)));
    const box=x=>x.isKw?'<span class="kw tipk" data-tipl="'+esc([x.label,x.tip].filter(Boolean).join("\n"))+'">'+esc(x.label)+'</span>'
                       :'<span class="kw ds-fx tipk" data-tipl="'+esc([x.from.join(", "),x.tip].join("\n"))+'">'+esc(x.label)+'</span>';
    // where each rule goes, read from its own definition / clause
    const hasAr=a.armor!=="None",wk2=new Set();if(mwP||g2h(a))wk2.add("melee");if(rwP||r2n(a))wk2.add("ranged");
    const routeOf=x=>{const s=x.label+" "+x.tip,shT=(s.match(/\b(?:Tower|Buckler|Kite|Heater|Targe) Shield\b/)||[])[0];
      if(shT)return shP&&a.shield===shT?"shield":"special";                                   // a rule for one shield type: on that shield's card
      if(/may carry|may equip|carry a|which to Equip|instead of a Melee Weapon/i.test(s))return "special";   // loadout permissions
      if(/\bShield\b/.test(s))return shP?"shield":"special";
      if(/only use [^.]*Tactics|Fall Back|reveal their Tactic/i.test(s))return "special";    // Tactic options
      if(/Parry|Riposte/.test(s))return c.canParry?"parry":"special";
      if(/initiative|Seize/i.test(s))return "init";
      if(/Endurance|Fatigue/.test(s))return "endurance";
      if(/against (?:this|your) Army|Save succeeds/i.test(s))return /Hook/.test(s)?(shP?"shield":"save"):(hasAr?"armor":"save");
      if(/defender|opponent|enemy|Deadly|Cleave|\bAP\b|Weapons? gain/i.test(s)){const k=/Ranged Weapon/i.test(s)?"ranged":/Melee Weapon/i.test(s)?"melee":"weapon";
        return k==="weapon"?(wk2.size?"weapon":"special"):(wk2.has(k)?k:"special");}
      if(/Recover|Heal/.test(s))return c.recThr!=null?"recover":"special";
      if(/Morale|Panic|Rout|Break/.test(s))return "morale";
      if(/Hook/.test(s))return shP?"shield":"save";
      if(/Save|Armor/i.test(s))return hasAr?"armor":"save";
      if(/Strike/.test(s))return "strike";
      return "special";};
    const RT={};live.forEach(x=>{const r=routeOf(x);(RT[r]=RT[r]||[]).push(x);});
  // stat tiles (after Tactic / enemy / keyword modifiers)
  const tile=(ic,lbl,v,tip,flag,bad)=>'<div class="ds-st tipk'+(bad?' bad':'')+'"'+tip+'><span class="ki">'+(ic||'<span class="kl">'+lbl+'</span>')+'</span><b>'+v+'</b>'+(flag?'<i>'+flag+'</i>':'')+'</div>',
        oc=sideCalc(X==="A"?"B":"A"),T=[];
  {const parts=c.initParts.map(([n,v,why])=>n+' '+sg2(v)+(why?' '+why:'')).join("\n");
   T.push(tile(I.initiative,"Init",sg(c.I),dsTip("Initiative","Initiative",parts+"\n= "+sg(c.I)+(c.rawI!==c.I?" ("+INIT_LIMIT_TXT+")":"")+(c.tmNote?"\n"+c.tmNote:"")),c.rawI!==c.I?"raw "+sg(c.rawI):"",false));}
  T.push(tile(I.strike,"Strike",tgt(c.toStrike),dsTip("Strike","to-Strike number",(a.retinue||"")+" "+(rt.to_hit??"?")+"+"),c.toStrike>F?"auto-fail":c.blunder?"Blunder":"",c.blunder||c.toStrike>F));
  T.push(tile(I.save,"Save",tgt(c.save),dsTip("Save","Save","armor − enemy AP − shield − TS"+(c.planOn?" · "+GUSS+" cap":"")),c.save>F?"auto-fail":c.planOn&&c.saveRaw>c.save?"capped":"",c.save>F));
  if(oc&&oc.hasDeadly)T.push(tile(I.save,"Save",tgt(c.deadlySave),dsTip("Save vs Deadly","Deadly",(BT.deadlyMode==="set"?"Deadly strikes: AP −"+(BT.deadlyAp??10):"Deadly strikes: save +"+(BT.deadlyAp??5))+(c.planOn?", "+GUSS+" cap":"")),c.deadlySave>F?"auto-fail":"vs Deadly",c.deadlySave>F));
  if(c.canParry){const pb=BT.parryBase||8,sum=[["Parry",pb+"+"]].concat(c.parryParts.map(([n,v])=>[(v<0?"enemy ":"")+n,sg2(v)+" to the roll"])).map(([n,v])=>n+" "+v).join("\n")+"\n= "+tgtTxt(c.parryThr)+(c.parryFloor?" (Dual Wield: never worse than "+c.parryFloor+"+)":"")+"\nvs Riposte "+tgtTxt(c.parryThrMelee);
    T.push(tile(I.parry,"Parry",tgt(c.parryThr),dsTip("Parry","Parry",sum),c.parryThr>F?"can't":c.parryThr!==pb?"base "+pb+"+":"",c.parryThr>pb));
    if(oc&&oc.hasDeadly)T.push(tile(I.parry,"Parry",tgt(c.parryThrD),dsTip("Parry vs Deadly","Deadly",sum),c.parryThrD>F?"can't":"vs Deadly",c.parryThrD>F));}
  else if(c.noParry)T.push(tile(I.parry,"Parry","–",dsTip("Parry",UNBAL,""),"can't",true));
  if(c.recThr!=null)T.push(tile(I.heal,"Recover",c.recThr+"+",dsTip("Recover","Recover","after a failed Save; Deadly: "+(DHM?tgtTxt(c.recThr+DHM):BT.deadlyMode==="set"?"can't be Recovered":(BT.focusedThr||10)+" only")),"",false));
  {const ms=moraleStanding(a),mp=moralePO(a),fat=a.fatigue||0,FMo=BT.fatigueMorale??2,cap=moraleCap(a),mo=[[a.retinue||"base",moraleBase(a)+"+"]];
   if(ms)mo.push([ms.src+" Morale +"+ms.n,sg2(-ms.n)]);if(fat)mo.push(["Fatigue ×"+fat,sg2(FMo*fat)]);if(mp)mo.push([mp.src,sg2(mp.n)]);if(sd.adj.M)mo.push(["Duke adjust",sg2(sd.adj.M)]);
   T.push(tile(I.morale,"Morale",c.morale+"+",dsTip("Morale","Morale",mo.map(([n,v])=>n+" "+v).join("\n")+"\n= "+c.morale+"+"+(cap!=null?" (capped "+cap+"+)":"")),c.morale>=11?"Rout":"",c.morale>=11));}
  T.push(tile(stIcon("endurance",20),"End.",a.endurance||0,dsTip("Endurance","Endurance",""),"",false));
  if(a.fatigue)T.push(tile(stIcon("fatigue",20),"Fatigue",a.fatigue,dsTip("Fatigue Tokens","Fatigue Token"," From: "+(whyOf(a,"fatigue")||WHY_NONE).split("\n").join("\n From: ")),"",true));
  h+='<div class="ds-stats">'+T.join("")+'</div>';
  {const TI={init:I.initiative,strike:I.strike,save:I.save,parry:I.parry,recover:I.heal,morale:I.morale,endurance:stIcon("endurance",16)};
   // the Parry row also shows the enemy's part of the number (Unstoppable, Cavalry Charge), and a Parry +1 from the Equipped weapon
   const pw=(c.wpn&&c.wpn.tags||[]).filter(t=>t==="Parry +1").length,PX=c.canParry?(pw?[["Parry +"+pw,0,c.wName]]:[]).concat(c.parryParts.filter(x=>x[1]<0).map(([n,v])=>[n+" "+sg2(v),1,"enemy"])):[],
         px=PX.map(([l,bad,w])=>'<span class="kw tipk'+(bad?' pbad':'')+'" data-tipl="'+esc(w+"\n"+(glossLookup(l.replace(/ [−-]\d+$/,"")).def||""))+'">'+esc(l)+'</span>').join('');
   const tr=Object.keys(TI).filter(k=>RT[k]||(k==="parry"&&px)).map(k=>'<div class="ds-tr"><span class="ki">'+(TI[k]||'')+'</span><span class="dp-k">'+(RT[k]||[]).map(box).join('')+(k==="parry"?px:'')+'</span></div>').join('');
   if(tr)h+='<div class="ds-trs">'+tr+'</div>';}
  if(c.cell)h+='<div class="ds-mods"><span>Tactic: '+esc(fmtModLong(c.tmEff)+c.tmBlk.map(t=>' · '+t).join(''))+'</span></div>';
  // wargear: one card per item — base profile (before modifiers); the Equipped weapon first, the carried alternative dimmed
  const rw=(a.ranged&&a.ranged!=="None")?EQ.ranged[a.ranged]:null,mw=EQ.weapons[a.weapon]||null,ar=EQ.armors[a.armor]||{},
        sh=(a.shield&&a.shield!=="None")?EQ.shields[a.shield]:null,onR=c.eqX.mode==="ranged"&&!!rw,shown=new Set();
  const CHIP_GL={AP:["AP","AP"],Init:["Initiative","Initiative"],Save:["Save","Save"]},
        chip=(ic,lbl,v)=>v==null||v===""?'':'<span class="gs-c tipk"'+dsTip(CHIP_GL[lbl][0],CHIP_GL[lbl][1],"")+'>'+(ic?'<span class="gs-i">'+ic+'</span>':'<span class="gs-l">'+lbl+'</span>')+v+'</span>';
  const card=(n,nm,it,ap,ini,sv,on,fl,ex)=>{const tg=dispTags(it.tags,!!(EQ.ranged||{})[n]);(it.tags||[]).forEach(t=>shown.add(t));   // a bundle chip (Ranged) stands for its parts
    const kd=(EQ.ranged||{})[n]?"ranged":(EQ.shields||{})[n]?"shield":(EQ.armors||{})[n]?"armor":"melee",
          ex2=(RT[kd]||[]).concat(kd==="melee"||kd==="ranged"?(RT.weapon||[]):[]),
          // on its own card a rule drops the qualifier the card already states ("Deadly +2 (Ranged Weapons)" on the Crossbow → "Deadly +2")
          bx=x=>box(Object.assign({},x,{label:x.label.replace(new RegExp("\\s*\\((?:"+(kd==="ranged"?"Ranged":"Melee")+") Weapons?\\)$","i"),"")}));
    return '<div class="gc'+(on?'':' off')+'"'+(it.tier?' title="'+esc(it.tier_label||it.tier)+'"':'')+'>'+(SPR&&SPR.S["eq:"+n]?'<span class="gc-i">'+eqSVG(n,26)+'</span>':'')+
      '<div class="gc-b"><div class="gc-n">'+esc(nm)+(fl?'<span class="st">'+fl+'</span>':'')+(ex||'')+'</div>'+
      '<div class="gc-s">'+chip(I.ap,"AP",ap)+chip(I.initiative,"Init",ini)+chip(I.save,"Save",sv)+'</div>'+
      (tg.length||ex2.length?'<div class="gc-k">'+tg.map(t=>{shown.add(t);return kwc(t);}).join("")+ex2.map(bx).join("")+'</div>':'')+'</div></div>';};
  const wcard=(n,nm,it,on,fl)=>card(n,nm,it,String((it.ap||0)+(c.apOwn||0)),it.init?sg(it.init):"",null,on,fl),two=!!(rw&&mw&&!(onR&&a.weapon==="Farm Tools"));
  let g='';const w2n=g2h(a),w2=w2n?EQ.weapons[w2n]:null;
  if(r2n(a)){const e2=c.eqX.mode==="ranged"&&c.eqX.r2,n1=e2?a.ranged2:a.ranged,n2=e2?a.ranged:a.ranged2;   // Advanced Ranger: the Equipped Ranged Weapon first
    g+=wcard(n1,n1,EQ.ranged[n1],c.eqX.mode==="ranged","equipped")+wcard(n2,n2,EQ.ranged[n2],false,"carried");}
  else if(w2&&mw){const on2=c.eqX.mode==="2h",w2l=w2n+(g2hPair(a)?" ×2":"");                    // Guige Strap: the Equipped set first
    if(on2)g+=wcard(w2n,w2l,w2,true,"equipped")+wcard(a.weapon,a.weapon,mw,false,"carried");
    else g+=wcard(a.weapon,a.weapon+(c.dualW?" ×2":""),mw,true,"equipped")+wcard(w2n,w2l,w2,false,"carried");}
  else if(onR){g+=wcard(a.ranged,a.ranged,rw,true,two?"equipped":"");if(two)g+=wcard(a.weapon,a.weapon,mw,false,"carried");}
  else{if(mw)g+=wcard(a.weapon,a.weapon+(c.eqX.b2h?" (2H)":"")+(c.dualW?" ×2":""),c.eqX.b2h&&prof2h(a.weapon)?prof2h(a.weapon):mw,true,two?"equipped":"");if(rw)g+=wcard(a.ranged,a.ranged,rw,false,"carried");}
  if(sh)g+=card(a.shield,a.shield,sh,null,sh.init?sg(sh.init):"","+"+(sh.save_bonus||0),!(c.shOff||c.shDest),c.shOff?"off: 2H":"",
    B.id?'<label class="st"><input type="checkbox" class="bshd" data-x="'+X+'"'+(c.shDest?' checked':'')+'> destroyed</label>':'');
  if(a.armor!=="None")g+=card(a.armor||"Cloth",a.armor||"Cloth",ar,null,ar.init?sg(ar.init):"",ar.save!=null?ar.save+"+":"",true,"");
  h+='<div class="ds-gear">'+g+'</div>';
  // Special Rules: what changes no stat and no gear (loadout permissions, Tactic options) — one row per Monument path; open a row for the detail
  if((RT.special||[]).length){const grp={};RT.special.forEach(x=>{const g=x.from.map(pathOf).find(Boolean)||"";(grp[g]=grp[g]||[]).push(x);});
    const keys=Object.keys(grp).sort((x,y)=>(x?0:1)-(y?0:1)||(built.has(y)-built.has(x))||grp[y].length-grp[x].length||x.localeCompare(y)),
          pcol=g=>g&&R[g]&&holdCol(g),
          box0=x=>x.isKw?'<span class="kw tipk" data-tipl="'+esc([x.label,x.tip].filter(Boolean).join("\n"))+'">'+esc(x.label)+'</span>'
                       :'<span class="kw ds-fx tipk" data-tipl="'+esc([x.from.join(", "),x.tip].join("\n"))+'">'+esc(x.label)+'</span>',
          line=x=>'<div class="dp-i">'+(x.isKw?'<b>'+esc(x.label)+'</b> '+esc(x.tip.split("\n").pop()):esc(x.tip))+(x.from.length?' <span class="note">'+esc(x.from.join(", "))+'</span>':'')+'</div>';
    h+='<div class="ds-sec">Special Rules</div><div class="ds-path">'+keys.map(g=>{const fk="dp-"+X+"-"+(g||"other");
      return '<details class="dp-r" data-fold="'+esc(fk)+'"'+(BFOLD[fk]?' open':'')+(pcol(g)?' style="--pc:'+pcol(g)+'"':'')+'><summary><span class="dp-k">'+grp[g].map(box).join('')+'</span></summary>'+
        '<div class="dp-d">'+grp[g].map(line).join('')+'</div></details>';}).join('')+'</div>';}
  if((c.mtrig||[]).length)h+='<div class="ds-sec">Rules in play</div><ul class="ds-rules">'+c.mtrig.map(t=>{const i=t.indexOf(": ");
    return '<li>'+(i>0?'<b>'+esc(t.slice(0,i))+'</b> '+esc(t.slice(i+2)):esc(t))+'</li>';}).join('')+'</ul>';
  if(ADMIN&&BADJ[X]){
    const num=(f,val,lbl)=>'<span class="dctrl"><span class="note">'+lbl+'</span><button class="badj" data-x="'+X+'" data-f="'+f+'" data-d="-1">−</button><span class="dcv">'+val+'</span><button class="badj" data-x="'+X+'" data-f="'+f+'" data-d="1">+</button></span>';
    h+='<div class="ds-adj"><div class="dctrls">'+num("count",a.count||0,"retinues")+num("front",c.front,"front")+num("endurance",a.endurance||0,"end.")+num("fatigue",a.fatigue||0,"fatigue")+'</div>'+
      '<div class="dctrls"><span class="note">enemy/other effects:</span>'+num("adj.I",sd.adj.I,"I")+num("adj.TH",sd.adj.TH,"TH")+num("adj.TS",sd.adj.TS,"TS")+num("adj.M",sd.adj.M,"Morale")+num("adj.P",sd.adj.P||0,"Parry")+num("adj.R",sd.adj.R||0,"Recover")+'</div></div>';}
  return h+'</div>';
}
// Tactic picker (above the field): choose a Tactic to move your own line into it on this device, then Lock in to submit it
// with the Equipment choice. The other side's choice stays hidden until both are locked in.
let TAC_SEL={};
// Whose Tactic this device chooses now (Dec 31 2026, designer: one side at a time): your own, else the next side still to choose. Passing one
// device around, the second player's Tactics come up once the first has locked in, and nobody sees the first one's choice
let PICK_X="";
function pickDue(X){const B=battle(),sd=B[X],O=X==="A"?"B":"A",p=sd&&sd.kind!=="bandit"?pById(sd.pid):null;if(!B.id||!sd||(PICKS[X]||{}).picked)return false;
  if(sd.tmode)return true;if(sd.kind==="bandit")return !!(PICKS[O]||{}).picked;if(p&&aiOn(p))return false;return viewerSide()===X||!API.online;}
function pickSide(){const v=viewerSide(),due=["A","B"].filter(pickDue);if(due.includes(PICK_X))return PICK_X;if(due.includes(v))return v;return due[0]||(v==="B"?"B":"A");}
function pickShared(){return !API.online&&["A","B"].every(X=>{const sd=battle()[X],p=sd&&sd.kind!=="bandit"?pById(sd.pid):null;return !!p&&!aiOn(p);});}   // two people on one device
DO.pickside=el=>{PICK_X=el.dataset.x;TAC_OPEN=null;render();};
function tacEntryHTML(X){const B=battle(),sd=B[X]||{};if(!B.id||B.rev&&B.rev.sk===B.sk||(PICKS[X]||{}).picked)return "";const m=sd.tmode||"";
  return '<div class="bm-end"><span class="note">'+esc(sideNm(X))+': Tactic</span>'+[["",sd.kind==="bandit"?"bandit table":"player"],["manual","manual"],["random","random"]].map(([v,l])=>'<button class="btmode'+(m===v?' on':'')+'" data-x="'+X+'" data-m="'+v+'">'+l+'</button>').join("")+'</div>';}
function tacticPickHTML(X){
  const B=battle(),sd=B[X],c=sideCalc(X),v=viewerSide(),mine=v===X,O=X==="A"?"B":"A";if(!c)return "";const a=c.a;
  let h='<div class="btac-side" data-side="'+X+'">';
  const pk2=PICKS[X]||{},op=PICKS[O]||{};
  const due=["A","B"].filter(pickDue),lockB=B.id&&!pk2.picked&&(mine||!API.online||sd.tmode==="manual")&&sd.tmode!=="random"&&sd.kind!=="bandit"||sd.tmode==="manual"&&!pk2.picked;
  h+='<div class="btac-h">'+(due.length>1?due.map(Y=>'<button class="btac-who'+(Y===X?' on':'')+'" data-do="pickside" data-nav="1" data-x="'+Y+'">'+esc(sideNm(Y))+'</button>').join(""):'<b>'+esc(sideNm(X))+'</b>')+
    (pk2.picked?'<span class="badge earn">'+(pk2.tactic&&!pickShared()?esc(pk2.tactic)+' · ':'')+'locked in</span><span class="note">'+(op.picked?'':'waiting for '+esc(sideNm(O)))+'</span>':'<span class="note">'+(due.includes(X)?'choose a Tactic':'waiting')+'</span>')+
    (lockB?'<button class="btlock" data-x="'+X+'"'+(TAC_SEL[X]&&tacOK(X,TAC_SEL[X])?'':' disabled')+'>Lock in'+(TAC_SEL[X]?' '+esc(TAC_SEL[X]):'')+'</button>':'')+'</div>';
  const tmode=sd.tmode||"";                                   // "", "manual" or "random"
  if(B.id&&!(B.rev&&B.rev.sk===B.sk)&&!pk2.picked){
    if(tmode==="random")h+='<div style="margin-top:4px"><button class="btrand" data-x="'+X+'">roll random Tactic</button> <span class="note">'+esc(randomTacticPool(X).join(", "))+'</span></div>';
  }
  if(B.id&&sd.kind==="bandit"&&!tmode&&!(B.rev&&B.rev.sk===B.sk)){
    h+=op.picked&&!pk2.picked?'<div style="margin-top:4px"><button class="bbroll" data-x="'+X+'">roll bandit tactic (d'+(BAN.faces||10)+')</button></div>'
      :(pk2.picked?'':'<div class="note">Bandits roll their Tactic when the other side locks in.</div>');
  }
  else if(B.id&&(mine||!API.online||tmode==="manual")&&tmode!=="random"&&!(B.rev&&B.rev.sk===B.sk)&&!(pk2.picked&&pickShared())){
    {const eo_=eqOptions(X),cur=eqNow(X);
      if(eo_.opts.length>1||eo_.bastard)h+='<div style="margin-top:4px;display:flex;gap:6px;align-items:center"><span class="note">Equipment</span>'+
        (eo_.opts.length>1?'<select class="beq" data-x="'+X+'"'+(pk2.picked?' disabled':'')+'>'+eo_.opts.map(m=>'<option value="'+m+'"'+((cur.r2?"ranged2":cur.mode)===m?' selected':'')+'>'+(m==="ranged"?esc(a.ranged)+(rngShield(sd)?' + '+esc(a.shield):''):m==="ranged2"?esc(a.ranged2)+(rngShield(sd,a.ranged2)?' + '+esc(a.shield):''):m==="dual"?'Florentine: two '+esc(a.weapon):m==="2h"?(g2hPair(a)?'Florentine: two '+esc(a.weapon2h):esc(a.weapon2h)):esc(a.weapon||"melee")+(a.shield&&a.shield!=="None"?' + '+esc(a.shield):''))+'</option>').join('')+'</select>':'')+
        (eo_.bastard?'<select class="beqb" data-x="'+X+'"'+(pk2.picked?' disabled':'')+'><option value="1H"'+(cur.b2h?'':' selected')+'>1H</option><option value="2H"'+(cur.b2h?' selected':'')+'>2H</option></select>':'')+
        '<span class="note">submitted with your Tactic</span></div>';
      else if(eo_.one&&eo_.opts[0]==="ranged")h+='<div class="note" style="margin-top:4px">One-Shot: '+esc(a.ranged)+(rngShield(sd)?' + '+esc(a.shield):'')+' is Equipped this Skirmish.</div>';}
    if(sideCalc(O)&&sideCalc(O).outrider&&!pk2.picked)h+='<div class="note" style="color:var(--order)">Opponent has Outrider: pick first — your Tactic is shown to them.</div>';
    h+='<div class="tcards">'+BT.tactics.map(t=>{const ok=tacOK(X,t),on=pk2.tactic===t||(!pk2.picked&&TAC_SEL[X]===t);return '<button class="btac tcard'+(on?' on':'')+'" data-x="'+X+'" data-t="'+esc(t)+'"'+(ok&&!pk2.picked?'':' disabled'+(ok?'':' title="'+tacWhyNot(X,t)+'"'))+'>'+(ok?tacCardBody(X,t):'<b>'+esc(t)+'</b><div class="note">'+tacWhyNot(X,t)+'</div>')+'</button>';}).join('')+
      (!pk2.picked&&sideSwaps(X)?'<label class="note" title="'+esc(sideSwaps(X))+'"><input type="checkbox" class="bswap" data-x="'+X+'"'+(SWAP_SEL[X]?' checked':'')+'> swap Tactics with the opponent</label> ':'')+
      '</div>'+
      (tacAllowed(X)?'<div class="note">'+(tacAllowedT()?esc(bfTerrain().tile)+(tacAllowedW(X)?' + weapon':'')+' allows only: ':'Equipped weapon allows only: ')+tacAllowed(X).map(esc).join(", ")+'</div>':'')+((!pk2.picked&&tacPrintHTML(X))||tacDetailHTML(X,pk2.tactic||TAC_SEL[X]));
    if(mine&&c.outrider)h+='<div style="margin-top:4px"><button id="bpeek"'+(PEEK?' disabled':'')+'>Outrider: reveal opponent'+(op.picked?'':' (once they pick)')+'</button> <span class="note">'+(c.outEvery?'every Skirmish':'first Skirmish')+'</span></div>';
  }
  return h+'</div>';}
// ---- explainers: what a Tactic pairing does to both sides' numbers, and what the next roll is for ----
// whatIf(tA,tB): both sides' sideCalc as if those Tactics were revealed this Skirmish (B.rev swapped in and restored); memoised per render
const WHATIF=new Map();
function whatIf(tA,tB){const B=battle(),k=B.sk+"|"+tA+"|"+tB;if(WHATIF.has(k))return WHATIF.get(k);
  const had=Object.prototype.hasOwnProperty.call(B,"rev"),old=B.rev;let r;
  try{B.rev={sk:B.sk,A:tA,B:tB};r={A:sideCalc("A"),B:sideCalc("B"),cell:TMX[tA+"|"+tB]||null};}finally{if(had)B.rev=old;else delete B.rev;}
  WHATIF.set(k,r);return r;}
function recFx(sv){return (BT.deadlyMode==="set"&&!DHM?0:(sv.d||0))+(sv.pz||0);}   // Recover dice with a target of their own: Deadly and Poisoned wounds
// chance one Strike die from att becomes a casualty on def: hit, not Parried, not Saved, not Recovered (Deadly: Parry / Recover on a 10
// only, Save at the Deadly target); Cleave's chain of extra dice counted. An estimate for comparing Tactics, not a rule.
function woundChance(att,def){const F=BT.faces||10,FOC=BT.focusedThr||10,pge=t=>t>F?0:Math.max(0,Math.min(1,(F-t+1)/F));
  const through=dl=>(1-(def.canParry?pge(dl?(def.parryThrD||dpThr()):def.parryThr):0))*(1-pge(dl?def.deadlySave:def.save))*(1-(def.recThr!=null?(dl?(DHM?pge(def.recThr+DHM):BT.deadlyMode==="set"?0:pge(FOC)):pge(def.recThr)):0));
  let p=0;for(let v=1;v<=F;v++){if(att.toStrike>F||v<att.toStrike)continue;const crit=v>=att.critFloor,dl=att.hasDeadly&&crit;p+=through(dl)/F;
    if(att.hasCleave&&crit){const pc=pge(Math.max(att.toStrike,att.critFloor)),chain=1/(1-Math.min(pc,0.95));   // expected Cleave dice per Focused Strike
      for(let e=1;e<=F;e++)if(e>=att.toStrike)p+=chain*through(att.hasDeadly&&e>=att.critFloor)/F/F;}}
  return p;}
// one Tactic pairing from X's side: who strikes first, both targets, expected casualties each way
function tacPair(X,mine,theirs){const O=X==="A"?"B":"A",w=X==="A"?whatIf(mine,theirs):whatIf(theirs,mine),cx=w[X],co=w[O];if(!cx||!co)return null;
  const cell=w.cell?(X==="A"?w.cell:[w.cell[1],w.cell[0]]):null,ends=!!(cell&&(cell[0].end||cell[1].end)),none=!!(cell&&cell[0].no_combat);
  return {cx,co,ends,none,strain:!!(cell&&cell[0].strain),first:cx.I>co.I?"you":cx.I<co.I?"they":"together",
    deal:ends||none?0:cx.front*woundChance(cx,co),take:ends||none?0:co.front*woundChance(co,cx)};}
const tgtTxt=v=>v>(BT.faces||10)?"can't":v+"+";
// a Tactic's motifs in words, from the matrix: [key, label, +1 good for you / −1 bad / 0 neither]. Initiative is read against theirs.
const TAC_MOTIF=[["iU","Gain Initiative",1],["iD","Lose Initiative",-1],["iS","Initiative swings",0],["sU","Gain Strike",1],["sD","Lose Strike",-1],
  ["vU","Gain Save",1],["vD","Lose Save",-1],["fsU","Foe gains Strike",-1],["fsD","Foe loses Strike",1],["fvU","Foe gains Save",-1],["fvD","Foe loses Save",1],
  ["end","Ends the Battle",0],["str","Gain Strained",-1],["fstr","Foe gains Strained",1],["bl","Blunder",-1],["fbl","Foe Blunders",1],["none","No combat",0]];
function cellMotifs(mine,their){const k=[];if(!mine||!their)return k;
  if(mine.end){k.push("end");if(mine.strain)k.push("str");if(their.strain)k.push("fstr");return k;}if(mine.no_combat)return ["none"];
  const r=(mine.I||0)-(their.I||0);if(r>0)k.push("iU");if(r<0)k.push("iD");
  [["TH","s"],["TS","v"]].forEach(([f,p])=>{if(mine[f]>0)k.push(p+"U");if(mine[f]<0)k.push(p+"D");if(their[f]>0)k.push("f"+p+"U");if(their[f]<0)k.push("f"+p+"D");});
  if(mine.blunder)k.push("bl");if(their.blunder)k.push("fbl");return k;}
const motifChip=key=>{const m=TAC_MOTIF.find(x=>x[0]===key);return '<span class="tc-m" style="color:'+(m[2]>0?'var(--income)':m[2]<0?'var(--upkeep)':'var(--dim)')+'">'+esc(m[1])+'</span>';};
function tacCells(X,t,u){const c=TMX[X==="A"?t+"|"+u:u+"|"+t];return c?(X==="A"?c:[c[1],c[0]]):[null,null];}
function tacCardBody(X,t){const O=X==="A"?"B":"A",opp=BT.tactics.filter(u=>tacOK(O,u)),L=opp.map(u=>Object.assign({u},tacPair(X,t,u)||{})).filter(r=>r.cx);
  if(!L.length)return '<b>'+esc(t)+'</b>';
  // a motif shows when it comes up against about a third of the Tactics they could play; gain and lose of the same thing keep the larger
  const n={};opp.forEach(u=>cellMotifs(...tacCells(X,t,u)).forEach(k=>{n[k]=(n[k]||0)+1;}));const thr=Math.max(1,Math.round(opp.length/3)),on=k=>(n[k]||0)>=thr;
  [["iU","iD","iS"],["sU","sD"],["vU","vD"],["fsU","fsD"],["fvU","fvD"]].forEach(([u,d,s])=>{if(!on(u)||!on(d))return;
    if(n[u]>n[d])delete n[d];else if(n[d]>n[u])delete n[u];else{if(s)n[s]=n[u];delete n[u];delete n[d];}});
  const keys=TAC_MOTIF.map(m=>m[0]).filter(on).sort((a,b)=>{const g=k=>TAC_MOTIF.find(m=>m[0]===k)[2];return g(b)-g(a);});
  const fight=L.filter(r=>!r.ends&&!r.none),f1=v=>v.toFixed(1);
  let h='<b>'+esc(t)+'</b>'+((BT.tacticNotes||{})[t]?' <span class="note">'+esc(BT.tacticNotes[t])+'</span>':'')+'<div class="tc-l">'+keys.map(motifChip).join(' · ')+'</div>';
  if(!fight.length)return h;
  const best=fight.reduce((m,r)=>r.deal-r.take>m.deal-m.take?r:m),worst=fight.reduce((m,r)=>r.deal-r.take<m.deal-m.take?r:m);
  if(ADMIN){const avgD=fight.reduce((s,r)=>s+r.deal,0)/fight.length,avgT=fight.reduce((s,r)=>s+r.take,0)/fight.length,edge=avgD-avgT;
    h+='<div class="tc-l" style="color:'+(edge>0.05?'var(--income)':edge<-0.05?'var(--upkeep)':'var(--dim)')+'">≈ deal '+f1(avgD)+' · take '+f1(avgT)+'</div>';}
  return h+'<div class="tc-l note">best vs '+esc(best.u)+' · worst vs '+esc(worst.u)+'</div>';}
// the picked (or hovered-in) Tactic, against every Tactic they can play: where each number comes from
function tacDetailHTML(X,t){if(!t)return '<div class="note" style="margin-top:4px">Pick a card to see it against each Tactic they could play.</div>';
  const O=X==="A"?"B":"A",c0=sideCalc(X),opp=BT.tactics.filter(u=>tacOK(O,u)),f1=v=>v.toFixed(1),seen=(PICKS[O]||{}).tactic;
  // the number to roll after everything, coloured for you: green = better for you than the base, red = worse
  const col=g=>g>0?'var(--income)':g<0?'var(--upkeep)':'inherit';
  const dm=(L,eff,mine)=>'<td style="color:'+col((mine?1:-1)*(L[0][1]-Math.min(eff,(BT.faces||10)+1)))+'">'+tgtTxt(eff)+'</td>';
  const rows=opp.map(u=>{const r=tacPair(X,t,u);if(!r)return "";
    return '<tr'+(seen===u?' class="on"':'')+'><td>'+esc(u)+(seen===u?' <b>(their pick)</b>':'')+'</td><td>'+cellMotifs(...tacCells(X,t,u)).map(motifChip).join(' · ')+'</td>'+
      (r.ends||r.none?'<td colspan="'+(ADMIN?6:5)+'"></td>':
      '<td style="color:'+col(r.first==="you"?1:r.first==="they"?-1:0)+'">'+r.first+'</td>'+dm(r.cx.strikeParts,r.cx.toStrike,1)+dm(r.co.saveParts,r.co.save,0)+dm(r.co.strikeParts,r.co.toStrike,0)+dm(r.cx.saveParts,r.cx.save,1)+
      (ADMIN?'<td style="color:'+col(r.deal-r.take)+'">'+f1(r.deal)+' / '+f1(r.take)+'</td>':''))+'</tr>';}).join("");
  return '<div class="tc-detail"><div class="note"><b>'+esc(t)+'</b> with your '+esc(c0.rt&&c0.a.retinue||"")+' ×'+c0.front+' in front, '+esc(c0.wName)+', '+esc(c0.a.armor||"Cloth")+(c0.a.shield&&c0.a.shield!=="None"&&!c0.shOff?' + '+esc(c0.a.shield):'')+'</div>'+
    '<table class="dtable" style="font-size:11px;margin-top:4px"><thead><tr><th>If they play</th><th>What happens</th><th>First</th><th>Your Strike</th><th>Their Save</th><th>Their Strike</th><th>Your Save</th>'+(ADMIN?'<th>≈ deal / take</th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';}
// ---- the open card (Dec 31 2026, designer): a clicked Tactic opens as its printed card (tactic_cards.py) in the place of the table under the picker; a click elsewhere brings the table back ----
// The rows are worked out for these two Armies: a modifier that a side's gear ignores is struck through, and a side that would Blunder says so.
let TAC_OPEN=null;   // {id, sk, X, t, fresh}: this device only
const TCP_F=[["I","Initiative"],["TH","Strike"],["TS","Save"]];
function tcpSide(c,base,m){                                    // one side of a pairing: its lines, their colour, its worth
  if(m.end)return {L:["Battle ends"].concat(m.strain?["gain Strained"]:[]),k:"end",v:0};if(m.no_combat)return {L:["No combat"],k:"dim",v:0};
  const L=[],e=c.tmEff,off=(t,why)=>'<s title="'+esc(why)+'">'+t+'</s>';
  TCP_F.forEach(([f,n])=>{const v=m[f]||0;if(v)L.push((e[f]||0)===v?n+" "+sgnD(v):off(n+" "+sgnD(v),c.tmBlk.join("; ")));});
  if(c.blunder)L.push("Blunder");else if(m.blunder)L.push(off("Blunder","Immune Blunder"));if(m.strain)L.push("gain Strained");
  const v=TCP_F.reduce((q,[f])=>q+(e[f]||0),0)-5*(c.blunder&&(m.blunder||!base.blunder)?1:0);
  return {L:L.length?L:["—"],k:!L.length?"dim":v>0?"good":v<0?"bad":"",v};}
function tcpNotes(t){const T=TREF.tactical||{},C=DATA.rulesConst||{},no=[],L=[],F=/may only play ([^.]+)/i.exec(String((T.Forest||{}).effect||""));   // where the Tactic can't be played, as tacOK reads it
  if(t==="Fall Back"){if(FB_LATE)no.push("in the first Skirmish");if(/can't play Fall Back/i.test(String((T.Hill||{}).effect||"")))no.push("on a Hill");}
  else if(F&&!F[1].includes(t))no.push("in a Forest");
  if(no.length)L.push("Not "+no.join(" or "));if(C.WEDGE&&t===C.CHARGE_TACTIC)L.push(C.WEDGE+" needs this Tactic");return L;}
function tacPrintHTML(X){const B=battle(),o=TAC_OPEN;if(!o||o.X!==X||o.id!==B.id||o.sk!==B.sk||TAC_SEL[X]!==o.t||!tacOK(X,o.t))return "";
  const O=X==="A"?"B":"A",b1=sideCalc(X),b2=sideCalc(O),seen=(PICKS[O]||{}).tactic,p=sideArmy(B[X]).p;if(!b1||!b2)return "";
  const td=q=>'<td class="'+q.k+'">'+q.L.join("<br>")+'</td>';
  const rows=BT.tactics.map(u=>{const r=tacPair(X,o.t,u),[m,w]=tacCells(X,o.t,u);if(!r||!m)return "";const a=tcpSide(r.cx,b1,m),z=tcpSide(r.co,b2,w),v=m.end||m.no_combat?0:a.v-z.v,ok=tacOK(O,u);
    return '<tr class="'+(ok?'':'no')+(seen===u?' on':'')+'"'+(ok?'':' title="'+esc(tacWhyNot(O,u))+'"')+' style="--tc:'+(v>0?'63,122,53':v<0?'158,43,37':'138,128,114')+','+(v?Math.min(.24,.1+.05*Math.abs(v)):.08).toFixed(2)+'"><th>'+esc(u)+'</th>'+td(a)+td(z)+'</tr>';}).join("");
  const fr=o.fresh;o.fresh=false;
  return '<div class="tcp'+(fr?' in':'')+'" data-x="'+X+'" data-t="'+esc(o.t)+'"><div class="tcp-h"><b>'+esc(o.t)+'</b><span>'+esc(p?p.name:"Bandits")+'</span></div><div class="tcp-n">'+esc((BT.tacticNotes||{})[o.t]||"")+'</div>'+
    '<table><thead><tr><th>If they play</th><th>you gain</th><th>they gain</th></tr></thead><tbody>'+rows+'</tbody></table>'+tcpNotes(o.t).map(n=>'<div class="tcp-f">'+esc(n)+'</div>').join("")+'</div>';}
function tcpFold(){TAC_OPEN=null;document.querySelectorAll(".tcp").forEach(e=>{e.outerHTML=tacDetailHTML(e.dataset.x,TAC_SEL[e.dataset.x]);});}
document.addEventListener("click",e=>{if(TAC_OPEN&&e.target instanceof Element&&!e.target.closest(".tcp,.btac"))tcpFold();});
// the next roll for side X, in words: what is rolled, with which gear, the number needed and why, and what a 10 does
function rollGuideHTML(X){const B=battle(),fl=bFlow(),c=sideCalc(X);if(!c||!B.dice||!B.id)return "";const O=X==="A"?"B":"A",co=sideCalc(O),F=BT.faces||10,FOC=BT.focusedThr||10;
  // the same steps the buttons offer: a step the flow allows but this side can't take (no Dual Wield, Parry, Recover …) is skipped
  const can=fl?fl.can[X]:{},sv=(B.sv||{})[X],T=BT.panicThreshold||5,pn=(B[X].cas||0)+(c.enduring?0:(B[X].rcv||0)),
    has={strike:1,cleave:1,dual:0,parry:c.canParry,rip:ripN(X)>0,save:1,recover:c.recThr!=null&&sv&&sv.sk===B.sk&&(sv.n+recFx(sv))>0,panic:!c.immunePanic&&pn>=T,brk:1},
    k=["strike","cleave","dual","parry","rip","save","recover","panic","brk"].find(f=>can[f]&&has[f]);if(!k)return "";
  // parts are [label, change to the target]; on the dice that is the opposite sign (Tactic +1 to Strike = each die +1)
  const dmods=(L,eff)=>{const base=L[0][1],m=base-eff,ls=L.slice(1).filter(([,v])=>v).map(([n,v])=>esc(n)+' '+sgnD(-v)),cap=L.slice(1).filter(([,v])=>!v).map(([n])=>esc(n)),
      sum=-L.slice(1).reduce((a,[,v])=>a+v,0);return {base,m,txt:(ls.length?ls.join(' · '):'no modifiers')+(cap.length?' · '+cap.join(' · '):'')+(sum!==m&&!cap.length?' · limited to '+sgnD(m):'')};};
  const ic=incoming(X),inc=ic.n+ic.d;let h="";
  if(k==="cleave"){const sm=dmods(c.strikeParts,c.toStrike),fl=trigTxt(c.critFloor);
    h='<b>Cleave</b> — roll '+cleaveN(X)+' Strike '+(cleaveN(X)===1?'die':'dice')+'. Each <b>'+sm.base+'+</b> (each die <b>'+sgnD(sm.m)+'</b>) is another hit'+(c.hasDeadly?' (Deadly on '+fl+')':'')+
      '; each '+fl+' also earns another Cleave die.';}
  else if(k==="strike"||k==="dual"){const tens=[];
    if(c.hasDeadly)tens.push('<b>Deadly</b> — their Save die for that hit gets '+sgnD(-(BT.deadlyAp??5)));
    if(c.hasCleave)tens.push('<b>Cleave</b> — roll another Strike die (and again on each '+trigTxt(c.critFloor)+' Cleave)');if(c.hasDestroy)tens.push('<b>Destroy Shield</b> — their shield is broken for the rest of the Battle');
    const ap=(c.wpn.ap||0);
    const sm=dmods(c.strikeParts,c.toStrike);
    h='<b>Strike</b> — roll '+(k==="dual"?((B.strk||{})[X]||{}).miss+' re-roll dice (Dual Wield)':c.front+' dice, one per '+esc(c.a.retinue||"Retinue")+' in your front line')+'. '+esc(c.a.retinue||"Your Retinue")+' hit on <b>'+sm.base+'+</b>, each die <b>'+sgnD(sm.m)+'</b>'+(c.toStrike>F?" — it can't hit":'')+'.'+
      '<div class="note">Modifiers: '+sm.txt+'.</div>'+
      '<div class="note">Your '+esc(c.wName)+': '+(ap?'AP '+sgnD(ap)+' — each of their Save dice '+sgnD(ap):'no AP')+(c.wpn.init?' · Initiative '+sgnD(c.wpn.init):'')+'.</div>'+
      '<div class="note">'+'Unmodified '+trigTxt(c.critFloor)+': '+(tens.length?tens.join('; '):'just a hit — your '+esc(c.wName)+' has no effect on it')+'.</div>';}
  else if(k==="parry"||k==="rip"){h='<b>Parry</b> — roll one die per hit coming at you ('+(k==="rip"?ripN(X):inc)+'). Each <b>'+tgtTxt(c.parryThr)+'</b> turns a hit aside'+(ic.d?(c.parryThrD>(BT.faces||10)?'; Deadly hits can\'t be Parried':'; Deadly hits on '+trigTxt(c.parryThrD)):'')+'.'+
      (c.dualW?' Dual Wield (Florentine): your Parry is never worse than '+FLOR_PARRY+'+, Deadly hits too.':'')+
      (c.riposte?'<div class="note">'+'Unmodified '+trigTxt(ripThr(c.ripP))+': <b>Riposte</b> — you strike back once with your '+esc(c.a.weapon||"melee weapon")+'.</div>':'');}
  else if(k==="save"){const vm=dmods(c.saveParts,c.save);h='<b>Save</b> — roll one die per hit that got through ('+inc+'). Your '+esc(c.a.armor||"Cloth")+' saves on <b>'+vm.base+'+</b>, each die <b>'+sgnD(vm.m)+'</b>'+(c.save>F?" — it can't save":'')+'; every failed Save is a casualty.'+
      '<div class="note">Modifiers: '+vm.txt+'.'+(ic.d?' Deadly hits ('+ic.d+'): each die '+sgnD(vm.base-c.deadlySave)+'.':'')+'</div>'+
      '<div class="note">10s: '+(c.poisoned?'<b>fail</b> — their weapon is Poisoned':'just a Save')+'.</div>';}
  else if(k==="recover")h='<b>Recover</b> — each failed Save gets one more die: <b>'+tgtTxt(c.recThr)+'</b> and that '+esc(c.a.retinue||"Retinue")+' is back on its feet'+(c.enduring?'':' (it still counts toward Panic)')+'.'+(DHM&&sv&&sv.d?' Deadly wounds ('+sv.d+'): each die '+sgnD(-DHM)+'.':'');
  else h='<b>'+(k==="panic"?'Panic':'Break')+' check</b> — roll '+(BT.moraleDiceMax||5)+' dice; each below <b>'+c.morale+'</b> costs a '+esc(c.a.retinue||"Retinue")+'.'+
      (k==="panic"?'<div class="note">Rolled because this Skirmish\'s casualties reached '+(BT.panicThreshold||5)+'.</div>':'<div class="note">Rolled because Endurance hit 0.</div>');
  return '<div class="roll-guide"><span class="rg-k">next</span> '+h+'</div>';}
// ---- battle chronicle: BATTLE_NARRATION lines filled from what just happened (B.narr), read under the battlefield ----
const NARR=BT.narration||{};
function narrPl(r){const P=NARR.plural||{};return P[r]||(r?String(r).toLowerCase()+(/s$/i.test(r)?"":"s"):"troops");}
function narrDisp(n){return n&&window.dispName?dispName(n):(n||"");}
function narrate(key,X,vals){const L=NARR[key];if(!L||!L.length)return;const B=battle(),O=X==="A"?"B":"A",c=sideCalc(X)||{},co=sideCalc(O)||{},a=c.a||{},ea=co.a||{};
  const v=Object.assign({side:sideNm(X),foe:sideNm(O),troops:narrPl(a.retinue),foe_troops:narrPl(ea.retinue),weapon:narrDisp(c.wName),armor:narrDisp(a.armor&&a.armor!=="None"?a.armor:"Cloth"),
    foe_weapon:narrDisp(co.wName),foe_armor:narrDisp(ea.armor&&ea.armor!=="None"?ea.armor:"Cloth"),sk:B.sk},vals||{});
  const t=L[((B.narr||[]).length*7+key.length)%L.length].replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?String(v[k]):m);
  B.narr=(B.narr||[]).concat([{sk:B.sk,X,t}]).slice(-150);}
// after a roll: remember its base (the number to roll before modifiers) and tell it
function rollMeta(X,c){const B=battle(),R=(B.rolls||{})[X];if(!R||R.base!=null)return;
  R.base=R.kind==="Strike"?c.strikeParts[0][1]:R.kind==="Save"?c.saveParts[0][1]:R.kind==="Parry"?(BT.parryBase||8):R.target;
  const d2=R.dl2||[],n=R.dice.length+(R.dl?R.dl.dice.length:0)+d2.reduce((x,g)=>x+g.dice.length,0),succ=R.succ+(R.dl?R.dl.succ:0)+d2.reduce((x,g)=>x+g.succ,0),
    need=R.target>(BT.faces||10)?"the impossible":R.base+"+",mod=R.base===R.target?"no modifier":sgnD(R.base-R.target)+" each";
  if(R.kind==="Strike"&&R.cleave)return;
  if((R.kind==="Save"||R.kind==="Parry")&&!n)return;   // nothing got through: the Strike line already says so (no "saves all 0")
  if(R.kind==="Strike"){const q=n?succ/n:0;narrate(!succ?"strike_none":q>=0.6?"strike_high":q>=0.35?"strike_mid":"strike_low",X,{n,hits:succ,need,mod});
    const f=[c.hasDeadly&&"Deadly",c.hasCleave&&"Cleave",c.hasDestroy&&"Destroy Shield"].filter(Boolean);if(R.nat10&&f.length)narrate("strike_tens",X,{tens:R.nat10,focus:f.join(", ")});}
  else if(R.kind==="Parry"){narrate(c.canParry?"parry":"parry_none",X,{n,saved:succ});if(R.nat10&&c.riposte)narrate("riposte",X,{tens:R.nat10});}
  else if(R.kind==="Save")narrate(R.cas===0?"save_none":succ>=R.cas?"save_good":"save_bad",X,{n,saved:succ,lost:R.cas});
  else if(R.kind==="Recover")narrate("recover",X,{saved:succ});
  else if(R.kind==="Break")narrate("break",X,{lost:R.cas});
  else narrate(n-succ?"panic_lose":"panic_hold",X,{lost:n-succ});}
function chronicleHTML(){const B=battle(),L=B.narr||[];if(!L.length)return "";let sk=null;
  return '<details class="bchron" open><summary><b>Chronicle</b> <span class="note">'+L.length+' lines</span></summary><div class="bchron-b">'+
    L.map(x=>(x.sk!==sk?'<div class="bchron-sk">Skirmish '+(sk=x.sk)+'</div>':'')+'<p style="--pc:'+(((sideArmy(B[x.X])||{}).p||{}).color||"#888")+'">'+esc(x.t)+'</p>').join("")+'</div></details>';}
function sideHTML(X){
  const B=battle(),sd=B[X],c=sideCalc(X),v=viewerSide(),mine=v===X,O=X==="A"?"B":"A";
  if((B.id||B.qid)&&c)return '<div class="tot bside" data-side="'+X+'">'+datasheetHTML(X,c,sd.kind==="bandit"?null:pById(sd.pid))+(sd.kind==="bandit"?'':onceRulesHTML(pById(sd.pid),["battle"],"Battle permissions",true))+'</div>';   // who fights is settled: no choosers (Dec 31 2026)
  let h='<div class="tot bside" data-side="'+X+'"><div class="bs-h">Side '+X+(X==="A"?' <span class="note">attacker</span>':'')+'</div>'+
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><select class="bsel" data-x="'+X+'" data-f="pid"><option value="">player…</option>'+
    D.players.map(p=>'<option value="'+p.id+'"'+(sd.kind!=="bandit"&&String(p.id)===String(sd.pid)?' selected':'')+'>'+esc(p.name)+'</option>').join('')+
    Object.keys(mapState().camps).map(k=>{const cp=mapState().camps[k];return '<option value="bandit:'+k+'"'+(sd.kind==="bandit"&&sd.camp===k?' selected':'')+'>☠ Bandit '+(banArmyAt(cp.n)?'Army':'Camp')+' @ '+k+' ('+cp.n+')</option>';}).join('')+'</select>';
  if(sd.kind==="bandit"){const {a}=sideArmy(sd),era=a?banditEra(a):currentEra(),lo=banLO()[era]||{};
    h+=a?'<select class="bera" data-x="'+X+'">'+Object.keys(ERAS).map(e=>'<option value="'+esc(e)+'"'+(era===e?' selected':'')+'>'+esc(e)+(e===currentEra()?' (current)':'')+'</option>').join('')+'</select></div>'+
      '<div class="note">Armed for '+esc(era)+': '+esc((banEquip()[era])||'—')+' → '+esc([a.retinue,a.weapon,a.armor,a.shield].filter(x=>x&&x!=="None").join(', '))+
      ((lo.unmatched||[]).length?' <span style="color:var(--upkeep)">· not found in equipment data: '+esc(lo.unmatched.join(', '))+'</span>':'')+'</div>':'<div class="note">camp removed from map</div>';
    if(!c)return h+'</div>';}
  const pl=sd.kind==="bandit"?null:D.players.find(p=>String(p.id)===String(sd.pid));
  if(sd.kind!=="bandit")h+='<select class="bsel" data-x="'+X+'" data-f="aid"><option value="">army…</option>'+(pl?(pl.board.armies||[]).map(a=>'<option value="'+a.id+'"'+(String(a.id)===String(sd.aid)?' selected':'')+'>'+esc(a.label||("Army "+a.id))+' — '+esc(a.retinue||"")+' ×'+(a.count||0)+'</option>').join('')+
      garrisonsOf(pl).map(g=>'<option value="g:'+g.sid+'"'+(String(sd.aid)==="g:"+g.sid?' selected':'')+'>'+esc(g.label)+' — '+esc(g.retinue||"")+' ×'+(g.count||0)+'</option>').join(''):'')+'</select></div>';
  if(!c)return h+battleSprites(sd,pl)+'<div class="note">Pick a player and one of their armies.</div></div>';
  const a=c.a;
  h+=datasheetHTML(X,c,pl);
  if(pl)h+=onceRulesHTML(pl,["battle"],"Battle permissions",true);   // standing "may" rows for Battles (70_rules.js onceWhere)
  return h+'</div>';
}
// an army's name for the Battle view: its label, else its player's name; Bandits; else Side A / B
// Fortified Church: the side is its owner's Garrison and the owner has "Garrisons gain Immune Fatigue"
function fatigueImmune(X){const sa=sideArmy(battle()[X]||{});return !!(sa.garrison&&sa.p&&srcHas(sa.p.board,"immune_fatigue_garrison"));}
// a side destroyed or Routed before the Break checks (designer, Dec 31 2026): the Battle is won, so the other side takes no Break check and
// gains no Fatigue token. Break checks are simultaneous: a side that falls to its own doesn't spare the other
function outBefore(X){const B=battle(),c=sideCalc(X);if(!B.id||!c||((B.brk||{})[X]||{}).sk===B.sk)return false;
  return (c.a.count||0)<=0||!!(c.a.retinue&&isRouted(c.a))||((B.pnk||{})[X]===B.sk&&c.morale>=(BT.routThr||11));}
// a side whose Endurance reaches 0 at the end of this Skirmish (Fatigued: Break check, then a Fatigue token)
function fatiguesNow(X){const B=battle(),c=sideCalc(X);if(!B.id||!c||fatigueImmune(X)||outBefore(X==="A"?"B":"A"))return false;const cell=B.rev&&B.rev.sk===B.sk?TMX[B.rev.A+"|"+B.rev.B]:null,
  tm=cell?cell[X==="A"?0:1]:null;return Math.max(0,(c.a.endurance||0)-(endLoss(c,tm)?1:0))===0;}
// loses 1 Endurance at the end of this Skirmish: not when the Tactic pairing says so, nor in the first Skirmish with Drilled (Ministry)
function endLoss(c,tm){return (!tm||tm.endurance_loss!==false)&&!(c&&c.drilled&&(battle().sk||1)===1);}
function sideNm(X){const B=battle(),sd=B[X]||{};if(sd.kind==="bandit")return "Bandits";const sa=sideArmy(sd),a=sa.a;return (a&&a.label)||(sa.p&&sa.p.name)||("Side "+X);}
// Skirmish flow (rules: Initiative, Strike, Defend, Panic check) while dice are emulated: what each side may roll now.
// The higher Initiative Strikes first; the defender Parries (if able), Saves, Recovers (if able); the Striker answers any Riposte;
// casualties leave the field before the other side Strikes back. On a tie both Strike and casualties wait until both have fought.
// The Panic check comes once both sides have fought. The Duke can roll out of order.
// Fear (Dec 19 2026, designer; Sacred Preceptory "While a Sacred War is active, gain Fear"): side X's player holds it and is in a
// Sacred War now; the enemy side takes a Fear check at the start of the first Skirmish, before any Strikes (not its Panic check)
function sideFear(X){const sd=battle()[X];if(!sd||sd.kind==="bandit"||sd.pid==null)return false;const p=pById(sd.pid);
  return !!p&&srcHas(p.board,"fear_sacred")&&D.players.some(q=>!sameP(q,p)&&effPair(p.id,q.id).war&&effPair(p.id,q.id).sacredWar);}
function bFlow(){const B=battle(),sk=B.sk,C={A:sideCalc("A"),B:sideCalc("B")};
  if(!B.id||!B.dice||!C.A||!C.B||!(B.rev&&B.rev.sk===sk))return null;
  const O=X=>X==="A"?"B":"A",cell=TMX[B.rev.A+"|"+B.rev.B]||[{},{}],nc=!!(cell[0].no_combat||cell[1].no_combat);
  const on=(o,X)=>!!(o&&o[X]&&o[X].sk===sk),struck=X=>on(B.strk,X)&&!cleaveN(X),parried=X=>on(B.par,X),saved=X=>(B.svd||{})[X]===sk,pend=X=>pendCas(X);
  const able=X=>(C[X].a.count||0)>0&&C[X].front>0,inc=X=>{const i=incoming(X);return i.n+i.d;};
  const recDue=X=>{const sv=(B.sv||{})[X];return !!sv&&sv.sk===sk&&C[X].recThr!=null&&(sv.n+recFx(sv))>0;};
  const defDone=X=>struck(O(X))&&(saved(X)||inc(X)===0)&&!recDue(X)&&!ripN(O(X));        // X's defence against the other side's Strike
  const tie=C.A.I===C.B.I,first=tie?null:(C.A.I>C.B.I?"A":"B"),second=first&&O(first);
  const T=BT.panicThreshold||5,pn=X=>{const sd=B[X];return (sd.cas||0)+(C[X].enduring?0:(sd.rcv||0));};
  const panicDue=X=>able(X)&&!C[X].immunePanic&&pn(X)>=T&&(B.pnk||{})[X]!==sk;
  // Fear check: first Skirmish, before any Strikes; Strikes wait until it is rolled and its casualties are off
  const fearDue=X=>sk===1&&able(X)&&sideFear(O(X))&&(B.fearChk||{})[X]!==sk,FD=["A","B"].filter(fearDue),
    pre=sk===1&&!on(B.strk,"A")&&!on(B.strk,"B")&&(FD.length>0||pend("A")>0||pend("B")>0);
  // instant Panic: the side struck first takes its Panic check as soon as its defence is done and casualties are off,
  // before it Strikes back; a check at Rout Morale means it doesn't Strike back. One Panic check per Skirmish.
  const inst=instantPanic()&&!tie&&!nc,hitNow=X=>inst&&X===second&&struck(first)&&defDone(X)&&!pend(X)&&!pend(first),
    routNow=X=>inst&&X===second&&(B.pnk||{})[X]===sk&&C[X].morale>=(BT.routThr||11);
  const done1=X=>!able(X)||routNow(X)||(struck(X)&&defDone(O(X)));                         // X has fought (or can't)
  const fought=nc||(done1("A")&&done1("B")&&(tie||(!pend("A")&&!pend("B"))));
  const can={A:{},B:{}};
  ["A","B"].forEach(X=>{const o=O(X),k=can[X];
    k.strike=!nc&&!on(B.strk,X)&&able(X)&&(tie||X===first||(struck(first)&&defDone(X)&&!pend(X)&&!pend(first)))&&!(X===second&&inst&&(panicDue(X)||routNow(X)))&&!pre;k.fear=fearDue(X);
    k.cleave=cleaveN(X)>0;k.dual=struck(X)&&!parried(o)&&!saved(o);
    k.parry=struck(o)&&C[X].canParry&&!parried(X)&&!saved(X)&&inc(X)>0;
    k.save=struck(o)&&!saved(X)&&inc(X)>0&&(!C[X].canParry||parried(X));
    k.recover=recDue(X);k.rip=ripN(X)>0;
    k.apply=pend(X)>0&&!k.rip&&!k.parry&&!k.save&&!k.recover&&(!tie||pre||(done1("A")&&done1("B")));
    k.panic=(fought||hitNow(X))&&panicDue(X);k.panicLater=!fought&&!C[X].immunePanic&&pn(X)>T;});
  const P=["A","B"].filter(panicDue),brkDue=X=>able(X)&&!routNow(X)&&!isRouted(C[X].a)&&fatiguesNow(X)&&(B.brk||{})[X]?.sk!==sk;
  ["A","B"].forEach(X=>{can[X].brk=fought&&!P.length&&!pend("A")&&!pend("B")&&brkDue(X);});
  const BR=["A","B"].filter(X=>can[X].brk),done=fought&&!P.length&&!pend("A")&&!pend("B")&&!BR.length;
  // what is due next, in words
  const nm=X=>'<b>'+esc(sideNm(X))+'</b>';let msg="";
  if(nc)msg="No combat this Skirmish";
  else if(FD.length)msg="Fear check: "+FD.map(nm).join(", ");
  else{const ord=tie?["A","B"]:[first,second];
    for(const X of ord){const k=can[X],ko=can[O(X)];
      if(k.strike){msg=nm(X)+(tie?" and "+nm(O(X))+" Strike":X===first?" Strikes first":" Strikes back");break;}
      if(k.cleave){msg=nm(X)+" rolls Cleave";break;}
      if(ko.parry||ko.save||ko.recover){msg=nm(O(X))+" defends: "+(ko.parry?"Parry":ko.save?"Save":"Recover");break;}
      if(k.rip){msg=nm(X)+" answers the Riposte";break;}
      if(can.A.apply||can.B.apply){msg="Apply casualties: "+["A","B"].filter(Y=>can[Y].apply).map(nm).join(", ");break;}}
    if(!msg&&P.length)msg="Panic check: "+P.map(nm).join(", ");
    if(!msg&&BR.length)msg="Break check (Endurance 0): "+BR.map(nm).join(", ");
    if(!msg&&(can.A.apply||can.B.apply))msg="Apply casualties: "+["A","B"].filter(Y=>can[Y].apply).map(nm).join(", ");}
  if(!msg&&done)msg="Skirmish resolved";
  return {can,done,fought,nc,tie,first,inst,msg};}
// rule (Nov 10 2026): the side struck first takes its Panic check the moment it reaches the threshold, before it Strikes back
function instantPanic(){return true;}
// roll / casualty buttons for one side, in the command bar above the field once both Tactics are revealed
function actionsHTML(X){
  const B=battle(),sd=B[X],c=sideCalc(X),O=X==="A"?"B":"A";if(!c)return "";const a=c.a,fl=bFlow(),k=fl&&!ADMIN?fl.can[X]:null;
  const g=(f,req)=>(k&&!k[f]?' disabled':'')+'',cls=f=>'broll'+(fl&&fl.can[X][f]?' go':'');
  let h='<div class="btac-side" data-side="'+X+'"><div class="btac-h"><b>'+esc(sideNm(X))+'</b></div>';
  if(B.dice&&B.id){
    const ic=incoming(X),inc=ic.n+ic.d,T=BT.panicThreshold||5,pn=(sd.cas||0)+(c.enduring?0:(sd.rcv||0));
    h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:8px">'+
      '<button class="'+cls("strike")+'" data-x="'+X+'" data-k="Strike"'+g("strike")+'>Strike ×'+c.front+'</button>'+
      (cleaveN(X)?'<button class="'+cls("cleave")+'" data-x="'+X+'" data-k="Cleave"'+g("cleave")+'>Cleave ×'+cleaveN(X)+'</button>':'')+
      
      (c.canParry?'<button class="'+cls("parry")+'" data-x="'+X+'" data-k="Parry"'+g("parry")+'>Parry ×'+inc+'</button>':'')+
      '<button class="'+cls("save")+'" data-x="'+X+'" data-k="Save"'+g("save")+'>Save ×'+inc+(ic.d?' ('+ic.d+' Deadly)':'')+'</button>'+
      (ripN(X)?(c.canParry?'<button class="'+cls("rip")+'" data-x="'+X+'" data-k="RipParry">Parry Riposte ×'+ripN(X)+'</button>':'')+'<button class="'+cls("rip")+'" data-x="'+X+'" data-k="RipSave">Save vs Riposte ×'+ripN(X)+'</button>':'')+
      ((sv=>{const fx=sv?recFx(sv):0;return sv&&sv.sk===B.sk&&(sv.n+fx)&&c.recThr!=null?'<button class="'+cls("recover")+'" data-x="'+X+'" data-k="Recover">Recover ×'+(sv.n+fx)+(fx?DHM?[[sv.d,'Deadly on '+tgtTxt(c.recThr+DHM)],[sv.pz,'Poisoned on '+pzThr()+'+']].filter(x=>x[0]).map(x=>' ('+x[0]+' '+x[1]+')').join(''):' ('+fx+' on '+(BT.focusedThr||10)+' only)':'')+'</button>':'';})((B.sv||{})[X]))+
      (!c.immunePanic&&pn>=T?'<button class="'+cls("panic")+'" data-x="'+X+'" data-k="Morale"'+g("panic")+'>Panic check ×'+(BT.moraleDiceMax||5)+'</button>':'')+
      (fatiguesNow(X)&&!((B.brk||{})[X]&&B.brk[X].sk===B.sk)?'<button class="'+cls("brk")+'" data-x="'+X+'" data-k="Break"'+g("brk")+'>Break check ×'+(BT.moraleDiceMax||5)+'</button>':'')+
      '<input type="number" min="0" value="'+inc+'" class="bn" data-x="'+X+'" style="width:52px" title="dice count override for Parry/Save">'+
      '</div>'+((g_,r_)=>g_||r_?'<details class="bdice"><summary class="note">dice detail</summary>'+g_+r_+'</details>':'')(rollGuideHTML(X),rollHTML(X));   // the Skirmish log above reads easier; the dice stay one click away
  }
  h+='<div style="display:flex;gap:4px;align-items:center;margin-top:6px"><span class="note">casualties</span><input type="number" min="0" value="'+pendCas(X)+'" class="bcas" data-x="'+X+'" style="width:52px"><button class="bcasgo'+(fl&&fl.can[X].apply?' go':'')+'" data-x="'+X+'"'+(k&&!k.apply?' disabled':'')+'>apply</button>'+
    (()=>{const cc=sideCalc(X)||{},rc=cc.enduring?0:(sd.rcv||0),pn=(sd.cas||0)+rc,imP=!!cc.immunePanic;   // Enduring: Recovered Strikes don't count
      return '<span class="note">this Skirmish: '+(sd.cas||0)+(sd.rcv?(cc.enduring?' ('+sd.rcv+' Recovered, '+(tokText("Enduring")==="Enduring"?'Enduring: ':'')+'not counted)':' + '+sd.rcv+' Recovered = '+pn)+' for Panic':'')+(imP?' · Immune Panic':'')+((!imP&&BT.panicThreshold&&pn>=BT.panicThreshold)?' — <b style="color:var(--upkeep)">Panic check '+((fl&&fl.inst&&fl.first&&fl.first!==X)?'before it Strikes back':'after both sides Strike')+'</b>':'')+'</span>';})()+'</div>';
  // Endurance reaching 0 this Skirmish → Break check (rolled after the Panic checks) + Fatigue token at End Skirmish
  if(B.id&&fatiguesNow(X)){const e=a.endurance||0,bd=(B.brk||{})[X],rolled=bd&&bd.sk===B.sk;
    h+='<div class="note" style="margin-top:6px;padding:6px;border:1px solid var(--upkeep);border-radius:var(--radius)"><b style="color:var(--upkeep)">Fatigued at end of Skirmish</b> — Endurance '+e+' → 0. '+
      (rolled?'Break check: '+bd.lost+' casualties ('+bd.n+'d10 vs '+bd.target+'+)':'Break check: '+(BT.moraleDiceMax||5)+'d10 vs '+c.morale+'+, failures are casualties ('+(B.dice?'roll it after the Panic checks':'roll it after end Skirmish')+')')+'. Then +1 Fatigue token.</div>';}
  return h+'</div>';
}
// the Battle's result once a Skirmish has ended it (rules: Ending a Battle): a side wiped out, Routed or Falling Back
// loses; both = no winner. Waits for any Break check still to roll.
// what both sides still owe before a Battle can end and name a winner: casualties to apply, Panic checks, Break checks
function battleOwed(){const B=battle();if(!B.id)return "";const L=[];
  ["A","B"].forEach(X=>{if(pendCas(X)>0)L.push(sideNm(X)+": apply casualties");});
  panicOwed().forEach(X=>L.push(sideNm(X)+": Panic check"));
  {const fl=bFlow();if(fl)["A","B"].forEach(X=>{if(fl.can[X].brk)L.push(sideNm(X)+": Break check");});}
  if(B.endRep&&B.endRep.sk===B.sk)B.endRep.rows.forEach(r=>{if(brkPending(r))L.push(sideNm(r.X)+": Break check");});
  return [...new Set(L)].join(", ");}
function battleOutcome(){const B=battle(),R=B.endRep&&B.endRep.sk===B.sk?B.endRep:null;if(!B.id||!R||R.rows.some(brkPending))return null;
  const lost={},why={};
  ["A","B"].forEach(X=>{const r=R.rows.find(x=>x.X===X),c=sideCalc(X),n=c?(c.a.count||0):0;
    if(n<=0||(r&&r.wiped)){lost[X]=1;why[X]="is wiped out";}else if(r&&r.rout){lost[X]=1;why[X]="Routs";}
    else if(r&&r.fb&&r.tac==="Fall Back"){lost[X]=1;why[X]="Falls Back";}});
  if(lost.A&&lost.B)return {win:"",why};if(lost.A)return {win:"B",why};if(lost.B)return {win:"A",why};
  return null;}
function resultHTML(oc){const B=battle(),nm=X=>esc(sideNm(X));let h='<div class="bcmd bresult">';
  const pl=X=>B[X].kind==="bandit",reasons=["A","B"].filter(X=>oc.why[X]).map(X=>nm(X)+' '+(pl(X)?{"Routs":"Rout","is wiped out":"are wiped out"}[oc.why[X]]:oc.why[X]));
  {
    h+='<div class="bcmd-t">'+(oc.win?nm(oc.win)+' wins the Battle':'No winner')+'</div><div>'+reasons.join(' · ')+'</div>';
    if(oc.win){const L=oc.win==="A"?"B":"A",lc=sideCalc(L),lo=sideArmy(B[L]),cost=spoilsVs(B[L].kind!=="bandit",lc&&lc.rt,lo&&lo.p&&lo.p.board,lc&&lc.a);
      if(B[L].kind!=="bandit")h+='<div>Spoils of War: '+nm(oc.win)+' Extorts up to '+cost.toLocaleString()+'</div>';
      else{const M=mapState(),cp=M.camps[B[L].camp]||{},home=cp.home&&M.camps[cp.home]&&M.camps[cp.home].out===cp.uid?M.camps[cp.home]:null,
          gold=(+cp.gold||0)+(home?(+home.gold||0):0);
        h+='<div>The Bandits are destroyed: '+nm(oc.win)+' gains Spoils of War '+cost.toLocaleString()+' ('+esc((lc&&lc.a.retinue)||"")+' cost) and Extorts their whole Treasury ('+gold.toLocaleString()+')'+(home?', and their camp @ '+esc(cp.home)+' goes with them':'')+'</div>';}}
    ["A","B"].forEach(X=>{if(oc.why[X]&&oc.why[X]!=="Falls Back"&&B[X].kind!=="bandit"&&!String(B[X].aid||"").startsWith("g:"))h+='<div>'+nm(X)+(oc.why[X]==="Routs"?' is destroyed and':'')+' leaves the map</div>';});
    h+='<div class="note">Fatigue tokens are removed.</div><button class="bFinish go" data-w="'+(oc.win||"")+'">Finish battle</button>';}
  return h+'</div>';}
// before the Battle: who Seizes the Initiative; Start lights up once that is set
// the terrain under a side's own army: a Hill (+1 Initiative every Skirmish), any grassland = Grassland (Ranged +1 to Strike)
function sideTile(X){const B=battle();
  if(B.terrain){const k=BT_KIND[B.terrain]||"plains";return {t:k==="hill"?"plains":k,hill:B.terrain==="Hill"&&B.hillX===X};}   // a set terrain (Escalation): a Hill is under one army
  const g=mapState().grid,k=sideHex(B[X]);if(!g||!k)return null;return decodeGrid(g).hex[k]||null;}
function onHill(X){const h=sideTile(X);return !!(h&&h.hill);}
function onGrass(X){const h=sideTile(X);return !!(h&&h.t==="plains");}
// who Seizes unless the players choose otherwise: the Ministry always; in a Forest the defender (side B)
function seizeDefault(){const f=seizeForced();if(f)return f;const T=bfTerrain();return T&&T.tile==="Forest"?"B":null;}
// a Battle set up by hand (designer, Dec 15 2026: work it out): side A performed the Battle action, so it Seizes unless an effect says otherwise
function seizeAuto(){const d=seizeDefault();return d!=null?d:"A";}
function seizeHTML(){const B=battle();if(escOn()&&B.escR)return escSeizeHTML();if(!sideCalc("A")||!sideCalc("B"))return '<div class="bcmd"><div class="bcmd-t">Pick both armies</div></div>';
  const f=seizeForced(),cur=f||(B.seizeSet?(B.seize||""):seizeAuto()),T=bfTerrain(),TT=T&&(TREF.tactical||{})[T.tile],tr=TT&&/Seize/i.test(TT.effect||"")?T.tile+": "+TT.effect:"",
        hl=["A","B"].filter(onHill).map(X=>sideNm(X)+" is on a Hill: +1 Initiative every Skirmish");
  const btn=(v,l)=>'<button class="bseize'+(cur===v?' on':'')+'" data-v="'+v+'"'+(f?' disabled':'')+'>'+esc(l)+'</button>';
  return '<div class="bcmd bseizebox"><div class="bcmd-t tipk"'+dsTip("Seize the Initiative","Seize the Initiative","")+'>Seize the Initiative</div><div class="bcmd-row">'+btn("A",sideNm("A"))+btn("B",sideNm("B"))+btn("","Neither")+'</div>'+
    (f?'<div class="note">'+esc(sideNm(f))+' Seizes (Ministry), whatever the terrain</div>':'')+(tr&&!f?'<div class="note">'+esc(tr)+'</div>':'')+hl.map(t=>'<div class="note">'+esc(t)+'</div>').join('')+
    '<button id="bStartGo" class="bstart'+(cur!=null?' go':'')+'"'+(cur!=null?'':' disabled')+'>Start battle</button></div>';}
function bCmdHTML(){const B=battle();if(!B.id)return seizeHTML();
  const oc=battleOutcome();if(oc){const ow=battleOwed();   // decided, but rolls still owed (rules: checks before the winner): keep their buttons
    return resultHTML(oc)+(ow&&B.rev&&B.rev.sk===B.sk?'<div class="bflow"><span>Before the Battle ends: '+esc(ow)+'</span></div><div class="btacs">'+actionsHTML("A")+actionsHTML("B")+'</div>':'');}
  if(!(B.rev&&B.rev.sk===B.sk))return '<div class="btacs one">'+tacticPickHTML(pickSide())+'</div>';
  const fl=bFlow();
  return (fl?'<div class="bflow"><span>'+fl.msg+'</span><button class="bEndSk2'+(fl.done?' go':'')+'">End Skirmish ▸</button></div>':'')+
    '<div class="btacs">'+actionsHTML("A")+actionsHTML("B")+'</div>';}
// your edge in one matchup: Initiative over theirs, and how much lower your TH / TS targets are than theirs; Strained / ends noted
function tacEdge(a,b){const c=TMX[a+"|"+b];if(!c)return null;const [m,o]=c;
  const v=((+m.I||0)-(+o.I||0))+((+o.TH||0)-(+m.TH||0))+((+o.TS||0)-(+m.TS||0))+(o.strain?1:0)-(m.strain?1:0)+(o.blunder?2:0)-(m.blunder?2:0);return {m,o,v};}
let TAC_PICK=null;
// Teaching view of the Tactic matrix: rows = your Tactic, columns = theirs. Each pairing reads "ahead / even / behind" by your edge
// (your Initiative over theirs + how much lower your To-Hit / To-Save targets are, ±1 for Strained), and the chosen row is spelled
// out: "you come out ahead if they play …".
function tacticExplainHTML(){const T=BT.tactics||[],N=BT.tacticNotes||{};if(!T.length)return "";const pick=T.includes(TAC_PICK)?TAC_PICK:T[0];
  const col=v=>v>0?"var(--income)":v<0?"var(--upkeep)":"var(--dim)",word=v=>v>0?"ahead":v<0?"behind":"even",sg=v=>v?(v>0?" +":" \u2212")+Math.abs(v):"";
  let h='<details class="tot" id="tacEx" open><summary><b>Tactics — who comes out ahead</b> <span class="note">row = your Tactic · column = the Tactic they play · ahead = your Initiative and lower Strike / Save targets beat theirs</span></summary>';
  h+='<div style="overflow-x:auto"><table class="dtable tacx" style="font-size:11px"><thead><tr><th>You play ↓ · they play →</th>'+T.map(t=>'<th>'+esc(t)+'</th>').join("")+'</tr></thead><tbody>'+
    T.map(a=>'<tr'+(a===pick?' class="on"':'')+'><th><a href="#" data-tac="'+esc(a)+'">'+esc(a)+'</a></th>'+T.map(b=>{const e=tacEdge(a,b);if(!e)return '<td></td>';
      const sp=(e.m.end||e.o.end)?" ⏹":e.m.no_combat?" ∅":"";return '<td style="color:'+col(e.v)+';font-weight:700;text-align:center" title="'+esc(a+" vs "+b+" — you: "+fmtModLong(e.m)+" · they: "+fmtModLong(e.o))+'">'+word(e.v)+sg(e.v)+sp+'</td>';}).join("")+'</tr>').join("")+'</tbody></table></div>';
  const E=T.map(b=>({b,e:tacEdge(pick,b)})).filter(x=>x.e),grp=f=>E.filter(x=>f(x.e.v)).map(x=>x.b);
  const ah=grp(v=>v>0),ev=grp(v=>v===0),bh=grp(v=>v<0),lst=L=>L.length?L.map(esc).join(", "):"—";
  h+='<div style="margin-top:8px"><b>Play '+esc(pick)+'</b>'+(N[pick]?' <span class="note">— '+esc(N[pick])+'</span>':'')+'</div>'+
    '<div class="tac-sum"><div><span class="pos">You come out ahead</span> if they play '+lst(ah)+'.</div><div><span class="note">Even</span> if they play '+lst(ev)+'.</div><div><span class="neg">You fall behind</span> if they play '+lst(bh)+'.</div></div>'+
    '<table class="dtable" style="font-size:12px;margin-top:4px"><thead><tr><th>If they play</th><th></th><th>You get</th><th>They get</th></tr></thead><tbody>'+
    E.map(({b,e})=>'<tr><td>'+esc(b)+'</td><td style="color:'+col(e.v)+';font-weight:700">'+word(e.v)+sg(e.v)+'</td><td>'+esc(fmtModLong(e.m))+'</td><td>'+esc(fmtModLong(e.o))+'</td></tr>').join("")+'</tbody></table></details>';
  return h;}
document.addEventListener("click",e=>{const a=e.target.closest("[data-tac]");if(!a)return;e.preventDefault();TAC_PICK=a.dataset.tac;render();});
function battleRulesHTML(){let h=tacticExplainHTML();
  h+='<details class="tot"><summary><b>Rules — Skirmish steps</b></summary><div class="note" style="margin-top:6px">'+mdLite(BT.seize)+'<br><br>'+mdLite(BT.steps)+'<br><br><b>Ending a Battle</b><br>'+mdLite(BT.resolve)+
    ((BT.tacticalGlobal||[]).length?'<br><br>'+BT.tacticalGlobal.map(esc).join('<br>'):'')+'</div></details>';
  return h;}
const BFOLD={};   // which folded sections of the Battle pane are open (kept across redraws)
function renderBattle(){WHATIF.clear();
  const host=document.getElementById("viewBattle"),B=battle();
  const Q=bq();
  // Dec 15 2026 (designer: pare the pane down): one bar — Skirmish, Seized, who this device plays, end Skirmish; the rest in the ⋯ menu
  const vw=viewerSide(),seized=B.id?esc((s=>s?sideNm(s):"neither")(seizeForced()||B.seize)):"";
  let h='<div class="bm-h"><h2>Battle</h2>'+(B.id&&(seizeForced()||B.seize)?'<span class="bm-chip">Seized <b>'+seized+'</b></span>':'')+
    (!B.id||vw!=="-"||!API.online?'':'<span class="bm-chip" title="'+esc("Viewing as "+((D.players[D.active]||{}).name||"?")+(vw==="-"?" — switch player in the top bar to pick":""))+'">spectator</span>')+
    '<span class="bm-sp"></span>'+(B.id&&!battleOutcome()&&!B.dice?'<button id="bEndSk" class="bm-go">End Skirmish ▸</button>':'')+
    '<details class="bm-menu" data-fold="menu"'+(BFOLD.menu?' open':'')+'><summary title="more">⋯</summary><div class="bm-mi">'+
      (B.id?'<button id="bStart">restart battle</button><button id="bReset">reset picks</button>':'')+
      tacEntryHTML("A")+tacEntryHTML("B")+
      (B.id&&!battleOutcome()&&B.dice?'<button id="bEndSk">end Skirmish now</button>':'')+
      '<label><input type="checkbox" id="bDice"'+(B.dice?' checked':'')+'> emulate dice</label>'+
      (B.id?'<label><input type="checkbox" id="bAuto"'+(autoOn()?' checked':'')+'> auto battle</label>'+
        '<div class="bm-end"><span class="note">end Battle</span><button class="bEndB" data-w="A">'+esc(sideNm("A"))+' won</button><button class="bEndB" data-w="B">'+esc(sideNm("B"))+' won</button><button class="bEndB" data-w="">no winner</button></div>':'')+
      '<a href="#" data-goto="reference#refBattle">Skirmish rules ▸</a></div></details>'+
    '<button data-do="battleclose" data-nav="1" title="back to the Realm">✕</button></div>'+
    (Q.length>1||Q.length&&B.qid!==Q[0].id?'<div class="tot bqlist"><div class="lbl">BATTLES TO RESOLVE · '+Q.length+'</div>'+Q.map(o=>'<div class="bqrow'+(B.qid===o.id?' on':'')+'">'+stIcon(o.kind==="sally"?"besieged":o.kind==="siege"?"sieging":"battle",16)+
      '<span><b>A</b> '+esc(bqSideName(o.A))+' <span class="note">vs</span> <b>B</b> '+esc(bqSideName(o.B))+'</span><span class="note">'+esc(o.src||"")+(o.seize?' · Seize: '+o.seize:'')+' · turn '+o.turn+'</span>'+
      (B.qid===o.id?'<span class="badge earn">loaded</span>':'<button data-bq-load="'+o.id+'">load</button>')+'<button class="rm" data-bq-del="'+o.id+'" title="remove">✕</button></div>').join("")+'</div>':'')+
    '';
  if(B.id)h+=battleGlanceHTML();
  if(B.id&&B.endRep&&B.endRep.sk===B.sk&&B.endRep.rows.length)
    h+='<div class="tot bm-eos" style="border-color:var(--order)"><b>End of Skirmish '+(B.sk-1)+'</b>'+B.endRep.rows.map(r=>'<div class="note" style="margin-top:4px"><b>'+r.X+'</b> Endurance '+r.e0+' → '+r.e1+
      (r.brk?' · <b style="color:var(--upkeep)">Fatigued</b> · Break check '+r.brk.n+'d10 vs '+r.brk.target+'+: '+(r.brk.dice?dieRow(r.brk.dice,r.brk.target)+' → <b>'+r.brk.lost+'</b> casualties':'<button class="bBrk" data-x="'+r.X+'" style="border-color:var(--upkeep)">roll Break check</button>')+
        ' · Fatigue token '+r.fat+' → Morale '+r.m1+'+':'')+(r.rout?' · <b style="color:var(--upkeep)">ROUTS</b>':'')+(r.wiped?' · <b>wiped out</b>':'')+'</div>').join('')+'</div>';
  const cA=sideCalc("A"),cB=sideCalc("B");
  if(cA&&cB&&!B.id)h+='<div class="note" style="margin-bottom:6px">'+(cA.I===cB.I?'<b>Simultaneous</b> — both sides Strike with their full front line':'Strikes first: <b>'+(cA.I>cB.I?"A":"B")+'</b>')+' (Initiative '+cA.I+' vs '+cB.I+')</div>';
  const vs=viewerSide(),bs=BSIDE||(vs==="A"||vs==="B"?vs:"A");
  const nav='<div class="bside-nav"><button data-bs="A"'+(bs==="A"?' class="on"':'')+'>Side A</button><button data-bs="B"'+(bs==="B"?' class="on"':'')+'>Side B</button><button data-bs="AB"'+(bs==="AB"?' class="on"':'')+'>Both</button></div>';
  const keep=[".bm-card",".bfield-col",'.bside[data-side="A"]','.bside[data-side="B"]'].map(q=>[q,(host.querySelector(q)||{}).scrollTop||0]);
  const sA=sideHTML("A"),sB=sideHTML("B"),cmd=bCmdHTML(),chr=chronicleHTML(),
    post='<details class="tot bfold" data-fold="log"'+(BFOLD.log?' open':'')+'><summary>Log <span class="note">'+(B.log||[]).length+'</span></summary><div class="note">'+(B.log||[]).map(esc).join('<br>')+'</div></details>'+
      tacticExplainHTML().replace('id="tacEx" open','id="tacExB"')+
      '<details class="tot bfold" data-fold="siege"'+(BFOLD.siege?' open':'')+'><summary>Siege calculator</summary>'+siegeHTML().replace('<div class="tot" style="margin-top:12px"><h3 style="font-size:13px">Siege calculator</h3>','<div>')+'</details>'+nav;
  // The battlefield stays in the page between redraws (taking it out and putting it back restarts every animation and
  // snaps the figures): once it is up, only the panels around it are replaced.
  const bsEl=host.querySelector(".bsides"),pre=host.querySelector("#bPre"),live=!!(BF&&BF.wrap&&BF.wrap.isConnected&&bsEl&&pre&&bsEl.contains(BF.wrap));
  if(live&&bfRefresh(()=>{pre.innerHTML=h;bsEl.dataset.bs=bs;
      const swap=(sel,html)=>{const el=bsEl.querySelector(sel);if(el)el.outerHTML=html;};
      swap(':scope > .bside[data-side="A"]',sA);swap(':scope > .bside[data-side="B"]',sB);
      host.querySelector("#bCmd").innerHTML=cmd;host.querySelector("#bChron").innerHTML=chr;host.querySelector("#bPost").innerHTML=post;})){}
  else{host.innerHTML='<div class="bm-card"><div id="bPre">'+h+'</div><div class="bsides bgrid" data-bs="'+bs+'">'+sA+'<div class="bfield-col"><div id="bfield"></div><div id="bCmd">'+cmd+'</div><div id="bChron">'+chr+'</div><div id="bPost">'+post+'</div></div>'+sB+'</div></div>';bfMount(host);}
  wireBattle(host);wireDashExtras(host);
  keep.forEach(([q,y])=>{const e=host.querySelector(q);if(e&&y)e.scrollTop=y;});
}
// ---- Battle at a glance: the Skirmish as pictures — the two Tactics face off, who Strikes first, each side's troops (front /
// reserve / camp / fallen), Morale and Endurance, and every roll of this Skirmish as a row of dice (lit = success) with its outcome
function battleGlanceHTML(){const B=battle(),cA=sideCalc("A"),cB=sideCalc("B");if(!cA||!cB)return "";const rev=B.rev&&B.rev.sk===B.sk?B.rev:null,cell=rev?TMX[rev.A+"|"+rev.B]:null;
  const col=X=>{const sd=B[X],p=sd&&sd.pid!=null?pById(sd.pid):null;return (p&&p.color)||(X==="A"?"#4a8ad8":"#c8302a");};
  const pk=X=>{const P=(PICKS||{})[X]||{};return rev?'<span class="gl-tac">'+esc(rev[X])+'</span>':P.picked?'<span class="gl-tac wait">🔒 locked</span>':'<span class="gl-tac wait">choosing…</span>';};
  const troops=(X,c)=>{const a=c.a,st=+((B.start||{})[X]||0)||(+a.count||0),fallen=Math.max(0,st-(+a.count||0)),tot=Math.max(1,st),f=+c.front||0,r=+c.reserve||0,cp=Math.max(0,(+a.count||0)-f-r);
    const seg=(n,cls,t)=>n>0?'<i class="'+cls+'" style="flex:'+n+'" title="'+t+' '+n+'"></i>':'';
    return '<div class="gl-bar">'+seg(f,"f","front")+seg(r,"r","reserve")+seg(cp,"c","camp")+seg(fallen,"x","fallen")+'</div><div class="gl-cnt"><span>⚔ front '+f+'</span><span>reserve '+r+'</span><span>camp '+cp+'</span>'+(fallen?'<span class="neg">✝ '+fallen+' fallen</span>':'')+'</div>';};
  const sk=(X,c)=>{const sd=B[X]||{},cas=(+sd.cas||0),pt=+BT.panicThreshold||5,e=+(c.a.endurance||0),e0=+((EQ.retinues[c.a.retinue]||{}).endurance)||Math.max(e,3);
    return '<div class="gl-stats"><span class="tipk"'+dsTip("Morale","Morale","Roll this or higher; Routs at "+(BT.routThr||11)+"+")+'>❤ Morale <b>'+c.morale+'+</b></span>'+
      '<span class="tipk"'+dsTip("Endurance "+e+"/"+e0,"Endurance","")+'>⧗ '+"■".repeat(Math.min(e,8))+'<span class="dim">'+"□".repeat(Math.max(0,Math.min(e0,8)-e))+'</span></span>'+
      '<span class="tipk'+(cas>=pt?' neg':'')+'"'+dsTip("Casualties this Skirmish: "+cas,"Panic check",pt+" or more = Panic check")+'>☠ '+cas+'/'+pt+(cas>=pt?' Panic!':'')+'</span>'+(c.a.fatigue?'<span class="neg tipk"'+dsTip("Fatigue Tokens "+c.a.fatigue,"Fatigue Token"," From: "+(whyOf(c.a,"fatigue")||WHY_NONE).split("\n").join("\n From: "))+'>Fatigue '+c.a.fatigue+'</span>':'')+'</div>';};
  const side=X=>{const c=X==="A"?cA:cB;return '<div class="gl-side" style="--sc:'+col(X)+'"><div class="gl-nm"><b>'+esc(sideNm(X))+'</b>'+(X==="A"?' <span class="note">attacker</span>':'')+' '+pk(X)+'</div>'+(cell?'<div class="gl-md note">'+esc(tacEffTxt(c))+' · '+initLineHTML(c)+'</div>':'')+troops(X,c)+sk(X,c)+'</div>';};
  const first=cA.I===cB.I?'<div class="gl-first">⇆ <b>Simultaneous</b><span class="note">Initiative '+cA.I+' each</span></div>':
    '<div class="gl-first">'+(cA.I>cB.I?'<b>'+esc(sideNm("A"))+'</b> ⇒':'⇐ <b>'+esc(sideNm("B"))+'</b>')+'<span class="note">strikes first · Initiative '+cA.I+' vs '+cB.I+'</span></div>';
  // the exchange: each roll as dice (lit = success), with what it did
  const EV=B.gl&&B.gl.sk===B.sk?B.gl.ev:[],PV=B.gl&&B.gl.sk<B.sk&&B.gl.ev.length?B.gl:(B.glPrev&&B.glPrev.sk<B.sk?B.glPrev:null);
  const FOC_=BT.focusedThr||10;
  // a Strike die that triggers Deadly / Cleave below a natural 10 (Deadly +X / Cleave +X) is coloured like a Focused 10
  const crit=(e,v)=>/Strike/.test(e.kind)&&v>=e.target&&(v>=FOC_||v>=(e.crit||99)),
    die=(e,v,tgt,cls)=>'<i class="gl-d'+(v>=tgt?' ok':'')+(crit(e,v)?' crit':'')+(cls||'')+'" title="'+v+(cls?' (re-roll)':'')+'">'+v+'</i>',
    row_=(e,L,tgt,cls)=>(L||[]).map(v=>die(e,v,tgt,cls)).join(""),
    rrSep='<span class="gl-sep" title="Dual Wield: failed Parries re-rolled once">↻</span>';
  const dice=e=>{const P=e.prr;
    let h=P?row_(e,P.n0,e.target)+(P.n.length?'<span class="gl-grp">'+rrSep+row_(e,P.n,e.target," rr")+'</span>':''):row_(e,e.dice,e.target);
    if(e.dl)h+='<span class="gl-sep">Deadly</span>'+(P?row_(e,P.d0,e.dl.target)+(P.d.length?'<span class="gl-grp">'+rrSep+row_(e,P.d,e.dl.target," rr")+'</span>':''):row_(e,e.dl.dice,e.dl.target));
    return h;};
  const res=e=>{const k=e.kind;if(k==="Fall")return '<b class="neg">✝ '+e.n+' fall</b>';
    const dls=e.dl?(e.dl.succ||0):0;
    if(/Strike/.test(k))return '<b>'+(e.succ||0)+' hit'+(e.succ===1?'':'s')+'</b>'+(e.deadly?' · <span class="neg">'+e.deadly+' Deadly</span>':'')+(e.cleave?' <span class="note">(Cleave)</span>':'');
    if(k==="Parry")return '<b>'+((e.succ||0)+dls)+' parried</b>'+(e.prr?' <span class="note">(↻ Dual Wield)</span>':'');if(k==="Save")return '<b>'+((e.succ||0)+dls)+' saved</b>'+(e.cas!=null?' · <span class="neg">'+e.cas+' unsaved</span>':'');
    if(k==="Recover")return '<b>'+(e.succ||0)+' recovered</b>';if(k==="Fear")return '<b>Fear check</b> · <span class="neg">'+((e.dice||[]).length-(e.succ||0))+' flee</span>';if(k==="Morale"||k==="Panic")return '<b>Panic</b> · <span class="neg">'+((e.dice||[]).length-(e.succ||0))+' flee</span>';
    if(k==="Break")return '<b>Break</b> · <span class="neg">'+(e.cas||0)+' lost</span>';return '<b>'+(e.succ||0)+'</b>';};
  const verb=k=>({Strike:"Strike",Save:"Save",Parry:"Parry",Recover:"Recover",Morale:"Panic check",Break:"Break check",Fall:"Casualties"}[k]||k);
  // one column per side, under that side; the number keeps the order of the exchange across both columns
  const row=(e,i)=>'<div class="gl-r"><span class="gl-i note">'+i+'</span><span class="gl-k">'+verb(e.kind)+(e.target&&e.target<99&&e.kind!=="Fall"?' <span class="note">'+e.target+'+</span>':e.target>=99?' <span class="note">can\'t</span>':'')+'</span><span class="gl-dice">'+dice(e)+'</span><span class="gl-res">'+res(e)+'</span></div>';
  const rows=L=>{const N=L.map((e,i)=>[e,i+1]);return '<div class="gl-cols">'+["A","B"].map(X=>'<div class="gl-col" style="--sc:'+col(X)+'">'+N.filter(([e])=>e.X===X).map(([e,i])=>row(e,i)).join("")+'</div>').join("")+'</div>';};
  const ex=(EV.length?'<div class="gl-ex">'+rows(EV)+'</div>':
    '')+
    (PV?'<details class="gl-prev"><summary class="note">Skirmish '+PV.sk+' — how it went ('+PV.ev.filter(e=>e.kind==="Fall").map(e=>esc(sideNm(e.X))+" ✝"+e.n).join(", ")+')</summary><div class="gl-ex">'+rows(PV.ev)+'</div></details>':'');
  return '<div class="tot gl"><div class="gl-top">'+side("A")+'<div class="gl-mid"><div class="gl-sk">Skirmish '+B.sk+'</div>'+(rev?'<div class="gl-vs">'+esc(rev.A)+' <span class="note">vs</span> '+esc(rev.B)+'</div>':'<div class="gl-vs note">tactics hidden</div>')+first+'</div>'+side("B")+'</div>'+ex+'</div>';}
// Incoming strikes still to resolve against side X (after any Parry), split normal / Deadly
function incoming(X){const B=battle(),O=X==="A"?"B":"A",S_=B.strk&&B.strk[O];if(!S_||S_.sk!==B.sk)return {n:0,d:0};
  const pr=(B.par||{})[X];const pn=pr&&pr.sk===B.sk?pr:{p:0,pd:0};
  return {n:Math.max(0,S_.succ-S_.deadly-pn.p),d:Math.max(0,S_.deadly-pn.pd)};}
// every roll and casualty of the current Skirmish, in order, for the at-a-glance strip: B.gl = {sk, ev:[{X, kind, target, dice, succ, cas, n}]}
let GL_HOLD=null;   // casualties applied inside a roll are listed after that roll
function glPush(e){const B=battle();if(!B.id)return;if(GL_HOLD&&e.kind==="Fall"){GL_HOLD.push(e);return;}if(!B.gl||B.gl.sk!==B.sk){if(B.gl&&B.gl.ev.length)B.glPrev=B.gl;B.gl={sk:B.sk,ev:[]};}B.gl.ev.push(e);}
function roll(X,kind,nOverride){const B=battle(),before=B.rolls&&B.rolls[X];GL_HOLD=[];let held;try{rollCore(X,kind,nOverride);}finally{held=GL_HOLD;GL_HOLD=null;}const r=B.rolls&&B.rolls[X];
  const add=r&&r!==before;
  if(add)glPush({X,kind:r.kind||kind,cleave:!!r.cleave,target:r.target,dice:(r.dice||[]).slice(0,30),succ:r.succ,cas:r.cas,nat10:r.nat10||0,
    crit:r.crit,deadly:r.deadly||0,dl:r.dl&&r.dl.dice&&r.dl.dice.length?{target:r.dl.target,dice:r.dl.dice.slice(0,30),succ:r.dl.succ}:null,prr:r.prr||null});
  held.forEach(glPush);
  if(add||held.length){save();render();}}   // the dice rows update the moment a roll is made
function rollCore(X,kind,nOverride){
  const B=battle(),c=sideCalc(X);if(!c)return;const O=X==="A"?"B":"A",FACES_=BT.faces||10,FOC=BT.focusedThr||10;
  B.strk=B.strk||{};B.par=B.par||{};B.shDest=B.shDest||{};
  const inc=incoming(X);
  if(kind==="Strike"||kind==="DualWield"){
    // Dual Wield: each failed Strike is rerolled once (the reroll can be Focused); successes are never rerolled
    const rr=kind==="DualWield",prev=(B.strk||{})[X];if(rr&&!(prev&&prev.sk===B.sk&&prev.miss)){blog(X+": no failed Strikes to re-roll");save();render();return;}
    // Cleave: each Focused Strike earns a Cleave die, rolled as its own step (roll "Cleave") before the other side defends
    const n=rr?prev.miss:c.front,target=c.toStrike,af=target>FACES_,dice=d10(n);let succ=0,deadly=0,procs=0,cl=0;
    dice.forEach(v=>{if(af||v<target)return;succ++;if(v>=FOC)procs++;
      if(v>=c.critFloor){if(c.hasDeadly)deadly++;if(c.hasCleave)cl++;}});
    const miss=rr||af?0:dice.filter(v=>v<target).length;
    if(rr)B.strk[X]={sk:B.sk,succ:prev.succ+succ,deadly:prev.deadly+deadly,procs:prev.procs+procs,miss:0};
    else{B.strk[X]={sk:B.sk,succ,deadly,procs,miss};delete B.par[O];if(B.clv)delete B.clv[X];}
    if(cl)addCleave(X,cl);
    B.rolls[X]={kind:"Strike",rr,target,dice:dice.sort((x,y)=>y-x),succ,nat10:procs,deadly,crit:c.hasDeadly||c.hasCleave?c.critFloor:99};
    blog(X+(rr?" Dual Wield re-roll ":" Strike ")+n+"d10 vs "+target+"+ ["+dice.join(",")+"] → "+succ+" strike(s)"+(deadly?" ("+deadly+" Deadly)":"")+(cl?" · Cleave ×"+cl+" to roll":"")+(rr?" · total "+B.strk[X].succ:""));
    const {a:ea}=sideArmy(B[O]);const esh=ea&&ea.shield&&ea.shield!=="None"?EQ.shields[ea.shield]:null;
    if(c.hasDestroy&&dice.some(v=>!af&&v>=target&&v>=c.critFloor)&&esh&&!(esh.tags||[]).includes("Immune Destroy Shield")&&!hasArmyTok(sideArmy(B[O]).p,"Immune Destroy Shield")&&!B.shDest[O]){B.shDest[O]=true;blog(O+"'s "+ea.shield+" is DESTROYED");}
  }else if(kind==="Cleave"){
    const n=cleaveN(X),st=(B.strk||{})[X];if(!n||!st||st.sk!==B.sk){blog(X+": no Cleave dice to roll");save();render();return;}
    const target=c.toStrike,af=target>FACES_,dice=d10(n).sort((x,y)=>y-x);let succ=0,deadly=0,procs=0,cl=0;
    dice.forEach(v=>{if(af||v<target)return;succ++;if(v>=FOC)procs++;if(v>=c.critFloor){if(c.hasDeadly)deadly++;cl++;}});
    st.succ+=succ;st.deadly+=deadly;st.procs+=procs;B.clv[X]={sk:B.sk,n:cl};
    B.rolls[X]={kind:"Strike",cleave:true,target,dice,succ,nat10:procs,deadly,crit:c.hasDeadly||c.hasCleave?c.critFloor:99};
    blog(X+" Cleave "+n+"d10 vs "+target+"+ ["+dice.join(",")+"] → "+succ+" strike(s)"+(deadly?" ("+deadly+" Deadly)":"")+(cl?" · Cleave ×"+cl+" more":"")+" · total "+st.succ);
    const {a:ea}=sideArmy(B[O]);const esh=ea&&ea.shield&&ea.shield!=="None"?EQ.shields[ea.shield]:null;
    if(c.hasDestroy&&dice.some(v=>!af&&v>=target&&v>=c.critFloor)&&esh&&!(esh.tags||[]).includes("Immune Destroy Shield")&&!hasArmyTok(sideArmy(B[O]).p,"Immune Destroy Shield")&&!B.shDest[O]){B.shDest[O]=true;blog(O+"'s "+ea.shield+" is DESTROYED");}
  }else if(kind==="Parry"){
    const tot=nOverride!=null?nOverride:inc.n+inc.d,d=Math.min(inc.d,tot),nn=tot-d,T=c.parryThr;
    const ok=c.canParry,TD=c.parryThrD||dpThr();let dn=d10(nn),dd=d10(d);                // TD: Deadly Strikes' Parry target
    const p=ok?dn.filter(v=>v>=T).length:0,pd=ok?dd.filter(v=>v>=TD).length:0;   // no Parry: every Parry fails
    if(!ok)blog(X+" has no Parry — all Parries fail");
    const RT=ripThr(c.ripP),rp=a=>a.filter(v=>v>=Math.max(T,RT)).length,ripN0=ok?rp(dn):0;  // Riposte +1: one lower also Ripostes, if it Parries
    const rip=ok&&c.riposte?ripN0+dd.filter(v=>v>=Math.max(TD,RT)).length:0;
    if(rip){addRip(O,rip);blog(X+" Ripostes ×"+rip+" → "+O+" takes "+rip+" Strike(s) from "+X+"'s melee weapon");}
    B.par[X]={sk:B.sk,p:p+((B.par[X]&&B.par[X].sk===B.sk)?B.par[X].p:0),pd:pd+((B.par[X]&&B.par[X].sk===B.sk)?B.par[X].pd:0)};
    B.rolls[X]={kind,target:ok?T:99,dice:dn.sort((x,y)=>y-x),succ:p,nat10:ripN0,
      dl:d?{target:ok?TD:99,dice:dd.sort((x,y)=>y-x),succ:pd}:null,prr:null};
    blog(X+" Parry "+nn+"d10 vs "+(ok?T+"+":"auto-fail")+" ["+dn.join(",")+"] → "+p+" parried"+(d?" · Deadly "+d+"d10 vs "+TD+"+ ["+dd.join(",")+"] → "+pd+" parried":""));
  }else if(kind==="Save"){
    const tot=nOverride!=null?nOverride:inc.n+inc.d,d=Math.min(inc.d,tot),nn=tot-d;
    const T=c.save,TD=c.deadlySave,dn=d10(nn),dd=d10(d),pz=c.poisoned?pzThr():99;
    const s1=T>FACES_?0:dn.filter(v=>v>=T&&v<pz).length,s2=TD>FACES_?0:dd.filter(v=>v>=TD&&v<pz).length,pz1=dn.filter(v=>v>=pz).length;
    B.rolls[X]={kind,target:T,dice:dn.sort((x,y)=>y-x),succ:s1,nat10:0,dl:d?{target:TD,dice:dd.sort((x,y)=>y-x),succ:s2}:null,cas:(nn-s1)+(d-s2)};
    B.sv=B.sv||{};B.sv[X]={sk:B.sk,n:nn-s1-pz1,pz:pz1,d:d-s2,dz:dd.filter(v=>v>=pz).length};B.svd=B.svd||{};B.svd[X]=B.sk;setPendCas(X,(nn-s1)+(d-s2)+ripCasN(X));   // + Riposte casualties not yet applied
    {const lost=dn.filter(v=>v>=pz&&v>=T).length+dd.filter(v=>v>=pz&&v>=TD).length;if(lost)blog(X+": "+lost+" Save(s) of "+trigTxt(pzThr())+" fail to Poison");}
    blog(X+" Save "+nn+"d10 vs "+T+"+ ["+dn.join(",")+"] → "+s1+" saved"+(d?" · Deadly "+d+"d10 vs "+(TD>FACES_?"auto-fail":TD+"+")+" ["+dd.join(",")+"] → "+s2+" saved":"")+" → "+((nn-s1)+(d-s2))+" casualties");
  }else if(kind==="Recover"){
    const sv=(B.sv||{})[X],fx=sv?recFx(sv):0,dLost=sv&&BT.deadlyMode==="set"&&!DHM?(sv.d||0):0;if(!sv||sv.sk!==B.sk||!(sv.n+fx)){blog(X+": no failed Saves to Recover");save();render();return;}
    if(c.recThr==null){blog(X+" has no Recover");save();render();return;}
    if(DHM){   // Deadly wounds Recover at DHM worse, Poisoned ones on pzThr(), a wound that is both on the harder of the two
      const T=c.recThr,nD=sv.d||0,dz=Math.min(sv.dz||0,nD),nP=sv.pz||0,DT=T+DHM,G=[[sv.n,T,""],[nD-dz,DT,"Deadly "],[nP,pzThr(),"Poisoned "],[dz,Math.max(DT,pzThr()),"Deadly and Poisoned "]].map(([n,t,l])=>{const dice=d10(n).sort((x,y)=>y-x);return {n,t,l,dice,ok:dice.filter(v=>v>=t).length};});
      const all=G.reduce((n,g)=>n+g.n,0),ok=G.reduce((n,g)=>n+g.ok,0),dls=G.slice(1).filter(g=>g.n);
      B.rolls[X]={kind,target:T,dice:G[0].dice,succ:G[0].ok,nat10:0,dl:dls.length?{target:dls[0].t,lab:dls[0].l.trim(),dice:dls[0].dice,succ:dls[0].ok}:null,dl2:dls.slice(1).map(g=>({target:g.t,lab:g.l.trim(),dice:g.dice,succ:g.ok})),cas:all-ok};
      B.sv[X]={sk:B.sk,n:0,pz:0,d:0};setPendCas(X,pendCas(X)-ok);if(!c.enduring)B[X].rcv=(B[X].rcv||0)+ok;
      blog(X+" Recover "+G.filter((g,i)=>!i||g.n).map(g=>g.l+g.n+"d10 vs "+(g.t>FACES_?"auto-fail":g.t+"+")+" ["+g.dice.join(",")+"] → "+g.ok+" recovered").join(" · ")+" → "+(all-ok)+" casualties");save();render();return;}
    const T=c.recThr,dn=d10(sv.n),dd=d10(fx),r1=T>FACES_?0:dn.filter(v=>v>=T).length,r2=dd.filter(v=>v>=pzThr()).length,left=(sv.n-r1)+(fx-r2);
    B.rolls[X]={kind,target:T,dice:dn.sort((x,y)=>y-x),succ:r1,nat10:0,dl:fx?{target:pzThr(),dice:dd.sort((x,y)=>y-x),succ:r2}:null,cas:left};
    B.sv[X]={sk:B.sk,n:0,pz:0,d:0};setPendCas(X,pendCas(X)-((sv.n+fx)-left));
    if(!c.enduring)B[X].rcv=(B[X].rcv||0)+((sv.n+fx)-left);                           // still counts toward the Panic threshold
    blog(X+" Recover "+sv.n+"d10 vs "+T+"+ ["+dn.join(",")+"] → "+r1+" recovered"+(fx?" · "+(BT.deadlyMode==="set"?"Poisoned ":"Deadly/Poisoned ")+fx+"d10 vs "+pzThr()+"+ ["+dd.join(",")+"] → "+r2+" recovered":"")+(dLost?" · "+dLost+" Deadly can't be Recovered":"")+" → "+(left+dLost)+" casualties");
  }else if(kind==="RipParry"||kind==="RipSave"){
    const pr=ripN(X);if(!pr){blog(X+": no Riposte Strikes pending");save();render();return;}
    if(kind==="RipParry"){if(!c.canParry){blog(X+" has no Parry — Riposte Strikes can't be Parried");save();render();return;}const T=c.parryThrMelee;let dn=d10(pr);
      const RT2=Math.max(T,ripThr(c.ripP)),p=dn.filter(v=>v>=T).length,back=c.riposteMelee?dn.filter(v=>v>=RT2).length:0;   // Riposte +1 (or Florentine): one lower
      B.rip[X].n=pr-p;B.rolls[X]={kind:"Parry",target:T,dice:dn.sort((x,y)=>y-x),succ:p,nat10:back,prr:null};
      blog(X+" Parries Riposte "+pr+"d10 vs "+T+"+ ["+dn.join(",")+"] → "+p+" parried");if(back){addRip(O,back);blog(X+" Ripostes the Riposte ×"+back+" → "+O+" takes "+back+" Strike(s)");}}
    else{const T=c.saveMelee,dn=d10(pr),pz=c.poisonedMelee?pzThr():99,s1=T>FACES_?0:dn.filter(v=>v>=T&&v<pz).length,pz1=dn.filter(v=>v>=pz).length,f=pr-s1;
      B.rolls[X]={kind:"Save",target:T,dice:dn.sort((x,y)=>y-x),succ:s1,nat10:0,cas:f};delete B.rip[X];
      B.sv=B.sv||{};const o0=(B.sv[X]&&B.sv[X].sk===B.sk)?B.sv[X]:{n:0,pz:0,d:0};B.sv[X]={sk:B.sk,n:o0.n+f-pz1,pz:(o0.pz||0)+pz1,d:o0.d};setPendCas(X,pendCas(X)+f);B.ripCas=B.ripCas||{};B.ripCas[X]={sk:B.sk,n:ripCasN(X)+f};
      blog(X+" Saves vs Riposte (melee) "+pr+"d10 vs "+(T>FACES_?"auto-fail":T+"+")+" ["+dn.join(",")+"] → "+s1+" saved"+(pz1?" ("+pz1+" Poisoned)":"")+" → "+f+" casualties");}
  }else if(kind==="Break"){
    const n=(BT.moraleDiceMax||5),target=c.morale,dice=d10(n).sort((x,y)=>y-x),lost=Math.min(dice.filter(v=>v<target).length,c.a.count||0);
    c.a.count-=lost;B.brk=B.brk||{};B.brk[X]={sk:B.sk,n,target,dice,lost};B.rolls[X]={kind:"Break",target,dice,succ:n-dice.filter(v=>v<target).length,nat10:0,cas:lost};
    blog(X+" Break check "+n+"d10 vs "+target+"+ ["+dice.join(",")+"] → "+lost+" casualties");
  }else{
    {const pc=pendCas(X),pm=(B.pendCas||{})[X];if(pc>0&&!(pm&&pm.mor)){blog(X+": "+pc+" pending casualties applied before the Panic check");applyCasNow(X,pc);}}
    const n=(BT.moraleDiceMax||5),target=c.morale,dice=d10(n).sort((x,y)=>y-x),succ=dice.filter(v=>v>=target).length;
    B.rolls[X]={kind,target,dice,succ,nat10:0};if(kind==="Fear"){B.fearChk=B.fearChk||{};B.fearChk[X]=B.sk;}else{B.pnk=B.pnk||{};B.pnk[X]=B.sk;}setPendCas(X,Math.min(n-succ,c.a.count||0),true);
    blog(X+(kind==="Fear"?" Fear check ":" Morale ")+n+"d10 vs "+target+"+ ["+dice.join(",")+"] → "+succ+" succeed, "+(n-succ)+" casualties");
  }
  rollMeta(X,c);autoApplyCas();save();render();
}
// casualties apply themselves once they're final (the flow's "apply" step: no Parry, Save, Recover or Riposte still to roll for that side)
function autoApplyCas(){for(let i=0;i<3;i++){const fl=bFlow();if(!fl)return;let any=false;
  ["A","B"].forEach(X=>{const n=pendCas(X);if(fl.can[X].apply&&n>0){applyCasNow(X,n);any=true;}});if(!any)return;}}
// Cleave dice waiting to be rolled this Skirmish (each Focused Strike, and each Focused Cleave hit, earns one)
function cleaveN(X){const B=battle(),r=(B.clv||{})[X];return r&&r.sk===B.sk?r.n:0;}
function addCleave(X,n){const B=battle();B.clv=B.clv||{};B.clv[X]={sk:B.sk,n:cleaveN(X)+n};}
function ripN(X){const B=battle(),r=(B.rip||{})[X];return r&&r.sk===B.sk?r.n:0;}
function addRip(X,n){const B=battle();B.rip=B.rip||{};B.rip[X]={sk:B.sk,n:ripN(X)+n};}
// mor: casualties from a Morale (Panic / Break) check — they don't count toward the Panic threshold
function setPendCas(X,n,mor){const B=battle();B.pendCas=B.pendCas||{};B.pendCas[X]={sk:B.sk,n:Math.max(0,n|0),mor:!!mor};}
function pendCas(X){const B=battle(),p=(B.pendCas||{})[X];return p&&p.sk===B.sk?p.n:0;}
// Riposte casualties this side took and hasn't applied yet (kept so its own later Save adds to them rather than replacing them)
function ripCasN(X){const B=battle(),r=(B.ripCas||{})[X];return r&&r.sk===B.sk?r.n:0;}
function applyCasNow(X,n){if(n>0)glPush({X,kind:"Fall",n});const B_=battle(),p=(B_.pendCas||{})[X],mor=!!(p&&p.sk===B_.sk&&p.mor);if(B_.pendCas)delete B_.pendCas[X];if(B_.ripCas)delete B_.ripCas[X];
  const {a}=sideArmy(B_[X]);if(!a||!n)return;n=Math.min(n,a.count||0);a.count-=n;if(!mor)B_[X].cas=(B_[X].cas||0)+n;blog(X+" loses "+n+" retinue(s)"+(mor?" (Morale)":"")+" → "+a.count);}
function applyCas(X,n){if(n>0)glPush({X,kind:"Fall",n});const B_=battle(),p=(B_.pendCas||{})[X],mor=!!(p&&p.sk===B_.sk&&p.mor);if(B_.pendCas)delete B_.pendCas[X];if(B_.ripCas)delete B_.ripCas[X];const {a}=sideArmy(battle()[X]);if(!a||!n)return;n=Math.min(n,a.count||0);a.count-=n;if(!mor)battle()[X].cas=(battle()[X].cas||0)+n;blog(X+" loses "+n+" retinue(s)"+(mor?" (Morale)":"")+" → "+a.count);save();render();}
// Break check (end of Skirmish, Endurance 0): r.brk.n d10 vs r.brk.target+, each failure is a casualty (not counted toward Panic)
function rollBreak(X,r,a){const dice=d10(r.brk.n).sort((x,y)=>y-x),lost=Math.min(dice.filter(v=>v<r.brk.target).length,a.count||0);
  a.count-=lost;r.brk.dice=dice;r.brk.lost=lost;delete r.brk.pending;if((a.count||0)===0)r.wiped=true;
  blog(X+" Break check "+r.brk.n+"d10 vs "+r.brk.target+"+ ["+dice.join(",")+"] → "+lost+" casualties"+(r.wiped?" — wiped out":""));}
// a Break check still to roll from the last End Skirmish; a side that Routed or was wiped out owes none
function brkPending(r){return !!(r&&r.brk&&r.brk.pending&&!r.rout&&!r.wiped);}
function rollBreakBtn(X){const B=battle(),r=B.endRep&&B.endRep.sk===B.sk&&B.endRep.rows.find(x=>x.X===X&&x.brk&&x.brk.pending),{a}=sideArmy(B[X]);
  if(!r||!a)return;rollBreak(X,r,a);save();render();}
// what must be resolved before the Skirmish (and so the Battle) can end: casualties applied, Panic checks rolled (emulated dice)
function panicOwed(){const B=battle();if(!B.id||!B.dice)return [];const T=BT.panicThreshold||5;
  return ["A","B"].filter(X=>{const c=sideCalc(X),sd=B[X];if(!c||c.immunePanic||(c.a.count||0)<=0||(c.a.retinue&&isRouted(c.a)))return false;
    return (sd.cas||0)+(c.enduring?0:(sd.rcv||0))>=T&&(B.pnk||{})[X]!==B.sk;});}
function endSkirmish(){
  ["A","B"].forEach(X=>{const n=pendCas(X);if(n>0){blog(X+": "+n+" pending casualties applied at End Skirmish");applyCasNow(X,n);}});
  {const P=panicOwed();if(P.length){flash("Panic check first: "+P.map(sideNm).join(", "));save();render();return;}}
  const B=battle();const cell=B.rev&&B.rev.sk===B.sk?TMX[B.rev.A+"|"+B.rev.B]:null,rep=[],won={A:outBefore("B"),B:outBefore("A")};   // set before either side's Break check: a side that has won takes none
  ["A","B"].forEach((X,i)=>{const c=sideCalc(X);if(!c)return;const a=c.a,tm=cell?cell[i]:null,r={X,e0:a.endurance||0};
    if(endLoss(c,tm)){a.endurance=Math.max(0,(a.endurance||0)-1);}
    r.e1=a.endurance||0;
    if((a.endurance||0)===0&&!fatigueImmune(X)&&!won[X]&&((a.count||0)>0||((B.brk||{})[X]||{}).sk===B.sk)){   // none for a side already destroyed
      const n=(BT.moraleDiceMax||5),done=(B.brk||{})[X];r.brk={n,target:c.morale};
      if(done&&done.sk===B.sk){Object.assign(r.brk,{n:done.n,target:done.target,dice:done.dice,lost:done.lost});if((a.count||0)===0)r.wiped=true;}
      else if(B.dice)rollBreak(X,r,a);
      else{r.brk.pending=true;blog(X+" Fatigued — Break check due: "+n+"d10 vs "+c.morale+"+");}
      r.m0=effMorale(a);whyAdd(a,"fatigue","Endurance 0 at the end of Skirmish "+B.sk+" against "+sideNm(X==="A"?"B":"A"));a.fatigue=(a.fatigue||0)+1;r.fat=a.fatigue;r.m1=effMorale(a);blog(X+" gains Fatigue token ("+a.fatigue+") → morale "+effMorale(a)+"+");}
    if(tm&&tm.strain){const O=X==="A"?"B":"A";whyAdd(a,"strained",B.rev[X]+" against "+B.rev[O]+" in Skirmish "+B.sk+" of its Battle with "+sideNm(O));a.strained=true;blog(X+" becomes Strained");}
    r.tac=B.rev&&B.rev.sk===B.sk?B.rev[X]:null;if(tm&&tm.end){r.fb=true;blog(X+" tactic ends the Battle (Fall Back)");}
    if(effMorale(a)>=(BT.routThr||11)){r.rout=true;blog(X+" ROUTS (morale "+effMorale(a)+"+)");}
    if((a.count||0)===0){r.wiped=true;blog(X+" wiped out");}
    rep.push(r);B[X].cas=0;B[X].rcv=0;});
  rep.forEach(r=>{const a=(sideArmy(B[r.X])||{}).a;narrate("skirmish_end",r.X,{left:a?a.count||0:0});});
  B.sk++;B.round=0;B.rev=null;EQSEL={};delete SWAP_SEL.A;delete SWAP_SEL.B;B.rolls={};B.strk={};B.par={};PEEK=false;B.endRep={sk:B.sk,rows:rep};picksBlank();
  blog("— Skirmish begins —");save();loadPicks().then(render);
}
// does this Skirmish, fully played, end the Battle: a side destroyed or Routed (its next Fatigue token included), or a Tactic that ends it
function battleEnds(){const B=battle(),fl=bFlow();if(!fl||!fl.done)return false;const cell=TMX[B.rev.A+"|"+B.rev.B]||[{},{}];if(cell[0].end||cell[1].end)return true;
  return ["A","B"].some(X=>{const c=sideCalc(X);return !c||(c.a.count||0)<=0||outBefore(X)||(fatiguesNow(X)&&effMorale(Object.assign({},c.a,{fatigue:(c.a.fatigue||0)+1}))>=(BT.routThr||11));});}
// after a roll or casualties by hand: a decided Battle needs no "End Skirmish" click. It waits for the field to play the last roll; this device only
function endWhenDecided(){const B=battle(),id=B.id,sk=B.sk;if(!id||AUTO_FIGHT||autoOn()||!battleEnds())return;
  const go=()=>{const b=battle();if(b.id!==id||b.sk!==sk||autoOn()||!battleEnds())return;if(autoBusy()){setTimeout(go,300);return;}endSkirmish();};setTimeout(go,300);}
function endBattle(win){
  let ML=null;try{ML=mlogBattle(win);}catch(e){console.warn("trace",e);}   // where it was fought and how it ended (64_trace.js)
  const bHome=["A","B"].map(X=>{const sd=battle()[X];if(!sd||sd.kind!=="bandit")return null;const cp=mapState().camps[sd.camp];return cp&&cp.home?{k:sd.camp,home:cp.home,uid:cp.uid}:null;}).filter(Boolean);
  const routedNow={};{const B0=battle(),R=B0.endRep&&B0.endRep.sk===B0.sk?B0.endRep:null;if(R)R.rows.forEach(r=>{if(r.rout)routedNow[r.X]=true;});}
  const B=battle(),side=X=>{const sa=sideArmy(B[X]);return sa.bandit?{camp:sa.camp,name:"Bandits"}:sa.p?{b:sa.p.board,name:sa.p.name}:null;};
  const queued=B.qid&&bq().find(x=>x.id===B.qid),banditSiege=queued&&queued.kind==="siege"&&queued.A&&queued.A.kind==="bandit",
    playerSiege=AI_AUTO_BATTLE&&queued&&queued.kind==="siege"&&queued.A&&queued.A.pid!=null,   // a player's Siege Battle (boardSiegesDue)
    siegeCamp=banditSiege&&mapState().camps[queued.A.camp],siegeUid=siegeCamp&&siegeCamp.uid;
  ["A","B"].forEach(X=>{const c=sideCalc(X);if(!c)return;c.a.fatigue=0;if(c.a.pillage){delete c.a.pillage;blog("Battle ends "+(c.a.label||"the Army")+"'s Pillage");}});   // Dec 19 2026 (designer): a Battle ends a Pillage
  if(win==="A"||win==="B"){const O=win==="A"?"B":"A",oc=sideCalc(O),W=side(win),L=side(O);
    // Reinforce rules on an Army ("If your Army [of <Retinue>] wins a Battle" / "When your Army [of <Retinue>] collects Spoils of War",
    // "it Reinforces N Retinues"): no cost or Muster Timer, up to the cap; m[1] limits it to that Retinue (singular or plural); not Garrisons
    const reinf=(sd,X,a,key)=>{if(!sd||!sd.b||!a||!(+a.count>0)||String((B[X]||{}).aid||"").startsWith("g:"))return;
      srcMatch(sd.b,key).forEach(x=>{const rn=s=>String(s||"").toLowerCase().replace(/s$/,"");if(x.m[1]&&rn(x.m[1])!==rn(a.retinue))return;
        const cap=+((EQ.retinues[a.retinue]||{}).max_size)||+RC.ARMY_MAX_RETINUES||25,add=Math.max(0,Math.min(+x.m[2],cap-(+a.count||0)));
        if(add){a.count=(+a.count||0)+add;blog(sd.name+" · "+x.n+": Reinforces "+add+" "+(a.retinue||"")+" Retinues");}});};
    let wSpoils=0;
    if(oc&&W&&L){const cost=spoilsVs(!!L.b,oc.rt,L.b,oc.a)*spoilsMul(W.b);   // Spoils of War: SPOILS_OF_WAR_PLAYER flat from a player (Dec 5 2026); the Retinue type's value for Bandits
      if(L.camp&&W.b){tGold(W.b,cost,"Spoils of War (Bandits)");wSpoils=cost;blog(W.name+" won — Spoils of War: "+(oc.a.retinue||"")+" cost, gain "+cost.toLocaleString());}   // Bandits: gained, not Extorted (their Treasury is what they stole)
      else{const t=extortGold(L,W,cost,"Spoils of War");wSpoils=t;
      blog(W.name+" won — Spoils of War: extort "+t.toLocaleString()+(t<cost?" (of "+cost.toLocaleString()+")":""));}
      // winning a Battle against Bandits destroys them and Extorts their Treasury. A Bandit Camp takes its Outlaw Country
      // Territory with it; a Bandit Army doesn't take its camp (Nov 25 2026): the camp stays, emptied, and re-musters by growth
      if(L.camp){const M=mapState(),k=Object.keys(M.camps).find(k=>M.camps[k]===L.camp),hk=L.camp.home,
          home=hk&&M.camps[hk]&&M.camps[hk].out===L.camp.uid?M.camps[hk]:null,g=extortGold(L,W,L.camp.gold||0,"destroyed camp");
        blog(W.name+" extorts the Bandits' Treasury: "+g.toLocaleString());
        if(k!=null){delete M.camps[k];blog("Bandit "+(hk?"Army":"Camp")+" @ "+k+" destroyed and removed from play");
          if(!hk&&W.b)W.b.campKillT=tTurn();   // Restored Order (PO_MODIFIERS faith): a Bandit Camp, not a Bandit Army, destroyed this turn
          if(!hk&&M.outlaw&&M.outlaw[k]&&banOpt("outlaw_clearable")){delete M.outlaw[k];blog("Outlaw Country @ "+k+" is cleared");}}
        if(home){delete home.out;blog("its camp @ "+hk+" stays and re-musters");}
        const uids=[L.camp.uid].filter(Boolean).map(String),timers=realmTimers();
        for(let i=timers.length-1;i>=0;i--)if(timers[i].bandit&&uids.includes(String(timers[i].bandit)))timers.splice(i,1);
        const gone=[k].filter(x=>x!=null).map(String);
        D.bqueue=bq().filter(o=>![o.A,o.B].some(s=>s&&s.kind==="bandit"&&gone.includes(String(s.camp))));}}
    // War Weariness (consecutive Battles lost) and Triumph (consecutive Battles won) count only Battles against another
    // player: a Battle with Bandits changes neither. Both give Faith / Doubt only while At War (poModRows)
    const pvp=!!(W&&W.b&&L&&L.b);
    if(pvp){W.b.lossStreak=0;W.b.lastBattle="won";W.b.winStreak=(+W.b.winStreak||0)+1;L.b.lossStreak=(+L.b.lossStreak||0)+1;L.b.lossT=tTurn();L.b.lastBattle="lost";L.b.winStreak=0;
      const wp=RC.WAR_WEARINESS_SIEGES&&playerOfBoard(W.b);if(wp)L.b.lostTo={t:tTurn(),by:String(wp.id)};}   // winStreak: Triumph; lostTo: siegeLost
    if(W&&W.b&&L&&L.b)chron("battle",{winner:W.name,loser:L.name});
    const wc=sideCalc(win);if(L&&L.b&&W&&wc&&srcHas(L.b,"spoils_always")){
      const t2=extortGold(W,L,spoilsVs(!!W.b,wc.rt,W.b,wc.a)*spoilsMul(L.b),"Spoils of War");if(t2){blog(L.name+" also collects Spoils of War: "+t2.toLocaleString());if(oc){reinf(L,O,oc.a,"spoils_reinforce");}}}
    if(ML&&wSpoils)ML.sp=wSpoils;
    if(wSpoils>0&&wc)reinf(W,win,wc.a,"spoils_reinforce");
    // "If your Army wins a Battle, it Reinforces N Retinues of its current type at once" (Fleet Anchorage): no cost or Muster Timer, up to the cap
    // "If your Army of <Retinue> wins …" (m[1]) only for Armies of that Retinue (singular or plural name); m[2] = N
    if(wc)reinf(W,win,wc.a,"win_reinforce");
    [[win,W],[O,L]].forEach(([X,sd])=>{const c=sideCalc(X);if(!sd||!sd.b||!c)return;const lost=Math.max(0,(B.start[X]||0)-(c.a.count||0));
      srcMatch(sd.b,"faith_battle_loss").forEach(x=>{if(lost>=+x.m[2]){addFaith(sd.b,+x.m[1]);blog(sd.name+" · "+x.n+": Faith +"+x.m[1]);}});});}
  else{blog("Battle ended with no winner");
    // trial (RC.WAR_WEARINESS_SIEGES): both sides were wiped out, Routed or Fell Back, so both lost
    const L2=["A","B"].map(side);if(RC.WAR_WEARINESS_SIEGES&&L2.every(x=>x&&x.b))L2.forEach((x,i)=>{const o=playerOfBoard(L2[1-i].b);Object.assign(x.b,{lossStreak:(+x.b.lossStreak||0)+1,lossT:tTurn(),lastBattle:"lost",winStreak:0,lostTo:{t:tTurn(),by:o?String(o.id):""}});});}
  // "After a Battle: Endurance +N" (Outrider Intercept Post, board game): each side's Army or Garrison still in play, won or lost, up to its full Endurance
  ["A","B"].forEach(X=>{const c=sideCalc(X),sd=side(X);if(!c||!sd||!sd.b||!(+c.a.count>0)||routedNow[X])return;
    srcMatch(sd.b,"battle_endurance").forEach(x=>{const e0=+c.a.endurance||0;c.a.endurance=e0+(+x.m[1]||0);capEnd(c.a);if(c.a.endurance>e0)blog(sd.name+" · "+x.n+": Endurance +"+(c.a.endurance-e0));});});
  // an Army left with no Retinues is wiped out, and an Army that Routs is destroyed: it leaves the map and the Empire pane,
  // and any other queued Battle against it is dropped
  ["A","B"].forEach(X=>{const sd=B[X];if(!sd||sd.kind==="bandit"||String(sd.aid||"").startsWith("g:"))return;const {p,a}=sideArmy(sd);if(!p||!a)return;
    const routed=routedNow[X];if((+a.count||0)>0&&!routed)return;
    const M=mapState();Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type==="Army"&&String(c.player)===String(p.id)&&String(c.aid)===String(a.id))delete M.cells[k];});
    p.board.armies=(p.board.armies||[]).filter(x=>x!==a);blog(p.name+"'s "+armyName(a)+(routed&&(+a.count||0)>0?" Routs and is destroyed":" is wiped out")+" — removed from the map");
    if(SEL&&String(SEL.pid)===String(p.id)&&String(SEL.aid)===String(a.id))SEL=null;
    D.bqueue=bq().filter(o=>o.id===B.qid||![o.A,o.B].some(s=>s&&String(s.pid)===String(p.id)&&String(s.aid)===String(a.id)));});
  if(B.qid){D.bqueue=bq().filter(x=>x.id!==B.qid);delete B.qid;}
  let campStays=null;   // SIEGE_BOTH: the Bandits still have a defender to Battle
  if(banditSiege){const T=realmTimers(),i=T.findIndex(t=>t.kind==="siege"&&t.bandit&&String(t.bandit)===String(siegeUid));
    if(i>=0){const t=T[i],nx=win==="A"?siegeNext(t,queued.B):null;if(nx){delete t.sbq;campStays=String(siegeUid);blog("Siege Battle won — "+bqSideName(nx)+" is next");}else if(win==="A"){blog(banditSack(t));endSettlementSieges(t.tp,t.sid);}else T.splice(i,1);}}
  // a player's Siege Battle: won → Capture or Sack (Timer row; an AI besieger chooses); lost → the Siege is broken
  const sgRet=[];   // besieging Armies whose Siege this Battle broke: noted once the Battle is settled (siegeRetreat)
  if(playerSiege){const T=realmTimers(),i=T.findIndex(t=>t.kind==="siege"&&+t.n<=0&&siegeLeads(t,queued.A));
    if(i>=0){const t=T[i],nx=win==="A"?siegeNext(t,queued.B):null;delete t.sbq;if(nx)blog("Siege Battle won — "+bqSideName(nx)+" is next");else if(win==="A"){t.won=true;blog("Siege Battle won — Capture or Sack");}else{if(siegeDrop(t,queued.A.pid,queued.A.aid))blog(siegeOnTxt(t));else{T.splice(i,1);blog("Siege broken");}sgRet.push({pid:String(queued.A.pid),aid:String(queued.A.aid),why:"lost the Siege Battle"});}}}
  // Dec 20 2026 (designer): a lost Sally Forth against a player's Siege resolves the Siege at once in the besieger's favour (Capture or Sack)
  if(queued&&queued.kind==="sally"&&win==="B"&&queued.B&&queued.B.pid!=null){const T=realmTimers(),t=T.find(x=>x.kind==="siege"&&!x.bandit&&String(x.tp)===String(queued.A.pid)&&siegeLeads(x,queued.B));
    const nx=t&&siegeNext(t,queued.A);if(nx)blog("Sally Forth lost — the Siege goes on: "+bqSideName(nx)+" is still inside");
    else if(t){t.n=0;t.won=true;delete t.sbq;blog("Sally Forth lost — the Siege resolves: Capture or Sack");}}
  if(queued&&queued.kind==="sally"&&win==="B"&&queued.B&&queued.B.kind==="bandit"){const c=mapState().camps[queued.B.camp],t=c&&realmTimers().find(x=>x.kind==="siege"&&x.bandit===c.uid&&String(x.tp)===String(queued.A.pid));if(t)siegeNext(t,queued.A);}
  if(queued&&queued.kind==="sally"&&win==="A"&&queued.B&&queued.B.pid!=null)realmTimers().forEach(t=>{if(t.kind==="siege"&&siegeLeads(t,queued.B))(t.sal=t.sal||[]).push(queued.A.pid+"|"+queued.A.aid);});   // SIEGE_JOIN: it has Sallied Forth, so it needn't again
  // RULES › Beginning a Siege 3: a besieging Army that loses a Battle, Falls Back, Routs or is wiped out breaks its Siege (a Sally Forth too)
  {const fellBack=X=>!!(B.endRep&&B.endRep.sk===B.sk&&B.endRep.rows.some(r=>r.X===X&&r.fb));
    ["A","B"].forEach(X=>{const sd=B[X];if(!sd||sd.kind==="bandit"||sd.pid==null||String(sd.aid||"").startsWith("g:"))return;
      const a=sideArmy(sd).a,lost=(win&&win!==X)||fellBack(X)||!!routedNow[X]||!a||!(+a.count>0);if(!lost)return;
      const T=realmTimers();for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.kind==="siege"&&siegeHas(t,sd.pid,sd.aid)){if(siegeDrop(t,sd.pid,sd.aid))blog(siegeOnTxt(t));else{T.splice(i,1);blog("Siege broken: "+(t.label||""));}sgRet.push({pid:String(sd.pid),aid:String(sd.aid),why:fellBack(X)?"Fall Back":"lost a Battle"});}}});}
  sgRet.filter((r,i)=>sgRet.findIndex(x=>x.pid===r.pid&&x.aid===r.aid)===i).forEach(r=>{const p=pById(r.pid),a=p&&(p.board.armies||[]).find(x=>String(x.id)===r.aid);const m=a?siegeRetreat(p,a,r.why):"";if(m)blog(m);});
  // a Bandit Army goes home after every Battle (survivors re-join its camp); if it was destroyed, its camp stays and re-musters
  bHome.filter(h=>campStays==null||String(h.uid)!==campStays).forEach(h=>{const M=mapState();if(M.camps[h.k])banditReturn(h.k);else{const c=M.camps[h.home];if(c&&c.out===h.uid){delete c.out;blog("Bandit Camp @ "+h.home+" stays and re-musters (its Army was destroyed)");}}});
  if(escOn())try{escAfterBattle(win,B);}catch(e){console.warn("escalation",e);}
  if(ML)mlogAdd(ML);
  blog("Battle ended — Fatigue tokens removed");B.id=null;B.seizeSet=false;B.rev=null;B.rolls={};save();render();
}
function wireBattle(host){
  host.querySelectorAll("[data-bq-load]").forEach(b=>b.onclick=()=>{const o=bq().find(x=>x.id===b.dataset.bqLoad);if(o&&bqLoad(o)){save();render();}});
  host.querySelectorAll("[data-bq-del]").forEach(b=>b.onclick=()=>{D.bqueue=bq().filter(x=>x.id!==b.dataset.bqDel);if(battle().qid===b.dataset.bqDel)delete battle().qid;save();render();});
  const B=battle();
  host.querySelectorAll(".bsel").forEach(s=>s.onchange=()=>{const sd=B[s.dataset.x];
    if(s.dataset.f==="pid"&&s.value.startsWith("bandit:")){sd.kind="bandit";sd.camp=s.value.slice(7);sd.pid=null;sd.aid=null;
      const cp=mapState().camps[sd.camp];if(cp)armBandits(cp);}
    else{if(s.dataset.f==="pid"){sd.kind=null;sd.camp=null;sd.aid=null;}sd[s.dataset.f]=s.value||null;}
    save();render();});
  host.querySelectorAll(".bera").forEach(s=>s.onchange=()=>{const sd=B[s.dataset.x],cp=mapState().camps[sd.camp];if(!cp)return;
    const a=banditArmy(cp),cur=currentEra();if(s.value===cur){delete a.eraPick;delete a.eraPickAt;}else{a.eraPick=s.value;a.eraPickAt=cur;}
    armBandits(cp);save();render();});
  host.querySelectorAll(".bbroll").forEach(b=>b.onclick=()=>banditRollTactic(b.dataset.x));
  host.querySelectorAll("details[data-fold]").forEach(d=>d.ontoggle=()=>{BFOLD[d.dataset.fold]=d.open;});
  const startFn=()=>{
    if(!sideCalc("A")||!sideCalc("B")){flash("pick both armies first");return;}
    if(!B.id&&!B.seizeSet&&!seizeForced()){B.seize=seizeAuto();B.seizeSet=true;}
    // restart: back to the Seize the Initiative card (choose again, then Start)
    if(B.id){if(!confirm("Restart the battle?"))return;B.id=null;B.sk=1;B.round=0;B.rev=null;B.rolls={};B.strk={};B.par={};B.sv={};B.rip={};B.pendCas={};B.svd={};B.pnk={};B.ripCas={};B.brk={};B.shDest={};B.clv={};B.endRep=null;
      B.seizeSet=false;PEEK=false;TAC_SEL={};blog("Battle restarted");save();render();return;}
    ["A","B"].forEach(X=>{if(B[X].kind==="bandit"){const cp=mapState().camps[B[X].camp];if(cp)armBandits(cp);}});
    ["A","B"].forEach(X=>{const sa=sideArmy(B[X]);if(sa&&sa.a&&!sa.bandit)delete sa.a.pillage;});
    B.id=Date.now().toString(36);B.sk=1;B.round=0;B.rev=null;B.rolls={};B.strk={};B.par={};B.sv={};B.rip={};B.pendCas={};B.svd={};B.pnk={};B.ripCas={};B.brk={};B.shDest={};B.clv={};B.eq1={};B.log=[];B.endRep=null;PEEK=false;
    B.start={A:sideCalc("A").a.count||0,B:sideCalc("B").a.count||0};B.A.cas=0;B.B.cas=0;B.A.rcv=0;B.B.rcv=0;blog("Battle begins");picksBlank();save();loadPicks().then(render);};
  host.querySelectorAll("#bStart,#bStartGo").forEach(b=>b.onclick=startFn);
  host.querySelectorAll(".bseize").forEach(b=>b.onclick=()=>{B.seize=b.dataset.v;B.seizeSet=true;save();render();});
  host.querySelectorAll(".bFinish").forEach(b=>b.onclick=()=>{const why=battleOwed();if(why){flash("Before the Battle ends: "+why);return;}const qd=!!battle().qid;endBattle(b.dataset.w||null);if(qd&&!bq().length)DO.battleclose();});   // the last queued Battle: back to the Realm
  const dc=host.querySelector("#bDice");if(dc)dc.onchange=()=>{B.dice=dc.checked;if(!B.dice)AUTO_B=null;save();render();};
  const au=host.querySelector("#bAuto");if(au)au.onchange=()=>autoSet(au.checked);
  if(autoOn())autoKick();   // on by default: start it when the Battle is drawn
  const rs=host.querySelector("#bReset");if(rs)rs.onclick=()=>{B.round=(B.round||0)+1;B.rev=null;PEEK=false;blog("Tactic picks reset");picksBlank();save();loadPicks().then(render);};
  host.querySelectorAll("#bEndSk,.bEndSk2").forEach(es=>es.onclick=()=>{if(battleOutcome()){flash("The Battle is over: Finish battle");return;}const B=battle(),pb=B.endRep&&B.endRep.sk===B.sk&&B.endRep.rows.filter(brkPending).map(r=>r.X),fl=bFlow();
    if(fl&&!fl.done){const late=fl.fought&&["A","B"].some(X=>fl.can[X].panic||fl.can[X].apply);   // casualties and Panic checks can't be skipped
      if(late){flash("Resolve first: "+fl.msg.replace(/<[^>]+>/g,""));return;}
      if(!confirm("Still to do: "+fl.msg.replace(/<[^>]+>/g,"")+". End the Skirmish anyway?"))return;}
    if(pb&&pb.length){flash("Roll the Break check first: "+pb.join(", "));return;}endSkirmish();});
  host.querySelectorAll(".bBrk").forEach(b=>b.onclick=()=>rollBreakBtn(b.dataset.x));
  host.querySelectorAll(".bEndB").forEach(eb=>eb.onclick=()=>{const why=battleOwed();if(why){flash("Before the Battle ends: "+why);return;}if(confirm("End the battle"+(eb.dataset.w?" — "+eb.dataset.w+" won (Spoils of War)":" with no winner")+"? Removes Fatigue tokens."))endBattle(eb.dataset.w||null);});
  host.querySelectorAll(".btac").forEach(b=>b.onclick=()=>{const X=b.dataset.x,t=b.dataset.t,o=TAC_OPEN;TAC_SEL[X]=t;TAC_OPEN=o&&o.X===X&&o.t===t?null:{id:B.id,sk:B.sk,X,t,fresh:true};render();
    const el=TAC_OPEN&&document.querySelector(".tcp");if(el)el.scrollIntoView({block:"nearest"});});   // the card is below the Tactics: bring it into view
  host.querySelectorAll(".bswap").forEach(cb=>cb.onchange=()=>{SWAP_SEL[cb.dataset.x]=cb.checked;});
  host.querySelectorAll(".btlock").forEach(b=>b.onclick=()=>{const X=b.dataset.x,t=TAC_SEL[X];if(!t)return;delete TAC_SEL[X];tcpFold();pickTactic(X,t);});
  host.querySelectorAll(".btmode").forEach(b=>b.onclick=()=>{B[b.dataset.x].tmode=b.dataset.m;save();render();});
  host.querySelectorAll(".btrand").forEach(b=>b.onclick=()=>{const X=b.dataset.x,pool=randomTacticPool(X),t=pool[Math.floor(Math.random()*pool.length)];
    blog(X+" random Tactic → picked (hidden until reveal)");pickTactic(X,t);});
  host.querySelectorAll(".beq").forEach(sl=>sl.onchange=()=>{EQSEL[sl.dataset.x]=Object.assign({},EQSEL[sl.dataset.x],{mode:sl.value});render();});
  host.querySelectorAll(".beqb").forEach(sl=>sl.onchange=()=>{EQSEL[sl.dataset.x]=Object.assign({},EQSEL[sl.dataset.x],{b2h:sl.value==="2H"});render();});
  const pe=host.querySelector("#bpeek");if(pe)pe.onclick=()=>{PEEK=true;loadPicks().then(render);};
  host.querySelectorAll(".badj").forEach(b=>b.onclick=()=>{const X=b.dataset.x,f=b.dataset.f,dl=+b.dataset.d,sd=B[X],{a}=sideArmy(sd);
    if(f.startsWith("adj.")){sd.adj[f.slice(4)]=(+sd.adj[f.slice(4)]||0)+dl;}
    else if(f==="front"){const c=sideCalc(X);sd.front=Math.max(0,c.front+dl);}
    else if(a){a[f]=Math.max(0,(a[f]||0)+dl);if(f==="count")a.count=Math.min(a.count,Math.max(+EQ.army_max||25,a.garrison?+a.size||0:0));if(f==="endurance")capEnd(a);}
    save();render();});
  host.querySelectorAll(".bdsadj").forEach(b=>b.onclick=()=>{BADJ[b.dataset.x]=!BADJ[b.dataset.x];render();});
  host.querySelectorAll(".bshd").forEach(cb=>cb.onchange=()=>{B.shDest=B.shDest||{};B.shDest[cb.dataset.x]=cb.checked;blog(cb.dataset.x+"'s shield "+(cb.checked?"destroyed":"restored")+" (manual)");save();render();});
  host.querySelectorAll(".bstr").forEach(cb=>cb.onchange=()=>{const {a}=sideArmy(B[cb.dataset.x]);if(a){if(cb.checked)whyAdd(a,"strained","set by hand");a.strained=cb.checked;save();render();}});
  host.querySelectorAll(".broll").forEach(b=>b.onclick=()=>{const X=b.dataset.x,k=b.dataset.k,inp=host.querySelector('.bn[data-x="'+X+'"]');
    roll(X,k,(k==="Parry"||k==="Save")&&inp?Math.max(0,+inp.value||0):null);endWhenDecided();});
  host.querySelectorAll(".bcasgo").forEach(b=>b.onclick=()=>{const inp=host.querySelector('.bcas[data-x="'+b.dataset.x+'"]');applyCas(b.dataset.x,Math.max(0,+inp.value||0));endWhenDecided();});
}
setInterval(()=>{if((D.view==="battle")&&battle().id&&!editing()){const before=JSON.stringify(PICKS);loadPicks().then(()=>{if(JSON.stringify(PICKS)!==before)render();});}},2000);
// ---- Edict scoreboard ----
// RULES: any Edict repeatable; each completion = +1 shared Renown; most Edicts wins.
const EDICT_NAMES=Object.keys(EDICTS);
// the name players read for a Renown objective (RENOWN_NAMES, Dec 20 2026): Renown labels only, never a word rename
function rnName(n){return (DATA.renownNames||{})[n]||n;}
const NUMWORD={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
function edictTimerLen(e){if(+e.turns>0)return +e.turns;const m=/(\w+)\s+consecutive turns/i.exec(e.requirement||"");if(!m)return 0;
  const w=m[1].toLowerCase();return NUMWORD[w]||(+w)||0;}
function edictChoices(name,pi){const e=EDICTS[name]||{};
  if(e.type==="Standing")return DOMAINS.slice();
  if(/monument/i.test(name))return NAMES.filter(n=>R[n]&&R[n].monument);
  if(/wonder/i.test(name))return Object.keys(WON||{});
  if(e.type==="Conquest")return D.players.filter((q,j)=>j!==pi).map(q=>q.name);
  return null;}
// held Edicts (EDICTS[*].held; Monument and Wonder, Dec 3 2026, designer): each counts for the player who controls its Settlement
// (a Wonder stands in its builder's capital and goes with it when Captured: 70_rules.js captureTransfer), while it isn't Damaged.
// It is scored (announced, Renown +1) once, the first time; after that it counts wherever it is held.
function edictHeldNow(b,name){
  if(/monument/i.test(name))return [...new Set((b.placed||[]).filter(q=>!q.fac&&R[q.name]&&R[q.name].monument&&!(q.bt>0)&&!(q.dmg>0)).map(q=>q.name))];
  if(/wonder/i.test(name))return Object.keys(b.wonders||{}).filter(n=>b.wonders[n]&&!((b.itimer||{})[n]>0)&&!((b.idmg||{})[n]>0)&&!(b.facInfra||[]).includes(n));
  return [];}
function edictScored(name,l){return D.players.some(q=>((q.board.edictLog||{})[name]||[]).includes(l));}
function edictCount(p,name){const b=p.board;if((EDICTS[name]||{}).held)return edictHeldNow(b,name).filter(l=>edictScored(name,l)).length;
  return (((b.edictLog||{})[name])||[]).length;}
// RC.WAR_WEARINESS_RENOWN > 0 (trial, Dec 24 2026): Renown -N while a player has War Weariness (poModRows' own test), whatever the streak
// trial: War Weariness starts at RC.WAR_WEARINESS_MIN losses in a row (1), and with RC.WAR_WEARINESS_SIEGES a Settlement lost to a Siege
// (Capture or Sack) is a loss for its owner and ends the besieger's run of losses. One Siege is one loss: not again after its last Battle
function warLosses(b){const n=+b.lossStreak||0;return n>=(+RC.WAR_WEARINESS_MIN||1)?n:0;}
function siegeLost(t){if(!RC.WAR_WEARINESS_SIEGES||!t||t.kind!=="siege"||t.lostN)return;const from=pById(t.tp),to=pById(t.by);if(!from||!to)return;t.lostN=1;
  const x=from.board.lostTo;if(x&&x.t===tTurn()&&(x.by===String(to.id)||x.by===siegeLead(t).pid))return;from.board.lossStreak=(+from.board.lossStreak||0)+1;from.board.lossT=tTurn();to.board.lossStreak=0;}
function warWeary(p){const b=p.board;return warLosses(b)>0&&playerAtWar(String(p.id))&&!srcHas(b,"immune_war_weariness");}
function renownLost(p){const n=+RC.WAR_WEARINESS_RENOWN||0;return n&&warWeary(p)?n:0;}
// what changes a player's Renown count besides what they scored, for the Renown pop-up: War Weariness; a Vassal can't win (VASSAL_SHARES_WIN off)
function renownNote(p){const n=renownLost(p),L=[];if(n)L.push("War Weariness −"+n);if(RC.VASSAL_SHARES_WIN===false&&isVassal(p.id))L.push("Vassal");return L.join(" · ");}
function edictScoredTotal(p){return EDICT_NAMES.reduce((a,k)=>a+edictCount(p,k),0);}
function edictTotal(p){return Math.max(0,edictScoredTotal(p)-renownLost(p));}
// the sides at the end of the game, most Renown first: an Alliance (its members' Renown added up), or a player in none; a Vassal with its Suzerain.
// RC.ALLIANCE_BONUS_RENOWN > 0 (trial, Dec 24 2026): each player with their Vassals is a side, plus the bonus while in the largest Alliance (Dec 29 2026, designer: none if Alliances tie for largest)
// (RC.VASSAL_RENOWN_COUNTS false: a Vassal's own Renown isn't added to its Suzerain's)
function sideScores(){const d=diplo(),own=+RC.ALLIANCE_BONUS_RENOWN||0,S={},sz={};
  D.players.forEach(q=>{const t=topSuz(q.id),g=d.member[t],k=!own&&g?g:"solo:"+t,s=S[k]||(S[k]={k,edicts:0,treasury:0,pids:[]});if(!(own&&RC.VASSAL_RENOWN_COUNTS===false&&isVassal(q.id)))s.edicts+=edictTotal(q);s.treasury+=Math.round(+q.board.treasury||0);s.pids.push(q.id);
    if(g&&!isVassal(q.id))sz[g]=(sz[g]||0)+1;});
  if(own){const top=Math.max(0,...Object.values(sz)),one=Object.values(sz).filter(n=>n===top).length===1;if(one)D.players.forEach(q=>{const g=d.member[topSuz(q.id)];if(!isVassal(q.id)&&g&&top>1&&sz[g]===top)S["solo:"+topSuz(q.id)].edicts+=own;});}
  return Object.values(S).sort((a,b)=>b.edicts-a.edicts||b.treasury-a.treasury);}
function edictOwners(name,label){const o=[];D.players.forEach((q,j)=>{if(((q.board.edictLog||{})[name]||[]).includes(label))o.push("P"+(j+1));});return o;}
function bumpRenown(d){D.renown=Math.max(1,Math.min(+RC.RENOWN_MAX||30,(D.renown||1)+d));syncCollapse(tTurn());}
// Edicts add Renown only while EDICT_RENOWN is on (Dec 4 2026 toggle)
function edictRenown(d){if(+RC.EDICT_RENOWN)bumpRenown(d);}
// Edicts the board can see are checked when they trigger and held as pending; the Rest Phase adds them (+1 Renown each) and announces them.
// Each player completes each Edict once; a "unique" Edict once per game, for the first player.
// Sovereign Standing / Monument / Wonder: noted the moment one is held (every save); with EDICT_UNIQUE, a Domain / Monument /
// Wonder another player completed it with doesn't count. Wealth: its timer advances at the Extort step's Edict check;
// Living Saints: at the Public Order step — otherwise the timer is removed; at its length the Edict is pending.
// Duress: its own timers (below). Vassalize: at the end of the Rest Phase (70_rules.js vassalizeDue → vassalizeBy). Last Alliance Standing stays manual.
// Imperium (Lord of the Realm): counted once, as the game ends (edictEnd).
function edictCond(name,b){const e=EDICTS[name]||{};
  if(name==="Wealth")return +RC.WEALTH_EDICT_GOLD>0&&(b.treasury||0)>=+RC.WEALTH_EDICT_GOLD;
  if(name==="Living Saints")return (b.po||0)>=PO_MAX&&!poImmune(b);   // Ossuary Crypt (no Public Order effects): no Living Saints (Dec 5 2026, designer)
  return null;}
// EDICTS[*].end "reach" (Lord of the Realm; Dec 30 2026, designer): the player with the most Territories in their Reach when the game ends,
// Contested or not, every hex of the map; tied for the most = no one
function reachCounts(){const M=mapState(),g=M.grid,n={};D.players.forEach(p=>{n[String(p.id)]=0;});if(!g)return n;
  const own=reachOwners(M,g.width,g.height);Object.keys(own).forEach(k=>own[k].forEach(id=>{n[String(id)]=(n[String(id)]||0)+1;}));return n;}
function reachLeads(){const n=reachCounts(),top=Math.max(0,...Object.values(n));return top?D.players.filter(p=>n[String(p.id)]===top):[];}
function edictEnd(){EDICT_NAMES.forEach(name=>{if((EDICTS[name]||{}).end!=="reach"||D.players.some(p=>edictDone(p.board,name)))return;
  const L=reachLeads();if(L.length===1&&!edictClosed(L[0].board,name))edictPend(L[0].board,name,"");});}
// the finished Cities p Controls that p Settled (never the first capital, a captured, a converted or a traded one)
function foundedCities(p){return (p.board.settlements||[]).filter(s=>s.stl!=null&&String(s.stl)===String(p.id)&&(s.tier==="City"||s.tier==="Metropolis"));}
function edictHeld(name,b){const e=EDICTS[name]||{};
  if(e.type==="Standing")return DOMAINS.filter(d=>((b.domains||{})[d]||0)>=SOV);
  if(+e.cities>0){const p=playerOfBoard(b);return p&&foundedCities(p).length>=+e.cities?[""]:null;}   // City Founder (trial, Dec 25 2026)
  if(e.capital_tier){const s=(b.settlements||[]).find(s=>s.capital);return s&&s.tier===e.capital_tier?[""]:null;}   // Metropolis (Dec 26 2026, designer): your own capital, finished; every player may score it once
  if(/monument/i.test(name))return withBoard(b,()=>[...new Set(S.placed.filter(q=>!q.fac&&pActive(q)&&R[q.name]&&R[q.name].monument).map(q=>q.name))]);   // completed by you (a Heritage's starting piece isn't)
  if(/wonder/i.test(name))return Object.keys(b.wonders||{}).filter(n=>b.wonders[n]&&!((b.itimer||{})[n]>0)&&!(b.facInfra||[]).includes(n));
  return null;}
// an Edict with a price (EDICTS[*].buy; NEW_ECON Merchant King, Dec 23 2026): paid in the Empire Phase, after Extorts; scored with the turn's other Edicts
function edictBuyable(b,name){const c=+(EDICTS[name]||{}).buy||0;return c>0&&!edictDone(b,name)&&tPhase()==="empire"&&(+b.treasury||0)>=c?c:0;}
function edictBuy(p,name){const c=edictBuyable(p.board,name);if(!c)return false;tGold(p.board,-c,rnName(name));edictPend(p.board,name,"");noteAdd(p,rnName(name)+": paid "+c.toLocaleString()+" gold");return true;}
function edictPend(b,name,lab){b.edictPending=b.edictPending||[];b.edictPending.push({name,lab,turn:tTurn()});}
function edictIsPending(b,name,lab){return (b.edictPending||[]).some(x=>x.name===name&&x.lab===lab);}
// completed or pending for this player / closed to this player (done, or a unique Edict someone else has)
function edictDone(b,name){return ((b.edictLog||{})[name]||[]).length>0||(b.edictPending||[]).some(x=>x.name===name);}
// multi Edicts (EDICTS[*].per): one per Domain / Monument / Wonder; "first" = only the first player, "each" = every player once
function edictPer(name){return (EDICTS[name]||{}).per||"";}
// unique: closed once another player has completed it (pending doesn't close it: a same-turn tie scores for no one) or it was spent
function edictClosed(b,name){if(edictPer(name))return false;const u=!!(EDICTS[name]||{}).unique;
  return edictDone(b,name)||(u&&(edictSpent(name,"")||(D.players||[]).some(q=>q.board&&q.board!==b&&((q.board.edictLog||{})[name]||[]).length>0)));}
// spent Edicts (Nov 26 2026): two or more players completed the same one in the same turn — no one scores it, it can't be scored later
function edictSpent(name,lab){return !!((TB().edictSpent||{})[name+"|"+(lab||"")]);}
// timed Edict step (called from empEdicts (Extort step) for Wealth, empPO for Living Saints)
function edictTick(b,name){if(!EDICTS[name])return;b.edictTimers=b.edictTimers||{};
  if(edictClosed(b,name)){b.edictTimers[name]=0;return;}
  const tl=edictTimerLen(EDICTS[name]),c=edictCond(name,b);if(!tl||c==null)return;
  if(!c){b.edictTimers[name]=0;return;}
  b.edictTimers[name]=(b.edictTimers[name]||0)+1;if(b.edictTimers[name]<tl)return;
  edictPend(b,name,"");b.edictTimers[name]=0;}
// ---- Duress (EDICTS.Duress): when a player reaches PO_MIN, every other player who gave them Doubt this turn or last turn starts a
// Duress Timer on them — RC.DURESS_SOURCES "cunning": Cunning actions and Holding effects (a fostered camp's Local Unrest is its
// fosterer's Cunning); "any": any action or effect. b.duressBy = {giver id: last turn they gave Doubt}. The timers sit on the player under Duress (b.duress = {causer id: turns}); each Public Order step at PO_MIN advances them, above
// PO_MIN removes them, and at the Edict's length the causer's Edict is pending (once per player). The scoreboard timer shows each
// player's longest running one.
function srcKind(n){return R[n]?"holding":"faction";}
function duressCounts(kind){return String(RC.DURESS_SOURCES||"cunning")==="any"||kind==="cunning"||kind==="holding";}
function duressMark(b,by){if(!EDICTS.Duress)return;const v=playerOfBoard(b);if(!v)return;
  (by||[]).forEach(x=>{if(!x||x.pid==null||String(x.pid)===String(v.id)||!duressCounts(x.kind))return;(b.duressBy=b.duressBy||{})[String(x.pid)]=tTurn();});}
// Duress scores once for each player held under Duress for the first time, as Vassalize (EDICTS.Duress.per "target", Dec 3 2026, designer):
// b.wasDuress marks a player whose Duress Edict was scored; no Timer starts on them again. Two players completing it on the same
// player in the same turn: no one scores it (the Edict tie rule), and that player is spent.
function duressStart(b){if(!EDICTS.Duress||b.wasDuress||poImmune(b))return;const t=tTurn();   // Ossuary Crypt: can't be held under Duress (Dec 5 2026, designer)
  Object.keys(b.duressBy||{}).forEach(id=>{if(b.duressBy[id]<t-1)return;const q=pById(id);
    if(!q||edictClosed(q.board,"Duress"))return;b.duress=b.duress||{};if(b.duress[q.id]==null)b.duress[q.id]=0;});duressShow();}
function duressTick(b){if(!EDICTS.Duress||!b.duress)return;const v=playerOfBoard(b),tl=edictTimerLen(EDICTS.Duress);
  if((b.po||0)>PO_MIN||b.wasDuress)b.duress={};
  else{const done=[];Object.keys(b.duress).forEach(id=>{const q=pById(id);if(!q||edictClosed(q.board,"Duress")){delete b.duress[id];return;}
    b.duress[id]++;if(tl&&b.duress[id]>=tl){done.push(q);delete b.duress[id];}});
    if(done.length){b.wasDuress=true;b.duress={};if(done.length===1)edictPend(done[0].board,"Duress",v?v.name:"");
      else flash("Renown tied — no one scores it: Duress · "+(v?v.name:""));}}
  duressShow();}
function duressShow(){D.players.forEach(q=>{let m=0;D.players.forEach(v=>{const t=+(((v.board||{}).duress||{})[q.id])||0;if(t>m)m=t;});
  q.board.edictTimers=q.board.edictTimers||{};q.board.edictTimers.Duress=m;});}
// who a Public Order modifier's Doubt comes from: war (Border Tension, Invasion, Mounting Panic, State of Alarm, War Weariness) and
// a fostered camp's Local Unrest; the rest are the player's own
function poModBy(p,k){if(!p)return null;const pid=String(p.id);
  if(k==="Local Unrest"){const M=mapState();return unrestCamps(p).map(c=>M.camps[c].by).filter(Boolean).map(id=>({pid:String(id),kind:"cunning"}));}
  if(k==="Border Tension"||k==="Invasion")return intrudersOf(p).filter(x=>k==="Invasion"?x.war:!x.ally).map(x=>({pid:x.pid,kind:"war"}));
  if(k==="Mounting Panic")return realmTimers().filter(t=>t.kind==="siege"&&String(t.tp)===pid&&t.by!=null).map(t=>({pid:String(t.by),kind:"war"}));
  if(k==="State of Alarm"||k==="War Weariness")return D.players.filter(q=>!sameP(q,p)&&effPair(pid,q.id).war).map(q=>({pid:String(q.id),kind:"war"}));
  return null;}
// held Edicts (every save): a held Domain / Monument / Wonder / Metropolis goes pending; who may still score it: "per", else "unique" (edictClosed)
function edictTaken(b,name,l){return ((b.edictLog||{})[name]||[]).includes(l)||edictIsPending(b,name,l);}
function edictWatch(){const P=D.players||[];P.forEach(p=>{const b=p.board;if(!b)return;
  EDICT_NAMES.forEach(name=>{if(edictClosed(b,name))return;const held=edictHeld(name,b);if(!held)return;
    const per=edictPer(name);
    if(per){held.forEach(l=>{if(edictTaken(b,name,l)||edictSpent(name,l))return;if(per==="first"&&P.some(q=>q.board&&q.board!==b&&((q.board.edictLog||{})[name]||[]).includes(l)))return;edictPend(b,name,l);});return;}
    if(held.length)edictPend(b,name,held[0]);});});}   // Dec 26 2026: a held one that isn't "unique" (Metropolis) scores for every player, whatever EDICT_UNIQUE says
// Rest Phase: pending Edicts are added, Renown +1 each (EDICT_RENOWN), and announced
function checkEdicts(){edictWatch();const news=[];
  // a race (unique, or a "first" Domain / Wonder) two or more players complete this turn: no one scores it, and it's spent
  {const cnt={};D.players.forEach(p=>(p.board.edictPending||[]).forEach(x=>{const e=EDICTS[x.name]||{};if(!(e.unique||edictPer(x.name)==="first"))return;const k=x.name+"|"+(x.lab||"");cnt[k]=(cnt[k]||0)+1;}));
    const tie=Object.keys(cnt).filter(k=>cnt[k]>1);if(tie.length){const T=TB();T.edictSpent=T.edictSpent||{};tie.forEach(k=>{T.edictSpent[k]=tTurn();});
      D.players.forEach(p=>{p.board.edictPending=(p.board.edictPending||[]).filter(x=>!tie.includes(x.name+"|"+(x.lab||"")));});
      flash("Renown tied — no one scores it: "+tie.map(k=>{const [a,l]=k.split("|");return rnName(a)+(l?" · "+l:"");}).join(", "));}}
  D.players.forEach(p=>{const b=p.board;b.edictLog=b.edictLog||{};
    (b.edictPending||[]).forEach(x=>{(b.edictLog[x.name]=b.edictLog[x.name]||[]).push(x.lab);news.push({p:p.name,name:x.name,lab:x.lab});});
    b.edictPending=[];});
  if(news.length)edictRenown(news.length);
  TB().edictNews={turn:tTurn(),list:news};
  if(news.length)flash("Renown earned: "+news.map(edictNewsText).join(" · "));
  return news;}
function edictNewsText(n){return n.p+" — "+rnName(n.name)+(n.lab?" ("+n.lab+")":"");}
function edictBoardHTML(){
  const P=D.players,tot=P.map(edictTotal),best=Math.max(0,...tot);
  let h='<div class="tot" style="max-width:1000px"><h3 style="font-size:13px">Renown — scoreboard</h3>'+
    '<div style="overflow-x:auto"><table class="dtable edb"><thead><tr><th>Achievement</th>'+
    P.map((p,i)=>'<th style="min-width:130px">'+pTok(p,15)+' <span class="note">'+(i+1)+'</span> '+esc(p.name)+'</th>').join('')+
    '</tr></thead><tbody>';
  EDICT_NAMES.forEach((name,ek)=>{const e=EDICTS[name],tl=edictTimerLen(e);
    h+='<tr><td title="'+esc(e.requirement||"")+'"><b>'+esc(rnName(name))+'</b><div class="note">'+esc(e.type||"")+(tl?' · '+tl+'-turn timer':'')+'</div></td>';
    P.map((p,pi)=>{const L=(p.board.edictLog||{})[name]||[],ch=edictChoices(name,pi),hv=e.held?edictHeldNow(p.board,name).filter(l=>edictScored(name,l)):null;
      let c='<div style="display:flex;align-items:center;gap:6px"><span class="edn">'+edictCount(p,name)+'</span>';
      if(ch){c+='<select class="edsel" data-pi="'+pi+'" data-ek="'+ek+'" style="max-width:120px"><option value="">+ add…</option>'+
        ch.map(o=>{const own=edictOwners(name,o);return '<option value="'+esc(o)+'">'+esc(o)+(own.length?' ('+own.join(',')+')':'')+'</option>';}).join('')+'</select>';}
      else c+='<button class="edb-act" data-act="add" data-pi="'+pi+'" data-ek="'+ek+'">+</button>';
      c+='</div>';
      {const pd=(p.board.edictPending||[]).filter(x=>x.name===name);if(pd.length)c+='<div class="note" style="margin-top:4px" title="added at the Rest Phase">pending: '+pd.map(x=>esc(x.lab||"✓")).join(", ")+'</div>';}
      if(L.length)c+='<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:4px">'+
        L.map((lab,ix)=>'<span class="badge tier"'+(hv&&!hv.includes(lab)?' style="text-decoration:line-through;opacity:.6"':'')+'>'+esc(lab||"✓")+' <a href="#" class="edb-act" data-act="del" data-pi="'+pi+'" data-ek="'+ek+'" data-ix="'+ix+'" style="color:var(--upkeep);text-decoration:none">×</a></span>').join('')+'</div>';
      if(hv&&hv.some(l=>!L.includes(l)))c+='<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:4px">'+hv.filter(l=>!L.includes(l)).map(l=>'<span class="badge tier">'+esc(l)+'</span>').join('')+'</div>';
      if(e.end==="reach"&&mapState().grid)c+='<div class="note" style="margin-top:4px">'+(reachCounts()[String(p.id)]||0)+' Territories in Reach</div>';
      if(tl){const t=(p.board.edictTimers||{})[name]||0,done=t>=tl;
        c+='<div style="display:flex;align-items:center;gap:4px;margin-top:4px;font-size:11px">'+
          '<span class="note" style="color:'+(done?'var(--income)':'var(--dim)')+'">timer '+t+'/'+tl+'</span>'+
          '<button class="edb-act" data-act="tadd" data-pi="'+pi+'" data-ek="'+ek+'">+1</button>'+
          '<button class="edb-act" data-act="treset" data-pi="'+pi+'" data-ek="'+ek+'">reset</button>'+
          (done?'<button class="edb-act" data-act="claim" data-pi="'+pi+'" data-ek="'+ek+'" style="border-color:var(--income);color:var(--income)">claim</button>':'')+'</div>';}
      h+='<td style="vertical-align:top">'+c+'</td>';});
    h+='</tr>';});
  h+='<tr><td><b>Total</b></td>'+tot.map(t=>'<td class="num" style="font-size:16px;'+(t===best&&best>0?'color:var(--income);font-weight:700':'')+'">'+t+(t===best&&best>0?' ★':'')+'</td>').join('')+'</tr>';
  h+='</tbody></table></div></div>';
  return h;
}
function wireEdicts(host){
  const log=(pi,name)=>{const b=D.players[pi].board;b.edictLog=b.edictLog||{};return b.edictLog[name]=b.edictLog[name]||[];};
  host.querySelectorAll("select.edsel").forEach(sel=>{sel.onchange=()=>{if(!sel.value)return;
    log(+sel.dataset.pi,EDICT_NAMES[+sel.dataset.ek]).push(sel.value);edictRenown(1);save();render();};});
  host.querySelectorAll(".edb-act").forEach(el=>{el.onclick=ev=>{ev.preventDefault();
    const pi=+el.dataset.pi,name=EDICT_NAMES[+el.dataset.ek],b=D.players[pi].board,act=el.dataset.act;
    b.edictTimers=b.edictTimers||{};
    if(act==="add"||act==="claim"){log(pi,name).push("");edictRenown(1);}
    else if(act==="del"){log(pi,name).splice(+el.dataset.ix,1);edictRenown(-1);}
    else if(act==="tadd"){b.edictTimers[name]=(b.edictTimers[name]||0)+1;}
    else if(act==="treset"){b.edictTimers[name]=0;}
    save();render();};});
}
// ---- Renown & Domains view ----
function currentEra(){
  let best=null,bestR=-1;
  Object.keys(ERAS).forEach(e=>{const r=ERAS[e].renown;if(r<=(D.renown||1)&&r>bestR){bestR=r;best=e;}});
  return best||Object.keys(ERAS)[0];
}
// one track per Domain (cells 1..Sovereign, thresholds boxed) + the Standing effects table; markers = players at that value / Standing
const DOMC={Industry:"#4a7fc0",Prowess:"#c0463d",Cunning:"#8d8d9c",Piety:"#d4b23a"};
// a player's marker: a pawn in their colour (seat number on hover)
function pMark(p,i){{const h=heraldOf(p,14);if(h)return '<span class="pmk her" title="'+esc(p.name)+'">'+h+'</span>';}return '<span class="pmk" title="'+esc(p.name)+'"><svg width="11" height="15" viewBox="0 0 11 15"><circle cx="5.5" cy="3.6" r="3" fill="'+p.color+'" stroke="#000a" stroke-width=".8"/>'+
  '<path d="M3 7.2h5l1.4 4.6H1.6z" fill="'+p.color+'" stroke="#000a" stroke-width=".8"/><rect x=".6" y="11.8" width="9.8" height="2.6" rx="1" fill="'+p.color+'" stroke="#000a" stroke-width=".8"/></svg></span>';}
function domTrackHTML(d,ps,editable){const TH={[RIS]:"Rising",[EST]:"Established",[SOV]:"Sovereign"},one=ps.length===1?((ps[0].board.domains||{})[d]||0):null;
  let h='<div class="dbt" style="--dc:'+DOMC[d]+'">';
  for(let v=1;v<=SOV;v++){const at=ps.map((p,i)=>[p,D.players.indexOf(p)]).filter(([p])=>((p.board.domains||{})[d]||0)===v);
    h+='<div class="dbc'+(TH[v]?' th':'')+(one!=null&&v<=one?' on':'')+'"'+(editable?' data-dset="'+d+'|'+v+'"':'')+' title="'+esc(d+" "+v+(TH[v]?" · "+TH[v]:""))+'"><span class="dbn">'+v+'</span>'+
      (one==null&&at.length?'<span class="dbm">'+at.map(([p,i])=>pMark(p,i)).join('')+'</span>':'')+(TH[v]?'<span class="dbl">'+TH[v]+'</span>':'')+'</div>';}
  return h+'</div>';}
// Standings: one table — each Domain row's three Standings, the track points underlaid behind each effect (Rising 1–3,
// Established 4–6, Sovereign 7–10). Points up to the viewer's value fill; the cell lights when the viewer reaches its threshold.
// Every player's marker sits under its point; "held" = some player has reached it.
function standingEffectsHTML(){const ps=D.players,me=meP(),ST3=["Rising","Established","Sovereign"],lo={Rising:1,Established:RIS+1,Sovereign:EST+1};
  let h='<div class="tot dboard"><h3 style="font-size:13px">Standings'+(me?' <span class="note">· lit = '+esc(me.name)+'</span>':'')+'</h3>'+
    '<div class="dbxw"><table class="dtable dbfx dbx"><thead><tr><th>Domain</th>'+ST3.map(t=>'<th>'+t+' ('+STAND_THRESH[t]+')</th>').join('')+'</tr></thead><tbody>';
  DOMAINS.forEach(d=>{const mv=me?((me.board.domains||{})[d]||0):0;
    h+='<tr style="--dc:'+DOMC[d]+'"><th class="dbname">'+d+'</th>'+ST3.map(t=>{const a=lo[t],z=STAND_THRESH[t],n=z-a+1,eff=String((DBOARD[d]||{})[t]||""),ix=eff.indexOf(":"),
      held=ps.some(p=>((p.board.domains||{})[d]||0)>=z),lit=mv>=z,bfx=(BT.standingFx||{})[d+"|"+t];let u='',mk='';
      for(let v=a;v<=z;v++){const at=ps.filter(p=>((p.board.domains||{})[d]||0)===v);
        u+='<span class="dbu'+(v<=mv?' f':'')+(v===z?' th':'')+'">'+v+'</span>';
        mk+='<span class="dbum">'+at.map(p=>pMark(p,D.players.indexOf(p))).join('')+'</span>';}
      return '<td class="dbxc'+(held?' on':'')+(lit?' lit':'')+'"><div class="dbug" style="--n:'+n+'">'+u+'</div>'+
        '<div class="dbe">'+(ix>0?'<b>'+esc(eff.slice(0,ix))+'</b>'+esc(eff.slice(ix)):esc(eff))+'</div>'+(bfx?'<div class="note">Battle: '+esc(bfx)+'</div>':'')+
        '<div class="dbmk" style="--n:'+n+'">'+mk+'</div></td>';}).join('')+'</tr>';});
  return h+'</tbody></table></div></div>';}
function renderRenown(){const host=document.getElementById("viewRenown");if(!host)return;
  host.innerHTML=edictBoardHTML();wireEdicts(document.getElementById("viewRealm")||host);}

DO.battleclose=()=>{D.view="table";save();render();};
document.addEventListener("click",e=>{if(e.target.id==="viewBattle"&&document.body.classList.contains("bat-on"))DO.battleclose();});   // a click beside the pop-up
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&D.view==="battle"){if(TAC_OPEN){tcpFold();return;}D.view="table";save();render();}});
