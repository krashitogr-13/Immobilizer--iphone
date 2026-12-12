/* Immobilizer – Το αρχείο μου (έκδοση για iPhone)
 * Όλα τα δεδομένα μένουν μόνο στη συσκευή (IndexedDB). Τίποτα δεν ανεβαίνει πουθενά.
 */
'use strict';

/* ======================= Εικονίδια (γραμμικά, στυλ iOS) ======================= */
const ICONS = {
  add: 'M12 5v14M5 12h14',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-3.5-3.5',
  more: 'M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19zM7.6 12h.01M12 12h.01M16.4 12h.01',
  back: 'm15 18-6-6 6-6',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 9.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z',
  gallery: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM21 15l-5-5L5 21',
  playCircle: 'M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19zM10 8.5l5.5 3.5-5.5 3.5z',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  share: 'M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1',
  mic: 'M12 2.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V5.5a3 3 0 0 0-3-3zM19 10.5v1.5a7 7 0 0 1-14 0v-1.5M12 19v2.5',
  videocam: 'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM22 8l-6 4 6 4z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  text: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7.5 8.5h9M7.5 12h9M7.5 15.5h5',
  lock: 'M6 11h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4',
  unlock: 'M6 11h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 7.8-1.2',
  backup: 'M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  restore: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5',
  cloud: 'M17.5 19H8a6 6 0 1 1 5.7-8h1.8a4 4 0 0 1 2 8',
  cloudOff: 'M2 2l20 20M5.8 5.8A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.3-.2M21.5 16.5A4.5 4.5 0 0 0 17.5 10h-1.8A7 7 0 0 0 10 5.1',
  globe: 'M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19zM2.5 12h19M12 2.5c2.5 2.6 3.8 5.8 3.8 9.5s-1.3 6.9-3.8 9.5c-2.5-2.6-3.8-5.8-3.8-9.5s1.3-6.9 3.8-9.5z',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6',
  calendar: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18',
  tag: 'M12 2H2v10l9.3 9.3a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4ZM7 7h.01',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  open: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  x: 'M18 6 6 18M6 6l12 12',
  remove: 'M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19zM15 9l-6 6M9 9l6 6',
  user: 'M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21a8 8 0 0 1 16 0',
  face: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M9 9v1M15 9v1M12 9v4h-1M9 16a4.2 4.2 0 0 0 6 0',
  hash: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
  note: 'M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2ZM9 13h6M9 17h4',
  del: 'M21 5H9l-7 7 7 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM17 9l-6 6M11 9l6 6',
  pin: 'M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z',
  photo: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM9 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM21 15l-5-5L5 21',
  // γεμάτα
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  stop: 'M6 6h12v12H6z',
};
const FILLED = new Set(['play', 'pause', 'stop']);
const svg = n => FILLED.has(n)
  ? `<svg viewBox="0 0 24 24" class="ic f" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`
  : `<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

/* ======================= Βοηθητικά ======================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DAY = 864e5;

let toastTimer;
function toast(msg, ms = 2200) {
  const t = $('#toast');
  t.textContent = msg;
  const up = $('.viewer') || $('#overlay').innerHTML; // να μην καλύπτει κάρτες / μενού
  t.style.top = up ? 'calc(env(safe-area-inset-top, 0px) + 70px)' : '';
  t.style.bottom = up ? 'auto' : '';
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

function norm(s) {
  return String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ς/g, 'σ');
}

const COLORS = ['#2979FF', '#00C853', '#FF3D57', '#7C4DFF', '#FF6D00', '#00B8D4', '#F50087', '#536DFE', '#FFAB00', '#1DE9B6'];
function colorFor(name) { // ίδιο χρώμα με το Android (String.hashCode)
  let h = 0;
  for (const ch of String(name || '')) {
    const code = ch.charCodeAt(0);
    h = (Math.imul(31, h) + code) | 0;
  }
  return COLORS[(h & 0x7fffffff) % COLORS.length];
}
function hexToHsv(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, mx ? d / mx : 0, mx];
}
function hsvToHex(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map(t => Math.round((t + m) * 255).toString(16).padStart(2, '0')).join('');
}
const darker = (hex, f) => { const [h, s, v] = hexToHsv(hex); return hsvToHex(h, s, v * f); };
const lighter = hex => { const [h, s, v] = hexToHsv(hex); return hsvToHex(h, s * .8, Math.min(1, v * 1.25)); };
const pastel = hex => { const [h] = hexToHsv(hex); return hsvToHex(h, .42, 1); };
const letterFor = name => (String(name || '').trim()[0] || '?').toLocaleUpperCase('el');

const dateFmt = new Intl.DateTimeFormat('el-GR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function fmtDate(ms) {
  const p = Object.fromEntries(dateFmt.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  const wd = p.weekday ? p.weekday[0].toLocaleUpperCase('el') + p.weekday.slice(1) : '';
  return `${wd} ${p.day}/${p.month}/${p.year} · ${p.hour}:${p.minute}`;
}
function shortDate(ms) {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
const fmtDur = ms => { const s = Math.round((ms || 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const photosText = n => n === 0 ? 'Καμία φωτογραφία' : n === 1 ? '1 φωτογραφία' : `${n} φωτογραφίες`;
function countText(p, v, a) {
  let t = photosText(p);
  if (v) t += ` · ${v} βίντεο`;
  if (a) t += ` · ${a === 1 ? '1 ηχητικό' : a + ' ηχητικά'}`;
  return t;
}

const notesText = n => n === 1 ? '1 σημείωση' : `${n} σημειώσεις`;
/** «4 αρχεία · 2 σημειώσεις» (short: «2 σημ.» για τα μικρά κελιά) */
function itemsText(files, notes, short) {
  if (!notes) return filesText(files);
  const nt = short && files ? `${notes} σημ.` : notesText(notes);
  return files ? `${filesText(files)} · ${nt}` : nt;
}

/* object URLs ανά οθόνη, για να μη γεμίζει η μνήμη */
let urls = [];
const blobUrl = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };

/* ======================= Βάση δεδομένων ======================= */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('immobilizer', 2);
      r.onupgradeneeded = e => {
        const d = r.result;
        if (e.oldVersion < 1) {
          d.createObjectStore('brands', { keyPath: 'id', autoIncrement: true });
          const it = d.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
          it.createIndex('brandId', 'brandId');
          d.createObjectStore('files'); // πλήρες αρχείο ανά item id
        }
        if (e.oldVersion < 2) d.createObjectStore('tomb', { keyPath: 'uid' }); // σβησμένα, για τον συγχρονισμό
      };
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  req(store, mode, fn) {
    return new Promise((res, rej) => {
      const tx = this.db.transaction(store, mode);
      const q = fn(tx.objectStore(store));
      tx.oncomplete = () => res(q && q.result);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    });
  },
  get: (s, k) => DB.req(s, 'readonly', o => o.get(k)),
  all: s => DB.req(s, 'readonly', o => o.getAll()),
  put: (s, v, k) => DB.req(s, 'readwrite', o => k === undefined ? o.put(v) : o.put(v, k)),
  del: (s, k) => DB.req(s, 'readwrite', o => o.delete(k)),
  clear: s => DB.req(s, 'readwrite', o => o.clear()),
  byBrand: id => DB.req('items', 'readonly', o => o.index('brandId').getAll(id)),
};

/* Κάθε αλλαγή σημειώνεται για να πάει και στο άλλο κινητό */
const newUid = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
DB.rawPut = DB.put;
DB.rawDel = DB.del;
DB.put = async (s, v, k) => {
  if (s === 'brands' || s === 'items') {
    if (!v.uid) { v.uid = newUid(); if (s === 'items') v.fresh = 1; } // fresh: φτιάχτηκε εδώ → παλμός «out» όταν ανέβει
    v.updated = Date.now();
    v.dirty = 1;
  }
  const res = await DB.rawPut(s, v, k);
  if (s === 'brands' || s === 'items' || s === 'files') Sync.kick();
  return res;
};
/** Νέο στοιχείο ΚΑΙ το αρχείο του σε μία συναλλαγή: ο συγχρονισμός δεν βλέπει ποτέ στοιχείο χωρίς αρχείο. */
DB.putItemWithFile = (v, file) => new Promise((res, rej) => {
  if (!v.uid) { v.uid = newUid(); v.fresh = 1; }
  v.updated = Date.now(); v.dirty = 1;
  const tx = DB.db.transaction(['items', 'files'], 'readwrite');
  let id;
  const q = tx.objectStore('items').put(v);
  q.onsuccess = () => { id = q.result; tx.objectStore('files').put(file, id); };
  tx.oncomplete = () => { Sync.kick(); res(id); };
  tx.onerror = () => rej(tx.error);
  tx.onabort = () => rej(tx.error);
});
DB.del = async (s, k) => {
  if (s === 'brands' || s === 'items') {
    const old = await DB.get(s, k);
    if (old && old.uid) await DB.rawPut('tomb', { uid: old.uid, tbl: s, file: s === 'items' ? (old.file || null) : null, updated: Date.now() });
  }
  const res = await DB.rawDel(s, k);
  if (s === 'brands' || s === 'items') Sync.kick();
  return res;
};

/* ======================= Εικόνες / βίντεο / ήχος ======================= */
function loadImage(blob) {
  return new Promise((res, rej) => {
    const img = new Image();
    const u = URL.createObjectURL(blob);
    img.onload = () => { URL.revokeObjectURL(u); res(img); };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Η εικόνα δεν διαβάζεται')); };
    img.src = u;
  });
}
function canvasToBlob(c, type, q) { return new Promise(r => c.toBlob(r, type, q)); }
async function resizeBlob(blob, max, type = 'image/jpeg', q = .85) {
  const img = await loadImage(blob);
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return canvasToBlob(c, type, q);
}

/** Πότε τραβήχτηκε η φωτογραφία (EXIF DateTimeOriginal). */
async function exifDate(blob) {
  try {
    const buf = new DataView(await blob.slice(0, 256 * 1024).arrayBuffer());
    if (buf.getUint16(0) !== 0xFFD8) return null;
    let off = 2;
    while (off < buf.byteLength - 4) {
      const marker = buf.getUint16(off), len = buf.getUint16(off + 2);
      if (marker === 0xFFE1 && buf.getUint32(off + 4) === 0x45786966) { // "Exif"
        const t = off + 10, le = buf.getUint16(t) === 0x4949;
        const u16 = p => buf.getUint16(p, le), u32 = p => buf.getUint32(p, le);
        const readIfd = (ifd, want) => {
          const n = u16(t + ifd);
          for (let i = 0; i < n; i++) {
            const e = t + ifd + 2 + i * 12;
            if (u16(e) === want) return { count: u32(e + 4), val: u32(e + 8) };
          }
          return null;
        };
        let tag = null;
        const exifPtr = readIfd(u32(t + 4), 0x8769);
        if (exifPtr) tag = readIfd(exifPtr.val, 0x9003);
        if (!tag) tag = readIfd(u32(t + 4), 0x0132);
        if (!tag) return null;
        let s = '';
        for (let i = 0; i < 19; i++) s += String.fromCharCode(buf.getUint8(t + tag.val + i));
        const m = s.match(/(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
        if (!m) return null;
        const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
        return d > 0 ? d : null;
      }
      if ((marker & 0xFF00) !== 0xFF00) break;
      off += 2 + len;
    }
  } catch (e) { /* χωρίς EXIF */ }
  return null;
}

/** Μικρογραφία και διάρκεια βίντεο. */
function videoInfo(blob) {
  return new Promise(res => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    const u = URL.createObjectURL(blob);
    let done = false;
    const finish = (thumb) => { if (done) return; done = true; const d = isFinite(v.duration) ? v.duration * 1000 : 0; URL.revokeObjectURL(u); res({ thumb, duration: d }); };
    setTimeout(() => finish(null), 6000);
    v.onloadeddata = () => { try { v.currentTime = Math.min(1, (v.duration || 2) / 2); } catch (e) { finish(null); } };
    v.onseeked = async () => {
      try {
        const k = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        finish(await canvasToBlob(c, 'image/jpeg', .8));
      } catch (e) { finish(null); }
    };
    v.onerror = () => finish(null);
    v.src = u;
    v.load();
    v.play().then(() => v.pause()).catch(() => { }); // το iOS φορτώνει το βίντεο μόνο μετά από play
  });
}

/** Το κύριο χρώμα ενός λογότυπου, για την κεφαλίδα της μάρκας. */
async function dominantColor(blob) {
  try {
    const img = await loadImage(blob);
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 32, 32);
    const d = x.getImageData(0, 0, 32, 32).data;
    let r = 0, g = 0, b = 0, w = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      const [, s, v] = hexToHsv('#' + [d[i], d[i + 1], d[i + 2]].map(t => t.toString(16).padStart(2, '0')).join(''));
      if (s < .3 || v < .2) continue;
      const k = s * v; r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; w += k; n++;
    }
    if (n < 15 || !w) return '#E8336F';
    let [h, s, v] = hexToHsv('#' + [r / w, g / w, b / w].map(t => Math.round(t).toString(16).padStart(2, '0')).join(''));
    return hsvToHex(h, Math.max(s, .55), Math.min(Math.max(v, .45), .78));
  } catch (e) { return '#E8336F'; }
}

/* ======================= Δεδομένα ======================= */
const SEED = ['Alfa Romeo', 'Audi', 'BMW', 'Chevrolet', 'Chrysler', 'Citroen', 'Dacia', 'DAF', 'Daihatsu', 'Fiat', 'Ford', 'Honda',
  'Hyundai', 'Isuzu', 'Jaguar', 'Jeep', 'KIA', 'Lancia', 'Land Rover', 'Lexus', 'Mazda', 'Mercedes', 'MG', 'Mini Cooper', 'Mitsubishi',
  'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault', 'Rover', 'Saab', 'Scania', 'Seat', 'Skoda', 'Smart', 'SsangYong', 'Subaru',
  'Suzuki', 'Toyota', 'Volkswagen', 'Volvo', 'Yamaha'];

async function seedIfNeeded() {
  if (localStorage.getItem('seeded')) return;
  const existing = await DB.all('brands');
  if (!existing.length) {
    const now = Date.now();
    for (const name of SEED) await DB.put('brands', { name, notes: '', logo: null, color: null, created: now });
  }
  localStorage.setItem('seeded', '1');
  if (!localStorage.getItem('firstRun')) localStorage.setItem('firstRun', String(Date.now()));
}

async function setLogo(brandId, blob) {
  const b = await DB.get('brands', brandId);
  if (!b) return;
  const small = await resizeBlob(blob, 512, 'image/png');
  b.logo = small;
  b.logoFile = null; // νέο λογότυπο → θα ανέβει στο cloud
  b.color = await dominantColor(small);
  await DB.put('brands', b);
}

/* ---------- Είδος αρχείου: MIME → κατάληξη → «υπογραφή» (πρώτα bytes) ----------
   Το iPhone δίνει συχνά HEIC χωρίς τύπο ('') ή με 'image/heic'· η υπογραφή του περιεχομένου έχει τον τελευταίο λόγο
   όταν είναι σίγουρη (π.χ. ένα HEIC/JPEG δεν γίνεται ποτέ «βίντεο»). */
const EXT_KIND = { heic: 'photo', heif: 'photo', hif: 'photo', jpg: 'photo', jpeg: 'photo', png: 'photo', webp: 'photo', gif: 'photo', avif: 'photo',
  mov: 'video', mp4: 'video', m4v: 'video', webm: 'video', '3gp': 'video', m4a: 'audio', mp3: 'audio', aac: 'audio', wav: 'audio', ogg: 'audio', amr: 'audio' };
const EXT_MIME = { heic: 'image/heic', heif: 'image/heif', hif: 'image/heif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  avif: 'image/avif', mov: 'video/quicktime', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', '3gp': 'video/3gpp', m4a: 'audio/mp4', mp3: 'audio/mpeg',
  aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', amr: 'audio/amr' };
const extOf = n => { n = String(n || '').toLowerCase(); const i = n.lastIndexOf('.'); return i < 0 ? '' : n.slice(i + 1); };
const kindOfMime = t => { t = String(t || '').toLowerCase(); return t.startsWith('image/') ? 'photo' : t.startsWith('video/') ? 'video' : t.startsWith('audio/') ? 'audio' : ''; };
/** Γρήγορη (συγχρονη) εκτίμηση: MIME, αλλιώς κατάληξη, αλλιώς φωτογραφία. */
function kindOf(type, name) { return kindOfMime(type) || EXT_KIND[extOf(name)] || 'photo'; }

/** Διαβάζει τα πρώτα bytes. → { kind, mime, sure } ή null */
async function sniffBlob(blob) {
  if (!blob || !blob.size) return null;
  const buf = new Uint8Array(await blob.slice(0, 512 * 1024).arrayBuffer());
  const asc = (o, n) => String.fromCharCode(...buf.subarray(o, o + n));
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return { kind: 'photo', mime: 'image/jpeg', sure: true };
  if (buf[0] === 0x89 && asc(1, 3) === 'PNG') return { kind: 'photo', mime: 'image/png', sure: true };
  if (asc(0, 4) === 'GIF8') return { kind: 'photo', mime: 'image/gif', sure: true };
  if (asc(0, 4) === 'RIFF' && asc(8, 4) === 'WEBP') return { kind: 'photo', mime: 'image/webp', sure: true };
  if (asc(0, 4) === 'RIFF' && asc(8, 4) === 'WAVE') return { kind: 'audio', mime: 'audio/wav', sure: true };
  if (asc(0, 4) === 'OggS') return { kind: 'audio', mime: 'audio/ogg', sure: false };
  if (asc(0, 5) === '#!AMR') return { kind: 'audio', mime: 'audio/amr', sure: true };
  if (asc(0, 3) === 'ID3' || (buf[0] === 0xFF && (buf[1] & 0xE0) === 0xE0 && (buf[1] & 0x06) !== 0)) return { kind: 'audio', mime: 'audio/mpeg', sure: asc(0, 3) === 'ID3' };
  if (buf[0] === 0x1A && buf[1] === 0x45 && buf[2] === 0xDF && buf[3] === 0xA3) return { kind: 'video', mime: 'video/webm', sure: false }; // webm: ήχος ή βίντεο
  if (asc(4, 4) === 'ftyp') {
    const size = Math.min(Math.max(16, (buf[0] << 24 | buf[1] << 16 | buf[2] << 8 | buf[3]) >>> 0), 256);
    const major = asc(8, 4), brands = [major];
    for (let o = 16; o + 4 <= size && o + 4 <= buf.length; o += 4) brands.push(asc(o, 4));
    const has = (...b) => b.some(x => brands.includes(x));
    if (['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1', 'heif'].includes(major) || (!has('qt  ', 'isom', 'mp41', 'mp42') && has('heic', 'heix', 'mif1')))
      return { kind: 'photo', mime: major === 'mif1' || major === 'heif' ? 'image/heif' : 'image/heic', sure: true };
    if (major === 'avif' || major === 'avis') return { kind: 'photo', mime: 'image/avif', sure: true };
    if (major === 'qt  ') return { kind: 'video', mime: 'video/quicktime', sure: true };
    if (major === 'M4A ' || major === 'M4B ') return { kind: 'audio', mime: 'audio/mp4', sure: true };
    if (major === 'M4V ' || major === 'M4VH' || major === 'M4VP') return { kind: 'video', mime: 'video/mp4', sure: true };
    // isom/mp42/3gp…: βίντεο αν υπάρχει κομμάτι εικόνας (hdlr 'vide'), αλλιώς ήχος αν υπάρχει μόνο 'soun'
    const s = new TextDecoder('latin1').decode(buf);
    if (s.includes('vide')) return { kind: 'video', mime: major.startsWith('3g') ? 'video/3gpp' : 'video/mp4', sure: true };
    if (s.includes('soun')) return { kind: 'audio', mime: 'audio/mp4', sure: true };
    return { kind: 'video', mime: 'video/mp4', sure: false };
  }
  return null;
}

/** Είδος + MIME ενός αρχείου. → { kind, mime, sure } */
async function detectFile(file) {
  let s = null;
  try { s = await sniffBlob(file); } catch (e) { }
  const t = String(file.type || '').toLowerCase().split(';')[0].trim(), byMime = kindOfMime(t);
  if (s && s.sure && (!byMime || s.kind !== byMime)) return s; // το περιεχόμενο νικά ψεύτικο/άδειο τύπο
  if (byMime) return { kind: byMime, mime: t, sure: !!s && s.kind === byMime };
  const e = extOf(file.name);
  if (EXT_KIND[e]) return { kind: EXT_KIND[e], mime: EXT_MIME[e], sure: false };
  if (s) return s;
  return { kind: 'photo', mime: '', sure: false };
}
const isHeic = m => /^image\/hei[cf]/.test(m || '');

/** HEIC → JPEG (το Safari του iPhone το αποκωδικοποιεί), έως 2560px, ποιότητα .9 — για να ανοίγει παντού (και στο Android). */
async function heicToJpeg(file) {
  const img = await loadImage(file);
  const k = Math.min(1, 2560 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const b = await canvasToBlob(c, 'image/jpeg', .9);
  if (!b || !b.size) throw new Error('jpeg');
  const base = String(file.name || 'IMG').replace(/\.[^.]*$/, '') || 'IMG';
  return new File([b], base + '.jpg', { type: 'image/jpeg', lastModified: file.lastModified || Date.now() });
}
/** Σωστός τύπος/κατάληξη στο αρχείο και HEIC → JPEG όπου γίνεται. */
async function normalizeFile(file, det) {
  if (det.kind === 'photo' && isHeic(det.mime)) {
    try { return await heicToJpeg(file); } catch (e) { /* μένει HEIC: ανεβαίνει όπως είναι */ }
  }
  const mime = det.mime || file.type || '';
  let name = file.name || '';
  if (!extOf(name) || !EXT_KIND[extOf(name)]) { const x = EXT[mime] || (det.kind === 'video' ? 'mp4' : det.kind === 'audio' ? 'm4a' : 'jpg'); name = (name || det.kind) + '.' + x; }
  if (mime === (file.type || '') && name === file.name) return file;
  return new File([file], name, { type: mime, lastModified: file.lastModified || Date.now() });
}

/** Προσθέτει φωτογραφία / βίντεο / ήχο σε μια μάρκα. */
async function addFile(brandId, file, extra = {}) {
  let det = await detectFile(file);
  if (extra.kind && extra.kind !== det.kind) det = { kind: extra.kind, mime: file.type || det.mime, sure: false };
  const shotAt = det.kind === 'photo' ? await exifDate(file) : null; // από το αρχικό (πριν τη μετατροπή)
  file = await normalizeFile(file, det);
  const kind = det.kind;
  const item = { brandId, type: kind, note: '', created: Date.now(), mime: file.type || '', name: file.name || '', duration: 0, thumb: null, date: Date.now() };
  try {
    if (kind === 'photo') {
      item.thumb = await resizeBlob(file, 400);
      item.date = shotAt || (await exifDate(file)) || Date.now();
    } else if (kind === 'video') {
      const info = await videoInfo(file);
      item.thumb = info.thumb;
      item.duration = info.duration;
    } else item.duration = extra.duration || 0;
  } catch (e) { item.thumb = null; } // χωρίς μικρογραφία — το αρχείο όμως κρατιέται και ανεβαίνει
  if (kind === 'audio' && !item.duration) item.duration = extra.duration || 0;
  return DB.putItemWithFile(item, file);
}

async function deleteItem(id) {
  await DB.del('items', id);
  await DB.del('files', id);
}

async function deleteBrand(id) {
  for (const it of await DB.byBrand(id)) await deleteItem(it.id);
  await DB.del('brands', id);
}

/* ======================= Παράθυρα ======================= */
/** Κλείνει το παράθυρο· ένα αντίγραφο χωρίς ids κάνει την κίνηση εξόδου, για να μπορεί να ανοίξει αμέσως άλλο. */
function closeOverlay() {
  const ov = $('#overlay');
  const node = ov.firstElementChild;
  ov.innerHTML = '';
  if (!node || !node.classList.contains('backdrop')) return;
  node.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  node.classList.add('leaving');
  node.style.pointerEvents = 'none';
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 260);
}

/** Σύρσιμο προς τα κάτω για κλείσιμο (μόνο στα μενού). */
function dragToClose(panel, onClose) {
  let y0 = null, dy = 0;
  panel.addEventListener('touchstart', e => {
    if (panel.scrollTop > 0 || e.touches.length !== 1) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none';
  }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    if (dy > 0) panel.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  panel.addEventListener('touchend', () => {
    if (y0 == null) return;
    y0 = null; panel.style.transition = '';
    if (dy > 90) onClose(); else panel.style.transform = '';
  });
}

/** Μενού από κάτω. options: [{label, icon, danger, fn}] */
function sheet(head, options) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop"><div class="sheet" role="dialog"><div class="grab"></div>
    ${head ? `<div class="head">${esc(head)}</div>` : ''}
    <div class="group">${options.map((o, i) => `<button class="opt ${o.danger ? 'danger' : ''}" data-i="${i}">${o.icon ? svg(o.icon) : ''}<span>${esc(o.label)}</span></button>`).join('')}</div>
    <button class="opt cancel" data-i="x">Άκυρο</button></div></div>`;
  const bd = ov.firstChild;
  bd.addEventListener('click', e => {
    if (e.target === bd) return closeOverlay();
    const b = e.target.closest('.opt');
    if (!b) return;
    closeOverlay();
    if (b.dataset.i !== 'x') options[+b.dataset.i].fn();
  });
  dragToClose($('.sheet', bd), closeOverlay);
}

