'use strict';
// ---------- helpers ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, to, by) => v < to ? Math.min(v + by, to) : Math.max(v - by, to);
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

// Player identity colours (neckerchief, marker, HUD)
const PCOL = [
  { main: '#ffc53d', dark: '#b97a00' },
  { main: '#4fe0b5', dark: '#0f7f62' },
  { main: '#ff8fc0', dark: '#a93a72' },
  { main: '#9fb4ff', dark: '#4558b0' },
];

// ---------- saved settings ----------
const DEFAULT_KEYS = [
  { l: 'KeyA', r: 'KeyD', a: 'KeyS', j: 'KeyW' },
  { l: 'ArrowLeft', r: 'ArrowRight', a: 'ArrowDown', j: 'ArrowUp' },
  { l: 'KeyJ', r: 'KeyL', a: 'KeyK', j: 'KeyI' },
  { l: 'Numpad4', r: 'Numpad6', a: 'Numpad5', j: 'Numpad8' },
];
const save = {
  sfx: 0.8, music: 0.45, voices: 1, shake: true, keys: structuredClone(DEFAULT_KEYS), best: {},
  slots: [{ kind: 0, input: 'keys' }, { kind: 1, input: 'bot' }, { kind: 2, input: 'off' }, { kind: 3, input: 'off' }],
  boat: 0, chores: 3, race: 6, timed: true, shift: 20, lives: 3, level: 2, lang: 'en', skill: 1, botSail: true, mix: false, nick: '', fold: false,
};
try { Object.assign(save, JSON.parse(localStorage.getItem('chore-overboard') || '{}')); } catch (e) { /* storage blocked */ }
if (![-1, 0, 1, 2, 3, 4].includes(save.boat)) save.boat = 0;
const persist = () => { try { localStorage.setItem('chore-overboard', JSON.stringify(save)); } catch (e) { /* storage blocked */ } };
const keyName = c => ({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: tr('Space') }[c]
  || c.replace(/^Key|^Digit/, '').replace(/^Numpad(.*)/, (_, n) => tr('Num {n}', { n })));

// ---------- input ----------
// Taps are latched until a physics step has seen them, so a press shorter than a frame is never lost.
const Input = {
  down: new Set(), tapped: new Set(), touch: { l: 0, r: 0, a: 0, j: 0 }, touchTap: {}, pads: [], capture: null,
  init() {
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); const f = this.capture; this.capture = null; f(e.code); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.repeat) { this.down.add(e.code); this.tapped.add(e.code); }
      UI.onKey(e);
      if (G.running && /^(Arrow|Space)/.test(e.code)) e.preventDefault();
    });
    addEventListener('keyup', e => this.down.delete(e.code));
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.clear(); UI.autoPause(); } });
  },
  clear() { this.down.clear(); this.tapped.clear(); this.touch = { l: 0, r: 0, a: 0, j: 0 }; this.touchTap = {}; },
  poll() {
    let list = [];
    try { list = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* not allowed in this frame */ }
    this.pads = list.filter(Boolean).map(p => {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), x = p.axes[0] || 0, y = p.axes[1] || 0;
      return { l: b(14) || x < -.35, r: b(15) || x > .35, u: b(12) || y < -.5, d: b(13) || y > .5, j: b(0) || b(12), a: b(1) || b(2) || b(13) || b(7) || y > .7, ok: b(0), back: b(1), start: b(9) };
    });
  },
  read(i) {
    const how = Net.inputFor(i), out = { l: false, r: false, a: false, j: false }; i = Net.keysFor(i); // online, a guest uses their own first set of controls
    if (how === 'keys') {
      const k = save.keys[i];
      for (const q in out) out[q] = this.down.has(k[q]) || this.tapped.has(k[q]);
    } else if (how.startsWith('pad')) {
      const p = this.pads[+how[3]];
      if (p) for (const q in out) out[q] = p[q];
    }
    if (i === 0) for (const q in out) out[q] = out[q] || !!this.touch[q] || !!this.touchTap[q];
    if (out.l && out.r) out.l = out.r = false;
    return out;
  },
  consume() { this.tapped.clear(); this.touchTap = {}; },
};

