// The Umbrella That Rains Inside: shots of lines 1 to 14 (frame 0 under the umbrella in the sunny kitchen, the catch, the house's rule,
// Mr. Gleam and the Frown Board, the price, Drip, the carved D, midnight at Dad's chair, the freezer, the swimming cap, the sad movie).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, dad, dadN, gleam, baker, mayor, town, mabel, pups, UMB, UMBTOP, PUD, puddle, WET, SWIM, RULER, CHALK, TAB, BOWL1, SPOON, TISSUE, CASES, MBOX, ARM1, ARM2, fill, fill2,
  sitOn, walkLegs, face, orbit, fx, FX, inHand, KT, ktDay, TABLE_Y, FR, tin, KB, kb, HL, hl, EX, exNight, KS, DS, ds, lampDS, STAIR, stepY, stepZ, SQ, sq, BOARD, BOARD_ROWS, crowd, FAM } from './stage.js';

export const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));                     // a shiver
// hold the umbrella with both hands at G (world), shaft straight up; returns G. o.open 0..1, o.rim, o.rain 0..1, o.floor (world y where drops end)
export function holdUmb(t, f, G, o = {}) { f.reach('R', G, 0.2); if (o.two !== false) f.reach('L', G.clone().add(V(-0.03, 0.1, 0)), -0.2); (f.root.parent).add(UMB.g); UMB.at(G.clone().add(V(0, -0.06, 0)), V(o.tx ?? 0, 1, o.tz ?? 0), o.spin ?? 0.3).open(o.open ?? 1).rim(o.rim ?? 0.6);
  if ((o.rain ?? 1) > 0) UMB.rain(t, o.rain ?? 1, (o.floor ?? 0) - UMB.g.position.y, { ripples: o.ripples ?? 1 }); return G; }
// a hovering umbrella over a head (h = the head's world position, ry = the way the figure faces): the shaft beside and behind the head, leaning in
export function hoverOver(t, S, h, ry = 0, o = {}) { const off = V(o.side ?? 0.2, o.dy ?? -0.3, o.back ?? -0.26).applyAxisAngle(V(0, 1, 0), ry), dir = V(-(o.side ?? 0.2), 1.0, 0.27).applyAxisAngle(V(0, 1, 0), ry);
  into(S, UMB); UMB.at(h.clone().add(off), dir, 0.15 * Math.sin(t * 1.3)).open(o.open ?? 1).rim(o.rim ?? 0.5); UMB.g.position.y += 0.02 * Math.sin(t * 2.1);
  if ((o.rain ?? 1) > 0) { UMB.g.updateMatrixWorld(true); UMB.rain(t, o.rain ?? 1, UMB.g.worldToLocal(V(h.x, o.floor ?? 0, h.z)).y, { ripples: o.ripples ?? 1 }); } else UMB.dry(); }
// a hovering umbrella (open), raining down to the floor
export function hoverUmb(t, S, p, o = {}) { into(S, UMB); UMB.at(p, V(0, 1, 0), (o.spin ?? 0) + 0.15 * Math.sin(t * 1.3)).open(o.open ?? 1).rim(o.rim ?? 0.5); if ((o.rain ?? 1) > 0) UMB.rain(t, o.rain ?? 1, (o.floor ?? 0) - p.y, { ripples: o.ripples ?? 1 }); else UMB.dry(); }

// ===================================================================================== FRAME 0 (and the last picture): the narrator under the open umbrella in the sunny kitchen, the rain falling inside on her face
export const KID0 = [0.0, 0, 0.95, 0.0];
export function kid0(t, o = {}) {             // the narrator standing in front of the table, both hands on the umbrella over her head
  into(KT, kid); kid.at(...KID0).pose(Object.assign({ head: [0.04 * Math.sin(t * 2.2), 0.16 + 0.03 * Math.sin(t * 3.1), 0.04 * Math.sin(t * 1.7)], look: [0.05, 0.35], armL: { f: 1.0, o: 0.2, e: 1.2 }, armR: { f: 1.0, o: 0.2, e: 1.2 } }, o.face ?? fx('gasp', { tear: 1, gape: 0.6 + 0.15 * Math.sin(t * 5) })));
  const G = face(kid).add(V(-0.25, -0.36, 0.12)); holdUmb(t, kid, G, { open: o.open ?? 1, rim: 0.7, rain: o.rain ?? 1, floor: 0.0, tx: 0.24, tz: -0.05 }); WET.kid.set(o.wet ?? 1); puddle(KT, KID0[0], KID0[2], 0.5 * (o.pud ?? 1)); return G; }
