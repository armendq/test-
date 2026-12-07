// Odd Postcards episode 11, the train that did not stop at As (OP-E1): sets.
// One railway world along the x axis. WEST (Germany) is +x. Side views: camera on the +z side looking toward -z, so west is on the screen right.
// Places along the line: Hazlov halt (x = HAZ), As station with the switch (x = AS), the forest cutting, the border (x = 0),
// the meadow with the guard hut (x = HUT), the Selb station yard (x = SELB). Everything is built in code; no text on the engine.
import { THREE, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, cone, canvasTex, GM } from './core.js';

export const HAZ = -900, AS = -480, HUT = 150, SELB = 900;
export const K = { g: 0.75, railY: 0.34, fy: 1.25, body: 3.2, half: 4.25, pitch: 8.75, hw: 1.3, wr: 0.42 };
const M = {
  green: toon(0x3E8A54), greenD: toon(0x2A6B41), cream: toon(0xF4E8C6), roof: toon(0xAEB2AA), iron: toon(0x2B2F36), wood: toon(0xCFA066), woodD: toon(0x8A6844),
  black: toon(0x272B33), blackL: toon(0x3D434E), red: toon(0xD53A2E), brass: toon(0xE0B23E), white: toon(0xF7F3E8), steel: toon(0x9AA3AE),
  ballast: toon(0xBDB29C), sleeper: toon(0x6B4A30), rail: toon(0x86909C), stone: toon(0xD6CDB6), wall: toon(0xEFE3C4), tile: toon(0xB65A3C), olive: toon(0x6E7446), oliveD: toon(0x565C36),
  grass: toon(0xA9BA5E), forest: toon(0x6F9150), bed: toon(0x94A05C), plank: toon(0xA9825A), dark: toon(0x1E2126), coal: toon(0x17191E),
};
export const puffT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// merge every mesh of a group into one mesh per material (few draw calls for the train and the stations)
export function bake(g) {
  g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), by = new Map(), out = new THREE.Group();
  g.traverse(m => {
    if (!m.isMesh || Array.isArray(m.material) || m.material.transparent) return;
    const k = m.material.uuid + (m.castShadow ? 'c' : 'n'); if (!by.has(k)) by.set(k, { mat: m.material, cast: m.castShadow, recv: m.receiveShadow, geos: [] });
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); by.get(k).geos.push(geo);
  });
  by.forEach(({ mat, cast, recv, geos }) => {
    let n = 0; geos.forEach(q => { n += q.attributes.position.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
    geos.forEach(q => { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); if (q.attributes.uv) U.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count; });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    const m = new THREE.Mesh(bg, mat); m.castShadow = cast; m.receiveShadow = recv; out.add(m);
  });
  return out;
}

// ---------- wheels: a disc with a spoke texture, spinning about z
const wheelTex = (rim, hub, n = 8) => canvasTex(256, 256, (g) => {
  g.fillStyle = '#1E2126'; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); g.fillStyle = '#C9CED6'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
  g.fillStyle = rim; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.fillStyle = '#15171B'; g.beginPath(); g.arc(128, 128, 86, 0, 7); g.fill();
  g.strokeStyle = rim; g.lineWidth = 17; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.stroke(); }
  g.fillStyle = hub; g.beginPath(); g.arc(128, 128, 32, 0, 7); g.fill(); g.fillStyle = '#1E2126'; g.beginPath(); g.arc(128, 128, 11, 0, 7); g.fill();
  g.fillStyle = '#F4E8C6'; g.beginPath(); g.arc(128, 128, 80, 0.2, 1.0); g.arc(128, 128, 50, 1.0, 0.2, true); g.closePath(); g.fill();       // a counterweight, so the turning shows
});
const capRed = new THREE.MeshToonMaterial({ map: wheelTex('#D53A2E', '#D53A2E', 10), gradientMap: GM }), capCar = new THREE.MeshToonMaterial({ map: wheelTex('#5A626E', '#D53A2E', 8), gradientMap: GM });
function wheel(r, cap, th = 0.14) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, th, 28), [M.iron, cap, cap]); m.rotation.x = Math.PI / 2; m.castShadow = true; m.receiveShadow = true; g.add(m); g.userData.r = r; return g;
}
const glassT = canvasTex(128, 128, (g) => { g.fillStyle = 'rgba(190,225,240,0.55)'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(14, 70); g.lineTo(60, 14); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(34, 86); g.lineTo(84, 26); g.stroke(); });
const glassM = new THREE.MeshBasicMaterial({ map: glassT, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });

// ---------- the handbrake: a spoked wheel on a post, dark rim and brass spokes (reads on any background)
export function handbrake() {
  const g = new THREE.Group(); cyl(0.045, 0.06, 1.25, M.iron, { p: [0, 0.625, 0], to: g }, 10); cyl(0.09, 0.11, 0.08, M.iron, { p: [0, 0.04, 0], to: g }, 10);
  const w = new THREE.Group(); w.position.set(0, 1.25, 0.07); g.add(w);
  mesh(new THREE.TorusGeometry(0.2, 0.042, 10, 28), M.dark, { to: w }); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; box(0.19, 0.04, 0.04, M.brass, { p: [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], r: [0, 0, a], to: w }); }
  cyl(0.055, 0.055, 0.09, M.brass, { r: [Math.PI / 2, 0, 0], to: w }, 12); sph(0.045, M.red, { p: [0.2, 0, 0.06], to: w }, 10);
  const w2 = w.clone(); w2.position.z = -0.07; w2.rotation.y = Math.PI; g.add(w2);          // the same wheel face on the far side, so it reads from both sides
  g.userData = { w, spin(a) { w.rotation.z = a; w2.rotation.z = -a; } }; return g;
}

