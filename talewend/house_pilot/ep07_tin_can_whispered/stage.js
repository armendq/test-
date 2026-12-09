// THE HOUSE THAT KEEPS THINGS, story 7: The Tin Can That Whispered (Talewend, fiction). The stage: sets, cast, props and light states.
// The block cast (CONCEPT.md F14): person and dog come from ../kit_block/cast.js, everything else from ../kit/. kit and kit_block stay untouched:
// every new piece lives here. Staged for blocks (kit_block/README.md, "What the swap does NOT do"): faces toward the camera, wide close-ups,
// head props from f.headSize. New in this story: the two tin cans (the returned one, dusty, and Crayon's), the string between them, Mr. Pocket
// of the Lost and Found with his net, his flashlight and his tags, the barn of lost things (umbrellas, false teeth, the mayor), Dad's glasses on
// three strings, Mom's labels, the bag of peas, the brother's bike helmet, the two bedrooms (the narrator's, Crayon's), Mabel's bed in the hall,
// the school photo, moving day. Fiction: no real person, place, name, number, year or address on any prop.
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar } from '../kit_block/cast.js';
import { bedroom, hall, kitchen, exterior, houseOut, keepShelf, downstairs, door, wall, plankTex, paperTex, cardBox, fence, STAIR, stepY, stepZ } from '../kit/sets.js';
export { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, grp, canvasTex, glow, camera, aim, project, paint, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS, STAIR, stepY, stepZ };

await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('italic 600 58px "Crimson Text"'), document.fonts.load('italic 700 58px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('800 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;
export const TM = await (await fetch('./timing.json')).json(), CU = await (await fetch('./cuts.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
export const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const E = (l, w) => { const v = TM.e[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, END = CU.end, LAST = CU.last, PI = Math.PI;
const NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
export const lin = (t, n) => seg(t, C[n], NEXT[n]);
export const K = (t, n) => ease(lin(t, n));
export const U = (t, n) => t - C[n];
export const cam = camera(40);
export const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
export const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k), roll);
export const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
export const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
export const into = (S, ...objs) => objs.forEach((o) => (S.scene ?? S).add(o.root ?? o.g ?? o));
export const hide = (...objs) => objs.forEach((o) => { const r = o.root ?? o.g ?? o; if (r.parent) r.parent.remove(r); });
export const look = { vig: 1 };
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const brassM = soft(0xD9B45A, { roughness: 0.3, metalness: 0.6, emissive: 0x3A2808, emissiveIntensity: 0.6 });
const plane = (w, h, mat, o = {}) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false }, o));
const decal = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, o));
// a child's crayon doodle on a canvas: wobbly lines (seeded)
function crayon(g, pts, col, wd = 9, seed = 1) { const r = rnd(seed); g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * 4, jy = y + (r() - 0.5) * 4; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); g.stroke(); }
function circ(g, x, y, rr, col, wd = 8, seed = 2) { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.4; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } crayon(g, pts, col, wd, seed); }
function stickGirl(g, x, y, s, col, hair, seed) { circ(g, x, y, 16 * s, col, 7 * s, seed); crayon(g, [[x, y + 16 * s], [x, y + 52 * s]], col, 7 * s, seed + 1); crayon(g, [[x - 22 * s, y + 30 * s], [x + 22 * s, y + 30 * s]], col, 7 * s, seed + 2);
  crayon(g, [[x, y + 52 * s], [x - 14 * s, y + 78 * s]], col, 7 * s, seed + 3); crayon(g, [[x, y + 52 * s], [x + 14 * s, y + 78 * s]], col, 7 * s, seed + 4); crayon(g, [[x - 16 * s, y - 6 * s], [x - 22 * s, y + 18 * s]], hair, 6 * s, seed + 5); crayon(g, [[x + 16 * s, y - 6 * s], [x + 22 * s, y + 18 * s]], hair, 6 * s, seed + 6); }
function heart(g, x, y, s, col, seed) { const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * 2 * PI; pts.push([x + s * 16 * Math.sin(a) ** 3, y - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); } crayon(g, pts, col, 7, seed); }

// ===================================================================================== THE TIN CANS (the hero). Origin at the bottom centre, the open top up local +y.
// A soup can with ribs and an open top. Its paper band carries Crayon's drawings: two stick girls holding a string, a heart, a sun.
// dusty(k): the returned can is grey with dust (the drawings faded under it); rim(k): the gold rim of returned things; shake(t, k): the whisper tremble.
const CR = 0.052, CH = 0.15;
const bandTex = (fresh) => canvasTex(768, 256, (g, w, h) => { g.fillStyle = fresh ? '#F6EEDC' : '#E9E1CF'; g.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,96,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); }
  stickGirl(g, 120, 70, 1.25, '#C8323E', '#5A3822', 3); stickGirl(g, 300, 92, 0.95, '#3E78B8', '#5A3822', 9); crayon(g, [[148, 108], [200, 150], [272, 124]], '#7A4AA8', 5, 4);
  heart(g, 470, 110, 2.2, '#E8478A', 5); circ(g, 650, 80, 34, '#F2B21E', 9, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; crayon(g, [[650 + Math.cos(a) * 46, 80 + Math.sin(a) * 46], [650 + Math.cos(a) * 66, 80 + Math.sin(a) * 66]], '#F2B21E', 7, 7 + i); }
  crayon(g, [[20, 222], [180, 214], [380, 226], [600, 212], [748, 224]], '#4E9A5A', 8, 8); });
