// The Letter With No Stamp: shots of lines 1 to 11 (frame 0 at the kitchen table, the stake, the post office Saturdays, the mayor, Dad's three
// stamps, Crayon, the house's rule, the letter on the pillow, the things that will not open it, the brother, the freezer, Mabel and Dad).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, momN, dad, dadN, pry, mayor, town, mabel, LT, LT3, ENV, PILE, NOTE, CRAY, SCISSORS, TONGS, LUNCH, CHAIR, DADFACE, fill, fill2, fill3, ltGold, letterAt, faceTo, inHand, tongsTo,
  sitOn, walkLegs, inBed, face, orbit, fx, FX, KT, ktDay, TABLE_Y, FR, WALLART, WLINE, KB, kb, PILLOW, HL, hl, EX, exNight, KS, WIN, win, PO, POS, seatTown } from './stage.js';

const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));                       // a shiver
const TY = TABLE_Y + 0.006, qE = (e) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...e));
// ===================================================================================== FRAME 0 (and the last picture): the kitchen in the morning, the two girls behind the table, the letter slides toward them
export const CAM0 = V(0.0, 1.8, 1.85), LOOK0 = V(0.0, 1.0, -0.45);
export const z0 = (u) => 0.36 - 0.5 * (1 - Math.pow(1 - clamp(u / 1.5), 2));                // frame 0: the letter already sliding at 0.0 s
export function girls(t, o = {}) {           // the narrator (right) and her little sister (left, kneeling on a chair) behind the table, faces to the camera
  into(KT, kid, sis); const lk = o.look ?? [0, -0.75];
  kid.at(0.235, 0, -0.84, -0.05).pose(Object.assign({ lean: 0.1, head: [0.03, o.nod ?? -0.14, 0.03], look: lk, armL: { f: 0.75, o: 0.2, e: 0.9 }, armR: { f: 0.75, o: 0.2, e: 0.9 } }, o.kid ?? FX.wide));
  sis.at(-0.245, 0.24, -0.8, 0.06).pose(Object.assign({ lean: 0.12, head: [-0.03, o.nod ?? -0.12, -0.04], look: lk, armL: { f: 0.9, o: 0.25, e: 0.7 }, armR: { f: 0.9, o: 0.25, e: 0.7 } }, o.sis ?? FX.gasp));
}
export function table0(t, u, o = {}) {
  ktDay({ fill: [0.2, 1.75, 1.7], fi: 11, fill2: [-1.0, 1.9, 0.6], fi2: 6 });
  const z = o.z ?? z0(u), gl = 0.75 + 0.25 * Math.sin(u * 9);
  girls(t, { look: [0, -0.8 + 0.5 * after(t, (o.t0 ?? 0) + 0.75, 0.2)], nod: -0.16 + 0.1 * after(t, (o.t0 ?? 0) + 0.75, 0.25), kid: o.kidFace ?? fx('wide', { gape: 0.35 + 0.25 * after(t, (o.t0 ?? 0) + 0.3, 0.2) }), sis: o.sisFace ?? fx('gasp') });
  letterAt(KT, V(0.02 + 0.03 * Math.sin(u * 5), TY, z), [0, 0.12 * Math.sin(u * 4.2) + (o.yaw ?? 0), 0], { side: o.side ?? 'back', rim: gl, gold: 1.4, s: 1.25, stamp: o.stamp ?? 0 });
  fov(38); aim(cam, o.cam ?? CAM0, o.look ?? LOOK0); paint(KT.scene, cam);
}
function L01a(t) { table0(t, t); }
// closer on the same picture (lesson: the second shot stays on the subject): the letter stops at their hands, the narrator lifts it, both look at us
function L01b(t) { const u = U(t, 'L01b'), k = after(t, C.L01b + 0.4, 0.45); ktDay({ fill: [0.2, 1.75, 1.7], fi: 11 });
  girls(t, { look: [0, -0.6 + 0.6 * k], nod: -0.12 + 0.12 * k, kid: fx('wide', { gape: 0.3, brow: 1.6 }), sis: fx('gasp', { gape: 0.6 }) });
  const p = vlerp(V(0.04, TY, z0(1.3 + u)), V(0.0, 0.93, -0.5), k); letterAt(KT, p, [0, 0, 0], { side: 'back', rim: 1, gold: 1.5, s: 1.25 }); LT.g.quaternion.copy(qE([0, 0.1 * Math.sin(u * 4), 0]).slerp(qE(faceTo(p, V(0, 1.6, 1.6))), k));
  kid.reach('L', p.clone().add(V(0.2, -0.02, 0.0)), 0.2); sis.reach('R', p.clone().add(V(-0.2, -0.03, 0.02)));
  fov(38); shot(K(t, 'L01b'), V(0.0, 1.74, 1.6), V(0.0, 1.7, 1.45), V(0.0, 1.03, -0.48)); paint(KT.scene, cam); }
