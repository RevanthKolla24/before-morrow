/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// A small, forgiving maths parser: text -> tree -> number / LaTeX.
// Written for handwriting habits: 2sin x, 5pi/6 - sqrt3, sin^2(x), e^(3x), |x|, ln2/3.

const FN = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
  arcsec: x => Math.acos(1 / x), arccsc: x => Math.asin(1 / x), arccot: x => Math.PI / 2 - Math.atan(x),
  ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
};
const ALIAS = { asin: 'arcsin', acos: 'arccos', atan: 'arctan', asec: 'arcsec', root: 'sqrt' };
const INV = { sin: 'arcsin', cos: 'arccos', tan: 'arctan', sec: 'arcsec', csc: 'arccsc', cot: 'arccot' };
const NAMES = [...Object.keys(FN), ...Object.keys(ALIAS), 'pi', 'infinity', 'inf'].sort((a, b) => b.length - a.length);

export class MathError extends Error {}

const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };

function normalise(s) {
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')');
  return s.replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/π/g, ' pi ')
    .replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/∞/g, ' inf ').replace(/[[{]/g, '(').replace(/[\]}]/g, ')')
    .replace(/\*\*/g, '^').replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)');
}

function lex(src) {
  const s = normalise(src), out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new MathError('There is a stray decimal point.');
      out.push({ t: 'num', v: parseFloat(m[1]) }); i += m[1].length; continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      const rest = s.slice(i).toLowerCase();
      const n = NAMES.find(k => rest.startsWith(k));
      if (n) {
        i += n.length;
        if (n === 'pi') out.push({ t: 'const', v: Math.PI, tex: '\\pi' });
        else if (n === 'inf' || n === 'infinity') out.push({ t: 'const', v: Infinity, tex: '\\infty' });
        else out.push({ t: 'fn', v: ALIAS[n] || n });
        continue;
      }
      if (c === 'e') out.push({ t: 'const', v: Math.E, tex: 'e' });
      else out.push({ t: 'var', v: c });
      i++; continue;
    }
    if ('+-*/^()|,!'.includes(c)) { out.push({ t: c }); i++; continue; }
    throw new MathError(`I can't read “${c}”.`);
  }
  return out;
}

