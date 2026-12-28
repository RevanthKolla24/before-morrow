/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Reads the TeX a player actually sees and turns it into something we can evaluate,
// so answers are checked against the printed question and not against the generator's own numbers.
import { parse, evaluate } from '../src/math/expr.js';
export function plain(t) {
  t = t.replace(/\\left|\\right|\\!|\\,|\\;|\\bigl|\\bigr|\\Bigl|\\Bigr|\\displaystyle|\\qquad|\\quad|\\ /g, ' ').replace(/\\(d|t)frac/g, '\\frac').replace(/\\cdot/g, '*')
    .replace(/\\frac(\d)(\d)/g, '\\frac{$1}{$2}').replace(/\\frac(\d)\{/g, '\\frac{$1}{').replace(/\\pi/g, ' pi ').replace(/\\infty/g, ' inf ').replace(/\\sqrt(\d|x)/g, '\\sqrt{$1}');
  const grab = (s, i) => { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; if (s[j] === '}' && !--d) break; } return [s.slice(i + 1, j), j + 1]; };
  let i;
  while ((i = t.indexOf('\\frac{')) >= 0) { const [a, j] = grab(t, i + 5); while (t[j] === ' ') t = t.slice(0, j) + t.slice(j + 1); const [b, k] = grab(t, j); t = t.slice(0, i) + `((${a})/(${b}))` + t.slice(k); }
  while ((i = t.indexOf('\\sqrt[3]{')) >= 0) { const [a, j] = grab(t, i + 8); t = t.slice(0, i) + ` cbrt(${a})` + t.slice(j); }
  while ((i = t.indexOf('\\sqrt{')) >= 0) { const [a, j] = grab(t, i + 5); t = t.slice(0, i) + ` sqrt(${a})` + t.slice(j); }
  return t.replace(/\{/g, '(').replace(/\}/g, ')').replace(/\\([a-z]+)/g, ' $1');
}
export const fnOf = (tex, v = 'x') => { const n = parse(plain(tex)); return x => evaluate(n, { [v]: x }); };
export const deriv = (f, x, h = 1e-5) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
export const integrate = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
