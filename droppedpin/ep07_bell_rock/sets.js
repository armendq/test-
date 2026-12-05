// Odd Postcards, Bell Rock 1807 (OP-D2) sets: one world. A sunken reef in the open sea with a tide that rises over it,
// the landing creek with the rowing boats, a forge and anvil, drill holes, the sloop with her boat and barge, the pilot boat,
// a cask buoy with its cross-head and mooring rope, and the finished tower for the brief later shot.
// The reef lies around the origin, its long axis along x. The landing creek opens toward +z. One unit is about 1 m.
// Everything here is schematic: the reef's outline, the boats and the ships are generic, not surveyed.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, glowTex, V, rnd, lerp, clamp } from './core.js';

const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function puff(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, fog: o.fog ?? true, opacity: o.a ?? 0.6 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}

// ---------- the sea: a grid that follows the camera; TIDE lifts the whole sea over the reef
export const SEA = { amp: 1, big: 0, detail: 1, tide: 0 };
const WV = [[0.42, 0.42, 0.045, 0.6, 0.0, 0], [0.26, -0.3, 0.075, 0.85, 1.7, 0], [0.14, 0.9, 0.14, 1.3, 4.1, 1], [0.08, -0.75, 0.28, 1.9, 2.3, 1]];
let RAW = 0;
export function seaH(x, z, t) {
  let h = 0, sum = 0; for (const [a, dx, k, w, ph, sh] of WV) { const dz = Math.sqrt(1 - dx * dx), aa = a * (sh ? SEA.detail : 1); h += aa * Math.sin(6.2832 * k * (x * dx + z * dz) - w * t + ph); sum += aa; }
  const bs = Math.sin(6.2832 * (z / 70 + x / 300) - 0.7 * t + 0.4);
  RAW = clamp(0.5 + 0.5 * (h / (sum + 1e-6)) * (1 - 0.4 * Math.min(1, SEA.big)) + 0.3 * bs * Math.min(1, SEA.big));
  return SEA.tide + h * SEA.amp + SEA.big * bs;
}
export function makeSea(scene) {
  const N = 128, M = N + 1, NV = N * N * 6, geo = new THREE.BufferGeometry();
  const P = new Float32Array(NV * 3), Cc = new Float32Array(NV * 3), idx = new Uint32Array(NV); let q = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
  const m = new THREE.Mesh(geo, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m);
  const far = mesh(new THREE.PlaneGeometry(14000, 14000), flat(0x33606A), { r: [-Math.PI / 2, 0, 0], p: [0, -0.6, 0], cast: false, recv: false, to: scene });
  const base = new THREE.Color(), crest = new THREE.Color(), deep = new THREE.Color(), tmp = new THREE.Color(), foam = new THREE.Color(0xEDEFEA);
  const G = new Float32Array(M * M * 3), GC = new Float32Array(M * M * 3);
  return {
    mesh: m, far,
    set(t, cx, cz, S, cBase, cCrest, cDeep) {
      const amp = SEA.amp + SEA.big; base.set(cBase); crest.set(cCrest); deep.set(cDeep); far.material.color.set(cBase).lerp(deep, 0.35); far.position.set(cx, SEA.tide - 0.5 - 1.1 * amp, cz);
      const st = S / N, ox = Math.round(cx / st) * st, oz = Math.round(cz / st) * st; let n = 0;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++, n++) {
        const x = ox + (i / N - 0.5) * S, z = oz + (j / N - 0.5) * S, h = seaH(x, z, t); G[n * 3] = x; G[n * 3 + 1] = h; G[n * 3 + 2] = z;
        const k = RAW; tmp.copy(deep).lerp(base, sstep(0.1, 0.58, k)).lerp(crest, sstep(0.76, 0.96, k));
        const shallow = h - reefH(x, z); if (shallow < 1.6) tmp.lerp(foam, 0.75 * sstep(1.6, 0.15, shallow) * (0.55 + 0.45 * Math.sin(x * 1.7 + z * 2.3 + t * 3)));   // white water over and around the rock
        GC[n * 3] = tmp.r; GC[n * 3 + 1] = tmp.g; GC[n * 3 + 2] = tmp.b;
      }
      for (let v = 0; v < NV; v++) { const g3 = idx[v] * 3, v3 = v * 3; P[v3] = G[g3]; P[v3 + 1] = G[g3 + 1]; P[v3 + 2] = G[g3 + 2]; Cc[v3] = GC[g3]; Cc[v3 + 1] = GC[g3 + 1]; Cc[v3 + 2] = GC[g3 + 2]; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    }
  };
}

