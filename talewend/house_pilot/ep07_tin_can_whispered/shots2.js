// The Tin Can That Whispered: shots of lines 15 to 27 (the ghost girl in the walls, the freezer and the peas, Dad's toe, Mr. Pocket at the gate,
// Saturday night: the stall, the narrator slips past, the dark hall, Crayon awake with the other can, moving day in sepia, the can lost under the stairs).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, momN, dad, dadN, pocket, mayor, mabel, CAN1, CAN2, STR, STR2, NET, FLASH, HELMET, glasses, tag, label, canIn, fill, fill2, PEAS,
  sitOn, inBed, walkLegs, face, orbit, fx, FX, inHand, KT, ktDay, FR, KB, kb, NIGHTL, HL, hl, hallString, MBED, EX, exDay, DS, ds, MBOX, STAIR, stepY, stepZ, BN } from './stage.js';
import { pocketAt, nightKid } from './shots1.js';
const sepia = (S, t) => { paint(S, cam, 1, SEPIA); memoryFrame(t); };
// ===================================================================================== line 15: the brother in his bike helmet, a ghost girl in the walls
function L15a(t) { const u = U(t, 'L15a'); kb(t, { warm: 0.1, room: 'kid', lamp: 0.2 }); into(KB, bro); HELMET.visible = true; inBed(bro, 0.75, -1.5, 0.1, fx('scared', { head: [0.1, -0.3, 0], look: [-0.6, 0.1], armL: { f: 0.9, o: 0.6, e: 0.5 }, armR: { f: 0.3, o: 0.2, e: 0.4 } }), 0.32);
  fov(42); shot(K(t, 'L15a'), V(0.85, 1.35, 0.2), V(0.85, 1.32, 0.05), V(0.75, 1.1, -1.5)); paint(KB.scene, cam); }
function L15b(t) { const u = U(t, 'L15b'); kb(t, { warm: 0.1, room: 'kid', lamp: 0.2 }); into(KB, bro); HELMET.visible = true; bro.at(-0.6, 0, -1.72, 0.35).pose(fx('scared', { tilt: -0.3, lean: 0.05, head: [-0.2, 0.0, -0.35], look: [0.3, 0.1], armL: { f: 1.3, o: 0.5, e: 1.3 }, armR: { f: 0.3, o: 0.2, e: 0.4 } }));
  bro.reach('L', V(-0.95, 1.4, -2.1)); fov(38); orbit(bro, 1.35 - 0.1 * K(t, 'L15b'), 0.3, 0.0, { ly: -0.1 }); paint(KB.scene, cam); }
// ===================================================================================== line 16: Mom puts the can in the freezer (seen from inside it); the peas tremble beside it
function L16a(t) { const u = U(t, 'L16a'), k = ease(seg(u, 0, 0.35)), c = after(t, C.L16a + 0.3, 0.4); ktDay({ fridge: k, cold: k, fill: [-1.0, 1.6, 0.4], fi: 10 }); into(KT, mom);
  mom.at(-1.2, 0, -0.75, -PI / 2 + 0.25).pose(fx('smug', { head: [0.1, 0.05, 0], look: [-0.2, -0.1], armR: { f: 1.4, o: 0.1, e: 0.4 }, armL: { f: 0.2, o: 0.1, e: 0.3 } }));
  const G = vlerp(V(-1.5, 1.12, -0.7), V(-1.62, 1.2, -0.74), c); mom.reach('R', G.clone().add(V(0.05, 0.05, 0))); KT.scene.add(CAN1.g); CAN1.at(G, V(0, 1, 0), 0.3).s(1.0).dusty(0.6).rim(0.5).shake(t, 0.6);
  fov(46); shot(K(t, 'L16a'), V(-2.28, 1.5, -0.95), V(-2.26, 1.5, -0.93), V(-1.25, 1.45, -0.7)); paint(KT.scene, cam); }
function L16b(t) { const u = U(t, 'L16b'); ktDay({ fridge: 1, cold: 1, fill: [-1.2, 1.6, 0.2], fi: 8 }); const th = FR.things; th.updateMatrixWorld(true); const pp = th.localToWorld(V(-0.1, 0, -0.12));
  KT.scene.add(CAN1.g); CAN1.at(pp, V(0, 1, 0), 0.3).s(1.15).dusty(0.6).rim(0.5).shake(t, 1); PEAS.position.x = -0.1 + 0.004 * Math.sin(t * 50); PEAS.rotation.z = 0.04 * Math.sin(t * 37);
  fov(40); shot(K(t, 'L16b'), V(-1.35, 1.55, -0.72), V(-1.4, 1.54, -0.74), V(-2.15, 1.38, -0.88)); paint(KT.scene, cam); return () => { PEAS.position.x = -0.1; PEAS.rotation.z = 0; }; }
