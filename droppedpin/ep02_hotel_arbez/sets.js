// Odd Postcards, episode 2 sets: the hotel on the border. Inside (bar room, staircase, landing) and outside (the house on the line).
// All geometry is built here from primitives. Looking from +z toward -z, +x is the right of the screen.
// France is the left side (x below the border), Switzerland the right side.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, V, rnd, lerp, clamp } from './core.js';

export const RED = 0xE8413A, PAPER = 0xFFF1D6, TEAL = 0x1F6F78, TEALD = 0x17535B, WOOD = 0xA9753F, WOODL = 0xD9B27A, WOODD = 0x6E4A2A;
// ---------- the staircase: 12 steps rising to the right. The border crosses it between step 5 and step 6.
export const ST = { x0: -2.2, run: 0.34, rise: 0.3, n: 12, z0: -3.9, z1: -2.3 };
export const XB = ST.x0 + 6 * ST.run;                         // border plane inside the house
export const stepX = (i) => ST.x0 + (i + 0.5) * ST.run;
export const stepY = (i) => (i < 0 ? 0 : (Math.min(i, ST.n - 1) + 1) * ST.rise);
export const ZF = ST.z1 + 0.09;                               // figures stand just in front of the stair's side face
export const TOPX = ST.x0 + ST.n * ST.run, TOPY = ST.n * ST.rise;

// a row of red and white dashes from a to b. Returns the meshes in order, for a growing reveal.
export function dashes(to, a, b, len = 0.42, w = 0.13, h = 0.03, o = {}) {
  const d = b.clone().sub(a), L = d.length(), n = Math.max(1, Math.round(L / len)), out = [], q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize());
  const mr = flat(o.red ?? RED), mw = flat(o.white ?? 0xFFFFFF);
  for (let i = 0; i < n; i++) { const m = mesh(new THREE.BoxGeometry(w, h, L / n * 0.98), i % 2 ? mw : mr, { to, cast: false, recv: false }); m.position.copy(a).addScaledVector(d, (i + 0.5) / n); m.quaternion.copy(q); out.push(m); }
  return out;
}
export const show = (arr, k) => arr.forEach((m, i) => { m.visible = i < Math.round(k * arr.length); });

