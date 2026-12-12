/* Σφαίρα-«αστερισμός»: κόμβοι σε 3D σφαίρα που ενώνονται με γραμμές και γυρίζουν αργά,
   λαμπερός πυρήνας από σωματίδια, καμπύλες ροές με φωτάκια που ταξιδεύουν προς τη σφαίρα.
   Χρήση: const s = SphereBG.start(canvas, {cx:.5, cy:.5, r:.36, dim:0}) — 30fps.
   Παύση όταν η καρτέλα είναι κρυφή, όταν ο καμβάς βγει από την οθόνη ή έχει μηδενικό μέγεθος, ή με s.pause().
   s.rebuild() μετά από αλλαγή μεγέθους (γίνεται και αυτόματα), s.stop() για οριστικό σταμάτημα (χωρίς διαρροές).
   Παλμοί συγχρονισμού: s.pulseIn(i) (κομήτης σφαίρα→δαχτυλίδι i), s.pulseOut(i) (δαχτυλίδι→σφαίρα), s.wave(), s.ripple(x,y).
   opts.touch: στοιχείο για σύρσιμο (οριζόντια περιστροφή με αδράνεια, μικρή κλίση)· opts.onArrive(i, dir) όταν φτάνει κομήτης.
   SphereBG.mini(canvas, {warm}) — μικρή σφαίρα ~60 κόμβων χωρίς γραμμές, διάφανη. */