// ===================================================================================== line 2: the house gave one back: the letter and its gold rim, their faces behind; the address side, no stamp; her window
function L02a(t) { const u = U(t, 'L02a'); ktDay({ fill: [0.2, 1.6, 1.5], fi: 11 }); girls(t, { look: [0, -0.5], nod: -0.08, kid: fx('wide', { gape: 0.2, brow: 1.2 }), sis: fx('grin', { wide: 0.6 }) });
  const p = V(0.0, 0.97 + 0.012 * Math.sin(u * 5), -0.5); letterAt(KT, p, faceTo(p, V(0, 1.45, 1.5), 'back', 0.05 * Math.sin(u * 3)), { side: 'back', rim: 0.7 + 0.3 * Math.sin(u * 8), gold: 1.8, s: 1.3 });
  kid.reach('L', p.clone().add(V(0.21, -0.02, 0))); sis.reach('R', p.clone().add(V(-0.21, -0.03, 0.02)));
  fov(36); shot(K(t, 'L02a'), V(0.0, 1.42, 1.5), V(0.0, 1.36, 1.3), V(0.0, 1.1, -0.5)); paint(KT.scene, cam); }
function L02b(t) { const u = U(t, 'L02b'); ktDay({ fill: [0.1, 1.5, 1.4], fi: 12 }); into(KT, kid);
  kid.at(0.0, 0, -0.84, 0).pose(fx('wide', { head: [0, -0.1, 0], look: [0.5 * Math.sin(u * 3.2), -0.8], brow: 1.5, armL: { f: 1.0, o: 0.3, e: 1.0 }, armR: { f: 1.0, o: 0.3, e: 1.0 } }));
  const p = V(0.0, 1.12, -0.42); letterAt(KT, p, faceTo(p, V(0, 1.2, 1.35)), { side: 'front', rim: 0.8, gold: 1.2, s: 1.45 }); kid.reach('L', p.clone().add(V(0.235, -0.03, -0.02))); kid.reach('R', p.clone().add(V(-0.235, -0.03, -0.02)));
  fov(30); shot(K(t, 'L02b'), V(0.0, 1.16, 1.45), V(0.0, 1.14, 1.3), V(0.0, 1.05, -0.42)); paint(KT.scene, cam); }
// the upstairs window from outside: now (the narrator), at night (Mom, line 8), long ago (line 23), today (line 32)
export function atWindow(f, mode, p = {}, o = {}) { win(mode); into(WIN, f); f.at(o.x ?? 0, o.y ?? 0, -0.42, o.ry ?? 0).pose(p); }
export const winCam = (k, o = {}) => { fov(o.fov ?? 34); shot(k, V(0.45, 0.8, 4.9), V(0.38, 0.85, 4.5), V(0, 1.78, 0)); };
function L02c(t) { const u = U(t, 'L02c'); atWindow(kid, 'day', fx('gasp', { head: [0.05, -0.2, 0], look: [0.1, -0.5], brow: 1.8 + 0.2 * Math.sin(u * 9) }), { y: 0.5 }); kid.reach('R', face(kid).add(V(-0.03, -0.34, 0.2)), 0.6);
  winCam(K(t, 'L02c')); paint(WIN.scene, cam); }
// ===================================================================================== line 3: the post office steps, every Saturday: Mrs. Pry reads the letters with no stamp, the town brings chairs
export const TIPUP = V(0.95, 2.62, -0.8);
export function pryReads(t, o = {}) {             // Mrs. Pry on the landing, a letter raised in her tongs
  into(PO, pry); const u = t * 7, talk = o.talk ?? (0.35 + 0.3 * Math.max(0, Math.sin(u)));
  pry.at(...POS.pry, o.ry ?? 0).pose(Object.assign({ lean: -0.03, head: [o.hx ?? 0.18, o.hy ?? 0.12, 0], look: o.look ?? [0.6, 0.5], gape: talk, smile: 0.5, lid: 0.3, brow: 0.6, browIn: -0.4, armL: { f: 0.6, o: 0.5, e: 1.1 }, armR: { f: 0.2, o: 0.2, e: 0.4 } }, o.face ?? {}));
  const tip = o.tip ?? TIPUP; pry.reach('L', tip.clone().add(V(-0.12, -0.5, 0.0))); tongsTo(pry, 'L', tip); return tip; }
function L03a(t) { look.vig = 0; const tip = pryReads(t, {}); const q = PILE[0]; into(PO, q); q.stamp(0).rim(0).up('front').at(tip.clone().add(V(0, 0.09, 0.0)), faceTo(tip, V(0.6, 2.0, 5), 'front', 0.1)).s(1.3); seatTown(t, { mood: 'grin', bob: 1 });
  fov(40); shot(K(t, 'L03a'), V(0.5, 2.25, 6.3), V(0.45, 2.2, 5.6), V(0.3, 1.75, -1.0)); paint(PO.scene, cam); }
function L03b(t) { look.vig = 0; const tip = pryReads(t, { tip: V(1.02, 2.5, -0.72), hx: 0.3, look: [0.8, 0.4] }); const q = PILE[0]; into(PO, q); q.stamp(0).rim(0).up('front').at(tip.clone().add(V(0, 0.1, 0)), faceTo(tip, V(0.7, 2.2, 3), 'front', 0.1)).s(1.3);
  fov(34); shot(K(t, 'L03b'), V(0.9, 2.2, 2.6), V(0.85, 2.2, 2.3), V(0.72, 2.2, -1.0)); paint(PO.scene, cam); }
