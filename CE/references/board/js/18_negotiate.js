// ===================== NEGOTIATE (Dec 1 2026): one offer, the same everywhere =====================
// A deal between two players (RULES › Negotiate): each side may give gold (now, and/or per turn until next Spring: Dec 5 2026, designer;
// was a lump sum next Winter), Settlements (not a capital or Hamlet) and Armies; together they may sign Treaties, end Treaties they hold
// with each other, and write a promise (recorded, not enforced; a broken one lets the other side Declare War at once: negWarBtn).
// Payments owed and promises last until the next Spring's Diplomacy Phase, then end (Dec 6 2026, designer; Dec 2: until next Winter):
// players renew them there by negotiating again.
// Where it happens:
//   Spring Diplomacy Phase  an offer of type "Negotiate" (17_diplo_step.js); counts as that phase's agreement
//   Allies                  once per turn per allied pair (a Vassal counts as its Suzerain's ally), in any phase
//   Sieges                  the besieged or the besieging player may offer in any Rest Phase while the Siege lasts; at Siege Timer 0
//                           each may once more (the besieged first) before the Siege Battle / Capture / Sack (boardSiegesDue). An accepted Siege deal ends the Siege.
// deal = {give:{gold, per, setts:[sid], armies:[aid]}, get:{…}, sign:[Treaty], end:[Treaty], promise}   per: gold each turn until next Spring
//   give: proposer → receiver · get: receiver → proposer
function negBlank(){const s=()=>({gold:0,per:0,setts:[],armies:[]});return {give:s(),get:s(),sign:[],end:[],promise:""};}
function negs(){D.negs=D.negs||[];return D.negs;}
function negDeals(){D.deals=D.deals||[];return D.deals;}
function negPays(){D.payments=D.payments||[];return D.payments;}
const NEG_PK=(a,b)=>[String(a),String(b)].sort().join("|");
// Empire Phases from the next one up to and including next Spring's: the per-turn payments a deal made now still owes
function negTurnsLeft(){const n=SEAS_ORDER.length,i=SEAS_ORDER.indexOf(curSeason()),w=SEAS_ORDER.indexOf("Spring");if(i<0||w<0)return 1;return ((w-i+n)%n)||n;}
// ---- what each side can put in ----
function negSettsOf(p){return (p.board.settlements||[]).filter(s=>!s.capital&&s.tier!=="Hamlet");}   // a Hamlet is part of its capital (Dec 5 2026, designer)
function negArmiesOf(p){return (p.board.armies||[]).filter(a=>(+a.count||0)>0&&armyHex(p,a)&&!armyInside(p,a));}
// an Army changes hands only beside the receiver: adjacent to one of their Armies or Settlements (or in the same Territory)
function negArmyNear(giver,recv,a){const k=armyHex(giver,a);if(!k)return false;const c=hk(k);
  const ks=(recv.board.armies||[]).map(x=>armyHex(recv,x)).concat((recv.board.settlements||[]).map(s=>settHex(recv,s))).filter(Boolean);
  return ks.some(x=>hexDist(hk(x),c)<=1);}
function negSignOpts(p,q){return dsTreaties(p,q);}
function negEndOpts(p,q){const x=effPair(p.id,q.id),L=[];if(x.trade)L.push("Trade Agreement");return L;}
// ---- checks: [] = the deal can be carried out now ----
function negSideProblems(g,r,s){const out=[],tr=+g.board.treasury||0;
  if((+s.gold||0)>0&&(+s.gold)>tr)out.push(g.name+" can't pay "+(+s.gold).toLocaleString()+" now (Treasury "+tr.toLocaleString()+")");
  (s.setts||[]).forEach(id=>{const st=settById(g,id);if(!st){out.push(g.name+": that Settlement is gone");return;}
    if(st.capital)out.push((st.name||st.tier)+": a capital can't be given");
    if(st.tier==="Hamlet")out.push((st.name||st.tier)+": a Hamlet is part of its capital");
    if(armiesInside(g,st).some(x=>sameP(x.p,g)))out.push((st.name||st.tier)+": "+g.name+"'s Army is inside");});
  (s.armies||[]).forEach(id=>{const a=(g.board.armies||[]).find(x=>String(x.id)===String(id));if(!a){out.push(g.name+": that Army is gone");return;}
    if(!negArmyNear(g,r,a))out.push(armyName(a)+": must be beside "+r.name+"'s Army or Settlement");});
  return out;}
