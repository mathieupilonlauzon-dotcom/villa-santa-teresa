/* Blue Zone : menu du haut (pilule + menu plein écran quand ça ne rentre pas) */
(function(){
var css=''+
'.bz-links{flex:none!important;display:flex!important;align-items:center;gap:2px!important;margin:0 18px!important;padding:5px!important;list-style:none;border-radius:999px;background:rgba(7,30,61,.38);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 8px 30px rgba(7,30,61,.18);font-weight:600!important}'+
'.bz-host{flex-wrap:nowrap!important}'+
'.bz-links a[href="index.html"]{display:none}'+
'.bz-links li{list-style:none}'+
'.bz-links a{display:block;white-space:nowrap;padding:9px 13px;border-radius:999px;font-size:14px!important;letter-spacing:.01em;color:#fff;text-shadow:none;transition:background .2s}'+
'.bz-links a:hover,.bz-links a:focus-visible{background:rgba(255,255,255,.18)}'+
'.bz-burger{display:none;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(7,30,61,.38);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;font:700 14px/1 inherit;cursor:pointer;flex:none}'+
'.bz-burger i{display:block;width:18px;height:2px;background:#fff;border-radius:2px;box-shadow:0 -6px 0 #fff,0 6px 0 #fff}'+
'.bz-right{display:flex;align-items:center;gap:10px;flex:none}'+
'@media(max-width:900px){.bz-host .bz-right{margin-top:18px!important}}'+
'@media(max-width:560px){.bz-burger{padding:0 13px}.bz-burger span{display:none}.bz-right{gap:7px}.bz-right .btn{padding:11px 15px!important;font-size:15px}.bz-host .bz-lang>button{padding:0 11px}.bz-host .bz-lang>button svg{display:none}.bz-host .bz-brand-logo{height:60px!important}.bz-host .bz-brand-sub{font-size:12px!important;padding:5px 10px!important}.bz-host .bz-brand>span:first-child{padding:6px 12px!important;border-radius:16px!important}}'+
'.bz-compact .bz-links{display:none!important}.bz-compact .bz-burger{display:inline-flex}'+
'.bz-menu{position:fixed;inset:0;z-index:10000;background:rgba(7,30,61,.97);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;display:flex;flex-direction:column;padding:22px 26px 30px;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s;overflow:auto}'+
'.bz-menu.open{opacity:1;visibility:visible}'+
'.bz-menu .bz-mtop{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}'+
'.bz-menu .bz-mtop img{height:46px;background:#fff;border-radius:12px;padding:4px 9px}'+
'.bz-menu .bz-x{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font-size:26px;line-height:1;cursor:pointer}'+
'.bz-menu nav a{display:flex;justify-content:space-between;align-items:center;padding:15px 2px;border-bottom:1px solid rgba(255,255,255,.12);color:#fff;text-decoration:none;font-weight:700;font-size:24px;letter-spacing:-.01em;transform:translateY(8px);opacity:0;transition:transform .35s,opacity .35s}'+
'.bz-menu nav a:after{content:"→";color:#F2A93B;font-size:20px}'+
'.bz-menu.open nav a{transform:none;opacity:1}'+
'.bz-menu .bz-mbook{margin-top:26px;display:block;text-align:center;background:#F2A93B;color:#071E3D;font-weight:800;font-size:18px;padding:16px;border-radius:999px;text-decoration:none}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function init(){
  var nav=document.querySelector('.nav')||document.querySelector('header .wrap');
  if(!nav)return;
  var links=nav.querySelector('nav')||nav.querySelector('ul');
  if(!links)return;
  links.classList.add('bz-links');nav.classList.add('bz-host');
  var slot=nav.querySelector('[data-langsw]'),book=slot&&slot.nextElementSibling;
  var right=document.createElement('div');right.className='bz-right';
  var bur=document.createElement('button');bur.type='button';bur.className='bz-burger';bur.setAttribute('aria-expanded','false');bur.setAttribute('aria-label','Menu');bur.innerHTML='<i></i><span>Menu</span>';
  if(slot){slot.parentNode.insertBefore(right,slot);right.appendChild(slot);right.appendChild(bur);if(book&&book.classList.contains('btn'))right.appendChild(book)}
  else nav.appendChild(bur);
  var logo=document.querySelector('img[src*="blue-zone-logo"]');
  var m=document.createElement('div');m.className='bz-menu';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML='<div class="bz-mtop">'+(logo?'<img src="'+logo.getAttribute('src')+'" alt="Blue Zone">':'<span></span>')+'<button type="button" class="bz-x" aria-label="Fermer">×</button></div><nav></nav>';
  var mn=m.querySelector('nav');
  links.querySelectorAll('a').forEach(function(a,i){var c=a.cloneNode(true);c.removeAttribute('style');c.style.transitionDelay=(40+i*30)+'ms';mn.appendChild(c)});
  if(book){var b=book.cloneNode(true);b.removeAttribute('style');b.className='bz-mbook';m.appendChild(b)}
  document.body.appendChild(m);
  function open(v){m.classList.toggle('open',v);bur.setAttribute('aria-expanded',v);document.documentElement.style.overflow=v?'hidden':'';if(v)setTimeout(function(){m.querySelector('.bz-x').focus()},50);else if(document.activeElement&&m.contains(document.activeElement))bur.focus()}
  bur.onclick=function(){open(true)};m.querySelector('.bz-x').onclick=function(){open(false)};
  m.addEventListener('click',function(e){if(e.target.closest('a'))open(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open'))open(false)});
  function fit(){
    nav.classList.remove('bz-compact');
    var over=nav.scrollWidth>nav.clientWidth+1;
    var prev=links.previousElementSibling;
    if(!over&&prev){over=links.getBoundingClientRect().left<prev.getBoundingClientRect().right+8}
    if(!over){over=links.getBoundingClientRect().right>right.getBoundingClientRect().left-8}
    if(over)nav.classList.add('bz-compact');
  }
  fit();addEventListener('resize',fit);document.addEventListener('bzlang',function(){setTimeout(fit,0)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);
}
/* le script est en bas de page : on bâtit le menu tout de suite, avant la traduction, pour qu'il suive la langue */
if(document.querySelector('.nav, header .wrap'))init();else document.addEventListener('DOMContentLoaded',init);
})();

/* le bouton WhatsApp flottant se cache tant que la barre de réservation du haut est à l'écran */
(function(){var wa=document.getElementById('wa'),qb=document.getElementById('qbar');if(!wa||!qb||!('IntersectionObserver' in window))return;
wa.style.transition='opacity .25s,transform .25s';
new IntersectionObserver(function(es){var v=es[0].isIntersecting;wa.style.opacity=v?'0':'';wa.style.pointerEvents=v?'none':'';wa.setAttribute('aria-hidden',v?'true':'false');wa.tabIndex=v?-1:0}).observe(qb);})();
