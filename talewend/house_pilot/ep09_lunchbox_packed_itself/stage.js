// THE HOUSE THAT KEEPS THINGS, story 9: The Lunchbox That Packed Itself (Talewend, fiction). The stage: sets, cast, props and light states.
// The block cast (CONCEPT.md F14): person and dog come from ../kit_block/cast.js, everything else from ../kit/. kit and kit_block stay untouched:
// every new piece lives here. Staged for blocks (kit_block/README.md, "What the swap does NOT do"): faces toward the camera, wide close-ups,
// head props from f.headSize. New in this story: the old tin lunchbox (the returned object: a domed lid that snaps, two brass latches, a crayon
// mustache from line 6, the lunch, the hot soup), the two notes (his mother's "For my boy" in ink, the sister's in crayon), the school gate by day
// (an iron fence, brick posts, the schoolyard, the school, Mr. Crumb's tasting table and bench), Mr. Crumb with his napkin and his giant fork,
// Dad's bag and shoes, the narrator's backpack and the brother's bike helmet (stories 3, 4, 7, 8), the kitchen by day and by lamp light,
// Dad at ten and his mother (sepia).
// Fiction: no real person, place, name, number, year or address on any prop. No law pole, sign, bulletin or chorus (Crowdstoon's).
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar } from '../kit_block/cast.js';
import { kitchen, houseOut, plankTex, paperTex } from '../kit/sets.js';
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
export const look = { vig: 1 };
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const plane = (w, h, mat, o = {}) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false }, o));
const decal = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, o));
function crayon(g, pts, col, wd = 9, seed = 1) { const r = rnd(seed); g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * 4, jy = y + (r() - 0.5) * 4; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); g.stroke(); }


