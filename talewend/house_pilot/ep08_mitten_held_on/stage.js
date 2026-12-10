// THE HOUSE THAT KEEPS THINGS, story 8: The Mitten That Held On (Talewend, fiction). The stage: sets, cast, props and light states.
// The block cast (CONCEPT.md F14): person and dog come from ../kit_block/cast.js, everything else from ../kit/. kit and kit_block stay untouched:
// every new piece lives here. Staged for blocks (kit_block/README.md, "What the swap does NOT do"): faces toward the camera, wide close-ups,
// head props from f.headSize. New in this story: the red mitten (the returned object, a crayon face from line 5), the street by day (our house,
// our hedge, the corner hedge, the crossing and the next hedge), Miss Snip the crossing guard with her whistle, her mother, the baby rope with
// its little ones, the ice tray, the brother's bike helmet (stories 3, 4, 7), Dad's mug, Mom at eleven and her own mother (sepia).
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

// ===================================================================================== THE MITTEN (the hero). Origin at the middle of the palm; local +y runs from the cuff to the fingertips, +z is the back of the hand.
// A small red knitted mitten: ribbed body, a white snowflake band, a cream ribbed cuff, a thumb. rim(k): the gold rim of returned things (a gold shell
// behind it and a halo). face(k): the crayon face the little sister draws in line 5. grip(k): the fingers curl (0 flat, 1 clasped). wave(t): it flaps.
const knitTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#C42A2E'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 14) { g.fillStyle = 'rgba(255,120,110,0.22)'; g.beginPath(); g.ellipse(x + 8, y + 7, 5, 7, 0.5, 0, 7); g.fill(); g.fillStyle = 'rgba(90,0,10,0.25)'; g.fillRect(x + 15, y, 1.5, 14); }
  g.fillStyle = '#F4EBDD'; g.fillRect(0, 300, w, 54); g.fillStyle = '#C42A2E'; for (let x = 10; x < w; x += 48) { g.fillRect(x + 14, 306, 6, 42); g.fillRect(x, 324, 34, 6); g.fillRect(x + 6, 312, 22, 4); g.fillRect(x + 6, 340, 22, 4); } });
const cuffTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#EFE6D4'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 14) { g.fillStyle = 'rgba(150,120,80,0.35)'; g.fillRect(x, 0, 5, h); } });
const faceTexM = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1E1A2A'; for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 15, 22, 0, 0, 7); g.fill(); } g.fillStyle = '#FFFFFF'; for (const x of [93, 173]) { g.beginPath(); g.arc(x, 96, 5, 0, 7); g.fill(); }
  crayon(g, [[72, 156], [100, 184], [128, 192], [156, 184], [184, 156]], '#1E1A2A', 11, 3); g.fillStyle = 'rgba(255,120,160,0.75)'; for (const x of [58, 198]) { g.beginPath(); g.arc(x, 152, 16, 0, 7); g.fill(); } });
