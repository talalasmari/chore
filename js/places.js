'use strict';
// ---------- art for the Frozen Pickle, the Dim Sardine and the Dizzy Whelk ----------
Object.assign(ROOMS, {
  aurora: ['#3f6f9e', '#4f8ab5', 'aurora'], lodge: ['#c99a6c', '#b98758', 'plank'], snowy: ['#d6ecf3', '#bcdce8', 'flakes'], freezer: ['#b4dcec', '#9ccbe0', 'tile'], sauna: ['#e0a469', '#cf8f52', 'plank'], cave: ['#93bdd6', '#7faeca', 'crystal'],
  archive: ['#7a6a9c', '#6b5b8d', 'stripe'], sonarroom: ['#4d7f86', '#417079', 'panel'], mossy: ['#6f9272', '#5f8264', 'dots'], vaultroom: ['#8d7f9f', '#7d6f90', 'panel'], labroom: ['#6c9a94', '#5c8a85', 'tile'],
  arcade: ['#9a78c9', '#8866b8', 'stars'], tent: ['#fbe3c0', '#ef8f86', 'stripe'], sweets: ['#ffd0dd', '#f8b4c8', 'dots'], workshop: ['#cfa678', '#be9467', 'plank'],
});
// extra wall patterns, called by room()
const PATTERNS = {
  flakes(x0, x1, y0, y1, b) { for (let y = y0 + 26, r = 0; y < y1; y += 48, r++) for (let x = x0 + 20 + (r % 2) * 38; x < x1; x += 76) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 11, s = Math.sin(a) * 11; ln([x - c, y - s, x + c, y + s], b, 4); } },
  crystal(x0, x1, y0, y1, b, a) { for (let x = x0 - 10, i = 0; x < x1; x += 74, i++) { const h = 60 + i * 47 % 80; pg([x, y1, x + 18, y1 - h, x + 40, y1 - h * 1.25, x + 66, y1 - h * .7, x + 84, y1], b, 0); ln([x + 40, y1 - h * 1.2, x + 44, y1 - 20], a, 3); } for (let x = x0 + 30, i = 0; x < x1; x += 90, i++) pg([x, y0, x + 40, y0, x + 20, y0 + 40 + i * 31 % 50], b, 0); },
  aurora(x0, x1, y0, y1, b) { for (const [y, c] of [[60, 'rgba(140,240,200,.5)'], [96, 'rgba(120,210,240,.4)'], [130, 'rgba(210,170,240,.35)']]) { X.beginPath(); for (let x = x0; x <= x1; x += 14) X.lineTo(x, y0 + y + Math.sin(x * .017 + y) * 20); for (let x = x1; x >= x0; x -= 14) X.lineTo(x, y0 + y + 30 + Math.sin(x * .017 + y) * 20); X.fillStyle = c; X.fill(); } X.fillStyle = '#eef9ff'; for (let i = 0; i < (x1 - x0) / 34; i++) X.fillRect(x0 + i * 34 + i * i % 19, y0 + 20 + i * 53 % 150, 4, 4); X.fillStyle = b; },
  stars(x0, x1, y0, y1, b) { for (let y = y0 + 30, r = 0; y < y1; y += 52, r++) for (let x = x0 + 24 + (r % 2) * 40; x < x1; x += 80) { X.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 5 : 13; X.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } X.fillStyle = b; X.fill(); } },
};