(function (w) {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* 4.9.7/4.9.8: πολύχρωμη σφαίρα — πάγο-μπλε → πορτοκαλί → κόκκινο (κύκλος ~12 s) και ζώνες ανά γεωγραφικό μήκος.
     Πίνακας 256 χρωμάτων μία φορά· ανά καρέ μόνο δείκτες (χρώμα με globalAlpha, λάμψεις από έτοιμα sprites). */
  const HUE_N = 256, HUE_LOOP = 12;
  const STOPS = [[127, 179, 255], [255, 138, 61], [255, 59, 48]];
  const lerp3 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const WHITE = [255, 255, 255];
  const HB = [], HS = {};
  for (let i = 0; i < HUE_N; i++) {
    const k = i * 3 / HUE_N, seg = Math.min(2, k | 0), f0 = k - seg, f = f0 * f0 * (3 - 2 * f0);
    HB.push(lerp3(STOPS[seg], STOPS[(seg + 1) % 3], f));
  }
  const rgbS = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mk = k => HB.map(c => rgbS(lerp3(c, WHITE, k)));
  HS.base = mk(0); HS.node = mk(.18); HS.hi = mk(.42); HS.edge = mk(.28);
  const hidx = ph => ((ph - Math.floor(ph)) * HUE_N | 0) & (HUE_N - 1);
  const lonPhase = (x, z) => (Math.atan2(z, x) / 6.2831855 + 1) * 2;
  // λάμψεις (radial sprites) σε 32 κάδους χρώματος — drawImage αντί για createRadialGradient ανά σωματίδιο
  const SPR = [];
  function glow(b) {
    if (SPR[b]) return SPR[b];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), col = lerp3(HB[b * 8], WHITE, .18), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},1)`); g.addColorStop(.35, `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},.35)`);
    g.addColorStop(1, `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (SPR[b] = c);
  }
  function ihash(n) {
    let x = Math.imul(n, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, -0x7a143595); x ^= x >>> 13;
    return (x & 0xFFFF) / 65535;
  }

  function start(canvas, opts) {
    opts = Object.assign({ cx: .5, cy: .5, r: .36, dim: 0, flows: true, transparent: false }, opts || {});
    const ctx = canvas.getContext('2d');
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const DPR = Math.min(w.devicePixelRatio || 1, mobile ? 1.5 : 2);
    let W = 0, H = 0, R = 0, CX = 0, CY = 0, raf = 0, last = 0, t0 = performance.now();
    let nodes = [], edges = [], core = [], flows = [], dust = [], eOff = [], fil = [];
    const frng = rng(176);
    // περιστροφή (με σύρσιμο + αδράνεια), παλμοί, κομήτες, κύματα
    const BASE = .16;
    let angY = +opts.angle || 0, spinX = 0, tilt = 0, prevNow = 0, coreBoost = 0;
    let drag = null, suppressClick = false, supT = 0;
    const comets = [], waves = [];

    function build() {
      const r = rng(77);
      // κρυμμένος καμβάς (display:none) → κράτα το προηγούμενο μέγεθος, θα ξαναχτιστεί όταν φανεί
      if (canvas.isConnected && (!canvas.clientWidth || !canvas.clientHeight)) return false;
      W = canvas.clientWidth || w.innerWidth; H = canvas.clientHeight || w.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      R = Math.min(W, H) * opts.r; CX = W * opts.cx; CY = H * opts.cy;
      // κόμβοι στην επιφάνεια (fibonacci + λίγος θόρυβος)
      const N = mobile ? 150 : 210, ga = Math.PI * (3 - Math.sqrt(5));
      nodes = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), th = i * ga + (r() - .5) * .25;
        const j = 1 + (r() - .5) * .06;
        nodes.push({ x: Math.cos(th) * rr * j, y: y * j, z: Math.sin(th) * rr * j, big: r() < .09, warm: r() < .18, tw: r() * 6.28 });
      }
      // ακμές: κάθε κόμβος με τους 2-3 πλησιέστερους
      edges = []; const seen = new Set();
      for (let i = 0; i < N; i++) {
        const d = [];
        for (let k = 0; k < N; k++) if (k !== i) {
          const a = nodes[i], b = nodes[k]; d.push([(a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2, k]);
        }
        d.sort((p, q) => p[0] - q[0]);
        const m = 2 + (r() < .4 ? 1 : 0);
        for (let q = 0; q < m; q++) { const k = d[q][1], key = i < k ? i + ':' + k : k + ':' + i; if (!seen.has(key)) { seen.add(key); edges.push([i, k]); } }
      }
      // 4.9.8: σωματίδια-δίνη γύρω από τον y (πυκνότερα και γρηγορότερα κοντά στον άξονα)
      core = [];
      for (let i = 0; i < 120; i++) {
        const rad = .06 + Math.pow(r(), 1.4) * .7, ym = Math.sqrt(Math.max(.01, .64 - rad * rad));
        core.push({ r: rad, th: r() * 6.2831855, w: .35 + .55 / (rad + .25), ym: ym, y0: (r() * 2 - 1) * ym * .7,
          amp: ym * (.1 + .25 * r()), fy: .3 + r() * .6, ph: r() * 6.2831855, s: .7 + r() * .9 });
      }
      for (const n of nodes) n.h = lonPhase(n.x, n.z) + n.y * .25 + 1;
      eOff = edges.map(([a, b]) => { const o1 = nodes[a].h; let d = nodes[b].h - o1; d -= Math.round(d); return o1 + d * .5 + 1; });
      fil = []; for (let j = 0; j < 5; j++) fil.push({ k: -1, t0: -100, dur: .4 });
      // ροές: καμπύλες από αριστερά/δεξιά προς την άκρη της σφαίρας
      flows = [];
      if (opts.flows) {
        const NF = 8;
        for (let i = 0; i < NF; i++) {
          const left = i % 2 === 0, yy = CY + (r() - .5) * H * .55;
          const sx = left ? -20 : W + 20, ex = CX + (left ? -1 : 1) * R * (.55 + r() * .35), ey = CY + (r() - .5) * R * 1.2;
          const c1x = left ? W * (.12 + r() * .1) : W * (.88 - r() * .1), c2x = (sx + ex) / 2;
          flows.push({ p: [[sx, yy], [c1x, yy + (r() - .5) * 60], [c2x, ey + (r() - .5) * 80], [ex, ey]],
            warm: r() < .55, speed: .08 + r() * .1, phase: r(), a: .18 + r() * .2, n: 2 + Math.floor(r() * 2) });
        }
      }
      // σκόνη αστεριών
      dust = [];
      for (let i = 0; i < (mobile ? 60 : 110); i++) dust.push({ x: r() * W, y: r() * H, s: r() * 1.2 + .3, a: r() * .35 + .05, tw: r() * 6.28 });
    }

    function bez(p, t) {
      const u = 1 - t;
      return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
              u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]];
    }

    function frame(now) {
      if (stopped) return;
      if (!canvas.isConnected) { stop(); return; } // ο καμβάς αφαιρέθηκε από τη σελίδα
      raf = requestAnimationFrame(frame);
      if (!W || !H) return;
      if (now - last < 33) return; last = now;
      const t = (now - t0) / 1000;
      const dt = prevNow ? Math.min(.1, (now - prevNow) / 1000) : 0; prevNow = now;
      if (!drag || !drag.on) {
        angY += (BASE + spinX) * dt;
        spinX *= Math.exp(-dt * 1.4); if (Math.abs(spinX) < .002) spinX = 0;
        tilt *= Math.exp(-dt * 2.2);
      }
      coreBoost *= Math.exp(-dt * 2.4);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (opts.transparent) ctx.clearRect(0, 0, W, H); else { ctx.fillStyle = '#04060a'; ctx.fillRect(0, 0, W, H); }
      // απαλό φόντο-λάμψη (4.9.5: σκουρότερη)
      let g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * 2.6);
      g.addColorStop(0, 'rgba(50,68,120,.12)'); g.addColorStop(.5, 'rgba(14,22,46,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (!opts.transparent) for (const d of dust) { ctx.fillStyle = `rgba(200,215,255,${d.a * (.6 + .4 * Math.sin(t * .8 + d.tw))})`; ctx.fillRect(d.x, d.y, d.s, d.s); }

      // περιστροφή 3D + φάση χρώματος (κυρίαρχο = το μέρος της σφαίρας που κοιτάει προς εμάς)
      const ay = angY, ax = .38 + .06 * Math.sin(t * .2) + tilt;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const hph = t / HUE_LOOP, dom = hidx(hph + lonPhase(-sy, cy) + 1), domB = dom >> 3, domC = HB[dom];

      // ροές με φωτάκια
      for (const f of flows) {
        ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]);
        ctx.bezierCurveTo(f.p[1][0], f.p[1][1], f.p[2][0], f.p[2][1], f.p[3][0], f.p[3][1]);
        ctx.strokeStyle = f.warm ? `rgba(240,196,120,${f.a})` : `rgba(190,205,235,${f.a})`; ctx.lineWidth = 1; ctx.stroke();
        for (let k = 0; k < f.n; k++) {
          const tt = ((t * f.speed + f.phase + k / f.n) % 1);
          for (let q = 0; q < 7; q++) {
            const ts = tt - q * .012; if (ts < 0) break;
            const [x, y] = bez(f.p, ts), a = (1 - q / 7) * .9;
            ctx.fillStyle = f.warm ? `rgba(255,214,140,${a})` : `rgba(225,235,255,${a})`;
            ctx.beginPath(); ctx.arc(x, y, q === 0 ? 2.6 : 1.6, 0, 6.283); ctx.fill();
          }
          const [hx, hy] = bez(f.p, tt), h = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14);
          h.addColorStop(0, f.warm ? 'rgba(255,200,110,.45)' : 'rgba(200,220,255,.4)'); h.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = h; ctx.fillRect(hx - 14, hy - 14, 28, 28);
        }
      }

      // γραμμές προς τις επιλογές
      const paths = [];
      if (opts.anchors) {
        const A = opts.anchors() || [];
        A.forEach((an, i) => {
          const dx = an.x - CX, dy = an.y - CY, L = Math.hypot(dx, dy) || 1;
          const ex = CX + dx / L * R * .98, ey = CY + dy / L * R * .98;
          const vert = Math.abs(dy) > Math.abs(dx);
          const p = vert
            ? [[an.x, an.y], [an.x, an.y + (ey - an.y) * .55], [ex + (an.x - ex) * .2, ey + (an.y - ey) * .45], [ex, ey]]
            : [[an.x, an.y], [an.x + (ex - an.x) * .55, an.y], [ex + (an.x - ex) * .45, ey + (an.y - ey) * .2], [ex, ey]];
          const warm = !!an.warm;
          paths[i] = p;
          ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
          ctx.globalAlpha = warm ? .42 : .32; ctx.strokeStyle = HS.base[dom]; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
          for (let k = 0; k < 2; k++) {
            const tt = ((t * .22 + i * .27 + k * .5) % 1);
            for (let q = 0; q < 8; q++) {
              const ts = tt - q * .014; if (ts < 0) break;
              const [x, y] = bez(p, ts), a = (1 - q / 8) * .95;
              ctx.globalAlpha = a; ctx.fillStyle = HS.hi[dom];
              ctx.beginPath(); ctx.arc(x, y, q === 0 ? 2.8 : 1.7, 0, 6.283); ctx.fill();
            }
            const [hx, hy] = bez(p, tt);
            ctx.globalAlpha = .45; ctx.drawImage(glow(domB), hx - 16, hy - 16, 32, 32); ctx.globalAlpha = 1;
          }
        });
      }

      const P = (o) => { const x1 = o.x * cy + o.z * sy, z1 = -o.x * sy + o.z * cy, y1 = o.y * cx - z1 * sx, z2 = o.y * sx + z1 * cx;
        const s = 1 / (1.9 - z2 * .55); return [CX + x1 * R * s * 1.9, CY + y1 * R * s * 1.9, z2]; };
      const pn = nodes.map(P);

      // πυρήνας: χρωματιστή λάμψη που «αναπνέει» (4.9.5/4.9.7: όχι λευκή μπάλα)
      const cr = R * .75 * (1 + coreBoost * .22);
      const pulse = .85 + .15 * Math.sin(t * 1.3), cb = Math.min(1, coreBoost);
      const c0 = lerp3(domC, [214, 228, 250], .35 + cb * .3), c3 = lerp3(domC, [40, 50, 100], .45);
      g = ctx.createRadialGradient(CX, CY, 0, CX, CY, cr);
      g.addColorStop(0, `rgba(${c0[0] | 0},${c0[1] | 0},${c0[2] | 0},${Math.min(1, .42 * pulse + cb * .5)})`);
      g.addColorStop(.06, `rgba(${domC[0] | 0},${domC[1] | 0},${domC[2] | 0},${.26 * pulse + cb * .3})`);
      g.addColorStop(.15, `rgba(${domC[0] | 0},${domC[1] | 0},${domC[2] | 0},${.08 + cb * .15})`);
      g.addColorStop(.4, `rgba(${c3[0] | 0},${c3[1] | 0},${c3[2] | 0},${.08 + cb * .1})`); g.addColorStop(1, 'rgba(40,50,100,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, cr, 0, 6.283); ctx.fill();

      // 4.9.8: πυρήνας-πλάσμα + στροβιλισμοί αντίθετης απόχρωσης, «ανάσα» ~2.4 s, εκλάμψεις κάθε ~4.3 s
      ctx.globalCompositeOperation = 'lighter';
      const rc = R * .38, breath = .5 + .5 * Math.sin(t * 2.6179938), fu = (t + 1.3) % 4.3;
      const flare = fu < .6 ? Math.sin(fu / .6 * Math.PI) ** 2 : 0, pr = rc * (.92 + .12 * breath + .15 * flare);
      const pw = lerp3(domC, WHITE, .12), pd = lerp3(domC, [20, 26, 50], .35), pa = Math.min(1, .6 + .25 * breath + .3 * flare);
      g = ctx.createRadialGradient(CX, CY, 0, CX, CY, pr);
      g.addColorStop(0, `rgba(${pw[0] | 0},${pw[1] | 0},${pw[2] | 0},${.75 * pa})`); g.addColorStop(.3, `rgba(${domC[0] | 0},${domC[1] | 0},${domC[2] | 0},${.55 * pa})`);
      g.addColorStop(.65, `rgba(${pd[0] | 0},${pd[1] | 0},${pd[2] | 0},${.18 * pa})`); g.addColorStop(1, `rgba(${domC[0] | 0},${domC[1] | 0},${domC[2] | 0},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, pr, 0, 6.283); ctx.fill();
      const cA = (dom + 96) & 255, cB = (dom + 160) & 255;
      ctx.globalAlpha = Math.min(1, (.5 + .3 * flare) * .5);
      for (let k = 0; k < 3; k++) {
        const sa = t * 1.4 + k * 2.0943952, orb = rc * (.38 + .1 * Math.sin(t * .9 + k));
        const bx = CX + Math.cos(sa) * orb, by = CY + Math.sin(sa) * orb * .75, br = rc * .5;
        ctx.drawImage(glow((k === 1 ? cB : cA) >> 3), bx - br, by - br, br * 2, br * 2);
      }
      ctx.lineCap = 'round'; ctx.lineWidth = 2;
      ctx.globalAlpha = Math.min(1, .32 * (.7 + .3 * breath) + .25 * flare);
      for (let k = 0; k < 2; k++) {
        const ar = rc * (.55 + .18 * k), st = (k === 0 ? (t * 95) % 360 : 420 - (t * 130) % 360) * Math.PI / 180;
        ctx.strokeStyle = HS.base[k === 0 ? cA : cB];
        ctx.beginPath(); ctx.arc(CX, CY, ar, st, st + 1.92); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

      // κύματα (από τον πυρήνα ή από το σημείο αφής): λάμπουν οι κόμβοι που περνάει το μέτωπο
      for (let k = waves.length - 1; k >= 0; k--) {
        const wv = waves[k], age = (now - wv.t0) / 1000;
        if (age > wv.life) { waves.splice(k, 1); continue; }
        wv.front = age * wv.speed; wv.fade = 1 - age / wv.life;
        ctx.strokeStyle = wv.core ? `rgba(205,222,255,${.38 * wv.fade})` : `rgba(230,238,255,${.3 * wv.fade})`;
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(1, wv.front), 0, 6.283); ctx.stroke();
      }

      ctx.globalCompositeOperation = 'lighter';
      // ακμές (πίσω πιο αχνές), χρώμα από τη ζώνη μήκους
      ctx.lineWidth = .9;
      for (let e = 0; e < edges.length; e++) {
        const [i, k] = edges[e], a = pn[i], b = pn[k], z = (a[2] + b[2]) / 2;
        ctx.globalAlpha = .06 + .30 * ((z + 1) / 2); ctx.strokeStyle = HS.edge[hidx(hph + eOff[e])];
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      // 4.9.8: σωματίδια-δίνη με σύντομα ίχνη, χρώμα από τη γωνία τους
      const K19 = R * 1.9;
      for (const c of core) {
        for (let q = 2; q >= 0; q--) {
          const tau = t - q * .07, th = c.th + c.w * tau, x = c.r * Math.cos(th), z = c.r * Math.sin(th);
          const y = Math.max(-c.ym, Math.min(c.ym, c.y0 + c.amp * Math.sin(tau * c.fy + c.ph)));
          const xa = x * cy + z * sy, z1 = -x * sy + z * cy, ya = y * cx - z1 * sx, z2 = y * sx + z1 * cx, s = 1 / (1.9 - z2 * .55);
          const px = CX + xa * K19 * s, py = CY + ya * K19 * s, f = (z2 + 1) / 2;
          const cbr = Math.max(.35, Math.min(1.25, 1.25 - Math.sqrt(c.r * c.r + y * y) / .8));
          const a = Math.min(1, (.35 + .5 * f) * cbr * (1 - q * .36) * (q ? .6 : 1));
          if (a <= .01) continue;
          const hi = hidx(hph + th * .15915494), rad = c.s * (.8 + .4 * f) * (q ? .75 : 1);
          ctx.globalAlpha = a; ctx.fillStyle = HS.hi[hi];
          ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.283); ctx.fill();
          if (!q) { const gr = rad * 3.2; ctx.globalAlpha = a * .22; ctx.drawImage(glow(hi >> 3), px - gr, py - gr, gr * 2, gr * 2); }
        }
      }
      // 4.9.8: νήματα ενέργειας πυρήνας → τυχαίοι μπροστινοί κόμβοι (~0.3–0.6 s, τρεμοπαίζουν)
      const step = (t * 20) | 0;
      for (let j = 0; j < fil.length; j++) {
        const F = fil[j], p0 = (t - F.t0) / F.dur;
        if (F.k < 0 || p0 > 1 || F.t0 - t > 2) {
          let pick = -1;
          for (let tr = 0; tr < 10; tr++) { const k = Math.min(nodes.length - 1, frng() * nodes.length | 0); if (pn[k][2] > .35) { pick = k; break; } }
          F.k = pick; F.t0 = t + frng() * .35; F.dur = .3 + frng() * .3; continue;
        }
        if (p0 < 0) continue;
        const ex = pn[F.k][0], ey = pn[F.k][1], dx = ex - CX, dy = ey - CY, len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len, ny = dx / len, seed = (F.t0 * 1000 | 0) + j * 7919, bow = (ihash(seed) - .5) * len * .35;
        ctx.beginPath(); ctx.moveTo(CX, CY);
        for (let sg = 1; sg < 7; sg++) {
          const u = sg / 7, env = Math.sin(u * Math.PI), off = bow * env + (ihash(seed + sg * 131 + step * 977) - .5) * len * .12 * env;
          ctx.lineTo(CX + dx * u + nx * off, CY + dy * u + ny * off);
        }
        ctx.lineTo(ex, ey);
        const fa = Math.min(1, Math.sin(p0 * Math.PI) * (.55 + .45 * ihash(step * 13 + j * 101)));
        ctx.strokeStyle = ctx.fillStyle = HS.hi[hidx(hph + nodes[F.k].h)];
        ctx.globalAlpha = fa * .22; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.globalAlpha = fa * .85; ctx.lineWidth = 1; ctx.stroke();
        ctx.globalAlpha = fa; ctx.beginPath(); ctx.arc(ex, ey, 2.2, 0, 6.283); ctx.fill();
      }
      // κόμβοι (μπροστινοί λίγο φωτεινότεροι)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i], [x, y, z] = pn[i], f = (z + 1) / 2, tw = .75 + .25 * Math.sin(t * 2 + n.tw);
        let bo = 0;
        for (const wv of waves) {
          const d = Math.hypot(x - wv.x, y - wv.y), e = (d - wv.front) / 16;
          bo += Math.exp(-e * e) * wv.fade;
          if (!wv.core) bo += Math.max(0, 1 - d / (R * .65)) * wv.fade * .9; // κοντινοί κόμβοι στο σημείο αφής
        }
        bo = Math.min(1.1, bo * .75);
        const hi = hidx(hph + n.h);
        const a = Math.min(1, (.2 + .6 * f) * tw * (1 + .25 * f) + bo * .8), s = (n.big ? 2.4 : 1.3) * (.7 + .5 * f) * (1 + .15 * f) * (1 + bo * .9);
        ctx.globalAlpha = a; ctx.fillStyle = n.warm ? HS.hi[hi] : HS.node[hi];
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
        if (bo > .25) {
          const hr = 6 + 10 * bo; ctx.globalAlpha = Math.min(1, bo * .7); ctx.drawImage(glow(hi >> 3), x - hr, y - hr, hr * 2, hr * 2);
        } else if (n.big && f > .35) {
          const hr = 12 * f + 4; ctx.globalAlpha = .28 * f * tw; ctx.drawImage(glow(hi >> 3), x - hr, y - hr, hr * 2, hr * 2);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // δακτύλιοι-τόξα που γυρίζουν
      ctx.lineCap = 'round';
      ctx.globalAlpha = .5; ctx.strokeStyle = HS.hi[dom]; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.2, .35 + t * .25, 1.35 + t * .25); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.2, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,150,90,.30)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.32, 3.6 - t * .18, 4.3 - t * .18); ctx.stroke();

      // κομήτες: 'in' πυρήνας→δαχτυλίδι (ψυχρό λευκό), 'out' δαχτυλίδι→πυρήνας (χρυσό)
      if (comets.length) {
        ctx.globalCompositeOperation = 'lighter';
        for (let k = comets.length - 1; k >= 0; k--) {
          const c = comets[k], p = paths[c.i];
          let u = (now - c.t0) / 1000 / c.dur;
          if (!p) { comets.splice(k, 1); continue; }
          if (u >= 1) {
            comets.splice(k, 1);
            if (c.dir === 'out') coreBoost = Math.min(1.6, coreBoost + 1.1);
            if (opts.onArrive) try { opts.onArrive(c.i, c.dir); } catch (e) { }
            continue;
          }
          u = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); // ομαλή επιτάχυνση/επιβράδυνση
          // s: 0 = κέντρο σφαίρας, 1 = δαχτυλίδι
          const at = s => s < .22 ? [CX + (p[3][0] - CX) * s / .22, CY + (p[3][1] - CY) * s / .22] : bez(p, 1 - (s - .22) / .78);
          const head = c.dir === 'in' ? u : 1 - u, back = c.dir === 'in' ? -1 : 1;
          const col = c.dir === 'in' ? [225, 238, 255] : [255, 204, 120];
          for (let q = 18; q >= 0; q--) {
            const sq = head + back * q * .016; if (sq < 0 || sq > 1) continue;
            const [x, y] = at(sq), a = (1 - q / 19) * .95;
            ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`;
            ctx.beginPath(); ctx.arc(x, y, q === 0 ? 4.4 : Math.max(.8, 3.2 - q * .13), 0, 6.283); ctx.fill();
          }
          const [hx, hy] = at(head), h = ctx.createRadialGradient(hx, hy, 0, hx, hy, 30);
          h.addColorStop(0, `rgba(255,255,255,.85)`); h.addColorStop(.25, `rgba(${col[0]},${col[1]},${col[2]},.55)`); h.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = h; ctx.fillRect(hx - 30, hy - 30, 60, 60);
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      if (opts.dim) { ctx.fillStyle = `rgba(0,0,0,${opts.dim})`; ctx.fillRect(0, 0, W, H); }
    }

    function addComet(i, dir) {
      if (stopped) return;
      while (comets.length >= 4) comets.shift(); // το πολύ 4 κομήτες
      comets.push({ i: i, dir: dir, t0: performance.now(), dur: 1.15 });
      kick();
    }
    function addWave(x, y, core) {
      if (stopped) return;
      while (waves.length >= 4) waves.shift();
      waves.push({ x: x, y: y, core: core, t0: performance.now(), life: core ? 1.5 : 1.1, speed: core ? R * 1.9 : R * 2.1, front: 0, fade: 1 });
      if (core) coreBoost = Math.min(1.6, coreBoost + .5);
      kick();
    }
    function kick() { if (reduce && active()) { last = 0; frame(performance.now()); cancelAnimationFrame(raf); raf = 0; } }

    // σύρσιμο: οριζόντια κίνηση → περιστροφή· κάθετη → κύλιση της σελίδας (touch-action: pan-y στο στοιχείο)
    const T = opts.touch || null;
    function pDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, a0: angY, tl0: tilt, on: false, dead: false };
    }
    function pMove(e) {
      if (!drag || e.pointerId !== drag.id || drag.dead) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag.dead = true; return; }
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          drag.on = true; drag.x0 = e.clientX; drag.y0 = e.clientY; drag.a0 = angY; drag.tl0 = tilt; spinX = 0;
          try { T.setPointerCapture(e.pointerId); } catch (er) { }
        } else return;
      }
      const k = 1 / Math.max(40, R * 1.6), n = performance.now(), ddt = Math.max(8, n - drag.lt) / 1000;
      const nx = e.clientX - drag.x0, ny = e.clientY - drag.y0;
      angY = drag.a0 + nx * k;
      tilt = Math.max(-.32, Math.min(.32, drag.tl0 + ny * k * .5));
      drag.v = drag.v * .5 + ((e.clientX - drag.lx) * k / ddt) * .5;
      drag.lx = e.clientX; drag.lt = n;
      if (e.cancelable) e.preventDefault();
    }
    function pUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.on) {
        const idle = performance.now() - drag.lt > 120; // κράτησε το δάχτυλο ακίνητο → χωρίς αδράνεια
        spinX = idle ? 0 : Math.max(-7, Math.min(7, drag.v - BASE));
        suppressClick = true; clearTimeout(supT); supT = setTimeout(function () { suppressClick = false; }, 450);
      }
      drag = null;
    }
    function pCancel(e) { if (drag && e.pointerId === drag.id) { if (drag.on) spinX = 0; drag = null; } }
    function onClickCap(e) { if (suppressClick) { suppressClick = false; e.stopPropagation(); e.preventDefault(); } }
    if (T) {
      T.addEventListener('pointerdown', pDown);
      T.addEventListener('pointermove', pMove);
      T.addEventListener('pointerup', pUp);
      T.addEventListener('pointercancel', pCancel);
      T.addEventListener('click', onClickCap, true);
    }

    let stopped = false, paused = false, visible = true, rt = 0, io = null, ro = null, lastW = 0, lastH = 0;
    const active = () => !stopped && !paused && visible && !document.hidden;
    function run() {
      cancelAnimationFrame(raf); raf = 0;
      if (!active()) return;
      if (reduce) { last = 0; frame(performance.now()); cancelAnimationFrame(raf); raf = 0; } else raf = requestAnimationFrame(frame);
    }
    function rebuild() { if (stopped) return; if (build() !== false) { lastW = W; lastH = H; } run(); }
    function onResize() { clearTimeout(rt); rt = setTimeout(rebuild, 150); }
    function onVis() { run(); }
    function stop() {
      if (stopped) return;
      stopped = true; cancelAnimationFrame(raf); raf = 0; clearTimeout(rt); clearTimeout(supT);
      if (T) {
        T.removeEventListener('pointerdown', pDown); T.removeEventListener('pointermove', pMove);
        T.removeEventListener('pointerup', pUp); T.removeEventListener('pointercancel', pCancel);
        T.removeEventListener('click', onClickCap, true);
      }
      comets.length = 0; waves.length = 0;
      w.removeEventListener('resize', onResize);
      w.removeEventListener('orientationchange', onResize);
      document.removeEventListener('visibilitychange', onVis);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      io = ro = null;
    }
    w.addEventListener('resize', onResize);
    w.addEventListener('orientationchange', onResize);
    document.addEventListener('visibilitychange', onVis);
    if ('IntersectionObserver' in w) {
      io = new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; run(); });
      io.observe(canvas);
    }
    // αλλαγή μεγέθους του ίδιου του καμβά (περιστροφή, νέα διάταξη, εμφάνιση μετά από display:none)
    if ('ResizeObserver' in w) {
      ro = new ResizeObserver(function () {
        if (canvas.clientWidth && canvas.clientHeight && (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH)) onResize();
      });
      ro.observe(canvas);
    }
    if (build() !== false) { lastW = W; lastH = H; }
    run();
    return {
      setDim: function (d) { opts.dim = d; },
      pause: function () { paused = true; run(); },
      resume: function () { paused = false; run(); },
      rebuild: rebuild,
      stop: stop,
      pulseIn: function (i) { addComet(i, 'in'); },
      pulseOut: function (i) { addComet(i, 'out'); },
      wave: function () { addWave(CX, CY, true); },
      ripple: function (x, y) { addWave(x, y, false); },
      get angle() { return angY; },
      get dragging() { return !!(drag && drag.on); },
      get comets() { return comets.length; },
      get running() { return !!raf; },
      get stopped() { return stopped; },
    };
  }

  /* Μικρή σφαίρα (π.χ. στην κεφαλίδα μάρκας): ~60 κόμβοι, χωρίς γραμμές, διάφανη, 30fps, παύση όταν δεν φαίνεται. */
  function mini(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d'), DPR = Math.min(w.devicePixelRatio || 1, 2);
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = rng(31), N = 60, ga = Math.PI * (3 - Math.sqrt(5)), nodes = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), th = i * ga;
      nodes.push({ x: Math.cos(th) * rr, y: y, z: Math.sin(th) * rr, big: r() < .12, tw: r() * 6.28 });
    }
    const col = Array.isArray(opts.rgb) ? opts.rgb : opts.warm === true ? [255, 210, 140] : opts.warm === false ? [228, 236, 255] : [210, 222, 250];
    let raf = 0, last = 0, stopped = false, visible = true, W = 0, H = 0, io = null;
    const t0 = performance.now();
    function size() { W = canvas.clientWidth; H = canvas.clientHeight; if (W && H) { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); } }
    function frame(now) {
      if (stopped) return;
      if (!canvas.isConnected) { stop(); return; }
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; last = now;
      if (!W) { size(); if (!W) return; }
      const t = (now - t0) / 1000, R = Math.min(W, H) * .42, CX = W / 2, CY = H / 2;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * .8), pu = .8 + .2 * Math.sin(t * 1.4);
      g.addColorStop(0, `rgba(255,255,255,${.75 * pu})`); g.addColorStop(.22, `rgba(${col[0]},${col[1]},${col[2]},${.3 * pu})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const ay = t * .35, ax = .4, cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      ctx.globalCompositeOperation = 'lighter';
      for (const n of nodes) {
        const x1 = n.x * cy + n.z * sy, z1 = -n.x * sy + n.z * cy, y1 = n.y * cx - z1 * sx, z2 = n.y * sx + z1 * cx;
        const f = (z2 + 1) / 2, tw = .75 + .25 * Math.sin(t * 2 + n.tw), a = Math.min(1, (.3 + .9 * f) * tw);
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`;
        ctx.beginPath(); ctx.arc(CX + x1 * R, CY + y1 * R, (n.big ? 2 : 1.25) * (.65 + .6 * f), 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    const active = () => !stopped && visible && !document.hidden;
    function run() {
      cancelAnimationFrame(raf); raf = 0;
      if (!active()) return;
      if (reduce) { last = 0; frame(performance.now()); cancelAnimationFrame(raf); raf = 0; } else raf = requestAnimationFrame(frame);
    }
    function onVis() { run(); }
    function onResize() { size(); run(); }
    function stop() {
      if (stopped) return;
      stopped = true; cancelAnimationFrame(raf); raf = 0;
      document.removeEventListener('visibilitychange', onVis); w.removeEventListener('resize', onResize);
      if (io) io.disconnect(); io = null;
    }
    document.addEventListener('visibilitychange', onVis); w.addEventListener('resize', onResize);
    if ('IntersectionObserver' in w) { io = new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; run(); }); io.observe(canvas); }
    size(); run();
    return { stop: stop, get running() { return !!raf; }, get stopped() { return stopped; } };
  }
  w.SphereBG = { start: start, mini: mini };
})(window);
