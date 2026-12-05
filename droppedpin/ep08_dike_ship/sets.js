// Odd Postcards, the ship in the dike, Nieuwerkerk aan den IJssel 1953 (OP-D4) sets: one world.
// The dike runs along x at z = 0 (crest y = 0, five metres wide). +z is the river side (the Hollandsche IJssel, high with the storm),
// the far bank (where the boats sheltered, with the sand dealer's heaps) lies at z = 46. -z is the polder, far below the river.
// The gap opens at |x| < 4. One unit is about 1 m. Everything is schematic: the dike profile, the boats and the polder are generic, not surveyed.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, glowTex, V, rnd, lerp, clamp } from './core.js';

export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function puff(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, fog: o.fog ?? true, opacity: o.a ?? 0.6 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}
export const RIVER = { y: -0.7, amp: 1, flow: 0 };          // flow: 0..1, the pull of the open gap on the river surface
export const GAP = { bre: 0, plug: 0 };                      // bre: 0..1 how far the gap has scoured; plug: 0..1 the hull across it
export const POLDER_Y = -9.5, FAR_Z = 46, GW = 4;
const hn = (x, z) => Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.29 + 1.3) * 0.5;
export const gapW = (x) => 1 - sstep(GW - 1.6, GW + 1.2, Math.abs(x));
// the dike and the banks without the gap
export function baseH(x, z) {
  let y;
  if (z >= -2.5 && z <= 2.5) y = 0;
  else if (z > 2.5) {                                        // outer slope down to the river bed, then the far bank
    y = z < 14 ? -6 * sstep(2.5, 14, z) * 0.98 - 0.12 * (z - 2.5) / 11.5 : -6.1;
    y = lerp(y, 0.4, sstep(FAR_Z - 8, FAR_Z, z));
  } else {                                                   // inner slope down to the polder
    y = lerp(0, POLDER_Y, sstep(-2.5, -22, z));
  }
  return y + 0.12 * hn(x * 0.9, z * 0.7) * sstep(2.6, 4, Math.abs(z));
}
// the gap: a channel cut through the crest and down the inner slope; deepest at the crest
export function notch(x, z) { return 3.6 * gapW(x) * sstep(5.5, 2.0, z) * (1 - sstep(-6, -16, z) * 0.85); }
export function groundH(x, z) { return baseH(x, z) - GAP.bre * notch(x, z); }

