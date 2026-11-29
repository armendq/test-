// Dropped Pin, episode 1 sets: toy globe, ocean, orbit, seabed. All geometry is built here from primitives.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, lights, canvasTex, skyDome, glow, Toon, V, rnd, lerp, clamp } from './core.js';

export const NEMO = [-48.877, -123.393];
export const ISLES = [['Ducie Island', -24.68, -124.79], ['Motu Nui', -27.20, -109.45], ['Maher Island', -72.97, -126.37]];
// same mapping as THREE.SphereGeometry uv, so points land on the texture
export function ll(lat, lon, r = 1) { const phi = (lon + 180) / 360 * Math.PI * 2, th = (90 - lat) / 180 * Math.PI; return V(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r); }

export async function globeTexture() {
  const land = await (await fetch('./land110.json')).json();
  return canvasTex(4096, 2048, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f86c9'); gr.addColorStop(0.5, '#3f9fe0'); gr.addColorStop(1, '#2b7fc2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 3;
    for (let la = -60; la <= 60; la += 30) { g.beginPath(); g.moveTo(0, (90 - la) / 180 * h); g.lineTo(w, (90 - la) / 180 * h); g.stroke(); }
    for (let lo = -180; lo < 180; lo += 30) { g.beginPath(); g.moveTo((lo + 180) / 360 * w, 0); g.lineTo((lo + 180) / 360 * w, h); g.stroke(); }
    g.fillStyle = '#F2D9A0'; g.strokeStyle = '#9A6B3A'; g.lineWidth = 5; g.lineJoin = 'round';
    for (const f of land.features) {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      for (const poly of polys) { g.beginPath(); for (const ring of poly) { ring.forEach(([lo, la], i) => { const x = (lo + 180) / 360 * w, y = (90 - la) / 180 * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fill(); g.stroke(); }
    }
    g.fillStyle = '#F6F8FC'; g.fillRect(0, h * 0.925, w, h * 0.075);      // toy ice cap in the south
  });
}

export function makeGlobe(tex, r) {
  const grp = new THREE.Group();
  const ball = mesh(new THREE.SphereGeometry(r, 96, 64), new THREE.MeshToonMaterial({ map: tex }), { to: grp });
  grp.userData.ball = ball; grp.userData.r = r; return grp;
}
export function makePin(s = 1) {
  const g = new THREE.Group();
  cyl(0.022 * s, 0.008 * s, 0.9 * s, toon(0xC9D1E0), { p: [0, 0.45 * s, 0], to: g }, 8);
  sph(0.17 * s, toon(0xE8413A), { p: [0, 0.98 * s, 0], to: g }); sph(0.05 * s, flat(0xFFD6D0), { p: [-0.06 * s, 1.06 * s, 0.1 * s], to: g, cast: false });
  return g;
}
// orient a group so its +Y axis follows the outward normal at a surface point
export function stand(obj, p) { obj.position.copy(p); obj.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); }
export function arc(a, b, r, lift, radius, color) {
  const pts = []; const A = a.clone().normalize(), B = b.clone().normalize(); const om = Math.acos(clamp(A.dot(B), -1, 1));
  for (let i = 0; i <= 48; i++) { const k = i / 48; const p = A.clone().multiplyScalar(Math.sin((1 - k) * om) / Math.sin(om)).add(B.clone().multiplyScalar(Math.sin(k * om) / Math.sin(om))); pts.push(p.multiplyScalar(r + lift * Math.sin(Math.PI * k))); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, radius, 8, false);
  const m = new THREE.Mesh(geo, flat(color)); m.userData.n = geo.index.count; m.userData.pts = pts; return m;
}

// ---------- ocean
export const wave = (x, z, t) => 0.20 * Math.sin(0.33 * x + 1.25 * t) + 0.15 * Math.sin(0.26 * z - 1.05 * t + 1.7) + 0.07 * Math.sin(0.8 * x + 0.62 * z + 2.0 * t);
export function makeOcean(scene) {
  const geo = new THREE.PlaneGeometry(120, 120, 150, 150); geo.rotateX(-Math.PI / 2);
  const col = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const sea = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: null })); sea.receiveShadow = true; scene.add(sea);
  const far = mesh(new THREE.CircleGeometry(900, 48), flat(0x1c6fb5), { r: [-Math.PI / 2, 0, 0], p: [0, -0.35, 0], to: scene, cast: false });
  const deep = new THREE.Color(0x155fa3), lite = new THREE.Color(0x49a9e8), foam = new THREE.Color(0xdff3ff), c = new THREE.Color();
  sea.userData.far = far;
  sea.userData.tint = (d, l) => { deep.set(d); lite.set(l); };
  sea.userData.update = (t) => {
    const p = geo.attributes.position, nm = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = wave(x, z, t); p.setY(i, y);
      const dx = 0.066 * Math.cos(0.33 * x + 1.25 * t) + 0.056 * Math.cos(0.8 * x + 0.62 * z + 2.0 * t), dz = 0.039 * Math.cos(0.26 * z - 1.05 * t + 1.7) + 0.0434 * Math.cos(0.8 * x + 0.62 * z + 2.0 * t), il = 1 / Math.hypot(dx, 1, dz); nm.setXYZ(i, -dx * il, il, -dz * il);
      const k = clamp((y + 0.4) / 0.8); c.copy(deep).lerp(lite, k); if (y > 0.3) c.lerp(foam, clamp((y - 0.3) / 0.12) * 0.75);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    p.needsUpdate = true; geo.attributes.color.needsUpdate = true; nm.needsUpdate = true;
  };
  return sea;
}
export function makeBoat() {
  const g = new THREE.Group(); const hull = new THREE.Shape(); hull.moveTo(-1.5, 0); hull.quadraticCurveTo(-1.7, 0.75, -1.9, 0.8); hull.lineTo(1.9, 0.8); hull.quadraticCurveTo(1.7, 0.2, 1.1, 0); hull.closePath();
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 1.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hg.translate(0, 0, -0.65);
  mesh(hg, toon(0xE2504A), { to: g }); box(3.5, 0.12, 1.36, toon(0xFFF1D6), { p: [0, 0.82, 0], to: g }); box(0.9, 0.5, 0.9, toon(0xFFF1D6), { p: [0.5, 1.12, 0], to: g }); box(1.0, 0.1, 1.0, toon(0x2B3A67), { p: [0.5, 1.42, 0], to: g });
  cyl(0.04, 0.04, 1.5, toon(0x8A5A3A), { p: [-0.9, 1.6, 0], to: g }, 8);
  const fl = mesh(new THREE.PlaneGeometry(0.7, 0.42), flat(0xFFD23F, { side: THREE.DoubleSide }), { p: [-0.53, 2.1, 0], to: g, cast: false });
  g.userData.flag = fl; return g;
}
export function makeRing(r = 0.72) {
  const tex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8413A'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  tex.wrapS = THREE.RepeatWrapping; const m = mesh(new THREE.TorusGeometry(r, r * 0.3, 14, 40), new THREE.MeshToonMaterial({ map: tex }), { r: [Math.PI / 2, 0, 0] }); return m;
}
export function makeBuoy(text) {
  const g = new THREE.Group(); cyl(0.5, 0.62, 0.5, toon(0xE8413A), { p: [0, 0.1, 0], to: g }); cyl(0.07, 0.07, 2.4, toon(0xF4F6FA), { p: [0, 1.4, 0], to: g }, 8);
  const tex = canvasTex(512, 200, (c, w, h) => { c.fillStyle = '#FFF1D6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1b2f'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#1b1b2f'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4); });
  mesh(new THREE.PlaneGeometry(2.3, 0.9), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), { p: [0, 2.35, 0.08], to: g, cast: false });
  sph(0.14, flat(0xFFD23F), { p: [0, 2.95, 0], to: g, cast: false }); return g;
}
export function makeCloud(seed) {
  const g = new THREE.Group(), r = rnd(seed); const m = flat(0xffffff, { fog: false });
  for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(1.6 + r() * 1.6, 14, 10), m, { p: [(i - 2) * 2.1, r() * 0.9, r() * 1.2], s: [1, 0.62, 0.7], to: g, cast: false, recv: false });
  return g;
}

