// parity_efx.js — replays effect_registry.py's patterns with JavaScript RegExp, the way the board used to read text at
// runtime, and compares with the hits Python shipped in DATA.efx. Exit 1 on any difference.
//   node parity_efx.js settlement_board.html [python]      (run from references/; python defaults to "python")
// The board's DATA is read from the built page; the patterns from effect_registry.REG (via python).
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const html=fs.readFileSync(process.argv[2],"utf8"),m=/const DATA = (\{[\s\S]*?\});\r?\nconst R = DATA/.exec(html);
if(!m){console.log("DATA not found in "+process.argv[2]);process.exit(2);}
const D=JSON.parse(m[1]);
const REG=JSON.parse(execFileSync(process.argv[3]||"python",["-c","import sys,json;sys.path.insert(0,sys.argv[1]);import effect_registry as E;print(json.dumps({k:list(v) for k,v in E.REG.items()}))",__dirname],{encoding:"utf8"}));
const R=D.records,INFRA=D.infra,WON=D.wonders,FAC=D.factions||{},EFX=D.efx||{};
const src=[];
// "gain <keyword>" -> its rule (DATA.kwRules), as effect_registry.kw_expand does
// "Immune A, B & C" -> "Immune A; Immune B; Immune C" (renown_data expand_immune_lists, Dec 20 2026)
const IMM=t=>String(t||"").split(";").map(cl=>{const m=/^(\s*)(Immune)\s+(.+?)(\s*)$/s.exec(cl);if(!m)return cl;const it=m[3].split(/\s*,\s*(?:&\s*|and\s+)?|\s+&\s+|\s+and\s+/).filter(x=>x.trim());
  if(it.length<2||!it.every(x=>/^[A-Z][\w']*(?: [A-Z][\w']*)*$/.test(x.trim())))return cl;return m[1]+it.map(x=>m[2]+" "+x.trim()).join("; ")+m[4];}).join(";");
