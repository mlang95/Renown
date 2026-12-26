// ---- Board-aware build worth (Dec 4 2026): every seat prices what a Holding / Infrastructure / Wonder does from the board as it
// stands — rival Settlements in Reach, bordering players, wars and threats, its own Doubt, Treasury, Trade Partners, Envoys — instead of
// only its flat gold and Public Order. aiBoardWorth(p,n) = {gold, po, fx} a year (gold units). gold feeds the economy priority
// (aiBuildEcon), fx multiplies the Build / Improve candidate's score (1 + fx a turn / scoreDiv). AI_BW.on=0 = the old valuation.
const AI_BW_DEF={on:1,scoreDiv:4000,fxFloor:-0.5,
  wRivalSett:600,   // a rival Settlement brought in your Reach
  wReachSelf:250,   // Reach +1 for your own Territory (Settle sites, Presence), each point
  wCombat:600,      // a combat ability / Army clause, × military need
  wSiege:800,       // a Siege clause (Timer, Sally, Raze …), × war need
  wEnvoyRival:500,  // an effect on a bordering rival's Envoys (×0.4 per non-bordering rival)
  wEnvoyPower:800,  // an Envoy power of your own (endorse, condemn, rescue, extra Envoy)
  wAuth:1500,       // Authority +1 on every Envoy
  wExposed:600,     // Exposed X: per rival with a Cunning Standing, a cost
  wPrepared:600,    // Prepared [action] X: per rival likely to use it
  wTrade:3000,      // Can Trade with no road yet
  wTithe:1000,      // a Tithe on a rival
  wLoan:1000,       // Money Lending's loans
  evtPerYear:1.5,   // how often a "whenever …" trigger fires a year, per player it watches
  upkeepSpare:0.4,  // share of an Upkeep -X past today's bill that later Settlements will use
  collect:0.6,      // share of an Extort actually collected
  wMonOff:0.5};     // the monuments priority for a Monument the seat can build that isn't on its culture's list
function aiBWCfg(){return Object.assign({},AI_BW_DEF,RC.AI_BW||{},globalThis.AI_BW_OVERRIDE||{});}
function aiBWOn(){return !!+aiBWCfg().on;}
// the seat's situation, once per turn and phase
const AI_BW_SIT={};
function aiBWSit(p){const b=p.board,key=[tTurn(),D.phase||"",(b.placed||[]).length,(b.settlements||[]).length,Object.keys(b.infra||{}).length].join("|"),c=AI_BW_SIT[p.id];if(c&&c.key===key)return c.v;
  const T=SEAS_ORDER.length||4,rivals=D.players.filter(q=>!sameP(q,p)&&seated().includes(q)&&!alliedP(p,q));
  const war=rivals.some(q=>effPair(p.id,q.id).war),wt=Math.min(1,+aiWarThreat(p)||0),bt=Math.min(1,+aiBanditThreat(p)||0),arm=(b.armies||[]).some(a=>(+a.count||0)>0);
  const mine=(b.settlements||[]).map(s=>({k:settHex(p,s),r:settReach(p,s)})).filter(x=>x.k),RS=[];
  rivals.forEach(q=>(q.board.settlements||[]).forEach(s=>{if(settUnbuilt(s))return;const k=settHex(q,s);if(!k)return;let gap=Infinity;mine.forEach(m=>{gap=Math.min(gap,hexDist(hk(m.k),hk(k))-m.r);});RS.push({q,s,gap});}));
  const border=bordersOf(p).filter(q=>rivals.includes(q)).length,m=boardMetrics(b),dv=(q,d)=>+((q.board.domains||{})[d])||0;
  const partners=D.players.filter(q=>!sameP(q,p)&&tradeOpen(p.id,q.id));
  const v={T,rivals,war,wt,bt,arm,RS,border,m,dv,partners,
    mil:(arm?1:0.25)*(0.4+0.6*Math.max(war?1:0,wt,bt)),def:0.3+0.7*Math.max(war?1:0,wt),
    cunR:rivals.filter(q=>dv(q,"Cunning")>=RIS).length,doubtIn:Math.max(0.5,+m.doubt||0),envoys:Math.max(1,(ERAS[currentEra()]||{}).personal_envoys||1)*T,
    taxed:(b.settlements||[]).filter(s=>settTax(b,s)>0).length,wards:aiFreeWards(p),sacred:rivals.some(q=>effPair(p.id,q.id).sacredWar)};
  AI_BW_SIT[p.id]={key,v};return v;}
