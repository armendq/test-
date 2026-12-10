// Odd Postcards episode 18, the sisters at the flower pots (Haskell Free Library, Derby Line VT and Stanstead QC, late September 2018): sets.
// ONE world for the outdoor shots. The border runs along z at x = 0 as a row of flower pots across the lawn, up to the front of the library.
// USA is -x (screen left for a camera on the +z side looking toward -z), CANADA is +x. Schematic: not a model of the real site, no letters
// anywhere except the labels and the sign drawn in film.js; flags are plain fields (the Canadian leaf is a simple red shape).
// The library stands at z from -24 to -14, straddling x = 0, its entrance on the US side (x = -3.2). A sidewalk runs along its front from the
// Canadian street (+x) to the entrance. The reading room for the November shot is a separate set far away (ROOM at x = 300).
import { THREE, GM, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow } from './core.js';

export const K = { LZ: -14, DOORX: -3.2, POTS: [] };
for (let z = 0.0; z > -13.6; z -= 1.5) K.POTS.push(z);

function rep(tex, a, b) { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; }
const tm = (tex, o = {}) => new THREE.MeshToonMaterial(Object.assign({ map: tex, gradientMap: GM }, o));

const grassT = canvasTex(512, 512, (g, w, h) => {
  const r = rnd(18); g.fillStyle = '#7FA45A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(98,140,70,0.5)', 'rgba(150,180,96,0.45)', 'rgba(70,110,54,0.4)', 'rgba(190,190,110,0.25)'][i % 4]; g.fillRect(r() * w, r() * h, 1 + r() * 2, 2 + r() * 5); }
});
const brickT = canvasTex(512, 512, (g, w, h) => {
  const r = rnd(4); g.fillStyle = '#9C4E36'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = `rgb(${140 + r() * 40},${66 + r() * 22},${44 + r() * 16})`; g.fillRect(x + 1, y + 1, 30, 14); }
});
const graniteT = canvasTex(256, 256, (g, w, h) => {
  const r = rnd(9); g.fillStyle = '#A9A397'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,66,60' : '230,226,216'},${0.15 + r() * 0.25})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  g.strokeStyle = 'rgba(60,56,50,0.5)'; g.lineWidth = 2; for (let y = 0; y < h; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 42) % 2 ? 40 : 0; x < w; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } }
});
const pavT = canvasTex(256, 256, (g, w, h) => { const r = rnd(31); g.fillStyle = '#B8B2A6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(90,86,80,${r() * 0.18})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(80,76,70,0.45)'; g.lineWidth = 2; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
const woodT = canvasTex(512, 512, (g, w, h) => { const r = rnd(77); for (let y = 0; y < h; y += 32) { g.fillStyle = `rgb(${150 + r() * 25},${102 + r() * 18},${62 + r() * 12})`; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(60,36,20,0.4)'; g.fillRect(0, y, w, 2); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(90,56,30,0.25)'; g.fillRect(r() * w, y + 6 + r() * 20, 40 + r() * 120, 2); } } });
const booksT = canvasTex(512, 256, (g, w, h) => {
  const r = rnd(52); g.fillStyle = '#5A3A24'; g.fillRect(0, 0, w, h); const cols = ['#B8402E', '#2E5E8A', '#D9A43A', '#3E7A52', '#7A4A8A', '#E8DCC0', '#1F4F55', '#C46A3A'];
  for (let s = 0; s < 4; s++) { const y0 = s * 64 + 6; let x = 4; while (x < w - 6) { const bw = 8 + r() * 12, bh = 44 + r() * 12; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y0 + (54 - bh), bw, bh); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 2, y0 + (54 - bh) + 6, bw - 4, 3); x += bw + 1; } g.fillStyle = '#3E2818'; g.fillRect(0, y0 + 54, w, 10); }
});

