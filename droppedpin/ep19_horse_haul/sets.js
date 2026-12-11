// Odd Postcards episode 19 sets: the snowy field at the border near Pembina, a black twin-engine bomber of the Hudson's shape (no markings),
// a team of two horses with collars and ropes, a small white boundary obelisk, shelterbelt trees, a farmstead. All schematic.
// GEOGRAPHY: the border runs along z at x = 0. USA is -x (screen left from +z), CANADA is +x. North is +x, the bomber faces +x.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, rnd, V, lerp, clamp, glow, canvasTex } from './core.js';

const INKC = 0x1b1b2f;
function outline(m, w = 0.035) {          // inked silhouette: a back-face shell a little larger than the mesh
  const o = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide }));
  o.scale.setScalar(1 + w); o.castShadow = false; o.receiveShadow = false; m.add(o); return m;
}

export function field(SC) {
  const g = new THREE.Group(); SC.add(g);
  const snowTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#EEF3F8'; c.fillRect(0, 0, w, h); const r = rnd(41);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${170 + r() * 40},${190 + r() * 30},${215 + r() * 30},${0.08 + r() * 0.12})`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 30, 2 + r() * 6, r() * 0.4 - 0.2, 0, 7); c.fill(); }
  });
  snowTex.wrapS = snowTex.wrapT = THREE.RepeatWrapping; snowTex.repeat.set(40, 40);
  const ground = mesh(new THREE.PlaneGeometry(1600, 1600), toon(0xF4F8FC, { map: snowTex }), { r: [-Math.PI / 2, 0, 0], cast: false, to: g });
  // wheel ruts and the landing strip: flattened grey-blue bands running north-south (along x) on the US side
  const strip = mesh(new THREE.PlaneGeometry(260, 16), toon(0xDCE5EE), { r: [-Math.PI / 2, 0, 0], p: [-130, 0.012, -9], cast: false, to: g });
  // drifts
  const r = rnd(7);
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 300, z = (r() - 0.5) * 300; if (Math.abs(z + 9) < 14 && x < 40 && x > -200) continue; mesh(new THREE.SphereGeometry(1, 14, 8), toon(0xF7FAFD), { p: [x, -0.05, z], s: [2 + r() * 5, 0.25 + r() * 0.35, 1 + r() * 3], cast: false, to: g }); }
  // the boundary obelisk beside the line (x = 0), schematic
  const ob = new THREE.Group(); ob.position.set(0, 0, -7.5); g.add(ob);
  outline(box(0.5, 0.25, 0.5, 0xF3F1EA, { p: [0, 0.12, 0], to: ob }));
  const shaft = mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.5, 4), toon(0xFAF8F2), { p: [0, 1.0, 0], r: [0, Math.PI / 4, 0], to: ob }); outline(shaft);
  outline(mesh(new THREE.ConeGeometry(0.17, 0.3, 4), toon(0xFAF8F2), { p: [0, 1.9, 0], r: [0, Math.PI / 4, 0], to: ob }));
  // shelterbelt trees: dark green spruces and bare trees in rows far north and far south, a farmstead to the south-west
  const tr = rnd(19);
  const spruce = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); cyl(0.12, 0.16, 1.2, 0x5A4030, { p: [0, 0.6, 0], to: t }); [0, 1, 2].forEach(k => cone(1.5 - k * 0.38, 2.0, k % 2 ? 0x2F5A48 : 0x2A5040, { p: [0, 1.6 + k * 1.1, 0], to: t }, 8)); mesh(new THREE.ConeGeometry(1.0, 0.5, 8), toon(0xF4F8FC), { p: [0, 2.85, 0], to: t }); };
  const bare = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); cyl(0.13, 0.2, 3.4, 0x6B5444, { p: [0, 1.7, 0], to: t }, 7); for (let k = 0; k < 5; k++) { const b = cyl(0.04, 0.08, 1.6, 0x6B5444, { p: [0, 2.6 + k * 0.3, 0], r: [0.7 * Math.cos(k * 2.4), 0, 0.7 * Math.sin(k * 2.4)], to: t }, 5); b.translateY(0.6); } };
  for (let i = 0; i < 46; i++) { const z = -120 + i * 5.3 + tr() * 2; spruce(86 + tr() * 6, z, 1.1 + tr() * 0.6); if (i % 2) bare(80 + tr() * 4, z + 2, 1.2 + tr() * 0.5); }
  for (let i = 0; i < 40; i++) { const x = -150 + i * 5.5 + tr() * 2; spruce(x, -78 - tr() * 6, 1.0 + tr() * 0.5); }
  for (let i = 0; i < 30; i++) { const x = -150 + i * 6 + tr() * 2; if (i % 3) bare(x, 60 + tr() * 5, 1.2 + tr() * 0.4); else spruce(x, 62 + tr() * 4, 1.0 + tr() * 0.5); }
  // farmstead: a red barn and a white house, far south-west
  const farm = new THREE.Group(); farm.position.set(-95, 0, 34); farm.rotation.y = 0.3; g.add(farm);
  outline(box(9, 5, 7, 0xA9483A, { p: [0, 2.5, 0], to: farm }), 0.01); const roof = mesh(new THREE.CylinderGeometry(4.2, 4.2, 9.2, 3, 1), toon(0x55453E), { p: [0, 5.6, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 0.9], to: farm }); roof.rotation.x = Math.PI / 2; roof.rotation.z = 0; roof.rotation.y = 0;
  mesh(new THREE.BoxGeometry(9.4, 0.5, 7.6), toon(0xF4F8FC), { p: [0, 7.1, 0], s: [1, 0.6, 0.55], to: farm });
  outline(box(6, 4, 5, 0xEDE6D8, { p: [14, 2, 3], to: farm }), 0.01); mesh(new THREE.ConeGeometry(4.6, 2.4, 4), toon(0x4A5A6A), { p: [14, 5.2, 3], r: [0, Math.PI / 4, 0], s: [1, 1, 0.8], to: farm });
  // a post-and-wire fence along the field's south edge
  for (let i = 0; i < 40; i++) cyl(0.06, 0.07, 1.2, 0x6B5444, { p: [-120 + i * 4, 0.6, 22], to: g }, 6);
  return { g, ob };
}