const X=t=>Object.entries(D.kwRules||{}).reduce((s,[k,r])=>s.replace(new RegExp("\\bgains?\\s+"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","gi"),()=>String(r).replace(/[. ]+$/,""))
  .replace(new RegExp("(^|;\\s*)"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=\\s*\\.?\\s*(?:;|$))","gi"),(m,a)=>a+String(r).replace(/[. ]+$/,"")),IMM(t||""));
Object.keys(R).forEach(n=>{src.push(["h:"+n,n,"h",X(R[n].innate_raw)]);if(R[n].mastery_raw)src.push(["hm:"+n,n,"hm",X(R[n].mastery_raw)]);});
Object.keys(INFRA).forEach(n=>src.push(["i:"+n,n,"i",X(INFRA[n].effect_raw)]));
Object.keys(WON).forEach(n=>src.push(["w:"+n,n,"w",X(WON[n].effect_raw)]));
Object.keys(FAC).forEach(n=>{const m=X(String(FAC[n].mechanic||""));if(!m)return;src.push(["f:"+n,n,"f",m.replace(/\*\*/g,"")]);src.push(["F:"+n,n,"F",m]);});
const norm=a=>JSON.stringify(a,(k,v)=>v===undefined?null:v);
const arr=m=>Array.from(m);
let bad=0,checked=0;
function cmp(key,id,js,py){checked++;if(norm(js)!==norm(py||[])){bad++;if(bad<=25)console.log("DIFF",key,id,"\n  js:",norm(js),"\n  py:",norm(py||[]));}}
const kindLetter=k=>k==="hm"?"M":k;
src.forEach(([key,name,kind,text])=>{const E=EFX[key]||{};
  Object.keys(REG).forEach(id=>{const [sc,kinds,p]=REG[id];if(!kinds.includes(kindLetter(kind)))return;
    let hits=[];
    if(sc==="clause")String(text).split(/;|\.\s+|\.$/).forEach(c=>{const m=new RegExp(p,"i").exec(c.trim());if(m)hits.push(arr(m));});
    else if(sc==="craw")String(text).split(/;|\.\s+|\.$/).forEach(c=>{const m=new RegExp(p,"i").exec(c);if(m)hits.push(arr(m));});
    else if(sc==="text"){const m=String(text).match(new RegExp(p,"i"));if(m)hits.push(arr(m));}
    else if(sc==="all"){const re=new RegExp(p,"gi");let m;while((m=re.exec(text)))hits.push(arr(m));}
    else if(sc==="json"){const m=JSON.stringify(INFRA[name]||WON[name]||{}).match(new RegExp(p,"i"));if(m)hits.push(arr(m));}
    cmp(key,id,hits,E[id]);});
  if("hiwf".includes(kind)&&kind.length===1){
    // once-per tracker rows (old onceEffects)
    const ONCE_RE=/\b(?:Once\s*\/\s*turn|Once per turn|Once per game|Once per \w+ Phase|\d+x\s*(?:\/\s*turn|per \w+ Phase|in the \w+ Phase)|Up to (?:\w+) times (?:per turn|per \w+ Phase|in the \w+ Phase)|Each turn|Every turn|Every Skirmish|At the Start of the Empire Phase|Each Empire Phase(?=: one Army))\b|\bmay\b(?!\s+not)/i;
    const XCH_RE=/(?:(\d+)x|Up to (\w+) times)\s*(?:\/\s*turn|per turn|per \w+ Phase|in the \w+ Phase):?\s*(?:exchange|spend) (\d+) gold for (?:(\d+) Influence|Influence \+(\d+))/i,
      NUMW={one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",twice:"2"},xch=m=>[m[0],m[1]||NUMW[String(m[2]||"").toLowerCase()]||m[2],m[3],m[4]??null,m[5]??null];
    const oncePhase=c=>{if(/\bOnce per turn\b/i.test(c))return "turn";const m=/per (\w+) Phase|At the (Start) of the Empire Phase|\bin the (\w+) Phase\b|(?:^|: )(Intrigue|Tally) Phase(?: end)?:|Each (Empire) Phase:/i.exec(c);if(!m)return "";return m[1]?m[1].toLowerCase():m[3]?m[3].toLowerCase():m[4]?m[4].toLowerCase():"empire";};
    const once=[];String(text).split(/;|\.\s+|\.$/).forEach(c=>{c=c.trim();if(!c||!ONCE_RE.test(c)||new RegExp(REG.siege_double[2]+"|"+REG.first_doubt[2]+"|"+REG.forge_retry[2]+"|"+REG.puppet_vote[2],"i").test(c))return;const i=c.search(ONCE_RE);let cm=c.lastIndexOf(", ",i);const lm=/^(?:Each Empire Phase|Once per \w+ Phase|Intrigue Phase|Tally Phase(?: end)?): /i.exec(c);if(lm&&lm[0].length<=i&&lm[0].length-2>cm)cm=lm[0].length-2;if(cm>0)c=c.slice(cm+2);
      const x=XCH_RE.exec(c);once.push({c,ph:oncePhase(c),game:/Once per game/i.test(c),x:x?xch(x):null});});
    cmp(key,"_once",once,(E._once||[]).map(o=>({c:o.c,ph:o.ph,game:o.game,x:o.x})));
    // can't-restrictions (old actRestrict scan, before its per-action filter)
    const cant=[];String(text).split(/;|\.\s+|\.$/).forEach(cl=>{const re=/(?:can.t|cannot)\s+(.+?)(?=,?\s+and\s+(?:you\s+)?(?:can.t|cannot)\b|$)/gi;let m;
      while((m=re.exec(cl))){const c=m[1];if(/^(?:be the target|be in an Alliance|pursue|build|equip|use shields|gain Immune|exceed|refuse|choose|vote|be modified|be Razed)|\bon you$|^target you\b/i.test(c))continue;cant.push(c);}});
    cmp(key,"_cant",cant,E._cant);}
  // Speed clauses (old spClauses + speedOf / scanO classification)
  const SP_RE=/Speed\s*([+\-−])\s?(\d+)/i;
  const spRows=(t,fac)=>{t=String(t||"").replace(/\*\*/g,"");if(fac)t=t.replace(/don.t gain Speed[^.;]*/ig,"");
    return t.split(/[;.]\s*/).filter(c=>SP_RE.test(c)).map(c=>{const m=SP_RE.exec(c),r={c,v:(m[1]==="+"?1:-1)*(+m[2]),yp:/your (?:Reach|Province)/i.test(c),en:/Enemy/i.test(c),na:/non-allied/i.test(c)};
      if(/start a (?:Move|Prowess) action (?:in|within) (?:your )?(?:Reach|Province)/i.test(c))r.k="startProv";else if(/your (?:Reach|Province)|non-allied|Enemy/i.test(c))r.k="others";
      else{const ms=/in (Spring|Summer|Fall|Winter)/i.exec(c);if(ms){r.k="season";r.s=ms[1];}else if(/\b(while|if|when)\b/i.test(c))r.k="cond";else r.k="plain";}
      return r;});};
  const srt=L=>(L||[]).map(r=>{const o={};Object.keys(r).sort().forEach(k=>o[k]=r[k]);return o;});
  if(kind==="h"||kind==="i")cmp(key,"_sp",srt(spRows(text)),srt(E._sp));
  if(kind==="F"){cmp(key,"_sp",srt(spRows(text,true)),srt(E._sp));cmp(key,"_spo",srt(spRows(text)),srt(E._spo));}
});
console.log((bad?"FAIL ":"OK ")+checked+" checks, "+bad+" differences");process.exit(bad?1:0);
