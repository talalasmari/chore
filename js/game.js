'use strict';
const HIT_BONUS = 3, TRIAL_PENALTY = 2;
const TRIAL_LIST = [['cocoa', 'leak', 'teeth', 'clock', 'stoke'], ['kelp', 'scope', 'snack', 'clock', 'leak'], ['drinks', 'supper', 'heat', 'wax', 'clock'], ['lantern', 'potion', 'library', 'fuses', 'leak'], ['popcorn', 'balloon', 'ride', 'mirror', 'stoke']];
const MEDALS = [['Gold', 50], ['Silver', 65], ['Bronze', 90]];

const G = {
  mode: 'demo', state: 'play', running: false, paused: false, time: 0, clock: 0, boat: BOATS[0], skill: 1,
  level: 1, get L() { return LEVELS[this.level]; }, crew: [], gremlins: [], gadgets: [], shots: [], fx: [], floaters: [], list: [], turn: 0, order: [], shakeAmt: 0, freeze: 0, bellCd: 0,

  setup(boatIdx, mix = 0) {
    this.boatIdx = boatIdx; this.mix = mix; this.boat = mix ? mixUp(BOATS[boatIdx], mix) : BOATS[boatIdx]; this.wasDark = this.wasWave = false; this.gadgets = [...this.boat.gadgets, ...this.boat.extra.slice(0, this.L.extra).flat()].map((g, i) => new Gadget(g, i, this.L));
    this.shots = []; this.fx = []; this.floaters = []; this.time = 0; this.clock = 0; this.freeze = 0; this.bellCd = 0; this.auto = 1.5; this.paused = false; this.result = null;
    Render.buildBoat(this.boat);
  },
  spawn(i, kind, off = 0) { const [x, d] = this.boat.spawn; return new Critter(i, kind, x + off, d); },
  get roster() { return Net.live ? Net.cast : save.slots; },
  active() { return this.roster.map((s, i) => ({ ...s, i })).filter(s => s.input !== 'off'); },

  // ---------- starting modes ----------
  startDemo() {
    Net.cast = null; this.mode = 'demo'; this.running = false; this.level = 1; this.setup(Math.max(0, save.boat)); this.skill = 1; this.state = 'play';
    this.crew = [0, 1, 2, 3].map(i => this.spawn(i, [0, 2, 1, 5][i], i * 60 - 90)); this.gremlins = [];
    this.crew.forEach(c => { c.bot = true; c.list = shuffle(this.boat.chores); }); this.list = this.boat.chores;
    Sound.song = 'menu';
  },
  begin(mode, boat, from) { // from: the host's set-up, when joining their game
    if (Net.on && !from) Net.cast = Net.seats.map(s => ({ ...s, owner: s.input === 'bot' ? 'H' : s.owner })); else if (!Net.on) Net.cast = null;
    this.mode = mode; this.running = true; this.level = from ? from.level : mode === 'practice' ? 1 : save.level;
    if (boat < 0) { boat = pick(BOATS.map((_, i) => i).filter(i => i !== this.lastBoat)); this.lastBoat = boat; } // surprise: a different boat each game
    this.setup(boat, from ? from.mix : save.mix && (mode === 'turns' || mode === 'scramble') ? 1 + Math.floor(rand(1e9)) : 0); this.skill = save.skill; this.gremlins = []; this.crew = []; Sound.song = 'play'; Input.clear();
    const act = this.active(); this.round = 1; this.tn = from ? from.n : (this.tn || 0) + 1;
    if (mode === 'trial') {
      this.list = TRIAL_LIST[boat]; this.crew = [this.spawn(0, save.slots[0].kind)]; this.penalty = 0; this.setState('ready');
      this.gadgets.forEach(g => g.next = 1.2 + (g.i * 1.37) % 3.4);
    } else if (mode === 'scramble') {
      this.list = from ? from.list : this.pickChores(); this.crew = act.map((s, k) => this.spawn(s.i, s.kind, (k - (act.length - 1) / 2) * 62)); this.setState('ready');
    } else if (mode === 'turns') {
      this.list = from ? from.list : this.pickChores(); this.crew = act.map(s => this.spawn(s.i, s.kind));
      this.crew.forEach(c => { c.bonus = 0; c.used = 0; });
      this.order = from ? from.order : this.crew.filter(c => this.roster[c.slot].input !== 'bot' || save.botSail).map(c => c.slot); this.turn = 0;
    } else if (mode === 'practice') {
      this.list = ['cocoa']; this.crew = [this.spawn(0, save.slots[0].kind)]; this.lesson = 0; this.setState('play'); Lessons.enter(this);
    }
    this.crew.forEach(c => { c.bot = mode !== 'trial' && mode !== 'practice' && this.roster[c.slot].input === 'bot'; if (Net.live) c.nick = Net.cast[c.slot].name; });
    if (Net.live && Net.host) { Net.playing = true; Net.tell(this.opening()); }
    if (mode === 'turns') { if (from) this.setState('wait'); else this.startTurn(); }
    if (from && from.snap) this.restore(from.snap);
    Render.snapCamera(); UI.buildHud();
  },
  // What a guest needs to start the same game, and to come back into one that is under way.
  opening() { return { t: 'start', mode: this.mode, boat: this.boatIdx, mix: this.mix, level: this.level, list: this.list, order: this.order, n: this.tn, cast: Net.cast }; },
  snapshot() { return { state: this.state, turn: this.turn, round: this.round, clock: this.clock, time: this.time, timed: !!this.timed, hearts: this.maxHearts || 3, crew: this.crew.map(c => ({ s: c.slot, x: c.x, y: c.y, h: c.hearts, carry: c.carry, leg: c.leg, done: [...c.done], used: c.used || 0, bonus: c.bonus || 0, landed: c.landed, taken: c.taken })) }; },
  restore(m) {
    if (this.mode === 'turns') this.startTurn({ turn: num(m.turn, 0, this.order.length - 1) | 0, round: num(m.round, 1, 999), timed: !!m.timed, hearts: num(m.hearts, 1, 3), clock: num(m.clock, 0, 1e5), n: this.tn });
    for (const q of m.crew || []) { const c = this.crew.find(c => c.slot === q.s); if (c) Object.assign(c, { x: num(q.x, 0, WORLD_W), y: num(q.y, 0, 1300), hearts: num(q.h, 0, 3), carry: CHORES[q.carry] ? q.carry : null, leg: num(q.leg, 0, 2) | 0, done: new Set((q.done || []).filter(id => CHORES[id])), used: num(q.used, 0, 1e5), bonus: num(q.bonus, 0, 99), landed: num(q.landed, 0, 1e4), taken: num(q.taken, 0, 1e4) }); if (c) { c.px = c.x; c.py = c.y; c.inv = 1.2; c.ground = FLOORS.includes(c.y); } }
    this.time = num(m.time, 0, 1e6); this.clock = num(m.clock, 0, 1e5); this.setState(m.state === 'over' ? 'over' : 'play');
  },
  pickChores() {
    // Longer chores turn up more often as the difficulty rises.
    const n = this.mode === 'scramble' ? save.race : save.chores, all = shuffle(this.boat.chores), long = all.filter(id => CHORES[id].steps.length > 2), short = all.filter(id => CHORES[id].steps.length < 3);
    const want = Math.min(long.length, Math.max(n - short.length, Math.round(n * [0, .2, .34, .5, .67][this.level]))); return shuffle([...long.slice(0, want), ...short.slice(0, n - want)]);
  },
  setState(s) { this.state = s; this.stateT = 0; },
  get sailor() { return this.crew.find(c => c.slot === this.order[this.turn]); },
  live() { return this.mode === 'turns' ? [this.sailor] : this.crew; }, // who is walking about
  watched() { return Net.live && this.mode === 'scramble' ? this.crew.filter(c => Net.mine(c.slot)) : this.live(); }, // who this screen follows

  startTurn(m) { // a fetched item stays with the sailor between shifts, so a failed shift is not a total loss. m: the host's word, online
    if (m) { this.turn = m.turn; this.round = m.round; if (m.time) this.time = m.time; } this.tn = m ? m.n : this.tn + 1; this.late = 0;
    const c = this.sailor, [x, d] = this.boat.spawn;
    Object.assign(c, { x, px: x, y: FLOORS[d], py: FLOORS[d], vx: 0, vy: 0, ground: true, stun: 0, inv: 1.2, hearts: m ? m.hearts : save.lives, ox: 0, oy: 0, heard: performance.now(), inp: null, work: 0, face: 1, slide: 0, lift: 0, drop: null, crouch: false, spin: 0, ai: {} });
    this.shots = []; this.gadgets.forEach(g => { g.state = 'idle'; g.t = 0; g.drop = 0; });
    // shift rules are read here, so a change made while paused starts with the next shift
    this.timed = m ? m.timed : save.timed; this.maxHearts = m ? m.hearts : save.lives; this.clock = m ? m.clock : this.timed ? save.shift + Math.min(12, c.bonus) : 0; c.bonus = 0;
    if (!m) Net.say({ t: 'turn', turn: this.turn, round: this.round, timed: this.timed, hearts: this.maxHearts, clock: this.clock, time: this.time, n: this.tn });
    this.gremlins = this.crew.filter(o => o !== c).map(o => ({ slot: o.slot, crew: o, sel: -1, cd: 0, rep: 0, ai: {}, prev: {} }));
    this.setState('intro'); Sound.play('shift'); Render.snapCamera(); UI.banner(Net.live && Net.mine(c.slot) ? tr('Your shift!') : tr('{who} is up', { who: nameOf(c) }), c.bot || Net.live && !Net.mine(c.slot) ? tr('Gremlins: pick a gadget with left and right, Act fires, Jump bluffs') : tr('Finish one chore. Everyone else haunts the gadgets.'), c.slot); UI.buildHud();
  },
  endTurn(why, told) { // told: the sailor's device, or the host, already said so
    const c = this.sailor; if (!told) Net.say({ t: 'over', why, used: c.used, n: this.tn }); this.setState('over'); this.why = why; if (why !== 'chore') Sound.play(why === 'done' ? 'win' : 'lose');
    UI.banner(tr({ done: 'List finished!', chore: 'Good shift!', hearts: 'Washed out!', time: 'Shift over!' }[why]), why === 'done' ? tr('{who} did every chore in {t}', { who: nameOf(c), t: fmt(c.used) }) : tr('{a} of {b} chores done', { a: c.done.size, b: this.list.length }), c.slot);
  },
  nextTurn() {
    this.turn++;
    if (this.turn >= this.order.length) {
      const fin = this.crew.filter(c => c.done.size >= this.list.length);
      if (fin.length) return this.finish(this.crew.filter(c => this.order.includes(c.slot)).sort((a, b) => b.done.size - a.done.size || a.used - b.used || b.landed - a.landed));
      this.turn = 0; this.round++;
    }
    this.startTurn();
  },
  finish(rank) {
    if (Net.live && Net.host) Net.tell({ t: 'finish', rank: rank.map(c => c.slot), st: Object.fromEntries(this.crew.map(c => [c.slot, { time: c.time, used: c.used, landed: c.landed, taken: c.taken, done: [...c.done] }])) });
    this.rank = rank; this.setState('finished'); this.running = false; Sound.play('win');
    if (this.mode === 'trial') {
      const t = this.clock + this.penalty, k = this.bestKey(this.boatIdx, this.level), old = save.best[k]; this.result = { t, record: old === undefined || t < old, old };
      if (this.result.record) { save.best[k] = t; persist(); }
    }
    UI.results();
  },

  bestKey: (boat, level) => 'boat' + boat + (level === 1 ? '' : 'L' + level), // Breezy is the original tuning, so it keeps the old records
  medals(level, boat) { return MEDALS.map(([n, t]) => [n, Math.round(t * LEVELS[level].medal * (BOATS[boat].par || 1))]); },

  // ---------- chores ----------
  listFor(c) { return c.list || this.list; },
  openJobs(c) {
    const out = [];
    for (const id of this.listFor(c)) {
      if (c.done.has(id)) continue; const ch = CHORES[id];
      if (c.carry && c.carry !== id) continue;
      const i = c.carry === id ? clamp(c.leg, 1, ch.steps.length - 1) : 0, [s, label] = ch.steps[i], [x, deck] = this.boat.stations[s];
      out.push({ key: id + i, id, step: i, last: i === ch.steps.length - 1, x, deck, label, time: ch.steps.length === 1 ? 1.8 * Math.min(1.15, this.L.work) : WORK_TIME * this.L.work, type: 'chore' });
    }
    return out;
  },
  stationFor(c) {
    if (this.mode === 'turns' && this.state !== 'play') return null;
    let best = null, bd = 52;
    for (const j of this.openJobs(c)) if (j.deck === c.deck && !c.crate) { const d = Math.abs(j.x - c.x); if (d < bd) { bd = d; best = j; } }
    if (!best && this.mode === 'scramble' && this.bellCd <= 0) for (const [x, deck] of this.boat.bells) if (deck === c.deck && Math.abs(x - c.x) < 46) best = { key: 'bell', x, deck, label: 'Ring for trouble', time: .28, type: 'bell' };
    return best;
  },
  finishStep(c, st, told) {
    if (!told) Net.say({ t: 'step', s: c.slot, id: st.id, n: st.step, b: st.type === 'bell' ? 1 : 0 });
    if (st.type === 'bell') return this.ringBell(c, told);
    if (!st.last) { c.carry = st.id; c.leg = st.step + 1; Sound.play('grab'); this.float(c.x, c.y - 120, tr(CHORES[st.id].steps[c.leg][1]), c.slot); return; }
    c.carry = null; c.leg = 0; c.done.add(st.id); Sound.play('done');
    for (let i = 0; i < 18; i++) this.fx.push({ kind: 'star', x: c.x, y: c.y - 70, vx: rand(-240, 240), vy: rand(-420, -80), t: 0, life: rand(.5, 1), r: rand(5, 10), col: PCOL[c.slot].main });
    this.float(c.x, c.y - 130, tr('Chore done!'), c.slot);
    if (this.mode === 'demo') { if (c.done.size >= c.list.length) c.done.clear(); return; }
    if (this.mode === 'practice') return;
    UI.dirty = true;
    if (this.mode === 'turns') return told ? undefined : this.endTurn(c.done.size >= this.list.length ? 'done' : 'chore'); // one chore per shift
    if (c.done.size >= this.list.length) {
      c.time = this.clock; if (Net.leads()) this.finish([c, ...this.crew.filter(o => o !== c).sort((a, b) => b.done.size - a.done.size)]);
    }
  },
  ringBell(c, told) {
    this.bellCd = 5; Sound.play('bell'); this.float(c.x, c.y - 130, tr('Trouble!'), c.slot); this.bellBy = c.slot; if (told) return;
    for (const o of this.crew) if (o !== c) {
      const near = this.gadgets.filter(g => g.deck === o.deck && g.ready).sort((a, b) => Math.abs(a.x - o.x) - Math.abs(b.x - o.x)).slice(0, 2);
      near.forEach(g => this.trig(g, c.slot, false, o));
    }
  },

  // ---------- gadgets ----------
  choices(deck) { return this.gadgets.filter(g => g.deck === deck).sort((a, b) => a.x - b.x); },
  // Set off a gadget. If the target plays on another device, this copy waits for the message to reach them,
  // so the trap springs at the same moment on both screens.
  trig(g, owner, fake, target) {
    if (!g.trigger(owner, fake, target.x)) return false;
    if (Net.live) { if (!Net.owns(target.slot)) g.t = -Net.lag(target.slot); Net.say({ t: 'trig', g: g.i, o: owner, f: fake ? 1 : 0, x: Math.round(target.x) }); }
    return true;
  },
  fire(gr, fake, target) {
    const g = this.gadgets[gr.sel]; if (!g || gr.cd > 0 || !this.trig(g, gr.slot, fake, target)) return false;
    gr.cd = (fake ? .45 : .9) * this.L.haunt; return true;
  },
  // Where the sailor will be in a moment: they run on, but stop at their next job or tube.
  foresee(c, secs) {
    if (c.working) return c.x;
    if (c.seenAt !== this.time) {
      c.seenAt = this.time; let bc = 1e9, best = null; c.goalX = null;
      for (const j of this.openJobs(c)) { const k = AI.cost(this.boat, c.x, c.deck, j.x, j.deck); if (k < bc) { bc = k; best = j; } }
      if (best) { const t = best.deck !== c.deck && AI.tube(this.boat, c.x, c.deck, best.x, best.deck); c.goalX = t ? t.x : best.x; }
    }
    const b = BOUNDS[c.deck], px = clamp(c.x + c.vx * secs, b[0], b[1]), g = c.goalX;
    return g !== null && (g - c.x) * (g - px) <= 0 ? g : px;
  },
  // ---------- the boat's own trouble ----------
  icy(c) { const L = this.boat.ice; return !!L && !c.crate && L.some(([a, b, d]) => d === c.deck && c.x > a && c.x < b); },
  // Waves: a warning, then the boat leans and everything slides one way. Worked out from the time alone, so every screen agrees.
  wave() {
    if (!this.boat.waves || this.mode === 'demo') return null; const P = WAVE.every[this.level], n = Math.floor(this.time / P), left = P - this.time % P, dir = (n * 7 + 3) % 5 < 2 ? 1 : -1;
    if (left < WAVE.roll) return { dir, roll: Math.sin(Math.PI * (1 - left / WAVE.roll)) ** .6 }; return left < WAVE.roll + WAVE.warn ? { dir, roll: 0 } : null;
  },
  push() { if (this.state !== 'play') return 0; const w = this.wave(); return w ? w.dir * w.roll * WAVE.push[this.level] : 0; },
  // How dark it is, 0 to 1. The lights flicker before they fail.
  gloom() {
    if (!this.boat.dark || this.mode === 'demo') return 0; const P = DARK.every, off = P * DARK.share[this.level], q = this.time % P - (P - off);
    return q < -1 ? 0 : q < 0 ? (Math.sin(q * 34) > .3 ? .6 : 0) : Math.min(1, q * 4, (off - q) * 4);
  },
  // How well placed a gadget is to catch the sailor if it went off now. Lower is better; hit = it should connect.
  lineUp(g, target) {
    let score, hit;
    if (g.def.dodge === 'roll') { const d = Math.abs(target.x - g.x); hit = d > 130 && d < 380; score = hit ? 70 + Math.abs(d - 220) * .3 : 200 + d; }
    else if (g.def.dodge === 'lob') { const d = Math.abs(target.x - g.x); hit = d < 430; score = hit ? 45 + (target.working ? 0 : 40) + d * .05 : 200 + d; }
    else { const px = this.foresee(target, g.def.warn + .1), [x0, x1] = g.zone(), mid = (x0 + x1) / 2, half = (x1 - x0) / 2; score = Math.max(0, Math.abs(px - mid) - half * .5); hit = Math.abs(px - mid) < half + 4; }
    return { score: score + (g.ready ? 0 : 1000), hit: hit && g.ready };
  },
  // Auto-switch: hop to the best placed gadget nobody else is holding. The player still decides when to fire.
  autoSwitch(gr, list, dt, target) {
    gr.sw = Math.max(0, (gr.sw || 0) - dt); if (gr.sw > 0) return;
    const taken = this.gremlins.filter(o => o !== gr).map(o => o.sel), cur = this.gadgets[gr.sel]; let best = cur, bs = this.lineUp(cur, target).score - 25; // stay put unless another is clearly better
    for (const g of list) if (g !== cur && !taken.includes(g.i)) { const s = this.lineUp(g, target).score; if (s < bs) { bs = s; best = g; } }
    if (best !== cur) { gr.sel = best.i; gr.sw = .12; }
  },
  stepGremlin(gr, inp, target, dt) {
    gr.cd = Math.max(0, gr.cd - dt);
    const list = this.choices(target.deck); let k = list.findIndex(g => g.i === gr.sel);
    if (k < 0) { // sailor changed deck: jump to the closest gadget nobody else is holding
      const taken = this.gremlins.filter(o => o !== gr).map(o => o.sel);
      const near = list.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x)); const g = near.find(g => !taken.includes(g.i)) || near[0]; gr.sel = g.i; k = list.indexOf(g);
    }
    if (gr.crew.bot) return AI.gremlin(gr, target, this, dt);
    const d = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), p = gr.prev;
    if (d) { gr.rep -= dt; if (d !== p.d) { gr.rep = .28; gr.sel = list[clamp(k + d, 0, list.length - 1)].i; Sound.play('tick'); } else if (gr.rep <= 0) { gr.rep = .11; gr.sel = list[clamp(k + d, 0, list.length - 1)].i; } }
    const auto = save.slots[Net.keysFor(gr.slot)].auto; gr.hold = d ? 1 : Math.max(0, (gr.hold || 0) - dt); // steering by hand pauses auto-switch for a second
    if (auto && gr.hold <= 0) this.autoSwitch(gr, list, dt, target);
    if (inp.a && !p.a) this.fire(gr, false, target);
    if (inp.j && !p.j) this.fire(gr, true, target);
    gr.hot = auto && gr.cd <= 0 && this.lineUp(this.gadgets[gr.sel], target).hit;
    gr.prev = { d, a: inp.a, j: inp.j };
  },
  hit(c, x, owner, up, told, ball) {
    if (!told) { if (c.inv > 0 || c.stun > 0) return; Net.say({ t: 'hit', s: c.slot, x: Math.round(x), o: owner, u: up ? 1 : 0, b: ball ? 1 : 0 }); }
    const turns = this.mode === 'turns', dir = Math.sign(c.x - x) || -c.face;
    c.stun = turns ? .55 : .85; c.inv = c.stun + 1.1; c.vx = dir * 360; c.vy = up ? -780 : -480; c.ground = false; c.lift = 0; c.slide = 0; c.work = 0; c.spin = 0; c.taken++;
    if (!turns && c.carry) { if (--c.leg <= 0) { c.carry = null; c.leg = 0; } this.float(c.x, c.y - 120, tr('Dropped it!'), c.slot); }
    Sound.play('hit'); this.shake(12); this.freeze = .06;
    for (let i = 0; i < 12; i++) this.fx.push({ kind: 'star', x: c.x, y: c.y - 45, vx: rand(-320, 320), vy: rand(-360, 80), t: 0, life: rand(.3, .6), r: rand(4, 9), col: i % 2 ? '#fff3d6' : '#ff6b4a' });
    const o = this.crew.find(q => q.slot === owner); if (o && o !== c) { o.landed++; if (turns && this.timed) { o.bonus += HIT_BONUS; this.float(x, c.y - 160, tr('+{n}s', { n: HIT_BONUS }), owner); } }
    if (this.mode === 'trial') { this.penalty += TRIAL_PENALTY; this.float(c.x, c.y - 130, tr('+{n}s', { n: TRIAL_PENALTY }), 0); }
    if (turns && --c.hearts <= 0 && !told) this.endTurn('hearts');
    UI.dirty = true;
  },

  // ---------- one fixed physics step ----------
  step(dt) {
    if (this.state === 'finished') return;
    if (this.freeze > 0) { this.freeze -= dt; this.crew.forEach(c => { c.px = c.x; c.py = c.y; }); this.shots.forEach(s => { s.px = s.x; s.py = s.y; }); return; }
    this.time += dt; this.stateT = (this.stateT || 0) + dt; const S = this.state, still = { l: false, r: false, a: false, j: false };
    if (S === 'ready') { const n = Math.ceil(2.1 - this.stateT); if (n !== this.lastN) { this.lastN = n; Sound.play('tick'); } if (this.stateT > 2.1) { this.setState('play'); Sound.play('shift'); } }
    if (S === 'intro' && this.stateT > 1.7) this.setState('play');
    if (S === 'over' && Net.leads() && this.stateT > (this.why === 'chore' ? 1.5 : 2.1)) { this.nextTurn(); return; }
    const go = this.state === 'play';
    if (go && this.running && this.mode !== 'practice') {
      if (this.mode === 'turns') {
        const was = this.clock; this.clock += this.timed ? -dt : dt; this.sailor.used += dt; if (this.timed && this.clock < 5 && Math.ceil(was) !== Math.ceil(this.clock)) Sound.play('tick');
        if (this.timed && this.clock <= 0) { this.clock = 0; if (Net.owns(this.sailor.slot) || Net.leads() && (this.late += dt) > 2.5) this.endTurn('time'); } // the sailor's own device calls time
      } else this.clock += dt;
    }
    this.bellCd = Math.max(0, this.bellCd - dt);
    const wv = this.wave(), dk = this.gloom() > .5; if (!!wv !== this.wasWave) { this.wasWave = !!wv; if (wv) Sound.play('creak'); } if (dk !== this.wasDark) { this.wasDark = dk; if (go) Sound.play(dk ? 'off' : 'grab'); }
    for (const c of this.live()) {
      if (!Net.owns(c.slot)) { c.step(this.state === 'play' ? Net.ghost(c) : still, dt, this); Net.settle(c, dt); continue; }
      if (c.ox || c.oy) Net.settle(c, dt);
      c.step(c.inp = this.state !== 'play' ? still : c.bot ? AI.sailor(c, this, dt) : Input.read(c.slot), dt, this);
    }
    if (go && this.mode === 'turns') for (const gr of this.gremlins) if (!Net.owns(gr.slot)) gr.cd = Math.max(0, gr.cd - dt); else this.stepGremlin(gr, gr.crew.bot ? still : Input.read(gr.slot), this.sailor, dt);
    if (go && this.mode === 'practice') Lessons.step(this, dt);
    // the boat looks after its own gadgets when nobody is haunting them
    if (go && this.mode === 'trial') for (const g of this.gadgets) if ((g.next -= dt) <= 0) { g.next = 4.2 * this.L.beat; g.trigger(-1, false, this.crew[0].x); }
    if (go && this.mode === 'turns' && this.L.auto && Net.leads() && (this.auto -= dt) <= 0) { // rough seas: the boat joins in
      this.auto = this.L.auto * rand(.6, 1.4); const c = this.sailor, near = this.gadgets.filter(g => g.ready && g.deck === c.deck && Math.abs(g.x - c.x) < 420); if (near.length) this.trig(pick(near), -1, false, c);
    }
    if (go && Net.leads() && (this.mode === 'scramble' || this.mode === 'demo') && (this.auto -= dt) <= 0) {
      this.auto = rand(.7, 1.5) * this.L.haunt; const c = pick(this.crew), g = this.gadgets.filter(g => g.ready && g.deck === c.deck && Math.abs(g.x - c.x) < 420); if (g.length) this.trig(pick(g), -1, false, c);
      if (this.mode === 'scramble' && this.bellCd <= 0) for (const b of this.crew) if (b.bot && b.ground && this.boat.bells.some(([x, d]) => d === b.deck && Math.abs(x - b.x) < 90) && Math.random() < .5) { this.ringBell(b); break; }
    }
    for (const g of this.gadgets) g.step(dt, this);
    for (const s of this.shots) {
      s.px = s.x; s.py = s.y; s.life -= dt; s.x += s.vx * dt; s.rot += s.vx * dt / s.r;
      if (s.kind === 'barrel') { s.vy += 1900 * dt; s.y += s.vy * dt; if (s.y > s.floor - s.r) { s.y = s.floor - s.r; s.vy = -690; Sound.play('land'); this.puff(s.x, s.floor, 4, '#fff3d6'); } }
      if (s.kind === 'pie') { s.vy += s.g * dt; s.y += s.vy * dt; if (s.y > s.floor - s.r) s.life = 0; }
      const b = BOUNDS[s.deck]; if (s.x < b[0] - 20 || s.x > b[1] + 20) s.life = 0;
      if (s.life <= 0) { this.puff(s.x, s.y, 9, s.kind === 'pearl' ? '#fff' : s.kind === 'pie' ? '#ffe08a' : '#c98a4b'); Sound.play('pop'); }
    }
    this.shots = this.shots.filter(s => s.life > 0);
    if (go) for (const c of this.live()) {
      if (!Net.owns(c.slot)) continue; // only the dodger's own device decides
      const [x0, y0, x1, y1] = c.box();
      for (const g of this.gadgets) { const h = g.hurt(); if (h && x1 > h[0] && x0 < h[2] && y1 > h[1] && y0 < h[3]) this.hit(c, g.type === 'eel' ? g.x : g.x, g.owner, g.type === 'steam'); }
      for (const s of this.shots) { const nx = clamp(s.x, x0, x1), ny = clamp(s.y, y0, y1); if ((s.x - nx) ** 2 + (s.y - ny) ** 2 < (s.r - 3) ** 2) { const n = c.taken; this.hit(c, s.x, s.owner, false, false, true); if (c.taken > n) s.life = 0; } }
    }
    for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'star') p.vy += 900 * dt; else if (p.kind === 'bub') p.x += Math.sin(p.t * 7 + p.r) * 20 * dt; else { p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; } }
    this.fx = this.fx.filter(p => p.t < p.life); this.floaters = this.floaters.filter(f => (f.t += dt) < 1.3);
    Net.after();
  },
  shake(n) { if (save.shake) this.shakeAmt = Math.max(this.shakeAmt, n); },
  puff(x, y, n, col) { if (Net.quiet) return; for (let i = 0; i < n; i++) this.fx.push({ kind: 'puff', x: x + rand(-12, 12), y: y - rand(2, 8), vx: rand(-110, 110), vy: rand(-90, -10), t: 0, life: rand(.25, .5), r: rand(5, 11), col }); },
  bubble(x, y) { if (!Net.quiet) this.fx.push({ kind: 'bub', x, y, vx: 0, vy: rand(-260, -120), t: 0, life: rand(.4, .9), r: rand(3, 9) }); },
  float(x, y, text, slot) { if (this.mode !== 'demo') this.floaters.push({ x, y, text, slot, t: 0 }); },
};

