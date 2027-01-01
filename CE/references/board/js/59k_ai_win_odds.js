// ---- AI: Battle odds that count Standings (Dec 2 2026) -------------------------------------------------------------------------
// q8 (112 games, 40 turns): Bandit attacks in the Zenith Era were predicted to win 88% of the time and won 63%. Bandits hold a
// Standing by Era (Bandits era_standing: Prowess = Cunning = Untested / Rising / Established / Sovereign), and Standings carry
// Battle effects (STANDING_EFFECTS): Prowess Established Gain Parry, Prowess Sovereign Immune Blunder, Cunning Established
// Opponent gains Strained, Cunning Sovereign Opponent gains Blunder in the first Skirmish. aiWinChance (a fit on Founding-Era
// Bandit Battles) counted none of them, for Bandits or players. Real-engine lab (2,824 Battles, random kits, sizes, Eras and the
// player's Prowess / Cunning; board_h18): predicted 0.68 at Zenith, won 0.38; a side that Blunders in the first Skirmish won 0.35
// where 0.69 was predicted.
// Now each side's Standing effects are counted: its Parry chance against the other side's Strikes (Gain Parry or a Parry token,
// none with an Unbalanced / No Parry weapon or shield, Parry +1 and the enemy's Unstoppable move it) scales the hits it takes in
// the fight value; Strained (its own token or the enemy's Cunning Established, unless Immune Strained) and a first-Skirmish
// Blunder (the enemy's Cunning Sovereign, unless Immune Blunder) are terms of their own; Morale is the Army's modified Morale
// (effMorale: Fatigue, Public Order bands, Standing Morale). Fit on the lab above (logistic, two thirds to fit, one third to
// test: log loss 0.465 -> 0.274, called right 81% -> 88%), then scaled to real games (z x 0.65 + 0.94): lab Armies have a
// two-turn board, real ones carry Holding tokens the fight value doesn't count, and the lab fit alone called Battles it gave
// under 20% far too low (15 of 220 traced Battles, 40% won). 220 Battles in 18 traced games (board_h19 with the old model's
// decisions), two-fold out of sample: log loss old 0.374 -> 0.321; Zenith Bandits predicted 0.83 -> 0.76 (won 0.74); a side
// that Blunders first 0.77 -> 0.60 (won 0.62).
// A hypothetical Army (aiKit's candidates, aiRetStrength, aiGearNeed, aiWarRebuild) counts its seat's Standings (AI_WC_SELF);
// aiBanditRef's Army counts the Era's Bandit Standing.
// Knob: AI_WIN_ODDS (env AI_WIN_ODDS as JSON; {"on":0} = the old model; c = the coefficients [intercept, fight value, size,
// Morale, Strained, Blunder]). The values are AI weights, not rules numbers.
const AI_WIN_ODDS=Object.assign({on:1,c:[0.63,0.97,1.89,2.24,-0.33,-1.37]},globalThis.AI_WIN_ODDS_OVERRIDE||{});
let AI_WC_SELF=null;
const AI_WS_C={};
// an Army's side: its seat (null for Bandits), Domain values, Holding / Faction combat tokens (with counts)
function aiWinSide(a){const none={p:null,dv:{},tok:new Set(),tokN:{},ban:false};if(!a)return none;
  if(a.label==="Bandits"||a._ban){const v=banditDomain(+a.count||0);return {p:null,dv:{Prowess:v,Cunning:v},tok:new Set(),tokN:{},ban:true};}
  const p=aiArmyOwner(a)||(a.garrison?D.players.find(q=>Object.values((q.board||{}).garrisons||{}).includes(a)):null)||AI_WC_SELF;if(!p)return none;
  const b=p.board,key=[tTurn(),(b.placed||[]).length,Object.keys(b.infra||{}).length,b.faction||""].join("|");let c=AI_WS_C[p.id];
  if(!c||c.key!==key){const tokN={};sideUnlocks0(p).mods.forEach(m=>{tokN[m.tok]=(tokN[m.tok]||0)+1;});c=AI_WS_C[p.id]={key,tok:new Set(Object.keys(tokN)),tokN};}
  return {p,dv:b.domains||{},tok:c.tok,tokN:c.tokN,ban:false};}
