// THE HOUSE THAT KEEPS THINGS: series kit, part 3 of 3. The house: a child's bedroom with taped boxes, the stairs down to the
// front door with its glass pane, the upstairs hall with one closed door at its end, the kitchen table, the house from outside,
// and the shelves where the house keeps things. 1 unit = 1 metre. Sets face a camera that looks toward -z unless a note says otherwise.
import { THREE, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, glowTex, rnd, lerp, clamp, P, nightScene, keyLight, moonLight, lampLight, motes } from './core.js';

// ------------------------------------------------------------------ textures
export const plankTex = (rep = [2, 2], seed = 3, tone = [92, 62, 40]) => canvasTex(512, 512, (g, w, h) => {
  const r = rnd(seed), n = 6, pw = w / n;
  for (let i = 0; i < n; i++) { const k = 0.82 + r() * 0.34; g.fillStyle = `rgb(${tone[0] * k | 0},${tone[1] * k | 0},${tone[2] * k | 0})`; g.fillRect(i * pw, 0, pw, h);
    for (let j = 0; j < 26; j++) { g.fillStyle = `rgba(30,18,10,${0.05 + r() * 0.1})`; g.fillRect(i * pw + r() * pw, 0, 1 + r() * 2, h); }
    g.fillStyle = 'rgba(14,8,5,0.85)'; g.fillRect(i * pw, 0, 3, h); const jy = r() * h; g.fillRect(i * pw, jy, pw, 3); }
}, { repeat: rep });
export const paperTex = (rep = [3, 1], base = [70, 92, 150], seed = 5) => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(255,255,255,0.045)'; g.fillRect(x, 0, 30, h); }
  for (let y = 16; y < h; y += 64) for (let x = 15; x < w; x += 64) { g.fillStyle = 'rgba(255,255,255,0.09)'; g.beginPath(); g.arc(x + ((y / 64 | 0) % 2) * 32, y, 4, 0, 7); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
}, { repeat: rep });
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));

// ------------------------------------------------------------------ building blocks
// a wall with rectangular holes. axis 'x': runs along x at z = c. axis 'z': runs along z at x = c. holes: [{a0, a1, y0, y1}]
export function wall(to, axis, c, a0, a1, h, mat, holes = [], th = 0.12) {
  const piece = (p0, p1, y0, y1) => { if (p1 - p0 < 0.002 || y1 - y0 < 0.002) return; const len = p1 - p0, mid = (p0 + p1) / 2;
    if (axis === 'x') box(len, y1 - y0, th, mat, { p: [mid, (y0 + y1) / 2, c], to }); else box(th, y1 - y0, len, mat, { p: [c, (y0 + y1) / 2, mid], to }); };
  let cur = a0; holes.slice().sort((u, v) => u.a0 - v.a0).forEach((q) => { piece(cur, q.a0, 0, h); piece(q.a0, q.a1, 0, q.y0 ?? 0); piece(q.a0, q.a1, q.y1, h); cur = q.a1; }); piece(cur, a1, 0, h);
}
// a door leaf: hinge on the local y axis at x = 0, the leaf runs toward +x. o.pane adds the glass pane of the front door.
export function door(o = {}) {
  const w = o.w ?? 0.86, h = o.h ?? 2.03, col = o.color ?? 0x6B4A33, g = grp(), m = soft(col, { roughness: 0.75 }), dk = soft(new THREE.Color(col).multiplyScalar(0.78).getHex(), { roughness: 0.8 });
  let pane = null;
  if (o.pane) {        // the leaf is built round a real opening, so light falls through the glass
    rbox(w, h * 0.525, 0.045, m, { p: [w / 2, h * 0.2625, 0], to: g, rad: 0.012 }); rbox(w, h * 0.13, 0.045, m, { p: [w / 2, h * 0.935, 0], to: g, rad: 0.012 });
    for (const x of [w * 0.095, w * 0.905]) rbox(w * 0.19, h * 0.36, 0.045, m, { p: [x, h * 0.6975, 0], to: g, rad: 0.012 });
    pane = mesh(new THREE.PlaneGeometry(w * 0.64, h * 0.35), basic(o.paneColor ?? 0x6F8FD8, { side: THREE.DoubleSide }), { p: [w / 2, h * 0.6975, 0], to: g, cast: false, recv: false });
    rbox(0.026, h * 0.35, 0.04, m, { p: [w / 2, h * 0.6975, 0], to: g, rad: 0.008 }); rbox(w * 0.64, 0.026, 0.04, m, { p: [w / 2, h * 0.6975, 0], to: g, rad: 0.008 });
    rbox(w * 0.6, h * 0.3, 0.052, dk, { p: [w / 2, h * 0.24, 0], to: g, rad: 0.01 });
  } else { rbox(w, h, 0.045, m, { p: [w / 2, h / 2, 0], to: g, rad: 0.012 }); for (const [y, hh] of [[h * 0.74, h * 0.36], [h * 0.3, h * 0.36]]) rbox(w * 0.52, hh, 0.052, dk, { p: [w / 2, y, 0], to: g, rad: 0.01 }); }
  const knob = soft(0xC9A250, { roughness: 0.3, metalness: 0.7 }); for (const s of [-1, 1]) sph(0.032, knob, { p: [w - 0.085, 1.0, s * 0.05], to: g });
  if (o.keyhole) { rbox(0.05, 0.11, 0.05, soft(0x5A4A26, { roughness: 0.7, metalness: 0.15 }), { p: [w - 0.085, 0.84, 0.0], to: g, rad: 0.01 }); }
  return { g, pane, w, h };
}
export function frame(to, axis, c, a0, a1, h, color = 0x2A2018, th = 0.16) {   // door frame round an opening
  const m = soft(color), t = 0.07; if (axis === 'x') { box(t, h + t, th, m, { p: [a0 - t / 2, (h + t) / 2, c], to }); box(t, h + t, th, m, { p: [a1 + t / 2, (h + t) / 2, c], to }); box(a1 - a0 + 2 * t, t, th, m, { p: [(a0 + a1) / 2, h + t / 2, c], to }); }
  else { box(th, h + t, t, m, { p: [c, (h + t) / 2, a0 - t / 2], to }); box(th, h + t, t, m, { p: [c, (h + t) / 2, a1 + t / 2], to }); box(th, t, a1 - a0 + 2 * t, m, { p: [c, h + t / 2, (a0 + a1) / 2], to }); }
}
// a cardboard moving box, taped shut (or open with its flaps up)
const scribble = (seed) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#B08A5C'; g.fillRect(0, 0, w, h); const r = rnd(seed); g.strokeStyle = 'rgba(38,24,14,0.85)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let l = 0; l < 2; l++) { g.beginPath(); let x = 26; const y = 44 + l * 44; g.moveTo(x, y); while (x < w - 40 - l * 60) { x += 10 + r() * 12; g.lineTo(x, y + (r() - 0.5) * 22); } g.stroke(); } });
export function cardBox(w, h, d, o = {}) {
  const g = grp(), col = o.color ?? P.card, m = soft(col, { roughness: 0.95 }); const r = rnd(o.seed ?? 1);
  rbox(w, h, d, m, { p: [0, h / 2, 0], to: g, rad: 0.012 });
  if (!o.open) { const tp = soft(P.tape, { roughness: 0.6 }); box(w * 1.004, 0.004, 0.07, tp, { p: [0, h + 0.001, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.004, h * 0.3, 0.07, tp, { p: [s * w / 2 * 1.004, h * 0.86, 0], to: g, cast: false }); }
  else { const fl = soft(new THREE.Color(col).multiplyScalar(0.9).getHex(), { side: THREE.DoubleSide, roughness: 0.95 }); box(w * 0.94, 0.006, d * 0.94, soft(0x241810), { p: [0, h * 0.86, 0], to: g, cast: false });
    for (const s of [-1, 1]) { const f = grp({ p: [s * w / 2, h, 0], r: [0, 0, -s * (0.9 + r() * 0.5)], to: g }); box(w * 0.48, 0.008, d * 0.98, fl, { p: [-s * w * 0.24, 0, 0], to: f }); const f2 = grp({ p: [0, h, s * d / 2], r: [s * (0.8 + r() * 0.5), 0, 0], to: g }); box(w * 0.98, 0.008, d * 0.46, fl, { p: [0, 0, -s * d * 0.23], to: f2 }); } }
  if (o.label !== false) mesh(new THREE.PlaneGeometry(w * 0.5, w * 0.25), new THREE.MeshStandardMaterial({ map: scribble(o.seed ?? 1), roughness: 0.95 }), { p: [0, h * 0.5, d / 2 + 0.002], to: g, cast: false });
  return g;
}
// a table lamp with a shade: returns {g, on(k)}
export function tableLamp(scene, p, o = {}) {
  const g = grp({ p, to: scene }); cyl(0.07, 0.09, 0.03, 0x3A2C22, { p: [0, 0.015, 0], to: g }); cyl(0.014, 0.014, 0.26, 0x8A6A3A, { p: [0, 0.16, 0], to: g });
  const shade = mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xE8C99A, emissive: 0xFFB060, emissiveIntensity: 0, side: THREE.DoubleSide, roughness: 0.9 }), { p: [0, 0.36, 0], to: g, cast: false });
  const L = lampLight(scene, [p[0], p[1] + 0.34, p[2]], { i: 0, dist: o.dist ?? 7, halo: 1.1, a: 0 });
  return { g, shade, L, on: (k, i = 9) => { shade.material.emissiveIntensity = 1.5 * k; L.l.intensity = i * k; L.h.material.opacity = 0.5 * k; } };
}

