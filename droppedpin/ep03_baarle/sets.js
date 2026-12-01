// Odd Postcards, episode 3 sets: Baarle. A clothes shop cut by the border, a miniature street, the house of 1995, a paper map.
// All geometry is built here from primitives. Looking from +z toward -z, +x is the right of the screen.
// The Netherlands is the left side (x below the line), Belgium the right side.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, V, rnd, lerp, clamp } from './core.js';

export const RED = 0xE8413A, PAPER = 0xFFF1D6, TEAL = 0x1F6F78, TEALD = 0x17535B, SAND = 0xE9DCC0, INKC = 0x1b1b2f;
export const NLC = '#F07F1A', BEC = '#22232B';
const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false, recv: false }, o));
const tex = (t, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: t, side: THREE.DoubleSide }, o));
export const show = (arr, k) => arr.forEach((m, i) => { m.visible = i < Math.round(k * arr.length); });

// a row of red and white dashes from a to b (painted line on the floor or ground)
export function dashes(to, a, b, len = 0.42, w = 0.13, h = 0.02, o = {}) {
  const d = b.clone().sub(a), L = d.length(), n = Math.max(1, Math.round(L / len)), out = [], q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize());
  const mr = flat(o.red ?? RED), mw = flat(o.white ?? 0xFFFFFF);
  for (let i = 0; i < n; i++) { const m = mesh(new THREE.BoxGeometry(w, h, L / n * 0.98), i % 2 ? mw : mr, { to, cast: false, recv: false }); m.position.copy(a).addScaledVector(d, (i + 0.5) / n); m.quaternion.copy(q); out.push(m); }
  return out;
}
export function flagTex(kind) {
  return canvasTex(300, 200, (g, w, h) => {
    if (kind === 'nl') { g.fillStyle = '#C8102E'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#FFFFFF'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#21468B'; g.fillRect(0, 2 * h / 3, w, h / 3); }
    else { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#FDDA24'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#EF3340'; g.fillRect(2 * w / 3, 0, w / 3, h); }
    g.strokeStyle = '#1b1b2f'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  });
}
export const FLAG = { nl: flagTex('nl'), be: flagTex('be') };
export function signTex(text, bg = '#FFF1D6', fg = '#1b1b2f', w = 512, h = 160) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = fg; let fs = Math.round(h * 0.6); g.font = `900 ${fs}px Inter`; while (g.measureText(text).width > w - 50 && fs > 20) { fs -= 2; g.font = `900 ${fs}px Inter`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
// a red and white striped tape between two points at height y
const tapeTex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8413A'; g.beginPath(); g.moveTo(i * 32 - 16, h); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 16, h); g.fill(); } });
tapeTex.wrapS = THREE.RepeatWrapping;
export function tape(to, a, b) {
  const d = b.clone().sub(a), L = d.length(); const t = tapeTex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(L / 0.9, 1);
  const m = plane(L, 0.11, tex(t), { to }); m.position.copy(a).add(b).multiplyScalar(0.5); m.rotation.y = -Math.atan2(d.z, d.x); return m;
}
function post(to, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); cyl(0.16, 0.18, 0.06, toon(0x3A3F4A), { p: [0, 0.03, 0], to: g }, 16); cyl(0.035, 0.035, 0.95, toon(0xC9D1E0), { p: [0, 0.5, 0], to: g }, 8); sph(0.055, toon(0xC9D1E0), { p: [0, 0.98, 0], to: g }, 10); return g; }

// ---------- a shirt on a hanger: a canvas card
const shirtTex = (c) => canvasTex(128, 150, (g) => {
  g.lineJoin = 'round'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(64, 6); g.lineTo(64, 18); g.stroke(); g.beginPath(); g.moveTo(30, 30); g.lineTo(64, 16); g.lineTo(98, 30); g.stroke();
  g.fillStyle = c; g.beginPath(); g.moveTo(40, 26); g.lineTo(88, 26); g.lineTo(122, 52); g.lineTo(108, 72); g.lineTo(96, 62); g.lineTo(96, 144); g.lineTo(32, 144); g.lineTo(32, 62); g.lineTo(20, 72); g.lineTo(6, 52); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(52, 26); g.lineTo(64, 44); g.lineTo(76, 26); g.stroke(); g.beginPath(); g.moveTo(64, 44); g.lineTo(64, 140); g.lineWidth = 3; g.stroke();
});
const SHIRTS = ['#3C8F8A', '#F2C14E', '#E8413A', '#4E6FA8', '#F7F1E3', '#7C6B9B', '#2F6F78'].map(shirtTex);
const babyTex = (c) => canvasTex(128, 128, (g) => { g.lineJoin = 'round'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 6; g.fillStyle = c; g.beginPath(); g.moveTo(40, 14); g.lineTo(88, 14); g.lineTo(118, 40); g.lineTo(104, 56); g.lineTo(92, 48); g.lineTo(92, 92); g.lineTo(78, 118); g.lineTo(64, 104); g.lineTo(50, 118); g.lineTo(36, 92); g.lineTo(36, 48); g.lineTo(24, 56); g.lineTo(10, 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1b1b2f'; [50, 66].forEach(y => { g.beginPath(); g.arc(64, y, 4, 0, 7); g.fill(); }); });
const BABY = ['#FFC8D6', '#BFE3F2', '#FFF1A8', '#C9F0D2'].map(babyTex);

// =====================================================================================  THE SHOP
export function makeShop(scene) {
  const R = {};
  const fl = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#EFE3C8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,130,90,0.35)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(5, 4);
  mesh(new THREE.PlaneGeometry(14, 11), new THREE.MeshToonMaterial({ map: fl, color: 0xFFFFFF }), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0.5], to: scene, cast: false });
  // walls: back (teal) and a low left wall
  box(14, 4.2, 0.2, toon(0x2F7F86), { p: [0, 2.1, -4.1], to: scene });
  box(14, 0.5, 0.22, toon(0x1F6F78), { p: [0, 0.25, -3.98], to: scene });
  box(0.2, 4.2, 11, toon(0x3C8F8A), { p: [-6.4, 2.1, 0.5], to: scene });
  // signs on the back wall
  R.signMen = plane(1.8, 0.5, tex(signTex("MEN'S SHIRTS", '#FFF1D6')), { p: [1.3, 2.75, -3.98], to: scene });
  R.signBaby = plane(1.3, 0.5, tex(signTex('BABY', '#FFF1D6')), { p: [-1.45, 2.75, -3.98], to: scene });
  plane(0.7, 0.47, tex(FLAG.nl), { p: [-4.3, 3.0, -3.98], to: scene }); plane(0.7, 0.47, tex(FLAG.be), { p: [4.3, 3.0, -3.98], to: scene });
  // the border: a painted dashed line on the floor at x = 0, and the tape just on the Belgian side
  R.line = dashes(scene, V(0, 0.012, -3.95), V(0, 0.012, 5.5), 0.36, 0.1, 0.02);
  R.posts = [-3.6, -1.3, 1.0, 3.3].map(z => post(scene, 0.22, z));
  R.tape = [[-3.6, -1.3], [-1.3, 1.0], [1.0, 3.3]].map(([a, b]) => tape(scene, V(0.22, 0.9, a), V(0.22, 0.9, b)));
  // Belgian side: two rails of shirts and a shelf of folded shirts
  R.shirts = [];
  const rail = (x, z, n, seed) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(0.03, 0.03, 1.6, toon(0xC9D1E0), { p: [-0.75, 0.8, 0], to: g }, 8); cyl(0.03, 0.03, 1.6, toon(0xC9D1E0), { p: [0.75, 0.8, 0], to: g }, 8); cyl(0.025, 0.025, 1.55, toon(0xC9D1E0), { p: [0, 1.58, 0], r: [0, 0, Math.PI / 2], to: g }, 8);
    const r = rnd(seed); for (let i = 0; i < n; i++) { const m = plane(0.5, 0.59, new THREE.MeshBasicMaterial({ map: SHIRTS[Math.floor(r() * SHIRTS.length)], transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }), { p: [-0.6 + i * (1.2 / (n - 1)), 1.3, 0.02 * i], r: [0, 0.35, 0], to: g }); R.shirts.push(m); } return g; };
  R.rail1 = rail(1.55, -1.4, 6, 3); R.rail2 = rail(1.75, -3.2, 6, 8);
  const sh = new THREE.Group(); sh.position.set(3.6, 0, -3.5); scene.add(sh); box(2.2, 1.9, 0.6, toon(0xD9B27A), { p: [0, 0.95, 0], to: sh });
  const r = rnd(5); for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) box(0.42, 0.14, 0.4, toon(new THREE.Color(SHIRTS_C[Math.floor(r() * SHIRTS_C.length)])), { p: [-0.75 + i * 0.5, 0.45 + row * 0.55, 0.12], to: sh });
  // Dutch side: a low table of baby clothes and a shelf of household goods
  const tb = new THREE.Group(); tb.position.set(-2.0, 0, -1.2); scene.add(tb); R.babyTable = tb;
  box(2.0, 0.08, 1.1, toon(0xD9B27A), { p: [0, 0.78, 0], to: tb }); [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]].forEach(([x, z]) => box(0.08, 0.78, 0.08, toon(0xA9753F), { p: [x, 0.39, z], to: tb }));
  R.babies = []; for (let i = 0; i < 6; i++) { const m = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: BABY[i % 4], transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }), { p: [-0.7 + (i % 3) * 0.7, 0.835, -0.25 + Math.floor(i / 3) * 0.5], r: [-Math.PI / 2, 0, 0.2 * (i % 2 ? 1 : -1)], to: tb }); R.babies.push(m); }
  const hs = new THREE.Group(); hs.position.set(-4.4, 0, -3.5); scene.add(hs); box(2.0, 1.9, 0.6, toon(0xD9B27A), { p: [0, 0.95, 0], to: hs });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) cyl(0.11, 0.12, 0.34, toon([0x58B3B0, 0xF2C14E, 0xFFFFFF, 0xE8413A][(i + row) % 4]), { p: [-0.75 + i * 0.37, 0.62 + row * 0.55, 0.12], to: hs }, 10);
  // the open and closed tags (shown in some shots)
  R.tagOpen = plane(1.2, 0.42, tex(signTex('OPEN', '#3C8F8A', '#FFFFFF')), { p: [-2.0, 1.6, -1.2], to: scene }); R.tagOpen.visible = false;
  R.tagShut = plane(1.4, 0.42, tex(signTex('CLOSED', '#E8413A', '#FFFFFF')), { p: [1.9, 2.25, -1.4], to: scene }); R.tagShut.visible = false;
  return R;
}
const SHIRTS_C = ['#3C8F8A', '#F2C14E', '#E8413A', '#4E6FA8', '#F7F1E3', '#7C6B9B'];

