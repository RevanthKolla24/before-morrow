/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// What the record can and cannot say. Pure functions over an append-only list of attempts.
//
// attempt = { t, pid, seed, mode:'still'|'echo'|'loose'|'watch', opening, openingOk, blank,
//             asks:{askId:{skill, ok}}, commits, limit, help, lines, shown, solved, ms }
import { SKILLS, SKILL, isBuilt, TESTED_BY } from '../math/index.js';
import { HOLD_DAYS } from '../config.js';
const DAY = 864e5;

export const unaided = a => !a.help && !a.lines && !a.shown;
export const clean = a => unaided(a) && a.solved && a.commits <= (a.limit ?? 2);
/** did this attempt show this skill, alone? A Watch can be right in one part and wrong in another. */
const showed = (a, skill) => {
  const parts = Object.values(a.asks).filter(x => x.skill === skill);
  return parts.length > 0 && parts.every(x => x.ok) && unaided(a) && (a.solved || a.mode === 'watch') && a.commits <= (a.limit ?? 2);
};
export const touches = (a, skill) => Object.values(a.asks).some(x => x.skill === skill);

/** unbuilt | untested | tried | helped | alone | held */
export function skillState(log, skill, now = Date.now(), holdDays = HOLD_DAYS) {
  const mine = log.filter(a => touches(a, skill));
  if (!mine.length) return { state: isBuilt(skill) ? 'untested' : 'unbuilt', n: 0 };
  const alone = mine.filter(a => showed(a, skill));
  const out = { n: mine.length, first: null, last: mine[mine.length - 1].t };
  if (!alone.length) {
    const solvedWithHelp = mine.some(a => a.solved || Object.values(a.asks).some(x => x.skill === skill && x.ok));
    return { ...out, state: solvedWithHelp ? 'helped' : 'tried' };
  }
  const first = alone[0]; out.first = first.t;
  const later = alone.find(a => a.t - first.t >= holdDays * DAY && (a.pid !== first.pid || a.seed !== first.seed));
  if (later) {
    // a later miss after being held reopens the question
    const miss = mine.filter(a => a.t > later.t && a.mode !== 'loose' && !showed(a, skill) && unaided(a));
    const back = miss.length && !alone.some(a => a.t > miss[miss.length - 1].t);
    return { ...out, state: back ? 'alone' : 'held', held: later.t, slipped: !!back, due: !!back };
  }
  return { ...out, state: 'alone', due: now - first.t >= holdDays * DAY };
}

export const allStates = (log, now, hd) => Object.fromEntries(SKILLS.map(s => [s.id, skillState(log, s.id, now, hd)]));

/** Lamp for one stopped thing: dark | blue | amber | white, with `due` when it starts to gutter. */
export function lamp(log, pid, now = Date.now(), holdDays = HOLD_DAYS) {
  const mine = log.filter(a => a.pid === pid && (a.mode === 'still' || a.mode === 'echo'));
  if (!mine.some(a => a.solved)) return { c: 'dark' };
  const al = mine.filter(clean);
  if (!al.length) return { c: 'blue', due: true };
  const later = al.find(a => a.t - al[0].t >= holdDays * DAY && a.seed !== al[0].seed);
  return later ? { c: 'white' } : { c: 'amber', due: now - al[0].t >= holdDays * DAY };
}

/** Choosing the method, kept apart from carrying it out. */
export function openings(log) {
  const o = log.filter(a => a.opening);
  const by = {};
  o.forEach(a => { const m = by[a.main] ||= { n: 0, ok: 0, then: 0 }; m.n++; if (a.openingOk) { m.ok++; if (a.solved && unaided(a)) m.then++; } });
  return { n: o.length, ok: o.filter(a => a.openingOk).length, rightThenSolved: o.filter(a => a.openingOk && a.solved && unaided(a)).length, wrongButSolved: o.filter(a => !a.openingOk && a.solved && unaided(a)).length, by };
}

/** What to practise next, in order. `focus` is an optional private list of skill ids; it only changes the order, never a state. */
export function nextUp(log, focus = [], now = Date.now()) {
  const st = allStates(log, now), ids = [...new Set([...focus.filter(k => SKILL[k]), ...SKILLS.map(s => s.id)])];
  const weak = k => ['tried', 'helped'].includes(st[k].state), on = k => focus.includes(k);
  const want = [['due', k => st[k].due], ['focus', k => on(k) && (weak(k) || st[k].state === 'untested')], ['shaky', weak], ['new', k => st[k].state === 'untested']];
  const out = []; for (const [why, f] of want) for (const k of ids) if (!out.some(x => x.skill === k) && f(k)) out.push({ skill: k, why });
  return out;
}

/** Least-covered first, varied across areas, leaning toward `focus` until those are solved alone. Used to compose a Watch. */
export function composeWatch(log, n, r, now = Date.now(), focus = []) {
  const st = allStates(log, now), rank = { untested: 0, tried: 1, helped: 1, alone: 2, held: 4 };
  const recent = log.slice(-12).map(a => a.pid), times = {}; log.forEach(a => { times[a.pid] = (times[a.pid] || 0) + 1; });
  const pids = [...new Set(Object.values(TESTED_BY).flat())].filter(p => !['crane', 'wheel', 'line', 'wave', 'runner'].includes(p));
  const score = p => {
    const ks = SKILLS.filter(s => TESTED_BY[s.id].includes(p));
    return Math.min(...ks.map(k => rank[st[k.id].state] - (st[k.id].due ? 1.5 : 0) - (focus.includes(k.id) && !['alone', 'held'].includes(st[k.id].state) ? .8 : 0))) + (recent.includes(p) ? 3 : 0) + Math.min(2, .6 * (times[p] || 0)) + r() * 1.6; // need first, then variety
  };
  const areaOf = p => SKILLS.find(s => TESTED_BY[s.id].includes(p)).area;
  const out = [], pool = pids.map(p => [score(p), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const has = p => out.includes(p), modelling = ['box', 'closest'], rates = ['shadow', 'drain'];
  // always one modelling problem beside one rates problem when there is room: they look alike on purpose
  if (n >= 3) { out.push(pool.find(p => modelling.includes(p)), pool.find(p => rates.includes(p))); }
  // the rest by need, one per area; the forced pair does not use up its areas, or plain derivatives and extrema would starve
  const k0 = out.length;
  for (const p of pool) { if (out.length >= n) break; if (!has(p) && !modelling.includes(p) && !rates.includes(p) && !out.slice(k0).some(q => areaOf(q) === areaOf(p))) out.push(p); }
  for (const p of pool) { if (out.length >= n) break; if (!has(p)) out.push(p); }
  return r.shuffle(out);
}

export const gaps = (log, now) => { const s = allStates(log, now); return { unbuilt: SKILLS.filter(k => !isBuilt(k.id)).map(k => k.id), untested: SKILLS.filter(k => s[k.id].state === 'untested').map(k => k.id), shaky: SKILLS.filter(k => ['tried', 'helped'].includes(s[k.id].state)).map(k => k.id), due: SKILLS.filter(k => s[k.id].due).map(k => k.id) }; };
export { SKILL };
