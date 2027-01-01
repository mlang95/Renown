// ===================== DIPLOMACY STEP (PHASE_REFORM): offers between players =====================
// Runs in Spring as the Diplomacy Phase — in the Works slot (COUNCIL_DOMAIN_SPRING "Diplomacy"), or as the Envoy Phase (ENVOY_PHASE_SPRING) —
// the only one of the year (RC.FORUM_DOMAIN would add one to every non-Spring
// Envoy Phase, after Envoy Declaration, before the Intrigue Phase). Players send offers (a Treaty, or Negotiate terms); an accepted offer is a Passed Diplomacy action for both and the
// Treaty is signed at once. Each player completes up to dsCap() agreements, each with a different partner; End Treaty needs no
// answer and uses one too. At the cap, or on Pass, a player is done: their open offers are withdrawn and offers to them declined.
// No Diplomacy Envoys, Authority or Influence: those are deprecated under PHASE_REFORM.
function dsOn(){if(!RC.PHASE_REFORM)return false;const ph=tPhase();return (ph==="envoy"&&(isSpring()?springDiplo():!!RC.FORUM_DOMAIN))||(ph==="council"&&councilDomNow()==="Diplomacy");}
function dsKey(){return tTurn()+":"+tPhase();}
function DS(){if(!D.dstep||D.dstep.key!==dsKey()){if(D.dstep)dsAudit(D.dstep);D.dstep={key:dsKey(),offers:[],acts:[],pass:{},n:0,emb:{},cap:dsCap()};}D.dstep.emb=D.dstep.emb||{};return D.dstep;}
// Winter's Negotiation Phase (COUNCIL_SEASON Winter: "Negotiate"): the same offers, Negotiate only; no End Treaty or Declare War
function dsDealsOnly(){const s=seasonPh();return !!s&&s[1]==="Negotiate";}
function dsCap(){return isSpring()?Math.max(1,+eraRec().diplomacy_agreements||1):dsDealsOnly()?Math.max(1,+RC.WINTER_NEGOTIATIONS||1):Math.max(1,+RC.FORUM_ACTIONS||1);}
function dsWho(){return tOrder().filter(p=>!isVassal(p.id));}                   // Vassals take no Diplomacy actions
function dsAgreed(p){const id=String(p.id);return DS().offers.filter(o=>(o.status==="accepted"||o.status==="failed")&&(o.from===id||o.to===id));}
function dsUsed(p){return dsAgreed(p).length+DS().acts.filter(a=>a.pid===String(p.id)).length;}   // End Treaty and Declare War use one each
function dsPartner(p,q){const a=String(p.id),b=String(q.id);return dsAgreed(p).some(o=>(o.from===a&&o.to===b)||(o.from===b&&o.to===a));}
function dsDone(p){return !!DS().pass[String(p.id)]||dsUsed(p)>=dsCap();}
function dsAllDone(){return dsWho().every(dsDone)&&!dsEmb().some(dsEmbDue)&&!allyRightsDue().length;}   // Embassy holders decide last; then whoever an ally left (17a_alliance.js)
// Treaties p may offer q now (the Realm Diplomacy panel's rules; anything it would flag is still offered, with the flag)
function dsTreaties(p,q){const x=effPair(p.id,q.id),L=[];if(x.household||x.sacredWar)return L;   // Sacred War: no Treaty (Peace included) between the two
  if(x.war)L.push("Peace Treaty");if(!x.war&&!x.trade)L.push("Trade Agreement");
  // The Highest Bidder signs an Alliance only through its Spring bid (a Negotiate in the Diplomacy Phase; dsTypes keeps it off plain offers)
  const hb=(typeof isHB==="function")&&(isHB(p)||isHB(q));
  // ... and the Alliance limits (player count, Era, size) don't apply to its bid (Dec 2 2026)
  ["Military","Defensive"].forEach(t=>{if(x.war||sameAlliance(String(p.id),String(q.id)))return;
    if(hb?hbWindow():(allianceOK(t)&&!allyWhyNot(p,q,t)))L.push(t+" Alliance");});
  return L;}
