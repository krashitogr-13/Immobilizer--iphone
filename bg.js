/* Φόντο-«ιστός αστερισμού» (ίδιο με την εφαρμογή των Windows): πυκνό δίκτυο από κόμβους με λεπτές γραμμές
   (3 κοντινότεροι γείτονες) σε όλη την οθόνη. ~40% ανεβαίνει αργά παντού (κανένα άδειο σημείο), οι υπόλοιποι
   «ρουφιούνται» σαν ρεύμα στη σφαίρα της αρχικής (ή στη μικρή σφαίρα της μάρκας): πυκνότερο και φωτεινότερο κοντά της.
   Από κάθε κάρτα (μάρκα ή αντικείμενο) ένα λεπτό νήμα ανεβαίνει στη σφαίρα με 2 φωτάκια.
   Χρήση: const bg = FieldBG.start(canvas, scene);  scene() → {ver, scroll, target:{x,y,r,wide}, sources:[{x,y,key,warm}], la}
   (συντεταγμένες περιεχομένου· τα νήματα χτίζονται ξανά μόνο όταν αλλάξει το ver, σε κάθε καρέ διαβάζεται μόνο το scroll)
   bg.flash(key, warm) — κύμα φωτός ανεβαίνει μέσα από τον ιστό στη σφαίρα, το νήμα της πηγής αναβοσβήνει.
   Κόμβοι ανάλογα με το εμβαδόν (κινητό ~230–300), 30fps, DPR ≤ 1.25 στο κινητό, παύση όταν η σελίδα είναι κρυφή,
   χωρίς δεσμεύσεις μνήμης ανά καρέ, σεβασμός στη «Μείωση κίνησης». */
