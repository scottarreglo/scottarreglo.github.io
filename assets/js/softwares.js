/* Draws the Softwares page from data/softwares.js, and runs the download window. */
(function(){
  "use strict";
  var ROOT = '../', $ = function(id){ return document.getElementById(id) };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] }) };
  var NAMES = { mac: 'Mac', windows: 'Windows' };
  var ICONS = {
    mac: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M2 2h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-4l.5 2H12v1H4v-1h1.5l.5-2H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm.5 1.5v6h11v-6z"/></svg>',
    windows: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 1.5h6v6h-6zM8.5 1.5h6v6h-6zM1.5 8.5h6v6h-6zM8.5 8.5h6v6h-6z"/></svg>'
  };
  var ARROW = '<span class="btn__ico"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 14h10"/></svg></span>';
  $('yr').textContent = new Date().getFullYear();

  /* ---- which computer is this? ---- */
  var device = (function(){
    var ua = navigator.userAgent || '', hint = (navigator.userAgentData && navigator.userAgentData.platform) || '', p = hint || navigator.platform || '';
    if(/iPhone|iPad|iPod|Android/i.test(ua) || /Android/i.test(hint) || (/Mac/i.test(p) && navigator.maxTouchPoints > 1)) return 'phone';
    if(/Win/i.test(p) || /Windows/i.test(ua)) return 'windows';
    if(/Mac/i.test(p) || /Macintosh/i.test(ua)) return 'mac';
    return 'other';
  })();
  /* Macs with an Intel chip: only some browsers can tell, so there is a link to switch as well. */
  var intelMac = false;
  if(device === 'mac' && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
    navigator.userAgentData.getHighEntropyValues(['architecture']).then(function(v){ intelMac = v.architecture === 'x86'; if(app && kind === 'mac') choose('mac', intelMac) }).catch(function(){});

  /* ---- the page ---- */
  var list = (typeof SOFTWARES !== 'undefined') ? SOFTWARES : [];
  var kinds = function(app){ return ['mac', 'windows'].filter(function(k){ return app.get[k] }) };
  $('apps').innerHTML = list.map(function(a){
    return '<article class="app' + (a.tint ? ' app--' + esc(a.tint) : '') + '" id="' + esc(a.slug) + '">' +
      '<div class="app__copy">' +
        '<img class="app__logo" src="' + ROOT + esc(a.logo) + '" alt="" width="104" height="104">' +
        '<h2 class="app__name">' + esc(a.name) + '</h2>' +
        '<p class="app__short">' + esc(a.short) + '</p>' +
        '<div class="app__go">' +
          '<button class="btn btn--get" data-get="' + esc(a.slug) + '" aria-haspopup="dialog">Download free ' + ARROW + '</button>' +
          '<span class="app__on">' + kinds(a).map(function(k){ return NAMES[k] }).join(' and ') + (a.trialDays ? ', ' + a.trialDays + '-day trial' : '') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="app__shot"><img src="' + ROOT + esc(a.poster) + '" alt="' + esc(a.name) + ' on screen" width="1440" height="900"></div>' +
    '</article>';
  }).join('') || '<p class="apps__empty">Nothing here yet.</p>';

  /* ---- the download window ---- */
  var dl = $('dl'), video = $('dlVideo'), pause = $('dlPause'), app = null, kind = null, opener = null, pushed = false;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  var showPause = function(){
    pause.classList.toggle('paused', video.paused);
    pause.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
  };
  video.addEventListener('play', showPause); video.addEventListener('pause', showPause);
  var play = function(){ var p = video.play(); if(p && p.catch) p.catch(showPause) };
  pause.addEventListener('click', function(){ video.paused ? play() : video.pause() });

  var choose = function(k, intel){
    kind = k;
    var g = app.get[k], ks = kinds(app), other = k === 'mac' && g.intel;
    if(other && intel) g = { url: g.intel.url, size: g.intel.size, needs: g.intel.needs, has: g.has, first: g.first };
    $('dlChip').hidden = !other;
    if(other) $('dlChip').innerHTML = intel ? 'Newer Mac with an M chip? <button type="button" class="txt" data-intel="">Get the Apple silicon version</button>' :
      'Older Mac with an Intel chip? <button type="button" class="txt" data-intel="1">Get the Intel version</button>';
    [].forEach.call($('dlSeg').querySelectorAll('.seg__b'), function(b){
      var on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
    });
    $('dlSeg').classList.toggle('second', ks.indexOf(k) === 1);
    $('dlHint').textContent =
      device === 'phone' ? app.name + ' runs on a computer. Open this page there to install it.' :
      device === 'other' ? 'Choose the computer you will install it on.' :
      device === k ? 'Picked for you: this looks like a ' + (k === 'mac' ? 'Mac.' : 'Windows PC.') :
      'This one is for a ' + (k === 'mac' ? 'Mac' : 'Windows PC') + ', not the computer you are on.';
    $('dlGo').href = g.url;
    $('dlGoText').textContent = 'Download ' + (app.trialDays ? app.trialDays + '-day trial' : 'free') + ' for ' + (other && intel ? 'Intel Mac' : NAMES[k]);
    $('dlFacts').textContent = 'Version ' + app.version + ', ' + g.size + '. Needs ' + g.needs + ', ' + app.works + '.';
    $('dlHas').innerHTML = g.has.map(function(x){ return '<li>' + esc(x) + '</li>' }).join('');
    var afterTxt = app.get[kind].after || app.after || '';
    $('dlFirst').textContent = (afterTxt ? afterTxt + ' ' : '') + g.first;
    $('dlDone').hidden = true;
  };

  var open = function(slug, from){
    app = list.filter(function(a){ return a.slug === slug })[0] || null; if(!app) return false;
    opener = from || null;
    $('dlLogo').src = ROOT + app.logo; $('dlName').textContent = app.name; $('dlKind').textContent = app.kind;
    $('dlLong').textContent = app.long; $('dlNote').textContent = app.videoNote || '';
    $('dlTerms').textContent = app.terms || ''; $('dlTerms').hidden = !app.terms;
    $('dlAfterQ').parentNode.hidden = !app.trialDays;
    if(app.trialDays) $('dlAfterQ').textContent = 'After the ' + app.trialDays + ' days';
    if(app.trialDays) $('dlAfter').innerHTML = 'Your version works in full for ' + app.trialDays + ' days, counted from the first time you open it. To keep using it, copy the computer code shown in the app and <a class="txt" href="' + ROOT + '#contact">send it to me</a>. I will send you a key. Your saved work stays.';
    var ks = kinds(app);
    $('dlSeg').innerHTML = (ks.length > 1 ? '<i></i>' : '') + ks.map(function(k){
      return '<button type="button" class="seg__b" role="radio" data-k="' + k + '">' + ICONS[k] + NAMES[k] + '</button>' }).join('');
    [].forEach.call(dl.querySelectorAll('details'), function(d){ d.open = false });
    choose(app.get[device] ? device : ks[0], intelMac);
    video.poster = ROOT + app.poster; video.src = ROOT + app.video;
    dl.classList.add('open'); document.body.classList.add('locked'); dl.scrollTop = 0;
    if(calm) showPause(); else play();
    $('dlClose').focus({preventScroll:true});
    return true;
  };
  var close = function(){
    if(!app) return;
    dl.classList.remove('open'); document.body.classList.remove('locked');
    video.pause(); video.removeAttribute('src'); video.load(); app = null;
    if(opener) opener.focus({preventScroll:true});
  };

  /* The window has its own address, so it can be shared and the Back button closes it. */
  var fromHash = function(){ return (location.hash.match(/^#download-([\w-]+)$/) || [])[1] };
  var leave = function(){ if(pushed){ history.back() } else { history.replaceState(null, '', location.pathname + location.search); close() } };
  $('apps').addEventListener('click', function(e){
    var b = e.target.closest('[data-get]'); if(!b) return;
    if(open(b.dataset.get, b)){ history.pushState(null, '', '#download-' + b.dataset.get); pushed = true }
  });
  window.addEventListener('popstate', function(){ var s = fromHash(); pushed = false; if(s) open(s); else close() });
  $('dlClose').addEventListener('click', leave);
  dl.addEventListener('click', function(e){ if(e.target === dl) leave() });
  document.addEventListener('keydown', function(e){
    if(!app) return;
    if(e.key === 'Escape'){ leave(); return }
    if(e.key !== 'Tab') return;
    var f = [].filter.call(dl.querySelectorAll('a[href],button,summary'), function(x){ return x.offsetParent && x.tabIndex > -1 });
    if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus() }
    else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus() }
  });
  $('dlSeg').addEventListener('click', function(e){ var b = e.target.closest('.seg__b'); if(b) choose(b.dataset.k, intelMac) });
  $('dlSeg').addEventListener('keydown', function(e){
    if(!/^Arrow/.test(e.key)) return;
    var ks = kinds(app), next = ks[(ks.indexOf(kind) + 1) % ks.length]; e.preventDefault(); choose(next, intelMac);
    $('dlSeg').querySelector('[data-k="' + next + '"]').focus();
  });
  $('dlChip').addEventListener('click', function(e){
    var b = e.target.closest('[data-intel]'); if(!b) return;
    choose('mac', !!b.dataset.intel); $('dlChip').querySelector('button').focus();
  });
  $('dlGo').addEventListener('click', function(){
    $('dlDone').innerHTML = '<b>Your download is starting.</b> Thanks! If these apps help you, you can buy the devs a coffee ☕'
      + '<img class="done__qr" src="' + ROOT + 'assets/softwares/tip-gcash.png" alt="GCash InstaPay QR code to tip the developer">'
      + '<span class="done__cap">Open GCash, scan the code, send any amount · fees may apply</span>';
    $('dlDone').hidden = false;
  });
  if(fromHash()) open(fromHash());
})();