function negProblems(p,q,deal){const out=negSideProblems(p,q,deal.give).concat(negSideProblems(q,p,deal.get)),so=negSignOpts(p,q),eo=negEndOpts(p,q);
  if(effPair(p.id,q.id).sacredWar)out.push("Sacred War: no Negotiate between them");
  (deal.sign||[]).forEach(t=>{if(!so.includes(t))out.push("can't sign "+t+" now");});
  (deal.end||[]).forEach(t=>{if(!eo.includes(t))out.push("no "+t+" to end");});
  if(!negHasTerms(deal))out.push("nothing in the deal yet");
  return out;}
function negHasTerms(d){const s=x=>(+x.gold>0)||(+x.per>0)||(x.setts||[]).length||(x.armies||[]).length;return s(d.give)||s(d.get)||(d.sign||[]).length||(d.end||[]).length||!!String(d.promise||"").trim();}
// ---- in words ----
function negSideTxt(g,s){const L=[];if(+s.gold>0)L.push((+s.gold).toLocaleString()+" gold");if(+s.per>0)L.push((+s.per).toLocaleString()+" gold per turn until Spring");
  (s.setts||[]).forEach(id=>{const st=settById(g,id);L.push(st?(st.name||st.tier):"Settlement #"+id);});
  (s.armies||[]).forEach(id=>{const a=(g.board.armies||[]).find(x=>String(x.id)===String(id));L.push(a?armyName(a):"Army #"+id);});return L.join(", ");}
function negText(p,q,d){const a=negSideTxt(p,d.give),b=negSideTxt(q,d.get),L=[];
  if(a)L.push(p.name+" gives "+a);if(b)L.push(q.name+" gives "+b);
  if((d.sign||[]).length)L.push("sign "+d.sign.join(", "));if((d.end||[]).length)L.push("end "+d.end.join(", "));
  if(String(d.promise||"").trim())L.push("promise: “"+String(d.promise).trim()+"”");return L.join(" · ")||"(nothing)";}
// ---- carry it out ----
function negMoveArmy(g,r,a){const M=mapState(),nid=nextId(r.board.armies||[]);
  Object.keys(M.cells).forEach(k=>{const c=M.cells[k];if(c.type==="Army"&&String(c.player)===String(g.id)&&String(c.aid)===String(a.id)){c.player=r.id;c.aid=nid;}});
  const T=realmTimers();for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.kind==="siege"&&String(t.by)===String(g.id)&&String(t.aid)===String(a.id))T.splice(i,1);}   // its Siege ends
  D.bqueue=bq().filter(o=>![o.A,o.B].some(s=>s&&String(s.pid)===String(g.id)&&String(s.aid)===String(a.id)));
  g.board.armies=(g.board.armies||[]).filter(x=>x!==a);a.id=nid;delete a.pillage;(r.board.armies=r.board.armies||[]).push(a);}
function negApply(p,q,d,ctx){if(negProblems(p,q,d).length)return false;const txt=negText(p,q,d),out=[];
  const side=(g,r,s)=>{if(+s.gold>0){tGold(g.board,-(+s.gold),"Negotiate with "+r.name);tGold(r.board,+s.gold,"Negotiate with "+g.name);}
    if(+s.per>0)negPays().push({from:String(g.id),to:String(r.id),gold:+s.per,turn:tTurn(),per:true});
    (s.setts||[]).slice().forEach(id=>{endSettlementSieges(g.id,id);out.push(captureTransfer({tp:g.id,by:r.id,sid:id},"deal"));});
    (s.armies||[]).forEach(id=>{const a=(g.board.armies||[]).find(x=>String(x.id)===String(id));if(a){out.push(armyName(a)+" joins "+r.name);negMoveArmy(g,r,a);}});};
  side(p,q,d.give);side(q,p,d.get);hbSign(p,q,d);
  (d.sign||[]).forEach(t=>applyTreaty(p,q,t));
  (d.end||[]).forEach(t=>{const x=pairOf(p.id,q.id);if(t==="Trade Agreement")x.trade=false;});
  negDeals().push({turn:tTurn(),season:curSeason(),from:String(p.id),to:String(q.id),ctx:ctx||"",txt,promise:String(d.promise||"").trim()});
  if(negDeals().length>30)D.deals=negDeals().slice(-30);
  [p,q].forEach(x=>noteAdd(x,"Negotiate ("+(ctx||"deal")+"): "+txt));
  return true;}