export function makeMitten() {
  const g = grp(), knit = texMat(knitTex, { roughness: 0.95 }), cuffM = texMat(cuffTex, { roughness: 1 }), body = grp({ to: g });
  rbox(0.104, 0.085, 0.046, knit, { p: [0, 0.0, 0], to: body, rad: 0.02 });                                       // the palm part
  const fingers = grp({ p: [0, 0.04, 0], to: body }); rbox(0.104, 0.11, 0.046, knit, { p: [0, 0.045, 0], to: fingers, rad: 0.022 });   // the finger part (curls with grip)
  sph(0.052, knit, { p: [0, 0.098, 0], s: [1, 0.62, 0.44], to: fingers }, 18);                                     // the round top
  const thumb = grp({ p: [0.05, -0.012, 0.004], r: [0, 0, -0.62], to: body }); rbox(0.036, 0.075, 0.038, knit, { p: [0, 0.035, 0], to: thumb, rad: 0.016 }); sph(0.018, knit, { p: [0, 0.072, 0], to: thumb }, 12);
  rbox(0.116, 0.056, 0.054, cuffM, { p: [0, -0.068, 0], to: body, rad: 0.014 });
  const fm = plane(0.08, 0.08, decal(faceTexM, { opacity: 0 }), { p: [0, 0.04, 0.0245], to: body });
  // the gold rim: a slightly larger gold shell drawn behind the knit, and a halo
  const rimM = new THREE.MeshBasicMaterial({ color: 0xFFC23C, transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false });
  rbox(0.124, 0.215, 0.062, rimM, { p: [0, 0.022, 0], to: body, rad: 0.03, cast: false, recv: false });
  const halo = glow(0xFFC23C, 0.4, { a: 0, to: body, p: [0, 0.02, 0] });
  const M = { g, body, fingers, thumb,
    rim(k) { rimM.opacity = 0.85 * k; halo.material.opacity = 0.34 * k; return M; },
    face(k) { fm.material.opacity = k; return M; },
    grip(k) { fingers.rotation.x = 1.1 * k; thumb.rotation.x = 0.8 * k; return M; },
    s(k) { g.scale.setScalar(k); return M; },
    wave(t, k = 1) { body.rotation.z = 0.18 * k * Math.sin(t * 9); fingers.rotation.x = 0.35 * k * (1 + Math.sin(t * 9 + 1)); return M; },
    still() { body.rotation.set(0, 0, 0); return M; },
    // at(p, up, back): the palm middle at p, the fingertips toward up, the back of the hand toward back
    at(p, up = V(0, 1, 0), back = V(0, 0, 1)) { g.position.copy(p); const y = up.clone().normalize(), z0 = back.clone().normalize(), x = new THREE.Vector3().crossVectors(y, z0).normalize(), z = new THREE.Vector3().crossVectors(x, y).normalize();
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); return M; } };
  return M.rim(0).face(0).grip(0);
}
export const MIT = makeMitten();
// the mitten holding a figure's hand like a small hand would: the palms together, its fingertips pointing back along her fingers, its cuff
// toward `away` (where the invisible small hand would come from). k: 0 at the hand, more pulls it a little toward away (the tug).
export function mitHold(f, which, away, o = {}) { f.root.updateMatrixWorld(true); const hp = f.handPos(which), a = away.clone().normalize(); (f.root.parent).add(MIT.g);
  MIT.at(hp.clone().add(a.clone().multiplyScalar(0.035 + (o.tug ?? 0) * 0.04)).add(o.off ?? V(0, 0, 0)), a.clone().negate(), o.back ?? V(0, 1, 0.2)).s(o.s ?? 1.5).grip(o.grip ?? 0.8); return hp; }

// ===================================================================================== the cast (block figures)
export const kid = person(CAST.kid), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), dad = person(CAST.dad);
// the narrator's school backpack (on her back) and the brother's bike helmet (stories 3, 4 and 7), built on his block head from f.headSize
export const PACK = (() => { const g = grp(), m = soft(0x3E78B8, { roughness: 0.7 }), d = soft(0x2A4E7A); const tl = kid.torsoLen, sw = kid.def.sw ?? 0.24;
  rbox(sw * 1.05, tl * 0.62, 0.14, m, { p: [0, tl * 0.5, -sw * 0.62], to: g, rad: 0.04 }); rbox(sw * 0.8, tl * 0.24, 0.05, d, { p: [0, tl * 0.38, -sw * 0.62 - 0.08], to: g, rad: 0.02 });
  for (const s of [-1, 1]) rbox(0.035, tl * 0.7, 0.02, d, { p: [s * sw * 0.32, tl * 0.55, sw * 0.5], to: g, rad: 0.008, cast: false }); kid.body.add(g); return g; })();
export const HELMET = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hs = bro.headSize; const w = hs.w * 1.12, dd = hs.d * 1.2, top = hs.y + hs.h / 2;
  rbox(w, hs.h * 0.62, dd, m, { p: [0, top + hs.h * 0.01, -hs.d * 0.01], to: g, rad: hs.h * 0.2 }); for (const x of [-0.27, 0, 0.27]) rbox(w * 0.13, hs.h * 0.05, dd * 0.56, d, { p: [x * w, top + hs.h * 0.31, -hs.d * 0.04], to: g, rad: hs.h * 0.02, cast: false });
  rbox(w * 0.9, hs.h * 0.07, hs.d * 0.26, d, { p: [0, top - hs.h * 0.27, hs.d * 0.66], r: [0.25, 0, 0], to: g, rad: hs.h * 0.025 }); for (const s of [-1, 1]) rbox(hs.w * 0.03, hs.h * 0.62, hs.d * 0.1, d, { p: [s * hs.w * 0.515, hs.y - hs.h * 0.2, hs.d * 0.12], to: g, rad: hs.w * 0.01, cast: false });
  bro.head.add(g); return g; })();
