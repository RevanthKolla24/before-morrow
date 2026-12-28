/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Geometry kit. Shapes are merged with vertex colour and a `glow` attribute, so a whole street is one draw.
import { THREE, solid } from './gfx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const col = c => new THREE.Color(c);

export class Kit {
  constructor() { this.g = []; this.m = new THREE.Matrix4(); this.st = []; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.st.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s))); return this; }
  pop() { this.m = this.st.pop(); return this; }
  add(geo, color, glow = 0, flat = false) {
    let g = geo.index && flat ? geo.toNonIndexed() : geo.clone(); if (flat) g.computeVertexNormals(); if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(this.m); const n = g.attributes.position.count, c = col(color), a = new Float32Array(n * 3), w = new Float32Array(n).fill(glow);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); o.setAttribute('glow', new THREE.BufferAttribute(w, 1)); this.g.push(o); return this;
  }
  box(w, h, d, c, x = 0, y = 0, z = 0, glow = 0, ry = 0, rz = 0, rx = 0) { this.push(x, y, z, ry, 1, rx, rz).add(new THREE.BoxGeometry(w, h, d), c, glow); return this.pop(); }
  /** box with chamfered silhouette; reads as cut timber or stone rather than a cube */
  slab(w, h, d, c, x = 0, y = 0, z = 0, b = .04, ry = 0) { const s = new THREE.Shape(), W = w / 2, D = d / 2; s.moveTo(-W + b, -D).lineTo(W - b, -D).lineTo(W, -D + b).lineTo(W, D - b).lineTo(W - b, D).lineTo(-W + b, D).lineTo(-W, D - b).lineTo(-W, -D + b).closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: 0, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, b - h / 2, 0); this.push(x, y, z, ry).add(g, c, 0, true); return this.pop(); }
  tube(a, b, r1, r2, c, seg = 8, glow = 0, caps = true) { const A = Array.isArray(a) ? V(...a) : a, B = Array.isArray(b) ? V(...b) : b, d = B.clone().sub(A), L = d.length() || 1e-4; const g = new THREE.CylinderGeometry(r2, r1, L, seg, 1, !caps); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return this.add(g, c, glow); }
  ball(r, c, x = 0, y = 0, z = 0, s = [1, 1, 1], glow = 0, seg = 18) { this.push(x, y, z, 0, s).add(new THREE.SphereGeometry(r, seg, seg * .7 | 0), c, glow); return this.pop(); }
  lathe(pts, c, seg = 28, fold = 0, folds = 7, x = 0, y = 0, z = 0, sx = 1, sz = 1) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), p = g.attributes.position, h = pts[pts.length - 1][1] || 1, y0 = pts[0][1]; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), t = 1 - (Y - y0) / (h - y0 || 1), a = Math.atan2(Z, X), k = 1 + fold * Math.max(t, 0) ** 1.4 * (Math.sin(a * folds + t * 1.3) * .7 + Math.sin(a * (folds + 4) + 2) * .3); p.setXYZ(i, X * k * sx, Y, Z * k * sz); } g.computeVertexNormals(); this.push(x, y, z).add(g, c); return this.pop(); }
  extrude(pts, depth, c, glow = 0) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return this.add(g, c, glow, true); }
  geo() { return mergeGeometries(this.g); }
  mesh(mat = solid(), cast = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
export const MAT = solid(), SKINMAT = solid({ rim: .75, wrap: .45 });

const elbow = (a, b, bend, up = V(0, -1, 0)) => { const m = a.clone().add(b).multiplyScalar(.5); return m.add(up.clone().normalize().multiplyScalar(bend)); };

/** A carved, faceless person. Pose is given by hand and foot targets; elbows and knees follow. */
export function person(o = {}) {
  const P = { coat: '#2b3350', trim: '#1a2036', skin: '#a98f7c', scarf: null, hair: '#171419', hat: null, legs: '#15182a', lean: 0, twist: 0, h: 1, handL: [-.34, .86, .06], handR: [.34, .86, .06], footL: [-.11, 0, 0], footR: [.11, 0, .04], len: .52, look: 0, tilt: 0, wide: 1, ...o };
  const g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), hip = V(0, .86, 0), sh = 1.40;
  // legs
  for (const [f, s] of [[P.footL, -1], [P.footR, 1]]) { const H = V(s * .095, .84, 0), F = V(...f), K = elbow(H, F.clone().add(V(0, .08, 0)), .07, V(0, 0, 1)); k.tube(H, K, .088, .066, P.legs, 10).tube(K, F.clone().add(V(0, .09, 0)), .066, .05, P.legs, 10).ball(.066, P.legs, K.x, K.y, K.z, [1, 1, 1], 0, 10); k.ball(.075, '#0c0d16', F.x, F.y + .055, F.z + .055, [.8, .72, 1.75], 0, 12); }
  const up = new Kit(); const y0 = 1.02 - P.len;
  // coat: hem to shoulder, folded at the bottom, narrow at the waist
  up.lathe([[.0, y0 + .02], [.235, y0], [.225, y0 + .16], [.19, .90], [.172, 1.02], [.186, 1.16], [.205, 1.29], [.185, 1.385], [.115, 1.44], [.062, 1.475], [.0, 1.48]], P.coat, 40, .13, 7, 0, 0, 0, 1.06 * P.wide, .80 * P.wide);
  up.lathe([[.176, 1.0], [.186, 1.02], [.184, 1.055], [.176, 1.07]], P.trim, 28, 0, 7, 0, 0, 0, 1.06 * P.wide, .82 * P.wide);
  // collar, turned up
  up.lathe([[.088, 1.43], [.125, 1.44], [.128, 1.53], [.114, 1.565], [.10, 1.53], [.085, 1.45]], P.trim, 22, 0, 5, 0, 0, -.004, 1, 1);
  for (const [h, s] of [[P.handL, -1], [P.handR, 1]]) { const S = V(s * .185 * P.wide, sh - .02, 0), H = V(...h), E = elbow(S, H, .085, V(s * .5, -.6, -.6)); up.ball(.082, P.coat, S.x, S.y - .01, S.z, [1, .95, 1], 0, 12).tube(S, E, .076, .06, P.coat, 12).ball(.06, P.coat, E.x, E.y, E.z, [1, 1, 1], 0, 10).tube(E, H, .06, .05, P.coat, 12); const d = H.clone().sub(E).normalize(); up.tube(H.clone().addScaledVector(d, -.03), H.clone().addScaledVector(d, .012), .056, .058, P.trim, 12); const q = H.clone().addScaledVector(d, .06); up.ball(.043, P.skin, q.x, q.y, q.z, [.82, 1.15, .82], 0, 10); }
  if (P.scarf) { up.lathe([[.08, 1.45], [.128, 1.452], [.142, 1.49], [.128, 1.525], [.08, 1.53]], P.scarf, 22, .05, 5); const w = P.wind ?? .5, N = w > .3 ? 13 : 7; let a = V(-.06, 1.48, w > .3 ? -.12 : -.15); for (let i = 0; i < N; i++) { const d = w > .3 ? V(.022 * Math.sin(i * .8), .034 * Math.sin(i * .85 + .4) - .026, -.088) : V(.004, -.092, i < 2 ? -.010 : .010), b = a.clone().add(d), L = d.length(), m = a.clone().add(b).multiplyScalar(.5); up.push(m.x, m.y, m.z, Math.atan2(d.x, d.z), 1, -Math.asin(d.y / L), .25 * Math.sin(i * .6)).box(w > .3 ? .135 : .105, .018, L * 1.22, P.scarf); up.pop(); a = b; } }
  const bm = up.mesh(SKINMAT); body.add(bm);
  // head
  const hd = new THREE.Group(), n = new Kit(); hd.position.set(0, 1.50, .005);
  n.tube([0, -.06, 0], [0, .07, .008], .05, .046, P.skin, 12); n.ball(.104, P.skin, 0, .150, .008, [.84, 1.16, .96], 0, 24); n.ball(.052, P.skin, 0, .075, .052, [.92, .72, .8], 0, 14); n.push(0, .142, .100, 0, 1, -.30).add(new THREE.ConeGeometry(.017, .062, 6), P.skin); n.pop(); n.ball(.03, P.skin, 0, .178, .083, [2.1, .55, .8], 0, 12);
  if (P.hat === 'cap') { n.lathe([[.106, .19], [.128, .205], [.132, .245], [.10, .275], [0, .285]], P.trim, 24); n.push(0, .20, .115, 0, [1.05, .16, .75]).add(new THREE.SphereGeometry(.085, 14, 8), P.trim); n.pop(); }
  else if (P.hat === 'brim') { n.lathe([[0, .205], [.20, .200], [.205, .208], [.115, .222], [.108, .30], [.075, .325], [0, .315]], P.trim, 28, 0, 5, 0, 0, 0, 1, 1.08); }
  else if (P.hat === 'hood') { n.lathe([[.115, -.03], [.142, .06], [.146, .16], [.118, .26], [.05, .312], [0, .318]], P.coat, 24, .02, 5, 0, 0, -.034, .95, 1.02); }
  if (P.hair && P.hat !== 'hood') { n.ball(.112, P.hair, 0, .175, -.022, [.90, 1.05, 1.0], 0, 20); if (P.long) n.lathe([[.045, -.13], [.082, -.05], [.108, .08], [.106, .18]], P.hair, 18, .06, 6, 0, 0, -.045, 1, .75); if (P.bun) n.ball(.056, P.hair, 0, .24, -.105, [1, .9, 1], 0, 14); }
  const hm = n.mesh(SKINMAT); hd.add(hm); hd.rotation.set(P.tilt, P.look, 0); body.add(hd); body.position.copy(hip); [bm, hd].forEach(q => { q.position.sub(hip); }); body.rotation.set(P.lean, P.twist, 0);
  const lm = k.mesh(SKINMAT); g.add(lm, body); g.scale.setScalar(P.h * 1.06); g.userData = { body, head: hd, look0: P.look, tilt0: P.tilt, lean: P.lean, torso: bm };
  return g;
}

