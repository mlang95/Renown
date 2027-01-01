// ===================== TABLE: seating, Council & Envoy phases =====================
// Everything the sequence needs is derived (tSim) from: shared D.tbl (seats, host, phase, phase start,
// timer, host overrides) + each player's own board.tbl (seat, council vote, declaration, votes, mods).
// Each client writes only its own board part (hot-seat excepted); the Host alone writes D.tbl.
const T_DOMS=["Prowess","Cunning","Piety","Industry"];                 // resolution order after Diplomacy
const T_ALL=["Diplomacy"].concat(T_DOMS);
const EOUT=DATA.envoyOutcomes||{};
const ETH=Object.assign({Condemned:-4,Failed:0,Passed:1,Endorsed:4},DATA.outcomeThresh||{});
// Raze on an active Build Timer: "+N" from the Raze action's text
// Raze's Holding targets, per Ward: the top-most Holding under a Build Timer (its timer gains +N) and the top-most Holding
// that is neither Damaged (Razed) nor under a Build Timer: [{k:"bh"|"h", x}]
function razeHoldings(q){const out=[];if(srcHas(q.board,"immune_raze"))return out;
  (q.board.settlements||[]).forEach(st=>withBoard(q.board,()=>wardChains(st.id)).forEach(w=>{const c=w.chain.filter(x=>!x.fac&&x.sid!=null&&x.sid!=="faction");
    if(c[0]&&c[0].bt>0&&!(c[0].dmg>0))out.push({k:"bh",x:c[0]});const t=c.find(x=>!(x.bt>0)&&!(x.dmg>0));if(t)out.push({k:"h",x:t});}));
  return out;}
function razeTimerPlus(){const m=/increase that Build Timer by (\d+)/i.exec(String(((DATA.actions||{}).Raze||{}).effect||""));return m?+m[1]:2;}
const T_PH=["empire","council","envoy","rest"];   // Nov 27 2026: no Battle Phase — a Battle resolves when its action or Timer does
// PHASE_REFORM: phase 2 is the Works Phase (each player performs the Era's Industry actions — run as Council Envoys that take no
// votes and always Pass, shown as Works actions); in Spring the Envoy Phase is the Diplomacy Phase (no Envoys, offers between players)
const RFM=!!(DATA.rulesConst||{}).PHASE_REFORM;
function cTag(){return councilActNow()||(RFM?"Works":"Council");}   // the tag on a phase-2 action: "Muster" in Summer (Nov 30 2026)
function springDiplo(){return isSpring()&&!!(DATA.rulesConst||{}).ENVOY_PHASE_SPRING;}
// Spring's Works Phase is the Diplomacy Phase (COUNCIL_DOMAIN_SPRING "Diplomacy"): offers between players, no Works actions
function springWorksDiplo(){return isSpring()&&(DATA.rulesConst||{}).COUNCIL_DOMAIN_SPRING==="Diplomacy";}
const T_PHL={empire:"Empire Phase",get council(){const s=seasonPh();if(s&&seasonExtraNow())return seasonExtra()[2]||(seasonExtra()[0]+" Phase");if(s)return s[2];return springWorksDiplo()?"Diplomacy Phase":RFM?"Works Phase":"Council Phase";},get envoy(){return springDiplo()?"Diplomacy Phase":"Envoy Phase";},battle:"Battle Phase",rest:"Rest Phase"};
let SKEW=0,SKEW_N=0;                                                    // server clock − local clock (ms)
function tnow(){return Date.now()+SKEW;}
function noteServerDate(r){try{const d=Date.parse(r.headers.get("date")||"");if(isNaN(d))return;
  const s=d+500-Date.now();SKEW=SKEW_N?Math.round(SKEW*0.8+s*0.2):s;SKEW_N++;}catch(e){}}
