/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// On foot. Pointer lock when the browser allows it, drag to look when it does not, arrows to turn either way.
export class Player {
  constructor(canvas, cam, bounds, opts) {
    Object.assign(this, { canvas, cam, bounds, opts, x: -20, z: 1.7, yaw: Math.PI, pitch: 0, vx: 0, vz: 0, bob: 0, k: new Set(), live: false, stride: 0, y: 0, h: 1.62 }); cam.rotation.order = 'YXZ';
    addEventListener('keydown', e => { if (this.live && !e.metaKey && !e.ctrlKey && !e.altKey) { this.k.add(e.code); if (/^Arrow|^Space$/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => this.k.clear());
    let drag = null; canvas.addEventListener('pointerdown', e => { if (!this.live) return; drag = [e.clientX, e.clientY]; if (!this.locked && e.pointerType === 'mouse') { try { const p = canvas.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* drag still works */ } } });
    addEventListener('pointerup', () => { drag = null; }); addEventListener('pointermove', e => { if (!this.live) return; if (this.locked) this.turn(e.movementX, e.movementY, .0021); else if (drag) { this.turn(-(e.clientX - drag[0]), -(e.clientY - drag[1]), .0042); drag = [e.clientX, e.clientY]; } });
  }
  get locked() { return document.pointerLockElement === this.canvas; }
  free() { this.k.clear(); this.live = false; if (this.locked) document.exitPointerLock(); }
  turn(dx, dy, k) { if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; k *= this.opts.sens; this.yaw -= dx * k; this.pitch = Math.max(-1.25, Math.min(1.25, this.pitch - dy * k * (this.opts.invert ? -1 : 1))); }
  /** returns metres walked this frame; calls step() on each footfall */
  update(dt, step) {
    const K = c => this.k.has(c), on = this.live ? 1 : 0; let f = (K('KeyW') || K('ArrowUp') ? 1 : 0) - (K('KeyS') || K('ArrowDown') ? 1 : 0), s = (K('KeyD') ? 1 : 0) - (K('KeyA') ? 1 : 0); const l = Math.hypot(f, s) || 1, sp = (K('ShiftLeft') || K('ShiftRight') ? 5.4 : 3.0) * on;
    this.yaw += ((K('ArrowLeft') ? 1 : 0) - (K('ArrowRight') ? 1 : 0)) * dt * 1.9 * on; const sn = Math.sin(this.yaw), c = Math.cos(this.yaw), wx = (-sn * f + c * s) / l * sp, wz = (-c * f - sn * s) / l * sp, a = 1 - Math.exp(-dt * 11); this.vx += (wx - this.vx) * a; this.vz += (wz - this.vz) * a;
    const [nx, nz] = this.bounds(this.x + this.vx * dt, this.z + this.vz * dt), d = Math.hypot(nx - this.x, nz - this.z); this.x = nx; this.z = nz; this.stride += d; this.bob += d * 3.7; if (this.stride > (sp > 4 ? 1.05 : .82)) { this.stride = 0; step?.(sp > 4 ? 1 : .7); } this.speed = d / Math.max(dt, 1e-4); this.amp = (this.amp || 0) + ((Math.min(1, this.speed / 3) - (this.amp || 0)) * (1 - Math.exp(-dt * 8))); return d;
  }
  place() { const b = this.opts.bob ? this.amp || 0 : 0; this.cam.position.set(this.x + Math.cos(this.yaw) * Math.sin(this.bob) * .018 * b, this.h + this.y + Math.abs(Math.cos(this.bob)) * .034 * b, this.z - Math.sin(this.yaw) * Math.sin(this.bob) * .018 * b); this.cam.rotation.set(this.pitch, this.yaw, Math.sin(this.bob) * .0022 * b); }
}
