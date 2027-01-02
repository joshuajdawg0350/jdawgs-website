/* ==========================================================================
   Human Hands: nobody is told they're done until they are.
   Finishing the sheet leads straight to one big install button. The app on their
   phone is what confirms the sign-up, and only that (Jan 2, 2027). After it come
   alerts and going live. Stripe's page is theirs to do when they want their pay. The server keeps who is confirmed.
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
    // somebody who finished the sheet but never installed: the same button, one tap away
    try {
      var me = JSON.parse(localStorage.getItem('hh.map.me.v3')) || {}, srv = (window.HH_SETTINGS || {}).LIVE_SERVER;
      if (me.id && srv) fetch(srv + '/live/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: me.id, key: me.key }) }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ready || d.confirmed !== false || $('#hh-install-now')) return;
        var a = mk('a', '', 'Your sign-up isn’t confirmed yet. Tap here to put the app on your phone.'); a.id = 'hh-install-now'; a.href = new URL('map/#/welcome', location.href).href;
        a.style.cssText = 'display:block;padding:16px 20px;background:#1a6be8;color:#fff;font-weight:800;font-size:18px;line-height:1.35;text-align:center;text-decoration:underline;position:relative;z-index:50'; document.body.prepend(a);
      }).catch(function () {});
    } catch (x) {}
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
      set($('[data-hh-confirm-body]'), 'Open the Human Hands app to finish: fill in the rest of your information, then put the app on your phone with one tap. That’s what confirms your sign-up.');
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
  function sure() { var w = mine(); return !!(w && (w.confirmed === undefined ? inApp() || S.app : w.confirmed)); }
  function unsure() { var w = mine(); return !!(w && w.id && w.confirmed === false && !(w.missing || []).length); }   // the sheet is done, the app isn't on the phone
  function live() { var w = mine(), m = w && HH.live.workers[w.id]; return !!(m && m.live); }
  function steps() {
    var w = mine() || {}, gone = w.missing || [], info = !!w.id && !!w.email && !gone.length;
    if (S.id !== w.id) { S = { id: w.id }; }
    if (live()) S.live = 1;
    var pay = w.payStep, L = [
      { k: 'info', ok: info, name: 'Your information', why: gone.length ? 'Still needed: ' + gone.join(', ') + '.' : 'Everything we need to pay you and match you to jobs.', go: 'Finish my information' },
      { k: 'app', ok: sure(), name: 'The app on your phone', why: 'One tap puts it on your home screen. That confirms your sign-up.', go: 'Install the app' },
      { k: 'bell', ok: alertsOn, name: 'Job alerts', why: 'Your phone tells you when a job you can do goes up.', go: 'Turn on alerts' },
      { k: 'live', ok: !!S.live, name: 'Go live', why: 'Shows you’re ready to work. People see your first name, your work and your town area, never your exact spot.', go: 'Go live' },
      { k: 'pay', opt: true, ok: pay === 'ready', wait: pay === 'checking', name: 'Get paid', why: pay === 'checking' ? 'Stripe is checking your details. Keep working. Your pay goes out by itself when it’s done.' : 'You don’t need this to work. Do it any time. When you earn money, it’s held under your name until Stripe, the company that sends it, has your routing and account number. It takes about 5 minutes.', go: 'Open Stripe’s page' }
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
    if (k === 'app') return HH.nav.go('welcome');
    if (k === 'bell') { var y = $('#y-bell .y-go'); if (y) { y.click(); [1500, 4000, 8000].forEach(function (t) { setTimeout(look, t); }); return; }
      return say('Alerts can’t be turned on right now. If you said no before, allow notifications for Human Hands in your phone’s settings, then come back.'); }
    if (k === 'live') { b.disabled = true; busy = 'live'; HH.gps.look({ good: 300, ms: 12000, max: 120000 }).then(function (f) {
      if (!f) throw { plain: 1, message: 'Your phone didn’t say where it is. Turn on location for Human Hands and try again.' };
      return HH.live.do('live', { on: true, fix: { lat: f.lat, lng: f.lng, acc: f.acc } }); }).then(function () { S.live = 1; keep(); busy = ''; soon(); }).catch(function (e) { busy = ''; b.disabled = false; say(e && e.plain ? e.message : 'That didn’t go through. Try again.'); }); }
  }
  /* ---------- one tap: the install ---------- */
  var sent = 0, trying = '', showHow = false, asked = false, helped = false, led = false, half = false;
  function tell() {                                                   // the phone has the app: the server confirms the sign-up
    var w = mine(); if (!w || !w.id || w.confirmed !== false || sent && Date.now() - sent < 8000) return; sent = Date.now();
    HH.live.do('installed', {}).then(function () { try { localStorage.removeItem('hh.app.on'); } catch (x) {} soon(); }).catch(function () { sent = Date.now() - 5000; setTimeout(soon, 3500); });
  }
  function onPhone() { try { return inApp() || !!localStorage.getItem('hh.app.on'); } catch (x) { return inApp(); } }
  function kind() {
    var I = HH.install, st = I && I.state ? I.state() : '', ua = navigator.userAgent;
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|GSA\/|Twitter|LinkedInApp|Pinterest|; wv\)/i.test(ua)) return iphone ? 'inios' : 'inandroid';
    if (iphone || st === 'ios') return 'ios'; if (st === 'computer') return 'computer'; if (/SamsungBrowser/.test(ua)) return 'samsung'; if (/Firefox/.test(ua)) return 'firefox'; return 'android';
  }
  var ICON = { share: 'M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1', plus: 'M5 4h14v16H5zM12 8v8M8 12h8', dots: 'M12 5.2v.1M12 12v.1M12 18.800v.1', home: 'M4 11.500 12 4l8 7.500M6.500 10v10h11V10', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', copy: 'M9 9h11v11H9zM5 15H4V4h11v1' };
  function pic(n) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[n]); if (n === 'dots') p.setAttribute('stroke-width', '4'); s.appendChild(p); return s; }
  function pics(list) { var ol = mk('ol', 'pics'); list.forEach(function (x) { var li = mk('li'); li.appendChild(pic(x[0])); li.appendChild(mk('span', '', x[1])); ol.appendChild(li); }); return ol; }
  function link(hash) { var I = HH.install, u = I && I.link ? I.link(hash) : location.origin + location.pathname + hash; return u; }
  var passing = 0, noCode = false;
  function carry() {
    var I = HH.install; if (!I) { noCode = true; return; } if (I.code) { if (I.carry) I.carry(true); return; } if (passing || noCode) return; passing = 1;
    HH.live.do('handoff', {}).then(function (d) { passing = 0; if (d && d.code) { I.code = d.code; if (I.carry) I.carry(true); } else noCode = true; soon(); }).catch(function () { passing = 0; noCode = true; setTimeout(function () { noCode = false; soon(); }, 6000); soon(); });
  }   // the sign-up travels with them into the other browser or the iPhone app
  function tap(b) {
    var k = kind();
    if (k === 'inandroid') { location.href = 'intent://' + link('').replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(link('#/welcome')) + ';end'; setTimeout(function () { showHow = true; soon(); }, 1500); return; }
    if (k === 'inios') { location.href = 'x-safari-' + link('#/welcome'); setTimeout(function () { showHow = true; soon(); }, 1500); return; }
    if (k === 'computer') return HH.nav.go('app');
    b.disabled = true; trying = 'Getting it ready…'; soon(); var n = 0;
    (function go() {
      var I = HH.install, e = (I && I.evt) || window.__hhPrompt;
      if (!e || !e.prompt) { if (n++ < 10) return setTimeout(go, 300); trying = ''; showHow = true; return soon(); }
      if (I) I.evt = null; window.__hhPrompt = null; trying = 'Tap Install on your phone’s message.'; soon();
      Promise.resolve(e.prompt()).then(function () { return e.userChoice; }).then(function (c) {
        trying = ''; if (c && c.outcome === 'accepted') { asked = true; } else showHow = true; soon();
      }).catch(function () { trying = ''; showHow = true; soon(); });
    })();
  }
  function copy(b) { var u = link('#/welcome'), ok = function () { b.textContent = 'Link copied'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, old); else old(); function old() { var t = mk('textarea'); t.value = u; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (x) {} t.remove(); } }
  function install(page) {
    var w = mine(), k = kind(), I = HH.install, code = I && I.code, first = String(w.name || '').split(' ')[0], need = ['ios', 'inios', 'inandroid', 'computer'].indexOf(k) >= 0;
    if (need) carry();
    var old = $('#hf'), key = ['install', k, trying, showHow, asked, helped, need && !code && !noCode].join('|'); if (old && old.dataset.k === key && old.parentElement === page) return; if (old) old.remove();
    var e = mk('section', 'one'); e.id = 'hf'; e.dataset.k = key;
    e.appendChild(mk('h1', '', asked ? 'Now open it' : (need ? 'One step left, ' : 'One tap left, ') + first));
    e.appendChild(mk('p', 'lead', asked ? 'Human Hands is going on your home screen. Open it from there and your sign-up is confirmed.' : 'Put the Human Hands app on your phone. That confirms your sign-up, and it’s how you get live jobs and alerts.'));
    var add = function (t, f, cls) { var b = mk('button', cls || '', t); b.type = 'button'; b.addEventListener('click', function () { f(b); }); e.appendChild(b); return b; };
    if (asked) e.appendChild(pics([['home', 'Go to your home screen and tap the Human Hands hand.']]));
    else if (need && !code && !noCode) { var wt = mk('p', 'lead', 'Getting your install ready…'); e.appendChild(wt); setTimeout(soon, 1500); }
    else if (k === 'ios') e.appendChild(pics([['share', 'Tap the Share button. If you don’t see it, tap the three dots first.'], ['plus', 'Scroll down and tap Add to Home Screen, then Add.'], ['home', 'Open Human Hands from your home screen. That confirms you.']]));
    else if (k === 'computer') { e.appendChild(mk('p', 'lead', 'The app goes on your phone. Scan the code with your phone’s camera and it opens right here.')); add('Show me the code', tap); }
    else {
      var b = add(trying || (k === 'inandroid' ? 'Open in Chrome to install' : k === 'inios' ? 'Open in Safari to install' : 'Install the app'), tap, 'big'); b.disabled = !!trying;
      if (k === 'inandroid' || k === 'inios') e.appendChild(mk('p', 'small', 'You’re inside another app, and it can’t put anything on your home screen. Your sign-up comes with you.'));
      if (showHow) {
        if (k === 'inandroid') e.appendChild(pics([['dots', 'Nothing opened? Tap the three dots at the top of this screen.'], ['out', 'Tap Open in Chrome, or Open in browser.']]));
        else if (k === 'inios') e.appendChild(pics([['dots', 'Nothing opened? Tap the three dots or the share button on this screen.'], ['out', 'Tap Open in browser, or Open in Safari.']]));
        else e.appendChild(pics([['dots', k === 'samsung' ? 'Tap the menu, the three lines at the bottom.' : 'Tap the three dots in your browser’s corner.'], ['plus', k === 'samsung' ? 'Tap Add page to, then Home screen.' : 'Tap Add to Home screen, or Install.'], ['home', 'Open Human Hands from your home screen. That confirms you.']]));
        if (k === 'inandroid' || k === 'inios') add('Copy the link instead', copy, 'two');
      }
    }
    if (!asked && k !== 'computer' && k !== 'inandroid' && k !== 'inios') e.appendChild(mk('p', 'small', 'Already have the Human Hands icon on this phone? Open it from there. That confirms you too.'));
    if (showHow || asked || k === 'ios') { if (helped) e.appendChild(mk('p', 'small', 'We know, and somebody will reach out to you. Everything you filled in is saved.')); else add('It won’t go on my phone', function (b) { b.disabled = true; HH.live.do('apphelp', {}).then(function () { helped = true; soon(); }).catch(function (x) { b.disabled = false; say(x && x.plain ? x.message : 'That didn’t go through. Try again.'); }); }, 'link'); }
    var m = mk('p', 'say'); m.setAttribute('role', 'status'); e.appendChild(m); page.prepend(e);
  }
  function say(t) { var n = $('#hf .say'); if (n) n.textContent = t; }

  function draw() {
    if (!HH || HH.live.practice && !window.__hhFinishTest) return;
    money(); var w0 = mine(), path0 = (HH.nav.path || '').split('/')[0], un = unsure();
    if (w0 && w0.id && onPhone()) tell();
    var fresh = half && un; half = !!(w0 && w0.id && (w0.missing || []).length) || !!(HH.live.status === 'live' && !(w0 && w0.id));
    if (un && (fresh || !led)) { led = true; if (fresh || ['map', '', 'app', 'mine', 'signup', 'roster'].indexOf(path0) >= 0) { if (path0 !== 'welcome') { HH.nav.go('welcome', { replace: true }); return soon(); } } }   // back again: the same button, first thing
    if (!w0) led = false;
    document.documentElement.classList.toggle('hf-one', un);
    if (un && path0 === 'welcome' && $('#view .page')) { var gp = $('#hfpill'); if (gp) gp.remove(); return install($('#view .page')); }
    var w = mine(), path = (HH.nav.path || '').split('/')[0], L = w && w.id ? steps() : [], C = L.filter(function (s) { return !s.opt; }), done = C.filter(function (s) { return s.ok; }).length, all = C.length > 0 && done === C.length;
    if (w && w.id && all && !S.toldAll && (!('Notification' in window) || Notification.permission === 'granted')) {   // the confirmation: once, only when every step is true
      S.toldAll = 1; if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) return r.showNotification('You’re all set', { body: w.tier === 3 && !w.licenseOk ? 'Your Human Hands sign-up is finished. Licensed jobs open up after we check your license.' : 'Your Human Hands sign-up is finished. You can take jobs now.', icon: 'icons/icon-192.png', tag: 'hh-done', data: { to: '#/map' } }); }).catch(function () {});
    }
    if (w && w.id) keep();
    // the globe: one button until every step is done
    var pill = $('#hfpill'), globe = $('#globebox');
    if (globe && L.length && !all) { if (!pill) { pill = mk('button'); pill.id = 'hfpill'; pill.type = 'button'; pill.addEventListener('click', function () { HH.nav.go(unsure() ? 'welcome' : 'mine'); }); globe.appendChild(pill); } var pt = un ? 'Confirm your sign-up: install the app' : 'Finish setup: ' + done + ' of ' + C.length + ' done'; if (pill.textContent !== pt) pill.textContent = pt; } else if (pill) pill.remove();
    var page = $('#view .page'), old = $('#hf');
    if (!L.length || (path !== 'mine' && path !== 'welcome') || !page) { if (old) old.remove(); return; }
    var hello = $('.hello h1', page); if (hello) { var first = String(w.name || '').split(' ')[0], want = all ? 'You’re all set, ' + first : sure() && !(w.missing || []).length ? 'You’re confirmed, ' + first : 'Almost there, ' + first; if (hello.textContent !== want) hello.textContent = want; }
    var lic = w.tier === 3 && !w.licenseOk, key = [path, done, all, lic, S.asked, inApp(), L.map(function (s) { return s.ok + s.why; })].join('|');
    if (old && old.dataset.k === key && old.parentElement === page) return;
    if (old) old.remove();
    var e = mk('section'); e.id = 'hf'; e.dataset.k = key; if (all) e.className = 'all';
    e.appendChild(mk('h2', '', all ? 'You’re all set' : sure() && !(w.missing || []).length ? 'Your sign-up is confirmed' : 'You’re not finished yet'));
    e.appendChild(mk('p', 'lead', all ? (lic ? 'You can take open and skilled jobs now. Licensed jobs open up after we look up your license.' : 'You can take jobs now.' + (w.payStep === 'todo' ? ' One thing is up to you: setting up how you get paid. Your pay is held for you until then.' : '')) : done + ' of ' + C.length + ' steps done. Finish them and you can take jobs.' + (sure() && !inApp() ? ' Human Hands is on your home screen. Open it from there from now on.' : '')));
    var ol = mk('ol'), next = L.filter(function (s) { return !s.ok && !s.wait; })[0], opt = L.filter(function (s) { return s.opt && !s.ok && !s.wait; })[0];
    L.forEach(function (s, i) {
      var li = mk('li', s.ok ? 'ok' : s === next || s === opt || s.wait ? 'now' : ''), d = mk('div'); li.appendChild(mk('i', '', s.ok ? '✓' : s.opt ? '$' : String(i + 1))); d.appendChild(mk('strong', '', s.name + (s.ok ? ': done' : '')));
      if (s === next || s === opt) { d.appendChild(mk('span', '', s.why)); var b = mk('button', '', s.go); b.type = 'button'; b.addEventListener('click', function () { act(s.k, b); }); d.appendChild(b); }
      else if (s.wait) d.appendChild(mk('span', '', s.why));
      li.appendChild(d); ol.appendChild(li);
    });
    if (w.tier === 3) { var l2 = mk('li', w.licenseOk ? 'ok' : ''), d2 = mk('div'); l2.appendChild(mk('i', '', w.licenseOk ? '✓' : '•')); d2.appendChild(mk('strong', '', w.licenseOk ? 'License: checked' : 'License: we’re looking it up')); if (!w.licenseOk) d2.appendChild(mk('span', '', 'Nothing for you to do. You can’t take licensed jobs until it’s checked.')); l2.appendChild(d2); ol.appendChild(l2); }
    e.appendChild(ol); var m = mk('p', 'say'); m.setAttribute('role', 'status'); e.appendChild(m);
    money();
    var note = $('#y-set p b'); if (note && /^Put the app on your phone first/.test(note.textContent) && sure()) note.textContent = 'Human Hands never sees your numbers.';
    var h = $('.hello', page); if (h && h.parentElement === page) h.after(e); else page.prepend(e);
    document.documentElement.classList.toggle('hf-early', !all);
  }
  // extras-5.js says jobs wait for Stripe. They don't any more: the pay does
  function money() {
    var z = $('#y-set'); if (!z || z.dataset.m) return; z.dataset.m = 1; var h = $('h2', z), p = $('p', z); if (!h || !p) return;
    if (/^One step left/.test(h.textContent)) h.textContent = 'Get paid: Stripe’s page';
    p.textContent = p.textContent.replace('You’re on the map. To take jobs, finish Stripe’s page so your pay can reach you.', 'You can work without this. Your pay is held under your name until you finish Stripe’s page, then it goes out by itself.').replace('You’re on the map. You can take jobs the moment Stripe says yes. That’s usually', 'You can keep taking jobs. Your pay goes out by itself the moment Stripe says yes. That’s usually');
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(function () { try { draw(); } catch (x) { console.error(x); } }, 90); }
  function start() {
    var s = mk('style'); s.textContent = '#hf{border:2px solid #f5a524;border-radius:16px;padding:18px 16px;margin:0 0 18px;background:#0b1222;color:#fff}#hf.all{border-color:#35c27a}#hf h2{margin:0;font-size:23px;font-weight:800;line-height:1.2}#hf p{margin:6px 0 0;line-height:1.4;color:#dbe5f6}#hf .say:empty{display:none}#hf .say{color:#ffc04d;margin-top:12px}' +
      '#hf ol{list-style:none;margin:14px 0 0;padding:0}#hf li{display:grid;grid-template-columns:34px 1fr;gap:12px;padding:11px 0;border-top:1px solid #ffffff2e;color:#a9b7d0}#hf li i{width:32px;height:32px;border-radius:50%;border:2px solid #6f83a5;display:grid;place-items:center;font-style:normal;font-weight:800}#hf li.now,#hf li.ok{color:#fff}#hf li.now i{border-color:#f5a524;background:#f5a524;color:#140c00}#hf li.ok i{border-color:#35c27a;background:#35c27a;color:#04140b}' +
      '#hf strong{display:block;font-weight:700;line-height:32px}#hf span{display:block;line-height:1.4;color:#dbe5f6}#hf button{width:100%;min-height:54px;margin-top:12px;border:0;border-radius:12px;background:#1a6bea;color:#fff;font-family:inherit;font-size:18px;font-weight:800;cursor:pointer}#hf button:disabled{opacity:.55}' +
      '#hf.one{border:0;background:none;padding:6px 0 0}#hf.one h1{margin:0;font-size:34px;font-weight:800;line-height:1.1}#hf.one .lead{font-size:18px;margin-top:10px}#hf .big{min-height:76px;font-size:24px;margin-top:22px;box-shadow:inset 0 0 0 3px #1a6bea,inset 0 0 0 5px #fff}#hf .small{font-size:16px;margin-top:16px}#hf .two{background:#000;box-shadow:inset 0 0 0 2px #fff}#hf .link{background:none;text-decoration:underline;font-size:17px;min-height:48px;margin-top:10px}' +
      '#hf .pics{counter-reset:n;margin-top:18px}#hf .pics li{grid-template-columns:58px 1fr;align-items:center;color:#fff;padding:14px 0}#hf .pics svg{width:54px;height:54px;padding:12px;border:2px solid #fff;border-radius:13px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#hf .pics span{font-size:19px;color:#fff;font-weight:700}' +
      '.hf-one #view .page:has(>#hf.one)>:not(#hf){display:none!important}.hf-one #y-set{display:none!important}' +
      '#hfpill{position:absolute;z-index:3;left:50%;top:76px;transform:translateX(-50%);min-height:44px;padding:0 18px;border:2px solid #f5a524;border-radius:22px;background:#0b1222;color:#fff;font-family:inherit;font-size:16px;font-weight:700;white-space:nowrap;cursor:pointer}' +
      '.hf-early .page>#y-bell,.hf-early .x-get{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}';
    document.head.appendChild(s);
    // no pulling a job until every step is done
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-do="pull"]'); if (!b || HH.live.practice && !window.__hhFinishTest) return;
      var w = mine(); if (!w || !w.id || steps().every(function (s) { return s.ok || s.opt; })) return;
      e.preventDefault(); e.stopImmediatePropagation(); HH.nav.go(unsure() ? 'welcome' : 'mine');
    }, true);
    HH.live.on(soon); if (HH.install && HH.install.on) HH.install.on(soon); addEventListener('hashchange', soon); addEventListener('appinstalled', function () { try { localStorage.setItem('hh.app.on', '1'); } catch (x) {} sent = 0; asked = true; soon(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { look(); soon(); } });
    var v = $('#view'); if (v) new MutationObserver(function (m) { if (!m.every(function (x) { return x.target.closest && x.target.closest('#hf'); })) soon(); }).observe(v, { childList: true, subtree: true });
    setInterval(look, 5000); look(); soon(); [1500, 5000].forEach(function (d) { setTimeout(soon, d); });
  }
  (function wait(n) { HH = window.HumanHands; if (HH && HH.live && HH.nav) return start(); if (n < 200) setTimeout(function () { wait(n + 1); }, 60); })(0);
})();