// ---------- a short local passenger car with open end platforms. Local frame: front = +x, rails at z = +-0.75, floor top at K.fy.
function sideWall(sz) {
  const g = new THREE.Group(), z = sz * 1.3, fy = K.fy;
  box(6.4, 1.0, 0.08, M.green, { p: [0, fy + 0.5, z], to: g }); box(6.42, 0.16, 0.1, M.greenD, { p: [0, fy + 0.08, z], to: g, cast: false }); box(6.42, 0.07, 0.1, M.cream, { p: [0, fy + 0.965, z], to: g, cast: false });
  box(6.4, 0.45, 0.08, M.green, { p: [0, fy + 2.025, z], to: g }); box(6.42, 0.06, 0.1, M.cream, { p: [0, fy + 1.83, z], to: g, cast: false });
  [[-2.975, 0.45], [-1.5, 0.5], [0, 0.5], [1.5, 0.5], [2.975, 0.45]].forEach(([x, w]) => box(w, 0.8, 0.08, M.green, { p: [x, fy + 1.4, z], to: g }));
  [-2.25, -0.75, 0.75, 2.25].forEach(x => box(0.05, 0.8, 0.09, M.cream, { p: [x, fy + 1.4, z], to: g, cast: false }));
  return g;
}
function endWall(sx) {
  const g = new THREE.Group(), x = sx * 3.2, fy = K.fy;
  box(0.08, 2.25, 1.0, M.green, { p: [x, fy + 1.125, -0.8], to: g }); box(0.08, 2.25, 0.5, M.green, { p: [x, fy + 1.125, 1.05], to: g }); box(0.08, 0.27, 1.1, M.green, { p: [x, fy + 2.115, 0.25], to: g });
  const xd = x + sx * 0.02;                         // the door leaf, z from -0.3 to 0.8, with a window
  box(0.07, 0.98, 1.08, M.greenD, { p: [xd, fy + 0.49, 0.25], to: g }); box(0.07, 0.1, 1.08, M.greenD, { p: [xd, fy + 1.93, 0.25], to: g });
  [-0.25, 0.75].forEach(z => box(0.07, 0.92, 0.1, M.greenD, { p: [xd, fy + 1.43, z], to: g }));
  [[fy + 1.0, 0.04], [fy + 1.86, 0.04]].forEach(([y, h]) => box(0.09, h, 0.92, M.cream, { p: [xd, y, 0.25], to: g, cast: false })); [-0.19, 0.69].forEach(z => box(0.09, 0.86, 0.04, M.cream, { p: [xd, fy + 1.43, z], to: g, cast: false }));
  sph(0.05, M.brass, { p: [xd + sx * 0.06, fy + 0.95, -0.14], to: g }, 8);
  return g;
}
function railing(sx, sz) {                           // side railing of one platform
  const g = new THREE.Group(), fy = K.fy, z = sz * 1.25, xa = sx * 3.24, xb = sx * 4.02;
  [1.0, 0.55].forEach(y => box(0.78, 0.05, 0.05, M.iron, { p: [(xa + xb) / 2, fy + y, z], to: g })); box(0.06, 1.0, 0.06, M.iron, { p: [xb, fy + 0.5, z], to: g }); box(0.05, 0.5, 0.05, M.iron, { p: [(xa + xb) / 2, fy + 0.28, z], to: g, cast: false });
  return g;
}
function endRail(sx, sz) {                           // one half of the end railing (the passage in the middle stays open)
  const g = new THREE.Group(), fy = K.fy, x = sx * 4.02, z = sz * 0.875;
  [1.0, 0.55].forEach(y => box(0.05, 0.05, 0.75, M.iron, { p: [x, fy + y, z], to: g })); box(0.06, 1.0, 0.06, M.iron, { p: [x, fy + 0.5, sz * 0.5], to: g });
  return g;
}
export function car() {
  const G = new THREE.Group(), fy = K.fy, T = new THREE.Group();
  box(8.1, 0.14, 2.6, M.wood, { p: [0, fy - 0.07, 0], to: T }); box(7.9, 0.3, 1.9, M.iron, { p: [0, fy - 0.29, 0], to: T }); box(8.1, 0.12, 2.64, M.greenD, { p: [0, fy - 0.14, 0], to: T, cast: false });
  T.add(sideWall(-1), endWall(1), endWall(-1));
  const RF = new THREE.Group(); [-1, 1].forEach(sx => { RF.add(railing(sx, -1), endRail(sx, -1)); [-0.42, 0.42].forEach(z => { cyl(0.09, 0.09, 0.42, M.iron, { p: [sx * 4.15, 0.98, z], r: [0, 0, Math.PI / 2], to: T }, 10); cyl(0.16, 0.16, 0.04, M.steel, { p: [sx * 4.36, 0.98, z], r: [0, 0, Math.PI / 2], to: T }, 12); }); box(0.5, 0.1, 0.1, M.iron, { p: [sx * 4.2, 0.9, 0], to: T }); });
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => { box(0.7, 0.06, 0.3, M.woodD, { p: [sx * 3.62, 0.84, sz * 1.46], to: T }); box(0.7, 0.06, 0.3, M.woodD, { p: [sx * 3.62, 0.48, sz * 1.66], to: T }); [-0.33, 0.33].forEach(dx => box(0.04, 0.5, 0.04, M.iron, { p: [sx * 3.62 + dx, 0.72, sz * 1.5], r: [sz * 0.5, 0, 0], to: T, cast: false })); }));
  // benches, far side (the near-side benches are a separate group), luggage racks, the emergency brake handle
  const bench = (x, sz, to, dir) => { const z = sz * 0.82; box(0.07, 0.8, 0.88, M.woodD, { p: [x, fy + 0.62, z], to }); (dir ? [dir] : [-1, 1]).forEach(d => { box(0.46, 0.07, 0.88, M.wood, { p: [x + d * 0.26, fy + 0.48, z], to }); box(0.06, 0.46, 0.8, M.woodD, { p: [x + d * 0.44, fy + 0.23, z], to, cast: false }); }); };
  const BN = new THREE.Group(); [-1.5, 0, 1.5].forEach(x => { bench(x, -1, T); bench(x, 1, BN); }); bench(-3.1, -1, T, 1); bench(3.1, -1, T, -1); bench(-3.1, 1, BN, 1); bench(3.1, 1, BN, -1);
  [-1, 1].forEach(sz => { const to = sz < 0 ? T : BN; box(6.2, 0.04, 0.36, M.brass, { p: [0, fy + 1.98, sz * 1.08], to, cast: false }); });
  [[-2.2, 0x8A5A34], [-0.4, 0x4E6E8A], [1.9, 0xB8553A]].forEach(([x, c]) => box(0.7, 0.3, 0.3, toon(c), { p: [x, fy + 2.14, -1.06], to: T, cast: false }));
  box(0.34, 0.42, 0.03, M.cream, { p: [2.97, fy + 1.42, -1.24], to: T, cast: false }); box(0.1, 0.26, 0.07, M.red, { p: [2.97, fy + 1.42, -1.2], to: T, cast: false });
  G.add(bake(T)); const railF = bake(RF); G.add(railF);
  const benchN = bake(BN); G.add(benchN);
  const wn = new THREE.Group(); wn.add(sideWall(1)); const wallN = bake(wn); G.add(wallN);
  const rn = new THREE.Group(); [-1, 1].forEach(sx => rn.add(railing(sx, 1), endRail(sx, 1))); const railN = bake(rn); G.add(railN);
  // roof: an arch with short canopies over the platforms
  const rs = new THREE.Shape(); rs.moveTo(-1.48, 0); rs.absellipse(0, 0, 1.48, 0.42, Math.PI, 0, true); rs.lineTo(1.48, -0.08); rs.lineTo(-1.48, -0.08); rs.closePath();
  const rg = new THREE.Group(); mesh(new THREE.ExtrudeGeometry(rs, { depth: 6.5, bevelEnabled: false, curveSegments: 10 }), M.roof, { p: [-3.25, fy + 2.33, 0], r: [0, Math.PI / 2, 0], to: rg });
  const canopy = [1, -1].map(sx => { const cg = new THREE.Group(); mesh(new THREE.ExtrudeGeometry(rs, { depth: 0.4, bevelEnabled: false, curveSegments: 10 }), M.roof, { p: [sx > 0 ? 3.25 : -3.65, fy + 2.33, 0], r: [0, Math.PI / 2, 0], to: cg }); const b = bake(cg); G.add(b); return b; });
  [-2.4, 0, 2.4].forEach(x => cyl(0.12, 0.14, 0.2, M.iron, { p: [x, fy + 2.82, 0], to: rg }, 8)); const roof = bake(rg); G.add(roof);
  // glass in the two end doors (drawn over a figure behind it)
  const glass = [-1, 1].map(sx => { const m = mesh(new THREE.PlaneGeometry(0.88, 0.86), glassM, { p: [sx * 3.22, fy + 1.43, 0.25], r: [0, Math.PI / 2, 0], to: G, cast: false, recv: false }); m.renderOrder = 6; return m; });
  // wheels close to the ends (toy proportions), the brake pipe along the near sill, the handbrake on the rear platform
  const wheels = []; [-3.5, 3.5].forEach(x => [-0.75, 0.75].forEach(z => { const w = wheel(K.wr, capCar); w.position.set(x, K.railY + K.wr, z); G.add(w); wheels.push(w); })); [-3.5, 3.5].forEach(x => cyl(0.07, 0.07, 1.5, M.iron, { p: [x, K.railY + K.wr, 0], r: [Math.PI / 2, 0, 0], to: G }, 8));
  const pipeM = toon(0xF2C22E); cyl(0.085, 0.085, 8.1, pipeM, { p: [0, 1.0, 1.42], r: [0, 0, Math.PI / 2], to: G, cast: false }, 10); [-4.05, 4.05].forEach(x => sph(0.11, pipeM, { p: [x, 1.0, 1.42], to: G, cast: false }, 10));
  const hb = handbrake(); hb.position.set(-4.12, fy, -0.5); box(0.26, 0.12, 0.36, M.iron, { p: [-4.15, fy - 0.06, -0.5], to: G }); G.add(hb);
  const emerg = new THREE.Object3D(); emerg.position.set(2.97, fy + 1.42, -1.2); G.add(emerg);
  return { g: G, wallN, railN, railF, roof, canopy, benchN, glass, wheels, pipeM, hb, emerg,
    cut(k) { wallN.visible = !k; railN.visible = !k; }, spin(a) { wheels.forEach(w => { w.rotation.z = a; }); } };
}

