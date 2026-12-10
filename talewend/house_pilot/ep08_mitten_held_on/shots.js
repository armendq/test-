// THE HOUSE THAT KEEPS THINGS, story 8: The Mitten That Held On. Every shot of the film, keyed to the word times (cuts.json).
// Staged for blocks: faces within about 50 degrees of the camera, no story beat seen only from behind.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, bro, sis, mom, dad, snip, gran, momKid, nana, bigKid, tots, mabel, MIT, MIT2, mitHold, WHISTLE, MUG, CRAYON, TRAY, ROPE, HELMET, PACK, fx, FX, walkLegs, sitOn, face, inHand, CURK,
  ST, st, KT, ktDay, FR, TABLE_Y } from './stage.js';
const S = ST.scene;
const put = (f, x, z, ry, p = {}, y = 0) => { into(S, f); f.legs(true); return f.at(x, y, z, ry).pose(p); };
const sw = (t, f = 7, a = 1) => a * Math.sin(t * f);
// leaves in Mom's hair once she has been in the hedge (small leaf planes on her block head)
const LEAVES = (() => { const g = grp(), hs = mom.headSize, m = new THREE.MeshStandardMaterial({ color: 0x5EA04E, side: THREE.DoubleSide, roughness: 1 });
  for (const [x, y, z, r] of [[-0.35, 0.52, 0.2, 0.6], [0.3, 0.55, -0.1, -0.4], [0.05, 0.58, 0.3, 1.2], [0.45, 0.3, 0.42, 0.3], [-0.5, 0.2, 0.35, -0.9]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.03), m); l.position.set(x * hs.w, hs.y + y * hs.h, z * hs.d); l.rotation.set(r, r * 0.7, r * 0.4); g.add(l); }
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.16, 5), new THREE.MeshStandardMaterial({ color: 0x6A4A34 })); tw.position.set(0.12 * hs.w, hs.y + 0.62 * hs.h, -0.2 * hs.d); tw.rotation.set(0.4, 0, -0.8); g.add(tw); return g; })();
export const leaves = (on) => { if (on) mom.head.add(LEAVES); else if (LEAVES.parent) LEAVES.parent.remove(LEAVES); };

// ===================================================================================== FRAME 0 (and the last picture): the sunny sidewalk in front of our hedge
// the narrator (backpack) and her brother (bike helmet) side by side, faces to the camera; the red mitten clasps her left hand, its cuff toward the
// hedge, and tugs; he pulls it toward the camera. Mabel's tail wags out of the hedge behind them.
export const CAM0 = V(4.66, 1.3, 3.45), LOOK0 = V(4.66, 1.12, -0.2);
export function frame0(t, o = {}) { st([4.6, 0.8, -0.3]); const tug = 0.5 + 0.5 * Math.sin(t * 7.5), w = o.walk ?? 0;
  const kx = o.kx ?? 4.36; put(kid, kx, -0.08, 0.16, Object.assign({ lean: -0.08 - 0.05 * tug, tilt: 0.04, head: [0.08, 0.05, -0.04], look: [0.15, 0.1], armR: { f: 0.1, o: 0.25, e: 0.3 } }, w ? walkLegs(t * 9, 0.4 * w) : { legL: { f: -0.2 }, legR: { f: 0.25, k: 0.1 } }, o.kface ?? fx('gasp')));
  const G = o.G ?? V(4.67, 0.92, 0.05 - 0.07 * tug); if (o.hold !== false) kid.reach('L', G.clone().add(V(-0.03, 0, 0)));
  if (o.bro !== false) { put(bro, 4.98, 0.12, -0.32, Object.assign({ lean: -0.12, tilt: -0.06, head: [-0.1, 0.0, 0.05], look: [-0.35, -0.05], armL: { f: 0.2, o: 0.2, e: 0.5 } }, o.bface ?? { wide: 0.7, brow: 1.5, browIn: 0.7, gape: 0.45, round: 0.2, smile: -0.25, look: [-0.25, 0] })); HELMET.visible = true;
    if (o.broGrab !== false) { bro.reach('R', G.clone().add(V(0.16, 0.05, 0.02 + 0.03 * tug))); bro.reach('L', G.clone().add(V(0.2, -0.02, 0.06))); } }
  if (o.mit !== false) { if (o.hold !== false) mitHold(kid, 'L', V(0.85, 0.35, -0.4), { tug, s: 2.5, grip: 0.75 }); MIT.rim(o.rim ?? 0.75).face(o.mface ?? 0); }
  into(S, mabel); mabel.at(4.02, 0, -1.24, PI - 0.35).pose({ tail: 0.9, wag: Math.sin(t * 13) }); ST.A2.rustle(t, 0.6, 3.95, 0.7);
}
const f0cam = (t, n, k0 = 0) => { fov(40); shot(k0 + (1 - k0) * K(t, n), CAM0.clone().add(V(0, 0, 0.1)), CAM0, LOOK0); };
function L01a(t) { frame0(t); f0cam(t, 'L01a'); paint(S, cam); }
function L01b(t) { frame0(t, { kface: fx('wide', { look: [0.35, 0.05] }), bface: fx('strain', { look: [-0.5, -0.1] }) }); fov(40); shot(K(t, 'L01b'), V(4.7, 1.25, 2.95), V(4.7, 1.24, 2.8), V(4.7, 1.12, -0.2)); paint(S, cam); }
// ===================================================================================== line 2: the porch by day; the mitten pops onto the doormat; it takes her hand
const DOORZ = -6.5;          // the front of our house (houseOut at z -9.5, depth 6)
function porchKid(t, p = {}) { st([2.75, 0.6, -5.8], { fz: 2.5 }); put(kid, 2.75, -5.75, 0.0, Object.assign({ head: [0, -0.35, 0], look: [0, -0.6] }, p), 0.45); }
function L02a(t) { const u = U(t, 'L02a'), k = eout(seg(u, 0.25, 0.6)); porchKid(t, fx('gasp', { head: [0.05, -0.3, 0], look: [0.15, -0.7], armL: { f: 0.3, o: 0.35, e: 0.4 }, armR: { f: 0.3, o: 0.35, e: 0.4 } }));
  into(S, MIT); MIT.at(V(2.95, 0.5 + 0.2 * pulse(u, 0.25, 0.5), -5.3), V(0.3, 0.15, 1), V(0, 1, 0)).s(2.0 * k + 0.001).rim(1).grip(0.2);
  fov(40); shot(K(t, 'L02a'), V(2.9, 1.45, -2.85), V(2.9, 1.42, -3.0), V(2.82, 1.08, -5.6)); paint(S, cam); }
