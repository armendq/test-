// THE HOUSE THAT KEEPS THINGS, story 3: The Key That Fits No Lock (Talewend, fiction). The stage: sets, cast, props and light states.
// The look, the family and the house come from ../kit/. This file adds what only this story needs: the brother's door (lever handle,
// keyhole plate that collects scratches, the KNOCK FIRST sign, his sneakers), his room with the small door hidden in the wall behind
// the bed, the kitchen freezer (story 2's, with the cookie tin), the cat flap, the shed and Dad's car, the night-light, the note.
// Fiction: no real person, place, name, number, year or address on any prop. The note has no name and no date.
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar, key, keyHop } from '../kit/cast.js';
import { bedroom, downstairs, hall, kitchen, exterior, keepShelf, door, wall, frame as doorFrame, cardBox, plankTex, paperTex, STAIR, stepY, stepZ } from '../kit/sets.js';
export { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, grp, canvasTex, glow, camera, aim, project, paint, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS, keyHop, STAIR, stepY, stepZ };

await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('italic 600 58px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;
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
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const brassM = soft(0xD9B45A, { roughness: 0.3, metalness: 0.6, emissive: 0x3A2808, emissiveIntensity: 0.6 });

// ===================================================================================== the cast
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), momN = person(CAST.momNight), dad = person(CAST.dad), dadN = person(CAST.dadNight);
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
export const ky = key({ L: 0.2 });                                        // the hero: the big old brass key
export const kyGold = new THREE.PointLight(P.gold, 0, 1.6, 1.7);         // its own small warm light
export const fill = new THREE.PointLight(0xFFC890, 0, 3.2, 1.6), fill2 = new THREE.PointLight(0x9FB6F2, 0, 4, 1.6);
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
export const kneel = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, f.h * 0.04 - f.legLen * 0.48, z, ry).pose(Object.assign({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 } }, p)); };
export const crouch = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, -f.legLen * 0.42, z, ry).pose(Object.assign({ lean: 0.45, legL: { f: 1.9, k: 2.3, o: 0.2 }, legR: { f: 1.2, k: 2.4, o: 0.2 } }, p)); };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
// lying in bed on the back (head toward -z of the bed), only the head and shoulders above the blanket
export const inBed = (f, x, y, z, p = {}) => { f.legs(false); f.pose(Object.assign({ armL: { f: 0.1, o: 0.15 }, armR: { f: 0.1, o: 0.15 } }, p)); f.root.position.set(x, y, z); f.root.quaternion.setFromEuler(new THREE.Euler(-PI / 2 + (p.sitUp ?? 0), 0, 0)); return f; };

// ===================================================================================== props
// the bike helmet: a rounded shell with vents and a strap, sits on the brother's head
export const helmet = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hr = CAST.brother.hr ?? 0.14;
  mesh(new THREE.SphereGeometry(hr * 1.24, 28, 14, 0, PI * 2, 0, PI * 0.5), m, { s: [1, 0.95, 1.12], to: g });
  for (const x of [-0.5, 0, 0.5]) rbox(hr * 0.16, hr * 0.06, hr * 0.7, d, { p: [x * hr * 0.6, hr * 1.16, -hr * 0.1], to: g, rad: hr * 0.02, cast: false });
  rbox(hr * 1.3, hr * 0.08, hr * 0.3, d, { p: [0, hr * 0.3, hr * 1.12], r: [0.3, 0, 0], to: g, rad: hr * 0.03 });
  for (const s of [-1, 1]) cyl(hr * 0.03, hr * 0.03, hr * 1.2, d, { p: [s * hr * 0.98, -hr * 0.35, 0.02], r: [0, 0, s * 0.1], to: g, cast: false }, 6);
  g.position.set(0, hr * 0.12, -hr * 0.04); return g; })();
export const wearHelmet = (on) => { if (on) bro.head.add(helmet); else if (helmet.parent) helmet.parent.remove(helmet); };
// an oil can: a round body, a long spout (origin at its base)
export const oilCan = (() => { const g = grp(), m = soft(0xB6402E, { roughness: 0.45, metalness: 0.3 }), b = soft(0xC9A250, { roughness: 0.35, metalness: 0.6 });
  cyl(0.05, 0.055, 0.06, m, { p: [0, 0.03, 0], to: g }, 18); mesh(new THREE.ConeGeometry(0.05, 0.05, 18), b, { p: [0, 0.085, 0], to: g }); cyl(0.004, 0.006, 0.17, b, { p: [0, 0.18, 0.03], r: [0.35, 0, 0], to: g }, 8);
  rbox(0.012, 0.05, 0.04, m, { p: [0, 0.05, -0.06], to: g, rad: 0.006 }); const drop = sph(0.006, soft(0x8A6A20, { roughness: 0.1, metalness: 0.4 }), { p: [0, 0.255, 0.065], to: g, cast: false }); return { g, drop }; })();
