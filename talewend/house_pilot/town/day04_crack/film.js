// YOU RUN THIS TOWN, Day 4: LAW 4, "No one can crack.", by @EnglandAintJumping-vro (a real YouTube comment under Day 3). Fiction: an invented town.
// window.frame(t) paints one frame onto #out. Every shot is keyed to the voice through cuts.json (written by cuts.py from lines.json and words.json).
// Y17: ONE law per film. The pole carries only today's sign and the empty sign for Law 5; no citizen carries an earlier law's prop. Calm camera, 12 shots.
// TODAY line of 2026-12-10 (17c): the first words are the law; Dad is already caught by it in frame 0 (an egg over a hot pan, frozen an inch from the rim).
// New today: eggs, the breakfast stall (table, stove, pan, carton), Mrs. Pell's bowl and her iced eggs with candles, Old Gus's crate, the fried egg. Last frame = frame 0.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, PI, SANS, T as PAL,
  TOWNCAST, citizens, walk, give, drop, blink, signBoard, bench, buildTown, paintTown, setCaps, finishTown } from '../kit/town.js';
await Promise.all([document.fonts.load('800 100px "Inter"'), document.fonts.load('italic 700 56px "Inter"'), document.fonts.load('700 40px "Inter"')]); await document.fonts.ready;
const ALL = (await (await fetch('../laws.json')).json()).laws, LAW = ALL.find((l) => l.day === 4), CU = await (await fetch('./cuts.json')).json();
setCaps(await (await fetch('./captions.json')).json());
const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
const K = (t, n) => seg(t, C[n], NEXT[n]);
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const decay = (t, at, f = 30, r = 9) => (t > at ? Math.sin((t - at) * f) * Math.exp(-(t - at) * r) : 0);
// ONE law on the pole (Y17): the town is built from today's law alone, so the pole shows LAW 4 and the empty LAW 5 sign, nothing older.
const TW = buildTown([LAW]), S = TW.scene, Z = citizens();
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw; aim(cam, V(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const rel = (f, x, y, z) => { f.root.updateMatrixWorld(true); return f.root.localToWorld(V(x, y, z)); };
const put = (k, x, z, ry = 0, pose = {}, y = 0) => { const f = Z[k]; S.add(f.root); f.at(x, y, z, ry).pose(pose); return f; };
const place = (o, x, y, z, ry = 0) => { S.add(o); o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.visible = true; return o; };

// ===================================================================================== the sign: the credit with a comment bubble (the winning comment on screen from frame 0)
const signTex4 = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#E04A3A'; g.fillRect(0, 0, w, 120); g.fillStyle = '#FFFFFF'; g.font = `800 92px "${SANS}"`; g.fillText('LAW ' + LAW.n, w / 2, 64);
  g.fillStyle = PAL.ink; LAW.sign.forEach((l, i) => { let s = 108; g.font = `800 ${s}px "${SANS}"`; while (g.measureText(l).width > w - 60 && s > 40) { s -= 4; g.font = `800 ${s}px "${SANS}"`; } g.fillText(l, w / 2, 212 + (i - 0.5) * 112 + 40); });
  let fs = 50; g.font = `italic 700 ${fs}px "${SANS}"`; while (g.measureText(LAW.credit).width > w - 170 && fs > 30) { fs -= 2; g.font = `italic 700 ${fs}px "${SANS}"`; }
  const cw = g.measureText(LAW.credit).width, bx = w / 2 - cw / 2 - 44; g.fillStyle = '#7A4A2A'; g.fillText(LAW.credit, w / 2 + 22, 460);
  g.fillStyle = '#E04A3A'; g.beginPath(); g.roundRect(bx - 30, 437, 64, 46, 12); g.fill(); g.beginPath(); g.moveTo(bx - 18, 477); g.lineTo(bx - 26, 497); g.lineTo(bx - 4, 481); g.fill();
  g.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(bx - 14 + i * 16, 460, 4.5, 0, PI * 2); g.fill(); } });
{ const f = TW.pole.signs[0].userData.face; f.material.map = signTex4; f.material.needsUpdate = true; }

// ===================================================================================== props of Day 4
const eggM = soft(0xF8EEDC, { roughness: 0.5 });
const egg = (s = 1) => { const g = grp(); mesh(new THREE.SphereGeometry(0.05, 22, 16), eggM, { s: [1, 1.3, 1], to: g }); g.scale.setScalar(s); return g; };
// the frying pan: origin at the cooking surface, handle along -z
const PAN = (() => { const g = grp(), m = soft(0x2E3038, { roughness: 0.35, metalness: 0.45 });
  cyl(0.17, 0.145, 0.05, m, { p: [0, -0.02, 0], to: g }, 32); cyl(0.152, 0.152, 0.004, soft(0x50545F, { roughness: 0.25, metalness: 0.5 }), { p: [0, 0.0065, 0], to: g, cast: false }, 32);
  rbox(0.04, 0.03, 0.32, soft(0x3A2A20, { roughness: 0.8 }), { p: [0, 0.0, -0.33], to: g, rad: 0.012 }); return g; })();
