'use strict';
// ---------- drawing kit. X is the current canvas context. ----------
const INK = '#1b2440';
let X = null;
const using = (ctx, fn) => { const old = X; X = ctx; try { fn(); } finally { X = old; } };
function paint(fill, lw = 4, stroke = INK) { if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = stroke; X.stroke(); } }
function rr(x, y, w, h, r, fill, lw, st) { X.beginPath(); X.roundRect(x, y, w, h, r); paint(fill, lw, st); }
function el(x, y, rx, ry, fill, lw, st, rot = 0) { X.beginPath(); X.ellipse(x, y, rx, ry, rot, 0, TAU); paint(fill, lw, st); }
function pg(pts, fill, lw, st) { X.beginPath(); for (let i = 0; i < pts.length; i += 2) X.lineTo(pts[i], pts[i + 1]); X.closePath(); paint(fill, lw, st); }
function ln(pts, col = INK, lw = 4) { X.beginPath(); for (let i = 0; i < pts.length; i += 2) X.lineTo(pts[i], pts[i + 1]); X.lineWidth = lw; X.strokeStyle = col; X.stroke(); }
function arc(x, y, r, a, b, col = INK, lw = 4) { X.beginPath(); X.arc(x, y, r, a, b); X.lineWidth = lw; X.strokeStyle = col; X.stroke(); }
function path(d, fill, lw, st) { X.save(); const p = new Path2D(d); if (fill) { X.fillStyle = fill; X.fill(p); } if (lw) { X.lineWidth = lw; X.strokeStyle = st || INK; X.stroke(p); } X.restore(); }
function at(x, y, fn, s = 1, rot = 0) { X.save(); X.translate(x, y); if (rot) X.rotate(rot); if (s !== 1) X.scale(s, Math.abs(s)); fn(); X.restore(); }
const bolts = (...p) => { for (let i = 0; i < p.length; i += 2) el(p[i], p[i + 1], 3.5, 3.5, '#ffe2a0', 2); };