const isDanger = l => /Διαγραφή|Αποσύνδεση|Απενεργοποίηση|Απόρριψη/.test(l);
/** Γενικό παράθυρο. fields: [{id,type,value,placeholder}] buttons: [{label, fn(values), cls, keep}]
 *  Με πεδία ή δικό του html → φύλλο από κάτω· αλλιώς → ειδοποίηση στη μέση (iOS alert). */
function dialog({ title, msg, html, fields = [], buttons = [] }) {
  const ov = $('#overlay');
  const asSheet = fields.length || html;
  const btns = buttons.map((b, i) => {
    const primary = asSheet ? i === buttons.length - 1 && b.cls !== 'left' : i === buttons.length - 1;
    return `<button data-i="${i}" class="${b.cls || ''} ${primary ? 'primary' : ''} ${isDanger(b.label) ? 'danger' : ''}">${esc(b.label)}</button>`;
  }).join('');
  ov.innerHTML = asSheet
    ? `<div class="backdrop"><div class="sheet form" role="dialog"><div class="grab"></div>
      ${title ? `<h3>${esc(title)}</h3>` : ''}${msg ? `<div class="msg">${esc(msg)}</div>` : ''}${html || ''}
      ${fields.map(f => f.type === 'textarea'
        ? `<textarea id="f_${f.id}" placeholder="${esc(f.placeholder || '')}" class="${f.cls || ''}">${esc(f.value || '')}</textarea>`
        : `<input id="f_${f.id}" type="${f.type || 'text'}" ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.maxlength ? `maxlength="${f.maxlength}"` : ''} placeholder="${esc(f.placeholder || '')}" value="${esc(f.value || '')}" autocomplete="off">`).join('')}
      ${buttons.length ? `<div class="btns n${buttons.length}">${btns}</div>` : ''}</div></div>`
    : `<div class="backdrop center"><div class="alert" role="alertdialog">
      <div class="atext">${title ? `<h3>${esc(title)}</h3>` : ''}${msg ? `<div class="msg">${esc(msg)}</div>` : ''}</div>
      <div class="abtns ${buttons.length === 2 ? 'row' : ''}">${btns}</div></div></div>`;
  const vals = () => Object.fromEntries(fields.map(f => [f.id, $('#f_' + f.id).value]));
  ov.querySelectorAll('.btns button, .abtns button').forEach(btn => btn.onclick = async () => {
    const b = buttons[+btn.dataset.i];
    const v = vals();
    if (!b.keep) closeOverlay();
    if (b.fn) await b.fn(v);
  });
  const first = fields[0] && $('#f_' + fields[0].id);
  if (first && !fields[0].noFocus) setTimeout(() => { first.focus(); try { first.setSelectionRange(first.value.length, first.value.length); } catch (e) { } }, 60);
  return ov;
}
const cancelBtn = { label: 'Άκυρο', cls: 'left' };

function confirmBox(message, okLabel, fn) {
  dialog({ title: message, buttons: [cancelBtn, { label: okLabel, fn }] });
}

/* Με ανοιχτό πληκτρολόγιο στο iPhone, τα παράθυρα μένουν στο ορατό κομμάτι της οθόνης. */
if (window.visualViewport) {
  const vv = window.visualViewport;
  const fit = () => {
    document.documentElement.style.setProperty('--vvh', vv.height + 'px');
    document.documentElement.style.setProperty('--vvt', vv.offsetTop + 'px');
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
}

/* ======================= Επιλογή αρχείων / κάμερα ======================= */
let externalOpen = false; // για να μην κλειδώσει όσο είσαι στην κάμερα
function pickFiles(accept, { capture, multiple } = {}) {
  return new Promise(res => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    if (capture) inp.setAttribute('capture', capture);
    if (multiple) inp.multiple = true;
    inp.style.display = 'none';
    document.body.appendChild(inp);
    externalOpen = true;
    inp.onchange = () => { res([...inp.files]); inp.remove(); };
    inp.click();
  });
}

/* ======================= Πλοήγηση ======================= */
let route = { view: 'home' };
let navDir = 'fwd', shownKey = null, homeScroll = 0;
function go(r, push = true) {
  if (route.view === 'home') homeScroll = window.scrollY;
  route = r;
  navDir = 'fwd';
  if (push) history.pushState(r, '');
  render();
}
window.addEventListener('popstate', e => {
  closeOverlay();
  if (route.view === 'home') homeScroll = window.scrollY;
  route = e.state || { view: 'home' };
  navDir = 'back';
  render();
});

async function render() {
  const key = route.view === 'brand' ? 'brand:' + route.id : route.view === 'amBrand' ? 'am:' + route.id : route.view === 'inbox' || route.view === 'am' ? route.view : 'home';
  const prevKey = shownKey;
  const changed = key !== shownKey;
  const keepY = window.scrollY;
  const old = urls; urls = [];
  stopSphere(); // η αρχική θα ξεκινήσει καινούργια· στις άλλες οθόνες δεν τρέχει
  stopMini();
  if (window.stopAmOrb) stopAmOrb();
  bgTint = null;
  if (route.view === 'brand') await renderBrand(route.id);
  else if (route.view === 'inbox') await renderInbox();
  else if (route.view === 'am') await renderAm();
  else if (route.view === 'amBrand') await renderAmBrand(route.id);
  else await renderHome();
  old.forEach(u => URL.revokeObjectURL(u)); // μετά τη νέα οθόνη, για να μην αναβοσβήνουν οι εικόνες
  const scr = $('#app .screen');
  if (changed) {
    if (scr && shownKey !== null) scr.classList.add(navDir === 'back' ? 'in-back' : 'in-fwd');
    window.scrollTo(0, key === 'home' && navDir === 'back' ? homeScroll : 0);
  } else window.scrollTo(0, keepY);
  const wasBack = navDir === 'back';
  shownKey = key;
  navDir = 'fwd';
  onScroll();
  bgDirty();
  if (changed && key === 'home' && prevKey && prevKey.startsWith('brand:')) {
    if (wasBack && flipBackId === +prevKey.slice(6)) requestAnimationFrame(() => flipReturn()); else flipBackId = null;
  }
}

/* μικρός τίτλος πάνω όταν κυλάει η σελίδα (όπως στο iOS) */
function onScroll() {
  const nav = $('#nav');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > (+nav.dataset.at || 40));
  nav.classList.toggle('tinted', window.scrollY > 2); // θολό φόντο μόλις κάτι περνάει από κάτω
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ======================= Κοινά κομμάτια ======================= */
function monoFor(name) {
  const w = String(name || '').trim().split(/[\s\-]+/).filter(Boolean);
  if (!w.length) return '?';
  const m = w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2);
  return m.toLocaleUpperCase('el');
}
/** Λογότυπο μάρκας σε λευκό στρογγυλεμένο τετράγωνο (ή τα αρχικά της). */
function logoHtml(b, cls = 'logo') {
  if (b.logo) return `<span class="${cls}"><img src="${blobUrl(b.logo)}" alt=""></span>`;
  return `<span class="${cls} letters" style="color:${darker(colorFor(b.name), .82)}">${esc(monoFor(b.name))}</span>`;
}
const filesText = n => n === 1 ? '1 αρχείο' : `${n} αρχεία`;
const dayFmt = new Intl.DateTimeFormat('el-GR', { day: 'numeric', month: 'short' });
const dayYearFmt = new Intl.DateTimeFormat('el-GR', { day: 'numeric', month: 'short', year: 'numeric' });
function shortDay(ms) {
  const d = new Date(ms);
  return (d.getFullYear() === new Date().getFullYear() ? dayFmt : dayYearFmt).format(d).replace(/\./g, '');
}

/* ======================= Κατάσταση συγχρονισμού ======================= */
let syncStarted = 0;
function syncState() {
  if (!Sync.configured() || !Sync.loggedIn()) return ['off', 'Χωρίς συγχρονισμό'];
  if (!navigator.onLine) return ['off', 'Εκτός σύνδεσης'];
  if (Sync.running && Date.now() - syncStarted > 600) return ['busy', 'Συγχρονισμός…'];
  if (Sync.lastError) return ['err', Sync.pendingN ? `Εκκρεμούν ${Sync.pendingN} για ανέβασμα` : 'Σφάλμα συγχρονισμού'];
  if (Sync.pendingN) return ['busy', `Εκκρεμούν ${Sync.pendingN} για ανέβασμα`];
  return ['ok', 'Συγχρονισμένο'];
}
function paintSync() {
  paintStrip();
  const p = $('#syncPill');
  if (!p) return;
  const [c, t] = syncState();
  p.className = 'sync-pill ' + c;
  $('.t', p).textContent = t;
}
/** Ώρα τελευταίου επιτυχημένου συγχρονισμού για τη λωρίδα (σήμερα: ΩΩ:ΛΛ, αλλιώς ΗΗ/ΜΜ). */
function syncClock() {
  const t = Sync.loggedIn() ? Sync.s.lastOk : 0;
  if (!t) return '--:--';
  const d = new Date(t), p2 = n => String(n).padStart(2, '0');
  return d.toDateString() === new Date().toDateString() ? `${p2(d.getHours())}:${p2(d.getMinutes())}` : `${p2(d.getDate())}/${p2(d.getMonth() + 1)}`;
}
function paintStrip() {
  const el = $('#strip');
  if (!el) return;
  const [c, t] = syncState();
  const dot = $('.sdot', el);
  dot.className = 'sdot ' + c;
  dot.title = t; el.setAttribute('aria-label', t);
  $('#stripClock').textContent = syncClock();
}
window.addEventListener('online', paintSync);
window.addEventListener('offline', paintSync);

/* ======================= Σύνδεσμος στο πρόχειρο ======================= */
let clipUrl = '';
const urlIn = t => ((String(t || '').match(/https?:\/\/\S+/) || [])[0] || '');
function ytId(u) {
  const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{6,})/);
  return m ? m[1] : '';
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
/** Διαβάζει το πρόχειρο μόνο αν επιτρέπεται χωρίς ερώτηση (στο iPhone δεν επιτρέπεται· εκεί δουλεύει η επικόλληση στην αναζήτηση). */
async function checkClipboard() {
  try {
    if (!navigator.permissions || !navigator.clipboard) return;
    const st = await navigator.permissions.query({ name: 'clipboard-read' });
    if (st.state !== 'granted') return;
    const u = urlIn(await navigator.clipboard.readText());
    if (u && u !== localStorage.getItem('clipSeen') && u !== clipUrl) { clipUrl = u; if (route.view === 'home') drawClip(); }
  } catch (e) { }
}
function drawClip() {
  const box = $('#clipBanner');
  if (!box) return;
  const u = urlIn(searchText) || clipUrl;
  if (!u) { box.innerHTML = ''; return; }
  const yt = ytId(u);
  box.innerHTML = `<div class="banner link">
    <span class="bsq yt">${svg('play')}</span>
    <span class="btext"><b>${yt ? 'Σύνδεσμος YouTube' : 'Σύνδεσμος'}</b><span class="ell">${esc((urlIn(searchText) ? '' : 'Αντιγράφηκε · ') + u.replace(/^https?:\/\/(www\.)?/, ''))}</span></span>
    <button class="pill-btn" id="clipPut">Βάλε σε…</button>
    <button class="x-btn" id="clipX" aria-label="Κλείσιμο">${svg('x')}</button></div>`;
  $('#clipPut').onclick = () => brandPicker(u);
  $('#clipX').onclick = () => { localStorage.setItem('clipSeen', u); clipUrl = ''; if (urlIn(searchText)) { searchText = ''; $('#search').value = ''; $('#search').oninput({ target: $('#search') }); } drawClip(); };
}
/** Διάλεξε μάρκα για έναν σύνδεσμο. */
async function brandPicker(u) {
  const brands = (await DB.all('brands')).sort((a, b) => new Intl.Collator('el').compare(a.name || '', b.name || ''));
  const ov = $('#overlay');
  const local = [];
  const row = b => { const lg = b.logo ? (() => { const x = URL.createObjectURL(b.logo); local.push(x); return `<span class="logo sm"><img src="${x}" alt=""></span>`; })() : `<span class="logo sm letters" style="color:${darker(colorFor(b.name), .82)}">${esc(monoFor(b.name))}</span>`;
    return `<button class="opt pick" data-id="${b.id}">${lg}<span>${esc(b.name)}</span></button>`; };
  ov.innerHTML = `<div class="backdrop"><div class="sheet tall" role="dialog"><div class="grab"></div>
    <h3>Βάλε τον σύνδεσμο σε…</h3><div class="msg ell">${esc(u)}</div>
    <label class="search in-sheet">${svg('search')}<input id="pickQ" type="search" placeholder="Αναζήτηση μάρκας" autocomplete="off"></label>
    <div class="group" id="pickList">${brands.map(row).join('')}</div>
    <button class="opt cancel" data-x="1">Άκυρο</button></div></div>`;
  const bd = ov.firstChild;
  const free = () => local.forEach(x => URL.revokeObjectURL(x));
  bd.addEventListener('click', e => {
    if (e.target === bd || e.target.closest('[data-x]')) { free(); return closeOverlay(); }
    const p = e.target.closest('.pick');
    if (!p) return;
    free(); closeOverlay();
    localStorage.setItem('clipSeen', u); clipUrl = '';
    if (urlIn(searchText)) searchText = '';
    go({ view: 'brand', id: +p.dataset.id });
    setTimeout(() => addLinkDialog(+p.dataset.id, u), 350);
  });
  $('#pickQ').oninput = e => {
    const q = norm(e.target.value.trim());
    $('#pickList').querySelectorAll('.pick').forEach(el => el.classList.toggle('hidden', !!q && !norm(el.textContent).includes(q)));
  };
}
async function pasteLinkFromClipboard() {
  let t = '';
  try { t = await navigator.clipboard.readText(); } catch (e) { }
  const u = urlIn(t);
  if (u) return brandPicker(u);
  toast('Δεν υπάρχει σύνδεσμος στο πρόχειρο. Αντίγραψέ τον πρώτα (π.χ. στο YouTube: Κοινοποίηση → Αντιγραφή).', 4000);
}