export const CAM0 = V(0.1, 1.08, 2.45), LOOK0 = V(-0.02, 1.32, 0.95);
function L01a(t) { ktDay({ fill: [0.4, 1.5, 2.3], fi: 12, fill2: [-0.8, 2.0, 1.6], fi2: 7 }); kid0(t); fov(42); shot(K(t, 'L01a'), CAM0.clone().add(V(0, 0, 0.12)), CAM0, LOOK0); paint(KT.scene, cam); }
function L01b(t) { const u = U(t, 'L01b'); ktDay({ fill: [0.4, 1.5, 2.3], fi: 12, fill2: [-0.8, 2.0, 1.6], fi2: 7 }); kid0(t, { face: fx('wide', { tear: 1, gape: 0.25, brow: 1.8, lid: 0.15 * pulse(t, C.L01b + 0.6, 0.2), look: [0, 0.1] }) });
  fov(36); orbit(kid, 1.12 - 0.08 * K(t, 'L01b'), 0.08, 0.02, { ly: 0.04 }); paint(KT.scene, cam); }
// ===================================================================================== line 2: the wide kitchen after second 2 (the rain only under the umbrella, a puddle, Mabel looks up); up into the canopy
function L02a(t) { const u = U(t, 'L02a'); ktDay({ fill: [0.4, 1.8, 3.0], fi: 9 }); kid0(t, { face: fx('wide', { gape: 0.45, tear: 1, look: [0.2, 0.5] }) }); into(KT, mabel); mabel.at(0.75, 0, 1.25, -0.9).pose({ sit: 1, head: [0.3, 0.55], earUp: 0.7, wide: 0.6, tail: 0.3, wag: 0.4 * Math.sin(u * 9) });
  fov(40); shot(K(t, 'L02a'), V(0.5, 1.45, 4.7), V(0.45, 1.4, 4.3), V(0.1, 1.15, 0.8)); paint(KT.scene, cam); }
