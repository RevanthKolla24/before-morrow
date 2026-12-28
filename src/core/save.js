/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Saves. Two alternating slots plus a daily backup, each with a checksum, so a write that is cut
// off can only ever lose the newest few seconds. Export/import moves a save between machines.
import { VERSION } from '../config.js';
const KEY = 'before-morrow', SCHEMA = 1;
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

export const fresh = () => ({
  schema: SCHEMA, version: VERSION, created: Date.now(), rev: 0,
  log: [],            // every attempt, append only
  pages: {},          // unfinished work: pid -> {seed, fields, opening, lines, helpAt, ...}
  world: { pos: null, met: {}, seen: {}, freed: {}, flags: {}, heard: {}, chose: {}, watchNotes: 0 },
  watch: null, watches: [],
  paper: [],          // self-assessed, never merged with log
  grades: [],         // real grades typed in by the player, never merged with anything
  tally: { play: 0, walked: 0, drops: 0, stood: 0, wrongs: [], dog: 0, chars: 0, erased: 0, sessions: [], ropes: 0, half: 0 },
  opts: { music: 0.8, sfx: 0.9, sens: 1, quality: 'high', bob: true, invert: false },
});
export function migrate(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.log)) return null;
  const f = fresh(), out = { ...f, ...s };
  for (const k of ['world', 'tally', 'opts']) out[k] = { ...f[k], ...s[k] };
  out.schema = SCHEMA; // future schemas: add numbered steps here; never drop unknown fields
  return out;
}
export const pack = s => { const b = JSON.stringify(s); return JSON.stringify({ sum: hash(b), b }); };
export const unpack = t => { try { const { sum, b } = JSON.parse(t); return hash(b) === sum ? migrate(JSON.parse(b)) : null; } catch { return null; } };

export function openStore(ls = globalThis.localStorage) {
  const get = k => { try { return ls.getItem(k); } catch { return null; } }, put = (k, v) => { try { ls.setItem(k, v); return true; } catch { return false; } };
  const slots = ['a', 'b'].map(x => `${KEY}.${x}`);
  return {
    load() {
      const all = [...slots, `${KEY}.day`].map(k => unpack(get(k) ?? '')).filter(Boolean).sort((a, b) => b.rev - a.rev);
      return all[0] || null;
    },
    hasDamage() { return slots.some(k => get(k) && !unpack(get(k))); },
    write(s) {
      s.rev++; s.version = VERSION; s.saved = Date.now();
      const ok = put(slots[s.rev % 2], pack(s)), day = new Date().toDateString();
      if (get(`${KEY}.dayof`) !== day) { put(`${KEY}.day`, pack(s)); put(`${KEY}.dayof`, day); }
      return ok;
    },
    wipe() { [...slots, `${KEY}.day`, `${KEY}.dayof`].forEach(k => { try { ls.removeItem(k); } catch { /* storage closed */ } }); },
  };
}