// ===================================================================================== THE LUNCHBOX (the hero). Origin at the middle of its base; +z is its front (the latches).
// An old tin lunch pail: a teal body with a cream band and two small dents, a domed lid hinged at the back, a black wire handle on the lid, two brass
// latches on the front (they read as two eyes once the sister draws a crayon mustache under them, line 6). Inside: a sandwich, an apple and the folded note,
// or hot soup in a bowl (line 5), or the lunch we packed (a squashed sandwich and the crayon note, lines 14 to 16). rim(k): the gold rim of returned things.
const LW = 0.26, LH = 0.13, LD = 0.15;
const tinTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2E7D86'; g.fillRect(0, 0, w, h); g.fillStyle = '#F1E6CC'; g.fillRect(0, h * 0.62, w, h * 0.13); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, h * 0.08, w, h * 0.06);
  const r = rnd(12); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '20,40,44' : '220,240,240'},${r() * 0.1})`; g.fillRect(r() * w, r() * h, 3, 2); } g.fillStyle = 'rgba(150,90,40,0.35)'; for (const [x, y] of [[40, 30], [200, 90], [120, 104]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
const tinM = new THREE.MeshStandardMaterial({ map: tinTex, roughness: 0.38, metalness: 0.35 }), lidM = soft(0x2A727A, { roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide }), brass = soft(0xD9A84A, { roughness: 0.25, metalness: 0.85 }), wire = soft(0x1E1E22, { roughness: 0.4, metalness: 0.6 }), insideM = soft(0xC9CED2, { roughness: 0.45, metalness: 0.5 });
const stacheTex = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#3A2414'; g.strokeStyle = '#3A2414'; g.lineCap = 'round'; g.lineWidth = 14;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, 52); g.bezierCurveTo(w / 2 + s * 30, 32, w / 2 + s * 62, 40, w / 2 + s * 84, 66); g.bezierCurveTo(w / 2 + s * 96, 80, w / 2 + s * 110, 70, w / 2 + s * 112, 54); g.stroke(); }
  crayon(g, [[w / 2 - 40, 60], [w / 2, 48], [w / 2 + 40, 60]], '#3A2414', 12, 4); });
const breadM = soft(0xE9C98E, { roughness: 0.95 }), crustM = soft(0xB07A3E, { roughness: 0.95 }), fillM = soft(0xC8423A, { roughness: 0.8 }), lettuceM = soft(0x6EA04A, { roughness: 0.9 }), appleM = soft(0xC8322E, { roughness: 0.4 }), paperM = soft(0xF4EBD8, { roughness: 0.9 });
function sandwich(to, squash = 0) { const g = grp({ to }); for (const y of [0, 0.034]) { rbox(0.11, 0.016, 0.1, breadM, { p: [0, y + 0.008, 0], to: g, rad: 0.006 }); rbox(0.114, 0.012, 0.104, crustM, { p: [0, y + 0.004, 0], to: g, rad: 0.005 }); }
  rbox(0.112, 0.008, 0.1, lettuceM, { p: [0.004, 0.02, 0.003], r: [0, 0.1, 0], to: g, rad: 0.003 }); rbox(0.1, 0.01, 0.094, fillM, { p: [-0.002, 0.028, 0], to: g, rad: 0.003 }); if (squash) { g.scale.set(1.08, 0.55, 1.05); g.rotation.set(0.12, 0.35, 0.08); } return g; }
function apple(to) { const g = grp({ to }); sph(0.035, appleM, { p: [0, 0.035, 0], s: [1, 0.92, 1], to: g }, 16); cyl(0.003, 0.003, 0.02, soft(0x5A3A24), { p: [0, 0.073, 0], r: [0, 0, 0.3], to: g }, 6); return g; }
const soupM = soft(0xD9822E, { roughness: 0.3, emissive: 0x5A2408, emissiveIntensity: 0.2 });
export function makeLunchbox() {
  const g = grp(), body = grp({ to: g });
  const wt = 0.01; rbox(LW, wt, LD, tinM, { p: [0, wt / 2, 0], to: body, rad: 0.004 }); for (const z of [-1, 1]) rbox(LW, LH, wt, tinM, { p: [0, LH / 2, z * (LD - wt) / 2], to: body, rad: 0.004 }); for (const x of [-1, 1]) rbox(wt, LH, LD, tinM, { p: [x * (LW - wt) / 2, LH / 2, 0], to: body, rad: 0.004 });
  box(LW - 2 * wt, 0.002, LD - 2 * wt, insideM, { p: [0, wt + 0.001, 0], to: body, cast: false });
  const lid = grp({ p: [0, LH, -LD / 2], to: body }); const dome = mesh(new THREE.CylinderGeometry(LD / 2, LD / 2, LW, 24, 1, false, 0, Math.PI), lidM, { p: [0, 0, LD / 2], r: [0, 0, Math.PI / 2], s: [0.72, 1, 1], to: lid });
  const handle = mesh(new THREE.TorusGeometry(0.055, 0.006, 8, 20, Math.PI), wire, { p: [0, LD / 2 * 0.72, LD / 2], to: lid }); for (const s of [-1, 1]) cyl(0.012, 0.012, 0.012, wire, { p: [s * 0.055, LD / 2 * 0.72 - 0.004, LD / 2], to: lid }, 8);
  const latches = [-1, 1].map((s) => { const l = grp({ p: [s * 0.065, LH * 0.82, LD / 2 + 0.004], to: body }); rbox(0.03, 0.036, 0.01, brass, { to: l, rad: 0.004 }); rbox(0.014, 0.014, 0.012, soft(0x1E1A16), { p: [0, 0.002, 0.004], to: l, rad: 0.003 }); return l; });
  const stache = mesh(new THREE.PlaneGeometry(0.17, 0.085), new THREE.MeshStandardMaterial({ map: stacheTex, transparent: true, opacity: 0, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), { p: [0, LH * 0.48, LD / 2 + 0.002], to: body, cast: false });
  // the gold rim: a slightly larger gold shell behind and a halo
  const rimM = new THREE.MeshBasicMaterial({ color: 0xFFC23C, transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false });
  rbox(LW + 0.02, LH + LD * 0.4 + 0.02, LD + 0.02, rimM, { p: [0, (LH + LD * 0.36) / 2, 0], to: body, rad: 0.03, cast: false, recv: false }); const halo = glow(0xFFC23C, 0.75, { a: 0, to: body, p: [0, 0.1, 0] });
  // the contents (inside, sitting on the floor of the box)
  const lunch = grp({ to: body }); const sw0 = sandwich(lunch); sw0.position.set(-0.05, 0.012, 0); sw0.rotation.y = 0.15; const ap = apple(lunch); ap.position.set(0.07, 0.012, 0.01);
  const fold = grp({ p: [0.02, LH * 0.62, -0.04], r: [-0.55, 0.2, 0], to: lunch }); rbox(0.09, 0.004, 0.06, paperM, { p: [0, 0, 0], to: fold, rad: 0.002 });
  const soup = grp({ to: body }); lathe([[0.0, 0.0], [0.05, 0.0], [0.06, 0.05], [0.062, 0.056], [0.0, 0.056]], soft(0xEFE6D6, { roughness: 0.3 }), { p: [0, 0.075, 0], to: soup }, 24); cyl(0.058, 0.058, 0.004, soupM, { p: [0, 0.127, 0], to: soup }, 24);
  const steam = [0, 1, 2, 3].map((i) => glow(0xFFFFFF, 0.08, { a: 0, to: soup, p: [0, 0.1, 0] }));
  const kids = grp({ to: body }); const sw1 = sandwich(kids, 1); sw1.position.set(-0.03, 0.012, 0.0); const cnote = grp({ p: [0.06, 0.02, 0.0], r: [-0.25, -0.3, 0.1], to: kids });
  const L = { g, body, lid, handle, latches, stache, lunch, soup, kids, cnote, fold,
    open(k) { lid.rotation.x = -1.95 * k; return L; },
    rim(k) { rimM.opacity = 0.8 * k; halo.material.opacity = 0.32 * k; return L; },
    stached(k) { stache.material.opacity = k; return L; },
    fill(which) { lunch.visible = which === 'lunch'; soup.visible = which === 'soup'; kids.visible = which === 'kids'; fold.visible = which === 'lunch'; return L; },
    steam(t, k = 1) { steam.forEach((s, i) => { const v = (t * 0.6 + i / 4) % 1; s.position.set(0.02 * Math.sin(t * 3 + i * 2), 0.16 + v * 0.26, 0.01 * Math.cos(t * 2 + i)); s.scale.setScalar(0.09 + v * 0.18); s.material.opacity = k * 0.85 * Math.sin(Math.PI * v); }); return L; },
    s(k) { g.scale.setScalar(k); return L; },
    at(p, ry = 0, tilt = 0, roll = 0) { g.position.copy(p); g.rotation.set(tilt, ry, roll); return L; } };
  return L.open(0).rim(0).stached(0).fill('lunch');
}
export const BOX = makeLunchbox();
export const BOX2 = makeLunchbox();                // the second lunch we pack (line 14) and Mr. Crumb's (lines 15, 16): the same tin, a newer red paint
{ const red = new THREE.MeshStandardMaterial({ color: 0xB8452E, roughness: 0.4, metalness: 0.3 }), redL = soft(0xA03A26, { roughness: 0.35, metalness: 0.35, side: THREE.DoubleSide }); BOX2.body.children.forEach((c) => { if (c.material === tinM) c.material = red; }); BOX2.lid.children.forEach((c) => { if (c.material === lidM) c.material = redL; }); } BOX2.fill('kids');
// the four plain lunchboxes Dad packs every morning (line 8)
export const BOXES = [0x3E78B8, 0x7A4AA8, 0xE0A020, 0x4E9A5A].map((c) => { const g = grp(); rbox(0.2, 0.09, 0.13, soft(c, { roughness: 0.5 }), { p: [0, 0.045, 0], to: g, rad: 0.015 }); rbox(0.205, 0.02, 0.135, soft(new THREE.Color(c).multiplyScalar(0.75).getHex(), { roughness: 0.5 }), { p: [0, 0.095, 0], to: g, rad: 0.008 }); return g; });
// a loose sandwich, a crust and bread slices (Dad's packing, his crust, the slices that hop into the box)
export const SAND = sandwich(null); export const CRUST = (() => { const g = grp(); rbox(0.11, 0.016, 0.018, crustM, { to: g, rad: 0.006 }); return g; })();
export const SLICES = [0, 1].map(() => { const g = grp(); rbox(0.11, 0.016, 0.1, breadM, { to: g, rad: 0.006 }); rbox(0.114, 0.012, 0.104, crustM, { p: [0, -0.004, 0], to: g, rad: 0.005 }); return g; });
export const APPLE = apple(null);

// ===================================================================================== THE NOTES. A folded card that opens (k 0 folded, 1 flat). Origin at the fold.
// MOMNOTE: his mother's note, blue ink, a grown-up hand: For my boy. KIDNOTE: the sister's, purple crayon capitals FOR MY BOY and a drawing of Dad with his beard and a heart.
const momNoteTex = canvasTex(512, 340, (g, w, h) => { g.fillStyle = '#F4EBD8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,150,200,0.35)'; g.lineWidth = 2; for (let y = 90; y < h; y += 56) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 24, y); g.stroke(); }
  g.fillStyle = '#1E3A8A'; g.font = 'italic 700 92px "Crimson Text"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('For my boy', w / 2, h * 0.47); g.strokeStyle = '#1E3A8A'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.62, h * 0.72); g.bezierCurveTo(w * 0.7, h * 0.66, w * 0.76, h * 0.8, w * 0.84, h * 0.7); g.stroke();
  g.fillStyle = 'rgba(150,110,60,0.12)'; g.fillRect(0, 0, w, h); });
const kidNoteTex = canvasTex(512, 340, (g, w, h) => { g.fillStyle = '#FBF6EA'; g.fillRect(0, 0, w, h); const P1 = '#7A3AA8';
  g.fillStyle = P1; g.font = '800 70px "Inter"'; g.textAlign = 'left'; g.textBaseline = 'middle'; const r = rnd(4); ['FOR', 'MY', 'BOY'].forEach((s, i) => { g.save(); g.translate(30 + i * 8, 70 + i * 92); g.rotate((r() - 0.5) * 0.12); g.fillText(s, 0, 0); g.restore(); });
  // Dad: a block head, a brown beard, a big smile; a red heart
  g.lineWidth = 8; g.strokeStyle = '#3A2A1E'; g.strokeRect(330, 70, 120, 120); g.fillStyle = '#5A3A24'; g.beginPath(); g.moveTo(330, 150); g.lineTo(450, 150); g.lineTo(430, 215); g.lineTo(350, 215); g.closePath(); g.fill();
  g.fillStyle = '#1E1A2A'; for (const x of [365, 415]) { g.beginPath(); g.arc(x, 112, 9, 0, 7); g.fill(); } crayon(g, [[360, 140], [390, 152], [420, 140]], '#F4EBDD', 7, 2);
  crayon(g, [[370, 215], [370, 300]], '#2E4A8A', 10, 5); crayon(g, [[410, 215], [410, 300]], '#2E4A8A', 10, 6);
  g.fillStyle = '#D8323A'; g.beginPath(); g.moveTo(270, 270); g.bezierCurveTo(240, 240, 240, 205, 270, 215); g.bezierCurveTo(300, 205, 300, 240, 270, 270); g.fill(); });
function makeNote(tex, w = 0.15, h = 0.1) { const g = grp(), m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide });
  const half = (u0) => { const geo = new THREE.PlaneGeometry(w, h / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, u0 + uv.getY(i) * 0.5); return geo; };
  const top = grp({ to: g }); mesh(half(0.5), m, { p: [0, h / 4, 0], to: top, cast: false }); const bot = grp({ to: g }); mesh(half(0), m, { p: [0, -h / 4, 0], to: bot, cast: false });
  const N = { g, top, bot, open(k) { top.rotation.x = -(1 - k) * 2.9; return N; }, s(k) { g.scale.setScalar(k); return N; } }; return N.open(1); }
export const MOMNOTE = makeNote(momNoteTex), KIDNOTE = makeNote(kidNoteTex), KIDNOTE2 = makeNote(kidNoteTex);

// ===================================================================================== the cast (block figures)
export const kid = person(CAST.kid), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), dad = person(CAST.dad);
// the narrator's school backpack and the brother's bike helmet (stories 3, 4, 7, 8), built on his block head from f.headSize
export const PACK = (() => { const g = grp(), m = soft(0x3E78B8, { roughness: 0.7 }), d = soft(0x2A4E7A); const tl = kid.torsoLen, sw = kid.def.sw ?? 0.24;
  rbox(sw * 1.05, tl * 0.62, 0.14, m, { p: [0, tl * 0.5, -sw * 0.62], to: g, rad: 0.04 }); rbox(sw * 0.8, tl * 0.24, 0.05, d, { p: [0, tl * 0.38, -sw * 0.62 - 0.08], to: g, rad: 0.02 });
  for (const s of [-1, 1]) rbox(0.035, tl * 0.7, 0.02, d, { p: [s * sw * 0.32, tl * 0.55, sw * 0.5], to: g, rad: 0.008, cast: false }); kid.body.add(g); return g; })();
export const HELMET = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hs = bro.headSize; const w = hs.w * 1.12, dd = hs.d * 1.2, top = hs.y + hs.h / 2;
  rbox(w, hs.h * 0.62, dd, m, { p: [0, top + hs.h * 0.01, -hs.d * 0.01], to: g, rad: hs.h * 0.2 }); for (const x of [-0.27, 0, 0.27]) rbox(w * 0.13, hs.h * 0.05, dd * 0.56, d, { p: [x * w, top + hs.h * 0.31, -hs.d * 0.04], to: g, rad: hs.h * 0.02, cast: false });
  rbox(w * 0.9, hs.h * 0.07, hs.d * 0.26, d, { p: [0, top - hs.h * 0.27, hs.d * 0.66], r: [0.25, 0, 0], to: g, rad: hs.h * 0.025 }); for (const s of [-1, 1]) rbox(hs.w * 0.03, hs.h * 0.62, hs.d * 0.1, d, { p: [s * hs.w * 0.515, hs.y - hs.h * 0.2, hs.d * 0.12], to: g, rad: hs.w * 0.01, cast: false });
  bro.head.add(g); return g; })();
// Mr. Crumb (invented), the town's lunch taster: a big man in a white coat with a red bow tie and a napkin tucked under his chin, grey hair, rosy cheeks
export const crumb = person({ h: 1.8, hr: 0.15, skin: 0xE8B898, hair: 0xB8B4AC, brow: 0x8A867E, style: 'short', top: 0xF2EFE8, bottom: 0x3A3A48, feet: 0x1C1C22, collar: 0xFFFFFF, buttons: 0xC9CED6, cuff: true, sw: 0.31, cheek: true, torsoK: 0.5 });
{ const tl = crumb.torsoLen, sw = crumb.def.sw; rbox(sw * 2.2, tl * 0.72, sw * 1.5, soft(0xF2EFE8, { roughness: 0.8 }), { p: [0, tl * 0.42, 0.03], to: crumb.body, rad: 0.08 });          // the round belly under the coat
  const bt = grp({ p: [0, tl * 0.93, sw * 0.62], to: crumb.body }); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(0.045, 0.08, 4), soft(0xC8322E, { roughness: 0.6 }), { p: [s * 0.04, 0, 0], r: [0, 0, s * Math.PI / 2], to: bt }); rbox(0.03, 0.03, 0.03, soft(0xA82A26), { to: bt, rad: 0.008 });
  const nap = new THREE.Shape(); nap.moveTo(-0.13, 0); nap.lineTo(0.13, 0); nap.lineTo(0, -0.24); nap.closePath(); mesh(new THREE.ShapeGeometry(nap), soft(0xFFFFFF, { roughness: 0.9, side: THREE.DoubleSide }), { p: [0, tl * 0.9, sw * 0.95], r: [-0.12, 0, 0], to: crumb.body, cast: false }); }
// his giant fork (silver, half a metre long). Origin at the end of the handle, the tines toward +y
export const FORK = (() => { const g = grp(), m = soft(0xDDE2EA, { roughness: 0.18, metalness: 0.9 }); rbox(0.03, 0.3, 0.014, m, { p: [0, 0.15, 0], to: g, rad: 0.006 }); rbox(0.09, 0.05, 0.014, m, { p: [0, 0.32, 0], to: g, rad: 0.008 });
  for (let i = 0; i < 4; i++) rbox(0.013, 0.13, 0.012, m, { p: [-0.033 + i * 0.022, 0.41, 0], to: g, rad: 0.005 }); return g; })();
// the classmate whose lunch Mr. Crumb tastes in line 1
export const pal = person(CAST.classmate);
// Dad at ten and his mother (the sepia memory): a blue jumper and a cap of brown hair; his mother in a green cardigan
export const dadKid = person({ h: 1.34, hr: 0.138, skin: 0xCB926C, hair: 0x33241B, style: 'short', top: 0x3E78B8, bottom: 0x4A3B30, feet: 0x5B4A3F, hem: true, collar: true, cuff: true });
export const granny = person({ h: 1.64, hr: 0.14, skin: 0xCB926C, hair: 0x7A4A2E, style: 'bob', top: 0x5E8A5A, bottom: 0x5A4A40, feet: 0x3A2E26, collar: 0xEFE6D4, buttons: 0xEFE6D4, cuff: true, skirt: 0.55, skirtColor: 0x5A4A40, tights: 0x6A5A50 });
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
// Dad's bag (a brown satchel with a flap that lifts) and Dad's shoes; the sister's purple crayon
export const BAG = (() => { const g = grp(), m = soft(0x7A4A2A, { roughness: 0.7 }), d = soft(0x5A341C); rbox(0.38, 0.28, 0.12, m, { p: [0, 0.14, 0], to: g, rad: 0.03 });
  const flap = grp({ p: [0, 0.28, -0.06], to: g }); rbox(0.39, 0.02, 0.15, d, { p: [0, 0, 0.075], to: flap, rad: 0.008 }); rbox(0.39, 0.12, 0.02, d, { p: [0, -0.06, 0.15], to: flap, rad: 0.008 }); rbox(0.04, 0.03, 0.01, soft(0xD9A84A, { metalness: 0.8, roughness: 0.3 }), { p: [0, -0.1, 0.162], to: flap, rad: 0.004 });
  return { g, flap }; })();
export const SHOES = (() => { const g = grp(), m = soft(0x5B3A26, { roughness: 0.5 }); for (const s of [-1, 1]) { rbox(0.11, 0.08, 0.28, m, { p: [s * 0.08, 0.04, 0], to: g, rad: 0.03 }); rbox(0.1, 0.012, 0.27, soft(0x2A1E16), { p: [s * 0.08, 0.006, 0], to: g, rad: 0.004 }); } return g; })();
export const CRAYON = (() => { const g = grp(); cyl(0.008, 0.008, 0.09, soft(0x7A4AA8, { roughness: 0.6 }), { p: [0, 0.045, 0], to: g }, 10); mesh(new THREE.ConeGeometry(0.008, 0.02, 10), soft(0x7A4AA8), { p: [0, 0.1, 0], to: g }); return g; })();
// faces (shorthand)
export const FX = {
  calm: { lid: 0.12, smile: 0.1 }, wide: { wide: 1, brow: 1.4, gape: 0.35, round: 0.7 }, gasp: { wide: 1, brow: 2.0, gape: 0.75, round: 0.5 }, grin: { smile: 0.9, gape: 0.4, brow: 0.5 }, laugh: { joy: 1, smile: 1, gape: 0.8, brow: 0.6 },
  smug: { lid: 0.45, smile: 0.55, brow: -0.2, browIn: -0.5 }, stern: { lid: 0.35, squint: 0.4, brow: -0.3, browIn: -0.9, smile: -0.5 }, worry: { wide: 0.5, brow: 1.0, browIn: 0.9, smile: -0.4 },
  soft: { lid: 0.2, smile: 0.5, brow: 0.3, browIn: 0.3 }, sob: { lid: 0.55, browIn: 1.3, brow: 1.1, smile: -0.8, gape: 0.4, round: 0.3, tear: 1 }, teary: { lid: 0.25, smile: 0.45, brow: 0.8, browIn: 0.9, tear: 1 },
  beam: { smile: 1, gape: 0.45, lid: 0.15, brow: 0.7 }, sad: { lid: 0.3, browIn: 1.1, brow: 0.9, smile: -0.5 }, scared: { wide: 1, brow: 1.8, browIn: 0.6, gape: 0.4, round: 0.3, smile: -0.3 },
  listen: { wide: 0.7, brow: 1.1, lid: 0.05, gape: 0.15, round: 0.8 }, caught: { wide: 0.8, brow: 1.6, browIn: 0.5, smile: 0.35, gape: 0.2 }, strain: { lid: 0.4, squint: 0.6, browIn: 1.2, brow: 0.4, smile: -0.3, gape: 0.3 },
  shifty: { lid: 0.35, smile: 0.35, brow: 0.6, browIn: -0.3 }, blush: { lid: 0.3, smile: 0.6, brow: 0.9, browIn: 0.4 }, glum: { lid: 0.5, brow: 0.2, browIn: 0.6, smile: -0.6 },
};
export const fx = (name, more = {}) => Object.assign({}, FX[name], more);
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
export const inHand = (f, which, obj, dir = V(0, 1, 0), off = V(0, 0, 0)) => { f.root.updateMatrixWorld(true); const hp = f.handPos(which).add(off); (f.root.parent).add(obj.g ?? obj); (obj.g ?? obj).position.copy(hp); (obj.g ?? obj).quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); return hp; };
// CURK.v: the progress of the current shot for the shots in PUSH (set by film.js): a slow push-in so a held close-up never freezes
export const CURK = { v: 0 }, PUSH = new Set(['L03a', 'L04b', 'L06a', 'L08b', 'L10c', 'L12b', 'L13a', 'L14b', 'L15b']);

// ===================================================================================== THE SCHOOL GATE by day: the sidewalk, an iron fence with a gate between two brick posts, the schoolyard, the school, trees
// x runs along the sidewalk; the fence stands at z -1.25 with the gate gap at x -0.65 .. 0.65 (the gate leaf swung open into the yard); the yard lies behind (z < -1.25).
// Mr. Crumb's tasting table (a white cloth) stands in the gate itself at x 0, z -1.6, every lunch passes it; his bench at x 2.7, z -3.0. Dad waits on the sidewalk.
const leafTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3E7A3A'; g.fillRect(0, 0, w, h); const r = rnd(31); for (let i = 0; i < 900; i++) { const c = ['#2E6A30', '#4E8E44', '#5EA04E', '#2A5A2A', '#6EB05A'][Math.floor(r() * 5)]; g.fillStyle = c; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); } }, { repeat: [3, 1] });
const leafM = texMat(leafTex, { roughness: 1 }), leafM2 = texMat(leafTex, { roughness: 1, color: 0xD8F0C8 });
const sky = canvasTex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7EB6EE'); gr.addColorStop(0.6, '#BFDCF6'); gr.addColorStop(1, '#F4EEDC'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const paveTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#C9C2B4'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '90,80,70' : '255,250,240'},${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(110,100,88,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, { repeat: [40, 2] });
const yardTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#B9B2A6'; g.fillRect(0, 0, w, h); const r = rnd(18); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '90,80,70' : '255,250,240'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [14, 6] });
const roadTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5A5C62'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '30,30,34' : '200,200,205'},${r() * 0.12})`; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [12, 12] });
const grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7EA858'; g.fillRect(0, 0, w, h); const r = rnd(10); for (let i = 0; i < 2500; i++) { g.fillStyle = ['#6E9A4A', '#8EB868', '#5E8A40', '#9AC470'][Math.floor(r() * 4)]; g.fillRect(r() * w, r() * h, 2, 5); } }, { repeat: [30, 30] });
const brickTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#E4D8C4'; g.fillRect(0, 0, w, h); const r = rnd(14); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = ['#A8503A', '#B85E44', '#9A4632'][Math.floor(r() * 3)]; g.fillRect(x + 1, y + 1, 30, 14); } }, { repeat: [1, 3] });
function tree(to, p, s = 1, seed = 3) { const g = grp({ p, to }), r = rnd(seed); cyl(0.12, 0.18, 2.2, soft(0x6A4A34), { p: [0, 1.1, 0], to: g }, 10); for (let i = 0; i < 7; i++) sph(0.8 + r() * 0.35, i % 2 ? leafM : leafM2, { p: [(r() - 0.5) * 1.3, 2.5 + r() * 1.1, (r() - 0.5) * 1.1], to: g }, 12); g.scale.setScalar(s); return g; }
const dayWins = (Hh) => Hh.wins.forEach((q) => { q.m.color.set(0x9EC2E6); q.gl.material.opacity = 0; });
export const SC = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xCFE4F6); s.fog = new THREE.FogExp2(0xDCE8F2, 0.012);
  const hemi = new THREE.HemisphereLight(0xF4EEE0, 0x7A7050, 2.3); s.add(hemi);
  plane(260, 90, new THREE.MeshBasicMaterial({ map: sky, fog: false }), { p: [0, 30, -70], to: s, recv: false });
  plane(160, 120, texMat(grassTex), { r: [-PI / 2, 0, 0], p: [0, 0, -20], to: s });
  plane(80, 2.3, texMat(paveTex, { roughness: 0.95 }), { r: [-PI / 2, 0, 0], p: [0, 0.012, 0.3], to: s });                      // the sidewalk, z -0.85 .. 1.45
  rbox(80, 0.1, 0.16, soft(0xB4AC9C), { p: [0, 0.03, 1.5], to: s, rad: 0.02 }); plane(80, 6, texMat(roadTex), { r: [-PI / 2, 0, 0], p: [0, 0.006, 4.6], to: s });
  plane(22, 7.5, texMat(yardTex, { roughness: 0.95 }), { r: [-PI / 2, 0, 0], p: [0, 0.01, -5.0], to: s });                       // the schoolyard
  const SCH = houseOut({ w: 13, h: 6.2, d: 6, wall: 0xC9845E, trim: 0xF2ECDE, roof: 0x4A3A44, door: 0x2E4A6E, doorX: 0, pane: true, attic: false, wins: [[-4.6, 1.7], [-2.4, 1.7], [2.4, 1.7], [4.6, 1.7], [-4.6, 4.5], [-2.4, 4.5], [0, 4.5], [2.4, 4.5], [4.6, 4.5]] }); SCH.g.position.set(0, 0, -11.5); s.add(SCH.g); dayWins(SCH); SCH.porch.intensity = 0;
  const n1 = houseOut({ wall: 0xB8C9A8, trim: 0xF2ECDE, roof: 0x5A3A34, door: 0x2E4A6E, attic: false }); n1.g.position.set(-14, 0, -10); s.add(n1.g); dayWins(n1);
  const n2 = houseOut({ wall: 0xD9B8A8, trim: 0xF2ECDE, roof: 0x4A3A44, door: 0x5A4A3A, chimney: false }); n2.g.position.set(14, 0, -10); s.add(n2.g); dayWins(n2);
  tree(s, [-7.5, 0, -4.0], 1.1, 3); tree(s, [7.2, 0, -4.5], 1.0, 4); tree(s, [-11, 0, -5], 1.15, 6); tree(s, [11.5, 0, -5.5], 1.1, 8);
  // the iron fence (black bars with ball tops) from x -9 to -0.85 and 0.85 to 9, the brick posts, the open gate leaf
  const iron = soft(0x1E2228, { roughness: 0.45, metalness: 0.5 }), fence = grp({ to: s });
  for (const [x0, x1] of [[-9, -0.85], [0.85, 9]]) { rbox(x1 - x0, 0.04, 0.04, iron, { p: [(x0 + x1) / 2, 0.98, -1.25], to: fence, rad: 0.01 }); rbox(x1 - x0, 0.04, 0.04, iron, { p: [(x0 + x1) / 2, 0.18, -1.25], to: fence, rad: 0.01 });
    for (let x = x0 + 0.06; x < x1; x += 0.16) { cyl(0.012, 0.012, 1.02, iron, { p: [x, 0.51, -1.25], to: fence, cast: false }, 6); sph(0.022, iron, { p: [x, 1.04, -1.25], to: fence, cast: false }, 8); } }
  const brick = texMat(brickTex, { roughness: 0.9 }); for (const x of [-0.75, 0.75]) { rbox(0.26, 1.35, 0.26, brick, { p: [x, 0.675, -1.25], to: s, rad: 0.02 }); rbox(0.32, 0.08, 0.32, soft(0xE4D8C4), { p: [x, 1.39, -1.25], to: s, rad: 0.02 }); }
  const leaf = grp({ p: [0.62, 0, -1.25], r: [0, -1.25, 0], to: s }); rbox(1.2, 0.04, 0.04, iron, { p: [-0.6, 0.95, 0], to: leaf, rad: 0.01 }); rbox(1.2, 0.04, 0.04, iron, { p: [-0.6, 0.2, 0], to: leaf, rad: 0.01 }); for (let x = -1.15; x < 0; x += 0.15) cyl(0.012, 0.012, 0.95, iron, { p: [x, 0.55, 0], to: leaf, cast: false }, 6);
  // the tasting table (a white cloth) and the bench
  const table = grp({ p: [0.0, 0, -1.6], to: s }); cyl(0.42, 0.42, 0.03, soft(0xFFFFFF, { roughness: 0.85 }), { p: [0, 0.76, 0], to: table }, 28); cyl(0.43, 0.46, 0.3, soft(0xF6F4EE, { roughness: 0.9 }), { p: [0, 0.62, 0], to: table, cast: false }, 28); cyl(0.04, 0.05, 0.6, soft(0x6A4A34), { p: [0, 0.3, 0], to: table }, 10);
  const bench = grp({ p: [2.7, 0, -3.9], r: [0, -0.35, 0], to: s }); rbox(1.4, 0.05, 0.4, soft(0x8A5E3C), { p: [0, 0.45, 0], to: bench, rad: 0.015 }); rbox(1.4, 0.3, 0.04, soft(0x8A5E3C), { p: [0, 0.68, -0.2], to: bench, rad: 0.015 }); for (const x of [-0.6, 0.6]) rbox(0.05, 0.45, 0.4, soft(0x2E2A26), { p: [x, 0.225, 0], to: bench, rad: 0.01 });
  // a hedge along the fence on the yard side (soft green behind the bars)
  for (const [x0, x1] of [[-8.5, -1.3], [1.4, 8.5]]) rbox(x1 - x0, 0.7, 0.5, leafM, { p: [(x0 + x1) / 2, 0.35, -1.75], to: s, rad: 0.12 });
  const sun = new THREE.DirectionalLight(0xFFE6C0, 3.2); sun.position.set(6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 40; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; s.add(sun); s.add(sun.target);
  const fillL = new THREE.PointLight(0xFFF0DA, 0, 9, 1.3); s.add(fillL);
  return { scene: s, hemi, sun, fill: fillL, table, bench };
})();
export const TABLE2_Y = 0.775;
// sc(focus, o): the street light for a shot around focus (x, y, z): the sun's shadow box follows it, a soft fill from the camera side
export function sc(focus, o = {}) { look.vig = 0; const f = V(...focus); SC.sun.target.position.copy(f); SC.sun.position.copy(f).add(V(5, 11, 8)); SC.sun.intensity = o.sun ?? 3.2; SC.hemi.intensity = o.hemi ?? 2.3;
  SC.fill.position.copy(f).add(V(o.fx ?? 0.6, o.fy ?? 1.6, o.fz ?? 3.2)); SC.fill.intensity = o.fi ?? 10; }