// ---------- spacecraft
export function makeISS() {
  const g = new THREE.Group(); const white = toon(0xEEF1F6), gray = toon(0xA9B2C3), gold = toon(0xD9A441), blue = toon(0x2E4E9A);
  box(10.4, 0.34, 0.34, gray, { to: g });
  for (const x of [-4.7, -3.3, 3.3, 4.7]) for (const s of [-1, 1]) {
    mesh(new THREE.BoxGeometry(1.05, 0.05, 3.3), blue, { p: [x, 0, s * 2.05], to: g }); mesh(new THREE.BoxGeometry(0.08, 0.07, 3.3), gold, { p: [x, 0.03, s * 2.05], to: g });
    for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(1.05, 0.06, 0.04), gold, { p: [x, 0.02, s * (0.6 + k * 0.72)], to: g, cast: false });
  }
  for (const x of [-1.5, 1.5]) mesh(new THREE.BoxGeometry(0.9, 0.04, 2.0), white, { p: [x, -0.1, -1.3], r: [0.5, 0, 0], to: g });
  cyl(0.46, 0.46, 3.6, white, { r: [Math.PI / 2, 0, 0], p: [0, -0.5, 0.6], to: g }); cyl(0.4, 0.4, 2.2, white, { r: [0, 0, Math.PI / 2], p: [0, -0.5, -0.9], to: g });
  cyl(0.4, 0.4, 1.6, toon(0xDDE3EE), { r: [0, 0, Math.PI / 2], p: [0, -0.5, 1.9], to: g }); cyl(0.36, 0.36, 1.5, white, { p: [0, -1.2, 0.2], to: g });
  sph(0.44, white, { p: [0, -0.5, -1.25], to: g }); cone(0.4, 0.7, toon(0xC7CEDB), { r: [-Math.PI / 2, 0, 0], p: [0, -0.5, 2.75], to: g });
  for (const z of [-0.2, 0.7, 1.6]) sph(0.09, flat(0xFFE9A8), { p: [0.47, -0.45, z], to: g, cast: false });
  return g;
}
export function faceTex(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 16;
    if (kind === 'dead') { for (const x of [84, 172]) { g.beginPath(); g.moveTo(x - 24, 84); g.lineTo(x + 24, 132); g.moveTo(x + 24, 84); g.lineTo(x - 24, 132); g.stroke(); } g.beginPath(); g.arc(128, 204, 34, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.fillStyle = '#F2748A'; g.beginPath(); g.ellipse(150, 196, 16, 24, 0.2, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); }
    else { g.fillStyle = '#1b1b2f'; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 108, 20, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 150, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  });
}
export function makeCraft() {
  const g = new THREE.Group(); const body = cyl(0.62, 0.62, 1.9, toon(0xDDE3EE), { r: [0, 0, Math.PI / 2], to: g }); cyl(0.5, 0.62, 0.3, toon(0x8B94A8), { r: [0, 0, Math.PI / 2], p: [-1.1, 0, 0], to: g });
  cone(0.34, 0.5, toon(0x4A5578), { r: [0, 0, Math.PI / 2], p: [-1.45, 0, 0], to: g });
  for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(0.9, 0.04, 1.7), toon(0x2E4E9A), { p: [0.1, 0, s * 1.55], to: g }); mesh(new THREE.BoxGeometry(0.06, 0.06, 0.4), toon(0xA9B2C3), { p: [0.1, 0, s * 0.72], to: g }); }
  mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: faceTex('dead'), transparent: true }), { p: [1.0, 0, 0], r: [0, Math.PI / 2, 0], to: g, cast: false });
  mesh(new THREE.CircleGeometry(0.6, 24), toon(0xF4F6FA), { p: [0.955, 0, 0], r: [0, Math.PI / 2, 0], to: g, cast: false });
  return g;
}
export function makeTug() {
  const g = new THREE.Group(); cyl(0.42, 0.42, 0.9, toon(0x2B3248), { r: [Math.PI / 2, 0, 0], to: g }); cone(0.42, 0.7, toon(0xF4F6FA), { r: [-Math.PI / 2, 0, 0], p: [0, 0, -0.8], to: g });
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.9, 0.04, 0.5), toon(0x2E4E9A), { p: [s * 0.85, 0, 0.1], to: g });
  g.userData.fire = glow(0xFFB45A, 0.1, { p: [0, 0, 0.9], to: g }); return g;
}
export function makeCity(seed = 5) {
  const g = new THREE.Group(), r = rnd(seed); mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 32), toon(0x7BC47F), { p: [0, 0.02, 0], to: g });
  const cols = [0xFFD6A5, 0xFDFFB6, 0xCAFFBF, 0xBDE0FE, 0xFFC6FF, 0xFFADAD];
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 1.9, hh = 0.5 + r() * 1.5, w = 0.34 + r() * 0.3; box(w, hh, w, toon(cols[i % 6]), { p: [Math.cos(a) * d, hh / 2 + 0.08, Math.sin(a) * d], to: g }); }
  return g;
}
export function starfield(scene, n = 900, R = 500, seed = 3) {
  const r = rnd(seed), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); pos[i * 3] = Math.cos(a) * s * R; pos[i * 3 + 1] = u * R; pos[i * 3 + 2] = Math.sin(a) * s * R; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, fog: false })); scene.add(pts); return pts;
}