// a black twin-engine bomber of the Hudson's shape, built facing +x, origin under the wing at ground level. Tail wheel on the ground: nose up a little.
export function bomber(SC, o = {}) {
  const root = new THREE.Group(); SC.add(root); const g = new THREE.Group(); root.add(g);
  const K = o.color ?? 0x23262C, KD = 0x17191E, GL = new THREE.MeshToonMaterial({ color: 0x9CC4D8, transparent: true, opacity: 0.78 });
  const prof = [[0, -6.9], [0.22, -6.8], [0.42, -5.5], [0.66, -3.4], [0.88, -1.0], [0.96, 0.8], [0.94, 2.8], [0.82, 4.4], [0.6, 5.6], [0.34, 6.4], [0.06, 6.75]].map(([r, y]) => new THREE.Vector2(r, y));
  const fus = mesh(new THREE.LatheGeometry(prof, 28), toon(K), { r: [0, 0, -Math.PI / 2], to: g }); outline(fus, 0.02);
  fus.scale.set(1, 1, 1.12);    // a little deeper than wide
  mesh(new THREE.SphereGeometry(0.62, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), GL, { p: [5.6, 0.02, 0], r: [0, 0, -Math.PI / 2], s: [1.25, 1, 1], to: g });
  const can = mesh(new THREE.SphereGeometry(0.62, 20, 12), GL, { p: [3.6, 0.72, 0], s: [1.9, 0.62, 0.95], to: g }); outline(can, 0.03);
  const turret = mesh(new THREE.SphereGeometry(0.46, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), GL, { p: [-3.6, 0.8, 0], to: g });
  // wings: two tapered halves with a little dihedral
  const wingGeo = (() => { const s = new THREE.Shape(); s.moveTo(-1.6, 0); s.lineTo(1.25, 0); s.lineTo(0.75, 9.8); s.quadraticCurveTo(0.1, 10.25, -0.55, 9.8); s.lineTo(-1.6, 0); const e = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); e.rotateX(Math.PI / 2); e.translate(0, 0.11, 0); return e; })();
  [-1, 1].forEach(sz => { const w = mesh(wingGeo, toon(K), { p: [0.6, -0.15, 0], to: g }); outline(w, 0.012); w.scale.z = -sz; w.rotation.x = sz * 0.06; });
  // engine nacelles with cowlings and three-blade propellers; the prop group spins about x
  const props = [];
  [-1, 1].forEach(sz => {
    const n = new THREE.Group(); n.position.set(1.4, -0.12, sz * 2.75); g.add(n);
    outline(mesh(new THREE.CapsuleGeometry(0.56, 2.6, 6, 18), toon(K), { r: [0, 0, Math.PI / 2], p: [-0.2, 0, 0], to: n }), 0.02);
    mesh(new THREE.TorusGeometry(0.58, 0.1, 8, 22), toon(0x3A3E46), { p: [1.35, 0, 0], r: [0, Math.PI / 2, 0], to: n });
    mesh(new THREE.CircleGeometry(0.5, 22), toon(0x111216), { p: [1.38, 0, 0], r: [0, Math.PI / 2, 0], to: n });
    const p = new THREE.Group(); p.position.set(1.62, 0, 0); n.add(p);
    mesh(new THREE.ConeGeometry(0.22, 0.5, 14), toon(0x2E3138), { r: [0, 0, -Math.PI / 2], p: [0.12, 0, 0], to: p });
    for (let k = 0; k < 3; k++) { const b = box(0.06, 1.55, 0.22, 0x15161A, { to: p }); b.geometry.translate(0, 0.8, 0); b.rotation.x = k * Math.PI * 2 / 3; }
    const disc = mesh(new THREE.CircleGeometry(1.65, 40), new THREE.MeshBasicMaterial({ color: 0xC8D2DC, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }), { r: [0, Math.PI / 2, 0], p: [0.02, 0, 0], cast: false, recv: false, to: p });
    props.push({ p, disc });
    // main gear: strut and wheel under the nacelle
    const strut = cyl(0.09, 0.09, 1.1, 0x2A2C30, { p: [0.4, -0.9, 0], to: n }, 8);
    const wheel = mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.34, 22), toon(0x121316), { p: [0.4, -1.55, 0], r: [Math.PI / 2, 0, 0], to: n }); outline(wheel, 0.03);
    mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.36, 16), toon(0x6A6E76), { p: [0.4, -1.55, 0], r: [Math.PI / 2, 0, 0], to: n });
  });
  // tail: tailplane and two oval fins
  outline(box(1.5, 0.14, 7.6, K, { p: [-6.1, 0.32, 0], to: g }), 0.02);
  const finGeo = (() => { const s = new THREE.Shape(); s.absellipse(0, 0, 0.95, 1.35, 0, Math.PI * 2); const e = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); e.translate(0, 0, -0.06); return e; })();
  [-1, 1].forEach(sz => outline(mesh(finGeo, toon(K), { p: [-6.3, 0.75, sz * 3.8], to: g }), 0.02));
  cyl(0.05, 0.05, 0.6, 0x2A2C30, { p: [-6.2, -0.55, 0], to: g }, 6); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), toon(0x121316), { p: [-6.2, -0.9, 0], r: [Math.PI / 2, 0, 0], to: g });
  // pose: wheels on the ground, nose up about 7 degrees
  g.rotation.z = 0.12; g.position.set(0, 2.05, 0);
  // exhaust and prop-wash snow: a few soft sprites behind each engine
  const wash = []; const wr = rnd(5);
  for (let i = 0; i < 26; i++) { const s = glow(0xFFFFFF, 1, { a: 0 }); s.material.blending = THREE.NormalBlending; root.add(s); wash.push({ s, ph: wr(), side: i % 2 ? 1 : -1, dz: (wr() - 0.5) * 2.2, sz: 0.8 + wr() * 1.6 }); }
  function tick(t, o2 = {}) {
    const rpm = o2.rpm ?? 1; props.forEach((P, i) => { P.p.rotation.x = t * 38 * rpm + i; P.disc.material.opacity = clamp(rpm) * 0.28; });
    const wa = o2.wash ?? 0.75;
    wash.forEach(w => { const k = (t * 0.9 * (0.6 + rpm) + w.ph) % 1; w.s.position.set(2.6 - k * 11, 0.2 + k * 0.9, w.side * 2.75 + w.dz * (1 + k)); const sc = w.sz * (0.6 + k * 2.2); w.s.scale.set(sc, sc * 0.6, 1); w.s.material.opacity = wa * 0.55 * Math.sin(Math.PI * k); });
  }
  // world points of the two main wheels (for the ropes)
  const wheelPts = () => [-1, 1].map(sz => { const v = V(1.8, -1.2, sz * 2.75); g.localToWorld(v); return v; });
  return { root, g, tick, wheelPts, props };
}

