// ---- Dashboards view ----
// ---- seasons ----
const SEAS=DATA.seasons||{},SEAS_ORDER=Object.keys(SEAS);
function curSeason(){if(!D.season||!SEAS[D.season])D.season=SEAS.Summer?"Summer":SEAS_ORDER[0];return D.season;}
function stepSeason(dl){const i=SEAS_ORDER.indexOf(curSeason());D.season=SEAS_ORDER[(i+dl+SEAS_ORDER.length)%SEAS_ORDER.length];}
function nextSeason(){const i=SEAS_ORDER.indexOf(curSeason());return SEAS_ORDER[(i+1)%SEAS_ORDER.length];}
// season look on the map: glyph + accent (map plate, frame, turn herald)
const SEA_LOOK={Winter:{g:"❄",c:"#9cc3e6"},Spring:{g:"❀",c:"#8ccf6e"},Summer:{g:"☀",c:"#f0c24a"},Fall:{g:"❦",c:"#d9853b"}};
function seaLook(s){return SEA_LOOK[s]||{g:"",c:"#aaa"};}
// "Winter — Freezing: All Armies gain Speed -5; ..." (SEASONS)
function seaLine(s){const e=SEAS[s]||{};return '<b>'+esc(s)+'</b>'+(e.name?' <i>'+esc(e.name)+'</i>':'')+(seaFx(s)?' — '+esc(seaFx(s)):'');}
// ---- influence per turn (INFLUENCE_GAIN) ----
const IG=DATA.influenceGain||{};
function playerOfBoard(b){return D.players.find(p=>p.board===b);}
function igVal(k){const m=String((IG[k]||{}).change||"0").match(/^([+-]?\d+)/);return m?+m[1]:0;}
function eraIdx(){const ks=Object.keys(ERAS).sort((a,b)=>ERAS[a].renown-ERAS[b].renown);return Math.max(0,ks.indexOf(currentEra()));}
function playerAtWar(pid){return !!pid&&D.players.some(q=>String(q.id)!==String(pid)&&effPair(pid,q.id).war);}
function influenceRowsBase(b){
  const p=playerOfBoard(b),pid=p?String(p.id):null,d=diplo(),rows=[];
  const add=(k,cnt,val)=>{if(IG[k])rows.push({k,cnt,val:val||0});};
  if(IG.Era){const e=ERAS[currentEra()]||{},parts=String(IG.Era.change).split("/").map(x=>parseInt(x,10));add("Era",1,e.influence_per_turn??(parts[eraIdx()]||0));}
  const pairs=pid?D.players.filter(q=>String(q.id)!==pid).map(q=>effPair(pid,q.id)).filter(x=>!x.household):[];
  const tpx=srcMatch(b,"trade_extra").reduce((a,x)=>a+(+x.m[1]),0),tp=pairs.filter(x=>x.trade&&tradeOpen(x.ra,x.rb)).length+tpx;
  add("Trade Partners",tp,tp*igVal("Trade Partners"));   // off while INFLUENCE_GAIN has no "Trade Partners" row (Dec 2 2026)
  // "Alliance": flat while in an Alliance (a Vassal shares its Suzerain's); a Suzerain household alone isn't one. Off while INFLUENCE_GAIN has no "Alliance" row (Dec 2 2026)
  const am=pid&&diplo().member[topSuz(pid)]&&D.players.some(q=>sameAlliance(pid,q.id))?1:0;add("Alliance",am,am*igVal("Alliance"));
  // Standing "Influence +X" (Clandestine Councilor, Grand Vizier, Master Conspirator). "Influence +X while at War" (Indomitable Warmonger)
  // is the "pool" effect (per war, below), so it's skipped here
  dbActive(b).forEach(x=>{const m=/(?:\+(\d+) Influence|(?<!Max )Influence \+(\d+))( while at War)?(?: (?:per turn|each Empire Phase))?/i.exec(x.text);
    if(m&&!m[3])rows.push({k:x.name+" ("+x.tier+" "+x.dom+")",cnt:1,val:+(m[1]||m[2])});});
  const fa=(b.armies||[]).filter(a=>(a.count||0)>=EQ.army_max).length;add("Fully Mustered Army",fa,fa*igVal("Fully Mustered Army"));   // off while INFLUENCE_GAIN has no "Fully Mustered Army" row (Dec 2 2026)
  const ce=+b.condemned||0;add("Condemned Envoy last turn",ce,ce*igVal("Condemned Envoy last turn"));
  const war=playerAtWar(pid)&&!(p&&fxOf(p,"ignoreWar").length)?1:0,noLoss=dbActive(b).find(x=>/No longer lose Influence while at War/i.test(x.text));
  if(IG["At War"])rows.push({k:"At War"+(war&&noLoss&&igVal("At War")<0?" ("+noLoss.name+": no loss)":""),cnt:war,val:(noLoss&&igVal("At War")<0)?0:war*igVal("At War")});
  const mw=withBoard(b,()=>S.placed.filter(q=>pActive(q)&&(R[q.name]||{}).type==="Monument").length+Object.keys(S.wonders).filter(infraOn).length);
  add("Monuments & Wonders",mw,mw*igVal("Monuments & Wonders"));   // off while INFLUENCE_GAIN has no "Monuments & Wonders" row (Dec 2 2026)
  {const bm=boardMetrics(b),oth=bm.infl,dn=n=>typeof dispName==="function"?dispName(n):n;   // "Other sources": the Holdings / Infrastructure behind it (hover)
   rows.push({k:"Other sources",cnt:oth?1:0,val:oth||0,tip:(bm.inflSrc||[]).map(([n,v])=>dn(n)+" "+(v>0?"+":"")+v).join("\n")});}
  royalMarriage(b).forEach(x=>{if(x.infl)rows.push({k:x.src,cnt:1,val:x.infl});});
  if(b.pietyInfl&&b.pietyInfl.turn===tTurn()-1&&b.pietyInfl.n)rows.push({k:"Piety actions last turn ("+(b.faction||"")+")",cnt:1,val:+b.pietyInfl.n});   // "gain Influence +N next Empire Phase"
  // Public Order bands "±N Influence" apply when Influence is gained (cumulative bands; Ossuary Crypt immune, Plague Pit ×2)
  {const dbl=poDoubled(),po=Math.max(PO_MIN,Math.min(PO_MAX,b.po||0));
   poActiveKeys(po,b).forEach(k=>poClauses(k).forEach(t=>{const e=POB(k),m=t.match(/^([+\-\u2212]\s?\d+)\s*Influence$/i)||t.match(/^Influence\s*([+\-\u2212]\s?\d+)$/i);if(!m)return;
     const v=parseInt(m[1].replace(/\s/g,"").replace("\u2212","-"),10)*(dbl[e[0]]?2:1);
     rows.push({k:"Public Order: "+e[0]+(dbl[e[0]]?" ×2":""),cnt:1,val:v});}));}
  if(p)fxOf(p,"pool").forEach(f=>{const dv=b.domains||{};
    const cnt=f.per==="Rising"?T_DOMS.filter(d=>(dv[d]||0)>=RIS).length:f.per==="Established"?T_DOMS.filter(d=>(dv[d]||0)>=EST).length:
      f.per==="others"?Math.max(0,D.players.length-1):f.per==="war"?(playerAtWar(pid)?1:0):
      f.per==="holdings"?Math.floor(withBoard(b,()=>S.placed.filter(q=>pActive(q)).length)/(f.n||1)):0;
    rows.push({k:f.src,cnt,val:f.val*f.q*cnt});});
  return rows;}
// Vassal: the Suzerain collects the first VASSAL_INFLUENCE_TAKE Influence the Vassal generates each turn
function influenceRows(b){const rows=influenceRowsBase(b),p=playerOfBoard(b),T=+DATA.vassalInfluenceTake||0;if(!p||!T)return rows;
  const take=bb=>Math.min(T,Math.max(0,influenceRowsBase(bb).reduce((a,r)=>a+r.val,0))),sz=diplo().suzerain[String(p.id)];
  if(sz){const t=take(b);if(t)rows.push({k:"Suzerain "+pname(sz)+" takes",cnt:1,val:-t});}
  vassalsOf(p.id).forEach(v=>{const t=take(v.board);if(t)rows.push({k:"Vassal "+v.name,cnt:1,val:t});});
  return rows;}