// the night-light: an old plain one, a cream dome on a plug, no brand. on(k) lights it.
export const nightLight = (() => { const g = grp(), shellM = new THREE.MeshStandardMaterial({ color: 0xF2E6CC, emissive: 0xFFB45A, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.07, 0.09, 0.03, soft(0xE8DFCF, { roughness: 0.6 }), { p: [0, 0, 0], to: g, rad: 0.01 }); mesh(new THREE.SphereGeometry(0.04, 20, 12, 0, PI * 2, 0, PI * 0.5), shellM, { p: [0, 0.0, 0.015], r: [PI / 2, 0, 0], s: [1, 1.2, 1], to: g });
  for (const s of [-1, 1]) box(0.005, 0.005, 0.03, soft(0xC9CED6, { metalness: 0.7, roughness: 0.3 }), { p: [s * 0.012, 0, -0.03], to: g, cast: false });
  rbox(0.02, 0.012, 0.006, soft(0x8A7A66), { p: [0, -0.035, 0.018], to: g, rad: 0.003, cast: false });
  const L = new THREE.PointLight(0xFFB45A, 0, 3.0, 1.5); L.position.set(0, 0, 0.12); g.add(L); const halo = glow(0xFFC27A, 0.5, { p: [0, 0, 0.05], a: 0, to: g });
  return { g, on: (k) => { shellM.emissiveIntensity = 1.6 * k; L.intensity = 3.2 * k; halo.material.opacity = 0.75 * k; } }; })();
// the folded note in the wall
export const foldedNote = (() => { const g = grp(), m = soft(0xE9E1CC, { roughness: 1 }); box(0.1, 0.004, 0.07, m, { to: g }); box(0.1, 0.004, 0.07, soft(0xDDD3BA, { roughness: 1 }), { p: [0.004, 0.005, 0.002], r: [0, 0.04, 0.05], to: g }); return g; })();
// the note full frame: a boy's pencil capitals on lined paper, letter by letter with a little wobble
export const NOTE = ['THIS KEY BELONGS', 'TO WHOEVER SLEEPS', 'HERE NEXT AND IS', 'SCARED OF THE DARK.', 'IT HELPED ME.', "DON'T TELL."];
export const noteTex = canvasTex(1024, 1280, (g, w, h) => { const r = rnd(33); g.fillStyle = '#EFE7D2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  g.strokeStyle = 'rgba(110,140,190,0.35)'; g.lineWidth = 3; for (let y = 150; y < h; y += 150) { g.beginPath(); g.moveTo(0, y + 40); g.lineTo(w, y + 40); g.stroke(); } g.strokeStyle = 'rgba(200,90,90,0.35)'; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, h); g.stroke();
  g.strokeStyle = 'rgba(80,60,30,0.18)'; g.lineWidth = 4; for (const y of [h / 3, (2 * h) / 3]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 6); g.stroke(); }     // the fold lines
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  NOTE.forEach((line, li) => { const size = 76, y = 168 + li * 150 + (li >= 4 ? 40 : 0), cw = size * 0.64, x0 = w / 2 + 20 - (line.length - 1) * cw / 2;
    [...line].forEach((ch, ci) => { if (ch === ' ') return; g.save(); g.translate(x0 + ci * cw + (r() - 0.5) * 8, y + (r() - 0.5) * 10); g.rotate((r() - 0.5) * 0.14); g.font = `600 ${size}px "Inter"`; g.fillStyle = 'rgba(58,58,66,0.86)'; g.fillText(ch, 0, 0); g.fillStyle = 'rgba(58,58,66,0.25)'; g.fillText(ch, 2, 1); g.restore(); }); }); g.strokeStyle = 'rgba(58,58,66,0.8)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(640, 640); g.quadraticCurveTo(760, 650, 880, 636); g.stroke(); });
export const notePlane = mesh(new THREE.PlaneGeometry(0.4, 0.5), texMat(noteTex, { roughness: 0.95 }), { cast: false }); mesh(new THREE.PlaneGeometry(0.4, 0.5), soft(0xE9E1CC, { roughness: 1 }), { r: [0, PI, 0], to: notePlane, cast: false });

// ===================================================================================== the hall (kit set): the brother's door is the star
export const HL = hall();
const BD = HL.broDoor; BD.g.children.filter((m) => m.geometry && m.geometry.type === 'SphereGeometry').forEach((m) => BD.g.remove(m));     // the kit knobs out: his door has a lever handle
const DW = BD.w;
rbox(0.055, 0.17, 0.012, brassM, { p: [DW - 0.09, 1.0, 0.028], to: BD.g, rad: 0.008 });
export const lever = grp({ p: [DW - 0.09, 1.02, 0.045], to: BD.g }); cyl(0.012, 0.012, 0.03, brassM, { r: [PI / 2, 0, 0], to: lever }, 12); rbox(0.13, 0.022, 0.022, brassM, { p: [-0.065, 0, 0.012], to: lever, rad: 0.01 });
// the keyhole plate: polished brass round a black keyhole; scratches gather round it night by night (scratch level 0..3)
const plateTex = [0, 1, 2, 3].map((lvl) => canvasTex(160, 400, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#F2D58A'); gr.addColorStop(0.5, '#C9A04A'); gr.addColorStop(1, '#8A6A2A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5A4214'; for (const y of [40, h - 40]) { g.beginPath(); g.arc(w / 2, y, 10, 0, 7); g.fill(); }
  g.fillStyle = '#0A0604'; g.beginPath(); g.arc(w / 2, h * 0.44, 26, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 14, h * 0.46); g.lineTo(w / 2 + 14, h * 0.46); g.lineTo(w / 2 + 22, h * 0.66); g.lineTo(w / 2 - 22, h * 0.66); g.closePath(); g.fill();
  const r = rnd(70 + lvl); g.lineCap = 'round'; for (let i = 0; i < lvl * 26; i++) { const a = r() * PI * 2, rr = 30 + r() * (24 + lvl * 16), x = w / 2 + Math.cos(a) * rr, y = h * 0.5 + Math.sin(a) * rr * 1.4, l = 8 + r() * (10 + lvl * 8), b = a + (r() - 0.5) * 1.2;
    g.strokeStyle = `rgba(${r() > 0.5 ? '255,244,214' : '70,48,12'},${0.5 + r() * 0.4})`; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } }));
const plateM = new THREE.MeshStandardMaterial({ map: plateTex[0], roughness: 0.35, metalness: 0.45, emissive: 0x3A2808, emissiveMap: plateTex[0], emissiveIntensity: 0.8 });
rbox(0.062, 0.15, 0.008, brassM, { p: [DW - 0.09, 0.84, 0.026], to: BD.g, rad: 0.006 }); mesh(new THREE.PlaneGeometry(0.056, 0.14), plateM, { p: [DW - 0.09, 0.84, 0.0305], to: BD.g, cast: false });
export const scratchLevel = (lvl) => { plateM.map = plateTex[lvl]; plateM.emissiveMap = plateTex[lvl]; plateM.needsUpdate = true; };
// his sign: a KNOCK FIRST door hanger on the lever, cardboard and black marker (it swings when the handle moves)
const signTex = canvasTex(200, 440, (g, w, h) => { g.fillStyle = '#D9B47A'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 3, 3); }
  g.fillStyle = '#1A1208'; g.beginPath(); g.arc(w / 2, 52, 30, 0, 7); g.fill(); g.fillStyle = '#16120E'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 58px "Inter"';
  g.save(); g.translate(w / 2, 190); g.rotate(-0.05); g.fillText('KNOCK', 0, 0); g.restore(); g.save(); g.translate(w / 2 + 4, 290); g.rotate(0.04); g.fillText('FIRST', 0, 0); g.restore();
  g.strokeStyle = '#B5361F'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 352); g.lineTo(160, 346); g.stroke(); });