const BAND_FRESH = bandTex(true);
export function makeCan(o = {}) {
  const g = grp(), metal = new THREE.MeshStandardMaterial({ color: 0xC9CED6, roughness: 0.32, metalness: 0.85 }), inner = soft(0x5A5E66, { roughness: 0.5, metalness: 0.6 }),
    bandM = new THREE.MeshStandardMaterial({ map: BAND_FRESH, roughness: 0.85, color: 0xFFFFFF });
  const body = grp({ to: g }); cyl(CR, CR, CH, metal, { p: [0, CH / 2, 0], to: body }, 32);
  for (const y of [0.012, CH - 0.012]) mesh(new THREE.TorusGeometry(CR, 0.0042, 8, 32), metal, { p: [0, y, 0], r: [PI / 2, 0, 0], to: body });
  cyl(CR - 0.004, CR - 0.004, 0.004, inner, { p: [0, CH - 0.01, 0], to: body }, 28);                                                     // the open top: the dark inside
  const band = mesh(new THREE.CylinderGeometry(CR + 0.0015, CR + 0.0015, CH * 0.62, 40, 1, true), bandM, { p: [0, CH * 0.5, 0], to: body }); band.material.side = THREE.DoubleSide;
  sph(0.008, soft(0xEFE4C6), { p: [0, -0.004, 0], to: body });                                                                                // the knot under the bottom
  const rimM = new THREE.MeshBasicMaterial({ color: 0xFFC23C, transparent: true, opacity: 0, depthWrite: false }); const rimRing = mesh(new THREE.TorusGeometry(CR + 0.006, 0.0035, 6, 40), rimM, { p: [0, CH, 0], r: [PI / 2, 0, 0], to: body, cast: false, recv: false });
  const rimLow = mesh(new THREE.TorusGeometry(CR + 0.006, 0.0025, 6, 40), rimM, { p: [0, 0.004, 0], r: [PI / 2, 0, 0], to: body, cast: false, recv: false });
  const halo = glow(0xFFC23C, 0.42, { a: 0, to: body, p: [0, CH * 0.55, 0] });
  const ring = mesh(new THREE.RingGeometry(1, 1.12, 40), new THREE.MeshBasicMaterial({ color: 0xFFE2A0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), { p: [0, CH + 0.004, 0], r: [-PI / 2, 0, 0], to: body, cast: false, recv: false });
  const C_ = { g, body, band,
    rim(k) { rimM.opacity = 0.9 * k; halo.material.opacity = 0.32 * k; return C_; },
    dusty(k) { metal.color.set(0xC9CED6).lerp(new THREE.Color(0x8E8A80), k); metal.roughness = lerp(0.32, 0.8, k); bandM.color.set(0xFFFFFF).lerp(new THREE.Color(0x9A9486), k * 0.92); return C_; },
    // the whisper: the can trembles and a faint ring of sound rises from its mouth
    shake(t, k = 1) { body.position.set(0.0025 * k * Math.sin(t * 61), 0, 0.0025 * k * Math.sin(t * 47 + 1)); body.rotation.z = 0.05 * k * Math.sin(t * 37); const u = (t * 1.6) % 1; ring.scale.setScalar(CR * (1 + 1.6 * u)); ring.position.y = CH + 0.004 + 0.05 * u; ring.material.opacity = 0.55 * k * (1 - u); return C_; },
    still() { body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); ring.material.opacity = 0; return C_; },
    at(p, dir = V(0, 1, 0), spin = 0) { g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); if (spin) g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), spin)); return C_; },
    s(k) { g.scale.setScalar(k); return C_; },
    // world point where the string leaves the can (the bottom centre)
    knot() { g.updateMatrixWorld(true); return body.localToWorld(V(0, -0.006, 0)); } };
  return C_.rim(0).dusty(0).still();
}
export const CAN1 = makeCan(), CAN2 = makeCan();               // CAN1: the narrator's (returned by the house), CAN2: Crayon's
// hold a can in a figure's hand with its mouth toward dir (default: up). The can's bottom sits a little below the hand.
export function canIn(f, which, can, dir = V(0, 1, 0), o = {}) { f.root.updateMatrixWorld(true); const hp = f.handPos(which); (f.root.parent).add(can.g); const d = dir.clone().normalize(); can.at(hp.clone().add(d.clone().multiplyScalar(-(o.low ?? 0.05) * (can.g.scale.x || 1))).add(o.off ?? V(0, 0, 0)), d, o.spin ?? 0); return hp; }