// ===================================================================================== line 17: Dad ties the string to his toe; morning: Dad asleep on the hall floor outside Crayon's door
function L17a(t) { const u = U(t, 'L17a'); kb(t, { warm: 0.25, room: 'kid', lamp: 0.6 }); into(KB, dadN); sitOn(dadN, 1.35, -1.0, -0.3, fx('smug', { head: [0.1, 0.35, 0], look: [0.1, -0.6], legR: { f: 1.0, o: 0.1, k: 0.2 }, armR: { f: 1.0, o: 0.0, e: 1.0 }, armL: { f: 0.9, o: 0.0, e: 1.0 } }), 0.42);
  dadN.root.updateMatrixWorld(true); const toe = dadN.lR.foot.getWorldPosition(V(0, 0, 0)).add(V(0, 0.02, 0.08)); dadN.reach('R', toe.clone().add(V(0.05, 0.05, -0.05))); dadN.reach('L', toe.clone().add(V(-0.08, 0.05, -0.02)));
  into(KB, STR); STR.set([toe, V(toe.x - 0.1, 0.25, toe.z + 0.3), V(toe.x - 0.4, 0.01, toe.z + 0.6), V(-1.0, 0.01, 1.2), V(-2.2, 0.01, 1.75)], 0.007, 0.8);
  fov(42); orbit(dadN, 1.9, 0.35, -0.3, { ly: -0.42 }); paint(KB.scene, cam); }
function L17b(t) { const u = U(t, 'L17b'); hl(t, { sconce: 3.5, moon: 90, hemi: 2.8 }); const s = HL.scene; s.userData.hemi.color.set(0xD8C8B0); into(HL, fill); fill.position.set(0.2, 1.6, -0.6); fill.intensity = 9; fill.color.set(0xFFE8C8);
  into(HL, dadN); dadN.legs(true); dadN.at(0.25, 0.16, -0.7, 0).pose(fx('sleep', { gape: 0.4 + 0.1 * Math.sin(u * 4), head: [0, 0, 0.2], armL: { f: 0.3, o: 1.2, e: 0.3 }, armR: { f: 0.2, o: 0.6, e: 0.2 } })); dadN.root.rotation.x = -PI / 2; dadN.root.position.set(0.3, 0.17, -0.25);
  hallString(1); into(HL, MBED); const h = face(dadN); fov(44); shot(K(t, 'L17b'), V(h.x + 0.15, h.y + 1.25, h.z + 0.75), V(h.x + 0.12, h.y + 1.2, h.z + 0.68), h); paint(HL.scene, cam); }
// ===================================================================================== line 18: morning, Mr. Pocket at the gate with his net
function L18a(t) { exDay(); pocketAt(t, EX, 0.0, 9.0, PI, { armR: { f: 0.7, o: 0.3, e: 1.2 }, armL: { f: 0.2, o: 0.2, e: 0.4 }, head: [0, 0.05, 0] }); fov(40); shot(K(t, 'L18a'), V(0.3, 1.6, 5.6), V(0.25, 1.6, 6.0), V(0.0, 1.5, 9.0)); paint(EX.scene, cam); }
function L18b(t) { const u = U(t, 'L18b'); exDay(); pocketAt(t, EX, 0.0, 9.0, PI, fx('smug', { smile: 0.9, armR: { f: 0.7, o: 0.3, e: 1.2 }, armL: { f: 0.3, o: 0.2, e: 0.6 }, head: [0.05 * Math.sin(u * 3), 0.0, 0.05] })); fov(36); orbit(pocket, 1.25 - 0.1 * K(t, 'L18b'), 0.2, 0.0, { ly: -0.15 }); paint(EX.scene, cam); }
// ===================================================================================== line 19 and 20: "Lost property"; the family on the path, nobody knows
function family(t, S, o = {}) { const at = o.at ?? V(0, 0, 6.4), m = o.mood ?? 'worry';
  const P_ = [[mom, -0.75, 0.0, 0.25], [dad, 0.85, -0.2, -0.25], [kid, -0.25, 0.45, 0.1], [bro, 0.3, 0.35, -0.1], [sis, 0.0, 0.85, 0.0]]; for (const [f, x, z, ry] of P_) { into(S, f); f.at(at.x + x, 0, at.z + z, ry + (o.turn ?? 0)).pose(Object.assign({ armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 } }, typeof m === 'function' ? m(f) : FX[m])); }
  if (o.can !== false) { const hp = canIn(mom, 'R', CAN1, V(0, 1, 0.2)); CAN1.s(1.2).dusty(0.6).rim(0.4); } if (o.helmet) HELMET.visible = true; return at; }