export const hanger = grp({ to: BD.g }); mesh(new THREE.PlaneGeometry(0.075, 0.165), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.9, side: THREE.DoubleSide }), { p: [0, -0.075, 0], to: hanger, cast: false });
// his sneakers by the door
export const sneakers = (() => { const g = grp({ p: [0.62, 0, -1.02], r: [0, 0.5, 0], to: HL.scene }), wht = soft(0xE9E6DF, { roughness: 0.7 }), red = soft(0xB5361F, { roughness: 0.6 }), sole = soft(0x3A3A40);
  for (const [x, ry] of [[-0.07, 0.15], [0.07, -0.25]]) { const s = grp({ p: [x, 0, 0], r: [0, ry, 0], to: g }); rbox(0.1, 0.03, 0.28, sole, { p: [0, 0.015, 0], to: s, rad: 0.012 }); rbox(0.095, 0.075, 0.26, wht, { p: [0, 0.065, -0.005], to: s, rad: 0.035 }); rbox(0.1, 0.02, 0.14, red, { p: [0, 0.07, -0.03], r: [0, 0, 0], to: s, rad: 0.008, cast: false }); }
  return g; })();
// where his keyhole is (world), and which way the door faces (into the hall: -x)
export const KEYHOLE = V(0.82 - 0.035, 0.85, -2.2 + DW - 0.09);
export const LEVER = V(0.82 - 0.05, 1.02, -2.2 + DW - 0.09);
// hl(mode): 'night' (deep blue), 'warm' (the end: a soft lamp) and the door: handle angle, how far it is open, the light behind it
export function hl(t, o = {}) { const s = HL.scene, hemi = s.userData.hemi; HL.bro(o.open ?? 0, 0); lever.rotation.z = o.lever ?? 0; { const a = lever.rotation.z, d = 0.07; hanger.position.set(DW - 0.09 - Math.cos(a) * d, 1.02 - Math.sin(a) * d, 0.062); hanger.rotation.z = (o.swing ?? 0) + 0.4 * a; } HL.keyhole(0); HL.dust.userData.drift(t); scratchLevel(o.scratch ?? 1);
  HL.sconce.l.intensity = o.sconce ?? 2.2; HL.sconce.h.material.opacity = (o.sconce ?? 2.2) > 0 ? 0.4 : 0; hemi.intensity = o.hemi ?? 1.2; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 120; HL.moonSpot.color.set(P.moon); s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.04; }