// Every Empire Phase, in the Season step before the Extorts (empirePhase; tEndTurn as a fallback): per-turn gold owed is paid, whatever the payer has (Insolvency as usual).
// In Winter, after the bill: a lump sum "next Winter" from a deal made before Dec 5 2026. In Spring, after that Season's payment, every
// payment and promise made before this turn ends (Dec 6 2026; was Winter), before the Diplomacy Phase where they are renewed; then the
// Suzerain Extorts up to VASSAL_SPRING_EXTORT from each Vassal (Dec 6 2026; was Winter).
function negPayments(){if(D.negPaid===tTurn())return;D.negPaid=tTurn();const win=curSeason()==="Winter",spr=curSeason()==="Spring";
  negPays().forEach(x=>{if(!x.per&&!win)return;const g=pById(x.from),r=pById(x.to);if(!g||!r)return;
    tGold(g.board,-x.gold,"Negotiate: owed to "+r.name);tGold(r.board,x.gold,"Negotiate: paid by "+g.name);[g,r].forEach(p=>noteAdd(p,curSeason()+": "+g.name+" pays "+r.name+" "+x.gold.toLocaleString()+" (Negotiate)"));});
  if(win&&D.negWinter!==tTurn()){D.negWinter=tTurn();D.payments=negPays().filter(x=>x.per);}
  if(!spr||D.negSpring===tTurn())return;D.negSpring=tTurn();
  D.payments=negPays().filter(x=>x.turn>=tTurn());hbLapse();negDeals().forEach(x=>{if(x.turn<tTurn()&&!x.lapsed)x.lapsed=tTurn();});
  const X=+RC.VASSAL_SPRING_EXTORT||0;if(X>0)D.players.forEach(v=>{const sid=diplo().suzerain[String(v.id)],s=sid!=null&&pById(sid);if(!s)return;
    const t=extortGold({b:v.board},{b:s.board},X,"Suzerain (Spring)");if(t)[v,s].forEach(p=>noteAdd(p,"Spring: "+s.name+" (Suzerain) extorts "+t.toLocaleString()+" from "+v.name));});}
// ---- offers outside the Diplomacy Phase (allies, Sieges) ----
function negAllies(p,q){return !sameP(p,q)&&(sameAlliance(String(p.id),String(q.id))||topSuz(p.id)===topSuz(q.id));}
function negAllyUsed(p,q){return (D.negAllyT||{})[NEG_PK(p.id,q.id)]===tTurn();}
function negSiegeKey(t){return [t.by,t.aid,t.tp,t.sid].map(String).join("|");}
function negSiegeTimer(key){return realmTimers().find(t=>t.kind==="siege"&&!t.bandit&&negSiegeKey(t)===key)||null;}
function negOffer(p,q,deal,ctx){const id="n"+Date.now().toString(36)+Math.floor(Math.random()*1e3);
  negs().push({id,from:String(p.id),to:String(q.id),ctx,deal:JSON.parse(JSON.stringify(deal)),status:"open",turn:tTurn(),ph:tPhase()});return id;}
function negOpenFor(ctx){return negs().filter(o=>o.status==="open"&&o.ctx&&o.ctx.kind===ctx.kind&&(ctx.key==null||o.ctx.key===ctx.key));}
function negAccept(o){const p=pById(o.from),q=pById(o.to);if(!p||!q||o.status!=="open")return false;const c=o.ctx||{};
  if(c.kind==="ally"&&(!negAllies(p,q)||negAllyUsed(p,q)))return false;
  if(c.kind==="siege"&&!negSiegeTimer(c.key))return false;
  if(!negApply(p,q,o.deal,c.kind==="siege"?"Siege":c.kind==="ally"?"allies":""))return false;
  o.status="accepted";
  if(c.kind==="ally")(D.negAllyT=D.negAllyT||{})[NEG_PK(p.id,q.id)]=tTurn();
  if(c.kind==="siege"){const T=realmTimers(),i=T.indexOf(negSiegeTimer(c.key));if(i>=0){const t=T[i];T.splice(i,1);[p,q].forEach(x=>noteAdd(x,"Siege of "+(t.label||"")+" ends by agreement"));
    const by=pById(t.by),ba=by&&t.aid!=null?(by.board.armies||[]).find(x=>String(x.id)===String(t.aid)):null;if(ba)siegeRetreat(by,ba,"agreement");}}
  return true;}
function negDecline(o){if(o.status!=="open")return;o.status="declined";const c=o.ctx||{};
  if(c.kind==="siege"){const t=negSiegeTimer(c.key);if(t&&+t.n<=0)negSidePass(t,o.from);}}   // at Timer 0 a declined offer was that side's last
