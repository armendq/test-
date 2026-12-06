// THE HOUSE THAT KEEPS THINGS: the block look test (CONCEPT.md F14). NOT A FILM FOR POSTING. 11.2 s, 1080x1920, 30 fps, no voice.
// Three shots of a scene from story 3, The Key That Fits No Lock: the family in the hall at night as the key slides under the brother's
// door, the brother on his bed in his bike helmet, the sister plugging in the old night-light. The house is the kit's (../../kit/sets.js:
// hall(), and the brother's room built from the kit's walls, door and textures as in ../../ep03_the_key/stage.js). Captions as in the series.
// THE ONE IMPORT THAT CHANGES: the cast. ?kit=block (default) takes ../cast.js, ?kit=current takes ../../kit/cast.js. Nothing else differs,
// except the bike helmet, which is built to fit the head it sits on (a block head gives f.headSize).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, soft, basic, mesh, box, rbox, cyl, grp, canvasTex, glow, camera, aim, nightScene, keyLight, paint, setCaptions, headline, chip, finish, P } from '../../kit/core.js';
import { hall, door, wall, frame as doorFrame, plankTex, paperTex } from '../../kit/sets.js';
export const KIT = new URLSearchParams(location.search).get('kit') === 'current' ? 'current' : 'block';
const { person, CAST, dog, collar, key } = await import(KIT === 'current' ? '../../kit/cast.js' : '../cast.js');
await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;

const PI = Math.PI, DUR = 11.2, C1 = 0, C2 = 3.9, C3 = 7.5;
const cap = (t0, t1, ...w) => ({ t0, t1, words: w.map((x) => (x.startsWith('*') ? { w: x.slice(1), hi: true } : { w: x, hi: false })) });
setCaptions([cap(0.25, 0.85, 'That', 'night'), cap(0.85, 1.25, 'under'), cap(1.25, 1.75, 'his', 'door'), cap(1.75, 2.3, 'the', '*key'), cap(2.3, 2.75, '*slid'), cap(2.75, 3.5, 'in'),
  cap(4.0, 4.45, 'He', 'stood'), cap(4.45, 4.85, 'on', 'his'), cap(4.85, 5.25, 'bed'), cap(5.25, 5.65, 'in', 'his'), cap(5.65, 6.6, 'bike', '*helmet'),
  cap(7.6, 8.1, 'My', 'little'), cap(8.1, 8.55, 'sister'), cap(8.55, 9.1, 'plugged', 'in'), cap(9.1, 9.8, 'the', '*light'), cap(10.1, 11.0, "*Don't", '*tell')]);
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const blink = (t, ...at) => Math.max(0, ...at.map((a) => (t > a && t < a + 0.12 ? 1 : 0)));
const into = (S, ...objs) => objs.forEach((o) => (S.scene ?? S).add(o.root ?? o.g ?? o));
const hide = (...objs) => objs.forEach((o) => { const r = o.root ?? o.g ?? o; if (r.parent) r.parent.remove(r); });
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const brassM = soft(0xD9B45A, { roughness: 0.3, metalness: 0.6, emissive: 0x3A2808, emissiveIntensity: 0.6 });
const faceTo = (f, x, z) => { f.root.rotation.y = Math.atan2(x - f.root.position.x, z - f.root.position.z); return f; };
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw, d = dist * (1 - 0.08 * (o.k ?? 0)); aim(cam, V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const kneel = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, f.h * 0.04 - f.legLen * 0.48, z, ry).pose(Object.assign({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 } }, p)); };

