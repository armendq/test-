// The Music Box Nobody Wound: shots of lines 1 to 9 (frame 0 at the kitchen table, the town's rule, the box comes back, the house's rule,
// the freezer, the socks, the helmet, the twirl, the howl, Mom's singing, Mr. Hush at our window, his street of HUSH houses).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, SEPIA, memoryFrame, SANS, chip,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, hush, neighbor, mb, mbGold, fill, fill2, boxAt, drumAt, horn, nb, pen, coinTin, coin, horn2, setPage, pageOne, sockBall, sockPile, sock, tin,
  sitOn, kneel, walkLegs, inBed, face, orbit, wearHelmet, KT, kt, FR, OUT, DOORWAY, hushAtWindow, hushNotes, HL, hl, KB, kb, EX, exNight, lampEX, signEX, ST, PORCH, KS } from './stage.js';

const sh = (t, a = 1) => a * (0.6 * Math.sin(t * 31) + 0.4 * Math.sin(t * 47 + 1));                       // a shiver
// the box playing: the cylinder turns while one of the melody phrases of cuts.py plays (EV.mel), and halts where the phrase stops
export const drumT = (t) => { let a = 0; for (const [t0, gap, n] of EV.mel) a += clamp((t - t0) / gap, 0, n) * 0.5; if (t > EV.full[0]) a += clamp((t - EV.full[0]) / EV.full[1], 0, 3) * 0.5; return a + t * 0.02; };
// ===================================================================================== FRAME 0 (and the last picture): the box on the kitchen table at midnight, the horn at the window
export const BOX0 = V(0.0, 0.775, 0.3), CAM0 = V(0.0, 0.95, 1.46), LOOK0 = V(0.0, 1.13, -0.8);
export const lid0 = (u) => 0.18 + 0.42 * ease(clamp(u / 1.8));               // frame 0: the lid already rising at 0.0 s (0.18) and still rising at 1.7 s
export function table0(t, u, o = {}) {
  kt('night', { moon: 120, hemi: 1.7 }); into(KT, fill, fill2); fill.position.set(0.5, 1.4, 1.2); fill.intensity = 1.4; fill2.position.set(-0.6, 1.8, 0.4); fill2.intensity = 2.2;
  boxAt(KT, BOX0.x, BOX0.y, BOX0.z, 0, { open: o.open ?? lid0(u), spin: o.spin ?? u * 1.9, rim: 1, glint: 0.4 + 0.3 * Math.max(0, Math.sin(u * 7)), gold: 0.9 });
  hushAtWindow(t, { press: o.press ?? 1, lick: 0, bellX: -0.12, bellY: 1.52, nod: o.nod ?? 0.02 * Math.sin(u * 3) });
  fov(34); aim(cam, o.cam ?? CAM0, o.look ?? LOOK0); paint(KT.scene, cam);
}
function L01a(t) { table0(t, t); }
// ===================================================================================== line 1: the town sign under the street lamp; the porch trumpet and the coin
function L01b(t) { fov(34); shot(K(t, 'L01b'), V(0.7, 1.55, 8.4), V(0.45, 1.6, 7.9), V(-1.2, 1.25, 5.4)); paint(ST.scene, cam); }
function L01c(t) {           // a sleepy man in pyjamas on his porch blows one note; a coin flips from his hand into Mr. Hush's tin
  const u = U(t, 'L01c'), blow = after(t, EV.trumpet - 0.05, 0.12) * (1 - after(t, EV.trumpet + 0.45, 0.15)), x0 = PORCH.x;
  into(ST, neighbor, horn2, hush, coinTin, coin); neighbor.at(x0 - 0.35, PORCH.y, PORCH.z + 0.25, 0.35).pose({ lid: 0.62, brow: 0.4 + 0.8 * blow, round: 0.6, gape: 0.25 + 0.2 * blow, head: [0.1, 0.12], armL: { f: 1.2, o: 0.1, e: 1.4 }, armR: { f: 1.2, o: -0.1, e: 1.5 } });
  neighbor.root.updateMatrixWorld(true); const mp = neighbor.mouthPos(), fwd = V(Math.sin(0.35), 0.25, Math.cos(0.35)).normalize(); horn2.position.copy(mp); horn2.lookAt(mp.clone().add(fwd)); neighbor.reach('R', mp.clone().addScaledVector(fwd, 0.16).add(V(0, -0.04, 0))); neighbor.reach('L', mp.clone().addScaledVector(fwd, 0.1).add(V(0.03, -0.05, 0)));
  hush.at(x0 + 0.95, 0, PORCH.z + 1.75, -PI / 2 + 0.35).pose({ lid: 0.5, squint: 0.5, browIn: -0.6, smile: -0.3, head: [-0.1, 0.1], look: [0.3, 0.2], armL: { f: 0.9, o: 0.2, e: 0.6 } });
  hush.root.updateMatrixWorld(true); const tp = hush.handPos('L').add(V(0, 0.03, 0)); coinTin.position.copy(tp).add(V(0, -0.02, 0));
  const k = seg(t, EV.coin - 0.55, EV.coin), a = V(x0 - 0.2, PORCH.y + 1.0, PORCH.z + 0.5); coin.position.copy(vlerp(a, tp.clone().add(V(0, 0.08, 0)), k)); coin.position.y += Math.sin(k * PI) * 0.7; coin.rotation.set(k * 18, 0, k * 5); coin.visible = k < 1;
  fov(40); shot(K(t, 'L01c'), V(x0 + 0.9, 1.4, PORCH.z + 5.0), V(x0 + 0.85, 1.42, PORCH.z + 4.75), V(x0 + 0.45, 1.2, PORCH.z + 0.9)); paint(ST.scene, cam);
}
// ===================================================================================== line 2: the box comes back: in the hall at midnight, the key that never turns, the lid opens by itself
function hallNight(t) { hl(t, { sconce: 0.6, moon: 150, hemi: 1.6 }); into(HL, fill2); fill2.position.set(0.3, 0.6, -1.8); fill2.intensity = 1.6; }
function L02a(t) { hallNight(t); boxAt(HL, 0.05, 0, -2.75, 0.15, { rim: 0.4 + 0.6 * K(t, 'L02a'), gold: 0.4 }); fov(36); shot(K(t, 'L02a'), V(0.3, 0.55, -0.9), V(0.25, 0.45, -1.3), V(0.0, 0.12, -2.9)); paint(HL.scene, cam); }
function L02b(t) { hallNight(t); boxAt(HL, 0.05, 0, -2.75, 0.15, { rim: 1, glint: 0.6, gold: 0.7 }); fov(30); shot(K(t, 'L02b'), V(0.22, 0.24, -2.15), V(0.18, 0.2, -2.3), V(0.04, 0.07, -2.75)); paint(HL.scene, cam); }
function L02c(t) { hallNight(t); boxAt(HL, 0.05, 0, -2.75, 0.15, { rim: 1, gold: 0.7, wind: 0 }); fov(28); shot(K(t, 'L02c'), V(0.5, 0.2, -2.5), V(0.46, 0.18, -2.56), V(0.19, -0.01, -2.77)); paint(HL.scene, cam); }
function L02d(t) { hallNight(t); const k = ease(seg(t, EV.lidUp2, EV.lidUp2 + 0.8)); boxAt(HL, 0.05, 0, -2.75, 0.15, { open: 0.75 * k, spin: drumT(t), rim: 1, glint: 0.5 + 0.5 * k, gold: 0.5 + 0.6 * k });
  fov(32); shot(K(t, 'L02d'), V(0.12, 0.3, -2.12), V(0.12, 0.27, -2.22), V(0.05, 0.08, -2.75)); paint(HL.scene, cam); }