/* ======================= Αρχική ======================= */
let searchText = '';

/* Σφαίρα-«αστερισμός» με τις 4 πιο χρησιμοποιημένες μάρκες γύρω της */
let sphere = null;
function stopSphere() { if (sphere) { sphereAngle = sphere.angle; sphere.stop(); sphere = null; } }
let mini = null;
function stopMini() { if (mini) { mini.stop(); mini = null; } }

/* ======================= Παλμοί συγχρονισμού στη σφαίρα ======================= */
/** Φτάνει κομήτης σε δαχτυλίδι ('in') → λάμψη + αναπήδηση του μετρητή. */
function ringHit(el, dir) {
  if (!el || !el.isConnected || dir !== 'in') return;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  const bd = $('.cbadge', el);
  if (bd) { bd.classList.remove('bump'); void bd.offsetWidth; bd.classList.add('bump'); }
  clearTimeout(el._ft); el._ft = setTimeout(() => { el.classList.remove('flash'); if (bd) bd.classList.remove('bump'); }, 900);
}
/* «Νέο αρχείο · Μάρκα» — το πολύ ένα μήνυμα ανά ~3,5" (τα υπόλοιπα μαζεύονται) */
const newToast = { names: [], count: 0, last: 0, timer: 0 };
function queueNewToast(name, n = 1) {
  newToast.count += n;
  if (name && !newToast.names.includes(name)) newToast.names.push(name);
  if (newToast.timer) return;
  const wait = Math.max(250, newToast.last + 3500 - Date.now());
  newToast.timer = setTimeout(() => {
    const n = newToast.count, nm = newToast.names;
    const list = nm.slice(0, 3).join(', ') + (nm.length > 3 ? '…' : '');
    toast(n === 1 ? `Νέο αρχείο · ${list}` : `${n} νέα αρχεία · ${list}`, 3000);
    newToast.names = []; newToast.count = 0; newToast.timer = 0; newToast.last = Date.now();
  }, wait);
}
/** Παλμός για μια μάρκα: 'in' = ήρθε νέο αρχείο από το cloud, 'out' = ανέβηκε δικό μας. */
async function syncPulse(kind, brandId, n = 1) {
  const b = await DB.get('brands', brandId);
  bgFlash(kind, brandId);
  const el = route.view === 'home' && $(`#hero .fav[data-id="${brandId}"]`);
  const rings = [...document.querySelectorAll('#hero .fav')];
  const i = el ? rings.indexOf(el) : -1;
  if (sphere && !sphere.stopped && i >= 0 && !$('#hero').classList.contains('off')) {
    kind === 'in' ? sphere.pulseIn(i) : sphere.pulseOut(i);
    return;
  }
  if (sphere && !sphere.stopped) sphere.wave();
  if (kind === 'in') queueNewToast(b ? b.name : '', n);
}
/* Για δοκιμές: window.__immoDebug.fire('in'|'out', brandUid ή id ή όνομα) */
window.__immoDebug = {
  async fire(kind, ref) {
    const all = await DB.all('brands');
    const b = all.find(x => x.uid === ref) || all.find(x => x.id === +ref) || all.find(x => norm(x.name) === norm(ref));
    if (!b) return false;
    await syncPulse(kind === 'out' ? 'out' : 'in', b.id);
    return true;
  },
  wave: () => sphere && sphere.wave(),
  ripple: (x, y) => sphere && sphere.ripple(x, y),
  get sphere() { return sphere; },
  get mini() { return mini; },
};
let sphereAngle = 0; // κρατάει τη γωνία όταν ξαναχτίζεται η αρχική (π.χ. μετά από συγχρονισμό)
let favRing = null;   // Map(brandId → warm) των μαρκών που είναι στα δαχτυλίδια της σφαίρας
/** Οι 4 μάρκες με τα περισσότερα αρχεία/σημειώσεις (ίδια σειρά με τα δαχτυλίδια). */
function topBrands(brands, used) {
  return brands.filter(b => used[b.id] > 0).sort((a, b) => used[b.id] - used[a.id] || new Intl.Collator('el').compare(a.name || '', b.name || '')).slice(0, 4);
}
const ringWarm = i => i % 2 === 0; // 1ο & 3ο δαχτυλίδι χρυσά, 2ο & 4ο ασημένια
function favHtml(b, i, cnt) {
  return `<button class="fav${ringWarm(i) ? ' warm' : ''}" data-id="${b.id}"><span class="ring">${logoHtml(b, 'logo')}<span class="cbadge" aria-label="${cnt} αρχεία και σημειώσεις">${cnt > 999 ? '999+' : cnt}</span></span><span class="fname">${esc(b.name)}</span></button>`;
}
function stripHtml(files, notes) {
  return `<div class="strip" id="strip" role="status">
    <div class="sc"><span class="sl">Αρχεία</span><span class="sv">${files}</span></div>
    <div class="sc"><span class="sl">Σημειώσεις</span><span class="sv">${notes}</span></div>
    <div class="sc sync"><span class="sl">Συγχρονισμός</span><span class="sv"><span class="sdot"></span><span class="clock" id="stripClock">--:--</span></span></div></div>`;
}
function heroHtml(favs, cnt) {
  if (!favs.length) return '';
  const nl = Math.ceil(favs.length / 2); // 1ος, 2ος αριστερά · 3ος, 4ος δεξιά
  return `<div class="hero" id="hero"><canvas id="sphere" aria-hidden="true"></canvas>
    <div class="side l">${favs.slice(0, nl).map((b, i) => favHtml(b, i, cnt(b))).join('')}</div>
    <div class="side r">${favs.slice(nl).map((b, i) => favHtml(b, i + nl, cnt(b))).join('')}</div></div>
    <div class="sec-head" id="secHead"><span>Όλες οι μάρκες · ${favs.total}</span><span>Α–Ω</span></div>`;
}
function startSphere() {
  stopSphere();
  const cv = $('#sphere');
  if (!cv || !window.SphereBG) return;
  const rings = [...document.querySelectorAll('#hero .fav')];
  try {
    sphere = SphereBG.start(cv, {
      cx: .5, cy: .5, r: .40, flows: false, transparent: true, angle: sphereAngle,
      touch: $('#hero'),
      onArrive: (i, dir) => ringHit(rings[i], dir),
      // γραμμές από την εσωτερική άκρη κάθε δαχτυλιδιού προς τη σφαίρα (μετριούνται σε κάθε καρέ → πάντα σωστές)
      anchors: () => {
        const h = cv.getBoundingClientRect();
        return rings.map(el => {
          const r = el.firstElementChild.getBoundingClientRect(), left = el.parentElement.classList.contains('l');
          return { x: (left ? r.right : r.left) - h.left, y: r.top + r.height / 2 - h.top, warm: el.classList.contains('warm') };
        });
      }
    });
  } catch (e) { sphere = null; }
}

async function renderHome() {
  const allBrands = await DB.all('brands');
  const items = (await DB.all('items')).filter(notPending);
  const inboxIdsSet = new Set(allBrands.filter(isInbox).map(b => b.id));
  const brands = allBrands.filter(b => !inboxIdsSet.has(b.id)); // τα Εισερχόμενα δεν μπαίνουν στη σφαίρα/στο πλέγμα
  const inboxN = items.filter(it => inboxIdsSet.has(it.brandId)).length;
  const stats = {};
  let P = 0, V = 0, A = 0, L = 0, N = 0;
  const used = {};
  for (const it of items) {
    used[it.brandId] = (used[it.brandId] || 0) + 1;
    const s = stats[it.brandId] || (stats[it.brandId] = { n: 0, notes: 0, text: '' });
    if (it.type === 'note') { s.notes++; N++; } else s.n++;
    if (it.type === 'photo') P++; else if (it.type === 'audio') A++; else if (it.type === 'link') L++; else if (it.type === 'video') V++;
    s.text += ' ' + (it.note || '') + ' ' + (it.title || '');
  }
  for (const b of brands) if (b.notes && b.notes.trim()) { const s = stats[b.id] || (stats[b.id] = { n: 0, notes: 0, text: '' }); s.notes++; N++; }
  const col = new Intl.Collator('el');
  brands.sort((a, b) => col.compare(a.name || '', b.name || ''));
  // οι 4 μάρκες με τα περισσότερα αρχεία/σημειώσεις (μένουν και στο κανονικό πλέγμα)
  for (const b of brands) if (b.notes && b.notes.trim()) used[b.id] = (used[b.id] || 0) + 1;
  const favs = topBrands(brands, used);
  favs.total = brands.length;
  favRing = new Map(favs.map((b, i) => [b.id, ringWarm(i)]));
  const cntOf = b => { const x = stats[b.id] || { n: 0, notes: 0 }; return x.n + x.notes; };

  let st = `${brands.length} ${brands.length === 1 ? 'μάρκα' : 'μάρκες'} · ${photosText(P).toLocaleLowerCase('el')}`;
  if (V) st += ` · ${V} βίντεο`;
  if (L) st += ` · ${L} ${L === 1 ? 'σύνδεσμος' : 'σύνδεσμοι'}`;
  if (A) st += ` · ${A === 1 ? '1 ηχητικό' : A + ' ηχητικά'}`;
  if (N) st += ` · ${notesText(N)}`;

  // υπενθύμιση backup
  const now = Date.now(), last = +localStorage.getItem('lastBackup') || 0;
  const since = last || +localStorage.getItem('firstRun') || now;
  const days = Math.floor((now - since) / DAY);
  const showBanner = (P + V + A + N) > 0 && days >= 7 && now > (+localStorage.getItem('backupSnooze') || 0);
  const email = Sync.loggedIn() ? Sync.email() : '';

  $('#app').innerHTML = `
    <div class="nav" id="nav" data-at="52"><div class="nav-title">Μάρκες</div></div>
    <div class="screen home">
    <div class="toprow">
      <button class="sync-pill" id="syncPill"><span class="dot"></span><span class="t"></span></button>
      <span class="tr-r"><button class="spark" id="askBtn" aria-label="Ρώτα το αρχείο">${svg('spark')}</button>
      <button class="spark vin" id="vinBtn" aria-label="Σάρωση VIN">${svg('scan')}</button>
      <button class="avatar" id="homeMore" aria-label="Ρυθμίσεις">${email ? esc(email[0].toLocaleUpperCase('el')) : svg('user')}</button></span>
    </div>
    <div class="title-row"><h1 class="large-title">Μάρκες</h1>${amOrbHtml()}</div>
    <label class="search">${svg('search')}<input id="search" type="search" placeholder="Αναζήτηση σε όλο το αρχείο" value="${esc(searchText)}" autocomplete="off" enterkeyhint="search"></label>
    ${!isStandalone() && isIOS() ? (inAppBrowser()
      ? `<div class="banner warn"><span class="bsq red">${svg('share')}</span>
      <span class="btext"><b>Άνοιξέ την στο Safari</b><span>Πάτα τις τρεις τελείες πάνω δεξιά → «Άνοιγμα στο Safari». Από εδώ δεν μπαίνει στην αρχική οθόνη.</span></span></div>`
      : `<div class="banner" id="installBanner"><span class="bsq blue">${svg('phone')}</span>
      <span class="btext"><b>Πρόσθεσέ την στην αρχική οθόνη</b><span>για να ανοίγει σαν εφαρμογή.</span></span><button class="pill-btn" id="howInstall">Πώς;</button></div>`) : ''}
    ${showBanner ? `<div class="banner"><span class="bsq green">${svg('backup')}</span>
      <span class="btext"><b>${last ? `${days} μέρες χωρίς backup` : 'Δεν έχεις κάνει ποτέ backup'}</b><span>Κάνε ένα για να μη χαθεί τίποτα.</span></span>
      <button class="pill-btn" id="backupNow">Backup</button><button class="x-btn" id="backupLater" aria-label="Αργότερα">${svg('x')}</button></div>` : ''}
    ${tiltBannerHtml()}
    <div id="clipBanner"></div>
    ${inboxBarHtml(inboxN)}
    ${stripHtml(P + V + A + L, N)}
    ${heroHtml(favs, cntOf)}
    <div class="results" id="results"></div>
    <div class="brand-grid" id="grid"></div>
    <div class="footnote">${esc(st)}</div>
  </div>
  <button class="fab" id="addBrand" aria-label="Νέα μάρκα">${svg('add')}</button>`;

  const grid = $('#grid');
  const draw = () => {
    const q = urlIn(searchText) ? '' : norm(searchText.trim());
    // καθολική αναζήτηση: ομαδοποιημένα αποτελέσματα αντί για το πλέγμα
    grid.classList.toggle('hidden', !!q);
    drawSearch(q ? searchText : '', allBrands, items);
    if (q) { grid.innerHTML = ''; return; }
    const shown = brands;
    if (!shown.length) {
      grid.innerHTML = `<div class="empty">${brands.length ? 'Δεν βρέθηκε μάρκα.' : 'Δεν υπάρχουν μάρκες ακόμα.<br><span class="muted">Πάτα το + για να ξεκινήσεις.</span>'}</div>`;
      return;
    }
    // 4.9.13: «κύκλοι με λάμψη» — λευκό στρογγυλό λογότυπο μέσα σε δαχτυλίδι στο χρώμα της μάρκας, όπως τα δαχτυλίδια της σφαίρας
    grid.innerHTML = shown.map(b => {
      const x = stats[b.id] || { n: 0, notes: 0 }, tot = x.n + x.notes;
      return `<button class="brand-cell glow" data-id="${b.id}" style="${cellVars(b)}"><span class="gring">${logoHtml(b, 'logo')}${tot ? `<span class="gcnt">${tot > 9999 ? '9999+' : tot}</span>` : ''}</span>
        <span class="name">${esc(b.name)}</span><span class="count">${esc(filesText(tot))}</span></button>`;
    }).join('');
    fillCellColors(shown, grid);
  };
  const hero = $('#hero');
  const drawHero = () => {
    $('#strip').classList.toggle('off', !!searchText);
    if (!hero) return;
    const off = !!searchText; // κρυφή όσο γράφεις στην αναζήτηση
    hero.classList.toggle('off', off);
    $('#secHead').classList.toggle('off', off);
    if (sphere) off ? sphere.pause() : sphere.resume();
  };
  draw();
  drawClip();
  paintSync();
  drawHero();
  if (hero) {
    startSphere();
    drawHero();
  }
  homeExtras({ brands: allBrands, items });
  amOrbBind();
  $('#search').oninput = e => { searchText = e.target.value; draw(); drawClip(); drawHero(); };
  $('#search').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#addBrand').onclick = newBrand;
  $('#homeMore').onclick = homeMenu;
  $('#syncPill').onclick = syncDialog;
  if ($('#backupNow')) $('#backupNow').onclick = exportBackup;
  if ($('#backupLater')) $('#backupLater').onclick = () => { localStorage.setItem('backupSnooze', String(Date.now() + 3 * DAY)); render(); };
  if ($('#howInstall')) $('#howInstall').onclick = showInstallHelp;
  checkClipboard();
}

/** Χρώμα δαχτυλιδιού: το κυρίαρχο χρώμα του λογότυπου (dominantColor), αλλιώς #5B8CFF. */
const CELL_RING = '#5B8CFF';
function cellRing(b) { return b.color && b.color.toUpperCase() !== MONO_FALLBACK ? b.color : CELL_RING; }
function cellVars(b) {
  const c = rgbOf(cellRing(b)), t = c.map(v => Math.round(255 + (v - 255) * .35));
  return `--rc:${c.join(',')};--rt:rgb(${t.join(',')})`;
}
/** Λογότυπα χωρίς υπολογισμένο χρώμα (π.χ. ήρθαν από συγχρονισμό): υπολογισμός στο παρασκήνιο, ένα-ένα. */
let cellColorBusy = false;
async function fillCellColors(list, grid) {
  if (cellColorBusy) return;
  cellColorBusy = true;
  try {
    for (const b of list) {
      if (!b.logo || b.color) continue;
      await ensureBrandColor(b);
      const el = grid.isConnected && grid.querySelector(`.brand-cell[data-id="${b.id}"]`);
      if (el) el.setAttribute('style', cellVars(b));
      await sleep(16);
    }
  } finally { cellColorBusy = false; }
}

function newBrand() {
  dialog({
    title: 'Νέα μάρκα', fields: [{ id: 'name', placeholder: 'π.χ. Toyota' }],
    buttons: [cancelBtn, {
      label: 'Δημιουργία', fn: async v => {
        const name = v.name.trim();
        if (!name) return toast('Γράψε ένα όνομα');
        const id = await DB.put('brands', { name, notes: '', logo: null, color: null, created: Date.now() });
        go({ view: 'brand', id });
        setTimeout(() => logoMenu(id), 350);
      }
    }]
  });
}

function homeMenu() {
  const on = !!localStorage.getItem('lockPin');
  sheet(Sync.loggedIn() ? Sync.email() : null, [
    { icon: 'cloud', label: Sync.loggedIn() ? (Sync.pendingN ? `Συγχρονισμός · εκκρεμούν ${Sync.pendingN}` : 'Συγχρονισμός') : 'Συγχρονισμός με το άλλο κινητό', fn: syncDialog },
    { icon: 'spark', label: 'Ρώτα το αρχείο', fn: () => openAssistant() },
    { icon: 'inbox', label: 'Εισερχόμενα', fn: () => go({ view: 'inbox' }) },
    { icon: 'tilt', label: TiltFX.on ? 'Κίνηση με κλίση: Ενεργή' : 'Κίνηση με κλίση: Ανενεργή', fn: tiltToggle },
    { icon: on ? 'lock' : 'unlock', label: on ? 'Κλείδωμα: Ενεργό' : 'Κλείδωμα: Ανενεργό', fn: lockSettings },
    { icon: 'link', label: 'Βάλε σύνδεσμο από το πρόχειρο', fn: pasteLinkFromClipboard },
    { icon: 'backup', label: 'Αντίγραφο ασφαλείας (backup)', fn: exportBackup },
    { icon: 'restore', label: 'Επαναφορά από αντίγραφο', fn: importBackup },
    { icon: 'globe', label: 'Αυτόματη εύρεση λογότυπων', fn: () => fetchLogos(false) },
    { icon: 'phone', label: 'Πώς μπαίνει στην αρχική οθόνη', fn: showInstallHelp },
  ]);
}

/* ======================= Σελίδα μάρκας ======================= */
const FILTERS = [['all', 'Όλα'], ['photo', 'Φωτό'], ['video', 'Βίντεο'], ['link', 'Links'], ['audio', 'Ήχος'], ['note', 'Σημειώσεις']];
let brandFilter = { id: null, f: 'all' };
let segFix = null; // ξαναβάζει τον δείκτη του φίλτρου στη θέση του (π.χ. μετά από περιστροφή)
window.addEventListener('resize', () => segFix && segFix());

/** Η παλιά (μία) σημείωση της μάρκας, ως καρφιτσωμένη κάρτα σημείωσης. */
const PIN_ID = -1;
function pinnedNote(b) {
  return b.notes && b.notes.trim() ? { id: PIN_ID, pinned: true, brandId: b.id, type: 'note', note: b.notes, date: b.updated || b.created || Date.now() } : null;
}

