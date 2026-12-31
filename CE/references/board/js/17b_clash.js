// ---- Clashes (Dec 31 2026, designer): everyone acts at once, each on their own device, and nobody waits. Two players who start the same
// Monument, or put a new Village on the same hex (or closer than the Settle range), in the same phase are settled clockwise from the Host
// (Court Phase: in the order the Edicts resolve). The first keeps it, even if they chose second, until the Host moves the phase on; the
// other's action is undone, paid back and offered again. Each choice that can clash is kept on its player's board (tbl.clash) with what it
// changed, so every device finds the same answer. The loser's own device undoes it (an AI seat's: the device that drives it; a device that
// is away: the Host's, on leaving the phase). No claims on one shared device, for the Duke, or in the simulator (lockOn).
const CLASH_OWN=new Set(["tbl","glog","gseen","act","claim"]);
function clashList(p){return (((p&&p.board||{}).tbl||{}).clash)||[];}
// the once-a-phase key an Empire Phase action uses up (standingPhaseActions), "" for an Edict or a Season action
function clashKey(E){const id=String(E.id||"");return id.startsWith("STANDING:")?id.slice(9):id.startsWith("ERAACT:")?"era:"+E.standingAction:id.startsWith("EPACT:")?"ep:"+E.standingSource:id.startsWith("SEASACT:")?"sa:"+E.standingSource:id.startsWith("EMPBUILD:")?"eb:"+E.standingSource:"";}
function clashSeat(p){const i=tOrder().findIndex(q=>sameP(q,p));return i<0?900+D.players.findIndex(q=>sameP(q,p)):i;}
function clashOrd(p,E){if(tPhase()!=="envoy"||!E||E.standingAction)return clashSeat(p);
  const i=(tSim().log||[]).filter(l=>l.kind==="envoy"&&l.E).findIndex(l=>envRoot(l.E)===envRoot(E));return i<0?999:i;}
function clashPre(E,pe,fin){const r=pe&&pe.rec;if(!r||!E||!E.owner||!(fin==="Passed"||fin==="Endorsed")||!lockOn()||!gameStarted())return null;
  const n=contestTarget("Build",r.action==="Build"?r.sub:"");if(!n&&r.action!=="Settle")return null;const b=E.owner.board;
  return {n,act:r.action,o:clashOrd(E.owner,E),had:new Set((n?b.placed:b.settlements||[]).map(x=>String(x.id))),
    snap:new Map(D.players.map(q=>{const s={};Object.keys(q.board).forEach(k=>{if(!CLASH_OWN.has(k)&&q.board[k]!==undefined)s[k]=JSON.stringify(q.board[k]);});return [String(q.id),s];}))};}
function clashPost(c,E){if(!c)return;const p=E.owner,b=p.board,x=((c.n?b.placed:b.settlements)||[]).find(q=>!c.had.has(String(q.id))&&(!c.n||q.name===c.n));if(!x)return;
  const fx={};D.players.forEach(q=>{const w=c.snap.get(String(q.id))||{},o={};new Set([...Object.keys(w),...Object.keys(q.board)]).forEach(k=>{if(CLASH_OWN.has(k))return;
      const now=q.board[k]===undefined?undefined:JSON.stringify(q.board[k]);if(now===w[k])return;o[k]={};if(now!==undefined)o[k].a=JSON.parse(now);if(w[k]!==undefined)o[k].b=JSON.parse(w[k]);});
    if(Object.keys(o).length)fx[String(q.id)]=o;});
  const pt=PT(p),t=tTurn();pt.clash=(pt.clash||[]).filter(y=>y.t===t);
  pt.clash.push({id:t+":"+E.id+":"+(pt.clash.length+1),t,ph:tPhase(),o:c.o,k:c.n?"b":"s",n:c.n,act:c.act,ref:String(x.id),env:String(E.id),key:clashKey(E),fx});}
{const _r=resolveEnvoy;resolveEnvoy=function(E,pe,fin){let c=null;try{c=clashPre(E,pe,fin);}catch(e){console.warn("clash",e);}const res=_r(E,pe,fin);try{clashPost(c,E);}catch(e){console.warn("clash",e);}return res;};}
// take claim c off board b (the board of player pid): what it changed there goes back, whatever happened since stays. Pure: also run on the
// base of a merge when two devices undid the same claim at once (mergePart), so its gold comes back once
function clashRev(b,c,pid,why){const f=(c.fx||{})[String(pid)]||{};
  Object.keys(f).forEach(k=>{const x=f[k];if(k==="treasury"){const d=(+x.b||0)-(+x.a||0);if(why)tGold(b,d,why);else{b.treasury=(+b.treasury||0)+d;if(b.gseen!=null)b.gseen=(+b.gseen||0)+d;}return;}
    const m=merge3(x.a,b[k],x.b);if(m===undefined)delete b[k];else b[k]=m;});}