// ---------- the crew ----------
function eye(x, y, r, blink, stun) {
  if (stun) { ln([x - r, y - r, x + r, y + r], INK, 3); ln([x + r, y - r, x - r, y + r], INK, 3); return; }
  if (blink) { ln([x - r, y, x + r, y], INK, 3); return; }
  el(x, y, r, r * 1.15, '#fff', 2.5); el(x + r * .3, y + 1, r * .52, r * .62, INK, 0); el(x + r * .5, y - r * .25, r * .2, r * .2, '#fff', 0);
}
const SKIN = { otter: ['#a86b43', '#f4d9b0'], puffin: ['#2f3a5c', '#fff8ec'], axolotl: ['#ffb1c4', '#ffe3ea'], crab: ['#ff7a45', '#ffd2a8'], puffer: ['#ffd84f', '#fff6d2'], turtle: ['#7db35a', '#e6eeb0'] };
// Feet at 0,0, looking right, about 90 tall. o: {phase, run, air, stun, duck, work, t, col, carry}
function critter(kind, o) {
  const id = KINDS[kind].id, N = CREW[id], [skin, belly] = SKIN[id], t = o.t || 0, run = o.run || 0, bob = Math.abs(Math.sin(o.phase || 0)) * 5 * run + Math.sin(t * 3 + kind) * 1.2 * (1 - run);
  const blink = (t + kind * .7) % 3.4 < .12, sw = Math.sin(o.phase || 0), foot = { otter: '#7a4a2c', puffin: '#ff9a3d', axolotl: '#ff8fab', crab: '#d9532a', puffer: '#ff9a3d', turtle: '#5f9142' }[id] || N.foot;
  X.lineJoin = X.lineCap = 'round';
  // behind the body
  if (N && N.back) { X.save(); X.translate(0, -bob); N.back(t, run); X.restore(); }
  if (id === 'otter') { X.save(); X.translate(-16, -20); X.rotate(-.5 + Math.sin(t * 4) * .12 - run * .3); el(-15, 0, 20, 7, skin, 4); X.restore(); }
  if (id === 'turtle') { el(-15, -40 - bob, 24, 29, '#4d7a4a', 4); el(-19, -46 - bob, 9, 10, '#73a35f', 0); el(-22, -26 - bob, 6, 6, '#73a35f', 0); }
  if (id === 'crab') { el(-14, -44 - bob, 27, 27, '#f0c987', 4); X.beginPath(); for (let a = 0; a < 12; a += .3) X.lineTo(-14 + Math.cos(a) * (22 - a * 1.8), -44 - bob + Math.sin(a) * (22 - a * 1.8)); X.lineWidth = 3.5; X.strokeStyle = '#b07b3a'; X.stroke(); }
  if (id === 'puffer') for (let i = 0; i < 9; i++) { const a = Math.PI * .62 + i * .33, p = 33 + (o.stun ? 9 : 5); at(0, -44 - bob, () => pg([Math.cos(a - .1) * 28, Math.sin(a - .1) * 30, Math.cos(a) * p, Math.sin(a) * (p + 3), Math.cos(a + .1) * 28, Math.sin(a + .1) * 30], '#f0a92e', 3)); }
  if (id === 'puffin') { pg([-18, -30 - bob, -34, -16 - bob, -14, -14 - bob], skin, 4); }
  // feet
  const step = o.air ? 5 : 11 * run; if (!N || !N.noFeet) for (const s of [-1, 1]) { const f = sw * s; el(s * 9 * (1 - run * .5) + f * step, -5 - (o.air ? (s > 0 ? 7 : -1) : Math.max(0, Math.cos(o.phase || 0) * s) * 9 * run), 10, 6, foot, 3.5); }
  X.translate(0, -bob);
  if (id === 'axolotl') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { X.save(); X.translate(s * 19, -70); X.rotate(s * (-.55 + i * .5) + Math.sin(t * 4 + i) * .08); el(s * 12, 0, 13, 4.5, '#ff5f8a', 3); X.restore(); }
  if (id === 'otter') for (const s of [-1, 1]) el(s * 17 - 2, -80, 7, 7, skin, 4);
  // body
  if (id === 'puffer') el(0, -44, 30, 33, skin, 4); else if (N) N.body(skin); else { X.beginPath(); X.moveTo(-22, -20); X.bezierCurveTo(-27, -58, -25, -90, 1, -90); X.bezierCurveTo(27, -90, 28, -58, 23, -20); X.bezierCurveTo(20, -5, -19, -5, -22, -20); paint(skin, 4); }
  if (!N || N.belly) el(5, -24, 14, 14, belly, 0);
  // face
  if (N) N.face(blink, o.stun); switch (id) {
    case 'otter': el(10, -59, 14, 10, belly, 0); el(13, -65, 5, 3.6, INK, 0); ln([13, -61, 13, -57], INK, 2.5); arc(9, -57, 4, 0, 2.6, INK, 2.5); eye(1, -71, 5, blink, o.stun); eye(18, -71, 5, blink, o.stun); ln([20, -58, 31, -60], INK, 1.8); ln([20, -55, 31, -53], INK, 1.8); break;
    case 'puffin': el(9, -67, 15, 14, '#fff8ec', 0); pg([15, -73, 40, -62, 15, -55], '#ff8a3d', 3.5); ln([23, -69, 22, -58], '#ffe08a', 4); eye(6, -69, 5.5, blink, o.stun); break;
    case 'axolotl': eye(-3, -68, 5, blink, o.stun); eye(18, -68, 5, blink, o.stun); arc(8, -62, 7, .3, Math.PI - .3, INK, 3); el(-7, -59, 4, 2.6, '#ff8fab', 0); el(21, -59, 4, 2.6, '#ff8fab', 0); break;
    case 'crab': ln([0, -84, -2, -98], INK, 8); ln([14, -84, 17, -98], INK, 8); ln([0, -84, -2, -98], skin, 3.5); ln([14, -84, 17, -98], skin, 3.5); eye(-2, -102, 7, blink, o.stun); eye(18, -102, 7, blink, o.stun); arc(9, -66, 6, .2, Math.PI - .5, INK, 3); break;
    case 'puffer': eye(0, -55, 8, blink, o.stun); eye(20, -55, 7, blink, o.stun); el(13, -41, 5, 4, '#ff8a6b', 3); el(-7, -44, 5, 3, '#ffb23d', 0); break;
    case 'turtle': eye(3, -70, 5.5, blink, o.stun); eye(19, -70, 5, blink, o.stun); path('M4 -58 Q14 -46 24 -58 Q14 -55 4 -58Z', '#fff8ec', 2.5); ln([-3, -80, 7, -78], INK, 3.5); ln([15, -78, 24, -80], INK, 3.5); break;
  }
  // neckerchief in the player's colour
  if (o.col) { const y = N ? N.neck : id === 'puffer' ? -30 : -46; path(`M-23 ${y} Q2 ${y + 13} 25 ${y} L24 ${y + 8} Q2 ${y + 20} -24 ${y + 8}Z`, o.col, 3); pg([4, y + 11, 15, y + 25, -3, y + 23], o.col, 3); }
  // arms
  const a1 = o.work ? -1.1 + Math.sin(t * 22) * .5 : o.air ? -2.1 : o.duck ? .4 : .75 - sw * .8 * run, a2 = o.work ? -.7 - Math.sin(t * 22) * .5 : o.air ? -1 : .9 + sw * .8 * run;
  const hand = (x, y, a, s) => { const hx = x + Math.cos(a) * 19 * s, hy = y + Math.sin(a) * 19; ln([x, y, hx, hy], INK, 14); ln([x, y, hx, hy], skin, 7.5); if (id === 'crab') { el(hx + 4 * s, hy, 9, 7.5, skin, 3.5); ln([hx + 5 * s, hy, hx + 13 * s, hy - 2], INK, 3); } return [hx, hy]; };
  if (!o.carry) hand(-17, -36, o.work ? a2 : a2 + .3, o.work ? 1 : -1);
  const h = hand(17, -36, o.carry ? -.35 : a1, 1); if (o.carry) at(h[0] + 8, h[1] - 4, () => item(o.carry), .8);
}

