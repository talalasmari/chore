'use strict';
const $ = s => document.querySelector(s);
const HEART = on => `<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M17 28C-6 13 4-2 17 7 30-2 40 13 17 28Z" fill="${on ? '#e8593c' : '#fff3d6'}" stroke="#1b2440" stroke-width="3.5"/></svg>`;

const UI = {
  name: '', covered: false, dirty: false, touch: matchMedia('(pointer:coarse)').matches,
  show(name, html) {
    this.name = name; this.covered = !['title', ''].includes(name); const s = $('#screen'); s.innerHTML = html; s.scrollTop = 0; if (name) $('#banner').className = '';
    if (Net.on && !['connecting', 'reconnecting'].includes(name)) { const box = s.querySelector('.head') || s.querySelector('.card'); if (box) { box.insertAdjacentHTML('beforeend', Voice.button(box.matches('.card') ? 'corner' : '')); Voice.paint(); } }
    const f = s.querySelector('.go') || s.querySelector('button'); if (f && !this.touch) f.focus({ preventScroll: true });
    $('#hud').hidden = !(G.running || G.paused); $('#touch').hidden = !(this.touch && G.running && !G.paused);
  },
  on(sel, fn) { document.querySelectorAll('#screen ' + sel).forEach(b => b.addEventListener('click', e => { Sound.start(); Sound.play('ui'); fn(b, e); })); },

  // ---------- title ----------
  title() {
    if (G.mode !== 'demo') { G.startDemo(); Render.snapCamera(); }
    this.show('title', `<div class="title"><div class="plate"><h1>${tr('Chore')} <span>${tr('Overboard')}</span></h1><p>${tr('One leaky submarine. Far too many jobs.')}</p></div>
      <nav class="modes">
        <button class="btn go" data-m="turns">${tr('Take turns')} <small>${tr('One works,<br>the rest haunt')}</small></button>
        <button class="btn" data-m="scramble">${tr('Scramble')} <small>${tr('Everyone at once,<br>first to finish')}</small></button>
        ${Net.blocked ? '' : `<button class="btn" data-m="online">${tr('Play online')} <small>${tr('Friends on their<br>own devices')}</small></button>`}
        <button class="btn" data-m="trial">${tr('Time trial')} <small>${tr('Just you<br>and the clock')}</small></button>
        <div class="row"><button class="btn" data-m="practice">${tr('Practice')}</button><button class="btn" data-m="settings">${tr('Settings')}</button></div>
      </nav></div>`);
    this.on('[data-m]', b => { const m = b.dataset.m; m === 'settings' ? this.settings(() => this.title()) : m === 'practice' ? this.play('practice', 0) : m === 'trial' ? this.trial() : m === 'online' ? this.online() : this.lobby(m); });
  },
  seg(label, key, opts, off) { return `<div class="opt"><span>${label && tr(label)}</span><div class="seg">${opts.map(([v, t]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${save[key] == v}"${off ? ' disabled' : ''}>${typeof t === 'string' ? tr(t) : t}</button>`).join('')}</div></div>`; },
  levelSeg() { return this.seg('Difficulty', 'level', LEVELS.map((_, i) => [i, i + 1])).replace('</span>', `: <b>${tr(LEVELS[save.level].name)}</b></span>`); },
  // One boat at a time, with what makes it different. -1 is a surprise boat each game.
  boatPick(any = true) {
    const b = BOATS[save.boat]; return `<div class="opt boat"><span>${tr('Boat')}</span><div class="seg"><button data-boat="-1" aria-label="${tr('Previous boat')}">‹</button><div aria-live="polite"><b>${b ? boatName(b) : tr('Surprise boat')}</b><small>${tr(b ? b.note : 'A different one every game.')}</small></div><button data-boat="1" aria-label="${tr('Next boat')}">›</button></div></div>${any ? this.seg('Chore spots', 'mix', [[false, 'Usual'], [true, 'Mixed up']]) : ''}`;
  },
  autoButton: i => `<button class="btn small auto" data-au="${i}" aria-pressed="${!!save.slots[i].auto}">${tr('Auto-switch')}: ${tr(save.slots[i].auto ? 'On' : 'Off')}</button>`,
  bindAuto(again) { this.on('[data-au]', b => { const s = save.slots[+b.dataset.au]; s.auto = !s.auto; persist(); again(`[data-au="${b.dataset.au}"]`); }); },
  bindSeg(again) {
    this.on('[data-boat]', b => { const all = [...BOATS.keys(), ...(this.name === 'trial' ? [] : [-1])]; save.boat = all[(all.indexOf(save.boat) + +b.dataset.boat + all.length) % all.length]; persist(); if (!G.running) { G.startDemo(); Render.snapCamera(); } again(`[data-boat="${b.dataset.boat}"]`); });
    this.on('[data-k]', b => { const v = b.dataset.v; save[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : +v; persist(); again(`[data-k="${b.dataset.k}"][data-v="${v}"]`); });
  },
  refocus(sel) { const f = sel && document.querySelector('#screen ' + sel); if (f) f.focus({ preventScroll: true }); },

  // ---------- crew list ----------
  keyOrder: () => isAr() ? [['r', 'Right'], ['l', 'Left'], ['j', 'Jump'], ['a', 'Act']] : [['l', 'Left'], ['r', 'Right'], ['j', 'Jump'], ['a', 'Act']],
  inputLabel(i) { const v = save.slots[i].input; return v.startsWith('pad') ? tr('Gamepad {n}', { n: +v[3] + 1 }) : tr(v === 'keys' ? (i === 0 && this.touch ? 'Touch' : 'Keyboard') : v === 'bot' ? 'Computer' : 'Empty'); },
  cycleInput(i) {
    const used = save.slots.filter((_, k) => k !== i).map(s => s.input), pads = Input.pads.map((_, n) => 'pad' + n).filter(p => !used.includes(p));
    const opts = i === 0 ? ['keys', ...pads] : ['keys', ...pads, 'bot', 'off'], s = save.slots[i]; s.input = opts[(opts.indexOf(s.input) + 1) % opts.length]; persist();
  },
  // Every critter at once. done(kind) is called with the choice, or with nothing.
  zoo(now, col, done) {
    this.show(Net.on ? 'netset' : 'critters', `<div class="wash"></div><div class="card wide"><h2>${tr('Pick a critter')}</h2><div class="zoo">${KINDS.map((k, i) => `<button data-kind="${i}" aria-pressed="${i === now}"><canvas width="160" height="160" data-show="${i}" data-col="${col}"></canvas><b>${tr(k.name)}</b>${tr(k.who)}</button>`).join('')}</div><div class="acts"><button class="btn" id="back">${tr('Back')}</button></div></div>`);
    this.on('[data-kind]', b => done(+b.dataset.kind)); this.on('#back', () => done()); this.refocus(`[data-kind="${now}"]`);
  },
  face: (i, c = `data-p="${i}"`) => `<button class="face" data-pick="${i}" aria-label="${tr('Pick a critter')}"><canvas width="260" height="260" ${c}></canvas></button>`,
  portrait(cv, kind, col, happy = 1) { const s = cv.width / 130, g = cv.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, 130, 130); g.translate(62, 118); using(g, () => critter(kind, { t: performance.now() / 1000, col, air: false, run: 0, phase: 0 })); },
  lobby(mode, focus) {
    const n = G.mode !== 'demo'; if (n) G.startDemo();
    const crew = save.slots.filter(s => s.input !== 'off').length, humans = save.slots.filter(s => !['off', 'bot'].includes(s.input)).length;
    const lone = crew < 2;
    this.show('lobby', `<div class="wash"></div><div class="panel"><div class="head"><button class="btn small" id="back">${tr('Back')}</button><h2>${tr('Sign the crew list')}</h2><p>${tr(mode === 'turns' ? 'One chore per shift. Rivals haunt the gadgets.' : 'All aboard at once. Ring a bell to cause trouble.')}</p></div>
      <div class="berths">${save.slots.map((s, i) => { const k = save.keys[i]; return `<div class="berth ${s.input === 'off' ? 'off' : ''}" style="--c:${PCOL[i].main}">
        <div class="port"><button class="btn small" data-c="${i}" data-d="-1" aria-label="${tr('Previous critter')}">‹</button>${this.face(i)}<button class="btn small" data-c="${i}" data-d="1" aria-label="${tr('Next critter')}">›</button></div>
        <b>${nameOf(s)}</b>${tr(KINDS[s.kind].who)}
        <button class="btn small" data-i="${i}" aria-label="${tr('Berth {n} is played by {who}. Change', { n: i + 1, who: this.inputLabel(i) })}">${this.inputLabel(i)}</button>
        <div class="keys">${i === 0 && this.touch && s.input === 'keys' ? `<span>${tr('Use the buttons<br>on the screen')}</span>` : s.input === 'keys' ? this.keyOrder().map(([q, t]) => `<span><kbd>${keyName(k[q])}</kbd>${tr(t)}</span>`).join('') : s.input.startsWith('pad') ? `<span>${tr('Stick to move,<br>A to jump, B to act')}</span>` : s.input === 'bot' ? `<span>${tr('Plays by itself')}</span>` : `<span>${tr('Press Empty to<br>add someone')}</span>`}</div>${mode === 'turns' && !['bot', 'off'].includes(s.input) ? this.autoButton(i) : ''}</div>`; }).join('')}</div>
      <div class="opts">${this.levelSeg()}${this.boatPick()}${mode === 'turns' ? this.seg('Chores to finish', 'chores', [[3, '3'], [5, '5'], [7, '7']]) : this.seg('Chores to finish', 'race', [[4, '4'], [6, '6'], [9, '9']])}${save.slots.some(s => s.input === 'bot') ? this.seg('Computers are', 'skill', SKILL.map((s, i) => [i, s.name])) : ''}${mode === 'turns' && save.slots.some(s => s.input === 'bot') ? this.seg('Computers do chores', 'botSail', [[true, 'Yes'], [false, 'Only haunt']]) : ''}
      <button class="btn go" id="start" ${lone ? 'disabled' : ''}>${tr(lone ? 'Add a rival' : 'Dive!')}</button></div></div>`);
    this.on('#back', () => this.title()); this.on('#start', () => this.play(mode, save.boat));
    this.on('[data-c]', b => { const s = save.slots[+b.dataset.c]; s.kind = (s.kind + +b.dataset.d + KINDS.length) % KINDS.length; persist(); this.lobby(mode, `[data-c="${b.dataset.c}"][data-d="${b.dataset.d}"]`); });
    this.on('[data-pick]', b => { const i = +b.dataset.pick; this.zoo(save.slots[i].kind, i, k => { if (k !== undefined) { save.slots[i].kind = k; persist(); } this.lobby(mode, `[data-pick="${i}"]`); }); });
    this.on('[data-i]', b => { this.cycleInput(+b.dataset.i); this.lobby(mode, `[data-i="${b.dataset.i}"]`); }); this.bindSeg(f => this.lobby(mode, f)); this.bindAuto(f => this.lobby(mode, f)); this.refocus(focus);
  },
  trial(focus) {
    if (save.boat < 0) { save.boat = 0; persist(); }
    const best = save.best[G.bestKey(save.boat, save.level)], s = save.slots[0];
    this.show('trial', `<div class="wash"></div><div class="card trial"><h2>${tr('Time trial')}</h2><p>${tr('Five chores, same every time. The gadgets run on a steady rhythm you can learn. Every bump adds {n} seconds.', { n: TRIAL_PENALTY })}</p>
      <div class="opts" style="color:inherit">${this.levelSeg()}${this.boatPick(false)}<div class="opt"><span>${tr('Critter')}</span><button class="btn who" id="who"><canvas width="88" height="88" data-show="${s.kind}" data-col="0"></canvas>${tr(KINDS[s.kind].name)}</button></div></div>
      <table><tr><td>${tr('Your best')}</td><td>${best ? fmt(best) : tr('Not set yet')}</td></tr>${G.medals(save.level, save.boat).map(([n, t]) => `<tr><td>${tr(n)}</td><td>${tr('under {t}', { t: fmt(t) })}</td></tr>`).join('')}</table>
      <div class="acts"><button class="btn go" id="start">${tr('Start the clock')}</button><button class="btn" id="back">${tr('Back')}</button></div></div>`);
    this.on('#who', () => this.zoo(s.kind, 0, k => { if (k !== undefined) { s.kind = k; persist(); } this.trial('#who'); }));
    this.on('#start', () => this.play('trial', save.boat)); this.on('#back', () => this.title()); this.bindSeg(f => this.trial(f)); this.refocus(focus);
  },
  settings(back, focus) {
    const L = Object.fromEntries(this.keyOrder()), guest = Net.on && !Net.host; // a guest changes their own things, the rules are the host's
    this.show('settings', `<div class="wash"></div><div class="card wide"><div class="lang"><h2>${tr('Settings')}</h2><div class="seg" role="group" aria-label="${tr('Language')}">${[['en', 'English'], ['ar', 'العربية']].map(([v, n]) => `<button lang="${v}" data-lang="${v}" aria-pressed="${save.lang === v}">${n}</button>`).join('')}</div></div><div class="cols"><div><div class="set">
      <label for="sfx">${tr('Sounds')}</label><input type="range" id="sfx" min="0" max="1" step=".05" value="${save.sfx}"><label for="music">${tr('Music')}</label><input type="range" id="music" min="0" max="1" step=".05" value="${save.music}">${Net.on ? `<label for="voices">${tr('Friends’ voices')}</label><input type="range" id="voices" min="0" max="1" step=".05" value="${save.voices}">` : ''}
      <span>${tr('Screen shake')}</span><div>${this.seg('', 'shake', [[true, 'On'], [false, 'Off']])}</div></div>
      ${guest ? `<p class="note">${tr('The host picks the rules, boat and difficulty.')}</p>` : `<h3>${tr('Take turns rules')}</h3><div class="set"><span>${tr('Shift timer')}</span><div>${this.seg('', 'timed', [[true, 'On'], [false, 'Off']])}</div>
      <span>${tr('Seconds per shift')}</span><div>${this.seg('', 'shift', [10, 15, 20, 30, 45, 60].map(n => [n, n]), !save.timed)}</div>
      <span>${tr('Hearts')}</span><div>${this.seg('', 'lives', [[3, 'Three tries'], [1, 'One hit and out']])}</div></div>`}${!guest && G.paused && G.mode === 'turns' ? `<p class="note">${tr('Changes to these rules start with the next shift.')}</p>` : ''}</div>
      <div><div class="binds"><i></i>${Object.values(L).map(t => `<i>${tr(t)}</i>`).join('')}${(guest ? save.keys.slice(0, 1) : save.keys).map((k, i) => `<i><b>${guest ? tr('You') : tr('Player {n}', { n: i + 1 })}</b></i>${Object.keys(L).map(q => `<button class="btn small" data-b="${i}${q}" aria-label="${tr('Player {n} {what}: {key}. Change key', { n: i + 1, what: tr(L[q]), key: keyName(k[q]) })}">${keyName(k[q])}</button>`).join('')}`).join('')}</div>
      ${guest ? `<div class="set more"><span>${tr('Auto-switch traps')}</span><div>${this.autoButton(0)}</div></div>` : `<div class="set more">${this.levelSeg().replace('<div class="opt"><span>', '<span>').replace(/<\/div><\/div>$/, '</div>')}
      <span>${tr('Auto-switch traps')}</span><div class="seg multi">${save.slots.map((s, i) => `<button data-au="${i}" aria-pressed="${!!s.auto}" aria-label="${tr('Player {n}', { n: i + 1 })}">${i + 1}</button>`).join('')}</div></div>
      <p class="note">${tr('Pick the players whose gremlin should jump to the best trap by itself.')}${G.paused ? ' ' + tr('A new difficulty starts with the next game.') : ''}</p>`}</div></div>
      <div class="acts"><button class="btn go" id="back">${tr('Done')}</button><button class="btn" id="reset">${tr('Reset keys')}</button>${document.fullscreenEnabled ? `<button class="btn" id="full">${tr('Full screen')}</button>` : ''}</div></div>`);
    for (const id of ['sfx', 'music']) $('#' + id).addEventListener('input', e => { save[id] = +e.target.value; Sound.start(); Sound.volumes(); persist(); if (id === 'sfx') Sound.play('grab'); });
    if (Net.on) $('#voices').addEventListener('input', e => { save.voices = +e.target.value; persist(); Voice.volume(); });
    this.on('[data-b]', b => { const [i, q] = b.dataset.b; b.textContent = tr('Press…'); Input.capture = code => { if (code !== 'Escape') { for (const k of save.keys) for (const z in k) if (k[z] === code) k[z] = save.keys[i][q]; save.keys[i][q] = code; persist(); } this.settings(back, `[data-b="${i}${q}"]`); }; });
    this.on('[data-lang]', b => { save.lang = b.dataset.lang; persist(); applyLang(); this.settings(back, `[data-lang="${save.lang}"]`); });
    this.on('#reset', () => { save.keys = structuredClone(DEFAULT_KEYS); persist(); this.settings(back, '#reset'); }); this.on('#back', () => { Input.capture = null; back(); });
    this.on('#full', () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('#stage').requestFullscreen(); if (p) p.catch(() => {}); }); this.bindSeg(f => this.settings(back, f)); this.bindAuto(f => this.settings(back, f)); this.refocus(focus);
  },

  // ---------- online: finding each other ----------
  toast(text, ms = 3200) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); $('#stage').append(t); } t.textContent = text; t.className = 'on'; clearTimeout(this.tt); this.tt = setTimeout(() => t.className = '', ms); },
  online(msg = '') {
    if (G.mode !== 'demo') { G.startDemo(); Render.snapCamera(); }
    const code = this.typed ?? Net.joinCode();
    this.show('online', `<div class="wash"></div><div class="card"><h2>${tr('Play online')}</h2><p>${tr('Everyone plays on their own phone or computer, up to four together.')}</p>
      <label class="field" for="nick">${tr('Your name')}<input id="nick" maxlength="12" autocomplete="off" spellcheck="false" value="${cleanName(save.nick)}" placeholder="${tr(KINDS[save.slots[0].kind].name)}"></label>
      <div class="two"><form id="joinf"><h3>${tr('Join a friend')}</h3><label class="field" for="code">${tr('Game code')}<input id="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr" value="${cleanCode(code)}" placeholder="ABCDE"></label><button class="btn ${code ? 'go' : ''}" id="join">${tr('Join game')}</button></form>
      <div><h3>${tr('Start a game')}</h3><p>${tr('You get a link and a code to send to your friends.')}</p><button class="btn ${code ? '' : 'go'}" id="host" type="button">${tr('Host a game')}</button></div></div>
      <p class="msg" role="alert">${msg}</p><div class="acts"><button class="btn" id="back">${tr('Back')}</button></div></div>`);
    const name = () => { save.nick = cleanName($('#nick').value); persist(); }; $('#nick').addEventListener('input', name);
    $('#code').addEventListener('input', e => { this.typed = e.target.value = cleanCode(e.target.value.replace(/.*#join-/i, '')); });
    $('#joinf').addEventListener('submit', e => { e.preventDefault(); Sound.start(); Sound.play('ui'); name(); const c = cleanCode($('#code').value); if (c.length < 5) { this.online(tr('A game code has 5 letters or numbers.')); return $('#code').focus(); } this.connecting(tr('Joining {code}…', { code: c })); Net.ready = false;
      const go = left => Net.join(c).then(() => { this.typed = undefined; }, e => { if (e.message === 'nocode' && left) { const run = Net.run, p = $('#screen .slim p'); if (p) p.textContent = tr('Still looking. Your friend needs the game open on their screen.'); setTimeout(() => { if (run === Net.run && this.name === 'connecting') go(left - 1); }, 2000); } else this.failed(e); }); // the host may be in another app, sending the link
      go(1); });
    this.on('#host', () => { name(); this.connecting(tr('Opening your game…')); Net.open().then(() => { this.typed = undefined; this.netLobby(); }, e => this.failed(e)); });
    this.on('#back', () => { this.typed = undefined; if (location.hash.startsWith('#join-')) history.replaceState(null, '', location.href.split('#')[0]); this.title(); });
  },
  failed(e) { if (e.message !== 'cancelled') this.online(tr(Net.WHY[e.message] || Net.WHY.reach)); },
  connecting(text) {
    this.show('connecting', `<div class="wash"></div><div class="card slim"><h2>${text}</h2><p>${tr('This can take a few seconds.')}</p><div class="acts"><button class="btn" id="back">${tr('Cancel')}</button></div></div>`);
    this.on('#back', () => { Net.leave(); this.online(); });
  },
  reconnecting() {
    if (G.running) G.paused = true; Input.capture = null;
    this.show('reconnecting', `<div class="wash"></div><div class="card slim"><h2>${tr('Reconnecting…')}</h2><p>${tr('The link to the host dropped. Your place is being held.')}</p><div class="acts"><button class="btn" id="quit">${tr('Leave the game')}</button></div></div>`);
    this.on('#quit', () => this.netQuit());
  },
  netQuit() { Net.leave(); G.paused = false; G.running = false; this.title(); },

  // ---------- online: the shared crew list ----------
  netLobby(focus) {
    const at = document.activeElement; if (!focus && this.name === 'netlobby' && at && $('#screen').contains(at)) focus = at.id ? '#' + at.id : Object.entries(at.dataset).map(([a, v]) => `[data-${a}="${v}"]`).join(''); // someone else changed something: keep our place
    const host = Net.host, seats = Net.seats, mode = Net.mode, set = host ? save : Net.set || {}, me = s => s.owner === Net.me; if (G.mode !== 'demo') G.startDemo(); $('#banner').className = ''; const again = f => host ? (Net.share(), this.refocus(f)) : (Net.sendMe(), this.netLobby(f));
    if (!host) { const s = seats.find(me); if (s) { s.kind = save.slots[0].kind; s.ready = Net.ready; } }
    const filled = seats.filter(s => s.input !== 'off').length, friends = seats.some(s => s.input === 'net'), k = save.keys[0], pad = save.slots[0].input.startsWith('pad');
    const berth = (s, i) => {
      const own = me(s) && (host ? i === 0 : true), couch = host && me(s) && i > 0 && s.input !== 'bot', bot = s.input === 'bot', free = s.input === 'off', edit = own || couch || host && bot, keys = save.keys[host ? i : 0];
      return `<div class="berth ${free ? 'off' : ''}" style="--c:${PCOL[i].main}"><div class="port">${edit ? `<button class="btn small" data-c="${i}" data-d="-1" aria-label="${tr('Previous critter')}">‹</button>` : '<i></i>'}${edit ? this.face(i) : `<canvas width="260" height="260" data-p="${i}"></canvas>`}${edit ? `<button class="btn small" data-c="${i}" data-d="1" aria-label="${tr('Next critter')}">›</button>` : '<i></i>'}</div>
        <b>${free ? tr('Free berth') : nameOf(s)}${Voice.badge(s)}</b>${free ? tr('Open to a friend') : own ? tr('You') : s.owner === 'H' && !host && s.input !== 'bot' ? tr('The host') : tr(KINDS[s.kind].who)}
        ${own ? `<button class="btn small" data-own>${pad ? tr('Gamepad {n}', { n: +save.slots[0].input[3] + 1 }) : tr(this.touch ? 'Touch' : 'Keyboard')}</button>${this.touch && !pad ? `<div class="keys"><span>${tr('Use the buttons<br>on the screen')}</span></div>` : pad ? `<div class="keys"><span>${tr('Stick to move,<br>A to jump, B to act')}</span></div>` : `<div class="keys pickk">${this.keyOrder().map(([q, t]) => `<button data-key="${q}" aria-label="${tr(t)}: ${keyName(k[q])}. ${tr('Change key')}"><kbd>${this.cap === q ? '…' : keyName(k[q])}</kbd>${tr(t)}</button>`).join('')}</div>`}${mode === 'turns' ? this.autoButton(0) : ''}`
        : host && (free || bot || couch) ? `<button class="btn small" data-i="${i}">${tr(free ? 'Open' : bot ? 'Computer' : 'Keyboard')}</button><div class="keys">${couch ? this.keyOrder().map(([q, t]) => `<span><kbd>${keyName(keys[q])}</kbd>${tr(t)}</span>`).join('') : `<span>${tr(free ? 'A friend can join here,<br>or press Open to change' : 'Plays by itself')}</span>`}</div>${couch && mode === 'turns' ? this.autoButton(i) : ''}`
        : free ? '' : `<div class="keys"><span class="state ${s.ready || bot ? 'ok' : ''}">${tr(bot ? 'Computer' : s.ready ? 'Ready' : 'Getting ready')}</span></div>${host && s.input === 'net' ? `<button class="btn small" data-kick="${i}">${tr('Remove')}</button>` : ''}`}</div>`;
    };
    const facts = () => [tr(mode === 'turns' ? 'Take turns' : 'Scramble'), `${tr('Difficulty')}: ${tr(LEVELS[num(set.level, 0, 4) | 0].name)}`, set.boat < 0 ? tr('Surprise boat') : boatName(BOATS[num(set.boat, 0, BOATS.length - 1) | 0]), ...(set.mix ? [tr('Chore spots mixed up')] : []), tr('Chores: {n}', { n: num(mode === 'turns' ? set.chores : set.race, 0, 9) }), ...(mode === 'turns' ? [set.timed ? tr('{n}s shifts', { n: num(set.shift, 0, 99) }) : tr('No timer'), tr(set.lives === 1 ? 'One hit and out' : 'Three tries')] : [])];
    this.show('netlobby', `<div class="wash"></div><div class="panel"><div class="head"><button class="btn small" id="back">${tr('Leave')}</button><h2>${tr(host ? 'Your game' : 'You’re aboard')}</h2>${host ? '' : `<p>${tr(Net.playing ? 'A game is under way. You’re in the next one.' : 'The host starts the game.')}</p>`}</div>
      ${host ? `<div class="invite"><div>${tr('Game code')}<b dir="ltr">${Net.code}</b></div><button class="btn go" id="copy">${tr('Copy link')}</button>${navigator.share ? `<button class="btn" id="send">${tr('Send link')}</button>` : ''}<p>${tr(location.protocol === 'file:' ? 'Put the game on a website first, so the link opens for your friends.' : 'Send your friend the link, or the code to type under Play online.')}</p></div>` : ''}
      <div class="berths">${seats.map(berth).join('')}</div>
      <div class="opts">${host ? `<div class="opt"><span>${tr('Game')}</span><div class="seg">${[['turns', 'Take turns'], ['scramble', 'Scramble']].map(([v, t]) => `<button data-mode="${v}" aria-pressed="${mode === v}">${tr(t)}</button>`).join('')}</div></div>${this.levelSeg()}${this.boatPick()}${mode === 'turns' ? this.seg('Chores to finish', 'chores', [[3, '3'], [5, '5'], [7, '7']]) : this.seg('Chores to finish', 'race', [[4, '4'], [6, '6'], [9, '9']])}<button class="btn go" id="start" ${filled < 2 ? 'disabled' : ''}>${tr(filled < 2 ? 'Waiting for a friend' : 'Dive!')}</button>`
      : `<ul class="facts">${facts().map(f => `<li>${f}</li>`).join('')}</ul><button class="btn ${Net.ready ? '' : 'go'}" id="ready" aria-pressed="${!!Net.ready}">${tr(Net.ready ? 'Ready ✓' : 'I’m ready')}</button>`}</div></div>`);
    this.on('#back', () => this.netQuit()); this.on('#start', () => this.play(mode, save.boat));
    this.on('#ready', () => { Net.ready = !Net.ready; again('#ready'); });
    this.on('#copy', b => { const done = ok => { if (ok) b.textContent = tr('Copied'); else this.showLink(); }; try { navigator.clipboard.writeText(Net.link()).then(() => done(true), () => done(false)); } catch (e) { done(false); } });
    this.on('#send', () => navigator.share({ title: 'Chore Overboard', text: tr('Join my game! Code: {code}', { code: Net.code }), url: Net.link() }).catch(() => {}));
    this.on('[data-mode]', b => { Net.mode = b.dataset.mode; again(`[data-mode="${b.dataset.mode}"]`); });
    this.on('[data-kick]', b => Net.kick(+b.dataset.kick));
    this.on('[data-c]', b => { const i = +b.dataset.c; save.slots[host ? i : 0].kind = seats[i].kind = (seats[i].kind + +b.dataset.d + KINDS.length) % KINDS.length; persist(); again(`[data-c="${i}"][data-d="${b.dataset.d}"]`); });
    this.on('[data-pick]', b => { const i = +b.dataset.pick, who = seats[i].owner; this.zoo(seats[i].kind, i, k => { const j = host ? i : Net.seats.findIndex(me); if (k !== undefined && j >= 0 && Net.seats[j].owner === who) { save.slots[host ? j : 0].kind = Net.seats[j].kind = k; persist(); } if (host) Net.share(); else Net.sendMe(); this.netLobby(`[data-pick="${j}"]`); }); });
    this.on('[data-i]', b => { const i = +b.dataset.i, s = seats[i], next = { off: 'bot', bot: 'keys' }[s.input] || 'off'; Object.assign(s, { input: next, owner: next === 'off' ? '' : 'H', kind: save.slots[i].kind, name: '', ready: false }); if (next === 'bot') s.owner = ''; again(`[data-i="${i}"]`); });
    this.on('[data-own]', () => { const o = ['keys', ...Input.pads.map((_, n) => 'pad' + n)], s = save.slots[0]; s.input = o[(o.indexOf(s.input) + 1) % o.length]; persist(); this.netLobby('[data-own]'); });
    this.on('[data-key]', b => { const q = b.dataset.key; this.cap = q; b.querySelector('kbd').textContent = '…'; this.toast(tr('Press a key')); Input.capture = code => { this.cap = null; $('#toast').className = ''; if (code !== 'Escape') { for (const z in k) if (k[z] === code) k[z] = k[q]; k[q] = code; persist(); } if (this.name === 'netlobby') this.netLobby(`[data-key="${q}"]`); }; });
    this.bindSeg(f => again(f)); this.bindAuto(f => this.netLobby(f)); this.refocus(focus);
  },
  showLink() { const p = $('#screen .invite p'); if (p) { p.innerHTML = `<input readonly dir="ltr" aria-label="${tr('Copy link')}">`; const i = p.firstChild; i.value = Net.link(); i.focus(); i.select(); } },

  // ---------- online: during and after a game ----------
  netPause(by) {
    const host = Net.host; this.show('pause', `<div class="wash"></div><div class="card slim"><h2>${tr('Paused')}</h2><p>${by ? tr('{who} paused the game.', { who: by }) : tr('The game is paused for everyone.')}</p><div class="modes"><button class="btn go" id="res">${tr('Keep going')}</button><button class="btn" id="set">${tr('Settings')}</button>${host ? `<button class="btn" id="crew">${tr('Back to the crew list')}</button>` : ''}<button class="btn" id="quit">${tr(host ? 'Close the game' : 'Leave the game')}</button></div></div>`);
    this.on('#res', () => this.resume()); this.on('#set', () => this.settings(() => { this.netPause(by); })); this.on('#crew', () => this.toCrew()); this.on('#quit', () => this.netQuit());
  },
  toCrew() { Net.playing = false; Net.cast = null; G.paused = false; G.running = false; Net.seats.forEach(s => { if (s.input === 'net') s.ready = false; }); Net.gone = {}; this.netLobby(); Net.share(); },
  netResults() {
    const mine = Net.mine(G.rank[0].slot); Net.ready = false;
    this.showResults(mine && !G.rank.slice(1).some(c => Net.mine(c.slot)) ? tr('You win!') : tr('{who} wins!', { who: nameOf(G.rank[0]) }), this.ranking() + (Net.host ? '' : `<p class="note">${tr('Waiting for the host to start again.')}</p>`), Net.host ? `<button class="btn go" id="again">${tr('Play again')}</button><button class="btn" id="crew">${tr('Back to the crew list')}</button>` : `<button class="btn" id="quit">${tr('Leave the game')}</button>`);
    this.on('#again', () => { Net.cast = null; if (Net.seats.filter(s => s.input !== 'off').length < 2) return this.toCrew(); this.play(...this.last); }); this.on('#crew', () => this.toCrew()); this.on('#quit', () => this.netQuit());
  },

  // ---------- playing ----------
  play(mode, boat, from) { Sound.start(); this.last = [mode, boat]; G.begin(mode, boat, from); this.show('', ''); if (mode !== 'practice') this.toast(`${boatName(G.boat)}. ${tr(G.boat.note)}`, 4200); document.activeElement && document.activeElement.blur(); $('#stage').classList.toggle('touching', this.touch); if (mode === 'scramble') this.banner(tr('Scramble!'), tr('First to finish {n} chores wins', { n: G.list.length }), 0, 1700); if (mode === 'trial') this.banner(tr('Get set'), tr('Five chores against the clock'), 0, 1700); },
  pause(by) { // by: the friend who paused, online
    if (!G.running || G.paused) return; G.paused = true; if (Net.live && !by) Net.tell({ t: 'pause', on: 1, by: save.nick });
    if (Net.live) return this.netPause(by);
    this.show('pause', `<div class="wash"></div><div class="card" style="width:min(400px,calc(100cqw - 24px))"><h2>${tr('Paused')}</h2><div class="modes"><button class="btn go" id="res">${tr('Keep going')}</button><button class="btn" id="again">${tr('Start over')}</button><button class="btn" id="set">${tr('Settings')}</button><button class="btn" id="quit">${tr('Leave the boat')}</button></div></div>`);
    this.on('#res', () => this.resume()); this.on('#again', () => this.play(...this.last)); this.on('#set', () => this.settings(() => { G.paused = false; this.pause(); })); this.on('#quit', () => { G.paused = false; this.title(); });
  },
  resume(told) { if (!G.paused || Net.live && !Net.host && !Net.links.length) return; if (Net.live && !told) Net.tell({ t: 'pause', on: 0 }); G.paused = false; Input.capture = null; Input.clear(); this.show('', ''); if (document.activeElement) document.activeElement.blur(); },
  autoPause() { if (G.running && !G.paused) this.pause(); },
  banner(big, small, slot, ms = 1600) { const b = $('#banner'); b.style.setProperty('--c', PCOL[slot].main); b.innerHTML = `<b>${big}</b><span>${small}</span>`; b.className = ''; void b.offsetWidth; b.className = 'on'; clearTimeout(this.bt); this.bt = setTimeout(() => b.className = 'off', ms); },

  buildHud() {
    const h = $('#hud'); if (G.mode === 'demo') return; h.hidden = false;
    h.innerHTML = `<div class="top"><button class="btn sq" id="pz" aria-label="${tr('Pause')}">II</button>${Net.live ? Voice.button('sq') : ''}${G.mode !== 'practice' ? '<div class="clock"></div>' : ''}<div class="hearts"></div>${Net.live ? '<div class="ping"></div>' : ''}</div>${G.mode === 'practice' ? '<div class="lesson"></div>' : '<div class="list"><button type="button" aria-expanded="true"><b></b><em dir="ltr"></em><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.5 8 10.5 13 5.5"/></svg></button><ul></ul></div>'}<div class="crew"></div>`;
    $('#pz').addEventListener('click', () => this.pause()); this.clockEl = h.querySelector('.clock'); this.dirty = true; this.clockText = ''; this.pingEl = h.querySelector('.ping'); this.pingAt = 0; if (Net.live) Voice.paint();
    const t = h.querySelector('.list button'); if (!t) return; this.fold();
    // A tap by a second finger never becomes a click, so a player holding a move button needs pointerdown.
    let pressed = false; const flip = () => { save.fold = !save.fold; persist(); this.fold(); t.blur(); };
    t.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); pressed = true; flip(); });
    t.addEventListener('click', e => { t.blur(); if (e.detail && pressed) { pressed = false; return; } flip(); });
  },
  fold() { const l = $('#hud .list'); if (!l) return; l.classList.toggle('shut', !!save.fold); l.firstElementChild.setAttribute('aria-expanded', !save.fold); },
  hud() {
    if (!G.running) return;
    if (this.clockEl) { const v = G.mode === 'turns' && G.timed ? tr('{n}s', { n: Math.ceil(G.clock) }) : fmt(G.clock + (G.mode === 'trial' ? G.penalty : 0)); if (v !== this.clockText) { this.clockEl.textContent = this.clockText = v; this.clockEl.classList.toggle('low', G.mode === 'turns' && G.timed && G.clock < 8); } }
    if (this.pingEl && performance.now() > this.pingAt) { this.pingAt = performance.now() + 1000; const ms = Math.round(Math.max(0, ...Net.links.map(l => l.rtt))), n = ms < 90 ? 'Good' : ms < 180 ? 'Fair' : 'Slow'; this.pingEl.className = 'ping ' + n.toLowerCase(); this.pingEl.textContent = Net.links.length ? tr(n + ' link, {n} ms', { n: ms }) : ''; }
    const me = G.mode === 'turns' ? G.sailor : G.watched()[0] || G.crew[0], sig = me && (me.carry + '|' + me.done.size + '|' + me.hearts); if (sig !== this.sig) { this.sig = sig; this.dirty = true; }
    if (!this.dirty) return; this.dirty = false; const h = $('#hud');
    if (G.mode === 'practice') { const L = Lessons.list[Math.min(G.lesson, Lessons.list.length - 1)], el = h.querySelector('.lesson'), k = save.slots[0].input.startsWith('pad') ? { l: tr('left'), r: tr('right'), a: 'B', j: 'A' } : this.touch ? { l: '◀', r: '▶', a: tr('Act'), j: tr('Jump') } : Object.fromEntries(Object.entries(save.keys[0]).map(([q, c]) => [q, keyName(c)])); const ok = Lessons.cool > 0; el.className = 'lesson' + (ok ? ' ok' : ''); el.innerHTML = ok ? `<b>${tr('Nice one!')}</b>` : tr(L.text, Object.fromEntries(Object.entries(k).map(([q, n]) => [q, `<b>${n}</b>`]))); return; }
    h.querySelector('.hearts').innerHTML = G.mode === 'turns' ? Array.from({ length: G.maxHearts }, (_, i) => HEART(i < me.hearts)).join('') : '';
    const solo = G.mode !== 'scramble' || G.watched().filter(c => !c.bot).length === 1;
    h.querySelector('.list b').innerHTML = G.mode === 'turns' ? tr('{who}’s chores', { who: nameOf(me) }) : tr('Chores');
    h.querySelector('.list em').textContent = solo ? `${me.done.size}/${G.list.length}` : '';
    h.querySelector('.list ul').innerHTML = `${G.list.map(id => `<li class="${solo && me.done.has(id) ? 'ok' : solo && me.carry === id ? 'now' : ''}">${tr(CHORES[id].name)}</li>`).join('')}`;
    if (G.mode !== 'trial') {
      h.querySelector('.crew').innerHTML = G.crew.map(c => `<div class="tag ${G.mode === 'turns' && c === me ? 'up' : ''}" style="--c:${PCOL[c.slot].main}"><canvas width="88" height="88" data-p="${c.slot}"></canvas><span><b>${nameOf(c)}${Net.live ? Voice.badge(Net.cast[c.slot]) : ''}</b>${G.mode === 'turns' ? `<span>${c === me ? tr('On shift') : c.bonus ? tr('Haunting, +{n}s saved', { n: c.bonus }) : tr('Haunting')}</span>` : ''}<div class="pips">${G.list.map((_, i) => `<i class="${i < c.done.size ? 'on' : ''}"></i>`).join('')}</div></span></div>`).join('');
      if (Net.live) Voice.paint(); h.querySelectorAll('canvas').forEach((cv, i) => this.portrait(cv, G.crew[i].kind, PCOL[G.crew[i].slot].main));
    }
  },
  humans() { return G.crew.filter(c => !c.bot).length; },
  results() {
    if (Net.live) return this.netResults(); const again = () => this.play(...this.last); let body, title;
    if (G.mode === 'practice') { title = tr('You’re ready to dive'); body = `<p>${tr('That’s everything: run, slide, ride the tubes, do chores, and make a nuisance of yourself.')}</p>`; }
    else if (G.mode === 'trial') { const { t, record, old } = G.result, m = G.medals(G.level, G.boatIdx).find(m => t < m[1]); title = tr(m ? `${m[0]} medal!` : 'All done'); body = `<div class="big">${fmt(t)}</div><p>${record ? (old ? tr('That’s your best at this difficulty, beating {t}.', { t: fmt(old) }) : tr('That’s your best at this difficulty.')) : tr('Your best is still {t}.', { t: fmt(old) })} ${G.penalty ? tr('Bumps cost you {n} seconds.', { n: G.penalty }) : tr('Not a single bump!')}</p>`; }
    else { title = tr('{who} wins!', { who: nameOf(G.rank[0]) }); body = this.ranking(); }
    this.showResults(title, body, `<button class="btn go" id="again">${tr(G.mode === 'practice' ? 'Take turns' : 'Play again')}</button><button class="btn" id="menu">${tr('Main menu')}</button>`);
    this.on('#again', G.mode === 'practice' ? () => this.lobby('turns') : again); this.on('#menu', () => this.title());
  },
  ranking: () => `<div class="rank">${G.rank.map(c => `<div style="--c:${PCOL[c.slot].main}"><canvas width="112" height="112"></canvas><span><b>${nameOf(c)}</b>${tr('Hits on rivals: {a}. Bumped: {b}.', { a: c.landed, b: c.taken })}</span><em>${tr('{a} of {b}', { a: c.done.size, b: G.list.length })}<br>${G.mode === 'turns' ? fmt(c.used) : c.time ? fmt(c.time) : ''}</em></div>`).join('')}</div>`,
  showResults(title, body, acts) {
    this.show('results', `<div class="wash"></div><div class="card"><h2>${title}</h2>${body}<div class="acts">${acts}</div></div>`);
    document.querySelectorAll('#screen canvas').forEach((cv, i) => this.portrait(cv, G.rank[i].kind, PCOL[G.rank[i].slot].main));
  },

  // ---------- menu control by keys and gamepad ----------
  move(dx, dy) {
    const all = [...document.querySelectorAll('#screen button:not([disabled]),#screen input:not([readonly])')], cur = document.activeElement; if (!all.length) return; if (!all.includes(cur)) return all[0].focus();
    const a = cur.getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2; let best = null, bs = 1e9;
    for (const e of all) if (e !== cur) { const r = e.getBoundingClientRect(), x = r.x + r.width / 2 - ax, y = r.y + r.height / 2 - ay, f = dx ? x * dx : y * dy, s = dx ? Math.abs(y) : Math.max(0, Math.abs(x) - (r.width + a.width) / 4); if (f > 6 && f + s * 2.4 < bs) { bs = f + s * 2.4; best = e; } }
    if (best) best.focus();
  },
  onKey(e) {
    if (e.code === 'Escape' || e.code === 'KeyP' && G.running) { if (this.name === 'pause') this.resume(); else if (G.running && !G.paused) this.pause(); else { const b = $('#screen #back'); if (b) b.click(); } return; }
    if (e.code === 'KeyM' && !e.repeat && Net.on && !Input.capture && e.target.tagName !== 'INPUT' && !save.keys.some(k => Object.values(k).includes('KeyM'))) return Voice.toggle();
    if (!this.name || /^(text|)$/.test(e.target.type || 'x') && e.target.tagName === 'INPUT') return; const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (m && !(e.target.type === 'range' && m[0])) { e.preventDefault(); this.move(...m); }
  },
  padMenu() {
    const p = Input.pads, was = this.pw || [];
    p.forEach((q, i) => { const w = was[i] || {}; if (q.start && !w.start) this.name === 'pause' ? this.resume() : this.pause(); if (this.name) { if (q.l && !w.l) this.move(-1, 0); if (q.r && !w.r) this.move(1, 0); if (q.u && !w.u) this.move(0, -1); if (q.d && !w.d) this.move(0, 1); if (q.ok && !w.ok && document.activeElement.click) document.activeElement.click(); if (q.back && !w.back) { const b = $('#screen #back'); if (b) b.click(); } } });
    this.pw = p;
  },
  initTouch() {
    addEventListener('pointerdown', e => { Sound.start(); if (e.pointerType === 'touch' && !this.touch) { this.touch = true; $('#stage').classList.toggle('touching', true); $('#touch').hidden = !(G.running && !G.paused); } }, true);
    addEventListener('keydown', () => Sound.start(), { once: true });
    document.querySelectorAll('#touch button').forEach(b => { const q = b.dataset.t, set = v => { Input.touch[q] = v; if (v) Input.touchTap[q] = 1; b.classList.toggle('on', !!v); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); set(1); }); // thumbs can slide between left and right
      for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => set(0));
      b.addEventListener('pointerenter', e => { if (e.buttons) set(1); }); b.addEventListener('gotpointercapture', e => b.releasePointerCapture(e.pointerId)); });
    document.addEventListener('contextmenu', e => { if (e.target.closest('#touch')) e.preventDefault(); });
  },
};

// ---------- main loop: physics at a steady 120 steps a second, drawing at whatever the screen does ----------
const STEP = 1 / 120; let acc = 0, last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000 || 0, .1); last = now; Input.poll(); UI.padMenu();
  if (!G.paused && G.state !== 'finished') { acc += dt; let n = 0; while (acc >= STEP && n++ < 14) { G.step(STEP); Input.consume(); acc -= STEP; } if (n >= 14) acc = 0; }
  if (UI.name && UI.name !== 'pause') Input.consume();
  if (UI.name) document.querySelectorAll('#screen canvas[data-show]').forEach(c => UI.portrait(c, +c.dataset.show, PCOL[+c.dataset.col].main));
  if (UI.name === 'netlobby') document.querySelectorAll('#screen canvas').forEach(c => { const i = +c.dataset.p; UI.portrait(c, Net.seats[i].kind, PCOL[i].main); });
  if (UI.name === 'lobby') document.querySelectorAll('#screen canvas').forEach(c => { const i = +c.dataset.p; UI.portrait(c, save.slots[i].kind, PCOL[i].main); });
  Render.frame(clamp(acc / STEP, 0, 1), dt, now / 1000); UI.hud();
}
Input.init(); UI.initTouch(); G.startDemo(); Render.init($('#game')); applyLang(); if (Net.joinCode() && !Net.blocked) UI.online(); else UI.title(); requestAnimationFrame(frame);
addEventListener('hashchange', () => { if (Net.joinCode() && !Net.on && !Net.blocked && !G.running) { UI.typed = undefined; UI.online(); } });
