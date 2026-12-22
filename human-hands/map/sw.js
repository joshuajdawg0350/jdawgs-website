/* ==========================================================================
   Keeps the app on the phone, so it opens fast and still opens with no signal.
   Jobs are never kept here: those always come live from the server.
   ========================================================================== */
const V = '02cbeae36b', SHELL = 'hh-app-' + V, TILES = 'hh-streets-1', KEEP = 900;
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'maplibre.js', 'settings.js', 'manifest.webmanifest', 'fonts/sign.woff2', 'data/metro.json', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); if (!self.registration.active) self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('hh-app-') && k !== SHELL) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('message', e => { if (e.data === 'take-over') self.skipWaiting(); });
let puts = 0;
async function streets(req) {                                                         // map pieces: from the phone first, they rarely change
  const c = await caches.open(TILES), hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok && r.status === 200) { c.put(req, r.clone()).catch(() => {}); if (++puts % 60 === 0) { const k = await c.keys(); for (const q of k.slice(0, Math.max(0, k.length - KEEP))) await c.delete(q); } } return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return; if (/\.pbf(\?|$)/.test(u.pathname)) { e.respondWith(streets(e.request)); return; }
  if (u.origin !== location.origin) { if (/\/planet$/.test(u.pathname)) e.respondWith((async () => { const c = await caches.open(TILES); try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { const h = await c.match(e.request); if (h) return h; throw x; } })()); return; }
  if (u.pathname.includes('/live')) return;                                           // the live line is never answered from memory
  const base = new URL('./', location.href).pathname; if (!u.pathname.startsWith(base)) return;
  if (e.request.mode === 'navigate' || /settings\.js$/.test(u.pathname)) { e.respondWith((async () => { const c = await caches.open(SHELL), key = e.request.mode === 'navigate' ? 'index.html' : 'settings.js'; try { const r = await Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]); if (r.ok) { if (e.request.mode !== 'navigate' || /(\/|index\.html)$/.test(u.pathname)) c.put(key, r.clone()); return r; } throw new Error(r.status); } catch (x) { return (await c.match(key)) || Response.error(); } })()); return; }
  e.respondWith((async () => { const c = await caches.open(SHELL), hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; })());
});
