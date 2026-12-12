/* Immobilizer (iPhone) — μεταφορά από το Android 4.9.x:
   • «Aftermarket»: ζωντανή κόκκινο-πορτοκαλί σφαίρα στην αρχική → λίστα μαρκών (κάρτες «B») → πίνακας ανά μάρκα
     (Μοντέλο | Έτος | Κωδικός | Σημειώσεις), νέα/επεξεργασία/διαγραφή γραμμής, φωτογραφία σελίδας τετραδίου → AI «notebook»
     (~2000px JPEG, σε 3 λωρίδες αν η ολόκληρη σελίδα δεν δώσει γραμμές) → έλεγχος με κουτάκια → αποθήκευση.
     Ίδιο μοντέλο δεδομένων με το Android: items με section='aftermarket', meta (JSON), kind note/photo.
   • Εργαλείο VIN: φωτογραφία ή πληκτρολόγηση → αποκωδικοποίηση χωρίς ίντερνετ (Vin.kt / VinModels.kt) + AI «ask». */
'use strict';
ICONS.scan = 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13.5 8v8M17 8v8';
ICONS.check = 'M5 12.5l4.5 4.5L19 7.5';

/* ======================= Ζωντανή σφαίρα «Aftermarket» (ακριβής μεταφορά του o.html) ======================= */
function amOrbStart(canvas) {
  const ctx = canvas.getContext('2d'), DPR = Math.min(window.devicePixelRatio || 1, 2);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CW = 130, CH = 120, OX = 65, OY = 60, k = 23 / 52, cx = 150, cy = 140, R = 52;
  canvas.width = CW * DPR; canvas.height = CH * DPR;
  const N = [];
  for (let i = 0; i < 90; i++) { const t = Math.acos(1 - 2 * (i + .5) / 90), f = Math.PI * (1 + Math.sqrt(5)) * i; N.push([Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]); }
  const L = [];
  N.forEach((a, i) => { N.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j]).sort((u, v) => u[0] - v[0]).slice(1, 4).forEach(([, j]) => { if (i < j) L.push([i, j]); }); });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ORB = []; for (let i = 0; i < 26; i++) ORB.push([rnd() * 6.28, .9 + rnd() * .9, R * (1.35 + rnd() * .45), rnd() < .5 ? .45 : -.35]);
  const S = [], P = N.map(() => [0, 0, 0]);
  let raf = 0, last = 0, stopped = false, visible = true, io = null;
  const t0 = performance.now();
  function frame(T) {
    const x = ctx;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, canvas.width, canvas.height);
    x.setTransform(DPR * k, 0, 0, DPR * k, DPR * (OX - cx * k), DPR * (OY - cy * k));
    x.globalCompositeOperation = 'lighter';
    const beat = Math.pow(Math.max(0, Math.sin(T * 5.2)), 6) + .6 * Math.pow(Math.max(0, Math.sin(T * 5.2 - .9)), 8);
    const br = 1 + .06 * Math.sin(T * 1.7) + .05 * beat, r = R * br;
    // κορώνα
    let g = x.createRadialGradient(cx, cy, r * .3, cx, cy, r * 2.3);
    g.addColorStop(0, `rgba(255,90,30,${.35 + .25 * beat})`); g.addColorStop(.45, 'rgba(255,50,15,.12)'); g.addColorStop(1, 'rgba(255,40,10,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.3, 0, 7); x.fill();
    // περιστροφή
    const ay = T * .9, ax = .35 + .15 * Math.sin(T * .6), ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    for (let i = 0; i < 90; i++) {
      const [a, b, d] = N[i], X = a * ca + d * sa; let Z = -a * sa + d * ca; const Y = b * cb - Z * sb; Z = b * sb + Z * cb;
      P[i][0] = cx + X * r; P[i][1] = cy + Y * r; P[i][2] = Z;
    }
    x.lineWidth = .9;
    for (const [i, j] of L) {
      const z = (P[i][2] + P[j][2]) / 2, fl = .5 + .5 * Math.sin(T * 9 + i * 1.7);
      x.strokeStyle = `rgba(255,${120 + z * 40 | 0},70,${(.18 + .3 * (z + 1) / 2) * (.7 + .3 * fl)})`;
      x.beginPath(); x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); x.stroke();
    }
    // ηλεκτρικά τόξα
    x.strokeStyle = 'rgba(255,230,200,.8)'; x.lineWidth = 1.2;
    for (let q = 0; q < 3; q++) {
      const i = (Math.floor(T * 7) + q * 29) % 90, j = (i + 37 + q * 11) % 90;
      if (P[i][2] > 0 && P[j][2] > 0) {
        x.beginPath(); x.moveTo(P[i][0], P[i][1]);
        for (let s = 1; s < 6; s++) { const u = s / 6; x.lineTo(P[i][0] + (P[j][0] - P[i][0]) * u + Math.sin(T * 40 + s * 3 + q) * 5, P[i][1] + (P[j][1] - P[i][1]) * u + Math.cos(T * 37 + s * 2 + q) * 5); }
        x.lineTo(P[j][0], P[j][1]); x.stroke();
      }
    }
    P.forEach((p, i) => { const z = (p[2] + 1) / 2, tw = .6 + .4 * Math.sin(T * 6 + i * 2.3); x.fillStyle = `rgba(255,${170 + z * 70 | 0},${110 + z * 60 | 0},${(.35 + .65 * z) * tw})`; x.beginPath(); x.arc(p[0], p[1], .8 + z * 1.8, 0, 7); x.fill(); });
    // σωματίδια σε τροχιές με ουρά
    for (const [ph, sp, rad, tilt] of ORB) for (let t = 0; t < 8; t++) {
      const a = ph + T * sp - t * .05, X = Math.cos(a) * rad, Z = Math.sin(a) * rad, Y = Z * tilt;
      x.fillStyle = `rgba(255,${150 + t * 8},90,${.55 * (1 - t / 8)})`; x.beginPath(); x.arc(cx + X, cy + Y, 1.6 * (1 - t / 9), 0, 7); x.fill();
    }
    // σπίθες
    if (!reduce) {
      if (S.length < 40 && rnd() < .6) { const a = rnd() * 6.28; S.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a) * (20 + rnd() * 40), Math.sin(a) * (20 + rnd() * 40), 1]); }
      for (const s of S) { s[0] += s[2] / 30; s[1] += s[3] / 30; s[4] -= .035; x.fillStyle = `rgba(255,${160 + rnd() * 60 | 0},90,${Math.max(0, s[4])})`; x.beginPath(); x.arc(s[0], s[1], 1.3, 0, 7); x.fill(); }
      for (let i = S.length - 1; i >= 0; i--) if (S[i][4] <= 0) S.splice(i, 1);
    }
    // πυρήνας
    const cr = r * (.42 + .18 * beat);
    g = x.createRadialGradient(cx, cy, 0, cx, cy, cr);
    g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,220,180,.95)'); g.addColorStop(.6, 'rgba(255,110,50,.6)'); g.addColorStop(1, 'rgba(255,50,15,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, cr, 0, 7); x.fill();
    // κύμα σε κάθε χτύπο
    const ph = (T * 5.2 / (2 * Math.PI)) % 1;
    if (ph < .35) { x.strokeStyle = `rgba(255,120,60,${.5 * (1 - ph / .35)})`; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r * (1 + ph * 2.2), 0, 7); x.stroke(); }
    x.globalCompositeOperation = 'source-over';
  }
  function loop(now) {
    if (stopped) return;
    if (!canvas.isConnected) return stop();
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return; last = now;
    frame(Math.max(0, (now - t0) / 1000));
  }
  const active = () => !stopped && visible && !document.hidden;
  function run() { cancelAnimationFrame(raf); raf = 0; if (!active()) return; if (reduce) frame(1.2); else raf = requestAnimationFrame(loop); }
  function onVis() { run(); }
  function stop() { if (stopped) return; stopped = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); if (io) io.disconnect(); }
  document.addEventListener('visibilitychange', onVis);
  if ('IntersectionObserver' in window) { io = new IntersectionObserver(en => { visible = en[en.length - 1].isIntersecting; run(); }); io.observe(canvas); }
  run();
  return { stop, get running() { return !!raf; } };
}
let amOrb = null;
function stopAmOrb() { if (amOrb) { amOrb.stop(); amOrb = null; } }
function amOrbHtml() {
  return `<button class="am-orb" id="amOrb" aria-label="Aftermarket"><canvas aria-hidden="true"></canvas><span class="lbl">Aftermarket</span></button>`;
}
function amOrbBind() {
  const b = $('#amOrb');
  if (!b) return;
  stopAmOrb();
  try { amOrb = amOrbStart($('canvas', b)); } catch (e) { amOrb = null; }
  b.onclick = () => go({ view: 'am' });
  const v = $('#vinBtn');
  if (v) v.onclick = () => vinTool();
}

