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
  // ice: [from, to, deck]. Floors you skid on. par: how much longer its time trial takes than the first boats'.
  {
    name: 'The Frozen Pickle', par: 1.4, note: 'Icy floors. You can’t stop where you’d like.', spawn: [1130, 1], tower: 1230, hull: '#5b9fd0', hullDark: '#2f6796', style: 'ice',
    floor: ['#5d7f9c', '#cfe4ee', '#46647f'], sea: ['#bfe9f2', '#4fa3c4', '#1c5582', '#8fd0e4', '#5fa9cb'],
    ice: [[960, 1580, 0], [360, 800, 1], [1380, 1900, 1], [540, 900, 2], [1400, 2080, 2]],
    tubes: [{ x: 620, top: 0, bot: 1 }, { x: 1980, top: 0, bot: 1 }, { x: 1240, top: 1, bot: 2 }],
    rooms: [
      [[0, 740, 'aurora'], [740, 1490, 'lodge'], [1490, 2600, 'snowy']],
      [[0, 740, 'freezer'], [740, 1300, 'sauna'], [1300, 2600, 'lodge']],
      [[0, 900, 'freezer'], [900, 1300, 'engine'], [1300, 2600, 'cave']]],
    stations: { dish: [380, 0], helm: [860, 0], clock: [1110, 0], desk: [1370, 0], locker: [1630, 0], snowman: [2240, 0], icebox: [250, 1], sauna: [920, 1], toolbox: [1600, 1], galley: [2230, 1], rack: [1800, 0], pump: [430, 2], coal: [760, 2], engine: [1030, 2], sled: [1660, 2], hole: [2130, 2] },
    bells: [[1240, 0], [2100, 1], [1345, 2]], crates: [[2360, 0, 44, 62], [2400, 1, 44, 62], [1900, 2, 46, 64]],
    gadgets: [['anchor', 500, 0], ['steam', 725, 0], ['jelly', 985, 0], ['icicle', 1505, 0], ['steam', 2100, 0],
      ['icicle', 430, 1], ['steam', 780, 1], ['clam', 1060, 1], ['jelly', 1120, 1], ['anchor', 1430, 1], ['icicle', 1760, 1], ['barrel', 2320, 1],
      ['icicle', 595, 2], ['steam', 900, 2], ['jelly', 1130, 2], ['eel', 1440, 2, 120], ['anchor', 1780, 2], ['icicle', 2000, 2], ['clam', 2270, 2]],
    extra: [[['jelly', 1240, 0], ['anchor', 780, 1], ['steam', 1780, 2]], [['icicle', 2240, 0], ['steam', 1430, 1], ['anchor', 900, 2]]],
  },
  // dark: the lights keep going out.
  {
    name: 'The Dim Sardine', par: 1.65, note: 'The lights keep failing. Watch for glowing traps.', spawn: [1160, 1], tower: 1640, hull: '#5a4f8f', hullDark: '#34295f', style: 'dark', dark: true,
    floor: ['#4a3f63', '#8d7fb0', '#33294a'], sea: ['#123a5c', '#0c2444', '#050d22', '#0f2f52', '#0a2040'],
    tubes: [{ x: 1000, top: 0, bot: 1 }, { x: 2240, top: 0, bot: 1 }, { x: 360, top: 1, bot: 2 }, { x: 1640, top: 1, bot: 2 }],
    rooms: [
      [[0, 1000, 'archive'], [1000, 1690, 'sonarroom'], [1690, 2600, 'archive']],
      [[0, 1000, 'galley'], [1000, 1640, 'mossy'], [1640, 2600, 'vaultroom']],
      [[0, 780, 'labroom'], [780, 1640, 'sonarroom'], [1640, 2600, 'engine']]],
    stations: { books: [380, 0], vault: [640, 0], lamp: [1270, 0], sonar: [1540, 0], desk: [1820, 0], clock: [2060, 0], galley: [640, 1], shrooms: [1270, 1], jar: [1920, 1], toolbox: [2410, 1], lab: [620, 2], leak: [930, 2], fuse: [1220, 2], coal: [1910, 2], engine: [2190, 2] },
    bells: [[870, 0], [760, 1], [1520, 2]], crates: [[2360, 0, 44, 62], [230, 1, 46, 62], [2330, 2, 44, 62]],
    gadgets: [['jelly', 520, 0], ['tongue', 755, 0, 150], ['steam', 1130, 0], ['anchor', 1405, 0], ['jelly', 1680, 0], ['steam', 1945, 0],
      ['steam', 490, 1], ['clam', 850, 1], ['anchor', 1140, 1], ['tongue', 1430, 1, 130], ['steam', 1770, 1], ['anchor', 2070, 1],
      ['steam', 490, 2], ['jelly', 770, 2], ['clam', 1090, 2], ['anchor', 1310, 2], ['tongue', 1395, 2, 150], ['steam', 1770, 2], ['jelly', 2050, 2]],
    extra: [[['anchor', 1130, 0], ['jelly', 1770, 1], ['anchor', 490, 2]], [['steam', 520, 0], ['anchor', 1945, 0], ['steam', 2070, 1], ['anchor', 1770, 2]]],
  },
  // waves: the whole boat rolls. Hold action to brace.
  {
    name: 'The Dizzy Whelk', par: 1.3, note: 'A funfair in a storm. Hold on when it rolls!', spawn: [1070, 1], tower: 860, hull: '#e2609a', hullDark: '#8f2f66', style: 'fair', waves: true,
    floor: ['#8a4a5e', '#f0c070', '#6b3146'], sea: ['#8a6fc0', '#4a4f9a', '#1d2a5c', '#5a5aa6', '#3c4286'],
    tubes: [{ x: 1300, top: 0, bot: 2 }, { x: 420, top: 0, bot: 1 }, { x: 2180, top: 1, bot: 2 }],
    rooms: [
      [[0, 840, 'arcade'], [840, 1300, 'bridge'], [1300, 2600, 'tent']],
      [[0, 1300, 'sweets'], [1300, 2020, 'tent'], [2020, 2600, 'arcade']],
      [[0, 790, 'laundry'], [790, 1300, 'workshop'], [1300, 2600, 'workshop']]],
    stations: { sign: [700, 0], helm: [980, 0], organ: [1640, 0], stage: [1960, 0], balloon: [2260, 0], booth: [680, 1], popcorn: [940, 1], horse: [1580, 1], galley: [1880, 1], mirror: [2390, 1], washer: [400, 2], locker: [660, 2], toolbox: [920, 2], clock: [1560, 2], coal: [1800, 2], engine: [2020, 2] },
    bells: [[1420, 0], [1180, 1], [1440, 2]], crates: [[2370, 0, 40, 60], [230, 1, 46, 62], [2360, 2, 40, 62]],
    gadgets: [['anchor', 290, 0], ['steam', 565, 0], ['jelly', 850, 0], ['pie', 1150, 0], ['clam', 1500, 0], ['anchor', 1800, 0], ['steam', 2120, 0],
      ['steam', 550, 1], ['jelly', 810, 1], ['anchor', 1070, 1], ['steam', 1430, 1], ['pie', 1730, 1], ['jelly', 2020, 1], ['steam', 2300, 1],
      ['anchor', 530, 2], ['steam', 790, 2], ['pie', 1060, 2], ['clam', 1180, 2], ['steam', 1680, 2], ['anchor', 1910, 2], ['barrel', 2310, 2]],
    extra: [[['jelly', 565, 0], ['anchor', 1430, 1], ['jelly', 1430, 2]], [['steam', 1800, 0], ['anchor', 550, 1], ['anchor', 2120, 0], ['anchor', 2300, 1]]],
  },
];

