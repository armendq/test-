import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, momN, dad, dadN, pocket, mayor, photog, pupils, mabel, CAN1, CAN2, STR, STR2, NET, FLASH, HELMET, glasses, tag, label, canIn, fill, fill2,
  sitOn, inBed, walkLegs, face, orbit, fx, FX, inHand, KT, ktDay, TABLE_Y, FR, PEAS, LABELS, JARS, KB, kb, BED, NIGHTL, HL, hl, hallString, MBED, EX, exNight, exDay, MOUND, KS, DS, ds, MBOX, STAIR, stepY, stepZ, BN, bn, SP } from './stage.js';
export const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));
// FRAME 0 (and the last picture): the narrator sitting up in her bed, her brother in his bike helmet on the edge of it, the can between their faces
export function frame0(t, o = {}) { kb(t, { warm: 1, room: 'kid', door: 0.5 });
  into(KB, kidN); inBed(kidN, 0.55, -1.5, 0.22, Object.assign({ head: [0.05 * Math.sin(t * 1.7), 0.16, 0.03], look: [0.25, 0.1], armL: { f: 0.3, o: 0.2, e: 0.4 } }, o.kface ?? fx('listen')), 0.32);
  const G = o.G ?? V(0.86, 1.1 + 0.01 * Math.sin(t * 2), -1.0); kidN.reach('R', G.clone().add(V(-0.05, -0.08, 0)));
  if (o.bro !== false) { into(KB, bro); HELMET.visible = true; sitOn(bro, 1.33, -1.48, -0.5, Object.assign({ lean: 0.22, head: [0.12, -0.25, 0.05], look: [-0.45, 0.05], armL: { f: 0.5, o: 0.1, e: 1.2 }, armR: { f: 0.2, o: 0.15, e: 0.3 } }, o.bface ?? fx('scared')), 0.42); }
  if (o.sis) { into(KB, sis); inBed(sis, 0.22, -1.45, 0.3, o.sface ?? fx('sleep', { head: [0.2, -0.3, 0.25] }), 0.32); }
  (KB.scene).add(CAN1.g); CAN1.at(G.clone().add(V(0, -0.11, 0)), V(0.1, 1, 0.2), 0.4).s(1.35).rim(o.rim ?? 0.8).dusty(o.dust ?? 0.6); if ((o.shake ?? 1) > 0) CAN1.shake(t, o.shake ?? 1); const k = CAN1.knot();
  into(KB, STR); STR.set(o.str ?? [k, V(k.x - 0.02, 0.5, k.z + 0.12), V(0.62, 0.47, -0.62), V(0.3, 0.465, -0.3), V(0.12, 0.3, -0.05), V(0.0, 0.01, 0.15), V(-1.0, 0.01, 0.9)], 0.0045, 0.5);
  if (o.mabel) { into(KB, mabel); mabel.at(...o.mabel).pose({ lie: 1, head: [0.15, 0.3], earUp: 0.6, wide: 0.5, tail: 0.2, wag: 0.3 * Math.sin(t * 6) }); }
}
export const CAM0 = V(0.92, 1.3, 1.0), LOOK0 = V(0.92, 1.06, -1.4);
// the narrator's room at night (blue, a low lamp): the narrator in bed, the can on her pillow
export function nightKid(t, o = {}) { kb(t, { warm: o.warm ?? 0.12, room: 'kid', lamp: o.lamp ?? 0.15, door: o.door ?? 0.26, hall: o.hall ?? 120 });
  into(KB, kidN); inBed(kidN, 0.62, -1.5, 0.15, Object.assign({ head: [0.05 * Math.sin(t * 1.3), 0.1, 0], look: [0.2, -0.2], armL: { f: 0.3, o: 0.2, e: 0.4 }, armR: { f: 0.3, o: 0.2, e: 0.4 } }, o.face ?? fx('listen')), 0.32);
  const P0 = o.can ?? V(0.98, 0.52, -1.78); KB.scene.add(CAN1.g); CAN1.at(P0, o.dir ?? V(0, 1, 0), 0.5).s(1.35).rim(o.rim ?? 0.8).dusty(0.6); if ((o.shake ?? 0) > 0) CAN1.shake(t, o.shake); else CAN1.still();
  const k = CAN1.knot(); into(KB, STR); STR.set(o.str ?? [k, V(k.x + 0.1, 0.49, k.z + 0.3), V(1.1, 0.47, -0.9), V(1.32, 0.3, -0.6), V(1.4, 0.01, -0.3), V(0.6, 0.01, 0.9), V(-1.4, 0.01, 1.6), V(-2.2, 0.01, 1.75)], o.r ?? 0.0075, 0.9); return k; }