export function flagTex(kind) {
  return canvasTex(300, 200, (g, w, h) => {
    if (kind === 'fr') { g.fillStyle = '#2B4FA8'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#FFFFFF'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#E8413A'; g.fillRect(2 * w / 3, 0, w / 3, h); }
    else { g.fillStyle = '#E8413A'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; g.fillRect(w / 2 - 20, h / 2 - 62, 40, 124); g.fillRect(w / 2 - 62, h / 2 - 20, 124, 40); }
    g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  });
}
export function signTex(text, bg = '#FFF1D6', fg = '#1b1b2f', w = 512, h = 160) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = fg; g.font = `900 ${Math.round(h * 0.62)}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false, recv: false }, o));
const tex = (t, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: t, side: THREE.DoubleSide }, o));

// =====================================================================================  INSIDE
export function makeInterior(scene) {
  const R = {};
  // floor: sand planks
  const ft = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#D2AC72'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(120,80,40,${0.05 + r() * 0.09})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(90,58,30,0.55)'; g.fillRect(0, i * 64, w, 4); const x = r() * w; g.fillRect(x, i * 64, 4, 64); g.fillRect((x + 500) % w, i * 64, 4, 64); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(5, 4);
  const floor = mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshToonMaterial({ map: ft }), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 5], to: scene, cast: false });
  // back wall: teal below with a wainscot, warm paper above the landing level
  const wt = canvasTex(2000, 600, (g, w, h) => { const u = w / 40, yy = (y) => h - y * (h / 12);
    g.fillStyle = '#F2E3C3'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8D4AA'; for (let x = 0; x < w; x += 26) g.fillRect(x, 0, 8, yy(3.6));
    g.fillStyle = '#2A7F88'; g.fillRect(0, yy(3.6), w, h); g.fillStyle = '#17535B'; g.fillRect(0, yy(1.15), w, h); g.fillStyle = '#0F3F46'; for (let x = 0; x < w; x += 40) g.fillRect(x, yy(1.15), 4, h); g.fillStyle = '#E9C989'; g.fillRect(0, yy(1.22), w, 8); });
  plane(40, 12, new THREE.MeshToonMaterial({ map: wt }), { p: [0, 6, -4], to: scene, recv: true });
  // staircase
  const wood = toon(WOOD), tread = toon(WOODL), dark = toon(WOODD), depth = ST.z1 - ST.z0, zc = (ST.z0 + ST.z1) / 2;
  for (let i = 0; i < ST.n; i++) { box(ST.run, (i + 1) * ST.rise, depth, wood, { p: [stepX(i), (i + 1) * ST.rise / 2, zc], to: scene }); box(ST.run + 0.05, 0.06, depth + 0.05, tread, { p: [stepX(i), (i + 1) * ST.rise + 0.02, zc], to: scene }); }
  const railL = Math.hypot(ST.n * ST.run, ST.n * ST.rise) + 0.3; box(railL, 0.09, 0.09, dark, { p: [ST.x0 + ST.n * ST.run / 2, ST.n * ST.rise / 2 + 1.25, ST.z0 + 0.08], r: [0, 0, Math.atan2(ST.rise, ST.run)], to: scene });
  // landing with a low panel to hide behind, and the door of the upstairs room
  const LX = 9; box(LX - TOPX, 0.26, depth, dark, { p: [(LX + TOPX) / 2, TOPY - 0.13, zc], to: scene }); box(LX - TOPX, 0.05, depth + 0.05, tread, { p: [(LX + TOPX) / 2, TOPY + 0.02, zc], to: scene });
  R.panel = box(LX - TOPX - 0.5, 0.72, 0.08, toon(0x8A5E36), { p: [(LX + TOPX) / 2 + 0.25, TOPY + 0.36, ST.z1 - 0.05], to: scene }); box(LX - TOPX - 0.5, 0.09, 0.14, dark, { p: [(LX + TOPX) / 2 + 0.25, TOPY + 0.76, ST.z1 - 0.05], to: scene });
  for (let x = TOPX + 0.5; x < LX; x += 0.9) box(0.07, 0.72, 0.1, dark, { p: [x, TOPY + 0.36, ST.z1 - 0.02], to: scene });
  plane(1.15, 2.2, flat(0x0C2B30), { p: [4.9, TOPY + 1.1, -3.97], to: scene }); R.door = new THREE.Group(); R.door.position.set(4.33, TOPY, -3.95); scene.add(R.door); box(1.15, 2.2, 0.07, toon(0x3C8F8A), { p: [0.575, 1.1, 0], to: R.door }); sph(0.06, toon(0xE9C989), { p: [1.0, 1.05, 0.06], to: R.door });
  // the two flags on the wall say which side is which
  plane(0.9, 0.6, tex(flagTex('fr')), { p: [-1.95, 3.3, -3.96], to: scene }); plane(0.72, 0.72, tex(flagTex('ch')), { p: [1.05, 5.3, -3.96], to: scene });
  // a window at the far left: the traveler looks in from outside
  R.win = new THREE.Group(); R.win.position.set(-3.42, 1.86, -3.97); scene.add(R.win); plane(0.86, 1.06, flat(0x9FD6D2), { to: R.win }); for (const [w, h, x, y] of [[1.0, 0.09, 0, 0.55], [1.0, 0.09, 0, -0.55], [0.09, 1.16, -0.46, 0], [0.09, 1.16, 0.46, 0]]) box(w, h, 0.09, toon(0xE9C989), { p: [x, y, 0.05], to: R.win });
  // the border: across the floor, up the side of the stairs, up the wall
  const B = new THREE.Group(); scene.add(B); R.border = B;
  R.bFloor = dashes(B, V(XB, 0.02, 8.4), V(XB, 0.02, ST.z1 + 0.02), 0.5, 0.15, 0.03);
  R.bStair = dashes(B, V(XB, 0.0, ST.z1 + 0.02), V(XB, stepY(6) + 0.05, ST.z1 + 0.02), 0.3, 0.12, 0.03);
  R.bTread = dashes(B, V(XB + 0.02, stepY(6) + 0.06, ST.z1), V(XB + 0.02, stepY(6) + 0.06, ST.z0), 0.32, 0.07, 0.02);
  R.bWall = dashes(B, V(XB, stepY(6) + 0.1, -3.96), V(XB, 11.5, -3.96), 0.42, 0.12, 0.03);
  R.bAll = [...R.bFloor, ...R.bStair, ...R.bTread, ...R.bWall];
  // riser of the first Swiss step, painted, for the close shot
  const rt = canvasTex(512, 96, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8413A'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  R.riser = plane(depth, ST.rise * 0.5, tex(rt), { p: [XB - 0.012, stepY(5) + ST.rise * 0.5, zc], r: [0, -Math.PI / 2, 0], to: scene });
  // dining table across the border, in the foreground
  const T = new THREE.Group(); T.position.set(XB, 0, 3.1); scene.add(T); R.table = T;
  box(3.9, 0.1, 1.4, toon(0xFFF6E2), { p: [0, 1.0, 0], to: T }); box(3.7, 0.5, 1.25, toon(0xF1E3C4), { p: [0, 0.72, 0], to: T }); for (const sx of [-1.7, 1.7]) for (const sz of [-0.5, 0.5]) box(0.12, 0.95, 0.12, dark, { p: [sx, 0.47, sz], to: T });
  for (const px of [-1.35, -0.6, 0.6, 1.35]) { cyl(0.24, 0.24, 0.03, toon(0xFFFFFF), { p: [px, 1.07, 0.1], to: T }); cyl(0.13, 0.15, 0.02, toon(px < 0 ? 0xE9B36B : 0xD9534F), { p: [px, 1.09, 0.1], to: T }); cyl(0.06, 0.05, 0.2, toon(0xBFE3E0), { p: [px + 0.3, 1.15, -0.25], to: T }, 10); }
  R.bTable = dashes(T, V(0, 1.065, 0.7), V(0, 1.065, -0.7), 0.28, 0.1, 0.02);
  cyl(0.05, 0.05, 0.4, toon(0xC9D1E0), { p: [-0.9, 1.25, -0.45], to: T }, 8); plane(0.3, 0.2, tex(flagTex('fr')), { p: [-0.74, 1.36, -0.45], to: T }); cyl(0.05, 0.05, 0.4, toon(0xC9D1E0), { p: [0.9, 1.25, -0.45], to: T }, 8); plane(0.3, 0.2, tex(flagTex('ch')), { p: [1.06, 1.36, -0.45], to: T });
  // the round table of the soldiers, on the French side
  const S2 = new THREE.Group(); S2.position.set(-4.3, 0, 0.2); scene.add(S2); R.round = S2; cyl(0.95, 0.95, 0.09, toon(0x8A5E36), { p: [0, 0.95, 0], to: S2 }, 28); cyl(0.1, 0.16, 0.95, dark, { p: [0, 0.47, 0], to: S2 }); for (const [px, pz] of [[-0.35, 0.2], [0.3, -0.1], [0.05, 0.4]]) cyl(0.09, 0.08, 0.22, toon(0xE9C989), { p: [px, 1.1, pz], to: S2 }, 10);
  // the bar at the far left, shelves with bottles
  box(3.4, 1.15, 0.95, toon(0x7A5230), { p: [-9.4, 0.575, -3.3], to: scene }); box(3.6, 0.1, 1.1, toon(WOODL), { p: [-9.4, 1.2, -3.3], to: scene });
  for (const sy of [1.9, 2.6]) { box(3.2, 0.07, 0.3, dark, { p: [-9.4, sy, -3.8], to: scene }); const r = rnd(sy * 10); for (let i = 0; i < 9; i++) cyl(0.07, 0.09, 0.34 + r() * 0.16, toon([0x2F8F8A, 0xE9B36B, 0xD9534F, 0xF2E3C3][i % 4]), { p: [-10.8 + i * 0.36, sy + 0.24, -3.8], to: scene }, 10); }
  // the old framed picture of the house, and a door under the landing
  const pt = canvasTex(520, 400, (g, w, h) => { g.fillStyle = '#E7D2A2'; g.fillRect(0, 0, w, h); g.fillStyle = '#F6EBCD'; g.fillRect(0, 250, w, 150); g.fillStyle = '#C9B07A'; g.fillRect(120, 110, 280, 170); g.fillStyle = '#7A6340'; g.beginPath(); g.moveTo(100, 115); g.lineTo(260, 40); g.lineTo(420, 115); g.closePath(); g.fill(); g.fillStyle = '#5A4630'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillRect(150 + i * 62, 135 + j * 62, 30, 38); g.setLineDash([22, 14]); g.strokeStyle = '#B5372F'; g.lineWidth = 9; g.beginPath(); g.moveTo(300, 0); g.lineTo(300, h); g.stroke(); g.setLineDash([]); g.fillStyle = '#5A4630'; g.font = 'italic 700 40px "Crimson Text", Georgia, serif'; g.textAlign = 'center'; g.fillText('1863', 260, 350); });
  R.pic = new THREE.Group(); R.pic.position.set(-5.25, 2.45, -3.93); scene.add(R.pic); box(1.56, 1.24, 0.07, toon(0xB98A3E), { to: R.pic }); plane(1.36, 1.04, tex(pt), { p: [0, 0, 0.045], to: R.pic });
  R.crate = box(0.95, 0.85, 0.7, toon(0xB98A3E), { p: [-6.45, 0.425, -3.45], to: scene }); box(0.99, 0.08, 0.74, toon(0x8A5E36), { p: [-6.45, 0.82, -3.45], to: scene });
  box(1.1, 2.1, 0.07, toon(0x7A5230), { p: [4.6, 1.05, -3.95], to: scene }); sph(0.06, toon(0xE9C989), { p: [5.0, 1.0, -3.9], to: scene });
  // bullet holes on the French half of the wall
  R.holes = [[-2.55, 2.5], [-2.3, 3.2], [-4.2, 2.9], [-4.3, 1.7], [-3.9, 3.4]].map(([x, y], i) => { const t = canvasTex(128, 128, (g) => { g.strokeStyle = '#0d2a2e'; g.lineWidth = 5; const r = rnd(i + 3); for (let k = 0; k < 7; k++) { const a = r() * 6.28, l = 26 + r() * 30; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * l, 64 + Math.sin(a) * l); g.stroke(); } g.fillStyle = '#071a1d'; g.beginPath(); g.arc(64, 64, 17, 0, 7); g.fill(); g.fillStyle = '#F2E3C3'; g.beginPath(); g.arc(64, 64, 24, 0, 7); g.globalAlpha = 0.25; g.fill(); }); const m = plane(0.55, 0.55, tex(t, { transparent: true }), { p: [x, y, -3.955 + i * 0.001], to: scene }); m.visible = false; return m; });
  // hanging lamps
  R.lamps = [[-4.3, 0.2], [-9.2, -2.6]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 9.2, z); scene.add(g); cyl(0.015, 0.015, 5.4, flat(0x1b1b2f), { p: [0, -2.7, 0], to: g, cast: false }, 6); cone(0.42, 0.34, toon(0xF2C14E), { p: [0, -5.5, 0], to: g, cast: false }); sph(0.12, flat(0xFFF3C4), { p: [0, -5.72, 0], to: g, cast: false }); return g; });
  return R;
}

// the boot and trouser leg for the close shot on the stair
export function makeBoot() {
  const g = new THREE.Group(), bl = toon(0x4A4F58), tr = toon(0x7C8A6C);
  box(0.26, 0.5, 0.3, bl, { p: [0, 0.33, 0], to: g }); box(0.52, 0.2, 0.31, bl, { p: [0.12, 0.1, 0], to: g }); mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.2, 16, 1, false, 0, Math.PI), bl, { p: [0.38, 0.1, 0], r: [Math.PI / 2, 0, -Math.PI / 2], s: [1, 1, 1], to: g });
  box(0.58, 0.07, 0.34, toon(0x1B1D22), { p: [0.14, -0.02, 0], to: g }); box(0.27, 0.05, 0.31, toon(0x6B7280), { p: [0, 0.56, 0], to: g }); cyl(0.2, 0.17, 1.5, tr, { p: [0, 1.3, 0], to: g }, 14); return g;
}

// =====================================================================================  OUTSIDE
export function makeExterior(scene) {
  const R = {};
  R.groundM = toon(0xD9CC9A); R.ground = mesh(new THREE.CircleGeometry(260, 48), R.groundM, { r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  R.road = mesh(new THREE.PlaneGeometry(120, 2.4), toon(0xBFA878), { r: [-Math.PI / 2, 0, 0], p: [0, 0.015, 6.6], to: scene, cast: false });
  // far hills
  R.hills = [[-60, -120, 70, 0x2A7F88], [40, -140, 90, 0x1F6F78], [120, -110, 60, 0x3C9A98], [-140, -100, 70, 0x3C9A98]].map(([x, z, r, c]) => { const m = sph(r, flat(c, { fog: false }), { p: [x, -r * 0.62, z], to: scene, cast: false, recv: false }, 28); m.scale.y = 0.55; return m; });
  // pines
  R.pines = []; const r = rnd(21);
  for (let i = 0; i < 26; i++) { const left = i % 2 === 0, x = (left ? -1 : 1) * (7.5 + r() * 16) + (left ? -2 : 3), z = -16 + r() * 15, s = 0.9 + r() * 0.9, g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    cyl(0.14, 0.18, 0.7, toon(0x6E4A2A), { p: [0, 0.35, 0], to: g }, 8); g.userData.leaf = []; for (let k = 0; k < 3; k++) g.userData.leaf.push(cone(1.0 - k * 0.24, 1.3, toon(0x17535B), { p: [0, 1.2 + k * 0.8, 0], to: g }, 10)); g.userData.snow = cone(0.4, 0.55, toon(0xFFFDF5), { p: [0, 3.25, 0], to: g, cast: false }, 10); R.pines.push(g); }
  for (const [x, z, sc] of [[-6.6, -8.5, 1.5], [-8.6, -4.6, 1.2], [-5.2, -12.5, 1.7], [4.4, -9.5, 1.6], [6.3, -5.4, 1.25], [2.6, -13.5, 1.8], [-9.6, 1.5, 1.1], [7.4, 0.6, 1.15]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g);
    cyl(0.14, 0.18, 0.7, toon(0x6E4A2A), { p: [0, 0.35, 0], to: g }, 8); for (let k = 0; k < 3; k++) cone(1.0 - k * 0.24, 1.3, toon(0x17535B), { p: [0, 1.2 + k * 0.8, 0], to: g }, 10); g.userData.snow = cone(0.4, 0.55, toon(0xFFFDF5), { p: [0, 3.25, 0], to: g, cast: false }, 10); R.pines.push(g); }
  // the plot: a low fence around the field the line cuts in two
  R.plot = new THREE.Group(); scene.add(R.plot); for (const [w, d, x, z] of [[8.6, 0.1, -1, 3.6], [8.6, 0.1, -1, -3.6], [0.1, 7.2, -5.3, 0], [0.1, 7.2, 3.3, 0]]) box(w, 0.12, d, toon(0xB98A3E), { p: [x, 0.42, z], to: R.plot, cast: false });
  for (let i = 0; i <= 8; i++) for (const z of [3.6, -3.6]) box(0.12, 0.6, 0.12, toon(0x8A5E36), { p: [-5.3 + i * 1.075, 0.3, z], to: R.plot }); for (let i = 1; i < 6; i++) for (const x of [-5.3, 3.3]) box(0.12, 0.6, 0.12, toon(0x8A5E36), { p: [x, 0.3, -3.6 + i * 1.2], to: R.plot });
  // the house: three floors and a roof, two thirds on the French side
  const H = new THREE.Group(); scene.add(H); R.house = H; const HW = 6, HD = 4.4, FH = 1.45, cx = -1; R.dim = { HW, HD, FH, cx, x0: cx - HW / 2, x1: cx + HW / 2 };
  R.floors = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(cx, i * FH, 0); H.add(g); box(HW, FH, HD, toon(i === 0 ? 0xEAD7AE : 0xF4E6C4), { p: [0, FH / 2, 0], to: g }); box(HW + 0.08, 0.1, HD + 0.08, toon(0xC9A66B), { p: [0, FH - 0.03, 0], to: g });
    for (let k = 0; k < 5; k++) { const wx = -2.4 + k * 1.2; if (i === 0 && (k === 0 || k === 4)) continue; plane(0.56, 0.78, flat(0x1E4A52), { p: [wx, FH * 0.52, HD / 2 + 0.012], to: g }); plane(0.5, 0.05, flat(0xF4E6C4), { p: [wx, FH * 0.52, HD / 2 + 0.016], to: g }); for (const s of [-1, 1]) box(0.2, 0.82, 0.05, toon(0x2F8F8A), { p: [wx + s * 0.4, FH * 0.52, HD / 2 + 0.03], to: g, cast: false }); }
    return g; });
  // doors on the ground floor: one in France, one in Switzerland
  for (const dx of [-2.4, 2.4]) { box(0.8, 1.12, 0.06, toon(0x6E4A2A), { p: [dx, 0.56, HD / 2 + 0.03], to: R.floors[0] }); sph(0.05, toon(0xE9C989), { p: [dx + 0.26, 0.55, HD / 2 + 0.08], to: R.floors[0], cast: false }); }
  R.signBar = plane(1.5, 0.47, tex(signTex('BAR')), { p: [-2.4, 1.52, HD / 2 + 0.07], to: R.floors[0] }); R.signShop = plane(1.6, 0.47, tex(signTex('SHOP')), { p: [2.4, 1.52, HD / 2 + 0.07], to: R.floors[0] });
  R.signHotel = plane(3.2, 0.56, tex(signTex('HOTEL', '#FFF1D6', '#17535B', 640, 112)), { p: [0, FH + 1.47, HD / 2 + 0.07], to: R.floors[0] });
  const rs = new THREE.Shape(); rs.moveTo(-HD / 2 - 0.35, 0); rs.lineTo(HD / 2 + 0.35, 0); rs.lineTo(0, 1.75); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: HW + 0.7, bevelEnabled: false }); rg.translate(0, 0, -(HW + 0.7) / 2); rg.rotateY(Math.PI / 2);
  R.roof = new THREE.Group(); R.roof.position.set(cx, 3 * FH, 0); H.add(R.roof); R.roofM = toon(0x1F5F66); mesh(rg, R.roofM, { to: R.roof });
  box(0.5, 1.0, 0.5, toon(0xC9A66B), { p: [-1.9, 1.3, -0.6], to: R.roof }); box(0.5, 1.0, 0.5, toon(0xC9A66B), { p: [1.7, 1.3, 0.5], to: R.roof });
  const slope = Math.atan2(1.75, HD / 2 + 0.35), sl = Math.hypot(1.75, HD / 2 + 0.35);
  R.snow = [1, -1].map(s => mesh(new THREE.BoxGeometry(HW + 0.74, 0.1, sl * 0.9), toon(0xFFFDF5), { p: [0, 0.94, s * (HD / 2 + 0.35) / 2 * 0.98], r: [s * slope, 0, 0], to: R.roof, cast: false }));
  // the border on the ground and over the roof. The house stands at x from -4 to 2, the line is x = 0.
  const B = new THREE.Group(); scene.add(B); R.border = B;
  R.bFar = dashes(B, V(0, 0.04, -46), V(0, 0.04, -HD / 2 - 0.05), 0.9, 0.26, 0.05); R.bNear = dashes(B, V(0, 0.04, HD / 2 + 0.05), V(0, 0.04, 22), 0.9, 0.26, 0.05);
  R.bUnder = dashes(B, V(0, 0.04, -HD / 2), V(0, 0.04, HD / 2), 0.9, 0.26, 0.05);
  const ry = 3 * FH + 0.07, e = HD / 2 + 0.35;
  R.bRoof = [...dashes(B, V(0, ry, -e), V(0, ry + 1.75, 0), 0.6, 0.26, 0.06), ...dashes(B, V(0, ry + 1.75, 0), V(0, ry, e), 0.6, 0.26, 0.06)];
  R.bFront = dashes(B, V(0, 3 * FH, HD / 2 + 0.05), V(0, 0.05, HD / 2 + 0.05), 0.5, 0.2, 0.05);
  // the old line, further left, which the treaty replaces
  R.bOld = dashes(B, V(-9.5, 0.04, -46), V(-5.5, 0.04, 22), 0.9, 0.22, 0.05, { red: 0x8A8F9A, white: 0xC9CCD3 });
  // boundary stones
  R.stones = [[0, 4.6], [0, -4.6]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(0.5, 0.9, 0.5, toon(0xB9BEC7), { p: [0, 0.45, 0], to: g }); mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 14, 1, false, 0, Math.PI), toon(0xB9BEC7), { p: [0, 0.9, 0], r: [Math.PI / 2, Math.PI / 2, 0], to: g }); return g; });
  // flags on poles
  R.flags = [['fr', -6.2], ['ch', 4.2]].map(([k, x]) => { const g = new THREE.Group(); g.position.set(x, 0, 4.4); scene.add(g); cyl(0.06, 0.07, 5.2, toon(0xC9D1E0), { p: [0, 2.6, 0], to: g }, 10); sph(0.12, toon(0xE9C989), { p: [0, 5.25, 0], to: g }); const f = plane(k === 'fr' ? 1.8 : 1.3, k === 'fr' ? 1.2 : 1.3, tex(flagTex(k)), { p: [k === 'fr' ? 0.96 : 0.71, 4.45, 0], to: g }); g.userData.flag = f; return g; });
  // 1940: a barrier and a sentry box on the French road
  const C = new THREE.Group(); C.position.set(-4.4, 0, 6.6); scene.add(C); R.check = C; box(0.9, 2.0, 0.9, toon(0x6E7B62), { p: [-1.4, 1.0, -1.5], to: C }); cone(0.75, 0.5, toon(0x4E5A48), { p: [-1.4, 2.25, -1.5], r: [0, Math.PI / 4, 0], to: C }, 4);
  box(0.18, 1.1, 0.18, toon(0xF4F6FA), { p: [0, 0.55, 1.5], to: C }); const bt = canvasTex(512, 32, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8413A'; g.fillRect(i * w / 10, 0, w / 10, h); } });
  mesh(new THREE.BoxGeometry(0.12, 0.12, 3.4), new THREE.MeshToonMaterial({ map: bt }), { p: [0, 1.05, -0.2], to: C });
  // a crate of timber and a ladder for the building days
  R.timber = new THREE.Group(); R.timber.position.set(3.6, 0, 3.4); scene.add(R.timber); for (let i = 0; i < 5; i++) box(2.0, 0.14, 0.2, toon(0xC9A66B), { p: [0, 0.08 + (i % 2) * 0.15, -0.4 + i * 0.22], r: [0, 0.1 * (i % 3 - 1), 0], to: R.timber });
  return R;
}
export function makePin(s = 1) {
  const g = new THREE.Group();
  cyl(0.022 * s, 0.008 * s, 0.9 * s, toon(0xC9D1E0), { p: [0, 0.45 * s, 0], to: g }, 8);
  sph(0.17 * s, toon(0xE8413A), { p: [0, 0.98 * s, 0], to: g }); sph(0.05 * s, flat(0xFFD6D0), { p: [-0.06 * s, 1.06 * s, 0.1 * s], to: g, cast: false });
  return g;
}
export function makeCase(color = 0x8A5E36) { const g = new THREE.Group(); box(0.5, 0.36, 0.16, toon(color), { p: [0, 0.2, 0], to: g }); box(0.16, 0.06, 0.05, toon(0x3B2A20), { p: [0, 0.41, 0], to: g }); return g; }
export function makeHammer() { const g = new THREE.Group(); cyl(0.035, 0.035, 0.6, toon(0x8A5E36), { p: [0, 0.3, 0], to: g }, 8); box(0.3, 0.14, 0.14, toon(0x6B7280), { p: [0, 0.62, 0], to: g }); return g; }
