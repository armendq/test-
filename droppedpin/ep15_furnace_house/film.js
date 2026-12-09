// Odd Postcards episode 15 (TRUE SCARY PLACE 1): the house where the empty hall had footsteps. A rented house, winter 1912 to 1913.
// Source: W. H. Wilmer, American Journal of Ophthalmology 4(2), Feb 1921 (the mother's written account with the nurse's words).
// window.frame(t) paints one frame onto #out. Every shot is keyed to LINE starts LT(i) and single words TW(line, word).
// THE HOUSE (one scene, a doll's-house section open to +z): basement y -3.2..0 (the furnace), ground 0..3.2 (parlour, dining),
// first 3.2..6.4 (parents left, children right), second 6.4..9.6 (the nurse's room left, the landing right), third 9.6..12.8 (the upper hall).
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, glow, Toon, project, label, setCaptions, finish, camera, aim, canvasTex, skyDome } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', NAVY = 'rgba(16,22,48,0.88)';

// cuts
const C = {
  b: LT(2) - 0.12, c: LT(3) - 0.12, d: LT(4) - 0.12, e: LT(5) - 0.12, f: LT(6) - 0.12, g: LT(7) - 0.12, h: LT(8) - 0.12, i: LT(9) - 0.12,
  j: LT(10) - 0.12, k: LT(13) - 0.12, l: LT(14) - 0.12, m: LT(15) - 0.14,
};
const TPC = TW(15, 'lived', 0.4) - 0.12;          // the postcard stamps in

// =====================================================================  THE HOUSE
const SC = new THREE.Scene(); SC.background = new THREE.Color('#060918');
const hemi = new THREE.HemisphereLight(0x6F86B8, 0x1A1426, 0.7); SC.add(hemi);
const moon = new THREE.DirectionalLight(0x9DB4FF, 0.55); moon.position.set(8, 14, 10); SC.add(moon);
const FL = [-3.2, 0, 3.2, 6.4, 9.6], FH = 3.2, HW = 6, HD = 3;          // floor levels, floor height, half width, half depth
const wallM = (c) => toon(c);
const HOUSE = new THREE.Group(); SC.add(HOUSE);
function wallpaper(base, line, seed) {      // a striped, sprigged wallpaper texture
  return canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.globalAlpha = 0.35; g.lineWidth = 6; for (let x = 16; x < w; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } const r = rnd(seed); g.globalAlpha = 0.28; g.fillStyle = line; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r() * w, r() * h, 5, 0, 7); g.fill(); } });
}
function room(x0, x1, fy, base, line, seed, o = {}) {      // back wall, the side walls, the floor; front open
  const g = new THREE.Group(); const w = x1 - x0, cx = (x0 + x1) / 2; const tex = wallpaper(base, line, seed); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 2.2, 1.4);
  const wm = new THREE.MeshToonMaterial({ color: 0xffffff, map: tex, gradientMap: null });
  mesh(new THREE.BoxGeometry(w, FH, 0.2), wm, { p: [cx, fy + FH / 2, -HD], to: g, cast: false });
  [x0, x1].forEach(x => mesh(new THREE.BoxGeometry(0.2, FH, HD * 2), wm, { p: [x, fy + FH / 2, 0], to: g, cast: false }));
  box(w, 0.2, HD * 2, o.floor ?? '#3A2A22', { p: [cx, fy - 0.1, 0], to: g, cast: false });
  box(w, 0.06, 0.22, '#1E1612', { p: [cx, fy + 0.12, -HD + 0.12], to: g, cast: false });      // skirting board
  if (!o.noRail) box(w, 0.06, 0.06, '#5A4636', { p: [cx, fy + 2.35, -HD + 0.13], to: g, cast: false });      // picture rail
  HOUSE.add(g); return g;
}
// the rooms
const RM = {
  base: room(-HW, HW, FL[0], '#2A3038', '#1A1E24', 1, { floor: '#2B2B2E', noRail: true }),
  parlour: room(-HW, 0, FL[1], '#2E4A44', '#C9B98E', 2), dining: room(0, HW, FL[1], '#4A2A33', '#C9A27E', 3),
  parents: room(-HW, 0, FL[2], '#3E3550', '#C7B48C', 4), kids: room(0, HW, FL[2], '#24484C', '#E6D7A8', 5),
  nurse: room(-HW, 0, FL[3], '#34405E', '#D9C9A0', 6), landing: room(0, HW, FL[3], '#3A3346', '#B8A78C', 7),
  upper: room(-HW, HW, FL[4], '#2C2A36', '#8E8270', 8),
};
box(HW * 2 + 0.4, 0.3, HD * 2 + 0.4, '#2B2026', { p: [0, FL[4] + FH + 0.15, 0], to: HOUSE, cast: false });      // top ceiling
// roof and chimney stack (seen in the wide)
const roof = new THREE.Shape(); roof.moveTo(-HW - 0.6, 0); roof.lineTo(HW + 0.6, 0); roof.lineTo(0, 3.6); roof.closePath();
mesh(new THREE.ExtrudeGeometry(roof, { depth: HD * 2 + 0.6, bevelEnabled: false }), toon('#2A2433'), { p: [0, FL[4] + FH + 0.3, -HD - 0.3], to: HOUSE, cast: false });
mesh(new THREE.ExtrudeGeometry(roof, { depth: 0.05, bevelEnabled: false }), toon('#E8EEF6'), { p: [0, FL[4] + FH + 0.42, -HD - 0.33], s: [1.0, 1.04, 1], to: HOUSE, cast: false });
const flue = box(0.7, FL[4] + FH + 5 - FL[0], 0.6, '#6A3A2E', { p: [-1.6, (FL[0] + FL[4] + FH + 5) / 2, -HD - 0.1], to: HOUSE, cast: false });      // the brick chimney in the back wall
// the outside: snow ground, night sky, a street lamp, falling snow
const sky = skyDome(SC, [[0, '#0B1230'], [0.4, '#18244A'], [0.5, '#2A3560'], [0.52, '#1A1E2E'], [1, '#0A0C14']], 260);
const snowG = box(120, 0.2, 60, '#C9D4E6', { p: [0, -0.1, 30 + HD], to: SC, cast: false });
const lampPost = new THREE.Group(); SC.add(lampPost); lampPost.position.set(9.5, 0, 6);
cyl(0.08, 0.1, 4.2, '#1E2230', { p: [0, 2.1, 0], to: lampPost }); box(0.5, 0.6, 0.5, '#2A2E3E', { p: [0, 4.4, 0], to: lampPost });
glow(0xFFD9A0, 3.2, { p: [0, 4.4, 0.1], to: lampPost, a: 0.9 });
const SNOW = (() => { const n = 900, r = rnd(15), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 40; p[i * 3 + 1] = r() * 22 - 1; p[i * 3 + 2] = 3.5 + r() * 18; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xE8F0FF, size: 0.09, transparent: true, opacity: 0.85 })); SC.add(m); m.userData.base = p.slice(); return m; })();
function snow(t) { const a = SNOW.geometry.attributes.position.array, b = SNOW.userData.base; for (let i = 0; i < a.length; i += 3) { a[i + 1] = ((b[i + 1] - t * 0.9) % 23 + 23) % 23 - 1; a[i] = b[i] + Math.sin(t * 0.7 + i) * 0.3; } SNOW.geometry.attributes.position.needsUpdate = true; }