// ---------- practice ----------
const Lessons = {
  list: [
    { text: 'Run with {l} and {r}.', start: (s, c) => { s.d = 0; }, ok: (s, c, G, dt) => (s.d += Math.abs(c.vx) * dt) > 700 },
    { text: 'Jump with {j}. Tap for a hop, hold for a big leap. Do three.', start: (s, c) => { s.n = c.jumps; }, ok: (s, c) => c.jumps >= s.n + 3 && c.ground },
    { text: 'Hold {a} to duck. Press it while running to <b>slide</b>.', start: (s, c) => { s.n = c.slides; }, ok: (s, c) => c.slides > s.n },
    { text: 'Stand in a <b>bubble tube</b> and hold {j} to float up a deck.', start: (s, c) => { s.n = c.deck; }, ok: (s, c) => { if (c.ground && c.deck < s.n) return true; s.n = Math.max(s.n, c.deck); return false; }, tube: true },
    { text: 'Going down? Stand on the tube hatch and hold {a}.', start: (s, c) => { s.n = c.deck; }, ok: (s, c) => c.ground && c.deck > s.n, tube: true },
    { text: 'Now a chore. Follow the arrow, then stand still and hold {a} at each stop.', start: (s, c) => { c.done.clear(); c.carry = null; }, ok: (s, c) => c.done.size > 0, chore: true },
    { text: 'Your turn to be a <b>gremlin</b>. {l} {r} picks a gadget, {a} sets it off, {j} bluffs. Catch the sailor twice.', start: (s, c, G) => {
      const v = G.spawn(1, 5); v.bot = true; v.list = shuffle(G.boat.chores); G.crew = [v]; G.skill = 0; G.pupil = c; c.landed = 0; G.gremlins = [{ slot: 0, crew: c, sel: -1, cd: 0, rep: 0, ai: {}, prev: { a: true, j: true } }];
    }, ok: (s, c, G, dt) => { const v = G.crew[0]; if (v.done.size > 8) v.done.clear(); G.stepGremlin(G.gremlins[0], Input.read(0), v, dt); return v.taken >= 2; }, wait: 1 },
  ],
  enter(G) { const L = this.list[G.lesson]; this.s = {}; this.cool = 0; L.start(this.s, G.pupil && G.lesson ? G.pupil : (G.pupil = G.crew[0]), G); UI.dirty = true; },
  step(G, dt) {
    if (this.cool > 0) { if ((this.cool -= dt) <= 0) { G.lesson++; if (G.lesson >= this.list.length) G.finish([G.pupil]); else this.enter(G); } return; }
    const L = this.list[G.lesson]; if (L.ok(this.s, G.pupil, G, dt)) { this.cool = .9; Sound.play('done'); UI.dirty = true; }
  },
};