// Miss Snip (invented), the crossing guard: a teal vest with white bands over a navy coat, a navy peaked cap built on her block head, a silver whistle on a cord
export const snip = person({ h: 1.64, hr: 0.14, skin: 0xE2B494, hair: 0x6A4A34, brow: 0x4A3424, style: 'bun', top: 0x2A3550, bottom: 0x2A3550, feet: 0x1C1C22, collar: 0xEFE6D4, buttons: 0xD9DDE6, cuff: true, sw: 0.25, cheek: true });
{ const tl = snip.torsoLen, sw = snip.def.sw, vest = soft(0x2FA38A, { roughness: 0.6 }), band = soft(0xF4F4EE, { roughness: 0.3, emissive: 0x404040, emissiveIntensity: 0.3 });
  rbox(sw * 2.05, tl * 0.78, sw * 1.18, vest, { p: [0, tl * 0.5, 0.005], to: snip.body, rad: 0.04 }); for (const y of [0.32, 0.58]) rbox(sw * 2.08, tl * 0.06, sw * 1.2, band, { p: [0, tl * y, 0.006], to: snip.body, rad: 0.01 });
  const hs = snip.headSize, fu = snip.hr * 1.14, capM = soft(0x22304E, { roughness: 0.6 }), cp = grp({ p: [0, hs.y + hs.h / 2 + fu * 0.02, 0], to: snip.head });
  rbox(hs.w * 1.1, fu * 0.42, hs.d * 1.1, capM, { p: [0, fu * 0.18, -hs.d * 0.02], to: cp, rad: fu * 0.12 }); rbox(hs.w * 0.95, fu * 0.07, hs.d * 0.5, soft(0x111622), { p: [0, -fu * 0.02, hs.d * 0.7], r: [0.18, 0, 0], to: cp, rad: fu * 0.03 });
  rbox(hs.w * 1.12, fu * 0.1, hs.d * 1.12, band, { p: [0, fu * 0.02, -hs.d * 0.02], to: cp, rad: fu * 0.03 }); }