// ===================================================================================== THE STRING: a soft tube through points (rebuilt only when the points move)
export function makeString(col = 0xEFE4C6) { const g = grp(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, emissive: 0x8A7040, emissiveIntensity: 0.25 }); let me = null, key = '';
  const S_ = { g, m,
    set(pts, r = 0.0042, glowK = 0.25) { m.emissiveIntensity = glowK; const k = pts.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`).join('|') + r; if (k !== key) { key = k; const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const geo = new THREE.TubeGeometry(c, Math.max(16, pts.length * 14), r, 6, false); if (me) { me.geometry.dispose(); me.geometry = geo; } else { me = new THREE.Mesh(geo, m); g.add(me); } } return S_; },
    // a string that sags between two points (n points along a hanging curve), lying on the floor where it would sag below it
    sag(a, b, s = 0.1, floor = -1e9, r, glowK) { const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10, p = vlerp(a, b, k); p.y = Math.max(floor, p.y - s * Math.sin(PI * k)); pts.push(p); } return S_.set(pts, r, glowK); } };
  return S_;
}
export const STR = makeString(), STR2 = makeString();

// ===================================================================================== the cast (block figures)
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), momN = person(CAST.momNight), dad = person(CAST.dad), dadN = person(CAST.dadNight);
// the brother's bike helmet (stories 3 and 4), built on his block head from f.headSize (kit_block/look_test/film.js)
export const HELMET = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hs = bro.headSize; const w = hs.w * 1.12, dd = hs.d * 1.2, top = hs.y + hs.h / 2;
  rbox(w, hs.h * 0.62, dd, m, { p: [0, top + hs.h * 0.01, -hs.d * 0.01], to: g, rad: hs.h * 0.2 }); for (const x of [-0.27, 0, 0.27]) rbox(w * 0.13, hs.h * 0.05, dd * 0.56, d, { p: [x * w, top + hs.h * 0.31, -hs.d * 0.04], to: g, rad: hs.h * 0.02, cast: false });
  rbox(w * 0.9, hs.h * 0.07, hs.d * 0.26, d, { p: [0, top - hs.h * 0.27, hs.d * 0.66], r: [0.25, 0, 0], to: g, rad: hs.h * 0.025 }); for (const s of [-1, 1]) rbox(hs.w * 0.03, hs.h * 0.62, hs.d * 0.1, d, { p: [s * hs.w * 0.515, hs.y - hs.h * 0.2, hs.d * 0.12], to: g, rad: hs.w * 0.01, cast: false });
  for (const s of [-1, 1]) rbox(hs.w * 0.045, hs.h * 0.7, hs.d * 0.03, d, { p: [s * hs.w * 0.455, hs.y - hs.h * 0.16, hs.d * 0.5], to: g, rad: hs.w * 0.008, cast: false }); rbox(hs.w * 0.955, hs.h * 0.05, hs.d * 0.03, d, { p: [0, hs.y - hs.h * 0.475, hs.d * 0.5], to: g, rad: hs.w * 0.008, cast: false });
  for (const x of [-0.27, 0, 0.27]) rbox(w * 0.15, hs.h * 0.2, dd * 0.04, d, { p: [x * w, top + hs.h * 0.1, dd * 0.49], to: g, rad: hs.h * 0.03, cast: false }); bro.head.add(g); return g; })();
// Dad's glasses and their three strings (a head prop from headSize; the strings hang in loops to his chest). on(f, k) puts them on f (dad or dadN).
const GLASS = (() => { const g = grp(), fr = soft(0x2A2226, { roughness: 0.4 }), lens = new THREE.MeshStandardMaterial({ color: 0xDDEEFF, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25 });
  const hs = dad.headSize, fu = dad.hr * 1.14, y = hs.y + fu * 0.12, z = hs.d / 2 + 0.012;
  for (const s of [-1, 1]) { const q = grp({ p: [s * fu * 0.46, y, z], to: g }); rbox(fu * 0.66, fu * 0.52, 0.01, lens, { to: q, rad: fu * 0.1, cast: false }); for (const [w, h, x, yy] of [[fu * 0.7, 0.012, 0, fu * 0.27], [fu * 0.7, 0.012, 0, -fu * 0.27], [0.012, fu * 0.56, fu * 0.34, 0], [0.012, fu * 0.56, -fu * 0.34, 0]]) rbox(w, h, 0.014, fr, { p: [x, yy, 0.002], to: q, rad: 0.004 }); }
  rbox(fu * 0.24, 0.012, 0.014, fr, { p: [0, y + fu * 0.08, z + 0.002], to: g, rad: 0.004 }); for (const s of [-1, 1]) rbox(0.012, 0.012, hs.d * 0.55, fr, { p: [s * fu * 0.8, y + fu * 0.2, z - hs.d * 0.27], to: g, rad: 0.004 });
  const strs = [makeString(0xC8323E), makeString(0x3E78B8), makeString(0xE0A020)]; strs.forEach((s) => g.add(s.g));
  // the three loops: from the hinges down round the neck to the chest, each a little lower
  const pts = (i) => { const sx = fu * 0.8, d = 0.1 + i * 0.06; return [V(-sx, y, z - 0.02), V(-sx - 0.03, y - 0.2, z - 0.06), V(-fu * 0.3, y - 0.3 - d, z + 0.02), V(0, y - 0.34 - d, z + 0.05), V(fu * 0.3, y - 0.3 - d, z + 0.02), V(sx + 0.03, y - 0.2, z - 0.06), V(sx, y, z - 0.02)]; };
  strs.forEach((s, i) => s.set(pts(i), 0.0035, 0.1)); return g; })();
export const glasses = (f, on = true) => { if (on) f.head.add(GLASS); else if (GLASS.parent) GLASS.parent.remove(GLASS); };
// Mr. Pocket (invented): tall and thin, a long brown coat covered in pockets with little cream tags, a tweed cap, a grin painted on
const POCKETDEF = { h: 1.94, hr: 0.138, skin: 0xE8BC9C, hair: 0x9A9088, brow: 0x6A625A, style: 'short', top: 0x8A6440, bottom: 0x4A3A2E, feet: 0x2A221C, collar: 0x6A4A30, buttons: 0xD9B45A, cuff: true, sw: 0.23, skirt: 0.5, skirtColor: 0x8A6440, tights: 0x4A3A2E, cheek: true };
export const pocket = person(POCKETDEF);
const tagTex = (word) => canvasTex(160, 96, (g, w, h) => { g.fillStyle = '#F4EAD0'; g.beginPath(); g.moveTo(26, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(26, h); g.lineTo(0, h / 2); g.closePath(); g.fill(); g.fillStyle = '#7A5A3A'; g.beginPath(); g.arc(22, h / 2, 7, 0, 7); g.fill();
  if (word) { g.fillStyle = '#C8323E'; g.font = '800 40px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2 + 14, h / 2 + 2); } });
const TAG_LOST = tagTex('LOST'), TAG_BLANK = tagTex('');
export const tag = (word = 'LOST', s = 1) => { const g = grp(); plane(0.09 * s, 0.054 * s, new THREE.MeshStandardMaterial({ map: word ? TAG_LOST : TAG_BLANK, side: THREE.DoubleSide, roughness: 0.9 }), { p: [0.045 * s, -0.035 * s, 0], r: [0, 0, -0.5], to: g }); return g; };
{ const tl = pocket.torsoLen, sw = pocket.def.sw, coat = soft(0x7A5636, { roughness: 0.85 }), flap = soft(0x6A4A2E, { roughness: 0.85 });
  for (const [x, y] of [[-0.32, 0.25], [0.32, 0.25], [-0.32, 0.6], [0.32, 0.6], [0, 0.42]]) { rbox(sw * 0.62, tl * 0.18, 0.03, coat, { p: [x * sw * 1.6, tl * y, sw * 0.56], to: pocket.body, rad: 0.01 }); rbox(sw * 0.64, tl * 0.06, 0.036, flap, { p: [x * sw * 1.6, tl * (y + 0.09), sw * 0.57], to: pocket.body, rad: 0.008 }); }
  for (const [x, y, ry] of [[-0.4, 0.2, 0.3], [0.38, 0.55, -0.2], [0.1, 0.36, 0.1], [-0.36, 0.56, -0.3]]) { const tg = tag(x > 0.2 ? 'LOST' : '', 0.9); tg.position.set(x * sw * 1.6, tl * y, sw * 0.6); tg.rotation.y = ry; pocket.body.add(tg); }
  const hs = pocket.headSize, fu = pocket.hr * 1.14, tw = soft(0x6E5E48, { roughness: 0.95 }), cp = grp({ p: [0, hs.y + hs.h / 2 + fu * 0.02, 0], to: pocket.head });
  rbox(hs.w * 1.08, fu * 0.34, hs.d * 1.08, tw, { p: [0, fu * 0.14, -hs.d * 0.02], to: cp, rad: fu * 0.14 }); rbox(hs.w * 0.9, fu * 0.08, hs.d * 0.42, tw, { p: [0, 0.0, hs.d * 0.66], r: [0.12, 0, 0], to: cp, rad: fu * 0.04 }); }
// the net: a long pole, a hoop and a soft white mesh bag. Origin at the held end; the pole runs up local +y.
const netTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(250,246,236,0.95)'; g.lineWidth = 4; for (let i = 0; i <= w; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, { repeat: [3, 2] });
export const NET = (() => { const g = grp(), wood = soft(0x8A5E3C, { roughness: 0.6 }); cyl(0.013, 0.013, 1.25, wood, { p: [0, 0.625, 0], to: g }, 10);
  const hoop = grp({ p: [0, 1.25 + 0.2, 0], to: g }); mesh(new THREE.TorusGeometry(0.2, 0.009, 8, 32), soft(0x3A3A40, { metalness: 0.5, roughness: 0.4 }), { to: hoop });
  mesh(new THREE.ConeGeometry(0.2, 0.36, 24, 1, true), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }), { p: [0, 0, -0.18], r: [-PI / 2, 0, 0], to: hoop, cast: false }); return { g, hoop }; })();
// the flashlight: a black tube with a warm lens and a real spot light along local +y
export const FLASH = (() => { const g = grp(); cyl(0.022, 0.018, 0.2, soft(0x23262E, { roughness: 0.4 }), { p: [0, 0.1, 0], to: g }, 14); cyl(0.03, 0.022, 0.05, soft(0x3A3E46), { p: [0, 0.22, 0], to: g }, 14); const lensM = basic(0xFFF2C8); cyl(0.027, 0.027, 0.004, lensM, { p: [0, 0.247, 0], to: g, cast: false }, 14);
  const sp = new THREE.SpotLight(0xFFF0C8, 0, 9, 0.32, 0.45, 1.3); sp.position.set(0, 0.25, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.002; g.add(sp); const tgt = new THREE.Object3D(); tgt.position.set(0, 3, 0); g.add(tgt); sp.target = tgt;
  const halo = glow(0xFFF0C8, 0.3, { p: [0, 0.26, 0], a: 0, to: g }); return { g, sp, on: (k, i = 60) => { sp.intensity = i * k; halo.material.opacity = 0.6 * k; } }; })();
// the mayor (stories 5 and 6: a chain of office) with a LOST tag round his neck, and the town
export const mayor = person({ h: 1.72, hr: 0.142, skin: 0xE8B89A, hair: 0x6A6A70, style: 'short', top: 0x6A2E3A, bottom: 0x2E2F38, feet: 0x1C1C22, collar: 0xD9B45A, buttons: 0xD9B45A, cuff: true, sw: 0.29, cheek: true });
{ const tl = mayor.torsoLen; mesh(new THREE.TorusGeometry(mayor.def.sw * 0.62, 0.012, 8, 28), brassM, { p: [0, tl * 0.78, mayor.def.sw * 0.5], r: [1.05, 0, 0], s: [1, 1.25, 1], to: mayor.body }); cyl(0.035, 0.035, 0.012, brassM, { p: [0, tl * 0.5, mayor.def.sw * 0.82], r: [PI / 2, 0, 0], to: mayor.body }, 16);
  const tg = tag('LOST', 1.6); tg.position.set(-0.06, tl * 0.62, mayor.def.sw * 0.62); mayor.body.add(tg); }
export const photog = person({ h: 1.76, hr: 0.142, skin: 0xC99A78, hair: 0x2A1C14, style: 'short', beard: 0x2A1C14, top: 0x4A6A8A, bottom: 0x3A3A44, feet: 0x2A221C, hem: true, cuff: true, sw: 0.27 });
export const pupils = [CAST.classmate, { h: 1.32, hr: 0.134, skin: 0xF0C8A8, hair: 0xB5502E, style: 'pigtails', top: 0xD9A23A, bottom: 0x3A4258, feet: 0xE6DCCB, collar: 0xEFE6D4, cuff: true, legK: 0.41, torsoK: 0.34 },
  { h: 1.36, hr: 0.136, skin: 0x8E5E44, hair: 0x1E1612, style: 'short', top: 0xC8323E, bottom: 0x2E2F38, feet: 0xE6DCCB, hem: true, cuff: true }, { h: 1.3, hr: 0.132, skin: 0xE2B798, hair: 0xE6C89A, style: 'bob', top: 0x4E9A5A, bottom: 0x3A4258, feet: 0xE6DCCB, collar: 0xEFE6D4, cuff: true }].map((d) => person(d));
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
// faces (shorthand)
export const FX = {
  calm: { lid: 0.12, smile: 0.1 }, wide: { wide: 1, brow: 1.4, gape: 0.35, round: 0.7 }, gasp: { wide: 1, brow: 2.0, gape: 0.75, round: 0.5 }, grin: { smile: 0.9, gape: 0.4, brow: 0.5 }, laugh: { joy: 1, smile: 1, gape: 0.8, brow: 0.6 },
  smug: { lid: 0.45, smile: 0.55, brow: -0.2, browIn: -0.5 }, stern: { lid: 0.35, squint: 0.4, brow: -0.3, browIn: -0.9, smile: -0.5 }, worry: { wide: 0.5, brow: 1.0, browIn: 0.9, smile: -0.4 },
  soft: { lid: 0.2, smile: 0.5, brow: 0.3, browIn: 0.3 }, sleep: { lid: 1, open: 0.5 }, sob: { lid: 0.55, browIn: 1.3, brow: 1.1, smile: -0.8, gape: 0.4, round: 0.3, tear: 1 },
  beam: { smile: 1, gape: 0.45, lid: 0.15, brow: 0.7, cheek: 1 }, hush: { wide: 0.6, brow: 1.2, gape: 0.25, round: 0.9 }, sad: { lid: 0.3, browIn: 1.1, brow: 0.9, smile: -0.5 }, scared: { wide: 1, brow: 1.8, browIn: 0.6, gape: 0.4, round: 0.3, smile: -0.3 },
  listen: { wide: 0.7, brow: 1.1, lid: 0.05, gape: 0.15, round: 0.8 }, whisper: { lid: 0.25, smile: 0.2, gape: 0.18, round: 1, brow: 0.5 }, firm: { lid: 0.2, brow: -0.1, browIn: -0.4, smile: 0.15 },
};
export const fx = (name, more = {}) => Object.assign({}, FX[name], more);
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
// sitting up in bed: the hips on the mattress, the legs straight out under the blanket
export const inBed = (f, x, z, ry, p = {}, y = 0.4) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.45, o: 0.05, k: 0.05 }, legR: { f: 1.45, o: 0.05, k: 0.05 } }, p)); };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
// CURK.v: the progress of the current shot for the shots of PUSH (set by film.js): a slow push-in and a small drift, so a close-up never freezes
export const CURK = { v: 0 }, PUSH = new Set(['L10c', 'L14b', 'L17a', 'L22a', 'L22b', 'L28c', 'L32a', 'L33a', 'L33b', 'L34b', 'L35b']);
export function orbit(f, dist, yaw = 0, dy = 0, o = {}) { f.root.updateMatrixWorld(true); const kk = o.k ?? CURK.v, h = f.headPos(), ry = f.root.rotation.y + yaw + 0.08 * (CURK.v - 0.5), k = kk, d = dist * (1 - (CURK.v > 0 ? 0.14 : 0.08) * k);
  const p = V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), l = h.clone().add(o.off ?? V(0, o.ly ?? -0.04, 0)); aim(cam, p, l); }
export const inHand = (f, which, obj, dir = V(0, 1, 0), off = V(0, 0, 0)) => { f.root.updateMatrixWorld(true); const hp = f.handPos(which).add(off); (f.root.parent).add(obj.g ?? obj); (obj.g ?? obj).position.copy(hp); (obj.g ?? obj).quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); return hp; };

// ===================================================================================== labels (Mom's): a cream sticker with a word in her neat hand
const labTex = {}; const labelTex = (word) => labTex[word] ??= canvasTex(256, 112, (g, w, h) => { g.fillStyle = '#FBF6EA'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 16); g.fill(); g.strokeStyle = '#C8323E'; g.lineWidth = 5; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 10); g.stroke();
  g.fillStyle = '#2A3A6A'; g.font = `italic 700 ${word.length > 6 ? 42 : 54}px "Crimson Text"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, h / 2 + 3); });