function clashDrop(b,c){const L=c.k==="b"?"placed":"settlements";b[L]=(b[L]||[]).filter(x=>String(x.id)!==c.ref);
  const pt=b.tbl||{},cur=pt.cur;if(cur&&cur.turn===c.t){if(cur.perform)delete cur.perform[c.env];if(cur.applied)delete cur.applied[c.env];}
  if(pt.acts)pt.acts=pt.acts.filter(x=>!(x.t===c.t&&String(x.id)===c.env));
  if(c.key){if(pt.holdingActs)delete pt.holdingActs[c.key];if(c.env.startsWith("STANDING:"))(pt.standingPending=pt.standingPending||{})[c.key]={due:c.t};}
  if(c.env.startsWith("COURIER:")&&pt.courierDeferred)pt.courierDeferred.done=false;
  const me=(pt.clash||[]).find(x=>x.id===c.id);if(me){me.un=1;delete me.fx;}}
function mergePart(k,b,l,r){if(k.startsWith("board:")&&isObj(b)&&isObj(l)&&isObj(r)){const U=x=>new Set(((x.tbl||{}).clash||[]).filter(c=>c.un).map(c=>c.id)),ul=U(l),ur=U(r),
      both=((b.tbl||{}).clash||[]).filter(c=>!c.un&&ul.has(c.id)&&ur.has(c.id));
    if(both.length){b=clone(b);both.forEach(c=>{clashRev(b,c,k.slice(6));clashDrop(b,c);});}}
  return merge3(b,l,r);}
// this turn's claims whose piece still stands, first in order first; one from before the Host moved on (fin) holds against any that came later
function clashClaims(){const t=tTurn(),L=[];D.players.forEach((p,i)=>clashList(p).forEach(c=>{if(c.t!==t||c.un)return;
    if((c.k==="b"?p.board.placed:p.board.settlements||[]).some(x=>String(x.id)===c.ref&&(c.k!=="b"||x.name===c.n)))L.push({p,c,i});}));
  return L.sort((x,y)=>(+y.c.fin||0)-(+x.c.fin||0)||T_PH.indexOf(x.c.ph)-T_PH.indexOf(y.c.ph)||x.c.o-y.c.o||x.i-y.i);}
function clashHit(a,b){return a.k===b.k&&(a.k==="b"?a.n===b.n:!!a.hex&&!!b.hex&&(a.hex===b.hex||hexDist(hk(a.hex),hk(b.hex))<(+RC.SETTLE_MIN_RANGE||1)));}
function clashLosers(){const L=clashClaims(),won=[],out=[];L.forEach(x=>{
    const old=x.c.k==="b"&&D.players.find(q=>!sameP(q,x.p)&&(q.board.placed||[]).some(y=>y.name===x.c.n)&&!L.some(y=>sameP(y.p,q)&&y.c.k==="b"&&y.c.n===x.c.n)),   // held from before: it isn't a claim
      w=old?{p:old,c:null}:won.find(y=>!sameP(y.p,x.p)&&clashHit(y.c,x.c));
    if(w)out.push({p:x.p,c:x.c,w});else won.push(x);});return out;}
