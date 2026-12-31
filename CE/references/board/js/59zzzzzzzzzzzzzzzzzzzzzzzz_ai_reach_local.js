// ---- Reach only where the Holding is (RENOWN_REACH_LOCAL, Dec 26 2026) ----
// Where an AI seat puts a Holding with Reach +X, and what that Reach is worth to it. What it looks for in the Territories the bonus would add: a legal
// Village site while it has room for one, a player it doesn't border yet (Trade needs a border), a rival Settlement, then land nobody else reaches.
// Off (REACH_LOCAL false): nothing here runs. A person's own auto-placement never changes.
const AI_RL=Object.assign({on:1,site:3000,siteMore:300,border:2000,sett:600,land:8},globalThis.AI_RL_OVERRIDE||{});
const aiRLOn=()=>!!RC.REACH_LOCAL&&!!+AI_RL.on;
let AI_RL_ANY=false,AI_RL_C={key:"",v:{}};   // AI_RL_ANY: ask aiSettleOK for sites it would allow but for the Reach
{const _w=settleWhere;settleWhere=function(p,k){const r=_w.apply(this,arguments);return AI_RL_ANY&&/^was placed outside your Reach/.test(r)?"":r;};}
function aiRLRoom(p){const mx=Math.max(0,...Object.values(ERAS).map(e=>+(e||{}).max_settlements||0));return !mx||settCount(p.board)<mx;}
// what Reach +r on this one Settlement of p's would add
function aiRLGain(p,s,r){const M=mapState(),g=M.grid,k=g?settHex(p,s):null;if(!k||!(r>0)||settUnbuilt(s))return 0;
  const own=reachOwners(M,g.width,g.height),key=[REACH_C.key,tTurn(),D.phase||"",Object.keys(M.cells).length,Object.keys(M.wards||{}).length].join("|");if(AI_RL_C.key!==key)AI_RL_C={key,v:{}};
  const id=[p.id,s.id,r].join("/");if(AI_RL_C.v[id]!=null)return AI_RL_C.v[id];
  const me=String(p.id),R0=settReach(p,s),V=decodeGrid(g),B0=new Set(bordersOf(p).map(q=>String(q.id))),nb=new Set(),a=hk(k),add=[];let land=0,site=0;
  Object.keys(V.hex).forEach(h=>{const d=hexDist(a,hk(h));if(d<=R0||d>R0+r||(own[h]&&own[h].has(me)))return;add.push(h);if(!own[h]||!own[h].size)land++;
    [h].concat(hexNb(h)).forEach(n=>{if(own[n])own[n].forEach(q=>{if(q!==me&&!B0.has(q))nb.add(q);});});});
  if(aiRLRoom(p)){AI_RL_ANY=true;try{site=add.some(h=>aiSettleOK(p,V,h))?1:0;}finally{AI_RL_ANY=false;}}
  const A=new Set(add),st=D.players.filter(q=>!sameP(q,p)&&!alliedP(p,q)&&q.board).reduce((t,q)=>t+(q.board.settlements||[]).filter(x=>!settUnbuilt(x)&&A.has(settHex(q,x))).length,0);
  return AI_RL_C.v[id]=(site?(aiHasSettleSite(p)?AI_RL.siteMore:AI_RL.site):0)+AI_RL.border*nb.size+AI_RL.sett*st+AI_RL.land*land;}
// placement: among the Settlements that keep the usual pick's efficient pairs, the one where the Reach adds most
{const _s=smartSid;smartSid=function(n,ctx,prefer){const base=_s.apply(this,arguments);if(!aiRLOn()||base==null||base==="faction"||prefer!=null||!R[n])return base;
  const m=hitOf("h:"+n,"reach_plus"),p=m&&playerOfBoard(S);if(!p||!aiOn(p)||!mapState().grid)return base;
  const eff=id=>{const o=occupants(id);return exemptionsOf(o.concat([{id:1e9,name:n}])).size-exemptionsOf(o).size;},e0=eff(base);let best=base,bv=null;
  S.settlements.map(s=>s.id).sort((a,b)=>(b===base)-(a===base)).forEach(id=>{const s=S.settlements.find(x=>x.id===id);if(settUnbuilt(s)||!autoOK(n,id)||eff(id)<e0)return;const v=occupants(id).some(o=>o.name===n)?0:aiRLGain(p,s,+m[1]);if(bv==null||v>bv){bv=v;best=id;}});
  return best;};}
// price: a Holding's Reach +X = the best Settlement's gain; "Each Settlement gains X & Y" (Standings, Infrastructure, Citadel) = X and Y as before
{const _c=aiBWClause;aiBWClause=function(p,X,t,o){if(!RC.REACH_LOCAL)return _c.apply(this,arguments);
  const e=/^Each Settlement gains (.+)$/i.exec(t);
  if(e){const v={gold:0,po:0,fx:0};let un=false;e[1].split(/\s*&\s*/).forEach(x=>{const w=_c.call(this,p,X,x,o);if(w.unpriced)un=true;else{v.gold+=w.gold||0;v.po+=w.po||0;v.fx+=w.fx||0;}});return un?{unpriced:true}:v;}
  const m=/^Reach \+(\d+)$/i.exec(t);if(m&&!(o&&o.infra)&&+AI_RL.on)return {fx:Math.max(0,...(p.board.settlements||[]).map(s=>aiRLGain(p,s,+m[1])))};
  return _c.apply(this,arguments);};}