// Mixed up: the same boat with its chore spots swapped about. Wide things only swap with wide things, so they still fit.
const WIDE = ['tank', 'leak', 'line', 'galley', 'desk', 'planter', 'helm', 'coal', 'sled', 'hole', 'sauna', 'lab', 'shrooms', 'sonar', 'books', 'booth', 'stage', 'organ', 'popcorn', 'horse', 'engine'];
function mixUp(B, seed) {
  let s = seed >>> 0 || 1; const next = n => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 4294967296 * n); }, stations = {};
  for (const wide of [true, false]) { const names = Object.keys(B.stations).filter(k => WIDE.includes(k) === wide), spots = names.map(k => B.stations[k]); for (let i = spots.length - 1; i > 0; i--) { const j = next(i + 1); [spots[i], spots[j]] = [spots[j], spots[i]]; } names.forEach((k, i) => stations[k] = spots[i]); }
  return { ...B, stations };
}

// Each chore is one to three stops: fetch something, then use it somewhere else. A boat offers every chore it has the stations for.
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
  chart: { name: 'Plot a course', steps: [['scope', 'Spot the lighthouse'], ['desk', 'Mark the chart'], ['helm', 'Turn the wheel']], items: ['note', 'map'] },
  uniforms: { name: 'Wash the uniforms', steps: [['locker', 'Grab the uniforms'], ['washer', 'Wash them'], ['line', 'Peg them up']], items: ['shirt', 'shirt'] },
  parcel: { name: 'Send a parcel', steps: [['toolbox', 'Find a box'], ['galley', 'Pack some buns'], ['post', 'Post it']], items: ['parcel', 'parcel'] },
  oil: { name: 'Grease the works', steps: [['pump', 'Fill the oil can'], ['clock', 'Oil the clock'], ['engine', 'Oil the engine']], items: ['oil', 'oil'] },
  // the Frozen Pickle
  snowman: { name: 'Cheer up the snowman', steps: [['rack', 'Borrow a scarf'], ['galley', 'Pick a carrot'], ['snowman', 'Dress him up']], items: ['scarf', 'carrot'] },
  supper: { name: 'Catch supper', steps: [['hole', 'Hook a fish'], ['galley', 'Fry it'], ['desk', 'Serve the captain']], items: ['fish', 'plate'] },
  boots: { name: 'Dry the boots', steps: [['rack', 'Collect the wet boots'], ['sauna', 'Toast them'], ['locker', 'Put them away']], items: ['boots', 'boots'] },
  radio: { name: 'Call home', steps: [['toolbox', 'Find a fuse'], ['dish', 'Fix the dish'], ['helm', 'Call home']], items: ['fuse', 'note'] },
  heat: { name: 'Heat the sauna', steps: [['coal', 'Shovel some coal'], ['sauna', 'Feed the stove']], item: 'coal' },
  drinks: { name: 'Ice the drinks', steps: [['icebox', 'Chip some ice'], ['galley', 'Fill the glasses']], item: 'cube' },
  wax: { name: 'Wax the sled', steps: [['locker', 'Find the wax'], ['sled', 'Shine the runners']], item: 'wax' },
  thaw: { name: 'Thaw the pump', steps: [['sauna', 'Fill a hot bottle'], ['pump', 'Warm the pump']], item: 'bottle' },
  // the Dim Sardine
  potion: { name: 'Mix a glow potion', steps: [['shrooms', 'Pick a mushroom'], ['lab', 'Stir it in'], ['engine', 'Pour it in']], items: ['shroom', 'flask'] },
  lostmap: { name: 'Find the lost map', steps: [['books', 'Find the old book'], ['vault', 'Open the vault'], ['desk', 'Copy the map']], items: ['book', 'map'] },
  ping: { name: 'Answer the sonar', steps: [['sonar', 'Write down the ping'], ['desk', 'Decode it'], ['sonar', 'Ping back']], items: ['note', 'note'] },
  fuses: { name: 'Mend the fuse box', steps: [['toolbox', 'Find a fuse'], ['fuse', 'Swap the fuse']], item: 'fuse' },
  worms: { name: 'Feed the glow-worms', steps: [['shrooms', 'Pick a mushroom'], ['jar', 'Drop it in']], item: 'shroom' },
  lantern: { name: 'Light the lantern', steps: [['jar', 'Borrow a glow-worm'], ['lamp', 'Hang it up']], item: 'worm' },
  library: { name: 'Return the library book', steps: [['desk', 'Grab the book'], ['books', 'Shelve it']], item: 'book' },
  midnight: { name: 'Hide a midnight snack', steps: [['galley', 'Make a sandwich'], ['vault', 'Lock it away']], item: 'snack' },
  // the Dizzy Whelk
  ride: { name: 'Mend the wooden horse', steps: [['toolbox', 'Find a spring'], ['horse', 'Fit the spring'], ['organ', 'Start the music']], items: ['spring', 'note'] },
  show: { name: 'Put on a show', steps: [['locker', 'Grab the costume'], ['mirror', 'Try it on'], ['stage', 'Take a bow']], items: ['costume', 'costume'] },
  prize: { name: 'Restock the prizes', steps: [['locker', 'Find the teddy'], ['washer', 'Wash the teddy'], ['booth', 'Put it on the shelf']], items: ['teddy', 'teddy'] },
  popcorn: { name: 'Serve the popcorn', steps: [['popcorn', 'Fill a bag'], ['booth', 'Serve the queue']], item: 'popcorn' },
  balloon: { name: 'Decorate the stage', steps: [['balloon', 'Fill a balloon'], ['stage', 'Tie it on']], item: 'balloon' },
  mirror: { name: 'Clean the funny mirror', steps: [['washer', 'Grab a clean rag'], ['mirror', 'Wipe it down']], item: 'rag' },
  tune: { name: 'Tune the organ', steps: [['locker', 'Find the tuning fork'], ['organ', 'Tune it']], item: 'fork' },
  bulbs: { name: 'Change the light bulbs', steps: [['toolbox', 'Find a bulb'], ['sign', 'Swap the bulb']], item: 'bulb' },
};
const WORK_TIME = .75;
for (const B of BOATS) B.chores = Object.keys(CHORES).filter(id => CHORES[id].steps.every(([st]) => B.stations[st]));
const itemOf = c => { const ch = CHORES[c.carry]; return ch && (ch.items ? ch.items[c.leg - 1] : ch.item); };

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

