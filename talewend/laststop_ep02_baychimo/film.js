// LAST STOP 2: the SS Baychimo, 1931 (Talewend, card LS-B1). window.frame(t) paints one frame onto #out.
// The record builds the world: frame 0 is the last record of the ship in her place (the night of 26 November 1931),
// each later sighting is an island of world in black void, and nothing nobody observed is animated. No person is shown
// as more than a faceless silhouette. 1 unit = 1 metre.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, std, basic, mesh, box, cyl, sph, canvasTex, glow, glowTex, camera, aim, project,
  nightScene, sea, silhouette, points, paperTex, typed, stampTex, fragment, voidScene, setCaptions, chip, typeOn, verdict, boardTex, finish, paint,
  AMBER, AMBER_HEX, BONE, INK, TYPE, HEAD, SANS } from './core.js';

await document.fonts.ready;
const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const cam = camera(38);
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k), roll);
const at = (v) => project(v, cam);

// ===================================================================================== kit pieces for this film
function iceField(o = {}) {          // pack ice: a faceted plane with pressure bumps
  const size = o.size ?? 900, n = o.n ?? 150; const geo = new THREE.PlaneGeometry(size, size, n, n); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, r = rnd(o.seed ?? 5);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, (o.amp ?? 1) * (0.5 * Math.sin(x * 0.05 + 1) * Math.sin(z * 0.043) + 0.35 * Math.sin(x * 0.17 + z * 0.11) + (r() - 0.5) * (o.rough ?? 0.6))); }
  geo.computeVertexNormals(); const m = mesh(geo, std(o.color ?? 0x93AEB6, { roughness: 0.92, flatShading: true }));
  m.userData.h = (x, z) => { const lx = x - m.position.x, lz = z - m.position.z; return m.position.y + (o.amp ?? 1) * (0.5 * Math.sin(lx * 0.05 + 1) * Math.sin(lz * 0.043) + 0.35 * Math.sin(lx * 0.17 + lz * 0.11)); };
  return m;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function rubble(n, seed, place, o = {}) {      // scattered ice blocks: place(r, i) -> [x, y, z, sx, sy, sz, ry]
  const r = rnd(seed); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(o.color ?? 0xA9C3C9, { roughness: 0.85, flatShading: true }), n);
  const data = []; for (let i = 0; i < n; i++) { const d = place(r, i); if (d.length < 8) d.push(0); d.push(r() * 0.9 - 0.45, r() * 0.9 - 0.45); data.push(d); }
  im.userData.data = data;
  im.userData.set = (k = 1) => { data.forEach((d, i) => { const th = d[7] ?? 0; const g = k >= 1 ? 1 : ease(seg(k, th, th + 0.22));
    _e.set(d[8] * g, d[6], d[9] * g); _q.setFromEuler(_e); _p.set(d[0], lerp(d[1] - d[4] * 1.2, d[1], g), d[2]); _s.set(d[3], d[4] * Math.max(g, 0.001), d[5]); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; };
  im.userData.set(1); im.frustumCulled = false; return im;
}
// the ridge of crushed ice that stood where the ship had been: about fifty feet (15 m) high, built block by block (k = growth)
function makeRidge(seed = 71) {
  return rubble(380, seed, (r, i) => { const u = (r() + r() + r()) / 3 * 2 - 1, v = (r() + r()) / 2 * 2 - 1; const x = u * 52, z = v * 13; const prof = Math.exp(-(u * u) * 2.2) * Math.exp(-(v * v) * 3.0);
    const top = 15.5 * prof; const y = r() * top; const s = 2 + r() * 4.5 * (1 - y / 18); return [x, y, z, s * (0.8 + r()), s * (0.5 + r() * 0.7), s * (0.8 + r()), r() * 6.3, clamp(y / 15.5) * 0.78]; }, { color: 0xB4CDD3 });
}
// a generic small steel cargo steamer, 70 m long (not a reconstruction of the builder's plans); no lights: her crew is ashore
function steamer(o = {}) {
  const S = new THREE.Group(); const upC = o.rust ? 0x4B3024 : 0x14181B, lowC = o.rust ? 0x6A3220 : 0x5A2A1E;
  const plan = (b) => { const s = new THREE.Shape(); s.moveTo(-35, 0); s.quadraticCurveTo(-35, 4.4 * b, -30, 5.2 * b); s.lineTo(16, 5.5 * b); s.quadraticCurveTo(29, 5.0 * b, 35.5, 0); s.quadraticCurveTo(29, -5.0 * b, 16, -5.5 * b); s.lineTo(-30, -5.2 * b); s.quadraticCurveTo(-35, -4.4 * b, -35, 0); return s; };
  const low = new THREE.ExtrudeGeometry(plan(1), { depth: 4.6, bevelEnabled: false, curveSegments: 10, steps: 5 }); low.rotateX(-Math.PI / 2); low.translate(0, -4.6, 0);
  const lp = low.attributes.position; for (let i = 0; i < lp.count; i++) { const k = clamp((lp.getY(i) + 4.6) / 4.6); lp.setZ(i, lp.getZ(i) * (0.3 + 0.7 * Math.sqrt(k))); lp.setX(i, lp.getX(i) * (0.95 + 0.05 * k)); } low.computeVertexNormals();
  mesh(low, std(lowC, { roughness: 0.9 }), { to: S });
  const up = new THREE.ExtrudeGeometry(plan(1), { depth: 4.2, bevelEnabled: false, curveSegments: 10 }); up.rotateX(-Math.PI / 2);
  mesh(up, [std(0x3B342C, { roughness: 1 }), std(upC, { roughness: 0.75 })], { to: S });
  const white = std(o.rust ? 0x8E8576 : 0xA9A69A, { roughness: 0.8 }), dark = std(0x0E1012, { roughness: 0.9 });
  box(11, 2.2, 10.4, std(upC, { roughness: 0.75 }), { p: [29, 5.3, 0], s: [1, 1, 0.82], to: S });                       // forecastle
  box(9, 2.4, 10.2, std(upC, { roughness: 0.75 }), { p: [-30, 5.4, 0], s: [1, 1, 0.86], to: S });                      // poop
  box(13, 3.0, 9.6, white, { p: [1, 5.7, 0], to: S }); box(9, 2.6, 8.4, white, { p: [2.5, 8.5, 0], to: S }); box(6.5, 2.3, 7.2, white, { p: [3.4, 10.9, 0], to: S });   // bridge house
  box(10, 2.4, 7.5, white, { p: [-11, 5.4, 0], to: S });                                                         // engine casing
  cyl(1.7, 1.9, 8.5, std(o.rust ? 0x6B4A2E : 0x9A7740, { roughness: 0.7 }), { p: [-10.5, 10.6, 0], to: S }, 16); cyl(1.75, 1.75, 1.8, dark, { p: [-10.5, 14.2, 0], to: S }, 16);   // funnel
  for (const x of [17, -21]) { cyl(0.28, 0.38, 19, dark, { p: [x, 13.6, 0], to: S }, 8); cyl(0.16, 0.2, 13, dark, { p: [x + 4.6, 9.2, 0], r: [0, 0, 0.78], to: S }, 6); cyl(0.16, 0.2, 13, dark, { p: [x - 4.6, 9.2, 0], r: [0, 0, -0.78], to: S }, 6); }
  for (const x of [10.5, 23, -18, -24.5]) box(5, 0.7, 5.6, std(0x2A2620, { roughness: 1 }), { p: [x, 4.5, 0], to: S });          // hatches
  for (const z of [-4.2, 4.2]) mesh(new THREE.SphereGeometry(1.1, 10, 6), white, { p: [-4.5, 7.4, z], s: [2.4, 0.7, 0.9], to: S });   // boats
  return S;
}
function figure(o = {}) {          // faceless figure in a hooded parka: no face, no likeness; origin at the feet, about 1.8 m tall
  const g = new THREE.Group(), m = o.mat ?? std(0x06080A, { roughness: 1 });
  for (const x of [-0.105, 0.105]) cyl(0.075, 0.085, 0.86, m, { p: [x, 0.43, 0], to: g }, 8);
  cyl(0.2, 0.235, 0.74, m, { p: [0, 1.17, 0], to: g }, 10); mesh(new THREE.SphereGeometry(1, 10, 8), m, { p: [0, 1.5, 0], s: [0.27, 0.13, 0.17], to: g });
  for (const sx of [-1, 1]) cyl(0.06, 0.07, 0.66, m, { p: [sx * 0.285, 1.2, 0.02], r: [0, 0, sx * 0.1], to: g }, 6);
  mesh(new THREE.SphereGeometry(0.15, 10, 8), m, { p: [0, 1.69, -0.01], s: [1, 1.08, 1.05], to: g }); cyl(0.14, 0.2, 0.16, m, { p: [0, 1.56, 0], to: g }, 8);
  g.scale.setScalar(o.s ?? 1); return g;
}
function snowCap(w, d, h, p, to) { return mesh(new THREE.SphereGeometry(1, 12, 8), std(0xC4D4D8, { roughness: 1 }), { p, s: [w, h, d], to }); }
// the house on the beach: tarpaulin over a lumber frame, hatch covers, one stovepipe (drawn from two lines of the record)
function makeHouse() {
  const G = new THREE.Group(); const tarp = std(0x3F3D30, { roughness: 1 }), tarp2 = std(0x33322A, { roughness: 1 }), wood = std(0x4E3D29, { roughness: 0.95 });
  box(5.2, 2.3, 9.4, tarp, { p: [0, 1.15, 0], to: G });
  for (const z of [-4.75, -2.4, 0, 2.4, 4.75]) for (const x of [-2.65, 2.65]) box(0.16, 2.5, 0.16, wood, { p: [x, 1.25, z], to: G });
  for (const x of [-2.65, 2.65]) box(0.12, 0.14, 9.7, wood, { p: [x, 2.34, 0], to: G });
  const roofL = box(3.0, 0.14, 9.9, tarp2, { p: [-1.33, 2.78, 0], r: [0, 0, 0.36], to: G }), roofR = box(3.0, 0.14, 9.9, tarp2, { p: [1.33, 2.78, 0], r: [0, 0, -0.36], to: G });
  box(2.95, 0.12, 9.6, std(0xBFD0D4, { roughness: 1 }), { p: [-1.36, 2.92, 0], r: [0, 0, 0.36], to: G }); box(2.95, 0.12, 9.6, std(0xBFD0D4, { roughness: 1 }), { p: [1.36, 2.92, 0], r: [0, 0, -0.36], to: G });
  for (let i = 0; i < 3; i++) box(1.9, 1.5, 0.1, std(0x5A4630, { roughness: 0.9 }), { p: [2.66, 0.85, -0.6 + i * 2.25], r: [0, Math.PI / 2, 0], to: G });   // hatch covers along the wall
  const win = box(0.05, 0.55, 0.8, basic(0xFFB648), { p: [2.72, 1.55, -1.9], to: G }); G.userData.win = win;
  box(0.07, 0.62, 0.06, wood, { p: [2.74, 1.55, -1.9], to: G }); box(0.07, 0.06, 0.86, wood, { p: [2.74, 1.55, -1.9], to: G });
  const door = box(0.08, 1.85, 0.95, basic(0xFFA63C), { p: [2.7, 0.95, -3.9], to: G }); G.userData.door = door;      // the open door, lit from inside
  box(0.06, 2.05, 1.15, wood, { p: [2.68, 1.03, -3.9], to: G });
  cyl(0.13, 0.13, 1.6, std(0x1C1C1C, { metalness: 0.5 }), { p: [-0.9, 3.5, 2.6], to: G }, 8);
  snowCap(1.6, 2.2, 0.5, [3.2, 0, 4.6], G); snowCap(2.6, 3.0, 0.9, [-3.0, 0, 3.0], G); snowCap(2.4, 1.6, 0.5, [1.2, 0, -5.6], G);
  for (let i = 0; i < 3; i++) cyl(0.3, 0.3, 0.88, std(0x2A2F33, { metalness: 0.4, roughness: 0.6 }), { p: [3.15 + (i % 2) * 0.62, 0.44, 0.6 + i * 0.5], to: G }, 10);   // drums
  box(1.2, 0.6, 0.8, wood, { p: [3.3, 0.3, 2.9], to: G });
  return G;
}
function wrapMove(P, tt, wind, box6) {            // snow that travels with the wind and wraps inside its box
  const { base, pos, n } = P.userData; const [x0, x1, y0, y1, z0, z1] = box6;
  for (let i = 0; i < n * 3; i += 3) { const j = i / 3, f = 0.7 + ((j * 37) % 17) / 28;
    pos[i] = x0 + (((base[i] - x0 + wind[0] * tt * f) % (x1 - x0)) + (x1 - x0)) % (x1 - x0);
    pos[i + 1] = y0 + (((base[i + 1] - y0 + wind[1] * tt * f + Math.sin(tt * 3 + j) * 0.25) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
    pos[i + 2] = z0 + (((base[i + 2] - z0 + wind[2] * tt * f) % (z1 - z0)) + (z1 - z0)) % (z1 - z0); }
  P.geometry.attributes.position.needsUpdate = true;
}

// ===================================================================================== BEACH: the night of 26 November 1931 and the days after
const NIGHTFOG = 0x1F3A42, DAYFOG = 0x40595F, NOONFOG = 0x3B565E;
const BEACH = nightScene({ density: 0.0026, fog: NIGHTFOG, bg: NIGHTFOG, hemi: 0.7 });
const moon = new THREE.DirectionalLight(0x8FC3CC, 0.55); moon.position.set(-120, 90, -260); BEACH.add(moon);
const pack = iceField({ seed: 5 }); pack.position.set(0, -1.2, -330); BEACH.add(pack); const packH = pack.userData.h;
const shoreH = (x, z) => -0.4 + clamp((z + 20) / 120) * 1.5 + 0.12 * Math.sin(x * 0.5);
const shore = (() => { const g = new THREE.PlaneGeometry(260, 150, 60, 34); g.rotateX(-Math.PI / 2); const p = g.attributes.position, r = rnd(9);
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, 0.1 + clamp((z + 60) / 120) * 1.5 + (r() - 0.5) * 0.14 + 0.12 * Math.sin(p.getX(i) * 0.5)); } g.computeVertexNormals();
  return mesh(g, std(0x8DA4AB, { roughness: 1, flatShading: true }), { p: [0, -0.5, 40], to: BEACH }); })();
BEACH.add(rubble(220, 12, (r) => { let x = (r() - 0.5) * 420, z = -60 - r() * 520; if (Math.abs(x - 36) < 60 && z > -330) x += x > 36 ? 70 : -70; const s = 1 + r() * 2.6; return [x, -1.0 + s * 0.2, z, s * (1 + r()), s * (0.4 + r() * 0.7), s * (1 + r()), r() * 6.3]; }));
const blink = glow(0x4F8F9A, 260, { a: 0.5, p: [40, 16, -470] }); BEACH.add(blink);
const house = makeHouse(); house.position.set(-3.6, -0.2, 5.5); house.rotation.y = -0.6; BEACH.add(house);
const winL = new THREE.PointLight(0xFFAE4A, 9, 22, 1.6); winL.position.set(0.1, 1.5, 5.4); BEACH.add(winL);
const doorL = new THREE.PointLight(0xFFA040, 13, 20, 1.6); doorL.position.set(1.5, 1.1, 3.6); BEACH.add(doorL);
const men = [figure({ s: 1.0 }), figure({ s: 1.04 }), figure({ s: 0.97 })]; const MEN0 = [V(1.9, 0, 2.2), V(3.3, 0, 0.9), V(4.7, 0, 2.4)].map(v => v.setY(shoreH(v.x, v.z) + 0.02));
men.forEach((m, i) => { m.position.copy(MEN0[i]); BEACH.add(m); });
const lantern = new THREE.Group(); BEACH.add(lantern); box(0.14, 0.22, 0.14, basic(0xFFC060), { to: lantern }); lantern.add(glow(0xFFB040, 1.6, { a: 0.85 }));
const lanL = new THREE.PointLight(0xFFA838, 40, 26, 1.5); lantern.add(lanL);
const SHIP0 = V(36, -1.3, -270);
const ship = steamer(); ship.position.copy(SHIP0); ship.rotation.set(0.0, 0.42, 0.035); BEACH.add(ship);
const ridge = makeRidge(); ridge.position.copy(SHIP0).add(V(0, -0.4, 0)); ridge.rotation.y = 0.42; BEACH.add(ridge);
// snow: frozen in the air at frame 0, then driven by the storm
const SNOWBOX = [-26, 30, 0, 11, -40, 24];
const snow = points(3400, 3, (r) => [SNOWBOX[0] + r() * 56, r() * 11, SNOWBOX[4] + r() * 64, 0, 0, 0], { color: 0xD9ECEF, size: 0.11, a: 0.85 }); BEACH.add(snow);
const snowWarm = points(700, 4, (r) => { const a = r() * 6.3, d = r() * 5.5; return [4.6 + Math.cos(a) * d, 0.2 + r() * 4.5, 2.0 + Math.sin(a) * d * 0.9, 0, 0, 0]; }, { color: 0xFFD49A, size: 0.1, a: 0.95 }); BEACH.add(snowWarm);
const smoke = points(160, 6, (r, i) => { const k = i / 160; return [-5.2 + k * 2.6 + (r() - 0.5) * 0.5 * (1 + k * 3), 4.9 + k * 2.2 + (r() - 0.5) * 0.4, 11.0 + (r() - 0.5) * 0.5 * (1 + k * 3), 0, 0, 0]; }, { color: 0x9FB2B5, size: 0.5, a: 0.22, add: false }); BEACH.add(smoke);
function beachState(mode, t) {
  const night = mode === 'night' || mode === 'storm', noon = mode === 'noon';
  BEACH.fog.color.set(night ? NIGHTFOG : noon ? NOONFOG : DAYFOG); BEACH.background.set(night ? NIGHTFOG : noon ? NOONFOG : DAYFOG);
  BEACH.fog.density = night ? 0.0026 : noon ? 0.0024 : 0.0034; BEACH.children[0].intensity = night ? 0.7 : noon ? 1.7 : 1.4; moon.intensity = night ? 0.55 : noon ? 1.6 : 1.2;
  ship.visible = night; ridge.visible = !night; men.forEach((m, i) => { m.visible = true; m.position.copy(MEN0[i]); });
  lantern.visible = true; lantern.position.set(MEN0[2].x + 0.42, MEN0[2].y + 0.95, MEN0[2].z - 0.2); blink.visible = night; lanL.intensity = 40; snowWarm.visible = night; smoke.visible = true;
  snow.material.opacity = 0.85; snow.material.size = 0.11; snow.visible = true; winL.intensity = 9; doorL.intensity = 13; house.userData.door.visible = true;
}

// ===================================================================================== ISLE: islands of record in the void
const ISLE = nightScene({ density: 0.006, fog: 0x000000, bg: 0x000000, hemi: 0.9, sky: 0x6FB0BA, ground: 0x0A1418 });
const iKey = new THREE.DirectionalLight(0xBFE6EC, 0.9); iKey.position.set(-80, 60, 40); ISLE.add(iKey);
const iBlink = glow(0x3F8794, 300, { a: 0.75 }); ISLE.add(iBlink);
const iWarm = new THREE.DirectionalLight(0xFFB060, 0); iWarm.position.set(90, 30, 120); ISLE.add(iWarm);
const iPack = iceField({ seed: 21, size: 700, n: 120, rough: 1.3, amp: 1.5 }); iPack.position.y = -0.8; ISLE.add(iPack);
const iWater = sea(ISLE, { size: 700, n: 90, amp: 0.25, color: 0x0B2C33 }); iWater.position.y = -0.5;
const iShip = steamer(); ISLE.add(iShip); const iShipR = steamer({ rust: true }); ISLE.add(iShipR);
const rough1 = rubble(420, 31, (r) => { const a = r() * 6.3, d = 14 + r() * 80; let x = 6 + Math.cos(a) * d * 1.5, z = -150 + Math.sin(a) * d * 0.8; if (z > -60) z = -60 - r() * 60; const s = z > -143 ? 0.7 + r() * 1.3 : 1.2 + r() * 3.2; return [x, -0.6 + s * 0.25, z, s * (1 + r()), s * (0.5 + r()), s * (1 + r()), r() * 6.3]; }); ISLE.add(rough1);
const wall2 = rubble(300, 33, (r) => { const x = (r() - 0.5) * 170, z = -52 + (r() - 0.5) * 14; const h = 7.5 * Math.exp(-Math.pow(x / 90, 2)) * (1 - 0.86 * Math.exp(-Math.pow((x - 3) / 17, 2))); const y = r() * h; const s = 1.6 + r() * 3.4; return [x, y, z, s * (1 + r()), s * (0.5 + r()), s * (1 + r()), r() * 6.3]; }); ISLE.add(wall2);
const lead = mesh(new THREE.CircleGeometry(1, 24), basic(0x020B0E), { r: [-Math.PI / 2, 0, 0], p: [1.6, 0.3, 3.0], s: [0.9, 0.45, 1], to: ISLE });
const fishers = [figure({ s: 1.0 }), figure({ s: 0.96 })]; fishers[0].position.set(0.45, 0.0, 3.4); fishers[1].position.set(2.75, 0.0, 3.0); fishers.forEach(f => ISLE.add(f));
const lines2 = [cyl(0.02, 0.02, 0.9, basic(0x1A1612), { p: [0.95, 1.0, 3.2], r: [0, 0, -0.9], to: ISLE }, 4), cyl(0.008, 0.008, 1.3, basic(0x8FA9B0), { p: [1.3, 0.62, 3.2], to: ISLE }, 4), cyl(0.02, 0.02, 0.9, basic(0x1A1612), { p: [2.25, 1.0, 2.8], r: [0, 0, 0.9], to: ISLE }, 4), cyl(0.008, 0.008, 1.3, basic(0x8FA9B0), { p: [1.9, 0.62, 2.8], to: ISLE }, 4)];
const trapper = figure({ s: 1.0 }); ISLE.add(trapper);
// 1933: the pan of ice she rode on, the small trading boat below, the rope ladder
const pan = (() => { const s = new THREE.Shape(); const r = rnd(44); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, d = (i % 2 ? 0.92 : 1.06) + r() * 0.1; const x = Math.cos(a) * 64 * d, y = Math.sin(a) * 30 * d; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 5.2, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.0, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); return mesh(g, std(0xB7D0D6, { roughness: 0.8, flatShading: true }), { p: [0, -3.4, 0], to: ISLE }); })();
const panTop = rubble(120, 45, (r) => { const a = r() * 6.3, d = 12 + r() * 44; const s = 1 + r() * 2.6; return [Math.cos(a) * d, 2.2 + s * 0.2, Math.sin(a) * d * 0.45, s * (1 + r()), s * (0.5 + r() * 0.6), s * (1 + r()), r() * 6.3]; }); ISLE.add(panTop);
const trader = (() => { const G = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-6, 0); s.quadraticCurveTo(-6, 1.7, -4, 1.9); s.lineTo(2.5, 1.9); s.quadraticCurveTo(5.5, 1.5, 6.6, 0); s.quadraticCurveTo(5.5, -1.5, 2.5, -1.9); s.lineTo(-4, -1.9); s.quadraticCurveTo(-6, -1.7, -6, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.6, 0); mesh(g, std(0xC9C2B0, { roughness: 0.7 }), { to: G });
  box(3.2, 1.5, 2.6, std(0x8E8676, { roughness: 0.8 }), { p: [-2.2, 2.0, 0], to: G }); box(0.9, 0.5, 0.05, basic(0xFFB648), { p: [-2.2, 2.2, -1.32], to: G }); cyl(0.09, 0.12, 7.5, std(0x1A1612), { p: [1.6, 4.9, 0], to: G }, 6); G.add(glow(0xFFB040, 3.5, { p: [-2.2, 2.3, -1.6], a: 0.5 })); return G; })(); ISLE.add(trader);