// Siege Timer 0: each side may make one last offer, the besieged player first (Dec 24 2026, designer; was the besieged player only)
function negSidePass(t,id){(t.negOut=t.negOut||{})[String(id)]=1;if(t.negOut[String(t.tp)]&&t.negOut[String(t.by)])t.negDone=true;}
// old offers lapse: an ally offer at the end of its turn, a Siege offer once its Siege is gone
function negLapse(){negs().forEach(o=>{if(o.status!=="open")return;const c=o.ctx||{};
  if((c.kind==="ally"&&o.turn!==tTurn())||(c.kind==="siege"&&!negSiegeTimer(c.key)))o.status="lapsed";});
  if(negs().length>40)D.negs=negs().filter(o=>o.status==="open").concat(negs().filter(o=>o.status!=="open").slice(-20));}
// ---- AI: answer offers made to an AI seat; a besieged AI offers gold at Siege Timer 0 when it would rather pay than fight ----
function negSackValue(t){const q=pById(t.tp),st=q&&settById(q,t.sid);const tier=st?(+((DATA.settlements||{})[st.tier]||{}).tier||0):0;const by=pById(t.by);return Math.max(1000,(+RC.SACK_EXTORT_PER_TIER||0)*tier*spoilsMul(by&&by.board));}
function aiDealOK(ai,other,d,ctx){   // d from other's side: other gives d.give to ai, ai gives d.get
  if((d.get.setts||[]).length||(d.get.armies||[]).length)return {ok:false,why:"won't give up land or troops"};
  const tl=negTurnsLeft();let val=(+d.give.gold||0)-(+d.get.gold||0)+((+d.give.per||0)-(+d.get.per||0))*tl+(d.give.setts||[]).length*6000+(d.give.armies||[]).length*2000,need=0;
  for(const t of (d.sign||[])){const a=aiTreatyAccept(ai,other,t);if(!a.ok){if(/hostile|distrusts|already in an Alliance|needs Can Trade|keeps to itself/.test(a.why||""))return a;need+=aiNegPrice(ai,other,t);}}
  if((d.end||[]).length&&aiFriend(ai,other))return {ok:false,why:"keeps its Treaties with a friend"};
  if(ctx&&ctx.kind==="siege"){const t=negSiegeTimer(ctx.key);if(t&&String(t.by)===String(ai.id))need+=negSackValue(t);
    if(t&&String(t.tp)===String(ai.id))need-=Math.round(negSackValue(t)*siegeLoseP(t));}   // the besieged pays up to what a lost Siege would likely cost
  return val>=need?{ok:true,why:"worth "+val.toLocaleString()+(need?" (wanted "+need.toLocaleString()+")":"")}:{ok:false,why:"wants "+need.toLocaleString()+", offered "+val.toLocaleString()};}
// the odds that the besieged player loses the Siege Battle (1 = no one inside to fight it)
function siegeLoseP(t){const def=pById(t.tp),by=pById(t.by),st=def&&settById(def,t.sid),ba=by&&(by.board.armies||[]).find(a=>String(a.id)===String(t.aid));if(!st||!ba||typeof aiWinChance!=="function")return 1;
  if(RC.SIEGE_BOTH)return aiSiegeWin(by,ba,def,st,t);
  const inn=siegeDefender(def,st),da=!inn||!inn.aid?null:String(inn.aid).startsWith("g:")?garrisonOf(def,t.sid):(def.board.armies||[]).find(a=>String(a.id)===String(inn.aid));
  return da&&+da.count>0?1-aiWinChance(da,ba):1;}
// an AI besieger likely to lose the Siege Battle settles for gold: the Sack's worth × its chance to win
function aiBesiegerOffer(by,t){const def=pById(t.tp),w=siegeLoseP(t);if(!def||w>=0.5)return null;
  const v=Math.floor(Math.min(negSackValue(t)*w,Math.max(0,+def.board.treasury||0))/100)*100;if(v<500)return null;const d=negBlank();d.get.gold=v;return d;}
function aiSiegeOffer(def,t){const by=pById(t.by),st=settById(def,t.sid);if(!by||!st)return null;const v=negSackValue(t),tr=+def.board.treasury||0;if(v>tr)return null;
  const inn=siegeDefender(def,st),ba=(by.board.armies||[]).find(a=>String(a.id)===String(t.aid));
  const da=inn&&inn.aid&&!String(inn.aid).startsWith("g:")?(def.board.armies||[]).find(a=>String(a.id)===String(inn.aid)):null;
  if(RC.SIEGE_BOTH?siegeLoseP(t)<=0.5:da&&ba&&typeof aiWinChance==="function"&&aiWinChance(da,ba)>=0.5)return null;   // would rather fight
  const d=negBlank();d.give.gold=v;return d;}
