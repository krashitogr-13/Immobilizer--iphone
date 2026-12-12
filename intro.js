/* Εισαγωγή σε «κρύο» ξεκίνημα — μεταφορά της πλουσιότερης εκδοχής του Android 4.9.5:
   σκούρα παλέτα· δίνη από τις άκρες (0–0.6″) όπου τα σωματίδια «κουμπώνουν» στη σφαίρα· λογότυπα με ουρές-κομήτες,
   κυματισμοί και σπίθες σε κάθε απορρόφηση, αντίθετα τόξα και αργό «ζουμ» (0.5–1.9″)· φόρτιση, κρουστικό κύμα και
   έκρηξη (1.9–2.6″)· δαχτυλίδι προόδου με φωτεινή κεφαλή· τίτλος γράμμα-γράμμα.
   ~2,6″ — το ρολόι ξεκινά από το 1ο σχεδιασμένο καρέ· πάτημα = παράλειψη· δίχτυ ασφαλείας 5″·
   «Μείωση κίνησης» → σύντομο σβήσιμο. 30fps, παύση όταν η σελίδα είναι κρυφή.
   Χρήση: Intro.play() → Promise (όταν τελειώσει)· Intro.logos([HTMLImageElement|null, ...])· Intro.target(x, y, r)· Intro.skip() */
