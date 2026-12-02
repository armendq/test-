// Odd Postcards, episode 4 sets: Hans Island. A signing room, the strait as a paper-relief map, the island itself,
// a podium, and the treaty's list of points on a desk. Looking from +z toward -z, +x is the right of the screen.
// Canada (Ellesmere Island) is the left side, Greenland (Kingdom of Denmark) the right side. North is -z.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, V, rnd, lerp, clamp } from './core.js';

export const RED = 0xE8413A, PAPER = 0xFFF1D6, TEAL = 0x1F6F78, SEA = 0x2E8A96, INKC = 0x1b1b2f;
const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false, recv: false }, o));
const tex = (t, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: t, side: THREE.DoubleSide }, o));

// ---------- flags (national flags only, no emblems of any office)
const LEAF = [[0, -1], [0.18, -0.62], [0.42, -0.74], [0.36, -0.28], [0.72, -0.44], [0.62, -0.18], [0.9, -0.08], [0.5, 0.22], [0.56, 0.4], [0.08, 0.34], [0.08, 0.75], [-0.08, 0.75], [-0.08, 0.34], [-0.56, 0.4], [-0.5, 0.22], [-0.9, -0.08], [-0.62, -0.18], [-0.72, -0.44], [-0.36, -0.28], [-0.42, -0.74], [-0.18, -0.62]];
export function drawFlag(g, kind, w, h) {
  if (kind === 'dk') { g.fillStyle = '#C8102E'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; g.fillRect(w * 12 / 37, 0, w * 4 / 37, h); g.fillRect(0, h * 12 / 28, w, h * 4 / 28); }
  else if (kind === 'ca') { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#D52B1E'; g.fillRect(0, 0, w / 4, h); g.fillRect(w * 3 / 4, 0, w / 4, h); const s = h * 0.36; g.beginPath(); LEAF.forEach(([x, y], i) => i ? g.lineTo(w / 2 + x * s, h / 2 + y * s * 0.95) : g.moveTo(w / 2 + x * s, h / 2 + y * s * 0.95)); g.closePath(); g.fill(); }
  else if (kind === 'gl') { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#D00C33'; g.fillRect(0, h / 2, w, h / 2); const cx = w * 7 / 18, r = h / 3; g.fillStyle = '#D00C33'; g.beginPath(); g.arc(cx, h / 2, r, Math.PI, 0); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(cx, h / 2, r, 0, Math.PI); g.fill(); }
  else if (kind === 'q') { g.fillStyle = '#FFF1D6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b2f'; g.font = `900 ${h * 0.8}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 6); }
}
export const flagTex = (kind) => canvasTex(300, 200, (g, w, h) => { drawFlag(g, kind, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
export const FLAG = { dk: flagTex('dk'), ca: flagTex('ca'), gl: flagTex('gl'), q: flagTex('q') };
export function makeFlag(kind, s = 1) {
  const g = new THREE.Group();
  cyl(0.02 * s, 0.02 * s, 1.3 * s, toon(0xDADFE8), { p: [0, 0.65 * s, 0], to: g }, 8); sph(0.04 * s, toon(0xF2C14E), { p: [0, 1.32 * s, 0], to: g }, 10);
  g.cloth = plane(0.6 * s, 0.4 * s, tex(FLAG[kind]), { p: [0.31 * s, 1.08 * s, 0], to: g }); g.kind = kind;
  g.set = (k) => { g.cloth.material.map = FLAG[k]; g.kind = k; };
  return g;
}
export function bottle(color = 0x3E7D4E, label = '#FFF1D6', s = 1) {
  const g = new THREE.Group(); const glass = toon(color, { transparent: true, opacity: 0.92 });
  cyl(0.07 * s, 0.07 * s, 0.24 * s, glass, { p: [0, 0.12 * s, 0], to: g }, 14); cyl(0.025 * s, 0.065 * s, 0.09 * s, glass, { p: [0, 0.285 * s, 0], to: g }, 12);
  cyl(0.026 * s, 0.026 * s, 0.07 * s, glass, { p: [0, 0.36 * s, 0], to: g }, 10); cyl(0.03 * s, 0.03 * s, 0.03 * s, toon(0x2B2F3A), { p: [0, 0.405 * s, 0], to: g }, 10);
  cyl(0.072 * s, 0.072 * s, 0.1 * s, toon(new THREE.Color(label)), { p: [0, 0.12 * s, 0], to: g }, 14);
  return g;
}
export function makeNote() {
  const t = canvasTex(400, 260, (g, w, h) => { g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, w, h); g.strokeStyle = '#DCC8A5'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.strokeStyle = '#B9A98A'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40, 80 + i * 44); g.lineTo(w - 40, 80 + i * 44); g.stroke(); } g.fillStyle = '#1b1b2f'; g.font = 'italic 700 44px "Crimson Text", Georgia, serif'; g.textAlign = 'center'; g.fillText('Velkommen...', w / 2, 120); });
  const m = plane(0.36, 0.24, tex(t), { r: [-1.2, 0, 0.2] }); return m;
}
export function signBoard(text) {
  const g = new THREE.Group();
  cyl(0.02, 0.02, 0.7, toon(0x8A5E36), { p: [0, 0.35, 0], to: g }, 8);
  const t = canvasTex(512, 220, (c, w, h) => { c.fillStyle = '#FFF1D6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1b2f'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); drawFlagMini(c, 'ca', 30, 40, 150, 100); c.fillStyle = '#1b1b2f'; c.font = '900 64px Inter'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, 200, 92); c.font = '700 34px Inter'; c.fillText('CANADA', 200, 160); });
  plane(0.5, 0.22, tex(t), { p: [0, 0.62, 0.025], to: g }); box(0.52, 0.24, 0.03, toon(0x8A5E36), { p: [0, 0.62, 0], to: g });
  return g;
}
function drawFlagMini(c, kind, x, y, w, h) { c.save(); c.translate(x, y); drawFlag(c, kind, w, h); c.strokeStyle = '#1b1b2f'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); c.restore(); }
export function makeMarker() {                 // a stacked stone marker
  const g = new THREE.Group(); const st = toon(0x9A958E), st2 = toon(0x86817A);
  box(0.12, 0.26, 0.12, st, { p: [-0.12, 0.13, 0], to: g }); box(0.12, 0.26, 0.12, st2, { p: [0.12, 0.13, 0], to: g });
  box(0.46, 0.1, 0.16, st2, { p: [0, 0.31, 0], to: g }); box(0.2, 0.22, 0.14, st, { p: [0, 0.47, 0], to: g });
  box(0.62, 0.08, 0.12, st2, { p: [0, 0.62, 0], to: g }); box(0.16, 0.16, 0.14, st, { p: [0, 0.74, 0], to: g });
  g.parts = g.children.slice(); return g;
}
export function makeHeli() {
  const g = new THREE.Group(); const c = toon(0x5E6B5A);
  sph(0.34, c, { s: [1.35, 0.9, 0.9], p: [0, 0.42, 0], to: g }); sph(0.2, toon(0x9ED8E8), { s: [1, 0.8, 0.9], p: [0.26, 0.5, 0], to: g });
  cyl(0.05, 0.08, 0.9, c, { r: [0, 0, Math.PI / 2], p: [-0.75, 0.5, 0], to: g }, 10); box(0.06, 0.26, 0.04, c, { p: [-1.18, 0.62, 0], to: g });
  box(0.9, 0.03, 0.03, toon(0x2B2F3A), { p: [0, 0.06, 0.22], to: g }); box(0.9, 0.03, 0.03, toon(0x2B2F3A), { p: [0, 0.06, -0.22], to: g });
  cyl(0.02, 0.02, 0.18, toon(0x2B2F3A), { p: [0, 0.78, 0], to: g }, 6);
  g.rotor = new THREE.Group(); g.rotor.position.set(0, 0.87, 0); g.add(g.rotor); box(1.6, 0.02, 0.08, toon(0x2B2F3A), { to: g.rotor }); box(0.08, 0.02, 1.6, toon(0x2B2F3A), { to: g.rotor });
  return g;
}

// ---------- the island: a heightfield with a ravine running north to south. Denmark's side (right) is a little larger.
export const ravX = (z) => -0.16 + 0.13 * Math.sin(z * 1.25 + 0.4);
const nz = rnd(4);
const NOISE = Array.from({ length: 9 }, () => [nz() * 6.28, 0.8 + nz() * 2.2, nz() * 6.28, (nz() - 0.5) * 0.08]);
export function isleH(x, z) {
  const r = Math.hypot(x / 2.15, z / 2.4) * (1 + 0.07 * Math.sin(Math.atan2(z, x) * 3 + 1) + 0.05 * Math.sin(Math.atan2(z, x) * 5));
  if (r > 1) return -0.25;
  let h = 0.78 * (1 - r * r) + NOISE.reduce((s, [p, f, q, a]) => s + a * Math.sin(x * f + p) * Math.cos(z * f + q), 0);
  const d = Math.abs(x - ravX(z)); h -= 0.36 * Math.exp(-Math.pow(d / 0.17, 2)) * clamp((1 - r) * 4);
  return Math.max(h, 0.02 * (1 - r));
}
export function makeIsland(to) {
  const geo = new THREE.PlaneGeometry(5, 5.4, 110, 110); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = []; const snow = new THREE.Color(0xF2F5F7), rock = new THREE.Color(0x8C8780), rav = new THREE.Color(0x5F5A55), shore = new THREE.Color(0x77726B);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = isleH(x, z); p.setY(i, h); const d = Math.abs(x - ravX(z)); const c = h < 0.06 ? shore : (d < 0.12 ? rav : (h > 0.42 + 0.06 * Math.sin(x * 3 + z * 2) ? snow : rock)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return mesh(geo, toon(0xFFFFFF, { vertexColors: true }), { to });
}
export function makeSea(to, o = {}) {
  const g = new THREE.Group(); to.add(g);
  mesh(new THREE.PlaneGeometry(400, 400), toon(o.c ?? SEA), { r: [-Math.PI / 2, 0, 0], p: [0, -0.04, 0], to: g, cast: false });
  const r = rnd(o.seed ?? 7); for (let i = 0; i < (o.n ?? 40); i++) { const a = r() * 6.28, d = 3.2 + r() * 16; box(0.3 + r() * 1.1, 0.06, 0.3 + r() * 0.9, toon(0xEAF3F5), { p: [Math.cos(a) * d, 0.0, Math.sin(a) * d], r: [0, r() * 3, 0], to: g }); }
  return g;
}

// ---------- the strait as a paper-relief map: Ellesmere left, Greenland right, the island in the middle
function coast(side) {                         // a land shape for one side of the strait, as an extruded slab
  const s = new THREE.Shape(), pts = [];
  for (let z = -70; z <= 70; z += 0.8) pts.push([coastX(side, z), z]);
  s.moveTo(side * 90, -70); pts.forEach(([x, z]) => s.lineTo(x, z)); s.lineTo(side * 90, 70); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, 0.35, 0); return geo;
}
export function coastX(side, z) { return side * (6.6 + 1.1 * Math.sin(z * 0.13 + side) + 0.45 * Math.sin(z * 0.47) + 0.03 * z * side); }
export function makeStrait(to) {
  const R = { g: new THREE.Group() }; to.add(R.g);
  mesh(new THREE.PlaneGeometry(300, 300), toon(0x3C97A2), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0], to: R.g, cast: false });
  R.ca = mesh(coast(-1), toon(0xE9DCC0), { to: R.g }); R.gl = mesh(coast(1), toon(0xF2F5F7), { to: R.g });
  // a few hills
  const r = rnd(12); for (let i = 0; i < 60; i++) { const sd = i % 2 ? 1 : -1, z = (r() - 0.5) * 90, x = coastX(sd, z) + sd * (1.2 + r() * 14); cone(0.4 + r() * 0.8, 0.4 + r() * 0.9, toon(sd < 0 ? 0xD8C9A8 : 0xFFFFFF), { p: [x, 0.35 + 0.2, z], to: R.g }, 7); }
  R.isle = sph(0.17, toon(0x8C8780), { s: [1, 0.45, 1.1], p: [0, 0.02, 0], to: R.g }, 18);
  sph(0.11, toon(0xF2F5F7), { s: [1, 0.5, 1.1], p: [0.02, 0.06, -0.02], to: R.g }, 14);
  return R;
}
// treaty points near the island, in map units (1 unit = about 1.4 km near the island). South is +z.
export const PTS = { 118: [-0.55, 7.0], 119: [-0.35, 5.2], 120: [-0.28, 3.3], 121: [-0.2, 1.6], 122: [-0.09, 0.2], 123: [0.12, -0.26], 124: [0.32, -1.4], 125: [0.42, -3.2], 126: [0.52, -5.0], 127: [0.7, -7.0] };

// ---------- the signing room
export function makeRoom(to) {
  const R = {};
  box(30, 0.2, 30, toon(0x7A5236), { p: [0, -0.1, 0], to });
  box(30, 12, 0.3, toon(0x1F6F78), { p: [0, 6, -4.5], to, cast: false });
  for (let i = -3; i <= 3; i++) box(0.12, 12, 0.1, toon(0x17535B), { p: [i * 2.2, 6, -4.3], to, cast: false });
  box(5.2, 0.12, 2.0, toon(0x8A5E36), { p: [0, 1.0, 0], to }); [[-2.4, -0.85], [2.4, -0.85], [-2.4, 0.85], [2.4, 0.85]].forEach(([x, z]) => box(0.12, 1.0, 0.12, toon(0x6B4A32), { p: [x, 0.5, z], to }));
  R.c = document.createElement('canvas'); R.c.width = 1400; R.c.height = 560; R.gc = R.c.getContext('2d');
  R.t = new THREE.CanvasTexture(R.c); R.t.colorSpace = THREE.SRGBColorSpace; R.t.anisotropy = 8;
  R.chart = plane(3.6, 1.44, new THREE.MeshBasicMaterial({ map: R.t }), { r: [-Math.PI / 2, 0, 0], p: [0, 1.065, 0.15], to });
  // two desk flags and two pens
  [['ca', -2.2], ['dk', 2.2]].forEach(([k, x]) => { const f = makeFlag(k, 0.42); f.position.set(x, 1.06, -0.55); to.add(f); });
  R.pens = [-1, 1].map(sd => { const p = new THREE.Group(); cyl(0.022, 0.022, 0.36, toon(0x1b1b2f), { r: [0, 0, Math.PI / 2 - 0.5 * sd], to: p }, 8); cone(0.022, 0.06, toon(0xF2C14E), { r: [0, 0, -Math.PI / 2 * sd - 0.5 * sd + (sd > 0 ? Math.PI : 0)], p: [-0.2 * sd, -0.1, 0], to: p }, 8); to.add(p); return p; });
  return R;
}
// the chart on the table: sea, two coasts, the island, and the dividing line drawn up to point k (0..1) from both ends
export function drawChart(R, kA, kB, o = {}) {
  const g = R.gc, w = 1400, h = 560; g.save();
  g.fillStyle = '#FFF1D6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9FD3D0'; g.fillRect(30, 30, w - 60, h - 60);
  g.fillStyle = '#E9D3A6'; g.beginPath(); g.moveTo(30, 30); for (let x = 30; x <= w - 30; x += 20) g.lineTo(x, 170 + 26 * Math.sin(x * 0.01) + 10 * Math.sin(x * 0.037)); g.lineTo(w - 30, 30); g.closePath(); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(30, h - 30); for (let x = 30; x <= w - 30; x += 20) g.lineTo(x, 390 + 26 * Math.sin(x * 0.012 + 2) + 10 * Math.sin(x * 0.05)); g.lineTo(w - 30, h - 30); g.closePath(); g.fill();
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 10; g.strokeRect(30, 30, w - 60, h - 60);
  g.font = '900 34px Inter'; g.fillStyle = '#1b1b2f'; g.textAlign = 'left'; g.fillText('CANADA', 60, 80); g.textAlign = 'right'; g.fillText('GREENLAND', w - 60, h - 50);
  // the island, centre of the chart, drawn big
  const ix = w / 2 + 10, iy = 282; g.fillStyle = '#8C8780'; g.beginPath(); g.ellipse(ix, iy, 46, 34, 0.2, 0, 7); g.fill(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 6; g.stroke();
  // the line: series A from the left end to the island, series B from the island to the right end (the chart runs south to north, left to right)
  const yA = (x) => 286 + 22 * Math.sin(x * 0.006), A0 = 60, A1 = ix - 56, B0 = ix + 56, B1 = w - 60;
  g.setLineDash([26, 16]); g.lineCap = 'round'; g.strokeStyle = '#E8413A'; g.lineWidth = 12;
  if (kA > 0) { g.beginPath(); g.moveTo(A0, yA(A0)); for (let x = A0; x <= lerp(A0, A1, kA); x += 8) g.lineTo(x, yA(x)); g.stroke(); }
  if (kB > 0) { g.beginPath(); g.moveTo(B1, yA(B1)); for (let x = B1; x >= lerp(B1, B0, kB); x -= 8) g.lineTo(x, yA(x)); g.stroke(); }
  g.setLineDash([]);
  if (o.gap) { g.globalAlpha = o.gap; g.strokeStyle = '#1b1b2f'; g.lineWidth = 5; g.beginPath(); g.arc(ix, iy, 92, 0, 7); g.stroke(); g.globalAlpha = 1; }
  if (o.sig) { g.strokeStyle = '#2B3A67'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 160 * o.sig; x += 4) g.lineTo(150 + x, 500 + 12 * Math.sin(x * 0.12)); g.stroke(); g.beginPath(); for (let x = 0; x <= 160 * o.sig; x += 4) g.lineTo(w - 330 + x, 500 + 12 * Math.sin(x * 0.15 + 1)); g.stroke(); }
  g.restore(); R.t.needsUpdate = true;
  return { A1, B0, ix, iy };
}

// ---------- the podium
export function makePodium(to) {
  const R = {};
  box(30, 0.2, 30, toon(0x2B3A67), { p: [0, -0.1, 0], to });
  box(30, 12, 0.3, toon(0x1F6F78), { p: [0, 6, -3.2], to, cast: false });
  box(2.6, 2.6, 0.1, toon(0x17535B), { p: [0, 2.4, -3.0], to, cast: false });
  box(1.0, 1.25, 0.6, toon(0x8A5E36), { p: [0, 0.625, 0.35], to }); box(1.1, 0.06, 0.7, toon(0x6B4A32), { p: [0, 1.28, 0.32], r: [0.2, 0, 0], to });
  const t = canvasTex(400, 400, (g, w, h) => { g.fillStyle = '#FFF1D6'; g.beginPath(); g.arc(w / 2, h / 2, 180, 0, 7); g.fill(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 14; g.stroke(); g.fillStyle = '#2A7F88'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill(); g.strokeStyle = '#FFF1D6'; g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2 - 120, h / 2); g.lineTo(w / 2 + 120, h / 2); g.moveTo(w / 2, h / 2 - 120); g.lineTo(w / 2, h / 2 + 120); g.stroke(); });
  box(1.02, 0.1, 0.02, toon(0xF2C14E), { p: [0, 1.05, 0.66], to });
  [['ca', -1.25], ['dk', 1.25]].forEach(([k, x]) => { const f = makeFlag(k, 1.25); f.position.set(x, 0, -0.6); to.add(f); });
  R.paper = plane(0.34, 0.44, new THREE.MeshBasicMaterial({ color: 0xFFF8EA, side: THREE.DoubleSide }), { p: [0.05, 1.33, 0.36], r: [-1.37, 0, 0.05], to });
  return R;
}

// ---------- the desk with the treaty's list of points (ChatGPT's gate 2 shot: the blank row rises into the island)
export const ROWS = [['SERIES A', null], ['...', ''], ['121', "80°45.0'N  67°07.7'W"], ['122', "80°49.2'N  66°29.0'W"], ['GAP', null], ['SERIES B', null], ['123', "80°49.8'N  66°26.3'W"], ['124', "80°50.5'N  66°16.0'W"], ['...', '']];
export function makeDesk(to) {
  const R = {};
  box(14, 0.3, 14, toon(0x8A5E36), { p: [0, -0.15, 0], to });
  R.c = document.createElement('canvas'); R.c.width = 1024; R.c.height = 1400; R.gc = R.c.getContext('2d');
  R.t = new THREE.CanvasTexture(R.c); R.t.colorSpace = THREE.SRGBColorSpace; R.t.anisotropy = 8;
  R.paper = plane(4.4, 6.0, new THREE.MeshBasicMaterial({ map: R.t }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.01, 0], to });
  R.isle = new THREE.Group(); R.isle.position.set(0, 0.012, -0.29); to.add(R.isle);
  const geo = new THREE.PlaneGeometry(2.4, 1.0, 60, 30); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2.0, z = p.getZ(i) * 4.6; const h = isleH(x, z) * 0.32; p.setY(i, Math.max(0, h)); const c = new THREE.Color(h <= 0.005 ? 0xFFF1D6 : (Math.abs(x - ravX(z)) < 0.12 ? 0x5F5A55 : (h > 0.13 ? 0xF2F5F7 : 0x8C8780))); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  R.mesh = mesh(geo, toon(0xFFFFFF, { vertexColors: true }), { to: R.isle });
  return R;
}
export function drawList(R, o = {}) {
  const g = R.gc, w = 1024, h = 1400; g.save();
  g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, w, h); g.strokeStyle = '#DCC8A5'; g.lineWidth = 10; g.strokeRect(30, 30, w - 60, h - 60);
  g.fillStyle = '#1b1b2f'; g.textAlign = 'center'; g.font = '900 46px Inter'; g.fillText('ARTICLE II (2)', w / 2, 118); g.font = '700 30px Inter'; g.fillStyle = '#7a6a55'; g.fillText('Nares Strait: two series of geodesic lines', w / 2, 166);
  let y = 250; const hi = o.hi ?? {};
  ROWS.forEach(([n, c]) => {
    if (n === 'GAP') { if (o.gapMark) { g.save(); g.globalAlpha = o.gapMark; g.strokeStyle = '#E8413A'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(90, y - 20, w - 180, 220); g.setLineDash([]); g.restore(); } y += 250; return; }
    if (c === null) { g.textAlign = 'left'; g.fillStyle = '#2A7F88'; g.font = '900 42px Inter'; g.fillText(n, 190, y); y += 70; return; }
    g.textAlign = 'left'; g.fillStyle = hi[n] ? '#E8413A' : '#1b1b2f'; g.font = `900 ${hi[n] ? 56 : 48}px Inter`; g.fillText(n, 190, y); g.font = '700 38px "DM Sans", Inter'; g.fillText(c, 360, y);
    g.strokeStyle = '#E8DCC4'; g.lineWidth = 3; g.beginPath(); g.moveTo(100, y + 26); g.lineTo(w - 100, y + 26); g.stroke(); y += 74;
  });
  g.restore(); R.t.needsUpdate = true;
}
export function makePin(s = 1) {
  const g = new THREE.Group();
  cyl(0.022 * s, 0.008 * s, 0.9 * s, toon(0xC9D1E0), { p: [0, 0.45 * s, 0], to: g }, 8);
  sph(0.17 * s, toon(0xE8413A), { p: [0, 0.98 * s, 0], to: g }); sph(0.05 * s, flat(0xFFD6D0), { p: [-0.06 * s, 1.06 * s, 0.1 * s], to: g, cast: false });
  return g;
}