export const label = (word, s = 1) => plane(0.16 * s, 0.07 * s, decal(labelTex(word), { side: THREE.DoubleSide }), { cast: false });

// ===================================================================================== the kitchen (kit) by day: sun through the window, warm and bright. Story 2's freezer with the cookie tin and a bag of peas. Labels everywhere.
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c) => (c.visible = false));
const pendant = KT.scene.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01)));
const skyTex = canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const winDay = new THREE.MeshBasicMaterial({ map: skyTex, fog: false }); KT.win.material = winDay;
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFC8' : '#C9B48E'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
plane(5, 5, texMat(tileTex, { roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene });
for (const s of [-1, 1]) rbox(0.34, 1.2, 0.06, soft(0xE8B84A, { roughness: 1 }), { p: [s * 0.86, 1.62, -2.4], to: KT.scene, rad: 0.03 }); rbox(2.1, 0.07, 0.07, soft(0x8A5E3C), { p: [0, 2.24, -2.4], to: KT.scene, rad: 0.02 });
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return g; })();
// the bag of peas: a green bag with a pea-pod picture and a label PEAS (Mom's)
const peaTex = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#4E9A4A'; g.fillRect(0, 0, w, h); g.fillStyle = '#3E7A3A'; g.fillRect(0, 0, w, 40); for (let i = 0; i < 9; i++) { g.fillStyle = '#9ED86A'; g.beginPath(); g.arc(60 + (i % 3) * 68, 120 + Math.floor(i / 3) * 58, 24, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(52 + (i % 3) * 68, 112 + Math.floor(i / 3) * 58, 7, 0, 7); g.fill(); } });
export const PEAS = (() => { const g = grp(); rbox(0.2, 0.26, 0.07, texMat(peaTex, { roughness: 0.6 }), { p: [0, 0.13, 0], to: g, rad: 0.03 }); const l = label('PEAS', 0.8); l.position.set(0, 0.2, 0.038); g.add(l); return g; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xD6E8DE, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  const things = grp({ p: [0, 1.27, 0], to: g }); tin.position.set(-0.14, 0, -0.2); tin.scale.setScalar(0.85); things.add(tin); PEAS.position.set(-0.1, 0, 0.1); PEAS.rotation.y = PI / 2 - 0.2; things.add(PEAS);
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const l1 = label('FREEZER', 1.1); l1.position.set(0.054, 0.5, 0.42); l1.rotation.y = PI / 2; dr.add(l1); const l2 = label('FRIDGE', 1.1); l2.position.set(0.403, 0.95, -0.05); l2.rotation.y = PI / 2; g.add(l2);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold);
  return { g, door: dr, things, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; } }; })();