function dsTypes(p,q){const x=effPair(p.id,q.id);if(x.household||x.sacredWar)return [];if(dsDealsOnly())return x.sacredWar?[]:["Negotiate"];
  const hb=(typeof isHB==="function")&&(isHB(p)||isHB(q));
  return dsTreaties(p,q).filter(t=>!(/ Alliance$/.test(t)&&(dsDealsOnly()||hb))).concat(["Negotiate"]);}
function dsFlag(p,q,type){if(type!=="Trade Agreement")return "";return tradeNo(p,q);}
// the Treaty state between some players, kept with each agreement so an Embassy can make it fail (put it back)
function dsSnap(ids){const d=diplo(),o={pairs:{},member:{},alliances:JSON.stringify(d.alliances)};ids=ids.map(String);
  ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{if(a===b)return;const k=pk(a,b);o.pairs[k]=d.pairs[k]?JSON.stringify(d.pairs[k]):null;}));
  ids.forEach(id=>{const t=topSuz(id);o.member[t]=d.member[t]??null;});return o;}
function dsRestore(sn){const d=diplo();Object.keys(sn.pairs).forEach(k=>{if(sn.pairs[k])d.pairs[k]=JSON.parse(sn.pairs[k]);else delete d.pairs[k];});
  Object.keys(sn.member).forEach(t=>{if(sn.member[t]==null)delete d.member[t];else d.member[t]=sn.member[t];});d.alliances=JSON.parse(sn.alliances);}
// "Whenever another player performs a Diplomacy action targeting another player, Extort N from both players" (Aristocratic Court):
// on a Passed action only, so what it took is kept on the action ([{h, v, t}]) and handed back if an Embassy makes it fail
function dsCourt(p,q){const took=[];D.players.forEach(h=>{if(sameP(h,p)||sameP(h,q))return;srcMatch(h.board,"diplo_extort").forEach(x=>[p,q].forEach(v=>{
    const t=extortGold({b:v.board},{b:h.board},+x.m[1],x.n);if(t)took.push({h:String(h.id),v:String(v.id),t,src:x.n});dsLog(h.name+" extorts "+t.toLocaleString()+" from "+v.name+" ("+x.n+")",[h,v]);}));});
  return took;}
function dsCourtRefund(took){(took||[]).forEach(x=>{const h=pById(x.h),v=pById(x.v);if(!h||!v)return;const back=Math.min(x.t,Math.max(0,+h.board.treasury||0));
  tGold(h.board,-back,x.src+" · refund (failed)");tGold(v.board,back,x.src+" · refund (failed)");dsLog(x.src+": "+back.toLocaleString()+" returned to "+v.name+" — the action failed",[h,v]);});}
// Embassy: once per Diplomacy step, make one Sign Treaty fail (its Treaty change is undone; both players have still used it)
function dsEmb(){return D.players.filter(h=>srcMatch(h.board,"embassy_fail").length>0);}
function dsFailable(){const S=DS();return S.offers.filter(o=>o.status==="accepted"&&o.prev&&o.type!=="Negotiate").map(o=>({id:o.id,label:pname(o.from)+" – "+pname(o.to)+": "+o.type}));}   // Embassy (designer, Dec 3 2026): a Sign Treaty only — not Negotiate, End Treaty or Declare War
function dsEmbDue(h){return !DS().emb[String(h.id)]&&dsFailable().length>0;}
function dsFail(h,id){const S=DS();if(S.emb[String(h.id)])return false;const o=S.offers.find(x=>x.id===id&&x.status==="accepted"),a=S.acts.find(x=>x.id===id&&!x.failed),it=o||a;
  if(!it||!it.prev)return false;dsRestore(it.prev);dsCourtRefund(it.court);it.court=[];if(o)o.status="failed";else a.failed=true;S.emb[String(h.id)]="used";
  const who=o?[pById(o.from),pById(o.to)]:[pById(a.pid)].concat(a.with?[pById(a.with)]:[]);dsLog("Diplomacy: "+h.name+"'s Embassy makes it fail — "+(o?pname(o.from)+" – "+pname(o.to)+": "+o.type:pname(a.pid)+": end "+a.what),[h].concat(who.filter(Boolean)));return true;}
