// The Music Box Nobody Wound: shots of lines 20 to 28 (Mr. Hush can't fine what he can't hear; Mom in the doorway; the memory of the
// grandmother and little Mom; the hold; the crib; Dad's house; the shelf; one minute to midnight; the loop back to frame 0).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, chip, SEPIA, memoryFrame, DUR,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, hush, grandma, littleMom, youngMom, mb, mbGold, fill, fill2, boxAt, horn, nb, pen, setPage, pageNear, baby,
  sitOn, inBed, face, orbit, wearHelmet, KT, kt, OUT, DOORWAY, hushAtWindow, hushNotes, KB, kb, shelfKB, EX, exNight, exDay, ST, AP, FR } from './stage.js';
import { drumT, hide1, table0, lid0, hornUp, hushUnderWindow, BOX0 } from './shots1.js';
import { friday, noteInsert } from './shots2.js';
import { faceDir } from './stage.js';

// ===================================================================================== line 20: he shakes his horn, taps it; his pencil never reaches the last line; his sour face
function L20a(t) { const u = U(t, 'L20a'), sk = Math.sin(u * 34) * after(t, EV.hornShake[0], 0.1) * (1 - after(t, EV.hornShake[1], 0.2));
  friday(t, { open: 0, hush: { ry: 0.35, press: 0.2, bellX: -0.1 + 0.05 * sk, bellY: 1.5 + 0.03 * sk, smile: -0.55, browIn: -0.9, brow: 0.4, lid: 0.35 } }); mb.rim(0.25);
  fov(30); shot(K(t, 'L20a'), V(0.0, 1.38, -0.9), V(0.02, 1.4, -1.05), V(0.25, 1.5, -3.0)); paint(KT.scene, cam); }
function L20b(t) { const tap = pulse(t, EV.hornTap[0], 0.18) + pulse(t, EV.hornTap[1], 0.18); friday(t, { open: 0, hush: { ry: 0.35, press: 0.2, smile: -0.5, browIn: -0.9, brow: 0.6, lid: 0.3, head: 0.1 } }); mb.rim(0.25);
  const bell = horn.g.localToWorld(V(0, 0.33, 0)); hush.reach('L', bell.clone().add(V(0.05, 0.04 + 0.03 * tap, -0.06)), 0.3);
  fov(30); aim(cam, V(0.05, 1.45, -1.45), V(0.25, 1.5, -3.05)); paint(KT.scene, cam); }
function L20c(t) { noteInsert(t, K(t, 'L20c')); }
function L20d(t) { friday(t, { open: 0, hush: { ry: 0.3, press: 0.6, smile: -0.6, browIn: -0.4, brow: -0.3, lid: 0.55, nod: -0.05, head: 0.2 } }); mb.rim(0.25); fov(28); shot(K(t, 'L20d'), V(0.1, 1.48, -1.6), V(0.18, 1.5, -1.95), V(0.38, 1.52, -3.15)); paint(KT.scene, cam); }
// ===================================================================================== line 21: behind me, Mom was crying: that's my song
function inDoor(t, p = {}, o = {}) { kt('lamp', { lamp: 12, moon: 70, hemi: 1.2 }); into(KT, momN, fill); fill.position.set(1.3, 1.8, 1.1); fill.intensity = 2.4;
  momN.at(2.18, 0, 0.9, -PI / 2 + 0.25).pose(Object.assign({ lid: 0.1, brow: 0.9, browIn: 0.9, smile: -0.05, tear: 0.7, tearSide: 1, head: [0, 0.05, -0.08], look: [0.2, 0] }, p));
  momN.root.updateMatrixWorld(true); const hp = momN.headPos(), fw = V(Math.sin(momN.root.rotation.y), 0, Math.cos(momN.root.rotation.y)); if (o.chest !== false) momN.reach('R', hp.clone().add(V(0, -0.42, 0)).addScaledVector(fw, 0.14), -0.2); return hp; }
function L21a(t) { inDoor(t); fov(36); shot(K(t, 'L21a'), V(0.55, 1.5, 1.45), V(0.7, 1.5, 1.35), V(2.2, 1.35, 0.85)); paint(KT.scene, cam); }
function L21b(t) { const u = U(t, 'L21b'); inDoor(t, { open: 0.1 + 0.1 * Math.max(0, Math.sin(u * 8)), tear: 1, smile: 0.1 }); fov(26); orbit(momN, 0.95, -0.1, 0.0, { k: K(t, 'L21b') }); paint(KT.scene, cam); }
function L21c(t) { const k = ease(lin(t, 'L21c')); friday(t, { open: 0, kid: { head: [0.9 * k, 0.05], look: [0.8, 0], wide: 0.3 + 0.3 * k, brow: 0.8 + 0.6 * k, round: 0.4 * k, gape: 0.12 * k } }); mb.rim(0.25); OUT.g.visible = true;
  fov(30); const h = face(kidN); aim(cam, V(h.x + 0.85, h.y + 0.05, h.z + 0.75), h.clone().add(V(0, -0.03, 0))); paint(KT.scene, cam); }
