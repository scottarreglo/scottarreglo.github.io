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
    { on: '.hero',        size: [112, .182, 350], right: '11%', phone: '4%', cord: [92, .06, 112], from: 0 },
    { on: '.hero',        size: [90, .098, 188],  left: '10%',  cord: [90, .055, 100],  from: 900 }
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
    var o = { p: p, home: home, c: c, g: c.getContext('2d'), a: .1 * (i % 2 ? -1 : 1), v: 0, tw: 0, tv: 0, side: i % 2 ? -1 : 1, seed: i * 1.7, on: false };
    parols.push(o);
    new IntersectionObserver(function(e){ o.on = e[e.length - 1].isIntersecting }, { rootMargin: '80px' }).observe(home);
  });
  var place = function(o){
    var p = o.p, show = W >= p.from; o.show = show; o.c.style.display = show ? '' : 'none'; if(!show) return;
    var d = fit(p.size), cord = W < 700 ? 116 : fit(p.cord), left = W < 700 ? p.phone : p.left;
    o.d = d; o.cord = cord; o.w = Math.ceil(d * 2.5); o.h = Math.ceil(cord + d * 1.45);
    o.c.width = Math.ceil(o.w * dpr); o.c.height = Math.ceil(o.h * dpr);
    o.c.style.width = o.w + 'px'; o.c.style.height = o.h + 'px'; o.c.style.top = 0;
    build(o);
    var off = 'calc(' + (left || p.right) + ' - ' + (o.w - d) / 2 + 'px)';
    o.c.style.left = left ? off : ''; o.c.style.right = left ? '' : off;
  };
  /* Capiz parol: every pane is drawn once per lamp group (dark, then lit) and the lit
     layers are faded in and out, so the lantern can be detailed and still be cheap. */
  var RED = [205,10,8], GREEN = [0,112,40], AMBER = [224,122,4], YELLOW = [255,178,22], CREAM = [255,226,164], PEACH = [250,164,92], PEARL = [226,214,204], BLUE = [10,20,112];
  var turn = function(p, a){ var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c] };
  var PANES = (function(){
    var all = [], STEP = TAU / 5, i, side, mir = function(p){ return p.map(function(q){ return [q[0] * side, q[1]] }) };
    var add = function(set, col, pts, a){ all.push({ set: set, col: col, pts: pts.map(function(q){ return turn([q[0], -q[1]], a) }) }) };
    var out = function(s){ return [.232 * Math.sin(Math.PI * Math.pow(s, .8)), .3 + .7 * s] }, inn = function(s){ return [.112 * Math.sin(Math.PI * Math.pow(s, .92)), .43 + .36 * s] };
    var bell = function(s){ return [.142 * Math.sin(Math.min(1, s * 1.9) * Math.PI / 2) + .05 * Math.pow(s, 5), .43 + .44 * s] }, arch = function(s){ return [.078 * Math.sin(Math.min(1, s * 1.5) * Math.PI / 2) + .012 * s, .53 + .3 * s] };
    var run = function(f, a, b){ var r = [], k; for(k = 0; k <= 10; k++) r.push(f(a + (b - a) * k / 10)); return r };
    var at = function(deg, r){ deg *= Math.PI / 180; return [Math.sin(deg) * r, Math.cos(deg) * r] };
    for(i = 0; i < 5; i++){
      var a = i * STEP, b = a + STEP / 2;
      for(side = -1; side < 2; side += 2){
        [[.17, .4], [.4, .62], [.62, .82], [.82, 1]].forEach(function(c){ add(0, RED, mir(run(out, c[0], c[1]).concat(run(inn, c[1], c[0]))), a) });
        add(0, AMBER, mir([[0, .262], [.085, .335], out(.17), inn(0)]), a);
        add(0, PEACH, mir([[0, .56]].concat(run(inn, .32, .66), [[0, .625]])), a);
        add(2, BLUE, mir([[0, .262], at(36, .3), out(.17), [.085, .335]]), a);
        [[0, .34], [.34, .68], [.68, 1]].forEach(function(c){ add(1, GREEN, mir(run(bell, c[0], c[1]).concat(run(arch, c[1], c[0]))), b) });
        add(1, RED, mir([[0, .862], arch(1), bell(1), [.12, .93], [.06, .958], [0, .968]]), b);
        add(1, PEARL, mir([[0, .3], turnIn(out(.17)), turnIn(out(.27)), bell(.07), [0, .43]]), b);
        add(1, CREAM, mir([].concat(run(function(s){ return turnIn(out(s)) }, .27, .37), run(bell, .3, .07))), b);
      }
      side = 1;
      add(0, YELLOW, [[0, .43]].concat(run(inn, 0, .32), [[0, .56]], run(inn, .32, 0).map(function(q){ return [-q[0], q[1]] })), a);
      add(0, CREAM, [[0, .625]].concat(run(inn, .66, 1), run(inn, 1, .66).map(function(q){ return [-q[0], q[1]] })), a);
      add(1, YELLOW, run(arch, 0, .5).concat(run(arch, .5, 0).map(function(q){ return [-q[0], q[1]] })), b);
      add(1, AMBER, run(arch, .5, 1).concat([[0, .85]], run(arch, 1, .5).map(function(q){ return [-q[0], q[1]] })), b);
      add(2, CREAM, [[0, 0], at(36, .125), [0, .262], at(-36, .125)], a);
      add(2, RED, [at(0, .262), at(36, .3), at(72, .262), at(36, .125)], a);
    }
    return all;
    /* a point of the petal, seen from the bell next to it */
    function turnIn(q){ var c = Math.cos(STEP / 2), s = Math.sin(STEP / 2); return [-(q[0] * c - q[1] * s), q[0] * s + q[1] * c] }
  })();
  var sheet = function(R, paint){ var c = document.createElement('canvas'), s = Math.ceil(R * 2.12); c.width = c.height = s; var g = c.getContext('2d'); g.translate(s / 2, s / 2); paint(g); return c };
  var trace = function(g, p, R){ g.beginPath(); p.forEach(function(q){ g.lineTo(q[0] * R, q[1] * R) }); g.closePath() };
  var build = function(o){
    var R = o.d / 2 * dpr, lamps = [[], [], [[0, 0]]], i;
    for(i = 0; i < 5; i++){ lamps[0].push(turn([0, -.68], i * TAU / 5)); lamps[1].push(turn([0, -.71], (i + .5) * TAU / 5)) }
    var glass = function(g, set, lit){
      PANES.forEach(function(p, n){
        if(set >= 0 && p.set !== set) return;
        var m = lit ? 1 + .13 * Math.sin(n * 5.3) : .4 + .07 * Math.sin(n * 7.1), c = p.col.map(function(v, k){ return Math.min(255, v * m * (lit ? 1 : [1, .78, .55][k])) | 0 });
        trace(g, p.pts, R); g.fillStyle = 'rgb(' + c + ')'; g.fill();
      });
    };
    o.dark = sheet(R, function(g){
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = R * .05; glass(g, -1, false); g.shadowBlur = 0;
    });
    o.lit = [0, 1, 2].map(function(set){
      return sheet(R, function(g){
        glass(g, set, true); g.globalCompositeOperation = 'source-atop';
        PANES.forEach(function(p, n){ /* mother-of-pearl: a faint sheen across each shell */
          if(p.set !== set) return; var q = p.pts[0], w = p.pts[p.pts.length >> 1], s = g.createLinearGradient(q[0] * R, q[1] * R, w[0] * R, w[1] * R);
          s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.45 + .15 * Math.sin(n), 'rgba(255,190,110,.12)'); s.addColorStop(1, 'rgba(30,0,0,.34)'); trace(g, p.pts, R); g.fillStyle = s; g.fill();
        });
        g.globalCompositeOperation = 'lighter';
        lamps[set].forEach(function(l){ /* the bulb behind the shell */
          var z = R * .36, s = g.createRadialGradient(l[0] * R, l[1] * R, 0, l[0] * R, l[1] * R, z);
          s.addColorStop(0, 'rgba(255,238,180,1)'); s.addColorStop(.16, 'rgba(255,206,110,.72)'); s.addColorStop(.45, 'rgba(255,120,24,.3)'); s.addColorStop(1, 'rgba(255,60,0,0)');
          g.save(); g.beginPath(); PANES.forEach(function(p){ if(p.set === set) p.pts.forEach(function(q, k){ g[k ? 'lineTo' : 'moveTo'](q[0] * R, q[1] * R) }) }); g.clip(); g.fillStyle = s; g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore();
        });
      });
    });
    o.lead = sheet(R, function(g){ /* brass between the panes */
      g.lineJoin = 'round';
      [[.018, '#1c0d02'], [.009, '#94652a'], [.0032, '#f3d08a']].forEach(function(l){ g.lineWidth = Math.max(l[0] * R, .5); g.strokeStyle = l[1]; PANES.forEach(function(p){ trace(g, p.pts, R); g.stroke() }) });
    });
    /* light thrown on the wall: long soft rays, two sets that cross each other */
    o.rays = [0, 1].map(function(k){
      var c = document.createElement('canvas'), S = c.width = c.height = 420, g = c.getContext('2d'); g.translate(S / 2, S / 2);
      for(var n = 0; n < 10; n++){
        var L = S / 2 * (n % 2 === k ? .98 : .74), w = n % 2 === k ? .085 : .045, s = g.createRadialGradient(0, 0, S * .12, 0, 0, L); s.addColorStop(0, 'rgba(255,222,140,.95)'); s.addColorStop(.5, 'rgba(255,178,76,.42)'); s.addColorStop(1, 'rgba(255,140,30,0)');
        g.save(); g.rotate(n * TAU / 10 + k * .16); g.fillStyle = s; g.globalAlpha = .17;
        for(var e = 9; e > 0; e--){ var q = e / 9 * 1.25; g.beginPath(); g.moveTo(-S * .02 * q, 0); g.lineTo(-L * w * 1.5 * q, -L); g.lineTo(L * w * 1.5 * q, -L); g.lineTo(S * .02 * q, 0); g.fill() } /* many thin layers: soft edges in every browser */
        g.restore();
      }
      return c;
    });
    o.halo = document.createElement('canvas'); o.halo.width = o.halo.height = 128; var h = o.halo.getContext('2d'), r = h.createRadialGradient(64, 64, 14, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,190,90,.8)'); r.addColorStop(.45, 'rgba(255,150,50,.34)'); r.addColorStop(1, 'rgba(255,120,20,0)'); h.fillStyle = r; h.fillRect(0, 0, 128, 128);
  };
  var draw = function(o, t){
    var g = o.g, R = o.d / 2, s = t / 1000 + o.seed, ease = function(v){ v = .5 + .5 * Math.sin(v); return v * v * (3 - 2 * v) };
    /* lamps: petals and bells answer each other, then everything glows together */
    var part = (s / 7 | 0) % 2, petals = part ? .34 + .66 * ease(s * 4.2) : .72 + .28 * ease(s * 2.6), bells = part ? .34 + .66 * ease(s * 4.2 + Math.PI) : .72 + .28 * ease(s * 2.6 + 1), heart = .75 + .25 * ease(s * 3.1);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(-2, -2, o.w + 4, o.h + 4); g.translate(o.w / 2, 0); g.rotate(o.a);
    var mid = o.cord + R, z = R * 3.5;
    g.save(); g.translate(0, mid); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = .5 + .3 * (petals + bells) / 2; g.drawImage(o.halo, -z * .44, -z * .44, z * .88, z * .88);
    g.scale(.55 + .45 * Math.cos(o.tw), 1);
    [[0, petals, 1], [1, bells, -1]].forEach(function(k){ g.save(); g.rotate(k[2] * s * .07 + o.tw * .35); g.globalAlpha = .06 + .94 * Math.pow(k[1], 2.4); g.drawImage(o.rays[k[0]], -z / 2, -z / 2, z, z); g.restore() });
    g.restore();
    g.strokeStyle = '#3b230b'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, o.cord + 2); g.stroke(); g.strokeStyle = 'rgba(240,200,120,.75)'; g.lineWidth = .8; g.stroke();
    g.translate(0, mid); g.scale(Math.cos(o.tw), 1);
    var S = R * 2.12, put = function(c, a){ g.globalAlpha = a; g.drawImage(c, -S / 2, -S / 2, S, S) };
    put(o.dark, 1); put(o.lit[0], petals); put(o.lit[1], bells); put(o.lit[2], heart); put(o.lead, 1); g.globalAlpha = 1;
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
      if(!open && tick % 2 === 0) draw(o, t);
    });
  };
  size(); var later = 0; window.addEventListener('resize', function(){ clearTimeout(later); later = setTimeout(size, 120) });
  requestAnimationFrame(frame);
})();