// the fried egg (white and yolk) and the sizzle bubbles
const FRIED = (() => { const g = grp(), wm = soft(0xFFFFFF, { roughness: 0.45 }); const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * PI * 2, r = 0.095 + 0.014 * Math.sin(a * 3 + 1) + 0.008 * Math.sin(a * 5); sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 2 }), wm, { r: [-PI / 2, 0, 0], p: [0, 0.008, 0], to: g, cast: false });
  const yolk = sph(0.034, soft(0xFFB21E, { roughness: 0.25 }), { p: [0.012, 0.022, 0.008], s: [1, 0.62, 1], to: g }, 20);
  const bub = []; for (let i = 0; i < 7; i++) bub.push(sph(0.007, soft(0xFFFFFF, { roughness: 0.2 }), { p: [Math.cos(i * 2.1) * 0.07, 0.02, Math.sin(i * 2.1) * 0.06], to: g, cast: false }, 8));
  g.set = (t) => { bub.forEach((b, i) => { const k = ((t * 1.7 + i * 0.37) % 1); b.scale.setScalar(k < 0.7 ? k / 0.7 : 0.01); b.position.y = 0.02 + 0.004 * k; }); return g; }; g.userData.yolk = yolk; return g; })();
const SHELLS = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xF8EEDC, roughness: 0.5, side: THREE.DoubleSide })); m.scale.set(1, 1.1, 1); m.castShadow = true; return m; });
// the breakfast stall: a table with a painted cloth, a camp stove with a glowing ring, a carton of eggs
const STALL = (() => { const g = grp(), top = soft(0xA9703D, { roughness: 0.85 });
  rbox(1.3, 0.06, 0.62, top, { p: [0, 0.85, 0], to: g, rad: 0.02 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(0.06, 0.82, 0.06, soft(0x7E5129), { p: [sx * 0.58, 0.41, sz * 0.25], to: g, rad: 0.015 });
  const tx = canvasTex(1024, 384, (q, w, h) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#E04A3A'; q.fillRect(i * 64, 0, 64, 90); } q.fillStyle = '#FFF3D6'; q.fillRect(0, 90, w, h - 90);
    q.fillStyle = '#E04A3A'; q.font = `800 150px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BREAKFAST', w / 2, 238); });
  mesh(new THREE.PlaneGeometry(1.3, 0.5), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), { p: [0, 0.6, 0.315], to: g, cast: false });
  const st = grp({ p: [0.42, 0.88, 0.02], to: g }); rbox(0.36, 0.1, 0.36, soft(0x5A606C, { roughness: 0.5, metalness: 0.3 }), { p: [0, 0.05, 0], to: st, rad: 0.02 });
  mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 28), basic(0xFF7A2A), { r: [PI / 2, 0, 0], p: [0, 0.103, 0], to: st, cast: false });
  const ct = grp({ p: [-0.38, 0.88, 0.04], to: g }); rbox(0.32, 0.06, 0.15, soft(0xCDBFA6), { p: [0, 0.03, 0], to: ct, rad: 0.01 }); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.03, 12, 8), eggM, { p: [-0.11 + (i % 3) * 0.11, 0.07, i < 3 ? -0.035 : 0.035], s: [1, 1.2, 1], to: ct, cast: false });
  g.userData.stove = V(0.42, 0.88 + 0.105 + 0.025, 0.02); return g; })();
const SX = 0.3, SZ = 3.9, STOVE = V(SX + 0.42, 0.88 + 0.13, SZ + 0.02);     // the stall in the square; the pan's cooking surface over the stove
const BENCH = bench(0, 0, 0); const BX = 1.95, BZ = 3.98;                    // the bench beside the stall (seat top about 0.5)
// Dad's carton for the last queue
const CARTON = (() => { const g = grp(); rbox(0.36, 0.07, 0.17, soft(0xCDBFA6), { p: [0, 0, 0], to: g, rad: 0.012 }); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.032, 12, 8), eggM, { p: [-0.12 + (i % 3) * 0.12, 0.045, i < 3 ? -0.04 : 0.04], s: [1, 1.2, 1], to: g, cast: false }); return g; })();
// Mrs. Pell's table, bowl and her iced eggs (each a little birthday cake: pink icing, sprinkles, a lit candle)
const PX = 2.6, PZ = -2.6;
const PTABLE = (() => { const g = grp(); rbox(1.1, 0.06, 0.62, soft(0xF6F2EA, { roughness: 0.8 }), { p: [0, 0.85, 0], to: g, rad: 0.02 }); rbox(1.12, 0.36, 0.64, soft(0xF2A6B8, { roughness: 0.9 }), { p: [0, 0.68, 0], to: g, rad: 0.02 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(0.06, 0.5, 0.06, soft(0xC98A9A), { p: [sx * 0.48, 0.25, sz * 0.25], to: g, rad: 0.015 }); return g; })();
const BOWL = (() => { const g = grp(); cyl(0.17, 0.11, 0.13, soft(0x8FD0F2, { roughness: 0.4 }), { p: [0, 0.065, 0], to: g }, 28); cyl(0.155, 0.155, 0.006, soft(0xF4E2B0, { roughness: 0.7 }), { p: [0, 0.115, 0], to: g, cast: false }, 28); return g; })();
const PCART = (() => { const g = grp(); rbox(0.3, 0.06, 0.15, soft(0xCDBFA6), { p: [0, 0.03, 0], to: g, rad: 0.01 }); for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.03, 12, 8), eggM, { p: [-0.1 + (i % 2) * 0.2, 0.07, i < 2 ? -0.035 : 0.035], s: [1, 1.2, 1], to: g, cast: false }); return g; })();
const FLAMES = [];
const ICED = (() => { const g = grp(); cyl(0.3, 0.27, 0.025, soft(0xFFFFFF, { roughness: 0.4 }), { p: [0, 0.0125, 0], to: g }, 36);
  const icing = [0xFF7FB0, 0xFFD84A, 0x7FD0F0, 0xB78CF0, 0x7ADFA7, 0xFF9F5A], sp = [0xE04A3A, 0x2F6FD0, 0xFFFFFF, 0x3FA85A];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3, r = i < 5 ? 0.17 : 0, e = grp({ p: [Math.cos(a) * r * (i < 5 ? 1 : 0), 0.025, Math.sin(a) * r * (i < 5 ? 1 : 0)], to: g });
    if (i === 5) e.position.set(0, 0.025, 0);
    mesh(new THREE.SphereGeometry(0.05, 20, 14), eggM, { p: [0, 0.065, 0], s: [1, 1.3, 1], to: e });
    mesh(new THREE.SphereGeometry(0.053, 20, 10, 0, PI * 2, 0, PI * 0.42), soft(icing[i], { roughness: 0.45 }), { p: [0, 0.065, 0], s: [1, 1.3, 1], to: e, cast: false });
    for (let k = 0; k < 5; k++) { const b = k * 1.3 + i; rbox(0.012, 0.005, 0.005, soft(sp[k % 4]), { p: [Math.cos(b) * 0.03, 0.118 + 0.004 * Math.sin(b * 2), Math.sin(b) * 0.03], r: [0, b, 0], to: e, cast: false, rad: 0.002 }); }
    cyl(0.006, 0.006, 0.07, soft([0xFFFFFF, 0xFF7FB0, 0x59A8F0][i % 3]), { p: [0, 0.165, 0], to: e, cast: false }, 8);
    const fl = mesh(new THREE.SphereGeometry(0.011, 10, 8), basic(0xFFC830), { p: [0, 0.212, 0], s: [1, 1.7, 1], to: e, cast: false }); FLAMES.push(fl); }
  g.set = (t) => { FLAMES.forEach((f, i) => { f.scale.set(1 + 0.12 * Math.sin(t * 19 + i), 1.6 + 0.3 * Math.sin(t * 23 + i * 2), 1); }); return g; }; return g; })();
const CRATE = (() => { const g = grp(), m = soft(0xC48A4E, { roughness: 0.9 }), d = soft(0x8E5A2E, { roughness: 0.9 }); rbox(0.6, 0.42, 0.6, m, { p: [0, 0.21, 0], to: g, rad: 0.02 });
  for (const y of [0.1, 0.32]) for (const s of [-1, 1]) { box(0.62, 0.05, 0.02, d, { p: [0, y, s * 0.301], to: g, cast: false }); box(0.02, 0.05, 0.62, d, { p: [s * 0.301, y, 0], to: g, cast: false }); } return g; })();
const EGGS = Array.from({ length: 14 }, () => egg(1.0)), EGGB = egg(1.3);
const PROPS = [PAN, FRIED, ...SHELLS, STALL, BENCH, CARTON, PTABLE, BOWL, PCART, ICED, CRATE, ...EGGS, EGGB];
let eggN = 0; const nextEgg = () => EGGS[eggN++ % EGGS.length];
// a hand holds an egg: the egg at p, the hand under it (staging rule of Day 3: a prop smaller than the block hand sits above it)
function eggIn(f, side, p, o = {}) { const e = o.egg ?? nextEgg(); S.add(e); e.position.copy(p); e.rotation.set(o.rx ?? 0, 0, o.rz ?? 0); e.visible = true; f.reach(side, p.clone().add(V(0, -(o.under ?? 0.085), -0.01))); return e; }
// one egg held at the chest in the right hand (the figure's -x side), looked at
const chestEgg = (f, k = 0) => eggIn(f, 'R', rel(f, -0.12, f.h * 0.6 + 0.02 * Math.sin(k), 0.28));

// ===================================================================================== faces
const MOOD = { dad: { brow: 0.5, browIn: 0.4, smile: -0.1 }, mom: { smile: 0.1, brow: 0.3 }, brother: { lid: 0.4, smile: -0.1, brow: -0.1 }, kid: { smile: 0.1, brow: 0.5 }, sister: { smile: 0.5, brow: 0.5 }, gus: { smile: 0.45, lid: 0.3 }, pell: { smile: 0.4, brow: 0.4 },
  dill: { browIn: 0.7, brow: -0.3, smile: -0.2 }, n1: { smile: 0.0, brow: 0.2 }, n2: { smile: 0.1, brow: 0.4 }, n3: { brow: 0.4, smile: 0.0 } };
const straight = (t, i, k = 1) => ({ smile: -0.12, squint: 0.55 * k, lid: 0.32, browIn: 0.5 * k, brow: 0.15, tear: 0.45 * k, head: [0.012 * k * Math.sin(t * 29 + i * 2), 0.008 * k * Math.sin(t * 37 + i), 0.015 * k * Math.sin(t * 23 + i * 3)] });

// ===================================================================================== the wide square: frame 0 and the last frame (tau = t, or t - DUR)
// Dad at the stall holds an egg over the hot pan and stops an inch from the rim, again and again; the queue behind him stares at their whole eggs; the sister by the bench.
const QUEUE = [['mom', -0.62, 3.5, 0.45], ['kid', -1.02, 2.8, 0.45], ['n1', -1.28, 2.1, 0.42], ['gus', -1.44, 1.38, 0.4], ['n2', -1.5, 0.66, 0.38], ['dill', -1.45, -0.06, 0.36], ['brother', -1.32, -0.78, 0.34]];
function stall(withPan = true) { place(STALL, SX, 0.05, SZ); place(BENCH, BX, 0.05, BZ); if (withPan) { S.add(PAN); PAN.position.copy(STOVE); PAN.rotation.set(0, 0, 0); PAN.visible = true; } }
function dadAtStall(tau, o = {}) { const ph = (((tau + 0.35) % 1.6) + 1.6) % 1.6, dip = ph < 0.55 ? ease(ph / 0.55) : ph < 0.8 ? 1 : 1 - ease((ph - 0.8) / 0.8), jit = ph > 0.5 && ph < 0.8 ? 0.004 * Math.sin(tau * 60) : 0;
  const f = put('dad', SX + 0.42, SZ - 0.62, -0.05, Object.assign({ look: [-0.1, -0.55], head: [-0.05, -0.2, 0], brow: 0.55 + 0.2 * dip, browIn: 0.5, smile: -0.15, lid: blink(tau, 0.9) === 1 ? 1 : 0.2, armR: { f: 0.6, e: 0.9 } }, o.pose));
  eggIn(f, 'R', V(STOVE.x - 0.1, STOVE.y + 0.26 - 0.14 * dip + jit, STOVE.z + 0.02), { rz: 0.2, egg: EGGB, under: 0.1 }); return f; }
function crowd(tau) {
  QUEUE.forEach(([k, x, z, ry], i) => { const sw = Math.sin(tau * 1.3 + i * 1.7), f = put(k, x, z, ry, Object.assign({}, MOOD[k], { look: [0.05, -0.5], head: [0.05 * sw, -0.22, 0.03 * sw], lid: blink(tau, 0.4 + i * 0.23, 1.5 + i * 0.17) === 1 ? 1 : 0.25, legL: { f: 0.04 * sw }, legR: { f: -0.04 * sw } }));
    eggIn(f, 'R', rel(f, -0.1, f.h * 0.58 + 0.015 * Math.sin(tau * 2 + i), 0.3), { rz: 0.15 * Math.sin(tau * 1.1 + i) }); });
  const s = put('sister', BX - 0.35, BZ + 0.62, -0.35, { look: [-0.5, -0.1], head: [-0.25, 0.08, 0], smile: 0.3, brow: 0.6, lid: blink(tau, 1.2) === 1 ? 1 : 0.15 });
  eggIn(s, 'R', rel(s, -0.12, s.h * 0.62, 0.26)); }
function wide(tau) { stall(); dadAtStall(tau); crowd(tau); TW.pole.swing(tau, 1); fov(50); aim(cam, V(0.2, 1.45, 8.0 - 0.1 * tau), V(0.15, 2.35, 0)); paintTown(S, cam); }

const FN = {};
FN.S01 = (t) => wide(t);
FN.S12 = (t) => wide(t - DUR);
// Dad, close, the egg by his face: he looks at it, then at us, mouth held dead flat ("not even a smile")
FN.S02 = (t) => { stall(); const lk = after(t, EV.dadLook, 0.35);
  const f = put('dad', SX + 0.42, SZ - 0.62, -0.05, { look: [lerp(-0.45, 0, lk), lerp(0.1, 0, lk)], head: [lerp(-0.18, 0, lk), 0.02, 0], brow: 0.7 - 0.3 * lk, browIn: 0.5 + 0.2 * lk, smile: -0.2, squint: 0.2 * lk, lid: blink(t, C.S02 + 0.8) === 1 ? 1 : 0.18 });
  eggIn(f, 'R', rel(f, -0.27, f.h * 0.82, 0.32), { rz: 0.1, egg: EGGB, under: 0.1 });
  fov(38); orbit(f, 1.95 - 0.08 * ease(K(t, 'S02')), 0.03, -0.03, { off: V(-0.1, -0.12, 0) }); paintTown(S, cam); };
// the pole: your top comment becomes tomorrow's law. LAW 4 drops onto the pole with two knocks; the empty LAW 5 sign swings under it.
FN.S03 = (t) => { const k1 = EV.knock1, k2 = EV.knock2; let dy = 0, tilt = 0; if (t < k1) dy = 3.2 * (1 - seg(t, C.S03 + 2.0, k1) ** 2); else if (t < k2) dy = 0.26 * Math.sin(PI * seg(t, k1, k2)); else tilt = 0.035 * decay(t, k2, 38, 9);
  TW.pole.signs[0].position.z = 0.16 + (dy > 0.3 ? 0.3 : dy); TW.pole.place(0, dy, tilt + (t < k2 ? 0.03 * decay(t, k1, 38, 9) : 0)).swing(t, 1 + 1.6 * Math.exp(-Math.max(0, t - k1) * 2));
  const a = put('n1', -1.6, 2.6, 0.35, { look: [0, 0.35], head: [0, 0.3], smile: 0.1 }); eggIn(a, 'R', rel(a, -0.1, a.h * 0.58, 0.3));
  const b = put('n2', 1.5, 2.2, -0.35, { look: [0, 0.4], head: [0, 0.32], smile: 0.1 }); eggIn(b, 'R', rel(b, -0.1, b.h * 0.58, 0.3));
  fov(40); const sh = 0.02 * decay(t, k1, 50, 12) + 0.02 * decay(t, k2, 50, 12); shot(ease(K(t, 'S03')), V(0, 3.2 + sh, 8.4), V(0, 3.45 + sh, 7.4), V(0, 3.7 + sh, 0)); paintTown(S, cam); };
// the chorus under the sign: "The comments have spoken." Each holds a whole egg; at "spoken" all eggs rise together.
const ROWS = [['dad', -1.05, 2.9], ['gus', -0.35, 2.9], ['mom', 0.35, 2.9], ['pell', 1.05, 2.9], ['kid', -0.72, 3.8], ['sister', 0, 3.85], ['brother', 0.72, 3.8]];
const sing = (t) => pulse(t, EV.spoken - 0.62, 0.95);
FN.S04 = (t) => { const s = sing(t), up = after(t, EV.spokenEnd - 0.1, 0.3); TW.pole.swing(t, 1.4);
  ROWS.forEach(([k, x, z], i) => { const f = put(k, x, z, 0, { look: [0, 0], lid: 0.32, brow: -0.1, smile: -0.05, gape: 0.6 * s * (0.6 + 0.4 * Math.abs(Math.sin(t * 17 + i))), round: 0.3 }); f.root.position.y = 0.06 * pulse(t, EV.spoken, 0.3);
    eggIn(f, 'R', rel(f, -0.14, f.h * (0.6 + 0.12 * up), 0.3)); });
  fov(46); shot(ease(K(t, 'S04')), V(0, 1.95, 9.7), V(0, 1.98, 9.35), V(0, 2.85, 3.3)); paintTown(S, cam); };
// GAG 1, setup: Mrs. Pell still had a birthday cake to bake: the egg rises over the bowl's rim and stops there
function pellAt(t, o = {}) { place(PTABLE, PX, 0.05, PZ); return put('pell', PX + 0.05, PZ - 0.62, 0, Object.assign({}, MOOD.pell, o)); }
FN.S05 = (t) => { const r = after(t, EV.pellRaise, 0.6), st = after(t, EV.pellStop, 0.25), lk = after(t, EV.pellLook - 0.2, 0.35);
  const f = pellAt(t, { look: [lerp(-0.3, 0, lk), lerp(-0.6, 0, lk)], head: [lerp(-0.15, 0, lk), lerp(-0.25, 0, lk), 0], smile: 0.35 - 0.6 * st, brow: 0.4 + 0.3 * st, browIn: 0.6 * st, lid: blink(t, C.S05 + 0.9) === 1 ? 1 : 0.18 });
  place(BOWL, PX - 0.18, 0.93, PZ + 0.02); place(PCART, PX + 0.3, 0.93, PZ + 0.05);
  const jit = st > 0.5 && lk < 0.5 ? 0.003 * Math.sin(t * 55) : 0; eggIn(f, 'R', V(PX - 0.2, 0.93 + lerp(0.36, 0.19, r) + jit, PZ + 0.02), { rz: 0.4 * r });
  fov(44); shot(ease(K(t, 'S05')), V(PX - 0.05, 1.4, PZ + 1.95), V(PX - 0.07, 1.38, PZ + 1.7), V(PX - 0.05, 1.05, PZ - 0.3)); paintTown(S, cam); };
// GAG 1, payoff: she iced the eggs instead: six little birthday cakes with candles; Pell proud
FN.S06 = (t) => { const pr = after(t, EV.instead - 0.2, 0.4);
  const f = pellAt(t, { look: [0, lerp(-0.4, 0, pr)], head: [0, lerp(-0.2, 0.05, pr), 0.04 * pr], smile: 0.5 + 0.4 * pr, brow: 0.5 + 0.4 * pr, joy: 0, lid: blink(t, C.S06 + 1.9) === 1 ? 1 : 0.15, armL: { f: 0.3, o: 0.55, e: 1.6 }, armR: { f: 0.3, o: 0.55, e: 1.6 } });
  place(ICED, PX - 0.02, 0.93, PZ + 0.06); ICED.set(t); place(PCART, PX + 0.38, 0.93, PZ - 0.1);
  fov(44); shot(ease(K(t, 'S06')), V(PX - 0.02, 1.36, PZ + 1.6), V(PX - 0.02, 1.34, PZ + 1.42), V(PX - 0.02, 1.0, PZ - 0.3)); paintTown(S, cam); };
// GAG 2: Old Gus on a crate tells his best joke; nobody cracked (every face dead straight, cheeks trembling, eyes watering)
const GX = -3.75, GZ = 0.2, CROWD2 = [['dill', -3.05, 0.05, -0.5], ['n1', -2.45, 0.55, -0.45], ['mom', -1.95, -0.05, -0.42], ['n3', -2.55, -0.55, -0.45], ['brother', -1.85, 0.9, -0.4], ['kid', -3.0, 0.95, -0.5]];
function gusUp(t, o = {}) { place(CRATE, GX, 0.05, GZ); return put('gus', GX, GZ, 0.55, Object.assign({}, MOOD.gus, o), 0.47); }
function crowd2(t, k, skip = []) { CROWD2.forEach(([n, x, z, ry], i) => skip.includes(n) || put(n, x, z, ry, Object.assign({}, MOOD[n], { look: [-0.3, 0.05] }, k > 0 ? straight(t, i, k) : {}))); }
FN.S07 = (t) => { const talk = t < EV.punch ? 0.5 * Math.abs(Math.sin(t * 9)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0, pu = after(t, EV.punch, 0.3), k = after(t, EV.punch + 0.15, 0.35);
  const sw = Math.sin(t * 2.2), arms = 0.9 + 0.5 * pu;
  gusUp(t, { look: [0.2, 0.05], head: [0.15 + 0.08 * sw, 0.05 + 0.08 * pu, 0], gape: talk + 0.5 * pu, smile: 0.5 + 0.4 * pu, brow: 0.4 + 0.4 * pu, round: 0.2, armL: { f: 0.5 + 0.3 * sw, o: arms, e: 0.5 }, armR: { f: 0.5 - 0.3 * sw, o: arms, e: 0.5 } });
  crowd2(t, k);
  fov(44); const pk = ease(seg(t, EV.nobody - 0.3, NEXT.S07)), dr = 0.35 * seg(t, C.S07, NEXT.S07); aim(cam, vlerp(V(-3.15 + 0.1 * dr, 1.65, 6.0 - dr), V(-2.75, 1.55, 3.9), pk), vlerp(V(-3.1, 1.45, 0.3), V(-2.55, 1.45, 0.25), pk)); paintTown(S, cam); };
// GAG 2, payoff: for once, it was not the joke: Gus beams and bows into total silence
FN.S08 = (t) => { const b = pulse(t, EV.bow, 1.0), j = after(t, EV.bow + 0.2, 0.3);
  const sw = Math.sin(t * 2.4); const f = gusUp(t, { look: [0.05 * sw, 0], head: [0.06 * sw, 0.06 - 0.25 * b, 0.03 * sw], lean: 0.45 * b, smile: 0.95, brow: 0.7, joy: j > 0.5 && b > 0.3 ? 1 : 0, lid: blink(t, C.S08 + 0.5) === 1 ? 1 : 0.15, armL: { f: 0.25 + 0.12 * sw, o: 0.7 + 0.3 * b, e: 0.4 }, armR: { f: 0.25 - 0.12 * sw, o: 0.7 + 0.3 * b, e: 0.4 } });
  crowd2(t, 1, ['kid', 'brother']);
  fov(40); f.root.rotation.y = 0.4; orbit(f, 2.3 - 0.1 * ease(K(t, 'S08')), 0.0, -0.1, { off: V(0, -0.16, 0) }); paintTown(S, cam); };
// THE LOOPHOLE: the sister still wanted her fried egg; Dad held the pan. She climbs onto the bench, holds it high, and lets go.
const SIS0 = V(BX - 0.45, 0, BZ + 0.62), SIS1 = V(BX - 0.58, 0.55, BZ + 0.02), PANOUT = V(SX + 0.8, 1.06, SZ + 0.08);
function dadPan(t, k, o = {}) { const p = vlerp(STOVE, PANOUT, k); S.add(PAN); PAN.position.copy(p); PAN.rotation.set(0, 0.6 * k, 0); PAN.visible = true;
  const f = put('dad', SX + 0.42 - 0.12 * k, SZ - 0.62, 0.2 * k, Object.assign({ look: [0.4 * k, 0.15 + 0.3 * k], head: [0.25 * k, 0.15 * k, 0], smile: 0.2 + 0.3 * k, brow: 0.5, lid: 0.2 }, o));
  PAN.updateMatrixWorld(true); f.reach('L', PAN.localToWorld(V(0, 0.01, -0.42))); return f; }
function sisAt(t, o = {}) { const c = ease(seg(t, EV.climb + 0.1, EV.climb + 0.8)), p = vlerp(SIS0, SIS1, c); p.y += 0.22 * Math.sin(PI * c);
  const f = put('sister', p.x, p.z, lerp(-0.2, -0.3, c), Object.assign({}, MOOD.sister, o), p.y); return { f, c }; }
FN.S09 = (t) => { stall(false); const dk = after(t, EV.dadPan, 0.7), hi = after(t, EV.high, 0.5), rel0 = EV.release, fall = seg(t, rel0, EV.splat);
  dadPan(t, dk); const lu = after(t, EV.sisUp + 0.4, 0.5);
  const { f, c } = sisAt(t, { look: [lerp(-0.5, -0.2, hi), lerp(0.4 * lu, 0.3, hi)], head: [lerp(-0.3, -0.25, hi), lerp(0.3 * lu, 0.25, hi), 0], smile: 0.45 + 0.4 * after(t, EV.splat, 0.2), brow: 0.6, lid: blink(t, C.S09 + 1.0, C.S09 + 4.2) === 1 ? 1 : 0.15, legL: { f: 0.5 * Math.sin(PI * seg(t, EV.climb + 0.1, EV.climb + 0.8)), k: 0.8 * Math.sin(PI * seg(t, EV.climb + 0.1, EV.climb + 0.8)) } });
  const top = V(PANOUT.x + 0.03, 1.72, PANOUT.z);
  if (t < rel0) { const hp = hi > 0 ? vlerp(rel(f, -0.14, f.h * 0.62, 0.26), top, hi) : rel(f, -0.14, f.h * 0.62, 0.26); eggIn(f, 'R', hp, { egg: EGGS[0] }); }
  else { f.reach('R', top.clone().add(V(0.02, -0.06, 0))); if (t < EV.splat) { const e = EGGS[0]; S.add(e); e.visible = true; e.position.set(top.x, lerp(top.y, PANOUT.y + 0.06, fall * fall), top.z); e.rotation.set(0, 0, 3 * fall); } }
  if (t >= EV.splat) { S.add(FRIED); FRIED.visible = true; PAN.updateMatrixWorld(true); FRIED.position.copy(PAN.localToWorld(V(0, 0.006, 0))); FRIED.rotation.set(0, 0, 0); FRIED.set(t); const s = 0.6 + 0.4 * eout(seg(t, EV.splat, EV.splat + 0.12)); FRIED.scale.set(s, 1, s);
    SHELLS.forEach((m, i) => { const k = seg(t, EV.splat, EV.splat + 0.45), d = i ? 1 : -1; S.add(m); m.visible = k < 1; m.position.set(PANOUT.x + d * 0.3 * k, PANOUT.y + 0.06 + 0.25 * Math.sin(PI * k), PANOUT.z + 0.1 * k); m.rotation.set(2 * k, 0, d * (1.5 + 4 * k)); }); }
  fov(44); const cr = ease(K(t, 'S09')); aim(cam, vlerp(V(1.4, 1.0, 7.6), V(1.35, 1.2, 7.3), cr), vlerp(V(1.3, 0.95, SZ), V(1.25, 1.18, SZ), cr)); paintTown(S, cam); };
// THE LINE OF THE DAY: "GRAVITY CRACKED IT." large; the voice silent 1.5 s; the perfect fried egg sizzles in Dad's pan; the sister grins at us (share moment)
FN.S10 = (t) => { stall(false); dadPan(t, 1, { look: [0.3, 0.3], smile: 0.6 }); const g = after(t, EV.grin, 0.4);
  const { f } = sisAt(t, { look: [lerp(-0.2, 0, g), lerp(-0.6, 0, g)], head: [lerp(-0.2, 0, g), lerp(-0.35, 0.05, g), 0.08 * g], smile: 0.6 + 0.35 * g, brow: 0.5 + 0.4 * g, joy: 0, lid: blink(t, EV.grin + 1.5) === 1 ? 1 : 0.12 });
  f.reach('R', rel(f, -0.1, f.h * (0.62 + 0.2 * g), 0.24));
  S.add(FRIED); FRIED.visible = true; PAN.updateMatrixWorld(true); FRIED.position.copy(PAN.localToWorld(V(0, 0.006, 0))); FRIED.scale.set(1, 1, 1); FRIED.set(t);
  fov(46); const k = ease(K(t, 'S10')); aim(cam, V(PANOUT.x + 0.04, 1.45, PANOUT.z + lerp(1.95, 1.82, k)), V(PANOUT.x + 0.02, 1.38, PANOUT.z - 0.05)); paintTown(S, cam);
  return () => { const a = eout(seg(t, EV.line - 0.02, EV.line + 0.16)) * (1 - seg(t, EV.lineEnd - 0.08, EV.lineEnd + 0.02)); if (a <= 0) return; const sc = 0.82 + 0.18 * eout(seg(t, EV.line - 0.02, EV.line + 0.2));
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.2); ctx.translate(W / 2, 300); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let fs = 150; ctx.font = `800 ${fs}px "${SANS}"`; while (ctx.measureText('CRACKED IT.').width > W - 120) { fs -= 4; ctx.font = `800 ${fs}px "${SANS}"`; }
    [['GRAVITY', -fs * 0.6], ['CRACKED IT.', fs * 0.6]].forEach(([l, y]) => { ctx.strokeStyle = '#241E3A'; ctx.lineWidth = fs * 0.23; ctx.strokeText(l, 0, y); ctx.fillStyle = '#FFD84A'; ctx.fillText(l, 0, y); }); ctx.restore(); }; };
// By lunch, the bench had a long queue: three on the bench with eggs held high, Pell holds the pan, the queue behind; Dad last, with a whole carton.
const BQ = [['mom', BX - 0.6], ['n1', BX], ['gus', BX + 0.6]], LINEQ = [['n2', BX + 1.1, BZ - 0.4, -0.5], ['dill', BX + 1.5, BZ - 0.1, -0.5], ['dad', BX + 1.8, BZ + 0.35, -0.55]];
FN.S11 = (t) => { stall(false); S.add(PAN); PAN.position.copy(PANOUT); PAN.rotation.set(0, 0.35, 0); PAN.visible = true;
  const p = put('pell', SX + 0.62, SZ - 0.62, 0.15, { look: [0.4, 0.4], head: [0.2, 0.2, 0], smile: 0.6, brow: 0.5 }); PAN.updateMatrixWorld(true); p.reach('L', PAN.localToWorld(V(0, 0.01, -0.42)));
  const drop0 = EV.qDrop, fall = seg(t, drop0, EV.qSplat);
  BQ.forEach(([k, x], i) => { const f = put(k, x, BZ + 0.02, -0.15, Object.assign({}, MOOD[k], { look: [-0.2, 0.4], head: [-0.1, 0.25, 0], smile: 0.4, brow: 0.5, lid: blink(t, C.S11 + 0.4 + i * 0.6) === 1 ? 1 : 0.15 }), 0.55);
    const top = i === 0 ? V(PANOUT.x + 0.02, 2.5, PANOUT.z) : rel(f, -0.18, f.h + 0.28, 0.12);
    if (i === 0 && t >= drop0) { f.reach('R', top.clone().add(V(0.02, -0.06, 0))); if (t < EV.qSplat) { const e = EGGS[1]; S.add(e); e.visible = true; e.position.set(top.x, lerp(top.y, PANOUT.y + 0.06, fall * fall), top.z); } }
    else eggIn(f, 'R', top, { egg: EGGS[1 + i] }); });
  LINEQ.forEach(([k, x, z, ry], i) => { const f = put(k, x, z, ry, Object.assign({}, MOOD[k], { look: [-0.3, 0.1], head: [-0.15, 0.05, 0], lid: blink(t, C.S11 + 1.0 + i * 0.5) === 1 ? 1 : 0.2 }));
    if (k === 'dad') { f.pose(Object.assign({}, MOOD.dad, { look: [-0.2, 0.05], head: [-0.1, 0.02, 0], brow: 0.3, browIn: 0.5, smile: -0.12, lid: 0.2 })); S.add(CARTON); CARTON.visible = true; const c = rel(f, 0, f.h * 0.56, 0.32); CARTON.position.copy(c); CARTON.rotation.set(0, f.root.rotation.y, 0);
      f.reach('L', rel(f, 0.15, f.h * 0.52, 0.32)); f.reach('R', rel(f, -0.15, f.h * 0.52, 0.32)); }
    else eggIn(f, 'R', rel(f, -0.12, f.h * 0.6, 0.28), { egg: EGGS[5 + i] }); });
  if (t >= EV.qSplat) { S.add(FRIED); FRIED.visible = true; PAN.updateMatrixWorld(true); FRIED.position.copy(PAN.localToWorld(V(0, 0.006, 0))); FRIED.scale.set(1, 1, 1); FRIED.set(t); }
  fov(46); const k = ease(K(t, 'S11')); fov(48); aim(cam, vlerp(V(2.3, 1.75, 11.2), V(2.28, 1.72, 10.7), k), V(2.25, 1.45, 3.6)); paintTown(S, cam); };
// the handoff over the wide: Top comment writes Law 5 (gone before the last frame, so the film loops)
function handoff(t) { const a = eout(seg(t, EV.hand + 0.05, EV.hand + 0.3)) * (1 - seg(t, DUR - 0.5, DUR - 0.25)); if (a <= 0) return; const y = 1500 + (1 - a) * 30, parts = [['Top comment writes ', '#FFFFFF'], ['Law ' + TW.pole.next, '#FFD84A']];
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 66px "${SANS}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const ws = parts.map((p) => ctx.measureText(p[0]).width), tw = ws[0] + ws[1], x0 = W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(36,30,58,0.9)'; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.fill(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.stroke();
  let x = x0; parts.forEach((p, i) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, y + 3); x += ws[i]; }); ctx.restore(); }

for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const f of [...Z.all]) if (f.root.parent) f.root.parent.remove(f.root); for (const f of Z.people) { f.legs(true); f.root.position.y = 0; } for (const o of PROPS) drop(o); eggN = 16;
  TW.light(0); TW.pole.place(0, 0, 0).swing(t, 1); TW.pole.signs[0].position.z = 0.16;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);
  finishTown(t, { overlay: () => { if (post) post(); handoff(t); } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
