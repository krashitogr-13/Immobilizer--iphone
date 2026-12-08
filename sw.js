// Κρατάει την εφαρμογή στο iPhone για να ανοίγει χωρίς ίντερνετ.
const VERSION = 'immobilizer-v11';
const SHELL = ['./', 'index.html', 'app.css?v=7', 'bg.js?v=1', 'sphere.js?v=2', 'app.js?v=10', 'jszip.min.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const RUNTIME = 'immobilizer-runtime'; // OCR & λογότυπα

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== VERSION && k !== RUNTIME).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // πρώτα το δίκτυο (για ενημερώσεις), αλλιώς από την αποθήκη
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: false }).then(r => r || caches.match('index.html'))));
    return;
  }
  // αρχεία ανάγνωσης κειμένου: μία φορά από το ίντερνετ, μετά από την αποθήκη
  if (/jsdelivr\.net|tessdata|projectnaptha/.test(url.host)) {
    e.respondWith(caches.open(RUNTIME).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
  }
});
