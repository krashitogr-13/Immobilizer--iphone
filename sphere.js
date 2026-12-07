/* Σφαίρα-«αστερισμός»: κόμβοι σε 3D σφαίρα που ενώνονται με γραμμές και γυρίζουν αργά,
   λαμπερός πυρήνας από σωματίδια, καμπύλες ροές με φωτάκια που ταξιδεύουν προς τη σφαίρα.
   Χρήση: const s = SphereBG.start(canvas, {cx:.5, cy:.5, r:.36, dim:0}) — 30fps.
   Παύση όταν η καρτέλα είναι κρυφή, όταν ο καμβάς βγει από την οθόνη ή έχει μηδενικό μέγεθος, ή με s.pause().
   s.rebuild() μετά από αλλαγή μεγέθους (γίνεται και αυτόματα), s.stop() για οριστικό σταμάτημα (χωρίς διαρροές). */
(function (w) {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function start(canvas, opts) {
    opts = Object.assign({ cx: .5, cy: .5, r: .36, dim: 0, flows: true, transparent: false }, opts || {});
    const ctx = canvas.getContext('2d');
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const DPR = Math.min(w.devicePixelRatio || 1, mobile ? 1.5 : 2);
    let W = 0, H = 0, R = 0, CX = 0, CY = 0, raf = 0, last = 0, t0 = performance.now();
    let nodes = [], edges = [], core = [], flows = [], dust = [];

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
      // σωματίδια πυρήνα (μέσα στη σφαίρα, πυκνότερα στο κέντρο)
      core = [];
      const NC = mobile ? 70 : 110;
      for (let i = 0; i < NC; i++) {
        const u = r(), v = r(), rad = Math.pow(r(), 1.8) * .78;
        const th = u * 6.283, ph = Math.acos(2 * v - 1);
        core.push({ x: rad * Math.sin(ph) * Math.cos(th), y: rad * Math.cos(ph), z: rad * Math.sin(ph) * Math.sin(th), s: .6 + r() * 1.8, tw: r() * 6.28, f: .5 + r() * 1.5 });
      }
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
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (opts.transparent) ctx.clearRect(0, 0, W, H); else { ctx.fillStyle = '#04060a'; ctx.fillRect(0, 0, W, H); }
      // απαλό φόντο-λάμψη
      let g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * 2.6);
      g.addColorStop(0, 'rgba(70,90,150,.22)'); g.addColorStop(.5, 'rgba(20,30,60,.10)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (!opts.transparent) for (const d of dust) { ctx.fillStyle = `rgba(200,215,255,${d.a * (.6 + .4 * Math.sin(t * .8 + d.tw))})`; ctx.fillRect(d.x, d.y, d.s, d.s); }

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
          ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
          ctx.strokeStyle = warm ? 'rgba(240,196,120,.42)' : 'rgba(200,215,245,.32)'; ctx.lineWidth = 1.2; ctx.stroke();
          for (let k = 0; k < 2; k++) {
            const tt = ((t * .22 + i * .27 + k * .5) % 1);
            for (let q = 0; q < 8; q++) {
              const ts = tt - q * .014; if (ts < 0) break;
              const [x, y] = bez(p, ts), a = (1 - q / 8) * .95;
              ctx.fillStyle = warm ? `rgba(255,214,140,${a})` : `rgba(230,238,255,${a})`;
              ctx.beginPath(); ctx.arc(x, y, q === 0 ? 2.8 : 1.7, 0, 6.283); ctx.fill();
            }
            const [hx, hy] = bez(p, tt), h = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
            h.addColorStop(0, warm ? 'rgba(255,200,110,.5)' : 'rgba(200,220,255,.45)'); h.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = h; ctx.fillRect(hx - 16, hy - 16, 32, 32);
          }
        });
      }

      // περιστροφή 3D
      const ay = t * .16, ax = .38 + .06 * Math.sin(t * .2);
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const P = (o) => { const x1 = o.x * cy + o.z * sy, z1 = -o.x * sy + o.z * cy, y1 = o.y * cx - z1 * sx, z2 = o.y * sx + z1 * cx;
        const s = 1 / (1.9 - z2 * .55); return [CX + x1 * R * s * 1.9, CY + y1 * R * s * 1.9, z2]; };
      const pn = nodes.map(P);

      // πυρήνας: λάμψη
      g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * .75);
      const pulse = .85 + .15 * Math.sin(t * 1.3);
      g.addColorStop(0, `rgba(255,255,255,${.95 * pulse})`); g.addColorStop(.12, `rgba(220,230,255,${.55 * pulse})`);
      g.addColorStop(.4, 'rgba(110,130,200,.16)'); g.addColorStop(1, 'rgba(40,50,100,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, R * .75, 0, 6.283); ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      // ακμές (πίσω πιο αχνές)
      ctx.lineWidth = .9;
      for (const [i, k] of edges) {
        const a = pn[i], b = pn[k], z = (a[2] + b[2]) / 2, al = .07 + .33 * ((z + 1) / 2);
        ctx.strokeStyle = `rgba(200,215,245,${al})`;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      // σωματίδια πυρήνα
      for (const c of core) {
        const [x, y, z] = P(c), a = (.35 + .45 * ((z + 1) / 2)) * (.6 + .4 * Math.sin(t * c.f + c.tw));
        const h = ctx.createRadialGradient(x, y, 0, x, y, c.s * 5);
        h.addColorStop(0, `rgba(235,240,255,${a})`); h.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = h; ctx.fillRect(x - c.s * 5, y - c.s * 5, c.s * 10, c.s * 10);
      }
      // κόμβοι
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i], [x, y, z] = pn[i], f = (z + 1) / 2, tw = .75 + .25 * Math.sin(t * 2 + n.tw);
        const base = n.warm ? [255, 205, 130] : [235, 242, 255];
        const a = (.25 + .75 * f) * tw, s = (n.big ? 2.4 : 1.3) * (.7 + .5 * f);
        ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${a})`;
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
        if (n.big && f > .35) {
          const h = ctx.createRadialGradient(x, y, 0, x, y, 12 * f + 4);
          h.addColorStop(0, `rgba(${base[0]},${base[1]},${base[2]},${.45 * f * tw})`); h.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = h; ctx.fillRect(x - 16, y - 16, 32, 32);
        }
      }
      ctx.globalCompositeOperation = 'source-over';

      // δακτύλιοι-τόξα που γυρίζουν
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.2, .35 + t * .25, 1.35 + t * .25); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.2, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,196,120,.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(CX, CY, R * 1.32, 3.6 - t * .18, 4.3 - t * .18); ctx.stroke();

      if (opts.dim) { ctx.fillStyle = `rgba(0,0,0,${opts.dim})`; ctx.fillRect(0, 0, W, H); }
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
      stopped = true; cancelAnimationFrame(raf); raf = 0; clearTimeout(rt);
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
      get running() { return !!raf; },
      get stopped() { return stopped; },
    };
  }
  w.SphereBG = { start: start };
})(window);