const ladder = new THREE.Group(); ISLE.add(ladder); for (const dx of [-0.28, 0.28]) cyl(0.035, 0.035, 9.4, basic(0xC9B48A), { p: [dx, 4.7, 0], to: ladder }, 4); for (let i = 0; i < 16; i++) box(0.62, 0.05, 0.05, basic(0xC9B48A), { p: [0, 0.5 + i * 0.57, 0], to: ladder });
const climber = figure({ s: 1.0 }); ISLE.add(climber);
const floes = rubble(90, 47, (r) => { const a = r() * 6.3, d = 20 + r() * 150; const s = 3 + r() * 9; return [Math.cos(a) * d * 1.2, -0.45, Math.sin(a) * d * 0.7 - 10, s * (1 + r()), 0.5, s * (0.6 + r()), r() * 6.3]; }, { color: 0xC4D9DD }); ISLE.add(floes);
const iMotes = points(900, 51, (r) => [(r() - 0.5) * 240, r() * 60, (r() - 0.5) * 240, (r() - 0.5) * 0.6, (r() - 0.5) * 0.2, (r() - 0.5) * 0.6], { color: 0xBFD8DA, size: 0.45, a: 0.5 }); ISLE.add(iMotes);
function isle(mode, t) {
  const m1 = mode === 1, m2 = mode === 2, m3 = mode === 3 || mode === 4;
  iPack.visible = !m3; iWater.visible = m3; rough1.visible = m1; wall2.visible = m2; lead.visible = m2; fishers.forEach(f => (f.visible = m2)); lines2.forEach(f => (f.visible = m2)); trapper.visible = m1;
  pan.visible = mode === 3; panTop.visible = mode === 3; trader.visible = m3; ladder.visible = mode === 3; climber.visible = mode === 3; iShip.visible = m1 || m2; iShipR.visible = mode === 3;
  ISLE.fog.density = m1 ? 0.0046 : m2 ? 0.0062 : 0.0036; ISLE.children[0].intensity = m1 ? 2.0 : m2 ? 2.4 : 2.2; iKey.intensity = m1 ? 1.6 : 2.0; iWarm.intensity = m3 ? 3.2 : m2 ? 0.5 : 0;
  ISLE.fog.color.set(m3 ? 0x04141A : 0x000000); ISLE.background = null; iBlink.visible = true; floes.visible = m3;
  iBlink.position.set(m1 ? 6 : m2 ? 4 : 0, m1 ? 22 : m2 ? 20 : 30, m1 ? -210 : m2 ? -150 : -70); iBlink.scale.setScalar(m1 ? 300 : m2 ? 230 : 330); iBlink.material.color.set(mode === 4 ? 0x52686C : m3 ? 0x7A6A4A : 0x3F8794); iBlink.material.opacity = mode === 4 ? 0.55 : m3 ? 0.6 : 0.75;
  if (m3) iWater.userData.wave(t * 0.7, 0.3);
  iMotes.userData.move(t % 40);
}
const iH = (x, z) => iPack.userData.h(x, z);

