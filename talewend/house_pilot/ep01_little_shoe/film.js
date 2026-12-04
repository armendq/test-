// THE HOUSE THAT KEEPS THINGS, story 1: The Little Shoe (Talewend, fiction). window.frame(t) paints one frame onto #out.
// Every shot is keyed to the word times of the voice (timing.json). The look, the cast and the house come from ../kit/.
// Fiction: the house, the family, the dog and the old woman are invented. No real person, place or name is shown.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, glowTex, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, endCard, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, shoe, shoeWalk } from '../kit/cast.js';
import { bedroom, downstairs, hall, kitchen, exterior, keepShelf, houseOut, fence, bareTree, door, wall, frame as doorFrame, cardBox, tableLamp, plankTex, paperTex, STAIR, stepY, stepZ } from '../kit/sets.js';

await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('italic 600 58px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;
const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const E = (l, w) => { const v = TM.e[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur, LAST = E(21, 'collar');
const cam = camera(40);
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k), roll);
const PI = Math.PI;

// ===================================================================================== sets and cast
const BR = bedroom(), DN = downstairs(), HL = hall(), KT = kitchen(), EX = exterior(), KS = keepShelf();
const kid = person(CAST.kid), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), dad = person(CAST.dad), lady = person(CAST.lady);
const girl = person(CAST.girl), father = person(CAST.father), mother = person(CAST.mother), mabel = dog();
const sh = shoe(), sh2 = shoe();                    // the returned shoe (gold rim) and the other shoe on the old woman's shelf
sh2.rim(0);
const fill = new THREE.PointLight(0xFFC890, 0, 2.2, 1.6); const shGold = new THREE.PointLight(P.gold, 0, 1.2, 1.8);   // a small fill near the shoe, and its own faint gold
const into = (S, ...objs) => objs.forEach((o) => (S.scene ?? S).add(o.root ?? o));
const hide = (...objs) => objs.forEach((o) => { const r = o.root ?? o; if (r.parent) r.parent.remove(r); });
const everyone = [kid, bro, sis, mom, dad, lady, girl, father, mother, mabel, sh, sh2, fill, shGold];
// the shoe on a floor: position, heading, step phase, rim strength; its fill and gold lights follow it
function setShoe(S, x, y, z, ry, ph = 0, rim = 1, o = {}) {
  into(S, sh, fill, shGold); sh.at(x, y, z, ry).step(ph, o).rim(rim);
  fill.position.set(x + (o.fx ?? 0.25), y + 0.3, z + (o.fz ?? 0.55)); fill.intensity = o.fill ?? 0.9; shGold.position.set(x, y + 0.16, z); shGold.intensity = (o.gold ?? 0.5) * rim;
}
const blink = (t, at, d = 0.14) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };

// ===================================================================================== cuts (seconds, keyed to the words)
const C = {
  s02: T(1, 'was') - 0.06, s03: T(1, 'at') - 0.1, s04: T(1, 'into') - 0.06,
  s05: T(2, 'i') - 0.06, s06: T(2, 'we') - 0.08, s07: T(2, 'and') - 0.08, s08: T(2, 'my') - 0.1,
  s09: T(3, 'the') - 0.08, s10: T(3, 'it') - 0.08, s11: T(3, 'everyone') + 0.45, s12: T(3, 'after') - 0.08, s13: T(3, 'went') - 0.06,
  s14: T(4, 'tap') - 0.12, s15: T(4, 'one') - 0.08, s16: T(4, 'climbing') - 0.06, s17: E(4, 'alone') + 0.06,
  s18: T(5, 'my') - 0.18, s19: T(5, 'he') - 0.08, s20: T(6, 'my') - 0.06, s21: T(6, 'so') - 0.08,
  s22: T(7, 'our') - 0.05, s23: T(7, 'growled') - 0.08, s24: T(7, 'then') - 0.08,
  s25: T(8, 'every') - 0.05, s26: T(8, 'turned') - 0.08, s27: T(8, 'and') - 0.06, s28: T(8, 'it#2') - 0.08,
  s29: T(9, 'it') - 0.05, s30: T(9, 'it#2') - 0.1,
  s31: T(10, 'inside') - 0.05, s32: T(10, 'in') + 0.5, s33: T(10, 'mom') - 0.08, s34: T(10, 'an#2') - 0.08,
  s35: T(11, 'she') - 0.2, s36: T(11, 'she#2') + 1.2,
  s37: T(12, 'i') - 0.05, s38: T(12, 'she') - 0.06, s39: T(12, 'she#2') - 0.06,
  s40: T(13, 'then') - 0.06, s41: T(13, 'on') - 0.1,
  s42: T(14, 'the') - 0.02, s43: T(14, 'she') - 0.08, s44: T(14, 'a') - 0.08, s45: T(14, 'nobody') - 0.08, s46: T(15, 'they') - 0.04,
  s47: T(16, 'all') - 0.04, s48: T(16, 'the') - 0.06, s49: T(17, 'it') - 0.04, s50: T(17, 'every') - 0.1,
  s51: T(18, 'she') - 0.06, s52: T(18, 'mom') - 0.08, s53: T(18, 'mabel') - 0.08,
  s54: T(19, 'that') - 0.1, s55: T(20, 'if') - 0.06, s56: T(20, 'you') - 0.1,
  s57: T(21, 'mabel') - 0.04, s57b: T(21, 'door') - 0.08, s58: T(21, 'i') - 0.08, s59: T(21, 'house') - 0.12, s60: LAST + 0.1,
};
const K = (t, a, b) => ease(seg(t, C[a], C[b]));          // eased progress through a shot
const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
const seated = { legL: { f: PI / 2, k: PI / 2 }, legR: { f: PI / 2, k: PI / 2 } };

// ===================================================================================== extra pieces of this story
// things from the keeping shelves that go looking along the hall floor (a key, a marble, a spinning top)
const wander = (() => { const g = grp({ to: HL.scene }), brass = soft(0xC9A250, { roughness: 0.35, metalness: 0.7 });
  const key = grp({ to: g }); mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 16), brass, { p: [0, 0.04, 0], to: key }); cyl(0.007, 0.007, 0.1, brass, { p: [0, 0.04, 0.08], r: [PI / 2, 0, 0], to: key }, 6); box(0.022, 0.01, 0.01, brass, { p: [0.014, 0.04, 0.12], to: key }); box(0.016, 0.01, 0.01, brass, { p: [0.011, 0.04, 0.1], to: key });
  const marble = grp({ to: g }); sph(0.03, soft(0x3E7A8A, { roughness: 0.15 }), { p: [0, 0.03, 0], to: marble });
  const top = grp({ to: g }); mesh(new THREE.ConeGeometry(0.05, 0.09, 16), soft(0xB24A3A), { p: [0, 0.047, 0], r: [PI, 0, 0], to: top }); cyl(0.008, 0.008, 0.05, 0x6B4A33, { p: [0, 0.115, 0], to: top }, 6);
  for (const o of [key, marble, top]) { glow(P.gold, 0.26, { p: [0, 0.05, 0], a: 0.5, to: o }); const l = new THREE.PointLight(P.gold, 0.5, 1.0, 1.8); l.position.y = 0.12; o.add(l); }
  g.visible = false; return { g, key, marble, top }; })();
// the open boxes of the last night, with what came out of them
const openG = (() => { const g = grp({ to: BR.scene }); const B = (w, h, d, x, y, z, ry, seed) => { const b = cardBox(w, h, d, { seed, open: true, label: false }); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); };
  B(0.62, 0.46, 0.5, -1.55, 0, -1.8, 0.12, 1); B(0.6, 0.42, 0.5, -0.88, 0, -1.95, -0.06, 4); B(0.56, 0.42, 0.46, -1.35, 0, -0.95, 0.5, 2); B(0.54, 0.4, 0.46, 1.78, 0, 0.9, 1.4, 6);
  const bk = [0x8A3E3E, 0x3E5A7A, 0xC9A250, 0x4A6B4A, 0x7A4A6B]; for (let i = 0; i < 5; i++) rbox(0.2, 0.035, 0.27, soft(bk[i]), { p: [-0.75 + (i % 2) * 0.012, 0.02 + i * 0.036, -1.1], r: [0, 0.2 + i * 0.13, 0], to: g, rad: 0.006 });
  for (let i = 0; i < 4; i++) rbox(0.035, 0.26, 0.19, soft(bk[(i + 2) % 5]), { p: [-1.72 + i * 0.045, 0.59, -1.78], r: [0, 0, 0.12 * i], to: g, rad: 0.006 });
  sph(0.13, soft(0x3E6A8A, { roughness: 0.5 }), { p: [-0.9, 0.62, -1.95], to: g }); cyl(0.07, 0.09, 0.03, 0x3A2A20, { p: [-0.9, 0.45, -1.95], to: g });       // a small globe on the box
  rbox(0.3, 0.38, 0.02, soft(0x3A2A20), { p: [-1.3, 0.28, -2.2], r: [-0.14, 0, 0], to: g, rad: 0.008 }); mesh(new THREE.PlaneGeometry(0.24, 0.32), soft(0x8FA3C8), { p: [-1.3, 0.28, -2.186], r: [-0.14, 0, 0], to: g, cast: false });   // a picture leaning on the wall
  g.visible = false; return g; })();
BR.open = openG;
const book = rbox(0.2, 0.035, 0.27, soft(0x8A3E3E), { rad: 0.006 });
const heroBox = cardBox(0.6, 0.4, 0.46, { seed: 5, open: true, label: false }); heroBox.position.set(-0.4, 0, -0.22); heroBox.rotation.y = 0.08;
// the loose floorboard of the memory
const board = (() => { const g = grp({ to: BR.scene }); mesh(new THREE.PlaneGeometry(0.16, 0.62), basic(0x050302), { r: [-PI / 2, 0, 0], p: [-0.9, 0.003, 0.88], to: g, cast: false, recv: false });
  const pl = grp({ p: [-0.98, 0.0, 0.88], r: [0, 0, 0.5], to: g }); rbox(0.16, 0.022, 0.62, soft(0x6B4A33), { p: [-0.08, 0.011, 0], to: pl, rad: 0.004 }); g.visible = false; return g; })();
// suitcases
const suitcase = (w, h, c) => { const g = grp(); rbox(w, h, 0.2, soft(c), { p: [0, h / 2, 0], to: g, rad: 0.03 }); mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, PI), soft(0x2A2018), { p: [0, h, 0], to: g }); for (const x of [-w * 0.3, w * 0.3]) box(0.03, h * 1.01, 0.205, soft(0x2A2018), { p: [x, h / 2, 0], to: g, cast: false }); return g; };
const case1 = suitcase(0.62, 0.44, 0x6B4A33), case2 = suitcase(0.5, 0.36, 0x7A5A3A), case3 = suitcase(0.4, 0.3, 0x5A4230);
// a small sock: cream, two red rings at the cuff
const sock = (() => { const g = grp(), m = soft(0xE9DFCF, { roughness: 1 }), red = soft(0xB24A3A, { roughness: 1 });
  rbox(0.05, 0.016, 0.1, m, { p: [0, 0.008, -0.03], to: g, rad: 0.007 }); rbox(0.05, 0.016, 0.075, m, { p: [0.022, 0.008, 0.045], r: [0, 0.75, 0], to: g, rad: 0.007 }); sph(0.027, m, { p: [0.002, 0.008, 0.02], s: [1, 0.32, 1], to: g });
  for (const z of [-0.07, -0.052]) rbox(0.052, 0.018, 0.008, red, { p: [0, 0.008, z], to: g, rad: 0.003 }); return g; })();