// ===================================================================================== line 22: (sepia) her mother wound that box every night; little Mom sang the end back
function memoryRoom(t, o = {}) { kb(t, { lamp: 1, moon: 50, hall: 90, warm: true, hemi: 1.8 }); into(KB, littleMom, grandma, fill); fill.position.set(0.6, 1.7, 0.2); fill.intensity = 3.6;
  inBed(littleMom, 0.75, 0.6, -0.97, Object.assign({ sitUp: 0.45, lid: 0.45, smile: 0.45, brow: 0.3, look: [0.6, 0], head: [0.3, 0] }, o.lm ?? {}));
  sitOn(grandma, 1.58, -1.3, -PI / 2 - 0.35, Object.assign({ smile: 0.5, lid: 0.2, brow: 0.4, head: [0.15, -0.25], look: [0.3, -0.5], armL: { f: 0.9, o: 0.1, e: 1.2 }, armR: { f: 0.9, o: 0.1, e: 1.2 } }, o.gm ?? {}), 0.48);
  grandma.root.updateMatrixWorld(true); const fw = V(Math.sin(grandma.root.rotation.y), 0, Math.cos(grandma.root.rotation.y)), lap = grandma.root.position.clone().add(V(0, 0.48 + grandma.h * 0.045 + 0.06, 0)).addScaledVector(fw, 0.32);
  boxAt(KB, lap.x, lap.y, lap.z, grandma.root.rotation.y - 0.4, { open: 0.7, spin: t * 1.4, wind: o.wind ?? 0, rim: 0, gold: 0.4 }); mb.halo.material.opacity = 0;
  const key = mb.windG.getWorldPosition(V(0, 0, 0)); grandma.reach('R', key.clone().add(V(0.02, 0.0, 0.04)), -0.2); grandma.reach('L', lap.clone().addScaledVector(fw, -0.08).add(V(-0.06, 0.06, 0)), 0.2); return lap; }
const sepia = (t) => () => { ctx.save(); ctx.filter = SEPIA; ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); memoryFrame(t); };
function paintSepia(S, t) { paint(S, cam, 1, SEPIA); }
function L22a(t) { memoryRoom(t, { wind: t * 3 }); fov(44); shot(K(t, 'L22a'), V(-1.1, 1.55, 1.1), V(-1.0, 1.53, 1.0), V(1.0, 0.9, -1.1)); paintSepia(KB.scene, t); return () => memoryFrame(t); }
function L22b(t) { const lap = memoryRoom(t, { wind: t * 3, gm: { smile: 0.6, lid: 0.35 } }); fov(30); orbit(grandma, 1.3, -0.35, -0.12, { k: K(t, 'L22b'), off: V(0, -0.2, 0) }); paintSepia(KB.scene, t); return () => memoryFrame(t); }
function L22c(t) { const u = U(t, 'L22c'); memoryRoom(t, { lm: { lid: 0.55, smile: 0.5, open: 0.08 + 0.08 * Math.max(0, Math.sin(u * 7)), look: [-0.5, 0.1] } }); const h = face(littleMom), d = faceDir(littleMom), k = K(t, 'L22c'); fov(28); aim(cam, h.clone().addScaledVector(d, 0.86 - 0.14 * k).add(V(-0.12 + 0.08 * k, 0.02 * k, 0)), h.clone().add(V(0, -0.02, 0))); paintSepia(KB.scene, t); return () => memoryFrame(t); }
// ===================================================================================== line 23: Mom grew up in this house (the doorway; the window then and now); she knew the box; it hurt; the freezer; THE HOLD
function L23a(t) { inDoor(t, { lid: 0.0, wide: 0.15, tear: 1, brow: 1.0, smile: 0.0 }); fov(30); orbit(momN, 1.25, -0.15, 0.02, { k: K(t, 'L23a') }); paint(KT.scene, cam); }
const WINCAM = [V(0.6, 1.45, 0.75), V(2.2, 1.45, -0.45)];
function L23b(t) { memoryRoom(t, { lm: { lid: 0.9, smile: 0.4 } }); fov(38); shot(K(t, 'L23b'), WINCAM[0], WINCAM[0].clone().add(V(0.05, 0, -0.05)), WINCAM[1]); paintSepia(KB.scene, t); return () => memoryFrame(t); }
function L23c(t) { kb(t, { lamp: 0.5, moon: 70 }); fov(38); shot(K(t, 'L23c'), WINCAM[0].clone().add(V(0.05, 0, -0.05)), WINCAM[0].clone().add(V(0.1, 0, -0.1)), WINCAM[1]); paint(KB.scene, cam); }
function L23d(t) {          // the first night: Mom hears the box downstairs and knows it, a hand on her chest
  kt('night', { moon: 120, hemi: 1.7 }); into(KT, momN, fill2); fill2.position.set(0.8, 1.6, 0.9); fill2.intensity = 2.4; boxAt(KT, 0, 0.775, 0.0, 0, { open: 0.75, spin: t * 1.3, rim: 1, gold: 0.9 });
  momN.at(0.75, 0, 0.95, -2.3).pose({ wide: 0.3, brow: 1.2, browIn: 1.0, smile: -0.35, tear: 0.4, look: [0, -0.4], head: [0, -0.2] }); momN.root.updateMatrixWorld(true); momN.reach('R', momN.headPos().add(V(0, -0.42, 0)).addScaledVector(V(Math.sin(-2.3), 0, Math.cos(-2.3)), 0.14), -0.2);
  fov(34); orbit(momN, 1.3, -0.35, 0.05, { k: K(t, 'L23d'), off: V(0, -0.15, 0) }); paint(KT.scene, cam); }
