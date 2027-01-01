// ===================== THE ROUND TABLE (Dec 31 2026, designer; draft, dev) =====================
// The Court Phase as a table over the map: the players' shields around it in seat order (you nearest), the Edicts of the Domain in
// session laid on it as scrolls with every vote cast so far, and your own votes set on all of them and cast together, in the order the
// session goes (highest value in that Domain first). It opens for Issue Edicts, Intrigue, Vote and Tally, folds to a strip while the
// Edicts resolve (their actions need the map) and goes when the Court ends. Display and input only: the votes themselves are the ones
// tSim() reads (10_table.js). Votes set before your turn are drafts on this device until you cast or seal them.
const CT={key:"",hand:{},pin:null,live:null,shown:new Set(),seen:new Set(),since:{},wait:"",read:0,draft:{},t:null,quiet:true};
const ctOn=()=>{try{return typeof document.createElementNS("http://www.w3.org/2000/svg","g").namespaceURI==="string";}catch(e){return false;}};   // a real page (the simulator has none)
const CT_ROM=["I","II","III","IV","V","VI","VII","VIII","IX","X"];
function ctStep(R){
  if(!D.started||setupOn()||!R||tPhase()!=="envoy"||!TB().phaseTs||springDiplo()||R.spring||!(R.ord||[]).length)return "";
  const w=R.waiting||"";if(w==="declare")return "declare";if(w==="diplomacy")return "forum";if(/^whisper/.test(w))return "whisper";
  if(w==="intrigue")return "intrigue";if(/^tally/.test(w)||R.stage==="tally")return "tally";
  return R.cur||R.session?"vote":"resolve";}
function ctReset(R){const k=tTurn()+"|"+TB().phaseTs+"|"+location.pathname;if(CT.key===k)return;
  const first=!CT.key;Object.assign(CT,{key:k,pin:null,live:null,shown:new Set(),seen:new Set(),since:{},wait:"",read:0,draft:{},quiet:first});
  if(first)ctDoms(R).filter(d=>ctDomDone(R,d)).forEach(d=>CT.shown.add(d));}   // a page opened mid-Court doesn't replay it
function ctPlan(R){return (R.plan||[]).filter(E=>!E.council);}
function ctDoms(R){return [...new Set(ctPlan(R).filter(E=>!E.retry).map(E=>E.dom))];}
function ctEdicts(R,d){const M=new Map((R.envoys||[]).map(E=>[E.id,E]));return ctPlan(R).filter(E=>!d||E.dom===d).map(E=>M.get(E.id)||E);}
function ctDomDone(R,d){const L=ctEdicts(R,d).filter(E=>!E.retry);return L.length>0&&L.every(E=>E.done);}
// how long a finished Domain stays on the table: shorter while others wait behind it, or your own vote does; one of your own Edicts always gets its full time (Jan 1 2027)
function ctHold(R,d){const own=ctEdicts(R,d).some(E=>sameP(E.owner,meP())),wait=own?1:ctDoms(R).filter(x=>ctDomDone(R,x)&&!CT.shown.has(x)).length,n=ctEdicts(R,d).reduce((t,E)=>t+1+(E.votes||[]).filter(v=>v.x>0).length+(E.notes||[]).length,0),rush=!own&&R.cur&&canAct(R.cur.who)&&!HOTSEAT;return feelStill()||rush?1500:Math.max(1300,Math.min(5200,1700+n*230)/Math.max(1,wait*.7));}
// the first finished Domain whose results have not been read yet (each stays for ctHold)
function ctQueue(R){const now=Date.now();ctDoms(R).forEach(d=>{if(!CT.shown.has(d)&&CT.since[d]&&now-CT.since[d]>=ctHold(R,d))CT.shown.add(d);});return ctDoms(R).find(d=>ctDomDone(R,d)&&!CT.shown.has(d))||"";}
// its time starts once it has been drawn: the AI seats' thinking can hold the page for seconds before that (Jan 1 2027: your own Edict's result went by unseen)
function ctDrawn(d){if(CT.wait===d)return;CT.wait=d;const k=CT.key,go=()=>{if(CT.key!==k||CT.wait!==d)return;CT.wait="";CT.since[d]=Date.now();clearTimeout(CT.t);CT.t=setTimeout(()=>{if(D.view==="table")renderTable();},ctHold(tSim(),d)+40);};
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>requestAnimationFrame(go));else go();}
// the Domain on the table: a finished one stays until its results have been read, then the one in session; "" = every Edict
function ctView(R,step){const live=R.session||(R.curEnvoy&&!R.curEnvoy.council?R.curEnvoy.dom:"")||"";
  if(CT.live!==live){if(CT.live!==null)CT.pin=null;CT.live=live;}
  if(CT.pin!=null){ctDoms(R).filter(d=>ctDomDone(R,d)).forEach(d=>CT.shown.add(d));return CT.pin;}
  const d=ctQueue(R);if(d){if(!CT.since[d])ctDrawn(d);return d;}
  return R.waiting==="tally-vote"?"":live;}
