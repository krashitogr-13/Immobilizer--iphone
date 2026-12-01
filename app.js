/* Immobilizer – Το αρχείο μου (έκδοση για iPhone)
 * Όλα τα δεδομένα μένουν μόνο στη συσκευή (IndexedDB). Τίποτα δεν ανεβαίνει πουθενά.
 */
'use strict';

/* ======================= Εικονίδια ======================= */
const ICONS = {
  add: 'M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  search: 'M15.5,14h-0.79l-0.28,-0.27C15.41,12.59 16,11.11 16,9.5 16,5.91 13.09,3 9.5,3S3,5.91 3,9.5 5.91,16 9.5,16c1.61,0 3.09,-0.59 4.23,-1.57l0.27,0.28v0.79l5,4.99L20.49,19l-4.99,-5zM9.5,14C7.01,14 5,11.99 5,9.5S7.01,5 9.5,5 14,7.01 14,9.5 11.99,14 9.5,14z',
  more: 'M12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,16c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z',
  back: 'M20,11H7.83l5.59,-5.59L12,4l-8,8 8,8 1.41,-1.41L7.83,13H20v-2z',
  camera: 'M12,15.2A3.2,3.2 0 1,1 12,8.8A3.2,3.2 0 1,1 12,15.2zM9,2L7.17,4H4c-1.1,0 -2,0.9 -2,2v12c0,1.1 0.9,2 2,2h16c1.1,0 2,-0.9 2,-2V6c0,-1.1 -0.9,-2 -2,-2h-3.17L15,2H9zM12,17c-2.76,0 -5,-2.24 -5,-5s2.24,-5 5,-5 5,2.24 5,5 -2.24,5 -5,5z',
  gallery: 'M22,16V4c0,-1.1 -0.9,-2 -2,-2H8c-1.1,0 -2,0.9 -2,2v12c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2zM11,12l2.03,2.71L16,11l4,5H8l3,-4zM2,6v14c0,1.1 0.9,2 2,2h14v-2H4V6H2z',
  playCircle: 'M12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10,-4.48 10,-10S17.52,2 12,2zM10,16.5v-9l6,4.5 -6,4.5z',
  play: 'M8,5v14l11,-7z',
  pause: 'M6,19h4V5H6v14zM14,5v14h4V5h-4z',
  edit: 'M3,17.25V21h3.75L17.81,9.94l-3.75,-3.75L3,17.25zM20.71,7.04c0.39,-0.39 0.39,-1.02 0,-1.41l-2.34,-2.34c-0.39,-0.39 -1.02,-0.39 -1.41,0l-1.83,1.83 3.75,3.75 1.83,-1.83z',
  share: 'M18,16.08c-0.76,0 -1.44,0.3 -1.96,0.77L8.91,12.7c0.05,-0.23 0.09,-0.46 0.09,-0.7s-0.04,-0.47 -0.09,-0.7l7.05,-4.11c0.54,0.5 1.25,0.81 2.04,0.81 1.66,0 3,-1.34 3,-3s-1.34,-3 -3,-3 -3,1.34 -3,3c0,0.24 0.04,0.47 0.09,0.7L8.04,9.81C7.5,9.31 6.79,9 6,9c-1.66,0 -3,1.34 -3,3s1.34,3 3,3c0.79,0 1.5,-0.31 2.04,-0.81l7.12,4.16c-0.05,0.21 -0.08,0.43 -0.08,0.65 0,1.61 1.31,2.92 2.92,2.92s2.92,-1.31 2.92,-2.92 -1.31,-2.92 -2.92,-2.92z',
  mic: 'M12,14c1.66,0 2.99,-1.34 2.99,-3L15,5c0,-1.66 -1.34,-3 -3,-3S9,3.34 9,5v6c0,1.66 1.34,3 3,3zM17.3,11c0,3 -2.54,5.1 -5.3,5.1S6.7,14 6.7,11H5c0,3.41 2.72,6.23 6,6.72V21h2v-3.28c3.28,-0.48 6,-3.3 6,-6.72h-1.7z',
  videocam: 'M17,10.5V7c0,-0.55 -0.45,-1 -1,-1H4c-0.55,0 -1,0.45 -1,1v10c0,0.55 0.45,1 1,1h12c0.55,0 1,-0.45 1,-1v-3.5l4,4v-11l-4,4z',
  text: 'M2.5,4v3h5v12h3V7h5V4H2.5zM21.5,9h-9v3h3v7h3v-7h3V9z',
  lock: 'M18,8h-1V6c0,-2.76 -2.24,-5 -5,-5S7,3.24 7,6v2H6c-1.1,0 -2,0.9 -2,2v10c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V10c0,-1.1 -0.9,-2 -2,-2zM12,17c-1.1,0 -2,-0.9 -2,-2s0.9,-2 2,-2 2,0.9 2,2 -0.9,2 -2,2zM15.1,8H8.9V6c0,-1.71 1.39,-3.1 3.1,-3.1 1.71,0 3.1,1.39 3.1,3.1v2z',
  backup: 'M19.35,10.04C18.67,6.59 15.64,4 12,4 9.11,4 6.6,5.64 5.35,8.04 2.34,8.36 0,10.91 0,14c0,3.31 2.69,6 6,6h13c2.76,0 5,-2.24 5,-5 0,-2.64 -2.05,-4.78 -4.65,-4.96zM14,13v4h-4v-4H7l5,-5 5,5h-3z',
};
const svg = n => `<svg viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;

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

/* object URLs ανά οθόνη, για να μη γεμίζει η μνήμη */
let urls = [];
const blobUrl = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
function freeUrls() { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }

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
    if (!v.uid) v.uid = newUid();
    v.updated = Date.now();
    v.dirty = 1;
  }
  const res = await DB.rawPut(s, v, k);
  if (s === 'brands' || s === 'items' || s === 'files') Sync.kick();
  return res;
};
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

function kindOf(type) {
  type = type || '';
  return type.startsWith('video/') ? 'video' : type.startsWith('audio/') ? 'audio' : 'photo';
}

/** Προσθέτει φωτογραφία / βίντεο / ήχο σε μια μάρκα. */
async function addFile(brandId, file, extra = {}) {
  const kind = extra.kind || kindOf(file.type);
  const item = { brandId, type: kind, note: '', created: Date.now(), mime: file.type || '', name: file.name || '', duration: 0, thumb: null };
  if (kind === 'photo') {
    item.thumb = await resizeBlob(file, 400);
    item.date = (await exifDate(file)) || Date.now();
  } else if (kind === 'video') {
    const info = await videoInfo(file);
    item.thumb = info.thumb;
    item.duration = info.duration;
    item.date = Date.now();
  } else {
    item.duration = extra.duration || 0;
    item.date = Date.now();
  }
  const id = await DB.put('items', item);
  await DB.put('files', file, id);
  return id;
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
function closeOverlay() { $('#overlay').innerHTML = ''; }

/** Μενού από κάτω. options: [{label, danger, fn}] */
function sheet(head, options) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop"><div class="sheet"><div class="grab"></div>
    ${head ? `<div class="head">${esc(head)}</div>` : ''}
    ${options.map((o, i) => `<button class="opt ${o.danger ? 'danger' : ''}" data-i="${i}">${esc(o.label)}</button>`).join('')}
    <button class="opt" data-i="x" style="color:var(--muted);text-align:center">Άκυρο</button></div></div>`;
  ov.firstChild.addEventListener('click', e => {
    if (e.target === ov.firstChild) return closeOverlay();
    const b = e.target.closest('.opt');
    if (!b) return;
    closeOverlay();
    if (b.dataset.i !== 'x') options[+b.dataset.i].fn();
  });
}