function L19a(t) { exDay(); const at = family(t, EX, { mood: (f) => fx('worry', { look: [0, 0.3], head: [0, -0.1, 0] }) }); mom.pose({ armR: { f: 1.1, o: 0.1, e: 1.2 } }); canIn(mom, 'R', CAN1, V(0, 1, 0.2));
  pocketAt(t, EX, 0.25, 8.0, PI, { armR: { f: 0.7, o: 0.3, e: 1.2 }, armL: { f: 1.3, o: 0.3, e: 0.5 } }); fov(42); shot(K(t, 'L19a'), V(1.4, 1.9, 9.6), V(1.3, 1.85, 9.4), V(0.0, 1.0, 6.6)); paint(EX.scene, cam); }
function L19b(t) { const u = U(t, 'L19b'); exDay(); family(t, EX); pocketAt(t, EX, 0.25, 8.0, PI, fx('smug', { smile: 0.8, armR: { f: 0.7, o: 0.3, e: 1.2 }, armL: { f: 1.9, o: 0.3, e: 0.6 }, head: [0, 0.1, 0.05 * Math.sin(u * 5)] }));
  fov(36); orbit(pocket, 1.2, -0.25, 0.0, { ly: -0.12 }); paint(EX.scene, cam); }
function L20a(t) { const u = U(t, 'L20a'); exDay(); family(t, EX, { mood: (f) => fx('worry', { head: [f === mom ? -0.4 : f === dad ? 0.4 : 0.0, -0.05, 0], look: [f === mom ? -0.6 : f === dad ? 0.6 : 0.2, 0] }) });
  fov(46); shot(K(t, 'L20a'), V(0.1, 1.75, 10.4), V(0.1, 1.72, 10.2), V(0.05, 1.0, 6.7)); paint(EX.scene, cam); }
function L20b(t) { const u = U(t, 'L20b'), k = Math.sin(clamp(u / 0.5) * PI); exDay(); family(t, EX, { mood: (f) => fx('worry', { shrug: k, look: [0, 0.2], armL: { f: 0.3, o: 0.4 + 0.4 * k, e: 1.4 * k }, armR: { f: 0.3, o: 0.4 + 0.4 * k, e: 1.4 * k } }) });
  fov(44); shot(K(t, 'L20b'), V(0.1, 1.7, 9.9), V(0.1, 1.68, 9.75), V(0.05, 1.0, 6.7)); paint(EX.scene, cam); }
// ===================================================================================== line 21: Saturday night: Mr. Pocket at the front door with his flashlight; the beam finds the string
const DOORP = V(0.3, 0, 2.35);
function pocketIn(t, p = {}, o = {}) { const k = o.k ?? 1; pocketAt(t, DS, DOORP.x, DOORP.z, PI + (o.turn ?? 0), Object.assign({ armR: { f: 0.6, o: 0.25, e: 1.0 }, armL: { f: 1.1, o: 0.1, e: 0.6 } }, p), { dir: V(0.15, 1, -0.2), net: o.net });
  inHand(pocket, 'L', FLASH, o.beam ?? V(0, -0.35, -1)); FLASH.on(k, o.i ?? 70); return pocket; }
