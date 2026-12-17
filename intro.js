/* Εισαγωγή «D» (όπως Intro.kt 4.9.14, ~4.45″): συρμάτινη υδρόγειος που γυρίζει, δίνη μπλε/χρυσών κόκκων, τα λογότυπα
   των μαρκών (έως 10) μπαίνουν σε σπείρα με ουρές-κομήτες, κόκκινος πυρήνας που πάλλεται, «IMMOBILIZER».
   Τέλος (3.35″): λάμψη και κάθε μπροστινό τρίγωνο σπάει και πετά προς την κάμερα, ενώ από πίσω φαίνεται η αρχική.
   Ρολόι από το 1ο σχεδιασμένο καρέ· πάτημα/κλικ = κατευθείαν στο θρυμμάτισμα· δίχτυ ασφαλείας 6″· μειωμένη κίνηση → σβήσιμο. */
(function (w) {
  'use strict';
  const INTRO_LOGO = 'icons/intro-logo.webp';
  const SHATTER = 3.35, TOTAL = 4.45, SAFETY = 6000;
  const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
  // γεωμετρία: εικοσάεδρο υποδιαιρεμένο 3×
  const V = [], gt = (1 + Math.sqrt(5)) / 2; let F;
  [[-1,gt,0],[1,gt,0],[-1,-gt,0],[1,-gt,0],[0,-1,gt],[0,1,gt],[0,-1,-gt],[0,1,-gt],[gt,0,-1],[gt,0,1],[-gt,0,-1],[-gt,0,1]].forEach(p => { const l = Math.hypot(p[0], p[1], p[2]); V.push(p.map(v => v / l)); });
  F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for (let s = 0; s < 3; s++) { const m = {}, NF = [];
    const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (m[k] != null) return m[k]; const p = V[a].map((v, i) => (v + V[b][i]) / 2), l = Math.hypot(p[0], p[1], p[2]); V.push(p.map(v => v / l)); return m[k] = V.length - 1; };
    for (const [a, b, c] of F) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); NF.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } F = NF; }
  const ES = new Set(); for (const [a, b, c] of F) for (const [p, q] of [[a, b], [b, c], [c, a]]) ES.add(p < q ? p + ',' + q : q + ',' + p);
  const ED = [...ES].map(s => s.split(',').map(Number));
  const land = v => Math.sin(v[0] * 5.1 + 1) * Math.cos(v[1] * 4.3) + Math.sin(v[2] * 6.2 + v[1] * 2) > 0.75;
  const LAND = V.map(land);
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const DUST = []; for (let i = 0; i < 420; i++) DUST.push([rnd() * 6.283, 0.25 + rnd() * 1.1, rnd(), rnd()]);
  const FALLBACK = [['AU','#bb0a30','#111'],['BMW','#1c69d4','#1c69d4'],['FIAT','#c8102e','#c8102e'],['Ford','#2a6ebb','#003478'],['T','#eb0a1e','#eb0a1e'],['VW','#2a6ebb','#001e50'],['OP','#f7d417','#222'],['CI','#c8102e','#a00'],['KIA','#c4172c','#05141f'],['SK','#4ba82e','#0e3a2f']]
    .map(b => ({ mono: b[0], col: b[1], ink: b[2], img: null }));

  function start(ov, canvas, o) {
    o = o || {};
    let done = false, raf = 0, t0 = 0, skipTo = 0, opened = false, last = 0;
    function finish(fast) {
      if (done) return; done = true; cancelAnimationFrame(raf); clearTimeout(safe);
      if (!opened && o.onOpen) try { o.onOpen(); } catch (e) {}
      ov.classList.add('out');
      setTimeout(function () { ov.remove(); if (o.done) try { o.done(); } catch (e) {} }, fast ? 240 : 360);
    }
    const safe = setTimeout(function () { finish(true); }, SAFETY);
    function skip() { const T = t0 ? (performance.now() - t0) / 1000 + skipTo : 0; if (T < SHATTER - 0.05) skipTo += SHATTER - 0.05 - T; else finish(true); }
    ov.addEventListener('pointerdown', skip);
    w.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { skip(); if (done) w.removeEventListener('keydown', k); } });
    const api = { logos: function () {}, done: function () { return done; }, skip: function () { finish(true); } };
    if (o.reduce) { ov.classList.add('rm'); setTimeout(function () { finish(true); }, 420); return api; }

    let BR = FALLBACK;
    const LOGO = new Image(); LOGO.src = o.logoSrc || INTRO_LOGO;
    api.logos = function (list) {
      if (!list || !list.length) return;
      BR = list.filter(Boolean).slice(0, 10).map(b => { if (b.tagName === 'IMG') return { mono: '', col: '#9fb3d9', ink: '#333', img: b }; let img = null; if (b.logo) { img = new Image(); img.src = b.logo; } return { mono: b.mono || '?', col: b.col || '#2a6ebb', ink: b.col || '#2a6ebb', img: img }; });
    };
    const x = canvas.getContext('2d'), DPR = Math.min(w.devicePixelRatio || 1, 2);
    let W = 0, H = 0, S = 1, CX = 0, CY = 0;
    function size() { W = canvas.clientWidth || w.innerWidth; H = canvas.clientHeight || w.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); S = Math.min(W / 360, H / 640); CX = W / 2; CY = H * 0.45; }
    size(); w.addEventListener('resize', size);
    const pr = V.map(() => [0, 0, 0]);

    function draw(T) {
      x.setTransform(DPR, 0, 0, DPR, 0, 0);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
      // μαύρο φόντο που σβήνει όταν σπάει η σφαίρα (από πίσω η αρχική)
      x.fillStyle = 'rgba(0,0,0,' + (1 - ease((T - 3.55) / 0.7)) + ')'; x.fillRect(0, 0, W, H);
      const n = BR.length, absorbed = BR.filter((b, i) => T > 0.9 + i * 0.17 + 1.0).length;
      const R = 92 * S * (1 + 0.04 * Math.sin(T * 3));
      x.globalCompositeOperation = 'lighter';
      const vs = ease(T / 0.6) * (1 - ease((T - 3.3) / 0.4));
      if (vs > 0) for (const [a0, r0, ph, b] of DUST) { const k = (ph + T * 0.35) % 1, rr = R * (1 + r0 * 2.6 * (1 - k)), ang = a0 + T * (1.4 + 1 / (rr / R)) + (1 - k) * 5;
        const al = vs * (0.15 + 0.55 * k) * (b < 0.15 ? 1 : 0.7); x.fillStyle = b < 0.15 ? 'rgba(255,190,110,' + al + ')' : 'rgba(150,180,255,' + al + ')';
        x.fillRect(CX + Math.cos(ang) * rr, CY + Math.sin(ang) * rr * 0.42, 1.6 * S, 1.6 * S); }
      const gl = (0.12 + absorbed * 0.03) * (1 - ease((T - 3.3) / 0.5));
      let g = x.createRadialGradient(CX, CY, R * 0.2, CX, CY, R * 1.5); g.addColorStop(0, 'rgba(120,160,255,' + gl + ')'); g.addColorStop(.7, 'rgba(80,120,255,' + gl * 0.5 + ')'); g.addColorStop(1, 'rgba(60,100,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const rc = (0.55 + 0.25 * Math.sin(T * 4)) * (0.6 + absorbed * 0.05) * (1 - ease((T - 3.5) / 0.4));
      if (rc > 0) { const rg = x.createRadialGradient(CX, CY, 0, CX, CY, R * 0.55); rg.addColorStop(0, 'rgba(235,50,30,' + rc + ')'); rg.addColorStop(.45, 'rgba(180,20,15,' + rc * 0.55 + ')'); rg.addColorStop(1, 'rgba(200,0,0,0)'); x.fillStyle = rg; x.beginPath(); x.arc(CX, CY, R * 0.55, 0, 7); x.fill(); }
      const ay = T * (0.5 + absorbed * 0.08), ax = 0.32, fade = T > SHATTER ? 0 : 1, cA = Math.cos(ay), sA = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
      for (let i = 0; i < V.length; i++) { const [a, b, d] = V[i]; const X = a * cA + d * sA, Z = -a * sA + d * cA, Y = b * cX - Z * sX, Z2 = b * sX + Z * cX; pr[i][0] = CX + X * R; pr[i][1] = CY + Y * R; pr[i][2] = Z2; }
      if (fade) { x.lineWidth = 0.7 * Math.max(1, S * 0.8);
        for (let L = 0; L < 2; L++) for (let lv = 0; lv < 4; lv++) { x.beginPath(); let any = false;
          for (const [i, j] of ED) { const z = (pr[i][2] + pr[j][2]) / 2; if (z < -0.2) continue; const isL = LAND[i] && LAND[j]; if ((isL ? 1 : 0) !== L) continue;
            if (Math.min(3, Math.floor((z + 0.2) / 0.3)) !== lv) continue; x.moveTo(pr[i][0], pr[i][1]); x.lineTo(pr[j][0], pr[j][1]); any = true; }
          if (!any) continue; const zc = -0.2 + (lv + 0.5) * 0.3, a = (L ? 0.9 : 0.3) * (0.3 + 0.7 * (zc + 1) / 2);
          x.strokeStyle = L ? 'rgba(235,240,255,' + a + ')' : 'rgba(160,185,235,' + a + ')'; x.stroke(); } }
      // λογότυπα σε σπείρα
      BR.forEach((b, i) => { const s = 0.9 + i * 0.17, u = (T - s) / 1.0; if (u < 0 || u > 1.05) return; const e = ease(Math.min(u, 1));
        const st = 6.283 * i / n, ang = st + e * 7.5, rr = R * (3.3 * (1 - e) + 0.05), px = CX + Math.cos(ang) * rr, py = CY + Math.sin(ang) * rr * 0.5, sz = 26 * S * (1 - e * 0.85);
        x.fillStyle = b.col;
        for (let k = 1; k < 10; k++) { const e2 = ease(Math.max(0, u - k * 0.025)), a2 = st + e2 * 7.5, r2 = R * (3.3 * (1 - e2) + 0.05); x.globalAlpha = 0.55 * (1 - k / 10);
          x.beginPath(); x.arc(CX + Math.cos(a2) * r2, CY + Math.sin(a2) * r2 * 0.5, sz * 0.35 * (1 - k / 12), 0, 7); x.fill(); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, (1 - e) * 3);
        x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, sz, 0, 7); x.fill(); x.strokeStyle = b.col; x.lineWidth = 2; x.stroke();
        if (b.img && b.img.complete && b.img.naturalWidth) { const k = Math.min(sz * 1.35 / b.img.naturalWidth, sz * 1.35 / b.img.naturalHeight); x.drawImage(b.img, px - b.img.naturalWidth * k / 2, py - b.img.naturalHeight * k / 2, b.img.naturalWidth * k, b.img.naturalHeight * k); }
        else { x.fillStyle = b.ink; x.font = '900 ' + sz * 0.62 + 'px Roboto,Inter,Segoe UI,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.mono, px, py + 1); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'lighter';
        if (u > 0.97) { x.strokeStyle = 'rgba(255,200,140,' + (1.05 - u) * 8 + ')'; x.lineWidth = 2; x.beginPath(); x.arc(CX, CY, R * (1 + (u - 0.97) * 6), 0, 7); x.stroke(); } });
      x.globalCompositeOperation = 'source-over'; const ta = ease((T - 0.3) / 0.5) * (1 - ease((T - 3.2) / 0.3));
      if (ta > 0) {
        if (LOGO.complete && LOGO.naturalWidth) {   // λογότυπο Κλειδιά.BIZ (με μπλε λάμψη) στη θέση του «IMMOBILIZER»
          const lw = 230 * Math.min(S, 1.3), lh = lw * LOGO.naturalHeight / LOGO.naturalWidth, ly = H * 0.80 + 8 * (1 - ease((T - 0.3) / 0.6));
          x.globalAlpha = ta; x.drawImage(LOGO, CX - lw / 2, ly - lh / 2, lw, lh); x.globalAlpha = 1;
        } else { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(235,240,255,' + ta + ')'; x.font = '600 ' + Math.round(16 * Math.min(S, 1.4)) + 'px Roboto,Inter,Segoe UI,sans-serif'; x.fillText('IMMOBILIZER', CX, H * 0.82); } }
      // θρυμμάτισμα
      if (T > SHATTER) {
        const sh = ease((T - SHATTER) / 1.0), br = ease((T - 3.3) / 0.08) * (1 - ease((T - 3.42) / 0.25));
        x.globalCompositeOperation = 'lighter'; const cg = x.createRadialGradient(CX, CY, 0, CX, CY, R * (1 + sh * 3)); cg.addColorStop(0, 'rgba(255,80,40,' + 0.8 * (1 - sh) + ')'); cg.addColorStop(1, 'rgba(255,40,20,0)'); x.fillStyle = cg; x.fillRect(0, 0, W, H);
        if (br > 0) { const b2 = x.createRadialGradient(CX, CY, 0, CX, CY, R * 1.6); b2.addColorStop(0, 'rgba(255,200,170,' + br * 0.7 + ')'); b2.addColorStop(1, 'rgba(255,80,40,0)'); x.fillStyle = b2; x.fillRect(0, 0, W, H); }
        x.globalCompositeOperation = 'source-over';
        for (let k = 0; k < F.length; k++) { const f = F[k], p0 = pr[f[0]], p1 = pr[f[1]], p2 = pr[f[2]]; const z = (p0[2] + p1[2] + p2[2]) / 3; if (z < -0.05) continue;
          const cx2 = (p0[0] + p1[0] + p2[0]) / 3, cy2 = (p0[1] + p1[1] + p2[1]) / 3, dx = cx2 - CX, dy = cy2 - CY, r2 = ((k * 9301 + 49297) % 233280) / 233280;
          const u2 = ease((T - SHATTER - r2 * 0.25) / 0.85); if (u2 >= 1) continue;
          const sc = 1 + u2 * u2 * (4 + r2 * 5) * (0.6 + z), rot = u2 * (r2 * 6 - 3), fl = Math.cos(u2 * (2 + r2 * 4)), sz = 1 + u2 * (1.5 + z * 2), ox = CX + dx * sc, oy = CY + dy * sc;
          x.save(); x.translate(ox, oy); x.rotate(rot); x.scale(sz * fl || 0.001, sz); x.beginPath(); x.moveTo(p0[0] - cx2, p0[1] - cy2); x.lineTo(p1[0] - cx2, p1[1] - cy2); x.lineTo(p2[0] - cx2, p2[1] - cy2); x.closePath();
          const al = 1 - u2, g4 = x.createLinearGradient(-6, -6, 6, 6); g4.addColorStop(0, 'rgba(200,215,255,' + 0.35 * al + ')'); g4.addColorStop(1, 'rgba(255,' + (70 + r2 * 80 | 0) + ',40,' + 0.45 * al + ')');
          x.fillStyle = g4; x.fill(); x.strokeStyle = 'rgba(240,245,255,' + 0.95 * al + ')'; x.lineWidth = 0.9 / Math.max(0.3, Math.abs(sz)); x.stroke(); x.restore();
          if (u2 > 0.05 && u2 < 0.8) { x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,' + (120 + r2 * 100 | 0) + ',80,' + 0.25 * al + ')'; x.lineWidth = 1; x.beginPath();
            x.moveTo(CX + dx * (1 + (sc - 1) * 0.6), CY + dy * (1 + (sc - 1) * 0.6)); x.lineTo(ox, oy); x.stroke(); x.globalCompositeOperation = 'source-over'; } }
      }
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!t0) t0 = now;
      if (last && now - last < 15) return; last = now;
      const T = (now - t0) / 1000 + skipTo;
      ov.dataset.t = T.toFixed(2);
      if (T >= TOTAL) { finish(false); return; }
      if (!opened && T >= SHATTER) { opened = true; ov.classList.add('clear'); if (o.onOpen) try { o.onOpen(); } catch (e) {} }
      draw(T);
    }
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !done) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
    return api;
  }
  /* API του iPhone: Intro.play() → Promise· Intro.logos([εικόνες])· Intro.target() (δεν χρειάζεται πια)· Intro.skip()· Intro.hold(t) για δοκιμές */
  let cur = null, el = null, running = false, holdT = null, tStart = 0, dur = 0, pend = null;
  function play() {
    if (el) return Promise.resolve();
    return new Promise(res => {
      el = document.createElement('div'); el.className = 'intro'; el.setAttribute('aria-label', 'Εισαγωγή — πάτα για παράλειψη');
      const cv = document.createElement('canvas'); el.appendChild(cv); document.body.appendChild(el);
      document.documentElement.classList.add('intro-on'); running = true; tStart = performance.now();
      const reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cur = start(el, cv, { reduce: reduce, onOpen: function () { document.documentElement.classList.remove('intro-on'); },
        done: function () { running = false; dur = (performance.now() - tStart) / 1000; document.documentElement.classList.remove('intro-on'); res(); } });
      if (pend) { cur.logos(pend); pend = null; }
    });
  }
  w.Intro = {
    start: start, play: play,
    skip: function () { if (cur) cur.skip(); },
    logos: function (list) { if (cur) cur.logos(list); else pend = list; },
    target: function () { },
    hold: function (t) { holdT = t; },
    get duration() { return dur; },
    get running() { return running; },
    get time() { return running ? (performance.now() - tStart) / 1000 : 0; },
  };
})(window);
