// ===================== INTRIGUE & TALLY PHASES (RULES: Envoy Phase steps 3 and 5) =====================
// Both run inside tSim as timed slots, like votes: a slot per player (Intrigue "IN:", Tally Supports "TS:", Endorsements "TE:",
// retries "TR:"), each recorded in that player's turn record (tCur) and replayed on every render.
// Intrigue (before the first Court session): clockwise from the Host, each uses all of their Intrigue effects, then Done.
// Tally (after every Envoy is voted): 5.1 Supports (Indomitable) · 5.2 players who vote in the Tally Phase (Whispering Undercroft)
// cast every vote · 5.3 Endorsements (High Chancery) · 5.4 retries (Forgery Workshop), voted at once. Resolve waits for the end.
function tallyVoter(p){return !!p&&srcHas(p.board,"tally_votes");}
// a Domain Standing's registry hit (s:<Domain>:<Standing>) on b's active Standings, Studium Generale's free one included
function standingHit(b,id){for(const x of dbActive(b)){const m=efxOf("s:"+x.dom+":"+x.tier,id)[0];if(m)return {m,src:x.free?"Studium Generale · "+x.name:x.name};}return null;}
function tallySupportOf(p){const h=standingHit(p.board,"tally_support");return h?{dom:h.m[1],src:h.src}:null;}
function tallyEndorseOf(p){const h=srcMatch(p.board,"tally_endorse")[0];return h?h.n:"";}
// Indomitable Warmonger (Dec 25 2026): "Intrigue Phase: Authority +N on one of your <Domain> Envoys". A lone Envoy of that Domain gets it
// by itself; with two or more the player picks one in the Intrigue Phase (tCur(p).authPlus = its id), the first if they don't (Dec 31 2026)
function authPlusOf(p){const h=standingHit(p.board,"envoy_auth_plus");return h?{n:+h.m[1]||0,dom:h.m[2],src:h.src}:null;}
function authPlusOwn(p,plan){const h=authPlusOf(p);return h?(plan||[]).filter(E=>sameP(E.owner,p)&&!E.council&&!E.retry&&String(E.dom).toLowerCase()===h.dom.toLowerCase()):[];}
function authPlusEnvoy(p,plan){const L=authPlusOwn(p,plan);return L.find(E=>E.id===tCur(p).authPlus)||L[0]||null;}
// Resolve: Envoy Phase actions wait for the end of the Tally Phase; Diplomacy stays open during the vote (Rule: Diplomatic Mission)
function resolveOpen(R,E){return !R||R.ph!=="envoy"||!!R.tallied||!!E.council||E.dom==="Diplomacy";}
// what a player can do in the Intrigue Phase (they get a slot only if they hold one of these)
function intrigueKinds(p,plan){const L=[];
  if(authPlusOwn(p,plan).length>1)L.push("authplus");
  if(standingHit(p.board,"intrigue_silence"))L.push("silence");
  if(srcMatch(p.board,"courier_auth_minus").length)L.push("courier");
  if(srcMatch(p.board,"senate_intervene").length)L.push("senate");
  if(srcMatch(p.board,"whisper_declare").length)L.push("whisper");
  if(srcMatch(p.board,"colossus_self").length)L.push("colossus");
  if(onceEffects(p).some(e=>e.ph==="intrigue"&&e.x))L.push("exchange");
  if(srcMatch(p.board,"puppet_vote").length)L.push("puppet");
  return L;}
// Clandestine Councilor: [{who, src}] players made to Abstain on E
function intrigueSilenced(E){const out=[];D.players.forEach(p=>{const c=tCur(p).clandestine;if(c&&c.envoy===E.id){const q=pById(c.target);if(q)out.push({who:q,src:c.src+" ("+p.name+")"});}});return out;}
function whisperPending(R){const w=D.players.map(p=>({p,x:PT(p).whisperDeclare})).find(o=>o.x&&o.x.turn===tTurn()&&R.plan.some(E=>E.id===o.x.envoy));
  return w?{E:R.plan.find(E=>E.id===w.x.envoy),by:pById(w.x.by)}:null;}
