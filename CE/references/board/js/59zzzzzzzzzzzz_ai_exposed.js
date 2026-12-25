// ---- AI: aim Cunning Edicts at Exposed seats (Dec 20 2026, designer: "Yes" to teaching the AI Exposed) ----
// Exposed X (Polish House, Jewelry Foundry, Spice Merchant): a Cunning Envoy aimed at the holder when declared gains Authority +X and,
// if it Passes or is Endorsed, its action must target them. Before this no AI ever aimed one (only the page's declare menu set it).
// 1. its Cunning mark: when the mark isn't a pay-back / Duress / kept one, an Exposed rival outside its side that it isn't friendly
//    with (aiRel <= maxRel) becomes the mark (the most Exposed first, then the richest)
// 2. declaring: every Cunning Envoy whose planned action targets an Exposed seat is aimed at it (the Authority +X)
// Knob AI_EXPOSED (env, JSON; {"on":0} = off).
const AI_EXPOSED=Object.assign({on:1,maxRel:0},globalThis.AI_EXPOSED_OVERRIDE||{});
function aiExposedOf(p){return AI_EXPOSED.on?inviteHolders(p,(DATA.rulesConst||{}).EXPOSED_DOMAIN||"Cunning"):[];}
{const _ct=aiCunningTarget;aiCunningTarget=function(p){const r=_ct(p);if(!AI_EXPOSED.on)return r;
  if(r&&/^(Duress|keep|pay back)/.test(r.why||""))return r;
  const H=aiExposedOf(p).filter(h=>seated().includes(h.q)&&!alliedP(p,h.q)&&aiRel(p,h.q)<=AI_EXPOSED.maxRel)
    .sort((a,b)=>b.val-a.val||(+b.q.board.treasury||0)-(+a.q.board.treasury||0));
  if(!H.length)return r;return {q:H[0].q,why:H[0].src};};}
{const _d=aiDeclare;aiDeclare=function(p){_d(p);if(!AI_EXPOSED.on)return;const c=tCurW(p),P=PT(p).aiPlan;if(!c.decl||!P)return;
  const dom=(DATA.rulesConst||{}).EXPOSED_DOMAIN||"Cunning",H=aiExposedOf(p);if(!H.length)return;let k=0;
  P.list.forEach(x=>{if(x.dom!==dom)return;const h=x.tgt!=null&&H.find(h=>String(h.q.id)===String(x.tgt));
    if(h){c.decl.inv=c.decl.inv||{};c.decl.inv[dom+":"+k]=String(h.q.id);aiNote(p,dom+" Envoy "+(k+1)+" aimed at "+h.q.name+": Authority +"+h.val+" ("+h.src+")",true);}k++;});};}
