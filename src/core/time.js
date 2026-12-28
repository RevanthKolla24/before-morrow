/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Tweens driven by the frame loop, so a paused tab pauses the world with it.
const S = t => t * t * (3 - 2 * t);
export class Tweens {
  constructor() { this.a = []; this.scale = 1; }
  tween(sec, fn, ease = S) { return new Promise(done => { fn(ease(0)); this.a.push({ t: 0, sec: Math.max(sec, 1e-3), fn, ease, done }); }); }
  wait(sec) { return this.tween(sec, () => {}); }
  update(dt) { dt *= this.scale; for (const w of this.a.slice()) { w.t = Math.min(1, w.t + dt / w.sec); w.fn(w.ease(w.t)); if (w.t >= 1) { this.a.splice(this.a.indexOf(w), 1); w.done(); } } }
}