/* ======================= Δεδομένα Aftermarket ======================= */
const AM_TINT = '255,106,58';
const amS = v => v == null ? '' : String(v).trim();
const TYPE_GR = { flip: 'Flip', smart: 'Smart', standard: 'Κανονικό', 'κανονικό': 'Κανονικό', blade: 'Λάμα', 'λάμα': 'Λάμα' };
const typeLabel = t => TYPE_GR[String(t || '').toLowerCase()] || t;
function amMeta(it) { const m = it && it.meta; if (!m) return {}; if (typeof m === 'string') { try { return JSON.parse(m) || {}; } catch (e) { return {}; } } return m; }
function amClean(m) { const o = {}; for (const [k, v] of Object.entries(m)) { if (v == null) continue; if (typeof v === 'number') o[k] = v; else if (String(v).trim()) o[k] = String(v).trim(); } return o; }
/** Σύνοψη για το note (τη βλέπουν και οι παλιές εφαρμογές) — όπως AmMeta.summary(). */
function amSummary(m) {
  const p = ['Aftermarket'], j = (...a) => a.map(amS).filter(Boolean).join(' ');
  if (j(m.car_model, m.years)) p.push(j(m.car_model, m.years));
  if (j(m.maker, m.model)) p.push(j(m.maker, m.model));
  if (m.ref) p.push(m.ref);
  if (m.buttons != null) p.push(m.buttons === 1 ? '1 κουμπί' : `${m.buttons} κουμπιά`);
  if (m.type) p.push(typeLabel(m.type));
  if (m.freq != null) p.push(`${m.freq}MHz`);
  if (m.modulation) p.push(m.modulation);
  if (m.chip) p.push('τσιπ ' + m.chip);
  if (m.blade) p.push('λάμα ' + m.blade);
  if (m.models) p.push(m.models);
  if (m.price) p.push(m.price);
  let s = p.join(' · ');
  if (amS(m.notes)) s += '\n' + amS(m.notes);
  return s;
}
/** Η στήλη «Σημειώσεις» — όπως AmMeta.notesLine(). */
function amNotesLine(m) {
  return [m.notes, m.modulation, m.freq != null ? `${m.freq}MHz` : '', [m.maker, m.model].map(amS).filter(Boolean).join(' '),
    m.buttons != null ? (m.buttons === 1 ? '1 κουμπί' : `${m.buttons} κουμπιά`) : '', m.type ? typeLabel(m.type) : '',
    m.chip ? 'τσιπ ' + m.chip : '', m.blade ? 'λάμα ' + m.blade : '', m.models, m.price, m.stock, m.fcc_id].map(amS).filter(Boolean).join(' · ');
}
/** Μετά από επεξεργασία στον πίνακα: όλα τα «υπόλοιπα» πάνε στο notes (όπως withTableEdit). */
function amTableEdit(m, model, years, ref, notes) {
  const o = Object.assign({}, m, { car_model: model, years, ref, notes });
  for (const k of ['modulation', 'freq', 'maker', 'model', 'buttons', 'type', 'chip', 'blade', 'models', 'price', 'stock', 'fcc_id']) delete o[k];
  return amClean(o);
}
function amGroupKey(m) {
  if (amS(m.car_model)) return amS(m.car_model);
  const w = amS(m.models).split(/[\s,;/]+/).find(x => x && !/^\d/.test(x));
  return w || 'Γενικά';
}
const amModelCell = m => amS(m.car_model) || (amGroupKey(m) === 'Γενικά' ? '' : amGroupKey(m));
const amYearStart = m => { const y = String(amS(m.years) || amS(m.models)).match(/(19|20)\d\d/); return y ? +y[0] : 0; };
function amSort(list) {
  const col = new Intl.Collator('el');
  return list.sort((a, b) => col.compare(amModelCell(a.m), amModelCell(b.m)) || amYearStart(a.m) - amYearStart(b.m) || String(a.m.ref || '').localeCompare(String(b.m.ref || '')));
}
async function amItems() { return (await DB.all('items')).filter(it => isAm(it) && !pendingDel.has(it.id)); }

async function amAdd(brandId, meta, file) {
  const now = Date.now(), m = amClean(meta);
  const base = { brandId, section: AM_SECTION, meta: m, note: amSummary(m), created: now, date: now, url: null, title: null, duration: 0 };
  if (!file) return DB.put('items', Object.assign(base, { type: 'note', file: null, mime: null, thumb: null }));
  // φωτογραφία σελίδας: σταθερό όνομα από πριν, ώστε οι άλλες γραμμές να τη δείχνουν μέσω meta.page_photo (όπως στο Android)
  const uid = newUid();
  let thumb = null; try { thumb = await resizeBlob(file, 400); } catch (e) { }
  return DB.putItemWithFile(Object.assign(base, { uid, fresh: 1, type: 'photo', file: 'IMG_' + uid + '.jpg', mime: 'image/jpeg', name: 'page.jpg', thumb }), file);
}
async function amUpdate(it, meta) {
  const cur = await DB.get('items', it.id);
  if (!cur) return;
  cur.meta = amClean(meta); cur.note = amSummary(cur.meta);
  await DB.put('items', cur);
}
/** Σβήνει μια εγγραφή· η φωτογραφία της σελίδας μένει στο cloud αν τη χρησιμοποιούν κι άλλες γραμμές. */
async function amDelete(it) {
  const f = it.file;
  const used = f && (await amItems()).some(o => o.id !== it.id && amMeta(o).page_photo === f);
  if (used) {
    await DB.rawPut('tomb', { uid: it.uid, tbl: 'items', file: null, updated: Date.now() });
    await DB.rawDel('items', it.id);
    Sync.kick();
  } else await deleteItem(it.id);
}
const amLines = n => n === 0 ? '—' : n === 1 ? '1 γραμμή' : `${n} γραμμές`;
function amLev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return d[b.length];
}
/** Η μάρκα με αυτό το όνομα (ακριβές, ψευδώνυμο ή μικρό ορθογραφικό λάθος) — όπως Am.matchBrand. */
function amMatchBrand(name, brands) {
  const n = amS(name); if (!n) return null;
  const real = brands.filter(b => !isInbox(b));
  try { const m = matchBrandName(n, real); if (m) return m; } catch (e) { }
  const k = s => norm(s).replace(/\s+/g, ''), nn = k(n);
  const ex = real.find(b => k(b.name) === nn); if (ex) return ex;
  if (nn.length >= 4) {
    let best = null, bd = 99;
    for (const b of real) { const d = amLev(k(b.name), nn); if (d < bd) { bd = d; best = b; } }
    if (best && bd <= (nn.length >= 7 ? 2 : 1)) return best;
  }
  return null;
}

/* ======================= Οθόνη Aftermarket: λίστα μαρκών ======================= */
let amQuery = '';
async function renderAm() {
  bgTint = AM_TINT;
  const brands = (await DB.all('brands')).filter(b => !isInbox(b)).sort((a, b) => new Intl.Collator('el').compare(a.name || '', b.name || ''));
  const cnt = {};
  for (const it of await amItems()) cnt[it.brandId] = (cnt[it.brandId] || 0) + 1;
  const total = Object.values(cnt).reduce((a, b) => a + b, 0);
  $('#app').innerHTML = `
    <div class="nav am-nav" id="nav" data-at="56">
      <button class="nav-back" id="back">${svg('back')}<span>Μάρκες</span></button>
      <div class="nav-title">Aftermarket</div>
    </div>
    <div class="screen am-home">
      <div class="am-title"><span class="am-dot" aria-hidden="true"></span><h1>Aftermarket</h1></div>
      <div class="am-sub">Πάτα μάρκα για τον πίνακα${total ? ` · ${amLines(total)}` : ''}</div>
      <label class="search am-search">${svg('search')}<input id="amQ" type="search" placeholder="Αναζήτηση μάρκας" value="${esc(amQuery)}" autocomplete="off" enterkeyhint="search"></label>
      <div class="am-grid" id="amGrid"></div>
    </div>`;
  const grid = $('#amGrid');
  const draw = () => {
    const q = norm(amQuery.trim());
    const list = brands.filter(b => !q || norm(b.name).includes(q));
    grid.innerHTML = list.length ? list.map(b => `<button class="am-card" data-id="${b.id}">
        <span class="wm" aria-hidden="true">${esc(monoFor(b.name))}</span>${logoHtml(b, 'logo am-logo')}
        <span class="txt"><b class="ell">${esc(b.name)}</b><span>${amLines(cnt[b.id] || 0)}</span></span></button>`).join('')
      : `<div class="empty">Δεν βρέθηκε μάρκα.</div>`;
  };
  draw();
  $('#amQ').oninput = e => { amQuery = e.target.value; draw(); };
  $('#amQ').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#back').onclick = () => history.state && history.state.view === 'am' && history.length > 1 ? history.back() : go({ view: 'home' });
  grid.onclick = e => { const c = e.target.closest('.am-card'); if (c) go({ view: 'amBrand', id: +c.dataset.id }); };
}