// What each boat's own trouble is like at each difficulty.
const ICE_GRIP = [.42, .32, .25, .2, .16]; // share of the usual grip
const WAVE = { every: [13, 11, 9.5, 8.5, 7.5], push: [150, 190, 225, 255, 285], warn: 1.2, roll: 2.1 };
const DARK = { every: 15, share: [.3, .4, .5, .6, .68], light: [310, 270, 240, 215, 195] };

// ---------- gadgets (the traps) ----------
const GADGETS = {
  steam: { name: 'Steam grate', warn: .55, act: .95, cool: 1.8, dodge: 'block' },
  anchor: { name: 'Spare anchor', warn: .5, act: .75, cool: 2.2, dodge: 'block' },
  eel: { name: 'Pipe eel', warn: .5, act: .85, cool: 1.9, dodge: 'duck' },
  jelly: { name: 'Lamp jelly', warn: .6, act: 1.7, cool: 2.2, dodge: 'duck' },
  clam: { name: 'Rude clam', warn: .5, act: .2, cool: 2.4, dodge: 'roll' },
  barrel: { name: 'Pickle barrel', warn: .55, act: .2, cool: 2.8, dodge: 'roll' },
  icicle: { name: 'Icicle row', warn: .6, act: .8, cool: 2.4, dodge: 'block' },
  tongue: { name: 'Gulper tongue', warn: .5, act: .8, cool: 2, dodge: 'jump' },
  pie: { name: 'Custard cannon', warn: .55, act: .2, cool: 2.9, dodge: 'lob' },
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
    this.dir = aimX < this.x ? -1 : 1; this.aim = aimX; this.drop = 0; Sound.play('warn');
    return true;
  }
  step(dt, G) {
    if (this.state === 'idle') return;
    this.t += dt; const d = this.def;
    if (this.state === 'warn' && this.t >= d.warn) {
      this.t = 0;
      if (this.fake) { this.state = 'cool'; this.t = Math.max(0, d.cool - .5); return; }
      this.state = 'active';
      Sound.play({ steam: 'steam', anchor: 'roll', eel: 'zap', jelly: 'zap', clam: 'pop', barrel: 'roll', icicle: 'clank', tongue: 'slurp', pie: 'pop' }[this.type]);
      if (this.type === 'pie') for (const o of [-1, 0, 1]) { const y = this.ceil + 66, g = 1150 * this.speed, T = (130 + Math.sqrt(16900 + 2 * g * (this.floor - 16 - y))) / g; G.shots.push({ kind: 'pie', x: this.x, px: this.x, y, py: y, r: 18, vx: clamp((this.aim + o * 135 - this.x) / T, -620, 620), vy: -130, g, land: this.x + clamp((this.aim + o * 135 - this.x) / T, -620, 620) * T, life: 3, floor: this.floor, deck: this.deck, owner: this.owner, src: this, rot: 0 }); }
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
      case 'tongue': return this.reach() > .3 ? [x, f - 42, x + this.len * this.reach(), f - 4] : null;
      case 'icicle': { const k = Math.floor(this.t / .2); if (k > 2) return null; const u = (this.t - k * .2) / .2, y = lerp(this.ceil + 60, f, u * u), o = (k - 1) * 78 * this.dir; return [x + o - 20, y - 66, x + o + 20, y]; }
      case 'jelly': return this.t > .12 && this.t < 1.6 ? [x - 52, this.ceil, x + 52, f - 62] : null;
    }
    return null;
  }
  // The area worth avoiding once the gadget starts rattling.
  zone() {
    if (this.len) return [this.x - 10, this.x + this.len];
    const w = this.type === 'jelly' ? 58 : this.type === 'icicle' ? 104 : 46; return [this.x - w, this.x + w];
  }
}
