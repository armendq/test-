// Odd Postcards episode 16, the rusted gate at Friendship Park (San Diego and Tijuana, 28 April 2013): sets.
// ONE world. The border fence runs along z at x = 0, from the inland bluff (+z) down the beach and into the Pacific (-z).
// MEXICO is -x (screen left for a camera on the +z side looking toward -z, which is looking west, out to sea), USA is +x.
// That is the real geography: looking west along the fence, Mexico (south) is on the left and the USA (north) on the right.
// A small maintenance gate sits in the fence at z from -GW/2 to +GW/2, hinged at z = -GW/2, swinging into the USA (+x).
// near(false) hides the fence for z > GW/2 + 0.2 (the cut-away for the side views), so the camera sees the gateway clearly.
// Schematic: not a model of the real site. No letters anywhere except the labels drawn in film.js; flags have no emblem detail.
import { THREE, GM, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, cone, canvasTex } from './core.js';

export const K = { GW: 1.25, GHT: 2.3, FH: 5.2, SEA: -34 };
const { GW, GHT, FH, SEA } = K;

function rep(tex, a, b) { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; }
const tm = (tex, o = {}) => new THREE.MeshToonMaterial(Object.assign({ map: tex, gradientMap: GM }, o));

// sand: warm pale grains with darker wet patches toward the sea
const sandT = canvasTex(512, 512, (g, w, h) => {
  const r = rnd(5); g.fillStyle = '#E6D3A8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '160,130,90' : '255,246,220'},${0.08 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(170,140,100,0.25)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + 6 * Math.sin(x * 0.03 + i)); g.stroke(); }
});
const scrubT = canvasTex(512, 512, (g, w, h) => {
  const r = rnd(8); g.fillStyle = '#B9AC7A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = ['#8E9A5E', '#7E8A52', '#A3A46C', '#C2B27E'][i % 4]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 16, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
// the steel mesh of the fence: a fine dark grid with tiny holes (from a few feet away it looks almost solid)
const meshT = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = 'rgba(58,52,48,1)'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out'; for (let y = 4; y < h; y += 16) for (let x = 4; x < w; x += 10) { g.fillStyle = 'rgba(0,0,0,0.92)'; g.fillRect(x, y, 6, 11); }
  g.globalCompositeOperation = 'source-over'; const r = rnd(3); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '150,80,40' : '110,96,84'},${0.2 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 2 + r() * 8, 2 + r() * 6); }
});
// rust patches for the gate leaf and its hinges
const rustT = canvasTex(256, 256, (g, w, h) => {
  const r = rnd(12); g.fillStyle = '#6E5A4C'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${['168,84,38', '132,62,30', '190,112,60', '90,56,40'][i % 4]},${0.35 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, 7); g.fill(); }
});
// the sea: deep teal to pale, foam lines
const seaT = canvasTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F7F8E'); gr.addColorStop(1, '#3F95A0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rnd(21); g.strokeStyle = 'rgba(235,250,250,0.35)'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const y = r() * h, x = r() * w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 4, x + 60 + r() * 60, y); g.stroke(); }
});

export const M = {
  steel: toon(0x5E5650), steelD: toon(0x3E3834), rust: tm(rustT), hinge: toon(0x7A4A2E), lock: toon(0x9AA0A4), brass: toon(0xC9A048), white: toon(0xF4F1E8),
  mesh: new THREE.MeshToonMaterial({ map: rep(meshT, 1, 1), gradientMap: GM, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }),
  wall: toon(0xEDE4CF), roofR: toon(0xC0614A), pink: toon(0xE8A0A8), blue: toon(0x7FB2D6), yellow: toon(0xF0D27A), green: toon(0x8FBF8A),
};