function L02b(t) { const u = U(t, 'L02b'), k = eout(seg(u, 0.05, 0.4)); porchKid(t, fx('wide', { head: [0.15, -0.15, 0], look: [0.45, -0.45], armR: { f: 0.3, o: 0.35, e: 0.4 } }));
  const hand = V(3.08, 1.02, -5.4); kid.reach('L', hand); mitHold(kid, 'L', V(0.7, -0.2, 0.7), { s: 2.0, grip: 0.2 + 0.6 * k, off: V(0.14 * (1 - k), -0.18 * (1 - k), 0.12 * (1 - k)) }); MIT.rim(1);
  fov(38); shot(K(t, 'L02b'), V(3.25, 1.5, -3.75), V(3.24, 1.49, -3.88), V(2.95, 1.22, -5.6)); paint(S, cam); }
// ===================================================================================== line 3: Miss Snip at the crossing; her eyes; the baby rope
function snipAt(t, p = {}, x = 13.55, z = 0.5, ry = -0.3) { put(snip, x, z, ry, Object.assign({ head: [0.25 * Math.sin(t * 1.4), 0.04, 0] }, p)); snip.root.updateMatrixWorld(true); return snip; }
function whistleIn(f, k = 1, up = 1) { f.root.updateMatrixWorld(true); const ry = f.root.rotation.y, side = V(-Math.cos(ry), 0, Math.sin(ry)), fwd = V(Math.sin(ry), 0, Math.cos(ry)); const m = f.mouthPos();
  const p = vlerp(m.clone().add(V(0, -0.42, 0)).add(fwd.clone().multiplyScalar(0.12)), m.clone().add(side.clone().multiplyScalar(0.2)).add(fwd.clone().multiplyScalar(0.12)).add(V(0, 0.02, 0)), up); f.reach('R', p.clone().add(V(0, -0.03, 0)));
  into(S, WHISTLE); WHISTLE.position.copy(p); WHISTLE.rotation.set(0, ry + PI / 2, 0.3); WHISTLE.scale.setScalar(1.8); WHISTLE.visible = k > 0.5; }
function L03a(t) { st([13.5, 0.8, 0.4]); snipAt(t, fx('stern', { look: [0.6 * Math.sin(t * 1.4), 0], armL: { f: 0.1, o: 0.15 } })); whistleIn(snip, 1, 0);
  fov(34); shot(K(t, 'L03a'), V(13.1, 1.5, 3.0), V(13.15, 1.5, 2.6), V(13.45, 1.32, 0.4)); paint(S, cam); }
function L03b(t) { st([13.5, 0.8, 0.4]); snipAt(t, fx('stern', { squint: 0.8, look: [-0.2, 0], head: [-0.1, 0.05, 0], armL: { f: 1.3, o: 0.25, e: 0.6 } }), 13.55, 0.5, -0.25); whistleIn(snip, 1, 0);
  fov(34); shot(K(t, 'L03b'), V(13.25, 1.55, 1.8), V(13.27, 1.55, 1.65), V(13.5, 1.47, 0.4)); paint(S, cam); }
