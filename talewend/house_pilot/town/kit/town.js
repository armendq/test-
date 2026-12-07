// YOU RUN THIS TOWN: the town kit (CONCEPT.md Y12). Our own bright block town in daylight: the square, the LAW POLE with one sign per law read from
// ../laws.json, houses, the bakery, the mayor's office (a dog's), the sweet cart, trees, and the citizens (the block cast of ../../kit_block plus three
// neighbours). The town has no name. Nothing here comes from another channel, a game or a toy: no studs, no logos, no known characters.
// A Day folder imports this file and adds only what its law needs. ../../kit and ../../kit_block stay untouched (their modules are only imported).
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, roundRect } from '../../kit/core.js';
import { person, dog, CAST } from '../../kit_block/cast.js';
export { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, roundRect, person, dog, CAST };
export const PI = Math.PI, SANS = 'Inter';
R.toneMappingExposure = 1.0;

// ---------- palette (the town's own; change it here, never per Day)
export const T = { skyTop: '#3FA2F0', skyLow: '#D4EEFF', grass: 0x7CCB5A, grassD: 0x5FB246, plaza: 0xEAD3A2, plazaD: 0xD8BC84, wood: 0xA9703D, woodD: 0x7E5129, cream: 0xFFF3D6, ink: '#2A2440', red: 0xE04A3A, white: 0xFFF9EC,
  houses: [0xF26B5E, 0xF7C948, 0x2FB8AC, 0xB78CF0, 0x59A8F0, 0x7ADFA7, 0xFF9F5A], roofs: [0xC2453B, 0x4A5A8A, 0x8A5A3A, 0x3F7F6A], leaf: 0x4FB05A, leafL: 0x7FD06A };