// ---- game (server lobby): game <id> is served at /g/<id>/ and talks to /g/<id>/api/...; anywhere else (file://,
// the main game at /, the simulator) GAME_ID is "" and paths and storage keys are as before.
const GAME_ID=(()=>{try{const m=/^\/g\/([a-z0-9-]{1,40})\//.exec(location.pathname||"");return m?m[1]:"";}catch(e){return "";}})();
const API_BASE=GAME_ID?"/g/"+GAME_ID:"";
// the guided first game (92_guide.js) is this page opened with ?guide: its own storage keys and no server, so it can't touch another game
const GUIDE_PAGE=(()=>{try{return !!(DATA.rulesConst||{}).GUIDED_GAME&&/[?&]guide(?:[=&]|$)/.test(location.search||"");}catch(e){return false;}})();
// two games (Dec 24 2026): this page is the RPG or the Board Game; OTHER_GAME is the other one's page, "" = no switch (a server game stays what the lobby made it)
const WIKI_LOCAL=/*__WIKI_LOCAL__*/false,OTHER_GAME=/*__OTHER_GAME__*/"";
const IS_BG=DATA.game==="boardgame";
function gkey(k){return GUIDE_PAGE?k+"#guide":GAME_ID?k+":"+GAME_ID:IS_BG?k+"#bg":k;}   // per-game browser storage key; the two games never share a save
function lkey(k){return GUIDE_PAGE?k+"#guide":k;}   // panel layout: the guided page keeps its own
let HOTSEAT=false;try{HOTSEAT=localStorage.getItem(gkey("renown_hotseat"))==="1";}catch(e){}
// The Duke (admin; per browser session): acts for anyone and has every Host control. Unlocked by the server's RENOWN_DUKE_PIN.
let ADMIN=false;try{ADMIN=sessionStorage.getItem(gkey("renown_admin"))==="1";}catch(e){}
// ---- player claims (server games): a device claims one player; only that device, or the Duke, can change that player.
// A device with no claim is a spectator. Off-server (local file) nothing is locked.
let DEV="";try{DEV=localStorage.getItem("renown_dev")||"";if(!DEV){DEV=Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem("renown_dev",DEV);}}catch(e){DEV="t"+Math.random().toString(36).slice(2,10);}
function lockOn(){try{return !!SYNC.ready&&!ADMIN&&!!D.started;}catch(e){return false;}}   // restrictions begin at Start game
function claimOf(p){return (p&&p.board&&p.board.claim)||null;}
function mine(p){const c=claimOf(p);return !!c&&c.dev===DEV;}
function myClaimP(){return (D.players||[]).find(mine)||null;}
function canEdit(p){return !lockOn()||mine(p);}

function boardEndOn(){return TB().boardEnd!==false;}   // default ON
function TB(){D.tbl=D.tbl||{};D.tbl.skip=D.tbl.skip||{};return D.tbl;}
// seat count: the Host's setting, never below the players in the game; unset = one seat per player (or up to the highest taken seat)
function seatFloor(){return Math.max(1,D.players.length);}
function tSeats(){const v=+TB().seats;if(v)return Math.max(v,seatFloor());let hi=0;D.players.forEach(p=>{const s=PT(p).seat;if(Number.isInteger(s))hi=Math.max(hi,s+1);});return Math.max(seatFloor(),hi);}
// Dec 12 2026: no vote timer unless the Host sets one (was 20 s): each slot's clock runs from the vote before it, in real time, so a
// voter busy elsewhere (an earlier Envoy's Perform) was abstained without seeing the vote
function tTimer(){const v=TB().timer;return v===undefined?0:Math.max(0,+v||0);}
function tTurn(){return +TB().turn||1;}
function tBegun(){return tTurn()>1||!!TB().begun;}   // set when the Host begins Turn 1's first phase
function tPhase(){const t=TB();if(t.phase==="battle")return "rest";if(T_PH.includes(t.phase))return t.phase;
  const sp=String(DATA.startPhase||"Council").toLowerCase();return T_PH.includes(sp)?sp:"council";}
function PT(p){const b=p.board;b.tbl=b.tbl||{};b.tbl.mods=b.tbl.mods||{};return b.tbl;}
function tCur(p){const x=PT(p);return (x.cur&&x.cur.turn===tTurn())?x.cur:{turn:tTurn(),votes:{}};}
function tCurW(p){const x=PT(p);if(!x.cur||x.cur.turn!==tTurn())x.cur={turn:tTurn(),votes:{}};x.cur.votes=x.cur.votes||{};return x.cur;}
function sameP(a,b){return !!a&&!!b&&String(a.id)===String(b.id);}
function meP(){return (lockOn()&&myClaimP())||D.players[D.active];}
function canAct(p){return HOTSEAT||ADMIN||(lockOn()?mine(p):sameP(meP(),p));}

// ---- seating (seat index increases clockwise; ties on a seat go to whoever sat first) ----
function seatMap(){const n=tSeats(),m={};
  D.players.map(p=>({p,x:PT(p)})).filter(o=>Number.isInteger(o.x.seat)&&o.x.seat>=0&&o.x.seat<n)
    .sort((a,b)=>(a.x.seatTs||0)-(b.x.seatTs||0)||String(a.p.id).localeCompare(String(b.p.id)))
    .forEach(o=>{if(!m[o.x.seat])m[o.x.seat]=o.p;});return m;}
function seated(){const m=seatMap();return Object.keys(m).map(Number).sort((a,b)=>a-b).map(i=>m[i]);}
function isSpring(){return curSeason()==="Spring";}   // Nov 28 2026: Spring gains and spends Influence like any Season; PHASE_REFORM: the Envoy Phase is the year's only Diplomacy Phase
// the Council Phase's Domain now: PHASE_REFORM fixes it (RC.COUNCIL_DOMAIN_SPRING in Spring), else null = voted; councilOff: no phase this turn
// Nov 30 2026: RC.COUNCIL_SEASON gives each Season its own phase 2: [Domain, the one action it allows or null, phase name], or null =
// no phase 2 that Season (Spring Diplomacy, Summer Muster, Fall Works, Winter none). undefined = no table (the rules above apply)
function seasonPh(){const S=RC.COUNCIL_SEASON;if(!S)return undefined;const s=S[curSeason()];if(s&&s[0]==="Diplomacy"&&eraRec().diplomacy_agreements===0)return null;return s===undefined?undefined:s;}   // an Era with 0 Spring agreements has no Diplomacy Phase (ERA_REWORK Founding, Dec 19 2026)
function councilActNow(){const s=seasonPh();return (s&&s[1])||null;}
// RC.SEASON_EXTRA {Season: [Domain, actions]}: a second phase-2 step after that Season's Diplomacy step (sim experiment, Dec 6 2026)
function seasonExtra(){const X=RC.SEASON_EXTRA;return (X&&X[curSeason()])||null;}
function seasonExtraNow(){const s=seasonPh();return !!(s&&s[0]==="Diplomacy"&&seasonExtra()&&tPhase()==="council"&&D.dstep&&D.dstep.key===dsKey()&&dsAllDone());}
function councilDomNow(){const s=seasonPh();if(s!==undefined)return seasonExtraNow()?seasonExtra()[0]:(s?s[0]:null);return isSpring()?(RC.COUNCIL_DOMAIN_SPRING||null):(RC.COUNCIL_DOMAIN||null);}
function councilOff(){const s=seasonPh();if(s!==undefined)return !s;return isSpring()&&!RC.COUNCIL_DOMAIN_SPRING;}
function hostP(){const s=seated();return s.find(p=>String(p.id)===String(TB().host))||s[0]||null;}
// "You always vote last" (Whispering Undercroft): holders move to the end of the order, keeping their relative order
// players who vote in the Tally Phase (Whispering Undercroft) go last on an Envoy voted then (a Forgery Workshop retry)
// Nov 30 2026 (RC.VOTE_BY_DOMAIN): on an Envoy, voters go by their value in its Domain, highest first ("highest Standing first"); ties keep the clockwise order from the Host

function voteOrd(ord,dom){if(dom&&RC.VOTE_BY_DOMAIN){const dv=p=>+((p.board.domains||{})[dom])||0;ord=ord.map((p,i)=>({p,i})).sort((a,b)=>dv(b.p)-dv(a.p)||a.i-b.i).map(x=>x.p);}
  const last=ord.filter(p=>fxOf(p,"voteLast").length||tallyVoter(p));return last.length?ord.filter(p=>!last.includes(p)).concat(last):ord;}
function tOrder(){const s=seated();if(!s.length)return [];const i=Math.max(0,s.indexOf(hostP()));return s.slice(i).concat(s.slice(0,i));}   // the Host goes first
function canHost(){const h=hostP();if(h&&!HOTSEAT&&!ADMIN&&aiOn(h)&&(lockOn()||myClaimP()))return !!myClaimP();   // an AI Host: any seated human may press its buttons (Dec 28 2026: before Start game too; with an AI in the first seat nobody saw Start game)
  return HOTSEAT||ADMIN||(!h&&(!lockOn()||!!myClaimP()))||(!!h&&(lockOn()?mine(h):sameP(meP(),h)));}
function seatsLocked(){if(ADMIN)return false;const ph=tPhase();return (ph==="council"||ph==="envoy")&&!!TB().phaseTs;}

// ---- influence, standings, envoys ----
function tStand(p,dom){return domBand((p.board.domains||{})[dom]||0);}
function eraRec(){return ERAS[currentEra()]||{};}
function diploInf(){const e=eraRec();return e.innate_diplomacy_influence??(eraIdx()+1);}
function diploCap(){const e=eraRec();return e.max_influence_per_diplomacy_vote??diploInf();}
function eraActions(council){const e=eraRec();if(council&&councilActNow()==="Muster")return Math.max(1,+RC.MUSTER_PHASE_ACTIONS||1);if(council&&seasonExtraNow())return Math.max(1,+seasonExtra()[1]||1);if(council){const s=seasonPh();if(s&&s[3]!=null)return Math.max(1,+s[3]);}   // COUNCIL_SEASON [Domain, action, name, count]
return Math.max(1,+(council?e.council_actions_per_envoy:e.actions_per_envoy)||1);}
// an Envoy that performs more than one action this Era: the Envoy itself is action 1; actions 2..n are copies with id "<id>#<k>",
// each with its own Perform record, offered once the action before it has been performed
// actions one Envoy performs: the Diplomacy step's Envoy (PHASE_REFORM) RC.FORUM_ACTIONS, else by Era
function envActions(E){return E.forum?Math.max(1,+RC.FORUM_ACTIONS||1):eraActions(E.council);}
// Endorsed applies to each action (Dec 5 2026, designer): every Endorsed action whose effect is "Perform a … action" adds one bonus
// slot after the Envoy's own actions, in the order they were performed (was: the first action's only)
function envSlots(E){if(E.slot||!(E.out==="Passed"||E.out==="Endorsed"))return [];const n=envActions(E);
  const L=Array.from({length:n-1},(_,i)=>Object.assign({},E,{id:E.id+"#"+(i+2),slot:i+2,slots:n,base:E}));
  let k=n;endorseMore(E).forEach(f=>{k++;L.push(Object.assign({},E,{id:E.id+"#"+k,slot:k,slots:n,base:E,extra:f.src}));});
  [E].concat(L).map(endorsedBonus).filter(Boolean).forEach(b=>{k++;L.push(Object.assign({},E,{id:E.id+"#"+k,slot:k,slots:n,base:E,bonus:b,out:"Passed"}));});
  endorseActs(E).forEach(b=>{k++;L.push(Object.assign({},E,{id:E.id+"#"+k,slot:k,slots:n,base:E,dom:b.dom,bonus:b,out:"Passed"}));});
  return L;}
// "Whenever a Piety Envoy you send is Endorsed, you may also perform an Industry action" (Supreme Hierophant): once per Envoy, by the outcome its
// first action resolved with. The extra action is of that Domain, paid as usual, Passed; Works / Rites and Standing actions aren't Envoys
function endorseActs(E){if(!E||!E.owner||E.council||E.forum||E.standingAction)return [];const L=fxOf(E.owner,"endorseAct").filter(f=>f.from===E.dom);if(!L.length)return [];
  const pe=performEval(E);return pe&&pe.out==="Endorsed"&&!pe.accepted?L.map(f=>({dom:f.to,src:f.src,from:E.dom})):[];}
// "Endorsed Cunning Envoys may perform an additional Cunning action" (Outlaw Rookery, trial RENOWN_ROOKERY, Dec 26 2026): one more action of the Envoy's
// own, after them, so Endorsed applies to it too; once per Envoy, by the outcome its first action resolved with
function endorseMore(E){if(!E||!E.owner||E.council||E.forum||E.standingAction)return [];const L=fxOf(E.owner,"endorseMore").filter(f=>f.dom===E.dom);if(!L.length)return [];
  const pe=performEval(E);return pe&&pe.out==="Endorsed"&&!pe.accepted?L:[];}
// Endorsed "Perform a <Domain|action> action" (ENVOY_OUTCOMES / the action's own endorsed text): one more action after the Envoy's own,
// offered as the next slot once those are performed. It is Passed, never Endorsed again. → {dom} or {act}, or null
function endorsedBonus(E){const pe=performEval(E);if(!pe||pe.out!=="Endorsed")return null;const A=(DATA.actions||{})[pe.rec.action]||{};
  const m=/Perform (?:another|an?) (\w+) action/i.exec(String(A.endorsed||((EOUT[E.dom]||{}).endorsed)||""));if(!m)return null;
  const w=m[1].toLowerCase(),dom=["Prowess","Cunning","Piety","Industry","Diplomacy"].find(d=>d.toLowerCase()===w);
  if(dom)return {dom};const act=Object.keys(DATA.actions||{}).find(a=>a.toLowerCase()===w);return act?{act}:null;}
function slotLabel(E){return E.extra?" · additional action ("+E.extra+")":E.bonus&&E.bonus.src?" · extra action ("+E.bonus.src+")":E.bonus?" · Endorsed: "+(E.bonus.dom?"a "+E.bonus.dom:E.bonus.act)+" action":E.slot?" · action "+E.slot+"/"+E.slots:"";}
function slotOpen(X){const r=((tCur(X.owner).perform)||{})[X.slot>2?X.base.id+"#"+(X.slot-1):X.base.id];return !!r&&(!!r.action||!!r.failAccept||!!(r.skip&&(X.extra||X.bonus&&X.bonus.src)))&&!r.edit;}   // an extra action from a Standing doesn't need the Envoy's own to be performed
function withSlots(L){return L.flatMap(E=>[E].concat(envSlots(E).filter(slotOpen)));}
// ---- Pursuit / Infrastructure effects on Envoys (parsed server-side into innate_fx / mastery_fx / fx) ----
// Standing rank steps written on the domain board ("rank": <Domain> Authority / Max Influence +1) are already in
// STANDING_RANK (innateParts / voteCap base): they count here only for a Standing effect gained without the Standing (x.free)
const FX_CACHE={};
function boardFx(p){if(!p)return [];const b=p.board;
  const key=JSON.stringify([b.placed||[],b.infra||{},b.wonders||{},b.facInfra||[],b.domains||{},b.faction||"",(b.tbl||{}).studiumEffects||{}]);
  const c=FX_CACHE[p.id];if(c&&c.key===key)return c.fx;
  const fx=withBoard(b,()=>{const have=new Set(Object.keys(PC));const {earned}=computeEarned(have),L=[];
    Object.keys(PC).forEach(n=>{const r=R[n]||{},q=PC[n];
      (r.innate_fx||[]).forEach(f=>L.push(Object.assign({src:n,q},f)));
      if(earned[n])(r.mastery_fx||[]).forEach(f=>L.push(Object.assign({src:n+" (Mastery)",q},f)));});
    Object.keys(S.infra||{}).filter(infraOn).forEach(n=>((INFRA[n]||{}).fx||[]).forEach(f=>L.push(Object.assign({src:n,q:1},f))));
    Object.keys(S.wonders||{}).filter(infraOn).forEach(n=>((WON[n]||{}).fx||[]).forEach(f=>L.push(Object.assign({src:n,q:1},f))));
    ((FAC[S.faction||""]||{}).fx||[]).forEach(f=>L.push(Object.assign({src:S.faction,q:1},f)));
    dbActive(b).forEach(x=>(((DATA.domainBoardFx||{})[x.dom]||{})[x.tier]||[]).filter(f=>!f.rank||x.free).forEach(f=>L.push(Object.assign({src:x.free?"Studium Generale · "+x.name:x.name,q:1},f,f.other?{notDom:x.dom}:{}))));   // unlocked Standing effects
    return L;});
  FX_CACHE[p.id]={key,fx};return fx;}
function fxOf(p,k){return boardFx(p).filter(f=>f.k===k);}
// "another player in your Reach": v's Settlement Reach Contests Territory q Controls
function inProvinceOf(q,v){if(!q||!v||sameP(q,v))return false;const own=terrOwners(),a=String(q.id),b=String(v.id);return Object.keys(own).some(k=>own[k].has(a)&&own[k].has(b));}
// fx kind k held by every player whose Province v is within (owner: that player)
// f.border ("a bordering player": Black Hold, Tenebrous Oubliette): v borders q instead (bordersOf: Province within or Adjacent)
function provFx(v,k){const L=[];D.players.forEach(q=>{if(!v||sameP(q,v))return;const fs=fxOf(q,k);if(!fs.length)return;let inP=null,bd=null;
  fs.forEach(f=>{const ok=f.border?(bd??=bordersOf(q).some(x=>sameP(x,v))):(inP??=inProvinceOf(q,v));if(ok)L.push(Object.assign({owner:q},f));});});return L;}
// Tenebrous Oubliette: v's Support of x counts x minus every cut (notes on E)
function supCut(E,v,x){const L=provFx(v,"provSupport"),cut=L.reduce((s,f)=>s+f.val*(f.q||1),0);if(!cut||!(x>0))return x;
  const n=Math.max(0,x-cut);(E.notes=E.notes||[]).push(L.map(f=>f.src+" ("+f.owner.name+")").join(", ")+": "+v.name+"'s Support "+x+" counts "+n);return n;}
function scopeOk(f,council){return !f.scope||f.scope==="all"||(f.scope==="council")===!!council;}
function sgn(v){return (v<0?"\u2212":"+")+Math.abs(v);}
function fxLabel(f){const v=f.val*(f.q||1);
  if(f.k==="envoy")return sgn(v)+" Influence to "+(f.scope==="council"?"Council ":"")+(f.dom==="All"?"":f.dom+" ")+"Envoys";
  if(f.k==="cap")return (f.dom?f.dom+" ":"")+"Max Influence "+sgn(v)+(f.per?" per "+f.per+" Standing":"")+(f.notDom?" on non-"+f.notDom+" Envoys":"");
  if(f.k==="prepared")return "Prepared "+(f.action?f.action+" ":"")+f.val;
  if(f.k==="act")return sgn(v)+" Influence to your "+f.dom+" actions (on Perform)";
  if(f.k==="defend")return sgn(v)+" Influence to "+(f.dom?f.dom+" actions":f.action)+" targeting you (on Perform)";
  if(f.k==="pool")return sgn(v)+" Influence/turn "+({Rising:"per Rising+ Domain",Established:"per Established+ Domain",others:"per other player",war:"while At War"}[f.per]||"");
  if(f.k==="jester")return (f.n===1?"First":"Second")+" Oppose on your "+(f.dom?f.dom+" ":"")+"Envoys: −"+f.val;
  if(f.k==="oppUp")return "Your first Oppose "+(f.dom?"on "+(f.dom==="Industry"?"an ":"a ")+f.dom+" Envoy ":"")+"each Envoy Phase: +"+v;
  if(f.k==="noOppose")return "No Oppose on your "+f.dom+" Envoys"+(f.lower?" from players with lower "+f.lower:"");
  if(f.k==="failPass")return "Your Failed "+(f.dom?f.dom+" ":"")+"Envoys pass instead (not Condemned)";
  if(f.k==="condFail")return "Your Condemned "+(f.dom?f.dom+" ":"")+"Envoys Fail instead";
  if(f.k==="noEndorse")return f.dom+" actions targeting you can't be Endorsed";
  if(f.k==="voteLast")return "You vote last";
  if(f.k==="capAs")return "Your "+f.dom+" Standing rank sets your Max Influence on "+f.for+" Envoys";
  if(f.k==="domAs")return "Your "+f.dom+" Standing sets the innate "+SCORE+" of your "+((f.for||"All")==="All"?"Domain":f.for)+" Envoys";
  if(f.k==="instead")return (f.notFrom?"non-"+f.from:f.from)+" Envoy "+f.outs.join(" / ")+(f.every?": may replace any of its actions with "+f.to+" actions":": may perform a "+f.to+" action instead")+(f.once?" (once per "+(f.once==="turn"?"turn":T_PHL[f.once]||f.once)+")":"");
  if(f.k==="endorseAct")return f.from+" Envoy Endorsed: may also perform "+(/^[AEIOU]/.test(f.to)?"an ":"a ")+f.to+" action";
  if(f.k==="endorseMore")return f.dom+" Envoy Endorsed: one more "+f.dom+" action";
  if(f.k==="noAlliance")return "Can't be in an Alliance";
  if(f.k==="provSupport")return "Supports by "+(f.border?"bordering players":"players in your Reach")+": −"+v;
  if(f.k==="provEnvoy")return SCORE+" "+sgn(v)+" on Envoys sent by "+(f.border?"bordering players":"players in your Reach");
  return f.k;}
function atWarPair(a,b){if(!a||!b)return false;return !!effPair(a.id,b.id).war;}
function opposeBlock(v,E){  // reason v can't Oppose E, or ""
  if(RC.ALLY_NO_OPPOSE&&E.owner&&!sameP(v,E.owner)&&sameAlliance(String(v.id),String(E.owner.id)))return "Alliance: can't Oppose an ally's Envoy";
  // Industry of Peace (was Ulterior Motive): no Oppose on an Industry Envoy unless At War with its sender; Immune Industry of Peace lifts it (Grand Vizier)
  if(E.dom==="Industry"&&!atWarPair(v,E.owner)&&!anyMatch(v.board,"peace_immune").length)return (RC.INDUSTRY_OF_PEACE||"Industry of Peace")+": only while at war with "+E.owner.name;
  {const f=fxOf(E.owner,"noOppose").find(f=>f.dom===E.dom&&(!f.lower||((v.board.domains||{})[f.lower]||0)<((E.owner.board.domains||{})[f.lower]||0)));
   if(f)return f.src+": can't Oppose"+(f.lower?" (lower "+f.lower+")":"");}
  return "";}
// Standing that sets an Envoy's innate value: its own Domain, unless an effect substitutes another ("domAs", e.g. Double Speak:
// "Your Diplomacy Envoys use your Cunning Standing"). Diplomacy Envoys otherwise keep their Era value (they have no Domain value).
function domAsFx(p,dom){return fxOf(p,"domAs").find(f=>(f.for||"All")===dom||((f.for||"All")==="All"&&dom!=="Diplomacy"))||null;}
function innateParts(p,dom,council){const f0=domAsFx(p,dom),idom=f0?f0.dom:dom,era=dom==="Diplomacy"&&!f0;
  const parts=[{src:era?currentEra()+" (Era)":tStand(p,idom)+(f0?" "+idom+" ("+f0.src+")":""),val:era?diploInf():((DBOARD.innate_influence_own_envoys||{})[tStand(p,idom)]||0)}];
  fxOf(p,"envoy").filter(f=>(f.dom==="All"||f.dom===dom||(f.rank&&f.dom===idom))&&scopeOk(f,council)&&!(f.noSpring&&isSpring())).forEach(f=>{const k=f.per==="army"?(p.board.armies||[]).length:1;if(k)parts.push({src:f.src+(f.per==="army"?" ×"+k+" Armies":""),val:f.val*f.q*k});});
  D.players.forEach(q=>{if(sameP(q,p)||!sameAlliance(String(q.id),String(p.id)))return;fxOf(q,"allyEnvoy").filter(f=>scopeOk(f,council)).forEach(f=>parts.push({src:q.name+": "+f.src,val:f.val*f.q}));});
  Object.values(PT(p).mods).filter(m=>m&&m.kind==="envoy"&&(m.dom==="All"||m.dom===dom)&&scopeOk(m,council)).forEach(m=>parts.push({src:m.label||"manual",val:+m.val||0}));
  return parts;}
function modSum(p,kind,dom,council){return Object.values(PT(p).mods).filter(m=>m&&m.kind===kind&&(m.dom==="All"||m.dom===dom)&&(!m.scope||m.scope==="all"||(m.scope==="council")===!!council))
  .reduce((a,m)=>a+(+m.val||0),0);}
function innateInf(p,dom,council){return innateParts(p,dom,council).reduce((a,x)=>a+x.val,0);}
// "Max Influence +X per Established Standing" (Studium Generale): X for each Domain at that Standing or higher
function capPer(p,f){return f.per?T_DOMS.filter(d=>(p.board.domains||{})[d]>=STAND_THRESH[f.per]).length:1;}
function voteCap(p,dom,council){const ca=fxOf(p,"capAs").find(f=>f.for===dom),base=ca?((DBOARD.max_influence_per_vote||{})[tStand(p,ca.dom)]||0):dom==="Diplomacy"?diploCap():((DBOARD.max_influence_per_vote||{})[tStand(p,dom)]||0);
  const v=Math.max(0,base+modSum(p,"cap",dom,council)+fxOf(p,"cap").filter(f=>(!f.dom&&!(f.notDom&&f.notDom===dom))||f.dom===dom||(f.rank&&ca&&f.dom===ca.dom)).reduce((a,f)=>a+f.val*f.q*capPer(p,f),0));
  const ce=fxOf(p,"capEra").filter(f=>f.era===currentEra()).reduce((a,f)=>Math.max(a,f.val),0);return Math.max(v,ce);}
// Influence is generated once, in the Empire Phase (tSetPhase leaving it stores tCur(p).infl), and kept until the Rest Phase whatever
// happens to the board after (Dec 23 2026, designer); going back to the Empire Phase generates it again. Before that: what it would be now.
function inflGained(p){const g=tCur(p).infl;return g!=null?+g:influenceTotal(p.board);}
function inflGenerate(ph){D.players.forEach(p=>{const c=tCurW(p);if(ph==="empire")delete c.infl;else if(c.infl==null)c.infl=influenceTotal(p.board);});}
function inflPool(p){const c=PT(p).carry;return inflGained(p)+(+tCur(p).inflAdj||0)+(c&&c.turn===tTurn()?+c.n||0:0);}
function personalEnvoys(p){if(springDiplo())return 0;const e=eraRec(),nx=PT(p).envNext;return Math.max(0,(+(e.personal_envoys??1))+(+tCur(p).envAdj||0)+(nx&&nx.turn===tTurn()?+nx.n||0:0));}
function councilEnvoys(){return Math.max(0,+eraRec().council_envoys||1);}
function tOutcome(net){if(net<=ETH.Condemned)return "Condemned";if(net<=ETH.Failed)return "Failed";
  if(net>=ETH.Endorsed)return "Endorsed";return "Passed";}
function outText(dom,out){return ((EOUT[dom]||{})[String(out).toLowerCase()])||"";}

// ---- the plan: ordered envoys for the current phase ----
function tPlan(ph,ord,councilDom){const L=[];
  if(ph==="council"&&councilOff())return L;
  if(ph==="council"){const nc=councilEnvoys();ord.forEach(p=>{if(fxOf(p,"noCouncil").length||(councilDom==="Diplomacy"&&isVassal(p.id)))return;const sa=councilActNow();for(let k=0;k<nc;k++)L.push(Object.assign({id:"C:"+p.id+(k?":"+k:""),owner:p,dom:councilDom||null,council:true,k},sa?{standingAction:sa}:{}));});return L;}
  if(ph!=="envoy"||!ord.every(p=>(tCur(p).decl||{}).lock))return L;
  const cnt=(p,d)=>Math.max(0,+(((tCur(p).decl||{}).n||{})[d])||0);
  if(!isSpring()&&!RC.PHASE_REFORM)ord.forEach(p=>{for(let k=0;k<cnt(p,"Diplomacy");k++)L.push({id:"E:"+p.id+":Diplomacy:"+k,owner:p,dom:"Diplomacy",k});});
  // Diplomatic Mission: an extra Envoy in another Domain, sent after a Diplomacy Envoy (rules: Rule: Diplomatic Mission)
  const dip=new Set(L.map(E=>E.id));   // the source Envoy must exist this turn (its Failed outcome is checked when the Mission is chosen)
  const mis=p=>Object.entries(tCur(p).mission||{}).filter(([src,d])=>T_DOMS.includes(d)&&dip.has(src)).map(([src,d])=>({src,d}));
  T_DOMS.forEach(d=>{ord.slice().sort((a,b)=>((b.board.domains||{})[d]||0)-((a.board.domains||{})[d]||0)||ord.indexOf(a)-ord.indexOf(b))
    .forEach(p=>{const inv=(tCur(p).decl||{}).inv||{};for(let k=0;k<cnt(p,d);k++)L.push({id:"E:"+p.id+":"+d+":"+k,owner:p,dom:d,k,invite:inv[d+":"+k]||""});
      mis(p).filter(m=>m.d===d).forEach(m=>L.push({id:"M:"+m.src,owner:p,dom:d,k:0,mission:m.src}));});});
  ord.forEach(p=>{const f=PT(p).forgeRetry;if(!f||f.turn!==tTurn())return;const i=L.findIndex(E=>E.id===f.from&&sameP(E.owner,p));if(i<0)return;
    L.splice(i+1,0,{id:"FR:"+f.from,owner:p,dom:"Cunning",k:0,retry:true,excludeTarget:f.excludeTarget||""});});
  return L;}
// p has cast (or been counted as abstaining on) its vote on E: settled, or voted in a session still open
function voteCast(E,p){return !!E&&(!!E.done||(E.votes||[]).some(v=>sameP(v.who,p)&&!v.self&&!v.puppet));}
// a Domain's Envoys have started voting once any of them is resolved or current
// Diplomatic Mission (RULES › Rule: Diplomatic Mission): the Diplomacy Envoy passed or was endorsed but its action failed —
// after post-Envoy modifiers, or declined at the table (no one signs). A Failed / Condemned Envoy allows none.
function missionWhy(E2){if(!E2||E2.dom!=="Diplomacy"||!(E2.out==="Passed"||E2.out==="Endorsed"))return "";
  const rec=((tCur(E2.owner).perform)||{})[E2.id]||{};if(rec.declined)return "action declined";
  const pe=performEval(E2);return pe&&(pe.out==="Failed"||pe.out==="Condemned")?"action "+pe.out.toLowerCase():"";}
function domStarted(R,d){return R.envoys.some(E=>E.dom===d&&!E.council&&(E.done||(E.votes||[]).length||R.curEnvoy===E));}
function whisperEligibleEnvoys(R){return (R.plan||[]).filter(E=>!E.council&&!PT(E.owner).whisperDeclare&&!(((tCur(E.owner).perform||{})[E.id]||{}).whisperLock));}

// ---- simulation: walk every slot in order, apply pre-votes / timeouts, stop at the first open slot ----
function tSim(){
  const t=TB(),ph=tPhase(),ord=tOrder(),now=tnow(),TM=tTimer()*1000;
  const R={ph,ord,log:[],envoys:[],cur:null,curEnvoy:null,spent:{},pool:{},resolved:new Set(),plan:[],councilDom:null,selfSup:{},stage:""};
  ord.forEach(p=>{R.spent[p.id]=0;R.pool[p.id]=inflPool(p);});
  if(ph!=="council"&&ph!=="envoy"){R.done=true;return R;}
  if(ph==="council"&&councilOff()){R.done=true;R.spring=true;return R;}
  if(!ord.length){R.waiting="seat";return R;}
  if(!t.phaseTs){R.waiting="start";return R;}
  if(ph==="envoy"&&springDiplo()){if(dsOn()&&!dsAllDone()){R.waiting="diplomacy";return R;}R.done=true;R.spring=true;return R;}   // Spring: the Diplomacy Phase
  if(ph==="council"&&springWorksDiplo()&&!seasonExtraNow()){R.councilDom=councilDomNow();if(dsOn()&&!dsAllDone()){R.waiting="diplomacy";return R;}R.done=true;R.spring=true;return R;}   // Spring: the Diplomacy Phase in the Works slot
  let clock=t.phaseTs;
  function runSlot(key,who,rec){
    const start=clock,ov=(t.deadlines||{})[key],ext=(t.extraTime||{})[key]||0,dl=ov!=null?+ov:(TM>0?start+TM+ext:Infinity),sk=t.skip[key];let res=null;
    if(rec&&rec.ts<=start)res={rec,end:start,pre:true};
    else if(rec&&rec.ts<=dl&&!(sk&&sk>=start&&rec.ts>sk))res={rec,end:rec.ts};
    else if(sk&&sk>=start)res={rec:null,end:sk,forced:true};
    else if(PT(who).auto)res={rec:null,end:start,auto:true};
    else if(now>=dl)res={rec:null,end:dl,timeout:true};
    if(!res){R.cur={key,who,start,deadline:dl};return null;}
    R.resolved.add(key);clock=Math.max(clock,res.end);return res;}
  // one vote on E (Support / Oppose / Abstain), clamped to the voter's cap and the Influence left; the Tally Phase reuses it
  function applyVote(E,v,r){let a="A",x=0;
    if(r.rec&&(r.rec.a==="S"||r.rec.a==="O")&&!fxOf(v,"alwaysAbstain").length){
      const room=Math.max(0,R.pool[v.id]-R.spent[v.id]);
      x=Math.max(0,Math.min(+r.rec.x||0,voteCap(v,E.dom,E.council),room));a=x>0?r.rec.a:"A";
      if(a==="O"&&opposeBlock(v,E)){a="A";x=0;}}
    let eff=x;if(a==="S")eff=supCut(E,v,x);if(a==="O"){E.oppN++;const j=E.jest[E.oppN]||0,up=oppUpNow(R,v,E.dom);R.oppUsed[v.id]=1;R.oppUsed[v.id+":"+E.dom]=1;
      if(up.n){eff=x+up.n;(E.notes=E.notes||[]).push(up.src+": "+v.name+"'s Oppose "+x+" counts "+eff);}
      eff=Math.max(0,eff-j);if(j&&x>0){const js=fxOf(E.owner,"jester").find(f=>f.n===E.oppN&&(!f.dom||f.dom===E.dom));(E.notes=E.notes||[]).push((js?js.src:"Jester's Court")+": "+v.name+"'s Oppose "+(x+up.n)+" counts "+eff);}}
    const vc=fxOf(E.owner,"voteCost").reduce((m,f)=>Math.max(m,f.val),1);   // Hermit Crown: N Influence moves the Envoy by 1
    eff=Math.floor(eff/vc);
    if(a==="S")E.sup+=eff;else if(a==="O")E.opp+=eff;R.spent[v.id]+=x;
    E.votes.push({who:v,a,x,eff,pre:!!r.pre,timeout:!!r.timeout,forced:!!r.forced,auto:!!r.auto,tally:R.stage==="tally"});}
  // E's net and outcome from its votes so far (run again after every Tally Phase change)
  function finish(E){if(E.council&&RFM){E.net=1;E.out="Passed";delete E.saved;E.done=true;return;}   // a Works action: no Influence, always Passes
    let net=E.innate+E.sup-E.opp;if(E.council)net=Math.max(1,net);       // Council Envoys can't fail
    E.net=net;E.out=tOutcome(net);delete E.saved;
    const fp=failPassFx(E);if(fp&&(E.out==="Failed"||(E.out==="Condemned"&&fp.condemned))){E.out="Passed";E.saved=fp.src;}   // Condemned only where the text says so
    const cf=condFailFx(E);if(cf&&E.out==="Condemned"){E.out="Failed";E.saved=cf.src;}                                      // Priory: after failPass, so it doesn't chain into a Pass
    if(E.council&&fxOf(E.owner,"councilEndorse").length&&(E.out==="Passed"||E.out==="Endorsed")){E.out="Endorsed";E.saved=fxOf(E.owner,"councilEndorse")[0].src;}
    if(E.endorsedBy){E.out="Endorsed";E.saved=E.endorsedBy;E.net=Math.max(net,+ETH.Endorsed||0);}                                // Tally Phase Endorse (High Chancery)
    kingmakerTokens(E,net);
    E.done=true;}
  // Kingmaker (EDICTS["Political Mastermind"], Dec 19 2026, designer): a player's own Support that carries a Passed/Endorsed Envoy another player
  // Opposes, or own Oppose that makes an Envoy another player Supports Fail (or Condemned) — decisive: without it the opposite result
  // (Dec 28 2026, designer; was: an Envoy another player also Opposes, Condemned). A directed vote (Aristocratic Court) counts as its
  // player's own: it can be the other side's vote, but earns no token for anyone.
  function kingmakerTokens(E,net){E.king=[];const K=EDICTS["Political Mastermind"];if(!K||E.council||E.saved)return;const need=+K.tokens||0;if(!need)return;   // tSim runs on every redraw: only noted here, given once by kingGive
    const pass=o=>o==="Passed"||o==="Endorsed",o0=tOutcome(net);if(o0!==E.out)return;
    const own={};(E.votes||[]).forEach(v=>{if(!v.who||v.self||v.puppet||!(+v.eff>0)||(v.a!=="S"&&v.a!=="O"))return;const k=String(v.who.id)+"|"+v.a;(own[k]=own[k]||{who:v.who,a:v.a,n:0}).n+=+v.eff;});
    Object.values(own).forEach(r=>{const other=(E.votes||[]).some(v=>v.who&&+v.eff>0&&v.a===(r.a==="S"?"O":"S")&&!sameP(v.who,r.who));if(!other)return;
      const ok=r.a==="S"?pass(E.out)&&!pass(tOutcome(net-r.n)):!pass(E.out)&&pass(tOutcome(net+r.n));
      if(ok)E.king.push({who:r.who,a:r.a});});}
  // Dec 23 2026 (RC.COURT_SESSIONS): one session per Domain — its Envoys open together, each player in turn votes on all of them, then they close
  function sessionRun(L,dom){R.session=dom;const open=L.filter(E=>!envoyOpen(E));
    for(const v of voteOrd(ord,dom))for(const E of open)if(!envoyAsk(E,v))return false;
    open.forEach(envoyClose);R.session=null;return true;}
  function envoyRun(E){if(envoyOpen(E))return true;
    for(const v of (E.council?[]:voteOrd(ord,E.dom)))if(!envoyAsk(E,v))return false;
    envoyClose(E);return true;}
  // its Authority before the first vote; true: already settled (Senate Hall)
  function envoyOpen(E){
    E.innate=innateInf(E.owner,E.dom,E.council);E.votes=[];E.sup=0;E.opp=0;E.oppN=0;R.envoys.push(E);
    const iv=inviteOf(E);if(iv){E.innate+=iv.val;(E.notes=E.notes||[]).push(iv.src+" ("+iv.q.name+"): Authority +"+iv.val+"; its action must target "+iv.q.name);}
    {const h=ph==="envoy"&&authPlusOf(E.owner);if(h&&authPlusEnvoy(E.owner,R.plan)===E){E.innate+=h.n;(E.notes=E.notes||[]).push(h.src+": Authority +"+h.n);}}
    D.players.forEach(p=>courierUses(p).filter(x=>x.envoy===E.id).forEach(x=>{E.innate-=x.n;(E.notes=E.notes||[]).push(x.src+" ("+p.name+"): Authority −"+x.n);}));
    provFx(E.owner,"provEnvoy").filter(f=>scopeOk(f,E.council)).forEach(f=>{const v=f.val*(f.q||1);E.innate+=v;(E.notes=E.notes||[]).push(f.src+" ("+f.owner.name+"): Authority "+sgn(v));});   // Black Hold
    const senate=ph==="envoy"&&!E.council&&D.players.map(p=>({p,x:PT(p).senateChoice})).find(o=>o.x&&o.x.turn===tTurn()&&o.x.envoy===E.id);
    if(senate){E.net=senate.x.out==="Condemned"?ETH.Condemned:ETH.Endorsed;E.out=senate.x.out;E.done=true;E.fixed=true;E.saved=senate.x.src;
      if(E.out==="Condemned"){const fp=failPassFx(E),cf=condFailFx(E);if(fp&&fp.condemned){E.out="Passed";E.saved=fp.src;}else if(cf){E.out="Failed";E.net=ETH.Failed??E.net;E.saved=cf.src;}}   // Abbey: a Condemned Piety Envoy Fails instead, whoever Condemned it
      E.notes=(E.notes||[]).concat([senate.x.src+" ("+senate.p.name+"): "+senate.x.out+" in the Intrigue Phase"]);R.log.push({kind:"envoy",E});return true;}
    E.jest={};fxOf(E.owner,"jester").filter(f=>!f.dom||f.dom===E.dom).forEach(f=>E.jest[f.n]=(E.jest[f.n]||0)+f.val);   // f.dom: that Domain's Envoys only (Rogue Network, Bandits off)
    (R.selfSup[E.id]||[]).forEach(s=>{const e=supCut(E,E.owner,s.x);E.sup+=e;E.votes.push({who:E.owner,a:"S",x:s.x,eff:e,self:true,src:s.src});});   // Intrigue Phase: Colossus
    return false;}
  // v's vote on E; false: waiting for it
  function envoyAsk(E,v){if(sameP(v,E.owner))return true;
      if(+RC.TWO_PLAYER_NO_VOTES&&(D.players||[]).length===2){E.votes.push({who:v,a:"A",x:0,eff:0,auto:true,twoPlayer:true});return true;}   // two-player: no votes
      if(fxOf(v,"noVote").length){E.votes.push({who:v,a:"A",x:0,eff:0,auto:true,noVote:true});return true;}   // Council Envoys auto-Abstain: no votes
      const sl=intrigueSilenced(E).find(s=>sameP(s.who,v));if(sl){E.votes.push({who:v,a:"A",x:0,eff:0,auto:true,silenced:sl.src});return true;}   // Intrigue Phase: Clandestine Councilor
      if(!E.retry&&tallyVoter(v))return true;                                               // casts this vote in the Tally Phase
      if(Math.max(0,R.pool[v.id]-R.spent[v.id])<=0){E.votes.push({who:v,a:"A",x:0,eff:0,auto:true,broke:true});return true;}   // no Influence left: auto-Abstain
      if(voteCap(v,E.dom,E.council)<=0){E.votes.push({who:v,a:"A",x:0,eff:0,auto:true,nocap:true});return true;}            // Max Influence 0 on this Envoy: auto-Abstain
      const merc=typeof hbPatron==="function"&&sameP(hbPatron(v),E.owner);   // The Highest Bidder's patron: Support 1 or more
      const r=runSlot(E.id+">"+v.id,v,tCur(v).votes[E.id]);
      if(!r){R.curEnvoy=E;return false;}
      if(merc){const x=r.rec&&r.rec.a==="S"?Math.max(1,+r.rec.x||1):1;applyVote(E,v,{rec:{a:"S",x}});(E.notes=E.notes||[]).push(v.name+": mercenary of "+E.owner.name+" — Supports "+x);return true;}
      applyVote(E,v,r);return true;}
  function envoyClose(E){puppetVotes(E);finish(E);R.log.push({kind:"envoy",E});}
  // Aristocratic Court (Dec 19 2026): each recorded use puts 1 of the chosen player's unspent Influence on E as their own vote, within
  // their Max Influence on E (what they already put on it counts); none if they have no Influence left or can't Oppose it
  function puppetVotes(E){if(E.council||E.fixed)return;D.players.forEach(P=>{const u=PT(P).puppet;if(!u||u.turn!==tTurn())return;
    u.L.filter(x=>x.envoy===E.id).forEach(x=>{const v=pById(x.target);if(!v||sameP(v,E.owner))return;
      const used=E.votes.filter(w=>sameP(w.who,v)).reduce((a,w)=>a+(+w.x||0),0),room=Math.max(0,R.pool[v.id]-R.spent[v.id]),cap=voteCap(v,E.dom,E.council)-used;
      if(room<1||cap<1||(x.a==="O"&&opposeBlock(v,E))){(E.notes=E.notes||[]).push(x.src+" ("+P.name+"): "+v.name+" has no Influence it can put on this Envoy");return;}
      const n0=E.votes.length;applyVote(E,v,{rec:{a:x.a,x:1}});const w=E.votes[n0];if(w)w.puppet=P.name;
      (E.notes=E.notes||[]).push(x.src+" ("+P.name+"): 1 of "+v.name+"'s Influence "+(x.a==="S"?"Supports":"Opposes"));});});}
  if(ph==="council"&&dsOn()){R.councilDom=councilDomNow();R.plan=[];if(!dsAllDone()){R.waiting="diplomacy";return R;}R.done=true;return R;}
  if(ph==="council"&&councilDomNow()){const cd=councilDomNow();R.councilDom=cd;R.plan=tPlan(ph,ord,cd);   // PHASE_REFORM: no vote
    for(const E of R.plan)if(!envoyRun(E))return R;
    R.done=true;return R;}
  if(ph==="council"){
    const tally={};
    for(const p of voteOrd(ord)){if(fxOf(p,"noVote").length){R.log.push({kind:"cvote",who:p,dom:null,auto:true});continue;}
      const r=runSlot("CV:"+p.id,p,tCur(p).council);if(!r)return R;
      const d=r.rec&&T_DOMS.includes(r.rec.dom)?r.rec.dom:null,w=fxOf(p,"councilVotes").reduce((m,f)=>Math.max(m,f.val),1);
      if(d)tally[d]=(tally[d]||0)+w;if(d&&fxOf(p,"councilChoose").length)R.chooser={p,d};
      R.log.push({kind:"cvote",who:p,dom:d,pre:!!r.pre,timeout:!!r.timeout,forced:!!r.forced,auto:!!r.auto});}
    R.tally=tally;
    const mx=Math.max(0,...Object.values(tally)),top=T_DOMS.filter(d=>mx>0&&tally[d]===mx);
    let dom=R.chooser?R.chooser.d:(top.length===1?top[0]:null);
    // a tie is broken by the Host's own vote; only when that vote isn't one of the tied Domains (or there's no Host) does the Host pick
    if(!dom){const hp=hostP(),hv=hp?(R.log.find(x=>x.kind==="cvote"&&sameP(x.who,hp))||{}).dom:null;if(hv&&top.includes(hv)){dom=hv;R.tieBy={who:hp,dom:hv,cands:top.slice()};}}
    if(!dom){const tie=t.councilTie,cand=top.length?top:T_DOMS.slice();
      if(tie&&tie.turn===tTurn()&&cand.includes(tie.dom)){dom=tie.dom;clock=Math.max(clock,+tie.ts||clock);}
      else{R.waiting="tie";R.tieCands=cand;return R;}}
    R.councilDom=dom;R.plan=tPlan(ph,ord,dom);
    for(const E of R.plan)if(!envoyRun(E))return R;
    R.done=true;return R;}
  const pend=ord.filter(p=>!(tCur(p).decl||{}).lock);
  if(pend.length){R.waiting="declare";R.declPending=pend;return R;}
  clock=Math.max(clock,...ord.map(p=>+tCur(p).decl.lock||0));
  if(dsOn()&&!dsAllDone()){R.waiting="diplomacy";return R;}   // 2. Diplomacy step (PHASE_REFORM)
  R.plan=tPlan(ph,ord,null);
  if(!intrigueRun(R,ord,runSlot))return R;                         // 3. Intrigue Phase
  {const main=R.plan.filter(E=>!E.retry);   // 4. Vote (retries are voted at the end of the Tally Phase)
    if(RC.COURT_SESSIONS){for(const d of [...new Set(main.map(E=>E.dom))])if(!sessionRun(main.filter(E=>E.dom===d),d))return R;}
    else for(const E of main)if(!envoyRun(E))return R;}
  if(!tallyRun(R,ord,runSlot,applyVote,finish,envoyRun))return R; // 5. Tally Phase
  R.done=true;return R;}

// ---- stage 2: Perform — action + target are chosen only after the Envoy passes ----
function performEval(E){if(!(E.out==="Passed"||E.out==="Endorsed"))return null;
  const rec=((tCur(E.owner).perform)||{})[E.id];if(!rec)return null;
  if(rec.failAccept)return {rec,tgt:rec.target?pById(rec.target):null,parts:[],adj:rec.failNet??E.net,out:rec.failOut||"Failed",accepted:true};   // the would-be fail stands
  if(rec.skip)return {rec,tgt:null,parts:[],adj:E.net,out:E.out,skip:true,ok:true};   // no action: the Envoy's own outcome stands
  if(!rec.action)return null;
  return Object.assign({rec},comboEval(E,rec.action,rec.target));}
// Dec 12 2026 (designer): an action with nothing legal to do is skipped, never forced. True when no action of E has a legal target,
// option and placement (the same checks as the Perform button), judged as a player, not the Duke
function envNoLegal(E){if(!gameStarted()||!E||!E.owner)return false;const a0=ADMIN;ADMIN=false;
  try{const o=E.owner;return !pfActs(E).some(a=>{const sp=pfSpec(a);return pfTargets(E,a).some(t=>{if(!t.legal)return false;
      const subs=pfSubs(o,a,t.v);if(subs&&!subs.some(x=>!x.dis))return false;
      if(sp.place){const sv=subs?subs.filter(x=>!x.dis).map(x=>x.v):[""];if(!sv.some(s=>{const pl=sp.place(o,s);return !pl||!pl.length||pl.some(x=>!x.dis);}))return false;}
      return true;});});}
  catch(e){console.warn("envNoLegal",e);return false;}finally{ADMIN=a0;}}
// post-Envoy Influence modifiers for one action + target (RULES: they apply once the action and target are chosen)
function comboEval(E,action,tid){const tgt=tid&&!String(tid).startsWith("al:")?D.players.find(p=>String(p.id)===String(tid)):null,parts=[],ad=actDom(action,E);
  if(E.council&&RFM)return {tgt,parts,adj:1,out:"Passed",saved:null,capped:null,ok:true};   // Works action: no post-Envoy modifiers
  fxOf(E.owner,"act").filter(f=>f.dom===ad&&(f.tgtPOabove==null||(tgt&&(tgt.board.po||0)>f.tgtPOabove))).forEach(f=>parts.push({src:f.src,val:f.val*f.q}));
  if(tgt)fxOf(tgt,"defend").filter(f=>(f.dom&&f.dom===ad)||(f.action&&f.action.toLowerCase()===String(action).toLowerCase()))
    .forEach(f=>parts.push({src:tgt.name+": "+f.src,val:f.val*f.q}));
  let adj=E.net+parts.reduce((a,x)=>a+x.val,0);if(E.council)adj=Math.max(1,adj);
  let out=tOutcome(adj);                                             // full thresholds: can reach Condemned
  let saved=null;const fp=failPassFx(E);if(fp&&(out==="Failed"||(out==="Condemned"&&fp.condemned))){out="Passed";saved=fp.src;}
  const cf=condFailFx(E);if(cf&&out==="Condemned"){out="Failed";saved=cf.src;}
  if(E.endorsedBy&&out!=="Endorsed"){out="Endorsed";saved=E.endorsedBy;}   // the result became Endorsed in the Tally Step, whatever the votes (Jan 1 2027)
  if(E.bonus&&out==="Endorsed")out="Passed";   // an Endorsed bonus action is not Endorsed again
  let capped=null;if(out==="Endorsed"&&tgt){const ne=fxOf(tgt,"noEndorse").find(f=>f.dom===E.dom);if(ne){out="Passed";capped=tgt.name+": "+ne.src;}}   // "<Dom> actions targeting you can't be Endorsed"
  return {tgt,parts,adj,out,saved,capped,ok:out==="Passed"||out==="Endorsed"};}
function failPassFx(E){return fxOf(E.owner,"failPass").find(f=>!f.dom||f.dom===E.dom)||null;}
function condFailFx(E){return fxOf(E.owner,"condFail").find(f=>!f.dom||f.dom===E.dom)||null;}
// Exposed X (keyword: Jewelry Foundry, Polish House, Spice Merchant) = "In the Envoy Phase, a player may target you with a Cunning
// Envoy. If they do, that Envoy gains Authority +1. If it Passes or is Endorsed, the action must target you": aimed when Envoys
// are declared. Exposed X stacks (every X added); the long form written out on a piece (envoy_invite) adds its own Authority.
// p's options for a <dom> Envoy: one per other player who is Exposed (or has the long form)
function inviteHolders(p,dom){const RC_=DATA.rulesConst||{},xd=String(RC_.EXPOSED_DOMAIN||"Cunning").toLowerCase(),xn=RC_.EXPOSED||"Exposed";
  return D.players.filter(q=>!sameP(q,p)).map(q=>{const H=srcMatch(q.board,"envoy_invite").filter(x=>x.m[1].toLowerCase()===String(dom).toLowerCase()),
    X=String(dom).toLowerCase()===xd?srcMatch(q.board,"exposed"):[];
  if(!H.length&&!X.length)return null;
  const xv=X.reduce((a,x)=>a+(+x.m[1]||0),0);
  return {q,val:H.reduce((a,x)=>a+(+x.m[2]),0)+xv,src:(X.length?[xn+" "+xv+" ("+X.map(x=>x.n+" "+x.m[1]).join(", ")+")"]:[]).concat(H.map(x=>x.n)).join(" + ")};}).filter(Boolean);}
function inviteOf(E){return E.invite?inviteHolders(E.owner,E.dom).find(h=>String(h.q.id)===String(E.invite))||null:null;}
function actionsOf(dom){return Object.keys(DATA.actions||{}).filter(k=>(DATA.actions[k]||{}).domain===dom);}
// "Rising Prowess" style requirement vs the player's Standing — a flag, not a lock
function actReqFlag(p,name){const r=String(((DATA.actions||{})[name]||{}).requires||"").trim();if(!r)return "";
  const m=/^(Rising|Established|Sovereign)\s+(\w+)$/.exec(r);if(!m)return r;
  const ORD=["Untested","Rising","Established","Sovereign"],have=tStand(p,m[2]);
  return ORD.indexOf(have)>=ORD.indexOf(m[1])?"":r+" (has "+have+")";}
function actInfoHTML(p,name,tgt){const a=(DATA.actions||{})[name];if(!a)return "";const fl=actReqFlag(p,name),rs=actRestrict(p,name,tgt),rd=actRiders(p,name,tgt);
  return (fl?'<div class="flagbox" style="margin-top:4px">⚑ requires '+esc(fl)+'</div>':'')+rs.map(x=>'<div class="flagbox" style="margin-top:4px">⚑ '+esc(x)+'</div>').join('')+
    (rd.length?'<div class="note" style="margin-top:4px">'+rd.map(esc).join('<br>')+'</div>':'')+
    '<div class="note" style="margin-top:4px">'+(a.cost&&a.cost!=="None"?'<b>Cost:</b> '+esc(a.cost)+' · ':'')+(a.requires?'<b>Requires:</b> '+esc(a.requires)+' · ':'')+
    '<b>Effect:</b> '+mdLite(a.effect||"")+(a.endorsed?'<br><b>Endorsed:</b> '+mdLite(a.endorsed):'')+
    ((a.notes||[]).length?'<br>'+a.notes.map(x=>'• '+mdLite(x)).join('<br>'):'')+'</div>';}
// ---- optional auto-resolve: Faith/Doubt in the outcome text → owner's Public Order (owner's client applies once) ----
// ===================== Action automation: Perform picker + resolution =====================
// Resolves only what the rules state plainly; anything needing table agreement, a free choice or unclear wording is
// left as a ⚑ note for the players. Effects apply once (marked in tCur(owner).applied), on the owner's client.
const PF={};   // per-Envoy picker draft (this client only)
// what a Build / Improve / Settle / Expand costs, by what it builds (Nov 27 2026): a Holding by its Standing (R[n].build_cost), Infrastructure
// and Wonders by tier (DATA.infraTierCost), Settle / Expand the new Settlement tier's unmodified Upkeep; null for any other action or no target
const SIZED_ACTS=new Set(["Build","Improve","Settle","Expand"]);
function buildCostOf(o,act,sub){const s=String(sub||"");
  if(act==="Build"&&s.startsWith("b:")){const v=(R[s.slice(2)]||{}).build_cost;return v!=null?+v:null;}
  if(act==="Improve"&&/^[iw]:/.test(s)){const n=s.slice(2),t=((s[0]==="w"?WON[n]:INFRA[n])||{}).tier||(s[0]==="w"?"Wondrous":null);const v=t?(DATA.infraTierCost||{})[t]:null;return v!=null?+v*(s[0]==="i"?infraMult(o&&o.board):1):null;}
  const settCost=t=>{const m=(DATA.settlements||{})[t]||{};return +(m.settle_cost!=null?m.settle_cost:m.tax_income)||0;};   // the tier's unmodified Upkeep
  if(act==="Settle")return settCost("Village");
  if(act==="Expand"&&s.startsWith("x:")&&o){const st=(o.board.settlements||[]).find(x=>String(x.id)===s.slice(2)),nt=st&&nextTier(st.tier);return nt?settCost(nt):null;}
  return null;}
// the cheapest target this player could choose now (an action's cost is paid when its Envoy resolves)
function minBuildCost(o,act){if(!o)return null;if(act==="Settle")return buildCostOf(o,act,"");const L=(act==="Build"?buildOpts(o):act==="Improve"?improveOpts(o):act==="Expand"?expandOpts(o):[]).filter(x=>x.v!=="hand"&&!(x.dis&&/requires /.test(x.label||"")));
  const c=L.map(x=>buildCostOf(o,act,x.v)).filter(v=>v!=null);return c.length?Math.min(...c):null;}
function actCost(action,sub,o){const c=String(((DATA.actions||{})[action]||{}).cost||"");const g=/(\d+)\s*gold/i.exec(c),d=/Doubt\s*\+?(\d+)/i.exec(c);
  const out={gold:g?+g[1]:0,doubt:d?+d[1]:0,txt:c&&c!=="None"?c:""};
  if(SIZED_ACTS.has(action)){const v=sub!=null&&sub!==""?buildCostOf(o,action,sub):(action==="Settle"?buildCostOf(o,action,""):null);if(v!=null){out.gold=v;out.txt=v.toLocaleString()+" gold";}}
  return out;}
function domCost(dom){const L=actionsOf(dom).map(a=>JSON.stringify(actCost(a)));return L.length&&L.every(x=>x===L[0])?JSON.parse(L[0]):null;}   // same cost for every action
function addFaith(b,n){if(n>0){b.po=applyPOFloor(b,Math.max(PO_MIN,Math.min(PO_MAX,(b.po||0)+n)));fdGold(b,"faith",n);}return n;}
function alliedP(a,b){if(sameP(a,b))return true;return !!effPair(a.id,b.id).household||sameAlliance(String(a.id),String(b.id));}
function allyGroup(gid){const d=diplo();return D.players.filter(q=>d.member[topSuz(q.id)]===gid);}
function topPair(a,b){return pairOf(topSuz(a.id),topSuz(b.id));}
const SM=(b,re)=>srcMatch(b,re);
// Doubt an action causes to one player, with the rules-text riders that change it
function actDoubt(o,dom,q,base,isTarget,notes,raw){let n=base;if(n<=0)return 0;
  D.players.forEach(h=>SM(h.board,"doubt_all_plus").forEach(x=>{n+=+x.m[1];notes.push(h.name+" · "+x.n+": +"+x.m[1]+" Doubt to "+q.name);}));
  if(isTarget)SM(q.board,"doubt_target_minus").forEach(x=>{if(!x.m[1]||x.m[1].toLowerCase()===dom.toLowerCase()){n=Math.max(0,n-(+x.m[2]));notes.push(q.name+" · "+x.n+": −"+x.m[2]+" Doubt");}});
  if(raw)raw.n=n;   // before Absolving Seminary (trial): Doubt it takes to 0 was still caused
  if(n>0)D.players.forEach(h=>{if(!alliedP(h,o))SM(h.board,"doubt_absolve").forEach(x=>{const k=Math.min(n,+x.m[1]);if(k){n-=k;notes.push(h.name+" · "+x.n+": −"+k+" Doubt to "+q.name);}});});
  return n;}
// Baggage Train (follow_move): once per turn, when one of your Armies performs a Prowess action, that Army may
// perform another Prowess action (the same Army) — flagged for the player (the AI takes it in aiPerform)
function followMove(c){const o=c.o,hit=srcMatch(o.board,"follow_move")[0];if(!hit)return;const pt=PT(o);if(pt.followMoveT===tTurn())return;
  const aid=mvSubAid(String(c.sub||""));if(!aiOn(o)&&aid!=null&&mvArmy(o,aid)){pt.followMoveT=tTurn();mvGrant(o,{src:hit.n,aid});c.log(hit.n+": that Army may perform another Prowess action (once per turn)");}}
// ---- what each action needs and does ----
const AA={
  // March-Tower: a Garrison Battle instead of the Move (sub "gb:…", garrisonTargets); without one the sub list is absent
  "Move":{tgt:"none",subOpt:true,sub:o=>{const G=garrisonTargets(o);return G.length?[{v:"mv",label:"Move an Army (on the map)"}].concat(G.map(t=>({v:t.v,label:"Garrison Battle: "+t.label}))):null;},
    run:c=>{const t=String(c.sub||"").startsWith("gb:")?garrisonTargets(c.o).find(x=>x.v===c.sub):null;
      if(!t){if(String(c.sub||"").startsWith("gb:"))c.flag("Garrison Battle: that target is no longer within Presence");else c.flag("Move the Army on the map: Select ▸ your Army ▸ a lit hex");return;}
      bqAdd({kind:"battle",A:t.A,B:t.B,seize:"",src:"Garrison Battle (March-Tower)"});c.log("Garrison Battle queued: "+t.label);}},
  // Nov 27 2026: the old Move's modes are three Prowess actions; each moves the Army on the map (the same machinery as Move, kept for
  // saved games and the AI, which records the action its move turned out to be). March: the map's March box (2x Speed).
  // Dec 31 2026 (designer): the Move is part of the action, picked before it is performed (65_force_act.js)
  "Battle":{tgt:"none",subOpt:true,sub:o=>mvSubs(o,"Battle"),run:c=>mvRun(c,"Battle")},
  "Lay Siege":{tgt:"none",subOpt:true,sub:o=>mvSubs(o,"Lay Siege"),run:c=>mvRun(c,"Lay Siege")},
  "March":{tgt:"none",subOpt:true,sub:o=>mvSubs(o,"March"),run:c=>mvRun(c,"March")},
  "Muster":{tgt:"none",sub:o=>musterOpts(o),run:c=>{followMove(c);runMuster(c);}},
  // a non-allied player you aren't At War with; between two AI seats it resolves at once (aiTributeResolve)
  "Demand Tribute":{tgt:"player",elig:(o,q)=>{const x=effPair(o.id,q.id);return x.household||sameAlliance(String(o.id),String(q.id))?"allied":x.war?"At War":"";},
    run:c=>{if(aiOn(c.o)&&aiOn(c.q)){aiTributeResolve(c);return;}c.flag("Negotiate terms with "+c.q.name+"; if refused, Declare War");}},
  "Declare War":{tgt:"player",elig:(o,q)=>{const x=effPair(o.id,q.id);return x.household||sameAlliance(String(o.id),String(q.id))?"allied":x.war?"already at war":x.truce>0?"truce "+x.truce:"";},
    subOpt:true,sub:(o,q)=>mvWarSubs(o,q),run:c=>{if(warInCourt()&&!c.dip)warMove(c);warOn(c,c.o,c.q,true);warOnFac(c);milJoin(c,c.o,c.q);}},
  "Pillage":{tgt:"player",elig:(o,q)=>pillageOK(o,q)?"":"not at war",
    sub:(o,q)=>pillageOpts(o,q).map(x=>({v:x.v,label:x.label})),   // from where the Army stands, or after its Move (Dec 5 2026: the Move was missing)
    run:c=>{followMove(c);const [aid,sid,h]=c.sub.split("|"),a=(c.o.board.armies||[]).find(x=>String(x.id)===aid);if(!a||blockedFails(c,a,"Pillage"))return;
      if(h&&h!==armyHex(c.o,a)&&!aiMoveTo(c.o,a,h)){c.flag("Pillage: "+(a.label||"Army "+a.id)+" can't move to "+h);return;}
      a.pillage={tp:String(c.q.id),sid,t:tTurn()};const bad=pillageCheck(c.o,a);if(bad){delete a.pillage;c.flag("Pillage: "+bad);return;}hitAdd(c.q,c.o,"Pillage",hitSett(c.q,settById(c.q,sid)));c.log(c.o.name+"'s "+(a.label||"Army "+a.id)+" Pillages "+c.q.name+"'s "+settName(c.q,sid)+" ("+pillageWhen()+")");prowessEndTriggers(c,a);}},
  "Intercept Caravan":{tgt:"player",elig:(o,q)=>BST().ic[q.id]?"already intercepted":"",
    run:c=>{BST().ic[c.q.id]={by:String(c.o.id)};whyAdd(BST().ic[c.q.id],"on","Intercept Caravan by "+c.o.name);hitAdd(c.q,c.o,"Intercept Caravan",{x:["Trade Income goes to them "+tradeWhen(null)]});c.log(c.q.name+"'s Trade Income goes to "+c.o.name+" "+tradeWhen(null)+((DATA.rulesConst||{}).INTERCEPT_EXTORT_PER_CRAFT?" (none: Extort "+DATA.rulesConst.INTERCEPT_EXTORT_PER_CRAFT+" × Craft)":""));}},
  "Foster Rebellion":{tgt:"player",run:c=>{const fd=/gain Doubt \+(\d+)/.exec(String(((DATA.actions||{})["Foster Rebellion"]||{}).effect||""));if(fd){c.doubt(c.q,+fd[1],true);return;}   // Dec 24 2026 (designer): the Board Game's gives Doubt
    const rk=c.out==="Endorsed"?srcMatch(c.o.board,"foster_endorsed")[0]:null,n=rk?+rk.m[1]:10;
    const x={pid:String(c.q.id),by:String(c.o.id),n},what=n+"-Retinue Bandit Camp in "+c.q.name+"'s Outlaw Country"+(rk?" ("+rk.n+")":"");
    if(mapState().grid){const k=fosterPlace(x);if(k)hitAdd(c.q,c.o,"Foster Rebellion",{x:["Bandit Camp of "+n+" Retinues in your Outlaw Country"],k});c.log(c.o.name+" fosters rebellion: "+(k?what+" @ "+k:"no open Outlaw Country for "+c.q.name+" (no camp placed)"));}   // Dec 4 2026: at once
    else{BST().foster.push(x);c.log(c.o.name+" fosters rebellion: "+what+" (place it on the map)");}}},
  "Raze":{tgt:"player",hit:(c,obj,txt,sid)=>hitAdd(c.q,c.o,"Raze",{obj,x:[txt],k:(sid!=null&&(feelHoldHex(obj,c.q)||hitSett(c.q,settById(c.q,sid)).k))||""}),sub:(o,q)=>{const L=[],imm=srcHas(q.board,"immune_raze"),R=razeHoldings(q);
      R.filter(r=>r.k==="h").forEach(({x})=>L.push({v:"h:"+x.id,label:x.name+" · "+settName(q,x.sid)}));
      if(!imm)withBoard(q.board,()=>Object.keys(S.infra||{}).filter(infraOn).forEach(n=>L.push({v:"i:"+n,label:n+" (Infrastructure)"})));
      // the top-most Holding of a Ward under a Build Timer instead: it gains +N (Wonders can't be targeted)
      R.filter(r=>r.k==="bh").forEach(({x})=>L.push({v:"bh:"+x.id,label:x.name+" · Build Timer "+x.bt+" · "+settName(q,x.sid)}));
      Object.keys(q.board.itimer||{}).filter(n=>q.board.itimer[n]>0&&INFRA[n]&&!((q.board.idmg||{})[n]>0)).forEach(n=>L.push({v:"bi:"+n,label:n+" · Build Timer "+q.board.itimer[n]}));return L;},
    run:c=>{const [k,v]=[c.sub.slice(0,1),c.sub.slice(2)],b=c.q.board;
      if(k==="b"){const n=razeTimerPlus(),[t,id]=[c.sub[1],c.sub.slice(3)];
        if(t==="h"){const x=(b.placed||[]).find(y=>String(y.id)===id);if(x){x.bt+=n;AA.Raze.hit(c,x.name,"Build Timer +"+n+" → "+x.bt,x.sid);c.log(c.o.name+" razes "+c.q.name+"'s "+x.name+" build · "+settName(c.q,x.sid)+" (Build Timer +"+n+" → "+x.bt+")");}}
        else if((b.itimer||{})[id]>0){b.itimer[id]+=n;AA.Raze.hit(c,id,"Build Timer +"+n+" → "+b.itimer[id]);c.log(c.o.name+" razes "+c.q.name+"'s "+id+" build (Build Timer +"+n+" → "+b.itimer[id]+")");}}
      else if(k==="h"){const x=(b.placed||[]).find(y=>String(y.id)===v);if(x){AA.Raze.hit(c,x.name,"Damaged until Repaired",x.sid);x.dmg=razeTime(c.o);delete x.rep;x.dmgBy=dmgMark(Object.assign({by:c.o.name,pid:String(c.o.id)},razeMark(c.o)));c.log(c.o.name+" razes "+c.q.name+"'s "+x.name+" · "+settName(c.q,x.sid)+" (Damaged: inactive until Repaired)");}}
      else{AA.Raze.hit(c,v,"Damaged until Repaired");b.idmg=b.idmg||{};b.idmg[v]=razeTime(c.o);if(b.irep)delete b.irep[v];b.idmgBy=b.idmgBy||{};b.idmgBy[v]=dmgMark(Object.assign({by:c.o.name,pid:String(c.o.id)},razeMark(c.o)));c.log(c.o.name+" razes "+c.q.name+"'s "+v+" (Damaged: inactive until Repaired)");}
      const rx=facHit(b,"raze_extort");if(rx){const t=extortGold({b:c.o.board},{b},+rx[1],c.q.board.faction);c.log(c.q.name+" ("+c.q.board.faction+") extorts "+t.toLocaleString()+" from "+c.o.name);}}},
  // Dec 17 2026 (designer): a Settlement may be Destabilized more than once; in Winter the highest Cunning collects it, a tie the first (destPick)
  "Destabilize":{tgt:"player",sub:(o,q)=>(q.board.settlements||[]).map(st=>{const x=BST().dest[q.id+":"+st.id],w=x&&destPick(x);
      return {v:String(st.id),label:(st.name||st.tier)+" · tax "+settTax(q.board,st).toLocaleString()+(w?" · Destabilized by "+destWho(w):"")};}),
    run:c=>{const k=c.q.id+":"+c.sub,B=BST(),x=B.dest[k];hitAdd(c.q,c.o,"Destabilize",Object.assign(hitSett(c.q,settById(c.q,c.sub)),{x:["Tax Income goes to them next Winter"]}));
      if(x&&destClaims(x).length){{const y={by:String(c.o.id)};whyAdd(y,"on","Destabilize by "+c.o.name);x.alt=(x.alt||[]).concat([y]);}const w=destPick(x);c.log("Next Winter: "+settName(c.q,c.sub)+" is Destabilized more than once · highest Cunning collects (now "+destWho(w)+")");}
      else{B.dest[k]={by:String(c.o.id)};whyAdd(B.dest[k],"on","Destabilize by "+c.o.name);c.log("Next Winter: "+settName(c.q,c.sub)+"'s Tax Income goes to "+c.o.name);}}},
  // Sabotage: a player's Army, or (no player target) a Bandit Army — "b:<camp hex>"; its Extort comes out of that camp's treasury
  "Sabotage":{tgt:"player",opt:true,optLabel:"a Bandit Army",subNone:o=>banditArmyKeys().map(k=>({v:"b:"+k,label:"Bandit Army @ "+k+" ("+(+mapState().camps[k].n)+" Retinues)"})),
    sub:(o,q)=>{const M=mapState(),L=[];Object.keys(M.cells).forEach(k=>{const x=M.cells[k];if(x.type!=="Army"||String(x.player)!==String(q.id)||x.blocked)return;const a=cellArmy(k).a;if(a&&a.blocked)return;L.push({v:"c:"+k,label:(a?(a.label||"Army "+a.id):"Army")+" @ "+k});});
      (q.board.armies||[]).filter(a=>armyInside(q,a)&&!a.blocked).forEach(a=>L.push({v:"a:"+a.id,label:(a.label||"Army "+a.id)+" (inside "+(armyInside(q,a).s.name||armyInside(q,a).s.tier)+")"}));return L;},
    run:c=>{const k=c.sub.slice(2);if(c.sub[0]==="b"){const cp=mapState().camps[k];if(cp){whyAdd(cp,"blocked","Sabotage by "+c.o.name);cp.blocked=true;cp.blockedT=tTurn();c.log(c.o.name+" sabotages the Bandit Army @ "+k+": it gains Blocked");}return;}
      {const a=c.sub[0]==="c"?cellArmy(k).a:(c.q.board.armies||[]).find(y=>String(y.id)===k);hitAdd(c.q,c.o,"Sabotage",{obj:a?a.label||"Army "+a.id:"Army",x:["Blocked"],k:c.sub[0]==="c"?k:a?armyHex(c.q,a):""});}
      if(c.sub[0]==="c"){const x=mapState().cells[k];if(x){whyAdd(x,"blocked","Sabotage by "+c.o.name);x.blocked=true;x.blockedT=tTurn();}}else{const a=(c.q.board.armies||[]).find(y=>String(y.id)===k);if(a){whyAdd(a,"blocked","Sabotage by "+c.o.name);a.blocked=true;a.blockedT=tTurn();}}
      c.log(c.o.name+" sabotages "+c.q.name+"'s Army: it gains Blocked");}},
  "Hold Rites":{tgt:"none",run:c=>{addFaith(c.o.board,2);c.log(c.o.name+": Faith +2 (Hold Rites)");}},   // Dec 6 2026 (designer): the default Piety action
  "Spread Truth":{tgt:"none",run:c=>D.players.forEach(q=>{if(sameP(q,c.o))return;if(alliedP(c.o,q))c.faith(q,1);else c.doubt(q,1,false);})},
  "Send Missionaries":{tgt:"player+alliance",run:c=>{const d=diplo(),mine=d.member[topSuz(c.o.id)];
      const inside=c.al?c.al===mine:(c.q&&sameAlliance(String(c.o.id),String(c.q.id)));
      if(inside)D.players.forEach(q=>{if(!sameP(q,c.o)&&alliedP(c.o,q))c.faith(q,2);});
      else (c.al?allyGroup(c.al):[c.q]).forEach(q=>c.doubt(q,2,true));}},
  "Tithe":{tgt:"player",run:c=>{const m=/Extort (\d+)%/i.exec(((DATA.actions||{}).Tithe||{}).effect||""),pct=m?+m[1]:0,amt=Math.floor(Math.max(0,+c.q.board.treasury||0)*pct/100/100)*100,
      t=extortGold({b:c.q.board},{b:c.o.board},amt,"Tithe");c.log(c.o.name+" tithes "+t.toLocaleString()+" from "+c.q.name);}},
  "Convert":{tgt:"player",elig:(o,q)=>convertWhyNot(o,q),
    run:c=>{const r=convertStart(c.o,c.q);if(r.err){c.flag("Convert: "+r.err+" — no effect");return;}hitAdd(c.q,c.o,"Convert",Object.assign(hitSett(c.q,r.st),{x:["Convert Timer "+r.n]}));
      c.log(c.o.name+" begins to Convert "+c.q.name+"'s "+(r.st.name||r.st.tier)+" · Convert Timer "+r.n);}},
  "Sacred War":{tgt:"player",elig:(o,q)=>AA["Declare War"].elig(o,q)||(swOneOnly(o)&&swDeclared(o).length?"already on a Sacred War":""),
    run:c=>{const x=topPair(c.o,c.q);hitAdd(c.q,c.o,"Sacred War");if(x){x.war=true;x.sacredWar=true;x.swBy=String(c.o.id);x.trade=false;}c.log(c.o.name+" and "+c.q.name+" are At War (Sacred War); their treaties end");warOnFac(c);
      warThenAct(c,"Sacred War");}},
  "Improve":{tgt:"none",sub:o=>improveOpts(o),run:c=>runImprove(c)},
  "Build":{tgt:"none",sub:o=>buildOpts(o),place:(o,sub)=>buildPlaces(o,sub),run:c=>runBuild(c)},
  "Settle":{tgt:"none",run:c=>runSettle(c)},
  "Expand":{tgt:"none",gate:o=>expandEraWhy(),sub:o=>expandOpts(o),run:c=>runExpand(c)},
  "Repair":{tgt:"none",sub:o=>repairOpts(o),run:c=>runRepair(c)},
  "Expedite":{tgt:"none",gate:o=>expediteWhy(o),run:c=>{const T=buildTimersOf(c.o)[0];if(!T){c.flag("Expedite: no active Build Timer");return;}
    const n=+((/by (\d+)/i.exec(((DATA.actions||{}).Expedite||{}).effect||"")||[])[1])||1;c.log(c.o.name+" expedites: "+cutBuildTimer(T.ref,n));endorsedBT(c,"Expedite",T.ref);}},
  "Sign Treaty":{tgt:"player",run:c=>c.flag("Agree a treaty with "+c.q.name+", then set it in the Diplomacy panel (Realm)")},
  "Negotiate":{tgt:"player",run:c=>c.flag("Agree terms with "+c.q.name+" and apply them by hand")},
  "End Treaty":{tgt:"player",elig:(o,q)=>{const x=effPair(o.id,q.id);return x.sacredWar?"Sacred War":!x.trade?"no Trade Agreement":x.truce>0?"truce "+x.truce:"";},
    sub:(o,q)=>{const x=effPair(o.id,q.id),L=[];if(x.trade)L.push({v:"trade",label:"Trade Agreement"});return L;},
    run:c=>{const x=topPair(c.o,c.q);if(!x)return;if(c.sub==="trade"){x.trade=false;hitAdd(c.q,c.o,"End Treaty",{obj:"Trade Agreement"});c.log("Trade Agreement with "+c.q.name+" ends");}}},
};
// Muster (Prowess): Raise a new Army in a Settlement you Control, or Reinforce one; the Muster Timer then runs on the Army card
function musterOpts(o){const b=o.board,L=[],mx=EQ.army_max||25,cap=withBoard(b,()=>eraCap("armies")),n=(b.armies||[]).length;
  const shut=x=>!!x&&!!RC.SIEGE_NO_MUSTER&&!srcHas(b,"muster_besieged"),ai=aiOn(o);   // Dec 25 2026: no Muster inside a Settlement under Siege (an AI seat isn't offered it)
  (b.armies||[]).forEach(a=>{if(ai&&(shut(armyHeld(o,a))||armyBlocked(o,a)))return;const room=Math.max(0,mx-(a.count||0)),nm=a.label||("Army "+a.id),m=a.muster;if(!(room>0)||(musterFull()&&m&&m.n>0))return;
    if(m&&m.n>0){const lim=musterLimit(o,a).lim;L.push({v:"r:"+a.id,label:"Reinforce "+nm+" — hurry its Muster (+"+Math.min(lim,m.n,room)+" now · Muster Timer "+m.t+" → "+Math.max(0,m.t-1)+")"});}
    else L.push({v:"r:"+a.id,label:"Reinforce "+nm+" (+"+Math.min(room,MUSTER_DEFAULT)+")"});});
  // Raise: one option per Settlement (Dec 31 2026, designer: not a Hamlet, which isn't one) × Retinue type unlocked; it pays that Retinue's Supply (+ every "Supply +X") up front
  const one=oneRet(b),rets=one?[one]:withBoard(b,()=>[...armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned).retinues]).filter(r=>EQ.retinues[r]),tr=+b.treasury||0;
  (b.settlements||[]).filter(s=>!settUnbuilt(s)&&s.tier!=="Hamlet").forEach(s=>{const occ=armiesInside(o,s).length,bs=shut(settBesieged(o,s.id));if(ai&&bs)return;
    rets.forEach(r=>{const g=raiseCost(b,r);
      L.push({v:"n:"+s.id+":"+r,dis:g>tr,label:"Raise "+r+" in "+(s.name||s.tier)+" · pay "+g.toLocaleString()+(g>tr?" (can't pay)":"")+(occ?" · occupied":"")+(bs?" · ⚑ under Siege":"")+(cap!=null&&n>=cap?" · ⚑ "+n+"/"+cap+" Armies":"")});});});
  return L;}
// ---- the Muster card (Dec 31 2026, designer): dropdowns for the Army, Settlement, Retinue type and equipment instead of a button per
// combination, with the Muster Limit and Timer of the place picked. They only write the option's own value (musterOpts), and the
// equipment as d.place (JSON); with one Retinue type and one set of equipment for all Armies those two are shown, not picked
function musterPart(v){const m=/^n:([^:]+):(.+)$/.exec(String(v||""));return m?{sid:m[1],ret:m[2]}:{aid:String(v||"").slice(2)};}
// the option to start on: the Settlement asked for (else a free one, not under Siege), with the Retinue type asked for if it can be paid
function musterPick(L,want){want=want||{};const N=L.filter(x=>x.v.startsWith("n:")&&!x.dis),z=x=>musterPart(x.v),rank=x=>(want.sid!=null&&z(x).sid!==String(want.sid)?8:0)+(/· under Siege|⚑ under Siege/.test(x.label)?4:0)+(/· occupied/.test(x.label)?2:0)+(want.ret&&z(x).ret!==want.ret?1:0);
  return (N.slice().sort((a,b)=>rank(a)-rank(b))[0]||{v:""}).v;}
const KIT0={weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None"};
function musterKit(d,b){const k=Object.assign({},KIT0,d.kit||(b&&kitInUse(b))||{});delete k.retinue;return k;}   // to start with: the equipment already in use
// the equipment a new Army can carry: the Force card's own rules (loadoutFields), without the options still locked
function musterSlots(b,kit){if(RC.ONE_RETINUE||SG)return [];return withBoard(b,()=>{const u=armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned);u.mods=u.mods.concat(facCombat(b));
  const T=(it,n)=>tierOK(it.tier,u.wTiers)||!!(u.anyTier&&u.anyTier.has(n)),ks=(o,f)=>Object.keys(o).filter(n=>f(o[n],n)).map(n=>({v:n==="null"?"None":n,t:n==="null"?"None":n})),L=[],st=unlockedShieldTiers(u);
  const add=(k,label,opts,get,set)=>{let c=get();if(!opts.some(x=>x.v===c)){c=(opts[0]||{v:"None"}).v;set(c);}L.push({k,label,opts,cur:c});};
  add("weapon","Main",ks(EQ.weapons,(it,n)=>T(it,n)&&reqMet(it,u)&&weaponUnlockMet(n,u)&&lanceOnlyOK(n,u,true)),()=>kit.weapon,v=>{kit.weapon=v;});fixWeaponNotes(kit);
  add("shield","Shield",ks(EQ.shields,(it,n)=>n==="null"||n==="None"||(u.shields&&(it.tier==null||st.has(it.tier)||(u.anyTier&&u.anyTier.has(n)))&&!(n==="Tower Shield"&&weaponForbids(kit.weapon,"tower")))),()=>kit.shield,v=>{kit.shield=v;});
  add("second","Secondary",secondaryOptions(kit,u).filter(x=>x.ok).map(x=>({v:x.v,t:x.t})),()=>secondaryValue(kit),v=>setSecondary(kit,v));
  if(u.mods.some(m=>m.tok==="Advanced Ranger"))add("ranged2","Second Ranged",[{v:"None",t:"None"}].concat(ks(EQ.ranged,(it,n)=>!(it.tags||[]).includes("One-Shot")&&n!=="None"&&u.rangedUnl.has(n)&&reqMet(it,u))),()=>kit.ranged2||"None",v=>{kit.ranged2=v;});else delete kit.ranged2;
  add("armor","Armor",ks(EQ.armors,(it,n)=>u.armors.has(n)||n==="Cloth"),()=>kit.armor,v=>{kit.armor=v;});
  return L;});}
// the Muster Limit where that Army would stand and the Timer it would get; now = Retinues gained at once ("When you Muster, …")
function musterSee(o,part){const mx=EQ.army_max||25,b=o.board,a=part.aid!=null?(b.armies||[]).find(x=>String(x.id)===String(part.aid)):{id:"new",sid:(settById(o,part.sid)||{}).id,count:0};if(!a)return null;
  const L=musterLimit(o,a),room=Math.max(0,mx-(+a.count||0));if(musterFull())return {full:true,to:mx,lim:L.lim,t:1,paused:L.paused,src:L.src,now:0};
  const on=a.muster&&a.muster.n>0;let n=on?a.muster.n:Math.min(MUSTER_DEFAULT,room),now=0;const step=()=>{const g=Math.min(L.lim,n,room-now);n-=g;now+=g;};
  if(on)step();const rush=srcMatch(b,"muster_rush");rush.forEach(step);return {lim:L.lim,src:L.src,paused:L.paused,t:n>0&&L.lim?Math.ceil(n/L.lim):0,left:n,now,by:rush.map(x=>x.n)};}
function musterSeeTxt(x,short){if(!x)return "";const w=x.paused.length?" (under Siege)":"",m=short?"":"Muster ";if(x.full)return x.lim?(short?"":"Musters to "+x.to+" · ")+m+"Timer "+x.t:m+"Timer paused"+w;
  return x.lim?m+"Limit "+x.lim+" · "+m+"Timer "+x.t:"no Muster Limit in Reach"+w;}
function musterHTML(E,d,subs){const o=E.owner,b=o.board,id=E.id;if(!subs.length)return '<div class="note">nothing eligible</div>';
  const N=subs.filter(x=>x.v.startsWith("n:")),Rf=subs.filter(x=>x.v.startsWith("r:")),pt=musterPart(d.sub),nw=pt.aid==null,mx=EQ.army_max||25,one=oneRet(b);
  const sel=(k,label,L,cur)=>'<label class="fld"><span>'+esc(label)+'</span><select data-do="pfmu" data-who="'+o.id+'" data-pf="'+esc(id)+'|'+k+'">'+L.map(x=>'<option value="'+esc(x.v)+'"'+(String(x.v)===String(cur)?' selected':'')+(x.dis?' disabled':'')+'>'+esc(x.t)+'</option>').join("")+'</select></label>',
    say=(label,t)=>'<div class="fld"><span>'+esc(label)+'</span><b>'+esc(t)+'</b></div>';
  let h='<div class="pf-mu">'+sel("force","Army",(N.length?[{v:"n",t:"Raise a new Army",dis:!N.some(x=>!x.dis)}]:[]).concat(Rf.map(x=>{const a=(b.armies||[]).find(z=>"r:"+z.id===x.v)||{};
    return {v:x.v,dis:x.dis,t:"Reinforce "+(a.label||("Army "+a.id))+" · "+(a.count||0)+"/"+mx+(a.muster&&a.muster.n>0?" · hurry its Muster":"")};})),nw?"n":d.sub);
  if(nw){const sids=[...new Set(N.map(x=>musterPart(x.v).sid))],at=sid=>N.filter(x=>musterPart(x.v).sid===sid),cost=r=>raiseCost(b,r),rets=at(pt.sid).map(x=>({r:musterPart(x.v).ret,dis:x.dis})),same=new Set(rets.map(x=>cost(x.r))).size<2;
    h+=sel("sett","Settlement",sids.map(sid=>{const s=settById(o,sid)||{},l=(at(sid)[0]||{}).label||"";
      return {v:sid,dis:!at(sid).some(x=>!x.dis),t:(s.name||s.tier)+(s.name?" · "+s.tier:"")+" · "+musterSeeTxt(musterSee(o,{sid}),true)+(/· occupied/.test(l)?" · occupied":"")};}),pt.sid);
    h+=one?say("Retinue",one):sel("ret","Retinue",rets.map(x=>({v:x.r,dis:x.dis,t:x.r+(same?"":" · pay "+cost(x.r).toLocaleString())+(x.dis?" (can't pay)":"")})),pt.ret);
    const kit=musterKit(d,b),SL=musterSlots(b,kit);
    if(SL.length){h+=SL.map(x=>sel(x.k,x.label,x.opts,x.cur)).join("");d.place=JSON.stringify(kit);}
    else{const g=garrisonGear(b);if(!SG)h+=say("Equipment",[g.weapon,g.weapon2h,g.ranged,g.ranged2,g.armor,g.shield].filter(x=>x&&x!=="None").join(", "));delete d.place;}}
  else delete d.place;
  h+='</div>';const x=musterSee(o,pt),fl=[];
  if(x)h+='<div class="pf-mul"><b>'+esc(musterSeeTxt(x))+'</b>'+(x.src.length&&!x.full?' <span class="note">'+esc(x.src.join(" · "))+'</span>':'')+(x.now?' · +'+x.now+' at once'+(x.by.length?' ('+esc(x.by.join(", "))+')':''):'')+(nw?' · pay <b>'+raiseCost(b,pt.ret).toLocaleString()+'</b>':'')+'</div>';
  const l=(subs.find(z=>z.v===d.sub)||{}).label||"",cap=/⚑ (\d+\/\d+ Armies)/.exec(l);if(cap)fl.push(cap[1]);if(/⚑ under Siege/.test(l))fl.push("under Siege");if(/· occupied/.test(l))fl.push("occupied");
  return h+(fl.length?'<div class="why">⚑ '+esc(fl.join(" · "))+'</div>':'');}
function runMuster(c){const o=c.o,b=o.board,k=c.sub.slice(0,1),v=c.sub.slice(2),mx=EQ.army_max||25;let a=null;b.armies=b.armies||[];
  if(k==="n"){const [sid,rq]=v.split(":"),rn=rq&&EQ.retinues[rq]?rq:"Levy",L=EQ.retinues[rn]||{},s=settById(o,sid),id=b.armies.reduce((m,x)=>Math.max(m,+x.id||0),0)+1;
    const g=raiseCost(b,rn);if(g>(+b.treasury||0)){c.flag("Muster: can't pay "+g.toLocaleString()+" to raise "+rn);return;}
    a={id,label:"",upkeep:L.cost||0,retinue:rn,count:0,endurance:L.endurance||0,fatigue:0,weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None",strained:false,blunder:false,open:true,paidSupply:g};
    if(!RC.ONE_RETINUE&&!SG&&!aiOn(o)&&kitInUse(b)){const z=musterKit({},b);musterSlots(b,z);Object.assign(a,z);}   // raised without the Muster card
    if(!RC.ONE_RETINUE&&/^\{/.test(c.place||""))try{const z=JSON.parse(c.place);KIT_KEYS.forEach(x=>{if(typeof z[x]==="string")a[x]=z[x];else if(x==="b2h")delete a[x];if(x==="b2h"&&z[x])a[x]=z[x];});}catch(e){}   // the equipment picked on the Muster card
    if(g)tGold(b,-g,"Muster: raise "+rn);
    if(s)a.sid=s.id;b.armies.push(a);shareKit(b,garrisonGear(b));c.log(o.name+" raises Army "+id+" ("+rn+") in "+(s?(s.name||s.tier):"?")+(g?" · pays "+g.toLocaleString():""));
    const cap=withBoard(b,()=>eraCap("armies"));if(cap!=null&&b.armies.length>cap)c.flag("Armies "+b.armies.length+" / "+cap+" allowed in "+currentEra());
    if(s&&armiesInside(o,s).length>1)c.flag((s.name||s.tier)+": more than one Army inside");}
  else{a=b.armies.find(x=>String(x.id)===v);if(blockedFails(c,a,"Muster"))return;}
  if(!a){c.flag("Muster: Army not found");return;}
  // Dec 10 2026 (designer): "A Mustered Army (Raised or Reinforced) is restored to full Endurance" (Muster action text)
  if(endMax(a)<Infinity)a.endurance=endMax(a);
  // Reinforce of an Army already mustering: hurry it (Muster Timer -1, gains up to the combined muster limit now) instead of a new Muster
  if(musterFull()){if(!(a.muster&&a.muster.n>0))delete a.muster;whyAdd(a,"muster","Muster by "+o.name);a.muster={n:Math.max(0,mx-(a.count||0)),t:1};c.log((a.label||("Army "+a.id))+": Muster to "+mx+" · Muster Timer 1"+(musterLimit(o,a).lim?"":" · paused: not in the Reach of a Settlement free of a Siege"));}
  else if(k==="r"&&a.muster&&a.muster.n>0){const t0=a.muster.t,x=musterStep(o,a);c.log((a.label||("Army "+a.id))+": Muster hurried · Muster Timer "+t0+" → "+((a.muster||{}).t||0)+(x?" · "+x:""));}
  else{const L=musterLimit(o,a),n=Math.min(MUSTER_DEFAULT,Math.max(0,mx-(a.count||0)));if(!(a.muster&&a.muster.n>0))delete a.muster;whyAdd(a,"muster","Muster by "+o.name);a.muster={n,t:L.lim?Math.ceil(n/L.lim):0};
    c.log((a.label||("Army "+a.id))+": Muster "+n+" · Muster Timer "+a.muster.t+(L.lim?" (limit "+L.lim+")":" · no muster limit in reach"));}
  srcMatch(b,"muster_rush").forEach(h=>{if(!(a.muster&&a.muster.n>0))return;const x=musterStep(o,a);if(x)c.log(h.n+": "+x);});
  if(!canMuster(b))c.flag("Mustering without an active Muster Field");
  prowessEndTriggers(c,a);}
// Build: every Holding you may legally start now (pLegal: Scope, Standing, Mastery Chain line or Root, infrastructure_req, Raw
// Material in Reach), with the Settlement it would go to (smartSid); or place it by hand (pending flag)
// an option's price on its label, and greyed out once the game is on and the Treasury can't pay it (a no-cost Industry effect frees it)
function costTag(o,act,v){const g=buildCostOf(o,act,v);if(g==null)return {txt:"",poor:false};const free=SM(o.board,"no_envoy_cost").some(x=>x.m[1].toLowerCase()==="industry");
  const poor=gameStarted()&&!free&&g>0&&g>(+o.board.treasury||0);return {txt:g.toLocaleString()+" gold"+(poor?" (can't pay)":""),poor};}
// what a Holding / Infrastructure / Wonder does, for the pickers (its data text; short = trimmed for an option label)
function fxFull(n){return String((R[n]&&R[n].innate_raw)||(INFRA[n]&&INFRA[n].effect_raw)||(WON[n]&&WON[n].effect_raw)||"");}
function fxShort(n,max){const t=fxFull(n);max=max||44;return t.length>max?t.slice(0,max-1).replace(/[\s;,]+\S*$/,"")+"…":t;}
// why no Settlement (or Settlement sid) takes Holding n now: its parent is still being built, is Damaged or already carries another
// Holding, or there's none here; a Root: no free Ward, or what keeps it out of the free one. Inside withBoard
function noRoomWhy(n,sid){const T=S.settlements.filter(s=>sid!=null?s.id===sid:!settUnbuilt(s));
  if(needsChain(n)){const el=effList(n),idle=[],full=[];
    T.forEach(s=>{const occ=occupants(s.id),ex=exemptionsOf(occ);occ.filter(o=>el.includes(o.name)).forEach(o=>{const r=occ.find(x=>ex.hostOf[x.id]===o.name);
      if(o.bt>0)idle.push(o.name+" is still being built");else if(r)full.push([o.name,r.name]);else if(o.dmg>0&&!o.rep)idle.push(o.name+" is Damaged");});});
    if(idle.length)return idle[0];const A=[...new Set(full.map(x=>x[0]))];
    return full.length===1?A[0]+" already carries "+full[0][1]:A.length===1?"every "+A[0]+" already carries a Holding":A.length?A.slice(0,-1).join(", ")+" and "+A[A.length-1]+" already carry Holdings":"no "+el.join(" / ")+(sid!=null?" here":" to build on");}
  const F=T.filter(s=>(sid!=null||settTier(s.id)!=="Hamlet"||autoHamlet(n))&&wardUse(s.id).free>0);if(!F.length)return "no free Ward";
  const c=F.map(s=>canPlace(n,s.id)).find(x=>!x.ok);return !c||F.some(s=>canPlace(n,s.id).ok)?"resource not in Reach":/^one /.test(c.why)?c.why:"can't take it";}
function buildOpts(o){return withBoard(o.board,()=>{const ctx=legalCtx(),L=[],gs=gameStarted(),PS=planSteps(S),sn=id=>{const s=S.settlements.find(x=>x.id===id);return s?(s.name||s.tier):"no free Ward";};
  NAMES.forEach(n=>{const r=R[n]||{};
    const pl=PS.get(n),pr=pl?pl.rank:1e3,amb=pl?pl.goal:"",src=r.root?(rawRes(n)?"Raw Material":"Root"):"";   // a plan step carries its goal (amb: pfChip outlines it and names the goal)
    const lab=x=>[n,fxShort(n),src,x].filter(Boolean).join(" · ");
    if(!pLegal(n,null,ctx)){const miss=pReqMiss(n,null,ctx);if(miss)L.push({v:"b:"+n,root:!!r.root,pr,amb,dis:true,label:lab("requires "+miss)});return;}
    const sd=smartSid(n,ctx),ct=costTag(o,"Build","b:"+n);L.push({v:"b:"+n,root:!!r.root,pr,amb,full:sd==null,dis:(gs&&sd==null)||ct.poor,label:lab([ct.txt,sd==null?noRoomWhy(n):""].filter(Boolean).join(" · "))});});
  L.sort((a,b)=>a.dis-b.dis||a.pr-b.pr||a.root-b.root);
  L.push({v:"hand",label:"place it by hand"});return L;});}
// Build target choices for one Holding (sub "b:<name>"): every built Settlement; the auto-placement target first and preselected
function buildPlaces(o,sub){if(!/^b:/.test(sub||""))return null;const n=sub.slice(2);if(!R[n])return null;return withBoard(o.board,()=>{const ctx=legalCtx(),auto=smartSid(n,ctx),ef=effSpot(n);
  return (facRide(n)?[{v:"faction",auto:auto==="faction",dis:false,label:FAC_TERM+" · ⚡ efficient"+(auto==="faction"?" · auto":"")}]:[]).concat(S.settlements.filter(s=>!settUnbuilt(s)).map(s=>{const c=canPlace(n,s.id),raw=rawOK(n,s.id,ctx),ok=c.ok&&raw,fr=wardUse(s.id).free;
    return {v:String(s.id),auto:s.id===auto,dis:!ok,label:(s.name||s.tier)+" · "+s.tier+" · "+fr+" free"+(s.id===ef?" · \u26a1 efficient":"")+(s.id===auto?" · auto":"")+(ok?"":" — "+(c.ok?"resource not in Reach":noRoomWhy(n,s.id)))};}))
    .sort((a,b)=>b.auto-a.auto||a.dis-b.dis);});}
// where a Build goes: the chosen Settlement if it can take it (or the Faction), else the auto placement; null = nowhere (noRoomWhy)
function buildTarget(o,sub,place){const b=o.board,n=String(sub||"").slice(2);
  const pl=place==="faction"?(withBoard(b,()=>facRide(n))?"faction":null):place!=null&&place!==""?withBoard(b,()=>{const s=S.settlements.find(x=>String(x.id)===String(place));return s&&canPlace(n,s.id).ok?s.id:null;}):null;
  return pl!=null?pl:withBoard(b,()=>smartSid(n));}
function runBuild(c){const b=c.o.board;if(c.sub==="hand"){c.pend("no Holding placed yet");return;}
  const n=c.sub.slice(2),blk=withBoard(b,()=>scopeBlock(n,null));if(blk){c.flag(blk);return;}
  const sd0=buildTarget(c.o,c.sub,c.place);if(sd0==null&&gameStarted()){c.flag("Build: "+n+" not built — "+withBoard(b,()=>noRoomWhy(n)));return;}
  const r=withBoard(b,()=>placeHolding(n,null,sd0)),st=r.target!=null?settById(c.o,r.target):null;
  c.log(c.o.name+" builds "+n+(st?" in "+(st.name||st.tier):" — no eligible free Ward, Unplaced")+(r.np.bt>0?" · Build Timer "+r.np.bt:"")+(r.host?" (with "+r.host+")":""));
  endorsedBT(c,"Build",r.np&&r.np.bt>0?{kind:"placed",pid:String(c.o.id),id:String(r.np.id)}:null);}
// Endorsed "Build Timer -X" (Dec 19 2026, designer): the Build Timer this action just set, X lower; at 0 it completes now
function endorsedBT(c,act,ref){if(c.out!=="Endorsed"||!ref)return;const A=(DATA.actions||{})[act]||{},m=/Build Timer\s*[-\u2212](\d+)/i.exec(String(A.endorsed||((EOUT.Industry||{}).endorsed)||""));if(!m)return;
  const r=cutBuildTimer(ref,+m[1]);if(r)c.log(c.o.name+" (Endorsed): "+r);}
function improveOpts(o){return withBoard(o.board,()=>{const L=[],PS=planSteps(S),pl=n=>{const p=PS.get(n);return p?{pr:p.rank,amb:p.goal}:{pr:1e3,amb:""};};
  Object.keys(INFRA).filter(n=>iAvail("infra",n)).forEach(n=>{const p=pl(n),ct=costTag(o,"Improve","i:"+n);L.push({v:"i:"+n,pr:p.pr,amb:p.amb,dis:ct.poor,label:n+" · "+fxShort(n)+" · "+INFRA[n].tier+" · "+ct.txt+(INFRA[n].upkeep?" · Upkeep "+(+INFRA[n].upkeep*infraMult(S)).toLocaleString():"")+" · Build Timer "+infraBuildTime(n)});});
  {const wb=wonderBuilding(S);Object.keys(WON).filter(n=>iAvail("wonder",n)).forEach(n=>{const p=pl(n),ct=costTag(o,"Improve","w:"+n);L.push({v:"w:"+n,wb,pr:p.pr,amb:p.amb,dis:ct.poor||undefined,label:n+" · "+fxShort(n)+" · Wonder · "+ct.txt+" · Build Timer "+infraBuildTime(n)+(wb?" · ⚑ "+wb+" still building":"")});});}
  L.sort((a,b)=>a.pr-b.pr);   // plan steps first, by goal priority
  L.push({v:"hand",label:"by hand"});return L;});}
// Expand: a Settlement up one tier (Village → Town → City → Metropolis), Era and Standing limits shown as flags
function expandOpts(o){return withBoard(o.board,()=>{const L=[];
  S.settlements.forEach(s=>{if(s.up||settUnbuilt(s))return;const nt=nextTier(s.tier);if(!nt)return;
    if(nt==="Metropolis"&&!s.capital)return;
    if(nt==="Metropolis"){const w=metroWhy(s.id);if(w){L.push({v:"x:"+s.id,dis:true,req:true,label:(s.name||s.tier)+" → "+nt+" · requires Sovereign Industry"});return;}}
    const ea=eraAllows(nt,s.id)||{ok:true};
    const ct=costTag(o,"Expand","x:"+s.id);L.push({v:"x:"+s.id,dis:ct.poor,label:(s.name||s.tier)+" → "+nt+" · "+ct.txt+" · Build Timer "+settBuildTime(nt)+(ea.ok?"":" · ⚑ "+ea.why)});});
  L.push({v:"hand",label:"by hand"});return L;});}
// Dec 5 2026 (designer): no Expand before Ascension (ERAS Ascension "unlocks": "May Declare War and Expand")
function expandEraWhy(){return !gameStarted()||RC.ERA_REWORK||aiEraAllows("Expand")?"":"Expand: not before Ascension";}   // ERA_REWORK: no Expand lock
function runExpand(c){const o=c.o,b=o.board,v=c.sub.slice(2);{const w=expandEraWhy();if(w){c.flag(w+" — not expanded");return;}}
  if(c.sub==="hand"||!c.sub){c.pend("no Settlement expanded yet");return;}
  const s=settById(o,v);if(!s){c.flag("Expand: Settlement not found");return;}const nt=nextTier(s.tier);if(!nt){c.flag("Expand: "+(s.name||s.tier)+" is already a Metropolis");return;}
  if(nt==="Metropolis"){const w=withBoard(b,()=>metroWhy(s.id));if(w){c.flag("Expand: "+w+" — not expanded");return;}}
  const ea=withBoard(b,()=>eraAllows(nt,s.id))||{ok:true};if(!ea.ok)c.flag("Expand: "+ea.why);
  withBoard(b,()=>settExpand(o,s,nt));c.log(o.name+" expands "+(s.name||s.tier)+" → "+nt+(s.bt>0?" · Build Timer "+s.bt:""));
  endorsedBT(c,"Expand",s.bt>0?{kind:"settlement",pid:String(o.id),id:String(s.id)}:null);}
function runImprove(c){const o=c.o,b=o.board,k=c.sub.slice(0,1),v=c.sub.slice(2);if(c.sub==="hand"){c.pend("no Infrastructure placed yet");return;}
  const blk=withBoard(b,()=>scopeBlock(v,null));if(blk){c.flag(blk);return;}
  {const wb=k==="w"?wonderBuilding(b,v):null;if(wb)c.flag(o.name+": "+wb+" is still building — one Wonder at a time");}
  srcMatch(b,"faith_first_improve").forEach(x=>{if(b.firstImprove)return;b.firstImprove=tTurn();addFaith(b,+x.m[1]);c.log(o.name+": Faith +"+x.m[1]+" ("+x.n+", first Improve)");});
  const t=withBoard(b,()=>{(k==="w"?S.wonders:S.infra)[v]=1;itm();const t=gameStarted()?infraBuildTime(v):0;if(t>0)S.itimer[v]=t;wonderStart(v,t);return t;});
  c.log(o.name+" builds "+v+(t>0?" · Build Timer "+t:""));
  endorsedBT(c,"Improve",t>0?{kind:"infra",pid:String(o.id),name:v}:null);
  D.players.forEach(q=>{const h=facHit(q.board,"build_edict");if(h&&h[1]===v&&!sameP(q,o))c.flag(q.name+" ("+q.board.faction+"): must "+h[2]+" "+o.name+"'s "+v+" as an Edict");});}
function runSettle(c){const o=c.o,b=o.board;b.settlements=b.settlements||[];const s={id:nextId(b.settlements),tier:"Village",stl:String(o.id)};nameSett(o,s);   // stl: who Settled it, kept through every capture
  const t=withBoard(b,()=>gameStarted()?settBuildTime("Village"):0);if(t>0){whyAdd(s,"bt","Settle by "+o.name);s.bt=t;}b.settlements.push(s);
  c.log(o.name+" settles a new Village"+(s.name?" — "+s.name:"")+(t>0?" · Build Timer "+t:""));endorsedBT(c,"Settle",t>0?{kind:"settlement",pid:String(o.id),id:String(s.id)}:null);c.flag("Place the Village on the map (Map ▸ 📍 place "+(s.name||"Village")+")");
  const cap=withBoard(b,()=>eraCap("max_settlements")),n=settCount(b);if(cap!=null&&n>cap)c.flag("Settlements "+n+" / "+cap+" allowed in "+currentEra());}
// Expedite (Industry): only when no other Industry action can be performed — no gold for it, or nothing to Build, Improve, Repair,
// Expand or Settle — and some Build Timer is running. Returns why not, or "".
function industryOpen(o){const E={owner:o,dom:"Industry"},ok=a=>!!(DATA.actions||{})[a]&&!pfHardFlags(E,a,null).length,b=o.board;
  const has={Build:()=>buildOpts(o).some(x=>x.v!=="hand"&&!x.dis),Improve:()=>improveOpts(o).some(x=>x.v!=="hand"&&!x.wb),Repair:()=>repairOpts(o).length>0,
    Expand:()=>expandOpts(o).some(x=>x.v!=="hand"&&!x.req&&!/\u2691/.test(x.label)),
    Settle:()=>{const cap=withBoard(b,()=>eraCap("max_settlements"));return (cap==null||settCount(b)<cap)&&aiHasSettleSite(o);}};
  return Object.keys(has).filter(a=>ok(a)&&has[a]());}
function expediteWhy(o){if(!buildTimersOf(o).length)return "no active Build Timer";const L=industryOpen(o);return L.length?"other Industry actions open ("+L.join(", ")+")":"";}
// Repair: a Damaged piece stays inactive until Repaired; Repair sets its Repair Timer, which then counts down
function repairOpts(o){const b=o.board,L=[];
  (b.placed||[]).filter(q=>q.dmg>0&&!q.rep).forEach(q=>L.push({v:"h:"+q.id,label:q.name+" · "+settName(o,q.sid)}));
  Object.keys(b.idmg||{}).filter(n=>b.idmg[n]>0&&!(b.irep||{})[n]).forEach(n=>L.push({v:"i:"+n,label:n+" (Infrastructure)"}));return L;}
function runRepair(c){const b=c.o.board,k=c.sub.slice(0,1),v=c.sub.slice(2),
    by=(k==="h"?((b.placed||[]).find(x=>String(x.id)===v)||{}).dmgBy:(b.idmgBy||{})[v])||{},base=+by.rt||REPAIR_T,rt=repairTime(b,base),   // Razed by a Syndicate Hub's owner: its Repair Timer
   
    note=rt.t>0?": Repair Timer "+rt.t:": Restored (Repair Timer 0)",why=rt.mod||by.rt?" ("+base+(by.rt?" "+by.rtSrc:"")+(rt.mod?" "+rt.src.join(", "):"")+")":"";
  if(k==="h"){const q=(b.placed||[]).find(x=>String(x.id)===v);if(!q){c.flag("Repair: Holding not found");return;}
    if(rt.t>0){q.dmg=rt.t;q.rep=1;}else{delete q.dmg;delete q.rep;delete q.dmgBy;}c.log(q.name+note+why);}
  else{b.idmg=b.idmg||{};b.irep=b.irep||{};if(rt.t>0){b.idmg[v]=rt.t;b.irep[v]=1;}else{delete b.idmg[v];delete b.irep[v];if(b.idmgBy)delete b.idmgBy[v];}c.log(v+note+why);}
  if(rt.t>0)c.flag("When it completes: Restore (automatic) or Demolish by hand");}
function settName(q,sid){const st=settById(q,sid);return st?(st.name||st.tier):"?";}
// the target's faction: "When a player Declares War on you, that player and their allies gain Doubt +N" (Sacrosanct);
// "When a player Declares War on the Duke, …" (The Great Arbiter) — flagged, resolved by hand
function warInCourt(){return ((DATA.actions||{})["Declare War"]||{}).domain==="Prowess";}   // trial (Dec 24 2026): Declare War is a Prowess action too ("Move one of your Armies up to its Speed, then Declare War"); Spring's Diplomacy Phase keeps its own (c.dip: no Move)
function warMove(c){if(typeof aiOn==="function"&&aiOn(c.o)&&typeof aiWarMove==="function"){const r=aiWarMove(c.o,c.q);if(r)c.log(c.o.name+" (Declare War): "+r);}
  else mvWarMove(c);}
// "… then immediately perform a Prowess action with one of your Armies" (Sacred War): an AI seat moves on its new enemy at once
function warThenAct(c,label){if(typeof aiOn==="function"&&aiOn(c.o)&&typeof aiMove==="function"){const r=aiMove(c.o);c.log(c.o.name+" ("+label+"): Prowess action · "+aiMoveAct(r)+" · "+r);}
  else{mvGrant(c.o,{src:label});c.log(label+": perform a Prowess action with one of your Armies");}}
function warOnFac(c){const h=facHit(c.q.board,"war_on_you_doubt");
  if(h)D.players.filter(p=>sameP(p,c.o)||(!sameP(p,c.q)&&sameAlliance(String(p.id),String(c.o.id)))).forEach(p=>{const g=gainDoubt(p.board,+h[1],undefined,[{pid:String(c.q.id),kind:"faction",src:c.q.board.faction}]);
    c.log(p.name+": Doubt +"+h[1]+" ("+c.q.name+" · "+c.q.board.faction+")"+(g<+h[1]?" — "+(+h[1]-g)+" reduced":""));});
  if(facHit(c.q.board,"duke_war"))c.flag(c.q.name+" ("+c.q.board.faction+"): "+c.o.name+"'s Trade Agreements and Defensive Alliances are void; every other player Declares War on "+c.o.name+" and their Military Alliance");}
// Military Alliance (Dec 5 2026, designer; was: next turn each member Declares War and sends 1 fewer Envoy): when a member Declares War,
// every other member is at once At War with the target, through a Truce Timer
function milJoin(c,o,q){const d=diplo(),g=d.member[topSuz(o.id)];if(!g||(d.alliances[g]||{}).type!=="Military")return;
  allyGroup(g).forEach(m=>{if(sameP(m,o)||sameP(m,q)||topSuz(m.id)===topSuz(q.id))return;const y=topPair(m,q);if(!y||y.war)return;
    y.truce=0;c.log(m.name+" (Military Alliance) joins the war on "+q.name);warOn(c,m,q,true);});}
// a broken Negotiate promise or a loan Default (Dec 5 2026, designer): Declare War at once, in any phase, through a Truce Timer
// or Truce Timer, using no agreement; the Alliance cascades apply as for any Declare War
function warBreach(o,q,why){if(!o||!q||alliedP(o,q))return false;const x=topPair(o,q);if(!x||x.war)return false;x.truce=0;
  const L=[],c={o,q,log:m=>L.push(m),flag:m=>L.push("⚑ "+m)};warOn(c,o,q,true);warOnFac(c);milJoin(c,o,q);
  [o,q].forEach(p=>noteAdd(p,o.name+" Declares War on "+q.name+" ("+why+"): "+L.join(" · ")));return true;}
// Sacred War (Dec 17 2026): the ones p declared and still on; one at a time unless p's Heritage lifts the cap ("no cap on active Sacred Wars")
function swDeclared(p){return D.players.filter(q=>!sameP(q,p)&&(()=>{const x=effPair(p.id,q.id);return x.war&&x.sacredWar&&String(x.swBy||"")===String(p.id);})());}
function swOneOnly(p){const f=(typeof FAC!=="undefined"&&FAC[(p.board||{}).faction||""])||null;return !(f&&/no cap on active Sacred Wars/i.test(JSON.stringify(f)));}
function warOn(c,o,q,cascade){const x=topPair(o,q);if(!x)return;if(!x.war)chron("war",{player:o.name,other:q.name,key:pk(topSuz(o.id),topSuz(q.id))});if(!x.war)hitAdd(q,o,c.o&&!sameP(c.o,o)?"+War":"Declare War");x.war=true;x.sacredWar=false;x.trade=false;c.log(o.name+" and "+q.name+" are At War"+(x.trade===false?"":""));
  if(!cascade)return;const d=diplo(),g=d.member[topSuz(q.id)];if(g&&(d.alliances[g]||{}).type==="Defensive")allyGroup(g).forEach(m=>{if(sameP(m,q)||sameP(m,o))return;const y=topPair(o,m);if(y&&!y.war){hitAdd(m,o,"+WarD");y.war=true;y.sacredWar=false;y.trade=false;c.log(m.name+" (Defensive Alliance) is At War with "+o.name);}});}
// Grand Vizier: "Players may not target you with Cunning actions if your Cunning value is higher" — a Holding may unlock it
// on another value ("Unlocks Grand Vizier which uses your Public Order instead of Cunning"); Inquisitorial Palace has the rule itself, on Piety, beside a Grand Vizier of its owner's: the higher value counts
function grandVizier(q){const b=q.board,h=srcMatch(b,"grand_vizier_alt")[0],piety=!!h&&/Piety/i.test(h.m[1]),alt=h?{val:piety?((b.domains||{}).Piety||0):(b.po||0),what:piety?"Piety":"Public Order",src:h.n}:null;
  if(alt&&(!piety||((b.domains||{}).Cunning||0)<=alt.val))return alt;
  const g=dbActive(b).find(x=>/^Grand Vizier/i.test(x.name));return g?{val:(b.domains||{}).Cunning||0,what:"Cunning",src:g.name}:alt;}
// Heritage "give another player N gold … can't target you with <Domains> actions this turn unless they pay you M": q.board.shieldGift = {turn, pid}
function tributeShieldOf(q){return (q&&srcMatch(q.board,"tribute_shield")[0])||null;}
function tributeShielded(o,q,dom){const m=tributeShieldOf(q),g=q&&q.board.shieldGift;if(!m||!g||g.turn!==tTurn()||String(g.pid)!==String(o.id))return false;
  return m.m[2].split(/\s*(?:,|\bor\b|\band\b)\s*/i).map(x=>x.trim().toLowerCase()).includes(String(dom||"").toLowerCase());}
function pfSpec(a){return AA[a]||{tgt:"player",opt:true,run:c=>c.flag("Resolve "+a+" by hand")};}
function pfHardFlags(E,a,target){if(!gameStarted()||ADMIN)return [];const o=E.owner,sp=pfSpec(a),qs=typeof target==="string"?(target.startsWith("al:")?allyGroup(target.slice(3)):(pById(target)?[pById(target)]:[])):target?[target]:[],out=actRestrict(o,a,null).slice();
  // an action's cost is paid when it's performed (Dec 29 2026, designer: no need to afford it when the Envoy is issued). Treasury below 0: no gold to spend at all
  {const g=SIZED_ACTS.has(a)?(minBuildCost(o,a)||0):actCost(a).gold,tr=+o.board.treasury||0;
    if(g>0&&g>tr&&!SM(o.board,"no_envoy_cost").some(x=>x.m[1].toLowerCase()===String(E.dom||"").toLowerCase()))out.push(tr<0?"Treasury below 0: can't spend gold":"can't pay "+g.toLocaleString()+" gold (Treasury "+tr.toLocaleString()+")");}
  if(sp.gate){const w=sp.gate(o);if(w)out.push(w);}
  if(waverBlocks(o,a,E))out.push(pietyBlocked(o));
  if(a==="Settle"&&!aiHasSettleSite(o))out.push("no legal Village site");
  if(E.retry&&E.excludeTarget&&target&&String(target)===String(E.excludeTarget))out.push("Forgery Workshop: retry must target a different player");
  {const iv=inviteOf(E);if(iv&&!(qs.length===1&&sameP(qs[0],iv.q)))out.push(iv.src+": must target "+iv.q.name);}
  qs.forEach(q=>{out.push(...actRestrict(o,a,q));if(sp.elig){const why=sp.elig(o,q);if(why)out.push(why);}
    // Prepared <Action> X: only from an Envoy whose Net Authority is higher than X; the Envoy's outcome is untouched (an Envoy-less action has no net: not checked).
    // A Domain in place of the action ("Prepared Cunning 1", Chandlery) covers every action of that Domain
    out.push(...preparedWhy(q,a,E));
    if(actDom(a,E)==="Diplomacy"&&(isVassal(o.id)||isVassal(q.id)))out.push("Vassal: no Diplomacy actions");
    if(actDom(a,E)==="Cunning"){const gv=grandVizier(q),mine_=(o.board.domains||{}).Cunning||0;
      if(gv&&gv.val>mine_)out.push(gv.src+": "+q.name+"'s "+gv.what+" "+gv.val+" > your Cunning "+mine_);}});
  const req=String(((DATA.actions||{})[a]||{}).requires||"").trim(),m=/^(Rising|Established|Sovereign)\s+(\w+)$/.exec(req);
  if(m){const ORD=["Untested","Rising","Established","Sovereign"],have=tStand(o,m[2]),freeSov=m[1]==="Sovereign"&&dbActive(o.board).some(x=>x.dom===m[2]&&x.tier==="Sovereign"&&x.free);const lower=a==="Convert"&&srcHas(o.board,"convert_rising")?"Rising":null;   // "You may Convert at Rising Piety"
    if(ORD.indexOf(have)<ORD.indexOf(lower||m[1])&&!freeSov)out.push((lower?lower+" "+m[2]:req)+" (has "+have+")");}
  return [...new Set(out.filter(Boolean))];}
// candidate targets for one action, each with its post-Envoy Influence result
function pfTargets(E,a){const sp=pfSpec(a),o=E.owner,dip=actDom(a,E)==="Diplomacy";
  if(sp.tgt==="none")return [Object.assign({v:"",label:"—"},(()=>{const ev=comboEval(E,a,null),fl=pfHardFlags(E,a,null);return {legal:!fl.length,ok:ev.ok&&!fl.length,ev,flag:fl.join("; ")};})())];
  const L=D.players.filter(q=>!sameP(q,o)).map(q=>{const ev=comboEval(E,a,q.id),fl=[sp.elig?sp.elig(o,q):""].concat(actRestrict(o,a,q));
    if(E.retry&&E.excludeTarget&&String(q.id)===String(E.excludeTarget))fl.push("Forgery Workshop: retry must target a different player");
    if(dip&&(isVassal(o.id)||isVassal(q.id)))fl.push("Vassal: no Diplomacy actions");
    if(tributeShielded(o,q,actDom(a,E))){const m=tributeShieldOf(q);fl.push("pay "+q.name+" "+(+m.m[3]).toLocaleString()+" ("+m.n+")");}
    if(sp.sub&&!sp.sub(o,q).length)fl.push("nothing eligible");
    if(actDom(a,E)==="Cunning"){const gv=grandVizier(q),mine_=(o.board.domains||{}).Cunning||0;if(gv&&gv.val>mine_)fl.push(gv.src+": "+q.name+"'s "+gv.what+" "+gv.val+" > your Cunning "+mine_);}
    const hard=pfHardFlags(E,a,q);return {v:String(q.id),label:q.name,legal:!hard.length,ok:ev.ok&&!hard.length,ev,flag:[...new Set(fl.filter(Boolean))].join("; ")};});
  if(sp.tgt==="player+alliance")Object.keys(diplo().alliances).forEach(g=>{const tid="al:"+g,ev=comboEval(E,a,tid),fl=pfHardFlags(E,a,tid);L.push({v:tid,label:allianceLabel(g)+(diplo().member[topSuz(o.id)]===g?" (yours)":""),legal:!fl.length,ok:ev.ok&&!fl.length,ev,flag:fl.join("; ")});});
  if(sp.opt&&!E.retry)L.unshift(Object.assign({v:"",label:sp.optLabel||"no player target"},(()=>{const ev=comboEval(E,a,null),fl=pfHardFlags(E,a,null);if(sp.subNone&&!sp.subNone(o).length)fl.push("nothing eligible");
    return {legal:!fl.length,ok:ev.ok&&!fl.length,ev,flag:fl.join("; ")};})()));
  return L;}
function pfSubs(o,a,tid){const L=pfSubs0(o,a,tid);return MV_ONLY!=null&&L?L.filter(x=>x.v==="none"||String(mvSubAid(String(x.v)))===MV_ONLY):L;}   // an action one Army may take (Baggage Train)
function pfSubs0(o,a,tid){const sp=pfSpec(a);if(!sp.sub)return null;if(sp.tgt==="none")return sp.sub(o,null);const q=tid&&!String(tid).startsWith("al:")?pById(tid):null;return q?sp.sub(o,q):sp.subNone?sp.subNone(o):[];}
function pfSubLabel(o,a,tid,v){if(mvHexed(a)&&(v==="none"||mvParse(v)))return mvSubText(o,v);const L=pfSubs(o,a,tid)||[],x=L.find(s=>s.v===v);if(x)return x.label;
  const ap=AA[a];if(a==="Raze")return v.slice(2);if(a==="Destabilize"){const q=pById(tid);return q?settName(q,v):v;}return v;}
function evTxt(ev){return 'net '+ev.adj+' <b class="'+tOutCls(ev.out)+'">'+ev.out+'</b>';}
// RULES: post-Envoy modifiers apply once the action and target are chosen; on a would-be fail the player may instead perform a
// different action of the same Domain against the same target. Unlocked: every option is open (its result is shown); a failing
// choice locks the target (rec.lock = {target, tried:[actions], out, net}) and only other actions against it stay open.
// "you may instead perform a <Domain> action" (Double Speak, Master Conspirator): effects that open another Domain's actions to this Envoy
// a Works / Muster / Rites action (E.council) isn't an Envoy, so none of these reach it (Dec 24 2026: Master Conspirator did)
// once: one Envoy a phase; its other actions stay open (instEnv: the Envoy it was used on)
function envRoot(E){return String((E.base||E).id||"").split("#")[0];}
function instSpent(p,f,E){const b=p.board;return !!(f&&f.once&&(b.instUsed||{})[f.src]===tTurn()&&!(f.every&&(b.instEnv||{})[f.src]===envRoot(E)));}
function insteadFx(E){if(!E||!E.owner||(E.council&&RFM))return [];return fxOf(E.owner,"instead").filter(f=>(f.notFrom?E.dom!==f.from:E.dom===f.from)&&(f.outs||["Passed"]).includes(E.out));}
function actDom(a,E){return ((DATA.actions||{})[a]||{}).domain||(E?E.dom:"");}
function pfActs(E){if(E&&E.standingAction){const S_=String(E.standingAction).toLowerCase().split(" or ");return actionsOf(E.dom).filter(a=>S_.includes(a.toLowerCase()));}   // "Build or Repair": either
  if(E&&E.bonus)return E.bonus.act?[E.bonus.act]:actionsOf(E.bonus.dom);const L=actionsOf(E.dom),x=[];insteadFx(E).forEach(f=>actionsOf(f.to).forEach(a=>{if(!L.includes(a)&&!x.includes(a))x.push(a);}));const all=L.concat(x);return E.retry?all.filter(a=>pfSpec(a).tgt==="player"):all;}
function pfInsteadSrc(E,a){if(actDom(a,E)===E.dom)return null;const f=insteadFx(E).find(f=>f.to===actDom(a,E));return f||null;}
// Dec 14 2026 (designer): the Perform picker as cards — action tiles (a blocked one says why), target / option / place chips
// (options that can't be chosen sit under "Not yet", grouped by reason), then a result strip (gold before → after, Build Timer)
// over Perform. The map lights where each option goes and a click there picks it (pfMapOpts, 60_map.js).
let PFM=null;const PFM_LIVE={};   // the form the map picks for: the last one touched, else the first drawn this phase
function pfOptName(v){const m=/^(?:b|i|w|x|h|n|r):(.+)$/.exec(String(v||""));return m?m[1]:"";}
function pfOptCol(v){const n=pfOptName(v);return R[n]?holdCol(n):"";}
function pfWhy(label){const p=String(label||"").split(/ · | — /);return p.length>1?p[p.length-1]:"unavailable";}
// x.amb (Dec 30 2026, designer) = the Ambition this choice leads to: outlined as in the Reference trees, the goal on a line of its own
function pfChip(id,k,x,on,dis,col){const p=String(x.label||x.v).split(" · "),nm=p[0],rest=p.slice(1).join(" · "),own=x.amb&&x.amb===pfOptName(x.v),am=x.amb?"▸ ambition"+(own?"":": "+x.amb):"";
  return '<button class="pf-chip'+(on?' on':'')+(am?own?' plan-t':' plan-s':'')+'" data-do="pf" data-pf="'+esc(id)+'|'+k+'" value="'+esc(x.v)+'"'+(dis?' disabled':'')+' title="'+esc((x.label||x.v)+(am?" · "+am:""))+'">'+
    (col?'<i style="background:'+col+'"></i>':'')+'<span><b>'+esc(nm)+'</b>'+(rest&&!dis?'<small>'+esc(rest.length>70?rest.slice(0,69)+"…":rest)+'</small>':'')+(am&&!dis?'<small class="pf-amb">'+esc(am)+'</small>':'')+'</span></button>';}
// the Holding a new one would ride on in that Settlement (the board's own efficient pairing), "" = a Ward of its own
function pfBuildHost(o,n,sid){if(sid==null||sid==="faction")return "";return withBoard(o.board,()=>{const occ=occupants(sid),ex=exemptionsOf(occ.concat([{id:1e9,name:n}]));return ex.hostOf[1e9]||"";});}
function pfTimerOf(o,a,sub){const s=String(sub||""),n=s.slice(2);return withBoard(o.board,()=>{
  let b=null;if(a==="Build"&&s.startsWith("b:")&&R[n])b=pursuitBaseTime(n);else if(a==="Improve"&&/^[iw]:/.test(s))b=infraBaseTime(n);
  else if(a==="Expand"&&s.startsWith("x:")){const st=S.settlements.find(x=>String(x.id)===n),nt=st&&nextTier(st.tier);b=nt?settBaseTime(nt):null;}
  else if(a==="Settle")b=settBaseTime("Village");return b==null?null:withBuildMod(b);});}
function pfSummary(E,d,T){const o=E.owner,a=d.action||"",s=String(d.sub||""),n=pfOptName(s);
  if(a==="Build"&&n){const sid=buildTarget(o,s,d.place),st=sid!=null&&sid!=="faction"?settById(o,sid):null,h=st?pfBuildHost(o,n,st.id):"";
    return "Build <b>"+esc(n)+"</b>"+(h?" onto "+esc(h):"")+(sid==="faction"?" — "+esc(FAC_TERM):st?" — "+esc(st.name||st.tier)+(h?"":" (a new Ward)"):"");}
  return "<b>"+esc(a)+"</b>"+(T&&T.v?" → "+esc(T.label||""):"")+(s&&s!=="hand"?": "+esc(String(pfSubLabel(o,a,d.target,s)||n).split(" · ")[0]):s==="hand"?": by hand":"");}
function pfForm(E,rec,mode){MV_ONLY=E.mvg&&E.mvg.aid!=null?String(E.mvg.aid):null;try{return pfForm0(E,rec,mode);}finally{MV_ONLY=null;}}
function pfForm0(E,rec,mode){const o=E.owner,id=E.id,acts=pfActs(E),d=PF[id]=PF[id]||{},L=rec&&!E.endorsedBy&&rec.lock,W=mode==="whisper",G=mode==="grant",M=G||mode==="empire";
  const tgtKind=a=>pfSpec(a).tgt==="none"?"none":"player";
  if(L)d.target=String(L.target||"");
  if(!W&&!M){const pk=tTurn()+"|"+tPhase();Object.keys(PFM_LIVE).forEach(k=>{if(PFM_LIVE[k].pk!==pk)delete PFM_LIVE[k];});
    const nw=!PFM_LIVE[id];PFM_LIVE[id]={E,pk,t:Date.now()};if(nw&&typeof renderTable==="function")setTimeout(()=>{if(typeof mapState==="function")renderTable();},0);}   // the map lights this form's options
  let st=acts.map(a=>{let tg=pfTargets(E,a);if(L)tg=tg.filter(t=>t.v===String(L.target||""));
    const tried=L&&(L.tried||[]).includes(a),ok=L?(!tried&&tg.some(t=>t.ok)):tg.some(t=>t.legal);
    // an option-picking action with nothing to pick can't be performed (by hand still can)
    let line="",none=false,whyNone="";const sp2=pfSpec(a);
    // no list at all (null): Battle, Lay Siege and March are done by moving the Army on the map (Dec 28 2026: they were greyed out since Dec 14)
    if(ok&&mvIs(a)&&!W&&!aiOn(o)){const z=mvTile(o,a);none=z.none;line=z.line;whyNone=z.why;}   // Dec 31 2026: its Armies' options now
    else if(ok&&a==="Declare War")line=tg.filter(t=>t.legal&&!t.flag).length+" target"+(tg.filter(t=>t.legal&&!t.flag).length===1?"":"s");
    else if(ok&&sp2.subOpt&&!pfSubs(o,a,"")){none=!(o.board.armies||[]).some(x=>+x.count>0);line=none?"":"on the map";}
    else if(ok&&sp2.sub&&sp2.tgt==="none"){const S2=pfSubs(o,a,"")||[],n=S2.filter(x=>!x.dis&&x.v!=="hand").length,hand=S2.some(x=>x.v==="hand"&&!x.dis);
      none=!n&&!hand;line=a==="Muster"?"":n?n+" to choose":hand?"by hand only":"";}
    else if(ok&&sp2.tgt!=="none"){const n=tg.filter(t=>t.legal).length;line=n+" target"+(n===1?"":"s");}
    else if(ok){const c=actCost(a,"",o).txt;line=c.length<=24?c:"";}
    const gate=sp2.gate?sp2.gate(o)||"":"";   // a gate is a flag, not a lock: the tile stays open
    const why=tried?"would fail":!ok?(L?"fails":((tg.find(t=>t.flag)||{}).flag||"no legal target")):none?(whyNone||(sp2.subOpt?"no Army":"nothing eligible")):"";
    return {a,tg,ok,tried,pick:ok&&!none,line,why,gate};});
  if(L){const lk=L.target?"player":"none";st=st.filter(x=>tgtKind(x.a)===lk||(pfSpec(x.a).opt&&!L.target));}
  if(!st.some(x=>x.a===d.action&&x.ok))d.action=(st.find(x=>x.pick)||st.find(x=>x.ok)||st[0]||{}).a;
  const cur=st.find(x=>x.a===d.action)||{tg:[]},sp=pfSpec(d.action);
  if(!cur.tg.some(t=>t.v===d.target))d.target=((cur.tg.find(t=>t.legal&&!t.flag)||cur.tg.find(t=>t.legal)||cur.tg[0])||{v:""}).v;
  const T=cur.tg.find(t=>t.v===d.target)||null,mvf=mvHexed(d.action)&&!aiOn(o),subs=W&&mvIs(d.action)?null:pfSubs(o,d.action,d.target);   // declared before the vote: the Army is chosen when it is performed
  if(mvf){if(subs&&!subs.some(x=>x.v===d.sub))d.sub=d.action==="Declare War"?"none":"";}
  else if(subs&&!subs.some(x=>x.v===d.sub&&!x.dis)){const x0=subs.find(x=>!x.dis);d.sub=(d.action==="Muster"&&x0&&x0.v.startsWith("n:")&&musterPick(subs,{ret:(kitInUse(o.board)||{}).retinue}))||(x0||{v:""}).v;}
  const pls=sp.place?sp.place(o,d.sub):null;if(pls&&!pls.some(x=>x.v===d.place&&!x.dis))d.place=((pls.find(x=>x.auto&&!x.dis)||pls.find(x=>!x.dis))||{v:""}).v;
  const anyLeft=st.some(x=>x.ok);
  let h='<div class="pform" data-pform="'+esc(id)+'">';
  if(L)h+='<div class="flagbox">⚑ '+esc((L.tried||[]).join(", "))+(L.target?' against '+esc(pname(L.target)):'')+' would be <b>'+esc(L.out)+'</b> (net '+L.net+'). '+
    (anyLeft?'Choose a different '+esc(E.dom)+' action against the same target, or ':'No other '+esc(E.dom)+' action against it passes — ')+
    '<button data-do="pffail" data-env="'+esc(id)+'" data-who="'+o.id+'">accept '+esc(L.out)+'</button></div>';
  if(!L||anyLeft){
    h+='<div class="pf-lbl">'+(W?'Declare':'Action')+'</div><div class="pf-tiles">'+st.map(x=>{const rq=actReqFlag(o,x.a),iv=pfInsteadSrc(E,x.a),mv=moveSpeedFlag(o,x.a),on=x.a===d.action;
      return '<button class="pf-tile'+(on?' on':'')+'" data-do="pf" data-pf="'+esc(id)+'|action" value="'+esc(x.a)+'"'+(x.pick||on&&x.ok?'':' disabled')+(x.why?' title="'+esc(x.why)+'"':'')+'>'+
        '<b>'+esc(x.a)+'</b>'+(iv?'<small>'+esc(actDom(x.a,E))+' · '+esc(iv.src)+'</small>':'')+(x.line?'<small>'+esc(x.line)+'</small>':'')+
        (x.why?'<small class="why">'+esc(x.why)+'</small>':'')+(x.gate&&!x.why?'<small class="why">⚑ '+esc(x.gate)+'</small>':'')+(rq?'<small class="why">⚑ requires '+esc(rq)+'</small>':'')+(mv?'<small class="why">⚑ '+esc(mv)+'</small>':'')+'</button>';}).join("")+'</div>';
    if(sp.tgt!=="none")h+='<div class="pf-lbl">Target</div><div class="pf-chips">'+cur.tg.map(t=>{const on=t.v===d.target;
        return '<button class="pf-chip'+(on?' on':'')+'" data-do="pf" data-pf="'+esc(id)+'|target" value="'+esc(t.v)+'"'+((t.legal&&!L)||on?'':' disabled')+'><span><b>'+esc(t.label)+'</b>'+
          (W||M?'':'<small class="'+tOutCls(t.ev.out)+'">net '+t.ev.adj+' · '+esc(t.ev.out)+'</small>')+(t.flag?'<small class="why">⚑ '+esc(t.flag)+'</small>':'')+'</span></button>';}).join("")+'</div>';
    if(mvf){if(subs)h+=mvFormHTML(E,d,subs);}
    else if(subs&&d.action==="Muster")h+=musterHTML(E,d,subs);
    else if(subs){const ok=subs.filter(x=>!x.dis),no=subs.filter(x=>x.dis),G={};no.forEach(x=>{const w=pfWhy(x.label);(G[w]=G[w]||[]).push(x);});
      h+='<div class="pf-lbl">'+(d.action==="Build"?"Holding":d.action==="Improve"?"Infrastructure / Wonder":"Choose")+'</div>';
      h+=subs.length?'<div class="pf-chips">'+ok.map(x=>pfChip(id,"sub",x,x.v===d.sub,false,pfOptCol(x.v))).join("")+'</div>':'<div class="note">nothing eligible</div>';
      if(no.length){h+='<button class="pf-more" data-do="pfnot" data-env="'+esc(id)+'">'+(d.notOpen?'▾':'▸')+' Not yet: '+no.length+'</button>';
        if(d.notOpen)h+='<div class="pf-not">'+Object.keys(G).map(w=>'<div class="why">'+esc(w)+'</div><div class="pf-chips">'+G[w].map(x=>pfChip(id,"sub",x,false,true,pfOptCol(x.v))).join("")+'</div>').join("")+'</div>';}}
    if(pls&&pls.length)h+='<div class="pf-lbl">Where'+(PFM_LIVE[id]?' <span class="note">— or click a lit hex on the map</span>':'')+'</div><div class="pf-chips">'+pls.map(x=>pfChip(id,"place",x,x.v===d.place,x.dis,"")).join("")+'</div>';
    {const sv=String(d.sub||""),m=/^(?:b|i|w):(.+)$/.exec(sv),fx=m?fxFull(m[1]):"";if(fx)h+='<div class="pf-fx"><b>'+esc(m[1])+'</b> '+kwify(fx)+'</div>';}   // the chosen option's full effect
    if(!W&&!M){const q=clashAhead(E,d.action,d.sub);if(q)h+='<div class="note neg">⚑ '+esc(q.name)+' has it</div>';}
    const okGo=T&&T.legal&&(!L||T.ok)&&(!subs||subs.some(x=>x.v===d.sub&&!x.dis))&&(!pls||!pls.length||pls.some(x=>x.v===d.place&&!x.dis)||!gameStarted());
    // the result strip: what Perform does, the gold it costs, its Build Timer, the vote arithmetic
    h+='<div class="pf-res"><div>'+pfSummary(E,d,T)+'</div>';
    {const ac=actCost(d.action,d.sub,o),free=SM(o.board,"no_envoy_cost").some(x=>x.m[1].toLowerCase()===String(actDom(d.action,E)||E.dom).toLowerCase()),g0=+o.board.treasury||0,bt=pfTimerOf(o,d.action,d.sub);
      const bits=[];if(ac.gold>0&&!free)bits.push('Gold '+g0.toLocaleString()+' → <b class="'+(g0-ac.gold<0?'neg':'')+'">'+(g0-ac.gold).toLocaleString()+'</b>');else if(ac.gold>0)bits.push('no gold cost (Industry)');
      if(bt)bits.push('Build Timer '+(bt.mod?bt.base+' → <b>'+bt.t+'</b> ('+esc(bt.src.join(", "))+')':bt.t));if(ac.doubt)bits.push('Doubt +'+ac.doubt);if(bits.length)h+='<div class="pf-resl">'+bits.join(' · ')+'</div>';}
    if(T&&!W&&!M){const ev=T.ev;h+='<div class="pfx">'+(ev.parts.length?ev.parts.map(x=>esc(x.src)+' '+sgn(x.val)).join(', ')+' → ':'')+evTxt(ev)+
        (ev.saved?' · '+esc(ev.saved)+': Fail → Pass':'')+(ev.capped?' · '+esc(ev.capped)+': Endorsed → Passed':'')+(T.flag?' · <span class="neg">⚑ '+esc(T.flag)+'</span>':'')+
        (actReqFlag(o,d.action)?' · <span class="neg">⚑ requires '+esc(actReqFlag(o,d.action))+'</span>':'')+
        (moveSpeedFlag(o,d.action,d.sub)?' · <span class="neg">⚑ '+esc(moveSpeedFlag(o,d.action,d.sub))+'</span>':'')+
        (!ev.ok&&!L?' · <span class="neg">if chosen, only other '+esc(E.dom)+' actions against this target remain</span>':'')+'</div>';}
    {const rd=actRiders(o,d.action,T&&T.ev.tgt);if(rd.length)h+='<div class="note">'+rd.map(esc).join(' · ')+'</div>';}
    h+='<div class="pf-go"><button class="pf-perform" data-do="'+(W?'whisperDeclare':G?'mvgPerform':M?'standingPerform':'perf')+'" data-env="'+esc(id)+'" data-who="'+o.id+'"'+(okGo?'':' disabled')+'>'+(W?'Declare action &amp; target':G?'Perform':M?'Resolve effect':'Perform')+'</button>'+
      (W||L?'':'<button data-do="'+(G?'mvgSkip':M?'empskip':'perfskip')+'" data-env="'+esc(id)+'" data-who="'+o.id+'" title="perform no action">Skip</button>')+'</div></div>';
    h+='<details><summary class="note">'+esc(d.action||"")+' — rules</summary>'+actInfoHTML(o,d.action||acts[0],T&&T.ev.tgt)+'</details>';}
  return h+'</div>';}
// ---- pending Industry flags: cleared when the build shows up on the board, or by hand ----
function boardCounts(b){return {placed:(b.placed||[]).filter(x=>!x.fac).length,setts:(b.settlements||[]).length,
  infra:Object.keys(b.infra||{}).length+Object.keys(b.wonders||{}).length,tiers:(b.settlements||[]).reduce((t,x)=>t+(+((DATA.settlements||{})[x.tier]||{}).tier||0),0)};}
function pendingOf(b){const n=boardCounts(b);return (b.pending||[]).filter(x=>{const s=x.snap||{};
  if(x.act==="Build")return n.placed<=s.placed;if(x.act==="Settle")return n.setts<=s.setts;if(x.act==="Improve")return n.infra<=s.infra;if(x.act==="Expand")return n.tiers<=s.tiers;return true;});}
function apLines(ap){const L=(ap.fx||[]).map(x=>'<div>'+esc(x)+'</div>').concat((ap.flags||[]).map(x=>'<div class="fl">⚑ '+esc(x)+'</div>'));
  return L.length?'<div class="apl">'+L.join("")+'</div>':'';}
// ---- resolve one Envoy: outcome Faith / Doubt, cost, action effect, Endorsed effect ----
// Agent of Chaos (EDICTS["Agent of Chaos"], Dec 19 2026, designer): a Cunning action of yours Endorsed against every other player.
// b.chaosOn = {target id: turn}; only Cunning Edicts Endorsed by the vote count (no Winter / Master Conspirator actions).
function chaosNeed(p){return D.players.filter(q=>!sameP(q,p)&&!(typeof pGone==="function"&&pGone(q)));}
function chaosMark(o,q,fx){if(!EDICTS["Agent of Chaos"]||sameP(o,q))return;const b=o.board;b.chaosOn=b.chaosOn||{};if(b.chaosOn[q.id])return;
  b.chaosOn[q.id]=tTurn();const need=chaosNeed(o),have=need.filter(x=>b.chaosOn[x.id]).length;fx.push(o.name+": Agent of Chaos "+have+"/"+need.length+" ("+q.name+")");
  if(have>=need.length&&!edictClosed(b,"Agent of Chaos")&&!edictIsPending(b,"Agent of Chaos",""))edictPend(b,"Agent of Chaos","");}
function resolveEnvoy(E,pe,fin){const o=E.owner,act=pe&&pe.rec&&pe.rec.action,A=(DATA.actions||{})[act]||{},fx=[],flags=[],res={f:0,d:0,fx,flags};
  // Dark Scriptorium + Forgery Workshop ("Extort [an additional] N anytime a player Opposes an Envoy of yours"): one Extort per
  // Opposing player, the amounts added together, so a reduction to an Extort (Forgotten Catacombs) applies once (Dec 3 2026)
  if(!E.slot){const L=srcMatch(o.board,"forge_oppose_extort"),n=L.reduce((a,x)=>a+(+x.m[1]||0),0),src=L.map(x=>x.n).join(" + ");
    if(n)E.votes.filter(v=>v.a==="O").forEach(v=>{const t=extortGold({b:v.who.board},{b:o.board},n,src);if(t)fx.push(o.name+" extorts "+t.toLocaleString()+" from "+v.who.name+" ("+src+")");});}
  // Dark Scriptorium (Dec 19 2026): "Whenever a player Opposes an Envoy of yours, they gain Doubt +N" — each Opposing player
  if(!E.slot){const L=srcMatch(o.board,"oppose_doubt"),n=L.reduce((a,x)=>a+(+x.m[1]||0),0),src=L.map(x=>x.n).join(" + ");
    if(n)E.votes.filter(v=>v.a==="O"&&v.who&&!sameP(v.who,o)).forEach(v=>{const g=gainDoubt(v.who.board,n,undefined,[{pid:String(o.id),kind:srcKind(L[0].n),src}]);if(g)fx.push(v.who.name+": Doubt +"+g+" for Opposing "+o.name+" ("+src+")");});}
  const txt=E.slot?"":outText(E.dom,fin),f=+((txt.match(/^\s*Faith \+?(\d+)/)||[])[1]||0),dz=+((txt.match(/^\s*Doubt \+?(\d+)/)||[])[1]||0);   // the player's own: only what the outcome starts with ("its target gains Doubt +2" is not theirs)
  if(f){addFaith(o.board,f);res.f=f;fx.push(o.name+": Faith +"+f+" ("+fin+")");}
  if(dz){const n=gainDoubt(o.board,dz);res.d=dz;fx.push(o.name+": Doubt +"+dz+" ("+fin+")"+(n<dz?" — "+(dz-n)+" reduced":""));}
  const noCost=SM(o.board,"no_envoy_cost").filter(x=>x.m[1].toLowerCase()===E.dom.toLowerCase());
  const pay=(cost,why,recoup)=>{if(noCost.length){fx.push(noCost[0].n+": no cost");return;}let g=cost.gold,dd=cost.doubt,recoupedGold=0;const notes=[];
    (recoup||[]).forEach(r=>{if(r.doubt&&dd){notes.push(r.src+": recoup Doubt");dd=0;}if(r.gold&&g){const k=Math.min(r.gold,g);g-=k;recoupedGold+=k;notes.push(r.src+": recoup "+k.toLocaleString());}});
    if(g)tGold(o.board,-g,(E.dom&&/^E:/.test(E.id||"")?E.dom+" Envoy · ":"")+why+(notes.length?" ("+notes.join("; ")+")":""));if(dd)gainDoubt(o.board,dd);
    if(recoupedGold)blackMarketReact(o,"Recoup").forEach(x=>fx.push(x));
    if(cost.gold||cost.doubt)fx.push(o.name+" pays "+why+": "+[cost.gold?cost.gold.toLocaleString()+" gold":"",cost.doubt?"Doubt +"+cost.doubt:""].filter(Boolean).join(" + ")+(notes.length?" ("+notes.join("; ")+")":""));};
  if(fin==="Condemned")chron("condemned",{player:o.name,domain:E.dom||""});
  if(fin==="Condemned"){const rest=txt.replace(/^\s*Doubt \+?\d+\s*[+;]\s*/i,""),gm=/\bpay\s+([\d,]+)/i.exec(rest),dm=/^(?:pay\s+)?Doubt \+?(\d+)/i.exec(rest);   // after the ";": the Condemn cost ("pay 2000", "pay Doubt +1")
    if(/pay the action/i.test(rest)){const tried=pe&&pe.rec&&(pe.rec.tried||[])[0],c=act?actCost(act,pe&&pe.rec&&pe.rec.sub,o):tried?actCost(tried):domCost(E.dom);
      if(c)pay(c,"the action's cost (Condemned)");else flags.push("Condemned: pay the cost of the "+E.dom+" action you'd have performed");}
    else if(gm||dm)pay({gold:gm?+gm[1].replace(/,/g,""):0,doubt:dm?+dm[1]:0},"Condemned"+(/cannot Recoup/i.test(rest)?" (no Recoup)":""));
    else if(/each of your Armies gains Strained/i.test(rest)){let ns=0,nb=0;   // Dec 10 2026: Prowess Condemned (was a flag only)
      (o.board.armies||[]).forEach(a=>{if(immuneStrainIn(o,a))return;if(a.strained){if(!/gains Blocked/i.test(rest)||immuneBlocked(o)||a.blocked)return;whyAdd(a,"blocked","a "+E.dom+" Edict was Condemned while it was Strained");a.blocked=true;delete a.blockedT;nb++;}else{whyAdd(a,"strained","a "+E.dom+" Edict was Condemned");a.strained=true;ns++;}});
      if(ns||nb)fx.push(o.name+" (Condemned): "+[ns?ns+" Arm"+(ns>1?"ies":"y")+" gain Strained":"",nb?nb+" gain Blocked":""].filter(Boolean).join(", "));}
    else if(rest&&rest!==txt)flags.push("Condemned: "+rest);}
  const iv=act?pfInsteadSrc(E,act):null,AD=A.domain||E.dom;
  if((fin==="Passed"||fin==="Endorsed")&&act&&A.domain&&A.domain!==E.dom&&!iv){flags.push(act+" isn't a "+E.dom+" action — resolve by hand");return res;}
  if((fin==="Passed"||fin==="Endorsed")&&act&&gameStarted()){
    const tid=pe.rec.target,blocked=pfHardFlags(E,act,tid||null);
    if(blocked.length){flags.push(act+" blocked: "+blocked.join("; "));return res;}}
  if(iv&&(fin==="Passed"||fin==="Endorsed")){fx.push(iv.src+": "+act+" ("+AD+") instead of a "+E.dom+" action");if(iv.once){const again=iv.every&&(o.board.instUsed||{})[iv.src]===tTurn()&&!instSpent(o,iv,E);o.board.instUsed=o.board.instUsed||{};o.board.instUsed[iv.src]=tTurn();o.board.instEnv=o.board.instEnv||{};o.board.instEnv[iv.src]=envRoot(E);if(!again)flags.push(iv.src+": once per "+(iv.once==="turn"?"turn":(T_PHL[iv.once]||iv.once)));}}
  if((fin==="Passed"||fin==="Endorsed")&&act){const sp=pfSpec(act),tid=pe.rec.target,al=String(tid||"").startsWith("al:")?String(tid).slice(3):null,q=al?null:(tid?pById(tid):null),notes=[],doubtTo={},faithTo={},actionTargets=new Map();
    const recoup=[],rawTo={};{const rm=SM(o.board,"recoup_envoy").filter(x=>x.m[2].toLowerCase()===E.dom.toLowerCase());
      const pk=(fin==="Endorsed"&&rm.find(x=>x.m[1]==="Endorsed"))||rm.find(x=>x.m[1]==="Passed");if(pk)recoup.push({src:pk.n,gold:+pk.m[3]});}
    const end=fin==="Endorsed"?String(A.endorsed||((EOUT[E.dom]||{}).endorsed)||""):"";
    if(/Recoup Doubt/i.test(end))recoup.push({src:"Endorsed",doubt:true});{const m=/Recoup (\d+)/i.exec(end);if(m)recoup.push({src:"Endorsed",gold:+m[1]});}
    if(act==="Build"&&gameStarted()&&/^b:/.test(pe.rec.sub||"")&&buildTarget(o,pe.rec.sub,pe.rec.place)==null){   // no room for it: not built, nothing paid
      flags.push("Build: "+pe.rec.sub.slice(2)+" not built, no cost — "+withBoard(o.board,()=>noRoomWhy(pe.rec.sub.slice(2))));return res;}
    if(act==="Settle"&&gameStarted()&&!aiHasSettleSite(o)){flags.push("Settle: no legal Village site — not settled, no cost");return res;}   // Dec 5 2026: placement needs a legal site
    if(act==="Expand"&&gameStarted()&&/^x:/.test(pe.rec.sub||"")){const s=settById(o,pe.rec.sub.slice(2)),w=s&&nextTier(s.tier)==="Metropolis"?withBoard(o.board,()=>metroWhy(s.id)):"";   // Metropolis needs Sovereign Industry: not started, nothing paid
      if(w){flags.push("Expand: "+w+" — not expanded, no cost");return res;}}
    pay(actCost(act,pe&&pe.rec&&pe.rec.sub,o),act,recoup);
    const markActionTarget=p=>{if(p&&p.id!=null)actionTargets.set(String(p.id),p);};
    const ctx={o,q,al,sub:pe.rec.sub||"",place:pe.rec.place||"",E,out:fin,log:x=>fx.push(x),flag:x=>flags.push(x),
      pend:msg=>{const b=o.board;b.pending=b.pending||[];b.pending.push({id:E.id,turn:tTurn(),act,msg,snap:boardCounts(b)});},faith:(p,n,src)=>{markActionTarget(p);addFaith(p.board,n);hitAdd(p,o,act,{f:+n||0});faithTo[p.id]=(faithTo[p.id]||0)+(+n||0);fx.push(p.name+": Faith +"+n+" ("+act+(src?" · "+src:"")+")");},
      doubt:(p,n,isT,src,more)=>{markActionTarget(p);n=+n||0;const h=hits.get(String(p.id))||{p,n:0,isT:false,src:[]};h.n+=n;if(isT&&!more)h.isT=true;if(src)h.src.push(src+" +"+n);hits.set(String(p.id),h);rawTo[p.id]=(rawTo[p.id]||0)+n;}};
    // Dec 25 2026: an action's Doubt lands on each player as one hit. The "+N more" of Charnel House, Unforgotten Shrine … used to land apart, each
    // raised again by "All player actions that cause Doubt are increased by 1" and each paying "Whenever another player gains Doubt"
    const hits=new Map(),landDoubt=()=>{let hurt=false;hits.forEach(({p,n,isT,src})=>{const raw={},k=actDoubt(o,AD,p,n,isT,notes,raw),g=k?gainDoubt(p.board,k,undefined,[{pid:String(o.id),kind:AD==="Cunning"?"cunning":"action"}]):0;doubtTo[p.id]=(doubtTo[p.id]||0)+k;
      if(k)fx.push(p.name+": Doubt +"+k+" ("+act+(src.length?" · "+src.join(", "):"")+")"+(g<k?" — "+(k-g)+" reduced":""));if((g>0||(!k&&raw.n>0&&!srcHas(p.board,"immune_doubt")))&&!sameP(p,o))hurt=true;});hits.clear();if(hurt)res.hurt=true;};
    const hit0=hitOpen(o,act);   // 67_hits.js: all it does to a player is one line on their card
    if((sp.tgt==="player"&&!sp.opt&&!q)||(sp.sub&&!sp.subOpt&&!ctx.sub))flags.push(act+": no target recorded — resolve by hand");
    else if(sp.run)sp.run(ctx);
    if(AD==="Cunning"&&fin==="Endorsed"&&q&&!E.slot&&!E.bonus&&!E.standingAction)chaosMark(o,q,fx);   // Agent of Chaos: a Cunning Edict Endorsed by the vote
    if(AD==="Cunning"){if(q&&+RC.CUNNING_DOUBT)ctx.doubt(q,+RC.CUNNING_DOUBT,true,fin);   // Passed or Endorsed: the target gains Doubt
      if(q)SM(o.board,"cunning_extra_doubt").forEach(x=>{if(x.m[1]&&fin!=="Endorsed")return;ctx.doubt(q,+x.m[2],true,x.n);});
      D.players.forEach(h=>{if(!sameP(h,o))SM(h.board,"recoup_on_cunning").forEach(x=>{const hc=tCurW(h);hc.cunningRecoups=hc.cunningRecoups||[];const key=E.id+"|"+o.id+"|"+x.n;
        if(!hc.cunningRecoups.some(r=>r.key===key))hc.cunningRecoups.push({key,turn:tTurn(),from:String(o.id),act,src:x.n,amount:+x.m[1],claimed:false});
        flags.push(h.name+" ("+x.n+") may recoup "+(+x.m[1]).toLocaleString()+" gold");});});}
    if(AD==="Piety"){
      // Piety actions can affect a selected player, an Alliance, or several players (e.g. Spread Truth).
      // Charnel House: "+N more" only to the players the action itself gave Doubt (allies gaining Faith from Spread Truth get none)
      const gaveDoubt=D.players.filter(p=>rawTo[p.id]>0);
      D.players.forEach(h=>SM(h.board,"piety_extra_doubt").forEach(x=>gaveDoubt.forEach(p=>ctx.doubt(p,+x.m[1],true,x.n+" · "+h.name,true))));
    }
    // Heritage riders: Influence next Empire Phase for a Piety action; "may give you N gold instead" of Doubt (Missionaries / Spread Truth)
    if(AD==="Cunning")SM(o.board,"cunning_act_faith").forEach(x=>{addFaith(o.board,+x.m[1]);fx.push(o.name+": Faith +"+x.m[1]+" ("+act+" · "+x.n+")");});   // Smuggler's Nook
    if(AD==="Piety")SM(o.board,"piety_influence_next").forEach(x=>{const b=o.board,pi=b.pietyInfl&&b.pietyInfl.turn===tTurn()?b.pietyInfl:{turn:tTurn(),n:0};pi.n+=+x.m[1];b.pietyInfl=pi;fx.push(o.name+": Influence +"+x.m[1]+" next Empire Phase ("+x.n+")");});
    if(/^(Send Missionaries|Spread Truth)$/.test(act))SM(o.board,"doubt_buyout").forEach(x=>D.players.forEach(p=>{if(rawTo[p.id]>0&&!sameP(p,o))flags.push(p.name+" may instead give "+o.name+" "+(+x.m[1]).toLocaleString()+" gold ("+x.n+") — undo their Doubt and move the gold by hand");}));
    if(q&&tributeShielded(o,q,AD)){const m=tributeShieldOf(q),t=extortGold({b:o.board},{b:q.board},+m.m[3],m.n,{pay:true});fx.push(o.name+" pays "+q.name+" "+t.toLocaleString()+" to target them ("+m.n+")");}
    // "…give their target Faith, it gains Faith +N more; …give Doubt, it gains Doubt +N more": only what the action itself gave, per player it gave it to
    SM(o.board,"basilica_amp").forEach(x=>{if(x.m[1].toLowerCase()!==AD.toLowerCase())return;const gf=Object.assign({},faithTo),gd=Object.assign({},rawTo);
      D.players.forEach(p=>{if(gf[p.id]>0)ctx.faith(p,+x.m[2],x.n);
        if(gd[p.id]>0)ctx.doubt(p,+x.m[3],sameP(p,q),x.n,true);});});
    landDoubt();
    if(q)SM(q.board,"doubt_backlash").forEach(x=>{if(!((x.m[1]?rawTo:doubtTo)[q.id]>0))return;x.m[1]=x.m[2];const g=gainDoubt(o.board,+x.m[1],undefined,[{pid:String(q.id),kind:srcKind(x.n),src:x.n}]);fx.push(o.name+": Doubt +"+x.m[1]+" ("+q.name+" · "+x.n+")");});
    if(fin==="Endorsed"){const m=/Extort (\d+)/i.exec(end),n=m?+m[1]+(AD==="Cunning"?cunningExtortMore():0):0;   // Rogue Network: Cunning actions Extort more
      if(m&&q){const t=extortGold({b:q.board},{b:o.board},n,"Endorsed "+E.dom);fx.push("Endorsed: extort "+t.toLocaleString()+" from "+q.name);}
      else if(m&&campTgt(pe))fx.push("Endorsed: extort "+campExtort(campTgt(pe),o,n,"Endorsed "+E.dom).toLocaleString()+" from the Bandit Army @ "+campTgt(pe));
      else if(m)flags.push("Endorsed: Extort "+n+" — no player target");
      const bn=!E.bonus&&endorsedBonus(E);if(bn)flags.push("Endorsed: perform "+(bn.dom?"a "+bn.dom:"a "+bn.act)+" action — offered as the next action");}
    if(fin==="Passed"&&AD==="Cunning"&&+RC.CUNNING_EXTORT){const n=+RC.CUNNING_EXTORT+cunningExtortMore();   // a Passed Cunning action Extorts from its target (Endorsed: the action's Extort instead)
      if(q){const t=extortGold({b:q.board},{b:o.board},n,"Passed "+AD);fx.push("Passed: extort "+t.toLocaleString()+" from "+q.name);}
      else if(campTgt(pe))fx.push("Passed: extort "+campExtort(campTgt(pe),o,n,"Passed "+AD).toLocaleString()+" from the Bandit Army @ "+campTgt(pe));
      else flags.push("Passed: Extort "+n+" — no player target");}
    hitShut(hit0);notes.forEach(x=>fx.push(x));}
  if(res.hurt)absolveAll(o,E,fx);
  return res;}
// a Cunning action aimed at a Bandit Army (sub "b:<camp hex>"): its hex, and Extort out of its camp's treasury (an Army away keeps its gold at home; no more than it holds)
function campTgt(pe){const s=String((pe&&pe.rec&&pe.rec.sub)||"");return s.startsWith("b:")&&mapState().camps[s.slice(2)]?s.slice(2):"";}
function campExtort(k,o,n,why){const M=mapState(),c0=M.camps[k],cp=c0&&c0.home&&M.camps[c0.home]?M.camps[c0.home]:c0,t=Math.min(+n||0,Math.max(0,+(cp&&cp.gold)||0));if(!t)return 0;cp.gold-=t;tGold(o.board,t,"Extort from Bandit Army ("+why+")");return t;}
function autoRes(){return TB().auto!==false;}   // default on
// RULES › Resolve: "resolve each Envoy in the same order: choose and perform its action". Dec 4 2026: Envoys resolve strictly in that
// order — the first one not yet resolved (still waiting for its Perform, or for the device that drives its owner) holds every later one.
// Dec 12 2026 (designer): actions resolve in any order — no waiting on earlier Envoys — except a race for a Monument or Wonder: an
// action that builds one waits for each earlier Envoy (resolve order) still to perform whose owner also meets its Holding and Standing
// requirements (gold and a free Ward aside). resolveQueue: Envoys still to apply, in resolve order.
function resolveQueue(Rs){return ((Rs&&Rs.log)||[]).filter(l=>l.kind==="envoy").flatMap(l=>withSlots([l.E])).filter(E=>!(tCur(E.owner).applied||{})[E.id]&&resolveOpen(Rs,E));}
function contestTarget(action,sub){const m=/^(b|w):(.+)$/.exec(String(sub||""));if(!m)return "";const n=m[2];
  if(action==="Build"&&m[1]==="b"&&(R[n]||{}).monument)return n;if(action==="Improve"&&m[1]==="w")return n;return "";}
function canAlsoBuild(E1,action,sub){if(!pfActs(E1).includes(action))return false;const L=pfSubs(E1.owner,action,"")||[],o=L.find(x=>x.v===sub);
  return !!o&&!(o.dis&&/requires /.test(String(o.label||"")));}
// the earlier Envoy E must wait for (its action builds a Monument / Wonder that Envoy's owner could also build), else null
function contestWait(Rs,E,action,sub){const n=contestTarget(action,sub);if(!n||!E)return null;
  for(const E1 of resolveQueue(Rs)){if(E1.id===E.id)return null;if(sameP(E1.owner,E.owner)||!(E1.out==="Passed"||E1.out==="Endorsed"))continue;
    if((tCur(E1.owner).perform||{})[E1.id])continue;if(canAlsoBuild(E1,action,sub))return {E:E1,name:n};}
  return null;}
function contestMsg(w){return w?"Waiting for "+w.E.owner.name+": they resolve first and can also build "+w.name:"";}
// Dec 24 2026 (designer): a Domain's Envoys resolve in the order their players voted (highest Standing first). resolveBefore: the player of
// the same Domain's first earlier Envoy still to perform, else null. A flag for people; an AI seat waits for it.
function resolveBefore(Rs,E){for(const E1 of resolveQueue(Rs)){if(E1.id===E.id)return null;
  if(E1.dom===E.dom&&!sameP(E1.owner,E.owner)&&(E1.out==="Passed"||E1.out==="Endorsed")&&!(tCur(E1.owner).perform||{})[E1.id])return E1.owner;}return null;}
function resolveNext(R){for(const l of (R&&R.log)||[]){if(l.kind!=="envoy")continue;for(const E of withSlots([l.E])){
  if((tCur(E.owner).applied||{})[E.id]||!resolveOpen(R,E))continue;return E;}}return null;}
// Mastermind tokens: one per deciding vote, once the Tally Phase is over (the Envoy's owner's client gives them; tCur(owner).kinged marks it)
function kingGive(R){const need=+(EDICTS["Political Mastermind"]||{}).tokens||0;if(!need||R.ph!=="envoy")return false;let ch=false;
  R.log.forEach(l=>{const E=l.E;if(l.kind!=="envoy"||!E||!(E.king||[]).length||!E.done||!R.tallied)return;const p=E.owner;if((tCur(p).kinged||{})[E.id])return;
    if(!(HOTSEAT||(lockOn()?mine(p):sameP(meP(),p))||(aiOn(p)&&aiDriver())))return;
    const c=tCurW(p);(c.kinged=c.kinged||{})[E.id]=1;ch=true;
    E.king.forEach(k=>{const b=k.who.board;b.kingTok=(+b.kingTok||0)+1;noteAdd(k.who,"Mastermind token "+b.kingTok+"/"+need+": "+(k.a==="S"?"Support":"Oppose")+" on "+envLabel(E));
      if(b.kingTok>=need&&!edictClosed(b,"Political Mastermind")&&!edictIsPending(b,"Political Mastermind",""))edictPend(b,"Political Mastermind","");});});
  return ch;}
function tApply(R){if(kingGive(R))save();if(!autoRes())return;let ch=false,hold=false;
  R.log.forEach(l=>{if(l.kind!=="envoy"||hold)return;withSlots([l.E]).forEach(E=>{if(hold)return;const p=E.owner;
    if((tCur(p).applied||{})[E.id])return;
    if((((tCur(p).perform)||{})[E.id]||{}).edit)return;                               // being changed: waits for the new Perform (Dec 28 2026: the old choice took effect)
    if(!resolveOpen(R,E))return;                                                       // Resolve waits for the end of the Tally Phase
    if(!(HOTSEAT||(lockOn()?mine(p):sameP(meP(),p))||(aiOn(p)&&aiDriver())))return;   // AI seats: resolved by the device that drives them
    const c=tCurW(p);c.applied=c.applied||{};
    if(!aiOn(p)&&(E.out==="Passed"||E.out==="Endorsed")&&!(c.perform||{})[E.id]&&envNoLegal(E)){c.perform=c.perform||{};c.perform[E.id]={skip:1,auto:1,ts:tnow()};}
    const pe=performEval(E);if(!pe&&(E.out==="Passed"||E.out==="Endorsed"))return;   // waits for its Perform (Dec 12 2026: later Envoys don't)
    const fin=pe?pe.out:E.out;c.applied[E.id]={out:fin,f:0,d:0,fx:[],flags:[],dom:E.dom+(E.council?" ("+cTag()+")":""),act:pe&&pe.rec&&pe.rec.action||"",sub:pe&&pe.rec&&pe.rec.sub?pfSubLabel(p,pe.rec.action,pe.rec.target,pe.rec.sub):""};    // marked first: never applied twice
    if(E.slot)c.applied[E.id].dom+=slotLabel(E);if(pe&&pe.rec&&pe.rec.target)c.applied[E.id].tgt=String(pe.rec.target);
    Object.assign(c.applied[E.id],resolveEnvoy(E,pe,fin));recAct(p,E,c.applied[E.id]);ch=true;});});
  if(ch)save();}
// ---- who did what to whom ----
// performed actions on the actor's board (b.tbl.acts, last 60) and Bandit Cunning actions (D.bandit.acts): the Actions card, Turn log and Inbox read them
function recAct(p,E,ap){if(!ap.act)return;const L=PT(p).acts=PT(p).acts||[];if(L.some(x=>x.id===E.id&&x.t===tTurn()))return;
  L.push({id:E.id,t:tTurn(),act:ap.act,dom:ap.dom,out:ap.out,tgt:ap.tgt||"",sub:ap.sub||"",fx:(ap.fx||[]).slice(0,8)});if(L.length>60)L.splice(0,L.length-60);}
function actTgtName(tg){if(!tg)return "";if(String(tg).startsWith("al:"))return allianceLabel(String(tg).slice(3))||"an Alliance";const q=pById(tg);return q?q.name:"";}
function allActs(t){const out=[];
  D.players.forEach(p=>(PT(p).acts||[]).filter(x=>x.t===t).forEach(x=>out.push(Object.assign({key:"p:"+p.id+":"+x.id,pid:String(p.id),who:p.name},x))));
  (BST().acts||[]).filter(x=>x.t===t).forEach((x,i)=>out.push(Object.assign({key:"b:"+x.camp+":"+i+":"+x.act,pid:"",who:"Bandits @ "+x.camp},x)));
  return out;}
// actions aimed at player p (by anyone else) in turns t0..t1
function actsAt(p,ts){return ts.flatMap(allActs).filter(x=>String(x.tgt)===String(p.id)&&x.pid!==String(p.id));}
function actLine(x){return esc(x.who)+' · <b>'+esc(x.act)+'</b>'+(x.tgt?' → '+esc(actTgtName(x.tgt)):'')+(x.sub?' <span class="note">('+esc(x.sub)+')</span>':'')+' <b class="'+tOutCls(x.out)+'">'+esc(x.out)+'</b>';}
function realmActsHTML(qp){const ph=tPhase(),T=tTurn(),t=(ph==="empire"||ph==="council")?T-1:T,L=allActs(t);if(!L.length)return "";
  const me=qp?String(qp.id):"",nHit=L.filter(x=>me&&String(x.tgt)===me&&x.pid!==me).length,open=ph!=="empire"&&ph!=="council";
  return dockCard("Actions — Turn "+t,'<details class="acts-d"'+(open?' open':'')+'><summary class="note">'+L.length+' action'+(L.length===1?'':'s')+(nHit?' · <b class="neg">'+nHit+' targeted you</b>':'')+'</summary>'+L.map(x=>{const hit=me&&String(x.tgt)===me&&x.pid!==me,mine=me&&x.pid===me;
    return '<div class="act-r'+(hit?' hit':mine?' mine':'')+'">'+((x.fx||[]).length?'<details><summary>'+actLine(x)+'</summary><div class="note">'+x.fx.map(kwify).join('<br>')+'</div></details>':actLine(x))+'</div>';}).join("")+'</details>',"acts");}

// ---- host actions ----
// Spring has no Council Phase (SEASONS.Spring): the phase after the Empire Phase is the Envoy Phase
const phShort=ph=>{const n=T_PHL[ph]||ph;return (window.dispName?dispName(n):n).replace(" Phase","");};
// people whose Passed or Endorsed action still waits for its Perform (Dec 28 2026: the Host's bar said "nothing left to do", and moving on lost the action)
function perfOwed(R){if(tPhase()==="empire"&&!setupOn())return empOwed();if(!R||!gameStarted()||!(tPhase()==="envoy"||tPhase()==="council")||!TB().phaseTs)return [];const out=[];
  withSlots(R.envoys||[]).forEach(E=>{const p=E.owner;if(!p||aiOn(p)||E.dom==="Diplomacy"||!(E.out==="Passed"||E.out==="Endorsed")||!resolveOpen(R,E)||(tCur(p).applied||{})[E.id]||envNoLegal(E))return;if(!out.some(q=>sameP(q,p)))out.push(p);});
  return out;}
function tNext(ph){const i=T_PH.indexOf(ph);let nx=T_PH[(i+1)%T_PH.length];if(nx==="council"&&(councilOff()||(tTurn()===1&&!/council/i.test(DATA.startPhase||""))))nx="envoy";if(nx==="envoy"&&courtOff())nx="rest";return nx;}   // Turn 1 has no Season Phase (STARTING_TURN_PHASE_OPENER)
// nobody has an Edict to issue this turn (ERAS personal_envoys 0): the turn has no Court Phase
function courtOff(){return !springDiplo()&&D.players.length>0&&!D.players.some(p=>personalEnvoys(p)>0);}
function tSetPhase(ph){if(ph==="council"&&councilOff())ph="envoy";const t=TB(),old=tPhase();if(ph!==old)courtKeep();inflGenerate(ph);if(ph!==old)clashFin(old);if(ph!==old||!t.phaseTs){let snap;try{snap=JSON.parse(JSON.stringify(D));if(snap.tbl)delete snap.tbl.phaseStart;}catch(e){snap=null;}t.phaseStart=snap?{phase:ph,turn:tTurn(),data:snap}:null;}
  if(typeof PLACE_OPEN!=="undefined"){mtool="Select";PLACE_OPEN=false;}   // a new phase disarms the map's Place tool (no stray placements)
  if(old==="empire"&&ph!=="empire")equipLock();
  t.phase=ph;t.begun=true;t.phaseTs=(ph==="council"||ph==="envoy")?tnow():0;t.skip={};t.extraTime={};t.deadlines={};t.moreUsed={};if(ph==="rest"){restOpen();grantDP();}if(ph==="empire"&&gameStarted()&&!setupOn())armStartStandings();
  if(ph==="council")t.councilTie=null;save();render();}
function tRestartPhase(){const t=TB(),s=t.phaseStart,ph=tPhase();if(!s||s.phase!==ph||s.turn!==tTurn()||!s.data){flash("This phase has no saved restart point");return;}
  if(!confirm("Restart the "+T_PHL[ph]+" from its starting state? Votes, declarations, and effects from this phase will be undone."))return;
  const keep={view:D.view,active:D.active,theme:D.theme,themeV:D.themeV};try{D=JSON.parse(JSON.stringify(s.data));}catch(e){flash("Could not restore the phase start");return;}
  Object.keys(keep).forEach(k=>{if(keep[k]!==undefined)D[k]=keep[k];});normalizeD();reindex();Object.keys(PF).forEach(k=>delete PF[k]);const rt=TB();rt.phase=ph;rt.begun=true;rt.phaseTs=tnow();rt.skip={};rt.extraTime={};rt.deadlines={};rt.councilTie=null;rt.phaseStart=s;
  save();render();flash(T_PHL[ph]+" restarted from its saved starting state");}
function tAdd30(){const R=tSim();if(!R.cur)return;const t=TB(),key=R.cur.key;if(t.deadlines&&t.deadlines[key]!=null)t.deadlines[key]=+t.deadlines[key]+30000;
  else if(isFinite(R.cur.deadline)){t.extraTime=t.extraTime||{};t.extraTime[key]=(+t.extraTime[key]||0)+30000;}
  else{t.deadlines=t.deadlines||{};t.deadlines[key]=tnow()+30000;}save();renderTable();}
// Domain Points gained so far (b.dpGot; an older save starts from the Rest Phases already played, up to DOMAIN_MAX)
function dpGained(p){const b=p.board,per=DATA.dpPerTurn??1;
  if(b.dpGot==null)b.dpGot=Math.min(+RC.DOMAIN_MAX||Infinity,(tTurn()-1)*per+(TB().dpGiven===tTurn()?per:0));return +b.dpGot;}
// a Rest Phase grants Domain Points unless: Renown is already at RENOWN_MAX (none gained), DOMAIN_MAX are gained, or every Domain is at its maximum
function dpRoom(p){const b=p.board;if((D.renown||1)>=(+RC.RENOWN_MAX||30))return 0;if(!DOMAINS.some(d=>(+((b.domains||{})[d])||0)<SOV))return 0;
  return Math.max(0,Math.min(DATA.dpPerTurn??1,(+RC.DOMAIN_MAX||Infinity)-dpGained(p)));}
function grantDP(){const t=TB();if(t.dpGiven===tTurn())return false;const add=D.players.map(dpRoom);t.dpGiven=tTurn();
  D.players.forEach((p,i)=>{if(add[i]>0){p.board.dp=(p.board.dp||0)+add[i];p.board.dpGot=dpGained(p)+add[i];}});checkEdicts();return true;}
// Rest Phase steps 2–3 (Nov 30 2026), once per turn when the Rest Phase opens (or at End turn if it never did): Recover (Endurance, then
// Strained clears; with End turn running the boards), then Sally Forth (AI seats announce theirs; people use the map's Sally Forth button)
function restOpen(){const t=TB();if(t.restDone===tTurn())return;t.restDone=tTurn();t.rec=boardEndOn()?restArmies():null;
  const log=[];if(typeof aiSallies==="function")aiSallies(log);
  interceptSweep();   // Dec 24 2026 (designer; was the Empire Phase): after Sally Forth, clockwise from the Host, each Army may Intercept
  t.restLog=log;}
function atTable(){const s=seated();return s.length?s:D.players;}   // an empty seat doesn't hold the table up
// Dec 28 2026: the game ends after its last turn (RC.GAME_TURN_LIMIT). End turn used to start another turn, whose Empire Phase could still
// change the Renown. Now it finishes the Rest Phase, scores what is pending and stops; the Host may play on (t.playOn: DO.endturn)
function lastTurnDone(){const n=+RC.GAME_TURN_LIMIT||0;return n>0&&tTurn()>=n;}
function endTurnLabel(){return TB().over===tTurn()?"Play on":lastTurnDone()&&!TB().playOn?"End game":"End turn";}
function gameEnds(){const t=TB();if(t.over===tTurn()){save();render();return;}
  const old=t.edictNews&&t.edictNews.turn===tTurn()?t.edictNews.list:[];edictEnd();checkEdicts();t.edictNews.list=old.concat(t.edictNews.list);   // a capital taken this turn: Overlord
  t.over=tTurn();t.hist=t.hist||{};t.hist[tTurn()]=Object.assign(t.hist[tTurn()]||{},{sum:summaryLines(tTurn())});save();render();}
// the final count (RULES > How to Win): own Renown, +1 in the largest Alliance, -1 with War Weariness; a Vassal can't win; ties share the victory
function gameOverHTML(){const t=TB();if(!t.over||t.over!==tTurn())return "";const L=sideScores(),can=x=>x.pids.some(id=>!(RC.VASSAL_SHARES_WIN===false&&isVassal(id))),top=Math.max(...L.filter(can).map(x=>x.edicts));
  return dockCard("The game ends — final Renown",L.map(x=>{const w=can(x)&&x.edicts===top;return x.pids.map(id=>{const p=pById(id),v=RC.VASSAL_SHARES_WIN===false&&isVassal(id),n=renownNote(p),s=v?edictTotal(p):x.edicts;
    return '<div class="tb-row">'+tName(p)+'<span style="flex:1" class="note">'+esc(n)+'</span>'+(w&&!v?'<b class="pos">wins</b> ':'')+'<b>'+s+'</b></div>';}).join("");}).join(""),"now");}
function dpOwed(){return atTable().filter(p=>(p.board.dp||0)>0);}
function tEndTurn(){courtKeep();{restOpen();const g=grantDP(),ow=dpOwed();   // RULES › Rest Phase: Recover and Sally Forth (restOpen) before the Domain Point (Dec 5 2026; End turn from another phase granted it first)
    if(ow.length&&!(ADMIN&&confirm("Domain Points unspent ("+ow.map(p=>p.name).join(", ")+"). End the turn anyway?"))){
      flash("Spend Domain Points first: "+ow.map(p=>p.name+" "+p.board.dp).join(", "));if(g||tPhase()!=="rest")TB().phase="rest";save();render();return;}}
  const t=TB(),ord=tOrder();
  if(autoRes())D.players.forEach(p=>{const ap=tCur(p).applied||{};p.board.condemned=Object.values(ap).filter(a=>a.out==="Condemned").length;});
  {const vz=vassalizeDue();if(vz.length){t.restLog=(t.restLog||[]).concat(vz);vz.forEach(x=>flash(x));}}   // end of the Rest Phase: Vassalization
  if(lastTurnDone()&&!t.playOn){gameEnds();return;}   // RULES > How to Win: the game ends after Winter of the last Year
  const endedSeason=curSeason(),r0=D.renown||1;
  D.renown=Math.min(+RC.RENOWN_MAX||30,r0+(DATA.renownPerTurn??1));            // Rest Phase 3: gain Renown (stops at RENOWN_MAX)
  syncCollapse(tTurn()+1);                                                      // reaching the Decline Era: it begins with the next turn
  // Rest Phase 4: Domain Points were granted when the Rest Phase opened (grantDP); End turn is held above until they're spent
  restOpen();const rec=t.rec||null;                                             // Rest Phase Recover + Sally Forth (restOpen; already run if the Rest Phase opened)
  stepSeason(1);                                                                // new turn's Season: its Empire Phase income applies below
  if(RC.AGE_YEAR_SEASON&&curSeason()===RC.AGE_YEAR_SEASON)D.yearsGone=(+D.yearsGone||0)+1;   // AGE_YEAR_SEASON: the Year advances
  if(ord.length>1){t.host=String(ord[1].id);t.hostSet=true;}   // Rest Phase 4: the Host token passes clockwise (every turn, Spring included)
  {const R0=tSim();D.players.forEach(p=>{if(fxOf(p,"carry").length)PT(p).carry={turn:tTurn()+1,n:Math.max(0,(R0.pool[p.id]||inflPool(p))-(R0.spent[p.id]||0))};});}
  const ended=tTurn();{const sm=summaryLines(ended);t.hist=t.hist||{};t.hist[ended]=Object.assign(t.hist[ended]||{},{sum:sm});}D.players.forEach(p=>{delete PT(p).clash;delete PT(p).empSkip;});t.turn=ended+1;t.phase="empire";t.phaseTs=0;t.skip={};t.councilTie=null;   // next turn begins: its Empire Phase
  if(boardEndOn()){const E=empirePhase(rec);
    t.hist=t.hist||{};t.hist[ended]={turn:ended,season:endedSeason,next:curSeason(),renown:[r0,D.renown],rows:E.rows,realm:(t.restLog||[]).concat(E.log),sum:(t.hist[ended]||{}).sum||[]};
    Object.keys(t.hist).map(Number).sort((a,b)=>b-a).slice(6).forEach(k=>delete t.hist[k]);}
  else if(banditAuto()){BST()._t=tTurn();const sk=banditSkims();if(sk.length)creditSkims(sk);provinceCampExtort().forEach(x=>bLog(x));runBanditMechanics();delete BST()._t;}   // Season step, then Bandits
  expireBlocks();   // already done inside empirePhase; this covers a turn without it
  negPayments();   // already paid inside empirePhase's Season step; this covers a turn without the Season step (boards not run)
  save();render();}
// change the seat count; never below the lobby's players (or those seated). Shrinking removes empty seats first —
// the highest-numbered empty seat each time — shifting later seats down, so the clockwise order is kept and no one is unseated
function setSeats(want){const cur=tSeats(),floor=seatFloor(),n=Math.max(floor,Math.min(12,+want||floor));
  if(n<cur){const m=seatMap(),row=[];for(let i=0;i<cur;i++)row.push(m[i]||null);
    while(row.length>n){let j=-1;for(let i=row.length-1;i>=0;i--)if(!row[i]){j=i;break;}if(j<0)break;row.splice(j,1);}
    row.forEach((p,i)=>{if(p){const x=PT(p);if(x.seat!==i)x.seat=i;}});}
  TB().seats=n;return n;}
function tAutoSeat(){const m=seatMap(),n=tSeats();let i=0;
  D.players.filter(p=>!Object.values(m).includes(p)).forEach(p=>{while(i<n&&m[i])i++;if(i<n){const x=PT(p);x.seat=i;x.seatTs=tnow();m[i]=p;}});
  save();render();}

// ---- rendering ----
let T_SIG="";
function tSig(R){return [tPhase(),tTurn(),R.waiting||"",R.cur?R.cur.key:"",R.log.length,R.done?1:0,R.councilDom||"",
  D.players.map(p=>Object.keys(tCur(p).applied||{}).length+"/"+Object.keys(tCur(p).perform||{}).length).join(","),
  JSON.stringify(R.spent)].join("|");}
function tName(p){return pTok(p,14)+esc(p.name);}
function tVoteTxt(v){return v.a==="S"?'<span class="pos">+'+v.x+'</span>':v.a==="O"?'<span class="neg">−'+(v.eff!==undefined&&v.eff!==v.x?v.eff+'</span><span class="note"> (paid '+v.x+')</span>':v.x+'</span>'):'<span class="note">'+(v.timeout?"abstain (vote timer ran out)":v.forced?"abstain (skipped by the Host)":v.broke?"abstain (no Influence)":v.nocap?"abstain (Max Influence 0)":v.silenced?"abstain ("+v.silenced+")":v.twoPlayer?"abstain (two players: no votes)":v.noVote?"abstain (can't vote)":v.auto?"abstain (auto-abstain is on)":"abstain")+'</span>';}
// Execution Dock (short paths): v's first Oppose of the Envoy Phase counts {n} more; 0 once it has Opposed (R.oppUsed). With a Domain
// (Chandlery, Dec 25 2026): v's first Oppose on an Envoy of that Domain
function oppUpNow(R,v,dom){R.oppUsed=R.oppUsed||{};const L=fxOf(v,"oppUp").filter(f=>f.dom?f.dom===dom&&!R.oppUsed[v.id+":"+dom]:!R.oppUsed[v.id]);return {n:L.reduce((a,f)=>a+f.val*(f.q||1),0),src:L.map(f=>f.src).join(" + ")};}
function envBadges(E,R,v){const b=[];
  if(R&&v){const up=oppUpNow(R,v,E.dom);if(up.n&&!opposeBlock(v,E))b.push(esc(up.src)+": your Oppose +"+up.n);}
  if(E.dom==="Industry")b.push(esc(RC.INDUSTRY_OF_PEACE||"Industry of Peace")+": Oppose only if at war with "+esc(E.owner.name));
  fxOf(E.owner,"noOppose").filter(f=>f.dom===E.dom).forEach(f=>b.push(esc(f.src)+": no Oppose"+(f.lower?" (lower "+esc(f.lower)+")":"")));
  fxOf(E.owner,"jester").filter(f=>!f.dom||f.dom===E.dom).forEach(f=>b.push(esc(f.src)+": "+(f.n===1?"1st":"2nd")+" Oppose −"+f.val));
  fxOf(E.owner,"failPass").forEach(f=>b.push(esc(f.src)+": Fail → Pass"));
  return b.map(x=>'<span class="tb-b">'+x+'</span>').join(" ");}
function innateTxt(E){const pts=innateParts(E.owner,E.dom,E.council);
  return 'innate '+E.innate+(pts.length>1?' <span class="note">= '+pts.map(x=>esc(String(x.src))+' '+x.val).join(' + ')+'</span>':'');}
function tOutCls(o){return o==="Endorsed"||o==="Passed"?"pos":"neg";}
function tPerformHtml(E){if(!(E.out==="Passed"||E.out==="Endorsed"))return "";
  const pe=performEval(E),rec=((tCur(E.owner).perform)||{})[E.id]||{},mine=canAct(E.owner),ap=(tCur(E.owner).applied||{})[E.id];
  let h='<div class="tb-perf">';
  if(pe&&pe.skip){h+='<span class="note">Skipped — '+(rec.auto?'nothing legal to perform':'no action')+'</span>'+(ap?apLines(ap):'');}
  else if(pe&&pe.accepted){h+='<b class="neg">'+esc(pe.out)+'</b> <span class="note">— '+esc((rec.tried||[]).join(", ")||"no action")+(pe.tgt?' against '+esc(pe.tgt.name):'')+' would fail (net '+pe.adj+')</span>'+(ap?apLines(ap):'');}
  else if(pe&&!rec.edit){const rf=actReqFlag(E.owner,pe.rec.action),rs=actRestrict(E.owner,pe.rec.action,pe.tgt),rd=actRiders(E.owner,pe.rec.action,pe.tgt);
    const rc=recoupNote(E.owner,pe.rec.action,pe.out),sl=pe.rec.sub?pfSubLabel(E.owner,pe.rec.action,pe.rec.target,pe.rec.sub):"";
    const mf=pe.out==="Passed"||pe.out==="Endorsed"?moveSpeedFlag(E.owner,pe.rec.action,pe.rec.sub):"";
    h+=(rc?'<span class="tb-b">'+esc(rc)+'</span> ':'')+(rf?'<span class="tb-b">⚑ requires '+esc(rf)+'</span> ':'')+(mf?'<span class="tb-b">⚑ '+esc(mf)+'</span> ':'')+rs.map(x=>'<span class="tb-b">⚑ '+esc(x)+'</span> ').join('')+(rd.length?'<span class="note">'+rd.map(esc).join(' · ')+'</span> ':'')+'Performed <b>'+esc(pe.rec.action)+'</b>'+
      (pe.tgt?' → '+tName(pe.tgt):String(pe.rec.target||"").startsWith("al:")?' → '+esc(allianceLabel(pe.rec.target.slice(3))):'')+(sl?' · '+esc(sl):'')+
      (pe.parts.length?' · '+pe.parts.map(x=>esc(x.src)+' '+sgn(x.val)).join(', ')+' → net <b>'+pe.adj+'</b>':'')+
      ' <b class="'+tOutCls(pe.out)+'">'+pe.out+'</b>'+(pe.saved?' <span class="tb-b">'+esc(pe.saved)+': Fail → Pass</span>':'')+(pe.capped?' <span class="tb-b">'+esc(pe.capped)+': Endorsed → Passed</span>':'');
    if(ap)h+=apLines(ap)+pendingOf(E.owner.board).filter(x=>x.id===E.id).map(x=>'<div class="apl"><div class="fl">⚑ '+esc(x.act+": "+x.msg)+
      (canAct(E.owner)?' <button class="tb-mini" data-do="pendone" data-env="'+esc(x.id)+'" data-who="'+E.owner.id+'">done</button>':'')+'</div></div>').join("");
    else if(pe.out==="Failed"&&mine&&!rec.whisperLock)h+='<div class="note">Would fail — you may instead perform a different '+esc(E.dom)+' action against the same target. '+
      '<button data-do="perfedit" data-env="'+esc(E.id)+'" data-who="'+E.owner.id+'">change action</button></div>';
    else if(mine&&!rec.whisperLock)h+=' <button class="tb-mini" data-do="perfedit" data-env="'+esc(E.id)+'" data-who="'+E.owner.id+'">edit</button>';
    else if(rec.whisperLock)h+='<div class="note">Declared and locked by Whispering Undercroft.</div>';
    if(E.dom==="Diplomacy"&&(mine||rec.declined)&&!rec.whisperLock)h+=' <button class="tb-mini'+(rec.declined?' on':'')+'" data-do="declined" data-env="'+esc(E.id)+'" data-who="'+E.owner.id+'"'+(mine?'':' disabled')+
      ' title="no one agreed: the action fails (Diplomatic Mission)">'+(rec.declined?'declined ✓':'declined')+'</button>';}
  else if(mine)h+=pfForm(E,rec);
  else h+='<span class="note">awaiting '+esc(E.owner.name)+"'s action</span>";
  return h+'</div>';}
// ---- Summary: what happened this turn, one line per Envoy / Outlaw Country / player ----
function summaryLines(T){const L=[],H=TB().hist||{},h=H[T-1],B=BST();
  if(h){(h.realm||[]).forEach(x=>L.push({k:"Empire",t:x}));(h.rows||[]).forEach(r=>{if((r.done||[]).length)L.push({k:"Timers",t:r.name+": "+r.done.join(" · ")});});}
  const by={};(B.slog||[]).filter(x=>x.t===T).forEach(x=>{const k=x.pid||"-";(by[k]=by[k]||[]).push(x.m);});
  Object.keys(by).forEach(k=>L.push({k:"Bandits",t:(k==="-"?"Bandits":pname(k)+"'s Outlaw Country")+": "+by[k].join(" · ")}));
  D.players.forEach(p=>{const c=PT(p).cur;if(!c||c.turn!==T)return;Object.keys(c.applied||{}).forEach(id=>{const a=c.applied[id];
      L.push({k:"Envoy",t:p.name+" · "+(a.dom||id.split(":")[2]||"Council")+" · "+a.out+(a.act?" · "+a.act+(a.sub?" ("+a.sub+")":""):"")+courtTxt(T,id)+((a.fx||[]).length?" — "+a.fx.join("; "):"")});});
    (c.notes||[]).forEach(x=>L.push({k:"Notice",t:p.name+" · "+x}));});
  if(T===tTurn()){let R=null;try{R=tSim();}catch(e){R=null;}   // envoys resolved this turn but not applied (auto-resolve off / another client's envoy)
    ((R&&R.log)||[]).forEach(l=>{if(l.kind!=="envoy")return;const E=l.E,p=E.owner,c=p&&PT(p).cur;if(!p||(c&&c.turn===T&&(c.applied||{})[E.id]))return;
      L.push({k:"Envoy",t:p.name+" · "+(E.dom+(E.council?" ("+cTag()+")":""))+" · "+E.out+(autoRes()?"":" · apply by hand")});});}
  const dp=D.players.map(p=>{const x=(p.board.dpLog||[]).filter(y=>y.turn===T).map(y=>y.dom);return x.length?p.name+" "+x.join(", "):"";}).filter(Boolean);
  if(dp.length)L.push({k:"Domain Points",t:dp.join(" · ")});
  return L;}
// ---- CHRONICLE: macro events as story lines (templates: worldbuilding CHRONICLE; on/off per event there) ----
// Hooks: chronTick() diffs a snapshot on every save (monument, wonder, war_pair, peace, vassal, vassal_end, besieged, era);
// direct calls: warOn (war, the declarer known), endBattle (battle), captureTransfer (capture), sackApply (sack), resolveEnvoy (condemned), growCamps (bandit_army).
const CHR=(DATA.placeNames||{}).chronicle||null;
function chronOn(){return !!D.started||tTurn()>1||(D.players||[]).some(p=>(p.board.turn||0)>0);}
function chron(ev,v){if(!CHR||!chronOn())return;const E=CHR[ev];if(!E||E.on===false||!(E.lines||[]).length)return;
  const vars=Object.assign({era:currentEra()},v||{}),txt=E.lines[Math.floor(Math.random()*E.lines.length)].replace(/\{(\w+)\}/g,(_,k)=>vars[k]!=null?String(vars[k]):"?");
  D.chron=D.chron||[];D.chron.push({t:tTurn(),y:curYear(),s:curSeason(),ev,txt,k:vars.key||null});}
function chronSnap(){const o={era:currentEra(),mon:{},won:{},war:{},vas:{},cap:{}};
  D.players.forEach(p=>{const b=p.board;
    (b.placed||[]).filter(q=>(R[q.name]||{}).monument&&!(q.bt>0)&&!q.fac).forEach(q=>{o.mon[p.id+"|"+q.name]=String(q.sid);});
    Object.keys(b.wonders||{}).filter(n=>b.wonders[n]&&!((b.itimer||{})[n]>0)).forEach(n=>{o.won[p.id+"|"+n]=1;});});
  const d=diplo();Object.keys(d.pairs).forEach(k=>{if(d.pairs[k].war)o.war[k]=1;});Object.keys(d.suzerain).forEach(k=>{if(d.suzerain[k])o.vas[k]=String(d.suzerain[k]);});
  realmTimers().filter(t=>t.kind==="siege").forEach(t=>{const p=pById(t.tp),s=p&&settById(p,t.sid);if(s&&s.capital)o.cap[t.tp+"|"+t.sid]=t.by!=null?String(t.by):"b";});
  return o;}
function chronTick(){if(!CHR||!D.players)return;let n;try{n=chronSnap();}catch(e){return;}const o=D.chronSnap;D.chronSnap=n;if(!o||!chronOn())return;
  const sn=(pid,sid)=>{const p=pById(pid),s=p&&settById(p,sid);return s?(s.name||s.tier):"?";};
  Object.keys(n.mon).filter(k=>!o.mon[k]).forEach(k=>{const [pid,h]=k.split("|");chron("monument",{player:pname(pid),holding:h,settlement:sn(pid,n.mon[k])});});
  Object.keys(n.won).filter(k=>!o.won[k]).forEach(k=>{const [pid,h]=k.split("|");chron("wonder",{player:pname(pid),holding:h});});
  Object.keys(n.war).filter(k=>!o.war[k]&&!(D.chron||[]).some(e=>e.ev==="war"&&e.k===k&&e.t===tTurn())).forEach(k=>{const [a,b]=k.split("|");chron("war_pair",{player:pname(a),other:pname(b)});});
  Object.keys(o.war).filter(k=>!n.war[k]).forEach(k=>{const [a,b]=k.split("|");chron("peace",{player:pname(a),other:pname(b)});});
  Object.keys(n.vas).filter(k=>o.vas[k]!==n.vas[k]).forEach(k=>chron("vassal",{player:pname(k),other:pname(n.vas[k])}));
  Object.keys(o.vas).filter(k=>!n.vas[k]).forEach(k=>chron("vassal_end",{player:pname(k),other:pname(o.vas[k])}));
  Object.keys(n.cap).filter(k=>!o.cap[k]).forEach(k=>{const [pid,sid]=k.split("|");chron("besieged",{player:pname(pid),other:n.cap[k]==="b"?"Bandits":pname(n.cap[k]),settlement:sn(pid,sid)});});
  if(o.era&&n.era!==o.era)chron("era",{era:n.era});}
function chronDate(e){return (e.s||"")+(e.y!=null?", Year "+e.y:"")+" · Turn "+e.t;}
function empireChecklistHTML(){const sea=curSeason(),auto=boardEndOn();
  const L=[["Timers tick, finished builds resolve","board:board","Board"],
    ["Each Empire Phase effects, incl. Domain Standing effects","reference#refStanding","Standings"],
    ["Build","table","Actions"],
    ["Season: "+sea+(seaFx(sea)?" — "+seaFx(sea).replace(/\.$/,""):"")+"; "+(sea==="Winter"?"Tax Income, then the Winter bill":"this Season's income")+", then Extorts and the Renown check","board:summary","Totals"],
    banditsOff()?["Insurrections","",""]:["Host resolves Bandits","table#tBanditBox","Bandits"],
    ["Gain Influence & Envoys","",""],["Public Order (Faith − Doubt)","board:summary","Totals"],
    equipOn()?["Equip: Retinue type and equipment","board#armyList","Armies"]:null].filter(Boolean);
  return '<div class="tb-check">'+L.map(x=>'<div>'+esc(x[0])+(x[1]?' <a href="#" data-goto="'+x[1]+'">'+x[2]+' ▸</a>':' <span class="note">(this panel)</span>')+'</div>').join("")+
    '</div>'+equipListHTML();}
// which tree charts are open (per device); the whole section's state too
let TREE_OPEN=new Set(),TREE_SEC=true;
try{TREE_OPEN=new Set(JSON.parse(localStorage.getItem("renown_tree_open")||"[]"));TREE_SEC=localStorage.getItem("renown_tree_sec")!=="0";}catch(e){}
function treeSave(){try{localStorage.setItem("renown_tree_open",JSON.stringify([...TREE_OPEN]));localStorage.setItem("renown_tree_sec",TREE_SEC?"1":"0");}catch(e){}}
document.addEventListener("click",e=>{
  const sm=e.target.closest("#refTree details.tchart > summary");
  if(sm){const d=sm.parentElement,t=d.dataset.t;if(d.open)TREE_OPEN.delete(t);else TREE_OPEN.add(t);treeSave();return;}   // user toggles only
  const ss=e.target.closest("#refTree > summary");if(ss){TREE_SEC=!ss.parentElement.open;treeSave();return;}
  const rr=e.target.closest("#refRaw");if(rr){REF_RAW=rr.checked;try{localStorage.setItem("renown_refraw",REF_RAW?"1":"0");}catch(_){}render();return;}
  const rc=e.target.closest("#refCul");if(rc){REF_CUL=rc.checked;try{localStorage.setItem("renown_refcul",REF_CUL?"1":"0");}catch(_){}render();return;}
  const b=e.target.closest("#refTree [data-tree]");if(b){e.preventDefault();const all=b.dataset.tree==="open";
    document.querySelectorAll("#refTree details.tchart").forEach(d=>{d.open=all;if(all)TREE_OPEN.add(d.dataset.t);else TREE_OPEN.delete(d.dataset.t);});treeSave();}});
// Raw Materials present on the map (terrain or resource nodes, as the Reach check), and every Holding a chain can reach from them
let REF_RAW=true;try{REF_RAW=localStorage.getItem("renown_refraw")!=="0";}catch(e){}
function mapRaws(){const M=mapState(),g=M.grid;if(!g)return null;const V=decodeGrid(g),out=new Set();
  Object.keys(V.hex).forEach(k=>{const h=V.hex[k];if(nodesMode()){if(h.res&&RES_NODE[h.res])out.add(RES_NODE[h.res]);}
    else (((TREF.terrain||{})[RULE_NAME[h.t]]||{})["Raw Materials"]||[]).forEach(n=>out.add(n));});return out;}
function refRawAvail(){if(!REF_RAW)return null;const raws=mapRaws();if(!raws)return null;const ok=new Set();
  NAMES.forEach(n=>{const r=R[n]||{};if(r.root&&(!rawRes(n)||raws.has(n)))ok.add(n);});
  let ch=true;while(ch){ch=false;NAMES.forEach(n=>{if(ok.has(n))return;const e=effList(n);if((!e.length&&!R[n].root)||e.some(h=>ok.has(h))){ok.add(n);ch=true;}});}
  return ok;}
// "only Holdings my Culture uses": the active board's culture (Self-made: the culture its Domain Standings match) — cultureSet
let REF_CUL=false;try{REF_CUL=localStorage.getItem("renown_refcul")==="1";}catch(e){}
function refCulture(){return cultureOf(S)||derivedCulture(S);}
function refAvail(){const raw=refRawAvail(),c=REF_CUL?refCulture():null,cs=c?cultureSet(c):null;
  if(!cs)return raw;if(!raw)return cs;return new Set([...raw].filter(n=>cs.has(n)));}
// opt (Escalation): only = the Holdings to chart (rows / columns left empty are closed up), body(n) = a box's text instead of its effect
function treeHTML(opt){opt=opt||{};const T=DATA.tree;if(!T)return '<div class="note">No layout.json next to the generator — tree unavailable.</div>';
  const NH0=62,CG=44,RG=10,AV=Math.max(600,((document.getElementById("viewReference")||{}).clientWidth||window.innerWidth)-70),EC="#6a6a72",E0=T.edges||{},DC={Industry:"#2E5A8C",Prowess:"#9E2B25",Cunning:"#3a3a40",Piety:"#C6A024"};
  // box colour: the Domain of the highest Standing in the unlock (ties: the first listed)
  const dom=n=>{const d=holdCat(n);return DC[d]?d:"";};
  const AVS=opt.only?null:refAvail(),LC=legalCtx(),PM=planMarks();
  return T.charts.map(c=>{if(AVS&&R[c.title]&&!AVS.has(c.title))return "";   // a root chart whose Raw Material is off the map: its reachable Holdings show under their other roots
    // the reference tree is the full tree: the culture view filter applies to the catalog only
    let N=Object.fromEntries(Object.entries(c.nodes).filter(([k])=>(!AVS||AVS.has(k))&&(!opt.only||opt.only.has(k))));const ks=Object.keys(N);if(!ks.length||(opt.need&&!ks.some(opt.need)))return "";   // need: a chart must hold one of these
    if(opt.only){const cs=[...new Set(ks.map(k=>N[k][0]))].sort((a,b)=>a-b),rs=[...new Set(ks.map(k=>N[k][1]))].sort((a,b)=>a-b);   // close up the gaps
      N=Object.fromEntries(ks.map(k=>[k,[cs.indexOf(N[k][0]),rs.indexOf(N[k][1])]]));}
    const E={...E0};(c.links||[]).forEach(([p,k])=>{E[p]=(E[p]||[]).concat([k]);});   // chart-only links (e.g. Naturals into Manor House)
    const mc=Math.max(...ks.map(k=>N[k][0])),mr=Math.max(...ks.map(k=>N[k][1]));
    const NW=Math.round(Math.max(150,Math.min(200,(AV-mc*CG)/(mc+1)))),W=(mc+1)*NW+mc*CG;   // boxes shrink to fit the window
    // header: name, ◆ Monument (built = the green outline, .tn.have); under it Natural, the Domain unlock and the Infrastructure requirement (🔒 / red while not met)
    const inner=n=>{const r=R[n]||{},have=(PC[n]||0)>0,us=unlockStatus(n),ir=(r.mreq||[]).length?reqStatus(r,LC.have,LC.craft,LC.tc).earned:true,
        un=r.unlock_raw&&r.unlock_raw!=="-"&&r.unlock_raw!=="\u2014";
      return '<div class="tnh"><span class="gk" data-gk="'+(GK_BY[esc(n)]??"")+'">'+esc(n)+'</span>'+(r.monument?' ◆':'')+'</div>'+
        (un||r.mreq_raw||NATURAL.has(n)||r.hamlet_only?'<div class="tnr">'+(NATURAL.has(n)?'<span class="tnu tn-nat gk" data-gk="'+(GK_BY.Natural??"")+'">Natural</span>':'')+(r.hamlet_only?'<span class="tnu">Hamlet only</span>':'')+(un?'<span class="tnu'+(us.ok?'':' bad')+'" title="Unlock: '+esc(r.unlock_raw)+'">'+(us.ok?'':'🔒')+esc(r.unlock_raw)+'</span>':'')+
          (r.mreq_raw?'<span class="tnu'+(ir?'':' bad')+'" title="Requires: '+esc(r.mreq_raw)+'">'+(ir?'':'🔒')+'🏛 '+esc(r.mreq_raw)+'</span>':'')+'</div>':'')+
        '<div class="tnc">'+(opt.body?opt.body(n):(r.combo?kwify(r.combo,n):"—"))+'</div>';};
    // one box height per row: the tallest box in that row at this width, so each row stays level and no effect text is cut
    const RH=(()=>{const m=document.createElement("div");m.style.cssText="position:absolute;visibility:hidden;left:-9999px;top:0";
      m.innerHTML=ks.map(n=>'<div class="tn" style="position:static;width:'+NW+'px;height:auto">'+inner(n)+'</div>').join("");
      document.body.appendChild(m);const rh=Array(mr+1).fill(NH0);
      [...m.children].forEach((e,i)=>{const r=N[ks[i]][1];rh[r]=Math.max(rh[r],Math.ceil(e.getBoundingClientRect().height));});m.remove();return rh;})();
    const RY=RH.reduce((a,h,i)=>{a.push(i?a[i-1]+RH[i-1]+RG:0);return a;},[]),nh=k=>RH[N[k][1]];
    const H=RY[mr]+RH[mr]+RG;
    const px=k=>[N[k][0]*(NW+CG),RY[N[k][1]]];let paths="";
    // edges: orthogonal routes with rounded corners; line stops at the arrow base so the head is a clean triangle touching the box
    const AL=7,RAD=5,used=new Set(),slot={};
    const rp=raw=>{const pts=raw.filter((p,i)=>!i||p[0]!==raw[i-1][0]||p[1]!==raw[i-1][1]).filter((p,i,a)=>!(i>0&&i<a.length-1&&((a[i-1][0]===p[0]&&p[0]===a[i+1][0])||(a[i-1][1]===p[1]&&p[1]===a[i+1][1]))));
      let d='M'+pts[0][0]+','+pts[0][1];
      for(let i=1;i<pts.length-1;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],[cx,cy]=pts[i+1],l1=Math.hypot(bx-ax,by-ay),l2=Math.hypot(cx-bx,cy-by),r=Math.min(RAD,l1/2,l2/2);
        d+=' L'+(bx-(bx-ax)/l1*r)+','+(by-(by-ay)/l1*r)+' Q'+bx+','+by+' '+(bx+(cx-bx)/l2*r)+','+(by+(cy-by)/l2*r);}
      const e=pts[pts.length-1];return d+' L'+e[0]+','+e[1];};
    const edge=(col,pts,extra)=>{used.add(col);return '<path stroke="'+col+'"'+(extra||'')+' d="'+rp(pts)+'" marker-end="url(#tarw-'+col.slice(1)+')"/>';};
    // incoming forward links share a child's left edge: spread entry points only when there is more than one
    ks.forEach(n=>(E[n]||[]).filter(k=>N[k]&&N[k][0]>N[n][0]).forEach(k=>{(slot[k]=slot[k]||[]).push(n);}));
    // each incoming line enters at its source's height when that falls on the box (straight, no jog), else at the nearest edge band;
    // entries keep source order and stay >= 9px apart
    const EY={};const entryY=(k,n)=>{if(!EY[k]){const by=px(k)[1],lo=by+14,hi=by+nh(k)-10,L=slot[k].slice().sort((a,b)=>N[a][1]-N[b][1]||N[a][0]-N[b][0]),
        y=L.map(q=>Math.min(hi,Math.max(lo,px(q)[1]+nh(q)/2)));for(let i=1;i<y.length;i++)y[i]=Math.max(y[i],y[i-1]+9);
        for(let i=y.length-1;i>=0;i--){if(y[i]>hi)y[i]=hi;if(i<y.length-1&&y[i]>y[i+1]-9)y[i]=y[i+1]-9;}
        EY[k]={};L.forEach((q,i)=>EY[k][q]=y[i]);}return EY[k][n];};
    // routing: try the short route first; if a straight run would cross another box, drop into the gap between rows instead
    const box=ks.map(k=>{const [x,y]=px(k);return [k,x-2,y-2,x+NW+2,y+nh(k)+2];});
    const hit=(pts,skip)=>{for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx_,by_]=pts[i],x0_=Math.min(ax,bx_),x1_=Math.max(ax,bx_),y0_=Math.min(ay,by_),y1_=Math.max(ay,by_);
        for(const [k,l,t,r,b] of box){if(skip.includes(k))continue;if(x1_>l&&x0_<r&&y1_>t&&y0_<b)return true;}}return false;};
    const gapY=(row,down)=>down?RY[row]+RH[row]+RG/2:RY[row]-RG/2;
    const pick=(c,skip)=>c.find(p=>!hit(p,skip))||c[c.length-1];
    ks.forEach(n=>{const kids=(E[n]||[]).filter(k=>N[k]&&N[k][0]>N[n][0]);if(!kids.length)return;
      // each parent gets its own lane (x offset by row), so merging lines stay traceable; all edges one neutral grey (box borders carry the Domain colour)
      const [x0,y0]=px(n),x1=x0+NW,y1=y0+nh(n)/2,fx=x1+8+(N[n][1]%4)*5,col=EC;
      kids.forEach(k=>{const [bx,by]=px(k),ey=entryY(k,n),tip=bx-1-AL,gx=bx-16-(N[n][1]%4)*5,down=ey>y1,gy=gapY(N[n][1],down);
        paths+=edge(col,pick([[[x1,y1],[fx,y1],[fx,ey],[tip,ey]],[[x1,y1],[gx,y1],[gx,ey],[tip,ey]],
          [[x1,y1],[fx,y1],[fx,gy],[gx,gy],[gx,ey],[tip,ey]]],[n,k]));});});
    // same-column links: a lane in the gap left of the column (downward and upward links get separate lanes)
    // zag: a link into the box directly above/below (same column, next row) is a straight vertical step
    ks.forEach(n=>(E[n]||[]).filter(k=>N[k]&&N[k][0]===N[n][0]&&Math.abs(N[k][1]-N[n][1])===1).forEach(k=>{const [x0,y0]=px(n),[,by]=px(k),dn=by>y0,cx=x0+Math.round(NW/2),col=EC;
      paths+=edge(col,[[cx,dn?y0+nh(n):y0],[cx,dn?by-1-AL:by+nh(k)+1+AL]]);}));
    ks.forEach(n=>(E[n]||[]).filter(k=>N[k]&&N[k][0]===N[n][0]&&Math.abs(N[k][1]-N[n][1])!==1).forEach(k=>{const [x0,y0]=px(n),[,by]=px(k),dn=by>y0,lx=x0-(dn?14:26),col=EC,
        sy=y0+nh(n)/2+(dn?6:-6),ty=by+nh(k)/2+(dn?-6:6);
      paths+=edge(col,[[x0,sy],[lx,sy],[lx,ty],[x0-1-AL,ty]]);}));
    // backward links (a Mastery that needs a later Holding): dashed, leaving left, running in the row gap, entering the child's right edge
    ks.forEach(n=>(E[n]||[]).filter(k=>N[k]&&N[k][0]<N[n][0]).forEach(k=>{const [x0,y0]=px(n),[bx,by]=px(k),rx=bx+NW+12,col=EC,
        sy=y0+nh(n)-8,ty=by+nh(k)-8,lx=x0-12,down=by>=y0,gy=gapY(N[n][1],down);
      const pts=pick([[[x0,sy],[rx,sy],[rx,ty],[bx+NW+1+AL,ty]],[[x0,sy],[lx,sy],[lx,gy],[rx,gy],[rx,ty],[bx+NW+1+AL,ty]]],[n,k]);
      paths+='<g><title>'+esc(k)+' Mastery needs '+esc(n)+'</title>'+edge(col,pts,' stroke-dasharray="4 3"')+'</g>';}));
    const nodes=ks.map(n=>{const [x,y]=px(n),r=R[n]||{},col=DC[dom(n)]||"#6a6a72",have=(PC[n]||0)>0;
      return '<div class="tn'+(r.monument?' mon':'')+(have?' have':'')+planCls(PM,n)+'" data-pn="'+esc(n)+'" style="left:'+x+'px;top:'+y+'px;width:'+NW+'px;height:'+nh(n)+'px;border-color:'+col+'">'+inner(n)+'</div>';}).join("");
    return '<details class="tchart" data-t="'+esc(c.title)+'"'+(TREE_OPEN.has(c.title)?' open':'')+'><summary><b>'+esc(c.title)+'</b> <span class="note">'+ks.length+' Pursuits</span>'+
      (()=>{const n={};ks.forEach(k=>{const d=dom(k);if(d)n[d]=(n[d]||0)+1;});return Object.keys(DC).filter(d=>n[d]).map(d=>' <span class="tdom" style="border-color:'+DC[d]+'"><i style="background:'+DC[d]+'"></i>'+d+' '+n[d]+'</span>').join("");})()+'</summary><div class="tscroll"><div class="tcanvas" style="width:'+W+'px;height:'+H+'px">'+
      '<svg width="'+W+'" height="'+H+'"><defs>'+[...used].map(c=>'<marker id="tarw-'+c.slice(1)+'" viewBox="0 0 7 6" refX="0" refY="3" markerWidth="7" markerHeight="6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L7,3 L0,6 z" fill="'+c+'"/></marker>').join("")+'</defs><g fill="none" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="butt">'+paths+'</g></svg>'+nodes+'</div></div></details>';}).join("");}
// Infrastructure tree (Reference): one column per tier, an arrow for each "requires X"; pieces that need "One Tier X" (any one
// piece of that tier) start a band below, tagged with that tier. Each box lists the Holdings whose requirement names it.
let ITREE_OPEN=true;try{ITREE_OPEN=localStorage.getItem("renown_itree_open")!=="0";}catch(e){}
document.addEventListener("click",e=>{const sm=e.target.closest("#refInfraTree > summary");if(sm){ITREE_OPEN=!sm.parentElement.open;try{localStorage.setItem("renown_itree_open",ITREE_OPEN?"1":"0");}catch(_){}}});
function infraTreeHTML(){const ALL=Object.assign({},INFRA||{},WON||{}),names=Object.keys(ALL);if(!names.length)return '<div class="note">No Infrastructure in the data.</div>';
  const TI=INFRA_TIERS.concat(names.some(n=>ALL[n].tier&&!INFRA_TIERS.includes(ALL[n].tier))?[...new Set(names.map(n=>ALL[n].tier).filter(t=>t&&!INFRA_TIERS.includes(t)))]:[]),
    col=n=>Math.max(0,TI.indexOf(ALL[n].tier)),par={},anyT={},row={};
  names.forEach(n=>{const q=String(ALL[n].requirement||"").trim(),m=q.match(/^One Tier (\w+)$/i);if(m)anyT[n]=m[1];else if(ALL[q])par[n]=q;});
  // rows: depth-first from each root, a leaf takes the next row and a parent sits on its first child's row
  let next=0;const kids=n=>names.filter(k=>par[k]===n),place=n=>{const K=kids(n);if(!K.length){row[n]=next++;return;}K.forEach(place);row[n]=row[K[0]];};
  const roots=names.filter(n=>!par[n]).sort((a,b)=>col(a)-col(b));roots.filter(n=>!anyT[n]).forEach(place);const band=next;roots.filter(n=>anyT[n]).forEach(place);
  const unl={};NAMES.forEach(h=>{const r=R[h];if(r&&r.mreq)masteryInfraToks(r).forEach(t=>{if(ALL[t])(unl[t]=unl[t]||[]).push(h);});});
  const built=n=>!!((S.infra||{})[n]||(S.wonders||{})[n]),building=n=>(S.itimer||{})[n]>0,dn=n=>window.dispName?dispName(n):n,PM=planMarks();
  const inner=n=>{const x=ALL[n],q=String(x.requirement||"").trim();
    const bt=infraBuildTime(n);
    return '<div class="tnh"><span class="gk">'+esc(dn(n))+'</span>'+(built(n)?' <span class="tb-b" title="'+(building(n)?'on your board, Build Timer running':'on your board and active')+'">'+(building(n)?'building · '+S.itimer[n]+' left':'built')+'</span>':'')+'</div>'+
      '<div class="tnu">'+esc(x.tier||"")+' · Build Timer '+bt+(x.upkeep?' · upkeep '+(+x.upkeep).toLocaleString()+infraPer(n):'')+(anyT[n]?' · needs any one '+esc(anyT[n]):q&&!par[n]&&!/^(-|—|none)$/i.test(q)?' · needs '+esc(q):'')+'</div>'+
      '<div class="tnc">'+(x.effect_raw?kwify(x.effect_raw,n):"—")+'</div>'+
      (unl[n]?'<div class="tnu" style="margin-top:2px">Unlocks: '+unl[n].map(h=>'<span class="gk" data-gk="'+(GK_BY[esc(h)]??"")+'">'+esc(dn(h))+'</span>').join(", ")+'</div>':'');};
  const NW=200,CG=46,RG=10,LH=18,mr=Math.max(...names.map(n=>row[n])),mc=TI.length-1,W=(mc+1)*NW+mc*CG;
  const RH=(()=>{const m=document.createElement("div");m.style.cssText="position:absolute;visibility:hidden;left:-9999px;top:0";
    m.innerHTML=names.map(n=>'<div class="tn" style="position:static;width:'+NW+'px;height:auto">'+inner(n)+'</div>').join("");document.body.appendChild(m);const rh=Array(mr+1).fill(54);
    [...m.children].forEach((e,i)=>{const r=row[names[i]];rh[r]=Math.max(rh[r],Math.ceil(e.getBoundingClientRect().height)+6);});m.remove();return rh;})();   // +6: off-canvas measure runs short
  const gapAt=r=>r>=band&&band<=mr?LH+8:0,RY=[];for(let r=0,y=LH+4;r<=mr;r++){if(r===band)y+=gapAt(r);RY.push(y);y+=RH[r]+RG;}
  const H=RY[mr]+RH[mr]+RG,px=n=>[col(n)*(NW+CG),RY[row[n]]],AL=7,C="#6a6a72";
  let paths="";names.filter(n=>par[n]).forEach(n=>{const [x0,y0]=px(par[n]),[x1,y1]=px(n),a=y0+Math.min(RH[row[par[n]]],RH[row[n]])/2,b=y1+Math.min(RH[row[par[n]]],RH[row[n]])/2,mx=x0+NW+CG/2;
    paths+='<path d="M'+(x0+NW)+','+a+' H'+mx+' V'+b+' H'+(x1-1-AL)+'" marker-end="url(#iarw)"/>';});
  const heads=TI.map((t,i)=>'<div class="note" style="position:absolute;left:'+(i*(NW+CG))+'px;top:0;width:'+NW+'px;text-align:center"><b>'+esc(t)+'</b></div>').join("")+
    (band<=mr?'<div class="note" style="position:absolute;left:0;top:'+(RY[band]-LH-4)+'px;width:'+W+'px;border-top:1px dashed var(--line);padding-top:2px">Needs any one piece of the named tier</div>':'');
  const boxes=names.map(n=>{const [x,y]=px(n);return '<div class="tn'+(WON[n]?' mon':'')+(built(n)?' have':'')+planCls(PM,n)+'" data-pn="'+esc(n)+'" style="left:'+x+'px;top:'+y+'px;width:'+NW+'px;height:'+RH[row[n]]+'px;border-color:'+C+'">'+inner(n)+'</div>';}).join("");
  return '<div class="tscroll"><div class="tcanvas" style="width:'+W+'px;height:'+H+'px"><svg width="'+W+'" height="'+H+'"><defs><marker id="iarw" viewBox="0 0 7 6" refX="0" refY="3" markerWidth="7" markerHeight="6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L7,3 L0,6 z" fill="'+C+'"/></marker></defs>'+
    '<g fill="none" stroke="'+C+'" stroke-width="1.4" stroke-linejoin="round">'+paths+'</g></svg>'+heads+boxes+'</div></div>';}
// rulebook (collapsible, per device); keywords inside the text get hover links
let RB_OPEN=false;try{RB_OPEN=localStorage.getItem("renown_rb_open")==="1";}catch(e){}
document.addEventListener("click",e=>{const sm=e.target.closest("#refRules > summary");if(sm){RB_OPEN=!sm.parentElement.open;try{localStorage.setItem("renown_rb_open",RB_OPEN?"1":"0");}catch(_){}}});
function rulebookHTML(){const RBk=DATA.rulebook;if(!RBk)return '<div class="note">Rulebook not bundled — build with --rules RULES_push_simple.md.</div>';
  return '<div class="rbtoc note">'+RBk.toc.map(t=>'<a href="#" data-goto="reference#'+t[1]+'" class="l'+t[0]+'">'+esc(t[2])+'</a>').join("")+'</div>'+
    '<div class="rbody">'+RBk.html+'</div>';}
function linkifyRules(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>
    (n.parentElement.closest("a,.gk,h2,h3,h4,h5,h6,code,th")||!n.nodeValue.trim())?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const h=kwify(n.nodeValue);if(h.indexOf('class="gk"')<0)return;const t=document.createElement("template");t.innerHTML=h;n.replaceWith(t.content);});}