// ---------- the steam locomotive (front = +x) and its tender. Black, red wheels, no lettering and no emblem.
export function engine() {
  const G = new THREE.Group(), T = new THREE.Group(), X = [0, 0, Math.PI / 2];
  box(7.5, 0.3, 1.5, M.blackL, { p: [0.4, 1.12, 0], to: T }); box(6.0, 0.08, 2.5, M.blackL, { p: [1.0, 1.5, 0], to: T }); box(6.0, 0.1, 0.06, M.red, { p: [1.0, 1.44, 1.25], to: T, cast: false }); box(6.0, 0.1, 0.06, M.red, { p: [1.0, 1.44, -1.25], to: T, cast: false });
  cyl(0.86, 0.86, 4.5, M.black, { p: [0.95, 2.38, 0], r: X, to: T }, 26); [-0.7, 0.6, 1.9].forEach(x => cyl(0.885, 0.885, 0.09, M.brass, { p: [x, 2.38, 0], r: X, to: T, cast: false }, 26));
  cyl(0.93, 0.93, 0.95, M.black, { p: [3.62, 2.38, 0], r: X, to: T }, 26); cyl(0.8, 0.8, 0.06, M.blackL, { p: [4.11, 2.38, 0], r: X, to: T, cast: false }, 26); cyl(0.16, 0.16, 0.1, M.brass, { p: [4.14, 2.38, 0], r: X, to: T, cast: false }, 12); box(0.05, 0.08, 1.2, M.steel, { p: [4.15, 2.38, 0], to: T, cast: false });
  cyl(0.3, 0.24, 0.9, M.black, { p: [3.62, 3.6, 0], to: T }, 16); cyl(0.38, 0.3, 0.16, M.brass, { p: [3.62, 4.1, 0], to: T }, 16);
  sph(0.42, M.brass, { p: [1.5, 3.2, 0], s: [1, 0.95, 1], to: T }, 16); cyl(0.42, 0.44, 0.3, M.brass, { p: [1.5, 3.1, 0], to: T }, 16); sph(0.3, M.black, { p: [0.1, 3.18, 0], to: T }, 14); cyl(0.05, 0.05, 0.4, M.brass, { p: [-0.75, 3.35, 0], to: T }, 8); sph(0.09, M.brass, { p: [-0.75, 3.58, 0], to: T }, 8);
  // cab with windows, roof
  box(2.0, 2.3, 2.5, M.black, { p: [-2.35, 2.65, 0], to: T }); box(2.5, 0.12, 2.9, M.roof, { p: [-2.4, 3.86, 0], to: T }); box(2.02, 0.12, 2.52, M.red, { p: [-2.35, 1.56, 0], to: T, cast: false });
  [-1, 1].forEach(sz => { box(1.1, 0.8, 0.04, M.cream, { p: [-2.35, 3.05, sz * 1.26], to: T, cast: false }); box(0.94, 0.64, 0.05, toon(0x24465A), { p: [-2.35, 3.05, sz * 1.265], to: T, cast: false }); box(0.52, 0.5, 0.04, toon(0x24465A), { p: [-1.33, 3.2, sz * 0.72], r: [0, Math.PI / 2, 0], to: T, cast: false }); });
  // cylinders, buffer beam, lamps
  [-1, 1].forEach(sz => { cyl(0.34, 0.34, 1.0, M.black, { p: [3.1, 1.0, sz * 1.08], r: X, to: T }, 14); cyl(0.36, 0.36, 0.08, M.brass, { p: [3.62, 1.0, sz * 1.08], r: X, to: T, cast: false }, 14); });
  box(0.22, 0.5, 2.6, M.red, { p: [4.2, 1.1, 0], to: T }); [-0.72, 0.72].forEach(z => { cyl(0.11, 0.11, 0.16, M.iron, { p: [4.36, 1.1, z], r: X, to: T }, 10); cyl(0.2, 0.2, 0.05, M.steel, { p: [4.45, 1.1, z], r: X, to: T }, 12); });
  [-0.6, 0.6].forEach(z => { cyl(0.13, 0.13, 0.16, M.blackL, { p: [4.22, 1.72, z], r: X, to: T }, 10); cyl(0.1, 0.1, 0.04, M.cream, { p: [4.32, 1.72, z], r: X, to: T, cast: false }, 10); }); cyl(0.13, 0.13, 0.16, M.blackL, { p: [4.1, 3.42, 0], r: X, to: T }, 10); cyl(0.1, 0.1, 0.04, M.cream, { p: [4.2, 3.42, 0], r: X, to: T, cast: false }, 10);
  box(0.12, 0.5, 2.3, M.blackL, { p: [-3.4, 1.2, 0], to: T });
  G.add(bake(T));
  const DR = 0.72, dy = K.railY + DR, drivers = [], small = [];
  [-1.15, 0.42, 1.99].forEach(x => [-1, 1].forEach(sz => { const w = wheel(DR, capRed, 0.17); w.position.set(x, dy, sz * 0.77); G.add(w); drivers.push(w); }));
  [-1, 1].forEach(sz => { const w = wheel(0.44, capRed); w.position.set(3.55, K.railY + 0.44, sz * 0.77); G.add(w); small.push(w); });
  const rods = [-1, 1].map(sz => { const r = box(3.5, 0.13, 0.07, M.steel, { to: G }); const mr = box(1, 0.11, 0.07, M.steel, { to: G }); const pins = [-1.15, 0.42, 1.99].map(x => { const p = cyl(0.09, 0.09, 0.1, M.steel, { r: [Math.PI / 2, 0, 0], to: G }, 10); p.userData.x = x; return p; }); return { r, mr, pins, sz }; });
  const chimney = new THREE.Object3D(); chimney.position.set(3.62, 4.25, 0); G.add(chimney);
  return { g: G, chimney, spin(a) {
    drivers.forEach(w => { w.rotation.z = a; }); small.forEach(w => { w.rotation.z = a * DR / 0.44; });
    rods.forEach(({ r, mr, pins, sz }) => { const b = a + (sz > 0 ? 0 : Math.PI / 2), cx = 0.3 * Math.cos(b), cy = 0.3 * Math.sin(b), z = sz * 0.9; r.position.set(0.42 + cx, dy + cy, z); pins.forEach(p => p.position.set(p.userData.x + cx, dy + cy, z));
      const ax = 0.42 + cx, ay = dy + cy, bx = 2.75, by = 1.0, L = Math.hypot(bx - ax, by - ay); mr.position.set((ax + bx) / 2, (ay + by) / 2, z + sz * 0.08); mr.rotation.z = Math.atan2(by - ay, bx - ax); mr.scale.x = L; });
  } };
}
export function tender() {
  const G = new THREE.Group(), T = new THREE.Group();
  box(4.3, 0.3, 1.6, M.blackL, { p: [0, 1.12, 0], to: T }); box(4.2, 1.5, 2.5, M.black, { p: [0, 2.2, 0], to: T }); box(4.24, 0.12, 2.54, M.red, { p: [0, 1.5, 0], to: T, cast: false }); box(4.24, 0.1, 2.54, M.blackL, { p: [0, 2.96, 0], to: T, cast: false });
  sph(1.0, M.coal, { p: [0.2, 2.9, 0], s: [1.8, 0.5, 1.05], to: T }, 12); [[-0.9, 0.3], [0.6, -0.4], [1.2, 0.35], [-0.2, -0.2]].forEach(([x, z]) => sph(0.28, M.coal, { p: [x, 3.22, z], to: T }, 6));
  [-0.72, 0.72].forEach(z => { cyl(0.11, 0.11, 0.1, M.iron, { p: [-2.2, 0.98, z], r: [0, 0, Math.PI / 2], to: T }, 10); cyl(0.19, 0.19, 0.04, M.steel, { p: [-2.26, 0.98, z], r: [0, 0, Math.PI / 2], to: T }, 12); });
  G.add(bake(T)); const ws = []; [-1.25, 0, 1.25].forEach(x => [-1, 1].forEach(sz => { const w = wheel(0.48, capRed); w.position.set(x, K.railY + 0.48, sz * 0.77); G.add(w); ws.push(w); }));
  return { g: G, spin(a) { ws.forEach(w => { w.rotation.z = a * 0.72 / 0.48; }); } };
}
// the whole train. Local x: the engine centre is 0, the cars follow at CX. set(x) puts the engine centre at world x and turns every wheel.
export const CX = [-12.5, -21.25, -30.0], TX = -5.8, COCK = -8.12, FRONT = 4.45, REAR = -34.3;
export function train(scene, o = {}) {
  const G = new THREE.Group(); scene.add(G);
  const eng = engine(), ten = tender(), cars = CX.map(() => car()); G.add(eng.g, ten.g); ten.g.position.x = TX; cars.forEach((c, i) => { c.g.position.x = CX[i]; G.add(c.g); });
  // the brake hose between tender and first car with its cock (a red lever), and hoses between the cars
  const hoseM = toon(0xF2C22E); cyl(0.085, 0.085, 4.4, hoseM, { p: [TX, 1.0, 1.42], r: [0, 0, Math.PI / 2], to: G, cast: false }, 10);
  const cock = new THREE.Group(); cock.position.set(COCK, 1.0, 1.42); G.add(cock); cyl(0.13, 0.13, 0.3, M.brass, { r: [0, 0, Math.PI / 2], to: cock }, 12); const lever = new THREE.Group(); cock.add(lever); box(0.07, 0.5, 0.07, M.red, { p: [0, 0.25, 0.1], to: lever }); sph(0.08, M.red, { p: [0, 0.5, 0.1], to: lever }, 8);
  const smoke = Array.from({ length: o.puffs ?? 18 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: 0xFFF3DA, transparent: true, depthWrite: false, opacity: 0.8 })); s.renderOrder = 4; scene.add(s); return s; });
  const T = { g: G, eng, ten, cars, cock, lever, hoseM, smoke, x: 0,
    set(x, spinExtra = 0) { T.x = x; G.position.x = x; const a = -x / 0.72 - spinExtra; eng.spin(a); ten.spin(a); cars.forEach(c => c.spin(a * 0.72 / K.wr)); },
    cut(k, roofs = true) { cars.forEach(c => { c.cut(k); c.roof.visible = roofs; c.canopy.forEach(q => { q.visible = roofs; }); c.railF.visible = true; }); },
    // smoke puffs stay where they left the chimney: v is the speed (m/s) of the train, life in seconds
    puff(t, v, life = 2.2, size = 1) { const n = smoke.length; smoke.forEach((s, i) => { const ph = (t / life + i / n) % 1, age = ph * life, r = rnd(i * 37 + 5); s.visible = G.visible; s.position.set(T.x + 3.62 - v * age + (r() - 0.5) * 0.5, 4.5 + (1.6 + r()) * Math.sqrt(age) * 1.5, (r() - 0.5) * 0.7 + 0.5 * age); const sz = size * (1.1 + 3.6 * ph); s.scale.set(sz, sz, 1); s.material.opacity = 0.85 * Math.min(1, ph * 9) * (1 - ph); }); },
    hbWorld(i) { return V(T.x + CX[i] - 4.12, K.fy + 1.25, -0.5); }, emergWorld(i) { return V(T.x + CX[i] + 2.97, K.fy + 1.42, -1.2); },
    show(k) { G.visible = k; smoke.forEach(s => { s.visible = k; }); } };
  T.set(0); return T;
}
// an open coal wagon (for the ghost on the through track)
export function coalWagon() {
  const G = new THREE.Group(), tm = (c, o) => new THREE.MeshToonMaterial({ color: c, gradientMap: GM, transparent: true, opacity: o, depthWrite: false }), ink = new THREE.MeshBasicMaterial({ color: 0x1b1b2f, transparent: true, opacity: 0.8, side: THREE.BackSide, depthWrite: false });
  const body = tm(0xB07A4A, 0.62), coal = tm(0x16181C, 0.9), dark = tm(0x2B2F36, 0.8), N = { cast: false, recv: false };
  mesh(new THREE.BoxGeometry(6.9, 1.95, 3.0), ink, Object.assign({ p: [0, 2.0, 0], to: G }, N));                       // a dark hull behind the body: an outline
  box(6.5, 1.55, 2.6, body, Object.assign({ p: [0, 2.0, 0], to: G }, N)); [-2.1, 0, 2.1].forEach(x => box(0.14, 1.6, 2.66, dark, Object.assign({ p: [x, 2.0, 0], to: G }, N))); box(6.7, 0.3, 1.9, dark, Object.assign({ p: [0, 1.05, 0], to: G }, N));
  [[-2.1, 1.25, 0.2], [-0.7, 1.45, -0.15], [0.8, 1.35, 0.2], [2.2, 1.15, -0.1]].forEach(([x, r, z]) => mesh(new THREE.ConeGeometry(r, r * 1.0, 7), coal, Object.assign({ p: [x, 2.78 + r * 0.42, z], s: [1, 1, 0.82], to: G }, N)));
  box(6.2, 0.2, 2.4, coal, Object.assign({ p: [0, 2.75, 0], to: G }, N));
  [-2.2, 2.2].forEach(x => [-0.77, 0.77].forEach(z => cyl(0.46, 0.46, 0.16, dark, Object.assign({ p: [x, K.railY + 0.46, z], r: [Math.PI / 2, 0, 0], to: G }, N), 14)));
  return G;
}

