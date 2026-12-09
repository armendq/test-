// THE HOUSE THAT KEEPS THINGS, story 6: The Umbrella That Rains Inside, in Talewend's OWN LOOK (ep06b; CONCEPT.md TALEWEND OWN LOOK, owner order of
// 2026-12-09 03:43). The stage: sets, cast, props and light states. Talewend's own cast (../kit/cast.js) and sets (../kit/sets.js), the look of
// stories 1 to 4, staged as in ep04_music_box. Never the block cast (kit_block/) and never the Crowdstoon town (town/kit/). kit stays untouched:
// every new piece lives here. Copied from story 6 (ep06_umbrella_rains_inside/stage.js, which stays as it is) and changed:
// - the round cast; head props (Mr. Gleam's boater, the baker's hat, the swimming cap, water on faces) built from f.hr on the round head;
// - the town square is gone: Smile Day happens on OUR STREET in front of our house (the kit's house, the neighbours' houses, picket fences,
//   gates, round trees, balloons on the gateposts). No banner, no sign, no pole, no law on any prop;
// - Mr. Gleam is the landlord who owns the street. His Frown Board is a chalk slate on an easel: "Frown Board" and names in chalk, no rule;
//   "he erased the rule" wipes the whole slate clean. A handful of neighbours stand at their own gates (no rows, no chorus); no mayor.
// Fiction: no real person, place, name, number, year or address on any prop.
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar } from '../kit/cast.js';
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
const paperFill = (g, w, h, c = '#F6EEDC', seed = 1) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(120,96,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); } };

// ===================================================================================== THE UMBRELLA (the hero). Origin at the grip of the crook handle; the shaft runs up local +y.
// open(k): 0 folded, 1 open. rain(t, k, floor): drops fall INSIDE the canopy down to local y = floor. snow(t, k, floor): flakes instead. rim(k): the gold rim of returned things.
const SH = 0.9, UR = 0.6, UD = 0.22, NT = 64, NS = 10;
const goreTex = canvasTex(1024, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#F3E8D2' : '#B8303A'; g.fillRect(i * w / 8, 0, w / 8 + 1, h); } g.fillStyle = 'rgba(60,20,20,0.25)'; for (let i = 0; i < 8; i++) g.fillRect(i * w / 8 - 2, 0, 4, h); });
const dTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#7A4E30'; g.fillRect(0, 0, w, h); const r = rnd(61); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,36,20,${0.2 + r() * 0.3})`; g.fillRect(0, r() * h, w, 2); }
  g.font = '800 150px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,22,10,0.95)'; g.fillText('D', w / 2 + 3, h / 2 + 4); g.fillStyle = '#C89A6A'; g.fillText('D', w / 2, h / 2); });
