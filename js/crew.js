'use strict';
// ---------- more critters ----------
// Each has a skin, belly and foot colour, and may draw what is behind the body (back), its own body, and a face.
// Feet at 0,0, looking right, about 90 tall, like the others in art.js. To add one, add it here, to KINDS and to js/lang.js.
const CREW = {
  goldfish: {
    skin: '#ff9130', belly: '#ffe3a3', foot: '#e06a12', neck: -34,
    back(t) { const w = Math.sin(t * 5) * 5; path(`M-18 -42 q-20 -30 -38 ${-24 + w} q8 12 3 22 q6 12 ${-4 + w} 26 q22 2 39 -24z`, '#ffc04d', 4); ln([-26, -44, -46, -58 + w], '#ff9130', 3); ln([-26, -42, -48, -40 + w], '#ff9130', 3); path('M-16 -74 q6 -26 28 -22 q-4 10 8 18z', '#ffc04d', 4); },
    body(skin) { el(1, -48, 30, 36, skin, 4); for (const [x, y] of [[-15, -46], [-9, -36], [-17, -32]]) arc(x, y, 6, -1.2, 1.2, '#e06a12', 3); },
    face(b, s) { eye(5, -64, 8, b, s); eye(22, -62, 7, b, s); el(20, -46, 6, 4.5, '#ffb7a0', 3); },
  },
  jellyfish: {
    skin: '#6fd3e6', belly: null, foot: '#6fd3e6', noFeet: true, neck: -40, wide: true,
    back(t, run) { for (let i = 0; i < 5; i++) { X.beginPath(); for (let j = 0; j <= 5; j++) X.lineTo(-19 + i * 10 + Math.sin(t * 6 + j * .9 + i) * (2 + j) - run * j * 2, -36 + j * 7); X.lineWidth = i % 2 ? 9 : 11; X.strokeStyle = INK; X.stroke(); X.lineWidth = i % 2 ? 4 : 6; X.strokeStyle = i % 2 ? '#fff' : '#ff9fc6'; X.stroke(); } },
    body(skin) { path('M-33 -40 Q-36 -92 1 -92 Q38 -92 35 -40 q-8 9 -17 0 q-8 9 -17 0 q-8 9 -17 0 q-9 9 -17 0z', skin, 4); path('M-22 -60 Q-20 -82 -2 -83', null, 5, 'rgba(255,255,255,.75)'); for (const [x, y, r] of [[-20, -50, 4], [21, -76, 4], [8, -84, 3]]) el(x, y, r, r, '#b6edf5', 0); },
    face(b, s) { eye(4, -62, 6, b, s); eye(22, -62, 6, b, s); arc(13, -55, 5, .2, Math.PI - .2, INK, 3); el(-5, -54, 4, 2.6, '#ff9fc6', 0); el(30, -54, 3.5, 2.6, '#ff9fc6', 0); },
  },
  starfish: {
    skin: '#8d88f2', belly: null, foot: '#6b64d6', neck: -37, star: true,
    body(skin) { X.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, p = r => [1 + Math.cos(a) * r, -47 + Math.sin(a) * r], q = (o, r) => [1 + Math.cos(a + o) * r, -47 + Math.sin(a + o) * r]; if (!i) X.moveTo(...q(-.628, 25)); X.quadraticCurveTo(...q(-.25, 40), ...q(-.13, 45)); X.quadraticCurveTo(...p(56), ...q(.13, 45)); X.quadraticCurveTo(...q(.25, 40), ...q(.628, 25)); } X.closePath(); paint(skin, 4); for (const [x, y, r] of [[1, -84, 4], [-34, -57, 4], [36, -57, 4], [-19, -20, 3.5], [21, -20, 3.5], [1, -74, 3]]) el(x, y, r, r, '#fff3d6', 0); },
    face(b, s) { eye(-4, -56, 6.5, b, s); eye(14, -56, 6.5, b, s); arc(5, -47, 6, .2, Math.PI - .2, INK, 3); },
  },
  octopus: {
    skin: '#e0566f', belly: null, foot: '#e0566f', noFeet: true, neck: -40,
    back(t, run) { for (const [x, d, i] of [[-15, -20, 0], [17, 20, 1], [-6, -8, 2], [9, 8, 3]]) { const w = Math.sin(t * 5 + i * 1.7) * (3 + run * 7), dd = `M${x} -34 q${d * .4 + w} 20 ${d + w} 28 q${d * .5} 5 ${d * .5} -7`; path(dd, null, 17); path(dd, null, 10, i > 1 ? '#c93f5a' : '#e0566f'); } },
    body(skin) { path('M-24 -30 Q-22 -48 -29 -62 Q-30 -94 2 -94 Q34 -94 32 -62 Q24 -48 26 -30 Q2 -18 -24 -30Z', skin, 4); for (const [x, y, r] of [[-17, -78, 4], [-10, -86, 3], [24, -82, 3.5]]) el(x, y, r, r, '#f7a3b0', 0); },
    face(b, s) { eye(3, -64, 7.5, b, s); eye(21, -64, 7, b, s); el(14, -50, 4, 4.5, '#8f2740', 2.5); },
  },
  seahorse: {
    skin: '#a4d65e', belly: '#e9f5b8', foot: '#6fa53a', neck: -44,
    back(t) { const w = Math.sin(t * 3) * 2; path(`M-12 -22 q-30 ${10 + w} -32 -10 q0 -14 13 -13 q10 2 7 11`, null, 15); path(`M-12 -22 q-30 ${10 + w} -32 -10 q0 -14 13 -13 q10 2 7 11`, null, 8, '#a4d65e'); path(`M-18 -52 q-20 ${-12 + w} -22 6 q0 14 20 12z`, '#ffd84f', 3.5); },
    body(skin) { path('M-18 -18 Q-26 -44 -14 -58 Q-24 -92 4 -92 Q22 -91 24 -76 Q24 -62 14 -56 Q26 -40 20 -18 Q0 -4 -18 -18Z', skin, 4); path('M18 -78 h20 q6 -4 6 5 v4 q0 7 -6 4 h-22z', skin, 4); path('M-14 -84 l-9 -12 l13 1 l3 -13 l9 10 l11 -9 l-1 14', '#ffd84f', 3.5); for (const y of [-34, -25]) ln([-15, y, -6, y + 1], '#6fa53a', 3); },
    face(b, s) { eye(9, -75, 6.5, b, s); el(1, -64, 4, 2.6, '#ffb23e', 0); },
  },
  shark: {
    skin: '#7c97b3', belly: '#f3f7fa', foot: '#5b7592', neck: -36,
    back(t, run) { const w = Math.sin(t * 5) * .14; X.save(); X.translate(-18, -30); X.rotate(w - run * .1); path('M4 4 q-18 2 -26 -24 l-13 -9 q4 16 8 22 q-6 10 -4 21 q20 4 38 -2z', '#7c97b3', 4); X.restore(); pg([-20, -62, -40, -90, -6, -82], '#5b7592', 4); },
    body(skin) { path('M-22 -20 C-28 -56 -26 -92 6 -92 C22 -92 36 -82 40 -70 C38 -62 30 -58 25 -56 C27 -44 26 -32 23 -20 C20 -5 -19 -5 -22 -20Z', skin, 4); path('M37 -67 Q22 -62 4 -58 Q8 -46 22 -47 Q27 -50 25 -56 Q34 -60 37 -67Z', '#f3f7fa', 0); for (const x of [-13, -7, -1]) ln([x, -56, x - 2, -47], INK, 2.5); },
    face(b, s) { eye(13, -75, 6, b, s); ln([6, -84, 17, -81], INK, 3.5); path('M6 -58 Q20 -58 34 -64', null, 3); for (let i = 0; i < 4; i++) pg([10 + i * 6, -58 - i * 1.3, 15 + i * 6, -59 - i * 1.3, 13 + i * 6, -52 - i * 1.3], '#fff', 2); },
  },
  narwhal: {
    skin: '#a9bfe0', belly: '#f1f5ff', foot: '#7f99c4', neck: -42,
    back(t) { X.save(); X.translate(-18, -22); X.rotate(Math.sin(t * 4) * .12); path('M4 4 q-14 -2 -20 -14 q-14 -2 -18 -14 q14 -2 20 6 q4 -8 14 -10 q2 10 -4 16 q6 4 12 4z', '#7f99c4', 4); X.restore(); },
    body(skin) { X.save(); X.translate(16, -86); X.rotate(.42); pg([-6, 4, 6, 4, 0, -29], '#fff3d6', 3.5); for (const y of [-3, -10, -17]) ln([-5 + (-y) * .13, y, 5 + y * .13, y - 4], '#d79a3c', 2.5); X.restore(); path('M-24 -20 C-30 -60 -26 -92 4 -91 C30 -90 32 -58 25 -20 C20 -5 -20 -5 -24 -20Z', skin, 4); for (const [x, y, r] of [[-14, -74, 3.5], [-8, -82, 2.5], [-18, -62, 3], [-16, -34, 3]]) el(x, y, r, r, '#7f99c4', 0); },
    face(b, s) { eye(3, -68, 5.5, b, s); eye(20, -68, 5.5, b, s); arc(12, -60, 6, .2, Math.PI - .2, INK, 3); el(-6, -58, 4, 2.6, '#ffb1c4', 0); el(25, -58, 3, 2.4, '#ffb1c4', 0); },
  },
  walrus: {
    skin: '#b3806a', belly: '#e7c3a6', foot: '#8a5a47', neck: -32,
    back(t) { X.save(); X.translate(-20, -16); X.rotate(Math.sin(t * 3) * .1); path('M6 2 q-16 8 -30 0 q-8 -10 -2 -14 q8 2 14 2 q10 -4 20 0z', '#8a5a47', 4); X.restore(); },
    body(skin) { path('M-28 -20 C-36 -60 -26 -90 2 -90 C30 -90 36 -58 29 -20 C24 -3 -24 -3 -28 -20Z', skin, 4); ln([-13, -86, -9, -80], '#8a5a47', 3); ln([-6, -88, -3, -81], '#8a5a47', 3); },
    face(b, s) { eye(2, -70, 5.5, b, s); eye(20, -70, 5.5, b, s); for (const x of [5, 19]) path(`M${x - 4} -52 h8 l-3 19 q-2 3 -4 0z`, '#fffbe8', 3.5); for (const x of [4, 20]) el(x, -55, 10, 7.5, '#e7c3a6', 3.5); el(12, -62, 5, 3.6, INK, 0); for (const x of [1, 6, 18, 23]) el(x, -54, 1.4, 1.4, '#8a5a47', 0); },
  },
};
for (const k in CREW) SKIN[k] = [CREW[k].skin, CREW[k].belly || CREW[k].skin];
