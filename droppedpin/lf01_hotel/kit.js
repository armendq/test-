// Odd Postcards long-form 1 sets: silhouettes, the staircase, the relief map table, toy props, small interiors.
// Looking from +z toward -z, +x is the right of the screen. Period rule: plain shapes, no lettering except the words in beats.txt,
// no insignia, no plates, no banknote design, lamps as plain warm points (period.md).
import { THREE, GM, toon, flat, mesh, box, cyl, sph, cone, canvasTex, V, rnd, lerp, clamp, glow } from './core.js';
export const RED = 0xE8413A, WOOD = 0xA9753F, WOODL = 0xD9B27A, WOODD = 0x5A3B22, FIELD = 0x6E7868, INKH = 0x161b30;
const PI = Math.PI;
export const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false, recv: false }, o));
export const tex = (t, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: t, side: THREE.DoubleSide }, o));
export function dashes(to, a, b, len = 0.42, w = 0.13, h = 0.03, o = {}) {
  const d = b.clone().sub(a), L = d.length(), n = Math.max(1, Math.round(L / len)), out = [], q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize());
  const mr = o.mr ?? flat(o.red ?? RED), mw = o.mw ?? flat(o.white ?? 0xFFFFFF);
  for (let i = 0; i < n; i++) { const m = mesh(new THREE.BoxGeometry(w, h, L / n * 0.98), i % 2 ? mw : mr, { to, cast: false, recv: false }); m.position.copy(a).addScaledVector(d, (i + 0.5) / n); m.quaternion.copy(q); out.push(m); }
  return out;
}
export const show = (arr, k) => arr.forEach((m, i) => { m.visible = i < Math.round(k * arr.length); });
export function signTex(text, bg = '#FFF1D6', fg = '#1b1b2f', w = 512, h = 160, font = '900') {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = fg; let fs = Math.round(h * 0.6); g.font = `${font} ${fs}px Inter`; while (g.measureText(text).width > w - 50) { fs -= 2; g.font = `${font} ${fs}px Inter`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); });
}

// ---------- silhouettes: flat dark cut-outs, no faces. man (hat, long coat), woman (headscarf), girl, boy (cap), plain, busts, huddled.
const SC = {};
function silTex(kind, col = '#161b30', rim = '#4b5884') {
  const key = kind + col + rim; if (SC[key]) return SC[key];
  SC[key] = canvasTex(160, 320, (g) => {
    const R = (x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    const E = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const P = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    const cap = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, PI, 0); g.fill(); };
    const body = () => {
      if (kind === 'man' || kind === 'plain' || kind === 'guide') { E(62, 310, 16, 7); E(98, 310, 16, 7); R(54, 236, 20, 72, 4); R(86, 236, 20, 72, 4); P([44, 86], [116, 86], [127, 250], [33, 250]); R(28, 88, 17, 100, 8); R(115, 88, 17, 100, 8); E(80, 58, 21, 22); R(70, 74, 20, 16, 2);
        if (kind === 'man') { E(80, 42, 36, 7); R(60, 12, 40, 32, 10); } if (kind === 'guide') { E(80, 41, 38, 7); R(57, 15, 46, 28, 12); } }
      else if (kind === 'woman') { E(66, 310, 13, 6); E(94, 310, 13, 6); R(61, 250, 11, 60, 3); R(88, 250, 11, 60, 3); P([50, 94], [110, 94], [130, 260], [30, 260]); R(35, 96, 15, 92, 7); R(110, 96, 15, 92, 7); E(80, 64, 25, 26); P([94, 66], [112, 100], [84, 92]); R(72, 82, 16, 14, 2); }
      else if (kind === 'girl') { E(66, 310, 12, 6); E(94, 310, 12, 6); R(62, 246, 10, 64, 3); R(88, 246, 10, 64, 3); P([53, 108], [107, 108], [122, 254], [38, 254]); R(40, 110, 13, 84, 6); R(107, 110, 13, 84, 6); E(80, 78, 23, 24); R(56, 74, 48, 26, 8); R(73, 96, 14, 14, 2); }
      else if (kind === 'boy') { E(64, 310, 13, 6); E(96, 310, 13, 6); R(60, 256, 13, 54, 3); R(87, 256, 13, 54, 3); P([50, 158], [110, 158], [120, 266], [40, 266]); R(37, 160, 13, 72, 6); R(110, 160, 13, 72, 6); E(80, 124, 27, 27); cap(80, 110, 29, 20); R(86, 104, 30, 8, 3); R(73, 146, 14, 14, 2); }
      else if (kind === 'bust') { E(80, 120, 30, 32); R(18, 160, 124, 170, 44); R(66, 144, 28, 24, 3); R(48, 104, 64, 30, 12); }
      else if (kind === 'busthat') { E(80, 120, 30, 32); R(18, 160, 124, 170, 44); R(66, 144, 28, 24, 3); E(80, 98, 48, 9); R(52, 56, 56, 44, 14); }
      else if (kind === 'bustscarf') { E(80, 122, 34, 36); R(22, 164, 116, 166, 44); P([98, 124], [122, 166], [88, 158]); }
      else if (kind === 'bustsmall') { E(80, 206, 28, 29); R(34, 242, 92, 90, 34); cap(80, 192, 30, 20); R(86, 186, 30, 8, 3); }
      else if (kind === 'hud') { E(80, 196, 26, 27); cap(80, 318, 62, 100); }
      else if (kind === 'hudsmall') { E(80, 236, 22, 23); cap(80, 318, 46, 66); }
    };
    g.save(); g.translate(-4, 1); g.fillStyle = rim; body(); g.restore(); g.fillStyle = col; body();
  });
  return SC[key];
}
export class Sil {
  constructor(kind, h, o = {}) {
    this.h = h; this.kind = kind; this.g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.5, h), new THREE.MeshBasicMaterial({ map: silTex(kind, o.col, o.rim), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: o.fog ?? true }));
    m.geometry.translate(0, h / 2, 0); m.renderOrder = 5; this.card = m; this.g.add(m);
    if (o.base) { this.base = cyl(h * 0.19, h * 0.21, h * 0.045, toon(o.baseC ?? 0xFFF1D6), { p: [0, h * 0.022, 0], to: this.g }, 18); m.position.y = h * 0.045; }
    if (o.to) o.to.add(this.g);
  }
  at(x, y, z) { this.g.position.set(x, y, z); this.g.visible = true; return this; }
  face(cam) { const p = this.g.getWorldPosition(new THREE.Vector3()); this.card.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.g.rotation.y; return this; }
}