export function makeUmbrella() {
  const g = grp(), wood = soft(0x7A5030, { roughness: 0.55 }), dark = soft(0x2A2226, { roughness: 0.5, metalness: 0.3 });
  cyl(0.011, 0.011, SH - 0.2, dark, { p: [0, 0.2 + (SH - 0.2) / 2, 0], to: g }, 10);
  const grip = cyl(0.03, 0.03, 0.2, wood, { p: [0, 0.1, 0], to: g }, 16);           // the grip, the carved D faces +z
  plane(0.05, 0.1, decal(dTex, { opacity: 1 }), { p: [0, 0.1, 0.0312], to: g });
  mesh(new THREE.TorusGeometry(0.06, 0.022, 10, 20, PI), wood, { p: [0.06, 0.0, 0], r: [0, 0, PI], to: g });                                  // the crook
  mesh(new THREE.ConeGeometry(0.014, 0.08, 10), dark, { p: [0, SH + 0.05, 0], to: g });
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NT + 1) * (NS + 1) * 3), uv = new Float32Array((NT + 1) * (NS + 1) * 2), idx = [];
  for (let j = 0; j <= NS; j++) for (let i = 0; i <= NT; i++) { const a = (j * (NT + 1) + i) * 2; uv[a] = i / NT; uv[a + 1] = j / NS; }
  for (let j = 0; j < NS; j++) for (let i = 0; i < NT; i++) { const a = j * (NT + 1) + i, b = a + NT + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const canM = new THREE.MeshStandardMaterial({ map: goreTex, side: THREE.DoubleSide, roughness: 0.62 }); const canopy = mesh(geo, canM, { to: g }); canopy.castShadow = true;
  const tips = [...Array(8)].map(() => sph(0.012, soft(0xEFE6D4), { to: g }, 8));
  const rimM = new THREE.MeshBasicMaterial({ color: 0xFFC23C, transparent: true, opacity: 0, depthWrite: false }); const rimRing = mesh(new THREE.TorusGeometry(1, 0.008, 6, 64), rimM, { r: [PI / 2, 0, 0], to: g, cast: false, recv: false });
  const halo = glow(0xFFC23C, 1.4, { a: 0, to: g, p: [0, SH - 0.1, 0] });
  // drops: thin streaks; flakes: small white puffs. Both instanced, positions set per frame.
  const ND = 150, dropM = new THREE.MeshBasicMaterial({ color: 0x7FBDF2, transparent: true, opacity: 0.9, depthWrite: false }), drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0055, 0.075, 0.0055), dropM, ND); drops.frustumCulled = false; g.add(drops);
  const flakeM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.95, depthWrite: false }), flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 6, 4), flakeM, ND); flakes.frustumCulled = false; g.add(flakes);
  const rr = rnd(77), D = [...Array(ND)].map(() => ({ r: Math.sqrt(rr()) * 0.92, a: rr() * 6.283, ph: rr(), sp: 0.85 + 0.3 * rr(), wob: rr() * 6.28 }));
  const ripM = new THREE.MeshBasicMaterial({ color: 0xDDEEFF, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }), rips = [...Array(10)].map(() => mesh(new THREE.RingGeometry(0.8, 1, 24), ripM.clone(), { r: [-PI / 2, 0, 0], to: g, cast: false, recv: false }));
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sv = new THREE.Vector3(1, 1, 1), pv = new THREE.Vector3();
  let openK = -1;
  const U_ = { g, canopy, grip,
    open(k) { k = clamp(k); if (Math.abs(k - openK) < 1e-4) return U_; openK = k; const e = ease(k);
      for (let j = 0; j <= NS; j++) for (let i = 0; i <= NT; i++) { const s = j / NS, th = i / NT * 2 * PI, sc = 1 - 0.07 * e * s * s * (1 - Math.cos(8 * th)) / 2;
        const ro = UR * s * sc, yo = SH - UD * s * s, rc = 0.022 + 0.035 * Math.sin(PI * s) * (1 + 0.4 * Math.cos(8 * th)), yc = SH - 0.62 * s;
        const r = lerp(rc, ro, e), y = lerp(yc, yo, e) - 0.012 * e * Math.sin(8 * th) * s, a = (j * (NT + 1) + i) * 3; pos[a] = Math.cos(th) * r; pos[a + 1] = y; pos[a + 2] = Math.sin(th) * r; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
      tips.forEach((p, i) => { const th = (i + 0.5) / 8 * 2 * PI, r = lerp(0.04, UR * 0.985, e), y = lerp(SH - 0.62, SH - UD, e); p.position.set(Math.cos(th) * r, y - 0.01, Math.sin(th) * r); });
      rimRing.scale.set(lerp(0.04, UR, e), lerp(0.04, UR, e), 1); rimRing.position.y = lerp(SH - 0.62, SH - UD, e); return U_; },
    rim(k) { rimM.opacity = 0.85 * k; halo.material.opacity = 0.35 * k; return U_; },
    // the water under the canopy. floor: the local y where drops end (the ground, a face or a lap). k: 0 dry .. 1 pouring. o.spread: share of the radius used
    rain(t, k = 1, floor = -1.0, o = {}) { const n = Math.round(ND * clamp(k)), e = ease(clamp(openK)), sp = o.speed ?? 2.6;
      for (let i = 0; i < ND; i++) { const d = D[i]; if (i >= n || e < 0.5) { m4.makeScale(0, 0, 0); drops.setMatrixAt(i, m4); continue; }
        const r = d.r * UR * (o.spread ?? 0.86), top = SH - UD * (r / UR) ** 2 - 0.03, len = top - floor, u = (t * sp * d.sp / Math.max(0.3, len) + d.ph) % 1;
        pv.set(Math.cos(d.a) * r, top - u * len, Math.sin(d.a) * r); m4.compose(pv, q0, sv); drops.setMatrixAt(i, m4); }
      drops.instanceMatrix.needsUpdate = true; dropM.opacity = 0.9 * clamp(k * 3);
      rips.forEach((m, i) => { const u = (t * 1.6 + i / rips.length) % 1, d = D[i * 7]; m.position.set(Math.cos(d.a) * d.r * UR * 0.8, floor + 0.004, Math.sin(d.a) * d.r * UR * 0.8); m.scale.setScalar(0.02 + 0.09 * u); m.material.opacity = (o.ripples ?? 1) * 0.6 * (1 - u) * clamp(k * 3) * (e > 0.5 ? 1 : 0); });
      return U_; },
    snow(t, k = 1, floor = -1.0) { const n = Math.round(ND * clamp(k)), e = ease(clamp(openK));
      for (let i = 0; i < ND; i++) { const d = D[i]; if (i >= n || e < 0.5) { m4.makeScale(0, 0, 0); flakes.setMatrixAt(i, m4); continue; }
        const r = d.r * UR * 0.86, top = SH - UD * (r / UR) ** 2 - 0.03, len = top - floor, u = (t * 0.35 * d.sp / Math.max(0.3, len) + d.ph) % 1;
        pv.set(Math.cos(d.a + 0.4 * Math.sin(t * 2 + d.wob)) * r, top - u * len, Math.sin(d.a + 0.4 * Math.sin(t * 2 + d.wob)) * r); m4.compose(pv, q0, sv); flakes.setMatrixAt(i, m4); }
      flakes.instanceMatrix.needsUpdate = true; return U_; },
    dry() { for (let i = 0; i < ND; i++) { m4.makeScale(0, 0, 0); drops.setMatrixAt(i, m4); flakes.setMatrixAt(i, m4); } drops.instanceMatrix.needsUpdate = flakes.instanceMatrix.needsUpdate = true; rips.forEach((m) => (m.material.opacity = 0)); return U_; },
    // world placement: grip at p, the shaft along dir (default straight up)
    at(p, dir = V(0, 1, 0), spin = 0) { g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); if (spin) g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), spin)); return U_; },
    s(k) { g.scale.setScalar(k); return U_; } };
  return U_.open(0).rim(0).dry();
}
export const UMB = makeUmbrella();
export const UMBTOP = SH, UMBR = UR;
// put the umbrella in a figure's hand, held up over the head: grip at the hand, the shaft up (tilt: a small lean toward x or z)
export function umbHeld(f, which = 'R', o = {}) { f.root.updateMatrixWorld(true); const hp = f.handPos(which); (f.root.parent).add(UMB.g); UMB.at(hp.clone().add(V(0, -0.02, 0)), V(o.tx ?? 0, 1, o.tz ?? 0), o.spin ?? 0.4); return hp; }

// a puddle on the floor (a flat disc, a little shiny)
export const PUD = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: 0x9CC6E8, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), { r: [-PI / 2, 0, 0], cast: false });
export const puddle = (S, x, z, r, y = 0.006) => { into(S, PUD); PUD.position.set(x, y, z); PUD.scale.set(r, r * 0.85, 1); };