// ------------------------------------------------------------------ the child's bedroom. Door in the left wall (x = -2.2), bed head against the back wall.
export function bedroom() {
  const s = nightScene({ hemi: 1.5, density: 0.03 }), wm = texMat(paperTex([3, 1], [58, 78, 132])), fm = texMat(plankTex([3, 3], 3));
  mesh(new THREE.PlaneGeometry(4.4, 4.6), fm, { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0], to: s, cast: false });
  box(4.4, 0.1, 4.6, soft(P.ceil), { p: [0, 2.65, 0], to: s, cast: false });
  wall(s, 'x', -2.3, -2.2, 2.2, 2.6, wm); wall(s, 'x', 2.3, -2.2, 2.2, 2.6, wm);
  wall(s, 'z', -2.2, -2.3, 2.3, 2.6, wm, [{ a0: 1.35, a1: 2.25, y0: 0, y1: 2.05 }]); wall(s, 'z', 2.2, -2.3, 2.3, 2.6, wm, [{ a0: -1.0, a1: 0.1, y0: 0.9, y1: 2.05 }]);
  frame(s, 'z', -2.2, 1.35, 2.25, 2.05); for (const z of [-2.24, 2.24]) box(4.4, 0.11, 0.03, soft(0x2A2018), { p: [0, 0.055, z], to: s, cast: false }); for (const x of [-2.14, 2.14]) box(0.03, 0.11, 4.6, soft(0x2A2018), { p: [x, 0.055, 0], to: s, cast: false });
  // the door, ajar: hinge at z = 2.25, open a hand's width into the room. The hall light falls through the gap as a blade that runs past the foot of the bed.
  const dr = door({ w: 0.9, h: 2.03 }); dr.g.position.set(-2.16, 0, 2.25); dr.g.rotation.y = Math.PI / 2 - 0.26; s.add(dr.g);
  // the hallway beyond the door: a warm wall, so the gap glows
  box(0.1, 2.6, 4, basic(0xFFB45A), { p: [-3.8, 1.3, 1.6], to: s, cast: false, recv: false }); const hallGlow = glow(P.amber, 1.6, { p: [-2.25, 1.0, 1.42], a: 0.4, to: s });
  const key = keyLight(s, [-3.3, 1.1, 1.9], [0.3, 0.0, 0.36], { i: 170, angle: 0.45, pen: 0.4, dist: 12, map: 2048, blur: 2 });
  const bounce = new THREE.PointLight(P.amber, 1.2, 5, 1.5); bounce.position.set(0.1, 0.4, 0.7); s.add(bounce);
  // window in the right wall with moonlight
  const wp = mesh(new THREE.PlaneGeometry(1.1, 1.15), basic(0x5E7BC8), { p: [2.26, 1.475, -0.45], r: [0, -Math.PI / 2, 0], to: s, cast: false, recv: false });
  box(0.06, 1.2, 0.05, soft(0x1E2440), { p: [2.18, 1.475, -0.45], to: s }); box(0.06, 0.05, 1.15, soft(0x1E2440), { p: [2.18, 1.475, -0.45], to: s });
  for (const z of [-1.12, 0.22]) rbox(0.08, 1.5, 0.34, soft(0x34406E), { p: [2.12, 1.45, z], to: s, rad: 0.03 });
  const moon = moonLight(s, [6, 3.2, -1.2], { i: 1.1 }); const moonSpot = keyLight(s, [5.2, 3.0, -0.9], [0.4, 0.3, -0.9], { color: P.moon, i: 60, angle: 0.3, dist: 12, shadow: false });
  // the bed: head against the back wall, foot toward the camera
  const bed = grp({ p: [0.75, 0, -1.2], to: s }); rbox(1.12, 0.2, 2.05, soft(0x3A2A20), { p: [0, 0.14, 0], to: bed, rad: 0.03 }); rbox(1.04, 0.18, 1.98, soft(0xC9C2B4), { p: [0, 0.29, 0], to: bed, rad: 0.06 });
  rbox(1.16, 0.95, 0.07, soft(0x3A2A20), { p: [0, 0.6, -1.03], to: bed, rad: 0.03 }); rbox(0.7, 0.16, 0.44, soft(0xDAD3C6), { p: [0, 0.5, -0.8], r: [0.75, 0, 0], to: bed, rad: 0.07 });
  const blM = soft(0x3E5A8C), blanket = rbox(1.14, 0.16, 1.5, blM, { p: [0, 0.37, 0.25], to: bed, rad: 0.07 }); const fold = rbox(1.15, 0.06, 0.2, soft(0x8FA3C8), { p: [0, 0.45, -0.44], to: bed, rad: 0.028 });
  // the pulled-up blanket: a sheet from the lap to the nose, two small fists on its edge (shown when the child hides behind it)
  const peek = grp({ p: [0, 0.66, -0.34], r: [-0.45, 0, 0], to: bed }); rbox(1.1, 0.6, 0.09, blM, { p: [0, -0.02, 0], to: peek, rad: 0.04 }); rbox(1.11, 0.07, 0.1, soft(0x8FA3C8), { p: [0, 0.26, 0], to: peek, rad: 0.035 }); sph(0.2, blM, { p: [0, -0.2, 0.12], s: [1.9, 0.8, 1.5], to: peek });
  const fists = [-1, 1].map((sg) => sph(0.046, soft(0xD9A27C), { p: [sg * 0.17, 0.285, 0.02], s: [1.15, 0.85, 0.95], to: peek })); peek.visible = false;
  // nightstand and lamp
  rbox(0.44, 0.46, 0.4, soft(0x3A2A20), { p: [-0.12, 0.23, -2.02], to: s, rad: 0.02 }); const lamp = tableLamp(s, [-0.12, 0.46, -2.02]);
  // rug
  mesh(new THREE.CircleGeometry(0.7, 40), soft(0x5A3A4A), { r: [-Math.PI / 2, 0, 0], p: [-1.1, 0.004, -0.9], s: [1.2, 1, 1], to: s, cast: false });
  // the boxes, still taped shut
  const boxes = grp({ to: s }); const B = (w, h, d, x, y, z, ry, seed, open) => { const b = cardBox(w, h, d, { seed, open }); b.position.set(x, y, z); b.rotation.y = ry; boxes.add(b); return b; };
  const shut = [B(0.62, 0.46, 0.5, -1.55, 0, -1.8, 0.12, 1), B(0.56, 0.42, 0.46, -1.52, 0.46, -1.8, -0.1, 2), B(0.5, 0.36, 0.42, -1.5, 0.88, -1.82, 0.22, 3), B(0.6, 0.42, 0.5, -0.88, 0, -1.95, -0.06, 4), B(0.5, 0.36, 0.44, -0.9, 0.42, -1.95, 0.18, 5), B(0.54, 0.4, 0.46, 1.78, 0, 0.9, 1.4, 6), B(0.46, 0.34, 0.4, 1.8, 0.4, 0.92, 1.7, 7)];
  const dust = motes(140, 11, [-2.0, 0.02, -0.2], [1.6, 1.2, 1.6]); s.add(dust);
  return { scene: s, key, bounce, moon, moonSpot, lamp, door: dr, bed, blanket, fold, peek, fists, boxes, shut, dust, hallGlow, B, wp, hemi: s.userData.hemi };
}

