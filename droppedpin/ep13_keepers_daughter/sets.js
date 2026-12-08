// Odd Postcards episode 13, the keeper's daughter (Lime Rock Light, Newport, Rhode Island, 29 March 1869): sets.
// THE HARBOUR (one world): the rescue spot at the origin, Lime Rock with the keeper's house and its lamp tower to the LEFT (-x, -z),
// Fort Adams far to the RIGHT across the water (+x, far -z), the town of Newport far behind (-z). Cameras look roughly toward -z,
// so the rock stays on the left of the screen and the fort on the right. One unit is about 1 m. Schematic: not a survey.
// Also here: a hollow skiff with oars (bow toward local -z), the swamped boat, the quay of Newport (its own scene, far away),
// and the lighthouse parlour (its own scene). The sea is ep06's faceted grid that follows the camera, with whitecaps.
import { THREE, GM, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, glowTex, V, rnd, lerp, clamp } from './core.js';

export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function puff(color, size, o = {}) {      // a soft, normally blended cloud sprite (spray, cloud, breath)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, fog: o.fog ?? true, opacity: o.a ?? 0.6 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}

// ---------- the sea
export const SEA = { amp: 1, big: 0, detail: 1, white: 1 };   // chop (m), long swell (m), share of the short chop, whitecaps
const WV = [[0.42, 0.42, 0.05, 0.75, 0.0, 0], [0.28, -0.3, 0.085, 1.0, 1.7, 0], [0.15, 0.9, 0.16, 1.55, 4.1, 1], [0.09, -0.75, 0.3, 2.2, 2.3, 1]];
let RAW = 0, WHITE = 0;
export function seaH(x, z, t) {
  let h = 0, sum = 0; for (const [a, dx, k, w, ph, sh] of WV) { const dz = Math.sqrt(1 - dx * dx), aa = a * (sh ? SEA.detail : 1); h += aa * Math.sin(6.2832 * k * (x * dx + z * dz) - w * t + ph); sum += aa; }
  const bs = Math.sin(6.2832 * (z / 46 + x / 300) - 0.9 * t + 0.4);
  RAW = clamp(0.5 + 0.5 * (h / (sum + 1e-6)) * (1 - 0.4 * Math.min(1, SEA.big)) + 0.3 * bs * Math.min(1, SEA.big));
  const n = Math.sin(x * 0.61 + z * 0.23 + t * 0.9) * Math.sin(z * 0.47 - x * 0.19 - t * 0.6) + 0.5 * Math.sin(x * 1.7 - z * 1.3 + t * 2.1);
  WHITE = SEA.white * sstep(0.62, 0.86, RAW) * sstep(0.15, 0.75, n);
  return h * SEA.amp + SEA.big * bs;
}
// the far water beyond the grid: teal with short white streaks, so a wide view still shows a white-capped harbour
const farT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const r = rnd(77); for (let i = 0; i < 170; i++) { const x = r() * w, y = r() * h, L = 8 + r() * 22; g.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.12})`; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 3, x + L, y); g.stroke(); } });
farT.wrapS = farT.wrapT = THREE.RepeatWrapping; farT.repeat.set(220, 220);
export function makeSea(scene) {
  const N = 128, M = N + 1, NV = N * N * 6, geo = new THREE.BufferGeometry();
  const P = new Float32Array(NV * 3), Cc = new Float32Array(NV * 3), idx = new Uint32Array(NV); let q = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
  const m = new THREE.Mesh(geo, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m);
  // the far plane: white streaks on teal (the texture is white with dark marks; the colour multiplies, so marks are darker: invert by a second layer)
  const farM = new THREE.MeshBasicMaterial({ color: 0x33606A }); const far = mesh(new THREE.PlaneGeometry(14000, 14000), farM, { r: [-Math.PI / 2, 0, 0], p: [0, -0.6, 0], cast: false, recv: false, to: scene });
  const capM = new THREE.MeshBasicMaterial({ color: 0xffffff, alphaMap: farT, transparent: true, opacity: 0.0, depthWrite: false }); const caps = mesh(new THREE.PlaneGeometry(14000, 14000), capM, { r: [-Math.PI / 2, 0, 0], p: [0, -0.55, 0], cast: false, recv: false, to: scene });
  farT.offset.set(0, 0);
  const base = new THREE.Color(), crest = new THREE.Color(), deep = new THREE.Color(), tmp = new THREE.Color(), foam = new THREE.Color(0xF6FAF8);
  const G = new Float32Array(M * M * 3), GC = new Float32Array(M * M * 3);
  return {
    mesh: m, far, caps,
    // cx, cz: the centre of the grid, S: its width in metres; colours as hex; capA: whitecap streaks on the far plane (0..1)
    // o.pw > 1 makes the grid finer near its centre and coarser at its edges; o.holes: [{b: boat group, L, half}] keeps the water out of open hulls
    set(t, cx, cz, S, cBase, cCrest, cDeep, capA = 0.5, o = {}) {
      const amp = SEA.amp + SEA.big; base.set(cBase); crest.set(cCrest); deep.set(cDeep); farM.color.set(cBase).lerp(deep, 0.3); far.position.set(cx, -0.5 - 1.1 * amp, cz);
      caps.position.set(cx, -0.45 - 1.1 * amp, cz); capM.opacity = capA * SEA.white; farT.offset.set(t * 0.002, t * 0.004);
      const st = S / N, pw = o.pw ?? 1, ox = pw === 1 ? Math.round(cx / st) * st : cx, oz = pw === 1 ? Math.round(cz / st) * st : cz; let n = 0;
      const holes = (o.holes ?? []).filter(hb => hb.b.visible).map(hb => ({ x: hb.b.position.x, z: hb.b.position.z, y: hb.b.position.y, c: Math.cos(hb.b.rotation.y), s: Math.sin(hb.b.rotation.y), L: hb.b.L, half: hb.b.half }));
      const map = (u) => (pw === 1 ? u : Math.sign(u) * Math.pow(Math.abs(u), pw)) * S / 2;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++, n++) {
        const x = ox + map(i / N * 2 - 1), z = oz + map(j / N * 2 - 1); let h = seaH(x, z, t);
        for (const hb of holes) { const dx = x - hb.x, dz = z - hb.z, lx = dx * hb.c - dz * hb.s, lz = dx * hb.s + dz * hb.c; if (Math.abs(lz) < hb.L / 2 + 0.15) { const sl = clamp((hb.L / 2 - lz) / hb.L, 0, 0.995); if (Math.abs(lx) < hb.half(sl) + 0.12) h = Math.min(h, hb.y - 0.55); } }
        G[n * 3] = x; G[n * 3 + 1] = h; G[n * 3 + 2] = z;
        tmp.copy(deep).lerp(base, sstep(0.1, 0.58, RAW)).lerp(crest, 0.6 * sstep(0.74, 0.96, RAW)).lerp(foam, 0.92 * WHITE);
        GC[n * 3] = tmp.r; GC[n * 3 + 1] = tmp.g; GC[n * 3 + 2] = tmp.b;
      }
      for (let v = 0; v < NV; v++) { const g3 = idx[v] * 3, v3 = v * 3; P[v3] = G[g3]; P[v3 + 1] = G[g3 + 1]; P[v3 + 2] = G[g3 + 2]; Cc[v3] = GC[g3]; Cc[v3 + 1] = GC[g3 + 1]; Cc[v3 + 2] = GC[g3 + 2]; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    }
  };
}
// float an object on the sea: height and tilt from the swell (yaw 0: bow toward -z)
export function floatOn(o, x, z, t, yaw = 0, lift = 0, k = 0.8) {
  const h = seaH(x, z, t), e = 0.9, sx = (seaH(x + e, z, t) - seaH(x - e, z, t)) / (2 * e), sz = (seaH(x, z + e, t) - seaH(x, z - e, t)) / (2 * e);
  o.position.set(x, h + lift, z); o.rotation.order = 'YXZ';
  const c = Math.cos(yaw), s = Math.sin(yaw), fwd = -(sz * c + sx * s), side = sx * c - sz * s;   // slope along the bow and across
  o.rotation.set(-Math.atan(fwd) * k, yaw, -Math.atan(side) * k);
}

// ---------- a hollow skiff. Bow toward local -z, stern (a transom) toward +z, waterline at y = 0. o: L, B, paint, stripe, wood.
export function skiff(o = {}) {
  const L = o.L ?? 4.6, B = o.B ?? 1.36, g = new THREE.Group(), NS = 30, NU = 22;
  const half = (s) => B / 2 * (s < 0.45 ? lerp(0.74, 1, Math.sin(s / 0.45 * Math.PI / 2)) : Math.pow(Math.cos((s - 0.45) / 0.55 * Math.PI / 2), 0.75));
  const sheer = (s) => 0.44 + 0.16 * Math.pow(s, 2.6) + 0.05 * Math.pow(1 - s, 2);
  const keel = (s) => -0.16 + 0.2 * sstep(0.72, 1.0, s) + 0.04 * sstep(0.2, 0, s);
  const zAt = (s) => L / 2 - s * L;
  const pos = [], col = [], ind = [], cP = new THREE.Color(o.paint ?? 0xF2EAD8), cS = new THREE.Color(o.stripe ?? 0x2A7F88), cB = new THREE.Color(o.bottom ?? 0x8A3B2E);
  for (let i = 0; i <= NS; i++) { const s = i / NS * 0.995, b = half(s), ys = sheer(s), yk = keel(s);
    for (let j = 0; j <= NU; j++) { const u = j / NU * 2 - 1, au = Math.abs(u), y = yk + (ys - yk) * Math.pow(au, 3.2), x = b * u * (0.55 + 0.45 * Math.pow(au, 0.5)) / (0.55 + 0.45);
      pos.push(x, y, zAt(s)); const c = au > 0.9 ? cS : (y < 0.02 ? cB : cP); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + 1, c = a + NU + 1, d = c + 1; ind.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(ind); geo.computeVertexNormals();
  const outer = new THREE.Mesh(geo, toon(0xffffff, { vertexColors: true, side: THREE.BackSide })); const inner = new THREE.Mesh(geo, toon(o.wood ?? 0xC9A06A, { side: THREE.FrontSide }));     // the strip winding faces inward
  [outer, inner].forEach(m => { m.castShadow = true; m.receiveShadow = true; g.add(m); }); g.outer = outer; g.inner = inner;
  // the transom
  const sh = new THREE.Shape(); for (let j = 0; j <= NU; j++) { const u = j / NU * 2 - 1, au = Math.abs(u), y = keel(0) + (sheer(0) - keel(0)) * Math.pow(au, 3.2), x = half(0) * u; j ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  const tr = mesh(new THREE.ShapeGeometry(sh), toon(o.paint ?? 0xF2EAD8, { side: THREE.DoubleSide }), { p: [0, 0, L / 2], to: g });
  // gunwale rails
  [-1, 1].forEach(sd => { const pts = []; for (let i = 0; i <= 24; i++) { const s = i / 24 * 0.995; pts.push(V(sd * half(s) * 1.0, sheer(s) + 0.012, zAt(s))); } const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.034, 6, false); mesh(tube, toon(o.rail ?? 0x6B4A2E), { to: g }); });
  // floorboards, thwarts, a foot stretcher, oarlocks
  const wd = toon(o.boards ?? 0xB98A5A), th = toon(o.thwart ?? 0xD9B98A);
  for (let k = -2; k <= 2; k++) box(0.15, 0.03, L * 0.62, wd, { p: [k * 0.17, keel(0.4) + 0.05, 0.12], to: g });
  const sAt = (z) => (L / 2 - z) / L;
  g.thwarts = [[-0.05, 0.22], [1.6, 0.32], [-1.3, 0.2]].map(([z, d]) => { const b = half(sAt(z)) * 2 - 0.08; box(b, 0.05, d, th, { p: [0, sheer(sAt(z)) - 0.16, z], to: g }); return V(0, sheer(sAt(z)) - 0.135, z); });
  box(half(sAt(0.75)) * 1.6, 0.12, 0.05, wd, { p: [0, keel(0.35) + 0.13, 0.75], r: [-0.4, 0, 0], to: g });
  const OL = 0.28; g.locks = [-1, 1].map(sd => { const p = V(sd * half(sAt(OL)), sheer(sAt(OL)) + 0.05, OL); cyl(0.03, 0.03, 0.12, toon(0xB08A3A), { p: [p.x, p.y, p.z], to: g }, 8); return p; });
  g.L = L; g.B = B; g.half = half; g.sheer = sheer; g.keel = keel; g.zAt = zAt; g.sAt = sAt;
  return g;
}
// an oar as a group along its local +x from the handle (x = 0) to the blade tip; aim with oarAim()
export function oar(len = 2.55, col = 0xD8C08E) {
  const g = new THREE.Group(), m = toon(col);
  cyl(0.026, 0.026, len - 0.6, m, { p: [(len - 0.6) / 2 + 0.12, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 8);
  cyl(0.03, 0.03, 0.14, toon(0x8A6A48), { p: [0.07, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 8);
  box(0.62, 0.15, 0.025, m, { p: [len - 0.31, 0, 0], to: g }); g.len = len; return g;
}
const _q = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0);
export function oarAim(o, handle, lock) { const d = lock.clone().sub(handle).normalize(); o.position.copy(handle); _q.setFromUnitVectors(_x, d); o.quaternion.copy(_q); return handle.clone().addScaledVector(d, o.len - 0.3); }
// a boat hook: a pole with an iron hook at the end, along local +x
export function boatHook(len = 2.3) { const g = new THREE.Group(); cyl(0.022, 0.022, len, toon(0xC9A66A), { p: [len / 2, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 8); const ir = toon(0x3A3C42); cyl(0.018, 0.018, 0.22, ir, { p: [len + 0.08, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 6); cyl(0.016, 0.016, 0.14, ir, { p: [len + 0.12, -0.06, 0], r: [0, 0, -0.5], to: g }, 6); g.len = len; return g; }
export function bucket() { const g = new THREE.Group(); cyl(0.13, 0.1, 0.22, toon(0x8A6A48), { p: [0, 0.11, 0], to: g }, 12); mesh(new THREE.TorusGeometry(0.12, 0.008, 4, 16, Math.PI), toon(0x3A3C42), { p: [0, 0.22, 0], to: g }); return g; }

// ---------- sky: cloud puffs and a sun break, placed around the camera each frame
export function makeSky(scene, n = 26) {
  const cl = Array.from({ length: n }, (_, i) => puff(i % 3 ? 0x7C8790 : 0x5E6A74, 400, { to: scene, a: 0, fog: false }));
  const lit = Array.from({ length: 10 }, () => puff(0xFFF4DC, 300, { to: scene, a: 0, fog: false }));
  const sun = glow(0xFFF2D0, 900, { to: scene, a: 0 }), core = glow(0xFFFFFF, 260, { to: scene, a: 0 });
  [...cl, ...lit].forEach(s => { s.renderOrder = -5; }); sun.renderOrder = -6; core.renderOrder = -6;
  return {
    // cam: camera; az: azimuth of the sun break (rad, 0 = -z), el: its elevation (rad); k: amount of storm cloud (0..1); warm: 0..1
    set(t, cam, az = -0.18, el = 0.16, k = 1, sunA = 1, tint = null) {
      const p = cam.position, R = 1800, sd = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      sun.position.copy(p).addScaledVector(sd, R + 40); core.position.copy(sun.position); sun.material.opacity = 0.75 * sunA; core.material.opacity = 0.95 * sunA; sun.visible = core.visible = sunA > 0.01;
      cl.forEach((s, i) => { const a = az + (((i * 0.618) % 1) - 0.5) * 2.4 + t * 0.004 * (i % 2 ? 1 : -1), e = 0.07 + ((i * 0.37) % 1) * 0.42, r = R - 100 - (i % 4) * 60;
        const near = Math.hypot(a - az, (e - el) * 1.6), gap = sstep(0.06, 0.3, near);                                // a break in the cloud around the sun
        s.position.set(p.x + Math.sin(a) * Math.cos(e) * r, p.y + Math.sin(e) * r, p.z - Math.cos(a) * Math.cos(e) * r); s.scale.set(520 + (i % 5) * 160, 300 + (i % 3) * 110, 1);
        s.material.opacity = k * (0.55 + 0.3 * ((i * 7) % 3) / 2) * gap; if (tint) s.material.color.set(tint[i % tint.length]); s.visible = s.material.opacity > 0.01; });
      lit.forEach((s, i) => { const a = az + (i - 4.5) * 0.11, e = el + 0.05 + ((i * 0.53) % 1) * 0.12 - 0.08; s.position.set(p.x + Math.sin(a) * Math.cos(e) * (R - 60), p.y + Math.sin(e) * (R - 60), p.z - Math.cos(a) * Math.cos(e) * (R - 60)); s.scale.set(380 + (i % 3) * 120, 150 + (i % 2) * 60, 1); s.material.opacity = 0.65 * sunA * k; s.visible = s.material.opacity > 0.01; });
    }
  };
}
// spray: a pool of white puffs for bursts (bow waves, blade splashes, surf on the rock)
export function makeSpray(scene, n = 60) {
  const it = Array.from({ length: n }, () => puff(0xFFFFFF, 1, { to: scene, a: 0 })); let used = 0;
  return {
    reset() { used = 0; it.forEach(s => { s.visible = false; }); },
    // a burst at p, going up (and along dir) from t0 for dur seconds; m puffs; h height; spread radius
    burst(t, t0, p, o = {}) { const dur = o.dur ?? 1.2, m = o.n ?? 10, h = o.h ?? 2, sp = o.spread ?? 1, dir = o.dir ?? V(0, 0, 0), u = (t - t0) / dur; if (u < 0 || u > 1) return;
      for (let i = 0; i < m && used < n; i++, used++) { const s = it[used], a = i * 2.39996, r = sp * (0.3 + 0.7 * ((i * 0.618) % 1)), up = Math.sin(Math.PI * Math.min(1, u * (1.1 + 0.3 * ((i * 0.37) % 1)))), hh = h * (0.5 + 0.5 * ((i * 7) % 5) / 4);
        s.visible = true; s.position.set(p.x + Math.cos(a) * r * u + dir.x * u, p.y + hh * up + dir.y * u, p.z + Math.sin(a) * r * u + dir.z * u); const sz = (o.size ?? 0.8) * (0.6 + 1.4 * u); s.scale.set(sz, sz * (0.8 + 0.6 * up), 1); s.material.opacity = (o.a ?? 0.95) * Math.pow(1 - u, 0.7); s.material.color.set(o.col ?? 0xFFFFFF); } }
  };
}

// ---------- Lime Rock and the keeper's house: a two-storey granite house with a hipped roof; the lamp sits in a short square tower on its corner
export const ROCK = V(-30, 0, -116);           // the rock's centre (the house stands on it)
export function lighthouse(scene) {
  const g = new THREE.Group(); g.position.copy(ROCK); scene.add(g); const r = rnd(12);
  const rk = [toon(0x5E5A55), toon(0x6E6962), toon(0x4E4B47)], top = toon(0x8C857A);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 11, w = 3 + r() * 6, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d * 0.8, low = x > -1 && z > 1.5, h = (1.4 + r() * 1.6) * (low ? 0.4 : 1); mesh(new THREE.DodecahedronGeometry(1, 0), rk[i % 3], { p: [x, h * 0.25 - (low ? 0.2 : 0.4), z], s: [w, h, w * 0.7], r: [r() * 0.3, r() * 3, r() * 0.3], to: g }); }      // the landing side (front right) has only low ledges
  box(19, 1.6, 12, top, { p: [0, 0.6, 0], to: g });                                        // the flat top where the house stands
  const stone = toon(0xB3ADA1), stoneD = toon(0x9A9487), slate = toon(0x4A4E57), trim = toon(0xF4EFE4), glassD = toon(0x2C3542);
  const HX = 9, HY = 6.6, HZ = 7.4, H0 = 1.4; g.H0 = H0;
  box(HX, HY, HZ, stone, { p: [0, H0 + HY / 2, 0], to: g }); box(HX + 0.3, 0.4, HZ + 0.3, stoneD, { p: [0, H0 + 0.2, 0], to: g });
  const roof = mesh(new THREE.ConeGeometry(1, 1, 4, 1), slate, { p: [0, H0 + HY + 1.3, 0], r: [0, Math.PI / 4, 0], s: [HX * 0.74, 2.6, HZ * 0.74], to: g });
  box(0.9, 1.8, 0.9, stoneD, { p: [2.2, H0 + HY + 1.8, 0.4], to: g }); box(0.9, 1.8, 0.9, stoneD, { p: [-1.6, H0 + HY + 1.8, -0.6], to: g });
  // windows on the front (+z) and the left side (-x): dark panes, white frames; the glows light up at dusk
  g.wins = [];
  const win = (x, y, z, ry) => { const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.y = ry; g.add(w); box(1.15, 1.6, 0.12, trim, { p: [0, 0, 0], to: w }); box(0.9, 1.35, 0.14, glassD, { p: [0, 0, 0.01], to: w }); box(0.06, 1.35, 0.16, trim, { p: [0, 0, 0.02], to: w }); box(0.9, 0.06, 0.16, trim, { p: [0, 0, 0.02], to: w }); const gl = glow(0xFFC56A, 2.4, { p: [0, 0, 0.3], to: w, a: 0 }); g.wins.push(gl); };
  [[-2.6, 0], [0.4, 0], [3.0, 0]].forEach(([x]) => { win(x, H0 + 2.0, HZ / 2 + 0.02, 0); win(x, H0 + 5.0, HZ / 2 + 0.02, 0); });
  [[-1.6], [1.6]].forEach(([z]) => { win(-HX / 2 - 0.02, H0 + 2.0, z, -Math.PI / 2); win(-HX / 2 - 0.02, H0 + 5.0, z, -Math.PI / 2); });
  box(1.2, 2.2, 0.14, toon(0x5A3E28), { p: [1.7, H0 + 1.1, HZ / 2 + 0.03], to: g });
  // the tower on the front-left corner, the gallery, the lantern
  const TX = -HX / 2 + 1.3, TZ = HZ / 2 - 1.3, TH = HY + 2.2; g.TX = TX; g.TZ = TZ;
  box(3.0, TH, 3.0, stone, { p: [TX, H0 + TH / 2, TZ], to: g }); box(3.8, 0.28, 3.8, toon(0x3A3C42), { p: [TX, H0 + TH + 0.14, TZ], to: g });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; cyl(0.03, 0.03, 0.9, toon(0x2A2C30), { p: [TX + Math.cos(a) * 1.8, H0 + TH + 0.7, TZ + Math.sin(a) * 1.8], to: g }, 4); }
  mesh(new THREE.TorusGeometry(1.8, 0.035, 4, 24), toon(0x2A2C30), { p: [TX, H0 + TH + 1.15, TZ], r: [Math.PI / 2, 0, 0], to: g });
  const LY = H0 + TH + 0.28; g.LY = LY;
  cyl(1.2, 1.2, 0.5, toon(0x2A2C30), { p: [TX, LY + 0.25, TZ], to: g }, 8);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.7, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xBFE8EE, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(TX, LY + 1.35, TZ); g.add(glass);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.283; box(0.07, 1.7, 0.07, toon(0x1E2024), { p: [TX + Math.cos(a) * 1.1, LY + 1.35, TZ + Math.sin(a) * 1.1], to: g }); }
  cone(1.45, 1.0, toon(0x8A2E28), { p: [TX, LY + 2.7, TZ], to: g }, 8); sph(0.22, toon(0x1E2024), { p: [TX, LY + 3.3, TZ], to: g }, 10);
  g.lampP = V(TX, LY + 1.25, TZ); g.lamp = glow(0xFFE29A, 3.4, { p: [TX, LY + 1.25, TZ], to: g, a: 0 }); g.halo = glow(0xFFB45A, 16, { p: [TX, LY + 1.25, TZ], to: g, a: 0 });
  g.lampCore = sph(0.32, flat(0xFFF2C8), { p: [TX, LY + 1.05, TZ], to: g, cast: false }, 12);
  // the landing: a short wooden slip down to the water on the front (+z) side, and a boathouse roof
  box(2.2, 0.15, 6.5, toon(0x8A6A48), { p: [4.6, 0.25, HZ / 2 + 3.2], r: [0.2, 0, 0], to: g }); box(3.6, 2.4, 4, toon(0xA9A397), { p: [6.6, 1.5 + 1.2, 1.2], to: g }); box(4.2, 0.3, 4.6, slate, { p: [6.6, 4.05, 1.2], r: [0, 0, 0.15], to: g });
  g.HZ = HZ; g.HX = HX; g.HY = HY;
  return g;
}
// ---------- Fort Adams: long low stone walls on a green point, far right across the water
export const FORT = V(210, 0, -820);
export function fort(scene) {
  const g = new THREE.Group(); g.position.copy(FORT); scene.add(g);
  mesh(new THREE.SphereGeometry(1, 24, 10), toon(0x6E8A5A), { p: [40, -6, -40], s: [260, 16, 150], to: g });             // the point of land
  const wall = toon(0xC9C0AE), wallD = toon(0xA9A090), grass = toon(0x7E9A62);
  const pts = [[-140, 40], [-60, 85], [70, 70], [150, 10], [110, -80], [-80, -70]];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); const w = box(len, 9, 6, i % 2 ? wall : wallD, { p: [(p[0] + q[0]) / 2, 6, (p[1] + q[1]) / 2], r: [0, -Math.atan2(dz, dx), 0], to: g }); box(len, 0.6, 7, grass, { p: [(p[0] + q[0]) / 2, 10.8, (p[1] + q[1]) / 2], r: [0, -Math.atan2(dz, dx), 0], to: g }); });
  g.labelP = V(FORT.x - 60, 16, FORT.z + 80); return g;
}
// ---------- the town of Newport, far behind: rows of small houses, two white spires, low hills
export function town(scene) {
  const g = new THREE.Group(); scene.add(g); const r = rnd(5);
  mesh(new THREE.SphereGeometry(1, 24, 10), toon(0x7E8E6A), { p: [-300, -20, -1500], s: [900, 70, 300], to: g });
  const cols = [0xEDE5D2, 0xC9C0AE, 0xD9C7A0, 0xA8473A, 0x8E9AA6, 0xE9DCC0];
  for (let i = 0; i < 70; i++) { const x = -760 + r() * 760, z = -1180 - r() * 120, w = 8 + r() * 10, h = 7 + r() * 9; box(w, h, 9, toon(cols[i % cols.length]), { p: [x, h / 2, z], to: g, cast: false }); const rf = mesh(new THREE.CylinderGeometry(0.01, 6.5, w + 0.6, 3, 1), toon(0x5A5E66), { p: [x, h + 2.2, z], r: [0, 0, Math.PI / 2], s: [1, 1, 0.75], to: g, cast: false }); }
  [[-430, -1200], [-170, -1230]].forEach(([x, z]) => { box(9, 26, 9, toon(0xF4EFE4), { p: [x, 13, z], to: g }); cone(5.4, 22, toon(0xF4EFE4), { p: [x, 37, z], to: g }, 8); });
  box(1200, 2.5, 30, toon(0x7A6A58), { p: [-380, 0.8, -1170], to: g, cast: false });                          // the waterfront
  return g;
}

// ---------- the quay of Newport in summer (its own scene): a plank wharf on piles, clapboard houses, bunting, a boat on a cradle
export function quay(scene) {
  const g = new THREE.Group(); scene.add(g);
  const plank = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#B9946A'; c.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '255,230,190'},${0.08 + r() * 0.1})`; c.fillRect(0, i * 32, w, 30); c.fillStyle = 'rgba(60,40,20,0.5)'; c.fillRect(0, i * 32 + 30, w, 2); } }); plank.wrapS = plank.wrapT = THREE.RepeatWrapping; plank.repeat.set(5, 5);
  mesh(new THREE.BoxGeometry(40, 0.4, 16), new THREE.MeshToonMaterial({ map: plank, gradientMap: GM }), { p: [0, 1.2, -4], to: g });
  for (let x = -19; x <= 19; x += 3.2) cyl(0.22, 0.22, 3.2, toon(0x5A4632), { p: [x, -0.3, 3.9], to: g }, 8);
  box(40, 0.5, 0.4, toon(0x6B5238), { p: [0, 1.25, 4.05], to: g });
  for (let i = 0; i < 6; i++) box(3.0, 0.25, 0.7, toon(0x8A6A48), { p: [-12, 1.05 - i * 0.3, 4.4 + i * 0.65], to: g });          // steps down to the water
  const cols = [[0xF4EFE4, 0x5A5E66], [0xA9B6C0, 0x4A4E57], [0xE2C98E, 0x5A4632], [0xC0574A, 0x4A4E57], [0xEDE5D2, 0x2F3B48]];
  const clap = (hex) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#' + hex.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y + 13, w, 3); });
  [[-16, -9, 8, 9], [-7, -10, 9, 11], [3, -9.5, 8, 8.5], [12, -10, 9, 10], [20, -9, 7, 9]].forEach(([x, z, w, hgt], i) => {
    const [c, rc] = cols[i % cols.length], tx = clap(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(w / 3, hgt / 3);
    mesh(new THREE.BoxGeometry(w, hgt, 7), new THREE.MeshToonMaterial({ map: tx, gradientMap: GM }), { p: [x, 1.4 + hgt / 2, z], to: g });
    const rf = mesh(new THREE.CylinderGeometry(0.01, 4.6, 7.6, 3, 1), toon(rc), { p: [x, 1.4 + hgt + 1.6, z], r: [Math.PI / 2, 0, 0], s: [w / 7.8, 1, 0.72], to: g }); rf.rotation.set(Math.PI / 2, 0, 0); rf.rotation.order = 'XYZ';
    for (let k = 0; k < 2; k++) for (let m = 0; m < Math.floor(w / 2.6); m++) { const wx = x - w / 2 + 1.4 + m * 2.6; box(1.0, 1.4, 0.12, toon(0xF4EFE4), { p: [wx, 1.4 + 2.2 + k * 3.4, z + 3.52], to: g, cast: false }); box(0.74, 1.12, 0.14, toon(0x3A4658), { p: [wx, 1.4 + 2.2 + k * 3.4, z + 3.53], to: g, cast: false }); }
  });
  // bunting: three strings of small pennants between poles
  const pc = [0xC8473A, 0xF4EFE4, 0x2F5A8A, 0xFFD23F], tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.5, 0], 3)); tri.computeVertexNormals();
  const poles = [[-18, 1], [-6, 2.2], [6, 1.6], [18, 2.4]]; poles.forEach(([x, z]) => cyl(0.08, 0.1, 6.2, toon(0xF4EFE4), { p: [x, 1.4 + 3.1, z], to: g }, 8));
  for (let k = 0; k < poles.length - 1; k++) { const [x0, z0] = poles[k], [x1, z1] = poles[k + 1]; const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(V(lerp(x0, x1, u), 1.4 + 5.9 - 1.1 * Math.sin(Math.PI * u), lerp(z0, z1, u))); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 4, false), toon(0x3A3C42), { to: g, cast: false });
    for (let i = 1; i < 30; i += 1.5) { const u = i / 30, p = V(lerp(x0, x1, u), 1.4 + 5.9 - 1.1 * Math.sin(Math.PI * u), lerp(z0, z1, u)); const m = new THREE.Mesh(tri, new THREE.MeshToonMaterial({ color: pc[Math.floor(i * 1.3) % 4], gradientMap: GM, side: THREE.DoubleSide })); m.position.copy(p); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(m); } }
  // the cradle for the new boat
  [-1, 1].forEach(s => box(0.2, 0.5, 1.7, toon(0x6B4A2E), { p: [-1.2 + s * 1.2, 1.65, 1.9], to: g }));
  return g;
}

