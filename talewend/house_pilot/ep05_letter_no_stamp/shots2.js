// The Letter With No Stamp: shots of lines 12 to 22 (the mail slot, Mrs. Pry's threat, sold out, Saturday on the post office steps, the tongs,
// the crayon stamp, the night before, "I licked it", her own rule, the letter delivers itself, it opens for Mom).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, momN, dad, dadN, pry, mayor, town, mabel, LT, LT3, ENV, PILE, NOTE, CRAY, SCISSORS, TONGS, LUNCH, CHAIR, REPORT, fill, fill2, fill3, ltGold, letterAt, faceTo, inHand, tongsTo,
  sitOn, walkLegs, inBed, face, orbit, fx, FX, KB, kb, PILLOW, DS, ds, SLOT, PO, POS, seatTown } from './stage.js';

const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));
const qE = (e) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...e));
// ===================================================================================== line 12: one morning our mail slot lifted: two eyes
function L12a(t) { const k = after(t, EV.slot - 0.1, 0.3); ds(t, { lift: k, eyes: after(t, EV.slot + 0.25, 0.2), fill: [0.3, 1.4, 1.6], fi: 9 }); into(DS, mabel); const u = U(t, 'L12a');
  mabel.at(-0.72, 0, 1.75, 0.5).pose({ sit: 1, head: [-0.25, 0.3], roll: 0.25 * k, earUp: 0.3 + 0.6 * k, lid: 0.15, wide: 0.6 * k, tail: -0.2, brow: 1 });
  fov(36); shot(K(t, 'L12a'), V(0.0, 1.15, -0.25), V(0.0, 1.1, 0.3), V(0.0, 0.92, 2.95)); paint(DS.scene, cam); }
function L12b(t) { const u = U(t, 'L12b'); ds(t, { lift: 1, eyes: 1, lookX: Math.sin(u * 7), fill: [0.2, 1.1, 2.0], fi: 9 }); fov(26); shot(K(t, 'L12b'), V(0.03, 1.02, 1.7), V(0.02, 1.0, 1.85), V(0.0, 0.98, 2.95)); paint(DS.scene, cam); }
function L12c(t) { const u = U(t, 'L12c'), sn = Math.max(...EV.sniff.map((a) => pulse(t, a - 0.05, 0.25))); ds(t, { lift: 1, eyes: 1, lookX: 0.6 * Math.sin(u * 5), fill: [0.0, 1.6, -0.2], fi: 7, fill2: [0.3, 1.2, -0.6], fi2: 3 }); into(DS, kid, sis);
  kid.at(0.36, 0, 1.75, PI + 0.1).pose(fx('wide', { head: [0.3 * Math.sin(u * 2.5), 0, 0], look: [-0.6, 0], gape: 0.25, lean: -0.05 })); sis.at(-0.36, 0, 1.8, PI - 0.08).pose(fx('gasp', { head: [0.12, 0.12, 0], look: [0.3, 0.2] }));
  const p = face(kid).add(V(0, -0.42, -0.22)); letterAt(DS, p.clone().add(V(0, 0.015 * sh(u), 0)), faceTo(p, V(0, 1.2, -1.5), 'back', 0.1), { side: 'back', rim: 1, gold: 1.5, s: 1.05 }); kid.reach('L', p.clone().add(V(-0.17, 0, 0))); kid.reach('R', p.clone().add(V(0.17, 0.02, 0)));
  fov(38); shot(K(t, 'L12c'), V(0.0, 1.32, -1.5), V(0.0, 1.3, -1.3), V(0.0, 1.05, 1.9)); paint(DS.scene, cam); }
// ===================================================================================== line 13: "Hide it, and I read all your mail. Every report card."
function L13a(t) { const u = U(t, 'L13a'), wag = Math.sin(u * 11); ds(t, { open: 1, fill: [0.2, 1.7, 1.6], fi: 5, fill2: [-0.4, 1.3, 1.9], fi2: 2 }); into(DS, pry);
  pry.at(0.0, 0, 3.3, PI).pose(fx('stern', { head: [0, -0.08, 0.04 * wag], look: [0, -0.2], gape: 0.25 + 0.3 * Math.max(0, Math.sin(u * 9)), armR: { f: 2.2, o: 0.25 + 0.12 * wag, e: 1.3 }, lean: 0.08 }));
  fov(34); orbit(pry, 2.45 - 0.2 * K(t, 'L13a'), 0.05, 0.02); paint(DS.scene, cam); }