// ------------------------------------------------------------------ the stairs down to the front door. Stairs rise toward -z; the front door is in the wall at z = 3.
export const STAIR = { n: 12, rise: 0.19, run: 0.27, w: 1.1, z0: -0.5 };
export const stepY = (i) => STAIR.rise * (i + 1);                       // top of step i (0 = lowest)
export const stepZ = (i) => STAIR.z0 - STAIR.run * (i + 0.5);           // middle of step i
export function downstairs() {
  const s = nightScene({ hemi: 1.3, density: 0.03 }), wm = texMat(paperTex([4, 1], [52, 66, 112], 9)), fm = texMat(plankTex([3, 4], 7)), wood = soft(0x4A3324, { roughness: 0.8 }), woodL = soft(0x6B4A33, { roughness: 0.8 });
  mesh(new THREE.PlaneGeometry(3.4, 3.6), fm, { r: [-Math.PI / 2, 0, 0], p: [0, 0, 1.25], to: s, cast: false });
  const { n, rise, run, w, z0 } = STAIR;
  for (let i = 0; i < n; i++) { box(w, rise * (i + 1), run, wood, { p: [0, rise * (i + 1) / 2, stepZ(i)], to: s }); rbox(w + 0.02, 0.03, run + 0.03, woodL, { p: [0, rise * (i + 1) - 0.012, stepZ(i) + 0.012], to: s, rad: 0.012 }); }
  const topY = rise * n, zTop = z0 - run * n; box(3.4, 0.2, 2.6, wood, { p: [0, topY - 0.1, zTop - 1.3], to: s }); mesh(new THREE.PlaneGeometry(3.4, 2.6), texMat(plankTex([3, 2], 8)), { r: [-Math.PI / 2, 0, 0], p: [0, topY + 0.002, zTop - 1.3], to: s, cast: false });
  // left wall of the stairs, the banister on the right
  wall(s, 'z', -w / 2 - 0.06, zTop - 2.6, 3.0, 5.4, wm); wall(s, 'x', zTop - 2.6, -1.7, 1.7, 5.4, wm);
  wall(s, 'z', 1.7, zTop - 2.6, 3.0, 5.4, wm); box(2.3, 0.1, 3.5, soft(P.ceil), { p: [0.55, 5.4, 1.25], to: s, cast: false });
  for (let i = 0; i < n; i++) cyl(0.018, 0.018, 0.82, woodL, { p: [w / 2 - 0.04, rise * (i + 1) + 0.41, stepZ(i)], to: s }, 8);
  const railLen = Math.hypot(run * n, rise * n), ang = Math.atan2(rise, run); rbox(0.06, 0.05, railLen + 0.2, woodL, { p: [w / 2 - 0.04, topY / 2 + 0.86 + rise / 2, (z0 + zTop) / 2], r: [ang, 0, 0], to: s, rad: 0.02 });
  rbox(0.1, 1.05, 0.1, wood, { p: [w / 2 - 0.04, 0.52, z0 + 0.06], to: s, rad: 0.02 }); sph(0.07, woodL, { p: [w / 2 - 0.04, 1.1, z0 + 0.06], to: s });
  rbox(0.1, 1.0, 0.1, wood, { p: [w / 2 - 0.04, topY + 0.5, zTop - 0.06], to: s, rad: 0.02 }); rbox(0.05, 0.05, 1.2, woodL, { p: [w / 2 - 0.04, topY + 0.92, zTop - 0.6], to: s, rad: 0.02 });
  for (let i = 0; i < 5; i++) cyl(0.018, 0.018, 0.9, woodL, { p: [w / 2 - 0.04, topY + 0.45, zTop - 0.2 - i * 0.22], to: s }, 8);
  // the front wall with the door and its glass pane
  wall(s, 'x', 3.0, -1.7, 1.7, 2.7, wm, [{ a0: -0.48, a1: 0.48, y0: 0, y1: 2.06 }]); frame(s, 'x', 3.0, -0.48, 0.48, 2.06);
  const dr = door({ w: 0.96, h: 2.06, pane: true, color: 0x4E3626 }); dr.g.position.set(0.48, 0, 2.98); dr.g.rotation.y = Math.PI; s.add(dr.g);
  mesh(new THREE.PlaneGeometry(0.8, 0.5), soft(0x4A2E2A), { r: [-Math.PI / 2, 0, 0], p: [0, 0.005, 2.55], to: s, cast: false });
  // coats on hooks, an umbrella stand
  rbox(0.9, 0.06, 0.04, wood, { p: [-0.53, 1.6, 1.3], r: [0, Math.PI / 2, 0], to: s, rad: 0.01 }); for (const [z, c, hh] of [[1.0, 0x5A2E2E, 0.8], [1.32, 0x2E4A5A, 0.95], [1.62, 0x6B5A3A, 0.6]]) rbox(0.14, hh, 0.26, soft(c), { p: [-0.47, 1.56 - hh / 2, z], to: s, rad: 0.06 });
  cyl(0.11, 0.09, 0.5, 0x3A3F52, { p: [1.42, 0.25, 2.6], to: s }); cap(0.012, 0.7, 0x1E2030, { p: [1.42, 0.62, 2.6], r: [0.12, 0, 0.1], to: s });
  // light through the pane (moon, later dawn), and a faint warm light from the landing above
  const paneLight = keyLight(s, [0, 2.3, 5.2], [0, 0.0, 0.6], { color: P.moon, i: 110, angle: 0.3, pen: 0.5, dist: 14, map: 2048, blur: 3 });
  const outside = box(3.4, 3, 0.1, basic(0x6F8FD8), { p: [0, 1.5, 3.25], to: s, cast: false, recv: false }); outside.visible = false;
  const up = lampLight(s, [0.9, topY + 1.9, zTop - 1.0], { i: 9, dist: 9, a: 0.0 });
  const moon = moonLight(s, [3, 6, 2], { i: 0.5 });
  const dust = motes(90, 21, [-0.5, 0.02, 0.6], [0.5, 1.3, 2.8], { color: 0xBFD0FF, a: 0.45 }); s.add(dust);
  return { scene: s, door: dr, paneLight, up, moon, topY, zTop, dust };
}

