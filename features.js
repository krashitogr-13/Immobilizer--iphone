/* Immobilizer iPhone — νέα από το Android 4.7–4.8.3:
 * κάρτες «3D πλάκα» με κλίση, αναποδογύρισμα μάρκας, χρώματα από λογότυπα, Εισερχόμενα (+ Web Share Target),
 * αναίρεση διαγραφής, καθολική αναζήτηση (+ AI «με νόημα»), «Ρώτα το αρχείο» (φωνητικός βοηθός) και
 * άμεσος συγχρονισμός (Supabase Realtime). Φορτώνεται μετά το app.js· η εκκίνηση γίνεται στο DOMContentLoaded.
 * Μόνο το δημόσιο (publishable) κλειδί του Supabase χρησιμοποιείται — κανένα μυστικό κλειδί εδώ.
 */
'use strict';

Object.assign(ICONS, {
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  send: 'M12 19V5M5 12l7-7 7 7',
  move: 'M5 12h14M13 6l6 6-6 6',
  tilt: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM2 8c-.7 2.6-.7 5.4 0 8M22 8c.7 2.6.7 5.4 0 8',
  speaker: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14',
  mute: 'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6',
  paste: 'M9 3h6v3H9zM8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2',
});
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp1 = v => v < -1 ? -1 : v > 1 ? 1 : v;

