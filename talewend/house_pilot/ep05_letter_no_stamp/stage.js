// THE HOUSE THAT KEEPS THINGS, story 5: The Letter With No Stamp (Talewend, fiction). The stage: sets, cast, props and light states.
// The first story with the block cast (CONCEPT.md F14): person and dog come from ../kit_block/cast.js, everything else from ../kit/.
// Staged for blocks (kit_block/README.md, "What the swap does NOT do"): faces toward the camera, wide close-ups, head props built from f.headSize.
// This file adds what only this story needs: the kitchen by day, the letter, the note, the crayon and its drawings, the freezer of stories 2 to 4,
// the front door with a mail slot, the upstairs window seen from outside, the post office steps with the town's rule on its wall, Mrs. Pry and the town.
// Fiction: no real person, place, name, number, year or address on any prop.
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar } from '../kit_block/cast.js';
import { bedroom, hall, kitchen, exterior, houseOut, keepShelf, downstairs, door, wall, frame as doorFrame, plankTex, paperTex, fence, bareTree } from '../kit/sets.js';
export { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, grp, canvasTex, glow, camera, aim, project, paint, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS };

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
export const look = { vig: 1 };                                   // a day shot sets look.vig = 0: no dark vignette on a bright picture
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const brassM = soft(0xD9B45A, { roughness: 0.3, metalness: 0.6, emissive: 0x3A2808, emissiveIntensity: 0.6 });
const plane = (w, h, mat, o = {}) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false }, o));
const decal = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, o));

// ===================================================================================== crayon and handwriting (2D drawing helpers for the props)
const PURPLE = '#5B22A6';
function crayon(g, pts, color = PURPLE, w = 10, seed = 1) {            // a wobbly waxy line through pts [[x, y], ...]
  const r = rnd(seed); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color;
  for (let pass = 0; pass < 3; pass++) { g.globalAlpha = 0.62; g.lineWidth = w * (0.75 + 0.35 * r()); g.beginPath(); pts.forEach(([x, y], i) => { const X = x + (r() - 0.5) * w * 0.5, Y = y + (r() - 0.5) * w * 0.5; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke(); }
  g.globalAlpha = 1;
}
const arcPts = (cx, cy, rx, ry, a0, a1, n = 14) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
function crayonDog(g, cx, cy, s, color = PURPLE, seed = 3) {           // Mabel as a six-year-old draws her: a square head, two hanging ears, two eyes, a nose, a tongue
  const w = s * 0.075; crayon(g, [[cx - s * 0.3, cy - s * 0.28], [cx + s * 0.3, cy - s * 0.3], [cx + s * 0.33, cy + s * 0.26], [cx - s * 0.31, cy + s * 0.28], [cx - s * 0.3, cy - s * 0.28]], color, w, seed);
  for (const sg of [-1, 1]) crayon(g, [[cx + sg * s * 0.3, cy - s * 0.28], [cx + sg * s * 0.46, cy - s * 0.2], [cx + sg * s * 0.47, cy + s * 0.12], [cx + sg * s * 0.34, cy + s * 0.08]], color, w, seed + 5 + sg);
  for (const sg of [-1, 1]) crayon(g, arcPts(cx + sg * s * 0.13, cy - s * 0.08, s * 0.035, s * 0.04, 0, 6.4, 8), color, w * 0.9, seed + 9 + sg);
  crayon(g, arcPts(cx, cy + s * 0.07, s * 0.06, s * 0.04, 0, 6.4, 8), color, w, seed + 12); crayon(g, [[cx - s * 0.12, cy + s * 0.15], [cx, cy + s * 0.2], [cx + s * 0.12, cy + s * 0.15]], color, w * 0.8, seed + 13);
  crayon(g, [[cx - s * 0.03, cy + s * 0.2], [cx - s * 0.03, cy + s * 0.31], [cx + s * 0.05, cy + s * 0.31], [cx + s * 0.05, cy + s * 0.2]], '#D8567A', w * 0.8, seed + 14);
}
function motif(g, kind, cx, cy, s, color, seed) {                      // what the town draws on its own stamps
  const w = s * 0.08;
  if (kind === 'dog') crayonDog(g, cx, cy, s, color, seed);
  if (kind === 'sun') { crayon(g, arcPts(cx, cy, s * 0.2, s * 0.2, 0, 6.4), color, w, seed); for (let i = 0; i < 8; i++) { const a = i * PI / 4; crayon(g, [[cx + Math.cos(a) * s * 0.27, cy + Math.sin(a) * s * 0.27], [cx + Math.cos(a) * s * 0.4, cy + Math.sin(a) * s * 0.4]], color, w, seed + i); } }
  if (kind === 'heart') crayon(g, [[cx, cy + s * 0.3], [cx - s * 0.34, cy - s * 0.02], [cx - s * 0.2, cy - s * 0.3], [cx, cy - s * 0.12], [cx + s * 0.2, cy - s * 0.3], [cx + s * 0.34, cy - s * 0.02], [cx, cy + s * 0.3]], color, w, seed);
  if (kind === 'flower') { crayon(g, arcPts(cx, cy - s * 0.1, s * 0.09, s * 0.09, 0, 6.4, 8), '#E0B030', w, seed); for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; crayon(g, arcPts(cx + Math.cos(a) * s * 0.2, cy - s * 0.1 + Math.sin(a) * s * 0.2, s * 0.1, s * 0.1, 0, 6.4, 8), color, w, seed + i); } crayon(g, [[cx, cy + s * 0.05], [cx, cy + s * 0.38]], '#3E8A4A', w, seed + 9); }
  if (kind === 'fish') { crayon(g, arcPts(cx - s * 0.05, cy, s * 0.26, s * 0.16, 0, 6.4), color, w, seed); crayon(g, [[cx + s * 0.2, cy], [cx + s * 0.4, cy - s * 0.16], [cx + s * 0.4, cy + s * 0.16], [cx + s * 0.2, cy]], color, w, seed + 2); crayon(g, arcPts(cx - s * 0.16, cy - s * 0.04, s * 0.02, s * 0.02, 0, 6.4, 6), color, w, seed + 4); }
  if (kind === 'star') { const p = []; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? s * 0.16 : s * 0.38; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } crayon(g, p, color, w, seed); }
}
// a crayon stamp: a wobbly square with a zigzag edge and a drawing inside
const stampTex = (kind = 'dog', color = PURPLE, seed = 7) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#EDE1C4'; g.fillRect(0, 0, w, h); const r = rnd(seed);
  const zig = []; const N = 9, a = 46, b = w - 46; for (let i = 0; i <= N; i++) zig.push([a + (b - a) * i / N, a + (i % 2 ? 16 : -6) + r() * 6]); for (let i = 0; i <= N; i++) zig.push([b + (i % 2 ? -16 : 6) + r() * 6, a + (b - a) * i / N]);
  for (let i = 0; i <= N; i++) zig.push([b - (b - a) * i / N, b + (i % 2 ? -16 : 6) + r() * 6]); for (let i = 0; i <= N; i++) zig.push([a + (i % 2 ? 16 : -6) + r() * 6, b - (b - a) * i / N]); zig.push(zig[0]);
  crayon(g, zig, color, 26, seed); motif(g, kind, w / 2, h / 2 + 4, 330, color, seed + 20); });
const redStampTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#F4EBDD'; g.fillRect(0, 0, w, h); g.fillStyle = '#B8322E'; g.fillRect(12, 12, w - 24, h - 24); g.fillStyle = '#F4EBDD'; for (let i = 0; i < 7; i++) for (const [x, y] of [[8 + i * 18.6, 6], [8 + i * 18.6, h - 6], [6, 8 + i * 18.6], [w - 6, 8 + i * 18.6]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(244,235,221,0.9)'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.stroke(); });
// a child's handwriting: every letter a little off its line
function scrawl(g, text, x, y, size, o = {}) { const r = rnd(o.seed ?? 5); g.fillStyle = o.color ?? '#3A3F5E'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; let cx = x;
  for (const ch of text) { const s = size * (0.9 + 0.22 * r()); g.font = `${o.weight ?? 600} ${s}px "${o.font ?? 'Inter'}"`; g.save(); g.translate(cx, y + (r() - 0.5) * size * 0.16); g.rotate((r() - 0.5) * 0.16); g.fillText(ch, 0, 0); g.restore(); cx += g.measureText(ch).width + size * 0.03; } return cx; }
const paperFill = (g, w, h, c = '#F6EEDC', seed = 1) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(120,96,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); } };

// ===================================================================================== the letter (the hero). Origin at its middle. Local +y is the ADDRESS side, -y the flap side.
const LW = 0.31, LH = 0.21, LT_ = 0.006;
const frontTex = canvasTex(1240, 840, (g, w, h) => { paperFill(g, w, h, '#EDE1C4', 3); scrawl(g, 'To the girl', 110, 400, 132, { seed: 11, weight: 700, color: '#262B50' }); scrawl(g, 'in the upstairs', 110, 570, 132, { seed: 12, weight: 700, color: '#262B50' }); scrawl(g, 'window', 110, 740, 132, { seed: 13, weight: 700, color: '#262B50' });
  g.setLineDash([18, 14]); g.strokeStyle = 'rgba(60,66,110,0.9)'; g.lineWidth = 8; g.strokeRect(w - 300, 60, 230, 230); g.setLineDash([]); });
const backTex = canvasTex(620, 420, (g, w, h) => { paperFill(g, w, h, '#EADDC0', 4); g.strokeStyle = 'rgba(110,88,56,0.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h * 0.42); g.lineTo(w, h); g.stroke(); });
export function makeLetter(o = {}) {
  const g = grp(), body = grp({ to: g }), edge = soft(0xD9CCA8, { roughness: 0.9 }), fm = texMat(o.front ?? frontTex, { roughness: 0.92 }), bm = texMat(backTex, { roughness: 0.92 });
  const slab = mesh(new THREE.BoxGeometry(LW, LT_, LH), [edge, edge, fm, bm, edge, edge], { to: body });
  // the flap on the back: a triangle hinged on the long edge at -z (the envelope's top), lying on the -y face
  const sh = new THREE.Shape(); sh.moveTo(-LW / 2, 0); sh.lineTo(LW / 2, 0); sh.lineTo(0, LH * 0.56); sh.closePath();
  const hinge = grp({ p: [0, -LT_ / 2 - 0.0012, -LH / 2], to: body }); const flapM = soft(0xD8C9A4, { roughness: 0.9, side: THREE.DoubleSide }); const flap = mesh(new THREE.ShapeGeometry(sh), flapM, { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: hinge, cast: false }); flap.scale.set(1, -1, 1);
  const line = mesh(new THREE.ShapeGeometry(sh), soft(0x8A7450, { side: THREE.DoubleSide }), { r: [-PI / 2, 0, 0], p: [0, 0.0006, 0], to: hinge, cast: false }); line.scale.set(1.03, -1.07, 1);
  cyl(0.019, 0.019, 0.004, soft(0xB8322E, { roughness: 0.5 }), { p: [0, -0.002, LH * 0.5], to: hinge, cast: false }, 18);          // a small red seal on the tip of the flap
  const inner = plane(LW * 0.9, LH * 0.5, new THREE.MeshBasicMaterial({ color: 0xFFE2A0, transparent: true, opacity: 0 }), { r: [PI / 2, 0, 0], p: [0, -LT_ / 2 - 0.0008, -LH * 0.2], to: body });
  // stamps: up to three squares in the top right corner of the address side
  const SZ = 0.058, stamps = [0, 1, 2].map((i) => plane(SZ, SZ, texMat(redStampTex, { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { r: [-PI / 2, 0, 0.06 * (i - 1)], p: [LW / 2 - 0.048 - i * 0.063, LT_ / 2 + 0.0006, -LH / 2 + 0.05], to: body })); stamps.forEach((s) => (s.visible = false));
  // the faint gold rim every returned object carries
  const rimM = new THREE.MeshBasicMaterial({ color: 0xFFC23C, transparent: true, opacity: 0, depthWrite: false }); const rimBox = mesh(new THREE.BoxGeometry(LW + 0.03, 0.002, LH + 0.03), rimM, { to: body, cast: false, recv: false });
  const halo = glow(0xFFC23C, 0.8, { a: 0 }); g.add(halo);
  const L = { g, body, slab, stamps, flap: hinge, fm, edge,
    at: (p, e) => { g.position.copy(p); if (e) g.rotation.set(...e); return L; },
    // side: 'front' the address side up, 'back' the flap side up (when lying flat)
    up: (side) => { body.rotation.set(0, 0, side === 'back' ? PI : 0); return L; },
    stamp: (n, tex) => { stamps.forEach((s, i) => { s.visible = i < n; if (tex) { s.material.map = Array.isArray(tex) ? tex[i % tex.length] : tex; s.material.needsUpdate = true; } }); return L; },
    stampK: (k) => { stamps[0].scale.setScalar(k); return L; },
    rim: (k) => { rimM.opacity = 0.9 * k; halo.material.opacity = 0.4 * k; return L; },
    open: (k) => { hinge.rotation.x = k * 3.0; inner.material.opacity = 0.9 * clamp(k * 1.5); return L; },
    frost: (k) => { const c = new THREE.Color(0xFFFFFF).lerp(new THREE.Color(0xBFE2FF), k); fm.color.copy(c); bm.color.copy(c); edge.color.set(0xD9CCA8).lerp(new THREE.Color(0xD6ECFF), k); return L; },
    s: (k) => { g.scale.setScalar(k); return L; } };
  return L.up('front').rim(0).open(0);
}
export const STAMP1 = stampTex('dog', PURPLE, 7);
export const LT = makeLetter();
export const ltGold = new THREE.PointLight(P.gold, 0, 1.6, 1.6);
export const fill = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4), fill2 = new THREE.PointLight(0xFFF2E0, 0, 7, 1.4), fill3 = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4);
// put the hero letter into a scene: letterAt(S, pos, euler, {side, rim, stamp, open, frost, s})
export function letterAt(S, p, e = [0, 0, 0], o = {}) { into(S, LT, ltGold); LT.at(p, e).up(o.side ?? 'front').rim(o.rim ?? 1).open(o.open ?? 0).frost(o.frost ?? 0).s(o.s ?? 1).stamp(o.stamp ?? 0, STAMP1).stampK(o.stampK ?? 1);
  ltGold.position.copy(p).add(V(0, 0.18, 0.1)); ltGold.intensity = (o.gold ?? 0.5) * (o.rim ?? 1); return LT; }
// upright in the air, its face toward a point (the camera): e for at()
export const faceTo = (from, to, side = 'front', roll = 0) => { const m = new THREE.Matrix4().lookAt(to, from, V(0, 1, 0)), q = new THREE.Quaternion().setFromRotationMatrix(m); q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0))); if (roll) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, roll, 0))); const e = new THREE.Euler().setFromQuaternion(q); return [e.x, e.y, e.z]; };
// Dad's own envelope with three real stamps, and the letters of the last line with three crayon stamps
export const ENV = makeLetter({ front: canvasTex(620, 420, (g, w, h) => { paperFill(g, w, h, '#F6EEDC', 9); g.strokeStyle = 'rgba(58,63,94,0.75)'; g.lineWidth = 7; g.lineCap = 'round'; for (const [y, x1] of [[210, 330], [270, 380], [330, 300]]) { g.beginPath(); g.moveTo(90, y); g.lineTo(x1, y); g.stroke(); } }) }).stamp(3, redStampTex);
const plainFront = canvasTex(620, 420, (g, w, h) => { paperFill(g, w, h, '#EDE1C4', 14); g.strokeStyle = 'rgba(58,63,94,0.75)'; g.lineWidth = 8; g.lineCap = 'round'; for (const [y, x1] of [[200, 360], [262, 420], [324, 310]]) { g.beginPath(); g.moveTo(80, y); g.lineTo(x1, y); g.stroke(); } });
export const TOWNSTAMPS = [stampTex('sun', '#D9731E', 31), stampTex('heart', '#C8323E', 32), stampTex('flower', '#C2459A', 33), stampTex('fish', '#2E7FB8', 34), stampTex('star', '#2E9A5A', 35), stampTex('dog', '#7A3FB8', 36)];
export const PILE = [...Array(7)].map((_, i) => makeLetter({ front: plainFront }).stamp(1, TOWNSTAMPS[i % TOWNSTAMPS.length]));
export const LT3 = makeLetter().stamp(3, STAMP1);                           // Dad's letter to the girl in the upstairs window: three crayon stamps, all Mabel

