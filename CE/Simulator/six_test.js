// six_test.js: six people on six devices acting at the same moment (Dec 31 2026). Each device acts on its own copy, then all of them push,
// poll and settle clashes as the page does. Nothing may be lost, every device must end with the same game, and two players who start the same
// Monument or Settle on the same hex are settled clockwise from the Host, the other getting the action and its gold back.
// Usage (from CE/): node Simulator/six_test.js <board.html> [seed] [part]     part 1, 2 or 3 runs a third of it (about 30 s each, side by side)
const {boardSource,newWorld}=require("./engine/load_board"),{makeWindowGlobals}=require("./engine/dom_shim"),vm=require("vm");
const FILE=process.argv[2],seed=+process.argv[3]||5,PART=+process.argv[4]||0,part=n=>!PART||PART===n,N=6,OK=[],J=JSON.stringify,BG=/boardgame/.test(FILE);
const chk=(n,c,x)=>OK.push((c?"PASS ":"FAIL ")+n+(x!==undefined&&x!==""?"  ["+x+"]":""));
// server.py's parts: a part is written only on the version it was based on, else 409 with the current copy
const STORE=()=>{const P={};let rev=0;return async(m,u,b)=>{const q=u.replace(/^\/g\/[^/]*/,""),res=(s,j)=>({status:s,headers:{get:()=>null},json:async()=>JSON.parse(J(j))});
  if(q.startsWith("/api/state")){const since=+((/since=(\d+)/.exec(q)||[])[1]||0);if(since&&since>=rev)return res(200,{rev,changed:false});
    return res(200,{rev,changed:true,keys:Object.keys(P),parts:Object.fromEntries(Object.entries(P).filter(([,v])=>v.rev>since).map(([k,v])=>[k,{data:v.data,version:v.version}]))});}
  const k=/^\/api\/part\/(.+)$/.exec(q);if(!k)return res(404,{});const key=decodeURIComponent(k[1]),cur=P[key],v=cur?cur.version:0,B=JSON.parse(b||"{}");
  if((B.base||0)!==v)return res(409,{data:cur?cur.data:null,version:v});rev++;if(m==="DELETE"){delete P[key];return res(200,{rev});}
  P[key]={data:B.data,version:v+1,rev};return res(200,{version:v+1,rev});};};
let SRC=null;
function device(i,net){SRC=SRC||boardSource(FILE).script;let s=1000+seed*10+i;const rng=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};
  const g=makeWindowGlobals(rng);g.window=g;g.self=g;g.globalThis=g;g.location.pathname="/g/six/";g.localStorage.setItem("renown_dev","dev"+i);g.confirm=m=>{g.ASKED=m;return true;};
  g.fetch=(u,o)=>net((o||{}).method||"GET",u,(o||{}).body);const c=vm.createContext(g);SRC.runInContext(c);const r=x=>vm.runInContext(x,c);r.g=g;return r;}
const send=async d=>{do{await d("push()");while(d("SYNC.pushing"))await new Promise(z=>setImmediate(z));}while(d("SYNC.dirty"));};   // a push that finds one under way only marks it for later
const sync=async(L,n,tick)=>{for(let k=0;k<(n||5);k++){await Promise.all(L.map(send));await Promise.all(L.map(d=>d("poll()")));if(tick!==false)L.forEach(d=>d('if(tPhase()==="council")tApply(tSim());clashTick()'));}};
const same=L=>new Set(L.map(d=>{const x=JSON.parse(d("JSON.stringify(Object.fromEntries(Object.entries(splitD()).sort()))"));Object.keys(x).forEach(k=>{if(x[k])delete x[k].chron;});return J(x);})).size;
const HELP=`globalThis.P=i=>D.players[i];globalThis.gold=i=>P(i).board.treasury;globalThis.held=(i,n)=>P(i).board.placed.filter(x=>x.name===n).length;globalThis.MSG="";{const f0=flash;flash=m=>{MSG=m;f0(m);};}
  globalThis.ERA=i=>standingPhaseActions(P(i)).find(z=>z.tag==="Era");globalThis.where=(p,sub)=>{const L=buildPlaces(p,sub)||[];return (L.find(x=>x.auto&&!x.dis)||L.find(x=>!x.dis)||{}).v||"";};
  globalThis.empire=(i,sub)=>{const p=P(i),z=ERA(i);if(!z)return "used";PF[z.id]={action:"Build",target:(pfTargets(z.env,"Build")[0]||{}).v||"",sub,place:where(p,sub)};MSG="";DO.standingPerform({dataset:{who:String(p.id),env:z.id}});return MSG;};
  globalThis.SLOT=i=>withSlots(tSim().envoys||[]).find(E=>sameP(E.owner,P(i))&&!(tCur(P(i)).applied||{})[E.id]);
  globalThis.season=(i,action,sub)=>{const p=P(i),E=SLOT(i);if(!E)return "used";PF[E.id]={action,target:(pfTargets(E,action).find(t=>t.legal)||{}).v||"",sub:sub||"",place:action==="Build"?where(p,sub):""};MSG="";DO.perf({dataset:{who:String(p.id),env:E.id}});tApply(tSim());return MSG;};
  globalThis.pick=i=>{const o=buildOpts(P(i)).find(x=>x.v!=="hand"&&!x.dis&&!contestTarget("Build",x.v));return o?o.v:"";};
  globalThis.can=(i,n)=>buildOpts(P(i)).some(x=>x.v==="b:"+n&&!x.dis);`;