// the key at his keyhole (frame 0 and the last picture): pointing out of the door into the hall, the bit in the hole, teeth down. scratch 0..1 is how hard it works at the lock.
export function keyAtDoor(t, scratch = 1, o = {}) { into(HL, ky, kyGold); const j = scratch * (0.5 * Math.sin(t * 23) + 0.35 * Math.sin(t * 37 + 1) + 0.25 * Math.sin(t * 61));
  const inn = (o.inn ?? 0.03) + scratch * 0.006 * Math.sin(t * 29); ky.root.position.set(KEYHOLE.x - ky.L / 2 + inn, KEYHOLE.y + scratch * 0.003 * Math.sin(t * 41) + (o.dy ?? 0), KEYHOLE.z + scratch * 0.003 * Math.sin(t * 31)); ky.root.rotation.set(0, PI / 2, scratch * 0.05 * Math.sin(t * 19 + 2));
  ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(-PI / 2 + 0.16 * j + (o.turn ?? 0)).rim(1).glint(o.glint ?? 0.4 + 0.3 * Math.max(0, Math.sin(t * 9)));
  kyGold.position.set(KEYHOLE.x - 0.16, KEYHOLE.y + 0.05, KEYHOLE.z); kyGold.intensity = o.gold ?? 0.9; return ky; }
// the key on a floor, hopping end over end toward heading ry from (x, z): a hop every `per` seconds from t0
export function hopKey(S, t, t0, x, z, ry, o = {}) { into(S, ky, kyGold); const per = o.per ?? EV.per, w = keyHop(t, t0, per, ky.L), n = o.max !== undefined ? Math.min(o.max, w.n) : w.n, ph = o.max !== undefined && w.n >= o.max ? 0 : w.ph, d = n * ky.L;
  ky.at(x + Math.sin(ry) * d, o.y ?? 0, z + Math.cos(ry) * d, ry); ky.hop(ph, n).rim(o.rim ?? 1).glint(o.glint ?? 0.3).turn(0);
  kyGold.position.set(ky.root.position.x, (o.y ?? 0) + 0.25, ky.root.position.z); kyGold.intensity = o.gold ?? 0.8; return w; }
export function lieKey(S, x, y, z, ry, o = {}) { into(S, ky, kyGold); ky.at(x, y, z, ry).flat(); ky.turn(o.turn ?? 0).rim(o.rim ?? 1).glint(o.glint ?? 0.5); kyGold.position.set(x, y + 0.22, z); kyGold.intensity = o.gold ?? 0.8; return ky; }

