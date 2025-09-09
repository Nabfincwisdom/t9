
const CACHE_NAME = 'frm-quiz-v10-' + (self.registration ? self.registration.scope : Math.random());
const ASSETS = [
  './',
  'index.html',
  'all.html',
  'audit.html',
  'data.json',
  'manifest.webmanifest',
  'offline.html',
  'icon-192.png',
  'icon-512.png',
  'images/q32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => !k.includes('frm-quiz-v10')).map(k => caches.delete(k)))).then(self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(resp => {
        const respClone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, respClone));
        return resp;
      }).catch(() => caches.match('offline.html'));
    })
  );
});
