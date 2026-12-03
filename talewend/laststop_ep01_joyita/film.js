// LAST STOP 1: the MV Joyita, 1955 (Talewend, card LS-J1). window.frame(t) paints one frame onto #out.
// The record builds the world: frame 0 is the last record (the departure, 3 October 1955), the five weeks are black void,
// the discovery and every document come from sources.md. No person is shown. The abandonment is never animated.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, std, basic, mesh, box, cyl, sph, canvasTex, glow, camera, aim, project,
  nightScene, sodium, sea, points, paperTex, typed, stampTex, fragment, voidScene, setCaptions, chip, typeOn, verdict, boardTex, finish, paint,
  AMBER, AMBER_HEX, BONE, PAPER, INK, HULL, TYPE, HEAD, SANS } from './core.js';

await document.fonts.ready;
const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const cam = camera(38);
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k), roll);
const at = (v) => project(v, cam);

// ===================================================================================== the ship (a generic small wooden motor vessel)
function hullGeo(depth = 1.1) {
  const s = new THREE.Shape();
  s.moveTo(-2.85, -0.58); s.quadraticCurveTo(-3.1, 0, -2.85, 0.58); s.lineTo(0.5, 0.76); s.quadraticCurveTo(2.2, 0.72, 3.15, 0); s.quadraticCurveTo(2.2, -0.72, 0.5, -0.76); s.lineTo(-2.85, -0.58);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14, steps: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = clamp((y + 0.5) / 0.75); p.setZ(i, p.getZ(i) * (0.3 + 0.7 * Math.sqrt(k))); p.setX(i, p.getX(i) * (0.93 + 0.07 * k)); }
  g.computeVertexNormals(); return { g, outline: s.getPoints(40) };
}
function tube(pts, r, mat, to) { const c = new THREE.CatmullRomCurve3(pts, true); return mesh(new THREE.TubeGeometry(c, 160, r, 6, true), mat, { to }); }
function makeShip(o = {}) {
  const S = new THREE.Group(); const side = o.cut ? THREE.BackSide : THREE.FrontSide;
  const hullM = std(o.cut ? 0x2B2119 : HULL, { roughness: 0.55, side }), deckM = std(o.cut ? 0x1E1610 : 0x6E5236, { roughness: 0.9, side }), houseM = std(0xCFC8B6, { roughness: 0.6, transparent: !!o.fade }), dark = std(0x1A1612, { roughness: 0.9 });
  const { g, outline } = hullGeo(); const hull = mesh(g, [deckM, hullM], { to: S }); S.userData.hull = hull;
  // rail, waterline stripe
  const railPts = outline.map(q => V(q.x * 0.985, 0.86, -q.y * 0.97)); tube(railPts, 0.022, std(0xBDB5A3), S);
  tube(outline.map(q => V(q.x * 0.995, 0.07, -q.y * 0.99)), 0.03, std(0x2A1E16), S);
  for (let i = 0; i < railPts.length; i += 3) cyl(0.012, 0.012, 0.26, std(0xBDB5A3), { p: [railPts[i].x, 0.73, railPts[i].z], to: S }, 6);
  // deckhouse, wheelhouse, windows
  const house = new THREE.Group(); S.add(house); S.userData.house = house;
  box(2.4, 0.55, 1.0, houseM, { p: [-0.7, 0.875, 0], to: house }); box(0.8, 0.78, 0.92, houseM, { p: [0.9, 0.99, 0], to: house });
  box(2.55, 0.05, 1.12, std(0x8C8474), { p: [-0.7, 1.17, 0], to: house }); box(0.92, 0.05, 1.02, std(0x8C8474), { p: [0.9, 1.4, 0], to: house });
  const winM = basic(o.lit ? 0xFFB040 : 0x1E2A2C); S.userData.winM = winM;
  for (const z of [-0.505, 0.505]) for (let i = 0; i < 4; i++) box(0.26, 0.17, 0.02, winM, { p: [-1.6 + i * 0.6, 0.93, z], to: house });
  for (const z of [-0.465, 0.465]) box(0.5, 0.22, 0.02, winM, { p: [0.9, 1.16, z], to: house });
  box(0.02, 0.22, 0.6, winM, { p: [1.305, 1.16, 0], to: house });
  // masts
  cyl(0.035, 0.05, 2.7, dark, { p: [2.0, 1.95, 0], to: S }); cyl(0.03, 0.04, 2.0, dark, { p: [-2.35, 1.6, 0], to: S });
  cyl(0.012, 0.012, 1.2, dark, { p: [2.0, 2.9, 0], r: [Math.PI / 2, 0, 0], to: S });
  // rafts (carley floats) on the house roof and the dinghy at the stern: only at the departure
  const rafts = new THREE.Group(); S.add(rafts); S.userData.rafts = rafts;
  for (let i = 0; i < 2; i++) mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), std(0xC9A15A, { roughness: 0.8 }), { p: [-1.45 + i * 0.75, 1.27, 0], r: [Math.PI / 2, 0, 0], s: [1.25, 0.8, 1], to: rafts });
  const chocks = new THREE.Group(); S.add(chocks); S.userData.chocks = chocks;
  for (let i = 0; i < 2; i++) for (const z of [-0.22, 0.22]) box(0.1, 0.06, 0.08, std(0x5A4430), { p: [-1.45 + i * 0.75, 1.22, z], to: chocks });
  const dinghy = new THREE.Group(); S.add(dinghy); S.userData.dinghy = dinghy;
  mesh(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(0xB8AE98, { side: THREE.DoubleSide }), { p: [-2.35, 0.95, 0], s: [1.6, 0.6, 0.85], to: dinghy });
  for (const x of [-2.6, -2.1]) box(0.08, 0.12, 0.7, std(0x5A4430), { p: [x, 0.66, 0], to: S });
  return S;
}