export const M = {
  pot: toon(0xB9B2A4), potD: toon(0x8E887C), soil: toon(0x4A3626), leaf: toon(0x4E7E3E), leafD: toon(0x3A6430), red: toon(0xD8433A), yel: toon(0xF2C14E), pink: toon(0xE88AA0), white: toon(0xF4F1E8),
  brick: tm(rep(brickT, 4, 3)), granite: tm(rep(graniteT, 4, 1)), slate: toon(0x4A4E5A), trim: toon(0xEDE2C8), glassLit: flat(0xFFD58A), glassDim: toon(0x3E4A5A),
  car: toon(0xF2F2EE), carG: toon(0x2F6B4A), tyre: toon(0x24242A), carGlass: toon(0x5A7488), dark: toon(0x2A2A30), brass: toon(0xC9A048), gold: toon(0xD8B04A),
};

// ---------- flags (plain fields)
export function drawFlag(g, kind, w, h) {
  if (kind === 'ca') { g.fillStyle = '#D52B1E'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; g.fillRect(w / 4, 0, w / 2, h); g.fillStyle = '#D52B1E'; g.save(); g.translate(w / 2, h / 2); g.beginPath(); const s = h * 0.3; g.moveTo(0, -s); g.lineTo(s * 0.35, -s * 0.35); g.lineTo(s * 0.8, -s * 0.5); g.lineTo(s * 0.6, s * 0.15); g.lineTo(s * 0.15, s * 0.3); g.lineTo(s * 0.08, s * 0.95); g.lineTo(-s * 0.08, s * 0.95); g.lineTo(-s * 0.15, s * 0.3); g.lineTo(-s * 0.6, s * 0.15); g.lineTo(-s * 0.8, -s * 0.5); g.lineTo(-s * 0.35, -s * 0.35); g.closePath(); g.fill(); g.restore(); }
  else { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#B8342E'; g.fillRect(0, i * h / 7, w, h / 7 + 1); } g.fillStyle = '#2E3F7A'; g.fillRect(0, 0, w * 0.42, h * 4 / 7); g.fillStyle = 'rgba(255,255,255,0.85)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(w * 0.05 + x * w * 0.08, h * 0.07 + y * h * 0.14, 3.2, 0, 7); g.fill(); } }
}
const flagTex = (kind) => canvasTex(300, 200, (g, w, h) => { drawFlag(g, kind, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
export function flagpole(kind, ph = 6.5, fw = 1.6) {
  const g = new THREE.Group(), fh = fw / 2; cyl(0.05, 0.07, ph, M.white, { p: [0, ph / 2, 0], to: g }, 8); sph(0.1, M.brass, { p: [0, ph + 0.05, 0], to: g }, 8);
  const geo = new THREE.PlaneGeometry(fw, fh, 10, 1); geo.translate(fw / 2, 0, 0); const base = geo.attributes.position.array.slice();
  mesh(geo, new THREE.MeshBasicMaterial({ map: flagTex(kind), side: THREE.DoubleSide }), { p: [0.05, ph - fh / 2 - 0.08, 0], to: g, cast: false, recv: false });
  g.userData = { wave(t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, 0.1 * (x / fw) * Math.sin(x * 3.6 - t * 4.2)); } p.needsUpdate = true; } };
  return g;
}

// ---------- a flower pot: a wide stone planter with a lip, soil, a mound of leaves and flowers
export function pot(to, x, z, seed, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); to.add(g); const r = rnd(seed);
  cyl(0.36, 0.28, 0.5, M.pot, { p: [0, 0.25, 0], to: g }, 20); cyl(0.4, 0.4, 0.08, M.potD, { p: [0, 0.5, 0], to: g }, 20); cyl(0.34, 0.34, 0.04, M.soil, { p: [0, 0.53, 0], to: g, cast: false }, 16);
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * 0.2; sph(0.11 + r() * 0.06, i % 2 ? M.leaf : M.leafD, { p: [Math.cos(a) * d, 0.6 + r() * 0.12, Math.sin(a) * d], to: g }, 10); }
  const fc = [M.red, M.yel, M.pink, M.white][seed % 4];
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 0.05 + r() * 0.22; sph(0.045, fc, { p: [Math.cos(a) * d, 0.68 + r() * 0.12, Math.sin(a) * d], to: g, cast: false }, 8); }
  return g;
}