/* ======================= Πίνακας μιας μάρκας ======================= */
function amTableHtml(rows, { checks = false } = {}) {
  return `<div class="am-table${checks ? ' checks' : ''}">
    <div class="am-tr am-th">${checks ? '<span class="ck"></span>' : ''}<span>Μοντέλο</span><span>Έτος</span><span>Κωδικός</span><span>Σημειώσεις</span></div>
    ${rows.map((r, i) => `${r.sep ? `<div class="am-sep">${esc(r.sep)}</div>` : ''}<div class="am-tr${r.dim ? ' dim' : ''}" data-i="${i}" role="button" tabindex="0">
      ${checks ? `<span class="ck"><button class="cbx${r.checked ? ' on' : ''}" data-ck="${i}" aria-label="Επιλογή">${svg('check')}</button></span>` : ''}
      ${r.cells.map((c, k) => `<span class="${['c-m', 'c-y', 'c-r', 'c-n'][k]}${r.low && r.low.has(k) ? ' low' : ''}">${esc(c)}</span>`).join('')}</div>`).join('')}
  </div>`;
}
async function renderAmBrand(id) {
  bgTint = AM_TINT;
  const b = await DB.get('brands', id);
  if (!b) return go({ view: 'am' }, false);
  const list = amSort((await DB.byBrand(id)).filter(it => isAm(it) && !pendingDel.has(it.id)).map(it => ({ it, m: amMeta(it) })));
  const pages = [...new Set(list.map(x => x.m.page_photo).filter(Boolean))];
  $('#app').innerHTML = `
    <div class="nav am-nav" id="nav" data-at="60">
      <button class="nav-back" id="back">${svg('back')}<span>Aftermarket</span></button>
      <div class="nav-title">${esc(b.name)}</div>
    </div>
    <div class="screen am-brand">
      <div class="am-bhead">
        <span class="am-bring">${logoHtml(b, 'logo')}</span>
        <div class="texts"><h1 class="ell">${esc(b.name)}</h1><div class="sub">${list.length === 1 ? '1 γραμμή' : list.length + ' γραμμές'}</div></div>
        ${pages.length ? `<button class="am-chip" id="amPages">📄 σελίδα</button>` : ''}
      </div>
      ${list.length ? amTableHtml(list.map(x => ({ cells: [amModelCell(x.m), amS(x.m.years), amS(x.m.ref), amNotesLine(x.m)] })))
        : `<div class="am-empty">Δεν υπάρχουν γραμμές ακόμα.<br>Πάτα «Σελίδα τετραδίου» για να φωτογραφίσεις μια σελίδα ή «+» για να γράψεις μία.</div>`}
    </div>
    <div class="am-fabs">
      <button class="am-add" id="amAdd" aria-label="Νέα γραμμή">${svg('add')}</button>
      <button class="am-cam" id="amCam" aria-label="Σελίδα τετραδίου">${svg('camera')}<span>Σελίδα τετραδίου</span></button>
    </div>`;
  $('#back').onclick = () => history.state && history.state.view === 'amBrand' && history.length > 1 ? history.back() : go({ view: 'am' });
  const tbl = $('.am-table');
  if (tbl) tbl.addEventListener('click', e => {
    const r = e.target.closest('.am-tr[data-i]'); if (!r) return;
    const x = list[+r.dataset.i];
    amRowSheet({ title: 'Γραμμή', vals: [amModelCell(x.m), amS(x.m.years), amS(x.m.ref), amNotesLine(x.m)],
      onSave: async f => { await amUpdate(x.it, amTableEdit(x.m, ...f)); render(); },
      onDelete: () => confirmBox('Διαγραφή γραμμής;', 'Διαγραφή', async () => { await amDelete(x.it); render(); toast('Η γραμμή διαγράφηκε'); }) });
  });
  $('#amAdd').onclick = () => amRowSheet({ title: 'Νέα γραμμή', vals: ['', '', '', ''],
    onSave: async f => { if (f.every(v => !v.trim())) return; await amAdd(id, amTableEdit({ source: 'manual' }, ...f)); render(); } });
  $('#amCam').onclick = () => amNotebook(b);
  if ($('#amPages')) $('#amPages').onclick = () => amShowPages(pages, list);
}
/** Επεξεργασία / νέα γραμμή: Μοντέλο, Έτος, Κωδικός, Σημειώσεις (+ Μάρκα στον έλεγχο σελίδας). */
function amRowSheet({ title, vals, brand, onSave, onDelete }) {
  const fields = [];
  if (brand != null) fields.push({ id: 'brand', placeholder: 'Μάρκα', value: brand, noFocus: true });
  ['Μοντέλο', 'Έτος', 'Κωδικός', 'Σημειώσεις'].forEach((l, i) => fields.push({ id: 'f' + i, placeholder: l, value: vals[i] || '', noFocus: true }));
  const buttons = [cancelBtn];
  if (onDelete) buttons.push({ label: 'Διαγραφή', cls: 'left', fn: onDelete });
  buttons.push({ label: 'Αποθήκευση', fn: v => onSave([v.f0, v.f1, v.f2, v.f3].map(s => s.trim()), v.brand != null ? v.brand.trim() : null) });
  const ov = dialog({ title, fields, buttons });
  const sh = $('.sheet', ov);
  if (sh) sh.classList.add('am-form');
  // ετικέτες πάνω από κάθε πεδίο
  fields.forEach(f => { const inp = $('#f_' + f.id); if (inp) inp.insertAdjacentHTML('beforebegin', `<label class="am-lab" for="f_${f.id}">${esc(f.placeholder)}</label>`); });
}
async function amShowPages(pages, list) {
  const byFile = new Map();
  for (const it of await DB.all('items')) if (it.file && pages.includes(it.file)) byFile.set(it.file, it);
  const photos = pages.map(f => byFile.get(f)).filter(Boolean);
  if (!photos.length) return toast('Η φωτογραφία της σελίδας δεν είναι ακόμα σε αυτή τη συσκευή');
  const b = await DB.get('brands', photos[0].brandId);
  openItem(photos[0], photos, b);
}

/* ======================= Σελίδα τετραδίου → AI «notebook» ======================= */
const NB_RULES = '[ΚΑΝΟΝΕΣ ΕΦΑΡΜΟΓΗΣ: γράψε ΜΟΝΟ λατινικά, ελληνικά, ψηφία και βασική στίξη — ποτέ άλλα αλφάβητα (κινέζικα, κυριλλικά κ.λπ.). ' +
  'Κωδικούς κράτα ΑΚΡΙΒΩΣ όπως γράφτηκαν. Αν κάτι δεν διαβάζεται, άφησέ το κενό με χαμηλό confidence — μην επινοείς. ' +
  'Το παρακάτω OCR του κινητού είναι μόνο βοήθεια και συχνά λάθος.]\n';