function L01a(t) { frame0(t); fov(48); shot(K(t, 'L01a'), CAM0.clone().add(V(0, 0, 0.12)), CAM0, LOOK0); paint(KB.scene, cam); }
function L01b(t) { frame0(t, { kface: fx('hush', { look: [0.3, 0.1], head: [0, 0.2, 0.05] }), bface: fx('gasp', { look: [-0.5, -0.1] }) }); fov(50); shot(K(t, 'L01b'), V(0.88, 1.2, 0.45), V(0.88, 1.19, 0.33), V(0.88, 1.1, -1.3)); paint(KB.scene, cam); }
// Mr. Pocket in his barn, grinning, net up
export function pocketAt(t, S, x, z, ry, p = {}, o = {}) { into(S, pocket); pocket.at(x, 0, z, ry).pose(Object.assign(fx('beam', { head: [0.05 * Math.sin(t * 2), 0.05, 0.04 * Math.sin(t * 1.4)] }), p)); if (o.net !== false) inHand(pocket, 'R', NET, o.dir ?? V(0.15, 1, 0.1)); else if (NET.g.parent) NET.g.parent.remove(NET.g); return pocket; }
function L01c(t) { const u = U(t, 'L01c'); bn({ fi: 10 }); pocketAt(t, BN, 0.1, -0.9, 0.0, { armR: { f: 0.6, o: 0.35, e: 1.2 }, armL: { f: 0.2, o: 0.3 + 0.2 * Math.sin(u * 8), e: 1.0 } }, { dir: V(0.25, 1, 0.15) });
  fov(42); shot(K(t, 'L01c'), V(0.25, 1.75, 1.5), V(0.2, 1.72, 1.25), V(0.1, 1.55, -0.9)); paint(BN.scene, cam); }
// line 2: the can on the pillow (bright), it pops back into the world with its gold rim; midnight: it whispers
function L02a(t) { const u = U(t, 'L02a'), k = ease(seg(u, 0, 0.35)); frame0(t, { G: V(0.86, 1.1, -1.0), shake: 0.4, rim: 1, kface: fx('gasp', { look: [0.3, -0.1] }), bface: fx('wide', { look: [-0.5, -0.2] }) }); CAN1.s(1.35 * (0.3 + 0.7 * k));
  fov(42); shot(K(t, 'L02a'), V(0.84, 1.15, 0.1), V(0.85, 1.14, -0.05), V(0.88, 1.12, -1.2)); paint(KB.scene, cam); }
