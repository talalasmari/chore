'use strict';
const KINDS = [
  { id: 'otter', name: 'Tansy', who: 'Otter' }, { id: 'puffin', name: 'Gulliver', who: 'Puffin' }, { id: 'axolotl', name: 'Noodle', who: 'Axolotl' },
  { id: 'crab', name: 'Crust', who: 'Hermit crab' }, { id: 'puffer', name: 'Dot', who: 'Pufferfish' }, { id: 'turtle', name: 'Old Moss', who: 'Turtle' },
  { id: 'goldfish', name: 'Marigold', who: 'Goldfish' }, { id: 'jellyfish', name: 'Wobble', who: 'Jellyfish' }, { id: 'starfish', name: 'Pip', who: 'Starfish' }, { id: 'octopus', name: 'Inky', who: 'Octopus' },
  { id: 'seahorse', name: 'Fern', who: 'Seahorse' }, { id: 'shark', name: 'Biscuit', who: 'Shark' }, { id: 'narwhal', name: 'Lance', who: 'Narwhal' }, { id: 'walrus', name: 'Admiral', who: 'Walrus' },
]; // new ones go on the end: saved games and friends refer to them by number

// Movement tuning. Jump speed and gravity come from the height and time we want: v = 2h/t, g = 2h/t^2.
const MOVE = (() => {
  const h = 168, t = .36;
  return { run: 430, accel: 3900, brake: 4800, turn: 7200, air: 3000, airBrake: 1300, crawl: 170, jump: 2 * h / t, grav: 2 * h / (t * t), fall: 1.4, cut: 2.6, apex: .6, maxFall: 1050, coyote: .1, buffer: .13, slide: 590, slideTime: .42, lift: 540 };
})();
const TALL = 90, SHORT = 50;