function ctOpen(R){const s=ctOn()?ctStep(R):"";if(!s)return false;ctReset(R);const k=tTurn()+"|"+s;if(k in CT.hand)return CT.hand[k];
  if(s==="resolve")return !CT.quiet&&!!ctQueue(R);   // the last results, then the map
  return s!=="forum"&&s!=="whisper";}
// the Court's last results are on the table on this screen: the AI seats it drives act after them (a Battle they fight holds the page for seconds), 15 seconds at most
function ctReading(){try{if(!ctOn()||document.hidden||D.view!=="table")return false;const R=tSim();if(ctStep(R)!=="resolve"||!ctOpen(R)||!ctQueue(R))return false;
    CT.read=CT.read||Date.now();return Date.now()-CT.read<15000;}catch(e){return false;}}
DO.ctFold=()=>{const s=ctStep(tSim());if(s==="resolve"){ctDoms(tSim()).forEach(d=>CT.shown.add(d));CT.pin=null;}CT.hand[tTurn()+"|"+s]=false;renderTable();};
DO.ctShow=()=>{CT.hand[tTurn()+"|"+ctStep(tSim())]=true;renderTable();};
DO.ctDom=el=>{const d=el.dataset.dom,R=tSim(),s=ctStep(R);ctDoms(R).forEach(x=>{if(ctDomDone(R,x))CT.shown.add(x);});CT.pin=CT.pin===d&&s!=="vote"?null:d;if(s==="resolve")CT.hand[tTurn()+"|"+s]=true;renderTable();};

// ---- your votes ----
// whose votes this device sets: the voter whose turn it is if it may act for them, else its own player
function ctVoter(R){const w=R.cur&&R.curEnvoy&&canAct(R.cur.who)?R.cur.who:null,me=meP();return w||(me&&(R.ord||[]).some(p=>sameP(p,me))&&canAct(me)?me:null);}
function ctTurn(R){return !!(R.cur&&R.curEnvoy&&canAct(R.cur.who));}
// the Edicts p votes on at this moment: every open one of the session, else the one being voted on (the Tally's late votes and retries)
function ctGot(R,E,p){return R.waiting==="tally-vote"?(E.votes||[]).some(v=>sameP(v.who,p)&&!v.self&&!v.puppet):voteCast(E,p);}
function ctBallot(R,p){if(!p||!R.curEnvoy)return [];const ty=R.waiting==="tally-vote",ok=E=>(ty||!E.done)&&!E.fixed&&!sameP(E.owner,p)&&!ctGot(R,E,p)&&!intrigueSilenced(E).some(s=>sameP(s.who,p));
  return (ty?ctEdicts(R).filter(E=>!E.retry):R.session?(R.envoys||[]).filter(E=>E.dom===R.session&&!E.council):[R.curEnvoy]).filter(ok);}
function ctDrafts(p){return CT.draft[p.id]=CT.draft[p.id]||{};}
function ctSealed(p,E){const v=tCur(p).votes[E.id];return v?(v.a==="S"?1:v.a==="O"?-1:0)*Math.max(v.a==="A"?0:1,+v.x||0):null;}
// may p set a vote on E now or ahead of its turn
function ctMay(R,E,p){return !!p&&ctStep(R)==="vote"&&!E.done&&!E.retry&&!sameP(E.owner,p)&&!voteCast(E,p)&&!fxOf(p,"noVote").length&&!tallyVoter(p)&&!intrigueSilenced(E).some(s=>sameP(s.who,p))&&!((D.players||[]).length===2&&+RC.TWO_PLAYER_NO_VOTES)
  ||!!p&&ctTurn(R)&&sameP(R.cur.who,p)&&ctBallot(R,p).some(o=>o.id===E.id);}