/* ======================= Χρώμα μάρκας από το λογότυπο ======================= */
const MONO_FALLBACK = '#E8336F'; // τι επιστρέφει η dominantColor() όταν το λογότυπο είναι ασπρόμαυρο
function rgbOf(hex) { const n = parseInt(String(hex).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function brandHex(b) {
  if (!b) return '#7f9cff';
  if (b.color && b.color.toUpperCase() !== MONO_FALLBACK) return b.color;
  return b.logo ? '#8fa6d8' : colorFor(b.name);
}
/** Το λογότυπο υπάρχει αλλά δεν έχει υπολογιστεί χρώμα (π.χ. παλιά δεδομένα) → υπολογισμός μία φορά, μόνο τοπικά. */
async function ensureBrandColor(b) {
  if (!b || !b.logo || b.color) return;
  try { b.color = await dominantColor(b.logo); await DB.rawPut('brands', b); } catch (e) { }
}
/** Μεταβλητές CSS για την οθόνη της μάρκας: προφορά, λάμψη, «πάχος» πλάκας με απόχρωση της μάρκας. */
function brandVars(b) {
  const hex = brandHex(b), [r, g, bl] = rgbOf(hex), lt = lighter(hex), [lr, lg, lb] = rgbOf(lt);
  // slabEdgeTint: lerp(σκούρο άκρο, χρώμα, .16)
  const e = [10, 14, 30].map((v, i) => Math.round(v + ([r, g, bl][i] - v) * .16));
  return `--bc:${lt};--bcr:${lr},${lg},${lb};--edge:rgba(${e.join(',')},.95);--rim:rgba(${lr},${lg},${lb},.30)`;
}
let bgTint = null; // 'r,g,b' για τον ιστό του φόντου (FieldBG) όσο είσαι σε μάρκα

/* ======================= Κίνηση με κλίση (DeviceOrientation) ======================= */
const TiltFX = {
  x: 0, y: 0, fx: 9, fy: 9, bx: null, by: null, lastT: 0, raf: 0, last: 0, listening: false,
  needsPermission: typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function',
  get on() { return localStorage.getItem('tiltOn') !== '0'; },
  supported: typeof window.DeviceOrientationEvent !== 'undefined',
  /** Χωρίς άδεια (iOS 13+): περιμένει το πρώτο άγγιγμα για να ζητήσει σιωπηλά (αν έχει δοθεί ήδη, δεν εμφανίζεται ερώτηση). */
  start() {
    if (!this.on || !this.supported || this.listening) return;
    if (this.needsPermission && localStorage.getItem('tiltPerm') !== 'granted') return;
    if (this.needsPermission) {
      const once = () => { document.removeEventListener('touchend', once, true); document.removeEventListener('click', once, true); this.request(true); };
      document.addEventListener('touchend', once, true); document.addEventListener('click', once, true);
      return;
    }
    this.listen();
  },
  async request(silent) {
    if (!this.supported) { if (!silent) toast('Η συσκευή δεν δίνει κλίση'); return false; }
    if (!this.needsPermission) { this.listen(); return true; }
    try {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r === 'granted') { localStorage.setItem('tiltPerm', 'granted'); this.listen(); return true; }
      localStorage.setItem('tiltPerm', 'denied');
      if (!silent) toast('Δεν δόθηκε άδεια κίνησης. Ρυθμίσεις → Safari → Κίνηση & προσανατολισμός.', 4000);
    } catch (e) { if (!silent) toast('Πάτα ξανά το κουμπί για να δοθεί άδεια', 3000); }
    return false;
  },
  listen() {
    if (this.listening) return;
    this.listening = true;
    this.bx = this.by = null;
    window.addEventListener('deviceorientation', this.onOri, { passive: true });
  },
  stop() {
    window.removeEventListener('deviceorientation', this.onOri);
    this.listening = false; this.x = this.y = 0; this.bx = this.by = null;
    cancelAnimationFrame(this.raf); this.raf = 0;
    this.write(true);
  },
  /** Η «ουδέτερη» θέση ακολουθεί αργά (~3″) την τρέχουσα· ±15° = πλήρης κλίση, εξομάλυνση 0,15. */
  onOri(e) {
    const T = TiltFX;
    if (e.beta == null || e.gamma == null) return;
    const now = performance.now(), g = e.gamma, b = e.beta;
    if (T.bx == null) { T.bx = g; T.by = b; T.lastT = now; }
    const dt = Math.min(.25, (now - T.lastT) / 1000); T.lastT = now;
    const k = 1 - Math.exp(-dt / 1.0);
    T.bx += (g - T.bx) * k; T.by += (b - T.by) * k;
    const tx = clamp1((g - T.bx) / 15), ty = clamp1((b - T.by) / 15);
    T.x += (tx - T.x) * .15; T.y += (ty - T.y) * .15;
    if (!T.raf) T.raf = requestAnimationFrame(T.tick);
  },
  tick(now) {
    const T = TiltFX; T.raf = 0;
    if (document.hidden) return;
    if (now - T.last < 33) { T.raf = requestAnimationFrame(T.tick); return; } // 30fps
    T.last = now;
    T.write(false);
  },
  /** Γράφει μόνο δύο μεταβλητές CSS στη ρίζα (καμία μέτρηση διάταξης). */
  write(force) {
    if (!force && Math.abs(this.x - this.fx) < .003 && Math.abs(this.y - this.fy) < .003) return;
    this.fx = this.x; this.fy = this.y;
    const s = document.documentElement.style;
    s.setProperty('--tx', this.x.toFixed(3)); s.setProperty('--ty', this.y.toFixed(3));
    document.documentElement.classList.toggle('tilting', this.listening);
  },
  /** Για δοκιμές / προσομοίωση */
  set(x, y) { this.x = clamp1(x); this.y = clamp1(y); this.write(true); },
};
function tiltToggle() {
  if (TiltFX.on) { localStorage.setItem('tiltOn', '0'); TiltFX.stop(); toast('Κίνηση με κλίση: ανενεργή'); }
  else { localStorage.setItem('tiltOn', '1'); TiltFX.request(false).then(ok => ok && toast('Κίνηση με κλίση: ενεργή')); }
  if (route.view === 'home') render();
}
function tiltBannerHtml() {
  if (!TiltFX.needsPermission || !TiltFX.on || localStorage.getItem('tiltPerm') === 'granted' || localStorage.getItem('tiltAsked')) return '';
  return `<div class="banner tilt-banner" id="tiltBanner"><span class="bsq violet">${svg('tilt')}</span>
    <span class="btext"><b>Κάρτες που κινούνται</b><span>Οι κάρτες γέρνουν όπως κρατάς το κινητό.</span></span>
    <button class="pill-btn" id="tiltOn">Ενεργοποίηση κίνησης με κλίση</button><button class="x-btn" id="tiltX" aria-label="Όχι τώρα">${svg('x')}</button></div>`;
}
/* το iOS εφαρμόζει το :active μόνο αν υπάρχει touchstart */
document.addEventListener('touchstart', () => { }, { passive: true });

/* ======================= Αναποδογύρισμα μάρκας (3D flip) ======================= */
let flipBackId = null;
function flipBackHtml(b, counts) {
  return `<div class="face back" style="${brandVars(b)}">${logoHtml(b, 'logo xl')}<span class="bname">${esc(b.name)}</span><span class="bcount">${esc(counts)}</span></div>`;
}
function makeFlipper(cell, b, counts) {
  const r = cell.getBoundingClientRect();
  const host = document.createElement('div');
  host.className = 'flipper' + (cell.classList.contains('glow') ? ' circ' : '');
  host.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--d:${Math.min(r.width, r.height) - 4}px;${cell.getAttribute('style') || ''}`;
  const front = cell.cloneNode(true);
  front.removeAttribute('id'); front.classList.add('face', 'front'); front.classList.remove('slab');
  const inner = document.createElement('div'); inner.className = 'fi';
  inner.appendChild(front);
  inner.insertAdjacentHTML('beforeend', flipBackHtml(b, counts));
  host.appendChild(inner);
  document.body.appendChild(host);
  return { host, inner };
}
/** 4.9.17 (όπως Android): πάτημα σε μάρκα → η οθόνη της μάρκας αποκαλύπτεται από έναν κύκλο που μεγαλώνει από
 *  τον κύκλο που πατήθηκε (~500ms, ease-out), με λεπτό δαχτυλίδι στο χρώμα της μάρκας στην άκρη του· το λογότυπο
 *  γλιστράει στη θέση του στην κεφαλίδα (~550ms). */
let revBusy = false;
async function flipOpen(cell, id) {
  if (reduceMotion() || !cell.animate) return go({ view: 'brand', id });
  if (revBusy) return;
  revBusy = true; setTimeout(() => { revBusy = false; }, 650);
  const ring0 = $('.logo', cell) || cell, sr = ring0.getBoundingClientRect();
  const b = await DB.get('brands', id);
  go({ view: 'brand', id });
  let scr = null;
  for (let i = 0; i < 40 && !scr; i++) { await new Promise(r => requestAnimationFrame(r)); const s = $('#app .screen.brand'); if (s && s.isConnected) scr = s; }
  if (!scr || !sr.width) return;
  scr.classList.remove('in-fwd', 'in-back');
  const dr = scr.getBoundingClientRect(), ccx = sr.left + sr.width / 2, ccy = sr.top + sr.height / 2;
  const cx = ccx - dr.left, cy = ccy - dr.top, r0 = Math.max(10, Math.min(sr.width, sr.height) / 2);
  const R = Math.hypot(Math.max(ccx, innerWidth - ccx), Math.max(ccy, innerHeight - ccy)) + 20;
  const ez = 'cubic-bezier(.2,0,0,1)';
  scr.animate([{ clipPath: `circle(${r0}px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)` }], { duration: 500, easing: ez });
  const hex = b ? brandHex(b) : '#5b8cff', [r, g, bl] = rgbOf(lighter(hex)), col = `${r},${g},${bl}`;
  const ring = document.createElement('div');
  ring.style.cssText = `position:fixed;left:${ccx - r0}px;top:${ccy - r0}px;width:${2 * r0}px;height:${2 * r0}px;border-radius:50%;pointer-events:none;z-index:900;border:2px solid rgba(${col},.95);box-shadow:0 0 18px rgba(${col},.8),inset 0 0 12px rgba(${col},.5)`;
  document.body.appendChild(ring);
  ring.animate([{ transform: 'scale(1)', opacity: .95 }, { transform: `scale(${R / r0})`, opacity: 0 }], { duration: 500, easing: ez }).finished.catch(() => { }).then(() => ring.remove());
  const dl = $('#logoBtn .logo', scr);
  if (dl) { const tr = dl.getBoundingClientRect(); if (tr.width) { const k = sr.width / tr.width;
    dl.animate([{ transform: `translate(${ccx - (tr.left + tr.width / 2)}px,${ccy - (tr.top + tr.height / 2)}px) scale(${k})` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.42,0,.58,1)' }); } }
}
/** 4.9.15/4.9.17: σε κάθε επίσκεψη της αρχικής οι κύκλοι των μαρκών εμφανίζονται κλιμακωτά (40ms ο καθένας, άνοδος 8px, 280ms). */
function cascadeHome() {
  if (reduceMotion()) return;
  let i = 0;
  document.querySelectorAll('#grid .brand-cell').forEach(c => { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !c.animate) return;
    c.animate([{ opacity: 0, transform: 'translateY(8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: i * 40, easing: 'cubic-bezier(.2,0,0,1)', fill: 'backwards' }); i++; });
}
async function flipReturn() { flipBackId = null; cascadeHome(); }
/** Μάρκα στα δαχτυλίδια της σφαίρας: περιστροφή 360° και μετά άνοιγμα. */
function spinOpen(fav, id) {
  if (reduceMotion()) return go({ view: 'brand', id });
  if (fav.classList.contains('spin')) return;
  fav.classList.add('spin');
  setTimeout(() => { fav.classList.remove('spin'); go({ view: 'brand', id }); }, 430);
}

/* ======================= Αναίρεση διαγραφής ======================= */
const pendingDel = new Map(); // item id → { timer }
let undoState = null;
function undoToast(msg, onUndo, onCommit) {
  commitUndo(); // το προηγούμενο οριστικοποιείται
  let el = $('#undoToast');
  if (!el) { el = document.createElement('div'); el.id = 'undoToast'; el.className = 'undo-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span class="ut">${esc(msg)}</span><button class="ub" id="undoBtn">Αναίρεση</button><span class="ubar"></span>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  const st = { onCommit, timer: setTimeout(() => commitUndo(), 5000) };
  undoState = st;
  $('#undoBtn').onclick = async () => {
    if (undoState !== st) return;
    clearTimeout(st.timer); undoState = null;
    el.classList.remove('show');
    await onUndo();
  };
}
function commitUndo() {
  const st = undoState; if (!st) return;
  undoState = null; clearTimeout(st.timer);
  const el = $('#undoToast'); if (el) el.classList.remove('show');
  try { st.onCommit && st.onCommit(); } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) commitUndo(); });
window.addEventListener('pagehide', commitUndo);

/** Διαγραφή με αναίρεση ~5″: το στοιχείο κρύβεται αμέσως και σβήνεται (συγχρονισμένα) όταν λήξει η αναίρεση. */
function softDelete(it, { label, after } = {}) {
  if (!it) return;
  if (it.pinned) { // η παλιά σημείωση της μάρκας
    return (async () => {
      const b = await DB.get('brands', it.brandId);
      if (!b) return;
      const old = b.notes; b.notes = null; await DB.put('brands', b);
      if (!$('.viewer')) render(); after && after();
      undoToast(label || 'Η σημείωση διαγράφηκε', async () => { const c = await DB.get('brands', b.id); if (c) { c.notes = old; await DB.put('brands', c); } render(); }, null);
    })();
  }
  pendingDel.set(it.id, true);
  if (!$('.viewer')) render(); after && after();
  undoToast(label || 'Διαγράφηκε', async () => { pendingDel.delete(it.id); render(); },
    async () => { if (!pendingDel.has(it.id)) return; pendingDel.delete(it.id); await deleteItem(it.id); });
}
const AM_SECTION = 'aftermarket';
const isAm = it => !!it && it.section === AM_SECTION;
/** Για τις κανονικές οθόνες: όχι όσα περιμένουν διαγραφή, ούτε τα Aftermarket (έχουν δική τους οθόνη). */
const notPending = it => !pendingDel.has(it.id) && !isAm(it);

/* ======================= Εισερχόμενα ======================= */
const INBOX = 'Εισερχόμενα';
const isInbox = b => !!b && String(b.name || '').trim() === INBOX;
async function inboxBrands() { return (await DB.all('brands')).filter(isInbox).sort((a, b) => a.id - b.id); }
async function inboxId() {
  const e = await inboxBrands();
  if (e.length) return e[0].id;
  return DB.put('brands', { name: INBOX, notes: '', logo: null, color: null, created: Date.now() });
}
async function inboxItems() {
  const out = [];
  for (const b of await inboxBrands()) out.push(...await DB.byBrand(b.id));
  return out.filter(notPending).sort((a, b) => (b.created || 0) - (a.created || 0) || b.id - a.id);
}
function inboxBarHtml(n) {
  if (!n) return '';
  return `<button class="inbox-bar" id="inboxBar"><span class="ib-ic">${svg('inbox')}</span>
    <span class="ib-t"><b>Εισερχόμενα</b><span>${n === 1 ? '1 στοιχείο' : n + ' στοιχεία'} για τακτοποίηση</span></span>
    <span class="ib-n">${n > 99 ? '99+' : n}</span>${svg('back')}</button>`;
}

/* --- Πρόταση μάρκας: πίνακας μοντέλο → μάρκα (ίδιος με το Android) --- */
const SG_ALIASES = {
  'Volkswagen': ['vw', 'volkswagen', 'φολκσβαγκεν', 'βολκσβαγκεν', 'φολξ'], 'Mercedes': ['mercedes', 'mercedes-benz', 'benz', 'μερσεντες', 'μερσεδες'],
  'BMW': ['bmw', 'μπεμβε', 'μπε εμ βε'], 'Alfa Romeo': ['alfa romeo', 'alfa', 'αλφα ρομεο'], 'Land Rover': ['land rover', 'range rover', 'landrover'],
  'Mini Cooper': ['mini cooper', 'mini'], 'Toyota': ['toyota', 'τογιοτα', 'τοιοτα'], 'Fiat': ['fiat', 'φιατ'], 'Renault': ['renault', 'ρενο'],
  'Peugeot': ['peugeot', 'πεζο'], 'Citroen': ['citroen', 'σιτροεν'], 'Opel': ['opel', 'οπελ'], 'Ford': ['ford', 'φορντ'], 'Nissan': ['nissan', 'νισαν'],
  'Hyundai': ['hyundai', 'χιουνταϊ', 'χιουνται', 'χυνταϊ'], 'KIA': ['kia', 'κια'], 'Mazda': ['mazda', 'μαζντα'], 'Seat': ['seat', 'σεατ'],
  'Skoda': ['skoda', 'σκοντα'], 'Suzuki': ['suzuki', 'σουζουκι'], 'Honda': ['honda', 'χοντα'], 'Mitsubishi': ['mitsubishi', 'μιτσουμπισι'],
  'Audi': ['audi', 'αουντι'], 'Dacia': ['dacia', 'ντασια'], 'Volvo': ['volvo', 'βολβο'], 'Smart': ['smart fortwo', 'smart forfour'],
  'SsangYong': ['ssangyong', 'ssang yong'], 'Chevrolet': ['chevrolet', 'chevy', 'σεβρολετ'], 'Lancia': ['lancia', 'λαντσια'],
  'Daihatsu': ['daihatsu', 'νταιχατσου'], 'Subaru': ['subaru', 'σουμπαρου'], 'Jeep': ['jeep', 'τζιπ'], 'Porsche': ['porsche', 'πορσε'],
  'Lexus': ['lexus', 'λεξους'], 'Isuzu': ['isuzu', 'ισουζου'], 'Cupra': ['cupra'], 'Tesla': ['tesla'], 'DS': ['ds automobiles'],
};
const SG_MODELS = (() => {
  const m = {}, a = (brand, list) => list.split('|').forEach(x => { m[x] = brand; });
  a('Toyota', 'corolla|yaris|c-hr|chr|rav4|rav 4|auris|avensis|aygo|hilux|prius|land cruiser|verso|starlet|celica|camry|proace|κορολα|γιαρις|αυγκο');
  a('Volkswagen', 'golf|polo|passat|tiguan|touran|t-roc|troc|t-cross|caddy|transporter|up!|jetta|scirocco|touareg|sharan|lupo|amarok|arteon|id.3|id.4|γκολφ|πολο');
  a('Fiat', 'panda|punto|500x|500l|fiat 500|bravo|doblo|tipo|seicento|stilo|ducato|fiorino|multipla|qubo|πουντο|πανδα');
  a('Renault', 'clio|megane|scenic|kangoo|captur|twingo|laguna|kadjar|koleos|trafic|modus|espace|arkana|austral|κλιο');
  a('Hyundai', 'i10|i20|i30|i40|ix20|ix35|tucson|kona|santa fe|getz|atos|accent|elantra|bayon');
  a('Ford', 'focus|fiesta|transit|ka+|mondeo|kuga|puma|ecosport|c-max|s-max|ranger|courier|φιεστα');
  a('Opel', 'corsa|astra|insignia|meriva|zafira|vectra|mokka|crossland|grandland|agila|combo|tigra|vivaro|κορσα|αστρα');
  a('Peugeot', 'partner|expert|boxer|rifter');
  a('Citroen', 'c1|c2|c3|c4|c5|saxo|xsara|berlingo|picasso|jumpy|jumper|ds3|c-elysee');
  a('Nissan', 'micra|qashqai|juke|almera|navara|x-trail|xtrail|primera|pathfinder|leaf|pulsar|sunny|terrano|κασκαι');
  a('KIA', 'picanto|rio|ceed|sportage|stonic|sorento|niro|venga|carens|xceed');
  a('Mazda', 'mazda2|mazda3|mazda6|cx-3|cx-30|cx-5|mx-5|demio|premacy');
  a('Seat', 'ibiza|leon|arona|ateca|altea|toledo|cordoba|tarraco|alhambra|arosa|ιμπιζα');
  a('Skoda', 'octavia|fabia|superb|kodiaq|karoq|kamiq|rapid|roomster|yeti|scala|citigo');
  a('Suzuki', 'swift|vitara|jimny|ignis|sx4|s-cross|alto|baleno|splash|wagon r|celerio');
  a('Honda', 'civic|jazz|cr-v|crv|hr-v|hrv|accord');
  a('Mitsubishi', 'lancer|colt|outlander|asx|pajero|l200|space star|eclipse cross');
  a('Dacia', 'sandero|duster|logan|lodgy|dokker|jogger');
  a('Audi', 'a1|a3|a5|a6|a8|q2|q3|q5|q7|q8|tt');
  a('BMW', 'x1|x3|x5|x6|320d|318i|320i|520d|116i|118d|e46|e90|f30');
  a('Mercedes', 'a-class|b-class|c-class|e-class|s-class|vito|sprinter|gla|glc|cla|a180|c180|c200|e200|e220');
  a('Volvo', 'xc40|xc60|xc90|v40|v60|s40|s60|v70');
  a('Mini Cooper', 'countryman|clubman|cooper');
  a('Daihatsu', 'terios|sirion|cuore|charade');
  a('Chevrolet', 'aveo|spark|matiz|kalos|lacetti|captiva|cruze');
  a('Lancia', 'ypsilon|musa');
  a('Jeep', 'renegade|compass|wrangler|cherokee');
  a('Land Rover', 'defender|discovery|evoque|freelander');
  a('Alfa Romeo', 'giulietta|mito|giulia|stelvio|alfa 147|alfa 156|alfa 159');
  a('Smart', 'fortwo|forfour');
  a('Subaru', 'impreza|forester|outback|legacy');
  a('Isuzu', 'd-max|dmax');
  a('Lexus', 'rx 450h|nx 300h|ct 200h|is 250');
  a('SsangYong', 'korando|tivoli|rexton|kyron');
  a('Porsche', 'cayenne|macan|panamera|boxster|carrera');
  a('Tesla', 'model 3|model y');
  return m;
})();
const SG_NUMERIC = Object.fromEntries('106 107 108 206 207 208 306 307 308 406 407 508 2008 3008 5008'.split(' ').map(x => [x, 'Peugeot']));
const sgWords = n => ' ' + n.replace(/[^\p{L}\p{N}+!.\-]+/gu, ' ').trim() + ' ';
const isLD = c => /[\p{L}\p{N}]/u.test(c);
function sgHas(hay, needle) {
  if (!needle) return false;
  let i = hay.indexOf(needle);
  while (i >= 0) {
    const before = i === 0 ? ' ' : hay[i - 1], end = i + needle.length, after = end >= hay.length ? ' ' : hay[end];
    if (!isLD(before) && !isLD(after)) return true;
    i = hay.indexOf(needle, i + 1);
  }
  return false;
}
/** Τοπική πρόταση (δωρεάν, χωρίς ίντερνετ): {name, brandId (-1 = δεν υπάρχει), score, reason} */
function suggestLocal(text, brands) {
  const hay = sgWords(norm(text));
  if (!hay.trim()) return [];
  const real = brands.filter(b => !isInbox(b));
  const byNorm = new Map(real.map(b => [norm(b.name), b]));
  const resolve = name => {
    const d = byNorm.get(norm(name)); if (d) return d;
    const al = (SG_ALIASES[name] || []).map(norm);
    return real.find(b => al.includes(norm(b.name))) || null;
  };
  const out = new Map();
  const add = (name, score, reason) => {
    const b = resolve(name), shown = b ? b.name : name, prev = out.get(shown);
    if (!prev || prev.score < score) out.set(shown, { name: shown, brandId: b ? b.id : -1, score, reason });
  };
  for (const b of real) { const n = norm(b.name); if (n.length >= 2 && sgHas(hay, n)) add(b.name, 1, b.name); }
  for (const [brand, list] of Object.entries(SG_ALIASES)) for (const a of list) if (sgHas(hay, norm(a))) add(brand, .95, a);
  for (const [model, brand] of Object.entries(SG_MODELS)) if (sgHas(hay, norm(model))) add(brand, .85, model);
  for (const [model, brand] of Object.entries(SG_NUMERIC)) if (sgHas(hay, model)) add(brand, .5, model);
  return [...out.values()].sort((a, b) => b.score - a.score);
}
function itemText(it) {
  return [it.note, it.title, it.url ? String(it.url).replace(/[/_\-.?=&]/g, ' ') : '', it.name && !/^(IMG|VID|AUD)_/.test(it.name) ? it.name : ''].filter(Boolean).join(' ');
}
/** Αποθηκευμένες απαντήσεις AI ανά στοιχείο (uid). */
const aiSug = {
  get m() { try { return JSON.parse(localStorage.getItem('aiSug') || '{}'); } catch (e) { return {}; } },
  get(uid) { return uid ? this.m[uid] : null; },
  set(uid, v) { const m = this.m; m[uid] = v; const ks = Object.keys(m); if (ks.length > 400) delete m[ks[0]]; localStorage.setItem('aiSug', JSON.stringify(m)); },
  failed: new Set(),
};
function matchBrandName(name, brands) {
  if (!name) return null;
  const real = brands.filter(b => !isInbox(b)), n = norm(name);
  return real.find(b => norm(b.name) === n) || real.find(b => (SG_ALIASES[name] || []).map(norm).includes(norm(b.name)))
    || real.find(b => (SG_ALIASES[b.name] || []).map(norm).includes(n)) || null;
}
/** Καλύτερη πρόταση: AI (αν ≥ .45 βεβαιότητα) αλλιώς τοπική. */
function bestSuggestion(it, brands) {
  const ai = aiSug.get(it.uid);
  let aiS = null;
  if (ai && ai.brand) { const b = matchBrandName(ai.brand, brands); aiS = { name: b ? b.name : ai.brand, brandId: b ? b.id : -1, score: +ai.confidence || .5, reason: ai.title || '', ai: true }; }
  if (aiS && aiS.score >= .45) return aiS;
  return suggestLocal(itemText(it), brands)[0] || aiS;
}

/* ======================= AI (Supabase Edge Function «ai») ======================= */
const AI = {
  ok: () => Sync.configured() && Sync.loggedIn() && navigator.onLine,
  async call(body, ms = 30000) {
    const tok = await Sync.token();
    const ac = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ac && ac.abort(), ms);
    try {
      const r = await fetch(SB_URL + '/functions/v1/ai', {
        method: 'POST', signal: ac ? ac.signal : undefined,
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || j.error) throw new Error((j && j.error) || 'AI ' + r.status);
      return j;
    } finally { clearTimeout(t); }
  },
  async brandNames() { return (await DB.all('brands')).filter(b => !isInbox(b)).map(b => b.name).slice(0, 300); },
};
function blobToB64(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
}
/** AI προτάσεις για τα Εισερχόμενα (classify για κείμενο, identify για φωτογραφίες). Ενημερώνει τις γραμμές επί τόπου. */
let aiInboxBusy = false;
async function aiSuggestInbox(items) {
  if (aiInboxBusy || !AI.ok()) return;
  aiInboxBusy = true;
  try {
    const names = await AI.brandNames();
    let n = 0;
    for (const it of items) {
      if (n >= 8 || route.view !== 'inbox') break;
      if (!it.uid || aiSug.get(it.uid) || aiSug.failed.has(it.uid)) continue;
      const row = document.querySelector(`#ilist .irow[data-id="${it.id}"] .isug`);
      if (row && !row.querySelector('.mv')) row.insertAdjacentHTML('afterbegin', '<span class="schip ai thinking">✨ AI…</span>');
      n++;
      try {
        let j;
        if (it.type === 'photo' && it.thumb) j = await AI.call({ action: 'identify', image: await blobToB64(it.thumb), mime: 'image/jpeg', brands: names, hint: (it.note || '').slice(0, 500) || undefined });
        else { const tx = itemText(it); if (!tx.trim()) { aiSug.failed.add(it.uid); continue; } j = await AI.call({ action: 'classify', text: tx.slice(0, 4000), brands: names }); }
        aiSug.set(it.uid, { brand: j.brand || null, title: j.title || '', confidence: +j.confidence || 0, at: Date.now() });
      } catch (e) { aiSug.failed.add(it.uid); }
      if (route.view === 'inbox') paintInboxSuggestion(it);
    }
  } finally { aiInboxBusy = false; }
}