// the note inside: lined paper in a boy's hand, two boxes. tick(k) draws the purple tick in YES
const noteDraw = (ticked) => canvasTex(900, 1100, (g, w, h) => { paperFill(g, w, h, '#FBF5E4', 21); g.strokeStyle = 'rgba(110,140,190,0.35)'; g.lineWidth = 3; for (let y = 150; y < h; y += 118) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  scrawl(g, 'Will you sit', 90, 250, 118, { seed: 41 }); scrawl(g, 'with me', 90, 400, 118, { seed: 42 }); scrawl(g, 'at lunch?', 90, 550, 118, { seed: 43 });
  g.strokeStyle = '#3A3F5E'; g.lineWidth = 9; g.strokeRect(110, 720, 130, 130); g.strokeRect(500, 720, 130, 130); scrawl(g, 'YES', 262, 830, 100, { seed: 44, weight: 700 }); scrawl(g, 'NO', 654, 830, 100, { seed: 45, weight: 700 });
  if (ticked) crayon(g, [[100, 770], [165, 850], [300, 640]], PURPLE, 34, 51); });
const noteT = [noteDraw(false), noteDraw(true)];
export const NOTE = (() => { const g = grp(), m = texMat(noteT[0], { roughness: 0.95, side: THREE.DoubleSide }); const p = plane(0.27, 0.33, m, { to: g }); return { g, set: (k) => { m.map = noteT[k ? 1 : 0]; m.needsUpdate = true; } }; })();
// the purple crayon
export const CRAY = (() => { const g = grp(), m = soft(0x7A3FB8, { roughness: 0.6 }); cyl(0.011, 0.011, 0.085, m, { p: [0, 0.0425, 0], to: g }, 10); mesh(new THREE.ConeGeometry(0.011, 0.024, 10), m, { p: [0, 0.097, 0], to: g }); cyl(0.0116, 0.0116, 0.04, soft(0xE9DDF4, { roughness: 0.9 }), { p: [0, 0.035, 0], to: g }, 10); g.scale.setScalar(1.7); return g; })();
// hold a small thing in a figure's fist: the thing's origin at the hand, pointing up (or along dir)
export const inHand = (f, which, obj, dir = V(0, 1, 0), off = V(0, 0, 0)) => { f.root.updateMatrixWorld(true); const hp = f.handPos(which).add(off); (f.root.parent).add(obj.g ?? obj); (obj.g ?? obj).position.copy(hp); (obj.g ?? obj).quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); return hp; };

// ===================================================================================== the cast (block figures)
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), momN = person(CAST.momNight), dad = person(CAST.dad), dadN = person(CAST.dadNight);
export const littleMom = person(CAST.littleMom);
// Mrs. Pry, the postmistress (invented): short and round, post-office blue, brass buttons, round glasses, a flat cap with a brim
const PRYDEF = { h: 1.52, hr: 0.14, skin: 0xE4BFA6, hair: 0xC9C5BE, brow: 0x6E6A66, style: 'lowbun', top: 0x2F4E7A, bottom: 0x2F4E7A, feet: 0x26262C, skirt: 0.42, skirtColor: 0x2F4E7A, tights: 0x4A4A58, collar: 0xD9C27A, buttons: 0xD9B45A, glasses: 0x2A2A30, cuff: true, sw: 0.25, mouth: 0x8A3A3A, cheek: true };
export const pry = person(PRYDEF);
{ const hs = pry.headSize, fu = pry.hr * 1.14, capM = soft(0x25406A, { roughness: 0.7 }), g = grp({ p: [0, hs.y + hs.h / 2 + fu * 0.62, -fu * 0.03], to: pry.head });
  rbox(hs.w * 1.05, fu * 0.5, hs.d * 1.12, capM, { p: [0, fu * 0.1, 0], to: g, rad: fu * 0.12 }); rbox(hs.w * 0.96, fu * 0.09, fu * 0.6, soft(0x16263F, { roughness: 0.5 }), { p: [0, -fu * 0.12, hs.d * 0.56 + fu * 0.22], r: [0.12, 0, 0], to: g, rad: fu * 0.04 });
  rbox(hs.w * 1.07, fu * 0.14, hs.d * 1.14, soft(0xD9B45A, { roughness: 0.4, metalness: 0.5 }), { p: [0, -fu * 0.1, 0], to: g, rad: fu * 0.04 }); cyl(fu * 0.17, fu * 0.17, fu * 0.05, brassM, { p: [0, fu * 0.12, hs.d * 0.57], r: [PI / 2, 0, 0], to: g }, 16); }
// the town: nine neighbours and the mayor with his chain (all invented)
const TOWNDEF = [
  { h: 1.74, hr: 0.142, skin: 0xC99A78, hair: 0xB9B4AC, style: 'short', top: 0x8C5A3C, bottom: 0x4A4A52, feet: 0x3A2E26, collar: true, cuff: true, sw: 0.27 },
  CAST.lady, CAST.teacher, CAST.classmate, CAST.grandma,
  { h: 1.80, hr: 0.142, skin: 0x8E5E44, hair: 0x1E1612, style: 'short', top: 0xD9A23A, bottom: 0x3A4258, feet: 0x2A221C, hem: true, cuff: true, sw: 0.26 },
  { h: 1.66, hr: 0.14, skin: 0xF0C8A8, hair: 0xB5502E, style: 'lowbun', top: 0x3E7A6A, bottom: 0x2E4A44, feet: 0x3A2E26, skirt: 0.32, skirtColor: 0x2E4A44, tights: 0x5A5260, collar: 0xE8DFD0, cuff: true },
  { h: 1.2, hr: 0.13, skin: 0xC99A78, hair: 0xD9B45A, style: 'pigtails', top: 0x5A8AC8, bottom: 0x3A4258, feet: 0xE6DCCB, collar: 0xEFE6D4, cuff: true, legK: 0.41, torsoK: 0.34 },
  { h: 1.76, hr: 0.142, skin: 0xD9A27C, hair: 0x4A3324, style: 'short', beard: 0x4A3324, top: 0xF2EEE4, bottom: 0xD9D4C8, feet: 0x5B4A3F, buttons: 0xC9C2B4, cuff: true, sw: 0.28 },
];
export const town = TOWNDEF.map((d) => person(d));
export const mayor = person({ h: 1.72, hr: 0.142, skin: 0xE8B89A, hair: 0x6A6A70, style: 'short', top: 0x6A2E3A, bottom: 0x2E2F38, feet: 0x1C1C22, collar: 0xD9B45A, buttons: 0xD9B45A, cuff: true, sw: 0.29, cheek: true });
{ const tl = mayor.torsoLen; mesh(new THREE.TorusGeometry(mayor.def.sw * 0.62, 0.012, 8, 28), brassM, { p: [0, tl * 0.78, mayor.def.sw * 0.5], r: [1.05, 0, 0], s: [1, 1.25, 1], to: mayor.body }); cyl(0.035, 0.035, 0.012, brassM, { p: [0, tl * 0.5, mayor.def.sw * 0.82], r: [PI / 2, 0, 0], to: mayor.body }, 16); }
// Dad at ten (the memory): the same dark hair, a navy jumper, no beard
export const boy = person({ h: 1.36, hr: 0.136, skin: 0xCB926C, hair: 0x33241B, style: 'short', top: 0x34506E, bottom: 0x4A3B30, feet: 0x5B4A3F, hem: true, collar: true, cuff: true });
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
// lying in bed on the back (head toward -z), only the head and shoulders above the blanket
export const inBed = (f, x, y, z, p = {}) => { f.legs(false); f.pose(Object.assign({ armL: { f: 0.1, o: 0.15 }, armR: { f: 0.1, o: 0.15 } }, p)); f.root.position.set(x, y, z); f.root.quaternion.setFromEuler(new THREE.Euler(-PI / 2 + (p.sitUp ?? 0), p.yaw ?? 0, 0)); return f; };
export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
// orbit(f, dist, yaw, dy): the camera dist metres from the face, yaw radians round from the face's front, dy up; looks at the face. Block heads are wide: use 1.45 times the round cast's distance.
export function orbit(f, dist, yaw = 0, dy = 0, o = {}) { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw, k = o.k ?? 0, d = dist * (1 - 0.08 * k);
  const p = V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), l = h.clone().add(o.off ?? V(0, o.ly ?? -0.04, 0)); aim(cam, p, l); }