function L13b(t) { const u = U(t, 'L13b'); ds(t, { open: 0, sun: 60, hemi: 2.9, fill: [0.5, 2.4, 2.75], fi: 2.2, fill2: [0.6, 1.4, 2.4], fi2: 0 }); into(DS, dad, mom, bro, kid, sis);
  dad.at(0.82, 0, 0.1, -0.08).pose(fx('wide', { head: [0, -0.05, 0], gape: 0.3 })); mom.at(0.16, 0, 0.2, 0.08).pose(fx('wide', { gape: 0.15, brow: 1.2 })); bro.at(0.3, 0.57, -1.17, 0.05).pose(fx('gasp', { gape: 0.5, head: [0, -0.15, 0] }));
  kid.at(0.74, 0, 0.9, -0.05).pose(fx('wide', { gape: 0.2, armL: { f: 0.3, o: 0.2, e: 2.2 }, armR: { f: 0.3, o: 0.2, e: 2.2 } })); sis.at(0.2, 0, 0.95, 0.05).pose(fx('grin', { wide: 0.7, gape: 0.25, head: [0, 0.2, 0] }));
  const p = face(kid).add(V(0, -0.42, 0.2)); letterAt(DS, p, faceTo(p, V(0.5, 1.4, 3), 'back', 0.08), { side: 'back', rim: 1, gold: 0.5, s: 0.9 });
  fov(46); shot(K(t, 'L13b'), V(0.45, 1.5, 2.88), V(0.46, 1.48, 2.78), V(0.48, 1.2, 0.5)); paint(DS.scene, cam); }
function L13c(t) { const u = U(t, 'L13c'), k = after(t, C.L13c + 0.8, 0.2); ds(t, { open: 0, sun: 150, fill: [0.6, 1.8, 2.4], fi: 4.5 }); into(DS, bro, REPORT);
  bro.at(0.6, 0, 0.2, 0).pose(fx('wide', { brow: 1.8, gape: 0.2, round: 1, smile: -0.3, head: [0, 0, 0.03 * sh(u)], look: [0.4 * Math.sin(u * 6), 0], shrug: 1.2 * k }));
  const p = face(bro).add(V(-0.02, -0.52 - 0.15 * k, 0.22 - 0.5 * k)); REPORT.position.copy(p); REPORT.rotation.set(-0.1, 0, 0.08 - 0.3 * k); bro.reach('R', p.clone().add(V(-0.1, -0.05, 0))); bro.reach('L', p.clone().add(V(0.1, -0.05, 0)));
  fov(34); orbit(bro, 2.45, 0.0, -0.14, { ly: -0.24 }); paint(DS.scene, cam); }
// ===================================================================================== line 14: she sold the only stamps in town; for us, she was sold out
function pryCounter(t, o = {}) { look.vig = 0; into(PO, pry, PO.sheet); const u = t * 3; pry.at(-1.8, 0.75, -2.5, 0).pose(Object.assign(fx('smug', { head: [0.05, 0, 0.04 * Math.sin(u)], look: [0, 0] }), o.face ?? {}));
  const sp = V(-1.42, 2.08, -2.2); PO.sheet.position.copy(sp); PO.sheet.rotation.set(0, 0, 0.1 + 0.05 * Math.sin(u * 1.3)); PO.sheet.visible = o.sheet ?? true; pry.reach('L', sp.clone().add(V(0.02, -0.14, -0.02)), 0.3); into(PO, fill); fill.position.set(-1.7, 2.3, -1.3); fill.intensity = 5; }
function L14a(t) { pryCounter(t); fov(34); shot(K(t, 'L14a'), V(-1.7, 2.22, 1.3), V(-1.72, 2.22, 0.95), V(-1.78, 2.2, -1.9)); paint(PO.scene, cam); }
function L14b(t) { look.vig = 0; const u = U(t, 'L14b'), k = after(t, C.L14b + 0.35, 0.2); into(PO, dad, kid, fill, fill2); dad.at(-1.62, 0.75, -1.08, PI + 0.06).pose(fx(k > 0.5 ? 'worry' : 'soft', { head: [0, -0.05, 0], brow: 1.2, gape: 0.25 * k, armR: { f: 1.5, o: 0.1, e: 1.2 } }));
  kid.at(-1.98, 0.75, -1.42, PI - 0.08).pose(fx('worry', { head: [0, 0.2, 0], look: [0, 0.3], wide: 0.6 })); fill.position.set(-1.8, 2.3, -2.3); fill.intensity = 6; fill2.position.set(-1.6, 2.0, -2.0); fill2.intensity = 4;
  fov(46); shot(lin(t, 'L14b'), V(-1.86, 2.3, -3.6), V(-1.86, 2.28, -3.48), V(-1.86, 1.86, -1.3)); paint(PO.scene, cam); }
function L14c(t) { const k = eout(seg(t, EV.sign - 0.1, EV.sign + 0.05)), bnc = pulse(t, EV.sign + 0.05, 0.25); pryCounter(t, { sheet: false, face: { smile: 0.9, lid: 0.5 } }); PO.sold.rotation.x = -1.62 * (1 - k) + 0.25 * bnc;
  fov(30); shot(K(t, 'L14c'), V(-1.75, 2.35, 0.75), V(-1.76, 2.35, 0.6), V(-1.8, 2.34, -1.8)); paint(PO.scene, cam); }
