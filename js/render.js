'use strict';
const HANGS = ['anchor', 'jelly', 'barrel', 'icicle', 'pie']; // traps that hang from the ceiling
const Render = {
  cv: null, cx: null, w: 0, h: 0, dpr: 1, cam: { x: 1300, y: 500, z: .6 }, layer: null,
  init(cv) { this.cv = cv; this.cx = cv.getContext('2d'); const ro = new ResizeObserver(() => this.resize()); ro.observe(cv.parentElement); this.resize(); },
  resize() { const r = this.cv.parentElement.getBoundingClientRect(); this.dpr = Math.min(devicePixelRatio || 1, 2); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height); this.cv.width = this.w * this.dpr | 0; this.cv.height = this.h * this.dpr | 0; this.snapCamera(); },
  buildBoat(B) {
    if (this.built === B) return; this.built = B; const s = this.dpr > 1 && !matchMedia('(pointer:coarse)').matches ? 2 : 1.4; const c = this.layer || document.createElement('canvas'); c.width = LAYER.w * s; c.height = LAYER.h * s; this.layer = c;
    const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, -LAYER.x * s, -LAYER.y * s); using(g, () => drawBoat(B));
  },
  wanted() { // where the camera would like to be
    const { w, h } = this, portrait = w < h;
    if (G.mode === 'demo') { const wide = w > 760 && !UI.covered; const z = wide ? Math.max(h / 1500, w / 4300) : Math.max(h / 1700, w / 2500); return { x: 1300 - (wide ? w * .2 / z * (isAr() ? -1 : 1) : 0), y: (wide ? 470 : 330) + Math.sin(performance.now() / 2600) * 8, z }; }
    const live = G.watched().filter(Boolean); let z, x, y;
    if (live.length === 1) { const c = live[0]; z = Math.min(h / 640, w / (portrait ? 760 : 960)); x = c.x + c.ox + c.vx * .24; y = FLOORS[c.deck] - 120; if (c.lift || c.drop !== null || !c.ground) y = lerp(y, c.y - 120, .6); if (G.mode === 'practice' && G.lesson === 6) { x = c.x + c.vx * .24; } }
    else { let a = 1e9, b = -1e9, t = 1e9, u = -1e9; for (const c of live) { a = Math.min(a, c.x); b = Math.max(b, c.x); t = Math.min(t, c.y - 180); u = Math.max(u, c.y + 60); } z = clamp(Math.min(w / (b - a + 620), h / (u - t + 260)), Math.min(w / 2900, h / 1300), Math.min(h / 640, w / 960)); x = (a + b) / 2; y = (t + u) / 2; }
    const hw = w / 2 / z, hh = h / 2 / z, pad = 130; x = hw * 2 > WORLD_W + pad * 2 ? 1300 : clamp(x, hw - pad, WORLD_W + pad - hw); y = hh * 2 > 1400 ? 510 : clamp(y, hh - 190, 1130 - hh);
    return { x, y, z };
  },
  snapCamera() { if (this.cv && G.crew.length) Object.assign(this.cam, this.wanted()); },
  sea(t) {
    const c = this.cx, { w, h, cam } = this; const g = c.createLinearGradient(0, 0, 0, h); const S = G.boat.sea || ['#35b3b0', '#14768a', '#0a3f5c', '#1a8494', '#0f6378']; g.addColorStop(0, S[0]); g.addColorStop(.5, S[1]); g.addColorStop(1, S[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { const x = (i * .27 - .1 + Math.sin(t * .13 + i) * .03) * w; c.fillStyle = 'rgba(255,255,220,.07)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w * .1, 0); c.lineTo(x - w * .06, h); c.lineTo(x - w * .26, h); c.fill(); }
    for (const [k, col, amp, base] of [[.12, S[3], .10, .74], [.25, S[4], .13, .87]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); const off = cam.x * k; for (let x = 0; x <= w + 20; x += 20) { const q = (x + off) * .004 * 900 / Math.max(500, h); c.lineTo(x, h * base - Math.abs(Math.sin(q * 1.7) + Math.sin(q * .9 + 2)) * h * amp + Math.sin(q * 9) * 5); } c.lineTo(w, h); c.fill(); }
    for (let i = 0; i < 7; i++) { const sp = 18 + i * 7, x = ((i * 397 + t * sp - cam.x * .18) % (w + 200) + w + 200) % (w + 200) - 100, y = h * (.12 + (i * .37 % 1) * .6) + Math.sin(t + i) * 8, s = .5 + (i % 3) * .3; c.fillStyle = i % 2 ? 'rgba(8,60,84,.5)' : 'rgba(255,214,150,.45)'; c.beginPath(); c.ellipse(x, y, 20 * s, 9 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 16 * s, y); c.lineTo(x - 32 * s, y - 10 * s); c.lineTo(x - 32 * s, y + 10 * s); c.fill(); }
    for (let i = 0; i < 26; i++) { const q = (t * (.03 + i % 5 * .012) + i * .137) % 1; c.strokeStyle = `rgba(255,255,255,${.4 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.arc((i * 173 % 997) / 997 * w + Math.sin(t + i) * 9, h * (1.05 - q * 1.1), 2 + i % 4 * 2, 0, TAU); c.stroke(); }
  },
  frame(alpha, dt, t) {
    const c = this.cx, { cam } = this, W = this.wanted(), k = G.mode === 'demo' ? 3 : 7.5;
    cam.x = damp(cam.x, W.x, k, dt); cam.y = damp(cam.y, W.y, k * .8, dt); cam.z = damp(cam.z, W.z, 3, dt); G.shakeAmt = damp(G.shakeAmt, 0, 9, dt);
    c.direction = isAr() ? 'rtl' : 'ltr'; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); this.sea(t);
    c.save(); c.translate(this.w / 2 + rand(-1, 1) * G.shakeAmt, this.h / 2 + rand(-1, 1) * G.shakeAmt); c.scale(cam.z, cam.z); const wv = G.wave(); if (wv && save.shake) c.rotate(wv.dir * wv.roll * .045); c.translate(-cam.x, -cam.y);
    c.drawImage(this.layer, LAYER.x, LAYER.y, LAYER.w, LAYER.h);
    using(c, () => this.scene(alpha, t)); c.restore();
  },
  scene(alpha, t) {
    X.lineJoin = X.lineCap = 'round'; const B = G.boat; liveStations(B, t);
    for (const tb of B.tubes) { const y0 = FLOORS[tb.top] - 110, H = FLOORS[tb.bot] - y0; for (let i = 0; i < 12; i++) { const q = (t * (.16 + i % 3 * .05) + i * .29) % 1; el(tb.x + Math.sin(i * 5 + t * 2) * 40, y0 + H * (1 - q), 3 + i % 4 * 2, 3 + i % 4 * 2, 'rgba(255,255,255,.35)', 2, 'rgba(255,255,255,.8)'); } }
    for (const g of G.gadgets) drawGadget(g, t);
    this.targets(t);
    const live = G.live().filter(Boolean);
    for (const c of live) {
      const x = lerp(c.px, c.x, alpha) + c.ox, y = lerp(c.py, c.y, alpha) + c.oy; if (c.inv > 0 && c.stun <= 0 && G.state === 'play' && t * 12 % 1 < .35) continue;
      const fl = FLOORS[c.deck]; if (y <= fl + 1) el(x, fl + 3, 25 * clamp(1 - (fl - y) / 300, .3, 1), 5, 'rgba(27,36,64,.28)', 0);
      X.save(); X.translate(x, y); if (c.stun > 0) { X.translate(0, -44); X.rotate(c.spin); X.translate(0, 44); }
      const duck = c.crouch ? .58 : 1, run = c.ground && !c.crouch ? clamp(Math.abs(c.vx) / MOVE.run, 0, 1) : 0;
      if (c.slide > 0) X.rotate(-.22 * c.face); else if (!c.stun) X.rotate(clamp(c.vx / MOVE.run, -1.2, 1.2) * .07);
      const f = Math.abs(c.turn) < .25 ? .25 * (Math.sign(c.turn) || 1) : c.turn; X.scale(f * (1 + c.squash) * (c.crouch ? 1.14 : 1), (1 - c.squash) * duck);
      critter(c.kind, { t, phase: c.phase, run, air: !c.ground, stun: c.stun > 0, duck: c.crouch, work: c.working, col: PCOL[c.slot].main, carry: c.carry && itemOf(c) }); X.restore();
      if (G.mode === 'scramble') { const p = PCOL[c.slot]; pg([x - 11, y - 128, x + 11, y - 128, x, y - 114], p.main, 3.5); }
      if (c.work > 0 && c.workAt) { arc(x, y - 132, 21, 0, TAU, INK, 13); arc(x, y - 132, 21, 0, TAU, '#fff3d6', 7); arc(x, y - 132, 21, -Math.PI / 2, -Math.PI / 2 + TAU * c.work, PCOL[c.slot].main, 7); }
    }
    for (const s of G.shots) { const x = lerp(s.px, s.x, alpha), y = lerp(s.py, s.y, alpha); if (s.kind === 'pearl') { el(x, y, s.r, s.r, '#fdf6ff', 4); el(x - 5, y - 6, 5, 4, '#e3cdf2', 0); } else if (s.kind === 'pie') { const k = clamp(1 - (s.floor - y) / 260, .25, 1); el(s.land, s.floor + 2, 30 * k, 6 * k, 'rgba(216,65,95,.6)', 0); at(x, y, () => pie(s.rot)); } else at(x, y, () => barrel(s.rot)); }
    this.wave(live, alpha, t); this.night(live, alpha);
    if (G.mode === 'turns' || G.gremlins.length) G.gremlins.forEach((gr, n) => this.gremlin(gr, n, t));
    for (const p of G.fx) { const q = 1 - p.t / p.life; if (p.kind === 'puff') { X.globalAlpha = q * .8; el(p.x, p.y, p.r * (1.4 - q * .6), p.r * (1.4 - q * .6), p.col, 0); X.globalAlpha = 1; } else if (p.kind === 'bub') el(p.x, p.y, p.r, p.r, 'rgba(255,255,255,.3)', 2, '#fff'); else at(p.x, p.y, () => pg([0, -p.r, p.r * .35, -p.r * .35, p.r, 0, p.r * .35, p.r * .35, 0, p.r, -p.r * .35, p.r * .35, -p.r, 0, -p.r * .35, -p.r * .35], p.col, 2.5), .4 + q * .6, p.t * 6); }
    X.textAlign = 'center'; for (const f of G.floaters) { const y = f.y - f.t * 46; X.globalAlpha = clamp((1.3 - f.t) * 3, 0, 1); X.font = '26px Bungee, Lalezar, sans-serif'; X.lineWidth = 8; X.strokeStyle = INK; X.strokeText(f.text, f.x, y); X.fillStyle = f.slot >= 0 ? PCOL[f.slot].main : '#fff3d6'; X.fillText(f.text, f.x, y); X.globalAlpha = 1; }
  },
  // A wave on its way: arrows over each sailor show which way the boat is about to throw them.
  wave(live, alpha, t) {
    const w = G.wave(); if (!w || G.state !== 'play') return;
    for (const c of live) { const x = lerp(c.px, c.x, alpha) + c.ox, y = lerp(c.py, c.y, alpha) + c.oy - 178, on = w.roll > 0; for (let i = -1; i <= 1; i++) { const k = (t * 5 - i * w.dir + 9) % 3; at(x + i * 30, y, () => pg([-10, -17, 4, -17, 16, 0, 4, 17, -10, 17, 1, 0], k < 1 ? '#fff' : on ? '#ff6b4a' : '#ffc53d', 4), 1, w.dir < 0 ? Math.PI : 0); }
      if (G.watched().includes(c)) { X.font = '24px Bungee, Lalezar, sans-serif'; X.textAlign = 'center'; X.lineWidth = 7; X.strokeStyle = INK; X.strokeText(tr('Hold on!'), x, y - 28); X.fillStyle = '#fff3d6'; X.fillText(tr('Hold on!'), x, y - 28); } }
  },
  // The lights are out: everything is dark except around the crew, rattling traps and a few glowing things.
  night(live, alpha) {
    const k = G.gloom(); if (k <= 0) return; const q = 1 / (5 * this.dpr), D = this.dk || (this.dk = document.createElement('canvas')), W = Math.ceil(this.cv.width * q), H = Math.ceil(this.cv.height * q); if (D.width !== W || D.height !== H) { D.width = W; D.height = H; }
    const g = D.getContext('2d'), m = X.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = `rgba(9,8,28,${.955 * k})`; g.fillRect(0, 0, W, H); g.setTransform(m.a * q, m.b * q, m.c * q, m.d * q, m.e * q, m.f * q); g.globalCompositeOperation = 'destination-out';
    const light = (x, y, r, a = 1) => { const s = g.createRadialGradient(x, y, r * .35, x, y, r); s.addColorStop(0, `rgba(0,0,0,${a})`); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const c of live) light(lerp(c.px, c.x, alpha) + c.ox, lerp(c.py, c.y, alpha) + c.oy - 48, DARK.light[G.level]);
    for (const n of ['jar', 'lamp', 'engine', 'shrooms', 'sonar']) { const s = G.boat.stations[n]; if (s) light(s[0], FLOORS[s[1]] - 90, 105, .55); }
    for (const e of G.gadgets) if (e.state === 'warn' || e.state === 'active') { const hang = HANGS.includes(e.type); light(e.len ? e.x + e.len * .4 : e.x, e.state === 'active' ? e.floor - 110 : hang ? e.ceil + 50 : e.floor - 40, e.state === 'active' ? 210 : 120, .9); }
    for (const s of G.shots) light(s.x, s.y, 100, .9);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = true; X.drawImage(D, 0, 0, this.cv.width, this.cv.height); X.restore();
  },
  targets(t) {
    if (G.mode === 'demo' || G.state === 'over' || G.state === 'finished') return;
    if (G.mode === 'practice' && !(Lessons.list[G.lesson] || {}).chore) { if ((Lessons.list[G.lesson] || {}).tube) for (const tb of G.boat.tubes) this.pin(tb.x, FLOORS[G.crew[0].deck] - 150, t, '#7fe3e8', null); return; }
    if (G.mode === 'scramble' && G.bellCd <= 0) for (const [x, d] of G.boat.bells) arc(x, FLOORS[d] - 92, 44 + Math.sin(t * 5) * 3, 0, TAU, 'rgba(255,243,214,.75)', 4);
    for (const c of G.watched()) {
      if (!c || c.bot && G.mode === 'scramble') continue; const jobs = G.openJobs(c); let best = null, bc = 1e9;
      for (const j of jobs) { const k = AI.cost(G.boat, c.x, c.deck, j.x, j.deck); if (k < bc) { bc = k; best = j; } }
      for (const j of jobs) this.pin(j.x + (G.mode === 'scramble' ? (c.slot - 1.5) * 34 : 0), FLOORS[j.deck] - 218, t + j.x, PCOL[c.slot].main, j === best ? tr(j.label) : null, j !== best);
      // arrow to the nearest job, through a tube if it is on another deck
      if (best && G.watched().length === 1) { let gx = best.x, up = 0; if (best.deck !== c.deck) { const tb = AI.tube(G.boat, c.x, c.deck, best.x, best.deck); if (tb) { gx = tb.x; up = Math.sign(best.deck - c.deck); } }
        const dx = gx - c.x, near = Math.abs(dx) < 50; if (!near || up) at(c.x + (near ? 0 : Math.sign(dx) * 62), c.y - (near ? 134 : 50) + Math.sin(t * 7) * 4, () => pg([-12, -10, 6, -10, 6, -20, 24, 0, 6, 20, 6, 10, -12, 10], PCOL[c.slot].main, 4), 1, near ? up * Math.PI / 2 : dx < 0 ? Math.PI : 0); }
    }
  },
  pin(x, y, t, col, label, dim) {
    y += Math.sin(t * 4) * 5; const s = dim ? .72 : 1; at(x, y, () => { path('M0 26 C-24 2 -20 -22 0 -22 C20 -22 24 2 0 26Z', col, 4); el(0, -3, 7, 7, '#fff3d6', 3); }, s);
    if (label) { X.font = '700 19px Barlow, Tajawal, sans-serif'; X.textAlign = 'center'; const w = X.measureText(label).width + 26; rr(x - w / 2, y - 62, w, 32, 8, '#fff3d6', 4); X.fillStyle = INK; X.fillText(label, x, y - 40); }
  },
  gremlin(gr, n, t) {
    const g = G.gadgets[gr.sel]; if (!g || G.state !== 'play') return; const p = PCOL[gr.slot], f = g.floor, x = g.x + g.len / 2, hang = HANGS.includes(g.type), y = hang ? g.ceil + 128 : g.type === 'eel' ? f - 150 : g.len ? f - 96 : f - 74, r = n * 9;
    const hw = (g.len ? g.len / 2 + 22 : g.type === 'icicle' ? 122 : 56) + r, cy = hang ? g.ceil + 52 : g.type === 'eel' ? f - 81 : f - 22, hh = (hang ? 56 : 44) + r * .6; if (!gr.hot) X.setLineDash([14, 10]); X.lineDashOffset = -t * 40; rr(x - hw, cy - hh, hw * 2, hh * 2, 14, null, 9, INK); rr(x - hw, cy - hh, hw * 2, hh * 2, 14, gr.hot ? p.main + '55' : null, gr.hot ? 8 : 5, p.main); X.setLineDash([]);
    at(x + (n - (G.gremlins.length - 1) / 2) * 50, y + Math.sin(t * 5 + n) * 5, () => { path('M-19 16 Q-23 -22 0 -24 Q23 -22 19 16 Q12 8 7 16 Q0 7 -7 16 Q-12 8 -19 16Z', p.main, 4); path('M-15 -15 l-6 -14 l13 7z', p.main, 3.5); path('M15 -15 l6 -14 l-13 7z', p.main, 3.5); el(-7, -6, 4, 5, INK, 0); el(7, -6, 4, 5, INK, 0); arc(0, 0, 6, .3, 2.8, INK, 3); if (gr.cd > 0 || !g.ready) { X.globalAlpha = .6; el(0, -4, 22, 24, INK, 0); X.globalAlpha = 1; } });
  },
};