// ---------- furniture
function bed(x, z, fy, w = 1.1, l = 2.0, o = {}) {      // headboard at the back (smaller z); the foot toward +z
  const g = new THREE.Group(); g.position.set(x, fy, z); HOUSE.add(g);
  const frame = o.frame ?? '#6E5A44';
  box(w + 0.1, 1.15, 0.08, frame, { p: [0, 0.58, 0], to: g }); box(w + 0.1, 0.62, 0.08, frame, { p: [0, 0.31, l], to: g });
  box(w, 0.22, l, '#E9E2D2', { p: [0, 0.48, l / 2], to: g });
  const blanket = box(w + 0.04, 0.12, l * 0.72, o.blanket ?? '#7A4E52', { p: [0, 0.62, l * 0.62], to: g });
  const pillow = box(w * 0.8, 0.16, 0.36, '#F4F0E6', { p: [0, 0.66, 0.24], r: [-0.5, 0, 0], to: g });
  return { g, blanket, pillow, x, z, fy, w, l };
}
function gasJet(x, y, z, room, col = 0xFFD7A0) {      // a wall bracket with a flame and its light
  const g = new THREE.Group(); g.position.set(x, y, z); HOUSE.add(g);
  box(0.06, 0.06, 0.3, '#8C7A50', { p: [0, 0, 0.15], to: g }); const f = glow(col, 0.55, { p: [0, 0.1, 0.32], to: g });
  const L = new THREE.PointLight(col, 4.0, 7.5, 1.6); L.position.set(0, 0.1, 0.5); g.add(L); return { g, f, L };
}
function table(x, z, fy, r = 0.45) { const g = new THREE.Group(); g.position.set(x, fy, z); HOUSE.add(g); cyl(r, r, 0.06, '#5A3E2C', { p: [0, 0.74, 0], to: g }); cyl(0.05, 0.08, 0.72, '#3E2A1E', { p: [0, 0.37, 0], to: g }); return g; }
function lamp(parent, p, col = 0xFFC47A, i = 3.5) { const g = new THREE.Group(); g.position.set(...p); parent.add(g); cyl(0.09, 0.12, 0.22, '#9C7A3A', { p: [0, 0.11, 0], to: g }); sph(0.13, toon('#FFE2A8', { emissive: 0xFFB050, emissiveIntensity: 0.8 }), { p: [0, 0.32, 0], to: g }); const f = glow(col, 0.9, { p: [0, 0.32, 0], to: g, a: 0.8 }); const L = new THREE.PointLight(col, i, 6.5, 1.5); L.position.set(0, 0.35, 0); g.add(L); return { g, f, L }; }
function doorway(x, z, fy, rotY = 0, dark = '#05060C') { const g = new THREE.Group(); g.position.set(x, fy, z); g.rotation.y = rotY; HOUSE.add(g); box(0.98, 2.15, 0.24, flat(dark), { p: [0, 1.08, 0], to: g, cast: false }); box(1.14, 0.1, 0.26, '#4A3828', { p: [0, 2.2, 0], to: g }); [-0.54, 0.54].forEach(dx => box(0.08, 2.2, 0.26, '#4A3828', { p: [dx, 1.1, 0], to: g })); return g; }
function windowPane(x, y, z, w = 1.0, h = 1.5, rotY = 0) {      // a dark window with snow and a cold glow
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; HOUSE.add(g);
  box(w, h, 0.05, flat('#1A2A52'), { p: [0, 0, 0], to: g, cast: false }); box(w + 0.14, 0.08, 0.16, '#E6E0D2', { p: [0, -h / 2, 0.05], to: g }); box(0.05, h, 0.08, '#E6E0D2', { p: [0, 0, 0.04], to: g }); box(w, 0.05, 0.08, '#E6E0D2', { p: [0, 0, 0.04], to: g });
  box(w, 0.12, 0.06, flat('#DCE6F4'), { p: [0, -h / 2 + 0.08, 0.03], to: g, cast: false });
  return g;
}
// the nurse's room (second floor, left): the bed against the back wall, the door to the landing in the partition at x = 0
const NB = bed(-3.0, -2.86, FL[3], 1.15, 2.05, { blanket: '#6E4A5A' });
const nurseJet = gasJet(-4.35, FL[3] + 1.85, -2.86, 'nurse');
const NDOOR = doorway(-0.02, -1.2, FL[3], Math.PI / 2, '#04050A');
windowPane(-5.88, FL[3] + 1.55, -0.8, 1.0, 1.5, Math.PI / 2);
const nTable = table(-4.7, -1.0, FL[3], 0.38); const nLamp = lamp(nTable, [0, 0.77, 0], 0xFFC47A, 4.5);
[[-5.25, -1.0], [-4.15, -1.0]].forEach(([x, z]) => { box(0.42, 0.06, 0.42, '#4A3424', { p: [x, FL[3] + 0.46, z], to: HOUSE }); box(0.42, 0.5, 0.06, '#4A3424', { p: [x, FL[3] + 0.72, z - 0.2], to: HOUSE }); });
const ceilRose = cyl(0.3, 0.3, 0.04, '#D9CDB4', { p: [-3.2, FL[4] - 0.02, -1.0], to: HOUSE, cast: false });
// the children's room (first floor, right): three small beds, a window with a fern
const KB = [1.4, 3.0, 4.6].map((x, i) => bed(x, -2.86, FL[2], 0.8, 1.45, { blanket: ['#5C7A9A', '#8A5A6A', '#6A8A5A'][i] }));
const kidsJet = gasJet(5.86, FL[2] + 1.85, -1.4, 'kids'); kidsJet.g.rotation.y = -Math.PI / 2;
windowPane(5.88, FL[2] + 1.6, 1.1, 1.0, 1.5, -Math.PI / 2);
const fern = new THREE.Group(); fern.position.set(5.55, FL[2] + 0.9, 1.1); fern.scale.setScalar(1.6); HOUSE.add(fern); cyl(0.14, 0.1, 0.22, '#9A5A3A', { p: [0, 0.11, 0], to: fern }); box(0.3, 0.05, 1.2, '#E6E0D2', { p: [0.1, -0.02, 0], to: HOUSE }).position.set(5.7, FL[2] + 0.88, 1.1);
const FRONDS = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; const m = box(0.08, 0.5, 0.02, toon('#4E8A3A'), { p: [Math.cos(a) * 0.08, 0.42, Math.sin(a) * 0.08], to: fern }); m.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); m.userData.a = a; return m; });
const kDoor = doorway(0.02, -0.4, FL[2], Math.PI / 2, '#0A0B14');
// the coat hook in the children's room: the traveler's yellow raincoat
const coat = new THREE.Group(); coat.position.set(0.25, FL[2] + 1.7, 0.9); HOUSE.add(coat); box(0.06, 0.06, 0.2, '#8C7A50', { p: [0, 0.2, 0], to: coat }); cone(0.32, 1.05, '#FFC83D', { p: [0.12, -0.3, 0], to: coat }); sph(0.2, '#FFC83D', { p: [0.12, 0.26, 0], to: coat });
// the parents' room (first floor, left)
const PB = bed(-3.0, -2.86, FL[2], 1.6, 2.05, { blanket: '#4A5A7A' }); gasJet(-4.6, FL[2] + 1.85, -2.86);
// the parlour and the dining room (ground floor)
const pTable = table(-3.0, -1.2, FL[1], 0.5); lamp(pTable, [0, 0.77, 0], 0xFFC47A, 3.0); box(1.6, 0.9, 0.6, '#4A3A3A', { p: [-4.8, FL[1] + 0.45, -2.5], to: HOUSE });
const dTable = box(2.4, 0.08, 1.1, '#4E3424', { p: [3.0, FL[1] + 0.76, -1.2], to: HOUSE }); gasJet(1.2, FL[1] + 1.85, -2.86); box(1.0, 1.3, 0.05, flat('#8A9AB0'), { p: [4.6, FL[1] + 1.6, -2.88], to: HOUSE, cast: false });
// the landing (second floor, right): the stairs come up at the far right; a doorway to the nurse's room on the left wall
const STEP = []; for (let i = 0; i < 9; i++) STEP.push(box(1.2, 0.18, 0.34, '#3E2E24', { p: [5.1, FL[3] - 3.2 + (i + 1) * 0.355, 1.6 - i * 0.34], to: HOUSE }));
const landJet = gasJet(2.4, FL[3] + 1.85, -2.86, 'landing', 0xBFD0FF); landJet.L.intensity = 1.2;
// the upper hall (third floor): five open dark doorways on the back wall, a hall runner, the stair head on the left
const UD = [-4.4, -2.2, 0, 2.2, 4.4].map(x => doorway(x, -2.82, FL[4], 0, '#020308'));
box(10.5, 0.02, 1.2, '#5A2A2E', { p: [0, FL[4] + 0.01, -0.6], to: HOUSE, cast: false });
const upJet = gasJet(5.86, FL[4] + 1.85, 0.4, 'upper', 0x9FB4E8); upJet.g.rotation.y = -Math.PI / 2; upJet.L.intensity = 0.0;
// the basement: the furnace, its door, the hot-air ducts, the cellar stairs
const FURN = new THREE.Group(); FURN.position.set(-1.6, FL[0], -1.2); HOUSE.add(FURN);
cyl(1.0, 1.1, 1.9, '#2E2A2A', { p: [0, 0.95, 0], to: FURN }); cyl(0.8, 1.0, 0.5, '#3A3434', { p: [0, 2.1, 0], to: FURN });
[0.45, 1.15, 1.75].forEach(y => cyl(1.12, 1.12, 0.06, '#4A4440', { p: [0, y, 0], to: FURN }));
const fDoorTex = canvasTex(128, 100, (g, w, h) => { g.fillStyle = '#2A2422'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFD060'); gr.addColorStop(0.6, '#FF7A20'); gr.addColorStop(1, '#B83A10'); g.fillStyle = gr; for (let i = 0; i < 6; i++) g.fillRect(12 + i * 19, 22, 10, 56); g.strokeStyle = '#5A4A44'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#8A7A70'; g.fillRect(w - 26, h / 2 - 6, 18, 12); });
const fDoor = box(0.62, 0.48, 0.06, flat('#FFFFFF', { map: fDoorTex }), { p: [0, 0.62, 1.07], to: FURN, cast: false });
const fGlow = glow(0xFF7A2A, 2.6, { p: [0, 0.62, 1.2], to: FURN, a: 0.9 });
const fLight = new THREE.PointLight(0xFF7A2A, 9, 9, 1.4); fLight.position.set(0, 0.8, 1.6); FURN.add(fLight);
box(0.36, 0.6, 0.36, '#4A3C34', { p: [0, 2.6, -0.4], to: FURN });      // the smoke pipe to the flue
cyl(0.16, 0.16, 1.2, '#4A3C34', { p: [0, 2.9, -1.0], r: [Math.PI / 2, 0, 0], to: FURN });
// the ducts (the hot-air pipes up the back wall into the rooms): duct L to the left rooms, duct R to the right rooms
const DUCT = { L: [V(-1.6, FL[0] + 2.4, -1.2), V(-3.4, FL[0] + 2.8, -2.6), V(-3.4, FL[1] + 0.1, -2.6), V(-3.4, FL[4], -2.6)], R: [V(-1.6, FL[0] + 2.4, -1.2), V(1.6, FL[0] + 2.8, -2.6), V(1.6, FL[1] + 0.1, -2.6), V(1.6, FL[4], -2.6)] };
Object.values(DUCT).forEach(P => { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = b.clone().sub(a), m = cyl(0.17, 0.17, d.length(), '#6A6A70', { to: HOUSE, cast: false }); m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } });
const REG = [[-3.4, FL[1]], [-3.4, FL[2]], [-3.4, FL[3]], [1.6, FL[1]], [1.6, FL[2]], [1.6, FL[3]]].map(([x, y]) => box(0.5, 0.03, 0.4, '#1E1E22', { p: [x, y + 0.02, -2.4], to: HOUSE, cast: false }));
const CSTEP = []; for (let i = 0; i < 9; i++) CSTEP.push(box(1.1, 0.18, 0.34, '#4A3E36', { p: [4.4, FL[0] + (i + 1) * 0.355, 1.8 - i * 0.36], to: HOUSE }));
const baseJet = new THREE.PointLight(0x8090B8, 0.6, 8, 1.5); baseJet.position.set(3.5, FL[0] + 2.6, 0.5); HOUSE.add(baseJet);

// =====================================================================  the carbon monoxide shimmer (schematic): ribbons along the ducts and into the rooms
const SHIM = (() => {
  const tex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(160,240,230,0)'); gr.addColorStop(0.5, 'rgba(170,250,240,0.85)'); gr.addColorStop(1, 'rgba(160,240,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  tex.wrapT = THREE.RepeatWrapping;
  const mk = (P, k) => { const curve = new THREE.CatmullRomCurve3(P.map(p => p.clone().add(V(0, 0, 0.35))), false, 'centripetal', 0.2); const geo = new THREE.TubeGeometry(curve, 120, 0.22, 8, false); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xA8F4EC, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); HOUSE.add(m); m.userData = { curve, k }; return m; };
  const tubes = [mk(DUCT.L, 0), mk(DUCT.R, 0.05)];
  // puffs that drift out of each register into the room
  const puffs = REG.map((r, i) => { const s = glow(0x9FF0E4, 1.6, { p: [r.position.x, r.position.y + 0.4, -2.2], to: HOUSE, a: 0 }); s.userData.i = i; return s; });
  return { tubes, puffs };
})();
function shimmer(t, k) {      // k 0..1: how far the gas has climbed (0 the furnace, 1 the top floor)
  SHIM.tubes.forEach(m => { const a = clamp(k * 1.2) * 0.55; m.material.opacity = a; m.geometry.setDrawRange(0, Math.floor(clamp(k) * m.geometry.index.count)); });
  SHIM.puffs.forEach((s, i) => { const fl = (i % 3) + 1, reach = (FL[fl] - FL[0] + 0.4) / (FL[4] - FL[0]); const a = clamp((k - reach) * 6); s.material.opacity = a * (0.45 + 0.15 * Math.sin(t * 2 + i)); s.position.y = s.userData.y0 ?? (s.userData.y0 = s.position.y); s.position.y = s.userData.y0 + 0.3 * Math.sin(t * 0.9 + i); s.scale.setScalar(1.6 + a * 0.8 + 0.2 * Math.sin(t * 1.3 + i)); });
}

// =====================================================================  cast (flat inked cards)
const ALL = [];
function mk(o = {}) { const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false; c.mesh.rotation.order = 'YXZ'; ALL.push(c); return c; }
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); c.mesh.rotation.x = o.rx ?? 0; c.mesh.rotation.z = o.rz ?? 0;
  if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.2, armR: 0.2, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, noArms: false }, st));
  c.mesh.material.color.set(o.tint ?? 0xffffff); c.mesh.material.opacity = o.a ?? 1; c.mesh.material.transparent = true; c.mesh.renderOrder = o.ro ?? 5;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; });