// ---------- flags, drawn in code
export function drawFlag(g, kind, w, h) {
  if (kind === 'cs') { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#D7141A'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#11457E'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h / 2); g.lineTo(0, h); g.closePath(); g.fill(); }
  else { g.fillStyle = '#111111'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#DD0000'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#FFCE00'; g.fillRect(0, h * 2 / 3, w, h / 3 + 1); }
}
const flagTex = (kind) => canvasTex(300, 200, (g, w, h) => { drawFlag(g, kind, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
export function flagpole(kind, ph = 4.0, fw = 1.35) {
  const g = new THREE.Group(), fh = fw * 2 / 3; cyl(0.045, 0.06, ph, M.white, { p: [0, ph / 2, 0], to: g }, 8); sph(0.09, M.brass, { p: [0, ph + 0.05, 0], to: g }, 8); cyl(0.16, 0.2, 0.2, M.stone, { p: [0, 0.1, 0], to: g }, 8);
  const geo = new THREE.PlaneGeometry(fw, fh, 10, 1); geo.translate(fw / 2, 0, 0); const base = geo.attributes.position.array.slice();
  const cloth = mesh(geo, new THREE.MeshBasicMaterial({ map: flagTex(kind), side: THREE.DoubleSide }), { p: [0.04, ph - fh / 2 - 0.08, 0], to: g, cast: false, recv: false });
  g.userData = { cloth, wave(t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, 0.07 * (x / fw) * Math.sin(x * 4.2 - t * 5)); p.setY(i, base[i * 3 + 1] - 0.05 * (x / fw) * (x / fw)); } p.needsUpdate = true; } };
  return g;
}
const board = (text, w, h, o = {}) => { const t = canvasTex(Math.round(w * 200), Math.round(h * 200), (g, cw, ch) => { g.fillStyle = o.bg ?? '#F7F3E8'; g.fillRect(0, 0, cw, ch); g.strokeStyle = o.fg ?? '#1b1b2f'; g.lineWidth = 16; g.strokeRect(8, 8, cw - 16, ch - 16); g.fillStyle = o.fg ?? '#1b1b2f'; let fs = ch * 0.66; g.font = `900 ${fs}px Inter`; while (g.measureText(text).width > cw - 60) { fs -= 4; g.font = `900 ${fs}px Inter`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + fs * 0.04); });
  return new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide }); };
export function nameBoard(text, w = 2.2, h = 0.9, legs = 2.4, o = {}) {       // a double-sided board on two posts
  const g = new THREE.Group(), m = board(text, w, h, o); [-1, 1].forEach(s => box(0.1, legs + h, 0.1, M.woodD, { p: [s * (w / 2 - 0.12), (legs + h) / 2, 0], to: g }));
  box(w, h, 0.07, M.woodD, { p: [0, legs + h / 2, 0], to: g }); mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), m, { p: [0, legs + h / 2, 0.04], to: g, cast: false, recv: false }); mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), m, { p: [0, legs + h / 2, -0.04], r: [0, Math.PI, 0], to: g, cast: false, recv: false });
  return g;
}
function building(w, h, d, o = {}) {                 // a plain station building: walls, a pitched roof, windows and a door on the front (+z by default)
  const g = new THREE.Group(), T = new THREE.Group(); box(w, h, d, o.wall ?? M.wall, { p: [0, h / 2, 0], to: T }); box(w + 0.1, 0.5, d + 0.1, M.stone, { p: [0, 0.25, 0], to: T, cast: false });
  const rs = new THREE.Shape(); rs.moveTo(-d / 2 - 0.5, 0); rs.lineTo(0, d * 0.36); rs.lineTo(d / 2 + 0.5, 0); rs.closePath(); mesh(new THREE.ExtrudeGeometry(rs, { depth: w + 0.8, bevelEnabled: false }), o.roof ?? M.tile, { p: [-w / 2 - 0.4, h, 0], r: [0, Math.PI / 2, 0], to: T });
  const n = Math.max(2, Math.round(w / 3.2)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n, door = i === Math.floor(n / 2); [1, -1].forEach(s => { if (door) { box(1.3, 2.4, 0.08, M.woodD, { p: [x, 1.2, s * (d / 2 + 0.02)], to: T, cast: false }); box(1.5, 0.12, 0.1, M.stone, { p: [x, 2.46, s * (d / 2 + 0.02)], to: T, cast: false }); } else { box(1.2, 1.5, 0.06, toon(0x2E4A5E), { p: [x, h * 0.55, s * (d / 2 + 0.02)], to: T, cast: false }); box(1.36, 0.1, 0.1, M.white, { p: [x, h * 0.55 - 0.8, s * (d / 2 + 0.03)], to: T, cast: false }); box(0.06, 1.5, 0.08, M.white, { p: [x, h * 0.55, s * (d / 2 + 0.03)], to: T, cast: false }); } }); }
  g.add(bake(T)); return g;
}
// instanced spruces: a trunk and three stacked cones
function spruces(list, to) {
  const n = list.length, tm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 6), M.woodD, n), cm = [0, 1, 2].map(i => new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), toon([0x2C5F47, 0x34704F, 0x3D7F57][i]), n));
  const d = new THREE.Object3D(); list.forEach(([x, z, s], i) => { d.rotation.set(0, i * 1.7, 0); d.position.set(x, 0.9 * s, z); d.scale.set(s, 1.8 * s, s); d.updateMatrix(); tm.setMatrixAt(i, d.matrix);
    [[2.3, 3.6, 2.6], [1.8, 3.2, 4.6], [1.25, 2.8, 6.4]].forEach(([r, h, y], k) => { d.position.set(x, y * s, z); d.scale.set(r * s, h * s, r * s); d.updateMatrix(); cm[k].setMatrixAt(i, d.matrix); }); });
  [tm, ...cm].forEach(m => { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; to.add(m); }); return cm;
}