function L02e(t) { hallNight(t); boxAt(HL, 0.05, 0, -2.75, 0.15, { open: 0.75, spin: drumT(t), rim: 1, glint: 0.8, gold: 1.0 }); fov(30); shot(K(t, 'L02e'), V(0.1, 0.3, -2.5), V(0.08, 0.26, -2.56), V(0.04, 0.1, -2.76)); paint(HL.scene, cam); }
// ===================================================================================== line 3: the house's rule: our house at midnight, the keeping shelves, the things wake and go looking
function L03a(t) { exNight({ win: 3, lit: 0.4 + 0.6 * after(t, C.L03a + 0.3, 0.5) }); fov(40); shot(K(t, 'L03a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.6), V(0, 4.0, -5.4), V(0, 4.6, -5.4)); paint(EX.scene, cam); }
function L03b(t) { KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const x = lerp(-0.45, 0.4, K(t, 'L03b')); shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam); }
function L03c(t) { KS.stir(t, seg(t, C.L03c + 0.05, C.L03c + 0.7)); KS.dust.userData.drift(t); fov(36); shot(K(t, 'L03c'), V(-0.15, 1.62, 1.9), V(-0.3, 1.6, 1.55), V(-0.5, 1.55, 0)); paint(KS.scene, cam); }
function L03d(t) { hallNight(t); HL.sconce.l.intensity = 2.2; const u = U(t, 'L03d'); boxAt(HL, 0.0, 0, -3.4 + 0.25 * ease(clamp(u / 1.6)), 0, { rim: 1, glint: 0.6, gold: 1.0, open: 0.1 + 0.05 * Math.sin(u * 6) });
  fov(38); shot(K(t, 'L03d'), V(0.3, 0.9, -0.2), V(0.25, 0.8, -0.6), V(0.0, 0.4, -4.4)); paint(HL.scene, cam); }
// ===================================================================================== line 4: Mom puts the box in the freezer; it plays slower, and colder
function L04a(t) {          // Mom (robe) at the open freezer drops the box in beside the cookie tin
  kt('night', { fridge: 1, cold: 0.35, t, moon: 110 }); into(KT, momN, fill); const u = U(t, 'L04a'), k = ease(seg(t, EV.freezerDrop - 0.4, EV.freezerDrop));
  momN.at(-1.42, 0, -0.5, -PI / 2 + 0.2).pose({ lid: 0.2, browIn: 0.5, brow: 0.4, smile: -0.4, head: [0.15, 0.2], look: [0.2, 0.3], lean: 0.08 });
  const bp = vlerp(V(-1.6, 1.42, -0.62), FR.SLOT.clone().add(V(0.12, 0, 0.12)), k); boxAt(KT, bp.x, bp.y - 0.04, bp.z, -PI / 2 + 0.3, { open: 0.0, rim: 1, gold: 0.6 }); momN.reach('R', bp.clone().add(V(0.06, 0.07, 0.04)));
  fill.position.set(-1.0, 1.9, 0.8); fill.intensity = 1.6; fov(40); shot(K(t, 'L04a'), V(-1.95, 1.62, 0.5), V(-1.93, 1.6, 0.4), V(-1.6, 1.38, -0.6)); paint(KT.scene, cam); }
function L04b(t) {          // inside the freezer: the box with frost on its lid, open, still playing, slower
  kt('night', { fridge: 1, cold: 0.22, t, moon: 90 }); const s = FR.SLOT.clone().add(V(0.12, 0, 0.12)); boxAt(KT, s.x, s.y - 0.04, s.z, -PI / 2 + 0.3, { open: 0.45 + 0.04 * Math.sin(t * 2), spin: drumT(t), frost: 0.5 + 0.3 * K(t, 'L04b'), rim: 1, gold: 0.4 });
  fov(34); shot(K(t, 'L04b'), V(-1.15, 1.58, -0.3), V(-1.22, 1.56, -0.36), V(-1.98, 1.31, -0.72)); paint(KT.scene, cam); }
function L04c(t) { kt('night', { fridge: 1, cold: 0.28, t, moon: 90 }); const s = FR.SLOT.clone().add(V(0.12, 0, 0.12)); boxAt(KT, s.x, s.y - 0.04, s.z, -PI / 2 + 0.3, { open: 0.42, spin: drumT(t), frost: 0.85 + 0.15 * K(t, 'L04c'), rim: 0.7, gold: 0.3 });
  fov(28); shot(K(t, 'L04c'), V(-1.45, 1.52, -0.5), V(-1.5, 1.5, -0.54), V(-1.97, 1.31, -0.72)); paint(KT.scene, cam); }
// ===================================================================================== line 5: Dad wraps it in every sock he owns; it plays through all of them
function socksTable(t) { kt('lamp', { lamp: 10, moon: 60 }); into(KT, dadN, fill); fill.position.set(0.6, 1.6, 1.5); fill.intensity = 0.9; }
const held = []; function hold(s, p, u) { held.forEach((x) => x.parent && x.parent.remove(x)); held.length = 0; s.position.copy(p); s.rotation.set(0.3, u * 2, 0.4); KT.scene.add(s); held.push(s); }
const redSock = sock(0xB5361F);
function L05a(t) { socksTable(t); const u = U(t, 'L05a'); boxAt(KT, 0.05, 0.775, 0.05, 0.1, { rim: 0.8, gold: 0.4 }); into(KT, sockPile); sockPile.position.set(-0.45, 0.77, 0.12); sockPile.rotation.y = 0.3;
  dadN.at(0.0, 0, -0.62, 0).pose({ lean: 0.22, lid: 0.25, browIn: -0.5, brow: 0.3, smile: -0.2, tongue: 0.6, tongueSide: 1, head: [0, -0.25], look: [0, -0.6] });
  dadN.reach('L', V(-0.08, 0.86 + 0.03 * Math.sin(u * 9), 0.1)); dadN.reach('R', V(0.16, 0.86 + 0.03 * Math.sin(u * 9 + 2), 0.06)); hold(redSock, V(0.05, 0.88, 0.07), u);
  fov(40); shot(K(t, 'L05a'), V(0.45, 1.45, 1.7), V(0.4, 1.42, 1.55), V(0.0, 1.12, -0.3)); paint(KT.scene, cam); held.forEach((x) => x.parent && x.parent.remove(x)); }
function L05b(t) { socksTable(t); const u = U(t, 'L05b'), k = K(t, 'L05b'); into(KT, sockBall); sockBall.position.set(0.05, 0.775, 0.05); sockBall.scale.setScalar(0.5 + 0.5 * k); sockBall.children.forEach((s, i) => (s.visible = i < 8 + Math.floor(18 * k)));
  dadN.at(0.0, 0, -0.62, 0).pose({ lean: 0.2, lid: 0.15, wide: 0.2, browIn: -0.6, brow: 0.6, smile: -0.1, tongue: 0.8, head: [0.1 * Math.sin(u * 5), -0.2], look: [0, -0.5] });
  dadN.reach('L', V(-0.12, 0.93, 0.05)); dadN.reach('R', V(0.2, 0.93 + 0.04 * Math.sin(u * 12), 0.05));
  fov(30); orbit(dadN, 1.05, 0.35, -0.15, { k, off: V(0.05, -0.2, 0.1) }); paint(KT.scene, cam); }
function L05c(t) { socksTable(t); const u = U(t, 'L05c'); into(KT, sockBall); sockBall.scale.setScalar(1); sockBall.children.forEach((s) => (s.visible = true)); const b = 0.012 * Math.abs(Math.sin(u * 12)); sockBall.position.set(0.05, 0.775 + b, 0.05); sockBall.rotation.z = 0.04 * Math.sin(u * 12);
  KT.chairs[0].visible = true; KT.chairs[0].position.set(0, 0, -0.86); sitOn(dadN, 0.0, -0.8, 0, { lid: 0.35, brow: 0.9, browIn: 0.2, smile: -0.35, head: [0, -0.15], look: [0, -0.4], armL: { f: 0.9, o: 0.3, e: 1.6 }, armR: { f: 0.9, o: 0.3, e: 1.6 } }, 0.47);
  fov(38); shot(K(t, 'L05c'), V(0.35, 1.18, 1.45), V(0.32, 1.16, 1.35), V(0.02, 1.0, -0.35)); paint(KT.scene, cam); KT.chairs[0].visible = false; }
// ===================================================================================== line 6: the brother in helmet and headphones; the sister twirls; Mabel howls; Mr. Hush writes a second line
function L06a(t) { kb(t, { lamp: 0.0, moon: 80 }); into(KB, bro, fill2); wearHelmet(true); inBed(bro, 0.75, 0.56, -0.55, { lid: 1, browIn: 0.6, brow: -0.2, smile: -0.25 }); fill2.position.set(0.9, 1.6, -0.9); fill2.intensity = 2.4;
  fov(36); shot(K(t, 'L06a'), V(1.45, 1.4, -0.65), V(1.35, 1.3, -0.85), V(0.75, 0.55, -1.75)); paint(KB.scene, cam); }
function L06b(t) { kb(t, { lamp: 0, moon: 80 }); into(KB, bro, fill2); wearHelmet(true); const u = U(t, 'L06b'); inBed(bro, 0.75, 0.56, -0.55, { lid: 1, browIn: 0.9 + 0.3 * Math.sin(u * 8), brow: -0.4, smile: -0.4, squint: 1 }); fill2.position.set(0.9, 1.4, -1.2); fill2.intensity = 2.4;
  fov(30); shot(K(t, 'L06b'), V(1.0, 1.05, -1.05), V(0.95, 1.0, -1.15), V(0.75, 0.6, -1.85)); paint(KB.scene, cam); }
function L06c(t) { kb(t, { lamp: 0.6, moon: 80 }); into(KB, sis, fill); const u = U(t, 'L06c'); sis.at(-0.3, 0.02 + 0.03 * Math.abs(Math.sin(u * 6)), -0.2, 0.15 + PI * 2 * ease(lin(t, 'L06c'))).pose({ joy: 1, smile: 0.9, brow: 0.8, head: [0, 0.15, 0.2], armL: { f: 0.3, o: 1.4, e: 0.2 }, armR: { f: 0.3, o: 1.4, e: 0.2 }, legL: { f: 0.3, k: 0.6 } });
  fill.position.set(0.2, 1.5, 1.4); fill.intensity = 2.2; fov(38); shot(K(t, 'L06c'), V(0.2, 0.95, 2.0), V(0.15, 0.9, 1.8), V(-0.3, 0.62, -0.2)); paint(KB.scene, cam); }
function mabelHowl(t, o = {}) { mabel.at(o.x ?? 0.0, 0, o.z ?? 0.0, o.ry ?? 0.6).pose({ sit: 1, head: [0.15, 0.62], neck: -0.25, jaw: 1.0, lid: 0.9, ear: 0.6, tail: 0.3, brow: 1 }); }
function L06d(t) { kb(t, { lamp: 0.3, moon: 90 }); into(KB, mabel, fill); mabelHowl(t, { x: -0.6, z: 0.2, ry: 0.5 }); fill.position.set(0.2, 1.2, 1.4); fill.intensity = 2.2; into(KB, sis); mabel.at(-0.75, 0, -0.05, PI / 2); sis.at(0.3, 0, -0.45, 0.2 + PI * 2 * ease(lin(t, 'L06d'))).pose({ joy: 1, smile: 0.9, armL: { f: 0.3, o: 1.4, e: 0.2 }, armR: { f: 0.3, o: 1.4, e: 0.2 } });
  fov(42); shot(K(t, 'L06d'), V(-0.3, 0.85, 2.0), V(-0.32, 0.84, 1.9), V(-0.38, 0.58, -0.2)); paint(KB.scene, cam); }
function L06e(t) { kb(t, { lamp: 0.3, moon: 90 }); into(KB, mabel, fill); mabelHowl(t, { x: -0.6, z: 0.2, ry: 0.5 }); fill.position.set(-1.2, 1.2, 1.0); fill.intensity = 2.4; mabel.root.updateMatrixWorld(true); const mh = mabel.head.getWorldPosition(V(0, 0, 0));
  fov(32); shot(K(t, 'L06e'), mh.clone().add(V(-0.75, 0.0, 0.42)), mh.clone().add(V(-0.68, 0.0, 0.38)), mh.clone().add(V(0.04, 0.02, 0))); paint(KB.scene, cam); }
function hushUnderWindow(t, o = {}) { exNight({ win: 0, lit: o.lit ?? 1, lampAt: [-4.6, 0, -0.6], hemi: 1.4 }); into(EX, hush, horn, fill); fill.position.set(-1.0, 2.2, 0.4); fill.intensity = 3.0; hush.at(o.x ?? -1.85, 0, o.z ?? -1.6, o.ry ?? -0.2).pose(Object.assign({ lid: 0.5, squint: 0.5, browIn: -0.6, smile: -0.35, head: [-0.2, 0.35], look: [-0.4, 0.6] }, o.pose ?? {})); }
function L06f(t) { hushUnderWindow(t, { ry: 0.35, pose: { head: [0.1, -0.35], look: [0, -0.7], lid: 0.45 } }); hide1(horn); setPage(pageOne); const u = U(t, 'L06f'); hushNotes(u * 1.6, { dy: -0.36, out: 0.3, tilt: 1.0 });
  into(EX, fill); hush.root.updateMatrixWorld(true); fill.position.copy(hush.headPos()).add(V(0.5, 0.3, 0.9)); fill.intensity = 2.0; fov(34); orbit(hush, 1.8, -0.3, -0.05, { k: K(t, 'L06f'), off: V(0, -0.28, 0) }); paint(EX.scene, cam); }
const hide1 = (o) => { const r = o.g ?? o; if (r.parent) r.parent.remove(r); };
// ===================================================================================== line 7: Mom always said she couldn't sing; Mabel leaves the room
function L07a(t) { kt('lamp', { lamp: 16, moon: 50 }); into(KT, mom, fill); const k = after(t, C.L07a + 0.45, 0.3);
  mom.at(-0.95, 0, -1.6, 0.45).pose({ lid: 0.2 + 0.6 * k, brow: 0.5 + 0.8 * k, smile: 0.3, gape: 0.55 * k, round: 0.3, head: [0, 0.15 * k, 0.12 * k], armL: { f: 0.6, o: 0.2, e: 1.4 }, armR: { f: 0.4 + 0.6 * k, o: 0.4, e: 1.2 } });
  fill.position.set(-0.3, 1.7, -0.4); fill.intensity = 2.0; fov(38); shot(K(t, 'L07a'), V(0.05, 1.55, 0.2), V(0.0, 1.52, 0.05), V(-0.95, 1.3, -1.55)); paint(KT.scene, cam); }
function L07b(t) { kt('lamp', { lamp: 16, moon: 50 }); into(KT, mom, fill); const u = U(t, 'L07b'), w = 0.5 + 0.5 * Math.sin(u * 7);
  mom.at(-0.95, 0, -1.6, 0.45).pose({ lid: 0.85, brow: 1.4 + 0.4 * w, browIn: 0.5, smile: 0.2, gape: 0.55 + 0.25 * w, round: 0.4, head: [0.08 * Math.sin(u * 3), 0.18, 0.15 * Math.sin(u * 2.4)], armL: { f: 0.6, o: 0.2, e: 1.4 }, armR: { f: 1.1, o: 0.5, e: 0.8 } });
  fill.position.set(-0.4, 1.8, -0.6); fill.intensity = 2.0; fov(30); orbit(mom, 0.95, 0.3, 0.02, { k: K(t, 'L07b') }); paint(KT.scene, cam); }
function L07c(t) { kt('lamp', { lamp: 16, moon: 50 }); into(KT, mom, mabel, fill); const u = U(t, 'L07c'), k = clamp(u / 1.05);
  mom.at(-0.95, 0, -1.6, 0.45).pose({ lid: 0.85, brow: 1.5, smile: 0.2, gape: 0.7, round: 0.4, head: [0, 0.18, 0.1], armR: { f: 1.1, o: 0.5, e: 0.8 } });
  const x = lerp(0.2, 1.75, ease(clamp((k - 0.2) / 0.8)));
  mabel.at(x, 0, 0.75 - 0.15 * k, PI / 2 - 0.25).pose(k < 0.25 ? { lie: 1 - k * 4, head: [0.4, 0.1], lid: 0.6, ear: 0.8 } : { walk: u * 9, head: [-0.5, -0.1], lid: 0.55, ear: 1, tail: -0.7, brow: 1 });
  fill.position.set(0.8, 1.4, 1.6); fill.intensity = 2.0; fov(40); aim(cam, V(x - 0.2, 0.9, 2.75), V(x, 0.42, 0.6)); paint(KT.scene, cam); }
// ===================================================================================== line 8: every night, Mr. Hush under our window with a listening horn and a pencil
function hornUp(o = {}) { hush.root.updateMatrixWorld(true); const ear = hush.head.localToWorld(V(-hush.hr * 0.98, -hush.hr * 0.06, 0)), tip = o.tip ?? V(-2.2, 1.3, -2.33), dir = tip.clone().sub(ear).normalize(); horn.g.position.copy(ear);
  horn.g.quaternion.setFromUnitVectors(V(0, 1, 0), dir); horn.g.scale.setScalar(Math.min(1.6, tip.distanceTo(ear) / 0.33)); hush.reach('R', ear.clone().addScaledVector(dir, 0.18).add(V(0, -0.04, 0)), -0.3); }
function L08a(t) { hushUnderWindow(t, { ry: -0.15 }); hush.pose({ lid: 0.5, squint: 0.5, browIn: -0.6, smile: -0.35, head: [-0.25, 0.15, -0.15], look: [-0.5, 0.5] }); hornUp({ tip: V(-2.2, 1.45, -2.32) }); hushNotes(0, { dy: -0.42, out: 0.28, tilt: 0.8 });
  fov(40); shot(K(t, 'L08a'), V(0.2, 1.3, 2.9), V(0.05, 1.32, 2.6), V(-1.85, 1.55, -1.7)); paint(EX.scene, cam); }
function L08b(t) { hushUnderWindow(t, { ry: -0.15 }); hush.pose({ lid: 0.55, squint: 0.6, browIn: -0.7, smile: -0.4, head: [-0.25, 0.15, -0.15], look: [-0.6, 0.4] }); hornUp({ tip: V(-2.2, 1.45, -2.32) }); hushNotes(0, { dy: -0.42, out: 0.28, tilt: 0.8 });
  fov(30); orbit(hush, 1.15, 0.35, 0.0, { k: K(t, 'L08b'), off: V(-0.12, 0.0, 0) }); paint(EX.scene, cam); }
function L08c(t) { hushUnderWindow(t, { ry: -0.15 }); hush.pose({ lid: 0.5, squint: 0.5, browIn: -0.6, smile: -0.3, head: [-0.25, 0.15, -0.15], look: [-0.5, 0.5] }); hornUp({ tip: V(-2.2, 1.45, -2.32) }); hushNotes(0, { dy: -0.42, out: 0.28, tilt: 0.8, hover: 0.03 + 0.01 * Math.sin(t * 8) });
  fov(36); orbit(hush, 1.3, 0.2, -0.25, { k: K(t, 'L08c'), off: V(-0.15, -0.3, 0) }); paint(EX.scene, cam); }
// ===================================================================================== line 9: Mr. Hush keeps our town quiet; he collects houses; ours was the last one on his street
function hushWalk(t, x, ph) { into(ST, hush, horn); hush.at(x, 0, 3.7, PI / 2).pose(Object.assign({ lid: 0.45, squint: 0.4, browIn: -0.5, smile: 0.15, head: [-0.35, 0.05], look: [-0.6, 0], armL: { f: 0.2 * Math.sin(ph), o: 0.1 }, armR: { f: 0.9, o: 0.25, e: 1.3 } }, walkLegs(ph, 0.35)));
  hush.root.position.y = 0.015 * Math.abs(Math.sin(ph)); hush.root.updateMatrixWorld(true); const hp = hush.handPos('R'); horn.g.position.copy(hp).add(V(0, 0.02, 0)); horn.g.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.35, 0.9, 0.1).normalize()); horn.g.scale.setScalar(1.1); }
