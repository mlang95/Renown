// Simple equipment (build RENOWN_SIMPLE_GEAR=1, DATA.simpleGear): no Equip step. Each Force's kit is its Retinue's base
// (SIMPLE_GEAR_BASE) with the best AP / Initiative / Save its owner's active Holdings set; signed Initiative lines go on the
// kit's shield (a penalty part), "gain Shielded X" is that shield's Shielded, Ward = Articulated on the kit's armour.
// Keyword lines ("gain Deadly", "Parry 7", "gain Hook 1") arrive as Holding tokens (holding_combat_tags) like any other.
const SG=DATA.simpleGear||null;
function sgOn(){return !!SG;}
function sgKitOf(p,ret){const b=(SG.base||{})[ret]||{init:2,ap:0,save:10,tags:[]},NM=SG.names||{};
  const k={ap:+b.ap||0,init:+b.init||0,save:+b.save||10,mod:0,sh:0,ward:0,tags:[].concat(b.tags||[]),nW:"",nI:"",nA:"",nS:""};
  // best value wins; on a tie the Holding with a gear name (SIMPLE_GEAR_NAMES) names it
  const take=(cur,v,better,n,slot)=>{if(better(v,cur)||(v===cur&&!k[slot]&&NM[n])){if(NM[n]||better(v,cur))k[slot]=NM[n]||"";return v;}return cur;};
  withBoard(p.board,()=>Object.keys(PC).sort().forEach(n=>{if(!(PC[n]>0))return;const s=(SG.nodes||{})[n];if(!s)return;
    if(s.ap!=null)k.ap=take(k.ap,+s.ap,(a,c)=>a<c,n,"nW");
    if(s.init!=null)k.init=take(k.init,+s.init,(a,c)=>a>c,n,"nI");
    if(s.save!=null)k.save=take(k.save,+s.save,(a,c)=>a<c,n,"nA");
    if(s.init_mod)k.mod+=+s.init_mod;if(s.pierce)k.pierce=(k.pierce||0)+(+s.pierce);if(s.shielded)k.sh=take(k.sh,+s.shielded,(a,c)=>a>c,n,"nS");
    if(s.ward){k.ward=+s.ward;if(NM[n]&&!k.nWard)k.nWard=NM[n];}}));
  k.ap=Math.max(SG.apCap!=null?+SG.apCap:-10,k.ap-(k.pierce||0));   // Pierce X: after the best set AP, stacking
  return k;}
function sgKeys(p,ret,k){const t=" ("+(p.name||("P"+p.id))+(ret&&ret!=="Levy"?", "+ret:"")+")";k=k||{};
  return {w:(k.nW||k.nI||"Arms")+t,ar:(k.nA||k.nWard||"Armour")+t,sh:(k.nS||"Shield")+t};}
// ---- packages (build RENOWN_SHORT_PATHS=1, SG.packages): Holdings name whole weapons ("Spear (1, 3)") and armour ("Chainmail (Save 6)").
// Each Army fights with one weapon its owner's Holdings give, and may take the Tower Shield; same rule as package_kits in the data.
const SGP=!!(SG&&SG.packages);
function sgOptions(p,ret){const b=(SG.base||{})[ret]||{init:2,ap:0,save:10,tags:[]},cap=SG.apCap!=null?+SG.apCap:-10,W={},k={save:+b.save||10,sv:0,mod:0,sh:0,ward:0,nA:""};let pierce=0,tower=null;
  withBoard(p.board,()=>Object.keys(PC).sort().forEach(n=>{if(!(PC[n]>0))return;const s=(SG.nodes||{})[n];if(!s)return;
    (s.weapons||[]).forEach(w=>{W[w.n]=w;});if(s.save!=null&&(+s.save<k.save||(+s.save===k.save&&!k.nA))){k.save=+s.save;k.nA=s.armor||"";}
    k.sv+=+s.save_mod||0;k.mod+=+s.init_mod||0;pierce+=+s.pierce||0;k.sh=Math.max(k.sh,+s.shielded||0);if(s.ward)k.ward=+s.ward;if(s.tower)tower=s.tower;}));
  const own={n:"",ap:+b.ap||0,init:+b.init||0,ranged:false},all=[own].concat(Object.values(W)),ap=v=>Math.max(cap,v-pierce);
  const L=all.filter(w=>!all.some(v=>v!==w&&!!v.ranged===!!w.ranged&&v.ap<=w.ap&&v.init>=w.init&&(v.ap!==w.ap||v.init!==w.init))),out=[];
  L.forEach(w=>{const pr=w.ranged?W[(SG.pair||{})[w.n]]:null;(tower?[null,tower]:[null]).forEach(t=>{const m=w.ranged?pr:w;
    out.push(Object.assign({},k,{n:w.n,tower:!!t,melee:m?{n:m.n,ap:ap(m.ap),init:m.init}:null,ranged:w.ranged?{n:w.n,ap:ap(w.ap),init:w.init,tags:[].concat((SG.ranged||{})[w.n]||[])}:null,
      sh:t?Math.max(k.sh,+t.shielded||0):k.sh,mod:k.mod+(t?+t.init||0:0)}));});});
  return out;}
// how good a kit is, for the pick an Army starts with and for the bots (SG.worth: points per AP, Initiative and Shielded, from the combat lab)
function sgWorth(o){const w=SG.worth||{},cap=+BT.initMax||5,f=x=>-x.ap*(+w.ap||1)+Math.min(cap,x.init+o.mod)*(+w.init||0);
  const one=o.ranged&&o.ranged.tags.includes("One-Shot");return (o.ranged?(one&&o.melee?(f(o.ranged)+2*f(o.melee))/3:f(o.ranged)):f(o.melee))+o.sh*(+w.shielded||0);}