// the children's nurse: dark dress, white apron, white cap. The governess: grey, no apron. The strangers of her account: a young woman in a large picture hat, an older bald man.
const NURSE = { kind: 'woman', coat: '#2E3550', coatD: '#22283E', hair: '#7A4A2A', face: '#FFE4CC', legs: '#2E3550', boots: '#1b1b2f', nurseCap: true, skirt: true, sleeves: 0.82, h: 1.75 };
const nurse = mk(NURSE), nurseHi = mk(Object.assign({}, NURSE, { res: 2 }));
const gov = mk({ kind: 'woman', coat: '#5A5E6E', coatD: '#44485A', hair: '#2E2420', face: '#FFE0C4', noApron: true, skirt: true, legs: '#5A5E6E', boots: '#1b1b2f', h: 1.72 });
const strW = mk({ kind: 'woman', back: true, coat: '#2A2230', coatD: '#1E1824', hair: '#1C1418', picHat: '#3A2A40', picBand: '#6A4A5A', skirt: true, legs: '#2A2230', boots: '#120E14', h: 1.72 });
const strM = mk({ kind: 'man', back: true, coat: '#3A3C44', coatD: '#2A2C32', hair: '#E8C8AA', face: '#E8C8AA', bald: true, tuft: '#8E8A80', legs: '#2A2C32', boots: '#120E14', h: 1.8 });
const KID = (coat, hair, face) => ({ kind: 'child', coat, coatD: coat, hair, face, legs: '#E8E4DA', boots: '#E8E4DA', h: 1.15 });
const kids = [KID('#F2EEE4', '#6A4A2A', '#FFE2C8'), KID('#F2EEE4', '#B8823A', '#FFE2C8'), KID('#F2EEE4', '#3E2A1E', '#FFE2C8')].map(o => mk(o));
const kidsPale = [KID('#F2EEE4', '#6A4A2A', '#E6E8DC'), KID('#F2EEE4', '#B8823A', '#E8E9DE'), KID('#F2EEE4', '#3E2A1E', '#E4E6DA')].map(o => mk(o));
const boy = mk(KID('#F4F0E6', '#B8823A', '#FFE2C8'));
const expert = mk({ kind: 'man', coat: '#2E3A4A', coatD: '#222C3A', hair: '#5A4632', face: '#FFE0C4', fedora: '#2A2420', stache: true, legs: '#2A2C34', boots: '#1b1b2f', h: 1.85 });
const parents = [mk({ kind: 'man', coat: '#E8E4DA', coatD: '#E8E4DA', hair: '#4A3628', face: '#EDE6D8', h: 1.8 }), mk({ kind: 'woman', coat: '#E8E4DA', coatD: '#E8E4DA', hair: '#6A4A2E', face: '#EFE8DA', noApron: true, h: 1.72 })];
const old = [mk({ kind: 'man', coat: '#5A4A3A', coatD: '#463828', hair: '#8A7A6A', face: '#F2D8BC', stache: true, legs: '#3A3028', boots: '#1b1b2f', h: 1.82 }), mk({ kind: 'woman', coat: '#6A4A52', coatD: '#523840', hair: '#4A3428', face: '#F6DCC4', skirt: true, noApron: true, legs: '#6A4A52', boots: '#1b1b2f', h: 1.72 }), mk(Object.assign(KID('#7A6A5A', '#5A3A22', '#F8DCC2'), {}))];
const trav = mk({ h: 1.9 });