function L21a(t) { const u = U(t, 'L21a'), k = ease(seg(u, 0.0, 0.35)); ds(t, { night: true, open: k, lamp: 3, up: 9 }); pocketAt(t, DS, -0.22, 2.3, PI, fx('smug', { head: [0, -0.15, 0], look: [0, -0.3], armR: { f: 0.6, o: 0.25, e: 1.0 }, armL: { f: 1.1, o: 0.1, e: 0.6 } }), { dir: V(0.15, 1, -0.2) });
  inHand(pocket, 'L', FLASH, V(0, -0.3, -1)); FLASH.on(1, 70);
  into(DS, STR); STR.set([V(0.05, 0.01, 2.2), V(-0.1, 0.01, 1.3), V(0.1, 0.01, 0.4), V(0.0, stepY(0) + 0.01, stepZ(0)), V(-0.1, stepY(3) + 0.01, stepZ(3)), V(0.0, stepY(11) + 0.01, stepZ(11))], 0.008, 0.9);
  fov(44); shot(K(t, 'L21a'), V(-0.4, 1.45, 0.3), V(-0.38, 1.45, 0.45), V(-0.22, 1.5, 2.6)); paint(DS.scene, cam); }
function L21b(t) { const u = U(t, 'L21b'); ds(t, { night: true, open: 1, lamp: 2, up: 7 }); pocketIn(t, fx('grin', { head: [0, -0.35, 0], look: [0, -0.6] }), { beam: V(-0.05, -0.75, -1), i: 90 });
  into(DS, STR); STR.set([V(0.05, 0.01, 2.2), V(-0.1, 0.01, 1.3), V(0.1, 0.01, 0.4), V(0.0, stepY(0) + 0.01, stepZ(0)), V(-0.1, stepY(3) + 0.01, stepZ(3)), V(0.0, stepY(11) + 0.01, stepZ(11))], 0.008, 0.9);
  fov(42); shot(K(t, 'L21b'), V(0.6, 0.55, 0.6), V(0.55, 0.52, 0.75), V(-0.05, 0.05, 1.6)); paint(DS.scene, cam); }
// ===================================================================================== line 22: the stall: Dad's labels, Mom's peas, the brother's question, Mabel on his foot
function stall(t, o = {}) { ds(t, { night: true, open: 0, lamp: 7, up: 9, fi: 7 }); pocketIn(t, o.pface ?? fx('worry', { head: [0, -0.1, 0], look: [0, -0.2] }), { beam: V(0.2, -0.5, -1), k: 0.8, net: o.net });
  const who = [[dadN, 1.15, 1.45, 0], [momN, -0.15, 1.5, 0], [bro, 0.35, 1.15, 0.0]]; for (const [f, x, z, ry] of who) { into(DS, f); f.at(x, 0, z, ry + PI * 0 ).pose(fx('fake', { armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 } })); f.root.rotation.y = Math.atan2(DOORP.x - x, DOORP.z - z) + (o.turn?.[f.def.top] ?? 0); }
  HELMET.visible = true; }
function L22a(t) { const u = U(t, 'L22a'); stall(t, { net: false }); dadN.pose(fx('grin', { armR: { f: 1.5, o: 0.1, e: 0.2 }, armL: { f: 0.2, o: 0.1, e: 0.3 }, head: [0, 0.05, 0] })); glasses(dadN); const hp = dadN.handPos('R');
  const sheet = label('LABEL', 1.6); sheet.position.copy(hp).add(V(0, 0.08, 0.02)); sheet.lookAt(DOORP.x, 1.4, DOORP.z + 3); DS.scene.add(sheet);
  fov(46); orbit(dadN, 1.05, -0.2, -0.05, { ly: -0.12 }); paint(DS.scene, cam); return () => DS.scene.remove(sheet); }
function L22b(t) { const u = U(t, 'L22b'); ds(t, { night: true, open: 0, lamp: 7, up: 9, fi: 8 }); into(DS, momN); momN.at(-0.15, 0, 1.5, 0).pose(fx('fake', { armR: { f: 1.15, o: -0.15, e: 0.25 }, armL: { f: 0.2, o: 0.1, e: 0.3 }, head: [0, 0.05, 0] }));
  const hp = momN.handPos('R'); PEAS.parent?.remove(PEAS); DS.scene.add(PEAS); PEAS.position.copy(hp).add(V(0.02, -0.1, 0.08)); PEAS.rotation.set(0, 0.25, 0);
  fov(44); orbit(momN, 1.35, -0.1, -0.15, { off: V(-0.15, -0.3, 0) }); paint(DS.scene, cam); return () => { DS.scene.remove(PEAS); FR.things.add(PEAS); PEAS.position.set(-0.1, 0, 0.1); PEAS.rotation.set(0, PI / 2 - 0.2, 0); }; }
