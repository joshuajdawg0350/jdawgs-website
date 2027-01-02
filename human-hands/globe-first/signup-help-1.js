/* ==========================================================================
   Human Hands: nobody gets stuck on the sign-up sheet (Jan 2, 2027).
   1. Somebody who already signed up, in another browser or on another phone, is
      caught the moment they type their phone number or email, and gets a way
      back in: a code texted to the number on that sign-up, or Google. Knowing
      the number never lets anybody in. The server decides.
   2. The driver's license question sits right under the work that needs it, by
      name, with a button that takes that work off.
   3. The last line says what really comes next: the app, then Stripe.
   It only adds to what app.js and extras-5.js put on the page.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__hhHelp || !/\/map(\/|$)/.test(location.pathname)) return; window.__hhHelp = 1;
  var $ = function (q, r) { return (r || document).querySelector(q); }, HH = null, KEY = 'hh.claim.v1', S = {}, busy = false, seen = '', timer = 0, notMe = {};
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; if (S.at && Date.now() - S.at > 3 * 864e5) S = {}; } catch (x) {}
  function keep() { try { if (S.at) localStorage.setItem(KEY, JSON.stringify(S)); else localStorage.removeItem(KEY); } catch (x) {} }
  var digits = function (v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };
  var mailOk = function (v) { return /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v); };
  var full = function () { var w = HH.live.worker; return !!(w && w.id && !(w.missing || []).length); };
  var words = function (x) { return x && x.plain ? x.message : 'That didn’t go through. Check your signal and try again.'; };

  /* ---------- already signed up ---------- */
  function check() {
    var p = $('#w-phone'), m = $('#y-email'); if (!p || full() || $('#hb')) return;
    var ph = digits(p.value), em = m ? m.value.trim().toLowerCase() : ''; if (ph.length !== 10) ph = ''; if (!mailOk(em)) em = ''; if (notMe[ph]) ph = ''; if (notMe[em]) em = '';
    var k = ph + '|' + em; if (k === '|' || k === seen) return; seen = k;
    HH.live.do('taken', { phone: ph, email: em }).then(function (d) { if (d && d.taken && seen === k && !$('#hb')) { S = { phone: ph, email: em, what: d.taken }; panel('found'); } }).catch(function () { if (seen === k) seen = ''; });
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(check, ms); }
  function googleOk() {
    var ua = navigator.userAgent, alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    return !/FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|GSA\/|Twitter|LinkedInApp|Pinterest|; wv\)/i.test(ua) && !(alone && /iPhone|iPad|iPod/i.test(ua));
  }
  function shut() { var o = $('#hb'), f = $('#signform'); if (o) o.remove(); if (f) f.classList.remove('hb-on'); }
  function panel(mode, note) {
    var f = $('#signform'); if (!f) return; shut(); f.classList.add('hb-on');
    var e = mk('section', 'y-box y-now'); e.id = 'hb'; e.dataset.m = mode; var err = mk('p', 'y-e', note || ''); err.setAttribute('role', 'alert');
    var add = function (t, cls, fn) { var b = mk('button', cls, t); b.type = 'button'; b.addEventListener('click', function () { if (!busy) fn(b); }); e.appendChild(b); return b; };
    var run = function (b, a, i, ok) { busy = true; b.disabled = true; err.textContent = ''; HH.live.do(a, i).then(function (d) { busy = false; b.disabled = false; ok(d || {}); }).catch(function (x) { busy = false; b.disabled = false; err.textContent = words(x); }); };
    var field = function (id, label, o) { var l = mk('label', 'y-l', label); l.htmlFor = id; var i = mk('input'); i.id = id; for (var k in o) i.setAttribute(k, o[k]); i.addEventListener('keydown', function (x) { if (x.key === 'Enter') { x.preventDefault(); e.querySelector('.y-go').click(); } }); i.addEventListener('input', function (x) { x.stopPropagation(); err.textContent = ''; }); e.appendChild(l); e.appendChild(i); return i; };
    var claim = function (b) { run(b, 'thatsme', { phone: S.phone, email: S.email }, function () { S.at = Date.now(); keep(); panel('code'); }); };
    var google = function () { if (!googleOk()) return; var a = mk('a', 'y-go two', 'Sign in with Google'); a.href = new URL('../signup.html#hh-signup-manual', location.href.split('#')[0]).href; e.appendChild(a); e.appendChild(mk('p', 'y-h', 'Right away, if your sign-up has your Google email on it.')); };
    if (mode === 'found') {
      e.appendChild(mk('h2', '', 'You’re already signed up')); e.appendChild(mk('p', '', 'That ' + (S.what || 'phone number') + ' is on a sign-up already. Everything you filled in is saved, so don’t do it again.'));
      add('That’s me. Text me a code', 'y-go', claim); e.appendChild(mk('p', 'y-h', 'A person at Human Hands sends it to the number on that sign-up.')); google();
      e.appendChild(err); add('That’s not me. Use a different ' + (S.what || 'phone number'), 'y-link', function () { var x = S.what === 'email' ? $('#y-email') : $('#w-phone'); notMe = {}; seen = ''; S = {}; keep(); shut(); if (x) { x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); x.focus(); } });
    } else if (mode === 'find') {
      e.appendChild(mk('h2', '', 'Get back into your sign-up')); var i = field('hb-find', 'The phone number or email you signed up with', { autocomplete: 'tel', maxlength: '90', autocapitalize: 'none' });
      add('Text me a code', 'y-go', function (b) { var v = i.value.trim(), d = digits(v); S = mailOk(v) ? { email: v.toLowerCase(), phone: '', what: 'email' } : { phone: d, email: '', what: 'phone number' }; if (!S.email && d.length !== 10) { S = {}; err.textContent = 'Type a 10-digit phone number or an email.'; return; } claim(b); });
      google(); e.appendChild(err); add('I haven’t signed up yet', 'y-link', function () { S = {}; keep(); shut(); });
    } else {
      e.appendChild(mk('h2', '', 'Your code is on its way')); e.appendChild(mk('p', '', 'A person at Human Hands texts it to the number on your sign-up, so it can take a while. You can close this and come back. This screen will be here.'));
      var c = field('hb-code', 'Type the code', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '9', placeholder: '123456' });
      add('Open my sign-up', 'y-go', function (b) { if (c.value.replace(/\D/g, '').length !== 6) { err.textContent = 'The code is 6 numbers.'; return; } run(b, 'usecode', { code: c.value }, function (d) { if (!d.ok) { err.textContent = d.msg || 'That’s not the code.'; c.value = ''; c.focus(); return; } S = {}; keep(); shut(); setTimeout(function () { var w = HH.live.worker; HH.nav.go(w && (w.missing || []).length ? 'signup' : w && w.confirmed === false ? 'welcome' : 'mine', { replace: true }); }, 150); }); });
      e.appendChild(err); google(); add('Ask for a new code', 'y-link', claim); add('That wasn’t me. Start over', 'y-link', function () { S = {}; keep(); shut(); });
    }
    f.prepend(e); var h = $('h2', e); h.tabIndex = -1; h.focus({ preventScroll: true }); var v = $('#view'); if (v) v.scrollTop = 0; try { e.scrollIntoView({ block: 'start' }); } catch (x) {}
  }

  /* ---------- the driver's license ---------- */
  var DRIVES = { haul: 'Pick up and deliver', move: 'Moving help', errand: 'Errand' };
  function picks() { return [].slice.call(document.querySelectorAll('#f-w-types input[name=w-type]:checked')).filter(function (x) { return DRIVES[x.value]; }); }
  function list(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  function drive() {
    var box = $('#hd'); if (!box) return; var l = picks(), names = l.map(function (x) { return DRIVES[x.value]; }), ck = $('#y-drive'); box.hidden = !l.length; if ($('#y-drivebox')) $('#y-drivebox').hidden = !l.length;
    if (!l.length || ck && ck.checked) { box.classList.remove('bad'); $('.y-e', box).textContent = ''; }
    if (box.dataset.k === names.join()) return; box.dataset.k = names.join();
    $('.hd-t', box).textContent = list(names) + (l.length === 1 ? ' needs a driver’s license.' : ' need a driver’s license.');
    var off = $('.hd-off', box); off.replaceChildren(); l.forEach(function (x) { var b = mk('button', 'y-link', 'Take off ' + DRIVES[x.value]); b.type = 'button'; b.addEventListener('click', function () { x.checked = false; x.dispatchEvent(new Event('change', { bubbles: true })); drive(); }); off.appendChild(b); });
  }
  function setup() {
    var f = $('#signform'); if (!f || !$('#y-email')) return; if ($('#y-email').dataset.hb) { drive(); return; } $('#y-email').dataset.hb = 1;   // extras-5.js can take its fields out and put them back once it knows who this is
    var again = !!f.dataset.hb; f.dataset.hb = 1; ['#hd', '#hb-top', '#hb-hint'].forEach(function (q) { var o = $(q); if (o) o.remove(); });
    var wrap = function (id) { var e = $('#' + id); return e && (e.closest('.f, .field') || e.parentElement); }, name = wrap('w-name'), tel = wrap('w-phone'), types = $('#f-w-types'), mine = HH.live.worker || {};
    if (!full()) {                                                    // phone and email first, so a sign-up that exists already shows before the long part
      if (name && tel) { name.after(tel); var em = $('#f-y-email'); if (em) tel.after(em); var pay = $('#f-y-pay'), lic = $('#f-y-license'); if (pay && lic) lic.after(pay); }
      var top = mk('button', 'y-link', 'Already signed up? Get back in'); top.type = 'button'; top.id = 'hb-top'; top.addEventListener('click', function () { panel('find'); }); if (name) name.before(top);
      if (!again) f.addEventListener('input', function (x) { if (x.target.id === 'w-phone') later(250); }); var m = $('#y-email'); m.addEventListener('input', function () { later(1200); }); m.addEventListener('blur', function () { later(0); });
      if (S.at) { if (!$('#hb')) panel('code'); } else { later(400); setTimeout(check, 1500); }
    }
    var db = $('#y-drivebox');
    if (types) {
      if (!mine.driveOk) { var lb = $('.lbl', types), hint = mk('p', 'y-h', 'Pick up and deliver, Moving help and Errand need a driver’s license. The rest don’t.'); hint.id = 'hb-hint'; hint.style.margin = '0 0 10px'; if (lb) lb.after(hint); }
      if (db) { var b = mk('div'); b.id = 'hd'; b.hidden = true; b.appendChild(mk('p', 'hd-t')); db.querySelector('span').textContent = 'I have a valid driver’s license, and the car or truck I use is insured.'; b.appendChild(db); var er = mk('p', 'y-e'); er.setAttribute('role', 'alert'); b.appendChild(er); b.appendChild(mk('div', 'hd-off')); types.appendChild(b); if (!again) types.addEventListener('change', function () { setTimeout(drive, 0); }); drive(); }
    }
    var ll = $('#f-y-license .y-l'); if (ll) { ll.textContent = 'Which trade license, and its number'; $('#y-license').after(mk('p', 'y-h', 'Like electrician or plumber. Not your driver’s license.')); }
    if (mine.confirmed) return;
    var n = $('#y-next'); if (n) { n.replaceChildren(mk('b', '', 'Next: the app on your phone.'), ' The next screen has one button that puts Human Hands on your home screen. That confirms your sign-up. After that comes Stripe’s secure page, where you give your routing and account number so your pay can reach you. It takes about 5 minutes. ', mk('span', 'y-co', 'J-Dawgs Industries LLC'), ' never sees those numbers. Then you can take jobs.'); }
    var t = $('#y-tobox .y-h'); if (t && /opens next/.test(t.textContent)) t.textContent = 'Just the name here. Your routing and account numbers go on Stripe’s secure page, after the app is on your phone.';
  }
  function start() {
    var s = mk('style'); s.textContent = '#signform.hb-on>:not(#hb){display:none!important}#hb a.two{text-decoration:none;color:#fff;box-sizing:border-box;margin-top:16px}#hb input{box-sizing:border-box;width:100%;min-height:58px;padding:0 14px;border:1.5px solid #8a8a8a;border-radius:11px;background:#000;color:#fff;font:inherit;font-size:20px;margin:0 0 12px}#hb .y-l{display:block;font-weight:700;margin:8px 0 7px}#hb .y-link{display:block;text-align:left;margin-top:8px}#hb h2:focus{outline:none}#hb .y-h{margin:8px 0 0}' +
      '#hd{border:1.5px solid #4aa3ff;border-radius:12px;padding:14px;margin:12px 0 0}#hd[hidden]{display:none}#hd.bad{border-color:#ff8a7a}#hd .hd-t{margin:0 0 10px;font-weight:700;line-height:1.35}#hd .y-ck{margin:0}#hd .y-link{display:block}#hb-top{display:block;text-align:left}';
    document.head.appendChild(s);
    var real = HH.live.do; HH.live.do = function (a, i) { var r = real.call(HH.live, a, i); if (a !== 'signup') return r; return Promise.resolve(r).catch(function (x) { if (x && (x.code === 'dup' || /is already signed up\./.test(x.message || ''))) setTimeout(function () { var m = $('#y-email'); S = { phone: digits(($('#w-phone') || {}).value), email: m ? m.value.trim().toLowerCase() : '', what: /^That email/.test(x.message) ? 'email' : 'phone number' }; panel('found'); }, 0); throw x; }); };
    window.addEventListener('submit', function (e) {
      if (e.target.id !== 'signform') return;
      if ($('#hb')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      var ck = $('#y-drive'), b = $('#hd'); if (!b || !ck || ck.checked || !picks().length) return;
      e.preventDefault(); e.stopImmediatePropagation(); b.classList.add('bad'); $('.y-e', b).textContent = 'Check the box, or take that work off.'; try { b.scrollIntoView({ block: 'center' }); } catch (x) {} ck.focus({ preventScroll: true });
    }, true);
    var t = 0, soon = function () { clearTimeout(t); t = setTimeout(function () { try { setup(); } catch (x) { console.error(x); } }, 60); }, v = $('#view'); if (v) new MutationObserver(soon).observe(v, { childList: true, subtree: true }); HH.live.on(soon); soon();
  }
  (function wait(n) { HH = window.HumanHands; if (HH && HH.live && HH.nav) return HH.live.practice && !window.__hhFinishTest ? setTimeout(function () { if (!HH.live.practice) start(); }, 3000) : start(); if (n < 200) setTimeout(function () { wait(n + 1); }, 60); })(0);
})();