(function (w) {
  'use strict';
  function mk(n, paint) { const c = document.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d'), n / 2); return c; }
  const sprite = rgb => mk(64, (g, h) => { const gr = g.createRadialGradient(h, h, 0, h, h, h);   // σκληρός πυρήνας + λάμψη
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.17, `rgba(${rgb},1)`); gr.addColorStop(.22, `rgba(${rgb},.42)`);
    gr.addColorStop(.45, `rgba(${rgb},.12)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 2 * h, 2 * h); });
  const soft = rgb => mk(64, (g, h) => { const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 2 * h, 2 * h); });
  const bzv = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
  const sstep = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);

  function start(canvas, sceneFn) {
    const ctx = canvas.getContext('2d');
    const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820);
    const DPR = Math.min(w.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    const SPC0 = sprite('235,242,255'), SPW = sprite('255,205,130'), SFC0 = soft('200,218,255'), SFW = soft('255,210,140');
    // απόχρωση του ιστού με το χρώμα της μάρκας (scene().tint = 'r,g,b' ή null)
    let SPC = SPC0, SFC = SFC0, LINE = 'rgb(160,180,215)', tintKey = null;
    const mixC = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
    function setTint(t) {
      if (t === tintKey) return; tintKey = t;
      if (!t) { SPC = SPC0; SFC = SFC0; LINE = 'rgb(160,180,215)'; return; }
      const c = String(t).split(',').map(Number);
      SPC = sprite(mixC([235, 242, 255], c, .42).join(',')); SFC = soft(mixC([200, 218, 255], c, .6).join(','));
      LINE = 'rgb(' + mixC([190, 210, 245], c, .45).join(',') + ')';
    }
    let W = 0, H = 0, raf = 0, last = 0, lastF = 0, t0 = performance.now(), bgL = null, frames = 0;
    // ---- κόμβοι της ομίχλης
    const MAXN = 560; let N = 0;
    const X = new Float32Array(MAXN), Y = new Float32Array(MAXN), AGE = new Float32Array(MAXN), U = new Float32Array(MAXN);
    const SX0 = new Float32Array(MAXN), SY0 = new Float32Array(MAXN);
    const SP = new Float32Array(MAXN), PH = new Float32Array(MAXN), WF = new Float32Array(MAXN), SZ = new Float32Array(MAXN);
    const AL = new Float32Array(MAXN), SS = new Float32Array(MAXN), WARM = new Uint8Array(MAXN), AMB = new Uint8Array(MAXN);
    // γειτονιές (πλέγμα κελιών, κάθε 3 καρέ): έως 3 σύνδεσμοι ανά κόμβο
    const LK = new Int16Array(MAXN * 3).fill(-1), LMAX0 = 118;
    let CELL = 118, LMAX = 118;
    let GW = 1, GH = 1, head = new Int16Array(1), next = new Int16Array(MAXN), lkT = 0;
    const BIN = [new Int16Array(MAXN * 6), new Int16Array(MAXN * 6), new Int16Array(MAXN * 6), new Int16Array(MAXN * 6)], BN = new Int32Array(4);
    const BA = [.1, .175, .27, .39]; // 4.9.5: αχνότερος ιστός
    // κατάσταση εστίασης / κυμάτων / νημάτων
    let fA = 0, FX = 0, FY = 0, FR = 0, haveF = false, lA = 0, ver = null, fils = [];
    const byKey = new Map(), shots = [], waves = [];

    // ~40% των κόμβων είναι «υπόβαθρο»: ανεβαίνουν αργά σε όλη την οθόνη (κανένα άδειο σημείο).
    // Οι υπόλοιποι γεννιούνται κάτω/στα πλάγια (SX0, SY0) και ακολουθούν μια καμπύλη-«ρεύμα» (πρόοδος U) προς το
    // κάτω ημισφαίριο της σφαίρας· οι καμπύλες συγκλίνουν, άρα το δίκτυο πυκνώνει κοντά της. Χωρίς σφαίρα: απλή άνοδος.
    function spawn(i, init) {
      if (AMB[i]) {
        SX0[i] = -.04 * W + Math.random() * 1.08 * W; SY0[i] = H + 10 + Math.random() * 30; SP[i] = 5 + Math.random() * 7;
        PH[i] = Math.random() * 6.283; WF[i] = .12 + Math.random() * .25; U[i] = 0;
        SZ[i] = Math.random() < .07 ? 1.6 : .75 + Math.random() * .45; WARM[i] = Math.random() < .18 ? 1 : 0;
        AGE[i] = init ? Math.random() * (H + 70) / SP[i] : 0; if (init && AGE[i] < 2.5) AGE[i] += 2.5; return;
      }
      const top = fA > .2 ? Math.min(H * .8, Math.max(FY + FR * 2, H * .2)) : H * .2;
      if (Math.random() < .68) { SX0[i] = -.05 * W + Math.random() * 1.1 * W; SY0[i] = H * (.86 + Math.random() * .2); }
      else { SX0[i] = Math.random() < .5 ? -20 : W + 20; SY0[i] = top + Math.random() * (H - top); }
      SP[i] = 11 + Math.random() * 13; PH[i] = Math.random() * 6.283; WF[i] = .15 + Math.random() * .3;
      SZ[i] = Math.random() < .08 ? 1.7 : .8 + Math.random() * .5; WARM[i] = Math.random() < .18 ? 1 : 0;
      if (init) { U[i] = Math.random(); AGE[i] = 2 + U[i] * (SY0[i] + 40) / SP[i]; } else { U[i] = 0; AGE[i] = 0; }
    }
    // full=false: μόνο αλλαγή μεγέθους (π.χ. η μπάρα του Safari μαζεύεται) — οι κόμβοι μένουν στη θέση τους
    function build(full) {
      const W0 = W, H0 = H;
      W = canvas.clientWidth || w.innerWidth; H = canvas.clientHeight || w.innerHeight;
      if (!full && W0 === W && H0 === H && bgL) return;
      if (!full && (W0 !== W || Math.abs(H0 - H) > 160)) full = true;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      bgL = document.createElement('canvas'); bgL.width = canvas.width; bgL.height = canvas.height;
      const g = bgL.getContext('2d'); g.scale(DPR, DPR);
      const gr = g.createRadialGradient(W * .5, H * .25, 0, W * .5, H * .25, Math.max(W, H) * .95);
      gr.addColorStop(0, '#070B16'); gr.addColorStop(.55, '#05080F'); gr.addColorStop(1, '#04060A'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // 4.9.5: εντονότερη βινιέτα
      const vg = g.createRadialGradient(W * .5, H * .42, 0, W * .5, H * .42, Math.max(W, H) * .78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.45, 'rgba(0,0,0,.15)'); vg.addColorStop(.8, 'rgba(0,0,0,.6)'); vg.addColorStop(1, 'rgba(0,0,0,.9)');
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      if (full) {
        N = Math.max(220, Math.min(550, Math.round(W * H / 1150)));   // 390×844 → ~286, 360×780 → ~244
        // απόσταση συνδέσμων ανάλογη με τη μέση απόσταση των κόμβων (στο κινητό ~80px)
        LMAX = Math.max(72, Math.min(LMAX0, Math.sqrt(W * H / N) * 2.4)); CELL = LMAX;
        for (let i = 0; i < N; i++) { AMB[i] = i % 5 < 2 ? 1 : 0; spawn(i, true); }
      }
      GW = Math.ceil(W / CELL) + 1; GH = Math.ceil(H / CELL) + 1; head = new Int16Array(GW * GH); lkT = 0;
    }

    function links() {     // κοντινότεροι 3 γείτονες μέσα στο LMAX, μέσα από πλέγμα κελιών
      head.fill(-1);
      for (let i = 0; i < N; i++) {
        const cx = Math.floor(X[i] / CELL), cy = Math.floor(Y[i] / CELL);
        if (AL[i] < .02 || cx < 0 || cy < 0 || cx >= GW || cy >= GH) { next[i] = -2; continue; }
        const c = cy * GW + cx; next[i] = head[c]; head[c] = i;
      }
      for (let i = 0; i < N; i++) {
        LK[i * 3] = LK[i * 3 + 1] = LK[i * 3 + 2] = -1; if (next[i] === -2) continue;
        const cx = Math.floor(X[i] / CELL), cy = Math.floor(Y[i] / CELL); let b0 = -1, b1 = -1, b2 = -1, d0 = LMAX * LMAX, d1 = d0, d2 = d0;
        for (let yy = cy - 1; yy <= cy + 1; yy++) { if (yy < 0 || yy >= GH) continue;
          for (let xx = cx - 1; xx <= cx + 1; xx++) { if (xx < 0 || xx >= GW) continue;
            for (let j = head[yy * GW + xx]; j >= 0; j = next[j]) { if (j === i) continue;
              const d = (X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2;
              if (d < d0) { d2 = d1; b2 = b1; d1 = d0; b1 = b0; d0 = d; b0 = j; } else if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = j; } else if (d < d2) { d2 = d; b2 = j; } } } }
        LK[i * 3] = b0; LK[i * 3 + 1] = b1; LK[i * 3 + 2] = b2;
      }
    }

    function buildFils(S) {
      const keep = new Map(byKey); byKey.clear(); fils = [];
      const T = S.target, src = S.sources || [];
      if (!T || !src.length) return;
      let x0 = 1e9, x1 = -1e9; for (const s of src) { if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; }
      const mid = (x0 + x1) / 2, half = Math.max(60, (x1 - x0) / 2);
      for (const s of src) {
        const u = Math.max(-1, Math.min(1, (s.x - mid) / half)), h = hash(s.key);
        const th = (u * .95 + (h - .5) * .16) * (T.wide ? 1.2 : 1);
        const ex = T.x + Math.sin(th) * T.r * .92, ey = T.y + Math.cos(th) * T.r * .92;
        const sx = s.x, sy = s.y, dy = Math.max(40, sy - ey);
        const p = [sx, sy, sx + (h - .5) * 40, sy - dy * .5, ex + Math.sin(th) * dy * .42, ey + Math.cos(th) * dy * .42, ex, ey];
        const path = new Path2D(); path.moveTo(p[0], p[1]); path.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
        const warm = !!s.warm, col = warm ? '250,205,130' : tintKey ? mixC([175, 205, 255], String(tintKey).split(',').map(Number), .5).join(',') : '175,205,255';
        const gr = ctx.createLinearGradient(sx, sy, ex, ey);
        gr.addColorStop(0, `rgba(${col},.22)`); gr.addColorStop(.5, `rgba(${col},.2)`); gr.addColorStop(1, `rgba(${col},.6)`);
        const o = keep.get(s.key);
        const f = { key: s.key, p: p, path: path, grad: gr, warm: warm, minY: Math.min(ey, sy) - 30, maxY: Math.max(ey, sy) + 30,
          ph: h, sp: .1 + h * .05, boost: o ? o.boost : 0, kn: [.3 + h * .08, .62 + h * .06] };
        fils.push(f); byKey.set(s.key, f);
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < (reduce ? 250 : 33)) return; last = now; frames++;
      const dt = reduce ? 0 : Math.min(.1, lastF ? (now - lastF) / 1000 : .033); lastF = now;
      const t = reduce ? 0 : (now - t0) / 1000;
      let S = null; if (sceneFn) try { S = sceneFn(); } catch (e) { S = null; }
      setTint(S && S.tint || null);
      if (S && S.ver !== ver) { ver = S.ver; buildFils(S); }
      const scroll = S ? S.scroll || 0 : 0;
      // εστίαση: η σφαίρα σε συντεταγμένες οθόνης· σβήνει όταν βγει από την οθόνη ή κρυφτεί
      const T = S && S.target; let want = 0;
      if (T && S.la > 0) { const ty = T.y - scroll; want = S.la * sstep((ty + T.r) / (T.r * 2.5)) * sstep((H - ty) / (T.r * 2));
        if (want > .001) { haveF = true; FX = T.x; FY = ty; FR = T.r; } }
      fA += (want - fA) * Math.min(1, dt * 2.5 + (reduce ? 1 : 0)); if (fA < .003 && !want) { fA = 0; }
      lA += (((S && S.la) || 0) - lA) * Math.min(1, dt * 3.5 + (reduce ? 1 : 0));

      // κύματα συγχρονισμού: μέτωπο που ανεβαίνει από κάτω προς τη σφαίρα
      let wF = -1e4, wK = 0, wWarm = false;
      for (let i = waves.length - 1; i >= 0; i--) { const k = (now - waves[i].t0) / 1600; if (k >= 1) { waves.splice(i, 1); continue; }
        const e = 1 - Math.pow(1 - k, 2), top = fA > .05 ? FY : -40; wF = H + 40 - (H + 40 - top) * e; wK = 1 - k * .6; wWarm = waves[i].warm; }

      // ---- κίνηση: άνοδος (χωρίς εστίαση) αναμεμειγμένη με το «ρεύμα» προς τη σφαίρα (με βάρος fA)
      for (let i = 0; i < N; i++) {
        AGE[i] += dt;
        const wob = Math.sin(t * WF[i] + PH[i]);
        const fxx = SX0[i] + wob * 16, fyy = SY0[i] - SP[i] * AGE[i];
        let x = fxx, y = fyy, u = U[i];
        const fa = AMB[i] ? 0 : fA;
        if (fa > .004) {
          const sx = SX0[i], sy = SY0[i], th = Math.max(-1, Math.min(1, (sx - FX) / (W * .45))) * 1.2;
          const st = Math.sin(th), ct = Math.cos(th), ex = FX + st * FR * .9, ey = FY + ct * FR * .9, dy = Math.max(60, sy - ey);
          const c1x = sx, c1y = sy - dy * .45, c2x = ex + st * dy * .5, c2y = ey + ct * dy * .5;
          const len = Math.hypot(sx - ex, sy - ey) * 1.15 + 40;
          u = U[i] = Math.min(1, u + dt * SP[i] * (1.3 - .65 * u) / len);   // πιο αργά κοντά στη σφαίρα → πυκνότερη ομίχλη εκεί
          const px = bzv(sx, c1x, c2x, ex, u) + wob * 12 * (1 - u), py = bzv(sy, c1y, c2y, ey, u);
          x = x * (1 - fa) + px * fa; y = y * (1 - fa) + py * fa;
        }
        // σβήσιμο στο τέλος της διαδρομής (μέσα στη σφαίρα ή ψηλά στην οθόνη) και ομαλή εμφάνιση στην αρχή
        const endF = (1 - sstep((u - .87) / .13)) * fa + sstep((fyy + 30) / 160) * (1 - fa);
        if ((AGE[i] > 2 && endF < .01) || x < -80 || x > W + 80 || y > H + 80) { spawn(i, false); x = SX0[i]; y = SY0[i]; u = 0; }
        X[i] = x; Y[i] = y;
        const fade = Math.min(1, AGE[i] / 2.5) * endF;
        // παντού ορατό· πλουσιότερο/φωτεινότερο κοντά στη σφαίρα
        const up = 1 - Math.min(1, Math.max(0, y / H)), g = AMB[i] ? .3 + up * .15 : fa * (.3 + .7 * Math.pow(u, 1.7)) + (1 - fa) * (.3 + up * .2);
        let wb = 0; if (wK > 0) { const q = (y - wF) / 60; wb = wK * Math.exp(-q * q); }
        const tw = .72 + .28 * Math.sin(t * (1.1 + WF[i] * 4) + PH[i]);
        AL[i] = Math.min(1, (.14 + .62 * g) * tw * fade + wb * .7 * fade);
        SS[i] = SZ[i] * (.85 + .6 * g + wb * .8) * 10;
      }
      if ((lkT -= 1) <= 0) { links(); lkT = 3; }   // γειτονιές κάθε 3 καρέ

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(bgL, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      if (fA > .01) {   // απαλή λάμψη γύρω από τη σφαίρα, εκεί που καταλήγει το ρεύμα
        const s = FR * 7; ctx.globalAlpha = .07 * fA; ctx.drawImage(SFC, FX - s / 2, FY - s * .4, s, s);
      }
      // σύνδεσμοι σε 4 επίπεδα φωτεινότητας (ένα stroke το καθένα)
      BN.fill(0);
      for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) {
        const j = LK[i * 3 + q]; if (j < 0) continue;
        const d = Math.hypot(X[i] - X[j], Y[i] - Y[j]); if (d > LMAX) continue;
        const a = Math.min(AL[i], AL[j]) * (1 - .8 * d / LMAX) * 1.4; if (a < .05) continue;
        const b = a < .16 ? 0 : a < .3 ? 1 : a < .48 ? 2 : 3, n = BN[b]; if (n >= BIN[b].length) continue;
        BIN[b][n] = i; BIN[b][n + 1] = j; BN[b] = n + 2;
      }
      ctx.lineWidth = .8; ctx.strokeStyle = LINE;
      for (let b = 0; b < 4; b++) { if (!BN[b]) continue; ctx.beginPath(); const L = BIN[b];
        for (let q = 0; q < BN[b]; q += 2) { ctx.moveTo(X[L[q]], Y[L[q]]); ctx.lineTo(X[L[q + 1]], Y[L[q + 1]]); }
        ctx.globalAlpha = BA[b]; ctx.stroke(); }
      // κόμβοι
      for (let i = 0; i < N; i++) { if (AL[i] < .015) continue; const s = SS[i];
        ctx.globalAlpha = AL[i] * .7; ctx.drawImage(WARM[i] || (wWarm && wK > 0 && Math.abs(Y[i] - wF) < 50) ? SPW : SPC, X[i] - s / 2, Y[i] - s / 2, s, s); }

      // ---------- νήματα από τις κάρτες προς τη σφαίρα ----------
      if (fils.length && (lA > .01 || shots.length)) {
        ctx.setTransform(DPR, 0, 0, DPR, 0, -scroll * DPR);
        ctx.lineCap = 'round';
        const per = fils.length <= 30 ? 2 : 1, top = scroll, bot = scroll + H;
        for (const f of fils) {
          f.boost *= Math.exp(-dt * 1.6);
          if (f.maxY < top || f.minY > bot) continue;
          const p = f.p, a = lA * .55, bo = f.boost, spr = f.warm ? SPW : SPC;
          if (a + bo < .01) continue;
          ctx.globalAlpha = Math.min(1, a * (1 + bo * 1.8)); ctx.strokeStyle = f.grad; ctx.lineWidth = 1.2 + bo * 2; ctx.stroke(f.path);
          let s = 130 + bo * 110; ctx.globalAlpha = Math.min(1, (.16 + .06 * Math.sin(t * 1.4 + f.ph * 6) + bo * .5) * a);
          ctx.drawImage(f.warm ? SFW : SFC, p[0] - s / 2, p[1] - s / 2, s, s);
          s = 12 + 3 * Math.sin(t * 2 + f.ph * 6); ctx.globalAlpha = .5 * a; ctx.drawImage(spr, p[6] - s / 2, p[7] - s / 2, s, s);
          for (let q = 0; q < 2; q++) { const u = f.kn[q], x = bzv(p[0], p[2], p[4], p[6], u), y = bzv(p[1], p[3], p[5], p[7], u);
            s = 13 + 3 * Math.sin(t * 1.7 + q + f.ph * 9); ctx.globalAlpha = Math.min(1, (.55 + bo) * a); ctx.drawImage(spr, x - s / 2, y - s / 2, s, s); }
          if (!reduce) for (let k = 0; k < per; k++) {
            const tt = (t * f.sp + f.ph + k / per) % 1, fin = Math.min(1, tt * 6, (1 - tt) * 10) * a;
            for (let q = 0; q < 5; q++) {
              const ts = tt - q * .016; if (ts < 0) break;
              const x = bzv(p[0], p[2], p[4], p[6], ts), y = bzv(p[1], p[3], p[5], p[7], ts), sz = q ? 10 - q * 1.3 : 22;
              ctx.globalAlpha = fin * (1 - q / 5) * .85; ctx.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
            }
          }
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const sh = shots[i], f = byKey.get(sh.key), k = (now - sh.t0) / sh.dur;
          if (!f || k >= 1) { shots.splice(i, 1); continue; }
          const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p = f.p, spr = sh.warm ? SPW : SPC;
          const hx = bzv(p[0], p[2], p[4], p[6], e), hy = bzv(p[1], p[3], p[5], p[7], e);
          ctx.globalAlpha = .5; ctx.drawImage(sh.warm ? SFW : SFC, hx - 40, hy - 40, 80, 80);
          for (let q = 0; q < 16; q++) {
            const ts = e - q * .016; if (ts < 0) break;
            const x = bzv(p[0], p[2], p[4], p[6], ts), y = bzv(p[1], p[3], p[5], p[7], ts), sz = q ? 22 - q * 1.1 : 56;
            ctx.globalAlpha = 1 - q / 16; ctx.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
          }
        }
        ctx.lineCap = 'butt';
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    function run() { cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame); }
    let rt = 0;
    w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(false); ver = null; run(); }, 150); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else { lastF = 0; run(); } });
    build(true); run();
    return {
      flash: function (key, warm) {
        if (waves.length < 3) waves.push({ t0: performance.now(), warm: !!warm });
        const f = key != null && byKey.get(key); if (!f) return false;
        f.boost = 1; if (shots.length >= 6) shots.shift(); shots.push({ key: key, warm: !!warm, t0: performance.now(), dur: 1300 }); return true;
      },
      frames: function () { return frames; },
      nodes: function () { return N; }
    };
  }
  w.FieldBG = { start: start };
})(window);