async function ringOf(id) {
  if (!favRing) { // π.χ. άνοιξε κατευθείαν σε μάρκα
    const used = {};
    for (const it of await DB.all('items')) if (!isAm(it)) used[it.brandId] = (used[it.brandId] || 0) + 1;
    const brands = await DB.all('brands');
    for (const b of brands) if (b.notes && b.notes.trim()) used[b.id] = (used[b.id] || 0) + 1;
    favRing = new Map(topBrands(brands, used).map((b, i) => [b.id, ringWarm(i)]));
  }
  return favRing.has(id) ? (favRing.get(id) ? 'gold' : 'silver') : 'plain';
}
async function renderBrand(id) {
  const b = await DB.get('brands', id);
  if (!b) return go({ view: 'home' }, false);
  if (isInbox(b)) { route = { view: 'inbox' }; history.replaceState(route, ''); return renderInbox(); }
  await ensureBrandColor(b);
  const halo = await ringOf(id);
  const items = (await DB.byBrand(id)).filter(notPending).sort((x, y) => y.id - x.id);
  bgTint = rgbOf(lighter(brandHex(b))).join(',');
  const pin = pinnedNote(b);
  const list = pin ? [pin, ...items] : items; // η σημείωση της μάρκας πάντα πρώτη
  const has = { all: 1, note: 1 };
  for (const it of items) has[it.type] = 1;
  if (brandFilter.id !== id) brandFilter = { id, f: 'all' };
  const filters = FILTERS.filter(([k]) => k !== 'audio' || has.audio);
  if (!filters.some(([k]) => k === brandFilter.f)) brandFilter.f = 'all';
  const nNotes = list.filter(i => i.type === 'note').length;

  $('#app').innerHTML = `
    <div class="nav solid-actions" id="nav" data-at="70">
      <button class="nav-back" id="back">${svg('back')}<span>Μάρκες</span></button>
      <div class="nav-title">${esc(b.name)}</div>
      <div class="nav-actions"><button class="nav-icon" id="shareAll" aria-label="Κοινοποίηση">${svg('share')}</button>
        <button class="nav-icon" id="bMore" aria-label="Περισσότερα">${svg('more')}</button></div>
    </div>
    <div class="screen brand" style="${brandVars(b)}">
    <div class="bhead">
      <button class="logo-btn halo-${halo}" id="logoBtn" aria-label="Αλλαγή λογότυπου">${logoHtml(b, 'logo lg')}<span class="badge">${svg('camera')}</span></button>
      <div class="texts"><h1>${esc(b.name)}</h1><div class="sub">${esc(itemsText(list.length - nNotes, nNotes))}</div></div>
      <canvas class="mini-sphere" id="miniSphere" aria-hidden="true"></canvas>
    </div>
    <div class="actions5">
      <button class="act" id="aPhoto">${svg('camera')}<span>Φωτό</span></button>
      <button class="act" id="aVideo">${svg('videocam')}<span>Βίντεο</span></button>
      <button class="act" id="aVoice">${svg('mic')}<span>Ήχος</span></button>
      <button class="act note" id="aNote">${svg('note')}<span>Σημείωση</span></button>
      <button class="act" id="aLink">${svg('link')}<span>Σύνδεσμος</span></button>
    </div>
    <div class="segmented" id="seg"><span class="thumb"></span>${filters.map(([k, l]) => `<button data-f="${k}">${l}</button>`).join('')}</div>
    <div class="media-grid" id="items"></div>
    ${list.length ? '<div class="footnote">Κράτα πατημένη μια κάρτα για περισσότερες επιλογές (σημείωση, ημερομηνία, διαγραφή).</div>' : ''}
  </div>`;

  $('#back').onclick = () => history.length > 1 && history.state && history.state.view === 'brand' ? history.back() : go({ view: 'home' });
  $('#logoBtn').onclick = () => logoMenu(id);
  if (window.SphereBG && SphereBG.mini) try { mini = SphereBG.mini($('#miniSphere'), { warm: halo === 'gold' ? true : halo === 'silver' ? false : null, rgb: rgbOf(pastel(brandHex(b))) }); } catch (e) { mini = null; }
  $('#shareAll').onclick = () => shareBrand(b, list);
  $('#bMore').onclick = () => sheet(b.name, [
    { icon: 'tag', label: 'Αλλαγή λογότυπου', fn: () => logoMenu(id) },
    { icon: 'edit', label: 'Μετονομασία', fn: () => renameBrand(b) },
    { icon: 'share', label: 'Κοινοποίηση όλων', fn: () => shareBrand(b, list) },
    { icon: 'trash', label: 'Διαγραφή μάρκας', danger: true, fn: () => confirmBox(`Διαγραφή μάρκας «${b.name}»; Θα σβηστούν και όλα τα αρχεία της.`, 'Διαγραφή', async () => { await deleteBrand(id); go({ view: 'home' }); }) },
  ]);
  $('#aPhoto').onclick = () => sheet('Φωτογραφία', [
    { icon: 'camera', label: 'Τράβηξε φωτογραφία', fn: () => addMedia(id, 'image/*', { capture: 'environment' }) },
    { icon: 'gallery', label: 'Από τη συλλογή (φωτό & βίντεο)', fn: () => addMedia(id, 'image/*,video/*', { multiple: true }) },
  ]);
  $('#aVideo').onclick = () => sheet('Βίντεο', [
    { icon: 'videocam', label: 'Τράβηξε βίντεο', fn: () => addMedia(id, 'video/*', { capture: 'environment' }) },
    { icon: 'gallery', label: 'Από τη συλλογή', fn: () => addMedia(id, 'video/*', { multiple: true }) },
    { icon: 'link', label: 'Σύνδεσμος YouTube', fn: () => addLinkDialog(id) },
  ]);
  $('#aVoice').onclick = () => recordVoice(id);
  $('#aNote').onclick = () => noteEditor({ brand: b });
  $('#aLink').onclick = () => addLinkDialog(id);

  const grid = $('#items'), seg = $('#seg'), thumb = $('.thumb', seg);
  const placeThumb = scroll => {
    const on = $('button.on', seg);
    if (!on) return;
    thumb.style.width = on.offsetWidth + 'px';
    thumb.style.transform = `translateX(${on.offsetLeft - 2}px)`;
    if (scroll && seg.scrollWidth > seg.clientWidth) seg.scrollTo({ left: on.offsetLeft - (seg.clientWidth - on.offsetWidth) / 2, behavior: scroll === 'smooth' ? 'smooth' : 'auto' });
  };
  segFix = () => { if ($('#seg') === seg) placeThumb(false); };
  const draw = () => {
    const f = brandFilter.f;
    const shown = f === 'all' ? list : list.filter(i => i.type === f);
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.f === f));
    grid.innerHTML = shown.length ? shown.map(cardHtml).join('')
      : `<div class="empty">${f === 'note' ? 'Καμία σημείωση ακόμα.<br><span class="muted">Πάτα «Σημείωση» για να γράψεις μία.</span>'
        : list.length ? 'Τίποτα σε αυτή την κατηγορία.' : 'Τίποτα ακόμα.<br><span class="muted">Πρόσθεσε φωτογραφίες, βίντεο, σημειώσεις ή συνδέσμους από τα κουμπιά πάνω.</span>'}</div>`;
    grid.dataset.list = '';
    grid._shown = shown;
  };
  draw();
  placeThumb('auto');
  requestAnimationFrame(() => { seg.classList.add('ready'); placeThumb(false); });
  seg.onclick = e => { const x = e.target.closest('button'); if (!x || x.dataset.f === brandFilter.f) return; brandFilter.f = x.dataset.f; draw(); placeThumb('smooth'); };
  const byId = Object.fromEntries(list.map(i => [i.id, i]));
  onTiles(grid, it => openItem(byId[it], grid._shown || list, b), it => tileMenu(byId[it], b));
}

/** Ψεύτικη κυματομορφή, ίδια κάθε φορά για το ίδιο αρχείο. */
function waveSvg(seed) {
  let x = (seed * 9301 + 49297) % 233280, bars = '';
  for (let i = 0; i < 15; i++) {
    x = (x * 9301 + 49297) % 233280;
    const h = 6 + Math.round((x / 233280) * 30);
    bars += `<rect x="${2 + i * 8}" y="${20 - h / 2}" width="4" height="${h}" rx="2"/>`;
  }
  return `<svg class="wave" viewBox="0 0 120 40" aria-hidden="true">${bars}</svg>`;
}

/** Κάρτα σημείωσης (κίτρινη, με το κείμενο). */
function noteCardHtml(it) {
  const day = shortDay(it.date || it.created || Date.now());
  return `<div class="tile note slab ${it.pinned ? 'pinned' : ''}" data-id="${it.id}" role="button" tabindex="0">
    <div class="nbody"><div class="ntop">${svg('note')}<span class="nbadge">ΣΗΜΕΙΩΣΗ</span>${it.pinned ? `<span class="npin">${svg('pin')}Μάρκα</span>` : ''}</div>
      <div class="ntext">${esc((it.note || '').trim())}</div></div>
    <div class="cap"><span class="m">Σημείωση · ${esc(day)}</span></div>${unsyncHtml(it)}</div>`;
}
/** Μικρό «σύννεφο με γραμμή»: δεν έχει ανέβει ακόμα στο cloud. */
function unsyncHtml(it) {
  if (!it || !it.dirty || it.pinned || !Sync.loggedIn()) return '';
  const t = it.syncErr ? 'Δεν ανέβηκε ακόμα — ' + it.syncErr : 'Δεν ανέβηκε ακόμα';
  return `<span class="unsync ${it.syncErr ? 'err' : ''}" title="${esc(t)}" aria-label="${esc(t)}">${svg('cloudOff')}</span>`;
}

function cardHtml(it) {
  if (it.type === 'note') return noteCardHtml(it);
  const caption = (it.note || '').trim();
  const note = caption.split('\n')[0];
  const day = shortDay(it.date || it.created || Date.now());
  const kind = it.type === 'link' || it.type === 'audio' || it.type === 'video' ? it.type : 'photo';
  if (kind === 'photo' || kind === 'video') {
    // όπως στις Φωτογραφίες του iPhone: μόνο η εικόνα· η λεζάντα (αν υπάρχει) πάνω της, κάτω
    const img = it.thumb ? `<img class="th" src="${blobUrl(it.thumb)}" alt="">` : svg(kind === 'video' ? 'videocam' : 'photo');
    const pill = (kind === 'video' ? `<span class="vpill">${svg('play')}${it.duration ? `<span>${fmtDur(it.duration)}</span>` : ''}</span>` : '') + unsyncHtml(it);
    const cap = caption ? `<span class="ocap"><span>${esc(caption)}</span></span>` : '';
    return `<div class="tile media slab ${kind} ${caption ? 'captioned' : ''}" data-id="${it.id}" role="button" tabindex="0" aria-label="${kind === 'video' ? 'Βίντεο' : 'Φωτογραφία'}">
    <div class="thumbbox">${img}${cap}${pill}</div></div>`;
  }
  let thumb, title, meta;
  if (kind === 'link') {
    const yt = ytId(it.url);
    thumb = `${yt ? `<img class="th" src="https://i.ytimg.com/vi/${esc(yt)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">` : ''}<span class="yt-chip">${svg('play')}</span>`;
    title = it.title || note || String(it.url || '').replace(/^https?:\/\/(www\.)?/, '');
    meta = yt ? 'YouTube' : (hostOf(it.url) || 'Σύνδεσμος');
  } else {
    thumb = waveSvg(it.id) + (it.duration ? `<span class="dur">${fmtDur(it.duration)}</span>` : '');
    title = note || 'Φωνητική σημείωση';
    meta = `Ήχος${it.duration ? ' · ' + fmtDur(it.duration) : ''} · ${day}`;
  }
  return `<div class="tile slab ${kind}" data-id="${it.id}" role="button" tabindex="0">
    <div class="thumbbox">${thumb}${unsyncHtml(it)}</div>
    <div class="cap"><span class="t ${note || kind === 'link' ? '' : 'dim'}">${esc(title)}</span><span class="m">${esc(meta)}</span></div></div>`;
}

/** Πάτημα & παρατεταμένο πάτημα στις κάρτες. */
function onTiles(grid, tap, longTap) {
  let timer = null, fired = false, sx = 0, sy = 0;
  grid.addEventListener('touchstart', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    fired = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    timer = setTimeout(() => { fired = true; t.classList.add('held'); setTimeout(() => t.classList.remove('held'), 300); if (navigator.vibrate) navigator.vibrate(15); longTap(+t.dataset.id); }, 480);
  }, { passive: true });
  grid.addEventListener('touchmove', e => {
    if (Math.hypot(e.touches[0].clientX - sx, e.touches[0].clientY - sy) > 10) clearTimeout(timer);
  }, { passive: true });
  // μετά από παρατεταμένο πάτημα να μη φτάσει «κλικ» στο μενού που μόλις άνοιξε (θα το έκλεινε)
  grid.addEventListener('touchend', e => { clearTimeout(timer); if (fired && e.cancelable) e.preventDefault(); });
  grid.addEventListener('touchcancel', () => clearTimeout(timer));
  grid.addEventListener('contextmenu', e => { const t = e.target.closest('.tile'); if (t) { e.preventDefault(); fired = true; longTap(+t.dataset.id); } });
  grid.addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    if (fired) { fired = false; return; }
    tap(+t.dataset.id);
  });
}

function tileMenu(it, brand) {
  if (!it) return;
  if (it.type === 'note') {
    const first = (it.note || '').trim().split('\n').slice(0, 3).join('\n');
    return sheet((it.pinned ? 'Σημείωση μάρκας' : fmtDate(it.date || it.created)) + '\n\n' + (first.length > 160 ? first.slice(0, 160) + '…' : first), [
      { icon: 'edit', label: 'Επεξεργασία', fn: () => noteEditor({ brand, item: it }) },
      { icon: 'copy', label: 'Αντιγραφή κειμένου', fn: () => copyText(it.note || '') },
      { icon: 'share', label: 'Κοινοποίηση', fn: () => shareData({ text: it.note || '' }) },
      { icon: 'trash', label: 'Διαγραφή σημείωσης', danger: true, fn: () => confirmDeleteNote(brand, it) },
    ]);
  }
  if (it.type === 'link') {
    return sheet(it.title || it.url, [
      { icon: 'open', label: 'Άνοιγμα', fn: () => window.open(it.url, '_blank') },
      { icon: 'share', label: 'Κοινοποίηση συνδέσμου', fn: () => shareData({ text: it.url, title: it.title || '' }) },
      { icon: 'copy', label: 'Αντιγραφή συνδέσμου', fn: () => copyText(it.url) },
      { icon: 'edit', label: 'Αλλαγή τίτλου', fn: () => dialog({ title: 'Τίτλος βίντεο', fields: [{ id: 't', value: it.title || '' }], buttons: [cancelBtn, { label: 'Αποθήκευση', fn: async v => { it.title = v.t.trim(); await DB.put('items', it); render(); } }] }) },
      { icon: 'trash', label: 'Διαγραφή', danger: true, fn: () => confirmBox('Να διαγραφεί ο σύνδεσμος;', 'Διαγραφή', () => softDelete(it, { label: 'Ο σύνδεσμος διαγράφηκε' })) },
    ]);
  }
  const what = it.type === 'photo' ? 'φωτογραφίας' : it.type === 'video' ? 'βίντεο' : 'φωνητικής σημείωσης';
  let head = fmtDate(it.date || it.created);
  if (it.type !== 'photo' && it.duration) head += ' · ' + fmtDur(it.duration);
  if (it.note) head += '\n\n' + it.note;
  const opts = [
    { icon: 'edit', label: it.note ? 'Αλλαγή σημείωσης' : 'Πρόσθεσε σημείωση', fn: () => editNote(it, render) },
    { icon: 'calendar', label: 'Αλλαγή ημερομηνίας', fn: () => editDate(it, render) },
  ];
  if (it.type === 'photo') {
    opts.push({ icon: 'text', label: 'Ανάγνωση κειμένου (PIN, VIN…)', fn: () => runOcr(it, render) });
    opts.push({ icon: 'tag', label: 'Ορισμός ως λογότυπο', fn: async () => { await setLogo(brand.id, await DB.get('files', it.id)); toast('Ορίστηκε ως λογότυπο'); render(); } });
  }
  opts.push({ icon: 'share', label: 'Κοινοποίηση', fn: () => shareItem(it) });
  opts.push({ icon: 'trash', label: `Διαγραφή ${what}`, danger: true, fn: () => confirmBox(`Διαγραφή ${what};`, 'Διαγραφή', () => softDelete(it, { label: 'Διαγράφηκε' })) });
  sheet(head, opts);
}

/* --- σημειώσεις & ημερομηνίες --- */
/** Σημειώσεις ως κάρτες: νέα σημείωση (item χωρίς αρχείο) ή αλλαγή υπάρχουσας.
 *  item.pinned → η παλιά σημείωση της μάρκας (brands.notes). */
