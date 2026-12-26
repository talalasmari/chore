'use strict';
// ---------- boats ----------
const FLOORS = [330, 650, 970], CEILS = [50, 370, 690], BOUNDS = [[200, 2400], [120, 2480], [200, 2400]];
const WORLD_W = 2600, TUBE_W = 120;
const deckOf = y => y <= FLOORS[0] + 4 ? 0 : y <= FLOORS[1] + 4 ? 1 : 2;

const BOATS = [
  {
    name: 'The Soggy Crumpet', note: 'Two tall bubble tubes. A good first voyage.', spawn: [640, 1], tower: 1980, hull: '#e8593c', hullDark: '#a93422',
    tubes: [{ x: 870, top: 0, bot: 2 }, { x: 1730, top: 0, bot: 2 }],
    rooms: [
      [[0, 810, 'laundry'], [810, 1790, 'office'], [1790, 2600, 'bridge']],
      [[0, 810, 'galley'], [810, 1790, 'garden'], [1790, 2600, 'cabin']],
      [[0, 810, 'pumps'], [810, 1790, 'hold'], [1790, 2600, 'engine']]],
    stations: { line: [430, 0], clock: [660, 0], post: [1090, 0], desk: [1490, 0], scope: [1980, 0], helm: [2200, 0], galley: [330, 1], planter: [1120, 1], tank: [1420, 1], locker: [2010, 1], washer: [2310, 1], pump: [440, 2], toolbox: [1090, 2], leak: [1480, 2], coal: [1980, 2], engine: [2200, 2] },
    bells: [[1330, 0], [740, 1], [1290, 2]],
    crates: [[760, 0, 50, 62], [2420, 1, 44, 62], [1360, 2, 48, 66]],
    gadgets: [['steam', 545, 0], ['anchor', 985, 0], ['eel', 1185, 0, 215], ['jelly', 1605, 0], ['barrel', 1850, 0], ['steam', 2090, 0],
      ['steam', 480, 1], ['anchor', 1000, 1], ['jelly', 1265, 1], ['clam', 1590, 1], ['eel', 1815, 1, 150], ['steam', 2160, 1],
      ['anchor', 570, 2], ['clam', 740, 2], ['steam', 980, 2], ['jelly', 1240, 2], ['barrel', 1610, 2], ['anchor', 1850, 2], ['steam', 2090, 2]],
    extra: [[['anchor', 545, 0], ['anchor', 2160, 1], ['steam', 1610, 2]], [['steam', 1605, 0], ['jelly', 480, 1], ['steam', 1000, 1], ['anchor', 980, 2]]],
  },
  {
    name: 'The Rusty Kettle', note: 'One way up, two ways down. Plan your route.', spawn: [1930, 1], tower: 640, hull: '#2f9c8f', hullDark: '#17625c',
    tubes: [{ x: 1300, top: 0, bot: 1 }, { x: 560, top: 1, bot: 2 }, { x: 2060, top: 1, bot: 2 }],
    rooms: [
      [[0, 760, 'bridge'], [760, 1360, 'laundry'], [1360, 2600, 'office']],
      [[0, 500, 'garden'], [500, 1240, 'galley'], [1240, 2120, 'cabin'], [2120, 2600, 'hold']],
      [[0, 1020, 'engine'], [1020, 1620, 'hold'], [1620, 2600, 'pumps']]],
    stations: { helm: [420, 0], scope: [640, 0], line: [890, 0], clock: [1130, 0], post: [1530, 0], desk: [1830, 0], locker: [2190, 0], planter: [250, 1], galley: [800, 1], washer: [1060, 1], tank: [1590, 1], toolbox: [2310, 1], engine: [400, 2], coal: [760, 2], leak: [1300, 2], pump: [1800, 2] },
    bells: [[1210, 0], [1830, 1], [1180, 2]],
    crates: [[1670, 0, 46, 62], [1960, 2, 44, 62], [1000, 2, 48, 66]],
    gadgets: [['anchor', 530, 0], ['steam', 765, 0], ['jelly', 1010, 0], ['clam', 1420, 0], ['jelly', 1690, 0], ['eel', 1920, 0, 190],
      ['steam', 390, 1], ['eel', 630, 1, 120], ['anchor', 930, 1], ['clam', 1190, 1], ['jelly', 1440, 1], ['steam', 1730, 1], ['barrel', 2190, 1],
      ['steam', 640, 2], ['jelly', 890, 2], ['anchor', 1090, 2], ['anchor', 1430, 2], ['eel', 1510, 2, 210], ['steam', 1910, 2]],
    extra: [[['anchor', 765, 0], ['anchor', 1910, 2]], [['steam', 1010, 0], ['anchor', 1730, 1]]],
  },
];