// ===================================================================================== the bus front (end): new angle, drifting snow
const BUS = nightScene({ density: 0.085, fog: 0x0B1316, bg: 0x070C0E }); BUS.children[0].intensity = 0.85;
const bus = new THREE.Group(); BUS.add(bus);
box(2.5, 2.9, 0.5, std(0x39424A, { roughness: 0.45, metalness: 0.5 }), { p: [0, 1.85, 0], to: bus }); box(2.2, 1.1, 0.05, std(0x05080A, { roughness: 0.1, metalness: 0.8 }), { p: [0, 1.95, 0.26], to: bus });
for (const x of [-0.85, 0.85]) { box(0.3, 0.16, 0.05, basic(0xFFE9C0), { p: [x, 0.75, 0.26], to: bus }); bus.add(glow(0xFFD9A0, 1.5, { p: [x, 0.75, 0.32], a: 0.9 })); }
box(2.3, 0.08, 0.06, std(0x30363A, { metalness: 0.6 }), { p: [0, 0.4, 0.27], to: bus });
const boardA = boardTex(['LAST STOP', 'BAYCHIMO · 1931'], { w: 1200, h: 300, cell: 6 }), boardB = boardTex(['NEXT STOP:', 'BASS STRAIT 1978'], { w: 1200, h: 300, cell: 6 });
const slat = new THREE.Group(); slat.position.set(0, 2.98, 0.3); bus.add(slat);
mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: boardA, fog: false }), { p: [0, 0, 0.001], to: slat });
mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: boardB, fog: false }), { p: [0, 0, -0.001], r: [Math.PI, 0, 0], to: slat });
box(30, 0.1, 30, std(0xAEC3C8, { roughness: 0.9 }), { p: [0, -0.05, 0], to: BUS });
BUS.add(glow(0xFF9A2E, 7, { p: [3.4, 4.8, -4], a: 0.55 })); const busLamp = new THREE.PointLight(0xFF9A2E, 30, 14, 1.4); busLamp.position.set(2.8, 4.5, 2.5); BUS.add(busLamp);
const busSnow = points(500, 61, (r) => [(r() - 0.5) * 7, r() * 6, r() * 8, 0.5, -0.5, 0.1], { color: 0xE6F2F4, size: 0.035, a: 0.8 }); BUS.add(busSnow);