function L03c(t) { st([18.8, 0.6, 0.4]); const xs = [17.3, 17.85, 18.4, 18.95]; const rp = [];
  tots.forEach((f, i) => { put(f, xs[i], 0.45, 0.15 * Math.sin(i * 2.1), Object.assign({ head: [0.1 * Math.sin(t * 2 + i), 0.05, 0] }, walkLegs(t * 6 + i, 0.12), i % 2 ? fx('beam') : fx('grin'))); f.reach('L', V(xs[i] + 0.16, 0.62, 0.62)); rp.push(V(xs[i] + 0.16, 0.6 + 0.01 * Math.sin(t * 6 + i), 0.64)); });
  put(bigKid, 19.6, 0.5, -0.15, fx('glum', { look: [-0.3, -0.2], head: [-0.1, -0.1, 0.05] })); bigKid.reach('R', V(19.4, 0.62, 0.66)); rp.push(V(19.4, 0.6, 0.67), V(19.55, 0.55, 0.7));
  into(S, ROPE); ROPE.set([V(17.0, 0.6, 0.62), ...rp]); fov(40); shot(K(t, 'L03c'), V(19.12, 1.3, 4.75), V(19.14, 1.28, 4.5), V(19.02, 0.8, 0.5)); paint(S, cam); }

// ===================================================================================== line 4: the kitchen by day, the freezer, the ice tray
function L04a(t) { const u = U(t, 'L04a'); ktDay({ fridge: ease(seg(u, 0, 0.35)), cold: 0.6 }); into(KT, mom); mom.legs(true).at(-1.2, 0, -0.5, 0.55).pose(fx('smug', { lean: 0.05, head: [-0.25, 0.05, 0], look: [-0.55, 0.1] }));
  const p = vlerp(V(-1.5, 1.35, -0.45), V(-1.86, 1.5, -0.72), ease(seg(u, 0.2, 0.85))); mom.reach('R', p); into(KT, MIT); MIT.at(p.clone().add(V(-0.06, 0.03, 0.02)), V(-1, 0.35, 0.15), V(0, 0.4, 1)).s(2.0).rim(0.5).grip(0.15);
  fov(40); shot(K(t, 'L04a'), V(-0.45, 1.55, 1.75), V(-0.5, 1.55, 1.6), V(-1.55, 1.35, -0.65)); paint(KT.scene, cam); }
function L04b(t) { const u = U(t, 'L04b'); ktDay({ fridge: 1, cold: 0.5 }); into(KT, mom); mom.legs(true).at(-1.25, 0, -0.3, 0.55).pose(fx('worry', { lean: -0.05, head: [0.05, 0.05, 0.05], look: [0.35, -0.15], brow: 1.6 }));
  const hp = V(-0.98, 1.2, -0.08); mom.reach('R', hp); into(KT, TRAY); TRAY.position.copy(hp).add(V(0.13, 0.02, 0.02)); TRAY.rotation.set(0.1, 0.3, 0.05 * Math.sin(u * 9));
  into(KT, MIT); MIT.at(hp.clone().add(V(0.32, -0.05 - 0.02 * Math.sin(u * 9), 0.05)), V(-1, 0.25, 0.05), V(0, 0.4, 1)).s(1.8).rim(0.5).grip(0.9); MIT.body.rotation.z = 0.2 * Math.sin(u * 11);
  fov(40); shot(K(t, 'L04b'), V(-0.35, 1.55, 1.75), V(-0.38, 1.54, 1.62), V(-1.0, 1.32, -0.2)); paint(KT.scene, cam); }
// ===================================================================================== line 5: the mitten on the brother's nose; the sister draws it a face
function L05a(t) { const u = U(t, 'L05a'); ktDay({}); into(KT, bro); HELMET.visible = true; bro.legs(true).at(0.6, 0, 0.6, -0.15).pose(fx('gasp', { wide: 1, lean: -0.1 - 0.05 * Math.sin(u * 12), head: [0.12 * Math.sin(u * 10), 0.1, 0.06 * Math.sin(u * 8)], look: [0, -0.4], armL: { f: 1.6, o: 0.5, e: 1.2 }, armR: { f: 1.6, o: 0.5, e: 1.2 } }));
  bro.root.updateMatrixWorld(true); const m = bro.mouthPos(), hs = bro.headSize, fwd = V(Math.sin(-0.15), 0, Math.cos(-0.15)); into(KT, MIT);
  MIT.at(m.clone().add(V(0, hs.h * 0.17, 0)).add(fwd.clone().multiplyScalar(0.05)), V(0.02, -1, 0.15), fwd).s(1.25).rim(0.4).grip(0.95); MIT.body.rotation.y = 0.15 * Math.sin(u * 14);
  fov(40); shot(K(t, 'L05a'), V(0.5, 1.6, 2.2), V(0.5, 1.6, 2.05), V(0.6, 1.5, 0.6)); paint(KT.scene, cam); }