const ITEMS = {
  note() { rr(-11, -15, 22, 28, 2, '#fff8ec', 3.5); for (const y of [-8, -2, 4]) ln([-6, y, 6, y], '#4fb0c9', 2.5); },
  map() { pg([-17, -10, -6, -14, 6, -10, 17, -14, 17, 9, 6, 13, -6, 9, -17, 13], '#f0d9a0', 3.5); ln([-6, -13, -6, 9], '#b07b3a', 2); ln([6, -10, 6, 12], '#b07b3a', 2); ln([8, -4, 13, 2], '#e8593c', 3); ln([13, -4, 8, 2], '#e8593c', 3); },
  shirt() { pg([-9, -14, 9, -14, 19, -5, 13, 2, 10, -1, 10, 14, -10, 14, -10, -1, -13, 2, -19, -5], '#fff8ec', 3.5); ln([-9, 3, 9, 3], '#4f78a8', 3.5); ln([-9, 9, 9, 9], '#4f78a8', 3.5); },
  parcel() { rr(-15, -13, 30, 26, 3, '#d9a05f', 3.5); ln([0, -12, 0, 12], '#e8593c', 4); ln([-14, 0, 14, 0], '#e8593c', 4); },
  oil() { rr(-13, -4, 22, 17, 4, '#6d819c', 3.5); pg([-9, -4, -2, -15, 4, -4], '#9fb0c4', 3); ln([5, -4, 20, -15], INK, 6); ln([5, -4, 19, -14], '#9fb0c4', 2.5); },
  scarf() { path('M-14 -12 Q0 -4 14 -12 L15 -3 Q0 5 -15 -3Z', '#e8593c', 3.5); rr(4, -4, 10, 21, 2, '#e8593c', 3.5); ln([5, 8, 13, 8], '#fff3d6', 3); },
  carrot() { pg([-8, -8, 8, -8, 0, 17], '#ff9a3d', 3.5); ln([-3, -9, -7, -18], '#5fae4e', 4); ln([2, -9, 3, -19], '#5fae4e', 4); ln([-4, -1, 1, -1], '#c96a1f', 2.5); },
  fish() { pg([-9, 0, -21, -10, -20, 10], '#4fb0c9', 3.5); el(3, 0, 16, 10, '#7fd0e3', 3.5); el(10, -3, 2.5, 2.5, INK, 0); arc(1, 0, 6, -1.2, 1.2, INK, 2.5); },
  plate() { el(0, 6, 20, 6, '#fff8ec', 3.5); el(1, 0, 13, 6, '#e0a052', 3); pg([-11, 0, -19, -6, -18, 5], '#e0a052', 3); },
  boots() { for (const s of [-10, 5]) path(`M${s - 5} -14 h10 v15 l7 5 v6 h-17z`, '#8a4f2c', 3.5); ln([-14, -10, -6, -10], '#fff3d6', 4); ln([1, -10, 9, -10], '#fff3d6', 4); },
  fuse() { rr(-7, -14, 14, 28, 5, '#d9f4f7', 3.5); rr(-9, -16, 18, 9, 2, '#d79a3c', 3); rr(-9, 7, 18, 9, 2, '#d79a3c', 3); ln([0, -6, -3, 0, 3, 1, 0, 6], '#e8593c', 2.5); },
  cube() { rr(-12, -12, 24, 24, 5, '#c9f0fa', 3.5); ln([-6, -5, 1, -7], '#fff', 4); ln([5, 6, 7, 1], '#8fd0e4', 3); },
  wax() { rr(-14, -5, 28, 15, 5, '#ffd84f', 3.5); rr(-16, -11, 32, 9, 4, '#e8593c', 3.5); },
  shroom() { rr(-5, -2, 10, 16, 4, '#fff3d6', 3.5); path('M-17 0 Q-15 -19 0 -19 Q15 -19 17 0 Q0 5 -17 0Z', '#5fe0c0', 3.5); el(-6, -9, 3, 3, '#eafff6', 0); el(6, -7, 2.6, 2.6, '#eafff6', 0); },
  flask() { pg([-5, -17, 5, -17, 5, -5, 15, 13, -15, 13, -5, -5], '#d9f4f7', 3.5); pg([-9, 3, 9, 3, 14, 11, -14, 11], '#5fe0c0', 0); rr(-8, -20, 16, 6, 2, '#c98a4b', 3); },
  book() { rr(-13, -16, 26, 32, 3, '#8f4fa8', 3.5); rr(-13, -16, 7, 32, 2, '#6d3585', 3); el(3, -3, 5, 5, '#ffc53d', 2.5); },
  worm() { path('M-14 8 q5 -14 10 -2 q5 12 10 -2 q4 -10 8 -12', null, 11, INK); path('M-14 8 q5 -14 10 -2 q5 12 10 -2 q4 -10 8 -12', null, 5.5, '#d8ff8a'); el(14, -9, 6, 6, '#f4ffb8', 3); },
  spring() { const p = []; for (let i = 0; i <= 8; i++) p.push(i % 2 ? 10 : -10, -14 + i * 3.6); ln(p, INK, 8); ln(p, '#9fb0c4', 4); },
  costume() { pg([-6, -12, 6, -12, 17, 14, -17, 14], '#e8593c', 3.5); pg([-9, -12, 9, -12, 5, -5, -5, -5], '#ffc53d', 3); el(-4, 4, 2.4, 2.4, '#ffe08a', 0); el(5, 8, 2.4, 2.4, '#ffe08a', 0); },
  teddy() { for (const s of [-1, 1]) el(s * 9, -15, 5, 5, '#c98a4b', 3); el(0, 7, 11, 11, '#c98a4b', 3.5); el(0, -8, 11, 10, '#c98a4b', 3.5); el(0, -5, 4.5, 3.5, '#f4d9b0', 0); el(-4, -10, 1.8, 1.8, INK, 0); el(4, -10, 1.8, 1.8, INK, 0); },
  popcorn() { pg([-11, -4, 11, -4, 8, 16, -8, 16], '#fff8ec', 3.5); ln([-4, -2, -3, 14], '#e8593c', 4); ln([4, -2, 3, 14], '#e8593c', 4); for (const [x, y] of [[-8, -8], [0, -12], [8, -8], [0, -6]]) el(x, y, 6, 5.5, '#ffe9a8', 3); },
  balloon() { ln([0, 2, -3, 18], INK, 2.5); el(0, -12, 13, 16, '#e2609a', 3.5); el(-4, -18, 3, 5, '#ffc4dc', 0, 0, '', .4); },
  fork() { ln([0, 2, 0, 17], INK, 8); ln([0, 2, 0, 16], '#cfd8e2', 3.5); path('M-8 -17 v12 q0 8 8 8 q8 0 8 -8 v-12', null, 9); path('M-8 -17 v12 q0 8 8 8 q8 0 8 -8 v-12', null, 4, '#cfd8e2'); },
  bulb() { el(0, -6, 12, 12, '#fff27a', 3.5); rr(-6, 5, 12, 11, 2, '#9fb0c4', 3); ln([-3, -4, 0, -9, 3, -4], '#d79a3c', 2.5); },
};

