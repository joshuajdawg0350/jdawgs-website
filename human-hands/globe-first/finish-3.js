/* ==========================================================================
   Human Hands: nobody is told they're done until they are.
   The steps: their information, Stripe's page so they can be paid, the app on
   their phone, alerts, and live. The Stripe step is here because the server
   won't let anyone take a job until Stripe clears them (Jan 2, 2027).
   In the app it puts one checklist at the top of My jobs and the page after
   sign-up, and a button on the globe until all of them are done.
   On the website's sign-up page it only fixes words that said "You're in" early.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__hhFinish) return; window.__hhFinish = 1;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  /* ---------- the website ---------- */
  if (!/\/map(\/|$)/.test(location.pathname)) {
    // the short form opens the app and carries what they typed. Nothing goes to the old list.
    var form = $('#hh-manual-form');
    if (form) window.addEventListener('submit', function (e) {
      if (e.target !== form) return; e.preventDefault(); e.stopImmediatePropagation();
      var f = function (n) { var x = form.elements.namedItem(n); return x ? x.value.trim().slice(0, 90) : ''; }, st = $('[data-hh-manual-status]');
      if (!/^\S+\s+\S/.test(f('name'))) { if (st) st.textContent = 'Please type your first and last name.'; form.elements.namedItem('name').focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(f('email'))) { if (st) st.textContent = 'Please type your email address.'; form.elements.namedItem('email').focus(); return; }
      try { localStorage.setItem('hh.site.signup', JSON.stringify({ name: f('name'), city: f('city'), phone: f('phone'), email: f('email'), at: Date.now() })); } catch (x) {}
      location.href = new URL('map/#/signup', location.href).href;
    }, true);
    var box = $('#hh-confirm'); if (!box) return;
    var set = function (n, t) { if (n && n.textContent !== t) n.textContent = t; };
    var fix = function () {
      set($('[data-hh-confirm-title]'), 'Your first step is saved. You’re not finished yet.');
      set($('[data-hh-confirm-body]'), 'Open the Human Hands app to finish: fill in the rest of your information, set up how you get paid, put the app on your phone, turn on alerts and go live. You can’t take jobs until that’s done.');
      if (!$('#hh-finish-now')) { var a = mk('a', 'btn btn-primary', 'Finish my sign-up'); a.id = 'hh-finish-now'; a.href = new URL('map/#/signup', location.href).href; var b = $('[data-hh-confirm-body]'); if (b) b.after(a); }
      var old = $('#hh-app-step'); if (old) old.style.display = 'none';
    };
    fix(); new MutationObserver(fix).observe(box, { childList: true, subtree: true, characterData: true });
    return;
  }

  /* ---------- the app ---------- */
  var HH = null, KEY = 'hh.finish.v1', S = {}, alertsOn = false, busy = '', last = '';
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var inApp = function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; };
  var iphone = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  function mine() { return HH.live.worker || null; }
  function live() { var w = mine(), m = w && HH.live.workers[w.id]; return !!(m && m.live); }
  function steps() {
    var w = mine() || {}, gone = w.missing || [], info = !!w.id && !!w.email && !gone.length;
    if (S.id !== w.id) { S = { id: w.id }; }
    if (inApp()) S.app = 1; if (live()) S.live = 1;
    var pay = w.payStep, L = [
      { k: 'info', ok: info, name: 'Your information', why: gone.length ? 'Still needed: ' + gone.join(', ') + '.' : 'Everything we need to pay you and match you to jobs.', go: 'Finish my information' },
      { k: 'pay', ok: pay === 'ready', wait: pay === 'checking', name: 'How you get paid', why: pay === 'checking' ? 'Stripe is checking your details. Nothing for you to do. You can take jobs when it’s done.' : 'Stripe is the company that sends you your money. Give them your routing and account number on their page. It takes about 5 minutes. You can’t take jobs until it’s done.', go: 'Open Stripe’s page' },
      { k: 'app', ok: !!S.app, name: 'The app on your phone', why: 'Put it on your home screen, then open it from there.', go: 'Install the app' },
      { k: 'bell', ok: alertsOn && !!S.app, name: 'Job alerts', why: 'Your phone tells you when a job you can do goes up.', go: 'Turn on alerts' },
      { k: 'live', ok: !!S.live, name: 'Go live', why: 'Shows you’re ready to work. People see your first name, your work and your town area, never your exact spot.', go: 'Go live' }
    ];
    return pay && pay !== 'off' ? L : L.filter(function (s) { return s.k !== 'pay'; });
  }
  function look() {                                                   // is this phone really signed up for alerts?
    if (!('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') { if (alertsOn) { alertsOn = false; soon(); } return; }
    navigator.serviceWorker.getRegistration().then(function (r) { return r && r.pushManager ? r.pushManager.getSubscription() : null; }).then(function (s) { if (!!s !== alertsOn) { alertsOn = !!s; soon(); } }).catch(function () {});
  }
  function act(k, b) {
    if (k === 'info') return HH.nav.go('signup');
    if (k === 'pay') { var z = $('#y-set .y-go'); if (z) { z.click(); [1500, 4000, 9000].forEach(function (t) { setTimeout(function () { var n = $('#y-set p b'); if (n) say(n.textContent); }, t); }); return; } return say('Stripe’s page didn’t open. Close the app, open it again and try once more.'); }
    if (k === 'app') { var p = window.__hhPrompt; if (p && p.prompt && !iphone) { p.prompt(); if (p.userChoice) p.userChoice.then(function (c) { window.__hhPrompt = null; if (c && c.outcome === 'accepted') { S.asked = 1; keep(); soon(); } }); } else HH.nav.go('app'); return; }
    if (k === 'bell') { var y = $('#y-bell .y-go'); if (y) { y.click(); [1500, 4000, 8000].forEach(function (t) { setTimeout(look, t); }); return; }
      return say('Alerts can’t be turned on right now. If you said no before, allow notifications for Human Hands in your phone’s settings, then come back.'); }
    if (k === 'live') { b.disabled = true; busy = 'live'; HH.gps.look({ good: 300, ms: 12000, max: 120000 }).then(function (f) {
      if (!f) throw { plain: 1, message: 'Your phone didn’t say where it is. Turn on location for Human Hands and try again.' };
      return HH.live.do('live', { on: true, fix: { lat: f.lat, lng: f.lng, acc: f.acc } }); }).then(function () { S.live = 1; keep(); busy = ''; soon(); }).catch(function (e) { busy = ''; b.disabled = false; say(e && e.plain ? e.message : 'That didn’t go through. Try again.'); }); }
  }
  function say(t) { var n = $('#hf .say'); if (n) n.textContent = t; }

  function draw() {
    if (!HH || HH.live.practice && !window.__hhFinishTest) return;
    var w = mine(), path = (HH.nav.path || '').split('/')[0], L = w && w.id ? steps() : [], done = L.filter(function (s) { return s.ok; }).length, all = L.length > 0 && done === L.length;
    if (w && w.id && all && !S.toldAll && (!('Notification' in window) || Notification.permission === 'granted')) {   // the confirmation: once, only when every step is true
      S.toldAll = 1; if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) return r.showNotification('You’re all set', { body: w.tier === 3 && !w.licenseOk ? 'Your Human Hands sign-up is finished. Licensed jobs open up after we check your license.' : 'Your Human Hands sign-up is finished. You can take jobs now.', icon: 'icons/icon-192.png', tag: 'hh-done', data: { to: '#/map' } }); }).catch(function () {});
    }
    if (w && w.id) keep();
    // the globe: one button until every step is done
    var pill = $('#hfpill'), globe = $('#globebox');
    if (globe && L.length && !all) { if (!pill) { pill = mk('button'); pill.id = 'hfpill'; pill.type = 'button'; pill.addEventListener('click', function () { HH.nav.go('mine'); }); globe.appendChild(pill); } var pt = 'Finish setup: ' + done + ' of ' + L.length + ' done'; if (pill.textContent !== pt) pill.textContent = pt; } else if (pill) pill.remove();
    var page = $('#view .page'), old = $('#hf');
    if (!L.length || (path !== 'mine' && path !== 'welcome') || !page) { if (old) old.remove(); return; }
    var hello = $('.hello h1', page); if (hello) { var first = String(w.name || '').split(' ')[0], want = all ? 'You’re all set, ' + first : 'Almost there, ' + first; if (hello.textContent !== want) hello.textContent = want; }
    var lic = w.tier === 3 && !w.licenseOk, key = [path, done, all, lic, S.asked, inApp(), L.map(function (s) { return s.ok + s.why; })].join('|');
    if (old && old.dataset.k === key && old.parentElement === page) return;
    if (old) old.remove();
    var e = mk('section'); e.id = 'hf'; e.dataset.k = key; if (all) e.className = 'all';
    e.appendChild(mk('h2', '', all ? 'You’re all set' : 'You’re not finished yet'));
    e.appendChild(mk('p', 'lead', all ? (lic ? 'You can take open and skilled jobs now. Licensed jobs open up after we look up your license.' : 'Your information is in, you’re set up to get paid, the app is on your phone, alerts are on, and you’ve gone live. You can take jobs.') : done + ' of ' + L.length + ' steps done. ' + (L.length - done === 1 && L.some(function (s) { return s.wait; }) ? 'The last one is Stripe’s, and you can take jobs when it’s done.' : 'Finish them all and you can take jobs.')));
    var ol = mk('ol'), next = L.filter(function (s) { return !s.ok && !s.wait; })[0];
    L.forEach(function (s, i) {
      var li = mk('li', s.ok ? 'ok' : s === next || s.wait ? 'now' : ''), d = mk('div'); li.appendChild(mk('i', '', s.ok ? '✓' : String(i + 1))); d.appendChild(mk('strong', '', s.name + (s.ok ? ': done' : '')));
      if (s === next) { d.appendChild(mk('span', '', s.k === 'app' && S.asked && !inApp() ? 'Installed. Now close this page and open Human Hands from your home screen to do the rest.' : s.why)); var b = mk('button', '', s.go); b.type = 'button'; b.addEventListener('click', function () { act(s.k, b); }); d.appendChild(b); }
      else if (s.wait) d.appendChild(mk('span', '', s.why));
      li.appendChild(d); ol.appendChild(li);
    });
    if (w.tier === 3) { var l2 = mk('li', w.licenseOk ? 'ok' : ''), d2 = mk('div'); l2.appendChild(mk('i', '', w.licenseOk ? '✓' : '•')); d2.appendChild(mk('strong', '', w.licenseOk ? 'License: checked' : 'License: we’re looking it up')); if (!w.licenseOk) d2.appendChild(mk('span', '', 'Nothing for you to do. You can’t take licensed jobs until it’s checked.')); l2.appendChild(d2); ol.appendChild(l2); }
    e.appendChild(ol); var m = mk('p', 'say'); m.setAttribute('role', 'status'); e.appendChild(m);
    var h = $('.hello', page); if (h && h.parentElement === page) h.after(e); else page.prepend(e);
    document.documentElement.classList.toggle('hf-early', !all);
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(function () { try { draw(); } catch (x) { console.error(x); } }, 90); }
  function start() {
    var s = mk('style'); s.textContent = '#hf{border:2px solid #f5a524;border-radius:16px;padding:18px 16px;margin:0 0 18px;background:#0b1222;color:#fff}#hf.all{border-color:#35c27a}#hf h2{margin:0;font-size:23px;font-weight:800;line-height:1.2}#hf p{margin:6px 0 0;line-height:1.4;color:#dbe5f6}#hf .say:empty{display:none}#hf .say{color:#ffc04d;margin-top:12px}' +
      '#hf ol{list-style:none;margin:14px 0 0;padding:0}#hf li{display:grid;grid-template-columns:34px 1fr;gap:12px;padding:11px 0;border-top:1px solid #ffffff2e;color:#a9b7d0}#hf li i{width:32px;height:32px;border-radius:50%;border:2px solid #6f83a5;display:grid;place-items:center;font-style:normal;font-weight:800}#hf li.now,#hf li.ok{color:#fff}#hf li.now i{border-color:#f5a524;background:#f5a524;color:#140c00}#hf li.ok i{border-color:#35c27a;background:#35c27a;color:#04140b}' +
      '#hf strong{display:block;font-weight:700;line-height:32px}#hf span{display:block;line-height:1.4;color:#dbe5f6}#hf button{width:100%;min-height:54px;margin-top:12px;border:0;border-radius:12px;background:#1a6bea;color:#fff;font-family:inherit;font-size:18px;font-weight:800;cursor:pointer}#hf button:disabled{opacity:.55}' +
      '#hfpill{position:absolute;z-index:3;left:50%;top:76px;transform:translateX(-50%);min-height:44px;padding:0 18px;border:2px solid #f5a524;border-radius:22px;background:#0b1222;color:#fff;font-family:inherit;font-size:16px;font-weight:700;white-space:nowrap;cursor:pointer}' +
      '.hf-early .page>#y-bell,.hf-early .x-get{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}';
    document.head.appendChild(s);
    // no pulling a job until every step is done
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-do="pull"]'); if (!b || HH.live.practice && !window.__hhFinishTest) return;
      var w = mine(); if (!w || !w.id || steps().every(function (s) { return s.ok; })) return;
      e.preventDefault(); e.stopImmediatePropagation(); HH.nav.go('mine');
    }, true);
    HH.live.on(soon); addEventListener('hashchange', soon); addEventListener('appinstalled', function () { S.asked = 1; keep(); soon(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { look(); soon(); } });
    var v = $('#view'); if (v) new MutationObserver(function (m) { if (!m.every(function (x) { return x.target.closest && x.target.closest('#hf'); })) soon(); }).observe(v, { childList: true, subtree: true });
    setInterval(look, 5000); look(); soon(); [1500, 5000].forEach(function (d) { setTimeout(soon, d); });
  }
  (function wait(n) { HH = window.HumanHands; if (HH && HH.live && HH.nav) return start(); if (n < 200) setTimeout(function () { wait(n + 1); }, 60); })(0);
})();