// ===================================================================================== documents (source stamps)
const docA = paperTex(1000, 600, (g) => { typed(g, ['NOTHING AT ALL', 'WAS FOUND', 'OF THE VESSEL'], 60, 124, { size: 76 }); }, 3);
const docB = paperTex(1000, 600, (g) => { typed(g, ['APPARENTLY', 'LITTLE DAMAGED', '45 MILES AWAY'], 60, 124, { size: 76 }); }, 5);
const docC = paperTex(1000, 560, (g) => { typed(g, ['"RIDING UPON', 'A PAN OF ICE"'], 60, 140, { size: 84 }); }, 8);
const docD = paperTex(1000, 600, (g) => { typed(g, ['MOST RECENT', 'SIGHTING NOTED:', '1969'], 60, 124, { size: 76 }); }, 9);
const fragA = fragment(cam, docA, stampTex('AP WIRE', 'POINT BARROW · 30 NOV 1931', { seed: 2 }), { w: 0.66, stampY: -0.28, stampW: 0.74 });
const fragB = fragment(cam, docB, stampTex('AP WIRE', 'POINT BARROW · 3 DEC 1931', { seed: 4 }), { w: 0.66, stampY: -0.28, stampW: 0.74 });
const fragC = fragment(cam, docC, stampTex('I. W. HUTCHISON', 'HER ACCOUNT OF AUGUST 1933', { seed: 6 }), { w: 0.66, stampY: -0.26, stampW: 0.8 });
const fragD = fragment(cam, docD, stampTex("HUDSON'S BAY CO.", 'ARCHIVES · SHIP HISTORY', { seed: 8 }), { w: 0.66, stampY: -0.3, stampW: 0.8 });
const frags = [fragA, fragB, fragC, fragD];
function useFrags(scene) { if (cam.parent !== scene) scene.add(cam); }
function paintFrags() {   // second pass: only the camera's document fragments, over the frame
  const sc = cam.parent; const hold = []; sc.children.forEach(c => { if (c !== cam) { hold.push([c, c.visible]); c.visible = false; } });
  const bg = sc.background, fg = sc.fog; sc.background = null; sc.fog = null; R.render(sc, cam); ctx.drawImage(R.domElement, 0, 0);
  hold.forEach(([c, v]) => (c.visible = v)); sc.background = bg; sc.fog = fg;
}
const VOID = voidScene();