// ===================================================================================== the brother's room
export const BR = (() => { const s = nightScene({ hemi: 1.3, density: 0.03 }), wp = texMat(paperTex([3, 1], [92, 104, 96], 61)), fm = texMat(plankTex([3, 3], 63, [104, 74, 50]));
  mesh(new THREE.PlaneGeometry(3.8, 3.8), fm, { r: [-PI / 2, 0, 0], to: s, cast: false }); box(3.8, 0.1, 3.8, soft(P.ceil), { p: [0, 2.55, 0], to: s, cast: false });
  wall(s, 'x', -1.86, -1.9, 1.9, 2.5, wp, [{ a0: 0.2, a1: 0.4, y0: 0.36, y1: 0.63 }]); wall(s, 'x', 1.86, -1.9, 1.9, 2.5, wp);
  wall(s, 'z', -1.86, -1.9, 1.9, 2.5, wp, [{ a0: 0.6, a1: 1.5, y0: 0, y1: 2.05 }]); wall(s, 'z', 1.86, -1.9, 1.9, 2.5, wp, [{ a0: -0.7, a1: 0.4, y0: 0.95, y1: 2.0 }]);
  doorFrame(s, 'z', -1.86, 0.6, 1.5, 2.05); for (const z of [-1.795, 1.795]) box(3.8, 0.1, 0.03, soft(0x2A2018), { p: [0, 0.05, z], to: s, cast: false });
  // the niche behind the hole, and the little door the size of a book (wallpapered, hinge on its left edge, a keyhole no bigger than a button)
  const nM = soft(0x3A2A1E, { roughness: 1 }); box(0.22, 0.29, 0.01, nM, { p: [0.3, 0.495, -2.06], to: s }); for (const x of [0.195, 0.405]) box(0.01, 0.29, 0.14, nM, { p: [x, 0.495, -1.99], to: s }); for (const y of [0.355, 0.635]) box(0.22, 0.01, 0.14, nM, { p: [0.3, y, -1.99], to: s });
  const smallDoor = grp({ p: [0.2, 0.36, -1.796], to: s }); box(0.2, 0.27, 0.014, wp, { p: [0.1, 0.135, 0], to: smallDoor });
  const sdRose = sph(0.009, brassM, { p: [0.168, 0.135, 0.009], s: [1, 1, 0.4], to: smallDoor, cast: false }); mesh(new THREE.CircleGeometry(0.0028, 10), basic(0x050302), { p: [0.168, 0.138, 0.0128], to: smallDoor, cast: false }); mesh(new THREE.PlaneGeometry(0.0024, 0.006), basic(0x050302), { p: [0.168, 0.133, 0.0128], to: smallDoor, cast: false });
  for (const [x, y, w, h] of [[0.3, 0.632, 0.206, 0.004], [0.3, 0.358, 0.206, 0.004], [0.198, 0.495, 0.004, 0.276], [0.402, 0.495, 0.004, 0.276]]) box(w, h, 0.004, basic(0x1A120C), { p: [x, y, -1.799], to: s, cast: false, recv: false });
  const nicheL = new THREE.PointLight(0xFFD9A0, 0, 0.9, 1.6); nicheL.position.set(0.3, 0.5, -1.86); s.add(nicheL);
  // the bed against the back wall, its headboard over the little door
  const bed = grp({ p: [0.3, 0, -0.75], to: s }); rbox(1.04, 0.22, 2.0, soft(0x4A3324), { p: [0, 0.16, 0], to: bed, rad: 0.03 }); rbox(0.98, 0.18, 1.94, soft(0xD3CCBC), { p: [0, 0.32, 0], to: bed, rad: 0.06 });
  rbox(1.08, 0.75, 0.06, soft(0x4A3324), { p: [0, 0.5, -0.99], to: bed, rad: 0.03 }); rbox(0.62, 0.15, 0.4, soft(0xDAD3C6), { p: [0, 0.48, -0.72], r: [0.4, 0, 0], to: bed, rad: 0.07 });
  const blanket = rbox(1.06, 0.14, 1.3, soft(0x4E6A5A), { p: [0, 0.43, 0.3], to: bed, rad: 0.06 });
  // the window with its latch
  const winP = mesh(new THREE.PlaneGeometry(1.1, 1.05), basic(0x4A66B8), { p: [1.93, 1.475, -0.15], r: [0, -PI / 2, 0], to: s, cast: false, recv: false });
  const fr = soft(0xD9D2C2); box(0.06, 1.1, 0.05, fr, { p: [1.82, 1.475, -0.15], to: s }); box(0.08, 0.05, 1.12, fr, { p: [1.82, 1.475, -0.15], to: s }); box(0.08, 0.05, 1.15, fr, { p: [1.82, 0.97, -0.15], to: s }); box(0.08, 0.05, 1.15, fr, { p: [1.82, 1.98, -0.15], to: s });
  const latch = grp({ p: [1.775, 1.5, -0.15], to: s }); rbox(0.02, 0.03, 0.07, brassM, { to: latch, rad: 0.006 }); const latchArm = grp({ p: [-0.012, 0.008, 0], to: latch }); rbox(0.012, 0.012, 0.09, brassM, { p: [0, 0, 0.04], to: latchArm, rad: 0.005 });
  // a desk, a lamp, a poster of mountains, a skateboard
  rbox(1.0, 0.05, 0.5, soft(0x6B4A33), { p: [-1.2, 0.74, -1.5], to: s, rad: 0.01 }); for (const [x, z] of [[-1.65, -1.7], [-0.75, -1.7], [-1.65, -1.3], [-0.75, -1.3]]) box(0.04, 0.72, 0.04, soft(0x4A3324), { p: [x, 0.36, z], to: s });
  const posterTex = canvasTex(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2E4A7A'); gr.addColorStop(1, '#D98A5A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1E2438'; g.beginPath(); g.moveTo(0, h); g.lineTo(70, 170); g.lineTo(120, 230); g.lineTo(180, 120); g.lineTo(w, 260); g.lineTo(w, h); g.fill(); g.fillStyle = '#F2E6CC'; g.beginPath(); g.arc(190, 70, 26, 0, 7); g.fill(); });
  mesh(new THREE.PlaneGeometry(0.5, 0.7), texMat(posterTex), { p: [-1.2, 1.5, -1.79], to: s, cast: false });
  const board = grp({ p: [-1.75, 0.4, 0.0], r: [0, 0, 0.25], to: s }); rbox(0.03, 0.8, 0.21, soft(0x2E6F6A), { to: board, rad: 0.012 }); for (const y of [-0.28, 0.28]) for (const z of [-0.07, 0.07]) cyl(0.03, 0.03, 0.025, soft(0xE8DFCF), { p: [0.03, y, z], r: [0, 0, PI / 2], to: board }, 10);
  // the wall socket where the night-light goes
  const sock = grp({ p: [1.05, 0.3, -1.796], to: s }); rbox(0.08, 0.08, 0.01, soft(0xEDE8DC, { roughness: 0.5 }), { to: sock, rad: 0.008 }); for (const x of [-0.012, 0.012]) mesh(new THREE.CircleGeometry(0.004, 8), basic(0x1A1A1A), { p: [x, 0, 0.0055], to: sock, cast: false });
  // the door to the hall (hinge at z = 1.5, it opens into the room); a lever on the room side; a thin gap under it
  const dr = door({ w: 0.9, h: 2.03 }); dr.g.children.filter((m) => m.geometry && m.geometry.type === 'SphereGeometry').forEach((m) => dr.g.remove(m)); dr.g.position.set(-1.84, 0.02, 1.5); dr.g.rotation.y = PI / 2; s.add(dr.g);
  rbox(0.055, 0.17, 0.012, brassM, { p: [0.81, 1.0, 0.028], to: dr.g, rad: 0.008 }); const lev = grp({ p: [0.81, 1.02, 0.045], to: dr.g }); cyl(0.012, 0.012, 0.03, brassM, { r: [PI / 2, 0, 0], to: lev }, 12); rbox(0.13, 0.022, 0.022, brassM, { p: [-0.065, 0, 0.012], to: lev, rad: 0.01 });
  const hallBox = grp({ to: s }); box(0.1, 2.6, 3.0, soft(0x6A7AAA), { p: [-3.2, 1.3, 1.05], to: hallBox, cast: false }); mesh(new THREE.PlaneGeometry(1.4, 3.0), texMat(plankTex([1, 2], 17)), { r: [-PI / 2, 0, 0], p: [-2.6, 0.003, 1.05], to: hallBox, cast: false });
  const hallLight = keyLight(s, [-3.0, 1.9, 1.05], [0.6, 0.0, 0.2], { color: P.amber, i: 0, angle: 0.6, pen: 0.5, dist: 9, map: 1024, blur: 3 });
  const moonK = keyLight(s, [3.6, 2.6, -0.1], [-0.2, 0.2, -0.4], { color: P.moon, i: 70, angle: 0.4, pen: 0.6, dist: 12, map: 1024, blur: 4 });
  const warm = new THREE.PointLight(0xFFB45A, 0, 6, 1.4); warm.position.set(0.6, 1.2, 0.6); s.add(warm);
  return { scene: s, hemi: s.userData.hemi, bed, blanket, smallDoor, sdRose, nicheL, latch, latchArm, winP, sock, door: dr, lev, hallBox, hallLight, moonK, warm };
})();
export function br(t, o = {}) { const s = BR.scene; BR.hemi.intensity = o.hemi ?? 1.3; BR.hemi.color.set(o.warm ? 0x6A5A80 : 0x3B55A8); BR.moonK.intensity = o.moon ?? 70; BR.bed.position.z = -0.75 + (o.bedOut ?? 0);
  BR.smallDoor.rotation.y = -(o.small ?? 0) * 1.9; BR.nicheL.intensity = (o.small ?? 0) * 0.5 + (o.niche ?? 0); BR.door.g.rotation.y = PI / 2 - (o.open ?? 0) * 1.6; BR.lev.rotation.z = o.lever ?? 0; BR.hallLight.intensity = (o.open ?? 0) > 0.02 ? (o.hall ?? 90) : 0;
  BR.latchArm.rotation.x = o.latch ?? 0; BR.warm.intensity = o.warm ?? 0; s.background.set(o.warm ? 0x1A1830 : P.night); s.fog.color.copy(s.background); }
// the night-light, the note and the key inside the niche
export const NICHE = V(0.3, 0.365, -1.93);

// ===================================================================================== the children's bedroom (kit): line 4, the brother checks their window
export const KB = bedroom();
export const kbLatch = (() => { const g = grp({ p: [2.15, 1.47, -0.45], to: KB.scene }); rbox(0.02, 0.03, 0.07, brassM, { to: g, rad: 0.006 }); const arm = grp({ p: [-0.012, 0.008, 0], to: g }); rbox(0.012, 0.012, 0.09, brassM, { p: [0, 0, 0.04], to: arm, rad: 0.005 }); return arm; })();
export function kb(t, o = {}) { kbLatch.rotation.x = o.latch ?? 0; KB.lamp.on(o.lamp ?? 0); KB.dust.userData.drift(t); KB.door.g.rotation.y = PI / 2 - 0.26; KB.peek.visible = false; }

// ===================================================================================== the kitchen (kit) with story 2's fridge and freezer, now full of odd things
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false));
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#B9B4A6' : '#7C8AA0'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(40,44,60,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
mesh(new THREE.PlaneGeometry(5, 5), texMat(tileTex, { roughness: 0.5 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene, cast: false });
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return g; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xC9DCD2, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  // the odd things Mom keeps in the freezer: story 2's cookie tin at the back, a slipper, a remote, a bag of peas, an ice tray
  const things = grp({ p: [0, 1.27, 0], to: g }); tin.position.set(-0.14, 0, -0.16); tin.scale.setScalar(0.85); things.add(tin);
  const slip = grp({ p: [0.06, 0.0, 0.15], r: [0, 0.6, 0], to: things }); rbox(0.09, 0.03, 0.24, soft(0xE38AA6, { roughness: 1 }), { p: [0, 0.015, 0], to: slip, rad: 0.014 }); sph(0.05, soft(0xF2B6C8, { roughness: 1 }), { p: [0, 0.04, 0.06], s: [1, 0.6, 1.3], to: slip });
  const rem = grp({ p: [0.12, 0.012, -0.12], r: [0, -0.4, 0], to: things }); rbox(0.05, 0.02, 0.18, soft(0x1E2026, { roughness: 0.5 }), { to: rem, rad: 0.008 }); for (let i = 0; i < 6; i++) sph(0.006, soft(i ? 0x9AA0AA : 0xC23B2E), { p: [((i % 2) - 0.5) * 0.02, 0.012, -0.05 + Math.floor(i / 2) * 0.03], to: rem, cast: false });
  rbox(0.16, 0.05, 0.12, soft(0x4A8A4A, { roughness: 0.8 }), { p: [-0.15, 0.13, 0.12], r: [0.1, 0.3, 0.05], to: things, rad: 0.025 }); rbox(0.1, 0.02, 0.24, soft(0xBFE0F2, { roughness: 0.2, transparent: true, opacity: 0.85 }), { p: [0.13, 0.03, 0.12], r: [0, 0.2, 0], to: things, rad: 0.005 });
  for (const [x, z, r] of [[-0.18, -0.2, 0.07], [-0.2, 0.18, 0.05], [0.1, -0.24, 0.045]]) sph(r, soft(0xF2F8FC, { roughness: 0.9 }), { p: [x, 1.27, z], s: [1.4, 0.5, 1.2], to: g, cast: false });
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold); const coldGlow = glow(0xCFEAFF, 1.5, { p: [0.36, 1.56, 0], a: 0, to: g });
  const puffs = [...Array(16)].map((_, i) => glow(0xDCEEFF, 0.4 + (i % 4) * 0.14, { a: 0, to: g }));
  return { g, door: dr, things, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k, t) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; coldGlow.material.opacity = 0.3 * k;
      puffs.forEach((p, i) => { const u = ((t * 0.5 + i / 16) % 1); p.position.set(0.3 + u * 0.75 + Math.sin(i * 2.4) * 0.08, 1.5 - u * u * 1.45, Math.sin(i * 1.7 + t) * 0.3); p.material.opacity = 0.3 * k * Math.sin(u * PI); }); } }; })();