// faces (shorthand): fright, glee, grin, calm ...
export const FX = {
  calm: { lid: 0.12, smile: 0.1 }, wide: { wide: 1, brow: 1.4, gape: 0.35, round: 0.7 }, gasp: { wide: 1, brow: 2.0, gape: 0.75, round: 0.5 }, grin: { smile: 0.9, gape: 0.4, brow: 0.5 }, laugh: { joy: 1, smile: 1, gape: 0.8, brow: 0.6 },
  smug: { lid: 0.45, smile: 0.55, brow: -0.2, browIn: -0.5 }, stern: { lid: 0.35, squint: 0.4, brow: -0.3, browIn: -0.9, smile: -0.5 }, sour: { lid: 0.3, squint: 0.5, browIn: -0.7, smile: -0.9 }, worry: { wide: 0.5, brow: 1.0, browIn: 0.9, smile: -0.4 },
  soft: { lid: 0.2, smile: 0.5, brow: 0.3, browIn: 0.3 }, sleep: { lid: 1, open: 0.5 }, yuck: { squint: 0.7, lid: 0.3, browIn: -0.6, brow: -0.2, gape: 0.4, tongue: 1, smile: -0.6 },
};
export const fx = (name, more = {}) => Object.assign({}, FX[name], more);

// ===================================================================================== small props
export const SCISSORS = (() => { const g = grp(), st = soft(0xC9CED6, { roughness: 0.25, metalness: 0.8 }), red = soft(0xC8322E, { roughness: 0.5 }), a = grp({ to: g }), b = grp({ to: g });
  for (const [q, s] of [[a, 1], [b, -1]]) { rbox(0.022, 0.19, 0.006, st, { p: [s * 0.006, 0.1, s * 0.004], to: q, rad: 0.003 }); mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 18), red, { p: [s * 0.03, -0.045, 0], to: q }); }
  g.scale.setScalar(1.5); return { g, open: (k) => { a.rotation.z = -0.32 * k; b.rotation.z = 0.32 * k; } }; })();
export const TONGS = (() => { const g = grp(), a = grp({ to: g }), b = grp({ to: g }); for (const [q, s] of [[a, 1], [b, -1]]) { rbox(0.016, 0.62, 0.012, brassM, { p: [0, 0.31, s * 0.004], to: q, rad: 0.004 }); rbox(0.03, 0.05, 0.014, brassM, { p: [0, 0.62, s * 0.004], to: q, rad: 0.004 }); }
  mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16, PI), brassM, { p: [0, 0, 0], r: [0, PI / 2, PI], to: g }); return { g, grip: (k) => { a.rotation.x = 0.05 + 0.05 * (1 - k); b.rotation.x = -0.05 - 0.05 * (1 - k); }, TIP: 0.62 }; })();
// tongs from her hand to a tip point; returns the tip
export function tongsTo(f, which, tip) { f.root.updateMatrixWorld(true); const hp = f.handPos(which); f.root.parent.add(TONGS.g); TONGS.g.position.copy(hp); const d = tip.clone().sub(hp); TONGS.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); TONGS.g.scale.set(1, d.length() / TONGS.TIP, 1); TONGS.grip(1); return tip; }
export const REDSTAMP = [0, 1, 2].map(() => plane(0.07, 0.07, texMat(redStampTex, { roughness: 0.9, side: THREE.DoubleSide })));
export const LUNCH = (() => { const g = grp(), bl = soft(0x3E78B8, { roughness: 0.5 }); rbox(0.3, 0.1, 0.22, bl, { p: [0, 0.05, 0], to: g, rad: 0.02 }); rbox(0.27, 0.02, 0.19, soft(0x2A4E78), { p: [0, 0.1, 0], to: g, rad: 0.005, cast: false });
  const lid = grp({ p: [0, 0.1, -0.11], r: [-1.9, 0, 0], to: g }); rbox(0.3, 0.02, 0.22, bl, { p: [0, 0, 0.11], to: lid, rad: 0.01 });
  rbox(0.11, 0.05, 0.08, soft(0xE8C27A), { p: [-0.07, 0.115, 0.03], to: g, rad: 0.015 }); sph(0.035, soft(0xC8322E, { roughness: 0.4 }), { p: [0.07, 0.125, 0.04], to: g });
  const noteTx = canvasTex(420, 300, (c, w, h) => { paperFill(c, w, h, '#FFF8E4', 61); c.strokeStyle = 'rgba(58,63,94,0.8)'; c.lineWidth = 9; c.lineCap = 'round'; for (const [y, x1] of [[150, 330], [205, 280], [258, 310]]) { c.beginPath(); c.moveTo(40, y); c.lineTo(x1, y); c.stroke(); }
    for (let i = 0; i < 3; i++) { c.fillStyle = '#B8322E'; c.fillRect(w - 110 - i * 104, 18, 90, 90); c.strokeStyle = '#FFF8E4'; c.lineWidth = 5; c.beginPath(); c.arc(w - 65 - i * 104, 63, 22, 0, 7); c.stroke(); } });
  const note = plane(0.21, 0.15, texMat(noteTx, { roughness: 0.95, side: THREE.DoubleSide }), { p: [0, 0.2, -0.06], r: [-0.5, 0, 0.05], to: g }); return { g, note }; })();
const reportTex = canvasTex(420, 560, (g, w, h) => { paperFill(g, w, h, '#F4EEDF', 71); g.fillStyle = '#2A3050'; g.font = '800 54px "Inter"'; g.textAlign = 'center'; g.fillText('REPORT', w / 2, 86); g.fillText('CARD', w / 2, 146); g.strokeStyle = 'rgba(58,63,94,0.5)'; g.lineWidth = 6; for (let y = 220; y < 420; y += 54) { g.beginPath(); g.moveTo(50, y); g.lineTo(w - 50, y); g.stroke(); }
  g.fillStyle = '#C8322E'; g.font = '800 170px "Inter"'; g.fillText('D', w / 2 - 20, 540); g.fillRect(w / 2 + 50, 470, 56, 16); g.strokeStyle = '#C8322E'; g.lineWidth = 10; g.beginPath(); g.ellipse(w / 2 + 6, 478, 130, 84, -0.08, 0, 7); g.stroke(); });