// Influence p can still set: what is left, less the votes it has sealed or drafted on Edicts still open
function ctRoom(R,p){const d=ctDrafts(p),left=(R.pool[p.id]??inflPool(p))-(R.spent[p.id]||0);
  return left-ctEdicts(R).filter(E=>R.waiting==="tally-vote"?!ctGot(R,E,p):!E.done&&!voteCast(E,p)).reduce((t,E)=>{const s=ctSealed(p,E);return t+Math.abs(s!=null?s:d[E.id]||0);},0);}
// what p's vote of n moves E by (the engine's applyVote: cuts to Supports and Opposes, the first Oppose's bonus), nothing written
function ctEff(R,E,p,n){if(!n)return 0;const x=Math.abs(n),F={owner:E.owner,dom:E.dom},vc=fxOf(E.owner,"voteCost").reduce((m,f)=>Math.max(m,f.val),1);
  if(n>0)return Math.floor(supCut(F,p,x)/vc);
  const first=ctBallot(R,p).find(o=>(ctDrafts(p)[o.id]||0)<0),up=!first||first.id===E.id?oppUpNow({oppUsed:Object.assign({},R.oppUsed||{})},p,E.dom).n:0;
  return -Math.floor(Math.max(0,x+up-((E.jest||{})[(E.oppN||0)+1]||0))/vc);}
DO.ctv=el=>{const R=tSim(),p=pOf(el),E=ctEdicts(R).find(x=>x.id===el.dataset.env);if(!p||!canAct(p)||!E||!ctMay(R,E,p))return;
  const d=ctDrafts(p),n0=d[E.id]||0,dv=+el.dataset.dv,n=n0+dv,cap=voteCap(p,E.dom||"Prowess",E.council);if(Math.abs(n)>cap||(n<0&&opposeBlock(p,E))||(Math.abs(n)>Math.abs(n0)&&ctRoom(R,p)<1))return;
  if(n)d[E.id]=n;else delete d[E.id];renderTable();};
function ctWrite(p,L){const c=tCurW(p),d=ctDrafts(p),ts=tnow();L.forEach(E=>{const n=d[E.id]||0;c.votes[E.id]={a:n>0?"S":n<0?"O":"A",x:Math.abs(n),ts};delete d[E.id];});}
// your turn: every Edict of the session at once (none set = Abstain)
DO.ctCast=el=>{const R=tSim(),p=pOf(el);if(!p||!ctTurn(R)||!sameP(R.cur.who,p)||Date.now()-(CT.castAt||0)<600)return;CT.castAt=Date.now();ctWrite(p,ctBallot(R,p).filter(E=>ctSealed(p,E)==null));rlCommit();};
// before it: the ones you have set on the Domain shown count as cast when your turn comes
DO.ctSeal=el=>{const R=tSim(),p=pOf(el);if(!p||!canAct(p))return;const d=ctDrafts(p);ctWrite(p,ctEdicts(R).filter(E=>d[E.id]&&!voteCast(E,p)&&!E.done));rlCommit();};
DO.ctOpenSeal=el=>{const R=tSim(),p=pOf(el),E=ctEdicts(R).find(x=>x.id===el.dataset.env);if(!p||!canAct(p)||!E||ctGot(R,E,p))return;const n=ctSealed(p,E);delete tCurW(p).votes[E.id];if(n)ctDrafts(p)[E.id]=n;rlCommit();};