function intrigueRun(R,ord,runSlot){R.stage="intrigue";
  const gate=()=>{const w=whisperPending(R);if(!w)return false;R.waiting="whisper-declare";R.whisperEnvoy=w.E;R.whisperBy=w.by;return true;};   // a Whispering Undercroft declaration is made at once
  for(const p of ord){if(gate())return false;if(!intrigueKinds(p,R.plan).length)continue;
    const r=runSlot("IN:"+p.id,p,tCur(p).intrigue);if(!r){R.waiting="intrigue";R.intrigueWho=p;return false;}}
  if(gate())return false;
  // Colossus: the Supports committed in the Intrigue Phase are spent now, before the first vote (own per-vote limit)
  ord.forEach(p=>{const cs=srcMatch(p.board,"colossus_self")[0],rec=tCur(p).selfSup||{};if(!cs)return;
    Object.keys(rec).forEach(id=>{const E=R.plan.find(x=>x.id===id&&sameP(x.owner,p)&&!x.council&&x.dom.toLowerCase()===cs.m[2].toLowerCase());if(!E)return;
      const x=Math.max(0,Math.min(+rec[id]||0,voteCap(p,E.dom,false),R.pool[p.id]-R.spent[p.id]));if(!x)return;
      R.spent[p.id]+=x;(R.selfSup[id]=R.selfSup[id]||[]).push({x,src:cs.n});});});
  R.stage="vote";return true;}
function tallyRun(R,ord,runSlot,applyVote,finish,envoyRun){R.stage="tally";const main=R.plan.filter(E=>!E.retry);
  // 5.1 Supports: Indomitable Warmonger — one of your own Envoys of its Domain, its own per-vote limit
  for(const p of ord){const o=tallySupportOf(p);if(!o)continue;const own=main.filter(E=>sameP(E.owner,p)&&!E.council&&!E.fixed&&E.dom.toLowerCase()===o.dom.toLowerCase());if(!own.length)continue;
    const r=runSlot("TS:"+p.id,p,tCur(p).tallySup);if(!r){R.waiting="tally-support";R.tallyWho=p;R.tallyOpt=Object.assign({own},o);return false;}
    const rec=r.rec||{},E=own.find(x=>x.id===rec.envoy);
    if(E&&+rec.x>0){const x=Math.max(0,Math.min(+rec.x,voteCap(p,E.dom,false),R.pool[p.id]-R.spent[p.id]));
      if(x){const e=supCut(E,p,x);E.sup+=e;R.spent[p.id]+=x;E.votes.push({who:p,a:"S",x,eff:e,self:true,src:o.src,tally:true});finish(E);}}}
  // 5.2 Tally votes: each player who votes in the Tally Phase votes on every Envoy, in the session order
  for(const h of ord.filter(tallyVoter))for(const E of main){if(E.council||E.fixed||sameP(E.owner,h)||fxOf(h,"noVote").length)continue;
    const sl=intrigueSilenced(E).find(s=>sameP(s.who,h));if(sl){E.votes.push({who:h,a:"A",x:0,eff:0,auto:true,silenced:sl.src,tally:true});continue;}
    const r=runSlot(E.id+">"+h.id,h,tCur(h).votes[E.id]);if(!r){R.curEnvoy=E;R.waiting="tally-vote";return false;}
    applyVote(E,h,r);finish(E);}
  // 5.3 Endorsements: High Chancery — one Envoy you sent becomes Endorsed
  for(const p of ord){const src=tallyEndorseOf(p);if(!src)continue;const own=main.filter(E=>sameP(E.owner,p)&&!E.council&&!E.fixed);if(!own.length)continue;
    const r=runSlot("TE:"+p.id,p,tCur(p).tallyEnd);if(!r){R.waiting="tally-endorse";R.tallyWho=p;R.tallyOpt={own,src};return false;}
    const E=own.find(x=>x.id===(r.rec||{}).envoy);if(E){E.endorsedBy=src+" ("+p.name+")";finish(E);}}
  // 5.4 End of the Tally Phase: Forgery Workshop retries, voted at once
  for(const p of ord){if(!srcMatch(p.board,"forge_retry").length)continue;const failed=main.filter(E=>sameP(E.owner,p)&&E.dom==="Cunning"&&E.out==="Failed");if(!failed.length)continue;
    const r=runSlot("TR:"+p.id,p,tCur(p).retryDec);if(!r){R.waiting="tally-retry";R.tallyWho=p;R.retryFailed=failed;return false;}}
  for(const E of R.plan.filter(E=>E.retry))if(!envoyRun(E))return false;
  R.tallied=true;R.stage="resolve";return true;}