// ===================================================================================== 2D pieces
function hook(t) {          // frame 0: the board with the record's place and date, and the mute headline
  const a = 1 - seg(t, 9.9, 10.6); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; const img = hook.board ?? (hook.board = boardTex(['ARCTIC ALASKA · NIGHT', '26 NOVEMBER 1931'], { w: 1200, h: 276, cell: 6 }).image);
  ctx.drawImage(img, (W - 920) / 2, 60, 920, 212); ctx.strokeStyle = '#2A2A2A'; ctx.lineWidth = 10; ctx.strokeRect((W - 920) / 2 - 5, 55, 930, 222);
  const k = 1 - seg(t, 2.75, 3.2); ctx.globalAlpha = a * k;
  ctx.font = `900 96px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  for (const [s, y, c] of [['THEIR SHIP', 372, '#FFFFFF'], ['VANISHED OVERNIGHT.', 478, AMBER]]) { ctx.font = `900 ${s.length > 12 ? 84 : 100}px "${SANS}"`; ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); }
  ctx.restore();
}
function chip3(t, v, text, t0, o = {}) { if (t < t0 || (o.t1 && t > o.t1)) return; const [x, y] = at(v); const a = eout(seg(t, t0, t0 + 0.25)) * (o.t1 ? 1 - seg(t, o.t1 - 0.25, o.t1) : 1); chip(text, clamp(x + (o.dx ?? 0), 250, W - 250), clamp(y + (o.dy ?? 0), 150, 1250), Object.assign({}, o, { a })); }
function voidMask(cx, cy, rx, ry, a = 1, soft = 0.45) {        // black everywhere except a soft-edged ellipse: the island of record
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, rx * (1 - soft), 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(-W * 2, -H * 3, W * 4, H * 6); ctx.restore();
}
function hullOutline(x, y, w, rot, a, q = true) {              // a dashed outline of a steamer: a question, never an animation
  if (a <= 0) return; const u = w / 70; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.strokeStyle = AMBER; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-35 * u, -4 * u); ctx.lineTo(-33 * u, 4.5 * u); ctx.lineTo(32 * u, 4.5 * u); ctx.lineTo(35.5 * u, -6.5 * u); ctx.lineTo(24 * u, -6.5 * u); ctx.lineTo(24 * u, -4 * u); ctx.lineTo(8 * u, -4 * u); ctx.lineTo(8 * u, -12 * u); ctx.lineTo(-5 * u, -12 * u); ctx.lineTo(-5 * u, -4 * u); ctx.closePath(); ctx.stroke();
  ctx.strokeRect(-12.5 * u, -15 * u, 4 * u, 11 * u); for (const mx of [17, -21]) { ctx.beginPath(); ctx.moveTo(mx * u, -4 * u); ctx.lineTo(mx * u, -22 * u); ctx.stroke(); }
  ctx.setLineDash([]); if (q) { ctx.rotate(-rot); ctx.font = `900 ${Math.round(Math.max(64, 26 * u))}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = AMBER; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText('?', 0, -34 * u); ctx.fillText('?', 0, -34 * u); }
  ctx.restore();
}
function label(text, y, a, o = {}) { if (a <= 0) return; chip(text, W / 2, y, Object.assign({ size: 54, a }, o)); }
function small(text, y, a, o = {}) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${o.size ?? 38}px "${TYPE}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.color ?? '#C9C3B4'; ctx.fillText(text, W / 2, y); ctx.restore(); }

