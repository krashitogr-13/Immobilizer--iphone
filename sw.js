// Κρατάει την εφαρμογή στο iPhone για να ανοίγει χωρίς ίντερνετ.
const VERSION = 'immobilizer-v17';
const SHELL = ['./', 'index.html', 'app.css?v=12', 'intro.js?v=4', 'bg.js?v=4', 'sphere.js?v=4', 'app.js?v=15', 'features.js?v=4', 'am.js?v=1', 'jszip.min.js', 'manifest.webmanifest', 'icons/intro-logo.webp',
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
/* Είδος αρχείου: η «υπογραφή» (πρώτα bytes) όταν είναι σίγουρη, αλλιώς MIME, αλλιώς κατάληξη. Το iPhone δίνει συχνά HEIC χωρίς τύπο. */
const EXT_KIND = { heic: 'photo', heif: 'photo', hif: 'photo', jpg: 'photo', jpeg: 'photo', png: 'photo', webp: 'photo', gif: 'photo', avif: 'photo',
  mov: 'video', mp4: 'video', m4v: 'video', webm: 'video', '3gp': 'video', m4a: 'audio', mp3: 'audio', aac: 'audio', wav: 'audio', ogg: 'audio', amr: 'audio' };
const EXT_MIME = { heic: 'image/heic', heif: 'image/heif', hif: 'image/heif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  avif: 'image/avif', mov: 'video/quicktime', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', '3gp': 'video/3gpp', m4a: 'audio/mp4', mp3: 'audio/mpeg',
  aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', amr: 'audio/amr' };
const kindOfMime = t => (t || '').startsWith('image/') ? 'photo' : (t || '').startsWith('video/') ? 'video' : (t || '').startsWith('audio/') ? 'audio' : '';
async function sniff(f) {
  const b = new Uint8Array(await f.slice(0, 64).arrayBuffer()), a = (o, n) => String.fromCharCode(...b.subarray(o, o + n));
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return ['photo', 'image/jpeg'];
  if (b[0] === 0x89 && a(1, 3) === 'PNG') return ['photo', 'image/png'];
  if (a(0, 4) === 'GIF8') return ['photo', 'image/gif'];
  if (a(0, 4) === 'RIFF' && a(8, 4) === 'WEBP') return ['photo', 'image/webp'];
  if (a(4, 4) === 'ftyp') {
    const m = a(8, 4);
    if (['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1', 'heif'].includes(m)) return ['photo', m === 'mif1' || m === 'heif' ? 'image/heif' : 'image/heic'];
    if (m === 'avif') return ['photo', 'image/avif'];
    if (m === 'qt  ') return ['video', 'video/quicktime'];
    if (m === 'M4A ') return ['audio', 'audio/mp4'];
  }
  return null;
}
async function detect(f) {
  let s = null; try { s = await sniff(f); } catch (e) { }
  const t = String(f.type || '').toLowerCase(), k = kindOfMime(t);
  if (s && s[0] !== k) return s;
  if (k) return [k, t];
  const n = String(f.name || '').toLowerCase(), e = n.includes('.') ? n.slice(n.lastIndexOf('.') + 1) : '';
  if (EXT_KIND[e]) return [EXT_KIND[e], EXT_MIME[e]];
  return ['photo', ''];
}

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
    const [kind, mime] = await detect(f);
    const t = db.transaction(['items', 'files'], 'readwrite');
    const item = { brandId, type: kind, note: [title, text].filter(Boolean).join('\n').slice(0, 2000), created: now + n, date: now, mime: mime || f.type || '',
      name: f.name || '', duration: 0, thumb: null, needThumb: 1, uid: uid(), updated: now + n, dirty: 1, fresh: 1 };
    const id = await reqP(t.objectStore('items').put(item));
    t.objectStore('files').put(mime && mime !== f.type ? new File([f], f.name || 'file', { type: mime }) : f, id);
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
