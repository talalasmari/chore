'use strict';
// ---------- computer players ----------
const SKILL = [
  { name: 'Dozy', react: [.3, .5], notice: .5, trap: .035, wait: [1.6, 3], bluff: .05 },
  { name: 'Awake', react: [.16, .32], notice: .76, trap: .09, wait: [.9, 1.9], bluff: .12 },
  { name: 'Wired', react: [.08, .18], notice: .94, trap: .2, wait: [.5, 1.1], bluff: .2 },
];
const AI = {
  // Rough walking cost between two places, tubes included.
  cost(map, x, d, tx, td) {
    let c = 0, guard = 0;
    while (d !== td && guard++ < 3) { const t = this.tube(map, x, d, tx, td); if (!t) return 9999; c += Math.abs(x - t.x) + 260; x = t.x; d += Math.sign(td - d); }
    return c + Math.abs(x - tx);
  },
  tube(map, x, d, tx, td) {
    const s = Math.sign(td - d); let best = null, bc = 1e9;
    for (const t of map.tubes) if (Math.min(d, d + s) >= t.top && Math.max(d, d + s) <= t.bot) { const c = Math.abs(x - t.x) + Math.abs(t.x - tx); if (c < bc) { bc = c; best = t; } }
    return best;
  },
  sailor(c, G, dt) {
    const out = { l: false, r: false, a: false, j: false }, a = c.ai, sk = SKILL[G.skill], map = G.boat;
    if (c.stun > 0) return out;
    const jobs = G.openJobs(c); if (!jobs.length) return out;
    let goal = null, best = 1e9;
    for (const s of jobs) { const k = this.cost(map, c.x, c.deck, s.x, s.deck) - (a.goal === s.key ? 220 : 0); if (k < best) { best = k; goal = s; } }
    a.goal = goal.key;
    let tx = goal.x, vert = 0;
    if (c.deck !== goal.deck) { const t = this.tube(map, c.x, c.deck, goal.x, goal.deck); if (t) { tx = t.x; vert = Math.sign(goal.deck - c.deck); } }
    const dx = tx - c.x, glide = c.vx * Math.abs(c.vx) / (2 * MOVE.brake * (G.icy(c) ? ICE_GRIP[G.level] : 1)); // where we would coast to
    let dir = Math.abs(dx - glide) < 20 || Math.abs(dx) < 16 ? 0 : Math.sign(dx - glide);
    if (c.lift) { out.j = true; return out; }
    if (c.drop !== null) return out;
    // look out for gadgets that have started rattling
    a.seen = a.seen || {}; let duck = false, jump = false;
    for (const g of G.gadgets) {
      if (g.deck !== c.deck || g.state !== 'warn' && g.state !== 'active') continue;
      const key = g.i + ':' + g.id;
      if (!a.seen[g.i] || a.seen[g.i].key !== key) a.seen[g.i] = { key, ok: Math.random() < sk.notice * (G.gloom() > .5 ? .75 : 1), at: G.time + rand(...sk.react) };
      const s = a.seen[g.i]; if (!s.ok || G.time < s.at || g.def.dodge === 'roll' || g.def.dodge === 'lob') continue;
      const [x0, x1] = g.zone(), inside = c.x > x0 - 26 && c.x < x1 + 26;
      if (g.def.dodge === 'duck') {
        if (inside) { duck = true; if (!dir) dir = c.x < (x0 + x1) / 2 ? -1 : 1; }
        else if (dir && (dir > 0 ? x0 > c.x && x0 - c.x < 95 : x1 < c.x && c.x - x1 < 95)) { if (Math.abs(c.vx) > 260) duck = true; else dir = 0; }
      } else if (inside && g.def.dodge === 'jump' && (g.state === 'active' || g.t > g.def.warn - .1)) { jump = true; if (!dir) dir = c.x < (x0 + x1) / 2 ? -1 : 1; }
      else if (inside) dir = dir || (c.x < g.x ? -1 : 1);
      else if (dir && (dir > 0 ? x0 > c.x && x0 - c.x < 120 : x1 < c.x && c.x - x1 < 120)) dir = 0;
    }
    for (const s of G.shots) {
      if (s.deck !== c.deck) continue;
      if (s.kind === 'pie') { if (s.seen === undefined) s.seen = Math.random() < sk.notice; if (s.seen === true && s.y > s.floor - 210 && Math.abs(s.land - c.x) < 58) dir = c.x < s.land ? -1 : 1; continue; }
      const rel = s.vx - c.vx, eta = (c.x - s.x) / rel; if (eta < 0 || eta > .5) continue;
      if (s.seen === undefined) s.seen = {}; if (s.seen[c.slot] === undefined) s.seen[c.slot] = Math.random() < sk.notice;
      if (!s.seen[c.slot]) continue;
      if (s.kind === 'pearl' ? eta < .24 : eta < .3 && s.y > s.floor - 110) jump = true;
      else if (s.kind === 'barrel' && s.y < s.floor - 120) duck = true;
    }
    // small stumble if stuck
    if (dir && Math.abs(c.vx) < 20 && c.ground) { a.stuck = (a.stuck || 0) + dt; if (a.stuck > .6) { jump = true; a.stuck = 0; } } else a.stuck = 0;
    out.l = dir < 0; out.r = dir > 0;
    if (jump && c.ground) out.j = !c.pj; else if (!c.ground && c.vy < 0 && !c.tube) out.j = true;
    else if (duck) out.a = true;
    else if (!dir && c.ground && (Math.abs(c.vx) < 80 || G.push()) && Math.abs(dx) < 34) { if (vert < 0) out.j = !c.pj; else out.a = true; }
    else if (!c.ground && vert < 0 && Math.abs(dx) < 50) out.j = true;
    return out;
  },
  gremlin(gr, target, G, dt) {
    const a = gr.ai, sk = SKILL[G.skill]; a.wait = (a.wait ?? rand(.6, 1.6)) - dt;
    if (a.wait > 0 || !target || target.stun > 0 || target.inv > .2) return;
    a.eval = (a.eval || 0) - dt; if (a.eval > 0) return; a.eval = .07;
    for (const g of G.gadgets) {
      if (g.deck !== target.deck || !g.ready) continue;
      let good;
      if (g.def.dodge === 'roll') { const d = Math.abs(target.x - g.x); good = d > 120 && d < 460; }
      else if (g.def.dodge === 'lob') good = Math.abs(target.x - g.x) < 430 && (target.working || Math.random() < .2);
      else { const [x0, x1] = g.zone(), px = target.x + target.vx * (g.def.warn + .08); good = px > x0 - 24 && px < x1 + 24; }
      if (good && Math.random() < sk.trap * 1.6 / G.L.haunt) {
        gr.sel = g.i; const fake = Math.random() < sk.bluff;
        if (G.fire(gr, fake, target)) { a.wait = rand(...sk.wait) * G.L.haunt * (fake ? .4 : 1); } return;
      }
    }
  },
};