// ---- cards ----
function envLabel(E){return E.owner.name+" · "+E.dom+" Envoy"+(E.retry?" (retry)":" "+((+E.k||0)+1));}
function tsId(s){return String(s).replace(/[^A-Za-z0-9_-]/g,"-");}
function tRow(label,ctrl){return '<div class="tb-row"><span style="flex:1">'+label+'</span>'+(ctrl||"")+'</div>';}
function envSel(id,L){return '<select id="'+id+'">'+L.map(E=>'<option value="'+esc(E.id)+'">'+esc(envLabel(E))+'</option>').join("")+'</select>';}
function amtSel(id,n){return n>0?'<select id="'+id+'">'+Array.from({length:n},(_,i)=>'<option>'+(i+1)+'</option>').join("")+'</select>':"";}
// Clandestine Councilor as a sentence (Jan 1 2027, designer): <player> Abstains on <player's Edict>, with the Influence each of them could put on the Edict chosen
const IN_SIL={};   // what is chosen so far, on this device: voter id -> {t (turn), e (Envoy id), q (player id)}
function envOf(E,p,L){return (sameP(E.owner,p)?"your":E.owner.name+"'s")+" "+E.dom+" Envoy"+(L.filter(x=>sameP(x.owner,E.owner)&&x.dom===E.dom).length>1?" "+((+E.k||0)+1):"");}
function inSpend(R,E,q){if(fxOf(q,"noVote").length||intrigueSilenced(E).some(s=>sameP(s.who,q)))return 0;
  return Math.max(0,Math.min((R.pool[q.id]??inflPool(q))-(R.spent[q.id]||0),typeof voteMax==="function"?voteMax(q,E,R):voteCap(q,E.dom,false)));}
// the Edicts it can go on, each with the players it can name: a lower value in its Domain, and not the sender, who doesn't vote on it
function inSilOpts(R,p,dom){const v=q=>(q.board.domains||{})[dom]||0;return R.plan.filter(E=>!E.council&&!E.retry).map(E=>({E,tg:D.players.filter(q=>!sameP(q,p)&&!sameP(q,E.owner)&&v(q)<v(p))})).filter(o=>o.tg.length);}
function inSilRow(R,p,s){const dom=s.m[1],L=inSilOpts(R,p,dom),k=tsId(p.id);if(!L.length)return tRow(kwify(s.src),'<span class="note">'+(D.players.some(q=>!sameP(q,p)&&((q.board.domains||{})[dom]||0)<((p.board.domains||{})[dom]||0))?'no Envoy they vote on':'no player with a lower '+esc(dom)+' value')+'</span>');
  const c=IN_SIL[p.id]&&IN_SIL[p.id].t===tTurn()?IN_SIL[p.id]:{},o=L.find(x=>x.E.id===c.e)||L[0],q0=o.tg.find(q=>String(q.id)===c.q)||o.tg[0],all=L.map(x=>x.E),
    opt=(v,t,on)=>'<option value="'+esc(v)+'"'+(on?' selected':'')+'>'+esc(t)+'</option>',sel=(id,w,lab,h)=>'<select id="'+id+k+'" data-do="inSil" data-w="'+w+'" data-who="'+p.id+'" aria-label="'+lab+'">'+h+'</select>';
  return tRow(kwify(s.src))+'<div class="tb-row in-sil">'+sel("inSilP-","q","who Abstains",o.tg.map(q=>{const n=inSpend(R,o.E,q);return opt(q.id,q.name+" ("+(n?"up to ":"")+n+" Influence)",q===q0);}).join(""))+'<span>Abstains on</span>'+
    sel("inSilE-","e","on which Edict",L.map(x=>opt(x.E.id,envOf(x.E,p,all),x===o)).join(""))+'<button data-do="inSilence" data-who="'+p.id+'">Confirm</button></div>';}