// ===================================================================================== the family on the post office steps (stage left, cheated out toward the town)
export function family(t, o = {}) { const m = o.mood ?? 'worry', hx = o.hx ?? 0.35, hy = o.hy ?? 0.1, who = o.who ?? [mom, dad, bro, sis, mabel]; into(PO, ...who); const u = t * 2;
  if (who.includes(mom)) mom.at(...(o.momAt ?? POS.mom), 0.2).pose(Object.assign(fx(m, { head: [hx, hy, 0], look: [0.5, 0.2] }), o.mom ?? {}));
  if (who.includes(dad)) dad.at(...(o.dadAt ?? POS.dad), 0.2).pose(Object.assign(fx(m, { head: [hx, hy - 0.05, 0], look: [0.5, 0.1] }), o.dad ?? {}));
  if (who.includes(bro)) bro.at(...POS.bro, 0.25).pose(Object.assign(fx(m, { head: [hx + 0.1, hy, 0], look: [0.6, 0.1] }), o.bro ?? {}));
  if (who.includes(sis)) sis.at(...(o.sisAt ?? POS.sis), 0.2).pose(Object.assign(fx(o.sisMood ?? 'calm', { head: [hx, hy + 0.2, 0], look: [0.5, 0.4], smile: 0.4 }), o.sis ?? {}));
  if (who.includes(mabel)) mabel.at(...POS.mabel, 0.5).pose(Object.assign({ sit: 1, head: [0.3, 0.45], earUp: 0.5, lid: 0.15, tail: 0.3, wag: Math.sin(t * 9) * 0.3, brow: 1 }, o.mabel ?? {})); }
// the narrator on the landing with the letter at her chest
export function kidStage(t, p = {}, o = {}) { into(PO, kid); kid.at(...(o.at ?? POS.kid), o.ry ?? 0.1).pose(Object.assign(fx('worry', { head: [0.2, 0.1, 0], look: [0.4, 0.2] }), p)); if (o.letter === false) return null;
  const q = face(kid).add(V(0, -0.42, 0.2)); letterAt(PO, q, faceTo(q, V(0, 2.0, 4), 'back', 0.06), Object.assign({ side: 'back', rim: 1, gold: 0.8, s: 0.95 }, o.lt ?? {})); kid.reach('L', q.clone().add(V(0.16, 0, 0))); kid.reach('R', q.clone().add(V(-0.16, 0.02, 0))); return q; }
// Mrs. Pry on the landing; the letter in her tongs at tip (front or back toward the town)
export function pryStage(t, p = {}, o = {}) { into(PO, pry); pry.at(...(o.at ?? POS.pry), o.ry ?? -0.08).pose(Object.assign(fx('smug', { head: [-0.1, 0.05, 0], look: [-0.3, 0] }), p)); if (o.tip) { pry.reach('L', o.tip.clone().add(o.grip ?? V(-0.1, -0.52, 0.02))); tongsTo(pry, 'L', o.tip);
    if (o.letter !== false) letterAt(PO, o.tip.clone().add(V(0, 0.1, 0.0)), faceTo(o.tip, o.to ?? V(0.4, 2.2, 5), 'front', o.roll ?? 0.08), Object.assign({ side: 'back', rim: 1, gold: 0.8, s: 1.1 }, o.lt ?? {})); } }
const TIP_HI = V(0.98, 2.72, -0.82), TIP_MID = V(0.02, 2.02, -0.72);
// ===================================================================================== line 15: Saturday, the whole town brought chairs; I carried my letter up the steps myself
function L15a(t) { look.vig = 0; const u = U(t, 'L15a'); seatTown(t, { mood: 'grin', bob: 1.2 }); family(t, { mood: 'worry' }); pryStage(t, { smile: 0.8 }, { tip: V(0.95, 1.9, -0.7), letter: false, grip: V(-0.12, -0.4, 0.02) });
  kidStage(t, fx('worry', { head: [0, 0.2, 0], look: [0, 0.4] }), { at: [-0.3, 0, 0.75], ry: PI, lt: { s: 0.9 } });
  fov(40); shot(K(t, 'L15a'), V(-0.4, 2.9, 7.2), V(-0.45, 2.75, 6.6), V(-0.6, 1.5, -0.6)); paint(PO.scene, cam); }
function L15b(t) { look.vig = 0; seatTown(t, { mood: (f, i) => (i % 3 ? FX.grin : FX.laugh), bob: 1.6, lookY: 0.08 }); fov(38); shot(K(t, 'L15b'), V(-0.9, 2.2, -0.9), V(-0.6, 2.1, -0.7), V(-0.2, 1.05, 2.4)); paint(PO.scene, cam); }
function L15c(t) { look.vig = 0; const u = U(t, 'L15c'), k = lin(t, 'L15c'); seatTown(t, { mood: 'grin', bob: 0.6 }); const z = 0.55 - 0.8 * k, y = z > 0.32 ? 0 : z > -0.04 ? 0.25 : z > -0.4 ? 0.5 : 0.75;
  kidStage(t, Object.assign(fx('worry', { head: [0, 0.22, 0], look: [0, 0.5], brow: 0.8, browIn: 0.6, smile: -0.2 }), walkLegs(u * 10, 0.45)), { at: [-0.3, y, z], ry: PI, lt: { s: 0.95 } });
  const q = face(kid).add(V(0, -0.42, -0.2)); LT.at(q, faceTo(q, V(0.4, 2.6, -2), 'back', 0.06)); ltGold.position.copy(q); kid.reach('L', q.clone().add(V(-0.16, 0, 0))); kid.reach('R', q.clone().add(V(0.16, 0.02, 0)));
  into(PO, fill); fill.position.set(0.2, 2.2, -1.2); fill.intensity = 7; fov(40); shot(k, V(0.35, 2.5, -1.75), V(0.3, 2.42, -1.7), V(-0.3, 1.25, 0.3), V(-0.3, 1.6, -0.25)); paint(PO.scene, cam); }