// ===================================================================================== water on a face: drops and streaks painted on a clear sheet over the painted face
const wetTex = canvasTex(630, 540, (g, w, h) => { g.clearRect(0, 0, w, h); const r = rnd(91);
  for (let i = 0; i < 26; i++) { const x = 30 + r() * (w - 60), y = 20 + r() * (h - 120), L = 30 + r() * 110, wd = 7 + r() * 7;
    const gr = g.createLinearGradient(x, y, x, y + L); gr.addColorStop(0, 'rgba(200,232,255,0)'); gr.addColorStop(0.6, 'rgba(200,232,255,0.55)'); gr.addColorStop(1, 'rgba(230,246,255,0.9)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x - wd / 2, y, wd, L, wd / 2); g.fill();
    g.fillStyle = 'rgba(240,250,255,0.95)'; g.beginPath(); g.arc(x, y + L, wd * 0.75, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x - wd * 0.2, y + L - wd * 0.25, wd * 0.25, 0, 7); g.fill(); } });
export function wetFace(f) { const hr = f.hr, m = decal(wetTex, { opacity: 0, roughness: 0.1, side: THREE.FrontSide });      // the round head: a thin shell over the front of the face
  const p = mesh(new THREE.SphereGeometry(hr * 1.018, 28, 16, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.2, Math.PI * 0.55), m, { s: [1, 1.06, 0.98], to: f.head, cast: false, recv: false }); p.visible = false;
  return { set: (k) => { m.opacity = clamp(k); p.visible = k > 0.01; } }; }

// ===================================================================================== the cast (Talewend's own, ../kit/cast.js)
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), dad = person(CAST.dad), dadN = person(CAST.dadNight);
export const boy = person({ h: 1.36, hr: 0.136, skin: 0xCB926C, hair: 0x33241B, style: 'short', top: 0x34506E, bottom: 0x4A3B30, feet: 0x5B4A3F, hem: true, collar: true, cuff: true });      // Dad at ten
export const WET = { kid: wetFace(kid), bro: wetFace(bro), dad: wetFace(dad), boy: wetFace(boy), dadN: wetFace(dadN), sis: wetFace(sis) };
// Mr. Gleam (invented): the landlord who owns our street. Tall and thin, a mint suit, a red bow tie, a straw boater, a beaming grin.
const GLEAMDEF = { h: 1.96, hr: 0.136, skin: 0xEBC3A5, hair: 0xE6E1D8, brow: 0x8A847C, style: 'short', top: 0x63B89C, bottom: 0x3E7A6A, feet: 0x2A2A30, collar: 0xFFFFFF, buttons: 0xE8C35A, cuff: true, sw: 0.22, cheek: 0xE88A7A };
export const gleam = person(GLEAMDEF);
{ const hr = gleam.hr, straw = soft(0xE2C27A, { roughness: 0.8 }), g = grp({ p: [0, hr * 0.74, -hr * 0.06], r: [-0.12, 0, 0.04], to: gleam.head });          // the boater sits on the round head, over the hair
  cyl(hr * 1.62, hr * 1.62, hr * 0.07, straw, { p: [0, 0, 0], to: g }, 32); cyl(hr * 1.0, hr * 1.04, hr * 0.5, straw, { p: [0, hr * 0.27, 0], to: g }, 28); cyl(hr * 1.045, hr * 1.06, hr * 0.15, soft(0xC8323E), { p: [0, hr * 0.12, 0], to: g }, 28);
  const tl = gleam.torsoLen, bw = grp({ p: [0, tl * 0.95, gleam.def.sw * 0.5], to: gleam.body }); const red = soft(0xC8323E, { roughness: 0.5 }); for (const s of [-1, 1]) rbox(0.08, 0.06, 0.03, red, { p: [s * 0.045, 0, 0], r: [0, 0, s * 0.25], to: bw, rad: 0.01 }); rbox(0.03, 0.035, 0.035, red, { to: bw, rad: 0.008 }); }
// the baker (invented, a neighbour): white jacket and a tall white hat
export const baker = person({ h: 1.64, hr: 0.14, skin: 0xC88E6A, hair: 0x2A1C14, style: 'lowbun', top: 0xF4F0E6, bottom: 0x4A4A58, feet: 0x3A2E26, collar: 0xF4F0E6, buttons: 0xC9C2B4, cuff: true, skirt: 0.32, skirtColor: 0x4A4A58, tights: 0x5A5260 });
{ const hr = baker.hr, wh = soft(0xFAF8F2, { roughness: 0.9 }), g = grp({ p: [0, hr * 0.62, -hr * 0.05], r: [-0.1, 0, 0], to: baker.head }); cyl(hr * 0.98, hr * 1.0, hr * 0.5, wh, { p: [0, hr * 0.2, 0], to: g }, 24); sph(hr * 1.12, wh, { p: [0, hr * 0.72, 0], s: [1, 0.72, 1], to: g }); }
// a neighbour across the street (invented; he writes his name after the baker): a plum cardigan, grey hair
export const nbr = person({ h: 1.72, hr: 0.142, skin: 0xE8B89A, hair: 0x6A6A70, style: 'short', top: 0x6A2E3A, bottom: 0x2E2F38, feet: 0x1C1C22, open: 0xE6DCC8, cuff: true, sw: 0.29 });
// the neighbours on our street (round cast): a handful, each at his own gate
const TOWNDEF = [
  { h: 1.74, hr: 0.142, skin: 0xC99A78, hair: 0xB9B4AC, style: 'short', top: 0x8C5A3C, bottom: 0x4A4A52, feet: 0x3A2E26, collar: true, cuff: true, sw: 0.27 },
  CAST.lady, CAST.teacher, CAST.classmate, CAST.grandma,
  { h: 1.80, hr: 0.142, skin: 0x8E5E44, hair: 0x1E1612, style: 'short', top: 0xD9A23A, bottom: 0x3A4258, feet: 0x2A221C, hem: true, cuff: true, sw: 0.26 },
  { h: 1.66, hr: 0.14, skin: 0xF0C8A8, hair: 0xB5502E, style: 'lowbun', top: 0x3E7A6A, bottom: 0x2E4A44, feet: 0x3A2E26, skirt: 0.32, skirtColor: 0x2E4A44, tights: 0x5A5260, collar: 0xE8DFD0, cuff: true },
  { h: 1.2, hr: 0.13, skin: 0xC99A78, hair: 0xD9B45A, style: 'pigtails', top: 0x5A8AC8, bottom: 0x3A4258, feet: 0xE6DCCB, collar: 0xEFE6D4, cuff: true, legK: 0.41, torsoK: 0.34 },
  { h: 1.76, hr: 0.142, skin: 0xD9A27C, hair: 0x4A3324, style: 'short', beard: 0x4A3324, top: 0xF2EEE4, bottom: 0xD9D4C8, feet: 0x5B4A3F, buttons: 0xC9C2B4, cuff: true, sw: 0.28 },
];
export const town = TOWNDEF.map((d) => person(d));
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
// the puppy parade: three puppies with bows
export const pups = [0xC9A27A, 0x3A2E2A, 0xE8DCC8].map((c, i) => { const d = dog({ coat: c, grey: c, s: 0.55, headK: 1.15 }); const bw = grp({ to: d.collarMount }); const m = soft([0xC8323E, 0x3E78B8, 0xE0A020][i], { roughness: 0.5 }); for (const s of [-1, 1]) rbox(0.07, 0.05, 0.02, m, { p: [s * 0.04, 0.0, 0.1], r: [0, 0, s * 0.3], to: bw, rad: 0.008 }); rbox(0.03, 0.03, 0.03, m, { p: [0, 0, 0.1], to: bw, rad: 0.006 }); return d; });
// the sister's swimming cap and goggles (head props from headSize)
export const SWIM = (() => { const hr = sis.hr, g = grp({ to: sis.head }), pink = soft(0xE8689A, { roughness: 0.4 });      // the round head: a cap over the top and back (the face stays clear), the goggles pushed up on the forehead
  const cap = grp({ r: [-0.36, 0, 0], to: g }); mesh(new THREE.SphereGeometry(hr * 1.12, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), pink, { s: [1.02, 1.08, 1.02], to: cap });
  const bl = soft(0x3EA8D8, { roughness: 0.15, metalness: 0.2 }), dk = soft(0x2A2A30);
  for (const s of [-1, 1]) { const lens = grp({ p: [s * hr * 0.32, hr * 0.74, hr * 0.78], r: [-0.75, s * 0.25, 0], to: g }); mesh(new THREE.TorusGeometry(hr * 0.17, hr * 0.05, 8, 18), dk, { to: lens, cast: false }); mesh(new THREE.CircleGeometry(hr * 0.16, 18), bl, { p: [0, 0, hr * 0.01], to: lens, cast: false }); }
  g.visible = false; return g; })();