export const REPORT = plane(0.24, 0.32, texMat(reportTex, { roughness: 0.95, side: THREE.DoubleSide }));
// crayon on the house: the wall, the fridge, Dad
const wallDoodle = canvasTex(780, 900, (g, w, h) => { g.clearRect(0, 0, w, h); motif(g, 'sun', 560, 170, 300, '#E0A020', 82); motif(g, 'heart', 170, 150, 190, '#C8323E', 84); crayonDog(g, 250, 620, 400, PURPLE, 81); motif(g, 'flower', 610, 600, 330, '#D8567A', 83);
  crayon(g, [[60, 860], [300, 835], [520, 862], [730, 840]], '#3E8A4A', 26, 85); });
const fridgeDoodle = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); crayonDog(g, 256, 250, 400, PURPLE, 91); motif(g, 'heart', 420, 80, 110, '#C8323E', 92); });
const dadDoodle = canvasTex(630, 540, (g, w, h) => { g.clearRect(0, 0, w, h); for (const s of [-1, 1]) crayon(g, arcPts(315 + s * 156, 200, 104, 100, 0, 6.4, 16), PURPLE, 26, 95 + s); crayon(g, [[262, 196], [368, 196]], PURPLE, 24, 97); crayon(g, [[150, 330], [230, 300], [315, 330], [400, 300], [480, 330]], '#D8567A', 24, 98); motif(g, 'star', 560, 70, 100, '#E0A020', 99); });
const lineSeg = canvasTex(256, 96, (g, w, h) => { g.clearRect(0, 0, w, h); crayon(g, [[0, 46], [60, 28], [128, 62], [196, 32], [256, 50]], PURPLE, 30, 77); });
export const DADFACE = (() => { const hs = dad.headSize, fu = dad.hr * 1.14, p = plane(fu * 2.1, fu * 1.8, decal(dadDoodle), { p: [0, hs.y, hs.d / 2 + fu * 0.012], to: dad.head }); p.visible = false; return p; })();
// Dad goes bright red (line 25): a red wash over his painted face
export const DADRED = (() => { const hs = dad.headSize, fu = dad.hr * 1.14, m = new THREE.MeshBasicMaterial({ color: 0xE2301E, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); const p = plane(fu * 2.1, fu * 1.8, m, { p: [0, hs.y, hs.d / 2 + fu * 0.014], to: dad.head }); p.visible = false; return { set: (k) => { m.opacity = 0.4 * k; p.visible = k > 0.01; } }; })();
// lectern, folding chairs, signs of the post office
const chairG = (c = 0x5E7A5A) => { const g = grp(), m = soft(c, { roughness: 0.8 }), leg = soft(0x3A3A40, { roughness: 0.5, metalness: 0.4 }); rbox(0.42, 0.04, 0.4, m, { p: [0, 0.45, 0], to: g, rad: 0.012 }); rbox(0.42, 0.34, 0.035, m, { p: [0, 0.76, -0.19], r: [-0.08, 0, 0], to: g, rad: 0.012 });
  for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) cyl(0.014, 0.014, 0.45, leg, { p: [a, 0.225, b], to: g }, 6); for (const a of [-0.18, 0.18]) cyl(0.014, 0.014, 0.5, leg, { p: [a, 0.7, -0.185], to: g }, 6); return g; };

// ===================================================================================== the kitchen (kit) by day: sun through the window, warm and bright
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c) => (c.visible = false));
const pendant = KT.scene.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01)));
const skyTex = canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
KT.win.material = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFC8' : '#C9B48E'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
plane(5, 5, texMat(tileTex, { roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene });
// yellow curtains and a plant on the sill: a warm morning kitchen
for (const s of [-1, 1]) rbox(0.34, 1.2, 0.06, soft(0xE8B84A, { roughness: 1 }), { p: [s * 0.86, 1.62, -2.4], to: KT.scene, rad: 0.03 }); rbox(2.1, 0.07, 0.07, soft(0x8A5E3C), { p: [0, 2.24, -2.4], to: KT.scene, rad: 0.02 });
{ const pot = grp({ p: [0.35, 0.945, -2.2], to: KT.scene }); cyl(0.07, 0.055, 0.11, soft(0xB5603A), { p: [0, 0.055, 0], to: pot }, 14); for (let i = 0; i < 5; i++) sph(0.06, soft(0x4E8A4A, { roughness: 1 }), { p: [Math.cos(i * 1.3) * 0.05, 0.16 + (i % 2) * 0.05, Math.sin(i * 1.3) * 0.05], s: [1, 1.2, 1], to: pot }); }
// story 2's freezer with the cookie tin (the running gag): the fridge stands at the left wall, the freezer is its top box
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return g; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xD6E8DE, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  const things = grp({ p: [0, 1.27, 0], to: g }); tin.position.set(-0.14, 0, -0.18); tin.scale.setScalar(0.85); things.add(tin);
  rbox(0.16, 0.05, 0.12, soft(0x4A8A4A, { roughness: 0.8 }), { p: [-0.15, 0.13, 0.16], r: [0.1, 0.3, 0.05], to: things, rad: 0.025 });
  for (const [x, z, r] of [[-0.18, -0.2, 0.07], [-0.2, 0.18, 0.05], [0.1, -0.24, 0.045]]) sph(r, soft(0xF2F8FC, { roughness: 0.9 }), { p: [x, 1.27, z], s: [1.4, 0.5, 1.2], to: g, cast: false });
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold); const coldGlow = glow(0xCFEAFF, 1.5, { p: [0.36, 1.56, 0], a: 0, to: g });
  const puffs = [...Array(16)].map((_, i) => glow(0xDCEEFF, 0.4 + (i % 4) * 0.14, { a: 0, to: g }));
  const art = plane(0.6, 0.6, decal(fridgeDoodle), { p: [0.403, 0.66, -0.04], r: [0, PI / 2, 0], to: g }); art.visible = false;
  return { g, door: dr, things, art, SLOT: V(-2.08, 1.3, -0.82), open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k, t) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; coldGlow.material.opacity = 0.3 * k;
      puffs.forEach((p, i) => { const u = ((t * 0.5 + i / 16) % 1); p.position.set(0.3 + u * 0.75 + Math.sin(i * 2.4) * 0.08, 1.5 - u * u * 1.45, Math.sin(i * 1.7 + t) * 0.3); p.material.opacity = 0.3 * k * Math.sin(u * PI); }); } }; })();
// the crayon wall (left wall, toward the camera) and the line she draws along it
export const WALLART = plane(1.3, 1.5, decal(wallDoodle), { p: [-2.432, 0.98, 1.25], r: [0, PI / 2, 0], to: KT.scene }); WALLART.visible = false;
export const WLINE = [...Array(12)].map((_, i) => { const p = plane(0.3, 0.115, decal(lineSeg), { p: [-2.43, 0.74, -0.55 + i * 0.28], r: [0, PI / 2, 0], to: KT.scene }); p.visible = false; return p; });
const sunKT = KT.sun, hemiKT = KT.scene.userData.hemi;
// ktDay(o): the kitchen by day. o.fridge 0..1 opens the freezer, o.cold its breath, o.art shows the crayon on the wall and the fridge
export function ktDay(o = {}) { const s = KT.scene; look.vig = 0; pendant.forEach((m) => (m.visible = false)); KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0, o.t ?? 0);
  sunKT.intensity = o.sun ?? 240; sunKT.color.set(0xFFE8C0); hemiKT.intensity = o.hemi ?? 2.5; hemiKT.color.set(0xFFF3DC); hemiKT.groundColor.set(0x9A7A58); s.background.set(0xE8D9B8); s.fog.color.set(0xE8D9B8); s.fog.density = 0.004;
  WALLART.visible = FR.art.visible = !!o.art; WLINE.forEach((p) => (p.visible = false)); DADFACE.visible = false;
  into(KT, fill, fill2); fill.position.set(...(o.fill ?? [0.6, 1.7, 1.9])); fill.intensity = o.fi ?? 9; fill2.position.set(...(o.fill2 ?? [-1.2, 1.9, 0.9])); fill2.intensity = o.fi2 ?? 6; }