function aiNegTick(){if(!AI_AUTO_BATTLE)return false;let ch=false;negLapse();
  negs().filter(o=>o.status==="open").forEach(o=>{const to=pById(o.to),fr=pById(o.from);if(!to||!fr||!aiOn(to))return;
    const a=aiDealOK(to,fr,o.deal,o.ctx);if(a.ok&&negAccept(o))aiNote(to,"Accepted a deal from "+fr.name+": "+a.why);else{negDecline(o);aiNote(to,"Declined a deal from "+fr.name+(a.why?": "+a.why:""));}ch=true;});
  return ch;}
// ---- Siege Timer 0: one more chance to Negotiate before the Battle / Capture / Sack (boardSiegesDue) ----
// returns true while the Siege waits on it
function negSiegeDue(t){if(t.negDone||t.bandit||t.by==null)return false;const key=negSiegeKey(t),def=pById(t.tp),by=pById(t.by);if(!def||!by){t.negDone=true;return false;}
  if(negOpenFor({kind:"siege",key}).length)return true;            // an offer is waiting for its answer
  t.negOut=t.negOut||{};
  for(const [me,ot] of [[def,by],[by,def]]){const id=String(me.id);if(t.negOut[id])continue;t.negAsked=id;
    if(!aiOn(me))return true;                                       // a person: the Siege card asks them
    const d=sameP(me,def)?aiSiegeOffer(def,t):aiBesiegerOffer(by,t);
    if(d){negOffer(me,ot,d,{kind:"siege",key});aiNote(me,sameP(me,def)?"Siege: offered "+d.give.gold.toLocaleString()+" gold to end it":"Siege: asked "+d.get.gold.toLocaleString()+" gold to end it");return true;}
    negSidePass(t,id);}
  t.negDone=true;return false;}
// ---- the editor (one form for every context) ----
let NEG_SEL={};
function negDraft(key){return NEG_SEL[key]=NEG_SEL[key]||negBlank();}
function negEditorHTML(me,q,key,ctx){const d=negDraft(key),pr=negProblems(me,q,d),tr=+me.board.treasury||0,tq=+q.board.treasury||0;
  const num=(k,v,ph)=>'<input type="number" min="0" step="100" data-do="negSet" data-key="'+esc(key)+'" data-k="'+k+'" value="'+(+v||0)+'" title="'+esc(ph)+'" style="width:84px">';
  const cb=(k,v,lab,on)=>'<label class="note" style="margin-right:8px"><input type="checkbox" data-do="negTog" data-key="'+esc(key)+'" data-k="'+k+'" data-v="'+esc(v)+'"'+(on?' checked':'')+'> '+esc(lab)+'</label>';
  const col=(who,g,s,k)=>'<div style="flex:1;min-width:220px"><div class="lbl">'+esc(who)+'</div>'+
    '<div class="tb-row">'+num(k+".gold",s.gold,"gold now")+'<span class="note">gold now</span></div>'+
    '<div class="tb-row">'+num(k+".per",s.per,"gold paid every Empire Phase until next Spring ("+negTurnsLeft()+")")+'<span class="note">gold per turn until Spring ('+negTurnsLeft()+')</span></div>'+
    (negSettsOf(g).length?'<div class="note">'+negSettsOf(g).map(st=>cb(k+".setts",st.id,st.name||st.tier,(s.setts||[]).map(String).includes(String(st.id)))).join("")+'</div>':'')+
    (negArmiesOf(g).length?'<div class="note">'+negArmiesOf(g).map(a=>cb(k+".armies",a.id,armyName(a),(s.armies||[]).map(String).includes(String(a.id)))).join("")+'</div>':'')+'</div>';
  const so=negSignOpts(me,q),eo=negEndOpts(me,q);
  const giveG=(+d.give.gold||0),getG=(+d.get.gold||0);
  return '<div class="tb-row" style="flex-wrap:wrap;align-items:flex-start;gap:12px">'+col("You give ("+tr.toLocaleString()+" gold)",me,d.give,"give")+col(q.name+" gives ("+tq.toLocaleString()+" gold)",q,d.get,"get")+'</div>'+
    (so.length?'<div class="tb-row" style="flex-wrap:wrap"><span class="note">Sign:</span>'+so.map(t=>cb("sign",t,t,(d.sign||[]).includes(t))).join("")+'</div>':'')+
    (eo.length?'<div class="tb-row" style="flex-wrap:wrap"><span class="note">End:</span>'+eo.map(t=>cb("end",t,t,(d.end||[]).includes(t))).join("")+'</div>':'')+
    '<div class="tb-row"><input data-do="negSet" data-key="'+esc(key)+'" data-k="promise" placeholder="promise (recorded, not enforced)" value="'+esc(d.promise||"")+'" style="flex:1;min-width:180px"></div>'+
    '<div class="note">After: you '+(tr-giveG+getG).toLocaleString()+' gold · '+esc(q.name)+' '+(tq-getG+giveG).toLocaleString()+' gold</div>'+
    (pr.length&&negHasTerms(d)?'<div class="note neg">⚑ '+pr.map(esc).join(" · ")+'</div>':'')+
    ((d.sign||[]).includes("Trade Agreement")&&dsFlag(me,q,"Trade Agreement")?'<div class="note neg">⚑ '+esc(dsFlag(me,q,"Trade Agreement"))+'</div>':'');}
