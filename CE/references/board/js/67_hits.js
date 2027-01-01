// ===================== WHAT WAS DONE TO YOU: A CARD IN THE MIDDLE OF THE MAP (Jan 1 2027, designer) =====================
// "a center map pop up for whenever you're the target of something", "targeted by any effect".
// D.hits, shared with every device: {id, t (turn), to, by (a player's id, "b" = Bandits), act (the action, or the Holding or reason behind it; "+..." = what
// came of an action, HIT_V), obj (what was hit), k (its Territory), g / d / f (Gold, Doubt, Faith in all), x: [other effects], c (from an action),
// a (happens by itself each Empire Phase: two or more are one line, hitLines)}.
// Recorded where each effect is applied (hitAdd), for people's seats only. An action is one line for each player it touches, whatever it does to them
// (hitOpen ... hitShut). Each player's card shows the lines they haven't closed yet, here or on another device. Display only: no rule reads it.
let HIT=null,HIT_N=0,HIT_ON="",HIT_T=0,HIT_SIDE=false;
const HIT_KEEP=6;   // turns a line nobody has read yet is kept
const HIT_V={"Raze":"Razed your {o}","Sabotage":"Sabotaged your {o}","Destabilize":"Destabilized {o}","Intercept Caravan":"Intercepted your Caravan","Foster Rebellion":"Fostered Rebellion against you",
  "Tithe":"Tithed you","Send Missionaries":"sent Missionaries to you","Spread Truth":"Spread Truth","Convert":"began to Convert {o}","Declare War":"Declared War on you","Sacred War":"declared a Sacred War on you",
  "Pillage":"began to Pillage {o}","Lay Siege":"laid Siege to {o}","End Treaty":"ended your {o}","Spoils of War":"collected Spoils of War","Suzerain (Spring)":"Extorted you, their Vassal",
  "+War":"joined the war against you","+WarD":"is At War with you (Defensive Alliance)","+SW":"is on a Sacred War with you","+Won":"won the Siege of {o}","+Join":"joined the Siege of {o}","+Capture":"Captured {o}","+Destroy":"destroyed {o}",
  "+Sack":"Sacked {o}","+Convert":"Converted {o}","+Tax":"collected the Tax Income of {o}","+Trade":"collected your Trade Income","+Vassal":"made you their Vassal","+Left":"left your {o}","+Merc":"broke your mercenary deal"};
function hitWho(by){return by==null?"":by==="b"?"b":String(by.id!=null?by.id:by);}
function hitOpen(by,act){const was=HIT;HIT={by:hitWho(by),act:String(act||""),ids:{}};return was;}
function hitShut(was){HIT=was||null;}
function hitAdd(q,by,act,o){if(!q||!q.board||aiOn(q)||!D.started||setupOn())return null;o=o||{};const b=hitWho(by),to=String(q.id),T=tTurn();if(!b||b===to)return null;
  const a=String(act||""),seen=PT(q).hitSeen||{},bare=!o.x&&!o.obj&&act!=="+WarD",c=HIT&&HIT.by===b&&(bare||a===HIT.act)?HIT:null,A=c?c.act:a;if(!A)return null;
  const L=D.hits=(D.hits||[]).filter(x=>x.t<=T&&(x.t>=T-1||(x.t>=T-HIT_KEEP&&!((PT(pById(x.to)||q).hitSeen||{})[x.id]))));
  let e=c?L.find(x=>x.id===c.ids[to]):L.find(x=>!x.c&&x.t===T&&x.to===to&&x.by===b&&x.act===A&&(x.obj||"")===(o.obj||"")&&!seen[x.id]);
  if(!e){e={id:Date.now().toString(36)+"."+b+"."+to+".h"+(++HIT_N),t:T,to,by:b,act:A};if(c){e.c=1;c.ids[to]=e.id;}L.push(e);}   // by and to in the id: two devices can add a line in the same millisecond; no Math.random (see mlogAdd)
  ["g","d","f"].forEach(k=>{if(+o[k])e[k]=(+e[k]||0)+(+o[k]);});["obj","k"].forEach(k=>{if(o[k]&&!e[k])e[k]=String(o[k]);});
  (o.x||[]).forEach(t=>{if(t&&!(e.x||[]).includes(t))(e.x=e.x||[]).push(String(t));});return e;}
