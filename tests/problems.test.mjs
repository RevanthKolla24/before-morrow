/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import test from 'node:test'; import assert from 'node:assert/strict';
import { ALL, STILLS, POOL, problem, check, MOVE, SKILL, TESTED_BY } from '../src/math/index.js';
import { fnOf, deriv, integrate, plain } from './tex.mjs';
const N = 60, seeds = [...Array(N).keys()];
const close = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m}: ${a} vs ${b}`);
const dd = p => /\$\$([\s\S]*?)\$\$/.exec(p.prompt)[1];
const A = (p, id) => p.asks.find(a => a.id === id).answer;
const val = (ans, env) => typeof ans === 'function' ? ans(env) : ans;

test('every problem is well formed and every built skill exists', () => {
  for (const id in ALL) for (const s of seeds) {
    const p = problem(id, s); assert.ok(p.prompt && p.solution && p.rubric.length >= 2 && p.help.length >= 2, id);
    assert.ok(p.opening.every(o => MOVE[o]), id); assert.ok(SKILL[p.main], id);
    for (const a of [...p.asks, ...p.trace]) {
      assert.ok(SKILL[a.skill], id + a.id);
      if (a.type === 'num') assert.ok(a.answer === Infinity || Number.isFinite(a.answer), `${id} ${s} ${a.id}`);
      if (a.type === 'pick') { assert.ok(a.options[a.answer]); assert.equal(check(a, a.answer).r, 'ok'); }
    }
    for (const t of [p.prompt, p.solution, ...p.asks.map(a => a.label)]) { assert.ok(!/NaN|undefined|null|Infinity/.test(t), `${id} ${s}: ${t}`); assert.equal((t.match(/\$/g) || []).length % 2, 0, id); }
  }
});
test('infinity has a sign', () => { const p = problem('hole', 1).asks[1]; assert.equal(check(p, '-inf').r, 'wrong'); assert.ok(check(p, '-inf').msg); assert.equal(check(p, 'inf').r, 'ok'); });
test('a diagnosis never fires on a right answer, and diagnosed answers are wrong', () => {
  for (const id in ALL) for (const s of seeds) for (const a of [...problem(id, s).asks, ...problem(id, s).trace]) for (const [t] of a.diag || []) {
    if (typeof t === 'number' && Math.abs(t - a.answer) < 1e-12) assert.equal(check(a, String(t)).r, 'ok'); // a right answer is accepted before any diagnosis is read
    if (typeof t === 'string') { const r = check(a, t).r; assert.ok(['wrong', 'ok'].includes(r), `${id} ${a.id} "${t}" ${r}`); assert.equal(r, 'wrong', `${id} seed ${s} ask ${a.id}: "${t}" is actually right`); }
  }
});
test('derivatives match the printed function', () => {
  for (const id of ['powers', 'nest', 'arc-exp', 'russian', 'both-moving', 'four-terms', 'three-turns']) for (const s of seeds) {
    const p = problem(id, s), y = fnOf(dd(p).split('=').slice(1).join('=').replace(/\\qquad\(x>0\)/, '').replace(/\.$/, '')), a = p.asks[0];
    for (const u of [.2, .5, .8]) { const x = a.dom.x[0] + u * (a.dom.x[1] - a.dom.x[0]); close(a.answer({ x }), deriv(y, x), 1e-6, `${id} ${s}`); }
  }
});
test('limits match the printed expression', () => {
  for (const id of ['conj', 'trig-lim', 'twice', 'one-power']) for (const s of seeds) {
    const p = problem(id, s), m = /\\lim_\{x\\to ?([^}]*)\}([\s\S]*?)\.?$/.exec(dd(p)), f = fnOf(m[2]);
    const v = m[1].includes('infty') ? f(1e6) : (f(+m[1] + 1e-3) + f(+m[1] - 1e-3)) / 2;
    close(v, p.asks[0].answer, m[1].includes('infty') ? 1e-3 : 3e-3, `${id} ${s}`);
  }
});
test('asymptotes, holes, seams', () => {
  for (const s of seeds) {
    let p = problem('asym', s), f = fnOf(dd(p).replace(/^f\(x\)=/, '').replace(/\.$/, '')); const e = p.asks[0].answer;
    for (const v of [f(1e7), f(-1e7)]) assert.ok(e.some(w => Math.abs(w - v) < 1e-4)); assert.ok(e.length <= 2);
    p = problem('hole', s); f = fnOf(dd(p).replace(/^f\(x\)=/, '').replace(/\.$/, '')); assert.ok(f(p.asks[0].answer[0] + 1e-8) > 1e6);
    p = problem('patch', s); const m = /cases\}([\s\S]*?)& x<(\d)[\s\S]*?ax\+(\d)/.exec(dd(p)), g = fnOf(m[1]), c = +m[2]; close((g(c + 1e-5) + g(c - 1e-5)) / 2, p.asks[0].answer * c + +m[3], 1e-4, 'patch');
    p = problem('ivt', s); const h = fnOf(/solution of \$(.*?)=0/.exec(p.prompt)[1]); const good = [[0, 1], [1, 2], [2, 3]].filter(([a, b]) => h(a) * h(b) < 0); assert.deepEqual(p.asks[0].answer, good); assert.ok(good.length);
    for (const x of [0, 1, 2, 3]) assert.notEqual(h(x), 0);
  }
});
test('integrals match the printed integrand', () => {
  for (const id of ['split', 'swap']) for (const s of seeds) {
    const p = problem(id, s), m = /\\int_(\d)\^(\{.*?\}(?=[\\(])|\{\d\})([\s\S]*?)(\\,)?dx/.exec(dd(p)), f = fnOf(m[3]), b = fnOf(m[2].slice(1, -1))(0);
    close(integrate(f, +m[1], b * (1 - (id === 'swap' ? 1e-12 : 0))), p.asks[0].answer, 1e-6, `${id} ${s}`);
  }
  for (const id of ['plain', 'leftover']) for (const s of seeds) { const p = problem(id, s), f = fnOf(/\\int([\s\S]*?)(\\,)?dx/.exec(dd(p))[1]), a = p.asks[0]; for (const x of [.3, .7]) close(deriv(z => a.answer({ x: z }), x), f(x), 1e-6, id + s); }
  for (const s of seeds) {
    const p = problem('moving-end', s), m = /\\int_\{(.*?)\}\^\{(.*?)\}([\s\S]*?)\\,dt/.exec(dd(p)), lo = fnOf(m[1]), hi = fnOf(m[2]), f = fnOf(m[3], 't');
    for (const x of [.4, 1.1]) close(p.asks[0].answer({ x }), deriv(z => integrate(f, lo(z), hi(z), 400), x, 1e-3), 1e-6, 'moving-end' + s);
  }
});
test('sums become the right integral', () => { for (const s of seeds) {
  const p = problem('sum-int', s), m = /int_\{(\d)\}.*?\\sum_\{k=1\}\^\{N\}([\s\S]*?)\\cdot\\frac\{(\d)\}\{N\}/.exec(dd(p)); const M = 4000, w = +m[3], src = plain(m[2]);
  let S = 0; const f = fnOf(src.replace(/N/g, 'n').replace(/k/g, 'x').replace(/n/g, String(M)).replace(/l4000/g, 'ln')); for (let k = 1; k <= M; k++) S += f(k) * w / M;
  close(S, integrate(x => p.asks[1].answer({ x }), +m[1], p.asks[0].answer), 5e-3, 'sum-int' + s); } });
test('implicit, inverse, definition', () => { for (const s of seeds) {
  let p = problem('curve', s); const m = /curve \$(.*?)=(-?\d+)\$ passes through \$\((\d),(-?\d)\)/.exec(p.prompt), n = plain(m[1]); const x0 = +m[3], y0 = +m[4];
  const F = (x, y) => fnOf(n.replace(/y/g, `(${y})`))(x), h = 1e-5; close(F(x0, y0), +m[2], 1e-9, 'on curve'); const sl = -(F(x0 + h, y0) - F(x0 - h, y0)) / (F(x0, y0 + h) - F(x0, y0 - h)); close(p.asks[0].answer, sl, 1e-5, 'curve' + s); close(p.asks[1].answer({ x: x0 }), y0, 1e-9, 'line');
  p = problem('define', s); const g = fnOf(/f\(x\)=(.*?)\$/.exec(p.prompt)[1]), a = +/f'\((\d)\)/.exec(p.prompt)[1]; close(p.asks[0].answer, deriv(g, a), 1e-7, 'define'); close(p.asks[1].answer({ x: a }), g(a), 1e-9, 'pt'); close(p.asks[1].answer({ x: a + 1 }) - g(a), p.asks[0].answer, 1e-9, 'slope');
  p = problem('mirror', s); const q = /f\((\d)\)=(\d)\$ and \$f'\(\d\)=(-?\d)/.exec(p.prompt).slice(1).map(Number); const G = x => x * (q[1] + q[2] * (x - q[0])) + x; const L = p.asks[0].answer; close(L({ x: G(q[0]) }), q[0], 1e-9, 'mirror pt'); close((L({ x: 1 }) - L({ x: 0 })) * deriv(G, q[0]), 1, 1e-6, 'mirror slope'); } });
test('rates by moving time a little', () => { for (const s of seeds) {
  let p = problem('shadow', s); let [po, d, v, H] = [/post \$(\d+)/, /stands \$(\d+)/, /at \$(\d+)\$ ft\/s/, /lamp is \$(\d+)/].map(r => +r.exec(p.prompt)[1]); let S = t => { const h = H - v * t; return po * d / (h - po); }; close(p.asks[0].answer, deriv(S, 0), 1e-6, 'shadow');
  p = problem('drain', s); const [q, TH, R, h] = [/at \$(\d+)\$ cubic/, /tank is \$(\d+)/, /and \$(\d+)\$ ft in radius/, /when it is \$(\d+)/].map(r => +r.exec(p.prompt)[1]); const V0 = Math.PI * (R / TH) ** 2 * h ** 3 / 3; close(p.asks[0].answer, -deriv(t => Math.cbrt((V0 - q * t) * 3 * TH * TH / (Math.PI * R * R)), 0), 1e-6, 'drain');
  p = problem('line', s); const [HH, vv, D] = [/ring on the quay, \$(\d+)/, /steady \$(.*?)\$ metres/, /when it is \$(\d+)/].map(r => fnOf(r.exec(p.prompt)[1])(0)); const L0 = Math.hypot(HH, D); close(p.asks[0].answer, -deriv(t => Math.sqrt((L0 - vv * t) ** 2 - HH * HH), 0), 1e-6, 'line'); } });
test('extremes by brute force', () => { for (const s of seeds) {
  const scan = (f, a, b) => { let M = [-1e9], m = [1e9]; for (let i = 0; i <= 20000; i++) { const x = a + (b - a) * i / 20000, y = f(x); if (y > M[0]) M = [y, x]; if (y < m[0]) m = [y, x]; } return { M, m }; };
  let p = problem('wheel', s), z = scan(fnOf(/h\(x\)=([\s\S]*?),\\qquad/.exec(dd(p))[1]), 0, Math.PI); close(A(p, 'hv'), z.M[0], 1e-6, 'w'); close(A(p, 'hx'), z.M[1], 1e-3, 'w'); close(A(p, 'lv'), z.m[0], 1e-6, 'w'); close(A(p, 'lx'), z.m[1], 1e-3, 'w');
  p = problem('ends', s); const iv = /on \$\[(-?\d),(\d)\]/.exec(p.prompt); z = scan(fnOf(dd(p).replace('f(x)=', '')), +iv[1], +iv[2]); close(A(p, 'M'), z.M[0], 1e-5, 'ends'); close(A(p, 'm'), z.m[0], 1e-5, 'ends');
  p = problem('runner', s); const T = p.asks[0].answer, dom = p.asks[1].answer[0]; z = scan(x => T({ x }), ...dom); close(A(p, 't'), z.m[0], 1e-6, 'r'); close(A(p, 'x'), z.m[1], 1e-3, 'r');
  p = problem('wave', s); const y = fnOf(dd(p).replace('y=', '')); z = scan(x => deriv(y, x, 1e-3), 0, 12); close(A(p, 'x'), z.m[1], 2e-3, 'wave'); close(A(p, 'm'), z.m[0], 1e-6, 'wave');
  p = problem('closest', s); const c = +/\((\d),0\)/.exec(p.prompt)[1]; z = scan(x => Math.hypot(x - c, Math.sqrt(x)), 0, 12); close(A(p, 'x'), z.m[1], 2e-3, 'c'); close(A(p, 'd'), z.m[0], 1e-6, 'c');
  p = problem('box', s); if (/open-topped/.test(p.prompt)) { const V = +/hold \$(\d+)/.exec(p.prompt)[1]; z = scan(x => x * x + 4 * x * V / x ** 2, 1, 25); close(A(p, 'x'), z.m[1], 2e-3, 'box'); close(A(p, 'h'), V / A(p, 'x') ** 2, 1e-9, 'box'); } else { const H = +/y=(\d+)-x/.exec(p.prompt)[1]; z = scan(x => 2 * x * (H - x * x), 0, Math.sqrt(H)); close(A(p, 'M'), z.M[0], 1e-5, 'rect'); } } });
test('bending and slope intervals', () => { for (const s of seeds) { const p = problem('bend', s), m = dd(p).split(',\\qquad'), d1 = fnOf(m[0].split('=').slice(1).join('=')), d2 = fnOf(m[1].split('=').slice(1).join('=').replace(/\.$/, ''));
  for (let x = -20; x < 20; x += .173) { close(d2(x), deriv(d1, x), 1e-6, "f'' is the derivative of f'"); const inn = iv => iv.some(([a, b]) => a < x && x < b); assert.equal(inn(A(p, 'u')), d2(x) > 0); assert.equal(inn(A(p, 'd')), d1(x) < 0); } } });
test('trace, area, history', () => { for (const s of seeds) {
  let p = problem('crane', s); const { t, v } = p.p, f = x => { let i = t.findIndex(q => q > x) - 1; if (i < 0) return 0; return v[i] + (v[i + 1] - v[i]) * (x - t[i]) / (t[i + 1] - t[i]); }; const H = [0]; let best = [0, 0], fast = 0; const n = 12000, dt = t[6] / n; for (let i = 0; i < n; i++) { H.push(H[i] + f((i + .5) * dt) * dt); if (H[i + 1] > best[0] + 1e-9) best = [H[i + 1], (i + 1) * dt]; fast = Math.max(fast, Math.abs(f(i * dt))); }
  close(A(p, 'top'), best[1], 2e-3, 'crane'); close(A(p, 'net'), H[n], 1e-6, 'crane'); const [a, b] = A(p, 'fast')[0]; close(Math.abs(f((a + b) / 2)), fast, 1e-9, 'fast');
  p = problem('between', s); const q = /y=(.*?)\$ and \$y=(.*?)\$/.exec(p.prompt).slice(1).map(z => fnOf(z)); const [a1, b1] = p.trace[0].answer; close(q[0](a1), q[1](a1), 1e-9, 'x'); close(q[0](b1), q[1](b1), 1e-9, 'x'); close(A(p, 'A'), integrate(x => q[1](x) - q[0](x), a1, b1), 1e-9, 'area');
  p = problem('back-up', s); const S = A(p, 's'), g = fnOf(/a\(t\)=(.*?)\$/.exec(p.prompt)[1], 't'), v0 = +/v\(0\)=(-?\d)/.exec(p.prompt)[1], s0 = +/s\(0\)=(-?\d)/.exec(p.prompt)[1]; const SS = t => S({ t }); close(SS(0), s0, 1e-9, 's0'); close(deriv(SS, 0), v0, 1e-6, 'v0'); close(deriv(z => deriv(SS, z, 1e-3), 1.3, 1e-3), g(1.3), 1e-5, 'a');
  p = problem('strips', s); const c = +/\{(\d+)\}\{x\+1\}/.exec(p.prompt)[1], L = /left/.test(p.prompt); let R = 0; for (let i = 0; i < 4; i++) R += .5 * c / ((L ? i : i + 1) * .5 + 1); close(A(p, 'S'), R, 1e-9, 'strips'); assert.equal(A(p, 'o') === 0, R > c * Math.log(3));
  p = problem('near', s); const e = fnOf(/estimate \$(.*?)\$\. State/.exec(p.prompt)[1])(0); close(A(p, 'e'), e, .01, 'near'); } });
test('values from identities', () => { for (const s of seeds) {
  let p = problem('arc-back', s); close(A(p, 'a'), fnOf(dd(p).replace(/\.$/, ''))(0), 1e-9, 'arc');
  p = problem('peel', s); const g = fnOf(/g\(x\)=(.*?)\$/.exec(p.prompt)[1]), hg = fnOf(dd(p).split('=').slice(1).join('=').replace(/,$/, '')); for (const x of [.4, 1.3]) close(p.asks[0].answer({ x: g(x) }), hg(x), 1e-9, 'peel');
  p = problem('one-ratio', s); const m = /-\\dfrac\{(\d+)\}\{(\d+)\}/.exec(p.prompt), q3 = /3\\pi/.test(p.prompt), th = q3 ? 2 * Math.PI - Math.acos(-m[1] / m[2]) : Math.acos(-m[1] / m[2]); close(A(p, 't'), Math.tan(th), 1e-9, 't'); close(A(p, 'd'), Math.sin(2 * th), 1e-9, 'd');
  p = problem('pieces', s); const n = [...p.prompt.matchAll(/dx=(-?\d+)/g)].map(z => +z[1]), k = /\((\d)f\(x\)-(\d)/.exec(p.prompt); close(A(p, 'p'), k[1] * (n[0] - n[1]) - 2 * k[2], 1e-9, 'p'); } });

test('short ones: roots around the circle, corners, inverses, tables', () => { for (const s of seeds) {
  let p = problem('around', s); const [l, r] = dd(p).replace(/\.$/, '').split('='), F = x => fnOf(l)(x) - fnOf(r)(x), xs = p.asks[0].answer; for (const x of xs) close(F(x), 0, 1e-9, 'around ' + dd(p));
  let n = 0; for (let i = 0; i < 6283; i++) { const a = F(i / 1000 + 1.7e-4), b = F(i / 1000 + 1.17e-3); if (a * b < 0 && Math.abs(a - b) < 1) n++; } assert.equal(n, xs.length, 'every root ' + dd(p));
  p = problem('corner', s); const g = (x, a) => Math.cbrt(x * x) * (x - a), a = -Number(/\(x([+-]\d+)\)/.exec(dd(p))[1]), z = p.asks[0].answer.find(q => q !== 0); close((g(z + 1e-5, a) - g(z - 1e-5, a)) / 2e-5, 0, 1e-6, 'corner'); assert.ok(Math.abs((g(1e-9, a) - g(0, a)) / 1e-9) > 100); close(p.trace[0].answer({ x: 2 }), (g(2 + 1e-5, a) - g(2 - 1e-5, a)) / 2e-5, 1e-6, 'corner d');
  p = problem('backwards', s); const f = fnOf(dd(p).replace('f(x)=', '').replace(/\.$/, '')); for (const x of [.5, 2]) close(f(p.asks[1].answer({ x })), x, 1e-9, 'inverse'); const e = p.asks[0].answer[0][0]; assert.ok(Number.isFinite(f(e + 1e-6)) && !Number.isFinite(f(e - 1e-6)));
  p = problem('table', s); const [u, du, v, dv] = [...dd(p).matchAll(/=(-?\d+)/g)].map(q => +q[1]), A1 = x => u + du * x, B1 = x => v + dv * x; close(p.asks[0].answer, deriv(x => A1(x) * B1(x), 0), 1e-6, 'p'); close(p.asks[1].answer, deriv(x => A1(x) / B1(x), 0), 1e-6, 'q'); } });
