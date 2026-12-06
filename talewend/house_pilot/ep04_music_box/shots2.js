// The Music Box Nobody Wound: shots of lines 10 to 19 (the fine and the list, Dad's face, Mouse at school, the song that never finished,
// Friday at midnight, the biscuit, the breath, the helmet, the song stops, she sings the end, the lid closes by itself).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, chip, canvasTex,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, hush, teacher, classmate, mb, mbGold, fill, fill2, boxAt, horn, nb, pen, stamp, finePaper, fines, biscuit, setPage, pageNear, pageFull,
  sitOn, kneel, inBed, face, orbit, wearHelmet, KT, kt, OUT, hushAtWindow, hushNotes, KB, kb, EX, exNight, ST, SC } from './stage.js';
import { drumT, hide1 } from './shots1.js';
import { faceDir } from './stage.js';

// ===================================================================================== line 10: the fine on our door; the list unrolls across the table; Mr. Hush is the town
function L10a(t) {          // Mr. Hush stamps a paper at our gate: FINE
  exNight({ win: 0, lit: 0.6, hemi: 1.5 }); into(EX, hush, stamp, fill); const hit = pulse(t, EV.stamp - 0.12, 0.3); nb.page.material.map = t > EV.stamp ? finePaper.tx : finePaper.blank; nb.page.material.needsUpdate = true;
  hush.at(0.9, 0, 8.3, 0.25).pose({ lid: 0.45, squint: 0.5, browIn: -0.7, smile: t > EV.stamp ? 0.35 : -0.2, head: [0, -0.3], look: [0, -0.7] }); const np = hushNotes(0, { dy: -0.45, out: 0.3, tilt: 1.25 }); hide1(pen);
  const sp = np.clone().add(V(0, 0.03 + 0.12 * (1 - hit) * (t < EV.stamp ? 1 : 1.4), 0)); stamp.position.copy(sp); stamp.rotation.set(0, 0, 0); hush.reach('R', sp.clone().add(V(0, 0.14, 0)), -0.2);
  fill.position.set(1.4, 2.2, 9.6); fill.intensity = 3.0; fov(34); orbit(hush, 1.5, 0.35, 0.05, { k: K(t, 'L10a'), off: V(0, -0.3, 0) }); paint(EX.scene, cam); }
const FAM = () => { into(KT, dad, mom, kid, sis, bro);
  dad.at(-0.62, 0, -0.85, 0.15).pose({ wide: 0.6, brow: 1.4, gape: 0.25, round: 0.6, head: [0, -0.35], look: [0, -0.7] }); mom.at(0.05, 0, -0.9, 0).pose({ wide: 0.5, brow: 1.2, browIn: 0.6, smile: -0.3, head: [0, -0.35], look: [0, -0.7] });
  kid.at(0.55, 0, -0.82, -0.12).pose({ wide: 0.5, brow: 1.0, browIn: 0.5, head: [0, -0.3], look: [0, -0.8] }); sis.at(1.05, 0, -0.62, -0.5).pose({ wide: 0.8, brow: 1.6, round: 0.8, gape: 0.3, head: [0.15, -0.25], look: [-0.2, -0.6] });
  bro.at(-1.15, 0, -0.45, 0.6).pose({ wide: 0.4, brow: 1.2, smile: -0.2, gape: 0.18, round: 0.5, head: [-0.2, -0.3], look: [0.3, -0.6], armL: { f: 0.2, o: 0.3, e: 1.4 } }); };
function L10b(t) { kt('lamp', { lamp: 18, moon: 60, hemi: 1.3 }); FAM(); into(KT, fines, fill); fines.g.position.set(0, 0, 0.42); fines.g.rotation.set(0, 0, 0); fines.set(0.55 * ease(seg(t, EV.unroll[0], C.L10c)));
  fill.position.set(0, 1.9, 1.6); fill.intensity = 1.6; fov(42); shot(K(t, 'L10b'), V(0.15, 1.38, 2.3), V(0.12, 1.36, 2.1), V(0, 1.02, -0.4)); paint(KT.scene, cam); }