// the kitchen table things of the afternoon Mom found her: a phone book, a town map, a telephone
const desk = (() => { const g = grp({ to: KT.scene });
  const pg = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#E6DDC6'; c.fillRect(0, 0, w, h); const r = rnd(8); c.fillStyle = 'rgba(40,36,30,0.6)'; for (let col = 0; col < 3; col++) for (let y = 14; y < h - 10; y += 7) c.fillRect(12 + col * 80, y, 30 + r() * 38, 2.4); });
  const bk = grp({ p: [-0.38, 0.775, 0.05], r: [0, 0.25, 0], to: g }); rbox(0.52, 0.03, 0.36, soft(0x2E4A5A), { p: [0, 0.012, 0], to: bk, rad: 0.006 });
  for (const sg of [-1, 1]) { rbox(0.24, 0.05, 0.33, soft(0xE6DDC6), { p: [sg * 0.125, 0.045, 0], r: [0, 0, sg * 0.08], to: bk, rad: 0.012 }); mesh(new THREE.PlaneGeometry(0.23, 0.32), new THREE.MeshStandardMaterial({ map: pg, roughness: 0.9 }), { p: [sg * 0.125, 0.0725, 0], r: [-PI / 2, sg * 0.08, 0], to: bk, cast: false }); }
  const mp = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#E9E0C6'; c.fillRect(0, 0, w, h); const r = rnd(12); c.strokeStyle = 'rgba(120,104,80,0.75)'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 30 + i * 52 + r() * 16); c.lineTo(w, 30 + i * 52 + r() * 16); c.stroke(); c.beginPath(); c.moveTo(30 + i * 74 + r() * 16, 0); c.lineTo(30 + i * 74 + r() * 16, h); c.stroke(); }
    c.strokeStyle = 'rgba(96,140,170,0.8)'; c.lineWidth = 22; c.beginPath(); c.moveTo(-10, 300); c.bezierCurveTo(150, 250, 260, 380, 520, 240); c.stroke(); c.fillStyle = 'rgba(120,150,110,0.6)'; c.fillRect(300, 60, 90, 70);
    c.strokeStyle = 'rgba(170,40,40,0.9)'; c.lineWidth = 6; c.beginPath(); c.arc(384, 196, 30, 0, 7); c.stroke(); c.fillStyle = 'rgba(40,36,30,0.9)'; c.beginPath(); c.arc(110, 110, 9, 0, 7); c.fill();
    c.setLineDash([10, 9]); c.strokeStyle = 'rgba(60,60,70,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 110); c.lineTo(190, 150); c.lineTo(300, 160); c.lineTo(384, 196); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2; for (const x of [170, 341]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
  mesh(new THREE.PlaneGeometry(0.72, 0.54), new THREE.MeshStandardMaterial({ map: mp, roughness: 0.95 }), { p: [0.34, 0.773, 0.02], r: [-PI / 2, 0, -0.12], to: g, cast: false });
  const ph = grp({ p: [-0.74, 0.77, -0.3], r: [0, 0.5, 0], to: g }), pm = soft(0x23262E, { roughness: 0.4 }); rbox(0.2, 0.07, 0.16, pm, { p: [0, 0.035, 0], to: ph, rad: 0.02 }); cap(0.022, 0.16, pm, { p: [0, 0.095, -0.02], r: [0, 0, PI / 2], to: ph }); for (const sg of [-1, 1]) sph(0.035, pm, { p: [sg * 0.09, 0.085, -0.02], to: ph }); cyl(0.045, 0.045, 0.006, 0xD9CDB4, { p: [0, 0.073, 0.03], to: ph }, 16);
  g.visible = false; return g; })();