function L22c(t) { const u = U(t, 'L22c'); stall(t, { net: false }); bro.pose(fx('wide', { armR: { f: 2.6, o: 0.2, e: 0.2 }, armL: { f: 0.2, o: 0.1, e: 0.3 }, head: [0.05 * Math.sin(u * 6), 0.05, 0], gape: 0.5 }));
  fov(46); orbit(bro, 1.1, 0.2, 0.0, { ly: -0.1 }); paint(DS.scene, cam); }
function L22d(t) { const u = U(t, 'L22d'), k = after(t, C.L22d + 0.2, 0.3); ds(t, { night: true, open: 0, lamp: 7, up: 9, fi: 8 }); pocketIn(t, fx('scared', { head: [0, 0.3 * k, 0], look: [0, -0.8 * k], wide: 1, armL: { f: 1.6, o: 0.4, e: 0.4 } }), { beam: V(0.4, 0.2, -1), k: 0.8 });
  into(DS, mabel); const f = pocket.lL.foot.getWorldPosition(V(0, 0, 0)); mabel.at(f.x + 0.05, 0, f.z - 0.3, 0.35).pose({ sit: 1, head: [0.3, 0.2], earUp: 0.6, wide: 0.4, tail: 0.6, wag: 0.6 * Math.sin(u * 10), tongue: 0.5 });
  fov(52); shot(K(t, 'L22d'), V(0.85, 1.25, 0.45), V(0.84, 1.25, 0.55), V(0.3, 1.0, 2.35)); paint(DS.scene, cam); }
// ===================================================================================== line 23: nobody notices the narrator slip past and up the stairs
function L23a(t) { const u = U(t, 'L23a'); stall(t, { pface: fx('scared', { head: [0, 0.3, 0], look: [0, -0.7] }) }); into(DS, mabel); const f = pocket.lL.foot.getWorldPosition(V(0, 0, 0)); mabel.at(f.x + 0.05, 0, f.z - 0.32, 0.25).pose({ sit: 1, head: [0.3, 0.2], tail: 0.5 });
  const i = Math.min(4, Math.floor(u * 3.5)), ph = u * 3.5 - i; into(DS, kidN); kidN.at(-0.05, stepY(Math.max(0, i - 1)) * (1 - ph) + stepY(i) * ph, stepZ(i), PI).pose(Object.assign(fx('hush'), walkLegs(u * 9, 0.5), { lean: 0.25, armL: { f: 0.5, o: 0.1, e: 0.6 }, armR: { f: 0.5, o: 0.1, e: 0.6 } }));
  fov(50); shot(K(t, 'L23a'), V(1.55, 2.25, 2.75), V(1.5, 2.25, 2.65), V(-0.05, 1.05, -0.9)); paint(DS.scene, cam); }
function L23b(t) { const u = U(t, 'L23b'); ds(t, { night: true, open: 1, lamp: 4, up: 12 }); into(DS, kidN); const zT = DS.zTop; kidN.at(0.0, DS.topY, zT - 0.45, 0.25).pose(fx('hush', { look: [0.4, -0.5], head: [0.25, -0.2, 0], armR: { f: 1.6, o: 0.0, e: 2.0 }, armL: { f: 0.2, o: 0.1, e: 0.3 } }));
  kidN.reach('R', face(kidN).add(V(0.0, -0.08, 0.16))); fov(42); shot(K(t, 'L23b'), V(0.3, DS.topY + 1.25, zT + 0.75), V(0.28, DS.topY + 1.22, zT + 0.62), V(0.0, DS.topY + 1.0, zT - 0.45)); paint(DS.scene, cam); }
// ===================================================================================== line 24: the dark hall; past Mabel's empty bed between the doors; under Crayon's door
function L24a(t) { const u = U(t, 'L24a'); hl(t, { sconce: 1.6, moon: 140, lit: 0.8 }); hallString(1); into(HL, MBED); into(HL, kidN); const z = 0.55 - 0.35 * u; kidN.at(-0.25, 0, z, PI - 0.1).pose(Object.assign(fx('scared', { look: [0, -0.4], head: [0, -0.25, 0] }), walkLegs(u * 6, 0.35), { lean: 0.45, armR: { f: 1.0, o: 0.15, e: 0.3 }, armL: { f: 0.4, o: 0.2, e: 0.5 } }));
  fov(44); shot(K(t, 'L24a'), V(-0.15, 1.05, -0.85), V(-0.17, 1.02, -0.75), V(-0.25, 0.75, 0.4)); paint(HL.scene, cam); }
