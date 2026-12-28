/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import test from 'node:test'; import assert from 'node:assert/strict';
import { SCENES, AFTER, FINALE, NAMES, HELD } from '../src/story.js';
const S = o => ({ n: 0, has: () => false, watches: 0, ropes: 0, end: false, chose: {}, white: false, ...o });
const walk = (L, f) => L.forEach(x => { if (x.do) return; if (x.ask) { assert.ok(x.opts.length >= 2 && x.opts.length <= 3); x.opts.forEach(([t, v, r]) => { assert.ok(t && v); walk(r, f); }); } else f(x); });
test('every line has a known speaker, and every choice leads somewhere', () => {
  const ids = Object.values(SCENES).flat().map(s => s.id); assert.equal(new Set(ids).size, ids.length); const ok = ([who, t]) => { assert.ok(who === '' || NAMES[who], who); assert.ok(typeof t === 'string' && t); };
  for (const id in SCENES) { assert.ok(AFTER[id] && HELD[id], id); SCENES[id].forEach(s => walk(s.say, ok)); }
  for (const i of [undefined, 'faster', 'number']) walk(FINALE(S({ n: 5, chose: { ines: i } })), ok);
});
test('the chapter closes: everyone who can speak has a scene after the end, and none needs a watch or a repeat', () => { const e = S({ n: 5, has: () => true, end: true }); for (const id in AFTER) assert.ok(SCENES[id]?.some(s => s.if(e)), id); });