function L10c(t) {          // under the town sign: Mr. Hush, a thin smile, chin up: he is the town
  into(ST, hush, horn, fill); const u = U(t, 'L10c'); hush.at(-0.45, 0, 5.75, -0.2).pose({ lid: 0.5, squint: 0.4, browIn: -0.5, brow: 0.2, smile: 0.45 + 0.1 * after(t, C.L10c + 0.6, 0.4), head: [0.1, -0.12], look: [0.1, 0], armL: { f: 0.3, o: 0.15 }, armR: { f: 0.8, o: 0.3, e: 1.3 } });
  hush.root.updateMatrixWorld(true); const hp = hush.handPos('R'); horn.g.position.copy(hp).add(V(0, 0.02, 0)); horn.g.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.3, 0.92, 0.2).normalize()); horn.g.scale.setScalar(1.1);
  fill.position.set(0.3, 2.0, 7.2); fill.intensity = 3.2; fov(34); shot(K(t, 'L10c'), V(0.35, 1.55, 9.0), V(0.25, 1.58, 8.6), V(-0.75, 1.62, 5.5)); paint(ST.scene, cam); }
// ===================================================================================== line 11: by Friday the list reaches the floor; the last line circled: HOUSE; Dad's face
function L11a(t) { kt('lamp', { lamp: 18, moon: 60, hemi: 1.3 }); FAM(); into(KT, fines, fill); fines.g.position.set(0, 0, 0.42); fines.set(0.55 + 0.45 * ease(seg(t, C.L11a, C.L11a + 1.4)));
  fill.position.set(0.3, 0.8, 1.6); fill.intensity = 2.0; fov(40); shot(K(t, 'L11a'), V(0.35, 0.42, 1.55), V(0.3, 0.4, 1.4), V(0.0, 0.42, -0.5)); paint(KT.scene, cam); }
function L11b(t) { kt('lamp', { lamp: 18, moon: 60, hemi: 1.3 }); FAM(); into(KT, fines, fill); fines.g.position.set(0, 0, 0.42); fines.set(1);
  fill.position.set(0.1, 0.7, 0.4); fill.intensity = 2.4; fov(30); shot(K(t, 'L11b'), V(0.06, 0.32, 0.18), V(0.05, 0.28, 0.1), V(0.0, 0.14, -0.53)); paint(KT.scene, cam); }
function L11c(t) { kt('lamp', { lamp: 18, moon: 60, hemi: 1.3 }); into(KT, dad, fill); const u = U(t, 'L11c'), k = after(t, C.L11c + 0.15, 0.25);
  dad.at(-0.62, 0, -0.85, 0.15).pose({ wide: 0.6 + 0.4 * k, brow: 1.4 + 0.8 * k, gape: 0.25 + 0.4 * k, round: 0.6, head: [0, -0.1 + 0.1 * k], look: [0, -0.2] });
  fill.position.set(-0.4, 1.9, 0.6); fill.intensity = 2.2; fov(30); orbit(dad, 0.95, 0.1, 0.02, { k: K(t, 'L11c') }); paint(KT.scene, cam); }
// ===================================================================================== line 12: at school they called me Mouse; she talks so quietly; the teacher gives her an A
const paperA = canvasTex(210, 280, (g, w, h) => { g.fillStyle = '#F4EEDF'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,110,160,0.5)'; g.lineWidth = 2; for (let y = 40; y < h; y += 22) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); }
  g.strokeStyle = '#C0281E'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(60, 200); g.lineTo(105, 70); g.lineTo(150, 200); g.moveTo(78, 150); g.lineTo(132, 150); g.stroke(); g.beginPath(); g.ellipse(105, 140, 82, 92, 0.05, 0, PI * 2); g.lineWidth = 6; g.stroke(); });
const paperBlank = SC.paper.material.map;
function school(t, o = {}) { into(SC, kid, classmate, fill); SC.paper.material.map = o.A ? paperA : paperBlank; SC.paper.material.needsUpdate = true;
  sitOn(kid, 0.0, 0.46, PI, Object.assign({ open: 0.12 + 0.08 * Math.max(0, Math.sin(t * 13)), smile: 0.05, brow: 0.3, browIn: 0.2, head: [0, 0.05], look: [0, 0.1], armL: { f: 0.9, o: 0.1, e: 1.5 }, armR: { f: 0.9, o: 0.1, e: 1.5 } }, o.kid ?? {}), 0.45);
  sitOn(classmate, 0.95, 0.46, PI + 0.0, Object.assign({ lean: 0.1, tilt: -0.35 * (o.lean ?? 0), head: [-0.35, 0, -0.3 * (o.lean ?? 0)], look: [-0.7, 0], brow: 0.8 + 0.6 * (o.lean ?? 0), browIn: 0.4, smile: -0.1 }, o.cm ?? {}), 0.45);
  fill.position.set(0.4, 1.8, -1.6); fill.intensity = 2.2; }