// sign a Treaty between p and q (the Realm Diplomacy panel's effects)
function applyTreaty(p,q,type){const x=pairOf(p.id,q.id);
  if(type==="Peace Treaty"){x.war=false;x.sacredWar=false;x.truce=TRUCE_LEN;peaceEndSieges(p,q);}
  else if(type==="Trade Agreement")x.trade=true;
  else if(/ Alliance$/.test(type))allyJoin(p,q,type);}
// what p could end: one line per Treaty with another player (End Treaty: no Truce Timer running, the target needn't agree)
function dsEnds(p){const L=[];if(dsDealsOnly())return L;D.players.forEach(q=>{if(sameP(p,q))return;const x=effPair(p.id,q.id);if(x.household||x.truce>0)return;
    if(x.trade)L.push({q,t:"Trade Agreement"});});
  const g=diplo().member[topSuz(p.id)];if(g)L.push({q:null,t:allianceLabel(g)});return L;}
// Declare War (Nov 27 2026): a Diplomacy Phase action from the Era that unlocks it; it needs no answer and uses one of the
// player's agreements (as End Treaty)
function dsWarTargets(p){if(dsDealsOnly()||!aiEraAllows("Declare War"))return [];return D.players.filter(q=>{if(sameP(p,q)||isVassal(q.id))return false;const x=effPair(p.id,q.id);
  return !x.household&&!sameAlliance(String(p.id),String(q.id))&&!x.war&&!(+x.truce>0)&&!actRestrict(p,"Declare War",q).length;});}
function dsWar(p,q){const S=DS();if(dsDone(p)||!dsWarTargets(p).some(x=>sameP(x,q)))return false;
  AA["Declare War"].run({o:p,q,dip:true,log:m=>dsLog("Diplomacy: "+m,[p,q]),flag:m=>dsLog("⚑ "+m,[p])});
  S.acts.push({id:"a"+(++S.n),pid:String(p.id),act:"Declare War",what:"war",with:String(q.id)});if(dsDone(p))dsClose(p);return true;}
// a player is done: withdraw what they offered, decline what was offered to them
function dsClose(p){const S=DS(),id=String(p.id);S.offers.forEach(o=>{if(o.status!=="open"&&o.status!=="asking")return;if(o.from===id)o.status="withdrawn";else if(o.to===id)o.status="declined";});}
function dsLog(msg,ps){ps.forEach(p=>noteAdd(p,msg));}
// Dec 13 2026 (designer): one open offer per pair — sending to a player who has an open offer to you counters it (theirs closes as
// "countered"). Ids carry the sender and a random tail: two devices offering at once no longer both make "o1" (the sync merges by id).
function dsOpenFrom(q,p){return DS().offers.find(o=>o.status==="open"&&o.from===String(q.id)&&o.to===String(p.id))||null;}
function dsOffer(p,q,type,terms,deal){const S=DS();if(dsDone(p)||dsDone(q)||dsPartner(p,q))return false;
  const prior=dsOpenFrom(q,p);if(prior)prior.status="countered";
  S.offers.push(Object.assign({id:"o"+(++S.n)+"_"+p.id+"_"+Math.random().toString(36).slice(2,6),from:String(p.id),to:String(q.id),type,terms:terms||"",status:"open",ts:tnow()},deal?{deal:JSON.parse(JSON.stringify(deal))}:{}));return true;}