let inboxCtx = null; // { items, brands }
function sugHtml(it, brands) {
  const s = bestSuggestion(it, brands);
  const pick = `<button class="pick2" data-pick="${it.id}">${s ? 'Άλλη…' : 'Επιλογή μάρκας…'}</button>`;
  if (!s) return `<span class="schip none">Χωρίς πρόταση</span>${pick}`;
  const why = s.reason && norm(s.reason) !== norm(s.name) ? ` <i>· ${esc(s.reason)}</i>` : '';
  return `<span class="schip${s.ai ? ' ai' : ''}">${s.ai ? '<span class="aib">✨ AI</span>' : ''}<b>${esc(s.name)}</b>${why}${s.ai ? ` <i>${Math.round(s.score * 100)}%</i>` : ''}</span>
    <button class="mv" data-mv="${it.id}" data-bid="${s.brandId}" data-name="${esc(s.name)}">${svg('move')}Μετακίνηση</button>${pick}`;
}
function paintInboxSuggestion(it) {
  const row = document.querySelector(`#ilist .irow[data-id="${it.id}"] .isug`);
  if (row && inboxCtx) row.innerHTML = sugHtml(it, inboxCtx.brands);
  const t = document.querySelector(`#ilist .irow[data-id="${it.id}"] .itx > b`);
  if (t) t.textContent = inboxTitle(it);
}
function inboxThumb(it) {
  if ((it.type === 'photo' || it.type === 'video') && it.thumb) return `<img src="${blobUrl(it.thumb)}" alt="">`;
  if (it.type === 'link') { const yt = ytId(it.url); return yt ? `<img src="https://i.ytimg.com/vi/${esc(yt)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span class="yt-chip sm">${svg('play')}</span>` : svg('link'); }
  return svg(it.type === 'note' ? 'note' : it.type === 'audio' ? 'mic' : it.type === 'video' ? 'videocam' : 'photo');
}
function inboxTitle(it) {
  const ai = aiSug.get(it.uid);
  if ((it.type === 'photo' || it.type === 'video') && !(it.note || '').trim() && ai && ai.title) return ai.title;
  if (it.type === 'link') return it.title || String(it.url || '').replace(/^https?:\/\/(www\.)?/, '');
  if (it.type === 'note') return (it.note || '').trim().split('\n')[0] || 'Σημείωση';
  return (it.note || '').trim().split('\n')[0] || (it.type === 'video' ? 'Βίντεο' : it.type === 'audio' ? 'Φωνητική σημείωση' : 'Φωτογραφία');
}
const KIND_GR = { photo: 'Φωτογραφία', video: 'Βίντεο', audio: 'Ήχος', link: 'Σύνδεσμος', note: 'Σημείωση' };

