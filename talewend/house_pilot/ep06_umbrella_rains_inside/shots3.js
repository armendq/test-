// The Umbrella That Rains Inside: shots of lines 28 to 35 (the D in Dad's hand, moving day, the boy they called Drip (sepia), every allergy
// a sunset or soup, the board fills, Mr. Gleam writes his own name and wipes out the rule, everybody needs somewhere to rain, Sunday soup, the loop).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, bro, sis, mom, dad, boy, gleam, baker, mayor, town, mabel, UMB, PUD, puddle, WET, RULER, CHALK, SPONGE, TAB, BOWL1, BOWL2, SPOON, TISSUE, MBOX, fill, fill2,
  sitOn, walkLegs, face, orbit, fx, FX, inHand, KT, ktDay, TABLE_Y, DS, ds, SQ, sq, BOARD, BOARD_ROWS, boardRows, crowd, FAM, STAIR, stepY, stepZ } from './stage.js';
import { sh, holdUmb, hoverOver, hoverUmb, gleamAt, kid0, CAM0, LOOK0 } from './shots1.js';
import { family } from './shots2.js';
const sepia = (S, t) => { paint(S, cam, 1, SEPIA); memoryFrame(t); };

// ===================================================================================== line 28: that umbrella was Dad's: his hand closes on the D; moving day: he leans it by the stairs and it slides away
function L28a(t) { const u = U(t, 'L28a'), k = after(t, C.L28a + 0.25, 0.4); sq({ sunset: 0.15 }); crowd(t, { mood: (f, i) => fx('worry') }); family(t, { dad: fx('soft', { smile: 0.4, tear: 1, look: [0.4, 0.5], head: [0.2, 0.2, 0] }), bro: fx('soft', { smile: 0.3, tear: 1 }) }, { umb: 1, rain: 0.5 }); WET.dad.set(1); WET.bro.set(1);
  UMB.g.updateMatrixWorld(true); const G = UMB.g.localToWorld(V(0, 0.1, 0.04)); dad.reach('L', vlerp(dad.handPos('L'), G.clone().add(V(0.02, 0.06, 0.04)), k));
  fov(30); shot(K(t, 'L28a'), G.clone().add(V(0.05, 0.02, 0.62)), G.clone().add(V(0.04, 0.02, 0.52)), G.clone().add(V(0, 0.03, 0))); paint(SQ.scene, cam); }
function L28b(t) { const u = U(t, 'L28b'), sl = ease(seg(t, EV.slide - 0.1, EV.slide + 0.5)); ds(t, { boxes: true, open: 1, sun: 240, fill: [0.3, 1.7, 2.0], fi: 10 }); into(DS, dad);
  dad.at(0.3, 0, 1.0, -0.05).pose(fx('calm', { smile: 0.45, look: [0.3, -0.2], head: [-0.05, -0.05, 0], armL: { f: 0.3, o: 0.3, e: 0.5 }, armR: { f: 0.3, o: 0.3, e: 0.5 } }));
  into(DS, UMB); UMB.at(V(-0.12 - 0.5 * sl, 0.0, 0.55 - 0.85 * sl), V(0.22 * (1 - sl) - 0.9 * sl, 1 - 0.9 * sl, 0.05), 0).open(0).rim(0.3 + 0.7 * sl);
  fov(48); shot(K(t, 'L28b'), V(-0.05, 1.7, 2.85), V(-0.07, 1.68, 2.78), V(0.0, 1.05, 0.4)); paint(DS.scene, cam); }
// ===================================================================================== line 29 (sepia): when Dad was a boy, they called him Drip too: the boy under the same umbrella; the old board
function boyUnder(t, p = {}, o = {}) { sq(); BOARD.set([['DRIP', 1]]); into(SQ, boy); boy.at(...(o.at ?? [0.3, 0, 0.6]), o.ry ?? 0).pose(Object.assign(fx('sob', { smile: 0.1, look: [0, -0.2], head: [0, -0.1, 0] }), p)); WET.boy.set(1);
  hoverOver(t, SQ, face(boy), boy.root.rotation.y, { rim: 0.0, floor: 0.0, dy: -0.18, side: 0.22 }); boy.reach('R', UMB.g.position.clone().add(V(0, 0.08, 0))); }