export function dog() { // lean, one ear up
  const c = '#3b332e', l = '#5f5043', g = new THREE.Group(), k = new Kit();
  k.push(0, .47, 0, 0, [.84, 1, 1], Math.PI / 2).lathe([[0, -.47], [.075, -.455], [.118, -.40], [.130, -.30], [.112, -.16], [.108, -.06], [.135, .06], [.158, .17], [.150, .27], [.105, .35], [0, .385]], c, 22); k.pop(); k.ball(.085, l, 0, .405, .19, [.8, .9, .9]);
  for (const [x, z, b] of [[-.085, .22, 0], [.085, .22, 0], [-.09, -.32, 1], [.09, -.32, 1]]) { k.tube([x, .42, z], [x, .22, z + (b ? .05 : -.015)], b ? .072 : .052, .034, c, 9).tube([x, .22, z + (b ? .05 : -.015)], [x, .03, z + (b ? -.03 : 0)], .032, .025, c, 8).ball(.036, l, x, .028, z + (b ? -.01 : .02), [.9, .7, 1.4], 0, 10); }
  k.tube([0, .52, .22], [0, .70, .33], .10, .075, c, 12);
  const h = new THREE.Group(), n = new Kit(); n.ball(.098, c, 0, 0, 0, [.90, .92, 1.05]); n.tube([0, -.018, .05], [0, -.036, .175], .062, .041, c, 14); n.ball(.042, l, 0, -.038, .178, [.95, .85, .8], 0, 12).ball(.019, '#0a090c', 0, -.018, .210, [1.1, .8, .8], 0, 8); n.ball(.014, '#0a090c', -.048, .022, .078, [1, 1, 1], 0, 8).ball(.014, '#0a090c', .048, .022, .078, [1, 1, 1], 0, 8);
  n.push(-.062, .072, -.01, 0, [1, 1, .4], -.1, .28).add(new THREE.ConeGeometry(.036, .125, 7), c); n.pop(); n.push(.080, .052, .0, 0, [1, 1, .4], .5, -1.15).add(new THREE.ConeGeometry(.036, .115, 7), c); n.pop(); h.add(n.mesh(SKINMAT)); h.position.set(0, .76, .36);
  const t = new THREE.Group(), q = new Kit(); q.tube([0, 0, 0], [0, .09, -.12], .030, .024, c, 8).tube([0, .09, -.12], [0, .22, -.17], .024, .010, l, 8); t.add(q.mesh(SKINMAT)); t.position.set(0, .52, -.42);
  const s = new Kit(); s.push(0, .63, .285, 0, 1, .52).add(new THREE.TorusGeometry(.088, .021, 8, 20).rotateX(Math.PI / 2), '#e8412a'); s.pop(); g.add(k.mesh(SKINMAT), h, t, s.mesh(SKINMAT)); g.userData = { head: h, tail: t }; return g;
}

