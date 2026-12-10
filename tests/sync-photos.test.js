/* Playwright: 3 φωτογραφίες (HEIC χωρίς τύπο, JPEG, PNG) σε μία επιλογή → 3 ανεβάσματα + 3 γραμμές kind=photo,
 * με ψεύτικο Supabase (route interception). Το ανέβασμα του PNG αποτυγχάνει στην αρχή και πρέπει να ξαναδοκιμαστεί και να πετύχει.
 *
 *   node tests/sync-photos.test.js         (θέλει playwright: NODE_PATH=/opt/node-tools/node_modules ή npm i playwright)
 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SB = 'https://mwxuiiapbmoeektxnail.supabase.co';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

// ελάχιστο «HEIC»: box ftyp με major brand heic (ο Chromium δεν το αποκωδικοποιεί — όπως ένα παλιό iPhone)
function fakeHeic() {
  const b = Buffer.alloc(4096, 7);
  b.writeUInt32BE(24, 0); b.write('ftyp', 4); b.write('heic', 8); b.writeUInt32BE(0, 12); b.write('mif1', 16); b.write('heic', 20);
  b.writeUInt32BE(16, 24); b.write('meta', 28);
  return b;
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));

  // ---------- ψεύτικο Supabase ----------
  const uploads = [];      // επιτυχημένα ανεβάσματα: { name, type, size }
  const uploadTries = [];  // όλες οι προσπάθειες
  const itemRows = new Map(); // uid → τελευταία γραμμή
  let itemUpserts = 0, pngFails = 6; // 3 προσπάθειες × (POST + PUT) αποτυγχάνουν → backoff → νέα προσπάθεια πετυχαίνει
  let sv = 10;
  const brands = [{ uid: 'opel-uid', name: 'Opel', notes: null, logo: null, created: 1, updated: 1, deleted: false, sv: 1 }];

  if (ctx.routeWebSocket) await ctx.routeWebSocket(/realtime/, ws => ws.close());
  await ctx.route(url => !url.href.startsWith(base) && !url.href.startsWith(SB), r => r.abort());
  await ctx.route(SB + '/**', async route => {
    const req = route.request(), u = new URL(req.url()), m = req.method();
    const json = (code, body) => route.fulfill({ status: code, contentType: 'application/json', body: JSON.stringify(body) });
    if (u.pathname.startsWith('/auth/v1/')) return json(200, { access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'user-1' } });
    if (u.pathname === '/rest/v1/brands') {
      if (m === 'GET') { const since = +(u.searchParams.get('sv') || 'gt.0').slice(3); return json(200, brands.filter(b => b.sv > since)); }
      return route.fulfill({ status: 201, body: '' });
    }
    if (u.pathname === '/rest/v1/items') {
      if (m === 'GET') { const since = +(u.searchParams.get('sv') || 'gt.0').slice(3); return json(200, [...itemRows.values()].filter(r => r.sv > since)); }
      const rows = JSON.parse(req.postData() || '[]');
      itemUpserts++;
      for (const r of rows) itemRows.set(r.uid, Object.assign({}, r, { sv: ++sv }));
      return route.fulfill({ status: 201, body: '' });
    }
    if (u.pathname.startsWith('/storage/v1/object/files/')) {
      const name = decodeURIComponent(u.pathname.split('/').pop());
      const body = req.postDataBuffer();
      uploadTries.push({ m, name });
      if (name.endsWith('.png') && pngFails > 0) { pngFails--; return json(500, { statusCode: '500', error: 'Internal', message: 'simulated failure' }); }
      uploads.push({ name, type: req.headers()['content-type'], size: body ? body.length : 0 });
      return json(200, { Key: 'files/' + name });
    }
    return json(404, {});
  });

  await page.addInitScript(() => {
    if (sessionStorage.getItem('init')) return;
    sessionStorage.setItem('init', '1');
    localStorage.setItem('sync', JSON.stringify({ access: 'a', refresh: 'r', exp: Date.now() + 864e5, user: 'user-1', email: 'test@example.com' }));
    localStorage.setItem('autoLogosDone', '1');
  });
  await page.goto(base);
  await page.waitForFunction(() => typeof DB !== 'undefined' && DB.db && Sync.s.lastOk, null, { timeout: 20000 });

  // πραγματικά JPEG/PNG από canvas
  const [jpg, png] = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 48;
    const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 64, 48); x.fillStyle = '#39f'; x.fillRect(10, 10, 20, 20);
    const b64 = async t => { const b = await new Promise(r => c.toBlob(r, t, .9)); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (const v of a) s += String.fromCharCode(v); return btoa(s); };
    return [await b64('image/jpeg'), await b64('image/png')];
  });

  const opelId = await page.evaluate(async () => (await DB.all('brands')).find(b => b.name === 'Opel' && b.uid === 'opel-uid').id);
  await page.evaluate(id => go({ view: 'brand', id }), opelId);

  const chooser = page.waitForEvent('filechooser');
  await page.evaluate(id => { window.__added = addMedia(id, 'image/*,video/*', { multiple: true }); }, opelId);
  const fc = await chooser;
  if (!fc.isMultiple()) throw new Error('η επιλογή δεν είναι multiple');
  await fc.setFiles([
    { name: 'IMG_0001', mimeType: '', buffer: fakeHeic() }, // HEIC χωρίς τύπο και χωρίς κατάληξη
    { name: 'IMG_0002.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpg, 'base64') },
    { name: 'IMG_0003.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') },
  ]);
  await page.evaluate(() => window.__added);

  const local = await page.evaluate(async id => (await DB.byBrand(id)).map(i => ({ type: i.type, mime: i.mime, name: i.name })), opelId);
  console.log('τοπικά:', JSON.stringify(local));
  const badgeSeen = await page.waitForSelector('.unsync', { timeout: 5000 }).then(() => true).catch(() => false);

  // περιμένει έως 40″ για όλα (το PNG περνάει από backoff)
  const t0 = Date.now();
  while (Date.now() - t0 < 40000) {
    if ([...itemRows.values()].filter(r => r.brand_uid === 'opel-uid').length >= 3 && uploads.length >= 3) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  const pending = await page.evaluate(async () => (await DB.all('items')).filter(i => i.dirty).length);
  const badgesLeft = await page.evaluate(() => document.querySelectorAll('.unsync').length);

  const rows = [...itemRows.values()].filter(r => r.brand_uid === 'opel-uid');
  const fail = [];
  const check = (c, msg) => { console.log((c ? 'OK   ' : 'FAIL ') + msg); if (!c) fail.push(msg); };
  check(local.length === 3 && local.every(i => i.type === 'photo'), '3 τοπικά στοιχεία, όλα photo');
  check(local.some(i => i.mime === 'image/heic'), 'το HEIC χωρίς τύπο αναγνωρίστηκε ως image/heic');
  check(badgeSeen, 'φάνηκε το σήμα «δεν ανέβηκε ακόμα»');
  check(uploads.length === 3, `3 επιτυχημένα ανεβάσματα (έγιναν ${uploads.length})`);
  check(uploadTries.filter(t => t.name.endsWith('.png')).length > 6, `το PNG ξαναδοκιμάστηκε μετά την αποτυχία (${uploadTries.filter(t => t.name.endsWith('.png')).length} προσπάθειες)`);
  check(rows.length === 3, `3 γραμμές items για την Opel (${rows.length})`);
  check(rows.every(r => r.kind === 'photo'), 'όλες kind=photo: ' + rows.map(r => r.kind).join(','));
  check(rows.every(r => uploads.some(u => u.name === r.file)), 'κάθε γραμμή δείχνει σε αρχείο που ανέβηκε');
  check(rows.every(r => /^image\//.test(r.mime)), 'mime εικόνας: ' + rows.map(r => r.mime).join(','));
  check(rows.some(r => /\.heic$/.test(r.file) && r.mime === 'image/heic'), 'το HEIC ανέβηκε ως .heic / image/heic');
  check(itemUpserts >= 2, `οι γραμμές ανέβηκαν ανεξάρτητα (upserts: ${itemUpserts})`);
  check(pending === 0, `καμία εκκρεμότητα στο τέλος (${pending})`);
  check(badgesLeft === 0, `κανένα σήμα «δεν ανέβηκε» στο τέλος (${badgesLeft})`);

  // ---------- επισκευή: φωτογραφία που έφτασε στο cloud ως kind=video (όπως στο περιστατικό) ----------
  itemRows.set('bad-uid', { uid: 'bad-uid', brand_uid: 'opel-uid', kind: 'video', file: 'VID_bad-uid.mp4', mime: 'video/mp4', note: null, title: null,
    created: 5, updated: 5, date: 5, deleted: false, sv: ++sv });
  await page.evaluate(async ([id, b64]) => {
    const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i);
    const k = await DB.rawPut('items', { brandId: id, type: 'video', uid: 'bad-uid', mime: 'video/mp4', name: 'x', file: 'VID_bad-uid.mp4', uploaded: 1,
      created: 5, updated: 5, date: 5, dirty: 0, note: '', duration: 0, thumb: null });
    await DB.rawPut('files', new Blob([a], { type: 'video/mp4' }), k); // το περιεχόμενο είναι JPEG
    localStorage.removeItem('syncRepair1:user-1');
    await Sync.now(false, true);
  }, [opelId, jpg]);
  const fixedRow = itemRows.get('bad-uid');
  check(fixedRow.kind === 'photo' && fixedRow.mime === 'image/jpeg' && /^IMG_bad-uid\.jpg$/.test(fixedRow.file), 'επισκευή: η γραμμή διορθώθηκε σε photo/image/jpeg: ' + JSON.stringify([fixedRow.kind, fixedRow.mime, fixedRow.file]));
  check(uploads.some(u => u.name === 'IMG_bad-uid.jpg' && u.type === 'image/jpeg'), 'επισκευή: το αρχείο ξαναανέβηκε ως JPEG');
  check(fixedRow.updated > 5, 'επισκευή: νεότερο updated ώστε να το πάρει το Android');

  // Ρυθμίσεις συγχρονισμού: εκκρεμότητες + τελευταίος συγχρονισμός
  await page.evaluate(async () => { await DB.rawPut('tomb', { uid: 'tomb-x', tbl: 'items', file: null, updated: 1 }); await Sync.countPending(); await syncDialog(); });
  const dlg = await page.textContent('#overlay');
  check(/Εκκρεμούν 1 για ανέβασμα/.test(dlg) && /Ανέβασμα τώρα/.test(dlg) && /Τελευταίος συγχρονισμός/.test(dlg), 'Ρυθμίσεις: «Εκκρεμούν N» + «Ανέβασμα τώρα» + ώρα συγχρονισμού');
  await page.click('#overlay button:has-text("Ανέβασμα τώρα")');
  await page.waitForFunction(() => Sync.pendingN === 0, null, { timeout: 10000 }).catch(() => { });
  check(await page.evaluate(() => Sync.pendingN) === 0, '«Ανέβασμα τώρα» άδειασε τις εκκρεμότητες');

  // κανένα μυστικό κλειδί
  const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  check(!/service_role|sb_secret_/.test(src), 'κανένα secret key στον κώδικα');

  const errs = logs.filter(l => l.startsWith('pageerror'));
  if (errs.length) console.log(errs.join('\n'));
  await browser.close(); srv.close();
  if (fail.length) { console.log('\nlogs:\n' + logs.slice(-30).join('\n')); process.exit(1); }
  console.log('\nΌλα πέρασαν.');
})().catch(e => { console.error(e); process.exit(1); });