// ---------- the parlour and kitchen of the keeper's house (its own scene): back wall at z = -2.6, a window left with the sea behind it,
// an armchair under the window, an iron stove right, a doorway between them onto a stair hall with steps rising to the left. The front wall is open.
export function oilCan() { const g = new THREE.Group(); cyl(0.09, 0.11, 0.2, toon(0x7A8088), { p: [0, 0.1, 0], to: g }, 12); cyl(0.012, 0.02, 0.2, toon(0x5A6068), { p: [0.1, 0.2, 0], r: [0, 0, -0.9], to: g }, 6); mesh(new THREE.TorusGeometry(0.07, 0.012, 4, 12, Math.PI), toon(0x3A3C42), { p: [0, 0.22, 0], to: g }); return g; }
export function room(scene) {
  const g = new THREE.Group(); scene.add(g);
  const boards = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#A97E52'; c.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '80,50,25' : '255,220,180'},${0.07 + r() * 0.08})`; c.fillRect(i * 32, 0, 30, h); c.fillStyle = 'rgba(50,30,15,0.5)'; c.fillRect(i * 32 + 30, 0, 2, h); } }); boards.wrapS = boards.wrapT = THREE.RepeatWrapping; boards.repeat.set(3, 3);
  mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshToonMaterial({ map: boards, gradientMap: GM }), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0.6], to: g, cast: false });
  const wallM = toon(0xEFE3C8), wainM = toon(0x7A8E8A), dark = toon(0x3A3C42);
  // back wall with two openings: the window (x -1.35..-0.05, y 1.0..2.4) and the doorway (x 0.25..1.1, y 0..2.3)
  const BW = -2.6, H = 3.2; const wb = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, 0.2, wallM, { p: [(x0 + x1) / 2, (y0 + y1) / 2, BW - 0.1], to: g });
  wb(-4.5, -1.35, 0, H); wb(-1.35, -0.05, 0, 1.0); wb(-1.35, -0.05, 2.4, H); wb(-0.05, 0.25, 0, H); wb(0.25, 1.1, 2.3, H); wb(1.1, 4.5, 0, H);
  box(9, 0.12, 7.6, toon(0xE6D8BC), { p: [0, H + 0.06, 1.0], to: g, cast: false }); [-0.8, 1.6, 4.0].forEach(z => box(9, 0.22, 0.24, toon(0x7A5A3A), { p: [0, H - 0.1, z], to: g, cast: false }));
  box(0.2, H, 7, wallM, { p: [4.4, H / 2, 0.8], to: g });
  box(9, 0.9, 0.06, wainM, { p: [0, 0.45, BW + 0.03], to: g, cast: false });
  box(0.2, H, 7, wallM, { p: [-4.4, H / 2, 0.8], to: g }); box(0.06, 0.9, 7, wainM, { p: [-4.28, 0.45, 0.8], to: g, cast: false });
  // window frame and the view: sea and sky (a canvas), bright
  const view = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FC3CF'); gr.addColorStop(0.55, '#E6EEE8'); gr.addColorStop(0.56, '#3E8C96'); gr.addColorStop(1, '#2A6F7A'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 18; i++) c.fillRect((i * 53) % w, 150 + (i * 37) % 100, 14, 3); });
  g.viewM = new THREE.MeshBasicMaterial({ map: view }); mesh(new THREE.PlaneGeometry(1.4, 1.4), g.viewM, { p: [-0.7, 1.7, BW - 0.5], to: g, cast: false, recv: false });
  const tr = toon(0xF4EFE4); box(1.5, 0.12, 0.3, tr, { p: [-0.7, 0.95, BW + 0.02], to: g }); box(1.5, 0.1, 0.24, tr, { p: [-0.7, 2.45, BW], to: g }); box(0.06, 1.4, 0.1, tr, { p: [-0.7, 1.7, BW - 0.06], to: g }); box(1.3, 0.06, 0.1, tr, { p: [-0.7, 1.7, BW - 0.06], to: g });
  // the doorway and the stair hall behind it: steps rising to the left (seen from the side through the door), a lit wall
  box(0.95, 0.1, 0.24, tr, { p: [0.675, 2.35, BW], to: g }); [0.22, 1.13].forEach(x => box(0.1, 2.35, 0.24, tr, { p: [x, 1.17, BW], to: g }));
  box(3.4, H, 0.2, toon(0xE6D6B4), { p: [0.6, H / 2, BW - 2.2], to: g }); box(0.2, H, 2.2, toon(0xE6D6B4), { p: [2.0, H / 2, BW - 1.1], to: g }); box(0.2, H, 2.2, toon(0xE6D6B4), { p: [-0.6, H / 2, BW - 1.1], to: g });
  mesh(new THREE.PlaneGeometry(3, 2.4), toon(0x8A6A48), { r: [-Math.PI / 2, 0, 0], p: [0.7, 0.01, BW - 1.1], to: g, cast: false });
  g.steps = []; for (let i = 0; i < 9; i++) { const s = box(0.32, 0.22 * (i + 1), 1.2, i % 2 ? toon(0x9A7A58) : toon(0xA98A64), { p: [1.75 - i * 0.3, 0.11 * (i + 1), BW - 1.4], to: g }); g.steps.push(V(1.75 - i * 0.3, 0.22 * (i + 1), BW - 1.4)); }
  g.hallLamp = glow(0xFFD9A0, 2.2, { p: [0.4, 2.6, BW - 1.9], to: g, a: 0.5 });
  // the armchair under the window (faces +z), a blanket box for the lap is placed by the film
  const up = toon(0x8A3B3E), upD = toon(0x6A2A2E), wood = toon(0x5A3E28);
  const ch = new THREE.Group(); ch.position.set(-0.62, 0, -1.25); g.add(ch); g.chair = ch;
  box(0.95, 0.42, 0.85, up, { p: [0, 0.32, 0], to: ch }); box(0.95, 1.15, 0.22, upD, { p: [0, 0.95, -0.36], to: ch }); [-1, 1].forEach(s => box(0.18, 0.32, 0.8, upD, { p: [s * 0.5, 0.65, 0.02], to: ch })); [-1, 1].forEach(s => [-1, 1].forEach(u => box(0.08, 0.14, 0.08, wood, { p: [s * 0.4, 0.07, u * 0.34], to: ch })));
  // the stove: a black iron box on legs with a pipe, a kettle; a warm glow in its door
  const st = new THREE.Group(); st.position.set(2.05, 0, -2.0); g.add(st); g.stove = st;
  box(1.3, 0.8, 0.8, dark, { p: [0, 0.6, 0], to: st }); box(1.4, 0.08, 0.9, toon(0x2A2C30), { p: [0, 1.04, 0], to: st }); cyl(0.11, 0.11, 2.3, dark, { p: [-0.35, 2.2, -0.2], to: st }, 10); [-1, 1].forEach(s => [-1, 1].forEach(u => box(0.08, 0.2, 0.08, dark, { p: [s * 0.55, 0.1, u * 0.3], to: st })));
  box(0.5, 0.32, 0.06, flat(0xFF9A3A), { p: [0.25, 0.6, 0.41], to: st, cast: false }); st.fire = glow(0xFF8A3A, 1.8, { p: [0.25, 0.6, 0.6], to: st, a: 0.8 });
  cyl(0.16, 0.2, 0.2, toon(0x6A6E76), { p: [0.3, 1.2, 0], to: st }, 12); cyl(0.03, 0.03, 0.18, toon(0x6A6E76), { p: [0.48, 1.25, 0], r: [0, 0, 1.0], to: st }, 6);
  // a table with an oil lamp, a chair for the soldier by the stove
  box(1.1, 0.06, 0.7, wood, { p: [-3.2, 0.78, -1.6], to: g }); [-1, 1].forEach(s => [-1, 1].forEach(u => box(0.06, 0.76, 0.06, wood, { p: [-3.2 + s * 0.48, 0.38, -1.6 + u * 0.28], to: g })));
  cyl(0.1, 0.13, 0.2, toon(0xB08A3A), { p: [-3.2, 0.91, -1.6], to: g }, 10); g.lampG = glow(0xFFD28A, 1.6, { p: [-3.2, 1.18, -1.6], to: g, a: 0.9 });
  const sc = new THREE.Group(); sc.position.set(1.25, 0, -1.2); g.add(sc); g.stool = sc; box(0.5, 0.06, 0.5, wood, { p: [0, 0.48, 0], to: sc }); [-1, 1].forEach(s => [-1, 1].forEach(u => box(0.05, 0.48, 0.05, wood, { p: [s * 0.2, 0.24, u * 0.2], to: sc })));
  g.BW = BW; return g;
}