const moonKT = keyLight(KT.scene, [0.5, 3.1, -5.6], [0.1, 0, 0.5], { color: P.moon, i: 0, angle: 0.36, dist: 14, map: 1024, blur: 3 });
// kt(mode): 'night' (moon through the window, deep blue) or 'eve' (the lamp on, warm)
export function kt(mode, o = {}) { const s = KT.scene, hemi = s.userData.hemi; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0, o.t ?? 0);
  if (mode === 'night') { KT.win.material.color.set(0x7F9BE6); KT.sun.intensity = 0; moonKT.intensity = o.moon ?? 130; KT.pend.l.intensity = o.lamp ?? 0; KT.pend.h.material.opacity = (o.lamp ?? 0) ? 0.5 : 0; hemi.intensity = o.hemi ?? 1.5; hemi.color.set(0x4A66C0); s.background.set(0x0C1434); s.fog.color.set(0x0C1434); s.fog.density = 0.03; }
  else { KT.win.material.color.set(0x2E3E78); KT.sun.intensity = 0; moonKT.intensity = 30; KT.pend.l.intensity = o.lamp ?? 16; KT.pend.h.material.opacity = 0.6; hemi.intensity = 0.9; hemi.color.set(0x8A80A8); s.background.set(0x3A3040); s.fog.color.set(0x3A3040); s.fog.density = 0.012; } }