async function renderInbox() {
  const all = await DB.all('brands');
  const brands = all.filter(b => !isInbox(b));
  const items = await inboxItems();
  inboxCtx = { items, brands };
  $('#app').innerHTML = `
    <div class="nav solid-actions" id="nav" data-at="70">
      <button class="nav-back" id="back">${svg('back')}<span>Μάρκες</span></button>
      <div class="nav-title">Εισερχόμενα</div>
    </div>
    <div class="screen inbox">
      <div class="bhead"><span class="ibig">${svg('inbox')}</span>
        <div class="texts"><h1>Εισερχόμενα</h1><div class="sub">${items.length ? `${items.length === 1 ? '1 στοιχείο' : items.length + ' στοιχεία'} για τακτοποίηση` : 'Όλα τακτοποιημένα'}</div></div></div>
      <div class="actions3">
        <button class="act" id="iPhoto">${svg('camera')}<span>Φωτό</span></button>
        <button class="act" id="iPaste">${svg('paste')}<span>Επικόλληση</span></button>
        <button class="act note" id="iNote">${svg('note')}<span>Σημείωση</span></button>
      </div>
      <div class="ilist" id="ilist">${items.length ? items.map(it => `
        <div class="irow slab" data-id="${it.id}" role="button" tabindex="0">
          <div class="ith ${it.type}">${inboxThumb(it)}</div>
          <div class="itx"><b class="ell">${esc(inboxTitle(it))}</b>
            <span class="ell">${esc(KIND_GR[it.type] || '')} · ${esc(shortDay(it.date || it.created || Date.now()))}</span>
            <div class="isug">${sugHtml(it, brands)}</div></div>
        </div>`).join('') : `<div class="empty">Τίποτα για τακτοποίηση.<br><span class="muted">Ό,τι κοινοποιείς στην εφαρμογή ή επικολλάς εδώ, περιμένει να μπει σε μάρκα.</span></div>`}</div>
      ${items.length ? '<div class="footnote">«Μετακίνηση» με ένα πάτημα στην προτεινόμενη μάρκα. Κράτα πατημένο για περισσότερα.</div>' : ''}
    </div>`;
  $('#back').onclick = () => history.state && history.state.view === 'inbox' && history.length > 1 ? history.back() : go({ view: 'home' });
  $('#iPhoto').onclick = async () => addMedia(await inboxId(), 'image/*,video/*', { multiple: true });
  $('#iPaste').onclick = () => pasteToInbox();
  $('#iNote').onclick = async () => { const id = await inboxId(); noteEditor({ brand: await DB.get('brands', id) }); };
  const list = $('#ilist');
  const byId = new Map(items.map(i => [i.id, i]));
  list.addEventListener('click', async e => {
    const mv = e.target.closest('.mv'), pk = e.target.closest('.pick2');
    if (mv) { e.stopPropagation(); const it = byId.get(+mv.dataset.mv); let bid = +mv.dataset.bid; if (bid < 0) bid = await DB.put('brands', { name: mv.dataset.name, notes: '', logo: null, color: null, created: Date.now() }); return moveItem(it, bid); }
    if (pk) { e.stopPropagation(); const it = byId.get(+pk.dataset.pick); return chooseBrand('Μετακίνηση σε…', inboxTitle(it), id => moveItem(it, id), bestSuggestion(it, brands)); }
  }, true);
  onPress(list, '.irow', id => { const it = byId.get(id); if (!it) return; DB.get('brands', it.brandId).then(b => openItem(it, items, b)); },
    id => { const it = byId.get(id); if (!it) return; DB.get('brands', it.brandId).then(b => tileMenu(it, b)); });
  aiSuggestInbox(items);
}
/** Πάτημα & παρατεταμένο πάτημα για οποιαδήποτε λίστα (όπως το onTiles). */
function onPress(root, sel, tap, longTap) {
  let timer = null, fired = false, sx = 0, sy = 0;
  root.addEventListener('touchstart', e => {
    const t = e.target.closest(sel); if (!t || e.target.closest('button')) return;
    fired = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    timer = setTimeout(() => { fired = true; if (navigator.vibrate) navigator.vibrate(15); longTap(+t.dataset.id); }, 480);
  }, { passive: true });
  root.addEventListener('touchmove', e => { if (Math.hypot(e.touches[0].clientX - sx, e.touches[0].clientY - sy) > 10) clearTimeout(timer); }, { passive: true });
  root.addEventListener('touchend', e => { clearTimeout(timer); if (fired && e.cancelable) e.preventDefault(); });
  root.addEventListener('touchcancel', () => clearTimeout(timer));
  root.addEventListener('contextmenu', e => { const t = e.target.closest(sel); if (t) { e.preventDefault(); fired = true; longTap(+t.dataset.id); } });
  root.addEventListener('click', e => {
    const t = e.target.closest(sel); if (!t || e.target.closest('button')) return;
    if (fired) { fired = false; return; }
    tap(+t.dataset.id);
  });
}
async function moveItem(it, brandId) {
  if (!it) return;
  const cur = await DB.get('items', it.id), b = await DB.get('brands', brandId);
  if (!cur || !b) return;
  const from = cur.brandId;
  const row = document.querySelector(`#ilist .irow[data-id="${it.id}"]`);
  if (row) { row.classList.add('gone'); await sleep(240); }
  cur.brandId = brandId; await DB.put('items', cur);
  render();
  undoToast(`Μετακινήθηκε · ${b.name}`, async () => { const c = await DB.get('items', it.id); if (c) { c.brandId = from; await DB.put('items', c); } render(); }, null);
}
/** Γενικός επιλογέας μάρκας (με αναζήτηση και την πρόταση πρώτη). */
async function chooseBrand(title, sub, onPick, suggestion) {
  const brands = (await DB.all('brands')).filter(b => !isInbox(b)).sort((a, b) => new Intl.Collator('el').compare(a.name || '', b.name || ''));
  const ov = $('#overlay'), local = [];
  const lg = b => { if (!b.logo) return `<span class="logo sm letters" style="color:${darker(colorFor(b.name), .82)}">${esc(monoFor(b.name))}</span>`; const x = URL.createObjectURL(b.logo); local.push(x); return `<span class="logo sm"><img src="${x}" alt=""></span>`; };
  const sb = suggestion && suggestion.brandId >= 0 ? brands.find(b => b.id === suggestion.brandId) : null;
  ov.innerHTML = `<div class="backdrop"><div class="sheet tall" role="dialog"><div class="grab"></div>
    <h3>${esc(title)}</h3>${sub ? `<div class="msg ell">${esc(sub)}</div>` : ''}
    <label class="search in-sheet">${svg('search')}<input id="pickQ" type="search" placeholder="Αναζήτηση μάρκας" autocomplete="off"></label>
    ${sb ? `<div class="group"><button class="opt pick sug" data-id="${sb.id}">${lg(sb)}<span>${esc(sb.name)}</span><span class="tagp">Προτείνεται</span></button></div>` : ''}
    <div class="group" id="pickList">${brands.map(b => `<button class="opt pick" data-id="${b.id}">${lg(b)}<span>${esc(b.name)}</span></button>`).join('')}</div>
    <button class="opt cancel" data-x="1">Άκυρο</button></div></div>`;
  const bd = ov.firstChild, free = () => local.forEach(x => URL.revokeObjectURL(x));
  bd.addEventListener('click', e => {
    if (e.target === bd || e.target.closest('[data-x]')) { free(); return closeOverlay(); }
    const p = e.target.closest('.pick'); if (!p) return;
    free(); closeOverlay(); onPick(+p.dataset.id);
  });
  $('#pickQ').oninput = e => { const q = norm(e.target.value.trim()); $('#pickList').querySelectorAll('.pick').forEach(el => el.classList.toggle('hidden', !!q && !norm(el.textContent).includes(q))); };
}
/** Επικόλληση στα Εισερχόμενα: σύνδεσμος → link, αλλιώς σημείωση. */
async function pasteToInbox() {
  let t = '';
  try { t = await navigator.clipboard.readText(); } catch (e) { }
  t = String(t || '').trim();
  if (!t) return toast('Το πρόχειρο είναι άδειο (ή δεν δόθηκε άδεια επικόλλησης)', 3000);
  const id = await inboxId(), now = Date.now(), u = urlIn(t);
  if (u) {
    const title = t.replace(u, '').trim().slice(0, 200);
    await DB.put('items', { brandId: id, type: 'link', url: u, title, note: '', created: now, date: now });
    localStorage.setItem('clipSeen', u);
    toast('Ο σύνδεσμος μπήκε στα Εισερχόμενα');
  } else {
    await DB.put('items', { brandId: id, type: 'note', note: t, file: null, mime: null, url: null, title: null, duration: 0, thumb: null, created: now, date: now });
    toast('Το κείμενο μπήκε στα Εισερχόμενα');
  }
  render();
}
/** Ό,τι έφερε το Web Share Target (μέσα από το service worker) δεν έχει μικρογραφία: φτιάχνεται εδώ. */
async function fixSharedThumbs() {
  let n = 0;
  for (const it of await DB.all('items')) {
    if (!it.needThumb) continue;
    try {
      let f = await DB.get('files', it.id);
      if (f) {
        // σωστό είδος από το περιεχόμενο + HEIC → JPEG (ο service worker δεν έχει canvas)
        const det = await detectFile(new File([f], it.name || '', { type: f.type || it.mime || '' }));
        if (det.sure || !it.type) it.type = det.kind;
        const shot = it.type === 'photo' ? await exifDate(f) : null;
        if (!it.uploaded) {
          const nf = await normalizeFile(f instanceof File ? f : new File([f], it.name || '', { type: f.type || '' }), det);
          if (nf !== f && (nf.type !== f.type || nf.size !== f.size)) { await DB.rawPut('files', nf, it.id); f = nf; it.file = null; }
          it.mime = f.type || det.mime; it.name = f.name || it.name;
        }
        if (it.type === 'photo') { it.date = shot || it.date; it.thumb = await resizeBlob(f, 400); }
        else if (it.type === 'video') { const v = await videoInfo(f); it.thumb = v.thumb; it.duration = v.duration; }
      }
    } catch (e) { }
    it.needThumb = 0; await DB.rawPut('items', it); n++;
  }
  if (n) { Sync.kick(); if (!$('.viewer') && !$('#overlay').innerHTML) render(); }
  return n;
}