// a horse in harness, built facing +x, origin on the ground under the body. walk(t) moves the legs; o.c body colour, o.m mane colour.
export function horse(SC, o = {}) {
  const root = new THREE.Group(); SC.add(root);
  const C = o.c ?? 0x7A4A2C, M = o.m ?? 0x2A1A12, mat = toon(C);
  const body = mesh(new THREE.CapsuleGeometry(0.42, 1.05, 8, 18), mat, { r: [0, 0, Math.PI / 2], p: [0, 1.32, 0], s: [1, 1, 0.92], to: root }); outline(body, 0.04);
  const neck = new THREE.Group(); neck.position.set(0.62, 1.5, 0); neck.rotation.z = -0.75; root.add(neck);
  outline(mesh(new THREE.CapsuleGeometry(0.22, 0.62, 6, 14), mat, { p: [0, 0.38, 0], s: [1.15, 1, 0.85], to: neck }), 0.05);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0); head.rotation.z = 1.55; neck.add(head);
  outline(mesh(new THREE.CapsuleGeometry(0.16, 0.42, 6, 12), mat, { p: [0, 0.22, 0], s: [1.05, 1, 0.9], to: head }), 0.06);
  mesh(new THREE.SphereGeometry(0.15, 12, 8), toon(0x5A3420), { p: [0, 0.5, 0], s: [1.1, 0.8, 1], to: head });
  [-1, 1].forEach(sz => { mesh(new THREE.ConeGeometry(0.05, 0.16, 6), mat, { p: [-0.1, 0.02, sz * 0.08], r: [0, 0, 1.1], to: head }); sph(0.035, 0x111111, { p: [0.02, 0.12, sz * 0.13], to: head }, 8); });
  // mane, tail, blaze
  for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(0.1, 0.16, 0.08), toon(M), { p: [-0.2, 0.1 + k * 0.14, 0], r: [0, 0, 0.2], to: neck });
  const tail = cyl(0.04, 0.12, 0.75, M, { p: [-0.98, 1.05, 0], r: [0, 0, -0.35], to: root }, 8);
  // collar and hames, a blanket strap
  mesh(new THREE.TorusGeometry(0.27, 0.075, 8, 18), toon(0x3A2418), { p: [0.66, 1.46, 0], r: [0, Math.PI / 2, -0.72], s: [1, 1.25, 1], to: root });
  box(0.12, 0.88, 0.86, 0x8A2E2A, { p: [-0.05, 1.32, 0], to: root });
  // legs: a hip pivot with upper and lower leg and a dark hoof
  const legs = [];
  [[0.5, 1], [0.5, -1], [-0.5, 1], [-0.5, -1]].forEach(([x, sz], i) => {
    const hip = new THREE.Group(); hip.position.set(x, 1.12, sz * 0.22); root.add(hip);
    outline(cyl(0.1, 0.08, 0.6, C, { p: [0, -0.3, 0], to: hip }, 10), 0.06);
    const knee = new THREE.Group(); knee.position.set(0, -0.6, 0); hip.add(knee);
    cyl(0.065, 0.06, 0.44, C, { p: [0, -0.22, 0], to: knee }, 8);
    mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.1, 10), toon(0x1E1A18), { p: [0, -0.47, 0], to: knee });
    mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.1, 10), toon(0xEDEAE2), { p: [0, -0.4, 0], to: knee });
    legs.push({ hip, knee, ph: [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i] });
  });
  const breath = glow(0xFFFFFF, 0.5, { a: 0 }); breath.material.blending = THREE.NormalBlending; root.add(breath);
  function pose(t, o2 = {}) {
    const w = o2.walk ?? 0, lean = o2.lean ?? 0;
    legs.forEach(L => { const a = Math.sin(t * 6.5 + L.ph) * 0.42 * w; L.hip.rotation.z = a - lean * 0.35 * (L.hip.position.x > 0 ? -1 : 1) * 0; L.knee.rotation.z = Math.max(0, -Math.cos(t * 6.5 + L.ph)) * 0.7 * w; });
    root.position.y = Math.abs(Math.sin(t * 6.5)) * 0.04 * w;
    body.rotation.x = 0; neck.rotation.z = -0.75 - lean * 0.35 + Math.sin(t * 3.2) * 0.04 * w; head.rotation.z = 1.55 + lean * 0.2;
    tail.rotation.x = Math.sin(t * 2.1) * 0.15;
    const bk = (t * 0.7 + (o2.ph ?? 0)) % 1; const hp = V(0.95 + bk * 0.5, 2.0 - lean * 0.25 - bk * 0.1, 0); breath.position.copy(hp); const bs = 0.25 + bk * 0.8; breath.scale.set(bs, bs * 0.7, 1); breath.material.opacity = 0.5 * Math.sin(Math.PI * bk) * (o2.breath ?? 1);
  }
  const hitch = () => { const v = V(-0.15, 1.3, 0); root.localToWorld(v); return v; };
  return { root, pose, hitch };
}

// a rope between two world points: a thin cylinder re-aimed every frame
export function rope(SC, color = 0xC9A66B, r = 0.035) {
  const m = mesh(new THREE.CylinderGeometry(r, r, 1, 6), toon(color), { cast: true, to: SC }); m.geometry.translate(0, 0.5, 0);
  const up = V(0, 1, 0);
  function set(a, b, sag = 0) {
    const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(up, d.normalize()); m.visible = true;
  }
  return { m, set };
}