// ------------------------------------------------------------------ the upstairs hall. It runs along z; the closed door stands at its far end (z = -5.2).
export function hall() {
  const s = nightScene({ hemi: 1.0, density: 0.04 }), wm = texMat(paperTex([5, 1], [50, 62, 108], 13)), fm = texMat(plankTex([1, 5], 17));
  mesh(new THREE.PlaneGeometry(1.7, 8.6), fm, { r: [-Math.PI / 2, 0, 0], p: [0, 0, -1.0], to: s, cast: false }); box(1.9, 0.1, 8.6, soft(P.ceil), { p: [0, 2.55, -1.0], to: s, cast: false });
  wall(s, 'z', -0.85, -5.3, 3.3, 2.5, wm, [{ a0: 0.4, a1: 1.3, y0: 0, y1: 2.05 }]); wall(s, 'z', 0.85, -5.3, 3.3, 2.5, wm, [{ a0: -2.2, a1: -1.3, y0: 0, y1: 2.05 }]);
  wall(s, 'x', -5.3, -0.85, 0.85, 2.5, wm, [{ a0: -0.44, a1: 0.44, y0: 0, y1: 2.05 }]); wall(s, 'x', 3.3, -0.85, 0.85, 2.5, wm, [{ a0: -0.42, a1: 0.42, y0: 0.95, y1: 2.1 }]); mesh(new THREE.PlaneGeometry(0.9, 1.2), basic(0x5E7BC8), { p: [0, 1.52, 3.42], r: [0, Math.PI, 0], to: s, cast: false, recv: false }); box(0.05, 1.15, 0.06, soft(0x1E2440), { p: [0, 1.52, 3.3], to: s }); box(0.84, 0.05, 0.06, soft(0x1E2440), { p: [0, 1.52, 3.3], to: s });
  frame(s, 'z', -0.85, 0.4, 1.3, 2.05); frame(s, 'z', 0.85, -2.2, -1.3, 2.05); frame(s, 'x', -5.3, -0.44, 0.44, 2.05, 0x1E1712);
  mesh(new THREE.PlaneGeometry(0.8, 6.6), soft(0x5A2E34), { r: [-Math.PI / 2, 0, 0], p: [0, 0.004, -1.3], to: s, cast: false });
  // the closed door at the end of the hall: darker than the others, with a keyhole
  const endDoor = door({ w: 0.88, h: 2.05, color: 0x33241C, keyhole: true }); endDoor.g.position.set(-0.44, 0, -5.26); s.add(endDoor.g);
  const keyGlow = glow(P.gold, 0.2, { p: [0.355, 0.842, -5.21], a: 0, to: s }); const keyM = basic(0x120A06);
  const keyDot = grp({ p: [0.355, 0.85, -5.2335], to: s }); mesh(new THREE.CircleGeometry(0.011, 18), keyM, { to: keyDot, cast: false, recv: false }); mesh(new THREE.PlaneGeometry(0.0095, 0.03), keyM, { p: [0, -0.019, 0], to: keyDot, cast: false, recv: false });
  const keyL = new THREE.PointLight(P.gold, 0, 1.6, 1.8); keyL.position.set(0.355, 0.84, -5.12); s.add(keyL);
  // the brother's door (right wall) and the bedroom door (left wall)
  const broDoor = door({ w: 0.9, h: 2.05 }); broDoor.g.position.set(0.82, 0, -2.2); broDoor.g.rotation.y = -Math.PI / 2; s.add(broDoor.g);
  const underGlow = mesh(new THREE.PlaneGeometry(0.5, 0.84), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,190,110,0)'); gr.addColorStop(1, 'rgba(255,190,110,1)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }), { r: [-Math.PI / 2, 0, 0], p: [0.6, 0.008, -1.75], to: s, cast: false, recv: false });
  const underStrip = box(0.02, 0.022, 0.84, basic(0xFFD9A0), { p: [0.812, 0.011, -1.75], to: s, cast: false, recv: false }); const underL = new THREE.PointLight(P.amber, 0, 2.6, 1.4); underL.position.set(0.6, 0.06, -1.75); s.add(underL);
  // the brother's room behind his door: a warm box
  const room = grp({ to: s }); box(2.4, 2.5, 0.1, soft(0xB98A5A), { p: [2.1, 1.25, -3.0], to: room }); box(0.1, 2.5, 2.6, soft(0xC2925E), { p: [3.2, 1.25, -1.75], to: room }); box(2.4, 2.5, 0.1, soft(0xB98A5A), { p: [2.1, 1.25, -0.5], to: room }); box(2.4, 0.1, 2.6, soft(0x5A3F2C), { p: [2.1, -0.05, -1.75], to: room });
  rbox(0.9, 0.5, 0.4, soft(0x4A3324), { p: [2.9, 0.9, -1.9], to: room, rad: 0.02 }); const broL = lampLight(s, [2.0, 1.8, -1.75], { i: 0, dist: 7, a: 0 });
  const bedDoor = door({ w: 0.9, h: 2.05 }); bedDoor.g.position.set(-0.82, 0, 0.4); bedDoor.g.rotation.y = -Math.PI / 2; s.add(bedDoor.g);
  // a wall lamp half way down, a small table, moonlight from a window behind the camera
  rbox(0.1, 0.16, 0.1, soft(0x8A6A3A), { p: [-0.78, 1.72, -3.2], to: s, rad: 0.02 }); const sconce = lampLight(s, [-0.66, 1.74, -3.2], { i: 5, dist: 5.5, halo: 0.8, a: 0.5 });
  rbox(0.3, 0.7, 0.7, soft(0x3A2A20), { p: [0.66, 0.35, 1.9], to: s, rad: 0.02 });
  const moonSpot = keyLight(s, [0.1, 2.6, 7.5], [0, 0, -2.0], { color: P.moon, i: 120, angle: 0.2, pen: 0.5, dist: 18, map: 1024, blur: 4 });
  const boxes = grp({ to: s }); const dust = motes(60, 31, [-0.6, 0.05, -4], [0.6, 1.6, 2], { color: 0xBFD0FF, a: 0.35 }); s.add(dust);
  return { scene: s, endDoor, keyGlow, keyL, broDoor, bedDoor, underGlow, underStrip, underL, broL, sconce, moonSpot, boxes, dust,
    bro: (open, lit) => { broDoor.g.rotation.y = -Math.PI / 2 + open * 1.5; underGlow.material.opacity = lit * (1 - clamp(open * 3)) * 0.85; underStrip.visible = lit > 0 && open < 0.02; underL.intensity = lit * (1 - clamp(open * 3)) * 2.2; broL.l.intensity = lit * 14; },
    keyhole: (k) => { keyGlow.material.opacity = 0.5 * k; keyL.intensity = 0.22 * k; keyM.color.set(0x120A06).lerp(new THREE.Color(0xFFE2A0), clamp(k * 1.4)); } };
}

