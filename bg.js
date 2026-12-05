/* Κινούμενο ψηφιακό φόντο: τελίτσες, γραμμές κυκλώματος, ροές δεδομένων και παλμοί.
   Χρήση: DigitalBG.start(canvasElement, {dim: 0..1})  — ελαφρύ: 30fps, σταματά όταν η καρτέλα είναι κρυφή. */
(function (w) {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function start(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d');
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const DPR = Math.min(w.devicePixelRatio || 1, mobile ? 1.5 : 2);
    let W = 0, H = 0, cell = 7, staticLayer = null, streams = [], traces = [], twinkles = [], raf = 0, last = 0, t0 = performance.now();

    function build() {
      const r = rng(20261205);
      W = canvas.clientWidth || w.innerWidth; H = canvas.clientHeight || w.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      cell = W < 600 ? 6 : 7;
      const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);

      // --- στατικό στρώμα: φόντο, τελίτσες, γραμμές κυκλώματος
      staticLayer = document.createElement('canvas');
      staticLayer.width = canvas.width; staticLayer.height = canvas.height;
      const s = staticLayer.getContext('2d'); s.scale(DPR, DPR);
      const g = s.createRadialGradient(W * .72, H * .35, 0, W * .72, H * .35, Math.max(W, H) * .9);
      g.addColorStop(0, '#06193a'); g.addColorStop(.45, '#030d22'); g.addColorStop(1, '#010409');
      s.fillStyle = g; s.fillRect(0, 0, W, H);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const p = r();
        if (p > .16) continue;
        const a = .05 + r() * .22, sz = r() < .75 ? cell - 4 : cell - 3;
        s.fillStyle = r() < .85 ? `rgba(30,140,255,${a})` : `rgba(80,210,255,${a})`;
        s.fillRect(x * cell + 1, y * cell + 1, sz, sz);
      }
      // γραμμές κυκλώματος (ορθογώνιες διαδρομές)
      traces = [];
      const nT = Math.round((W * H) / 12000);
      for (let i = 0; i < nT; i++) {
        let x = Math.round(r() * cols) * cell, y = Math.round(r() * rows) * cell;
        const pts = [[x, y]], segs = 2 + Math.floor(r() * 4); let horiz = r() < .6;
        for (let k = 0; k < segs; k++) {
          const L = (4 + Math.floor(r() * 18)) * cell * (r() < .5 ? -1 : 1);
          if (horiz) x = Math.max(0, Math.min(W, x + L)); else y = Math.max(0, Math.min(H, y + L));
          pts.push([x, y]); horiz = !horiz;
        }
        let len = 0; const segLen = [];
        for (let k = 1; k < pts.length; k++) { const d = Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]); segLen.push(d); len += d; }
        if (len < cell * 6) continue;
        const a = .10 + r() * .16;
        s.strokeStyle = `rgba(46,220,200,${a})`; s.lineWidth = 1;
        s.beginPath(); s.moveTo(pts[0][0] + .5, pts[0][1] + .5);
        for (let k = 1; k < pts.length; k++) s.lineTo(pts[k][0] + .5, pts[k][1] + .5);
        s.stroke();
        for (const e of [pts[0], pts[pts.length - 1]]) {
          s.beginPath(); s.arc(e[0] + .5, e[1] + .5, 2.2, 0, Math.PI * 2);
          s.strokeStyle = `rgba(80,240,215,${a + .15})`; s.stroke();
        }
        traces.push({ pts, segLen, len, speed: 60 + r() * 140, period: 2 + r() * 4.5, phase: r() * 10 });
      }
      // ροές δεδομένων (πακέτα σε σειρές)
      streams = [];
      for (let y = 0; y < rows; y++) {
        if (r() > .14) continue;
        const n = 1 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) streams.push({
          y: y * cell, x: r() * W, dir: r() < .7 ? 1 : -1, speed: 18 + r() * 70,
          len: 3 + Math.floor(r() * 12), a: .25 + r() * .55, cyan: r() < .3
        });
      }
      // τελίτσες που αναβοσβήνουν
      twinkles = [];
      const nTw = Math.round((W * H) / 9000);
      for (let i = 0; i < nTw; i++) twinkles.push({ x: Math.floor(r() * cols) * cell, y: Math.floor(r() * rows) * cell, f: .3 + r() * 1.2, ph: r() * 6.28 });
    }

    function posOn(tr, d) {
      for (let k = 0; k < tr.segLen.length; k++) {
        if (d <= tr.segLen[k]) {
          const a = tr.pts[k], b = tr.pts[k + 1], f = tr.segLen[k] ? d / tr.segLen[k] : 0;
          return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        }
        d -= tr.segLen[k];
      }
      return tr.pts[tr.pts.length - 1];
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; // ~30fps
      last = now;
      const t = (now - t0) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(staticLayer, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      // απαλή «ανάσα» λάμψης που μετακινείται
      const gx = W * (.62 + .12 * Math.sin(t * .07)), gy = H * (.35 + .1 * Math.cos(t * .05));
      const gl = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * .55);
      gl.addColorStop(0, 'rgba(10,110,255,.10)'); gl.addColorStop(1, 'rgba(10,110,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      // αναβόσβημα
      for (const p of twinkles) {
        const a = Math.max(0, Math.sin(t * p.f + p.ph)) * .5;
        if (a < .04) continue;
        ctx.fillStyle = `rgba(110,215,255,${a})`;
        ctx.fillRect(p.x + 1, p.y + 1, cell - 3, cell - 3);
      }
      // πακέτα δεδομένων
      for (const st of streams) {
        const span = W + st.len * cell * 2;
        let head = ((st.x + st.dir * st.speed * t) % span + span) % span - st.len * cell;
        for (let i = 0; i < st.len; i++) {
          const x = Math.floor((head - st.dir * i * cell) / cell) * cell;
          if (x < -cell || x > W) continue;
          const a = st.a * (1 - i / st.len);
          ctx.fillStyle = st.cyan ? `rgba(120,225,255,${a})` : `rgba(40,150,255,${a})`;
          ctx.fillRect(x + 1, st.y + 1, cell - 3, cell - 3);
        }
      }
      // παλμοί πάνω στις γραμμές
      ctx.globalCompositeOperation = 'lighter';
      for (const tr of traces) {
        const cyc = (t + tr.phase) % tr.period, travel = tr.len / tr.speed;
        if (cyc > travel) continue;
        const d = cyc * tr.speed;
        for (let k = 0; k < 6; k++) {
          const dd = d - k * 5; if (dd < 0) break;
          const [x, y] = posOn(tr, dd);
          const a = (1 - k / 6) * .9;
          ctx.fillStyle = `rgba(110,255,225,${a})`;
          ctx.beginPath(); ctx.arc(x + .5, y + .5, k === 0 ? 2.4 : 1.6, 0, Math.PI * 2); ctx.fill();
        }
        const [hx, hy] = posOn(tr, d);
        const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
        halo.addColorStop(0, 'rgba(50,230,200,.5)'); halo.addColorStop(1, 'rgba(50,230,200,0)');
        ctx.fillStyle = halo; ctx.fillRect(hx - 16, hy - 16, 32, 32);
      }
      ctx.globalCompositeOperation = 'source-over';
      // σκίαση για να διαβάζεται το περιεχόμενο
      if (opts.dim) { ctx.fillStyle = `rgba(0,0,0,${opts.dim})`; ctx.fillRect(0, 0, W, H); }
    }

    function run() { cancelAnimationFrame(raf); if (reduce) { last = 0; frame(performance.now()); cancelAnimationFrame(raf); } else raf = requestAnimationFrame(frame); }
    let rt = 0;
    w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); run(); }, 150); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else run(); });
    build(); run();
    return { setDim: function (d) { opts.dim = d; if (reduce) { last = 0; frame(performance.now()); cancelAnimationFrame(raf); } } };
  }
  w.DigitalBG = { start: start };
})(window);