// ---- pieces ----
function ctShield(p,px){const h=heraldOf(p,Math.round(px*.72));return '<span class="ct-sh" style="--pc:'+esc(p.color||"#888")+';--sz:'+px+'px"><span>'+(h||'<b>'+esc(String(p.name||"?").trim().charAt(0).toUpperCase())+'</b>')+'</span></span>';}
const ctOutCls=o=>"o-"+String(o||"").toLowerCase();
// one Edict; fresh: a function that says whether a vote, effect or result is shown for the first time (null while comparing)
function ctScroll(R,E,p,mini,fresh){const open=!!E.votes,auth=open?E.innate:innateInf(E.owner,E.dom,false),pe=E.done?performEval(E):null,out=pe?pe.out:E.out,net=E.done?E.net:open?auth+E.sup-E.opp:auth;let i=0;
  const nw=k=>fresh&&fresh(E.id+"|"+k)?' new" style="--d:'+(i++*170)+'ms':'';
  const may=!mini&&ctMay(R,E,p),seal=may?ctSealed(p,E):null,n=may?(seal!=null?seal:ctDrafts(p)[E.id]||0):0,ef=n?ctEff(R,E,p,n):0,to=net+ef;
  // the Court mat's three spaces: Authority, Supports, Opposes, with each player's Influence as a token (never one net track)
  const tok=(v,j)=>{const S=v.a==="S",x=v.eff!==undefined?+v.eff:+v.x||0,by=v.src||v.puppet;return '<span class="ct-w'+nw(j+v.who.id+v.a)+'" title="'+esc(v.who.name+(S?" Supports ":" Opposes ")+x+(by?" ("+by+")":""))+'">'+ctShield(v.who,20)+'<b>'+x+'</b></span>';},
    V=(E.votes||[]).map((v,j)=>[v,j]),by=a=>V.filter(([v])=>v.a===a&&(+v.x>0||+v.eff>0)).map(([v,j])=>tok(v,j)).join(""),A=V.filter(([v])=>v.a==="A").map(([v])=>v.who),
    ghost=a=>may&&n&&(n>0)===(a==="S")?'<span class="ct-w ghost" title="your vote">'+ctShield(p,20)+'<b>'+Math.abs(ef)+'</b></span>':'',
    row=(l,a,t)=>'<div class="ct-rw '+a+'"><span>'+l+'</span><span class="ct-tk">'+by(a)+ghost(a)+'</span><b>'+t+'</b></div>',up=(E.sup||0)+(ef>0?ef:0),dn=(E.opp||0)+(ef<0?-ef:0),
    notes=(E.notes||[]).map((x,j)=>'<div class="ct-n'+nw("n"+j)+'">✦ '+esc(x)+'</div>').join(""),thr="Condemned "+ETH.Condemned+" or less · Failed to "+ETH.Failed+" · Passed to "+(ETH.Endorsed-1)+" · Endorsed "+ETH.Endorsed+" or more";
  let ctl="";
  if(may){const blk=opposeBlock(p,E),cap=voteCap(p,E.dom||"Prowess",E.council),room=ctRoom(R,p),b=(dv,dis,why)=>'<button data-do="ctv" data-env="'+esc(E.id)+'" data-dv="'+dv+'" data-who="'+p.id+'"'+(dis?' disabled':'')+(why?' title="'+esc(why)+'"':'')+' aria-label="'+(dv>0?"more Support":"more Oppose")+'">'+(dv>0?"+":"−")+'</button>',word=n>0?'<b class="pos">Support '+n+'</b>':n<0?'<b class="neg">Oppose '+(-n)+'</b>':'<span>Abstain</span>';
    ctl=seal!=null?'<div class="ct-c sealed"><span class="ct-wax" aria-hidden="true"></span>'+word+'<button data-do="ctOpenSeal" data-env="'+esc(E.id)+'" data-who="'+p.id+'">change</button></div>'
      :'<div class="ct-c">'+b(-1,n<=0&&(!!blk||-n>=cap||room<1),n<=0?blk:"")+word+b(1,n>=0&&(n>=cap||room<1))+'</div>'+(blk?'<div class="ct-blk">'+esc(blk)+'</div>':'');
    if(ef!==n)ctl+='<div class="ct-n">counts '+Math.abs(ef)+'</div>';}
  const act=pe&&pe.rec&&pe.rec.action?esc(pe.rec.action)+(pe.tgt?' → '+esc(pe.tgt.name):''):pe&&pe.skip?'no action':'';
  return '<div class="ct-h">'+ctShield(E.owner,24)+'<b>'+esc(E.owner.name)+'</b><span class="ct-di" title="'+esc(E.dom)+'">'+(domIcon(E.dom)||esc(E.dom))+(E.k?'<sup>'+CT_ROM[E.k]+'</sup>':'')+'</span></div>'+
    '<div class="ct-rw"'+((E.notes||[]).length?' title="'+esc(E.notes.join(" · "))+'"':'')+'><span>Authority</span><b>'+auth+'</b></div>'+(mini||E.fixed?'':row("Supports","S",up?"+"+up:"")+row("Opposes","O",dn?"−"+dn:""))+
    (E.done&&!mini||!open?'':'<div class="ct-rw rs" title="'+esc(thr)+'"><span>Result</span>'+(E.done?'':'<i class="'+ctOutCls(tOutcome(to))+'">'+tOutcome(to)+'</i>')+'<b>'+to+'</b></div>')+
    (A.length&&!mini?'<div class="ct-ab">'+A.map(q=>esc(q.name)).join(", ")+' abstained</div>':'')+(mini?'':notes)+ctl+
    (E.done?'<div class="ct-st '+ctOutCls(out)+nw("out"+out)+'" title="'+esc(thr)+'">'+(mini||E.fixed?'':net+' · ')+esc(out)+'</div>':'')+(act?'<div class="ct-act">'+act+'</div>':'');}