// =====================================================================================  THE STREET
const brick = (c) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,240,220,0.32)'; g.lineWidth = 3; for (let y = 0; y < h; y += 21) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 21) % 2 ? 0 : 21; x < w; x += 42) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 21); g.stroke(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const BRICKS = ['#B5654A', '#C98B5E', '#9C5B47', '#B97B57'].map(brick);
function roofGeo(w, d, h) { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.15, 0); s.lineTo(0, h); s.lineTo(w / 2 + 0.15, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.3, bevelEnabled: false }); g.translate(0, 0, -(d + 0.3) / 2); return g; }
// a small brick house facing +z. Returns the group plus its door and its windows as separate parts.
export function house(to, x, z, o = {}) {
  const w = o.w ?? 2.4, h = o.h ?? 2.2, d = o.d ?? 2.2, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry ?? 0; to.add(g);
  const bt = BRICKS[o.b ?? 0].clone(); bt.needsUpdate = true; bt.repeat.set(w / 1.2, h / 1.2);
  const body = mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshToonMaterial({ map: bt, color: 0xFFFFFF, gradientMap: undefined }), { p: [0, h / 2, 0], to: g });
  const roof = mesh(roofGeo(w, d, o.rh ?? 1.1), toon(o.roof ?? 0x2F4F57), { p: [0, h, 0], to: g });
  const R = { g, body, roof, w, h, d };
  if (o.door !== false) { R.door = new THREE.Group(); R.door.position.set(o.dx ?? -0.55, 0, d / 2 + 0.02); g.add(R.door); box(0.62, 1.22, 0.06, toon(o.doorC ?? 0x1F6F78), { p: [0, 0.61, 0], to: R.door }); sph(0.04, toon(0xF2C14E), { p: [0.2, 0.62, 0.05], to: R.door }, 8); box(0.72, 0.08, 0.1, toon(0xF7F1E3), { p: [0, 1.26, 0], to: R.door }); }
  R.wins = (o.wins ?? [[0.55, 0.95]]).map(([wx, wy]) => { const m = new THREE.Group(); m.position.set(wx, wy, d / 2 + 0.02); g.add(m); box(0.7, 0.66, 0.05, toon(0xF7F1E3), { p: [0, 0, 0], to: m }); box(0.58, 0.54, 0.06, toon(0x9ED8E8), { p: [0, 0, 0.005], to: m }); box(0.04, 0.54, 0.07, toon(0xF7F1E3), { p: [0, 0, 0.01], to: m }); box(0.58, 0.04, 0.07, toon(0xF7F1E3), { p: [0, 0, 0.01], to: m }); return m; });
  if (o.upWin !== false) [-0.55, 0.55].forEach(wx => { box(0.5, 0.5, 0.05, toon(0xF7F1E3), { p: [wx, h - 0.55, d / 2 + 0.02], to: g }); box(0.4, 0.4, 0.06, toon(0x9ED8E8), { p: [wx, h - 0.55, d / 2 + 0.025], to: g }); });
  if (o.sign) { R.sign = plane(o.signW ?? 1.6, 0.42, tex(signTex(o.sign, '#FFF1D6')), { p: [0, h - 0.42, d / 2 + 0.06], to: g }); }
  if (o.plate) { R.plate = plane(0.36, 0.24, new THREE.MeshBasicMaterial({ map: FLAG[o.plate], side: THREE.DoubleSide }), { p: [(o.dx ?? -0.55) + 0.52, 1.25, d / 2 + 0.05], to: g }); }
  return R;
}
export function makeStreet(scene) {
  const R = {};
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#E3D5B6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,120,80,0.12)'; const r = rnd(4); for (let i = 0; i < 400; i++) g.fillRect(r() * w, r() * h, 6, 3); });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(10, 10);
  R.ground = mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshToonMaterial({ map: gt, color: 0xFFFFFF }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  box(60, 0.03, 3.2, toon(0xBFB397), { p: [0, 0.015, 3.4], to: scene, cast: false });                 // the street in front of the shops
  // a row of houses along the street, the shop in the middle on the line
  R.shop = house(scene, 0, 0, { w: 3.6, h: 2.6, d: 3.0, b: 1, sign: 'SHOP', signW: 1.5, dx: -0.35, wins: [[-1.25, 1.05], [1.05, 1.05]], upWin: false, roof: 0x2A5A60 });
  // a wide shop window on the right half
  R.houses = [[-7.8, 0, 0x2F4F57, 2.6], [-4.4, 2, 0x3D3D46, 2.4], [4.1, 3, 0x2F4F57, 2.6], [7.5, 0, 0x3D3D46, 2.3], [11.0, 2, 0x2A5A60, 2.5], [-11.3, 3, 0x2A5A60, 2.4]].map(([x, b, rf, w]) => house(scene, x, 0.1, { w, b, roof: rf }));
  // trees
  const r = rnd(11); R.trees = [];
  for (let i = 0; i < 9; i++) { const x = -14 + i * 3.6 + r() * 0.8, z = 6.4 + r() * 0.6, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(0.09, 0.12, 0.9, toon(0x6E4A2A), { p: [0, 0.45, 0], to: g }, 8); sph(0.62 + r() * 0.2, toon(0x3C8F6A), { p: [0, 1.25, 0], to: g }, 14); R.trees.push(g); }
  // the border line on the ground, through the shop, and on over the roof ridge
  R.line = dashes(scene, V(0, 0.04, 12), V(0, 0.04, 1.6), 0.5, 0.16, 0.03);
  R.lineBack = dashes(scene, V(0, 0.04, -1.6), V(0, 0.04, -14), 0.5, 0.16, 0.03);
  R.lineRoof = [...dashes(scene, V(0, 2.62, 1.66), V(0, 3.75, 0.05), 0.3, 0.12, 0.05), ...dashes(scene, V(0, 3.75, -0.05), V(0, 2.62, -1.66), 0.3, 0.12, 0.05)];
  R.lineFront = dashes(scene, V(0, 0.05, 1.53), V(0, 2.58, 1.53), 0.28, 0.1, 0.05).map(m => { m.position.z += 0.02; return m; });
  // the queue in front of a Dutch shop
  R.qshop = R.houses[1];
  return R;
}
// =====================================================================================  THE HOUSE OF 1995
export function makeHouse95(scene) {
  const R = {};
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#DCE6C8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,130,80,0.18)'; const r = rnd(7); for (let i = 0; i < 500; i++) g.fillRect(r() * w, r() * h, 5, 5); });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(8, 8);
  mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshToonMaterial({ map: gt, color: 0xFFFFFF }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  box(40, 0.03, 2.6, toon(0xC9BEA3), { p: [0, 0.015, 4.2], to: scene, cast: false });
  box(0.9, 0.04, 2.4, toon(0xC9BEA3), { p: [-0.6, 0.02, 2.5], to: scene, cast: false });           // path to the door
  R.h = house(scene, 0, 0, { w: 3.0, h: 2.4, d: 2.6, b: 0, dx: -0.6, wins: [[0.6, 1.05]], roof: 0x2F4F57 });
  // neighbours
  house(scene, -5.2, -0.4, { w: 2.6, b: 2, roof: 0x3D3D46 }); house(scene, 5.0, -0.2, { w: 2.6, b: 3, roof: 0x2A5A60 });
  // the assumed line (before) and the measured line (after): dashes, moved per frame by the film
  R.line = new THREE.Group(); scene.add(R.line); dashes(R.line, V(0, 0.05, 9), V(0, 0.05, -8), 0.45, 0.16, 0.03);
  R.lineUp = new THREE.Group(); R.h.g.add(R.lineUp); dashes(R.lineUp, V(0, 0.06, 1.33), V(0, 2.38, 1.33), 0.26, 0.1, 0.04);
  R.lineUp.visible = false;
  // a surveyor's tripod
  R.tripod = new THREE.Group(); scene.add(R.tripod); [0, 2.1, 4.2].forEach(a => { const l = cyl(0.025, 0.025, 1.3, toon(0xC9A66B), { to: R.tripod }, 6); l.position.set(Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22); l.rotation.set(Math.cos(a) * 0.33, 0, -Math.sin(a) * 0.33); });
  box(0.22, 0.18, 0.3, toon(0xF2C14E), { p: [0, 1.32, 0], to: R.tripod }); cyl(0.05, 0.05, 0.18, toon(0x1b1b2f), { p: [0, 1.34, 0.2], r: [Math.PI / 2, 0, 0], to: R.tripod }, 10);
  R.pole = new THREE.Group(); scene.add(R.pole); for (let i = 0; i < 6; i++) box(0.07, 0.3, 0.07, toon(i % 2 ? 0xFFFFFF : 0xE8413A), { p: [0, 0.15 + i * 0.3, 0], to: R.pole });
  return R;
}
// =====================================================================================  THE MAP TABLE
export function makeMapTable(scene) {
  const R = {};
  box(9, 0.3, 12, toon(0x8A5E36), { p: [0, -0.15, 0], to: scene });
  R.c = document.createElement('canvas'); R.c.width = 1024; R.c.height = 1280; R.g = R.c.getContext('2d');
  R.t = new THREE.CanvasTexture(R.c); R.t.colorSpace = THREE.SRGBColorSpace; R.t.anisotropy = 8;
  R.paper = plane(6.4, 8.0, new THREE.MeshBasicMaterial({ map: R.t }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.02, 0], to: scene });
  return R;
}
// the schematic enclave map: the Dutch land in sand, n Belgian pieces in dark with yellow, the national border at the bottom
const r9 = rnd(91), PIECES = [];
{ const big = [[430, 560, 120, 90], [600, 470, 92, 70], [370, 690, 70, 55]]; big.forEach(p => PIECES.push(p));
  const spots = [[520, 640, 30], [690, 590, 26], [300, 520, 22], [470, 430, 24], [760, 690, 20], [560, 760, 26], [250, 640, 18], [640, 380, 22], [420, 800, 18], [720, 480, 16], [330, 420, 18], [800, 560, 14], [590, 560, 14], [480, 520, 12], [270, 760, 16], [700, 790, 14], [380, 360, 14], [610, 680, 12], [530, 350, 12]];
  spots.forEach(([x, y, s]) => PIECES.push([x, y, s * 1.25, s]));
}
export function drawMap(R, n, opt = {}) {
  const g = R.g, w = 1024, h = 1280; g.save();
  g.fillStyle = '#FFF1D6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#DCC8A5'; g.lineWidth = 8; g.strokeRect(24, 24, w - 48, h - 48);
  // the Netherlands: the whole sheet above the national border, sand
  g.fillStyle = '#E9D3A6'; g.beginPath(); g.moveTo(48, 48); g.lineTo(w - 48, 48); g.lineTo(w - 48, 1020); for (let x = w - 48; x >= 48; x -= 32) g.lineTo(x, 1020 + 28 * Math.sin(x * 0.013) + 14 * Math.sin(x * 0.041)); g.closePath(); g.fill();
  g.fillStyle = '#B9CFA8'; g.beginPath(); g.moveTo(48, h - 48); g.lineTo(w - 48, h - 48); g.lineTo(w - 48, 1020); for (let x = w - 48; x >= 48; x -= 32) g.lineTo(x, 1020 + 28 * Math.sin(x * 0.013) + 14 * Math.sin(x * 0.041)); g.closePath(); g.fill();
  g.setLineDash([26, 18]); g.strokeStyle = '#E8413A'; g.lineWidth = 10; g.beginPath(); for (let x = 48; x <= w - 48; x += 32) { const y = 1020 + 28 * Math.sin(x * 0.013) + 14 * Math.sin(x * 0.041); x === 48 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.setLineDash([]);
  g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillStyle = '#1b1b2f'; g.fillText('BELGIUM', w / 2, 1170);
  // the Belgian pieces
  for (let i = 0; i < Math.min(n, PIECES.length); i++) {
    const [x, y, rx, ry] = PIECES[i], k = i === n - 1 ? (opt.pop ?? 1) : 1, rr = rnd(i * 31 + 7);
    g.beginPath(); for (let a = 0; a < 12; a++) { const an = a / 12 * Math.PI * 2, f = 0.78 + rr() * 0.4; const px = x + Math.cos(an) * rx * f * k, py = y + Math.sin(an) * ry * f * k; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath();
    g.fillStyle = '#22232B'; g.fill(); g.strokeStyle = '#FDDA24'; g.lineWidth = 6; g.stroke();
  }
  g.restore(); R.t.needsUpdate = true;
}
export function makePin(s = 1) {
  const g = new THREE.Group();
  cyl(0.022 * s, 0.008 * s, 0.9 * s, toon(0xC9D1E0), { p: [0, 0.45 * s, 0], to: g }, 8);
  sph(0.17 * s, toon(0xE8413A), { p: [0, 0.98 * s, 0], to: g }); sph(0.05 * s, flat(0xFFD6D0), { p: [-0.06 * s, 1.06 * s, 0.1 * s], to: g, cast: false });
  return g;
}
export function makeLetter() {
  const t = canvasTex(512, 680, (g, w, h) => {
    g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, w, h); g.strokeStyle = '#DCC8A5'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#1b1b2f'; g.textAlign = 'center'; g.font = '900 44px Inter'; g.fillText('FROM THE MAYOR', w / 2, 92); g.font = '700 30px Inter'; g.fillStyle = '#7a6a55'; g.fillText('Baarle-Nassau, Netherlands', w / 2, 140);
    g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(60, 200 + i * 40); g.lineTo(w - 60 - (i === 3 ? 140 : 0), 200 + i * 40); g.stroke(); }
    g.fillStyle = '#1b1b2f'; g.font = '900 120px Inter'; g.fillText('1', w / 2 - 150, 470); g.font = '800 40px Inter'; g.textAlign = 'left'; g.fillText('customer', w / 2 - 90, 420); g.fillText('per 10 m²', w / 2 - 90, 470);
    g.textAlign = 'center'; g.font = '800 40px Inter'; g.fillText('30 minutes each', w / 2, 560);
  });
  return plane(2.0, 2.66, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), {});
}
