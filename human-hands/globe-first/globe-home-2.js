/* ==========================================================================
   Human Hands: the globe is the app's first screen, in place of the map.

   Load it AFTER app.js (and after extras.js):
     <script src="globe-home.js" defer></script>
   It needs globe-view.html next to it and the globe at ../globe/.

   - The Map tab becomes the Globe tab. The globe shows the live roster and the
     live open jobs, straight from the app, so there is no second feed.
   - Tap a job on the globe, then "Open this job", and it opens ready to pull.
   - The street map still runs where it is needed: placing a job's exact spot
     and showing a worker where to go.
   - If a phone can't draw the globe, or it is too slow, the map shows instead.
   To undo it, remove the line.
   ========================================================================== */
(function () {
  'use strict';
  if (window.top !== window.self || window.__hhGlobeHome) return;
  window.__hhGlobeHome = true;

  var GIVE_UP_MS = 25000;         // slow phones and slow signal get the map after this
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var VIEW = new URL('globe-view.html?embed=1', here).href;
  var GLOBE = new URL('../globe/', here).href;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var HH = null, box = null, frame = null, state = 'off';   // off, loading, ready, failed
  var known = {}, places = null, startedAt = 0, watch = 0;

  /* ---------- live data for the globe ---------- */
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36); }
  function r2(n) { return Math.round(n * 100) / 100; }
  function town(label, spot) {
    var m = /([^,]+),\s*([A-Z]{2})(?:\s+\d{5})?\s*$/.exec(String(label || ''));
    if (!m) return null;
    var name = m[1].trim(), st = m[2], id = 'us-' + st.toLowerCase() + '-' + slug(name);
    if (known[id]) return known[id];
    var at = null, list = (places && places[st]) || [], low = name.toLowerCase();
    for (var i = 0; i < list.length; i++) if (String(list[i][0]).toLowerCase() === low) { at = { lat: list[i][1], lon: list[i][2] }; break; }
    if (!at && spot && isFinite(spot.lat) && isFinite(spot.lng)) at = { lat: spot.lat, lon: spot.lng };
    if (!at) return null;
    return { id: id, name: name, state: st, lat: r2(at.lat), lon: r2(at.lon) };
  }
  function shortName(n) {                                     // first name and last initial, never more
    var p = String(n || '').trim().split(/\s+/); if (!p[0]) return '';
    var last = p.length > 1 ? p[p.length - 1].replace(/[^\p{L}]/gu, '') : '';
    return p[0].replace(/[^\p{L}'’-]/gu, '').slice(0, 24) + (last ? ' ' + last[0].toUpperCase() + '.' : '');
  }
  window.__hhGlobeFeed = function () {
    if (!HH || !HH.live || !HH.live.loaded) return null;
    var L = HH.live, towns = {}, workers = [], jobs = [];
    var keep = function (t) { if (t) towns[t.id] = t; return t; };
    Object.keys(L.workers || {}).forEach(function (k) {
      var w = L.workers[k]; if (!w || w.example || /^test\b/i.test(w.name || '')) return;
      var t = keep(town(w.area)), n = shortName(w.name);
      if (t && n) workers.push({ id: String(w.id || k), name: n, town: t.id });
    });
    Object.keys(L.jobs || {}).forEach(function (k) {
      var j = L.jobs[k]; if (!j || j.example || j.status !== 'open') return;
      var t = keep(town(j.place, j.spot) || town(j.area, j.spot));
      if (t && j.price > 0) jobs.push({ id: String(j.id || k), type: j.type, town: t.id, payUsd: j.price / 100, headline: String(j.title || '').slice(0, 60) });
    });
    var list = Object.keys(towns).map(function (k) { return towns[k]; });
    return { schema: 'hh-globe/1', version: 'live-' + workers.length + '-' + jobs.map(function (j) { return j.id; }).sort().join('.'),
      generatedAt: new Date().toISOString(), towns: list, workers: workers, onJob: [], jobs: jobs };
  };
  function learnTowns() {
    fetch(GLOBE + 'feed/globe.v1.json').then(function (r) { return r.json(); }).then(function (f) {
      (f.towns || []).forEach(function (t) { known[t.id] = t; });
    }).catch(function () {});
    fetch(GLOBE + 'data/places.json').then(function (r) { return r.json(); }).then(function (p) { places = p; }).catch(function () {});
  }

  /* ---------- the globe on screen ---------- */
  function canDraw() {
    try { var g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; }
  }
  function build() {
    box = document.createElement('section');
    box.id = 'globebox'; box.setAttribute('aria-label', 'Human Hands globe'); box.hidden = true;
    box.innerHTML = '<p class="gwait" role="status">Loading the globe<br><button type="button">Use the map instead</button></p>';
    frame = document.createElement('iframe');
    frame.title = 'Human Hands globe'; frame.setAttribute('allow', 'microphone');
    box.appendChild(frame);
    findJobs();
    $('#stage').appendChild(box);
    $('.gwait button', box).addEventListener('click', fail);
  }
  function inside() { try { return frame.contentWindow; } catch (e) { return null; } }
  function fail() {
    if (state === 'failed') return;
    state = 'failed'; clearInterval(watch); watch = 0;
    if (frame) { frame.src = 'about:blank'; frame.remove(); }
    label(); sync();
    try { if (HH.stage && HH.stage.map) HH.stage.map.resize(); } catch (e) {}
  }
  function check() {
    var w = inside(), d = null, s = '';
    try { d = w.document; s = d.documentElement.dataset.globe || ''; } catch (e) {}
    if (state === 'loading') {
      var no = d && d.getElementById('no-globe');
      if (s === 'ready') { state = 'ready'; box.classList.add('on'); }
      else if (s.indexOf('failed') === 0 || (no && !no.hidden)) return fail();
      else if (!box.hidden && !document.hidden && Date.now() - startedAt > GIVE_UP_MS) return fail();
    }
    if (state === 'ready') jobButton(w, d);
  }
  function jobButton(w, d) {                                  // "Open this job" on a job's card
    var card = d.getElementById('card'), sel = null, old = d.querySelector('.hh-pull');
    try { sel = w.HHGlobe.state().selected; } catch (e) {}
    var id = sel && sel.layer === 'jobs' && card && !card.hidden ? String(sel.id) : '';
    if (old && (old.dataset.id !== id || !id)) { old.remove(); old = null; }
    if (!id || old) return;
    Array.prototype.forEach.call(card.querySelectorAll('a[href]'), function (a) { a.style.display = 'none'; });
    var b = d.createElement('button'); b.type = 'button'; b.className = 'hh-pull'; b.dataset.id = id; b.textContent = 'Open this job';
    b.addEventListener('click', function () { location.hash = '#/job/' + encodeURIComponent(id); });
    card.appendChild(b);
  }
  function sync() {
    var on = $('.app').dataset.at === 'map' && state !== 'failed';
    if (on && state === 'off') {
      if (!canDraw()) return fail();
      state = 'loading'; startedAt = Date.now(); frame.src = VIEW; watch = setInterval(check, 400);
    }
    if (box.hidden === on) {
      box.hidden = !on;
      if (on) { if (state === 'loading') startedAt = Date.now(); setTimeout(function () { var w = inside(); try { w.dispatchEvent(new w.Event('resize')); } catch (e) {} }, 60); }
    }
  }

  /* ---------- Find jobs: a list for people who don't know they can just ask ---------- */
  function findJobs() {
    var b = document.createElement('button'); b.id = 'hhfind'; b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.500 15.500 5 5"/></svg><span>Find jobs</span>';
    b.addEventListener('click', openJobs); box.appendChild(b);
    var s = document.createElement('section'); s.id = 'hhjobs'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Open jobs'); box.appendChild(s);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') s.hidden = true; });
  }
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function openJobs() {
    var s = $('#hhjobs'), L = HH.live, feed = window.__hhGlobeFeed() || { jobs: [], towns: [] }, spots = {};
    var set = window.HH_SETTINGS || {}, me = town((L.worker || {}).area) || { lat: (set.START_AT || {}).lat || 37.21, lon: (set.START_AT || {}).lng || -93.29 }, far = {};
    feed.towns.forEach(function (t) { spots[t.id] = t.name + ', ' + t.state; far[t.id] = Math.round(Math.hypot((t.lat - me.lat) * 69, (t.lon - me.lon) * 69 * Math.cos(me.lat * Math.PI / 180)) / 25); });
    var jobs = feed.jobs.slice().sort(function (a, b) { var x = L.jobs[a.id] || {}, y = L.jobs[b.id] || {}; return far[a.town] - far[b.town] || (y.postedAt || 0) - (x.postedAt || 0) || b.payUsd - a.payUsd; });
    s.textContent = '';
    var h = mk('header'), x = mk('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', function () { s.hidden = true; $('#hhfind').focus(); });
    h.appendChild(mk('h2', '', jobs.length ? jobs.length + (jobs.length === 1 ? ' open job' : ' open jobs') : 'No open jobs right now')); h.appendChild(x); s.appendChild(h);
    var go = function (text, to) { var g = mk('button', 'go', text); g.type = 'button'; g.addEventListener('click', function () { s.hidden = true; location.hash = to; }); s.appendChild(g); };
    if (jobs.length) {
      var ul = mk('ul');
      jobs.slice(0, 60).forEach(function (j) {
        var li = mk('li'), b = mk('button'); b.type = 'button';
        b.appendChild(mk('b', '', '$' + (j.payUsd % 1 ? j.payUsd.toFixed(2) : j.payUsd))); b.appendChild(mk('strong', '', j.headline || 'Job')); b.appendChild(mk('span', '', spots[j.town] || ''));
        b.addEventListener('click', function () { s.hidden = true; try { inside().HHGlobe.run('show_entity', { layer: 'jobs', id: j.id }); } catch (e) { location.hash = '#/job/' + encodeURIComponent(j.id); } });
        li.appendChild(b); ul.appendChild(li);
      });
      s.appendChild(ul);
    } else if (L.worker) {
      var on = false; try { on = Notification.permission === 'granted'; } catch (e) {}
      s.appendChild(mk('p', '', on ? 'Your phone will tell you when one goes up that you can do.' : 'Turn on alerts and your phone will tell you when one goes up that you can do.'));
      if (!on) go('Turn on alerts', '#/mine');
    } else { s.appendChild(mk('p', '', 'Sign up and you can get an alert when one goes up. It\u2019s free, 18 and over.')); go('Sign up to work', '#/signup'); }
    s.hidden = false; x.focus();
  }

  /* ---------- names and tabs ---------- */
  var ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.400 12h17.200M12 3.400c2.600 2.400 3.900 5.300 3.900 8.600s-1.300 6.200-3.900 8.600c-2.600-2.400-3.900-5.300-3.900-8.600S9.400 5.800 12 3.400z"/></svg>';
  var mapIcon = '';
  function label() {
    var tab = $('.tabs a[data-tab="map"]'); if (!tab) return;
    var globe = state !== 'failed';
    if (!mapIcon) mapIcon = tab.innerHTML;
    var want = globe ? ICON + '<span>Globe</span>' : mapIcon;
    if (tab.dataset.as !== String(globe)) { tab.dataset.as = String(globe); tab.innerHTML = want; }
  }
  function rename() {
    var b = $('.brand span'); if (b && b.textContent !== 'Human Hands') b.textContent = 'Human Hands';
    if (state === 'failed') return;
    Array.prototype.forEach.call(document.querySelectorAll('#view a[href="#/map"]'), function (a) {
      var walk = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), n;
      while ((n = walk.nextNode())) if (n.nodeValue.trim() === 'Open the map') n.nodeValue = 'Open the globe';
    });
  }

  function start() {
    HH = window.HumanHands;
    if (!HH || !HH.live || !$('#stage') || !$('.app')) return void setTimeout(start, 150);
    var css = document.createElement('style');
    css.textContent =
      '#globebox{position:absolute;inset:0;z-index:7;background:#02040a}#globebox[hidden]{display:none}' +
      '#globebox iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .5s}#globebox.on iframe{opacity:1}' +
      '#globebox .gwait{position:absolute;left:0;right:0;top:42%;margin:0;text-align:center;font-weight:700;color:#fff}#globebox.on .gwait{display:none}' +
      '#globebox .gwait button{margin-top:16px;padding:12px 18px;border:1.5px solid #ffffff80;border-radius:12px;background:none;color:#fff;font:inherit;position:relative;z-index:2}' +
      '#hhfind{position:absolute;z-index:3;left:50%;top:14px;transform:translateX(-50%);display:none;align-items:center;gap:9px;min-height:52px;padding:0 24px;border:2px solid #fff;border-radius:16px;background:#f5a524;color:#140c00;font-family:inherit;font-size:19px;line-height:1;font-weight:800;white-space:nowrap;box-shadow:0 6px 24px #000a;cursor:pointer}#globebox.on #hhfind{display:flex}' +
      '#hhfind svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round}' +
      '#hhjobs{position:absolute;z-index:4;left:0;right:0;bottom:0;max-height:78%;display:flex;flex-direction:column;background:#060b16;border-top:2px solid #f5a524;border-radius:18px 18px 0 0;color:#fff;padding:14px 16px 16px;box-shadow:0 -10px 40px #000c}#hhjobs[hidden]{display:none}' +
      '#hhjobs header{display:flex;align-items:center;justify-content:space-between;gap:12px}#hhjobs h2{margin:0;font-size:21px;font-weight:800;line-height:1.2}#hhjobs .x{min-width:48px;min-height:48px;border:0;background:none;color:#fff;font-family:inherit;font-size:30px;line-height:1;cursor:pointer}' +
      '#hhjobs ul{list-style:none;margin:6px 0 0;padding:0;overflow:auto;overscroll-behavior:contain}#hhjobs li button{display:grid;grid-template-columns:auto 1fr;gap:2px 14px;align-items:center;width:100%;min-height:64px;padding:10px 2px;border:0;border-top:1px solid #ffffff2e;background:none;color:#fff;font:inherit;text-align:left;cursor:pointer}' +
      '#hhjobs li b{grid-row:1/3;min-width:62px;font-size:21px;font-weight:800;color:#ffc04d}#hhjobs li strong{font-weight:700;line-height:1.25}#hhjobs li span{font-size:15px;color:#b9c8e2}#hhjobs p{margin:10px 0 0;color:#d5dff0;line-height:1.45}' +
      '#hhjobs .go{display:block;width:100%;min-height:52px;margin-top:14px;border:0;border-radius:12px;background:#1a6bea;color:#fff;font-family:inherit;font-size:17px;line-height:1.2;font-weight:700;cursor:pointer}' +
      '.tabs a[href*="/globe/"]{display:none!important}.tabs{grid-template-columns:1fr 1fr 1.36fr 1fr 1fr!important}';
    document.head.appendChild(css);
    learnTowns(); build(); label(); rename();
    document.title = 'Human Hands';
    new MutationObserver(sync).observe($('.app'), { attributes: true, attributeFilter: ['data-at'] });
    new MutationObserver(rename).observe($('#view'), { childList: true, subtree: true });
    sync();
  }
  start();
})();