function L03c(t) { look.vig = 0; pryReads(t, { tip: V(0.9, 2.3, -0.75), hx: 0.5, look: [0.9, 0.2] }); fov(32); shot(K(t, 'L03c'), V(1.6, 2.42, 3.7), V(1.7, 2.42, 3.3), PO.RULE.clone().add(V(-0.12, 0, 0))); paint(PO.scene, cam); }
function L03d(t) { look.vig = 0; const u = U(t, 'L03d'); seatTown(t, { mood: 'grin', bob: 1, lookY: 0.1 });
  // a latecomer unfolds his chair at the end of the row
  const f = town[8]; into(PO, CHAIR); const k = after(t, C.L03d + 0.15, 0.4); CHAIR.position.set(3.3, 0, 1.9); CHAIR.rotation.set(0, PI, 0.9 * (1 - k)); sitOn(f, 3.3, 1.9, PI, fx('laugh', { head: [0.2, 0.1, 0] }), 0.47 + 0.5 * (1 - k));
  fov(40); shot(K(t, 'L03d'), V(0.9, 2.5, -1.3), V(0.8, 2.4, -1.0), V(0.75, 1.0, 2.2)); paint(PO.scene, cam); }
// ===================================================================================== line 4: last week, the mayor's letter to the tooth fairy
function L04a(t) { look.vig = 0; const tip = pryReads(t, { tip: V(0.72, 2.28, -0.62), hx: 0.1, look: [0.5, 0.1], face: { smile: 0.9, lid: 0.45, squint: 0.3, brow: 0.9 } }); const q = PILE[1]; into(PO, q); q.stamp(0).rim(0).up('front').at(tip.clone().add(V(0, 0.05, 0)), faceTo(tip, V(0.6, 2.2, 3), 'front', -0.1)).s(0.6);
  fov(30); shot(K(t, 'L04a'), V(0.6, 2.15, 2.0), V(0.58, 2.15, 1.8), V(0.52, 2.12, -1.0)); paint(PO.scene, cam); }
function L04b(t) { look.vig = 0; const u = U(t, 'L04b'), sink = ease(clamp(u / 0.8)); const who = seatTown(t, { mood: (f, i) => (f === mayor ? fx('worry', { wide: 1, gape: 0.25, round: 1, brow: 1.8 }) : FX.laugh), bob: 1.6, lookX: 0 });
  who.forEach((f, i) => { if (f !== mayor) { const st = PO.SEATS[i], dx = PO.SEATS[2].x - st.x; f.pose(Object.assign({}, FX.laugh, { head: [clamp(-dx * 0.35, -0.6, 0.6), 0.1, 0], armL: { f: 0.9, o: 0.2, e: 1.4 }, armR: { f: 0.9, o: 0.2, e: 1.4 }, legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } })); } });
  mayor.root.position.y -= 0.16 * sink; mayor.pose(fx('worry', { wide: 1, gape: 0.2, round: 1, brow: 1.9, shrug: 1.5 * sink, head: [0, -0.1 * sink, 0], look: [0.6 * Math.sin(u * 6), 0], legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 }, armL: { f: 0.6, o: 0.1, e: 1.6 }, armR: { f: 0.6, o: 0.1, e: 1.6 } }));
  fov(34); const m = face(mayor); shot(K(t, 'L04b'), V(m.x + 0.1, 1.55, -0.9), V(m.x + 0.05, 1.5, -0.55), V(m.x, 1.2, 2.0)); paint(PO.scene, cam); }
// ===================================================================================== line 5: so Dad puts three stamps on everything, even the notes in our lunchboxes
function dadStamps(t, n, o = {}) { ktDay({ fill: [0.2, 1.9, 1.7], fi: 11 }); into(KT, dad, ENV); const pr = Math.max(...EV.thumb.map((a) => pulse(t, a - 0.12, 0.3)));
  dad.at(0.0, 0, -0.86, 0).pose(Object.assign({ lean: 0.2 + 0.06 * pr, head: [0, -0.32, 0], look: [0, -0.7], lid: 0.2, brow: -0.2, browIn: -0.3, smile: 0.2, tongue: o.tongue ?? 1, tongueSide: 1, armL: { f: 0.7, o: 0.2, e: 0.9 }, armR: { f: 0.7, o: 0.2, e: 0.9 } }, o.face ?? {}));
  const p = V(0.0, TY, -0.2); ENV.rim(0).up('front').stamp(n).at(p, [0, 0.08, 0]).s(1.35); const i = Math.min(2, Math.max(0, n - 1)); dad.reach('R', p.clone().add(V(0.12 - i * 0.085, 0.05 - 0.03 * pr, -0.07))); dad.reach('L', p.clone().add(V(0.2, 0.03, 0.08))); }