// ---------- the library: granite ground floor, brick above, a slate roof, a round corner tower, lit arched windows; the entrance on the US side
function windowAt(to, x, y, z, w, h, lit = true, face = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); to.add(g);
  box(w + 0.24, h + 0.24, 0.12, M.trim, { p: [0, 0, 0.0], to: g }); box(w, h, 0.14, lit ? M.glassLit : M.glassDim, { p: [0, 0, 0.02 * face], to: g, cast: false });
  cyl(w / 2 + 0.12, w / 2 + 0.12, 0.12, M.trim, { p: [0, h / 2, 0], r: [Math.PI / 2, 0, 0], to: g }, 16); cyl(w / 2, w / 2, 0.14, lit ? M.glassLit : M.glassDim, { p: [0, h / 2, 0.02 * face], r: [Math.PI / 2, 0, 0], to: g, cast: false }, 16);
  box(0.06, h, 0.16, M.trim, { p: [0, 0, 0.03 * face], to: g }); box(w, 0.06, 0.16, M.trim, { p: [0, h * 0.15, 0.03 * face], to: g });
  return g;
}
export function library(scene) {
  const L = new THREE.Group(); scene.add(L); const zf = K.LZ, D = 10, Wd = 17, x0 = -8.5;
  box(Wd, 3.4, D, M.granite, { p: [x0 + Wd / 2, 1.7, zf - D / 2], to: L });
  box(Wd, 4.4, D, M.brick, { p: [x0 + Wd / 2, 3.4 + 2.2, zf - D / 2], to: L });
  box(Wd + 0.4, 0.3, D + 0.4, M.trim, { p: [x0 + Wd / 2, 3.45, zf - D / 2], to: L }); box(Wd + 0.6, 0.4, D + 0.6, M.trim, { p: [x0 + Wd / 2, 7.8, zf - D / 2], to: L });
  // hipped slate roof
  const roof = new THREE.ConeGeometry(1, 1, 4, 1); roof.rotateY(Math.PI / 4); const rf = mesh(roof, M.slate, { p: [x0 + Wd / 2, 9.4, zf - D / 2], to: L }); rf.scale.set(Wd * 0.72, 3.2, D * 0.72);
  // the corner tower on the Canadian front corner
  const tx = x0 + Wd - 0.6, tz = zf - 0.4; cyl(2.0, 2.0, 9.2, M.brick, { p: [tx, 4.6, tz], to: L }, 24); cyl(2.05, 2.05, 3.4, M.granite, { p: [tx, 1.7, tz], to: L }, 24); cyl(2.2, 2.2, 0.35, M.trim, { p: [tx, 9.3, tz], to: L }, 24); cone(2.4, 4.2, M.slate, { p: [tx, 11.5, tz], to: L }, 24); sph(0.18, M.brass, { p: [tx, 13.7, tz], to: L }, 10);
  for (let i = 0; i < 3; i++) { const a = -0.2 + i * 0.75; windowAt(L, tx + Math.sin(a) * 2.02, 5.6, tz + Math.cos(a) * 2.02, 0.7, 1.4, true).rotation.y = a; }
  // front windows (ground floor and upper floor), all on the front face z = zf
  [-7, -5.2, -1.2, 1.2, 3.4, 5.6].forEach(x => windowAt(L, x, 1.8, zf + 0.02, 0.9, 1.6, true));
  [-7, -5.2, -3.2, -1.2, 1.2, 3.4, 5.6].forEach(x => windowAt(L, x, 5.4, zf + 0.02, 0.8, 1.5, true));
  // the entrance: an arched doorway with steps, on the US side
  const dx = K.DOORX; box(2.0, 2.7, 0.3, M.trim, { p: [dx, 1.35, zf + 0.12], to: L }); const door = box(1.4, 2.3, 0.32, toon(0x5A3420), { p: [dx, 1.15 + 0.35, zf + 0.16], to: L }); cyl(1.0, 1.0, 0.3, M.trim, { p: [dx, 2.7, zf + 0.12], r: [Math.PI / 2, 0, 0], to: L }, 20); cyl(0.7, 0.7, 0.32, M.glassLit, { p: [dx, 2.65, zf + 0.15], r: [Math.PI / 2, 0, 0], to: L, cast: false }, 20);
  for (let i = 0; i < 3; i++) box(3.2 - i * 0.3, 0.18, 1.2 - i * 0.35, M.granite, { p: [dx, 0.09 + i * 0.18, zf + 0.7 - i * 0.17], to: L });
  // the sign on the door (canvas set in film.js), hidden unless shown
  const signGeo = new THREE.PlaneGeometry(0.78, 1.0); const sign = mesh(signGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), { p: [dx, 1.95, zf + 0.34], to: L, cast: false, recv: false }); sign.visible = false;
  return { group: L, sign, door };
}