export function makeLand(scene) {
  const g = new THREE.Group(); scene.add(g);
  const X0 = -110, X1 = 110, Z0 = -70, Z1 = 64, NX = 220, NZ = 167;
  const geo = new THREE.PlaneGeometry(1, 1, NX, NZ); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position;
  for (let n = 0; n < pos.count; n++) { const x = lerp(X0, X1, pos.getX(n) + 0.5), z = lerp(Z0, Z1, pos.getZ(n) + 0.5); pos.setXYZ(n, x, baseH(x, z), z); }
  const fg = geo.toNonIndexed(); const P = fg.attributes.position, N = P.count, col = new Float32Array(N * 3), base = new Float32Array(N), w = new Float32Array(N);
  const grass = new THREE.Color(0x5E6A3A), crest = new THREE.Color(0x6B5236), clay = new THREE.Color(0x7A5A3A), mud = new THREE.Color(0x4A3A2A), field = new THREE.Color(0x3E4A2C), bed = new THREE.Color(0x3A3426), bank = new THREE.Color(0x58603A), c = new THREE.Color();
  const near = [];
  for (let i = 0; i < N; i++) {
    const x = P.getX(i), z = P.getZ(i), y = P.getY(i); base[i] = y; w[i] = notch(x, z); if (w[i] > 0.001) near.push(i);
    if (Math.abs(z) <= 2.5) c.copy(crest).lerp(mud, 0.35 + 0.35 * hn(x * 2.1, z * 3.3));
    else if (z > 2.5 && z < FAR_Z - 8) c.copy(grass).lerp(bed, sstep(-0.5, -2.5, y));
    else if (z >= FAR_Z - 8) c.copy(bank).lerp(bed, sstep(-0.5, -3, y));
    else c.copy(grass).lerp(field, sstep(-7, -9.4, y)).lerp(mud, 0.15 * Math.max(0, hn(x * 1.7, z * 1.3)));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  fg.setAttribute('color', new THREE.BufferAttribute(col, 3)); fg.computeVertexNormals();
  const m = new THREE.Mesh(fg, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = true; g.add(m);
  const cc = new THREE.Color(); let last = -1;
  g.setGap = (b) => {                                        // re-cut the channel only when the scour changes
    if (Math.abs(b - last) < 1e-4) return; last = b; GAP.bre = b;
    for (const i of near) { const x = P.getX(i), z = P.getZ(i); P.setY(i, base[i] - b * w[i]); const k = clamp(w[i] / 3.6 * b * 1.6); cc.setRGB(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); }
    const C = fg.attributes.color; for (const i of near) { const k = clamp(w[i] / 3.6 * b * 1.8); C.setXYZ(i, lerp(col[i * 3], clay.r, k), lerp(col[i * 3 + 1], clay.g, k), lerp(col[i * 3 + 2], clay.b, k)); }
    P.needsUpdate = true; C.needsUpdate = true; fg.computeVertexNormals();
  };
  g.setGap(0);
  // the dike beyond the terrain, both ways, as one long prism
  const sh = new THREE.Shape(); sh.moveTo(-24, POLDER_Y); sh.lineTo(-2.5, 0); sh.lineTo(2.5, 0); sh.lineTo(14, -6.1); sh.lineTo(14, POLDER_Y); sh.closePath();
  [-109, 1709].forEach(px => { const eg = new THREE.ExtrudeGeometry(sh, { depth: 1600, bevelEnabled: false }); mesh(eg, toon(0x5A6438), { r: [0, -Math.PI / 2, 0], p: [px, 0, 0], to: g, cast: false }); });
  // the polder: fields with ditches to the horizon; the far bank land
  const ft = canvasTex(512, 512, (cx, W_, H_) => { cx.fillStyle = '#3A4628'; cx.fillRect(0, 0, W_, H_); const r = rnd(5); for (let i = 0; i < 12; i++) { cx.fillStyle = ['#3E4C2A', '#44502E', '#38422A', '#4A4A30'][i % 4]; cx.fillRect(0, i * 43, W_, 40); } cx.strokeStyle = '#2E3A30'; cx.lineWidth = 3; for (let i = 0; i <= 12; i++) { cx.beginPath(); cx.moveTo(0, i * 43 - 2); cx.lineTo(W_, i * 43 - 2); cx.stroke(); } cx.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = 40 + i * 90 + r() * 20; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H_); cx.stroke(); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(30, 30);
  mesh(new THREE.PlaneGeometry(9000, 9000), toon(0xffffff, { map: ft }), { r: [-Math.PI / 2, 0, 0], p: [0, POLDER_Y - 0.03, -4500 + 20], to: g, cast: false });
  g.riverFlat = mesh(new THREE.PlaneGeometry(9000, 44), toon(0x585646), { r: [-Math.PI / 2, 0, 0], p: [0, RIVER.y - 0.12, 24], to: g, cast: false, recv: false });
  mesh(new THREE.PlaneGeometry(9000, 9000), toon(0x55603A), { r: [-Math.PI / 2, 0, 0], p: [0, 0.2, 4500 + 44], to: g, cast: false });
  return g;
}

// ---------- the river: a grid between the banks that follows the camera along x; it dips toward the open gap
export function riverH(x, z, t) {
  const a = RIVER.amp; let h = RIVER.y + a * (0.16 * Math.sin(0.55 * x + 0.9 * z - 2.4 * t) + 0.1 * Math.sin(-0.8 * x + 0.5 * z - 3.1 * t + 1.3) + 0.05 * Math.sin(2.1 * x - 1.7 * z - 4.4 * t));
  const d = RIVER.flow * gapW(x * 0.8) * Math.exp(-(((z - 2.5) / 5.5) ** 2)); h -= 1.3 * d; return h;
}
export function makeRiver(scene) {
  const N = 110, NZ = 60, M = N + 1, MZ = NZ + 1, NV = N * NZ * 6, geo = new THREE.BufferGeometry();
  const P = new Float32Array(NV * 3), Cc = new Float32Array(NV * 3), idx = new Uint32Array(NV); let q = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
  const m = new THREE.Mesh(geo, toon(0xffffff, { vertexColors: true })); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m);
  const G = new Float32Array(M * MZ * 3), GC = new Float32Array(M * MZ * 3), base = new THREE.Color(0x5B5846), crest = new THREE.Color(0x9A9682), deep = new THREE.Color(0x3A3A2E), foam = new THREE.Color(0xE8E6DA), tmp = new THREE.Color();
  return {
    mesh: m,
    set(t, cx, S = 160, cols) {
      if (cols) { base.set(cols[0]); crest.set(cols[1]); deep.set(cols[2]); }
      const st = S / N, ox = Math.round(cx / st) * st; let n = 0;
      for (let j = 0; j < MZ; j++) for (let i = 0; i < M; i++, n++) {
        const x = ox + (i / N - 0.5) * S, z = lerp(2.0, FAR_Z - 2, Math.pow(j / NZ, 1.25)), h = riverH(x, z, t);
        G[n * 3] = x; G[n * 3 + 1] = h; G[n * 3 + 2] = z;
        const k = 0.5 + 0.5 * Math.sin(0.55 * x + 0.9 * z - 2.4 * t); tmp.copy(deep).lerp(base, sstep(0.1, 0.6, k)).lerp(crest, sstep(0.82, 0.98, k));
        const pull = RIVER.flow * gapW(x * 0.8) * Math.exp(-(((z - 2.5) / 4.5) ** 2)); tmp.lerp(foam, clamp(pull * 1.4) * (0.6 + 0.4 * Math.sin(x * 2.3 + z * 3.1 - t * 9)));
        const edge = sstep(4.2, 2.4, z) * (0.4 + 0.3 * Math.sin(x * 1.3 + t * 3)) * RIVER.amp; tmp.lerp(foam, clamp(edge) * 0.6);
        GC[n * 3] = tmp.r; GC[n * 3 + 1] = tmp.g; GC[n * 3 + 2] = tmp.b;
      }
      for (let v = 0; v < NV; v++) { const g3 = idx[v] * 3, v3 = v * 3; P[v3] = G[g3]; P[v3 + 1] = G[g3 + 1]; P[v3 + 2] = G[g3 + 2]; Cc[v3] = GC[g3]; Cc[v3 + 1] = GC[g3 + 1]; Cc[v3 + 2] = GC[g3 + 2]; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    }
  };
}

// ---------- the torrent through the gap: a ribbon down the channel with streaks that run; foam at its foot; the flood sheet in the polder
const streakTex = canvasTex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const r = rnd(11); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, l = 30 + r() * 120; g.strokeStyle = `rgba(255,252,240,${0.35 + 0.5 * r()})`; g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + l); g.stroke(); } });
streakTex.wrapS = streakTex.wrapT = THREE.RepeatWrapping;
export function makeTorrent(scene) {
  const g = new THREE.Group(); scene.add(g);
  const NX = 10, NZ = 40, geo = new THREE.PlaneGeometry(1, 1, NX, NZ); const pos = geo.attributes.position;
  const shape = () => { for (let n = 0; n < pos.count; n++) { const u = pos.getX(n) + 0.5, v = pos.getY(n) + 0.5; const x = lerp(-GW - 0.6, GW + 0.6, u), z = lerp(4.5, -18, v); pos.setXYZ(n, x, groundH(x, z) + 0.25 + 1.2 * gapW(x) * sstep(-6, 1.5, z), z); } pos.needsUpdate = true; geo.computeVertexNormals(); };
  const body = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: 0x6E5E44, transparent: true, opacity: 0.92 })); g.add(body);
  const st = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, opacity: 0.85 })); st.position.y = 0.04; g.add(st); streakTex.repeat.set(2, 3);
  const foams = Array.from({ length: 26 }, () => puff(0xF2F0E6, 3, { to: g, a: 0 }));
  const flood = mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshToonMaterial({ color: 0x6E7470, transparent: true, opacity: 0.75 }), { r: [-Math.PI / 2, 0, 0], p: [0, POLDER_Y + 0.08, -26], to: scene, cast: false });
  let lastB = -1;
  g.set = (t, k, floodR = 0) => {                            // k: strength of the flow 0..1
    if (Math.abs(GAP.bre - lastB) > 1e-4) { shape(); lastB = GAP.bre; }
    g.visible = k > 0.01; body.material.opacity = 0.92 * Math.min(1, k * 1.6); st.material.opacity = 0.9 * k; streakTex.offset.y = -t * 2.6 * (0.3 + 0.7 * k);
    foams.forEach((f, i) => { const r = rnd(i * 17 + 3)(); const ph = (t * (0.9 + r) + i * 0.37) % 1; const x = (i % 5 - 2) * 1.6 + (r - 0.5), z = i < 13 ? lerp(-12, -20, ph) : lerp(1.5, -3, ph); f.position.set(x, groundH(x, z) + 0.8 + 1.2 * Math.sin(Math.PI * ph), z); f.scale.setScalar((2 + 3 * ph) * (0.4 + 0.6 * k)); f.material.opacity = 0.7 * k * Math.sin(Math.PI * ph); f.visible = k > 0.02; });
    flood.visible = floodR > 0.5; flood.scale.setScalar(floodR);
  };
  g.flood = flood; return g;
}