function negSetPath(d,k,v){const [a,b]=k.split(".");if(b){d[a][b]=v;}else d[a]=v;}
DO.negSet=el=>{const d=negDraft(el.dataset.key),k=el.dataset.k;negSetPath(d,k,k==="promise"?el.value:Math.max(0,Math.round(+el.value||0)));if(el.type!=="number"&&k==="promise")return;renderTable();};
DO.negTog=el=>{const d=negDraft(el.dataset.key),[a,b]=el.dataset.k.split("."),L=b?d[a][b]:d[a],v=el.dataset.v;const i=L.map(String).indexOf(String(v));
  if(el.checked&&i<0)L.push(b?(isNaN(+v)?v:+v):v);if(!el.checked&&i>=0)L.splice(i,1);renderTable();};
DO.negSend=el=>{const p=pById(el.dataset.who),q=pById(el.dataset.to),key=el.dataset.key,d=negDraft(key);if(!p||!q||!canAct(p))return;
  const pr=negProblems(p,q,d);if(pr.length){flash(pr[0]);return;}
  const ctx=el.dataset.ctx==="siege"?{kind:"siege",key:el.dataset.skey}:{kind:"ally"};
  negOffer(p,q,d,ctx);delete NEG_SEL[key];rlCommit();};
DO.negAcc=el=>{const o=negs().find(x=>x.id===el.dataset.o),q=o&&pById(o.to);if(!o||!q||!canAct(q))return;if(!negAccept(o)){flash("That deal can't be carried out now");return;}rlCommit();};
DO.negDec=el=>{const o=negs().find(x=>x.id===el.dataset.o),q=o&&pById(o.to);if(!o||!q||!canAct(q))return;negDecline(o);rlCommit();};
DO.negWd=el=>{const o=negs().find(x=>x.id===el.dataset.o),p=o&&pById(o.from);if(!o||!p||!canAct(p)||o.status!=="open")return;o.status="withdrawn";rlCommit();};
DO.negNone=el=>{const t=negSiegeTimer(el.dataset.skey),p=t&&pById(el.dataset.who);if(!t||!p||!canAct(p))return;negSidePass(t,p.id);rlCommit();};
// ---- the dock: offers to me / from me, Ally and Siege forms, Agreements in force ----
function negDockHTML(me,ph){if(!me||!D.started)return "";negLapse();const id=String(me.id),out=[];
  const row=o=>{const p=pById(o.from),q=pById(o.to);if(!p||!q)return "";const c=o.ctx||{},tag=c.kind==="siege"?"Siege":"Ally";const mine=o.from===id;
    return '<div class="tb-row"><span style="flex:1"><span class="tb-b">'+tag+'</span> '+(mine?'to '+esc(q.name):esc(p.name)+' offers')+': '+esc(negText(p,q,o.deal))+'</span>'+
      (o.status!=="open"?'<span class="note">'+o.status+'</span>':mine?'<button data-do="negWd" data-o="'+o.id+'">withdraw</button>':
       '<button data-do="negAcc" data-o="'+o.id+'"'+(negProblems(p,q,o.deal).length?' disabled title="'+esc(negProblems(p,q,o.deal).join(" · "))+'"':'')+'>accept</button><button data-do="negDec" data-o="'+o.id+'">decline</button>')+'</div>';};
  const L=negs().filter(o=>(o.to===id||o.from===id)&&(o.status==="open"||o.turn===tTurn()));
  if(L.length)out.push(dockCard("Negotiate — offers",L.map(row).join(""),L.some(o=>o.status==="open"&&o.to===id)?"now":""));
  // Sieges on my Settlements or by my Armies: in the Rest Phase, and at Timer 0 before it resolves
  realmTimers().filter(t=>t.kind==="siege"&&!t.bandit&&t.by!=null&&(String(t.tp)===id||String(t.by)===id)).forEach(t=>{const by=pById(String(t.tp)===id?t.by:t.tp),key=negSiegeKey(t);if(!by)return;
    const zero=+t.n<=0,open=negOpenFor({kind:"siege",key}).some(o=>o.from===id);if(open)return;
    if(!(zero?(String(t.negAsked)===id&&!t.negDone&&!(t.negOut||{})[id]):ph==="rest"))return;const ek="siege:"+key;
    out.push(dockCard("Negotiate — Siege of "+esc(t.label||"")+(zero?' <b class="neg">Siege Timer 0</b>':''),
      negEditorHTML(me,by,ek)+'<div class="tb-row"><button data-do="negSend" data-who="'+id+'" data-to="'+by.id+'" data-key="'+esc(ek)+'" data-ctx="siege" data-skey="'+esc(key)+'">offer ▸</button>'+
      (zero?'<button data-do="negNone" data-who="'+id+'" data-skey="'+esc(key)+'">no offer — let it resolve</button>':'')+'</div>',zero?"now":""));});
  // allies: once per turn per pair
  const A=D.players.filter(q=>negAllies(me,q)&&!negAllyUsed(me,q)&&!negs().some(o=>o.status==="open"&&o.ctx&&o.ctx.kind==="ally"&&((o.from===id&&o.to===String(q.id))||(o.to===id&&o.from===String(q.id)))));
  if(A.length){const sel=NEG_SEL.__ally=NEG_SEL.__ally||{},q=A.find(x=>String(x.id)===sel.to)||A[0],ek="ally:"+id+":"+q.id;
    out.push('<details class="tot dock"><summary class="dk-h">Negotiate with an ally <span class="note">(once per turn each)</span></summary>'+
      (A.length>1?'<div class="tb-row"><select data-do="negAlly">'+A.map(x=>'<option value="'+x.id+'"'+(sameP(x,q)?' selected':'')+'>'+esc(x.name)+'</option>').join("")+'</select></div>':'')+
      negEditorHTML(me,q,ek)+'<div class="tb-row"><button data-do="negSend" data-who="'+id+'" data-to="'+q.id+'" data-key="'+esc(ek)+'" data-ctx="ally">offer ▸</button></div></details>');}
  // Declare War at once (warBreach): on a party to a deal with a promise still in force (the board doesn't judge whether it was kept),
  // or on a borrower who Defaulted on my loan this turn
  {const W=[];negDeals().filter(x=>!x.lapsed&&x.promise&&(x.from===id||x.to===id)).forEach(x=>{const q=pById(x.from===id?x.to:x.from);
      if(q&&!alliedP(me,q)&&!effPair(me.id,q.id).war&&!W.some(w=>sameP(w.q,q)))W.push({q,why:"broken promise",txt:"promise: “"+x.promise+"”"});});
    (me.board.loanDefaults||[]).filter(x=>x.turn===tTurn()).forEach(x=>{const q=pById(x.pid);
      if(q&&!alliedP(me,q)&&!effPair(me.id,q.id).war)W.push({q,why:"loan Default",txt:"Defaulted on your loan"});});
    if(W.length)out.push('<details class="tot dock"><summary class="dk-h">Declare War at once</summary>'+
      W.map(w=>'<div class="tb-row"><span style="flex:1">'+esc(w.q.name)+' · '+esc(w.txt)+'</span><button data-do="negWar" data-who="'+id+'" data-q="'+w.q.id+'" data-why="'+esc(w.why)+'">war on '+esc(w.q.name)+'</button></div>').join("")+'</details>');}
  // Agreements in force: per-turn payments and recent deals (public)
  const P=negPays(),R=negDeals().slice(-5).reverse();
  if(P.length||R.length)out.push('<details class="tot dock"><summary class="dk-h">Agreements <span class="note">'+(P.length?P.length+' owed until Spring · ':'')+R.length+' recent</span></summary>'+
    P.map(x=>'<div class="tb-row note">'+esc(pname(x.from))+' pays '+esc(pname(x.to))+' '+x.gold.toLocaleString()+(x.per?' per turn until Spring':' next Winter')+'</div>').join("")+
    R.map(x=>'<div class="tb-row note">Turn '+x.turn+' · '+esc(x.txt)+(x.promise?(x.lapsed?' <span class="note">(lapsed in Spring)</span>':' <span class="note">(until Spring)</span>'):'')+'</div>').join("")+'</details>');
  return out.join("");}
