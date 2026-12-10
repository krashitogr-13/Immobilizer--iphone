/* Εισαγωγή σε «κρύο» ξεκίνημα (όπως στο Android 4.8): σκοτεινή οθόνη, σωματίδια έρχονται από παντού και «υφαίνουν»
   τη σφαίρα-αστερισμό· τα λογότυπα των μαρκών εμφανίζονται γύρω της και ρουφιούνται ένα-ένα με φωτεινά ίχνη,
   ενώ ένα λεπτό δαχτυλίδι γεμίζει· στο τέλος η σφαίρα «ανοίγει» με λάμψη και αποκαλύπτει την αρχική.
   ~2,6″ — το ρολόι ξεκινά από το 1ο σχεδιασμένο καρέ· πάτημα = παράλειψη· δίχτυ ασφαλείας 5″·
   «Μείωση κίνησης» → σύντομο σβήσιμο. 30fps, παύση όταν η σελίδα είναι κρυφή.
   Χρήση: Intro.play() → Promise (όταν τελειώσει)· Intro.logos([HTMLImageElement|null, ...])· Intro.target(x, y, r)· Intro.skip() */
(function (w) {
  'use strict';
  const TOTAL = 2.6, OPEN_AT = 1.9, PULL_AT = .6, FLY = .4, SAFETY = 5000;
  let el = null, cv = null, ctx = null, done = null, finished = false, running = false;
  let W = 0, H = 0, DPR = 1, t0 = 0, last = 0, raf = 0, skipAt = -1, safety = 0;
  let logos = [], tgt = null, holdT = null, dur = 0;
  const nodes = [], core = [];
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3);
  const inout = k => k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

  function size() {
    W = w.innerWidth; H = w.innerHeight;
    DPR = Math.min(w.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function build() {
    const r = rng(77), N = 170, ga = Math.PI * (3 - Math.sqrt(5));
    nodes.length = 0; core.length = 0;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), th = i * ga;
      // αφετηρία: τυχαία σε όλη την οθόνη και λίγο έξω από αυτή
      const a = r() * 6.283, d = .55 + r() * .75;
      nodes.push({ x: Math.cos(th) * rr, y: y, z: Math.sin(th) * rr, sx: .5 + Math.cos(a) * d, sy: .5 + Math.sin(a) * d * 1.3,
        dl: r() * .35, big: r() < .1, warm: r() < .18, tw: r() * 6.28 });
    }
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, rad = Math.pow(r(), 1.6) * .55; core.push({ a: a, r: rad, s: .4 + r() * .9, ph: r() * 6.28 }); }
    // γείτονες (σταθεροί, από την τελική θέση στη σφαίρα)
    for (const n of nodes) {
      const ds = nodes.map((m, j) => [(m.x - n.x) ** 2 + (m.y - n.y) ** 2 + (m.z - n.z) ** 2, j]).sort((p, q) => p[0] - q[0]);
      n.nb = [ds[1][1], ds[2][1], ds[3][1]];
    }
  }

  function center(open) {
    let cx = W / 2, cy = H * .44, R = Math.min(W, H) * .26;
    if (tgt && open > 0) { const k = inout(open); cx += (tgt.x - cx) * k; cy += (tgt.y - cy) * k; R += (tgt.r - R) * k; }
    return [cx, cy, R];
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;
    if (!t0) t0 = now;                    // το ρολόι ξεκινά από το 1ο σχεδιασμένο καρέ
    last = now;
    let t = holdT != null ? holdT : (now - t0) / 1000;
    if (skipAt >= 0) t = Math.max(t, OPEN_AT + (t - skipAt) * 2.2); // παράλειψη: γρήγορο άνοιγμα
    if (t >= TOTAL) return finish();
    draw(t);
    if (el && !el._bg) { el._bg = 1; el.style.background = 'transparent'; } // από εδώ ο καμβάς ζωγραφίζει όλο το φόντο
  }

  function draw(t) {
    const open = t > OPEN_AT ? (t - OPEN_AT) / (TOTAL - OPEN_AT) : 0;
    const [CX, CY, R] = center(open);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#010409'; ctx.fillRect(0, 0, W, H);
    // απαλό φόντο
    const bgG = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * .8);
    bgG.addColorStop(0, '#0a1530'); bgG.addColorStop(.6, '#040813'); bgG.addColorStop(1, '#010307');
    ctx.fillStyle = bgG; ctx.fillRect(0, 0, W, H);

    // πόσα λογότυπα έχουν «ρουφηχτεί» → φωτεινότητα πυρήνα
    const L = logos.length, span = OPEN_AT - PULL_AT - FLY;
    let absorbed = 0;
    for (let i = 0; i < L; i++) { const st = PULL_AT + (L > 1 ? span * i / (L - 1) : span / 2); if (t > st + FLY) absorbed++; }
    const glow = .35 + .65 * (L ? absorbed / L : Math.min(1, t / OPEN_AT));

    // ---- σφαίρα: κόμβοι πετάνε στις θέσεις τους
    const ay = t * .5, ax = .38, cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax);
    const burst = open > 0 ? ease(open) : 0;
    const P = new Array(nodes.length);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const x1 = n.x * cyA + n.z * syA, z1 = -n.x * syA + n.z * cyA, y1 = n.y * cxA - z1 * sxA, z2 = n.y * sxA + z1 * cxA;
      const k = ease((t - n.dl) / .8);
      const ex = CX + x1 * R * (1 + burst * 2.4), ey = CY + y1 * R * (1 + burst * 2.4);
      const x = n.sx * W + (ex - n.sx * W) * k, y = n.sy * H + (ey - n.sy * H) * k;
      P[i] = [x, y, (z2 + 1) / 2, k];
    }
    ctx.globalCompositeOperation = 'lighter';
    // γραμμές (όταν έχουν σχεδόν φτάσει)
    ctx.lineWidth = .8;
    ctx.beginPath();
    let la = 0;
    for (let i = 0; i < nodes.length; i++) {
      const a = P[i]; if (a[3] < .6) continue;
      for (const j of nodes[i].nb) { if (j < i) continue; const b = P[j]; if (b[3] < .6) continue; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); la++; }
    }
    ctx.strokeStyle = `rgba(175,205,255,${(.22 * Math.min(1, t / .9) * (1 - burst)).toFixed(3)})`;
    if (la) ctx.stroke();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i], p = P[i], tw = .7 + .3 * Math.sin(t * 3 + n.tw);
      const a = Math.min(1, (.25 + .75 * p[2]) * tw * Math.min(1, t * 3)) * (1 - burst * .9);
      ctx.fillStyle = n.warm ? `rgba(255,210,140,${a})` : `rgba(225,235,255,${a})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], (n.big ? 2 : 1.2) * (.7 + .6 * p[2]), 0, 6.283); ctx.fill();
    }
    // πυρήνας
    const cs = Math.min(1, t / .8);
    const cg = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * (.9 + burst * 3));
    cg.addColorStop(0, `rgba(255,255,255,${.85 * cs * glow * (1 - burst * .5)})`);
    cg.addColorStop(.25, `rgba(190,215,255,${.32 * cs * glow})`);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.fillRect(CX - R * 4, CY - R * 4, R * 8, R * 8);
    for (const c of core) {
      const a = c.a + t * (.6 + c.s * .4), rr = c.r * R * (1 + burst * 3);
      ctx.fillStyle = `rgba(255,240,215,${(.5 * cs * glow * (.6 + .4 * Math.sin(t * 4 + c.ph))) * (1 - burst)})`;
      ctx.beginPath(); ctx.arc(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * .8, c.s, 0, 6.283); ctx.fill();
    }

    // ---- δαχτυλίδι προόδου
    const prog = Math.min(1, t / OPEN_AT);
    const rr = R * 1.42;
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.globalAlpha = (1 - burst) * Math.min(1, t * 4);
    ctx.strokeStyle = 'rgba(170,190,240,.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(CX, CY, rr, 0, 6.283); ctx.stroke();
    const rg = ctx.createLinearGradient(CX - rr, CY - rr, CX + rr, CY + rr);
    rg.addColorStop(0, '#ffd58a'); rg.addColorStop(1, '#bfe3ff');
    ctx.strokeStyle = rg; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(CX, CY, rr, -Math.PI / 2, -Math.PI / 2 + prog * 6.283); ctx.stroke();
    ctx.globalAlpha = 1;

    // ---- λογότυπα: εμφανίζονται γύρω και ρουφιούνται ένα-ένα με ίχνος φωτός
    const orbit = Math.min(W * .44, R * 2.35);
    for (let i = 0; i < L; i++) {
      const lg = logos[i]; if (!lg) continue;
      const appear = .15 + i * .06, st = PULL_AT + (L > 1 ? span * i / (L - 1) : span / 2);
      if (t < appear) continue;
      const ang = -Math.PI / 2 + i * 6.283 / L + t * .25;
      const ox = CX + Math.cos(ang) * orbit, oy = CY + Math.sin(ang) * orbit * .92;
      const k = Math.max(0, Math.min(1, (t - st) / FLY));
      if (k >= 1) continue;
      const e = k * k * (3 - 2 * k), fi = Math.min(1, (t - appear) / .25);
      const x = ox + (CX - ox) * e, y = oy + (CY - oy) * e, s = 30 * (1 - .75 * e);
      if (k > 0) { // ίχνος φωτός από τη θέση του προς τα πίσω
        ctx.globalCompositeOperation = 'lighter';
        const tr = ctx.createLinearGradient(ox, oy, x, y);
        tr.addColorStop(0, 'rgba(160,200,255,0)'); tr.addColorStop(1, `rgba(220,235,255,${.75 * (1 - k * .4)})`);
        ctx.strokeStyle = tr; ctx.lineWidth = 3 * (1 - e * .5);
        ctx.beginPath(); ctx.moveTo(ox + (CX - ox) * Math.max(0, e - .45), oy + (CY - oy) * Math.max(0, e - .45)); ctx.lineTo(x, y); ctx.stroke();
        const hg = ctx.createRadialGradient(x, y, 0, x, y, s * 1.6);
        hg.addColorStop(0, 'rgba(255,255,255,.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg; ctx.fillRect(x - s * 2, y - s * 2, s * 4, s * 4);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = fi * (1 - e * .6);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, s / 2 + 4, 0, 6.283); ctx.fill();
      try { const q = s * .78; ctx.drawImage(lg, x - q / 2, y - q / 2, q, q); } catch (e2) { }
      ctx.globalAlpha = 1;
    }

    // όνομα εφαρμογής
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, Math.max(0, (t - .3) / .5)) * (1 - burst);
    ctx.fillStyle = '#dfe6ff'; ctx.textAlign = 'center';
    ctx.font = '700 15px -apple-system, "SF Pro Text", system-ui, sans-serif';
    ctx.fillText('Immobilizer', CX, CY + rr + 38);
    ctx.font = '500 12px -apple-system, "SF Pro Text", system-ui, sans-serif';
    ctx.fillStyle = '#8f9bbd'; ctx.fillText('Το αρχείο μου', CX, CY + rr + 57);
    ctx.globalAlpha = 1;

    // ---- άνοιγμα: λάμψη και κυκλική «τρύπα» που αποκαλύπτει την αρχική
    if (burst > 0) {
      const fl = Math.max(0, 1 - open * 2.2);
      if (fl > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(230,240,255,${.35 * fl})`; ctx.fillRect(0, 0, W, H); }
      ctx.globalCompositeOperation = 'destination-out';
      const hole = Math.hypot(W, H) * ease(open) * 1.05;
      const hg = ctx.createRadialGradient(CX, CY, hole * .55, CX, CY, Math.max(1, hole));
      hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  function finish() {
    if (finished) return;
    finished = true; running = false; dur = t0 ? (performance.now() - t0) / 1000 : 0;
    cancelAnimationFrame(raf); clearTimeout(safety);
    document.removeEventListener('visibilitychange', onVis);
    w.removeEventListener('resize', onResize);
    if (el) { el.style.transition = 'opacity .18s'; el.style.opacity = '0'; const e = el; setTimeout(() => e.remove(), 200); }
    el = null;
    document.documentElement.classList.remove('intro-on');
    if (done) done();
  }
  function onVis() { if (document.hidden) cancelAnimationFrame(raf); else if (running) { last = 0; raf = requestAnimationFrame(frame); } }
  function onResize() { if (cv) size(); }

  function play() {
    if (el || finished) return Promise.resolve();
    return new Promise(res => {
      done = res;
      el = document.createElement('div');
      el.className = 'intro';
      el.setAttribute('aria-label', 'Εισαγωγή — πάτα για παράλειψη');
      document.documentElement.classList.add('intro-on');
      const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { // σύντομο σβήσιμο
        el.innerHTML = '<div class="intro-still">Immobilizer</div>';
        document.body.appendChild(el);
        requestAnimationFrame(() => setTimeout(() => { el.style.transition = 'opacity .35s'; el.style.opacity = '0'; setTimeout(finish, 360); }, 250));
        return;
      }
      cv = document.createElement('canvas');
      el.appendChild(cv);
      document.body.appendChild(el);
      ctx = cv.getContext('2d');
      size(); build();
      running = true;
      el.addEventListener('pointerdown', skip);
      document.addEventListener('visibilitychange', onVis);
      w.addEventListener('resize', onResize);
      safety = setTimeout(finish, SAFETY);
      raf = requestAnimationFrame(frame);
    });
  }
  function skip() { if (running && skipAt < 0 && t0) skipAt = (performance.now() - t0) / 1000; else if (running && !t0) finish(); }

  w.Intro = {
    play: play,
    skip: skip,
    /** λογότυπα (εικόνες) που ρουφιούνται — έως 10 */
    logos: function (list) { logos = (list || []).filter(Boolean).slice(0, 10); },
    /** πού βρίσκεται η σφαίρα της αρχικής (για άνοιγμα χωρίς ραφή) */
    target: function (x, y, r) { tgt = { x: x, y: y, r: r }; },
    /** μόνο για δοκιμές: «παγώνει» την εισαγωγή σε μια στιγμή (null = κανονικά) */
    hold: function (t) { holdT = t; },
    get duration() { return dur; },
    get running() { return running; },
    get time() { return t0 ? (performance.now() - t0) / 1000 : 0; },
  };
})(window);