function L09a(t) { const u = U(t, 'L09a'), x = 6.0 + u * 1.1; hushWalk(t, x, u * 7); fov(40); aim(cam, V(x + 1.2, 1.5, 8.4), V(x + 0.3, 1.75, 1.5)); paint(ST.scene, cam); }
function L09b(t) { const u = U(t, 'L09b'), x = 17.5 + u * 1.1; hushWalk(t, x, u * 7); const g = ST.GAP * 2 + 1.0; into(ST, fill); fill.position.set(g + 0.4, 1.4, 3.3); fill.intensity = 2.5; fov(30); shot(K(t, 'L09b'), V(g + 0.3, 1.1, 3.45), V(g + 0.25, 1.08, 3.3), V(g - 0.12, 0.92, 2.68)); paint(ST.scene, cam); }
function L09c(t) { const u = U(t, 'L09c'), k = ease(clamp(u / 1.0)), x = ST.OURS + lerp(-2.4, 0.15, k); hushWalk(t, x, k < 1 ? u * 7 : 0); if (k >= 1) hush.pose({ lid: 0.3, squint: 0.2, browIn: -0.8, brow: 0.6, smile: 0.25, head: [-0.9, 0.1], look: [-0.8, -0.2], armR: { f: 0.9, o: 0.25, e: 1.3 } });
  ST.houses[ST.N - 1].lit(1, 1, 0xFFD27A); fov(40); shot(K(t, 'L09c'), V(ST.OURS + 2.4, 1.5, 9.0), V(ST.OURS + 2.2, 1.52, 8.6), V(ST.OURS + 0.4, 1.7, 1.2)); paint(ST.scene, cam); }
export const S1 = { L01a, L01b, L01c, L02a, L02b, L02c, L02d, L02e, L03a, L03b, L03c, L03d, L04a, L04b, L04c, L05a, L05b, L05c, L06a, L06b, L06c, L06d, L06e, L06f, L07a, L07b, L07c, L08a, L08b, L08c, L09a, L09b, L09c };
export { hornUp, hushUnderWindow, mabelHowl, hallNight, socksTable, hide1 };