function L02b(t) { ktDay({ fill: [0.3, 1.3, 1.6], fi: 10 }); kid0(t, { face: fx('gasp', { tear: 1, look: [0, 0.9], head: [0, 0.5, 0] }) }); fov(50); shot(K(t, 'L02b'), V(0.5, 1.0, 1.65), V(0.46, 1.02, 1.58), V(-0.05, 1.75, 0.9), V(-0.08, 1.8, 0.88)); paint(KT.scene, cam); }
// ===================================================================================== line 3 (the house's rule): the house at night, the keeping shelves, the things stir, the umbrella hops along the hall
function L03a(t) { exNight({ win: 3, lit: 0.5 + 0.5 * after(t, C.L03a + 0.2, 0.4), hemi: 1.6 }); fov(40); shot(K(t, 'L03a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.8), V(0, 4.0, -5.4), V(0, 4.5, -5.4)); paint(EX.scene, cam); }
function L03b(t) { look.vig = 1; KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const x = lerp(-0.45, 0.4, K(t, 'L03b')); shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam); }
function L03c(t) { look.vig = 1; KS.stir(t, seg(t, C.L03c + 0.05, C.L03c + 0.6)); KS.dust.userData.drift(t); fov(36); shot(K(t, 'L03c'), V(-0.15, 1.62, 1.9), V(-0.3, 1.6, 1.55), V(-0.5, 1.55, 0)); paint(KS.scene, cam); }
function L03d(t) { const u = U(t, 'L03d'); hl(t, { sconce: 3.0, moon: 190, hemi: 2.3 }); into(HL, fill); fill.position.set(0.2, 1.0, -1.0); fill.intensity = 4; const q = u / 0.3, n = Math.floor(q), ph = q - n, z = -3.6 + 0.42 * (n + ease(ph));
  into(HL, UMB); UMB.at(V(0.05, 0.02 + 0.2 * Math.sin(PI * ph), z), V(0.25 * Math.sin(PI * ph), 1, -0.3 * Math.sin(PI * ph)), 0.3).open(0).rim(1); fov(38); shot(K(t, 'L03d'), V(0.3, 0.75, -0.6), V(0.25, 0.7, -0.85), V(0.0, 0.5, -2.8), V(0.0, 0.5, -2.4)); paint(HL.scene, cam); }
// ===================================================================================== line 4: Mr. Gleam keeps the town cheerful; his smile ruler at every face
export function gleamAt(t, x, z, ry, p = {}, o = {}) { into(SQ, gleam); gleam.at(x, 0, z, ry).pose(Object.assign(fx('beam', { head: [0.05 * Math.sin(t * 2), 0.05, 0.04 * Math.sin(t * 1.4)] }), p)); if (o.ruler !== false) { const hp = inHand(gleam, 'R', RULER, o.dir ?? V(0.15, 1, 0.3)); } return gleam; }
function L04a(t) { const u = U(t, 'L04a'); sq(); crowd(t, { mood: 'fake' }); gleamAt(t, 0.2, 0.6, 0.1, { armL: { f: 0.4, o: 0.9 + 0.35 * Math.sin(u * 9), e: 1.4 }, armR: { f: 0.9, o: 0.25, e: 0.9 } });
  fov(38); shot(K(t, 'L04a'), V(0.45, 1.85, 4.3), V(0.4, 1.85, 3.9), V(0.15, 1.5, 0.2)); paint(SQ.scene, cam); }
function L04b(t) { const u = U(t, 'L04b'), f = town[1]; sq(); crowd(t, { mood: (g, i) => (g === f ? fx('fake', { head: [0.25, 0.1, 0], look: [0.6, 0.2] }) : FX.fake) }); const fp = face(f); gleamAt(t, fp.x + 0.62, fp.z + 0.5, -2.2, { head: [-0.2, -0.1, 0], look: [-0.5, -0.2], armR: { f: 1.4, o: 0.2, e: 0.3 } }, { ruler: false });
  const tip = fp.clone().add(V(0.05, -0.08, 0.2)); gleam.reach('R', tip.clone().add(V(0.18, -0.22, 0.05))); inHand(gleam, 'R', RULER, tip.clone().sub(gleam.handPos('R')));
  fov(34); shot(K(t, 'L04b'), V(fp.x - 0.4, fp.y + 0.05, fp.z + 1.9), V(fp.x - 0.35, fp.y + 0.05, fp.z + 1.7), V(fp.x + 0.25, fp.y - 0.05, fp.z)); paint(SQ.scene, cam); }
function L04c(t) { const u = U(t, 'L04c'), f = town[1]; sq(); crowd(t, { mood: (g, i) => (g === f ? fx('fake', { head: [0.1, 0.05, 0.03 * Math.sin(u * 20)], look: [0.3, -0.5], gape: 0.5, smile: 1 }) : FX.fake) }); const fp = face(f); gleamAt(t, fp.x + 0.6, fp.z + 0.45, -2.2, { head: [-0.2, -0.1, 0] }, { ruler: false });
  const tip = fp.clone().add(V(0.12, -0.12, 0.2)); gleam.reach('R', tip.clone().add(V(0.2, -0.25, 0.05))); inHand(gleam, 'R', RULER, tip.clone().sub(gleam.handPos('R')));
  fov(30); shot(K(t, 'L04c'), V(fp.x - 0.05, fp.y - 0.02, fp.z + 1.05), V(fp.x - 0.03, fp.y - 0.04, fp.z + 0.95), V(fp.x + 0.02, fp.y - 0.07, fp.z)); paint(SQ.scene, cam); }
// ===================================================================================== line 5: the Frown Board; he chalks a mark; a family with suitcases walks out past GOODBYE
function boardShot(t, n, o = {}) { sq(o.sq ?? {}); if (o.rows) BOARD.set(o.rows, o.erase ?? 0); BOARD.g.updateMatrixWorld(true); const c = BOARD.g.localToWorld(V(0, 1.62, 0)); return c; }
function L05a(t) { const c = boardShot(t); crowd(t, { mood: 'fake' }); gleamAt(t, -0.95, -0.9, 0.2, { head: [0.5, 0.05, 0], look: [-0.7, 0.2], armR: { f: 1.6, o: 0.4, e: 0.3 } }, { dir: V(-0.6, 0.6, -0.1) });
  fov(36); shot(K(t, 'L05a'), V(-0.6, 1.75, 2.6), V(-0.75, 1.72, 2.3), c.clone().add(V(0.35, -0.1, 0))); paint(SQ.scene, cam); }
function L05b(t) { const u = U(t, 'L05b'), c = boardShot(t); crowd(t, { mood: 'fake' }); gleamAt(t, -1.0, -0.95, 0.65, { head: [-0.6, 0.0, 0], look: [-0.8, 0], armR: { f: 1.5, o: 0.3, e: 0.6 } }, { ruler: false });
  const w = BOARD.g.localToWorld(BOARD.WRITE(1, 3).add(V(0.45 + 0.05 * Math.sin(u * 14), 0.05 * Math.sin(u * 9), 0.06))); gleam.reach('R', w); inHand(gleam, 'R', CHALK, V(-0.3, 0.6, -1));
  fov(36); shot(K(t, 'L05b'), V(-0.75, 1.75, 1.75), V(-0.8, 1.75, 1.6), c.clone().add(V(0.2, -0.15, 0))); paint(SQ.scene, cam); }
function L05c(t) { const u = U(t, 'L05c'), k = lin(t, 'L05c'); sq(); const who = [town[0], town[6], town[7]];
  who.forEach((f, i) => { into(SQ, f); const x = 5.6 + i * 0.55 + 0.9 * k, z = 2.6 - i * 0.25 + 0.5 * k; f.at(x, 0, z, 1.0).pose(Object.assign(fx('worry', { head: [-0.5, -0.05, 0], look: [-0.8, 0] }), walkLegs(u * 8 + i, 0.35), { armL: { f: 0.1, o: 0.1, e: 0.1 } })); inHand(f, 'R', CASES[i], V(0, -1, 0)); CASES[i].quaternion.identity(); CASES[i].position.y -= 0.32; });
  gleamAt(t, 4.9, 4.4, 1.0, { head: [0.3, 0, 0], armL: { f: 0.3, o: 1.3 + 0.3 * Math.sin(u * 10), e: 1.2 } }, { ruler: false });
  fov(36); shot(K(t, 'L05c'), V(4.6, 1.45, 6.4), V(4.7, 1.45, 6.2), V(6.3, 1.15, 2.9)); paint(SQ.scene, cam); }
// ===================================================================================== line 6: we had just moved in: the narrator among the moving boxes by the front door; her set face
function L06a(t) { const u = U(t, 'L06a'); ds(t, { boxes: true, sun: 260, fill: [0.4, 1.5, 1.6], fi: 9 }); into(DS, kid); kid.at(0.1, 0, 0.75, 0.1).pose(fx('worry', { head: [0.3 * Math.sin(u * 1.5), 0.05, 0], look: [0.4 * Math.sin(u * 1.5), 0], armL: { f: 0.2, o: 0.2, e: 0.4 }, armR: { f: 0.2, o: 0.2, e: 0.4 } }));
  fov(40); shot(K(t, 'L06a'), V(0.3, 1.5, 2.8), V(0.28, 1.48, 2.7), V(0.05, 1.0, 0.5)); paint(DS.scene, cam); }
function L06b(t) { ds(t, { boxes: true, sun: 260, fill: [0.4, 1.5, 1.6], fi: 9 }); into(DS, kid); kid.at(0.1, 0, 0.75, 0.1).pose(fx('stern', { head: [0, 0.05, 0], look: [0, 0], smile: -0.2, armL: { f: 0.1, o: 0.15, e: 1.9 }, armR: { f: 0.1, o: 0.15, e: 1.9 } }));
  fov(34); orbit(kid, 1.25 - 0.1 * K(t, 'L06b'), 0.05, 0.0); paint(DS.scene, cam); }
// ===================================================================================== line 7: they called my brother Drip; he cried at everything: puppies, sunsets, soup
function broKitchen(t, p = {}, o = {}) { ktDay(Object.assign({ fill: [0.3, 1.6, 1.8], fi: 11 }, o.kt ?? {})); into(KT, bro); bro.at(...(o.at ?? [0.2, 0, 0.9, 0.0])).pose(Object.assign({ head: [0, 0.0, 0] }, p)); return bro; }
function L07a(t) { const u = U(t, 'L07a'); broKitchen(t, fx('soft', { smile: 0.25, look: [0.1, -0.2], head: [0.05, -0.05, 0.05], armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 }, tear: 0.6 })); WET.bro.set(0.3); fov(34); orbit(bro, 2.1 - 0.2 * K(t, 'L07a'), 0.1, -0.12, { ly: -0.15 }); paint(KT.scene, cam); }
function L07b(t) { const u = U(t, 'L07b'); broKitchen(t, fx('sob', { head: [0.03 * sh(u, 1), -0.08, 0], shrug: 0.4 + 0.2 * Math.abs(Math.sin(u * 7)) })); WET.bro.set(0.8); fov(34); orbit(bro, 1.9, -0.1, -0.12, { ly: -0.12 }); paint(KT.scene, cam); }
function L07c(t) { const u = U(t, 'L07c'); broKitchen(t, fx('sob', { head: [0.1, -0.25, 0], look: [0, -0.8], smile: 0.2, armL: { f: 0.9, o: 0.2, e: 1.5 }, armR: { f: 0.9, o: 0.2, e: 1.5 } })); WET.bro.set(1);
  const p = face(bro).add(V(0, -0.5, 0.3)); const d = pups[0]; d.root.scale.setScalar(0.5); into(KT, d); d.at(p.x - 0.02, p.y - 0.2, p.z, 0.1).pose({ sit: 1, head: [0.2, 0.3], earUp: 0.6, wide: 0.5, tongue: 0.7, tail: 0.5, wag: 0.5 * Math.sin(u * 14) }); fov(36); orbit(bro, 2.0 - 0.25 * K(t, 'L07c'), 0.15, -0.3, { ly: -0.3 }); paint(KT.scene, cam); }
function L07d(t) { const u = U(t, 'L07d'); broKitchen(t, fx('sob', { head: [0.15, 0.05, 0], look: [0.2, 0.1], smile: 0.2 }), { kt: { sunset: 1, sun: 190, hemi: 1.6, fill: [0.4, 1.7, -0.6], fi: 10, fi2: 3 }, at: [-0.45, 0, -1.75, 0.25] }); WET.bro.set(1);
  fov(42); shot(K(t, 'L07d'), V(0.05, 1.6, -0.15), V(0.02, 1.6, -0.3), V(-0.42, 1.48, -1.75)); paint(KT.scene, cam); }
function L07e(t) { const u = U(t, 'L07e'); ktDay({ fill: [0.2, 1.6, 1.4], fi: 11 }); into(KT, bro, BOWL1); sitOn(bro, 0.0, 0.85, PI, fx('sob', { head: [0, -0.3, 0], look: [0, -0.9], armR: { f: 1.0, o: 0.1, e: 1.4 } }), 0.47); bro.root.rotation.y = PI; bro.at(0.0, bro.root.position.y, -0.72, 0);
  BOWL1.position.set(0.0, TABLE_Y, -0.32); WET.bro.set(1); inHand(bro, 'R', SPOON, V(0.1, 0.6, 0.6)); fov(38); shot(K(t, 'L07e'), V(0.15, 1.6, 0.85), V(0.12, 1.58, 0.75), V(0.0, 1.2, -0.6)); paint(KT.scene, cam); }
// ===================================================================================== line 8: the board: DRIP and two marks
function L08a(t) { const u = U(t, 'L08a'), c = boardShot(t); crowd(t, { mood: 'fake' }); const w = BOARD.g.localToWorld(BOARD.WRITE(2, 3).add(V(0.12, 0, 0.05))); gleamAt(t, -1.05, -0.85, 0.5, { head: [-0.5, 0.05, 0], look: [-0.7, 0.1] }, { ruler: false }); gleam.reach('R', w.clone().add(V(0.05, -0.06 + 0.03 * Math.abs(Math.sin(u * 9)), 0.08))); inHand(gleam, 'R', RULER, V(-0.4, 0.7, -0.5));
  fov(34); shot(K(t, 'L08a'), V(-1.2, 1.4, 1.3), V(-1.25, 1.38, 1.15), w.clone().add(V(0.0, -0.05, 0))); paint(SQ.scene, cam); }
// ===================================================================================== line 9: the carved D in the handle; the brother takes it; D is for Drip
function L09a(t) { const u = U(t, 'L09a'); ktDay({ fill: [0.4, 1.3, 1.6], fi: 11 }); into(KT, kid); kid.at(0.0, 0, 0.95, 0).pose(fx('wide', { gape: 0.2, look: [0, -0.9], head: [0, -0.4, 0], armL: { f: 0.9, o: 0.1, e: 1.2 }, armR: { f: 0.9, o: 0.1, e: 1.2 } }));
  const G = face(kid).add(V(0.0, -0.38, 0.22)); kid.reach('R', G.clone().add(V(0, 0.3, 0))); kid.reach('L', G.clone().add(V(0.0, 0.4, 0))); into(KT, UMB); UMB.at(G.clone().add(V(0, -0.02, 0)), V(0, 1, 0.12), -0.05 + 0.15 * Math.sin(u * 2)).open(0).rim(0.6);
  fov(30); shot(K(t, 'L09a'), V(0.05, G.y + 0.12, G.z + 0.55), V(0.04, G.y + 0.1, G.z + 0.45), G.clone().add(V(0, 0.1, 0))); paint(KT.scene, cam); }
function L09b(t) { const u = U(t, 'L09b'), k = after(t, C.L09b + 0.1, 0.35); ktDay({ fill: [0.3, 1.6, 2.2], fi: 11 }); into(KT, kid, bro); kid.at(-0.35, 0, 1.0, 0.35).pose(fx('wide', { gape: 0.4, look: [0.8, 0.1], head: [0.4, 0, 0] }));
  bro.at(0.35, 0, 0.85, -0.3).pose(fx('grin', { look: [-0.4, -0.2], head: [-0.2, -0.05, 0], armL: { f: 0.3, o: 0.2, e: 0.4 } })); const G = vlerp(face(kid).add(V(0.15, -0.4, 0.2)), face(bro).add(V(-0.12, -0.45, 0.22)), k); bro.reach('R', G); kid.reach('L', G.clone().add(V(-0.08, 0.05, 0)), 0); if (k > 0.6) kid.pose(fx('wide', { gape: 0.4, look: [0.8, 0.1], head: [0.4, 0, 0] }));
  into(KT, UMB); UMB.at(G.clone().add(V(0, -0.05, 0)), V(0.05, 1, 0.1), 0.2).open(0).rim(0.4); fov(36); shot(K(t, 'L09b'), V(0.0, 1.45, 3.0), V(0.0, 1.42, 2.75), V(0.0, 1.1, 0.9)); paint(KT.scene, cam); }
function L09c(t) { const u = U(t, 'L09c'); ktDay({ fill: [0.3, 1.6, 2.2], fi: 11 }); into(KT, bro); bro.at(0.35, 0, 0.85, -0.05).pose(fx('smug', { smile: 0.9, gape: 0.25 * Math.abs(Math.sin(u * 8)), look: [0, 0], head: [0.05, 0.08, 0.06], armL: { f: 0.9, o: 0.3, e: 2.2 } }));
  const G = face(bro).add(V(0.22, -0.45, 0.18)); bro.reach('R', G); into(KT, UMB); UMB.at(G.clone().add(V(0, -0.1, 0)), V(0.15, 1, 0.05), 0.0).open(0).rim(0.4); bro.reach('L', face(bro).add(V(-0.05, -0.38, 0.22)));
  fov(38); orbit(bro, 2.2 - 0.1 * K(t, 'L09c'), -0.05, -0.2, { ly: -0.3 }); paint(KT.scene, cam); }
// ===================================================================================== line 10: midnight: the umbrella hops down the stairs; it opens over Dad asleep in his armchair
export function dadChair(t, which = 1, p = {}) { const A = which === 1 ? ARM1 : ARM2; into(DS, dadN); sitOn(dadN, 0, 0, 0, Object.assign(fx('sleep', { head: [0.1, -0.15, 0.15], armL: { f: 0.6, o: 0.25, e: 0.6 }, armR: { f: 0.6, o: 0.25, e: 0.6 } }), p), 0.55);
  const lp = V(0, dadN.root.position.y, 0.05).applyAxisAngle(V(0, 1, 0), A.rotation.y).add(A.position); dadN.root.position.copy(lp); dadN.root.rotation.y = A.rotation.y; return dadN; }
function L10a(t) { const u = U(t, 'L10a'); ds(t, { night: true, fill: [0.4, 1.8, 0.4], fi: 6 }); dadChair(t, 1); const q = u / 0.28, n = Math.min(6, Math.floor(q)), ph = q - Math.floor(q), i = 7 - n, top = stepY(Math.max(0, i)), z = stepZ(Math.max(0, i)) + STAIR.run * ease(n < 6 ? ph : 0);
  into(DS, UMB); UMB.at(V(-0.1, top + 0.03 + 0.18 * Math.sin(PI * ph) * (n < 6 ? 1 : 0), z), V(0, 1, -0.35 * Math.sin(PI * ph)), 0.3).open(0).rim(1);
  fov(40); shot(K(t, 'L10a'), V(-0.25, 1.15, 2.5), V(-0.22, 1.1, 2.3), V(-0.1, 1.2, -1.0), V(-0.1, 0.75, -0.4)); paint(DS.scene, cam); }
function L10b(t) { const u = U(t, 'L10b'), ko = after(t, EV.open[0], 0.3); ds(t, { night: true, fill: [0.6, 1.9, 1.8], fi: 8 }); const d = dadChair(t, 1, ko > 0.5 ? { lid: 0.7, browIn: 0.6, brow: 0.6 } : {});
  const hp = face(dadN), ku = ease(clamp(u / 0.3)); hoverOver(t, DS, vlerp(V(0.3, -0.2, 1.6), hp, ku), ARM1.rotation.y, { open: ko, rim: 0.9, rain: ko, floor: hp.y - 0.3 }); WET.dadN.set(ko);
  fov(40); shot(K(t, 'L10b'), V(1.25, 1.6, 2.4), V(1.2, 1.58, 2.25), V(0.85, 1.2, 0.45)); paint(DS.scene, cam); }
// ===================================================================================== line 11: Dad sneezes; he changes chairs, the umbrella follows; Dad always had allergies (a tissue, red eyes)
function L11a(t) { const u = U(t, 'L11a'), s = pulse(t, EV.sneeze, 0.35); ds(t, { night: true, fill: [0.6, 1.9, 1.8], fi: 8 }); dadChair(t, 1, fx('wide', { lid: 0.9 * s, gape: 0.2 + 0.7 * s, round: 0.5, brow: 1.2 + s, head: [0, 0.2 - 0.5 * s, 0] }));
  hoverOver(t, DS, face(dadN), ARM1.rotation.y, { rim: 0.8, floor: face(dadN).y - 0.3 }); WET.dadN.set(1); fov(36); orbit(dadN, 1.9, -0.1, 0.15, { ly: 0.2 }); paint(DS.scene, cam); }
function L11b(t) { const u = U(t, 'L11b'), k = ease(clamp(u / 0.5)), lag = ease(clamp((u - 0.15) / 0.6)); ds(t, { night: true, fill: [0.4, 1.9, 2.4], fi: 6, lamp: 3 }); dadChair(t, 2, fx('worry', { look: [0, 0.7], head: [0, 0.3, 0], brow: 1.6, wide: 0.6 })); dadN.root.position.y += 0.25 * (1 - k);
  const hp = face(dadN); hoverOver(t, DS, vlerp(face(dadN).add(V(1.1, 0.1, -0.9)), hp, lag), dadN.root.rotation.y, { rim: 0.8, floor: 0.0, rain: lag }); WET.dadN.set(0.6 + 0.4 * lag);
  fov(44); shot(K(t, 'L11b'), V(0.55, 1.65, 2.9), V(0.5, 1.63, 2.8), V(-0.1, 1.2, 0.85)); paint(DS.scene, cam); }
function L11c(t) { const u = U(t, 'L11c'); ktDay({ fill: [0.3, 1.6, 2.0], fi: 11 }); into(KT, dad); dad.at(0.1, 0, 0.9, -0.1).pose(fx('soft', { lid: 0.35, smile: 0.25, browIn: 0.6, brow: 0.8, tear: 0.7, look: [-0.3, 0], head: [0, 0.05, 0.05], armR: { f: 0.9, o: 0.2, e: 1.6 } }));
  const tp = face(dad).add(V(0.24, -0.2, 0.12)); dad.reach('R', tp); inHand(dad, 'R', TISSUE, V(0.2, 1, 0.3)); fov(34); orbit(dad, 1.45 - 0.12 * K(t, 'L11c'), 0.12, -0.05); paint(KT.scene, cam); }
// ===================================================================================== line 12: Mom puts the umbrella in the freezer; it snowed
function L12a(t) { const u = U(t, 'L12a'), k = ease(seg(t, EV.freezer - 0.5, EV.freezer)); ktDay({ fridge: 1, cold: 0.1, hemi: 1.9, sun: 160, fill: [-1.5, 1.95, -0.3], fi: 3, fill2: [-1.3, 1.5, -0.4], fi2: 0 }); into(KT, mom);
  mom.at(-0.98, 0, -0.9, -PI / 2).pose(fx('smug', { head: [0, 0.02, 0], look: [0, 0.1 - 0.3 * k], lean: 0.1 * k, armL: { f: 0.2, o: 0.15, e: 0.4 } }));
  const bp = vlerp(V(-1.4, 1.35, -0.92), V(-1.95, 1.3, -0.92), k); into(KT, UMB); UMB.at(bp, V(-1, 0.15, 0), 0).open(0).rim(0.6); mom.reach('R', bp.clone().add(V(0.05, 0.0, 0.02)), 0.2);
  fov(62); shot(K(t, 'L12a'), V(-2.4, 1.6, -0.84), V(-2.38, 1.6, -0.86), V(-1.0, 1.5, -0.9)); paint(KT.scene, cam); }
function L12b(t) { const u = U(t, 'L12b'); ktDay({ fridge: 1, cold: 0.6, hemi: 1.9, sun: 160, fill: [-1.5, 1.95, -0.3], fi: 3 }); into(KT, mom); mom.at(-0.98, 0, -0.9, -PI / 2).pose(fx('gasp', { head: [0, 0.05, 0], look: [0, 0], brow: 2.2 }));
  into(KT, UMB); UMB.s(0.3).at(V(-2.08, 1.28, -1.0), V(0, 1, 0), u).open(1).rim(0.6); UMB.snow(t, 1, -0.05); fov(44); shot(K(t, 'L12b'), V(-1.35, 1.66, -0.5), V(-1.42, 1.63, -0.56), V(-2.05, 1.38, -1.05)); paint(KT.scene, cam); }
// ===================================================================================== line 13: the sister in a swimming cap under the rain; Mabel brings her tongue
function L13a(t) { const u = U(t, 'L13a'); ktDay({ fill: [0.2, 1.4, 1.9], fi: 11 }); into(KT, sis); SWIM.visible = true; const st = u * 5;
  sis.at(0.15, 0, 0.95, 0.0).pose(fx('laugh', { joy: 0, lid: 0.1, smile: 1, gape: 0.6, head: [0.05 * Math.sin(st), 0.15, 0], armL: { f: 2.4 + 1.2 * Math.sin(st), o: 0.3, e: 0.3 }, armR: { f: 2.4 + 1.2 * Math.sin(st + PI), o: 0.3, e: 0.3 } }));
  hoverOver(t, KT, face(sis), 0, { rim: 0.6, floor: 0.0, side: 0.25, dy: -0.12 }); WET.sis.set(1); puddle(KT, 0.15, 0.95, 0.5); fov(40); shot(K(t, 'L13a'), V(0.3, 0.85, 2.6), V(0.28, 0.85, 2.45), V(0.15, 1.05, 0.9)); paint(KT.scene, cam); }
function L13b(t) { const u = U(t, 'L13b'); ktDay({ fill: [0.2, 1.0, 1.9], fi: 11 }); into(KT, mabel); mabel.at(0.15, 0, 0.95, 0.3).pose({ sit: 1, head: [0.1, -0.4], neck: 0.0, earUp: 0.4, lid: 0.1, wide: 0.8, tongue: 1, jaw: 0.6, tail: 0.6, wag: 0.6 * Math.sin(u * 14) });
  hoverUmb(t, KT, V(0.0, 0.62, 0.7), { rim: 0.6, floor: 0.0, spin: 0.4 }); puddle(KT, 0.15, 0.95, 0.5); fov(38); shot(K(t, 'L13b'), V(0.5, 0.85, 2.2), V(0.47, 0.85, 2.05), V(0.15, 0.68, 0.9)); paint(KT.scene, cam); }
// ===================================================================================== line 14: the brother's sad movie under the raining umbrella; Dad always left before the sad part
function broBed(t, o = {}) { kb(t, { lamp: 1, fill: [0.6, 1.6, 0.4], fi: 6, door: o.door ?? 0.26 }); into(KB, bro, TAB.g); sitOn(bro, 0.55, -0.35, 0.25, Object.assign(fx('sob', { smile: 0.35, look: [0, -0.6], head: [0, -0.25, 0], armL: { f: 1.1, o: 0.15, e: 1.3 }, armR: { f: 1.1, o: 0.15, e: 1.3 } }), o.face ?? {}), 0.42);
  const tp = face(bro).add(V(0.0, -0.4, 0.3)); TAB.g.position.copy(tp); TAB.g.lookAt(face(bro)); TAB.l.intensity = 4; bro.reach('R', tp.clone().add(V(0.12, -0.03, -0.02))); bro.reach('L', tp.clone().add(V(-0.12, -0.03, -0.02)));
  const hp = face(bro); hoverOver(t, KB, hp, bro.root.rotation.y, { rim: 0.7, floor: 0.35, ripples: 0, dy: -0.15 }); WET.bro.set(1); return hp; }
function L14a(t) { broBed(t); into(KB, mabel); mabel.at(1.25, 0, 0.35, -0.6).pose({ lie: 1, head: [-0.4, 0.2], lid: 0.4, earUp: 0.2 }); fov(40); shot(K(t, 'L14a'), V(-0.3, 1.5, 2.2), V(-0.25, 1.45, 1.95), V(0.55, 0.95, -0.35)); paint(KB.scene, cam); }
function L14b(t) { broBed(t, { face: { smile: 0.5, gape: 0.25, lid: 0.35 } }); fov(32); orbit(bro, 1.3 - 0.1 * K(t, 'L14b'), -0.1, 0.0, { ly: -0.05 }); paint(KB.scene, cam); }
function L14c(t) { const u = U(t, 'L14c'), k = ease(clamp(u / 1.6)); broBed(t, { door: 0.8 }); into(KB, dad); const p0 = V(-0.15, 0, 0.05), p1 = V(-0.6, 0, 0.55); fill.position.set(-1.2, 1.7, 1.6); fill.intensity = 7;
  dad.at(lerp(p0.x, p1.x, k), 0, lerp(p0.z, p1.z, k), lerp(-0.2, -0.75, k)).pose(Object.assign(fx('soft', { lid: 0.35, browIn: 0.9, brow: 0.9, smile: -0.1, tear: 0.7, look: [0.5, -0.1], head: [0.45, -0.05, 0] }), walkLegs(u * 7, 0.28 * (k < 0.98 ? 1 : 0))));
  fov(44); shot(K(t, 'L14c'), V(-1.55, 1.6, 2.05), V(-1.5, 1.58, 1.98), V(0.0, 1.1, -0.15)); paint(KB.scene, cam); }

export const S1 = { L01a, L01b, L02a, L02b, L03a, L03b, L03c, L03d, L04a, L04b, L04c, L05a, L05b, L05c, L06a, L06b, L07a, L07b, L07c, L07d, L07e, L08a, L09a, L09b, L09c, L10a, L10b, L11a, L11b, L11c, L12a, L12b, L13a, L13b, L14a, L14b, L14c };