function item(k) {
  switch (k) {
    case 'mug': rr(-12, -14, 22, 24, 4, '#fff8ec', 3.5); arc(12, -2, 7, -1.4, 1.4, INK, 3.5); el(-1, -14, 11, 4, '#7a4327', 3); break;
    case 'can': rr(-14, -12, 24, 22, 4, '#4fb0c9', 3.5); pg([10, 2, 26, -14, 30, -9, 10, 9], '#4fb0c9', 3.5); arc(-2, -12, 9, Math.PI, 0, INK, 3.5); break;
    case 'bottle': rr(-8, -10, 16, 26, 6, '#a5e6cf', 3.5); rr(-4, -20, 8, 11, 2, '#c98a4b', 3); rr(-4, -4, 8, 14, 2, '#fff8ec', 2); break;
    case 'brush': ln([-14, 10, 14, -10], INK, 10); ln([-14, 10, 14, -10], '#ff8fc0', 5); X.save(); X.translate(11, -14); X.rotate(-.62); rr(-9, -8, 18, 9, 2, '#fff', 3); X.restore(); break;
    case 'rag': path('M-14 -10 Q0 -16 14 -9 Q10 2 15 13 Q0 8 -13 13 Q-9 0 -14 -10Z', '#ffd84f', 3.5); ln([-8, -4, 7, -3], '#fff', 3); break;
    case 'coal': pg([-13, 7, -10, -9, 2, -14, 13, -6, 12, 8, -2, 12], '#3d4260', 3.5); ln([-5, -5, 2, -8], '#8088ad', 3); break;
    case 'cork': pg([-8, -12, 8, -12, 11, 11, -11, 11], '#d9a05f', 3.5); el(-2, 0, 2, 2, '#a56d34', 0); el(4, 5, 2, 2, '#a56d34', 0); break;
    case 'socks': for (const s of [-7, 5]) path(`M${s - 5} -14 h10 v14 l8 6 q2 7 -6 6 l-12 -6z`, s < 0 ? '#ff6b4a' : '#4fe0b5', 3); break;
    case 'snack': pg([-15, 8, 0, -13, 15, 8], '#ffe0a3', 3.5); ln([-12, 3, 12, 3], '#5fae4e', 4); break;
    default: if (ITEMS[k]) ITEMS[k]();
  }
}