// ===================================================================================== SEA scene (departure and discovery)
const SEA = nightScene({ density: 0.03, fog: 0x0A1418, bg: 0x081115 });
const water = sea(SEA, { size: 160, n: 120, amp: 0.09 });
const ship = makeShip({ lit: true }); SEA.add(ship);
const key = new THREE.DirectionalLight(0x9FC6CC, 0.5); key.position.set(-6, 8, -10); SEA.add(key);
// harbour (Apia): wharf, lamps, hills
const harbour = new THREE.Group(); SEA.add(harbour);
box(26, 0.5, 2.2, std(0x2A2420, { roughness: 1 }), { p: [-2, 0.45, 4.6], to: harbour });
for (let i = 0; i < 13; i++) cyl(0.09, 0.09, 1.4, std(0x1A1512), { p: [-14 + i * 2, -0.3, 3.55], to: harbour }, 8);
const lamps = [];
for (const x of [-7, -1.5, 4]) { cyl(0.05, 0.06, 3.2, std(0x111111), { p: [x, 2.3, 4.2], to: harbour }, 8); lamps.push(sodium(SEA, [x, 3.95, 4.0], { i: 22, dist: 18, halo: 3.0, a: 0.85 })); }
for (const x of [-9, -5, -2, 1.5, 5]) cyl(0.12, 0.15, 0.3, std(0x0E0C0A), { p: [x, 0.85, 3.8], to: harbour }, 8);
const hills = (() => { const s = new THREE.Shape(); const r = rnd(4); s.moveTo(-80, -2); for (let x = -80; x <= 80; x += 6) s.lineTo(x, 7 + 6 * Math.sin(x * 0.05) + r() * 3); s.lineTo(80, -2); return mesh(new THREE.ShapeGeometry(s), basic(0x0C1A1D), { p: [0, 0, 48], to: harbour }); })();
// frozen spray (the last documented moment, held still)
const spray = points(2200, 11, (r) => {
  if (r() < 0.3) { return [-3.2 - r() * 4, 0.1 + r() * 1.3, -0.5 - r() * 3.2, -0.3 - r() * 0.4, 0.3 + r() * 0.6, -0.2 - r() * 0.6]; }
  const bow = r() < 0.35; if (bow) { const a = r() * Math.PI; return [3.0 + r() * 0.5, 0.15 + r() * 0.9, (r() - 0.5) * 1.8, 0.8 + r(), 0.4 + r() * 1.2, (r() - 0.5) * 2]; }
  const x = -3.1 - r() * 4.5, sp = 0.4 + (-x - 3) * 0.35; return [x, 0.05 + r() * 0.8 * (1 - (-x - 3) / 5), (r() - 0.5) * sp * 2, -0.2 - r() * 0.4, 0.3 + r() * 0.8, (r() - 0.5) * 1.2];
}, { color: 0xFFE3B8, size: 0.085, a: 0.95 }); SEA.add(spray);
// the route line on the water toward Tokelau
const route = mesh(new THREE.PlaneGeometry(1, 0.16), basic(AMBER_HEX, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { r: [-Math.PI / 2, 0, 0], to: SEA });
const finder = glow(0xFFD9A0, 3.0, { a: 0, p: [-30, 3, 18] }); SEA.add(finder);
function seaState(mode, t) {
  const dep = mode === 'dep';
  harbour.visible = dep; lamps.forEach(l => { l.l.visible = dep; l.h.visible = dep; });
  ship.userData.rafts.visible = dep; ship.userData.dinghy.visible = dep; ship.userData.chocks.visible = !dep;
  SEA.fog.color.set(dep ? 0x0A1418 : 0x24363A); SEA.background.set(dep ? 0x081115 : 0x22343A); SEA.fog.density = dep ? 0.03 : 0.045;
  SEA.children[0].intensity = dep ? 0.55 : 1.1; key.intensity = dep ? 0.5 : 1.2;
  water.material.color.set(dep ? 0x0A2A30 : 0x16353A);
  ship.userData.winM.color.set(dep ? 0xFFB040 : 0xC88A38);
  spray.visible = false; route.visible = false;
}

// ===================================================================================== interiors: wheelhouse radio, hold
const ROOM = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x05080A); s.fog = new THREE.FogExp2(0x05080A, 0.12); s.add(new THREE.HemisphereLight(0x2E5A62, 0x0A0806, 0.7)); return s; })();
const roomLamp = new THREE.PointLight(0xFFA040, 6, 6, 1.6); roomLamp.position.set(0.2, 1.5, 0.8); ROOM.add(roomLamp);
const tealWin = new THREE.PointLight(0x5FB7C0, 5, 8, 1.5); tealWin.position.set(-1.5, 1.4, -1.0); ROOM.add(tealWin);
const wood = std(0x3A2A1C, { roughness: 0.95 });
box(5, 0.1, 5, wood, { p: [0, -0.05, 0], to: ROOM }); box(5, 3, 0.1, wood, { p: [0, 1.5, -1.6], to: ROOM }); box(0.1, 3, 5, wood, { p: [-1.8, 1.5, 0], to: ROOM });
const winGlow = basic(0x3F8F98); for (const x of [-1.0, 0.2, 1.4]) box(0.8, 0.55, 0.02, winGlow, { p: [x, 1.75, -1.54], to: ROOM });
const radio = new THREE.Group(); ROOM.add(radio); radio.position.set(0.3, 1.0, -1.25);
box(1.6, 0.06, 0.6, wood, { p: [0, -0.03, 0.1], to: radio });
box(0.95, 0.6, 0.45, std(0x2B2D2A, { roughness: 0.5, metalness: 0.4 }), { p: [0, 0.3, 0], to: radio });
let dialK = 0;
const dialTex = canvasTex(1024, 384, () => {});
function drawDial(k) {
  const c = dialTex.userData.canvas, g = c.getContext('2d'); g.fillStyle = '#1F1A10'; g.fillRect(0, 0, 1024, 384);
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, 'rgba(255,190,90,0.35)'); gr.addColorStop(1, 'rgba(255,150,40,0.15)'); g.fillStyle = gr; g.fillRect(20, 20, 984, 344);
  g.strokeStyle = '#F2D9A8'; g.fillStyle = '#F2D9A8'; g.lineWidth = 3; g.font = `700 40px "${TYPE}"`; g.textAlign = 'center';
  const f2x = (f) => 80 + (f - 1600) / (3000 - 1600) * 864;
  for (let f = 1600; f <= 3000; f += 50) { const x = f2x(f); g.beginPath(); g.moveTo(x, 210); g.lineTo(x, f % 200 === 0 ? 150 : 180); g.stroke(); if (f % 400 === 0) g.fillText(String(f), x, 120); }
  g.font = `700 34px "${TYPE}"`; g.fillText('KILOCYCLES', 512, 300);
  const x = f2x(lerp(2700, 2182, k)); g.strokeStyle = '#E0402A'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 250); g.stroke();
  if (k > 0.98) { g.fillStyle = '#FFB547'; g.font = `700 46px "${TYPE}"`; g.fillText('2182', x, 345); }
  dialTex.needsUpdate = true;
}
drawDial(0);
mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ map: dialTex }), { p: [0, 0.4, 0.227], to: radio });
for (const x of [-0.3, 0, 0.3]) cyl(0.05, 0.05, 0.05, std(0x111111, { metalness: 0.6 }), { p: [x, 0.13, 0.25], r: [Math.PI / 2, 0, 0], to: radio }, 12);
const pilot = glow(0xFF5030, 0.12, { p: [0.4, 0.13, 0.25], a: 0.9 }); radio.add(pilot);
const stool = new THREE.Group(); ROOM.add(stool); stool.position.set(0.5, 0, 0.2);
cyl(0.25, 0.25, 0.06, wood, { p: [0, 0.62, 0], to: stool }); for (const a of [0, 2.1, 4.2]) cyl(0.025, 0.025, 0.6, wood, { p: [Math.cos(a) * 0.17, 0.3, Math.sin(a) * 0.17], to: stool }, 6);
// the hold: planking, a hatch of fog light above, dashed outlines where cargo was
const HOLD = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x040607); s.fog = new THREE.FogExp2(0x040607, 0.1); s.add(new THREE.HemisphereLight(0x4F8A92, 0x1A140C, 1.4)); return s; })();
const hatchL = new THREE.SpotLight(0x8FC9CF, 80, 10, 0.6, 0.6, 1.4); hatchL.position.set(0, 4, 0); hatchL.target.position.set(0, 0, 0); HOLD.add(hatchL); HOLD.add(hatchL.target);
box(6, 0.1, 5, wood, { p: [0, -0.05, 0], to: HOLD }); box(6, 3, 0.1, wood, { p: [0, 1.5, -1.8], to: HOLD }); box(0.1, 3, 5, wood, { p: [-2.2, 1.5, 0], to: HOLD }); box(0.1, 3, 5, wood, { p: [2.2, 1.5, 0], to: HOLD });
for (let i = 0; i < 9; i++) box(5.9, 0.02, 0.03, std(0x1C140C), { p: [0, 0.4 + i * 0.3, -1.74], to: HOLD });
const dashM = new THREE.LineDashedMaterial({ color: 0xFFC060, dashSize: 0.07, gapSize: 0.045, transparent: true, fog: false });
const ghost = (geo, p) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), dashM.clone()); l.computeLineDistances(); l.position.set(...p); HOLD.add(l);
  const f = mesh(geo, new THREE.MeshBasicMaterial({ color: 0xFFB547, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { to: l }); l.userData.f = f; return l; };
const sackGeo = new THREE.BoxGeometry(0.55, 0.32, 0.38);
const missing = {
  flour: [ghost(sackGeo, [-1.3, 0.16, -0.9]), ghost(sackGeo, [-0.7, 0.16, -0.9]), ghost(sackGeo, [-1.0, 0.48, -0.9])],
  rice: [ghost(sackGeo, [0.05, 0.16, -1.0]), ghost(sackGeo, [0.65, 0.16, -1.0])],
  kerosene: [ghost(new THREE.BoxGeometry(0.28, 0.42, 0.28), [1.4, 0.21, -0.6]), ghost(new THREE.BoxGeometry(0.28, 0.42, 0.28), [1.75, 0.21, -0.6]), ghost(new THREE.BoxGeometry(0.28, 0.42, 0.28), [1.4, 0.21, -0.95])],
};
const motes = points(300, 21, (r) => [(r() - 0.5) * 3, r() * 3, (r() - 0.5) * 3, (r() - 0.5) * 0.04, -0.02 - r() * 0.03, 0], { color: 0xBFD8DA, size: 0.025, a: 0.6 }); HOLD.add(motes);

// ===================================================================================== SPLIT: the hull cut at the waterline (ChatGPT's shot)
const SPLIT = new THREE.Scene(); SPLIT.add(new THREE.HemisphereLight(0x4F9AA3, 0x061012, 1.1));
const under = new THREE.PointLight(0x5FD0D8, 10, 9, 1.5); under.position.set(-0.6, -1.2, -1.5); SPLIT.add(under);
const engLamp = new THREE.PointLight(0xFFB050, 14, 4, 1.5); engLamp.position.set(-0.9, -0.05, -1.1); SPLIT.add(engLamp);
const cut = makeShip({ cut: true, fade: true }); SPLIT.add(cut); cut.userData.rafts.visible = false; cut.userData.dinghy.visible = false;
const eng = new THREE.Group(); cut.add(eng);
const glass = mesh(hullGeo().g, new THREE.MeshStandardMaterial({ color: 0xBFE9EE, transparent: true, opacity: 0.12, roughness: 0.1, metalness: 0.2, depthWrite: false }), { to: cut });
const rim = new THREE.LineSegments(new THREE.EdgesGeometry(hullGeo().g, 30), new THREE.LineBasicMaterial({ color: 0xBFE9EE, transparent: true, opacity: 0.5 })); cut.add(rim);
for (const z of [-0.26, 0.26]) { box(1.0, 0.34, 0.34, std(0x3C4446, { metalness: 0.5, roughness: 0.5 }), { p: [-0.7, -0.16, z], to: eng }); cyl(0.05, 0.05, 0.4, std(0x2A2F30, { metalness: 0.6 }), { p: [-0.7, 0.12, z], to: eng }); }
const pipeM = std(0x8D9393, { metalness: 0.7, roughness: 0.4 }), rustM = std(0x8A4A22, { roughness: 0.95 });
cyl(0.055, 0.055, 1.3, pipeM, { p: [-0.42, -0.02, -0.46], r: [0, 0, Math.PI / 2], to: eng }); cyl(0.055, 0.055, 0.55, rustM, { p: [-1.5, -0.02, -0.46], r: [0, 0, Math.PI / 2], to: eng });
const breakGlow = glow(0x7FE6EE, 0.9, { p: [-1.2, -0.02, -0.46], a: 0 }); eng.add(breakGlow);
const jet = points(500, 33, (r) => [-1.2, -0.02, -0.46, (r() - 0.5) * 0.3, -0.2 - r() * 0.6, (r() - 0.2) * 0.5], { color: 0x9FEFF5, size: 0.05, a: 0.9 }); eng.add(jet);
const flood = box(3.5, 1, 0.95, new THREE.MeshStandardMaterial({ color: 0x1D6B74, transparent: true, opacity: 0.45, roughness: 0.2, metalness: 0.3 }), { p: [-0.85, -0.5, 0], to: cut });
const lift = points(1600, 44, (r) => { const x = -2.5 + r() * 4.3, y = 0.62 + r() * 0.8, z = (r() - 0.5) * 1.0; return [x, y, z, (r() - 0.5) * 0.3, 0.25 + r() * 0.5, (r() - 0.5) * 0.3]; }, { color: 0xD8D0BE, size: 0.03, a: 0.8 }); cut.add(lift);
const houseMats = []; cut.userData.house.traverse(o => { if (o.isMesh && !houseMats.includes(o.material)) { o.material = o.material.clone(); o.material.transparent = true; houseMats.push(o.material); } });

// ===================================================================================== the bus front (end)
const BUS = nightScene({ density: 0.09, fog: 0x0B1316, bg: 0x070C0E }); BUS.children[0].intensity = 0.8;
const bus = new THREE.Group(); BUS.add(bus);
box(2.5, 2.9, 0.5, std(0x3A4246, { roughness: 0.45, metalness: 0.5 }), { p: [0, 1.85, 0], to: bus });
box(2.2, 1.1, 0.05, std(0x05080A, { roughness: 0.1, metalness: 0.8 }), { p: [0, 1.95, 0.26], to: bus });
for (const x of [-0.85, 0.85]) { box(0.3, 0.16, 0.05, basic(0xFFE9C0), { p: [x, 0.75, 0.26], to: bus }); bus.add(glow(0xFFD9A0, 1.4, { p: [x, 0.75, 0.32], a: 0.9 })); }
box(2.3, 0.08, 0.06, std(0x30363A, { metalness: 0.6 }), { p: [0, 0.4, 0.27], to: bus });
const boardA = boardTex(['LAST STOP', 'JOYITA · 1955']), boardB = boardTex(['NEXT STOP:', 'BARROW, ALASKA 1931']);
const slat = new THREE.Group(); slat.position.set(0, 2.98, 0.3); bus.add(slat);
const faceA = mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: boardA, fog: false }), { p: [0, 0, 0.001], to: slat });
const faceB = mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: boardB, fog: false }), { p: [0, 0, -0.001], r: [Math.PI, 0, 0], to: slat });
const busRoad = box(30, 0.1, 30, std(0x0B0E0F, { roughness: 0.4, metalness: 0.3 }), { p: [0, -0.05, 0], to: BUS });
BUS.add(glow(0xFF9A2E, 7, { p: [-3.5, 4.6, -4], a: 0.6 })); const busLamp = new THREE.PointLight(0xFF9A2E, 30, 14, 1.4); busLamp.position.set(-2.6, 4.5, 2.5); BUS.add(busLamp);