function L29a(t) { const u = U(t, 'L29a'); boyUnder(t); crowd(t, { mood: (f, i) => fx('soft', { look: [0.3, 0] }), mayor: false, baker: false }); fov(36); orbit(boy, 2.0 - 0.15 * K(t, 'L29a'), 0.15, 0.05, { ly: -0.08 }); sepia(SQ.scene, t); }
function L29b(t) { const u = U(t, 'L29b'); sq(); BOARD.set([['DRIP', 1]]); BOARD.g.updateMatrixWorld(true); const w = BOARD.g.localToWorld(BOARD.WRITE(0, 1).add(V(-0.05, -0.12, 0))); fov(36); shot(K(t, 'L29b'), w.clone().add(V(0.55, 0.15, 1.6)), w.clone().add(V(0.52, 0.13, 1.45)), w); sepia(SQ.scene, t); }
// ===================================================================================== line 30: he carried it every day, so nobody would see (sepia); every allergy since was a sunset; or soup
function L30a(t) { const u = U(t, 'L30a'), k = lin(t, 'L30a'); boyUnder(t, Object.assign(fx('soft', { smile: 0.2, tear: 0.8, look: [0, 0] }), walkLegs(u * 8, 0.32)), { at: [-0.6 + 0.6 * k, 0, 1.5], ry: 0.9 }); crowd(t, { mood: (f, i) => fx('grin', { look: [0.6, 0] }), mayor: false, baker: false });
  fov(40); shot(K(t, 'L30a'), V(0.8, 1.4, 4.0), V(0.75, 1.4, 3.8), V(-0.1, 1.0, 1.4)); sepia(SQ.scene, t); }
function L30b(t) { const u = U(t, 'L30b'); boyUnder(t, fx('soft', { smile: 0.5, tear: 1, lid: 0.25, look: [0.6, 0], head: [0.3, 0, 0] }), { at: [0.1, 0, 1.6], ry: 0.6 }); into(SQ, town[1]); town[1].at(-0.75, 0, 2.15, 2.3).pose(fx('grin', { look: [0.4, -0.3] }));
  fov(32); orbit(boy, 1.35, 0.1, 0.03); sepia(SQ.scene, t); }
function L30c(t) { const u = U(t, 'L30c'), s = pulse(t, C.L30c + 0.95, 0.35); ktDay({ sunset: 1, sun: 190, hemi: 1.6, fill: [0.4, 1.7, -0.6], fi: 10, fi2: 3 }); into(KT, dad); dad.at(-0.5, 0, -1.7, 0.3).pose(fx('soft', { lid: 0.3 + 0.6 * s, smile: 0.35, browIn: 0.7, brow: 0.9, tear: 1, gape: 0.4 * s, look: [0.3, 0.1], head: [0.2, 0.05 - 0.3 * s, 0], armR: { f: 0.8, o: 0.2, e: 1.6 } }));
  const tp = face(dad).add(V(0.28, -0.24, 0.08)); dad.reach('R', tp); inHand(dad, 'R', TISSUE, V(0.2, 1, 0.3)); fov(40); shot(K(t, 'L30c'), V(0.0, 1.62, -0.15), V(-0.03, 1.62, -0.25), V(-0.45, 1.5, -1.7)); paint(KT.scene, cam); }
function L30d(t) { const u = U(t, 'L30d'); ktDay({ fill: [0.2, 1.6, 1.4], fi: 11 }); into(KT, dad, BOWL1); dad.at(0.0, -0.36, -0.75, 0).pose(fx('soft', { lid: 0.35, smile: 0.4, browIn: 0.8, brow: 0.9, tear: 1, look: [0, -0.8], head: [0, -0.35, 0], armR: { f: 1.0, o: 0.1, e: 1.4 } })); WET.dad.set(0.6);
  BOWL1.position.set(0.0, TABLE_Y, -0.3); inHand(dad, 'R', SPOON, V(0.1, 0.6, 0.6)); fov(36); shot(K(t, 'L30d'), V(0.18, 1.5, 0.75), V(0.15, 1.46, 0.65), V(0.0, 1.0, -0.55)); paint(KT.scene, cam); }