function noteEditor({ brand, item, draft }) {
  const isNew = !item;
  const ov = $('#overlay');
  const when = isNew ? brand.name : item.pinned ? `Σημείωση μάρκας · ${brand.name}` : `${brand.name} · ${fmtDate(item.date || item.created)}`;
  ov.innerHTML = `<div class="backdrop"><div class="sheet note-sheet" role="dialog" aria-label="Σημείωση">
    <div class="nbar"><button class="nb-btn" id="neCancel">Άκυρο</button>
      <div class="nb-title">${isNew ? 'Νέα σημείωση' : 'Σημείωση'}</div>
      ${isNew ? '' : `<button class="nb-trash" id="neTrash" aria-label="Διαγραφή σημείωσης">${svg('trash')}</button>`}
      <button class="nb-btn strong" id="neSave">${isNew ? 'Προσθήκη' : 'Τέλος'}</button></div>
    <div class="nmeta">${item && item.pinned ? svg('pin') : svg('note')}<span>${esc(when)}</span></div>
    <textarea id="neText" class="note-ed" placeholder="Γράψε τη σημείωση… (π.χ. Τσιπ ID48, λάμα SIP22, OBD με …)">${esc(draft != null ? draft : isNew ? '' : item.note || '')}</textarea>
    ${isNew ? '' : `<div class="ntools"><button class="nt-btn" id="neCopy">${svg('copy')}<span>Αντιγραφή</span></button>
      <button class="nt-btn danger" id="neDel">${svg('trash')}<span>Διαγραφή</span></button></div>`}
  </div></div>`;
  const bd = ov.firstChild, ta = $('#neText');
  const save = async () => {
    const text = ta.value.trim();
    closeOverlay();
    if (isNew) {
      if (!text) return;
      const now = Date.now();
      await DB.put('items', { brandId: brand.id, type: 'note', note: text, file: null, mime: null, url: null, title: null, duration: 0, thumb: null, created: now, date: now });
      toast('Η σημείωση αποθηκεύτηκε');
      return render();
    }
    if (!text) return confirmDeleteNote(brand, item);
    if (text === (item.note || '').trim()) return;
    if (item.pinned) {
      const b = await DB.get('brands', brand.id);
      if (!b) return;
      b.notes = text; await DB.put('brands', b);
    } else {
      const cur = await DB.get('items', item.id);
      if (!cur) return;
      cur.note = text; await DB.put('items', cur);
    }
    toast('Αποθηκεύτηκε');
    render();
  };
  const cancel = () => {
    const text = ta.value;
    if (text.trim() === (isNew ? '' : (item.note || '').trim())) return closeOverlay();
    dialog({ title: 'Απόρριψη αλλαγών;', msg: 'Ό,τι έγραψες δεν θα αποθηκευτεί.', buttons: [{ label: 'Συνέχεια', cls: 'left', fn: () => noteEditor({ brand, item, draft: text }) }, { label: 'Απόρριψη' }] });
  };
  $('#neSave').onclick = save;
  $('#neCancel').onclick = cancel;
  bd.addEventListener('click', e => { if (e.target === bd) cancel(); });
  if (!isNew) {
    $('#neCopy').onclick = () => copyText(ta.value.trim());
    $('#neDel').onclick = () => { closeOverlay(); confirmDeleteNote(brand, item); };
    $('#neTrash').onclick = () => { closeOverlay(); confirmDeleteNote(brand, item); };
  }
  // νέα σημείωση: εστίαση αμέσως (μέσα στο ίδιο άγγιγμα), αλλιώς το iOS δεν ανοίγει το πληκτρολόγιο.
  // υπάρχουσα: πρώτα φαίνεται όλο το κείμενο· ένα άγγιγμα σε αυτό ανοίγει το πληκτρολόγιο.
  if (isNew || draft != null) {
    try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
    try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { }
  }
}
function confirmDeleteNote(brand, item) {
  confirmBox('Να διαγραφεί η σημείωση;', 'Διαγραφή', () => softDelete(Object.assign({}, item, { brandId: item.brandId || brand.id }), { label: 'Η σημείωση διαγράφηκε' }));
}
function editNote(it, after) {
  const btns = [cancelBtn];
  if (it.note) btns.push({ label: 'Διαγραφή', fn: async () => { it.note = ''; await DB.put('items', it); after && after(); } });
  btns.push({ label: 'Αποθήκευση', fn: async v => { it.note = v.n.trim(); await DB.put('items', it); toast('Αποθηκεύτηκε'); after && after(); } });
  dialog({ title: 'Σημείωση', fields: [{ id: 'n', type: 'textarea', value: it.note || '', placeholder: 'π.χ. PIN 4821 – Toyota Yaris ΑΒΓ-1234' }], buttons: btns });
}
function toLocalInput(ms) {
  const d = new Date(ms); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
function editDate(it, after) {
  dialog({
    title: 'Ημερομηνία', msg: 'Μπαίνει αυτόματα. Άλλαξέ την μόνο αν χρειάζεται.',
    fields: [{ id: 'd', type: 'datetime-local', value: toLocalInput(it.date || it.created), noFocus: true }],
    buttons: [cancelBtn, {
      label: 'Αποθήκευση', fn: async v => {
        const t = new Date(v.d).getTime();
        if (!t) return;
        it.date = t; await DB.put('items', it); after && after();
      }
    }]
  });
}

function renameBrand(b) {
  dialog({
    title: 'Μετονομασία', fields: [{ id: 'n', value: b.name }],
    buttons: [cancelBtn, { label: 'OK', fn: async v => { if (!v.n.trim()) return; b.name = v.n.trim(); await DB.put('brands', b); render(); } }]
  });
}

/* --- λογότυπο --- */
function logoMenu(id) {
  DB.get('brands', id).then(b => {
    const opts = [
      { icon: 'globe', label: 'Αυτόματα από το ίντερνετ', fn: async () => { toast(`Αναζήτηση λογότυπου για «${b.name}»…`); const ok = await fetchLogoFor(b); toast(ok ? 'Βρέθηκε λογότυπο' : 'Δεν βρέθηκε. Δοκίμασε από τη συλλογή.', 3000); render(); } },
      { icon: 'gallery', label: 'Από τη συλλογή', fn: async () => { const f = await pickFiles('image/*'); if (f[0]) { await setLogo(id, f[0]); render(); } } },
      { icon: 'camera', label: 'Με την κάμερα', fn: async () => { const f = await pickFiles('image/*', { capture: 'environment' }); if (f[0]) { await setLogo(id, f[0]); render(); } } },
    ];
    if (b.logo) opts.push({ icon: 'remove', label: 'Αφαίρεση λογότυπου', danger: true, fn: async () => { b.logo = null; b.color = null; await DB.put('brands', b); render(); } });
    sheet('Λογότυπο μάρκας', opts);
  });
}

/* --- προσθήκη αρχείων --- */
async function addMedia(brandId, accept, opts) {
  const files = await pickFiles(accept, opts);
  if (!files.length) return;
  if (files.length > 1) toast(`Προσθήκη ${files.length} αρχείων…`);
  let fails = 0;
  for (const f of files) {
    try { await addFile(brandId, f); } catch (e) { fails++; }
  }
  if (fails) toast(`${fails} αρχεία δεν μπόρεσαν να προστεθούν`, 3000);
  else toast(files.length > 1 ? 'Προστέθηκαν' : 'Αποθηκεύτηκε');
  render();
}

async function addLinkDialog(brandId, given) {
  let clip = given || '';
  if (!clip) try { clip = (await navigator.clipboard.readText()) || ''; } catch (e) { }
  const m = clip.match(/https?:\/\/\S+/);
  dialog({
    title: 'Νέος σύνδεσμος', msg: 'Στο YouTube πάτα «Κοινοποίηση → Αντιγραφή συνδέσμου» και μετά έλα εδώ.',
    fields: [{ id: 'u', type: 'url', value: m ? m[0] : '', placeholder: 'Σύνδεσμος (https://youtu.be/…)' }, { id: 't', placeholder: 'Τίτλος (προαιρετικά)' }],
    buttons: [cancelBtn, {
      label: 'Αποθήκευση', fn: async v => {
        let u = (v.u.match(/https?:\/\/\S+/) || [])[0];
        if (!u && v.u.trim() && !/\s/.test(v.u.trim())) u = 'https://' + v.u.trim();
        if (!u) return toast('Δεν βρέθηκε σύνδεσμος');
        await DB.put('items', { brandId, type: 'link', url: u, title: v.t.trim(), note: '', created: Date.now(), date: Date.now() });
        toast('Ο σύνδεσμος αποθηκεύτηκε');
        render();
      }
    }]
  });
}

/* --- φωνητική σημείωση --- */
async function recordVoice(brandId) {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    return dialog({ title: 'Χρειάζεται μικρόφωνο', msg: 'Επίτρεψε το μικρόφωνο για την εφαρμογή (Ρυθμίσεις → Safari → Μικρόφωνο) και δοκίμασε ξανά.', buttons: [{ label: 'OK' }] });
  }
  const mime = ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  let rec;
  try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); } catch (e) {
    stream.getTracks().forEach(t => t.stop());
    return toast('Η εγγραφή δεν υποστηρίζεται εδώ', 3000);
  }
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const start = Date.now();
  let save = false;
  rec.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    clearInterval(tick);
    if (!save) return;
    const type = (rec.mimeType || mime || 'audio/mp4').split(';')[0];
    const blob = new Blob(chunks, { type });
    if (blob.size < 500) return toast('Πολύ σύντομη εγγραφή');
    const ext = type.includes('webm') ? 'webm' : 'm4a';
    const file = new File([blob], `voice-${Date.now()}.${ext}`, { type });
    await addFile(brandId, file, { kind: 'audio', duration: Date.now() - start });
    toast('Η φωνητική σημείωση αποθηκεύτηκε');
    render();
  };
  rec.start(250);
  dialog({
    title: 'Φωνητική σημείωση',
    html: `<div class="rec"><div class="ring"><div class="p"></div><div class="m">${svg('mic')}</div></div>
      <div class="timer" id="recT">0:00</div><div class="red"><span class="recdot"></span>Εγγραφή… μίλα κανονικά</div></div>`,
    buttons: [
      { label: 'Ακύρωση', cls: 'left', fn: () => { save = false; rec.stop(); } },
      { label: 'Τέλος & αποθήκευση', fn: () => { save = true; rec.stop(); } },
    ]
  });
  const tick = setInterval(() => { const t = $('#recT'); if (t) t.textContent = fmtDur(Date.now() - start); }, 250);
}

/* ======================= Προβολή ======================= */
function openItem(it, list, brand) {
  if (!it) return;
  if (it.type === 'note') return noteEditor({ brand, item: it });
  if (it.type === 'link') return window.open(it.url, '_blank');
  if (it.type === 'photo') return openPhotoViewer(it, list.filter(i => i.type === 'photo'));
  openMediaViewer(it);
}

function infoPanelHtml() {
  return `<div class="info-panel" id="infoPanel"><div class="top"><div class="label">Σημείωση</div>
    <button class="date-chip" id="dateChip"></button></div>
    <div class="note-box" id="noteBox"></div>
    <div class="small-hint">Πάτα τη σημείωση ή την ημερομηνία για αλλαγή</div></div>`;
}
function fillInfo(it) {
  const nb = $('#noteBox');
  if (it.note) { nb.textContent = it.note; nb.classList.remove('placeholder'); }
  else { nb.textContent = 'Πρόσθεσε σημείωση (π.χ. PIN, όχημα)'; nb.classList.add('placeholder'); }
  $('#dateChip').innerHTML = svg('calendar') + '<span>' + esc(fmtDate(it.date || it.created)) + '</span>';
}

function closeViewer() {
  const v = $('.viewer');
  if (v) { v.querySelectorAll('video,audio').forEach(m => { m.pause(); m.removeAttribute('src'); m.load && m.load(); }); v.remove(); }
  render();
}

async function openPhotoViewer(start, photos) {
  let idx = Math.max(0, photos.findIndex(p => p.id === start.id));
  const host = document.createElement('div');
  host.className = 'viewer';
  host.innerHTML = `<div class="stage" id="stage">
      <img class="full" id="full" alt="">
      <div class="vbar" id="vbar"><button class="icon-btn" id="vBack" aria-label="Πίσω">${svg('back')}</button><div class="title" id="vCount"></div>
        <button class="icon-btn" id="vOcr">${svg('text')}</button><button class="icon-btn" id="vShare">${svg('share')}</button><button class="icon-btn" id="vMore">${svg('more')}</button></div>
      <div class="hint-chip" id="hintChip">${photos.length > 1 ? 'Ζουμ με 2 δάχτυλα · σύρε για την επόμενη' : 'Ζουμ με 2 δάχτυλα ή διπλό πάτημα'}</div>
    </div>${infoPanelHtml()}`;
  document.body.appendChild(host);
  setTimeout(() => { const h = $('#hintChip'); if (h) h.style.opacity = 0; }, 3500);
  history.pushState({ ...route, viewer: true }, '');
  const onPop = () => { window.removeEventListener('popstate', onPop, true); host.remove(); };
  window.addEventListener('popstate', onPop, true);

  const img = $('#full'), stage = $('#stage');
  let S = 1, X = 0, Y = 0, fit = 1, url = null;

  const apply = () => { img.style.transform = `translate(${X}px,${Y}px) scale(${S})`; };
  const clamp = () => {
    const W = stage.clientWidth, H = stage.clientHeight, w = img.naturalWidth * S, h = img.naturalHeight * S;
    X = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, X));
    Y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, Y));
  };
  const fitImg = () => {
    if (!img.naturalWidth) return;
    fit = Math.min(stage.clientWidth / img.naturalWidth, stage.clientHeight / img.naturalHeight);
    S = fit; clamp(); apply();
  };
  img.onload = fitImg;

  const show = async () => {
    const it = photos[idx];
    $('#vCount').textContent = `${idx + 1} / ${photos.length}`;
    fillInfo(it);
    if (url) URL.revokeObjectURL(url);
    if (it.thumb) { url = URL.createObjectURL(it.thumb); img.src = url; }
    const full = await DB.get('files', it.id);
    if (full && photos[idx] === it) {
      const u2 = URL.createObjectURL(full);
      img.src = u2;
      if (url) URL.revokeObjectURL(url);
      url = u2;
    }
  };
  show();
  const ro = new ResizeObserver(fitImg); ro.observe(stage);

  // --- αφή: ζουμ, μετακίνηση, σύρσιμο, διπλό πάτημα ---
  let t0 = null, lastTap = 0, tapTimer = null;
  stage.addEventListener('touchstart', e => {
    if (e.target.closest('.vbar')) return;
    e.preventDefault();
    const ts = e.touches;
    if (ts.length === 2) {
      const mx = (ts[0].clientX + ts[1].clientX) / 2, my = (ts[0].clientY + ts[1].clientY) / 2;
      t0 = { pinch: true, d: Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY), S, X, Y, mx, my };
    } else if (ts.length === 1) {
      t0 = { pinch: false, x: ts[0].clientX, y: ts[0].clientY, X, Y, time: Date.now(), moved: false };
    }
  }, { passive: false });
  stage.addEventListener('touchmove', e => {
    if (!t0) return;
    e.preventDefault();
    const ts = e.touches, r = stage.getBoundingClientRect();
    if (t0.pinch && ts.length === 2) {
      const d = Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
      const ns = Math.max(fit, Math.min(fit * 6, t0.S * d / t0.d));
      const mx = t0.mx - r.left, my = t0.my - r.top;
      X = mx - (mx - t0.X) * ns / t0.S; Y = my - (my - t0.Y) * ns / t0.S; S = ns;
      clamp(); apply();
    } else if (!t0.pinch && ts.length === 1) {
      const dx = ts[0].clientX - t0.x, dy = ts[0].clientY - t0.y;
      if (Math.hypot(dx, dy) > 8) t0.moved = true;
      if (S > fit * 1.02) { X = t0.X + dx; Y = t0.Y + dy; clamp(); apply(); }
    }
  }, { passive: false });
  stage.addEventListener('touchend', e => {
    if (!t0) return;
    const was = t0;
    if (e.touches.length) { t0 = null; return; }
    t0 = null;
    if (was.pinch) return;
    const end = e.changedTouches[0], dx = end.clientX - was.x, dy = end.clientY - was.y;
    if (S <= fit * 1.02 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { // σύρσιμο
      const n = idx + (dx < 0 ? 1 : -1);
      if (n >= 0 && n < photos.length) { idx = n; show(); } else toast(dx < 0 ? 'Τελευταία φωτογραφία' : 'Πρώτη φωτογραφία');
      return;
    }
    if (was.moved) return;
    const now = Date.now();
    if (now - lastTap < 300) { // διπλό πάτημα
      clearTimeout(tapTimer); lastTap = 0;
      const r = stage.getBoundingClientRect(), px = end.clientX - r.left, py = end.clientY - r.top;
      if (S > fit * 1.05) { S = fit; } else { const ns = fit * 2.5; X = px - (px - X) * ns / S; Y = py - (py - Y) * ns / S; S = ns; }
      clamp(); apply();
    } else {
      lastTap = now;
      tapTimer = setTimeout(() => { // μονό πάτημα: κρύβει/δείχνει την κάρτα
        const p = $('#infoPanel'), bar = $('#vbar');
        const hide = !p.classList.contains('hidden');
        p.classList.toggle('hidden', hide); bar.style.opacity = hide ? 0 : 1;
      }, 300);
    }
  });

  const cur = () => photos[idx];
  $('#vBack').onclick = () => history.back();
  $('#noteBox').onclick = () => editNote(cur(), () => fillInfo(cur()));
  $('#dateChip').onclick = () => editDate(cur(), () => fillInfo(cur()));
  $('#vOcr').onclick = () => runOcr(cur(), () => fillInfo(cur()));
  $('#vShare').onclick = () => shareItem(cur());
  $('#vMore').onclick = () => sheet(null, [
    { icon: 'tag', label: 'Ορισμός ως λογότυπο', fn: async () => { await setLogo(cur().brandId, await DB.get('files', cur().id)); toast('Ορίστηκε ως λογότυπο'); } },
    { icon: 'trash', label: 'Διαγραφή', danger: true, fn: () => confirmBox('Διαγραφή αυτής της φωτογραφίας;', 'Διαγραφή', async () => {
        softDelete(cur(), { label: 'Η φωτογραφία διαγράφηκε' });
        photos.splice(idx, 1);
        if (!photos.length) return history.back();
        idx = Math.min(idx, photos.length - 1); show();
      }) },
  ]);
  // όταν κλείνει, ξαναζωγραφίζει τη μάρκα
  const obs = new MutationObserver(() => { if (!document.body.contains(host)) { obs.disconnect(); ro.disconnect(); if (url) URL.revokeObjectURL(url); } });
  obs.observe(document.body, { childList: true });
}

async function openMediaViewer(it) {
  const file = await DB.get('files', it.id);
  if (!file) return toast('Το αρχείο δεν βρέθηκε');
  const url = URL.createObjectURL(file);
  const host = document.createElement('div');
  host.className = 'viewer';
  const isAudio = it.type === 'audio';
  host.innerHTML = `<div class="stage" style="touch-action:auto">
      ${isAudio ? `<div class="audio-stage"><div class="audio-ring" id="ring"><div class="pulse"></div><button id="pp">${svg('play')}</button></div>
        <div class="ttl">Φωνητική σημείωση</div><input type="range" id="seek" min="0" max="1000" value="0"><div class="time" id="time">0:00</div>
        <audio id="media" src="${url}" preload="auto" playsinline></audio></div>`
      : `<video id="media" src="${url}" controls playsinline autoplay></video>`}
      <div class="vbar"><button class="icon-btn" id="mBack" aria-label="Πίσω">${svg('back')}</button><div class="title">${isAudio ? 'Φωνητική σημείωση' : 'Βίντεο'}</div>
        <button class="icon-btn" id="mShare">${svg('share')}</button><button class="icon-btn" id="mMore">${svg('more')}</button></div>
    </div>${infoPanelHtml()}`;
  document.body.appendChild(host);
  fillInfo(it);
  history.pushState({ ...route, viewer: true }, '');
  const onPop = () => { window.removeEventListener('popstate', onPop, true); const m = $('#media', host); if (m) m.pause(); host.remove(); URL.revokeObjectURL(url); render(); };
  window.addEventListener('popstate', onPop, true);

  $('#mBack').onclick = () => history.back();
  $('#noteBox').onclick = () => editNote(it, () => fillInfo(it));
  $('#dateChip').onclick = () => editDate(it, () => fillInfo(it));
  $('#mShare').onclick = () => shareItem(it);
  $('#mMore').onclick = () => sheet(null, [
    { icon: 'trash', label: 'Διαγραφή', danger: true, fn: () => confirmBox(isAudio ? 'Διαγραφή φωνητικής σημείωσης;' : 'Διαγραφή βίντεο;', 'Διαγραφή', async () => { softDelete(it, { label: 'Διαγράφηκε' }); history.back(); }) },
  ]);

  if (isAudio) {
    const a = $('#media'), pp = $('#pp'), seek = $('#seek'), time = $('#time'), ring = $('#ring');
    const total = () => (isFinite(a.duration) && a.duration > 0 ? a.duration * 1000 : it.duration || 0);
    const upd = () => {
      const t = total();
      if (!seek.dragging) seek.value = t ? (a.currentTime * 1000 / t) * 1000 : 0;
      time.textContent = `${fmtDur(a.currentTime * 1000)} / ${fmtDur(t)}`;
    };
    a.ontimeupdate = upd; a.onloadedmetadata = upd;
    a.onplay = () => { pp.innerHTML = svg('pause'); ring.classList.add('playing'); };
    a.onpause = a.onended = () => { pp.innerHTML = svg('play'); ring.classList.remove('playing'); };
    pp.onclick = () => a.paused ? a.play() : a.pause();
    seek.oninput = () => { seek.dragging = true; };
    seek.onchange = () => { seek.dragging = false; a.currentTime = (seek.value / 1000) * total() / 1000; };
    upd();
    a.play().catch(() => { });
  }
}