// ---------- sound: everything is synthesised, no audio files ----------
const Sound = {
  ctx: null, sg: null, mg: null, song: 'menu',
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(), comp = c.createDynamicsCompressor();
    comp.connect(c.destination);
    this.sg = c.createGain(); this.mg = c.createGain(); this.sg.connect(comp); this.mg.connect(comp);
    this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.volumes(); this.beat = 0; this.next = c.currentTime + .1;
    setInterval(() => this.schedule(), 60);
  },
  volumes() { if (this.ctx) { this.sg.gain.value = save.sfx; this.mg.gain.value = save.music * .5; } },
  tone(f, dur, type = 'square', vol = .2, to = f, when = 0, out = this.sg) {
    if (!this.ctx) return;
    const c = this.ctx, t = when || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur, vol = .2, freq = 1200, type = 'bandpass', when = 0, out = this.sg) {
    if (!this.ctx) return;
    const c = this.ctx, t = when || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur);
  },
  play(n) {
    if (!this.ctx || Net.quiet) return;
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a), now = this.ctx.currentTime;
    switch (n) {
      case 'jump': T(260, .16, 'triangle', .28, 560); break;
      case 'land': N(.07, .14, 320, 'lowpass'); break;
      case 'slide': N(.22, .1, 1800); break;
      case 'bubble': T(rand(380, 620), .1, 'sine', .12, 980); break;
      case 'warn': T(720, .06, 'square', .07); T(720, .06, 'square', .07, 720, now + .13); break;
      case 'steam': N(.7, .22, 3400, 'highpass'); break;
      case 'clank': T(170, .25, 'square', .2, 60); N(.18, .25, 900); break;
      case 'zap': for (let i = 0; i < 5; i++) T(rand(500, 1500), .05, 'sawtooth', .08, 200, now + i * .05); break;
      case 'pop': T(480, .09, 'sine', .3, 150); break;
      case 'roll': T(110, .3, 'triangle', .3, 70); break;
      case 'hit': T(420, .3, 'sawtooth', .2, 70); N(.2, .28, 700); break;
      case 'grab': T(620, .07, 'triangle', .25); T(930, .1, 'triangle', .25, 930, now + .07); break;
      case 'done': [523, 659, 784, 1047].forEach((f, i) => T(f, .18, 'triangle', .26, f, now + i * .08)); break;
      case 'bell': T(1240, .7, 'sine', .3, 1230); T(1860, .5, 'sine', .14, 1850); break;
      case 'slurp': T(180, .22, 'sawtooth', .16, 520); break;
      case 'creak': T(92, .7, 'sawtooth', .12, 58); T(140, .5, 'triangle', .22, 92, now + .25); break;
      case 'off': T(300, .3, 'square', .1, 40); N(.12, .12, 2600); break;
      case 'tick': T(980, .04, 'square', .08); break;
      case 'ui': T(520, .05, 'triangle', .16, 640); break;
      case 'shift': T(330, .14, 'square', .1); T(440, .14, 'square', .1, 440, now + .14); T(660, .26, 'square', .1, 660, now + .28); break;
      case 'win': [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => T(f, .24, 'triangle', .26, f, now + i * .12)); break;
      case 'lose': [330, 294, 247, 196].forEach((f, i) => T(f, .24, 'triangle', .22, f * .97, now + i * .14)); break;
    }
  },
  // An original little jig in 6/8, written as scale steps in D dorian. '.' holds, '-' rests.
  lead: ('0 . 2 4 . 2 | 5 . 4 2 . . | 1 . 3 5 . 3 | 4 . 1 -1 . . | 0 . 2 4 5 7 | 9 . 7 5 . 4 | 3 2 1 4 . 1 | 0 . . - . . | ' +
    '7 . 7 9 . 7 | 5 4 5 7 . . | 6 . 6 8 . 6 | 4 3 4 6 . . | 5 . 7 5 4 2 | 3 . 5 3 2 1 | 0 2 1 -1 . 1 | 0 . . - . .').replace(/\| /g, '').split(' '),
  roots: [0, 5, 1, 4, 0, 5, 4, 0, 0, 5, 6, 4, 3, 1, 4, 0],
  hz(step, base = 293.66) { const s = [0, 2, 3, 5, 7, 9, 10], o = Math.floor(step / 7); return base * 2 ** (o + s[step - o * 7] / 12); },
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .2) {
      const len = this.song === 'play' ? .148 : .19, i = this.beat % this.lead.length, bar = i / 6 | 0, q = i % 6, t = this.next, o = this.mg;
      if (save.music > 0) {
        const n = this.lead[i];
        if (n !== '.' && n !== '-') {
          let hold = 1; while (this.lead[i + hold] === '.') hold++;
          const f = this.hz(+n), d = hold * len * .95;
          this.tone(f, d, 'sawtooth', .07, f, t, o); this.tone(f * 1.006, d, 'square', .06, f * 1.006, t, o);
        }
        const r = this.hz(this.roots[bar], 73.42);
        if (q === 0) this.tone(r, .22, 'triangle', .42, r, t, o);
        if (q === 3) this.tone(r * 1.5, .16, 'triangle', .3, r * 1.5, t, o);
        if (q === 2 || q === 5) [0, 2, 4].forEach(k => this.tone(this.hz(this.roots[bar] + k), .07, 'square', .025, undefined, t, o));
        if (this.song === 'play') this.noise(.03, q % 3 ? .05 : .12, q % 3 ? 7000 : 2500, 'highpass', t, o);
      }
      this.beat++; this.next += len;
    }
  },
};