// ===================================================================================== the kitchen (kit) by day, story 2's freezer (an ice tray inside)
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c, i) => (c.visible = i >= 4));
const pendant = KT.scene.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01)));
const skyTex = canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const winDayM = new THREE.MeshBasicMaterial({ map: skyTex, fog: false }), winNightM = new THREE.MeshBasicMaterial({ color: 0x1A2A5A, fog: false }); KT.win.material = winDayM;
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFC8' : '#C9B48E'; g.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: [8.5, 8.5] });
plane(5, 5, texMat(tileTex, { roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene });
for (const sx of [-1, 1]) rbox(0.34, 1.2, 0.06, soft(0xE8B84A, { roughness: 1 }), { p: [sx * 0.86, 1.62, -2.4], to: KT.scene, rad: 0.03 }); rbox(2.1, 0.07, 0.07, soft(0x8A5E3C), { p: [0, 2.24, -2.4], to: KT.scene, rad: 0.02 });
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xD6E8DE, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const sx of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, sx * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const sx of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, sx * 0.335], to: g, cast: false });
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold);
  return { g, door: dr, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; } }; })();
const sunKT = KT.sun, hemiKT = KT.scene.userData.hemi;
export const fillK = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4), fillK2 = new THREE.PointLight(0xFFF2E0, 0, 7, 1.4);
export function ktDay(o = {}) { const s = KT.scene; look.vig = 0; KT.win.material = winDayM; fillK.color.set(0xFFE8C8); fillK2.color.set(0xFFF2E0); pendant.forEach((m) => (m.visible = false)); KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0);
  sunKT.intensity = o.sun ?? 240; sunKT.color.set(0xFFE8C0); hemiKT.intensity = o.hemi ?? 2.5; hemiKT.color.set(0xFFF3DC); hemiKT.groundColor.set(0x9A7A58);
  s.background.set(0xE8D9B8); s.fog.color.set(0xE8D9B8); s.fog.density = 0.004;
  into(KT, fillK, fillK2); fillK.position.set(...(o.fill ?? [0.6, 1.7, 1.9])); fillK.intensity = o.fi ?? 9; fillK2.position.set(...(o.fill2 ?? [-1.2, 1.9, 0.9])); fillK2.intensity = o.fi2 ?? 6; }