function L02b(t) { nightKid(t, { shake: 1, face: fx('scared', { look: [0.5, -0.3], head: [0.25, -0.1, 0] }) }); fov(42); shot(K(t, 'L02b'), V(1.05, 1.08, -0.4), V(1.02, 1.06, -0.5), V(0.75, 0.9, -1.6)); paint(KB.scene, cam); }
// line 3 (the house's rule)
function L03a(t) { exNight({ win: 3, lit: 0.5 + 0.5 * after(t, C.L03a + 0.2, 0.4), hemi: 1.6 }); fov(40); shot(K(t, 'L03a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.8), V(0, 4.0, -5.4), V(0, 4.5, -5.4)); paint(EX.scene, cam); }
function L03b(t) { look.vig = 1; KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const x = lerp(-0.45, 0.4, K(t, 'L03b')); shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam); }
function L03c(t) { look.vig = 1; KS.stir(t, seg(t, C.L03c + 0.05, C.L03c + 0.6)); KS.dust.userData.drift(t); fov(36); shot(K(t, 'L03c'), V(-0.15, 1.62, 1.9), V(-0.3, 1.6, 1.55), V(-0.5, 1.55, 0)); paint(KS.scene, cam); }
// the can rolls along the upstairs hall on its side, its string trailing behind it
function L03d(t) { const u = U(t, 'L03d'); hl(t, { sconce: 3.0, moon: 190, hemi: 2.3 }); into(HL, fill); fill.position.set(0.2, 1.0, -1.0); fill.intensity = 4; const z = -2.8 + 1.1 * u;
  HL.scene.add(CAN1.g); CAN1.at(V(0.0, 0.07, z), V(1, 0, 0), 0).s(1.35).rim(1).dusty(0.6); CAN1.body.rotation.y = u * 9; const k = CAN1.knot(); into(HL, STR); STR.set([k, V(-0.2, 0.006, z - 0.3), V(-0.1, 0.006, z - 1.2), V(0.1, 0.006, -4.8)], 0.005, 0.7);
  fov(38); shot(K(t, 'L03d'), V(0.3, 0.55, 0.4), V(0.25, 0.5, 0.2), V(0.0, 0.2, -2.2), V(0.0, 0.2, -1.6)); paint(HL.scene, cam); }
// line 4: Mr. Pocket ties a LOST tag on an umbrella; the barn doors swing shut and lock
const handUmb = (() => { const g = grp(); const c = 0x3E78B8; g.add(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.62, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }))); g.children[0].position.y = 0.42; const tg = tag('LOST', 1.2); tg.position.set(0.04, 0.2, 0.06); g.add(tg); return g; })();
function L04a(t) { const u = U(t, 'L04a'); bn({ fi: 10 }); pocketAt(t, BN, 0.0, -0.6, 0.1, { armR: { f: 1.0, o: 0.2, e: 1.3 }, armL: { f: 1.1, o: -0.1, e: 1.2 }, head: [0, 0.15, 0], look: [0.1, -0.4] }, { net: false });
  inHand(pocket, 'R', handUmb, V(-0.4, 1, 0.3)); fov(38); shot(K(t, 'L04a'), V(0.3, 1.55, 1.15), V(0.25, 1.55, 0.95), V(0.0, 1.35, -0.6)); paint(BN.scene, cam); }
function L04b(t) { const u = U(t, 'L04b'), k = ease(seg(u, 0.1, 0.85)); bn({ close: k, fi: lerp(9, 3, k) }); pocketAt(t, BN, 0.0, 1.9, PI, { armR: { f: 1.3, o: 0.6 * (1 - k), e: 0.3 }, armL: { f: 1.3, o: 0.6 * (1 - k), e: 0.3 } }, { net: false });
  BN.scene.add(pocket.root); fov(46); shot(K(t, 'L04b'), V(0.4, 1.4, -1.2), V(0.3, 1.45, -0.9), V(0, 1.4, 3.0)); paint(BN.scene, cam); }
// line 5: the umbrellas, the false teeth, the mayor
function L05a(t) { bn({ fi: 8 }); fov(44); const x = lerp(-2.0, -0.9, K(t, 'L05a')); shot(0, V(x, 1.05, -0.4), V(0, 0, 0), V(x - 0.25, 0.45, -1.9)); paint(BN.scene, cam); }
function L05b(t) { bn({ fi: 8, chatter: 1, t }); fov(36); shot(K(t, 'L05b'), V(-1.75, 1.58, -1.0), V(-1.78, 1.56, -1.15), V(-1.85, 1.5, -2.05)); paint(BN.scene, cam); }
function L05c(t) { const u = U(t, 'L05c'); bn({ fi: 9 }); into(BN, mayor); sitOn(mayor, 0.0, -2.05, 0.0, fx('sad', { head: [0.1, 0.05, 0.05 * Math.sin(u * 3)], look: [0, 0.1], armR: { f: 0.4, o: 0.5 + 0.4 * Math.max(0, Math.sin(u * 7)), e: 1.6 }, armL: { f: 0.4, o: 0.1, e: 0.8 } }), 1.975);
  fov(40); shot(K(t, 'L05c'), V(0.1, 2.6, -0.2), V(0.08, 2.6, -0.4), V(0.0, 2.68, -2.05)); paint(BN.scene, cam); }