/* --- Πρόχειρο: όταν επιστρέφεις στην εφαρμογή, μικρή μπάρα «Επικόλληση» (το iOS διαβάζει μόνο μετά από πάτημα) --- */
let pasteOfferAt = 0;
function offerPaste() {
  if (route.view !== 'home' || clipUrl || urlIn(searchText) || !navigator.clipboard || !navigator.clipboard.readText) return;
  if (Date.now() - pasteOfferAt < 60000 || $('.viewer') || $('#overlay').innerHTML) return;
  const box = $('#clipBanner'); if (!box) return;
  pasteOfferAt = Date.now();
  box.innerHTML = `<div class="banner link paste-offer"><span class="bsq blue">${svg('paste')}</span>
    <span class="btext"><b>Αντέγραψες σύνδεσμο;</b><span>Πάτα «Επικόλληση» για να τον βάλεις σε μάρκα.</span></span>
    <button class="pill-btn" id="clipPaste">Επικόλληση</button><button class="x-btn" id="clipPX" aria-label="Κλείσιμο">${svg('x')}</button></div>`;
  const hide = () => { if ($('.paste-offer')) box.innerHTML = ''; };
  $('#clipPX').onclick = hide;
  $('#clipPaste').onclick = async () => {
    let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { }
    const u = urlIn(t);
    if (!u) { hide(); return toast('Δεν υπάρχει σύνδεσμος στο πρόχειρο', 2500); }
    clipUrl = u; drawClip();
  };
  setTimeout(hide, 12000);
}