function L15d(t) { look.vig = 0; const u = U(t, 'L15d'); kidStage(t, { lid: 0.15, brow: 0.2, browIn: -0.5, smile: -0.2, head: [0, 0.1, 0], look: [0, 0.1] }, { ry: 0 }); fov(34); orbit(kid, 2.25 - 0.2 * K(t, 'L15d'), 0.04, 0.0, { ly: -0.1 }); paint(PO.scene, cam); }
// ===================================================================================== line 16: Mrs. Pry raised it in her tongs. "No stamp," she sang. Then she stopped.
function L16a(t) { look.vig = 0; const u = U(t, 'L16a'), k = ease(clamp(u / 0.9)); seatTown(t, { mood: 'grin', bob: 0.8 }); family(t, { mood: 'worry' });
  const tip = vlerp(V(-0.12, 1.86, -0.68), TIP_MID.clone().add(V(0.3, 0.3, 0)), k); pryStage(t, { smile: 0.9, lid: 0.4, head: [-0.25, -0.1, 0], look: [-0.5, -0.3] }, { tip, lt: { s: 1.0 } });
  kid.at(...POS.kid, 0.25); into(PO, kid); kid.pose(fx('worry', { head: [0.3, 0.25, 0], look: [0.5, 0.4], armL: { f: 1.2 * (1 - k) + 0.3, o: 0.2, e: 0.6 }, armR: { f: 1.2 * (1 - k) + 0.3, o: 0.2, e: 0.6 } }));
  fov(36); shot(K(t, 'L16a'), V(0.55, 2.42, 3.3), V(0.5, 2.38, 3.0), V(0.0, 1.98, -0.9)); paint(PO.scene, cam); }
function L16b(t) { look.vig = 0; const u = U(t, 'L16b'), k = eout(clamp(u / 0.4)); const tip = vlerp(TIP_MID.clone().add(V(0.3, 0.3, 0)), TIP_HI, k); pryStage(t, { smile: 1, joy: k > 0.6 ? 1 : 0, gape: 0.4, head: [0.25, 0.25, 0], look: [0.6, 0.6] }, { tip, lt: { s: 1.2, gold: 1.4 }, ry: 0 });
  fov(34); shot(K(t, 'L16b'), V(0.75, 2.2, 3.0), V(0.75, 2.3, 2.7), V(0.72, 2.42, -0.9)); paint(PO.scene, cam); }
function L16c(t) { look.vig = 0; const u = U(t, 'L16c'), s = Math.sin((t - EV.sing) * 9); pryStage(t, { joy: 1, smile: 1, gape: 0.55 + 0.35 * Math.max(0, s), round: 0.3, brow: 1.2, head: [0.1 * Math.sin(u * 4), 0.22, 0.1 * Math.sin(u * 4)], lean: -0.08 }, { tip: TIP_HI.clone().add(V(0.03 * Math.sin(u * 4), 0, 0)), lt: { s: 1.2, gold: 1.4 }, ry: 0 });
  fov(34); orbit(pry, 2.5, 0.12, 0.08, { off: V(0.2, 0.12, 0) }); paint(PO.scene, cam); }
function L16d(t) { look.vig = 0; const u = U(t, 'L16d'), k = eout(clamp(u / 0.18)); const tip = vlerp(TIP_HI, V(0.92, 2.5, -0.7), k); pryStage(t, fx('gasp', { brow: 2.2, gape: 0.5, round: 1, head: [0.3 * k, 0.12, 0], look: [0.9, 0.5] }), { tip, lt: { side: 'front', stamp: 1, s: 1.2, gold: 1.4 }, ry: 0, to: V(0.5, 2.3, 5), roll: -0.1 });
  fov(34); orbit(pry, 2.4, 0.12, 0.06, { off: V(0.2, 0.1, 0), k: lin(t, 'L16d') }); paint(PO.scene, cam); }