// jars on the table and the labels Mom put on everything (the table, the chairs, the jars, the window, a label on a label)
export const JARS = (() => { const g = grp({ p: [0, 0.772, 0], to: KT.scene }); const glass = new THREE.MeshStandardMaterial({ color: 0xE8F2F4, roughness: 0.1, transparent: true, opacity: 0.45 });
  for (const [x, z, c, w] of [[-0.35, 0.05, 0xC8323E, 'JAM'], [-0.12, -0.08, 0xF4F0E6, 'SALT'], [0.12, 0.06, 0x8A5E3C, 'TEA']]) { cyl(0.05, 0.05, 0.13, glass, { p: [x, 0.065, z], to: g }, 18); cyl(0.043, 0.043, 0.09, soft(c, { roughness: 0.7 }), { p: [x, 0.05, z], to: g }, 18); cyl(0.053, 0.053, 0.025, soft(0xD9B45A, { metalness: 0.4 }), { p: [x, 0.14, z], to: g }, 18);
    const l = label(w, 0.55); l.position.set(x, 0.07, z + 0.052); g.add(l); } return g; })();
export const LABELS = (() => { const g = grp({ to: KT.scene }); const add = (w, p, r = [0, 0, 0], s = 1) => { const l = label(w, s); l.position.set(...p); l.rotation.set(...r); g.add(l); return l; };
  add('TABLE', [0.0, 0.74, 0.62], [0, 0, 0], 1.2); add('WINDOW', [0, 1.05, -2.36], [0, 0, 0], 1.3); add('WALL', [1.3, 1.5, -2.38], [0, 0, 0], 1.0); add('LIGHT', [0.0, 1.98, -0.02], [0, 0, 0], 0.9);
  return { g, top: add('LABEL', [-0.55, 1.6, -2.37], [0, 0, 0.04], 1.0) }; })();
const sunKT = KT.sun, hemiKT = KT.scene.userData.hemi;
export const fill = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4), fill2 = new THREE.PointLight(0xFFF2E0, 0, 7, 1.4);
export function ktDay(o = {}) { const s = KT.scene; look.vig = 0; pendant.forEach((m) => (m.visible = false)); KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0);
  sunKT.intensity = o.sun ?? 240; sunKT.color.set(0xFFE8C0); hemiKT.intensity = o.hemi ?? 2.5; hemiKT.color.set(0xFFF3DC); hemiKT.groundColor.set(0x9A7A58);
  s.background.set(0xE8D9B8); s.fog.color.set(0xE8D9B8); s.fog.density = 0.004;
  into(KT, fill, fill2); fill.position.set(...(o.fill ?? [0.6, 1.7, 1.9])); fill.intensity = o.fi ?? 9; fill.color.set(0xFFE8C8); fill2.position.set(...(o.fill2 ?? [-1.2, 1.9, 0.9])); fill2.intensity = o.fi2 ?? 6; }
export const TABLE_Y = 0.772;
const wallDoodle = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); stickGirl(g, 70, 50, 1.2, '#C8323E', '#5A3822', 80); heart(g, 210, 110, 2.6, '#E8478A', 81); circ(g, 340, 80, 40, '#F2A01E', 9, 82); stickGirl(g, 450, 60, 1.0, '#3E78B8', '#5A3822', 83); crayon(g, [[20, 230], [160, 210], [330, 236], [500, 214]], '#4E9A5A', 9, 84); });
export const KTDOODLE = plane(1.1, 0.55, decal(wallDoodle), { p: [1.35, 0.85, -2.36], to: KT.scene });

// ===================================================================================== THE BEDROOMS (kit bedroom): the narrator's (cream paper with small stars, the warm lamp) and Crayon's (yellow paper covered in her drawings)
export const KB = bedroom();
KB.shut.forEach((b) => (b.visible = false));
const starTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#F1E2C4'; g.fillRect(0, 0, w, h); const r = rnd(12); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, s = 6 + r() * 6; g.fillStyle = `rgba(110,140,200,${0.35 + r() * 0.2})`; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }, { repeat: [3, 2] });
const doodleTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#F6E7A8'; g.fillRect(0, 0, w, h); const cols = ['#C8323E', '#3E78B8', '#4E9A5A', '#7A4AA8', '#E8478A', '#F2A01E'];
  for (let i = 0; i < 7; i++) { const x = 70 + i * 140, y = 120 + (i % 2) * 150; if (i % 3 === 0) stickGirl(g, x, y, 1.3, cols[i % 6], '#5A3822', 20 + i); else if (i % 3 === 1) heart(g, x, y + 40, 2.4, cols[(i + 2) % 6], 30 + i); else { circ(g, x, y + 30, 38, cols[(i + 4) % 6], 9, 40 + i); } }
  crayon(g, [[30, 460], [260, 430], [520, 470], [760, 440], [1000, 466]], '#4E9A5A', 10, 50); crayon(g, [[600, 330], [700, 300], [820, 340]], '#3E78B8', 8, 51); stickGirl(g, 900, 300, 1.0, '#C8323E', '#5A3822', 60); stickGirl(g, 960, 320, 0.8, '#3E78B8', '#5A3822', 61); });
const roomPapers = { kid: texMat(starTex, { roughness: 0.95 }), sis: texMat(doodleTex, { roughness: 0.95 }) };
// a paper skin just inside the back wall, the window wall and the door wall (the kit's blue paper stays behind it)
const skins = [plane(4.4, 2.6, roomPapers.kid, { p: [0, 1.3, -2.13], to: KB.scene }), plane(3.5, 2.6, roomPapers.kid, { p: [-2.23, 1.3, -0.45], r: [0, PI / 2, 0], to: KB.scene })];
{ const s3 = plane(4.4, 2.6, roomPapers.kid, { p: [2.23, 1.3, 0], r: [0, -PI / 2, 0], to: KB.scene }); s3.visible = false; skins.push(s3); }
const blanketM = KB.blanket.material, foldM = KB.fold.material;
export const KBLAMP = new THREE.PointLight(0xFFC88A, 0, 4.5, 1.4); KBLAMP.position.set(-0.1, 0.95, -1.7); KB.scene.add(KBLAMP);
// a small night-light in Crayon's room (a warm dome on the socket by her bed)
export const NIGHTL = (() => { const g = grp({ p: [1.5, 0.32, -2.11], to: KB.scene }); rbox(0.08, 0.1, 0.03, soft(0xF4EAD8), { to: g, rad: 0.01 }); const dm = sph(0.045, basic(0xFFD9A0), { p: [0, 0.02, 0.03], s: [1, 1, 0.6], to: g }); const l = new THREE.PointLight(0xFFC070, 0, 2.6, 1.6); l.position.set(0, 0.05, 0.2); g.add(l); const h = glow(0xFFC070, 0.35, { p: [0, 0.02, 0.05], a: 0, to: g }); return { g, on: (k) => { l.intensity = 2.2 * k; h.material.opacity = 0.6 * k; dm.visible = k > 0; } }; })();
// kb(t, o): o.room 'kid' or 'sis'; o.warm 0..1 (0 night-blue with moon, 1 the bright warm lamp of frame 0); o.lamp; o.night (Crayon's night-light)
export function kb(t, o = {}) { const w = o.warm ?? 0, rm = o.room ?? 'kid'; look.vig = w > 0.6 ? 0 : 1; KB.lamp.on(o.lamp ?? 1, 12); KB.dust.userData.drift(t); KB.door.g.rotation.y = PI / 2 - (o.door ?? 0.26); KB.peek.visible = false;
  skins.forEach((s) => (s.material = roomPapers[rm])); blanketM.color.set(rm === 'sis' ? 0xB8403A : 0x3E5A8C); foldM.color.set(rm === 'sis' ? 0xF0C8B8 : 0x8FA3C8);
  KB.key.intensity = o.hall ?? lerp(140, 60, w); KB.moonSpot.intensity = o.moon ?? lerp(60, 0, w); KB.hemi.intensity = o.hemi ?? lerp(2.0, 3.2, w); KB.hemi.color.set(0x4A66C0).lerp(new THREE.Color(0xFFE2BC), w); KB.hemi.groundColor.set(0x1A1E30).lerp(new THREE.Color(0x8A6A4A), w);
  KB.scene.background.set(0x2A2030).lerp(new THREE.Color(0xE8CDA0), w); KB.scene.fog.color.copy(KB.scene.background); KB.scene.fog.density = lerp(0.03, 0.006, w); KB.wp.material.color.set(0x5E7BC8);
  KBLAMP.intensity = (o.lampWarm ?? lerp(0, 10, w)); NIGHTL.on(o.night ?? (rm === 'sis' ? 1 : 0)); NIGHTL.g.visible = rm === 'sis';
  into(KB, fill, fill2); fill.position.set(...(o.fill ?? [0.75, 1.6, 0.6])); fill.intensity = o.fi ?? lerp(4, 14, w); fill.color.set(0xBFD0FF).lerp(new THREE.Color(0xFFE2BC), w); fill2.position.set(...(o.fill2 ?? [-0.6, 1.9, -0.4])); fill2.intensity = o.fi2 ?? lerp(0, 8, w); fill2.color.set(0xFFE8C8); }