// ===================================================================================== SHOTS
const CAM0 = V(1.6, 2.25, 20), CAM1 = V(2.6, 2.4, 15.0);
function beachCam(k) { const look0 = V(6.6, -5.4, -80), look1 = V(9.5, -4.6, -80); shot(k, CAM0, CAM1, look0, look1); }
function sBeach(t) {        // 0 to 10.9: LAST KNOWN MINUTE, frozen: only the camera moves
  beachState('night', t); useFrags(BEACH); fov(38); beachCam(ease(seg(t, 0, 10.9)) * 0.86); paint(BEACH, cam);
  chip3(t, V(3.3, 2.7, 0.9), '17 MEN ASHORE', T(1, 'beach') - 0.1, { size: 50, t1: 5.1, dy: -40 });
  chip3(t, SHIP0.clone().add(V(0, 26, 0)), 'ICEBOUND SINCE OCTOBER', T(1, 'locked'), { size: 46, dy: -40, t1: 5.15 });
  chip3(t, SHIP0.clone().add(V(0, 26, 0)), 'S.S. BAYCHIMO', T(2, 'steamer') + 0.1, { size: 56, dy: -40 });
  chip3(t, SHIP0.clone().add(V(0, 26, 0)), 'FURS IN HER HOLD', T(2, 'still'), { size: 46, dy: 52, t1: 8.75 });
  chip3(t, V(3.3, 2.7, 0.9), 'STANDING BY UNTIL SUMMER', T(2, 'stand') - 0.1, { size: 44, dy: -40, t1: 10.85 });
}
function sStorm(t) {        // 10.9 to 13.95: time moves again: the storm sweeps the coast; the men go in; the ship goes white
  beachState('storm', t); useFrags(BEACH); fov(38); const tf = t - (T(3, 'that') - 0.1), k = seg(t, 10.9, 13.95);
  beachCam(0.86 + 0.14 * ease(k)); cam.position.x += Math.sin(t * 23) * 0.03 * k; cam.position.y += Math.sin(t * 31) * 0.02 * k;
  wrapMove(snow, Math.max(0, tf), [16 + 22 * k, -1.2, 5], SNOWBOX); wrapMove(snowWarm, Math.max(0, tf), [14 + 20 * k, -1.0, 4], [-4, 10, 0, 5, -5, 7]);
  snow.material.size = lerp(0.11, 0.2, k); snow.material.opacity = 0.95; smoke.visible = false;
  const go = ease(seg(t, T(3, 'storm') - 0.1, 13.6)); men.forEach((m, i) => { m.position.lerpVectors(MEN0[i], V(1.0, -0.1, 3.3), clamp(go * (1.25 - i * 0.12))); m.visible = go * (1.25 - i * 0.12) < 0.97; });
  lantern.position.set(men[2].position.x + 0.42 + Math.sin(t * 9) * 0.12 * k, men[2].position.y + 0.95 + Math.abs(Math.sin(t * 9)) * 0.06, men[2].position.z - 0.2); lantern.visible = men[2].visible;
  BEACH.fog.density = lerp(0.0026, 0.011, ease(k)); BEACH.fog.color.set(NIGHTFOG).lerp(new THREE.Color(0x6A8086), ease(k) * 0.8); BEACH.background.copy(BEACH.fog.color);
  paint(BEACH, cam); ctx.fillStyle = `rgba(190,208,212,${0.55 * ein(seg(t, 12.6, 13.95))})`; ctx.fillRect(0, 0, W, H);
}
function ridgeGrow(t) { ridge.userData.set(clamp(0.5 + 0.5 * seg(t, 13.95, 18.35))); }
function sMorning(t) {      // 13.95 to 18.35: by morning, where the ship stood: a ridge of crushed ice, growing
  beachState('morning', t); useFrags(BEACH); fov(26); ridgeGrow(t); const k = ease(seg(t, 13.95, 18.35));
  lantern.visible = false; lanL.intensity = 0; wrapMove(snow, t, [20, -1.0, 4], SNOWBOX); snow.material.size = 0.16; snow.material.opacity = 0.7;
  const cz = lerp(31.3, 28.5, k), cx = lerp(-0.3, 0.1, k), ch = shoreH(cx, cz) + 3.0;
  shot(k, V(cx, ch, cz), V(cx, ch, cz), SHIP0.clone().add(V(-4, -6.5, 0)), SHIP0.clone().add(V(0, -6.0, 0)));
  paint(BEACH, cam); ctx.fillStyle = `rgba(190,208,212,${0.5 * (1 - seg(t, 13.95, 14.5))})`; ctx.fillRect(0, 0, W, H);
  label('"A HUGE PILE OF CRUSHED', 250, eout(seg(t, T(4, 'ridge') - 0.15, T(4, 'ridge') + 0.15)), { size: 48 }); label('AND BROKEN ICE"', 330, eout(seg(t, T(4, 'ridge') - 0.05, T(4, 'ridge') + 0.25)), { size: 48 });
  label('50 FEET HIGH · STILL GROWING', 420, eout(seg(t, T(4, 'growing') - 0.1, T(4, 'growing') + 0.2)), { size: 44 });
}
const WALK0 = V(8, 0.1, -150);
function sWalk(t) {         // 18.35 to 21.45: three days later the men walk out over the ice to the spot
  beachState('noon', t); useFrags(BEACH); fov(38); ridge.userData.set(1); const k = seg(t, 18.35, 21.45); lantern.visible = false; lanL.intensity = 0; snow.visible = false; smoke.visible = false;
  const adv = k * 4.2; men.forEach((m, i) => { const x = WALK0.x + (i - 1) * 1.5 + 0.2 * Math.sin(i * 2), z = WALK0.z - adv - i * 2.6 + 2.6; m.position.set(x, packH(x, z) + 0.12 + Math.abs(Math.sin(t * 5.5 + i * 1.3)) * 0.07, z); });
  shot(ease(k), V(WALK0.x - 3.5, packH(WALK0.x, WALK0.z) + 2.9, WALK0.z + 15), V(WALK0.x - 2.6, packH(WALK0.x, WALK0.z) + 2.6, WALK0.z + 10.5), SHIP0.clone().add(V(-6, -17, 0)), SHIP0.clone().add(V(-4, -15, 0)));
  paint(BEACH, cam);
  const days = ['27 NOV', '28 NOV', '29 NOV']; const di = Math.min(2, Math.floor(seg(t, 18.4, 19.6) * 3)); label(`${days[di]} 1931`, 250, eout(seg(t, 18.38, 18.6)), { size: 58 });
  if (t > T(5, 'men') - 0.05) small('WHERE THE SHIP HAD BEEN', 340, eout(seg(t, T(5, 'men') - 0.05, T(5, 'men') + 0.25)), { size: 40, color: '#E9E3D6' });
}
const FOOT = SHIP0.clone().add(V(-14, 0, 30)); FOOT.y = 0;
function footMen() { [[-2.0, 1.5], [0.6, 0], [3.4, 2.4]].forEach(([dx, dz], i) => men[i].position.set(FOOT.x + dx, packH(FOOT.x + dx, FOOT.z + dz) + 0.12, FOOT.z + dz)); }
function sFoot(t) {         // 21.45 to 24.55: at the foot of the ridge: nothing at all of the vessel
  beachState('noon', t); useFrags(BEACH); fov(40); ridge.userData.set(1); lantern.visible = false; lanL.intensity = 0; snow.visible = false; smoke.visible = false;
  footMen();
  const k = ease(seg(t, 21.45, 24.75)), fh = packH(FOOT.x, FOOT.z) + 1.6; shot(k, V(FOOT.x - 1.5, fh, FOOT.z + 14.5), V(FOOT.x - 0.8, fh, FOOT.z + 12.5), V(FOOT.x + 4, fh - 0.6, FOOT.z - 30), V(FOOT.x + 5, fh - 0.3, FOOT.z - 30));
  paint(BEACH, cam);
  fragA.userData.set(t, T(6, 'nothing') - 0.2, T(6, 'ship') + 0.05, 25.3, [0, 0.52]); if (fragA.visible) paintFrags();
}
function sQuestion(t) {     // 24.55 to 29.55: crushed and sunk, or carried out to sea? Past the ridge the record stops: black
  beachState('noon', t); useFrags(BEACH); fov(38); ridge.userData.set(1); lantern.visible = false; lanL.intensity = 0; snow.visible = false; smoke.visible = false;
  footMen();
  const k = ease(seg(t, 24.55, 29.55)); shot(k, FOOT.clone().add(V(-30, 16, 62)), FOOT.clone().add(V(-34, 21, 74)), SHIP0.clone().add(V(0, 2, -30)), SHIP0.clone().add(V(0, 0, -45)));
  const d = seg(t, T(7, 'they') + 0.1, T(7, 'know') + 0.55);
  R.render(BEACH, cam); ctx.save(); ctx.globalAlpha = 1 - ein(d) * 0.999; ctx.filter = d > 0 ? `blur(${d * 9}px)` : 'none'; ctx.drawImage(R.domElement, 0, 0); ctx.restore();
  const [rx, ry] = at(SHIP0.clone().add(V(0, 0, 0))), [fx, fy] = at(SHIP0.clone().add(V(40, 0, -210)));
  const a1 = eout(seg(t, T(7, 'crushed') - 0.05, T(7, 'crushed') + 0.3)), a2 = eout(seg(t, T(7, 'carried') - 0.05, T(7, 'carried') + 0.3));
  hullOutline(rx - 40, ry + 10, 430, 0.22, a1 * (1 - d * 0.85)); hullOutline(fx, fy - 10, 200, 0, a2 * (1 - d));
  label('CRUSHED AND SUNK?', clamp(ry + 190, 300, 1250), a1 * (1 - d), { size: 46 }); label('CARRIED OUT TO SEA?', clamp(fy - 150, 200, 1100), a2 * (1 - d), { size: 46 });
  if (d > 0.02) { ctx.fillStyle = `rgba(0,0,0,${ein(d)})`; ctx.fillRect(0, 0, W, Math.max(0, ry - 150 + (1 - d) * 60)); }
  if (fragA.visible || t < 25.3) { fragA.userData.set(t, T(6, 'nothing') - 0.2, T(6, 'ship') + 0.05, 25.3, [0, 0.52]); if (fragA.visible) paintFrags(); }
  if (t > T(7, 'know') - 0.1) typeOn('NO RECORD', W / 2, 520, seg(t, T(7, 'know') - 0.1, T(7, 'know') + 0.4), { size: 70, bg: 'rgba(0,0,0,0.92)', rule: '#555', color: '#E9E3D6' });
}
function voidBack(t) { aim(cam, V(0, 0, 10 - t * 2.5), V(0, 0, -50 - t * 2.5)); fov(38); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); R.render(VOID, cam); ctx.drawImage(R.domElement, 0, 0); }
function isle1Pose() { iShip.position.set(6, iH(6, -150) - 0.6, -150); iShip.rotation.set(0.05, 0.5, -0.08); trapper.position.set(-2.4, iH(-2.4, 4) + 0.1, 4); }
function isle1Cam(k) { fov(38); const h = iH(-1.5, 22) + 1.9; shot(k, V(-1.2, h, 24), V(-1.6, h - 0.1, 20), V(3.0, h - 6.0, -150), V(3.6, h - 5.0, -150)); }
function sIsle1(t) {        // 29.55 to 34.2: out of the black, the first island: a trapper finds her, 45 miles north, little damaged
  const em = ease(seg(t, 29.5, 30.7)); voidBack(t); if (t < 30.0) typeOn('NO RECORD', W / 2, 520, 1, { size: 70, bg: 'rgba(0,0,0,0.92)', rule: '#555', color: '#E9E3D6', a: 1 - seg(t, 29.6, 30.0) });
  isle(1, t); useFrags(ISLE); isle1Pose(); const k = ease(seg(t, 29.55, 34.2)); isle1Cam(k);
  paint(ISLE, cam, em); voidMask(W / 2, 800, 800 + 60 * k, 700, 1, 0.5);
  const fr = seg(t, T(8, 'north') + 0.2, T(8, 'north') + 0.5);
  label('3 DEC 1931', 190, em * (1 - fr), { size: 58 }); label('45 MILES NORTH', 285, eout(seg(t, T(8, 'forty-five') - 0.1, T(8, 'forty-five') + 0.2)) * (1 - fr), { size: 50 });
  fragB.userData.set(t, T(8, 'north') + 0.3, T(8, 'damaged') + 0.45, 34.75, [0, 0.47]); if (fragB.visible) paintFrags();
}
const DUST = new THREE.Scene(); const dust = points(2600, 55, (r) => { const x = (r() - 0.5) * 120, y = r() * 26, z = -150 + (r() - 0.5) * 30; return [x, y, z, 14 + r() * 26, (r() - 0.3) * 6, (r() - 0.5) * 10]; }, { color: 0xBFD8DA, size: 0.9, a: 0.9 }); DUST.add(dust);
function sVanish(t) {       // 34.2 to 35.9: she vanishes again: the island blows away; black
  const d = seg(t, 34.2, 35.2); voidBack(t); isle(1, t); useFrags(ISLE); isle1Pose(); isle1Cam(1);
  R.render(ISLE, cam); ctx.save(); ctx.globalAlpha = 1 - ein(d); ctx.filter = `blur(${d * 12}px)`; ctx.drawImage(R.domElement, 0, 0); ctx.restore(); voidMask(W / 2, 800, 860, 700, 1, 0.5);
  if (d > 0 && d < 1) { dust.visible = true; dust.userData.move(d * 1.6, 0); dust.material.opacity = 0.8 * (1 - seg(d, 0.5, 1)); R.render(DUST, cam); ctx.drawImage(R.domElement, 0, 0); }
  fragB.userData.set(t, T(8, 'north') + 0.3, T(8, 'damaged') + 0.45, 34.75, [0, 0.47]); if (fragB.visible) paintFrags();
  small('NO RECORD', 760, seg(t, 35.0, 35.3) * (1 - seg(t, 35.6, 35.9)), { size: 46 });
}
function sIsle2(t) {        // 35.9 to 40.7: spring 1932: men fishing off Point Barrow watch her loom up out of the pack
  const em = ease(seg(t, 35.85, 36.9)), out = seg(t, 40.25, 40.7); voidBack(t);
  isle(2, t); useFrags(ISLE); const rise = eout(seg(t, T(10, 'watch') - 0.9, T(10, 'pack') + 0.3)); iShip.position.set(4, iH(4, -96) - 0.4, -96); iShip.rotation.set(0.03, 0.3, 0.07);
  const gy = iH(1.5, 3.1); fishers[0].position.y = gy + 0.03; fishers[1].position.y = gy + 0.03; lead.position.y = gy + 0.06; lines2.forEach((l, i) => (l.position.y = gy + (i % 2 ? 0.62 : 1.0)));
  const k = ease(seg(t, 35.9, 40.7)); fov(38); const h = gy + 1.75; shot(k, V(1.5, h, 15.2), V(1.6, h + 0.1, 13.6), V(2.6, h - 4.9, -60), V(2.8, h - 4.4, -60));
  ISLE.fog.density = lerp(0.0125, 0.0058, rise); iBlink.material.opacity = 0.2 + 0.6 * rise;
  paint(ISLE, cam, em * (1 - ein(out))); voidMask(W / 2, 820, 800, 720, 1, 0.5);
  label('APRIL 1932', 190, em * (1 - out), { size: 58 }); label('OFF POINT BARROW', 285, eout(seg(t, T(10, 'point') - 0.1, T(10, 'point') + 0.2)) * (1 - out), { size: 48 });
  if (t > T(10, 'loom') - 0.05) label('"LOOMED UP"  WIRE, 28 APR 1932', 378, eout(seg(t, T(10, 'loom') - 0.05, T(10, 'loom') + 0.25)) * (1 - out), { size: 38, color: '#E9E3D6', rule: '#777' });
}
function pilots(t) { const a = seg(t, 40.45, 40.75) * (1 - seg(t, 41.75, 42.1)); small('MAY 1932 · PILOTS SEARCH', 700, a, { size: 44, color: '#E9E3D6' }); small('1,000 SQUARE MILES OF ICE', 760, a, { size: 44, color: '#E9E3D6' }); small('NOTHING', 840, a * seg(t, 41.0, 41.2), { size: 56, color: AMBER }); }
function isle3Pose(t) { iShipR.position.set(0, 6.4, 0); iShipR.rotation.set(0.0, 0.1, 0.085); trader.position.set(-24, -0.25 + 0.08 * Math.sin(t * 1.3), 35); trader.rotation.set(0, 0.3, 0.02 * Math.sin(t)); ladder.position.set(-5, 1.6, 6.6); ladder.rotation.set(-0.06, 0.1, 0);
  const c = clamp(seg(t, T(11, 'climbs') - 0.3, 46.9)); climber.position.set(-5, 2.2 + c * 3.8, 6.95); }