// ===================================================================================== line 17: in the corner sat a stamp. Wobbly. Purple. Mabel's face.
function stampUp(t, u, o = {}) { look.vig = 0; const tip = V(0.92, 2.5, -0.7); pryStage(t, fx('gasp', { brow: 2.2, gape: 0.4, round: 1, head: [0.3, 0.12, 0], look: [0.9, 0.5] }), { tip, lt: { side: 'front', stamp: 1, s: 1.2, gold: 1.4 }, ry: 0, to: o.to ?? V(0.9, 2.6, 5), roll: o.roll ?? -0.06 }); LT.g.updateMatrixWorld(true); return LT.stamps[0].getWorldPosition(V(0, 0, 0)); }
function L17a(t) { const u = U(t, 'L17a'), sp = stampUp(t, u); fov(30); const c = LT.g.getWorldPosition(V(0, 0, 0)); shot(K(t, 'L17a'), c.clone().add(V(0.02, 0.0, 1.5)), sp.clone().add(V(0.0, 0.0, 0.62)), c, sp); paint(PO.scene, cam); }
function L17b(t) { const u = U(t, 'L17b'), sp = stampUp(t, u, { to: V(0.92, 2.6, 6), roll: 0 }); fov(30); shot(K(t, 'L17b'), sp.clone().add(V(0.0, 0.0, 0.34)), sp.clone().add(V(0.0, 0.0, 0.27)), sp); paint(PO.scene, cam); }
function L17c(t) { look.vig = 0; const u = U(t, 'L17c'); into(PO, mabel, fill); mabel.at(-0.55, 0, 0.75, 0.05).pose({ sit: 1, head: [0.0, -0.45], roll: 0.24 * Math.sin(u * 3.2), earUp: 0.9, lid: 0.1, tongue: 1, tail: 0.6, wag: Math.sin(u * 15) * 0.8, brow: 1 });
  fill.position.set(-0.5, 0.8, 2.2); fill.intensity = 6; fov(34); const h = mabel.head.getWorldPosition(V(0, 0, 0)); shot(K(t, 'L17c'), V(h.x, h.y + 0.06, h.z + 1.6), V(h.x, h.y + 0.05, h.z + 1.4), V(h.x, h.y - 0.04, h.z)); paint(PO.scene, cam); }
// ===================================================================================== line 18: my sister drew it in the night, so it wouldn't be lonely
function sisDraws(t, u, o = {}) { kb(t, { lamp: 1, fill: [1.3, 1.5, -1.5], fi: 8 }); into(KB, kidN, sis, CRAY); inBed(kidN, 0.86, 0.3, -0.85, fx('sleep', { sitUp: 0.1, open: 0.25, head: [0.3, 0, 0] }));
  const lp = V(0.38, 0.705, -1.72); letterAt(KB, lp, [0.12, PI / 2 + 0.25, 0], { side: 'front', rim: 0.8, gold: 1.4, s: 1.15, stamp: 1, stampK: o.k ?? 1 });
  sis.at(-0.08, 0, -1.7, PI / 2).pose(Object.assign(fx('soft', { lean: 0.35, head: [0, -0.3, 0], look: [0, -0.7], tongue: o.tongue ?? 1, tongueSide: 1 }), o.face ?? {}));
  LT.g.updateMatrixWorld(true); const sp = LT.stamps[0].getWorldPosition(V(0, 0, 0)), hp = sp.clone().add(V(-0.03 + 0.012 * Math.sin(u * 23) * (o.scrib ?? 1), 0.12, 0.012 * Math.cos(u * 19) * (o.scrib ?? 1))); sis.reach('R', hp.clone().add(V(-0.02, 0.05, 0)), 0.2); KB.scene.add(CRAY); CRAY.position.copy(hp); CRAY.quaternion.setFromUnitVectors(V(0, 1, 0), sp.clone().sub(hp).normalize()); CRAY.position.copy(sp.clone().add(hp.clone().sub(sp).normalize().multiplyScalar(0.19))); return sp; }
function L18a(t) { const u = U(t, 'L18a'); sisDraws(t, u, { k: clamp(0.15 + u / 1.2) }); fov(36); shot(K(t, 'L18a'), V(1.85, 1.3, -1.35), V(1.7, 1.25, -1.42), V(0.12, 0.86, -1.72)); paint(KB.scene, cam); }
function L18b(t) { const u = U(t, 'L18b'); sisDraws(t, u, { k: 1, scrib: 0, tongue: 0, face: { smile: 0.7, lid: 0.3, head: [0, -0.2, 0.06], look: [0, -0.5] } }); fov(34); orbit(sis, 2.0 - 0.15 * K(t, 'L18b'), 0.1, 0.02, { ly: -0.1 }); paint(KB.scene, cam); }
// ===================================================================================== line 19: "That's not a stamp," said Mrs. Pry. My sister folded her arms. "It is. I licked it."
const TIP_LOW = V(-0.02, 2.0, -0.6);
function L19a(t) { look.vig = 0; const u = U(t, 'L19a'); seatTown(t, { mood: 'wide' }); family(t, { mood: 'worry', who: [mom, dad, bro, mabel] });
  pryStage(t, fx('stern', { gape: 0.3 + 0.45 * Math.max(0, Math.sin(u * 10)), head: [-0.3, -0.2, 0.05 * sh(u)], look: [-0.5, -0.5], armR: { f: 1.3, o: 0.3, e: 0.5 } }), { tip: TIP_LOW.clone().add(V(0, 0.03 * sh(u), 0)), lt: { side: 'front', stamp: 1, s: 1.15 }, grip: V(0.12, -0.3, -0.1) });
  kidStage(t, fx('worry', { head: [0.35, 0.2, 0], look: [0.5, 0.3] }), { letter: false }); sis.at(-1.0, 0.75, -0.7, 0.3); into(PO, sis); sis.pose(fx('calm', { head: [0.4, 0.35, 0], look: [0.5, 0.5], browIn: -0.4, brow: -0.1 }));
  fov(36); shot(K(t, 'L19a'), V(0.55, 2.42, 3.3), V(0.5, 2.38, 3.0), V(0.0, 2.0, -0.9)); paint(PO.scene, cam); }