const NB_PUNCT = '.,;:!?()[]/\\-+_\'"&%#*=<>|〃@°–—~';
function nbOkChar(ch) {
  const c = ch.codePointAt(0);
  return /\s/.test(ch) || (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 0xC0 && c <= 0x24F) ||
    (c >= 0x370 && c <= 0x3FF) || (c >= 0x1F00 && c <= 0x1FFF) || NB_PUNCT.includes(ch);
}
/** Αφαιρεί ξένους χαρακτήρες· όπου αφαιρέθηκε κάτι το πεδίο σημειώνεται «αβέβαιο». */
function nbClean(r) {
  const conf = Object.assign({}, r.conf);
  const cl = (f, v) => { const t = [...String(v || '')].filter(nbOkChar).join('').replace(/\s+/g, ' ').trim(); if (t.length !== String(v || '').trim().length) conf[f] = Math.min(conf[f] == null ? 1 : conf[f], .2); return t; };
  return Object.assign({}, r, { brand: cl('brand', r.brand), model: cl('model', r.model), years: cl('years', r.years), ref: cl('ref', r.ref),
    notes: cl('notes', r.notes), maker: cl('maker', r.maker), raw: [...String(r.raw || '')].filter(nbOkChar).join('').trim(), conf });
}
const nbDitto = s => { const t = amS(s); return !t || /^(-\|\|-|-\/\/-|\|\||〃|"|''|,,|-\s*"\s*-|-ll-|-11-)$/.test(t); };
function nbRows(j, brands, first) {
  const out = []; let prev = first || '';
  for (const o of (j && Array.isArray(j.rows) ? j.rows : [])) {
    if (!o || typeof o !== 'object') continue;
    const s = k => { const v = o[k]; return v == null || v === 'null' ? '' : String(v).trim(); };
    let brand = s('car_brand');
    if (nbDitto(brand)) brand = prev;
    const mb = amMatchBrand(brand, brands); if (mb) brand = mb.name;
    prev = brand;
    const conf = {};
    if (o.confidence && typeof o.confidence === 'object') for (const [k, v] of Object.entries(o.confidence)) conf[k === 'car_brand' ? 'brand' : k] = Math.max(0, Math.min(1, +v || .5));
    out.push(nbClean({ checked: true, brand, model: s('model'), years: s('years'), ref: s('ref'), freq: s('freq').replace(/\D/g, ''),
      modulation: s('modulation').toUpperCase(), notes: s('notes'), maker: s('maker'), raw: s('raw'), conf }));
  }
  return out;
}
const nbKey = r => String(r.raw || (r.brand + r.model + r.years + r.ref)).toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Σελίδα ~2000px, ελαφριά αυτόματη αντίθεση (όπως pageBitmap/autoContrast). */
async function nbPage(blob) {
  const img = await loadImage(blob);
  const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height, k = Math.min(1, 2000 / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
  try {
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, hist = new Uint32Array(256), step = Math.max(1, Math.min(c.width, c.height) / 200 | 0) * 4;
    let n = 0;
    for (let i = 0; i < p.length; i += step) { hist[(p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0]++; n++; }
    const pct = q => { let acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= n * q) return i; } return 255; };
    const lo = pct(.02), hi = pct(.98);
    if (!(hi - lo < 40 || (lo < 12 && hi > 243))) {
      const sc = 255 / (hi - lo);
      for (let i = 0; i < p.length; i += 4) { p[i] = (p[i] - lo) * sc; p[i + 1] = (p[i + 1] - lo) * sc; p[i + 2] = (p[i + 2] - lo) * sc; }
      x.putImageData(d, 0, 0);
    }
  } catch (e) { }
  return c;
}
async function nbJpeg64(c, y0 = 0, y1 = c.height) {
  let src = c;
  if (y0 || y1 !== c.height) { src = document.createElement('canvas'); src.width = c.width; src.height = y1 - y0; src.getContext('2d').drawImage(c, 0, y0, c.width, y1 - y0, 0, 0, c.width, y1 - y0); }
  return blobToB64(await canvasToBlob(src, 'image/jpeg', .85));
}
async function nbRead(page, brands, first) {
  const names = brands.filter(b => !isInbox(b)).map(b => b.name).slice(0, 300);
  const call = b64 => AI.call({ action: 'notebook', image: b64, mime: 'image/jpeg', ocr: NB_RULES, brands: names }, 120000);
  let rows = [];
  try { rows = nbRows(await call(await nbJpeg64(page)), brands, first); } catch (e) { if (/άγνωστη ενέργεια/.test(e.message)) throw e; }
  if (rows.length) return rows;
  // 4.9.12: μια γεμάτη σελίδα μπορεί να ξεπεράσει το όριο απάντησης → 3 λωρίδες (με μικρή επικάλυψη), παράλληλα
  const h = page.height, ov = h * .04 | 0;
  const parts = await Promise.all([0, 1, 2].map(i => nbJpeg64(page, Math.max(0, (h * i / 3 | 0) - ov), Math.min(h, (h * (i + 1) / 3 | 0) + ov))));
  const res = await Promise.all(parts.map(b => call(b).catch(() => null)));
  let prev = first || '';
  for (const j of res) {
    if (!j) continue;
    const got = nbRows(j, brands, prev), recent = new Set(rows.slice(-4).map(nbKey));
    for (const r of got) if (!recent.has(nbKey(r))) rows.push(r);
    if (got.length) prev = got[got.length - 1].brand;
  }
  return rows;
}
async function amNotebook(brand) {
  const files = await pickFiles('image/*', { capture: 'environment' });
  externalOpen = false;
  if (!files.length) return;
  let file = files[0];
  try { const det = await detectFile(file); file = await normalizeFile(file, det); } catch (e) { }
  const rows = [];
  let page = null, jpeg = null, busy = true, saving = false, how = 'Διαβάζω τη σελίδα…', method = '';
  const el = document.createElement('div');
  el.className = 'am-review'; el.id = 'amReview';
  document.body.appendChild(el);
  history.pushState(Object.assign({}, history.state, { amReview: 1 }), '');
  const close = () => { window.removeEventListener('popstate', onPop); el.classList.add('leaving'); setTimeout(() => el.remove(), 220); };
  const onPop = () => { if (!saving) close(); };
  window.addEventListener('popstate', onPop);
  const thumbUrl = URL.createObjectURL(file);
  const paint = () => {
    const checked = rows.filter(r => r.checked).length;
    el.innerHTML = `<div class="rv-bar"><button class="rv-x" id="rvX" aria-label="Ακύρωση">${svg('x')}</button>
        <div class="rv-t"><b>Σελίδα τετραδίου${method ? ` <i class="${method === 'AI' ? 'ai' : 'no'}">${method}</i>` : ''}</b><span>${esc(how)}</span></div>
        <img class="rv-th" src="${thumbUrl}" alt="Σελίδα"></div>
      <div class="rv-body">${busy ? '<div class="rv-busy"><span class="ld"></span></div>' : `
        ${rows.length ? amTableHtml(rows.map((r, i) => {
          const other = r.brand && norm(r.brand) !== norm(brand.name);
          const sep = other && (i === 0 || norm(rows[i - 1].brand) !== norm(r.brand)) ? '→ ' + r.brand : null;
          const low = new Set(); ['model', 'years', 'ref', 'notes'].forEach((k, q) => { if ((r.conf[k] == null ? 1 : r.conf[k]) < .6) low.add(q); });
          return { cells: [r.model, r.years, r.ref, nbNotesCell(r)], low, sep, dim: !r.checked, checked: r.checked };
        }), { checks: true }) : ''}
        <button class="rv-plus" id="rvPlus">+ Γραμμή</button>`}</div>
      <div class="rv-foot"><button class="rv-save" id="rvSave" ${busy || saving || !checked ? 'disabled' : ''}>${saving ? 'Αποθήκευση…' : `Αποθήκευση (${checked})`}</button></div>`;
    $('#rvX', el).onclick = () => { if (!saving) history.back(); };
    if ($('#rvPlus', el)) $('#rvPlus', el).onclick = () => { rows.push({ checked: true, brand: rows.length ? rows[rows.length - 1].brand : brand.name, model: '', years: '', ref: '', freq: '', modulation: '', notes: '', maker: '', raw: '', conf: {} }); editRow(rows.length - 1, true); };
    const tb = $('.am-table', el);
    if (tb) tb.addEventListener('click', e => {
      const ck = e.target.closest('[data-ck]');
      if (ck) { e.stopPropagation(); const r = rows[+ck.dataset.ck]; r.checked = !r.checked; return paint(); }
      const tr = e.target.closest('.am-tr[data-i]'); if (tr) editRow(+tr.dataset.i);
    });
    $('#rvSave', el).onclick = save;
    $('.rv-th', el).onclick = () => { const w = window.open(thumbUrl, '_blank'); if (!w) toast('Η σελίδα'); };
  };
  const editRow = (i, isNew) => {
    const r = rows[i];
    amRowSheet({ title: isNew ? 'Νέα γραμμή' : 'Γραμμή', vals: [r.model, r.years, r.ref, nbNotesCell(r)], brand: r.brand,
      onSave: (f, br) => { Object.assign(r, { model: f[0], years: f[1], ref: f[2], notes: f[3], freq: '', modulation: '', maker: '', brand: br || r.brand, conf: {} }); paint(); },
      onDelete: () => { rows.splice(i, 1); paint(); } });
  };
  async function save() {
    const list = rows.filter(r => r.checked);
    if (!list.length || saving) return;
    saving = true; paint();
    let n = 0, first = true;
    try {
      const brands = await DB.all('brands'), cache = new Map();
      for (const r of list) {
        const bn = amS(r.brand) || brand.name;
        if (![r.model, r.years, r.ref, r.notes, r.modulation, r.freq].some(v => amS(v))) continue;
        let bid = cache.get(norm(bn));
        if (!bid) {
          const m = amMatchBrand(bn, brands);
          bid = m ? m.id : await DB.put('brands', { name: bn, notes: '', logo: null, color: null, created: Date.now() });
          if (!m) brands.push({ id: bid, name: bn });
          cache.set(norm(bn), bid);
        }
        const meta = { maker: r.maker, car_model: r.model, years: r.years, ref: r.ref, freq: /^\d+$/.test(r.freq || '') ? +r.freq : null,
          modulation: amS(r.modulation).toUpperCase(), notes: r.notes, raw: r.raw, source: 'notebook' };
        // η φωτογραφία της σελίδας μπαίνει μία φορά (πρώτη γραμμή)· οι άλλες τη δείχνουν μέσω meta.page_photo
        if (first) {
          const id = await amAdd(bid, meta, jpeg);
          const it = await DB.get('items', id);
          if (it) { it.meta.page_photo = it.file; it.note = amSummary(it.meta); await DB.rawPut('items', it); var pageFile = it.file; }
          first = false;
        } else await amAdd(bid, Object.assign(meta, { page_photo: pageFile }));
        n++;
      }
    } catch (e) { saving = false; paint(); return toast('Σφάλμα αποθήκευσης: ' + (e.message || e), 4000); }
    URL.revokeObjectURL(thumbUrl);
    saving = false;
    history.back();
    toast(n === 1 ? 'Αποθηκεύτηκε 1 γραμμή' : `Αποθηκεύτηκαν ${n} γραμμές`);
    render();
  }
  paint();
  try {
    page = await nbPage(file);
    jpeg = await canvasToBlob(page, 'image/jpeg', .85);
    if (!AI.ok()) throw new Error('offline');
    const got = await nbRead(page, await DB.all('brands'), brand.name);
    rows.push(...got); method = 'AI';
    how = got.length ? `Διαβάστηκαν ${got.length} γραμμές — έλεγξε και πάτα «Αποθήκευση»` : 'Δεν διαβάστηκαν γραμμές — πρόσθεσε με «+ Γραμμή»';
  } catch (e) {
    method = 'Χωρίς AI';
    how = e.message === 'offline' ? 'Χωρίς σύνδεση/λογαριασμό δεν γίνεται ανάγνωση — πρόσθεσε με «+ Γραμμή»' : 'Δεν διαβάστηκε καλά — δοκίμασε πιο κοντινή/φωτεινή φωτογραφία';
    if (!jpeg) jpeg = file;
  }
  busy = false;
  if (el.isConnected) paint();
}
const nbNotesCell = r => [r.notes, r.modulation, r.freq ? r.freq + 'MHz' : '', r.maker].map(amS).filter(Boolean).join(' · ');