// ---------- the reef: a low black dome with ledges, a raised point (the engineer's ledge) and the landing creek toward +z
function hn(x, z) { return Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.29 + 1.3) * 0.5; }
export const LEDGE = V(-9, 0, -2.5);       // the high point where the engineer stands
export const CREEK = { x: 5.5, z0: 4, z1: 16 };
export function reefH(x, z) {
  const d = Math.sqrt((x / 23) ** 2 + (z / 12.5) ** 2);
  let y = 1.55 * (1 - Math.pow(Math.min(d, 1.4), 1.7)) + 0.35 * hn(x * 0.7, z * 0.9) * (1 - sstep(0.9, 1.2, d));
  const q = Math.round(y * 2.4) / 2.4; y = lerp(y, q, 0.55);                                   // ledges
  y -= 3.2 * sstep(1.0, 1.35, d);                                                                // the reef drops into the sea
  y += 0.9 * Math.exp(-(((x - LEDGE.x) / 3.2) ** 2 + ((z - LEDGE.z) / 2.6) ** 2));                // the engineer's ledge
  const cw = Math.exp(-(((x - CREEK.x) / 2.3) ** 2)) * sstep(CREEK.z0, CREEK.z0 + 4, z);         // the landing creek: a gully open to the sea
  y = lerp(y, -1.1, cw * 0.9);
  y += 0.12 * hn(x * 3.1, z * 2.7);
  return y;
}
export function makeReef(scene) {
  const g = new THREE.Group(); scene.add(g);
  const geo = new THREE.PlaneGeometry(1, 1, 150, 90); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3); const c = new THREE.Color(), weed = new THREE.Color(0x4C5A2E), wet = new THREE.Color(0x1F2226), dry = new THREE.Color(0x3E3B37), rust = new THREE.Color(0x5A4632);
  for (let n = 0; n < pos.count; n++) {
    const x = lerp(-38, 38, pos.getX(n) + 0.5), z = lerp(-24, 24, pos.getZ(n) + 0.5), y = reefH(x, z); pos.setXYZ(n, x, y, z);
    c.copy(wet).lerp(dry, sstep(0.4, 1.3, y)); c.lerp(weed, 0.7 * sstep(0.7, -0.4, y) * (0.6 + 0.4 * hn(x * 1.3, z * 1.1))); c.lerp(rust, 0.25 * Math.max(0, hn(x * 2.3 + 2, z * 1.7)) * sstep(0.6, 1.4, y));
    col[n * 3] = c.r; col[n * 3 + 1] = c.g; col[n * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const fg = geo.toNonIndexed(); fg.computeVertexNormals();
  const m = new THREE.Mesh(fg, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = true; g.add(m);
  // drill holes on the crown: a ring for the tower's foundation and a few for the beacon
  const hm = flat(0x0B0C0E); const r = rnd(7);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = 1.5 + Math.cos(a) * 5.2, z = -0.5 + Math.sin(a) * 4.0; mesh(new THREE.CircleGeometry(0.13, 10), hm, { r: [-Math.PI / 2, 0, 0], p: [x, reefH(x, z) + 0.03, z], to: g, cast: false }); }
  for (let i = 0; i < 12; i++) { const x = -4 + r() * 12, z = -5 + r() * 8; mesh(new THREE.CircleGeometry(0.11, 10), hm, { r: [-Math.PI / 2, 0, 0], p: [x, reefH(x, z) + 0.03, z], to: g, cast: false }); }
  // slabs and boulders at the edge so the rim reads as stone
  const sm = [toon(0x2A2C30), toon(0x34363B), toon(0x24262A)];
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 0.88 + r() * 0.22, x = Math.cos(a) * 23 * d, z = Math.sin(a) * 12.5 * d; if (Math.abs(x - CREEK.x) < 3 && z > 2) continue; const w = 0.8 + r() * 2.2, h = 0.3 + r() * 0.6; box(w, h, 0.7 + r() * 1.4, sm[i % 3], { p: [x, reefH(x, z) + h * 0.2, z], r: [(r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.3], to: g }); }
  return g;
}
// the forge on the rock: a stone hearth, a hood, a glow, sparks and a smoke column; the anvil beside it
export function forge(to, x, z) {
  const g = new THREE.Group(), y = reefH(x, z); g.position.set(x, y, z); to.add(g);
  cyl(0.55, 0.65, 0.7, toon(0x4A4440), { p: [0, 0.35, 0], to: g }, 12); cyl(0.5, 0.5, 0.08, toon(0x1A1210), { p: [0, 0.71, 0], to: g }, 12);
  box(0.5, 0.5, 0.22, toon(0x6B4A2E), { p: [-0.75, 0.55, 0], r: [0, 0, 0.5], to: g }); cone(0.18, 0.3, toon(0x5A4632), { p: [-1.0, 0.45, 0], r: [0, 0, 1.3], to: g }, 8);
  box(0.5, 0.35, 0.22, toon(0x2E3036), { p: [1.0, 0.5, 0.1], to: g }); box(0.7, 0.14, 0.26, toon(0x3A3D44), { p: [1.0, 0.74, 0.1], to: g }); cyl(0.14, 0.18, 0.4, toon(0x6B4A2E), { p: [1.0, 0.18, 0.1], to: g }, 8);
  g.glow = [glow(0xFF6A1A, 1.6, { p: [0, 0.95, 0], to: g }), glow(0xFFC24A, 0.8, { p: [0, 0.85, 0.05], to: g }), glow(0xFF8A3A, 4.0, { p: [0, 1.0, 0], to: g, a: 0.35 })];
  g.smoke = Array.from({ length: 9 }, () => puff(0x8A8A86, 1, { to: g, a: 0.4 })); g.steam = Array.from({ length: 8 }, () => puff(0xFFFFFF, 1, { to: g, a: 0 }));
  g.set = (t, lit, steamK = 0) => {
    const f = 0.85 + 0.15 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29);
    g.glow.forEach((s, i) => { s.material.opacity = lit * (i === 2 ? 0.35 : 1) * f; s.visible = lit > 0.01; });
    g.smoke.forEach((p, i) => { const u = (t * 0.2 + i / 9) % 1; p.position.set(u * 2.4, 1.0 + u * 7, u * 0.8); p.scale.setScalar(0.8 + 3.4 * u); p.material.opacity = 0.42 * (1 - u) * lit; p.visible = lit > 0.01; });
    g.steam.forEach((p, i) => { const u = (t * 0.9 + i / 8) % 1; p.position.set((i % 3 - 1) * 0.3 + u * 0.6, 0.9 + u * 3.2, 0.2); p.scale.setScalar(0.6 + 2.6 * u); p.material.opacity = steamK * 0.85 * (1 - u); p.visible = steamK > 0.01; });
  };
  return g;
}
// an open rowing boat. Bow toward +x. L in metres.
export function rowboat(L = 6, hull = 0x6B4A2E) {
  const g = new THREE.Group(), w = L * 0.26, m = toon(hull), mi = toon(0x8A6A48);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -w / 2); sh.lineTo(L * 0.2, -w / 2); sh.quadraticCurveTo(L * 0.42, -w * 0.4, L / 2, 0); sh.quadraticCurveTo(L * 0.42, w * 0.4, L * 0.2, w / 2); sh.lineTo(-L / 2, w / 2); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: L * 0.1, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, m, { p: [0, -L * 0.03, 0], to: g });
  const ig = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); ig.rotateX(-Math.PI / 2); mesh(ig, mi, { p: [0, L * 0.071, 0], s: [0.93, 1, 0.84], to: g });
  [-0.28, 0, 0.24].forEach(k => box(0.22, 0.06, w * 0.9, toon(0xC9A66A), { p: [k * L, L * 0.09, 0], to: g }));
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); rg.rotateX(-Math.PI / 2); const rim = mesh(rg, toon(0x3F2A18), { p: [0, L * 0.066 - 0.1, 0], s: [1.02, 1, 1.07], to: g }); rim.renderOrder = -1;
  [-1, 1].forEach(sd => box(L * 0.5, 0.05, 0.09, toon(0xD9C7A0), { p: [-L * 0.05, L * 0.1, sd * w * 0.62], r: [0, sd * 0.25, sd * 0.12], to: g }));
  g.L = L; g.W = w; return g;
}
// the pilot boat: a big open boat with one mast and a brown lug sail that can be lowered (g.sailK 0..1)
export function pilotBoat() {
  const g = rowboat(8.5, 0x4A3A2A); const mast = cyl(0.08, 0.1, 6.2, toon(0x8A5E36), { p: [1.2, 3.4, 0], to: g }, 8);
  const sg = new THREE.PlaneGeometry(3.6, 3.8, 6, 6); const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const yy = sp.getY(i); sp.setX(i, sp.getX(i) + yy * 0.25); sp.setZ(i, 0.25 * Math.sin((sp.getX(i) / 3.6 + 0.5) * Math.PI)); } sg.computeVertexNormals();
  g.sail = mesh(sg, toon(0x9A5A2E, { side: THREE.DoubleSide }), { p: [0.4, 4.0, 0.15], to: g }); g.yard = cyl(0.05, 0.05, 4.2, toon(0x6B4A2E), { p: [0.6, 5.9, 0.15], r: [0, 0, Math.PI / 2 - 0.25], to: g }, 6);
  g.letters = new THREE.Group(); g.add(g.letters); const lt = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#EFE3C6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8A6A48'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(12, 18 + i * 14); c.lineTo(w - 14, 18 + i * 14); c.stroke(); } c.fillStyle = '#B5372E'; c.beginPath(); c.arc(w * 0.72, h * 0.62, 9, 0, 7); c.fill(); });
  for (let i = 0; i < 4; i++) box(0.42, 0.04, 0.3, toon(0xffffff, { map: lt }), { p: [(i % 2) * 0.03, 0.02 + i * 0.045, (i % 3) * 0.02], r: [0, (i - 1.5) * 0.12, 0], to: g.letters });
  box(0.05, 0.2, 0.34, toon(0xC9905E), { p: [0, 0.09, 0], to: g.letters }); box(0.46, 0.2, 0.05, toon(0xC9905E), { p: [0, 0.09, 0], to: g.letters });
  g.letters.position.set(-1.6, 0.83, 0.55);
  g.setSail = (k) => { g.sail.scale.set(1, Math.max(0.05, k), 1); g.sail.position.y = 4.0 + (1 - k) * 1.8; g.yard.position.y = 5.9; };
  return g;
}
// the sloop: hull, one mast, a gaff mainsail and a jib. Bow toward +x. About 15 m.
export function sloop() {
  const g = new THREE.Group(), L = 15, B = 4.6, H = 2.4, hm = toon(0x3A2E26);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -B / 2 * 0.8); sh.lineTo(L * 0.2, -B / 2); sh.quadraticCurveTo(L * 0.44, -B * 0.32, L / 2, 0); sh.quadraticCurveTo(L * 0.44, B * 0.32, L * 0.2, B / 2); sh.lineTo(-L / 2, B / 2 * 0.8); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, hm, { p: [0, -H * 0.45, 0], to: g });
  const st = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false }); st.rotateX(-Math.PI / 2); mesh(st, toon(0xC9A66A), { p: [0, H * 0.45, 0], s: [1.005, 1, 1.02], to: g });
  cyl(0.16, 0.2, 13, toon(0x8A5E36), { p: [1.5, 7, 0], to: g }, 8);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([1.3, 1.6, 0, -6.5, 1.8, 0, 1.3, 11.5, 0, -6.5, 1.8, 0, -5.8, 9.4, 0, 1.3, 11.5, 0]), 3)); mg.computeVertexNormals();
  g.main = mesh(mg, toon(0xE9DFC8, { side: THREE.DoubleSide }), { to: g });
  const jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([1.7, 1.8, 0, 7.6, 1.2, 0, 1.7, 11.8, 0]), 3)); jg.computeVertexNormals();
  g.jib = mesh(jg, toon(0xE2D6BC, { side: THREE.DoubleSide }), { to: g });
  return g;
}
// the praam-boat (a flat stone barge) towed astern
export function barge() { const g = new THREE.Group(); box(9, 1.0, 3.6, toon(0x4A3A2E), { p: [0, 0.1, 0], to: g }); box(9.2, 0.15, 3.8, toon(0x6B4A2E), { p: [0, 0.65, 0], to: g }); return g; }
// float an object on the sea at x, z: height and tilt from the swell
export function floatOn(o, x, z, t, yaw = 0, lift = 0) {
  const h = seaH(x, z, t), e = 0.8, sx = (seaH(x + e, z, t) - seaH(x - e, z, t)) / (2 * e), sz = (seaH(x, z + e, t) - seaH(x, z - e, t)) / (2 * e);
  o.position.set(x, h + lift, z); o.rotation.set(Math.atan(sz) * 0.7 * Math.cos(yaw) + Math.atan(sx) * 0.7 * Math.sin(yaw), yaw, -Math.atan(sx) * 0.7 * Math.cos(yaw) + Math.atan(sz) * 0.7 * Math.sin(yaw));
}
// the cask buoy with an iron cross-head on top. The mooring rope (salvagee) runs from the cross-head toward -x.
export function caskBuoy() {
  const g = new THREE.Group(); const cask = cyl(0.75, 0.75, 1.6, toon(0x8A5A32), { r: [0, 0, Math.PI / 2], to: g }, 18);
  [-0.55, 0, 0.55].forEach(x => cyl(0.78, 0.78, 0.1, toon(0x2B2D32), { p: [x, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 18));
  cyl(0.07, 0.07, 1.1, toon(0x2B2D32), { p: [0, 1.2, 0], to: g }, 8); g.cross = box(1.3, 0.12, 0.12, toon(0x2B2D32), { p: [0, 1.7, 0], to: g });
  g.ring = mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 18), toon(0x2B2D32), { p: [0.9, 0.0, 0], r: [0, Math.PI / 2, 0], to: g, });
  return g;
}
// a rope as a tube between two points, with a slight sag
export function ropeMesh(color = 0xC9B26A, r = 0.07) { const m = new THREE.Mesh(new THREE.BufferGeometry(), toon(color)); m.castShadow = true; m.r = r; return m; }
export function setRope(m, a, b, sag = 0.3) {
  const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const cv = new THREE.QuadraticBezierCurve3(a, mid, b);
  m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(cv, 24, m.r, 8, false);
}
// the finished tower (1810), schematic: a curved stone shaft, a gallery, a lantern and its light
export function tower() {
  const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 20; i++) { const y = i / 20 * 30; pts.push(new THREE.Vector2(6.3 - 3.6 * Math.pow(i / 20, 0.6), y)); }
  mesh(new THREE.LatheGeometry(pts, 32), toon(0xCFC6B4), { to: g }); for (let i = 1; i < 6; i++) cyl(6.3 - 3.6 * Math.pow(i * 0.18, 0.6) + 0.05, 6.3 - 3.6 * Math.pow(i * 0.18, 0.6) + 0.05, 0.12, toon(0xB8AE9A), { p: [0, i * 5.4, 0], to: g }, 32);
  for (let i = 0; i < 6; i++) box(0.6, 1.0, 0.2, toon(0x2B2D32), { p: [Math.cos(i * 1.7) * 3.4, 6 + i * 4, Math.sin(i * 1.7) * 3.4], r: [0, -i * 1.7 + Math.PI / 2, 0], to: g });
  cyl(3.4, 3.4, 0.4, toon(0x2B2D32), { p: [0, 30.2, 0], to: g }, 24); cyl(2.0, 2.0, 3.2, toon(0xFFF4C8, { emissive: 0xFFD27A }), { p: [0, 32, 0], to: g }, 16); cone(2.3, 1.6, toon(0x2B2D32), { p: [0, 34.4, 0], to: g }, 16);
  g.light = glow(0xFFF2B8, 16, { p: [0, 32, 0], to: g }); g.halo = glow(0xFFE08A, 60, { p: [0, 32, 0], to: g, a: 0.35 });
  return g;
}
// spray sprites along the reef's rim
export function makeSurf(scene, n = 50) {
  const it = Array.from({ length: n }, (_, i) => ({ s: puff(0xFFFFFF, 2, { to: scene, a: 0 }), i }));
  return {
    set(t, k) { it.forEach(({ s, i }) => { const a = (i * 0.618 % 1) * 6.283, cyc = 2.0 + (i % 5) * 0.37, p = ((t + i * 0.47) % cyc) / cyc, up = Math.sin(Math.PI * Math.min(1, p * 1.25)); const x = Math.cos(a) * 24.5, z = Math.sin(a) * 13.4; s.visible = k > 0.01 && p < 0.85; s.position.set(x, SEA.tide + 0.2 + 2.2 * up * (0.5 + 0.5 * ((i * 7) % 5) / 4), z); s.scale.set(1.2 + 2.4 * p, 1.0 + 2.0 * up, 1); s.material.opacity = k * 0.8 * (1 - p); }); },
    hide() { it.forEach(({ s }) => { s.visible = false; }); }
  };
}