function intrigueHTML(R){if(R.waiting!=="intrigue"||!R.intrigueWho)return "";const p=R.intrigueWho;
  if(!canAct(p))return dockCard("Intrigue Phase",'<div class="note">Waiting for '+esc(p.name)+' to use their Intrigue effects.</div>');
  const c=tCur(p),pt=PT(p),plan=R.plan.filter(E=>!E.council&&!E.retry),rows=[],k=tsId(p.id),
        room=Math.max(0,(R.pool[p.id]||0)-(R.spent[p.id]||0)-Object.values(c.selfSup||{}).reduce((a,x)=>a+(+x||0),0));   // less what Colossus has committed
  intrigueKinds(p,R.plan).forEach(kind=>{
    if(kind==="authplus"){const h=authPlusOf(p),own=authPlusOwn(p,R.plan),u=own.find(E=>E.id===c.authPlus);
      rows.push(u?tRow(esc(h.src)+': Authority +'+h.n+' on '+esc(envLabel(u)),'<span class="note">used</span>'):
        tRow(esc(h.src)+': Authority +'+h.n+' on one of your '+esc(h.dom)+' Envoys',envSel("inAupE-"+k,own)+'<button data-do="inAuthPlus" data-who="'+p.id+'">apply</button>'));return;}
    if(kind==="silence"){const s=standingHit(p.board,"intrigue_silence"),u=c.clandestine;
      if(u){const E=plan.find(x=>x.id===u.envoy),q=pById(u.target);rows.push(tRow(kwify(s.src)+': '+esc(q?q.name:"?")+' Abstains on '+esc(E?envOf(E,p,plan):"?"),'<span class="note">used</span>'));return;}
      rows.push(inSilRow(R,p,s));}
    if(kind==="courier")courierSources(p).forEach((h,i)=>{const u=courierUses(p).find(x=>x.src===h.src);
      if(u){const E=plan.find(x=>x.id===u.envoy);rows.push(tRow(esc(h.src)+': Authority −'+u.n+' on '+esc(E?envLabel(E):"?"),'<span class="note">used</span>'));return;}
      rows.push(tRow(esc(h.src)+': Authority −'+h.n+' on one Envoy',plan.length?envSel("inCouE-"+k+"-"+i,plan)+'<button data-do="inCourier" data-who="'+p.id+'" data-ix="'+i+'">apply</button>':''));});
    if(kind==="senate"){const src=srcMatch(p.board,"senate_intervene")[0].n,u=pt.senateChoice&&pt.senateChoice.turn===tTurn()?pt.senateChoice:null;
      if(u){const E=plan.find(x=>x.id===u.envoy);rows.push(tRow(esc(src)+': '+esc(u.out)+' '+esc(E?envLabel(E):"?"),'<span class="note">used</span>'));return;}
      const opts=plan.filter(E=>!sameP(E.owner,p)).map(E=>atWarPair(p,E.owner)?{E,out:"Condemned"}:alliedP(p,E.owner)?{E,out:"Endorsed"}:null).filter(Boolean);
      rows.push(tRow(esc(src)+': Condemn an At War player\'s Envoy or Endorse an Ally\'s',opts.length?'<select id="inSenE-'+k+'">'+opts.map(o=>'<option value="'+esc(o.E.id)+'|'+o.out+'">'+(o.out==="Condemned"?"Condemn ":"Endorse ")+esc(envLabel(o.E))+'</option>').join("")+'</select><button data-do="inSenate" data-who="'+p.id+'">apply</button>':'<span class="note">no At War or allied Envoy</span>'));}
    if(kind==="whisper"){const src=srcMatch(p.board,"whisper_declare")[0].n,u=pt.whisperUse&&pt.whisperUse.turn===tTurn()?pt.whisperUse:null;
      if(u){const E=plan.find(x=>x.id===u.envoy);rows.push(tRow(esc(src)+': '+esc(E?envLabel(E):"?")+' must declare its action','<span class="note">used</span>'));return;}
      const L=whisperEligibleEnvoys(R).filter(E=>!E.retry&&!sameP(E.owner,p));
      rows.push(tRow(esc(src)+': a sender declares the action and target they would Perform',L.length?envSel("inWhiE-"+k,L)+'<button data-do="inWhisper" data-who="'+p.id+'">choose</button>':'<span class="note">no eligible Envoy</span>'));}
    if(kind==="colossus"){const cs=srcMatch(p.board,"colossus_self")[0],dom=cs.m[2],sel=c.selfSup||{};
      plan.filter(E=>sameP(E.owner,p)&&E.dom.toLowerCase()===dom.toLowerCase()).forEach(E=>{const x=+sel[E.id]||0,cap=Math.min(voteCap(p,E.dom,false),room+x);
        rows.push(tRow(esc(cs.n)+': Support '+esc(envLabel(E))+(x?' · <b>'+x+'</b> committed':''),x?'<button data-do="inColossus" data-who="'+p.id+'" data-env="'+esc(E.id)+'" data-x="0">clear</button>':(cap>0?amtSel("inColX-"+tsId(E.id),cap)+'<button data-do="inColossus" data-who="'+p.id+'" data-env="'+esc(E.id)+'" class="pos">Support</button>':'<span class="note">no Influence available</span>')));});}
    // Aristocratic Court (Dec 19 2026): up to N times, spend gold: 1 of another player's Influence Supports / Opposes an Envoy, as
    // their own vote (applied when that Envoy is voted on: puppetVotes, 10_table.js). Chosen here, before the votes.
    if(kind==="puppet"){const h=srcMatch(p.board,"puppet_vote")[0],L=puppetUses(p),mx=puppetMax(h),gold=+h.m[2]||0,qs=seated().filter(q=>!sameP(q,p));
      rows.push(tRow(esc(h.n)+': '+L.length+'/'+mx+' · '+gold.toLocaleString()+' Gold each'+(L.length?' — '+L.map(u=>esc((pById(u.target)||{}).name||"?")+' '+(u.a==="S"?"Supports":"Opposes")+' '+esc(envLabel(R.plan.find(E=>E.id===u.envoy)||{owner:{name:"?"},dom:""}))).join("; "):""),
        L.length<mx&&plan.length&&qs.length?envSel("inPupE-"+k,plan)+'<select id="inPupP-'+k+'">'+qs.map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join("")+'</select><select id="inPupA-'+k+'"><option value="S">Support</option><option value="O">Oppose</option></select><button data-do="inPuppet" data-who="'+p.id+'">spend</button>':''));}
    if(kind==="exchange")onceEffects(p).filter(e=>e.ph==="intrigue"&&e.x).forEach(e=>{const u=+onceState(p,e.game)[e.key]||0,mx=+e.x[1];
      rows.push(tRow(esc(e.n)+': '+esc(e.c),'<b>'+u+'/'+mx+'</b><button data-do="xch" data-k="'+esc(e.key)+'" data-who="'+p.id+'"'+(u>=mx?' disabled':'')+'>exchange</button>'));});});
  rows.push('<div class="tb-row"><button data-do="inDone" data-who="'+p.id+'" class="on">Done</button><span class="note">'+room+' Influence left</span></div>');
  return dockCard("Intrigue Phase — "+esc(p.name)+' <span class="tbcd"></span>',rows.join(""),"now");}