// =====================================================================  helpers: render, grade, labels, props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, cam.position.distanceTo(p));
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#9AA8D8'); gr.addColorStop(0.55, '#D8DCF0'); gr.addColorStop(1, '#8A94C0'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
const sepiaC = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 8; const g = c.getContext('2d'); g.fillStyle = '#E6C89A'; g.fillRect(0, 0, 8, 8); return c; })();
function shoot(o = {}) {
  [sky].forEach(d => d.position.copy(cam.position));
  R.render(SC, cam); ctx.drawImage(document.getElementById('gl'), 0, 0);
  const gr = o.grade ?? 0.35; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  if (o.sepia) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.sepia; ctx.drawImage(sepiaC, 0, 0, W, H); ctx.restore(); }
  if (o.dark) { ctx.fillStyle = `rgba(4,6,18,${o.dark})`; ctx.fillRect(0, 0, W, H); }
}
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size -= 1; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ size, weight: 800, bg: NAVY, color: '#FFFFFF', scale: 0.7 + 0.3 * k, fit: true }, o)); }
const paper = (o = {}) => Object.assign({ bg: PAPER, color: INK, border: INK, weight: 700 }, o);
function leader(x0, y0, p, a = 1) { const q = Array.isArray(p) ? p : project(p, cam); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([10, 9]); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#FFF1D6'; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.fill(); ctx.restore(); }
const flick = (t, s = 0) => 0.86 + 0.1 * Math.sin(t * 17 + s) + 0.05 * Math.sin(t * 31 + s * 2);
function lightsOn(o = {}) {      // per-shot light levels
  nurseJet.L.intensity = (o.nurse ?? 2.6) * flick(o.t ?? 0); nurseJet.f.material.opacity = clamp(o.nurse ?? 2.6, 0, 1);
  nLamp.L.intensity = o.nlamp ?? 0; nLamp.f.material.opacity = clamp((o.nlamp ?? 0) / 3); nLamp.g.visible = (o.nlamp ?? 0) > 0;
  kidsJet.L.intensity = (o.kids ?? 2.0) * flick(o.t ?? 0, 2); landJet.L.intensity = o.landing ?? 1.0; upJet.L.intensity = o.upper ?? 0;
  fLight.intensity = (o.furnace ?? 9) * (0.85 + 0.15 * Math.sin((o.t ?? 0) * 9)); fGlow.material.opacity = clamp((o.furnace ?? 9) / 9);
  hemi.intensity = o.hemi ?? 0.7; moon.intensity = o.moon ?? 0.55; baseJet.intensity = o.base ?? 0.6;
}
// a hand-held lamp: a warm glow sprite and a light that follow a card's hand
const HL = new THREE.PointLight(0xFFC47A, 0, 6, 1.4); SC.add(HL); const HLg = glow(0xFFC47A, 1.1, { a: 0 }); SC.add(HLg);
function handLamp(c, on = 1, side = 1) { const s = c.state, h = c.h, a = side > 0 ? s.armR : s.armL, L = 108 * (s.armLen ?? 1), px = 256 + side * (86 + Math.sin(a) * L), py = 320 + Math.cos(a) * L, ry = c.mesh.rotation.y, lx = (px - 256) / 512 * 0.8 * h, ly = (640 - py) / 640 * h; const p = V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly - 0.08, c.mesh.position.z - lx * Math.sin(ry) + 0.08); HL.position.copy(p); HL.intensity = 4.2 * on; HLg.position.copy(p); HLg.material.opacity = 0.95 * on; HLg.visible = on > 0; return p; }
function lampProp(p, on = 1) { if (on <= 0) return; const q = project(p, cam); if (q[2] > 1) return; const u = ppm(p) * 0.22; ctx.save(); ctx.translate(q[0], q[1]); ctx.lineWidth = Math.max(3, u * 0.08); ctx.strokeStyle = INK; ctx.fillStyle = '#B88A3A'; ctx.beginPath(); ctx.roundRect(-u * 0.35, u * 0.2, u * 0.7, u * 0.3, u * 0.08); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,226,160,0.95)'; ctx.beginPath(); ctx.ellipse(0, -u * 0.08, u * 0.32, u * 0.36, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }

// =====================================================================  SHOTS
// ---- A, frame 0 (line 1): the nurse's room at night, from behind the two seated strangers at the foot of her bed. In motion at 0.0 (push-in, her hand under the blanket, the gas flame).
const NFY = FL[3];
const bump = sph(0.12, '#6E4A5A', { p: [0, 0, 0], to: SC }); bump.visible = false;
function nurseInBed(t, c, o = {}) {      // the nurse half-reclined on her pillow, only the head and shoulders above the blanket
  put(c, t, -3.0, NFY - 0.12, -2.2, Object.assign({ look: o.look ?? [0, 0.15], mouth: o.mouth ?? 'o', brow: o.brow ?? 0.6, cutY: 340, noArms: true, blink: o.blink ?? 0 }, o.st || {}), { rx: o.rx ?? -0.25, flat: 0, tint: o.tint ?? 0xFFE8D2, ro: 6 });
  bump.visible = o.bump ?? false; if (bump.visible) bump.position.set(-3.25 + 0.06 * Math.sin(t * 5), NFY + 0.72, -1.55 + 0.05 * Math.sin(t * 3.1));
}
function strangers(t, a = 1) { if (a <= 0) return; put(strW, t, -3.66, NFY - 0.04, -0.95, { cutY: 470 }, { flat: 0, tint: 0x8A90B0, a, ro: 7 }); put(strM, t, -2.36, NFY - 0.06, -0.92, { cutY: 470 }, { flat: 0, tint: 0x8A90B0, a, ro: 7 }); }
function camA(k, t) { const s = 0.1 * Math.sin(t * 0.6); aim(cam, V(-3.0 + s * 0.2, NFY + lerp(2.8, 2.62, k), lerp(3.3, 2.6, k)), V(-3.0, NFY + 0.92, -2.3)); }
function sA(t) {
  hideAll(); lightsOn({ t, nurse: 2.8, hemi: 0.55 }); cam.fov = 36; cam.updateProjectionMatrix();
  camA(ease(seg(t, 0, C.b + 0.3)), t);
  nurseInBed(t, nurse, { look: [0.05 * Math.sin(t * 7), 0.35], bump: true, brow: 0.7 });
  strangers(t);
  shoot({ grade: 0.3 });
  // new elements in the first seconds: a ring on her straining hand at "cannot", then the two figures pointed out as her report at "Two"
  const tc = TW(1, 'cannot', 0.4) - 0.1, tw = TW(1, 'two', 0.6) - 0.05;
  if (t > tc && t < tw + 0.2) { const q = project(bump.position, cam), k = eback(seg(t, tc, tc + 0.25)), a = 1 - seg(t, tw - 0.1, tw + 0.2); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(q[0], q[1], 70 * k, 0, 7); ctx.stroke(); ctx.restore(); }
  if (t > tw) { const a = seg(t, tw, tw + 0.2); leader(W / 2 - 150, 1400, cardTop(strW, 0.62), a); leader(W / 2 + 150, 1400, cardTop(strM, 0.62), a); top('what she reported seeing', 1430, tw, t, paper({ size: 38 })); }
}
function cardTop(c, f) { const p = c.mesh.position, h = c.h; return V(p.x, p.y + h * f, p.z); }
// ---- B (line 2): closer on her face; at "tap" her shoulders jolt; at "fade" the two figures are gone.
function sB(t) {
  hideAll(); lightsOn({ t, nurse: 2.8, hemi: 0.55 }); cam.fov = 34; cam.updateProjectionMatrix();
  const tap = TW(2, 'tap', 0.1), fade = TW(2, 'fade', 0.7), k = ease(seg(t, C.b, fade)), back = ease(seg(t, fade + 0.1, C.c + 0.05));
  aim(cam, V(-3.0, NFY + lerp(lerp(1.5, 1.42, k), 2.35, back), lerp(lerp(-0.25, -0.6, k), 2.6, back)), V(-3.0, NFY + lerp(1.04, 0.95, back), -2.4));
  const jolt = Math.exp(-Math.max(0, t - tap) * 7) * (t > tap ? 1 : 0);
  nurseInBed(t, nurseHi, { look: t < tap ? [-0.3, 0.3] : [-0.6 * (1 - jolt) + 0.6 * jolt, 0.1], brow: 0.7 + 0.3 * jolt, mouth: t < tap ? 'o' : 'worry', rx: -0.42 + 0.12 * jolt, st: { tilt: 0.05 * jolt } });
  strangers(t, 1 - ease(seg(t, fade - 0.05, fade + 0.3)));
  shoot({ grade: 0.3 });
  top('her own account', 1430, tap + 0.25, t, paper({ size: 38 }));
}
// ---- C (line 3): the children's room; three children asleep; the nurse at the door with a lamp; the yellow raincoat on its hook.
function kidsInBeds(t, set, o = {}) { KB.forEach((b, i) => put(set[i], t, b.x, FL[2] + 0.26, -2.3, { look: [0, 0.2], mouth: o.mouth ?? 'flat', brow: o.brow ?? 0, blink: o.awake ? blink(t, i) : 1, cutY: 300, noArms: true }, { rx: -0.2, flat: 0, tint: o.tint ?? 0xF0E8E0, ro: 6 })); }
function sC(t) {
  hideAll(); lightsOn({ t, kids: 1.4, hemi: 0.6 }); cam.fov = 42; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.c, C.d)); aim(cam, V(lerp(3.7, 3.4, k), FL[2] + 1.85, lerp(4.4, 3.9, k)), V(1.3, FL[2] + 0.95, -1.5));
  kidsInBeds(t, kids);
  put(nurse, t, 0.7, FL[2], -0.5, { armR: 0.55, look: [0.6, 0.1], mouth: 'flat', brow: 0.1 }, { tint: 0xFFE6CC });
  handLamp(nurse, 1, 1);
  shoot({ grade: 0.3 });
}
// ---- D (line 4): evening in her room, she and the governess at the lamp table; both look up at the ceiling at "heavy"; dust falls with each step.
const DUST = Array.from({ length: 24 }, (_, i) => { const r = rnd(40 + i); return [(r() - 0.5) * 2.6, (r() - 0.5) * 1.6, r()]; });
function sD(t) {
  hideAll(); lightsOn({ t, nurse: 0.6, nlamp: 4.6, hemi: 0.55 }); cam.fov = 44; cam.updateProjectionMatrix();
  const up = ease(seg(t, TW(4, 'heavy', 0.5) - 0.2, TW(4, 'heavy', 0.5) + 0.4)), k = ease(seg(t, C.d, C.e));
  aim(cam, V(-4.7, NFY + lerp(1.15, 1.05, k), lerp(4.4, 4.0, k)), V(-4.7, NFY + lerp(1.15, 1.75, up), -1.2));
  put(nurse, t, -5.25, NFY - 0.35, -0.85, { look: [0.4, -0.2 - 0.9 * up], mouth: up > 0.5 ? 'o' : 'flat', brow: 0.6 * up, cutY: 470, armR: 0.9 }, { tint: 0xFFE2C4 });
  put(gov, t, -4.15, NFY - 0.35, -0.85, { look: [-0.4, -0.2 - 0.9 * up], mouth: up > 0.5 ? 'o' : 'smile', brow: 0.6 * up, cutY: 470, armL: 0.9 }, { tint: 0xFFE2C4 });
  shoot({ grade: 0.28 });
  // the footsteps: each heavy step shakes dust from the ceiling rose
  const t0 = TW(4, 'heavy', 0.5) - 0.3; for (let s = 0; s < 4; s++) { const ts = t0 + s * 0.62; if (t < ts) continue; const q = project(V(-3.6 + s * 0.45, FL[4] - 0.05, -1.4), cam), a = clamp(1 - (t - ts) / 1.4); if (a <= 0 || q[2] > 1) continue; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#E8DCC0'; DUST.forEach(([dx, dy, r]) => { const fall = (t - ts) * (220 + r * 160); ctx.beginPath(); ctx.arc(q[0] + dx * 60, q[1] + fall + dy * 30, 3 + r * 3, 0, 7); ctx.fill(); }); ctx.restore(); }
}
// ---- E (line 5): the upper hall from its far end: five open dark doorways; she rises from the stair head on the left with her lamp; nobody.
function sE(t) {
  hideAll(); lightsOn({ t, nurse: 0, kids: 0, landing: 0.3, upper: 0.25, hemi: 0.45 }); cam.fov = 44; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.e, C.f)), nob = TW(5, 'nobody', 0.5);
  const pan = ease(seg(t, nob - 0.4, nob + 0.6)); aim(cam, V(lerp(5.4, 5.0, k), FL[4] + 1.55, lerp(1.2, 1.0, k)), V(lerp(-5.0, -0.5, pan), FL[4] + 1.15, lerp(0.1, -2.3, pan)));
  const rise = eout(seg(t, C.e, C.e + 1.1));
  put(nurse, t, -5.0, FL[4] - 1.6 + 1.6 * rise, 0.3, { armR: 1.6, armLen: 1.05, look: [0.7, -0.1], mouth: 'flat', brow: 0.5, walk: t * 9 * (1 - rise) }, { tint: 0xFFE6CC });
  handLamp(nurse, 1, 1);
  shoot({ grade: 0.32 });
}
// ---- F (line 6): the children pale in bed, closer; the fern on the sill wilts and browns.
const GREEN = new THREE.Color('#4E8A3A'), BROWN = new THREE.Color('#8A6A3A');
function fernState(wilt) { FRONDS.forEach(m => { m.material.color.copy(GREEN).lerp(BROWN, wilt); m.rotation.x = Math.sin(m.userData.a) * (0.5 + 0.7 * wilt); m.rotation.z = -Math.cos(m.userData.a) * (0.5 + 0.7 * wilt); }); }
function sF(t) {
  hideAll(); lightsOn({ t, kids: 1.2, hemi: 0.65, moon: 0.7 }); cam.fov = 40; cam.updateProjectionMatrix();
  const pl = TW(6, 'plants', 0.6), k = ease(seg(t, pl - 0.55, pl + 0.1)), wilt = ease(seg(t, pl - 0.1, pl + 1.0));
  aim(cam, vlerp(V(2.4, FL[2] + 1.55, 2.6), V(3.6, FL[2] + 1.45, 3.2), k), vlerp(V(4.3, FL[2] + 1.0, -1.6), V(5.5, FL[2] + 1.15, 1.1), k));
  kidsInBeds(t, kidsPale, { tint: 0xE4E6E8, awake: true });
  fernState(wilt);
  shoot({ grade: 0.3 });
  top('pale and listless', 1430, TW(6, 'pale', 0.3), t, paper({ size: 36 }));
}
// ---- G (line 7): the landing at night; the little boy in his nightshirt runs from the dark toward her open, lit door; she kneels and catches him.
function sG(t) {
  hideAll(); lightsOn({ t, nurse: 2.2, landing: 0.35, hemi: 0.45 }); cam.fov = 42; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.g, C.h)), run = seg(t, C.g, TW(7, 'big', 0.7)), catchK = ease(seg(t, TW(7, 'big', 0.7) - 0.2, TW(7, 'big', 0.7) + 0.4));
  aim(cam, V(lerp(4.9, 4.6, k), FL[3] + 1.3, lerp(3.6, 3.2, k)), V(1.7, FL[3] + 0.85, -1.0));
  NDOOR.children[0].material.color.set('#E8B070');
  const bx = lerp(4.6, 1.25, ease(run)), bz = lerp(-2.4, -0.9, ease(run));
  put(boy, t, bx, FL[3] + 0.04 * Math.abs(Math.sin(t * 12)) * (1 - catchK), bz, { walk: t * 14 * (1 - catchK), look: [-0.7, 0], mouth: 'o', brow: 0.8, armL: 1.2 + 0.4 * Math.sin(t * 12), armR: 1.2 - 0.4 * Math.sin(t * 12) }, { tint: 0xE8ECF8 });
  put(nurse, t, 0.7, FL[3], -0.75, { kneel: catchK > 0.5, look: [0.7, 0.1], mouth: 'worry', brow: 0.6, armL: lerp(0.2, 1.4, catchK), armR: lerp(0.2, 1.4, catchK) }, { tint: 0xFFE2C4 });
  shoot({ grade: 0.32 });
}
// ---- H (line 8, her words): close on the nurse in the grey morning light by her window; the mother is off frame.
function sH(t) {
  hideAll(); lightsOn({ t, nurse: 0.4, hemi: 1.0, moon: 1.2 }); cam.fov = 34; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.h, C.i)); aim(cam, V(-3.9, NFY + 1.45, lerp(1.6, 1.25, k)), V(-4.95, NFY + 0.95, -1.0));
  const talk = TM.lines[7]; const sp = t > talk.t0 && t < talk.t1 ? (Math.sin(t * 22) > 0 ? 'o' : 'flat') : 'worry';
  put(nurseHi, t, -5.05, NFY, -1.0, { look: [0.55, 0], mouth: sp, brow: 0.7, armL: 0.3, armR: 0.3 }, { tint: 0xE8ECF4 });
  shoot({ grade: 0.18 });
}
// ---- I (line 9): "three days later": the expert with a lamp comes down the cellar stairs; the furnace glows at the edge.
function sI(t) {
  hideAll(); lightsOn({ t, furnace: 7, base: 0.4, hemi: 0.45 }); cam.fov = 44; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.i, C.j)), d = ease(seg(t, C.i, C.j - 0.2));
  const sx = 4.4, sz = lerp(-0.2, 1.4, d), sy = FL[0] + lerp(1.75, 0.35, d);
  aim(cam, V(lerp(1.4, 1.7, k), FL[0] + 1.0, lerp(4.6, 4.2, k)), V(sx - 0.3, sy + 1.25, sz));
  put(expert, t, sx, sy - 0.05, sz, { walk: t * 8 * (d < 1 ? 1 : 0), armR: 1.3, look: [-0.5, 0.3], mouth: 'flat', brow: 0.3 }, { tint: 0xFFE6CC });
  handLamp(expert, 1, 1);
  shoot({ grade: 0.3 });
}
// ---- J, HERO (lines 10 to 12): THE RISING HOUSE. At the furnace door; at line 11 one continuous move back and up through the open house
// as the gas climbs the ducts into every room (parents, children, the nurse); line 12 ends at her bed, then the blood inset.
const BEDS = () => { put(parents[0], 0, PB.x - 0.4, FL[2] + 0.05, -2.45, { blink: 1, cutY: 300, noArms: true }, { rx: -0.5, flat: 0, tint: 0xE0E4E8 }); put(parents[1], 0, PB.x + 0.4, FL[2] + 0.05, -2.45, { blink: 1, cutY: 300, noArms: true }, { rx: -0.5, flat: 0, tint: 0xE0E4E8 }); };
const HERO = [ // camera keys: [time fraction, position, target]
  [0.00, V(-1.3, FL[0] + 1.1, 1.2), V(-1.6, FL[0] + 0.7, -0.2)],
  [0.18, V(-0.6, FL[0] + 1.8, 4.5), V(-1.2, FL[0] + 1.5, -1.0)],
  [0.45, V(0.3, 4.6, 27.0), V(0.0, 4.6, -1.0)],
  [0.66, V(-0.6, 6.0, 22.0), V(-0.8, 5.8, -1.2)],
  [0.86, V(-2.4, 8.2, 5.2), V(-2.9, 7.3, -2.0)],
  [1.00, V(-2.9, NFY + 1.75, 0.55), V(-3.0, NFY + 1.0, -2.4)],
];
function heroCam(u) { let i = 0; while (i < HERO.length - 2 && u > HERO[i + 1][0]) i++; const [a, pa, ta] = HERO[i], [b, pb, tb] = HERO[i + 1], f = ease(seg(u, a, b)); aim(cam, vlerp(pa, pb, f), vlerp(ta, tb, f)); }
function sJ(t) {
  hideAll(); cam.fov = 42; cam.updateProjectionMatrix(); snow(t);
  const t0 = LT(11) - 0.1, t1 = TW(12, 'blocks', 0.6) - 0.15, u = seg(t, t0, t1), rise = seg(t, t0 + 0.3, t1 - 0.4);
  lightsOn({ t, furnace: 10, nurse: 1.6, kids: 1.0, hemi: lerp(0.5, 0.75, u), base: 0.4, landing: 0.3 });
  if (t < t0) { const k = ease(seg(t, C.j, t0)); aim(cam, vlerp(V(-0.9, FL[0] + 1.0, 2.0), V(-1.3, FL[0] + 1.1, 1.2), k), V(-1.6, FL[0] + 0.7, -0.2)); }
  else heroCam(u);
  put(expert, t, -0.55, FL[0], 0.35, { kneel: true, armR: 1.4, look: [-0.7, 0.2], mouth: 'o', brow: 0.5 }, { tint: 0xFFD8B8 });
  handLamp(expert, 1, 1);
  kidsInBeds(t, kidsPale, { tint: 0xE0E4E8 }); BEDS();
  nurseInBed(t, nurse, { look: [0, 0.2], brow: 0.4, mouth: 'flat', blink: 1 });
  put(trav, t, 4.6, 0, 6.6, { look: [-0.3, -0.7], mouth: 'flat', brow: 0.2 }, { tint: 0xC8D0F0 });
  shimmer(t, rise);
  fDoor.material.color.setScalar(0.88 + 0.12 * Math.sin(t * 13));
  shoot({ grade: 0.26 });
  // labels
  const fd = project(V(-1.6, FL[0] + 0.62, -0.1), cam);
  if (t < t0 + 1.2) top('a very old furnace', 1430, C.j + 0.4, t, paper({ size: 38 }));
  const tag = SHIM.tubes[0].userData.curve.getPoint(clamp(rise * 0.98)), tq = project(tag.clone().add(V(0, 0, 0.4)), cam);
  if (rise > 0.02 && rise < 0.98 && tq[2] < 1) { label('carbon monoxide', clamp(tq[0] + 40, 260, W - 260), clamp(tq[1] - 60, 300, 1300), { size: 34, weight: 800, bg: 'rgba(42,127,136,0.92)', color: '#FFFFFF', fit: true }); }
  if (t > TW(12, 'color', 0.1) - 0.1) top('no color  ·  no smell', 1430, TW(12, 'color', 0.1) - 0.1, t, paper({ size: 44 }));
  if (u > 0.3 && u < 0.85) top('schematic', 300, t0 + 0.8, t, { size: 28, bg: 'rgba(16,22,48,0.7)', weight: 700 });
}
// ---- J2 (line 12, "blocks oxygen in the blood"): ChatGPT's never-seen shot: the gas reaches her bed, then a schematic of her blood (oxygen pushed off the red cells), back to her face.
function blood(t, t0, a) {
  if (a <= 0) return; const cx = W / 2, cy = 800, r = 330; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(40,6,14,0.95)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.save(); ctx.clip();
  for (let i = 0; i < 9; i++) { const ph = i * 0.7, x = cx - r + ((t * 120 + i * 120) % (2 * r + 160)) - 80, y = cy - 220 + (i % 3) * 200 + Math.sin(t * 2 + ph) * 18; ctx.fillStyle = '#C8323A'; ctx.strokeStyle = '#6A1018'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 62, 40, 0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9A1E28'; ctx.beginPath(); ctx.ellipse(x, y, 30, 16, 0.3, 0, 7); ctx.fill();
    const k = clamp((t - t0 - 0.15 - i * 0.05) / 0.5); // oxygen leaves, carbon monoxide takes its place
    ctx.fillStyle = '#7FC8FF'; ctx.globalAlpha = a * (1 - k); ctx.beginPath(); ctx.arc(x - 34 - k * 60, y - 46 - k * 80, 14, 0, 7); ctx.fill(); ctx.globalAlpha = a;
    ctx.fillStyle = '#A8F4EC'; ctx.globalAlpha = a * k; ctx.beginPath(); ctx.arc(x - 34, y - 46, 14, 0, 7); ctx.fill(); ctx.globalAlpha = a; }
  ctx.restore(); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.restore();
  label('oxygen', cx - 150, cy - r - 46, { size: 36, bg: 'rgba(30,70,120,0.92)', a }); label('carbon monoxide', cx + 110, cy - r - 46, { size: 36, bg: 'rgba(42,127,136,0.92)', a });
  label('red blood cells · schematic', cx, cy + r + 50, paper({ size: 32, a }));
}
function sJ2(t) {
  hideAll(); lightsOn({ t, nurse: 1.4, hemi: 0.55 }); cam.fov = 36; cam.updateProjectionMatrix();
  const t0 = TW(12, 'blocks', 0.6) - 0.15, k = ease(seg(t, t0, LE(12) + 0.3));
  aim(cam, V(-3.0, NFY + lerp(1.75, 1.6, k), lerp(0.55, 0.1, k)), V(-3.0, NFY + 1.05, -2.4));
  nurseInBed(t, nurseHi, { look: [0, 0.3], brow: 0.7, mouth: 'o', blink: 0 });
  shimmer(t, 1);
  shoot({ grade: 0.3 });
  const a = seg(t, t0 + 0.05, t0 + 0.3) * (1 - seg(t, LE(12) - 0.1, LE(12) + 0.2)); blood(t, t0, a);
}
// ---- K (line 13): the expert at the children's door, his palm raised: not another night.
function sK(t) {
  hideAll(); lightsOn({ t, kids: 1.4, hemi: 0.75, moon: 0.9 }); cam.fov = 40; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.k, C.l)); aim(cam, V(lerp(3.2, 3.0, k), FL[2] + 1.6, lerp(4.2, 3.7, k)), V(1.25, FL[2] + 1.0, -1.2));
  kidsInBeds(t, kidsPale, { tint: 0xE4E6E8, awake: true });
  put(expert, t, 0.75, FL[2], -0.2, { armR: 2.5, armLen: 0.9, look: [0.6, 0], mouth: 'flat', brow: 0.6 }, { tint: 0xFFE2C4 });
  shoot({ grade: 0.25 });
  top('his warning: not another night', 1430, TW(13, 'warns', 0.4) - 0.1, t, paper({ size: 38 }));
}
// ---- L (line 14): the tenants before them: the same upper hall, older light; a family at their doors, looking out into the corridor.
function sL(t) {
  hideAll(); lightsOn({ t, upper: 1.4, hemi: 0.55 }); cam.fov = 44; cam.updateProjectionMatrix();
  const k = ease(seg(t, C.l, C.m)); aim(cam, V(lerp(4.8, 4.2, k), FL[4] + 1.5, 1.6), V(-1.0, FL[4] + 1.15, -2.2));
  put(old[0], t, -4.4, FL[4], -2.45, { look: [0.8, 0], mouth: 'flat', brow: 0.5 }, { flat: 0, tint: 0xF0E0C8 });
  put(old[1], t, -2.2, FL[4], -2.45, { look: [0.8, -0.1], mouth: 'flat', brow: 0.5 }, { flat: 0, tint: 0xF0E0C8 });
  put(old[2], t, 0.05, FL[4], -2.45, { look: [0.8, -0.1], mouth: 'o', brow: 0.5 }, { flat: 0, tint: 0xF0E0C8 });
  shoot({ grade: 0.2, sepia: 0.4 });
  top('the tenants before them', 1430, C.l + 0.2, t, paper({ size: 38 }));
}
// ---- M (line 15): LOOP. From the furnace door straight up through the floors into her room: the frame-0 rig, the foot of the bed empty.
function sM(t) {
  hideAll(); const u = seg(t, C.m, C.m + 1.55); lightsOn({ t, nurse: 2.8, furnace: 10, hemi: 0.55 }); cam.fov = 40; cam.updateProjectionMatrix();
  if (u < 1) { const a = ease(seg(u, 0, 0.3)), b = ease(seg(u, 0.3, 0.72)), c = ease(seg(u, 0.72, 1)); const y = lerp(lerp(FL[0] + 1.0, FL[0] + 1.3, a), NFY + 1.6, b); let p = V(lerp(-1.4, -2.6, a), y, lerp(1.6, 8.0, a)); p = vlerp(p, V(-3.0, NFY + 2.8, 3.3), c); const tg = vlerp(V(lerp(-1.6, -2.6, b), y - 0.4, lerp(-0.2, -2.0, b)), V(-3.0, NFY + 0.92, -2.3), c); aim(cam, p, tg); }
  else camA(0, t);
  kidsInBeds(t, kidsPale, { tint: 0xE0E4E8 }); BEDS();
  nurseInBed(t, nurse, { look: [0.05 * Math.sin(t * 7), 0.35], bump: true, brow: 0.7 });
  shimmer(t, 0.15 + 0.5 * u);
  shoot({ grade: 0.3 });
  postcard(t, TPC, 'THE RENTED HOUSE', 'Haunted: by the furnace');
}