// side a (side s) against Army o (side so): its Parry chance against o's Strikes, Strained, Blunder in the first Skirmish
function aiWinFx(a,s,o,so){const F=BT.faces||10,k=aiKitOf(a),w=k.wo,sh=EQ.shields[k.sh]||{},ar=EQ.armors[k.ar]||{},rt=EQ.retinues[k.ret]||{};
  const tags=new Set([].concat(w.tags||[],sh.tags||[],ar.tags||[],rt.tags||[])),has=t=>s.tok.has(t)||tags.has(t);
  const fx=standingFxOf(s.dv),ofx=standingFxOf(so.dv),ow=aiKitOf(o).wo;
  const awk=(w.tags||[]).includes(UNBAL)||(sh.tags||[]).includes(UNBAL);
  const canP=(fx.some(f=>/Gain Parry/i.test(f.text))||has("Parry"))&&!awk;
  const pPlus=(s.tokN["Parry +1"]||0)+(w.tags||[]).filter(t=>t==="Parry +1").length,oUn=(ow.tags||[]).includes("Unstoppable")||so.tok.has("Unstoppable");
  const thr=(BT.parryBase||8)-pPlus*(BT.improvedParryMod??1)+(oUn?(BT.unstoppableMod??2):0);
  const parry=canP?Math.max(0,Math.min(0.9,(F+1-thr)/F)):0;
  const strained=!has("Immune Strained")&&(!!a.strained||ofx.some(f=>/Opponent gains Strained/i.test(f.text)))&&
    !(s.p&&!a.garrison&&a.sid==null&&!a.inAlly&&(o.garrison||o.sid!=null||o.inAlly)&&srcHas(s.p.board,"immune_strain_siege"));   // Siege Camp: a Garrison or an Army inside is only fought in a Siege
  const blunder=!fx.some(f=>/Immune Blunder/i.test(f.text))&&ofx.some(f=>/Opponent gains Blunder in the first Skirmish/i.test(f.text));
  return {parry,strained:strained?1:0,blunder:blunder?1:0};}
// chance to pass a Break check on the Army's modified Morale
function aiMoralePass(a){const F=BT.faces||10;let m;try{m=effMorale(a);}catch(e){m=null;}
  if(m==null||!isFinite(m)){const r=EQ.retinues[a.retinue||"Levy"]||{};m=(+r.shaking||6)+(+a.fatigue||0)*(+(DATA.rulesConst||{}).FATIGUE_MORALE||1);}
  return Math.max(0.05,Math.min(1,(F+1-m)/F));}
function aiWinFeat(a,b){const s=aiWinSide(a),t=aiWinSide(b),fa=aiWinFx(a,s,b,t),fb=aiWinFx(b,t,a,s),x=aiKitOf(a),y=aiKitOf(b);
  return {lf:Math.log(Math.max(1e-3,aiFightValue(a,b)))+Math.log(1-fb.parry)-Math.log(1-fa.parry),ln:Math.log(Math.max(0.05,x.n/Math.max(1,y.n))),
    lm:Math.log(aiMoralePass(a)/aiMoralePass(b)),st:fa.strained-fb.strained,bl:fa.blunder-fb.blunder,fa,fb};}
const aiWinChance0=aiWinChance;
aiWinChance=function(a,b){if(!AI_WIN_ODDS.on)return aiWinChance0(a,b);const f=aiWinFeat(a,b),c=AI_WIN_ODDS.c;
  const z=c[0]+c[1]*f.lf+c[2]*f.ln+c[3]*f.lm+c[4]*f.st+c[5]*f.bl;return 1/(1+Math.exp(-z));};
// hypothetical Armies count their seat's Standings; this Era's Bandit Army counts the Bandits' Standing
{const _r=aiBanditRef;aiBanditRef=function(){return Object.assign(_r(),{_ban:1});};}
const aiWithSelf=(p,fn)=>{const o=AI_WC_SELF;AI_WC_SELF=p;try{return fn();}finally{AI_WC_SELF=o;}};
{const _k=aiKit;aiKit=function(p){return aiWithSelf(p,()=>_k(p));};}
{const _r=aiRetStrength;aiRetStrength=function(p,n){return aiWithSelf(p,()=>_r(p,n));};}
{const _g=aiGearNeed;aiGearNeed=function(p){return aiWithSelf(p,()=>_g(p));};}
{const _w=aiWarRebuild;aiWarRebuild=function(p,q){return aiWithSelf(p,()=>_w(p,q));};}