// ---------- rooms ----------
const ROOMS = {
  laundry: ['#f7c9b6', '#efb39c', 'stripe'], office: ['#f3d58a', '#e9c46b', 'diamond'], bridge: ['#8fd0c8', '#79bfb6', 'panel'], galley: ['#fbe6bd', '#f4d59b', 'tile'], garden: ['#bfe0b0', '#a9d298', 'dots'],
  cabin: ['#e7b8c8', '#dba2b6', 'stripe'], pumps: ['#9fc3dd', '#8ab2d0', 'panel'], hold: ['#d8b48a', '#c9a074', 'plank'], engine: ['#e8967a', '#db8266', 'panel'],
};
function room(x0, x1, y0, y1, theme) {
  const [a, b, pat] = ROOMS[theme]; X.save(); X.beginPath(); X.rect(x0, y0, x1 - x0, y1 - y0); X.clip(); X.fillStyle = a; X.fillRect(x0, y0, x1 - x0, y1 - y0); X.fillStyle = b;
  if (pat === 'stripe') for (let x = x0; x < x1; x += 48) X.fillRect(x, y0, 20, y1 - y0);
  if (pat === 'dots') for (let y = y0 + 20, r = 0; y < y1; y += 36, r++) for (let x = x0 + (r % 2) * 24; x < x1; x += 48) { X.beginPath(); X.arc(x, y, 6, 0, TAU); X.fill(); }
  if (pat === 'diamond') for (let y = y0 + 20, r = 0; y < y1; y += 34, r++) for (let x = x0 + (r % 2) * 30; x < x1; x += 60) pg([x, y - 11, x + 11, y, x, y + 11, x - 11, y], b, 0);
  if (pat === 'tile') for (let y = y0 + 10, r = 0; y < y1; y += 34, r++) for (let x = x0 - (r % 2) * 34; x < x1; x += 68) X.fillRect(x, y, 64, 30);
  if (pat === 'panel') for (let x = x0 + 12; x < x1; x += 128) { rr(x, y0 + 16, 112, 150, 10, b, 0); for (const [i, j] of [[10, 10], [102, 10], [10, 140], [102, 140]]) { X.beginPath(); X.arc(x + i, y0 + 16 + j, 3, 0, TAU); X.fillStyle = a; X.fill(); X.fillStyle = b; } }
  if (pat === 'plank') for (let y = y0; y < y1; y += 40) { X.fillRect(x0, y, x1 - x0, 5); for (let x = x0 + (y / 40 % 2) * 90; x < x1; x += 180) X.fillRect(x, y, 5, 40); }
  if (PATTERNS[pat]) PATTERNS[pat](x0, x1, y0, y1, b, a);
  // wainscot and a soft shadow under the deck above
  X.fillStyle = b; X.fillRect(x0, y1 - 74, x1 - x0, 74); X.fillStyle = 'rgba(27,36,64,.10)'; X.fillRect(x0, y1 - 74, x1 - x0, 74); X.fillStyle = 'rgba(255,248,230,.65)'; X.fillRect(x0, y1 - 80, x1 - x0, 7);
  const g = X.createLinearGradient(0, y0, 0, y0 + 80); g.addColorStop(0, 'rgba(27,36,64,.30)'); g.addColorStop(1, 'rgba(27,36,64,0)'); X.fillStyle = g; X.fillRect(x0, y0, x1 - x0, 80); X.restore();
}
function porthole(x, y, r = 34) { el(x, y, r + 9, r + 9, '#d79a3c', 4); const g = X.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#2f9fae'); g.addColorStop(1, '#0f5a70'); el(x, y, r, r, g, 4); arc(x, y, r - 9, -2.7, -1.7, 'rgba(255,255,255,.7)', 5); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; el(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), 2.4, 2.4, '#8a5a17', 0); } }

// ---------- chore stations: base at 0,0 ----------
const STATIONS = {
  galley() { rr(-70, -78, 140, 78, 6, '#3f8f8a', 4); rr(-76, -88, 152, 14, 4, '#fff3d6', 4); for (const x of [-60, 4]) { rr(x, -66, 56, 54, 5, '#57aba4', 3.5); el(x + 28, -56, 5, 3, '#ffe2a0', 2.5); } path('M-48 -88 q-6 -30 18 -32 q24 2 18 32z', '#e8593c', 4); arc(-30, -118, 9, Math.PI, 0, INK, 5); pg([-14, -104, 2, -116, 5, -110, -13, -92], '#e8593c', 4); rr(20, -108, 18, 20, 3, '#fff8ec', 3.5); rr(42, -108, 18, 20, 3, '#ffd84f', 3.5); rr(-66, -176, 132, 10, 3, '#a9683a', 4); for (let i = 0; i < 4; i++) rr(-56 + i * 30, -200, 20, 24, 4, ['#ff8a6b', '#fff3d6', '#8fd0c8', '#ffd84f'][i], 3.5); },
  helm() { pg([-14, 0, 14, 0, 10, -60, -10, -60], '#a9683a', 4); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; ln([0, -100, Math.cos(a) * 60, -100 + Math.sin(a) * 60], INK, 13); ln([0, -100, Math.cos(a) * 60, -100 + Math.sin(a) * 60], '#c98a4b', 7); } arc(0, -100, 42, 0, TAU, INK, 18); arc(0, -100, 42, 0, TAU, '#a9683a', 11); el(0, -100, 12, 12, '#ffc53d', 4); rr(44, -70, 50, 70, 6, '#2f5f78', 4); el(69, -48, 15, 15, '#fff3d6', 3.5); ln([69, -48, 77, -56], '#e8593c', 3.5); },
  scope() { rr(-10, -290, 20, 190, 3, '#9fb0c4', 4); rr(-26, -150, 52, 46, 8, '#6d819c', 4); rr(-52, -136, 28, 9, 4, '#e8593c', 3.5); rr(24, -136, 28, 9, 4, '#e8593c', 3.5); el(0, -122, 12, 12, '#7fe3e8', 4); arc(0, -122, 7, -2.6, -1.4, '#fff', 3); rr(-34, -12, 68, 12, 4, '#6d819c', 4); ln([-20, -230, 20, -230], INK, 4); },
  desk() { rr(-72, -66, 144, 12, 3, '#a9683a', 4); rr(-64, -54, 40, 54, 3, '#c98a4b', 4); rr(24, -54, 40, 54, 3, '#c98a4b', 4); for (const x of [-44, 44]) { el(x, -38, 4, 4, '#ffe2a0', 2.5); el(x, -16, 4, 4, '#ffe2a0', 2.5); } pg([-50, -66, -44, -78, 14, -78, 12, -66], '#fff8ec', 3.5); rr(28, -84, 16, 18, 4, '#e8593c', 3.5); el(36, -90, 8, 8, '#e8593c', 3.5); rr(-58, -196, 116, 78, 4, '#fff3d6', 4); path('M-46 -140 q14 -36 34 -18 q18 14 30 -14 q14 -10 26 6', null, 4, '#4fb0c9'); ln([18, -170, 30, -158], '#e8593c', 5); ln([30, -170, 18, -158], '#e8593c', 5); },
  post() { rr(-22, -290, 44, 200, 4, 'rgba(170,230,225,.65)', 4); for (const y of [-280, -200, -108]) rr(-28, y, 56, 14, 4, '#ffc53d', 4); rr(-40, -94, 80, 94, 8, '#e8593c', 4); rr(-26, -72, 52, 36, 6, INK, 0); at(0, -52, () => item('bottle'), .8, 1.3); rr(-24, -24, 48, 12, 3, '#fff3d6', 3.5); },
  clock() { rr(-30, -150, 60, 150, 6, '#8a4f2c', 4); rr(-18, -92, 36, 74, 4, '#5a3018', 3.5); el(0, -166, 40, 40, '#a9683a', 4); el(0, -166, 29, 29, '#fff8ec', 4); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ln([Math.cos(a) * 22, -166 + Math.sin(a) * 22, Math.cos(a) * 25, -166 + Math.sin(a) * 25], INK, 2.5); } rr(-38, -10, 76, 10, 3, '#8a4f2c', 4); },
  line() { ln([-78, 0, -78, -170], INK, 10); ln([78, 0, 78, -170], INK, 10); ln([-78, 0, -78, -170], '#c98a4b', 5); ln([78, 0, 78, -170], '#c98a4b', 5); path('M-78 -166 Q0 -146 78 -166', null, 3.5); path('M-58 -160 l34 5 l-2 44 l-32 -4z', '#8fd0c8', 3.5); path('M30 -154 l28 -4 l4 34 l-30 4z', '#ffd84f', 3.5); rr(-26, -30, 52, 30, 6, '#f0c987', 4); ln([-22, -18, 22, -18], '#b07b3a', 3); },
  tank() { rr(-92, -34, 184, 34, 4, '#8a4f2c', 4); const g = X.createLinearGradient(0, -170, 0, -34); g.addColorStop(0, '#5ad0d6'); g.addColorStop(1, '#1b7f96'); rr(-86, -170, 172, 138, 10, g, 5); path('M-86 -46 q30 -14 60 -4 q40 -12 112 2 v12 h-172z', '#f0d59b', 0); rr(-94, -180, 188, 16, 5, '#d79a3c', 4); rr(-34, -26, 68, 18, 3, '#fff3d6', 3.5); X.fillStyle = INK; X.font = '700 14px Barlow, Tajawal, sans-serif'; X.textAlign = 'center'; X.fillText(tr('GERALD'), 0, -12); },
  planter() { rr(-66, -36, 132, 36, 6, '#c96a3f', 4); rr(-72, -44, 144, 14, 5, '#e08a5a', 4); for (let i = 0; i < 5; i++) { const x = -46 + i * 23, h = 80 + (i * 37 % 50); path(`M${x} -44 q-16 -${h * .3} 0 -${h * .5} q14 -${h * .3} 2 -${h * .55} q22 ${h * .3} 6 ${h * .6} q-12 ${h * .2} 2 ${h * .45}z`, i % 2 ? '#4f9f52' : '#6fbf5a', 3.5); } },
  locker() { for (const x of [-46, 2]) { rr(x, -168, 46, 168, 5, '#4f78a8', 4); for (let i = 0; i < 3; i++) ln([x + 11, -152 + i * 9, x + 35, -152 + i * 9], INK, 3); el(x + 37, -86, 4, 4, '#ffe2a0', 2.5); } at(-22, -110, () => item('brush'), .7); },
  washer() { rr(-46, -104, 92, 104, 8, '#fff8ec', 4); rr(-46, -104, 92, 24, 8, '#8fd0c8', 4); el(-28, -92, 6, 6, '#e8593c', 3); el(-10, -92, 6, 6, '#ffc53d', 3); el(0, -42, 31, 31, '#9fb0c4', 4); el(0, -42, 22, 22, '#4fb0c9', 4); at(0, -42, () => item('socks'), .8); rr(-34, -126, 60, 20, 5, '#f0c987', 4); path('M-28 -126 q10 -16 24 -4 q14 -12 24 4z', '#ff8fc0', 3.5); },
  pump() { rr(-34, -40, 68, 40, 6, '#e8593c', 4); rr(-16, -108, 32, 70, 5, '#e8593c', 4); el(0, -112, 20, 10, '#ff8a6b', 4); ln([2, -114, 58, -138], INK, 13); ln([2, -114, 58, -138], '#ffc53d', 7); path('M-16 -84 h-30 q-10 0 -10 12 v8 h16 v-4 h24z', '#c94526', 4); rr(-70, -26, 32, 26, 4, '#4fb0c9', 4); },
  toolbox() { rr(-60, -52, 120, 52, 4, '#a9683a', 4); ln([-60, -26, 60, -26], '#7a4327', 5); rr(-44, -92, 88, 40, 5, '#e8593c', 4); rr(-50, -98, 100, 16, 5, '#ff7a55', 4); arc(0, -98, 16, Math.PI, 0, INK, 6); rr(-9, -86, 18, 14, 3, '#ffe2a0', 3); at(38, -112, () => item('cork'), .7); },
  leak() { rr(-90, -152, 180, 26, 5, '#7e93ab', 4); for (const x of [-60, 60]) rr(x - 9, -159, 18, 40, 4, '#5f748f', 4); pg([-10, -140, -3, -147, 2, -138, 10, -144, 7, -131, -4, -128], INK, 0); el(0, -5, 62, 8, '#4fb0c9', 4); rr(-24, -34, 48, 30, 4, '#c98a4b', 4); },
  coal() { path('M-70 0 q8 -44 34 -46 q10 -28 34 -20 q26 -6 34 24 q26 6 34 42z', '#3d4260', 4); for (const [x, y] of [[-40, -22], [-8, -44], [20, -24], [-12, -14], [42, -14]]) pg([x - 9, y + 5, x - 5, y - 7, x + 7, y - 6, x + 10, y + 5], '#5a6084', 3); ln([50, -14, 78, -112], INK, 10); ln([50, -14, 78, -112], '#c98a4b', 5); path('M38 -26 l24 6 l-8 24 q-18 0 -24 -10z', '#9fb0c4', 4); },
  engine() { rr(-60, -140, 120, 140, 14, '#7a3b3b', 4); rr(-70, -152, 140, 20, 6, '#a34d44', 4); rr(-20, -290, 40, 140, 4, '#8f4a42', 4); rr(-40, -84, 80, 62, 14, INK, 4); el(0, -116, 14, 14, '#fff3d6', 4); ln([0, -116, 8, -123], '#e8593c', 3.5); bolts(-48, -120, 48, -120, -48, -10, 48, -10); },
};
function bellArt() { rr(-8, -96, 16, 96, 3, '#a9683a', 4); path('M-30 -96 q2 -44 30 -46 q28 2 30 46z', '#ffc53d', 4); rr(-35, -102, 70, 11, 5, '#ffd970', 4); el(0, -87, 7, 7, '#d79a3c', 3.5); arc(-3, -116, 16, -2.8, -1.8, '#fff3d6', 4); }
function crate(hw, h) { rr(-hw, -h, hw * 2, h, 4, '#c98a4b', 4); rr(-hw + 9, -h + 9, hw * 2 - 18, h - 18, 2, '#b3763a', 3); ln([-hw + 10, -10, hw - 10, -h + 10], INK, 12); ln([-hw + 10, -10, hw - 10, -h + 10], '#c98a4b', 6); }

