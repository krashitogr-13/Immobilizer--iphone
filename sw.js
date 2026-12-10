// Κρατάει την εφαρμογή στο iPhone για να ανοίγει χωρίς ίντερνετ.
const VERSION = 'immobilizer-v13';
const SHELL = ['./', 'index.html', 'app.css?v=9', 'intro.js?v=1', 'bg.js?v=3', 'sphere.js?v=3', 'app.js?v=12', 'features.js?v=1', 'jszip.min.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const RUNTIME = 'immobilizer-runtime'; // OCR & λογότυπα
const INBOX = 'Εισερχόμενα';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== VERSION && k !== RUNTIME).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

/* ---------- Web Share Target: ό,τι κοινοποιείται στην εφαρμογή μπαίνει στα «Εισερχόμενα» (IndexedDB) ----------
   Ίδια δομή με την εφαρμογή (uid/dirty/updated για τον συγχρονισμό). Οι μικρογραφίες φτιάχνονται από την εφαρμογή
   (needThumb), γιατί εδώ δεν υπάρχει DOM. Στο iPhone το Safari δεν δείχνει ακόμα τις PWA στο φύλλο κοινοποίησης·
   όπου υποστηρίζεται (π.χ. Android/Chrome) δουλεύει, αλλού απλώς δεν εμφανίζεται. */
const uid = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
function openDb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('immobilizer', 2);
    r.onupgradeneeded = e => { // πρώτη φορά (δεν έχει ανοίξει ποτέ η εφαρμογή): ίδιο σχήμα με το app.js
      const d = r.result;
      if (e.oldVersion < 1) {
        d.createObjectStore('brands', { keyPath: 'id', autoIncrement: true });
        const it = d.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
        it.createIndex('brandId', 'brandId');
        d.createObjectStore('files');
      }
      if (e.oldVersion < 2) d.createObjectStore('tomb', { keyPath: 'uid' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
const done = tx => new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
const reqP = q => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
const kindOf = t => (t || '').startsWith('video/') ? 'video' : (t || '').startsWith('audio/') ? 'audio' : 'photo';

async function storeShare(form) {
  const db = await openDb();
  const now = Date.now();
  // βρες (ή φτιάξε) τη μάρκα «Εισερχόμενα»
  let tx = db.transaction('brands', 'readwrite');
  const all = await reqP(tx.objectStore('brands').getAll());
  let inbox = all.filter(b => String(b.name || '').trim() === INBOX).sort((a, b) => a.id - b.id)[0];
  let brandId = inbox && inbox.id;
  if (!brandId) brandId = await reqP(tx.objectStore('brands').put({ name: INBOX, notes: '', logo: null, color: null, created: now, uid: uid(), updated: now, dirty: 1 }));
  await done(tx);

  const title = String(form.get('title') || '').trim(), text = String(form.get('text') || '').trim();
  let url = String(form.get('url') || '').trim();
  if (!url) { const m = text.match(/https?:\/\/\S+/); if (m) url = m[0]; }
  const files = form.getAll('files').filter(f => f && typeof f === 'object' && f.size > 0);
  let n = 0;
  for (const f of files) {
    const t = db.transaction(['items', 'files'], 'readwrite');
    const item = { brandId, type: kindOf(f.type), note: [title, text].filter(Boolean).join('\n').slice(0, 2000), created: now + n, date: now, mime: f.type || '',
      name: f.name || '', duration: 0, thumb: null, needThumb: 1, uid: uid(), updated: now + n, dirty: 1, fresh: 1 };
    const id = await reqP(t.objectStore('items').put(item));
    t.objectStore('files').put(f, id);
    await done(t); n++;
  }
  if (url || (!files.length && (text || title))) {
    const t = db.transaction('items', 'readwrite');
    const base = { brandId, created: now + n, date: now, uid: uid(), updated: now + n, dirty: 1, fresh: 1, file: null, mime: null, duration: 0, thumb: null };
    if (url) t.objectStore('items').put(Object.assign(base, { type: 'link', url, title: (title || text.replace(url, '').trim()).slice(0, 200), note: '' }));
    else t.objectStore('items').put(Object.assign(base, { type: 'note', note: [title, text].filter(Boolean).join('\n'), url: null, title: null }));
    await done(t); n++;
  }
  db.close();
  return n;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      let ok = true;
      try { await storeShare(await req.formData()); } catch (err) { ok = false; }
      return Response.redirect(new URL(ok ? './?shared=1' : './?shared=err', self.registration.scope).href, 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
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