/* ======================= Κοινοποίηση ======================= */
async function shareData(data) {
  try {
    if (navigator.share) { await navigator.share(data); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  if (data.text) { copyText(data.text); return true; }
  toast('Η κοινοποίηση δεν υποστηρίζεται εδώ');
  return false;
}
function copyText(t) {
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Αντιγράφηκε')).catch(() => toast('Δεν αντιγράφηκε'));
}
function fileFor(it, blob) {
  const ext = (blob.type.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace('quicktime', 'mov').split(';')[0];
  return new File([blob], it.name && /\.\w+$/.test(it.name) ? it.name : `${it.type}-${it.id}.${ext}`, { type: blob.type });
}
async function shareItem(it) {
  if (it.type === 'note') return shareData({ text: it.note || '' });
  const blob = await DB.get('files', it.id);
  if (!blob) return;
  const text = [it.note, fmtDate(it.date || it.created)].filter(Boolean).join('\n');
  const f = fileFor(it, blob);
  if (navigator.canShare && navigator.canShare({ files: [f] })) return shareData({ files: [f], text });
  shareData({ text });
}
async function shareBrand(b, list) {
  let text = b.name;
  const files = [];
  for (const it of list) { // η σημείωση της μάρκας είναι η πρώτη κάρτα της λίστας
    if (it.type === 'note') { text += '\n\n' + (it.note || '').trim(); continue; }
    if (it.type === 'link') { text += '\n' + (it.title ? it.title + ': ' : '') + it.url; continue; }
    if (it.note) text += '\n• ' + it.note.replace(/\n/g, ' ');
    const blob = await DB.get('files', it.id);
    if (blob) files.push(fileFor(it, blob));
  }
  if (files.length && navigator.canShare && navigator.canShare({ files })) {
    // νέο πάτημα, γιατί το iOS ζητάει η κοινοποίηση να γίνεται αμέσως μετά από άγγιγμα
    return dialog({
      title: `Κοινοποίηση «${b.name}»`, msg: `${files.length} αρχεία μαζί με τις σημειώσεις.`,
      buttons: [cancelBtn, { label: 'Κοινοποίηση', fn: () => shareData({ files, text, title: b.name }) }]
    });
  }
  shareData({ text, title: b.name });
}

/* ======================= Ανάγνωση κειμένου ======================= */
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s); });
}
async function runOcr(it, after) {
  dialog({ title: 'Ανάγνωση κειμένου…', html: `<div class="msg" id="ocrMsg">Προετοιμασία… (την πρώτη φορά χρειάζεται ίντερνετ)</div><div class="progress"><div id="ocrBar"></div></div>`, buttons: [] });
  try {
    if (!window.Tesseract) await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
    const blob = await DB.get('files', it.id);
    const input = await resizeBlob(blob, 2200);
    const { data } = await Tesseract.recognize(input, 'eng', {
      logger: m => {
        const bar = $('#ocrBar'), msg = $('#ocrMsg');
        if (bar && typeof m.progress === 'number') bar.style.width = Math.round(m.progress * 100) + '%';
        if (msg && m.status) msg.textContent = m.status === 'recognizing text' ? 'Διαβάζω το κείμενο…' : 'Φόρτωση…';
      }
    });
    const text = (data.text || '').trim();
    if (!text) return dialog({ title: 'Δεν βρέθηκε κείμενο', msg: 'Δοκίμασε φωτογραφία πιο κοντά, με καλό φως και χωρίς αντανάκλαση.', buttons: [{ label: 'OK' }] });
    dialog({
      title: 'Κείμενο που βρέθηκε', msg: 'Μπορείς να το διορθώσεις ή να κρατήσεις μόνο ό,τι θέλεις.',
      fields: [{ id: 't', type: 'textarea', value: text, cls: 'mono', noFocus: true }],
      buttons: [
        { label: 'Κοινοποίηση', cls: 'left', fn: v => shareData({ text: v.t.trim() }) },
        { label: 'Αντιγραφή', fn: v => copyText(v.t.trim()) },
        { label: 'Στη σημείωση', fn: async v => { it.note = it.note ? it.note + '\n' + v.t.trim() : v.t.trim(); await DB.put('items', it); toast('Προστέθηκε στη σημείωση'); after && after(); } },
      ]
    });
  } catch (e) {
    dialog({ title: 'Αποτυχία ανάγνωσης', msg: navigator.onLine ? String(e.message || e) : 'Την πρώτη φορά η ανάγνωση κειμένου χρειάζεται ίντερνετ για να κατεβάσει τα αρχεία της. Μετά δουλεύει και χωρίς.', buttons: [{ label: 'OK' }] });
  }
}

/* ======================= Λογότυπα από το ίντερνετ ======================= */
const LOGO_BASE = 'https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/';
const ALIAS = { mercedes: 'mercedes-benz', mercedesbenz: 'mercedes-benz', minicooper: 'mini', vw: 'volkswagen', landrover: 'land-rover', alfaromeo: 'alfa-romeo', rangerover: 'land-rover' };
let logoIndex = null;
const key = s => norm(s).replace(/[^a-z0-9α-ω]/g, '');
async function loadLogoIndex() {
  if (logoIndex) return;
  try {
    const arr = await (await fetch(LOGO_BASE + 'data.json')).json();
    logoIndex = {};
    for (const o of arr) if (o && o.slug) { logoIndex[key(o.name || o.slug)] = o.slug; logoIndex[key(o.slug)] = o.slug; }
  } catch (e) { logoIndex = null; }
}
async function slugFor(name) {
  await loadLogoIndex();
  let k = key(name);
  if (ALIAS[k]) k = key(ALIAS[k]);
  if (logoIndex) {
    if (logoIndex[k]) return logoIndex[k];
    let best = null;
    for (const ik in logoIndex) if (ik.length >= 3 && (k.startsWith(ik) || ik.startsWith(k)) && (!best || ik.length > best.length)) best = ik;
    if (best) return logoIndex[best];
  }
  return ALIAS[key(name)] || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
async function fetchLogoFor(b) {
  const slug = await slugFor(b.name);
  for (const dir of ['optimized/', 'thumb/', 'original/']) {
    try {
      const r = await fetch(LOGO_BASE + dir + slug + '.png');
      if (!r.ok) continue;
      const blob = await r.blob();
      await loadImage(blob);
      await setLogo(b.id, blob);
      return true;
    } catch (e) { }
  }
  return false;
}
let fetching = false;
async function fetchLogos(silent) {
  if (fetching) return;
  fetching = true;
  if (!silent) toast('Αναζήτηση λογότυπων στο ίντερνετ…');
  const missing = (await DB.all('brands')).filter(b => !b.logo);
  let ok = 0, failsInRow = 0;
  for (const b of missing) {
    if (await fetchLogoFor(b)) { ok++; failsInRow = 0; }
    else if (!logoIndex && ++failsInRow >= 3) break; // μάλλον χωρίς ίντερνετ
  }
  fetching = false;
  if (ok > 0 || !missing.length) localStorage.setItem('autoLogosDone', '1');
  if (!missing.length) { if (!silent) toast('Όλες οι μάρκες έχουν ήδη λογότυπο'); }
  else if (!ok) { if (!silent) toast('Δεν βρέθηκαν λογότυπα. Είσαι συνδεδεμένος στο ίντερνετ;', 3500); }
  else toast(`Βρέθηκαν ${ok} από ${missing.length} λογότυπα`, 3000);
  if (route.view === 'home' && !$('.viewer')) render();
}


/* ======================= Συγχρονισμός Android ↔ iPhone (Supabase) ======================= */
const SB_URL = 'https://mwxuiiapbmoeektxnail.supabase.co';
const SB_KEY = 'sb_publishable_4YjqG-5NgBXPfTwQAksOCg_uqyCfvoZ';
const MAX_FILE = 50 * 1024 * 1024;
const EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heic', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac',
  'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/webm': 'webm', 'audio/amr': 'amr' };
function mimeOfName(n) {
  n = (n || '').toLowerCase();
  const e = n.slice(n.lastIndexOf('.') + 1);
  for (const [m, x] of Object.entries(EXT)) if (x === e) return e === 'webm' && n.startsWith('aud') ? 'audio/webm' : m;
  return 'image/jpeg';
}