/* ======================= VIN (Vin.kt + VinModels.kt) ======================= */
const Vin = (() => {
  const m = (name, gen) => [name, gen || null];
  const T = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v : m(v)]));
  const SKODA = T({ '1U': m('Octavia', 'I'), '1Z': m('Octavia', 'II'), '5E': m('Octavia', 'III'), NX: m('Octavia', 'IV'), '6Y': m('Fabia', 'I'), '5J': 'Fabia II / Roomster', NJ: m('Fabia', 'III'), PJ: m('Fabia', 'IV'),
    '3U': m('Superb', 'I'), '3T': m('Superb', 'II'), '3V': m('Superb', 'III'), '5L': 'Yeti', NH: 'Rapid', NS: 'Kodiaq', NU: 'Karoq', NW: 'Scala / Kamiq', AA: 'Citigo' });
  const VW = T({ '1H': m('Golf', 'III'), '1J': m('Golf', 'IV'), '1K': m('Golf', 'V'), '5K': m('Golf', 'VI'), AU: m('Golf', 'VII'), '5G': m('Golf', 'VII'), CD: m('Golf', 'VIII'), '5M': 'Golf Plus',
    '6N': m('Polo', 'III'), '9N': m('Polo', 'IV'), '6R': m('Polo', 'V'), '6C': m('Polo', 'V'), AW: m('Polo', 'VI'), '3B': m('Passat', 'B5'), '3C': m('Passat', 'B6/B7'), '3G': m('Passat', 'B8'), '3H': 'Arteon',
    '5N': m('Tiguan', 'I'), AD: m('Tiguan', 'II'), '7H': m('Transporter', 'T5'), '7E': m('Transporter', 'T5'), '2K': 'Caddy', '1T': m('Touran', 'I'), '5T': m('Touran', 'II'), 16: m('Jetta', 'VI'),
    13: m('Scirocco', 'III'), '7L': m('Touareg', 'I'), '7P': m('Touareg', 'II'), '1F': 'Eos', '2H': 'Amarok', AA: 'up!', '9C': 'New Beetle', '5C': 'Beetle', '7M': m('Sharan', 'I'), '7N': m('Sharan', 'II'), A1: 'T-Roc', C1: 'T-Cross' });
  const SEAT = T({ '6K': m('Ibiza', 'II'), '6L': m('Ibiza', 'III'), '6J': m('Ibiza', 'IV'), KJ: 'Ibiza V / Arona', '1M': m('Leon', 'I'), '1P': m('Leon', 'II'), '5F': m('Leon', 'III'), KL: m('Leon', 'IV'),
    '5P': 'Altea / Toledo III', NH: m('Toledo', 'IV'), '7M': m('Alhambra', 'I'), '7N': m('Alhambra', 'II'), KH: 'Ateca', KN: 'Tarraco', AA: 'Mii', '3R': 'Exeo' });
  const AUDI = T({ '8L': m('A3', 'I'), '8P': m('A3', 'II'), '8V': m('A3', 'III'), '8Y': m('A3', 'IV'), '8E': m('A4', 'B6/B7'), '8K': m('A4', 'B8'), '8W': m('A4', 'B9'), '8T': m('A5', 'I'), F5: m('A5', 'II'),
    '4B': m('A6', 'C5'), '4F': m('A6', 'C6'), '4G': m('A6', 'C7'), '4A': m('A6', 'C8'), '4E': m('A8', 'D3'), '4H': m('A8', 'D4'), '8X': m('A1', 'I'), GB: m('A1', 'II'), '8U': m('Q3', 'I'), F3: m('Q3', 'II'),
    '8R': m('Q5', 'I'), FY: m('Q5', 'II'), '4L': m('Q7', 'I'), '4M': m('Q7', 'II'), '8N': m('TT', 'I'), '8J': m('TT', 'II'), '8S': m('TT', 'III'), GA: 'Q2' });
  const MB = T({ 168: m('A-Class', 'W168'), 169: m('A-Class', 'W169'), 176: m('A-Class', 'W176'), 177: m('A-Class', 'W177'), 245: m('B-Class', 'W245'), 246: m('B-Class', 'W246'), 247: m('B-Class', 'W247'),
    202: m('C-Class', 'W202'), 203: m('C-Class', 'W203'), 204: m('C-Class', 'W204'), 205: m('C-Class', 'W205'), 206: m('C-Class', 'W206'), 210: m('E-Class', 'W210'), 211: m('E-Class', 'W211'), 212: m('E-Class', 'W212'),
    213: m('E-Class', 'W213'), 214: m('E-Class', 'W214'), 220: m('S-Class', 'W220'), 221: m('S-Class', 'W221'), 222: m('S-Class', 'W222'), 163: m('ML', 'W163'), 164: m('ML / GL', 'W164/X164'), 166: m('ML / GLE', 'W166'),
    167: m('GLE', 'V167'), 117: m('CLA', 'C117'), 118: m('CLA', 'C118'), 156: m('GLA', 'X156'), 253: m('GLC', 'X253'), 906: m('Sprinter', '906'), 907: m('Sprinter', '907'), 910: m('Sprinter', '910'),
    639: m('Vito / Viano', 'W639'), 447: m('Vito / V-Class', 'W447'), 415: m('Citan', 'W415'), 208: m('CLK', 'C208'), 209: m('CLK', 'C209'), 219: m('CLS', 'C219'), 218: m('CLS', 'C218'),
    251: m('R-Class', 'W251'), 170: m('SLK', 'R170'), 171: m('SLK', 'R171'), 172: m('SLK / SLC', 'R172'), 230: m('SL', 'R230'), 463: m('G-Class', 'W463'), 470: 'X-Class' });
  const FIAT = T({ 169: m('Panda', 'II'), 319: m('Panda', 'III'), 312: '500', 188: m('Punto', 'II'), 199: 'Grande Punto / Punto Evo', 223: m('Doblò', 'I'), 263: m('Doblò', 'II'), 356: 'Tipo',
    244: m('Ducato', 'II'), 250: m('Ducato', 'III'), 192: 'Stilo', 198: m('Bravo', 'II'), 225: 'Fiorino / Qubo' });
  const RENAULT = T({ BB: m('Clio', 'II'), CB: m('Clio', 'II'), BR: m('Clio', 'III'), CR: m('Clio', 'III'), BH: m('Clio', 'IV'), BM: m('Megane', 'II'), LM: m('Megane', 'II'), KM: m('Megane', 'II'), BZ: m('Megane', 'III'),
    DZ: m('Megane', 'III'), KZ: m('Megane', 'III'), JM: m('Scenic', 'II'), JZ: m('Scenic', 'III'), CN: m('Twingo', 'II'), KC: m('Kangoo', 'I'), FC: m('Kangoo', 'I'), KW: m('Kangoo', 'II'), FW: m('Kangoo', 'II') });
  const DACIA = T({ LS: m('Logan', 'I'), BS: m('Sandero', 'I'), HS: m('Duster', 'I') });
  function mercedes(wmi, s, d) {
    const suv = wmi === 'WDC' || wmi === 'W1N';
    const car = (name, ser) => ({ 0: m(name, 'W' + ser), 2: m(name + ' Estate', 'S' + ser), 3: m(name + ' Coupé', 'C' + ser), 4: m(name + ' Cabriolet', 'A' + ser) })[d] || null;
    switch (s) {
      case '167': return ({ 1: m('GLE', 'V167'), 3: m('GLE Coupé', 'C167'), 9: m('GLS', 'X167') })[d] || null;
      case '166': return ({ 0: m('ML', 'W166'), 8: m('GL', 'X166') })[d] || null;
      case '253': return ({ 9: m('GLC', 'X253'), 3: m('GLC Coupé', 'C253') })[d] || null;
      case '204': return suv ? m('GLK', 'X204') : car('C-Class', '204');
      case '205': case '206': return car('C-Class', s);
      case '212': case '213': return car('E-Class', s);
      case '177': return ({ 0: m('A-Class', 'W177'), 1: m('A-Class Sedan', 'V177') })[d] || null;
      case '247': return ({ 0: m('B-Class', 'W247'), 6: m('GLB', 'X247'), 7: m('GLA', 'H247') })[d] || null;
      case '223': return m('S-Class', 'W223');
      case '907': return m('Sprinter', '907');
      case '910': return m('Sprinter', '910');
      case '447': return m('Vito / V-Class', 'W447');
      default: return null;
    }
  }
  /** Μόνο γνωστοί κωδικοί — ποτέ μαντεψιά. */
  function lookup(v) {
    if (v.length !== 17) return null;
    const wmi = v.slice(0, 3), vag = v.slice(6, 8);
    let e = null, code = null;
    if (wmi === 'TMB') { e = SKODA[vag]; code = vag; }
    else if (['WVW', 'WV1', 'WV2', 'WVG'].includes(wmi)) { e = VW[vag]; code = vag; }
    else if (wmi === 'VSS') { e = SEAT[vag]; code = vag; }
    else if (['WAU', 'TRU', 'WUA'].includes(wmi)) { e = AUDI[vag]; code = vag; }
    else if (['WDB', 'WDD', 'WDC', 'WDF', 'W1K', 'W1N', 'W1V'].includes(wmi)) {
      const x = mercedes(wmi, v.slice(3, 6), v[6]) || MB[v.slice(3, 6)];
      return x ? { name: x[0], generation: null, code: x[1], fromTable: true, confidence: 1 } : null;
    }
    else if (wmi === 'ZFA') { code = v.slice(3, 6); e = FIAT[code]; }
    else if (wmi === 'VF1') { code = v.slice(3, 5); e = RENAULT[code]; }
    else if (wmi === 'UU1') { code = v.slice(3, 5); e = DACIA[code]; }
    if (!e) return null;
    return { name: e[0], generation: e[1], code: e[1] !== code ? code : null, fromTable: true, confidence: 1 };
  }
  const label = md => md && md.name ? md.name + (md.generation ? ' ' + md.generation : '') + (md.code ? ` (${md.code})` : '') : null;
  const likely = md => !!md && md.fromAi && !md.fromTable && md.confidence < .8;
  function parse(a) {
    const s = a.indexOf('{'), e = a.lastIndexOf('}');
    if (s < 0 || e <= s) return null;
    let j; try { j = JSON.parse(a.slice(s, e + 1)); } catch (er) { return null; }
    const str = k => j[k] == null ? null : (String(j[k]).trim() && String(j[k]).trim().toLowerCase() !== 'null' ? String(j[k]).trim() : null);
    let conf = +j.confidence; if (!isFinite(conf)) conf = .5; conf = Math.max(0, Math.min(1, conf));
    const yr = +j.year >= 1950 && +j.year <= 2100 ? +j.year : null;
    return { name: str('model'), generation: str('generation'), code: null, engine: str('engine'), body: str('body'), fuel: str('fuel'), year: yr, confidence: conf, fromAi: true };
  }
  function merge(table, ai) {
    if (!ai) return table;
    if (!table) return ai.name || ai.engine ? ai : null;
    return Object.assign({}, table, { engine: ai.engine, body: ai.body, fuel: ai.fuel, year: ai.year, confidence: ai.confidence, fromAi: true });
  }
  // ---- Vin.kt ----
  const VALID = /^[A-HJ-NPR-Z0-9]{17}$/;
  const translit = ch => /\d/.test(ch) ? +ch : ({ A: 1, J: 1, B: 2, K: 2, S: 2, C: 3, L: 3, T: 3, D: 4, M: 4, U: 4, E: 5, N: 5, V: 5, F: 6, W: 6, G: 7, P: 7, X: 7, H: 8, Y: 8, R: 9, Z: 9 })[ch] || 0;
  const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  function checkDigitOk(v) { let s = 0; for (let i = 0; i < 17; i++) s += translit(v[i]) * WEIGHTS[i]; const r = s % 11; return v[8] === (r === 10 ? 'X' : String(r)); }
  const checkRequired = v => '12345'.includes(v[0]) || v[0] === 'L';
  const YEAR_CODES = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  function years(v) {
    const i = YEAR_CODES.indexOf(v[9]); if (i < 0) return [null, null];
    const a = 1980 + i, b = a + 30, max = new Date().getFullYear() + 1;
    if ('12345'.includes(v[0])) return [/[A-Z]/.test(v[6]) ? b : a, null];
    return b <= max ? [b, a] : [a, null];
  }
  const yearReliable = (v, mk) => '12345'.includes(v[0]) || !['Mercedes', 'BMW', 'Mini Cooper', 'Smart'].includes(mk);
  function plant(v, mk) {
    if (mk !== 'Mercedes') return null;
    const suv = v.startsWith('WDC') || v.startsWith('W1N');
    return v[10] === 'A' ? (suv ? 'Tuscaloosa, ΗΠΑ' : 'Sindelfingen, Γερμανία') : v[10] === 'F' && !suv ? 'Bremen, Γερμανία' : null;
  }
  const inR = (c, a, b) => c >= a && c <= b;
  function country(v) {
    const c0 = v[0], c1 = v[1];
    switch (c0) {
      case 'W': return 'Γερμανία';
      case 'V': return inR(c1, 'F', 'R') ? 'Γαλλία' : inR(c1, 'S', 'W') ? 'Ισπανία' : 'Αυστρία';
      case 'Z': return 'Ιταλία';
      case 'S': return inR(c1, 'A', 'M') ? 'Ηνωμένο Βασίλειο' : 'Πολωνία';
      case 'T': return inR(c1, 'J', 'P') ? 'Τσεχία' : inR(c1, 'R', 'V') ? 'Ουγγαρία' : 'Ελβετία';
      case 'Y': return inR(c1, 'A', 'E') ? 'Βέλγιο' : inR(c1, 'F', 'K') ? 'Φινλανδία' : inR(c1, 'S', 'W') ? 'Σουηδία' : null;
      case 'U': return 'Ρουμανία';
      case 'X': return inR(c1, 'L', 'R') ? 'Ολλανδία' : 'Ρωσία';
      case 'J': return 'Ιαπωνία';
      case 'K': return 'Κορέα';
      case 'L': return 'Κίνα';
      case 'M': return inR(c1, 'A', 'E') ? 'Ινδία' : 'Ταϊλάνδη';
      case 'N': return 'Τουρκία';
      case '1': case '4': case '5': return 'ΗΠΑ';
      case '2': return 'Καναδάς';
      case '3': return 'Μεξικό';
      default: return null;
    }
  }
  const W3 = {};
  const add = (mk, list) => list.split(' ').forEach(k => { W3[k] = mk; });
  add('Volkswagen', 'WVW WVG WV1 WV2 WV3 VWV LSV LFV 3VW 1VW'); add('Audi', 'WAU WA1 WUA TRU'); add('BMW', 'WBA WBS WBX WBY WB1 WB3 WB5 LBV 4US 5UX');
  add('Mini Cooper', 'WMW WMZ'); add('Smart', 'WME TCC'); add('Mercedes', 'WDB WDD WDC WDF WMX W1K W1N W1V W1W W1T VSA NMB LE4 4JG 55S'); add('Porsche', 'WP0 WP1');
  add('Opel', 'W0L W0V W0X VXK VSX'); add('Ford', 'WF0 WF1 VS6 UU3 NM0 LVS MAJ MNB 1FA 1FM 1FT 1FD 2FA 3FA 1ZV'); add('MAN', 'WMA'); add('Setra', 'WKK'); add('Iveco', 'WJM ZCF');
  add('Renault', 'VF1 VF2 VF6 VF8 VS5 KNM'); add('Peugeot', 'VF3 VR3'); add('Citroen', 'VF7 VR7 VS7 LDC'); add('DS', 'VR1'); add('Toyota', 'VNK SB1 NMT TW1 LVG MR0 MHF 4T1 5TD 2T1 JT1 JT2 JT3 JT4 JT6 JT7 JTD JTE JTF JTK JTL JTM JTN JTB JTG JTMW');
  add('Seat', 'VSS'); add('Nissan', 'VSK VWA SJN LGB MNT 1N4 5N1 JN1 JN3 JN6 JN8 JNA'); add('Fiat', 'ZFA ZFC SUF'); add('Ferrari', 'ZFF'); add('Alfa Romeo', 'ZAR'); add('Lancia', 'ZLA');
  add('Maserati', 'ZAM'); add('Lamborghini', 'ZHW'); add('Ducati', 'ZDM'); add('Piaggio', 'ZAP'); add('Aprilia', 'ZD4'); add('MV Agusta', 'ZCG'); add('Moto Guzzi', 'ZGU');
  add('Land Rover', 'SAL'); add('Jaguar', 'SAJ SAD'); add('Lotus', 'SCC'); add('Aston Martin', 'SCF'); add('Honda', 'SHH SHS NLA LHG MRH 1HG 2HG 5J6 JHM JHL JHF JH2'); add('Alexander Dennis', 'SFD');
  add('Rover', 'SAR SAX'); add('DeLorean', 'SCE'); add('Triumph', 'SMT'); add('Suzuki', 'VSE TSM TSB VTT MA3 JS1 JS2 JS3 JSA JSK'); add('Skoda', 'TMB'); add('Hyundai', 'TMA TMK NLH MAL NMA 5NP KMH KMF KMJ KM8 KMC');
  add('Tatra', 'TMT TNE'); add('Kia', 'TK9 U5Y U6Y'); add('Dacia', 'UU1 UU6 UU2'); add('Solaris', 'SUU'); add('FSC', 'SUL'); add('FSO', 'SUP'); add('Volvo', 'YV1 YV4 YV2 YV3 XLB LYV');
  add('Scania', 'YS2 YS4 VLU'); add('Saab', 'YS3 YK1'); add('DAF', 'XLR'); add('Spyker', 'XL9'); add('Mitsubishi', 'XMC MMB MMC MMA MMT JMB JMY JA3 JA4 JMA'); add('Tofas', 'NM4');
  add('KTM', 'VBK'); add('Derbi', 'VTH'); add('MBK', 'VG5'); add('Lada', 'XTA'); add('ZAZ', 'Y6D'); add('Lexus', 'JT8 JTH JTJ'); add('Acura', 'JH4'); add('Infiniti', 'JNK');
  add('Mazda', 'JMZ JM1 JM3 JM7 3MZ'); add('Subaru', 'JF1 JF2 JF3 4S3 4S4'); add('Daihatsu', 'JDA JD1'); add('Isuzu', 'JAA JAL JAC MPA'); add('Yamaha', 'JYA JYE'); add('Kawasaki', 'JKA JKB');
  add('KIA', 'KNA KNE KND KNC 5XY'); add('SsangYong', 'KPT KPA'); add('Chevrolet', 'KL1 KLA KLY 1G1 1GC 1GN 2G1 3G1'); add('Genesis', 'KMT'); add('Tesla', 'LRW 5YJ 7SA');
  add('BYD', 'LGX LC0'); add('MG', 'LSJ'); add('Chery', 'LVV'); add('JAC', 'LJ1'); add('Geely', 'LB3'); add('Mahindra', 'MA1'); add('Tata', 'MAT'); add('Chrysler', '1C3 2C3'); add('Jeep', '1C4 1J4 1J8'); add('RAM', '1C6');
  const W2 = { WV: 'Volkswagen', WA: 'Audi', WB: 'BMW', WD: 'Mercedes', W1: 'Mercedes', WP: 'Porsche', W0: 'Opel', WF: 'Ford', VF: 'Renault', ZF: 'Fiat', ZA: 'Alfa Romeo', TM: 'Skoda',
    UU: 'Dacia', YV: 'Volvo', JT: 'Toyota', JH: 'Honda', JN: 'Nissan', JM: 'Mazda', JS: 'Suzuki', JF: 'Subaru', KM: 'Hyundai', KN: 'KIA', SA: 'Land Rover' };
  const maker = v => W3[v.slice(0, 3)] || W2[v.slice(0, 2)] || null;
  const normalize = raw => { const v = String(raw || '').toUpperCase().replace(/[\s\-.*]/g, ''); return VALID.test(v) ? v : null; };
  function decode(raw) {
    const v = normalize(raw); if (!v) return null;
    const mk = maker(v), [y1, y2] = yearReliable(v, mk) ? years(v) : [null, null], chk = checkDigitOk(v), pl = plant(v, mk);
    return { vin: v, maker: mk, year: y1, yearAlt: y2, checkOk: checkRequired(v) ? chk : (chk ? true : null), country: pl ? pl.split(', ')[1] : country(v), plant: pl };
  }
  /** VIN μέσα σε κείμενο (OCR/AI): διορθώσεις O→0, I→1, Q→0· προτιμά σωστό ψηφίο ελέγχου ή γνωστό κατασκευαστή. */
  function find(text) {
    const up = String(text || '').toUpperCase(), cands = new Set();
    const chunks = up.split(/\n/).map(l => l.replace(/[\s\-.:*]/g, '')).concat(up.split(/[^A-Z0-9]+/));
    for (const ch of chunks) if (ch.length >= 17) for (let i = 0; i <= ch.length - 17; i++) { const s = ch.slice(i, i + 17).replace(/O/g, '0').replace(/Q/g, '0').replace(/I/g, '1'); if (VALID.test(s)) cands.add(s); }
    let best = null, bs = -1;
    for (const c of cands) {
      if ((c.match(/\d/g) || []).length < 4 || (c.match(/[A-Z]/g) || []).length < 2) continue;
      const chk = checkDigitOk(c); if (checkRequired(c) && !chk) continue;
      const sc = (maker(c) ? 2 : 0) + (chk ? 2 : 0) + (/\d{4}$/.test(c) ? 1 : 0);
      if (sc > bs) { best = c; bs = sc; }
    }
    return bs >= 2 ? best : null;
  }
  const displayMaker = mk => mk == null ? 'Άγνωστος κατασκευαστής' : mk === 'Mercedes' ? 'Mercedes-Benz' : mk;
  function summary(i, md) {
    const p = [], title = [displayMaker(i.maker), label(md)].filter(Boolean).join(' ');
    p.push(likely(md) ? title + ' (πιθανό)' : title);
    const y = i.year || (md && md.year);
    if (y) p.push(i.yearAlt ? `${y} (ή ${i.yearAlt})` : String(y));
    if (md) for (const k of ['engine', 'fuel', 'body']) if (md[k]) p.push(md[k]);
    if (i.plant) p.push('εργοστάσιο ' + i.plant);
    p.push('VIN ' + i.vin);
    return p.join(' · ');
  }
  return { lookup, label, likely, parse, merge, decode, find, normalize, checkDigitOk, displayMaker, summary, maker };
})();