function renderReference(){const host=document.getElementById("viewReference");
  const g=(D.map||{}).grid;
  let h='<div style="padding:14px"><h2 style="margin-bottom:8px">Reference</h2>'+
    '<div class="refnav note">'+[["refRules","Rulebook"],["refTree","Pursuit tree"],...(RC.INFRA_ON===false?[]:[["refInfraTree","Infrastructure tree"]]),["refSeasons","Seasons"],["refCosts","Costs"],["refStanding","Standings"],["refTerrain","Terrain & movement"],["refBattle","Tactics & Skirmish rules"]]
      .map(x=>'<a href="#" data-goto="reference#'+x[0]+'">'+x[1]+'</a>').join(' · ')+'</div>';
  h+='<details id="refRules" class="tot"'+(RB_OPEN?' open':'')+'><summary><b style="font-size:14px">Rulebook</b></summary>'+rulebookHTML()+'</details>';
  h+='<details id="refTree" class="tot"'+(TREE_SEC?' open':'')+'><summary><b style="font-size:14px">Pursuit tree</b></summary>'+
    '<div class="tb-row" style="margin:6px 0"><button data-tree="open">expand all</button><button data-tree="close">collapse all</button>'+planPickHTML("planPick")+
    (mapRaws()?'<label class="note"><input type="checkbox" id="refRaw"'+(REF_RAW?' checked':'')+'> only Holdings the map\'s Raw Materials can start'+(REF_RAW?' ('+(refRawAvail()||new Set()).size+'/'+NAMES.length+')':'')+'</label>':'')+
    (refCulture()?'<label class="note"><input type="checkbox" id="refCul"'+(REF_CUL?' checked':'')+'> only Holdings my Culture uses ('+esc(refCulture())+' · '+esc(CUL[refCulture()].arch||CUL[refCulture()].domains.join("/"))+' '+domDots(CUL[refCulture()].domains)+')'+(REF_CUL?' ('+(refAvail()||new Set()).size+'/'+NAMES.length+')':'')+'</label>':'')+'</div><div class="note">'+(SIMPLE?'':'Innate + Mastery combined (Mastery assumed earned; same stats summed). ')+'Colour = unlock Domain; ◆ = Monument; green outline = built; 🔒 = your Standing doesn\'t meet the unlock yet.</div>'+treeHTML()+'</details>'+
    '<details id="refInfraTree" class="tot"'+(ITREE_OPEN?' open':'')+'><summary><b style="font-size:14px">Infrastructure tree</b></summary><div class="tb-row" style="margin:6px 0">'+planPickHTML("planPick2")+'</div>'+infraTreeHTML()+'</details>'+
    '<div id="refSeasons">'+seasonsHTML()+'</div><div id="refCosts">'+costsHTML()+'</div>'+
    '<div id="refStanding">'+standingEffectsHTML()+'</div><div id="refTerrain">'+terrainTablesHTML(mapPal(g))+'</div>'+
    '<div id="refBattle">'+battleRulesHTML()+'</div></div>';
  host.innerHTML=h;wireDashExtras(host);linkifyRules(host.querySelector('#refRules .rbody'));}