// ===================================================================================== lines 31 to 33: the board fills; Mr. Gleam writes his own name last and wipes out the rule
function boardAt(t, n, o = {}) { sq({ sunset: o.sunset ?? 0 }); BOARD.set(boardRows(n), o.erase ?? 0); BOARD.g.updateMatrixWorld(true); return BOARD.g.localToWorld(V(0, 1.62, 0)); }
function writer(t, f, i, n, u) { const w = BOARD.g.localToWorld(BOARD.WRITE(i, n).add(V(0.34 + 0.03 * Math.sin(u * 14), 0.03 * Math.sin(u * 9), 0.06))); into(SQ, f); const ry = BOARD.g.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
  f.at(w.x + 0.5 * c + 0.4 * sn, 0, w.z - 0.5 * sn + 0.4 * c, ry - 0.45); f.pose(fx('soft', { smile: 0.5, tear: 0.8, look: [-0.4, 0], head: [-0.25, 0, 0] })); f.reach('R', w); inHand(f, 'R', CHALK, V(-0.3, 0.6, -1)); return w; }
function L31a(t) { const u = U(t, 'L31a'), c = boardAt(t, 4); crowd(t, { mood: 'worry' }); writer(t, gleam, 3, 4, u); gleam.pose(fx('smug', { smile: 0.5, look: [-0.7, 0], head: [-0.55, 0, 0] })); writer(t, gleam, 3, 4, u);
  const g = face(gleam); fov(38); shot(K(t, 'L31a'), g.clone().add(V(0.35, 0.0, 2.3)), g.clone().add(V(0.3, 0.0, 2.15)), g.clone().add(V(-0.35, -0.2, 0))); paint(SQ.scene, cam); }
function L31b(t) { const u = U(t, 'L31b'), c = boardAt(t, 4); const w = BOARD.g.localToWorld(BOARD.WRITE(3, 4)); fov(36); shot(K(t, 'L31b'), w.clone().add(V(0.4, -0.05, 1.35)), w.clone().add(V(0.38, -0.06, 1.22)), w.clone().add(V(0.05, -0.18, 0))); paint(SQ.scene, cam); }
function L32a(t) { const u = U(t, 'L32a'), k = ease(clamp(u / 0.8)), c = boardAt(t, 4); crowd(t, { mood: 'wide', baker: false }); gleamAt(t, -0.4, -0.3, 0.7, fx('wide', { look: [-0.7, 0], head: [-0.4, 0, 0] }), { ruler: false });
  into(SQ, baker); const w = writer(t, baker, 4, 5, u); baker.root.position.add(V(0.5 * (1 - k), 0, 0.6 * (1 - k))); baker.pose(Object.assign(fx('soft', { smile: 0.6, tear: 0.8, look: [-0.6, 0], head: [-0.4, 0, 0] }), walkLegs(u * 8, 0.3 * (1 - k)))); baker.reach('R', vlerp(face(baker).add(V(0.2, -0.3, 0.2)), w, k)); inHand(baker, 'R', CHALK, V(-0.3, 0.6, -1));
  fov(40); shot(K(t, 'L32a'), V(-0.3, 1.65, 2.2), V(-0.35, 1.63, 2.05), c.clone().add(V(0.55, -0.35, 0.3))); paint(SQ.scene, cam); }
function L32b(t) { const u = U(t, 'L32b'), c = boardAt(t, 5); const w = BOARD.g.localToWorld(BOARD.WRITE(4, 5)); fov(36); shot(K(t, 'L32b'), w.clone().add(V(0.4, -0.05, 1.35)), w.clone().add(V(0.38, -0.06, 1.22)), w.clone().add(V(0.05, -0.18, 0))); paint(SQ.scene, cam); }
function L32c(t) { const u = U(t, 'L32c'), c = boardAt(t, 6, { sunset: 0.4 }); crowd(t, { mood: 'soft', mayor: false, baker: false }); writer(t, mayor, 5, 6, u); mayor.pose(fx('sob', { smile: 0.4, look: [-0.7, 0], head: [-0.55, 0, 0] })); writer(t, mayor, 5, 6, u);
  fov(36); orbit(mayor, 1.9, -0.55, 0.05, { off: V(-0.2, -0.1, 0) }); paint(SQ.scene, cam); }