function ctSeat(R,p,step,dom,ord){const c=tCur(p),now=R.cur?sameP(R.cur.who,p):step==="intrigue"?sameP(R.intrigueWho,p):step==="tally"?sameP(R.tallyWho,p):false,host=sameP(hostP(),p);let sub="",cls=now?" now":"";
  if(step==="declare"){const lk=!!(c.decl||{}).lock;sub=lk?'<span class="ct-roll" title="submitted"></span>':'';cls+=lk?" in":" due";}
  else{const left=Math.max(0,(R.pool[p.id]??inflPool(p))-(R.spent[p.id]||0));sub='<span class="ct-inf" title="Influence left">'+((DATA.icons||{}).influence||"")+left+'</span>';
    if(dom&&(step==="vote"||step==="tally")){const i=ord.findIndex(q=>sameP(q,p));sub='<span class="ct-ord" title="votes '+(i+1)+' of '+ord.length+' in this session">'+(CT_ROM[i]||i+1)+'</span>'+sub+'<span class="ct-cap" title="'+esc(dom+" "+(+((p.board.domains||{})[dom])||0)+" · up to "+voteCap(p,dom,false)+" on one Edict")+'">'+(domIcon(dom)||"")+(+((p.board.domains||{})[dom])||0)+'</span>';
      const L=ctEdicts(R,dom).filter(E=>!sameP(E.owner,p));if(step==="vote"&&R.session===dom&&L.length&&L.every(E=>voteCast(E,p)))cls+=" in";}}
  return '<div class="ct-seat'+cls+(sameP(p,meP())?" me":"")+'" style="--pc:'+esc(p.color||"#888")+'">'+ctShield(p,46)+'<span class="ct-nm">'+(host?'<i title="Host">♔</i> ':'')+esc(p.name)+'</span><span class="ct-sub">'+sub+'</span>'+(now?'<span class="tbcd"></span>':'')+'</div>';}
// Issue Edicts: one parchment per Domain
function ctDeclare(R){const t=HOTSEAT?R.declPending:R.declPending.some(p=>sameP(p,meP()))?[meP()]:[],p=t[0];if(!p){const me=meP(),mine=!HOTSEAT&&me&&(tCur(me).decl||{}).lock;return mine?'<div class="ct-say">Your Edicts lie face down.<button data-do="declunlock" data-who="'+me.id+'">take back</button></div>':'';}
  const dc=tCur(p).decl||{},nn=dc.n||{},tot=T_DOMS.reduce((a,d)=>a+(+nn[d]||0),0),mx=personalEnvoys(p);
  return '<div class="ct-dl">'+T_DOMS.map(d=>{const n=+nn[d]||0,bl=envoyBlocked(p,d),w=d==="Piety"&&pietyBlocked(p),b=(dv,dis)=>'<button data-do="decl" data-dom="'+d+'" data-dv="'+dv+'" data-who="'+p.id+'"'+(dis?' disabled':'')+' aria-label="'+(dv>0?"one more ":"one fewer ")+d+'">'+(dv>0?"+":"−")+'</button>';
      return '<div class="ct-sc ct-dc'+(n?' on':'')+'" style="--dc:'+(DOMC[d]||"#888")+'" title="'+esc(declActs(p,d,true))+'"><div class="ct-h"><span class="ct-di">'+(domIcon(d)||"")+'</span><b>'+d+'</b></div><div class="ct-rw"><span>Authority</span><b>'+innateInf(p,d,false)+'</b></div><div class="ct-ds">'+esc(declActs(p,d))+'</div>'+
        (bl?'<div class="ct-blk">'+esc(bl)+'</div>':w?'<div class="ct-blk" title="'+esc(w)+'">'+kwify("Wavering Devotion")+': '+esc(WAVER_ACT)+' only</div>':'')+
        '<div class="ct-c">'+b(-1,!n)+'<b class="ct-ct">'+n+'</b>'+b(1,tot>=mx||(!!bl&&!ADMIN))+'</div>'+declInviteHTML(p,d,n,dc.inv||{})+'</div>';}).join("")+'</div>'+
    '<div class="ct-say"><b>'+esc(p.name)+'</b> '+tot+' of '+mx+'<button data-do="declock" data-who="'+p.id+'" class="go">Submit</button></div>';}