function L05b(t) { const u = U(t, 'L05b'), k = seg(u, 0.15, 1.1); ktDay({}); into(KT, sis); sis.legs(true).at(0.1, 0.3, -0.72, 0.05).pose(fx(k > 0.85 ? 'beam' : 'grin', { lean: 0.2, head: [0, -0.3, 0], look: [0, -0.75], tongue: k < 0.8 ? 0.6 : 0 }));
  const tp = V(0.12, TABLE_Y + 0.03, -0.3); into(KT, MIT); MIT.at(tp, V(0, 0, 1), V(0, 1, 0)).s(2.1).rim(0.4).grip(0).face(ease(k)); MIT.fingers.rotation.x = 0.25 * pulse(u, 1.05, 0.35);
  const cp = tp.clone().add(V(0.06 + 0.05 * Math.sin(u * 14), 0.07, 0.03 + 0.03 * Math.cos(u * 11))); sis.reach('R', cp.clone().add(V(0, 0.05, 0))); into(KT, CRAYON); CRAYON.position.copy(cp); CRAYON.rotation.set(-0.5, 0, 0.4);
  fov(38); shot(K(t, 'L05b'), V(0.16, 1.62, 1.2), V(0.15, 1.6, 1.08), V(0.12, 1.0, -0.45)); paint(KT.scene, cam); }
// ===================================================================================== line 6: the mitten drags her backwards toward the hedge; the hedge sniffles
function L06a(t) { const u = U(t, 'L06a'); st([4.5, 0.8, -0.4]); const slide = 0.18 * ease(seg(u, 0, 1.8));
  put(kid, 4.6, 0.05 - slide, 0.3, Object.assign(fx('strain', { look: [-0.4, 0.1], head: [0.1, 0.05, 0.08] }), { lean: 0.2, tilt: -0.12, armL: { f: 0.5, o: 0.5, e: 0.8 }, legL: { f: 0.45, k: 0.1 }, legR: { f: -0.2, k: 0.2 } }));
  const G = V(4.05, 0.92, -0.45 - slide + 0.04 * Math.sin(u * 9)); kid.reach('R', G); mitHold(kid, 'R', V(-0.75, 0.25, -0.6), { s: 2.0, grip: 0.85, tug: 0.5 + 0.5 * Math.sin(u * 9) }); MIT.rim(0.5).face(1);
  ST.A2.rustle(t, 0.4, 3.9, 0.8); fov(40); shot(K(t, 'L06a'), V(5.25, 1.2, 2.75), V(5.2, 1.18, 2.6), V(4.35, 0.95, -0.5)); paint(S, cam); }
function L06b(t) { const u = U(t, 'L06b'); st([3.9, 0.8, -0.8]); put(kid, 4.32, -0.35, -0.05, fx('listen', { look: [-0.85, 0], head: [-0.3, 0, 0], armL: { f: 0.1, o: 0.2 } }));
  const G = V(3.98, 0.9, -0.6); kid.reach('R', G); mitHold(kid, 'R', V(-0.8, 0.2, -0.5), { s: 1.9, grip: 0.85 }); MIT.rim(0.4).face(1);
  const sn = seg(t, E(6, 'sniffled') - 0.35, E(6, 'sniffled') + 0.2); ST.A2.rustle(t, 0.25 + 1.1 * Math.sin(PI * sn), 3.7, 0.7); ST.A2.fall(u, 3.7, 1);
  fov(38); shot(K(t, 'L06b'), V(4.18, 1.22, 1.75), V(4.17, 1.2, 1.6), V(4.13, 1.0, -0.8)); paint(S, cam); }
// ===================================================================================== line 7: Mabel wags at the hedge; Dad at the gate with his mug: "shopping"
function L07a(t) { st([3.8, 0.5, -0.4]); into(S, mabel); mabel.at(3.95, 0, -0.45, 0.2).pose({ sit: 1, head: [-0.3, -0.05], tail: 0.5, wag: Math.sin(t * 14), tongue: 1, earUp: 0.4, wide: 0.3 }); ST.A2.rustle(t, 0.3, 3.75, 0.5);
  fov(38); shot(K(t, 'L07a'), V(4.15, 0.78, 1.25), V(4.12, 0.76, 1.1), V(3.92, 0.45, -0.55)); paint(S, cam); }
