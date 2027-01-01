// ===================== STATUSES: SHOWN WHILE THEY LAST, AND HOW THEY GOT THERE (Dec 31 2026, designer) =====================
// "make active statuses on forces & settlements show when they're active & hover how they got there".
// A status that is stored (Strained, Blocked, a Fatigue token, a Muster, a Build Timer ...) keeps its source beside it: o.why = {key: text}, one
// source per line, each with its turn and Season. whyAdd is called just before the status is set: a source is added to the others only while
// the status is already on, so one left over from a status that has ended is never read. A status worked out from the map (Besieged,
// Border Tension ...) names its source as it is drawn. Text only (never a number: merge3 adds those up), and no rule reads it.
function whenTxt(){return "T"+tTurn()+" "+curSeason();}
function whyOn(o,k){return k==="fatigue"?+o.fatigue>0:k==="muster"?!!(o.muster&&o.muster.n>0):!!o[k];}
function whyAdd(o,k,txt){if(!o||!txt)return;const L=whyOn(o,k)&&o.why&&o.why[k]?String(o.why[k]).split("\n"):[],x=txt+" · "+whenTxt();
  if(!L.includes(x))L.push(x);o.why=Object.assign({},o.why,{[k]:L.slice(-5).join("\n")});}
function whyOf(o,k){return (o&&o.why&&o.why[k])||"";}
function whyEnd(o,k){if(o&&o.why){delete o.why[k];if(!Object.keys(o.why).length)delete o.why;}}
const WHY_NONE="not recorded";   // set before this was kept, or by hand in the saved data
// the Siege (or other realm timer) on a Settlement: who started it and when
function siegeOf(pid,sid){return realmTimers().find(t=>t.kind==="siege"&&String(t.tp)===String(pid)&&String(t.sid)===String(sid))||null;}
function timerWhy(t){return t?whyOf(t,"on")||t.label||"":"";}
function besiegedWhy(p,a){const t=(a.sid!=null&&siegeOf(p.id,a.sid))||(a.inAlly&&siegeOf(a.inAlly.pid,a.inAlly.sid));return timerWhy(t);}
// a status for a tooltip: its name, where it came from, then what it does (the glossary)
function stFrom(o){return String(o.why||"").split("\n").filter(Boolean).map(x=>" From: "+x);}
function stRowsHTML(L){return L.length?L.map(o=>'<div class="ist"><span class="ist-h tipk" data-tipl="'+esc(stTip(o))+'">'+stIcon(o.st,16)+'<span>'+esc(o.txt)+'</span></span></div>').join(""):'<div class="note">—</div>';}
// the map's hover card: every status in a line, with its source under it
function stHoverHTML(L){return L.length?'<div class="mh-sts">'+L.map(o=>'<div class="mh-st">'+stIcon(o.st,14)+'<span>'+esc(o.txt)+(o.fx||o.why?'<small>'+esc((o.fx||[]).concat(o.why?String(o.why).split("\n"):[]).join("; "))+'</small>':'')+'</span></div>').join("")+'</div>':"";}
// ---- on the map: a Force's statuses as icons under its counter (the Retinue count stays clear), for as long as they last ----
// not repeated here: Immune (nothing is wrong) and Battles (their own marker, 64_trace.js)
function stActive(L){return stDedup(L.filter(o=>o.st!=="endurance"&&o.st!=="battle"));}
// The usual status-effect signs of a video game (Dec 31 2026, designer: "use some video game standards"): one small framed icon each, the frame's
// color says what kind it is (harmful, good, or a timer running), the worst first, its number in the corner, and "+N" past the fourth
const ST_KIND={strained:"bad",blocked:"bad",fatigue:"bad",routed:"bad",besieged:"bad",damaged:"bad",weary:"bad",lowpo:"bad",destabilize:"bad",intercept:"bad",tension:"bad",invasion:"bad",unrest:"bad",triumph:"good",endurance:"good"},
  ST_FR={bad:"#e0503f",good:"#e2b33c",time:"#5b9bd6"},ST_FIRST=["routed","blocked","strained","fatigue","besieged","sieging","pillage","muster","damaged","destabilize","intercept","lowpo","weary","triumph","invasion","tension"],ST_MAX=4;