// the line under the table: what you can set and cast
function ctFoot(R,step,dom){const auto=p=>'<label><input type="checkbox" data-do="autoab" data-who="'+p.id+'"'+(PT(p).auto?" checked":"")+'> Auto-abstain when nothing is set</label>';
  if(step==="resolve")return '<span class="ct-sp"></span><button class="go" data-do="ctFold" data-nav="1">To the map</button>';if(step!=="vote"&&!ctTurn(R))return "";
  const live=R.session||(R.curEnvoy||{}).dom;if(ctTurn(R)&&dom&&live&&dom!==live)return '<span class="ct-sp"></span><button class="go" data-do="ctDom" data-nav="1" data-dom="'+live+'">'+live+' Edicts</button>';   // looking at another Domain
  const p=ctVoter(R);if(!p)return R.cur?'<span>Waiting on '+tName(R.cur.who)+'</span>':'';
  const my=ctTurn(R)&&sameP(R.cur.who,p),d=ctDrafts(p),set=ctEdicts(R).filter(E=>d[E.id]&&!E.done&&!voteCast(E,p)),room=ctRoom(R,p),B=my?ctBallot(R,p):[],
    more=my&&isFinite(R.cur.deadline)&&!((TB().moreUsed||{})[R.cur.key])?'<button data-do="voteMore" data-who="'+p.id+'">+20s</button>':'',
    voted=B.filter(E=>(ctSealed(p,E)??(d[E.id]||0))!==0).length;
  return ctShield(p,26)+'<b>'+esc(p.name)+'</b><span class="ct-inf big">'+((DATA.icons||{}).influence||"")+room+'</span><span class="ct-sp"></span>'+
    (my?'<span class="tbcd"></span>'+more+'<button class="go" data-do="ctCast" data-who="'+p.id+'">'+(voted?'Cast '+voted+' vote'+(voted>1?'s':''):B.length>1?'Abstain on all':'Abstain')+'</button>'
      :(R.cur?'<span class="ct-wait">Waiting on '+tName(R.cur.who)+'</span>':'')+(set.length?'<button data-do="ctSeal" data-who="'+p.id+'">Seal '+set.length+' now</button>':'')+auto(p));}
// what this device's player owes the table, in words ("" = nothing): the dock's card while the table is open
function ctAsk(R,step){if(step==="declare")return (HOTSEAT?R.declPending.length:R.declPending.some(p=>sameP(p,meP())))?"Issue your Edicts":"";
  if(step==="intrigue")return R.intrigueWho&&canAct(R.intrigueWho)?"Intrigue Step":"";if(ctTurn(R))return "Cast your votes";
  if(step==="tally")return R.tallyWho&&canAct(R.tallyWho)?"Tally Step":"";return "";}
function ctDock(R){const s=ctStep(R),a=ctAsk(R,s);return a?dockCard("The Court — "+a,'<div class="tb-row"><button data-do="ctShow" data-nav="1">To the table</button></div>',"now"):"";}