function L19b(t) { look.vig = 0; const u = U(t, 'L19b'); pryStage(t, fx('stern', { gape: 0.35 + 0.45 * Math.max(0, Math.sin(u * 10)), head: [-0.12, -0.12, 0.06 * sh(u)], look: [-0.3, -0.5], brow: -0.6 }), { ry: 0 }); fov(34); orbit(pry, 2.2 - 0.15 * K(t, 'L19b'), -0.06, 0.02); paint(PO.scene, cam); }
function sisStands(t, p = {}) { into(PO, sis); sis.at(-0.42, 0.75, -0.78, 0.22).pose(Object.assign({ lid: 0.3, brow: -0.4, browIn: -0.8, smile: -0.3, head: [0.25, 0.42, 0], look: [0.4, 0.6] }, p)); const c = face(sis).add(V(0, -0.34, 0.16)); sis.reach('L', c.clone().add(V(-0.07, 0.0, 0.02))); sis.reach('R', c.clone().add(V(0.07, -0.03, 0.05))); }
function L19c(t) { look.vig = 0; const u = U(t, 'L19c'); seatTown(t, { mood: 'wide' }); pryStage(t, fx('stern', { head: [-0.4, -0.35, 0], look: [-0.6, -0.7], gape: 0.1 }), { tip: V(0.95, 2.1, -0.7), lt: { side: 'front', stamp: 1, s: 1.1 }, grip: V(-0.1, -0.45, 0) });
  sisStands(t); fov(36); shot(K(t, 'L19c'), V(0.55, 2.3, 3.2), V(0.5, 2.25, 2.9), V(0.02, 1.8, -0.85)); paint(PO.scene, cam); }
function L19d(t) { look.vig = 0; const u = U(t, 'L19d'), lk = after(t, EV.lick - 0.05, 0.12), said = Math.max(0, Math.sin((t - C.L19d) * 16)) * (1 - lk); sisStands(t, { open: 0.5 * said, gape: 0.25 * said, tongue: lk, tongueSide: 0, smile: -0.3 + 1.0 * lk, lid: 0.3 - 0.15 * lk, brow: -0.4 + 0.8 * lk, browIn: -0.8 + 0.6 * lk, head: [0.1, 0.3 + 0.08 * lk, 0.03], look: [0.2, 0.4] });
  fov(34); orbit(sis, 2.0 - 0.15 * K(t, 'L19d'), 0.02, 0.02); paint(PO.scene, cam); }
// ===================================================================================== line 20: Mrs. Pry read her own rule. It said a stamp. It never said who makes them.
function pryAtRule(t, u, o = {}) { look.vig = 0; into(PO, pry); const fx_ = o.fx ?? 0.2 + 0.5 * clamp(u / 1.4); pry.at(1.0, 0.75, -1.25, 0.35).pose(Object.assign(fx('worry', { head: [0.55, 0.2, 0], look: [0.8, 0.3], gape: 0.15, squint: 0.4, wide: 0 }), o.face ?? {}));
  const fp = PO.RULE.clone().add(V(-0.45 + 0.9 * fx_, o.fy ?? -0.02, 0.03)); pry.reach('L', fp, 0.2); return fp; }