// ---------- the citizens. The family is the house cast in day clothes of the town's palette; three neighbours return in every Day.
export const TOWNCAST = {
  dad: { ...CAST.dad, top: 0x2F6FD0, bottom: 0x5A4A3C },
  mom: { ...CAST.mom, top: 0xF2A63A, bottom: 0x3F4A78 },
  brother: { ...CAST.brother, top: 0x2FA8A0, bottom: 0x2B3147 },
  kid: { ...CAST.kid, top: 0x3FA85A, bottom: 0x4A5278 },
  sister: { ...CAST.sister, top: 0xE8483A, bottom: 0xE8483A, feet: 0xFFFFFF },
  gus: { h: 1.64, hr: 0.14, skin: 0xDDAE8A, hair: 0xECE8E0, brow: 0xBDB6AC, style: 'short', beard: 0xE6E2DA, top: 0x7FA04A, bottom: 0x7A6A58, feet: 0x4A3A30, open: 0xF6EBD0, cuff: true, hem: true },            // Old Gus: white hair and beard, a moss cardigan
  pell: { h: 1.6, hr: 0.14, skin: 0xC98F6B, hair: 0x3A2A22, style: 'bun', top: 0xFFF7EA, bottom: 0xD9605A, feet: 0x6A4A3A, collar: 0xE04A3A, cuff: true, skirt: 0.3, skirtColor: 0xD9605A, tights: 0xF2E2CC },    // Mrs. Pell, the baker: white top, a baker's cap (bakerCap)
  dill: { h: 1.76, hr: 0.138, skin: 0xE6BC9C, hair: 0x6A5540, style: 'short', glasses: 0x2A2A30, top: 0x5A6FA8, bottom: 0x3A4258, feet: 0x2A221C, collar: 0xF6F2EA, open: 0xF6F2EA, cuff: true, hem: true },      // Mr. Dill, the town clerk: glasses, a blue jacket, a red tie (tieOn)
  n1: { h: 1.68, hr: 0.14, skin: 0x9A6A4A, hair: 0x1E1612, style: 'short', top: 0xB78CF0, bottom: 0x4A4658, feet: 0xF2F2EE, hem: true, cuff: true },
  n2: { h: 1.58, hr: 0.138, skin: 0xE2B798, hair: 0xC9682A, style: 'braid', top: 0x59A8F0, bottom: 0x6A5A8A, feet: 0x5A4A3F, collar: true, cuff: true },
  n3: { h: 1.72, hr: 0.14, skin: 0xB98860, hair: 0x2E2019, style: 'lowbun', top: 0xFF9F5A, bottom: 0x3A6A5A, feet: 0x3A2C22, hem: true, cuff: true },
};
export function citizens() {
  const C = {}; for (const k of Object.keys(TOWNCAST)) C[k] = person(TOWNCAST[k]); C.mabel = dog();
  // the baker's cap: a soft white block that covers the hair blocks (kit_block README point 3)
  { const hs = C.pell.headSize, g = grp(), m = soft(0xFFFFFF, { roughness: 0.8 }); rbox(hs.w * 1.04, hs.h * 0.22, hs.d * 1.04, m, { p: [0, hs.y + hs.h * 0.56, 0], to: g, rad: hs.h * 0.05 }); rbox(hs.w * 1.2, hs.h * 0.5, hs.d * 1.16, m, { p: [0, hs.y + hs.h * 0.9, -hs.d * 0.02], to: g, rad: hs.h * 0.18 }); C.pell.head.add(g); }
  // the clerk's tie
  { const f = C.dill, g = grp(), m = soft(T.red); rbox(0.05, 0.05, 0.02, m, { p: [0, f.torsoLen * 0.93, 0.118], to: g, rad: 0.008 }); rbox(0.062, f.torsoLen * 0.5, 0.016, m, { p: [0, f.torsoLen * 0.66, 0.122], to: g, rad: 0.008 }); f.body.add(g); }
  // the mayor's sash: Mabel is the mayor
  { const g = grp(), m = soft(0x2F6FD0, { roughness: 0.6 }), gold = soft(0xF7C948, { roughness: 0.4, metalness: 0.3 }); rbox(0.275, 0.275, 0.09, m, { p: [0, 0, 0.16], to: g, rad: 0.03 }); rbox(0.07, 0.07, 0.03, gold, { p: [0.09, 0.1, 0.2], to: g, rad: 0.012 }); C.mabel.body.add(g); }
  C.people = ['dad', 'mom', 'brother', 'kid', 'sister', 'gus', 'pell', 'dill', 'n1', 'n2', 'n3'].map((k) => C[k]); C.all = [...C.people, C.mabel];
  return C;
}
// walking: legs and arms from one phase; bob is the small rise of the body. Arms given in o override the swing (a hand that carries something).
export const walk = (ph, amp = 0.5, o = {}) => Object.assign({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.3 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.3 },
  armL: { f: -Math.sin(ph) * amp * 0.7, o: 0.1, e: 0.3 }, armR: { f: Math.sin(ph) * amp * 0.7, o: 0.1, e: 0.3 }, drop: -Math.abs(Math.cos(ph)) * 0.025 }, o);
// give(f, obj, side, o): puts a thing in a hand (it follows the forearm). o.r = rotation, o.p = offset. A thing built along +z stands upright when the elbow is bent 90 degrees.
export function give(f, obj, side = 'R', o = {}) { const a = side === 'R' ? f.aR : f.aL; a.el.add(obj); obj.position.copy(a.hand.position); if (o.p) obj.position.add(V(...o.p)); obj.rotation.set(...(o.r ?? [0, 0, 0])); obj.visible = true; return obj; }
export const drop = (obj) => { if (obj.parent) obj.parent.remove(obj); return obj; };
export const blink = (t, ...at) => (at.some((a) => t > a && t < a + 0.11) ? 1 : 0.12);

