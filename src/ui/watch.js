/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// The Watch: mixed, unlabelled, timed, nobody helping. Solutions stay shut until the end.
import { h, tex, mmss, $ } from './dom.js';
import { field } from './page.js';
import { trace } from './pictures.js';
import { problem, check, rng, MOVES, SKILL } from '../math/index.js';
import { composeWatch } from '../core/evidence.js';
import { WATCH } from '../config.js';
import { focusList } from './books.js';
import { WATCHLOG } from '../story.js';
export class Watch {
  constructor(root, app) { this.root = root; this.app = app; }
  get open() { return this.root.classList.contains('on'); }
  door() {
    const s = this.app.save; if (s.watch) { s.watch.out = (s.watch.out || 0) + 1; return this.run(); } const card = (k, t, d) => h('button', { class: 'kind', onclick: () => this.begin(k) }, h('b', {}, t), h('span', {}, d));
    this.frame(h('h2', {}, 'Stand a watch'), h('p', {}, 'Paper, pencil, nobody else. The questions are mixed and nothing tells you which kind they are. Skip what you cannot start and come back to it. Nothing is marked until you ring the bell.'), h('div', { class: 'kinds' }, card('short', 'Short watch', `${WATCH.short.n} questions, ${WATCH.short.min} minutes`), card('full', 'Full watch', `${WATCH.full.n} questions, ${WATCH.full.min} minutes`)), h('div', { class: 'act' }, h('button', { onclick: () => this.close() }, 'Not now')));
  }
  frame(...k) { this.root.className = 'on'; this.root.replaceChildren(h('section', { class: 'page watch', role: 'dialog', 'aria-label': 'Watch' }, k)); this.el = this.root.firstChild; }
  begin(kind) { const { n, min } = WATCH[kind], sd = Date.now() % 1e9, r = rng(sd), ids = composeWatch(this.app.save.log, n, r, Date.now(), focusList()); this.app.save.watch = { kind, min, sd, at: 0, el: 0, items: ids.map(pid => ({ pid, seed: this.app.nextSeed(pid), f: {}, ms: 0, pad: '' })) }; this.app.touch(true); this.app.audio.fx('toll'); this.run(); }
  run() { const w = this.app.save.watch; this.qs = w.items.map(i => problem(i.pid, i.seed)); this.t0 = performance.now(); clearInterval(this.iv); this.iv = setInterval(() => this.tick(), 250); this.draw(); }
  tick() { const w = this.app.save.watch; if (!w) return clearInterval(this.iv); const n = performance.now(), d = Math.min(n - this.t0, 2000); this.t0 = n; w.el += d; w.items[w.at].ms += d; const left = w.min * 60 - w.el / 1000, c = $('.clock', this.el); if (c) { c.textContent = mmss(left); c.classList.toggle('late', left < 120); } if ((w._n = (w._n || 0) + 1) % 20 === 0) this.app.touch(true); if (left <= 0) this.bell(true); }
  draw() {
    const w = this.app.save.watch, i = w.at, q = this.qs[i], it = w.items[i]; const go = k => { w.at = k; this.app.audio.fx('page'); this.draw(); };
    this.frame(h('header', {}, h('nav', {}, w.items.map((x, k) => h('button', { class: (k === i ? 'cur ' : '') + (this.qs[k].asks.every(a => String(x.f[a.id] ?? '').trim()) ? 'full' : ''), onclick: () => go(k), 'aria-label': `Question ${k + 1}` }, k + 1))), h('span', { class: 'clock' }, mmss(w.min * 60 - w.el / 1000))),
      h('div', { class: 'prompt', math: q.prompt }), q.figure === 'trace' ? trace(q.p) : null,
      h('label', { class: 'mv' }, h('span', {}, 'First move'), h('select', { onchange: e => { it.opening ||= e.target.value || undefined; } }, h('option', { value: '' }, '(optional)'), MOVES.map(([id, t]) => h('option', { value: id, selected: it.opening === id }, t)))),
      h('div', { class: 'asks' }, q.asks.map(a => field(a, it.f[a.id], v => { it.f[a.id] = v; this.app.save.tally.chars++; }))),
      h('textarea', { class: 'pad', rows: 2, placeholder: 'Blank? Write what you know and one true line. Not marked.', 'aria-label': 'Scratch', oninput: e => { it.pad = e.target.value; } }, it.pad),
      h('div', { class: 'act' }, i < w.items.length - 1 ? h('button', { class: 'go', onclick: () => go(i + 1) }, 'Next') : h('button', { class: 'go', onclick: () => this.ask() }, 'Ring the bell'), i < w.items.length - 1 ? h('button', { onclick: () => this.ask() }, 'Ring the bell') : null, h('button', { onclick: () => { this.app.touch(true); clearInterval(this.iv); this.close(); } }, 'Step outside (the clock waits, and it is noted)')));
  }
  ask() { const w = this.app.save.watch, bad = []; w.items.forEach((it, i) => this.qs[i].asks.forEach(a => { const r = check(a, it.f[a.id]); if (r.r === 'blank' || r.r === 'unreadable') bad.push([i, r.r]); })); if (!bad.length || this.sure) { this.sure = false; return this.bell(false); } this.sure = true; const s = [...new Set(bad.map(b => b[0] + 1))]; const m = h('p', { class: 'msg' }, `Question ${s.join(', ')}: ${bad.some(b => b[1] === 'unreadable') ? 'something cannot be read, or is blank' : 'something is blank'}. Ring again to finish anyway.`); this.el.append(m); m.scrollIntoView({ behavior: 'smooth' }); }
  bell(late) {
    clearInterval(this.iv); const s = this.app.save, w = s.watch; if (!w) return; this.app.audio.fx('toll'); const marks = w.items.map((it, i) => { const q = this.qs[i], res = q.asks.map(a => [a, check(a, it.f[a.id])]), op = it.opening || null; const a = { t: Date.now(), pid: q.id, seed: it.seed, mode: 'watch', main: q.main, opening: op, openingOk: op ? q.opening.includes(op) : null, asks: Object.fromEntries(res.map(([x, r]) => [x.id, { skill: x.skill, ok: r.r === 'ok' }])), commits: 1, limit: 1, help: 0, lines: 0, solved: res.every(([, r]) => r.r === 'ok'), ms: Math.round(it.ms) }; s.log.push(a); return { a, q, res, it }; });
    const parts = marks.flatMap(m => m.res), right = parts.filter(([, r]) => r.r === 'ok').length; const rec = { t: Date.now(), kind: w.kind, right, parts: parts.length, whole: marks.filter(m => m.a.solved).length, n: marks.length, el: Math.round(w.el / 1000), min: w.min, late: !!late, out: w.out || 0, self: {} }; s.watches.push(rec); s.watch = null; const note = WATCHLOG[s.world.watchNotes]; if (note) s.world.watchNotes++; this.app.touch(true);
    const boxes = h('div', {}); marks.forEach((m, i) => { const ul = h('ul', { class: 'rubric' }, m.q.rubric.map((r, k) => { const id = `r${i}_${k}`; return h('li', {}, h('input', { type: 'checkbox', id, onchange: e => { rec.self[i] ||= {}; rec.self[i][k] = e.target.checked; this.app.touch(true); } }), h('label', { for: id, math: r })); }));
      boxes.append(h('article', { class: m.a.solved ? 'good' : '' }, h('h3', {}, `${i + 1}. `, SKILL[m.q.main].name), h('div', { class: 'prompt', math: m.q.prompt }), h('ul', { class: 'res' }, m.res.map(([a, r]) => h('li', { class: r.r === 'ok' ? 'ok' : 'bad' }, h('span', { math: a.label + ' ' }), h('code', {}, a.type === 'pick' ? '' : String(m.it.f[a.id] ?? '').trim()), h('em', { math: r.r === 'ok' ? 'right' : r.r === 'near' ? 'right idea, not exact' : r.msg || (r.r === 'blank' ? 'left blank' : 'no') })))), m.a.opening ? h('p', { class: 'mvr' }, m.a.openingOk ? 'First move: sound.' : 'First move: it would have needed another one.') : null, h('details', {}, h('summary', {}, 'Worked, and your own marking'), h('p', { math: m.q.solution }), h('p', { class: 'self' }, 'Look at your paper. Tick what is really there. These ticks are your own judgement and are kept apart from the checked answers.'), ul), h('button', { onclick: () => { this.close(); this.app.loose(m.q.id); } }, 'Work on this kind, with help'))); });
    const weak = marks.filter(m => !m.a.solved); this.frame(h('h2', {}, late ? 'Time' : 'The bell'), h('p', { class: 'big' }, `${right} of ${parts.length} parts right, ${rec.whole} of ${marks.length} questions complete.`), h('p', {}, `Checked by machine from your final answers, in ${mmss(rec.el)} of ${w.min}:00. It is one evening, not a grade.`), weak.length ? h('p', {}, 'Next: ', SKILL[weak[0].res.find(([, r]) => r.r !== 'ok')[0].skill].name.toLowerCase(), '. Work on it below with help, then meet it again in a few days without.') : null, note ? h('blockquote', { class: 'log' }, h('b', {}, 'In the log, an older page:'), h('p', {}, note)) : null, boxes, h('div', { class: 'act' }, h('button', { class: 'go', onclick: () => this.close() }, 'Go back down')));
  }
  close() { clearInterval(this.iv); this.root.className = ''; this.root.replaceChildren(); this.app.touch(true); this.app.resume(); }
}
