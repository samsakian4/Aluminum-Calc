const CACHE = 'rolling-time-v1';
const FILES = ['./', 'index.html', 'calc.js', 'app.js', 'manifest.webmanifest', 'vazirmatn.woff2', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('rolling-time-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// اول شبکه (تا به‌روزرسانی فوراً برسد)، در حالت آفلاین از کش
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