// ===================================================================================== the cast (night clothes, as in story 3) and the props
const kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), momN = person(CAST.momNight), dadN = person(CAST.dadNight), mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
const ky = key({ L: 0.2 }), kyGold = new THREE.PointLight(P.gold, 0, 1.6, 1.7);
const fill = new THREE.PointLight(0xFFC890, 0, 3.6, 1.6), fill2 = new THREE.PointLight(0x9FB6F2, 0, 4, 1.6);
// the bike helmet. On a round head: the dome of story 3. On a block head: a shell of soft blocks fitted to f.headSize.
const helmet = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hr = CAST.brother.hr ?? 0.14, hs = bro.headSize;
  if (hs) { const w = hs.w * 1.12, dd = hs.d * 1.2, top = hs.y + hs.h / 2;
    rbox(w, hs.h * 0.62, dd, m, { p: [0, top + hs.h * 0.01, -hs.d * 0.01], to: g, rad: hs.h * 0.2 }); for (const x of [-0.27, 0, 0.27]) rbox(w * 0.13, hs.h * 0.05, dd * 0.56, d, { p: [x * w, top + hs.h * 0.31, -hs.d * 0.04], to: g, rad: hs.h * 0.02, cast: false });
    rbox(w * 0.9, hs.h * 0.07, hs.d * 0.26, d, { p: [0, top - hs.h * 0.27, hs.d * 0.66], r: [0.25, 0, 0], to: g, rad: hs.h * 0.025 }); for (const s of [-1, 1]) rbox(hs.w * 0.03, hs.h * 0.62, hs.d * 0.1, d, { p: [s * hs.w * 0.515, hs.y - hs.h * 0.2, hs.d * 0.12], to: g, rad: hs.w * 0.01, cast: false });
    for (const s of [-1, 1]) rbox(hs.w * 0.045, hs.h * 0.7, hs.d * 0.03, d, { p: [s * hs.w * 0.455, hs.y - hs.h * 0.16, hs.d * 0.5], to: g, rad: hs.w * 0.008, cast: false }); rbox(hs.w * 0.955, hs.h * 0.05, hs.d * 0.03, d, { p: [0, hs.y - hs.h * 0.475, hs.d * 0.5], to: g, rad: hs.w * 0.008, cast: false });
    for (const x of [-0.27, 0, 0.27]) rbox(w * 0.15, hs.h * 0.2, dd * 0.04, d, { p: [x * w, top + hs.h * 0.1, dd * 0.49], to: g, rad: hs.h * 0.03, cast: false }); return g; }
  mesh(new THREE.SphereGeometry(hr * 1.24, 28, 14, 0, PI * 2, 0, PI * 0.5), m, { s: [1, 0.95, 1.12], to: g }); for (const x of [-0.5, 0, 0.5]) rbox(hr * 0.16, hr * 0.06, hr * 0.7, d, { p: [x * hr * 0.6, hr * 1.16, -hr * 0.1], to: g, rad: hr * 0.02, cast: false });
  rbox(hr * 1.3, hr * 0.08, hr * 0.3, d, { p: [0, hr * 0.3, hr * 1.12], r: [0.3, 0, 0], to: g, rad: hr * 0.03 }); for (const s of [-1, 1]) cyl(hr * 0.03, hr * 0.03, hr * 1.2, d, { p: [s * hr * 0.98, -hr * 0.35, 0.02], r: [0, 0, s * 0.1], to: g, cast: false }, 6);
  g.position.set(0, hr * 0.12, -hr * 0.04); return g; })();
