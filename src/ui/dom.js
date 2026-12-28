/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import katex from 'katex';
export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, a = {}, ...kids) { const e = document.createElement(tag); for (const k in a) { if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (k === 'html') e.innerHTML = a[k]; else if (k === 'math') tex(e, a[k]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]); } kids.flat(9).forEach(c => c != null && c !== false && e.append(c)); return e; }
const K = (s, d) => katex.renderToString(s, { displayMode: d, throwOnError: false, strict: false, output: 'html' });
/** text with $inline$ and $$display$$ maths, trusted authoring only */
export const tex = (e, s) => { e.innerHTML = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => K(m, true)).replace(/\$([^$]+?)\$([,.;:?!)]*)/g, (_, m, p) => p ? `<span class="nw">${K(m, false)}${p}</span>` : K(m, false)); return e; };
export const texOnly = s => K(s, false);
export const mmss = s => { s = Math.max(0, Math.floor(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
export const day = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const NS = 'http://www.w3.org/2000/svg';
export function svg(tag, a = {}, ...kids) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); kids.flat(9).forEach(c => c != null && e.append(c)); return e; }
