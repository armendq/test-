// The Key That Fits No Lock: shots of lines 1 to 7 (frame 0 at his keyhole, the key comes home along the hall, the house and its rule,
// the locks it does not fit, the brother and his burglar, three nights at his door, Dad and the oil can, Mom and the freezer).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, SEPIA, memoryFrame, SANS, chip,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, ky, kyGold, fill, fill2, sitOn, kneel, crouch, walkLegs, oilCan, marble, keyHop,
  HL, hl, lever, KEYHOLE, keyAtDoor, hopKey, lieKey, KB, kb, kbLatch, KT, kt, FR, DN, dn, catFlap, FRONTLOCK, EX, exNight, exDay, shed, car, CARLOCK, SHEDLOCK, KS, STAIR, stepY, stepZ } from './stage.js';

export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
export function orbit(f, dist, yaw = 0, dy = 0, o = {}) { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw, k = o.k ?? 0, d = dist * (1 - 0.08 * k);
  const p = V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), l = h.clone().add(o.off ?? V(0, o.ly ?? -0.04, 0)); aim(cam, p, l); }
const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));                       // a shiver
// ===================================================================================== FRAME 0 (and the last picture): his door at night, the key at the keyhole
export const CAM0 = V(0.2, 1.02, -0.62), LOOK0 = V(0.74, 0.865, -1.41);
export function door0(t, u, amount = 1, o = {}) {
  hl(t, { scratch: 2, lever: 0.05 * sh(u, amount) + (o.lever ?? 0), swing: 0.12 * sh(u * 0.7, amount), sconce: 0.3, moon: 140, hemi: 1.7 });
  keyAtDoor(u, amount, { turn: o.turn ?? 0, glint: o.glint, gold: 0.22 }); kyGold.position.set(0.45, 0.95, -1.1); into(HL, fill2); fill2.position.set(0.0, 1.3, -0.5); fill2.intensity = 1.6;
  fov(30); aim(cam, CAM0, LOOK0); paint(HL.scene, cam);
}
function L01a(t) { door0(t, t, 1); }
// ===================================================================================== line 1: the key in the hall, its rim wakes, it hops to his door
function hallLow(t) { hl(t, { scratch: 1, sconce: 0.8, moon: 150, hemi: 1.3 }); into(HL, fill2); fill2.position.set(0.2, 0.5, -3.0); fill2.intensity = 1.4; }
function L01b(t) {          // the key lying on the carpet at midnight; its gold rim comes up
  hallLow(t); lieKey(HL, 0.0, 0, -3.55, 0.5, { rim: 0.25 + 0.75 * after(t, EV.rimUp, 0.4), glint: after(t, EV.rimUp + 0.2, 0.3), gold: 0.05 + 0.2 * after(t, EV.rimUp, 0.4) });
  fov(32); shot(K(t, 'L01b'), V(0.28, 0.3, -2.95), V(0.24, 0.24, -3.05), V(0.0, 0.02, -3.55)); paint(HL.scene, cam);
}
function L01c(t) {          // it hops, one end then the other, along the hall carpet
  hallLow(t); const w = hopKey(HL, t, EV.hopSeg[0][0], -0.02, -3.55, 0.05, { per: EV.per, gold: 0.25 });
  fov(36); ky.root.updateMatrixWorld(true); const kp = ky.body.getWorldPosition(V(0, 0, 0)); aim(cam, V(kp.x + 0.42, 0.32, kp.z + 0.66), V(kp.x - 0.05, 0.08, kp.z - 0.05)); paint(HL.scene, cam);
}
function L01d(t) {          // it hops to his door and stops at the sill; his door, his sneakers
  hallLow(t); hopKey(HL, t, EV.hopSeg[1][0], 0.21, -2.25, 0.6, { per: EV.per, max: 3, gold: 0.25 });
  fov(40); ky.root.updateMatrixWorld(true); const kp = ky.body.getWorldPosition(V(0, 0, 0)); aim(cam, V(kp.x - 0.4, 0.4, kp.z + 0.8), V(kp.x + 0.12, 0.16, kp.z - 0.12)); paint(HL.scene, cam);
}
// ===================================================================================== line 2: the house at midnight, the shelves, the things wake, they go looking
function L02a(t) { exNight({ attic: 0.5 + 0.5 * after(t, C.L02a + 0.3, 0.6) }); fov(40); shot(K(t, 'L02a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.6), V(0, 4.0, -5.4), V(0, 4.6, -5.4)); paint(EX.scene, cam); }
function L02b(t) { KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const x = lerp(-0.45, 0.4, K(t, 'L02b')); shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam); }
function L02c(t) { KS.stir(t, seg(t, C.L02c + 0.05, C.L02c + 0.7)); KS.dust.userData.drift(t); fov(36); shot(K(t, 'L02c'), V(-0.15, 1.62, 1.9), V(-0.3, 1.6, 1.55), V(-0.5, 1.55, 0)); paint(KS.scene, cam); }
function L02d(t) {          // after midnight the kept things go looking: a marble rolls, the key hops toward us down the hall
  hl(t, { sconce: 2.4, moon: 150 }); const u = U(t, 'L02d'); into(HL, marble); marble.position.set(-0.3, 0, -2.6 + u * 0.9); marble.rotation.x = u * 30;
  hopKey(HL, t, EV.hopSeg[2][0], 0.12, -2.4, 0.0, { per: EV.per, gold: 0.4 });
  fov(38); shot(K(t, 'L02d'), V(0.3, 0.22, -1.0), V(0.25, 0.2, -1.1), V(0.05, 0.1, -2.2)); paint(HL.scene, cam);
}
// ===================================================================================== line 3: the key fits no lock
function L03a(t) {          // Dad holds the big key up to the lamp and squints at it
  kt('eve', { lamp: 18 }); into(KT, dad, ky, kyGold, fill); const u = U(t, 'L03a');
  dad.at(1.3, 0, -1.55, -0.35).pose({ head: [0.25, 0.12, 0.08], look: [0.5, 0.5], lid: 0.35, squint: 0.6, brow: 0.6, browIn: -0.4, smile: -0.25, armL: { f: 0.2, o: 0.12 } });
  dad.root.updateMatrixWorld(true); const hp = dad.headPos(), kp = V(hp.x - 0.24, hp.y - 0.08 + 0.01 * Math.sin(u * 5), hp.z + 0.24); dad.reach('R', kp.clone().add(V(0.0, -0.11, 0))); ky.root.position.copy(kp); ky.root.rotation.set(-PI / 2 + 0.2, 0.4 + 0.25 * u, 0); ky.flat(); ky.turn(0).rim(0.9).glint(0.6);
  kyGold.position.copy(kp).add(V(0, 0.1, 0.3)); kyGold.intensity = 0.25; fill.position.set(0.2, 1.8, 0.2); fill.intensity = 1.4;
  fov(30); orbit(dad, 1.15, 0.45, 0.05, { k: K(t, 'L03a'), off: V(-0.12, 0.0, 0.08) }); paint(KT.scene, cam);
}
function L03b(t) {          // the key on the kitchen table; the family round it shrugs
  kt('eve', { lamp: 18 }); KT.chairs.forEach((c, i) => (c.visible = i < 2)); into(KT, dad, mom, kid, sis, fill); lieKey(KT, 0.05, 0.775, 0.0, 0.7, { gold: 0.2 }); const s = after(t, C.L03b + 0.2, 0.3);
  KT.chairs.forEach((c) => (c.visible = false));
  dad.at(0.98, 0, -0.3, -1.25).pose({ shrug: s, armL: { f: 0.3, o: 0.2 + 0.5 * s, e: 0.9 * s }, armR: { f: 0.3, o: 0.2 + 0.5 * s, e: 0.9 * s }, smile: -0.2, brow: 1.0 * s, look: [0, -0.4], head: [0, -0.15] });
  mom.at(-0.98, 0, -0.3, 1.25).pose({ shrug: s, armL: { f: 0.3, o: 0.2 + 0.5 * s, e: 0.9 * s }, armR: { f: 0.3, o: 0.2 + 0.5 * s, e: 0.9 * s }, brow: 0.8, smile: -0.1, head: [0, -0.2] });
  kid.at(-0.35, 0, -0.82, 0.15).pose({ head: [0, -0.3], brow: 0.6, browIn: 0.3, look: [0, -0.5] }); sis.at(0.32, 0, -0.78, -0.15).pose({ shrug: s * 1.2, armL: { o: 0.5 * s, e: 0.8 * s, f: 0.4 }, armR: { o: 0.5 * s, e: 0.8 * s, f: 0.4 }, head: [0.1, -0.2, 0.15 * s], smile: 0.1, brow: 1.2 });
  fill.position.set(0, 1.6, 2.2); fill.intensity = 1.4; fov(42); shot(K(t, 'L03b'), V(0.1, 1.55, 2.2), V(0.08, 1.52, 2.05), V(0, 1.0, -0.3)); paint(KT.scene, cam);
}
function tryKey(t, at, dir, o = {}) {            // the key pushed at a lock: it goes in a little and will not turn
  const u = t - at, j = 0.12 * Math.sin(u * 26) * after(t, at + 0.1, 0.1), push = -0.03 * pulse(t, at + 0.25, 0.5); ky.root.position.copy(o.p).addScaledVector(dir, -ky.L / 2 + 0.02 + push);
  ky.root.rotation.set(0, Math.atan2(dir.x, dir.z), 0); ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(-PI / 2 + j).rim(0.9).glint(0.4); return ky;
}
function L03c(t) {          // the front door: the key in the lock, Dad's hand twists, nothing
  dn(t, { pane: 40, hemi: 2.4, up: 4 }); into(DN, dad, ky, kyGold, fill); tryKey(t, C.L03c, V(0, 0, 1), { p: FRONTLOCK });
  dad.at(-0.36, 0, 2.25, 0.25).pose({ head: [-0.2, -0.25], look: [-0.3, -0.4], brow: 0.9, browIn: -0.3, smile: -0.3, armL: { f: 0.1, o: 0.1 } }); ky.root.updateMatrixWorld(true); dad.reach('R', ky.root.localToWorld(V(0, 0, -0.07)));
  fill.position.set(0.9, 1.6, 1.2); fill.intensity = 1.4; kyGold.position.set(-0.3, 0.95, 2.6); kyGold.intensity = 0.2;
  fov(40); shot(K(t, 'L03c'), V(0.25, 1.12, 2.35), V(0.2, 1.1, 2.42), V(-0.38, 0.9, 2.88)); paint(DN.scene, cam);
}
function L03d(t) {          // the shed: a little padlock, a big key
  exDay(); into(EX, ky, kyGold, dad); const p = SHEDLOCK(), n = V(Math.sin(0.5), 0, Math.cos(0.5)); tryKey(t, C.L03d, n.clone().negate(), { p });
  const pp = V(Math.cos(0.5), 0, -Math.sin(0.5)); dad.at(p.x + n.x * 0.45 + pp.x * 0.45, 0, p.z + n.z * 0.45 + pp.z * 0.45, 0.5 + PI + 0.6).pose({ lean: 0.25, head: [0, 0.1], look: [0, -0.3], brow: 1.0, smile: -0.3 }); ky.root.updateMatrixWorld(true); dad.reach('R', ky.root.localToWorld(V(0, 0, -0.07)));
  fov(32); const c = p.clone().addScaledVector(n, 1.25).addScaledVector(pp, -0.55); c.y += 0.2; shot(K(t, 'L03d'), c, c.clone().addScaledVector(n, -0.1), p.clone().add(V(0.05, 0.02, 0))); paint(EX.scene, cam);
}
function L03e(t) {          // Dad's car: Dad crouched at the door with the key, puzzled
  exDay(); into(EX, ky, kyGold, dad); car.updateMatrixWorld(true); const p = CARLOCK(), n = V(-Math.cos(0.15), 0, -Math.sin(0.15)), cz = V(-0.149, 0, 0.989), c = p.clone().addScaledVector(n, 1.75).addScaledVector(cz, 0.5); c.y = 1.0;
  const dp = p.clone().addScaledVector(n, 0.42).addScaledVector(cz, 0.05);
  crouch(dad, dp.x, dp.z, Math.atan2(c.x - dp.x, c.z - dp.z), { lean: 0.2, head: [0.25, 0.25, 0.1], look: [-0.3, 0.2], brow: 1.7, browIn: 0.5, smile: -0.35, round: 0.4, gape: 0.15 }); dad.root.updateMatrixWorld(true);
  const hp = dad.headPos(), kp = hp.clone().add(V(0, -0.02, 0)).addScaledVector(c.clone().sub(hp).setY(0).normalize(), 0.22).add(V(0, 0, 0)); kp.addScaledVector(V(-(c.z - hp.z), 0, c.x - hp.x).normalize(), -0.2);
  ky.root.position.copy(kp); ky.root.rotation.set(-PI / 2 + 0.3, Math.atan2(c.x - kp.x, c.z - kp.z) + 0.6 * Math.sin(U(t, 'L03e') * 3), 0); ky.flat(); ky.turn(0).rim(0.9).glint(0.5); dad.reach('L', kp.clone().add(V(0, -0.09, 0)));
  fov(36); shot(K(t, 'L03e'), c, c.clone().addScaledVector(n, -0.12), hp.clone().add(V(0, -0.15, 0))); paint(EX.scene, cam);
}
// ===================================================================================== line 4: the brother
function L04a(t) {          // fifteen: grey hoodie, headphones round his neck, leaning on the wall by his door
  hl(t, { sconce: 4.5, moon: 120, hemi: 1.5 }); into(HL, bro, fill); const u = U(t, 'L04a');
  bro.at(0.62, 0, -0.75, -0.95).pose({ tilt: -0.08, lean: -0.04, legL: { f: 0.0, o: 0.08 }, legR: { f: -0.15, o: -0.05 }, armL: { f: 0.25, o: 0.05, e: 0.4 }, armR: { f: 0.3, o: 0.1, e: 0.5 }, head: [0.15, 0.05, 0.06], look: [0.2, 0], lid: 0.32, smile: 0.35, brow: 0.3 + 0.5 * after(t, C.L04a + 0.6, 0.2) });
  fill.position.set(-0.4, 1.8, 0.2); fill.intensity = 1.6; fov(32); shot(K(t, 'L04a'), V(-0.4, 1.5, 0.75), V(-0.35, 1.52, 0.6), V(0.5, 1.35, -0.8)); paint(HL.scene, cam);
}
function L04b(t) {          // scared of nothing: a big bored yawn, arms up
  hl(t, { sconce: 4.5, moon: 120, hemi: 1.5 }); into(HL, bro, fill); const y = ease(seg(t, C.L04b + 0.1, C.L04b + 0.6)) * (1 - ease(seg(t, C.L04b + 1.15, C.L04b + 1.4)));
  bro.at(0.62, 0, -0.75, -PI / 2 - 0.5).pose({ armL: { f: 0.2, o: 0.3 + 2.2 * y, e: 0.5 * y }, armR: { f: 0.2, o: 0.3 + 2.2 * y, e: 0.5 * y }, head: [0.1, 0.2 * y], lid: 0.3 + 0.6 * y, gape: 0.85 * y, round: 0.5, brow: 0.6 * y, smile: 0.2 * (1 - y), lean: -0.06 * y });
  fill.position.set(-0.4, 1.8, 0.2); fill.intensity = 1.6; fov(34); orbit(bro, 1.35, 0.1, 0.0, { k: K(t, 'L04b'), off: V(0, -0.15, 0) }); paint(HL.scene, cam);
}
export function windowCheck(t, t0, o = {}) {   // he checks their window latch while his sisters watch from bed (line 4, and its reprise in line 18)
  kb(t, { latch: -1.2 * after(t, t0 + 0.45, 0.2), lamp: 0.25 }); into(KB, bro, kidN, sis, fill); const L = V(2.14, 1.47, -0.43);
  bro.at(1.86, 0, 0.12, -0.75).pose({ head: [0.2, 0.05], look: [0.3, 0.1], brow: 0.5, smile: 0.25, armR: { f: 0.1, o: 0.1 } }); bro.reach('L', L.clone().add(V(-0.03, 0.0, 0.04)));
  sitOn(kidN, 0.55, -0.55, 0.9, { lean: 0.05, head: [0.45, 0.05], look: [0.6, 0], brow: 0.5, browIn: 0.2, smile: 0.15, armL: { f: 0.4, e: 0.6 }, armR: { f: 0.4, e: 0.6 } }, 0.32);
  sitOn(sis, 0.95, -0.42, 1.1, { head: [0.3, 0.1], look: [0.6, 0.2], brow: 0.8, smile: 0.25, armL: { f: 0.5, e: 0.4 }, armR: { f: 0.5, e: 0.4 } }, 0.32);
  fill.position.set(0.2, 1.7, 0.8); fill.intensity = 1.6; fov(50); shot(o.k ?? 0.5, V(-0.95, 1.48, 2.05), V(-0.85, 1.46, 1.92), V(1.38, 1.0, -0.3)); paint(KB.scene, cam, 1, o.filter ?? 'none');
}
function L04c(t) { windowCheck(t, C.L04c, { k: K(t, 'L04c') }); }
function L04d(t) {          // at the kitchen table, arms spread: a burglar wants his room. Nobody else looks convinced.
  kt('eve', { lamp: 18 }); KT.chairs.forEach((c) => (c.visible = true)); into(KT, bro, dad, sis, mom, kid, fill); const u = U(t, 'L04d'), talk = 0.25 + 0.25 * Math.max(0, Math.sin(u * 15)), sp = after(t, C.L04d + 0.15, 0.3);
  bro.at(-1.25, 0, 0.0, PI / 2).pose({ armL: { f: 0.6, o: 0.4 + 1.0 * sp, e: 0.2 }, armR: { f: 0.6, o: 0.4 + 1.0 * sp, e: 0.2 }, head: [0, 0.1], brow: 1.2, gape: talk, smile: 0.2, look: [0, 0.1], lean: 0.08 });
  sitOn(dad, 0.5, 0.86, PI, { head: [-0.45, -0.05], look: [-0.5, 0], lid: 0.35, brow: -0.2, smile: -0.1, armL: { f: 0.9, e: 0.8 }, armR: { f: 0.9, e: 0.8 } }, 0.45);
  sitOn(sis, -0.5, 0.86, PI, { head: [-0.5, 0.1], look: [-0.6, 0.1], wide: 0.8, brow: 1.4, round: 0.6, gape: 0.25, armL: { f: 1.0, e: 0.5 }, armR: { f: 1.0, e: 0.5 } }, 0.58);
  sitOn(mom, 0.5, -0.86, 0, { head: [-0.6, 0.0], look: [-0.5, 0], brow: 0.9, browIn: -0.3, smile: 0.15, armL: { f: 0.9, e: 1.0 }, armR: { f: 0.9, e: 1.0 } }, 0.45);
  sitOn(kid, -0.5, -0.86, 0, { head: [-0.5, 0.05], look: [-0.4, 0], brow: 0.5, smile: 0.1, armL: { f: 0.9, e: 0.8 }, armR: { f: 0.9, e: 0.8 } }, 0.45);
  fill.position.set(0.6, 1.9, 1.4); fill.intensity = 1.4; fov(40); shot(K(t, 'L04d'), V(2.45, 1.6, 1.2), V(2.3, 1.55, 1.1), V(-0.3, 1.1, -0.1)); paint(KT.scene, cam);
}
// ===================================================================================== line 5: three nights at his door, the scratches grow
function night(n, a) { return () => chip(`NIGHT ${n}`, W / 2, 1520, { a, size: 40 }); }
function L05a(t) { hl(t, { scratch: 1, lever: 0.04 * sh(t), swing: 0.08 * sh(t * 0.7), sconce: 1.2, moon: 110 }); keyAtDoor(t, 0.7, { gold: 0.2 }); fov(36); shot(K(t, 'L05a'), V(-0.2, 1.0, -0.4), V(-0.1, 0.98, -0.5), V(0.75, 0.88, -1.45)); paint(HL.scene, cam); return night(1, after(t, C.L05a, 0.15)); }
function L05b(t) { hl(t, { scratch: 2, lever: 0.06 * sh(t), swing: 0.12 * sh(t * 0.7), sconce: 1.0, moon: 100 }); keyAtDoor(t, 0.9, { gold: 0.25 }); fov(30); shot(K(t, 'L05b'), V(0.3, 0.95, -0.85), V(0.35, 0.93, -0.92), V(0.78, 0.86, -1.38)); paint(HL.scene, cam); return night(2, after(t, C.L05b, 0.15)); }
function L05c(t) { hl(t, { scratch: 3, lever: 0.09 * sh(t), swing: 0.18 * sh(t * 0.7), sconce: 0.8, moon: 90 }); keyAtDoor(t, 1.3, { gold: 0.3 }); fov(26); shot(K(t, 'L05c'), V(0.48, 0.9, -1.0), V(0.52, 0.88, -1.05), V(0.79, 0.85, -1.38)); paint(HL.scene, cam); return night(3, after(t, C.L05c, 0.15)); }
// ===================================================================================== line 6: Dad and the oil can at two in the morning
function oilAt(f, p, side = 'R') { into(f.root.parent, oilCan); oilCan.g.position.copy(p); oilCan.g.rotation.set(0, 0, 0); f.root.updateMatrixWorld(true); }
function L06a(t) {          // the front door lock, in pyjamas, half asleep
  dn(t, { pane: 90, hemi: 1.4, up: 6 }); into(DN, dadN, oilCan, fill); const u = U(t, 'L06a');
  dadN.at(-0.02, 0, 2.5, -0.35).pose({ lean: 0.2, head: [0.75, -0.05], look: [0.6, -0.1], lid: 0.55, brow: -0.1, smile: -0.1, armL: { f: 0.2, o: 0.1 } });
  oilCan.g.position.set(-0.36, 0.84 + 0.01 * Math.sin(u * 4), 2.78); oilCan.g.rotation.set(-0.9, 0.3, 0); dadN.reach('R', V(-0.33, 0.82, 2.72)); oilCan.drop.visible = pulse(t, EV.oil[0], 0.3) > 0.1;
  fill.position.set(1.2, 2.2, 1.4); fill.intensity = 1.3; fov(40); shot(K(t, 'L06a'), V(0.55, stepY(5) + 1.0, stepZ(5) + 0.1), V(0.5, stepY(5) + 0.95, stepZ(5) + 0.2), V(-0.25, 0.9, 2.75)); paint(DN.scene, cam);
}
function L06b(t) {          // the children's window latch, a big yawn
  kb(t, { lamp: 0 }); into(KB, dadN, oilCan, fill); const y = pulse(t, C.L06b + 0.15, 0.95);
  dadN.at(1.72, 0, -0.1, PI / 2 + 0.75).pose({ head: [0.1, 0.2 * y], lid: 0.5 + 0.5 * y, gape: 0.8 * y, round: 0.4, brow: 0.4 * y, armL: { f: 0.3, o: 0.1 } });
  oilCan.g.position.set(2.05, 1.5, -0.38); oilCan.g.rotation.set(0, 0, 1.2); dadN.reach('R', V(2.0, 1.47, -0.35)); oilCan.drop.visible = false;
  fill.position.set(0.6, 1.8, 0.9); fill.intensity = 1.5; fov(36); orbit(dadN, 1.25, -0.35, 0.0, { k: K(t, 'L06b'), off: V(0.1, -0.12, -0.1) }); paint(KB.scene, cam);
}
function L06c(t) {          // even the cat flap: crouched at the bottom of the front door, oil, the flap swings
  dn(t, { pane: 90, hemi: 1.4, up: 6, flap: -0.5 * Math.sin((t - EV.catFlap) * 9) * Math.exp(-(t - EV.catFlap) * 3) * (t > EV.catFlap ? 1 : 0) }); into(DN, dadN, oilCan, fill);
  crouch(dadN, -0.34, 2.52, 0.45, { head: [0.6, -0.1], look: [0.5, -0.2], lid: 0.45, brow: 0.6 }); oilCan.g.position.set(-0.04, 0.3, 2.84); oilCan.g.rotation.set(-1.1, -0.5, 0); dadN.reach('L', V(-0.02, 0.3, 2.78)); oilCan.drop.visible = pulse(t, EV.oil[2], 0.3) > 0.1;
  fill.position.set(1.0, 1.6, 1.4); fill.intensity = 1.3; fill.position.set(0.7, 0.9, 2.1); fill.intensity = 1.6; fov(40); shot(K(t, 'L06c'), V(0.5, 0.4, 2.3), V(0.46, 0.38, 2.36), V(-0.02, 0.24, 2.94)); paint(DN.scene, cam);
}
function L06d(t) {          // we don't have a cat: the family on the stairs, staring
  dn(t, { pane: 90, hemi: 1.6, up: 10 }); into(DN, momN, kidN, sis, bro, mabel, dadN, fill); const st = (f, i, x, p) => { f.at(x, stepY(i), stepZ(i), 0).pose(p); };
  st(momN, 3, -0.2, { head: [0, -0.2], look: [0, -0.4], lid: 0.3, brow: 0.9, browIn: -0.2, smile: -0.1 }); st(bro, 5, 0.25, { head: [0, -0.3], look: [0, -0.5], lid: 0.45, brow: 1.2, smile: -0.1 });
  sitOn(kidN, -0.25, stepZ(1) + 0.05, 0, { head: [0, -0.15], look: [0, -0.4], brow: 1.0, smile: -0.05, armL: { f: 0.5, e: 0.6 }, armR: { f: 0.5, e: 0.6 } }, stepY(1)); sitOn(sis, 0.2, stepZ(0) + 0.02, 0, { head: [0, -0.15], look: [0, -0.3], wide: 0.4, brow: 1.4, armL: { f: 0.5, e: 0.4 }, armR: { f: 0.5, e: 0.4 } }, stepY(0));
  mabel.at(0.3, stepY(2), stepZ(2), 0).pose({ sit: 1, head: [0, -0.25], roll: 0.35 * after(t, C.L06d + 0.4, 0.3), earUp: 0.3, brow: 1 });
  crouch(dadN, 0.12, 2.5, 0.05, { head: [0.0, -0.3], lid: 0.45 }); fill.position.set(0.3, 2.2, 1.2); fill.intensity = 1.8;
  fov(44); shot(K(t, 'L06d'), V(0.75, 1.0, 2.75), V(0.7, 1.02, 2.65), V(0.0, 1.05, -0.6)); paint(DN.scene, cam);
}
// ===================================================================================== line 7: the freezer
function L07a(t) {          // Mom holds the key over the open freezer and drops it in
  kt('eve', { lamp: 14, fridge: 1, cold: 0.6, t }); into(KT, momN, ky, kyGold, fill); const d = seg(t, EV.keyDrop - 0.25, EV.keyDrop);
  momN.at(-1.4, 0, -0.35, 0.35).pose({ head: [0.1, 0.05], look: [0.2, 0.1], brow: 0.8, smile: 0.45, lid: 0.25, armL: { f: 0.15, o: 0.1 } }); momN.root.updateMatrixWorld(true); const mh = momN.headPos(), mk = V(mh.x - 0.26, mh.y - 0.12 - 0.25 * d * d, mh.z + 0.12); momN.reach('R', mk.clone().add(V(0, -0.1, 0)));
  ky.root.position.copy(mk); ky.root.rotation.set(-PI / 2 + d * 1.2, 0.3, 0); ky.flat(); ky.turn(0).rim(0.8).glint(0.5); kyGold.position.set(-1.4, 1.7, -0.6); kyGold.intensity = 0.2;
  fill.position.set(-0.3, 1.9, 0.8); fill.intensity = 1.4; fov(38); shot(K(t, 'L07a'), V(-0.75, 1.6, 1.0), V(-0.8, 1.58, 0.9), V(-1.6, 1.4, -0.55)); paint(KT.scene, cam);
}
function L07b(t) {          // inside: everything Mom puts in the freezer (the cookie tin, a slipper, the remote), the key among them; the door slams on us
  const sl = seg(t, EV.freezerSlam - 0.35, EV.freezerSlam); kt('eve', { lamp: 8, fridge: 1 - ein(sl), cold: 0.3, t }); into(KT, ky, kyGold);
  ky.root.position.set(-2.02, 1.29, -0.82); ky.root.rotation.set(0, 0.9, 0); ky.flat(); ky.turn(0).rim(1).glint(0.6); kyGold.position.set(-1.8, 1.5, -0.8); kyGold.intensity = 0.15;
  fov(38); shot(K(t, 'L07b'), V(-1.5, 1.66, -0.8), V(-1.56, 1.64, -0.82), V(-2.1, 1.3, -0.88)); paint(KT.scene, cam, 1);
}
const ein = (x) => x * x * x;
function L07c(t) {          // midnight: the freezer door swings open by itself; cold light and mist
  const o = ease(seg(t, EV.freezerOpen, EV.freezerOpen + 0.6)); kt('night', { fridge: o, cold: 0.7 * o, t, hemi: 1.4, moon: 90 });
  fov(38); shot(K(t, 'L07c'), V(0.3, 0.9, 1.0), V(0.2, 0.92, 0.85), V(-1.85, 1.35, -0.9)); paint(KT.scene, cam);
}
// the stairs: the key hops up the slope of the steps (a tilted floor along the nosings)
const tiltG = grp({ to: DN.scene }), pitchG = grp({ to: tiltG });
function stairKey(t, t0, i0, x = 0) { const th = Math.atan2(STAIR.rise, STAIR.run), w = keyHop(t, t0, EV.per, ky.L); tiltG.position.set(x, stepY(i0), stepZ(i0) + STAIR.run / 2); tiltG.rotation.y = PI; pitchG.rotation.x = -th;
  pitchG.add(ky.root); pitchG.add(kyGold); ky.root.position.set(0, 0.01, w.base); ky.root.rotation.set(0, 0, 0); ky.hop(w.ph, w.n).rim(1).glint(0.4).turn(0); kyGold.position.set(0, 0.25, w.base + 0.1); kyGold.intensity = 0.5; return w; }
function L07d(t) {          // the scratching comes back: the key hops up the stairs in the dark
  dn(t, { pane: 70, hemi: 1.6, up: 3 }); fov(42); stairKey(t, EV.hopSeg[3][0], 1, 0.1); const w = keyHop(t, EV.hopSeg[3][0], EV.per, ky.L), d = 0.2 + w.base;
  const cz = stepZ(1) + STAIR.run / 2 - d * 0.818, cy = stepY(1) + d * 0.575; shot(K(t, 'L07d'), V(0.42, cy + 0.32, cz + 0.55), V(0.4, cy + 0.34, cz + 0.45), V(0.05, cy + 0.04, cz - 0.15)); paint(DN.scene, cam);
}
function L07e(t) {          // closer: at the top of the stairs, coming at us
  dn(t, { pane: 50, hemi: 1.5, up: 2 }); fov(36); const w = stairKey(t, EV.hopSeg[4][0], 7, -0.05), d = 0.2 + w.base, cz = stepZ(7) + STAIR.run / 2 - d * 0.818, cy = stepY(7) + d * 0.575;
  shot(K(t, 'L07e'), V(-0.05, stepY(11) + 0.3, stepZ(11) - 0.1), V(-0.05, stepY(11) + 0.26, stepZ(11) + 0.05), V(-0.05, cy + 0.05, cz)); paint(DN.scene, cam);
}
export const S1 = { L01a, L01b, L01c, L01d, L02a, L02b, L02c, L02d, L03a, L03b, L03c, L03d, L03e, L04a, L04b, L04c, L04d, L05a, L05b, L05c, L06a, L06b, L06c, L06d, L07a, L07b, L07c, L07d, L07e };