class Critter {
  constructor(slot, kind, x, deck) {
    Object.assign(this, { slot, kind, x, y: FLOORS[deck], vx: 0, vy: 0, face: 1, turn: 1, w: 42, h: TALL, ground: true, crouch: false, slide: 0, coyote: 0, buf: 0, stun: 0, inv: 0, lift: 0, liftLock: false, drop: null, dropHold: 0, hearts: 3, work: 0, workAt: null, carry: null, done: new Set(), squash: 0, phase: 0, spin: 0, taken: 0, landed: 0, time: 0, jumps: 0, slides: 0, ai: {}, crate: false, ox: 0, oy: 0, inp: null, nick: '', leg: 0 });
    this.px = this.x; this.py = this.y; this.pj = this.pa = false;
  }
  get deck() { return deckOf(this.y); }
  step(inp, dt, G) {
    const M = MOVE, map = G.boat;
    this.px = this.x; this.py = this.y;
    const jp = inp.j && !this.pj, ap = inp.a && !this.pa; this.pj = inp.j; this.pa = inp.a;
    this.stun = Math.max(0, this.stun - dt); this.inv = Math.max(0, this.inv - dt); this.buf = Math.max(0, this.buf - dt); this.coyote = Math.max(0, this.coyote - dt);
    const free = this.stun <= 0, dir = free ? (inp.r ? 1 : 0) - (inp.l ? 1 : 0) : 0;
    if (jp && free) { this.buf = M.buffer; }
    if (!inp.j) this.liftLock = false;
    if (dir && free) this.face = dir;

    // ----- jobs: hold action while standing still at a station
    const st = free && this.ground ? G.stationFor(this) : null;
    let working = false;
    if (st && inp.a && !dir && this.slide <= 0) {
      if (this.workAt !== st.key) { this.workAt = st.key; this.work = 0; }
      working = true; this.work += dt / st.time;
      if (this.work >= 1 && !Net.owns(this.slot)) this.work = 1; // their own device says when it is finished
      else if (this.work >= 1) { this.work = 0; this.workAt = null; working = false; G.finishStep(this, st); }
    } else this.work = Math.max(0, this.work - dt * 1.5);
    this.working = working;

    // ----- duck and slide
    if (free && ap && !st && this.ground && Math.abs(this.vx) > 250 && this.slide <= 0) { this.slide = M.slideTime; this.vx = Math.sign(this.vx) * M.slide; this.slides++; Sound.play('slide'); }
    if (this.slide > 0) { this.slide -= dt; if (!inp.a && this.slide < M.slideTime - .16 || !this.ground || !free) this.slide = 0; }
    this.crouch = this.slide > 0 || free && this.ground && inp.a && !working;
    this.h = this.crouch ? SHORT : TALL;

    // ----- sideways
    if (!free) this.vx = approach(this.vx, 0, (this.ground ? 1100 : 300) * dt);
    else if (this.slide > 0) this.vx = approach(this.vx, 0, 420 * dt);
    else {
      const top = working ? 0 : this.crouch ? M.crawl : M.run, want = dir * top + (working || this.crouch ? 0 : G.push() * (this.ground ? 1 : .5)); // holding action braces against a wave
      let rate = !dir ? (this.ground ? M.brake : M.airBrake) : dir * this.vx < 0 ? (this.ground ? M.turn : M.air * 1.3) : this.ground ? M.accel : M.air;
      if (dir && Math.abs(this.vx) > Math.abs(want) && dir * this.vx > 0) rate = this.ground ? 1500 : 300; // keep slide-jump speed for a moment
      if (this.ground && !(st && inp.a) && G.icy(this)) rate *= ICE_GRIP[G.level] * (dir ? 1.5 : 1); // reaching for a job gives you something to hold
      this.vx = approach(this.vx, want, rate * dt);
    }

    // ----- tubes
    const tube = map.tubes.find(t => Math.abs(this.x - t.x) < TUBE_W / 2 + 4 && this.y > FLOORS[t.top] - 4 && this.y <= FLOORS[t.bot] + 2);
    this.tube = tube;
    if (tube && free && this.ground && !this.crate && inp.a && !st && !dir && this.deck < tube.bot) {
      this.dropHold += dt;
      if (this.dropHold > .09) { this.drop = FLOORS[this.deck]; this.ground = false; this.vy = 180; this.dropHold = 0; this.coyote = 0; Sound.play('bubble'); }
    } else this.dropHold = 0;

    // ----- jump
    if (this.buf > 0 && (this.ground || this.coyote > 0) && free) {
      this.vy = -M.jump; this.ground = false; this.coyote = this.buf = 0; this.slide = 0; this.squash = -.22; this.jumps++; this.crouch = false; this.h = TALL;
      Sound.play('jump'); G.puff(this.x, this.y, 4, '#fff3d6');
    }
    if (tube && !this.lift && !this.liftLock && inp.j && free && !this.ground && this.vy > -M.lift && this.drop === null) {
      const d = this.deck - 1; if (d >= tube.top && this.y > FLOORS[d] + 20) { this.lift = FLOORS[d]; Sound.play('bubble'); }
    }
    if (this.lift && (!inp.j || !tube || !free)) this.lift = 0;
    if (this.lift) {
      this.vy = approach(this.vy, -M.lift, 5200 * dt);
      if (!dir) this.x = damp(this.x, tube.x, 9, dt);
      if (this.y < this.lift - 6) { this.lift = 0; this.liftLock = true; this.vy = -230; }
    } else if (!this.ground) {
      let g = M.grav;
      if (this.vy > 0) g *= M.fall; else if (!inp.j && free && !this.liftLock) g *= M.cut;
      if (Math.abs(this.vy) < 95 && inp.j) g *= M.apex;
      this.vy = Math.min(this.vy + g * dt, this.drop !== null ? 640 : M.maxFall);
    }

    // ----- move and collide
    this.x += this.vx * dt;
    const oldY = this.y; this.y += this.vy * dt;
    const b = BOUNDS[clamp(this.deck, 0, 2)];
    if (this.x < b[0]) { this.x = b[0]; this.vx = Math.max(0, this.vx); }
    if (this.x > b[1]) { this.x = b[1]; this.vx = Math.min(0, this.vx); }
    for (let i = 0; i < 3; i++) { // passing through the floor plates: stay inside the tube
      const f = FLOORS[i]; if (this.y - this.h < f + 40 && this.y > f + 1) {
        const t = map.tubes.find(t => i >= t.top && i < t.bot && Math.abs(this.x - t.x) < TUBE_W / 2 + 22);
        const half = TUBE_W / 2 - this.w / 2;
        if (t) this.x = clamp(this.x, t.x - half, t.x + half);
        else { this.y = f + 40 + this.h; this.vy = Math.max(0, this.vy); }
      }
    }
    if (this.y - this.h < CEILS[0]) { this.y = CEILS[0] + this.h; this.vy = Math.max(0, this.vy); }
    const wasGround = this.ground;
    let floor = null; this.crate = false;
    if (this.vy >= 0) {
      for (const f of FLOORS) if (f !== this.drop && oldY <= f + .5 && this.y >= f - .5) { floor = f; break; }
      for (const [cx, d, hw, ch] of map.crates) { const top = FLOORS[d] - ch; if (Math.abs(this.x - cx) < hw + 12 && oldY <= top + .5 && this.y >= top - .5) { floor = top; this.crate = true; } }
    }
    if (floor !== null) {
      if (!wasGround && this.vy > 260) { this.squash = clamp(this.vy / 3200, .1, .3); Sound.play('land'); G.puff(this.x, floor, 5, '#fff3d6'); }
      this.y = floor; this.vy = 0; this.ground = true; this.drop = null; this.lift = 0;
    } else {
      if (wasGround && this.vy >= 0 && this.drop === null) this.coyote = M.coyote;
      this.ground = false; if (this.drop !== null && this.y > this.drop + 150) this.drop = null;
    }
    // ----- animation state
    this.squash = damp(this.squash, 0, 12, dt); this.turn = damp(this.turn, this.face, 22, dt);
    this.phase += Math.abs(this.vx) * dt * .034; this.spin = free ? 0 : this.spin + dt * 13 * -this.face;
    if (this.slide > 0 && Math.random() < dt * 40) G.puff(this.x - this.face * 16, this.y, 1, '#fff3d6');
    if (this.lift && Math.random() < dt * 30) G.bubble(this.x + rand(-26, 26), this.y);
  }
  box() { const hw = this.w / 2 - 4; return [this.x - hw, this.y - this.h + 4, this.x + hw, this.y - 2]; }
}