// Gold Extorted from a board, Doubt given to one: {b: board} / {camp}, and gainDoubt's by [{pid, kind, src}]
function hitGold(from,to,t,why){if(!(t>0)||!from||!from.b||!to)return;const q=playerOfBoard(from.b),p=to.camp?"b":to.b&&playerOfBoard(to.b);if(q&&p)hitAdd(q,p,why==="army upkeep"?"Danegeld":String(why||"Extort").replace(/^Bandit /,""),{g:t});}
function hitDoubt(b,n,by){const q=playerOfBoard(b),x=(by||[])[0];if(q&&x&&x.pid!=null&&!x.mute)hitAdd(q,x.pid,x.src||({war:"Conquest",cunning:"Cunning",piety:"Piety"})[x.kind]||"Doubt",{d:n});}
// this Empire Phase's Doubt and Faith from other players' Holdings and Standings (empPO): left = each Doubt row's amount after reductions
function hitRows(b,left,n0){const q=playerOfBoard(b);if(!q||aiOn(q))return;let i=0;poModRows(b).forEach(r=>{if(!(r.n>0))return;const n=r.side==="doubt"?left[n0+i++]:r.n,x=(r.by||[])[0];
  if(x&&!((POM[r.side]||{})[r.k])&&n>0){const e=hitAdd(q,x.pid,String(r.k).split(" · ")[0],{[r.side==="doubt"?"d":"f"]:n});if(e)e.a=1;}});}
// an Edict by its id ("E:player:Domain:n"): whose it is, in words
function hitEdict(id){const z=String(id||"").split(":");if(z[0]==="E"&&pById(z[1]))return {p:pById(z[1]),dom:z[2]};const E=(tSim().plan||[]).find(x=>x.id===id)||{};return {p:E.owner||null,dom:E.dom||""};}
function hitEnv(by,id,src,f){const e=hitEdict(id);if(e.p)hitAdd(e.p,by,src,{x:[f("your "+e.dom+" Envoy")]});}
function hitArmy(q,by,act,a,x){hitAdd(q,by,act,{x:[(a.label||"Army "+a.id)+" gains "+x],k:armyHex(q,a)});}
// Cipher Chamber: a Timer of q's, or of a Siege, Capture or Convert they are carrying out
function hitTimer(by,src,ref,n){if(!ref)return;const r=ref.kind==="realm"?realmTimers()[+ref.i]:null,q=pById(r?r.by:ref.pid),L=activeCipherTimers().find(x=>JSON.stringify(x.ref)===JSON.stringify(ref));
  if(q)hitAdd(q,by,src,{x:[(L?String(L.label).replace(/ · [-\d]+$/,"").replace(q.name+" · ","").replace(/ (Build|Repair)$/,": $1 Timer"):"Timer")+" +"+n]});}
const hitCap=t=>t[0].toUpperCase()+t.slice(1);
function hitSett(q,s){return {obj:s?s.name||s.tier:"",k:s?settHex(q,s)||"":""};}

// ---- in words ----
function hitNew(p){const s=PT(p).hitSeen||{},T=tTurn();return (D.hits||[]).filter(x=>x.to===String(p.id)&&!s[x.id]&&x.t<=T);}
// the lines in reading order, turn by turn: what happens by itself each Empire Phase comes last, two or more of it as one line {t, id: every id, all, g, d, f}
function hitLines(L){const sum=(A,k)=>A.reduce((n,x)=>n+(+x[k]||0),0);return [...new Set(L.map(x=>x.t))].sort((a,b)=>a-b).flatMap(t=>{const T=L.filter(x=>x.t===t),A=T.filter(x=>x.a);
  return T.filter(x=>!x.a).concat(A.length>1?[{t,id:A.map(x=>x.id).join(" "),all:A,g:sum(A,"g"),d:sum(A,"d"),f:sum(A,"f")}]:A);});}
