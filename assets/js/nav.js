/* Menu bar: sticky state, phone menu, and the highlight on the link you are on. */
(function(){
  "use strict";
  var nav = document.getElementById('nav'), box = document.getElementById('navlinks'), burger = document.getElementById('burger');
  if(!nav || !box) return;
  var links = [].slice.call(box.querySelectorAll('a'));

  /* ---- sticky ---- */
  var stuck = function(){ nav.classList.toggle('stuck', window.scrollY > 24) };

  /* ---- phone menu ---- */
  var shut = function(){ box.classList.remove('open'); burger.setAttribute('aria-expanded', false) };
  burger.addEventListener('click', function(){ burger.setAttribute('aria-expanded', box.classList.toggle('open')) });
  box.addEventListener('click', function(e){ if(e.target.tagName === 'A') shut() });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') shut() });

  /* ---- highlight ---- */
  var glow = document.createElement('span'), current = null;
  glow.className = 'nav__glow'; glow.setAttribute('aria-hidden', 'true');
  box.insertBefore(glow, box.firstChild);
  var move = function(a){
    if(!a || !a.offsetWidth){ glow.style.opacity = 0; return }
    glow.style.width = a.offsetWidth + 'px';
    glow.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    glow.style.opacity = 1;
    glow.classList.toggle('away', a !== current);
  };
  var choose = function(a){
    if(a === current) return;
    links.forEach(function(l){ l.classList.toggle('on', l === a); l.removeAttribute('aria-current') });
    current = a;
    if(a) a.setAttribute('aria-current', a.hasAttribute('data-page') ? 'page' : 'true');
    if(!box.matches(':hover')) move(a);
  };
  links.forEach(function(a){ a.addEventListener('mouseenter', function(){ move(a) }); a.addEventListener('focus', function(){ move(a) }) });
  box.addEventListener('mouseleave', function(){ move(current) });
  box.addEventListener('focusout', function(){ move(current) });

  /* A link marked data-page is the page itself. Otherwise follow the sections as they scroll by. */
  var page = links.filter(function(a){ return a.hasAttribute('data-page') })[0];
  var spots = page ? [] : links.map(function(a){
    var h = a.getAttribute('href'), el = h.charAt(0) === '#' && document.getElementById(h.slice(1));
    return el ? { a: a, el: el } : null;
  }).filter(Boolean);
  var spy = function(){
    if(page){ choose(page); return }
    var line = window.innerHeight * .38, found = spots[0];
    spots.forEach(function(s){ if(s.el.getBoundingClientRect().top <= line) found = s });
    choose(found && found.a);
  };

  var waiting = false;
  var onScroll = function(){
    if(waiting) return; waiting = true;
    requestAnimationFrame(function(){ waiting = false; stuck(); spy() });
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  var refit = function(){ move(current) };
  window.addEventListener('resize', refit);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  stuck(); spy();
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ glow.classList.add('ready') }) });
})();