// faces (shorthand)
export const FX = {
  calm: { lid: 0.12, smile: 0.1 }, wide: { wide: 1, brow: 1.4, gape: 0.35, round: 0.7 }, gasp: { wide: 1, brow: 2.0, gape: 0.75, round: 0.5 }, grin: { smile: 0.9, gape: 0.4, brow: 0.5 }, laugh: { joy: 1, smile: 1, gape: 0.8, brow: 0.6 },
  smug: { lid: 0.45, smile: 0.55, brow: -0.2, browIn: -0.5 }, stern: { lid: 0.35, squint: 0.4, brow: -0.3, browIn: -0.9, smile: -0.5 }, worry: { wide: 0.5, brow: 1.0, browIn: 0.9, smile: -0.4 },
  soft: { lid: 0.2, smile: 0.5, brow: 0.3, browIn: 0.3 }, sleep: { lid: 1, open: 0.5 }, sob: { lid: 0.55, browIn: 1.3, brow: 1.1, smile: -0.8, gape: 0.4, round: 0.3, tear: 1 },
  wobble: { wide: 0.4, browIn: 1.2, brow: 1.2, smile: -0.7, lid: 0.25 }, fake: { smile: 1, gape: 0.35, wide: 0.6, brow: 1.0 }, beam: { smile: 1, gape: 0.45, lid: 0.15, brow: 0.7, cheek: 1 },
  silly: { squint: 0.7, lid: 0.3, gape: 0.5, tongue: 1, smile: 0.6, brow: 1.6 },
};
export const fx = (name, more = {}) => Object.assign({}, FX[name], more);
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
export const ROUND = (d) => d * lerp(0.72, 0.9, clamp((d - 1.5) / 0.8));        // story 6's camera distances were set for the wider block heads (kit_block/README.md: about 1.45 times)
export function orbit(f, dist, yaw = 0, dy = 0, o = {}) { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw, k = o.k ?? 0, d = ROUND(dist) * (1 - 0.08 * k);
  const p = V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), l = h.clone().add(o.off ?? V(0, o.ly ?? -0.04, 0)); aim(cam, p, l); }
export const inHand = (f, which, obj, dir = V(0, 1, 0), off = V(0, 0, 0)) => { f.root.updateMatrixWorld(true); const hp = f.handPos(which).add(off); (f.root.parent).add(obj.g ?? obj); (obj.g ?? obj).position.copy(hp); (obj.g ?? obj).quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); return hp; };

// ===================================================================================== small props
// the smile ruler: a wooden ruler with a painted smile and ticks; origin at the held end, it runs up local +y
const rulerTex = canvasTex(96, 768, (g, w, h) => { g.fillStyle = '#E9C98A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5A3A1E'; g.lineWidth = 3; for (let y = 120; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(y % 130 < 26 ? 40 : 22, y); g.stroke(); }
  g.save(); g.translate(w / 2 + 12, h * 0.62); g.strokeStyle = '#C8323E'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(0, -110, 120, 0.25 * PI, 0.75 * PI); g.stroke(); g.restore();
  g.fillStyle = '#5A3A1E'; g.font = '800 34px "Inter"'; g.save(); g.translate(w / 2 + 14, 300); g.rotate(-PI / 2); g.textAlign = 'center'; g.fillText('SMILE', 0, 0); g.restore(); });
export const RULER = (() => { const g = grp(); rbox(0.05, 0.42, 0.008, texMat(rulerTex, { roughness: 0.7 }), { p: [0, 0.21, 0], to: g, rad: 0.003 }); rbox(0.03, 0.08, 0.03, soft(0x8A5E3C), { p: [0, 0.0, 0], to: g, rad: 0.008 }); return g; })();
export const CHALK = (() => { const g = grp(); cyl(0.008, 0.008, 0.07, soft(0xFAF8F0), { p: [0, 0.035, 0], to: g }, 8); return g; })();
export const SPONGE = (() => { const g = grp(); rbox(0.12, 0.05, 0.07, soft(0x7A5A3A, { roughness: 1 }), { p: [0, 0.03, 0], to: g, rad: 0.01 }); rbox(0.12, 0.012, 0.07, soft(0xE8E4DA), { p: [0, 0.0, 0], to: g, rad: 0.004 }); return g; })();
// Dad's armchairs (green velvet), the brother's tablet, the backpack, soup, tissues, suitcases
const armchair = (c = 0x4E6A4A) => { const g = grp(), m = soft(c, { roughness: 0.95 }), wd = soft(0x4A3324); rbox(0.84, 0.2, 0.74, m, { p: [0, 0.44, 0.02], to: g, rad: 0.06 }); rbox(0.84, 0.72, 0.18, m, { p: [0, 0.8, -0.3], r: [-0.12, 0, 0], to: g, rad: 0.07 });
  for (const s of [-1, 1]) rbox(0.16, 0.34, 0.74, m, { p: [s * 0.36, 0.6, 0.02], to: g, rad: 0.06 }); rbox(0.86, 0.28, 0.72, m, { p: [0, 0.2, 0.02], to: g, rad: 0.04 }); for (const [x, z] of [[-0.36, -0.3], [0.36, -0.3], [-0.36, 0.32], [0.36, 0.32]]) cyl(0.025, 0.02, 0.08, wd, { p: [x, 0.04, z], to: g }, 8); return g; };
export const ARM1 = armchair(0x4E6A4A), ARM2 = armchair(0x7A4A3A);
const tabTex = canvasTex(400, 280, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#F2A65A'); gr.addColorStop(0.6, '#E06A5A'); gr.addColorStop(1, '#5A3A6A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE6A0'; g.beginPath(); g.arc(w * 0.62, h * 0.62, 46, 0, 7); g.fill();
  g.fillStyle = '#2A1E30'; g.beginPath(); g.ellipse(w / 2, h + 40, w * 0.7, 110, 0, 0, 7); g.fill(); g.fillRect(w * 0.26, h * 0.5, 30, 50); g.beginPath(); g.arc(w * 0.28, h * 0.5, 22, 0, 7); g.fill(); g.fillRect(w * 0.36, h * 0.6, 36, 22); g.beginPath(); g.arc(w * 0.42, h * 0.58, 15, 0, 7); g.fill(); });
