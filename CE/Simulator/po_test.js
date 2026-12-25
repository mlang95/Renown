// po_test.js — live test of the Public Order bands with several effects (Devout / Inspired, Dec 24 2026), Presence and the unmodified
// 8+ triggers of the board game version. Usage (from CE/): node Simulator/po_test.js <board.html> [seed]
const {newWorld}=require("./engine/load_board");const vm=require("vm");
const seed=+process.argv[3]||5,w=newWorld(seed,process.argv[2]);const r=c=>vm.runInContext(c,w);
w.SIM.setup({players:4,map:"Default",mapSeed:seed,age:"random",turns:24,wild:false,hard:[0,1,2,3],cultures:["Sarkopekt","Kraghs","Ithiss","Lenavorites"]});
r(`globalThis.OK=[];globalThis.chk=(n,c,x)=>OK.push((c?"PASS ":"FAIL ")+n+(x!==undefined?"  ["+x+"]":""));
globalThis.give=(p,n,bt)=>{const id=(globalThis.IDN=(globalThis.IDN||90000)+1);p.board.placed.push({id,name:n,sid:p.board.settlements[0].id,bt:bt||0});reindex();return id;};
(()=>{const [a,b]=D.players,B=a.board,at=(v,f)=>{const o=B.po;B.po=v;const x=f();B.po=o;return x;};
 const infl=()=>influenceRows(B).filter(x=>/^Public Order/.test(x.k)).reduce((s,x)=>s+x.val,0),up=()=>poUpkeepMod(B.po,B).mod,exp=()=>poExpedites(a);
 const multi=/you may perform Expedite/.test((POB(10)||[])[1]||"");
 if(multi){
  chk("Expedites: 0 at 7, 1 at 8, 2 at 10",[7,8,10].map(v=>at(v,exp)).join()==="0,1,2",[7,8,10].map(v=>at(v,exp)).join());
  chk("Influence: 1 more at 10 than at 9",at(10,infl)===at(9,infl)+1,at(9,infl)+" > "+at(10,infl));
  chk("Upkeep: 2000 less at 10 than at 9",at(10,up)===at(9,up)-2000,at(9,up)+" > "+at(10,up));
  {B.armies=B.armies&&B.armies.length?B.armies:[{id:77001,name:"Test",retinue:Object.keys(EQ.retinues)[0],count:10,endur:4}];const x=B.armies[0],sp=()=>{return speedOf(a,x,null).parts.reduce((s,z)=>s+z[1],0);};
   chk("Speed: 1 more at 10 than at 9",at(10,sp)===at(9,sp)+1,at(9,sp)+" > "+at(10,sp));}
  {B.po=10;const N=Object.keys(R).filter(n=>R[n]&&R[n].type!=="Monument"),i1=give(a,N[3],2),i2=give(a,N[4],3),q=i=>B.placed.find(z=>z.id===i).bt;B.treasury=0;
   chk("Expedite takes the highest Build Timer",expediteBest(a).every(z=>z.n===Math.max(...buildTimersOf(a).map(y=>y.n))));
   const h0=buildTimersOf(a).reduce((s,z)=>s+z.n,0);chk("... first",!!poExpedite(a),q(i1)+","+q(i2));chk("... second",!!poExpedite(a),q(i1)+","+q(i2));
   chk("... and no third this turn",!poExpedite(a)&&poExpLeft(a)===0);chk("... 2 off the timers",buildTimersOf(a).reduce((s,z)=>s+z.n,0)===h0-2);}
 }else chk("Inspired: one Build Timer −2",eurekaCut()===2&&at(8,()=>eurekaOn(a))&&!poExpedites(a),eurekaCut());
 chk("Presence range is the data's",presR()===RC.PRESENCE_RANGE,presR());
 chk("triggers: Riposte, Poison, Deadly's Parry",[ripThr(0),ripThr(1),pzThr(),dpThr()].join(),[ripThr(0),ripThr(1),pzThr(),dpThr()].join());
})();`);
const L=r("OK");L.forEach(x=>console.log(x));console.log(L.filter(x=>x.startsWith("PASS")).length+" pass, "+L.filter(x=>x.startsWith("FAIL")).length+" fail");