function L05a(t) { const n = EV.thumb.filter((a) => t >= a).length; dadStamps(t, n); fov(36); shot(K(t, 'L05a'), V(0.0, 1.9, 1.9), V(0.0, 1.84, 1.6), V(0.0, 1.22, -0.6)); paint(KT.scene, cam); }
function L05b(t) { dadStamps(t, 3, { tongue: 0, face: { smile: 0.6 } }); fov(30); shot(K(t, 'L05b'), V(0.02, 1.5, 0.42), V(0.03, 1.42, 0.36), V(0.03, 0.78, -0.24)); paint(KT.scene, cam); }
function L05c(t) { const u = U(t, 'L05c'); ktDay({ fill: [0.2, 1.7, 1.6], fi: 11 }); into(KT, bro, LUNCH); bro.at(0.0, 0, -0.84, 0).pose({ lid: 0.5, brow: -0.3, smile: -0.25, head: [0, -0.08, 0], look: [0, -0.5 + 0.5 * after(t, C.L05c + 0.7, 0.15)], armL: { f: 0.6, o: 0.2, e: 1.0 }, armR: { f: 0.6, o: 0.2, e: 1.0 } });
  LUNCH.g.position.set(0, TY, -0.18); LUNCH.g.scale.setScalar(1.5); LUNCH.g.rotation.y = 0.08; LUNCH.note.rotation.x = -0.5 + 0.1 * Math.sin(u * 5) * (1 - clamp(u)); LUNCH.note.position.y = 0.1 + 0.12 * eout(clamp(u / 0.35));
  fov(34); shot(K(t, 'L05c'), V(0.05, 1.62, 1.5), V(0.04, 1.56, 1.25), V(0.0, 1.14, -0.5)); paint(KT.scene, cam); }
// ===================================================================================== line 6: they called my little sister Crayon: the walls, the fridge, Dad
function sisCrayon(t, o = {}) { into(KT, sis, CRAY); sis.at(o.x ?? -0.2, 0, o.z ?? 0.7, o.ry ?? 0).pose(Object.assign({ head: [0, 0.05, 0.05], look: [0, 0.1], armL: { f: 0.1, o: 0.25, e: 0.3 } }, o.face ?? FX.grin)); const hp = face(sis).add(o.hand ?? V(-0.3, -0.2, 0.22)); sis.reach('R', hp, 0.3); inHand(sis, 'R', CRAY, o.dir ?? V(-0.1, 1, 0.15), V(0, 0.02, 0)); }
function L06a(t) { const u = U(t, 'L06a'); ktDay({ fill: [0.0, 1.3, 2.2], fi: 10, art: 1 }); sisCrayon(t, { face: fx('grin', { gape: 0.3 + 0.2 * Math.sin(u * 6) ** 2 }) }); fov(34); orbit(sis, 2.15 - 0.2 * K(t, 'L06a'), 0.1, 0.03); paint(KT.scene, cam); }
function L06b(t) { const u = U(t, 'L06b'), k = eout(clamp(u / 0.25)); ktDay({ fill: [0.0, 1.3, 2.2], fi: 10, art: 1 }); sisCrayon(t, { face: fx('laugh'), hand: V(-0.12 * k - 0.2 * (1 - k), -0.12 * k - 0.2 * (1 - k), 0.22 + 0.2 * k), dir: V(0, 1, 0.1) }); fov(34); orbit(sis, 1.7, 0.12, 0.0, { k: lin(t, 'L06b') }); paint(KT.scene, cam); }
function L06c(t) { const u = U(t, 'L06c'), z = 0.42 + 0.95 * lin(t, 'L06c'); ktDay({ fill: [-0.6, 1.3, 0.9], fi: 12 }); into(KT, sis, CRAY);
  sis.at(-2.06, 0, z, 0).pose(Object.assign({ head: [1.2, 0.05, 0], look: [0.3, 0.1], armL: { f: 0.3 * Math.sin(u * 9), o: 0.15, e: 0.3 } }, fx('grin', { tongue: 1, tongueSide: -1 }), walkLegs(u * 9, 0.4)));
  const hp = V(-2.4, 0.74 + 0.02 * Math.sin(u * 14), z - 0.1); sis.reach('R', hp, 0.2); inHand(sis, 'R', CRAY, V(-1, 0.15, 0), V(0.05, 0, 0)); WLINE.forEach((p) => (p.visible = p.position.z + 0.12 < z - 0.1));
  fov(38); shot(K(t, 'L06c'), V(0.45, 0.88, 0.7), V(0.3, 0.88, 0.95), V(-2.43, 0.8, 0.7), V(-2.43, 0.8, 0.95)); paint(KT.scene, cam); }
function L06d(t) { ktDay({ fill: [-1.0, 1.2, 1.0], fi: 12, art: 1 }); WLINE.forEach((p) => (p.visible = false)); fov(40); shot(K(t, 'L06d'), V(1.05, 1.02, 1.3), V(0.8, 1.02, 1.28), V(-2.43, 1.0, 1.25)); paint(KT.scene, cam); }
function L06e(t) { const u = U(t, 'L06e'); ktDay({ fill: [-0.8, 1.2, -0.4], fi: 11, art: 1 }); into(KT, mabel); mabel.at(-1.25, 0, -0.2, PI / 2 - 0.5).pose({ sit: 1, head: [0.5, 0.25], roll: 0.3 * Math.sin(u * 4), earUp: 0.6, lid: 0.15, wag: Math.sin(u * 14) * 0.5, tail: 0.5, brow: 1 });
  fov(38); shot(K(t, 'L06e'), V(0.35, 1.0, -0.3), V(0.2, 0.98, -0.35), V(-1.72, 0.8, -0.86)); paint(KT.scene, cam); }