function isle3Cam(k) { fov(40); shot(k, V(-22, 4.2, 112), V(-19, 3.6, 94), V(-5, 9.5, 0), V(-5, 10.2, 0)); }
function sIsle3(t) {        // 40.7 to 47.0: August 1933: a botanist climbs aboard; the ice has lifted the hull almost clear of the water
  const em = ease(seg(t, 41.35, 42.4)); voidBack(t); pilots(t);
  isle(3, t); useFrags(ISLE); isle3Pose(t); isle3Cam(ease(seg(t, 41.3, 47.0)));
  if (em > 0) { paint(ISLE, cam, em); voidMask(W / 2, 800, 840, 760, 1, 0.5); }
  const fr = seg(t, T(11, 'lifted') - 0.2, T(11, 'lifted') + 0.1);
  label('AUGUST 1933', 190, em * (1 - fr), { size: 58 }); label('OFF WAINWRIGHT', 285, em * eout(seg(t, 42.6, 42.9)) * (1 - fr), { size: 48 });
  fragC.userData.set(t, T(11, 'lifted') - 0.1, T(11, 'almost') + 0.05, 47.25, [0, 0.5]); if (fragC.visible) paintFrags();
}
function sGone(t) {         // 47.0 to 49.35: by morning she is gone again: the same water, empty
  voidBack(t); isle(4, t); useFrags(ISLE); isle3Pose(t); const out = seg(t, 48.6, 49.35), dn = ease(seg(t, 47.0, 48.3)); fov(40);
  shot(dn, V(-19, 3.6, 94), V(-19, 4.4, 94), V(-5, 10.2, 0), V(-5, -3.5, 0));
  paint(ISLE, cam, 1 - ein(out)); voidMask(W / 2, 800, 840, 760, 1, 0.5);
  ctx.fillStyle = `rgba(150,180,186,${0.12 * (1 - out)})`; ctx.fillRect(0, 0, W, H);
  label('THE NEXT MORNING', 190, (1 - out) * eout(seg(t, 47.25, 47.5)), { size: 54 });
  if (t > T(12, 'gone') - 0.05) label('GONE', 290, (1 - out) * eout(seg(t, T(12, 'gone') - 0.05, T(12, 'gone') + 0.2)), { size: 60, color: '#E9E3D6', rule: '#777' });
  fragC.userData.set(t, T(11, 'lifted') - 0.1, T(11, 'almost') + 0.05, 47.25, [0, 0.5]); if (fragC.visible) paintFrags();
}
function sYears(t) {        // 49.35 to 54.8: the years with no record; one last sighting noted, 1969
  voidBack(t); useFrags(VOID); const k = eout(seg(t, 49.6, T(13, 'thirty-eight') + 0.1)); const yr = Math.round(lerp(1933, 1969, k));
  chip(String(yr), W / 2, 250, { size: 96, a: seg(t, 49.4, 49.7), color: yr === 1969 ? AMBER : '#E9E3D6', rule: yr === 1969 ? AMBER : '#555' });
  // the bar of years: lit where a record exists, dark elsewhere
  const x0 = 140, x1 = W - 140, y = 400; ctx.save(); ctx.globalAlpha = seg(t, 49.5, 49.9); ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x0, y, 11, 0, 7); ctx.fill(); ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lerp(x0, x1, k), y, 9, 0, 7); ctx.stroke();
  if (yr === 1969) { ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x1, y, 11, 0, 7); ctx.fill(); } ctx.restore();
  small('NO RECORD', 470, seg(t, 50.0, 50.3) * (1 - seg(t, T(13, 'thirty-eight'), T(13, 'thirty-eight') + 0.2)), { size: 36 });
  const a = seg(t, T(13, 'thirty-eight') + 0.05, T(13, 'thirty-eight') + 0.6); if (a > 0) { ctx.save(); const gx = W / 2, gy = 1010; const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 150); g.addColorStop(0, `rgba(255,181,71,${0.55 * a})`); g.addColorStop(1, 'rgba(255,181,71,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 160, gy - 160, 320, 320);
    ctx.globalAlpha = a; ctx.fillStyle = '#0A0D0E'; const u = 1.5; ctx.beginPath(); ctx.moveTo(gx - 35 * u, gy - 4 * u); ctx.lineTo(gx - 33 * u, gy + 4.5 * u); ctx.lineTo(gx + 32 * u, gy + 4.5 * u); ctx.lineTo(gx + 35.5 * u, gy - 6.5 * u); ctx.lineTo(gx + 24 * u, gy - 6.5 * u); ctx.lineTo(gx + 24 * u, gy - 4 * u); ctx.lineTo(gx + 8 * u, gy - 4 * u); ctx.lineTo(gx + 8 * u, gy - 12 * u); ctx.lineTo(gx - 5 * u, gy - 12 * u); ctx.lineTo(gx - 5 * u, gy - 4 * u); ctx.closePath(); ctx.fill(); ctx.fillRect(gx - 12.5 * u, gy - 15 * u, 4 * u, 11 * u);
    ctx.fillStyle = 'rgba(160,190,196,0.5)'; ctx.fillRect(gx - 70 * u, gy + 4.5 * u, 140 * u, 3); ctx.restore(); small('SEEN IN THE ICE', 1105, a, { size: 42, color: '#E9E3D6' }); small('BETWEEN ICY CAPE AND BARROW', 1160, a, { size: 36 }); }
  fragD.userData.set(t, T(13, 'note') - 0.1, T(13, 'sighting') + 0.62, 55.15, [0, 0.2]); if (fragD.visible) paintFrags();
}
function sNever(t) {        // 54.8 to 56.8: she has never been found: the point goes out
  voidBack(t); useFrags(VOID); fragD.userData.set(t, T(13, 'note') - 0.1, T(13, 'sighting') + 0.62, 55.15, [0, 0.2]); if (fragD.visible) paintFrags();
  chip('1969', W / 2, 250, { size: 96, a: 1 - seg(t, 55.0, 55.4), color: AMBER });
  const a = 1 - seg(t, 54.9, 55.5); if (a > 0) { const gx = W / 2, gy = 1010; const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 150); g.addColorStop(0, `rgba(255,181,71,${0.55 * a})`); g.addColorStop(1, 'rgba(255,181,71,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 160, gy - 160, 320, 320); }
  typeOn('NEVER FOUND', W / 2, 760, seg(t, T(14, 'never') - 0.1, T(14, 'found') + 0.2), { size: 76, bg: 'rgba(0,0,0,0.92)', rule: '#555', color: '#E9E3D6' });
}
const ROUTE = [['26 NOV 1931', 'LAST SEEN IN HER PLACE'], ['3 DEC 1931', 'FOUND, 45 MILES NORTH'], ['APR 1932', 'OFF POINT BARROW'], ['AUG 1933', 'BOARDED OFF WAINWRIGHT'], ['1969', 'LAST SIGHTING NOTED']];
function sRoute(t) {        // 56.8 to 59.85: the record of her, point by point; black between; the points go dark
  voidBack(t); const a = eout(seg(t, 56.8, 57.2)); const x = 170, y0 = 300, dy = 190; ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(255,181,71,0.28)'; ctx.lineWidth = 5; ctx.setLineDash([6, 16]); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + dy * 4); ctx.stroke(); ctx.setLineDash([]);
  ROUTE.forEach(([d, s], i) => { const on = clamp(seg(t, 56.85 + i * 0.13, 57.05 + i * 0.13)); const off = seg(t, T(15, 'no') + i * 0.16, T(15, 'no') + 0.3 + i * 0.16); const l = on * (1 - 0.82 * off); const y = y0 + i * dy;
    ctx.globalAlpha = a * l; const g = ctx.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, 'rgba(255,181,71,0.9)'); g.addColorStop(1, 'rgba(255,181,71,0)'); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 50, 100, 100); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `700 64px "${TYPE}"`; ctx.fillStyle = AMBER; ctx.fillText(d, x + 60, y - 24); ctx.font = `700 40px "${TYPE}"`; ctx.fillStyle = '#D6D0C2'; ctx.fillText(s, x + 60, y + 36); });
  ctx.restore();
}
function sVerdict(t) {      // 59.85 to 61.2: the evidence stamp
  voidBack(t); ctx.save(); ctx.globalAlpha = 0.18; const x = 170, y0 = 300, dy = 190; ROUTE.forEach(([d], i) => { ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x, y0 + i * dy, 13, 0, 7); ctx.fill(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `700 64px "${TYPE}"`; ctx.fillText(d, x + 60, y0 + i * dy - 24); }); ctx.restore();
  verdict('UNRESOLVED', t, 59.85, { ref: 'FATE OF THE SHIP UNKNOWN', y: H * 0.42 });
}
function sBoard(t) {        // 61.2 to end: the bus in fog and snow; the board flips to the next stop; one bell
  fov(38); const k = ease(seg(t, 61.2, DUR)); shot(k, V(-0.5, 2.5, 7.3), V(-0.3, 2.68, 6.6), V(0, 2.6, 0), V(0, 2.82, 0));
  const f = ease(seg(t, 61.3, 61.55)); slat.rotation.x = -Math.PI * f; busSnow.userData.move((t - 61.2) * 1.0 + 1.0, 0);
  paint(BUS, cam);
  if (t > 61.55) { ctx.save(); ctx.globalAlpha = eout(seg(t, 61.55, 61.8)); ctx.font = `800 46px "${SANS}"`; ctx.textAlign = 'center'; ctx.fillStyle = '#E9E3D6'; ctx.fillText('SUBSCRIBE', W / 2, 1230); ctx.restore(); }
}
const SHOTS = [[0, sBeach], [10.9, sStorm], [13.95, sMorning], [18.35, sWalk], [21.45, sFoot], [24.55, sQuestion], [29.55, sIsle1], [34.2, sVanish], [35.9, sIsle2], [40.7, sIsle3], [47.0, sGone], [49.35, sYears], [54.8, sNever], [56.8, sRoute], [59.85, sVerdict], [61.2, sBoard]];
const NOFLASH = new Set([10.9, 29.55, 34.2, 35.9, 40.7, 47.0, 49.35, 54.8, 56.8, 59.85]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  frags.forEach(f => (f.visible = false)); dust.visible = false;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.06 && !NOFLASH.has(c)) fl = Math.max(fl, (1 - (t - c) / 0.06) * 0.08);
  finish(t, { flash: fl, caps: t < 59.85, overlay: () => { if (t < 10.9) hook(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
