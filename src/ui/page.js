/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// The notebook page. One question, your answers, and the first broken line if you ask for it.
import { h, tex, texOnly, $ } from './dom.js';
import { trace, picture } from './pictures.js';
import { check, preview, MOVES, SKILL } from '../math/index.js';
import { PLACE } from '../story.js';

const HOLD = { num: 'exact value', expr: 'expression', ivals: '(a, b)', set: 'a, b, …' };
/** one answer blank, with a typeset echo of what it understood */
export function field(ask, value, onInput) {
  if (ask.type === 'pick') { const w = h('fieldset', { class: 'pick', 'data-ask': ask.id }, h('legend', { math: ask.label })); ask.options.forEach((o, i) => { const id = `p${Math.random().toString(36).slice(2)}`; w.append(h('div', { class: 'opt' }, h('input', { type: 'radio', name: ask.id, id, value: i, checked: String(value) === String(i), onchange: () => onInput(String(i)) }), h('label', { for: id, math: o }))); }); return w; }
  const inp = h('input', { type: 'text', value: value ?? '', placeholder: ask.hold || HOLD[ask.type], spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', 'aria-label': ask.label.replace(/[$\\]/g, '') }), echo = h('span', { class: 'echo' });
  const show = () => { const s = inp.value.trim(); if (!s || ask.type === 'ivals' || ask.type === 'set') { echo.textContent = ''; return; } const t = preview(s.replace(/^\s*[A-Za-z](?:'|\([a-z]\))?\s*=/, '')); echo.classList.toggle('odd', t === null); if (t === null) echo.textContent = '…'; else if (/^-?[\d.]+$/.test(t)) echo.textContent = ''; else echo.innerHTML = texOnly(t); };
  inp.addEventListener('input', () => { onInput(inp.value); show(); }); show();
  return h('div', { class: 'ask', 'data-ask': ask.id, 'data-type': ask.type }, h('label', { math: ask.label }), inp, ask.unit ? h('span', { class: 'unit' }, ask.unit) : null, echo);
}

export class Page {
  constructor(root, app) { this.root = root; this.app = app; }
  get open() { return !!this.q; }
  /** ctx: {mode, run?(vals, ok) -> Promise, done(attempt), close(), title} */
  show(q, st, ctx) {
    Object.assign(this, { q, st, ctx }); st.f ||= {}; st.lines ||= {}; st.help ||= 0; st.commits ||= 0; st.ms ||= 0; st.kept ||= {}; this.t0 = performance.now(); this.busy = false; this.fin = null;
    const p = this.el = h('section', { class: 'page', role: 'dialog', 'aria-label': 'Notebook page' }); this.root.replaceChildren(p); this.root.className = `on ${ctx.mode}`; this.render(); this.app.audio.fx('page');
  }
  clock() { const n = performance.now(); if (this.st && !document.hidden) this.st.ms += Math.min(n - this.t0, 5000); this.t0 = n; }
  render() {
    const { q, st, ctx } = this, el = this.el, sc = el.scrollTop; const again = st.commits || st.help;
    const body = [h('header', {}, h('h2', {}, ctx.title || PLACE[q.id] || 'Loose page'), h('button', { class: 'x', onclick: () => this.put(), title: 'Put it down (Esc)' }, 'put it down'))];
    body.push(h('div', { class: 'prompt', math: q.prompt })); if (q.figure === 'trace') body.push(this.fig = trace(q.p));
    body.push(h('button', { class: 'open' + (st.opening ? ' set' : ''), onclick: () => this.moves() }, h('i', {}, 'My first move'), h('span', {}, st.blank && !st.opening ? "I'm blank" : st.opening ? MOVES.find(m => m[0] === st.opening)[1] : 'What would you do first?')));
    if (st.blank) body.push(h('div', { class: 'note' }, h('p', {}, 'On the paper, before anything else:'), h('ol', {}, h('li', {}, 'Write down everything the question gives you, with letters for anything that changes.'), h('li', {}, 'Write what it is asking for. Is it a rate, a place, a size, a total, or a formula?'), h('li', {}, 'Do one line that is certainly true, even if you cannot see where it leads.')), h('p', {}, 'Then come back. Leaving and returning is allowed.')));
    const F = h('div', { class: 'asks' }); q.asks.forEach(a => { const f = field(a, st.f[a.id], v => { if (st.f[a.id]?.length > v.length) this.app.save.tally.erased++; else this.app.save.tally.chars++; st.f[a.id] = v; delete st.kept[a.id]; f.classList.remove('ok', 'bad'); $('.why', f)?.remove(); this.app.touch(); }); if (st.kept[a.id] === true) f.classList.add('ok'); else if (st.kept[a.id]) { f.classList.add('bad'); const m = st.kept[a.id]; if (m.msg) f.append(m.told ? h('p', { class: 'why', math: m.msg }) : h('button', { class: 'why ask-why', onclick: () => { m.told = true; st.help++; this.app.touch(); this.render(); } }, 'why?')); } F.append(f); }); body.push(F);
    this.msg = h('p', { class: 'msg', 'aria-live': 'polite', math: st.msg || '' }); body.push(this.msg);
    if (!this.fin) body.push(h('div', { class: 'act' }, h('button', { class: 'go', onclick: () => this.commit() }, ctx.run ? 'Let it move' : 'Commit'), q.trace.length && (again || st.lines.on) ? h('button', { onclick: () => { st.lines.on = true; this.app.touch(); this.render(); $('.lines input', el)?.focus(); } }, 'Check a line') : null, h('button', { onclick: () => this.help() }, st.help ? 'More help' : 'Help')));
    if (st.lines.on && !this.fin) body.push(this.linesBox());
    if (st.helpN) { const hb = h('div', { class: 'help' }); q.help.slice(0, st.helpN).forEach(x => hb.append(typeof x === 'string' ? h('p', { math: x }) : picture(x))); if (st.helpN > q.help.length) hb.append(this.worked()); body.push(hb); }
    if (this.fin) body.push(this.after());
    if (ctx.last && !this.fin) body.push(st.sawLast ? h('div', { class: 'help' }, h('h3', {}, 'Last time, with other numbers'), h('p', { math: ctx.last.prompt }), this.worked(ctx.last)) : h('button', { class: 'back', onclick: () => { st.sawLast = true; st.help++; this.app.touch(); this.render(); } }, 'see the last one worked (counts as help)'));
    if (!again && !this.fin) body.push(h('p', { class: 'foot' }, 'Do the work on paper. Only the results go here. Write 5pi/6, sqrt(3), e^(2x), inf.'));
    el.replaceChildren(...body); el.scrollTop = sc;
  }
  worked(q = this.q) { return h('div', { class: 'worked' }, h('h3', {}, 'Worked'), h('p', { math: q.solution }), h('h3', {}, 'Where the points are'), h('ul', {}, q.rubric.map(r => h('li', { math: r })))); }
  moves() {
    const { st } = this, s = h('div', { class: 'moves' }, h('h3', {}, 'First move'), h('p', {}, 'The list is always the same. It is not a hint.'), h('div', { class: 'list' }, MOVES.map(([id, t]) => h('button', { class: st.opening === id ? 'sel' : '', onclick: () => { if (!st.firstOpen) st.firstOpen = id; st.opening = id; this.app.touch(); this.app.audio.fx('chalk'); this.render(); } }, t)), h('button', { class: 'blank', onclick: () => { st.blank = true; this.app.touch(); this.render(); } }, "I'm blank")), h('button', { class: 'back', onclick: () => this.render() }, 'back')); this.el.replaceChildren(s); $('button', s).focus();
  }
  linesBox() {
    const { q, st } = this, b = h('div', { class: 'lines' }, h('h3', {}, 'One line at a time')); if (!q.trace.length) { b.append(h('p', {}, 'This one is short enough that the answer is the line.')); return b; }
    for (const t of q.trace) { const got = st.lines[t.id]; const f = field(t, got?.v, v => { st.lines[t.id] = { v }; this.app.touch(); }); if (got?.ok) { f.classList.add('ok'); f.querySelectorAll('input').forEach(i => { i.disabled = true; }); b.append(f); continue; } const out = h('p', { class: 'why', math: got?.msg || '' }); f.append(h('button', { onclick: () => { const r = check(t, st.lines[t.id]?.v ?? ''); if (r.r === 'blank') return; const rec = st.lines[t.id]; if (r.r === 'unreadable') { rec.msg = r.msg; } else { st.lineN = (st.lineN || 0) + 1; const ok = r.r === 'ok' || (r.r === 'noC' && t.okNoC); rec.ok = ok; rec.msg = ok ? '' : r.msg || 'Not this line. Everything above it still stands.'; this.app.audio.fx(ok ? 'chalk' : 'no'); } this.app.touch(); this.render(); } }, 'check')); b.append(f, out); break; }
    if (q.trace.every(t => st.lines[t.id]?.ok)) b.append(h('p', { class: 'why' }, 'Those lines all hold. What is left is the last step.')); return b;
  }
  help() { const { q, st } = this; if (st.helpN > q.help.length) return; st.helpN = (st.helpN || 0) + 1; st.help++; if (st.helpN > q.help.length) st.shown = true; this.app.touch(); this.app.audio.fx('page'); this.render(); const hb = $('.help', this.el); (hb.lastElementChild || hb).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  async commit() {
    if (this.busy) return; const { q, st, ctx } = this; this.clock(); const res = q.asks.map(a => [a, check(a, st.f[a.id])]); const gap = res.find(([, r]) => r.r === 'blank'), odd = res.find(([, r]) => r.r === 'unreadable');
    if (gap || odd) { st.msg = ''; this.msg.replaceChildren(); tex(this.msg, gap ? 'There is still a blank on the page.' : odd[1].msg); const f = $(`[data-ask="${(gap || odd)[0].id}"]`, this.el); f.classList.add('nudge'); setTimeout(() => f.classList.remove('nudge'), 500); $('input', f)?.focus(); return; }
    st.commits++; const ok = res.every(([, r]) => r.r === 'ok'), vals = Object.fromEntries(res.map(([a, r]) => [a.id, r.v])); this.app.audio.fx('commit'); this.busy = true;
    if (ctx.run) { this.root.classList.add('running'); await ctx.run(vals, ok, this); this.root.classList.remove('running'); } if (this.q !== q) return; this.busy = false;
    if (!ok) { this.app.audio.fx('no'); res.forEach(([a, r]) => { st.kept[a.id] = r.r === 'ok' ? true : { msg: r.msg || '', told: r.r === 'near' || r.r === 'noC' }; }); const n = res.filter(([, r]) => r.r !== 'ok').length; st.msg = n === res.length ? 'It does not hold.' : n === 1 ? 'Nearly all of it holds. One part does not.' : 'Some of it holds.'; this.app.save.tally.wrongs.push([Date.now(), q.id]); if (q.id === 'line') this.app.save.tally.ropes++; this.app.touch(true); this.render(); return; }
    st.msg = ''; this.fin = this.attempt(true, res); ctx.done(this.fin, this); if (this.q === q && !ctx.closes) this.render();
  }
  attempt(solved, res) { const { q, st, ctx } = this, op = st.firstOpen || null; return { t: Date.now(), pid: q.id, seed: q.seed, mode: ctx.mode, main: q.main, opening: op, openingOk: op ? q.opening.includes(op) : null, blank: !!st.blank, asks: Object.fromEntries((res || q.asks.map(a => [a, check(a, st.f[a.id])])).map(([a, r]) => [a.id, { skill: a.skill, ok: r.r === 'ok' }])), commits: st.commits, limit: q.commits, help: st.help, lines: st.lineN || 0, shown: !!st.shown, solved, ms: Math.round(st.ms) }; }
  after() { const { q } = this, a = this.fin, w = h('div', { class: 'fin' }); w.append(h('h3', {}, a.help || a.lines ? 'It holds. You had help with it.' : a.commits > q.commits ? 'It holds, after a few goes.' : 'It holds.')); if (a.opening) w.append(h('p', {}, a.openingOk ? 'Your first move was a sound one.' : 'Your first move would not have got here on its own. What did you see that changed your mind?')); w.append(this.worked(), h('div', { class: 'act' }, this.ctx.again ? h('button', { class: 'go', onclick: () => this.ctx.again() }, 'Fresh numbers') : null, h('button', { onclick: () => this.put() }, 'Put it down'))); return w; }
  put() { if (this.busy || !this.q) return; this.clock(); const { ctx, fin, st } = this; if (!fin && (st.commits || st.shown)) ctx.left?.(this.attempt(false)); this.q = null; this.st = null; this.root.className = ''; this.root.replaceChildren(); this.app.touch(true); ctx.close?.(); }
}
export { SKILL };