// ---------- flags, drawn in code (plain fields, no emblem and no stars)
export function drawFlag(g, kind, w, h) {
  if (kind === 'mx') { ['#1E6B45', '#FFFFFF', '#C8372D'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); }); g.fillStyle = '#9A7A3A'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.12, 0, 7); g.fill(); }
  else { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#B8342E'; g.fillRect(0, i * h / 7, w, h / 7 + 1); } g.fillStyle = '#2E3F7A'; g.fillRect(0, 0, w * 0.42, h * 4 / 7); g.fillStyle = 'rgba(255,255,255,0.85)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(w * 0.05 + x * w * 0.08, h * 0.07 + y * h * 0.14, 3.2, 0, 7); g.fill(); } }
}
const flagTex = (kind) => canvasTex(300, 200, (g, w, h) => { drawFlag(g, kind, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
export function flagpole(kind, ph = 4.2, fw = 1.3) {
  const g = new THREE.Group(), fh = fw * 2 / 3; cyl(0.045, 0.06, ph, M.white, { p: [0, ph / 2, 0], to: g }, 8); sph(0.09, M.brass, { p: [0, ph + 0.05, 0], to: g }, 8);
  const geo = new THREE.PlaneGeometry(fw, fh, 10, 1); geo.translate(fw / 2, 0, 0); const base = geo.attributes.position.array.slice();
  mesh(geo, new THREE.MeshBasicMaterial({ map: flagTex(kind), side: THREE.DoubleSide }), { p: [0.04, ph - fh / 2 - 0.06, 0], to: g, cast: false, recv: false });
  g.userData = { wave(t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, 0.08 * (x / fw) * Math.sin(x * 4.2 - t * 5)); p.setY(i, base[i * 3 + 1] - 0.04 * (x / fw) * (x / fw)); } p.needsUpdate = true; } };
  return g;
}

// ---------- the fence: square steel posts every 3 m, a mesh panel between them, a cap rail; along z at x = 0
function fenceRun(z0, z1, to, groundAt) {
  const g = new THREE.Group(); to.add(g); const n = Math.max(1, Math.round(Math.abs(z1 - z0) / 3));
  for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), y0 = groundAt(z); box(0.22, FH + 0.3, 0.22, M.steelD, { p: [0, y0 + (FH + 0.3) / 2 - 0.3, z], to: g }); }
  for (let i = 0; i < n; i++) {
    const za = lerp(z0, z1, i / n), zb = lerp(z0, z1, (i + 1) / n), zc = (za + zb) / 2, len = Math.abs(zb - za), y0 = groundAt(zc);
    const mt = M.mesh.clone(); mt.map = rep(meshT, len / 0.9, FH / 0.9);
    mesh(new THREE.PlaneGeometry(len, FH), mt, { p: [0, y0 + FH / 2, zc], r: [0, Math.PI / 2, 0], to: g, cast: true, recv: false });
    box(0.16, 0.14, len, M.steelD, { p: [0, y0 + FH, zc], to: g }); box(0.12, 0.1, len, M.steelD, { p: [0, y0 + 0.08, zc], to: g });
  }
  return g;
}

// the maintenance gate: a steel frame with mesh and rust, hinged at z = -GW/2, swings into the USA (+x) by angle a
function gateLeaf(to) {
  const piv = new THREE.Group(); piv.position.set(0, 0, -GW / 2); to.add(piv); const L = GW - 0.06, Hh = GHT;
  const f = (w, h, d, x, y, z) => box(w, h, d, M.rust, { p: [x, y, z], to: piv });
  f(0.09, 0.09, L, 0, 0.12, L / 2); f(0.09, 0.09, L, 0, Hh, L / 2); f(0.09, Hh, 0.09, 0, Hh / 2 + 0.06, 0.04); f(0.09, Hh, 0.09, 0, Hh / 2 + 0.06, L - 0.04);
  const mt = new THREE.MeshToonMaterial({ map: rep(meshT, L / 0.9, Hh / 0.9), gradientMap: GM, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
  mesh(new THREE.PlaneGeometry(L - 0.06, Hh - 0.1), mt, { p: [0, Hh / 2 + 0.07, L / 2], r: [0, Math.PI / 2, 0], to: piv, cast: false, recv: false });
  // hinges (big, rusted) on the post side; the latch bar and a padlock on the free side
  const hinges = [0.45, 1.85].map(y => { const h = new THREE.Group(); h.position.set(0.02, y, -0.02); piv.add(h); [-0.1, 0, 0.1].forEach((dy, i) => cyl(0.055, 0.055, 0.085, i === 1 ? M.rust : M.hinge, { p: [0, dy, 0], to: h }, 14)); cyl(0.018, 0.018, 0.32, M.steelD, { p: [0, 0, 0], to: h }, 8); box(0.04, 0.13, 0.36, M.rust, { p: [0.04, 0, 0.18], to: h }); [0.08, 0.2, 0.31].forEach(z => sph(0.018, M.steelD, { p: [0.065, 0, z], to: h }, 8)); return h; });
  const latch = box(0.08, 0.08, 0.3, M.lock, { p: [0.06, 1.1, L + 0.05], to: piv }); const lock = box(0.13, 0.15, 0.08, M.lock, { p: [0.12, 0.98, L + 0.12], to: piv });
  return { piv, lock, latch, hinges, open(a) { piv.rotation.y = a; } };
}

// the beach and park ground: flat inland (the park on the bluff edge), sloping down to the sea at z = SEA
export function groundAt(z) { return z > -8 ? 0 : z > SEA ? lerp(0, -2.2, (-8 - z) / (-8 - SEA)) : -2.2; }

function house(x, z, to, w, d, h, col) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); box(w, h, d, toon(col), { p: [0, h / 2, 0], to: g }); box(w + 0.3, 0.3, d + 0.3, toon(0xD8CCB0), { p: [0, h + 0.15, 0], to: g }); return g; }
function palm(x, z, s, to) { const g = new THREE.Group(); g.position.set(x, 0, z); to.add(g); const tr = cyl(0.12 * s, 0.18 * s, 6 * s, 0x8A6E50, { p: [0, 3 * s, 0], to: g }, 8); tr.rotation.z = 0.08; for (let i = 0; i < 7; i++) { const l = box(0.25 * s, 0.06 * s, 2.4 * s, toon(0x5E8A4A), { p: [0, 6 * s, 0], to: g }); l.rotation.set(0.5, i * 0.9, 0); l.translateZ(1.0 * s); } return g; }