// inside the shoe: the insole with a name in faded ink (an unreadable scrawl, no real name)
const MAC = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x1A120C); s.add(new THREE.HemisphereLight(0xFFE2C0, 0x2A1A10, 1.0));
  const ink = canvasTex(512, 1024, (c, w, h) => { c.fillStyle = '#B9946A'; c.fillRect(0, 0, w, h); const r = rnd(33);
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${60 + r() * 60},${40 + r() * 40},${20 + r() * 30},${r() * 0.07})`; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
    const gr = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 560); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,8,0.6)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.5); c.rotate(0.05); c.strokeStyle = 'rgba(34,40,92,0.72)'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [x0, len, y] of [[-150, 280, -40], [-120, 250, 60]]) { c.beginPath(); let x = x0; c.moveTo(x, y); while (x < x0 + len) { const dx = 18 + r() * 24, up = (r() - 0.3) * 74; c.bezierCurveTo(x + dx * 0.2, y - up, x + dx * 0.7, y - up * 0.8, x + dx, y + (r() - 0.5) * 12); x += dx; } c.stroke(); }
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 22; i++) { c.globalAlpha = 0.2 + r() * 0.45; c.beginPath(); c.arc(-170 + r() * 340, -90 + r() * 200, 5 + r() * 20, 0, 7); c.fill(); } c.restore();
    c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#B9946A'; c.fillRect(0, 0, w, h); });
  mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshStandardMaterial({ map: ink, roughness: 0.85 }), { r: [-PI / 2, 0, 0], to: s, cast: false });
  mesh(new THREE.TorusGeometry(1, 0.46, 18, 56), soft(0x7A4526, { roughness: 0.55 }), { r: [PI / 2, 0, 0], s: [0.78, 1.5, 1.0], p: [0, 0.34, 0], to: s }); // (scale is applied before the rotation: x 0.78, torus-plane y 1.5 becomes the length)
  mesh(new THREE.TorusGeometry(0.44, 0.07, 8, 24, PI), soft(0x6A3A1E, { roughness: 0.55 }), { p: [0, 0.62, 0.42], s: [1, 0.5, 1], to: s }); sph(0.085, soft(0xC9A250, { roughness: 0.3, metalness: 0.7 }), { p: [0.47, 0.66, 0.42], to: s });
  for (const sg of [-1, 1]) cap(0.2, 0.5, soft(0xD9A27C), { p: [sg * 1.02, 0.5, -0.5 - sg * 0.2], r: [PI / 2 - 0.3, 0, sg * 0.5], to: s });
  const key = keyLight(s, [-0.8, 4.6, 0.8], [0, 0, 0], { color: 0xFFE2B8, i: 95, angle: 0.5, dist: 12, blur: 6 }); return { scene: s, key }; })();
// a small house across town, late in the afternoon
const CT = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x8FA6C8); s.fog = new THREE.FogExp2(0x9AA6C0, 0.012); s.add(new THREE.HemisphereLight(0xC9D6F2, 0x4A4438, 1.25));
  mesh(new THREE.PlaneGeometry(160, 80), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E5A96'); gr.addColorStop(0.55, '#8FA6CC'); gr.addColorStop(0.82, '#F2C9A0'); gr.addColorStop(1, '#F2B27A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false }), { p: [0, 26, -50], to: s, cast: false, recv: false });
  mesh(new THREE.PlaneGeometry(160, 120), soft(0x55663E), { r: [-PI / 2, 0, 0], to: s, cast: false }); mesh(new THREE.PlaneGeometry(1.2, 9), soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [-0.9, 0.01, 6.3], to: s, cast: false }); mesh(new THREE.PlaneGeometry(60, 3.2), soft(0x5A5A62), { r: [-PI / 2, 0, 0], p: [0, 0.01, 12.2], to: s, cast: false });
  const Hs = houseOut({ w: 4.8, h: 2.9, d: 4.2, roofH: 1.8, wins: [[1.15, 1.75, 1.05, 1.15]], attic: false, doorX: -0.9, wall: 0xC9B894, roof: 0x6B4038, trim: 0xF2EBDD, door: 0x3E6A5A, pane: false }); Hs.g.position.set(0, 0, -1.0); s.add(Hs.g); Hs.lit(0, 1); Hs.porch.intensity = 5; Hs.porchGlow.material.opacity = 0.5;
  fence(s, -6, 6, 9.8, { color: 0xF2EBDD, gate: [-1.5, -0.3] }); for (const [x, z, r0] of [[2.9, 2.6, 0.75], [-3.4, 2.0, 0.6], [3.6, 3.3, 0.5]]) sph(r0, soft(0x4A6B3A), { p: [x, r0 * 0.75, z], s: [1.15, 0.9, 1], to: s });
  cyl(0.05, 0.07, 3.4, 0x2A2A32, { p: [4.4, 1.7, 10.4], to: s }, 8); sph(0.16, basic(0xFFE2A8), { p: [4.4, 3.5, 10.4], to: s, cast: false, recv: false }); glow(P.amber, 1.6, { p: [4.4, 3.5, 10.4], a: 0.6, to: s });
  bareTree(s, [-4.6, 0, -2.5], { s: 1.1, seed: 14, color: 0x3A3028 });
  const sun = moonLight(s, [-10, 5, 9], { color: 0xFFC890, i: 2.6, shadow: true }); sun.shadow.camera.far = 60; sun.shadow.camera.updateProjectionMatrix(); return { scene: s, H: Hs }; })();
// the old woman's house: her front door from the path, the chair by the door, her sitting room with the shelf
const LD = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x6F86B4); s.fog = new THREE.FogExp2(0x8090B0, 0.01); const hemi = new THREE.HemisphereLight(0xC9D0E8, 0x4A4034, 1.1); s.add(hemi);
  const side = soft(0xC9B894, { roughness: 0.95 }), wm = new THREE.MeshStandardMaterial({ map: paperTex([4, 1], [176, 150, 118], 61), roughness: 0.92 }), fm = new THREE.MeshStandardMaterial({ map: plankTex([3, 3], 63, [128, 92, 62]), roughness: 0.85 });
  mesh(new THREE.PlaneGeometry(40, 16), soft(0x6B6A62), { r: [-PI / 2, 0, 0], p: [0, -0.001, 8], to: s, cast: false }); mesh(new THREE.PlaneGeometry(1.3, 8), soft(0xB8AE9C), { r: [-PI / 2, 0, 0], p: [0, 0.004, 4], to: s, cast: false });
  wall(s, 'x', 0.0, -5, 5, 3.2, side, [{ a0: -0.48, a1: 0.48, y0: 0, y1: 2.05 }], 0.14); doorFrame(s, 'x', 0.0, -0.48, 0.48, 2.05, 0xF2EBDD, 0.2);
  for (let y = 0.3; y < 3.2; y += 0.3) { box(4.5, 0.02, 0.02, soft(0xA89A7A), { p: [-2.78, y, 0.075], to: s, cast: false }); box(4.5, 0.02, 0.02, soft(0xA89A7A), { p: [2.78, y, 0.075], to: s, cast: false }); }
  mesh(new THREE.PlaneGeometry(0.9, 0.5), soft(0x5A3A34), { r: [-PI / 2, 0, 0], p: [0, 0.006, 0.42], to: s, cast: false });
  const pot = grp({ p: [0.95, 0, 0.35], to: s }); cyl(0.15, 0.11, 0.26, 0xA85A3A, { p: [0, 0.13, 0], to: pot }); sph(0.2, soft(0x4A6B3A), { p: [0, 0.4, 0], s: [1, 0.9, 1], to: pot }); for (const [x, y, z] of [[0.08, 0.55, 0.05], [-0.1, 0.5, 0.08], [0.02, 0.58, -0.08]]) sph(0.045, soft(0xD9A860), { p: [x, y, z], to: pot });
  rbox(0.12, 0.2, 0.1, soft(0x2A2A32), { p: [0.82, 2.05, 0.12], to: s, rad: 0.02 }); const porch = lampLight(s, [0.82, 1.98, 0.3], { i: 7, dist: 6, halo: 0.8, a: 0.6 });
  // inside
  mesh(new THREE.PlaneGeometry(4.2, 4.2), fm, { r: [-PI / 2, 0, 0], p: [0, 0.002, -2.1], to: s, cast: false }); box(4.2, 0.1, 4.2, soft(0x9A8A72), { p: [0, 2.6, -2.1], to: s, cast: false });
  wall(s, 'x', -4.2, -2.1, 2.1, 2.55, wm); wall(s, 'z', -2.1, -4.2, 0, 2.55, wm, [{ a0: -3.3, a1: -2.2, y0: 0.95, y1: 2.0 }]); wall(s, 'z', 2.1, -4.2, 0, 2.55, wm);
  const win = mesh(new THREE.PlaneGeometry(1.1, 1.05), basic(0xF2C9A0), { p: [-2.2, 1.475, -2.75], r: [0, PI / 2, 0], to: s, cast: false, recv: false }); box(0.06, 1.05, 0.05, soft(0xF2EBDD), { p: [-2.06, 1.475, -2.75], to: s }); box(0.06, 0.05, 1.1, soft(0xF2EBDD), { p: [-2.06, 1.475, -2.75], to: s });
  const dr = door({ w: 0.96, h: 2.05, color: 0x3E6A5A }); dr.g.position.set(-0.48, 0, -0.05); dr.g.rotation.y = PI / 2 - 0.12; s.add(dr.g);
  // the chair by the door
  const ch = grp({ p: [0.95, 0, -0.75], r: [0, -PI / 2 - 0.25, 0], to: s }); rbox(0.44, 0.05, 0.42, soft(0x6B462C), { p: [0, 0.45, 0], to: ch, rad: 0.015 }); rbox(0.44, 0.52, 0.04, soft(0x6B462C), { p: [0, 0.75, -0.2], to: ch, rad: 0.015 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.02, 0.02, 0.45, 0x5A3A24, { p: [a, 0.225, b], to: ch }, 8);
  // armchair, side table and lamp by the window
  const ac = grp({ p: [-1.3, 0, -2.75], r: [0, PI / 2 - 0.35, 0], to: s }), acm = soft(0x7A4A4A); rbox(0.72, 0.3, 0.68, acm, { p: [0, 0.27, 0], to: ac, rad: 0.08 }); rbox(0.72, 0.62, 0.18, acm, { p: [0, 0.68, -0.28], to: ac, rad: 0.08 }); for (const sg of [-1, 1]) rbox(0.16, 0.3, 0.66, acm, { p: [sg * 0.37, 0.48, 0], to: ac, rad: 0.07 });
  rbox(0.4, 0.55, 0.4, soft(0x5A3A24), { p: [-1.55, 0.275, -3.7], to: s, rad: 0.02 }); const lamp = tableLamp(s, [-1.55, 0.55, -3.7]); lamp.on(1, 12);
  // the shelf on the back wall: a framed picture, the other shoe, a small vase
  rbox(1.5, 0.045, 0.26, soft(0x5A3A24), { p: [0.45, 1.22, -4.02], to: s, rad: 0.012 }); for (const x of [-0.15, 1.05]) rbox(0.04, 0.2, 0.2, soft(0x4A3020), { p: [x, 1.11, -4.04], to: s, rad: 0.01 });
  const fr = grp({ p: [-0.02, 1.245, -4.06], r: [-0.12, 0.12, 0], to: s }); rbox(0.26, 0.34, 0.02, soft(0x3A2A1E), { p: [0, 0.17, 0], to: fr, rad: 0.006 });
  mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, 180, (c, w, h) => { c.fillStyle = '#C9B48A'; c.fillRect(0, 0, w, h); c.fillStyle = '#7A6444'; c.fillRect(24, 70, 80, 80); c.beginPath(); c.moveTo(14, 72); c.lineTo(64, 30); c.lineTo(114, 72); c.closePath(); c.fill(); c.fillStyle = '#E9D8AE'; c.fillRect(40, 92, 16, 22); c.fillRect(74, 92, 16, 22); c.fillStyle = '#5A482E'; c.fillRect(56, 118, 16, 32); c.fillStyle = '#9A8660'; c.fillRect(0, 150, w, 30); }) }), { p: [0, 0.17, 0.011], to: fr, cast: false });
  const vase = grp({ p: [0.98, 1.245, -4.0], to: s }); lathe([[0.001, 0], [0.04, 0], [0.055, 0.06], [0.03, 0.14], [0.036, 0.17]], soft(0x58708A, { roughness: 0.4 }), { to: vase }, 16); for (const [dx, hh] of [[0.0, 0.2], [0.03, 0.16], [-0.03, 0.17]]) { cyl(0.003, 0.003, hh, 0x7A6A44, { p: [dx, 0.17 + hh / 2, 0], r: [0, 0, -dx * 5], to: vase }, 5); sph(0.02, soft(0xD9B870), { p: [dx * 1.9, 0.18 + hh, 0], to: vase }); }
  const shelfSpot = keyLight(s, [-0.5, 2.3, -2.6], [0.5, 1.25, -4.0], { color: 0xFFD9A8, i: 22, angle: 0.5, dist: 7, map: 1024 });
  const sun = moonLight(s, [-6, 4, 7], { color: 0xFFC890, i: 1.6 }); const inL = lampLight(s, [0, 2.1, -1.4], { i: 9, dist: 7, a: 0 });
  return { scene: s, door: dr, lamp, win, porch, hemi, shelfSpot, shelfY: 1.2425 }; })();
const SHELF = { x: 0.48, y: LD.shelfY, z: -4.0 };

// ===================================================================================== light states
const paneTex = canvasTex(128, 144, (g, w, h) => { g.fillStyle = '#6F8FD8'; g.fillRect(0, 0, w, h); }); DN.door.pane.material.map = paneTex; DN.door.pane.material.color.set(0xFFFFFF); DN.door.pane.material.needsUpdate = true;
// drawPane: what the glass shows. top, bottom: colours. kind: 'leaves', 'snow', 'rain' or null. a: strength of what falls.
function drawPane(top, bottom, kind, t, a = 1) {
  const g = paneTex.userData.g, w = 128, h = 144; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind) { const r = rnd(kind.length * 7); for (let i = 0; i < 26; i++) { const x0 = r() * w, sp = 0.35 + r() * 0.5, ph = r(); const y = ((t * sp * (kind === 'rain' ? 2.4 : kind === 'snow' ? 0.55 : 0.8) + ph) % 1) * (h + 20) - 10, x = x0 + Math.sin(t * 2 + i) * (kind === 'rain' ? 0 : 7);
    g.globalAlpha = a * 0.85; if (kind === 'leaves') { g.fillStyle = i % 2 ? '#8A3E1E' : '#5A2E14'; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.beginPath(); g.ellipse(0, 0, 5.5, 3, 0, 0, 7); g.fill(); g.restore(); }
    else if (kind === 'snow') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); } else { g.strokeStyle = '#E9F2FF'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 10); g.stroke(); } } g.globalAlpha = 1; }
  paneTex.needsUpdate = true;
}
const hex = (c) => '#' + new THREE.Color(c).getHexString();
function dnLight(t, dawn = 0, o = {}) {      // the stairwell at night (dawn = 0) or as grey morning comes (dawn = 1)
  const top = new THREE.Color(0x5E7BC8).lerp(new THREE.Color(0xBFC6D4), dawn), bot = new THREE.Color(0x7F9BE6).lerp(new THREE.Color(0xE6DCD2), dawn);
  drawPane(hex(top), hex(bot), null, t); DN.paneLight.color.copy(new THREE.Color(P.moon).lerp(new THREE.Color(0xD9DCE6), dawn)); DN.paneLight.intensity = lerp(110, 150, dawn) * (o.pane ?? 1);
  DN.scene.userData.hemi.intensity = lerp(1.3, 1.7, dawn); DN.scene.userData.hemi.color.set(0x3B55A8).lerp(new THREE.Color(0x8A94B4), dawn); DN.up.l.intensity = (o.up ?? 9) * (1 - dawn * 0.8); DN.dust.userData.drift(t); DN.scene.background.set(P.night).lerp(new THREE.Color(0x2A3048), dawn);
}
function hlNight(t, o = {}) { HL.bro(o.open ?? 0, o.lit ?? 0); HL.keyhole(o.key ?? 0); HL.dust.userData.drift(t); wander.g.visible = false; HL.sconce.l.intensity = o.sconce ?? 5; HL.scene.userData.hemi.intensity = o.hemi ?? 1.0; }
function brWarm(t) { BR.hemi.intensity = 1.1; BR.key.intensity = 0; BR.bounce.intensity = 0; BR.lamp.on(1, 13); BR.moonSpot.intensity = 30; BR.peek.visible = false; BR.dust.userData.drift(t); BR.shut.forEach((b) => (b.visible = false)); openG.visible = true; board.visible = false; BR.hallGlow.material.opacity = 0.2; }
function ktLight(mode) {                     // 'morning', 'afternoon', 'sunday'
  const m = { morning: [0xDCE6F2, 70, 0xFFF2DC, 3, 1.3], afternoon: [0xF2D9B0, 100, 0xFFD9A0, 4, 1.2], sunday: [0xF2E2C0, 60, 0xFFE2B8, 12, 1.25] }[mode];
  KT.win.material.color.set(m[0]); KT.sun.intensity = m[1]; KT.sun.color.set(m[2]); KT.pend.l.intensity = m[3]; KT.scene.userData.hemi.intensity = m[4]; KT.scene.userData.hemi.color.set(0xC9C2B4); KT.scene.background.set(0x8A7A66); KT.scene.fog.color.set(0x8A7A66); KT.scene.fog.density = 0.008;
}
function exNight(o = {}) { EX.day(0); EX.H.all(o.all ?? 0); if (o.one !== undefined) EX.H.lit(o.one, 1); EX.H.porch.intensity = o.porch ?? 0; EX.H.porchGlow.material.opacity = (o.porch ?? 0) > 0 ? 0.5 : 0; EX.hemi.intensity = o.hemi ?? 0.8; }
const stairPos = (i) => (i < 0 ? { y: 0, z: STAIR.z0 + 0.16 - (i + 1) * 0.16 } : i >= STAIR.n ? { y: DN.topY, z: DN.zTop - 0.15 - (i - STAIR.n) * 0.15 } : { y: stepY(i), z: stepZ(i) });
// the shoe on the stairs: it lands on the next step at each time in lands (dir +1 climbs, -1 goes down)
function stairShoe(t, lands, i0, dir = 1, x = 0, o = {}) {
  let i = i0, ph = 0; for (let n = 0; n < lands.length; n++) { const tl = lands[n], ts = tl - 0.24; if (t >= tl) i = i0 + dir * (n + 1); else { if (t > ts) ph = (t - ts) / 0.24; break; } }
  const a = stairPos(i), b = stairPos(i + dir), k = ease(ph); const y = lerp(a.y, b.y, k) + Math.sin(ph * PI) * 0.07, z = lerp(a.z, b.z, k);
  setShoe(DN, x, y, z, dir > 0 ? PI : 0, ph, o.rim ?? 1, Object.assign({ lift: 0.01, pitch: 0.3, fx: 0.3, fz: 0.5, fill: 0.9 }, o)); return { y, z, i };
}

// ===================================================================================== line 1: the bedroom, midnight
function brNight(t) { BR.hemi.intensity = 1.5; BR.key.intensity = 170; BR.bounce.intensity = 1.2; BR.lamp.on(0); BR.moonSpot.intensity = 60; BR.peek.visible = true; BR.dust.userData.drift(t);
  BR.shut.forEach((b) => (b.visible = true)); BR.boxes.visible = true; openG.visible = false; board.visible = false; BR.hallGlow.material.opacity = 0.4; }
// the child propped on her pillow, the blanket up to her nose
function kidInBed(t, o = {}) {
  into(BR, kid); kid.legs(false); kid.at(0.75, 0.44 - kid.legLen, -1.72, 0).pose({ legL: { f: PI / 2 }, legR: { f: PI / 2 }, lean: -0.42, head: [o.yaw ?? 0, o.pitch ?? -0.2], armL: { f: 0.2, o: 0.1 }, armR: { f: 0.2, o: 0.1 },
    look: o.look ?? [0, -0.5], lid: (o.lid ?? 0.02) + blink(t, o.blinkAt ?? -9), brow: o.brow ?? 0.7, browIn: o.browIn ?? 0.5 });
}
function s01(t) {         // frame 0: the small brown shoe mid-step in the blade of light, the child's eyes over the blanket
  brNight(t); fov(37); kidInBed(t, { look: [-0.2, -0.75], lid: -0.2, blinkAt: 1.15 });
  const ph = ((t + 0.2) % 0.56) / 0.56, n = Math.floor((t + 0.2) / 0.56);
  setShoe(BR, 0.5 + n * 0.09 + ease(clamp(ph / 0.8)) * 0.09, 0, 0.3, PI / 2, clamp(ph / 0.8), 1, { fx: 0.1, fz: 0.7, fill: 1.2 });
  const k = ease(seg(t, 0, C.s02)); shot(k, V(0.52, 0.1, 1.85), V(0.58, 0.11, 1.72), V(0.62, 0.45, -0.4), V(0.66, 0.45, -0.4)); paint(BR.scene, cam);
}
function s02(t) {         // the shoe, close: one small step after another, alone
  brNight(t); fov(34); kidInBed(t, { look: [-0.2, -0.8] }); const t0 = C.s02, q = (t - t0 + 0.2) / 0.52, n = Math.floor(q), ph = clamp((q - n) / 0.8);
  const x = 0.74 + n * 0.09 + ease(ph) * 0.09; setShoe(BR, x, 0, 0.3, PI / 2, ph, 1, { fx: 0.0, fz: 0.6, fill: 1.3 });
  const k = seg(t, t0, C.s03); shot(k, V(x - 0.1, 0.07, 1.02), V(x - 0.02, 0.075, 0.94), V(x + 0.02, 0.06, 0.3), V(x + 0.04, 0.06, 0.3)); paint(BR.scene, cam);
}
function s03(t) {         // her eyes over the blanket
  brNight(t); fov(30); const k = seg(t, C.s03, C.s04); kidInBed(t, { look: [-0.3 + 0.1 * k, -0.55], lid: -0.35, brow: 1.0, browIn: 0.6, blinkAt: C.s03 + 0.75 });
  setShoe(BR, 0.4, 0, 0.3, 2.2, 0, 1);
  shot(ease(k), V(0.55, 0.92, -0.2), V(0.6, 0.94, -0.36), V(0.75, 0.94, -1.8), V(0.75, 0.95, -1.8)); paint(BR.scene, cam);
}
function s04(t) {         // from above the bed: the door ajar, the blade of light, the shoe walking in along it
  brNight(t); fov(44); kidInBed(t, { look: [-0.4, -0.8] }); const w = shoeWalk(t, C.s04 - 2.3, [-1.5, 1.13], [0.2, 0.4], 0.42, 0.13);
  setShoe(BR, w.x, 0, w.z, w.ry, w.ph, 1, { fx: 0.3, fz: -0.3, fill: 0.6 });
  const k = ease(seg(t, C.s04, C.s05)); shot(k, V(1.15, 1.5, -0.9), V(1.05, 1.42, -0.8), V(-1.1, 0.85, 1.0), V(-1.05, 0.8, 0.97)); paint(BR.scene, cam);
}

// between two hands
const hands = (f) => { f.root.updateMatrixWorld(true); return f.handPos('L').add(f.handPos('R')).multiplyScalar(0.5); };
const carried = grp(); const carryBox = cardBox(0.34, 0.24, 0.3, { seed: 9 }); carried.add(carryBox);
const hallBoxes = (() => { const g = HL.boxes; const B = (w, h, d, x, y, z, ry, seed) => { const b = cardBox(w, h, d, { seed }); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); };
  B(0.5, 0.4, 0.44, 0.52, 0, 0.5, 0.1, 21); B(0.44, 0.34, 0.4, 0.54, 0.4, 0.5, -0.12, 22); B(0.5, 0.38, 0.44, 0.5, 0, -0.35, -0.05, 23); B(0.46, 0.36, 0.4, -0.52, 0, -3.9, 0.2, 24); B(0.4, 0.3, 0.36, -0.5, 0.36, -3.9, 0.0, 25); g.visible = false; return g; })();
const dadBox = cardBox(0.52, 0.38, 0.42, { seed: 31 }), momBox = cardBox(0.36, 0.26, 0.3, { seed: 32 });
const bag = (() => { const g = grp(); rbox(0.22, 0.16, 0.07, soft(0x4A3A30), { p: [0, -0.1, 0], to: g, rad: 0.02 }); mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 12, PI), soft(0x2A2018), { p: [0, -0.02, 0], to: g }); return g; })();
const mem = (scene, t) => { paint(scene, cam, 1, SEPIA); memoryFrame(t); };
const brownFoot = soft(0x7A4526), sockFoot = girl.lL.foot.material;
const oneShoe = (one) => { girl.lL.foot.material = brownFoot; girl.lR.foot.material = one ? sockFoot : brownFoot; };

// ===================================================================================== line 2: eleven, just moved in, the boxes
function kidStanding(o = {}) { BR.peek.visible = false; into(BR, kid); kid.legs(true); kid.at(-0.35, 0, 0.72, 0.25).pose({ armL: { f: 0.05, o: 0.12, e: 0.2 }, armR: { f: 0.05, o: 0.12, e: 0.2 }, head: o.head ?? [0.1, -0.16], look: o.look ?? [0.35, -0.3], lid: o.lid ?? 0.25, brow: -0.25, browIn: o.browIn ?? -0.55, smile: o.smile ?? -0.5 }); }
function s05(t) { brNight(t); fov(40); kidStanding(); BR.bounce.position.set(0.2, 1.0, 1.6); BR.bounce.intensity = 2.0; const k = K(t, 's05', 's06'); shot(k, V(0.3, 1.02, 2.2), V(0.22, 1.04, 2.1), V(-0.35, 0.9, 0.72), V(-0.35, 0.92, 0.72)); paint(BR.scene, cam); BR.bounce.position.set(0.1, 0.4, 0.7); }
function s06(t) {         // the upstairs hall on moving day: Dad with a box, Mom behind him
  hlNight(t, { sconce: 12, hemi: 1.9 }); hallBoxes.visible = true; fov(40); const k = seg(t, C.s06, C.s07), ph = t * 6.2, z = -2.1 + 0.9 * k; into(HL, dad, mom, dadBox, momBox, fill); fill.position.set(0.3, 1.6, z + 1.9); fill.intensity = 7;
  dad.at(-0.12, Math.abs(Math.sin(ph)) * 0.012, z, 0).pose(Object.assign({ armL: { f: 0.55, e: 0.75, o: 0.14 }, armR: { f: 0.55, e: 0.75, o: 0.14 }, head: [0.1, -0.05], smile: 0.5, lid: 0.2 }, walkLegs(ph)));
  let h = hands(dad); dadBox.position.set(h.x, h.y - 0.2, h.z + 0.02);
  mom.at(0.3, Math.abs(Math.sin(ph + 1.5)) * 0.012, z - 1.15, 0).pose(Object.assign({ armL: { f: 0.6, e: 0.9, o: 0.1 }, armR: { f: 0.6, e: 0.9, o: 0.1 }, head: [-0.25, 0.05], look: [-0.4, 0.2], smile: 0.6 }, walkLegs(ph + 1.5)));
  h = hands(mom); momBox.position.set(h.x, h.y - 0.14, h.z + 0.02);
  shot(ease(k), V(0.3, 1.25, 2.6), V(0.26, 1.25, 2.4), V(0, 1.02, -1.4), V(0, 1.02, -1.4)); paint(HL.scene, cam); hallBoxes.visible = false;
}
function s07(t) { brNight(t); fov(30); const k = seg(t, C.s07, C.s08); kidStanding({ head: [0.2 + 0.15 * k, -0.12 - 0.1 * k], look: [0.5, -0.5], lid: 0.28 + blink(t, C.s07 + 0.9, 0.2), browIn: -0.7, smile: -0.65 }); BR.bounce.position.set(0.2, 1.0, 1.6); BR.bounce.intensity = 2.0;
  shot(ease(k), V(-0.02, 1.2, 1.85), V(-0.06, 1.2, 1.75), V(-0.35, 1.16, 0.72), V(-0.35, 1.16, 0.72)); paint(BR.scene, cam); BR.bounce.position.set(0.1, 0.4, 0.7); }
function s08(t) {         // her boxes, still taped shut
  brNight(t); fov(36); BR.peek.visible = false; into(BR, fill); fill.position.set(-0.75, 1.0, -0.75); fill.intensity = 2.6; const k = K(t, 's08', 's09');
  shot(k, V(-0.45, 0.82, -0.05), V(-0.62, 0.78, -0.42), V(-1.28, 0.58, -1.85), V(-1.3, 0.58, -1.85)); paint(BR.scene, cam); }

// ===================================================================================== line 3: the old house and the things it kept
function s09(t) { exNight({ one: 2 }); fov(40); const k = K(t, 's09', 's10'); shot(k, V(1.5, 0.9, 14.6), V(1.3, 1.0, 13.4), V(0, 3.9, -5.4), V(0, 3.9, -5.4)); paint(EX.scene, cam); }
function s10(t) { KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const k = K(t, 's10', 's11'), x = lerp(-0.3, 0.3, k); shot(0, V(x + 0.1, 1.3, 1.55), V(0, 0, 0), V(x, 1.26, 0), V(0, 0, 0)); paint(KS.scene, cam); }
function s11(t) { KS.stir(t, 0); KS.dust.userData.drift(t); fov(32); const k = seg(t, C.s11, C.s12), x = lerp(-0.5, 0.35, ease(k)); shot(0, V(x + 0.1, 1.98, 1.05), V(0, 0, 0), V(x, 1.92, 0), V(0, 0, 0)); paint(KS.scene, cam); }
function s12(t) { KS.stir(t, seg(t, C.s12 + 0.1, C.s12 + 0.85)); KS.dust.userData.drift(t); fov(36); const k = K(t, 's12', 's13'); shot(k, V(0.15, 1.38, 1.3), V(0.02, 1.36, 1.15), V(-0.03, 1.31, 0), V(-0.03, 1.31, 0)); paint(KS.scene, cam); }
function s13(t) {         // along the hall floor: a marble, a key and a spinning top go looking
  hlNight(t, { sconce: 5 }); wander.g.visible = true; fov(40); const u = t - C.s13;
  wander.marble.position.set(-0.2, 0, -1.3 + u * 0.95); wander.marble.rotation.x = u * 30;
  wander.key.position.set(0.12, Math.abs(Math.sin(u * 9)) * 0.035, -0.9 + u * 0.6); wander.key.rotation.z = Math.sin(u * 9) * 0.25;
  wander.top.position.set(0.4 + Math.sin(u * 3) * 0.05, 0, -2.1 + u * 0.8); wander.top.rotation.y = u * 40; wander.top.rotation.z = 0.12;
  const k = K(t, 's13', 's14'); shot(k, V(0.42, 0.13, 1.25), V(0.36, 0.14, 1.12), V(0.0, 0.1, -0.6), V(0.0, 0.1, -0.6)); paint(HL.scene, cam);
}
// ===================================================================================== line 4: tap, tap, tap: the shoe climbs the stairs
const TAP = [T(4, 'tap') + 0.12, T(4, 'tap#2') + 0.12, T(4, 'tap#3') + 0.12];
const LAND = [C.s17 + 0.34, C.s17 + 0.78, C.s17 + 1.22];          // the three taps that play alone
function s14(t) { dnLight(t, 0, { up: 12 }); fov(42); stairShoe(t, TAP, -1, 1, -0.05, { fill: 1.2, fx: 0.3, fz: -0.5 }); const k = K(t, 's14', 's15'); shot(k, V(0.3, stepY(4) + 0.85, stepZ(4) - 0.1), V(0.26, stepY(4) + 0.78, stepZ(4)), V(0, 0.2, -0.6), V(0, 0.24, -0.68)); paint(DN.scene, cam); }
function s15(t) { dnLight(t, 0, { up: 14 }); fov(32); const r = stairShoe(t, [C.s15 + 0.72], 2, 1, -0.05, { fx: 0.4, fz: 0.5, fill: 1.4 }); const k = K(t, 's15', 's16'); shot(k, V(0.34, stepY(3) + 0.3, stepZ(2) + 0.72), V(0.3, stepY(3) + 0.34, stepZ(2) + 0.62), V(-0.05, stepY(2) + 0.1, stepZ(3) + 0.12), V(-0.05, stepY(3) + 0.02, stepZ(3))); paint(DN.scene, cam); }
function s16(t) { dnLight(t, 0, { up: 16 }); fov(40); stairShoe(t, [0.3, 0.74, 1.18, 1.62].map((d) => C.s16 + d), 3, 1, -0.1, { fx: 0.5, fz: 0.3, fill: 1.4 }); const k = K(t, 's16', 's17'); shot(k, V(1.3, 2.55, -0.55), V(1.25, 2.7, -0.9), V(-0.05, stepY(5), stepZ(5)), V(-0.05, stepY(6), stepZ(6))); paint(DN.scene, cam); }
function s17(t) { dnLight(t, 0, { up: 16 }); fov(40); stairShoe(t, LAND, 10, 1, -0.12, { fx: 0.4, fz: -0.6, fill: 1.4 }); const k = K(t, 's17', 's18'); shot(k, V(0.2, DN.topY + 0.16, DN.zTop - 1.75), V(0.16, DN.topY + 0.15, DN.zTop - 1.6), V(-0.1, DN.topY + 0.14, DN.zTop + 0.1), V(-0.1, DN.topY + 0.1, DN.zTop - 0.1)); paint(DN.scene, cam); }
// ===================================================================================== lines 5 to 7: brother, sister, Mabel
function s18(t) {         // the brother in his doorway: it's the pipes
  hlNight(t, { open: 1, lit: 1, sconce: 4 }); fov(50); const k = seg(t, C.s18, C.s19), late = seg(k, 0.62, 0.8); into(HL, bro, fill); fill.position.set(-0.5, 1.6, -1.3); fill.intensity = 1.6;
  bro.at(0.7, 0, -1.76, -PI / 2 + 0.12).pose({ armL: { f: 0.1, o: 0.14, e: 0.5 }, armR: { f: 0.45, o: 0.5 + 0.06 * Math.sin(k * 7), e: 1.7 }, head: [0.1 - 0.5 * late, 0.04, 0.1 * (1 - late)], look: [-0.2 + 0.9 * late, -0.1], lid: 0.38 - 0.3 * late + blink(t, C.s18 + 0.6), brow: 0.3 + 0.5 * late, browIn: 0.5 * late, smile: 0.15 - 0.3 * late });
  shot(ease(k), V(-0.76, 1.42, -1.4), V(-0.74, 1.42, -1.48), V(0.7, 1.32, -1.76), V(0.7, 1.32, -1.76)); paint(HL.scene, cam);
}
function s19(t) {         // he left the light on: the strip under his door, and the shoe passing it
  hlNight(t, { open: 0, lit: 1, sconce: 3 }); fov(40); const w = shoeWalk(t, C.s19 - 0.6, [0.2, -2.75], [0.2, -0.8], 0.42, 0.13); setShoe(HL, w.x, 0, w.z, w.ry, w.ph, 1, { fx: -0.3, fz: 0.5, fill: 0.5 });
  const k = K(t, 's19', 's20'); shot(k, V(-0.6, 0.3, -0.1), V(-0.56, 0.28, -0.3), V(0.8, 0.32, -1.75), V(0.8, 0.3, -1.75)); paint(HL.scene, cam);
}
function sisOnStairs(t, o = {}) { into(DN, sis, sock); sis.at(-0.14, stepY(4) - sis.legLen + 0.035, stepZ(4) + 0.03, 0.12).pose({ legL: { f: PI / 2 - 0.25, k: PI / 2 - 0.35 }, legR: { f: PI / 2 - 0.25, k: PI / 2 - 0.35 }, armL: { f: 0.2, o: 0.62 + (o.pat ?? 0), e: 0.2 }, armR: { f: 0.5, e: 0.9, o: -0.1 }, lean: 0.12, tilt: -0.12, head: [0.55, -0.4], look: [0.3, -0.6], lid: 0.2 + blink(t, C.s20 + 1.0), smile: 0.7, brow: 0.3 });
  sock.position.set(0.3, stepY(4) + 0.012, stepZ(4) + 0.02); sock.rotation.y = 0.5; }
function s20(t) { dnLight(t, 0, { up: 16 }); fov(38); const k = seg(t, C.s20, C.s21); sisOnStairs(t, { pat: 0.08 * Math.sin(k * 9) * (k < 0.7 ? 1 : 0) }); into(DN, fill); fill.position.set(0.5, 1.7, -0.7); fill.intensity = 3.2; shot(ease(k), V(0.62, 1.55, 0.45), V(0.56, 1.5, 0.3), V(0.08, 1.1, -1.7), V(0.1, 1.09, -1.7)); paint(DN.scene, cam); }
function s21(t) {         // so it wouldn't be cold: the sock on the step, and the shoe stopping beside it
  dnLight(t, 0, { up: 16 }); fov(32); into(DN, sock); sock.position.set(0.25, stepY(4) + 0.004, stepZ(4) + 0.02); sock.rotation.y = 1.25;
  const tl = C.s21 + 0.55; stairShoe(t, [tl], 3, 1, -0.02, { fx: 0.5, fz: 0.5, fill: 1.5 }); const turn = ease(seg(t, tl + 0.2, tl + 0.7)); sh.root.rotation.y = PI - 0.7 * turn; sh.tilt.rotation.x = -0.12 * Math.sin(turn * PI);
  const k = K(t, 's21', 's22'); shot(k, V(0.42, stepY(4) + 0.45, stepZ(4) + 1.25), V(0.38, stepY(4) + 0.4, stepZ(4) + 1.1), V(0.11, stepY(4) + 0.0, stepZ(4)), V(0.11, stepY(4) + 0.0, stepZ(4))); paint(DN.scene, cam);
}
function s22(t) {         // Mabel: an old dog, grey round the muzzle, who always knows first
  hlNight(t, { sconce: 6 }); fov(32); const k = seg(t, C.s22, C.s23); into(HL, mabel, fill); fill.position.set(0.7, 0.9, 2.2); fill.intensity = 2.0;
  mabel.at(0.0, 0, 0.9, 0.45).pose({ head: [-0.5 - 0.3 * ease(k), 0.05 + 0.1 * ease(k)], neck: 0.28 - 0.28 * ease(k), ear: 0.5 * k, lid: 0.35 - 0.3 * k, tail: -0.3, brow: k });
  shot(ease(k), V(0.55, 0.62, 2.45), V(0.5, 0.6, 2.35), V(0.02, 0.43, 0.98), V(0.02, 0.45, 0.98)); paint(HL.scene, cam);
}
function s23(t) {         // she growled before it came
  hlNight(t, { sconce: 7 }); fov(36); const k = seg(t, C.s23, C.s24), j = Math.sin(t * 46) * 0.003; into(HL, mabel, fill); fill.position.set(0.5, 0.5, -2.0); fill.intensity = 1.2;
  mabel.at(j, 0, -0.6, PI).pose({ crouch: 1, head: [0, 0.3], neck: 0.55, ear: 1, tail: -0.5, brow: -1, lid: 0.3, jaw: 0.3 + 0.2 * Math.sin(t * 30) });
  shot(ease(k), V(0.42, 0.42, -2.3), V(0.38, 0.4, -2.12), V(0, 0.3, -0.75), V(0, 0.3, -0.75)); paint(HL.scene, cam);
}
function s24(t) {         // then she followed it, tail down
  hlNight(t, { sconce: 6 }); fov(40); const w = shoeWalk(t, C.s24 - 0.5, [0.14, -1.9], [0.14, 0.5], 0.44, 0.13); setShoe(HL, w.x, 0, w.z, w.ry, w.ph, 1, { fx: 0.3, fz: 0.6, fill: 1.0 }); into(HL, mabel);
  mabel.at(-0.14, 0, w.z - 0.85, 0.06).pose({ walk: t * 5.2, tail: -1, head: [0.15, -0.1], neck: 0.4, ear: 0.6, lid: 0.25, brow: 0.5 });
  const k = K(t, 's24', 's25'); shot(k, V(0.55, 0.8, 1.55), V(0.5, 0.74, 1.45), V(0.0, 0.2, -1.0), V(0.0, 0.2, -0.75)); paint(HL.scene, cam);
}
// ===================================================================================== lines 8 and 9: to the bed, back to the front door
function kidLeans(t, o = {}) { BR.peek.visible = false; into(BR, kid); kid.legs(false); kid.at(0.44, 0.44 - kid.legLen, -1.05, -PI / 2).pose({ lean: 0.42, armL: { f: 0.55, e: 0.5, o: 0.1 }, armR: { f: 0.55, e: 0.5, o: 0.1 }, head: [o.yaw ?? 0, -0.45], look: o.look ?? [0, -0.8], lid: 0.05 + blink(t, o.blinkAt ?? -9), brow: 0.6, browIn: 0.35 }); }
function s25(t) {         // every night it walked to my bed
  brNight(t); fov(42); const w = shoeWalk(t, C.s25 - 0.5, [-0.82, 0.22], [-0.38, -0.6], 0.42, 0.13); setShoe(BR, w.x, 0, w.z, w.ry, w.ph, 1, { fx: -0.4, fz: 0.3, fill: 1.2 }); kidLeans(t, { blinkAt: C.s25 + 1.2 }); BR.bounce.position.set(-0.5, 0.7, -0.5); BR.bounce.intensity = 2.6;
  const k = K(t, 's25', 's26'); shot(k, V(-1.3, 0.3, 0.55), V(-1.2, 0.3, 0.4), V(-0.1, 0.36, -0.95), V(-0.1, 0.36, -0.95)); paint(BR.scene, cam); BR.bounce.position.set(0.1, 0.4, 0.7);
}
function s26(t) {         // turned
  brNight(t); fov(32); const k = seg(t, C.s26 + 0.08, C.s27 - 0.05), q = k * 2; setShoe(BR, -0.38, 0, -0.6, 2.63 - PI * ease(k), q % 1, 1, { lift: 0.022, pitch: 0.22, fx: -0.4, fz: 0.4, fill: 1.4 }); kidLeans(t);
  shot(0, V(-0.9, 0.13, -0.12), V(0, 0, 0), V(-0.38, 0.06, -0.6), V(0, 0, 0)); paint(BR.scene, cam);
}
function s27(t) { dnLight(t, 0, { up: 14 }); fov(42); stairShoe(t, [0.25, 0.66, 1.07, 1.48, 1.89].map((d) => C.s27 + d), 6, -1, 0.02, { fill: 1.2, fx: 0.3, fz: 0.6 }); const k = K(t, 's27', 's28'); shot(k, V(0.5, 0.55, 2.0), V(0.45, 0.5, 1.8), V(0, 0.95, -1.5), V(0, 0.8, -1.3)); paint(DN.scene, cam); }
function s28(t) {         // it stood there until morning: the glass turns from moon blue to grey
  const k = seg(t, C.s28, C.s29); dnLight(t, ease(seg(k, 0.25, 1)), { up: 6 }); fov(46); setShoe(DN, 0, 0, 2.42, 0, 0, 1, { fx: 0.5, fz: -0.5, fill: 1.0 });
  shot(ease(k), V(1.15, 0.3, 0.75), V(1.05, 0.3, 0.95), V(0, 0.52, 2.7), V(0, 0.5, 2.7)); paint(DN.scene, cam);
}
function kidOnStairs(t, o = {}) { into(DN, kid); kid.legs(true); kid.at(0.0, stepY(2) - kid.legLen + 0.04, stepZ(2) + 0.05, 0).pose({ legL: { f: PI / 2 - 0.3, k: PI / 2 - 0.42 }, legR: { f: PI / 2 - 0.3, k: PI / 2 - 0.42 }, armL: { f: 0.95, e: 1.75, o: -0.1 }, armR: { f: 0.95, e: 1.75, o: -0.1 }, lean: 0.3, head: [0, 0.1], look: [0, -0.5], lid: 0.15 + blink(t, o.blinkAt ?? -9), brow: 0.35, browIn: 0.45, smile: 0.0 }); }
function s29(t) { dnLight(t, 1, { up: 3 }); fov(46); setShoe(DN, 0.08, 0, 1.6, 0, 0, 1, { fx: 0.4, fz: 0.6, fill: 0.9 }); kidOnStairs(t, { blinkAt: C.s29 + 0.8 }); const k = K(t, 's29', 's30'); shot(k, V(0.4, 0.15, 2.9), V(0.36, 0.16, 2.82), V(0.0, 0.5, 0.5), V(0.0, 0.52, 0.5)); paint(DN.scene, cam); }
function s30(t) {         // it wanted out: the tall door, the pale glass, the small shoe
  dnLight(t, 1, { up: 2 }); fov(52); const hop = seg(t, T(9, 'out') - 0.15, T(9, 'out') + 0.1); setShoe(DN, 0, 0, 2.25 + 0.12 * ease(hop), 0, hop < 1 ? hop : 0, 1, { fx: 0.4, fz: -0.7, fill: 1.1 });
  const k = K(t, 's30', 's31'); shot(k, V(0.12, 0.06, 0.45), V(0.1, 0.07, 0.65), V(0, 0.72, 3.0), V(0, 0.76, 3.0)); paint(DN.scene, cam);
}
// ===================================================================================== line 10: the name, and Mom finds her
function s31(t) {         // inside the shoe
  ktLight('morning'); KT.places.forEach((p) => (p.visible = false)); desk.visible = false; fov(34); const k = seg(t, C.s31, C.s32); into(KT, kid, sh, shGold, fill); kid.legs(true);
  kid.at(-0.5, 0.49 - kid.legLen, 0.7, PI).pose(Object.assign({ armL: { f: 1.15, e: 1.2, o: -0.14 }, armR: { f: 1.15, e: 1.2, o: -0.14 }, lean: 0.12, head: [0, -0.4], look: [0, -0.7], lid: 0.12 + blink(t, C.s31 + 0.9), brow: 0.5 }, seated));
  const h = hands(kid); sh.at(h.x, h.y + 0.03, h.z - 0.03, PI / 2).step(0).rim(0.8); sh.root.rotation.set(0.12 + 0.12 * Math.sin(k * 4), PI / 2, 0); shGold.position.copy(h); shGold.intensity = 0.3; fill.position.set(h.x - 0.2, h.y + 0.3, h.z - 0.5); fill.intensity = 1.2;
  shot(ease(k), V(-0.32, 1.22, -0.95), V(-0.36, 1.18, -0.8), V(-0.5, 1.0, 0.5), V(-0.5, 1.0, 0.5)); paint(KT.scene, cam);
}
function s32(t) { fov(34); const k = K(t, 's32', 's33'); shot(k, V(0.3, 3.6, 0.5), V(0.15, 3.05, 0.35), V(0, 0, -0.05), V(0, 0, -0.08)); paint(MAC.scene, cam); }
function s33(t) {         // Mom, a phone book and a town map
  ktLight('afternoon'); KT.places.forEach((p) => (p.visible = false)); desk.visible = true; fov(44); const k = seg(t, C.s33, C.s34); into(KT, mom); setShoe(KT, -0.02, 0.775, 0.34, 2.2, 0, 0.7, { fill: 0 });
  mom.at(0.3, 0, -0.74, 0).pose({ lean: 0.45, armL: { f: 1.1 + 0.1 * Math.sin(k * 5), e: 0.2, o: 0.12 }, armR: { f: 1.0, e: 0.5, o: -0.35 }, head: [0.05, -0.35], look: [0.2, -0.7], lid: 0.25 + blink(t, C.s33 + 1.1), smile: 0.35 + 0.3 * k, brow: 0.3 });
  shot(ease(k), V(0.95, 1.8, 1.9), V(0.88, 1.74, 1.75), V(0.25, 1.02, -0.25), V(0.26, 1.02, -0.25)); paint(KT.scene, cam);
}
function s34(t) { fov(40); const k = K(t, 's34', 's35'); shot(k, V(1.3, 1.3, 13.2), V(1.0, 1.35, 12.0), V(-0.1, 1.75, -1), V(-0.1, 1.75, -1)); paint(CT.scene, cam); }

// ===================================================================================== line 11: she lived in our house until she was six
function s35(t) {         // an old photograph: a small girl on the steps of our house
  EX.day(1); EX.H.all(0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; fov(40); into(EX, girl); oneShoe(false);
  girl.at(0.05, 0.45, -1.42, 0).pose({ armL: { o: 0.12 }, armR: { o: 0.12 }, smile: 0.8, lid: 0.2 });
  aim(cam, V(0.15, 1.35, 3.0), V(0.0, 1.55, -2.4)); R.render(EX.scene, cam); EX.day(0);
  const k = K(t, 's35', 's36'), sc = lerp(1.38, 1.5, k), g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5A4636'); g.addColorStop(1, '#3A2C22'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 860); ctx.scale(sc, sc); ctx.rotate(-0.025);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24; ctx.fillStyle = '#2E2016'; roundRect(-345, -485, 690, 970, 12); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#E6D9BC'; ctx.fillRect(-310, -450, 620, 900); ctx.filter = SEPIA; ctx.drawImage(document.getElementById('gl'), 0, 150, 1080, 1620, -272, -412, 544, 824); ctx.filter = 'none';
  const v = ctx.createRadialGradient(0, 0, 200, 0, 0, 520); v.addColorStop(0, 'rgba(60,40,16,0)'); v.addColorStop(1, 'rgba(50,30,10,0.55)'); ctx.fillStyle = v; ctx.fillRect(-272, -412, 544, 824);
  ctx.globalAlpha = 0.08; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-272, -412); ctx.lineTo(-60, -412); ctx.lineTo(-272, 60); ctx.closePath(); ctx.fill(); ctx.restore();
}
function ladyAtWindow(t, o = {}) { into(LD, lady); lady.at(-1.2, 0, -2.6, -PI / 2 - 0.25).pose({ armL: { f: 0.55, e: 1.3, o: -0.22 }, armR: { f: 0.55, e: 1.3, o: -0.22 }, head: [0.1, 0.02], look: [0.2, 0.1], lid: 0.35 + blink(t, o.blinkAt ?? -9, 0.2), brow: 0.2, browIn: 0.6, smile: -0.15 }); }
function s36(t) { fov(40); ladyAtWindow(t, { blinkAt: C.s36 + 0.7 }); const k = K(t, 's36', 's37'); shot(k, V(-2.0, 1.38, -3.12), V(-2.0, 1.38, -3.02), V(-1.2, 1.33, -2.62), V(-1.2, 1.33, -2.62)); paint(LD.scene, cam); }
// ===================================================================================== lines 12 and 13: her door, the shelf
function atHerDoor(t, o = {}) { into(LD, kid, lady, sh, shGold); kid.legs(true); kid.at(0.2, 0, 0.95, PI - 0.5).pose({ armL: { f: 0.9, e: 0.9, o: -0.12 }, armR: { f: 0.9, e: 0.9, o: -0.12 }, head: [0.3, 0.22], look: [0, 0.3], brow: 0.4, browIn: 0.3 });
  const h = hands(kid); sh.at(h.x, h.y + 0.0, h.z, PI / 2).step(0).rim(1); sh.root.rotation.set(0, 2.0, 0); shGold.position.copy(h); shGold.intensity = 0.5;
  lady.at(-0.06, 0, -0.42, 0.15).pose(Object.assign({ armL: { f: 0.1, o: 0.2, e: 0.3 }, armR: { f: 0.35, e: 1.2, o: -0.2 }, head: [0.1, -0.3], look: [0.2, -0.6], lid: 0.2, brow: 0.2 }, o.lady ?? {})); }
function s37(t) { fov(42); atHerDoor(t); const k = K(t, 's37', 's38'); shot(k, V(1.15, 1.25, 2.55), V(1.05, 1.25, 2.35), V(0.12, 1.02, 0.25), V(0.12, 1.02, 0.25)); paint(LD.scene, cam); }
function s38(t) {         // she didn't scream
  fov(32); const k = seg(t, C.s38, C.s39), q = ease(seg(k, 0.1, 0.6)); atHerDoor(t, { lady: { lid: 0.2 - 0.6 * q, brow: 0.2 + 0.8 * q, browIn: 0.5 * q, open: 0.4 * q, head: [0.1, -0.3 + 0.05 * q], look: [0.2, -0.7] } });
  shot(ease(k), V(0.28, 1.4, 0.62), V(0.24, 1.4, 0.5), V(-0.06, 1.35, -0.42), V(-0.06, 1.35, -0.42)); paint(LD.scene, cam);
}
function s39(t) {         // she sat down
  fov(46); const k = seg(t, C.s39, C.s40), q = ease(seg(k, 0.08, 0.7)); into(LD, lady);
  lady.at(0.93, (0.5 - lady.legLen) * q, -0.75, -PI / 2 - 0.25).pose({ legL: { f: q * PI / 2, k: q * PI / 2 }, legR: { f: q * PI / 2, k: q * PI / 2 }, lean: 0.35 * Math.sin(q * PI) + 0.08 * q, armL: { f: 0.3 * q, e: 0.6 * q, o: 0.1 }, armR: { f: 0.75, e: 2.0, o: -0.32 }, head: [0.25, -0.3], look: [0.3, -0.5], lid: 0.45, brow: 0.5, browIn: 0.7, open: 0.15 });
  shot(ease(k), V(-0.15, 1.1, -0.35), V(-0.1, 1.02, -0.4), V(0.9, 0.95, -0.78), V(0.9, 0.86, -0.78)); paint(LD.scene, cam);
}
const onShelf = (S2, dx, ry = -PI / 2 + 0.22) => { into(LD, S2); S2.at(SHELF.x + dx, SHELF.y, SHELF.z + 0.02, ry).step(0); };
function s40(t) {         // then she showed me a shelf
  fov(42); const k = seg(t, C.s40, C.s41), q = ease(seg(k, 0.05, 0.55)); into(LD, lady, kid); onShelf(sh2, 0); kid.legs(true);
  lady.at(-0.12, 0, -3.5, 0.85).pose({ armL: { f: 0.5 * q, o: 1.25 * q + 0.1, e: 0.2 }, armR: { f: 0.1, o: 0.1 }, head: [-0.5, 0.1], look: [-0.4, 0.2], lid: 0.3, smile: 0.25, brow: 0.3, browIn: 0.4 });
  kid.at(1.0, 0, -2.5, PI + 0.25).pose({ armL: { f: 0.85, e: 1.1, o: -0.12 }, armR: { f: 0.85, e: 1.1, o: -0.12 }, head: [0.1, 0.3], look: [0, 0.4] });
  shot(ease(k), V(1.15, 1.4, -1.5), V(1.05, 1.38, -1.75), V(0.22, 1.18, -4.0), V(0.28, 1.2, -4.0)); paint(LD.scene, cam);
}
function s41(t) { fov(30); onShelf(sh2, 0); const k = K(t, 's41', 's42'); shot(k, V(0.2, 1.38, -3.0), V(0.4, 1.34, -3.3), V(0.47, 1.3, -4.0), V(0.48, 1.3, -4.0)); paint(LD.scene, cam); }

// ===================================================================================== lines 14 and 15: the memory (sepia)
function s42(t) {         // the night her family had to leave
  exNight({ porch: 10 }); EX.H.lit(0, 0.8); fov(42); into(EX, father, mother, girl, case1, case2, case3); oneShoe(true); const k = seg(t, C.s42, C.s43);
  father.at(-0.78, 0.45, -1.6, 0.15).pose({ armR: { o: 0.2, e: 0.1 }, armL: { o: 0.12 }, head: [0.3, -0.35], look: [0.3, -0.4], lid: 0.4, browIn: 0.5 }); case1.position.set(-1.28, 0.45, -1.45); case1.rotation.y = 0.2;
  mother.at(0.72, 0.45, -1.62, -0.2).pose({ armR: { o: 0.45, f: 0.15 }, armL: { o: 0.12 }, head: [0, 0.1], look: [0, 0.3], lid: 0.4, browIn: 0.6 }); case2.position.set(1.3, 0.45, -1.5); case2.rotation.y = -0.3; case3.position.set(0.5, 0.45, -1.22); case3.rotation.y = 0.1;
  girl.at(0.1, 0.45, -1.38, 0).pose({ armL: { o: 0.75, f: 0.1 }, armR: { o: 0.1 }, head: [0, -0.3], look: [0, -0.5], lid: 0.4, browIn: 0.6, smile: -0.4 });
  shot(ease(k), V(0.5, 1.2, 3.7), V(0.4, 1.25, 3.3), V(0, 1.35, -1.8), V(0, 1.35, -1.8)); mem(EX.scene, t);
}
const kneel = (f) => f.h * 0.04 - f.legLen * 0.48;
function girlAtBoard(t, o = {}) { brNight(t); BR.peek.visible = false; BR.boxes.visible = false; board.visible = true; into(BR, girl, sh2); oneShoe(true);
  girl.at(-0.9, kneel(girl), 0.38, 0).pose({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 }, lean: o.lean ?? 0.6, armL: { f: 0.95, e: 0.25, o: -0.15 }, armR: { f: 0.95, e: 0.25, o: -0.15 }, head: o.head ?? [0, -0.45], look: o.look ?? [0, -0.7], lid: o.lid ?? 0.2, brow: o.brow ?? 0.2, browIn: o.browIn ?? -0.3, smile: o.smile ?? 0 }); }
function s43(t) {         // she hid one shoe in the house
  const k = seg(t, C.s43, C.s44); girlAtBoard(t, { lean: 0.5 + 0.2 * ease(k) }); fov(40); const h = hands(girl); sh2.at(h.x, Math.max(-0.04, h.y - 0.04 - 0.05 * k), h.z + 0.03, PI / 2 + 0.2).step(0); sh2.root.rotation.z = 0.3 * (1 - k);
  shot(ease(k), V(0.4, 0.3, 1.9), V(0.3, 0.3, 1.78), V(-0.85, 0.38, 0.6), V(-0.85, 0.36, 0.62)); paint(BR.scene, cam, 1, SEPIA + ' brightness(1.25)'); memoryFrame(t);
}
function s44(t) {         // a small child's plan
  const k = seg(t, C.s44, C.s45), nod = Math.sin(seg(k, 0.45, 0.8) * PI) * 0.18; girlAtBoard(t, { lean: 0.22, head: [0.25, 0.08 - nod], look: [0.3, 0.1], lid: 0.12 + blink(t, C.s44 + 0.5), brow: -0.1, browIn: -0.55, smile: 0.35 }); fov(30);
  hide(sh2); girl.root.updateMatrixWorld(true); const hp = girl.head.getWorldPosition(new THREE.Vector3()); shot(ease(k), hp.clone().add(V(0.46, 0.04, 0.95)), hp.clone().add(V(0.4, 0.04, 0.84)), hp, hp); paint(BR.scene, cam, 1, SEPIA + ' brightness(1.3)'); memoryFrame(t);
}
function s45(t) {         // nobody leaves with one shoe
  dnLight(t, 0, { up: 18, pane: 0 }); fov(42); const k = seg(t, C.s45, C.s46); into(DN, girl, father, mother, case1, fill); oneShoe(true); fill.position.set(0.5, 1.5, 2.3); fill.intensity = 4.5;
  girl.at(0.08, 0, 0.75, 0.0).pose({ armL: { f: 0.55, e: 1.9, o: -0.38 }, armR: { f: 0.5, e: 1.95, o: -0.36 }, legR: { f: 0.5, k: 0.3 }, head: [-0.12, 0.3], look: [-0.2, 0.5], lid: 0.15, browIn: -0.7, brow: -0.2, smile: -0.15 });
  father.at(-0.5, 0, 1.95, PI + 0.25).pose({ armL: { o: 0.14 }, armR: { o: 0.2 }, lean: 0.1, head: [0.1, -0.35], look: [0, -0.6], lid: 0.4, browIn: 0.5 }); case1.position.set(-0.15, 0, 2.3); case1.rotation.y = 0.3;
  mother.at(0.7, 0, 2.05, PI - 0.3).pose({ armR: { f: 0.6, e: 2.1, o: -0.3 }, head: [0.1, -0.3], look: [0, -0.5], lid: 0.45, browIn: 0.7 });
  shot(ease(k), V(0.14, 0.82, 2.88), V(0.12, 0.78, 2.72), V(0.08, 0.5, 0.75), V(0.08, 0.5, 0.75)); paint(DN.scene, cam, 1, SEPIA); memoryFrame(t);
}
function s46(t) {         // they left anyway
  exNight({ porch: 8 }); fov(40); const k = seg(t, C.s46, C.s47), ph = t * 5.4, z = 2.6 + 1.1 * k; into(EX, father, mother, girl, case1, case2); oneShoe(true);
  father.at(-0.62, Math.abs(Math.sin(ph)) * 0.012, z + 0.25, 0).pose(Object.assign({ armL: { o: 0.14 }, armR: { o: 0.16 }, head: [0, -0.15], lid: 0.4, browIn: 0.4 }, walkLegs(ph)));
  case1.position.set(-1.05, 0.06, z + 0.25); case1.rotation.y = PI / 2; mother.at(0.6, Math.abs(Math.sin(ph + 1.2)) * 0.012, z, 0).pose(Object.assign({ armR: { o: 0.5, f: 0.1 }, armL: { o: 0.16 }, head: [-0.3, -0.2], look: [-0.5, -0.4], lid: 0.4, browIn: 0.6 }, walkLegs(ph + 1.2)));
  case2.position.set(1.0, 0.06, z); case2.rotation.y = PI / 2;
  girl.at(0.08, Math.abs(Math.sin(ph * 1.5)) * 0.01, z - 0.1, 0).pose(Object.assign({ armL: { o: 0.85, f: 0.1 }, armR: { o: 0.1 }, twist: -0.75, head: [-1.15, 0.1], look: [-0.6, 0.2], lid: 0.2, browIn: 0.7, smile: -0.4 }, walkLegs(ph * 1.5, 0.3)));
  shot(ease(k), V(1.0, 1.1, 8.2), V(0.9, 1.1, 8.5), V(0, 1.2, 2.2), V(0, 1.2, 2.6)); mem(EX.scene, t);
}

// ===================================================================================== lines 16 and 17: never angry
function s47(t) {         // all her life she believed
  fov(34); const k = seg(t, C.s47, C.s48); into(LD, lady, sh, shGold);
  lady.at(-1.24, 0.44 - lady.legLen, -2.72, PI / 2 - 0.35).pose(Object.assign({ armL: { f: 0.8, e: 1.15, o: -0.16 }, armR: { f: 0.8, e: 1.15, o: -0.16 }, lean: 0.1, head: [0.15, -0.42], look: [0, -0.7], lid: 0.5 + blink(t, C.s47 + 1.0, 0.25), brow: 0.3, browIn: 0.75, smile: -0.2 }, seated));
  const h = hands(lady); sh.at(h.x, h.y - 0.02, h.z, 0).step(0).rim(0.7); sh.root.rotation.set(0.2, 2.2, 0); shGold.position.copy(h); shGold.intensity = 0.4;
  shot(ease(k), V(0.2, 1.02, -1.85), V(0.1, 1.0, -1.95), V(-1.2, 0.84, -2.68), V(-1.2, 0.86, -2.68)); paint(LD.scene, cam);
}
function s48(t) { exNight({ all: 0, hemi: 0.75 }); fov(46); const k = K(t, 's48', 's49'); shot(k, V(-1.6, 0.45, 7.6), V(-1.35, 0.5, 6.7), V(0, 4.3, -5.4), V(0, 4.3, -5.4)); paint(EX.scene, cam, 1, 'saturate(0.6)'); }
function s49(t) {         // it was never angry: the pair, side by side again
  fov(34); onShelf(sh2, -0.045, 0.12); const k = seg(t, C.s49, C.s50); into(LD, sh, shGold); sh.at(SHELF.x + 0.045, SHELF.y, SHELF.z + 0.02, -0.08).step(0).rim(lerp(1.0, 0.6, k)); shGold.position.set(SHELF.x + 0.045, SHELF.y + 0.15, SHELF.z + 0.2); shGold.intensity = 0.6;
  shot(ease(k), V(0.52, 1.56, -3.3), V(0.5, 1.52, -3.42), V(0.48, 1.27, -3.98), V(0.48, 1.27, -3.98)); paint(LD.scene, cam);
}
const SEASON = [[0, '#5E7BC8', '#7F9BE6', null, 0x7F9BE6], [0.6, '#D9822E', '#F2B25A', 'leaves', 0xFFA040], [1.5, '#9FB6DC', '#E3ECFB', 'snow', 0xBFD2FF], [2.4, '#7FB07A', '#CFE2A0', 'rain', 0xB8E0A0], [3.3, '#F2B84A', '#FFD98A', null, 0xFFD070],
  [3.9, '#D9822E', '#F2B25A', 'leaves', 0xFFA040], [4.4, '#9FB6DC', '#E3ECFB', 'snow', 0xBFD2FF], [4.9, '#7FB07A', '#CFE2A0', 'rain', 0xB8E0A0], [5.3, '#F2B84A', '#FFD98A', null, 0xFFD27A]];
function s50(t) {         // every night since: the shoe at the front door while the seasons pass in the glass (the longest hold)
  const u = t - C.s50, k = seg(t, C.s50, C.s51); let i = 0; while (i + 1 < SEASON.length && u >= SEASON[i + 1][0]) i++; const a = SEASON[i], b = SEASON[Math.max(0, i - 1)], f = ease(seg(u, a[0], a[0] + 0.28));
  const mix = (x, y) => hex(new THREE.Color(y).lerp(new THREE.Color(x), f)); drawPane(mix(a[1], b[1]), mix(a[2], b[2]), a[3], t, f);
  DN.paneLight.color.copy(new THREE.Color(b[4]).lerp(new THREE.Color(a[4]), f)); DN.paneLight.intensity = 190; DN.scene.userData.hemi.intensity = 1.2; DN.scene.userData.hemi.color.set(0x3B55A8); DN.up.l.intensity = 2; DN.dust.userData.drift(t); DN.scene.background.set(P.night);
  fov(46); setShoe(DN, 0, 0, 2.4, 0, 0, 1 + 0.25 * Math.sin(t * 2.2), { fx: 0.5, fz: -0.6, fill: 1.0, gold: 0.7 });
  shot(ease(k), V(0.34, 0.3, -0.3), V(0.3, 0.26, 0.55), V(0, 0.72, 2.95), V(0, 0.6, 2.95)); paint(DN.scene, cam);
}
// ===================================================================================== line 18: Sunday
function s51(t) {         // she visited on Sunday
  EX.day(1); EX.H.all(0.22, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; fov(40); const k = seg(t, C.s51, C.s52), ph = t * 4.6; EX.gate.rotation.y = -1.35; into(EX, lady, mabel, kid, bag); kid.legs(true);
  lady.at(0.12, Math.abs(Math.sin(ph)) * 0.008, 7.9 - 0.9 * k, PI).pose(Object.assign({ armL: { o: 0.12 }, armR: { f: 0.2, e: 0.5, o: 0.1 } }, walkLegs(ph, 0.3))); lady.root.updateMatrixWorld(true); bag.position.copy(lady.handPos('R'));
  mabel.at(-0.25, 0, 2.2 + 2.6 * k, 0.05).pose({ walk: t * 9, tail: 0.9, wag: Math.sin(t * 20) * 0.5, head: [0, 0.2], ear: 0.1, lid: 0.15 });
  kid.at(0.6, 0.45, -1.5, 0).pose({ armL: { f: 0.1, o: 2.3 + 0.25 * Math.sin(t * 9), e: 0.3 }, armR: { o: 0.1 }, smile: 0.8 });
  shot(ease(k), V(1.15, 1.45, 12.2), V(1.0, 1.45, 11.6), V(0, 1.75, -1), V(0, 1.75, -1)); paint(EX.scene, cam); EX.gate.rotation.y = 0; EX.day(0);
}
function s52(t) {         // Mom set a sixth place at the table
  ktLight('sunday'); desk.visible = false; KT.places.forEach((p) => (p.visible = true)); fov(44); const k = seg(t, C.s52, C.s53), q = ease(seg(k, 0.15, 0.5)); into(KT, mom, sis);
  KT.places[5].position.y = 0.772 + 0.16 * (1 - q);
  mom.at(1.08, 0, 0.66, -2.25).pose({ lean: 0.4, armR: { f: 1.05 + 0.1 * (1 - q), e: 0.35, o: 0.1 }, armL: { f: 0.3, e: 0.6, o: 0.1 }, head: [0, -0.4], look: [0, -0.6], lid: 0.3, smile: 0.7 });
  sis.at(-1.15, 0, 0.75, 1.9).pose({ armL: { f: 0.9, e: 1.0 }, armR: { f: 0.9, e: 1.0 }, head: [0, 0.15], smile: 0.8, lid: 0.15 });
  shot(ease(k), V(-1.75, 1.95, 2.45), V(-1.6, 1.88, 2.3), V(0.45, 0.98, 0.15), V(0.48, 0.98, 0.15)); paint(KT.scene, cam); KT.places[5].position.y = 0.772;
}
function s53(t) {         // Mabel met her at the gate like an old friend
  EX.day(1); EX.H.all(0.22, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; fov(44); const k = seg(t, C.s53, C.s54), q = ease(seg(k, 0, 0.4)); EX.gate.rotation.y = -1.35; into(EX, lady, mabel);
  lady.at(0.1, 0, 8.3, PI).pose({ lean: 0.55 * q, armR: { f: 1.0 * q, e: 0.25, o: 0.05 }, armL: { o: 0.12, f: 0.2 * q }, head: [0, -0.2], look: [0, -0.6], lid: 0.3, smile: 0.9, brow: 0.4 });
  mabel.at(0.02, 0, 7.5, 0).pose({ head: [0, 0.5], neck: -0.25, tail: 0.85, wag: Math.sin(t * 24) * 0.6, ear: 0.0, lid: 0.35, brow: 1 }); mabel.root.rotation.z = Math.sin(t * 24) * 0.03;
  shot(ease(k), V(3.4, 0.85, 7.85), V(3.2, 0.85, 7.78), V(0.05, 0.78, 7.74), V(0.05, 0.78, 7.74)); paint(EX.scene, cam); EX.gate.rotation.y = 0; mabel.root.rotation.z = 0; EX.day(0);
}
// ===================================================================================== lines 19 and 20: the boxes, the house at peace
function s54(t) {         // that night I opened my boxes
  brWarm(t); fov(44); const k = seg(t, C.s54, C.s55), q = ease(seg(k, 0.1, 0.75)); into(BR, kid, book, heroBox, fill); kid.legs(false); fill.position.set(0.3, 1.1, 0.9); fill.intensity = 5.0;
  kid.at(-0.42, kneel(kid), -0.72, 0.12).pose({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 }, lean: 0.45 - 0.35 * q, armL: { f: 0.85 + 0.35 * q, e: 0.5 + 0.5 * q, o: -0.12 }, armR: { f: 0.85 + 0.35 * q, e: 0.5 + 0.5 * q, o: -0.12 }, head: [0, -0.35 + 0.2 * q], look: [0, -0.5], lid: 0.2 + blink(t, C.s54 + 1.6), smile: 0.65, brow: 0.3 });
  const h = hands(kid); book.position.set(h.x, h.y + 0.02, h.z + 0.02); book.rotation.set(1.2 - 0.3 * q, 0.1, 0);
  shot(ease(k), V(0.3, 0.9, 1.35), V(0.22, 0.86, 1.2), V(-0.4, 0.52, -0.5), V(-0.4, 0.55, -0.5)); paint(BR.scene, cam);
}
function s55(t) { exNight({ all: 1, porch: 8 }); fov(40); const k = K(t, 's55', 's56'); shot(k, V(0.9, 1.3, 12.2), V(1.1, 1.4, 13.6), V(0, 3.5, -5.4), V(0, 3.5, -5.4)); paint(EX.scene, cam); }
function s56(t) {         // you let it
  brWarm(t); fov(34); const k = seg(t, C.s56, C.s57); into(BR, kid, fill); kid.legs(false); fill.position.set(0.1, 1.3, -0.9); fill.intensity = 1.6;
  kid.at(0.75, 0.42 - kid.legLen, -1.5, 0).pose({ legL: { f: PI / 2 }, legR: { f: PI / 2 }, lean: -0.8, armL: { f: 0.3, o: 0.15 }, armR: { f: 0.3, o: 0.15 }, head: [-0.3, -0.5, 0.12], look: [-0.2, 0.0], lid: lerp(0.3, 0.97, ease(k)), smile: 0.75, brow: 0.2 });
  shot(ease(k), V(0.3, 1.22, -0.62), V(0.34, 1.16, -0.72), V(0.75, 0.74, -1.86), V(0.75, 0.74, -1.86)); paint(BR.scene, cam);
}
// ===================================================================================== line 21: the door at the end of the hall
function mabelStops(t, o = {}) { into(HL, mabel); const back = ease(seg(t, T(21, 'pass') - 0.1, T(21, 'pass') + 0.5)); mabel.at(0.04, 0, -1.75 + 0.12 * back, PI).pose(Object.assign({ crouch: 0.35 + 0.3 * back, tail: -0.9, ear: 0.95, head: [0, 0.08], neck: 0.1, lid: 0.08, brow: 1 }, o)); }
function s57(t) { hlNight(t, { sconce: 8, key: 0.12, hemi: 1.5 }); fov(38); mabelStops(t); into(HL, fill); fill.position.set(0.0, 1.7, -3.9); fill.intensity = 2.2; const k = K(t, 's57', 's57b'); shot(k, V(0.32, 0.52, 0.75), V(0.28, 0.5, 0.35), V(0, 0.66, -5.2), V(0, 0.66, -5.2)); paint(HL.scene, cam); }
function s57b(t) {       // the closed door at the end of the hall, from where she stands
  hlNight(t, { sconce: 8, key: 0.16, hemi: 1.5 }); fov(40); mabelStops(t); into(HL, fill); fill.position.set(0.0, 1.7, -3.9); fill.intensity = 2.6; const k = K(t, 's57b', 's58'); shot(k, V(0.1, 0.62, -2.35), V(0.06, 0.7, -3.0), V(0, 1.0, -5.26), V(0, 1.02, -5.26)); paint(HL.scene, cam); }
function s58(t) { hlNight(t, { sconce: 4, key: 0.2 }); fov(28); mabelStops(t, { head: [-0.1, 0.12] }); mabel.root.position.x += Math.sin(t * 40) * 0.002; into(HL, fill); fill.position.set(0.4, 0.7, -2.7); fill.intensity = 1.2; const k = K(t, 's58', 's59'); shot(k, V(0.34, 0.62, -3.2), V(0.3, 0.6, -3.08), V(0.04, 0.44, -1.85), V(0.04, 0.44, -1.85)); paint(HL.scene, cam); }
function s59(t) {         // the keyhole of the closed door glows faintly; the end card comes over it
  const g = 0.2 + 0.8 * ease(seg(t, C.s59, C.s59 + 1.3)) + 0.08 * Math.sin(t * 5); hlNight(t, { sconce: 3, key: g }); fov(34);
  shot(ease(seg(t, C.s59, DUR)), V(0.1, 0.98, -3.6), V(0.32, 0.88, -4.72), V(0.3, 0.9, -5.26), V(0.355, 0.85, -5.26)); paint(HL.scene, cam);
}
// ===================================================================================== the shot list
const NAMES = ['s02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17', 's18', 's19', 's20', 's21', 's22', 's23', 's24', 's25', 's26', 's27', 's28', 's29', 's30', 's31', 's32', 's33', 's34', 's35', 's36', 's37', 's38', 's39', 's40', 's41', 's42', 's43', 's44', 's45', 's46', 's47', 's48', 's49', 's50', 's51', 's52', 's53', 's54', 's55', 's56', 's57', 's57b', 's58', 's59'];
const FN = { s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s34, s35, s36, s37, s38, s39, s40, s41, s42, s43, s44, s45, s46, s47, s48, s49, s50, s51, s52, s53, s54, s55, s56, s57, s57b, s58, s59 };
const SHOTS = [[0, s01], ...NAMES.map((n) => [C[n], FN[n]])];
for (let i = 1; i < SHOTS.length; i++) if (!(SHOTS[i][0] > SHOTS[i - 1][0])) throw new Error('cut order at ' + NAMES[i - 1]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  hide(...everyone, carried, dadBox, momBox, bag, sock, book, heroBox, case1, case2, case3);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  const end = seg(t, C.s60, C.s60 + 0.45);
  finish(t, { caps: t < LAST + 0.3, overlay: () => {
    if (t < C.s03 + 0.3) { const a = 1 - seg(t, C.s03 - 0.05, C.s03 + 0.3); headline(['A SHOE WALKED', 'INTO MY ROOM'], t, { a, y: 232, size: 100 }); chip('FICTION', W / 2, 478, { a, size: 32 }); }
    if (end > 0) endCard(end, "THE DOG'S COLLAR");
  } });
}
const lands = (t0, from, to, beat, stride, a, b) => { const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / stride)); return [...Array(n)].map((_, i) => t0 + (i + 0.8) * beat).filter((x) => x >= a && x < b); };
const STEPS = [...[0, 1, 2].map((n) => (n + 0.8) * 0.56 - 0.2).filter((x) => x < C.s02), ...[0, 1, 2, 3].map((n) => C.s02 - 0.2 + (n + 0.8) * 0.52).filter((x) => x > C.s02 && x < C.s03),
  ...lands(C.s04 - 2.3, [-1.5, 1.13], [0.2, 0.4], 0.42, 0.13, C.s04, C.s05), C.s15 + 0.72, ...[0.3, 0.74, 1.18, 1.62].map((d) => C.s16 + d), ...lands(C.s19 - 0.6, [0.2, -2.75], [0.2, -0.8], 0.42, 0.13, C.s19, C.s20), C.s21 + 0.55,
  ...lands(C.s24 - 0.5, [0.14, -1.9], [0.14, 0.5], 0.44, 0.13, C.s24, C.s25), ...lands(C.s25 - 0.5, [-0.82, 0.22], [-0.38, -0.6], 0.42, 0.13, C.s25, C.s26), C.s26 + 0.3, C.s26 + 0.58, ...[0.25, 0.66, 1.07, 1.48, 1.89].map((d) => C.s27 + d), T(9, 'out') + 0.08];
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.EVENTS = { TAP, LAND, STEPS }; window.SHOTNAMES = ['s01', ...NAMES]; window.ready = true;