// line 6: Dad's glasses on three strings (the kitchen by day)
function dadKT(t, p = {}) { into(KT, dad); glasses(dad); dad.at(0.35, 0, 0.55, -0.25).pose(Object.assign(fx('smug', { head: [0.05 * Math.sin(t * 1.5), 0.05, 0] }), p)); return dad; }
function L06a(t) { ktDay({ fill: [0.5, 1.7, 2.3], fi: 11 }); dadKT(t, { armL: { f: 0.2, o: 0.1, e: 0.2 }, armR: { f: 0.9, o: 0.2, e: 1.8 } }); dad.reach('R', face(dad).add(V(0.12, -0.05, 0.2))); fov(36); orbit(dad, 1.25 - 0.1 * K(t, 'L06a'), 0.15, 0.05, { ly: -0.12 }); paint(KT.scene, cam); }
function L06b(t) { const u = U(t, 'L06b'); ktDay({ fill: [0.5, 1.7, 2.3], fi: 11 }); dadKT(t, fx('wide', { lean: 0.35, head: [0, 0.35, 0.05 * Math.sin(u * 6)], look: [0, -0.6], armR: { f: 1.0, o: 0.1, e: 1.2 }, armL: { f: 0.2, o: 0.1, e: 0.2 } }));
  const J = JARS.children.find((c) => c.isGroup) ; fov(34); orbit(dad, 1.05, 0.25, -0.1, { ly: -0.25 }); paint(KT.scene, cam); }
// line 7: Mom labels everything; a label on the label
function L07a(t) { const u = U(t, 'L07a'); ktDay({ fill: [0.2, 1.7, 2.4], fi: 10 }); into(KT, mom); mom.at(-1.35, 0, -0.45, 0.9).pose(fx('grin', { head: [0.3, 0.05, 0], look: [0.5, 0.1], armR: { f: 1.3, o: 0.1, e: 0.5 }, armL: { f: 0.6, o: 0.1, e: 1.4 } }));
  mom.reach('R', V(-1.72, 1.2 + 0.03 * Math.sin(u * 9), -0.5)); fov(44); shot(K(t, 'L07a'), V(-0.15, 1.5, 1.3), V(-0.2, 1.5, 1.15), V(-1.45, 1.25, -0.55)); paint(KT.scene, cam); }
function L07b(t) { const u = U(t, 'L07b'), k = ease(seg(u, 0.1, 0.5)); ktDay({ fill: [-0.4, 1.7, -0.9], fi: 10 }); into(KT, mom); mom.at(-0.05, 0, -1.95, -0.25).pose(fx('smug', { head: [-0.3, 0.05, 0], look: [-0.5, 0.05], armR: { f: 0.3, o: 0.1, e: 0.3 }, armL: { f: 1.4, o: -0.1, e: 0.6 } }));
  const L = LABELS.top; mom.reach('L', L.position.clone().add(V(0.03, 0.0, 0.08 + 0.1 * (1 - k)))); fov(40); shot(K(t, 'L07b'), V(-0.15, 1.6, -0.6), V(-0.18, 1.6, -0.72), V(-0.32, 1.52, -2.2)); paint(KT.scene, cam); }