function sgPick(p,a){const L=sgOptions(p,a.retinue||"Levy"),best=M=>M.slice().sort((x,y)=>sgWorth(y)-sgWorth(x))[0];
  let M=L;if(a.sgW!=null&&L.some(o=>o.n===a.sgW))M=M.filter(o=>o.n===a.sgW);if(a.sgT!=null&&M.some(o=>o.tower===!!a.sgT))M=M.filter(o=>o.tower===!!a.sgT);return best(M);}
function sgItems(p,ret,o){const t=" ("+(p.name||("P"+p.id))+(ret&&ret!=="Levy"?", "+ret:"")+")",K={w:"Farm Tools",r:"None",ar:(o.nA||"Armour")+t,sh:(o.tower?"Tower Shield":"Shield")+t};
  if(o.melee){K.w=(o.melee.n||"Arms")+t;EQ.weapons[K.w]={ap:o.melee.ap,init:o.melee.init,tier:"Kit",tags:[]};}
  if(o.ranged){K.r=o.ranged.n+t;EQ.ranged[K.r]={ap:o.ranged.ap,init:o.ranged.init,tier:"Kit",tags:o.ranged.tags};}
  EQ.armors[K.ar]={save:o.save,tier:"Kit",tags:o.ward&&ARTIC?[ARTIC]:[]};
  EQ.shields[K.sh]={save_bonus:o.sv,init:o.mod,tier:"Kit",tags:o.sh?["Shielded "+o.sh]:[]};return K;}
function sgSet(p,a){const o=sgPick(p,a),K=sgItems(p,a.retinue||"Levy",o);a.weapon=K.w;a.armor=K.ar;a.shield=K.sh;a.ranged=K.r;a.weapon2h="None";a.ranged2="None";return o;}
// Weapon and Tower Shield choices on an Army's (or the Garrisons') loadout row
function sgFields(p,a,lo){if(!SGP||!p)return;const L=sgOptions(p,a.retinue||"Levy"),cur=sgSet(p,a),wn=[...new Set(L.map(o=>o.n))];
  const add=(lab,items,v,on)=>{const f=document.createElement("div");f.className="fld";f.innerHTML="<label>"+lab+"</label>";const s=document.createElement("select");
    items.forEach(([k,t])=>{const o=document.createElement("option");o.value=k;o.textContent=t;s.appendChild(o);});s.value=v;s.onchange=()=>{on(s.value);sgSet(p,a);save();render();};f.appendChild(s);lo.appendChild(f);};
  const desc=n=>{const o=L.find(x=>x.n===n),x=o.ranged||o.melee;return (n||"Retinue's own arms")+" (AP "+x.ap+", Initiative "+(x.init>=0?"+":"")+x.init+")"+(o.ranged&&o.melee?" + "+o.melee.n:"");};
  if(wn.length>1)add("Weapon",wn.map(n=>[n,desc(n)]),cur.n,v=>{a.sgW=v;});
  if(L.some(o=>o.tower))add("Tower Shield",[["0","No"],["1","Yes"]],cur.tower?"1":"0",v=>{a.sgT=v==="1";});}

function sgSync(p){if(!SG||!p||!p.board)return;const seen={};
  if(SGP){(p.board.armies||[]).concat(p.board.garrison?[p.board.garrison]:[]).forEach(a=>sgSet(p,a));return;}
  (p.board.armies||[]).forEach(a=>{const ret=a.retinue||"Levy";if(!seen[ret]){const k=sgKitOf(p,ret),K=sgKeys(p,ret,k);
      EQ.weapons[K.w]={ap:k.ap,init:k.init,tier:"Kit",tags:k.tags};
      EQ.armors[K.ar]={save:k.save,tier:"Kit",tags:k.ward&&ARTIC?[ARTIC]:[]};
      EQ.shields[K.sh]={save_bonus:0,init:k.mod,tier:"Kit",tags:k.sh?["Shielded "+k.sh]:[]};seen[ret]=K;}
    const K=seen[ret];a.weapon=K.w;a.armor=K.ar;a.shield=K.sh;a.ranged="None";a.weapon2h="None";a.ranged2="None";});}
function sgSyncAll(){if(SG)(D.players||[]).forEach(sgSync);}
// the AI's outfit in simple mode: its Retinue choice stands, the gear is the kit
function sgAiKit(p,v){if(!SG||!v)return v;
  if(SGP){const a={retinue:v.retinue||"Levy"};sgSet(p,a);return Object.assign({},v,{weapon:a.weapon,armor:a.armor,shield:a.shield,ranged:a.ranged});}
  const ret=v.retinue||"Levy",k=sgKitOf(p,ret),K=sgKeys(p,ret,k);
  EQ.weapons[K.w]={ap:k.ap,init:k.init,tier:"Kit",tags:k.tags};EQ.armors[K.ar]={save:k.save,tier:"Kit",tags:k.ward&&ARTIC?[ARTIC]:[]};
  EQ.shields[K.sh]={save_bonus:0,init:k.mod,tier:"Kit",tags:k.sh?["Shielded "+k.sh]:[]};
  return Object.assign({},v,{weapon:K.w,armor:K.ar,shield:K.sh,ranged:"None"});}