const Sync = {
  running: false, again: false, timer: null, lastError: null,
  configured: () => SB_URL.startsWith('https://'),
  get s() { try { return JSON.parse(localStorage.getItem('sync') || '{}'); } catch (e) { return {}; } },
  save(patch) { localStorage.setItem('sync', JSON.stringify(Object.assign(this.s, patch))); },
  loggedIn() { return !!this.s.refresh; },
  email() { return this.s.email || ''; },

  kick() {
    if (!Sync.configured() || !Sync.loggedIn()) return;
    clearTimeout(Sync.timer);
    Sync.timer = setTimeout(() => Sync.now(), 800);
  },

  /** Κάθε κλήση έχει όριο χρόνου: ένα «κολλημένο» αίτημα (π.χ. το iPhone πήγε στο παρασκήνιο) δεν παγώνει πια τον συγχρονισμό. */
  async http(method, path, { body, type, tok, prefer, raw, timeout = 30000, headers } = {}) {
    const h = Object.assign({ apikey: SB_KEY }, headers || {});
    if (tok) h.Authorization = 'Bearer ' + tok;
    if (prefer) h.Prefer = prefer;
    if (type) h['Content-Type'] = type;
    const ac = window.AbortController ? new AbortController() : null;
    const t = ac ? setTimeout(() => ac.abort(), timeout) : 0;
    try {
      let res;
      try { res = await fetch(SB_URL + path, { method, headers: h, body, signal: ac ? ac.signal : undefined }); }
      catch (e) { throw new Error(ac && ac.signal.aborted ? 'δεν απάντησε ο server (λήξη χρόνου)' : 'χωρίς σύνδεση με τον server'); }
      if (raw) return res;
      const text = await res.text();
      let json = null; try { json = text ? JSON.parse(text) : null; } catch (e) { }
      return { code: res.status, json, text };
    } finally { clearTimeout(t); }
  },

  async login(email, pass, signup) {
    const r = await this.http('POST', signup ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password',
      { body: JSON.stringify({ email: email.trim(), password: pass }), type: 'application/json' });
    if (r.code >= 400 || !r.json || !r.json.access_token) {
      let err = (r.json && (r.json.msg || r.json.error_description || r.json.message)) || '';
      if (/invalid login/i.test(err)) err = 'Λάθος email ή κωδικός';
      else if (/already registered/i.test(err)) err = 'Υπάρχει ήδη λογαριασμός με αυτό το email – πάτα «Σύνδεση»';
      else if (signup && r.code < 400) err = 'Ο λογαριασμός θέλει επιβεβαίωση email (κλείσε το «Confirm email» στο Supabase)';
      throw new Error(err || 'σφάλμα ' + r.code);
    }
    this.session(r.json);
    this.save({ email: email.trim() });
  },
  session(j) {
    this.save({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, user: j.user.id });
  },
  logout() { localStorage.removeItem('sync'); },
  async token() {
    const s = this.s;
    if (Date.now() > (s.exp || 0) - 120000) {
      const r = await this.http('POST', '/auth/v1/token?grant_type=refresh_token', { body: JSON.stringify({ refresh_token: s.refresh }), type: 'application/json' });
      if (r.code === 400 || r.code === 401) { this.save({ refresh: null }); throw new Error('η σύνδεση έληξε – συνδέσου ξανά'); }
      if (r.code >= 400) throw new Error('σφάλμα ' + r.code);
      this.session(r.json);
    }
    return this.s.access;
  },

  /** Συγχρονισμός τώρα. Επιστρέφει μήνυμα. force: αγνοεί την αναμονή (backoff) των στοιχείων που απέτυχαν. */
  async now(manual, force) {
    if (!this.configured() || !this.loggedIn() || !navigator.onLine) return;
    if (this.running && Date.now() - (this.runStart || 0) > 300000) this.running = false; // ασφάλεια: κολλημένος γύρος
    if (this.running) { this.again = true; if (force) this.force = true; return 'Ο συγχρονισμός τρέχει ήδη…'; }
    this.running = true; this.runStart = Date.now();
    if (force) this.force = true;
    clearTimeout(this.retryT);
    let changed = 0, msg;
    // παλμοί μόνο για πραγματικά νέα αρχεία· όχι στον πρώτο συγχρονισμό μετά το άνοιγμα/τη σύνδεση
    this.events = []; this.quiet = !this.warm || !(this.s.svItems > 0); this.pushed = 0;
    try {
      do { this.again = false; changed += await this.run(); } while (this.again);
      this.warm = true;
      this.lastError = null; this.fails = 0;
      this.save({ lastOk: Date.now(), lastErr: null });
      msg = changed ? `Ήρθαν ${changed} αλλαγές ✔` : this.pushed ? `Ανέβηκαν ${this.pushed} ✔` : 'Όλα συγχρονισμένα ✔';
    } catch (e) {
      msg = 'Συγχρονισμός: ' + (e.message || e);
      this.lastError = msg;
      this.save({ lastErr: msg, lastErrAt: Date.now() });
      if (manual) toast(msg, 4000);
      // νέα προσπάθεια με αυξανόμενη αναμονή (5″ → 5′)
      this.fails = (this.fails || 0) + 1;
      const d = [5, 15, 30, 60, 120, 300][Math.min(this.fails - 1, 5)] * 1000;
      this.retryT = setTimeout(() => this.now(), d);
    }
    this.running = false;
    await this.countPending().catch(() => { });
    const ev = this.events; this.events = [];
    const shown = (changed || this.pushed) && !$('.viewer') && !$('#overlay').innerHTML ? render() : null;
    if (ev.length) Promise.resolve(shown).then(() => firePulses(ev)).catch(() => { });
    return msg;
  },

  /** Πόσα περιμένουν να ανέβουν (στοιχεία + σβησμένα). */
  async countPending() {
    if (!DB.db) return this.pendingN || 0;
    const its = await DB.all('items'), tombs = await DB.all('tomb');
    this.pendingN = its.filter(i => i.dirty).length + tombs.length;
    this.pendingErr = (its.find(i => i.dirty && i.syncErr) || {}).syncErr || null;
    return this.pendingN;
  },

  async run() {
    const tok = await this.token(), me = this.s.user;
    const force = this.force; this.force = false;
    let n = 0;
    const errs = [], step = async f => { try { await f(); } catch (e) { errs.push(e); } };
    n += await this.pullBrands(tok, me); // πρώτα: ενώνει τις ίδιες μάρκες πριν ανέβει οτιδήποτε
    await step(async () => { n += await this.pullItems(tok, me); }); // αποτυχία λήψης δεν σταματά το ανέβασμα
    await step(() => this.pushTombs(tok, me));
    await step(() => this.pushBrands(tok, me));
    await step(() => this.repair(tok, me));
    await step(() => this.probeAm(tok));
    await step(() => this.pushItems(tok, me, force));
    if (errs.length) throw errs[0];
    return n;
  },

  async getAll(table, since, tok) {
    const all = [];
    for (; ;) {
      const r = await this.http('GET', `/rest/v1/${table}?select=*&sv=gt.${since}&order=sv.asc&limit=500`, { tok });
      if (r.code >= 400) throw new Error(`${table}: σφάλμα ${r.code} ${r.text}`);
      all.push(...r.json);
      if (r.json.length < 500) break;
      since = r.json[r.json.length - 1].sv;
    }
    return all;
  },
  async upsert(table, rows, tok) {
    const r = await this.http('POST', `/rest/v1/${table}?on_conflict=uid`, { body: JSON.stringify(rows), type: 'application/json', tok, prefer: 'resolution=merge-duplicates,return=minimal' });
    if (r.code >= 400) throw new Error(`${table}: σφάλμα ${r.code} ${r.text}`);
  },
  objPath: (me, name) => `/storage/v1/object/files/${me}/${encodeURIComponent(name)}`,
  async download(tok, me, name, mime) {
    const res = await this.http('GET', `/storage/v1/object/authenticated/files/${me}/${encodeURIComponent(name)}`, { tok, raw: true });
    if (!res.ok) return null;
    const b = await res.blob();
    return new Blob([b], { type: mime || mimeOfName(name) });
  },
  /** Ανεβάζει ένα αρχείο· ρίχνει σφάλμα αν αποτύχει (ποτέ σιωπηλά). Ήδη υπάρχον αρχείο = επιτυχία. */
  async upload(tok, me, name, blob) {
    if (!blob) throw new Error('λείπει το αρχείο');
    if (blob.size > MAX_FILE) throw new Error(`πολύ μεγάλο αρχείο (${(blob.size / 1048576).toFixed(0)} MB, όριο 50 MB)`);
    const type = blob.type || mimeOfName(name), timeout = 60000 + Math.round(blob.size / 100); // ≥100 KB/s
    const r = await this.http('POST', this.objPath(me, name), { body: blob, type, tok, timeout });
    if (r.code < 300) return true;
    if (/exists|Duplicate|409/i.test(r.text) || r.code === 409) return true;
    const r2 = await this.http('PUT', this.objPath(me, name), { body: blob, type, tok, timeout });
    if (r2.code >= 300) throw new Error('ανέβασμα αρχείου: σφάλμα ' + r.code + '/' + r2.code + ' ' + (r2.text || r.text || '').slice(0, 160));
    return true;
  },

  async pullBrands(tok, me) {
    let since = this.s.svBrands || 0, n = 0;
    const rows = await this.getAll('brands', since, tok);
    const all = rows.length ? await DB.all('brands') : [];
    for (const o of rows) {
      since = Math.max(since, o.sv);
      let b = all.find(x => x.uid === o.uid);
      if (o.deleted) {
        if (b) { for (const it of await DB.byBrand(b.id)) { await DB.rawDel('items', it.id); await DB.rawDel('files', it.id); } await DB.rawDel('brands', b.id); all.splice(all.indexOf(b), 1); n++; }
        continue;
      }
      if (!b) { // ίδιο όνομα (π.χ. έτοιμες μάρκες) → ένωση
        const nm = (o.name || '').trim().toLowerCase();
        b = all.find(x => (x.name || '').trim().toLowerCase() === nm);
        if (b) {
          if (b.uid && b.uid !== o.uid) await DB.rawPut('tomb', { uid: b.uid, tbl: 'brands', file: null, updated: Date.now() });
          b.uid = o.uid; b.updated = 0;
          for (const it of await DB.byBrand(b.id)) { it.dirty = 1; await DB.rawPut('items', it); }
        }
      }
      if (b && (b.updated || 0) > (o.updated || 0)) continue; // η δική μας αλλαγή είναι πιο νέα
      b = b || { created: o.created || o.updated, logo: null, color: null };
      b.uid = o.uid; b.name = o.name || ''; b.notes = o.notes || '';
      if (!o.logo) { b.logo = null; b.color = null; b.logoFile = null; }
      else if (o.logo !== b.logoFile) {
        const blob = await this.download(tok, me, o.logo, 'image/png');
        if (blob) { b.logo = blob; b.logoFile = o.logo; try { b.color = await dominantColor(blob); } catch (e) { } }
      }
      b.updated = o.updated || 0; b.dirty = 0;
      const bid = await DB.rawPut('brands', b);
      if (!b.id) { b.id = bid; all.push(b); }
      n++;
    }
    this.save({ svBrands: since });
    return n;
  },

  async pullItems(tok, me) {
    let since = this.s.svItems || 0, n = 0;
    const rows = await this.getAll('items', since, tok);
    const items = await DB.all('items');
    const byUid = new Map(items.map(i => [i.uid, i]));
    const brands = await DB.all('brands');
    const brandByUid = new Map(brands.map(b => [b.uid, b]));
    // κατέβασμα 4 αρχείων ταυτόχρονα
    const need = rows.filter(o => !o.deleted && o.kind !== 'link' && o.kind !== 'note' && o.file && (!byUid.get(o.uid) || byUid.get(o.uid).file !== o.file));
    const pre = new Map();
    await parallel(need, 4, async o => { pre.set(o.uid, await this.download(tok, me, o.file, o.mime)); });
    for (const o of rows) {
      const local = byUid.get(o.uid);
      if (o.deleted) {
        // τοπική αλλαγή που δεν ανέβηκε ακόμα και είναι νεότερη: κρατιέται (θα ανέβει)
        if (local && !(local.dirty && (local.updated || 0) > (o.updated || 0))) { await DB.rawDel('items', local.id); await DB.rawDel('files', local.id); n++; }
        since = Math.max(since, o.sv); continue;
      }
      // η δική μας εκδοχή είναι νεότερη ή ίδια αλλά δεν έχει επιβεβαιωθεί ότι ανέβηκε → δεν την πατάμε με του server
      if (local && ((local.updated || 0) > (o.updated || 0) || (local.dirty && (local.updated || 0) >= (o.updated || 0)))) { since = Math.max(since, o.sv); continue; }
      const brand = brandByUid.get(o.brand_uid);
      if (!brand) { since = Math.max(since, o.sv); continue; }
      if (!local && !this.quiet && this.events) this.events.push(['in', brand.id]);
      const it = local || { created: o.created || o.updated, thumb: null };
      it.uid = o.uid; it.brandId = brand.id; it.note = o.note || ''; it.updated = o.updated || 0; it.dirty = 0;
      // 4.9 Aftermarket: section/meta από το cloud — ποτέ δεν σβήνει τοπικές τιμές με null (στήλες που λείπουν / παλιά εφαρμογή)
      if (o.section) it.section = o.section;
      if (o.meta != null) { try { it.meta = typeof o.meta === 'string' ? JSON.parse(o.meta) : o.meta; } catch (e) { } }
      if (o.section) delete it.metaPending;
      it.date = o.date == null ? (o.created || Date.now()) : o.date;
      let blob = null;
      if (o.kind === 'link') {
        it.type = 'link'; it.url = o.url || ''; it.title = o.title || '';
      } else if (o.kind === 'note') { // σημείωση: μόνο κείμενο, κανένα αρχείο για κατέβασμα
        it.type = 'note'; it.file = null; it.mime = null; it.url = null; it.title = null; it.duration = 0; it.thumb = null;
      } else {
        if (!o.file) { since = Math.max(since, o.sv); continue; } // αρχείο χωρίς όνομα: τίποτα για κατέβασμα
        it.type = o.kind || 'photo';
        it.duration = o.duration || 0;
        if (!local || local.file !== o.file) {
          blob = pre.has(o.uid) ? pre.get(o.uid) : await this.download(tok, me, o.file, o.mime);
          if (!blob) { since = Math.max(since, o.sv); continue; } // δεν ανέβηκε ακόμα
          it.mime = blob.type; it.name = o.file;
          try {
            if (it.type === 'photo') it.thumb = await resizeBlob(blob, 400);
            else if (it.type === 'video') { const v = await videoInfo(blob); it.thumb = v.thumb; if (!it.duration) it.duration = v.duration; }
          } catch (e) { }
        }
        it.file = o.file; it.uploaded = 1;
      }
      const id = await DB.rawPut('items', it);
      if (blob) await DB.rawPut('files', blob, id);
      it.id = id; byUid.set(it.uid, it);
      since = Math.max(since, o.sv);
      n++;
    }
    this.save({ svItems: since });
    return n;
  },

  async pushTombs(tok, me) {
    let err = null;
    for (const t of await DB.all('tomb')) {
      try {
        await this.upsert(t.tbl, [{ uid: t.uid, deleted: true, updated: t.updated }], tok);
        if (t.file) await this.http('DELETE', this.objPath(me, t.file), { tok }).catch(() => { });
        await DB.rawDel('tomb', t.uid);
      } catch (e) { err = err || e; } // συνεχίζει με τα υπόλοιπα
    }
    if (err) throw err;
  },

  /** dirty=0 μόνο αν δεν άλλαξε στο μεταξύ (και μόνο μετά από επιβεβαιωμένο ανέβασμα) */
  async clean(store, id, updated) {
    const cur = await DB.get(store, id);
    if (!cur) return;
    const same = (cur.updated || 0) === updated, wasFresh = !!cur.fresh;
    if (same) cur.dirty = 0;
    if (wasFresh) cur.fresh = 0; // ανέβηκε τουλάχιστον μία φορά
    delete cur.syncErr; delete cur.tries; delete cur.nextTry;
    await DB.rawPut(store, cur);
  },
  /** Αποτυχία ενός στοιχείου: μένει dirty, κρατάει το σφάλμα και ξαναδοκιμάζει με αυξανόμενη αναμονή. */
  async markFail(id, e) {
    const cur = await DB.get('items', id);
    if (!cur) return;
    cur.tries = (cur.tries || 0) + 1;
    cur.syncErr = String((e && e.message) || e).slice(0, 200);
    cur.nextTry = Date.now() + [0, 5, 15, 30, 60, 120, 300, 900][Math.min(cur.tries, 7)] * 1000;
    await DB.rawPut('items', cur);
  },

  async pushBrands(tok, me) {
    const dirty = [];
    for (const b of await DB.all('brands')) {
      if (!b.uid) { b.uid = newUid(); b.updated = b.created || Date.now(); b.dirty = 1; await DB.rawPut('brands', b); }
      if (b.dirty) dirty.push(b);
    }
    if (!dirty.length) return;
    await parallel(dirty.filter(b => b.logo && !b.logoFile), 4, async b => {
      const name = `logo_${b.uid}_${Date.now()}.png`;
      let ok = false;
      try { ok = await this.upload(tok, me, name, b.logo); } catch (e) { console.warn('[sync] logo', e); } // το λογότυπο δεν μπλοκάρει τη μάρκα
      if (ok) {
        const cur = await DB.get('brands', b.id);
        if (cur) { cur.logoFile = name; await DB.rawPut('brands', cur); }
        b.logoFile = name;
      }
    });
    await this.upsert('brands', dirty.map(b => ({ uid: b.uid, name: b.name, notes: b.notes || null, logo: b.logo ? (b.logoFile || null) : null,
      created: b.created || b.updated, updated: b.updated, deleted: false })), tok);
    for (const b of dirty) await this.clean('brands', b.id, b.updated);
  },

  /** Το αρχείο ενός στοιχείου με το σωστό είδος (διορθώνει τοπικά λάθος «photo/video»). → { blob, kind, mime } */
  async fileInfo(it) {
    const blob = await DB.get('files', it.id);
    if (!blob) return { blob: null, kind: it.type, mime: it.mime || (it.file ? mimeOfName(it.file) : '') };
    let det = null;
    try { det = await detectFile(new File([blob], it.name || it.file || '', { type: blob.type || it.mime || '' })); } catch (e) { }
    let kind = it.type, mime = blob.type || it.mime || '';
    if (det && det.sure && det.kind !== kind && kind !== 'audio') kind = det.kind; // ο ήχος (π.χ. webm/m4a) μένει ήχος
    if (det && det.sure && (!mime || kindOfMime(mime) !== kind)) mime = det.mime;
    return { blob, kind, mime: mime || mimeOfName(it.file || it.name || '') };
  },

  /** Ετοιμάζει τη γραμμή ενός στοιχείου· για αρχεία, πρώτα ανεβαίνει το αρχείο. null = όχι ακόμα (π.χ. φτιάχνεται μικρογραφία). */
  async prepItem(tok, me, it, b) {
    const row = { uid: it.uid, brand_uid: b.uid, note: it.note || null, date: it.date || null, created: it.created || it.updated, updated: it.updated, deleted: false };
    if (it.section && !this.s.amNoCols) { row.section = it.section; row.meta = it.meta || null; }
    if (it.type === 'link') return Object.assign(row, { kind: 'link', url: it.url, title: it.title || null, file: null, mime: null, duration: 0 });
    if (it.type === 'note') return Object.assign(row, { kind: 'note', file: null, mime: null, url: null, title: null, duration: 0 });
    if (it.needThumb && Date.now() - (it.created || 0) < 120000) return null; // από κοινοποίηση: πρώτα η μετατροπή/μικρογραφία
    const { blob, kind, mime } = await this.fileInfo(it);
    if (!blob && !(it.uploaded && it.file)) throw new Error('λείπει το αρχείο από τη συσκευή');
    const cur = await DB.get('items', it.id);
    if (!cur) return null;
    let touched = false;
    if (cur.type !== kind) { cur.type = kind; it.type = kind; touched = true; }
    if (mime && cur.mime !== mime) { cur.mime = mime; touched = true; }
    if (!cur.file) { // σταθερό όνομα πριν το ανέβασμα, ώστε κάθε νέα προσπάθεια να γράφει στο ίδιο αρχείο
      const ext = EXT[mime] || EXT_KIND[extOf(cur.name)] && extOf(cur.name) || (kind === 'video' ? 'mp4' : kind === 'audio' ? 'm4a' : 'jpg');
      cur.file = (kind === 'video' ? 'VID_' : kind === 'audio' ? 'AUD_' : 'IMG_') + cur.uid + '.' + ext;
      touched = true;
    }
    if (touched) await DB.rawPut('items', cur);
    it.file = cur.file;
    if (!cur.uploaded) {
      const typed = blob.type === mime ? blob : new Blob([blob], { type: mime });
      let err;
      for (let k = 0; k < 3; k++) { // γρήγορες επαναλήψεις· μετά αναλαμβάνει το backoff
        try { await this.upload(tok, me, cur.file, typed); err = null; break; }
        catch (e) { err = e; if (/μεγάλο|λείπει/.test(e.message)) break; await sleep(800 * (k + 1)); }
      }
      if (err) throw err;
      const c2 = await DB.get('items', it.id);
      if (c2) { c2.uploaded = 1; c2.file = cur.file; await DB.rawPut('items', c2); }
    }
    return Object.assign(row, { kind, file: cur.file, mime, duration: Math.round(it.duration || 0), url: null, title: null });
  },

  /** Κάθε στοιχείο ανεβαίνει ανεξάρτητα: ένα που αποτυγχάνει δεν μπλοκάρει τα άλλα, και δεν χάνεται ποτέ σιωπηλά. */
  async pushItems(tok, me, force) {
    const brands = new Map((await DB.all('brands')).map(b => [b.id, b]));
    const dirty = [], now = Date.now();
    for (const it of await DB.all('items')) {
      if (!it.uid) { it.uid = newUid(); it.updated = it.created || Date.now(); it.dirty = 1; await DB.rawPut('items', it); }
      const b = brands.get(it.brandId);
      if (!it.dirty || !b || !b.uid) continue;
      if (!force && it.nextTry && it.nextTry > now) continue; // περιμένει το backoff του
      dirty.push(it);
    }
    if (!dirty.length) return;
    const ready = [], errs = [];
    await parallel(dirty, 3, async it => {
      try { const row = await this.prepItem(tok, me, it, brands.get(it.brandId)); if (row) ready.push({ it, row }); }
      catch (e) { errs.push(e); await this.markFail(it.id, e); }
    });
    const ok = async list => {
      for (const { it } of list) { if (it.fresh && this.events) this.events.push(['out', it.brandId]); await this.clean('items', it.id, it.updated); }
      this.pushed = (this.pushed || 0) + list.length;
    };
    // 4.9 Aftermarket: ο server δεν έχει ακόμα τις στήλες section/meta → στέλνονται χωρίς αυτές (φαίνονται ως
    // φωτογραφίες/σημειώσεις στις παλιές εφαρμογές) και μένουν metaPending για να ξανασταλούν όταν μπουν οι στήλες.
    const missingCol = e => /PGRST204|column .*(section|meta)|(section|meta).* column/i.test(String(e && e.message || e));
    const stripAm = async list => {
      for (const x of list) if (x.row.section !== undefined || x.it.section) {
        delete x.row.section; delete x.row.meta;
        const cur = await DB.get('items', x.it.id); if (cur && !cur.metaPending) { cur.metaPending = 1; await DB.rawPut('items', cur); }
      }
    };
    if (this.s.amNoCols) await stripAm(ready);
    for (let i = 0; i < ready.length; i += 50) {
      const chunk = ready.slice(i, i + 50);
      if (!this.s.amNoCols && chunk.some(x => x.row.section)) {
        try { await this.upsert('items', chunk.map(x => x.row), tok); await ok(chunk); continue; }
        catch (e) { if (missingCol(e)) { this.save({ amNoCols: 1, amProbeAt: Date.now() }); await stripAm(chunk); } }
      }
      try { await this.upsert('items', chunk.map(x => x.row), tok); await ok(chunk); }
      catch (e) { // η ομάδα απέτυχε → ένα-ένα, για να περάσουν όσα γίνεται
        for (const x of chunk) {
          try { await this.upsert('items', [x.row], tok); await ok([x]); }
          catch (e2) { errs.push(e2); await this.markFail(x.it.id, e2); }
        }
      }
    }
    if (errs.length) throw new Error(`${errs.length} ${errs.length === 1 ? 'στοιχείο δεν ανέβηκε' : 'στοιχεία δεν ανέβηκαν'} ακόμα (θα ξαναδοκιμάσει): ${errs[0].message || errs[0]}`);
  },

  /** Aftermarket: αν λείπουν οι στήλες section/meta, ξαναελέγχει κάθε ~6 ώρες· μόλις μπουν, ξαναστέλνονται όσα στάλθηκαν χωρίς αυτές. */
  async probeAm(tok) {
    if (!this.s.amNoCols || Date.now() - (this.s.amProbeAt || 0) < 6 * 3600e3) return;
    const r = await this.http('GET', '/rest/v1/items?select=uid,section,meta&limit=1', { tok });
    this.save({ amProbeAt: Date.now() });
    if (r.code >= 400) return;
    this.save({ amNoCols: 0 });
    for (const it of await DB.all('items')) if (it.metaPending) { it.dirty = 1; it.updated = Date.now(); delete it.metaPending; await DB.rawPut('items', it); }
  },

  /** Μία φορά: ό,τι δεν έφτασε ποτέ στο cloud ή έφτασε με λάθος είδος/τύπο, ξαναμπαίνει για ανέβασμα (upsert με το ίδιο uid). */
  async repair(tok, me) {
    const KEY = 'syncRepair1:' + (me || '');
    if (localStorage.getItem(KEY)) return;
    const remote = new Map();
    let since = 0;
    for (; ;) {
      const r = await this.http('GET', `/rest/v1/items?select=uid,kind,mime,file,deleted,sv&sv=gt.${since}&order=sv.asc&limit=1000`, { tok });
      if (r.code >= 400) throw new Error(`items: σφάλμα ${r.code} ${r.text}`);
      for (const o of r.json || []) remote.set(o.uid, o);
      if (!r.json || r.json.length < 1000) break;
      since = r.json[r.json.length - 1].sv;
    }
    const brands = new Map((await DB.all('brands')).map(b => [b.id, b]));
    let fixed = 0;
    for (const it0 of await DB.all('items')) {
      const b = brands.get(it0.brandId);
      if (!it0.uid || !b || !b.uid) continue;
      const o = remote.get(it0.uid);
      if (o && o.deleted) continue; // σβήστηκε αλλού
      const it = await DB.get('items', it0.id);
      if (!it) continue;
      let need = !o, touched = false;
      if (it.type !== 'link' && it.type !== 'note') {
        const { blob, kind, mime } = await this.fileInfo(it);
        if (kind !== it.type || (mime && mime !== it.mime)) { it.type = kind; it.mime = mime; touched = true; }
        if (blob && !it.uploaded && kind === 'photo' && isHeic(mime)) { // δεν ανέβηκε ακόμα: HEIC → JPEG
          try {
            const j = await heicToJpeg(new File([blob], it.name || 'IMG.heic', { type: mime }));
            await DB.rawPut('files', j, it.id); it.mime = j.type; it.name = j.name; it.file = null; touched = true;
            if (!it.thumb) it.thumb = await resizeBlob(j, 400).catch(() => null);
          } catch (e) { }
        }
        if (o && (o.kind !== it.type || !o.file || (o.mime && it.mime && o.mime !== it.mime))) need = true;
        if (blob && (!o || !o.file || o.kind !== it.type)) { it.uploaded = 0; if (o && o.kind !== it.type) it.file = null; } // ξανά το αρχείο, με σωστό όνομα/τύπο
        if (!blob && !o) need = false; // τίποτα να ανέβει (θα φανεί ως εκκρεμές αν είναι dirty)
      }
      if (need) { it.updated = Date.now(); it.dirty = 1; delete it.nextTry; fixed++; touched = true; }
      if (touched) await DB.rawPut('items', it);
    }
    localStorage.setItem(KEY, String(Date.now()));
    if (fixed) console.info('[sync] repair: ' + fixed + ' στοιχεία ξαναμπαίνουν για ανέβασμα');
  },
};

/** Παλμοί μετά από συγχρονισμό: ένας ανά μάρκα και κατεύθυνση, λίγο κλιμακωτά (η σφαίρα κρατάει έως 4 κομήτες). */
function firePulses(ev) {
  const groups = new Map();
  for (const [k, id] of ev) { const key = k + ':' + id; const g = groups.get(key) || { k, id, n: 0 }; g.n++; groups.set(key, g); }
  [...groups.values()].forEach((g, j) => setTimeout(() => syncPulse(g.k, g.id, g.n), Math.min(j, 10) * 220));
}

/** Τρέχει fn για κάθε στοιχείο, έως k ταυτόχρονα. */
async function parallel(list, k, fn) {
  let i = 0, err = null;
  const worker = async () => { while (i < list.length) { const x = list[i++]; try { await fn(x); } catch (e) { err = err || e; } } };
  await Promise.all(Array.from({ length: Math.min(k, list.length) }, worker));
  if (err) throw err;
}

/* Η ένδειξη «Συγχρονισμένο» ενημερώνεται γύρω από κάθε συγχρονισμό (η λογική του μένει ίδια). */
{
  const run = Sync.now;
  Sync.now = function (...a) {
    if (!Sync.running) syncStarted = Date.now();
    const p = run.apply(Sync, a);
    paintSync(); setTimeout(paintSync, 700);
    return p.finally(paintSync);
  };
}

