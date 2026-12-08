// Odd Postcards episode 14, the gate near Sopron (Hungarian-Austrian border, 19 August 1989): sets.
// ONE world. HUNGARY is -x (screen left for every camera on the +z side that looks toward -z), AUSTRIA is +x.
// The fence of the Iron Curtain runs along z at x = 0, with one lattice gate across the old road (z from -GH to +GH).
// The road runs along x at z = 0. The picnic meadow lies in Hungary (far, -x), a village and a bus wait in Austria (+x).
// near(false) hides the fence for z > GH (the cut-away for the side views), so the camera sees the gate without a post in its face.
// Schematic: not a model of the real site. No letters anywhere except the two country flags (no emblem on either).
import { THREE, GM, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, cone, canvasTex } from './core.js';

export const K = { GH: 1.75, GL: 3.4, GHT: 2.05, RW: 1.8 };
const { GH, GL, GHT, RW } = K;

function rep(tex, a, b) { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; }
const tm = (tex, o = {}) => new THREE.MeshToonMaterial(Object.assign({ map: tex, gradientMap: GM }, o));

// fields seen from above: strips of stubble gold, green maize, pale meadow, ploughed brown
const fieldT = canvasTex(1024, 1024, (g, w, h) => {
  const r = rnd(41); g.fillStyle = '#B7BE74'; g.fillRect(0, 0, w, h);
  const cols = ['#C9B56A', '#9DB061', '#B9C27C', '#A7955E', '#C2C77F', '#8EA457', '#D2BE77'];
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, ww = 120 + r() * 300, hh = 60 + r() * 200, a = (r() - 0.5) * 0.25; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[i % cols.length]; g.fillRect(-ww / 2, -hh / 2, ww, hh); g.strokeStyle = 'rgba(80,90,40,0.25)'; g.lineWidth = 2; for (let k = -hh / 2; k < hh / 2; k += 9) { g.beginPath(); g.moveTo(-ww / 2, k); g.lineTo(ww / 2, k); g.stroke(); } g.restore(); }
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,80,30' : '255,250,200'},${0.05 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); }
});
const grassT = canvasTex(512, 512, (g, w, h) => {
  const r = rnd(7); g.fillStyle = '#AEBB6C'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${r() < 0.5 ? '96,120,52' : '214,206,128'},${0.25 + r() * 0.3})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 5 - r() * 6); g.stroke(); }
});
const roadT = canvasTex(512, 128, (g, w, h) => {
  const r = rnd(3); g.fillStyle = '#B9AE96'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,80,64' : '240,232,214'},${0.08 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
  g.strokeStyle = 'rgba(80,70,56,0.35)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.3) * 40; y += (r() - 0.5) * 20; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(150,170,90,0.6)'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
});
// wire mesh of the gate leaf: diagonal lattice, transparent between the wires
const meshT = canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(60,66,58,0.95)'; g.lineWidth = 4;
  for (let i = -w; i < 2 * w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + w, 0); g.stroke(); }
});

export const M = {
  post: toon(0x8E8A7E), wood: toon(0x7A5A3A), woodD: toon(0x5A4028), frame: toon(0x4A5446), wire: new THREE.MeshBasicMaterial({ color: 0x3A3E38 }),
  white: toon(0xF4F1E8), red: toon(0xC8372D), canvas: toon(0xF3EEDC), roofR: toon(0xB8503A), wall: toon(0xEDE4CF), steel: toon(0x9AA0A4), lock: toon(0x6E6A5E), brass: toon(0xC9A048),
  bus: toon(0xE9E4D6), busB: toon(0x2F6A86), glass: toon(0x9FC4D6), tyre: toon(0x26262A), pram: toon(0x8FC1E3), pramD: toon(0x3E78A8),
};