/** Γενικό παράθυρο. fields: [{id,type,value,placeholder}] buttons: [{label, fn(values), cls, keep}] */
function dialog({ title, msg, html, fields = [], buttons = [] }) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop center"><div class="dialog">
    ${title ? `<h3>${esc(title)}</h3>` : ''}${msg ? `<div class="msg">${esc(msg)}</div>` : ''}${html || ''}
    ${fields.map(f => f.type === 'textarea'
      ? `<textarea id="f_${f.id}" placeholder="${esc(f.placeholder || '')}" class="${f.cls || ''}">${esc(f.value || '')}</textarea>`
      : `<input id="f_${f.id}" type="${f.type || 'text'}" ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.maxlength ? `maxlength="${f.maxlength}"` : ''} placeholder="${esc(f.placeholder || '')}" value="${esc(f.value || '')}" autocomplete="off">`).join('')}
    <div class="btns">${buttons.map((b, i) => `<button data-i="${i}" class="${b.cls || ''}">${esc(b.label)}</button>`).join('')}</div>
  </div></div>`;
  const vals = () => Object.fromEntries(fields.map(f => [f.id, $('#f_' + f.id).value]));
  ov.querySelectorAll('.btns button').forEach(btn => btn.onclick = async () => {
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
function go(r, push = true) {
  route = r;
  if (push) history.pushState(r, '');
  render();
}
window.addEventListener('popstate', e => { closeOverlay(); route = e.state || { view: 'home' }; render(); });

async function render() {
  freeUrls();
  if (route.view === 'brand') await renderBrand(route.id);
  else await renderHome();
}

/* ======================= Αρχική ======================= */
let searchText = '';

async function renderHome() {
  const brands = await DB.all('brands');
  const items = await DB.all('items');
  const stats = {};
  let P = 0, V = 0, A = 0;
  for (const it of items) {
    const s = stats[it.brandId] || (stats[it.brandId] = { p: 0, v: 0, a: 0, text: '' });
    if (it.type === 'photo') { s.p++; P++; } else if (it.type === 'audio') { s.a++; A++; } else { s.v++; V++; }
    s.text += ' ' + (it.note || '') + ' ' + (it.title || '');
  }
  const col = new Intl.Collator('el');
  brands.sort((a, b) => col.compare(a.name || '', b.name || ''));

  let st = `${brands.length} ${brands.length === 1 ? 'μάρκα' : 'μάρκες'}  ·  ${photosText(P).toLocaleLowerCase('el')}`;
  if (V) st += `  ·  ${V} βίντεο`;
  if (A) st += `  ·  ${A === 1 ? '1 ηχητικό' : A + ' ηχητικά'}`;

  // υπενθύμιση backup
  const now = Date.now(), last = +localStorage.getItem('lastBackup') || 0;
  const since = last || +localStorage.getItem('firstRun') || now;
  const days = Math.floor((now - since) / DAY);
  const showBanner = (P + V + A) > 0 && days >= 7 && now > (+localStorage.getItem('backupSnooze') || 0);

  $('#app').innerHTML = `<div class="screen">
    <div class="hero">
      <div class="titles"><div class="sub">Το αρχείο μου</div><h1>IMMOBILIZER</h1><div class="chip">${esc(st)}</div></div>
      <button class="icon-btn" id="homeMore">${svg('more')}</button>
    </div>
    <div class="search">${svg('search')}<input id="search" type="search" placeholder="Αναζήτηση μάρκας ή σημείωσης…" value="${esc(searchText)}" autocomplete="off"></div>
    ${!isStandalone() && isIOS() ? (inAppBrowser()
      ? `<div class="banner" style="border-color:#FF6F7F"><div class="bicon g-red">${svg('share')}</div>
      <div class="btext"><b>Άνοιξέ την στο Safari!</b><br>Πάτα τις ••• πάνω δεξιά → «Άνοιγμα στο Safari». Από εδώ δεν μπαίνει στην αρχική οθόνη.</div></div>`
      : `<div class="banner" id="installBanner"><div class="bicon g-pink">${svg('add')}</div>
      <div class="btext"><b>Πρόσθεσέ την στην αρχική οθόνη</b><br>για να ανοίγει σαν εφαρμογή.</div><button class="pill-btn" id="howInstall">Πώς;</button></div>`) : ''}
    ${showBanner ? `<div class="banner"><div class="bicon">${svg('backup')}</div>
      <div class="btext">${last ? `Έχεις ${days} μέρες χωρίς backup.` : 'Δεν έχεις κάνει ποτέ backup.'}<br>Κάνε ένα για να μη χαθεί τίποτα.</div>
      <button class="pill-btn" id="backupNow">Backup</button><button class="x-btn" id="backupLater">✕</button></div>` : ''}
    <div class="grid-brands" id="grid"></div>
    <button class="fab" id="addBrand">${svg('add')}Νέα μάρκα</button>
  </div>`;

  const grid = $('#grid');
  const draw = () => {
    const q = norm(searchText.trim());
    const shown = brands.filter(b => !q || norm(b.name).includes(q) || norm(b.notes).includes(q) || norm((stats[b.id] || {}).text).includes(q));
    if (!shown.length) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1">${brands.length ? 'Δεν βρέθηκε μάρκα.' : 'Δεν υπάρχουν μάρκες ακόμα.<br><span class="muted">Πάτα «Νέα μάρκα» για να ξεκινήσεις.</span>'}</div>`;
      return;
    }
    grid.innerHTML = shown.map((b, i) => {
      const s = stats[b.id] || { p: 0, v: 0, a: 0 };
      const c = colorFor(b.name);
      const logo = b.logo ? `<img src="${blobUrl(b.logo)}" alt="">`
        : `<div class="letter" style="background:linear-gradient(135deg,${lighter(c)},${darker(c, .8)})">${esc(letterFor(b.name))}</div>`;
      return `<div class="brand-card" data-id="${b.id}" style="animation-delay:${Math.min(i, 12) * 30}ms">
        <div class="logo-circle">${logo}</div>
        <div class="name" style="color:${pastel(c)}">${esc(b.name)}</div>
        <div class="count">${esc(countText(s.p, s.v, s.a))}</div></div>`;
    }).join('');
  };
  draw();
  grid.onclick = e => { const c = e.target.closest('.brand-card'); if (c) go({ view: 'brand', id: +c.dataset.id }); };
  $('#search').oninput = e => { searchText = e.target.value; draw(); };
  $('#addBrand').onclick = newBrand;
  $('#homeMore').onclick = homeMenu;
  if ($('#backupNow')) $('#backupNow').onclick = exportBackup;
  if ($('#backupLater')) $('#backupLater').onclick = () => { localStorage.setItem('backupSnooze', String(Date.now() + 3 * DAY)); render(); };
  if ($('#howInstall')) $('#howInstall').onclick = showInstallHelp;
  window.scrollTo(0, 0);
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
        setTimeout(() => logoMenu(id), 300);
      }
    }]
  });
}