function L24b(t) { hl(t, { sconce: 1.6, moon: 140, lit: 0.8 }); hallString(1); into(HL, MBED); fov(42); shot(K(t, 'L24b'), V(0.5, 0.6, 0.9), V(0.45, 0.58, 0.75), V(-0.05, 0.05, -0.55)); paint(HL.scene, cam); }
function L24c(t) { hl(t, { sconce: 1.4, moon: 120, lit: 1.0 }); hallString(1); fov(42); shot(K(t, 'L24c'), V(-0.3, 0.35, -0.9), V(-0.28, 0.32, -1.0), V(0.82, 0.25, -1.75)); paint(HL.scene, cam); }
// ===================================================================================== line 25: Crayon's room: she is awake, holding the other can, whispering into it
export function crayonRoom(t, o = {}) { kb(t, { warm: 0.08, room: 'sis', lamp: 0, door: o.door ?? 0.9, hall: o.hall ?? 170, moon: 70 }); into(KB, sis); inBed(sis, 0.75, -1.55, 0.05, Object.assign({ head: [0.04 * Math.sin(t * 1.5), 0.15, 0], look: [0, 0.05], armR: { f: 1.0, o: 0.3, e: 1.6 }, armL: { f: 0.9, o: 0.1, e: 1.5 } }, o.face ?? fx('soft')), 0.32);
  const G = face(sis).add(o.canOff ?? V(0.02, -0.18, 0.16)); sis.reach('R', G.clone().add(V(0.04, -0.06, 0))); sis.reach('L', G.clone().add(V(-0.06, -0.05, 0))); KB.scene.add(CAN2.g); CAN2.at(G.clone().add(V(0, -0.08, 0)), V(0, 1, 0.9), 0).s(1.2).rim(o.rim ?? 0.25).dusty(0);
  const k = CAN2.knot(); into(KB, STR2); STR2.set(o.str ?? [k, V(k.x, 0.47, k.z + 0.25), V(0.4, 0.46, -0.8), V(0.25, 0.2, -0.3), V(0.1, 0.01, 0.2), V(-1.2, 0.01, 1.2), V(-2.2, 0.01, 1.6)], 0.0075, 0.8); return G; }
function L25a(t) { const u = U(t, 'L25a'), k = ease(seg(u, 0, 0.5)); crayonRoom(t, { door: lerp(0.05, 1.1, k), face: fx('wide', { look: [-0.6, 0.1], head: [-0.4, 0.1, 0] }) }); into(KB, kidN); kidN.at(-2.45, 0, 1.75, PI / 2 - 0.4).pose(fx('gasp', { look: [0.3, 0], armR: { f: 0.6, o: 0.1, e: 0.4 }, armL: { f: 0.2, o: 0.1, e: 0.3 } }));
  fov(44); shot(K(t, 'L25a'), V(0.55, 1.15, -0.65), V(0.5, 1.13, -0.55), V(-2.2, 1.0, 1.6)); paint(KB.scene, cam); }
function L25b(t) { crayonRoom(t, { face: fx('soft', { look: [0.1, 0.1] }) }); fov(42); shot(K(t, 'L25b'), V(0.78, 1.05, -0.35), V(0.78, 1.04, -0.45), V(0.76, 0.9, -1.5)); paint(KB.scene, cam); }
function L25c(t) { const u = U(t, 'L25c'); crayonRoom(t, { face: fx('whisper', { gape: 0.2 + 0.15 * Math.abs(Math.sin(u * 11)), lid: 0.35, look: [0, -0.3] }), canOff: V(0.0, -0.1, 0.2), rim: 0.5 }); CAN2.shake(t, 0.5); fov(36); orbit(sis, 0.95, 0.15, 0.0, { ly: -0.05 }); paint(KB.scene, cam); }
// ===================================================================================== line 26: the narrator remembers; moving day (sepia): Crayon holds out the phone she made, two soup cans and a string; her drawings on it
function L26a(t) { crayonRoom(t, { face: fx('soft', { look: [-0.6, 0.1], head: [-0.4, 0.1, 0] }) }); into(KB, kidN); kidN.at(-1.85, 0, 1.45, PI / 2 - 0.7).pose(fx('sad', { wide: 0.6, look: [0.2, 0.1], head: [0.2, 0.1, 0], armR: { f: 0.3, o: 0.1, e: 0.4 }, armL: { f: 0.2, o: 0.1, e: 0.3 } }));
  fov(38); orbit(kidN, 1.15 - 0.1 * K(t, 'L26a'), 0.25, 0.0, { ly: -0.05 }); paint(KB.scene, cam); }