// Base at 0,0. Wide ones reach about 90 each side, the rest about 50.
Object.assign(STATIONS, {
  // the Frozen Pickle
  dish() { rr(-30, -16, 60, 16, 4, '#6d819c', 4); ln([0, -14, 0, -110], INK, 16); ln([0, -14, 0, -110], '#9fb0c4', 8); X.save(); X.translate(0, -138); X.rotate(-.5); path('M-52 0 q52 52 104 0z', '#e8f3f7', 4); el(0, 0, 52, 10, '#c3d6df', 4); ln([0, 0, 0, -36], INK, 7); el(0, -40, 9, 9, '#e8593c', 4); X.restore(); rr(-22, -66, 44, 32, 4, '#2f5f78', 4); el(-9, -50, 4, 4, '#4fe0b5', 2.5); el(9, -50, 4, 4, '#ffc53d', 2.5); },
  snowman() { el(0, -4, 60, 9, '#fff', 4); el(0, -38, 42, 38, '#fff', 4); el(0, -102, 32, 30, '#fff', 4); el(-9, -108, 4, 5, INK, 0); el(12, -108, 4, 5, INK, 0); arc(2, -84, 9, Math.PI + .5, -.5, INK, 3.5); for (const y of [-52, -36, -20]) el(3, y, 4, 4, INK, 0); ln([-38, -56, -66, -80], '#7a4327', 6); ln([40, -56, 66, -84], '#7a4327', 6); rr(-28, -136, 56, 9, 3, '#3d4260', 4); rr(-19, -170, 38, 36, 4, '#3d4260', 4); ln([-17, -142, 17, -142], '#5b9fd0', 5); },
  icebox() { rr(-46, -150, 92, 150, 8, '#eaf6fa', 4); ln([-44, -96, 44, -96], INK, 4); rr(26, -138, 9, 28, 4, '#9fb0c4', 3); rr(26, -84, 9, 40, 4, '#9fb0c4', 3); path('M-46 -150 q4 26 14 24 q4 14 14 4 q8 18 18 2 q10 10 16 -4 q10 8 30 -26z', '#bfe9f5', 3.5); at(-14, -50, () => ITEMS.cube(), 1.2); },
  sauna() { rr(-78, -46, 92, 46, 4, '#c98a4b', 4); ln([-76, -23, 12, -23], '#8a5230', 4); rr(-74, -62, 84, 14, 3, '#e0a469', 4); rr(24, -92, 58, 92, 6, '#5a4a4f', 4); rr(32, -50, 42, 34, 5, INK, 4); path('M36 -18 q2 -22 10 -26 q4 10 8 4 q8 6 12 22z', '#ff8a3d', 0); for (const [x, y] of [[34, -98], [52, -106], [70, -98], [44, -98], [62, -98]]) el(x, y, 11, 9, '#9aa3b5', 3.5); rr(44, -290, 18, 182, 3, '#5a4a4f', 4); rr(-60, -86, 26, 24, 4, '#a9683a', 3.5); ln([-44, -82, -22, -104], INK, 7); ln([-44, -82, -22, -104], '#e0a469', 3); },
  rack() { rr(-48, -160, 96, 14, 4, '#8a5230', 4); for (const x of [-32, 0, 32]) ln([x, -146, x, -134], INK, 6); path('M-40 -136 h16 v60 h-16z', '#e8593c', 4); ln([-39, -92, -25, -92], '#fff3d6', 4); path('M-8 -136 q8 -8 16 0 l8 40 h-32z', '#5b9fd0', 4); el(32, -122, 14, 14, '#ffc53d', 4); rr(-50, -30, 100, 30, 4, '#c98a4b', 4); at(-20, -44, () => ITEMS.boots()); at(20, -44, () => ITEMS.boots()); },
  sled() { path('M-84 -6 h140 q28 0 28 -26', null, 13); path('M-84 -6 h140 q28 0 28 -26', null, 6, '#ffc53d'); for (const x of [-52, 0, 44]) ln([x, -8, x, -34], INK, 8); rr(-80, -46, 146, 14, 5, '#e8593c', 4); rr(-60, -80, 62, 34, 6, '#8a5230', 4); ln([-58, -64, 0, -64], '#c98a4b', 5); path('M10 -46 q6 -30 30 -26 q22 4 18 26z', '#7db35a', 4); },
  hole() { el(0, -4, 74, 13, '#e4f6fb', 4); el(0, -4, 50, 8, '#124a6b', 4); rr(-86, -44, 40, 44, 5, '#c98a4b', 4); ln([-84, -28, -48, -28], '#8a5230', 4); ln([-52, -40, 4, -128], INK, 9); ln([-52, -40, 4, -128], '#e8593c', 4); ln([4, -128, 10, -8], INK, 2.5); el(10, -18, 7, 8, '#fff3d6', 3); rr(54, -40, 34, 36, 5, '#9fb0c4', 4); at(71, -46, () => ITEMS.fish(), .8, -1.3); },
  // the Dim Sardine
  books() { rr(-88, -220, 176, 220, 5, '#6b4630', 4); for (let r = 0; r < 4; r++) { X.fillStyle = '#3b2620'; X.fillRect(-79, -211 + r * 53, 158, 42); for (let i = 0, x = -76; x < 66; i++) { const w = 10 + (i * 7 + r * 5) % 8, h = 30 + (i * 11 + r * 3) % 9; rr(x, -169 + r * 53 - h, w, h, 1.5, ['#e8593c', '#4fb0c9', '#ffc53d', '#8f4fa8', '#7db35a', '#f0d9a0'][(i + r * 2) % 6], 2.5); x += w + 2; } } },
  vault() { rr(-52, -118, 104, 118, 8, '#6d819c', 4); rr(-40, -106, 80, 92, 6, '#8fa2ba', 4); arc(0, -60, 22, 0, TAU, INK, 11); arc(0, -60, 22, 0, TAU, '#ffc53d', 5); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5; ln([0, -60, Math.cos(a) * 32, -60 + Math.sin(a) * 32], INK, 7); ln([0, -60, Math.cos(a) * 30, -60 + Math.sin(a) * 30], '#ffc53d', 3); } el(0, -60, 7, 7, '#fff3d6', 3); bolts(-44, -110, 44, -110, -44, -8, 44, -8); },
  lamp() { rr(-28, -10, 56, 10, 3, '#3d4260', 4); ln([0, -8, 0, -170], INK, 12); ln([0, -8, 0, -170], '#6d819c', 6); ln([0, -168, 34, -168], INK, 9); ln([34, -166, 34, -150], INK, 5); rr(14, -150, 40, 48, 8, '#ffe9a8', 4); rr(10, -156, 48, 12, 4, '#d79a3c', 4); rr(10, -108, 48, 11, 4, '#d79a3c', 4); },
  sonar() { rr(-82, -58, 164, 58, 6, '#4f5f7a', 4); pg([-82, -58, -66, -92, 66, -92, 82, -58], '#6d819c', 4); for (let i = 0; i < 6; i++) el(-52 + i * 21, -75, 5, 5, ['#4fe0b5', '#ffc53d', '#e8593c'][i % 3], 2.5); rr(-58, -206, 116, 112, 12, '#4f5f7a', 4); el(0, -150, 44, 44, '#0f3b3a', 4); for (const r of [15, 29]) arc(0, -150, r, 0, TAU, '#2f8f7d', 2); ln([-42, -150, 42, -150], '#2f8f7d', 2); ln([0, -192, 0, -108], '#2f8f7d', 2); bolts(-50, -40, 50, -40); },
  shrooms() { path('M-84 0 q0 -26 84 -26 q84 0 84 26z', '#5b4636', 4); for (const [x, h, s, c] of [[-56, 60, 1, '#5fe0c0'], [-18, 104, 1.35, '#8f7af0'], [26, 72, 1.1, '#5fe0c0'], [60, 44, .85, '#ff8fc0']]) { path(`M${x - 7 * s} -14 q4 -${h * .5} -1 -${h} h${15 * s} q-4 ${h * .5} 1 ${h}z`, '#f2ead6', 4); path(`M${x - 30 * s} -${h - 4} q4 -${36 * s} ${31 * s} -${36 * s} q${27 * s} 0 ${30 * s} ${36 * s} q-${30 * s} ${9 * s} -${61 * s} 0z`, c, 4); el(x - 9 * s, -h - 14 * s, 4.5 * s, 4 * s, '#f0fff8', 0); el(x + 11 * s, -h - 10 * s, 3.5 * s, 3 * s, '#f0fff8', 0); } },
  jar() { rr(-42, -48, 84, 48, 5, '#6b4630', 4); ln([-40, -24, 40, -24], '#4c2f1f', 4); rr(-34, -136, 68, 88, 16, 'rgba(200,245,235,.55)', 4); rr(-28, -148, 56, 16, 4, '#d79a3c', 4); path('M-28 -58 q28 -16 56 0 v4 h-56z', '#5f8264', 0); arc(-18, -100, 8, 2.4, 3.9, '#fff', 4); },
  lab() { rr(-86, -70, 172, 14, 3, '#dfeaea', 4); for (const x of [-74, 60]) rr(x, -56, 14, 56, 3, '#4f7f7a', 4); rr(-70, -26, 140, 9, 2, '#5c8a85', 4); at(-56, -92, () => ITEMS.flask(), 1.3); path('M-22 -70 v-16 q-18 -8 -18 -28 a24 24 0 0 1 48 0 q0 20 -18 28 v16z', '#d9f4f7', 4); path('M-38 -112 a22 22 0 0 0 44 0z', '#c98be0', 0); path('M-12 -138 v-22 q0 -14 16 -14 h22 v44', null, 9); path('M-12 -138 v-22 q0 -14 16 -14 h22 v44', null, 3.5, '#d9f4f7'); rr(12, -130, 28, 60, 6, '#d9f4f7', 4); rr(15, -104, 22, 31, 4, '#5fe0c0', 0); for (const [x, c] of [[54, '#e8593c'], [70, '#ffc53d']]) rr(x - 5, -96, 11, 26, 5, c, 3.5); },
  fuse() { rr(-46, -168, 92, 118, 6, '#7e93ab', 4); rr(-36, -158, 72, 98, 4, '#2c3a52', 4); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) at(-22 + i * 22, -134 + r * 44, () => ITEMS.fuse(), .8); path('M-30 -50 v50 M0 -50 v50 M30 -50 v50', null, 9); path('M-30 -50 v50', null, 4, '#e8593c'); path('M0 -50 v50', null, 4, '#ffc53d'); path('M30 -50 v50', null, 4, '#4fb0c9'); pg([-10, -196, 10, -196, 2, -184, 12, -184, -8, -170, -2, -181, -12, -181], '#ffe66b', 3); },
  // the Dizzy Whelk
  sign() { ln([-38, 0, -38, -110], INK, 11); ln([38, 0, 38, -110], INK, 11); ln([-38, 0, -38, -110], '#c98a4b', 5); ln([38, 0, 38, -110], '#c98a4b', 5); rr(-56, -196, 112, 92, 12, '#4a4f9a', 4); X.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 13 : 30; X.lineTo(Math.cos(a) * q, -148 + Math.sin(a) * q); } X.closePath(); paint('#ffc53d', 4); },
  organ() { for (let i = 0; i < 7; i++) { const h = 90 + [20, 48, 74, 92, 74, 48, 20][i], x = -72 + i * 21; rr(x, -h - 60, 18, h, 5, '#ffc53d', 4); rr(x + 5, -78, 8, 12, 2, INK, 0); } rr(-84, -70, 168, 70, 6, '#a94a6b', 4); rr(-70, -62, 140, 15, 2, '#fff8ec', 3.5); for (let i = 1; i < 10; i++) ln([-70 + i * 14, -61, -70 + i * 14, -48], INK, 2.5); for (const x of [-50, 0, 50]) el(x, -24, 12, 12, '#ffd0dd', 3.5); },
  stage() { rr(-90, -24, 180, 24, 4, '#a9683a', 4); ln([-88, -12, 88, -12], '#7a4327', 3); rr(-90, -232, 180, 20, 5, '#ffc53d', 4); for (const s of [-1, 1]) { path(`M${s * 88} -212 h${-s * 46} q${s * 2} 76 ${s * 30} 120 q${s * 10} 30 ${s * 14} 68 h${s * 2}z`, '#d8415f', 4); ln([s * 72, -206, s * 78, -40], '#a92c48', 4); rr(s * 80 - 12, -104, 24, 11, 4, '#ffc53d', 3); } path('M-86 -212 q21 34 43 0 q21 34 43 0 q21 34 43 0 q21 34 43 0z', '#d8415f', 4); },
  balloon() { rr(-24, -92, 48, 92, 18, '#4fb0c9', 4); rr(-10, -108, 20, 18, 4, '#9fb0c4', 4); ln([8, -106, 30, -120], INK, 7); X.fillStyle = '#fff3d6'; X.fillRect(-22, -58, 44, 14); for (const [x, y, c] of [[-34, -196, '#e8593c'], [0, -226, '#ffc53d'], [32, -192, '#4fe0b5']]) { ln([x, y + 26, 0, -108], INK, 2.5); el(x, y, 22, 27, c, 4); el(x - 7, y - 9, 4, 8, 'rgba(255,255,255,.7)', 0, 0, '', .4); } },
  booth() { rr(-86, -72, 172, 72, 4, '#4a4f9a', 4); for (let i = 0; i < 4; i++) { X.fillStyle = '#6a70c0'; X.fillRect(-72 + i * 42, -56, 22, 54); } rr(-90, -82, 180, 14, 3, '#fff3d6', 4); for (const x of [-80, 80]) ln([x, -82, x, -190], INK, 10); for (const x of [-80, 80]) ln([x, -82, x, -190], '#c98a4b', 5); for (let i = 0; i < 6; i++) path(`M${-90 + i * 30} -214 h30 v30 q-15 16 -30 0z`, i % 2 ? '#fff8ec' : '#e8593c', 4); ln([-74, -128, 74, -128], '#8a5230', 6); at(-44, -146, () => ITEMS.teddy(), .9); at(0, -146, () => ITEMS.fish(), .9); at(44, -146, () => ITEMS.balloon(), .8); },
  popcorn() { for (const x of [-34, 34]) { el(x, -14, 16, 16, '#ffc53d', 4); el(x, -14, 4, 4, INK, 0); } rr(-52, -78, 104, 56, 5, '#e8593c', 4); rr(-46, -168, 92, 90, 6, 'rgba(255,250,225,.75)', 4); path('M-44 -80 q0 -26 20 -24 q10 -14 24 -4 q18 -14 26 6 q18 -4 18 22z', '#ffe9a8', 4); for (const [x, y] of [[-20, -92], [4, -98], [24, -90]]) el(x, y, 7, 6, '#fff8e0', 2.5); rr(-20, -160, 40, 22, 5, '#9fb0c4', 4); pg([-60, -168, 60, -168, 44, -196, -44, -196], '#e8593c', 4); for (const x of [-24, 8]) pg([x, -168, x + 18, -168, x + 13, -196, x + 1, -196], '#fff8ec', 0); },
  horse() { el(0, -5, 74, 9, '#a94a6b', 4); ln([0, -4, 0, -290], INK, 13); ln([0, -4, 0, -290], '#ffc53d', 6); path('M-52 -84 q-24 6 -22 40', null, 13); path('M-52 -84 q-24 6 -22 40', null, 6, '#8f4fa8'); for (const [x, d] of [[-38, -10], [-22, 6], [26, 22], [36, 10]]) { ln([x, -62, x + d, -24], INK, 15); ln([x, -62, x + d, -24], '#fff8ec', 8); } path('M-56 -76 q0 -32 40 -28 q26 4 38 -8 l14 -38 q6 -14 20 -10 l24 20 q6 12 -8 14 l-18 -2 q-4 40 -26 54 q-44 18 -84 -2z', '#fff8ec', 4); path('M34 -150 q-24 14 -20 46', null, 10, '#8f4fa8'); pg([42, -156, 46, -172, 54, -154], '#fff8ec', 3.5); el(56, -138, 3.5, 4, INK, 0); path('M-26 -106 q20 10 36 0 l4 30 q-22 10 -44 0z', '#e8593c', 4); },
  mirror() { rr(-44, -12, 88, 12, 4, '#a9683a', 4); rr(-22, -40, 44, 30, 4, '#a9683a', 4); path('M-44 -124 q0 -76 44 -76 q44 0 44 76 q-14 24 0 46 q-4 44 -44 44 q-40 0 -44 -44 q14 -22 0 -46z', '#ffc53d', 4.5); path('M-31 -124 q0 -62 31 -62 q31 0 31 62 q-14 24 0 46 q-4 30 -31 30 q-27 0 -31 -30 q14 -22 0 -46z', '#c5e9ef', 4); ln([-14, -150, 4, -172], '#fff', 5); ln([-10, -78, 8, -98], '#fff', 5); },
});