// Each chore is one or two stops: fetch something, then use it somewhere else.
const CHORES = {
  cocoa: { name: 'Brew the cocoa', steps: [['galley', 'Fill the mug'], ['helm', 'Set it by the helm']], item: 'mug' },
  kelp: { name: 'Water the kelp', steps: [['pump', 'Fill the can'], ['planter', 'Water the kelp']], item: 'can' },
  post: { name: 'Sort the bottle post', steps: [['post', 'Grab the bottle'], ['desk', 'Stamp it']], item: 'bottle' },
  teeth: { name: 'Brush Gerald’s teeth', steps: [['locker', 'Find the toothbrush'], ['tank', 'Brush. Carefully.']], item: 'brush' },
  scope: { name: 'Polish the periscope', steps: [['washer', 'Grab a clean rag'], ['scope', 'Polish the lens']], item: 'rag' },
  stoke: { name: 'Stoke the engine', steps: [['coal', 'Shovel some coal'], ['engine', 'Feed the engine']], item: 'coal' },
  clock: { name: 'Wind the ship’s clock', steps: [['clock', 'Wind it up']] },
  leak: { name: 'Plug the leak', steps: [['toolbox', 'Find a cork'], ['leak', 'Plug it']], item: 'cork' },
  socks: { name: 'Hang up the socks', steps: [['washer', 'Unload the socks'], ['line', 'Peg them up']], item: 'socks' },
  snack: { name: 'Feed Gerald', steps: [['galley', 'Make a sandwich'], ['tank', 'Mind your fingers']], item: 'snack' },
};
const WORK_TIME = .75;

// ---------- difficulty ----------
// warn, cool, haunt, beat: multiply the rattle before a trap, its rest, a gremlin's rest and the time trial rhythm (smaller is harder).
// shot: speed of pearls and barrels. work: time each job takes. auto: the boat sets a trap off by itself about this often (0 = never).
// extra: how many sets of added gadgets the boat gets.
const LEVELS = [
  { name: 'Calm', warn: 1.35, cool: 1.3, haunt: 1.3, beat: 1.25, shot: .85, work: .8, auto: 0, extra: 0, medal: .95 },
  { name: 'Breezy', warn: 1, cool: 1, haunt: 1, beat: 1, shot: 1, work: 1, auto: 0, extra: 0, medal: 1 },
  { name: 'Choppy', warn: .8, cool: .75, haunt: .75, beat: .85, shot: 1.15, work: 1.4, auto: 5, extra: 0, medal: 1.1 },
  { name: 'Stormy', warn: .7, cool: .62, haunt: .65, beat: .7, shot: 1.25, work: 1.6, auto: 4, extra: 1, medal: 1.2 },
  { name: 'Abyss', warn: .6, cool: .5, haunt: .5, beat: .6, shot: 1.4, work: 1.9, auto: 2.8, extra: 2, medal: 1.35 },
];

// ---------- gadgets (the traps) ----------
const GADGETS = {
  steam: { name: 'Steam grate', warn: .55, act: .95, cool: 1.8, dodge: 'block' },
  anchor: { name: 'Spare anchor', warn: .5, act: .75, cool: 2.2, dodge: 'block' },
  eel: { name: 'Pipe eel', warn: .5, act: .85, cool: 1.9, dodge: 'duck' },
  jelly: { name: 'Lamp jelly', warn: .6, act: 1.7, cool: 2.2, dodge: 'duck' },
  clam: { name: 'Rude clam', warn: .5, act: .2, cool: 2.4, dodge: 'roll' },
  barrel: { name: 'Pickle barrel', warn: .55, act: .2, cool: 2.8, dodge: 'roll' },
};