function L12a(t) { school(t); fov(36); shot(K(t, 'L12a'), V(0.35, 1.25, -1.35), V(0.3, 1.22, -1.2), V(0.25, 0.98, 0.4)); paint(SC.scene, cam); }
function L12b(t) { const k = ease(lin(t, 'L12b')); school(t, { lean: k, cm: { armL: { f: 0.6, o: 0.3, e: 1.2 }, armR: { f: 0.8, o: 0.1, e: 1.4 } } }); classmate.root.position.x = 0.95 - 0.18 * k;
  fov(42); shot(K(t, 'L12b'), V(0.42, 1.2, -1.6), V(0.4, 1.19, -1.5), V(0.4, 0.98, 0.45)); paint(SC.scene, cam); }
function L12c(t) {           // the teacher leans closer and closer, then writes an A to stop
  const u = U(t, 'L12c'), k = ease(clamp(u / 0.7)), w = t > EV.chalk; school(t, { A: t > EV.chalk + 0.3, kid: { head: [0, 0.2], look: [0, 0.6] } }); into(SC, teacher, pen);
  teacher.at(0.02, 0, -0.42, 0).pose({ lean: 0.2 + 0.45 * k, lid: 0.15, brow: 1.0 + 0.6 * k, browIn: 0.6, smile: w ? 0.35 : -0.1, head: [0, -0.2 - 0.2 * k], look: [0, -0.4], armL: { f: 0.3, o: 0.3, e: 0.5 } });
  const pp = V(0.06 + 0.04 * Math.sin(u * 14) * (w ? 1 : 0), 0.72, 0.02); pen.position.copy(pp).add(V(0, 0.07, 0)); pen.rotation.set(0.3, 0, 0.2); teacher.reach('R', pp.clone().add(V(0, 0.12, -0.02)));
  fov(46); shot(K(t, 'L12c'), V(1.75, 1.5, -0.1), V(1.65, 1.48, -0.1), V(0.05, 1.12, -0.1)); paint(SC.scene, cam); }
