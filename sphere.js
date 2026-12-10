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

  function start(canvas, opts) {
    opts = Object.assign({ cx: .5, cy: .5, r: .36, dim: 0, flows: true, transparent: false }, opts || {});
    const ctx = canvas.getContext('2d');
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const DPR = Math.min(w.devicePixelRatio || 1, mobile ? 1.5 : 2);
    let W = 0, H = 0, R = 0, CX = 0, CY = 0, raf = 0, last = 0, t0 = performance.now();
    let nodes = [], edges = [], core = [], flows = [], dust = [];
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
      const dt = prevNow ? Math.min(.1, (now - prevNow) / 1000) : 0; prevNow = now;
      if (!drag || !drag.on) {
        angY += (BASE + spinX) * dt;
        spinX *= Math.exp(-dt * 1.4); if (Math.abs(spinX) < .002) spinX = 0;
        tilt *= Math.exp(-dt * 2.2);
      }
      coreBoost *= Math.exp(-dt * 2.4);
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
      const ay = angY, ax = .38 + .06 * Math.sin(t * .2) + tilt;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const P = (o) => { const x1 = o.x * cy + o.z * sy, z1 = -o.x * sy + o.z * cy, y1 = o.y * cx - z1 * sx, z2 = o.y * sx + z1 * cx;
        const s = 1 / (1.9 - z2 * .55); return [CX + x1 * R * s * 1.9, CY + y1 * R * s * 1.9, z2]; };
      const pn = nodes.map(P);

      // πυρήνας: λάμψη
      const cr = R * .75 * (1 + coreBoost * .22);
      g = ctx.createRadialGradient(CX, CY, 0, CX, CY, cr);
      const pulse = .85 + .15 * Math.sin(t * 1.3), cb = Math.min(1, coreBoost);
      g.addColorStop(0, `rgba(255,255,255,${Math.min(1, .95 * pulse + cb * .3)})`); g.addColorStop(.12 + cb * .1, `rgba(${235 + cb * 20 | 0},${230 - cb * 12 | 0},${255 - cb * 85 | 0},${.55 * pulse + cb * .35})`);
      g.addColorStop(.4, `rgba(${110 + cb * 120 | 0},${130 + cb * 50 | 0},${200 - cb * 80 | 0},${.16 + cb * .2})`); g.addColorStop(1, 'rgba(40,50,100,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, cr, 0, 6.283); ctx.fill();

      // κύματα (από τον πυρήνα ή από το σημείο αφής): λάμπουν οι κόμβοι που περνάει το μέτωπο
      for (let k = waves.length - 1; k >= 0; k--) {
        const wv = waves[k], age = (now - wv.t0) / 1000;
        if (age > wv.life) { waves.splice(k, 1); continue; }
        wv.front = age * wv.speed; wv.fade = 1 - age / wv.life;
        ctx.strokeStyle = wv.core ? `rgba(205,222,255,${.38 * wv.fade})` : `rgba(230,238,255,${.3 * wv.fade})`;
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(1, wv.front), 0, 6.283); ctx.stroke();
      }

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
        let bo = 0;
        for (const wv of waves) {
          const d = Math.hypot(x - wv.x, y - wv.y), e = (d - wv.front) / 16;
          bo += Math.exp(-e * e) * wv.fade;
          if (!wv.core) bo += Math.max(0, 1 - d / (R * .65)) * wv.fade * .9; // κοντινοί κόμβοι στο σημείο αφής
        }
        bo = Math.min(1.1, bo * .75);
        const a = Math.min(1, (.25 + .75 * f) * tw + bo * .8), s = (n.big ? 2.4 : 1.3) * (.7 + .5 * f) * (1 + bo * .7);
        ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${a})`;
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
        if (bo > .25) {
          const h = ctx.createRadialGradient(x, y, 0, x, y, 9 + 6 * bo);
          h.addColorStop(0, `rgba(${base[0]},${base[1]},${base[2]},${.5 * Math.min(1, bo)})`); h.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = h; ctx.fillRect(x - 16, y - 16, 32, 32);
        } else if (n.big && f > .35) {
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