function L07b(t) { const u = U(t, 'L07b'); st([2.75, 1.0, -1.3]); put(dad, 2.75, -1.3, 0.1, fx('shifty', { shrug: 1.5 * pulse(u, 0.6, 0.6), head: [0.15, 0.05, 0.08 * pulse(u, 0.6, 0.6)], look: [0.8, 0.1], armL: { f: 0.4, o: 0.3 + 0.3 * pulse(u, 0.6, 0.6), e: 1.4 } }));
  const hp = face(dad, -0.36).add(V(-0.12, 0, 0.22)); dad.reach('R', hp); into(S, MUG); MUG.position.copy(hp).add(V(0, -0.02, 0.02));
  fov(38); shot(K(t, 'L07b'), V(2.6, 1.72, 1.15), V(2.62, 1.7, 1.0), V(2.75, 1.52, -1.3)); paint(S, cam); }

// ===================================================================================== line 8: the crossing, Monday. She arrives with the mitten at her hand; Miss Snip raises her whistle: "Alone?"
function L08a(t) { const u = U(t, 'L08a'); st([12.3, 0.8, 0.3]); const x = 11.5 + 0.55 * ease(seg(u, 0, 0.9));
  put(kid, x, 0.3, PI / 2 - 0.45, Object.assign(fx('worry', { look: [0.2, 0.1] }), u < 0.9 ? walkLegs(u * 8, 0.35) : {})); kid.reach('R', V(x - 0.18, 0.85, 0.62)); mitHold(kid, 'R', V(-1, 0.25, 0.3), { s: 1.9, grip: 0.85, tug: 0.5 + 0.5 * Math.sin(u * 8) }); MIT.rim(0.4).face(1);
  snipAt(t, fx('stern'), 13.75, 1.15, -PI / 2 - 0.2); whistleIn(snip, 1, ease(seg(u, 0.4, 0.9))); ST.B.rustle(t, 0.15, 11.6, 0.6);
  fov(38); shot(K(t, 'L08a'), V(14.0, 1.25, 1.95), V(13.9, 1.22, 1.8), V(11.9, 0.95, 0.25)); paint(S, cam); }
function L08b(t) { const u = U(t, 'L08b'); st([13.7, 0.8, 0.6]); snipAt(t, fx('stern', { brow: 1.2 * ease(seg(t, T(8, 'alone') - 0.1, T(8, 'alone') + 0.2)), browIn: -0.6, squint: 0.5, look: [0.1, -0.15], head: [0, -0.08, 0.06] }), 13.7, 0.55, -0.55);
  whistleIn(snip, 1, ease(seg(u, 0, 0.45)));
  fov(36); shot(K(t, 'L08b'), V(12.85, 1.5, 1.85), V(12.9, 1.5, 1.7), V(13.65, 1.42, 0.5)); paint(S, cam); }

// ===================================================================================== line 9: the mitten lets go and leaps; it dives into the corner hedge; Mom rises out of it; THE HOLD
function crossKid(t, p = {}, x = 12.2, z = 0.15, ry = -0.25) { put(kid, x, z, ry, p); return kid; }
function L09a(t) { const u = U(t, 'L09a'), k = ease(seg(u, 0.12, 0.85)); st([12.0, 0.9, -0.4]); crossKid(t, fx('gasp', { look: [-0.7, 0.3], head: [-0.2, 0.15, 0], armR: { f: 0.2, o: 0.2 } }));
  const hand = V(11.95, 0.95, 0.35); kid.reach('L', hand); const p0 = hand.clone(), p1 = V(11.45, 1.15, -1.15); const p = vlerp(p0, p1, k); p.y += 0.6 * Math.sin(PI * k);
  into(S, MIT); MIT.at(p, V(-0.5, 0.6 - 1.2 * k, -0.6), V(0, 0.3, 1)).s(1.6).rim(0.6).face(1).grip(0.3 * (1 - k)); MIT.body.rotation.z = 4 * k;
  fov(38); shot(K(t, 'L09a'), V(12.35, 1.25, 2.35), V(12.3, 1.25, 2.25), V(11.85, 1.0, -0.4)); paint(S, cam); }
function L09b(t) { const u = U(t, 'L09b'), k = ease(seg(u, 0, 0.25)); st([11.5, 0.9, -1.0]); crossKid(t, fx('wide', { look: [-0.8, 0], head: [-0.25, 0.05, 0] }), 12.25, 0.25, -0.2);
  into(S, MIT); MIT.at(vlerp(V(11.5, 1.35, -1.0), V(11.42, 0.95, -1.2), k), V(-0.1, -1, -0.2), V(0, 0, 1)).s(1.6 * (1 - 0.6 * k)).rim(0.6).face(1); MIT.g.visible = u < 0.3;
  const r = seg(u, 0.05, 0.9); ST.B.rustle(t, 1.6 * Math.sin(PI * r) + 0.2, 11.45, 1.0); ST.B.fall(u, 11.45, 1);
  fov(40); shot(K(t, 'L09b'), V(12.06, 1.3, 2.2), V(12.05, 1.28, 2.1), V(11.98, 1.0, -0.9)); paint(S, cam); }