const PLASTER = ['#3c4660', '#554c54', '#2f4a55', '#5a4a40', '#454a5c', '#4d5560', '#39424f', '#5d5146'], ROOF = ['#1b1f2e', '#231f29', '#172530', '#29222a'];
/** One house, facing -z. Returns nothing; draws into the kit. */
export function house(k, r, x, z, w, h, d, { lit = .4, row = 0 } = {}) {
  const c = r.of(PLASTER), rc = r.of(ROOF), tr = '#12151f', lean = (r() - .5) * .018, gable = r() < .55;
  k.push(x, 0, z, 0, 1, 0, lean); k.box(w, h, d, c, 0, h / 2, 0); k.box(w + .14, .5, d + .14, '#22252f', 0, .25, 0);
  const rh = gable ? w * (.42 + r() * .2) : 1.5 + r() * 1.2;
  if (gable) { const W = w / 2 + .38; k.push(0, h, 0).extrude([[-w / 2, 0], [w / 2, 0], [0, rh]], d, c); for (const s of [-1, 1]) { const a = Math.atan2(rh, w / 2), L = Math.hypot(W, rh * W / (w / 2)); k.box(L, .17, d + .75, rc, s * W / 2 * 1.0, rh - rh * (W / 2) / (w / 2) + .10, 0, 0, 0, -s * a); } k.pop(); k.box(.16, .16, d + .8, tr, 0, h + rh + .14, 0); }
  else { k.push(0, h, 0, Math.PI / 2).extrude([[-d / 2 - .38, -.05], [d / 2 + .38, -.05], [0, rh]], w + .5, rc); k.pop(); k.box(w + .55, .13, .16, tr, 0, h - .02, -d / 2 - .36); if (r() < .6) { const dx = (r() - .5) * w * .4; k.box(1.15, 1.1, 1.2, c, dx, h + .55, -d / 2 + .55); k.push(dx, h + 1.1, -d / 2 + .5).extrude([[-.8, 0], [.8, 0], [0, .65]], 1.5, rc); k.pop(); win(k, r, dx, h + .55, -d / 2 - .07, .55, .7, lit + .2); } }
  const cx = (r() < .5 ? -1 : 1) * w * .28; k.box(.62, 1.9, .62, '#33303a', cx, h + rh * .55 + .6, .4); k.box(.76, .16, .76, tr, cx, h + rh * .55 + 1.55, .4); k.tube([cx, h + rh * .55 + 1.6, .4], [cx, h + rh * .55 + 1.95, .4], .12, .10, '#4a2f28', 8);
  const fl = Math.max(1, Math.round((h - .4) / 2.7)), n = Math.max(2, Math.round(w / 1.9)), dr = r.int(0, n - 1);
  for (let f = 0; f < fl; f++) { if (f) k.box(w + .1, .11, .14, tr, 0, f * 2.7 + .35, -d / 2 - .03); for (let i = 0; i < n; i++) { const wx = (i + .5) / n * w - w / 2; if (!f && i === dr) { door(k, r, wx, -d / 2 - .02); continue; } if (r() < .1) continue; win(k, r, wx, f * 2.7 + 1.85, -d / 2 - .02, .82, 1.25, row ? lit * 1.3 : lit, r() < .4); } }
  if (r() < .5) k.tube([w / 2 - .14, .2, -d / 2 - .09], [w / 2 - .14, h - .1, -d / 2 - .09], .05, .05, tr, 6);
  k.pop();
}
function win(k, r, x, y, z, w, h, lit, shut) { const on = r() < lit, f = '#0f121b', warm = r.of(['#ffb45e', '#ff9f45', '#ffc27a', '#e9a04f']); k.box(w + .2, h + .2, .10, f, x, y, z); k.box(w, h, .05, on ? warm : '#0b1120', x, y, z - .045, on ? .30 + r() * .45 : 0); k.box(.05, h, .05, f, x, y, z - .07).box(w, .045, .05, f, x, y + h * .12, z - .07); k.box(w + .34, .10, .24, '#2a2c36', x, y - h / 2 - .12, z - .07); if (on && r() < .5) k.box(w * .36, h * .98, .02, '#7c3f2c', x + (r() < .5 ? -1 : 1) * w * .31, y, z - .072, .12); if (shut) for (const s of [-1, 1]) { k.box(w * .5, h + .08, .06, '#1f3138', x + s * (w * .77 + .08), y, z - .06); for (let i = 0; i < 4; i++) k.box(w * .42, .025, .03, '#142228', x + s * (w * .77 + .08), y - h * .35 + i * h * .23, z - .10); } }
function door(k, r, x, z) { const c = r.of(['#24383c', '#3a2622', '#26283c', '#7a2a1e']); k.box(1.32, 2.42, .16, '#11131b', x, 1.21, z); k.box(1.02, 2.12, .10, c, x, 1.08, z - .07); for (const [a, b] of [[-.24, .55], [.24, .55], [-.24, 1.45], [.24, 1.45]]) k.box(.34, b > 1 ? .8 : .6, .04, c, x + a, b, z - .13); k.ball(.045, '#b98a45', x + .4, 1.05, z - .16, [1, 1, 1], .05, 8); k.box(1.6, .16, .55, '#2b2d37', x, .08, z - .26); k.box(1.55, .09, .5, '#11131b', x, 2.55, z - .22); }