/* ======================= Καθολική αναζήτηση ======================= */
/** Κανονικοποίηση με αντιστοίχιση θέσεων (για επισήμανση πάνω στο αρχικό κείμενο). */
function normMap(s) {
  let out = ''; const map = [];
  for (let i = 0; i < s.length; i++) { const n = norm(s[i]); for (let k = 0; k < n.length; k++) { out += n[k]; map.push(i); } }
  return { out, map };
}
const qTerms = q => [...new Set(norm(q).split(/\s+/).filter(t => t.length >= 1))];
function hl(text, terms) {
  text = String(text || '');
  if (!terms.length) return esc(text);
  const { out, map } = normMap(text), rs = [];
  for (const t of terms) { if (!t) continue; let i = out.indexOf(t); while (i >= 0 && rs.length < 50) { rs.push([map[i], map[i + t.length - 1] + 1]); i = out.indexOf(t, i + t.length); } }
  if (!rs.length) return esc(text);
  rs.sort((a, b) => a[0] - b[0]);
  const m = [];
  for (const r of rs) { if (m.length && r[0] <= m[m.length - 1][1]) m[m.length - 1][1] = Math.max(m[m.length - 1][1], r[1]); else m.push(r.slice()); }
  let h = '', p = 0;
  for (const [a, b] of m) { h += esc(text.slice(p, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>'; p = b; }
  return h + esc(text.slice(p));
}
function snippet(text, terms, len = 120) {
  text = String(text || '').replace(/\s+/g, ' ').trim();
  if (text.length <= len) return text;
  const { out, map } = normMap(text);
  let at = -1; for (const t of terms) { const i = out.indexOf(t); if (i >= 0 && (at < 0 || i < at)) at = i; }
  const o = at < 0 ? 0 : map[at], s = Math.max(0, o - 35);
  return (s ? '…' : '') + text.slice(s, s + len) + (s + len < text.length ? '…' : '');
}
const allIn = (hay, terms) => terms.every(t => hay.includes(t));
let searchData = null, expandCache = new Map(), expandT = 0, expandFor = '';
/** Ζωγραφίζει τα αποτελέσματα στο #results (καλείται από την αρχική όταν γράφεις). */
function drawSearch(qRaw, brands, items) {
  const box = $('#results'); if (!box) return;
  const terms = qTerms(qRaw);
  if (!terms.length) { box.innerHTML = ''; return; }
  searchData = { brands, items };
  const real = brands.filter(b => !isInbox(b)), bById = new Map(brands.map(b => [b.id, b]));
  const gB = real.filter(b => allIn(norm(b.name), terms));
  const shown = new Set();
  const gN = [], gL = [], gF = [];
  for (const b of real) if (b.notes && b.notes.trim() && allIn(norm(b.notes + ' ' + b.name), terms)) gN.push({ pin: true, b, text: b.notes });
  for (const it of items) {
    const b = bById.get(it.brandId); if (!b) continue;
    const hay = norm([it.note, it.title, it.url, b.name].join(' '));
    if (!allIn(hay, terms)) continue;
    shown.add(it.id);
    if (it.type === 'note') gN.push({ it, b, text: it.note });
    else if (it.type === 'link') gL.push({ it, b });
    else gF.push({ it, b });
  }
  const row = (icon, title, sub, attrs) => `<button class="sr" ${attrs}>${icon}<span class="srt"><b>${title}</b><span>${sub}</span></span></button>`;
  const grp = (name, list, fn, max = 25) => !list.length ? '' : `<div class="sgrp"><div class="sgh"><span>${name}</span><span>${list.length}</span></div>
    <div class="sgl">${list.slice(0, max).map(fn).join('')}${list.length > max ? `<div class="smore">και ${list.length - max} ακόμα…</div>` : ''}</div></div>`;
  const kindSub = (it, b) => `${esc(b.name)} · ${esc(KIND_GR[it.type] || '')} · ${esc(shortDay(it.date || it.created || Date.now()))}`;
  let html = '';
  html += grp('Μάρκες', gB, b => row(logoHtml(b, 'logo sm'), hl(b.name, terms), esc(isInbox(b) ? '' : 'Μάρκα'), `data-b="${b.id}"`));
  html += grp('Σημειώσεις', gN, r => row(`<span class="sic note">${svg(r.pin ? 'pin' : 'note')}</span>`, hl(snippet(r.text, terms), terms),
    r.pin ? `${esc(r.b.name)} · Σημείωση μάρκας` : kindSub(r.it, r.b), r.pin ? `data-b="${r.b.id}" data-f="note"` : `data-i="${r.it.id}" data-b="${r.b.id}"`));
  html += grp('Σύνδεσμοι', gL, r => row(`<span class="sic link">${svg('link')}</span>`, hl(r.it.title || String(r.it.url || '').replace(/^https?:\/\/(www\.)?/, ''), terms),
    `${esc(r.b.name)} · ${hl(hostOf(r.it.url) || 'Σύνδεσμος', terms)}${r.it.title && allIn(norm(r.it.url || ''), terms.slice(0, 1)) ? ' · ' + hl(snippet(r.it.url, terms, 50), terms) : ''}`, `data-i="${r.it.id}" data-b="${r.b.id}"`));
  html += grp('Αρχεία', gF, r => row(r.it.thumb ? `<span class="sth"><img src="${blobUrl(r.it.thumb)}" alt=""></span>` : `<span class="sic">${svg(r.it.type === 'audio' ? 'mic' : r.it.type === 'video' ? 'videocam' : 'photo')}</span>`,
    hl(snippet(r.it.note || '', terms, 90) || KIND_GR[r.it.type], terms), kindSub(r.it, r.b), `data-i="${r.it.id}" data-b="${r.b.id}"`));
  const none = !gB.length && !gN.length && !gL.length && !gF.length;
  html = (none ? `<div class="empty small">Δεν βρέθηκε τίποτα για «${esc(qRaw.trim())}».</div>` : html) + '<div id="aiRes"></div>';
  box.innerHTML = html;
  // AI «με νόημα» (debounce 600 ms)
  clearTimeout(expandT);
  const key = norm(qRaw.trim());
  if (key.length >= 3 && AI.ok()) {
    const hit = expandCache.get(key);
    if (hit) paintExpand(hit, terms, shown);
    else { $('#aiRes').innerHTML = '<div class="ai-wait"><span class="aib">✨ AI</span> ψάχνω και με νόημα…</div>'; expandT = setTimeout(() => runExpand(key, terms, shown), 600); }
  }
}
async function runExpand(key, terms, shown) {
  expandFor = key;
  let r = null;
  try { r = await AI.call({ action: 'expand', query: key, brands: await AI.brandNames() }, 15000); } catch (e) { r = null; }
  if (expandFor !== key || norm(searchText.trim()) !== key) return;
  if (!r) { const a = $('#aiRes'); if (a) a.innerHTML = ''; return; } // σιωπηλή εφεδρεία: μένουν τα κανονικά αποτελέσματα
  expandCache.set(key, r);
  paintExpand(r, terms, shown);
}
function paintExpand(r, terms, shown) {
  const box = $('#aiRes'); if (!box || !searchData) return;
  const ex = (r.terms || []).map(t => norm(t)).filter(t => t.length >= 2 && !terms.includes(t));
  const bById = new Map(searchData.brands.map(b => [b.id, b]));
  const brandHit = r.brand ? matchBrandName(r.brand, searchData.brands) : null;
  const out = [];
  for (const it of searchData.items) {
    if (shown.has(it.id)) continue;
    const b = bById.get(it.brandId); if (!b) continue;
    const hay = norm([it.note, it.title, it.url].join(' '));
    const hits = ex.filter(t => hay.includes(t));
    if (hits.length || (brandHit && brandHit.id === b.id && out.length < 6)) out.push({ it, b, hits, sc: hits.length * 2 + (brandHit && brandHit.id === b.id ? 1 : 0) });
  }
  out.sort((a, b) => b.sc - a.sc);
  if (!out.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="sgrp ai"><div class="sgh"><span><span class="aib">✨ AI</span> Σχετικά με νόημα</span><span>${out.length}</span></div>
    <div class="sgl">${out.slice(0, 15).map(({ it, b, hits }) => `<button class="sr" data-i="${it.id}" data-b="${b.id}"><span class="sic ${it.type}">${svg(it.type === 'link' ? 'link' : it.type === 'note' ? 'note' : 'photo')}</span>
      <span class="srt"><b>${hl(snippet(it.type === 'link' ? (it.title || it.url) : it.note || KIND_GR[it.type], hits, 100), hits)}</b><span>${esc(b.name)} · ${esc(hits.slice(0, 3).join(', ') || 'ίδια μάρκα')}</span></span></button>`).join('')}</div></div>`;
}
async function openFromSearch(btn) {
  const bid = +btn.dataset.b, iid = btn.dataset.i ? +btn.dataset.i : null, f = btn.dataset.f;
  const b = await DB.get('brands', bid); if (!b) return;
  if (isInbox(b)) { go({ view: 'inbox' }); return; }
  if (f) brandFilter = { id: bid, f };
  if (route.view === 'home') homeScroll = window.scrollY;
  route = { view: 'brand', id: bid }; navDir = 'fwd'; history.pushState(route, '');
  await render();
  if (iid == null) return;
  const items = (await DB.byBrand(bid)).filter(notPending).sort((x, y) => y.id - x.id);
  const it = items.find(x => x.id === iid);
  if (it) openItem(it, items, b);
}

/* ======================= Αρχική: πρόσθετα ======================= */
function homeExtras({ brands, items }) {
  const ib = $('#inboxBar'); if (ib) ib.onclick = () => go({ view: 'inbox' });
  const tb = $('#tiltOn');
  if (tb) tb.onclick = async () => { localStorage.setItem('tiltAsked', '1'); const ok = await TiltFX.request(false); if (ok) toast('Κίνηση με κλίση: ενεργή'); const x = $('#tiltBanner'); if (x) x.remove(); };
  const tx = $('#tiltX'); if (tx) tx.onclick = () => { localStorage.setItem('tiltAsked', '1'); const x = $('#tiltBanner'); if (x) x.remove(); };
  const ask = $('#askBtn'); if (ask) ask.onclick = () => openAssistant();
  const grid = $('#grid');
  grid.onclick = e => { const c = e.target.closest('.brand-cell'); if (c) flipOpen(c, +c.dataset.id); };
  const res = $('#results');
  if (res) res.onclick = e => { const b = e.target.closest('.sr'); if (b) openFromSearch(b); };
  const hero = $('#hero');
  if (hero) hero.onclick = e => {
    const c = e.target.closest('.fav');
    if (c) return spinOpen(c, +c.dataset.id);
    const r = $('#sphere').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (sphere) sphere.ripple(x, y);
    // πάτημα στη σφαίρα (κέντρο) → «Ρώτα το αρχείο»
    if (Math.hypot(x - r.width / 2, y - r.height / 2) < Math.min(r.width, r.height) * .45) setTimeout(() => openAssistant(), 160);
  };
}

/* ======================= «Ρώτα το αρχείο» — φωνητικός βοηθός ======================= */
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const Asst = { history: [], el: null, orb: null, rec: null, state: 'idle', speak: localStorage.getItem('asstMute') !== '1', pending: null };

/** Πλαίσιο για το AI: τα πιο σχετικά στοιχεία πρώτα (~50.000 χαρακτήρες). */
async function buildContext(q, limit = 50000) {
  const brands = await DB.all('brands'), items = (await DB.all('items')).filter(notPending);
  const terms = qTerms(q).filter(t => t.length >= 2);
  const byB = new Map(brands.map(b => [b.id, { b, lines: [], score: 0, recent: 0 }]));
  const kindTag = { note: 'σημείωση', link: 'σύνδεσμος', photo: 'φωτογραφία', video: 'βίντεο', audio: 'ηχητικό' };
  for (const it of items) {
    const g = byB.get(it.brandId); if (!g) continue;
    let text = it.type === 'link' ? `${it.title || ''} ${it.url || ''}` : (it.note || '');
    text = text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const hay = norm(text);
    const sc = terms.reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0);
    g.score += sc * 3; g.recent = Math.max(g.recent, it.updated || it.created || 0);
    g.lines.push({ sc, s: `- [${kindTag[it.type] || it.type} ${shortDate(it.date || it.created || Date.now())}] ${text.slice(0, 1500)}` });
  }
  for (const g of byB.values()) {
    const n = norm(g.b.name);
    if (terms.some(t => n.includes(t) || t.includes(n))) g.score += 10;
    if (g.b.notes && g.b.notes.trim()) { const hay = norm(g.b.notes); g.score += terms.reduce((s, t) => s + (hay.includes(t) ? 3 : 0), 0); g.lines.unshift({ sc: 99, s: `- [σημείωση μάρκας] ${g.b.notes.replace(/\s+/g, ' ').trim().slice(0, 3000)}` }); }
  }
  const groups = [...byB.values()].filter(g => g.lines.length).sort((a, b) => b.score - a.score || b.recent - a.recent);
  let out = '', used = [];
  for (const g of groups) {
    g.lines.sort((a, b) => b.sc - a.sc);
    let block = `## ${g.b.name}${isInbox(g.b) ? ' (αταξινόμητα)' : ''}\n`;
    for (const l of g.lines) { if (out.length + block.length + l.s.length > limit) break; block += l.s + '\n'; }
    if (out.length + block.length > limit) break;
    out += block + '\n'; used.push(g.b.name);
  }
  return { context: out, used };
}
async function inboxSummary() {
  const its = await inboxItems();
  if (!its.length) return '0 στοιχεία';
  return `${its.length} στοιχεία: ` + its.slice(0, 10).map(it => `${KIND_GR[it.type]} «${inboxTitle(it).slice(0, 60)}»`).join('; ');
}

function openAssistant() {
  if (Asst.el) return;
  if (sphere) sphere.pause();
  const el = document.createElement('div');
  el.className = 'asst';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Ρώτα το αρχείο');
  el.innerHTML = `<div class="asst-top"><button class="nav-icon" id="asX" aria-label="Κλείσιμο">${svg('x')}</button>
      <div class="asst-title">Ρώτα το αρχείο</div>
      <button class="nav-icon" id="asSpk" aria-label="Ομιλία">${svg(Asst.speak ? 'speaker' : 'mute')}</button></div>
    <div class="asst-orb" id="asOrb"><canvas id="asCv" aria-hidden="true"></canvas></div>
    <div class="asst-state" id="asState">${AI.ok() ? 'Ρώτα με για ό,τι έχεις στο αρχείο' : 'Χωρίς AI: θα ψάξω τοπικά (για AI συνδέσου στον συγχρονισμό)'}</div>
    <div class="asst-log" id="asLog">${Asst.history.length ? '' : `<div class="asst-tips">
      <button class="tip">Τι τσιπ έχει το Corolla;</button><button class="tip">Πόσα έχω στα Εισερχόμενα;</button><button class="tip">Άνοιξε τη Toyota</button></div>`}</div>
    <form class="asst-in" id="asForm"><input id="asQ" type="text" placeholder="Γράψε ή πάτα το μικρόφωνο…" autocomplete="off" enterkeyhint="send">
      ${SpeechRec ? `<button type="button" class="as-mic" id="asMic" aria-label="Μικρόφωνο">${svg('mic')}</button>` : ''}
      <button type="submit" class="as-send" aria-label="Αποστολή">${svg('send')}</button></form>`;
  document.body.appendChild(el);
  Asst.el = el;
  requestAnimationFrame(() => el.classList.add('open'));
  try { Asst.orb = SphereBG.start($('#asCv'), { cx: .5, cy: .5, r: .34, flows: false, transparent: true }); } catch (e) { Asst.orb = null; }
  for (const h of Asst.history) addBubble(h.role, h.content);
  $('#asX').onclick = closeAssistant;
  $('#asSpk').onclick = () => { Asst.speak = !Asst.speak; localStorage.setItem('asstMute', Asst.speak ? '0' : '1'); $('#asSpk').innerHTML = svg(Asst.speak ? 'speaker' : 'mute'); if (!Asst.speak && window.speechSynthesis) speechSynthesis.cancel(); };
  $('#asForm').onsubmit = e => { e.preventDefault(); const q = $('#asQ').value.trim(); if (q) { $('#asQ').value = ''; askAssistant(q); } };
  if ($('#asMic')) $('#asMic').onclick = () => listen();
  $('#asOrb').onclick = () => (SpeechRec ? listen() : $('#asQ').focus());
  $('#asLog').addEventListener('click', e => { const t = e.target.closest('.tip'); if (t) askAssistant(t.textContent); });
}
function closeAssistant() {
  const el = Asst.el; if (!el) return;
  Asst.el = null;
  if (Asst.rec) try { Asst.rec.abort(); } catch (e) { }
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (Asst.orb) Asst.orb.stop(); Asst.orb = null;
  el.classList.remove('open'); el.classList.add('closing');
  setTimeout(() => el.remove(), 260);
  if (sphere) sphere.resume();
}
function setAsstState(s, text) {
  Asst.state = s;
  const o = $('#asOrb'); if (o) o.className = 'asst-orb ' + s;
  const t = $('#asState'); if (t && text != null) t.textContent = text;
  if (Asst.orb && (s === 'thinking' || s === 'listening')) Asst.orb.wave();
}
function addBubble(role, text, extra = '') {
  const log = $('#asLog'); if (!log) return null;
  const tip = $('.asst-tips', log); if (tip) tip.remove();
  const d = document.createElement('div');
  d.className = 'bub ' + (role === 'user' ? 'me' : 'ai');
  d.innerHTML = `<div class="bt">${esc(text)}</div>${extra}`;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
  return d;
}
function listen() {
  if (!SpeechRec) return;
  if (Asst.state === 'listening' && Asst.rec) { try { Asst.rec.stop(); } catch (e) { } return; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  let rec;
  try { rec = new SpeechRec(); } catch (e) { return toast('Η αναγνώριση φωνής δεν είναι διαθέσιμη'); }
  rec.lang = 'el-GR'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
  let final = '';
  rec.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) final += r[0].transcript; else interim += r[0].transcript; }
    const q = $('#asQ'); if (q) q.value = (final + interim).trim();
  };
  rec.onerror = e => { setAsstState('idle', e.error === 'not-allowed' ? 'Δεν δόθηκε άδεια μικροφώνου' : 'Δεν άκουσα καλά — ξαναδοκίμασε'); };
  rec.onend = () => {
    Asst.rec = null;
    const q = (final || ($('#asQ') ? $('#asQ').value : '')).trim();
    if (Asst.state === 'listening') setAsstState('idle', '');
    if (q && Asst.el) { $('#asQ').value = ''; askAssistant(q); }
  };
  Asst.rec = rec;
  setAsstState('listening', 'Σε ακούω…');
  try { rec.start(); } catch (e) { setAsstState('idle', 'Το μικρόφωνο δεν ξεκίνησε'); }
}
function say(text) {
  setAsstState('idle', '');
  if (!Asst.speak || !window.speechSynthesis || !text) return setAsstState('idle', '');
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).slice(0, 600));
    u.lang = 'el-GR';
    const v = speechSynthesis.getVoices().find(x => /^el/i.test(x.lang)); if (v) u.voice = v;
    u.onstart = () => setAsstState('speaking', 'Μιλάω…');
    u.onend = u.onerror = () => { if (Asst.state === 'speaking') setAsstState('idle', ''); };
    speechSynthesis.speak(u);
  } catch (e) { setAsstState('idle', ''); }
}
async function askAssistant(q) {
  if (!Asst.el || Asst.state === 'thinking') return;
  addBubble('user', q);
  Asst.history.push({ role: 'user', content: q });
  setAsstState('thinking', 'Σκέφτομαι…');
  const prev = Asst.history.slice(-3).map(h => h.content).join(' ');
  let res = null;
  if (AI.ok()) {
    try {
      const { context } = await buildContext(prev + ' ' + q);
      try {
        res = await AI.call({ action: 'assistant', messages: Asst.history.slice(-6), context, inbox: await inboxSummary(), brands: await AI.brandNames() }, 40000);
      } catch (e) {
        const j = await AI.call({ action: 'ask', question: q, context: context + '\n\nΕισερχόμενα: ' + await inboxSummary() }, 40000);
        res = { say: (j.answer || '').split(/(?<=[.;!])\s/)[0], show: j.answer, action: { type: 'none' }, sources: [] };
      }
    } catch (e) { res = null; }
  }
  if (!Asst.el) return;
  if (!res) res = await localAnswer(q);
  const text = (res.show || res.say || '').trim() || '—';
  Asst.history.push({ role: 'assistant', content: res.say || text });
  if (Asst.history.length > 12) Asst.history = Asst.history.slice(-12);
  const brands = await DB.all('brands');
  const src = (res.sources || []).map(n => matchBrandName(n, brands)).filter(Boolean).slice(0, 4);
  const act = res.action && res.action.type && res.action.type !== 'none' ? res.action : null;
  let extra = src.length ? `<div class="srcs">${src.map(b => `<button class="src" data-b="${b.id}">${esc(b.name)}</button>`).join('')}</div>` : '';
  if (res.local) extra += `<div class="note-local">Τοπική αναζήτηση${AI.ok() ? ' (το AI δεν απάντησε)' : ' · χωρίς AI'}</div>`;
  const bub = addBubble('assistant', text, extra);
  if (bub) bub.addEventListener('click', e => { const s = e.target.closest('.src'); if (s) { closeAssistant(); go({ view: 'brand', id: +s.dataset.b }); } });
  say(res.say || text);
  if (act) handleAction(act, bub, brands);
}
async function localAnswer(q) {
  const items = (await DB.all('items')).filter(notPending), brands = await DB.all('brands');
  const terms = qTerms(q).filter(t => t.length >= 3);
  const bById = new Map(brands.map(b => [b.id, b]));
  const hits = [];
  for (const it of items) {
    const b = bById.get(it.brandId); if (!b) continue;
    const hay = norm([it.note, it.title, it.url, b.name].join(' '));
    const sc = terms.reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0);
    if (sc) hits.push({ it, b, sc });
  }
  hits.sort((a, b) => b.sc - a.sc);
  if (!hits.length) return { say: 'Δεν βρήκα κάτι σχετικό στο αρχείο.', local: true, sources: [] };
  const top = hits.slice(0, 3);
  return {
    say: `Βρήκα ${hits.length} σχετικά. Το πρώτο είναι στη μάρκα ${top[0].b.name}.`,
    show: `Βρήκα ${hits.length} σχετικά:\n` + top.map(h => `• ${h.b.name}: ${(h.it.type === 'link' ? h.it.title || h.it.url : h.it.note || '').replace(/\s+/g, ' ').slice(0, 140)}`).join('\n'),
    sources: [...new Set(top.map(h => h.b.name))], local: true,
  };
}
function confirmRow(bub, label, onYes) {
  if (!bub) return;
  const d = document.createElement('div'); d.className = 'acts';
  d.innerHTML = `<button class="a-no">Όχι</button><button class="a-yes">${esc(label)}</button>`;
  bub.appendChild(d);
  d.querySelector('.a-no').onclick = () => { d.remove(); addBubble('assistant', 'Εντάξει, δεν έγινε τίποτα.'); };
  d.querySelector('.a-yes').onclick = async () => { d.remove(); await onYes(); };
  const log = $('#asLog'); if (log) log.scrollTop = log.scrollHeight;
}
async function handleAction(a, bub, brands) {
  const real = brands.filter(b => !isInbox(b));
  const b = a.brand ? matchBrandName(a.brand, real) : null;
  const later = fn => setTimeout(() => { closeAssistant(); fn(); }, 900);
  switch (a.type) {
    case 'open_brand': if (b) later(() => go({ view: 'brand', id: b.id })); break;
    case 'open_filter': if (b) later(() => { brandFilter = { id: b.id, f: ['photo', 'video', 'link', 'audio', 'note'].includes(a.filter) ? a.filter : 'all' }; go({ view: 'brand', id: b.id }); }); break;
    case 'search': if (a.query) later(() => { searchText = String(a.query); if (route.view !== 'home') go({ view: 'home' }); else render(); }); break;
    case 'add_note': {
      const text = String(a.text || '').trim(); if (!text || !a.brand) break;
      confirmRow(bub, b ? `Γράψ' το στη ${b.name}` : `Νέα μάρκα «${a.brand}» και σημείωση`, async () => {
        const id = b ? b.id : await DB.put('brands', { name: String(a.brand).trim(), notes: '', logo: null, color: null, created: Date.now() });
        const now = Date.now();
        await DB.put('items', { brandId: id, type: 'note', note: text, file: null, mime: null, url: null, title: null, duration: 0, thumb: null, created: now, date: now });
        addBubble('assistant', 'Η σημείωση γράφτηκε.'); say('Έγινε.'); render();
      });
      break;
    }
    case 'move_inbox': {
      const its = await inboxItems(); if (!its.length || !b) break;
      confirmRow(bub, `Μετακίνηση στη ${b.name}`, async () => {
        const cur = await DB.get('items', its[0].id); if (!cur) return;
        cur.brandId = b.id; await DB.put('items', cur);
        addBubble('assistant', `Μετακινήθηκε στη μάρκα ${b.name}.`); say('Έγινε.'); render();
      });
      break;
    }
  }
}