function momUp(t, u, rise, p = {}) { leaves(true); put(mom, 11.42, -1.8, 0.2, Object.assign(fx('caught'), p), -0.62 * (1 - rise)); return mom; }
function L09c(t) { const u = U(t, 'L09c'), r = eout(seg(u, 0, 0.45)); st([11.5, 1.0, -1.2]); momUp(t, u, r, { head: [0.05, 0.1, -0.06], look: [0.35, -0.1], armR: { f: 0.3, o: 0.2 } });
  const hp = face(mom, -0.05).add(V(-0.28, 0.12, 0.15)); mom.reach('L', hp); mitHold(mom, 'L', V(0, 1, 0.2), { s: 1.6, grip: 0.9, back: V(0, 0, 1) }); MIT.rim(0.7).face(1);
  ST.B.rustle(t, 0.9 * (1 - r) + 0.15, 11.4, 1.0); fov(38); shot(K(t, 'L09c'), V(11.5, 1.55, 0.55), V(11.49, 1.54, 0.45), V(11.42, 1.42, -1.6)); paint(S, cam); }
// THE HOLD: Mom (waist up behind the corner hedge, leaves in her hair, the mitten holding her hand) and the narrator on the sidewalk, their eyes on each other
function holdTwo(t, mface, kface) { st([11.7, 1.0, -0.8]); momUp(t, 1, 1, mface); const hp = face(mom, -0.42).add(V(0.12, 0, 0.32)); mom.reach('L', hp); mitHold(mom, 'L', V(-0.2, -0.2, -1), { s: 1.55, grip: 0.9, back: V(0, 1, 0.3) }); MIT.rim(0.5).face(1);
  crossKid(t, kface, 12.05, -0.42, -0.4); }
function L09d(t) { holdTwo(t, fx('teary', { look: [0.55, -0.15], head: [0.18, -0.05, -0.05], armR: { f: 0.1, o: 0.15 } }), fx('wide', { gape: 0.15, look: [-0.6, 0.2], head: [-0.2, 0.1, 0.04], armL: { f: 0.1, o: 0.15 } }));
  fov(36); shot(K(t, 'L09d'), V(11.76, 1.5, 2.15), V(11.76, 1.48, 1.9), V(11.73, 1.33, -1.0)); paint(S, cam); }

// ===================================================================================== line 10: a morning before. Mom's eyes over our hedge behind the narrator; Mom behind the corner hedge with a twig in her bun
function L10a(t) { const u = U(t, 'L10a'); st([4.5, 0.8, -0.5]); const x = 4.55 + 0.35 * u; put(kid, x, 0.05, PI / 2 - 0.6, Object.assign(fx('calm', { look: [0.4, 0.1] }), walkLegs(u * 7, 0.35)));
  leaves(true); put(mom, 3.65 + 0.25 * u, -1.9, 0.75, fx('soft', { look: [0.7, -0.1], head: [0.25, -0.05, 0], brow: 0.8 }), -0.36); ST.A2.rustle(t, 0.3, 3.8, 0.8);
  fov(40); shot(K(t, 'L10a'), V(6.55, 1.3, 1.85), V(6.45, 1.28, 1.7), V(4.35, 1.0, -0.8)); paint(S, cam); }
function L10b(t) { const u = U(t, 'L10b'); st([10.3, 0.8, -1.2]); leaves(true); put(mom, 10.3, -1.9, 0.12, fx('caught', { look: [0.75, 0], head: [0.2 + 0.1 * Math.sin(u * 3), -0.05, 0], smile: 0.2 }), -0.24); ST.B.rustle(t, 0.35, 10.3, 0.6);
  fov(36); shot(K(t, 'L10b'), V(10.45, 1.3, 0.95), V(10.43, 1.29, 0.82), V(10.3, 1.22, -1.5)); paint(S, cam); }