function clashUndo(x){const {p,c,w}=x,b=p.board,dn=n=>window.dispName?dispName(n):n,f=((c.fx||{})[String(p.id)]||{}).treasury,back=f?(+f.b||0)-(+f.a||0):0;
  D.players.forEach(q=>clashRev(q.board,c,q.id,c.act+" undone"+(c.n?" · "+dn(c.n):"")));clashDrop(b,c);
  if(c.k==="s"){const M=mapState();Object.keys(M.cells).forEach(k=>{const y=M.cells[k];if(y.type!=="Army"&&String(y.player)===String(p.id)&&String(y.sid)===c.ref)delete M.cells[k];});
    if(w.c&&w.c.hex&&!M.cells[w.c.hex]){const s=settById(w.p,w.c.ref);if(s)M.cells[w.c.hex]={type:s.tier,player:w.p.id,sid:s.id};}wardPrune();}
  const again=c.ph===tPhase(),got=[back>0?back.toLocaleString()+" gold":"",again?c.act:""].filter(Boolean),
    msg=(c.k==="b"?dn(c.n):"The Village site")+" goes to "+w.p.name+"."+(got.length?" You get back: "+got.join(" and ")+".":"")+(again?" Choose again.":"");
  noteAdd(p,msg);if(mine(p))flash(msg);else flash(p.name+": "+(c.k==="b"?dn(c.n):"the Village site")+" goes to "+w.p.name);}
// run on every tick: undo the lost claims this device answers for (force: the Host leaving the phase answers for all)
let CLASH_BUSY=false;
function clashTick(force){if(CLASH_BUSY||!lockOn()||!D.players.some(p=>clashList(p).some(c=>c.t===tTurn()&&!c.un)))return false;
  const L=clashLosers().filter(x=>force||mine(x.p)||(aiOn(x.p)&&aiDriver()));if(!L.length)return false;
  CLASH_BUSY=true;try{L.forEach(clashUndo);reindex();UNDO.mute=true;try{save();}finally{UNDO.mute=false;}undoRebase();}finally{CLASH_BUSY=false;}   // not a step of this device's undo
  render();return true;}
setInterval(()=>{try{clashTick();}catch(e){console.warn("clash",e);}},500);
// ---- until the Host moves on, a player who comes first may still choose what a later one took this phase (not AI seats) ----
function clashFirst(p){if(tPhase()!=="envoy")return clashSeat(p);const R=tSim();let m=1e9;(R.log||[]).filter(l=>l.kind==="envoy"&&l.E).forEach((l,i)=>{if(i<m&&sameP(l.E.owner,p)&&withSlots([l.E]).some(E=>!(tCur(p).applied||{})[E.id]))m=i;});return m;}
function clashSoft(p,q,c){return !!p&&!aiOn(p)&&!c.un&&!c.fin&&c.t===tTurn()&&c.ph===tPhase()&&!sameP(p,q)&&clashFirst(p)<c.o;}
// the active board's player may still take Monument n: everyone who holds it took it this phase and comes later
function clashFree(n){if(!lockOn())return false;const me=D.players.find(q=>q.board===S);if(!me)return false;const H=D.players.filter(q=>q!==me&&(q.board.placed||[]).some(x=>x.name===n));
  return H.length>0&&H.every(q=>clashList(q).some(c=>c.k==="b"&&c.n===n&&clashSoft(me,q,c)));}
// Edict E comes after the player who took the Monument it would start: that player, else null
function clashAhead(E,action,sub){const n=contestTarget(action,sub);if(!n||action!=="Build"||!lockOn())return null;const o=clashOrd(E.owner,E);
  return D.players.find(q=>!sameP(q,E.owner)&&(q.board.placed||[]).some(x=>x.name===n)&&!clashList(q).some(c=>c.k==="b"&&c.n===n&&!c.un&&!c.fin&&c.t===tTurn()&&c.ph===tPhase()&&o<c.o))||null;}
const CLASH_NONE=new Set();
function clashHexes(p){if(!lockOn()||!p||aiOn(p)||!D.players.some(q=>clashList(q).some(c=>c.k==="s"&&!c.un&&c.t===tTurn())))return CLASH_NONE;
  const out=new Set();D.players.forEach(q=>clashList(q).forEach(c=>{if(c.k==="s"&&c.hex&&clashSoft(p,q,c))out.add(c.hex);}));return out;}
function clashHex(p,sid,k){const c=clashList(p).find(x=>x.k==="s"&&!x.un&&x.t===tTurn()&&x.ref===String(sid));if(!c)return;if(k)c.hex=k;else delete c.hex;}
function clashFin(ph){const t=tTurn();D.players.forEach(p=>clashList(p).forEach(c=>{if(c.t===t&&c.ph===ph&&!c.un)c.fin=1;}));}