// ---------- the whole boat, drawn once into a big picture ----------
const LAYER = { x: -300, y: -330, w: 3200, h: 1660 };
function hullPath(p) { X.beginPath(); X.roundRect(20 + p, -30 + p, 2560 - p * 2, 1090 - p * 2, 400 - p); }
function drawBoat(B) {
  const [plate, strip, seam] = B.floor || ['#8a5230', '#c98a4b', '#6b3d22'];
  X.lineJoin = X.lineCap = 'round';
  const tx = B.tower;
  // propeller, rudder, tower
  rr(-70, 480, 110, 70, 12, B.hullDark, 5); el(-84, 445, 20, 78, '#ffc53d', 5, INK, .12); el(-84, 585, 20, 78, '#ffc53d', 5, INK, -.12); el(-84, 515, 24, 24, '#d79a3c', 5);
  pg([90, 260, -30, 130, 40, 110, 230, 150], B.hullDark, 5); pg([90, 780, -30, 910, 40, 930, 230, 890], B.hullDark, 5);
  rr(tx - 170, -190, 340, 200, 50, B.hull, 6); rr(tx - 190, -206, 380, 34, 16, '#fff3d6', 6); rr(tx - 16, -306, 32, 110, 6, '#9fb0c4', 5); rr(tx - 16, -318, 74, 36, 12, '#6d819c', 5); el(tx + 58, -300, 9, 16, '#7fe3e8', 4);
  for (const x of [-90, 90]) porthole(tx + x, -100, 32);
  // hull
  hullPath(0); paint(B.hull, 8); X.save(); hullPath(0); X.clip(); X.fillStyle = B.hullDark; X.fillRect(0, 1018, 2700, 80); X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(300, -22, 2000, 12); X.restore();
  hullPath(19); X.setLineDash([.1, 46]); X.lineWidth = 9; X.strokeStyle = '#ffd9a0'; X.stroke(); X.setLineDash([]);
  el(2598, 520, 26, 60, '#ffe9a8', 6); 
  // rooms
  hullPath(38); X.fillStyle = INK; X.fill(); X.save(); hullPath(38); X.clip();
  B.rooms.forEach((deck, d) => {
    const y0 = CEILS[d] - (d ? 0 : 50), y1 = FLOORS[d];
    for (const [a, b, th] of deck) room(a, b, y0, y1, th);
    const busy = Object.values(B.stations).filter(s => s[1] === d).map(s => s[0]).concat(B.tubes.map(t => t.x));
    for (let x = 200; x < 2460; x += 20) if (busy.every(b => Math.abs(b - x) > 128)) { porthole(x, y1 - 176); busy.push(x); }
    deck.slice(1).forEach(([a]) => { if (B.tubes.some(t => Math.abs(t.x - a) < 80)) return; rr(a - 11, y0, 22, y1 - y0, 0, B.hullDark, 4); bolts(a, y0 + 26, a, y1 - 90, a, y1 - 20); });
    X.fillStyle = 'rgba(27,36,64,.16)'; X.fillRect(0, y1 - 9, 2700, 9);
  });
  // floor plates
  FLOORS.forEach((f, i) => { rr(-20, f, 2660, i < 2 ? 40 : 130, 0, plate, 4); X.fillStyle = strip; X.fillRect(0, f + 2, 2640, 12); X.fillStyle = seam; for (let x = 0; x < 2640; x += 92) X.fillRect(x, f + 14, 3, 24); });
  for (const [a, b, d] of B.ice || []) icePatch(a, b, FLOORS[d]);
  // tubes
  for (const t of B.tubes) {
    const y0 = CEILS[t.top] - (t.top ? 0 : 40), y1 = FLOORS[t.bot], w = TUBE_W;
    X.fillStyle = 'rgba(64,190,205,.92)'; for (let i = t.top; i < t.bot; i++) X.fillRect(t.x - w / 2, FLOORS[i] - 2, w, 46);
    X.fillStyle = 'rgba(64,190,205,.42)'; X.fillRect(t.x - w / 2, FLOORS[t.top] - 120, w, y1 - FLOORS[t.top] + 120);
    X.fillStyle = 'rgba(255,255,255,.35)'; X.fillRect(t.x - w / 2 + 12, FLOORS[t.top] - 110, 9, y1 - FLOORS[t.top] + 100);
    for (let i = t.top; i <= t.bot; i++) { const f = FLOORS[i]; for (const s of [-1, 1]) { rr(t.x + s * (w / 2 + 4) - 9, f - (i === t.top ? 126 : 0) - 4, 18, i === t.top ? 20 : 48, 4, '#ffc53d', 4); if (i > t.top) rr(t.x + s * (w / 2 + 4) - 9, f - 290, 18, 24, 4, '#ffc53d', 4); if (i === t.top) rr(t.x + s * (w / 2 + 4) - 9, f - 4, 18, 48, 4, '#ffc53d', 4); }
      if (i < t.bot) { X.setLineDash([12, 9]); ln([t.x - w / 2 + 8, f + 5, t.x + w / 2 - 8, f + 5], '#fff3d6', 6); X.setLineDash([]); } }
  }
  for (const [k, [x, d]] of Object.entries(B.stations)) at(x, FLOORS[d], STATIONS[k]);
  for (const [x, d] of B.bells) at(x, FLOORS[d], bellArt, .8);
  for (const [x, d, hw, h] of B.crates) at(x, FLOORS[d], () => crate(hw, h));
  X.restore();
  hullPath(38); paint(null, 6);
  if (B.style) TRIM[B.style](B);
}