// ===================================================================================== line 11: (sepia) Mom at eleven lets go of her mother's hand at our gate, a mitten drops and stays; now: Mom and the mitten; it reaches for both hands
function L11a(t) { const u = U(t, 'L11a'), k = ease(seg(u, 0.15, 0.9)); st([2.75, 0.8, -1.2]); hide(mabel);
  put(nana, 2.6, -2.15, 0.15, fx('soft', { look: [0.3, -0.3], head: [0.1, -0.15, 0] })); put(momKid, 2.75 + 0.15 * k, -1.35 + 0.55 * k, 0.1, Object.assign(fx('calm', { look: [0, 0] }), walkLegs(u * 7, 0.3 * k)));
  const ph = V(2.72 + 0.12 * k, 0.78, -1.85 + 0.45 * k); nana.reach('L', ph.clone().add(V(-0.04, 0.02, -0.06 * k))); if (k < 0.5) momKid.reach('R', ph.clone().add(V(0.03, 0, 0.04)));
  into(S, MIT); const fall = ease(seg(u, 0.55, 1.2)); MIT.at(vlerp(ph.clone().add(V(0.03, -0.05, 0.05)), V(2.8, 0.03, -1.05), fall), vlerp(V(0, -1, 0), V(1, 0, 0.3), fall), V(0, 0.3, 1)).s(1.5).grip(0.4 * (1 - fall)).rim(0.25 * fall);
  inHand(momKid, 'L', MIT2.g, V(0, -1, 0)); MIT2.s(1.5).grip(0.5);
  fov(42); shot(K(t, 'L11a'), V(3.05, 1.5, 2.45), V(3.02, 1.48, 2.3), V(2.72, 1.12, -1.6)); paint(S, cam, 1, SEPIA); memoryFrame(t); }
function momStand(t, p, x = 11.75, z = -0.5, ry = 0.35) { leaves(true); return put(mom, x, z, ry, p); }
function L11b(t) { st([11.8, 1.1, -0.4]); momStand(t, fx('teary', { look: [0.2, -0.45], head: [0.1, -0.2, 0.05], armR: { f: 0.1, o: 0.15 } })); const hp = face(mom, -0.36).add(V(0.15, 0, 0.32)); mom.reach('L', hp);
  mitHold(mom, 'L', V(0.3, 0.5, 0.4), { s: 1.5, grip: 0.85, back: V(0, 0.3, 1) }); MIT.rim(0.6).face(1);
  fov(38); shot(K(t, 'L11b'), V(11.9, 1.55, 0.9), V(11.88, 1.53, 0.78), V(11.8, 1.36, -0.5)); paint(S, cam); }
function twoHands(t, apart = 0) { momStand(t, fx('teary', { look: [0.55, -0.35], head: [0.3, -0.15, 0.12], tilt: 0.08 }), 11.62, -0.42, 0.5); put(kid, 12.18, -0.15, -0.5, fx('soft', { look: [-0.55, -0.1], head: [-0.25, 0.05, -0.1], tilt: -0.1 }));
  const J = V(11.92, 0.86, -0.02); mom.reach('L', J.clone().add(V(-0.05, 0.02, 0))); kid.reach('L', J.clone().add(V(0.05 + 0.22 * apart, -0.01 - 0.05 * apart, 0.02 + 0.08 * apart))); into(S, MIT);
  MIT.at(J.clone().add(V(-0.02 - 0.04 * apart, 0.01, 0.03)), V(1, 0.05, 0.1), V(0, 0.3, 1)).s(1.65).rim(0.55).face(1).grip(0.75 + 0.15 * (1 - apart)); return J; }
function L11c(t) { st([11.9, 0.9, -0.3]); twoHands(t, 0); fov(38); shot(K(t, 'L11c'), V(12.0, 1.35, 1.25), V(11.98, 1.32, 1.1), V(11.92, 1.02, -0.2)); paint(S, cam); }

// ===================================================================================== line 12: the next hedge: Miss Snip's own mother pops up and waves; Miss Snip lowers her whistle and waves the narrator on
function L12a(t) { const u = U(t, 'L12a'), r = eout(seg(u, 0.05, 0.5)); st([17.4, 1.0, -1.2]); put(gran, 17.45, -1.85, -0.15, fx('beam', { look: [-0.4, 0], head: [-0.15, 0.05, 0.1 * Math.sin(u * 6)], armL: { f: 2.6, o: 0.4 + 0.25 * Math.sin(u * 11), e: 0.6 } }), -0.5 * (1 - r));
  ST.C.rustle(t, 1.2 * (1 - r) + 0.2, 17.45, 1.0); fov(36); shot(K(t, 'L12a'), V(17.25, 1.3, 1.35), V(17.27, 1.28, 1.2), V(17.45, 1.12, -1.6)); paint(S, cam); }
function L12b(t) { const u = U(t, 'L12b'), k = ease(seg(u, 0, 0.5)); st([13.7, 0.8, 0.6]); snipAt(t, fx('blush', { look: [-0.4, -0.05], head: [-0.15, -0.05, 0.08] }), 13.7, 0.55, -0.45);
  whistleIn(snip, 1, 1 - k);snip.pose;
  fov(36); shot(K(t, 'L12b'), V(13.05, 1.5, 1.9), V(13.08, 1.5, 1.78), V(13.62, 1.38, 0.5)); paint(S, cam); }

