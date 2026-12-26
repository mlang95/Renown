// teach_test.js — replays the Teaching Guide's first Year in the board's own rules: each turn's Season gold, each Holding's price and Build Timer.
// Usage: python references/teach_year.py --json year.json ; node Simulator/teach_test.js <board.html> year.json
const {newWorld}=require("./engine/load_board");const vm=require("vm"),fs=require("fs");
const w=newWorld(1,process.argv[2]),Y=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));w.YEAR=Y;const r=c=>vm.runInContext(c,w);
w.SIM.setup({players:4,map:"Default",mapSeed:1,age:"Age of Plenty",cultures:["Trusteki","Kraghs","Ithiss","Lenavorites"],turns:4,wild:false,hard:[0,1,2,3]});
r(`(()=>{globalThis.OK=[];const chk=(n,got,want)=>OK.push((String(got)===String(want)?"PASS ":"FAIL ")+n+": "+got+(String(got)===String(want)?"":" (guide says "+want+")"));
 const p=D.players[0],b=p.board,sid=t=>(b.settlements.find(s=>s.tier===t)||{}).id;
 chk("starting gold",b.treasury,YEAR.start);chk("Industry at the start",b.domains.Industry,3);
 YEAR.prices.forEach(([n,c,t])=>chk(n+": price, Build Timer",buildCostOf(p,"Build","b:"+n)+", "+pursuitBaseTime(n),c+", "+t));
 chk("Settle: price, Build Timer",buildCostOf(p,"Settle","")+", "+settBaseTime("Village"),YEAR.village.join(", "));
 YEAR.turns.forEach(t=>{b.placed=t.active.map(([n,k],i)=>({id:9000+i,name:n,sid:sid(k),bt:0}));
  t.active.forEach(([n,k])=>{if(sid(k)==null)OK.push("FAIL no "+k);if(!R[n])OK.push("FAIL no Holding "+n);});
  b.armies=t.armies?[{id:777,label:"T",retinue:Object.keys(EQ.retinues)[0],count:10}]:[];
  b.settlements=b.settlements.filter(s=>s.id!==888);if(t.village)b.settlements.push({id:888,tier:"Village",name:"V",bt:1});
  D.season=t.season;TB().turn=t.turn;reindex();if(t.raise!=null)chk("turn "+t.turn+" Raise costs",raiseCost(b,Object.keys(EQ.retinues)[0]),t.raise);const x=seasonNet(b,t.season);
  chk("turn "+t.turn+" "+t.season+" pays",Math.round(x.net),t.net);});})()`);
r("OK").forEach(x=>console.log(x));process.exit(r("OK").some(x=>/^FAIL/.test(x))?1:0);