// ---------- sticks. Built along +z, the grip a quarter up from the lower end.
const barkM = soft(0x8A5A32, { roughness: 1 }), barkD = soft(0x6E4526, { roughness: 1 }), leafM = soft(T.leaf, { roughness: 0.9 }), leafL = soft(T.leafL, { roughness: 0.9 });
export function stick(len = 0.9, o = {}) {
  const g = grp(), th = o.th ?? Math.max(0.022, len * 0.03), r = rnd(o.seed ?? Math.round(len * 100)), z0 = -len * (o.grip ?? 0.25);
  rbox(th, th, len, barkM, { p: [0, 0, z0 + len / 2], to: g, rad: th * 0.3 });
  const tw = o.twigs ?? (len > 0.5 ? 2 : 0);
  for (let i = 0; i < tw; i++) { const z = z0 + len * (0.45 + 0.4 * r()), s = i % 2 ? 1 : -1, l = len * (0.16 + 0.12 * r()); rbox(th * 0.7, th * 0.7, l, barkD, { p: [s * l * 0.32, 0, z + l * 0.3], r: [0, s * 0.8, 0], to: g, rad: th * 0.2 });
    if (o.leaf ?? len > 1.2) rbox(l * 0.7, l * 0.5, l * 0.7, i % 2 ? leafM : leafL, { p: [s * l * 0.62, 0, z + l * 0.62], r: [0.3, s * 0.6, 0.2], to: g, rad: l * 0.12 }); }
  if (o.crown) for (let i = 0; i < 5; i++) { const l = len * 0.16; rbox(l * (0.9 + r() * 0.5), l * 0.8, l * (0.9 + r() * 0.5), i % 2 ? leafM : leafL, { p: [(r() - 0.5) * l * 1.6, (r() - 0.5) * l, z0 + len * (0.86 + 0.16 * r())], r: [r(), r(), r()], to: g, rad: l * 0.15 }); }
  return g;
}
export function baguette(len = 0.62) { const g = grp(), m = soft(0xE2A85A, { roughness: 0.8 }), d = soft(0xC98A3E, { roughness: 0.8 }), z0 = -len * 0.25; rbox(0.085, 0.07, len, m, { p: [0, 0, z0 + len / 2], to: g, rad: 0.034 }); for (let i = 0; i < 4; i++) rbox(0.07, 0.012, 0.03, d, { p: [0, 0.034, z0 + len * (0.2 + i * 0.2)], r: [0, 0.6, 0], to: g, rad: 0.005, cast: false }); return g; }
export function lollipop(c = 0xFF5FA2, s = 1) { const g = grp(), z0 = -0.05 * s; cyl(0.011 * s, 0.011 * s, 0.26 * s, soft(0xFFFFFF, { roughness: 0.5 }), { p: [0, 0, z0 + 0.13 * s], r: [PI / 2, 0, 0], to: g, cast: false }, 8);
  const tx = canvasTex(128, 128, (q) => { q.fillStyle = '#' + new THREE.Color(c).getHexString(); q.fillRect(0, 0, 128, 128); q.strokeStyle = '#FFFFFF'; q.lineWidth = 9; q.beginPath(); for (let a = 0; a < 20; a += 0.1) { const rr = 3 + a * 3.1; q.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } q.stroke(); });
  const m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.35 }); const d = cyl(0.085 * s, 0.085 * s, 0.03 * s, [soft(c, { roughness: 0.35 }), m, m], { p: [0, 0, z0 + 0.3 * s], to: g }, 24); return g; }
// a heap of n sticks (the mayor's mountain)
export function stickHeap(n = 70, rad = 1.5, high = 1.5, seed = 4) { const g = grp(), r = rnd(seed);
  for (let i = 0; i < n; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * rad, y = (1 - d / rad) * high * (0.35 + 0.65 * r()) + 0.04, l = 0.6 + r() * 1.0, th = 0.03 + r() * 0.02; rbox(th, th, l, r() > 0.5 ? barkM : barkD, { p: [Math.cos(a) * d, y, Math.sin(a) * d], r: [(r() - 0.5) * 0.9, r() * PI, (r() - 0.5) * 0.5], to: g, rad: th * 0.3 });
    if (i % 6 === 0) rbox(0.16, 0.1, 0.16, i % 12 ? leafM : leafL, { p: [Math.cos(a) * d + 0.1, y + 0.06, Math.sin(a) * d], r: [r(), r(), r()], to: g, rad: 0.03 }); }
  for (let i = 0; i < n; i++) { const a = r() * PI * 2, k = r(), d = rad * 0.7 * (1 - k), y = high * 0.9 * k + 0.08, l = 0.7 + r() * 0.9, th = 0.035 + r() * 0.02; rbox(th, th, l, r() > 0.5 ? barkM : barkD, { p: [Math.cos(a) * d, y, Math.sin(a) * d], r: [0.9 * (r() - 0.5) + 0.5, -a + PI / 2 + (r() - 0.5), 0], to: g, rad: th * 0.3 }); }
  const core = mesh(new THREE.ConeGeometry(rad * 0.62, high * 0.9, 9), barkD, { p: [0, high * 0.45, 0], to: g }); core.castShadow = true; return g; }