// the whistle: held in her right hand; in her mouth it sits at mouthPos
export const WHISTLE = (() => { const g = grp(), m = soft(0xD9DDE6, { roughness: 0.2, metalness: 0.85 }); cyl(0.018, 0.018, 0.05, m, { p: [0, 0, 0], r: [0, 0, PI / 2], to: g }, 14); rbox(0.05, 0.018, 0.02, m, { p: [0.04, 0.005, 0], to: g, rad: 0.006 }); return g; })();
// her mother (invented): white hair in a bun, round glasses, a lilac cardigan
export const gran = person({ h: 1.56, hr: 0.14, skin: 0xEBC2A6, hair: 0xF2EEE8, brow: 0xC9C2B8, style: 'bun', top: 0xA88CC4, bottom: 0x5A5268, feet: 0x3A3036, collar: 0xEFE6F4, buttons: 0xEFE6D4, cuff: true, glasses: 0x6A5A4A, cheek: true });
// Mom at eleven and her own mother (the sepia memory): Mom's brown hair in a braid, a duffel coat and red mittens; her mother in a long green coat
export const momKid = person({ h: 1.36, hr: 0.138, skin: 0xD7A07A, hair: 0x6A3A24, style: 'braid', top: 0x7A3A2E, bottom: 0x3A4258, feet: 0x5A4A3E, hem: true, collar: 0xEFE6D4, buttons: 0xD9B45A, cuff: true });
export const nana = person({ h: 1.68, hr: 0.14, skin: 0xD9A882, hair: 0x5A4030, style: 'bob', top: 0x3E6A4E, bottom: 0x3E6A4E, feet: 0x2A221C, collar: 0xEFE6D4, buttons: 0xD9B45A, cuff: true, skirt: 0.55, skirtColor: 0x3E6A4E, tights: 0x5A4A40 });
export const MIT2 = makeMitten();                     // the other mitten of the pair (on young Mom's other hand in the memory)
// the baby rope: little ones holding a rope in a line, and one big kid among them (a classmate of the narrator, glum)
export const tots = [{ h: 1.02, hr: 0.126, skin: 0xF0C8A8, hair: 0xE6C89A, style: 'pigtails', top: 0xF2B21E, bottom: 0x3A4258, feet: 0xE6DCCB, cuff: true, legK: 0.4, torsoK: 0.34 }, { h: 1.0, hr: 0.126, skin: 0x8E5E44, hair: 0x1E1612, style: 'short', top: 0x4E9A5A, bottom: 0x2E2F38, feet: 0xE6DCCB, cuff: true, legK: 0.4, torsoK: 0.34 },
  { h: 1.04, hr: 0.126, skin: 0xE2B798, hair: 0xB5502E, style: 'bob', top: 0xE8478A, bottom: 0x3A4258, feet: 0xE6DCCB, cuff: true, legK: 0.4, torsoK: 0.34 }, { h: 0.98, hr: 0.125, skin: 0xC99A78, hair: 0x2A1C14, style: 'short', top: 0x7A4AA8, bottom: 0x2E2F38, feet: 0xE6DCCB, cuff: true, legK: 0.4, torsoK: 0.34 }].map((d) => person(d));
export const bigKid = person(CAST.classmate);
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
// Dad's mug
export const MUG = (() => { const g = grp(), m = soft(0xE8DFCF, { roughness: 0.4 }); cyl(0.045, 0.04, 0.1, m, { p: [0, 0.05, 0], to: g }, 18); mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), m, { p: [0.05, 0.05, 0], to: g }); cyl(0.04, 0.04, 0.004, soft(0x5A3A24), { p: [0, 0.092, 0], to: g }, 18); return g; })();
// the sister's purple crayon
export const CRAYON = (() => { const g = grp(); cyl(0.008, 0.008, 0.09, soft(0x7A4AA8, { roughness: 0.6 }), { p: [0, 0.045, 0], to: g }, 10); mesh(new THREE.ConeGeometry(0.008, 0.02, 10), soft(0x7A4AA8), { p: [0, 0.1, 0], to: g }); return g; })();
// the rope of the baby rope: a soft tube through points
export function makeRope(col = 0xE0A020) { const g = grp(), m = soft(col, { roughness: 0.8 }); let me = null, key = '';
  return { g, set(pts, r = 0.012) { const k = pts.map((p) => p.toArray().map((v) => v.toFixed(3)).join(',')).join('|'); if (k !== key) { key = k; const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 10, r, 6, false); if (me) { me.geometry.dispose(); me.geometry = geo; } else me = mesh(geo, m, { to: g }); } } }; }
export const ROPE = makeRope();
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
export const CURK = { v: 0 }, PUSH = new Set(['L02a', 'L03a', 'L05b', 'L06b', 'L07a', 'L09d', 'L10a', 'L11b', 'L12a', 'L13a']);