// =====================================================================================  THE STAIRCASE
// 13 steps rising to the right. The border crosses at the riser of step BI. France is the left and lower side, Switzerland the upper side.
export const ST = { n: 13, run: 0.30, rise: 0.17, zw: 0.62, BI: 6 };
export const stx = (i) => (i + 0.5) * ST.run, sty = (i) => (i + 1) * ST.rise;
export const XB = ST.BI * ST.run, TOPX = ST.n * ST.run, TOPY = ST.n * ST.rise;
export const railY = (x) => x * ST.rise / ST.run + 0.98;
export function makeStairs() {
  const g = new THREE.Group(), R = { g }, zw = ST.zw, wood = toon(WOOD), tread = toon(WOODL), dark = toon(WOODD);
  const ft = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#C9A66B'; c.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(110,74,40,${0.05 + r() * 0.1})`; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(80,52,28,0.55)'; c.fillRect(0, i * 64, w, 4); const x = r() * w; c.fillRect(x, i * 64, 4, 64); c.fillRect((x + 500) % w, i * 64, 4, 64); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 3);
  mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshToonMaterial({ map: ft, gradientMap: GM }), { r: [-PI / 2, 0, 0], p: [2.5, 0, 3.6], to: g, cast: false });
  // back wall: x from -6.5 to 11.5, y 0 to 7. Teal wainscot that climbs with the stairs, warm paper above.
  const wt = canvasTex(1800, 700, (c, w, h) => { const X = (x) => (x + 6.5) * 100, Y = (y) => h - y * 100;
    c.fillStyle = '#EAD9B6'; c.fillRect(0, 0, w, h); c.fillStyle = '#E0CDA4'; for (let x = 0; x < w; x += 30) c.fillRect(x, 0, 9, h);
    c.fillStyle = '#2A7F88'; c.beginPath(); c.moveTo(X(-6.5), Y(0)); c.lineTo(X(-6.5), Y(1.2)); c.lineTo(X(0), Y(1.2)); c.lineTo(X(TOPX), Y(TOPY + 1.2)); c.lineTo(X(11.5), Y(TOPY + 1.2)); c.lineTo(X(11.5), Y(0)); c.closePath(); c.fill();
    c.strokeStyle = '#E9C989'; c.lineWidth = 9; c.beginPath(); c.moveTo(X(-6.5), Y(1.2)); c.lineTo(X(0), Y(1.2)); c.lineTo(X(TOPX), Y(TOPY + 1.2)); c.lineTo(X(11.5), Y(TOPY + 1.2)); c.stroke();
    c.fillStyle = '#17535B'; c.fillRect(0, Y(0.22), X(0), 30); });
  plane(18, 7, new THREE.MeshToonMaterial({ map: wt, gradientMap: GM }), { p: [2.5, 3.5, -zw - 0.03], to: g, recv: true });
  for (let i = 0; i < ST.n; i++) { box(ST.run, sty(i), 2 * zw, wood, { p: [stx(i), sty(i) / 2, 0], to: g }); box(ST.run + 0.035, 0.035, 2 * zw + 0.05, tread, { p: [stx(i) - 0.01, sty(i) + 0.012, 0], to: g }); }
  box(3.0, TOPY - 0.03, 2 * zw, wood, { p: [TOPX + 1.5, (TOPY - 0.03) / 2, 0], to: g }); box(3.0, 0.045, 2 * zw + 0.05, tread, { p: [TOPX + 1.5, TOPY + 0.007, 0], to: g });
  // balustrade on the camera side: open below the border, a closed panel above it and along the landing
  const a = Math.atan2(ST.rise, ST.run), L = Math.hypot(TOPX + 0.1, (TOPX + 0.1) * ST.rise / ST.run);
  box(L, 0.07, 0.1, dark, { p: [(TOPX - 0.1) / 2, railY((TOPX - 0.1) / 2), zw], r: [0, 0, a], to: g });
  box(0.14, 1.12, 0.14, dark, { p: [-0.12, 0.56, zw], to: g }); sph(0.09, dark, { p: [-0.12, 1.16, zw], to: g }, 14);
  for (let i = 0; i < ST.BI; i++) box(0.035, railY(stx(i)) - sty(i) - 0.03, 0.035, dark, { p: [stx(i), (railY(stx(i)) + sty(i)) / 2, zw], to: g });
  const ps = new THREE.Shape(), yb = (x) => x * ST.rise / ST.run + 0.03; ps.moveTo(XB, yb(XB)); ps.lineTo(TOPX, yb(TOPX)); ps.lineTo(TOPX, railY(TOPX)); ps.lineTo(XB, railY(XB)); ps.closePath();
  R.panelM = toon(0x8A5E36); mesh(new THREE.ExtrudeGeometry(ps, { depth: 0.05, bevelEnabled: false }), R.panelM, { p: [0, 0, zw - 0.025], to: g });
  box(3.0, 0.95, 0.05, R.panelM, { p: [TOPX + 1.5, TOPY + 0.5, zw], to: g }); box(3.0, 0.07, 0.1, dark, { p: [TOPX + 1.5, TOPY + 0.98, zw], to: g }); box(0.12, 1.05, 0.12, dark, { p: [TOPX, TOPY + 0.5, zw], to: g });
  plane(0.95, 2.0, flat(0x120e0a), { p: [TOPX + 1.9, TOPY + 1.0, -zw - 0.02], to: g }); for (const [w, h, x, y] of [[1.15, 0.1, 0, 2.05], [0.1, 2.1, -0.52, 1.05], [0.1, 2.1, 0.52, 1.05]]) box(w, h, 0.06, dark, { p: [TOPX + 1.9 + x, TOPY + y, -zw], to: g });
  plane(2 * zw + 0.1, 4.2, new THREE.MeshToonMaterial({ color: 0xD9C49A, gradientMap: GM, side: THREE.DoubleSide }), { p: [TOPX + 3.0, TOPY + 2.1, 0], r: [0, -PI / 2, 0], to: g, recv: true });
  // a plain shaded lamp over the landing
  R.lamp = new THREE.Group(); R.lamp.position.set(TOPX + 0.7, TOPY + 2.25, 0.05); g.add(R.lamp); cyl(0.012, 0.012, 2.6, flat(0x1b1b2f), { p: [0, 1.3, 0], to: R.lamp, cast: false }, 6); cone(0.3, 0.24, toon(0xD9A441), { p: [0, 0, 0], to: R.lamp, cast: false }); sph(0.085, flat(0xFFF0C0), { p: [0, -0.14, 0], to: R.lamp, cast: false }, 12);
  R.lampGlow = glow(0xFFC878, 3.4, { p: [0, -0.2, 0.1], to: R.lamp, a: 0.85 });
  // the border as a band of light: floor, side of the stairs, the riser and nosing of step BI, the wall
  const bm = flat(0xFFF3C8); R.band = new THREE.Group(); g.add(R.band);
  box(0.1, 0.012, 6.5, bm, { p: [XB, 0.008, zw + 3.25], to: R.band, cast: false, recv: false }); box(0.1, sty(ST.BI), 0.012, bm, { p: [XB, sty(ST.BI) / 2, zw + 0.008], to: R.band, cast: false, recv: false });
  box(0.014, ST.rise, 2 * zw + 0.02, bm, { p: [XB - 0.009, sty(ST.BI) - ST.rise / 2, 0], to: R.band, cast: false, recv: false }); box(0.1, 0.014, 2 * zw + 0.07, bm, { p: [XB + 0.03, sty(ST.BI) + 0.038, 0], to: R.band, cast: false, recv: false });
  box(0.1, 7, 0.012, bm, { p: [XB, 3.5, -zw - 0.02], to: R.band, cast: false, recv: false });
  R.bandGlow = [[XB, sty(ST.BI) - 0.05, zw + 0.05, 1.5], [XB, sty(ST.BI) - 0.05, 0, 1.3], [XB, 0.05, zw + 1.2, 1.2], [XB, 3.1, -zw + 0.05, 1.6]].map(([x, y, z, s]) => glow(0xFFE0A0, s, { p: [x, y, z], to: R.band, a: 0.55 }));
  // the same course as the series' red and white dashes, for the cutaway and today
  R.dash = new THREE.Group(); g.add(R.dash); R.dAll = [...dashes(R.dash, V(XB, 0.02, zw + 6.2), V(XB, 0.02, zw + 0.03), 0.3, 0.09, 0.02), ...dashes(R.dash, V(XB, 0, zw + 0.02), V(XB, sty(ST.BI), zw + 0.02), 0.2, 0.08, 0.02), ...dashes(R.dash, V(XB + 0.02, sty(ST.BI) + 0.04, zw), V(XB + 0.02, sty(ST.BI) + 0.04, -zw), 0.2, 0.06, 0.02), ...dashes(R.dash, V(XB, sty(ST.BI) + 0.1, -zw - 0.015), V(XB, 6.8, -zw - 0.015), 0.3, 0.09, 0.02)];
  // the soldier: boots and the hem of a plain field-grey coat. Nothing above the waist is ever built.
  R.sol = new THREE.Group(); g.add(R.sol); const bl = toon(0x25282e), mkBoot = () => { const b = new THREE.Group(); box(0.3, 0.1, 0.115, bl, { p: [0.05, 0.05, 0], to: b }); mesh(new THREE.CylinderGeometry(0.0575, 0.0575, 0.1, 14, 1, false, 0, PI), bl, { p: [0.2, 0.05, 0], r: [0, 0, 0], to: b }); cyl(0.062, 0.07, 0.42, bl, { p: [-0.04, 0.3, 0], to: b }, 14); box(0.34, 0.025, 0.125, toon(0x121418), { p: [0.06, 0.0, 0], to: b }); R.sol.add(b); return b; };
  R.bootA = mkBoot(); R.bootB = mkBoot();
  R.coat = mesh(new THREE.CylinderGeometry(0.2, 0.33, 2.4, 22, 1, true), new THREE.MeshToonMaterial({ color: FIELD, gradientMap: GM, side: THREE.DoubleSide }), { to: R.sol });
  // the woman's hand on the rail, the sleeve leaving the frame upward
  R.hand = new THREE.Group(); g.add(R.hand); const hx = stx(7) + 0.08, skin = toon(0xFFE1C4), sl = toon(0x8E3B46);
  R.hand.position.set(hx, railY(hx) + 0.04, zw);
  mesh(new THREE.SphereGeometry(0.075, 16, 12), skin, { s: [1.15, 0.6, 1.0], p: [0, 0.03, 0], r: [0, 0, a], to: R.hand });
  for (let i = 0; i < 4; i++) cyl(0.017, 0.017, 0.1, skin, { p: [-0.055 + i * 0.036, -0.01 + i * 0.036 * Math.tan(a), 0.07], to: R.hand }, 8);
  cyl(0.06, 0.075, 0.9, sl, { p: [0.16, 0.44, -0.2], r: [-0.42, 0, -0.3], to: R.hand }, 14); cyl(0.068, 0.068, 0.07, toon(0x6E2B36), { p: [0.05, 0.11, -0.065], r: [-0.42, 0, -0.3], to: R.hand }, 14);
  // people sitting close together on the landing: shapes only
  R.hid = [['hud', 2.0, 0.9, -0.3], ['hud', 1.85, 1.45, -0.12], ['hudsmall', 1.9, 1.15, 0.24], ['hud', 1.95, 2.0, -0.3], ['hudsmall', 1.75, 1.8, 0.22], ['hud', 1.8, 2.5, -0.02]].map(([k, h, x, z]) => new Sil(k, h, { to: g, col: '#0f1322', rim: '#3a3550' }).at(TOPX + x, TOPY + 0.03, z));
  // dining table across the line
  const T = new THREE.Group(); T.position.set(XB, 0, zw + 2.4); g.add(T); R.table = T;
  box(3.2, 0.08, 1.2, toon(0xFFF6E2), { p: [0, 0.82, 0], to: T }); box(3.05, 0.42, 1.08, toon(0xF1E3C4), { p: [0, 0.6, 0], to: T }); for (const x of [-1.4, 1.4]) for (const z of [-0.45, 0.45]) box(0.1, 0.78, 0.1, dark, { p: [x, 0.39, z], to: T });
  for (const px of [-1.1, -0.45, 0.45, 1.1]) { cyl(0.2, 0.2, 0.025, toon(0xFFFFFF), { p: [px, 0.875, 0.1], to: T }); cyl(0.05, 0.045, 0.16, toon(0xBFE3E0), { p: [px + 0.26, 0.94, -0.22], to: T }, 10); }
  R.dTable = dashes(T, V(0, 0.872, 0.6), V(0, 0.872, -0.6), 0.2, 0.08, 0.02);
  // bullet holes on the French half of the wall (as the family tells it). Nobody firing is ever shown.
  R.holes = [[-1.3, 2.3], [-2.1, 1.9], [-0.7, 1.75], [-2.9, 2.5], [-1.8, 2.9]].map(([x, y], i) => { const t = canvasTex(128, 128, (c) => { c.strokeStyle = '#0d2a2e'; c.lineWidth = 5; const r = rnd(i + 3); for (let k = 0; k < 7; k++) { const an = r() * 6.28, l = 26 + r() * 30; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(an) * l, 64 + Math.sin(an) * l); c.stroke(); } c.fillStyle = '#071a1d'; c.beginPath(); c.arc(64, 64, 17, 0, 7); c.fill(); }); return plane(0.42, 0.42, tex(t, { transparent: true }), { p: [x, y, -zw - 0.022 + i * 0.001], to: g }); });
  // lights: cold from below and the left, warm from the lamp
  R.hemi = new THREE.HemisphereLight(0x6f8fd0, 0x1a2238, 1.0); g.add(R.hemi);
  R.cold = new THREE.DirectionalLight(0x8fb0f0, 1.3); R.cold.position.set(-5, 2.5, 6); g.add(R.cold); g.add(R.cold.target); R.cold.target.position.set(1, 0.6, 0);
  R.warm = new THREE.PointLight(0xFFB868, 30, 9, 1.6); R.warm.position.set(TOPX + 0.7, TOPY + 2.0, 0.6); g.add(R.warm);
  return R;
}