export function streetLamp(k, x, z, arm = 0) { const c = '#11141d'; k.push(x, 0, z); k.lathe([[.20, 0], [.20, .12], [.12, .22], [.10, .7], [.055, .9], [.045, 3.1], [.075, 3.15], [.05, 3.25], [0, 3.26]], c, 10); k.lathe([[.07, 3.25], [.16, 3.36], [.21, 3.80]], c, 6); k.lathe([[.29, 3.80], [.27, 3.86], [.06, 4.08], [.05, 4.2], [0, 4.24]], c, 6); k.ball(.105, '#ffc98a', 0, 3.58, 0, [1, 1.25, 1], 1); k.tube([-.32, 3.02, 0], [.32, 3.02, 0], .018, .018, c, 6); k.pop(); }
export function lantern() { const k = new Kit(), c = '#1a1511'; k.tube([0, .30, 0], [0, .22, 0], .012, .012, c, 6); k.lathe([[.06, .22], [.13, .15], [.15, .13]], c, 8); k.lathe([[.13, -.17], [.15, -.15], [.12, -.12], [.1, -.17]], c, 8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; k.tube([Math.cos(a) * .115, -.15, Math.sin(a) * .115], [Math.cos(a) * .115, .14, Math.sin(a) * .115], .010, .010, c, 5); } const m = k.mesh(MAT), f = new Kit(); f.ball(.075, '#ffb869', 0, -.02, 0, [1, 1.45, 1], 1); const g = new THREE.Group(); g.add(m, f.mesh(MAT, false)); g.userData.flame = g.children[1]; return g; }