// ===================================================================================== THE STREET by day: our house behind our hedge, the sidewalk, the corner hedge, the crossing, the next hedge
// x runs along the sidewalk (the walk to school goes toward +x), the camera mostly stands on the sidewalk or the verge looking toward -z.
// Our hedge: x -5.5 .. 2.2 and 3.3 .. 6 (the gate gap between), the corner hedge 7.6 .. 12.4, the side street (the crossing) 12.8 .. 16.2, the next hedge 16.6 .. 22.
const leafTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3E7A3A'; g.fillRect(0, 0, w, h); const r = rnd(31); for (let i = 0; i < 900; i++) { const c = ['#2E6A30', '#4E8E44', '#5EA04E', '#2A5A2A', '#6EB05A'][Math.floor(r() * 5)]; g.fillStyle = c; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); } }, { repeat: [3, 1] });
const leafM = texMat(leafTex, { roughness: 1 }), leafM2 = texMat(leafTex, { roughness: 1, color: 0xD8F0C8 });
// a hedge along x from x0 to x1 at z, height h. Its leafy top is made of round clumps; rustle(t, k) shakes the clumps and drops a few leaves.
function hedge(to, x0, x1, z, h = 1.08, d = 0.72, seed = 5) { const g = grp({ to }), r = rnd(seed), len = x1 - x0; rbox(len, h * 0.86, d, leafM, { p: [(x0 + x1) / 2, h * 0.43, z], to: g, rad: 0.12 });
  const clumps = []; for (let x = x0 + 0.18; x < x1 - 0.1; x += 0.32) for (const dz of [-0.18, 0.12]) { const c = sph(0.2 + r() * 0.08, r() > 0.5 ? leafM : leafM2, { p: [x + (r() - 0.5) * 0.12, h * 0.84 + r() * 0.06, z + dz], to: g }, 10); c.scale.set(1.2, 0.8 + r() * 0.2, 1); c.userData.base = c.position.clone(); c.userData.ph = r() * 6.28; clumps.push(c); }
  for (let x = x0 + 0.15; x < x1 - 0.1; x += 0.28) { const c = sph(0.16 + r() * 0.05, leafM2, { p: [x, h * (0.25 + r() * 0.45), z + d / 2 - 0.02], to: g }, 8); c.scale.set(1.1, 1, 0.55); c.userData.base = c.position.clone(); c.userData.ph = r() * 6.28; clumps.push(c); }
  const leaves = Array.from({ length: 6 }, (_, i) => { const l = plane(0.05, 0.035, new THREE.MeshStandardMaterial({ color: 0x5EA04E, side: THREE.DoubleSide, roughness: 1 }), { to: g }); l.visible = false; return l; });
  return { g, clumps, x0, x1, z, h,
    rustle(t, k = 1, xc = null, span = 1.2) { for (const c of clumps) { const b = c.userData.base, w = xc === null ? 1 : clamp(1 - Math.abs(b.x - xc) / span); const a = k * w; c.position.set(b.x + 0.03 * a * Math.sin(t * 23 + c.userData.ph), b.y + 0.025 * a * Math.sin(t * 31 + c.userData.ph), b.z + 0.03 * a * Math.cos(t * 19 + c.userData.ph)); } },
    calm() { for (const c of clumps) c.position.copy(c.userData.base); leaves.forEach((l) => (l.visible = false)); },
    fall(u, xc, k = 1) { leaves.forEach((l, i) => { const v = (u * 0.8 + i * 0.17) % 1; l.visible = k > 0; l.position.set(xc + (i - 2.5) * 0.09 + 0.06 * Math.sin(v * 7 + i), h + 0.15 - v * 0.9, z + d / 2 + 0.05 + 0.04 * i); l.rotation.set(v * 6 + i, v * 4, i); }); } };
}
const dayWins = (Hh) => Hh.wins.forEach((q) => { q.m.color.set(0x9EC2E6); q.gl.material.opacity = 0; });
const sky = canvasTex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7EB6EE'); gr.addColorStop(0.6, '#BFDCF6'); gr.addColorStop(1, '#F4EEDC'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const paveTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#C9C2B4'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '90,80,70' : '255,250,240'},${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(110,100,88,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, { repeat: [40, 2] });
const roadTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5A5C62'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '30,30,34' : '200,200,205'},${r() * 0.12})`; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [12, 12] });
const grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7EA858'; g.fillRect(0, 0, w, h); const r = rnd(10); for (let i = 0; i < 2500; i++) { g.fillStyle = ['#6E9A4A', '#8EB868', '#5E8A40', '#9AC470'][Math.floor(r() * 4)]; g.fillRect(r() * w, r() * h, 2, 5); } }, { repeat: [30, 30] });
function tree(to, p, s = 1, seed = 3) { const g = grp({ p, to }), r = rnd(seed); cyl(0.12, 0.18, 2.2, soft(0x6A4A34), { p: [0, 1.1, 0], to: g }, 10); for (let i = 0; i < 7; i++) sph(0.8 + r() * 0.35, i % 2 ? leafM : leafM2, { p: [(r() - 0.5) * 1.3, 2.5 + r() * 1.1, (r() - 0.5) * 1.1], to: g }, 12); g.scale.setScalar(s); return g; }
export const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xCFE4F6); s.fog = new THREE.FogExp2(0xDCE8F2, 0.012);
  const hemi = new THREE.HemisphereLight(0xF4EEE0, 0x7A7050, 2.3); s.add(hemi);
  plane(260, 90, new THREE.MeshBasicMaterial({ map: sky, fog: false }), { p: [0, 30, -70], to: s, recv: false });
  plane(160, 120, texMat(grassTex), { r: [-PI / 2, 0, 0], p: [0, 0, -20], to: s });
  plane(80, 2.3, texMat(paveTex, { roughness: 0.95 }), { r: [-PI / 2, 0, 0], p: [8, 0.012, 0.3], to: s });                     // the sidewalk, z -0.85 .. 1.45
  rbox(80, 0.1, 0.16, soft(0xB4AC9C), { p: [8, 0.03, 1.5], to: s, rad: 0.02 });                                                     // the kerb
  plane(80, 6, texMat(roadTex), { r: [-PI / 2, 0, 0], p: [8, 0.006, 4.6], to: s });                                                 // the road behind the camera
  plane(3.4, 30, texMat(roadTex), { r: [-PI / 2, 0, 0], p: [14.5, 0.016, -12.6], to: s });                                           // the side street, crossing the sidewalk
  const zebra = grp({ to: s }); for (let i = 0; i < 6; i++) plane(0.36, 2.2, soft(0xF6F4EE, { roughness: 0.7 }), { r: [-PI / 2, 0, PI / 2], p: [14.5, 0.02, -0.75 + i * 0.44 - 0.2], to: zebra });
  // our house behind our hedge, the path from the gate to its door, two neighbours' houses, trees
  const HS = houseOut({ wall: 0x8A9AB8, trim: 0xF2ECDE, roof: 0x5A3A34, door: 0x3E6A4E, doorX: 2.75, pane: true }); HS.g.position.set(0, 0, -9.5); s.add(HS.g); dayWins(HS); HS.porch.intensity = 0;
  plane(1.1, 5.6, soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [2.75, 0.008, -3.6], to: s });
  const n1 = houseOut({ wall: 0xC9A87A, trim: 0xF2ECDE, roof: 0x4A3A44, door: 0x7A3A2E, chimney: false, attic: false }); n1.g.position.set(-12.5, 0, -10.5); s.add(n1.g); dayWins(n1);
  const n2 = houseOut({ wall: 0xB8C9A8, trim: 0xF2ECDE, roof: 0x5A3A34, door: 0x2E4A6E, attic: false }); n2.g.position.set(9.5, 0, -11); s.add(n2.g); dayWins(n2);
  const n3 = houseOut({ wall: 0xD9B8A8, trim: 0xF2ECDE, roof: 0x4A3A44, door: 0x5A4A3A, chimney: false }); n3.g.position.set(21, 0, -11); s.add(n3.g); dayWins(n3);
  tree(s, [-6.5, 0, -4.5], 1.1, 3); tree(s, [7.2, 0, -5.5], 1.0, 4); tree(s, [18.8, 0, -5], 1.15, 6); tree(s, [-15, 0, -6], 1.2, 7); tree(s, [26, 0, -6], 1.1, 8);
  const A = hedge(s, -5.5, 2.2, -1.25, 1.08, 0.72, 5), A2 = hedge(s, 3.3, 6.2, -1.25, 1.08, 0.72, 6), B = hedge(s, 7.6, 12.4, -1.25, 1.12, 0.8, 7), Cc = hedge(s, 16.6, 22, -1.25, 1.1, 0.76, 8);
  for (const x of [2.2, 3.3]) rbox(0.22, 1.25, 0.22, soft(0xF2ECDE), { p: [x + (x < 3 ? 0.11 : -0.11), 0.625, -1.25], to: s, rad: 0.03 });   // the gate posts
  const sun = new THREE.DirectionalLight(0xFFE6C0, 3.2); sun.position.set(6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 40; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; s.add(sun); s.add(sun.target);
  const fillL = new THREE.PointLight(0xFFF0DA, 0, 9, 1.3); s.add(fillL);
  return { scene: s, hemi, sun, fill: fillL, HS, A, A2, B, C: Cc, zebra };
})();
// st(focus, o): the street light for a shot around focus (x, y, z): the sun's shadow box follows it, a soft fill from the camera side
export function st(focus, o = {}) { look.vig = 0; const f = V(...focus); ST.sun.target.position.copy(f); ST.sun.position.copy(f).add(V(5, 11, 8)); ST.sun.intensity = o.sun ?? 3.2; ST.hemi.intensity = o.hemi ?? 2.3;
  ST.fill.position.copy(f).add(V(o.fx ?? 0.6, o.fy ?? 1.6, o.fz ?? 3.2)); ST.fill.intensity = o.fi ?? 10; for (const h of [ST.A, ST.A2, ST.B, ST.C]) h.calm(); }