function L23e(t) {          // (warm memory) that's why it went in the freezer: line 4 again
  kt('night', { fridge: 1, cold: 0.35, t, moon: 110 }); into(KT, momN, fill); const k = ease(seg(t, C.L23e + 0.1, C.L23e + 0.8));
  momN.at(-1.42, 0, -0.5, -PI / 2 + 0.2).pose({ lid: 0.3, browIn: 0.9, brow: 0.6, smile: -0.3, tear: 0.5, head: [0.15, 0.2], look: [0.2, 0.3], lean: 0.08 });
  const bp = vlerp(V(-1.72, 1.18, -0.42), FR.SLOT.clone().add(V(0.12, 0, 0.12)), k); boxAt(KT, bp.x, bp.y - 0.04, bp.z, -PI / 2 + 0.3, { rim: 1, gold: 0.6 }); momN.reach('R', bp.clone().add(V(0.06, 0.07, 0.04)));
  fill.position.set(-1.0, 1.9, 0.8); fill.intensity = 1.6; fov(40); shot(K(t, 'L23e'), V(-1.95, 1.62, 0.5), V(-1.93, 1.6, 0.4), V(-1.6, 1.38, -0.6)); paint(KT.scene, cam, 1, 'sepia(0.45) saturate(0.9) brightness(1.05)'); return () => memoryFrame(t); }
function L23f(t) { const u = U(t, 'L23f'); inDoor(t, { lid: 0.05, wide: 0.1, tear: 1, brow: 0.9, browIn: 0.8, smile: 0.1 + 0.2 * ease(clamp(u / 1.1)) }); fov(24); orbit(momN, 0.95, -0.12, 0.02, { k: ease(clamp(u / 1.2)) }); paint(KT.scene, cam); }
// ===================================================================================== line 24: she can't sing (a smile, a shrug); she sang me that ending (sepia: the crib, the baby's hand); I understand
function L24a(t) { const s = after(t, C.L24a + 0.35, 0.3); inDoor(t, { tear: 1, smile: 0.55, brow: 0.9, browIn: 0.6, lid: 0.15, shrug: s * 0.8, head: [0, 0.05, 0.12] }, { chest: false }); fov(28); orbit(momN, 1.1, -0.1 + 0.1 * K(t, 'L24a'), 0.0, { k: K(t, 'L24a') }); paint(KT.scene, cam); }
function crib(t, o = {}) { into(AP, youngMom, fill); fill.position.set(0.5, 1.7, 0.2); fill.intensity = 2.2; const u = t;
  youngMom.at(0.05, 0, -1.68, 0.05).pose(Object.assign({ lean: 0.5, lid: 0.55, smile: 0.5, brow: 0.4, open: 0.06 + 0.05 * Math.max(0, Math.sin(u * 6)), head: [0, -0.3], look: [0, -0.6] }, o.pose ?? {}));
  youngMom.root.updateMatrixWorld(true); baby.g.updateMatrixWorld(true); const hp = baby.hand.getWorldPosition(V(0, 0, 0)); youngMom.reach('R', hp.clone().add(V(-0.03, 0.035, -0.02)), 0.1); youngMom.reach('L', V(-0.3, 0.95, -1.5), 0.2); return hp; }
