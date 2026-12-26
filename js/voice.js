'use strict';
// ---------- talking to each other in online games ----------
// Every pair of devices has its own voice line, apart from the game's, so talking never delays the controls.
// The lines are set up with small messages over the game connection (the host passes them on between friends).
// The microphone is off until its owner turns it on, and is released again as soon as they turn it off.
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="2.6" width="6.8" height="11.8" rx="3.4" fill="currentColor"/><path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8v3.6M8.4 21.4h7.2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path class="cut" d="M4 3.4 20.4 20.6" stroke="#e8593c" stroke-width="3.2" stroke-linecap="round"/></svg>';
const Voice = {
  on: false, busy: false, stream: null, lines: new Map(), mics: {}, known: new Set(), count: 0,
  first: (a, b) => a === 'H' || b !== 'H' && +a.slice(1) < +b.slice(1), // of two devices, which one opens the line
  others: () => [...new Set(Net.seats.map(s => s.owner))].filter(o => o && o !== Net.me),
  track() { return this.on && this.stream ? this.stream.getAudioTracks()[0] : null; },
  send(m) { if (Net.host && m.to) { const L = Net.links.find(l => l.id === m.to); if (L) Net.post(L, { ...m, from: 'H' }); } else Net.tell(Net.host ? { ...m, from: 'H' } : m); },

  // ---------- my microphone ----------
  async toggle() {
    if (this.busy || !Net.on) return; if (this.on) { this.off(); UI.toast(tr('Your microphone is off.')); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return UI.toast(tr('This browser can’t use a microphone here.'), 5000);
    this.busy = true; const run = Net.run; let s;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { UI.toast(tr(e.name === 'NotFoundError' ? 'No microphone found.' : e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'The microphone is blocked. Allow it for this page in your browser’s settings.' : 'The microphone could not start. Another app may be using it.'), 6000); return; }
    finally { this.busy = false; }
    if (!Net.on || run !== Net.run) return s.getTracks().forEach(t => t.stop()); // left while the browser was asking
    this.stream = s; this.on = true; s.getAudioTracks()[0].onended = () => { if (this.stream === s) this.off(); }; // unplugged
    try { Sound.start(); this.src = Sound.ctx.createMediaStreamSource(s); this.meter = Sound.ctx.createAnalyser(); this.meter.fftSize = 512; this.src.connect(this.meter); } catch (e) { this.meter = null; }
    this.send({ t: 'mic', on: 1 }); this.others().forEach(id => this.connect(id)); this.paint(); UI.toast(tr('Your microphone is on. Everyone in the game can hear you.'));
  },
  off(quiet) {
    if (this.stream) this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); }); if (this.src) this.src.disconnect(); this.src = this.meter = this.stream = null;
    const was = this.on; this.on = false; for (const P of this.lines.values()) if (P.sender) P.sender.replaceTrack(null).catch(() => {});
    if (was && !quiet) this.send({ t: 'mic', on: 0 }); this.paint();
  },

  // ---------- lines ----------
  connect(id) { // make sure our voice can reach them
    const P = this.lines.get(id); if (P && P.sender) return P.sender.replaceTrack(this.track()).catch(() => {});
    if (this.first(Net.me, id)) this.offer(id); else this.send({ t: 'rtc', to: id, k: 'want' });
  },
  make(id, n) {
    this.close(id); const pc = new RTCPeerConnection(NET.peer.config || {}), P = { id, n, pc, at: performance.now(), ice: [], ready: false }; this.lines.set(id, P);
    pc.onicecandidate = e => { if (e.candidate && this.lines.get(id) === P) this.send({ t: 'rtc', to: id, k: 'ice', n, d: JSON.stringify(e.candidate) }); };
    pc.ontrack = e => { P.recv = e.receiver; const a = P.audio = new Audio(); a.autoplay = true; a.playsInline = true; a.srcObject = new MediaStream([e.track]); this.loud(P); this.play(P); };
    pc.onconnectionstatechange = () => { if (this.lines.get(id) !== P) return; if (pc.connectionState === 'connected') this.fails = 0; if (pc.connectionState === 'failed') { this.close(id); if ((this.fails = (this.fails || 0) + 1) < 5) setTimeout(() => { if (Net.on && !this.lines.has(id) && this.others().includes(id) && (this.on || this.mics[id])) this.connect(id); }, 1500); } };
    return P;
  },
  async offer(id) {
    const P = this.make(id, ++this.count), tr = P.pc.addTransceiver('audio', { direction: 'sendrecv' }); P.sender = tr.sender;
    try { await P.sender.replaceTrack(this.track()); await P.pc.setLocalDescription(await P.pc.createOffer()); if (this.lines.get(id) === P) this.send({ t: 'rtc', to: id, k: 'offer', n: P.n, d: P.pc.localDescription.sdp }); } catch (e) { if (this.lines.get(id) === P) this.close(id); }
  },
  async got(m) { // from another device. m.from is stamped by the host, so nobody can speak as somebody else
    const id = m.from; if (!/^(H|G\d+)$/.test(id) || id === Net.me) return;
    if (m.t === 'mic') { this.mics[id] = !!m.on; this.paint(); return; }
    if (!this.others().includes(id) || m.d !== undefined && (typeof m.d !== 'string' || m.d.length > 20000)) return; let P = this.lines.get(id);
    try {
      if (m.k === 'want') { if (this.first(Net.me, id) && !(P && performance.now() - P.at < 3000)) await this.offer(id); }
      else if (m.k === 'offer' && !this.first(Net.me, id)) {
        P = this.make(id, m.n); await P.pc.setRemoteDescription({ type: 'offer', sdp: m.d }); const tr = P.pc.getTransceivers()[0]; if (!tr) return this.close(id); tr.direction = 'sendrecv'; P.sender = tr.sender; await P.sender.replaceTrack(this.track());
        await this.settled(P); await P.pc.setLocalDescription(await P.pc.createAnswer()); if (this.lines.get(id) === P) this.send({ t: 'rtc', to: id, k: 'answer', n: P.n, d: P.pc.localDescription.sdp });
      } else if (m.k === 'answer' && P && P.n === m.n) { await P.pc.setRemoteDescription({ type: 'answer', sdp: m.d }); await this.settled(P); }
      else if (m.k === 'ice' && P && P.n === m.n) { const c = JSON.parse(m.d); if (P.ready) await P.pc.addIceCandidate(c); else if (P.ice.length < 60) P.ice.push(c); }
    } catch (e) { /* a line that never connects is tried again */ }
  },
  async settled(P) { P.ready = true; for (const c of P.ice.splice(0)) await P.pc.addIceCandidate(c).catch(() => {}); },
  close(id) { const P = this.lines.get(id); if (!P) return; this.lines.delete(id); P.pc.onicecandidate = P.pc.ontrack = P.pc.onconnectionstatechange = null; P.pc.close(); if (P.audio) { P.audio.pause(); P.audio.srcObject = null; } },
  play(P) { if (P.audio) P.audio.play().catch(() => { this.held = true; }); }, // some browsers wait for a tap first
  loud(P) { if (P.audio) { P.audio.volume = save.voices; P.audio.muted = save.voices === 0; } },
  volume() { for (const P of this.lines.values()) this.loud(P); },

  // ---------- people coming and going ----------
  sync() {
    if (!Net.on) return; const now = this.others(); for (const id of [...this.known]) if (!now.includes(id)) { this.known.delete(id); delete this.mics[id]; this.close(id); }
    for (const id of now) if (!this.known.has(id)) { this.known.add(id); if (this.on) { this.send({ t: 'mic', on: 1, to: id }); this.connect(id); } } this.paint();
  },
  reset() { for (const id of [...this.lines.keys()]) this.close(id); this.known.clear(); this.mics = {}; }, // we have a new name in the room
  stop() { this.off(true); this.reset(); },

  // ---------- on the screen ----------
  button: cls => `<button class="btn micb ${cls || ''}" data-mic-btn type="button"></button>`,
  badge: s => Net.on && s && s.owner && !['bot', 'off'].includes(s.input) ? `<i class="mb" data-mic="${s.owner}" hidden>${MIC}</i>` : '',
  paint() {
    for (const b of document.querySelectorAll('[data-mic-btn]')) { if (!b.firstChild) b.innerHTML = MIC; b.setAttribute('aria-pressed', this.on); b.setAttribute('aria-label', tr(this.on ? 'Microphone is on. Turn it off' : 'Microphone is off. Turn it on')); b.title = tr(this.on ? 'Microphone on' : 'Microphone off'); }
    for (const b of document.querySelectorAll('[data-mic]')) b.hidden = !(b.dataset.mic === Net.me ? this.on : this.mics[b.dataset.mic]);
  },
  levels() { // light up whoever is talking
    if (!Net.on || !this.on && !Object.values(this.mics).some(Boolean)) return; const talk = {};
    if (this.meter) { const d = this.buf || (this.buf = new Uint8Array(512)); this.meter.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); talk[Net.me] = m > 7; }
    for (const [id, P] of this.lines) if (P.recv && this.mics[id] && P.recv.getSynchronizationSources) { const s = P.recv.getSynchronizationSources()[0]; talk[id] = !!s && s.audioLevel > .02; }
    for (const b of document.querySelectorAll('[data-mic]')) b.classList.toggle('talk', !!talk[b.dataset.mic]); for (const b of document.querySelectorAll('[data-mic-btn]')) b.classList.toggle('talk', !!talk[Net.me]);
  },
};
setInterval(() => Voice.levels(), 120);
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-mic-btn]')) { Voice.toggle(); if (G.running && !G.paused) document.activeElement.blur(); } }); // so the jump key does not press it again
addEventListener('pointerdown', () => { if (Voice.held) { Voice.held = false; for (const P of Voice.lines.values()) Voice.play(P); } });