// ------------------------------------------------------------------ the kitchen table (six chairs), a pendant lamp, a window over the counter
export function kitchen() {
  const s = nightScene({ hemi: 0.7, density: 0.02, bg: 0x141A36 }), wm = texMat(paperTex([3, 1], [150, 132, 104], 23)), fm = texMat(plankTex([3, 3], 27, [120, 84, 56]));
  mesh(new THREE.PlaneGeometry(5, 5), fm, { r: [-Math.PI / 2, 0, 0], to: s, cast: false }); box(5, 0.1, 5, soft(0x8A7A66), { p: [0, 2.65, 0], to: s, cast: false });
  wall(s, 'x', -2.5, -2.5, 2.5, 2.6, wm, [{ a0: -0.7, a1: 0.7, y0: 1.1, y1: 2.1 }]); wall(s, 'z', -2.5, -2.5, 2.5, 2.6, wm); wall(s, 'z', 2.5, -2.5, 2.5, 2.6, wm);
  const win = mesh(new THREE.PlaneGeometry(1.4, 1.0), basic(0xBFD6F2), { p: [0, 1.6, -2.56], to: s, cast: false, recv: false }); box(0.05, 1.0, 0.06, soft(0xE8DFCF), { p: [0, 1.6, -2.46], to: s }); box(1.4, 0.05, 0.06, soft(0xE8DFCF), { p: [0, 1.6, -2.46], to: s });
  rbox(4.6, 0.9, 0.6, soft(0x5E6E7A), { p: [0, 0.45, -2.15], to: s, rad: 0.02 }); rbox(4.7, 0.05, 0.66, soft(0xC9BFAE), { p: [0, 0.92, -2.14], to: s, rad: 0.015 });
  cyl(0.11, 0.09, 0.2, 0xB24A3A, { p: [-1.2, 1.05, -2.15], to: s }); cyl(0.07, 0.06, 0.14, 0xE8DFCF, { p: [1.3, 1.02, -2.2], to: s }); rbox(0.34, 0.24, 0.2, soft(0x9A7A4A), { p: [1.8, 1.07, -2.2], to: s, rad: 0.03 });
  // table and chairs
  const tb = grp({ to: s }); rbox(1.9, 0.06, 1.0, soft(0x8A5E3C, { roughness: 0.7 }), { p: [0, 0.74, 0], to: tb, rad: 0.02 }); for (const [x, z] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) rbox(0.07, 0.72, 0.07, soft(0x6B462C), { p: [x, 0.36, z], to: tb, rad: 0.015 });
  const chair = (x, z, ry) => { const c = grp({ p: [x, 0, z], r: [0, ry, 0], to: s }); rbox(0.42, 0.05, 0.42, soft(0x6B462C), { p: [0, 0.45, 0], to: c, rad: 0.015 }); rbox(0.42, 0.5, 0.04, soft(0x6B462C), { p: [0, 0.74, -0.2], to: c, rad: 0.015 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.02, 0.02, 0.45, 0x5A3A24, { p: [a, 0.225, b], to: c }, 8); return c; };
  const chairs = [chair(-0.5, -0.78, 0), chair(0.5, -0.78, 0), chair(-0.5, 0.78, Math.PI), chair(0.5, 0.78, Math.PI), chair(-1.28, 0, Math.PI / 2), chair(1.28, 0, -Math.PI / 2)];
  cyl(0.008, 0.008, 0.9, 0x2A2018, { p: [0, 2.2, 0], to: s }, 6); mesh(new THREE.ConeGeometry(0.3, 0.22, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xD9A860, emissive: 0xFFB060, emissiveIntensity: 0.6, side: THREE.DoubleSide, roughness: 0.8 }), { p: [0, 1.72, 0], to: s, cast: false });
  const pend = lampLight(s, [0, 1.62, 0], { i: 10, dist: 7, halo: 0.9, a: 0.6 }); const sun = keyLight(s, [0.6, 3.0, -5.5], [0, 0.7, 0.4], { color: 0xFFE2B8, i: 90, angle: 0.34, dist: 14, map: 1024 });
  // a place setting: plate, glass, napkin
  const places = [[-0.5, -0.3, 0], [0.5, -0.3, 0], [-0.5, 0.3, Math.PI], [0.5, 0.3, Math.PI], [-0.74, 0, Math.PI / 2], [0.74, 0, -Math.PI / 2]].map(([x, z, ry]) => { const g = grp({ p: [x, 0.772, z], r: [0, ry, 0], to: s }); cyl(0.12, 0.1, 0.014, soft(0xEFE8DA, { roughness: 0.4 }), { p: [0, 0.007, 0], to: g }); cyl(0.03, 0.026, 0.09, soft(0xBFD6E8, { roughness: 0.2, transparent: true, opacity: 0.7 }), { p: [0.16, 0.045, -0.06], to: g }, 12); rbox(0.03, 0.004, 0.16, soft(0xC9CED6, { metalness: 0.6, roughness: 0.3 }), { p: [-0.16, 0.004, 0], to: g, rad: 0.001 }); return g; });
  return { scene: s, win, pend, sun, tb, chairs, places };
}

