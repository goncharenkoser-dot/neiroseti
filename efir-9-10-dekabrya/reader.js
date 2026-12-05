(function(){
  'use strict';
  var doc=document.querySelector('[data-rd-doc]'); if(!doc) return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var before=$('[data-rd-layer="before"]',doc), after=$('[data-rd-layer="after"]',doc), marks=$$('mark',before);
  var log=$('[data-rd-log]'), logItems=$$('li',log), runBtn=$('[data-rd-run]',doc), stat=$('[data-rd-stat]',doc), segBtns=$$('[data-rd-mode]',doc);
  var timers=[], busy=false, ranOnce=false;
  function words(el){var m=el.textContent.match(/[A-Za-zА-Яа-яЁё0-9]+/g);return m?m.length:0}
  var wB=words(before), wA=words(after);
  function setMode(mode){doc.setAttribute('data-mode',mode);before.setAttribute('aria-hidden',mode==='after'?'true':'false');after.setAttribute('aria-hidden',mode==='after'?'false':'true');segBtns.forEach(function(b){var on=b.getAttribute('data-rd-mode')===mode;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
  function setScanEnd(){var page=$('.rd-page',doc);if(page)doc.style.setProperty('--rd-scan-end',page.offsetHeight+'px')}
  function clearTimers(){timers.forEach(clearTimeout);timers=[]}
  function reset(){marks.forEach(function(m){m.classList.remove('is-hit')});logItems.forEach(function(li){li.classList.remove('is-on');li.classList.remove('is-fixed')});if(stat)stat.innerHTML=''}
  function showResult(){if(stat)stat.innerHTML='Слов: <b>'+wB+' → '+wA+'</b> · короче на <b>'+Math.round((1-wA/wB)*100)+'%</b>'}
  function icons(ch){$$('li i',log).forEach(function(i,k){if(!logItems[k].classList.contains('is-final'))i.textContent=ch})}
  function finish(){setMode('after');logItems.forEach(function(li){li.classList.add('is-fixed');li.classList.add('is-on')});icons('✓');showResult()}
  function run(){
    if(busy)return;busy=true;ranOnce=true;clearTimers();reset();icons('!');setMode('before');setScanEnd();
    runBtn.disabled=true;runBtn.classList.remove('is-hint');
    if(reduce){marks.forEach(function(m){m.classList.add('is-hit')});finish();runBtn.disabled=false;runBtn.lastChild.nodeValue=' Запустить ещё раз';busy=false;return}
    doc.classList.remove('is-scanning');void doc.offsetWidth;doc.classList.add('is-scanning');
    var n=marks.length,step=1700/Math.max(n,1);
    marks.forEach(function(m,i){timers.push(setTimeout(function(){m.classList.add('is-hit');if(logItems[i])logItems[i].classList.add('is-on')},350+step*i))});
    timers.push(setTimeout(finish,2500));
    timers.push(setTimeout(function(){doc.classList.remove('is-scanning');runBtn.disabled=false;runBtn.lastChild.nodeValue=' Запустить ещё раз';busy=false},3000));
  }
  runBtn.addEventListener('click',run);
  segBtns.forEach(function(b){b.addEventListener('click',function(){if(busy)return;var mode=b.getAttribute('data-rd-mode');setMode(mode);if(mode==='after'){marks.forEach(function(m){m.classList.add('is-hit')});finish()}})});
  setScanEnd();window.addEventListener('resize',setScanEnd);
  runBtn.classList.add('is-hint');
  if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!ranOnce){io.disconnect();setTimeout(function(){if(!ranOnce)run()},700)}})},{threshold:0.6});io.observe(doc)}
})();
