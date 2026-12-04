// The Dog's Collar: shots of lines 7 to 12 (the trap that catches Dad, the sister's note, the cookie tin in the freezer, the camp on
// the kitchen floor, the belt, midnight, the dark, the collar on, the walk to the door).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, box, basic, glow, paint, project, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, blink, pulse, after, into,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, col, ring, fill, fill2, colGold, sitOn, kneel, lay, walkLegs, flash, stick, pan, tin, basket, spoon, sausage, crayon, note, drawNote, bed,
  chestLoop, wristLoop, setBelt, chestPoint, KT, kt, FR, HL, hl, setCol, crawlCol, collarCrawl, wearCollar } from './stage.js';
import { doorState } from './shots1.js';

// ===================================================================================== line 7: the trap
const TRAP = { x: 0.25, z: 0.95 };
function eve(t, o = {}) { kt('eve', Object.assign({ t }, o)); into(KT, fill); fill.position.set(0.5, 1.3, 2.3); fill.intensity = 3.2; }
// the basket turned over and propped on a wooden spoon (tilt 0 = flat on the floor), the sausage hanging from the spoon
function trap(tilt, o = {}) { into(KT, basket); const px = TRAP.x - 0.3; basket.rotation.set(PI, 0, 0); basket.position.set(px + 0.3 * Math.cos(tilt) - 0.5 * Math.sin(tilt), 0.3 * Math.sin(tilt) + 0.5 * Math.cos(tilt) + (o.y ?? 0), TRAP.z); basket.rotation.z = -tilt; basket.rotation.order = 'ZXY';
  if (o.spoon !== false) { into(KT, spoon, sausage); const sx = px + 0.6 * Math.cos(tilt) - 0.02, sy = 0.6 * Math.sin(tilt); spoon.position.set(sx + 0.04, 0, TRAP.z + 0.05); spoon.rotation.set(0, 0, 0.06); spoon.scale.setScalar(Math.max(0.6, sy / 0.3));
    sausage.g.position.set(sx - 0.2, sy * 0.86 + (o.bob ?? 0), TRAP.z + 0.02); sausage.string(0.07); sausage.g.rotation.z = o.sway ?? 0; } }
