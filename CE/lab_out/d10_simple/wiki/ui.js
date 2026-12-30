(function(){
  var root=document.documentElement,body=document.body,$=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
  function keep(k,v){try{localStorage.setItem(k,v)}catch(e){}} function kept(k){try{return localStorage.getItem(k)}catch(e){return null}}
  var sw=$('.gamesw a');if(sw)sw.addEventListener('click',function(){var u=sw.getAttribute('href').split('#')[0];if(!/index\.html$/.test(u))sw.setAttribute('href',u+location.hash)});      // the other game, at the same place on the page
  $('#theme').addEventListener('click',function(){var t=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',t);keep('theme',t)});
  $('#navtoggle').addEventListener('click',function(){body.classList.toggle('nav-open')});
  // nav groups remember whether they're open; the one that holds this page is always open
  var saved={};try{saved=JSON.parse(kept('navgroups')||'{}')||{}}catch(e){}
  all('.navgroup').forEach(function(g){var k=g.dataset.group;if(k in saved)g.classList.toggle('shut',!saved[k]);if(g.querySelector('a.active'))g.classList.remove('shut');
    g.querySelector('.navhead').addEventListener('click',function(){saved[k]=!g.classList.toggle('shut');keep('navgroups',JSON.stringify(saved))})});
  var act=$('nav a.active'),nv=$('nav');if(act&&act.offsetTop>nv.clientHeight-80)nv.scrollTop=act.offsetTop-nv.clientHeight/2;
  // the definition of a linked term, on hover; on a touch screen the first tap shows it and the second follows the link
  var tip=null,shown=null,touch=window.matchMedia&&matchMedia('(hover: none)').matches;
  function hide(){if(tip)tip.remove();tip=shown=null}
  function show(a){hide();if(!a.dataset.def)return;tip=document.createElement('div');tip.className='termtip';[['b',a.textContent],['div',a.dataset.def],['small',a.dataset.where||'']].forEach(function(x){var n=document.createElement(x[0]);n.textContent=x[1];tip.appendChild(n)});body.appendChild(tip);
    var r=a.getBoundingClientRect(),x=Math.max(8,Math.min(r.left+scrollX,scrollX+root.clientWidth-tip.offsetWidth-8)),y=r.bottom+scrollY+6;if(r.bottom+tip.offsetHeight+12>innerHeight)y=r.top+scrollY-tip.offsetHeight-6;tip.style.left=x+'px';tip.style.top=y+'px';shown=a}
  function link(e){return e.target.closest&&e.target.closest('a[data-def]')}
  document.addEventListener('mouseover',function(e){var a=link(e);if(!touch&&a&&a!==shown)show(a)});
  document.addEventListener('mouseout',function(e){var a=link(e);if(!touch&&a&&!a.contains(e.relatedTarget))hide()});
  document.addEventListener('focusin',function(e){var a=link(e);if(a)show(a)});document.addEventListener('focusout',function(e){if(link(e))hide()});
  document.addEventListener('click',function(e){var a=link(e);if(touch&&a&&shown!==a){e.preventDefault();show(a)}else if(!a)hide()});
  window.addEventListener('scroll',function(){if(!touch)hide()},{passive:true});
  // By Root: the lines from each box to what builds on it, drawn from where the page has put the boxes
  all('.hgrid').forEach(function(g){var svg=g.querySelector('svg'),B={};[].forEach.call(g.querySelectorAll('.hb'),function(b){B[b.dataset.n]=b});
    var draw=function(){var into={},out='';Object.keys(B).forEach(function(n){B[n].dataset.to.split(' ').forEach(function(k){if(B[k])(into[k]=into[k]||[]).push(n)})});
      Object.keys(into).forEach(function(k){var c=B[k],L=into[k].sort(function(a,b){return B[a].offsetTop-B[b].offsetTop});
        L.forEach(function(n,i){var p=B[n],x=p.offsetLeft+p.offsetWidth,y=p.offsetTop+p.offsetHeight/2,X=c.offsetLeft,H=c.offsetHeight,Y=c.offsetTop+(L.length<2?H/2:10+(H-20)*i/(L.length-1)),m=X-15,d=p.classList[1];
          if(Math.abs(Y-y)<4)Y=y;out+='<path class="'+d+'" d="M'+x+' '+y+'H'+m+'V'+Y+'H'+(X-5)+'"/><path class="a '+d+'" d="M'+X+' '+Y+'l-6 -3.5v7z"/>'})});
      svg.innerHTML=out};
    draw();if(window.ResizeObserver)new ResizeObserver(draw).observe(g)});
  // the Holdings filters; the address keeps them (pursuits.html#d=Piety&t=Rising&r=quarry)
  var F=all('[data-f]');if(F.length){var rows=all('table.pursuits tbody tr');
    var val=function(f){return f.type==='checkbox'?(f.checked?'1':''):f.value.trim()};
    var run=function(set){var v={},n=0;F.forEach(function(f){v[f.dataset.f]=val(f)});rows.forEach(function(r){var s=r.dataset,ok=(!v.d||s.d.split(' ').indexOf(v.d)>=0)&&(!v.t||s.t===v.t)&&(!v.r||s.r.split(' ').indexOf(v.r)>=0)&&(!v.m||s.m)&&(!v.q||r.textContent.toLowerCase().indexOf(v.q.toLowerCase())>=0);r.hidden=!ok;if(ok)n++});
      $('#count').textContent=n;if(set)history.replaceState(null,'','#'+F.filter(val).map(function(f){return f.dataset.f+'='+encodeURIComponent(val(f))}).join('&'))};
    var read=function(){location.hash.slice(1).split('&').forEach(function(p){var i=p.indexOf('='),f=F.filter(function(f){return f.dataset.f===p.slice(0,i)})[0];if(f){if(f.type==='checkbox')f.checked=true;else f.value=decodeURIComponent(p.slice(i+1))}});run()};
    F.forEach(function(f){f.addEventListener('input',function(){run(true)})});$('#clear').addEventListener('click',function(){F.forEach(function(f){if(f.type==='checkbox')f.checked=false;else f.value=''});run(true)});window.addEventListener('hashchange',read);read()}
})();