// ---------- new traps ----------
const GADGET_ART = {
  icicle(g, t, warn, act, sh) {
    const x = g.x, top = g.ceil; rr(x - 112, top - 6, 224, 18, 5, '#d9f2fa', 4);
    for (let k = 0; k < 3; k++) {
      const o = (k - 1) * 78 * g.dir, q = act ? (g.t - k * .2) / .2 : -1, grow = g.state === 'cool' ? clamp(g.t / g.def.cool, 0, 1) : act && q >= 0 ? 0 : 1, one = (y, s) => at(x + o + (q < 0 ? sh : 0), y, () => { pg([-19, 0, 19, 0, 7, 40, 0, 72, -8, 38], '#a5e0f2', 4); ln([-7, 7, -2, 40], '#fff', 5); }, s);
      if (q >= 0 && q <= 1) one(lerp(top + 60, g.floor, q * q) - 72, 1); else if (q > 1 && q < 2.2) for (let i = 0; i < 5; i++) at(x + o + (i - 2) * 16 * q, g.floor - 10 - Math.sin(i * 2 + 1) ** 2 * 30 * Math.max(0, 1.8 - q), () => pg([-7, 5, 0, -9, 7, 5], '#c9f0fa', 3)); else if (grow > .1) one(top + 10, grow);
    }
  },
  tongue(g, t, warn, act, sh) {
    const x = g.x, y = g.floor - 23, L = g.len * g.reach(), o = warn ? .5 + Math.sin(t * 40) * .2 : act ? 1 : t % 6 < .25 ? .3 : .1;
    if (L > 0) { X.beginPath(); for (let i = 0; i <= L; i += 8) X.lineTo(x + i, y + Math.sin(i * .05 - t * 20) * 4); X.lineWidth = 26; X.strokeStyle = INK; X.stroke(); X.lineWidth = 18; X.strokeStyle = '#ff7f9e'; X.stroke(); X.lineWidth = 4; X.strokeStyle = '#ffc0cf'; X.stroke(); el(x + L, y - 1, 20, 17, '#ff7f9e', 4); el(x + L + 4, y - 7, 6, 4, '#ffc0cf', 0); }
    at(x - 22 + sh * .6, g.floor, () => { el(-6, -30, 36, 32, '#3f3a6b', 4); el(16, -24, 12, 6 + 17 * o, '#7a2540', 4); if (o > .2) for (const s of [-1, 1]) pg([10, -24 + s * (5 + 16 * o), 18, -24 + s * (6 + 15 * o), 14, -24 + s * (1 + 6 * o)], '#fff', 2); eye(0, -46, 8, !warn && !act && t % 4 < .12, false); path('M-14 -60 q4 -26 26 -20', null, 4); el(14, -80, 7, 7, warn || act ? '#fff27a' : '#8f7af0', 3); });
  },
  pie(g, t, warn, act, sh) {
    const x = g.x, y = g.ceil + 40, a = warn ? clamp((g.aim - x) / 420, -1, 1) * -.7 : 0; rr(x - 30, g.ceil - 6, 60, 18, 4, '#5f748f', 4); ln([x, g.ceil + 10, x, y - 14], INK, 12);
    at(x + sh, y, () => { rr(-26, -26, 52, 34, 12, '#8f4fa8', 4); rr(-19, 4, 38, act ? 24 : 36, 5, '#b06fc9', 4); rr(-24, act ? 22 : 34, 48, 12, 4, '#ffc53d', 4); if (warn) el(0, 48, 15, 8, '#ffe08a', 3.5); pg([-4, -18, 4, -18, 6, -4, -6, -4], '#ffe08a', 0); }, 1, a);
  },
};
function pie(rot) { X.save(); X.rotate(rot); el(0, 0, 19, 17, '#ffe08a', 4); el(-4, -5, 8, 6, '#fff8e0', 0); el(5, 4, 4, 4, '#e8593c', 2.5); X.restore(); }