function L24b(t) { crib(t); fov(38); shot(K(t, 'L24b'), V(0.45, 1.35, 0.55), V(0.4, 1.32, 0.45), V(0.0, 0.95, -1.4)); paintSepia(AP.scene, t); return () => memoryFrame(t); }
function L24c(t) { const hp = crib(t); fill.intensity = 1.4; fov(30); orbit(youngMom, 1.0, 0.25, -0.12, { k: K(t, 'L24c'), off: V(0, -0.22, 0) }); paintSepia(AP.scene, t); return () => memoryFrame(t); }
function L24d(t) { friday(t, { open: 0, kid: { head: [0.9, 0.05], look: [0.8, 0.1], wide: 0.25, brow: 1.0, browIn: 0.5, smile: 0.25 + 0.2 * ease(lin(t, 'L24d')), lid: 0.05 } }); mb.rim(0.25);
  fov(28); const h = face(kidN), k = K(t, 'L24d'); aim(cam, V(h.x + 0.72 - 0.12 * k, h.y + 0.04, h.z + 0.58 - 0.1 * k), h.clone().add(V(0, -0.02, 0))); paint(KT.scene, cam); }
// ===================================================================================== line 25: and Dad still says he chose this house (daylight at the gate; Mom behind him smiling)
function gate(t) { exDay(); into(EX, dad, mom, fill); fill.intensity = 0; const u = U(t, 'L25a');
  dad.at(0.55, 0, 7.9, 0.15).pose({ smile: 0.8, joy: 0, brow: 0.9, lid: 0.1, head: [-0.2, 0.15], look: [-0.3, 0.2], armL: { f: 0.3, o: 0.2 }, armR: { f: 2.2, o: 0.5, e: 0.15, t: 0 } });
  dad.root.updateMatrixWorld(true); dad.reach('R', dad.headPos().add(V(-0.62, 0.1, -0.12)), 0);
  mom.at(-0.75, 0, 7.0, 0.35).pose({ smile: 0.55, lid: 0.3, brow: 0.5, head: [0.3, 0.05, 0.12], look: [0.7, 0], armL: { f: 0.2, o: 0.15 }, armR: { f: 0.2, o: 0.15 } }); }
function L25a(t) { gate(t); fov(40); shot(K(t, 'L25a'), V(1.6, 1.6, 11.6), V(1.4, 1.6, 11.2), V(-0.2, 1.9, 4.0)); paint(EX.scene, cam); }
function L25b(t) { gate(t); fov(32); shot(K(t, 'L25b'), V(1.0, 1.55, 10.4), V(0.9, 1.55, 10.1), V(-0.45, 1.5, 7.1)); paint(EX.scene, cam); }
// ===================================================================================== line 26: the box on her shelf in warm light; Mom and the narrator side by side, hand in hand
function shelfRoom(t) { kb(t, { lamp: 1, moon: 30, warm: true, hemi: 1.3 }); into(KB, fill); fill.position.set(-0.4, 1.9, -0.8); fill.intensity = 2.4; boxAt(KB, -0.72, 1.27, -2.1, 0.25, { open: 0.0, rim: 0.35, gold: 0.7 }); }
function L26a(t) { shelfRoom(t); fov(32); shot(K(t, 'L26a'), V(-0.45, 1.45, -1.2), V(-0.5, 1.42, -1.35), V(-0.75, 1.32, -2.1)); paint(KB.scene, cam); }
function L26b(t) { shelfRoom(t); into(KB, mom, kid); const u = U(t, 'L26b'), hum = Math.max(0, Math.sin(u * 6));
  mom.at(-0.55, 0, -1.45, 0.1).pose({ smile: 0.55, lid: 0.3, brow: 0.5, tear: 0.3, open: 0.05 + 0.05 * hum, head: [-0.3, -0.12], look: [-0.6, -0.4] }); kid.at(-1.05, 0, -1.4, 0.15).pose({ smile: 0.55, lid: 0.25, brow: 0.5, open: 0.05 + 0.05 * hum, head: [0.35, 0.18], look: [0.6, 0.5] });
  const hand = V(-0.8, 0.72, -1.25); mom.reach('R', hand.clone().add(V(0.02, 0, 0))); kid.reach('L', hand.clone().add(V(-0.02, 0, 0)));
  fov(36); shot(K(t, 'L26b'), V(-0.6, 1.3, 0.75), V(-0.62, 1.28, 0.6), V(-0.8, 1.15, -1.5)); paint(KB.scene, cam); }