// ===================================================================================== line 13 (THE SHARE MOMENT): Mom and the narrator close, the mitten round both their hands; then their hands part, the mitten stays with Mom
function L13a(t) { st([11.9, 0.9, -0.3]); twoHands(t, 0); fov(40); shot(K(t, 'L13a'), V(11.88, 1.45, 2.3), V(11.88, 1.43, 2.05), V(11.88, 1.2, -0.3)); paint(S, cam); }
function L13b(t) { const u = U(t, 'L13b'), a = ease(seg(u, 0.1, 1.2)); st([11.9, 0.9, -0.3]); twoHands(t, a); MIT.at(V(11.86, 0.87, 0.01), V(1, 0.05, 0.1), V(0, 0.3, 1)).grip(0.85);
  fov(38); shot(K(t, 'L13b'), V(12.05, 1.25, 1.05), V(12.04, 1.24, 0.95), V(11.95, 1.0, -0.2)); paint(S, cam); }

// ===================================================================================== line 14: the next morning: she leaves the gate alone, her brother waves; the hedge sniffles (Mom's eyes, her mittened hand, Mabel's tail); THE LAST PICTURE = frame 0
function L14a(t) { const u = U(t, 'L14a'); st([3.3, 0.8, -0.3]); put(kid, 3.1 + 0.45 * u, 0.0, PI / 2 - 0.6, Object.assign(fx('soft', { look: [0.3, 0.1], smile: 0.6 }), walkLegs(u * 8, 0.38)));
  put(bro, 2.75, -1.5, 0.35, fx('grin', { armR: { f: 2.5, o: 0.35 + 0.3 * Math.sin(u * 10), e: 0.5 }, look: [0.4, 0] })); HELMET.visible = true;
  fov(40); shot(K(t, 'L14a'), V(5.3, 1.2, 1.9), V(5.2, 1.18, 1.75), V(3.2, 0.95, -0.6)); paint(S, cam); }
function L14b(t) { const u = U(t, 'L14b'); st([4.0, 0.8, -1.0]); leaves(true); put(mom, 4.05, -1.85, 0.05, fx('teary', { look: [0.6, 0], head: [0.2, 0, 0] }), -0.32);
  const hp = face(mom, 0.3).add(V(0.35, 0.05, 0.25)); mom.reach('L', hp); mitHold(mom, 'L', V(0, 1, 0), { s: 1.8, grip: 0.4, back: V(0, 0, 1) }); MIT.rim(0.4).face(1).wave(t, 1);
  into(S, mabel); mabel.at(3.72, 0, -1.24, PI - 0.35).pose({ tail: 0.9, wag: Math.sin(t * 13) }); ST.A2.rustle(t, 0.5 + 0.6 * pulse(t, E(14, 'sniffles') - 0.45, 0.5), 4.0, 0.9);
  fov(38); shot(K(t, 'L14b'), V(4.25, 1.3, 0.85), V(4.23, 1.29, 0.72), V(4.05, 1.22, -1.3)); paint(S, cam); }
function L14c(t) { const u = U(t, 'L14c'), dur = 42.0 - C.L14c, a = ease(seg(u, 0, 0.55)), fly = ease(seg(u, 0.45, dur - 0.08));
  const G0 = V(4.67, 0.92, 0.05 - 0.07 * (0.5 + 0.5 * Math.sin(t * 7.5)));
  frame0(t, { kx: 3.98 + 0.38 * a, walk: 1 - a, kface: u < 0.5 ? fx('soft', { smile: 0.5 }) : fx('gasp'), bface: u < 0.9 ? fx('grin', { look: [-0.3, 0] }) : undefined, mit: false, broGrab: u > 0.9 });
  const p = vlerp(V(4.25, 0.8, -1.0), G0, fly); p.y += 0.1 * Math.sin(PI * fly); into(S, MIT); kid.reach('L', vlerp(V(4.55, 0.72, 0.05), G0.clone().add(V(-0.03, 0, 0)), ease(seg(u, 0.3, dur - 0.1))));
  if (fly < 0.98) { MIT.at(p, V(-0.2, -0.3 + 0.8 * fly, 1), V(0, 1, 0.2)).s(2.5).rim(0.75).face(1).grip(0.75 * fly); } else { mitHold(kid, 'L', V(0.85, 0.35, -0.4), { tug: 0.5 + 0.5 * Math.sin(t * 7.5), s: 2.5, grip: 0.75 }); MIT.rim(0.75).face(1); }
  ST.A2.rustle(t, 0.5, 4.1, 0.9); fov(40); shot(K(t, 'L14c'), CAM0.clone().add(V(0, 0, -0.08)), CAM0.clone().add(V(0, 0, 0.1)), LOOK0); paint(S, cam); }

export const SHOTS = { L01a, L01b, L02a, L02b, L03a, L03b, L03c, L04a, L04b, L05a, L05b, L06a, L06b, L07a, L07b, L08a, L08b, L09a, L09b, L09c, L09d, L10a, L10b, L11a, L11b, L11c, L12a, L12b, L13a, L13b, L14a, L14b, L14c };