// ===================================================================================== the kitchen (kit) by day, story 2's freezer (an ice tray inside)
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c, i) => (c.visible = i === 0 || i === 1));
const pendant = KT.scene.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01)));
const skyTex = canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
KT.win.material = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFC8' : '#C9B48E'; g.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: [8.5, 8.5] });
plane(5, 5, texMat(tileTex, { roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene });
for (const sx of [-1, 1]) rbox(0.34, 1.2, 0.06, soft(0xE8B84A, { roughness: 1 }), { p: [sx * 0.86, 1.62, -2.4], to: KT.scene, rad: 0.03 }); rbox(2.1, 0.07, 0.07, soft(0x8A5E3C), { p: [0, 2.24, -2.4], to: KT.scene, rad: 0.02 });
// the ice tray: a white tray of twelve cubes. Origin at its middle.
export const TRAY = (() => { const g = grp(), m = new THREE.MeshStandardMaterial({ color: 0xF4F6F8, roughness: 0.3 }), ice = new THREE.MeshStandardMaterial({ color: 0xDDF0FF, roughness: 0.05, transparent: true, opacity: 0.8, emissive: 0x6FA8D8, emissiveIntensity: 0.15 });
  rbox(0.3, 0.035, 0.12, m, { to: g, rad: 0.008 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) rbox(0.036, 0.03, 0.036, ice, { p: [-0.11 + i * 0.044, 0.024, -0.025 + j * 0.05], to: g, rad: 0.006 }); return g; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xD6E8DE, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const sx of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, sx * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const sx of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, sx * 0.335], to: g, cast: false });
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold);
  return { g, door: dr, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; } }; })();