function L32d(t) { const u = U(t, 'L32d'), c = boardAt(t, 13, { sunset: 1 }); crowd(t, { mood: (f, i) => fx('soft', { smile: 0.6, tear: 1, look: [-0.4, 0.1] }) }); gleamAt(t, -0.55, -0.35, 0.6, fx('worry', { look: [-0.7, 0.2], head: [-0.4, 0.1, 0] }), { ruler: false });
  fov(42); shot(K(t, 'L32d'), V(0.4, 2.0, 3.4), V(0.3, 1.95, 3.1), c.clone().add(V(0.6, -0.2, 0.3))); paint(SQ.scene, cam); }
function L33a(t) { const u = U(t, 'L33a'), w = Math.sin(u * 22) * 0.5 + 0.5; boardAt(t, 13, { sunset: 1 }); crowd(t, { mood: 'soft' }); gleamAt(t, -0.55, -0.35, 0.3, fx('wobble', { gape: 0.12 * w, open: 0.3 * w, look: [-0.2, 0], tear: 0.6 * K(t, 'L33a'), head: [-0.1, 0.0, 0.02 * sh(u)] }), { ruler: false }); inHand(gleam, 'R', RULER, V(0, -1, 0.2));
  fov(32); orbit(gleam, 1.5 - 0.15 * K(t, 'L33a'), 0.1, 0.0); paint(SQ.scene, cam); }
function L33b(t) { const u = U(t, 'L33b'), c = boardAt(t, 14, { sunset: 1 }); crowd(t, { mood: 'soft' }); writer(t, gleam, 13, 14, u); gleam.pose(fx('sob', { smile: 0.3, look: [-0.7, 0], head: [-0.5, 0, 0] })); writer(t, gleam, 13, 14, u);
  const w = BOARD.g.localToWorld(BOARD.WRITE(13, 14).add(V(0.05, -0.12, 0))), nn = V(Math.sin(BOARD.g.rotation.y), 0, Math.cos(BOARD.g.rotation.y)); fov(38); shot(K(t, 'L33b'), w.clone().add(nn.clone().multiplyScalar(1.9)), w.clone().add(nn.clone().multiplyScalar(1.75)), w); paint(SQ.scene, cam); }
function L33c(t) { const u = U(t, 'L33c'), e = ease(seg(t, EV.erase, EV.erase + 0.9)), c = boardAt(t, 14, { sunset: 1, erase: e }); crowd(t, { mood: (f, i) => fx('laugh', { joy: 0, smile: 1, gape: 0.5, tear: 1 }) });
  into(SQ, gleam); const ry = BOARD.g.rotation.y, top = BOARD.g.localToWorld(V(-0.55 + 1.1 * e, 2.28, 0.07)); gleam.at(top.x + 0.25, 0, top.z + 0.55, ry + 0.3).pose(fx('laugh', { joy: 0, smile: 1, gape: 0.5, tear: 1, look: [-0.5, 0.4], head: [-0.3, 0.25, 0], armR: { f: 2.6, o: 0.3, e: 0.3 } })); gleam.reach('R', top); inHand(gleam, 'R', SPONGE, V(0, 0, 1));
  fov(40); shot(K(t, 'L33c'), V(c.x + 1.1, 1.85, c.z + 2.6), V(c.x + 1.0, 1.85, c.z + 2.4), c.clone().add(V(0.25, 0.25, 0))); paint(SQ.scene, cam); }
// ===================================================================================== line 34 (the share moment): everybody needs somewhere to rain: the family and Mr. Gleam under the one umbrella at sunset
function L34a(t) { const u = U(t, 'L34a'); sq({ sunset: 1 }); BOARD.set(boardRows(14), 1); crowd(t, { mood: (f, i) => fx('laugh', { joy: 0, smile: 1, gape: 0.5, tear: 1 }) });
  family(t, { bro: fx('laugh', { joy: 0, smile: 1, gape: 0.5, tear: 1 }), dad: fx('laugh', { joy: 0, smile: 1, gape: 0.6, tear: 1 }), mom: fx('soft', { smile: 0.8, tear: 1 }), sis: fx('laugh'), kid: fx('soft', { smile: 0.8, tear: 0.6, look: [-0.5, 0.4] }) }, { umb: 1, rain: 0.7 }); WET.dad.set(1); WET.bro.set(1);
  gleamAt(t, 0.75, 0.15, -0.7, fx('laugh', { joy: 0, smile: 1, gape: 0.5, tear: 1, look: [-0.4, 0] }), { ruler: false }); fov(40); shot(K(t, 'L34a'), V(0.55, 1.55, 3.4), V(0.5, 1.55, 3.15), V(0.4, 1.45, 0.3)); paint(SQ.scene, cam); }