// ---------- signs. A board with a painted face: LAW n, the law, the credit (equal to laws.json), or the empty sign waiting for the next law.
const boardM = soft(T.cream, { roughness: 0.8 }), frameM = soft(T.woodD, { roughness: 0.9 });
export function signTex(law, nextN) { return canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (law) { g.fillStyle = '#E04A3A'; g.fillRect(0, 0, w, 120); g.fillStyle = '#FFFFFF'; g.font = `800 92px "${SANS}"`; g.fillText('LAW ' + law.n, w / 2, 64);
    const lines = law.sign; const size = lines.length > 2 ? 86 : 112; g.fillStyle = T.ink; g.font = `800 ${size}px "${SANS}"`; lines.forEach((l, i) => { let s = size; g.font = `800 ${s}px "${SANS}"`; while (g.measureText(l).width > w - 60 && s > 40) { s -= 4; g.font = `800 ${s}px "${SANS}"`; } g.fillText(l, w / 2, 205 + (i - (lines.length - 1) / 2) * size * 1.08 + 62); });
    g.fillStyle = '#7A4A2A'; g.font = `italic 700 56px "${SANS}"`; g.fillText(law.credit, w / 2, 456); }
  else { g.fillStyle = '#B08A52'; g.fillRect(0, 0, w, 120); g.fillStyle = '#FFFFFF'; g.font = `800 92px "${SANS}"`; g.fillText('LAW ' + nextN, w / 2, 64);
    g.strokeStyle = '#B79A6A'; g.lineWidth = 8; g.setLineDash([34, 22]); g.beginPath(); g.roundRect(70, 170, w - 140, 250, 30); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#8A6634'; g.font = `800 96px "${SANS}"`; g.fillText('YOUR COMMENT', w / 2, 300); } }); }
export function signBoard(tex, o = {}) { const g = grp(), w = o.w ?? 2.1, h = o.h ?? 1.05; rbox(w + 0.12, h + 0.12, 0.07, frameM, { to: g, rad: 0.03 }); rbox(w, h, 0.09, boardM, { to: g, rad: 0.02 });
  const face = mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), { p: [0, 0, 0.047], to: g, cast: false }); g.userData.face = face; return g; }
