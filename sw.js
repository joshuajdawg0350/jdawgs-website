/* J-Dawgs Industries LLC service worker — makes jdawgsindustries.com installable.
   Network-first for pages (content is never stale), cache-first for icons. */
const CACHE = 'jdawgs-v5';
const PRECACHE = [
  '/',
  '/manifest.webmanifest',
  '/assets/j-icon-192.png',
  '/assets/j-icon-512.png',
  '/assets/j-icon-180.png'
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // The game always loads straight from the site, so an update never mixes old and new files.
  if (new URL(req.url).pathname.startsWith('/springfield-shift/')) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/')))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy));
      return res;
    }))
  );
});