// ===================================================================================== line 35: Sunday: Dad and Drip under the same umbrella with soup and a sad movie; the last picture = frame 0 (the loop)
function sunday(t, o = {}) { ktDay({ fill: [0.2, 1.7, 2.2], fi: 11 }); into(KT, dad, bro, BOWL1, BOWL2, TAB.g); const u = t * 2;
  sitOn(dad, -0.32, -0.82, 0, fx('laugh', Object.assign({ joy: 0, smile: 1, gape: 0.45 + 0.15 * Math.sin(u * 3), tear: 1, look: [0.2, -0.5], head: [0.1, -0.15, 0.05] }, o.dad ?? {})), 0.47);
  sitOn(bro, 0.32, -0.82, 0, fx('laugh', Object.assign({ joy: 0, smile: 1, gape: 0.4 + 0.15 * Math.sin(u * 3 + 1), tear: 1, look: [-0.2, -0.5], head: [-0.1, -0.15, -0.05] }, o.bro ?? {})), 0.47);
  BOWL1.position.set(-0.3, TABLE_Y, -0.35); BOWL2.position.set(0.3, TABLE_Y, -0.35); TAB.g.position.set(0, TABLE_Y + 0.1, -0.05); TAB.g.rotation.set(-0.35, PI, 0); TAB.l.intensity = 2;
  inHand(dad, 'R', SPOON, V(0.1, 0.6, 0.6)); WET.dad.set(1); WET.bro.set(1); hoverOver(t, KT, vlerp(face(dad), face(bro), 0.5), 0, { rim: 0.6, floor: TABLE_Y, side: 0.0, dy: -0.1, back: -0.42, ripples: 0 }); }
function L35a(t) { sunday(t); fov(40); shot(K(t, 'L35a'), V(0.1, 1.65, 2.5), V(0.08, 1.6, 2.3), V(0.0, 1.2, -0.7)); paint(KT.scene, cam); }
function L35b(t) { sunday(t); fov(36); const m = vlerp(face(dad), face(bro), 0.5); shot(K(t, 'L35b'), V(m.x + 0.4, m.y + 0.05, m.z + 2.15), V(m.x + 0.38, m.y + 0.05, m.z + 2.0), m.clone().add(V(0, -0.05, 0))); paint(KT.scene, cam); }
function L35c(t) { sunday(t, { dad: { look: [0.5, 0], head: [0.3, 0, 0] }, bro: { look: [-0.5, 0], head: [-0.3, 0, 0] } }); fov(38); shot(K(t, 'L35c'), V(-0.55, 1.55, 1.45), V(-0.5, 1.53, 1.35), V(0.0, 1.25, -0.7)); paint(KT.scene, cam); }
// THE LAST PICTURE: the narrator takes the umbrella over herself in front of the table (Dad and Drip at the table's ends with their soup); the camera settles into frame 0's place
function L35d(t) { const u = U(t, 'L35d'), k = ease(clamp(u / 1.35)); ktDay({ fill: [0.4, 1.5, 2.3], fi: 12, fill2: [-0.8, 2.0, 1.6], fi2: 7 }); kid0(t);
  into(KT, dad, bro, BOWL1, BOWL2); sitOn(dad, -1.25, -0.2, 0.9, fx('laugh', { joy: 0, smile: 1, gape: 0.4, tear: 1 }), 0.47); sitOn(bro, 1.25, -0.2, -0.9, fx('laugh', { joy: 0, smile: 1, gape: 0.4, tear: 1 }), 0.47); BOWL1.position.set(-0.75, TABLE_Y, -0.15); BOWL2.position.set(0.75, TABLE_Y, -0.15);
  fov(lerp(46, 42, k)); aim(cam, vlerp(V(0.1, 1.25, 3.3), CAM0.clone().add(V(0, 0, 0.12)), k), vlerp(V(0.0, 1.15, 0.6), LOOK0, k)); paint(KT.scene, cam); }

export const S3 = { L28a, L28b, L29a, L29b, L30a, L30b, L30c, L30d, L31a, L31b, L32a, L32b, L32c, L32d, L33a, L33b, L33c, L34a, L35a, L35b, L35c, L35d };
