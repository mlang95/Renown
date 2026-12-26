// wire_test.js — live test of the Holding clauses the wiring audit can only read in parts (Dec 22 2026): Abbey, Aristocratic Court, Black Market,
// Merchant Armoury, Shipyard, Studium Generale, Whispering Undercroft. Direct tests, then 18 played turns with every Court Phase replayed.
// Usage (from CE/): node Simulator/wire_test.js <board.html> [seed]   (a map seed with no Water skips the two movement tests)
const {newWorld}=require("./engine/load_board");const vm=require("vm");
const seed=+process.argv[3]||5,w=newWorld(seed,process.argv[2]);const r=c=>vm.runInContext(c,w);
(async()=>{
w.SIM.setup({players:4,map:"Default",mapSeed:seed,age:"random",cultures:["Sarkopekt","Kraghs","Ithiss","Lenavorites"],turns:24,wild:false,hard:[0,1,2,3]});
r(`globalThis.OK=[];globalThis.chk=(n,c,x)=>OK.push((c?"PASS ":"FAIL ")+n+(x!==undefined?"  ["+x+"]":""));
globalThis.give=(p,n)=>{const id=(globalThis.IDN=(globalThis.IDN||90000)+1);p.board.placed.push({id,name:n,sid:p.board.settlements[0].id,bt:0});reindex();return id;};
globalThis.take=(p,id)=>{p.board.placed=p.board.placed.filter(x=>x.id!==id);reindex();};`);
// ---- a Battle with set dice: Deadly (−1 to Parry and Recover, board game) and Spoils of War → Endurance ----
r(`if(BT.deadlyParryMod){(()=>{const [a,b]=D.players,d0=d10,keep=[a,b].map(p=>[p.board.armies,Object.assign({},p.board.domains),p.board.treasury]),bat=D.battle;let q=[];d10=n=>Array.from({length:n},()=>q.shift()||1);
 const A={id:901,label:"A",retinue:"Levy",weapon:"Pike",armor:"Cloth",shield:"None",count:20,endurance:1},Z={id:902,label:"B",retinue:"Levy",weapon:"Arming Sword",armor:"Cloth",shield:"None",count:20,endurance:2};
 a.board.armies=[A];b.board.armies=[Z];b.board.domains.Prowess=7;const h=give(b,"Apothecary"),st=()=>{D.battle=null;const B=battle();B.id="test";B.A=Object.assign(newSide(),{pid:a.id,aid:901});B.B=Object.assign(newSide(),{pid:b.id,aid:902});B.start={A:20,B:20};B.pendCas={};B.sv={};B.par={};return B;};
 let B=st(),c=sideCalc("B");chk("Deadly is 1 worse to Parry than the same Strike",c.canParry&&c.parryThr===9&&c.parryThrD===10,c.canParry+" "+c.parryThr+" "+c.parryThrD);
 A.weapon="War Hammer";chk("... an Arming Sword against a War Hammer: Parry 7+",sideCalc("B").parryThr===7,sideCalc("B").parryThr);A.weapon="Pike";
 B=st();B.sv.B={sk:B.sk,n:2,pz:0,d:3,dz:0};setPendCas("B",5);q=[8,7,9,8,7];rollCore("B","Recover");chk("Deadly wounds Heal at 1 worse: 8 heals a normal one, 9 a Deadly one",c.recThr===8&&pendCas("B")===3,c.recThr+" left "+pendCas("B"));
 chk("... and the roll is shown apart",B.rolls.B.dl&&B.rolls.B.dl.target===9&&B.rolls.B.dl.lab==="Deadly"&&/Deadly/.test(rollHTML("B")));
 B=st();B.sv.B={sk:B.sk,n:0,pz:1,d:2,dz:1};setPendCas("B",3);q=[8,8,8];rollCore("B","Recover");chk("Poisoned on 8+, Deadly (and Poisoned) on 9+",pendCas("B")===2,"left "+pendCas("B"));
 chk("the glossary says so",/AP [-−]10, and [-−]1 to the defender's Parry and (Heal|Recover) rolls/.test(glossLookup("Deadly").def),glossLookup("Deadly").def.slice(0,120));
 const g=give(a,"Outrider Intercept Post");b.board.treasury=20000;st();A.endurance=1;Z.endurance=1;endBattle("A");chk("Outrider Intercept Post: Endurance +1 after a Battle it wins, none for the other side",A.endurance===2&&Z.endurance===1,A.endurance+" "+Z.endurance);
 st();A.endurance=endMax(A);endBattle("A");chk("... up to its full Endurance",A.endurance===endMax(A),A.endurance);
 st();A.endurance=1;endBattle("B");chk("... after one it loses",A.endurance===2,A.endurance);
 st();A.endurance=0;b.board.treasury=0;endBattle("");chk("... and with no winner or Spoils of War",A.endurance===1,A.endurance);
 A.strained=true;A.endurance=1;chk("Outrider Intercept Post: Immune Strained",!effStrained(a,A)&&!!immuneStrainIn(a,A)&&!immuneStrainIn(b,Z));empArmies(a.board);chk("... so it still regains Endurance in the Rest Phase",A.endurance===2,A.endurance);
 take(a,g);take(b,h);d10=d0;D.battle=bat;[a,b].forEach((p,i)=>{p.board.armies=keep[i][0];p.board.domains=keep[i][1];p.board.treasury=keep[i][2];p.board.winStreak=0;p.board.lossStreak=0;p.board.lastBattle=null;});})();}`);
// ---- direct tests ----
r(`(()=>{const [a,b,c,d]=D.players;D.players.forEach(p=>p.board.treasury=20000);
 // Black Market: b holds it; a Extorts 1000 from c
 let id=give(b,"Black Market");let t0=[a,b,c,d].map(p=>p.board.treasury);extortGold({b:c.board},{b:a.board},1000,"test");
 let dt=[a,b,c,d].map((p,i)=>p.board.treasury-t0[i]);chk("Black Market takes 500 when another player Extorts",dt.join()==="500,500,-1000,0",dt.join());
 let id2=give(d,"Black Market");t0=[a,b,c,d].map(p=>p.board.treasury);extortGold({b:c.board},{b:a.board},1000,"test");
 dt=[a,b,c,d].map((p,i)=>p.board.treasury-t0[i]);chk("two Black Markets: each takes 500, neither triggers the other",dt.join()==="0,500,-1000,500",dt.join());
 t0=[a,b,c,d].map(p=>p.board.treasury);extortGold({b:c.board},{b:b.board},1000,"test");dt=[a,b,c,d].map((p,i)=>p.board.treasury-t0[i]);
 chk("holder's own Extort triggers only the other Black Market",dt.join()==="0,500,-1000,500",dt.join());take(b,id);take(d,id2);
 // Aristocratic Court: Extort 3000 from both parties
 id=give(b,"Aristocratic Court");t0=[a,b,c,d].map(p=>p.board.treasury);const took=dsCourt(a,c);dt=[a,b,c,d].map((p,i)=>p.board.treasury-t0[i]);
 chk("Aristocratic Court Extorts 3000 from both parties",dt.join()==="-3000,6000,-3000,0",dt.join());
 const t1=[a,b,c,d].map(p=>p.board.treasury);dsCourt(b,c);chk("no Extort on its owner's own Diplomacy",[a,b,c,d].every((p,i)=>p.board.treasury===t1[i]));dsCourtRefund(took);take(b,id);
 // gear unlocks: each bonus counts once; Forged Equipment brings the Kite Shield (tier gear)
 if((DATA.rulesConst||{}).TIER_GEAR_WORTH&&((ARMYSRC["Advanced Blast Furnace"]||{}).innate||[]).includes("tier:Forged")){const cnt=(n,t)=>{const i=give(a,n),x=sideUnlocks(a).mods.filter(m=>m.tok===t).length;take(a,i);return x-sideUnlocks(a).mods.filter(m=>m.tok===t).length;};
  chk("Ballistarium: Ranged Strike +1 counts once",cnt("Ballistarium","Ranged Strike +1")===1,cnt("Ballistarium","Ranged Strike +1"));
  chk("Master Workshop: Initiative +1 counts once",cnt("Master Workshop","Init +1")===1,cnt("Master Workshop","Init +1"));
  chk("Grand Tournament: Riposte",cnt("Grand Tournament","Riposte")===1);
  // effects written out on their Holding (TOKEN_TEXT): the same token as the keyword had, once each, and the chip reads the effect
  [["Master Workshop","Serrated"],["Ministry of Military Strategy","Drilled"],["Hospitaller","Enduring"],["Blacksmith","AP -1"],["Saddlery","Strike +1"]].forEach(([n,t])=>chk(n+" gives "+t+" once",cnt(n,t)===1,cnt(n,t)));
  chk("those effects show what they do",["Serrated","Drilled","Enduring"].every(t=>tokText(t)!==t&&!(glossLookup(t)||{}).def)&&tokText("Steady")==="Steady");
  {const i5=give(a,"Ropewalk"),m5=srcMatch(a.board,"spoils_reinforce");chk("Hiring Quay: +5 Retinues after Spoils of War, any Retinue",m5.length===1&&!m5[0].m[1]&&+m5[0].m[2]===5,JSON.stringify(m5));take(a,i5);}
  chk("every glossary pointer leads to an entry",Object.values(DATA.glossPointers||{}).every(k=>GLOSS[k]),Object.entries(DATA.glossPointers||{}).filter(([w,k])=>!GLOSS[k]).join(" "));
  const i=give(a,"Advanced Blast Furnace"),u=withBoard(a.board,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned)),st=[...unlockedShieldTiers(u)];chk("Advanced Blast Furnace: Kite Shield, no Heater Shield",u.shields&&st.includes(EQ.shields["Kite Shield"].tier)&&!st.includes(EQ.shields["Heater Shield"].tier),st.join());take(a,i);}
 // Proof X: Gilded Foundry 10, Court Armoury 8, the lowest applies; the armors carry no tags
 const RCP=DATA.rulesConst||{};if(RCP.PROOF){const has=t=>sideUnlocks(a).mods.filter(m=>m.tok===t).length,g=give(a,"Gilded Foundry");chk("Gilded Foundry: Proof 10",has("Proof 10")===1&&aiProofOf({label:"x"})===0);
  const c8=give(a,"Court Armoury");chk("Court Armoury: Proof 8 replaces Proof 10",has("Proof 8")===1&&has("Proof 10")===0);take(a,c8);take(a,g);
  chk("Cuirass Save 5, Full Plate Save 4, no keywords",EQ.armors.Cuirass.save===5&&EQ.armors["Full Plate"].save===4&&!EQ.armors.Cuirass.tags.length&&!EQ.armors["Full Plate"].tags.length);
  chk("no weapon has two profiles",!Object.keys(EQ.weapons).some(prof2h));
  const sp=EQ.weapons.Spears,pk=EQ.weapons.Pike;chk("Arming Sword AP -2, Spear AP -1 2H, Pike AP -3 Initiative 4, Ranged AP -1/-2/-3/-3/-4, Throwing Spear Initiative 4",EQ.weapons["Arming Sword"].ap===-2&&sp.ap===-1&&sp.tags.includes("2H")&&pk.ap===-3&&pk.init===4&&["Hunting Bow","Longbow","Pilum","Crossbow","Arquebus"].map(k=>EQ.ranged[k].ap).join()==="-1,-2,-3,-3,-4"&&EQ.ranged.Pilum.init===4);
  const r1=give(a,"Training Grounds"),t1=sideUnlocks(a).mods.map(m=>m.tok);chk("Training Grounds: gives no Deadly",!t1.includes("Ranged Deadly")&&!t1.includes("Deadly"));take(a,r1);
  const r2=give(a,"Royal Pavilion"),t2=sideUnlocks(a).mods.map(m=>m.tok);chk("Royal Pavilion: Deadly for Melee Weapons only, no Cleave",t2.includes("Melee Deadly")&&!t2.includes("Deadly")&&!t2.includes("Cleave")&&!t2.some(t=>/^AP -/.test(t)));take(a,r2);
  const r3=give(a,"Advanced Blast Furnace"),u3=withBoard(a.board,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned));chk("Advanced Blast Furnace: Poleaxe and Estoc, no Lance or Cavalry Spear",weaponUnlockMet("Poleaxe",u3)&&weaponUnlockMet("Estoc",u3)&&!weaponUnlockMet("Lance",u3)&&!weaponUnlockMet("Cavalry Spear",u3));take(a,r3);
  chk("Proof X has a definition",!!(glossLookup("Proof 8")||{}).def&&!!(glossLookup("Proof 10")||{}).def);
  const HW=EQ.weapons;chk("Halberd AP -3, Hook 1, Unstoppable; only the Estoc has Negate Proof",HW["Halberd"].ap===-3&&HW["Halberd"].tags.includes("Hook 1")&&!HW["Halberd"].tags.includes("Hook 2")&&HW["Halberd"].tags.includes("Unstoppable")&&Object.keys(HW).filter(k=>(HW[k].tags||[]).includes("Negate Proof")).join()==="Estoc");
  chk("Bastard Sword AP -3 Initiative 3, no Deadly",HW["Bastard Sword"].ap===-3&&HW["Bastard Sword"].init===3&&!HW["Bastard Sword"].tags.includes("Deadly"));
  chk("Awkward is merged into Unbalanced",!JSON.stringify([HW,EQ.ranged,EQ.shields]).includes("Awkward")&&["Spears","Pike","Lance","Cavalry Spear"].every(w=>HW[w].tags.includes("Unbalanced"))&&["Hunting Bow","Longbow","Crossbow","Arquebus"].every(w=>EQ.ranged[w].tags.includes("Unbalanced"))&&!(glossLookup("Awkward")||{}).def);
  chk("Deadly and Cleave trigger on 8+; Cleave on the War Hammer only",BT.deadlyThr===8&&BT.cleaveThr===8&&/Unmodified 8\+/.test(glossLookup("Deadly").def)&&/Unmodified 8\+/.test(glossLookup("Cleave").def)&&Object.keys(HW).filter(k=>HW[k].tags.includes("Cleave")).join()==="War Hammer");
  chk("War Hammer AP -10, Estoc AP -5; War Hammer 2H, Hook 2, Cleave, no Unstoppable",HW["War Hammer"].ap===-10&&HW.Estoc.ap===-5&&[...HW["War Hammer"].tags].sort().join()==="2H,Cleave,Hook 2");
  chk("Shielded is one value: -2 to Strike; AP -1, Strike +1 and Initiative +1 are plain",BT.shielded===2&&["Kite Shield","Heater Shield"].every(s=>EQ.shields[s].tags.includes("Shielded"))&&!JSON.stringify(EQ.shields).includes("Shielded 2")&&/^A -2 penalty/.test(glossLookup("Shielded").def)&&/(^|; )AP [-\u2212]1/.test(R.Blacksmith.innate_raw)&&ARMYSRC.Blacksmith.innate.includes("AP -1")&&/Strike [+]1/.test(R.Saddlery.innate_raw)&&ARMYSRC.Saddlery.innate.join()==="Strike +1"&&ARMYSRC.Stable.innate.includes("Init +1"));
  const r4=give(a,"List Yard"),t4=sideUnlocks(a).mods.map(m=>m.tok);chk("Festival & Games: no Unstoppable",!t4.includes("Unstoppable"));take(a,r4);}
 // Shipyard / Merchant Armoury movement: every start hex that touches Water
 const M=mapState(),V=decodeGrid(M.grid),isW=k=>V.hex[k]&&terrWaterStop(V.hex[k].t),A={id:777,label:"T",retinue:Object.keys(EQ.retinues)[0],count:5};
 const starts=Object.keys(V.hex).filter(k=>!isW(k)&&!terrBlocked(V.hex[k].t)&&!M.cells[k]&&hexNb(k).some(isW));let s1=0,s2=0,e1=0,sail=0,n=0,bad=0,ow=0;
 a.board.armies=[A];const R0={};starts.forEach(k=>{R0[k]=Object.keys(moveRange(a,A,k).dest);});
 id=give(a,"Shipyard");starts.forEach(k=>{const x=moveRange(a,A,k).dest,ks=Object.keys(x);n++;if(ks.length>R0[k].length)s1++;if(R0[k].some(z=>!x[z]))bad++;e1+=ks.filter(isW).length;});take(a,id);
 starts.forEach(k=>{ow+=R0[k].filter(isW).length;});
 if(!n)OK.push("SKIP no Water on this map");else chk("Shipyard reaches further from Water's edge",s1>0&&!bad,s1+" of "+n+" starts; ends on Water: "+e1+" with, "+ow+" without");
 id=give(a,"Fleet Anchorage");let wrong=0,miss=0;starts.forEach(k=>{const x=moveRange(a,A,k).dest;
   const seen=new Set(hexNb(k).filter(isW)),Q=[...seen];while(Q.length){hexNb(Q.pop()).forEach(z=>{if(isW(z)&&!seen.has(z)){seen.add(z);Q.push(z);}});}
   const shore=new Set([...seen].flatMap(z=>hexNb(z)).filter(z=>V.hex[z]&&!isW(z)&&!terrBlocked(V.hex[z].t)&&z!==k&&!M.cells[z]&&!M.camps[z]&&!M.wards[z]));
   shore.forEach(z=>{if(!x[z])miss++;});Object.keys(x).forEach(z=>{if(x[z].sail){sail++;if(!shore.has(z))wrong++;}});});take(a,id);
 if(n&&sail)chk("Merchant Armoury sails to every open shore of its Water",sail>0&&!wrong&&!miss,sail+" sail moves, "+miss+" missing, "+wrong+" wrong");else if(n)OK.push("SKIP Merchant Armoury gives no sailing");a.board.armies=[];
 // Lay Siege moves and besieges in one action (Dec 23 2026: lost when the Settlement had no Presence); Dec 24 2026 (designer): from beside any of its Wards, never on one
 {const cs=c.board.settlements.find(x=>settHex(c,x)),h=settHex(c,cs),Z=D.realm=D.realm||{};const pr=topPair(a,c),w0=pr.war;pr.war=true;const kw=M.wards;
  const ks=Object.keys(V.hex).filter(k=>hexDist(hk(k),hk(h))===3&&!isW(k)&&!terrBlocked(V.hex[k].t)&&!M.cells[k]&&!M.wards[k]);a.board.armies=[A];
  const mine=x=>x&&x.engage&&x.engage.kind==="siege"&&String(x.engage.sid)===String(cs.id)&&String(x.engage.tp)===String(c.id);let onW=0;
  const n=()=>Math.max(0,...ks.map(k=>{const d=moveRange(a,A,k).dest,L=Object.keys(d).filter(h=>mine(d[h]));onW+=Object.keys(d).filter(h=>M.wards[h]&&String(M.wards[h].player)!==String(a.id)).length;return L.length;}));
  const n0=n();M.wards=Object.assign({},kw);hexNb(h).forEach(x=>{if(V.hex[x])M.wards[x]={player:c.id,sid:cs.id};});const n1=n();
  const bk=Object.keys(V.hex).find(k=>hexDist(hk(k),hk(h))===2&&!isW(k)&&!terrBlocked(V.hex[k].t)&&!M.cells[k]&&!M.camps[k]&&!M.wards[k]);let eg=null;
  if(bk){M.cells[bk]={type:"Army",player:a.id,aid:A.id};try{eg=engageTargets(a,A).some(t=>t.kind==="siege"&&String(t.sid)===String(cs.id));}finally{delete M.cells[bk];}}
  M.wards=kw;pr.war=w0;a.board.armies=[];
  chk("Lay Siege: Move and Siege in one action",n0>0,n0+" hexes");chk("a Settlement ringed by its Wards can be besieged from beside them",n1>0,n1+" hexes");chk("no Move ends on another player's Ward",onW===0,onW+" hexes");if(eg!==null)chk("an Army already beside a Ward can Lay Siege",eg);}
 // Sack (Dec 23 2026, designer): the Army gains Blocked and Strained once; the Sack Timer only stops another Siege. Immune Blocked / Immune Strained keep them off
 {const kb=JSON.stringify(c.board),T=realmTimers(),kt=JSON.stringify(T),n0=T.length,tr=a.board.treasury;
  const run=(tier,holds)=>{Object.assign(c.board,JSON.parse(kb));T.length=n0;const X={id:778,label:"S",retinue:A.retinue,count:5,endurance:0,strained:false};a.board.armies=[X];const ids=holds.map(n=>give(a,n));
   c.board.settlements.push({id:9901,name:"Testham",tier});reindex();T.push({type:"Siege Timer",kind:"siege",tp:c.id,sid:9901,by:a.id,aid:778,label:"test",n:0});sackApply(T.length-1,-1);
   const o={bl:!!X.blocked,st:!!X.strained,held:armyHeld(a,X),fail:armyBlocked(a,X),tm:T.filter(t=>t.kind==="sack").length,again:siegeBlocked(c.id,9901),gone:!c.board.settlements.some(s=>s.id===9901)};
   empArmies(a.board);o.e1=X.endurance;o.st1=!!X.strained;sackLocks();empArmies(a.board);o.e2=X.endurance;ids.forEach(i=>take(a,i));return o;};
  let o=run("Town",[]);chk("Sack: Blocked and Strained once, free to act after",o.bl&&o.st&&!o.held&&o.fail&&o.tm===1&&o.again,JSON.stringify(o));
  chk("Sack: no Endurance that Rest, Strained gone, Endurance the next",o.e1===0&&!o.st1&&o.e2>0,o.e1+" then "+o.e2);
  o=run("Village",[]);chk("Sack of a Village: Destroyed, no Sack Timer",o.gone&&o.tm===0&&o.bl&&o.st,JSON.stringify(o));
  const has=(n,re)=>DATA.records[n]&&re.test(DATA.records[n].innate_raw||"");
  if(has("Royal Pavilion",/Immune Strained/)){o=run("Town",["Royal Pavilion"]);chk("Royal Pavilion: Sack only gives Blocked, Endurance regained",o.bl&&!o.st&&o.e1>0,JSON.stringify(o));}
  if(has("Baggage Train",/Immune Blocked/)){o=run("Town",["Baggage Train"]);chk("Baggage Train: Sack only gives Strained",!o.bl&&o.st&&!o.fail&&o.e1===0,JSON.stringify(o));}
  Object.assign(c.board,JSON.parse(kb));T.length=0;JSON.parse(kt).forEach(t=>T.push(t));a.board.armies=[];a.board.treasury=tr;reindex();}
 // Garrisons (Dec 23 2026): grow by their Settlement's Muster Limit up to the Garrison value, not while besieged; equipped as Armies are
 if((DATA.rulesConst||{}).GARRISON_GROWS){const s=a.board.settlements[0],t0=s.tier,g=garrisonOf(a,s.id),n0=g.count,Z=DATA.settlements;s.tier="City";const G=()=>garrisonOf(a,s.id),lim=+Z.City.muster_limit,L=[];
  const m0=Z.City.muster_limit,gv=+Z.City.garrison;
  if(musterFull()){G().count=3;garrisonTick(a);chk("Garrison returns to its Garrison value each turn",G().count===gv,G().count+" / "+gv);}
  else{Z.City.muster_limit=10;G().count=0;for(let i=0;i<4;i++){garrisonTick(a);L.push(G().count);}chk("Garrison grows by the Muster Limit up to its Garrison value",L.join()===[10,20,30,40].map(n=>Math.min(n,gv)).join(),L.join());}
  G().count=2;const T=realmTimers();T.push({type:"Siege Timer",kind:"siege",tp:a.id,sid:s.id,by:b.id,n:3});garrisonTick(a);chk("a besieged Garrison doesn't grow",G().count===2,G().count);T[T.length-1].n=0;garrisonTick(a);chk("nor on the turn its Siege Timer reaches 0",G().count===2,G().count);T.pop();
  s.tier="Village";garrisonTick(a);G().count=5;Z.City.muster_limit=m0;s.tier=t0;G().count=n0;
  const I=["Coliseum","Advanced Blast Furnace","Court Armoury"].map(n=>give(a,n)),k=(()=>{aiOutfit(a);return aiKit(a);})(),q=G();
  chk("AI Garrison uses the seat's best Retinue and equipment",q.retinue===k.retinue&&q.weapon===k.weapon&&q.armor===k.armor&&(q.shield||"None")===(k.shield||"None")&&q.retinue!=="Levy"&&q.armor!=="Cloth",[q.retinue,q.weapon,q.armor,q.shield].join(" / "));
  if(DATA.rulesConst.ONE_RETINUE){const A0=a.board.armies;a.board.armies=[1,2].map(i=>({id:900+i,label:"",retinue:"Levy",count:25,endurance:3,fatigue:0,weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None"}));aiOutfit(a);
   const R1=a.board.armies.map(x=>x.retinue).concat(garrisonsOf(a).map(x=>x.retinue));chk("all Armies and Garrisons share one Retinue type",new Set(R1).size===1&&R1[0]===k.retinue,R1.join(", "));
   Object.assign(a.board.armies[0],{weapon:"Halberd",armor:"Cuirass",shield:"None",ranged:"None"});shareKit(a.board,a.board.armies[0]);const K1=a.board.armies.concat(garrisonsOf(a)).map(x=>[x.weapon,x.armor,x.shield].join("/"));
   chk("all Armies and Garrisons share the same equipment",K1.length>2&&K1.every(x=>x==="Halberd/Cuirass/None"),K1.join(" ; "));
   const ro=musterOpts(a).filter(o=>o.v.startsWith("n:"));chk("Raise offers the shared Retinue type only",ro.length>0&&ro.every(o=>o.v.endsWith(":"+k.retinue)),ro.length+" options");a.board.armies=A0;}
  // Muster (Dec 24 2026): a Timer of 1 to a full Army; paused only while no Settlement free of a Siege has it in Reach
  if(musterFull()){const A0=a.board.armies,G0=a.board.treasury,S0=a.board.settlements,x={id:950,label:"M",retinue:oneRet(a.board),count:4,endurance:1,fatigue:0,weapon:"Farm Tools",ranged:"None",armor:"Cloth",shield:"None",sid:s.id};a.board.armies=[x];a.board.treasury=50000;const L2=[],C=(sub)=>({o:a,sub,log:m=>L2.push(m),flag:m=>L2.push("⚑ "+m)});
   chk("no Settlement has a Muster Limit",Object.values(DATA.settlements).every(z=>z.muster_limit==null));
   runMuster(C("r:950"));chk("Reinforce: Muster Timer 1, full Endurance at once",x.muster&&x.muster.t===1&&x.count===4&&x.endurance===endMax(x),JSON.stringify(x.muster)+" end "+x.endurance+" "+L2.join(" | "));
   chk("an Army already Mustering isn't offered again",!musterOpts(a).some(o=>o.v==="r:950"));
   x.count=2;musterTick(a);chk("... 25 Retinues when it ends, whatever it lost on the way",x.count===25&&!x.muster,x.count);
   x.count=4;runMuster(C("r:950"));a.board.settlements=[s];T.push({type:"Siege Timer",kind:"siege",tp:a.id,sid:s.id,by:b.id,n:3});musterTick(a);chk("... paused in a Settlement under Siege",x.count===4&&x.muster&&x.muster.t===1,x.count+" "+JSON.stringify(x.muster));
   T.pop();musterTick(a);chk("... and done the turn after the Siege ends",x.count===25,x.count);
   const n0=a.board.armies.length,ro=musterOpts(a).find(o=>o.v.startsWith("n:")&&!o.dis);runMuster(C(ro.v));const y=a.board.armies[n0];chk("Raise: 0 Retinues, then 25 next turn, in the shared equipment",y&&y.count===0&&y.muster.t===1&&y.weapon===garrisonGear(a.board).weapon&&(musterTick(a),y.count===25),y&&y.count);
   a.board.armies=A0;a.board.treasury=G0;a.board.settlements=S0;}
  // Equip step (Dec 24 2026): the kit is chosen in the Empire Phase; later the AI keeps it and a change by hand is flagged
  if(equipOn()){const ph=TB().phase,st0=D.started;D.started=true;TB().phase="empire";equipLock();const kit=()=>equipKit(a.board).join("|"),k0=kit();
   TB().phase="envoy";garrisonGear(a.board).weapon="Farm Tools";const k1=kit();aiOutfit(a);chk("the AI doesn't change equipment outside the Empire Phase",kit()===k1&&k1!==k0,k0+" / "+k1);
   chk("a change after the Equip step is flagged",setupOn()||!gameStarted()||/changed after the Equip step/.test(equipFlag(a.board)),equipFlag(a.board)+" setup "+setupOn()+" started "+gameStarted());
   TB().phase="empire";aiOutfit(a);chk("... and it does in the Empire Phase",kit()!==k1&&garrisonGear(a.board).weapon===aiKit(a).weapon,kit());chk("no flag in the Empire Phase",equipFlag(a.board)==="");chk("everyone's equipment is listed in the Empire Phase",atTable().every(p=>equipListHTML().includes(esc(p.name))));
   TB().phase=ph;D.started=st0;}
  I.forEach(i=>take(a,i));aiOutfit(a);}
 // a skipped action never Fails (Dec 23 2026: AI seats let it fail, Doubt +1 each)
 {const E={id:"C:test",owner:a,dom:"Prowess",council:true,net:1,out:"Passed"},c0=tCurW(a);c0.perform=c0.perform||{};c0.perform[E.id]={skip:1,ts:1};const pe=performEval(E);delete c0.perform[E.id];chk("a skipped action isn't Failed",pe&&pe.skip&&pe.out==="Passed",pe&&pe.out);}
 // Studium: free Sovereign effect
 id=give(a,"Studium Generale");const pt=PT(a);T_DOMS.forEach(dm=>{const n0=dbActive(a.board).filter(x=>x.tier==="Sovereign").length;pt.studiumEffects={[String(id)]:dm};reindex();
  const L=dbActive(a.board).filter(x=>x.tier==="Sovereign"&&x.dom===dm);chk("Studium gives the Sovereign "+dm+" effect",n0===0&&L.length===1&&!!L[0].free,L.map(x=>x.name).join());pt.studiumEffects={};});
 const dv=JSON.stringify(a.board.domains);chk("Studium leaves Domain values alone",JSON.stringify(a.board.domains)===dv);take(a,id);delete pt.studiumEffects;
 {const ni=+(((DATA.records.Chandlery.innate_raw||DATA.records.Chandlery.innate||"").split("; ").find(x=>x.startsWith("Influence +"))||"+0").split("+")[1]),ci=()=>[voteCap(a,"Cunning",false),voteCap(a,"Piety",false),influenceTotal(a.board)],c0=ci();id=give(a,"Chandlery");const c1=ci();take(a,id);
  if((DATA.records.Chandlery.innate_fx||[]).some(f=>f.k==="cap"))chk("Chandlery: Influence +"+ni+", Cunning Max Influence +1 only",c1[0]===c0[0]+1&&c1[1]===c0[1]&&c1[2]===c0[2]+ni,"Cunning cap, Piety cap, Influence "+c0+" → "+c1);}
 // Dec 25 2026: an action's Doubt is one hit per player: the "+1 more" of other Holdings joins it, and "All player actions that cause Doubt are increased by 1" counts once
 if(["Inquisitorial Palace","Unforgotten Shrine","Charnel House"].every(n=>DATA.records[n])){const ids=[give(a,"Inquisitorial Palace"),give(a,"Unforgotten Shrine"),give(a,"Charnel House")],own=(DATA.records["Inquisitorial Palace"].innate_raw.split("of yours makes other players gain Doubt, Gold +")[1]||"").split(" ")[0];
  const pty=a.board.domains.Piety;a.board.domains.Piety=10;const al=sameAlliance;sameAlliance=()=>false;const ph=effPair;effPair=(x,y)=>Object.assign({},ph(x,y),{household:false});[b,c,d].forEach(p=>{p.board.po=5;p.board.fd={turn:tTurn(),slots:[]};});const hit=[],G=gainDoubt,t=a.board.treasury;gainDoubt=function(q,n,x,by){const r=G.apply(this,arguments);if(q===b.board&&by)hit.push(r);return r;};
  const others=D.players.reduce((k,p)=>k+(p===a?0:srcMatch(p.board,"piety_extra_doubt").length+srcMatch(p.board,"doubt_all_plus").length),0),mine_=srcMatch(a.board,"piety_extra_doubt").length+srcMatch(a.board,"doubt_all_plus").length+srcMatch(a.board,"basilica_amp").length;
  try{resolveEnvoy({id:"ONEHIT",owner:a,dom:"Piety",council:false,votes:[],net:1,out:"Passed",done:true},{rec:{action:"Spread Truth",target:""}},"Passed");}finally{gainDoubt=G;sameAlliance=al;effPair=ph;a.board.domains.Piety=pty;}
  chk("Spread Truth with every Doubt bonus: one hit of 1 + each bonus once",hit.length===1&&hit[0]===1+others+mine_,hit.join("+")+" (bonuses "+(others+mine_)+")");
  if(own)chk("Inquisitorial Palace: Gold +"+own+" per player your action gives Doubt",a.board.treasury-t===3*+own,a.board.treasury-t);ids.forEach(i=>take(a,i));}
 // Inquisitorial Palace: Gold per instance of Doubt another player gains; Immune Doubt in and out of the Empire Phase
 if(DATA.records["Inquisitorial Palace"]&&/Whenever another player gains Doubt/.test(DATA.records["Inquisitorial Palace"].innate_raw||"")){id=give(a,"Inquisitorial Palace");
  const g=f=>{D.players.forEach(p=>{p.board.po=0;delete p.board.fd;});const t=[a,b,c,d].map(p=>p.board.treasury);f();return [a,b,c,d].map((p,i)=>p.board.treasury-t[i]).join();};
  let x=g(()=>{gainDoubt(b.board,3);gainDoubt(c.board,1);});const pg=+/gains Doubt \\+1 or more, Gold \\+(\\d+)/.exec(DATA.records["Inquisitorial Palace"].innate_raw)[1];
  chk("Inquisitorial Palace: +"+pg+" each time a rival gains Doubt",x===(2*pg)+",0,0,0",x);
  {const hs=["Workyard","Storehouse","Census Hall"].map(n=>give(b,n)),L=boardMetrics(b.board).doubtL,mods=poModRows(b.board).filter(r=>r.side==="doubt"&&r.n>0).length;D.players.forEach(p=>{p.board.po=0;delete p.board.fd;});
   const t0=a.board.treasury;empPO(b.board,[]);const got=a.board.treasury-t0;chk("Inquisitorial Palace: each Doubt Holding of a rival pays on its own",L.length>=3&&got===(L.length+mods)*pg,L.length+" Holdings + "+mods+" modifiers → "+got);hs.forEach(h=>take(b,h));D.players.forEach(p=>p.board.po=0);}
  x=g(()=>gainDoubt(a.board,2));chk("Inquisitorial Palace: its own Doubt is Immune and pays nothing",x==="0,0,0,0"&&a.board.po===0,x+" PO "+a.board.po);
  const cid=give(a,"Census Hall");const m1=boardMetrics(a.board).doubt||0;take(a,id);const m0=boardMetrics(a.board).doubt||0;take(a,cid);chk("Immune Doubt covers the holder's own Holdings",m1===0&&m0>0,m0+" → "+m1);D.players.forEach(p=>p.board.po=0);}
 // Settlement Upkeep (Dec 23 2026): each Settlement pays its tier's, Holdings and the Hamlet pay none, Infrastructure keeps its own
 {D.players.forEach(p=>{p.board.treasury=20000;p.board.po=0;});const B=a.board,W=()=>boardMetrics(B),sup=t=>+((DATA.settlements[t]||{}).upkeep)||0,want=(B.settlements||[]).filter(s=>!settUnbuilt(s)).reduce((t,s)=>t+sup(s.tier),0),m=W();
  chk("Settlement Upkeep: each Settlement pays its tier's",want>0&&m.winterSett===want,m.winterSett+" of "+want);chk("Holdings pay no Upkeep",withBoard(B,()=>S.placed.reduce((t,p)=>t+winterHoldUp(p),0))===0&&m.winterGross===want,m.winterGross+" with "+(B.placed||[]).length+" Holdings");chk("tax is twice the Upkeep, tier by tier",Object.values(DATA.settlements).every(s=>(+s.tax_income||0)===2*(+s.upkeep||0)));
  chk("Settle and Expand cost the new tier's Upkeep",buildCostOf(a,"Settle","")===sup("Village"));
  const q=give(a,"Quarry"),m2=W();chk("Quarry: Upkeep -2000 comes off the Winter bill",m.winterUp-m2.winterUp===Math.min(2000,m.winterUp),m.winterUp+" → "+m2.winterUp);take(a,q);
  const I=Object.keys(INFRA||{}).find(n=>winterInfraUp(n)>0&&!(B.infra||{})[n]&&!noUpkeepTiers()[INFRA[n].tier]&&!(INFRA[n].atoms||[]).some(x=>x.cat==="dues"));
  if(I){const o=Object.assign({},B.infra);B.infra=Object.assign({},o,{[I]:1});const m3=W();chk("Infrastructure keeps its Upkeep",m3.winterGross-m.winterGross===winterInfraUp(I),I+" "+(m3.winterGross-m.winterGross));
   B.infra=o;B.treasury=20000;}}
 // Infrastructure per Settlement (Dec 24 2026, RPG): build cost and Winter Upkeep for each built Settlement but the Hamlet, the effect once; a Wonder's once
 if(RC.INFRA_PER_SETTLEMENT){const B=a.board,sv=B.settlements,inf=B.infra,won=B.wonders,st=(id,tier,x)=>Object.assign({id,tier,name:id},x||{}),I=Object.keys(INFRA).find(n=>winterInfraUp(n,{settlements:[]})>0&&!withBoard(B,()=>noUpkeepTiers()[INFRA[n].tier])&&(INFRA[n].atoms||[]).some(x=>x.cat==="faith"))||Object.keys(INFRA).find(n=>INFRA[n].upkeep>0),W=Object.keys(WON)[0];
  const see=()=>{const m=boardMetrics(B);return [buildCostOf(a,"Improve","i:"+I),m.winterGross-m.winterSett,m.faith,buildCostOf(a,"Improve","w:"+W)];};B.infra={[I]:1};B.wonders={};
  B.settlements=[st("x1","Town"),st("x0","Hamlet")];const one=see();B.settlements=[st("x1","Town"),st("x0","Hamlet"),st("x2","Village"),st("x3","Village"),st("x4","Village",{bt:1})];const three=see();
  chk("Infrastructure costs its tier's gold per Settlement: a Hamlet and one being built don't count",one[0]===DATA.infraTierCost[INFRA[I].tier]&&three[0]===3*one[0],I+" "+one[0]+" → "+three[0]);
  chk("Infrastructure Winter Upkeep per Settlement",one[1]===INFRA[I].upkeep&&three[1]===3*one[1],one[1]+" → "+three[1]);chk("Infrastructure's effect counts once",one[2]===three[2],"Faith "+one[2]+" → "+three[2]);chk("a Wonder's cost is paid once",one[3]===three[3]&&one[3]===DATA.infraTierCost.Wondrous,one[3]);
  B.settlements=sv;B.infra=inf;B.wonders=won;}
 // Master Conspirator (Dec 24 2026): Cunning actions for any of one non-Cunning Edict's actions, never a Works action; Max Influence +1 on every Domain
 {const B=a.board,sv=JSON.stringify([B.domains||{},B.instUsed||{},B.instEnv||{}]),pl0=B.placed;B.placed=[];B.domains=Object.assign({},B.domains,{Cunning:EST,Piety:0,Prowess:0,Industry:0});const cp=()=>["Cunning","Piety","Industry"].map(d=>voteCap(a,d,false)),c0=cp();B.domains.Cunning=SOV;const c1=cp();
  chk("Sovereign Cunning: Max Influence +1 on every Domain",c1.every((x,i)=>x===c0[i]+1),"Cunning, Piety, Industry "+c0+" → "+c1);
  const E=(id,o)=>Object.assign({id,owner:a,dom:"Industry",out:"Passed"},o||{}),cun=e=>pfActs(e).some(x=>actDom(x,e)==="Cunning"),A1=E("mc1"),A2=E("mc1#2",{slot:2,slots:2,base:A1}),B1=E("mc2");delete B.instUsed;delete B.instEnv;
  chk("Master Conspirator: Cunning actions for a passed Industry Edict",cun(A1)&&cun(A2)&&!cun(E("mc3",{out:"Failed"})));chk("Master Conspirator: not in place of a Works action",!cun(E("mc4",{council:true})));
  const f=insteadFx(A1)[0];B.instUsed={[f.src]:tTurn()};B.instEnv={[f.src]:envRoot(A1)};chk("Master Conspirator: each action of one Edict, not a second Edict",!instSpent(a,f,A1)&&!instSpent(a,f,A2)&&instSpent(a,f,B1));
  B.domains.Cunning=EST;chk("Master Conspirator needs Sovereign Cunning",!cun(A1));const j=JSON.parse(sv);B.domains=j[0];B.instUsed=j[1];B.instEnv=j[2];B.placed=pl0;}
 // Foster Rebellion (Dec 24 2026): the Board Game's gives the target Doubt +3; Eternal Sepulchre: Gold +200 per Faith
 if(!banOpt("bandits")){const q=b.board,p0=q.po,A=DATA.actions["Foster Rebellion"];q.po=0;delete q.fd;let got=0;const run=AA["Foster Rebellion"].run;run({o:a,q:b,out:"Passed",sub:"",doubt:(p,n)=>{got+=sameP(p,b)?n:99;},flag:()=>{},log:()=>{}});chk("Foster Rebellion: Doubt +3 to the target, Sovereign Cunning",got===3&&A.requires==="Sovereign Cunning"&&A.domain==="Cunning",got+" "+A.requires);q.po=p0;}
 {id=give(a,"Exalted Basilica");D.players.forEach(p=>{p.board.po=0;});const t0=a.board.treasury;fdGold(a.board,"faith",3);chk("Eternal Sepulchre: Gold +200 per Faith",a.board.treasury-t0===600,a.board.treasury-t0);take(a,id);}
 // Insolvency (Dec 24 2026): a Treasury below 0 at the end of the Season step sets Public Order to its minimum, past Sovereign Piety's floor; the Public Order step then brings the floor back
 {const B=a.board,o={t:B.treasury,po:B.po,pie:JSON.stringify(B.domains||{}),n:(B.armies||[]).length,up:B.upYr,ar:B.armies};
  B.po=4;B.treasury=0;insolvencyCheck(a);chk("a Treasury of 0 isn't Insolvent",B.po===4);
  B.treasury=-1;insolvencyCheck(a);chk("Insolvent: Public Order is set to "+PO_MIN,B.po===PO_MIN);
  const pf=globalThis.poFloor;globalThis.poFloor=()=>({below:0,to:0,src:"test"});B.po=6;B.treasury=-1;insolvencyCheck(a);chk("Insolvent: also past a Public Order floor",B.po===PO_MIN);chk("the Public Order step brings the floor back",applyPOFloor(B,B.po)===0);globalThis.poFloor=pf;
  delete B.upYr;const c0=Object.keys(mapState().camps||{}).length,arm=B.armies=[{id:91,label:"T",retinue:Object.keys(EQ.retinues)[0],count:5}];uprisingCheck();
  chk("Insolvent: Rebellious follows in the next step",B.upYr===(+D.yearsGone||0)&&(banOpt("bandits")||B.armies.length===arm.length-1||(B.armies||[]).length===0));
  B.armies=o.ar;B.treasury=o.t;B.po=o.po;if(o.up==null)delete B.upYr;else B.upYr=o.up;B.duress={};}
 // Black Hold (Dec 23 2026): each Winter, the closest Settlement of each bordering player (Reach overlapping: c, or only Adjacent: d); it needn't be in the holder's Reach itself
 {const sv=[a,b,c,d].map(p=>p.board.settlements),fn={T:reachOwners,H:settHex,S:curSeason,M:mapState},V=(id,tier)=>({id,tier,name:id}),B0=BST().dest;BST().dest={};
  const at={h0:"10,10",c1:"10,15",c2:"10,12",c3:"10,13",d1:"10,13",d2:"13,10",b1:"30,30"},I=(...L)=>new Set(L.map(p=>String(p.id))),T_={"10,10":I(a),"10,11":I(a,c),"10,12":I(c),"10,13":I(c,d),"11,11":I(a),"13,10":I(d),"30,30":I(b)};T_[hexNb("11,11").find(k=>!T_[k])]=I(d);a.board.settlements=[V("h0","City")];b.board.settlements=[V("b1","City")];c.board.settlements=[V("c1","City"),V("c2","Village"),V("c3","Town")];d.board.settlements=[V("d1","Village"),V("d2","Town")];
  const G=mapState();globalThis.mapState=()=>Object.assign({},G,{grid:G.grid||1});globalThis.reachOwners=()=>T_;globalThis.settHex=(p,s)=>at[s.id]||null;globalThis.curSeason=()=>"Winter";
  const id=give(a,"Black Hold"),L=banditSkims().filter(x=>/\\(Black Hold\\)$/.test(x.what)),ks=L.map(x=>x.key.split(":")[1]).sort().join(),dt=(x,y)=>hexDist(hk(at[x]),hk(at[y])),wantD=dt("h0","d1")<dt("h0","d2")?"d1":"d2";
  chk("Black Hold: the closest Settlement of each bordering player, once",ks==="c2,"+wantD&&L.every(x=>String(x.by)===String(a.id)),ks+" for "+L.reduce((t,x)=>t+x.amt,0));
  chk("Black Hold: only that Settlement's tax is lost",winterTax(c.board).destab===(+DATA.settlements.Village.tax_income)&&winterTax(b.board).destab===0,winterTax(c.board).destab);
  take(a,id);globalThis.reachOwners=fn.T;globalThis.settHex=fn.H;globalThis.curSeason=fn.S;globalThis.mapState=fn.M;[a,b,c,d].forEach((p,i)=>p.board.settlements=sv[i]);BST().dest=B0;}
 // Public Order -10 (Dec 23 2026): with Bandits an Uprising (a camp, no Army cost), without them an Insurrection (one Army paid for or Disbanded)
 {const B=a.board,sv={po:B.po,up:B.upYr,ups:B.uprising,ar:B.armies,t:B.treasury},M=mapState(),pi=globalThis.poImmune,sp=globalThis.spawnOrPlace;let camps=0;globalThis.poImmune=()=>false;globalThis.spawnOrPlace=(p,n,w)=>{if(sameP(p,a))camps++;return true;};
  D.players.forEach(p=>{if(!sameP(p,a))p.board.po=0;});B.po=PO_MIN;delete B.upYr;B.treasury=0;B.armies=[{id:991,ret:"Levy",count:10,label:"Test"}];uprisingCheck();const n1=B.armies.length,c1=camps;uprisingCheck();
  if(banOpt("bandits"))chk("Uprising: one camp, no Force lost, once a Year",c1===1&&n1===1&&B.treasury===0&&camps===1,"camps "+camps+" Forces "+n1);
  else chk("Insurrection: a Force that can't be paid for is Disbanded, no camp",c1===0&&n1===0,"camps "+c1+" Forces "+n1);
  globalThis.poImmune=pi;globalThis.spawnOrPlace=sp;B.po=sv.po;B.armies=sv.ar;B.treasury=sv.t;if(sv.up===undefined)delete B.upYr;else B.upYr=sv.up;if(sv.ups===undefined)delete B.uprising;else B.uprising=sv.ups;D.players.forEach(p=>{p.board.po=0;});}
 // the Era's free Build or Repair action (Dec 23 2026): one of the two, once each Empire Phase; Repair costs no gold
 {const tp=globalThis.tPhase,ce=globalThis.currentEra,ca=globalThis.canAct,era="Zenith",pt=PT(a),ha=JSON.stringify(pt.holdingActs||{});globalThis.tPhase=()=>"empire";globalThis.currentEra=()=>era;globalThis.canAct=()=>true;
  const offer=()=>standingPhaseActions(a).find(z=>z.tag==="Era"),z=offer();chk("the Era offers a Build or a Repair action",!!z&&pfActs(z.env).slice().sort().join()==="Build,Repair",z?z.label:"no offer");
  if(z){const i=give(a,"Courtyard"),q=a.board.placed.find(x=>x.id===i);q.dmg=REPAIR_T;const t0=a.board.treasury;PF[z.id]={action:"Improve",target:"",sub:""};DO.standingPerform({dataset:{who:String(a.id),env:z.id}});chk("the Era's action can't Improve",!!offer());
   const form=pfForm(z.env,null,"empire");chk("the form offers both",form.includes("Build")&&form.includes("Repair"));
   PF[z.id]={action:"Repair",target:"",sub:"h:"+i};DO.standingPerform({dataset:{who:String(a.id),env:z.id}});chk("the Era's action Repairs a Damaged Holding for no gold",q.rep===1&&q.dmg===REPAIR_T&&a.board.treasury===t0,"dmg "+q.dmg+" rep "+q.rep);chk("once each Empire Phase",!offer());take(a,i);}
  pt.holdingActs=JSON.parse(ha);globalThis.tPhase=tp;globalThis.currentEra=ce;globalThis.canAct=ca;}
 // Moot Hill (Dec 23 2026): the effects of its 13 Holdings, each against the board
 if(DATA.records["Moot Hill"]&&!DATA.records["Moot Hill"].deprecated){D.players.forEach(p=>{p.board.treasury=20000;p.board.po=0;delete p.board.fd;});
  const T=f=>{const t=[a,b,c,d].map(p=>p.board.treasury);f();return [a,b,c,d].map((p,i)=>p.board.treasury-t[i]).join();},U=()=>withBoard(a.board,()=>armyUnlocks(computeEarned(new Set(Object.keys(PC))).earned));
  const has=(n,re)=>{const i=give(a,n),y=re.test(JSON.stringify([...(U().retinues||U().ret||[])])),z=re.test(JSON.stringify(ARMYSRC[n]||{}));take(a,i);return y||z;};
  id=give(a,"Condotta House");let x=T(()=>extortGold({b:c.board},{b:a.board},1000,"test"));chk("Condotta House: Gold +1000 on an Extort of 1000",x==="2000,0,-1000,0",x);x=T(()=>extortGold({b:c.board},{b:a.board},500,"test"));chk("Condotta House: nothing on an Extort of 500",x==="500,0,-500,0",x);
  take(a,id);id=give(a,"Prince-Bishopric");x=T(()=>fdGold(a.board,"faith",3));chk("Prince-Bishopric: Gold +100 per Faith gained",x==="300,0,0,0",x);take(a,id);
  id=give(a,"Pardoner's Hall");x=T(()=>{gainDoubt(b.board,3);gainDoubt(c.board,1);gainDoubt(a.board,2);});chk("Pardoner's Hall: Gold +200 each time another player gains Doubt",x==="400,0,0,0",x);take(a,id);
  id=give(a,"Star Chamber");let i2=give(a,"Courier Network");x=courierSources(a).map(z=>z.src+" "+z.n).sort().join();chk("Star Chamber Authority -2 and Courier Network -1 are separate uses",x==="Courier Network 1,Star Chamber 2",x);take(a,i2);take(a,id);
  id=give(a,"Shire Hall");const bo=globalThis.bordersOf;globalThis.bordersOf=p=>sameP(p,a)?[b]:[];const E={};x=[supCut(E,b,3),supCut(E,c,3)].join();chk("Shire Hall: a bordering player's Support counts 1 less",x==="2,3",x);
  i2=give(a,"Tenebrous Oubliette");x=supCut({},b,5);chk("Shire Hall and Tenebrous Oubliette add up",x===2,x);take(a,i2);globalThis.bordersOf=bo;take(a,id);
  id=give(a,"Vehmic Court");x=srcMatch(a.board,"ep_lower").map(z=>z.m.slice(1,4).join(" ")).join();chk("Vehmic Court: lower Prowess gains Doubt +2",x==="Prowess Doubt 2",x);chk("Vehmic Court: Doubt from actions targeting you -1",srcMatch(a.board,"doubt_target_minus").length===1);take(a,id);
  id=give(a,"Relic Market");chk("Relic Market: Extort 5000 in Spring",srcMatch(a.board,"extort_slot").some(z=>+z.m[1]===5000));take(a,id);
  id=give(a,"War Hall");chk("War Hall: Faith +2 while at War",srcMatch(a.board,"faith_war").some(z=>+z.m[1]===2));take(a,id);chk("War Hall unlocks Cast Equipment",has("War Hall",/tier:Cast/));
  chk("Condotta House unlocks Sellswords, Prince-Bishopric Men-at-Arms",has("Condotta House",/Marines/)&&has("Prince-Bishopric",/Sergeant/));}
 D.players.forEach(p=>p.board.treasury=10000);
})()`);
// ---- played tests: from the turn Edicts start, replay each Court Phase ----
r(`globalThis.CF=Object.keys(DATA.records).find(n=>!DATA.records[n].deprecated&&(DATA.records[n].innate_fx||[]).some(f=>f.k==="condFail"&&f.dom==="Piety"));globalThis.LOG8={lock:0,brk:0,brkL:[],decl:0,studAI:0,cond:0,sen:0,tally:0,tallyBad:0,pup:0,dock:0};
globalThis.replay8=()=>{const P=D.players,R=tSim();if(!R||R.ph!=="envoy")return;const pl=R.plan.filter(E=>!E.council&&!E.retry);if(!pl.length)return;
 const main=E=>tSim().envoys.find(x=>x.id===E.id),vc=voteCap,ip=inflPool;
 const E=pl.find(x=>x.dom==="Piety");
 if(E&&E.owner.board.settlements.length){const save=P.map(p=>JSON.stringify(tCur(p).votes||{})),o=E.owner,foe=P.find(p=>!sameP(p,o)&&!srcHas(p.board,"tally_votes")&&!opposeBlock(p,E)&&!((main(E)||{}).votes||[]).some(v=>v.silenced&&sameP(v.who,p)));if(!foe)return;
  const had=(o.board.placed||[]).filter(x=>x.name===CF);o.board.placed=o.board.placed.filter(x=>!had.includes(x));reindex();
  voteCap=()=>60;inflPool=()=>60;P.forEach(p=>{tCurW(p).votes=tCurW(p).votes||{};});tCurW(foe).votes[E.id]={a:"O",x:50,ts:1};
  const o1=(main(E)||{}).out,id=give(o,CF),o2=(main(E)||{}).out;take(o,id);
  P.forEach((p,i)=>{tCurW(p).votes=JSON.parse(save[i]);});voteCap=vc;inflPool=ip;
  if(!LOG8.cond++)chk(CF+": 50 Opposed on a Piety Edict",o1==="Condemned"&&o2==="Failed",o1+" → "+o2);else if(!(o1==="Condemned"&&o2==="Failed"))chk(CF+" repeat",false,o1+" → "+o2);
  const pt=PT(foe),s0=pt.senateChoice;pt.senateChoice={turn:tTurn(),envoy:E.id,out:"Condemned",src:"Senate Hall"};const s1=(main(E)||{}).out,i2=give(o,CF),s2=(main(E)||{}).out;take(o,i2);if(s0)pt.senateChoice=s0;else delete pt.senateChoice;
  if(!LOG8.sen++)chk(CF+": Senate Hall Condemns a Piety Edict",s1==="Condemned"&&s2==="Failed",s1+" → "+s2);
  o.board.placed.push(...had);reindex();}
 // Aristocratic Court directed vote
 {const E2=pl[0],o=E2.owner,q=P.find(p=>!sameP(p,o)&&!srcHas(p.board,"tally_votes")&&!opposeBlock(p,E2)),h=P.find(p=>!sameP(p,o)&&!sameP(p,q));if(q&&h&&!R.plan.some(E=>E.fixed)){
  voteCap=()=>60;inflPool=()=>60;const pt=PT(h),p0=pt.puppet;const n0=main(E2).net;pt.puppet={turn:tTurn(),L:[{envoy:E2.id,target:String(q.id),a:"O",src:"AC"}]};const n1=main(E2).net;pt.puppet.L[0].a="S";const n2=main(E2).net;
  if(p0)pt.puppet=p0;else delete pt.puppet;voteCap=vc;inflPool=ip;if(!LOG8.pup++)chk("Aristocratic Court: 1 Influence Opposes / Supports",n1===n0-1&&n2===n0+1,[n0,n1,n2].join(" "));else if(!(n1===n0-1&&n2===n0+1)){pt.puppet={turn:tTurn(),L:[{envoy:E2.id,target:String(q.id),a:"S",src:"AC"}]};voteCap=()=>60;inflPool=()=>60;const m=main(E2),nt=(m.notes||[]).filter(x=>/^AC|Support 1 counts/.test(x)).join("; "),vt=m.votes.filter(v=>v.puppet).map(v=>v.a+v.x+" counts "+v.eff).join();if(p0)pt.puppet=p0;else delete pt.puppet;voteCap=vc;inflPool=ip;OK.push("NOTE Court vote "+[n0,n1,n2].join(" ")+": "+nt+" | "+vt);};}}
 // Execution Dock: the first Oppose of the phase counts 1 more, the second doesn't; Jester's Court on the other side cancels it. Chandlery: Cunning Max Influence
 if((DATA.records["Execution Dock"].innate_fx||[]).some(f=>f.k==="oppUp")&&!R.plan.some(E=>E.fixed)){const h=P.find(p=>!srcHas(p.board,"tally_votes")&&pl.filter(E=>!sameP(E.owner,p)&&!opposeBlock(p,E)).length>1),
  L=h?pl.filter(E=>!sameP(E.owner,h)&&!opposeBlock(h,E)):[];if(h&&!srcHas(h.board,"alwaysAbstain")&&!(h.board.placed||[]).some(x=>x.name==="Execution Dock")){
  const save=P.map(p=>JSON.stringify(tCur(p).votes||{}));voteCap=()=>60;inflPool=()=>60;P.forEach(p=>{tCurW(p).votes=Object.fromEntries(R.plan.map(E=>[E.id,{a:"A",x:0,ts:1}]));});
  L.slice(0,2).forEach(E=>tCurW(h).votes[E.id]={a:"O",x:2,ts:1});const ef=()=>L.slice(0,2).map(E=>((main(E)||{votes:[]}).votes.find(v=>sameP(v.who,h)&&!v.puppet)||{}).eff),order=main(L[0])&&tSim().envoys.filter(E=>L.slice(0,2).some(z=>z.id===E.id)).map(E=>E.id);
  const e0=ef(),id=give(h,"Execution Dock"),e1=ef(),jid=give(L[0].owner,"Jester's Court"),e2=ef();take(L[0].owner,jid);take(h,id);
  P.forEach((p,i)=>{tCurW(p).votes=JSON.parse(save[i]);});voteCap=vc;inflPool=ip;
  const gain=e1.map((x,i)=>x-e0[i]),ok=gain[0]+gain[1]===1&&gain[order.indexOf(L[0].id)===0?0:1]===1;if(e0.every(x=>x===2)&&(!LOG8.dock++||!ok))chk("Execution Dock: only the first Oppose counts 1 more",ok,e0+" → "+e1+", facing Jester's Court "+e2);}}
 // Whispering Undercroft: votes in the Tally Phase; locked declarations kept
 P.filter(tallyVoter).forEach(p=>R.envoys.forEach(E=>(E.votes||[]).forEach(v=>{if(sameP(v.who,p)&&!v.self&&!v.puppet&&!E.council&&!E.retry){LOG8.tally++;if(!v.tally&&!v.auto)LOG8.tallyBad++;}})));
};
globalThis.locks=()=>{D.players.forEach(p=>{const pf=tCur(p).perform||{};Object.keys(pf).forEach(id=>{const x=pf[id];if(!x.whisperLock)return;const k=tTurn()+"|"+id,s=[x.action,x.target||"",x.sub||"",x.place||""].join("/");LOCK[k]=LOCK[k]||s;if(LOCK[k]!==s&&!SEENB[k]){SEENB[k]=1;LOG8.brk++;LOG8.brkL.push(LOCK[k]+" → "+s);}});});
 D.players.forEach(p=>{const L=Object.values(PT(p).studiumEffects||{});if(L.length)LOG8.studAI=1;});};
globalThis.LOCK={};globalThis.SEENB={};
{const _p=tSetPhase;tSetPhase=function(ph){try{if(tPhase()==="envoy")replay8();locks();}catch(e){chk("replay error",false,e.stack.slice(0,300));}return _p.apply(this,arguments);};}
{const _s=save;save=function(){try{locks();}catch(e){}return _s.apply(this,arguments);};}
give(D.players[0],"Whispering Undercroft");give(D.players[1],"Studium Generale");D.players.forEach(p=>{p.board.domains.Piety=Math.max(4,p.board.domains.Piety||0);});`);
const T0=Date.now();for(let t=0;t<18&&Date.now()-T0<75000;t++)await w.SIM.playTurn();
r(`chk("Undercroft votes in the Tally Phase",LOG8.tally>0&&!LOG8.tallyBad,LOG8.tally+" votes, "+LOG8.tallyBad+" early");
const nL=Object.keys(LOCK).length,used=D.players.length;chk("Undercroft: declared actions stay locked",nL>0&&!LOG8.brk,nL+" locked, "+LOG8.brk+" changed "+LOG8.brkL.slice(0,3).join(" ; "));
chk("Studium: AI seat takes an effect",!!LOG8.studAI);chk("Piety Edicts replayed",LOG8.cond>0,LOG8.cond);globalThis.LK=Object.values(LOCK);`);
console.log("seed",seed,"turn",r("tTurn()"));console.log(r("OK.join('\\n')"));console.log("locked:",r("LK.slice(0,8).join(' | ')"));
})().catch(e=>console.log("ERR",e.stack));