function dsAccept(o){const S=DS(),p=pById(o.from),q=pById(o.to);if(!p||!q||(o.status!=="open"&&o.status!=="asking")||dsDone(p)||dsDone(q)||dsPartner(p,q))return false;
  S.offers.forEach(x=>{if(x!==o&&x.status==="open"&&((x.from===o.from&&x.to===o.to)||(x.from===o.to&&x.to===o.from)))x.status="superseded";});
  {const b=hbBest(q);if(b&&b!==o)return false;}   // The Highest Bidder takes only the highest bid
  if(o.deal&&negProblems(p,q,o.deal).length)return false;   // a Negotiate deal that can't be carried out now
  // an Alliance (Dec 24 2026): a Trade Agreement with every member, each of them that member's yes
  {const at=allyOffered(o);if(at&&!isHB(p)&&!isHB(q)){if(allyWhyNot(p,q,at)){if(o.status==="asking")o.status="declined";return false;}}}
  o.prev=dsSnap([o.from,o.to]);o.status="accepted";if(o.type!=="Negotiate")applyTreaty(p,q,o.type);o.court=dsCourt(p,q);
  if(o.deal)negApply(p,q,o.deal,"Diplomacy");
  // Negotiate between AI seats carries its terms in o.ai ({treaty, gold, payer}): carried out here
  if(o.type==="Negotiate"&&o.ai&&!o.deal){const pay=pById(o.ai.payer),get=sameP(pay,p)?q:p,g=Math.min(+o.ai.gold||0,Math.max(0,+pay.board.treasury||0));
    if(g>0){tGold(pay.board,-g,"Negotiate: "+o.ai.treaty+" with "+get.name);tGold(get.board,g,"Negotiate: "+o.ai.treaty+" with "+pay.name);}
    if(o.ai.treaty)applyTreaty(p,q,o.ai.treaty);}
  dsLog("Diplomacy: "+p.name+" and "+q.name+" — "+(o.type==="Negotiate"?"agreed: "+(o.deal?negText(p,q,o.deal):(o.terms||"(none written)")):o.type+" signed"),[p,q]);
  [p,q].forEach(x=>{if(dsDone(x))dsClose(x);});return true;}
function dsEnd(p,e){const S=DS();if(dsDone(p))return false;let left=[];const prev=dsSnap(e.q?[p.id,e.q.id]:[p.id]);
  if(e.q){const x=pairOf(p.id,e.q.id);x.trade=false;hitAdd(e.q,p,"End Treaty",{obj:e.t});}
  else{hbBreak(p);left=allyLeave(p);left.forEach(m=>hitAdd(m,p,"+Left",{obj:e.t}));}
  S.acts.push({id:"a"+(++S.n),pid:String(p.id),act:"End Treaty",what:e.t,with:e.q?String(e.q.id):"",prev});if(e.q)S.acts[S.acts.length-1].court=dsCourt(p,e.q);
  dsLog("Diplomacy: "+p.name+(e.q?" ends the "+e.t+" with "+e.q.name:" leaves the "+e.t),e.q?[p,e.q]:[p].concat(left));if(dsDone(p))dsClose(p);
  if(typeof aiAllyLeft==="function")left.forEach(m=>{if(aiOn(m))aiAllyLeft(m,p);});return true;}
// ---- the pop-up card (dock): offers in, offers out, a new offer, End Treaty, Pass; and everyone's progress ----
let DS_SEL={};
function dsEmbHTML(p){if(!p||!canAct(p)||!srcMatch(p.board,"embassy_fail").length)return "";const S=DS(),id=String(p.id),u=S.emb[id];
  if(u)return '<div class="lbl">Embassy</div><div class="note">'+(u==="used"?"used this step":"let them stand")+'</div>';
  const F=dsFailable(),end=dsWho().every(dsDone);if(!F.length)return '<div class="lbl">Embassy</div><div class="note">Nothing to make fail yet.</div>';
  return '<div class="lbl">Embassy <span class="note">— once this step, make one Sign Treaty action fail (both players still used it)</span></div>'+
    F.map(f=>'<div class="tb-row"><span style="flex:1">'+esc(f.label)+'</span><button data-do="dsFail" data-o="'+f.id+'" data-who="'+id+'">make it fail</button></div>').join("")+
    (end?'<div class="tb-row"><button data-do="dsEmbSkip" data-who="'+id+'">let them stand</button></div>':'');}
