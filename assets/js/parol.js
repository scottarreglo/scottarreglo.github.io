/* ============================================================
   PASKO — parols that swing when the page is scrolled, and a string
   of Christmas lights under the menu bar. Like the snow, it stops by
   itself after the last day below (Philippine time).
   ============================================================ */
(function(){
  "use strict";
  var FIRST_DAY = '2026-12-24', LAST_DAY = '2027-01-05';
  /* Where a parol hangs: inside what, at what width, side offset (phone: from the left on small screens), cord length, and from which screen width */
  var PLACES = [
    { on: '.hero',        size: [84, .125, 236], right: '13%', phone: '9%', cord: [92, .115, 150], from: 0 },
    { on: '.hero',        size: [70, .07, 130],  left: '11%',  cord: [90, .07, 110],  from: 900 }
  ];
  var now = Date.now();
  if(now < Date.parse(FIRST_DAY + 'T00:00:00+08:00') || now >= Date.parse(LAST_DAY + 'T00:00:00+08:00') + 864e5) return;
  if(!window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  var TAU = Math.PI * 2, dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0;
  var clamp = function(v, a, b){ return v < a ? a : v > b ? b : v };
  var fit = function(q){ return clamp(W * q[1], q[0], q[2]) };
  var HUES = [[255,64,58],[255,196,44],[46,204,113],[40,150,255],[232,76,190]];
  var tone = function(c, v, a){ /* v: 0 = lamp off, 1 = lamp on */
    var k = .4 + .6 * v, w = v * v * 46; return 'rgba(' + Math.min(255, c[0] * k + w | 0) + ',' + Math.min(255, c[1] * k + w | 0) + ',' + Math.min(255, c[2] * k + w | 0) + ',' + (a || 1) + ')';
  };
  var canvas = function(css, home){
    var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'pointer-events:none;' + css; home.appendChild(c); return c;
  };
  /* Soft glow, drawn once per colour and reused */
  var glows = HUES.map(function(c){
    var s = document.createElement('canvas'); s.width = s.height = 64; var g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32), k = c.join(',');
    r.addColorStop(0, 'rgba(' + k + ',.85)'); r.addColorStop(.3, 'rgba(' + k + ',.32)'); r.addColorStop(1, 'rgba(' + k + ',0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  });

  /* ---- parols ---- */
  var parols = [];
  PLACES.forEach(function(p, i){
    var home = document.querySelector(p.on); if(!home) return;
    if(getComputedStyle(home).position === 'static') home.style.position = 'relative';
    var c = canvas('position:absolute;z-index:0;display:none;', home);
    var o = { p: p, home: home, c: c, g: c.getContext('2d'), a: .1 * (i % 2 ? -1 : 1), v: 0, tw: 0, tv: 0, tail: 0, tvl: 0, side: i % 2 ? -1 : 1, seed: i * 1.7, on: false };
    parols.push(o);
    new IntersectionObserver(function(e){ o.on = e[e.length - 1].isIntersecting }, { rootMargin: '80px' }).observe(home);
  });
  var place = function(o){
    var p = o.p, show = W >= p.from; o.show = show; o.c.style.display = show ? '' : 'none'; if(!show) return;
    var d = fit(p.size), cord = W < 700 ? 116 : fit(p.cord), left = W < 700 ? p.phone : p.left;
    o.d = d; o.cord = cord; o.w = d * 2.1; o.h = cord + d * 1.95;
    o.c.width = Math.ceil(o.w * dpr); o.c.height = Math.ceil(o.h * dpr);
    o.c.style.width = o.w + 'px'; o.c.style.height = o.h + 'px'; o.c.style.top = 0;
    var off = 'calc(' + (left || p.right) + ' - ' + (o.w - d) / 2 + 'px)';
    o.c.style.left = left ? off : ''; o.c.style.right = left ? '' : off;
  };
  var point = function(k, r){ var a = -Math.PI / 2 + k * TAU / 10; return [Math.cos(a) * r, Math.sin(a) * r] };
  var draw = function(o, t){
    var g = o.g, R = o.d / 2, i, v, a, q, z;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, o.w, o.h);
    g.translate(o.w / 2, 0); g.rotate(o.a);
    g.strokeStyle = 'rgba(255,226,170,.6)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, o.cord); g.stroke();
    g.translate(0, o.cord + R);
    var beat = t * .0011 + o.seed, lamp = function(ph){ var s = .5 + .5 * Math.sin(ph); return s * s * (3 - 2 * s) };
    /* tails, a little behind the swing */
    [3, 7].forEach(function(k, n){
      q = point(k === 3 ? 4 : 6, R * .92); g.save(); g.translate(q[0] * Math.cos(o.tw), q[1]); g.rotate(-o.a + o.tail + (n ? .1 : -.1));
      for(i = 0; i < 9; i++){
        z = (i - 4) * R * .034; var len = R * (.62 - Math.abs(i - 4) * .035), c = HUES[(i + n * 2) % 5];
        g.strokeStyle = tone(c, .55 + .45 * lamp(beat * 3 + i * .5), .95); g.lineWidth = Math.max(1, R * .026);
        g.beginPath(); g.moveTo(z * .35, 0); g.quadraticCurveTo(z, len * .5, z * 1.5 + o.tail * R * .35, len); g.stroke();
      }
      g.fillStyle = tone(HUES[1], .9); g.beginPath(); g.arc(0, 0, R * .065, 0, TAU); g.fill(); g.restore();
    });
    g.scale(Math.cos(o.tw), 1);
    var glow = glows[(beat * .5 | 0) % 5]; g.globalAlpha = .5 + .2 * lamp(beat * 2); g.globalCompositeOperation = 'lighter'; g.drawImage(glow, -R * 1.75, -R * 1.75, R * 3.5, R * 3.5); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    /* ring of capiz petals: the colour runs around */
    for(i = 0; i < 20; i++){
      a = i * TAU / 20; v = lamp(beat * 2.4 - a * 2); g.save(); g.rotate(a);
      g.fillStyle = tone(HUES[(i + (beat * .6 | 0)) % 5], v); g.beginPath(); g.ellipse(0, -R * .81, R * .115, R * .17, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,236,196,.7)'; g.lineWidth = .8; g.stroke(); g.restore();
    }
    g.fillStyle = 'rgba(66,14,20,.93)'; g.beginPath(); g.arc(0, 0, R * .74, 0, TAU); g.fill();
    for(i = 0; i < 10; i++){ /* green and gold leaves between the points */
      a = i * TAU / 10 + TAU / 20; v = lamp(beat * 2.4 + i * 1.3); g.save(); g.rotate(a); g.fillStyle = tone(HUES[i % 2 ? 2 : 3], v); g.beginPath(); g.ellipse(0, -R * .52, R * .085, R * .19, 0, 0, TAU); g.fill(); g.restore();
    }
    /* the star: each point has a light and a shaded side */
    for(i = 0; i < 10; i++){
      var tip = point(i % 2 ? i + 1 : i, R * .985), dip = point(i % 2 ? i : i + 1, R * .4);
      v = lamp(beat * 1.7 - (i % 2 ? i + 1 : i) * .63); g.beginPath(); g.moveTo(0, 0); g.lineTo(tip[0], tip[1]); g.lineTo(dip[0], dip[1]); g.closePath();
      var f = g.createRadialGradient(0, 0, 0, 0, 0, R); f.addColorStop(0, tone(HUES[1], .6 + v * .4)); f.addColorStop(.5, tone(i % 2 ? [255,120,30] : HUES[1], .35 + v * .65)); f.addColorStop(1, tone(HUES[0], i % 2 ? .1 + v * .6 : .4 + v * .6));
      g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(255,240,205,.82)'; g.lineWidth = Math.max(.8, R * .013); g.stroke();
    }
    for(i = 0; i < 10; i++){ v = lamp(beat * 3 + i * .63); g.save(); g.rotate(i * TAU / 10); g.fillStyle = tone(HUES[i % 2 ? 4 : 0], v); g.beginPath(); g.ellipse(0, -R * .17, R * .052, R * .1, 0, 0, TAU); g.fill(); g.restore() }
    g.fillStyle = tone([255,214,90], .75 + .25 * lamp(beat * 3)); g.beginPath(); g.arc(0, 0, R * .1, 0, TAU); g.fill();
  };

  /* ---- string of lights ---- */
  var nav = document.getElementById('nav'), DEEP = 76, LIFT = 14, wire = null, wg = null, bulbs = [], sag = 0, span = 0;
  if(nav){ wire = canvas('position:fixed;left:0;top:0;z-index:98;width:100%;height:' + DEEP + 'px;', document.body); wg = wire.getContext('2d') }
  var hang = function(x){ var u = (x % span) / span; return LIFT + 3 + sag * 4 * u * (1 - u) };
  var size = function(){
    W = document.documentElement.clientWidth; parols.forEach(place); if(!wire) return;
    wire.width = W * dpr; wire.height = DEEP * dpr;
    span = W / Math.max(2, Math.round(W / 300)); sag = W < 700 ? 13 : 19; bulbs = [];
    var n = Math.round(W / (W < 700 ? 34 : 44)); for(var i = 0; i < n; i++) bulbs.push((i + .5) * W / n);
  };
  var lights = function(t, lean){
    var g = wg, i, x, y; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, DEEP);
    g.strokeStyle = 'rgba(28,62,40,.95)'; g.lineWidth = 1.6; g.beginPath(); for(x = 0; x <= W + 8; x += 8) g.lineTo(x, hang(x)); g.stroke();
    var s = t / 900, mode = (t / 9000 | 0) % 3;            /* three gentle patterns, nine seconds each */
    for(i = 0; i < bulbs.length; i++){
      x = bulbs[i]; y = hang(x); var k = i % 5;
      var v = mode === 0 ? .5 + .5 * Math.sin(s * 3.1 + i * Math.PI) : mode === 1 ? .5 + .5 * Math.sin(s * 3.4 - i * .85) : .5 + .5 * Math.sin(s * (1.8 + i * 7 % 5 * .35) + i * 2.4);
      v = v * v * (3 - 2 * v);
      g.save(); g.translate(x, y); g.rotate(lean * (1 + .25 * Math.sin(i * 1.9)) + .05 * Math.sin(t / 1300 + i));
      g.globalAlpha = v; g.globalCompositeOperation = 'lighter'; g.drawImage(glows[k], -20, -11, 40, 40); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#23402d'; g.fillRect(-2, -1, 4, 4.5);
      g.fillStyle = tone(HUES[k], v); g.beginPath(); g.moveTo(-2.4, 3.4); g.bezierCurveTo(-5.2, 8, -3, 12.6, 0, 15); g.bezierCurveTo(3, 12.6, 5.2, 8, 2.4, 3.4); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,' + (.25 + .5 * v) + ')'; g.beginPath(); g.ellipse(-1.3, 7.4, .8, 2, .2, 0, TAU); g.fill();
      g.restore();
    }
  };

  /* ---- movement: scrolling gives everything a push ---- */
  var lastY = window.scrollY, before = 0, lean = 0, leanV = 0, tick = 0;
  var frame = function(t){
    requestAnimationFrame(frame);
    var f = clamp((t - before) / 16.7, .2, 2.2); before = t; tick++;
    var push = clamp(window.scrollY - lastY, -70, 70); lastY = window.scrollY;
    var open = document.body.classList.contains('locked') || document.body.classList.contains('lb-open');
    if(wire){
      leanV += (-lean * .035 + push * .0011) * f; leanV *= Math.pow(.95, f); lean = clamp(lean + leanV * f, -.8, .8);
      if(!open){ var y = Math.round(nav.getBoundingClientRect().bottom) - 1 - LIFT; if(y !== wire._y) wire.style.transform = 'translateY(' + (wire._y = y) + 'px)'; if(tick % 2 === 0) lights(t, lean) }
    }
    parols.forEach(function(o){
      if(!o.show || !o.on) return;
      var breeze = Math.sin(t / 1700 + o.seed) * .00042;
      o.v += (-Math.sin(o.a) * .0046 + breeze + push * .00034 * o.side) * f; o.v *= Math.pow(.984, f); o.a = clamp(o.a + o.v * f, -.42, .42);
      o.tv += (-o.tw * .006 + push * .0013 * o.side) * f; o.tv *= Math.pow(.972, f); o.tw = clamp(o.tw + o.tv * f, -1.05, 1.05);
      o.tvl += ((o.a * .35 - o.v * 9 - o.tail) * .05) * f; o.tvl *= Math.pow(.9, f); o.tail = clamp(o.tail + o.tvl * f, -.7, .7);
      if(!open && tick % 2 === 0) draw(o, t);
    });
  };
  size(); window.addEventListener('resize', size); window.addEventListener('load', size);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  requestAnimationFrame(frame);
})();