// =====================================================================================  THE RELIEF MAP TABLE
// The Jura between Besancon and Geneva, 1 unit = 5 km, north is -z. Outlines from Natural Earth. The relief is a SCHEMATIC of the range
// (a crest along the border, lower folds to the north-west), not survey data. Places sit at their real coordinates.
const KX = 15.26, KZ = 22.264, LON0 = 6.25, LAT0 = 46.75, HU = 0.62;
export const mx = (lon) => (lon - LON0) * KX, mz = (lat) => -(lat - LAT0) * KZ;
export const MAPB = { x0: mx(5.0), x1: mx(7.5), z0: mz(47.65), z1: mz(45.85) };
const poly = (pts) => pts.map(([a, b]) => [mx(a), mz(b)]);
const CREST = poly([[5.62, 45.95], [5.82, 46.12], [5.98, 46.27], [6.10, 46.43], [6.31, 46.59], [6.47, 46.77], [6.60, 46.87], [6.80, 46.99], [7.06, 47.13], [7.35, 47.28], [7.8, 47.45]]);
// the demarcation line near the hotel: SCHEMATIC. Checked facts only: it ran past the hotel's door (the hotel's history), the armistice
// text lists Geneva and Dole, Morez lay on the occupied side and Lamoura on the free side (the Yad Vashem record).
export const DLINE = [[5.03, 46.985], [5.49, 47.07], [5.72, 46.80], [5.88, 46.58], [5.97, 46.475], [6.074, 46.466], [6.04, 46.40], [6.03, 46.365], [6.06, 46.33], [6.10, 46.262]];
const DL = poly(DLINE);
function sdist(P, x, z) {       // distance to a polyline and the side: +1 on the left of its direction as drawn on the map (north-west of the crest)
  let best = 1e9, sg = 1;
  for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1], dx = bx - ax, dz = bz - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), px = ax + dx * k - x, pz = az + dz * k - z, d = Math.hypot(px, pz);
    if (d < best) { best = d; sg = dx * (z - az) - dz * (x - ax) < 0 ? 1 : -1; } }
  return best * sg;
}
function pip(r, x, z) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; }
export function makeMap(GEO) {
  const R = { g: new THREE.Group() }, B = MAPB, swiss = GEO.jura.countries.Switzerland.map(poly), lakes = Object.values(GEO.jura.lakes).flat().map(poly);
  const inLake = (x, z) => lakes.some(r => pip(r, x, z)), inSwiss = (x, z) => swiss.some(r => pip(r, x, z));
  const dips = [[mx(6.023), mz(46.523), 0.42, 0.8], [mx(5.864), mz(46.388), 0.55, 0.95], [mx(6.356), mz(46.907), 0.2, 1.0], [mx(6.022), mz(47.243), 0.12, 1.4]];
  const hk = (x, z) => { const d = sdist(CREST, x, z) * 5; let h;
    if (d < 0) h = 0.43 + 1.07 * Math.exp(-((d / 5.5) ** 2)); else h = 0.30 + 1.2 * Math.exp(-d / 42) + 0.17 * Math.cos(d / 8.5 * 6.283) * Math.exp(-d / 40) * Math.min(1, d / 3);
    for (const [px, pz, a, s] of dips) h -= a * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (s * s));
    const al = (z - 9.3) + 0.3 * (x - 5); if (al > 0 && d < -6) h += Math.min(1.5, al * 0.22) * clamp((x - 0.5) / 4);
    h += 0.06 * Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 1.3 - x * 0.5) + 0.03 * Math.sin(x * 4.1) * Math.sin(z * 3.7); return Math.max(0.22, h); };
  const NX = 200, NZ = 210, hs = new Float32Array((NX + 1) * (NZ + 1)), cs = new Float32Array((NX + 1) * (NZ + 1) * 3);
  const cF0 = new THREE.Color('#B59E62'), cF1 = new THREE.Color('#E4D09A'), cS0 = new THREE.Color('#D8C49A'), cS1 = new THREE.Color('#F4E7C6'), tmp = new THREE.Color();
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = lerp(B.x0, B.x1, i / NX), z = lerp(B.z0, B.z1, j / NZ), lk = inLake(x, z), h = lk ? 0.28 : hk(x, z), n = j * (NX + 1) + i; hs[n] = h * HU;
    const k = clamp((h - 0.3) / 1.15); (inSwiss(x, z) ? tmp.copy(cS0).lerp(cS1, k) : tmp.copy(cF0).lerp(cF1, k)); cs[n * 3] = tmp.r; cs[n * 3 + 1] = tmp.g; cs[n * 3 + 2] = tmp.b; }
  R.hy = (x, z) => { const fx = clamp((x - B.x0) / (B.x1 - B.x0)) * NX, fz = clamp((z - B.z0) / (B.z1 - B.z0)) * NZ, i = Math.min(NX - 1, Math.floor(fx)), j = Math.min(NZ - 1, Math.floor(fz)), u = fx - i, v = fz - j, n = j * (NX + 1) + i;
    return lerp(lerp(hs[n], hs[n + 1], u), lerp(hs[n + NX + 1], hs[n + NX + 2], u), v); };
  R.P = (lon, lat, dy = 0) => V(mx(lon), R.hy(mx(lon), mz(lat)) + dy, mz(lat)); R.at = (x, z, dy = 0) => V(x, R.hy(x, z) + dy, z);
  const pos = [], col = [], uv = [];
  const put = (i, j) => { const n = j * (NX + 1) + i; pos.push(lerp(B.x0, B.x1, i / NX), hs[n], lerp(B.z0, B.z1, j / NZ)); col.push(cs[n * 3], cs[n * 3 + 1], cs[n * 3 + 2]); uv.push(i / NX, 1 - j / NZ); };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { put(i, j); put(i, j + 1); put(i + 1, j); put(i + 1, j); put(i, j + 1); put(i + 1, j + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  R.land = mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GM }), { to: R.g, cast: false, recv: true });
  // the zone veil: occupied France north and east of the schematic line, with a soft edge
  const zt = canvasTex(512, 512, (c, w, h) => { const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = lerp(B.x0, B.x1, (x + 0.5) / w), Z = lerp(B.z0, B.z1, (y + 0.5) / h), d = sdist(DL, X, Z), o = (y * w + x) * 4; let a = clamp(d / 0.35 + 0.5); if (a > 0 && inSwiss(X, Z)) a = 0; im.data[o] = 52; im.data[o + 1] = 70; im.data[o + 2] = 104; im.data[o + 3] = a * 150; }
    c.putImageData(im, 0, 0); });
  R.zoneM = new THREE.MeshBasicMaterial({ map: zt, transparent: true, opacity: 0, depthWrite: false }); R.zone = mesh(geo, R.zoneM, { p: [0, 0.012, 0], to: R.g, cast: false, recv: false }); R.zone.renderOrder = 1;
  // lakes and the Doubs
  const water = toon(0x2A7F88); lakes.forEach(r => { const s = new THREE.Shape(); r.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); const gg = new THREE.ShapeGeometry(s); gg.rotateX(-PI / 2); mesh(gg, water, { p: [0, 0.34 * HU, 0], to: R.g, cast: false }); });
  const ribbon = (pts, w, mat, dy) => { const p = [], n = pts.length; for (let i = 0; i < n - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, ya = R.hy(ax, az) + dy, yb = R.hy(bx, bz) + dy; p.push(ax + nx, ya, az + nz, bx + nx, yb, bz + nz, ax - nx, ya, az - nz, ax - nx, ya, az - nz, bx + nx, yb, bz + nz, bx - nx, yb, bz - nz); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gg.computeVertexNormals(); return mesh(gg, mat, { to: R.g, cast: false, recv: false }); };
  const inMap = ([x, z]) => x > B.x0 + 0.05 && x < B.x1 - 0.05 && z > B.z0 + 0.05 && z < B.z1 - 0.05;
  const dense = (pts, step) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) o.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]); } o.push(pts[pts.length - 1]); return o; };
  R.doubs = (GEO.jura.rivers.Doubs || []).map(l => ribbon(dense(poly(l).filter(inMap), 0.2), 0.15, new THREE.MeshBasicMaterial({ color: 0x2A7F88, side: THREE.DoubleSide }), 0.025));
  // the national border: the series' red and white dashes
  R.border = new THREE.Group(); R.g.add(R.border); const mr = flat(RED), mw = flat(0xFFFFFF); let ph = 0;
  swiss.forEach(r => { const d = dense(r, 0.32); for (let i = 0; i < d.length - 1; i++) { if (!inMap(d[i]) || !inMap(d[i + 1])) continue; const [ax, az] = d[i], [bx, bz] = d[i + 1], a = V(ax, Math.max(R.hy(ax, az), 0.34 * HU) + 0.03, az), b = V(bx, Math.max(R.hy(bx, bz), 0.34 * HU) + 0.03, bz);
    const m = mesh(new THREE.BoxGeometry(0.075, 0.02, a.distanceTo(b) * 0.96), ph++ % 2 ? mw : mr, { to: R.border, cast: false, recv: false }); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); } });
  // the demarcation line: heavy dark dashes on a pale strip, one stretch thinner
  R.dl = new THREE.Group(); R.g.add(R.dl); const dk = flat(0x1b2038), pale = new THREE.MeshBasicMaterial({ color: 0xFFF6DC, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const dd = dense(DL.filter(inMap), 0.3); R.dlPale = ribbon(dense(DL.filter(inMap), 0.2), 0.34, pale, 0.03); R.dl.add(R.dlPale); R.dlDash = [];
  R.thin = [mx(5.955), mx(6.045)];     // the stretch between Morez and Lamoura where the dashes are drawn thinner
  for (let i = 0; i < dd.length - 1; i += 2) { const [ax, az] = dd[i], [bx, bz] = dd[i + 1], a = R.at(ax, az, 0.05), b = R.at(bx, bz, 0.05), th = ax > R.thin[0] && ax < R.thin[1] && az > mz(46.5) && az < mz(46.44);
    const m = mesh(new THREE.BoxGeometry(th ? 0.06 : 0.17, 0.03, a.distanceTo(b) * 0.82), dk, { to: R.dl, cast: false, recv: false }); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); R.dlDash.push(m); }
  // forest: small dark cones on the folds
  const r = rnd(77), spots = [], keep = [[6.023, 46.523], [5.9675, 46.396], [5.864, 46.388], [6.074, 46.466], [6.356, 46.907], [6.022, 47.243], [6.718, 47.121], [6.0, 46.47]].map(([a, b]) => [mx(a), mz(b)]);
  for (let i = 0; i < 9000 && spots.length < 1500; i++) { const x = lerp(B.x0 + 0.3, B.x1 - 0.3, r()), z = lerp(B.z0 + 0.3, B.z1 - 0.3, r()), d = sdist(CREST, x, z) * 5; if (d < -4 || inLake(x, z)) continue; const dens = 0.5 + 0.5 * Math.sin(x * 0.9 + 1) * Math.sin(z * 0.7 + 2) + 0.35 * Math.cos(d / 8.5 * 6.283); if (r() > dens * 0.75) continue; if (keep.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.55) || Math.abs(sdist(DL, x, z)) < 0.3) continue; spots.push([x, z, 0.75 + r() * 0.6]); }
  const im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.075, 0.24, 7), toon(0x1F5A5C), spots.length), M = new THREE.Matrix4(); spots.forEach(([x, z, s], i) => { M.makeScale(s, s, s); M.setPosition(x, R.hy(x, z) + 0.11 * s, z); im.setMatrixAt(i, M); }); im.castShadow = true; R.g.add(im); R.forest = im;
  R.clearNear = (cx, cz, rad, cx2 = 1e9, cz2 = 1e9, rad2 = 0) => { spots.forEach(([x, z, sc], i) => { const k = (Math.hypot(x - cx, z - cz) < rad || Math.hypot(x - cx2, z - cz2) < rad2) ? 0.0001 : sc; M.makeScale(k, k, k); M.setPosition(x, R.hy(x, z) + 0.11 * k, z); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
  // the table: a wooden frame and a dark room around it
  const fr = toon(0x6E4A2A); for (const [w, d, x, z] of [[B.x1 - B.x0 + 1.6, 0.8, 0, B.z0 - 0.4], [B.x1 - B.x0 + 1.6, 0.8, 0, B.z1 + 0.4], [0.8, B.z1 - B.z0, B.x0 - 0.4, 0], [0.8, B.z1 - B.z0, B.x1 + 0.4, 0]]) box(w, 0.5, d, fr, { p: [x, 0.2, z], to: R.g });
  mesh(new THREE.PlaneGeometry(400, 400), flat(0x0a1018), { r: [-PI / 2, 0, 0], p: [0, -2, 0], to: R.g, cast: false, recv: false });
  R.hemi = new THREE.HemisphereLight(0xFFF2D8, 0x56627e, 1.25); R.g.add(R.hemi);
  R.sun = new THREE.DirectionalLight(0xFFEBC8, 2.1); R.sun.castShadow = true; R.sun.shadow.mapSize.set(2048, 2048); R.sun.shadow.bias = -0.002; R.g.add(R.sun); R.g.add(R.sun.target);
  R.focus = (x, z, span = 7) => { R.sun.target.position.set(x, 0, z); R.sun.position.set(x - 9, 15, z - 5); Object.assign(R.sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 50 }); R.sun.shadow.camera.updateProjectionMatrix(); };
  R.focus(0, 0, 8); return R;
}
// a dotted course on the map from a list of [x,z] points: small pale or coloured dots, revealed in order
export function dotted(M, pts, o = {}) {
  const g = new THREE.Group(); M.g.add(g); const mat = flat(o.color ?? 0xFFFFFF), out = [], step = o.step ?? 0.2; let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); while (acc < l) { const k = acc / l, x = lerp(ax, bx, k), z = lerp(az, bz, k); out.push(mesh(new THREE.CylinderGeometry(o.r ?? 0.045, o.r ?? 0.045, 0.02, 10), mat, { p: [x, M.hy(x, z) + (o.dy ?? 0.05), z], to: g, cast: false, recv: false })); acc += step; } acc -= l; }
  g.userData.dots = out; return g;
}
export const arc = (a, b, bend, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k), dx = b[0] - a[0], dz = b[1] - a[1], s = Math.sin(k * PI) * bend; return [x - dz * s, z + dx * s]; });