function L06f(t) { const u = U(t, 'L06f'); ktDay({ fill: [0.3, 1.6, 2.4], fi: 11 }); into(KT, dad, CHAIR, sis, CRAY); CHAIR.position.set(0.2, 0, 1.0); CHAIR.rotation.set(0, 0, 0); DADFACE.visible = true;
  sitOn(dad, 0.2, 1.0, 0, fx('sleep', { lean: -0.12, head: [0.08, 0.2, 0.1], open: 0.5 + 0.4 * Math.sin(u * 3.2), armL: { f: 0.3, o: 0.15, e: 0.5 }, armR: { f: 0.3, o: 0.15, e: 0.5 } }), 0.47);
  const k = eout(clamp(u / 0.3)); sis.at(-0.42, -0.75 + 0.28 * k, 1.5, 0.25).pose(fx('grin', { head: [0.1, 0.15, 0.1], look: [0.3, 0.2], wide: 0.4 })); const hp = face(sis).add(V(-0.26, -0.05, 0.2)); sis.reach('R', hp, 0.3); inHand(sis, 'R', CRAY, V(0.2, 1, 0.1));
  fov(36); orbit(dad, 2.25 - 0.15 * K(t, 'L06f'), 0.02, -0.12, { ly: -0.2 }); paint(KT.scene, cam); }