export const TABLE_Y = 0.772;

// ===================================================================================== the children's bedroom (kit) at night, the lamp on
export const KB = bedroom();
KB.shut.forEach((b) => (b.visible = false));
export function kb(t, o = {}) { look.vig = 1; KB.lamp.on(o.lamp ?? 1, 12); KB.dust.userData.drift(t); KB.door.g.rotation.y = PI / 2 - 0.26; KB.peek.visible = false; KB.key.intensity = o.hall ?? 120; KB.moonSpot.intensity = o.moon ?? 60; KB.hemi.intensity = o.hemi ?? 2.0;
  KB.scene.background.set(0x2A2030); KB.scene.fog.color.copy(KB.scene.background); into(KB, fill); fill.position.set(...(o.fill ?? [0.6, 2.0, -0.4])); fill.intensity = o.fi ?? 5; }
export const PILLOW = V(0.75, 0.62, -1.98);

// ===================================================================================== the upstairs hall (kit), the house outside (kit), the keeping shelves (kit)
export const HL = hall();
export function hl(t, o = {}) { look.vig = 1; const s = HL.scene, hemi = s.userData.hemi; HL.bro(0, 0); HL.keyhole(0); HL.dust.userData.drift(t);
  HL.sconce.l.intensity = o.sconce ?? 2.0; HL.sconce.h.material.opacity = 0.4; hemi.intensity = o.hemi ?? 1.7; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 150; s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.035; }
export const EX = exterior();
export function exNight(o = {}) { look.vig = 1; EX.day(0); EX.H.all(0); EX.H.lit(o.win ?? 3, o.lit ?? 1, 0xFFD27A); if (o.win2 !== undefined) EX.H.lit(o.win2, o.lit2 ?? 1, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 1.2; }
export function exDay() { look.vig = 0; EX.day(1); EX.H.all(0.1, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = 2.0; EX.scene.background.set(0xBFDDF4); EX.scene.fog.color.set(0xBFDDF4); }
export const KS = keepShelf();

// ===================================================================================== the front door from inside (kit stairs), by day, with a brass mail slot
export const DS = downstairs();
const dsOutside = DS.scene.children.find((m) => m.isMesh && Math.abs(m.position.z - 3.25) < 0.01); dsOutside.material = new THREE.MeshBasicMaterial({ map: skyTex, fog: false }); dsOutside.position.z = 4.6; dsOutside.scale.set(2.2, 1.6, 1);
plane(8, 4, soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [0, -0.002, 5.0], to: DS.scene });
export const SLOT = (() => { const dw = DS.door.w, g = grp({ p: [dw / 2, 0.98, 0.03], to: DS.door.g });      // on the inside face of the door leaf
  rbox(0.4, 0.13, 0.012, brassM, { to: g, rad: 0.006 }); const dark = plane(0.33, 0.07, basic(0x0A0A12), { p: [0, 0, 0.0075], to: g });
  const eyesTx = canvasTex(660, 140, (c, w, h) => { c.fillStyle = '#0A0A12'; c.fillRect(0, 0, w, h); for (const s of [-1, 1]) { const cx = w / 2 + s * 120; c.fillStyle = '#F4EFE6'; c.beginPath(); c.roundRect(cx - 70, 22, 140, 96, 26); c.fill(); c.fillStyle = '#5A6E8A'; c.beginPath(); c.arc(cx, 70, 36, 0, 7); c.fill(); c.fillStyle = '#140B08'; c.beginPath(); c.arc(cx, 70, 19, 0, 7); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(cx + 13, 58, 8, 0, 7); c.fill();
      c.strokeStyle = '#2A2A30'; c.lineWidth = 9; c.beginPath(); c.roundRect(cx - 86, 10, 172, 120, 34); c.stroke(); } c.strokeStyle = '#2A2A30'; c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2 - 34, 62); c.lineTo(w / 2 + 34, 62); c.stroke(); });
  const eyesM = new THREE.MeshBasicMaterial({ map: eyesTx, transparent: true, opacity: 0 }); const eyes = plane(0.33, 0.07, eyesM, { p: [0, 0, 0.0085], to: g });
  const hinge = grp({ p: [0, 0.04, 0.012], to: g }); rbox(0.35, 0.085, 0.008, brassM, { p: [0, -0.0425, 0], to: hinge, rad: 0.004 });
  return { g, lift: (k) => { hinge.rotation.x = -k * 1.5; }, eyes: (k, lookX = 0) => { eyesM.opacity = k; eyes.position.x = lookX * 0.012; }, P: () => g.getWorldPosition(V(0, 0, 0)) }; })();
// ds(o): the hall by the front door on a bright morning. o.open 0..1 swings the door open
export function ds(t, o = {}) { const s = DS.scene, hemi = s.userData.hemi; look.vig = 0; DS.dust.userData.drift(t); DS.door.g.rotation.y = PI - (o.open ?? 0) * 1.45; if (DS.door.pane) DS.door.pane.material.color.set(0xDCEEFF);
  DS.paneLight.color.set(0xFFE8C0); DS.paneLight.intensity = o.sun ?? 260; DS.up.l.intensity = 6; DS.moon.intensity = 0; hemi.intensity = o.hemi ?? 2.6; hemi.color.set(0xFFF0DA); hemi.groundColor.set(0x8A6E50); s.background.set(0xC9B79A); s.fog.color.set(0xC9B79A); s.fog.density = 0.004;
  SLOT.lift(o.lift ?? 0); SLOT.eyes(o.eyes ?? 0, o.lookX ?? 0); into(DS, fill, fill2); fill.position.set(...(o.fill ?? [0.5, 1.7, 0.6])); fill.intensity = o.fi ?? 8; fill2.position.set(...(o.fill2 ?? [-0.3, 1.5, 2.4])); fill2.intensity = o.fi2 ?? 5; }