const HIT_ALL="Start of the turn";
function hitPart(x,o){const two=o.d&&o.f;return feelNm(x.act)+[[x.d,"Doubt"],[x.f,"Faith"]].filter(v=>v[0]).map(v=>" "+(two?v[1]+" ":"")+"+"+v[0]).join("");}
function hitName(x){return x.by==="b"?"Bandits":(pById(x.by)||{}).name||"?";}
function hitVerb(x,f){const v=HIT_V[x.act],o=x.obj?feelNm(x.obj):"";return v&&(o||!v.includes("{o}"))?v.replace("{o}",f?f(o):o):null;}
function hitBits(x){return (x.x||[]).map(t=>[t,""]).concat(x.g?[["−"+(+x.g).toLocaleString()+" Gold","neg"]]:[],x.d?[["Doubt +"+x.d,"neg"]]:[],x.f?[["Faith +"+x.f,"pos"]]:[]);}
function hitText(x){if(x.all)return HIT_ALL+" · "+x.all.map(y=>hitPart(y,x)).join(", ")+hitBits(x).map(b=>" · "+b[0]).join("");const v=hitVerb(x);return hitName(x)+(v?" "+v:(x.by==="b"?"' ":"'s ")+feelNm(x.act.replace(/^\+/,"")))+hitBits(x).map(b=>" · "+b[0]).join("");}
function hitHex(x){if(x.k)return x.k;const q=pById(x.to),s=q&&x.obj&&(q.board.settlements||[]).find(y=>(y.name||y.tier)===x.obj),p=pById(x.by);return s&&settHex(q,s)||p&&feelHoldHex(x.act,p)||"";}
function hitHexes(x){return [...new Set((x.all||[x]).map(hitHex).filter(Boolean))];}
function hitPic(x){const h=x.act==="Raze"&&x.obj&&R[x.obj]?x.obj:R[x.act]?x.act:"",dom=((DATA.actions||{})[x.act]||{}).domain,I=DATA.icons||{};
  return (h&&feelPic(h))||'<i class="ht-i">'+(domIcon(dom)||(x.g&&!x.all?I.extort:x.d?I.doubt:x.f?I.faith:/^\+?(War|Won|Join|Capture|Sack|Destroy|SW)/.test(x.act)?domIcon("Prowess"):I.edict)||"")+'</i>';}
function hitRow(x){const p=x.by==="b"?null:pById(x.by),k=hitHexes(x).join(" "),v=hitVerb(x,o=>"<b>"+esc(o)+"</b>"),B=hitBits(x);
  return '<button class="ht-r" data-do="hitGo" data-nav="1" data-k="'+esc(k)+'"'+(k?'':' disabled')+(p?' style="--pc:'+esc(p.color||"")+'"':'')+'>'+hitPic(x)+'<span><span class="ht-w">'+(x.all?HIT_ALL:p?tName(p):"Bandits")+(x.all?"":v?" "+v:(p?"'s":"'")+" <b>"+esc(feelNm(x.act.replace(/^\+/,"")))+"</b>")+'</span>'+
    (B.length?'<span class="ht-b">'+(x.all||[]).map(y=>'<span class="ht-s">'+(pById(y.by)?pTok(pById(y.by),13):"")+kwify(hitPart(y,x))+'</span>').join("")+(x.all?'<i class="ht-br"></i>':"")+B.map(b=>'<span'+(b[1]?' class="'+b[1]+'"':'')+'>'+kwify(b[0])+'</span>').join("")+'</span>':'')+'</span></button>';}