// ------------------------------------------------------------------ a house from outside (ours, or a small one across town)
export function houseOut(o = {}) {
  const w = o.w ?? 7, h = o.h ?? 5.6, d = o.d ?? 6, g = grp(), wallM = soft(o.wall ?? 0x5A6480, { roughness: 0.95 }), trim = soft(o.trim ?? 0xC9C2B4), roofM = soft(o.roof ?? 0x2A2A3A, { roughness: 0.9 });
  box(w, h, d, wallM, { p: [0, h / 2, 0], to: g });
  for (let y = 0.35; y < h; y += 0.36) box(w + 0.02, 0.02, 0.02, soft(new THREE.Color(o.wall ?? 0x5A6480).multiplyScalar(0.7).getHex()), { p: [0, y, d / 2 + 0.005], to: g, cast: false });
  const rh = o.roofH ?? 2.3, sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.45, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.45, 0); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: d + 0.7, bevelEnabled: false }), roofM, { p: [0, h, -d / 2 - 0.35], to: g });
  if (o.chimney !== false) box(0.7, 1.8, 0.7, soft(0x4A3A38), { p: [w * 0.28, h + rh * 0.62, -0.5], to: g });
  const wins = []; const win = (x, y, ww = 0.95, hh = 1.35) => { const m = basic(0x0E1530); mesh(new THREE.PlaneGeometry(ww, hh), m, { p: [x, y, d / 2 + 0.03], to: g, cast: false, recv: false });
    box(ww + 0.16, 0.08, 0.06, trim, { p: [x, y + hh / 2 + 0.04, d / 2 + 0.04], to: g }); box(ww + 0.2, 0.09, 0.1, trim, { p: [x, y - hh / 2 - 0.04, d / 2 + 0.05], to: g }); for (const s of [-1, 1]) box(0.08, hh, 0.06, trim, { p: [x + s * (ww / 2 + 0.04), y, d / 2 + 0.04], to: g });
    box(0.04, hh, 0.04, trim, { p: [x, y, d / 2 + 0.04], to: g, cast: false }); box(ww, 0.04, 0.04, trim, { p: [x, y, d / 2 + 0.04], to: g, cast: false }); const gl = glow(P.amber, 2.6, { p: [x, y, d / 2 + 0.3], a: 0 }); g.add(gl); wins.push({ m, gl }); };
  (o.wins ?? [[-2.2, 1.6], [2.2, 1.6], [-2.2, 4.2], [0, 4.2], [2.2, 4.2]]).forEach(([x, y, ww, hh]) => win(x, y, ww, hh));
  if (o.attic !== false) { const m = basic(0x0E1530); mesh(new THREE.CircleGeometry(0.36, 20), m, { p: [0, h + rh * 0.42, d / 2 + 0.36], to: g, cast: false, recv: false }); mesh(new THREE.RingGeometry(0.36, 0.45, 20), trim, { p: [0, h + rh * 0.42, d / 2 + 0.37], to: g, cast: false }); const gl = glow(P.amber, 1.6, { p: [0, h + rh * 0.42, d / 2 + 0.6], a: 0 }); g.add(gl); wins.push({ m, gl }); }
  // the front door, a small porch roof on two posts, three steps
  const dx = o.doorX ?? 0, dr = door({ w: 0.95, h: 2.05, pane: o.pane ?? true, color: o.door ?? 0x4E3626, paneColor: 0x0E1530 }); dr.g.position.set(dx - 0.475, 0.45, d / 2 + 0.03); g.add(dr.g);
  box(1.25, 2.2, 0.1, trim, { p: [dx, 1.5, d / 2 - 0.02], to: g, cast: false });
  box(2.2, 0.45, 1.3, soft(0x6B6A70), { p: [dx, 0.225, d / 2 + 0.65], to: g }); box(1.6, 0.3, 0.4, soft(0x6B6A70), { p: [dx, 0.15, d / 2 + 1.5], to: g }); box(1.6, 0.15, 0.4, soft(0x6B6A70), { p: [dx, 0.075, d / 2 + 1.9], to: g });
  box(2.6, 0.1, 1.6, roofM, { p: [dx, 2.95, d / 2 + 0.75], r: [0.14, 0, 0], to: g }); for (const s of [-1, 1]) box(0.11, 2.45, 0.11, trim, { p: [dx + s * 1.0, 1.67, d / 2 + 1.2], to: g });
  const porch = new THREE.PointLight(P.amber, 0, 7, 1.5); porch.position.set(dx, 2.5, d / 2 + 0.9); g.add(porch); const porchGlow = glow(P.amber, 1.2, { p: [dx, 2.62, d / 2 + 0.9], a: 0 }); g.add(porchGlow);
  // lit(i, k): window i glows by k (0..1); light(k): every window
  const lit = (i, k, col = 0xFFB45A) => { const q = wins[i]; if (!q) return; q.m.color.set(col).multiplyScalar(lerp(0.0, 1, k)).add(new THREE.Color(0x0E1530).multiplyScalar(1 - k)); q.gl.material.opacity = 0.45 * k; };
  return { g, wins, lit, door: dr, porch, porchGlow, w, h, d, dx, all: (k, col) => wins.forEach((_, i) => lit(i, k, col)) };
}
export function fence(to, x0, x1, z, o = {}) {   // a picket fence along x with a gap for the gate
  const m = soft(o.color ?? 0x8A8FA0), gate = o.gate ?? [-0.6, 0.6];
  for (let x = x0; x <= x1 + 0.001; x += 0.22) { if (x > gate[0] - 0.05 && x < gate[1] + 0.05) continue; rbox(0.09, 0.95, 0.03, m, { p: [x, 0.5, z], to, rad: 0.012 }); }
  for (const y of [0.3, 0.75]) { box(gate[0] - x0, 0.06, 0.03, m, { p: [(x0 + gate[0]) / 2, y, z - 0.03], to }); box(x1 - gate[1], 0.06, 0.03, m, { p: [(x1 + gate[1]) / 2, y, z - 0.03], to }); }
  for (const x of gate) rbox(0.13, 1.2, 0.13, m, { p: [x, 0.6, z], to, rad: 0.02 });
  const gt = grp({ p: [gate[0] + 0.07, 0, z], to }); for (let x = 0.12; x < gate[1] - gate[0] - 0.1; x += 0.2) rbox(0.09, 0.88, 0.03, m, { p: [x, 0.5, 0], to: gt, rad: 0.012 }); for (const y of [0.3, 0.75]) box(gate[1] - gate[0] - 0.16, 0.06, 0.03, m, { p: [(gate[1] - gate[0]) / 2 - 0.02, y, -0.03], to: gt });
  return gt;
}
export function bareTree(to, p, o = {}) {
  const g = grp({ p, to }), m = soft(o.color ?? 0x1E1A22), r = rnd(o.seed ?? 4); cyl(0.16, 0.26, 2.6, m, { p: [0, 1.3, 0], to: g }, 8);
  const br = (parent, len, rad, depth) => { const n = depth > 1 ? 3 : 2; for (let i = 0; i < n; i++) { const b = grp({ p: [0, len * (0.55 + r() * 0.45), 0], r: [(r() - 0.5) * 1.5, r() * 6.28, (r() - 0.5) * 1.5], to: parent }); const l2 = len * (0.62 + r() * 0.2); cyl(rad * 0.6, rad, l2, m, { p: [0, l2 / 2, 0], to: b }, 6); if (depth > 0) br(b, l2, rad * 0.6, depth - 1); } };
  const top = grp({ p: [0, 1.4, 0], to: g }); br(top, 1.9, 0.12, 2); g.scale.setScalar(o.s ?? 1); return g;
}
// our house at night, seen from the gate: sky, moon haze, stars, path, fence, tree
export function exterior() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0A1230); s.fog = new THREE.FogExp2(0x0A1230, 0.018);
  const hemi = new THREE.HemisphereLight(0x4A66C0, 0x0A0F22, 0.8); s.add(hemi);
  const sky = mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060B22'); gr.addColorStop(0.55, '#16224E'); gr.addColorStop(1, '#2E3E78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false }), { p: [0, 22, -46], to: s, cast: false, recv: false });
  const ground = mesh(new THREE.PlaneGeometry(160, 120), soft(0x1E2A34), { r: [-Math.PI / 2, 0, 0], to: s, cast: false });
  const path = mesh(new THREE.PlaneGeometry(1.5, 13), soft(0x4A4A58), { r: [-Math.PI / 2, 0, 0], p: [0, 0.01, 4.2], to: s, cast: false });
  const H = houseOut(); H.g.position.set(0, 0, -5.4); s.add(H.g);
  const gate = fence(s, -8.2, 8.2, 9.2); const tree = bareTree(s, [-5.6, 0, 1.5], { s: 1.25 }); bareTree(s, [6.4, 0, -2.5], { s: 1.0, seed: 9 });
  const moonGlow = glow(0xC9D6FF, 16, { p: [7, 17, -40], a: 0.55, to: s }); const moonDisc = mesh(new THREE.CircleGeometry(1.25, 32), basic(0xE9EEFF, { fog: false }), { p: [7, 17, -39.5], to: s, cast: false, recv: false });
  const st = motes(260, 77, [-40, 9, -44], [40, 40, -43], { color: 0xDDE6FF, size: 0.22, a: 0.8 }); s.add(st);
  const moon = moonLight(s, [9, 14, 6], { i: 1.5, shadow: true }); moon.shadow.camera.left = -14; moon.shadow.camera.right = 14; moon.shadow.camera.top = 14; moon.shadow.camera.bottom = -8; moon.shadow.camera.far = 50; moon.shadow.camera.updateProjectionMatrix();
  return { scene: s, H, hemi, sky, ground, path, gate, tree, moon, moonGlow, moonDisc, stars: st,
    // day(k): 0 night .. 1 a pale Sunday afternoon
    day: (k) => { s.background.set(0x0A1230).lerp(new THREE.Color(0xBFD2E8), k); s.fog.color.copy(s.background); s.fog.density = lerp(0.018, 0.008, k); hemi.intensity = lerp(0.8, 1.5, k); hemi.color.set(0x4A66C0).lerp(new THREE.Color(0xF2ECDC), k); hemi.groundColor.set(0x0A0F22).lerp(new THREE.Color(0x5A5A48), k);
      moon.color.set(P.moon).lerp(new THREE.Color(0xFFE2B0), k); moon.intensity = lerp(1.5, 2.6, k); sky.visible = k < 0.5; moonGlow.visible = moonDisc.visible = st.visible = k < 0.5; ground.material.color.set(0x1E2A34).lerp(new THREE.Color(0x6B7A4E), k); path.material.color.set(0x4A4A58).lerp(new THREE.Color(0xB8AE9C), k); } };
}