/* ======================= Άμεσος συγχρονισμός: Supabase Realtime (Phoenix v1) ======================= */
const RT = {
  ws: null, wanted: false, attempt: 0, ref: 0, joinRef: '', noFilter: false, hb: 0, rtok: 0, pull: 0, rc: 0,
  status: 'Ανενεργός', gotEvent: false, events: 0,
  topic: 'realtime:immobilizer-sync',
  start() {
    if (!Sync.configured() || !Sync.loggedIn()) { this.status = 'Ανενεργός (χωρίς σύνδεση λογαριασμού)'; return; }
    if (this.wanted || document.hidden || !window.WebSocket) return;
    this.wanted = true; this.attempt = 0; clearTimeout(this.rc);
    this.connect();
  },
  stop(why) {
    this.wanted = false;
    clearTimeout(this.rc); clearInterval(this.hb); clearInterval(this.rtok); clearTimeout(this.pull);
    const w = this.ws; this.ws = null;
    if (w) try { w.onclose = null; w.close(1000, 'background'); } catch (e) { }
    this.status = why || 'Σε παύση (η εφαρμογή στο παρασκήνιο)';
  },
  send(topic, event, payload, withJoin = true) {
    const w = this.ws; if (!w || w.readyState !== 1) return false;
    const o = { topic, event, payload, ref: String(++this.ref) };
    if (withJoin && this.joinRef) o.join_ref = this.joinRef;
    try { w.send(JSON.stringify(o)); return true; } catch (e) { return false; }
  },
  async connect() {
    let tok;
    try { tok = await Sync.token(); } catch (e) { this.status = 'Σφάλμα σύνδεσης λογαριασμού — ξαναδοκιμάζει'; return this.retry(); }
    if (!this.wanted) return;
    const url = SB_URL.replace(/^https:/, 'wss:') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB_KEY) + '&vsn=1.0.0';
    this.status = 'Σύνδεση…';
    let w;
    try { w = new WebSocket(url); } catch (e) { return this.retry(); }
    this.ws = w;
    w.onopen = () => {
      if (this.ws !== w) return;
      this.join(tok);
      clearInterval(this.hb); this.hb = setInterval(() => this.send('phoenix', 'heartbeat', {}, false), 25000);
      clearInterval(this.rtok); this.rtok = setInterval(async () => { try { this.send(this.topic, 'access_token', { access_token: await Sync.token() }); } catch (e) { } }, 20 * 60000);
    };
    w.onmessage = ev => { if (this.ws === w) this.onMsg(ev.data); };
    w.onerror = () => { };
    w.onclose = () => { if (this.ws !== w) return; this.ws = null; clearInterval(this.hb); clearInterval(this.rtok); if (this.wanted) { this.status = 'Αποσυνδέθηκε — ξανασυνδέεται'; this.retry(); } };
  },
  join(tok) {
    const me = Sync.s.user || '';
    const changes = ['brands', 'items'].map(t => {
      const c = { event: '*', schema: 'public', table: t };
      if (!this.noFilter && me) c.filter = 'owner=eq.' + me;
      return c;
    });
    this.joinRef = String(++this.ref);
    const o = { topic: this.topic, event: 'phx_join', ref: this.joinRef, join_ref: this.joinRef,
      payload: { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: changes }, access_token: tok } };
    try { this.ws.send(JSON.stringify(o)); } catch (e) { }
  },
  onMsg(data) {
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    const ev = m.event, p = m.payload || {};
    if (ev === 'phx_reply' && m.ref === this.joinRef) {
      if (p.status === 'ok') { this.attempt = 0; this.status = 'Συνδεδεμένος' + (this.noFilter ? ' (χωρίς φίλτρο)' : ''); }
      else this.filterRetry();
    } else if (ev === 'system' && p.status === 'error') this.filterRetry();
    else if (ev === 'postgres_changes') this.onChange();
    else if (ev === 'phx_error' || ev === 'phx_close') { if (this.ws) try { this.ws.close(); } catch (e) { } }
  },
  /** Ο server απέρριψε το φίλτρο owner (π.χ. άλλο όνομα στήλης): ξανά χωρίς φίλτρο — το RLS κρατάει μόνο τα δικά μας. */
  filterRetry() {
    if (this.noFilter) { this.status = 'Σφάλμα καναλιού — ισχύει ο περιοδικός συγχρονισμός'; return; }
    this.noFilter = true;
    const w = this.ws; this.ws = null; if (w) try { w.onclose = null; w.close(); } catch (e) { }
    this.connect();
  },
  retry() {
    if (!this.wanted) return;
    const d = [1000, 2000, 5000, 10000, 30000, 60000][Math.min(this.attempt, 5)];
    this.attempt++;
    clearTimeout(this.rc); this.rc = setTimeout(() => this.wanted && this.connect(), d);
  },
  /** Αλλαγή στο cloud → συγχρονισμός σε 300 ms (μαζεύει πολλές αλλαγές μαζί) → οι παλμοί φεύγουν μέσα σε ~1″. */
  onChange() {
    this.gotEvent = true; this.events++;
    clearTimeout(this.pull);
    this.pull = setTimeout(() => Sync.now(), 300);
  },
};
document.addEventListener('visibilitychange', () => { if (document.hidden) RT.stop(); else RT.start(); });
window.addEventListener('online', () => RT.start());
window.addEventListener('offline', () => RT.stop('Εκτός σύνδεσης'));

/* για δοκιμές */
Object.assign(window.__immoDebug, { tilt: TiltFX, rt: RT, ai: AI, suggestLocal, buildContext, openAssistant, closeAssistant, softDelete, pendingDel, flipOpen });
