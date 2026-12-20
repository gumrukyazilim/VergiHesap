// Vergi Hesap Service Worker
const CACHE_NAME = 'vergihesap-v12';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './css/app.css',
  './js/auth.js',
  './js/ui/app.js',
  './js/ui/gorunum.js',
  './js/ui/durum.js',
  './js/ui/kur.js',
  './js/ui/pdf.js',
  './js/engine/vergi.js',
  './js/engine/sayi.js',
  './js/engine/otv.js',
  './js/engine/mtv.js',
  './js/engine/tablolar.js',
  './vendor/html2canvas.min.js',
  './vendor/jspdf.umd.min.js',
  './vendor/firebase-app-compat.js',
  './vendor/firebase-auth-compat.js',
  './vendor/firebase-firestore-compat.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

// Ağ öncelikli, çevrimdışında cache'e düş (HTML her zaman taze gelsin)
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // Sadece kendi origin'imizi yönet; Firebase/Google API istekleri dokunulmadan geçsin
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