// ===================================================================================== line 13: a mouse hears things; downstairs the song never finishes; it stops before the last notes, waiting
function kidInBed(t, p = {}) { kb(t, { lamp: 0, moon: 90, hemi: 1.6 }); into(KB, kidN, fill2); inBed(kidN, 0.75, 0.6, -0.85, Object.assign({ sitUp: 0.6, lid: 0.0, wide: 0.35, brow: 0.6, browIn: 0.4, look: [-0.8, 0.2], head: [-0.25, 0] }, p)); fill2.position.set(0.95, 1.5, -1.0); fill2.intensity = 2.6; }
function L13a(t) { kidInBed(t); const h = face(kidN), d = faceDir(kidN); fov(36); shot(K(t, 'L13a'), h.clone().addScaledVector(d, 1.3).add(V(0.35, 0, 0)), h.clone().addScaledVector(d, 1.15).add(V(0.3, 0, 0)), h.clone().add(V(0, -0.12, 0))); paint(KB.scene, cam); }
function kitchenBox(t, o = {}) { kt('night', { moon: 120, hemi: 1.7 }); into(KT, fill2); fill2.position.set(-0.6, 1.8, 0.4); fill2.intensity = 2.0; boxAt(KT, 0, 0.775, 0.0, 0, Object.assign({ open: 0.75, spin: drumT(t), rim: 1, glint: 0.6, gold: 1.0 }, o)); }
function L13b(t) { kitchenBox(t); fov(40); shot(K(t, 'L13b'), V(1.7, 1.45, 2.0), V(1.5, 1.4, 1.8), V(0, 0.9, 0)); paint(KT.scene, cam); }
function L13c(t) { kitchenBox(t); fov(30); shot(K(t, 'L13c'), V(0.05, 1.08, 0.28), V(0.04, 1.06, 0.24), V(0.0, 0.88, -0.02)); paint(KT.scene, cam); }
function L13d(t) { kitchenBox(t); fov(26); shot(K(t, 'L13d'), V(0.12, 0.98, 0.2), V(0.11, 0.97, 0.18), V(-0.01, 0.88, -0.02)); paint(KT.scene, cam); }
function L13e(t) { kitchenBox(t, { glint: 0.3 + 0.3 * Math.sin(t * 3), gold: 0.7 + 0.3 * Math.sin(t * 2.4) }); fov(36); shot(K(t, 'L13e'), V(0.4, 0.92, 1.1), V(0.35, 0.9, 0.95), V(0, 0.88, 0)); paint(KT.scene, cam); }
// ===================================================================================== line 14: and somehow, I knew how it ended
function L14a(t) { kidInBed(t, { wide: 0, lid: 0.15, brow: 0.2, browIn: 0.7, smile: -0.1, look: [0.5, 0.6], head: [0.1, 0] }); fov(28); const h = face(kidN), d = faceDir(kidN), k = K(t, 'L14a'); aim(cam, h.clone().addScaledVector(d, 0.9 - 0.12 * k).add(V(0.15 + 0.08 * k, 0.03 * k, 0)), h.clone().add(V(0, -0.02, 0))); paint(KB.scene, cam); }
function L14b(t) { const u = U(t, 'L14b'); kidInBed(t, { wide: 0, lid: 0.25, brow: 0.3, browIn: 0.5, smile: 0.1, open: 0.08 + 0.08 * Math.max(0, Math.sin(u * 9)), look: [0.4, 0.7], head: [0.1, 0] }); fov(26); const h = face(kidN), d = faceDir(kidN), k = K(t, 'L14b'); aim(cam, h.clone().addScaledVector(d, 0.82 - 0.1 * k).add(V(0.1 - 0.06 * k, 0.02 * k, 0)), h.clone().add(V(0, -0.02, 0))); paint(KB.scene, cam); }
// ===================================================================================== line 15: Friday at midnight round the box; their faces; the horn at the glass; he licks his pencil
export function friday(t, o = {}) {
  kt('lamp', { lamp: o.lamp ?? 14, moon: 80, hemi: 1.2 }); into(KT, dadN, momN, kidN, sis, bro, mabel, fill); wearHelmet(true);
  dadN.at(-1.12, 0, 0.05, PI / 2 - 0.15).pose(Object.assign({ wide: 0.3, brow: 0.9, browIn: 0.4, smile: -0.25, head: [0, -0.2], look: [0.2, -0.5] }, o.dad ?? {}));
  momN.at(0.42, 0, -0.82, -0.1).pose(Object.assign({ lid: 0.2, brow: 0.6, browIn: 0.6, smile: -0.2, head: [0, -0.3], look: [-0.2, -0.6] }, o.mom ?? {}));
  kidN.at(-0.25, 0, -0.75, 0.1).pose(Object.assign({ wide: 0.2, brow: 0.6, browIn: 0.3, head: [0, -0.35], look: [0.1, -0.7] }, o.kid ?? {}));
  sis.at(-0.78, 0, -0.62, 0.45).pose(Object.assign({ wide: 0.5, brow: 1.2, smile: 0.4, head: [0.1, -0.2], look: [0.2, -0.5] }, o.sis ?? {}));
  bro.at(1.12, 0, -0.1, -PI / 2 + 0.2).pose(Object.assign({ wide: 0.4, brow: 1.0, smile: -0.2, head: [0, -0.25], look: [0, -0.5] }, o.bro ?? {}));
  mabel.at(-1.05, 0, 0.62, PI / 2 + 0.4).pose(Object.assign({ sit: 1, head: [0.2, 0.25], lid: 0.2, earUp: 0.6, tail: 0.2 }, o.mabel ?? {}));
  boxAt(KT, 0, 0.775, 0.0, 0, { open: o.open ?? 0, spin: drumT(t), rim: 1, glint: 0.5, gold: 0.9 });
  hushAtWindow(t, Object.assign({ press: 1 }, o.hush ?? {})); fill.position.set(0.2, 1.8, 1.8); fill.intensity = 1.4; }
function L15a(t) { friday(t); fov(42); shot(K(t, 'L15a'), V(0.35, 1.45, 2.7), V(0.3, 1.43, 2.45), V(0.0, 1.05, -0.5)); paint(KT.scene, cam);
  return () => chip('FRIDAY', W / 2, 640, { a: 1 - seg(t, C.L15b - 0.25, C.L15b), size: 40 }); }