function tCountdown(R){const els=document.querySelectorAll("#viewTable .tbcd");if(!els.length)return;
  let txt="",near=false;if(R.cur){if(isFinite(R.cur.deadline)){const s=Math.max(0,Math.ceil((R.cur.deadline-tnow())/1000));txt=s+"s remaining";near=s<=5;}else txt="";}
  els.forEach(e=>{e.textContent=txt;e.classList.toggle("neg",near);});}
setInterval(()=>{try{aiAfterRender();}catch(e){}   // AI seats answer slots the timer opens, not only after a full render
  if(D.view!=="table"){const ph=tPhase();if((ph==="envoy"||ph==="council")&&TB().phaseTs)tApply(tSim());return;}const R=tSim();tApply(R);   // resolve on every view, not just the Realm
  if(tSig(R)!==T_SIG&&!editing()){renderTable();return;}tCountdown(R);},500);

const THEMES={
  ink:{},
  parchment:{"--bg":"#efe7d6","--panel":"#f7f0dd","--panel2":"#efe6cd","--line":"#d9cba6","--line2":"#c3b48f","--ink":"#2c2114","--dim":"#65573f","--dim2":"#70634c","--chip":"#efe6cd","--barbg":"#d9cba6","--topbar":"#e7dcc2","--sel":"#e3d7b8","--income":"#2e7d32","--craft":"#00838f","--influence":"#6a1b9a","--order":"#b8860b","--upkeep":"#c62828","--season":"#6d4c41","--build":"#3949ab","--battle":"#546e7a","--envoy":"#ad1457","--other":"#7a6f5a","--serif":"'EB Garamond',Georgia,'Iowan Old Style',serif"},
  midnight:{"--bg":"#000000","--panel":"#0b0b0d","--panel2":"#131318","--line":"#2a2a33","--line2":"#3a3a45","--ink":"#f5f5f7","--dim":"#a7a7b2","--dim2":"#7d7d87","--chip":"#0f0f14","--barbg":"#20202a","--topbar":"#000000","--sel":"#1a1a22","--income":"#39d353","--craft":"#22d3ee","--influence":"#c084fc","--order":"#fbbf24","--upkeep":"#f87171","--season":"#a1887f","--build":"#818cf8","--battle":"#94a3b8","--envoy":"#f472b6","--other":"#8a8a96"},
  slate:{"--bg":"#eef1f5","--panel":"#ffffff","--panel2":"#f3f5f9","--line":"#d6dbe3","--line2":"#c3ccd8","--ink":"#1f2430","--dim":"#58626f","--dim2":"#666f79","--chip":"#f3f5f9","--barbg":"#dfe4ec","--topbar":"#ffffff","--sel":"#e4e9f1","--income":"#2e7d32","--craft":"#0277bd","--influence":"#6a1b9a","--order":"#c77700","--upkeep":"#c62828","--season":"#795548","--build":"#3949ab","--battle":"#607d8b","--envoy":"#c2185b","--other":"#78889a","--serif":"'EB Garamond',Georgia,'Iowan Old Style',serif","--mono":"ui-monospace,'SF Mono',monospace"},
  royal:{"--bg":"#0c1024","--panel":"#141a38","--panel2":"#1b2450","--line":"#2a356b","--line2":"#37456f","--ink":"#eef1ff","--dim":"#9aa6d6","--dim2":"#828eb7","--chip":"#101632","--barbg":"#222c5e","--topbar":"#0a0e20","--sel":"#202a5a","--income":"#5bd6a0","--craft":"#5cc8ff","--influence":"#c9a0ff","--order":"#ffd166","--upkeep":"#ff7a85","--season":"#b0885f","--build":"#8aa0ff","--battle":"#8ea2c8","--envoy":"#ff8ac0","--other":"#8f9bc0"}
};
THEMES.pixel={"--bg":"#0e1220","--panel":"#1d2433","--panel2":"#262f42","--line":"#3b4660","--line2":"#56638a","--ink":"#e6e0d0","--dim":"#9da9c2","--dim2":"#8e97ab","--chip":"#161c28","--barbg":"#2c3548","--topbar":"#0b0e18","--sel":"#2c3548","--income":"#7ccf5a","--craft":"#5ad0e0","--influence":"#c08ae8","--order":"#ffd27a","--upkeep":"#ff6a5a","--season":"#c8946a","--build":"#8aa0ff","--battle":"#9aa6c0","--envoy":"#ff7aa8","--other":"#8a96b0"};
// the Court's look on every panel (Dec 31 2026, designer): wood and gold, parchment for what you open, numbers in the serif. The default
THEMES.court={"--bg":"#1a100a","--panel":"#2a1b10","--panel2":"#382516","--line":"#54391f","--line2":"#8a6a38","--ink":"#f3e6c8","--dim":"#cfbc94","--dim2":"#b09c74","--chip":"#22150b","--barbg":"#46321e","--topbar":"#1d120a","--sel":"#4b341b","--income":"#96d877","--craft":"#74d2d8","--influence":"#d3a6f2","--order":"#ecc25c","--upkeep":"#ff8a75","--season":"#d6a678","--build":"#a9b8ff","--battle":"#bcc3cf","--envoy":"#ff9ab8","--other":"#b8ab90","--mono":"'EB Garamond',Georgia,serif"};
const THEME_VARS=["--bg","--panel","--panel2","--line","--line2","--ink","--dim","--dim2","--income","--craft","--influence","--order","--upkeep","--season","--build","--battle","--envoy","--other","--chip","--barbg","--topbar","--sel","--serif","--mono"];
function applyTheme(name){
  const root=document.documentElement.style;THEME_VARS.forEach(v=>root.removeProperty(v));
  const t=THEMES[name]||{};root.setProperty("color-scheme",/^(parchment|slate)$/.test(name)?"light":"dark");Object.keys(t).forEach(v=>root.setProperty(v,t[v]));
  document.documentElement.dataset.look=name==="pixel"||name==="court"?name:"";
}
const SKINS={
  rounded:{"--radius":"10px","--radius-sm":"6px","--pill":"999px"},
  soft:{"--radius":"6px","--radius-sm":"4px","--pill":"6px"},
  sharp:{"--radius":"2px","--radius-sm":"2px","--pill":"2px"},
  square:{"--radius":"0px","--radius-sm":"0px","--pill":"0px"}
};
const SKIN_VARS=["--radius","--radius-sm","--pill"];
function applySkin(name){
  const root=document.documentElement.style;SKIN_VARS.forEach(v=>root.removeProperty(v));
  const t=SKINS[name]||SKINS.rounded;Object.keys(t).forEach(v=>root.setProperty(v,t[v]));
}