async function syncDialog() {
  if (!Sync.configured()) return dialog({ title: 'Συγχρονισμός', msg: 'Ο χώρος στο cloud δεν έχει ρυθμιστεί ακόμα σε αυτή την έκδοση.', buttons: [{ label: 'OK' }] });
  if (Sync.loggedIn()) {
    const t = Sync.s.lastOk, n = await Sync.countPending().catch(() => 0);
    const last = t ? new Date(t).toLocaleString('el-GR') : 'ποτέ';
    const err = Sync.lastError || Sync.s.lastErr || Sync.pendingErr;
    const errAt = Sync.s.lastErrAt ? ' (' + new Date(Sync.s.lastErrAt).toLocaleString('el-GR') + ')' : '';
    const pend = n ? `Εκκρεμούν ${n} για ανέβασμα` : 'Όλα έχουν ανέβει ✔';
    const upNow = async () => { toast('Ανέβασμα…', 30000); const m = await Sync.now(true, true); await Sync.countPending().catch(() => { }); toast(Sync.pendingN ? `${m || ''}\nΕκκρεμούν ακόμα ${Sync.pendingN}` : (m || 'Ανέβηκαν όλα ✔'), 4000); };
    return dialog({
      title: 'Συγχρονισμός',
      msg: `Λογαριασμός: ${Sync.email()}\nΤελευταίος συγχρονισμός: ${last}\n${pend}\n\nΌ,τι προσθέτεις ή σβήνεις εδώ εμφανίζεται αυτόματα και στο Android (και αντίστροφα), όταν υπάρχει ίντερνετ.\nΆμεσος συγχρονισμός: ${RT.status}` + (err ? '\n\nΤελευταίο σφάλμα' + errAt + ':\n' + err : ''),
      buttons: [
        { label: 'Αποσύνδεση', cls: 'left', fn: () => { RT.stop('Ανενεργός'); Sync.logout(); toast('Αποσυνδέθηκες (τα αρχεία μένουν στο κινητό)', 3000); } },
        { label: 'Κλείσιμο' },
        ...(n ? [{ label: 'Ανέβασμα τώρα', fn: upNow }] : []),
        { label: 'Συγχρονισμός τώρα', fn: async () => { toast('Συγχρονισμός…', 20000); const m = await Sync.now(true, true); if (m) toast(m, 3000); } },
      ]
    });
  }
  dialog({
    title: 'Συγχρονισμός',
    msg: 'Βάλε το ίδιο email και κωδικό και στα δύο κινητά (Android και iPhone). Την πρώτη φορά πάτα «Νέος λογαριασμός», στο άλλο κινητό «Σύνδεση».',
    fields: [{ id: 'e', type: 'email', placeholder: 'email' }, { id: 'p', type: 'password', placeholder: 'κωδικός (τουλάχιστον 6)' }],
    buttons: [cancelBtn,
      { label: 'Νέος λογαριασμός', keep: true, fn: v => doLogin(v, true) },
      { label: 'Σύνδεση', keep: true, fn: v => doLogin(v, false) }]
  });
}
async function doLogin(v, signup) {
  if (!v.e.includes('@') || v.p.length < 6) return toast('Γράψε σωστό email και κωδικό με 6+ χαρακτήρες', 3000);
  toast('Σύνδεση…', 10000);
  try {
    await Sync.login(v.e, v.p, signup);
    closeOverlay();
    toast('Συνδέθηκες. Συγχρονισμός… (την πρώτη φορά ανεβαίνουν όλα, θέλει λίγη ώρα)', 20000);
    const m = await Sync.now(true);
    if (m) toast(m, 3000);
    RT.start();
  } catch (e) { toast(e.message || String(e), 4000); }
}

/* ======================= Backup ======================= */
async function exportBackup() {
  toast('Ετοιμάζω το αντίγραφο…', 10000);
  try {
    const zip = new JSZip();
    const brands = await DB.all('brands'), items = await DB.all('items');
    const data = {
      app: 'immobilizer-iphone', version: 1, created: Date.now(),
      brands: brands.map(({ logo, ...b }) => ({ ...b, hasLogo: !!logo })),
      items: items.map(({ thumb, ...i }) => ({ ...i, hasThumb: !!thumb })),
    };
    zip.file('data.json', JSON.stringify(data));
    for (const b of brands) if (b.logo) zip.file(`logos/${b.id}`, b.logo);
    for (const i of items) {
      if (i.thumb) zip.file(`thumbs/${i.id}`, i.thumb);
      if (i.type !== 'link' && i.type !== 'note') { const f = await DB.get('files', i.id); if (f) zip.file(`files/${i.id}`, f); }
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    const d = new Date();
    const name = `immobilizer-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`;
    const file = new File([blob], name, { type: 'application/zip' });
    $('#toast').classList.remove('show');
    let ok = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      dialog({
        title: 'Το αντίγραφο είναι έτοιμο', msg: `${(blob.size / 1048576).toFixed(1)} MB. Στο επόμενο βήμα διάλεξε «Αποθήκευση σε Αρχεία» (iCloud Drive) ή Google Drive.`,
        buttons: [cancelBtn, { label: 'Αποθήκευση', fn: async () => { if (await shareData({ files: [file] })) { localStorage.setItem('lastBackup', String(Date.now())); toast('Το αντίγραφο ασφαλείας αποθηκεύτηκε'); render(); } } }]
      });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    ok = true;
    if (ok) { localStorage.setItem('lastBackup', String(Date.now())); toast('Το αντίγραφο ασφαλείας κατέβηκε'); render(); }
  } catch (e) {
    toast('Σφάλμα: ' + (e.message || e), 4000);
  }
}

function importBackup() {
  confirmBox('Η επαναφορά θα αντικαταστήσει ΟΛΕΣ τις τωρινές μάρκες, φωτογραφίες, βίντεο και σημειώσεις. Συνέχεια;', 'Επιλογή αρχείου', async () => {
    const [f] = await pickFiles('.zip,application/zip');
    if (!f) return;
    toast('Επαναφορά…', 20000);
    try {
      const zip = await JSZip.loadAsync(f);
      const dj = zip.file('data.json');
      if (!dj) throw new Error('Αυτό το αρχείο δεν είναι αντίγραφο ασφαλείας της εφαρμογής για iPhone.');
      const data = JSON.parse(await dj.async('string'));
      await DB.clear('brands'); await DB.clear('items'); await DB.clear('files'); await DB.clear('tomb');
      const blobOf = async (path, type) => { const z = zip.file(path); return z ? new Blob([await z.async('arraybuffer')], { type: type || '' }) : null; };
      for (const b of data.brands) {
        const { hasLogo, ...rest } = b;
        rest.logo = hasLogo ? await blobOf(`logos/${b.id}`, 'image/png') : null;
        await DB.put('brands', rest);
      }
      for (const i of data.items) {
        const { hasThumb, ...rest } = i;
        rest.thumb = hasThumb ? await blobOf(`thumbs/${i.id}`, 'image/jpeg') : null;
        await DB.put('items', rest);
        if (i.type !== 'link' && i.type !== 'note') {
          const fb = await blobOf(`files/${i.id}`, i.mime || (i.type === 'photo' ? 'image/jpeg' : i.type === 'video' ? 'video/mp4' : 'audio/mp4'));
          if (fb) await DB.put('files', fb, i.id);
        }
      }
      localStorage.setItem('seeded', '1');
      toast('Η επαναφορά ολοκληρώθηκε', 3000);
      go({ view: 'home' });
    } catch (e) {
      toast('Σφάλμα: ' + (e.message || e), 5000);
    }
  });
}

/* ======================= Κλείδωμα ======================= */
const LOCK_TIMEOUT = 3 * 60 * 1000;
let unlocked = false, hiddenAt = 0;
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));

function lockOn() { return !!localStorage.getItem('lockPin'); }

function showLock() {
  if ($('.lock')) return;
  const hasFace = !!localStorage.getItem('lockCred');
  const el = document.createElement('div');
  el.className = 'lock';
  el.innerHTML = `<div class="big">${svg('lock')}</div><h1>Immobilizer</h1><div class="sub">Βάλε τον κωδικό σου</div>
    <div class="dots" id="dots"><span></span><span></span><span></span><span></span></div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
      <button class="ghost" data-k="face" aria-label="Face ID">${hasFace ? svg('face') : ''}</button><button data-k="0">0</button><button class="ghost" data-k="del" aria-label="Διαγραφή ψηφίου">${svg('del')}</button></div>
    ${hasFace ? `<button class="faceid" id="faceBtn">${svg('face')}<span>Ξεκλείδωμα με Face ID</span></button>` : ''}`;
  document.body.appendChild(el);
  let pin = '';
  const dots = $('#dots', el);
  const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < pin.length));
  el.querySelector('.keypad').onclick = async e => {
    const kb = e.target.closest('[data-k]'); const k = kb && kb.dataset.k; if (!k) return;
    if (k === 'face') return hasFace && faceUnlock(el);
    if (k === 'del') pin = pin.slice(0, -1);
    else if (pin.length < 4) pin += k;
    paint();
    if (pin.length === 4) {
      if (await sha('immo:' + pin) === localStorage.getItem('lockPin')) { unlock(el); }
      else { dots.classList.add('shake'); if (navigator.vibrate) navigator.vibrate(200); setTimeout(() => { dots.classList.remove('shake'); pin = ''; paint(); }, 400); }
    }
  };
  if (hasFace) $('#faceBtn', el).onclick = () => faceUnlock(el);
}
function unlock(el) { unlocked = true; el.style.transition = 'opacity .25s'; el.style.opacity = 0; setTimeout(() => el.remove(), 250); }
async function faceUnlock(el) {
  try {
    await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(localStorage.getItem('lockCred')) }], userVerification: 'required', timeout: 60000 } });
    unlock(el);
  } catch (e) { toast('Δεν έγινε ξεκλείδωμα – βάλε τον κωδικό'); }
}

function lockSettings() {
  if (lockOn()) {
    return sheet('Κλείδωμα ενεργό', [
      { icon: 'face', label: localStorage.getItem('lockCred') ? 'Face ID: Ενεργό (απενεργοποίηση)' : 'Ενεργοποίηση Face ID', fn: () => localStorage.getItem('lockCred') ? (localStorage.removeItem('lockCred'), toast('Face ID απενεργοποιήθηκε')) : setupFace() },
      { icon: 'hash', label: 'Αλλαγή κωδικού', fn: () => setPin() },
      { icon: 'unlock', label: 'Απενεργοποίηση κλειδώματος', danger: true, fn: () => dialog({ title: 'Βάλε τον κωδικό σου', fields: [{ id: 'p', type: 'password', inputmode: 'numeric', maxlength: 4 }], buttons: [cancelBtn, { label: 'Απενεργοποίηση', fn: async v => { if (await sha('immo:' + v.p) !== localStorage.getItem('lockPin')) return toast('Λάθος κωδικός'); localStorage.removeItem('lockPin'); localStorage.removeItem('lockCred'); toast('Το κλείδωμα απενεργοποιήθηκε'); } }] }) },
    ]);
  }
  setPin();
}
function setPin() {
  dialog({
    title: 'Κωδικός κλειδώματος', msg: 'Διάλεξε 4 ψηφία. Θα ζητείται όταν ανοίγεις την εφαρμογή.',
    fields: [{ id: 'a', type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: 'Κωδικός (4 ψηφία)' }, { id: 'b', type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: 'Ξανά τον κωδικό' }],
    buttons: [cancelBtn, {
      label: 'Αποθήκευση', fn: async v => {
        if (!/^\d{4}$/.test(v.a)) return toast('Ο κωδικός πρέπει να είναι 4 ψηφία', 3000);
        if (v.a !== v.b) return toast('Οι κωδικοί δεν ταιριάζουν', 3000);
        localStorage.setItem('lockPin', await sha('immo:' + v.a));
        unlocked = true;
        if (window.PublicKeyCredential && !localStorage.getItem('lockCred')) {
          dialog({ title: 'Και Face ID;', msg: 'Θες να ξεκλειδώνει και με Face ID / Touch ID; Ο κωδικός θα δουλεύει πάντα.', buttons: [{ label: 'Όχι', cls: 'left', fn: () => toast('Κλείδωμα ενεργό') }, { label: 'Ναι', fn: setupFace }] });
        } else toast('Κλείδωμα ενεργό');
      }
    }]
  });
}
async function setupFace() {
  try {
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge: rnd(32), rp: { name: 'Immobilizer' },
        user: { id: rnd(16), name: 'immobilizer', displayName: 'Immobilizer' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
        timeout: 60000,
      }
    });
    localStorage.setItem('lockCred', b64(cred.rawId));
    toast('Face ID ενεργό');
  } catch (e) {
    toast('Το Face ID δεν ενεργοποιήθηκε. Ο κωδικός δουλεύει κανονικά.', 3500);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  Sync.now();
  if (externalOpen) { externalOpen = false; return; }
  if (lockOn() && hiddenAt && Date.now() - hiddenAt > LOCK_TIMEOUT) { unlocked = false; showLock(); }
});

/* ======================= Εγκατάσταση ======================= */
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inAppBrowser = () => /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|WhatsApp|Viber|GSA\//.test(navigator.userAgent);
const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function showInstallHelp() {
  dialog({
    title: 'Στην αρχική οθόνη',
    msg: '1. Άνοιξε αυτή τη σελίδα στο Safari.\n2. Πάτα το κουμπί Κοινοποίηση (τετράγωνο με βελάκι προς τα πάνω).\n3. Διάλεξε «Προσθήκη στην οθόνη Αφετηρίας».\n4. Πάτα «Προσθήκη».\n\nΜετά άνοιγε την εφαρμογή ΜΟΝΟ από το εικονίδιο «Immobilizer». Τα δεδομένα της είναι ξεχωριστά από το Safari.',
    buttons: [{ label: 'Κατάλαβα' }]
  });
}

/* ======================= Φόντο: ιστός αστερισμού (FieldBG, bg.js) =======================
   Η θέση της σφαίρας μετριέται μία φορά ανά καρέ (getBoundingClientRect)· οι θέσεις των καρτών κρατιούνται σε
   συντεταγμένες περιεχομένου και ξαναμετριούνται μόνο όταν αλλάξει η διάταξη (render, αναζήτηση, εικόνες, μέγεθος). */
let fbg = null, scVer = 0, scDirty = true, scDT = 0, scHomeT = null, scSrc = [];
const scT = { x: 0, y: 0, r: 0, wide: false }, scLast = { x: 0, y: 0, r: 0, wide: false };
const scOut = { ver: 0, scroll: 0, target: null, sources: scSrc, la: 0 };
function bgDirty() { scDirty = true; clearTimeout(scDT); scDT = setTimeout(() => { scDirty = true; }, 460); }
const bgLocked = () => !!document.querySelector('body > .lock');
function bgSources(st) {
  const brand = route.view === 'brand', out = [];
  const els = brand ? [...document.querySelectorAll('#items .tile[data-id]')].slice(0, 20)
    : [...document.querySelectorAll('#grid .brand-cell[data-id]')].slice(0, 60);
  els.forEach((el, i) => {
    const b = el.getBoundingClientRect(); if (!b.width) return;
    const id = el.dataset.id;
    out.push({ x: b.left + b.width / 2, y: b.top + st + b.height * (brand ? .5 : .4), key: (brand ? 'i' : 'b') + id,
      warm: brand ? i % 5 === 2 : (favRing && favRing.get(+id) === true) || i % 7 === 3 });
  });
  return out;
}
function bgScene() {
  const st = window.scrollY || 0, locked = bgLocked(), brand = route.view === 'brand';
  let cv = null, la = 0;
  if (!locked) {
    if (brand) { cv = $('#miniSphere'); la = mini ? 1 : 0; }
    else { const h = $('#hero'); if (h && !h.classList.contains('off')) { cv = $('#sphere'); la = sphere && !sphere.stopped ? 1 : 0; } }
  }
  let T = null;
  const c = cv && cv.getBoundingClientRect();   // μία μέτρηση ανά καρέ
  if (c && c.width && c.height) {
    scT.x = c.left + c.width / 2; scT.y = c.top + c.height / 2 + st; scT.r = Math.min(c.width, c.height) * (brand ? .42 : .40); scT.wide = brand;
    T = scT; if (!brand) scHomeT = { x: scT.x, y: scT.y, r: scT.r, wide: false };
    if (Math.abs(scT.x - scLast.x) > 1 || Math.abs(scT.y - scLast.y) > 1 || Math.abs(scT.r - scLast.r) > .5 || scT.wide !== scLast.wide) scDirty = true;
  } else if (!brand && !locked) { T = scHomeT; la = 0; }  // σφαίρα κρυφή (αναζήτηση): τα νήματα σβήνουν προς την τελευταία θέση
  else la = 0;
  if (scDirty) {
    scDirty = false; scVer++;
    try { scSrc = T && !locked ? bgSources(st) : []; } catch (e) { scSrc = []; }
    if (T) { scLast.x = T.x; scLast.y = T.y; scLast.r = T.r; scLast.wide = T.wide; }
  }
  scOut.tint = locked ? null : bgTint;
  scOut.ver = scVer; scOut.scroll = st; scOut.target = T; scOut.sources = scSrc; scOut.la = la;
  return scOut;
}
/** Παλμός συγχρονισμού στο φόντο: λάμψη στο νήμα της μάρκας + φωτάκι στη σφαίρα + φωτεινό κύμα στον ιστό. */
function bgFlash(kind, brandId) {
  if (!fbg) return false;
  let key = null;
  if (route.view === 'home') key = 'b' + brandId;
  else if (route.view === 'brand' && route.id === brandId) key = scSrc.length ? scSrc[0].key : null;
  return fbg.flash(key, kind === 'out');
}
function startBg() {
  const cv = $('#bgc');
  if (!cv || !window.FieldBG || fbg) return;
  try { fbg = FieldBG.start(cv, bgScene); } catch (e) { fbg = null; }
  window.addEventListener('resize', bgDirty);
  if ('ResizeObserver' in window) new ResizeObserver(bgDirty).observe($('#app'));
  if ('MutationObserver' in window) {
    new MutationObserver(bgDirty).observe($('#app'), { childList: true, subtree: true });
    new MutationObserver(bgDirty).observe(document.body, { childList: true }); // οθόνη κλειδώματος
  }
}
window.__immoDebug.bg = () => fbg;

/* ======================= Εκκίνηση ======================= */
async function boot() {
  try {
    await DB.open();
  } catch (e) {
    document.body.innerHTML = '<div class="empty">Δεν ήταν δυνατό το άνοιγμα της αποθήκευσης.<br><span class="muted">Αν είσαι σε «Ιδιωτική περιήγηση», άνοιξε τη σελίδα κανονικά.</span></div>';
    return;
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  await seedIfNeeded();
  introLogos().catch(() => { });
  if (lockOn()) showLock();
  // από το Web Share Target (service worker) ή συντόμευση → κατευθείαν στα Εισερχόμενα
  const qs = new URLSearchParams(location.search);
  if (qs.has('inbox') || qs.has('shared')) { route = { view: 'inbox' }; history.replaceState(null, '', location.pathname); if (qs.get('shared') === 'err') setTimeout(() => toast('Η κοινοποίηση δεν αποθηκεύτηκε', 3000), 2800); }
  history.replaceState(route, '');
  await render();
  introTarget();
  fixSharedThumbs();
  TiltFX.start();
  RT.start();
  requestAnimationFrame(() => setTimeout(startBg, 60));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (!localStorage.getItem('autoLogosDone') && navigator.onLine) fetchLogos(true);
  Sync.now();
  window.addEventListener('online', () => Sync.now());
  document.addEventListener('visibilitychange', () => { if (!document.hidden && route.view === 'home') { checkClipboard(); offerPaste(); fixSharedThumbs(); } });
  window.addEventListener('focus', () => setTimeout(offerPaste, 300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Sync.now(); }); // επιστροφή στην εφαρμογή → ό,τι εκκρεμεί ανεβαίνει αμέσως
  setInterval(() => { if (!document.hidden) Sync.now(); }, 10000); // εφεδρεία: έλεγχος για αλλαγές κάθε 10" (το Realtime φέρνει τις αλλαγές αμέσως)
}
/* λογότυπα για την εισαγωγή: πρώτα της σφαίρας, μετά όσα άλλα έχουν λογότυπο */
async function introLogos() {
  if (!window.Intro || !Intro.running) return;
  const brands = (await DB.all('brands')).filter(b => !isInbox(b) && b.logo), used = {};
  for (const it of await DB.all('items')) if (!isAm(it)) used[it.brandId] = (used[it.brandId] || 0) + 1;
  brands.sort((a, b) => (used[b.id] || 0) - (used[a.id] || 0));
  const imgs = await Promise.all(brands.slice(0, 8).map(b => loadImage(b.logo).catch(() => null)));
  Intro.logos(imgs);
}
function introTarget() {
  if (!window.Intro || !Intro.running) return;
  const c = $('#sphere'), h = $('#hero');
  if (!c || !h || h.classList.contains('off')) return;
  const r = c.getBoundingClientRect();
  if (r.width) Intro.target(r.left + r.width / 2, r.top + r.height / 2, Math.min(r.width, r.height) * .40);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot);