function tallyHTML(R){const p=R.tallyWho,w=R.waiting;
  if(w==="tally-vote"&&R.cur)return dockCard("Tally Phase — votes",'<div class="note">'+esc(R.cur.who.name)+' casts their votes now, Envoy by Envoy.</div>');
  if(!p||(w!=="tally-support"&&w!=="tally-endorse"))return "";
  if(!canAct(p))return dockCard("Tally Phase",'<div class="note">Waiting for '+esc(p.name)+'.</div>');
  const o=R.tallyOpt,k=tsId(p.id),room=Math.max(0,(R.pool[p.id]||0)-(R.spent[p.id]||0)),ln=E=>esc(envLabel(E))+' · net '+E.net+' · <b class="'+tOutCls(E.out)+'">'+E.out+'</b>';
  if(w==="tally-support"){const cap=Math.min(voteCap(p,o.dom,false),room);
    return dockCard("Tally Phase — Supports · "+esc(p.name)+' <span class="tbcd"></span>',o.own.map(E=>tRow(ln(E))).join("")+
      tRow(esc(o.src)+': Support one of your own '+esc(o.dom)+' Envoys',cap>0?envSel("tsE-"+k,o.own)+amtSel("tsX-"+k,cap)+'<button data-do="tsSupport" data-who="'+p.id+'" class="pos">Support</button>':'<span class="note">no Influence available</span>')+
      '<div class="tb-row"><button data-do="tsPass" data-who="'+p.id+'">pass</button><span class="note">Cap '+voteCap(p,o.dom,false)+' · '+room+' Influence left</span></div>',"now");}
  const L=o.own.filter(E=>E.out!=="Endorsed");
  return dockCard("Tally Phase — Endorsements · "+esc(p.name)+' <span class="tbcd"></span>',o.own.map(E=>tRow(ln(E))).join("")+
    tRow(esc(o.src)+': Endorse one Envoy you sent',L.length?envSel("teE-"+k,L)+'<button data-do="teEndorse" data-who="'+p.id+'" class="pos">Endorse</button>':'<span class="note">all already Endorsed</span>')+
    '<div class="tb-row"><button data-do="tePass" data-who="'+p.id+'">pass</button></div>',"now");}