// ---------- seabed
export function makeSeabed(scene) {
  const geo = new THREE.PlaneGeometry(90, 50, 120, 60); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.22 * Math.sin(x * 0.5 + z * 0.3) + 0.14 * Math.sin(x * 1.3 - z * 0.9) + (z < -8 ? (-8 - z) * 0.16 : 0)); }
  geo.computeVertexNormals(); const sand = new THREE.Mesh(geo, toon(0xC7B98E)); sand.receiveShadow = true; scene.add(sand);
  const r = rnd(11), rock = toon(0x5E6E86);
  for (let i = 0; i < 26; i++) mesh(new THREE.DodecahedronGeometry(0.25 + r() * 0.7, 0), rock, { p: [-32 + r() * 64, 0.1, -9 + r() * 12], r: [r() * 3, r() * 3, r() * 3], to: scene });
  for (let i = 0; i < 16; i++) { const x = -30 + r() * 60, z = -7 + r() * 3.5, hgt = 0.8 + r() * 1.6; for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(0.03, 0.06, hgt * (0.7 + k * 0.15), 5), toon(0x3FA98C), { p: [x + k * 0.16, hgt * 0.4, z], r: [0, 0, (k - 1) * 0.16], to: scene, cast: false }); }
  return sand;
}
export function makeWrecks(scene) {
  const r = rnd(29), mats = [toon(0xE6EBF1), toon(0xF4F6FA), toon(0xC3CCD8), toon(0xE0824A), toon(0x4F78C9)], out = [];
  const piece = (x, z, kind) => {
    const g = new THREE.Group(); const m = mats[Math.floor(r() * 3)];
    if (kind === 0) cyl(0.55, 0.55, 2.2, m, { r: [0, 0, Math.PI / 2 + (r() - 0.5) * 0.5], p: [0, 0.4, 0], to: g });
    else if (kind === 1) { cone(0.6, 1.0, mats[3], { p: [0, 0.4, 0], r: [0.5 + r(), 0, r()], to: g }); }
    else if (kind === 2) { mesh(new THREE.BoxGeometry(1.9, 0.05, 0.9), mats[4], { p: [0, 0.35, 0], r: [0.4, r(), 0.5], to: g }); mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), mats[2], { p: [0, 0.3, 0], to: g }); }
    else if (kind === 3) sph(0.55, m, { p: [0, 0.3, 0], to: g });
    else { box(2.4, 0.2, 0.2, mats[2], { p: [0, 0.3, 0], r: [0, r(), 0.25], to: g }); box(0.2, 0.2, 1.2, mats[2], { p: [0.6, 0.35, 0], r: [0.2, 0, 0], to: g }); }
    if (kind === 3) { mesh(new THREE.SphereGeometry(0.75, 20, 10, 0, 6.283, 0, 1.1), toon(0xF4F6FA, { side: THREE.DoubleSide }), { p: [0.2, 1.0, 0], r: [2.4, 0, 0.5], to: g }); cyl(0.04, 0.04, 0.9, mats[2], { p: [0.1, 0.7, 0], r: [0, 0, 0.4], to: g }, 6); }
    g.position.set(x, 0, z); g.rotation.y = r() * 6.28; g.scale.setScalar(1.25); scene.add(g); out.push(g);
  };
  let k = 0; for (let x = -14; x <= 3.5; x += 1.55) { piece(x + r() * 0.6, -3.6 + r() * 4.4, k++ % 5); if (r() > 0.45) piece(x + 0.7, -6 + r() * 2, k++ % 5); }
  // the big station module at the end of the row
  const mir = new THREE.Group(); const w = toon(0xD5DCE6);
  cyl(1.25, 1.25, 5.2, w, { r: [0, 0, Math.PI / 2 - 0.12], p: [0, 1.25, 0], to: mir }); sph(1.25, w, { p: [2.55, 0.95, 0], to: mir }); cyl(0.8, 1.25, 0.9, toon(0x9FB0BF), { r: [0, 0, Math.PI / 2 - 0.12], p: [-3.0, 1.62, 0], to: mir });
  cyl(0.7, 0.7, 2.4, w, { p: [0.6, 2.6, -0.2], r: [0.35, 0, 0.2], to: mir });
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(1.5, 0.06, 3.4), mats[4], { p: [-0.8, 1.6 + s * 0.2, s * 2.7], r: [s * 0.5, 0.2, 0], to: mir });
  for (const x of [-1.6, -0.4, 0.8]) sph(0.2, flat(0x1b2b4a), { p: [x, 1.55 - x * 0.12, 1.2], to: mir, cast: false });
  mir.position.set(9.5, 0, -3.2); mir.rotation.y = -0.35; scene.add(mir); out.mir = mir; return out;
}
export function makeFish(color = '#FF9F45') {
  const tex = canvasTex(256, 160, (g) => { g.lineJoin = 'round'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; g.fillStyle = color; g.beginPath(); g.ellipse(112, 80, 78, 46, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(182, 80); g.lineTo(240, 40); g.lineTo(240, 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(74, 68, 15, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#1b1b2f'; g.beginPath(); g.arc(70, 68, 7, 0, 7); g.fill(); });
  return mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }), { cast: false });
}
export { Toon, lights, skyDome, glow, toon, flat, mesh, box, cyl, sph, cone };
export function canvasTexField() {
  return canvasTex(1100, 490, (g, w, h) => { g.fillStyle = '#2E9E5B'; g.fillRect(0, 0, w, h); g.fillStyle = '#278A4F'; for (let i = 0; i < 11; i += 2) g.fillRect(100 + i * 82, 0, 82, h); g.fillStyle = '#1F7743'; g.fillRect(0, 0, 100, h); g.fillRect(w - 100, 0, 100, h);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); for (let i = 0; i <= 11; i++) { g.beginPath(); g.moveTo(100 + i * 81.8, 6); g.lineTo(100 + i * 81.8, h - 6); g.stroke(); } });
}