// the law pole: one sign per law in force, top down, and the empty sign for the next law hanging under them, swinging.
export function lawPole(laws) {
  const g = grp(), inForce = laws.filter((l) => l.in_force), n = inForce.length, top = 4.6, step = 1.22, Hh = Math.max(5.4, top + 0.9 + 0.2);
  rbox(0.9, 0.3, 0.9, soft(0xBFB7A8, { roughness: 1 }), { p: [0, 0.15, 0], to: g, rad: 0.05 }); rbox(0.6, 0.22, 0.6, soft(0xD3CCBE, { roughness: 1 }), { p: [0, 0.41, 0], to: g, rad: 0.04 });
  rbox(0.2, Hh, 0.2, soft(T.wood, { roughness: 0.95 }), { p: [0, Hh / 2, 0], to: g, rad: 0.04 }); rbox(0.34, 0.34, 0.34, soft(0xF7C948, { roughness: 0.5, metalness: 0.2 }), { p: [0, Hh + 0.15, 0], r: [0, PI / 4, 0], to: g, rad: 0.06 });
  const signs = inForce.map((law, i) => { const b = signBoard(signTex(law)); b.position.set(0, top - i * step, 0.16); g.add(b); b.userData.y = top - i * step; return b; });
  const next = Math.max(0, ...laws.map((l) => l.n)) + 1, pivot = grp({ p: [0, top - (n - 1) * step - 0.6, 0.16], to: g }), empty = signBoard(signTex(null, next), { w: 1.7, h: 0.85 }); empty.position.set(0, -0.62, 0); pivot.add(empty);
  for (const s of [-1, 1]) rbox(0.03, 0.22, 0.03, soft(0x8A8F98, { roughness: 0.4, metalness: 0.6 }), { p: [s * 0.6, -0.1, 0], to: pivot, rad: 0.01, cast: false });
  const P = { g, signs, empty, pivot, n, next, height: Hh, swing: (t, k = 1) => { pivot.rotation.set(0.05 * k * Math.sin(t * 2.3 + 1), 0, 0.13 * k * Math.sin(t * 2.9)); return P; },
    // slam(i, k): sign i from above onto its place (k 0..1), for the two knocks
    place: (i, dy = 0, tilt = 0) => { signs[i].position.y = signs[i].userData.y + dy; signs[i].rotation.z = tilt; return P; } };
  return P;
}

