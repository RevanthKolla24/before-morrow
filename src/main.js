/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import { Gfx, U, THREE } from './world/gfx.js';
import { buildQuay } from './world/quay.js';
import { Player } from './world/player.js';
import { Audio } from './core/audio.js';
import { openStore, fresh, pack, unpack, migrate } from './core/save.js';
import { Tweens } from './core/time.js';
import { lamp } from './core/evidence.js';
import { problem } from './math/index.js';
import { Page } from './ui/page.js';
import { Watch } from './ui/watch.js';
import { Menu } from './ui/menu.js';
import { h, $, mmss, tex } from './ui/dom.js';
import { PLACE, OPENING, HELD, HELD_END, TALK, AFTER, SCENES, FINALE, EDGE, EDGE_NOTE, ENDCARD, ENDNOTE, NAMES, LOOK } from './story.js';

const ORDER = ['wheel', 'crane', 'wave', 'line', 'runner'], LAMPX = { wave: -62, crane: -28, wheel: 2.2, line: 18, runner: 62 }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const canvas = $('#c'), hud = $('#hud'), over = $('#over');
const qa = location.hash.includes('qa');

const app = {
  mode: 'boot', store: openStore(), T: new Tweens(), dirty: false, off: 0,
  touch(now) { this.dirty = true; if (now) this.flush(); },
  flush() { if (!this.dirty || this.noSave) return; this.dirty = false; const s = this.save; if (this.mode !== 'title' && this.player) s.world.pos = [+this.player.x.toFixed(2), +this.player.z.toFixed(2), +this.player.yaw.toFixed(3), +this.player.pitch.toFixed(3)]; if (!this.store.write(s) && !this.warned) { this.warned = true; this.toast('This browser will not let the game save. Use Settings, then Save a copy to a file.', 9); } },
  toast(t, sec = 5) { const e = h('p', {}, t); $('.toasts', hud).append(e); setTimeout(() => e.classList.add('out'), sec * 1000); setTimeout(() => e.remove(), sec * 1000 + 700); },
  /** a seed whose question has not been asked before in any mode */
  nextSeed(pid) { const s = this.save, used = s.log.filter(a => a.pid === pid).map(a => a.seed); for (const k of [pid, `loose:${pid}`]) if (s.pages[k]) used.push(s.pages[k].seed); s.watch?.items.forEach(i => i.pid === pid && used.push(i.seed)); if (ORDER.includes(pid)) used.push(0); const seen = new Set(used.map(k => problem(pid, k).prompt)); let k = 1; for (let n = 0; n < 300; n++, k++) if (!used.includes(k) && !seen.has(problem(pid, k).prompt)) return k; k = 1; while (used.includes(k)) k++; return k; },

  // --- attempts ---
  record(st, a) { const L = this.save.log; if (st.logT) { const i = L.findIndex(x => x.t === st.logT && x.pid === a.pid && !x.solved); if (i >= 0) L.splice(i, 1); } while (L.some(x => x.t === a.t)) a.t++; st.logT = a.t; L.push(a); this.lamps(); this.touch(true); },

  // --- a stopped thing ---
  async study(id) {
    const s = this.W.stills[id], sv = this.save, again = !!sv.world.freed[id], P = this.player; if (this.mode !== 'walk') return; this.mode = 'study'; P.free(); this.ui();
    let st = sv.pages[id]; if (!st) st = sv.pages[id] = { seed: again ? this.nextSeed(id) : 0 }; const q = problem(id, st.seed); this.still = s; s.open = true; s.u = id === 'runner' ? .3 : 0; if (again) s.reset?.(); if (again) s.freeNow = false; s.rebuild(q.p); s.ck.visible = true;
    const c = this.gfx.cam, a = c.position.clone(), qa0 = c.quaternion.clone(), m = new THREE.Matrix4().lookAt(s.cam.p, s.cam.t, new THREE.Vector3(0, 1, 0)), qb = new THREE.Quaternion().setFromRotationMatrix(m), f0 = c.fov;
    this.T.tween(1.5, u => { c.position.lerpVectors(a, s.cam.p, u); c.quaternion.slerpQuaternions(qa0, qb, u); this.shift(u); c.fov = lerp(f0, 50, u); c.updateProjectionMatrix(); });
    const ctx = { mode: again ? 'echo' : 'still', title: PLACE[id] + (again ? ', again' : ''), closes: !again, run: (v, ok, page) => this.run(s, v, ok, page), left: x => this.record(st, x), done: (x, page) => { this.record(st, x); delete sv.pages[id]; sv.world.last ||= {}; sv.world.last[id] = st.seed; if (!again) { this.root('study').classList.add('gone'); this.release(id, page); } }, again: again ? () => { this.page.q = null; this.page.root.replaceChildren(); this.mode = 'walk'; s.open = false; this.study(id); } : null, close: () => this.leave() };
    if (again && sv.world.last?.[id] != null) { const l = problem(id, sv.world.last[id]); ctx.last = l; }
    this.page.show(q, st, ctx); this.toy(s); this.touch(true);
  },
  toy(s) { const w = $('.toy', hud); w.replaceChildren(); if (!s.toy) return; const r = h('input', { type: 'range', min: 0, max: 1000, value: s.u * 1000, 'aria-label': s.toyLabel, oninput: e => { if (s.busy) return; s.u = e.target.value / 1000; s.toy(s.u); } }); w.append(h('span', {}, s.toyLabel), r); },
  async run(s, v, ok, page) {
    s.busy = true; const T = this.T, A = { tween: (a, b, c) => T.tween(a, b, c), wait: a => T.wait(a), cursor: t => page.fig?.cursor(t), say: k => { this.audio.fx(k); this.kick = k === 'crash' ? 1 : .5; }, clock: t => { const e = $('.big', hud); e.textContent = t == null ? '' : t.toFixed(1); } };
    $('.toy input', hud)?.setAttribute('disabled', ''); await s.run(v, ok, A); $('.toy input', hud)?.removeAttribute('disabled'); const r = $('.toy input', hud); if (r) r.value = s.u * 1000; s.busy = false;
  },
  /** the held place lets go */
  async release(id, page) {
    const s = this.W.stills[id], sv = this.save; this.mode = 'cine'; page.q = null; const n0 = Object.keys(sv.world.freed).length; sv.world.freed[id] = Date.now(); this.lamps(); this.touch(true);
    $('.toy', hud).replaceChildren(); this.audio.fx('release'); this.T.tween(2.4, u => { this.gfx.grade.uniforms.pulse.value = Math.sin(u * Math.PI) * 1.2; }, x => x); s.ck.visible = false; this.W.release(s.zone, s.zc); s.isFree = true; s.open = false; this.shiftTo(0, 2.2); this.half(n0, n0 + 1); if (id === 'wave') this.W.dog.awake = true;
    await this.T.wait(4.6); this.page.root.className = ''; this.page.root.replaceChildren(); await this.talk(TALK[id]); await this.back(); if (Object.keys(sv.world.freed).length === 5 && !sv.world.flags.end) return this.finale(); this.mode = 'walk'; this.ui(); if (n0 === 0) this.toast('Your page is kept. Come back to a place for the same question with new numbers.', 8);
  },
  half(a, b) { const A = 540 / 2 ** a, B = 540 / 2 ** b; this.T.tween(3.2, u => this.W.setClock(lerp(A, B, u))); const e = $('.half', hud); setTimeout(() => { if (b < 6) { e.textContent = `${mmss(B)} to midnight`; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3800); } }, 1200); },
  async finale() {
    const W = this.W, sv = this.save; this.mode = 'cine'; this.ui(); await this.T.wait(1.2); await this.T.tween(.25, u => { U.uFlash.value = 1 + 1.6 * u; }); W.release(5, [31, 0, 260]); this.audio.fx('thunder'); this.kick = .7; await this.T.tween(3.2, u => { U.uFlash.value = lerp(2.6, .55, u); }); W.bolt.visible = false;
    const g = this.gfx.grade.uniforms, c = this.gfx.cam, P = this.player; await this.T.tween(1.1, u => { g.fade.value = 1 - u; }); W.gather(); P.x = 25.9; P.z = 5.4; P.yaw = 0; P.pitch = -.08; c.position.set(31.6, 2.0, -10.4); c.lookAt(25.5, -1.35, -2.8); c.fov = 50; c.updateProjectionMatrix(); await this.T.tween(1.6, u => { g.fade.value = u; });
    await this.talk(FINALE(this.state())); sv.world.flags.end = Date.now(); this.touch(true); const e = $('.half', hud); e.textContent = ENDCARD; e.classList.add('on'); await this.T.wait(3.6); e.classList.remove('on'); await this.back(); this.mode = 'walk'; this.ui(); this.toast(ENDNOTE, 14);
  },
  leave() { const s = this.still; if (!s) { this.resume(); return; } s.open = false; s.ck.visible = false; this.still = null; $('.toy', hud).replaceChildren(); if (s.isFree) { s.freeNow = true; s.freed(); } this.mode = 'cine'; this.back().then(() => { this.mode = 'walk'; this.ui(); }); },
  async back() { const c = this.gfx.cam, a = c.position.clone(), q = c.quaternion.clone(), f = c.fov; const o = this.off; this.still = null; this.player.place(); const b = c.position.clone(), r = c.quaternion.clone(); c.position.copy(a); c.quaternion.copy(q); await this.T.tween(1.1, u => { c.position.lerpVectors(a, b, u); c.quaternion.slerpQuaternions(q, r, u); c.fov = lerp(f, 66, u); this.shift(o * (1 - u)); c.updateProjectionMatrix(); }); },
  shift(k) { this.off = k; const g = this.gfx, c = g.cam; if (k > .001) c.setViewOffset(g.w, g.h, g.w * .205 * k, 0, g.w, g.h); else c.clearViewOffset(); },
  shiftTo(k, sec) { const a = this.off; return this.T.tween(sec, u => { this.shift(lerp(a, k, u)); }); },
  root(x) { return $('#' + x); },

  // --- loose pages from the desk, no scenery ---
  loose(pid) {
    this.menu.close(); if (ORDER.includes(pid) && !this.save.world.freed[pid]) { this.toast(`That one is out on the Quay: ${PLACE[pid].toLowerCase()}.`); this.mode = 'walk'; this.ui(); return; }
    const sv = this.save, k = `loose:${pid}`; this.mode = 'loose'; this.player.free(); this.ui(); const st = sv.pages[k] ||= { seed: this.nextSeed(pid) }; this.page.show(problem(pid, st.seed), st, { mode: 'loose', title: 'Loose page', left: a => this.record(st, a), done: a => { this.record(st, a); delete sv.pages[k]; }, again: () => { this.page.q = null; delete sv.pages[k]; this.loose(pid); }, close: () => this.book('desk') });
  },
  book(tab, focus) { this.mode = 'menu'; this.player.free(); this.ui(); this.menu.show(tab, focus); },
  resume() { this.menu.close(); if (this.save.watch && this.watch.open) return; this.mode = 'walk'; this.ui(); this.touch(true); },

  // --- talk ---
  /** what the people here can know about */
  state() { const s = this.save, w = s.world; return { n: Object.keys(w.freed).length, has: id => !!w.freed[id], watches: s.watches.length, ropes: s.tally.ropes, end: !!w.flags.end, chose: w.chose, white: ORDER.some(id => lamp(s.log, id).c === 'white') }; },
  /** a choice inside a conversation: 1 to 3, or a click. It is remembered. */
  choose({ ask, opts }, box) {
    return new Promise(done => { box.className = 'talk on pick'; const go = i => { if (!opts[i] || !this.pick) return; this.pick = null; removeEventListener('keydown', key, true); this.save.world.chose[ask] = opts[i][1]; this.touch(true); this.audio.fx('tap'); done(opts[i][2]); }, key = e => { const k = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (k) { e.preventDefault(); e.stopPropagation(); go(k[1] - 1); } }; this.press = null; this.pick = go; addEventListener('keydown', key, true); box.replaceChildren(...opts.map(([t], i) => h('button', { onclick: () => go(i) }, h('kbd', {}, i + 1), t))); });
  },
  async talk(script) {
    const lines = script.slice();
    const was = this.mode; this.mode = 'talk'; this.ui(); this.player.free(); const box = $('.talk', hud); while (lines.length) { const L = lines.shift(); if (L.do === 'lamp') { this.W.boatLamp(true); this.audio.fx('release'); continue; } if (L.ask) { lines.unshift(...await this.choose(L, box)); continue; } const [who, line] = L; box.className = `talk on ${who ? '' : 'narr'}`; const p = h('p'), nm = who ? h('b', {}, NAMES[who]) : null; box.replaceChildren(...[nm, p, h('i', {}, 'E')].filter(Boolean)); let i = 0, skip = false, go; const next = new Promise(r => { go = r; }); this.press = () => { if (i < line.length) skip = true; else go(); }; while (i < line.length && !skip) { i++; p.textContent = line.slice(0, i); if (i % 3 === 1 && who && /\w/.test(line[i - 1])) this.audio.voice(who); await new Promise(r => setTimeout(r, qa ? 0 : /[.,?]/.test(line[i - 1]) ? 150 : 24)); } i = line.length; p.textContent = line; box.classList.add('full'); await next; this.audio.fx('tap'); }
    this.press = null; box.className = 'talk'; this.mode = was;
  },
  async say(id) { const w = this.save.world, free = id !== 'runner' && (id === 'dog' ? this.W.dog.awake || this.W.localTime(this.W.dog.m.position.x, this.W.dog.m.position.z) > .5 : this.W.localTime(...this.at(id)) > .5), k = id + (free ? '+' : ''); w.met[k] = (w.met[k] || 0) + 1; if (id === 'dog') { this.save.tally.dog++; if (free) this.audio.fx('bark'); } const S = this.state(), sc = free && SCENES[id]?.find(x => !w.heard[x.id] && x.if(S)); if (sc) { await this.talk(sc.say); w.heard[sc.id] = Date.now(); } else if (free) { const i = w.idle ||= {}, s = AFTER[id][(i[id] = (i[id] ?? -1) + 1) % AFTER[id].length]; await this.talk(s.map(l => [id === 'dog' ? '' : id, l])); } else await this.talk((S.end && HELD_END[id] || HELD[id]).map(l => ['', l])); this.mode = 'walk'; this.ui(); this.touch(true); },
  at(id) { const p = this.W.talk.find(t => t.id === id).pos; return [p.x, p.z]; },

  // --- what is in front of you ---
  aim() {
    const P = this.player, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), W = this.W; let best = null, bs = 1e9; const see = (pos, r, o, bias = 0) => { const dx = pos.x - P.x, dz = pos.z - P.z, d = Math.hypot(dx, dz); if (d > r) return; const face = d < .9 ? 1 : (dx * fx + dz * fz) / d; if (face < .35) return; const k = d * (1.7 - face) + bias; if (k < bs) { bs = k; best = o; } };
    for (const id of ORDER) { const s = W.stills[id], look = s.look ||= { crane: new THREE.Vector3(-34, 0, 1.2), wheel: new THREE.Vector3(8, 0, 7.4), line: new THREE.Vector3(26, 0, .6), wave: new THREE.Vector3(-58.5, 0, 0), runner: new THREE.Vector3(49.5, 0, 1.6) }[id]; see(look, { crane: 4.6, wheel: 4.4, line: 3.6, wave: 5.4, runner: 4.6 }[id], { t: PLACE[id].toLowerCase(), v: this.save.world.freed[id] ? 'go back to' : this.save.pages[id] ? 'pick up' : 'look at', f: () => this.study(id) }); }
    for (const t of W.talk) { const free = t.id !== 'runner' && W.localTime(t.pos.x, t.pos.z) > .5; see(t.pos, t.r + .3, { t: LOOK[t.id], v: free ? 'talk to' : 'look at', f: () => this.say(t.id) }, .15); } see(W.dog.m.position, 2.2, { t: 'the dog', v: 'say hello to', f: () => this.say('dog') }, -.1);
    see(new THREE.Vector3(-6.2, 0, 13), 3.4, { t: 'the tower door', v: this.save.watch ? 'go back up through' : 'open', f: () => { this.mode = 'watch'; P.free(); this.ui(); this.watch.door(); } }); for (const e of W.edges) see(e.pos, e.r + .8, { t: { stairs: 'the stairs', causeway: 'the end of the wall', gate: 'the gate' }[e.id], v: 'look at', f: async () => { await this.talk([['', EDGE[e.id]], ['', EDGE_NOTE]]); this.mode = 'walk'; this.ui(); } }); return best;
  },
  ui() { hud.dataset.mode = this.mode; this.player.live = this.mode === 'walk'; if (this.mode !== 'walk') this.hint = null; const e = $('.prompt-e', hud); if (this.mode !== 'walk') e.replaceChildren(); },
  lamps() { for (const id of ORDER) { const l = lamp(this.save.log, id), L = this.W.lamps.find(q => q.X === LAMPX[id] && q.Y > 3 && !q.own && !q.steady); L.on = { dark: .22, blue: .8, amber: 1.1, white: 1.35 }[l.c]; L.c.set({ dark: '#ff9c44', blue: '#5f92ff', amber: '#ff9c44', white: '#fff0d8' }[l.c]); L.s.material.uniforms.c.value.copy(L.c); L.gutter = l.c === 'amber' && l.due; } },

  // --- saves ---
  exportSave() { const a = h('a', { href: URL.createObjectURL(new Blob([pack(this.save)], { type: 'application/json' })), download: `before-morrow-${new Date().toISOString().slice(0, 10)}.save.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); },
  importSave(t) { const s = unpack(t); if (!s) { this.toast('That file is not a Before Morrow save, or it is damaged. Nothing was changed.'); return false; } s.rev = Math.max(s.rev, this.save.rev) + 1; this.noSave = true; this.store.write(s); this.reload(); return true; },
  erase() { this.noSave = true; this.store.wipe(); this.reload(); }, reload() { location.reload(); },
  quality(q, quiet) { this.save.opts.quality = q; this.gfx.quality = q; this.gfx.resize(innerWidth, innerHeight); this.shift(this.off); if (!quiet) this.touch(true); }, fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); },
  toTitle() { this.touch(true); this.menu.close(); this.title(); },

  // --- beginning ---
  title() {
    this.mode = 'title'; this.player.free(); this.ui(); const sv = this.save, old = sv.world.pos || sv.log.length; this.gfx.grade.uniforms.fade.value = 1; over.className = 'on title'; const start = () => { this.audio.start(); this.audio.fx('tap'); };
    over.replaceChildren(h('div', { class: 'plate' }, h('h1', {}, h('span', {}, 'Before'), h('span', {}, 'Morrow')), h('div', { class: 'act' }, h('button', { class: 'go', onclick: () => { start(); old ? this.enter() : this.opening(); } }, old ? 'Go on' : 'Get off the ferry'), h('button', { onclick: () => { start(); this.enter(); this.book(old ? 'desk' : 'set'); } }, old ? 'The desk' : 'Settings')), h('p', {}, old ? `${mmss(540 / 2 ** Object.keys(sv.world.freed).length)} to midnight` : 'Headphones, if you have them. Paper and a pencil, definitely.'))); $('.go', over).focus({ preventScroll: true });
  },
  async opening() { this.mode = 'cine'; this.ui(); const g = this.gfx.grade.uniforms; over.className = 'on black'; over.replaceChildren(); this.loud = true; await this.T.tween(.8, u => { g.fade.value = 1 - u; }); const p = h('p'); over.append(p); for (const l of OPENING) { p.textContent = l; p.className = 'in'; await this.T.wait(3.0); p.className = ''; await this.T.wait(.9); } this.audio.cut(); this.loud = false; await this.T.wait(1.6); this.player.place(); this.gfx.cam.fov = 66; this.gfx.cam.updateProjectionMatrix(); this.enter(3.2); },
  enter(sec = 1) { const P = this.player, g = this.gfx.grade.uniforms; over.className = ''; over.replaceChildren(); this.shift(0); this.gfx.cam.fov = 66; P.place(); this.gfx.cam.updateProjectionMatrix(); this.mode = 'walk'; this.ui(); this.T.tween(sec, u => { g.fade.value = u; }); const w = this.save.world; if (!w.flags.begun) { w.flags.begun = Date.now(); $('.how', hud).classList.add('on'); } this.save.tally.sessions.push(Date.now()); this.touch(true); if (Object.keys(w.freed).length === 5 && !w.flags.end) this.finale(); /* stopped partway through the ending */ },
};

function trail(x, z) { const w = app.save.world, k = Math.round((x + 70) / .55) * 40 + Math.round(z / .55); app.cells ||= new Set(w.trail || []); if (app.cells.has(k)) return; app.cells.add(k); (w.trail ||= []).push(k); }

function boot() {
  let gfx; try { gfx = new Gfx(canvas); } catch (e) { over.className = 'on black'; over.append(h('p', { class: 'in' }, 'This browser cannot draw the game (WebGL 2 is missing or switched off). Try a current Safari, Edge, Chrome or Firefox.')); throw e; } app.gfx = gfx; const damaged = app.store.hasDamage(); app.save = app.store.load() || fresh(); const sv = app.save;
  if (!sv.world.pos && matchMedia('(prefers-reduced-motion: reduce)').matches) sv.opts.bob = false;
  hud.append(h('div', { class: 'dot' }), h('div', { class: 'prompt-e', 'aria-live': 'polite' }), h('div', { class: 'talk' }), h('div', { class: 'half' }), h('div', { class: 'big' }), h('div', { class: 'toy' }), h('div', { class: 'labels' }), h('div', { class: 'how' }, h('p', {}, 'W A S D to walk. Drag or click to look. E for what is in front of you. Tab for the map and menu.')), h('div', { class: 'toasts' }), h('button', { class: 'nb', onclick: () => app.mode === 'walk' && app.book() }, 'menu'));
  app.audio = new Audio(sv.opts); const W = app.W = buildQuay(gfx); app.player = new Player(canvas, gfx.cam, W.bounds, sv.opts); app.page = new Page($('#study'), app); app.watch = new Watch($('#watch'), app); app.menu = new Menu($('#menu'), app);
  app.quality(sv.opts.quality, true); U.uT.value = 100; const P = app.player; if (sv.world.pos) [P.x, P.z, P.yaw, P.pitch] = sv.world.pos; for (const id in sv.world.freed) { const s = W.stills[id]; W.release(s.zone, s.zc, 0); s.isFree = s.freeNow = true; s.freed(); } if (sv.world.freed.wave) W.dog.awake = true; if (sv.world.flags.end) { W.release(5, [31, 0, 260], 0); W.bolt.visible = false; U.uFlash.value = .55; W.gather(); W.boatLamp(true); }
  for (let x = -20; x < 45.8; x += .3) { const z = x < -14 ? lerp(1.6, 4.6, (x + 20) / 6) : x < 38 ? 4.6 + .5 * Math.sin(x * .23) + (x > 3 && x < 12 ? -.7 : 0) : lerp(4.5, 2.2, (x - 38) / 8); gfx.stamp(x, z, .46); } for (const k of sv.world.trail || []) gfx.stamp(Math.floor(k / 40) * .55 - 70 + (k % 40 > 30 ? .55 : 0), (k % 40) * .55, .5);
  W.setClock(540 / 2 ** Object.keys(sv.world.freed).length); app.lamps(); app.title(); if (damaged) app.toast('The last save was cut off, so the one before it was used.', 8);
  addEventListener('resize', () => { gfx.resize(innerWidth, innerHeight); app.shift(app.off); gfx.cam.updateProjectionMatrix(); }); const bye = () => { app.dirty = true; app.flush(); }; addEventListener('pagehide', bye); document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); });
  addEventListener('keydown', e => { const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range'; if (e.repeat) return; if (app.mode === 'talk' && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); app.press?.(); return; } if (e.code === 'Escape') { if (app.page.open) app.page.put(); else if (app.menu.open) app.resume(); return; } if (typing) return; if (app.mode === 'walk') { if (e.code === 'KeyE') { const a = app.aim(); if (a) { app.audio.fx('tap'); a.f(); } } if (e.code === 'Tab') { e.preventDefault(); app.audio.fx('page'); app.book(); } } else if (app.mode === 'menu' && e.code === 'Tab' && !e.shiftKey && e.target === document.body) { e.preventDefault(); app.resume(); } });
  addEventListener('pointerdown', () => { if (app.mode === 'talk') app.press?.(); }); if (qa) Object.assign(window, { app, U, THREE, frame }); app.last = performance.now(); requestAnimationFrame(loop);
}

const tmp = new THREE.Vector3(); let slow = 0, seen = 0, saveT = 0, dogT = 0, walkedHint = 0;
const loop = now => { requestAnimationFrame(loop); if (!app.hold) frame(now); };
function frame(now) {
  const raw = (now - app.last) / 1000; app.last = now; const dt = Math.min(raw, .05), { gfx, W, player: P, save: sv } = app, T = sv.tally; U.uT.value += dt; const t = U.uT.value; app.T.update(Math.min(raw, .1)); app.fps = lerp(app.fps || 60, 1 / Math.max(raw, .001), .05);
  if (app.mode !== 'title' && raw < 1) T.play += raw; const held = W.localTime(P.x, P.z) <= 0;
  if (app.mode === 'walk') { const d = P.update(dt, a => { app.audio.fx('step', a); }); P.place(); T.walked += d; if (d > .002) { if (held) { const n = gfx.stamp(P.x, P.z, .5); if (n) { T.drops += n * 2; trail(P.x, P.z); if (Math.random() < .2) app.audio.fx('drop', .5); } } walkedHint += d; if (walkedHint > 7) $('.how', hud).classList.remove('on'); app.dirty = true; } else if (held && raw < 1) T.stood += raw;
    const a = app.aim(), e = $('.prompt-e', hud), key = a ? a.v + a.t : ''; if (key !== app.hint) { app.hint = key; e.replaceChildren(...(a ? [h('kbd', {}, 'E'), h('span', {}, `${a.v} ${a.t}`)] : [])); } }
  if (app.mode === 'title') { const c = gfx.cam, k = Math.sin(t * .05) * 1.2; c.position.set(-25.5 + k, 1.75, 7.4); c.lookAt(4 + k * .5, 4.2, 2.6); if (c.fov !== 58) { c.fov = 58; c.updateProjectionMatrix(); } }
  if (app.kick > 0) { app.kick = Math.max(0, app.kick - dt * 1.6); gfx.cam.position.x += (Math.random() - .5) * .05 * app.kick; gfx.cam.position.y += (Math.random() - .5) * .05 * app.kick; }
  dogT += dt; if (W.dog.awake && dogT > 8 && app.mode === 'walk') { dogT = 0; const m = W.dog.m, want = { wave: 0, crane: 1, wheel: 2, line: 3, runner: 4 }[['crane', 'wheel', 'line', 'runner', 'wave'].find(i => !sv.world.freed[i])] ?? 5; if (want !== W.dog.spot) { const [x, z, r] = W.dogSpots[want], vis = (a, b) => { tmp.set(a, .4, b).project(gfx.cam); return Math.abs(tmp.x) < 1.15 && tmp.z < 1 && Math.hypot(a - P.x, b - P.z) < 60; }; if (!vis(m.position.x, m.position.z) && !vis(x, z) && Math.hypot(x - P.x, z - P.z) > 9) { m.position.set(x, 0, z); m.rotation.y = r; W.dog.spot = want; } } }
  W.update(dt, t, gfx.cam.position); const lt = W.localTime(gfx.cam.position.x, gfx.cam.position.z), near = app.loud ? 1 : clamp(lt / 1.5, 0, 1), g = gfx.grade.uniforms; g.hold.value = lerp(g.hold.value, app.mode === 'title' ? .3 : (1 - near) * .30, 1 - Math.exp(-dt * 2)); const dim = app.mode === 'menu' || app.mode === 'watch' || app.mode === 'loose' ? 1 : 0; g.dim.value = lerp(g.dim.value, dim, 1 - Math.exp(-dt * 6));
  const all = !!sv.world.flags.end; app.audio.scene(near, ['wheel', 'crane', 'wave', 'line', 'runner'].map(id => { const s = W.stills[id]; if (!s.isFree) return 0; const d = Math.hypot(P.x - s.pos.x, P.z - s.pos.z); return Math.max(all ? .55 : .12, clamp(1.25 - d / 38, 0, 1)); }), clamp(1.2 - (P.z - 1) / 14, .3, 1)); app.audio.tick();
  labels(); gfx.render(t);
  saveT += dt; if (saveT > 5) { saveT = 0; app.flush(); }
  if (!document.hidden && document.hasFocus() && raw < .2 && sv.opts.quality === 'high' && app.mode === 'walk') { seen++; if (raw > .030) slow++; if (seen > 240) { if (slow > 180) { app.quality('low'); app.toast('Drawing a little lighter so it stays smooth. Settings can undo this.'); } seen = slow = 0; } }
}
function labels() { const box = $('.labels', hud), s = app.still, on = s && !s.busy && app.mode === 'study' && !app.T.a.some(x => x.sec === 1.5); const L = on ? s.labels : []; while (box.children.length < L.length) box.append(h('span')); while (box.children.length > L.length) box.lastChild.remove(); L.forEach((l, i) => { tmp.copy(l.p).project(app.gfx.cam); const e = box.children[i]; if (e.textContent !== l.t) e.textContent = l.t; e.style.transform = `translate(${(tmp.x * .5 + .5) * innerWidth}px,${(-tmp.y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`; e.style.opacity = tmp.z < 1 ? 1 : 0; }); }
boot();