// ===================================================================================== line 7 (the series' rule): the house at night, the keeping shelves, the things stir, the letter goes looking
function L07a(t) { exNight({ win: 3, lit: 0.5 + 0.5 * after(t, C.L07a + 0.2, 0.4), hemi: 1.5 }); fov(40); shot(K(t, 'L07a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.8), V(0, 4.0, -5.4), V(0, 4.5, -5.4)); paint(EX.scene, cam); }
function L07b(t) { look.vig = 1; KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const x = lerp(-0.45, 0.4, K(t, 'L07b')); shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam); }
function L07c(t) { look.vig = 1; KS.stir(t, seg(t, C.L07c + 0.05, C.L07c + 0.6)); KS.dust.userData.drift(t); fov(36); shot(K(t, 'L07c'), V(-0.15, 1.62, 1.9), V(-0.3, 1.6, 1.55), V(-0.5, 1.55, 0)); paint(KS.scene, cam); }
function L07d(t) { const u = U(t, 'L07d'); hl(t, { sconce: 2.6, moon: 170, hemi: 2.0 }); into(HL, fill); fill.position.set(0.2, 0.7, -1.2); fill.intensity = 3; const z = -3.5 + 1.5 * ease(clamp(u / 1.4));
  letterAt(HL, V(0.12 * Math.sin(u * 6), 0.02, z), [0, 0.3 * Math.sin(u * 6), 0], { side: 'back', rim: 1, gold: 2.2, s: 1.4 }); fov(36); shot(K(t, 'L07d'), V(0.25, 0.95, -0.5), V(0.2, 0.8, -0.8), V(0.0, 0.05, -2.6), V(0.0, 0.05, -2.3)); paint(HL.scene, cam); }
// ===================================================================================== line 8: every night it climbs onto my pillow, under Mom's favorite window; it will not open
function bedKid(t, p = {}) { kb(t, { lamp: 1, fill: [0.75, 1.6, 0.2], fi: 7 }); into(KB, kidN); inBed(kidN, 0.75, -0.02, -1.13, Object.assign({ sitUp: 0.95, yaw: 0 }, fx('wide', { gape: 0.2, round: 1, look: [0, -0.7], head: [0, -0.15, 0], armL: { f: 0.9, o: 0.2, e: 0.8 }, armR: { f: 0.9, o: 0.2, e: 0.8 } }), p)); }
function L08a(t) { const u = U(t, 'L08a'), k = lin(t, 'L08a'); bedKid(t, { look: [0.15, -0.8] }); const z = 0.35 - 0.95 * k, hop = Math.abs(Math.sin(u * 9)); letterAt(KB, V(0.72 + 0.06 * Math.sin(u * 5), 0.47 + 0.07 * hop, z), [0.5 * hop, 0.1, 0], { side: 'back', rim: 1, gold: 1.8, s: 1.25 });
  fov(38); shot(K(t, 'L08a'), V(0.75, 1.5, 1.45), V(0.75, 1.42, 1.2), V(0.75, 0.8, -1.3)); paint(KB.scene, cam); }
function L08b(t) { const u = U(t, 'L08b'), k = clamp(u / 0.55), land = after(t, EV.flop - 0.05, 0.12); bedKid(t, { look: [-0.9 * land, -0.5], head: [-0.3 * land, -0.15, 0], gape: 0.3 + 0.3 * land });
  const p = vlerp(V(0.7, 0.5, -0.65), V(0.33, 0.66, -1.9), ease(k)); p.y += 0.35 * Math.sin(PI * k); letterAt(KB, p, [0.9 * (1 - k) + 0.5, 0.25, -0.2 * land], { side: 'back', rim: 1, gold: 2.0, s: 1.2 });
  fov(36); shot(K(t, 'L08b'), V(0.55, 1.25, 0.2), V(0.55, 1.2, 0.0), V(0.55, 0.88, -1.85)); paint(KB.scene, cam); }
function L08c(t) { const u = U(t, 'L08c'); atWindow(momN, 'night', fx('soft', { head: [-0.1, -0.2, -0.05], look: [-0.2, -0.5], lid: 0.3, smile: 0.6 }), { x: 0.08, y: 0.24 }); momN.reach('R', V(-0.56, 1.75, -0.02), 0.2); winCam(K(t, 'L08c'), { fov: 32 }); paint(WIN.scene, cam); }
function L08d(t) { const u = U(t, 'L08d'); ktDay({ fill: [0.1, 1.5, 2.3], fi: 11 }); into(KT, kid); kid.at(0, 0, 0.8, 0).pose({ squint: 0.9, lid: 0.3, browIn: -0.8, brow: -0.3, gape: 0.5, smile: -0.5, head: [0.05 * sh(u), 0.05, 0.04 * sh(u * 0.7)], lean: 0.05 });
  const p = face(kid).add(V(0, -0.42, 0.26)); letterAt(KT, p, faceTo(p, V(0, 1.3, 3), 'back', 0.06 * sh(u)), { side: 'back', rim: 0.6 + 0.4 * Math.sin(u * 12), gold: 1.4, s: 1.15 }); kid.reach('L', p.clone().add(V(0.19, 0.0, 0.0))); kid.reach('R', p.clone().add(V(-0.1, 0.1, 0.03)));
  fov(34); orbit(kid, 2.15, 0.06, -0.08, { ly: -0.16 }); paint(KT.scene, cam); }
function L08e(t) { const u = U(t, 'L08e'), sn = Math.max(...EV.snip.map((a) => pulse(t, a - 0.08, 0.2))), fail = after(t, EV.snip[1] + 0.1, 0.15); ktDay({ fill: [0.1, 1.7, 2.3], fi: 11 }); into(KT, bro, SCISSORS);
  bro.at(0, 0, 0.8, 0).pose({ squint: 0.6 * (1 - fail), lid: 0.2, browIn: -0.7 * (1 - fail), brow: 1.6 * fail, wide: fail, gape: 0.4 * fail, round: 1, tongue: 1 - fail, tongueSide: 1, head: [0, -0.15, 0], look: [0.2, -0.7] });
  const p = face(bro).add(V(0.2, -0.5, 0.3)); letterAt(KT, p.clone().add(V(0.05 * fail, 0.03 * sh(u, fail), 0)), faceTo(p, V(0, 1.5, 3), 'back', 0.2 + 0.25 * fail), { side: 'back', rim: 1, gold: 1.5, s: 1.1 }); bro.reach('L', p.clone().add(V(0.17, -0.04, 0)));
  const sp = p.clone().add(V(-0.3, 0.02, 0.06)); bro.reach('R', sp.clone().add(V(-0.03, -0.1, 0))); bro.root.parent.add(SCISSORS.g); SCISSORS.g.position.copy(sp); SCISSORS.g.rotation.set(0, 0, -PI / 2 + 0.2); SCISSORS.open(1 - sn);
  fov(34); orbit(bro, 2.3, 0.05, -0.12, { ly: -0.2 }); paint(KT.scene, cam); }
export function dadBites(t, u, o = {}) { ktDay({ fill: [0.1, 1.9, 2.4], fi: 11 }); into(KT, dad); const chew = o.chew ?? 0, bite = after(t, (o.at ?? 0), 0.12);
  dad.at(0, 0, 0.8, 0).pose({ wide: 1 - 0.5 * chew, brow: 1.8 - 1.2 * chew, browIn: 0.6 * chew, lid: 0.1, gape: 0.35 * (1 - bite), smile: -0.2, head: [0.04 * sh(u, 0.5 + chew), -0.05, 0.05 * Math.sin(u * 11) * (bite + chew)], look: o.look ?? [0.6 * Math.sin(u * 5), 0.1] });
  const m = dad.mouthPos(), p = m.clone().add(V(0.02, -0.1 + 0.02 * Math.sin(u * 11) * (bite + chew), 0.035)); letterAt(KT, p, faceTo(p, V(0, 1.7, 3), 'back', 0.5), { side: 'back', rim: 1, gold: 1.4, s: 1.0 }); dad.reach('L', p.clone().add(V(0.16, -0.08, 0.0))); dad.reach('R', p.clone().add(V(-0.16, -0.09, 0.0))); }
function L08f(t) { const u = U(t, 'L08f'); dadBites(t, u, { at: EV.bite[0] }); fov(34); orbit(dad, 2.3 - 0.15 * K(t, 'L08f'), -0.06, -0.05, { ly: -0.12 }); paint(KT.scene, cam); }
// ===================================================================================== line 9: my brother called it a love letter; he said it like a disease
function broHolds(t, u, face_ = {}) { ktDay({ fill: [0.1, 1.7, 2.5], fi: 11 }); into(KT, bro, kid); bro.at(0.3, 0, 0.75, -0.08).pose(Object.assign({ head: [-0.1, -0.05, 0.05], look: [-0.5, -0.2], lean: -0.06 }, face_));
  const p = face(bro).add(V(-0.52, -0.3 + 0.02 * Math.sin(u * 7), 0.22)); letterAt(KT, p, faceTo(p, V(0, 1.5, 3), 'back', 0.15 * Math.sin(u * 5)), { side: 'back', rim: 1, gold: 1.4, s: 1.05 }); bro.reach('R', p.clone().add(V(0.02, 0.12, 0)), 0.2); return p; }
function L09a(t) { const u = U(t, 'L09a'); broHolds(t, u, fx('smug', { smile: 0.7, gape: 0.3 * Math.sin(u * 7) ** 2 })); kid.at(-0.62, 0, 0.9, 0.2).pose(fx('wide', { head: [0.35, 0.2, 0], look: [0.6, 0.4], gape: 0.2 })); fov(36); shot(K(t, 'L09a'), V(-0.15, 1.5, 4.6), V(-0.15, 1.48, 4.3), V(-0.15, 1.25, 0.8)); paint(KT.scene, cam); }
function L09b(t) { const u = U(t, 'L09b'); ktDay({ fill: [-0.5, 1.5, 2.6], fi: 11 }); into(KT, kid); kid.at(-0.62, 0, 0.9, 0.0).pose(fx('gasp', { head: [0, 0.03, 0.03 * sh(u)], look: [0, 0], brow: 2.2, gape: 0.9, round: 0.2, smile: -0.6 })); fov(34); orbit(kid, 1.95 - 0.15 * K(t, 'L09b'), 0.05, 0.0); paint(KT.scene, cam); }
function L09c(t) { const u = U(t, 'L09c'); broHolds(t, u, fx('yuck', { head: [-0.12 + 0.03 * sh(u), -0.02, 0.08 * Math.sin(u * 13)], shrug: 1.2, look: [-0.7, -0.2] })); hide(kid); fov(34); orbit(bro, 2.3, -0.12, -0.05, { off: V(-0.16, -0.08, 0) }); paint(KT.scene, cam); }
// ===================================================================================== line 10: Mom put it in the freezer; it slid back out, a little stiff
function L10a(t) { const u = U(t, 'L10a'), k = ease(seg(t, EV.freezerDrop - 0.5, EV.freezerDrop)); ktDay({ fridge: 1, cold: 0.07, t, hemi: 1.9, sun: 160, fill: [-1.5, 1.95, -0.3], fi: 2.2, fill2: [-1.3, 1.5, -0.4], fi2: 0 }); into(KT, mom);          // from inside the freezer: Mom's face, the cookie tin of story 2, the letter comes in
  mom.at(-0.98, 0, -0.9, -PI / 2).pose({ lid: 0.3, browIn: -0.6, brow: 0.2, smile: 0.4, head: [0, 0.02, 0], look: [0, 0.1 - 0.3 * k], lean: 0.1 * k, armL: { f: 0.2, o: 0.15, e: 0.4 } });
  const bp = vlerp(V(-1.5, 1.5, -0.98), V(-2.0, 1.33, -0.93), k); letterAt(KT, bp, [0.25 * (1 - k), PI / 2, 0.9 * (1 - k)], { side: 'back', rim: 0.9, gold: 0.6, s: 0.9 }); mom.reach('R', bp.clone().add(V(0.14, 0.02, 0.02)), 0.2);
  fov(62); shot(K(t, 'L10a'), V(-2.4, 1.6, -0.84), V(-2.38, 1.6, -0.86), V(-1.0, 1.5, -0.9)); paint(KT.scene, cam); }
function L10b(t) { const u = U(t, 'L10b'), k = ease(clamp(u / 0.75)); ktDay({ fridge: 0.07, cold: 0.3, t, fill: [-0.3, 1.3, 0.6], fi: 12 });
  const s1 = clamp(k * 2.2), p = vlerp(V(-1.95, 1.265, -0.86), V(-1.62, 1.265, -0.84), s1); let tilt = -0.55 * s1; if (k > 0.45) { const q = (k - 0.45) / 0.55; p.y = 1.265 - 1.02 * q * q; p.x = -1.62 + 0.26 * q; tilt = -0.55 - 0.75 * q; }
  letterAt(KT, p, [0, PI / 2, tilt], { side: 'back', rim: 1.3, gold: 1.5, frost: 0.9, s: 1.3 }); fov(40); shot(K(t, 'L10b'), V(-0.55, 1.75, 1.15), V(-0.6, 1.5, 1.05), V(-1.72, 1.2, -0.86), V(-1.5, 0.45, -0.84)); paint(KT.scene, cam); }
function L10c(t) { const u = U(t, 'L10c'), tap = Math.max(...EV.stiffTap.map((a) => pulse(t, a - 0.06, 0.18))); ktDay({ cold: 0.0, t, fill: [-0.6, 0.9, 2.6], fi: 12 }); into(KT, mabel);
  const p = V(-1.05, 0.2 + 0.05 * tap, 1.05); letterAt(KT, p, [PI / 2, 0.35, 0.07 * Math.sin(u * 20) * (0.3 + tap)], { side: 'back', rim: 1, gold: 1.4, frost: 1, s: 1.3 });
  mabel.at(-0.3, 0, 1.25, -PI / 2 + 0.45).pose({ head: [0.0, -0.1 - 0.12 * tap], neck: 0.2, earUp: 0.8, lid: 0.1, wide: 0.6, tail: 0.4, wag: Math.sin(u * 12) * 0.4, brow: 1 });
  fov(38); shot(K(t, 'L10c'), V(-0.75, 0.6, 3.4), V(-0.77, 0.55, 3.2), V(-0.82, 0.32, 1.1)); paint(KT.scene, cam); }
// ===================================================================================== line 11: Mabel kept carrying it to Dad; Dad kept pretending to be asleep
function mabelCarries(S, x, z, ry, u, p = {}) { into(S, mabel); mabel.at(x, 0, z, ry).pose(Object.assign({ walk: u * 12, head: [0, 0.15], earUp: 0.4, lid: 0.15, tail: 0.6, wag: Math.sin(u * 13) * 0.6, brow: 1, jaw: 0.5 }, p));
  mabel.root.updateMatrixWorld(true); const m = mabel.head.localToWorld(V(0, -0.05, 0.2)); letterAt(S, m, [PI / 2 - 0.2, ry + PI / 2, 0], { side: 'back', rim: 1, gold: 1.0, s: 0.85 }); LT.g.quaternion.setFromEuler(new THREE.Euler(0, ry, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, 0))); return m; }
function dadSleeps(t, u, p = {}) { into(KT, dad, CHAIR); CHAIR.position.set(0.55, 0, 1.05); CHAIR.rotation.set(0, 0, 0); sitOn(dad, 0.55, 1.05, 0, Object.assign(fx('sleep', { lean: -0.1, head: [0.05, 0.16, 0.08], open: 0.45 + 0.4 * Math.sin(u * 3.4), armL: { f: 0.5, o: 0.1, e: 1.3 }, armR: { f: 0.5, o: 0.1, e: 1.3 } }), p), 0.47); }
function L11a(t) { const u = U(t, 'L11a'), k = lin(t, 'L11a'); ktDay({ fill: [0.2, 0.7, 2.6], fi: 11 }); mabelCarries(KT, -0.9 + 0.75 * k, -0.2 + 1.2 * k, 0.55, u); fov(36); const h = mabel.head.getWorldPosition(V(0, 0, 0)); shot(K(t, 'L11a'), V(0.75, 0.5, 2.5), V(0.7, 0.48, 2.4), V(h.x * 0.6, 0.42, h.z * 0.6 + 0.2)); paint(KT.scene, cam); }
function L11b(t) { const u = U(t, 'L11b'); ktDay({ fill: [0.3, 1.2, 2.9], fi: 11 }); dadSleeps(t, u); mabelCarries(KT, -0.18, 1.45, PI / 2 - 0.2, u, { walk: undefined, sit: 0.0, head: [0, 0.5], wag: Math.sin(u * 14) * 0.7 });
  fov(38); shot(K(t, 'L11b'), V(0.15, 1.2, 4.4), V(0.17, 1.15, 4.2), V(0.22, 0.92, 1.2)); paint(KT.scene, cam); }
function L11c(t) { const u = U(t, 'L11c'), peek = pulse(t, C.L11c + 0.38, 0.42); ktDay({ fill: [0.4, 1.4, 2.9], fi: 11 }); dadSleeps(t, u, { lid: 1 - 0.55 * peek, squint: 0.8 * (1 - peek), look: [-0.9, -0.8], open: 0.1, smile: -0.3 * (1 - peek), browIn: -0.5 * (1 - peek), brow: 0.9 * peek });
  fov(34); orbit(dad, 2.0, 0.04, -0.03); paint(KT.scene, cam); }
function L11d(t) { const u = U(t, 'L11d'); ktDay({ fill: [0.3, 1.2, 2.9], fi: 11 }); dadSleeps(t, u, { open: 0.6 + 0.35 * Math.sin(u * 9) }); into(KT, mabel); mabel.at(-0.22, 0, 1.5, PI / 2 - 0.3).pose({ sit: 1, head: [0.1, 0.55], earUp: 0.6, lid: 0.12, tail: 0.6, wag: Math.sin(u * 15) * 0.8, brow: 1, tongue: 1 });
  letterAt(KT, V(0.5, 0.62, 1.42), [0.3, 0.3, 0], { side: 'back', rim: 1, gold: 1.2, s: 0.95 }); fov(38); shot(K(t, 'L11d'), V(0.15, 1.15, 4.3), V(0.16, 1.12, 4.1), V(0.22, 0.92, 1.2)); paint(KT.scene, cam); }
export const S1 = { L01a, L01b, L02a, L02b, L02c, L03a, L03b, L03c, L03d, L04a, L04b, L05a, L05b, L05c, L06a, L06b, L06c, L06d, L06e, L06f, L07a, L07b, L07c, L07d, L08a, L08b, L08c, L08d, L08e, L08f, L09a, L09b, L09c, L10a, L10b, L10c, L11a, L11b, L11c, L11d };