// line 8: Mabel digs; Mr. Pocket at the fence backs away from her
function L08a(t) { const u = U(t, 'L08a'); exDay(); into(EX, mabel); const p = MOUND.position; mabel.at(p.x + 0.55, 0, p.z + 0.25, -2.2).pose({ crouch: 0.6, head: [0.0, -0.35 + 0.15 * Math.sin(u * 14)], tail: 0.6, wag: 0.8 * Math.sin(u * 12), earUp: 0.4, wide: 0.4 });
  fov(40); shot(K(t, 'L08a'), V(p.x + 1.6, 0.8, p.z + 1.7), V(p.x + 1.5, 0.75, p.z + 1.55), V(p.x + 0.3, 0.3, p.z)); paint(EX.scene, cam); }
function L08b(t) { const u = U(t, 'L08b'), k = ease(seg(u, 0.1, 0.9)); exDay(); into(EX, mabel); const p = MOUND.position; mabel.at(p.x - 0.35, 0, 7.7, 2.7).pose({ sit: 1, head: [0.3, 0.2], earUp: 1, wide: 0.6, tail: 0.6, wag: 0.5 * Math.sin(u * 10), jaw: 0.2 });
  pocketAt(t, EX, p.x + 0.3, 9.0 + 0.4 * k, PI, fx('scared', { lean: -0.15 * k, armR: { f: 1.2, o: 0.3, e: 0.6 }, armL: { f: 1.0, o: 0.5, e: 1.4 } }), { dir: V(0.2, 1, -0.6) });
  fov(42); shot(K(t, 'L08b'), V(p.x + 0.5, 1.35, 6.4), V(p.x + 0.45, 1.38, 6.6), V(p.x + 0.1, 1.1, 9.0)); paint(EX.scene, cam); }
// line 9: the school photo: the narrator at the very edge
function photo(t, o = {}) { look.vig = 0; const S = SP.scene; pupils.forEach((f, i) => { into(S, f); sitOn(f, -0.75 + i * 0.42, -0.55, 0, fx('beam', { head: [0, 0.05, 0.05 * Math.sin(t * 2 + i)] }), 0.42); });
  into(S, kid); sitOn(kid, 1.42, -0.5, -0.25, o.kface ?? fx('soft', { smile: 0.2, look: [0, 0] }), 0.42); into(S, photog); photog.at(0.4, 0, 2.55, PI).pose(fx('grin', { armR: { f: 1.4, o: 0.2, e: 0.6 }, armL: { f: 1.2, o: 0.4, e: 1.2 }, head: [0, 0.1, 0] })); SP.pop(o.pop ?? 0); }
function L09a(t) { photo(t, { kface: fx('soft', { smile: 0.25, lid: 0.25, look: [-0.1, -0.15], head: [0.1, 0.1, 0.05] }) }); fov(36); shot(K(t, 'L09a'), V(1.2, 1.02, 0.8), V(1.22, 1.02, 0.7), V(1.38, 0.98, -0.5)); paint(SP.scene, cam); }
function L09b(t) { const u = U(t, 'L09b'); photo(t, { kface: fx('whisper', { gape: 0.15 + 0.1 * Math.abs(Math.sin(u * 12)), look: [0, 0.1] }) }); fov(40); shot(K(t, 'L09b'), V(1.1, 1.02, 0.95), V(1.12, 1.02, 0.85), V(1.25, 0.92, -0.5)); paint(SP.scene, cam); }
function L09c(t) { const u = U(t, 'L09c'), pop = pulse(t, C.L09c + 0.75, 0.25); photo(t, { pop }); fov(46); shot(K(t, 'L09c'), V(1.1, 1.6, 3.2), V(1.08, 1.6, 3.1), V(0.45, 0.9, -0.6));
  paint(SP.scene, cam); return () => { if (pop > 0) { ctx.fillStyle = `rgba(255,255,255,${0.75 * pop})`; ctx.fillRect(0, 0, W, H); } }; }