// ---------- toy props
export function toyHouse(o = {}) {
  const g = new THREE.Group(), w = o.w ?? 0.5, d = o.d ?? 0.4, h = o.h ?? 0.32, rh = o.rh ?? h * 0.7;
  box(w, h, d, toon(o.wall ?? 0xEAD7AE), { p: [0, h / 2, 0], to: g });
  const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.03, 0); s.lineTo(d / 2 + 0.03, 0); s.lineTo(0, rh); s.closePath(); const rg = new THREE.ExtrudeGeometry(s, { depth: w + 0.06, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.06) / 2); rg.rotateY(PI / 2);
  mesh(rg, toon(o.roof ?? 0x7A4A32), { p: [0, h, 0], to: g });
  g.userData.winM = new THREE.MeshBasicMaterial({ color: 0x23323c }); const n = o.win ?? 2;
  for (let i = 0; i < n; i++) plane(w * 0.16, h * 0.34, g.userData.winM, { p: [(-0.5 + (i + 0.5) / n) * w * 0.8, h * 0.55, d / 2 + 0.004], to: g });
  if (o.door !== false) plane(w * 0.14, h * 0.5, flat(0x4a3320), { p: [w * 0.36, h * 0.25, d / 2 + 0.005], to: g });
  return g;
}
export function toyCar(s = 1) {     // a plain dark 1930s saloon shape: no badge, no plate, lamps unlit
  const g = new THREE.Group(), b = toon(0x1c2230), k = toon(0x10131c);
  box(1.0, 0.2, 0.42, b, { p: [0, 0.27, 0], to: g }); box(0.46, 0.2, 0.38, b, { p: [-0.12, 0.47, 0], to: g }); box(0.3, 0.12, 0.3, b, { p: [0.36, 0.4, 0], to: g });
  mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.38, 14, 1, false, 0, PI), b, { p: [-0.35, 0.37, 0], r: [PI / 2, PI / 2, 0], to: g });
  for (const x of [-0.3, 0.33]) for (const z of [-0.2, 0.2]) { cyl(0.11, 0.11, 0.07, k, { p: [x, 0.11, z], r: [PI / 2, 0, 0], to: g }, 14); mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 12, 1, false, 0, PI), b, { p: [x, 0.13, z * 1.05], r: [PI / 2, PI / 2, 0], to: g }); }
  for (const z of [-0.13, 0.13]) sph(0.035, toon(0x8a8f98), { p: [0.52, 0.34, z], to: g, cast: false }, 10);
  const wt = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#8fa3ad'; c.fillRect(0, 0, w, h); c.fillStyle = '#12151f'; for (const [x, r] of [[48, 22], [104, 20], [150, 15], [196, 21], [232, 19]]) { c.beginPath(); c.arc(x, h - 26, r, 0, 7); c.fill(); c.fillRect(x - r * 1.2, h - 18, r * 2.4, 30); } c.fillRect(120, 0, 7, h); });
  for (const z of [-0.192, 0.192]) plane(0.4, 0.13, tex(wt), { p: [-0.12, 0.48, z], to: g }); g.scale.setScalar(s); return g;
}
export function toyBus(s = 1) {     // a plain 1930s country bus: bonnet in front, no lettering
  const g = new THREE.Group(), b = toon(0x5d6f66), c2 = toon(0xE4D7B4), k = toon(0x10131c);
  box(1.5, 0.28, 0.5, b, { p: [-0.1, 0.3, 0], to: g }); box(1.5, 0.22, 0.48, c2, { p: [-0.1, 0.55, 0], to: g }); mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 14, 1, false, 0, PI), b, { p: [-0.1, 0.66, 0], r: [0, 0, PI / 2], s: [0.35, 1, 1], to: g });
  box(0.34, 0.2, 0.36, b, { p: [0.8, 0.28, 0], to: g }); for (const x of [-0.55, 0.62]) for (const z of [-0.24, 0.24]) cyl(0.12, 0.12, 0.08, k, { p: [x, 0.12, z], r: [PI / 2, 0, 0], to: g }, 14);
  for (const z of [-0.245, 0.245]) for (let i = 0; i < 6; i++) plane(0.18, 0.14, flat(0x8fa3ad), { p: [-0.72 + i * 0.235, 0.56, z], to: g });
  for (const z of [-0.12, 0.12]) sph(0.035, toon(0x8a8f98), { p: [0.98, 0.3, z], to: g, cast: false }, 10); g.scale.setScalar(s); return g;
}
export function toyTrain(s = 1) {   // a plain steam locomotive, tender and two carriages: no company lettering
  const g = new THREE.Group(), b = toon(0x1c2028), k = toon(0x0e1016), gr = toon(0x3d4a44);
  cyl(0.15, 0.15, 0.7, b, { p: [0.25, 0.3, 0], r: [0, 0, PI / 2], to: g }, 16); cyl(0.05, 0.065, 0.2, b, { p: [0.5, 0.52, 0], to: g }, 10); sph(0.07, b, { p: [0.2, 0.44, 0], to: g }, 10); box(0.3, 0.36, 0.34, b, { p: [-0.25, 0.36, 0], to: g }); box(0.36, 0.04, 0.38, k, { p: [-0.25, 0.56, 0], to: g });
  box(1.1, 0.07, 0.3, k, { p: [0.1, 0.13, 0], to: g }); for (const x of [-0.25, 0.02, 0.28, 0.5]) for (const z of [-0.16, 0.16]) cyl(x > 0.4 ? 0.07 : 0.1, x > 0.4 ? 0.07 : 0.1, 0.04, k, { p: [x, x > 0.4 ? 0.07 : 0.1, z], r: [PI / 2, 0, 0], to: g }, 14);
  box(0.5, 0.26, 0.32, b, { p: [-0.78, 0.27, 0], to: g }); for (const x of [-0.92, -0.64]) for (const z of [-0.16, 0.16]) cyl(0.07, 0.07, 0.04, k, { p: [x, 0.07, z], r: [PI / 2, 0, 0], to: g }, 12);
  g.userData.win = [];
  for (let c = 0; c < 2; c++) { const x0 = -1.72 - c * 1.22; box(1.14, 0.34, 0.34, gr, { p: [x0, 0.32, 0], to: g }); box(1.18, 0.04, 0.38, k, { p: [x0, 0.51, 0], to: g }); for (const z of [-0.172, 0.172]) for (let i = 0; i < 5; i++) g.userData.win.push(plane(0.15, 0.12, new THREE.MeshBasicMaterial({ color: 0x8fa3ad }), { p: [x0 - 0.44 + i * 0.22, 0.37, z], to: g })); for (const x of [-0.4, 0.4]) for (const z of [-0.16, 0.16]) cyl(0.07, 0.07, 0.04, k, { p: [x0 + x, 0.07, z], r: [PI / 2, 0, 0], to: g }, 12); }
  g.scale.setScalar(s); return g;
}
export function toyTree(bare = false, s = 1) {
  const g = new THREE.Group(); cyl(0.025, 0.04, bare ? 0.5 : 0.16, toon(0x4a3a2c), { p: [0, bare ? 0.25 : 0.08, 0], to: g }, 6);
  if (bare) { for (const [x, y, rz] of [[0.07, 0.42, -0.8], [-0.08, 0.36, 0.9], [0.05, 0.56, -0.5], [-0.05, 0.6, 0.5]]) cyl(0.01, 0.018, 0.24, toon(0x4a3a2c), { p: [x, y, 0], r: [0, 0, rz], to: g }, 5); }
  else for (let k = 0; k < 3; k++) cone(0.2 - k * 0.05, 0.3, toon(0x1F5A5C), { p: [0, 0.28 + k * 0.18, 0], to: g }, 8);
  g.scale.setScalar(s); return g;
}