// ---- drawing: each piece is redrawn only when it changes, so a vote laid on the table lands once ----
function ctPut(el,key,make){if(el._k===key)return;const fa=document.activeElement&&el.contains(document.activeElement)?PATCH_FK(document.activeElement):null;
  el.innerHTML=make?make():key;el._k=key;if(fa){const n=[...el.querySelectorAll("button,select,input")].find(x=>PATCH_FK(x)===fa);if(n)try{n.focus({preventScroll:true});}catch(e){}}}
function ctEl(host){let el=host.querySelector("#courtT");if(el)return el;el=document.createElement("div");el.id="courtT";
  el.innerHTML='<div class="ct-box" role="region" aria-label="The Court"><div class="ct-top"></div><div class="ct-ring"><div class="ct-wood"><div class="ct-emb"></div></div><div class="ct-in"><div class="ct-mid"></div><div class="ct-well"></div></div><div class="ct-seats"></div></div><div class="ct-foot"></div></div><div class="ct-strip"></div>';
  (host.querySelector(".rl")||host).appendChild(el);if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{try{ctFit(el);}catch(e){}}).observe(document.documentElement);return el;}
// the room beside "Your move" (under the ribbon while that is one low bar, over it once it is a tall box); seats on the rim, and a wedge of the table in each player's colour
function ctFit(el){const q=v=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v))||0,mf=mfOn(),box=el.querySelector(".ct-box");
  el.classList.toggle("ct-flat",!mf);const L=0,Rt=innerWidth-(mf?q("--mvw"):0),rib=q("--ribh"),top=q("--tbh")+(mf?(rib<130?rib+14:8):0),st=el.querySelector(".ct-strip");rb=mf&&rib>=130&&document.getElementById("mfRibbon"),sl=rb?rb.getBoundingClientRect().right:L;st.style.left=((sl+Rt)/2).toFixed(0)+"px";st.style.top=mf?(q("--tbh")+(rib<130?rib+16:10))+"px":"";
  if(!mf){box.removeAttribute("style");box.style.bottom=["tabbar","phPill"].reduce((a,i)=>a+((document.getElementById(i)||{}).offsetHeight||0),0)+"px";return;}   // above the phone's tabs
  const w=Math.min(1120,Rt-L-24),h=Math.min(860,innerHeight-top-12);Object.assign(box.style,{width:w+"px",height:h+"px",left:((L+Rt-w)/2).toFixed(0)+"px",top:top+"px"});
  const ring=el.querySelector(".ct-ring"),S=[...el.querySelectorAll(".ct-seat")],n=S.length;if(!n)return;const rw=ring.clientWidth,rh=ring.clientHeight,a=rw/2-64,b=rh/2-44,me=Math.max(0,S.findIndex(s=>s.classList.contains("me"))),deg=180/Math.PI,W=[];
  el.classList.toggle("ct-n5",n>4);   // five or more: the seats sit a little outside the rim, the Edicts closer to the middle
  const css=t=>((Math.atan2(b*Math.sin(t),a*Math.cos(t))*deg+90)%360+360)%360;
  S.forEach((s,i)=>{const k=(i-me+n)%n,t=(90+k*360/n)/deg,h2=Math.PI/n;const out=v=>n>4?Math.sign(v)*Math.pow(Math.abs(v),.7):v;s.style.left=(rw/2+a*out(Math.cos(t))).toFixed(1)+"px";s.style.top=(rh/2+b*out(Math.sin(t))).toFixed(1)+"px";
    W.push([css(t-h2),css(t+h2),s.style.getPropertyValue("--pc")]);});
  W.sort((x,y)=>x[0]-y[0]);const line="#c9a24a88",seg=[];W.forEach(([f,g,c])=>{const col="color-mix(in srgb,"+c+" 34%,transparent)";const put=(x,y)=>seg.push(line+" "+x.toFixed(2)+"deg "+(x+.5).toFixed(2)+"deg",col+" "+(x+.5).toFixed(2)+"deg "+y.toFixed(2)+"deg");if(g<f){put(f,360);seg.unshift(col+" 0deg "+g.toFixed(2)+"deg");}else put(f,g);});
  ring.style.setProperty("--wedge","conic-gradient("+seg.join(",")+")");}