// ===================================================================================== the upstairs window from outside (the picture the twist rests on): now by day, by night, and long ago
export const WIN = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x6E7FA0); const hemi = new THREE.HemisphereLight(0xFFF3DC, 0x6A6A70, 2.0); s.add(hemi);
  const wallM = soft(0x6E7C9C, { roughness: 0.95 }), trim = soft(0xE9E2D2, { roughness: 0.8 }); wall(s, 'x', 0, -3, 3, 4.2, wallM, [{ a0: -0.62, a1: 0.62, y0: 0.95, y1: 2.45 }], 0.16);
  for (let y = 0.2; y < 4.2; y += 0.3) for (const sg of [-1, 1]) if (y < 0.9 || y > 2.5) box(6, 0.018, 0.02, soft(0x55627E), { p: [0, y, 0.085], to: s, cast: false }); else box(2.3, 0.018, 0.02, soft(0x55627E), { p: [sg * 1.9, y, 0.085], to: s, cast: false });
  box(1.5, 0.1, 0.12, trim, { p: [0, 2.5, 0.1], to: s }); box(1.6, 0.11, 0.2, trim, { p: [0, 0.9, 0.12], to: s }); for (const sg of [-1, 1]) box(0.12, 1.5, 0.12, trim, { p: [sg * 0.68, 1.7, 0.1], to: s });
  // old pencil height marks on the left trim (the plant of line 8)
  const marks = canvasTex(64, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(70,60,50,0.85)'; g.lineWidth = 6; g.lineCap = 'round'; for (const [y, l] of [[440, 34], [370, 40], [300, 30], [240, 38], [180, 32], [130, 40]]) { g.beginPath(); g.moveTo(10, y); g.lineTo(10 + l, y + 2); g.stroke(); } });
  plane(0.11, 0.9, decal(marks), { p: [-0.68, 1.6, 0.162], to: s });
  // the room behind: wallpaper, a warm lamp
  const room = soft(0x4A5E9A, { roughness: 1 }); box(3, 3.2, 0.1, texMat(paperTex([2, 1], [70, 92, 150], 5)), { p: [0, 1.6, -1.9], to: s }); for (const sg of [-1, 1]) box(0.1, 3.2, 2, room, { p: [sg * 1.4, 1.6, -0.95], to: s }); box(3, 0.1, 2, soft(0x2A2F4A), { p: [0, 3.0, -0.95], to: s });
  for (const sg of [-1, 1]) rbox(0.2, 1.5, 0.05, soft(0xC8566A, { roughness: 1 }), { p: [sg * 0.58, 1.7, -0.12], to: s, rad: 0.02 });
  const lamp = new THREE.PointLight(0xFFB45A, 0, 6, 1.4); lamp.position.set(0.5, 2.0, -1.2); s.add(lamp); const front = new THREE.PointLight(0xFFE8C8, 0, 5, 1.4); front.position.set(0.3, 1.9, 0.9); s.add(front);
  const sun = new THREE.DirectionalLight(0xFFE8C0, 0); sun.position.set(-3, 6, 5); s.add(sun); const lampGlow = glow(0xFFB45A, 2.4, { p: [0, 1.7, -0.6], a: 0, to: s });
  return { scene: s, hemi, wallM, lamp, front, sun, lampGlow, Y: 0, SILL: 0.95 }; })();
export function win(mode) { const s = WIN; if (mode === 'night') { look.vig = 1; s.scene.background.set(0x0C1434); s.hemi.intensity = 0.9; s.hemi.color.set(0x5A72C8); s.wallM.color.set(0x55648C); s.lamp.intensity = 26; s.front.intensity = 7; s.front.color.set(0xFFC890); s.sun.intensity = 0; s.lampGlow.material.opacity = 0.45; }
  else { look.vig = 0; s.scene.background.set(0xBFDDF4); s.hemi.intensity = 2.4; s.hemi.color.set(0xFFF3DC); s.wallM.color.set(0x6A7898); s.lamp.intensity = 10; s.front.intensity = 9; s.front.color.set(0xFFF0DC); s.sun.intensity = 2.2; s.lampGlow.material.opacity = 0.12; } }

// ===================================================================================== the post office steps (new): the stage of the town's Saturdays
const ruleTex = canvasTex(900, 660, (g, w, h) => { g.fillStyle = '#F4EAD0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2F4E7A'; g.lineWidth = 22; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = '#1E2A44'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 82px "Inter"'; g.fillText('TOWN RULE', w / 2, 112);
  g.fillStyle = '#B8322E'; g.fillRect(w / 2 - 260, 168, 520, 8); g.fillStyle = '#1E2A44'; g.font = '800 96px "Inter"'; g.fillText('LETTERS WITH', w / 2, 262); g.fillStyle = '#B8322E'; g.font = '800 124px "Inter"'; g.fillText('NO STAMP', w / 2, 384); g.fillStyle = '#1E2A44'; g.font = '800 96px "Inter"'; g.fillText('WILL BE', w / 2, 498); g.fillText('READ ALOUD', w / 2, 594); });