/** Chalk: the hand that measures. Slightly unsteady lines drawn in the air. */
const chalkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.80, .84, .90), transparent: true, opacity: .92, fog: false, depthTest: false });
export function chalk(pts, r = .014, dash = 0) { const k = new Kit(); let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]), L = a.distanceTo(b), n = Math.max(1, Math.round(L / (dash || L))); for (let j = 0; j < n; j++) { if (dash && j % 2) continue; const p = a.clone().lerp(b, j / n), q = a.clone().lerp(b, (j + 1) / n), w = r * (.8 + .4 * Math.sin((tot + j) * 2.3) ** 2); k.tube(p, q, w, w * .85, '#fff', 5); } tot += n; } const m = new THREE.Mesh(k.geo(), chalkMat); m.renderOrder = 20; return m; }
/** Outline of a place that has not been drawn yet. */
export function sketch(k3, boxes) { const g = new THREE.Group(), m = new THREE.LineBasicMaterial({ color: new THREE.Color(.36, .42, .56), transparent: true, opacity: .20 }); boxes.forEach(([w, h, d, x, y, z, roof]) => { for (const o of [0, .05]) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w + o, h + o * 2, d + o)), m); e.position.set(x + o, y, z); g.add(e); } if (roof) { const p = [[-w / 2, 0], [0, roof], [w / 2, 0]], P = []; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) P.push(V(x + p[i][0], y + h / 2 + p[i][1], z + s * d / 2), V(x + p[i + 1][0], y + h / 2 + p[i + 1][1], z + s * d / 2)); P.push(V(x, y + h / 2 + roof, z - d / 2), V(x, y + h / 2 + roof, z + d / 2)); g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(P), m)); } }); return g; }
export { V, THREE };
