/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import { STILLS } from './stills.js';
import { POOL } from './pool.js';
import { SKILLS } from './skills.js';
export * from './skills.js';
export { check, rng } from './kit.js';
export { preview } from './expr.js';
export { STILLS, POOL };

export const ALL = { ...STILLS, ...POOL };
export const problem = (id, seed) => ({ ...ALL[id](seed), seed });

/** skill -> problem ids that test it in an ask (not merely in a line check). Derived, never declared. */
export const TESTED_BY = (() => {
  const m = Object.fromEntries(SKILLS.map(s => [s.id, []]));
  for (const id in ALL) {
    const seen = new Set();
    for (let s = 0; s < 10; s++) for (const a of ALL[id](s).asks) seen.add(a.skill);
    for (const k of seen) { if (!m[k]) throw new Error(`${id} uses unknown skill ${k}`); m[k].push(id); }
  }
  return m;
})();
export const isBuilt = skill => TESTED_BY[skill].length > 0;