function homeMenu() {
  const on = !!localStorage.getItem('lockPin');
  sheet(null, [
    { label: Sync.loggedIn() ? '☁  Συγχρονισμός: ' + Sync.email() : '☁  Συγχρονισμός με το άλλο κινητό', fn: syncDialog },
    { label: on ? '🔒  Κλείδωμα: Ενεργό' : '🔓  Κλείδωμα: Ανενεργό', fn: lockSettings },
    { label: '💾  Αντίγραφο ασφαλείας (backup)', fn: exportBackup },
    { label: '♻  Επαναφορά από αντίγραφο', fn: importBackup },
    { label: '🌐  Αυτόματη εύρεση λογότυπων', fn: () => fetchLogos(false) },
    { label: '📱  Πώς μπαίνει στην αρχική οθόνη', fn: showInstallHelp },
  ]);
}

/* ======================= Σελίδα μάρκας ======================= */
async function renderBrand(id) {
  const b = await DB.get('brands', id);
  if (!b) return go({ view: 'home' }, false);
  const items = await DB.byBrand(id);
  const links = items.filter(i => i.type === 'link').sort((x, y) => y.id - x.id);
  const media = items.filter(i => i.type !== 'link').sort((x, y) => y.id - x.id);
  const list = [...links, ...media];
  const p = media.filter(i => i.type === 'photo').length, a = media.filter(i => i.type === 'audio').length;
  const v = links.length + media.filter(i => i.type === 'video').length;

  const color = b.logo ? (b.color || '#E8336F') : colorFor(b.name);
  const logo = b.logo ? `<img src="${blobUrl(b.logo)}" alt="">`
    : `<div class="letter" style="font-size:40px;background:linear-gradient(135deg,${lighter(color)},${darker(color, .8)})">${esc(letterFor(b.name))}</div>`;
  const hasNotes = b.notes && b.notes.trim();

  $('#app').innerHTML = `<div class="screen">
    <div class="bhead" style="background:linear-gradient(135deg,${lighter(color)},${color},${darker(color, .62)})">
      <div class="row"><button class="icon-btn" id="back">${svg('back')}</button><div class="sp"></div>
        <button class="icon-btn" id="shareAll">${svg('share')}</button><button class="icon-btn" id="bMore">${svg('more')}</button></div>
      <div class="info"><button class="logo-card" id="logoBtn">${logo}</button>
        <div class="texts"><h2>${esc(b.name)}</h2><div class="chip">${esc(countText(p, v, a))}</div>
        <div class="hint">Πάτα το λογότυπο για αλλαγή</div></div></div>
    </div>
    <div class="notes-card" id="notesCard"><div class="round-icon">${svg('edit')}</div><div style="flex:1;min-width:0">
      <div class="label">ΣΗΜΕΙΩΣΕΙΣ ΜΑΡΚΑΣ</div>
      <div class="notes-text ${hasNotes ? '' : 'placeholder'}">${hasNotes ? esc(b.notes) : 'Πάτα για γενικές πληροφορίες της μάρκας (τσιπ, λάμες, εργαλεία, μέθοδος…)'}</div></div></div>
    <div class="section-title">Φωτογραφίες &amp; βίντεο</div>
    <div class="grid-items" id="items">${list.length ? list.map((it, i) => tileHtml(it, i)).join('') :
      `<div class="empty" style="grid-column:1/-1"><span class="muted">Τίποτα ακόμα.<br>Πρόσθεσε φωτογραφίες ή βίντεο από κάτω.</span></div>`}</div>
    <div class="actions">
      <button class="act" id="aPhoto"><span class="c g-blue">${svg('camera')}</span>Φωτογραφία</button>
      <button class="act" id="aVideo"><span class="c g-purple">${svg('videocam')}</span>Βίντεο</button>
      <button class="act" id="aVoice"><span class="c g-pink">${svg('mic')}</span>Φωνή</button>
      <button class="act" id="aGallery"><span class="c g-green">${svg('gallery')}</span>Συλλογή</button>
      <button class="act" id="aYoutube"><span class="c g-red">${svg('playCircle')}</span>YouTube</button>
    </div>
  </div>`;

  $('#back').onclick = () => history.length > 1 ? history.back() : go({ view: 'home' });
  $('#logoBtn').onclick = () => logoMenu(id);
  $('#notesCard').onclick = () => editBrandNotes(b);
  $('#shareAll').onclick = () => shareBrand(b, list);
  $('#bMore').onclick = () => sheet(null, [
    { label: '🏷  Αλλαγή λογότυπου', fn: () => logoMenu(id) },
    { label: '✏️  Μετονομασία', fn: () => renameBrand(b) },
    { label: '📤  Κοινοποίηση όλων', fn: () => shareBrand(b, list) },
    { label: '🗑  Διαγραφή μάρκας', danger: true, fn: () => confirmBox(`Διαγραφή μάρκας «${b.name}»; Θα σβηστούν και όλα τα αρχεία της.`, 'Διαγραφή', async () => { await deleteBrand(id); go({ view: 'home' }); }) },
  ]);
  $('#aPhoto').onclick = () => addMedia(id, 'image/*', { capture: 'environment' });
  $('#aVideo').onclick = () => addMedia(id, 'video/*', { capture: 'environment' });
  $('#aGallery').onclick = () => addMedia(id, 'image/*,video/*', { multiple: true });
  $('#aVoice').onclick = () => recordVoice(id);
  $('#aYoutube').onclick = () => addLinkDialog(id);

  const grid = $('#items');
  const byId = Object.fromEntries(list.map(i => [i.id, i]));
  onTiles(grid, it => openItem(byId[it], list), it => tileMenu(byId[it], b));
}