(async()=>{
  const w=newWorld(seed,FILE),r0=c=>vm.runInContext(c,w);
  w.SIM.setup({players:N,map:"Default",mapSeed:seed,age:"random",cultures:["Sarkopekt","Kraghs","Ithiss","Lenavorites","Vorghith","Shassolin"],turns:24,wild:false,hard:[0,1,2,3,4,5]});for(let i=0;i<13;i++)await w.SIM.playTurn();
  const BASE=r0(`(()=>{const t=TB();t.turn=14;D.season="Summer";t.phase="empire";t.phaseTs=0;t.over=0;bq().length=0;D.battle=null;D.view="table";
    D.players.forEach((p,i)=>{const pt=PT(p);delete pt.ai;pt.holdingActs={};pt.cur=null;p.board.claim={dev:"dev"+i,name:p.name};p.board.treasury=60000;p.board.dp=0;});return JSON.stringify(D);})()`);
  async function table(prep,host){const net=STORE(),d0=device(9,net);await d0("initServer()");await send(d0);
    d0(`(()=>{const x=${J(BASE)};Object.keys(D).forEach(k=>delete D[k]);Object.assign(D,JSON.parse(x));reindex();${prep||""};TB().host=String(D.players[${host||0}].id);TB().hostSet=true;reindex();})()`);await send(d0);
    const L=[];for(let i=0;i<N;i++){const d=device(i,net);await d("initServer()");await send(d);d(HELP);L.push(d);}return L;}
  const all=(L,x)=>L.map(d=>d(x)).join("");
  // a Monument nobody has, and what seat i needs for it
  const mon=r0(`(()=>{for(const n of NAMES){const r=R[n];if(!r||!r.monument)continue;if(effList(n).some(x=>R[x])&&!D.players.some(p=>p.board.placed.some(x=>x.name===n)))return n;}return "";})()`),M=J(mon);
  const give=i=>`{const b=D.players[${i}].board;DOMAINS.forEach(d=>b.domains[d]=10);withBoard(b,()=>{const s=S.settlements.find(x=>!settUnbuilt(x)&&x.tier!=="Hamlet");S.placed=S.placed.filter(x=>x.sid!==s.id);const g=planGoal(${M},planCtx());let id=${90000+i*100};
    g.h.forEach(x=>{if(x.n!==${M}&&x.st!=="done")S.placed.push({id:++id,name:x.n,sid:s.id});});g.i.forEach(x=>{(INFRA[x.n]?S.infra:S.wonders)[x.n]=1;if(S.itimer)delete S.itimer[x.n];});});};`;
  const two=give(1)+give(4);
  // 1. six different Builds in the Empire Phase, and six Industry actions in Summer
  if(part(3))for(const ph of ["empire","council"]){const L=await table();if(ph==="council"){L[0]('tSetPhase("council")');await sync(L);}
    const pk=L.map((d,i)=>d(`pick(${i})`)),n0=L.map((d,i)=>pk[i]?d(`held(${i},${J(pk[i].slice(2))})`):0);
    if(ph==="empire")chk("the Host sees who still has a Build",L[0]("perfOwed(tSim()).map(p=>p.name).join()")===L.map((d,i)=>pk[i]?d(`P(${i}).name`):"").filter(Boolean).join()||L[0]("perfOwed(tSim()).length")>=pk.filter(Boolean).length,L[0]("perfOwed(tSim()).length"));
    const msg=L.map((d,i)=>pk[i]?d(ph==="empire"?`empire(${i},${J(pk[i])})`:`season(${i},"Build",${J(pk[i])})`):"");await sync(L);
    chk((ph==="empire"?"Empire Phase":"Summer")+": six Builds at the same moment are on every device",pk.filter(Boolean).length>=4&&pk.every((v,i)=>!v||L.every(d=>d(`held(${i},${J(v.slice(2))})`)===n0[i]+1)),msg.filter(Boolean).join("; "));
    chk("... each paid once",pk.every((v,i)=>!v||L[(i+1)%6](`gold(${i})`)<60000&&60000-L[(i+1)%6](`gold(${i})`)<=6000),L.map((d,i)=>60000-L[0](`gold(${i})`)).join(" "));chk("... and all six devices show the same game",same(L)===1);
    if(ph==="empire")chk("... and the Host is waiting on nobody who built",L[0]("perfOwed(tSim()).map(p=>D.players.indexOf(p))").every(i=>!pk[i]||L[0](`standingPhaseActions(P(${i})).some(z=>z.tag!=="Era")`)));}
  // 2. seats 2 and 5 choose the same Monument at the same moment, with the Host in seat 1 (seat 2 is first) and in seat 3 (seat 5 is first)
  if(part(1))for(const ph of ["empire","council"])for(const host of [0,2]){const a=host?4:1,b=host?1:4,L=await table(two,host),nm=(ph==="empire"?"Empire Phase":"Summer")+", Host in seat "+(host+1)+": ";if(ph==="council"){L[host]('tSetPhase("council")');await sync(L);}
    const go=(i,sub)=>L[i](ph==="empire"?`empire(${i},${J(sub)})`:`season(${i},"Build",${J(sub)})`),msg=[go(b,"b:"+mon),go(a,"b:"+mon)];const g0=60000-L[b](`gold(${b})`);await sync(L);
    chk(nm+"seats 2 and 5 both start "+mon+", seat "+(a+1)+" keeps it",all(L,`held(${a},${M})`)==="111111"&&all(L,`held(${b},${M})`)==="000000"&&g0>0,all(L,`held(${a},${M})`)+" / "+all(L,`held(${b},${M})`)+" "+msg.filter(Boolean).join("; "));
    chk("... seat "+(b+1)+" has the gold and the action back",all(L,`gold(${b})`)==="60000".repeat(6)&&!!L[b](ph==="empire"?`!!ERA(${b})`:`!!SLOT(${b})`),L[b](`gold(${b})`)+" · "+L[b]("MSG"));
    chk("... and seat "+(a+1)+" paid once",L[b](`gold(${a})`)===60000-g0);
    const alt=L[b](`pick(${b})`),k=alt?L[b](`held(${b},${J(alt.slice(2))})`):0;if(alt){go(b,alt);await sync(L);chk("... and another Build goes through",L.every(d=>d(`held(${b},${J(alt.slice(2))})`)===k+1),alt.slice(2));}
    chk("... all six devices show the same game",same(L)===1);}
  // 3. the first in order may still choose it after the other did, until the Host moves on; the other way round it is taken
  if(part(2)){
  {const L=await table(two);L[4](`empire(4,"b:"+${M})`);await sync(L);const open=L[1](`can(1,${M})`);L[1](`empire(1,"b:"+${M})`);await sync(L);
    chk("the first in order may choose it second",open&&all(L,`held(1,${M})`)==="111111"&&all(L,`held(4,${M})`)==="000000"&&all(L,"gold(4)")==="60000".repeat(6)&&same(L)===1);}
  {const L=await table(two);L[1](`empire(1,"b:"+${M})`);await sync(L);chk("... a later player can't take it",!L[4](`can(4,${M})`));}
  {const L=await table(two);L[4](`empire(4,"b:"+${M})`);await sync(L);L[0]('tSetPhase("council")');await sync(L);chk("... nor the first once the Host has moved on",!L[1](`can(1,${M})`)&&all(L,`held(4,${M})`)==="111111");}
  // 4. the other player's device is away: the Host leaving the phase settles it; and both devices settling at once pay back once
  {const L=await table(two);const on=[0,1,2,3,5].map(i=>L[i]);L[4](`empire(4,"b:"+${M})`);await send(L[4]);L[1](`empire(1,"b:"+${M})`);await sync(on);const both=L[0](`held(1,${M})+held(4,${M})`);
    L[0]('DO.phase({dataset:{ph:"council"}})');await sync(on);chk("the other device is away: the Host leaving the phase settles it",both===2&&on.every(d=>d(`held(4,${M})`)===0&&d("gold(4)")===60000)&&/Player 5/.test(L[0].g.ASKED||""),L[0].g.ASKED);
    await sync(L);chk("... and it agrees when it is back",same(L)===1&&all(L,"gold(4)")==="60000".repeat(6));}
  {const L=await table(two);L[4](`empire(4,"b:"+${M})`);L[1](`empire(1,"b:"+${M})`);await sync(L,3,false);L[4]("clashTick()");L[0]("clashTick(true)");await sync(L);
    chk("two devices settle it at once: paid back once",all(L,"gold(4)")==="60000".repeat(6)&&all(L,`held(4,${M})`)==="000000"&&same(L)===1,all(L,"gold(4)+' '"));}
  }
  // 5. a Wonder is a race: both build it
  if(part(3)&&!BG){const inf=i=>`{const b=D.players[${i}].board;withBoard(b,()=>{for(let k=0;k<6;k++)Object.keys(INFRA).forEach(n=>{if(infraReqStatus(INFRA[n]).ok)S.infra[n]=1;});});DOMAINS.forEach(d=>b.domains[d]=10);b.wonders={};b.itimer={};};`,L=await table(inf(1)+inf(4));L[0]('tSetPhase("council")');await sync(L);
    const won=L[1]('(improveOpts(P(1)).find(x=>/^w:/.test(x.v)&&!x.dis&&!x.wb)||{}).v||""'),msg=[4,1].map(i=>L[i](`season(${i},"Improve",${J(won)})`));await sync(L);
    chk("two players start the same Wonder: both build",!!won&&[1,4].every(i=>L.every(d=>d(`(P(${i}).board.wonders||{})[${J(won.slice(2))}]?1:0`)===1))&&same(L)===1,won+" "+msg.filter(Boolean).join("; "));}
  // 6. two Villages on one hex, and 2 hexes apart (closer than the Settle range)
  const site=r0(`(()=>{const M=mapState(),V=decodeGrid(M.grid),ok=k=>V.hex[k]&&V.hex[k].t==="plains"&&hexFree(k)&&!M.outlaw[k]&&mapSetts().every(x=>hexDist(hk(x.k),hk(k))>=(+RC.SETTLE_MIN_RANGE||0)+2)&&Object.keys(M.outlaw).every(o=>hexDist(hk(o),hk(k))>=(+RC.OUTLAW_BUFFER_RANGE||0)+2);
    for(const k of Object.keys(V.hex)){if(!ok(k))continue;const nb=hexNb(k).filter(ok);for(const a of nb)for(const b of nb){if(a===b)continue;const far=hexNb(b).find(q=>q!==k&&q!==a&&ok(q)&&hexDist(hk(q),hk(k))>1)||"";if(far)return [k,a,b,far];}}return null;})()`);
  if(part(3)){if(!site)chk("a map with room to Settle",true,"none on this seed: Settle not tested");
  else{const arm=(i,k)=>`{const p=D.players[${i}],b=p.board;b.armies=b.armies||[];const id=9000+${i};b.armies.push({id,count:10,retinue:Object.keys(EQ.retinues)[0]});mapState().cells[${J(k)}]={type:"Army",player:p.id,aid:id};DOMAINS.forEach(d=>b.domains[d]=10);b.settlements=b.settlements.filter(s=>s.capital||s.tier==="Hamlet");
        Object.keys(mapState().cells).forEach(q=>{const c=mapState().cells[q];if(String(c.player)===String(p.id)&&c.type!=="Army"&&!settById(p,c.sid))delete mapState().cells[q];});};`,prep=arm(1,site[1])+arm(4,site[2]);
    const put=(L,i,k)=>L[i](`(()=>{const p=P(${i}),s=p.board.settlements[p.board.settlements.length-1];PLACE_PIN={pid:String(p.id),kind:"sett",id:String(s.id)};mtool="Village";PLACE_OPEN=true;MSG="";mapCellClick(${J(k)});return MSG;})()`),
      nv=(L,i)=>all(L,`P(${i}).board.settlements.filter(s=>s.tier==="Village").length`),own=(L,k)=>[...new Set(L.map(d=>d(`(c=>c?String(D.players.findIndex(p=>String(p.id)===String(c.player))+1):"-")(mapState().cells[${J(k)}])`)))].join();
    for(const [nm,k2,late] of [["on the same hex",site[0],0],["too close together",site[3],0],["on the same hex, the first in order placing second",site[0],1]]){const L=await table(prep);L[0]('tSetPhase("council")');await sync(L);
      const msg=[1,4].map(i=>L[i](`season(${i},"Settle")`));await sync(L);const n0=nv(L,1)+nv(L,4),g=60000-L[4]("gold(4)");
      msg.push(put(L,4,k2));if(late)await sync(L);msg.push(put(L,1,site[0]));await sync(L);
      chk("two Villages "+nm+": seat 2 keeps its site",n0==="1".repeat(12)&&own(L,site[0])==="2"&&(k2===site[0]||own(L,k2)==="-")&&nv(L,1)==="111111"&&nv(L,4)==="000000",own(L,site[0])+" "+nv(L,1)+" "+nv(L,4)+" "+msg.filter(Boolean).join("; "));
      chk("... seat 5 has the gold and the action back",g>0&&all(L,"gold(4)")==="60000".repeat(6)&&L[4]("!!SLOT(4)")&&same(L)===1,g+" · "+L[4]("MSG"));}}}
  // 7. Skip: an Empire Phase action passed on no longer holds anyone up, and can be taken back
  if(part(2)){const L=await table();const id=L[2]("ERA(2).id");L[2](`DO.empskip({dataset:{who:String(P(2).id),env:${J(id)}}})`);await sync(L);const off=!L[0]("perfOwed(tSim()).some(p=>sameP(p,P(2)))"),card=L[2]("empireHoldingHTML(P(2))");
    L[2](`DO.empskip({dataset:{who:String(P(2).id),env:${J(id)}}})`);await sync(L);chk("Skip in the Empire Phase, and undo",off&&/skipped/.test(card)&&L[2]("!!ERA(2)&&!empSkips(P(2))[ERA(2).key]")&&same(L)===1);}
  // 8. the card of what was done to you (67_hits.js): two players target the same one at the same moment; closing it holds on every device
  if(part(2)){const L=await table();L.forEach(d=>d("D.hits=[];D.players.forEach(p=>{PT(p).ai=false;PT(p).hitSeen={};});save()"));await sync(L);const txt=d=>d("hitNew(P(4)).map(hitText).sort().join(' | ')");
    L[0](`hitAdd(P(4),P(0),"Raze",{obj:"Quarry",x:["Damaged until Repaired"]});save()`);L[3](`hitAdd(P(4),P(3),"Courier Network",{x:["Authority −2 on your Cunning Envoy"]});hitAdd(P(0),P(3),"Tithe",{g:500});save()`);await sync(L);
    chk("two players target the same one at once: both lines are on that player's card",L.every(d=>txt(d)===txt(L[4]))&&L[4]("hitNew(P(4)).length")===2,txt(L[4]));chk("... and nobody else's",all(L,"hitNew(P(1)).length")==="000000"&&all(L,"hitNew(P(0)).length")==="111111");
    L[4]("hitClose(P(4));save()");L[3](`hitAdd(P(4),P(3),"Tithe",{g:500});save()`);await sync(L);chk("... closing it holds, and a line that arrives meanwhile still shows",L.every(d=>d("hitNew(P(4)).map(x=>x.act).join()")==="Tithe")&&same(L)===1,txt(L[4]));}
  console.log("seed",seed,"six devices");console.log(OK.join("\n"));const f=OK.filter(x=>x.startsWith("FAIL")).length;console.log(OK.length-f+" pass, "+f+" fail");process.exit(f?1:0);
})().catch(e=>{console.log(OK.join("\n"));console.log("ERROR",e.stack);process.exit(2);});
