/* ============================================================
   CHRISTMAS — light snowfall, and snow that settles on the cards.
   Scroll and some of it shakes loose. Runs by itself up to and
   including the last day below (Philippine time), then does nothing.
   ============================================================ */
(function(){
  "use strict";
  var FIRST_DAY = '2026-12-24', LAST_DAY = '2027-01-05';
  /* What the snow settles on: [selector, how deep in pixels] */
  var LEDGES = [
    ['.nav__links', 7], ['.nav__cta', 6],
    ['.about .btn', 7], ['.tile', 15], ['.shot:nth-child(odd)', 8], ['.cert', 11], ['.vid', 12], ['.cta__box', 20], ['.cta__btn', 7],
    ['.app', 20], ['.app__shot img', 12], ['.btn--get', 8], ['.tip__box', 18]
  ];

  var now = Date.now(), day = 864e5;
  if(now < Date.parse(FIRST_DAY + 'T00:00:00+08:00') || now >= Date.parse(LAST_DAY + 'T00:00:00+08:00') + day) return;
  if(!window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  var STEP = 3, LOOSE_MAX = 260, rnd = function(a, b){ return a + Math.random() * (b - a) };
  var clamp = function(v, a, b){ return v < a ? a : v > b ? b : v };
  var dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0;

  var layer = function(css){
    var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'left:0;top:0;width:0;height:0;pointer-events:none;' + css; document.body.appendChild(d); return d;
  };
  var onPage = layer('position:absolute;z-index:5'), onMenu = layer('position:fixed;z-index:101');
  var sky = document.createElement('canvas'), air = sky.getContext('2d');
  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:99;pointer-events:none';
  document.body.appendChild(sky);

  /* ---- falling snow ---- */
  var flakes = [], loose = [];
  var flake = function(f, y){
    f.d = Math.random(); f.r = .7 + f.d * 1.7; f.x = rnd(0, W); f.y = y; f.vy = .35 + f.d * .75; f.p = rnd(0, 6.3); f.a = .22 + f.d * .48; return f;
  };
  var size = function(){
    W = document.documentElement.clientWidth; H = window.innerHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    var n = Math.round(clamp(W * H / 15000, 26, 95));
    while(flakes.length < n) flakes.push(flake({}, rnd(0, H)));
    flakes.length = n;
  };

  /* ---- settled snow: one small canvas per card, so it scrolls with the page ---- */
  var ledges = [], live = [];
  var seen = new IntersectionObserver(function(list){
    list.forEach(function(e){
      var l = e.target._snow; if(!l) return;
      l.on = e.isIntersecting; l.c.style.display = l.on ? '' : 'none';
      if(!l.on){ l.c.width = l.c.height = 0; l.w = 0 }
    });
    live = ledges.filter(function(l){ return l.on });
  }, { rootMargin: '60px' });
  var scan = function(){
    ledges = ledges.filter(function(l){
      if(l.el.isConnected) return true;
      seen.unobserve(l.el); l.c.remove(); return false;
    });
    LEDGES.forEach(function(q){
      [].forEach.call(document.querySelectorAll(q[0]), function(el){
        if(el._snow) return;
        var c = document.createElement('canvas'), menu = !!el.closest('.nav');
        c.style.cssText = 'position:absolute;left:0;top:0;display:none';
        (menu ? onMenu : onPage).appendChild(c);
        el._snow = { el: el, c: c, g: c.getContext('2d'), menu: menu, max: q[1], w: 0, h: [], s1: rnd(0, 9), s2: rnd(0, 9), rv: el.closest('.rv'), clip: el.matches('.app__shot img') && el.closest('.app'), at: '' };
        ledges.push(el._snow); seen.observe(el);
      });
    });
    live = ledges.filter(function(l){ return l.on });
  };
  /* How far the rounded corner drops below the top edge at x */
  var drop = function(x, w, a, b){
    var r = x < a ? a : x > w - b ? b : 0; if(!r) return 0;
    var k = x < a ? a - x : x - (w - b); return r - Math.sqrt(Math.max(0, r * r - k * k));
  };
  var shape = function(l, w, tall){
    var cs = getComputedStyle(l.el), a = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, tall / 2), b = Math.min(parseFloat(cs.borderTopRightRadius) || 0, tall / 2);
    if(l.clip){ b = 0 }
    var n = Math.ceil(w / STEP) + 1, old = l.h, on = old.length;
    l.w = w; l.tall = tall; l.top = Math.ceil(l.max * 1.4) + 3; l.b = []; l.t = []; l.o = []; l.h = [];
    for(var i = 0; i < n; i++){
      var x = Math.min(w, i * STEP), d = drop(x, w, a, b), r = x < w / 2 ? a : b, edge = Math.min(x, w - x);
      var taper = clamp(1 - d / (Math.max(r, 10) * .42), 0, 1) * clamp(edge / 14, 0, 1); taper = taper * (2 - taper);
      var lump = .66 + .2 * Math.sin(x / 47 + l.s1) + .11 * Math.sin(x / 19 + l.s2) + .05 * Math.sin(x / 8 + l.s1 * 2);
      l.b[i] = d; l.t[i] = l.max * taper * lump; l.o[i] = taper * (1.6 + 1.3 * Math.sin(x / 13 + l.s2) + .7 * Math.sin(x / 31 + l.s1));
      l.h[i] = on ? Math.min(old[Math.min(on - 1, Math.round(i * on / n))], l.t[i]) : 0;
    }
    var deep = l.top + Math.min(Math.max(a, b), 22) + 6;
    l.c.width = Math.ceil(w * dpr); l.c.height = Math.ceil(deep * dpr);
    l.c.style.width = w + 'px'; l.c.style.height = deep + 'px'; l.deep = deep; l.dirty = true;
  };
  var paint = function(l){
    var g = l.g, h = l.h, n = h.length, i, x; l.dirty = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, l.w, l.deep);
    g.beginPath();
    for(i = 0; i < n; i++){ x = Math.min(l.w, i * STEP); g.lineTo(x, l.top + l.b[i] - h[i]) }
    for(i = n - 1; i >= 0; i--){ x = Math.min(l.w, i * STEP); g.lineTo(x, l.top + l.b[i] + Math.max(0, l.o[i]) * clamp(h[i] / 5, 0, 1)) }
    g.closePath();
    var c = g.createLinearGradient(0, l.top - l.max, 0, l.top + 5);
    c.addColorStop(0, '#fff'); c.addColorStop(.55, '#f1f6fc'); c.addColorStop(1, '#c3d3e6');
    g.fillStyle = c; g.fill();
  };
  /* Knock a clump off. Some of it flies, the rest of the pile stays. */
  var knock = function(l, i, half, much, vy){
    var got = 0, j, k;
    for(j = Math.max(0, i - half); j <= Math.min(l.h.length - 1, i + half); j++){
      k = l.h[j] - l.t[j] * .16; if(k <= 0) continue;
      k *= much * (1 - Math.abs(j - i) / (half + 1)); l.h[j] -= k; got += k;
    }
    if(got < 1) return;
    l.dirty = true;
    for(k = Math.min(7, 1 + got / 7 | 0); k > 0 && loose.length < LOOSE_MAX; k--)
      loose.push({ x: l.x + (i + rnd(-half, half)) * STEP, y: l.y + l.b[i] - rnd(1, l.max * .7), vx: rnd(-1.5, 1.5), vy: vy + rnd(-1.5, .3), r: rnd(.8, 2.5), life: rnd(.8, 1.25) });
  };

  var lastY = window.scrollY, tick = 0, before = 0;
  var frame = function(t){
    requestAnimationFrame(frame);
    var f = clamp((t - before) / 16.7, .2, 3); before = t; tick++;
    var sy = window.scrollY, sx = window.scrollX, dy = sy - lastY, fast = Math.abs(dy); lastY = sy;
    air.setTransform(dpr, 0, 0, dpr, 0, 0); air.clearRect(0, 0, W, H);
    if(document.body.classList.contains('locked') || document.body.classList.contains('lb-open')) return;   /* a window is open */
    var i, j, l, p;

    for(i = 0; i < live.length; i++){
      l = live[i]; var r = l.el.getBoundingClientRect(), w = r.width;
      if(l.clip) w = Math.min(r.right, l.clip.getBoundingClientRect().right) - r.left;
      if(w < 24 || (l.menu && w > W * .9)){ if(l.w){ l.w = 0; l.c.width = 0 } continue }
      if(Math.abs(w - l.w) > .6 || Math.abs(r.height - l.tall) > 1) shape(l, w, r.height);
      l.x = r.left; l.y = r.top;
      var at = 'translate(' + (r.left + (l.menu ? 0 : sx)).toFixed(1) + 'px,' + (r.top - l.top + (l.menu ? 0 : sy)).toFixed(1) + 'px)';
      if(at !== l.at) l.c.style.transform = l.at = at;
      if(l.rv && (tick + i) % 6 === 0){ var o = getComputedStyle(l.rv).opacity; if(o !== l.op) l.c.style.opacity = l.op = o }
      /* settle, slowly, and round off sharp edges */
      if((tick + i) % 5 === 0 && !(l.rv && l.op < .6)){
        l.age = (l.age || 0) + 1;
        var rate = l.age < 45 ? .05 : .007, h = l.h;
        for(j = 0; j < h.length; j++){
          h[j] += (l.t[j] - h[j]) * rate;
          if(j && j < h.length - 1) h[j] += ((h[j - 1] + h[j + 1]) / 2 - h[j]) * .16;
        }
        l.dirty = true;
      }
      /* scrolling shakes some loose */
      if(fast > 5 && fast < H * 2 && r.bottom > 0 && r.top > -30 && r.top < H + 30 && l.age > 12){
        var tries = w / 260 * clamp(fast / 45, .15, 1.3);
        for(tries = (tries | 0) + (Math.random() < tries % 1 ? 1 : 0); tries > 0; tries--)
          knock(l, rnd(0, l.h.length) | 0, rnd(3, 10) | 0, rnd(.35, .85), clamp(-dy * .09, -4.5, 3));
      }
      if(l.dirty) paint(l);
    }

    air.fillStyle = '#fff';
    var land = function(q, y0, add){
      for(var k = 0; k < live.length; k++){
        var m = live[k]; if(!m.w || q.x <= m.x || q.x >= m.x + m.w) continue;
        var c = Math.round((q.x - m.x) / STEP), top = m.y + m.b[c] - m.h[c];
        if(!(y0 <= top && q.y >= top) || m.t[c] < 1.5) continue;
        for(var z = -2; z <= 2; z++) if(m.h[c + z] < m.t[c + z] * 1.25) m.h[c + z] += add * (1 - Math.abs(z) / 3);
        m.dirty = true; return true;
      }
    };
    for(i = 0; i < flakes.length; i++){
      p = flakes[i]; var y0 = p.y; p.p += .012 * f;
      p.y += p.vy * f; p.x += Math.sin(p.p) * .35 * (.4 + p.d) * f;
      if(p.d > .45 && fast < 2 && land(p, y0, .9)){ flake(p, -6); continue }
      p.y -= dy * (.08 + p.d * .22);                       /* nearer flakes drift more with the page */
      if(p.y > H + 6) flake(p, -6); else if(p.y < -40){ p.y = H + 4; p.x = rnd(0, W) }
      if(p.x < -5) p.x = W + 4; else if(p.x > W + 5) p.x = -4;
      air.globalAlpha = p.a; air.beginPath(); air.arc(p.x, p.y, p.r, 0, 6.3); air.fill();
    }
    for(i = loose.length - 1; i >= 0; i--){
      p = loose[i]; y0 = p.y; p.vy = Math.min(p.vy + .13 * f, 5.5); p.vx *= .985; p.x += p.vx * f; p.y += p.vy * f; p.life -= .0085 * f;
      if(p.life <= 0 || p.y > H + 5 || (p.vy > 1 && fast < 2 && land(p, y0, .5))){ loose.splice(i, 1); continue }
      air.globalAlpha = clamp(p.life * 1.6, 0, .92); air.beginPath(); air.arc(p.x, p.y, p.r, 0, 6.3); air.fill();
    }
    air.globalAlpha = 1;
  };

  /* Touching a card with the pointer shakes a little off too. */
  var over = null;
  document.addEventListener('pointerover', function(e){
    var el = e.target; while(el && !el._snow) el = el.parentElement;
    if(el === over) return; over = el;
    var l = el && el._snow; if(!l || !l.w || !l.h.length) return;
    knock(l, clamp((e.clientX - l.x) / STEP | 0, 0, l.h.length - 1), 9, .8, -.4);
  }, { passive: true });

  size(); scan();
  window.addEventListener('resize', size);
  var wait = 0;
  ['evlist', 'work', 'certgrid', 'vidgrid', 'apps'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) new MutationObserver(function(){ clearTimeout(wait); wait = setTimeout(scan, 60) }).observe(el, { childList: true, subtree: true });
  });
  requestAnimationFrame(frame);
})();