// ---------- gadgets, moving parts ----------
function drawGadget(g, t) {
  if (GADGET_ART[g.type]) { X.lineJoin = X.lineCap = 'round'; return GADGET_ART[g.type](g, t, g.state === 'warn', g.state === 'active', g.state === 'warn' ? Math.sin(t * 75) * 4 : 0); }
  const warn = g.state === 'warn', act = g.state === 'active', sh = warn ? Math.sin(t * 75) * 4 : 0, f = g.floor, x = g.x;
  X.lineJoin = X.lineCap = 'round';
  switch (g.type) {
    case 'steam':
      rr(x - 40 + sh, f - 7, 80, 14, 4, '#5f748f', 4); for (let i = -2; i <= 2; i++) ln([x + i * 14 + sh, f - 3, x + i * 14 + sh, f + 3], INK, 4);
      if (warn) for (let i = 0; i < 3; i++) { const q = (t * 2.6 + i / 3) % 1; el(x + Math.sin(i * 9 + t * 8) * 16, f - 10 - q * 46, 6 + q * 8, 6 + q * 8, `rgba(255,255,255,${.8 - q * .8})`, 0); }
      if (act) { const k = Math.min(1, g.t / .1) * clamp((g.def.act - g.t) / .15, 0, 1); for (let i = 0; i < 9; i++) { const q = (t * 3.2 + i / 9) % 1; el(x + Math.sin(i * 7 + t * 14) * 14 * (1 + q), f - 12 - q * 225 * k, (15 + q * 24) * k, (17 + q * 18) * k, i % 2 ? 'rgba(255,255,255,.92)' : 'rgba(214,240,244,.9)', 0); } }
      break;
    case 'anchor': {
      const top = g.ceil, y = top + 92 + g.drop * (f - top - 92); rr(x - 26, top - 6, 52, 18, 4, '#5f748f', 4); X.setLineDash([9, 6]); ln([x + sh, top + 10, x + sh, y - 74], INK, 6); X.setLineDash([]);
      at(x + sh, y, () => { arc(0, -72, 9, 0, TAU, INK, 5); path('M-6 -62 h12 v44 q18 -4 24 -20 l-9 2 l14 -18 l10 20 l-7 -1 q-8 30 -38 33 q-30 -3 -38 -33 l-7 1 l10 -20 l14 18 l-9 -2 q6 16 24 20z', '#7e93ab', 4.5); rr(-20, -56, 40, 9, 4, '#7e93ab', 4); }); break; }
    case 'eel': {
      const y = f - 81, r = g.reach(), L = g.len * r; if (r > 0) { X.beginPath(); for (let i = 0; i <= L; i += 8) X.lineTo(x + i, y + Math.sin(i * .06 - t * 26) * 6); X.lineWidth = 34; X.strokeStyle = INK; X.stroke(); X.lineWidth = 26; X.strokeStyle = '#7ddc6a'; X.stroke(); X.lineWidth = 6; X.strokeStyle = '#d8ffb8'; X.stroke(); el(x + L, y, 24, 18, '#7ddc6a', 4); eye(x + L + 5, y - 7, 6, false, false); pg([x + L + 6, y + 6, x + L + 24, y + 2, x + L + 18, y + 14], '#ff6b8a', 3); for (let i = 0; i < 3; i++) { const q = x + rand(L), v = y - 20; ln([q, v, q + 6, v - 9, q + 1, v - 11, q + 8, v - 22], '#ffe66b', 3.5); } }
      rr(x - 34, y - 28 + sh, 34, 56, 6, '#d79a3c', 4); rr(x - 6, y - 33 + sh, 14, 66, 5, '#ffc53d', 4); if (r === 0) { el(x + 6, y + sh, 7, 22, INK, 0); if (warn || t % 5 < .2) { el(x + 7, y - 6 + sh, 4, 5, '#d8ffb8', 0); el(x + 7, y + 7 + sh, 4, 5, '#d8ffb8', 0); } } break; }
    case 'jelly': {
      const k = act ? Math.min(1, g.t / .16) * clamp((g.def.act - g.t) / .3, 0, 1) : 0, y = lerp(g.ceil + 48, f - 150, k), z = act && g.t < 1.6; rr(x - 20, g.ceil - 6, 40, 14, 4, '#5f748f', 4); ln([x + sh, g.ceil + 8, x + sh, y - 32], INK, 4);
      if (z) { el(x, y + 14, 74 + Math.sin(t * 40) * 5, 82, 'rgba(255,240,130,.28)', 0); }
      for (let i = -2; i <= 2; i++) { X.beginPath(); for (let j = 0; j <= 6; j++) X.lineTo(x + sh + i * 13 + Math.sin(t * (z ? 30 : 4) + j * .9 + i) * 5, y + j * (z ? 14 : 5)); X.lineWidth = 6; X.strokeStyle = z ? '#fff27a' : '#c98be0'; X.stroke(); }
      path(`M${x + sh - 42} ${y + 6} q0 -44 42 -46 q42 2 42 46 q-10 9 -21 0 q-10 9 -21 0 q-11 9 -21 0 q-11 9 -21 0z`, z ? '#ffe66b' : '#e0a8f0', 4); el(x + sh - 11, y - 8, 4, 6, INK, 0); el(x + sh + 11, y - 8, 4, 6, INK, 0); break; }
    case 'clam': {
      const o = warn ? .25 + Math.abs(Math.sin(t * 24)) * .18 : act ? .95 : .06; at(x + sh, f, () => { X.scale(g.dir, 1); path('M-36 -6 q36 22 72 0 q-6 -16 -36 -16 q-30 0 -36 16z', '#b98adf', 4); if (o > .1) el(6, -20, 12, 12, '#fff', 3); X.save(); X.translate(-32, -12); X.rotate(-o); path('M0 0 q4 -36 36 -36 q32 0 36 36 q-36 -12 -72 0z', '#d3aef0', 4); for (let i = 0; i < 4; i++) ln([12 + i * 16, -6, 18 + i * 12, -28], '#a06fd0', 3.5); X.restore(); }); break; }
    case 'barrel': rr(x - 46, g.ceil - 8, 92, 20, 4, '#5f748f', 4); if (warn) { rr(x - 46, g.ceil + 8, 44, 9, 3, '#ffc53d', 4); rr(x + 2, g.ceil + 8, 44, 9, 3, '#ffc53d', 4); at(x, g.ceil + 34, () => barrel(sh * .05)); } else { rr(x - 46, g.ceil + 8, 92, 9, 3, '#ffc53d', 4); } break;
  }
}
function barrel(rot) { X.save(); X.rotate(rot); el(0, 0, 32, 32, '#a9683a', 4); arc(0, 0, 23, 0, TAU, '#ffc53d', 6); arc(0, 0, 26.5, 0, TAU, INK, 2); ln([-13, -9, 13, -9], '#7a4327', 4); ln([-15, 3, 15, 3], '#7a4327', 4); ln([-10, 13, 10, 13], '#7a4327', 4); X.restore(); }