export const TABLE_Y = 0.772;

// the kitchen by lamp light (line 14): the pendant on, the window dark blue, warm
export function ktNight(o = {}) { const s = KT.scene; look.vig = 1; pendant.forEach((m) => (m.visible = o.shade !== false)); KT.pend.l.intensity = o.lamp ?? 14; KT.pend.h.material.opacity = 0.6; FR.open(0); FR.cold(0);
  sunKT.intensity = 0; hemiKT.intensity = o.hemi ?? 0.9; hemiKT.color.set(0x5A6AA8); hemiKT.groundColor.set(0x2A1E14); s.background.set(0x141A36); s.fog.color.set(0x141A36); s.fog.density = 0.02;
  KT.win.material = winNightM;
  into(KT, fillK, fillK2); fillK.position.set(...(o.fill ?? [0.4, 1.5, 1.6])); fillK.intensity = o.fi ?? 6; fillK.color.set(0xFFC88A); fillK2.position.set(...(o.fill2 ?? [-1.0, 1.7, 0.8])); fillK2.intensity = o.fi2 ?? 3; fillK2.color.set(0xFFB070); }
// the wall cupboard above the counter (line 2: the lunchbox slides out of it) and Dad's shoes by the right wall
export const CUP = (() => { const g = grp({ p: [0.95, 1.45, -2.32], to: KT.scene }), m = soft(0x6E8A7A, { roughness: 0.6 }); rbox(0.7, 0.55, 0.34, m, { p: [0, 0, 0], to: g, rad: 0.02 });
  const dr = grp({ p: [-0.35, 0, 0.175], to: g }); rbox(0.68, 0.53, 0.03, soft(0x7E9A8A, { roughness: 0.55 }), { p: [0.34, 0, 0.015], to: dr, rad: 0.012 }); cyl(0.012, 0.012, 0.06, soft(0xD9A84A, { metalness: 0.8, roughness: 0.3 }), { p: [0.62, 0, 0.05], r: [PI / 2, 0, 0], to: dr }, 8);
  return { g, door: dr, open(k) { dr.rotation.y = -1.6 * k; } }; })();

// everything a shot can add to a scene (hidden at the start of every frame)
export const everyone = [kid, bro, sis, mom, dad, crumb, pal, dadKid, granny, mabel, BOX, BOX2, ...BOXES, SAND, CRUST, ...SLICES, APPLE, MOMNOTE, KIDNOTE, KIDNOTE2, FORK, BAG, SHOES, CRAYON, fillK, fillK2];
window.stageReady = true;