export function world(scene) {
  const Wd = {};
  // inland ground (scrub) and the sand
  const land = mesh(new THREE.PlaneGeometry(2400, 2400), tm(rep(scrubT, 40, 40)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); land.position.set(0, -0.03, 1200 - 30);
  const sand = new THREE.PlaneGeometry(400, 60, 1, 30); sand.rotateX(-Math.PI / 2); { const p = sand.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 4; p.setZ(i, z); p.setY(i, groundAt(z) + 0.0); } p.needsUpdate = true; sand.computeVertexNormals(); }
  mesh(sand, tm(rep(sandT, 60, 9)), { to: scene, cast: false });
  // the park on the US side: a strip of lawn and a few low planters near the fence (schematic)
  const lawn = mesh(new THREE.PlaneGeometry(18, 22), toon(0x9CBF7A), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); lawn.position.set(12, 0.01, 8);
  // the sea and its surf line
  const sea = mesh(new THREE.PlaneGeometry(3000, 1500), tm(rep(seaT, 30, 15)), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); sea.position.set(0, -1.75, SEA - 750 + 6);
  Wd.foam = []; for (let i = 0; i < 3; i++) { const f = mesh(new THREE.PlaneGeometry(400, 0.8), flat(0xF2FAF8, { transparent: true, opacity: 0.8 }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false, recv: false }); f.position.set(0, -1.72, SEA + 4 - i * 6); Wd.foam.push(f); }
  // the fence: the far run toward the sea and into the surf (always), the near run inland (hidden in the cut-aways)
  fenceRun(-GW / 2, SEA - 30, scene, groundAt); const nearF = fenceRun(GW / 2, 260, scene, groundAt);
  Wd.near = (v) => { nearF.visible = v; };
  Wd.gate = gateLeaf(scene);
  // gate frame posts (taller, darker) and a header beam above the opening
  box(0.26, FH + 0.3, 0.26, M.steelD, { p: [0, FH / 2, -GW / 2 - 0.13], to: scene }); Wd.nearPost = box(0.26, FH + 0.3, 0.26, M.steelD, { p: [0, FH / 2, GW / 2 + 0.13], to: scene });
  box(0.24, 0.24, GW + 0.5, M.steelD, { p: [0, GHT + 0.18, 0], to: scene }); { const mt = M.mesh.clone(); mt.map = rep(meshT, GW / 0.9, (FH - GHT) / 0.9); mesh(new THREE.PlaneGeometry(GW + 0.3, FH - GHT - 0.3), mt, { p: [0, GHT + 0.3 + (FH - GHT - 0.3) / 2, 0], r: [0, Math.PI / 2, 0], to: scene, cast: true, recv: false }); }
  // flags on short poles a few metres back on each side
  Wd.fMX = flagpole('mx'); Wd.fMX.position.set(-3.4, 0, -6.5); Wd.fUS = flagpole('us'); Wd.fUS.position.set(3.0, 0, -6.5); scene.add(Wd.fMX, Wd.fUS);
  // Mexico side: a hillside of colourful houses far left and behind; USA side: empty scrub and a few palms (schematic)
  const r = rnd(2013); const cols = [0xE8A0A8, 0x7FB2D6, 0xF0D27A, 0x8FBF8A, 0xF4F1E8, 0xE9B07A, 0xB9A7D8];
  for (let i = 0; i < 46; i++) { const x = -18 - r() * 120, z = -10 + r() * 140, h = 3 + r() * 4; house(x, z, scene, 5 + r() * 4, 5 + r() * 4, h + Math.max(0, (z - 10) * 0.06), cols[i % cols.length]); }
  [[-12, 14, 1.0], [-15, 30, 1.1], [-9, 46, 0.9], [14, 34, 1.0], [24, 60, 1.1]].forEach(([x, z, s]) => palm(x, z, s, scene));
  Wd.wave = (t) => { Wd.fMX.userData.wave(t); Wd.fUS.userData.wave(t + 1.3); Wd.foam.forEach((f, i) => { f.position.z = SEA + 4 - i * 6 + 1.2 * Math.sin(t * 0.8 + i * 2); f.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.8 + i * 2); }); };
  return Wd;
}