function tileHtml(it, i) {
  const delay = `animation-delay:${Math.min(i, 15) * 20}ms`;
  const note = it.note && it.note.trim();
  const info = note ? `<div class="tinfo"><div class="n">📝 ${esc(note.replace(/\n/g, ' '))}</div><div class="d">📅 ${shortDate(it.date || it.created)}</div></div>` : '';
  if (it.type === 'link') {
    return `<div class="tile link" data-id="${it.id}" style="${delay}"><div class="box">${svg('playCircle')}<div class="t">${esc(it.title || it.url.replace(/^https?:\/\/(www\.)?/, ''))}</div></div></div>`;
  }
  if (it.type === 'audio') {
    return `<div class="tile audio" data-id="${it.id}" style="${delay}"><div class="box">${svg('mic')}<div class="t">Φωνητική σημείωση</div></div>
      ${it.duration ? `<div class="dur">${fmtDur(it.duration)}</div>` : ''}${info}</div>`;
  }
  const th = it.thumb ? `<img class="th" src="${blobUrl(it.thumb)}" alt="">` : '';
  const video = it.type === 'video' ? `<div class="play-badge">${svg('play')}</div>${it.duration ? `<div class="dur">${fmtDur(it.duration)}</div>` : ''}` : '';
  return `<div class="tile" data-id="${it.id}" style="${delay}">${th}${video}${info}</div>`;
}

/** Πάτημα & παρατεταμένο πάτημα στις μικρογραφίες. */
function onTiles(grid, tap, longTap) {
  let timer = null, fired = false, sx = 0, sy = 0;
  grid.addEventListener('touchstart', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    fired = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    timer = setTimeout(() => { fired = true; if (navigator.vibrate) navigator.vibrate(15); longTap(+t.dataset.id); }, 480);
  }, { passive: true });
  grid.addEventListener('touchmove', e => {
    if (Math.hypot(e.touches[0].clientX - sx, e.touches[0].clientY - sy) > 10) clearTimeout(timer);
  }, { passive: true });
  grid.addEventListener('touchend', () => clearTimeout(timer));
  grid.addEventListener('contextmenu', e => { const t = e.target.closest('.tile'); if (t) { e.preventDefault(); fired = true; longTap(+t.dataset.id); } });
  grid.addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    if (fired) { fired = false; return; }
    tap(+t.dataset.id);
  });
}

function tileMenu(it, brand) {
  if (it.type === 'link') {
    return sheet(it.title || it.url, [
      { label: '▶  Άνοιγμα', fn: () => window.open(it.url, '_blank') },
      { label: '📤  Κοινοποίηση συνδέσμου', fn: () => shareData({ text: it.url, title: it.title || '' }) },
      { label: '📋  Αντιγραφή συνδέσμου', fn: () => copyText(it.url) },
      { label: '✏️  Αλλαγή τίτλου', fn: () => dialog({ title: 'Τίτλος βίντεο', fields: [{ id: 't', value: it.title || '' }], buttons: [cancelBtn, { label: 'Αποθήκευση', fn: async v => { it.title = v.t.trim(); await DB.put('items', it); render(); } }] }) },
      { label: '🗑  Διαγραφή', danger: true, fn: () => confirmBox('Διαγραφή βίντεο;', 'Διαγραφή', async () => { await deleteItem(it.id); render(); }) },
    ]);
  }
  const what = it.type === 'photo' ? 'φωτογραφίας' : it.type === 'video' ? 'βίντεο' : 'φωνητικής σημείωσης';
  let head = '📅  ' + fmtDate(it.date || it.created);
  if (it.type !== 'photo' && it.duration) head += '   ⏱ ' + fmtDur(it.duration);
  if (it.note) head += '\n\n📝  ' + it.note;
  const opts = [
    { label: it.note ? '📝  Αλλαγή σημείωσης' : '📝  Πρόσθεσε σημείωση', fn: () => editNote(it, render) },
    { label: '📅  Αλλαγή ημερομηνίας', fn: () => editDate(it, render) },
  ];
  if (it.type === 'photo') {
    opts.push({ label: '🔍  Ανάγνωση κειμένου (PIN, VIN…)', fn: () => runOcr(it, render) });
    opts.push({ label: '🏷  Ορισμός ως λογότυπο', fn: async () => { await setLogo(brand.id, await DB.get('files', it.id)); toast('Ορίστηκε ως λογότυπο ✔'); render(); } });
  }
  opts.push({ label: '📤  Κοινοποίηση', fn: () => shareItem(it) });
  opts.push({ label: `🗑  Διαγραφή ${what}`, danger: true, fn: () => confirmBox(`Διαγραφή ${what};`, 'Διαγραφή', async () => { await deleteItem(it.id); render(); }) });
  sheet(head, opts);
}