function L15b(t) { friday(t); fov(36); shot(K(t, 'L15b'), V(0.15, 1.42, 1.0), V(0.12, 1.4, 0.88), V(0.0, 1.18, -0.75)); paint(KT.scene, cam); }
function L15c(t) { const k = ease(seg(t, C.L15c + 0.1, C.L15c + 0.7)); friday(t, { hush: { press: k, lid: 0.45, ry: 0.35 } }); fov(32); shot(K(t, 'L15c'), V(0.0, 1.35, -0.7), V(0.02, 1.37, -0.85), V(0.25, 1.5, -3.0)); paint(KT.scene, cam); }
function L15d(t) {           // he licks his pencil (left hand), seen in profile through the glass
  friday(t, { hush: { lick: pulse(t, EV.lick, 0.5) > 0.05 ? 1 : 0, lid: 0.4, ry: 0.35 } }); hush.root.updateMatrixWorld(true); into(KT, pen);
  const fw = V(Math.sin(hush.root.rotation.y), 0, Math.cos(hush.root.rotation.y)), mp = hush.mouthPos(), pp = mp.clone().addScaledVector(fw, 0.05 + 0.03 * (1 - pulse(t, EV.lick, 0.5))).add(V(0, -0.01, 0));
  pen.position.copy(pp).add(V(0, -0.07, 0)); pen.rotation.set(0.25, 0, -0.2); hush.reach('L', pp.clone().add(V(0.02, -0.17, 0.02)), 0.3);
  fov(30); aim(cam, V(0.05, 1.45, -1.55), V(0.3, 1.45, -3.1)); paint(KT.scene, cam); }
// ===================================================================================== line 16: the lid opens; Dad holds a biscuit for Mabel; the sister holds her breath; the brother holds his helmet
function L16a(t) { const k = ease(seg(t, EV.lidOpen, EV.lidOpen + 0.7)); friday(t, { open: 0.75 * k }); fov(30); shot(K(t, 'L16a'), V(0.12, 1.02, 0.55), V(0.1, 1.0, 0.48), V(0.0, 0.86, 0.0)); paint(KT.scene, cam); }
function L16b(t) { const u = U(t, 'L16b'); friday(t, { open: 0.75, dad: { smile: 0.1, brow: 0.8, head: [0.3, -0.3], look: [0.4, -0.8], armR: { f: 0.6, o: 0.2 } }, mabel: { sit: 1, head: [-0.3, 0.5], wide: 0.6, earUp: 1, tongue: 0.5, lid: 0 } });
  dadN.root.updateMatrixWorld(true); mabel.root.updateMatrixWorld(true); const mh = mabel.head.getWorldPosition(V(0, 0, 0)), bp = mh.clone().add(V(0.12, 0.2, 0.05)); into(KT, biscuit); biscuit.position.copy(bp); biscuit.rotation.set(0.2, 0.4, 0.1 * Math.sin(u * 5));
  dadN.reach('L', bp.clone().add(V(-0.03, 0.02, 0)), 0.2); fov(40); shot(K(t, 'L16b'), V(-0.15, 1.15, 2.05), V(-0.3, 1.1, 1.8), V(-1.0, 1.0, 0.35), V(-1.02, 0.95, 0.38)); paint(KT.scene, cam); }
function L16c(t) { friday(t, { open: 0.75, sis: { wide: 0.85, brow: 1.8, smile: 0.62, lid: 0, look: [0.3, -0.4], head: [0.15, -0.1] } }); fov(28); orbit(sis, 0.75, 0.1, 0.03); paint(KT.scene, cam); }
function L16d(t) { friday(t, { open: 0.75, bro: { wide: 0.7, brow: 1.6, smile: -0.3, head: [0, -0.15], look: [0, -0.4] } }); bro.root.updateMatrixWorld(true); const hp = bro.headPos(), side = V(Math.cos(bro.root.rotation.y), 0, -Math.sin(bro.root.rotation.y));
  bro.reach('L', hp.clone().addScaledVector(side, 0.19).add(V(0, 0.03, 0)), 0.5); bro.reach('R', hp.clone().addScaledVector(side, -0.19).add(V(0, 0.03, 0)), 0.5); fov(30); orbit(bro, 1.05, 0.15 - 0.12 * K(t, 'L16d'), 0.05, { k: K(t, 'L16d') }); paint(KT.scene, cam); }