// Moving bits on some stations
function liveStations(B, t) {
  const S = B.stations; let x, d, f; for (const k in LIVE) if (S[k]) LIVE[k](S[k][0], FLOORS[S[k][1]], t);
  if (S.tank) { [x, d] = S.tank; f = FLOORS[d]; const gx = x + Math.sin(t * .7) * 30, gy = f - 104 + Math.sin(t * 1.9) * 8, s = Math.cos(t * .7) > 0 ? 1 : -1;
  at(gx, gy, () => { pg([-28, 0, -48, -16, -46, 14], '#6c5aa8', 4); el(0, 0, 32, 26, '#8570c4', 4); path('M4 6 q16 12 28 -4 q2 18 -12 22 q-14 0 -16 -18z', '#ffb1c4', 3.5); for (let i = 0; i < 3; i++) pg([10 + i * 7, 9 - i * 1, 13 + i * 7, 15 - i, 16 + i * 6, 8 - i * 2], '#fff', 2); path('M4 -24 q10 -26 28 -18', null, 4); el(33, -40, 7, 7, '#fff27a', 3); }, 1 * s); eye(gx + 9 * s, gy - 8, 7, t % 4 < .12); }
  [x, d] = S.clock; f = FLOORS[d]; ln([x, f - 166, x + Math.cos(t * .6) * 17, f - 166 + Math.sin(t * .6) * 17], INK, 4); ln([x, f - 166, x + Math.cos(t * .05) * 11, f - 166 + Math.sin(t * .05) * 11], '#e8593c', 4); at(x, f - 88, () => { ln([0, 0, 0, 44], '#ffc53d', 4); el(0, 48, 9, 9, '#ffc53d', 3); }, 1, Math.sin(t * 3) * .22);
  [x, d] = S.engine; f = FLOORS[d]; for (let i = 0; i < 4; i++) { const h = 24 + Math.sin(t * 13 + i * 2) * 10; path(`M${x - 30 + i * 15} ${f - 26} q-4 -${h * .6} 7 -${h} q12 ${h * .5} 8 ${h}z`, i % 2 ? '#ffc53d' : '#ff7a45', 0); }
  if (S.leak) { [x, d] = S.leak; f = FLOORS[d]; for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; el(x + 4 + q * 9, f - 128 + q * q * 120, 4, 7, '#7fe3e8', 2.5); } }
}