function influenceTotal(b){return Math.max(0,influenceRows(b).reduce((a,r)=>a+r.val,0));}   // Nothing below zero
// ---- Public Order modifiers (PO_MODIFIERS; 1 per instance) ----
const POM=DATA.poModifiers||{faith:{},doubt:{}};
function poModRows(b,next){b.poMods=b.poMods||{};const p=playerOfBoard(b),pid=p?String(p.id):null,rows=[];
  const auto={"State of Alarm":()=>playerAtWar(pid)&&!(p&&fxOf(p,"ignoreWar").length)&&!anyMatch(b,"immune_state_of_alarm").length?1:0,
    "War Weariness":()=>srcHas(b,"immune_war_weariness")||!playerAtWar(pid)?0:warLosses(b),"Triumph":()=>b.lastBattle==="won"&&playerAtWar(pid)?Math.max(1,+b.winStreak||0):0,   // the win streak, for everyone (Dec 24 2026; was Victory Rush)
    "Restored Order":()=>b.campKillT!=null&&+b.campKillT===tTurn()-(next?0:1)?1:0,
    "Mounting Panic":()=>p&&!srcHas(b,"immune_mounting_panic")?besiegedCount(p)*(+((RC.PO_MODIFIER_AMOUNT||{})["Mounting Panic"])||1):0,   // Dec 20 2026: Doubt 2 per Settlement
    "Local Unrest":()=>p&&!srcHas(b,"immune_local_unrest")?unrestCamps(p).length:0,
    "Border Tension":()=>p?intrudersOf(p).filter(x=>!x.ally).length:0,"Invasion":()=>p&&!srcHas(b,"immune_invasion")?intrudersOf(p).filter(x=>x.war).length:0};
  ["faith","doubt"].forEach(side=>Object.keys(POM[side]||{}).forEach(k=>{const a=auto[k];
    const n=a?a():(+b.poMods[k]||0);rows.push({side,k,desc:POM[side][k],auto:!!a,n,by:side==="doubt"&&n>0?poModBy(p,k):null});}));
  {const t=tTurn()+(next?1:0),dr=declineRow(t);if(dr&&+dr.doubt)rows.push({side:"doubt",k:"Decline",desc:"Decline, turn "+declineTurn(t),auto:true,n:+dr.doubt});}
  royalMarriage(b).forEach(x=>{if(x.faith)rows.push({side:"faith",k:x.src,desc:"Royal Marriage Alliance member",auto:true,n:x.faith});});
  // faction "Gain Faith|Doubt +N per Empire Phase" (own faction only; "for every …" variants are counted in calcMetrics)
  if(b.faction)srcMatch(b,"fd_per_empire").filter(x=>x.n===b.faction).forEach(x=>
    rows.push({side:x.m[1].toLowerCase(),k:b.faction,desc:x.m[1]+" +"+x.m[2]+" per Empire Phase",auto:true,n:+x.m[2]}));
  // Heritage "Each Empire Phase, gain Faith +N per Army with M Retinues"
  if(b.faction)srcMatch(b,"faith_full_army").filter(x=>x.n===b.faction).forEach(x=>{const c=(b.armies||[]).filter(a=>(+a.count||0)>=+x.m[2]).length;
    rows.push({side:"faith",k:b.faction,desc:"Faith +"+x.m[1]+" per Army with "+x.m[2]+" Retinues ("+c+")",auto:true,n:c*+x.m[1]});});
  // "Each other player gains Doubt +N each Empire Phase per Sacred War you're on" (Prophets of War): its owner keeps the Sacred War count (gains none)
  D.players.forEach(q=>srcMatch(q.board,"sacred_war_each").filter(x=>x.n===q.board.faction).forEach(x=>{
    const K="Sacred Wars · "+q.board.faction,cnt=+((q.board.poMods||{})[K])||0;
    if(q.board===b)rows.push({side:x.m[1].toLowerCase(),k:K,desc:"Sacred Wars you're on (each other player: "+x.m[1]+" +"+x.m[2]+" each)",auto:false,n:0});
    else if(cnt)rows.push({side:x.m[1].toLowerCase(),k:x.n+" · "+q.name,desc:cnt+" Sacred War"+(cnt>1?"s":"")+" ("+q.name+")",auto:true,n:cnt*+x.m[2],by:[{pid:String(q.id),kind:"faction"}]});}));
  if(p){const INN="trade_partner_faith",cr=q=>boardMetrics(q.board).craft,IR=[],caps=[];
    srcMatch(b,INN).forEach(x=>{const L=D.players.filter(q=>!sameP(q,p)&&tradeOpen(p.id,q.id)&&cr(q)>=+x.m[2]);
      IR.push({side:"faith",k:x.n,desc:"Trade Partners with Craft "+x.m[2]+"+: "+(L.map(q=>q.name).join(", ")||"none"),auto:true,n:+x.m[1]*L.length});});
    srcMatch(b,"inn_faith_cap").forEach(x=>caps.push(+x.m[1]));
    if(boardMetrics(b).craft>0)D.players.forEach(q=>{if(sameP(q,p)||!tradeOpen(p.id,q.id))return;
      srcMatch(q.board,INN).forEach(x=>{if(boardMetrics(b).craft>=+x.m[2]){IR.push({side:"faith",k:x.n+" · "+q.name,desc:"your Craft "+boardMetrics(b).craft+" ≥ "+x.m[2],auto:true,n:+x.m[3]});
        srcMatch(q.board,"inn_faith_cap").forEach(y=>caps.push(+y.m[1]));}});});
    // "Faith from Inns is capped at +N per player each turn" (Inn, Dec 8 2026): your Inn and your partners' Inns together
    const tot=IR.reduce((a,r)=>a+r.n,0),cap=caps.length?Math.min(...caps):null;
    if(cap!=null&&tot>cap)rows.push({side:"faith",k:"Inn",desc:"Inns: "+IR.filter(r=>r.n>0).map(r=>r.k+" +"+r.n).join(", ")+" (capped at +"+cap+" each turn)",auto:true,n:cap});
    else IR.forEach(r=>rows.push(r));}
  if(p)bordersOf(p).forEach(q=>srcMatch(q.board,"border_fd").forEach(x=>
    rows.push({side:x.m[1].toLowerCase(),k:x.n+" · "+q.name,desc:"bordering "+q.name,auto:true,n:+x.m[2],by:[{pid:String(q.id),kind:srcKind(x.n)}]})));
  const all=rows.concat(epRows(b));
  if(srcHas(b,"immune_doubt"))all.forEach(r=>{if(r.side==="doubt"&&r.n>0){r.desc+=" (Immune Doubt)";r.n=0;r.by=null;}});   // Dec 22 2026: Immune Doubt covers the Empire Phase too
  return all;}
const TOT_TIPS={"t_gold": "Unconditional gold (+X) from your active Pursuits (Innate, and Mastery once earned) and active Infrastructure / Wonders. Season-only gold, scaling gold, Winter tax and trade are counted separately.", "t_scale": "Gold that multiplies by a count — e.g. Manor House: +100 per active Natural Pursuit (its Mastery: +100 per active Energy Pursuit).", "t_upkeep": "{UPKEEP} of your built Infrastructure and Wonders. Faction Infrastructure pays none.", "t_pupkeep": "PU_TEXT", "t_reduce": "The sum of “{SUPPLY} −X” effects on your active pieces. The pool is spent against Army {SUPPLY}; anything left over is unused.", "t_army": "{SUPPLY}: each Army costs its Retinue type's cost; the total of all Armies minus the reduction pool, never below 0.", "t_craft": "CRAFT", "t_trade": "Craft X × income per Craft: what each Trade Agreement pays both players on turns when you are the Host. None in Spring; both players need Can Trade; none while at war.", "t_infl": "Unconditional “Influence +X” from your active pieces. Part of your Influence per turn — the full breakdown is on the Table.", "t_po": "Unconditional Faith minus Doubt from your active pieces, plus the Faith / Doubt modifiers under Public Order. Applied to Public Order at End turn.", "t_ext": "EXTORT"};
// SIMPLE has no Mastery: these two tips drop it, and the scaling example quotes the live Manor House text
function totTipSimple(k){if(k==="t_gold")return "Unconditional gold (+X) from your active Pursuits"+(RC.INFRA_ON===false?"":" and active Infrastructure / Wonders")+". Season-only gold, scaling gold, Winter tax and trade are counted separately.";
  if(k==="t_scale"){const m=(R["Manor House"]||{}).innate_raw;return "Gold that multiplies by a count"+(m?" — e.g. Manor House: "+String(m).replace(/^\s*Natural;\s*/i,"").replace(/\*\*/g,"").replace(/\.\s*$/,""):"")+".";}
  return null;}
function totTip(k){let t=((SIMPLE&&totTipSimple(k))||TOT_TIPS[k]||"").replace(/\{UPKEEP\}/g,UPKEEP()).replace(/\{SUPPLY\}/g,SUPPLY());
  if(t==="PU_TEXT")t=GLOSS[UPKEEP()]||GLOSS["Upkeep"]||"";
  if(t==="CRAFT")t=GLOSS["Craft"]||"Craft +X from your active pieces.";
  if(t==="EXTORT")t=(GLOSS["Extort X"]||"Take X from the stated source.")+" Flat Extort from your active pieces is summed here; conditional ones are counted as triggered. Not included in net gold \u2014 the gold comes from the stated source when it resolves (Empire Phase, Extort step).";
  return t;}
// ---- Empire Phase Faith/Doubt: DOMAIN_BOARD standings (cumulative) + active pieces ----
// self:  "<Name>: Faith|Doubt +N each Empire Phase"
// lower: "Each Empire Phase, each [other] non-allied player with a lower <Domain> value gains Faith|Doubt +N"
// floor: "If your Public Order would be set below N, set it to N"
const EP_SELF=/(Faith|Doubt)\s*\+(\d+)\s+each Empire Phase/i,EP_LOW=/(?:Each Empire Phase|In (Spring|Summer|Fall|Winter))[,:] each (?:other )?non-allied player with a lower (\w+) value gains (Faith|Doubt)\s*\+(\d+)/i,
      EP_FLOOR=/If your Public Order would be set below (-?\d+), set it to (-?\d+)/i;