// ---------- flags, drawn in code (plain tricolours, no emblem)
export function drawFlag(g, kind, w, h) {
  const st = kind === 'hu' ? ['#CE2939', '#FFFFFF', '#477050'] : ['#C8102E', '#FFFFFF', '#C8102E'];
  st.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 3, w, h / 3 + 1); });
}
const flagTex = (kind) => canvasTex(300, 200, (g, w, h) => { drawFlag(g, kind, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
export function flagpole(kind, ph = 3.4, fw = 1.2) {
  const g = new THREE.Group(), fh = fw * 2 / 3; cyl(0.04, 0.055, ph, M.white, { p: [0, ph / 2, 0], to: g }, 8); sph(0.08, M.brass, { p: [0, ph + 0.05, 0], to: g }, 8);
  const geo = new THREE.PlaneGeometry(fw, fh, 10, 1); geo.translate(fw / 2, 0, 0); const base = geo.attributes.position.array.slice();
  mesh(geo, new THREE.MeshBasicMaterial({ map: flagTex(kind), side: THREE.DoubleSide }), { p: [0.04, ph - fh / 2 - 0.06, 0], to: g, cast: false, recv: false });
  g.userData = { wave(t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, 0.07 * (x / fw) * Math.sin(x * 4.2 - t * 4.5)); p.setY(i, base[i * 3 + 1] - 0.04 * (x / fw) * (x / fw)); } p.needsUpdate = true; } };
  return g;
}

// ---------- the fence: concrete posts every 3 m with five wire strands, along z at x = 0
function fenceRun(z0, z1, to) {
  const g = new THREE.Group(); to.add(g); const n = Math.round(Math.abs(z1 - z0) / 3);
  for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n); box(0.12, 2.35, 0.12, M.post, { p: [0, 1.175, z], to: g }); box(0.08, 0.5, 0.08, M.post, { p: [-0.13, 2.45, z], r: [0, 0, 0.55], to: g }); }
  const len = Math.abs(z1 - z0), zc = (z0 + z1) / 2;
  [0.35, 0.75, 1.15, 1.55, 1.95, 2.55].forEach((y, k) => mesh(new THREE.BoxGeometry(0.014, 0.014, len), M.wire, { p: [k === 5 ? -0.27 : 0.07, y, zc], to: g, cast: false, recv: false }));
  return g;
}
// barbed knots along a strand are too small to read: the strands carry small dark ticks drawn in film.js when close.

// the gate leaf: a steel frame with wire mesh, hinged at z = -GH; open(a) swings it toward Austria (+x) by angle a
function gateLeaf(to) {
  const piv = new THREE.Group(); piv.position.set(0.0, 0, -GH + 0.08); to.add(piv); const L = GL - 0.1, Hh = GHT;
  const f = (w, h, d, x, y, z) => box(w, h, d, M.frame, { p: [x, y, z], to: piv });
  f(0.07, 0.07, L, 0, 0.18, L / 2); f(0.07, 0.07, L, 0, Hh, L / 2); f(0.07, Hh - 0.12, 0.07, 0, (Hh + 0.18) / 2, 0.03); f(0.07, Hh - 0.12, 0.07, 0, (Hh + 0.18) / 2, L - 0.03); f(0.06, Hh - 0.12, 0.06, 0, (Hh + 0.18) / 2, L / 2);
  const br = box(0.05, 0.05, Math.hypot(L, Hh - 0.18), M.frame, { p: [0, (Hh + 0.18) / 2, L / 2], to: piv }); br.rotation.x = Math.atan2(Hh - 0.18, L);
  const mt = new THREE.MeshBasicMaterial({ map: rep(meshT, L / 0.6, (Hh - 0.18) / 0.6), transparent: true, side: THREE.DoubleSide, alphaTest: 0.2 });
  mesh(new THREE.PlaneGeometry(L, Hh - 0.18), mt, { p: [0, (Hh + 0.18) / 2, L / 2], r: [0, Math.PI / 2, 0], to: piv, cast: false, recv: false });
  // the latch and the padlock on the free end
  box(0.1, 0.06, 0.16, M.steel, { p: [0, 1.02, L - 0.02], to: piv }); const lock = box(0.12, 0.13, 0.07, M.lock, { p: [0.06, 0.92, L + 0.02], to: piv });
  return { piv, lock, open(a) { piv.rotation.y = a; } };
}

// a pram: a blue body with a hood, four wheels and a handle; faces +x
export function pram(to) {
  const g = new THREE.Group(); to.add(g);
  box(0.82, 0.34, 0.46, M.pram, { p: [0, 0.6, 0], to: g }); mesh(new THREE.SphereGeometry(0.29, 18, 10, -Math.PI / 2, Math.PI, 0, Math.PI / 2), M.pramD, { p: [-0.12, 0.77, 0], to: g }); sph(0.1, 0xFFE2C6, { p: [0.12, 0.86, 0.02], to: g }, 12); sph(0.11, 0xF2F2EA, { p: [0.08, 0.9, 0.02], to: g }, 12); box(0.84, 0.05, 0.48, M.pramD, { p: [0, 0.79, 0], to: g });
  [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]].forEach(([x, z]) => { cyl(0.14, 0.14, 0.05, M.tyre, { p: [x, 0.15, z], r: [Math.PI / 2, 0, 0], to: g }, 14); cyl(0.06, 0.06, 0.06, M.white, { p: [x, 0.15, z], r: [Math.PI / 2, 0, 0], to: g }, 10); });
  box(0.04, 0.5, 0.04, M.steel, { p: [-0.52, 0.86, -0.18], r: [0, 0, 0.5], to: g }); box(0.04, 0.5, 0.04, M.steel, { p: [-0.52, 0.86, 0.18], r: [0, 0, 0.5], to: g }); box(0.05, 0.05, 0.42, M.tyre, { p: [-0.64, 1.07, 0], to: g });
  return g;
}

