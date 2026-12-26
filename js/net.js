'use strict';
// ---------- online play ----------
// Devices connect straight to each other (WebRTC). A small public matchmaking server is only used to find each other.
// Who decides what:
//   * every device runs its own critters, so your own controls never wait for the network
//   * the sailor's device decides whether a trap hit, so what you see yourself dodge is dodged
//   * the host runs turns, computer players, the boat's own traps and the final scores
// To use your own matchmaking server, set window.CHORE_NET before the scripts load. See README.md.
const NET = Object.assign({
  prefix: 'chore-overboard-1-', version: 2, lost: 6000, away: 60000,
  peer: { config: { iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
  ] } },
}, window.CHORE_NET || {});
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : 0; };
const cleanName = s => String(s || '').replace(/[^\p{L}\p{M}\p{N} _.-]/gu, '').trim().slice(0, 12); // safe to put in HTML
const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;

const Net = {
  on: false, host: false, me: 'H', code: '', peer: null, links: [], seats: [], cast: null, mode: 'turns', playing: false, quiet: false, pings: {}, tick: 0, run: 0,
  blocked: /(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname) || typeof RTCPeerConnection === 'undefined', // claude.ai pages may not connect to other devices

  // ---------- who runs what ----------
  get live() { return this.on && !!this.cast; },
  leads() { return !this.live || this.host; },
  owns(slot) { return !this.live || (this.cast[slot] || {}).owner === this.me; },
  mine(slot) { return this.owns(slot) && !(this.live && this.cast[slot].input === 'bot'); },
  keysFor(slot) { return this.live && !this.host ? 0 : slot; }, // a guest always plays with their own "player 1" controls
  inputFor(slot) { return !this.live || !this.host || slot === 0 ? save.slots[this.keysFor(slot)].input : this.cast[slot].input; },
  lag(slot) { // one-way delay to the device that runs this berth, in seconds
    const o = this.live && this.cast[slot] && this.cast[slot].owner; if (!o || o === this.me) return 0;
    const host = this.host ? 0 : (this.links[0] || {}).rtt || 0, other = o === 'H' ? 0 : this.host ? (this.links.find(l => l.id === o) || {}).rtt || 0 : this.pings[o] || 0;
    return Math.min(.15, (host + other) / 2000);
  },
  link() { return location.href.split('#')[0] + '#join-' + this.code; },
  joinCode() { const m = /^#join-([A-Za-z0-9]{5})$/.exec(location.hash); return m ? m[1].toUpperCase() : ''; },

  // ---------- opening and closing ----------
  load() {
    return this.lib || (this.lib = new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'js/vendor/peerjs.min.js'; s.onload = ok; s.onerror = () => { this.lib = null; no(new Error('load')); }; document.head.append(s); }));
  },
  token() { let t = ''; try { t = sessionStorage.getItem('chore-seat') || ''; } catch (e) { /* storage blocked */ } if (!t) { t = this.tok || Array.from({ length: 16 }, () => pick(CODE_LETTERS)).join(''); this.tok = t; try { sessionStorage.setItem('chore-seat', t); } catch (e) { /* storage blocked */ } } return t; },
  async open(tries = 0) { // host a room
    const run = ++this.run; await this.load(); if (run !== this.run) return;
    const code = Array.from({ length: 5 }, () => pick(CODE_LETTERS)).join('');
    await new Promise((ok, no) => {
      const p = this.peer = new Peer(NET.prefix + code, { ...NET.peer }), t = setTimeout(() => fail('server'), 12000); let done = false;
      const fail = why => { if (done) return; done = true; clearTimeout(t); p.destroy(); no(new Error(why)); };
      p.on('open', () => {
        if (done) return; done = true; clearTimeout(t); if (run !== this.run) { p.destroy(); return no(new Error('cancelled')); }
        this.on = this.host = true; this.me = 'H'; this.code = code; this.links = []; this.gone = {}; this.nextId = 1; this.playing = false; this.pings = {};
        this.seats = save.slots.map((s, i) => ({ kind: s.kind, input: i ? 'off' : s.input, owner: i ? '' : 'H', name: i ? '' : save.nick, ready: !i })); this.beat(); ok();
      });
      p.on('error', e => { if (e.type === 'unavailable-id') return fail('taken'); if (!done) fail('server'); });
      p.on('disconnected', () => { if (this.peer === p && !p.destroyed) setTimeout(() => { if (this.peer === p && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { /* tried again on the next drop */ } }, 1500); }); // only stops new friends finding us
      p.on('connection', c => this.greet(c));
    }).catch(e => { if (e.message === 'taken' && tries < 4) return this.open(tries + 1); throw e; });
  },
  async join(code, again) { // join somebody else's room
    const run = again ? this.run : ++this.run; await this.load(); if (run !== this.run) return;
    if (this.peer) this.peer.destroy();
    await new Promise((ok, no) => {
      const p = this.peer = new Peer({ ...NET.peer }), t = setTimeout(() => fail(p.open ? 'reach' : 'server'), 18000); let done = false;
      const fail = why => { if (done) return; done = true; clearTimeout(t); p.destroy(); no(new Error(why)); };
      p.on('error', e => fail(e.type === 'peer-unavailable' ? 'nocode' : p.open ? 'reach' : 'server'));
      p.on('open', () => {
        const conn = p.connect(NET.prefix + code, { reliable: true, serialization: 'json' });
        const L = this.wire(conn); L.id = 'H';
        L.welcome = m => { // the host has let us in
          if (done) return; done = true; clearTimeout(t); if (run !== this.run) { p.destroy(); return no(new Error('cancelled')); }
          this.on = true; this.host = false; this.me = String(m.id).slice(0, 8); this.code = code; this.cast = null; save.slots[0].kind = num(m.kind, 0, KINDS.length - 1) | 0; persist(); this.links = [L]; Voice.reset(); this.beat(); ok();
        };
        L.refuse = why => fail(why);
        conn.on('open', () => this.post(L, { t: 'hello', v: NET.version, token: this.token(), kind: save.slots[0].kind, name: save.nick }));
        conn.on('close', () => { if (!done) fail('reach'); });
      });
    });
  },
  wire(conn) { // one friend: an ordered channel for events and a fast one for movement
    const L = { conn, rtt: 0, heard: performance.now(), ready: false };
    const read = m => { L.heard = performance.now(); if (m && typeof m === 'object' && !L.dead) this.recv(L, m); };
    conn.on('open', () => {
      try { const f = conn.peerConnection.createDataChannel('fast', { negotiated: true, id: 50, ordered: false, maxRetransmits: 0 }); f.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } read(m); }; L.fast = f; } catch (e) { /* the ordered channel does both jobs */ }
      L.open = true; this.ping(L);
    });
    conn.on('data', read); conn.on('close', () => this.drop(L)); conn.on('error', () => this.drop(L));
    return L;
  },
  greet(conn) { const L = this.wire(conn); setTimeout(() => { if (!L.id) conn.close(); }, 15000); },
  leave() {
    this.run++; Voice.stop(); for (const L of this.links) { this.post(L, { t: 'bye' }); L.dead = true; }
    const p = this.peer; this.peer = null; this.on = this.host = this.playing = false; this.links = []; this.cast = null; this.quiet = false; clearInterval(this.timer); if (p) setTimeout(() => p.destroy(), 150); // give the goodbye time to leave
  },
  beat() {
    clearInterval(this.timer); this.timer = setInterval(() => {
      const now = performance.now(), slept = now - (this.beatAt || now) > 3000; this.beatAt = now;
      for (const L of this.links.slice()) { if (slept) L.heard = now; if (now - L.heard > (L.away ? NET.away : NET.lost)) this.drop(L); else this.ping(L); }
      if (this.host) this.tell({ t: 'pings', p: Object.fromEntries(this.links.map(l => [l.id, Math.round(l.rtt)])) }, null, true);
    }, 700);
  },
  ping(L) { this.post(L, { t: 'pi', a: performance.now() }, true); },

  // ---------- sending ----------
  post(L, m, fast) {
    if (L.dead) return;
    try { if (fast && L.fast && L.fast.readyState === 'open') { if (L.fast.bufferedAmount < 30000) L.fast.send(JSON.stringify(m)); } else if (L.conn.open) L.conn.send(m); } catch (e) { /* the heartbeat notices a dead line */ }
  },
  tell(m, except, fast) { if (this.on) for (const L of this.links) if (L !== except) this.post(L, m, fast); },
  say(m) { if (this.live) this.tell({ ...m, k: G.tn }); }, // something happened in the game

  // ---------- losing somebody ----------
  drop(L) {
    if (L.dead) return; L.dead = true; try { L.conn.close(); } catch (e) { /* already closed */ }
    if (!this.on || !this.links.includes(L)) return;
    if (!this.host) return this.lostHost();
    this.links = this.links.filter(l => l !== L); const i = this.seats.findIndex(s => s.owner === L.id);
    if (i >= 0) this.seats[i] = { ...this.seats[i], input: 'off', owner: '', name: '', ready: false };
    const k = this.cast ? this.cast.findIndex(s => s.owner === L.id) : -1;
    if (k >= 0) { this.gone[L.token] = k; Object.assign(this.cast[k], { owner: 'H', input: 'bot' }); this.recast(); UI.toast(tr('{who} lost connection. The computer takes over.', { who: L.name || tr(KINDS[L.kind].name) })); }
    this.share();
  },
  recast() { for (const c of G.crew) { c.bot = this.cast[c.slot].input === 'bot'; if (c.bot && this.host) c.ai = {}; c.seen = undefined; c.skew = undefined; } if (this.host) this.say({ t: 'cast', cast: this.cast }); UI.dirty = true; },
  async lostHost() { // keep trying for a while, the berth is held for us
    const code = this.code, run = this.run; this.links = []; clearInterval(this.timer); UI.reconnecting();
    const end = performance.now() + 45000;
    while (run === this.run && performance.now() < end) { try { await this.join(code, true); return; } catch (e) { if (run !== this.run) return; await new Promise(r => setTimeout(r, 1200)); } }
    if (run === this.run) { this.leave(); UI.online(tr('The connection to the host was lost.')); }
  },

  // ---------- the room ----------
  share() { // host: tell everyone who is in the room
    if (!this.host) return; Voice.sync(); this.tell({ t: 'room', seats: this.seats, mode: this.mode, playing: this.playing, set: { boat: save.boat, mix: save.mix, level: save.level, chores: save.chores, race: save.race, timed: save.timed, shift: save.shift, lives: save.lives } });
    if (UI.name === 'netlobby') UI.netLobby();
  },
  sendMe() { if (this.on && !this.host) this.tell({ t: 'me', kind: save.slots[0].kind, name: save.nick, ready: this.ready }); },
  welcome(L, m) {
    if (m.v !== NET.version) { this.post(L, { t: 'no', why: 'version' }); return; }
    const token = String(m.token || '').slice(0, 20), old = this.links.find(l => l.token === token); if (old) this.drop(old);
    const back = this.gone[token], open = i => this.seats[i] && !this.seats[i].owner; let i = open(back) ? back : this.seats.findIndex((s, n) => open(n)); if (i < 0) i = this.seats.findIndex(s => s.input === 'bot');
    if (i < 0 || this.links.length >= 3) { this.post(L, { t: 'no', why: 'full' }); return; }
    Object.assign(L, { id: 'G' + this.nextId++, token, kind: num(m.kind, 0, KINDS.length - 1) | 0, name: cleanName(m.name) }); this.links.push(L);
    const taken = this.seats.filter((s, n) => n !== i && s.input !== 'off').map(s => s.kind); if (back !== undefined && this.cast) L.kind = this.cast[back].kind; else if (taken.includes(L.kind)) L.kind = KINDS.findIndex((_, n) => !taken.includes(n)); // start with a critter nobody else has
    this.seats[i] = { kind: L.kind, input: 'net', owner: L.id, name: L.name, ready: false };
    this.post(L, { t: 'hi', id: L.id, kind: L.kind }); Sound.play('shift');
    if (this.playing && this.cast && G.running && back !== undefined) { // back in the same berth, mid-game
      delete this.gone[token]; Object.assign(this.cast[back], { owner: L.id, input: 'net' }); this.post(L, { ...G.opening(), snap: G.snapshot() }); this.recast(); if (G.paused) this.post(L, { t: 'pause', on: 1 });
      UI.toast(tr('{who} is back', { who: L.name || tr(KINDS[L.kind].name) }));
    } else UI.toast(tr('{who} joined', { who: L.name || tr(KINDS[L.kind].name) }));
    this.share();
  },
  kick(i) { const L = this.links.find(l => l.id === this.seats[i].owner); if (L) { this.post(L, { t: 'no', why: 'kicked' }); setTimeout(() => this.drop(L), 200); } },

  // ---------- receiving ----------
  recv(L, m) {
    if (m.t === 'away') { L.away = !!m.on; return; } // they switched to another app or tab: be patient
    if (m.t === 'pi') return this.post(L, { t: 'po', a: m.a }, true);
    if (m.t === 'po') { const r = performance.now() - num(m.a, 0, 1e12); if (r >= 0 && r < 5000) L.rtt = L.rtt ? lerp(L.rtt, r, r < L.rtt ? .4 : .15) : r; return; }
    if (this.host) {
      if (!L.id) { if (m.t === 'hello') this.welcome(L, m); return; }
      if (m.t === 'bye') return this.drop(L);
      if (m.t === 'mic' || m.t === 'rtc') { // voice: ours, or passed on with the sender's real name
        const v = { t: m.t, from: L.id, on: m.on ? 1 : 0, k: m.k, n: m.n, d: m.d }; if (!m.to || m.to === 'H') Voice.got(v); if (m.to && m.to !== 'H') { const o = this.links.find(l => l.id === m.to); if (o) this.post(o, v); } else if (!m.to && m.t === 'mic') this.tell(v, L); return;
      }
      if (m.t === 'me') { const s = this.seats.find(s => s.owner === L.id); L.kind = num(m.kind, 0, KINDS.length - 1) | 0; L.name = cleanName(m.name); if (s) Object.assign(s, { kind: L.kind, name: L.name, ready: !!m.ready }); return this.share(); }
      if (m.t === 'pause') { if (this.live) this.pause(m, L); return; }
      if (!this.live || !this.allowed(L, m)) return;
      this.game(m); this.tell(m, L, Array.isArray(m)); return;
    }
    switch (m.t) { // from the host
      case 'hi': return L.welcome && L.welcome(m);
      case 'no': if (L.welcome && !this.on) return L.refuse(m.why); this.leave(); return UI.online(tr(this.WHY[m.why] || this.WHY.reach));
      case 'bye': this.leave(); return UI.online(tr('The host closed the game.'));
      case 'mic': case 'rtc': return Voice.got(m);
      case 'pings': for (const k in m.p || {}) this.pings[k] = num(m.p[k], 0, 2000); return;
      case 'room': this.seats = this.cleanSeats(m.seats); this.mode = m.mode === 'scramble' ? 'scramble' : 'turns'; this.playing = !!m.playing; this.set = m.set || {}; Voice.sync(); if (!this.playing && this.cast) this.cast = null; if (!this.cast && UI.name !== 'netset') UI.netLobby(); return;
      case 'start': return this.started(m);
      case 'cast': if (this.live) { this.cast = this.cleanSeats(m.cast); this.recast(); } return;
      case 'pause': return this.live && this.pause(m, L);
      case 'turn': if (this.live && G.mode === 'turns') { if (G.paused) UI.resume(true); G.startTurn({ turn: num(m.turn, 0, G.order.length - 1) | 0, round: num(m.round, 1, 999), timed: !!m.timed, hearts: num(m.hearts, 1, 3), clock: num(m.clock, 0, 99), time: num(m.time, 0, 1e6) + this.lag((this.seats.findIndex(s => s.owner === 'H'))), n: num(m.n, 0, 1e9) }); } return;
      case 'finish': if (this.live) { for (const c of G.crew) { const s = (m.st || {})[c.slot]; if (s) { c.time = num(s.time, 0, 1e5); c.used = num(s.used, 0, 1e5); c.landed = num(s.landed, 0, 1e4); c.taken = num(s.taken, 0, 1e4); c.done = new Set((s.done || []).filter(id => CHORES[id])); } } G.paused = false; G.finish((m.rank || []).map(s => G.crew.find(c => c.slot === s)).filter(Boolean)); } return;
    }
    if (this.live) this.game(m);
  },
  WHY: { nocode: 'No game with that code. Check the letters, and that your friend’s game is still open.', server: 'Could not reach the matchmaking server. Check your internet and try again.', reach: 'Found the game, but could not connect to it. Try another network, such as a phone hotspot.', full: 'That game is full.', version: 'You and the host have different versions. Both refresh the page and try again.', kicked: 'The host removed you from the game.', load: 'Online play could not load. Check your internet and try again.' },
  cleanSeats(a) { return [0, 1, 2, 3].map(i => { const s = (a || [])[i] || {}; return { kind: num(s.kind, 0, KINDS.length - 1) | 0, input: /^(keys|pad\d|bot|net)$/.test(s.input) ? s.input : 'off', owner: /^(H|G\d+)$/.test(s.owner) ? s.owner : '', name: cleanName(s.name), ready: !!s.ready }; }); },
  allowed(L, m) { // a guest may only speak for their own berth
    const slot = Array.isArray(m) ? m[0] : m.t === 'trig' ? m.o : m.t === 'over' ? (G.sailor || {}).slot : m.s; return !!this.cast[slot] && this.cast[slot].owner === L.id;
  },
  pause(m, L) {
    const on = !!m.on; if (this.host) this.tell({ t: 'pause', on: on ? 1 : 0, by: L.name || tr(KINDS[L.kind].name) }, L);
    if (on) UI.pause(this.host ? L.name || tr(KINDS[L.kind].name) : cleanName(m.by) || (this.seats.find(s => s.owner === 'H') || {}).name || tr('The host')); else UI.resume(true);
  },
  started(m) {
    this.cast = this.cleanSeats(m.cast); this.playing = true;
    if (!this.cast.some(s => s.owner === this.me)) { this.cast = null; return UI.netLobby(); }
    UI.play(m.mode === 'scramble' ? 'scramble' : 'turns', num(m.boat, 0, BOATS.length - 1) | 0, { mix: num(m.mix, 0, 2e9) | 0, level: num(m.level, 0, LEVELS.length - 1) | 0, list: (m.list || []).filter(id => BOATS[num(m.boat, 0, BOATS.length - 1) | 0].chores.includes(id)), order: (m.order || []).filter(s => this.cast[s] && this.cast[s].owner), n: num(m.n, 0, 1e9), snap: m.snap });
  },

  // ---------- events inside a game ----------
  game(m) {
    if (Array.isArray(m)) return this.moved(m);
    if (m.k !== G.tn) return; // about a shift that is already over
    const c = G.crew.find(q => q.slot === m.s);
    switch (m.t) {
      case 'trig': { const g = G.gadgets[m.g]; if (!g || g.state === 'warn' || g.state === 'active') return; g.state = 'idle'; g.trigger(m.o === -1 ? -1 : num(m.o, 0, 3), !!m.f, num(m.x, 0, WORLD_W)); const gr = G.gremlins.find(r => r.slot === m.o); if (gr) { gr.sel = g.i; gr.cd = .5; } return; }
      case 'sel': { const gr = G.gremlins.find(r => r.slot === m.s); if (gr && G.gadgets[m.g]) gr.sel = m.g; return; }
      case 'hit': if (c && G.state === 'play') { const x = num(m.x, -100, 3000); G.hit(c, x, num(m.o, -1, 3), !!m.u, true); const near = G.shots.filter(s => s.deck === c.deck && Math.abs(s.x - c.x) < 150).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; if (near && m.b) near.life = 0; } return;
      case 'step': if (c && G.state === 'play') { const ch = G.list.includes(m.id) && CHORES[m.id]; if (m.b || ch) { c.work = 0; c.workAt = null; G.finishStep(c, m.b ? { type: 'bell' } : { type: 'chore', id: m.id, step: Math.min(num(m.n, 0, 9) | 0, ch.steps.length - 1), last: num(m.n, 0, 9) >= ch.steps.length - 1 }, true); } } return;
      case 'over': if (G.mode === 'turns' && G.state === 'play' && m.n === G.tn && ['done', 'chore', 'hearts', 'time'].includes(m.why)) { G.sailor.used = num(m.used, 0, 1e5); G.endTurn(m.why, true); } return;
    }
  },
  // Movement: the friend's critter runs here too, from their last known buttons. Each packet corrects it, and the
  // difference is blended away over a few frames, so it moves smoothly between packets and when some are lost.
  pack(c) {
    const i = c.inp || {}; return [c.slot, G.tn, Math.round(performance.now()), (i.l ? 1 : 0) | (i.r ? 2 : 0) | (i.a ? 4 : 0) | (i.j ? 8 : 0) | (c.ground ? 16 : 0) | (c.liftLock ? 32 : 0) | (c.crouch ? 64 : 0) | (c.crate ? 128 : 0), r1(c.x), r1(c.y), r1(c.vx), r1(c.vy), c.face, r3(Math.max(0, c.slide)), c.lift || 0, c.drop, r3(c.stun), r3(c.inv), r3(c.buf), r3(c.work), c.jumps, c.slides, r1(G.clock)];
  },
  moved(m) {
    const c = G.crew.find(q => q.slot === m[0]); if (!c || this.owns(c.slot) || m[1] !== G.tn || m.length !== 19 || G.state === 'finished') return;
    const ts = num(m[2], 0, 1e12), now = performance.now(), d = now - ts; if (c.seen !== undefined && ts <= c.seen) return; // late or doubled
    c.seen = ts; c.heard = now; c.skew = c.skew === undefined ? d : Math.min(c.skew + .05, d);
    const age = (d - c.skew) / 1000 + this.lag(c.slot), b = m[3] | 0, ox = c.x + c.ox, oy = c.y + c.oy, inp = { l: !!(b & 1), r: !!(b & 2), a: !!(b & 4), j: !!(b & 8) }, wasJ = c.jumps, wasS = c.slides;
    Object.assign(c, { ground: !!(b & 16), liftLock: !!(b & 32), crouch: !!(b & 64), crate: !!(b & 128), x: num(m[4], 0, WORLD_W), y: num(m[5], -200, 1300), vx: num(m[6], -1500, 1500), vy: num(m[7], -2000, 2000), face: m[8] < 0 ? -1 : 1, slide: num(m[9], 0, 1), lift: num(m[10], 0, 1300), drop: m[11] === null ? null : num(m[11], 0, 1300), stun: num(m[12], 0, 2), inv: num(m[13], 0, 4), buf: num(m[14], 0, 1), coyote: 0, jumps: num(m[16], 0, 1e6), slides: num(m[17], 0, 1e6), inp, pj: inp.j, pa: inp.a });
    c.h = c.crouch ? SHORT : TALL; const st = c.ground && G.stationFor(c); c.work = num(m[15], 0, 1); c.workAt = st ? st.key : null;
    if (G.mode === 'turns' && G.state === 'play') G.clock = num(m[18], 0, 1e5);
    this.quiet = true; try { for (let n = clamp(Math.round(age / STEP), 0, 20); n > 0; n--) c.step(G.state === 'play' ? inp : {}, STEP, G); } finally { this.quiet = false; }
    if (c.jumps > wasJ) { Sound.play('jump'); G.puff(c.x, c.y, 4, '#fff3d6'); } if (c.slides > wasS) Sound.play('slide');
    c.ox = ox - c.x; c.oy = oy - c.y; if (Math.hypot(c.ox, c.oy) > 240) c.ox = c.oy = 0;
  },
  // Buttons for a critter that another device runs. After a gap, let go rather than run into a wall.
  ghost(c) { return c.inp && performance.now() - (c.heard || 0) < 300 ? c.inp : {}; },
  settle(c, dt) { c.ox = damp(c.ox, 0, 15, dt); c.oy = damp(c.oy, 0, 15, dt); },
  after() { // end of every physics step: send what this device runs
    if (!this.live || !this.links.length || G.state === 'finished') return; this.tick++;
    for (const c of G.live()) if (c && this.owns(c.slot)) { const p = this.pack(c), key = p[3] & 15; if (key !== c.sentKey || this.tick % 4 === 0) { c.sentKey = key; this.tell(p, null, true); } }
    for (const gr of G.gremlins) if (this.owns(gr.slot) && gr.sel !== gr.sentSel) { gr.sentSel = gr.sel; this.say({ t: 'sel', s: gr.slot, g: gr.sel }); }
  },
};
document.addEventListener('visibilitychange', () => {
  if (!Net.on) return; Net.tell({ t: 'away', on: document.hidden ? 1 : 0 });
  if (!document.hidden && Net.peer && Net.peer.disconnected && !Net.peer.destroyed) try { Net.peer.reconnect(); } catch (e) { /* tried again shortly */ } // phones cut the line while another app is open
});
addEventListener('pagehide', e => { if (Net.on && !e.persisted) { Net.tell({ t: 'bye' }); if (Net.peer) Net.peer.destroy(); } });
addEventListener('beforeunload', e => { if (Net.host && Net.links.length) e.preventDefault(); }); // closing the host's tab ends the game for everyone