function epSources(b){const out=[],dv=b.domains||{},TIERS=[["Rising",RIS],["Established",EST],["Sovereign",SOV]];
  DOMAINS.forEach(d=>{const e=DBOARD[d];if(!e||typeof e!=="object")return;TIERS.forEach(([t,th])=>{const tx=e[t];if(!tx||(dv[d]||0)<th)return;
    const nm=String(tx).split(":")[0].trim(),m1=tx.match(EP_LOW),m2=!m1&&tx.match(EP_SELF),m3=tx.match(EP_FLOOR);
    if(m1)out.push({src:nm,kind:"lower",season:m1[1]||null,dom:m1[2],side:m1[3].toLowerCase(),val:+m1[4],once:/from only one /i.test(tx)});   // once: "gains this Doubt from only one <Standing> each Empire Phase" (Righteous Zealot, Dec 2 2026)
    if(m2)out.push({src:nm,kind:"self",side:m2[1].toLowerCase(),val:+m2[2]});
    if(m3)out.push({src:nm,kind:"floor",below:+m3[1],to:+m3[2]});});});
  dbActive(b).filter(x=>x.free&&x.tier==="Sovereign").forEach(x=>{const m=String(x.text).match(EP_FLOOR);if(m)out.push({src:"Studium Generale · "+x.name,kind:"floor",below:+m[1],to:+m[2]});});
  withBoard(b,()=>{const have=new Set(Object.keys(PC)),{earned}=computeEarned(have);
    Object.keys(PC).forEach(n=>{[["h:",true],["hm:",!!earned[n]]].forEach(([k,on])=>{if(!on)return;
      const m=hitOf(k+n,"ep_lower");if(m)out.push({src:n,kind:"lower",dom:m[1],side:m[2].toLowerCase(),val:+m[3],hold:true});});});});
  return out;}
// allied: a Vassal inherits every Treaty its (top) Suzerain holds → allied to that Suzerain, the Suzerain's other Vassals,
// and the Suzerain's Alliance group. (Possible later carve-out: Trade Agreements.)
function topSuz(id){const d=diplo();let c=String(id),g=16;while(d.suzerain[c]&&g--)c=String(d.suzerain[c]);return c;}
// "While in that Alliance, each member gains Faith +N and +M Influence per turn" (Royal Marriage): applied to every member of
// the Alliance the faction's owner is in (the board doesn't record which Alliance the once-per-game ability formed)
function royalMarriage(b){const p=playerOfBoard(b),out=[];if(!p)return out;const d=diplo();
  D.players.forEach(q=>{const h=hitOf("F:"+(q.board.faction||""),"royal_marriage");if(!h)return;const m=h.slice();m[2]=m[2]||m[3];
    const inA=sameP(q,p)?!!d.member[topSuz(String(q.id))]:sameAlliance(String(p.id),String(q.id));
    if(inA)out.push({src:q.board.faction+" · "+q.name,faith:+m[1],infl:+m[2]});});
  return out;}
function sameAlliance(a,b){a=String(a);b=String(b);if(a===b)return false;const d=diplo(),ra=topSuz(a),rb=topSuz(b);
  if(ra===rb)return true;                                   // same Suzerain household
  const g=d.member[ra];return !!g&&g===d.member[rb];}
function poFloor(b){const f=epSources(b).filter(x=>x.kind==="floor"),t=poTextFloor(b);if(t)f.push(t);return f.length?f.reduce((a,x)=>x.to>a.to?x:a):null;}
function applyPOFloor(b,v){const f=poFloor(b);if(f&&v<f.below)v=f.to;const c=poCap(b);return c!=null&&v>c?c:v;}
function epRows(b){const rows=[],me=playerOfBoard(b),mid=me?String(me.id):null,dv=b.domains||{};
  epSources(b).filter(x=>x.kind==="self").forEach(x=>rows.push({side:x.side,k:x.src,desc:x.side[0].toUpperCase()+x.side.slice(1)+" +"+x.val+" each Empire Phase",auto:true,n:x.val}));
  if(mid)D.players.forEach(q=>{if(String(q.id)===mid||sameAlliance(String(q.id),mid))return;const qv=q.board.domains||{};
    epSources(q.board).filter(x=>x.kind==="lower"&&(!x.season||x.season===curSeason())&&(dv[x.dom]||0)<(qv[x.dom]||0)).forEach(x=>{
      const r={side:x.side,k:x.src+" · "+q.name,desc:q.name+"'s "+x.dom+" "+(qv[x.dom]||0)+" > your "+(dv[x.dom]||0)+", not allied",auto:true,n:x.val,by:[{pid:String(q.id),kind:x.hold?"holding":"standing"}]};
      // a once-only Standing (Righteous Zealot): one row counts, the largest; the others are listed in it
      const o=x.once&&rows.find(y=>y.once===x.src);if(!o){if(x.once)r.once=x.src;rows.push(r);return;}
      if(r.n>o.n){r.once=x.src;r.desc+="; also "+o.k.split(" · ").pop();r.by=r.by.concat(o.by);rows[rows.indexOf(o)]=r;}else{o.desc+="; also "+q.name+" (counts once)";o.by=o.by.concat(r.by);}});});
  if(mid)D.players.forEach(q=>{if(String(q.id)===mid)return;          // other players' Holdings aimed at you
    withBoard(q.board,()=>Object.keys(PC).filter(n=>PC[n]>0))
    .forEach(n=>{let m=hitOf("h:"+n,"fd_others_without");
      if(m&&(!m[1]||m[1]===curSeason())&&!holdsActive(b,m[2].trim()))rows.push({side:m[3].toLowerCase(),k:n+" · "+q.name,desc:"no "+m[2].trim(),auto:true,n:+m[4],by:[{pid:String(q.id),kind:"holding"}]});
      m=hitOf("h:"+n,"fd_per_treaty");
      if(m&&!isVassal(mid)){const x=effPair(mid,q.id),c=x.household?0:(x.trade?1:0)+(sameAlliance(mid,String(q.id))?1:0);
        if(c)rows.push({side:m[1].toLowerCase(),k:n+" · "+q.name,desc:c+(c>1?" Treaties":" Treaty")+" with "+q.name+" (not Peace)",auto:true,n:+m[2]*c,by:[{pid:String(q.id),kind:"holding"}]});}});});
  return rows;}
function poModTotal(b){const t=poModRows(b).reduce((a,r)=>a+(r.side==="faith"?r.n:-r.n),0);return t;}
function dpButtons(p,i){const b=p.board,n=b.dp||0;if(n<=0)return "";
  return '<span class="dpask"><b>'+n+' Domain Point'+(n>1?'s':'')+'</b> to spend: '+DOMAINS.filter(d=>(+((b.domains||{})[d])||0)<SOV).map(d=>'<button class="dpsp" data-pi="'+i+'" data-dom="'+d+'">'+d+' +1</button>').join('')+   // a Domain at its maximum takes no more points
    '<button class="dpsk" data-pi="'+i+'" title="drop one unspent point">skip</button></span>'+dpNextHTML(b);}
// each Domain's next Standing: how far, and what it gives (STANDING_EFFECTS)
function dpNextHTML(b){const TH=[["Rising",RIS],["Established",EST],["Sovereign",SOV]],DB=DATA.domainBoard||{};   // DOMAIN_BOARD: each Domain's Standing effect
  const rows=DOMAINS.map(d=>{const v=+((b.domains||{})[d])||0,nx=TH.find(t=>t[1]>v);if(!nx)return '<div>'+esc(d)+' '+v+' · Sovereign</div>';
    const fx=String(((DB[d]||{})[nx[0]])||"");return '<div>'+esc(d)+' '+v+' → <b>'+nx[0]+'</b> at '+nx[1]+' ('+(nx[1]-v)+' more)'+(fx?': '+kwify(fx):'')+'</div>';});
  return '<div class="note" style="margin-top:4px">'+rows.join("")+'</div>';}
function renderDP(){const box=document.getElementById("dpBox");if(!box)return;const i=D.active,h=dpButtons(D.players[i]||{board:S},i);
  box.style.display=h?"":"none";box.innerHTML=h;}
// spend one of p's Domain Points on Domain d (null = skip); false if there's no point or d is already at its maximum
function dpSpend(p,d){const bd=p&&p.board;if(!bd||!(bd.dp>0))return false;
  if(d){bd.domains=bd.domains||{};const old=+(bd.domains[d]||0),next=Math.min(SOV,old+1);if(old>=SOV)return false;bd.domains[d]=next;armStanding(p,d,old,next);}
  bd.dpLog=(bd.dpLog||[]).concat([{turn:tTurn(),dom:d||"(skipped)"}]).slice(-12);bd.dp--;return true;}
document.addEventListener("click",e=>{const b=e.target.closest(".dpsp,.dpsk");if(!b)return;const p=D.players[+b.dataset.pi];
  if(dpSpend(p,b.classList.contains("dpsp")?b.dataset.dom:null)){save();render();}});