// one clause → its worth a year (gold units). fx = its effect worth; gold clauses are left to aiHardYearGold (Holdings) or priced here (Infrastructure)
function aiBWClause(p,X,t,o){const C=aiBWCfg(),HC=aiHardCfg(),PG=+RC.AI_PO_GOLD||0,T=X.T,num=(re)=>{const m=re.exec(t);return m?+m[1]:0;};
  const lacking=h=>X.rivals.filter(q=>!holdsActive(q.board,String(h).trim())).length;
  let m;
  // ---- gold (Infrastructure only: a Holding's flat / seasonal / scaled gold, Craft, Tax +X and upkeep come from aiHardYearGold) ----
  if((m=/^Upkeep\s*-\s*(\d+)$/i.exec(t))){   // the bill is the Settlements', and a cut past it pays nothing now
    const left=Math.max(0,(+X.m.winterGross||0)-(+X.m.duesX||0)),v=+m[1];return {gold:Math.min(v,left)+Math.max(0,v-left)*C.upkeepSpare};}   // Upkeep -X: the yearly bill cut (aiHardYearGold leaves it out)
  if((m=/^Supply\s*-\s*(\d+)$/i.exec(t)))return {gold:+m[1]*Math.max(0.3,(p.board.armies||[]).filter(a=>(+a.count||0)>0).length)};   // per Army
  if(o.infra){
    if((m=/^Tax\s*\+\s*(\d+)$/i.exec(t)))return {gold:+m[1]*X.taxed};
    if((m=/^Craft\s*\+\s*(\d+)$/i.exec(t)))return {gold:+m[1]*(+DATA.tradePerCraft||100)*Math.max(X.partners.length,hasRoad(p.id)?1:0.5)};
  }
  if(/^(Gold|Craft|Tax|Upkeep|Supply)\s*[+-]\s*\d+( in \w+)?$/i.test(t)||/^Gold \+\d+ per active Holding/i.test(t))return {};
  if((m=/^(Faith|Doubt)\s*\+\s*(\d+)$/i.exec(t)))return o.infra?{po:(m[1].toLowerCase()==="faith"?1:-1)*+m[2]*PG*T}:{};   // flat Public Order: aiHoldPO for a Holding
  // ---- gold from the board ----
  if((m=/^(?:In (?:Spring|Summer|Fall|Winter):\s*)?Gold \+(\d+) per (Faith|Doubt|Craft|Influence)\b/i.exec(t))){const k=m[2].toLowerCase();return {gold:+m[1]*(k==="craft"?(+X.m.craft||0)+1:k==="influence"?influenceTotal(p.board)*T:Math.max(0,+X.m[k]||0)*T)};}
  if(/^Your Holdings' 'In Fall' Gold is collected twice$/i.test(t))return {};   // aiHardYearGold
  if((m=/Gain (\d+) per (\d+) in Treasury/i.exec(t)))return {gold:Math.floor(Math.max(0,+p.board.treasury||0)/+m[2])*+m[1]*T};
  if(/Destabilize each bordering player's closest Settlement/i.test(t)){const R_=o.reach||0,B_={},O_=new Set(X.RS.filter(y=>y.gap-settReach(y.q,y.s)<=R_+1).map(y=>y.q.id));X.RS.filter(y=>O_.has(y.q.id)).forEach(y=>{const v=settTax(y.q.board,y.s),z=B_[y.q.id];if(v>0&&(!z||y.gap<z.gap||(y.gap===z.gap&&v>z.v)))B_[y.q.id]={gap:y.gap,v};});return {fx:Object.values(B_).reduce((s,z)=>s+z.v,0)};}
  if(/Extort the whole Treasury of every Bandit Camp in your Reach/i.test(t)){const pv=provinceOf(p),M=mapState();return {fx:Object.keys(M.camps||{}).filter(k=>pv.has(k)&&!M.camps[k].home).reduce((s,k)=>s+(+M.camps[k].gold||0),0)*C.collect};}
  // Syndicate Hub (Dec 8 2026): the Extorts of camps in your Reach (about one Passed action in two) come to you
  if(/Whenever a Bandit Camp in your Reach Extorts, you may Extort that amount instead/i.test(t)){const pv=provinceOf(p),M=mapState();return {fx:Object.keys(M.camps||{}).filter(k=>pv.has(k)).length*(+RC.CUNNING_EXTORT||0)*0.5*C.collect};}
  // Outlaw Rookery (Dec 8 2026): the camps in your Reach turn on a rival of your choice — their Doubt is yours
  if(/You may choose the targets of Bandit Camps in your Reach/i.test(t)){const pv=provinceOf(p),M=mapState(),n=Object.keys(M.camps||{}).filter(k=>pv.has(k)).length;return {fx:n*HC.wRivalDoubt*0.5};}
  if((m=/^In Spring: each other player without (?:an? )?([^.;]+?) gains Doubt \+(\d+), and you Extort (\d+) from them$/i.exec(t)))return {fx:(+m[3]*C.collect+ +m[2]*HC.wRivalDoubt)*lacking(m[1])};   // once a year
  if((m=/In Spring[,:]? Extort (\d+)( twice)?(?: (?:per player|from each other player) without (?:a |an )?(.+))?/i.exec(t)))return {fx:+m[1]*(m[2]?2:1)*(m[3]?lacking(m[3]):1)*C.collect};
  if((m=/a non-allied Army ends a Prowess action in your Reach, Extort (\d+)/i.exec(t)))return {fx:+m[1]*X.border*C.evtPerYear*C.collect};
  if((m=/a player Opposes an Envoy of yours, Extort (?:an additional )?(\d+)/i.exec(t)))return {fx:+m[1]*X.rivals.length*C.evtPerYear*C.collect};
  if((m=/^Extort (\d+) from both players$/i.exec(t)))return {fx:2*+m[1]*X.rivals.length*0.5*C.evtPerYear*C.collect};
  if((m=/^Extort (\d+) from that player$/i.exec(t)))return {fx:+m[1]*X.rivals.length*C.evtPerYear*C.collect};
  if((m=/Extorts? (\d+) more/i.exec(t)))return {fx:+m[1]*(aiDoms(p).includes("Cunning")?T:T/2)*C.collect};
  {const x=/^Whenever you Extort (\d+) or more, Gold \+(\d+)/i.exec(t);if(x)return {fx:+x[2]*(+x[1]>=2000?.67:1)*(aiDoms(p).includes("Cunning")?T:T/2)};}   // batch_dec22g: holders make 1.4 Extorts of 500+ a turn, 0.94 of 2000+
  // Pardoner's Hall / Inquisitorial Palace: each other player gains Doubt about 1.7 times a Season (6 played games, 3 to 5 players)
  if((m=/^Whenever another player gains Doubt \+\d+ or more, Gold \+(\d+)/i.exec(t)))return {fx:+m[1]*1.7*Math.max(1,seated().length-1)*T};
  if((m=/^Whenever an action or effect of yours makes other players gain Doubt, Gold \+(\d+) per player/i.exec(t)))return {fx:+m[1]*1.2*Math.max(1,seated().length-1)*T};   // 275 owners: 50 times over 14 turns against 3 rivals
  if((m=/reduce the Extort amount by (\d+)/i.exec(t)))return {fx:+m[1]*X.cunR*C.evtPerYear};
  if((m=/Recoup (\d+)/i.exec(t)))return {fx:+m[1]*(aiDoms(p).includes("Cunning")?T*0.7:T*0.2)};
  if(/loan money/i.test(t))return {fx:C.wLoan};
  if((m=/Whenever you perform a Cunning Action, gain Faith \+(\d+)/i.exec(t)))return {po:+m[1]*(+RC.AI_PO_GOLD||0)*T*(aiDoms(p).includes("Cunning")?0.7:0.3)};
  if(/^Other non-vassal players gain Faith \+\d+ per Signed Treaty/i.test(t))return {fx:C.wEnvoyPower*0.5};
  if(/^(?:(?:Your Settlements gain |Gain )?Immune Convert|Convert actions can't target you)$/i.test(t))return {fx:C.wPrepared*X.rivals.filter(q=>X.dv(q,"Piety")>=RIS).length};
  if(/Bandit Camps and Armies in your Reach don't target you/i.test(t))return {fx:C.wSiege*2*(0.3+X.bt)};
  // Outlaw Rookery (trial, Dec 26 2026): the Endorsed Raze, once a year (its Extort less its cost, Doubt on the target, about half a Build lost to it);
  // one more action per Endorsed Cunning Envoy, for the share of its Envoys that are (AI_ROOK, 59zzzz…_ai_rookery.js). Syndicate Hub: a later Repair, a little
  if(/^In Winter: you may perform Endorsed Raze$/i.test(t))return {fx:aiRookAct("Raze",HC)+HC.wBuild*0.5};
  if((m=/^Endorsed (\w+) Envoys may perform an additional \1 action$/i.exec(t)))return {fx:X.envoys*aiRookShare(p,m[1])*aiRookAct("Foster Rebellion",HC)};
  if((m=/^The Repair Timer of Holdings you Raze is (\d+)$/i.exec(t)))return {fx:HC.wBuild*0.15*Math.max(0,+m[1]-REPAIR_T)};
  // Absolving Seminary (trial, Dec 26 2026): 1 less Doubt from rivals' actions, and an answer of Doubt 2 on the player for Doubt 1. Rivals' Doubt actions come to 0.45 a turn
  // each after turn 18 with nobody owning it (12,202 player turns, big_even_bg); taken at 0.2, since the answer puts them off
  if((m=/^Whenever a non-allied player.s action causes Doubt, reduce it by (\d+), then perform (Endorsed )?Send Missionaries targeting them$/i.exec(t)))
    return {fx:2*HC.wRivalDoubt*0.2*T*X.rivals.length,po:(+m[1]*Math.min(X.doubtIn,X.cunR*0.5)-(m[2]?0:0.2*X.rivals.length))*PG*T};
  if(/^Each Empire Phase: While [A-Z][a-z]+, you may perform a \w+ action$/i.test(t))return {};   // priced by AI_FX (empire_build_band)
  // Concordant Archlavra (trial, Dec 25 2026): 1.86 falls to -10 a game after a Piety Monument, over about 14 turns against 3 rivals = 0.18 a year each; the median Treasury then is 6,700, and a Convert is worth about as much
  if((m=/^Whenever another player.s Public Order falls to -\d+, you may choose one: Extort (\d+)/i.exec(t)))return {fx:Math.min(+m[1],7000)*0.18*X.rivals.length};
  if(/^You don.t gain Doubt from Converting a Settlement$/i.test(t))return {fx:HC.wRivalDoubt};
  if(/^Targets of Extort from .* gain Faith|don't trigger Black Market|^Whenever (another|any) player|^or select any active Timer|^increase it by \d+$/i.test(t))return {};   // a giveaway, a limit, or the trigger half of a clause priced with its other half
  if(/^Extort \d+$/i.test(t)||/on Default|Once per Empire Phase|Each Empire Phase|Intrigue Phase|Tally Phase end|^min 0$|while doing so|^and your opponent doesn't$/i.test(t))return {};   // a fragment of a clause priced with its other half
  if(/perform Tithe on each other player$/i.test(t))return {fx:C.wTithe*X.rivals.length};
  if(/perform Tithe on each other player with lower Piety/i.test(t))return {fx:C.wTithe*X.rivals.filter(q=>X.dv(q,"Piety")<X.dv(p,"Piety")).length};
  // ---- Public Order ----
  if((m=/^Faith \+(\d+) per (Rising|Established|Sovereign) Standing$/i.exec(t)))return {po:+m[1]*PG*T*DOMAINS.filter(d=>X.dv(p,d)>=({Rising:RIS,Established:EST}[m[2]]||10)).length};   // University (Dec 16 2026)
  if((m=/^Faith \+(\d+) while at War$/i.exec(t)))return {po:+m[1]*PG*T*(X.war?1:0.2)};
  if((m=/^Faith \+(\d+) while not at War$/i.exec(t)))return {po:+m[1]*PG*T*(X.war?0:1)};
  if((m=/^Faith \+(\d+) per Trade Partner with Craft (\d+)\+/i.exec(t)))return {po:+m[1]*PG*T*Math.min(1,X.partners.filter(q=>(+(boardMetrics(q.board).craft)||0)>=+m[2]).length)};   // Dec 8 2026: Inn Faith capped at +1 a turn
  if((m=/gain (\d+) Faith during each Empire Phase/i.exec(t)))return {po:+m[1]*PG*T*(X.sacred?1:0.15)};
  if((m=/First (two|\d+) Doubt (?:gained )?each turn reduced by (\d+)/i.exec(t))){const n=m[1]==="two"?2:+m[1];return {po:Math.min(X.doubtIn,n)*+m[2]*PG*T};}
  if(/Reduce the first instance of Doubt each turn by 1/i.test(t))return {po:Math.min(X.doubtIn,1)*PG*T};
  if(/Doubt from actions targeting you is reduced by (\d)/i.test(t))return {po:Math.min(X.doubtIn,X.cunR*0.5)*PG*T};
  if(/Immune all Public Order effects/i.test(t))return {po:-Math.max(-3,Math.min(3,+p.board.po||0))*PG*T};   // gives up the band it's in, good or bad (capped at 3 steps)
  if((m=/^(?:Gain )?Immune (Local Unrest|Wavering Devotion|Mounting Panic|War Weariness|Invasion)$/i.exec(t))){const on=poModRows(p.board).filter(r=>r.n>0).some(x=>new RegExp(m[1],"i").test(String(x.k)));return {po:PG*T*(on?1:0.3)};}
  if(/effects are doubled for all players/i.test(t))return {fx:HC.wRivalDoubt*X.rivals.filter(q=>(+q.board.po||0)<0).length-((+p.board.po||0)<0?PG*T:0)};
  // ---- Doubt on rivals ----
  if((m=/(?:each other player|each non-allied player)[^;]*gains? Doubt \+(\d+)/i.exec(t))){const lowPro=/lower Prowess/i.test(t)?X.rivals.filter(q=>X.dv(q,"Prowess")<X.dv(p,"Prowess")).length:X.rivals.length;return {fx:+m[1]*lowPro*HC.wRivalDoubt*(/without/i.test(t)?1:T)};}
  if((m=/give an additional Doubt \+(\d+)|that give Doubt give an additional Doubt \+(\d+)/i.exec(t)))return {fx:+(m[1]||m[2])*HC.wRivalDoubt*T*0.6};
  if(/All player actions that cause Doubt are increased by 1/i.test(t))return {fx:HC.wRivalDoubt*X.rivals.length-PG*T*X.doubtIn*0.5};
  if(/Players whose actions targeting you would cause Doubt/i.test(t))return {fx:HC.wRivalDoubt*X.cunR*0.5};
  if(/When your Piety actions give their target Faith|when they give Doubt/i.test(t))return {fx:HC.wRivalDoubt*(aiDoms(p).includes("Piety")?2:0.5)};
  // ---- Influence / Envoys ----
  if((m=/^Influence \+(\d+) per (?:Domain you are Rising|Rising Standing)$/i.exec(t)))return {fx:+m[1]*HC.wInfl*DOMAINS.filter(d=>X.dv(p,d)>=RIS).length};
  if((m=/^Influence \+(\d+) per Established Standing$/i.exec(t)))return {fx:+m[1]*HC.wInfl*DOMAINS.filter(d=>X.dv(p,d)>=EST).length};
  if((m=/^Influence \+(\d+) per other player$/i.exec(t)))return {fx:+m[1]*HC.wInfl*X.rivals.length};
  if((m=/^Influence \+(\d+) while At War$/i.exec(t)))return {fx:+m[1]*HC.wInfl*(X.war?1:0.2)};
  if((m=/^Influence \+(\d+)$/i.exec(t)))return {fx:+m[1]*HC.wInfl};
  if((m=/^Max Influence \+(\d+) per Established Standing$/i.exec(t)))return {fx:+m[1]*HC.wInfl*0.4*DOMAINS.filter(d=>X.dv(p,d)>=EST).length};
  if((m=/^Max Influence \+(\d+)/i.exec(t)))return {fx:+m[1]*HC.wInfl*0.4};
  if((m=/^(?:Industry|Prowess|Cunning|Piety) Max Influence \+(\d+)$/i.exec(t)))return {fx:+m[1]*HC.wInfl*0.4*0.4};   // one Domain's Edicts: the 0.4 share Cunning Authority uses below
  if((m=/^Your first Oppose on an? \w+ Envoy each Envoy Phase: increase by (\d+)$/i.exec(t)))return {fx:+m[1]*HC.wInfl*0.4};   // Chandlery: one Domain's Edicts, the same 0.4 share
  if((m=/^Your first Oppose each Envoy Phase: increase by (\d+)$/i.exec(t)))return {fx:+m[1]*HC.wInfl};                // 1 more Oppose a turn = 1 Influence
  if((m=/Authority \+(\d+) on (every|Cunning) Envoys?/i.exec(t)))return {fx:+m[1]*C.wAuth*(m[2]==="every"?1:0.4)};
  if(/First and Second Oppose on your Envoy/i.test(t))return {fx:1.5*C.wEnvoyRival*(X.border+0.4*Math.max(0,X.rivals.length-X.border))};   // Jester's Court, trial (Dec 25 2026)
  if(/bordering player|Authority -1 on one Envoy|Oppose on an Envoy of yours|Oppose on your Piety Envoy/i.test(t))return {fx:C.wEnvoyRival*(X.border+0.4*Math.max(0,X.rivals.length-X.border))*(/^(reduce that Support|it gains Authority)/i.test(t)?0:1)};
  if(/^(reduce that Support by|it gains Authority)/i.test(t))return {};
  if((m=/^Exposed (\d+)$/i.exec(t)))return {fx:-+m[1]*C.wExposed*X.cunR};
  if((m=/^Prepared ([A-Za-z' ]+?) [-−]?(\d+)$/i.exec(t))){const a=m[1].trim(),cun=/Intercept|Foster|Destabilize|Raze|Cunning|Sabotage/i.test(a);return {fx:+m[2]*C.wPrepared*(cun?X.cunR:X.rivals.length*0.5)};}
  if(/would (?:be Condemned|fail)|Fails instead|passes instead|no longer pay cost for \w+ Envoys|Endorse|Condemn|send another|vote in the Tally Phase|choose an Envoy|declares the action and target|cause a Sign Treaty action to fail|Foster Rebellion instead/i.test(t))
    return {fx:o.fxTable?0:C.wEnvoyPower*(/^(it Fails instead|it passes instead|If it passes|they must Perform|you may send another)/i.test(t)?0:1)};
  // ---- building ----
  if((m=/^Build Timer -(\d+)$/i.exec(t)))return {fx:+m[1]*HC.wBuild*Math.min(1,0.3+X.wards/3)};
  if((m=/^Repair Timer -(\d+)$/i.exec(t)))return {fx:+m[1]*HC.wBuild*0.3};
  if((m=/^No Upkeep on (\w+) Infrastructure$/i.exec(t))){const tier=m[1].toLowerCase(),SE=seasonEcon();let g=0;Object.keys(p.board.infra||{}).forEach(i=>{if(p.board.infra[i]&&INFRA[i]&&String(INFRA[i].tier||"").toLowerCase()===tier)g+=SE?winterInfraUp(i,p.board):(+INFRA[i].upkeep||0)*T;});return {gold:g+300};}
  if((m=/May gain one Sovereign Domain effect/i.exec(t)))return {};   // Studium: AI_FX.studium
  // ---- Reach, Trade ----
  if((m=/^Reach \+(\d+)$/i.exec(t))){const r=+m[1];return {fx:C.wRivalSett*X.RS.filter(y=>y.gap>0&&y.gap<=r).length+C.wReachSelf*r};}
  if(/^Can Trade$/i.test(t))return {fx:hasRoad(p.id)?0:C.wTrade};
  if((m=/^Trade Partners gain Craft \+(\d+)$/i.exec(t)))return {fx:+m[1]*(+DATA.tradePerCraft||100)*0.5*Math.max(1,X.partners.length)};
  if((m=/count as having (\d+) more Trade Partners/i.exec(t)))return {gold:+m[1]*(+X.m.craft||0)*(+DATA.tradePerCraft||100)};
  if((m=/collect \+?(\d+) per Craft rather than the usual \+?(\d+)/i.exec(t))&&+m[2]>0)return {gold:(+X.m.craft||0)*(+DATA.tradePerCraft||100)*X.partners.length*(+m[1]/+m[2]-1)};   // Dec 20 2026
  if(/generate twice as much for yourself/i.test(t))return {gold:(+X.m.craft||0)*(+DATA.tradePerCraft||100)*X.partners.length};
  if((m=/Public Order would ever be less than (-?\d+)/i.exec(t)))return {po:Math.max(0.5,+m[1]-(+p.board.po||0))*0.5*PG*T};
  if(/cross Water|Stone Roads may be built/i.test(t))return {fx:C.wCombat*0.5*X.mil};
  if(/Trade Partner|Trade Income/i.test(t))return {};   // Corsair Haven: trade_doubt in aiHardWorth
  // ---- military: Speed, Siege, Army abilities, other players' Armies ----
  if((m=/^(In Winter: )?Speed \+(\d+)$/i.exec(t)))return {fx:+m[2]*HC.wSpeed*(m[1]?0.25:1)*X.mil};
  if((m=/^Siege Timer -(\d+)$/i.exec(t)))return {fx:+m[1]*C.wSiege*Math.max(X.war?1:0,X.wt)*X.mil};
  if((m=/^Siege Timer \+(\d+)$/i.exec(t)))return {fx:+m[1]*C.wSiege*X.def*0.5};
  // Papal Palace trial (Dec 25 2026): worth a Siege Timer Holding's, for the share of rivals with lower Piety
  if((m=/^Lay Siege actions targeting you by players with lower (\w+) have Siege Timer \+(\d+)$/i.exec(t)))return {fx:+m[2]*C.wSiege*X.def*0.5*X.rivals.filter(q=>X.dv(q,m[1])<X.dv(p,m[1])).length/Math.max(1,X.rivals.length)};
  if(/non-allied Armies?|at-War player performs a March|Blocked|Speed -\d+ to/i.test(t))return {fx:C.wCombat*X.def};
  if(/Siege|Sally Forth|Raze|sieging Army|Fatigue|War Weariness|Muster an Army in a Settlement/i.test(t))return {fx:C.wSiege*X.def*(/Your Siege|Settlements you Siege/i.test(t)?X.mil:1)};
  if(/^Unlocks |may Equip|Armies must be equipped|Equipped/i.test(t))return {};   // gear: aiGearGain
  if(/Import .*Equipment Supply/i.test(t))return {};
  if(/Initiative|Phalanx|Steady|Reinforce|Bolstered|Nimble|Riposte|Enduring|Recover|Immune (Strained|Unwieldy|Blocked|Blunder)|Poison|Serrated|AP\b|Hardened|Gusseted|Proof \d|Cavalry Charge|Fall Back|Skirmish|Prowess action|Ranger|Florentine|Guige|Sea Lanes|Corsair Fleet|Deadly|Cleave|Drilled|\bStrike \+\d|Retinues|over Water|Muster|Garrison|Presence|Lance/i.test(t))return {fx:C.wCombat*X.mil};
  return {unpriced:true};}
// a Holding / Infrastructure / Wonder's worth a year to seat p: {gold, po, fx, unpriced:[clauses]}
const AI_BW_C={};
function aiBoardWorth(p,n){const X=aiBWSit(p),ck=p.id+"|"+n,c=AI_BW_C[ck];if(c&&c.key===AI_BW_SIT[p.id].key)return c.v;
  const r=R[n],inf=!r&&INFRA[n],won=!r&&!inf&&(DATA.wonders||{})[n],raw=String(r?(r.innate_raw||""):inf?(inf.effect_raw||""):won?(won.effect_raw||won.effect||""):"");
  const T=X.T,PG=+RC.AI_PO_GOLD||0,v={gold:0,po:0,fx:0,unpriced:[]};
  if(r){const tp=efxOf("h:"+n,"tax_plus").reduce((s,x)=>s+(x[1]==="+"?1:-1)*(+x[2]||0),0)*X.taxed;
    v.gold=aiHardYearGold(p,n)+tp+(+AI_HOLD_BAIT[n]||0)*T;v.po=aiHoldPO(n)*PG*T;}
  const reach=+((/Reach \+(\d+)/i.exec(raw)||[0,0])[1]),o={infra:!r,reach,fxTable:aiFxValue(p,n)>0};
  const add=w=>{v.gold+=w.gold||0;v.po+=w.po||0;v.fx+=w.fx||0;};
  // each clause whole first; one the table doesn't know is priced part by part (split at its commas)
  raw.split(/;\s*|\.\s+(?=[A-Z])/).map(s=>s.trim().replace(/\.$/,"").replace(/^(Every Season:|Whenever you gain (Faith|Doubt),)\s*/i,"").replace(/^In (Spring|Summer|Fall|Winter): ((?:Gold|Faith) \+\d+)$/i,"$2 in $1")).filter(Boolean).forEach(cl=>{const w=aiBWClause(p,X,cl,o);if(!w.unpriced){add(w);return;}
    cl.split(/,\s*|:\s*/).forEach(t=>{if(!t)return;const u=aiBWClause(p,X,t,o);if(u.unpriced){v.unpriced.push(t);return;}add(u);});});
  v.fx+=aiFxValue(p,n)*T;   // the choice effects AI_FX already prices (a turn's worth → a year)
  ["gold","po","fx"].forEach(k=>v[k]=Math.round(v[k]));
  AI_BW_C[ck]={key:AI_BW_SIT[p.id].key,v};return v;}
// hooks read by 55_ai.js
{const _e=aiBuildEcon;aiBuildEcon=function(p,n){if(!aiBWOn())return _e(p,n);const w=aiBoardWorth(p,n),T=aiBWSit(p).T;return {net:Math.round(w.gold/T),val:Math.round((w.gold+w.po)/T)};};}
{const _m=aiMonOff;aiMonOff=function(p,n){if(!aiBWOn())return _m(p,n);return (R[n]||{}).monument?+aiBWCfg().wMonOff||0:0;};}
// effect worth multiplies the Build / Improve candidates' scores (59e's choice-effect multiplier stands aside while this is on: its values are inside fx)
{const _c=aiCandidates;aiCandidates=function(p){const L=_c(p);if(!aiBWOn()||!L.length)return L;const fx59e=aiTOn()&&!!aiFxCfg().on;const C=aiBWCfg(),T=aiBWSit(p).T;let ch=false;
  L.forEach(c=>{const s=String(c.sub||"");if(!((c.act==="Build"&&s.startsWith("b:"))||(c.act==="Improve"&&/^[iw]:/.test(s))))return;
    const n=s.slice(2),w=aiBoardWorth(p,n),fx0=fx59e&&(c.act==="Build"||s.startsWith("i:"))?aiFxValue(p,n):0,m0=fx0?1+fx0/(+aiFxCfg().scoreDiv||4000):1;
    const m=Math.max(1+C.fxFloor,1+w.fx/T/C.scoreDiv);if(Math.abs(m-m0)<1e-6)return;c.score*=m/m0;c.why=(c.why||"")+" · board worth ×"+m.toFixed(2);ch=true;});
  return ch?L.sort((x,y)=>y.score-x.score):L;};}