// ---------- end card: a postcard flips in over the upper part of the frame, then the subscribe line once the last word has ended.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a tall house at night with one lit window and smoke from the chimney, on teal
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#1F3F55'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#2A7F88'; g.beginPath(); g.moveTo(-30, 50); g.lineTo(-30, -14); g.lineTo(0, -40); g.lineTo(30, -14); g.lineTo(30, 50); g.closePath(); g.fill(); g.fillStyle = '#5A3A2E'; g.fillRect(12, -44, 9, 22);
  g.fillStyle = '#FFD23F'; g.fillRect(-18, -4, 12, 14); g.fillStyle = '#123'; g.fillRect(6, -4, 12, 14); g.fillRect(-18, 22, 12, 14); g.fillRect(6, 22, 12, 14);
  g.strokeStyle = 'rgba(200,240,235,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, -46); g.quadraticCurveTo(28, -58, 18, -64); g.stroke(); g.fillStyle = '#E8EEF6'; g.fillRect(-52, 50, 104, 16);
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 17px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WINTER', 0, -13); g.font = '900 28px Inter'; g.fillText('1912', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('a rented house, winter 1912 to 1913', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2 - 96, 520 - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.86, 0.86);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const A = 'A rented house · winter 1912', era = t < C.i ? A : t < C.j ? '18 January 1913 · three days later' : t < C.l ? 'the furnace · 18 January 1913' : t < C.m ? 'the tenants before them' : A;
  const a = 1 - seg(t, TPC - 0.35, TPC - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 28) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const J2 = TW(12, 'blocks', 0.6) - 0.15;
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.d, sD], [C.e, sE], [C.f, sF], [C.g, sG], [C.h, sH], [C.i, sI], [C.j, sJ], [J2, sJ2], [C.k, sK], [C.l, sL], [C.m, sM]];
const CUTS = SHOTS.slice(1).map(s => s[0]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  HL.intensity = 0; HLg.visible = false; bump.visible = false; SHIM.tubes.forEach(m => m.material.opacity = 0); SHIM.puffs.forEach(s => s.material.opacity = 0);
  fernState(t < C.f ? 0 : 1); NDOOR.children[0].material.color.set('#04050A');
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.12);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