class Gadget {
  constructor([type, x, deck, len], i, L) {
    const base = GADGETS[type], def = { ...base, warn: base.warn * L.warn, cool: base.cool * L.cool }; this.speed = L.shot;
    Object.assign(this, { type, x, deck, len: len || 0, i, def, floor: FLOORS[deck], ceil: CEILS[deck], state: 'idle', t: 0, owner: -1, fake: false, dir: 1, id: 0, drop: 0, py: 0 });
  }
  get ready() { return this.state === 'idle'; }
  trigger(owner, fake, aimX) {
    if (!this.ready) return false;
    this.state = 'warn'; this.t = 0; this.owner = owner; this.fake = fake; this.id++;
    this.dir = aimX < this.x ? -1 : 1; this.drop = 0; Sound.play('warn');
    return true;
  }
  step(dt, G) {
    if (this.state === 'idle') return;
    this.t += dt; const d = this.def;
    if (this.state === 'warn' && this.t >= d.warn) {
      this.t = 0;
      if (this.fake) { this.state = 'cool'; this.t = Math.max(0, d.cool - .5); return; }
      this.state = 'active';
      Sound.play({ steam: 'steam', anchor: 'roll', eel: 'zap', jelly: 'zap', clam: 'pop', barrel: 'roll' }[this.type]);
      if (this.type === 'clam') G.shots.push({ kind: 'pearl', x: this.x + this.dir * 30, px: this.x, y: this.floor - 26, py: this.floor - 26, r: 17, vx: this.dir * 520 * this.speed, vy: 0, life: 1.15, floor: this.floor, deck: this.deck, owner: this.owner, src: this, rot: 0 });
      if (this.type === 'barrel') G.shots.push({ kind: 'barrel', x: this.x, px: this.x, y: this.ceil + 60, py: this.ceil + 60, r: 32, vx: this.dir * 330 * this.speed, vy: 0, life: 2.3, floor: this.floor, deck: this.deck, owner: this.owner, src: this, rot: 0 });
    } else if (this.state === 'active') {
      if (this.type === 'anchor') {
        const was = this.drop; this.drop = Math.min(1, (this.t / .24) ** 2);
        if (was < 1 && this.drop >= 1) { Sound.play('clank'); G.shake(7); G.puff(this.x, this.floor, 8, '#fff3d6'); }
      }
      if (this.t >= d.act) { this.state = 'cool'; this.t = 0; }
    } else if (this.state === 'cool') {
      if (this.type === 'anchor') this.drop = Math.max(0, 1 - this.t / Math.min(1.1, d.cool * .8));
      if (this.t >= d.cool) { this.state = 'idle'; this.t = 0; this.drop = 0; }
    }
  }
  reach() { // how far the eel is out, 0..1
    return this.state === 'active' ? clamp(Math.min(this.t / .12, (this.def.act - this.t) / .25), 0, 1) : 0;
  }
  // The area that hurts right now, or null.
  hurt() {
    if (this.state !== 'active') return null;
    const f = this.floor, x = this.x;
    switch (this.type) {
      case 'steam': return this.t > .05 && this.t < .85 ? [x - 36, f - 235, x + 36, f] : null;
      case 'anchor': { const y = lerp(this.ceil + 90, f, this.drop); return this.t < .32 ? [x - 40, y - 80, x + 40, y] : null; }
      case 'eel': return this.reach() > .3 ? [x, f - 100, x + this.len * this.reach(), f - 62] : null;
      case 'jelly': return this.t > .12 && this.t < 1.6 ? [x - 52, this.ceil, x + 52, f - 62] : null;
    }
    return null;
  }
  // The area worth avoiding once the gadget starts rattling.
  zone() {
    if (this.type === 'eel') return [this.x - 10, this.x + this.len];
    const w = this.type === 'jelly' ? 58 : 46; return [this.x - w, this.x + w];
  }
}