// the night-light of story 3: an old plain one, a cream dome on a plug, no brand. on(k) lights it.
const nightLight = (() => { const g = grp(), shellM = new THREE.MeshStandardMaterial({ color: 0xF2E6CC, emissive: 0xFFB45A, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.07, 0.09, 0.03, soft(0xE8DFCF, { roughness: 0.6 }), { to: g, rad: 0.01 }); mesh(new THREE.SphereGeometry(0.04, 20, 12, 0, PI * 2, 0, PI * 0.5), shellM, { p: [0, 0, 0.015], r: [PI / 2, 0, 0], s: [1, 1.2, 1], to: g });
  for (const s of [-1, 1]) box(0.005, 0.005, 0.03, soft(0xC9CED6, { metalness: 0.7, roughness: 0.3 }), { p: [s * 0.012, 0, -0.03], to: g, cast: false });
  const L = new THREE.PointLight(0xFFB45A, 0, 3.0, 1.5); L.position.set(0, 0, 0.12); g.add(L); const halo = glow(0xFFC27A, 0.5, { p: [0, 0, 0.05], a: 0, to: g });
  return { g, on: (k) => { shellM.emissiveIntensity = 1.6 * k; L.intensity = 3.2 * k; halo.material.opacity = 0.75 * k; } }; })();
const everyone = [kidN, bro, sis, momN, dadN, mabel, ky, kyGold, fill, fill2, nightLight];

// ===================================================================================== the hall (kit set)
const HL = hall();
function hl(t, o = {}) { const s = HL.scene; HL.bro(0, o.lit ?? 1); HL.keyhole(0); HL.dust.userData.drift(t); HL.sconce.l.intensity = o.sconce ?? 2.2; HL.sconce.h.material.opacity = 0.4; s.userData.hemi.intensity = o.hemi ?? 1.2; HL.moonSpot.intensity = o.moon ?? 120; }

// ===================================================================================== the brother's room (as in story 3, built from the kit's pieces)
const BR = (() => { const s = nightScene({ hemi: 1.3, density: 0.03 }), wp = texMat(paperTex([3, 1], [92, 104, 96], 61)), fm = texMat(plankTex([3, 3], 63, [104, 74, 50]));
  mesh(new THREE.PlaneGeometry(3.8, 3.8), fm, { r: [-PI / 2, 0, 0], to: s, cast: false }); box(3.8, 0.1, 3.8, soft(P.ceil), { p: [0, 2.55, 0], to: s, cast: false });
  wall(s, 'x', -1.86, -1.9, 1.9, 2.5, wp); wall(s, 'x', 1.86, -1.9, 1.9, 2.5, wp);
  wall(s, 'z', -1.86, -1.9, 1.9, 2.5, wp, [{ a0: 0.6, a1: 1.5, y0: 0, y1: 2.05 }]); wall(s, 'z', 1.86, -1.9, 1.9, 2.5, wp, [{ a0: -0.7, a1: 0.4, y0: 0.95, y1: 2.0 }]);
  doorFrame(s, 'z', -1.86, 0.6, 1.5, 2.05); for (const z of [-1.795, 1.795]) box(3.8, 0.1, 0.03, soft(0x2A2018), { p: [0, 0.05, z], to: s, cast: false });
  const bed = grp({ p: [0.3, 0, -0.75], to: s }); rbox(1.04, 0.22, 2.0, soft(0x4A3324), { p: [0, 0.16, 0], to: bed, rad: 0.03 }); rbox(0.98, 0.18, 1.94, soft(0xD3CCBC), { p: [0, 0.32, 0], to: bed, rad: 0.06 });
  rbox(1.08, 0.75, 0.06, soft(0x4A3324), { p: [0, 0.5, -0.99], to: bed, rad: 0.03 }); rbox(0.62, 0.15, 0.4, soft(0xDAD3C6), { p: [0, 0.48, -0.72], r: [0.4, 0, 0], to: bed, rad: 0.07 }); rbox(1.06, 0.14, 1.3, soft(0x4E6A5A), { p: [0, 0.43, 0.3], to: bed, rad: 0.06 });
  mesh(new THREE.PlaneGeometry(1.1, 1.05), basic(0x4A66B8), { p: [1.93, 1.475, -0.15], r: [0, -PI / 2, 0], to: s, cast: false, recv: false });
  const fr = soft(0xD9D2C2); box(0.06, 1.1, 0.05, fr, { p: [1.82, 1.475, -0.15], to: s }); box(0.08, 0.05, 1.12, fr, { p: [1.82, 1.475, -0.15], to: s }); box(0.08, 0.05, 1.15, fr, { p: [1.82, 0.97, -0.15], to: s }); box(0.08, 0.05, 1.15, fr, { p: [1.82, 1.98, -0.15], to: s });
  rbox(1.0, 0.05, 0.5, soft(0x6B4A33), { p: [-1.2, 0.74, -1.5], to: s, rad: 0.01 }); for (const [x, z] of [[-1.65, -1.7], [-0.75, -1.7], [-1.65, -1.3], [-0.75, -1.3]]) box(0.04, 0.72, 0.04, soft(0x4A3324), { p: [x, 0.36, z], to: s });
  const posterTex = canvasTex(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2E4A7A'); gr.addColorStop(1, '#D98A5A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1E2438'; g.beginPath(); g.moveTo(0, h); g.lineTo(70, 170); g.lineTo(120, 230); g.lineTo(180, 120); g.lineTo(w, 260); g.lineTo(w, h); g.fill(); g.fillStyle = '#F2E6CC'; g.beginPath(); g.arc(190, 70, 26, 0, 7); g.fill(); });
  mesh(new THREE.PlaneGeometry(0.5, 0.7), texMat(posterTex), { p: [-1.2, 1.5, -1.79], to: s, cast: false });
  const board = grp({ p: [-1.75, 0.4, 0.0], r: [0, 0, 0.25], to: s }); rbox(0.03, 0.8, 0.21, soft(0x2E6F6A), { to: board, rad: 0.012 });
  const sock = grp({ p: [1.05, 0.3, -1.796], to: s }); rbox(0.08, 0.08, 0.01, soft(0xEDE8DC, { roughness: 0.5 }), { to: sock, rad: 0.008 }); for (const x of [-0.012, 0.012]) mesh(new THREE.CircleGeometry(0.004, 8), basic(0x1A1A1A), { p: [x, 0, 0.0055], to: sock, cast: false });
  const dr = door({ w: 0.9, h: 2.03 }); dr.g.position.set(-1.84, 0.02, 1.5); dr.g.rotation.y = PI / 2; s.add(dr.g);
  const hallBox = grp({ to: s }); box(0.1, 2.6, 3.0, soft(0x6A7AAA), { p: [-3.2, 1.3, 1.05], to: hallBox, cast: false }); mesh(new THREE.PlaneGeometry(1.4, 3.0), texMat(plankTex([1, 2], 17)), { r: [-PI / 2, 0, 0], p: [-2.6, 0.003, 1.05], to: hallBox, cast: false });
  const hallLight = keyLight(s, [-3.0, 1.9, 1.05], [0.6, 0.0, 0.2], { color: P.amber, i: 0, angle: 0.6, pen: 0.5, dist: 9, map: 1024, blur: 3 });
  const moonK = keyLight(s, [3.6, 2.6, -0.1], [-0.2, 0.2, -0.4], { color: P.moon, i: 70, angle: 0.4, pen: 0.6, dist: 12, map: 1024, blur: 4 });
  const warm = new THREE.PointLight(0xFFB45A, 0, 6, 1.4); warm.position.set(0.6, 1.2, 0.6); s.add(warm);
  return { scene: s, hemi: s.userData.hemi, bed, door: dr, hallLight, moonK, warm };
})();
function br(t, o = {}) { const s = BR.scene; BR.hemi.intensity = o.hemi ?? 1.3; BR.hemi.color.set(o.warm ? 0x6A5A80 : 0x3B55A8); BR.moonK.intensity = o.moon ?? 70; BR.bed.position.z = -0.75 + (o.bedOut ?? 0);
  BR.door.g.rotation.y = PI / 2 - (o.open ?? 0) * 1.6; BR.hallLight.intensity = (o.open ?? 0) > 0.02 ? (o.hall ?? 90) * (o.open ?? 0) : 0; BR.warm.intensity = o.warm ?? 0; s.background.set(o.warm ? 0x1A1830 : P.night); s.fog.color.copy(s.background); }
const SOCK = V(1.05, 0.3, -1.78);

// ===================================================================================== shot 1: the family in the hall as the key slides under his door
const KZ = -1.72, SLIDE = [1.9, 2.55];
function S1(t) {
  const s = ease(seg(t, SLIDE[0], SLIDE[1])), sc = 1 - seg(t, SLIDE[0] - 0.1, SLIDE[0]), j = sc * (0.5 * Math.sin(t * 23) + 0.35 * Math.sin(t * 37 + 1)), kx = lerp(0.1, 0.7, s), fr = after(t, SLIDE[0] + 0.1, 0.22);      // fr: the fright
  hl(t, { sconce: 2.6, hemi: 1.35, moon: 130 }); into(HL, kidN, sis, momN, dadN, mabel, ky, kyGold, fill, fill2);
  ky.root.scale.setScalar(1.5); ky.at(kx, 0, KZ + 0.004 * j, PI / 2 + 0.1 * j).flat(); ky.turn(0.25 * j).rim(1).glint(0.5 + 0.5 * pulse(t, SLIDE[1] - 0.1, 0.5)); kyGold.position.set(kx - 0.1, 0.2, KZ); kyGold.intensity = 1.6;
  const lookAt = (f) => faceTo(f, 0.45, KZ);
  sis.at(0.14, 0, -1.0, 0).pose({ head: [0.1, -0.3, 0.12], look: [0, -0.5], brow: 0.7, smile: 0.25 + 0.2 * fr, lid: Math.max(0.1, blink(t, 0.7, 3.2)), armR: { f: 0.95 * after(t, 2.9, 0.3), o: 0.1, e: 0.15 } }); lookAt(sis);
  kidN.at(-0.56, 0, -0.98, 0).pose({ head: [0, -0.28], look: [0.2, -0.6], brow: 1 + 0.8 * fr, browIn: 0.4, wide: 0.35 + 0.65 * fr, gape: 0.6 * fr, round: 0.7, lean: -0.1 * fr, lid: blink(t, 1.1) ? 1 : 0.12, armL: { f: 0.9 * fr, o: 0.2, e: 1.9 * fr }, armR: { f: 0.9 * fr, o: 0.2, e: 1.9 * fr } }); lookAt(kidN);
  momN.at(0.4, 0, -0.3, 0).pose({ head: [0, -0.3], look: [0, -0.6], brow: 0.9 + 0.7 * fr, browIn: 0.5, wide: 0.3 + 0.5 * fr, gape: 0.4 * fr, round: 0.8, lid: blink(t, 0.4) ? 1 : 0.12 }); lookAt(momN);
  if (fr > 0.02) { momN.root.updateMatrixWorld(true); momN.reach('R', vlerp(momN.handPos('R'), momN.mouthPos().add(V(0, -0.02, 0.02)), fr)); }
  dadN.at(-0.06, 0, -0.02, 0).pose({ head: [0, -0.32], look: [0, -0.6], brow: 0.8 + 1.2 * fr, wide: 0.2 + 0.7 * fr, gape: 0.35 * fr, round: 0.5, lean: 0.06, lid: blink(t, 1.5) ? 1 : 0.14, armL: { f: 0.3 * fr, o: 0.3 + 0.2 * fr, e: 0.5 * fr } }); lookAt(dadN);
  mabel.at(-0.52, 0, -1.28, 0).pose({ sit: 1, neck: 0.3, head: [0.2, -0.25], earUp: 0.3 + 0.7 * fr, roll: 0.25 * fr, tail: 0.2, wag: Math.sin(t * 7) * 0.35, lid: 0.15, wide: 0.6 * fr, brow: 1 }); mabel.root.rotation.y = Math.atan2(0.1 + 0.52, KZ - 0.5 + 1.28);
  fill.position.set(-0.2, 1.8, -2.6); fill.intensity = 2.2; fill2.position.set(0.45, 0.6, -2.5); fill2.intensity = 0.5;
  fov(50); shot(ease(seg(t, C1, C2)), V(-0.3, 1.45, -4.75), V(-0.27, 1.42, -4.55), V(0.02, 1.13, -1.7)); paint(HL.scene, cam);
}
// ===================================================================================== shot 2: he is standing on his bed in his bike helmet
function S2(t) {
  const u = t - C2, o = eout(seg(u, 0.0, 0.3)), sheep = after(t, C2 + 2.3, 0.35), w = 0.06 * Math.sin(u * 9) * (1 - sheep);
  br(t, { moon: 60, hemi: 1.3, open: o, hall: 90 }); into(BR, bro, fill, fill2); bro.head.add(helmet);
  bro.at(0.32, 0.4, -0.95, -0.55).pose({ drop: -0.12, legL: { f: 0.35, k: 0.5, o: 0.25 }, legR: { f: 0.35, k: 0.5, o: 0.25 }, lean: 0.1, armL: { f: 0.35, o: 1.05 + w - 0.5 * sheep, e: 0.9 }, armR: { f: 0.35, o: 1.05 - w - 0.5 * sheep, e: 0.9 },
    head: [0.15 + 0.2 * sheep, -0.05 * sheep], look: [0.2 + 0.5 * sheep, 0.1], wide: 1 - 0.9 * sheep, brow: 1.8 - 1.2 * sheep, browIn: 0.5 * sheep, round: 0.8 * (1 - sheep), gape: 0.45 * (1 - sheep), smile: 0.55 * sheep, shrug: sheep, lid: blink(t, C2 + 1.2, C2 + 3.1) ? 1 : 0.12 + 0.1 * sheep });
  fill.position.set(-0.4, 1.9, 0.5); fill.intensity = 1.6; fill2.position.set(1.0, 2.0, 0.2); fill2.intensity = 1.2;
  fov(46); orbit(bro, 2.9, 0.15, -0.6, { k: ease(seg(t, C2, C3)), off: V(0, -0.5, 0) }); paint(BR.scene, cam);
}
// ===================================================================================== shot 3: she plugs in the old night-light and looks round: don't tell
function S3(t) {
  const u = t - C3, pin = ease(seg(u, 0.15, 1.25)), on = ease(seg(u, 1.5, 1.85)), turn = ease(seg(u, 2.0, 2.5)), joy = u > 2.95 && u < 3.55;
  br(t, { moon: 55, hemi: 1.6, open: 1, hall: 35, bedOut: 1.4, warm: 2.2 * on }); into(BR, sis, nightLight, fill, fill2);
  kneel(sis, 1.18, -1.52, PI + 0.9, { lean: 0.14 * (1 - turn), twist: 0.1 * turn, head: [lerp(-0.12, 0.42, turn), lerp(-0.34, 0.05, turn)], look: [lerp(-0.5, 0.1, turn), lerp(-0.4, 0.05, turn)], brow: 0.6 + 0.3 * on, smile: 0.2 + 0.3 * on + 0.5 * turn, gape: joy ? 0.45 : 0, joy: joy ? 1 : 0, lid: blink(t, C3 + 0.8) ? 1 : 0.12 });
  nightLight.g.position.set(SOCK.x, SOCK.y, SOCK.z + 0.07 * (1 - pin)); nightLight.g.rotation.set(0, 0, 0); nightLight.on(on); sis.root.updateMatrixWorld(true); sis.reach('R', nightLight.g.position.clone().add(V(0.02, 0.0, 0.05)));
  fill2.position.set(0.35, 1.0, -1.72); fill2.intensity = 2.0 * (1 - on) + 0.3; fill.position.set(0.1, 0.75, -1.3); fill.intensity = 1.5 * on * (0.35 + 0.65 * turn);
  fov(40); shot(ease(seg(t, C3, DUR)), V(-0.66, 0.76, -1.66), V(-0.54, 0.76, -1.66), V(1.2, 0.7, -1.52)); paint(BR.scene, cam);
}
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  hide(...everyone); ky.root.scale.setScalar(1); if (helmet.parent) helmet.parent.remove(helmet); for (const f of [kidN, bro, sis, momN, dadN]) f.legs(true);
  (t < C2 ? S1 : t < C3 ? S2 : S3)(t);
  finish(t, { caps: true, overlay: () => {
    if (t < 1.85) { const a = 1 - seg(t, 1.5, 1.85); headline(['A KEY CAME', 'FOR MY BROTHER'], t, { a, y: 226, size: 100, hi: [] }); chip('FICTION', W / 2, 470, { a, size: 32 }); }
    chip(KIT === 'block' ? 'LOOK TEST · BLOCK CAST' : 'LOOK TEST · CURRENT CAST', W / 2, 1822, { size: 26, a: 0.85 });
  } });
}
window.frame = frame; window.DUR = DUR; window.CUTS = [C1, C2, C3]; window.ready = true;
