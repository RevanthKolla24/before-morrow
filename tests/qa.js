/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Loaded only by hand while testing, with #qa in the address. Steps the game by the clock instead of the screen.
(() => {
  const z = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); // timers are throttled in hidden windows, messages are not
  app.hold = true; const R = app.gfx.render.bind(app.gfx);
  const Q = window.Q = {
    async pump(sec, draw = false) { app.gfx.render = draw ? R : () => {}; for (let i = 0; i < sec * 20; i++) { frame(app.last + 50); if (i % 4 === 0) await Promise.resolve(); if (i % 20 === 0) await z(0); } app.gfx.render = R; frame(app.last + 1); },
    async until(f, max = 60) { const t0 = performance.now(); for (let i = 0; (i < max * 4 || performance.now() - t0 < 8000) && !f(); i++) { await Q.pump(.25); await z(1); if (app.mode === 'talk') app.pick ? app.pick(0) : app.press?.(); } if (!f()) throw new Error('timed out: ' + f); await Q.pump(.05, true); },
    walk: () => Q.until(() => app.mode === 'walk'),
    async study(id) { if (app.page.open) app.page.put(); await Q.walk(); app.study(id); await Q.until(() => !app.T.a.length); },
    fill(v) { for (const k in v) { const f = document.querySelector(`.asks [data-ask="${k}"]`); if (f.classList.contains('pick')) f.querySelectorAll('input')[v[k]].click(); else { const i = f.querySelector('input'); i.value = v[k]; i.dispatchEvent(new Event('input')); } } },
    commit() { return document.querySelector('.page .act .go').click(); },
    async ms(n = 40) { const g = app.gfx.r.getContext(), b = new Uint8Array(4), s = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); R(U.uT.value); s(); const t = performance.now(); for (let i = 0; i < n; i++) { R(U.uT.value); s(); } return +((performance.now() - t) / n).toFixed(2); },
  };
})();