function diploStepHTML(p){if(!dsOn())return "";const S=DS(),W=dsWho();if(!W.length)return "";const cap=dsCap(),me=p&&W.some(q=>sameP(q,p))?p:null;
  const st='<div class="note">'+W.map(q=>pTok(q,12)+esc(q.name)+' '+dsUsed(q)+'/'+cap+(dsDone(q)?' <b class="pos">✓</b>':'')).join(' · ')+'</div>';
  const head=(dsDealsOnly()?"Negotiation — ":"Diplomacy — ")+(cap>1?"up to "+cap+" agreements, each with a different player":"one agreement")+(isSpring()?" (Spring)":dsDealsOnly()?" (Winter)":"");
  const embWait=W.every(dsDone)?dsEmb().filter(dsEmbDue):[];
  const st2=st+(embWait.length?'<div class="note">Waiting for '+embWait.map(h=>esc(h.name)).join(", ")+' to use their Embassy or let the agreements stand.</div>':'');
  if(W.every(dsDone)&&allyRightsDue().length&&!(p&&canAct(p)&&allyRights(p).length))return dockCard(head,st2+'<div class="note">Waiting for '+allyRightsDue().map(h=>esc(h.name)).join(", ")+' to answer an ally who left.</div>',"now");
  if(!me||!canAct(me))return dockCard(head,st2+'<div class="note">'+(dsAllDone()?'Done.':'Waiting for offers to be made and answered.')+'</div>'+dsEmbHTML(p),"now");
  const id=String(me.id),done=dsDone(me),pn=x=>esc(pname(x)),
    lab=o=>'<b>'+esc(o.type)+'</b>'+(o.terms?' <i>“'+esc(o.terms)+'”</i>':'')+(hbBest(me)===o?' <b class="pos">highest bid — must accept</b>':'');
  let h=st2+'<div class="tb-row note">You: '+dsUsed(me)+'/'+cap+(done?' — <b>done</b>':'')+'</div>';
  const inc=S.offers.filter(o=>o.to===id);
  if(inc.length)h+='<div class="lbl">Offers to you</div>'+inc.map(o=>{const q=pById(o.from),ok=o.status==="open"&&!done&&q&&!dsDone(q)&&!dsPartner(me,q),fl=q?dsFlag(q,me,o.type):"";
    return '<div class="tb-row"><span style="flex:1">'+pn(o.from)+' offers '+lab(o)+(fl?' <span class="neg">⚑ '+esc(fl)+'</span>':'')+'</span>'+
      (o.status==="open"?'<button data-do="dsAcc" data-o="'+o.id+'" data-who="'+id+'"'+(ok?'':' disabled')+'>accept</button><button data-do="dsDec" data-o="'+o.id+'" data-who="'+id+'">decline</button>':'<span class="note">'+(o.status==="asking"?"waiting for the other members":o.status)+'</span>')+'</div>';}).join("");
  const out=S.offers.filter(o=>o.from===id);
  if(out.length)h+='<div class="lbl">Your offers</div>'+out.map(o=>'<div class="tb-row"><span style="flex:1">to '+pn(o.to)+': '+lab(o)+'</span>'+
    (o.status==="open"?'<button data-do="dsWd" data-o="'+o.id+'" data-who="'+id+'">withdraw</button>':'<span class="note">'+(o.status==="asking"?"waiting for the other members":o.status)+'</span>')+'</div>').join("");
  if(!done){const tg=D.players.filter(q=>!sameP(q,me)&&!isVassal(q.id)&&!dsDone(q)&&!dsPartner(me,q)&&!S.offers.some(o=>(o.status==="open"||o.status==="asking")&&o.from===id&&o.to===String(q.id)));
    const sel=DS_SEL[id]=DS_SEL[id]||{},to=tg.find(q=>String(q.id)===sel.to)||tg[0],types=to?dsTypes(me,to):[];if(to)sel.to=String(to.id);
    if(!types.includes(sel.type))sel.type=types[0];
    if(to&&types.length)h+='<div class="lbl">Make an offer</div><div class="tb-row"><select data-do="dsSel" data-k="to" data-who="'+id+'">'+tg.map(q=>'<option value="'+q.id+'"'+(sameP(q,to)?' selected':'')+'>'+esc(q.name)+'</option>').join("")+'</select>'+
      '<select data-do="dsSel" data-k="type" data-who="'+id+'">'+types.map(t=>'<option'+(t===sel.type?' selected':'')+'>'+esc(t)+'</option>').join("")+'</select>'+
      (sel.type==="Negotiate"?'</div>'+negEditorHTML(me,to,"ds:"+id+":"+to.id)+'<div class="tb-row">':'')+
      '<button data-do="dsSend" data-who="'+id+'">'+(dsOpenFrom(to,me)?'counter-offer ▸':'send ▸')+'</button>'+(dsOpenFrom(to,me)?' <span class="note">replaces '+esc(to.name)+'\'s offer to you</span>':'')+(dsFlag(me,to,sel.type)?' <span class="neg">⚑ '+esc(dsFlag(me,to,sel.type))+'</span>':'')+'</div>'+
      (()=>{const x=effPair(me.id,to.id);if(dsDealsOnly()||x.war||sameAlliance(id,String(to.id))||isHB(me)||isHB(to))return "";const t=["Military","Defensive"].filter(allianceOK),w=t.map(k=>allyWhyNot(me,to,k));   // Alliances are open this Era: why not with them
        return t.length&&w.every(Boolean)?'<div class="note">Alliance: '+esc(w.find(y=>/Trade/.test(y))||w[0])+'</div>':'';})();
    const E=dsEnds(me);if(E.length)h+='<div class="lbl">End Treaty <span class="note">(no answer needed; uses an action)</span></div><div class="tb-row">'+E.map((e,i)=>'<button data-do="dsEndT" data-i="'+i+'" data-who="'+id+'">'+(e.q?'end '+esc(e.t)+' with '+esc(e.q.name):'leave the '+esc(e.t))+'</button>').join("")+'</div>';
    h+='<div class="tb-row"><button data-do="dsPass" data-who="'+id+'">pass — done for this step</button></div>';}
  if(!done){const W_=dsWarTargets(me);if(W_.length)h+='<div class="lbl">Declare War <span class="note">(no answer needed; uses an action)</span></div><div class="tb-row">'+W_.map(q=>'<button data-do="dsWar" data-q="'+q.id+'" data-who="'+id+'">war on '+esc(q.name)+'</button>').join("")+'</div>';}
  return dockCard(head,h+dsEmbHTML(me),done&&!(srcMatch(me.board,"embassy_fail").length&&dsEmbDue(me))?"":"now");}
