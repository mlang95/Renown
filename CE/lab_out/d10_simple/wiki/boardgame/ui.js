
(function(){
  var root=document.documentElement, body=document.body;
  // theme toggle (head script already applied the stored/default theme)
  var tb=document.getElementById('theme');
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}}
  if(tb)tb.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark')});
  // the switch to the other game keeps the place on the page
  var sw=document.querySelector('.gamesw a');
  if(sw)sw.addEventListener('click',function(){var u=sw.getAttribute('href').split('#')[0];if(!/index\.html$/.test(u))sw.setAttribute('href',u+location.hash);});
  // game mode: rules + reference only
  var gm=document.getElementById('gamemode');
  function setGame(on){body.classList.toggle('game-mode',on);if(gm)gm.classList.toggle('on',on);root.classList.remove('game-pending');try{localStorage.setItem('gamemode',on?'1':'0')}catch(e){}}
  var gs=false;try{gs=localStorage.getItem('gamemode')==='1'}catch(e){}
  setGame(gs);
  if(gm)gm.addEventListener('click',function(){setGame(!body.classList.contains('game-mode'))});
  // collapsible nav groups (persisted)
  var KEY='navcollapsed', collapsed;
  try{collapsed=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){collapsed=null}
  var first=(collapsed===null); if(first)collapsed=[];
  var groups=[].slice.call(document.querySelectorAll('.navgroup'));
  groups.forEach(function(g){ if(collapsed.indexOf(g.dataset.group)>=0)g.classList.add('collapsed'); });
  var act=document.querySelector('nav a.active');
  if(act){var ag=act.closest('.navgroup'); if(ag)ag.classList.remove('collapsed');}
  function persist(){var c=groups.filter(function(g){return g.classList.contains('collapsed')}).map(function(g){return g.dataset.group});try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
  if(first)persist();
  groups.forEach(function(g){var h=g.querySelector('.navhead'); if(h)h.addEventListener('click',function(){g.classList.toggle('collapsed');persist();});});
  // term hover cards: the definition's first sentence + where it lives; on touch, first tap shows it, second follows the link
  var tip=null, shown=null, touch=window.matchMedia&&window.matchMedia('(hover: none)').matches;
  function hide(){if(tip)tip.remove();tip=null;shown=null;}
  function show(a){hide();if(!a.dataset.def)return;tip=document.createElement('div');tip.className='termtip';
    var b=document.createElement('b');b.textContent=a.textContent;var p=document.createElement('div');p.textContent=a.dataset.def;
    var w=document.createElement('small');w.textContent=a.dataset.where||'';tip.appendChild(b);tip.appendChild(p);tip.appendChild(w);body.appendChild(tip);
    var r=a.getBoundingClientRect(),x=Math.max(8,Math.min(r.left+window.scrollX,window.scrollX+document.documentElement.clientWidth-tip.offsetWidth-8)),
        y=r.bottom+window.scrollY+6;if(r.bottom+tip.offsetHeight+12>window.innerHeight)y=r.top+window.scrollY-tip.offsetHeight-6;
    tip.style.left=x+'px';tip.style.top=y+'px';shown=a;}
  document.addEventListener('mouseover',function(e){var a=e.target.closest&&e.target.closest('a.term');if(!touch&&a&&a!==shown)show(a);});
  document.addEventListener('mouseout',function(e){var a=e.target.closest&&e.target.closest('a.term');if(!touch&&a&&!a.contains(e.relatedTarget))hide();});
  document.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('a.term'))show(e.target);});
  document.addEventListener('focusout',function(e){if(e.target.matches&&e.target.matches('a.term'))hide();});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.term');
    if(touch&&a&&a.dataset.def&&shown!==a){e.preventDefault();show(a);return;} if(!a)hide();});
  window.addEventListener('scroll',function(){if(!touch)hide();},{passive:true});
  // the Holdings filters; the address keeps them (pursuits.html#d=Piety&t=Rising)
  var F=[].slice.call(document.querySelectorAll('[data-f]')); if(F.length){
    var rows=[].slice.call(document.querySelectorAll('table.pursuits tbody tr'));
    var run=function(set){var v={},n=0;F.forEach(function(f){v[f.dataset.f]=f.value.trim()});
      rows.forEach(function(r){var s=r.dataset,ok=(!v.d||s.d.split(' ').indexOf(v.d)>=0)&&(!v.t||s.t===v.t)&&(!v.y||s.y===v.y)&&(!v.q||r.textContent.toLowerCase().indexOf(v.q.toLowerCase())>=0);r.hidden=!ok;if(ok)n++;});
      document.getElementById('count').textContent=n;
      if(set)history.replaceState(null,'','#'+F.filter(function(f){return f.value.trim()}).map(function(f){return f.dataset.f+'='+encodeURIComponent(f.value.trim())}).join('&'));};
    var read=function(){location.hash.slice(1).split('&').forEach(function(p){var i=p.indexOf('='),f=F.filter(function(f){return f.dataset.f===p.slice(0,i)})[0];if(f)f.value=decodeURIComponent(p.slice(i+1));});run();};
    F.forEach(function(f){f.addEventListener('input',function(){run(true)})});
    document.getElementById('clear').addEventListener('click',function(){F.forEach(function(f){f.value=''});run(true)});
    window.addEventListener('hashchange',read);read();}
})();