DO.negAlly=el=>{(NEG_SEL.__ally=NEG_SEL.__ally||{}).to=el.value;renderTable();};
DO.negWar=el=>{const p=pById(el.dataset.who),q=pById(el.dataset.q);if(!p||!q||!canAct(p))return;if(!warBreach(p,q,el.dataset.why||"breach")){flash("No war to declare");return;}rlCommit();};

// ===================== THE HIGHEST BIDDER (Heritage; Dec 2 2026) =====================
// Can't Declare War or be the target of one; signs or ends an Alliance only through its Spring bid. Each Spring Diplomacy Phase it
// must accept the highest Negotiate offering it a Military or Defensive Alliance plus gold per turn until next Spring (tie: last year's
// patron, then the earliest offer). Until next Spring it is the patron's mercenary: it must Support the patron's Envoys (tSim).
// Leaving that Alliance before then puts it At War with the patron. The contract lapses with the Spring payment (Dec 6 2026; was Winter).
function hbWindow(){return dsOn()&&isSpring();}   // the bid: in the Spring Diplomacy Phase
const HB_NAME="The Highest Bidder";
function isHB(p){return !!p&&!!p.board&&p.board.faction===HB_NAME;}
function hbBid(o){const d=o&&o.deal;if(!d||o.type!=="Negotiate"||!(d.sign||[]).some(t=>/ Alliance$/.test(t))||!(+d.give.per>0))return 0;return (+d.give.per||0)*negTurnsLeft()+(+d.give.gold||0);}
function hbBest(hb){if(!isHB(hb)||!hbWindow()||dsDone(hb))return null;const prev=((D.mercPrev||{})[hb.id]||{}).patron;
  const L=DS().offers.filter(o=>o.status==="open"&&o.to===String(hb.id)&&hbBid(o)>0&&!negProblems(pById(o.from),hb,o.deal).length);
  return L.sort((a,b)=>hbBid(b)-hbBid(a)||(b.from===prev)-(a.from===prev))[0]||null;}