// line 10: Crayon draws on everything (the kitchen wall, Dad asleep), and sleeps through anything
function L10a(t) { const u = U(t, 'L10a'); ktDay({ fill: [1.0, 1.5, 0.2], fi: 10 }); into(KT, sis); sis.at(1.25, 0, -1.9, 0.5).pose(fx('grin', { head: [-0.3, 0.1, 0], look: [-0.4, 0.1], armR: { f: 1.6, o: 0.2, e: 0.6 }, armL: { f: 0.2, o: 0.2, e: 0.4 } }));
  sis.reach('R', V(1.45 + 0.12 * Math.sin(u * 5), 0.85 + 0.06 * Math.sin(u * 9), -2.33)); fov(40); shot(K(t, 'L10a'), V(0.55, 1.0, -0.2), V(0.6, 1.0, -0.35), V(1.3, 0.85, -2.1)); paint(KT.scene, cam); }
function L10b(t) { const u = U(t, 'L10b'); ktDay({ fill: [0.5, 1.6, 1.8], fi: 10 }); into(KT, dad); sitOn(dad, 0.3, 0.7, 0.35, fx('sleep', { head: [0.25, -0.2, 0.3], armL: { f: 0.4, o: 0.2, e: 0.5 }, armR: { f: 0.4, o: 0.2, e: 0.5 } }));
  into(KT, sis); sis.at(0.85, 0, 0.95, -0.7).pose(fx('grin', { head: [0.2, -0.2, 0], look: [0.3, 0.2], armR: { f: 1.4, o: 0.2, e: 0.8 }, armL: { f: 0.3, o: 0.2, e: 0.4 } })); sis.reach('R', face(dad).add(V(0.08 + 0.03 * Math.sin(u * 10), -0.06, 0.22)));
  fov(40); shot(K(t, 'L10b'), V(0.3, 1.15, 2.3), V(0.32, 1.15, 2.15), V(0.55, 0.95, 0.75)); paint(KT.scene, cam); }
function L10c(t) { const u = U(t, 'L10c'); ktDay({ fill: [0.0, 1.4, 1.8], fi: 10 }); into(KT, sis); sitOn(sis, -0.05, 1.05, 0.35, fx('sleep', { gape: 0.3 + 0.15 * Math.sin(u * 3), head: [0.25, 0, 0.45], tilt: 0.25, armL: { f: 0.3, o: 0.3, e: 0.3 }, armR: { f: 0.3, o: 0.5, e: 0.3 } }), 0.0);
  into(KT, mabel); mabel.at(0.5, 0, 1.0, -0.7).pose({ sit: 1, head: [0.0, 0.9], jaw: 0.6 + 0.2 * Math.sin(u * 6), earUp: 0.5, wide: 0.3, tail: 0.3 }); fov(42); orbit(sis, 1.4, 0.35, 0.1, { ly: -0.2 }); paint(KT.scene, cam); }
// line 11: my own room at last; the door shuts on Crayon's face
function L11a(t) { const u = U(t, 'L11a'); kb(t, { warm: 1, room: 'kid', door: 0.3 }); into(KB, kid); kid.legs(true); kid.at(0.75, 0.5 + 0.05 * Math.abs(Math.sin(u * 7)) * Math.exp(-u * 2), -0.5, 0).pose(fx('laugh', { armL: { f: 0.2, o: 1.4, e: 0.2 }, armR: { f: 0.2, o: 1.4, e: 0.2 }, head: [0, -0.1, 0] }));
  kid.root.rotation.x = -PI / 2; fov(46); shot(K(t, 'L11a'), V(0.75, 1.75, -0.45), V(0.75, 1.68, -0.6), V(0.75, 0.5, -1.7)); paint(KB.scene, cam); }
function L11b(t) { const u = U(t, 'L11b'), k = ease(seg(u, 0.05, 0.55)); kb(t, { warm: 1, room: 'kid', door: lerp(1.0, 0.02, k), hall: 160 }); into(KB, sis); sis.at(-2.6, 0, 1.75, PI / 2).pose(fx('sad', { look: [0.1, 0.25], armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 } }));
  fov(40); shot(K(t, 'L11b'), V(-1.15, 0.95, 0.45), V(-1.2, 0.95, 0.5), V(-2.6, 0.85, 1.75)); paint(KB.scene, cam); }