// ===================================================================================== line 17: the song stops right where it always did; his tally stops one line short of HOUSE
function L17a(t) { friday(t, { open: 0.75 }); fov(26); shot(K(t, 'L17a'), V(0.1, 0.99, 0.22), V(0.09, 0.98, 0.2), V(-0.01, 0.88, -0.02)); paint(KT.scene, cam); }
export function noteInsert(t, k = 0) { exNight({ win: 0, lit: 1, lampAt: [-4.6, 0, -0.6], hemi: 1.4 }); into(EX, nb, pen, fill); setPage(pageNear); const np = V(-1.85, 1.15, -1.2);
  nb.g.position.copy(np); nb.g.rotation.set(0.5, 0, 0); nb.coverP.rotation.z = 0; pen.position.copy(np).add(V(0.02, 0.05 + 0.006 * Math.sin(t * 9), -0.02)); pen.rotation.set(0.9, 0.3, -0.5);
  fill.position.copy(np).add(V(0.3, 0.6, 0.5)); fill.intensity = 2.0; fov(30); aim(cam, np.clone().add(V(0.03, 0.2 - 0.03 * k, 0.33 - 0.04 * k)), np.clone().add(V(0, 0, 0.0))); paint(EX.scene, cam); }
function L17b(t) { noteInsert(t, K(t, 'L17b')); }
// ===================================================================================== line 18: she leans down and sings the end, so quietly even Mabel doesn't hear
function lean(t, k, o = {}) { friday(t, Object.assign({ open: 0.75 }, o)); if (o.noBro) hide1(bro); const sing = t > C.L18b ? Math.max(0, Math.sin(t * 11)) : 0;
  kidN.at(-0.03, 0, -0.66, 0); kidN.pose({ lean: 0.62 * k, lid: 0.95 * k, smile: 0.2, open: 0.05 + 0.07 * sing, head: [0, 0.2 * k], brow: 0.3, browIn: 0.2, armL: { f: 0.7, o: 0.25, e: 0.9 }, armR: { f: 0.7, o: 0.25, e: 0.9 } }); }
function L18a(t) { lean(t, ease(lin(t, 'L18a')), { noBro: true }); const h = face(kidN); fov(38); shot(K(t, 'L18a'), V(0.55, 1.05, 0.75), V(0.5, 1.03, 0.68), V(-0.02, 0.95, -0.2)); paint(KT.scene, cam); }
function L18b(t) { lean(t, 1, { noBro: true }); fov(26); const h = face(kidN); shot(K(t, 'L18b'), V(0.4, 1.08, 0.42), V(0.36, 1.07, 0.36), V(-0.02, 1.02, -0.2)); paint(KT.scene, cam); }
function L18c(t) { lean(t, 1); fov(42); shot(K(t, 'L18c'), V(0.3, 1.95, 2.1), V(0.28, 1.92, 2.0), V(0.0, 0.95, -0.25)); paint(KT.scene, cam); }
function L18d(t) { lean(t, 1, { mabel: { sit: 1, head: [0.15, 0.2], lid: 0.3, earUp: 0, ear: 0, tail: 0, jaw: 0.1 } }); mabel.at(-1.0, 0, 0.8, 0.0); mabel.root.updateMatrixWorld(true); const mh = mabel.head.getWorldPosition(V(0, 0, 0)); into(KT, biscuit); biscuit.position.copy(mabel.head.localToWorld(V(0, -0.06, 0.2))); biscuit.rotation.set(0, mabel.root.rotation.y + PI / 2, 0);
  const k = K(t, 'L18d'); fov(32); aim(cam, mh.clone().add(V(0.25 - 0.12 * k, 0.06, 0.92 - 0.12 * k)), mh.clone().add(V(0, -0.04, 0))); paint(KT.scene, cam); }
// ===================================================================================== line 19: the lid closes by itself; the rim fades
function L19a(t) { const k = ease(seg(t, EV.lidClose, EV.lidClose + 1.0)); friday(t, { open: 0.75 * (1 - k) }); mb.rim(1 - 0.8 * k); mbGold.intensity = 0.9 * (1 - 0.8 * k);
  fov(30); shot(K(t, 'L19a'), V(0.18, 1.05, 0.62), V(0.15, 1.02, 0.55), V(0.0, 0.86, 0.0)); paint(KT.scene, cam); }
export const S2 = { L10a, L10b, L10c, L11a, L11b, L11c, L12a, L12b, L12c, L13a, L13b, L13c, L13d, L13e, L14a, L14b, L15a, L15b, L15c, L15d, L16a, L16b, L16c, L16d, L17a, L17b, L18a, L18b, L18c, L18d, L19a };
export { kidInBed, kitchenBox, school };