function hbPatron(v){if(!isHB(v))return null;const m=(D.merc||{})[v.id];return m?pById(m.patron):null;}
function hbSign(p,q,d){if(!isHB(q)||!(d.sign||[]).some(t=>/ Alliance$/.test(t))||!(+d.give.per>0))return;
  (D.merc=D.merc||{})[q.id]={patron:String(p.id),gold:+d.give.per,turn:tTurn()};noteAdd(q,"Mercenary of "+p.name+" until next Spring");noteAdd(p,q.name+" is your mercenary until next Spring");}
function hbLapse(){if(D.merc){D.mercPrev=D.merc;D.merc={};}}
function hbBreak(p){const pat=hbPatron(p);if(!pat)return;const x=pairOf(p.id,pat.id);x.war=true;x.trade=false;
  delete D.merc[p.id];[p,pat].forEach(q=>noteAdd(q,p.name+" broke its mercenary deal: At War with "+pat.name));chron("war",{player:p.name,other:pat.name,key:pk(p.id,pat.id)});}
// AI: bid for an unallied Highest Bidder in the Spring Diplomacy Phase when the coffers allow
function aiHBBid(p){if(!hbWindow()||isHB(p)||isVassal(p.id))return false;const S=DS(),tr=+p.board.treasury||0;if(tr<6000||(typeof aiCashOutlook==="function"&&!aiCashOutlook(p).ok))return false;
  const q=D.players.find(h=>isHB(h)&&!sameP(h,p)&&!dsDone(h)&&!sameAlliance(String(p.id),String(h.id))&&!S.offers.some(o=>o.from===String(p.id)&&o.to===String(h.id)));if(!q)return false;
  const t=dsTreaties(p,q).find(x=>x==="Military Alliance")||dsTreaties(p,q).find(x=>/ Alliance$/.test(x));if(!t)return false;
  const d=negBlank(),tl=negTurnsLeft();d.sign=[t];d.give.per=Math.max(250,Math.floor(Math.min(tr*0.2,6000)/tl/250)*250);   // the same total as the old Winter lump, spread per turn
  if(!dsOffer(p,q,"Negotiate",negText(p,q,d),d))return false;aiNote(p,"Bid "+d.give.per.toLocaleString()+" per turn for "+q.name+" (The Highest Bidder)");return true;}