(function (w) {
  'use strict';
  const TOTAL = 2.6, OPEN_AT = 1.9, OPEN = TOTAL - OPEN_AT, PULL_AT = .5, FLY = .55, CONVERGE = .6, SAFETY = 5000;
  const N = 170, NC = 90, VORT = 56, EXPL = 72, SPARKS = 10, TRAIL = 16, TITLE = 'IMMOBILIZER';
  const EDGE = '170,195,235', NODE_W = '255,205,130', NODE_C = '214,228,250', DOT = '190,212,245',
    TR_W = '255,205,135', TR_C = '170,205,255', RING = '169,196,245', GOLD = '255,206,130', HEAD = '232,240,255', EMBER = '255,112,60';
  let el = null, cv = null, ctx = null, done = null, finished = false, running = false;
  let W = 0, H = 0, DPR = 1, t0 = 0, last = 0, raf = 0, skipAt = -1, safety = 0, openT = -1, flashT = -10, fill = 0, lastT = 0;
  let logos = [], tgt = null, holdT = null, dur = 0;
  const nodes = [], core = [], vort = [], expl = [], edges = [];
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = k => { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); };
  const glowC = {};
  function glow(rgb) { // radial sprite (μία φορά ανά χρώμα)
    if (glowC[rgb]) return glowC[rgb];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.35, `rgba(${rgb},.35)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (glowC[rgb] = c);
  }

  function size() {
    W = w.innerWidth; H = w.innerHeight;
    DPR = Math.min(w.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function build() {
    const r = rng(77), ga = Math.PI * (3 - Math.sqrt(5)), q = rng(991);
    nodes.length = core.length = vort.length = expl.length = edges.length = 0;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), th = i * ga + (r() - .5) * .25;
      const a = q() * 6.2831855, d = .8 + q() * .45;
      nodes.push({ x: Math.cos(th) * rr, y: y, z: Math.sin(th) * rr, big: r() < .09, warm: r() < .18, tw: r() * 6.28,
        sd: q() * .14, sw: 1.6 + q() * 1.8, sx: Math.cos(a) * d, sy: Math.sin(a) * d });
    }
    const seen = new Set();
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const ds = nodes.map((m, j) => [(m.x - n.x) ** 2 + (m.y - n.y) ** 2 + (m.z - n.z) ** 2, j]).sort((p, s) => p[0] - s[0]);
      for (let k = 1; k <= 3; k++) { const j = ds[k][1], key = Math.min(i, j) + ':' + Math.max(i, j); if (!seen.has(key)) { seen.add(key); edges.push([i, j]); } }
    }
    for (let i = 0; i < NC; i++) {
      const u = q(), v = q(), rad = Math.pow(q(), 1.8) * .78, th = u * 6.283, ph = Math.acos(2 * v - 1);
      core.push({ x: rad * Math.sin(ph) * Math.cos(th), y: rad * Math.cos(ph), z: rad * Math.sin(ph) * Math.sin(th), s: .6 + q() * 1.8, p: q() * 6.28 });
    }
    for (let i = 0; i < VORT; i++) vort.push({ a: q() * 6.2831855, r: .75 + q() * .45, d: q() * .28, s: 2.2 + q() * 1.6 });
    for (let i = 0; i < EXPL; i++) { const a = q() * 6.2831855; expl.push({ c: Math.cos(a), s: Math.sin(a), v: .35 + q() * .65, l: 10 + q() * 26 }); }
  }
  function layoutLogos() {
    const n = logos.length, gap = n > 1 ? Math.min(.22, (OPEN_AT - .04 - FLY - PULL_AT) / (n - 1)) : 0;
    logos.forEach((l, k) => { l.ang = -Math.PI / 2 + k * 6.2831855 / Math.max(1, n) + .4; l.st = Math.max(PULL_AT + k * gap, lastT + .12); l.landT = -1; });
  }
  function logoPath(l, k, cx, cy) {
    const big = Math.max(W, H) * .72, sx = W * .5 + Math.cos(l.ang) * big, sy = H * .44 + Math.sin(l.ang) * big;
    const dx = cx - sx, dy = cy - sy, sg = k % 2 === 0 ? .55 : -.45;
    return [sx, sy, (sx + cx) / 2 - dy * sg, (sy + cy) / 2 + dx * sg, cx, cy];
  }
  const quad = (a, b, c, t) => { const u = 1 - t; return u * u * a + 2 * u * t * b + t * t * c; };
  const flyU = f => f * f * (1.6 - .6 * f);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;
    if (!t0) t0 = now;                    // το ρολόι ξεκινά από το 1ο σχεδιασμένο καρέ
    last = now;
    let t = holdT != null ? holdT : (now - t0) / 1000;
    if (skipAt >= 0) t = Math.max(t, OPEN_AT + (t - skipAt) * 2.2); // παράλειψη: γρήγορο άνοιγμα
    if (t >= TOTAL) return finish();
    step(t);
    draw(t);
    if (el && !el._bg) { el._bg = 1; el.style.background = 'transparent'; } // από εδώ ο καμβάς ζωγραφίζει όλο το φόντο
  }
  function step(t) {
    const dt = cl(t - lastT, 0, .1); lastT = t;
    let landed = 0;
    if (openT < 0) {
      for (const l of logos) if (l.landT < 0 && t >= l.st + FLY && l.st + FLY <= OPEN_AT) { l.landT = t; flashT = t; }
      if (t >= OPEN_AT) openT = t;
    }
    for (const l of logos) if (l.landT >= 0) landed++;
    const f = Math.max(cl(t / OPEN_AT, 0, 1) * .85, logos.length ? landed / logos.length : cl(t / OPEN_AT, 0, 1));
    fill += (f - fill) * Math.min(1, dt * 8);
  }

  function draw(t) {
    const opening = openT >= 0, op = opening ? cl((t - openT) / OPEN, 0, 1) : 0;
    const bgA = 1 - cl((op - .25) / .6, 0, 1);
    const grow = .6 + .4 * ease(t / .8), zoom = 1 + .1 * ease((t - .4) / 1.5);
    const charge = !opening ? cl((t - (OPEN_AT - .35)) / .35, 0, 1) : cl(1 - op / .25, 0, 1);
    const c0x = W * .5, c0y = H * .44, r0 = Math.min(W, H) * .25, rb = r0 * grow * zoom * (1 - .05 * charge * charge);
    const mv = ease(op / .8), toHero = opening && tgt && tgt.r > 0;
    let cx = c0x, cy = c0y, r = rb;
    if (toHero) { cx += (tgt.x - c0x) * mv; cy += (tgt.y - c0y) * mv; r = rb + (tgt.r - rb) * mv; } else if (opening) r = rb * (1 + op * .6);
    const sphA = toHero ? 1 - cl((op - .55) / .45, 0, 1) : 1 - cl((op - .2) / .8, 0, 1);
    const lit = .55 + .45 * ease(t / .35), bright = .5 + .5 * fill;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    if (bgA > 0) {
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#070B16'); bg.addColorStop(1, '#04060A');
      ctx.globalAlpha = bgA; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';

    // ---- (α) δίνη: φωτεινές λωρίδες από τις άκρες προς τη σφαίρα
    if (t < .9) {
      const big = Math.max(W, H) * .62;
      for (let i = 0; i < VORT; i++) {
        const v = vort[i], p = (t - v.d) / .5;
        if (p <= 0 || p >= 1) continue;
        const e = p * p * (3 - 2 * p), fade = Math.sin(p * Math.PI);
        ctx.strokeStyle = `rgb(${i % 13 === 0 ? EMBER : i % 5 === 0 ? TR_W : TR_C})`;
        let lx = 0, ly = 0;
        for (let q = 0; q < 6; q++) {
          const ee = e - q * .05; if (ee < 0) break;
          const rad = big * v.r * (1 - ee) + r * .95 * ee, an = v.a + v.s * ee, x = c0x + Math.cos(an) * rad, y = c0y + Math.sin(an) * rad;
          if (q > 0) { ctx.globalAlpha = cl(fade * (1 - q / 6) * .7, 0, 1); ctx.lineWidth = 1.7 - q * .25; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke(); }
          lx = x; ly = y;
        }
      }
    }

    // ---- πυρήνας: αχνός πάγος-μπλε, μεγαλώνει με κάθε μάρκα που απορροφάται
    const pulse = .85 + .15 * Math.sin(t * 1.3), coreR = r * (.6 + .2 * fill), ca = cl((.35 + .65 * fill) * sphA, 0, 1);
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
    g.addColorStop(0, `rgba(214,228,250,${.42 * pulse * ca})`); g.addColorStop(.06, `rgba(170,196,240,${.26 * pulse * ca})`);
    g.addColorStop(.15, `rgba(205,185,140,${.08 * ca})`); g.addColorStop(.4, `rgba(80,105,170,${.08 * ca})`); g.addColorStop(1, 'rgba(40,50,100,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, 6.283); ctx.fill();
    const fa = t - flashT, fl = fa >= 0 && fa <= .45 ? (1 - fa / .45) ** 2 : 0, hot = Math.max(fl * .55, charge * charge * .85) * sphA;
    if (hot > .01) {
      const hr = r * (.5 + .35 * charge);
      g = ctx.createRadialGradient(cx, cy, 0, cx, cy, hr);
      g.addColorStop(0, `rgba(232,240,255,${.84 * hot})`); g.addColorStop(.1, `rgba(185,208,250,${.43 * hot})`);
      g.addColorStop(.28, `rgba(215,190,140,${.13 * hot})`); g.addColorStop(.55, 'rgba(90,110,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, hr, 0, 6.283); ctx.fill();
    }

    // ---- σφαίρα: προβολή
    const ay = t * .5 + .6, ax = .38, cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax), k19 = r * 1.9;
    const P = new Array(N);
    for (let i = 0; i < N; i++) {
      const n = nodes[i], x1 = n.x * cyA + n.z * syA, z1 = -n.x * syA + n.z * cyA, y1 = n.y * cxA - z1 * sxA, z2 = n.y * sxA + z1 * cxA, s = 1 / (1.9 - z2 * .55);
      P[i] = [cx + x1 * k19 * s, cy + y1 * k19 * s, z2, ease((t - n.sd) / CONVERGE)];
    }
    // ακμές
    const edgeK = (.6 + .5 * bright + .4 * charge) * lit * sphA;
    if (edgeK > .01) {
      ctx.lineWidth = .9; ctx.strokeStyle = `rgb(${EDGE})`;
      for (const [a, b] of edges) {
        const A = P[a], B = P[b], al = (.05 + .24 * ((A[2] + B[2]) / 2 + 1) / 2) * edgeK * Math.min(A[3], B[3]);
        if (al < .01) continue;
        ctx.globalAlpha = cl(al, 0, 1); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
    }
    // σωματίδια πυρήνα
    const kc = cl(NC * (.35 + .65 * fill) | 0, 0, NC);
    ctx.fillStyle = `rgb(${DOT})`;
    for (let i = 0; i < kc; i++) {
      const c = core[i], xa = c.x * cyA + c.z * syA, z1 = -c.x * syA + c.z * cyA, ya = c.y * cxA - z1 * sxA, z2 = c.y * sxA + z1 * cxA, s = 1 / (1.9 - z2 * .55);
      const a = (.22 + .3 * ((z2 + 1) / 2)) * (.6 + .4 * Math.sin(t * 1.4 + c.p)) * sphA * lit;
      if (a < .01) continue;
      const ox = cx + xa * k19 * s, oy = cy + ya * k19 * s, rad = Math.min(c.s * .85, 2.2);
      ctx.globalAlpha = a * .14; ctx.beginPath(); ctx.arc(ox, oy, rad * 2.2, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, 6.283); ctx.fill();
    }
    // κόμβοι + σωματίδια που έρχονται σε δίνη από τις άκρες και «κουμπώνουν» πάνω τους
    const span = Math.max(W, H) * .62;
    for (let i = 0; i < N; i++) {
      const n = nodes[i], p = P[i], e = p[3], f = (p[2] + 1) / 2, tw = .75 + .25 * Math.sin(t * 2 + n.tw), col = n.warm ? NODE_W : NODE_C;
      const a = (.2 + .6 * f) * tw * (.5 + .5 * e) * (.6 + .4 * bright + .3 * charge) * sphA * lit;
      if (a >= .01) {
        ctx.globalAlpha = cl(a, 0, 1); ctx.fillStyle = `rgb(${col})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], (n.big ? 2.4 : 1.3) * (.7 + .5 * f), 0, 6.283); ctx.fill();
        if (n.big && f > .35) { const hr = Math.min(12 * f + 4, 9); ctx.globalAlpha = cl(.28 * f * tw * bright * sphA * e, 0, 1); ctx.drawImage(glow(col), p[0] - hr, p[1] - hr, hr * 2, hr * 2); }
      }
      if (e < 1) {
        const ang = n.sw * (1 - e), ox = n.sx * span, oy = n.sy * span;
        const rx = c0x + ox * Math.cos(ang) - oy * Math.sin(ang), ry = c0y + ox * Math.sin(ang) + oy * Math.cos(ang);
        const qx = rx + (p[0] - rx) * e, qy = ry + (p[1] - ry) * e, pa = cl((1 - e) * .85 * (.4 + .6 * f), 0, 1);
        if (pa > .02) {
          const e2 = ease((t - .08 - n.sd) / CONVERGE), a2 = n.sw * (1 - e2);
          const rx2 = c0x + ox * Math.cos(a2) - oy * Math.sin(a2), ry2 = c0y + ox * Math.sin(a2) + oy * Math.cos(a2);
          ctx.strokeStyle = ctx.fillStyle = `rgb(${col})`; ctx.lineWidth = 1;
          ctx.globalAlpha = pa * .45; ctx.beginPath(); ctx.moveTo(rx2 + (p[0] - rx2) * e2, ry2 + (p[1] - ry2) * e2); ctx.lineTo(qx, qy); ctx.stroke();
          ctx.globalAlpha = pa; ctx.beginPath(); ctx.arc(qx, qy, 1.3, 0, 6.283); ctx.fill();
        }
      }
    }

    // ---- (β) δύο αντίθετα περιστρεφόμενα τόξα (με ουρά που σβήνει)
    const arcA = cl((t - .4) / .35, 0, 1) * (1 - cl(op / .3, 0, 1));
    if (arcA > .01) {
      const arcs = [[r * 1.14, t * 2.618, 1.885, '214,228,255', .75 * arcA * (1 + .5 * charge), 1.8, 1], [r * 1.46, -t * 1.833 + .7, 1.379, '255,216,152', .6 * arcA, 1.3, -1]];
      for (const [rr, rot, len, col, al, lw, dir] of arcs) {
        ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = lw;
        for (let h = 0; h < 2; h++) for (let s = 0; s < 6; s++) {
          // ουρά → κεφαλή (κατά τη φορά περιστροφής)
          const k = dir > 0 ? (s + 1) / 6 : 1 - s / 6, a0 = rot + h * Math.PI + len * s / 6;
          ctx.globalAlpha = cl(al * k, 0, 1); ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a0 + len / 6 + .01); ctx.stroke();
        }
      }
    }

    // ---- κυματισμός + σπίθες σε κάθε απορρόφηση
    logos.forEach((l, k) => {
      if (l.landT < 0) return;
      const a = t - l.landT; if (a < 0 || a > .6) return;
      const p = a / .6, q = 1 - p, ep = ease(p);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = cl(.55 * q * q * sphA, 0, 1); ctx.strokeStyle = `rgb(${k % 2 === 0 ? GOLD : RING})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r * (.95 + .85 * ep), 0, 6.283); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.4;
      for (let j = 0; j < SPARKS; j++) {
        const an = l.ang + j * .6283185 + k * .37, c = Math.cos(an), sn = Math.sin(an);
        const d0 = r * (.3 + 1.15 * ep) * (.8 + .04 * ((j * 7 + k) % 6)), d1 = d0 - r * .2 * q;
        ctx.strokeStyle = `rgb(${j % 5 === 0 ? EMBER : k % 2 === 0 ? TR_W : TR_C})`; ctx.globalAlpha = cl(q * .85 * sphA, 0, 1);
        ctx.beginPath(); ctx.moveTo(cx + c * d1, cy + sn * d1); ctx.lineTo(cx + c * d0, cy + sn * d0); ctx.stroke();
      }
    });

    // ---- (γ) άνοιγμα: κρουστικό κύμα + τα σωματίδια εκτινάσσονται προς τα έξω
    if (opening) {
      const q = 1 - op, eo = ease(op), bx = c0x + (cx - c0x) * .3, by = c0y + (cy - c0y) * .3, br = r0 * (1 + op * 3);
      g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, `rgba(232,240,255,${.84 * q * q * .6})`); g.addColorStop(.1, `rgba(185,208,250,${.43 * q * q * .6})`); g.addColorStop(.55, 'rgba(90,110,170,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      const sr = r0 * (1 + eo * 5);
      ctx.strokeStyle = `rgb(${RING})`;
      ctx.globalAlpha = cl(.7 * q * q, 0, 1); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(c0x, c0y, sr, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = cl(.12 * q, 0, 1); ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(c0x, c0y, sr * .97, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = `rgb(${GOLD})`; ctx.globalAlpha = cl(.4 * q * q, 0, 1); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c0x, c0y, r0 * (1 + eo * 3.4), 0, 6.283); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      const big = Math.max(W, H), ee = ease(op / .85), xa = cl(q * (.6 + .4 * q), 0, 1);
      ctx.lineWidth = 1.5;
      for (let i = 0; i < EXPL; i++) {
        const x = expl[i], d1 = r0 * .3 + x.v * ee * big * .75, d0 = d1 - x.l * (.35 + .65 * q);
        if (d0 < 0) continue;
        ctx.strokeStyle = `rgb(${i % 9 === 0 ? EMBER : i % 3 === 0 ? TR_W : TR_C})`; ctx.globalAlpha = xa * .9;
        ctx.beginPath(); ctx.moveTo(c0x + x.c * d0, c0y + x.s * d0); ctx.lineTo(c0x + x.c * d1, c0y + x.s * d1); ctx.stroke();
      }
      const gs = 1 + op * 2.6, gA = .3 * q * q;
      if (gA > .01) {
        ctx.strokeStyle = `rgb(${EDGE})`; ctx.lineWidth = .8; ctx.globalAlpha = gA; ctx.beginPath();
        for (let e = 0; e < edges.length; e += 2) { const [a, b] = edges[e]; ctx.moveTo(c0x + (P[a][0] - cx) * gs, c0y + (P[a][1] - cy) * gs); ctx.lineTo(c0x + (P[b][0] - cx) * gs, c0y + (P[b][1] - cy) * gs); }
        ctx.stroke();
      }
    }

    // ---- δαχτυλίδι προόδου με φωτεινή «κεφαλή»
    const ringA = opening ? 1 - cl(op / .35, 0, 1) : cl((t - .05) / .25, 0, 1);
    if (ringA > .01) {
      const rr = r * 1.3, sweep = 6.2831855 * cl(t / OPEN_AT, 0, 1), a0 = -Math.PI / 2;
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = `rgb(${RING})`; ctx.globalAlpha = .08 * ringA; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.283); ctx.stroke();
      if (sweep > .01) {
        ctx.globalAlpha = .7 * ringA; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a0 + sweep); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        const tl = Math.min(sweep, .52);
        ctx.strokeStyle = `rgb(${HEAD})`; ctx.globalAlpha = .9 * ringA; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(cx, cy, rr, a0 + sweep - tl, a0 + sweep); ctx.stroke();
        const hx = cx + Math.cos(a0 + sweep) * rr, hy = cy + Math.sin(a0 + sweep) * rr, hs = 9 + 2 * Math.sin(t * 18);
        ctx.globalAlpha = ringA; ctx.drawImage(glow(TR_C), hx - hs, hy - hs, hs * 2, hs * 2);
        ctx.fillStyle = `rgb(${HEAD})`; ctx.beginPath(); ctx.arc(hx, hy, 2, 0, 6.283); ctx.fill();
      }
    }

    // ---- ουρές-κομήτες + λογότυπα
    const fadeO = opening ? cl(1 - op / .3, 0, 1) : 1;
    logos.forEach((l, k) => {
      const tf = opening ? Math.min(t, openT) : t;
      if (tf < l.st || l.st + FLY > OPEN_AT) return;
      const f = cl((tf - l.st) / FLY, 0, 1), warm = k % 2 === 0, col = warm ? TR_W : TR_C;
      if (l.landT < 0 && fadeO > 0) {
        const lp = logoPath(l, k, cx, cy), u = flyU(f), fin = ease(f / .15) * fadeO, pts = [];
        for (let q = 0; q < TRAIL; q++) { const us = Math.max(0, u - q * .03); pts.push([quad(lp[0], lp[2], lp[4], us), quad(lp[1], lp[3], lp[5], us)]); if (us <= 0) break; }
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgb(${col})`;
        for (let q = 1; q < pts.length; q++) {
          const kq = 1 - q / TRAIL;
          ctx.beginPath(); ctx.moveTo(pts[q - 1][0], pts[q - 1][1]); ctx.lineTo(pts[q][0], pts[q][1]);
          ctx.globalAlpha = cl(.09 * kq * fin, 0, 1); ctx.lineWidth = 9 * kq; ctx.stroke();
          ctx.globalAlpha = cl(.8 * kq * fin, 0, 1); ctx.lineWidth = .6 + 3.2 * kq; ctx.stroke();
        }
        ctx.globalAlpha = cl(.75 * fin, 0, 1); ctx.drawImage(glow(col), pts[0][0] - 15, pts[0][1] - 15, 30, 30);
        const s = 38 * (1 - .7 * u), a = ease(f / .15) * (1 - cl((f - .8) / .2, 0, 1)) * fadeO;
        drawLogo(l, pts[0][0], pts[0][1], s, a);
      } else if (opening && l.landT >= 0) { // βγαίνουν προς τα έξω και σβήνουν
        const pp = ease(op / .8), dist = Math.max(W, H) * .8 * pp;
        drawLogo(l, cx + Math.cos(l.ang) * dist, cy + Math.sin(l.ang) * dist, 20 + 14 * pp, 1 - op);
      }
    });

    // ---- «IMMOBILIZER» γράμμα-γράμμα, με μια φωτεινή «σάρωση»
    const out = opening ? cl(1 - (t - openT) / .3, 0, 1) : 1;
    if (out > 0) {
      ctx.font = '700 15px -apple-system, "SF Pro Text", system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const ws = [...TITLE].map(c => ctx.measureText(c).width), sp = 5, tot = ws.reduce((a, b) => a + b, 0) + sp * (TITLE.length - 1);
      const ty = H - 54;
      let x = (W - tot) / 2;
      for (let i = 0; i < TITLE.length; i++) {
        const p = cl((t - .2 - i * .07) / .3, 0, 1), a = ease(p) * out;
        if (a > .01) {
          const bump = Math.max(0, 1 - Math.abs(i - (t - 1.25) * 14) / 1.6), gk = Math.max(Math.sin(p * Math.PI), .7 * bump) * out;
          if (gk > .01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = cl(gk * .32, 0, 1); ctx.drawImage(glow(TR_C), x + ws[i] / 2 - 11, ty - 11, 22, 22); }
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.fillStyle = '#8F9BBD'; ctx.fillText(TITLE[i], x, ty);
          if (gk > .01) { ctx.globalAlpha = cl(gk * .8, 0, 1); ctx.fillStyle = `rgb(${HEAD})`; ctx.fillText(TITLE[i], x, ty); }
        }
        x += ws[i] + sp;
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function drawLogo(l, x, y, s, a) {
    if (a <= .01 || s <= 1) return;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = cl(a * .35, 0, 1);
    ctx.drawImage(glow('200,220,255'), x - s, y - s, s * 2, s * 2);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = cl(a, 0, 1);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, s / 2, 0, 6.283); ctx.fill();
    try { const q = s * .64; ctx.drawImage(l.img, x - q / 2, y - q / 2, q, q); } catch (e) { }
    ctx.globalAlpha = 1;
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
    logos: function (list) { if (openT >= 0) return; logos = (list || []).filter(Boolean).slice(0, 10).map(img => ({ img: img })); layoutLogos(); },
    /** πού βρίσκεται η σφαίρα της αρχικής (για άνοιγμα χωρίς ραφή) */
    target: function (x, y, r) { tgt = { x: x, y: y, r: r }; },
    /** μόνο για δοκιμές: «παγώνει» την εισαγωγή σε μια στιγμή (null = κανονικά) */
    hold: function (t) { holdT = t; },
    get duration() { return dur; },
    get running() { return running; },
    get time() { return t0 ? (performance.now() - t0) / 1000 : 0; },
  };
})(window);