function L20a(t) { const u = U(t, 'L20a'); pryAtRule(t, u, { fx: 0.05 + 0.4 * clamp(u / 1.5), fy: 0.14 }); fov(36); shot(K(t, 'L20a'), V(1.2, 2.32, 2.6), V(1.3, 2.34, 2.3), V(1.5, 2.36, -1.8)); paint(PO.scene, cam); }
function L20b(t) { const u = U(t, 'L20b'); pryAtRule(t, u, { fx: 0.3 + 0.45 * clamp(u / 0.9), fy: -0.04 }); fov(28); shot(K(t, 'L20b'), V(1.86, 2.44, 0.75), V(1.88, 2.44, 0.6), PO.RULE.clone().add(V(0, 0.0, 0))); paint(PO.scene, cam); }
function L20c(t) { look.vig = 0; const u = U(t, 'L20c'); pryStage(t, fx('worry', { wide: 1, brow: 1.6, browIn: 1, gape: 0.3, round: 1, smile: -0.7, head: [0, -0.05, 0.03 * sh(u)], look: [0.4 * Math.sin(u * 8), 0] }), { ry: 0 }); fov(34); orbit(pry, 2.15, 0.0, 0.02); paint(PO.scene, cam); }
function L20d(t) { look.vig = 0; seatTown(t, { mood: 'laugh', bob: 2.4, cheer: true }); fov(40); shot(K(t, 'L20d'), V(0.3, 2.3, -1.2), V(0.25, 2.2, -0.9), V(0.1, 1.2, 2.4)); paint(PO.scene, cam); }
// ===================================================================================== line 21: stamped letters don't get read, they get delivered. This one delivered itself. Past me. Into Mom's hands.
const FLY0 = V(-0.02, 2.12, -0.6), FLY1 = V(-1.72, 1.42, 0.3);
const flyP = (k) => { const p = vlerp(FLY0, FLY1, k); p.y += 0.85 * Math.sin(PI * k) * (1 - 0.3 * k); p.z += 0.5 * Math.sin(PI * k); return p; };
function trail(S, k) { for (let i = 1; i <= 5; i++) { const q = flyP(clamp(k - i * 0.035)); const g = TRAIL[i - 1]; S.add(g); g.position.copy(q); g.material.opacity = 0.5 * (1 - i / 6) * (k > 0.02 ? 1 : 0); } }
const TRAIL = [...Array(5)].map((_, i) => glow(0xFFC23C, 0.34 - i * 0.04, { a: 0 }));
export const hideTrail = () => TRAIL.forEach((g) => { if (g.parent) g.parent.remove(g); });
function L21a(t) { look.vig = 0; const u = U(t, 'L21a'), k = ease(clamp(u / 0.9)); seatTown(t, { mood: 'laugh', bob: 1.6, cheer: true }); family(t, { mood: 'grin', who: [mom, dad, bro, mabel] }); sisStands(t, { smile: 0.9, brow: 0.5, browIn: 0, lid: 0.15, gape: 0.3 });
  pryStage(t, fx('sour', { head: [-0.2, -0.25 * k, 0], look: [-0.3, -0.6], shrug: -0.5 }), { tip: vlerp(V(0.95, 2.1, -0.7), V(-0.02, 1.9, -0.6), k), lt: { side: 'front', stamp: 1, s: 1.1 }, grip: V(0.12, -0.3, -0.1) });
  kidStage(t, fx('grin', { head: [0.3, 0.2, 0], look: [0.5, 0.4], wide: 0.5, armL: { f: 1.3, o: 0.15, e: 0.5 }, armR: { f: 1.3, o: 0.15, e: 0.5 } }), { letter: false }); fov(36); shot(K(t, 'L21a'), V(0.55, 2.42, 3.3), V(0.5, 2.38, 3.0), V(-0.1, 1.95, -0.9)); paint(PO.scene, cam); }
function L21b(t) { look.vig = 0; const u = U(t, 'L21b'), g = after(t, EV.glow - 0.05, 0.25); pryStage(t, fx('gasp', { head: [-0.25, 0.05, 0], look: [-0.6, 0.2], gape: 0.5 }), { tip: V(-0.02, 1.9 + 0.02 * sh(u, g), -0.6), letter: false, grip: V(0.12, -0.3, -0.1) }); TONGS.grip(1 - g);
  const p = V(-0.02 + 0.02 * sh(u, g), 2.0 + 0.14 * g, -0.59); letterAt(PO, p, faceTo(p, V(0.2, 2.2, 5), 'front', 0.25 * sh(u * 0.5, g)), { side: 'front', stamp: 1, s: 1.15 + 0.1 * g, rim: 1, gold: 0.7 * g + 0.3 }); LT.rim(1 + 0.6 * g);
  fov(32); shot(K(t, 'L21b'), V(0.25, 2.2, 2.3), V(0.22, 2.2, 2.0), V(0.2, 2.1, -0.65)); paint(PO.scene, cam); }
function L21c(t) { look.vig = 0; const u = U(t, 'L21c'), k = 0.72 * ease(lin(t, 'L21c')); seatTown(t, { mood: 'gasp', bob: 0.8 }); const p = flyP(k), hx = (f) => clamp((p.x - f.root.position.x) * 0.5, -0.6, 0.6);
  family(t, { mood: 'wide', who: [mom, dad, bro, mabel], hx: 0.3 - 0.5 * k, hy: 0.3 }); sisStands(t, { wide: 1, brow: 1.5, browIn: 0, gape: 0.4, head: [0.3 - 0.7 * k, 0.5, 0], look: [0, 0.6] });
  pryStage(t, fx('gasp', { head: [-0.5, 0.2, 0], look: [-0.8, 0.3] }), { tip: V(-0.02, 1.9, -0.6), letter: false, grip: V(0.12, -0.3, -0.1) }); TONGS.grip(0);
  kidStage(t, fx('wide', { head: [0.2 - 0.8 * k, 0.4, 0], look: [0, 0.6], gape: 0.4, armL: { f: 2.4, o: 0.3, e: 0.3 }, armR: { f: 2.4, o: 0.3, e: 0.3 } }), { letter: false });
  letterAt(PO, p, [0.6 + 2.0 * k, 3.0 * k, 0.4 * Math.sin(u * 9)], { side: 'front', stamp: 1, s: 1.15, rim: 1.4, gold: 2.5 }); trail(PO.scene, k); fov(40); shot(K(t, 'L21c'), V(-0.55, 2.5, 3.4), V(-0.58, 2.45, 3.15), V(-0.8, 1.85, -0.4)); paint(PO.scene, cam); hideTrail(); }