function tree(x, z, s, to, col = 0x7FA862) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); cyl(0.14 * s, 0.2 * s, 2.2 * s, 0x6A4E36, { p: [0, 1.1 * s, 0], to: g }, 8); sph(1.55 * s, col, { p: [0, 3.3 * s, 0], to: g }, 14); sph(1.1 * s, 0x93BA72, { p: [0.7 * s, 4.1 * s, 0.4 * s], to: g }, 12); sph(1.0 * s, 0x6F9A58, { p: [-0.8 * s, 2.9 * s, -0.3 * s], to: g }, 12); return g; }
function poplar(x, z, s, to) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); cyl(0.1 * s, 0.15 * s, 1.6 * s, 0x6A4E36, { p: [0, 0.8 * s, 0], to: g }, 8); const c = sph(1.0 * s, 0x6E9A52, { p: [0, 4.2 * s, 0], to: g }, 12); c.scale.set(0.8, 3.0, 0.8); return g; }

// the wooden watchtower of the border guard, far back in Hungary
function tower(x, z, to) {
  const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); const H = 7.5;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = box(0.18, H + 0.4, 0.18, M.wood, { p: [a * 1.05, H / 2, b * 1.05], to: g }); l.rotation.set(b * 0.06, 0, -a * 0.06); });
  [2.2, 4.6].forEach(y => { box(2.4, 0.1, 0.1, M.woodD, { p: [0, y, -1.0], to: g }); box(2.4, 0.1, 0.1, M.woodD, { p: [0, y, 1.0], to: g }); box(0.1, 0.1, 2.4, M.woodD, { p: [-1.0, y, 0], to: g }); box(0.1, 0.1, 2.4, M.woodD, { p: [1.0, y, 0], to: g }); });
  box(2.6, 0.16, 2.6, M.woodD, { p: [0, H, 0], to: g }); box(2.5, 0.9, 2.5, M.wood, { p: [0, H + 0.55, 0], to: g }); box(2.3, 0.5, 2.62, toon(0x2E3A44), { p: [0, H + 1.25, 0], to: g }); box(2.62, 0.5, 2.3, toon(0x2E3A44), { p: [0, H + 1.25, 0], to: g });
  const rf = cone(2.1, 1.0, toon(0x5A3E2A), { p: [0, H + 2.0, 0], to: g }, 4); rf.rotation.y = Math.PI / 4; return g;
}
// the picnic in Hungary: white tents, trestle tables, a small stage with a canopy
function picnic(x, z, to) {
  const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); const r = rnd(9);
  [[0, 0], [7, 4], [-6, 6], [3, 11], [-9, -3]].forEach(([a, b], i) => { const t = new THREE.Group(); t.position.set(a, 0, b); g.add(t); box(3.2, 1.8, 3.2, M.canvas, { p: [0, 0.9, 0], to: t }); const c = cone(2.6, 1.3, i % 2 ? M.red : M.canvas, { p: [0, 2.45, 0], to: t }, 4); c.rotation.y = Math.PI / 4; });
  for (let i = 0; i < 6; i++) box(2.2, 0.08, 0.7, M.wood, { p: [-3 + (i % 3) * 3.2, 0.78, 15 + Math.floor(i / 3) * 2.2], to: g });
  box(6, 0.6, 3.6, M.woodD, { p: [12, 0.3, -6], to: g }); box(6.2, 0.1, 3.8, M.red, { p: [12, 3.0, -6], to: g }); [[-2.9, -1.7], [2.9, -1.7], [-2.9, 1.7], [2.9, 1.7]].forEach(([a, b]) => box(0.1, 2.4, 0.1, M.steel, { p: [12 + a, 1.8, -6 + b], to: g }));
  return g;
}
function house(x, z, to, w = 6, d = 8, h = 4) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); box(w, h, d, M.wall, { p: [0, h / 2, 0], to: g }); const r = mesh(new THREE.CylinderGeometry(0.01, w * 0.74, 2.2, 4, 1), M.roofR, { p: [0, h + 1.1, 0], to: g }); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, d / w); return g; }
function village(x, z, to) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); const r = rnd(17);
  for (let i = 0; i < 14; i++) house((r() - 0.5) * 70, (r() - 0.5) * 50, g, 5 + r() * 4, 6 + r() * 5, 3.5 + r() * 2);
  const ch = new THREE.Group(); ch.position.set(4, 0, -6); g.add(ch); box(4, 14, 4, M.wall, { p: [0, 7, 0], to: ch }); const sp = cone(2.6, 6, toon(0x5E7A6A), { p: [0, 17, 0], to: ch }, 4); sp.rotation.y = Math.PI / 4; house(0, 9, ch, 8, 14, 7);
  return g; }