// ---- mini standings (Board, left column): active player's Domains, Rest-Phase points, unlocked Domain effects + Pursuits ----
let MINI_OPEN=null;try{MINI_OPEN=JSON.parse(localStorage.getItem("renown_ministand")||"null");}catch(e){}
function renderMiniStand(){const box=document.getElementById("miniStand");if(!box)return;
  if(!box.dataset.w){box.dataset.w=1;box.addEventListener("toggle",()=>{MINI_OPEN=box.open;try{localStorage.setItem("renown_ministand",JSON.stringify(MINI_OPEN));}catch(e){}});}
  if(MINI_OPEN!=null&&box.open!==MINI_OPEN)box.open=MINI_OPEN;
  const dv=S.domains||{},TI=[["Rising",RIS],["Established",EST],["Sovereign",SOV]],i=D.active,p=D.players[i]||{board:S};
  document.getElementById("miniStandSum").textContent=DOMAINS.map(d=>d.slice(0,3)+" "+(dv[d]||0)).join(" · ")+((S.dp||0)>0?" · "+S.dp+" pt to spend":"");
  const pu=(d,t)=>NAMES.filter(n=>new RegExp("^"+t+"\\s+"+d+"$","i").test(R[n].unlock_raw||"")).length;
  let h=dpButtons(p,i);
  h+=DOMAINS.map(d=>{const v=dv[d]||0,E=DBOARD[d]||{};
    return '<div class="dbk" style="--dc:'+DOMC[d]+'"><div class="dbk-h"><b>'+esc(d)+'</b><span class="note">'+v+' · '+domBand(v)+'</span></div>'+domTrackHTML(d,[p],canEdit(p))+
      '<div class="dbk-e">'+TI.map(([t,th])=>{const on=v>=th,nm=String(E[t]||"").split(":")[0].trim(),bfx=(BT.standingFx||{})[d+"|"+t];
        return '<span class="dbs'+(on?' on':'')+'" title="'+esc(t+" ("+th+"): "+(E[t]||"")+(bfx?" · Battle: "+bfx:"")+" · "+pu(d,t)+" Holdings unlock")+'">'+(on?'✓ ':'')+esc(nm||t)+'</span>';}).join('')+'</div></div>';}).join('');
  document.getElementById("miniStandBody").innerHTML=h;
  box.querySelectorAll("[data-dset]").forEach(c=>c.onclick=()=>{const [d,v]=c.dataset.dset.split("|");S.domains=S.domains||{};
    const old=+(S.domains[d]||0);S.domains[d]=old===+v?Math.max(0,+v-1):+v;armStanding(playerOfBoard(S),d,old,S.domains[d]);save();render();});}
function renderInfluence(){renderDP();const box=document.getElementById("inflBox");if(!box)return;const tot=influenceTotal(S);
  box.innerHTML='<div style="display:flex;align-items:center;gap:8px"><b>Influence / turn</b><span style="margin-left:auto;font-size:15px">'+(tot>0?'+':'')+tot+'</span></div>'+
    '<div class="note">Breakdown, Envoys and modifiers: <a href="#" data-goto="table">Table ▸</a></div>';}
let PO_ACTIVE_ONLY=true;try{PO_ACTIVE_ONLY=localStorage.getItem("renown_po_active")!=="0";}catch(e){}
function renderPOMods(){const box=document.getElementById("poMods");if(!box)return;const rows=poModRows(S),tot=poModTotal(S),m=boardMetrics(S);
  {const pt=document.getElementById("poPT");if(pt)pt.textContent=fmt(m.po+tot)+" / turn";}
  const shown=r=>!PO_ACTIVE_ONLY||+r.n!==0,hid=rows.filter(r=>!shown(r)).length;
  box.innerHTML='<label class="note pomtog"><input type="checkbox" id="poActOnly"'+(PO_ACTIVE_ONLY?' checked':'')+'> active only'+(PO_ACTIVE_ONLY&&hid?' ('+hid+' hidden)':'')+'</label>'+
    '<div class="pomh">'+['faith','doubt'].map(side=>'<div><div class="lbl tipk" data-tip="'+esc(GLOSS[side==='faith'?'Faith X':'Doubt X']||'')+'">'+side.toUpperCase()+'</div>'+
    rows.filter(r=>r.side===side&&shown(r)).map(r=>'<div class="pomr"><span class="tipk" data-tip="'+esc(r.k+": "+r.desc)+'">'+esc(r.k)+'</span><span>'+
      (r.auto?'<b>'+r.n+'</b>':'<button class="pmd" data-k="'+esc(r.k)+'" data-d="-1">−</button><b>'+r.n+'</b><button class="pmd" data-k="'+esc(r.k)+'" data-d="1">+</button>')+'</span></div>').join('')+'</div>').join('')+'</div>'+
    '<div class="kv"><span class="k">PO / turn</span><span class="val">'+fmt(m.po)+' '+(tot<0?'−':'+')+' '+Math.abs(tot)+' = '+fmt(m.po+tot)+'</span></div>'+
    (()=>{const pf=poFloor(S);return pf?'<div class="kv"><span class="k">'+esc(pf.src)+'</span><span class="val">floor '+pf.to+'</span></div>':'';})();
  {const cb=box.querySelector("#poActOnly");if(cb)cb.onchange=()=>{PO_ACTIVE_ONLY=cb.checked;try{localStorage.setItem("renown_po_active",PO_ACTIVE_ONLY?"1":"0");}catch(e){}renderPOMods();};}
  box.querySelectorAll(".pmd").forEach(bt=>bt.onclick=()=>{S.poMods=S.poMods||{};const k=bt.dataset.k;S.poMods[k]=Math.max(0,(+S.poMods[k]||0)+(+bt.dataset.d));save();render();});}
// ---- siege calculator (SIEGE_CALCULUS / SIEGE_SOURCE_VALUES) ----
function siegeState(){D.siege=D.siege||{tp:null,sid:null,mode:"Lay Siege",army:false,att:0,def:0};return D.siege;}
function siegeCalc(opts){const sg=siegeState(),C=(DATA.siege||{}).calculus||{},SV=(DATA.siege||{}).sources||{};
  const mode=C[sg.mode]?sg.mode:(Object.keys(C)[0]||""),cfg=C[mode]||{settlement_sources:[],floor:1,attacker_sources:false};
  const p=D.players.find(q=>String(q.id)===String(sg.tp))||D.players[0],b=p.board;
  const st=(b.settlements||[]).find(x=>String(x.id)===String(sg.sid))||(b.settlements||[])[0];
  const rows=[];
  withBoard(b,()=>{const have=new Set(Object.keys(PC)),ce=computeEarned(have).earned;
    (cfg.settlement_sources||[]).forEach(src=>{const v=SV[src]||{};let val=0;
      if(src==="Settlement Size")val=st?(((DATA.settlements||{})[st.tier]||{})[v.field||"tier"]||0)+(v.capital&&(st.capital||st.capOf!=null)?+v.capital:0):0;
      else if(src==="Standing Army")val=sg.army?(v.value||0):0;
      else if(v.from==="text"){const c=S.placed.find(q=>q.name===src&&pActive(q)&&st&&q.sid===st.id);   // its own "Siege Timer +X", in its own Settlement only
        val=c?efxOf("h:"+src,"siege_def_plus").concat(ce[src]?efxOf("hm:"+src,"siege_def_plus"):[]).reduce((t,m)=>t+(+m[1]||0),0):0;}
      else val=infraOn(src)?(v.value||0):0;
      rows.push({src,val});});});
  const tm=mode==="Convert"?{rows:[],noWalls:[]}:siegeTextMods(p,opts&&("att" in opts)?opts.att:(pById(sg.by)||D.players.find(q=>q!==p)));
  tm.rows.forEach(r=>rows.push(r));
  if(tm.noWalls.length)rows.forEach(r=>{if(/Walls\b/.test(r.src)&&r.val){r.val=0;r.src+=" (ignored: "+tm.noWalls.join(", ")+")";}});
  const base=rows.reduce((a,r)=>a+r.val,0),att=cfg.attacker_sources?(+sg.att||0):0,def=+sg.def||0;
  return {p,st,mode,cfg,rows,base,att,def,total:Math.max(cfg.floor||1,base+def-att)};}