// ---------- a parked car: a plain white SUV with a green band (no letters, no badge)
export function car(to, x, z, ry = 0, col = M.car, band = M.carG) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; to.add(g);
  box(1.9, 0.8, 4.6, col, { p: [0, 0.75, 0], to: g }); box(1.75, 0.75, 2.7, col, { p: [0, 1.5, -0.35], to: g }); box(1.94, 0.16, 4.62, band, { p: [0, 0.82, 0], to: g });
  box(1.78, 0.55, 2.4, M.carGlass, { p: [0, 1.55, -0.35], to: g, cast: false }); box(1.6, 0.5, 0.1, M.carGlass, { p: [0, 1.52, 1.02], r: [-0.4, 0, 0], to: g, cast: false });
  [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.5], [0.95, -1.5]].forEach(([wx, wz]) => cyl(0.38, 0.38, 0.28, M.tyre, { p: [wx, 0.38, wz], r: [0, 0, Math.PI / 2], to: g }, 16));
  const door = new THREE.Group(); door.position.set(0.97, 0, 0.55); g.add(door); box(0.08, 1.1, 1.15, col, { p: [0, 1.0, -0.57], to: door }); box(0.09, 0.45, 0.9, M.carGlass, { p: [0, 1.6, -0.55], to: door, cast: false });
  return { g, door };
}

// a round leafy tree (maple), autumn tint
function tree(to, x, z, s, col) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); cyl(0.16 * s, 0.24 * s, 3.2 * s, 0x6A4E36, { p: [0, 1.6 * s, 0], to: g }, 8); const r = rnd(Math.round(x * 13 + z * 7)); for (let i = 0; i < 6; i++) sph((1.1 + r() * 0.6) * s, toon(col[i % col.length]), { p: [(r() - 0.5) * 1.6 * s, (3.6 + r() * 1.4) * s, (r() - 0.5) * 1.6 * s], to: g }, 12); return g; }
function house(to, x, z, w, d, h, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; to.add(g); box(w, h, d, toon(col), { p: [0, h / 2, 0], to: g }); const rf = new THREE.ConeGeometry(1, 1, 4); rf.rotateY(Math.PI / 4); const m = mesh(rf, toon(0x5A5048), { p: [0, h + 1.0, 0], to: g }); m.scale.set(w * 0.75, 2.0, d * 0.75); return g; }