function L07a(t) {          // my brother built a trap: he props a laundry basket on a wooden spoon, tongue out
  eve(t); fov(40); const u = U(t, 'L07a'), set = after(t, EV.spoon - 0.3, 0.3), tilt = lerp(0.72, 0.52, set); trap(tilt, { sway: Math.sin(t * 9) * 0.25 * (1 - set * 0.5) }); into(KT, bro);
  kneel(bro, -0.62, 1.05, PI / 2 - 0.25, { lean: 0.45, head: [0.3, -0.15], look: [0.2, -0.4], tongue: 1, lid: 0.3, browIn: -0.7, smile: 0.2 + 0.6 * after(t, EV.spoon + 0.1, 0.2), brow: 0.5 * after(t, EV.spoon + 0.1, 0.2) });
  bro.reach('R', V(TRAP.x + 0.2, 0.34 + 0.1 * (1 - set), TRAP.z + 0.1)); bro.reach('L', V(TRAP.x - 0.26, 0.62, TRAP.z + 0.2));
  shot(K(t, 'L07a'), V(1.25, 1.15, 3.5), V(1.15, 1.1, 3.3), V(-0.12, 0.55, 0.95)); paint(KT.scene, cam);
}
function L07b(t) {          // from a laundry basket and a sausage: the bait, and a hand in pyjamas creeping in
  eve(t); fov(40); const u = U(t, 'L07b'), k = lin(t, 'L07b'), cr = ease(seg(k, 0.1, 0.9)); trap(0.52, { sway: Math.sin(t * 4) * 0.12, bob: 0 }); into(KT, dadN);
  kneel(dadN, 1.45, 1.25, -PI / 2 - 0.15, { lean: 0.95, head: [0, 0.4] }); const sp = sausage.g.position; dadN.reach('L', V(lerp(1.15, sp.x + 0.09, cr), sp.y - 0.05 + 0.03 * Math.sin(t * 14) * (1 - cr), sp.z + 0.08));
  shot(K(t, 'L07b'), V(0.75, 0.3, 2.45), V(0.7, 0.3, 2.3), V(0.42, 0.34, 0.95)); paint(KT.scene, cam);
}
function dadCaught(t, o = {}) { into(KT, dadN, sausage); sitOn(dadN, TRAP.x + 0.02, TRAP.z - 0.05, 0.1, Object.assign({ lean: 0.05 }, o)); const m = dadN.mouthPos(); dadN.reach('R', V(m.x - 0.12, m.y - 0.14, m.z + 0.1)); const hp = dadN.handPos('R'); sausage.g.position.set(hp.x + 0.02, hp.y + 0.13, hp.z + 0.02); sausage.string(0.001); sausage.g.rotation.z = 0.5; }
function L07c(t) {          // the basket drops. He leaps up: got it!
  eve(t); fov(42); const u = U(t, 'L07c'), d = EV.basketDrop - C.L07c, fall = ease(seg(u, 0, d)), bounce = u > d ? Math.exp(-(u - d) * 9) * Math.abs(Math.sin((u - d) * 22)) * 0.07 : 0, jump = pulse(t, EV.basketDrop + 0.05, 0.5);
  dadCaught(t, { head: [0, 0.1] }); into(KT, basket, spoon, bro); basket.rotation.order = 'XYZ'; basket.rotation.set(PI, 0, lerp(0.45, 0, fall)); basket.position.set(TRAP.x + 0.02, lerp(1.4, 1.02, fall) + bounce, TRAP.z);
  spoon.position.set(TRAP.x + 0.5 + u * 1.6, 0.25 + Math.sin(Math.min(1, u * 1.6) * PI) * 0.5, TRAP.z + 0.2); spoon.rotation.set(u * 14, 0, u * 9); spoon.scale.setScalar(1);
  bro.at(-0.62, jump * 0.32, 0.55, 0.5).pose({ armL: { f: 0.3, o: 2.6, e: 0.3 }, armR: { f: 0.3, o: 2.6, e: 0.3 }, legL: { f: 0.5 * jump, k: 0.9 * jump }, legR: { f: 0.3 * jump, k: 0.7 * jump }, head: [0.3, 0.2], joy: 1, smile: 1, gape: 0.8, brow: 1.4 });
  shot(K(t, 'L07c'), V(0.95, 1.0, 3.2), V(0.9, 1.0, 3.05), V(-0.1, 0.78, 0.9)); paint(KT.scene, cam);
  return () => { const a = clamp((u - d) * 5) * clamp(1 - (u - d) * 2.2); if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#F2E6D0'; for (let i = 0; i < 9; i++) { const [x, y] = project(V(TRAP.x + Math.cos(i * 0.7) * (0.36 + (u - d) * 0.5), 0.55 + (i % 3) * 0.05, TRAP.z + Math.sin(i * 0.7) * 0.36), cam); ctx.beginPath(); ctx.arc(x, y, 26 + 60 * (u - d), 0, 7); ctx.fill(); } ctx.restore(); } };
}
function L07d(t) {          // he caught Dad: pyjamas, a sausage in his hand, caught
  eve(t); fov(38); const u = U(t, 'L07d'), lift = ease(seg(t, EV.basketLift, EV.basketLift + 0.3)), see = after(t, EV.basketLift + 0.22, 0.2), late = after(t, C.L07d + 0.85, 0.3), chew = Math.sin(t * 13) * 0.5 + 0.5;
  dadCaught(t, { head: [0.25 * late, 0.05], look: [-0.9 + 1.2 * late, 0.5 - 0.5 * late], wide: 1 - 0.6 * late, brow: 1.8 - 0.8 * late, browIn: 0.6, gape: 0.12 + 0.14 * chew * (1 - late * 0.4), smile: 0.9 * late, shrug: 0.8 });
  into(KT, basket, bro, mabel); basket.rotation.order = 'XYZ'; basket.rotation.set(PI, 0, -0.5 * lift); basket.position.set(TRAP.x + 0.02 - 0.34 * lift, 1.02 + 0.62 * lift, TRAP.z - 0.04);
  bro.at(-0.52, 0, 0.72, 0.75).pose({ lean: 0.1, head: [0.4, -0.25], look: [0.5, -0.5], smile: 1 - 1.6 * see, gape: 0.6 - 0.25 * see, wide: see, brow: 1.2 + 0.6 * see, browIn: 0.5 * see, joy: see < 0.3 ? 1 : 0 }); bro.reach('R', V(basket.position.x + 0.2, basket.position.y - 0.02, TRAP.z + 0.24)); bro.reach('L', V(basket.position.x - 0.24, basket.position.y - 0.1, TRAP.z + 0.22));
  mabel.at(0.68, 0, 1.25, -0.9).pose({ sit: 1, head: [0.15, 0.42], earUp: 0.7, tail: 0.8, wag: Math.sin(t * 24) * 0.7, tongue: 1, jaw: 0.7, lid: 0.05, brow: 1 });
  shot(K(t, 'L07d'), V(0.3, 1.05, 4.3), V(0.24, 1.02, 4.0), V(0.02, 0.9, 0.9)); paint(KT.scene, cam);
}
// ===================================================================================== line 8: the note
const NP = V(-0.1, 0.006, 1.25);
function L08a(t) {          // my little sister wrote Pepper a note: a crayon in her fist, her tongue out
  kt('day', { t }); fov(34); const u = U(t, 'L08a'), wr = Math.sin(t * 15); drawNote(0.08 + 0.2 * lin(t, 'L08a')); into(KT, sis, note, crayon, fill); note.position.copy(NP); note.rotation.set(-PI / 2, 0, 0.1); fill.position.set(0.5, 1.0, 2.4); fill.intensity = 3.4;
  kneel(sis, -0.12, 0.8, 0.12, { lean: 0.8, head: [0.1 * wr * 0.3, 0.28, 0.12], look: [0.1 * wr, -0.9], tongue: 1, tongueSide: 1, lid: 0.3, browIn: -0.8, brow: 0.3 }); const hp = V(-0.08 + 0.03 * wr, 0.09, 1.2 + 0.02 * Math.cos(t * 11)); sis.reach('R', hp); sis.reach('L', V(-0.24, 0.05, 1.16)); crayon.position.set(hp.x + 0.01, 0.01, hp.z + 0.04); crayon.rotation.set(0.5, 0, -0.3);
  shot(K(t, 'L08a'), V(0.5, 0.72, 2.55), V(0.42, 0.7, 2.4), V(-0.1, 0.3, 1.0)); paint(KT.scene, cam);
}
function L08b(t) {          // the crayon on the paper: wobbly capitals
  kt('day', { t }); fov(30); const k = lin(t, 'L08b'), kk = 0.3 + 0.55 * k; drawNote(kk); into(KT, note, crayon, fill); note.position.copy(NP); note.rotation.set(-PI / 2, 0, 0.1); fill.position.set(0.3, 0.9, 1.9); fill.intensity = 2.6;
  const n = Math.round(kk * 21), row = n < 6 ? 0 : n < 11 ? 1 : n < 20 ? 2 : 3, inRow = [n, n - 6, n - 11, n - 20][row], len = [6, 6, 9, 3][row], lx = NP.x + ((inRow + 0.5) / len - 0.5) * 0.24, lz = NP.z - 0.13 + row * 0.07, wr = Math.sin(t * 22) * 0.008;
  crayon.position.set(lx + wr, 0.012, lz + Math.cos(t * 17) * 0.008); crayon.rotation.set(0.55, 0, -0.35);
  shot(K(t, 'L08b'), V(-0.02, 0.62, 1.68), V(-0.04, 0.56, 1.62), V(NP.x, 0, NP.z - 0.02)); paint(KT.scene, cam);
}
function L08c(t) {          // PLEASE PICK A DIFFERENT DOG, laid in front of the door. The collar crawls straight over it.
  hl(t, 'night', { sconce: 7, hemi: 1.5, key: 0.2 }); doorState(t); fov(38); drawNote(1); into(HL, note, fill); note.position.set(0.0, 0.007, -4.2); note.rotation.set(-PI / 2, 0, -0.06); fill.position.set(0.2, 0.9, -3.6); fill.intensity = 2.4;
  crawlCol(HL, t, EV.crawl[7][0], -0.62, -4.3, PI / 2, { gold: 1.2, y: 0.012 });
  shot(K(t, 'L08c'), V(0.02, 0.86, -3.52), V(0.02, 0.8, -3.6), V(0.0, 0.0, -4.22)); paint(HL.scene, cam);
}
// ===================================================================================== line 9: the tin, the freezer, the camp, the belt
const MOMP = { x: -0.95, z: -0.5 };
function L09a(t) {          // that night Mom locked the collar in a cookie tin: it wriggles at arm's length, then in it goes
  eve(t); fov(38); const u = U(t, 'L09a'), d = EV.tinDrop - C.L09a, drop = ease(seg(u, d - 0.22, d)); into(KT, momN, tin, col, colGold); fill.position.set(0.0, 1.5, 1.2);
  momN.at(MOMP.x, 0, MOMP.z, 0.55).pose({ head: [-0.15, -0.12], look: [0.3, -0.3], lid: 0.25, browIn: -0.9, brow: -0.2, smile: -0.5, lean: -0.06 });
  const tp = V(MOMP.x + 0.3, 1.02, MOMP.z + 0.36); momN.reach('L', tp.clone().add(V(-0.1, 0.02, 0))); tin.g.position.copy(tp).add(V(0, -0.05, 0)); tin.g.rotation.set(0, 0, 0); tin.lid.visible = false;
  const hold = V(tp.x + 0.3 - 0.22 * drop, 1.56 - 0.44 * drop, tp.z + 0.12); momN.reach('R', hold);
  if (u < d) { col.root.position.set(hold.x, lerp(hold.y - 0.04, tp.y + 0.5, drop), hold.z); col.root.rotation.set(PI / 2, 0, 0.3 * Math.sin(t * 16)); col.crawl(0.5 + 0.45 * Math.sin(t * 19), { swing: Math.sin(t * 21) * 0.9, reach: 0.12, turn: PI / 2 }).rim(1); col.root.scale.set(1, 1, 1 - 0.55 * drop); colGold.position.copy(hold).add(V(0.2, -0.2, 0.2)); colGold.intensity = 1.2; }
  else { col.root.scale.set(1, 1, 1); if (col.root.parent) col.root.parent.remove(col.root); tin.g.position.y += Math.sin((u - d) * 40) * 0.012 * Math.exp(-(u - d) * 5); }
  shot(K(t, 'L09a'), V(0.5, 1.4, 1.9), V(0.4, 1.36, 1.7), V(MOMP.x + 0.22, 1.24, MOMP.z + 0.2)); paint(KT.scene, cam); col.root.scale.set(1, 1, 1);
}
function L09b(t) {          // in a cookie tin: the lid goes on hard, and the tin rattles
  eve(t); fov(30); const u = U(t, 'L09b'), d = EV.tinShut - C.L09b, down = ease(seg(u, 0, d)), rt = u > d + 0.14 ? 1 : 0; into(KT, momN, tin); fill.position.set(0.0, 1.5, 1.2);
  momN.at(MOMP.x, 0, MOMP.z, 0.55).pose({ head: [-0.1, -0.3], look: [0, -0.8], lid: 0.2, browIn: -1, smile: -0.6, shrug: 0.4 });
  const tp = V(MOMP.x + 0.3 + rt * Math.sin(t * 61) * 0.012, 1.0 + rt * Math.abs(Math.sin(t * 37)) * 0.02, MOMP.z + 0.36); tin.g.position.copy(tp).add(V(0, -0.05, 0)); tin.g.rotation.set(rt * Math.sin(t * 47) * 0.06, 0, rt * Math.sin(t * 53) * 0.08); tin.lid.visible = true; tin.lid.position.y = 0.1 + 0.22 * (1 - down); tin.lid.rotation.z = 0.5 * (1 - down);
  momN.reach('L', tp.clone().add(V(-0.11, -0.02, 0.02))); momN.reach('R', tp.clone().add(V(0.02, 0.1 + 0.22 * (1 - down), 0.04)));
  shot(K(t, 'L09b'), V(0.1, 1.2, 0.95), V(0.04, 1.16, 0.82), V(tp.x, 1.02, tp.z)); paint(KT.scene, cam);
}
function L09c(t) {          // in the freezer: she slams the door on it
  const u = U(t, 'L09c'), d = EV.freezerSlam - C.L09c, sl = ease(seg(u, d - 0.16, d)), op = 1 - sl, shake = u > d ? Math.exp(-(u - d) * 12) * Math.sin((u - d) * 60) * 0.012 : 0; eve(t, { fridge: op * 0.8, cold: op * 0.9 }); fov(40); into(KT, momN, tin); fill.position.set(0.0, 1.5, 1.0);
  tin.g.position.set(-2.1, 1.3, -0.9); tin.g.rotation.set(0, 0, 0); tin.lid.visible = true; tin.lid.position.y = 0.1; tin.lid.rotation.z = 0; FR.g.position.x = -2.12 + shake;
  momN.at(-1.12, 0, -0.42, -PI / 2 - 0.5).pose({ lean: 0.12 * sl, head: [0.1, 0.05], browIn: -1, smile: -0.5 }); momN.reach('R', V(-1.62 - 0.1 * sl, 1.5, -0.5 - 0.3 * sl)); momN.reach('L', V(-1.5, 1.2, -0.3));
  shot(K(t, 'L09c'), V(0.2, 1.5, 0.9), V(0.1, 1.5, 0.8), V(-1.9, 1.5, -0.8)); paint(KT.scene, cam); FR.g.position.x = -2.12;
}
// the camp: positions on the floor round Mabel's bed. o.sleep = 1 lays the others down asleep; the child sits by the bed.
function camp(t, o = {}) { const sl = o.sleep ?? 0, lt = o.light ?? 1, br = Math.sin(t * 1.7) * 0.5 + 0.5;
  kt('night', { camp: true, t, hemi: o.hemi ?? 1.7, moon: o.moon ?? 120, fridge: o.fridge ?? 0, cold: o.cold ?? 0 }); into(KT, bed, mabel, kidN, sis, bro, momN, dadN, flash, stick, pan, fill); bed.position.set(0, 0, 0.1);
  mabel.at(0, 0.09, 0.12, 0.5).pose(Object.assign({ lie: 1, neck: 0.35 + 0.55 * sl, head: [0.3, 0.05], lid: 0.2 + 0.8 * sl, tail: -0.2, earUp: 0.2 * (1 - sl) }, o.mabel));
  sitOn(kidN, 0.5, -0.14, -0.3, Object.assign({ lean: 0.22, head: [0.2, -0.12], look: [0, -0.2] }, o.kid));
  if (sl > 0.5) { const z = (f, x, zf, ry, p) => lay(f, x, 0.14, zf, ry, Object.assign({ lid: 1, armL: { o: 0.25 }, armR: { o: 0.25 } }, p));
    if (!o.sisUp) z(sis, -0.52, 1.35, -0.12, { head: [0.4, 0], smile: 0.3 }); z(bro, -0.95, 1.25, 0.06, { head: [-0.5, 0.1], gape: 0.2 }); z(dadN, 1.05, 1.4, -0.05, { head: [0.3, 0.2], gape: 0.45 + 0.4 * br, round: 0.3 }); z(momN, 0.82, -1.12, PI / 2, { head: [0.5, 0] });
    stick.position.set(-1.18, 0.1, 0.9); stick.rotation.set(-PI / 2, 0.05, 0); pan.position.set(1.05, 0.3, 0.55); pan.rotation.set(-PI / 2 + 0.2, 0, 0.3); }
  else { sitOn(sis, -0.6, 0.4, 0.7, Object.assign({ lean: 0.15, head: [0.1, -0.05], look: [0, 0.2], smile: 0.5, brow: 0.6 }, o.sis)); sitOn(bro, -0.78, -0.6, 0.5, Object.assign({ lean: 0.1, head: [0.3 * Math.sin(t * 2.4), 0.05], look: [Math.sin(t * 2.4), 0], wide: 0.5, brow: 1.0, browIn: 0.5 }, o.bro));
    sitOn(dadN, 1.0, -0.8, -0.45, Object.assign({ lean: 0.08, head: [0.25 * Math.sin(t * 1.9 + 1), 0.05], wide: 0.4, brow: 0.9, browIn: -0.4 }, o.dad)); sitOn(momN, 0.06, -0.98, 0.05, Object.assign({ lean: 0.1, head: [0.1, -0.1], look: [0, -0.3], smile: 0.3 }, o.mom));
    stick.position.set(-0.62, 0, -0.22); stick.rotation.set(0.08, 0.6, -0.12); bro.reach('R', V(-0.62, 0.86, -0.24)); bro.reach('L', V(-0.6, 0.58, -0.22));
    dadN.reach('R', V(0.82, 0.66, -0.42)); const hp = dadN.handPos('R'); pan.position.copy(hp); pan.rotation.set(0.2, -0.6, 0.25 + 0.05 * Math.sin(t * 3)); }
  // the sister holds the flashlight
  if (sl > 0.5 && !o.sisUp) { flash.g.position.set(-0.34, 0.16, 0.72); flash.g.lookAt(V(0.3, 0.5, -0.05)); } else { if (o.sisUp) sitOn(sis, -0.6, 0.4, 0.7, Object.assign({ lean: 0.15 }, o.sis)); const fp = V(-0.38 + (o.shake ?? 0), 0.42 + Math.abs(o.shake ?? 0), 0.66); sis.reach('R', fp.clone().add(V(-0.03, 0, 0.0))); sis.reach('L', fp.clone().add(V(-0.07, -0.02, 0.05))); flash.g.position.copy(fp); flash.g.lookAt(V(0.15, 0.3, 0.2)); }
  flash.on(lt, 40); fill.position.set(-0.1, 0.8, 0.55); fill.intensity = 3.6 * lt; }
function belt(S, sag = 0.16) { chestLoop.visible = true; kidN.root.updateMatrixWorld(true); const w = kidN.handPos('R'); into(S, wristLoop); wristLoop.position.copy(w).add(V(0, 0.05, 0)); setBelt(S, chestPoint(), w.clone().add(V(0, 0.04, 0)), sag); }
function L09d(t) {          // we all slept on the kitchen floor: quilts, a hockey stick, a frying pan, a flashlight, and Mabel in the middle
  camp(t, { kid: { head: [0.3, -0.05], smile: 0.2 } }); fov(54); mabel.pose({ lie: 1, neck: 0.2, head: [0.4 + 0.3 * Math.sin(t * 1.5), 0.2], lid: 0.1, earUp: 0.4, tail: 0.3, wag: Math.sin(t * 14) * 0.4 });
  shot(K(t, 'L09d'), V(0.3, 2.35, 2.9), V(0.25, 2.2, 2.65), V(0.05, 0.3, -0.25)); paint(KT.scene, cam);
}
function L09e(t) {          // I tied Mabel: a soft loop round her chest, behind her front legs
  camp(t, { kid: { lean: 0.6, head: [0.5, -0.35], look: [0, -0.7], browIn: -0.6, lid: 0.25, tongue: 1 }, mabel: { lie: 0, sit: 0, head: [-0.9, 0.2], lid: 0.2, earUp: 0.3, tail: 0.5, wag: Math.sin(t * 12) * 0.4 } }); fov(36); chestLoop.visible = true; const tie = Math.sin(t * 16) * 0.02;
  mabel.at(0.0, 0.09, 0.16, 1.15); const cp = chestPoint(); kidN.reach('R', cp.clone().add(V(0.05 + tie, 0.03, -0.02))); kidN.reach('L', cp.clone().add(V(-0.05 - tie, 0.05, -0.04)));
  shot(K(t, 'L09e'), V(0.3, 0.72, 1.9), V(0.26, 0.66, 1.7), V(0.18, 0.46, 0.1)); paint(KT.scene, cam);
}
function L09f(t) {          // to my wrist with my bathrobe belt
  const up = after(t, C.L09f + 0.1, 0.4); camp(t, { kid: { lean: 0.15, head: [0.1, -0.05], look: [0.5, 0.2 * up], browIn: -0.7, lid: 0.2, smile: 0.2 }, mabel: { lie: 0, sit: 1, head: [0.5, 0.25], lid: 0.2, earUp: 0.4, tail: 0.6, wag: Math.sin(t * 12) * 0.5 } }); fov(38);
  mabel.at(-0.05, 0.09, 0.16, 0.5); kidN.reach('R', V(0.86, 0.42 + 0.22 * up, 0.2)); kidN.reach('L', kidN.handPos('R').add(V(-0.08, -0.02 + 0.02 * Math.sin(t * 18), 0.04))); belt(KT, 0.2 - 0.1 * up);
  shot(K(t, 'L09f'), V(0.55, 0.8, 2.1), V(0.5, 0.76, 1.92), V(0.3, 0.55, 0.0)); paint(KT.scene, cam);
}
function L09g(t) {          // nothing was taking her: her face, fierce
  camp(t, { kid: { lean: 0.2, head: [0.3, 0.0], look: [0, 0.0], browIn: -1, brow: -0.5, lid: 0.3, squint: 1, smile: -0.7 }, mabel: { lie: 0, sit: 1, head: [0.5, 0.2], lid: 0.2 } }); fov(26); mabel.at(0.0, 0.09, 0.16, 0.5); kidN.reach('R', V(0.7, 0.3, 0.2)); belt(KT, 0.1); into(KT, fill2); fill2.color.set(0xFFD9A0); fill2.position.set(0.3, 0.9, 0.9); fill2.intensity = 2.0;
  const hp = kidN.headPos(); shot(K(t, 'L09g'), V(hp.x + 0.1, hp.y + 0.02, hp.z + 1.35), V(hp.x + 0.06, hp.y + 0.02, hp.z + 1.12), V(hp.x, hp.y - 0.02, hp.z)); paint(KT.scene, cam); fill2.color.set(0x9FB6F2);
}
function L09h(t) {          // without taking me: both arms round her, and a lick for it
  const lick = pulse(t, C.L09h + 0.5, 0.4); camp(t, { kid: { lean: 0.5, head: [0.45, -0.1, 0.2], browIn: -0.8 + 0.8 * lick, lid: 0.3 + 0.5 * lick, smile: -0.3 + 1.2 * after(t, C.L09h + 0.5, 0.3), squint: 1 }, mabel: { lie: 0, sit: 1, head: [-0.9, 0.4], roll: 0.2, lid: 0.4, tail: 0.8, wag: Math.sin(t * 18) * 0.6, tongue: lick, jaw: 0.5 * lick, earUp: 0.3 } }); fov(32);
  mabel.at(0.08, 0.09, 0.2, 0.3); const cp = chestPoint(); kidN.reach('R', cp.clone().add(V(0.1, -0.08, 0.12))); kidN.reach('L', cp.clone().add(V(-0.14, 0.0, 0.1))); belt(KT, 0.04); into(KT, fill2); fill2.color.set(0xFFD9A0); fill2.position.set(0.2, 0.7, 1.2); fill2.intensity = 3.0;
  shot(K(t, 'L09h'), V(0.75, 0.7, 2.0), V(0.7, 0.68, 1.84), V(0.3, 0.55, 0.05)); paint(KT.scene, cam); fill2.color.set(0x9FB6F2);
}
// ===================================================================================== line 10: midnight, the freezer, the flashlight, the dark
const awakeKid = (t, o = {}) => Object.assign({ lean: 0.3, head: [0.2, -0.05], look: [0.2, 0.1], wide: 0.7, brow: 1.2, browIn: 0.5, lid: 0 }, o);
function L10a(t) {          // at midnight: everyone asleep but me
  camp(t, { sleep: 1, light: 0.75, hemi: 1.9, kid: awakeKid(t, { look: [Math.sin(t * 5) * 0.8, 0.2] }) }); fov(62); const cp = chestPoint(); kidN.reach('L', cp.clone().add(V(-0.1, 0.0, -0.1))); kidN.reach('R', V(0.62, 0.3, 0.3)); belt(KT, 0.1);
  shot(K(t, 'L10a'), V(0.1, 2.48, 1.75), V(0.1, 2.4, 1.6), V(0.03, 0.0, 0.1)); paint(KT.scene, cam);
}
const tinInFreezer = (t, pop = 0) => { into(KT, tin); tin.g.position.set(-2.1, 1.3, -0.9); tin.g.rotation.set(0, 0, 0); tin.lid.visible = true; tin.lid.position.set(0.5 * pop, 0.1 + Math.sin(Math.min(1, pop) * PI) * 0.3 - pop * 0.1, 0.3 * pop); tin.lid.rotation.set(pop * 5, 0, pop * 7); };
function L10b(t) {          // the freezer opened: cold light and mist pour out, and the lid of the tin pops
  const u = U(t, 'L10b'), op = eout(seg(t, EV.freezerOpen, EV.freezerOpen + 0.45)), pop = seg(t, EV.lidPop, EV.lidPop + 0.3); camp(t, { sleep: 1, light: 0.7, fridge: op, cold: op, kid: awakeKid(t, { head: [0.9, 0.1], wide: 1, gape: 0.4 * op, round: 1 }) }); fov(44); tinInFreezer(t, pop);
  if (pop > 0) { into(KT, colGold); colGold.position.set(-1.9, 1.5, -0.9); colGold.intensity = 4 * pop; }
  shot(K(t, 'L10b'), V(0.5, 0.95, 1.2), V(0.1, 1.05, 0.7), V(-1.9, 1.38, -0.88)); paint(KT.scene, cam);
}
function L10d(t) {          // the flashlight died
  const u = U(t, 'L10d'), fl = t < EV.flashFlicker[0] ? 1 : t < EV.flashDie ? (Math.sin(t * 61) > -0.2 ? 0.25 + 0.75 * Math.abs(Math.sin(t * 23)) : 0.05) : 0, dk = after(t, EV.flashDie, 0.06);
  camp(t, { sleep: 1, light: 0.75 * fl, fridge: 1, cold: 1 - dk, hemi: lerp(1.7, 1.0, dk), moon: lerp(120, 75, dk), kid: awakeKid(t, { head: [0.5, -0.15], look: [0.7, -0.6], wide: 1, gape: 0.35, round: 1, brow: 1.8 }) }); fov(38); tinInFreezer(t, 1); kidN.reach('L', chestPoint().add(V(-0.1, 0.0, -0.1)));
  shot(K(t, 'L10d'), V(-0.85, 0.3, 1.55), V(-0.8, 0.3, 1.45), V(0.12, 0.42, 0.1)); paint(KT.scene, cam, 1, dk > 0.5 ? DARKF : 'none');
  return dk > 0.5 ? shine(t, 1) : null;
}
// the dark beat: near-black with blue silhouettes. Two pairs of eyes catch the light, and the gold of the collar.
const eyePts = (f) => { f.root.updateMatrixWorld(true); return f.eyes.map((e) => e.g.getWorldPosition(new THREE.Vector3())); };
const dot = (p, r, c, a) => { const [x, y, z] = project(p, cam); if (z > 1) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.4, `rgba(${c},${a * 0.5})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
const spark = (p, r, a) => { const [x, y, z] = project(p, cam); if (z > 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(255,226,150,1)'); g.addColorStop(0.3, 'rgba(255,200,100,0.45)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.strokeStyle = 'rgba(255,236,180,0.95)'; ctx.lineCap = 'round'; for (const [dx, dy, l] of [[1, 0, r * 0.9], [0, 1, r * 0.9], [0.7, 0.7, r * 0.4], [0.7, -0.7, r * 0.4]]) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-dx * l, -dy * l); ctx.lineTo(dx * l, dy * l); ctx.stroke(); } ctx.restore(); };
const shine = (t, k = 1, o = {}) => () => { const kb = 1 - blink(t, o.kb ?? -9, 0.16); eyePts(kidN).forEach((p) => dot(p, 15 * (o.s ?? 1), '214,230,255', 0.95 * k * kb)); if (o.mabel !== 0) eyePts(mabel).forEach((p) => dot(p, 13 * (o.s ?? 1), '196,255,210', 0.9 * k * (o.mabel ?? 1))); if (o.spark) spark(o.spark, o.sr ?? 40, o.sa ?? 1); };
const DARKF = 'brightness(0.72) saturate(0.8)';
function darkCamp(t, o = {}) { camp(t, Object.assign({ sleep: 1, light: 0, fridge: 1, cold: 0, hemi: 1.0, moon: 75 }, o)); tinInFreezer(t, 1); tin.lid.visible = false; }
const DJ = EV.darkJingle, GL0 = V(-1.55, 0.03, -0.72), GL1 = V(-0.42, 0.03, 0.02);
function L10e(t) {          // in the dark, a jingle: a small gold glint comes hopping across the floor
  darkCamp(t, { kid: awakeKid(t, { head: [0.8, -0.1], look: [-0.5, -0.6], wide: 1 }), mabel: { lie: 1, neck: 0.1, head: [-0.9, 0.2], lid: 0, wide: 0.6, ear: 0.6 } }); fov(42); const n = 5, q = clamp((t - DJ[0]) / (DJ[1] - DJ[0])) * n, i = Math.min(n - 1, Math.floor(q)), ph = q - i, s = (i + ease(clamp(ph / 0.7))) / n, gp = vlerp(GL0, GL1, clamp(s)); gp.y = 0.04 + Math.sin(clamp(ph / 0.7) * PI) * 0.1 * (q < n ? 1 : 0);
  setCol(KT, gp.x - 0.3, 0.012, gp.z - 0.2, 1.0, clamp(ph / 0.7) * 0.8, { gold: 0.9, swing: Math.sin(t * 20) }); const cp = chestPoint(); kidN.reach('L', cp.clone().add(V(-0.1, 0.0, -0.1)));
  shot(K(t, 'L10e'), V(1.25, 0.42, 2.25), V(1.1, 0.42, 2.05), V(-0.35, 0.4, -0.1)); paint(KT.scene, cam, 1, DARKF);
  return shine(t, 1, { spark: gp, sr: 46, sa: 0.55 + 0.45 * Math.abs(Math.sin(t * 19)), kb: C.L10e + 0.6 });
}
function L10f(t) {          // then a click. The jingle has stopped. Claws on the tile: she stands up.
  const u = U(t, 'L10f'), cl = EV.click, up = ease(seg(t, EV.claws[0], EV.claws[1])), rise = ease(seg(t, C.L10f, cl - 0.12)); darkCamp(t, { kid: awakeKid(t, { head: [0.4, -0.1], look: [-0.3, -0.3], wide: 1, gape: 0.3, round: 1 }), mabel: { lie: 1 - up, neck: 0.1, head: [-0.3, 0.15], lid: 0, earUp: 0.4 * up } }); fov(34);
  mabel.root.position.y = 0.09; if (t > cl - 0.12) wearCollar(t, 0); const cp = chestPoint(), np = mabel.collarMount.getWorldPosition(new THREE.Vector3()), gp = vlerp(V(GL1.x, 0.04, GL1.z), np.clone().add(V(0, -0.03, 0.1)), rise); kidN.reach('L', cp.clone().add(V(-0.1, 0.0, -0.1)));
  if (t <= cl - 0.12) setCol(KT, gp.x - 0.2, gp.y, gp.z - 0.2, 0.8, 0.3, { gold: 0.8 });
  shot(K(t, 'L10f'), V(0.95, 0.5, 1.75), V(0.86, 0.5, 1.6), V(0.08, 0.42, 0.2)); paint(KT.scene, cam, 1, DARKF);
  const fl = pulse(t, cl - 0.02, 0.2); return shine(t, 1, { spark: gp, sr: 40 + 60 * fl, sa: 0.6 + 0.4 * fl, kb: cl + 0.25 });
}
// ===================================================================================== line 11: the light comes back
function L11a(t) {          // my sister shook the flashlight back on
  const on = t >= EV.flashOn ? 1 : 0, u = U(t, 'L11a'), sh = on ? 0 : Math.sin(t * 70) * 0.03; camp(t, { sleep: 1, sisUp: true, light: on, fridge: 1, cold: 0, hemi: on ? 1.7 : 0.75, moon: on ? 120 : 60, shake: sh, sis: { lean: 0.1, head: [-0.45, 0.05], look: [0.8, 0.0], wide: 1, brow: 2, gape: 0.5 * on, round: 1 }, kid: awakeKid(t, { head: [0.4, 0] }), mabel: { lie: 0, head: [-0.2, 0.1], lid: 0.25 } }); fov(34);
  mabel.root.position.y = 0.09; wearCollar(t, 0); into(KT, fill2); fill2.color.set(0xFFD9A0); fill2.position.set(-0.3, 0.75, 1.1); fill2.intensity = 2.6 * on;
  shot(K(t, 'L11a'), V(-0.1, 0.7, 2.0), V(-0.14, 0.68, 1.85), V(-0.5, 0.6, 0.48)); paint(KT.scene, cam, 1, on ? 'none' : DARKF); fill2.color.set(0x9FB6F2); return on ? null : shine(t, 1, { mabel: 0 });
}
function awake(t, o = {}) { camp(t, Object.assign({ light: 1, fridge: 1, cold: 0.25, sis: { lean: 0.1, head: [0.5, 0.05], wide: 0.9, brow: 1.8, gape: 0.4, round: 1 }, bro: { lean: 0.1, head: [0.4, 0.1], wide: 1, brow: 2, gape: 0.7 }, dad: { head: [-0.5, 0.1], wide: 1, brow: 2, gape: 0.6 }, mom: { head: [0, 0.1], wide: 0.8, brow: 1.6, gape: 0.4, round: 1 } }, o)); tinInFreezer(t, 1); tin.lid.visible = false; }
function L11b(t) {          // the buckle had fastened itself: Mabel stands, calm, the collar on, the tag swinging
  const u = U(t, 'L11b'), sw = Math.exp(-u * 1.3) * Math.sin(u * 12) * 0.6; awake(t, { kid: awakeKid(t, { lean: 0.25, head: [0.5, -0.1], look: [0.3, -0.5], wide: 1, brow: 2, gape: 0.6, round: 1 }), mabel: { lie: 0, head: [0.5, 0.12], neck: -0.05, lid: 0.3, earUp: 0.3, tail: 0.2, wag: Math.sin(t * 5) * 0.3, brow: 0.5 } }); fov(30);
  mabel.at(0.0, 0.09, 0.14, 0.75); wearCollar(t, sw); into(KT, fill2); fill2.color.set(0xFFD9A0); fill2.position.set(0.5, 0.6, 0.9); fill2.intensity = 2.2; kidN.reach('R', V(0.6, 0.45, 0.3)); belt(KT, 0.12);
  shot(K(t, 'L11b'), V(0.8, 0.56, 1.75), V(0.7, 0.54, 1.55), V(0.14, 0.46, 0.2)); paint(KT.scene, cam); fill2.color.set(0x9FB6F2);
}
function L11c(t) {          // and Mabel stood up and walked out, with me on the end of the belt
  const u = U(t, 'L11c'), k = lin(t, 'L11c'), go = ease(seg(k, 0.1, 1)), mz = lerp(0.5, 1.75, go), kz = lerp(0.0, 0.95, ease(seg(k, 0.3, 1))), upk = ease(seg(k, 0.2, 0.6)), ph = t * 8;
  kt('night', { camp: true, t, hemi: 1.8, front: true, fridge: 1, cold: 0.2 }); fov(44); into(KT, bed, mabel, kidN, flash, fill, sis); bed.position.set(0, 0, 0.1);
  mabel.at(0.05, 0, mz, 0.0).pose({ walk: t * 9, head: [0, 0.1], lid: 0.3, tail: 0.3, earUp: 0.2 }); wearCollar(t, Math.sin(t * 9) * 0.3);
  kidN.at(0.28, lerp(-0.42, 0, upk), kz, 0.0).pose(Object.assign({ lean: 0.5 - 0.25 * upk, head: [0.1, 0.25], wide: 1, brow: 2, gape: 0.5, round: 1, armL: { f: -0.4, o: 0.9 + 0.3 * Math.sin(t * 11), e: 0.6 } }, upk > 0.5 ? walkLegs(ph, 0.5) : { legL: { f: 1.2 * (1 - upk), k: 1.9 * (1 - upk) }, legR: { f: 0.3, k: 1.4 * (1 - upk) } }));
  const cp = chestPoint(); kidN.reach('R', V(0.2, lerp(0.3, 0.6, upk), kz + 0.45)); belt(KT, 0.03);
  sitOn(sis, -0.56, 0.52, 0.5, { lean: 0.1, head: [0.3, 0], wide: 1, brow: 2, gape: 0.5 }); sis.reach('R', V(-0.36, 0.5, 0.8)); flash.g.position.set(-0.36, 0.52, 0.84); flash.g.rotation.set(-0.2, 0.3, 0); flash.on(1, 50); fill.position.set(0.3, 0.8, 1.4); fill.intensity = 3.4;
  shot(K(t, 'L11c'), V(2.45, 0.95, 1.4), V(2.35, 0.9, 1.6), V(0.1, 0.62, 0.85), V(0.1, 0.62, 1.25)); paint(KT.scene, cam);
}
// the family in single file down the hall: Mabel, the child on the belt, the sister with the light, the brother with the hockey stick, Mom, Dad with the frying pan
function fileDown(t, z0, o = {}) { const ph = t * 7, tip = (i) => Math.abs(Math.sin(ph + i * 1.3)) * 0.035, wl = (i, a = 0.5) => walkLegs(ph + i * 1.3, a); into(HL, mabel, kidN, sis, bro, momN, dadN, flash, stick, pan, fill);
  mabel.at(0.0, 0, z0, PI).pose(Object.assign({ walk: t * 9, head: [0, 0.08], lid: 0.3, tail: 0.35, earUp: 0.2 }, o.mabel)); wearCollar(t, Math.sin(t * 9) * 0.3);
  kidN.at(0.2, tip(0), z0 + 0.8, PI).pose(Object.assign({ lean: 0.2, head: [0, 0.1], wide: 0.9, brow: 1.8, gape: 0.3, round: 1, armL: { o: 0.5, f: -0.2 } }, wl(0))); kidN.reach('R', V(0.12, 0.62, z0 + 0.42)); belt(HL, 0.04);
  sis.at(-0.34, tip(1), z0 + 1.35, PI).pose(Object.assign({ head: [0, 0.15], smile: 0.6, brow: 1, lid: 0 }, wl(1, 0.6))); sis.reach('R', V(-0.46, 0.72, z0 + 1.05)); const hp = sis.handPos('R'); flash.g.position.set(hp.x, hp.y + 0.03, hp.z - 0.06); flash.g.rotation.set(0.12, PI + 0.08, 0); flash.on(1, 34);
  bro.at(0.4, tip(2), z0 + 1.95, PI).pose(Object.assign({ lean: 0.18, shrug: 0.8, head: [0.2 * Math.sin(t * 3), 0.1], wide: 1, brow: 1.6, browIn: 0.6, gape: 0.2 }, wl(2, 0.7))); stick.position.set(0.62, 0.78, z0 + 1.8); stick.rotation.set(-0.15, 0, -0.45); bro.reach('R', V(0.58, 1.03, z0 + 1.78)); bro.reach('L', V(0.54, 0.86, z0 + 1.8));
  momN.at(-0.36, tip(3), z0 + 2.55, PI).pose(Object.assign({ head: [0, 0.15], wide: 0.7, brow: 1.4, browIn: 0.6, armL: { f: 0.9, e: 1.9, o: -0.3 }, armR: { f: 0.9, e: 1.9, o: -0.3 } }, wl(3, 0.6)));
  dadN.at(0.3, tip(4), z0 + 3.15, PI).pose(Object.assign({ lean: 0.1, head: [0, 0.22], wide: 0.9, brow: 1.8, gape: 0.3 }, wl(4, 0.7))); dadN.reach('R', V(0.62, 1.6, z0 + 3.05)); pan.position.copy(dadN.handPos('R')); pan.rotation.set(0.1, 0, -0.35 + 0.06 * Math.sin(t * 7));
  fill.position.set(0.0, 1.0, z0 + 0.2); fill.intensity = 3.2; }
function L11d(t) {          // with me still tied to her: and behind us, everyone
  hl(t, 'night', { sconce: 5, hemi: 1.5 }); doorState(t); fov(46); const k = lin(t, 'L11d'); fileDown(t, -0.6 - 0.9 * k);
  shot(K(t, 'L11d'), V(0.1, 1.7, -3.2), V(0.1, 1.72, -3.7), V(0.02, 0.85, 0.0)); paint(HL.scene, cam);
}
// ===================================================================================== line 12: straight to that door
function L12a(t) {          // straight to that door
  hl(t, 'night', { sconce: 6, hemi: 1.5, key: 0.3 }); doorState(t, { spill: 0.7 }); fov(44); const k = lin(t, 'L12a'), z0 = -2.3 - 1.5 * ease(k); fileDown(t, z0);
  shot(0, V(-0.34, 0.62, z0 + 1.0), V(0, 0, 0), V(0.02, 0.5, -5.2)); paint(HL.scene, cam);
}
function L12b(t) {          // she sat down, and looked back at us
  hl(t, 'night', { sconce: 7, hemi: 1.5, key: 0.4 }); doorState(t, { scratch: 1, spill: 1 }); fov(34); const u = U(t, 'L12b'), s = ease(seg(u, 0, 0.3)), back = ease(seg(u, 0.3, 0.6)); into(HL, mabel, fill, kidN);
  mabel.at(0.0, 0, -4.45, PI).pose({ sit: s, head: [-2.3 * back, 0.1], lid: 0.3, earUp: 0.4, tail: 0.3, wag: Math.sin(t * 9) * 0.4 * back, brow: 0.6 }); wearCollar(t, Math.sin(t * 8) * 0.15);
  kidN.at(0.3, 0, -3.4, PI).pose({ armL: { o: 0.2 } }); kidN.reach('R', V(0.2, 0.55, -3.85)); chestLoop.visible = true; into(HL, wristLoop); wristLoop.position.copy(kidN.handPos('R')).add(V(0, 0.05, 0)); setBelt(HL, chestPoint(), kidN.handPos('R'), 0.12);
  fill.position.set(0.3, 0.7, -3.6); fill.intensity = 2.6;
  shot(K(t, 'L12b'), V(-0.5, 0.5, -2.6), V(-0.45, 0.5, -2.85), V(0.02, 0.45, -4.5)); paint(HL.scene, cam);
}
export const S2 = { L07a, L07b, L07c, L07d, L08a, L08b, L08c, L09a, L09b, L09c, L09d, L09e, L09f, L09g, L09h, L10a, L10b, L10d, L10e, L10f, L11a, L11b, L11c, L11d, L12a, L12b };