function siegeHTML(){const sg=siegeState(),c=siegeCalc(),C=(DATA.siege||{}).calculus||{};
  let h='<div class="tot" style="margin-top:12px"><h3 style="font-size:13px">Siege calculator</h3><div class="bcrow">'+
    '<select id="sgMode">'+Object.keys(C).map(m=>'<option'+(m===c.mode?' selected':'')+'>'+esc(m)+'</option>').join('')+'</select>'+
    '<select id="sgP">'+D.players.map(p=>'<option value="'+p.id+'"'+(p===c.p?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>'+
    '<select id="sgS">'+(c.p.board.settlements||[]).map(x=>'<option value="'+x.id+'"'+(x===c.st?' selected':'')+'>'+(x.capital?'★ ':'')+esc(x.name||x.tier)+'</option>').join('')+'</select>'+
    (c.mode!=="Convert"?'<span class="note">besieger</span><select id="sgBy">'+D.players.filter(p=>p!==c.p).map(p=>'<option value="'+p.id+'"'+(String(sg.by)===String(p.id)?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>'+
      (()=>{const bp=pById(sg.by)||D.players.find(p=>p!==c.p);return bp?'<select id="sgAid"><option value="">Army…</option>'+(bp.board.armies||[]).map(a=>'<option value="'+a.id+'"'+(String(sg.aid)===String(a.id)?' selected':'')+'>'+esc(armyName(a))+'</option>').join('')+'</select>':'';})():'')+
    ((c.cfg.settlement_sources||[]).includes("Standing Army")?'<label><input type="checkbox" id="sgArmy"'+(sg.army?' checked':'')+'> Standing Army</label>':'')+'</div>'+
    '<table class="dtable ttab" style="margin-top:6px;max-width:420px"><tbody>'+c.rows.map(r=>'<tr><td>'+esc(r.src)+'</td><td class="num">'+r.val+'</td></tr>').join('')+
    '<tr><td>defender modifiers</td><td class="num"><input id="sgDef" type="number" value="'+(+sg.def||0)+'" style="width:56px"></td></tr>'+
    (c.cfg.attacker_sources?'<tr><td>attacker Siege effects (−)</td><td class="num"><input id="sgAtt" type="number" value="'+(+sg.att||0)+'" style="width:56px"></td></tr>':'')+
    '<tr><td><b>'+esc(c.mode==="Convert"?"Convert Timer":"Siege Timer")+'</b> (min '+(c.cfg.floor||1)+')</td><td class="num"><b>'+c.total+'</b></td></tr></tbody></table>'+
    '<button id="sgStart" style="margin-top:6px">start timer</button></div>';
  return h;}
// ---- realm timers ----
function realmTimers(){D.rtimers=D.rtimers||[];return D.rtimers;}
function timerAddHTML(){const keys=Object.keys(TMR),p=D.players[D.active]||{};
  return '<h3 style="font-size:13px">Start a timer</h3><div class="bcrow" style="margin-top:6px;flex-wrap:wrap"><select id="rtType">'+keys.map(k=>'<option>'+esc(k)+'</option>').join('')+'</select>'+
    '<input id="rtLabel" placeholder="label (e.g. target)" style="width:150px"><input id="rtN" type="number" style="width:56px" value="'+(((TMR[keys[0]]||{}).default)||1)+'">'+
    '<button id="rtAdd">start</button></div>';}
function boardTimerRows(){const R_=[];
  D.players.forEach(p=>{const b=p.board,sn=id=>{const x=(b.settlements||[]).find(s=>s.id===id);return x?(x.name||x.tier):"";};
    (b.placed||[]).forEach(q=>{if(q.bt>0)R_.push([p,"Build Timer",q.name+" · "+sn(q.sid),q.bt]);if(q.dmg>0)R_.push([p,q.rep?"Repair Timer":"Damaged",q.name+" · "+sn(q.sid)+(q.rep?"":" (awaiting Repair)")+(q.dmgBy?" · "+dmgSrc(q.dmgBy):""),q.rep?q.dmg:"—"]);});
    Object.keys(b.itimer||{}).forEach(n=>R_.push([p,"Build Timer",n,b.itimer[n]]));Object.keys(b.idmg||{}).forEach(n=>R_.push([p,(b.irep||{})[n]?"Repair Timer":"Damaged",n+((b.irep||{})[n]?"":" (awaiting Repair)")+(dmgSrcOf(b,n)?" · "+dmgSrcOf(b,n):""),(b.irep||{})[n]?b.idmg[n]:"—"]));
    (b.settlements||[]).forEach(s=>{if(s.bt>0)R_.push([p,"Build Timer",(s.name||s.tier)+(s.up?" → "+s.up.to:" (settlement)"),s.bt]);});});
  return R_;}
function siegeResolveHTML(t,i){if(t.kind!=="siege"||t.n>0)return "";
  if(t.bandit)return '<div class="bcrow"><button class="rtBsb" data-i="'+i+'">Siege Battle vs Bandits ▸</button></div>';const from=pById(t.tp),s=from?(from.board.settlements||[]).find(x=>String(x.id)===String(t.sid)):null;
  if(!s)return '<div class="note">Settlement not found</div>';
  // an Army or Garrison inside: no Capture or Sack until the besieger wins the Siege Battle
  if(siegeBattleQueued(t))return '<div class="note neg">⚑ Siege Battle queued</div>';
  if(siegeDefenderHolds(t))return '<div class="note neg">⚑ Siege Battle due (defender inside)</div>';
  const pend='';
  const W=sackWards(from,s);
  const by=pById(t.by),canDestroy=by&&srcHas(by.board,"capture_destroy")&&!s.capital;   // a capital can't be destroyed (Sack it instead)
  return pend+'<div class="bcrow" style="flex-wrap:wrap"><button class="rtCap" data-i="'+i+'">Capture</button>'+(canDestroy?' <button class="rtCap" data-i="'+i+'" data-destroy="1" title="'+esc(by.board.faction)+'">Destroy instead</button>':'')+' <span class="note">or Sack — raze the top Holding of each Ward; choose the Ward that leaves play:</span> '+
    (W.length?W.map((w,k)=>'<label class="note"><input type="radio" name="rtSkW'+i+'" class="rtSkW" data-i="'+i+'" value="'+k+'"'+(k?'':' checked')+'> '+esc(w.map(q=>q.name).join(" → "))+'</label>').join(' '):'<span class="note">(no Wards in use)</span>')+
    ' <button class="rtSack" data-i="'+i+'">Sack</button></div>';}
function siegeCapture(i,destroy){const T=realmTimers(),t=T[i];if(!t)return;
  if(siegeDefenderHolds(t)){flash("A defender is inside: win the Siege Battle first");return;}
  if(destroy){const q=pById(t.tp),st=q&&settById(q,t.sid);if(st&&st.capital){flash("A capital can't be destroyed — Capture or Sack it");return;}}
  siegeLost(t);T.splice(i,1,Object.assign({type:"Capture Timer",kind:"capture",tp:t.tp,sid:t.sid,by:t.by,aid:t.aid,label:t.label+(destroy?" (destroy)":""),destroy:!!destroy,n:+((TMR["Capture Timer"]||{}).default)||1,why:{on:"the Siege was won · "+whenTxt()}},t.ap!=null?{ap:t.ap}:{}));
  hitWon(t);resolveRealm().forEach(x=>flash(x));save();render();}
function siegeSack(i,k){const t=realmTimers()[i];if(!t)return;
  if(siegeDefenderHolds(t)){flash("A defender is inside: win the Siege Battle first");return;}
  const q=pById(t.tp),s=q&&settById(q,t.sid),vil=!!s&&s.tier==="Village"&&!s.capital;
  if(!confirm(vil?"Sack: extort, destroy the Village and set a Sack Timer?":"Sack: raze the top Holding of each Ward, remove the chosen Ward, drop a tier, extort and set a Sack Timer?"))return;sackApply(i,k);save();render();}
// ---- a Siege its besieger won: Capture or Sack, asked on the besieger's own card (Dec 28 2026: it was only in Tools ▸ Active timers) ----
let SACK_W={};
const sgKey=t=>[t.by,t.a0!=null?t.a0:t.aid,t.tp,t.sid].map(String).join("|"),sgWon=(p,k)=>realmTimers().findIndex(t=>t.kind==="siege"&&!t.bandit&&t.won&&+t.n<=0&&String(t.by)===String(p.id)&&(k==null||sgKey(t)===k));
function siegeWonHTML(p){if(!p||!canAct(p))return "";const dn=n=>window.dispName?dispName(n):n;
  return realmTimers().filter(t=>t.kind==="siege"&&!t.bandit&&t.won&&+t.n<=0&&String(t.by)===String(p.id)).map(t=>{const q=pById(t.tp),s=q&&settById(q,t.sid);if(!s)return "";
    const W=sackWards(q,s),k=sgKey(t),at=' data-who="'+p.id+'" data-k="'+esc(k)+'"',w=Math.min(SACK_W[k]||0,Math.max(0,W.length-1));
    return dockCard("Siege won — "+esc(q.name)+" · "+esc(s.name||s.tier),'<div class="tb-row"><button data-do="sgCap"'+at+'>Capture</button>'+(srcHas(p.board,"capture_destroy")&&!s.capital?'<button data-do="sgCap" data-destroy="1"'+at+'>Destroy instead</button>':'')+'</div>'+
      (W.length?'<div class="pf-lbl">Sack: the Ward that leaves play</div><div class="pf-chips">'+W.map((x,i)=>'<button class="pf-chip'+(i===w?' on':'')+'" data-do="sgWard" data-w="'+i+'"'+at+'><span>'+esc(x.map(z=>dn(z.name)).join(" → "))+'</span></button>').join("")+'</div>':'')+
      '<div class="tb-row"><button data-do="sgSack" data-w="'+(W.length?w:-1)+'"'+at+'>Sack</button></div>',"now");}).join("");}
DO.sgWard=el=>{SACK_W[el.dataset.k]=+el.dataset.w;renderTable();};
DO.sgCap=el=>{const p=pOf(el),i=p&&canAct(p)?sgWon(p,el.dataset.k):-1;if(i>=0)siegeCapture(i,!!el.dataset.destroy);};
DO.sgSack=el=>{const p=pOf(el),i=p&&canAct(p)?sgWon(p,el.dataset.k):-1;if(i>=0)siegeSack(i,+el.dataset.w);};
function activeTimersHTML(){const T=realmTimers(),B_=boardTimerRows();
  return '<div class="tot"><h3 style="font-size:13px">Active timers</h3>'+
    (T.length?'<table class="dtable ttab"><tbody>'+T.map((t,i)=>'<tr'+(t.n<=0?' class="broll"':'')+'><td>'+esc(t.type)+'</td><td>'+esc(t.label||'')+siegeResolveHTML(t,i)+'</td><td class="num"><button class="rtd" data-i="'+i+'" data-d="-1">−</button> <b>'+t.n+'</b> <button class="rtd" data-i="'+i+'" data-d="1">+</button></td><td><button class="rtx" data-i="'+i+'">✕</button></td></tr>').join('')+'</tbody></table>':'<div class="note">No realm timers.</div>')+
    (T.length?'<div class="bcrow" style="margin-top:6px"><button id="rtTick">−1 all</button><span class="note">Sieges don\'t tick in Winter.</span></div>':'')+
    (B_.length?'<div class="lbl" style="margin-top:8px">Build & Repair (set on each Board)</div><table class="dtable ttab"><tbody>'+B_.map(r=>'<tr><td>'+pTok(r[0],12)+esc(r[0].name)+'</td><td>'+esc(r[1])+'</td><td>'+kwify(r[2])+'</td><td class="num"><b>'+r[3]+'</b></td></tr>').join('')+'</tbody></table>':'')+
    '</div>';}
function seasonsHTML(){const cs=curSeason();
  return '<div class="tot" style="margin-top:12px"><h3 style="font-size:13px">Season <button id="seaPrev">◂</button> <b>'+esc(cs)+'</b> — '+esc((SEAS[cs]||{}).name||'')+' <button id="seaNext">▸</button></h3>'+
    '<table class="dtable ttab" style="max-width:760px"><tbody>'+SEAS_ORDER.map(k=>'<tr'+(k===cs?' class="broll"':'')+'><td>'+esc(k)+'</td><td>'+esc(SEAS[k].name||'')+'</td><td>'+esc(seaFx(k))+'</td></tr>').join('')+'</tbody></table></div>';}
function costsHTML(){const C=DATA.costs||{};if(!Object.keys(C).length)return '';
  return '<div class="tot" style="margin-top:12px"><h3 style="font-size:13px">Costs</h3><table class="dtable ttab" style="max-width:760px"><tbody>'+
    Object.keys(C).map(k=>'<tr><td>'+esc(k)+'</td><td>'+esc(C[k])+'</td></tr>').join('')+'</tbody></table></div>';}
function wireDashExtras(host){const $=id=>host.querySelector("#"+id),sg=siegeState();
  const on=(id,ev,fn)=>{const e=$(id);if(e)e[ev]=fn;};
  on("seaPrev","onclick",()=>{stepSeason(-1);save();render();});on("seaNext","onclick",()=>{stepSeason(1);save();render();});
  on("sgMode","onchange",e=>{sg.mode=e.target.value;save();render();});
  on("sgP","onchange",e=>{sg.tp=e.target.value;sg.sid=null;save();render();});
  on("sgS","onchange",e=>{sg.sid=e.target.value;save();render();});
  on("sgArmy","onchange",e=>{sg.army=e.target.checked;save();render();});
  on("sgDef","onchange",e=>{sg.def=Math.round(+e.target.value)||0;save();setTimeout(render,0);});
  on("sgAtt","onchange",e=>{sg.att=Math.round(+e.target.value)||0;save();setTimeout(render,0);});
  on("sgBy","onchange",e=>{sg.by=e.target.value;sg.aid=null;save();render();});on("sgAid","onchange",e=>{sg.aid=e.target.value;save();});
  on("sgStart","onclick",()=>{const c=siegeCalc(),conv=c.mode==="Convert",by=sg.by||((D.players.find(p=>p!==c.p)||{}).id);
    if(!conv&&c.st&&realmTimers().some(t=>t.kind==="siege"&&String(t.tp)===String(c.p.id)&&String(t.sid)===String(c.st.id)&&String(t.by)===String(by))){flash("That Siege Timer is already running");return;}
    realmTimers().push(Object.assign({type:conv?"Convert Timer":"Siege Timer",label:(conv?"":(pById(by)||{name:"?"}).name+" → ")+c.p.name+" · "+(c.st?(c.st.name||c.st.tier):""),n:c.total},
      conv?{}:{why:{on:"Siege Timer started by hand · "+whenTxt()},kind:"siege",tp:c.p.id,sid:c.st?c.st.id:null,by,aid:sg.aid||null}));save();render();});
  on("rtType","onchange",e=>{const d=(TMR[e.target.value]||{}).default;$("rtN").value=d==null?1:d;});
  on("rtAdd","onclick",()=>{const p=D.players[D.active]||{};realmTimers().push({type:$("rtType").value,label:($("rtLabel").value||"")+(p.name?" — "+p.name:""),pid:p.id,n:Math.round(+$("rtN").value)||0});save();render();});
  on("rtTick","onclick",()=>{const w=curSeason()==="Winter";realmTimers().forEach(t=>stepRealmTimer(t,w));siegeRouts().forEach(x=>flash(x));resolveRealm().forEach(x=>flash(x));save();render();});
  host.querySelectorAll(".rtd").forEach(b=>b.onclick=()=>{const t=realmTimers()[+b.dataset.i];t.n=Math.max(0,t.n+(+b.dataset.d));resolveRealm().forEach(x=>flash(x));save();render();});
  host.querySelectorAll(".rtCap").forEach(b=>b.onclick=()=>siegeCapture(+b.dataset.i,!!b.dataset.destroy));
  host.querySelectorAll(".rtSack").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=host.querySelector('.rtSkW[data-i="'+i+'"]:checked');siegeSack(i,c?+c.value:-1);});
  host.querySelectorAll(".rtx").forEach(b=>b.onclick=()=>{realmTimers().splice(+b.dataset.i,1);save();render();});
  host.querySelectorAll(".rtBsb").forEach(b=>b.onclick=()=>{const t=realmTimers()[+b.dataset.i];if(!t)return;const M=mapState(),ck=Object.keys(M.camps).find(k=>M.camps[k].uid===t.bandit),q=pById(t.tp),s=q&&settById(q,t.sid);
    if(!ck||!s){flash("Bandit Army or Settlement gone");return;}const B=siegeDefender(q,s,t);if(!B){flash("no defender to Battle");return;}
    bqStart({kind:"siege",A:{kind:"bandit",camp:ck},B,seize:"",src:"Bandit Siege"});});}

function renderDash(){const host=document.getElementById("viewDash");if(!host)return;host.innerHTML="";
  if(mods().diplomacy){host.insertAdjacentHTML("beforeend",diploHTML());wireDiplo(host);}}

function domBand(v){return v>=SOV?"Sovereign":v>=EST?"Established":v>=RIS?"Rising":"Untested";}
// ============================================================================
// ---- optional modules (shared table settings) ----
function mods(){D.modules=D.modules||{};if(D.modules.battle===undefined)D.modules.battle=true;if(D.modules.diplomacy===undefined)D.modules.diplomacy=true;return D.modules;}   // Battle tab + Diplomacy table on unless turned off (Diplomacy: Dec 13 2026, designer)

// ---- Diplomacy (Dashboards) ----
const TREATIES=DATA.treaties||{};
const TRUCE_LEN=(()=>{const d=((DATA.timers||{})["Truce Timer"]||{}).default;if(d!=null)return +d;const m=/Truce Timer\s*(\d+)/i.exec((TREATIES["Peace Treaty"]||{}).effect||"");return m?+m[1]:0;})();
function diplo(){D.diplo=D.diplo||{};const d=D.diplo;d.pairs=d.pairs||{};d.alliances=d.alliances||{};d.member=d.member||{};d.suzerain=d.suzerain||{};return d;}
function pk(a,b){return [String(a),String(b)].sort().join("|");}
// ---- Vassalage (RULES §Vassalization): a Vassal's Treaties mirror its Suzerain's → every pair resolves to the top Suzerains' pair ----
function isVassal(id){return !!diplo().suzerain[String(id)];}
function vassalsOf(id){const d=diplo();return D.players.filter(q=>String(d.suzerain[String(q.id)])===String(id));}
function effPair(a,b){a=String(a);b=String(b);const ra=topSuz(a),rb=topSuz(b),Z={war:false,trade:false,truce:0};
  if(ra===rb)return Object.assign({household:true,mirror:false},Z);
  const x=diplo().pairs[pk(ra,rb)]||Z,mir=ra!==a||rb!==b;return Object.assign({},Z,x,{household:false,mirror:mir,ra,rb});}
function pairOf(a,b){if(String(a)===String(b))return null;const d=diplo(),k=pk(a,b);return d.pairs[k]=d.pairs[k]||{war:false,trade:false,truce:0};}
function pname(id){const p=D.players.find(q=>String(q.id)===String(id));return p?p.name:"?";}
function allianceLabel(gid){const a=diplo().alliances[gid];return a?(a.type+" Alliance "+gid):"";}
function pboard(id){const p=D.players.find(q=>String(q.id)===String(id));return p&&p.board||{};}
// Can Trade (Dirt Roads, Harbor, …): both players of a Trade Agreement need it; bordering is not required
function hasRoad(id){if(RC.INFRA_ON===false)return true;const b=pboard(id);if((b.infra||{})["Dirt Roads"])return true;if(srcHas(b,"trade_no_roads"))return true;
  if(srcHas(b,"trade_border")){const p=pById(id);return !!p&&bordersOf(p).length>0;}return false;}
// TRADE_BORDER (Board Game trial, Dec 25 2026, designer): two players can trade only while they border each other or share a Trade Partner. Without a
// route they can't sign a Trade Agreement, and one already signed stays but pays nothing (they aren't Trade Partners until the route is back)
const TRADE_C={own:null,nb:null};
function tradeBorders(){const own=terrOwners();if(TRADE_C.own===own)return TRADE_C.nb;const nb=new Set();   // pairs whose Reach overlaps or is Adjacent
  Object.keys(own).forEach(k=>own[k].forEach(a=>[k].concat(hexNb(k)).forEach(n=>{if(own[n])own[n].forEach(b=>{if(String(a)!==String(b))nb.add(pk(String(a),String(b)));});})));
  TRADE_C.own=own;TRADE_C.nb=nb;return nb;}
// the pairs trading now: signed and bordering, then signed and both already trading with the same third player (so every route starts at a border)
function tradeRoutes(){const d=diplo(),nb=tradeBorders(),T=D.players.map(p=>String(p.id)).filter(i=>topSuz(i)===i),W=[],on=new Set();
  T.forEach((a,i)=>T.slice(i+1).forEach(b=>{const x=d.pairs[pk(a,b)];if(x&&x.trade&&!x.war)W.push([a,b]);}));
  W.forEach(([a,b])=>{if(nb.has(pk(a,b)))on.add(pk(a,b));});
  for(let ch=true;ch;){ch=false;W.forEach(([a,b])=>{if(!on.has(pk(a,b))&&T.some(r=>r!==a&&r!==b&&on.has(pk(a,r))&&on.has(pk(b,r)))){on.add(pk(a,b));ch=true;}});}
  return on;}
function tradeOpen(a,b){const x=effPair(a,b);return !!x.trade&&(!RC.TRADE_BORDER||tradeRoutes().has(pk(x.ra,x.rb)));}   // are they Trade Partners now
function tradePartners(p){return D.players.filter(r=>!sameP(r,p)&&tradeOpen(p.id,r.id)&&!effPair(p.id,r.id).war);}
function tradeVia(p,q){const T=tradePartners(q);return tradePartners(p).filter(r=>!sameP(r,q)&&T.some(z=>sameP(z,r)));}
function tradeLinkNo(p,q){if(!RC.TRADE_BORDER||tradeBorders().has(pk(topSuz(p.id),topSuz(q.id)))||tradeVia(p,q).length)return "";return "needs a Border or a shared Trade Partner";}
function tradeNo(p,q){return !hasRoad(p.id)||!hasRoad(q.id)?"needs Can Trade":tradeLinkNo(p,q);}   // why these two can't sign a Trade Agreement now ("" = they can)
// alliance types locked by Era (TREATIES[<type> Alliance].era)
function eraRank(e){const ks=Object.keys(ERAS).sort((a,b)=>ERAS[a].renown-ERAS[b].renown);return ks.indexOf(e);}
function allianceEra(type){return ((TREATIES[type+" Alliance"]||{}).era)||"Any";}
const twoPlayer=()=>(D.players||[]).length===2;
// ALLIANCE_MAX_MEMBERS: most members an Alliance may have for this many players (Vassals don't count: only seats that are their own
// Suzerain); 2 or more needed for any Alliance
function allianceMax(){const M=RC.ALLIANCE_MAX_MEMBERS||{},n=(D.players||[]).length,v=M[n]??M[String(n)];return v==null?99:+v;}
function allianceMembers(gid){const d=diplo();return D.players.filter(q=>topSuz(q.id)===String(q.id)&&d.member[String(q.id)]===gid);}
// would q joining p's type Alliance (applyTreaty: p's Alliance of that type, else a new one) go over the cap?
function allianceRoom(p,q,type){const t=String(type).split(" ")[0],d=diplo(),g=d.member[topSuz(p.id)],same=!!g&&(d.alliances[g]||{}).type===t;
  const n=(same?allianceMembers(g).filter(m=>!sameP(m,q)&&topSuz(m.id)!==topSuz(q.id)).length:1)+1;return n<=allianceMax();}
function allianceOK(type){if(+RC.TWO_PLAYER_NO_ALLIANCES&&twoPlayer())return false;if(allianceMax()<2)return false;const e=allianceEra(type);return e==="Any"||eraRank(currentEra())>=eraRank(e);}
function pairFlags(a,b,x){const d=diplo(),f=[];const sameAl=sameAlliance(a,b);
  if(x.war&&x.truce>0)f.push("War during truce ("+x.truce+")");
  if(x.war&&sameAl)f.push("War within the same alliance");
  if(sameAl)[a,b].forEach(id=>{const q=pById(id),n=q?fxOf(q,"noAlliance")[0]:null;if(n)f.push(q.name+" can't be in an Alliance ("+n.src+")");});
  if(x.trade&&x.war)f.push("Trade Agreement while at war");
  else if(x.trade&&!tradeOpen(a,b))f.push("no trade route: no Border and no shared Trade Partner");
  if(x.trade&&(!hasRoad(a)||!hasRoad(b)))f.push("Trade Agreement without Can Trade ("+[a,b].filter(q=>!hasRoad(q)).map(pname).join(", ")+")");
  return f;}
function dStatus(x){return x.war?"W":x.truce>0?"TR":"P";}
const DCODE={W:"War",P:"Peace",TR:"Truce"};
let DIPLO_SEL=null;
function diploHTML(){
  const d=diplo(),P=D.players;
  let h='<div class="tot" style="margin-top:12px"><h3 style="font-size:13px">Diplomacy</h3>'+
    '<div style="overflow-x:auto"><table class="dtable dptab"><thead><tr><th></th>'+P.map(p=>'<th>'+pTok(p,15)+' '+esc(p.name)+'</th>').join('')+'</tr></thead><tbody>';
  P.forEach(r=>{
    h+='<tr><th style="text-align:left">'+pTok(r,15)+' '+esc(r.name)+'</th>';
    P.forEach(c=>{
      if(r.id===c.id){const g=d.member[r.id],sz=d.suzerain[r.id];
        h+='<td class="note" style="background:var(--chip);text-align:center">'+(g?esc(allianceLabel(g)):'')+(sz?(g?'<br>':'')+'Vassal of '+esc(pname(sz)):'')+'</td>';return;}
      const x=effPair(r.id,c.id),b=[];
      const st=dStatus(x),tag=(k,t,tip)=>b.push('<span class="rel-c '+k+'"'+(tip?' title="'+esc(tip)+'"':'')+'>'+t+'</span>');   // the words and colours of the tags on the map (Dec 31 2026)
      if(st==="W")tag("war",x.sacredWar?"Sacred War":"War");else if(st==="TR")tag("tru","Truce "+x.truce,"turns left: "+x.truce);
      if(x.trade)tag("tra","Trade","Trade Agreement");
      if(sameAlliance(r.id,c.id))tag("all","Ally","same Alliance");if(x.mirror&&!x.household)b.push('<span class="note" title="mirrors '+esc(pname(x.ra)+' – '+pname(x.rb))+'">m</span>');
      if(String(d.suzerain[r.id])===String(c.id))tag("vas","Vassal of");else if(String(d.suzerain[c.id])===String(r.id))tag("vas","Suzerain of");
      if(st==="P"&&!b.some(t=>/rel-c/.test(t)))b.unshift('<span class="note">Peace</span>');
      if(pairFlags(r.id,c.id,x).length)b.push('<b style="color:var(--upkeep)">!</b>');
      const sel=DIPLO_SEL===pk(r.id,c.id);
      h+='<td class="dpcell" data-a="'+r.id+'" data-b="'+c.id+'" style="cursor:pointer;'+(sel?'outline:2px solid var(--ink);':'')+(x.war?'background:rgba(198,40,40,.12)':'')+'">'+b.join(' ')+'</td>';});
    h+='</tr>';});
  h+='</tbody></table></div>';
  if(DIPLO_SEL&&(()=>{const [a,b]=DIPLO_SEL.split("|");return isVassal(a)||isVassal(b);})()){const [a,b]=DIPLO_SEL.split("|"),x=effPair(a,b);
    h+='<div class="tot" style="margin-top:8px;background:var(--panel2)"><b>'+esc(pname(a))+' – '+esc(pname(b))+'</b> '+
      '<span class="note">status: <b>'+DCODE[dStatus(x)]+(x.truce>0&&!x.war?' '+x.truce:'')+'</b>'+(x.trade?' · Trade':'')+(sameAlliance(a,b)?' · Ally':'')+'</span>'+
      '<div class="note" style="margin-top:4px">Vassal: Treaties mirror the Suzerain\u2019s; can\u2019t perform or be targeted by Diplomacy actions.'+
      (x.household?' Same Suzerain household \u2014 allied.':' Mirrors <a href="#" class="dpjump" data-k="'+esc(pk(x.ra,x.rb))+'">'+esc(pname(x.ra)+' – '+pname(x.rb))+' ▸</a>')+'</div></div>';}
  else if(DIPLO_SEL){const [a,b]=DIPLO_SEL.split("|"),x=pairOf(a,b);
    const sameAl=sameAlliance(a,b);
    const sw=x.war&&x.sacredWar,swNo=sw?"Sacred War: no Treaty between them; it ends only when one of them is Vassalized":"";   // Dec 17 2026
    const warNo=x.war?"already at war":x.truce>0?"truce active ("+x.truce+")":sameAl?"same alliance":"";
    const warFlag="";
    const trNo=x.trade?"":(!hasRoad(a)||!hasRoad(b))?"needs Can Trade ("+[a,b].filter(q=>!hasRoad(q)).map(pname).join(", ")+" missing)":tradeLinkNo(pById(a),pById(b));
    const btn=(act,label,dis)=>'<button class="dpa'+(dis?' flagged':'')+'" data-act="'+act+'"'+(dis?' title="'+esc(dis)+'" data-why="'+esc(dis)+'"':'')+'>'+esc(label)+'</button> ';
    const swBtn=q=>{const no=x.war?"already at war":swWhyNot(pById(q),pById(q===a?b:a),x);return btn("sw:"+q,"Sacred War by "+pname(q),no);};
    const pf=pairFlags(a,b,x);
    h+='<div class="tot" style="margin-top:8px;background:var(--panel2)"><b>'+esc(pname(a))+' – '+esc(pname(b))+'</b> '+
      '<span class="note">status: <b>'+DCODE[dStatus(x)]+(x.truce>0&&!x.war?' '+x.truce:'')+'</b>'+(sw?' · <b>Sacred War</b>'+(x.swBy?' (declared by '+esc(pname(x.swBy))+')':''):'')+(x.trade?' · Trade':'')+'</span>'+
      '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;align-items:center">'+
      btn("war","Declare War",warNo)+
      (sw?'':swBtn(a)+swBtn(b))+
      btn("peace","Peace Treaty"+(TRUCE_LEN?" (truce "+TRUCE_LEN+")":""),swNo||(x.war?"":"not at war"))+
      (x.trade?btn("endtrade","End Trade Agreement",swNo):btn("trade","Trade Agreement",swNo||(x.war?"at war":trNo)))+
      '<span style="margin-left:6px">Truce <button class="dpt" data-d="-1">−</button> '+x.truce+' <button class="dpt" data-d="1">+</button></span></div>'+
      (pf.length?'<div class="flagbox" style="margin-top:6px">⚑ '+pf.map(esc).join(' · ')+'</div>':'')+
      '<div class="note" style="margin-top:4px">'+Object.keys(TREATIES).map(t=>'<b>'+esc(t)+'</b> ('+esc(TREATIES[t].era||'')+'): '+esc(TREATIES[t].effect||'')).join('<br>')+'</div></div>';}
  // alliances + vassals
  h+='<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:8px">'+P.map(p=>{
      const g=d.member[p.id]||"",opts=Object.keys(d.alliances).map(k=>'<option value="'+k+'"'+(k===g?' selected':'')+(!allianceOK(d.alliances[k].type)?' style="color:var(--upkeep)"':'')+'>'+esc(allianceLabel(k))+'</option>').join('');
      const sz=d.suzerain[p.id]||"",ig=d.member[topSuz(p.id)];
      return '<div>'+pTok(p,15)+' '+esc(p.name)+'<br>'+
        (sz?'<span class="note">inherits '+(ig?esc(allianceLabel(ig)):'no alliance')+'</span> ':'<select class="dal" data-p="'+p.id+'"><option value="">no alliance</option>'+opts+''+["Military","Defensive"].map(t=>'<option value="+'+t+'"'+(allianceOK(t)?'':' style="color:var(--upkeep)"')+'>+ new '+t+(allianceOK(t)?'':' ('+allianceEra(t)+')')+'</option>').join('')+'</select> ')+
        '<select class="dvs" data-p="'+p.id+'"><option value="">not a vassal</option>'+P.filter(q=>q.id!==p.id).map(q=>'<option value="'+q.id+'"'+(String(sz)===String(q.id)?' selected':'')+'>vassal of '+esc(q.name)+'</option>').join('')+'</select></div>';}).join('')+'</div>'+
    (()=>{const eraOK=t=>{const e=allianceEra(t);return e==="Any"||eraRank(currentEra())>=eraRank(e);},K=Object.keys(d.alliances).filter(k=>allianceMembers(k).length>0);
      const bad=K.filter(k=>!eraOK(d.alliances[k].type)).map(k=>esc(allianceLabel(k))+' requires '+esc(allianceEra(d.alliances[k].type))+' (now '+esc(currentEra())+')')
        .concat(K.filter(k=>allianceMembers(k).length>allianceMax()).map(k=>esc(allianceLabel(k))+' has '+allianceMembers(k).length+' members (at most '+allianceMax()+')'));
      return bad.length?'<div class="flagbox" style="margin-top:8px">⚑ '+bad.join(' · ')+'</div>':'';})()+
    '<div style="margin-top:8px"><button id="truceTick">−1 all truce timers</button> '+
    '<span class="note">'+(DATA.allianceRules||[]).map(esc).join(' · ')+'</span></div></div>';
  return h;
}
// why q may not declare a Sacred War on r now (the Sacred War action's own check, the Piety Standing it needs aside: the panel sets state)
function swWhyNot(q,r,x){if(!q||!r)return "";if(sameAlliance(String(q.id),String(r.id)))return "same alliance";
  if(x.truce>0)return "truce active ("+x.truce+")";return swOneOnly(q)&&swDeclared(q).length?pname(q.id)+" is already on a Sacred War":"";}
function wireDiplo(host){
  const d=diplo();
  host.querySelectorAll(".dpcell").forEach(td=>td.onclick=()=>{if(td.dataset.a===td.dataset.b)return;const k=pk(td.dataset.a,td.dataset.b);DIPLO_SEL=DIPLO_SEL===k?null:k;render();});
  const cur=()=>{const [a,b]=DIPLO_SEL.split("|");return pairOf(a,b);};
  host.querySelectorAll(".dpt").forEach(b=>b.onclick=()=>{const x=cur();x.truce=Math.max(0,x.truce+(+b.dataset.d));save();render();});
  host.querySelectorAll(".dpa").forEach(b=>b.onclick=()=>{const x=cur();
    const act=b.dataset.act;
    if(b.dataset.why&&!confirm(b.dataset.why+"\n\nSet it anyway?"))return;   // a flag, not a lock (Dec 17 2026: asks first)
    if(act.startsWith("sw:")){const by=act.slice(3);x.war=true;x.sacredWar=true;x.swBy=String(by);x.trade=false;save();render();return;}
    if(act==="war"){x.war=true;x.sacredWar=false;x.trade=false;}   // declaring war ends trade
    if(act==="peace"){x.war=false;x.sacredWar=false;x.truce=TRUCE_LEN;{const [pa,pb]=DIPLO_SEL.split("|");peaceEndSieges(pById(pa),pById(pb)).forEach(m=>flash(m));}}
    if(act==="trade")x.trade=true;
    if(act==="endtrade")x.trade=false;
    save();render();});
  host.querySelectorAll(".dal").forEach(s=>s.onchange=()=>{let v=s.value;
    if(v.startsWith("+")){let n=1;while(d.alliances[String(n)])n++;v=String(n);d.alliances[v]={type:s.value.slice(1)};}
    const me=pById(s.dataset.p),was=d.member[s.dataset.p]||"";
    if(v&&v!==was){const no=allianceMembers(v).filter(m=>!sameP(m,me)&&!effPair(m.id,me.id).trade);   // flags, not locks
      if(no.length&&!confirm(me.name+" needs a Trade Agreement with "+no.map(m=>m.name).join(" and ")+".\n\nSet it anyway?")){render();return;}}
    if(was&&was!==v){const L=allyLeave(me);if(gameStarted())L.forEach(m=>{if(aiOn(m))aiAllyLeft(m,me);});else D.allyLeft=[];}   // the members left behind may Declare War at once
    if(v){if(!d.alliances[v])d.alliances[v]={type:s.value.slice(1)};d.member[s.dataset.p]=v;}
    Object.keys(d.alliances).forEach(k=>{if(!Object.values(d.member).includes(k))delete d.alliances[k];});save();render();});
  host.querySelectorAll(".dvs").forEach(s=>s.onchange=()=>{const me=s.dataset.p,v=s.value;
    if(v&&(String(v)===String(me)||String(d.suzerain[v])===String(me))){s.value=d.suzerain[me]||"";return;}   // no self / mutual vassalage
    if(v){d.suzerain[me]=v;
      Object.keys(d.pairs).forEach(k=>{if(k.split("|").includes(String(me)))delete d.pairs[k];});   // Vassal ends all existing Treaties
      delete d.member[me];allyTidy();
      Object.keys(d.suzerain).forEach(q=>{if(String(d.suzerain[q])===String(me)){if(RC.VASSALS_FREED)delete d.suzerain[q];else d.suzerain[q]=v;}});}   // Suzerain vassalized → its Vassals follow to the new Suzerain
    else delete d.suzerain[me];save();render();});
  host.querySelectorAll(".dpjump").forEach(a=>a.onclick=e=>{e.preventDefault();DIPLO_SEL=a.dataset.k;render();});
  const tt=host.querySelector("#truceTick");if(tt)tt.onclick=()=>{Object.values(d.pairs).forEach(x=>{if(x.truce>0)x.truce--;});save();render();};
}