// =====================================================================================  SMALL INTERIORS
function roomShell(g, o = {}) {      // floor and back wall of a plain room, 9 wide, 4.4 high
  const ft = canvasTex(512, 512, (c, w, h) => { c.fillStyle = o.floor ?? '#B08B58'; c.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(70,46,24,${0.06 + r() * 0.1})`; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(60,40,22,0.5)'; c.fillRect(0, i * 64, w, 3); c.fillRect(r() * w, i * 64, 3, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 3);
  mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshToonMaterial({ map: ft, gradientMap: GM }), { r: [-PI / 2, 0, 0], p: [0, 0, 2.5], to: g, cast: false });
  const wt = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = o.wall ?? '#D8CBAE'; c.fillRect(0, 0, w, h); c.fillStyle = o.stripe ?? 'rgba(120,104,76,0.16)'; for (let x = 0; x < w; x += 34) c.fillRect(x, 0, 10, h); c.fillStyle = o.wains ?? '#5b6f6c'; c.fillRect(0, h * 0.74, w, h * 0.26); c.fillStyle = 'rgba(20,30,34,0.5)'; c.fillRect(0, h * 0.74, w, 6); });
  plane(16, 5, new THREE.MeshToonMaterial({ map: wt, gradientMap: GM }), { p: [0, 2.5, -2], to: g, recv: true });
}
export function makeRoom() {         // a plain room: four hooks, a table, a door. Lines 16 to 19.
  const g = new THREE.Group(), R = { g }, dark = toon(WOODD); roomShell(g);
  box(4.4, 0.12, 0.06, dark, { p: [-1.4, 2.25, -1.95], to: g }); R.coats = [];
  [[-3.0, 1.45, 0x2f3b55], [-2.0, 1.36, 0x5b3d52], [-1.0, 1.02, 0x3d5a5c], [0.0, 0.72, 0x7a4a3c]].forEach(([x, h, c]) => {
    cyl(0.03, 0.03, 0.14, toon(0x9a8a6a), { p: [x, 2.22, -1.88], r: [PI / 2, 0, 0], to: g }, 8);
    const s = new THREE.Shape(), w = h * 0.36; s.moveTo(-w * 0.55, 0); s.lineTo(w * 0.55, 0); s.lineTo(w * 0.8, -h * 0.55); s.lineTo(w * 0.56, -h * 0.57); s.lineTo(w * 0.62, -h); s.lineTo(-w * 0.62, -h); s.lineTo(-w * 0.56, -h * 0.57); s.lineTo(-w * 0.8, -h * 0.55); s.closePath();
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), toon(c), { p: [x, 2.16, -1.9], to: g }); R.coats.push(m); });
  const T = new THREE.Group(); T.position.set(2.6, 0, -0.3); g.add(T); R.table = T; box(2.2, 0.08, 1.1, toon(WOOD), { p: [0, 0.9, 0], to: T }); for (const x of [-1, 1]) for (const z of [-0.45, 0.45]) box(0.09, 0.9, 0.09, dark, { p: [x, 0.45, z], to: T });
  // on the table: plain coins, plain notes, a few pieces of jewellery, a small folded coat
  R.things = new THREE.Group(); R.things.position.set(0, 0.94, 0); T.add(R.things); const gold = toon(0xD9B44A), silv = toon(0xC4C8CE), r = rnd(4);
  for (let i = 0; i < 9; i++) cyl(0.055, 0.055, 0.012, i % 3 ? silv : gold, { p: [-0.5 + r() * 0.3, 0.008 + (i % 3) * 0.012, 0.05 + r() * 0.24], to: R.things }, 14);
  for (let i = 0; i < 4; i++) box(0.34, 0.006, 0.18, toon([0xB9C2A6, 0xC9BFA0, 0xAEB9A8, 0xD0C6AA][i]), { p: [-0.08 + i * 0.012, 0.005 + i * 0.007, 0.2], r: [0, 0.08 * i - 0.1, 0], to: R.things });
  mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 18), gold, { p: [0.36, 0.012, 0.24], r: [PI / 2, 0, 0], to: R.things }); mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 18), gold, { p: [0.46, 0.012, 0.14], r: [PI / 2, 0, 0], to: R.things });
  for (let i = 0; i < 16; i++) sph(0.012, toon(0xF1EDE2), { p: [0.3 + 0.16 * Math.cos(i * 0.36), 0.012, 0.36 + 0.07 * Math.sin(i * 0.36 * 2)], to: R.things, cast: false }, 6);
  cyl(0.04, 0.04, 0.012, silv, { p: [0.56, 0.01, 0.3], to: R.things }, 12); sph(0.016, toon(0x7a2a3a), { p: [0.56, 0.02, 0.3], to: R.things }, 8);
  box(0.6, 0.1, 0.42, toon(0x7a4a3c), { p: [0.5, 0.05, -0.2], to: R.things }); box(0.26, 0.012, 0.2, toon(0x643a30), { p: [0.5, 0.106, -0.08], to: R.things });
  // the door, right, opens toward the cold
  R.doorway = plane(1.15, 2.3, flat(0x93a9bf), { p: [5.4, 1.15, -1.985], to: g }); for (const [w, h, x, y] of [[1.4, 0.12, 0, 2.36], [0.12, 2.4, -0.64, 1.2], [0.12, 2.4, 0.64, 1.2]]) box(w, h, 0.1, dark, { p: [5.4 + x, y, -1.96], to: g });
  R.door = new THREE.Group(); R.door.position.set(4.83, 0, -1.94); g.add(R.door); box(1.14, 2.3, 0.06, toon(0x6b5236), { p: [0.57, 1.15, 0], to: R.door }); sph(0.05, toon(0xC9A64B), { p: [1.0, 1.1, 0.06], to: R.door }, 8);
  R.lamp = new THREE.Group(); R.lamp.position.set(1.2, 3.3, -0.4); g.add(R.lamp); cyl(0.012, 0.012, 1.6, flat(0x1b1b2f), { p: [0, 0.8, 0], to: R.lamp, cast: false }, 6); cone(0.3, 0.22, toon(0xC9A64B), { to: R.lamp, cast: false }); sph(0.08, flat(0xFFF0C0), { p: [0, -0.13, 0], to: R.lamp, cast: false }, 10); glow(0xFFC878, 2.6, { p: [0, -0.2, 0.1], to: R.lamp, a: 0.7 });
  R.hemi = new THREE.HemisphereLight(0xcfd8e8, 0x3a4050, 0.95); g.add(R.hemi); R.warm = new THREE.PointLight(0xFFC27a, 22, 12, 1.5); R.warm.position.set(1.2, 3.0, 0.2); g.add(R.warm);
  R.dir = new THREE.DirectionalLight(0xdfe8ff, 0.9); R.dir.position.set(-3, 5, 6); R.dir.castShadow = true; R.dir.shadow.mapSize.set(1024, 1024); Object.assign(R.dir.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 0.5, far: 30 }); g.add(R.dir);
  return R;
}
export function makeCorridor() {     // a hotel corridor at night: two doors, shoes outside them. Line 36.
  const g = new THREE.Group(), R = { g }, dark = toon(0x4a3524); roomShell(g, { wall: '#C9B894', wains: '#6a4a34', floor: '#8a6a48' });
  mesh(new THREE.PlaneGeometry(16, 1.5), toon(0x7a2f38), { r: [-PI / 2, 0, 0], p: [0, 0.006, -0.5], to: g, cast: false });
  for (const x of [-1.35, 1.35]) { box(1.2, 2.35, 0.08, toon(0x5d432c), { p: [x, 1.175, -1.95], to: g }); for (const [w, h, dx, y] of [[1.44, 0.12, 0, 2.42], [0.12, 2.45, -0.66, 1.22], [0.12, 2.45, 0.66, 1.22]]) box(w, h, 0.12, dark, { p: [x + dx, y, -1.93], to: g }); sph(0.05, toon(0xC9A64B), { p: [x + 0.42, 1.1, -1.88], to: g }, 8); box(0.8, 0.9, 0.02, toon(0x533a26), { p: [x, 1.65, -1.9], to: g, cast: false }); box(0.8, 0.7, 0.02, toon(0x533a26), { p: [x, 0.6, -1.9], to: g, cast: false }); }
  const shoe = (x, z, l, c) => { for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(x + s * l * 0.26, 0, z); b.rotation.y = -PI / 2 + s * 0.08; g.add(b); box(l, l * 0.3, l * 0.38, toon(c), { p: [0, l * 0.15, 0], to: b }); mesh(new THREE.SphereGeometry(l * 0.2, 12, 8), toon(c), { p: [l * 0.42, l * 0.14, 0], s: [1.2, 0.7, 0.95], to: b }); box(l * 0.36, l * 0.2, l * 0.4, toon(c), { p: [-l * 0.3, l * 0.36, 0], to: b }); } };
  shoe(-1.75, -1.2, 0.4, 0x2a2018); shoe(-1.0, -1.2, 0.27, 0x4a3020); shoe(0.95, -1.2, 0.36, 0x32241a); shoe(1.7, -1.2, 0.21, 0x3a2a1e);
  R.lamp = new THREE.Group(); R.lamp.position.set(0, 2.5, -1.85); g.add(R.lamp); box(0.1, 0.3, 0.1, dark, { to: R.lamp }); cone(0.2, 0.2, toon(0xC9A64B), { p: [0, 0.05, 0.16], to: R.lamp, cast: false }); sph(0.07, flat(0xFFF0C0), { p: [0, -0.06, 0.16], to: R.lamp, cast: false }, 10); glow(0xFFC070, 2.6, { p: [0, -0.1, 0.3], to: R.lamp, a: 0.8 });
  g.add(new THREE.HemisphereLight(0x6a7aa8, 0x1a1e30, 0.75)); const p = new THREE.PointLight(0xFFB868, 26, 10, 1.5); p.position.set(0, 2.3, -0.9); p.castShadow = true; p.shadow.mapSize.set(1024, 1024); p.shadow.bias = -0.003; g.add(p); return R;
}
export function makeCompartment() {  // a railway compartment bench, five seats. No lettering. Lines 37, 47 and 48.
  const g = new THREE.Group(), R = { g, seats: [], glows: [], sil: [] }, wood = toon(0x6b4a30), cloth = 0x7c8f86;
  box(7.0, 3.3, 0.1, toon(0x7a5a3c), { p: [0, 1.65, -0.6], to: g }); for (let i = -3; i <= 3; i++) box(0.05, 3.3, 0.03, wood, { p: [i * 1.0 + 0.5, 1.65, -0.54], to: g, cast: false });
  box(7.0, 0.1, 1.6, toon(0x3c2c20), { p: [0, -0.05, 0.1], to: g }); box(6.4, 0.06, 0.5, wood, { p: [0, 2.75, -0.3], to: g }); for (const x of [-3, -1.5, 0, 1.5, 3]) box(0.05, 0.3, 0.05, wood, { p: [x, 2.6, -0.1], to: g, cast: false });
  box(6.0, 0.42, 0.9, wood, { p: [0, 0.3, 0], to: g });
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.15, m = new THREE.MeshToonMaterial({ color: cloth, gradientMap: GM }); box(1.05, 0.16, 0.86, m, { p: [x, 0.6, 0.02], to: g }); box(1.05, 1.15, 0.16, m, { p: [x, 1.25, -0.42], to: g }); box(1.0, 0.3, 0.2, m, { p: [x, 1.98, -0.4], to: g }); R.seats.push(m); R.glows.push(glow(0xFFC878, 2.3, { p: [x, 1.35, 0.25], to: g, a: 0 })); }
  [['busthat', 1.5], ['busthat', 1.45], ['bustsmall', 1.42], ['bustscarf', 1.4], ['bust', 1.3]].forEach(([k, h], i) => R.sil.push(new Sil(k, h, { to: g, col: '#12162a', rim: '#3d4868' }).at((i - 2) * 1.15, 0.62, 0.05)));
  g.add(new THREE.HemisphereLight(0xc8d2e4, 0x3a3e4c, 1.7)); const d = new THREE.DirectionalLight(0xdfe6f4, 1.5); d.position.set(-2, 4, 6); g.add(d); return R;
}
export function makeHouse() {        // the house astride the new line, before 1921 and after. Lines 11 and 12.
  const g = new THREE.Group(), R = { g }, HW = 5.4, HD = 3.6, FH = 1.4;
  mesh(new THREE.CircleGeometry(90, 40), toon(0xCFC59C), { r: [-PI / 2, 0, 0], to: g, cast: false });
  [[-40, -70, 40, 0x3C8F8E], [30, -80, 52, 0x2A7F88], [80, -60, 36, 0x4aa09c], [-90, -56, 40, 0x4aa09c]].forEach(([x, z, r, c]) => { const m = sph(r, flat(c, { fog: false }), { p: [x, -r * 0.62, z], to: g, cast: false, recv: false }, 24); m.scale.y = 0.55; });
  const rr = rnd(12); for (let i = 0; i < 22; i++) { const t = toyTree(false, 5 + rr() * 3); t.position.set((i % 2 ? 1 : -1) * (6 + rr() * 14), 0, -12 + rr() * 9); g.add(t); }
  R.house = new THREE.Group(); g.add(R.house); R.floors = [0, 1].map(i => { const f = new THREE.Group(); f.position.y = i * FH; R.house.add(f); box(HW, FH, HD, toon(i ? 0xF2E4C2 : 0xE6D3AA), { p: [0, FH / 2, 0], to: f }); box(HW + 0.08, 0.09, HD + 0.08, toon(0xC9A66B), { p: [0, FH - 0.03, 0], to: f });
    for (let k = 0; k < 4; k++) { const wx = -1.95 + k * 1.3; if (i === 0 && (k === 0 || k === 3)) continue; plane(0.5, 0.72, flat(0x1E4A52), { p: [wx, FH * 0.52, HD / 2 + 0.012], to: f }); for (const s of [-1, 1]) box(0.18, 0.76, 0.05, toon(0x2F8F8A), { p: [wx + s * 0.36, FH * 0.52, HD / 2 + 0.03], to: f, cast: false }); } return f; });
  for (const dx of [-1.95, 1.95]) { box(0.74, 1.08, 0.06, toon(0x6E4A2A), { p: [dx, 0.54, HD / 2 + 0.03], to: R.floors[0] }); sph(0.045, toon(0xE9C989), { p: [dx + 0.24, 0.54, HD / 2 + 0.08], to: R.floors[0], cast: false }, 8); }
  R.signBar = plane(1.25, 0.39, tex(signTex('BAR')), { p: [-1.95, 1.4, HD / 2 + 0.07], to: R.house }); R.signShop = plane(1.9, 0.39, tex(signTex('MAGASIN')), { p: [1.95, 1.4, HD / 2 + 0.07], to: R.house });
  R.signHotel = plane(4.6, 0.5, tex(signTex('HOTEL FRANCO-SUISSE', '#FFF1D6', '#17535B', 1100, 120)), { p: [0, 2 * FH + 0.3, HD / 2 + 0.38], to: R.house });
  const rs = new THREE.Shape(); rs.moveTo(-HD / 2 - 0.3, 0); rs.lineTo(HD / 2 + 0.3, 0); rs.lineTo(0, 1.5); rs.closePath(); const rg = new THREE.ExtrudeGeometry(rs, { depth: HW + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(HW + 0.6) / 2); rg.rotateY(PI / 2);
  R.roof = mesh(rg, toon(0x1F5F66), { p: [0, 2 * FH, 0], to: R.house }); box(0.45, 0.9, 0.45, toon(0xC9A66B), { p: [-1.6, 1.1, -0.5], to: R.roof });
  R.line = new THREE.Group(); g.add(R.line); R.lFar = dashes(R.line, V(0, 0.04, -40), V(0, 0.04, -HD / 2 - 0.05), 0.8, 0.24, 0.05); R.lNear = dashes(R.line, V(0, 0.04, HD / 2 + 0.05), V(0, 0.04, 20), 0.8, 0.24, 0.05); R.lUnder = dashes(R.line, V(0, 0.04, -HD / 2), V(0, 0.04, HD / 2), 0.8, 0.24, 0.05);
  R.lFront = dashes(R.line, V(0, 2 * FH, HD / 2 + 0.05), V(0, 0.05, HD / 2 + 0.05), 0.45, 0.18, 0.05);
  g.add(new THREE.HemisphereLight(0xdfe8f0, 0x6a705c, 1.25)); const d = new THREE.DirectionalLight(0xFFF1D8, 1.9); d.position.set(8, 14, 12); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 60 }); d.shadow.bias = -0.0015; g.add(d);
  R.FH = FH; R.HD = HD; return R;
}
export function makeDoll() {         // the hotel today, cut open: a dining room below, a bedroom above, the line through both
  const g = new THREE.Group(), R = { g }, W2 = 7.0, FH = 2.3, D = 3.0, dark = toon(WOODD);
  mesh(new THREE.CircleGeometry(60, 40), toon(0xD9CC9A), { r: [-PI / 2, 0, 0], to: g, cast: false });
  for (let i = 0; i < 2; i++) { const y = i * FH; box(W2, 0.14, D, toon(0xC9A66B), { p: [0, y + 0.07, 0], to: g }); plane(W2, FH - 0.14, new THREE.MeshToonMaterial({ color: i ? 0xF2E3C3 : 0x2A7F88, gradientMap: GM }), { p: [0, y + 0.14 + (FH - 0.14) / 2, -D / 2 + 0.02], to: g, recv: true }); for (const s of [-1, 1]) box(0.14, FH, D, toon(0xEAD7AE), { p: [s * (W2 / 2 - 0.07), y + FH / 2, 0], to: g }); }
  box(W2, 0.14, D, toon(0xC9A66B), { p: [0, 2 * FH + 0.07, 0], to: g }); const rs = new THREE.Shape(); rs.moveTo(-W2 / 2 - 0.4, 0); rs.lineTo(W2 / 2 + 0.4, 0); rs.lineTo(0, 1.9); rs.closePath(); mesh(new THREE.ExtrudeGeometry(rs, { depth: D + 0.4, bevelEnabled: false }), toon(0x1F5F66), { p: [0, 2 * FH + 0.14, -D / 2 - 0.2], to: g });
  // dining room: two tables, chairs
  for (const x of [-1.9, 1.2]) { box(1.5, 0.08, 0.9, toon(0xFFF6E2), { p: [x, 0.95, 0.1], to: g }); for (const sx of [-0.6, 0.6]) for (const sz of [-0.3, 0.3]) box(0.07, 0.8, 0.07, dark, { p: [x + sx, 0.54, 0.1 + sz], to: g }); for (const sx of [-1.05, 1.05]) { box(0.4, 0.06, 0.4, toon(WOOD), { p: [x + sx, 0.62, 0.1], to: g }); box(0.06, 0.6, 0.4, toon(WOOD), { p: [x + sx * 1.17, 0.92, 0.1], to: g }); } cyl(0.14, 0.14, 0.02, toon(0xFFFFFF), { p: [x - 0.3, 1.0, 0.1], to: g }); cyl(0.14, 0.14, 0.02, toon(0xFFFFFF), { p: [x + 0.3, 1.0, 0.1], to: g }); }
  // bedroom: a bed across the line, a small table and a lamp
  const bx = 1.2; box(2.3, 0.3, 1.5, toon(0x8A5E36), { p: [bx, FH + 0.4, 0], to: g }); box(2.2, 0.2, 1.4, toon(0xF7F1E3), { p: [bx, FH + 0.64, 0], to: g }); box(1.4, 0.08, 1.42, toon(0x3C8F8A), { p: [bx + 0.42, FH + 0.76, 0], to: g }); box(0.5, 0.14, 0.9, toon(0xFFFFFF), { p: [bx - 0.8, FH + 0.8, 0], to: g }); box(0.12, 1.0, 1.5, toon(0x6E4A2A), { p: [bx - 1.2, FH + 0.75, 0], to: g });
  box(0.5, 0.5, 0.5, toon(WOOD), { p: [-1.0, FH + 0.39, -0.9], to: g }); cone(0.18, 0.2, toon(0xF2C14E), { p: [-1.0, FH + 0.95, -0.9], to: g, cast: false }); cyl(0.02, 0.02, 0.25, dark, { p: [-1.0, FH + 0.76, -0.9], to: g }, 6);
  plane(0.9, 1.1, flat(0x9FD6D2), { p: [-2.4, FH + 1.3, -D / 2 + 0.03], to: g }); plane(0.9, 1.1, flat(0x9FD6D2), { p: [-2.9, 1.35, -D / 2 + 0.03], to: g });
  // the line: x = LX through both floors and across the bed
  const LX = 0.9; R.LX = LX; R.line = new THREE.Group(); g.add(R.line);
  R.lAll = [...dashes(R.line, V(LX, 0.02, 9), V(LX, 0.02, D / 2), 0.4, 0.12, 0.03), ...dashes(R.line, V(LX, 0.16, D / 2), V(LX, 0.16, -D / 2 + 0.04), 0.3, 0.1, 0.02), ...dashes(R.line, V(LX, 0.2, -D / 2 + 0.04), V(LX, FH, -D / 2 + 0.04), 0.3, 0.1, 0.02), ...dashes(R.line, V(LX, FH + 0.16, D / 2), V(LX, FH + 0.16, 0.76), 0.25, 0.1, 0.02), ...dashes(R.line, V(LX, FH + 0.82, 0.72), V(LX, FH + 0.82, -0.72), 0.24, 0.1, 0.02), ...dashes(R.line, V(LX, FH + 0.16, -0.76), V(LX, FH + 0.16, -D / 2 + 0.04), 0.25, 0.1, 0.02), ...dashes(R.line, V(LX, FH + 0.2, -D / 2 + 0.04), V(LX, 2 * FH, -D / 2 + 0.04), 0.3, 0.1, 0.02)];
  R.bed = V(bx, FH + 0.85, 0); R.FH = FH;
  g.add(new THREE.HemisphereLight(0xFFF2DC, 0x6a705c, 1.3)); const d = new THREE.DirectionalLight(0xFFF1D0, 2.0); d.position.set(5, 12, 12); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, near: 0.5, far: 50 }); d.shadow.bias = -0.0015; g.add(d); return R;
}