// ---------- a Dutch river barge: a long black hull, hatch covers, a wheelhouse aft with a lamp, a short mast forward. Bow toward +x.
export function barge(L = 18, o = {}) {
  const g = new THREE.Group(), B = L * 0.27, H = 1.9, hm = toon(o.hull ?? 0x1E2226);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -B / 2 * 0.86); sh.quadraticCurveTo(-L / 2 - 0.4, 0, -L / 2, B / 2 * 0.86); sh.lineTo(L * 0.3, B / 2); sh.quadraticCurveTo(L * 0.47, B * 0.34, L / 2, 0); sh.quadraticCurveTo(L * 0.47, -B * 0.34, L * 0.3, -B / 2); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, hm, { p: [0, -H * 0.55, 0], to: g });
  const rim = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false }); rim.rotateX(-Math.PI / 2); mesh(rim, toon(o.rim ?? 0x8A2A22), { p: [0, H * 0.45, 0], s: [1.01, 1, 1.03], to: g });
  box(L * 0.55, 0.55, B * 0.7, toon(0x4A4236), { p: [L * 0.02, H * 0.45 + 0.3, 0], to: g });                       // hatch covers
  for (let i = 0; i < 6; i++) box(0.08, 0.6, B * 0.72, toon(0x2E2A24), { p: [-L * 0.24 + i * L * 0.105, H * 0.45 + 0.32, 0], to: g });
  const wh = new THREE.Group(); wh.position.set(-L * 0.38, H * 0.45, 0); g.add(wh);
  box(L * 0.14, 1.7, B * 0.66, toon(o.house ?? 0x6E4A2E), { p: [0, 0.85, 0], to: wh }); box(L * 0.16, 0.14, B * 0.74, toon(0xE6DCC6), { p: [0, 1.75, 0], to: wh });
  const winM = toon(0xFFE2A0, { emissive: 0xFFB45A, emissiveIntensity: 0.9 }); [-1, 1].forEach(sd => box(L * 0.09, 0.5, 0.05, winM, { p: [0, 1.2, sd * B * 0.335], to: wh, cast: false })); box(0.05, 0.5, B * 0.4, winM, { p: [L * 0.071, 1.2, 0], to: wh, cast: false });
  g.door = new THREE.Vector3(L * 0.07 - L * 0.38, H * 0.45, B * 0.2);                                          // where a skipper stands at the wheelhouse door (local)
  cyl(0.1, 0.12, 6.5, toon(0x3A2A1E), { p: [L * 0.32, H * 0.45 + 3.2, 0], to: g }, 8); cyl(0.06, 0.06, 4.0, toon(0x3A2A1E), { p: [L * 0.22, H * 0.45 + 2.4, 0], r: [0, 0, 1.0], to: g }, 6);
  g.lamp = glow(0xFFD890, 1.0, { p: [L * 0.32, H * 0.45 + 6.6, 0], to: g }); g.lampHalo = glow(0xFFC070, 3.2, { p: [L * 0.32, H * 0.45 + 6.6, 0], to: g, a: 0.35 });
  g.house = glow(0xFFB45A, 3.2, { p: [-L * 0.38, H * 0.45 + 1.3, B * 0.36], to: g, a: 0.5 });
  if (o.name) { const nt = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1E2226'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2E6C8'; c.font = '700 52px "Crimson Text", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.name, w / 2, h / 2 + 2); });
    [-1, 1].forEach(sd => mesh(new THREE.PlaneGeometry(L * 0.28, L * 0.28 * 96 / 512), new THREE.MeshBasicMaterial({ map: nt }), { p: [L * 0.3, H * 0.15, sd * (B / 2 + 0.02)], r: [0, sd > 0 ? 0 : Math.PI, 0], to: g, cast: false })); }
  g.L = L; g.B = B; g.deckY = H * 0.45 + 0.18; return g;
}
// an open rowing boat. Bow toward +x.
export function rowboat(L = 4.2, hull = 0x9A6A40) {
  const g = new THREE.Group(), w = L * 0.3, m = toon(hull), mi = toon(0x8A6A48);
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, -w / 2); sh.lineTo(L * 0.2, -w / 2); sh.quadraticCurveTo(L * 0.42, -w * 0.4, L / 2, 0); sh.quadraticCurveTo(L * 0.42, w * 0.4, L * 0.2, w / 2); sh.lineTo(-L / 2, w / 2); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: L * 0.12, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); mesh(hg, m, { p: [0, -L * 0.04, 0], to: g });
  const ig = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); ig.rotateX(-Math.PI / 2); mesh(ig, mi, { p: [0, L * 0.081, 0], s: [0.92, 1, 0.82], to: g });
  [-0.25, 0.15].forEach(k => box(0.2, 0.05, w * 0.85, toon(0xC9A66A), { p: [k * L, L * 0.09, 0], to: g }));
  g.L = L; g.W = w; return g;
}
// the floating crane: a pontoon with an A-frame jib, a cable and a hook block. The jib leans toward +x.
export function crane() {
  const g = new THREE.Group(); box(16, 2.2, 10, toon(0x3A3E44), { p: [0, -0.4, 0], to: g }); box(16.3, 0.25, 10.3, toon(0xB8862E), { p: [0, 0.75, 0], to: g });
  box(4, 3, 4, toon(0x6E7478), { p: [-5, 2.3, 0], to: g }); box(4.2, 0.2, 4.2, toon(0x2E3236), { p: [-5, 3.9, 0], to: g });
  const jm = toon(0xC9A030); g.jib = new THREE.Group(); g.jib.position.set(-2, 1, 0); g.add(g.jib);
  [-1, 1].forEach(sd => { const b = cyl(0.25, 0.3, 26, jm, { to: g.jib }, 8); b.position.set(11, 9, sd * 2.2); b.rotation.set(sd * 0.08, 0, -0.9); });
  for (let i = 1; i < 6; i++) box(0.15, 0.15, 4.4 * (1 - i * 0.08), jm, { p: [i * 3.6, i * 3, 0], to: g.jib });
  g.tip = new THREE.Vector3(20.5, 18.6, 0); return g;
}
// sandbags: small rounded sacks
export function sandbag(to) { const m = box(0.75, 0.32, 0.45, toon(0xB89A62), { to }); return m; }
// a farmhouse with lit windows; a church with a tower
export function farm(to, x, z, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, POLDER_Y, z); g.rotation.y = ry; g.scale.setScalar(s); to.add(g);
  box(7, 3.2, 5, toon(0x8A5A44), { p: [0, 1.6, 0], to: g }); const rf = new THREE.CylinderGeometry(0.01, 4.2, 3.4, 4, 1); rf.rotateY(Math.PI / 4); mesh(rf, toon(0x3A3430), { p: [0, 4.9, 0], s: [1.25, 1, 0.9], to: g });
  box(9, 4.6, 6, toon(0x5A4A3A), { p: [-7.5, 2.3, 0], to: g });
  g.win = [glow(0xFFC870, 1.4, { p: [1.6, 1.6, 2.6], to: g }), glow(0xFFC870, 1.4, { p: [-1.4, 1.6, 2.6], to: g }), glow(0xFFB050, 6, { p: [0, 1.8, 3], to: g, a: 0.3 })];
  return g;
}
export function church(to, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, POLDER_Y, z); g.scale.setScalar(s); to.add(g);
  box(6, 12, 6, toon(0x7A4A38), { p: [0, 6, 0], to: g }); cone(4.6, 9, toon(0x3A3836), { p: [0, 16.5, 0], r: [0, Math.PI / 4, 0], to: g }, 4);
  box(14, 7, 9, toon(0x7A4A38), { p: [10, 3.5, 0], to: g }); g.win = glow(0xFFC870, 2, { p: [0, 8, 3.1], to: g });
  return g;
}
export function tree(to, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, POLDER_Y, z); g.scale.setScalar(s); to.add(g); cyl(0.25, 0.35, 4, toon(0x3A2E24), { p: [0, 2, 0], to: g }, 6); for (let i = 0; i < 5; i++) cyl(0.04, 0.06, 2.2, toon(0x3A2E24), { p: [Math.cos(i * 1.3) * 0.6, 4.2, Math.sin(i * 1.3) * 0.6], r: [Math.sin(i) * 0.6, 0, Math.cos(i * 1.3) * 0.6], to: g }, 4); return g; }
// the pumping station at the inner toe, west of the gap
export function pumpHouse(to, x, z) {
  const g = new THREE.Group(); g.position.set(x, POLDER_Y, z); to.add(g);
  box(6, 4.6, 5, toon(0x8A4A36), { p: [0, 2.3, 0], to: g }); box(6.6, 0.5, 5.6, toon(0x3A3430), { p: [0, 4.85, 0], to: g }); cyl(0.4, 0.5, 4, toon(0x6A3A2E), { p: [-2, 6.5, -1.5], to: g }, 8);
  g.win = glow(0xFFC870, 1.6, { p: [0, 2.4, 2.6], to: g }); return g;
}
// the sand dealer's heaps on the far bank
export function heaps(to) { const g = new THREE.Group(); to.add(g); const m = toon(0xC2A46A); [[12, 54, 4.5, 3.2], [20, 56, 5.5, 3.8], [29, 55, 4, 2.6], [5, 56.5, 3.5, 2.4], [18.5, 49, 3.2, 2.6]].forEach(([x, z, r, h]) => cone(r, h, m, { p: [x, 0.4 + h / 2, z], to: g }, 18)); return g; }
export const HEAP_TOP = V(20, 4.2, 56);
// float an object on the river at x, z
export function floatOn(o, x, z, t, yaw = 0, lift = 0) {
  const h = riverH(x, z, t), e = 1.2, sx = (riverH(x + e, z, t) - riverH(x - e, z, t)) / (2 * e), sz = (riverH(x, z + e, t) - riverH(x, z - e, t)) / (2 * e);
  o.position.set(x, h + lift, z); o.rotation.set(Math.atan(sz) * 0.5 * Math.cos(yaw) + Math.atan(sx) * 0.5 * Math.sin(yaw), yaw, -Math.atan(sx) * 0.5 * Math.cos(yaw) + Math.atan(sz) * 0.5 * Math.sin(yaw));
}
export function ropeMesh(color = 0xC9B26A, r = 0.06) { const m = new THREE.Mesh(new THREE.BufferGeometry(), toon(color)); m.castShadow = true; m.r = r; return m; }
export function setRope(m, a, b, sag = 0.3) { const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const cv = new THREE.QuadraticBezierCurve3(a, mid, b); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(cv, 20, m.r, 6, false); }
