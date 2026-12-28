/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Everything here is synthesised while you play. The piece is original: 74 bpm, half-time, G minor,
// four bars of harmony and five parts, one for each place that has its time back.
const mtof = m => 440 * 2 ** ((m - 69) / 12);
const BPM = 74, S16 = 60 / BPM / 4;
const CH = [ // bass, voicing, arpeggio pool
  { b: 31, v: [58, 62, 65, 69], a: [70, 74, 77, 81, 74, 69] }, { b: 27, v: [58, 62, 67, 70], a: [70, 74, 79, 82, 74, 67] },
  { b: 26, v: [58, 60, 65, 70], a: [72, 77, 82, 77, 70, 65] }, { b: 29, v: [57, 60, 62, 67], a: [72, 74, 79, 74, 69, 67] },
];
const LEAD = [[0, 74, 6], [6, 77, 4], [10, 79, 5], [16, 82, 7], [24, 81, 3], [27, 79, 5], [32, 77, 9], [42, 74, 5], [48, 72, 6], [54, 74, 9]];

export class Audio {
  constructor(opts) { this.o = opts; this.on = false; this.part = [0, 0, 0, 0, 0]; this.next = 0; this.step = 0; }
  start() {
    if (this.on) { this.c.resume?.(); return; } const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.on = true;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.release.value = .22; this.out = c.createGain(); this.out.gain.value = 1; this.out.connect(comp); comp.connect(c.destination);
    this.nz = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); { const d = this.nz.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; } }
    const ir = c.createBuffer(2, c.sampleRate * 3.2, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; lp += ((Math.random() * 2 - 1) - lp) * (.55 - .42 * t); d[i] = lp * (1 - t) ** 3.2 * (i < 900 ? i / 900 : 1); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .9; this.rev.connect(rg); rg.connect(this.out);
    this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.out); this.mus.connect(this.out); const ms = c.createGain(); ms.gain.value = .35; this.mus.connect(ms); ms.connect(this.rev); this.sfxRev = c.createGain(); this.sfxRev.gain.value = .3; this.sfxRev.connect(this.rev); this.sfx.connect(this.sfxRev); this.vol();
    this.pg = this.part.map(() => { const g = c.createGain(); g.gain.value = 0; g.connect(this.mus); return g; });
    const loop = (type, f, q, dest, g0 = 0, rate = 1) => { const s = c.createBufferSource(); s.buffer = this.nz; s.loop = true; s.playbackRate.value = rate; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = g0; s.connect(b); b.connect(g); g.connect(dest); s.start(0, Math.random() * 3); return { g: g.gain, b }; };
    this.rain = loop('highpass', 2600, .3, this.sfx); this.rainLo = loop('bandpass', 700, .5, this.sfx, 0, .8); this.wash = loop('lowpass', 420, .4, this.sfx, 0, .6);
    const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .11; lg.gain.value = 170; lf.connect(lg); lg.connect(this.wash.b.frequency); lf.start();
    // the held sound: one glass partial, a beat frequency, and almost nothing else
    this.held = c.createGain(); this.held.gain.value = 0; this.held.connect(this.out); this.held.connect(this.rev); for (const [f, g] of [[1174.66, .010], [1176.1, .009], [1762.4, .004], [58.3, .055], [87.4, .018]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f; q.gain.value = g; o.connect(q); q.connect(this.held); o.start(); }
    this.next = c.currentTime + .1;
  }
  vol() { if (!this.on) return; const t = this.c.currentTime; this.mus.gain.setTargetAtTime(this.o.music * .8, t, .1); this.sfx.gain.setTargetAtTime(this.o.sfx, t, .1); }
  cut() { if (this.on) { const g = this.out.gain, t = this.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .02); g.setValueAtTime(0, t + 1.1); g.linearRampToValueAtTime(1, t + 3); } }
  /** near: 0..1 how alive the player's surroundings are. parts: target level for each voice. */
  scene(near, parts, seaNear) { if (!this.on) return; const t = this.c.currentTime, s = (p, v, k = .5) => p.setTargetAtTime(v, t, k); s(this.rain.g, .050 * near); s(this.rainLo.g, .055 * near); s(this.wash.g, .30 * near * seaNear); s(this.held.gain, .85 * (1 - near) ** 1.5, .8); parts.forEach((v, i) => { this.part[i] = v; s(this.pg[i].gain, v, .9); }); }
  env(g, t, a, p, d, s = 0, r = 0) { g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(p, t + a); g.exponentialRampToValueAtTime(Math.max(s * p, .0001), t + a + d); if (r) g.exponentialRampToValueAtTime(.0001, t + a + d + r); }
  osc(type, f, t, dur, dest, a, p, d, o = {}) { const c = this.c, x = c.createOscillator(), g = c.createGain(); x.type = type; x.frequency.setValueAtTime(f, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + (o.gl || dur)); if (o.det) x.detune.value = o.det; this.env(g.gain, t, a, p, d); let n = x; if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(o.lp, t); if (o.lpTo) b.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); b.Q.value = o.q || .7; n.connect(b); n = b; } n.connect(g); g.connect(dest); x.start(t); x.stop(t + dur + .05); return x; }
  noise(t, dur, dest, type, f, q, p, a = .002, o = {}) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nz; b.type = type; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = q; this.env(g.gain, t, a, p, dur - a); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * 3.5); s.stop(t + dur + .05); }
  bell(f, t, dest, p = .1, d = 1.4, r = 3.51) { const c = this.c, x = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); x.frequency.value = f; m.frequency.value = f * r; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + d * .5); m.connect(mg); mg.connect(x.frequency); this.env(g.gain, t, .003, p, d); x.connect(g); g.connect(dest); x.start(t); m.start(t); x.stop(t + d + .1); m.stop(t + d + .1); }
  tick() { if (!this.on || this.c.state !== 'running') return; const c = this.c; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; while (this.next < c.currentTime + .16) { this.play(this.step, this.next); this.next += S16; this.step = (this.step + 1) % 128; } }
  play(s, t0) { const P = this.part, G = this.pg, bar = (s >> 4) & 3, i = s & 15, ch = CH[bar], sw = (i & 1) ? S16 * .16 : 0, t = t0 + sw, hi = s >= 64; if (!P.some(v => v > .01)) return;
    if (P[0] > .01) { // lantern keys: tape-worn, slightly late
      const at = [0, 3, 6, 8, 11, 14], k = at.indexOf(i); if (k >= 0 && !(hi && k === 4)) { const n = ch.a[(k + (hi ? 2 : 0)) % 6], w = 1 + .003 * Math.sin(s * .7); this.bell(mtof(n) * w, t + .012, G[0], .085 - .02 * (k & 1), 1.5, 2); this.osc('triangle', mtof(n - 12) * w, t + .012, .9, G[0], .004, .07, .8, { lp: 1500 }); } if (!i) for (const n of ch.v) for (const d of [-7, 6]) this.osc('sawtooth', mtof(n), t, S16 * 17, G[0], .5, .011, S16 * 15, { lp: 620, det: d }); }
    if (P[1] > .01) { // the clerk's drum: ratchets, clicks, a tin lid
      if ([0, 2, 3, 6, 8, 10, 11, 14].includes(i)) this.noise(t, .035, G[1], 'bandpass', 5200 + 1400 * Math.sin(s * 1.7), 3, i % 4 ? .13 : .22); if (i === 4 || i === 12) this.osc('square', 1720, t, .03, G[1], .001, .035, .025); if (i === 15 && bar % 2) for (let j = 0; j < 4; j++) this.noise(t + j * .028, .02, G[1], 'bandpass', 3000 + j * 700, 6, .22); if (i === 7) this.bell(1310, t, G[1], .018, .3, 1.41); }
    if (P[2] > .01) { // the wave: heavy, half-time
      if (i === 0 || (i === 7 && bar % 2) || (i === 10 && bar === 2)) this.osc('sine', 132, t0, .5, G[2], .002, .62, .42, { to: 41, gl: .11 }); if (i === 8) { this.noise(t0, .24, G[2], 'bandpass', 1750, .6, .42); this.osc('triangle', 212, t0, .16, G[2], .001, .3, .13, { to: 150 }); this.noise(t0 + .01, .42, G[2], 'highpass', 900, .3, .07); } if (hi && bar === 3 && i >= 12) this.osc('sine', 190 - (i - 12) * 26, t0, .2, G[2], .002, .3, .17, { to: 70 }); if (!i && !bar) this.noise(t0, 2.6, G[2], 'highpass', 4200, .3, .075); }
    if (P[3] > .01) { // the line: rope-dark bass, one bowed note above it
      const bs = { 0: [0, 6], 6: [0, 1.6], 7: [12, 1.5], 10: [0, 4], 14: [7, 1.7] }[i]; if (bs) { const f = mtof(ch.b + bs[0] + 12); this.osc('sine', f / 2, t0, S16 * bs[1] + .1, G[3], .008, .36, S16 * bs[1]); this.osc('sawtooth', f, t0, S16 * bs[1] + .1, G[3], .006, .10, S16 * bs[1], { lp: 680, lpTo: 170, q: 3 }); } if (!i && !(bar & 1)) for (const d of [-9, 0, 8]) this.osc('sawtooth', mtof([62, 65][bar >> 1]), t, S16 * 33, G[3], 1.1, .013, S16 * 30, { lp: 980, det: d }); }
    if (P[4] > .01) { // the runner: a voice with no words, and a wall behind it
      const m = LEAD.find(q => q[0] === (s & 63)); if (m) { const f = mtof(m[1]), d = m[2] * S16 * 1.1, c = this.c, o = c.createOscillator(), vb = c.createOscillator(), vg = c.createGain(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + .09); vb.frequency.value = 5.2; vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(f * .009, t0 + d * .7); vb.connect(vg); vg.connect(o.frequency); this.env(g.gain, t0, .07, .5, d); for (const [ff, q, a] of [[520 + 60 * (m[0] % 3), 7, .55], [1080, 9, .34], [2500, 8, .10]]) { const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; bg.gain.value = a; o.connect(b); b.connect(bg); bg.connect(g); } g.connect(G[4]); o.start(t0); vb.start(t0); o.stop(t0 + d + .1); vb.stop(t0 + d + .1); }
      if ((i === 0 || i === 6 || i === 11) && P.every(v => v > .3)) for (const [n, d] of [[ch.b + 24, -12], [ch.b + 31, 9], [ch.b + 36, 4], [ch.v[2], -5]]) this.osc('sawtooth', mtof(n), t0, S16 * 5.4, G[4], .004, .034, S16 * 5, { lp: 2700, lpTo: 700, det: d }); } }
  // --- one-shots ---
  fx(n, a = 1) { if (!this.on) return; const c = this.c, t = c.currentTime + .004, d = this.sfx, r = Math.random;
    switch (n) {
      case 'step': this.noise(t, .07, d, 'bandpass', 420 + r() * 160, .9, .22 * a, .004); this.noise(t + .012, .09, d, 'highpass', 2400 + r() * 900, .5, .045 * a, .01); break;
      case 'drop': this.bell(2600 + r() * 2600, t, d, .010 * a, .22, 2.7); break;
      case 'chalk': this.noise(t, .16, d, 'bandpass', 3100, 1.6, .09, .03); break;
      case 'page': this.noise(t, .24, d, 'bandpass', 1500, .7, .14, .05, { to: 4200 }); break;
      case 'tap': this.noise(t, .03, d, 'bandpass', 1900, 2, .16); break;
      case 'commit': this.osc('sine', 96, t, .3, d, .002, .5, .25, { to: 48 }); this.noise(t, .05, d, 'bandpass', 900, 1, .3); break;
      case 'no': this.osc('triangle', 150, t, .42, d, .004, .22, .38, { to: 92 }); break;
      case 'yes': [79, 74, 82].forEach((m, i) => this.bell(mtof(m), t + i * .07, d, .06, 1.6)); break;
      case 'snap': this.noise(t, .09, d, 'bandpass', 1300, .8, .7); this.osc('sawtooth', 320, t, .3, d, .001, .16, .25, { to: 60, lp: 1400 }); break;
      case 'slack': this.noise(t, .5, d, 'bandpass', 420, 1, .25, .12, { to: 190 }); break;
      case 'crash': this.noise(t, 3.4, d, 'lowpass', 1500, .4, .85, .12, { to: 260 }); this.noise(t + .1, 2.2, d, 'highpass', 2400, .3, .20, .3); this.osc('sine', 60, t, 1.4, d, .05, .6, 1.2, { to: 30 }); break;
      case 'release': this.osc('sine', 62, t, 3.2, d, .02, .8, 3, { to: 27 }); this.noise(t, 2.8, d, 'highpass', 900, .3, .20, 1.1); [55, 62, 67, 70, 74, 81].forEach((m, i) => this.bell(mtof(m), t + .1 + i * .11, this.rev, .11, 3.4, 2)); break;
      case 'bark': for (const q of [0, .19]) { this.osc('sawtooth', 430, t + q, .13, d, .008, .30, .10, { to: 230, lp: 1500 }); this.noise(t + q, .08, d, 'bandpass', 900, 1, .25); } break;
      case 'toll': this.bell(196, t, d, .30, 5, 2.76); this.bell(98.3, t, d, .25, 6, 1.51); break;
      case 'thunder': this.noise(t, 7.5, d, 'lowpass', 380, .3, 1, .25, { to: 55 }); this.noise(t + 1.1, 5, d, 'lowpass', 160, .5, 1, .5, { to: 50 }); this.osc('sine', 44, t, 5, d, .1, .7, 4.6, { to: 24 }); break;
    } }
  voice(k) { if (!this.on) return; const [f, ty, l] = { pell: [310, 'square', 1500], ansel: [128, 'sawtooth', 720], ines: [226, 'sawtooth', 1150], child: [470, 'triangle', 2600], me: [175, 'triangle', 900] }[k] || [200, 'triangle', 1200]; const t = this.c.currentTime + .002; this.osc(ty, f * (1 + (Math.random() - .5) * .22), t, .055, this.sfx, .006, .05, .045, { lp: l, q: 4 }); }
}