// ------------------------------------------------------------------ the shelves where the house keeps things: one small object from everyone who ever lived there
export function keepShelf() {
  const s = nightScene({ hemi: 1.5, density: 0.04, bg: 0x070C22 }), wood = soft(0x3A2A20, { roughness: 0.85 }), back = texMat(plankTex([2, 2], 41, [58, 42, 32]));
  mesh(new THREE.PlaneGeometry(4.5, 3.4), back, { p: [0, 1.5, -0.24], to: s, cast: false });
  const things = []; const rim = (obj, size = 0.2) => { const gl = glow(P.gold, size, { a: 0, p: [0, 0.03, -0.03] }); obj.add(gl); obj.userData.gl = gl; obj.userData.base = obj.position.clone(); obj.userData.rot = obj.rotation.clone(); things.push(obj); return obj; };
  const put = (x, y, fn) => { const g = grp({ p: [x * 0.5, y, 0.02], to: s }); fn(g); g.scale.setScalar(1.7); return rim(g); };   // the things stand close together, a little larger than life
  const brass = soft(0xC9A250, { roughness: 0.35, metalness: 0.7 }), tin = soft(0xAEB6C2, { roughness: 0.35, metalness: 0.7 });
  for (const [i, y] of [[0, 0.62], [1, 1.2], [2, 1.78]]) { rbox(3.6, 0.045, 0.34, wood, { p: [0, y, -0.06], to: s, rad: 0.012 }); }
  for (const x of [-1.8, 1.8]) box(0.06, 2.5, 0.34, wood, { p: [x, 1.25, -0.06], to: s });
  const Y = [0.645, 1.225, 1.805];
  // top shelf
  put(-1.25, Y[2], (g) => { mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 16), brass, { p: [0, 0.045, 0], to: g }); cyl(0.008, 0.008, 0.12, brass, { p: [0.09, 0.045, 0], r: [0, 0, Math.PI / 2], to: g }, 6); box(0.012, 0.03, 0.008, brass, { p: [0.14, 0.03, 0], to: g }); box(0.012, 0.022, 0.008, brass, { p: [0.118, 0.034, 0], to: g }); g.rotation.z = 0.0; });     // a key
  put(-0.55, Y[2], (g) => { sph(0.035, soft(0x3E7A8A, { roughness: 0.15 }), { p: [0, 0.035, 0], to: g }); sph(0.03, soft(0x8A3E3E, { roughness: 0.15 }), { p: [0.08, 0.03, 0.03], to: g }); });   // two marbles
  put(0.2, Y[2], (g) => { rbox(0.2, 0.05, 0.07, soft(0x8A3E2E), { p: [0, 0.03, 0], to: g, rad: 0.02 }); cyl(0.006, 0.006, 0.17, 0xD9CDB4, { p: [0, 0.14, 0], to: g }, 6); mesh(new THREE.ConeGeometry(0.07, 0.13, 3), soft(0xE8DFCF, { side: THREE.DoubleSide }), { p: [0.03, 0.15, 0], s: [1, 1, 0.1], to: g }); });   // a toy boat
  put(1.0, Y[2], (g) => { cyl(0.03, 0.036, 0.05, tin, { p: [0, 0.025, 0], to: g }, 14); });                                                                                                   // a thimble
  // middle shelf
  put(-1.3, Y[1], (g) => { cap(0.012, 0.14, tin, { p: [0, 0.014, 0], r: [0, 0, Math.PI / 2], to: g }); sph(0.03, tin, { p: [0.11, 0.016, 0], s: [1.3, 0.4, 1], to: g }); });                 // a spoon
  put(-0.5, Y[1], (g) => { for (const [x, c] of [[0, 0x8A4A3A], [0.07, 0xD9CDB4], [-0.06, 0x3A5A7A]]) cyl(0.022, 0.022, 0.008, c, { p: [x, 0.006 + Math.abs(x) * 0.1, x * 0.3], r: [0.2, 0, 0], to: g }, 12); });   // buttons
  put(0.3, Y[1], (g) => { mesh(new THREE.ConeGeometry(0.05, 0.09, 16), soft(0xB24A3A), { p: [0, 0.05, 0], r: [Math.PI, 0, 0], to: g }); cyl(0.008, 0.008, 0.05, 0x6B4A33, { p: [0, 0.115, 0], to: g }, 6); });   // a spinning top
  put(1.1, Y[1], (g) => { cyl(0.04, 0.04, 0.05, soft(0x9A5A6A), { p: [0, 0.03, 0], to: g }, 14); for (const y of [0.003, 0.057]) cyl(0.05, 0.05, 0.006, 0xC9B79A, { p: [0, y, 0], to: g }, 14); });   // a spool of ribbon
  // bottom shelf
  put(-1.1, Y[0], (g) => { rbox(0.16, 0.012, 0.045, soft(0x6B4A33), { p: [0, 0.01, 0], to: g, rad: 0.004 }); for (let i = 0; i < 9; i++) box(0.006, 0.012, 0.05, soft(0x6B4A33), { p: [-0.07 + i * 0.0175, 0.012, 0.045], to: g, cast: false }); });   // a comb
  put(-0.3, Y[0], (g) => { mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 20), brass, { p: [0, 0.055, 0], to: g }); mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 20), brass, { p: [0.1, 0.055, 0], to: g }); cyl(0.004, 0.004, 0.02, brass, { p: [0.05, 0.06, 0], r: [0, 0, Math.PI / 2], to: g }, 6); });   // spectacles
  put(0.55, Y[0], (g) => { rbox(0.1, 0.07, 0.06, soft(0x8A6A3A), { p: [0, 0.04, 0], to: g, rad: 0.015 }); rbox(0.03, 0.05, 0.065, soft(0x6B4A33), { p: [0.055, 0.045, 0], to: g, rad: 0.01 }); for (const s of [-1, 1]) cyl(0.022, 0.022, 0.012, 0x3A2A20, { p: [-0.02, 0.022, s * 0.036], r: [Math.PI / 2, 0, 0], to: g }, 12); });   // a wooden toy engine
  put(1.3, Y[0], (g) => { cyl(0.05, 0.05, 0.014, soft(0x2E4A3A), { p: [0, 0.055, 0], r: [Math.PI / 2 - 0.25, 0, 0], to: g }, 16); cyl(0.042, 0.042, 0.016, soft(0xBFD0E0, { roughness: 0.1, metalness: 0.6 }), { p: [0, 0.056, 0.002], r: [Math.PI / 2 - 0.25, 0, 0], to: g }, 16); });   // a pocket mirror
  const fill = lampLight(s, [0.4, 2.4, 1.6], { color: P.moon, i: 9, dist: 8, a: 0 }); const cool = keyLight(s, [-2.6, 3.0, 2.6], [0.2, 1.2, 0], { color: 0x9FB6F2, i: 70, angle: 0.5, dist: 10, map: 1024, blur: 4 }); const gold = new THREE.PointLight(P.gold, 0, 5, 1.4); gold.position.set(0, 1.3, 0.8); s.add(gold);
  const dust = motes(70, 51, [-1.6, 0.6, 0.0], [1.6, 2.1, 0.5], { a: 0.5 }); s.add(dust);
  // stir(t, k): after midnight the things wake: each one lifts a little and turns, its gold rim comes up (k = 0..1)
  const stir = (t, k) => { gold.intensity = 3.2 * k; things.forEach((o, i) => { const kk = clamp(k * 1.6 - i * 0.05), ph = t * (2.2 + (i % 3) * 0.5) + i * 1.7; o.position.y = o.userData.base.y + kk * (0.012 + 0.012 * Math.sin(ph)); o.rotation.z = o.userData.rot.z + kk * 0.16 * Math.sin(ph * 1.3); o.rotation.y = o.userData.rot.y + kk * 0.5 * Math.sin(ph * 0.7); o.userData.gl.material.opacity = 0.5 * kk; }); };
  return { scene: s, things, stir, dust, gold, Y };
}