function moving(t, o = {}) { ds(t, { boxes: true, sun: 300, hemi: 2.8, fi: 9 }); into(DS, sis); sis.at(0.25, 0, 1.75, PI + 0.35).pose(Object.assign({ armR: { f: 1.3, o: 0.2, e: 0.5 }, armL: { f: 1.3, o: -0.2, e: 0.5 } }, o.sface ?? fx('beam', { look: [0.3, 0.2] })));
  into(DS, kid); kid.at(-0.25, 0, 1.05, o.kry ?? 0.35).pose(Object.assign({ armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 } }, o.kface ?? fx('calm', { look: [0.2, 0.1] })));
  const a = sis.handPos('R').add(V(0, 0.02, 0.0)), b = sis.handPos('L').add(V(0, 0.02, 0.0)); DS.scene.add(CAN1.g, CAN2.g); CAN1.at(o.c1 ?? a, V(0, 1, 0), 0.6).s(1.2).dusty(0).rim(0); CAN2.at(b, V(0, 1, 0), 2.0).s(1.2).dusty(0).rim(0);
  into(DS, STR); STR.sag(CAN1.knot(), CAN2.knot(), 0.25, 0.01, 0.0055, 0.2); }
function L26c(t) { const u = U(t, 'L26c'); moving(t); fov(44); orbit(sis, 1.6 - 0.1 * K(t, 'L26c'), -0.35, 0.15, { ly: -0.35 }); sepia(DS.scene, t); }
function L26d(t) { const u = U(t, 'L26d'); moving(t, { sface: fx('beam', { look: [0.3, -0.3], head: [0.2, -0.25, 0] }) }); CAN1.body.rotation.y = 0.4 * u; fov(30); const p = CAN1.g.position; shot(K(t, 'L26d'), V(p.x - 0.25, p.y + 0.2, p.z - 0.65), V(p.x - 0.22, p.y + 0.18, p.z - 0.55), V(p.x + 0.02, p.y + 0.05, p.z)); sepia(DS.scene, t); }
// ===================================================================================== line 27 (sepia): "too old"; the can rolls off a box and under the stairs (the house keeps it)
function L27a(t) { const u = U(t, 'L27a'), k = after(t, C.L27a + 0.02, 0.3); moving(t, { kry: lerp(0.35, PI - 0.25, k), kface: fx('smug', { lid: 0.5, look: [0.4, 0.2], head: [0, 0.15, 0], armL: { f: 0.9, o: 0.3, e: 1.6 }, armR: { f: 0.9, o: 0.3, e: 1.6 } }), sface: fx(k > 0.5 ? 'sad' : 'beam', { look: [0.3, 0.2] }) });
  fov(44); shot(K(t, 'L27a'), V(-0.3, 1.3, -0.05), V(-0.3, 1.3, 0.05), V(0.0, 1.0, 1.45)); sepia(DS.scene, t); }
function L27b(t) { const u = U(t, 'L27b'); ds(t, { boxes: true, sun: 300, hemi: 2.8, fi: 9 }); const b = MBOX[2]; const top = V(b.position.x, 0.44, b.position.z); const q = clamp(u / 1.2);
  const p = q < 0.25 ? top.clone() : V(top.x + 0.15 * (q - 0.25) / 0.75, Math.max(0.065, 0.44 - 2.2 * ((q - 0.25) * 1.4) ** 2), top.z - 1.4 * (q - 0.25)); DS.scene.add(CAN1.g); CAN1.at(p, q < 0.25 ? V(0, 1, 0) : V(1, 0.2, 0), 0).s(1.6).dusty(0).rim(0); CAN1.body.rotation.y = q * 12;
  fov(46); shot(K(t, 'L27b'), V(0.45, 0.6, 1.25), V(0.42, 0.58, 1.15), V(-0.6, 0.25, -0.1)); sepia(DS.scene, t); }
export const S2 = { L15a, L15b, L16a, L16b, L17a, L17b, L18a, L18b, L19a, L19b, L20a, L20b, L21a, L21b, L22a, L22b, L22c, L22d, L23a, L23b, L24a, L24b, L24c, L25a, L25b, L25c, L26a, L26c, L26d, L27a, L27b };