export const TAB = (() => { const g = grp(); rbox(0.26, 0.18, 0.012, soft(0x23262E), { to: g, rad: 0.01 }); plane(0.235, 0.16, new THREE.MeshBasicMaterial({ map: tabTex }), { p: [0, 0, 0.0065], to: g }); const l = new THREE.PointLight(0xFFB070, 0, 1.4, 1.6); l.position.set(0, 0, 0.25); g.add(l); return { g, l }; })();
export const PACK = (() => { const g = grp(), m = soft(0x3E8A8A, { roughness: 0.8 }); rbox(0.34, 0.42, 0.16, m, { p: [0, 0.21, 0], to: g, rad: 0.05 }); rbox(0.3, 0.16, 0.06, soft(0x2E6E6E), { p: [0, 0.12, 0.09], to: g, rad: 0.03 }); rbox(0.34, 0.14, 0.18, soft(0x2E6E6E), { p: [0, 0.4, 0.01], r: [0.15, 0, 0], to: g, rad: 0.04 }); return g; })();
const bowl = () => { const g = grp(); lathe([[0, 0], [0.06, 0], [0.1, 0.03], [0.11, 0.075], [0.105, 0.078], [0.095, 0.035], [0, 0.01]], soft(0xF2EEE4, { roughness: 0.35 }), { to: g }, 28); cyl(0.098, 0.098, 0.004, soft(0xE0782E, { roughness: 0.4 }), { p: [0, 0.06, 0], to: g }, 24); return g; };
export const BOWL1 = bowl(), BOWL2 = bowl(), SPOON = (() => { const g = grp(), st = soft(0xC9CED6, { roughness: 0.25, metalness: 0.8 }); cap(0.006, 0.15, st, { p: [0, 0.075, 0], to: g }); sph(0.022, st, { p: [0, 0.17, 0], s: [1, 1.4, 0.4], to: g }); return g; })();
export const TISSUE = (() => { const g = grp(); rbox(0.1, 0.12, 0.02, soft(0xFAFAF6, { roughness: 1 }), { p: [0, 0.06, 0], r: [0, 0, 0.2], to: g, rad: 0.01 }); return g; })();
export const CASES = [0, 1, 2].map((i) => { const g = grp(), m = soft([0x7A4A2E, 0x3E5A7A, 0x8A3A3A][i], { roughness: 0.7 }); rbox(0.42, 0.3, 0.14, m, { p: [0, 0.15, 0], to: g, rad: 0.03 }); mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 12, PI), soft(0x2A2226), { p: [0, 0.3, 0], to: g }); return g; });
export const MBOX = [0, 1, 2, 3].map((i) => cardBox([0.6, 0.5, 0.56, 0.46][i], [0.46, 0.4, 0.42, 0.36][i], [0.5, 0.42, 0.46, 0.4][i], { seed: 20 + i, open: i === 1 }));

// ===================================================================================== the kitchen (kit) by day: sun through the window, warm and bright. sunset(k) turns the window and the light orange.
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c) => (c.visible = false));
const pendant = KT.scene.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01)));
const skyTex = canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const sunsetTex = canvasTex(64, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6A5AA8'); gr.addColorStop(0.45, '#F08A5A'); gr.addColorStop(0.75, '#FFC46A'); gr.addColorStop(1, '#FFE2A0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF0C0'; c.beginPath(); c.arc(w * 0.6, h * 0.72, 9, 0, 7); c.fill(); });
const winDay = new THREE.MeshBasicMaterial({ map: skyTex, fog: false }), winSet = new THREE.MeshBasicMaterial({ map: sunsetTex, fog: false }); KT.win.material = winDay;
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFC8' : '#C9B48E'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
plane(5, 5, texMat(tileTex, { roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene });
for (const s of [-1, 1]) rbox(0.34, 1.2, 0.06, soft(0xE8B84A, { roughness: 1 }), { p: [s * 0.86, 1.62, -2.4], to: KT.scene, rad: 0.03 }); rbox(2.1, 0.07, 0.07, soft(0x8A5E3C), { p: [0, 2.24, -2.4], to: KT.scene, rad: 0.02 });
{ const pot = grp({ p: [0.35, 0.945, -2.2], to: KT.scene }); cyl(0.07, 0.055, 0.11, soft(0xB5603A), { p: [0, 0.055, 0], to: pot }, 14); for (let i = 0; i < 5; i++) sph(0.06, soft(0x4E8A4A, { roughness: 1 }), { p: [Math.cos(i * 1.3) * 0.05, 0.16 + (i % 2) * 0.05, Math.sin(i * 1.3) * 0.05], s: [1, 1.2, 1], to: pot }); }
// story 2's freezer with the cookie tin (the running gag): the fridge stands at the left wall, the freezer is its top box
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return g; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xD6E8DE, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  const things = grp({ p: [0, 1.27, 0], to: g }); tin.position.set(-0.14, 0, -0.2); tin.scale.setScalar(0.85); things.add(tin);
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold);
  return { g, door: dr, things, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; } }; })();
const sunKT = KT.sun, hemiKT = KT.scene.userData.hemi;
export const fill = new THREE.PointLight(0xFFE8C8, 0, 6, 1.4), fill2 = new THREE.PointLight(0xFFF2E0, 0, 7, 1.4);
// ktDay(o): the kitchen by day. o.fridge 0..1 opens the freezer, o.cold its light; o.sunset 0..1 the evening window
export function ktDay(o = {}) { const s = KT.scene, ss = o.sunset ?? 0; look.vig = 0; pendant.forEach((m) => (m.visible = false)); KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0);
  KT.win.material = ss > 0.5 ? winSet : winDay; sunKT.intensity = o.sun ?? 240; sunKT.color.set(0xFFE8C0).lerp(new THREE.Color(0xFF9A50), ss); hemiKT.intensity = o.hemi ?? 2.5; hemiKT.color.set(0xFFF3DC).lerp(new THREE.Color(0xFFC890), ss); hemiKT.groundColor.set(0x9A7A58);
  s.background.set(0xE8D9B8); s.fog.color.set(0xE8D9B8); s.fog.density = 0.004;
  into(KT, fill, fill2); fill.position.set(...(o.fill ?? [0.6, 1.7, 1.9])); fill.intensity = o.fi ?? 9; fill.color.set(0xFFE8C8).lerp(new THREE.Color(0xFFB070), ss); fill2.position.set(...(o.fill2 ?? [-1.2, 1.9, 0.9])); fill2.intensity = o.fi2 ?? 6; }