// Grammar: sum > product (implicit binds like *) > unary > power > atom
export function parse(src) {
  const tk = lex(src); let p = 0, bars = 0;
  const peek = () => tk[p], is = t => peek() && peek().t === t;
  const need = t => { if (!is(t)) throw new MathError(t === ')' ? 'A bracket is still open.' : 'Something is missing here.'); p++; };
  function sum() {
    let a = prod();
    while (is('+') || is('-')) { const o = tk[p++].t; a = { k: o, a, b: prod() }; }
    return a;
  }
  const startsAtom = () => peek() && (['num', 'const', 'var', 'fn', '('].includes(peek().t) || (is('|') && !bars));
  function prod() {
    let a = unary();
    for (;;) {
      if (is('*')) { p++; a = { k: '*', a, b: unary() }; }
      else if (is('/')) { p++; a = { k: '/', a, b: unary() }; }
      else if (startsAtom()) a = { k: '*', a, b: power(), imp: true };
      else return a;
    }
  }
  function unary() {
    if (is('-')) { p++; return { k: 'neg', a: unary() }; }
    if (is('+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const b = atom();
    if (is('^')) { p++; return { k: '^', a: b, b: unary() }; }
    return b;
  }
  // argument of a function written without brackets: sin 3x, ln x, sqrt 3, cos pi/6 reads as (cos pi)/6
  function bare() {
    let a = unary();
    while (peek() && ['num', 'const', 'var'].includes(peek().t)) a = { k: '*', a, b: power(), imp: true };
    return a;
  }
  function atom() {
    const t = peek();
    if (!t) throw new MathError('It stops partway through.');
    if (t.t === 'num') { p++; return { k: 'num', v: t.v }; }
    if (t.t === 'const') { p++; return { k: 'const', v: t.v, tex: t.tex }; }
    if (t.t === 'var') { p++; return { k: 'var', v: t.v }; }
    if (t.t === '(') { p++; const sv = bars; bars = 0; const a = sum(); need(')'); bars = sv; return { k: 'grp', a }; }
    if (t.t === '|') { p++; bars++; const a = sum(); bars--; need('|'); return { k: 'fn', f: 'abs', a }; }
    if (t.t === 'fn') {
      p++; let f = t.v, pow = null;
      if (is('^')) {
        p++;
        pow = unaryNum();
        if (INV[f] && pow.k === 'neg' && pow.a.k === 'num' && pow.a.v === 1) { f = INV[f]; pow = null; }
      }
      const a = is('(') ? atom().a : (f === 'sqrt' || f === 'cbrt') ? power() : bare();
      const n = { k: 'fn', f, a };
      return pow ? { k: '^', a: n, b: pow, fnpow: true } : n;
    }
    throw new MathError('Something is out of place.');
  }
  function unaryNum() {
    if (is('-')) { p++; return { k: 'neg', a: unaryNum() }; }
    if (is('(')) { const a = atom().a; return a; }
    if (is('num') || is('var')) return atom();
    throw new MathError('That power is unfinished.');
  }
  if (!tk.length) throw new MathError('Nothing written yet.');
  const r = sum();
  if (p < tk.length) throw new MathError(is(')') ? 'There is an extra closing bracket.' : 'Something is out of place.');
  return r;
}

export function evaluate(n, env = {}) {
  switch (n.k) {
    case 'num': case 'const': return n.v;
    case 'var': if (n.v in env) return env[n.v]; throw new MathError(`What is ${n.v}?`);
    case 'grp': return evaluate(n.a, env);
    case 'neg': return -evaluate(n.a, env);
    case '+': return evaluate(n.a, env) + evaluate(n.b, env);
    case '-': return evaluate(n.a, env) - evaluate(n.b, env);
    case '*': return evaluate(n.a, env) * evaluate(n.b, env);
    case '/': return evaluate(n.a, env) / evaluate(n.b, env);
    case '^': {
      const a = evaluate(n.a, env), b = evaluate(n.b, env);
      if (a < 0 && !Number.isInteger(b)) { // real odd roots: x^(1/3) for x < 0
        for (const d of [3, 5, 7]) { const m = b * d; if (Math.abs(m - Math.round(m)) < 1e-9) return (Math.round(m) % 2 ? -1 : 1) * Math.pow(-a, b); }
      }
      return Math.pow(a, b);
    }
    case 'fn': return FN[n.f](evaluate(n.a, env));
  }
}

export function variables(n, set = new Set()) {
  if (n.k === 'var') set.add(n.v);
  if (n.a) variables(n.a, set); if (n.b) variables(n.b, set);
  return set;
}

const PREC = { '+': 1, '-': 1, '*': 2, neg: 2, '/': 3, '^': 4 };
export function toTex(n, ctx = 0) {
  const wrap = (s, pr) => pr < ctx ? `\\left(${s}\\right)` : s;
  switch (n.k) {
    case 'num': return String(n.v);
    case 'const': return n.tex;
    case 'var': return n.v;
    case 'grp': return ctx <= 0 ? toTex(n.a) : `\\left(${toTex(n.a)}\\right)`;
    case 'neg': return wrap('-' + toTex(n.a, 2), 2);
    case '+': return wrap(toTex(n.a, 1) + '+' + toTex(n.b, 1), 1);
    case '-': return wrap(toTex(n.a, 1) + '-' + toTex(n.b, 2), 1);
    case '*': {
      const a = toTex(n.a, 2), b = toTex(n.b, 2);
      return wrap(a + (/^[\d]/.test(b) ? '\\cdot ' : '\\,') + b, 2);
    }
    case '/': return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
    case '^': return n.fnpow ? fnTex(n.a, toTex(n.b)) : `{${toTex(n.a, 5)}}^{${toTex(n.b)}}`;
    case 'fn': return fnTex(n);
  }
}
function fnTex(n, pow) {
  const a = toTex(n.a), sup = pow ? `^{${pow}}` : '';
  if (n.f === 'sqrt') return `\\sqrt{${a}}${sup}`;
  if (n.f === 'cbrt') return `\\sqrt[3]{${a}}${sup}`;
  if (n.f === 'abs') return `\\left|${a}\\right|${sup}`;
  const nm = ['arcsec', 'arccsc', 'arccot'].includes(n.f) ? `\\operatorname{${n.f}}` : '\\' + n.f;
  return `${nm}${sup}\\left(${a}\\right)`;
}

// ---------- checking ----------
const same = (a, b, tol = 1e-8) => a === b || Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** kinds: ok | near | wrong | unreadable. `near` = right value, not exact. */
export function checkNumber(text, answer) {
  let v;
  if (/^\s*(dne|none|does not exist)\s*$/i.test(text)) return { r: answer === 'DNE' ? 'ok' : 'wrong', v: 'DNE' };
  try {
    const n = parse(text), vs = variables(n);
    if (vs.size) return { r: 'unreadable', msg: `This should be a number, but it still has ${[...vs].join(', ')} in it.` };
    v = evaluate(n);
  } catch (e) { return { r: 'unreadable', msg: e.message }; }
  if (Number.isNaN(v)) return { r: 'unreadable', msg: 'That has no real value.' };
  if (answer === 'DNE') return { r: 'wrong', v };
  if (same(v, answer)) return { r: 'ok', v };
  if (Number.isFinite(v) && Number.isFinite(answer) && Math.abs(v - answer) <= 0.006 * Math.max(0.5, Math.abs(answer))) return { r: 'near', v };
  return { r: 'wrong', v };
}

/** Equivalence by sampling. dom: {x:[lo,hi], ...}. upToConst: antiderivatives. */
export function checkExpr(text, answer, dom, { upToConst = false } = {}) {
  let n;
  try { n = parse(text.replace(/^\s*[A-Za-z](?:'|\([a-z]\))?\s*(?:\([a-z]\)\s*)?=/, '')); } catch (e) { return { r: 'unreadable', msg: e.message }; }
  const names = Object.keys(dom), vs = variables(n);
  const extra = [...vs].filter(v => !names.includes(v) && !(upToConst && (v === 'C' || v === 'c')));
  if (extra.length) return { r: 'unreadable', msg: `I don't know what ${extra.join(', ')} is here. Use ${names.join(', ')}.` };
  const ans = typeof answer === 'function' ? answer : (p => { const t = parse(answer); return evaluate(t, p); });
  let used = 0, bad = 0, base = null;
  for (let i = 0; i < 24; i++) {
    const env = { C: 0, c: 0 };
    names.forEach((k, j) => { const [a, b] = dom[k], u = ((i + 0.37) * (0.6180339887 + 0.137 * j)) % 1; env[k] = a + (b - a) * u; });
    let g, h; try { g = evaluate(n, env); h = ans(env); } catch (e) { return { r: 'unreadable', msg: e.message }; }
    if (!Number.isFinite(h)) continue;
    used++;
    if (!Number.isFinite(g)) { bad++; continue; }
    if (upToConst) { if (base === null) base = g - h; else if (!same(g - h, base, 1e-7)) bad++; }
    else if (!same(g, h, 1e-7)) bad++;
  }
  if (used < 4) throw new Error('bad domain for checkExpr');
  if (bad) return { r: 'wrong', fn: env => evaluate(n, { C: 0, c: 0, ...env }) };
  if (upToConst && !vs.has('C') && !vs.has('c')) return { r: 'noC' };
  return { r: 'ok' };
}

/** "(-inf, -4) U (0, 4sqrt3)" → sorted pairs. */
export function parseIntervals(text) {
  if (/^\s*none\s*$/i.test(text)) return [];
  const parts = text.replace(/∪/g, ' U ').split(/\s+(?:U|u|or|and)\s+|(?<=[)\]])\s*,\s*(?=[([])|(?<=[)\]])\s*[Uu]\s*(?=[([])/).filter(s => s.trim());
  return parts.map(s => {
    const m = /^\s*([([])(.*)([)\]])\s*$/s.exec(s);
    if (!m) throw new MathError('Write intervals like (0, 3) or (-inf, 2) U (5, inf).');
    let d = 0, cut = -1; [...m[2]].forEach((c, i) => { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) cut = i; });
    if (cut < 0) throw new MathError('An interval needs two ends and a comma.');
    return [evaluate(parse(m[2].slice(0, cut))), evaluate(parse(m[2].slice(cut + 1)))];
  }).sort((a, b) => a[0] - b[0]);
}
export function checkIntervals(text, answer) {
  let g; try { g = parseIntervals(text); } catch (e) { return { r: 'unreadable', msg: e.message }; }
  if (g.some(([a, b]) => !(a < b))) return { r: 'unreadable', msg: 'One interval runs backwards.' };
  const ok = g.length === answer.length && g.every(([a, b], i) => same(a, answer[i][0]) && same(b, answer[i][1]));
  return { r: ok ? 'ok' : 'wrong', v: g };
}
/** "-2, 0, 5" as an unordered set of exact numbers. */
export function checkSet(text, answer) {
  if (/^\s*none\s*$/i.test(text)) return { r: answer.length ? 'wrong' : 'ok', v: [] };
  let g;
  try { g = text.split(/,|\band\b|;/).filter(s => s.trim()).map(s => evaluate(parse(s.replace(/^\s*[a-z]\s*=/i, '')))); }
  catch (e) { return { r: 'unreadable', msg: e.message }; }
  const left = [...answer]; let extra = 0;
  g.forEach(v => { const i = left.findIndex(a => same(a, v)); if (i >= 0) left.splice(i, 1); else extra++; });
  return { r: !left.length && !extra ? 'ok' : 'wrong', v: g, missing: left.length, extra };
}

export function preview(text) {
  try {
    const t = text.trim(); if (!t) return '';
    return toTex(parse(t));
  } catch { return null; }
}
export { same };