const sunKT = KT.sun, hemiKT = KT.scene.userData.hemi;
export const fillK = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4), fillK2 = new THREE.PointLight(0xFFF2E0, 0, 7, 1.4);
export function ktDay(o = {}) { const s = KT.scene; look.vig = 0; pendant.forEach((m) => (m.visible = false)); KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0);
  sunKT.intensity = o.sun ?? 240; sunKT.color.set(0xFFE8C0); hemiKT.intensity = o.hemi ?? 2.5; hemiKT.color.set(0xFFF3DC); hemiKT.groundColor.set(0x9A7A58);
  s.background.set(0xE8D9B8); s.fog.color.set(0xE8D9B8); s.fog.density = 0.004;
  into(KT, fillK, fillK2); fillK.position.set(...(o.fill ?? [0.6, 1.7, 1.9])); fillK.intensity = o.fi ?? 9; fillK2.position.set(...(o.fill2 ?? [-1.2, 1.9, 0.9])); fillK2.intensity = o.fi2 ?? 6; }
export const TABLE_Y = 0.772;

// everything a shot can add to a scene (hidden at the start of every frame)
export const everyone = [kid, bro, sis, mom, dad, snip, gran, momKid, nana, bigKid, ...tots, mabel, MIT, MIT2, WHISTLE, MUG, CRAYON, TRAY, ROPE, fillK, fillK2];
window.stageReady = true;