export const TABLE_Y = 0.772;

// ===================================================================================== the bedroom (kit) at night: the brother's sad movie
export const KB = bedroom();
KB.shut.forEach((b) => (b.visible = false));
export function kb(t, o = {}) { look.vig = 1; KB.lamp.on(o.lamp ?? 1, 12); KB.dust.userData.drift(t); KB.door.g.rotation.y = PI / 2 - (o.door ?? 0.26); KB.peek.visible = false; KB.key.intensity = o.hall ?? 140; KB.moonSpot.intensity = o.moon ?? 60; KB.hemi.intensity = o.hemi ?? 2.2;
  KB.scene.background.set(0x2A2030); KB.scene.fog.color.copy(KB.scene.background); into(KB, fill); fill.position.set(...(o.fill ?? [0.6, 2.0, -0.4])); fill.intensity = o.fi ?? 6; }

// ===================================================================================== the upstairs hall, the house outside, the keeping shelves (kit)
export const HL = hall();
export function hl(t, o = {}) { look.vig = 1; const s = HL.scene, hemi = s.userData.hemi; HL.bro(0, 0); HL.keyhole(0); HL.dust.userData.drift(t);
  HL.sconce.l.intensity = o.sconce ?? 2.6; HL.sconce.h.material.opacity = 0.4; hemi.intensity = o.hemi ?? 2.0; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 170; s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.035; }
export const EX = exterior();
export function exNight(o = {}) { look.vig = 1; EX.day(0); EX.H.all(0); EX.H.lit(o.win ?? 3, o.lit ?? 1, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 1.5; }
export const KS = keepShelf();

// ===================================================================================== the stairs and the front door (kit): at night (Dad's armchairs) and by day (the knock, moving day)
export const DS = downstairs();
const dsOutside = DS.scene.children.find((m) => m.isMesh && Math.abs(m.position.z - 3.25) < 0.01); const dsNightMat = dsOutside.material; const dsDayMat = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
dsOutside.position.z = 4.6; dsOutside.scale.set(2.2, 1.6, 1);
plane(8, 4, soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [0, -0.002, 5.0], to: DS.scene });
ARM1.position.set(0.95, 0, 0.45); ARM1.rotation.y = -0.3; ARM2.position.set(-0.1, 0, 0.85); ARM2.rotation.y = 0.3; DS.scene.add(ARM1, ARM2);
export const lampDS = new THREE.PointLight(0xFFC890, 0, 4.5, 1.4); lampDS.position.set(0.2, 1.6, 1.6); DS.scene.add(lampDS);
// ds(t, o): o.night true for midnight (a warm reading lamp on Dad's chairs), else a bright morning. o.open swings the front door.
export function ds(t, o = {}) { const s = DS.scene, hemi = s.userData.hemi; DS.dust.userData.drift(t); DS.door.g.rotation.y = PI - (o.open ?? 0) * 1.45;
  if (o.night) { look.vig = 1; dsOutside.material = dsNightMat; dsOutside.visible = false; if (DS.door.pane) DS.door.pane.material.color.set(0x5E7BC8); DS.paneLight.color.set(P.moon); DS.paneLight.intensity = 110; DS.up.l.intensity = 9; DS.moon.intensity = 0.5; hemi.intensity = o.hemi ?? 1.9; hemi.color.set(0x4A66C0); hemi.groundColor.set(0x1A1E30); s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.03; lampDS.intensity = o.lamp ?? 9; }
  else { look.vig = 0; dsOutside.material = dsDayMat; dsOutside.visible = true; if (DS.door.pane) DS.door.pane.material.color.set(0xDCEEFF); DS.paneLight.color.set(0xFFE8C0); DS.paneLight.intensity = o.sun ?? 260; DS.up.l.intensity = 6; DS.moon.intensity = 0; hemi.intensity = o.hemi ?? 2.6; hemi.color.set(0xFFF0DA); hemi.groundColor.set(0x8A6E50); s.background.set(0xC9B79A); s.fog.color.set(0xC9B79A); s.fog.density = 0.004; lampDS.intensity = 0; }
  ARM1.visible = ARM2.visible = o.chairs ?? !!o.night; MBOX.forEach((b) => (b.visible = !!o.boxes)); if (o.boxes) MBOX.forEach((b) => { if (!b.parent) s.add(b); });
  into(DS, fill, fill2); fill.position.set(...(o.fill ?? [0.5, 1.7, 0.6])); fill.intensity = o.fi ?? 8; fill2.position.set(...(o.fill2 ?? [-0.3, 1.5, 2.4])); fill2.intensity = o.fi2 ?? 5; }
MBOX.forEach((b, i) => { b.position.set([-0.45, 0.6, -0.7, 0.75][i], [0, 0, 0, 0][i], [1.15, 1.3, 0.5, 0.6][i]); b.rotation.y = [0.2, -0.15, 0.4, -0.3][i]; });