DO.dsSel=el=>{const id=el.dataset.who;DS_SEL[id]=DS_SEL[id]||{};DS_SEL[id][el.dataset.k]=el.value;if(el.tagName!=="INPUT")renderTable();};
DO.dsSend=el=>{const p=pOf(el),sel=DS_SEL[el.dataset.who]||{},q=pById(sel.to);if(!p||!q||!canAct(p))return;
  if(sel.type==="Negotiate"){const k="ds:"+p.id+":"+q.id,d=negDraft(k),pr=negProblems(p,q,d);if(pr.length){flash(pr[0]);return;}
    if(!dsOffer(p,q,"Negotiate",negText(p,q,d),d)){flash("Can't offer that now");return;}delete NEG_SEL[k];rlCommit();return;}
  if(!dsOffer(p,q,sel.type,sel.terms)){flash("Can't offer that now");return;}sel.terms="";rlCommit();};
DO.dsAcc=el=>{const p=pOf(el),o=DS().offers.find(x=>x.id===el.dataset.o);if(!p||!o||o.to!==String(p.id)||!canAct(p))return;if(!dsAccept(o)){flash("That offer can't be accepted now");return;}rlCommit();};
DO.dsDec=el=>{const p=pOf(el),o=DS().offers.find(x=>x.id===el.dataset.o);if(!p||!o||o.to!==String(p.id)||!canAct(p)||o.status!=="open")return;o.status="declined";rlCommit();};
DO.dsWd=el=>{const p=pOf(el),o=DS().offers.find(x=>x.id===el.dataset.o);if(!p||!o||o.from!==String(p.id)||!canAct(p)||o.status!=="open")return;o.status="withdrawn";rlCommit();};
DO.dsEndT=el=>{const p=pOf(el),e=p&&dsEnds(p)[+el.dataset.i];if(!p||!e||!canAct(p))return;dsEnd(p,e);rlCommit();};
DO.dsFail=el=>{const p=pOf(el);if(!p||!canAct(p)||!srcMatch(p.board,"embassy_fail").length)return;if(!dsFail(p,el.dataset.o)){flash("That can't be made to fail now");return;}rlCommit();};
DO.dsEmbSkip=el=>{const p=pOf(el);if(!p||!canAct(p))return;DS().emb[String(p.id)]="skip";rlCommit();};
DO.dsWar=el=>{const p=pOf(el),q=pById(el.dataset.q);if(!p||!q||!canAct(p))return;if(!dsWar(p,q)){flash("Can't declare war on "+q.name+" now");return;}rlCommit();};
DO.dsPass=el=>{const p=pOf(el);if(!p||!canAct(p))return;if(hbBest(p)){flash("The Highest Bidder: you must accept the highest bid");return;}DS().pass[String(p.id)]=true;dsClose(p);rlCommit();};
// AI seat: accept the best acceptable offer, decline the rest; with nothing open of its own, offer its preferred Treaty once
// (aiTreatyType / aiTreatyAccept, the same reasoning as before); then pass. Returns true when it changed something.
function aiDiploStep(p){if(!dsOn())return false;const S=DS(),id=String(p.id);let ch=false;
  {const b=hbBest(p);if(b){if(dsAccept(b))aiNote(p,"The Highest Bidder: took "+pname(b.from)+"'s bid ("+hbBid(b).toLocaleString()+")");return true;}}
  if(!dsDone(p)&&aiHBBid(p))return true;
  if(srcMatch(p.board,"embassy_fail").length&&dsEmbDue(p)&&dsWho().every(dsDone)){
    const pick=dsFailable().find(f=>{const o=S.offers.find(x=>x.id===f.id),a=S.acts.find(x=>x.id===f.id),ids=o?[o.from,o.to]:[a.pid,a.with].filter(Boolean);
      const ps=ids.map(pById).filter(Boolean);return !ps.some(q=>sameP(q,p)||alliedP(p,q))&&ps.some(q=>aiFoe(p,q));});
    if(pick){dsFail(p,pick.id);aiNote(p,"Embassy: made "+pick.label+" fail");}else S.emb[id]="skip";return true;}
  if(dsDone(p))return false;
  S.offers.filter(o=>o.status==="open"&&o.to===id).forEach(o=>{const q=pById(o.from);if(!q)return;
    const a=o.type==="Negotiate"?(o.deal?aiDealOK(p,q,o.deal,null):o.ai?aiNegAccept(p,q,o.ai):{ok:false,why:"terms it can't read"}):aiTreatyAccept(p,q,o.type);if(a.ok&&!dsDone(p)&&dsAccept(o)){if(o.status==="accepted"){aiRelAdd(p,q,2);aiRelAdd(q,p,2);aiNote(p,"Accepted "+o.type+" from "+q.name+": "+a.why);}}
    else if(o.status==="open"){o.status="declined";aiNote(p,"Declined "+o.type+" from "+q.name+(a.why?": "+a.why:""));}ch=true;});
  if(dsDone(p))return ch;
  if(S.offers.some(o=>(o.status==="open"||o.status==="asking")&&(o.from===id||(o.status==="asking"&&o.to===id))))return ch;   // waiting for an answer
  if(typeof aiAllyLeaves==="function"&&aiAllyLeaves(p))return true;                       // an Alliance it no longer wants (59b_ai_alliance.js)
  // Declare War: the war its temperament wants (the Declare War candidate aiCandidates scores), at most one a phase
  if(!(S.aiWar||{})[id]){S.aiWar=S.aiWar||{};const dw=aiCandidates(p).filter(c=>c.act==="Declare War"&&(+c.score||0)>0).sort((a,b)=>b.score-a.score)[0],q=dw&&pById(dw.tgt);
    S.aiWar[id]=1;if(q&&dsWar(p,q)){aiNote(p,"Declared War on "+q.name+" ("+(dw.why||"")+")");return true;}}
  // up to 3 offers a phase, one per player, until one is agreed (the phase's cap, dsCap, is on agreements, not offers)
  const mine=S.offers.filter(o=>o.from===id),tried=new Set(mine.map(o=>o.to));
  if(mine.length<3){const C=D.players.filter(q=>!sameP(q,p)&&!isVassal(q.id)&&!dsDone(q)&&!dsPartner(p,q)&&!tried.has(String(q.id))).map(q=>({q,t:aiTreatyType(p,q)})).filter(x=>x.t&&dsTypes(p,x.q).includes(x.t));
    // TRADE_BORDER: of the Trade Agreements it could sign, first the one that links it to the most players it can't trade with yet
    if(RC.TRADE_BORDER){const far=D.players.filter(r=>!sameP(r,p)&&tradeNo(p,r)),n=x=>x.t==="Trade Agreement"?far.filter(r=>tradePartners(x.q).some(z=>sameP(z,r))).length:0;
      const tr=C.filter(x=>x.t==="Trade Agreement").sort((a,b)=>n(b)-n(a));let i=0;C.forEach((x,k)=>{if(x.t==="Trade Agreement")C[k]=tr[i++];});}
    const plain=C.find(x=>!aiOn(x.q)||aiTreatyAccept(x.q,p,x.t).ok);   // to an AI seat: only an offer it would accept
    if(plain){dsOffer(p,plain.q,plain.t,"");aiNote(p,"Offered "+plain.t+" to "+plain.q.name);return true;}
    // nothing they'd take as it stands: buy it (Negotiate, gold for the Treaty) where this seat needs it and the price is right
    for(const x of C){if(!aiOn(x.q)||!dsTypes(p,x.q).includes("Negotiate"))continue;const g=aiNegOffer(p,x.q,x.t);if(g==null)continue;
      const terms={treaty:x.t,gold:g,payer:id};if(!aiNegAccept(x.q,p,terms).ok)continue;
      const dl=negBlank();dl.give.gold=g;dl.sign=[x.t];
      if(dsOffer(p,x.q,"Negotiate",g.toLocaleString()+" gold from "+p.name+" for a "+x.t,dl)){S.offers[S.offers.length-1].ai=terms;aiNote(p,"Offered "+g.toLocaleString()+" gold for a "+x.t+" with "+x.q.name);return true;}}}
  // stay open to offers until every human seat is done (a Pass would turn their offers away)
  if(dsWho().some(q=>!sameP(q,p)&&!aiOn(q)&&!dsDone(q)))return ch;
  S.pass[id]=true;dsClose(p);return true;}