// ===================================================================================== downstairs (kit): the front door gets a cat flap
export const DN = downstairs();
export const catFlap = (() => { const g = grp({ p: [0, 0, 2.95], to: DN.scene }), fr = soft(0x2A2A30, { roughness: 0.5 }); rbox(0.26, 0.26, 0.03, fr, { p: [0, 0.2, 0], to: g, rad: 0.02 });
  const flap = grp({ p: [0, 0.31, -0.012], to: g }); rbox(0.2, 0.2, 0.008, soft(0x8A9AAA, { roughness: 0.2, transparent: true, opacity: 0.85 }), { p: [0, -0.1, 0], to: flap, rad: 0.01 }); return { g, flap }; })();
export const FRONTLOCK = V(-0.395, 0.88, 2.948);
rbox(0.05, 0.11, 0.008, brassM, { p: [-0.395, 0.88, 2.955], to: DN.scene, rad: 0.006 }); mesh(new THREE.CircleGeometry(0.008, 10), basic(0x050302), { p: [-0.395, 0.89, 2.95], r: [0, PI, 0], to: DN.scene, cast: false });
export function dn(t, o = {}) { DN.paneLight.intensity = o.pane ?? 110; DN.scene.userData.hemi.intensity = o.hemi ?? 1.3; DN.up.l.intensity = o.up ?? 9; DN.dust.userData.drift(t); catFlap.flap.rotation.x = o.flap ?? 0; }

// ===================================================================================== outside (kit): the shed with its padlock and Dad's car
export const EX = exterior();
export const shed = (() => { const g = grp({ p: [-5.2, 0, 3.8], r: [0, 0.5, 0], to: EX.scene }), pl = texMat(plankTex([2, 2], 81, [96, 74, 52]));
  box(2.0, 2.0, 1.8, pl, { p: [0, 1.0, 0], to: g }); mesh(new THREE.ConeGeometry(1.6, 0.7, 4), soft(0x2A2A3A), { p: [0, 2.35, 0], r: [0, PI / 4, 0], s: [1, 1, 0.82], to: g });
  const d = rbox(0.8, 1.7, 0.05, soft(0x5A4030), { p: [0, 0.85, 0.92], to: g, rad: 0.01 }); rbox(0.24, 0.03, 0.02, soft(0x8A8F98, { metalness: 0.6, roughness: 0.4 }), { p: [0.3, 1.05, 0.955], to: g, rad: 0.005 });
  const lock = grp({ p: [0.4, 1.0, 0.97], to: g }); rbox(0.07, 0.06, 0.025, soft(0x8A8F98, { metalness: 0.7, roughness: 0.3 }), { to: lock, rad: 0.01 }); mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 14, PI), soft(0xC9CED6, { metalness: 0.7, roughness: 0.3 }), { p: [0, 0.03, 0], to: lock });
  mesh(new THREE.CircleGeometry(0.006, 10), basic(0x050505), { p: [0, -0.01, 0.0135], to: lock, cast: false }); return { g, lock }; })();