// ===================================================================================== OUR STREET (replaces story 6's town square): our house (the kit's house, the look of stories 1 to 4) in the middle of a row
// of houses, picket fences and gates, a quiet street, round trees, balloons on the gateposts on Smile Day. Mr. Gleam's Frown Board stands on an easel
// in the street at our gate. Coordinates keep story 6's stage: the family near the origin, the neighbours behind them at their gates (z about -3.5).
// The Frown Board: a chalk slate. "Frown Board" on top, then names (trades and nicknames) with tally marks, in chalk handwriting. No rule on it.
// set(rows, erase): erase 0..1 wipes the whole slate clean from left to right ("Then he erased the rule"). Textures are cached per state key.
const boardCache = {};
export const BOARD_ROWS = { start: [['Gardener', 1], ['Tailor', 1], ['Drip', 2]], dad: [['Gardener', 1], ['Tailor', 1], ['Drip', 2], ['Dad', 1]] };
const FULL = [['Gardener', 1], ['Tailor', 1], ['Drip', 2], ['Dad', 1], ['Baker', 1], ['Grocer', 1], ['Teacher', 1], ['Mailman', 1], ['Nurse', 1], ['Barber', 1], ['Painter', 1], ['Drummer', 1], ['Florist', 1], ['Mr. Gleam', 1]];
export function boardRows(n) { return FULL.slice(0, n); }
const Y0 = 330;
function boardTex(rows, erase, old) { const key = rows.map((r) => r.join(':')).join('|') + '#' + erase.toFixed(2) + (old ? 'o' : ''); if (boardCache[key]) return boardCache[key];
  const tex = canvasTex(1024, 1320, (g, w, h) => { g.fillStyle = '#2B3A36'; g.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(230,236,226,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 30 + r() * 110, 2 + r() * 3); }
    const chalk = (txt, x, y, size, col = 'rgba(244,242,232,0.94)', al = 'center') => { g.textAlign = al; g.textBaseline = 'middle'; g.font = `italic 700 ${size}px "Crimson Text"`; g.fillStyle = col; g.fillText(txt, x, y); g.globalAlpha = 0.25; g.fillText(txt, x + 2, y + 1); g.globalAlpha = 1; };
    chalk('Frown Board', w / 2, 150, 150, 'rgba(246,206,196,0.95)');
    g.strokeStyle = 'rgba(244,242,232,0.75)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(120, 248); g.quadraticCurveTo(w / 2, 262, w - 120, 244); g.stroke();
    const two = rows.length > 6, rh = two ? 132 : 150, colW = two ? w / 2 : w;
    rows.forEach(([nm, n], i) => { const c = two ? (i < Math.ceil(rows.length / 2) ? 0 : 1) : 0, ri = two ? i - c * Math.ceil(rows.length / 2) : i, x0 = c * colW + (two ? 50 : 150), y = Y0 + 40 + ri * rh;
      g.textAlign = 'left'; const sz = two ? 74 : 96; g.font = `italic 700 ${sz}px "Crimson Text"`; chalk(nm, x0, y, sz, nm === 'Drip' || nm === 'Dad' ? 'rgba(255,226,160,0.97)' : 'rgba(244,242,232,0.94)', 'left'); const tw = g.measureText(nm).width;
      g.strokeStyle = 'rgba(244,242,232,0.92)'; g.lineWidth = 9; for (let k = 0; k < n; k++) { const tx = x0 + tw + 40 + k * 30; g.beginPath(); g.moveTo(tx, y - 32); g.lineTo(tx + 5, y + 30); g.stroke(); } });
    if (erase > 0) { g.save(); g.beginPath(); g.rect(0, 0, 20 + (w - 20) * erase, h); g.clip(); g.fillStyle = '#33433E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(236,240,230,${0.04 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * w, r() * h, 90 + r() * 160, 30 + r() * 40, (r() - 0.5) * 0.6, 0, 7); g.fill(); } g.restore(); } });
  boardCache[key] = tex; return tex; }
export const BOARD = (() => { const g = grp(), wood = soft(0x6B4A33, { roughness: 0.8 }), m = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  rbox(1.5, 1.92, 0.06, wood, { p: [0, 1.62, -0.02], to: g, rad: 0.02 }); plane(1.4, 1.8, m, { p: [0, 1.62, 0.014], to: g });
  for (const s of [-1, 1]) rbox(0.07, 2.7, 0.07, wood, { p: [s * 0.6, 1.3, -0.12], r: [0.08, 0, 0], to: g, rad: 0.015 }); rbox(0.07, 2.4, 0.07, wood, { p: [0, 1.15, -0.55], r: [-0.3, 0, 0], to: g, rad: 0.015 }); rbox(1.5, 0.06, 0.12, wood, { p: [0, 0.68, 0.04], to: g, rad: 0.015 });
  const B = { g, set: (rows, erase = 0, old = false) => { m.map = boardTex(rows, erase, old); m.needsUpdate = true; return B; }, WRITE: (i, n) => { const two = n > 6, rh = two ? 132 : 150, c = two ? (i < Math.ceil(n / 2) ? 0 : 1) : 0, ri = two ? i - c * Math.ceil(n / 2) : i; return V(-0.7 + (c * 512 + (two ? 50 : 150) + 140) / 1024 * 1.4, 1.62 + 0.9 - (Y0 + 40 + ri * rh) / 1320 * 1.8, 0.03); } };
  return B.set(BOARD_ROWS.start); })();
const roadTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#A9A399'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 2600; i++) { const v = 150 + r() * 40; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [24, 3] });
const lawnTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7E9E58'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${90 + r() * 50},${130 + r() * 40},${60 + r() * 30},0.5)`; g.fillRect(r() * w, r() * h, 2, 4); } }, { repeat: [30, 6] });
const BALLOONS = [];
export const STREET = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0xC4DCEE); s.fog = new THREE.FogExp2(0xD2E2EE, 0.014); const hemi = new THREE.HemisphereLight(0xFFF6E6, 0x8A9A6A, 1.7); s.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFE8C0, 2.1); sun.position.set(-5, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -5; sc.near = 0.5; sc.far = 40; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; s.add(sun); sun.target.position.set(0, 0.5, -1); s.add(sun.target);
  const back = new THREE.DirectionalLight(0xDCEBFF, 1.0); back.position.set(3, 6, -8); s.add(back);
  plane(120, 80, texMat(lawnTex, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [0, -0.01, 0], to: s });                                                   // lawns
  plane(120, 6.6, texMat(roadTex, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [0, 0.002, 0.3], to: s });                                               // the street, z -3.0 .. 3.6
  for (const [z0, z1] of [[-4.25, -3.0], [3.6, 4.85]]) { plane(120, z1 - z0, soft(0xD3CCBE, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [0, 0.008, (z0 + z1) / 2], to: s }); box(120, 0.08, 0.12, soft(0xC2BAAA), { p: [0, 0.04, z0 < 0 ? -3.0 : 3.6], to: s }); }
  // the far row: our house in the middle (the kit's house in its own colours), neighbours left and right; each with a fence, a gate and a path
  const far = [[-15, 0xE9D2B0, 0x8A4A3A], [-7.5, 0xD6E2CE, 0x4A5A6A], [0, null, null], [7.5, 0xF0DDB8, 0x7A4A3A], [15, 0xDCD0E2, 0x4A4A5A]];
  far.forEach(([x, wc, rc]) => { const hh = x === 0 ? houseOut() : houseOut({ wall: wc, trim: 0xFFF8EA, roof: rc, door: 0x6B4A33 }); hh.g.position.set(x, 0, -9.7); hh.g.scale.setScalar(0.85); s.add(hh.g); hh.all(0.08, 0xFFE2B0);
    fence(s, x - 3.5, x + 3.5, -4.3, { color: x === 0 ? 0xC9CED8 : 0xF2EEE4, gate: [x - 0.6, x + 0.6] }); plane(1.2, 2.6, soft(0xC9BFAE, { roughness: 1 }), { r: [-PI / 2, 0, 0], p: [x, 0.006, -5.6], to: s }); });
  // the near row (seen in reverse shots), facing the street
  [[-11.2, 0xE8D8B8, 0x8A4A3A], [-3.7, 0xCFE0E8, 0x5A4A3A], [3.8, 0xE9C9A0, 0x9A4A3A], [11.3, 0xD9C8E0, 0x4A4A5A]].forEach(([x, wc, rc]) => { const hh = houseOut({ wall: wc, trim: 0xFFF8EA, roof: rc, door: 0x6B4A33 }); hh.g.position.set(x, 0, 11.6); hh.g.rotation.y = PI; hh.g.scale.setScalar(0.85); s.add(hh.g); hh.all(0.08, 0xFFE2B0);
    const f = grp({ p: [0, 0, 0], to: s }); fence(f, x - 3.5, x + 3.5, 0, { color: 0xF2EEE4, gate: [x - 0.6, x + 0.6] }); f.position.z = 5.35; f.rotation.y = 0; });
  // round trees between the houses
  for (const [x, z, k] of [[-11.25, -6.2, 1], [-3.75, -6.0, 0.9], [3.75, -6.1, 1.05], [11.25, -6.0, 0.95], [-7.5, 7.0, 1], [7.6, 7.2, 0.9], [0, 7.4, 1.1], [-19, -5.5, 1], [19, -5.5, 1]]) { const tr = grp({ p: [x, 0, z], to: s }); tr.scale.setScalar(k);
    cyl(0.13, 0.17, 1.6, soft(0x6B4A33), { p: [0, 0.8, 0], to: tr }, 10); sph(1.05, soft(0x6FA85A, { roughness: 1 }), { p: [0, 2.35, 0], s: [1, 1.08, 1], to: tr }); sph(0.7, soft(0x7DB866, { roughness: 1 }), { p: [0.55, 2.0, 0.35], to: tr }); sph(0.65, soft(0x649A50, { roughness: 1 }), { p: [-0.5, 2.1, -0.2], to: tr }); }
  // balloons tied to the gateposts (Smile Day only; no words on them)
  const cols = [0xE8689A, 0xF2C14A, 0x6FB0E0, 0x8CC870, 0xF0E6D2];
  for (const [x, z] of [[-6.9, -4.3], [8.1, -4.3], [-14.4, -4.3], [14.4, -4.3], [-4.3, 5.35], [3.2, 5.35]]) { const b = grp({ p: [x, 1.2, z], to: s }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x, hgt = 0.9 + 0.18 * i, bx = 0.16 * Math.cos(a), bz = 0.16 * Math.sin(a);
    sph(0.16, soft(cols[(i + Math.round(x)) % 5 < 0 ? 0 : (i + Math.round(Math.abs(x))) % 5], { roughness: 0.35 }), { p: [bx, hgt, bz], s: [1, 1.18, 1], to: b }); cyl(0.003, 0.003, hgt - 0.16, soft(0xF4F2EA), { p: [bx / 2, (hgt - 0.16) / 2, bz / 2], r: [bz * 0.8, 0, -bx * 0.8], to: b, cast: false }, 4); } BALLOONS.push(b); }
  // Mr. Gleam's Frown Board on its easel, in the street at our gate (stage left)
  BOARD.g.position.set(-1.7, 0, -1.4); BOARD.g.rotation.y = 0.35; s.add(BOARD.g);
  return { scene: s, hemi, sun, back, EXIT: V(9, 0, 1.2) }; })();
