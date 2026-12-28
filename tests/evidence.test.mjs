/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import test from 'node:test'; import assert from 'node:assert/strict';
import { skillState, allStates, lamp, composeWatch, openings, gaps, nextUp } from '../src/core/evidence.js';
import { SKILLS, isBuilt, problem, rng, TESTED_BY } from '../src/math/index.js';
import { openStore, fresh, pack, unpack, migrate } from '../src/core/save.js';
const D = 864e5, T0 = 1e12;
const at = (pid, seed, day, o = {}) => { const p = problem(pid, seed); return { t: T0 + day * D, pid, seed, mode: 'still', main: p.main, opening: p.opening[0], openingOk: true, commits: 1, limit: p.commits, help: 0, lines: 0, solved: true, asks: Object.fromEntries(p.asks.map(a => [a.id, { skill: a.skill, ok: true }])), ...o }; };
test('repeating one skill a hundred times leaves every other skill untouched', () => {
  const log = [...Array(100)].map((_, i) => at('line', i, i / 200)); const s = allStates(log, T0 + D * 30);
  assert.equal(s['related-rates'].state, 'alone');
  for (const k of SKILLS) if (k.id !== 'related-rates') assert.equal(s[k.id].state, isBuilt(k.id) ? 'untested' : 'unbuilt', k.id);
});
test('same-day repeats never become held; a gap with new numbers does; a gap with the same numbers does not', () => {
  assert.equal(skillState([at('line', 0, 0), at('line', 1, .5)], 'related-rates', T0 + D).state, 'alone');
  assert.equal(skillState([at('line', 0, 0), at('line', 1, 2.1)], 'related-rates', T0 + 3 * D).state, 'held');
  assert.equal(skillState([at('line', 0, 0), at('line', 0, 5)], 'related-rates', T0 + 6 * D).state, 'alone');
  assert.equal(skillState([at('line', 0, 0)], 'related-rates', T0 + 3 * D).due, true);
});
test('help, line checks, extra commits and shown answers are not independent', () => {
  for (const o of [{ help: 1 }, { lines: 1 }, { commits: 3 }, { shown: true }]) { assert.equal(skillState([at('line', 0, 0, o)], 'related-rates').state, 'helped'); assert.equal(lamp([at('line', 0, 0, o)], 'line').c, 'blue'); }
  assert.equal(skillState([at('line', 0, 0, { solved: false, asks: { s: { skill: 'related-rates', ok: false } } })], 'related-rates').state, 'tried');
  assert.equal(skillState([at('line', 0, 0, { help: 1 }), at('line', 1, 5, { help: 2 })], 'related-rates').state, 'helped');
});
test('a Watch credits only the part that was right', () => {
  const a = at('one-ratio', 3, 0, { mode: 'watch', solved: false }), b = at('wheel', 0, 0, { mode: 'watch', solved: false }); b.asks.hv.ok = false;
  const s = allStates([a, b]); assert.equal(s['trig-id'].state, 'alone'); assert.equal(s['unit-circle'].state, 'alone'); assert.equal(s['abs-extrema'].state, 'tried' === s['abs-extrema'].state ? 'tried' : 'helped');
});
test('a later unaided miss reopens a held skill', () => { const s = skillState([at('line', 0, 0), at('line', 1, 3), at('line', 2, 9, { solved: false, asks: { s: { skill: 'related-rates', ok: false } } })], 'related-rates', T0 + 10 * D); assert.equal(s.state, 'alone'); assert.ok(s.slipped); });
test('method and execution are separate', () => { const o = openings([at('line', 0, 0), at('wave', 0, 0, { openingOk: false }), at('box', 0, 0, { solved: false })]); assert.deepEqual([o.n, o.ok, o.rightThenSolved, o.wrongButSolved], [3, 2, 1, 1]); });
test('Watch sets are mixed, unique, and lean toward the untouched', () => {
  for (let s = 1; s < 80; s++) for (const n of [3, 5]) { const w = composeWatch([], n, rng(s)); assert.equal(new Set(w).size, n); assert.ok(w.some(p => ['box', 'closest'].includes(p)) && w.some(p => ['shadow', 'drain'].includes(p)), w.join()); }
  const seen = new Set(); let log = []; for (let d = 0; d < 16; d++) for (const p of composeWatch(log, 5, rng(d + 5), T0 + d * D)) { seen.add(p); log.push(at(p, d, d, { mode: 'watch', asks: Object.fromEntries(problem(p, d + 1).asks.map(q => [q.id, { skill: q.skill, ok: true }])) })); }
  const all = new Set(Object.values(TESTED_BY).flat()); assert.ok(seen.size >= all.size - 5 - 8, `only ${seen.size} of ${all.size}`);
});
test('gaps separate not-built from not-tried', () => { const g = gaps([]); assert.ok(g.unbuilt.length && g.untested.length); assert.ok(!g.unbuilt.some(k => g.untested.includes(k))); });
test('saves survive a torn write, a wipe of one slot, and an older version', () => {
  const m = {}, ls = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } }, st = openStore(ls);
  const s = fresh(); s.log.push(at('line', 0, 0)); st.write(s); s.world.flags.a = 1; st.write(s); s.world.flags.b = 1; st.write(s);
  assert.equal(st.load().world.flags.b, 1); const newest = `before-morrow.${s.rev % 2 ? 'b' : 'a'}`; m[newest] = m[newest].slice(0, 200); const l = st.load(); assert.ok(l && l.world.flags.a === 1 && l.log.length === 1); assert.ok(st.hasDamage());
  const old = { log: [at('line', 0, 0)], world: { flags: { keep: 1 } }, tally: { walked: 5 }, somethingNew: 7 }; const up = migrate(old); assert.equal(up.world.flags.keep, 1); assert.equal(up.tally.walked, 5); assert.equal(up.tally.drops, 0); assert.equal(up.somethingNew, 7); assert.equal(unpack(pack(up)).log.length, 1); assert.equal(unpack('junk'), null); assert.equal(migrate({ nope: 1 }), null);
});
test('a focus list changes the order and nothing else', () => {
  const F = ['lhopital', 'opt-setup', 'not-a-skill', 'sketch']; const up = nextUp([], F, T0); assert.equal(up[0].skill, 'lhopital'); assert.equal(up[0].why, 'focus'); assert.ok(!up.some(x => x.skill === 'sketch')); assert.equal(new Set(up.map(x => x.skill)).size, up.length);
  assert.deepEqual(up.map(x => x.skill).sort(), nextUp([], [], T0).map(x => x.skill).sort());
  const log = [at('line', 0, 0)]; assert.equal(nextUp(log, F, T0 + 3 * D)[0].skill, 'related-rates'); assert.ok(!nextUp(log, ['related-rates'], T0 + D).some(x => x.skill === 'related-rates'), 'done alone and not due: leaves the list');
});
test('a focus list leans a Watch without starving the rest', () => {
  const F = ['lhopital', 'concavity', 'u-sub'], hit = f => { let n = 0; for (let s = 1; s < 200; s++) n += composeWatch([], 5, rng(s), T0, f).filter(p => F.some(k => TESTED_BY[k].includes(p))).length; return n; }; assert.ok(hit(F) > hit([]) * 1.3, `${hit(F)} vs ${hit([])}`);
  const seen = new Set(), log = []; for (let d = 0; d < 20; d++) for (const p of composeWatch(log, 5, rng(d + 5), T0 + d * D, F)) { seen.add(p); log.push(at(p, d, d, { mode: 'watch' })); } const all = new Set(Object.values(TESTED_BY).flat()); assert.ok(seen.size >= all.size - 5 - 4, `only ${seen.size} of ${all.size}`);
});