/* --- σημειώσεις & ημερομηνίες --- */
function editBrandNotes(b) {
  dialog({
    title: `📝 Σημειώσεις για ${b.name}`, msg: 'Ισχύουν για όλη τη μάρκα. Για μία μόνο φωτογραφία, κράτα την πατημένη.',
    fields: [{ id: 'n', type: 'textarea', value: b.notes || '', placeholder: 'π.χ. Τσιπ ID48, λάμα SIP22, OBD με …' }],
    buttons: [cancelBtn, { label: 'Αποθήκευση', fn: async v => { b.notes = v.n.trim(); await DB.put('brands', b); toast('Αποθηκεύτηκε ✔'); render(); } }]
  });
}
function editNote(it, after) {
  const btns = [cancelBtn];
  if (it.note) btns.push({ label: 'Διαγραφή', fn: async () => { it.note = ''; await DB.put('items', it); after && after(); } });
  btns.push({ label: 'Αποθήκευση', fn: async v => { it.note = v.n.trim(); await DB.put('items', it); toast('Αποθηκεύτηκε ✔'); after && after(); } });
  dialog({ title: '📝 Σημείωση', fields: [{ id: 'n', type: 'textarea', value: it.note || '', placeholder: 'π.χ. PIN 4821 – Toyota Yaris ΑΒΓ-1234' }], buttons: btns });
}
function toLocalInput(ms) {
  const d = new Date(ms); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
function editDate(it, after) {
  dialog({
    title: '📅 Ημερομηνία', msg: 'Μπαίνει αυτόματα. Άλλαξέ την μόνο αν χρειάζεται.',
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
      { label: '🌐  Αυτόματα από το ίντερνετ', fn: async () => { toast(`Αναζήτηση λογότυπου για «${b.name}»…`); const ok = await fetchLogoFor(b); toast(ok ? 'Βρέθηκε λογότυπο ✔' : 'Δεν βρέθηκε. Δοκίμασε από τη συλλογή.', 3000); render(); } },
      { label: '🖼  Από τη συλλογή', fn: async () => { const f = await pickFiles('image/*'); if (f[0]) { await setLogo(id, f[0]); render(); } } },
      { label: '📷  Με την κάμερα', fn: async () => { const f = await pickFiles('image/*', { capture: 'environment' }); if (f[0]) { await setLogo(id, f[0]); render(); } } },
    ];
    if (b.logo) opts.push({ label: '✖  Αφαίρεση λογότυπου', danger: true, fn: async () => { b.logo = null; b.color = null; await DB.put('brands', b); render(); } });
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
  else toast(files.length > 1 ? 'Προστέθηκαν ✔' : 'Αποθηκεύτηκε ✔');
  render();
}

async function addLinkDialog(brandId) {
  let clip = '';
  try { clip = (await navigator.clipboard.readText()) || ''; } catch (e) { }
  const m = clip.match(/https?:\/\/\S+/);
  dialog({
    title: 'Προσθήκη βίντεο', msg: 'Στο YouTube πάτα «Κοινοποίηση → Αντιγραφή συνδέσμου» και μετά έλα εδώ.',
    fields: [{ id: 'u', type: 'url', value: m ? m[0] : '', placeholder: 'Σύνδεσμος (https://youtu.be/…)' }, { id: 't', placeholder: 'Τίτλος (προαιρετικά)' }],
    buttons: [cancelBtn, {
      label: 'Αποθήκευση', fn: async v => {
        let u = (v.u.match(/https?:\/\/\S+/) || [])[0];
        if (!u && v.u.trim() && !/\s/.test(v.u.trim())) u = 'https://' + v.u.trim();
        if (!u) return toast('Δεν βρέθηκε σύνδεσμος');
        await DB.put('items', { brandId, type: 'link', url: u, title: v.t.trim(), note: '', created: Date.now(), date: Date.now() });
        toast('Το βίντεο αποθηκεύτηκε ✔');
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
    return dialog({ title: '🎤 Χρειάζεται μικρόφωνο', msg: 'Επίτρεψε το μικρόφωνο για την εφαρμογή (Ρυθμίσεις → Safari → Μικρόφωνο) και δοκίμασε ξανά.', buttons: [{ label: 'OK' }] });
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
    toast('Η φωνητική σημείωση αποθηκεύτηκε ✔');
    render();
  };
  rec.start(250);
  dialog({
    title: '🎤 Φωνητική σημείωση',
    html: `<div class="rec"><div class="ring"><div class="p"></div><div class="m">${svg('mic')}</div></div>
      <div class="timer" id="recT">0:00</div><div class="red">● Εγγραφή… μίλα κανονικά</div></div>`,
    buttons: [
      { label: 'Ακύρωση', cls: 'left', fn: () => { save = false; rec.stop(); } },
      { label: '■  Τέλος & αποθήκευση', fn: () => { save = true; rec.stop(); } },
    ]
  });
  const tick = setInterval(() => { const t = $('#recT'); if (t) t.textContent = fmtDur(Date.now() - start); }, 250);
}

/* ======================= Προβολή ======================= */
function openItem(it, list) {
  if (!it) return;
  if (it.type === 'link') return window.open(it.url, '_blank');
  if (it.type === 'photo') return openPhotoViewer(it, list.filter(i => i.type === 'photo'));
  openMediaViewer(it);
}

function infoPanelHtml() {
  return `<div class="info-panel" id="infoPanel"><div class="top"><div class="accent-bar"></div><div class="label">ΣΗΜΕΙΩΣΗ</div>
    <button class="date-chip" id="dateChip"></button></div>
    <div class="note-box" id="noteBox"></div>
    <div class="small-hint">Πάτα τη σημείωση ή την ημερομηνία για αλλαγή</div></div>`;
}
function fillInfo(it) {
  const nb = $('#noteBox');
  if (it.note) { nb.textContent = it.note; nb.classList.remove('placeholder'); }
  else { nb.textContent = '＋  Πρόσθεσε σημείωση (π.χ. PIN, όχημα)'; nb.classList.add('placeholder'); }
  $('#dateChip').textContent = '📅  ' + fmtDate(it.date || it.created);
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
      <div class="vbar" id="vbar"><button class="icon-btn" id="vBack">${svg('back')}</button><div class="title" id="vCount"></div>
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
    { label: '🏷  Ορισμός ως λογότυπο', fn: async () => { await setLogo(cur().brandId, await DB.get('files', cur().id)); toast('Ορίστηκε ως λογότυπο ✔'); } },
    { label: '🗑  Διαγραφή', danger: true, fn: () => confirmBox('Διαγραφή αυτής της φωτογραφίας;', 'Διαγραφή', async () => {
        await deleteItem(cur().id);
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
      <div class="vbar"><button class="icon-btn" id="mBack">${svg('back')}</button><div class="title">${isAudio ? '🎤 Φωνητική σημείωση' : '🎬 Βίντεο'}</div>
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
    { label: '🗑  Διαγραφή', danger: true, fn: () => confirmBox(isAudio ? 'Διαγραφή φωνητικής σημείωσης;' : 'Διαγραφή βίντεο;', 'Διαγραφή', async () => { await deleteItem(it.id); history.back(); }) },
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
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Αντιγράφηκε ✔')).catch(() => toast('Δεν αντιγράφηκε'));
}
function fileFor(it, blob) {
  const ext = (blob.type.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace('quicktime', 'mov').split(';')[0];
  return new File([blob], it.name && /\.\w+$/.test(it.name) ? it.name : `${it.type}-${it.id}.${ext}`, { type: blob.type });
}
async function shareItem(it) {
  const blob = await DB.get('files', it.id);
  if (!blob) return;
  const text = [it.note, fmtDate(it.date || it.created)].filter(Boolean).join('\n');
  const f = fileFor(it, blob);
  if (navigator.canShare && navigator.canShare({ files: [f] })) return shareData({ files: [f], text });
  shareData({ text });
}
async function shareBrand(b, list) {
  let text = b.name + (b.notes ? '\n' + b.notes : '');
  const files = [];
  for (const it of list) {
    if (it.type === 'link') { text += '\n' + (it.title ? it.title + ': ' : '') + it.url; continue; }
    if (it.note) text += '\n• ' + it.note.replace(/\n/g, ' ');
    const blob = await DB.get('files', it.id);
    if (blob) files.push(fileFor(it, blob));
  }
  if (files.length && navigator.canShare && navigator.canShare({ files })) {
    // νέο πάτημα, γιατί το iOS ζητάει η κοινοποίηση να γίνεται αμέσως μετά από άγγιγμα
    return dialog({
      title: `📤 Κοινοποίηση «${b.name}»`, msg: `${files.length} αρχεία μαζί με τις σημειώσεις.`,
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
  dialog({ title: '🔍 Ανάγνωση κειμένου…', html: `<div class="msg" id="ocrMsg">Προετοιμασία… (την πρώτη φορά χρειάζεται ίντερνετ)</div><div class="progress"><div id="ocrBar"></div></div>`, buttons: [] });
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
    if (!text) return dialog({ title: '🔍 Δεν βρέθηκε κείμενο', msg: 'Δοκίμασε φωτογραφία πιο κοντά, με καλό φως και χωρίς αντανάκλαση.', buttons: [{ label: 'OK' }] });
    dialog({
      title: '🔍 Κείμενο που βρέθηκε', msg: 'Μπορείς να το διορθώσεις ή να κρατήσεις μόνο ό,τι θέλεις.',
      fields: [{ id: 't', type: 'textarea', value: text, cls: 'mono', noFocus: true }],
      buttons: [
        { label: 'Κοινοποίηση', cls: 'left', fn: v => shareData({ text: v.t.trim() }) },
        { label: 'Αντιγραφή', fn: v => copyText(v.t.trim()) },
        { label: 'Στη σημείωση', fn: async v => { it.note = it.note ? it.note + '\n' + v.t.trim() : v.t.trim(); await DB.put('items', it); toast('Προστέθηκε στη σημείωση ✔'); after && after(); } },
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
  else toast(`Βρέθηκαν ${ok} από ${missing.length} λογότυπα ✔`, 3000);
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

  async http(method, path, { body, type, tok, prefer, raw } = {}) {
    const h = { apikey: SB_KEY };
    if (tok) h.Authorization = 'Bearer ' + tok;
    if (prefer) h.Prefer = prefer;
    if (type) h['Content-Type'] = type;
    const res = await fetch(SB_URL + path, { method, headers: h, body });
    if (raw) return res;
    const text = await res.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch (e) { }
    return { code: res.status, json, text };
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

  /** Συγχρονισμός τώρα. Επιστρέφει μήνυμα. */
  async now(manual) {
    if (!this.configured() || !this.loggedIn() || !navigator.onLine) return;
    if (this.running) { this.again = true; return 'Ο συγχρονισμός τρέχει ήδη…'; }
    this.running = true;
    let changed = 0, msg;
    try {
      do { this.again = false; changed += await this.run(); } while (this.again);
      this.lastError = null;
      this.save({ lastOk: Date.now() });
      msg = changed ? `Ήρθαν ${changed} αλλαγές ✔` : 'Όλα συγχρονισμένα ✔';
    } catch (e) {
      msg = 'Συγχρονισμός: ' + (e.message || e);
      this.lastError = msg;
      if (manual) toast(msg, 4000);
    }
    this.running = false;
    if (changed && !$('.viewer') && !$('#overlay').innerHTML) render();
    return msg;
  },

  async run() {
    const tok = await this.token(), me = this.s.user;
    let n = 0;
    n += await this.pullBrands(tok, me);
    n += await this.pullItems(tok, me);
    await this.pushTombs(tok, me);
    await this.pushBrands(tok, me);
    await this.pushItems(tok, me);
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
  async upload(tok, me, name, blob) {
    if (!blob || blob.size > MAX_FILE) return false;
    const r = await this.http('POST', this.objPath(me, name), { body: blob, type: blob.type || mimeOfName(name), tok, prefer: null });
    if (r.code === 400 && /exists|Duplicate/i.test(r.text)) return true;
    if (r.code >= 400) {
      const r2 = await this.http('PUT', this.objPath(me, name), { body: blob, type: blob.type || mimeOfName(name), tok });
      if (r2.code >= 400) throw new Error('ανέβασμα αρχείου: σφάλμα ' + r2.code + ' ' + r2.text);
    }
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
    const need = rows.filter(o => !o.deleted && o.kind !== 'link' && o.file && (!byUid.get(o.uid) || byUid.get(o.uid).file !== o.file));
    const pre = new Map();
    await parallel(need, 4, async o => { pre.set(o.uid, await this.download(tok, me, o.file, o.mime)); });
    for (const o of rows) {
      const local = byUid.get(o.uid);
      if (o.deleted) {
        if (local) { await DB.rawDel('items', local.id); await DB.rawDel('files', local.id); n++; }
        since = Math.max(since, o.sv); continue;
      }
      if (local && (local.updated || 0) > (o.updated || 0)) { since = Math.max(since, o.sv); continue; }
      const brand = brandByUid.get(o.brand_uid);
      if (!brand) { since = Math.max(since, o.sv); continue; }
      const it = local || { created: o.created || o.updated, thumb: null };
      it.uid = o.uid; it.brandId = brand.id; it.note = o.note || ''; it.updated = o.updated || 0; it.dirty = 0;
      it.date = o.date == null ? (o.created || Date.now()) : o.date;
      let blob = null;
      if (o.kind === 'link') {
        it.type = 'link'; it.url = o.url || ''; it.title = o.title || '';
      } else {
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
    for (const t of await DB.all('tomb')) {
      await this.upsert(t.tbl, [{ uid: t.uid, deleted: true, updated: t.updated }], tok);
      if (t.file) await this.http('DELETE', this.objPath(me, t.file), { tok }).catch(() => { });
      await DB.rawDel('tomb', t.uid);
    }
  },

  /** dirty=0 μόνο αν δεν άλλαξε στο μεταξύ */
  async clean(store, id, updated) {
    const cur = await DB.get(store, id);
    if (cur && (cur.updated || 0) === updated) { cur.dirty = 0; await DB.rawPut(store, cur); }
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
      if (await this.upload(tok, me, name, b.logo)) {
        const cur = await DB.get('brands', b.id);
        if (cur) { cur.logoFile = name; await DB.rawPut('brands', cur); }
        b.logoFile = name;
      }
    });
    await this.upsert('brands', dirty.map(b => ({ uid: b.uid, name: b.name, notes: b.notes || null, logo: b.logo ? (b.logoFile || null) : null,
      created: b.created || b.updated, updated: b.updated, deleted: false })), tok);
    for (const b of dirty) await this.clean('brands', b.id, b.updated);
  },

  async pushItems(tok, me) {
    const brands = new Map((await DB.all('brands')).map(b => [b.id, b]));
    const dirty = [];
    for (const it of await DB.all('items')) {
      if (!it.uid) { it.uid = newUid(); it.updated = it.created || Date.now(); it.dirty = 1; await DB.rawPut('items', it); }
      const b = brands.get(it.brandId);
      if (it.dirty && b && b.uid) dirty.push(it);
    }
    if (!dirty.length) return;
    const rows = [], done = [];
    await parallel(dirty, 4, async it => {
      const b = brands.get(it.brandId);
      const row = { uid: it.uid, brand_uid: b.uid, note: it.note || null, date: it.date || null, created: it.created || it.updated, updated: it.updated, deleted: false };
      if (it.type === 'link') {
        Object.assign(row, { kind: 'link', url: it.url, title: it.title || null, file: null, mime: null, duration: 0 });
      } else {
        const blob = await DB.get('files', it.id);
        if (!blob) return;
        if (!it.file) {
          const mime = blob.type || it.mime || '';
          const ext = EXT[mime] || (it.type === 'video' ? 'mp4' : it.type === 'audio' ? 'm4a' : 'jpg');
          it.file = (it.type === 'video' ? 'VID_' : it.type === 'audio' ? 'AUD_' : 'IMG_') + it.uid + '.' + ext;
        }
        if (!it.uploaded) {
          if (!(await this.upload(tok, me, it.file, blob))) return; // πάνω από 50MB – μένει μόνο εδώ
          const cur = await DB.get('items', it.id);
          if (cur) { cur.file = it.file; cur.uploaded = 1; await DB.rawPut('items', cur); }
        }
        Object.assign(row, { kind: it.type, file: it.file, mime: blob.type || mimeOfName(it.file), duration: Math.round(it.duration || 0), url: null, title: null });
      }
      rows.push(row); done.push(it);
    });
    if (!rows.length) return;
    await this.upsert('items', rows, tok);
    for (const it of done) await this.clean('items', it.id, it.updated);
  },
};

/** Τρέχει fn για κάθε στοιχείο, έως k ταυτόχρονα. */
async function parallel(list, k, fn) {
  let i = 0, err = null;
  const worker = async () => { while (i < list.length) { const x = list[i++]; try { await fn(x); } catch (e) { err = err || e; } } };
  await Promise.all(Array.from({ length: Math.min(k, list.length) }, worker));
  if (err) throw err;
}

function syncDialog() {
  if (!Sync.configured()) return dialog({ title: 'Συγχρονισμός', msg: 'Ο χώρος στο cloud δεν έχει ρυθμιστεί ακόμα σε αυτή την έκδοση.', buttons: [{ label: 'OK' }] });
  if (Sync.loggedIn()) {
    const t = Sync.s.lastOk;
    const last = t ? new Date(t).toLocaleString('el-GR') : 'ποτέ';
    return dialog({
      title: '☁ Συγχρονισμός',
      msg: `Λογαριασμός: ${Sync.email()}\nΤελευταίος συγχρονισμός: ${last}\n\nΌ,τι προσθέτεις ή σβήνεις εδώ εμφανίζεται αυτόματα και στο Android (και αντίστροφα), όταν υπάρχει ίντερνετ.` + (Sync.lastError ? '\n\n⚠ ' + Sync.lastError : ''),
      buttons: [
        { label: 'Αποσύνδεση', cls: 'left', fn: () => { Sync.logout(); toast('Αποσυνδέθηκες (τα αρχεία μένουν στο κινητό)', 3000); } },
        { label: 'Κλείσιμο' },
        { label: 'Συγχρονισμός τώρα', fn: async () => { toast('Συγχρονισμός…', 20000); const m = await Sync.now(true); if (m) toast(m, 3000); } },
      ]
    });
  }
  dialog({
    title: '☁ Συγχρονισμός',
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
    toast('Συνδέθηκες ✔ Συγχρονισμός… (την πρώτη φορά ανεβαίνουν όλα, θέλει λίγη ώρα)', 20000);
    const m = await Sync.now(true);
    if (m) toast(m, 3000);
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
      if (i.type !== 'link') { const f = await DB.get('files', i.id); if (f) zip.file(`files/${i.id}`, f); }
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    const d = new Date();
    const name = `immobilizer-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`;
    const file = new File([blob], name, { type: 'application/zip' });
    $('#toast').classList.remove('show');
    let ok = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      dialog({
        title: '💾 Το αντίγραφο είναι έτοιμο', msg: `${(blob.size / 1048576).toFixed(1)} MB. Στο επόμενο βήμα διάλεξε «Αποθήκευση σε Αρχεία» (iCloud Drive) ή Google Drive.`,
        buttons: [cancelBtn, { label: 'Αποθήκευση', fn: async () => { if (await shareData({ files: [file] })) { localStorage.setItem('lastBackup', String(Date.now())); toast('Το αντίγραφο ασφαλείας αποθηκεύτηκε ✔'); render(); } } }]
      });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    ok = true;
    if (ok) { localStorage.setItem('lastBackup', String(Date.now())); toast('Το αντίγραφο ασφαλείας κατέβηκε ✔'); render(); }
  } catch (e) {
    toast('Σφάλμα: ' + (e.message || e), 4000);
  }
}

function importBackup() {
  confirmBox('Η επαναφορά θα αντικαταστήσει ΟΛΕΣ τις τωρινές μάρκες, φωτογραφίες και βίντεο. Συνέχεια;', 'Επιλογή αρχείου', async () => {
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
        if (i.type !== 'link') {
          const fb = await blobOf(`files/${i.id}`, i.mime || (i.type === 'photo' ? 'image/jpeg' : i.type === 'video' ? 'video/mp4' : 'audio/mp4'));
          if (fb) await DB.put('files', fb, i.id);
        }
      }
      localStorage.setItem('seeded', '1');
      toast('Η επαναφορά ολοκληρώθηκε ✔', 3000);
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
  el.innerHTML = `<div class="big">${svg('lock')}</div><div class="sub">Το αρχείο μου</div><h1>IMMOBILIZER</h1>
    <div class="dots" id="dots"><span></span><span></span><span></span><span></span></div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
      <button class="ghost" data-k="face">${hasFace ? 'Face ID' : ''}</button><button data-k="0">0</button><button class="ghost" data-k="del">⌫</button></div>
    ${hasFace ? '<button class="faceid" id="faceBtn">🙂  Ξεκλείδωμα με Face ID</button>' : ''}`;
  document.body.appendChild(el);
  let pin = '';
  const dots = $('#dots', el);
  const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < pin.length));
  el.querySelector('.keypad').onclick = async e => {
    const k = e.target.dataset.k; if (!k) return;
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
    return sheet('🔒 Κλείδωμα ενεργό', [
      { label: localStorage.getItem('lockCred') ? '🙂  Face ID: Ενεργό (απενεργοποίηση)' : '🙂  Ενεργοποίηση Face ID', fn: () => localStorage.getItem('lockCred') ? (localStorage.removeItem('lockCred'), toast('Face ID απενεργοποιήθηκε')) : setupFace() },
      { label: '🔢  Αλλαγή κωδικού', fn: () => setPin() },
      { label: '🔓  Απενεργοποίηση κλειδώματος', danger: true, fn: () => dialog({ title: 'Βάλε τον κωδικό σου', fields: [{ id: 'p', type: 'password', inputmode: 'numeric', maxlength: 4 }], buttons: [cancelBtn, { label: 'Απενεργοποίηση', fn: async v => { if (await sha('immo:' + v.p) !== localStorage.getItem('lockPin')) return toast('Λάθος κωδικός'); localStorage.removeItem('lockPin'); localStorage.removeItem('lockCred'); toast('Το κλείδωμα απενεργοποιήθηκε'); } }] }) },
    ]);
  }
  setPin();
}
function setPin() {
  dialog({
    title: '🔒 Κωδικός κλειδώματος', msg: 'Διάλεξε 4 ψηφία. Θα ζητείται όταν ανοίγεις την εφαρμογή.',
    fields: [{ id: 'a', type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: 'Κωδικός (4 ψηφία)' }, { id: 'b', type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: 'Ξανά τον κωδικό' }],
    buttons: [cancelBtn, {
      label: 'Αποθήκευση', fn: async v => {
        if (!/^\d{4}$/.test(v.a)) return toast('Ο κωδικός πρέπει να είναι 4 ψηφία', 3000);
        if (v.a !== v.b) return toast('Οι κωδικοί δεν ταιριάζουν', 3000);
        localStorage.setItem('lockPin', await sha('immo:' + v.a));
        unlocked = true;
        if (window.PublicKeyCredential && !localStorage.getItem('lockCred')) {
          dialog({ title: '🙂 Και Face ID;', msg: 'Θες να ξεκλειδώνει και με Face ID / Touch ID; Ο κωδικός θα δουλεύει πάντα.', buttons: [{ label: 'Όχι', cls: 'left', fn: () => toast('Κλείδωμα ενεργό ✔') }, { label: 'Ναι', fn: setupFace }] });
        } else toast('Κλείδωμα ενεργό ✔');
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
    toast('Face ID ενεργό ✔');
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
    title: '📱 Στην αρχική οθόνη',
    msg: '1. Άνοιξε αυτή τη σελίδα στο Safari.\n2. Πάτα το κουμπί Κοινοποίηση (τετράγωνο με βελάκι ⬆).\n3. Διάλεξε «Προσθήκη στην οθόνη Αφετηρίας».\n4. Πάτα «Προσθήκη».\n\nΜετά άνοιγε την εφαρμογή ΜΟΝΟ από το εικονίδιο «Immobilizer». Τα δεδομένα της είναι ξεχωριστά από το Safari.',
    buttons: [{ label: 'Κατάλαβα' }]
  });
}

/* ======================= Εκκίνηση ======================= */
(async function boot() {
  try {
    await DB.open();
  } catch (e) {
    document.body.innerHTML = '<div class="empty">Δεν ήταν δυνατό το άνοιγμα της αποθήκευσης.<br><span class="muted">Αν είσαι σε «Ιδιωτική περιήγηση», άνοιξε τη σελίδα κανονικά.</span></div>';
    return;
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  await seedIfNeeded();
  if (lockOn()) showLock();
  history.replaceState(route, '');
  await render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (!localStorage.getItem('autoLogosDone') && navigator.onLine) fetchLogos(true);
  Sync.now();
  window.addEventListener('online', () => Sync.now());
  setInterval(() => { if (!document.hidden) Sync.now(); }, 10000); // έλεγχος για αλλαγές κάθε 10"
})();
