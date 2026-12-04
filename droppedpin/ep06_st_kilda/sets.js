// Odd Postcards, St Kilda 1877 (OP-D1) sets: one world (a bay under a hill, a rock landing, a row of stone houses, the open sea,
// a far flat shore), the lifebuoy with its bottle and rag sail, a steamer, open boats, a ship's side, and a paper map of Britain.
// The sea lies toward +z, the land toward -z. Looking from the sea at the land, +x is the right of the screen. One unit is about 1 m.
// Everything here is schematic: the island's shape, the houses and the ships are generic, not surveyed.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, glowTex, V, rnd, lerp, clamp } from './core.js';

export const PAPER = 0xFFF1D6, INKC = 0x1b1b2f;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function puff(color, size, o = {}) {      // a soft, normally blended cloud sprite (smoke, spray, steam)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, fog: o.fog ?? true, opacity: o.a ?? 0.6 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}

// ---------- the sea: a grid that follows the camera; heights come from world coordinates, so the swell stays put when the grid moves
export const ORK = 1000;                           // z of the far shore (Orkney), far across the open sea
export const SEA = { amp: 1, big: 0, detail: 1 };   // the swell of the current shot: chop, the long ocean swell (metres), and how much of the short chop the grid can carry
const WV = [[0.5, 0.42, 0.043, 0.55, 0.0, 0], [0.3, -0.3, 0.071, 0.8, 1.7, 0], [0.17, 0.9, 0.13, 1.25, 4.1, 1], [0.1, -0.75, 0.27, 1.9, 2.3, 1]];   // amp, dir x, cycles per metre, speed, phase, short
let RAW = 0;                                       // the last raw wave value, -1 to 1, for colouring
export function seaH(x, z, t) {
  let h = 0, sum = 0; for (const [a, dx, k, w, ph, sh] of WV) { const dz = Math.sqrt(1 - dx * dx), aa = a * (sh ? SEA.detail : 1); h += aa * Math.sin(6.2832 * k * (x * dx + z * dz) - w * t + ph); sum += aa; }
  const shore = sstep(-1, 16, z) * (1 - sstep(ORK - 24, ORK - 3, z));        // the swell dies at both shores
  const bf = sstep(14, 70, z) * (1 - sstep(ORK - 60, ORK - 12, z)), bs = Math.sin(6.2832 * (z / 88 + x / 420) - 0.62 * t + 0.4);
  RAW = clamp(0.5 + 0.5 * (h / (sum + 1e-6)) * (1 - 0.55 * bf * Math.min(1, SEA.big / 2)) + 0.3 * bs * bf * Math.min(1, SEA.big / 2));
  return h * SEA.amp * (0.12 + 0.88 * shore) + SEA.big * bf * bs;
}
export function makeSea(scene) {
  const N = 128, M = N + 1, NV = N * N * 6, geo = new THREE.BufferGeometry();
  const P = new Float32Array(NV * 3), Cc = new Float32Array(NV * 3), idx = new Uint32Array(NV); let q = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
  const m = new THREE.Mesh(geo, toon(0xffffff, { vertexColors: true })); m.receiveShadow = false; m.castShadow = false; m.frustumCulled = false; scene.add(m);
  const far = mesh(new THREE.PlaneGeometry(14000, 14000), flat(0x33606A), { r: [-Math.PI / 2, 0, 0], p: [0, -0.6, 0], cast: false, recv: false, to: scene });
  const base = new THREE.Color(), crest = new THREE.Color(), deep = new THREE.Color(), tmp = new THREE.Color();
  const G = new Float32Array(M * M * 3), GC = new Float32Array(M * M * 3);
  return {
    mesh: m, far,
    // cx, cz: the centre of the grid, S: its width in metres; colours as hex. The swell comes from SEA.
    set(t, cx, cz, S, cBase, cCrest, cDeep) {
      const amp = SEA.amp + SEA.big; base.set(cBase); crest.set(cCrest); deep.set(cDeep); far.material.color.set(cBase).lerp(deep, 0.35); far.position.set(cx, -0.5 - 1.1 * amp, cz);
      const st = S / N, ox = Math.round(cx / st) * st, oz = Math.round(cz / st) * st; let n = 0;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++, n++) {
        const x = ox + (i / N - 0.5) * S, z = oz + (j / N - 0.5) * S, h = seaH(x, z, t); G[n * 3] = x; G[n * 3 + 1] = h; G[n * 3 + 2] = z;
        const k = RAW; tmp.copy(deep).lerp(base, sstep(0.1, 0.58, k)).lerp(crest, sstep(0.76, 0.96, k));
        GC[n * 3] = tmp.r; GC[n * 3 + 1] = tmp.g; GC[n * 3 + 2] = tmp.b;
      }
      for (let v = 0; v < NV; v++) { const g3 = idx[v] * 3, v3 = v * 3; P[v3] = G[g3]; P[v3 + 1] = G[g3 + 1]; P[v3 + 2] = G[g3 + 2]; Cc[v3] = GC[g3]; Cc[v3 + 1] = GC[g3 + 1]; Cc[v3 + 2] = GC[g3 + 2]; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    }
  };
}

// ---------- the land: a bay with a rock landing, a grass slope with the village street, a steep hill, two cliff arms. And the far flat shore.
export const STREET = { z: -27, y: 5.2 };
function hn(x, z) { return Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.29 + 1.3) * 0.5; }
export function landH(x, z) {
  if (z > ORK - 30) {                             // the far shore: a low beach and a low green land behind it
    const b = sstep(ORK - 4, ORK + 14, z) * 1.6 + sstep(ORK + 20, ORK + 90, z) * 9 + 0.12 * hn(x * 2, z * 2) * sstep(ORK + 8, ORK + 30, z);
    return -2.2 + sstep(ORK - 12, ORK - 1, z) * 2.3 + b;
  }
  const ax = Math.abs(x), bed = -6 + sstep(4.5, 0.2, z) * 6.9;
  let y = bed;                                     // the sea bed rises to the rock landing (top near 0.9)
  y += sstep(-5, -9, z) * 0.6 + sstep(-8, -30, z) * 3.8;                               // the grass slope up to the street
  y += sstep(-36, -150, z) * (92 - 30 * sstep(0, 95, Math.abs(x + 14))) + 9 * Math.abs(hn(x * 0.33, z * 0.37)) * sstep(-48, -95, z);   // the hill behind, with crags
  // two headlands of dark rock flank the landing cove
  const head = sstep(13.5, 21, ax) * (1 - 0.5 * sstep(46, 70, ax)) * sstep(-17, -7, z) * (1 - sstep(14, 34, z)) * (31 + 9 * hn(x * 0.5, z * 0.5) + 9 * Math.abs(hn(x * 1.1 + 3, z * 0.9)));
  const arm = sstep(52, 74, ax) * (1 - sstep(34, 62, z)) * (58 + 26 * sstep(-20, -120, z) + 9 * hn(x * 0.6, z * 0.6));   // the far cliff arms of the bay
  if (z > 0.2 && ax < 13.5) return Math.min(y, bed);
  return Math.max(y, head - 2.2, arm - 4) + 0.16 * hn(x * 1.7, z * 1.9) * sstep(-3, -9, z);
}
export function makeLand(scene) {
  const g = new THREE.Group(); scene.add(g);
  const mk = (x0, x1, z0, z1, nx, nz) => {
    const geo = new THREE.PlaneGeometry(1, 1, nx, nz); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3); const c = new THREE.Color();
    for (let n = 0; n < pos.count; n++) {
      const x = lerp(x0, x1, pos.getX(n) + 0.5), z = lerp(z0, z1, pos.getZ(n) + 0.5), y = landH(x, z); pos.setXYZ(n, x, y, z);
      const e = 1.5, slope = Math.hypot(landH(x + e, z) - landH(x - e, z), landH(x, z + e) - landH(x, z - e)) / (2 * e);
      if (z > ORK - 40) c.set(y < 1.2 ? 0xC9B98E : 0x7C8A5A).lerp(new THREE.Color(0x5E6B4E), sstep(2, 9, y));
      else { c.set(0x7A8752).lerp(new THREE.Color(0x9A935C), 0.5 + 0.5 * hn(x * 0.4, z * 0.4)); if (y < 1.6 && z > -9) c.set(0x3A3C40); c.lerp(new THREE.Color(0x33353A), sstep(1.05, 1.9, slope)); c.lerp(new THREE.Color(0x5A6450), sstep(45, 95, y) * 0.45); if (z > -18 && Math.abs(x) > 13) c.lerp(new THREE.Color(0x26282C), 0.75); }
      col[n * 3] = c.r; col[n * 3 + 1] = c.g; col[n * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const fg = geo.toNonIndexed(); fg.computeVertexNormals();
    const m = new THREE.Mesh(fg, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = false; g.add(m); return m;
  };
  g.near = mk(-50, 50, -44, 36, 120, 96);          // fine: the landing, the headlands, the slope, the street
  g.isle = mk(-190, 190, -240, 70, 120, 100);      // coarse: the hill and the cliff arms
  g.isle.position.y = -0.6;
  g.far = mk(-150, 150, ORK - 30, ORK + 110, 60, 50);
  return g;
}
// slabs of dark rock on the landing, so the edge reads as stone and not as a ramp
export function makeRocks(scene) {
  const r = rnd(41), g = new THREE.Group(); scene.add(g); const m = [toon(0x34363B), toon(0x2B2D32), toon(0x41444A)];
  for (let i = 0; i < 46; i++) { const x = -12.5 + r() * 25, z = -5.8 + r() * 5.6, w = 1.2 + r() * 2.6, d = 0.9 + r() * 1.5, h = 0.3 + r() * 0.7; box(w, h, d, m[i % 3], { p: [x, landH(x, z) + h * 0.3, z], r: [(r() - 0.5) * 0.12, r() * 3, (r() - 0.5) * 0.12], to: g }); }
  return g;
}
// a low stone house of the street: thick walls, a dark rounded roof held down with ropes, one door, one small window
export function cottage(to, x, z, rot = 0, seed = 1) {
  const g = new THREE.Group(), r = rnd(seed * 17 + 3); const w = 7.2, d = 3.6, h = 1.9;
  const wall = toon(0x8E8A80); box(w, h, d, wall, { p: [0, h / 2, 0], to: g });
  for (let i = 0; i < 16; i++) box(0.5 + r() * 0.5, 0.26 + r() * 0.2, 0.08, toon([0x77736B, 0x9D998F, 0x6A675F][i % 3]), { p: [-w / 2 + 0.5 + r() * (w - 1), 0.25 + r() * (h - 0.5), d / 2 + 0.02], to: g, cast: false });
  const rg = new THREE.CylinderGeometry(d * 0.56, d * 0.56, w * 1.04, 14, 1, false); rg.rotateZ(Math.PI / 2);
  const roof = mesh(rg, toon(0x4A4238), { to: g }); roof.scale.y = 0.62; roof.position.y = h;
  g.door = box(0.95, 1.5, 0.1, toon(0x5A3E28), { p: [-0.6, 0.75, d / 2 + 0.05], to: g }); box(0.7, 0.6, 0.1, toon(0x20242C), { p: [1.9, 1.15, d / 2 + 0.05], to: g });
  g.win = glow(0xFFC56A, 1.3, { p: [1.9, 1.15, d / 2 + 0.12], to: g, a: 0 });
  cyl(0.28, 0.34, 0.5, toon(0x6A675F), { p: [w / 2 - 0.9, h + d * 0.56 * 0.62 + 0.05, 0], to: g }, 8);
  g.smoke = [0, 1, 2].map(i => puff(0xC9CED2, 1.2, { to: g, a: 0.35 })); g.sx = w / 2 - 0.9; g.sy = h + d * 0.56 * 0.62 + 0.4;
  g.position.set(x, landH(x, z) - 0.05, z); g.rotation.y = rot; to.add(g); return g;
}
export function smoke(c, t, wind = 1) { c.smoke.forEach((s, i) => { const p = ((t * 0.22 + i / 3 + c.position.x * 0.07) % 1); s.position.set(c.sx + wind * p * 2.6, c.sy + p * 2.4, 0); s.scale.setScalar(0.8 + 2.2 * p); s.material.opacity = 0.4 * (1 - p); }); }

// ---------- the lifebuoy from the wreck: a ring, a bottle lashed across it, a stick mast and a rag of sail. s = 1 is life size (about 0.75 m across)
export function lifebuoy(s = 1) {
  const g = new THREE.Group(), R = 0.3 * s, r = 0.085 * s;
  const tex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#F4EFE2'; c.fillRect(0, 0, w, h); c.fillStyle = '#C8473A'; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 6, 0, 20, h); c.fillStyle = 'rgba(27,27,47,0.5)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 4, 0, 2, h); c.fillRect(i * 64 + 26, 0, 2, h); } });
  tex.wrapS = THREE.RepeatWrapping;
  const ring = mesh(new THREE.TorusGeometry(R, r, 10, 30), toon(0xffffff, { map: tex }), { r: [-Math.PI / 2, 0, 0], to: g });
  const bottle = new THREE.Group(); g.add(bottle); g.bottle = bottle;
  cyl(0.055 * s, 0.055 * s, 0.3 * s, toon(0x3F7F5A, { transparent: true, opacity: 0.85, emissive: 0x16402A }), { r: [0, 0, Math.PI / 2], to: bottle }, 12);
  cyl(0.024 * s, 0.05 * s, 0.1 * s, toon(0x3F7F5A, { transparent: true, opacity: 0.85, emissive: 0x16402A }), { p: [0.2 * s, 0, 0], r: [0, 0, -Math.PI / 2], to: bottle }, 10);
  cyl(0.026 * s, 0.026 * s, 0.05 * s, toon(0xC9905E), { p: [0.27 * s, 0, 0], r: [0, 0, Math.PI / 2], to: bottle }, 8);
  g.note = cyl(0.036 * s, 0.036 * s, 0.2 * s, toon(0xFFF1D6, { emissive: 0x554a36 }), { p: [-0.01 * s, 0, 0], r: [0, 0, Math.PI / 2], to: bottle }, 10);
  [-0.11, 0.11].forEach(x => mesh(new THREE.TorusGeometry(0.062 * s, 0.012 * s, 6, 12), toon(0xC9B26A), { p: [x * s, 0, 0], r: [0, Math.PI / 2, 0], to: bottle }));
  bottle.position.set(0, r * 0.9, 0.02 * s);
  g.mast = cyl(0.014 * s, 0.018 * s, 0.62 * s, toon(0x8A5E36), { p: [0, 0.31 * s + r, -R * 0.2], to: g }, 6);
  const sg = new THREE.PlaneGeometry(0.34 * s, 0.4 * s, 4, 4); const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.06 * s * Math.sin((sp.getY(i) / (0.4 * s) + 0.5) * Math.PI));
  g.sail = mesh(sg, toon(0xF4EDDC, { side: THREE.DoubleSide, emissive: 0x6A6558 }), { p: [0.17 * s, 0.36 * s + r, -R * 0.2], to: g }); sg.computeVertexNormals();
  g.glint = glow(0xEFFFF6, 0.22 * s, { p: [0.12 * s, r * 2.0, 0.06 * s], to: g, a: 0.0 }); g.rotation.order = 'YXZ';
  return g;
}
// float an object on the sea at x, z: height and tilt from the swell
export function floatOn(o, x, z, t, yaw = 0, lift = 0) {
  const h = seaH(x, z, t), e = 0.6, sx = (seaH(x + e, z, t) - seaH(x - e, z, t)) / (2 * e), sz = (seaH(x, z + e, t) - seaH(x, z - e, t)) / (2 * e);
  o.position.set(x, h + lift, z); o.rotation.set(Math.atan(sz) * 0.8 * Math.cos(yaw) + Math.atan(sx) * 0.8 * Math.sin(yaw), yaw, -Math.atan(sx) * 0.8 * Math.cos(yaw) + Math.atan(sz) * 0.8 * Math.sin(yaw));
}
// an open rowing boat (the islanders' boat, a ship's boat). Bow toward +x. L in metres.
export function rowboat(L = 6, hull = 0x6B4A2E) {
  const g = new THREE.Group(), w = L * 0.26, m = toon(hull), mi = toon(0x8A6A48);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -w / 2); sh.lineTo(L * 0.2, -w / 2); sh.quadraticCurveTo(L * 0.42, -w * 0.4, L / 2, 0); sh.quadraticCurveTo(L * 0.42, w * 0.4, L * 0.2, w / 2); sh.lineTo(-L / 2, w / 2); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: L * 0.1, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, m, { p: [0, -L * 0.03, 0], to: g });
  const ig = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); ig.rotateX(-Math.PI / 2); mesh(ig, mi, { p: [0, L * 0.071, 0], s: [0.93, 1, 0.84], to: g });
  [-0.28, 0, 0.24].forEach(k => box(0.22, 0.06, w * 0.9, toon(0xC9A66A), { p: [k * L, L * 0.09, 0], to: g }));
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); rg.rotateX(-Math.PI / 2); const rim = mesh(rg, toon(0x3F2A18), { p: [0, L * 0.066 - 0.1, 0], s: [1.02, 1, 1.07], to: g }); rim.renderOrder = -1;
  [-1, 1].forEach(sd => box(L * 0.5, 0.05, 0.09, toon(0xD9C7A0), { p: [-L * 0.05, L * 0.1, sd * w * 0.62], r: [0, sd * 0.25, sd * 0.12], to: g }));
  return g;
}
// broken ribs of the ship's boat on the rocks
export function wreck(to, x, z) { const g = new THREE.Group(), m = toon(0xE9E4D8), r = rnd(9); for (let i = 0; i < 7; i++) { const b = box(0.12, 1.0 + r() * 0.9, 0.16, m, { p: [i * 0.42 - 1.3, 0.5, (r() - 0.5) * 0.3], r: [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.7], to: g }); b.material = i % 3 ? m : toon(0xB9B2A2); } box(3.0, 0.14, 0.2, toon(0xCFC8B8), { p: [0, 0.12, 0], r: [0, 0.1, 0.03], to: g }); box(1.6, 0.1, 0.5, toon(0xE9E4D8), { p: [1.9, 0.2, 0.5], r: [0.1, 0.6, 0.2], to: g }); g.position.set(x, landH(x, z) + 0.25, z); to.add(g); return g; }
// a small grey steamer, schematic: hull, deckhouse, one funnel, two masts. Bow toward +x. About 46 m long at s = 1.
export function steamer(s = 1) {
  const g = new THREE.Group(), L = 46 * s, B = 7 * s, H = 4.2 * s, hm = toon(0x2B2F36);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -B / 2); sh.lineTo(L * 0.3, -B / 2); sh.quadraticCurveTo(L * 0.45, -B * 0.36, L / 2, 0); sh.quadraticCurveTo(L * 0.45, B * 0.36, L * 0.3, B / 2); sh.lineTo(-L / 2, B / 2); sh.quadraticCurveTo(-L * 0.54, 0, -L / 2, -B / 2);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, hm, { p: [0, -H * 0.35, 0], to: g });
  const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.12 * s, bevelEnabled: false }); dg.rotateX(-Math.PI / 2); mesh(dg, toon(0xC9B48A), { p: [0, H * 0.65, 0], s: [0.985, 1, 0.94], to: g });
  const st = new THREE.ExtrudeGeometry(sh, { depth: 0.5 * s, bevelEnabled: false }); st.rotateX(-Math.PI / 2); mesh(st, toon(0xECE7DA), { p: [0, H * 0.33, 0], s: [1.004, 1, 1.02], to: g });
  box(9 * s, 2.3 * s, 3.6 * s, toon(0xECE7DA), { p: [-1 * s, H * 0.65 + 1.15 * s, 0], to: g }); box(9.6 * s, 0.2 * s, 4.2 * s, toon(0x8A5E36), { p: [-1 * s, H * 0.65 + 2.4 * s, 0], to: g });
  g.funnel = cyl(1.0 * s, 1.1 * s, 5.4 * s, toon(0xD9B45A), { p: [-2 * s, H * 0.65 + 4.8 * s, 0], to: g }, 14); cyl(1.06 * s, 1.06 * s, 0.9 * s, toon(0x1b1b2f), { p: [-2 * s, H * 0.65 + 7.1 * s, 0], to: g }, 14);
  [[11, 13], [-13, 11]].forEach(([x, h]) => { cyl(0.16 * s, 0.22 * s, h * s, toon(0x8A5E36), { p: [x * s, H * 0.65 + h * s / 2, 0], to: g }, 6); box(0.12 * s, 0.12 * s, 5 * s, toon(0x8A5E36), { p: [x * s, H * 0.65 + h * s * 0.72, 0], to: g }); });
  g.flag = box(1.6 * s, 1.0 * s, 0.05 * s, toon(0xF4EFE2), { p: [-L / 2 + 1.2 * s, H * 0.65 + 3.4 * s, 0], to: g });
  g.smoke = Array.from({ length: 7 }, () => puff(0x4A4D55, 3 * s, { to: g, a: 0.5 })); g.steam = Array.from({ length: 5 }, () => puff(0xFFFFFF, 2 * s, { to: g, a: 0 }));
  g.top = H * 0.65 + 7.6 * s; g.S = s; return g;
}
export function shipSmoke(g, t, whistle = 0) {
  const s = g.S; g.smoke.forEach((p, i) => { const u = (t * 0.16 + i / 7) % 1; p.position.set(-2 * s - u * 16 * s, g.top + u * 7 * s, u * 3 * s); p.scale.setScalar((2.4 + 7 * u) * s); p.material.opacity = 0.55 * (1 - u); });
  g.steam.forEach((p, i) => { const u = (t * 1.3 + i / 5) % 1; p.position.set(-0.4 * s + u * 2 * s, g.top - 1.6 * s + u * 5 * s, 0.2 * s); p.scale.setScalar((0.8 + 3.4 * u) * s); p.material.opacity = whistle * 0.95 * (1 - u); });
}
// a signal fire on the hilltop: three additive sprites and a glow
export function beacon(scene, x, y, z, s = 1) {
  const a = glow(0xFF5A1A, 9 * s, { to: scene }), b = glow(0xFFA83A, 5 * s, { to: scene }), c = glow(0xFFF0B0, 2.4 * s, { to: scene }), halo = glow(0xFF6A2A, 40 * s, { to: scene, a: 0.25 });
  return { set(t, k) { [a, b, c, halo].forEach(m => { m.visible = k > 0.01; }); const f = 0.8 + 0.2 * Math.sin(t * 11) + 0.1 * Math.sin(t * 23); a.position.set(x, y + 3 * s * f, z); a.scale.set(7 * s, 11 * s * f, 1); a.material.opacity = k; b.position.set(x, y + 2.2 * s * f, z); b.scale.set(4 * s, 7 * s * f, 1); b.material.opacity = k; c.position.set(x, y + 1.3 * s, z); c.material.opacity = k; halo.position.set(x, y + 3 * s, z); halo.material.opacity = 0.22 * k * f; } };
}
// surf: spray sprites that rise and fall along a line
export function makeSurf(scene, n = 44) {
  const it = Array.from({ length: n }, (_, i) => ({ s: puff(0xFFFFFF, 2, { to: scene, a: 0, fog: false }), i }));
  return { set(t, k, x0 = -22, x1 = 22, z = 1.4, hmax = 2.2, y0 = 0.2) { it.forEach(({ s, i }) => { const cyc = 2.1 + (i % 5) * 0.31, p = ((t + i * 0.47) % cyc) / cyc, up = Math.sin(Math.PI * Math.min(1, p * 1.2)); s.visible = k > 0.01 && p < 0.86; s.position.set(lerp(x0, x1, ((i * 0.618) % 1)), y0 + hmax * up * (0.5 + 0.5 * ((i * 7) % 5) / 4), z + ((i * 13) % 7) * 0.25 - 0.8); s.scale.set(0.6 + 0.9 * p, 0.5 + hmax * 0.9 * up, 1); s.material.opacity = Math.min(1, 0.95 * k) * (1 - p / 0.86) ** 0.5; }); }, hide() { it.forEach(({ s }) => { s.visible = false; }); } };
}
// a hand-mill (quern): two stone discs, the upper one turns by a peg. And a grain sack with a word on it.
export function quern(s = 1) { const g = new THREE.Group(); cyl(0.42 * s, 0.46 * s, 0.16 * s, toon(0x77736B), { p: [0, 0.08 * s, 0], to: g }, 18); g.top = new THREE.Group(); g.add(g.top); cyl(0.4 * s, 0.4 * s, 0.14 * s, toon(0x9D998F), { p: [0, 0.23 * s, 0], to: g.top }, 18); cyl(0.07 * s, 0.07 * s, 0.05 * s, toon(0x3A3C40), { p: [0, 0.31 * s, 0], to: g.top }, 8); cyl(0.028 * s, 0.028 * s, 0.34 * s, toon(0x8A5E36), { p: [0.3 * s, 0.44 * s, 0], to: g.top }, 6); g.meal = cyl(0.62 * s, 0.66 * s, 0.03 * s, toon(0xF1E3BE), { p: [0, 0.015 * s, 0], to: g }, 18); return g; }
export function sack(word, s = 1, col = '#C9B48A') {
  const g = new THREE.Group(); const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,70,40,0.35)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(0, i * 10); c.lineTo(w, i * 10 + 4); c.stroke(); } c.fillStyle = '#3a2a20'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = 64; while (c.measureText(word).width > 220 && fs > 30) { fs -= 4; c.font = `900 ${fs}px Inter`; } c.fillText(word, w / 2, h / 2); });
  g.body = mesh(new THREE.SphereGeometry(0.34 * s, 14, 10), toon(0xffffff, { map: t }), { p: [0, 0.36 * s, 0], s: [1, 1.15, 0.8], r: [0, -Math.PI / 2, 0], to: g }); g.tie = cone(0.12 * s, 0.2 * s, toon(0xB39B6E), { p: [0, 0.8 * s, 0], to: g }, 8); g.S = s; return g;
}
export function crate(word, s = 1) {
  const t = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#B98A5A'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6B4A2E'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.beginPath(); c.moveTo(0, h / 3); c.lineTo(w, h / 3); c.moveTo(0, 2 * h / 3); c.lineTo(w, 2 * h / 3); c.lineWidth = 3; c.stroke(); c.fillStyle = '#2a1c12'; c.font = '900 50px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, w / 2, h / 2 + 2); });
  const g = new THREE.Group(), side = toon(0xA97C4E); mesh(new THREE.BoxGeometry(0.9 * s, 0.66 * s, 0.6 * s), [side, side, side, side, toon(0xffffff, { map: t }), side], { p: [0, 0.33 * s, 0], to: g }); return g;
}
export function tag(word, w = 0.9) {
  const t = canvasTex(320, 96, (c, cw, ch) => { c.fillStyle = '#FFF1D6'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#1b1b2f'; c.lineWidth = 8; c.strokeRect(4, 4, cw - 8, ch - 8); c.fillStyle = '#1b1b2f'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, cw / 2, ch / 2 + 3); });
  return mesh(new THREE.PlaneGeometry(w, w * 0.3), new THREE.MeshBasicMaterial({ map: t }), { cast: false });
}
// ---------- a ship's side seen from the water: the hull, the white band, the rail, a rope ladder
export function shipSide(scene) {
  const g = new THREE.Group(); scene.add(g); const DK = 5.2; g.DK = DK;
  box(60, 7.2, 2, toon(0x2B2F36), { p: [0, DK - 3.6, -1], to: g }); box(60, 0.55, 2.06, toon(0xECE7DA), { p: [0, DK - 0.9, -1], to: g }); box(60, 0.22, 2.3, toon(0x8A5E36), { p: [0, DK - 0.02, -1], to: g });
  for (let i = -16; i <= 16; i++) cyl(0.045, 0.045, 1.0, toon(0xC9B48A), { p: [i * 0.9, DK + 0.5, -0.15], to: g }, 6); box(60, 0.09, 0.09, toon(0xC9B48A), { p: [0, DK + 1.0, -0.15], to: g }); box(60, 0.06, 0.06, toon(0xC9B48A), { p: [0, DK + 0.55, -0.15], to: g });
  for (let i = -6; i <= 6; i++) cyl(0.2, 0.2, 0.08, toon(0x12151B), { p: [i * 3.4 + 1.2, DK - 2.2, 0.02], r: [Math.PI / 2, 0, 0], to: g }, 12);
  const lad = new THREE.Group(); g.add(lad); [-0.32, 0.32].forEach(x => cyl(0.035, 0.035, DK + 0.4, toon(0xC9B26A), { p: [x, (DK + 0.4) / 2 - 0.2, 0.12], to: lad }, 6)); for (let i = 0; i < 11; i++) box(0.7, 0.07, 0.1, toon(0x8A5E36), { p: [0, 0.3 + i * 0.47, 0.14], to: lad }); g.ladder = lad;
  box(14, 3.0, 5, toon(0xECE7DA), { p: [9, DK + 1.5, -5.5], to: g }); cyl(1.3, 1.4, 9, toon(0xD9B45A), { p: [-6.5, DK + 4.5, -5], to: g }, 14); cyl(1.36, 1.36, 1.4, toon(0x1b1b2f), { p: [-6.5, DK + 9, -5], to: g }, 14);
  g.rope = cyl(0.03, 0.03, 1, toon(0xC9B26A), { to: g }, 5);
  return g;
}

// ---------- the paper map of Britain (Natural Earth outlines, public domain), drawn on a canvas that the film repaints
export const MAPB = { lon0: -11.6, lon1: 3.2, lat0: 49.4, lat1: 61.2, k: Math.cos(55.5 * Math.PI / 180) };
export const PLACES = { kilda: [-8.57, 57.81], birsay: [-3.32, 59.13], stromness: [-3.3, 58.96], london: [-0.13, 51.5], glasgow: [-4.25, 55.86], poolewe: [-5.6, 57.76] };
export function makeMap(scene, rings) {
  const CW = 1024, CH = Math.round(CW * (MAPB.lat1 - MAPB.lat0) / ((MAPB.lon1 - MAPB.lon0) * MAPB.k));
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const PW = 10, PH = PW * CH / CW;
  const paper = mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.06, 0], cast: false, to: scene });
  box(PW + 0.5, 0.1, PH + 0.5, toon(0xE9DCC0), { p: [0, 0, 0], to: scene });
  mesh(new THREE.PlaneGeometry(60, 60), toon(0x2A7F88), { r: [-Math.PI / 2, 0, 0], p: [0, -0.06, 0], cast: false, to: scene });
  const XY = (lon, lat) => [(lon - MAPB.lon0) / (MAPB.lon1 - MAPB.lon0) * CW, (MAPB.lat1 - lat) / (MAPB.lat1 - MAPB.lat0) * CH];
  const W3 = (lon, lat, y = 0.1) => { const [x, yy] = XY(lon, lat); return V((x / CW - 0.5) * PW, y, (yy / CH - 0.5) * PH); };
  const base = document.createElement('canvas'); base.width = CW; base.height = CH; const b = base.getContext('2d');
  b.fillStyle = '#BFE0DC'; b.fillRect(0, 0, CW, CH); const r = rnd(5); b.strokeStyle = 'rgba(42,127,136,0.16)'; b.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = r() * CW, y = r() * CH; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + 12, y - 7, x + 24, y); b.stroke(); }
  rings.forEach(ring => { b.beginPath(); ring.forEach(([lo, la], i) => { const [x, y] = XY(lo, la); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.closePath(); b.fillStyle = '#F3E7CF'; b.fill(); b.lineJoin = 'round'; b.strokeStyle = '#1b1b2f'; b.lineWidth = 3; b.stroke(); });
  b.strokeStyle = '#DCC8A5'; b.lineWidth = 8; b.strokeRect(10, 10, CW - 20, CH - 20);
  return { c, g, tex, base, CW, CH, PW, PH, XY, W3, paper };
}
