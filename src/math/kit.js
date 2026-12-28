/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Shared tools for writing problems.
import { checkNumber, checkExpr, checkIntervals, checkSet, parse, evaluate, same } from './expr.js';

export function rng(seed) { // mulberry32
  let a = (seed >>> 0) || 1;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.of = arr => arr[Math.floor(r() * arr.length)];
  r.shuffle = arr => { const c = [...arr]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
  return r;
}
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
/** reduced fraction as TeX */
export function fr(n, d = 1, big = false) {
  if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g;
  return d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\${big ? 'dfrac' : 'tfrac'}{${Math.abs(n)}}{${d}}`;
}
/** coefficient: 1 -> '', -1 -> '-' */
export const co = n => n === 1 ? '' : n === -1 ? '-' : String(n);
/** signed term with + or - in front */
export const sg = (n, tail = '') => n < 0 ? `-${tail && n === -1 ? '' : -n}${tail}` : `+${tail && n === 1 ? '' : n}${tail}`;

// ---- things you can be asked for ----
export const num = (id, label, answer, skill, o = {}) => ({ id, type: 'num', label, answer, skill, ...o });
export const expr = (id, label, answer, dom, skill, o = {}) => ({ id, type: 'expr', label, answer, dom, skill, ...o });
export const ivals = (id, label, answer, skill, o = {}) => ({ id, type: 'ivals', label, answer, skill, ...o });
export const set = (id, label, answer, skill, o = {}) => ({ id, type: 'set', label, answer, skill, ...o });
export const pick = (id, label, options, answer, skill, o = {}) => ({ id, type: 'pick', label, options, answer, skill, ...o });

const generic = {
  near: 'Close enough to see, not exact. Leave it in terms of fractions, roots and $\\pi$.',
  noC: 'Right, but one function is not all of them. What is missing at the end?',
};

/** -> {r:'ok'|'near'|'wrong'|'unreadable'|'noC'|'blank', msg?} */
export function check(ask, raw) {
  if (ask.type === 'pick') {
    if (raw == null || raw === '') return { r: 'blank' };
    const ok = +raw === ask.answer; return { r: ok ? 'ok' : 'wrong', msg: ok ? null : ask.why?.[+raw] };
  }
  const text = String(raw ?? '').trim();
  if (!text) return { r: 'blank' };
  let res;
  if (ask.type === 'num') res = checkNumber(text.replace(/^\s*[a-z]\s*=/i, ''), ask.answer);
  else if (ask.type === 'expr') res = checkExpr(text, ask.answer, ask.dom, ask);
  else if (ask.type === 'ivals') res = checkIntervals(text, ask.answer);
  else res = checkSet(text, ask.answer);
  if (generic[res.r]) return { ...res, msg: generic[res.r] };
  if (res.r === 'wrong') {
    for (const [test, say] of ask.diag || []) {
      let hit = false;
      if (typeof test === 'function') { try { hit = !!test(res.v, res); } catch { hit = false; } }
      else if (typeof test === 'number') hit = typeof res.v === 'number' && Math.abs(res.v - test) <= 1e-3 * Math.max(1, Math.abs(test));
      else if (typeof test === 'string' && ask.type === 'expr') hit = checkExpr(text, test, ask.dom, ask).r === 'ok';
      if (hit) return { ...res, msg: say, known: true };
    }
  }
  return res;
}
export { parse, evaluate, same };