// ---------- buildings and props
function winBox(g, x, y, z, w = 0.7, h = 0.8) { rbox(w + 0.14, h + 0.14, 0.06, soft(T.white), { p: [x, y, z], to: g, rad: 0.02, cast: false }); rbox(w, h, 0.07, soft(0x8FD0F2, { roughness: 0.3 }), { p: [x, y, z + 0.005], to: g, rad: 0.015, cast: false }); box(0.05, h, 0.08, soft(T.white), { p: [x, y, z + 0.006], to: g, cast: false }); box(w, 0.05, 0.08, soft(T.white), { p: [x, y, z + 0.006], to: g, cast: false }); }
export function house(o = {}) { const g = grp(), w = o.w ?? 4, h = o.h ?? 3.4, d = o.d ?? 4, c = o.color ?? T.houses[0], rc = o.roof ?? T.roofs[0];
  rbox(w, h, d, soft(c), { p: [0, h / 2, 0], to: g, rad: 0.12 }); rbox(w * 1.02, 0.3, d * 1.02, soft(T.white), { p: [0, 0.15, 0], to: g, rad: 0.05, cast: false });
  const roof = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, o.rh ?? 1.9, 4), soft(rc), { p: [0, h + (o.rh ?? 1.9) / 2 - 0.02, 0], r: [0, PI / 4, 0], to: g }); roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  rbox(0.5, 1.0, 0.5, soft(0xB5503E), { p: [w * 0.24, h + 1.0, -d * 0.1], to: g, rad: 0.05 });
  if (o.door !== false) { rbox(1.0, 1.9, 0.08, soft(T.white), { p: [o.dx ?? 0, 0.95, d / 2 + 0.01], to: g, rad: 0.04, cast: false }); rbox(0.82, 1.76, 0.1, soft(o.doorColor ?? 0x4A5A8A), { p: [o.dx ?? 0, 0.9, d / 2 + 0.015], to: g, rad: 0.03, cast: false }); rbox(0.08, 0.08, 0.14, soft(0xF7C948, { metalness: 0.3, roughness: 0.4 }), { p: [(o.dx ?? 0) + 0.26, 0.9, d / 2 + 0.02], to: g, rad: 0.02, cast: false }); }
  for (const s of [-1, 1]) if (!(o.door !== false && Math.abs(s * w * 0.28 - (o.dx ?? 0)) < 0.7)) winBox(g, s * w * 0.28, 1.5, d / 2 + 0.01); for (const s of [-1, 1]) winBox(g, s * w * 0.26, h - 0.75, d / 2 + 0.01, 0.6, 0.6);
  if (o.sign) { const tx = canvasTex(512, 128, (q, ww, hh) => { q.fillStyle = o.signBg ?? '#FFF3D6'; q.fillRect(0, 0, ww, hh); q.fillStyle = o.signInk ?? T.ink; q.font = `800 84px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(o.sign, ww / 2, hh / 2 + 4); }); const b = signBoard(tx, { w: 2.0, h: 0.5 }); b.position.set(0, h - 0.5 + (o.signY ?? 0), d / 2 + 0.2); g.add(b); }
  if (o.awning) { const tx = canvasTex(256, 64, (q, ww, hh) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#' + new THREE.Color(o.awning).getHexString(); q.fillRect(i * 32, 0, 32, hh); } }); mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 1.1), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), { p: [0, 2.35, d / 2 + 0.5], r: [0.32, 0, 0], to: g }); }
  g.position.set(o.x ?? 0, 0, o.z ?? 0); g.rotation.y = o.ry ?? 0; return g; }
export function tree(x, z, s = 1, seed = 1) { const g = grp({ p: [x, 0, z] }), r = rnd(seed); rbox(0.34 * s, 1.5 * s, 0.34 * s, soft(T.woodD), { p: [0, 0.75 * s, 0], to: g, rad: 0.06 });
  for (let i = 0; i < 4; i++) { const k = 1.5 - i * 0.26; rbox(k * s * (0.9 + r() * 0.3), 0.8 * s, k * s * (0.9 + r() * 0.3), soft(i % 2 ? T.leaf : T.leafL), { p: [(r() - 0.5) * 0.3 * s, (1.6 + i * 0.6) * s, (r() - 0.5) * 0.3 * s], r: [0, r() * 1.5, 0], to: g, rad: 0.16 * s }); } return g; }
export function bench(x, z, ry = 0) { const g = grp({ p: [x, 0, z], r: [0, ry, 0] }), m = soft(0x3F7F6A); rbox(1.7, 0.08, 0.5, m, { p: [0, 0.46, 0], to: g, rad: 0.03 }); rbox(1.7, 0.5, 0.08, m, { p: [0, 0.8, -0.24], to: g, rad: 0.03 }); for (const s of [-1, 1]) rbox(0.1, 0.46, 0.46, soft(0x2E2F38), { p: [s * 0.7, 0.23, 0], to: g, rad: 0.03 }); return g; }
export function sweetCart() { const g = grp(), pink = soft(0xFF7FB0), tx = canvasTex(256, 64, (q, ww, hh) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#FF5FA2'; q.fillRect(i * 32, 0, 32, hh); } });
  rbox(1.7, 0.9, 0.8, pink, { p: [0, 0.75, 0], to: g, rad: 0.06 }); rbox(1.8, 0.08, 0.9, soft(T.white), { p: [0, 1.22, 0], to: g, rad: 0.03 }); for (const s of [-1, 1]) { cyl(0.24, 0.24, 0.08, soft(0xFFFFFF), { p: [s * 0.6, 0.24, 0.42], r: [PI / 2, 0, 0], to: g }, 20); cyl(0.19, 0.19, 0.1, soft(0xFFB7D2), { p: [s * 0.6, 0.24, 0.42], r: [PI / 2, 0, 0], to: g, cast: false }, 20); cyl(0.06, 0.06, 0.13, soft(0xE0408A), { p: [s * 0.6, 0.24, 0.42], r: [PI / 2, 0, 0], to: g, cast: false }, 12); rbox(0.06, 1.3, 0.06, soft(T.white), { p: [s * 0.82, 1.9, -0.3], to: g, rad: 0.02 }); }
  mesh(new THREE.BoxGeometry(1.95, 0.08, 1.1), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), { p: [0, 2.55, -0.05], r: [0.2, 0, 0], to: g });
  const st = canvasTex(512, 128, (q, ww, hh) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, ww, hh); q.fillStyle = '#E0408A'; q.font = `800 88px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('SWEETS', ww / 2, hh / 2 + 4); }); const b = signBoard(st, { w: 1.3, h: 0.34 }); b.position.set(0, 0.78, 0.43); g.add(b);
  const jar = grp({ p: [0.45, 1.26, 0.05], to: g }); cyl(0.16, 0.14, 0.26, soft(0xCFEFFF, { roughness: 0.2, transparent: true, opacity: 0.55 }), { p: [0, 0.13, 0], to: jar, cast: false }, 16);
  const cols = [0xFF5FA2, 0x59A8F0, 0xF7C948, 0x7ADFA7, 0xB78CF0]; g.userData.pops = cols.map((c, i) => { const l = lollipop(c); l.rotation.set(-PI / 2 + (i - 2) * 0.12, 0, (i - 2) * 0.16); l.position.set((i - 2) * 0.05, 0.12, (i % 2) * 0.04); jar.add(l); return l; }); return g; }

