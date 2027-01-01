// ===================== NEW GAME: the first screen of a game that hasn't started (publisher pass, Dec 24 2026) =====================
// One card: players, who plays each seat, Age and map. Start draws the map, seats everyone, keeps each seat's AI and opens Setup.
// A new server game opens on it too (Dec 29 2026), until someone holds a seat: Start gives this device the first Person seat, the other Person
// seats stay open for whoever joins by the link. "Set it up by hand" brings the panels back (server: claim a seat, ready up, Start game).
var NEWG={n:0,who:[""],age:"Age of Plenty",map:"Default",code:"",borders:null,shape:null,off:false};   // n 0 = four, or everyone at the table; a seat not named in who is an AI
// a page under /g/<id>/ waits for the server's state, so a game that has started never shows it
function newGameOn(){return (localGame()?!GAME_ID||GUIDE_PAGE:!D.players.some(claimOf))&&!!MG&&!NEWG.off&&!D.started&&!tBegun()&&!mapState().grid&&!escOn();}
function newGameN(){return NEWG.n||Math.max(GAME_ID?2:4,D.players.length);}
const newGameBorders=()=>NEWG.borders==null?!!RC.BORDERS:!!NEWG.borders;
const newGameShape=()=>NEWG.shape==null?!!RC.MAP_SHAPES:!!NEWG.shape;
const newGameWho=i=>NEWG.who[i]??"ai";
// "new game…" on a local game: back to the start screen, with the last game's players and Age picked
function newGameFrom(o){const bd=bordersOn()?"1":"",sh=shapesOn()?"1":"";o.map={};SETUP_STEP=null;NEWG={n:D.players.length,who:D.players.map(p=>PT(p).ai?PT(p).aiLevel||"ai":""),age:AGE_L.some(a=>a.name===D.age)?D.age:NEWG.age,map:NEWG.map,code:NEWG.code,borders:bd,shape:sh,off:false};}
function newGameHTML(){
  const sel=(k,L,cur,lab)=>'<select data-do="newg" data-k="'+k+'" aria-label="'+esc(lab)+'">'+L.map(([v,l])=>'<option value="'+esc(v)+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select>';
  const n=newGameN(),row=(l,h)=>'<div class="ng-r"><span>'+l+'</span>'+h+'</div>';
  const seat=i=>{const p=D.players[i],c=p?p.color:PLAYER_COLORS[i%PLAYER_COLORS.length],nm=p?p.name:"Player "+(i+1);
    return '<div class="ng-r ng-s"><span><i style="background:'+c+'"></i>'+esc(nm)+'</span>'+sel("who"+i,[["","Person"],["ai","AI"],["hard","Hard AI"],["trained","Trained AI"]],newGameWho(i),nm)+'</div>';};
  return '<div class="ng"><h2>New game</h2>'+
    row("Players",sel("n",[2,3,4,5,6,7].map(x=>[x,x]),n,"Players"))+
    Array.from({length:n},(_,i)=>seat(i)).join("")+
    row("Age",sel("age",AGE_L.map(a=>[a.name,a.name+(a.rising?": start Rising in "+a.rising:": choose your own start")]),NEWG.age,"Age"))+
    row("Map",sel("map",Object.keys(MP).map(m=>[m,m]).concat([["code","Map code"]]),NEWG.map,"Map"))+
    (NEWG.map==="code"?row("Map code",'<input data-do="newg" data-k="code" value="'+esc(NEWG.code)+'" placeholder="Region/seed/players/WxH/shape" aria-label="Map code">'):"")+
    (q=>q.shape&&NEWG.map!=="code"?row("Map shape",sel("shape",[["","Rectangle"],["1",shapeName(q.shape)]],newGameShape()?"1":"","Map shape")):"")(boardFor(n,true))+
    row("Borders",sel("borders",[["","Reach may overlap"],["1","One player per Territory (optional rule)"]],newGameBorders()?"1":"","Borders"))+
    '<div class="ng-go"><button data-do="newgo" class="ng-start">Start</button><button data-do="newgoff" data-nav="1">Set it up by hand</button>'+guideBtnHTML()+'</div></div>';}
DO.newg=el=>{const k=el.dataset.k,v=el.value;if(k==="n")NEWG.n=+v;else if(k.startsWith("who"))NEWG.who[+k.slice(3)]=v;else NEWG[k]=v;
  if(k==="code"){const c=parseSeedCode(v);if(c)NEWG.n=Math.max(2,Math.min(7,c.players));else if(v)flash("code format: Region/seed/players[/WxH][/shape]");}renderTable();};
DO.newgoff=()=>{NEWG.off=true;renderTable();if(!localGame())welcomeOpen();};
DO.newgo=()=>{const local=localGame();if(!newGameOn())return;
  if(!local&&!ADMIN&&!Array.from({length:newGameN()},(_,i)=>newGameWho(i)).includes("")){flash("Set one seat to Person: that one is yours");return;}
  const n=newGameN(),a=AGE_L.find(x=>x.name===NEWG.age),code=NEWG.map==="code"?parseSeedCode(NEWG.code):null,z=code||boardFor(n,newGameShape());
  if(NEWG.map==="code"&&(!code||code.players!==n)){flash(code?"That map code is for "+code.players+" players":"code format: Region/seed/players[/WxH][/shape]");return;}
  if(D.players.length>n)D.players.length=n;
  while(D.players.length<n){const p=newPlayer(D.players.length+1);p.id=Math.max(Date.now(),1+Math.max(0,...D.players.map(q=>+q.id||0)));D.players.push(p);(p.board.settlements||[]).forEach(s=>nameSett(p,s));}
  if(!generateMap(code?code.preset:NEWG.map,code?code.seed:Math.floor(Math.random()*100000),n,z.w,z.h,z.shape))return;
  mapState().borders=newGameBorders();mapState().shaped=code?!!code.shape:newGameShape();
  D.players.forEach((p,i)=>{const x=PT(p),w=newGameWho(i);x.seat=i;x.seatTs=i+1;x.ai=!!w;x.aiLevel=w==="hard"||w==="trained"?w:"";x.aiStyle=x.aiLevel?"domain":"";});
  if(a){D.age=a.name;D.yearsGone=0;D.year0=rollAgeYear(a);}
  D.active=Math.max(0,D.players.findIndex(p=>!aiOn(p)));
  if(!local){const me=D.players.find((p,i)=>!newGameWho(i));if(me){me.board.claim={dev:DEV,ts:Date.now()};WATCH=false;try{sessionStorage.removeItem(gkey("renown_watch"));}catch(e){}}}
  else{HOTSEAT=true;try{localStorage.setItem(gkey("renown_hotseat"),"1");}catch(e){}}   // one device runs the table: AI seats take their turn as Host too
  try{const s=mfSt("mfDiplo");s.min=true;delete s.auto;mfSave();const el=document.getElementById("mfDiplo");if(el)el.classList.add("min");}catch(e){}
  const o=newGameState(true);o.map=Object.assign({},o.map||{},{cells:{},outlaw:{},camps:{},markers:[]});o.started=true;gameReplace(o);};