// ---- buttons ----
function inTurn(el){const p=pOf(el),R=tSim();return p&&R.waiting==="intrigue"&&sameP(R.intrigueWho,p)&&canAct(p)?{p,R}:null;}
function selVal(id){return (document.getElementById(id)||{}).value||"";}
DO.inSil=el=>{const t=inTurn(el);if(!t)return;const k=t.p.id,c=IN_SIL[k]=IN_SIL[k]&&IN_SIL[k].t===tTurn()?IN_SIL[k]:{t:tTurn()};c[el.dataset.w]=String(el.value);renderTable();};
DO.inSilence=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,s=standingHit(p.board,"intrigue_silence"),k=tsId(p.id),eid=selVal("inSilE-"+k),q=pById(selVal("inSilP-"+k)),dom=s&&s.m[1];
  if(!s||!q||!R.plan.some(E=>E.id===eid)||((q.board.domains||{})[dom]||0)>=((p.board.domains||{})[dom]||0))return;
  silenceHit(p,eid,q,s.src);tCurW(p).clandestine={envoy:eid,target:String(q.id),src:s.src,ts:tnow()};noteAdd(p,s.src+": "+q.name+" Abstains on "+envLabel(R.plan.find(E=>E.id===eid)));rlCommit();};
function puppetMax(h){const w=String(h&&h.m[1]||"0").toLowerCase();return +({one:1,two:2,three:3,four:4,five:5,twice:2}[w]||w)||0;}
function puppetUses(p){const u=PT(p).puppet;return u&&u.turn===tTurn()?u.L:[];}
function puppetAdd(p,eid,q,a){const h=srcMatch(p.board,"puppet_vote")[0];if(!h||!q||sameP(q,p)||(a!=="S"&&a!=="O"))return false;const L=puppetUses(p),gold=+h.m[2]||0;
  if(L.length>=puppetMax(h)||(+p.board.treasury||0)<gold)return false;
  const pt=PT(p);if(!pt.puppet||pt.puppet.turn!==tTurn())pt.puppet={turn:tTurn(),L:[]};pt.puppet.L.push({envoy:eid,target:String(q.id),a,src:h.n});{const e=hitEdict(eid);hitAdd(q,p,h.n,{x:["1 of your Influence "+(a==="S"?"Supports ":"Opposes ")+(e.p?sameP(e.p,q)?"your own":sameP(e.p,p)?"their":e.p.name+"'s":"a")+" "+e.dom+" Envoy"]});}
  tGold(p.board,-gold,h.n+": "+q.name+" "+(a==="S"?"Supports":"Opposes"));noteAdd(p,h.n+": "+gold+" Gold — 1 of "+q.name+"'s Influence "+(a==="S"?"Supports":"Opposes")+" an Envoy");return true;}
DO.inPuppet=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,k=tsId(p.id),eid=selVal("inPupE-"+k),q=pById(selVal("inPupP-"+k)),a=selVal("inPupA-"+k);
  if(!R.plan.some(E=>E.id===eid))return;if(puppetAdd(p,eid,q,a))rlCommit();};
DO.inAuthPlus=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,eid=selVal("inAupE-"+tsId(p.id));if(!authPlusOwn(p,R.plan).some(E=>E.id===eid))return;tCurW(p).authPlus=eid;rlCommit();};
DO.inCourier=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,ix=+el.dataset.ix||0,h=courierSources(p)[ix],eid=selVal("inCouE-"+tsId(p.id)+"-"+ix);if(!h||!R.plan.some(E=>E.id===eid))return;
  courierUse(p,h,eid);rlCommit();};
