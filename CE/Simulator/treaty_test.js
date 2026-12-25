// treaty_test.js — live test of the Dec 24 2026 rules: Alliances (Trade Agreement with every member, every member agrees, leaving and
// the war right), Sieges that end without a win, last offers by either side, Triumph, Restored Order, Insolvency, Capture Doubt, the
// Rest Phase Intercept and the resolve order. Usage (from CE/): node Simulator/treaty_test.js <board.html> [seed]
const {newWorld}=require("./engine/load_board");const vm=require("vm");
const seed=+process.argv[3]||5,w=newWorld(seed,process.argv[2]);const r=c=>vm.runInContext(c,w);
w.SIM.setup({players:6,map:"Default",mapSeed:seed,age:"random",turns:24,wild:false,hard:[0,1,2,3,4,5],cultures:["Sarkopekt","Kraghs","Ithiss","Lenavorites","Trusteki","Vorghith"]});
r(`globalThis.OK=[];globalThis.chk=(n,c,x)=>OK.push((c?"PASS ":"FAIL ")+n+(x!==undefined?"  ["+x+"]":""));
globalThis.give=(p,n)=>{const id=(globalThis.IDN=(globalThis.IDN||90000)+1);p.board.placed.push({id,name:n,sid:p.board.settlements[0].id,bt:0});reindex();return id;};
(()=>{const [a,b,c,d]=D.players,P=D.players,rc=RC,d0=()=>{D.diplo=null;D.allyLeft=[];diplo();},tr=(x,y)=>{pairOf(x.id,y.id).trade=true;},_hr=hasRoad;hasRoad=()=>true;
 const _era=currentEra;currentEra=()=>"Zenith";const mk=RC.ALLIANCE_MAX_MEMBERS;RC.ALLIANCE_MAX_MEMBERS=Object.assign({},mk,{6:3});
 // ---- Alliances ----
 d0();chk("Alliance needs a Trade Agreement",/Trade Agreement/.test(allyWhyNot(a,b,"Defensive"))&&!dsTreaties(a,b).some(t=>/Alliance/.test(t)),allyWhyNot(a,b,"Defensive"));
 tr(a,b);chk("... and may be formed with one",!allyWhyNot(a,b,"Defensive")&&dsTreaties(a,b).includes("Defensive Alliance"));
 applyTreaty(a,b,"Defensive Alliance");chk("signing forms it",sameAlliance(a.id,b.id)&&Object.keys(diplo().alliances).length===1);
 tr(a,c);chk("a third player needs one with every member",/Trade Agreement with/.test(allyWhyNot(a,c,"Defensive")),allyWhyNot(a,c,"Defensive"));
 tr(b,c);chk("... then may join, from either side",!allyWhyNot(a,c,"Defensive")&&!allyWhyNot(c,a,"Defensive")&&allyPlan(c,a,"Defensive").nw===c);
 chk("... only that kind of Alliance",!!allyWhyNot(a,c,"Military"));
 {const _w=aiAllyWelcome,o={id:"oT",from:String(c.id),to:String(a.id),type:"Defensive Alliance",status:"open"};DS().offers.push(o);
  aiAllyWelcome=()=>({ok:false,why:"test"});chk("the Trade Agreement is each member's yes: one member signs, no one else is asked",dsAccept(o)&&o.status==="accepted"&&sameAlliance(b.id,c.id),o.status);aiAllyWelcome=_w;}
 if(!sameAlliance(a.id,c.id))applyTreaty(c,a,"Defensive Alliance");chk("the joiner is in the same Alliance",sameAlliance(a.id,c.id)&&sameAlliance(b.id,c.id)&&allianceMembers(diplo().member[a.id]).length===3);
 tr(a,d);tr(b,d);tr(c,d);chk("a full Alliance takes no one",/full/.test(allyWhyNot(a,d,"Defensive")),allyWhyNot(a,d,"Defensive"));
 {const L=allyLeave(c);chk("leaving: the others stay allied, each with a war right",L.length===2&&sameAlliance(a.id,b.id)&&!sameAlliance(a.id,c.id)&&allyRights(a).length===1&&allyRights(b).length===1&&!allyRights(c).length&&!allyRights(d).length);
  pairOf(a.id,c.id).truce=3;chk("the war right works at once, through a Truce Timer",allyWar(a,c)&&effPair(a.id,c.id).war&&!effPair(a.id,c.id).trade&&!allyRights(a).length);
  chk("... and calls in the rest of a Defensive Alliance only on the defender's side",!effPair(b.id,c.id).war&&allyRights(b).length===1);}
 {allyLeave(b);chk("a two-member Alliance ends when one leaves",!Object.keys(diplo().alliances).length&&!Object.keys(diplo().member).length&&allyRights(a).length===1);}
 // an AI already at war with the one who left has answered: the right doesn't come back when that war ends (the phase would wait for it)
 {d0();const _on=aiOn;aiOn=()=>true;D.allyLeft=[{turn:tTurn(),who:String(b.id),by:String(a.id),lab:"Military Alliance"}];pairOf(a.id,b.id).war=true;aiAllyLeft(a,b);pairOf(a.id,b.id).war=false;
  chk("AI at war with the leaver: answered, nothing left to wait for",!allyRights(a).length,JSON.stringify(D.allyLeft));aiOn=_on;d0();}
 // the AI's answer: strong and warlike punishes, weak doesn't
 {const _e=aiWarEdge,_t=aiTemper,_c=aiCashOutlook;aiCashOutlook=()=>({ok:true});aiTemper=()=>Object.assign({},TEMPER_NEUTRAL,{war:4,generosity:2});a.board.po=0;d0();aiWarEdge=()=>0.8;const y=aiPunish(a,b);aiWarEdge=()=>0.3;const n=aiPunish(a,b);
  aiWarEdge=()=>0.55;aiTemper=()=>Object.assign({},TEMPER_NEUTRAL,{war:1,generosity:5});const g=aiPunish(a,b);chk("AI punishes when strong, not when weak or gentle",y.ok&&!n.ok&&!g.ok,[y,n,g].map(x=>x.s.toFixed(2)).join(" "));aiWarEdge=_e;aiTemper=_t;aiCashOutlook=_c;}
 {const _on=aiOn;aiOn=()=>false;d0();tr(a,b);applyTreaty(a,b,"Defensive Alliance");allyLeave(b);const ca=canAct;canAct=()=>true;chk("the war right card",/Declare War on/.test(allyRightsHTML(a))&&!allyRightsHTML(b));canAct=ca;aiOn=_on;}
 hasRoad=_hr;currentEra=_era;RC.ALLIANCE_MAX_MEMBERS=mk;d0();
 // ---- Triumph, Restored Order, Insolvency, Capture ----
 {const bd=a.board,v=(k,nx)=>(poModRows(bd,nx).find(x=>x.k===k)||{}).n;
  chk("Triumph is a Faith source, Victory Rush is gone",!!POM.faith.Triumph&&!POM.faith["Victory Rush"]);
  pairOf(a.id,b.id).war=true;bd.lastBattle="won";bd.winStreak=3;const f3=v("Triumph");bd.winStreak=1;const f1=v("Triumph");bd.lastBattle="lost";const f0=v("Triumph");
  chk("Triumph pays the win streak",f3===3&&f1===1&&f0===0,[f3,f1,f0].join());
  if(POM.faith["Restored Order"]){bd.campKillT=tTurn()-1;const on=v("Restored Order",false);bd.campKillT=null;const off=v("Restored Order",false);chk("Restored Order pays the turn after a camp falls",on===1&&off===0,on+" "+off);}
  pairOf(a.id,b.id).war=false;delete bd.lastBattle;bd.winStreak=0;}
 {const bd=a.board,t0=bd.treasury,p0=bd.po;bd.treasury=-3000;const m=insolvencyCheck(a);chk("Insolvent: Public Order -10, debt "+(RC.INSOLVENCY_WIPES_DEBT?"wiped":"kept"),bd.po===PO_MIN&&bd.treasury===(RC.INSOLVENCY_WIPES_DEBT?0:-3000),m);bd.treasury=t0;bd.po=p0;}
 {const x=anyMatch(a.board,"no_capture_doubt").length,s=conquestFD(b,a),id=give(a,"Imperial Palace"),s2=conquestFD(b,a);a.board.placed=a.board.placed.filter(z=>z.id!==id);reindex();chk("Capture: both gain Doubt 5; Imperial Palace's owner none",!x&&s.includes(a.name+" Doubt +5")&&!s2.includes(a.name)&&s2.includes(b.name+" Doubt +5"),s+" | "+s2);}
 chk("Barrens Strain an Army that moves onto them",Object.keys(RULE_NAME).some(t=>terrStrain(t)),Object.keys(RULE_NAME).filter(t=>terrStrain(t)).join());
 // ---- a Siege that ends without a win; last offers ----
 {const M=mapState(),V=decodeGrid(M.grid),cs=c.board.settlements.find(x=>settHex(c,x)),h=settHex(c,cs);
  const spot=Object.keys(V.hex).find(k=>!M.cells[k]&&!M.camps[k]&&!M.wards[k]&&!terrBlocked(V.hex[k].t)&&hexDist(hk(k),hk(h))===2);
  const A={id:801,label:"T",retinue:Object.keys(EQ.retinues)[0],count:20};a.board.armies=[A];M.cells[spot]={type:"Army",player:a.id,aid:801};pairOf(a.id,c.id).war=true;
  const T=realmTimers(),mkS=n=>{T.length=0;const t={kind:"siege",by:String(a.id),aid:"801",tp:String(c.id),sid:cs.id,n,label:"test"};T.push(t);return t;};
  mkS(3);peaceEndSieges(a,c);chk("Peace ends the Siege; the Army stays where it is",!T.length&&armyHex(a,A)===spot,armyHex(a,A)+" "+spot);
  const _on=aiOn,_ca=canAct;canAct=()=>true;aiOn=()=>false;let t=mkS(0);
  const w1=negSiegeDue(t),d1=/Siege Timer 0/.test(negDockHTML(c,"envoy")),d1b=/Siege Timer 0/.test(negDockHTML(a,"envoy"));negSidePass(t,c.id);
  const w2=negSiegeDue(t),d2=/Siege Timer 0/.test(negDockHTML(a,"envoy")),d2b=/Siege Timer 0/.test(negDockHTML(c,"envoy"));negSidePass(t,a.id);const w3=negSiegeDue(t);
  chk("Siege Timer 0: the besieged asks first, then the besieger, then it resolves",w1&&d1&&!d1b&&w2&&d2&&!d2b&&!w3,[w1,d1,d1b,w2,d2,d2b,w3].join());
  t=mkS(2);chk("Rest Phase: either side may offer",/Siege of/.test(negDockHTML(a,"rest"))&&/Siege of/.test(negDockHTML(c,"rest"))&&!/Siege of/.test(negDockHTML(b,"rest")));
  t=mkS(0);c.board.treasury=9000;negSiegeDue(t);negSidePass(t,c.id);negSiegeDue(t);const dl=negBlank();dl.get.gold=2000;const oid=negOffer(a,c,dl,{kind:"siege",key:negSiegeKey(t)});const g0=a.board.treasury;
  chk("... the besieger's price, accepted, ends the Siege",negAccept(negs().find(o=>o.id===oid))&&!T.length&&a.board.treasury===g0+2000&&armyHex(a,A)===spot);
  aiOn=()=>true;t=mkS(0);D.negs=[];let g=0;while(negSiegeDue(t)&&g++<6)aiNegTick();chk("AI seats settle it without waiting",g<6&&(t.negDone||!T.length),g+" "+!!t.negDone);
  aiOn=_on;canAct=_ca;T.length=0;D.negs=[];
  // ---- Intercept in the Rest Phase ----
  const B={id:802,label:"U",retinue:Object.keys(EQ.retinues)[0],count:1};const near=hexNb(spot).find(k=>V.hex[k]&&!M.cells[k]&&!M.camps[k]&&!M.wards[k]&&!terrBlocked(V.hex[k].t));
  if(near){c.board.armies=[B];M.cells[near]={type:"Army",player:c.id,aid:802};D.bqueue=[];const _g=gameStarted,_i=icptCtrlOk,_w=aiWinChance;gameStarted=()=>true;icptCtrlOk=()=>true;aiWinChance=(x,y)=>x.id===801?0.9:0.1;
   TB().restDone=null;restOpen();chk("Rest Phase: an Army in reach is Intercepted",bq().some(q=>q.src==="Intercept"&&String(q.A.aid)==="801"),bq().map(q=>q.src).join());gameStarted=_g;icptCtrlOk=_i;aiWinChance=_w;D.bqueue=[];}
  else OK.push("SKIP no open Territory beside the Army");}
 chk("Empire Phase: a Build step, no Intercept",/>Build /.test(empireChecklistHTML())&&!/Intercept/.test(empireChecklistHTML()));
})();`);
console.log(r("OK.join('\\n')"));const L=r("OK");console.log(L.filter(x=>/^PASS/.test(x)).length+" pass, "+L.filter(x=>/^FAIL/.test(x)).length+" fail");