// the bed's places: the narrator against the pillow on the left of the bed, a second sitter on the right
export const BED = { x: 0.75, z: -1.2, top: 0.4, head: -1.72 };

// ===================================================================================== the upstairs hall (kit): the narrator's door (left wall, front), Crayon's door (right wall, with her drawings), Mabel's bed between them
export const HL = hall();
const doorDoodle = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); heart(g, 128, 120, 3.2, '#E8478A', 70); stickGirl(g, 80, 250, 1.4, '#C8323E', '#5A3822', 71); stickGirl(g, 180, 270, 1.1, '#3E78B8', '#5A3822', 72); crayon(g, [[100, 330], [140, 360], [170, 340]], '#7A4AA8', 6, 73); circ(g, 128, 440, 34, '#F2A01E', 8, 74); });
// the drawings sit on the hall side of the brother's door of the kit, which is Crayon's door in this story
{ const d = plane(0.7, 1.4, decal(doorDoodle), { p: [0.0, 1.1, 0.06], to: HL.broDoor.g }); d.position.set(HL.broDoor.w / 2, 1.1, 0.06); }
export const MBED = (() => { const g = grp({ p: [0.0, 0, -0.45], to: HL.scene }); mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 28), soft(0x8A4A3A, { roughness: 1 }), { p: [0, 0.09, 0], r: [PI / 2, 0, 0], s: [1, 0.8, 1], to: g }); cyl(0.3, 0.3, 0.06, soft(0xD9B48A, { roughness: 1 }), { p: [0, 0.05, 0], s: [1, 1, 0.8], to: g }, 24); return g; })();
export function hl(t, o = {}) { look.vig = 1; const s = HL.scene, hemi = s.userData.hemi; HL.bro(o.open ?? 0, o.lit ?? 0.6); HL.keyhole(0); HL.dust.userData.drift(t);
  HL.sconce.l.intensity = o.sconce ?? 2.6; HL.sconce.h.material.opacity = 0.4; hemi.intensity = o.hemi ?? 2.0; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 170; s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.035; }
// the string along the hall floor: from under the narrator's door (left wall, z 0.85) past Mabel's bed to under Crayon's door (right wall, z -1.75); k 0..1 how far it reaches
export function hallString(k = 1, lift = 0) { const pts = [V(-0.86, 0.006, 0.82), V(-0.55, 0.006, 0.62), V(-0.22, 0.006, 0.05), V(0.28, 0.006, -0.32), V(0.4, 0.006, -0.95), V(0.62, 0.006, -1.55), V(0.9, 0.006, -1.72)]; const n = Math.max(2, Math.round(1 + k * (pts.length - 1)));
  const use = pts.slice(0, n); if (k < 1 && n < pts.length) use.push(vlerp(pts[n - 1], pts[n], (k * (pts.length - 1)) % 1)); use.forEach((p, i) => (p.y += lift * Math.sin(PI * i / (use.length - 1)))); into(HL, STR2); STR2.set(use, 0.0085, 0.95); return use; }
export const EX = exterior();
export function exNight(o = {}) { look.vig = 1; EX.day(0); EX.H.all(0); EX.H.lit(o.win ?? 3, o.lit ?? 1, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 1.5; }
export function exDay(o = {}) { look.vig = 0; EX.day(1); EX.H.all(0); EX.hemi.intensity = o.hemi ?? 2.2; into(EX, fill); fill.position.set(...(o.fill ?? [0, 2.0, 6])); fill.intensity = o.fi ?? 14; fill.color.set(0xFFF0DA); }
export const KS = keepShelf();
// Mabel's digging spot in the yard: a mound of earth and the things she buried
export const MOUND = (() => { const g = grp({ p: [-2.6, 0, 3.4], to: EX.scene }); sph(0.38, soft(0x6A4A30, { roughness: 1 }), { p: [0, -0.12, 0], s: [1.3, 0.55, 1], to: g }); const shoe = grp({ p: [0.32, 0.08, 0.18], r: [0, 0.6, 0.3], to: g }); rbox(0.1, 0.06, 0.2, soft(0xC8323E), { to: shoe, rad: 0.03 });
  cyl(0.05, 0.05, 0.02, soft(0xE0A020), { p: [-0.3, 0.12, 0.2], r: [0.4, 0, 0.3], to: g }, 14); sph(0.06, soft(0x3E78B8), { p: [0.1, 0.16, -0.25], to: g }); return g; })();

// ===================================================================================== the stairs and the front door (kit): moving day (bright, boxes) and Saturday night (dark, a lamp on the landing)
export const DS = downstairs();
const dsOutside = DS.scene.children.find((m) => m.isMesh && Math.abs(m.position.z - 3.25) < 0.01); const dsNightMat = dsOutside.material; const dsDayMat = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
dsOutside.position.z = 4.6; dsOutside.scale.set(2.2, 1.6, 1);
plane(8, 4, soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [0, -0.002, 5.0], to: DS.scene });
export const MBOX = [0, 1, 2, 3, 4].map((i) => cardBox([0.6, 0.5, 0.56, 0.46, 0.5][i], [0.46, 0.4, 0.42, 0.36, 0.38][i], [0.5, 0.42, 0.46, 0.4, 0.42][i], { seed: 20 + i, open: i === 1 }));
MBOX.forEach((b, i) => { b.position.set([-0.45, 0.6, -0.7, 0.75, 0.15][i], 0, [1.15, 1.3, 0.5, 0.6, 2.0][i]); b.rotation.y = [0.2, -0.15, 0.4, -0.3, 0.1][i]; });
export const lampDS = new THREE.PointLight(0xFFC890, 0, 4.5, 1.4); lampDS.position.set(0.2, 1.6, 1.6); DS.scene.add(lampDS);
export function ds(t, o = {}) { const s = DS.scene, hemi = s.userData.hemi; DS.dust.userData.drift(t); DS.door.g.rotation.y = PI - (o.open ?? 0) * 1.45;
  if (o.night) { look.vig = 1; dsOutside.material = dsNightMat; dsOutside.visible = false; if (DS.door.pane) DS.door.pane.material.color.set(0x5E7BC8); DS.paneLight.color.set(P.moon); DS.paneLight.intensity = 110; DS.up.l.intensity = o.up ?? 9; DS.moon.intensity = 0.5; hemi.intensity = o.hemi ?? 1.9; hemi.color.set(0x4A66C0); hemi.groundColor.set(0x1A1E30); s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.03; lampDS.intensity = o.lamp ?? 6; }
  else { look.vig = 0; dsOutside.material = dsDayMat; dsOutside.visible = true; if (DS.door.pane) DS.door.pane.material.color.set(0xDCEEFF); DS.paneLight.color.set(0xFFE8C0); DS.paneLight.intensity = o.sun ?? 260; DS.up.l.intensity = 6; DS.moon.intensity = 0; hemi.intensity = o.hemi ?? 2.6; hemi.color.set(0xFFF0DA); hemi.groundColor.set(0x8A6E50); s.background.set(0xC9B79A); s.fog.color.set(0xC9B79A); s.fog.density = 0.004; lampDS.intensity = 0; }
  MBOX.forEach((b) => { b.visible = !!o.boxes; if (o.boxes && !b.parent) s.add(b); });
  into(DS, fill, fill2); fill.position.set(...(o.fill ?? [0.5, 1.7, 0.6])); fill.intensity = o.fi ?? 8; fill.color.set(o.night ? 0xBFD0FF : 0xFFE8C8); fill2.position.set(...(o.fill2 ?? [-0.3, 1.5, 2.4])); fill2.intensity = o.fi2 ?? 5; fill2.color.set(0xFFF2E0); }