// ---------- outside and floors ----------
// Drawn into the boat picture, around the hull or on the floor plates.
const TRIM = {
  ice(B) {
    for (let i = 0, x = 410; x < 2170; i++) { const w = 34 + i * 23 % 30, h = 26 + i * 41 % 62; pg([x, 1056, x + w, 1056, x + w * .5, 1056 + h], '#c9f0fa', 4); x += w + 14 + i * 17 % 60; }
    path('M300 -26 q40 -40 100 -26 q50 -34 130 -10 q80 -30 150 4 q90 -34 170 -4 q50 -26 110 4 q50 -20 95 6 v32 h-755z', '#f2fbff', 5); path('M1480 -26 q40 -38 110 -24 q80 -34 170 -2 q90 -28 170 4 q80 -24 180 26z', '#f2fbff', 5);
    const x = B.tower; path(`M${x - 196} -196 q30 -34 90 -24 q50 -26 106 -4 q60 -24 108 4 q60 -8 88 24z`, '#f2fbff', 5);
  },
  dark(B) { for (let i = 0; i < 46; i++) { const x = 360 + i * 41 + i * 29 % 23, y = 1034 - i * 37 % 34, r = 8 + i * 13 % 9; el(x, y, r, r * .8, '#b7a9d8', 3.5); el(x, y - 1, r * .4, r * .3, INK, 0); } const x = B.tower; path(`M${x + 90} -206 q10 -120 110 -110 q46 6 44 44`, null, 13); path(`M${x + 90} -206 q10 -120 110 -110 q46 6 44 44`, null, 6, '#8f7af0'); el(x + 244, -250, 44, 44, 'rgba(255,242,122,.25)', 0); el(x + 244, -250, 23, 23, '#fff27a', 5); },
  fair(B) {
    const line = (x0, y0, x1, y1, sag, n) => { const p = k => [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag]; X.beginPath(); for (let i = 0; i <= 20; i++) X.lineTo(...p(i / 20)); X.lineWidth = 4; X.strokeStyle = INK; X.stroke(); for (let i = 0; i < n; i++) { const [x, y] = p((i + .5) / n); pg([x - 17, y, x + 17, y, x, y + 36], ['#ffc53d', '#4fe0b5', '#fff8ec', '#7fd0e3'][i % 4], 4); } };
    const x = B.tower; line(x - 180, -200, 260, 20, 40, 7); line(x + 180, -200, 1500, -22, 46, 8); line(1500, -22, 2210, -24, 12, 11); for (let i = 0; i < 24; i++) el(420 + i * 76, 1034, 11, 11, i % 2 ? '#ffc53d' : '#fff8ec', 4);
  },
};
function icePatch(a, b, f) { // slippery floor
  X.beginPath(); X.moveTo(a, f - 3); X.lineTo(b, f - 3); for (let x = b, i = 0; x > a; x -= 34, i++) X.lineTo(Math.max(a, x - 17), f + 16 + i * 7 % 13); X.closePath(); paint('#a9e6f7', 4);
  ln([a + 8, f, b - 8, f], '#fff', 5); for (let x = a + 40, i = 0; x < b - 40; x += 96, i++) ln([x, f + 9, x + 16, f + 5], '#fff', 3);
}