// ===================================================================================== line 27: now Mom winds the box at one minute to midnight; the street lamp turns to its night glow; I still sing the end
function windTable(t, o = {}) { kt('lamp', { lamp: 12, moon: 70, hemi: 1.2 }); into(KT, momN, kidN, fill); fill.position.set(0.2, 1.8, 1.6); fill.intensity = 1.6; const w = Math.max(0, t - EV.wind[1]) * 4;
  boxAt(KT, 0, 0.775, 0.0, 0, { open: o.open ?? 0, wind: w, rim: 0.5, gold: 0.6 }); const key = mb.windG.getWorldPosition(V(0, 0, 0)).add(V(0.03, 0, 0));
  momN.at(0.42, 0, -0.62, -0.35).pose(Object.assign({ smile: 0.5, lid: 0.3, brow: 0.4, head: [0, -0.3], look: [-0.2, -0.6], tear: 0 }, o.mom ?? {})); momN.reach('R', key.clone().add(V(0.02, 0.01 * Math.sin(w * 2), 0.0)), 0.2);
  kidN.at(-0.32, 0, -0.68, 0.3).pose(Object.assign({ smile: 0.45, lid: 0.15, brow: 0.5, head: [0.2, -0.25], look: [0.3, -0.5] }, o.kid ?? {}));
  if (o.hands) { const hp = V(0.05, 0.86, -0.45); momN.reach('L', hp.clone().add(V(0.02, 0, 0))); kidN.reach('R', hp.clone().add(V(-0.02, 0, 0))); } }
function L27a(t) { windTable(t); fov(40); shot(K(t, 'L27a'), V(0.12, 1.42, 1.8), V(0.1, 1.4, 1.65), V(0.05, 1.1, -0.5)); paint(KT.scene, cam); }
function L27b(t) { const k = after(t, EV.lampOn, 0.25); ST.lampS.on(0.12 + 0.88 * k); fov(34); shot(K(t, 'L27b'), V(0.4, 1.95, 8.2), V(0.25, 2.0, 7.8), V(-1.45, 2.4, 5.2)); paint(ST.scene, cam); ST.lampS.on(1); }
function L27c(t) { const u = U(t, 'L27c'), hum = Math.max(0, Math.sin(u * 7)); windTable(t, { open: 0.6 * ease(clamp(u / 0.5)), hands: true, mom: { smile: 0.4, open: 0.05 + 0.06 * hum, lid: 0.45, head: [-0.2, -0.15], look: [-0.5, -0.3] }, kid: { smile: 0.3, open: 0.06 + 0.06 * hum, lid: 0.7, head: [0.25, -0.1] } });
  fov(36); shot(K(t, 'L27c'), V(0.06, 1.45, 1.7), V(0.05, 1.44, 1.58), V(0.05, 1.18, -0.55)); paint(KT.scene, cam); }
// ===================================================================================== line 28: Mr. Hush still listens under our window; he hears nothing; THE LAST PICTURE = frame 0 (the loop)
function L28a(t) { hushUnderWindow(t, { ry: -0.15 }); hush.pose({ lid: 0.5, squint: 0.5, browIn: -0.6, smile: -0.35, head: [-0.25, 0.15, -0.15], look: [-0.5, 0.5] }); hornUp({ tip: V(-2.2, 1.45, -2.32) });
  fov(42); shot(K(t, 'L28a'), V(1.4, 1.2, 4.0), V(1.2, 1.25, 3.6), V(-1.5, 1.8, -2.2)); paint(EX.scene, cam); }
function L28b(t) { const u = U(t, 'L28b'); hushUnderWindow(t, { ry: -0.15 }); hush.pose({ lid: 0.35, squint: 0.2, browIn: 0.6, brow: 0.8, smile: -0.3, head: [-0.25 + 0.15 * Math.sin(u * 3), 0.15, -0.25], look: [0.2, 0.2] }); hornUp({ tip: V(-2.2, 1.45, -2.32) });
  fov(30); orbit(hush, 1.15, 0.35, 0.0, { k: K(t, 'L28b'), off: V(-0.12, 0.0, 0) }); paint(EX.scene, cam); }
function L28c(t) { const u = t - DUR; table0(t, u, { open: lid0(0) * ease(seg(t, C.L28c + 0.25, DUR)), spin: u * 1.9 }); }
export const S3 = { L20a, L20b, L20c, L20d, L21a, L21b, L21c, L22a, L22b, L22c, L23a, L23b, L23c, L23d, L23e, L23f, L24a, L24b, L24c, L24d, L25a, L25b, L26a, L26b, L27a, L27b, L27c, L28a, L28b, L28c };