// ------------------------------------------------------------------ story 4: the town's rule on a sign, and the street lamp it hangs under. Appended only.
// townSign(): a painted board on a post, QUIET AFTER MIDNIGHT / $1 A NOTE (the story's rule; no town name, no number but the rule's). Origin at the foot
// of the post, the board faces +z. streetLamp(): an iron post with a lantern; on(k) lights it (0 off .. 1 the warm night glow). Origin at its foot.
export function townSign(o = {}) {
  const g = grp(), iron = soft(0x23262E, { roughness: 0.6, metalness: 0.3 });
  const tex = canvasTex(640, 400, (c, w, h) => { c.fillStyle = '#E9E0C8'; c.fillRect(0, 0, w, h); const r = rnd(44); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(90,70,40,${r() * 0.08})`; c.fillRect(r() * w, r() * h, 3, 3); }
    c.strokeStyle = '#2A3A5A'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#1E2A44'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 74px "Inter"'; c.fillText('QUIET AFTER', w / 2, 112); c.fillText('MIDNIGHT', w / 2, 196); c.fillStyle = '#A8322E'; c.fillRect(w / 2 - 170, 246, 340, 6); c.font = '800 92px "Inter"'; c.fillText('$1 A NOTE', w / 2, 316); });
  cyl(0.04, 0.045, 2.3, iron, { p: [0, 1.15, -0.03], to: g }, 12);
  const board = rbox(1.0, 0.64, 0.04, soft(0x2A3A5A), { p: [0, 1.85, 0], to: g, rad: 0.02 }); mesh(new THREE.PlaneGeometry(0.96, 0.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), { p: [0, 1.85, 0.021], to: g, cast: false });
  g.scale.setScalar(o.s ?? 1); return { g, board };
}
export function streetLamp(o = {}) {
  const g = grp(), iron = soft(0x1E2028, { roughness: 0.55, metalness: 0.35 }), hgt = o.h ?? 3.2;
  cyl(0.06, 0.09, hgt, iron, { p: [0, hgt / 2, 0], to: g }, 12); cyl(0.12, 0.14, 0.25, iron, { p: [0, 0.12, 0], to: g }, 12); rbox(0.5, 0.04, 0.04, iron, { p: [0.22, hgt - 0.05, 0], to: g, rad: 0.01 });
  const lan = grp({ p: [0.44, hgt - 0.2, 0], to: g }); const glass = new THREE.MeshStandardMaterial({ color: 0xFFE2B0, emissive: 0xFFB45A, emissiveIntensity: 0, roughness: 0.4, transparent: true, opacity: 0.9 });
  rbox(0.2, 0.28, 0.2, glass, { to: lan, rad: 0.02 }); mesh(new THREE.ConeGeometry(0.17, 0.12, 4), iron, { p: [0, 0.2, 0], r: [0, Math.PI / 4, 0], to: lan }); rbox(0.22, 0.03, 0.22, iron, { p: [0, -0.15, 0], to: lan, rad: 0.008 });
  const L = new THREE.PointLight(0xFFB45A, 0, o.dist ?? 14, 1.5); L.position.set(0.44, hgt - 0.3, 0); g.add(L); const halo = glow(P.amber, 2.2, { p: [0.44, hgt - 0.2, 0], a: 0, to: g });
  const S = { g, L, lan, on: (k) => { glass.emissiveIntensity = 1.6 * k; L.intensity = (o.i ?? 40) * k; halo.material.opacity = 0.55 * k; return S; } };
  return S.on(0);
}