export const car = (() => { const g = grp({ p: [4.3, 0, 3.4], r: [0, -0.15, 0], to: EX.scene }), paint = soft(0x3E7A80, { roughness: 0.35, metalness: 0.3 }), dark = soft(0x141A28, { roughness: 0.2 }), tyre = soft(0x1A1A1E);
  rbox(1.7, 0.62, 3.9, paint, { p: [0, 0.6, 0], to: g, rad: 0.18 }); rbox(1.5, 0.55, 2.1, paint, { p: [0, 1.15, -0.2], to: g, rad: 0.2 }); for (const s of [-1, 1]) rbox(0.02, 0.4, 1.9, dark, { p: [s * 0.755, 1.17, -0.2], to: g, rad: 0.05, cast: false });
  for (const [x, z] of [[-0.8, 1.25], [0.8, 1.25], [-0.8, -1.25], [0.8, -1.25]]) cyl(0.33, 0.33, 0.22, tyre, { p: [x, 0.33, z], r: [0, 0, PI / 2], to: g }, 20);
  box(0.02, 0.86, 0.02, soft(0x2A4A50), { p: [-0.86, 0.85, 0.15], to: g, cast: false }); rbox(0.03, 0.03, 0.16, soft(0xC9CED6, { metalness: 0.7, roughness: 0.3 }), { p: [-0.87, 0.88, -0.25], to: g, rad: 0.01 }); mesh(new THREE.CircleGeometry(0.012, 12), basic(0x050505), { p: [-0.872, 0.88, -0.12], r: [0, -PI / 2, 0], to: g, cast: false });
  return g; })();
export const CARLOCK = () => { car.updateMatrixWorld(true); return car.localToWorld(V(-0.88, 0.88, -0.12)); };
export const SHEDLOCK = () => { shed.g.updateMatrixWorld(true); return shed.lock.localToWorld(V(0, -0.01, 0.02)); };
export function exNight(o = {}) { EX.day(0); EX.H.all(0); EX.H.lit(5, o.attic ?? 0, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 0.85; }
export function exDay() { EX.day(1); EX.H.all(0.1, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; }

// ===================================================================================== the keeping shelves (kit)
export const KS = keepShelf();

// ===================================================================================== a grown-up room, years later: a shelf, books, a plant, the old night-light glowing. Nobody in it.
export const GR = (() => { const s = nightScene({ hemi: 0.9, density: 0.02, bg: 0x141428 }), wp = texMat(paperTex([2, 1], [120, 110, 120], 91));
  box(4, 2.6, 0.1, wp, { p: [0, 1.3, -0.6], to: s }); mesh(new THREE.PlaneGeometry(4, 3), texMat(plankTex([2, 2], 93, [110, 80, 56])), { r: [-PI / 2, 0, 0], p: [0, 0, 0.8], to: s, cast: false });
  rbox(1.4, 0.04, 0.26, soft(0x6B4A33), { p: [0, 1.05, -0.42], to: s, rad: 0.01 });
  const cols = [0x6A3A3A, 0x3A5A6A, 0xB9A06A, 0x4A6A4A, 0x8A6A8A, 0x2E3A5A]; cols.forEach((c, i) => rbox(0.045, 0.2 + (i % 3) * 0.03, 0.17, soft(c), { p: [-0.62 + i * 0.05, 1.07 + (0.2 + (i % 3) * 0.03) / 2, -0.43], r: [0, 0, i === 5 ? 0.18 : 0], to: s, rad: 0.006 }));
  cyl(0.06, 0.05, 0.1, soft(0xC9714A), { p: [0.5, 1.12, -0.42], to: s }, 16); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.045, 10, 8), soft(0x4A7A4A), { p: [0.5 + Math.sin(i * 2.1) * 0.05, 1.2 + (i % 3) * 0.04, -0.42 + Math.cos(i * 2.1) * 0.04], s: [0.6, 1.4, 0.5], r: [Math.sin(i) * 0.4, i, Math.cos(i) * 0.4], to: s });
  cyl(0.04, 0.035, 0.09, soft(0xE8DFCF, { roughness: 0.5 }), { p: [0.32, 1.115, -0.38], to: s }, 14);
  const holder = grp({ p: [0.05, 1.12, -0.42], to: s }); const plugBox = grp({ p: [0.05, 1.07, -0.54], to: s }); rbox(0.09, 0.09, 0.012, soft(0xEDE8DC), { p: [0.0, 0.08, 0.0], to: plugBox, rad: 0.008 });
  const warm = new THREE.PointLight(0xFFB060, 1.0, 4, 1.4); warm.position.set(0.3, 1.5, 0.3); s.add(warm); keyLight(s, [2.5, 2.4, 2.0], [0, 1.0, -0.4], { color: P.moon, i: 30, angle: 0.5, dist: 9, shadow: false });
  return { scene: s, holder }; })();

export const marble = (() => { const g = grp(); sph(0.03, soft(0x3E7A8A, { roughness: 0.15 }), { p: [0, 0.03, 0], to: g }); glow(P.gold, 0.22, { p: [0, 0.04, 0], a: 0.5, to: g }); return g; })();
KS.things[0].visible = false;          // the key's place on the keeping shelf is empty: it has gone looking
export const everyone = [marble, kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, ky, kyGold, fill, fill2, oilCan, nightLight, foldedNote, notePlane, helmet];
window.stageReady = true;