// ===================================================================================== documents (source stamps)
const docA = paperTex(1000, 660, (g) => { typed(g, ['FOUND 10 NOV 1955', 'WATERLOGGED, DRIFTING', 'NO PASSENGER OR CREW', 'MEMBER ABOARD'], 60, 112, { size: 64 }); }, 3);
const docB = paperTex(1000, 660, (g) => { typed(g, ['TUNED TO 2,182 KC', 'DISTRESS FREQUENCY', 'TRANSMITTER', 'INEFFECTIVE'], 60, 108, { size: 64 }); }, 5);
const docC = paperTex(1000, 600, (g) => { typed(g, ['FLOODING:', 'A CORRODED, BROKEN', 'GALVANISED PIPE'], 60, 120, { size: 66 }); }, 8);
const docD = paperTex(1000, 600, (g) => { typed(g, ['ABANDONED THE SHIP', 'EXPLANATION ...', 'HARD TO FIND'], 60, 120, { size: 66 }); }, 9);
const fragA = fragment(cam, docA, stampTex('N.Z. GAZETTE', '1956 · No. 1 · p. 7', { seed: 2 }), { w: 0.8, stampY: -0.3, stampW: 0.68 });
const fragB = fragment(cam, docB, stampTex('JOYITA INQUIRY', 'EVIDENCE · APIA · FEB 1956', { seed: 4 }), { w: 0.8, stampY: -0.3, stampW: 0.68 });
const fragC = fragment(cam, docC, stampTex('COMMISSION', 'REPORT TABLED 13 APR 1956', { seed: 6 }), { w: 0.8, stampY: -0.25 });
const fragD = fragment(cam, docD, stampTex('COMMISSION', 'REPORT · 1956', { seed: 8 }), { w: 0.8, stampY: -0.25 });
const frags = [fragA, fragB, fragC, fragD]; const CAMSCENES = [SEA, ROOM, HOLD, SPLIT];
function useFrags(scene) { if (cam.parent !== scene) scene.add(cam); }