function ctRender(R){const host=document.getElementById("viewTable");if(!host||!ctOn())return;const step=ctStep(R),old=host.querySelector("#courtT");
  document.body.classList.toggle("court-on",!!step&&ctOpen(R));if(!step){if(old)old.remove();return;}
  const el=ctEl(host),open=ctOpen(R),dom=ctView(R,step);el.classList.toggle("on",open);el.dataset.step=step;
  const $=s=>el.querySelector(s),doms=ctDoms(R),names=(DATA.phaseSteps||{}).envoy||[],si=phaseStepIdx(),nm=si>=0&&names[si]?names[si][0]:"";
  // the strip: every Edict and its result, while the table is folded
  ctPut($(".ct-strip"),open?"":'<button data-do="ctShow" data-nav="1" class="'+(ctAsk(R,step)?'go':'')+'"><span class="ct-ico" aria-hidden="true"></span><b>The Court</b>'+(ctAsk(R,step)?' '+esc(ctAsk(R,step)):'')+
    ctEdicts(R).map(E=>{const pe=E.done?performEval(E):null,o=pe?pe.out:E.out;return '<span class="ct-chip '+(E.done?ctOutCls(o):'')+((tCur(E.owner).applied||{})[E.id]?' used':'')+'" title="'+esc(E.owner.name+" · "+E.dom+(E.done?" · "+o:""))+'">'+ctShield(E.owner,20)+(domIcon(E.dom)||"")+'</span>';}).join("")+'</button>');
  if(!open){CT.quiet=false;ctFit(el);return;}
  ctPut($(".ct-top"),'<div class="ct-ti"><b>The Court</b><span>'+esc(window.dispName?dispName(nm):nm)+'</span></div><div class="ct-bn">'+(step==="declare"?'':doms.map(d=>{const L=ctEdicts(R,d),fin=ctDomDone(R,d);
      return '<button data-do="ctDom" data-nav="1" data-dom="'+d+'" class="'+(d===dom?'on ':'')+(R.session===d?'live ':'')+(fin?'fin':'')+'" style="--dc:'+(DOMC[d]||"#888")+'">'+(domIcon(d)||"")+'<b>'+d+'</b><span class="ct-pips">'+L.map(E=>'<i class="'+(E.done?ctOutCls(E.out):'')+'"></i>').join("")+'</span></button>';}).join(""))+'</div><button class="ct-x" data-do="ctFold" data-nav="1" title="fold the table away" aria-label="fold the table away">–</button>');
  ctPut($(".ct-emb"),dom?(domIcon(dom)||""):"");
  const ord=dom?voteOrd(R.ord,dom):R.ord;ctPut($(".ct-seats"),R.ord.map(p=>ctSeat(R,p,step,dom,ord)).join(""));
  ctPut($(".ct-mid"),step==="declare"?ctDeclare(R):step==="intrigue"?intrigueHTML(R):step==="tally"?tallyHTML(R)+forgeRetryHTML(R,R.tallyWho&&canAct(R.tallyWho)?R.tallyWho:meP()):"");
  const well=$(".ct-well"),L=step==="declare"?[]:ctEdicts(R,dom),mini=!dom&&R.waiting!=="tally-vote",p=ctVoter(R),have=new Map([...well.children].map(c=>[c.dataset.id,c])),quiet=CT.quiet,fresh=k=>{const n=!CT.seen.has(k);CT.seen.add(k);return n&&!quiet&&!mini;};
  well.classList.toggle("mini",mini);well.classList.toggle("many",!mini&&L.length>4);
  L.forEach((E,i)=>{let c=have.get(E.id);have.delete(E.id);if(!c){c=document.createElement("div");c.dataset.id=E.id;c.style.setProperty("--i",i);}
    c.className="ct-sc"+(sameP(E.owner,meP())?" mine":"")+(R.curEnvoy===E&&!R.session?" cur":"")+(E.done?" fin":"");c.style.setProperty("--dc",DOMC[E.dom]||"#888");
    if(well.children[i]!==c)well.insertBefore(c,well.children[i]||null);ctPut(c,ctScroll(R,E,p,mini,null),()=>ctScroll(R,E,p,mini,fresh));});
  have.forEach(c=>c.remove());CT.quiet=false;
  ctPut($(".ct-foot"),ctFoot(R,step,dom));ctFit(el);}
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!document.body.classList.contains("court-on")||INSP||!(document.getElementById("holdPop")||{hidden:true}).hidden)return;DO.ctFold();});