function bus(x, z, to) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); box(9.5, 2.6, 2.4, M.bus, { p: [0, 1.75, 0], to: g }); box(9.6, 0.5, 2.45, M.busB, { p: [0, 1.0, 0], to: g }); box(8.6, 0.8, 2.46, M.glass, { p: [0.2, 2.45, 0], to: g }); [-3.3, 3.2].forEach(a => [-1.15, 1.15].forEach(b => cyl(0.5, 0.5, 0.3, M.tyre, { p: [a, 0.5, b], r: [Math.PI / 2, 0, 0], to: g }, 14))); return g; }

export function world(scene) {
  const W = {};
  const ground = mesh(new THREE.PlaneGeometry(2400, 2400), tm(rep(fieldT, 6, 6)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); ground.position.y = -0.02;
  const meadow = mesh(new THREE.PlaneGeometry(260, 160), tm(rep(grassT, 40, 26)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); meadow.position.set(0, -0.01, -30);
  const road = mesh(new THREE.PlaneGeometry(900, 2 * RW), tm(rep(roadT, 220, 1)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); road.position.set(0, 0.0, 0);
  // the line under the gate: white dashes across the road at x = 0
  const dash = new THREE.Group(); scene.add(dash); for (let z = -RW + 0.1; z < RW - 0.05; z += 0.42) box(0.13, 0.012, 0.26, flat(0xFFFFFF), { p: [0, 0.012, z + 0.13], to: dash, cast: false });
  W.dash = dash;
  // fence: the far run (z < -GH) always, the near run (z > GH) hidden in the cut-away views
  const far = fenceRun(-GH, -330, scene), nearF = fenceRun(GH, 330, scene); W.near = (v) => { nearF.visible = v; };
  // gate posts (square steel), the leaf, a small sign-less white post on each side
  box(0.16, 2.5, 0.16, M.frame, { p: [0, 1.25, -GH], to: scene }); const np = box(0.16, 2.5, 0.16, M.frame, { p: [0, 1.25, GH], to: scene }); W.nearPost = np;
  W.gate = gateLeaf(scene);
  // flags
  W.fHU = flagpole('hu'); W.fHU.position.set(-1.9, 0, -5.2); W.fAT = flagpole('at'); W.fAT.position.set(1.15, 0, -5.2); scene.add(W.fHU, W.fAT);
  // Hungary: the watchtower, the picnic meadow, trees; Austria: a line of poplars, the village, a bus
  tower(-17, -21, scene); picnic(-70, -40, scene);
  [[-9, -14, 1.0], [-12, -9, 0.8], [-26, -12, 1.1], [-34, 8, 1.0], [-22, 14, 0.9], [-48, -8, 1.2], [-60, 12, 1.0], [-14, 24, 1.1]].forEach(([x, z, s]) => tree(x, z, s, scene));
  [[10, -16], [14, -16], [18, -16], [22, -16], [26, -16], [30, -16]].forEach(([x, z], i) => poplar(x, z, 0.9 + 0.1 * (i % 3), scene));
  [[16, 12, 1.0], [28, 18, 1.2], [44, -8, 1.1], [60, 10, 1.0]].forEach(([x, z, s]) => tree(x, z, s, scene, 0x86A85E));
  village(150, -70, scene); W.bus = bus(30, 5.2, scene);
  W.wave = (t) => { W.fHU.userData.wave(t); W.fAT.userData.wave(t + 1.3); };
  return W;
}