// line 12: night: the can climbs the blanket onto her pillow; the string runs across the floor and under the door
function L12a(t) { const u = U(t, 'L12a'), q = clamp(u / 1.2), hop = Math.abs(Math.sin(u * PI / 0.22)); const P0 = vlerp(V(0.98, 0.46, -0.4), V(0.98, 0.52, -1.78), q); P0.y += 0.1 * hop * (1 - q);
  nightKid(t, { can: P0, face: fx('scared', { look: [0.3, -0.6], head: [0.15, -0.25, 0] }) }); fov(42); shot(K(t, 'L12a'), V(1.7, 1.05, 0.2), V(1.6, 1.0, 0.0), V(0.85, 0.6, -1.2)); paint(KB.scene, cam); }
function L12b(t) { nightKid(t, { can: V(0.92, 0.52, -1.72), face: fx('worry', { look: [0.6, -0.2], head: [0.35, -0.1, 0] }) }); fov(42); shot(K(t, 'L12b'), V(0.8, 1.02, -0.5), V(0.8, 1.0, -0.6), V(0.78, 0.86, -1.65)); paint(KB.scene, cam); }
function L12c(t) { nightKid(t, { door: 0.12 }); fov(44); shot(K(t, 'L12c'), V(-1.1, 0.3, 0.75), V(-1.2, 0.28, 0.85), V(-2.2, 0.05, 1.7)); paint(KB.scene, cam); }
// line 13: the hall: the string reaches further every night
function L13a(t) { hl(t, { sconce: 2.4 }); hallString(0.45 + 0.1 * K(t, 'L13a')); into(HL, MBED); fov(42); shot(K(t, 'L13a'), V(-0.3, 0.5, 1.6), V(-0.3, 0.48, 1.45), V(0.1, 0.05, -0.6)); paint(HL.scene, cam); }
function L13b(t) { const u = U(t, 'L13b'); hl(t, { sconce: 2.4 }); hallString(0.8 + 0.12 * K(t, 'L13b')); into(HL, MBED);
  fov(42); shot(K(t, 'L13b'), V(-0.45, 0.7, 0.9), V(-0.42, 0.68, 0.8), V(0.3, 0.1, -1.0)); paint(HL.scene, cam); }
// line 14: midnight, the can trembles at her ear; her face straining to hear
function L14a(t) { const u = U(t, 'L14a'); nightKid(t, { shake: 1, can: V(0.88, 0.95, -1.42), dir: V(-0.3, 1, 0.5), face: fx('listen', { head: [0.3, 0, 0.2], look: [0.4, 0] }) }); kidN.reach('R', V(0.86, 0.9, -1.38));
  fov(38); shot(K(t, 'L14a'), V(0.95, 1.05, -0.3), V(0.92, 1.03, -0.42), V(0.75, 0.95, -1.5)); paint(KB.scene, cam); }
function L14b(t) { nightKid(t, { shake: 1, can: V(0.88, 0.95, -1.42), dir: V(-0.3, 1, 0.5), face: fx('scared', { head: [0.3, 0, 0.2], look: [0.1, 0.1], gape: 0.2 }) }); kidN.reach('R', V(0.86, 0.9, -1.38)); fov(34); orbit(kidN, 0.95, -0.1, 0.02, { ly: -0.02 }); paint(KB.scene, cam); }
export const S1 = { L01a, L01b, L01c, L02a, L02b, L03a, L03b, L03c, L03d, L04a, L04b, L05a, L05b, L05c, L06a, L06b, L07a, L07b, L08a, L08b, L09a, L09b, L09c, L10a, L10b, L10c, L11a, L11b, L12a, L12b, L12c, L13a, L13b, L14a, L14b };