function stKind(o){return o.kind||ST_KIND[o.st]||"time";}
function stSort(L){const at=o=>{const i=ST_FIRST.indexOf(o.st);return i<0?99:i;};return L.map((o,i)=>({o,i})).sort((a,b)=>at(a.o)-at(b.o)||a.i-b.i).map(x=>x.o);}
// one framed icon, w wide, as SVG on the map
function stBox(o,x,y,w){const b=w*.07;return '<rect x="'+(x+b/2).toFixed(2)+'" y="'+(y+b/2).toFixed(2)+'" width="'+(w-b).toFixed(2)+'" height="'+(w-b).toFixed(2)+'" rx="'+(w*.16).toFixed(2)+'" fill="#1a130c" stroke="'+ST_FR[stKind(o)]+'" stroke-width="'+b.toFixed(2)+'"/>'+
  '<use href="#'+mapSprId("st:"+o.st)+'" x="'+(x+w*.11).toFixed(2)+'" y="'+(y+w*.11).toFixed(2)+'" width="'+(w*.78).toFixed(2)+'" height="'+(w*.78).toFixed(2)+'"/>'+stNum(o.n,x,y,w);}
function stMore(n,x,y,w){return '<text x="'+(x+w*.08).toFixed(1)+'" y="'+(y+w*.74).toFixed(1)+'" font-family="ui-sans-serif,Segoe UI,sans-serif" font-size="'+(w*.6).toFixed(1)+'" font-weight="800" fill="#fff" stroke="#14100a" stroke-width="'+(w*.16).toFixed(1)+'" paint-order="stroke" stroke-linejoin="round">+'+n+'</text>';}
function stMark(L,cx,cy,R){const A=stSort(stActive(L));if(!A.length||!SPR)return "";const B=A.slice(0,A.length>ST_MAX?ST_MAX-1:ST_MAX),m=A.length-B.length,w=R*.5,g=w*.05,tot=(B.length+(m?.8:0))*(w+g)-g,x0=cx-tot/2,y0=cy+R*.64;
  return '<g class="st-mk" pointer-events="none">'+B.map((o,i)=>stBox(o,x0+i*(w+g),y0,w)).join("")+(m?stMore(m,x0+B.length*(w+g),y0,w):"")+'</g>';}
// an icon's number, on its lower right corner: turns left, or Fatigue tokens
function stNum(n,x,y,w){return n==null||!(+n>0)?"":'<text x="'+(x+w*1.0).toFixed(1)+'" y="'+(y+w*.97).toFixed(1)+'" text-anchor="end" font-family="ui-sans-serif,Segoe UI,sans-serif" font-size="'+(w*.56).toFixed(1)+'" font-weight="800" fill="#fff" stroke="#14100a" stroke-width="'+(w*.17).toFixed(1)+'" paint-order="stroke" stroke-linejoin="round" pointer-events="none">'+n+'</text>';}
// ---- a player's own statuses (Dec 31 2026, designer): on the capital's plate and cards, and by their name in the Players list ----
// War Weariness and Triumph (the runs poModRows counts), and the Public Order bands below 0 with what they do now
function playerStatus(p){const b=p&&p.board,L=[];if(!b||!gameStarted())return L;const pid=String(p.id),war=playerAtWar(pid),runs=(n,w)=>n===1?w:n+" in a row "+w;
  if(warWeary(p)){const n=warLosses(b),r=renownLost(p),by=b.lostTo&&b.lostTo.t===b.lossT&&pById(b.lostTo.by);
    L.push({st:"weary",n,lab:"War Weariness",txt:"War Weariness ×"+n,fx:["Doubt +"+n+(r?" · Renown −"+r:"")],why:(n===1?"a Battle or Siege lost":n+" Battles or Sieges lost in a row")+(b.lossT?", the last on T"+b.lossT+(by?" to "+by.name:""):"")});}
  if(b.lastBattle==="won"&&war){const n=Math.max(1,+b.winStreak||0);L.push({st:"triumph",n,lab:"Triumph",txt:"Triumph ×"+n,fx:["Faith +"+n],why:n===1?"the last Battle with a player was won":n+" Battles in a row won against players"});}
  const po=+b.po||0;if(po<0){const E=poActiveEffects(po,b),w=pietyBlocked(p);if(E.length||w){const lab=E.length?E[E.length-1][0]:"Wavering";
    L.push({st:"lowpo",lab,mild:!E.length,txt:"Public Order "+String(po).replace("-","−")+" · "+lab,fx:(w?[w]:[]).concat(E.map(x=>x[0]+": "+x[1]))});}}
  return L;}