function L21d(t) { look.vig = 0; const u = U(t, 'L21d'), k = lin(t, 'L21d'); kidStage(t, fx('wide', { head: [0.5 - 1.0 * k, 0.35, 0], look: [0.8 - 1.6 * k, 0.6], gape: 0.5, brow: 2, armL: { f: 2.6, o: 0.4, e: 0.2 }, armR: { f: 2.6, o: 0.4, e: 0.2 } }), { letter: false, ry: 0 });
  const h = face(kid), p = V(h.x + 0.75 - 1.5 * k, h.y + 0.42 + 0.05 * Math.sin(k * PI), h.z + 0.3); letterAt(PO, p, faceTo(p, V(0, 2.2, 5), 'front', 0.6 - 1.2 * k), { side: 'front', stamp: 1, s: 1.0, rim: 1.4, gold: 2.5 });
  fov(34); orbit(kid, 2.55, 0.0, 0.14, { ly: 0.1 }); paint(PO.scene, cam); }
export function momHolds(t, p = {}, o = {}) { into(PO, mom); mom.at(...(o.at ?? POS.mom), o.ry ?? 0.1).pose(Object.assign(fx('wide', { head: [0, -0.15, 0], look: [0, -0.7], gape: 0.25 }), p)); const q = face(mom).add(o.off ?? V(0, -0.46, 0.24));
  letterAt(PO, q, faceTo(q, V(q.x, q.y + 0.5, q.z + 3), o.side ?? 'front', 0.04), Object.assign({ side: o.side ?? 'front', stamp: 1, s: 1.05, rim: 1, gold: 0.5 }, o.lt ?? {})); mom.reach('L', q.clone().add(V(0.17, -0.01, 0))); mom.reach('R', q.clone().add(V(-0.17, -0.01, 0))); return q; }
function L21e(t) { look.vig = 0; const u = U(t, 'L21e'), k = eout(clamp(u / 0.28)); into(PO, mom); mom.at(...POS.mom, 0.1).pose(fx('gasp', { head: [0, -0.1 * k, 0], look: [0, 0.4 - 1.1 * k], gape: 0.55, brow: 2 })); const q = face(mom).add(V(0, -0.46, 0.24)), p = vlerp(q.clone().add(V(0.5, 0.75, 0.3)), q, k);
  letterAt(PO, p, faceTo(p, V(p.x, p.y + 0.5, p.z + 3), 'front', 0.5 * (1 - k)), { side: 'front', stamp: 1, s: 1.05, rim: 1.2, gold: 0.6 }); mom.reach('L', q.clone().add(V(0.17, -0.01 + 0.2 * (1 - k), 0))); mom.reach('R', q.clone().add(V(-0.17, -0.01 + 0.2 * (1 - k), 0)));
  family(t, { mood: 'wide', who: [dad], dad: { head: [-0.2, -0.3, 0], look: [-0.3, -0.6], wide: 1 } }); fov(34); orbit(mom, 2.5, 0.0, -0.1, { ly: -0.2, k: lin(t, 'L21e') }); paint(PO.scene, cam); }
// ===================================================================================== line 22: for her, it opened
function L22a(t) { look.vig = 0; const u = U(t, 'L22a'), k = ease(seg(t, EV.open - 0.15, EV.open + 0.4)), up = ease(seg(t, EV.open + 0.25, EV.open + 0.8)); momHolds(t, fx('wide', { head: [0, -0.22, 0], look: [0, -0.8], gape: 0.3 + 0.2 * k, brow: 1.6 }), { side: 'back', off: V(0, -0.56, 0.26), lt: { side: 'back', open: k, gold: 0.15 + 0.25 * k, rim: 1 + 0.4 * k, s: 1.15 } });
  const q = LT.g.position; PO.scene.add(NOTE.g); NOTE.set(0); NOTE.g.position.set(q.x, q.y + 0.02 + 0.11 * up, q.z - 0.012); NOTE.g.rotation.set(-0.1, 0, 0.04); NOTE.g.scale.set(0.82, 0.5, 1); NOTE.g.visible = up > 0.02;
  into(PO, fill); fill.position.set(q.x, q.y + 0.1, q.z + 0.25); fill.color.set(0xFFD27A); fill.intensity = 0.3 * k; fov(32); orbit(mom, 2.2 - 0.15 * K(t, 'L22a'), 0.0, -0.12, { ly: -0.3 }); paint(PO.scene, cam); fill.color.set(0xFFE8C8); NOTE.g.visible = true; NOTE.g.scale.set(1, 1, 1); }
export const S2 = { L12a, L12b, L12c, L13a, L13b, L13c, L14a, L14b, L14c, L15a, L15b, L15c, L15d, L16a, L16b, L16c, L16d, L17a, L17b, L17c, L18a, L18b, L19a, L19b, L19c, L19d, L20a, L20b, L20c, L20d, L21a, L21b, L21c, L21d, L21e, L22a };