// ===================================================================================== THE BARN of the Lost and Found (new): warm daylight through the big door, shelves of lost things, every one tagged
const barnWood = texMat(plankTex([4, 2], 41, [128, 70, 50]), { roughness: 0.9 }), barnFloor = texMat(plankTex([3, 4], 42, [120, 92, 60]), { roughness: 0.95 });
export const BN = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0xE8D2A8); s.fog = new THREE.FogExp2(0xE8D2A8, 0.02); const hemi = new THREE.HemisphereLight(0xFFF0D6, 0x8A6A4A, 2.4); s.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFE2B0, 2.6); sun.position.set(2, 6, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -2; sc.near = 0.5; sc.far = 30; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; s.add(sun); sun.target.position.set(0, 0.8, -1); s.add(sun.target);
  plane(9, 9, barnFloor, { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: s }); for (const x of [-3, 3]) box(0.15, 4.5, 8, barnWood, { p: [x, 2.25, 0], to: s }); box(6.2, 4.5, 0.15, barnWood, { p: [0, 2.25, -2.6], to: s });
  // the roof beams and two hanging bulbs
  for (const z of [-1.8, -0.4, 1.0]) rbox(6.0, 0.16, 0.16, soft(0x5A3A26), { p: [0, 3.4, z], to: s, rad: 0.02 }); const bulbs = [-1.2, 1.2].map((x) => { cap(0.004, 0.6, soft(0x2A2226), { p: [x, 3.1, -0.8], to: s }); const b = sph(0.06, basic(0xFFE2A0), { p: [x, 2.78, -0.8], to: s }); const l = new THREE.PointLight(0xFFD08A, 3, 6, 1.4); l.position.set(x, 2.7, -0.8); s.add(l); return l; });
  // shelves along the back wall: three boards
  const shelf = grp({ to: s }); for (const y of [0.55, 1.25, 1.95]) rbox(5.6, 0.05, 0.6, soft(0x6B4A33), { p: [0, y, -2.22], to: shelf, rad: 0.01 }); for (const x of [-2.75, -0.9, 0.9, 2.75]) rbox(0.06, 2.1, 0.6, soft(0x5A3A26), { p: [x, 1.05, -2.22], to: shelf, rad: 0.01 });
  // umbrellas, piled and leaning, each tagged
  const umbCols = [0xC8323E, 0x3E78B8, 0x2A2A30, 0xE0A020, 0x4E9A5A, 0x7A4AA8, 0xE8689A, 0x3A4258]; const umbs = grp({ to: s }); const r = rnd(5);
  for (let i = 0; i < 26; i++) { const u = grp({ to: umbs }), c = umbCols[i % umbCols.length]; mesh(new THREE.ConeGeometry(0.06, 0.62, 10), soft(c, { roughness: 0.7 }), { p: [0, 0.42, 0], to: u }); cyl(0.008, 0.008, 0.18, soft(0x2A2226), { p: [0, 0.09, 0], to: u }, 6); mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 12, PI), soft(0x7A5030), { p: [0.035, 0.0, 0], r: [0, 0, PI], to: u });
    const tg = tag(i % 3 ? '' : 'LOST', 0.8); tg.position.set(0.03, 0.12, 0.02); u.add(tg); u.position.set(-2.55 + (i % 13) * 0.14 + r() * 0.05, i < 13 ? 0.0 : 0.6, -1.8 - (i < 13 ? 0 : 0.35) + r() * 0.1); u.rotation.set(0.1 + r() * 0.25, r() * 6, (r() - 0.5) * 0.6); }
  // socks and hats and a kettle on the shelves, all tagged
  const things = grp({ to: s }); const cols = [0xC8323E, 0x3E78B8, 0xE0A020, 0x4E9A5A, 0xE8D8B8, 0x7A4AA8];
  for (let i = 0; i < 16; i++) { const x = 0.95 + (i % 8) * 0.22, y = i < 8 ? 0.58 : 1.28, th = grp({ p: [x, y, -2.1], r: [0, r() - 0.5, 0], to: things }); if (i % 4 === 0) { cyl(0.09, 0.1, 0.08, soft(cols[i % 6]), { p: [0, 0.04, 0], to: th }, 16); cyl(0.13, 0.13, 0.01, soft(cols[i % 6]), { p: [0, 0.005, 0], to: th }, 16); } else if (i % 4 === 1) { rbox(0.07, 0.16, 0.05, soft(cols[(i + 1) % 6]), { p: [0, 0.08, 0], to: th, rad: 0.02 }); rbox(0.1, 0.05, 0.05, soft(cols[(i + 1) % 6]), { p: [0.03, 0.02, 0], to: th, rad: 0.02 }); } else if (i % 4 === 2) { sph(0.07, soft(0xC9CED6, { metalness: 0.7, roughness: 0.3 }), { p: [0, 0.07, 0], s: [1, 0.8, 1], to: th }); cyl(0.008, 0.008, 0.08, soft(0x2A2226), { p: [0.07, 0.1, 0], r: [0, 0, -0.8], to: th }, 6); } else { rbox(0.14, 0.1, 0.1, soft(cols[(i + 3) % 6]), { p: [0, 0.05, 0], to: th, rad: 0.02 }); }
    const tg = tag(i % 2 ? '' : 'LOST', 0.8); tg.position.set(0.04, 0.12, 0.08); th.add(tg); }
  // THE JAR OF FALSE TEETH: a big glass jar on the left shelf, full of pink and white grins (they chatter: chatter(t, k))
  const jar = grp({ p: [-1.85, 1.3, -2.05], to: s }); const glass = new THREE.MeshStandardMaterial({ color: 0xE8F4F6, roughness: 0.05, transparent: true, opacity: 0.3, side: THREE.DoubleSide }); cyl(0.2, 0.2, 0.42, glass, { p: [0, 0.21, 0], to: jar, cast: false }, 28); cyl(0.21, 0.21, 0.05, soft(0xD9B45A, { metalness: 0.5 }), { p: [0, 0.44, 0], to: jar }, 28);
  const jt = label('TEETH', 0.9); jt.position.set(0, 0.24, 0.205); jar.add(jt); const teeth = [];
  for (let i = 0; i < 7; i++) { const tt = grp({ p: [Math.cos(i * 2.1) * 0.1, 0.06 + (i % 3) * 0.11, Math.sin(i * 2.1) * 0.09], r: [0, -0.3 + (i % 3) * 0.3, 0], to: jar }); const gum = soft(0xE88A9A, { roughness: 0.5 }), tw = soft(0xFAF6EC, { roughness: 0.3 });
    const up = grp({ to: tt }), lo = grp({ to: tt }); rbox(0.13, 0.03, 0.06, gum, { p: [0, 0.02, 0], to: up, rad: 0.012 }); for (let k = -2; k <= 2; k++) rbox(0.02, 0.025, 0.012, tw, { p: [k * 0.024, 0.0, 0.028], to: up, rad: 0.004 }); rbox(0.13, 0.03, 0.06, gum, { p: [0, -0.04, 0], to: lo, rad: 0.012 }); for (let k = -2; k <= 2; k++) rbox(0.02, 0.022, 0.012, tw, { p: [k * 0.024, -0.02, 0.028], to: lo, rad: 0.004 }); teeth.push({ up, lo, ph: i * 1.3 }); }
  // the mayor's place: the middle of the top shelf
  const door = grp({ p: [0, 0, 3.0], to: s }); const skyM = new THREE.MeshBasicMaterial({ map: skyTex, fog: false }); plane(3.2, 3.2, skyM, { p: [0, 1.6, 0.3], r: [0, PI, 0], to: door }); const leafL = grp({ p: [-1.6, 0, 0], to: door }), leafR = grp({ p: [1.6, 0, 0], to: door });
  rbox(1.6, 3.2, 0.08, barnWood, { p: [0.8, 1.6, 0], to: leafL, rad: 0.01 }); rbox(1.6, 3.2, 0.08, barnWood, { p: [-0.8, 1.6, 0], to: leafR, rad: 0.01 }); for (const [lf, sx] of [[leafL, 0.8], [leafR, -0.8]]) { rbox(1.5, 0.1, 0.03, soft(0xEDE2C8), { p: [sx, 1.6, -0.05], r: [0, 0, sx > 0 ? 0.95 : -0.95], to: lf, rad: 0.01 }); }
  const lock = grp({ p: [0, 1.4, -0.08], to: door }); rbox(0.16, 0.14, 0.05, brassM, { to: lock, rad: 0.02 }); mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16, PI), soft(0xC9CED6, { metalness: 0.8, roughness: 0.3 }), { p: [0, 0.07, 0], to: lock }); lock.visible = false;
  const signTex = canvasTex(768, 192, (g, w, h) => { g.fillStyle = '#2E4A3E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F4EAD0'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#F4EAD0'; g.font = '800 92px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LOST AND FOUND', w / 2, h / 2 + 6); });
  plane(2.4, 0.6, texMat(signTex, { roughness: 0.7 }), { p: [0, 2.95, -2.5], to: s });
  return { scene: s, hemi, sun, bulbs, umbs, things, jar, teeth, door, leafL, leafR, lock,
    chatter: (t, k = 1) => teeth.forEach((q) => { const a = k * 0.22 * Math.max(0, Math.sin(t * 22 + q.ph)); q.up.rotation.x = -a; q.lo.rotation.x = a * 0.5; q.up.position.y = 0.01 * a; }),
    close: (k) => { leafL.rotation.y = -(1 - k) * 1.45; leafR.rotation.y = (1 - k) * 1.45; lock.visible = k > 0.97; } }; })();