function statChips(p){const L=playerStatus(p);return L.length?' <span class="st-cs">'+L.map(o=>'<span class="st-c '+o.st+(o.mild?' mild':'')+'" data-tipl="'+esc(stTip(o))+'">'+stIcon(o.st,13)+(o.st==="lowpo"?esc(o.lab):o.n)+'</span>').join("")+'</span>':"";}
// ---- a Holding on its Ward (Dec 31 2026, designer): scaffolding with its Build Timer while it is built; faded and cracked while Damaged.
// One under the top Holding is Damaged: the small mark only, as its own picture isn't shown. A Repair under way shows its turns left ----
function wardStatus(p,s,w){const F=wardFill(p,s).find(f=>f.root===String(w.root)),L=[];if(!F)return L;
  F.chain.forEach(q=>{if(q.bt>0)L.push({st:"build",txt:"Building "+q.name+" · Build Timer "+q.bt,n:+q.bt});
    if(q.dmg>0)L.push({st:"damaged",txt:"Damaged: "+q.name+(q.rep?" · Repair Timer "+q.dmg:""),why:dmgSrc(q.dmgBy)||WHY_NONE});});return L;}
function wardPiece(ch,pic,cx,cy,R){if(!pic)return pic;const t=ch[0],dm=ch.find(q=>q.dmg>0),bt=+t.bt>0,top=t.dmg>0;if(!bt&&!dm)return pic;
  const P=(a,w,c,o)=>'<path d="'+a.map(s=>"M"+s.map(([x,y])=>(cx+x*R).toFixed(1)+" "+(cy+y*R).toFixed(1)).join(" L")).join(" ")+'" fill="none" stroke="'+c+'" stroke-width="'+(R*w).toFixed(2)+'" stroke-linecap="round" stroke-linejoin="round"'+(o?' stroke-opacity="'+o+'"':'')+'/>';
  let s='<g class="wd-'+(bt?"bt":top?"dm":"lo")+'" pointer-events="none">'+(bt||top?'<g opacity="'+(bt?.6:.5)+'">'+pic+'</g>':pic);
  if(bt){const F=[[[-.46,.42],[-.46,-.56]],[[.46,.42],[.46,-.56]],[[-.56,-.36],[.56,-.36]],[[-.56,.12],[.56,.12]],[[-.46,.12],[.46,-.36]]];s+=P(F,.085,"#2b1c0b")+P(F,.045,"#d9a05a");}
  else if(top){const C=[[[.16,-.56],[-.02,-.34],[.1,-.2],[-.14,.02],[.04,.14],[-.1,.42]]];s+=P(C,.1,"#f4ead2",.9)+P(C,.05,"#1c120a");}
  const o=bt?{st:"build",n:+t.bt}:{st:"damaged",n:dm.rep?+dm.dmg:null},w=R*.5,x=cx+R*.3,y=cy-R*.78;
  return s+(SPR.S["st:"+o.st]?stBox(o,x,y,w):"")+'</g>';}
// a Bandit Camp or Bandit Army
function campStatus(k){const cp=mapState().camps[k],st=[];if(!cp)return st;const own=terrOwners()[k],a=cp.army||{},B=battle();
  if(+cp.n>0)(own?[...own]:[]).forEach(o=>st.push({st:"unrest",txt:"Local Unrest → "+pname(o)+" (Doubt +1)",why:"it stands in "+pname(o)+"'s Reach"}));
  if(a.strained)st.push({st:"strained",txt:"Strained",why:whyOf(a,"strained")||WHY_NONE});
  if(cp.blocked)st.push({st:"blocked",txt:blockTxt(cp),why:whyOf(cp,"blocked")||WHY_NONE});
  if(+a.fatigue>0)st.push({st:"fatigue",txt:"Fatigue ×"+a.fatigue,why:whyOf(a,"fatigue")||WHY_NONE});
  if(cp.pillage){const q=pById(cp.pillage.tp),s=q&&settById(q,cp.pillage.sid);st.push({st:"pillage",txt:"Pillaging "+(s?s.name||s.tier:"?")+(q?" ("+q.name+")":""),why:whyOf(cp,"pillage")});}
  realmTimers().filter(t=>t.kind==="siege"&&t.bandit&&String(t.bandit)===String(cp.uid)).forEach(t=>st.push({st:"sieging",txt:"Laying Siege · "+(t.label||"")+" · "+(t.n??"?")+" left",why:timerWhy(t)}));
  if(B.id&&["A","B"].some(X=>B[X].kind==="bandit"&&B[X].camp===k))st.push({st:"battle",txt:"In Battle"});
  return st;}