// ---------- the town: the square in daylight. sunset(k) turns the light warm for the evening shots.
export function buildTown(laws) {
  const scene = new THREE.Scene();
  const sky = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, T.skyTop); gr.addColorStop(0.62, T.skyLow); gr.addColorStop(1, '#F4FBFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky2 = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5A7AD6'); gr.addColorStop(0.5, '#FFB07A'); gr.addColorStop(0.72, '#FFD9A0'); gr.addColorStop(1, '#FFE9C4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.background = sky;
  const hemi = new THREE.HemisphereLight(0xDDF0FF, 0xE8D6A8, 2.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF4DC, 3.1); sun.position.set(7, 15, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 50; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; scene.add(sun); scene.add(sun.target);
  const g = grp({ to: scene });
  mesh(new THREE.PlaneGeometry(160, 160), soft(T.grass), { r: [-PI / 2, 0, 0], p: [0, -0.02, 0], to: g, cast: false });
  const pave = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#EAD3A2'; q.fillRect(0, 0, w, h); const r = rnd(7); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { q.fillStyle = `rgba(${200 + r() * 30},${170 + r() * 30},${110 + r() * 30},${0.25 + r() * 0.3})`; q.fillRect(x * 64 + (y % 2) * 32 + 3, y * 64 + 3, 58, 58); } }, { repeat: [5, 5] });
  mesh(new THREE.BoxGeometry(22, 0.1, 24), new THREE.MeshStandardMaterial({ map: pave, roughness: 0.95 }), { p: [0, 0, -1], to: g, cast: false });
  // houses round the square (the camera stands south, at +z, and looks north)
  const HS = [[-8.2, -11.5, 0, 0, 0, {}], [-3.0, -12.2, 0, 1, 1, { h: 4.0 }], [8.6, -11.5, 0, 3, 2, {}], [-12.6, -5.5, PI / 2, 4, 1, {}], [-12.8, 0.5, PI / 2, 5, 0, { h: 3.8 }], [12.8, -5.0, -PI / 2, 6, 3, {}], [12.9, 1.2, -PI / 2, 1, 2, { h: 3.9 }]];
  for (const [x, z, ry, ci, ri, o] of HS) g.add(house(Object.assign({ x, z, ry, color: T.houses[ci], roof: T.roofs[ri] }, o)));
  const bakery = house({ x: -7.6, z: -5.2, ry: 0.5, color: 0xFFD98A, roof: T.roofs[0], sign: 'BAKERY', awning: 0xE04A3A, w: 4.4, dx: 1.1 }); g.add(bakery);
  const office = house({ x: 3.0, z: -12.4, color: 0x59A8F0, roof: T.roofs[1], sign: 'MAYOR', signY: 0.32, w: 4.2, h: 3.0, doorColor: 0x7A5238 }); g.add(office);
  for (const [x, z, s, sd] of [[-10.5, -9, 1.5, 1], [10.8, -9.4, 1.7, 2], [-10.6, 5.5, 1.4, 3], [10.9, 6.2, 1.5, 4], [-5.6, -9.3, 1.1, 5], [6.4, -8.8, 1.2, 6], [15, -14, 2, 7], [-15.5, -13, 2.2, 8], [0.6, -17, 2.1, 9]]) g.add(tree(x, z, s, sd));
  g.add(bench(-5.2, 1.6, 0.5)); g.add(bench(5.6, -2.2, -0.6));
  for (const [x, y, z, s] of [[-14, 15, -42, 5], [9, 19, -46, 6.5], [22, 13, -40, 4], [-28, 20, -50, 7]]) { const c = grp({ p: [x, y, z], to: g }), m = basic(0xFFFFFF); rbox(s * 1.6, s * 0.5, s * 0.6, m, { to: c, rad: s * 0.2, cast: false, recv: false }); rbox(s * 0.9, s * 0.6, s * 0.6, m, { p: [s * 0.2, s * 0.3, 0], to: c, rad: s * 0.25, cast: false, recv: false }); }
  for (const [x, z, s] of [[-30, -44, 16], [6, -52, 22], [34, -42, 15]]) mesh(new THREE.SphereGeometry(s, 10, 6), soft(T.grassD), { p: [x, -s * 0.55, z], s: [1.6, 1, 1], to: g, cast: false });
  const cart = sweetCart(); cart.position.set(5.2, 0.05, 2.6); cart.rotation.y = -0.45; g.add(cart);
  const pole = lawPole(laws); pole.g.position.set(0, 0.05, 0); g.add(pole.g);
  const TW = { scene, hemi, sun, pole, cart, bakery, office, g,
    light: (k = 0) => { scene.background = k > 0.5 ? sky2 : sky; hemi.intensity = lerp(2.1, 1.7, k); hemi.color.set(k > 0.5 ? 0xFFD9B8 : 0xDDF0FF); sun.color.set(k > 0.5 ? 0xFFB070 : 0xFFF4DC); sun.intensity = lerp(3.1, 3.4, k); sun.position.set(lerp(7, -13, k), lerp(15, 7, k), lerp(11, 9, k)); return TW; } };
  return TW;
}
// ---------- finishing: a light warm vignette (no night grain), then the overlay and the caption
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.48, c.height * 0.3, c.width / 2, c.height * 0.5, c.height * 0.8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,20,60,0.22)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
export function paintTown(scene, cam) { R.render(scene, cam); ctx.drawImage(gl, 0, 0); }
let CAPS = [];
export const setCaps = (c) => { CAPS = c; };
// one word at a time in the centre: heavy white capitals with a dark edge, key words in the town's yellow
export function drawCap(t, y = H * 0.64) { const c = CAPS.find((c) => t >= c.t0 && t < c.t1); if (!c || c.hide) return; const k = eout(seg(t, c.t0, c.t0 + 0.07)), text = c.w.toUpperCase(); let size = 132;
  ctx.save(); ctx.font = `800 ${size}px "${SANS}"`; while (ctx.measureText(text).width > W - 140 && size > 70) { size -= 4; ctx.font = `800 ${size}px "${SANS}"`; }
  ctx.translate(W / 2, y); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#241E3A'; ctx.lineWidth = size * 0.2; ctx.strokeText(text, 0, 0); ctx.fillStyle = c.hi ? '#FFD84A' : '#FFFFFF'; ctx.fillText(text, 0, 0); ctx.restore(); }
export function chipTop(text, o = {}) { const size = o.size ?? 30, x = W / 2, y = o.y ?? 176; ctx.save(); ctx.globalAlpha = o.a ?? 0.92; ctx.font = `800 ${size}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { ctx.letterSpacing = '5px'; } catch (e) {}
  const w = ctx.measureText(text).width + size * 1.6, h = size * 1.9; ctx.fillStyle = 'rgba(36,30,58,0.82)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFF3D6'; ctx.fillText(text, x + 2, y + 2); ctx.restore(); }
export function finishTown(t, o = {}) { ctx.drawImage(vg, 0, 0, W, H); if (o.overlay) o.overlay(); if (o.caps !== false) drawCap(t); /* no FICTION chip on screen: owner order 2026-12-07 19:10 (Crowdstoon). The caption keeps the fiction line. */ }