// ===================================================================================== 2D pieces
function hook(t) {          // frame 0: the board with the record's place and date, and the two lines
  const a = 1 - seg(t, 4.6, 5.2); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; const img = hook.board ?? (hook.board = boardTex(['APIA TO TOKELAU', '3 OCTOBER 1955'], { w: 1024, h: 230, cell: 8 }).image);
  ctx.drawImage(img, (W - 900) / 2, 70, 900, 202); ctx.strokeStyle = '#2A2A2A'; ctx.lineWidth = 10; ctx.strokeRect((W - 900) / 2 - 5, 65, 910, 212);
  ctx.font = `900 92px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  for (const [s, y, c] of [['25 PEOPLE LEFT.', 430, '#FFFFFF'], ['ONLY THE SHIP', 540, AMBER], ['WAS FOUND.', 640, AMBER]]) { ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); }
  ctx.restore();
}
function dayCounter(t) {     // 3 Oct to 10 Nov 1955 inside the void
  const k = seg(t, 13.2, T(4, 'record') + 0.2); const d = new Date(Date.UTC(1955, 9, 3) + Math.round(k * 38) * 86400000);
  const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getUTCMonth()];
  chip(`${String(d.getUTCDate()).padStart(2, '0')} ${m} 1955`, W / 2, 300, { size: 64, a: clamp(seg(t, 12.7, 13.1)) });
}
function voidRoute(t) {      // the amber route breaks off short of Tokelau
  const a = clamp(seg(t, 12.5, 13.0)) * (1 - seg(t, 16.7, 17.3)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = AMBER; ctx.lineWidth = 6; ctx.setLineDash([]);
  const x0 = W * 0.32, y0 = 1240, x1 = W * 0.68, y1 = 600; const k = 0.55 * eout(seg(t, 12.6, 14.0));
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.stroke();
  ctx.setLineDash([10, 18]); ctx.strokeStyle = 'rgba(255,181,71,0.25)'; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x0, y0, 12, 0, 7); ctx.fill(); ctx.font = `700 40px "${TYPE}"`; ctx.textAlign = 'center'; ctx.fillText('APIA', x0, y0 + 58);
  ctx.globalAlpha = a * (t > T(4, 'tokelau') - 0.1 ? 1 : 0.35); ctx.strokeStyle = AMBER; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x1, y1, 16, 0, 7); ctx.stroke(); ctx.fillText('TOKELAU', x1, y1 - 44);
  ctx.restore();
  if (t > T(4, 'record') - 0.25) typeOn('NO RECORD', W / 2, 1010, seg(t, T(4, 'record') - 0.25, T(4, 'record') + 0.3), { size: 70, bg: 'rgba(0,0,0,0.92)', rule: '#555', color: '#E9E3D6' });
}
function peel(t) {           // legend versus record: the 1955 collision report peels off the hull, the commission's line is under it
  const t0 = T(10, 'at') - 0.1; if (t < t0) return; const pin = eout(seg(t, t0, t0 + 0.45));
  const cx = W / 2, cy = 690, w = 860, h = 520, rot = -0.03;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  // the record underneath
  ctx.fillStyle = '#D9D0BA'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = INK; ctx.font = `700 50px "${TYPE}"`; ctx.textAlign = 'left';
  ctx.fillText('NO EVIDENCE WHATEVER OF', 50, 110);
  const items = [['RAMMING', T(11, 'ramming')], ['FIRE', T(11, 'fire')], ['EXPLOSION', T(11, 'explosion')], ['ATTACK', T(11, 'attack')]];
  items.forEach(([s, tw], i) => { const x = 50 + (i % 2) * 400, y = 210 + Math.floor(i / 2) * 90; ctx.globalAlpha = t > tw - 0.05 ? 1 : 0.25; ctx.fillStyle = INK; ctx.fillText(s, x + 60, y); ctx.strokeStyle = '#9B1D1D'; ctx.lineWidth = 6; ctx.strokeRect(x, y - 38, 40, 40); if (t > tw) { ctx.beginPath(); ctx.moveTo(x + 6, y - 32); ctx.lineTo(x + 34, y - 4); ctx.moveTo(x + 34, y - 32); ctx.lineTo(x + 6, y - 4); ctx.stroke(); } });
  ctx.globalAlpha = 1; ctx.font = `700 34px "${TYPE}"`; ctx.fillStyle = '#7A1414'; ctx.fillText('COMMISSION OF INQUIRY · REPORT 1956', 50, 440);
  // the clipping on top, peeling from the top right corner
  const p = eout(seg(t, T(11, 'inquiry') - 0.05, T(11, 'inquiry') + 0.9)); const ux = -w, uy = h, L = Math.hypot(ux, uy), nx = ux / L, ny = uy / L;
  const d = p * L * 1.05; const inside = (x, y) => (x - w) * nx + (y - 0) * ny > d; // true = still flat
  const rect = [[0, 0], [w, 0], [w, h], [0, h]];
  const clip = (poly, keep) => { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = inside(...a) === keep, ib = inside(...b) === keep; if (ia) o.push(a); if (ia !== ib) { const fa = (a[0] - w) * nx + a[1] * ny - d, fb = (b[0] - w) * nx + b[1] * ny - d, s = fa / (fa - fb); o.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s)]); } } return o; };
  const flat = clip(rect, true), flap = clip(rect, false);
  const path = (poly) => { ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.globalAlpha = pin;
  if (flat.length) { ctx.save(); path(flat); ctx.clip(); ctx.fillStyle = '#C9C1AE'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1B1B1B'; ctx.font = `700 34px "${TYPE}"`; ctx.fillText('THE ARGUS, MELBOURNE · 14 NOV 1955', 40, 70);
    ctx.fillRect(40, 92, w - 80, 4); ctx.font = `74px "${HEAD}"`; ctx.fillText('"INVOLVED IN', 40, 210); ctx.fillText('A COLLISION"', 40, 300);
    ctx.font = `700 36px "${TYPE}"`; ctx.fillText('FIJI GOVERNMENT SPOKESMAN', 40, 390); ctx.fillText('SUVA, SUNDAY', 40, 440);
    ctx.fillStyle = 'rgba(40,60,60,0.18)'; for (let i = 0; i < 30; i++) ctx.fillRect(0, i * 18, w, 2); ctx.restore(); }
  if (flap.length > 2 && p > 0) { const refl = flap.map(([x, y]) => { const f = (x - w) * nx + y * ny - d; return [x - 2 * f * nx, y - 2 * f * ny]; });
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; path(refl); ctx.fillStyle = '#E6DFCC'; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function outlines(t) {       // 25 empty outlines: the people presumed lost (no figures, no faces)
  const a = clamp(seg(t, T(15, 'all') - 0.1, T(15, 'all') + 0.5)) * (1 - seg(t, 60.6, 61.0)); if (a <= 0) return;
  ctx.save(); ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
  for (let i = 0; i < 25; i++) { const c = i % 5, r = Math.floor(i / 5), x = W / 2 + (c - 2) * 150, y = 330 + r * 150; const ai = a * clamp(seg(t, T(15, 'all') + i * 0.04, T(15, 'all') + i * 0.04 + 0.25));
    const fade = t > T(16, 'people') ? 1 - 0.7 * seg(t, T(16, 'people'), T(16, 'were') + 0.3) : 1; ctx.globalAlpha = ai * fade;
    ctx.beginPath(); ctx.arc(x, y - 30, 20, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 42, y + 52); ctx.quadraticCurveTo(x - 40, y + 2, x, y); ctx.quadraticCurveTo(x + 40, y + 2, x + 42, y + 52); ctx.stroke(); }
  ctx.restore();
  if (t > T(15, 'presumed') - 0.1) chip('25 PRESUMED LOST', W / 2, 1110, { size: 54, a: a * eout(seg(t, T(15, 'presumed') - 0.1, T(15, 'presumed') + 0.2)) });
}
function chip3(t, v, text, t0, o = {}) { if (t < t0) return; const [x, y] = at(v); chip(text, clamp(x, 240, W - 240), clamp(y + (o.dy ?? 0), 170, 1240), Object.assign({ a: eout(seg(t, t0, t0 + 0.25)) }, o)); }

// ===================================================================================== SHOTS
const SHIP_DEP = V(0, 0, 0);
function sDepart(t) {       // 0 to 5.3: LAST KNOWN MINUTE, frozen; time resumes on "leaves"
  seaState('dep', t); useFrags(SEA); const go = T(2, 'leaves') - 0.15; const tf = Math.max(0, t - go);
  water.userData.wave(1.7 + tf * 1.0); ship.position.set(tf * 0.7, 0.02 + 0.02 * Math.sin(1.7 + tf * 1.3), 0); ship.rotation.set(0.02 * Math.sin(tf * 1.1), 0, 0.015 * Math.sin(tf * 0.9));
  spray.visible = true; spray.userData.move(Math.min(tf, 2.2) * 0.9, 3.5); spray.material.opacity = 0.95 * (1 - seg(tf, 0.8, 2.2));
  const k = ease(seg(t, 0, 5.3)); fov(38);
  shot(k, V(-10.2, 1.05, -8.4), V(-9.0, 1.0, -7.4), V(0.4, 0.9, 0.6), V(0.7, 0.95, 0.6));
  paint(SEA, cam);
}
function sLeave(t) {        // 5.3 to 10.9: she slides out, the route line toward Tokelau
  seaState('dep', t); const go = T(2, 'leaves') - 0.15, tf = t - go;
  water.userData.wave(1.7 + tf); ship.position.set(tf * 0.7, 0.02 + 0.02 * Math.sin(1.7 + tf * 1.3), 0); ship.rotation.set(0.02 * Math.sin(tf * 1.1), 0, 0.015 * Math.sin(tf * 0.9));
  spray.visible = tf < 2.3; spray.userData.move(Math.min(tf, 2.2) * 0.9, 3.5); spray.material.opacity = 0.95 * (1 - seg(tf, 0.8, 2.2));
  route.visible = true; const L = 2 + 40 * eout(seg(t, 7.0, 10.6)); route.scale.set(L, 1, 1); route.position.set(ship.position.x + 3.2 + L / 2, 0.03, 0); route.material.opacity = 0.9;
  const k = ease(seg(t, 5.3, 10.9)); const sx = ship.position.x;
  shot(k, V(sx - 8.2, 1.3, -7.4), V(sx - 10.5, 2.8, -3.2), V(sx + 0.8, 0.8, 0.4), V(sx + 9, 0.5, 0.6));
  paint(SEA, cam);
  chip3(t, V(sx + 0.9, 1.6, 0), '16 CREW', T(2, 'sixteen') - 0.05, { size: 50 });
  chip3(t, V(sx - 1.0, 1.35, 0), '9 PASSENGERS', T(2, 'nine') - 0.05, { size: 50, dy: 80 });
  if (t > 8.0) { const [x, y] = at(V(sx + 40, 0.1, 0)); chip('TO TOKELAU', clamp(x, 200, W - 200), clamp(y - 70, 200, 1200), { size: 44, a: eout(seg(t, 8.0, 8.4)) }); }
}
function sDissolve(t) {     // 10.9 to 12.7: the record stops, the world falls away
  seaState('dep', t); const go = T(2, 'leaves') - 0.15, tf = t - go;
  water.userData.wave(1.7 + tf); ship.position.set(tf * 0.7, 0.02, 0); route.visible = true; route.scale.set(42, 1, 1); route.position.set(ship.position.x + 3.2 + 21, 0.03, 0);
  const sx = ship.position.x; const k = ease(seg(t, 10.9, 12.7)); shot(k, V(sx - 10.5, 2.8, -3.2), V(sx - 11.2, 3.0, -2.6), V(sx + 9, 0.5, 0.6), V(sx + 10, 0.5, 0.6));
  const d = seg(t, T(3, 'record') - 0.05, T(3, 'stops') + 0.45);
  R.render(SEA, cam); ctx.save(); ctx.globalAlpha = 1 - ein(d); ctx.filter = `blur(${d * 10}px)`; ctx.drawImage(R.domElement, 0, 0); ctx.restore();
  if (d > 0) { dust.visible = true; dust.position.copy(ship.position); dust.userData.move(d * 2.2, -0.3); dust.material.opacity = 0.9 * (1 - seg(d, 0.6, 1)); R.render(DUST, cam); ctx.drawImage(R.domElement, 0, 0); }
}
const DUST = new THREE.Scene(); const dust = points(2400, 55, (r) => { const x = -3 + r() * 6.2, y = -0.1 + r() * 1.5, z = (r() - 0.5) * 1.4 * (1 - Math.max(0, x - 1.8) / 1.6); return [x, y, z, (r() - 0.5) * 1.5, r() * 1.2, (r() - 0.5) * 1.5]; }, { color: 0xFFD9A8, size: 0.035, a: 0.9 }); DUST.add(dust);
function sVoid(t) {         // 12.7 to 17.1: black void; the counter runs to 10 November; nothing is drawn but the record
  const VS = sVoid.s ?? (sVoid.s = voidScene()); aim(cam, V(0, 0, 10 - t * 2.5), V(0, 0, -50 - t * 2.5)); fov(38);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); R.render(VS, cam); ctx.drawImage(R.domElement, 0, 0);
  voidRoute(t); dayCounter(t);
}
function sFound(t) {        // 17.1 to 25.65: the discovery, waterlogged, listing to port, nobody aboard
  seaState('found', t); useFrags(SEA); water.userData.wave(30 + t * 0.8, 0.14);
  ship.position.set(0, -0.36 + 0.03 * Math.sin(t * 0.9), 0); ship.rotation.set(-0.3 + 0.025 * Math.sin(t * 0.7), 0, 0.03 * Math.sin(t * 0.5));
  const k = ease(seg(t, 17.1, 25.65)); fov(38);
  shot(k, V(7.8, 2.2, -7.4), V(4.6, 1.6, -7.6), V(-0.2, 0.3, 0), V(-0.4, 0.4, 0));
  const emerge = seg(t, 17.0, 18.6);
  paint(SEA, cam, ease(emerge));
  fragA.userData.set(t, T(5, 'waterlogged') + 0.5, T(6, 'aboard') - 0.05, 25.62, [0, 0.28]);
  if (fragA.visible) paintFrags();
  if (t > T(5, 'tenth') - 0.1) chip('10 NOVEMBER 1955', W / 2, 250, { size: 58, a: eout(seg(t, T(5, 'tenth') - 0.1, T(5, 'tenth') + 0.25)) * (1 - seg(t, T(5, 'waterlogged') + 0.4, T(5, 'waterlogged') + 0.7)) });
  if (t > T(5, 'fiji') - 0.1 && t < T(5, 'waterlogged') + 0.6) chip('NORTH OF FIJI', W / 2, 1180, { size: 50, a: eout(seg(t, T(5, 'fiji') - 0.1, T(5, 'fiji') + 0.2)) });
}
function paintFrags() {   // second pass: only the camera's document fragments, over the frame
  const sc = cam.parent; const hold = []; sc.children.forEach(c => { if (c !== cam) { hold.push([c, c.visible]); c.visible = false; } });
  const bg = sc.background, fg = sc.fog; sc.background = null; sc.fog = null; R.render(sc, cam); ctx.drawImage(R.domElement, 0, 0);
  hold.forEach(([c, v]) => (c.visible = v)); sc.background = bg; sc.fog = fg;
}
function sRadio(t) {        // 25.65 to 30.45: the wheelhouse, the dial on 2182
  useFrags(ROOM); fov(38); drawDial(eout(seg(t, T(7, 'tuned') - 0.1, T(7, 'distress') + 0.2)));
  pilot.material.opacity = 0.6 + 0.3 * Math.sin(t * 7);
  const k = ease(seg(t, 25.65, 30.45)); shot(k, V(-0.6, 1.75, 1.6), V(0.05, 1.5, 0.6), V(0.25, 1.2, -1.2), V(0.3, 1.35, -1.25));
  paint(ROOM, cam);
  fragB.userData.set(t, T(7, 'distress') + 0.15, T(7, 'ineffective') + 0.25, 30.42, [0, 0.36]); if (fragB.visible) paintFrags();
}
function sDeck(t) {         // 30.45 to 33.7: on the tilted deck: empty raft chocks, the empty dinghy cradle, a light still on
  seaState('found', t); useFrags(SEA); water.userData.wave(30 + t * 0.8, 0.14);
  ship.position.set(0, -0.36, 0); ship.rotation.set(-0.3, 0, 0.02 * Math.sin(t * 0.5));
  const k = ease(seg(t, 30.45, 33.7)); fov(40);
  shot(k, V(-6.6, 3.9, 2.6), V(-6.0, 3.6, 2.1), V(-1.2, 0.7, -0.2), V(-1.6, 0.6, -0.2));
  paint(SEA, cam);
  const wp = (v) => ship.localToWorld(v.clone());
  chip3(t, wp(V(-1.1, 1.45, 0)), 'RAFTS: GONE', T(8, 'rafts') - 0.05, { size: 54, dy: -70 });
  chip3(t, wp(V(-1.1, 1.45, 0)), 'LIFE JACKETS: GONE', T(8, 'jackets') - 0.05, { size: 54, dy: 30 });
  chip3(t, wp(V(-2.4, 0.75, 0)), 'DINGHY: GONE', T(8, 'dinghy') - 0.05, { size: 54, dy: 60 });
}
function sHold(t) {         // 33.7 to 37.0: the hold, outlines where the cargo was
  fov(40); const k = ease(seg(t, 33.7, 37.0)); shot(k, V(0.25, 2.0, 2.2), V(0.15, 1.8, 1.7), V(0.2, 0.3, -0.85), V(0.2, 0.28, -0.85));
  motes.userData.move(t - 33.7); const show = (arr, tw) => arr.forEach((l, i) => { const o = eout(seg(t, tw - 0.1 + i * 0.08, tw + 0.25 + i * 0.08)); l.material.opacity = o; l.userData.f.material.opacity = 0.1 * o; });
  show(missing.flour, T(9, 'flour')); show(missing.rice, T(9, 'rice')); show(missing.kerosene, T(9, 'kerosene'));
  paint(HOLD, cam);
  chip3(t, V(-1.0, 0.95, -0.9), 'FLOUR', T(9, 'flour'), { size: 54 }); chip3(t, V(0.35, 0.75, -1.0), 'RICE', T(9, 'rice'), { size: 54, dy: 40 }); chip3(t, V(1.55, 0.9, -0.75), 'KEROSENE', T(9, 'kerosene'), { size: 54, dy: -60 });
  if (t > T(9, 'missing') - 0.1) chip('MISSING FROM THE HOLD', W / 2, 1180, { size: 50, a: eout(seg(t, T(9, 'missing') - 0.1, T(9, 'missing') + 0.2)) });
}
function sPeel(t) {         // 37.0 to 44.45: the hull side, the 1955 report peels away to the commission's finding
  seaState('found', t); water.userData.wave(30 + t * 0.8, 0.14); ship.position.set(0, -0.36, 0); ship.rotation.set(-0.3, 0, 0);
  fov(38); const k = ease(seg(t, 37.0, 44.45)); shot(k, V(0.6, 0.7, -4.6), V(0.2, 0.6, -4.1), V(0.4, 0.2, 0), V(0.2, 0.2, 0));
  paint(SEA, cam, 1, 'brightness(0.7)'); peel(t);
}
function sSplit(t) {        // 44.45 to 55.45: the hull cut at the waterline; below, the broken pipe; above, the deck dissolves to black
  const y0 = 0.0; fov(38);
  const pull = ease(seg(t, T(13, 'but') - 0.2, T(13, 'sank') + 0.4)), far = ease(seg(t, T(14, 'abandoned') - 0.3, 55.45));
  const p0 = V(-0.95, -0.12, -4.9), p1 = V(-0.3, 0.3, -9.5), p2 = V(-0.2, 1.4, -12.5);
  const pos = pull < 1 ? vlerp(p0, p1, pull) : vlerp(p1, p2, far); const look = pull < 1 ? vlerp(V(-0.95, -0.02, 0), V(-0.3, 0.35, 0), pull) : vlerp(V(-0.3, 0.35, 0), V(-0.2, 1.2, 0), far);
  aim(cam, pos.add(V(0.02 * Math.sin(t * 0.6), 0, 0)), look); useFrags(SPLIT);
  cut.position.set(0, -0.3 + 0.02 * Math.sin(t * 0.8), 0); cut.rotation.set(-0.08, 0, 0);
  // backdrop: black above the waterline, murky teal below
  const [, wy] = at(V(0, y0, 0)); const g = ctx.createLinearGradient(0, wy, 0, H); g.addColorStop(0, '#0F4A52'); g.addColorStop(1, '#03161A');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, wy, W, H - wy);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(120,220,230,${0.04 + 0.02 * Math.sin(t + i)})`; ctx.beginPath(); const x = 120 + i * 210 + 30 * Math.sin(t * 0.4 + i); ctx.moveTo(x, wy); ctx.lineTo(x + 60, wy); ctx.lineTo(x + 200, H); ctx.lineTo(x + 80, H); ctx.fill(); }
  const brk = seg(t, T(12, 'broke') - 0.1, T(12, 'broke') + 0.3); breakGlow.material.opacity = 0.4 + 0.6 * brk;
  jet.visible = t > T(12, 'broke') - 0.1; jet.userData.move(((t - T(12, 'broke')) % 0.9 + 0.9) % 0.9, 1.5);
  flood.scale.y = lerp(0.15, 0.62, ease(seg(t, T(12, 'sea') - 0.2, T(12, 'sea') + 1.6))); flood.position.y = -0.5 + flood.scale.y * 0.5;
  const dis = seg(t, T(14, 'commission'), T(14, 'why') + 0.4); houseMats.forEach(m => (m.opacity = 1 - dis)); cut.userData.house.visible = dis < 1;
  lift.visible = dis > 0; lift.userData.move(dis * 3.0, 0); lift.material.opacity = 0.8 * Math.sin(Math.PI * clamp(dis * 1.2));
  R.render(SPLIT, cam); ctx.drawImage(R.domElement, 0, 0);
  ctx.fillStyle = 'rgba(200,240,245,0.55)'; ctx.fillRect(0, wy - 1.5, W, 3);
  fragC.userData.set(t, T(12, 'corroded') - 0.2, T(12, 'broke') + 0.1, T(13, 'but') - 0.1, [0, 0.42]);
  fragD.userData.set(t, T(14, 'abandoned') - 0.1, T(14, 'why') - 0.05, 55.42, [0, 0.42]);
  if (fragC.visible || fragD.visible) paintFrags();
  if (t > T(13, 'sank') - 0.15 && t < T(14, 'commission')) chip('SHE NEVER SANK', W / 2, 1180, { size: 54, a: eout(seg(t, T(13, 'sank') - 0.15, T(13, 'sank') + 0.15)) });
}
function sLost(t) {         // 55.45 to 61.0: twenty-five empty outlines; the ship drifts into fog
  seaState('found', t); water.userData.wave(30 + t * 0.8, 0.14); ship.position.set(-(t - 55) * 0.25, -0.36, 0); ship.rotation.set(-0.3, 0.4, 0);
  fov(38); const k = ease(seg(t, 55.45, 61.0)); shot(k, V(9, 3.2, -14), V(11, 3.6, -18), V(-1, 0.4, 0), V(-2, 0.6, 0));
  SEA.fog.density = lerp(0.045, 0.07, k);
  paint(SEA, cam, 1, 'brightness(0.8)');
  ctx.fillStyle = `rgba(0,0,0,${0.35 * clamp(seg(t, 55.5, 56.2))})`; ctx.fillRect(0, 0, W, H); outlines(t);
}
function sVerdict(t) {      // 61.0 to 62.35: the evidence stamp
  seaState('found', t); water.userData.wave(30 + t * 0.8, 0.14); ship.position.set(-(t - 55) * 0.25, -0.36, 0); ship.rotation.set(-0.3, 0.4, 0); SEA.fog.density = 0.07;
  shot(1, V(11, 3.6, -18), V(11, 3.6, -18), V(-2, 0.6, 0), V(-2, 0.6, 0)); paint(SEA, cam, 1, 'brightness(0.45)');
  verdict('UNRESOLVED', t, 60.75, { ref: 'FATE OF THE 25 UNKNOWN', y: H * 0.42 });
}
function sBoard(t) {        // 62.35 to end: the bus in fog; the board flips to the next stop; one bell
  fov(38); const k = ease(seg(t, 62.1, DUR)); shot(k, V(0.4, 2.55, 7.4), V(0.2, 2.7, 6.7), V(0, 2.6, 0), V(0, 2.8, 0));
  const f = ease(seg(t, 62.2, 62.45)); slat.rotation.x = -Math.PI * f;
  paint(BUS, cam);
  if (t > 62.45) { ctx.save(); ctx.globalAlpha = eout(seg(t, 62.45, 62.7)); ctx.font = `800 46px "${SANS}"`; ctx.textAlign = 'center'; ctx.fillStyle = '#E9E3D6'; ctx.fillText('SUBSCRIBE', W / 2, 1230); ctx.restore(); }
}
const SHOTS = [[0, sDepart], [5.3, sLeave], [10.9, sDissolve], [12.7, sVoid], [17.1, sFound], [25.65, sRadio], [30.45, sDeck], [33.7, sHold], [37.0, sPeel], [44.45, sSplit], [55.45, sLost], [60.7, sVerdict], [62.1, sBoard]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  frags.forEach(f => (f.visible = false)); jet.visible = false; dust.visible = false;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.06 && c !== 12.7 && c !== 17.1) fl = Math.max(fl, (1 - (t - c) / 0.06) * 0.08);
  finish(t, { flash: fl, caps: t < 60.75, overlay: () => { if (t < 5.3) hook(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