// street(o): o.sunset 0..1 the evening light (line 32); o.party 0/1 shows the Smile Day balloons (default on); o.sepia handled by the shot (paint filter)
export function street(o = {}) { const ss = o.sunset ?? 0; look.vig = ss > 0.5 ? 1 : 0; const S = STREET; BALLOONS.forEach((b) => (b.visible = o.party ?? true));
  S.sun.color.set(0xFFE8C0).lerp(new THREE.Color(0xFF9A50), ss); S.sun.intensity = lerp(2.1, 1.6, ss); S.sun.position.set(lerp(-5, -9, ss), lerp(10, 3.5, ss), 7);
  S.hemi.intensity = lerp(1.7, 1.3, ss); S.hemi.color.set(0xFFF6E6).lerp(new THREE.Color(0xFFC08A), ss); S.scene.background.set(0xC4DCEE).lerp(new THREE.Color(0xF2A070), ss); S.scene.fog.color.copy(S.scene.background); into(S, fill); fill.position.set(...(o.fill ?? [0, 2.2, 3])); fill.intensity = o.fi ?? 0; }
// the neighbours, each at his own gate on the far pavement (a handful, loose, never in rows); mood: a face name or a function (f, i) -> pose
export const CROWD = [[-5.4, -3.55, 0.25], [-3.1, -3.3, 0.1], [2.5, -3.45, -0.15], [4.3, -3.7, -0.3], [6.4, -3.35, -0.35], [-7.6, -3.6, 0.4]];
export function crowd(t, o = {}) { const who = [town[0], town[1], town[2], town[3], town[4], town[5]]; const mood = o.mood ?? 'fake';
  who.forEach((f, i) => { const [x, z, ry] = CROWD[i]; into(STREET, f); const ph = t * 4 + i * 1.7; f.at(x, 0, z, ry + (o.turn ?? 0)).pose(Object.assign({ head: [0.05 * Math.sin(ph * 0.4), 0.05, 0], armL: { f: 0.2, o: 0.15, e: 0.3 + 0.2 * (i % 2) }, armR: { f: 0.2 + 0.4 * (i % 3 === 0), o: 0.15, e: 0.3 + 0.6 * (i % 3 === 0) } }, typeof mood === 'function' ? mood(f, i, ph) : FX[mood])); });
  if (o.nbr !== false) { into(STREET, nbr); nbr.at(1.25, 0, -2.45, -0.25).pose(Object.assign({ head: [0, 0.05, 0] }, typeof mood === 'function' ? mood(nbr, 9, t) : FX[mood])); }
  if (o.baker !== false) { into(STREET, baker); baker.at(-0.55, 0, -2.6, 0.12).pose(Object.assign({ head: [0, 0.05, 0] }, typeof mood === 'function' ? mood(baker, 10, t) : FX[mood])); } return who; }
// the family's places on the street (the brother in the middle, Dad right behind him)
export const FAM = { bro: [0.2, 0, 0.4, 0.0], dad: [0.62, 0, -0.12, -0.18], mom: [-0.62, 0, 0.3, 0.25], sis: [-0.3, 0, 0.75, 0.15], kid: [0.95, 0, 0.55, -0.3], mabel: [-0.15, 0, 0.95, 0.3], gleam: [1.05, 0, 1.35, -2.35] };
export const everyone = [kid, kidN, bro, sis, mom, dad, dadN, boy, gleam, baker, nbr, mabel, ...pups, ...town, UMB, PUD, fill, fill2, RULER, CHALK, SPONGE, TAB, PACK, BOWL1, BOWL2, SPOON, TISSUE, ...CASES];
window.stageReady = true;