// ---------- the world
export const SW = AS - 55, BUF = AS + 2, BX = -1.0, PY = 1.6;
export const branchZ = (x) => { const k = clamp((x - SW) / 30); return 4.6 * k * k * (3 - 2 * k); };       // the platform track at As: leaves the main line at the switch, ends at the buffer stop
export function world(scene) {
  const G = new THREE.Group(); scene.add(G); const flatR = [-Math.PI / 2, 0, 0];
  mesh(new THREE.PlaneGeometry(3600, 1400), M.grass, { r: flatR, to: G, cast: false });
  mesh(new THREE.PlaneGeometry(312, 150), M.forest, { r: flatR, p: [-160, 0.015, 0], to: G, cast: false });
  // distant wooded hills
  const hillM = toon(0x5E8A62); [[-300, -420, 260], [200, -480, 300], [700, -440, 240], [-800, -460, 280], [1150, -470, 260], [-1200, -430, 240], [0, 470, 300], [-600, 450, 260], [600, 460, 280], [1200, 450, 240], [-1150, 470, 260]].forEach(([x, z, r]) => mesh(new THREE.SphereGeometry(r, 20, 10), hillM, { p: [x, -r * 0.72, z], s: [1.6, 1, 1], to: G, cast: false, recv: false }));
  // the main line: ballast, rails, sleepers in three stretches (the middle one, around the border, can be torn up)
  const mid = new THREE.Group(), rest = new THREE.Group(); G.add(mid, rest);
  const stretch = (x0, x1, to) => { const L = x1 - x0, c = (x0 + x1) / 2; box(L, 0.12, 3.5, M.ballast, { p: [c, 0.06, 0], to, cast: false }); [-K.g, K.g].forEach(z => box(L, 0.14, 0.1, M.rail, { p: [c, 0.27, z], to })); };
  stretch(-1300, -45, rest); stretch(45, 1300, rest); stretch(-45, 45, mid);
  const sl = (xs, to, fn = () => 0, rot = () => 0) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.1, 2.5), M.sleeper, xs.length), d = new THREE.Object3D(); xs.forEach((x, i) => { d.position.set(x, 0.16, fn(x)); d.rotation.y = rot(x); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m; };
  const xsA = [], xsB = []; for (let x = -1300 + 0.35; x < 1300; x += 0.7) (Math.abs(x) < 45 ? xsB : xsA).push(x); sl(xsA, rest); sl(xsB, mid);
  // the torn-up bed: grass over the old ballast, loose sleepers
  const torn = new THREE.Group(); G.add(torn); box(90, 0.1, 3.3, M.bed, { p: [0, 0.05, 0], to: torn, cast: false });
  { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.1, 2.5), M.sleeper, 46), d = new THREE.Object3D(), r = rnd(77); for (let i = 0; i < 46; i++) { const x = -44 + i * 1.95 + (r() - 0.5) * 0.8; d.position.set(x, 0.14 + (i % 9 === 4 ? 0.1 : 0), (r() - 0.5) * 1.3); d.rotation.set(0, (r() - 0.5) * 1.1, (i % 9 === 4 ? 0.12 : 0)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; torn.add(m); }
  [[-7.5, 1.9, 0.5], [6.4, -1.7, -0.3], [15, 1.6, 0.2]].forEach(([x, z, a]) => box(4.6, 0.14, 0.1, M.rail, { p: [x, 0.16, z], r: [0, a, 0], to: torn })); torn.visible = false;

  // ---- the forest cutting: spruces on both sides from x = -300 to the border, a thin line of trees along the far edges of the meadow
  const tl = [], r = rnd(11); for (let i = 0; i < 620; i++) { const x = -305 + r() * 301, sz = r() < 0.5 ? -1 : 1, z = sz * (7.5 + Math.pow(r(), 1.5) * 62), s = 0.75 + r() * 0.7; if (x > -4.5) continue; tl.push([x, z, s]); }
  for (let i = 0; i < 230; i++) { const x = -92 + r() * 87, sz = r() < 0.5 ? -1 : 1, z = sz * (7.2 + Math.pow(r(), 1.3) * 40), s = 0.8 + r() * 0.75; tl.push([x, z, s]); }
  for (let x = -1300; x < 1300; x += 9) { [-1, 1].forEach(sz => { if (x > -310 && x < -4) return; tl.push([x + r() * 5, sz * (88 + r() * 26), 1.1 + r() * 0.8]); if (r() < 0.5) tl.push([x + r() * 8, sz * (120 + r() * 30), 1.2 + r() * 0.8]); }); }
  [[60, -30], [72, -38], [110, 34], [215, -44], [240, 40], [-380, -40], [-600, 44], [-640, -36], [-820, -30], [-960, -34], [-990, 30], [-860, 38]].forEach(([x, z]) => { tl.push([x, z, 1.2], [x + 4, z - 3 * Math.sign(z), 0.9]); });
  spruces(tl, G);

  // ---- the border at x = 0
  const B = new THREE.Group(); G.add(B);
  const post = new THREE.Group(); post.position.set(0, 0, -5.2); B.add(post); for (let i = 0; i < 8; i++) box(0.32, 0.42, 0.32, i % 2 ? M.white : M.red, { p: [0, 0.3 + 0.21 + i * 0.42, 0], to: post }); box(0.5, 0.3, 0.5, M.stone, { p: [0, 0.15, 0], to: post }); mesh(new THREE.ConeGeometry(0.27, 0.3, 4), M.iron, { p: [0, 3.81, 0], r: [0, Math.PI / 4, 0], to: post });
  const dashM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF }); const dashes = new THREE.Group(); B.add(dashes);
  for (let z = -60; z <= 30; z += 1.7) { const onBed = Math.abs(z) < 1.9; if (Math.abs(z + 5.2) < 0.5) continue; mesh(new THREE.PlaneGeometry(0.5, 1.1), dashM, { r: flatR, p: [0, onBed ? 0.225 : 0.03, z], to: dashes, cast: false, recv: false }); }
  const fcs = flagpole('cs', 4.15, 1.0), fde = flagpole('de', 4.15, 1.0); fcs.position.set(-1.75, 0, -7.2); fde.position.set(0.55, 0, -5.9); B.add(fcs, fde);
  // the barrier: a red-and-white pole across the rails on two supports just east of the line; the middle breaks into pieces
  const bRed = toon(0xD53A2E, { emissive: 0x5A1612 }), bWhite = toon(0xF7F3E8, { emissive: 0x5A574E });
  const bar = new THREE.Group(); B.add(bar); [-2.0, 2.0].forEach(z => { for (let i = 0; i < 5; i++) box(0.3, 0.36, 0.3, i % 2 ? bWhite : bRed, { p: [BX, 0.1 + 0.18 + i * 0.36, z], to: bar }); box(0.46, 0.14, 0.46, M.stone, { p: [BX, 0.07, z], to: bar }); });
  const segs = []; for (let i = 0; i < 10; i++) { const z = -2.25 + i * 0.5, m = cyl(0.1, 0.1, 0.5, i % 2 ? bWhite : bRed, { p: [BX, PY, z], r: [Math.PI / 2, 0, 0], to: bar }, 8); const rr = rnd(i * 13 + 3); segs.push({ m, z, mid: Math.abs(z) < 1.5, v: V(20 + rr() * 14, 3 + rr() * 5, Math.sign(z) * (2 + rr() * 5) + z * 1.2), w: V((rr() - 0.5) * 9, (rr() - 0.5) * 9, (rr() - 0.5) * 9) }); }
  const jag = new THREE.Group(); bar.add(jag); [-1, 1].forEach(sz => [[0.0, 0.5], [0.07, -0.4], [-0.06, 0.15]].forEach(([dy, a], k) => box(0.06, 0.07, 0.42, k % 2 ? bRed : bWhite, { p: [BX, PY + dy, sz * 1.36], r: [a * 0.5, a, 0], to: jag })));
  const shards = []; for (let i = 0; i < 30; i++) { const rr = rnd(i * 29 + 7), m = box(0.4 + rr() * 0.7, 0.07, 0.11, i % 2 ? M.white : M.red, { to: bar }); const z0 = (rr() - 0.5) * 2.6; shards.push({ m, z: z0, v: V(18 + rr() * 18, 2.5 + rr() * 7, Math.sign(z0) * (1.5 + rr() * 7) + z0), w: V((rr() - 0.5) * 12, (rr() - 0.5) * 12, (rr() - 0.5) * 12) }); }
  // tau < 0: whole. tau >= 0: seconds since the hit; hang > 1 stretches the fall (the pieces hang in the air)
  const fly = (m, s, tau, hang, rest, spin0) => {
    const tt = tau / hang, vy = s.v.y, g = 9.8, y = PY + vy * tt - 0.5 * g * tt * tt, land = y <= rest, tl2 = land ? (vy + Math.sqrt(vy * vy + 2 * g * (PY - rest))) / g * hang : tau, dr = (v) => v * (1 - Math.exp(-1.8 * tl2)) / 1.8;
    m.position.set(BX + dr(s.v.x), land ? rest : y, s.z + dr(s.v.z)); m.rotation.set(spin0 + (land ? 0 : s.w.x * tl2 / hang), s.w.y * tl2 / hang, land ? 0 : s.w.z * tl2 / hang);
  };
  // tau < 0: whole. tau >= 0: seconds since the hit; hang > 1 stretches the fall (the pieces hang in the air)
  const breakAt = (tau, hang = 1) => {
    jag.visible = tau >= 0; segs.forEach(s => { if (tau < 0 || !s.mid) { s.m.position.set(BX, PY, s.z); s.m.rotation.set(Math.PI / 2, 0, 0); return; } fly(s.m, s, tau, hang, 0.1, Math.PI / 2); });
    shards.forEach(s => { s.m.visible = tau >= 0; if (tau >= 0) fly(s.m, s, tau, hang, 0.06, 0); });
  };
  breakAt(-1);
  // loose pieces for the close shots (art-directed, in the film)
  const loose = Array.from({ length: 12 }, (_, i) => { const rr = rnd(i * 41 + 9), big = i < 5, m = big ? cyl(0.085, 0.085, 0.42 + rr() * 0.2, i % 2 ? M.white : M.red, { to: G }, 8) : box(0.26 + rr() * 0.3, 0.05, 0.07, i % 2 ? M.white : M.red, { to: G }); if (big) { const cap = cyl(0.087, 0.087, 0.12, i % 2 ? M.red : M.white, { p: [0, 0.2, 0], to: m, cast: false }, 8); } m.visible = false; return m; });
  // the guard hut in the meadow and a few fence posts
  const hut = new THREE.Group(); hut.position.set(HUT, 0, -7.5); G.add(hut); { const T = new THREE.Group(); box(3.2, 2.5, 2.6, M.plank, { p: [0, 1.25, 0], to: T }); const rs = new THREE.Shape(); rs.moveTo(-1.7, 0); rs.lineTo(0, 1.0); rs.lineTo(1.7, 0); rs.closePath(); mesh(new THREE.ExtrudeGeometry(rs, { depth: 3.8, bevelEnabled: false }), toon(0x6E5238), { p: [-1.9, 2.5, 0], r: [0, Math.PI / 2, 0], to: T }); box(0.9, 1.9, 0.06, M.woodD, { p: [-0.6, 0.95, 1.32], to: T, cast: false }); box(0.8, 0.7, 0.06, toon(0x2E4A5E), { p: [0.8, 1.6, 1.32], to: T, cast: false }); hut.add(bake(T)); }

  // ---- As station: platform on the south side along the platform track, the building, name boards, the buffer stop, the switch
  const A = new THREE.Group(); G.add(A); { const T = new THREE.Group();
    box(46, 0.5, 5.2, M.stone, { p: [AS, 0.25, 9.1], to: T }); box(46, 0.06, 0.3, M.white, { p: [AS, 0.5, 6.7], to: T, cast: false });
    for (let x = SW - 2; x < BUF; x += 2) { const xa = x, xb = Math.min(BUF, x + 2), za = branchZ(xa), zb = branchZ(xb), dx = xb - xa, dz = zb - za, L = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx); if (za < 0.02 && zb < 0.02) continue;
      box(L + 0.05, 0.12, 3.5, M.ballast, { p: [(xa + xb) / 2, 0.055, (za + zb) / 2], r: [0, ang, 0], to: T, cast: false }); [-K.g, K.g].forEach(off => box(L + 0.03, 0.14, 0.1, M.rail, { p: [(xa + xb) / 2 - off * dz / L, 0.27, (za + zb) / 2 + off * dx / L], r: [0, ang, 0], to: T })); }
    // buffer stop
    box(0.3, 0.9, 0.3, M.woodD, { p: [BUF + 0.4, 0.7, 4.6 - 0.75], to: T }); box(0.3, 0.9, 0.3, M.woodD, { p: [BUF + 0.4, 0.7, 4.6 + 0.75], to: T }); box(0.3, 0.4, 2.5, M.red, { p: [BUF + 0.3, 1.15, 4.6], to: T }); [-0.62, 0, 0.62].forEach(z => box(0.32, 0.42, 0.3, M.white, { p: [BUF + 0.3, 1.15, 4.6 + z], to: T, cast: false })); box(2.4, 0.5, 3.6, M.ballast, { p: [BUF + 1.6, 0.25, 4.6], to: T });
    A.add(bake(T)); const xsC = []; for (let x = SW + 6; x < BUF; x += 0.7) xsC.push(x); sl(xsC, A, branchZ, (x) => Math.atan2(-(branchZ(x + 0.5) - branchZ(x - 0.5)), 1));
    const bld = building(22, 6.2, 8.5); bld.position.set(AS + 2, 0.5, 16.2); A.add(bld); const nb = nameBoard('AŠ', 2.0, 1.0, 2.0); nb.position.set(AS, 0, 2.3); A.add(nb);
    const nb2 = nameBoard('AŠ', 2.6, 1.1, 0.01); nb2.position.set(AS + 2, 4.3, 11.9); A.add(nb2); [-18, 17].forEach(dx => { cyl(0.07, 0.09, 4.2, M.iron, { p: [AS + dx, 2.6, 10.8], to: A }, 8); sph(0.22, M.cream, { p: [AS + dx, 4.75, 10.8], to: A }, 10); });
  }
  // the switch: two blades that swing (k = 1 set west, the through track; k = 0 into the platform track), a lever stand with a disc
  const blades = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(SW + 12, 0.28, s * K.g + 0.9); const m = box(11, 0.16, 0.16, M.brass, { p: [-5.5, 0, 0], to: b }); A.add(b); return b; });
  const stand = new THREE.Group(); stand.position.set(SW + 1.5, 0, -2.6); A.add(stand); cyl(0.06, 0.08, 1.5, M.iron, { p: [0, 0.75, 0], to: stand }, 8); const disc = cyl(0.42, 0.42, 0.06, M.white, { p: [0, 1.7, 0], r: [Math.PI / 2, 0, 0], to: stand }, 16); cyl(0.3, 0.3, 0.07, M.red, { p: [0, 1.7, 0], r: [Math.PI / 2, 0, 0], to: stand }, 16);
  const setSwitch = (k) => { blades.forEach((b, i) => { b.rotation.y = lerp(-0.075, 0.012, k); b.position.z = (i ? 1 : -1) * K.g + lerp(0.86, 0.14, k); }); stand.rotation.y = lerp(0, Math.PI / 2, k); }; setSwitch(1);

  // ---- Hazlov halt: a low platform, a shelter, the board
  const Hz = new THREE.Group(); G.add(Hz); { const T = new THREE.Group(); box(48, 0.3, 3.4, M.stone, { p: [HAZ - 6, 0.15, 3.75], to: T }); box(48, 0.05, 0.25, M.white, { p: [HAZ - 6, 0.3, 2.2], to: T, cast: false });
    box(5, 2.6, 2.2, M.plank, { p: [HAZ - 19, 1.3, 11.6], to: T }); box(5.6, 0.14, 3.0, toon(0x6E5238), { p: [HAZ - 19, 2.7, 11.4], r: [0.12, 0, 0], to: T }); box(4.2, 1.9, 0.06, M.woodD, { p: [HAZ - 19, 1.15, 10.48], to: T, cast: false });
    Hz.add(bake(T)); const nb = nameBoard('HAZLOV', 1.9, 0.62, 2.45); nb.position.set(HAZ + 0.08, 0, -3.3); Hz.add(nb); const lamp = new THREE.Group(); cyl(0.07, 0.09, 3.6, M.iron, { p: [HAZ + 12, 2.1, 4.9], to: Hz }, 8); sph(0.22, M.cream, { p: [HAZ + 12, 3.95, 4.9], to: Hz }, 10); }

  // ---- Selb: a station yard south of the track, the building with its board, a folding army table, two signs, a truck, a jeep, a flagpole by the track
  const Sb = new THREE.Group(); G.add(Sb); { const T = new THREE.Group();
    mesh(new THREE.PlaneGeometry(70, 30), toon(0xD9CBA6), { r: flatR, p: [SELB, 0.02, 17], to: T, cast: false }); box(60, 0.4, 3.0, M.stone, { p: [SELB - 6, 0.2, 3.4], to: T });
    Sb.add(bake(T)); const bld = building(20, 6.4, 8, { wall: toon(0xE9D9B8), roof: toon(0x7A4A3A) }); bld.position.set(SELB + 26, 0, 9.5); bld.rotation.y = -Math.PI / 2; Sb.add(bld); const nb = nameBoard('SELB', 2.6, 0.95, 2.5); nb.position.set(SELB + 14, 0.4, 3.2); Sb.add(nb); }
  const table = new THREE.Group(); Sb.add(table); { const T = new THREE.Group(); box(2.6, 0.07, 1.0, M.olive, { p: [0, 0.98, 0], to: T }); [-1, 1].forEach(s => { box(0.06, 1.3, 0.06, M.oliveD, { p: [s * 0.9, 0.5, 0.3], r: [0.55, 0, 0], to: T }); box(0.06, 1.3, 0.06, M.oliveD, { p: [s * 0.9, 0.5, -0.3], r: [-0.55, 0, 0], to: T }); }); box(0.5, 0.03, 0.36, M.white, { p: [-0.5, 1.03, 0.05], r: [0, 0.2, 0], to: T, cast: false }); box(0.5, 0.03, 0.36, M.white, { p: [0.55, 1.03, -0.05], r: [0, -0.15, 0], to: T, cast: false }); box(0.4, 0.14, 0.3, M.woodD, { p: [0.05, 1.08, 0.1], to: T }); table.add(bake(T)); }
  const sign = (text, dir, col) => { const g = new THREE.Group(); box(0.12, 3.3, 0.12, M.woodD, { p: [0, 1.65, 0], to: g }); const w = 2.0, h = 0.8, sh = new THREE.Shape(); sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2 + 0.5, 0); sh.lineTo(w / 2, h / 2); sh.lineTo(-w / 2, h / 2); sh.closePath(); const a = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), toon(col), { p: [dir * 0.2, 2.85, -0.03], to: g }); if (dir < 0) a.scale.x = -1;
    mesh(new THREE.PlaneGeometry(1.84, 0.68), board(text, 1.84, 0.68, { bg: '#FFF8E8' }), { p: [dir * 0.2, 2.85, 0.045], to: g, cast: false, recv: false }); return g; };
  const sHome = sign('HOME', -1, 0x2A6B41), sStay = sign('STAY', 1, 0x6E7446); Sb.add(sHome, sStay);
  const truck = new THREE.Group(); Sb.add(truck); { const T = new THREE.Group(); box(2.0, 1.5, 2.3, M.olive, { p: [2.9, 1.65, 0], to: T }); box(1.2, 0.8, 2.34, M.olive, { p: [4.3, 1.3, 0], to: T }); box(0.06, 0.7, 1.9, toon(0x24465A), { p: [3.92, 2.0, 0], to: T, cast: false }); box(0.9, 0.62, 0.05, toon(0x24465A), { p: [2.9, 2.0, 1.16], to: T, cast: false });
    box(4.4, 0.25, 2.4, M.oliveD, { p: [-0.3, 1.05, 0], to: T }); box(4.4, 0.7, 0.1, M.olive, { p: [-0.3, 1.5, 1.2], to: T }); box(4.4, 0.7, 0.1, M.olive, { p: [-0.3, 1.5, -1.2], to: T }); box(0.1, 0.7, 2.4, M.olive, { p: [-2.5, 1.5, 0], to: T });
    const cs = new THREE.Shape(); cs.moveTo(-1.2, 0); cs.absellipse(0, 0, 1.2, 1.05, Math.PI, 0, true); cs.closePath(); mesh(new THREE.ExtrudeGeometry(cs, { depth: 4.2, bevelEnabled: false, curveSegments: 8 }), toon(0x8A8C5A), { p: [-2.4, 1.85, 0], r: [0, Math.PI / 2, 0], to: T });
    box(6.6, 0.3, 1.3, M.iron, { p: [0.9, 0.8, 0], to: T }); [[-1.3, 1], [3.6, 1], [-1.3, -1], [3.6, -1]].forEach(([x, z]) => cyl(0.55, 0.55, 0.36, M.dark, { p: [x, 0.55, z * 1.05], r: [Math.PI / 2, 0, 0], to: T }, 14)); [[-1.3, 1], [3.6, 1]].forEach(([x, z]) => cyl(0.22, 0.22, 0.38, M.olive, { p: [x, 0.55, z * 1.05], r: [Math.PI / 2, 0, 0], to: T, cast: false }, 10)); truck.add(bake(T)); }
  const jeep = new THREE.Group(); Sb.add(jeep); { const T = new THREE.Group(); box(3.1, 0.6, 1.5, M.olive, { p: [0, 0.85, 0], to: T }); box(1.1, 0.3, 1.5, M.olive, { p: [1.0, 1.25, 0], to: T }); box(0.06, 0.6, 1.4, toon(0x24465A), { p: [0.42, 1.55, 0], r: [0, 0, 0.2], to: T, cast: false }); box(0.5, 0.5, 1.3, M.oliveD, { p: [-0.5, 1.2, 0], to: T }); box(0.12, 0.7, 1.5, M.olive, { p: [-1.5, 1.2, 0], to: T }); cyl(0.36, 0.36, 0.2, M.dark, { p: [-1.72, 1.15, 0], r: [0, 0, Math.PI / 2], to: T }, 12);
    [[-1.0, 1], [1.05, 1], [-1.0, -1], [1.05, -1]].forEach(([x, z]) => cyl(0.42, 0.42, 0.28, M.dark, { p: [x, 0.42, z * 0.72], r: [Math.PI / 2, 0, 0], to: T }, 12)); jeep.add(bake(T)); }
  const fSelb = flagpole('cs', 5.2, 1.5); Sb.add(fSelb);
  table.position.set(SELB, 0, 13); sHome.position.set(SELB - 2.6, 0, 11.2); sStay.position.set(SELB + 2.6, 0, 11.2); truck.position.set(SELB + 12, 0, 9); jeep.position.set(SELB + 9, 0, 19); jeep.rotation.y = 0.5; fSelb.position.set(SELB - 14, 0, 4.2);

  return { G, mid, torn, post, dashes, fcs, fde, bar, loose, hut, blades, setSwitch, table, sHome, sStay, truck, jeep, fSelb, breakAt,
    tornUp(k) { mid.visible = !k; torn.visible = k; },
    wind(t, a = 0) { [fcs, fde, fSelb].forEach(f => { f.userData.wave(t); }); fcs.rotation.y = a; fde.rotation.y = a; } };
}