const poTex = canvasTex(1024, 200, (g, w, h) => { g.fillStyle = '#2F4E7A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D9B45A'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#F4EAD0'; g.font = '800 120px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POST OFFICE', w / 2, h / 2 + 6); });
const stampsTex = canvasTex(512, 150, (g, w, h) => { g.fillStyle = '#F4EAD0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2F4E7A'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#1E2A44'; g.font = '800 96px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STAMPS', w / 2, h / 2 + 6); });
const soldTex = canvasTex(640, 300, (g, w, h) => { g.fillStyle = '#B8322E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F4EAD0'; g.lineWidth = 14; g.strokeRect(18, 18, w - 36, h - 36); g.fillStyle = '#F4EAD0'; g.font = '800 150px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLD', w / 2, 100); g.fillText('OUT', w / 2, 220); });
const sheetTex = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#F4EBDD'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#B8322E'; g.fillRect(14 + i * 124, 14 + j * 122, 110, 108); g.strokeStyle = '#F4EBDD'; g.lineWidth = 6; g.beginPath(); g.arc(69 + i * 124, 68 + j * 122, 26, 0, 7); g.stroke(); } });
export const PO = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0xBFDDF4); s.fog = new THREE.FogExp2(0xCFE4F4, 0.012); const hemi = new THREE.HemisphereLight(0xFFF6E6, 0xA89878, 1.6); s.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFE8C0, 2.0); sun.position.set(-5, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -4; sc.near = 0.5; sc.far = 40; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; s.add(sun); sun.target.position.set(0, 0.5, 0.5); s.add(sun.target);
  const back = new THREE.DirectionalLight(0xDCEBFF, 1.1); back.position.set(3, 6, -8); s.add(back);
  plane(80, 60, soft(0xD9CDB0, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [0, 0, 8], to: s }); plane(80, 5, soft(0xB9AE96, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 9.2], to: s });
  // the building: a warm front with a blue door, the counter window on the left, the rule on the right
  const wm = soft(0xEBD9B4, { roughness: 0.95 }); wall(s, 'x', -2.0, -7, 7, 6.2, wm, [{ a0: -2.35, a1: -1.25, y0: 1.72, y1: 2.72 }], 0.2);
  box(14, 0.5, 0.26, soft(0xB48A5E), { p: [0, 0.25, -1.9], to: s }); box(14.4, 0.3, 0.7, soft(0x8A4E3A), { p: [0, 6.3, -1.8], to: s });
  rbox(1.7, 2.5, 0.08, soft(0x2F4E7A, { roughness: 0.7 }), { p: [0, 0.75 + 1.25, -1.88], to: s, rad: 0.03 }); for (const sg of [-1, 1]) { rbox(0.6, 0.9, 0.03, soft(0x25406A), { p: [sg * 0.4, 0.75 + 1.75, -1.83], to: s, rad: 0.02 }); rbox(0.6, 0.9, 0.03, soft(0x25406A), { p: [sg * 0.4, 0.75 + 0.6, -1.83], to: s, rad: 0.02 }); sph(0.04, brassM, { p: [sg * 0.08, 0.75 + 1.15, -1.8], to: s }); }
  box(1.94, 2.62, 0.06, soft(0xF4EAD0), { p: [0, 0.75 + 1.31, -1.9], to: s, cast: false });
  plane(3.0, 0.58, texMat(poTex, { roughness: 0.8 }), { p: [0, 4.05, -1.885], to: s }); box(3.1, 0.68, 0.06, soft(0xD9B45A, { metalness: 0.4, roughness: 0.5 }), { p: [0, 4.05, -1.92], to: s });
  const rule = grp({ p: [1.9, 2.42, -1.86], to: s }); box(1.56, 1.16, 0.05, soft(0x25406A), { to: rule }); plane(1.48, 1.08, texMat(ruleTex, { roughness: 0.85 }), { p: [0, 0, 0.028], to: rule });
  // the counter window: a frame, a shelf, the word STAMPS above it, the dark room behind
  const cw = grp({ p: [-1.8, 2.22, -1.9], to: s }), tr = soft(0x25406A); box(1.26, 0.09, 0.3, tr, { p: [0, -0.52, 0.05], to: cw }); box(1.26, 0.08, 0.26, tr, { p: [0, 0.54, 0.02], to: cw }); for (const sg of [-1, 1]) box(0.08, 1.1, 0.26, tr, { p: [sg * 0.59, 0, 0.02], to: cw });
  plane(1.0, 0.3, texMat(stampsTex, { roughness: 0.85 }), { p: [0, 0.8, 0.13], to: cw }); box(3.2, 3.2, 0.1, soft(0x3A3248), { p: [-1.8, 2.2, -3.6], to: s }); box(0.1, 3.2, 1.8, soft(0x3A3248), { p: [-3.0, 2.2, -2.8], to: s }); box(0.1, 3.2, 1.8, soft(0x3A3248), { p: [-0.6, 2.2, -2.8], to: s });
  const inside = new THREE.PointLight(0xFFD9A8, 9, 5, 1.4); inside.position.set(-1.8, 2.6, -2.5); s.add(inside); box(2.4, 0.1, 1.7, soft(0x5A4A3A), { p: [-1.8, 0.7, -2.85], to: s });
  const sold = grp({ p: [-1.8, 2.76, -1.74], to: s }); const soldP = grp({ to: sold }); box(0.86, 0.42, 0.02, soft(0x8A2A26), { p: [0, -0.24, 0], to: soldP }); plane(0.84, 0.4, texMat(soldTex, { roughness: 0.8 }), { p: [0, -0.24, 0.011], to: soldP }); plane(0.84, 0.4, texMat(soldTex, { roughness: 0.8 }), { p: [0, -0.24, -0.011], r: [0, PI, 0], to: soldP });
  const sheet = plane(0.32, 0.24, texMat(sheetTex, { roughness: 0.9, side: THREE.DoubleSide }));
  // the landing and three steps
  const stone = soft(0xD4C8B0, { roughness: 0.95 }), stoneD = soft(0xBDB09A, { roughness: 0.95 }); box(4.8, 0.75, 1.5, stone, { p: [0, 0.375, -1.15], to: s }); box(4.8, 0.5, 0.36, stoneD, { p: [0, 0.25, -0.22], to: s }); box(4.8, 0.25, 0.36, stone, { p: [0, 0.125, 0.14], to: s });
  for (const sg of [-1, 1]) { rbox(0.22, 1.5, 0.22, soft(0xF4EAD0), { p: [sg * 2.52, 0.75, -0.5], to: s, rad: 0.03 }); sph(0.16, soft(0xF4EAD0), { p: [sg * 2.52, 1.6, -0.5], to: s }); }
  // the lectern on the landing
  const lec = grp({ p: [1.15, 0.75, -0.95], to: s }); rbox(0.1, 1.0, 0.1, soft(0x6B4A33), { p: [0, 0.5, 0], to: lec, rad: 0.02 }); rbox(0.5, 0.05, 0.38, soft(0x8A5E3C), { p: [0, 1.03, 0.02], r: [0.35, 0, 0], to: lec, rad: 0.015 }); rbox(0.36, 0.05, 0.3, soft(0x6B4A33), { p: [0, 0.025, 0], to: lec, rad: 0.015 });
  // the town behind the crowd (seen from the steps): bright houses, trees, a pale road
  const cols = [[0xE9C9A0, 0x9A4A3A], [0xC9DCC0, 0x4A5A6A], [0xF0D9B0, 0x7A4A3A], [0xD9C8E0, 0x4A4A5A], [0xE8D0A8, 0x8A4A3A]];
  cols.forEach(([wc, rc], i) => { const hh = houseOut({ wall: wc, trim: 0xFFF8EA, roof: rc, door: 0x6B4A33 }); hh.g.position.set(-14 + i * 7, 0, 17); hh.g.rotation.y = PI; hh.g.scale.setScalar(0.8); s.add(hh.g); hh.all(0.12, 0xFFE2B0); });
  for (const [x, z] of [[-9, 11.5], [-3.6, 12], [3.4, 11.6], [9, 12]]) { const tr2 = grp({ p: [x, 0, z], to: s }); cyl(0.12, 0.15, 1.2, soft(0x6B4A33), { p: [0, 0.6, 0], to: tr2 }, 8); sph(0.95, soft(0x6FA85A, { roughness: 1 }), { p: [0, 1.9, 0], s: [1, 1.1, 1], to: tr2 }); }
  // folding chairs for the town: two rows facing the steps
  const SEATS = []; const cc = [0x5E7A5A, 0x8A5E3C, 0x4A6A8A, 0xB8322E, 0xD9A23A]; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = -2.2 + i * 1.1 + (r ? 0.4 : 0), z = 1.9 + r * 1.15; const ch = chairG(cc[(i + r * 2) % 5]); ch.position.set(x, 0, z); ch.rotation.y = PI; s.add(ch); SEATS.push({ x, z, ch }); }
  // the little desk of the last lines: the sister's stamp counter on the landing
  const desk = grp({ p: [0, 0.75, -0.8], to: s }); rbox(1.25, 0.06, 0.6, soft(0x8A5E3C), { p: [0, 0.6, 0], to: desk, rad: 0.02 }); for (const [a2, b2] of [[-0.55, -0.24], [0.55, -0.24], [-0.55, 0.24], [0.55, 0.24]]) rbox(0.07, 0.6, 0.07, soft(0x6B4A33), { p: [a2, 0.3, b2], to: desk, rad: 0.015 }); desk.visible = false;
  return { scene: s, hemi, sun, rule, RULE: V(1.9, 2.42, -1.83), cw, CW: V(-1.8, 2.22, -1.9), sold: soldP, sheet, SEATS, LAND: 0.75, lec, inside, desk, DESK_Y: 0.75 + 0.632 }; })();
// the stage places (everybody cheats out toward the town, as on a stage)
export const POS = { pry: [0.45, 0.75, -1.0], kid: [-0.5, 0.75, -0.85], sis: [-1.15, 0.5, -0.3], mom: [-1.75, 0.25, 0.08], dad: [-2.05, 0.5, -0.32], bro: [-1.4, 0.75, -1.05], mabel: [-1.0, 0, 0.75] };
// seat the town: seats 0..9; the mayor sits front row centre (seat 2)
export function seatTown(t, o = {}) { const mood = o.mood ?? 'calm', bob = o.bob ?? 0; const who = [town[0], town[1], mayor, town[2], town[3], town[4], town[5], town[6], town[7], town[8]];
  who.forEach((f, i) => { const st = PO.SEATS[i]; into(PO, f); const ph = t * 5 + i * 1.7, up = bob * Math.max(0, Math.sin(ph)) * 0.05; const p = Object.assign({}, typeof mood === 'function' ? mood(f, i) : FX[mood], { head: [(o.lookX ?? 0) + 0.06 * Math.sin(i * 2.1), 0.12 + (o.lookY ?? 0), 0], armL: o.cheer ? { f: 2.6 + 0.3 * Math.sin(ph), o: 0.35, e: 0.3 } : { f: 0.5, o: 0.1, e: 1.2 }, armR: o.cheer ? { f: 2.6 + 0.3 * Math.cos(ph), o: 0.35, e: 0.3 } : { f: 0.5, o: 0.1, e: 1.2 } });
    sitOn(f, st.x, st.z, PI, p, 0.47 + up); }); return who; }
export const CHAIR = chairG(0x8A5E3C), CHAIR2 = chairG(0x8A5E3C);
export const everyone = [kid, kidN, bro, sis, mom, momN, dad, dadN, littleMom, pry, mayor, boy, mabel, ...town, LT, ltGold, fill, fill2, fill3, ENV, LT3, ...PILE, NOTE, CRAY, SCISSORS, TONGS, ...REDSTAMP, LUNCH, REPORT, PO.sheet, CHAIR, CHAIR2];
window.stageReady = true;