// ---- the card: after every redraw. It waits for the Court and for an Edict being played out, and steps aside on another screen ----
function hitTick(Rs){HIT=null;clearTimeout(HIT_T);if(typeof document.createElementNS!=="function")return;const box=document.getElementById("hitCard"),off=()=>{if(box)box.className="";HIT_ON="";HIT_SIDE=false;};
  const p=D.started&&!setupOn()?mySeat():null,L=p&&!aiOn(p)?hitNew(p):[];if(!L.length||!feelLive()||ctOpen(Rs||tSim()))return off();
  if(FEEL.cur||FEEL.cq.length){off();HIT_T=setTimeout(()=>{try{hitTick();}catch(e){console.warn("hits",e);}},500);return;}
  const b=box||document.body.appendChild(Object.assign(document.createElement("div"),{id:"hitCard"})),sig=p.id+JSON.stringify(L),was=HIT_ON;hitPlace(b);if(sig===was)return;
  const T=tTurn(),turns=[...new Set(L.map(x=>x.t))].sort((a,c)=>a-c),l0=b.querySelector(".ht-l"),top=was&&l0?l0.scrollTop:0;
  b.innerHTML='<div class="ht-h">You were targeted</div><div class="ht-l">'+turns.map(t=>(t<T||turns.length>1?'<div class="ht-t">Turn '+t+'</div>':'')+hitLines(L.filter(x=>x.t===t)).map(hitRow).join("")).join("")+'</div><div class="ht-f"><button data-do="hitOk" data-nav="1" data-who="'+esc(p.id)+'">Got it</button></div>';
  b.className=was?"on":"on new";hitPlace(b);b.onclick=e=>{if(e.target.closest(".ht-r")){HIT_SIDE=true;hitPlace(b);}};HIT_ON=sig;b.querySelector(".ht-l").scrollTop=top;
  const ks=[...new Set(L.filter(x=>!was.includes('"'+x.id+'"')).map(hitHex).filter(Boolean))];ks.slice(0,8).forEach((k,i)=>setTimeout(()=>{try{mlogRing(k);}catch(e){}},150+i*160));
  b.onmouseover=e=>{const r=e.target.closest(".ht-r"),k=r&&r.dataset.k;if(k&&!r.contains(e.relatedTarget))k.split(" ").forEach(mlogRing);};}   // a line under the pointer lights its Territory
// in the middle of the map; a click on a line brings its Territory there, so the card moves out of the way: to the left edge, or to the bottom of a narrow map
function hitPlace(b){const m=document.getElementById("rlMap"),r=m&&m.getBoundingClientRect(),x=r?Math.max(0,r.left):0,w=r?Math.min(innerWidth,r.right)-x:innerWidth,low=HIT_SIDE&&w<940;
  b.classList.toggle("low",low);b.style.left=HIT_SIDE&&!low?(x+8+b.offsetWidth/2).toFixed(0)+"px":feelMid();}
function hitShown(){const b=document.getElementById("hitCard");return !!b&&b.classList.contains("on");}
function hitClose(p){if(!p)return;const s=PT(p).hitSeen=PT(p).hitSeen||{};hitNew(p).forEach(x=>{s[x.id]=x.t;});}
DO.hitGo=el=>{const ks=String(el.dataset.k||"").split(" "),i=+el.dataset.i||0,k=ks[i%ks.length];if(!k)return;el.dataset.i=i+1;if(!RL_MAP){RL_MAP=true;render();}setTimeout(()=>{mapShowCell(k);mlogRing(k);},30);};   // a line from several places: each click goes to the next; RL_MAP: a phone goes to its Map tab
DO.hitOk=()=>{const p=mySeat();if(!p)return;hitClose(p);save();render();};
if(document.addEventListener)document.addEventListener("visibilitychange",()=>{try{if(!document.hidden)hitTick();}catch(e){console.warn("hits",e);}});
