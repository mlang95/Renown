// ===================== THE COURT, EDICT BY EDICT (Dec 31 2026, designer) =====================
// On every voted Edict: who Supported it, who Opposed it, and each effect that changed it (Indomitable, Execution Dock…). The queue
// shows it while the votes come in; the Court is kept (TB().court) when its phase ends and stays under "Your move" until the next
// one opens, and in the Turn log.
function courtVotes(E){return (E.votes||[]).map(v=>({p:String(v.who.id),a:v.a,x:+v.x||0,e:v.eff!==undefined?+v.eff:+v.x||0}));}
function courtRec(E){const pe=E.done?performEval(E):null,r=(pe&&pe.rec)||{};return {id:E.id,p:String(E.owner.id),dom:E.dom,out:pe?pe.out:E.out||"",net:E.net,b:E.innate,s:E.sup||0,o:E.opp||0,fix:E.fixed?1:0,
  v:courtVotes(E),n:(E.notes||[]).slice(),act:r.action||"",tgt:pe&&pe.tgt?String(pe.tgt.id):""};}
// Authority, then the Support and Oppose it got, then what that makes
function courtSumHTML(c){return !c.fix&&(c.s||c.o)?'<span class="cv-sum"><span class="note">'+c.b+'</span>'+(c.s?' <span class="pos">+'+c.s+'</span>':'')+(c.o?' <span class="neg">−'+c.o+'</span>':'')+' = </span>'+c.net+' ':'net '+c.net+' ';}
function courtSideHTML(c,done){const by=a=>c.v.filter(v=>v.a===a&&v.x>0).map(v=>{const p=pById(v.p);return '<span class="cv">'+(p?tName(p):"?")+' <b class="'+(a==="S"?'pos">+':'neg">−')+v.e+'</b></span>';}).join(""),S=by("S"),O=by("O");
  return '<div class="cv-b">'+(S?'<div class="cv-r"><span class="cv-l pos">Supported</span>'+S+'</div>':'')+(O?'<div class="cv-r"><span class="cv-l neg">Opposed</span>'+O+'</div>':'')+
    (done&&!S&&!O&&!c.fix?'<div class="cv-r note">No Support or Oppose</div>':'')+
    c.n.map(x=>'<div class="cv-n">✦ '+esc(x)+'</div>').join("")+'</div>';}
function courtKeep(){if(tPhase()!=="envoy"||!TB().phaseTs)return;try{const L=(tSim().envoys||[]).filter(E=>E.done&&!E.council&&E.dom!=="Diplomacy");if(L.length)TB().court={t:tTurn(),E:L.map(courtRec)};}catch(e){console.warn("courtKeep",e);}}
function courtOf(T,id){const C=TB().court;return C&&C.t===T?C.E.find(c=>c.id===id)||null:null;}
// one line of text for the Turn log and its history
function courtTxt(T,id){const c=courtOf(T,id);if(!c)return "";const by=a=>c.v.filter(v=>v.a===a&&v.x>0).map(v=>pname(v.p)+" "+(a==="S"?"+":"−")+v.e).join(", "),S=by("S"),O=by("O");
  return (S?" · Supported: "+S:"")+(O?" · Opposed: "+O:"")+(c.n.length?" · "+c.n.join("; "):"");}
function lastCourtHTML(){const C=TB().court,ph=tPhase();if(!C||!C.E.length||ph==="envoy"||setupOn())return "";const def=ph==="rest";
  return '<details class="tot dock eqcard court'+(def?' news':'')+'" id="rlCourt" data-keep="'+(def?1:0)+'"'+(rlOpen("rlCourt",def)?' open':'')+'><summary class="dk-h">'+(C.t===tTurn()?'This':'The last')+' Court <span class="note">turn '+C.t+'</span></summary>'+
    C.E.map((c,i)=>{const p=pById(c.p),q=c.tgt&&pById(c.tgt);return '<div class="eq done"><div class="eq-r"><span class="eq-n">'+(i+1)+'</span>'+(p?tName(p):"?")+' <b>'+esc(c.dom)+'</b>'+
      '<span class="eq-st">'+courtSumHTML(c)+'<b class="'+tOutCls(c.out)+'">'+esc(c.out)+'</b>'+(c.act?' · '+esc(c.act)+(q?' → '+esc(q.name):''):'')+'</span></div>'+courtSideHTML(c,true)+'</div>';}).join("")+'</details>';}