export function bn(o = {}) { look.vig = 0; BN.close(o.close ?? 0); BN.chatter(o.t ?? 0, o.chatter ?? 0); const dk = o.close ?? 0; BN.sun.intensity = lerp(2.6, 0.4, dk); BN.hemi.intensity = lerp(2.4, 1.2, dk); into(BN, fill); fill.position.set(...(o.fill ?? [0, 1.8, 1.5])); fill.intensity = o.fi ?? 9; fill.color.set(0xFFE8C8); }

// ===================================================================================== THE SCHOOL PHOTO (new): a blue backdrop, a bench, four pupils, the narrator at the very edge, the photographer and his box camera on a tripod
export const SP = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0xE8DCC8); s.fog = new THREE.FogExp2(0xE8DCC8, 0.02); const hemi = new THREE.HemisphereLight(0xFFF6E8, 0x9A8A70, 2.6); s.add(hemi);
  const key = new THREE.DirectionalLight(0xFFF0DA, 2.0); key.position.set(-2, 5, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const sc = key.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -1; s.add(key);
  plane(10, 10, texMat(plankTex([4, 4], 51, [150, 110, 70]), { roughness: 0.9 }), { r: [-PI / 2, 0, 0], to: s }); const bgTex = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#7EA6D6'); gr.addColorStop(1, '#3E5A8C'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  plane(2.6, 2.4, basic(0xFFFFFF, { map: bgTex }), { p: [0, 1.2, -1.2], to: s }); box(2.5, 0.42, 0.4, soft(0x8A5E3C), { p: [0, 0.21, -0.6], to: s }); box(0.12, 2.3, 0.08, soft(0x2A2226), { p: [-1.35, 1.15, -1.2], to: s }); box(0.12, 2.3, 0.08, soft(0x2A2226), { p: [1.35, 1.15, -1.2], to: s });
  const camBox = grp({ p: [0.1, 0, 2.2], to: s }); for (const [x, z] of [[-0.25, 0.15], [0.25, 0.15], [0, -0.28]]) cyl(0.015, 0.015, 1.3, soft(0x2A2226), { p: [x * 0.6, 0.62, z * 0.6], r: [z * 0.35, 0, -x * 0.35], to: camBox }, 6);
  rbox(0.32, 0.26, 0.36, soft(0x2A2226, { roughness: 0.4 }), { p: [0, 1.38, 0], to: camBox, rad: 0.03 }); cyl(0.07, 0.08, 0.12, soft(0x1A1A1E), { p: [0, 1.38, -0.22], r: [PI / 2, 0, 0], to: camBox }, 18); cyl(0.05, 0.05, 0.01, new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.05, metalness: 0.6 }), { p: [0, 1.38, -0.285], r: [PI / 2, 0, 0], to: camBox }, 18);
  const flash = grp({ p: [0.24, 1.62, -0.04], to: camBox }); rbox(0.1, 0.14, 0.06, soft(0xC9CED6, { metalness: 0.6 }), { to: flash, rad: 0.01 }); const fl = new THREE.PointLight(0xFFFFFF, 0, 8, 1.2); fl.position.set(0, 0, -0.2); flash.add(fl); const fh = glow(0xFFFFFF, 0.6, { p: [0, 0, -0.05], a: 0, to: flash });
  return { scene: s, hemi, key, camBox, pop: (k) => { fl.intensity = 40 * k; fh.material.opacity = k; } }; })();

// everything a shot can add to a scene (hidden at the start of every frame)
export const everyone = [kid, kidN, bro, sis, mom, momN, dad, dadN, pocket, mayor, photog, ...pupils, mabel, CAN1, CAN2, STR, STR2, NET, FLASH, fill, fill2];
window.stageReady = true;