export function world(scene) {
  const Wd = {};
  mesh(new THREE.PlaneGeometry(600, 600), tm(rep(grassT, 120, 120)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  // the sidewalk along the front of the library, from the Canadian street to the entrance, and the street on the Canadian side
  const sw = mesh(new THREE.PlaneGeometry(26, 2.2), tm(rep(pavT, 13, 1)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); sw.position.set(4, 0.012, K.LZ + 1.9);
  const st = mesh(new THREE.PlaneGeometry(9, 120), toon(0x6E6C68), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); st.position.set(19, 0.01, -10);
  const stU = mesh(new THREE.PlaneGeometry(9, 120), toon(0x6E6C68), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); stU.position.set(-17, 0.01, -10);
  Wd.lib = library(scene);
  Wd.pots = K.POTS.map((z, i) => pot(scene, 0, z, i + 3));
  Wd.fUS = flagpole('us'); Wd.fUS.position.set(-10.5, 0, K.LZ + 2.5); Wd.fCA = flagpole('ca'); Wd.fCA.position.set(11.5, 0, K.LZ + 2.5); scene.add(Wd.fUS, Wd.fCA);
  Wd.suv = car(scene, -4.6, 3.2, -0.25);                       // the Border Patrol car, parked on the US side
  Wd.carCA = car(scene, 17.0, -11.5, 0, toon(0x7FA6C8), toon(0x6A90B4));   // a visitor's car on the Canadian street
  const cols = [[0xC8642E, 0xD88A3A, 0x9AA048], [0xD9A43A, 0xB8502E, 0x7E9A48], [0x8AA048, 0xC97A34, 0xE0B04A]];
  [[-12, 2, 1.1, 0], [-14, -8, 1.2, 1], [13, 3, 1.0, 2], [15, -20, 1.3, 0], [-13, -22, 1.2, 2], [6, -30, 1.4, 1], [-6, -32, 1.3, 0], [24, 6, 1.1, 1], [-24, 8, 1.2, 2]].forEach(([x, z, s, c]) => tree(scene, x, z, s, cols[c]));
  const hc = [0xE8DCC0, 0xC9B79A, 0xD8C8A8, 0xB8C4C8, 0xE0C8A0];
  for (let i = 0; i < 10; i++) { house(scene, -26 - (i % 3) * 9, -6 - Math.floor(i / 3) * 12, 7, 7, 5 + (i % 2), hc[i % 5]); house(scene, 28 + (i % 3) * 9, -6 - Math.floor(i / 3) * 12, 7, 7, 5 + (i % 2) * 1.5, hc[(i + 2) % 5]); }
  Wd.wave = (t) => { Wd.fUS.userData.wave(t); Wd.fCA.userData.wave(t + 1.1); };
  return Wd;
}

// ---------- the reading room (early November): warm lamps, shelves, the thin black border line across the wooden floor. Placed at x = 300.
export function room(scene) {
  const R = new THREE.Group(); R.position.set(300, 0, 0); scene.add(R);
  mesh(new THREE.PlaneGeometry(14, 12), tm(rep(woodT, 3, 3)), { r: [-Math.PI / 2, 0, 0], to: R, cast: false });
  box(14, 4.2, 0.2, toon(0xE9D8B4), { p: [0, 2.1, -5], to: R }); box(0.2, 4.2, 12, toon(0xE9D8B4), { p: [-7, 2.1, 1], to: R }); box(0.2, 4.2, 12, toon(0xE9D8B4), { p: [7, 2.1, 1], to: R });
  const bm = tm(booksT); [[-4.2, -4.85, 0], [0, -4.85, 0], [4.2, -4.85, 0]].forEach(([x, z]) => { box(3.8, 2.9, 0.5, toon(0x5A3A24), { p: [x, 1.45, z - 0.05], to: R }); mesh(new THREE.PlaneGeometry(3.6, 2.7), bm, { p: [x, 1.45, z + 0.21], to: R, cast: false }); });
  [[-6.85, -1.5], [6.85, -1.5]].forEach(([x, z]) => { box(0.5, 2.9, 3.8, toon(0x5A3A24), { p: [x, 1.45, z], to: R }); mesh(new THREE.PlaneGeometry(3.6, 2.7), bm, { p: [x + (x < 0 ? 0.26 : -0.26), 1.45, z], r: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0], to: R, cast: false }); });
  // reading tables and two lamps with warm light
  [[-3.2, 0.5], [3.2, 0.5]].forEach(([x, z]) => { box(2.0, 0.08, 1.0, toon(0x8A5A36), { p: [x, 0.76, z], to: R }); [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].forEach(([a, b]) => box(0.07, 0.74, 0.07, toon(0x6A4428), { p: [x + a, 0.37, z + b], to: R })); cyl(0.03, 0.03, 0.4, 0x2A2A30, { p: [x, 0.98, z], to: R }, 8); cone(0.18, 0.2, 0x2F6B4A, { p: [x, 1.22, z], to: R }, 14); const pl = new THREE.PointLight(0xFFC27A, 2.2, 9, 1.4); pl.position.set(x, 1.4, z); R.add(pl); glow(0xFFD08A, 0.5, { p: [x, 1.1, z], to: R }); });
  // ceiling lamps
  [-3, 3].forEach(x => { cyl(0.02, 0.02, 0.8, 0x2A2A30, { p: [x, 3.8, -1], to: R }, 6); sph(0.28, flat(0xFFE2B0), { p: [x, 3.3, -1], to: R, cast: false }, 14); const pl = new THREE.PointLight(0xFFD9A0, 3.0, 12, 1.2); pl.position.set(x, 3.2, -1); R.add(pl); glow(0xFFE8C0, 1.4, { p: [x, 3.3, -1], to: R, a: 0.6 }); });
  // the thin flaking black line across the floor at x = 0 (local), with small gaps
  const lr = rnd(64); for (let z = -4.7; z < 6.5; z += 0.32) if (lr() > 0.12) box(0.045, 0.006, 0.26 + lr() * 0.04, flat(0x111111), { p: [0, 0.004, z], to: R, cast: false, recv: false });
  // the notice on the wall by the door (canvas set in film.js)
  box(0.9, 1.1, 0.06, toon(0x8A5A36), { p: [-1.9, 1.75, -4.5], to: R }); const sign = mesh(new THREE.PlaneGeometry(0.6, 0.78), new THREE.MeshBasicMaterial({ color: 0xffffff }), { p: [-1.9, 1.75, -4.46], to: R, cast: false, recv: false });
  box(0.12, 2.4, 1.3, toon(0x5A3420), { p: [-6.92, 1.2, 4.6], to: R });
  return { group: R, sign };
}

// ---------- the watch box: a small dark box, the lid open, a gold watch with a white face and a moving second hand
export function watchBox(scene) {
  const g = new THREE.Group(); scene.add(g);
  box(0.16, 0.06, 0.12, toon(0x1F2F4A), { p: [0, 0.03, 0], to: g }); const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.06); g.add(lid); box(0.16, 0.012, 0.12, toon(0x1F2F4A), { p: [0, 0.0, 0.06], to: lid }); lid.rotation.x = -1.9;
  box(0.14, 0.01, 0.1, toon(0xEDE2C8), { p: [0, 0.062, 0], to: g, cast: false });
  const face = new THREE.Group(); face.position.set(0, 0.075, 0.0); face.rotation.x = -Math.PI / 2 + 0.5; g.add(face);
  cyl(0.034, 0.034, 0.012, M.gold, { p: [0, 0, 0], r: [Math.PI / 2, 0, 0], to: face, cast: false }, 24); cyl(0.028, 0.028, 0.014, flat(0xFBF6EA), { p: [0, 0, 0.001], r: [Math.PI / 2, 0, 0], to: face, cast: false }, 24);
  box(0.022, 0.012, 0.006, toon(0x6A4428), { p: [-0.05, 0, 0], to: face }); box(0.022, 0.012, 0.006, toon(0x6A4428), { p: [0.05, 0, 0], to: face });
  const hands = new THREE.Group(); hands.position.set(0, 0, 0.009); face.add(hands);
  const hh = box(0.004, 0.016, 0.002, flat(0x1b1b2f), { p: [0, 0.007, 0], to: hands, cast: false }); const mm = new THREE.Group(); hands.add(mm); box(0.003, 0.022, 0.002, flat(0x1b1b2f), { p: [0, 0.01, 0], to: mm, cast: false }); mm.rotation.z = -2.1; hh.rotation.z = 0.9;
  const sec = new THREE.Group(); sec.position.z = 0.0015; hands.add(sec); box(0.0016, 0.026, 0.0015, flat(0xC8372D), { p: [0, 0.011, 0], to: sec, cast: false });
  // a gift bag beside it (paper, two rope handles, tissue)
  const bag = new THREE.Group(); bag.position.set(0.16, 0, -0.2); g.add(bag); box(0.22, 0.28, 0.1, toon(0xE07A5F), { p: [0, 0.14, 0], to: bag }); [-0.05, 0.05].forEach(x => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 12, Math.PI), toon(0x1b1b2f)); h.position.set(x, 0.28, 0); bag.add(h); }); cone(0.07, 0.1, 0xF4F1E8, { p: [0, 0.31, 0], to: bag }, 6);
  return { g, sec, tick(t) { sec.rotation.z = -Math.floor(t) * (Math.PI / 30) - Math.PI / 30 * eoutTick(t - Math.floor(t)); } };
}
const eoutTick = (x) => (x < 0.12 ? x / 0.12 : 1);