/** Πάντα ρωτάμε το AI (ενέργεια «ask»). null σε αποτυχία. */
async function vinAi(i) {
  if (!AI.ok()) return null;
  const q = `Αποκωδικοποίησε το VIN ${i.vin} (μάρκα ${i.maker || 'άγνωστη'}, χρονιά ${i.year || 'άγνωστη'}). ` +
    'Απάντησε ΜΟΝΟ JSON {"model":..., "generation":..., "engine":..., "body":..., "fuel":..., "year":..., "confidence":0..1}. Αν δεν είσαι σίγουρος, model null.';
  try { const j = await AI.call({ action: 'ask', question: q, context: '' }, 15000); return Vin.parse(String(j.answer || '')); } catch (e) { return null; }
}
/** Διαβάζει VIN από φωτογραφία με το AI (η «ask» δεν δέχεται εικόνα → «identify» με οδηγία). */
async function vinFromPhoto(file) {
  if (!AI.ok()) throw new Error('Χρειάζεται σύνδεση και λογαριασμός για ανάγνωση από φωτογραφία — πληκτρολόγησε το VIN');
  const det = await detectFile(file).catch(() => ({ kind: 'photo', mime: file.type }));
  const f = await normalizeFile(file, det).catch(() => file);
  const jpeg = await resizeBlob(f, 1600, 'image/jpeg', .88);
  const j = await AI.call({ action: 'identify', image: await blobToB64(jpeg), mime: 'image/jpeg', brands: await AI.brandNames(),
    hint: 'Διάβασε τον αριθμό πλαισίου (VIN, 17 χαρακτήρες) που φαίνεται στη φωτογραφία. Γράψε στο note ΜΟΝΟ το VIN ακριβώς όπως φαίνεται, χωρίς κενά.' }, 45000);
  return Vin.find([j.note, j.title].join('\n'));
}
function vinTool(pre) {
  dialog({
    title: 'Σάρωση VIN', msg: 'Φωτογράφισε τον αριθμό πλαισίου ή γράψ’ τον (17 χαρακτήρες).',
    html: `<div class="vin-pick"><button class="vin-b" id="vinCam">${svg('camera')}<span>Φωτογραφία</span></button>
      <button class="vin-b" id="vinGal">${svg('gallery')}<span>Από συλλογή</span></button></div><div class="vin-busy" id="vinBusy" hidden><span class="ld"></span>Διαβάζω τη φωτογραφία…</div>`,
    fields: [{ id: 'vin', placeholder: 'π.χ. WVWZZZ1KZ6W000000', value: pre || '', maxlength: 21, noFocus: true }],
    buttons: [cancelBtn, { label: 'Αποκωδικοποίηση', keep: true, fn: v => {
      const i = Vin.decode(v.vin);
      if (!i) return toast('Μη έγκυρο VIN — 17 χαρακτήρες, χωρίς I, O, Q');
      vinResult(i);
    } }],
  });
  const inp = $('#f_vin');
  inp.classList.add('mono', 'vin-in'); inp.setAttribute('autocapitalize', 'characters'); inp.setAttribute('spellcheck', 'false');
  inp.oninput = () => { const p = inp.selectionStart; inp.value = inp.value.toUpperCase(); try { inp.setSelectionRange(p, p); } catch (e) { } };
  const photo = async capture => {
    const files = await pickFiles('image/*', capture ? { capture: 'environment' } : {});
    externalOpen = false;
    if (!files.length) return;
    const busy = $('#vinBusy'); if (busy) busy.hidden = false;
    try {
      const v = await vinFromPhoto(files[0]);
      if (!v) { if (busy) busy.hidden = true; return toast('Δεν βρέθηκε VIN στη φωτογραφία — δοκίμασε πιο κοντά ή γράψ’ τον', 3500); }
      vinResult(Vin.decode(v));
    } catch (e) { if (busy) busy.hidden = true; toast(e.message || String(e), 4000); }
  };
  $('#vinCam').onclick = () => photo(true);
  $('#vinGal').onclick = () => photo(false);
}
async function vinResult(i) {
  const brands = (await DB.all('brands')).filter(b => !isInbox(b));
  const match = i.maker ? amMatchBrand(i.maker, brands) : null;
  const accent = match && match.color && match.color.toUpperCase() !== MONO_FALLBACK ? match.color : i.maker ? colorFor(i.maker) : '#0A84FF';
  let model = Vin.lookup(i.vin), loading = true;
  const lb = match ? match : { name: Vin.displayMaker(i.maker), logo: null };
  const body = () => {
    const md = model, y = i.year || (md && md.year), title = Vin.displayMaker(i.maker);
    const chips = [];
    if (i.checkOk === true) chips.push('<span class="vchip ok">✓ ψηφίο ελέγχου</span>');
    else if (i.checkOk === false) chips.push('<span class="vchip bad">⚠ λάθος ψηφίο ελέγχου</span>');
    if (Vin.likely(md)) chips.push('<span class="vchip lk">πιθανό</span>');
    const row = (k, v) => v ? `<div class="vrow"><span>${k}</span><b>${esc(v)}</b></div>` : '';
    return `<div class="vin-card" style="--ac:${rgbOf(accent).join(',')}">
      <div class="vtop"><span class="vlogo">${logoHtml(lb, 'logo')}</span>
        <div class="vt"><span class="vcap">ΑΠΟΤΕΛΕΣΜΑ VIN</span><b class="vmk">${esc(title)}</b>
        <span class="vmd">${md && md.name ? esc(Vin.label(md)) + (Vin.likely(md) ? ' <i>(πιθανό)</i>' : '') : loading ? '<span class="ld sm"></span> Μοντέλο…' : '<span class="muted">Μοντέλο άγνωστο</span>'}</span></div></div>
      ${chips.length ? `<div class="vchips">${chips.join('')}</div>` : ''}
      <div class="vgrid">
        ${row('Μοντέλο', md && md.name)}${row('Γενιά', md && [md.generation, md.code].filter(Boolean).join(' · '))}
        ${row('Έτος', y ? (i.yearAlt ? `${y} (ή ${i.yearAlt})` : String(y)) : '')}
        ${row('Κινητήρας', md && [md.engine, md.fuel].filter(Boolean).join(' · '))}${row('Αμάξωμα', md && md.body)}
        ${row('Χώρα', i.plant ? i.plant : i.country)}
      </div>
      <div class="vvin mono">${esc(i.vin)}</div>
      ${loading ? '<div class="vai"><span class="ld sm"></span> Επιβεβαίωση με AI…</div>' : ''}
    </div>`;
  };
  const open = async note => {
    let bid = match ? match.id : null;
    if (!bid) bid = i.maker ? await DB.put('brands', { name: i.maker, notes: '', logo: null, color: null, created: Date.now() }) : await inboxId();
    if (note) { const now = Date.now(); await DB.put('items', { brandId: bid, type: 'note', note: Vin.summary(i, model), file: null, mime: null, url: null, title: null, duration: 0, thumb: null, created: now, date: now }); }
    closeOverlay();
    go({ view: 'brand', id: bid });
    if (note) toast('Η σημείωση αποθηκεύτηκε');
  };
  dialog({
    html: `<div id="vinRes">${body()}</div>`,
    buttons: [{ label: 'Νέο VIN', cls: 'left', keep: true, fn: () => vinTool() },
      { label: match ? `Άνοιγμα ${match.name}` : i.maker ? `Νέα μάρκα ${i.maker}` : 'Στα Εισερχόμενα', cls: 'left', keep: true, fn: () => open(false) },
      { label: 'Αποθήκευση ως σημείωση', keep: true, fn: () => open(true) }],
  });
  const ai = await vinAi(i);
  model = Vin.merge(Vin.lookup(i.vin), ai); loading = false;
  const box = $('#vinRes'); if (box) box.innerHTML = body();
}

Object.assign(window.__immoDebug || {}, { Vin, vinResult, vinTool, amNotebook, amOrb: () => amOrb, amAdd, amSummary });
