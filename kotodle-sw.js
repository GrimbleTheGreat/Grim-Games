// Offline support for ことドル (Kotodle). Only handles Kotodle's own files.
const CACHE = 'kotodle-v3';
const FILES = ['kotodle.html', 'kotodle-words.js', 'kotodle.webmanifest', 'images/kotodle-icon-192.png', 'images/kotodle-icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('kotodle-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const isOurs = url.origin === location.origin && FILES.some(f => url.pathname.endsWith('/' + f));
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || !(isOurs || isFont)) return;
  // Network first so updates show up; fall back to cache when offline.
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