// "Intrigue Phase: Authority -N on one Envoy" (Courier Network, Star Chamber): once a turn for each Holding that has it
function courierSources(p){return srcMatch(p.board,"courier_auth_minus").map(x=>({src:x.n,n:+x.m[1]||1})).filter((x,i,L)=>L.findIndex(y=>y.src===x.src)===i);}
function courierUses(p){return (PT(p).courierUses||[]).filter(x=>x.turn===tTurn());}
function courierUse(p,h,envoy){if(courierUses(p).some(x=>x.src===h.src))return;PT(p).courierUses=courierUses(p).concat([{turn:tTurn(),envoy,src:h.src,n:h.n}]);hitEnv(p,envoy,h.src,e=>"Authority −"+h.n+" on "+e);}
function silenceHit(p,eid,q,src){const e=hitEdict(eid);hitAdd(q,p,src,{x:["You Abstain on "+(e.p?sameP(e.p,p)?"their":sameP(e.p,q)?"your own":e.p.name+"'s":"a")+" "+e.dom+" Envoy"]});}
DO.inSenate=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,h=srcMatch(p.board,"senate_intervene")[0],[eid,out]=selVal("inSenE-"+tsId(p.id)).split("|"),E=R.plan.find(x=>x.id===eid);if(!h||!E)return;
  if((out==="Condemned"&&!atWarPair(p,E.owner))||(out==="Endorsed"&&!alliedP(p,E.owner)))return;
  hitEnv(p,eid,h.n,e=>e+" is "+out);const pt=PT(p);pt.senateChoice={turn:tTurn(),envoy:eid,out,src:h.n};pt.holdingActs=pt.holdingActs||{};pt.holdingActs.senateHall=tTurn();rlCommit();};
DO.inWhisper=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,E=whisperEligibleEnvoys(R).find(x=>x.id===selVal("inWhiE-"+tsId(p.id)));if(!E||sameP(E.owner,p)||!srcMatch(p.board,"whisper_declare").length)return;
  hitEnv(p,E.id,srcMatch(p.board,"whisper_declare")[0].n,e=>"Declare the action and target of "+e+" now");PT(p).whisperUse={turn:tTurn(),envoy:E.id,done:false};PT(E.owner).whisperDeclare={turn:tTurn(),envoy:E.id,by:String(p.id)};rlCommit();};
DO.inColossus=el=>{const t=inTurn(el);if(!t)return;const {p,R}=t,eid=el.dataset.env,E=R.plan.find(x=>x.id===eid&&sameP(x.owner,p));if(!E)return;
  const x=el.dataset.x==="0"?0:+selVal("inColX-"+tsId(eid))||0,c=tCurW(p);c.selfSup=c.selfSup||{};if(x>0)c.selfSup[eid]=x;else delete c.selfSup[eid];
  rlCommit();};
DO.inDone=el=>{const t=inTurn(el);if(!t)return;if(!tCur(t.p).authPlus&&authPlusOwn(t.p,t.R.plan).length>1)DO.inAuthPlus(el);tCurW(t.p).intrigue={ts:tnow()};rlCommit();};
function tallyTurn(el,w){const p=pOf(el),R=tSim();return p&&R.waiting===w&&sameP(R.tallyWho,p)&&canAct(p)?{p,R}:null;}
DO.tsSupport=el=>{const t=tallyTurn(el,"tally-support");if(!t)return;const k=tsId(t.p.id),eid=selVal("tsE-"+k),x=+selVal("tsX-"+k)||0;if(!t.R.tallyOpt.own.some(E=>E.id===eid)||x<=0)return;
  tCurW(t.p).tallySup={envoy:eid,x,ts:tnow()};rlCommit();};
DO.tsPass=el=>{const t=tallyTurn(el,"tally-support");if(!t)return;tCurW(t.p).tallySup={ts:tnow()};rlCommit();};
DO.teEndorse=el=>{const t=tallyTurn(el,"tally-endorse");if(!t)return;const eid=selVal("teE-"+tsId(t.p.id));if(!t.R.tallyOpt.own.some(E=>E.id===eid))return;
  tCurW(t.p).tallyEnd={envoy:eid,ts:tnow()};noteAdd(t.p,t.R.tallyOpt.src+": Endorsed "+envLabel(t.R.tallyOpt.own.find(E=>E.id===eid)));rlCommit();};
DO.tePass=el=>{const t=tallyTurn(el,"tally-endorse");if(!t)return;tCurW(t.p).tallyEnd={ts:tnow()};rlCommit();};