// ---------- moving bits ----------
const LIVE = {
  sauna(x, f, t) { for (let i = 0; i < 4; i++) { const q = (t * .4 + i / 4) % 1; el(x + 52 + Math.sin(i * 5 + t * 2) * 12, f - 116 - q * 90, 9 + q * 14, 8 + q * 11, `rgba(255,255,255,${.55 * (1 - q)})`, 0); } },
  hole(x, f, t) { const q = t % 5; if (q < .8) { const h = Math.sin(q / .8 * Math.PI) * 46; at(x + 22 - q * 40, f - h, () => ITEMS.fish(), .8, q * 3 - 1.8); } },
  sonar(x, f, t) { const a = t * 1.6; X.beginPath(); X.moveTo(x, f - 150); X.arc(x, f - 150, 42, a - .7, a); X.closePath(); X.fillStyle = 'rgba(95,224,192,.45)'; X.fill(); ln([x, f - 150, x + Math.cos(a) * 41, f - 150 + Math.sin(a) * 41], '#9ff5dc', 3); const k = 1 - (a - 5.2 + TAU * 9) % TAU / TAU; el(x + 14, f - 176, 5, 5, `rgba(159,245,220,${k})`, 0); },
  jar(x, f, t) { for (let i = 0; i < 3; i++) { const a = t * (.7 + i * .2) + i * 2; el(x + Math.cos(a) * 17, f - 88 + Math.sin(a * 1.4) * 22, 11, 11, 'rgba(230,255,140,.35)', 0); el(x + Math.cos(a) * 17, f - 88 + Math.sin(a * 1.4) * 22, 5, 4, '#f0ff9a', 2.5); } },
  lamp(x, f, t) { path(`M${x + 34} ${f - 114} q-13 -10 0 -${28 + Math.sin(t * 9) * 5} q13 ${18 + Math.sin(t * 7) * 4} 0 28z`, '#ff8a3d', 0); },
  lab(x, f, t) { for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; el(x - 16 + Math.sin(i * 4 + t * 3) * 9, f - 108 - q * 22, 3.5, 3.5, '#f3d9ff', 2); } },
  sign(x, f, t) { for (let i = 0; i < 12; i++) { const k = i < 4 ? [-42 + i * 28, -186] : i < 6 ? [46, -186 + (i - 3) * 24] : i < 10 ? [42 - (i - 6) * 28, -114] : [-46, -114 - (i - 9) * 24]; el(x + k[0], f + k[1], 5, 5, (Math.floor(t * 4) + i) % 3 ? '#fff27a' : '#a07f2a', 2.5); } },
  organ(x, f, t) { for (let i = 0; i < 3; i++) { const q = (t * .35 + i / 3) % 1; X.globalAlpha = Math.sin(q * Math.PI); at(x - 40 + i * 40 + Math.sin(t * 2 + i) * 10, f - 170 - q * 66, () => { el(-5, 6, 7, 5, INK, 0); ln([1, 6, 1, -14, 11, -10], INK, 4); }); X.globalAlpha = 1; } },
  popcorn(x, f, t) { for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i * .27) % 1; el(x - 26 + i * 17, f - 102 - Math.sin(q * Math.PI) * 30, 5.5, 5, '#fff8e0', 2.5); } },
  balloon(x, f, t) { el(x + 44, f - 122, 6 + (t * .5 % 1) * 13, 7 + (t * .5 % 1) * 16, '#e2609a', 3.5); },
};
