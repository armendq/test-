// The Key That Fits No Lock: shots of lines 8 to 15 (the polite knock, Mabel across his doorway, the handle from outside, the key under
// the door, the bike helmet, the bed pulled out, the keyhole no bigger than a button, the little door in the wall).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, V, vlerp, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, ky, kyGold, fill, fill2, sitOn, kneel, inBed, wearHelmet,
  HL, hl, KEYHOLE, keyAtDoor, lieKey, KB, kb, BR, br, nightLight, foldedNote } from './stage.js';
import { orbit } from './shots1.js';

const turnTo = (f, x, z) => Math.atan2(x - f.root.position.x, z - f.root.position.z);
const faceTo = (f, x, z, p = {}) => { f.root.rotation.y = turnTo(f, x, z); f.pose(p); return f; };
const dogHead = () => { mabel.root.updateMatrixWorld(true); return mabel.head.getWorldPosition(V(0, 0, 0)); };
const headOf = (f) => { f.root.updateMatrixWorld(true); return f.headPos(); };
// ===================================================================================== line 8: knocked first, twice, very polite
function L08a(t) {          // the sister, calm, knocks twice on her own palm to show how
  kb(t, { lamp: 0.35 }); into(KB, sis, kidN, fill);
  sitOn(sis, 0.78, -0.55, 0.15, { head: [0.05, 0.05], look: [0, 0.1], brow: 0.4, smile: 0.2, lid: 0.15, armL: { f: 0.95, o: 0.25, e: 1.35, t: 0.3 } }, 0.36);
  sis.root.updateMatrixWorld(true); const pl = sis.handPos('L'), kn = Math.max(pulse(t, EV.palm[0] - 0.08, 0.2), pulse(t, EV.palm[1] - 0.08, 0.2));
  sis.reach('R', pl.clone().add(V(-0.02, 0.09 - 0.07 * kn, 0.02)));
  sitOn(kidN, 0.35, -0.8, 0.45, { head: [0.5, 0.0], look: [0.6, 0], brow: 0.8, smile: 0.35, armL: { f: 0.5, e: 0.6 }, armR: { f: 0.5, e: 0.6 } }, 0.36);
  fill.position.set(0.9, 1.6, 0.9); fill.intensity = 1.5; fov(36); orbit(sis, 1.3, -0.15, -0.1, { k: K(t, 'L08a'), off: V(0, -0.32, 0) }); paint(KB.scene, cam);
}
function knockKey(t, o = {}) {   // the key with its bow to his door, like a knuckle (axis across the hall, bit toward us)
  into(HL, ky, kyGold); const kn = o.kn ?? 0, z = o.z ?? -1.62, y = o.y ?? 1.22, bowF = 0.797 - 0.004;
  ky.root.position.set(bowF - ky.L / 2 - 0.035 * (1 - kn), y, z); ky.root.rotation.set(0, -PI / 2, o.bow ?? 0); ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(PI / 2).rim(1).glint(0.5);
  kyGold.position.set(0.45, y + 0.05, z + 0.25); kyGold.intensity = 0.25; return ky;
}
function L08b(t) {          // tap, tap: the key knocks twice on his door, the KNOCK FIRST sign beside it
  const kn = Math.max(pulse(t, EV.knock[0] - 0.06, 0.16), pulse(t, EV.knock[1] - 0.06, 0.16)); hl(t, { scratch: 2, sconce: 0.5, moon: 140, hemi: 1.6, swing: 0.15 * Math.sin((t - EV.knock[0]) * 9) * Math.exp(-Math.max(0, t - EV.knock[0]) * 2) * (t > EV.knock[0] ? 1 : 0) });
  knockKey(t, { kn }); into(HL, fill2); fill2.position.set(0.0, 1.4, -0.6); fill2.intensity = 1.4;
  fov(34); shot(K(t, 'L08b'), V(0.1, 1.3, -0.72), V(0.14, 1.28, -0.8), V(0.65, 1.15, -1.6)); paint(HL.scene, cam);
}
function L08c(t) {          // very polite: it gives a little bow
  hl(t, { scratch: 2, sconce: 0.5, moon: 140, hemi: 1.6 }); const b = pulse(t, C.L08c + 0.2, 0.75); knockKey(t, { kn: 0, bow: -0.55 * b, y: 1.22 - 0.03 * b }); into(HL, fill2); fill2.position.set(0.0, 1.4, -0.6); fill2.intensity = 1.4;
  fov(30); shot(K(t, 'L08c'), V(0.3, 1.27, -1.05), V(0.32, 1.26, -1.1), V(0.68, 1.18, -1.62)); paint(HL.scene, cam);
}
// ===================================================================================== line 9: Mabel across his doorway
function L09a(t) {          // she lies across his door, chin on her paws, awake
  hl(t, { scratch: 2, sconce: 1.2, moon: 150, hemi: 1.5 }); into(HL, mabel, fill2); const u = U(t, 'L09a');
  mabel.at(0.52, 0, -1.78, 0.05).pose({ lie: 1, neck: 0.85, head: [0.0, -0.05], lid: 0.2, earUp: 0.15, tail: -0.3, wag: 0.2 * Math.sin(u * 3), brow: 0.6 });
  fill2.position.set(-0.2, 1.3, -0.8); fill2.intensity = 2.0; fov(40); shot(K(t, 'L09a'), V(-0.3, 1.05, -0.15), V(-0.25, 1.0, -0.3), V(0.55, 0.35, -1.78)); paint(HL.scene, cam);
}
function L09b(t) {          // he steps over her, annoyed
  hl(t, { scratch: 2, open: 0.35, sconce: 1.6, moon: 150, hemi: 1.5 }); into(HL, mabel, bro, fill2); const u = lin(t, 'L09b');
  mabel.at(0.52, 0, -1.78, 0.05).pose({ lie: 1, neck: 0.7, head: [0.5, 0.35], lid: 0.1, earUp: 0.3, brow: 1.0 });
  bro.at(0.6 - 0.25 * u, 0, -1.5, -PI / 2 + 0.2).pose({ lean: -0.05, legR: { f: 1.25, k: 1.3, o: 0.05 }, legL: { f: -0.1 }, armL: { f: 0.2, o: 0.35 }, armR: { f: 0.3, o: 0.35 }, head: [0.25, -0.45], look: [0.3, -0.6], brow: 0.2, browIn: -0.7, smile: -0.45, lid: 0.3 });
  fill2.position.set(-0.3, 1.6, -0.6); fill2.intensity = 1.6; fov(40); orbit(bro, 1.75, 0.55, -0.35, { k: K(t, 'L09b'), off: V(0, -0.45, 0) }); paint(HL.scene, cam);
}
function L09c(t) {          // her eyes follow him, then go back to his door
  hl(t, { scratch: 2, sconce: 1.2, moon: 150, hemi: 1.5 }); into(HL, mabel, fill2); const b = after(t, C.L09c + 0.5, 0.3);
  mabel.at(0.52, 0, -1.78, 0.05).pose({ lie: 1, neck: 0.75, head: [0.5 - 1.3 * b, 0.25 - 0.1 * b], lid: 0.08, earUp: 0.4, wide: 0.3, brow: 1.2 - 0.4 * b });
  const hp = dogHead(); fill2.position.set(hp.x - 0.4, hp.y + 0.6, hp.z + 0.9); fill2.intensity = 1.8; fov(34); shot(K(t, 'L09c'), hp.clone().add(V(-0.2, 0.18, 0.8)), hp.clone().add(V(-0.18, 0.16, 0.72)), hp.clone().add(V(0, -0.03, 0))); paint(HL.scene, cam);
}
// ===================================================================================== line 10: his room in the dark; the handle turns from outside
const BHEAD = () => headOf(bro);
function broBed(p = {}) { inBed(bro, 0.3, 0.47, 0.06, Object.assign({ look: [0, 0.2] }, p)); }
function L10a(t) {          // in bed, awake in the dark
  br(t, { moon: 55, hemi: 1.0 }); into(BR, bro, fill2); broBed({ lid: 0.1, look: [-0.5, 0.4], brow: 0.5, browIn: 0.2, head: [-0.4, 0] }); const hp = BHEAD();
  fill2.position.set(hp.x + 0.6, hp.y + 0.8, hp.z + 0.8); fill2.intensity = 1.3; fov(36); shot(K(t, 'L10a'), hp.clone().add(V(0.42, 0.62, 0.62)), hp.clone().add(V(0.38, 0.56, 0.55)), hp.clone().add(V(0, 0.02, 0.05))); paint(BR.scene, cam);
}
function L10b(t) {          // the handle on his side of the door goes down, slowly
  br(t, { moon: 55, hemi: 1.0, lever: 0.75 * ease(seg(t, EV.handle[0], EV.handle[1])) }); into(BR, fill2); fill2.position.set(-1.0, 1.4, 0.4); fill2.intensity = 1.2;
  fov(32); shot(K(t, 'L10b'), V(-1.25, 1.12, 0.38), V(-1.3, 1.1, 0.42), V(-1.8, 0.98, 0.72)); paint(BR.scene, cam);
}
function L10c(t) {          // his eyes
  br(t, { moon: 55, hemi: 1.0, lever: 0.75 }); into(BR, bro, fill2); const up = after(t, C.L10c, 0.25);
  sitOn(bro, 0.3, -1.15, -0.85, { lean: -0.35 + 0.3 * up, head: [0, 0.05], look: [0, 0.15], wide: 1, brow: 1.8, browIn: 0.6, round: 0.5, gape: 0.25, armL: { f: -0.3, o: 0.4, e: 0.2 }, armR: { f: -0.3, o: 0.4, e: 0.2 } }, 0.42); bro.legs(false);
  fill2.position.set(-0.6, 1.6, 0.4); fill2.intensity = 1.4; fov(30); orbit(bro, 0.95, 0.3, 0.02, { k: K(t, 'L10c') }); paint(BR.scene, cam);
}
// ===================================================================================== line 11: he yells; nobody in the hall
function L11a(t) {          // he sits up and yells at the door
  br(t, { moon: 60, hemi: 1.1, lever: 0.75 * (1 - after(t, C.L11a + 0.8, 0.5)) }); into(BR, bro, fill2); const y = after(t, C.L11a + 0.05, 0.2), talk = 0.55 + 0.35 * Math.max(0, Math.sin(U(t, 'L11a') * 13));
  sitOn(bro, 0.3, -1.15, -0.85, { lean: 0.1, head: [0, 0.1], look: [0, 0.1], brow: 0.3, browIn: -0.75, gape: talk * y, smile: -0.2, armR: { f: 1.3 * y, o: 0.2, e: 0.2 }, armL: { f: 0.2, o: 0.3, e: 0.6 } }, 0.42); bro.legs(false);
  fill2.position.set(-0.6, 1.6, 0.4); fill2.intensity = 1.5; fov(36); orbit(bro, 1.2, 0.5, 0.05, { k: K(t, 'L11a'), off: V(0, -0.12, 0) }); paint(BR.scene, cam);
}
function L11b(t) {          // the hall: empty; his handle rises back by itself
  hl(t, { scratch: 2, lever: 0.6 * (1 - after(t, C.L11b + 0.2, 0.8)), sconce: 0.8, moon: 150, hemi: 1.4 });
  fov(40); shot(K(t, 'L11b'), V(-0.15, 1.35, 1.1), V(-0.05, 1.3, 0.75), V(0.45, 0.95, -1.9)); paint(HL.scene, cam);
}
// ===================================================================================== line 12: the key under his door
function L12a(t) {          // floor level at his door: the dark gap, and a gold light coming up in it
  br(t, { moon: 45, hemi: 0.9 }); into(BR, kyGold); kyGold.position.set(-2.05, 0.03, 1.05); kyGold.intensity = 0.4 * after(t, C.L12a + 0.4, 0.8);
  fov(36); shot(K(t, 'L12a'), V(-1.05, 0.07, 0.75), V(-1.15, 0.065, 0.8), V(-1.84, 0.03, 1.05)); paint(BR.scene, cam);
}
function L12b(t) {          // it slides in over the floorboards, gold glint
  br(t, { moon: 45, hemi: 0.9 }); const s = ease(seg(t, EV.slide[0], EV.slide[1])); lieKey(BR, lerp(-2.15, -1.38, s), 0.0, 1.0, PI / 2, { glint: 0.4 + 0.6 * pulse(t, EV.slide[1], 0.4), gold: 0.35 });
  fov(38); shot(K(t, 'L12b'), V(-0.85, 0.16, 0.62), V(-0.9, 0.15, 0.66), V(-1.55, 0.02, 1.0)); paint(BR.scene, cam);
}
// ===================================================================================== line 13: we ran in; the bike helmet; the key at the wall
function family(o = {}) {    // Dad, Mom, the narrator and the sister in night clothes, placed and turned toward (tx, tz)
  const [tx, tz] = o.to ?? [0.3, -1.4], P0 = o.at ?? {};
  for (const [f, k, p] of [[dadN, 'dad', { brow: 1.4, wide: 0.8, gape: 0.3, round: 0.6 }], [momN, 'mom', { brow: 1.3, wide: 0.7, round: 0.5, gape: 0.25 }], [kidN, 'kid', { brow: 1.5, wide: 1, gape: 0.35, round: 0.7 }], [sis, 'sis', { brow: 0.8, wide: 0.2, smile: 0.15, look: [0, 0.15] }]]) {
    const q = P0[k]; if (!q) continue; into(BR, f); f.at(q[0], 0, q[1], 0); faceTo(f, tx, tz, Object.assign({}, p, o.pose?.[k] ?? {})); }
}
function L13a(t) {          // the door flies open: the family in the hall light
  const o = eout(seg(t, EV.burst, EV.burst + 0.3)); br(t, { moon: 55, hemi: 1.1, open: o, hall: 110 }); into(BR, fill2);
  family({ to: [0.3, -0.6], at: { dad: [-1.62, 1.0], mom: [-2.05, 0.75], kid: [-2.25, 1.2], sis: [-1.95, 1.3] } });
  fill2.position.set(-0.6, 1.8, 0.2); fill2.intensity = 1.4; fov(40); shot(K(t, 'L13a'), V(0.35, 1.35, -0.2), V(0.25, 1.33, -0.1), V(-1.75, 1.15, 1.05)); paint(BR.scene, cam);
}
const eout = (x) => 1 - Math.pow(1 - x, 3);
function L13b(t) {          // he is standing on his bed in his bike helmet (the laugh)
  br(t, { moon: 60, hemi: 1.3, open: 1, hall: 90 }); into(BR, bro, fill, fill2); wearHelmet(true); const w = 0.06 * Math.sin(U(t, 'L13b') * 9);
  bro.at(0.32, 0.4, -0.95, -0.55).pose({ drop: -0.12, legL: { f: 0.35, k: 0.5, o: 0.25 }, legR: { f: 0.35, k: 0.5, o: 0.25 }, lean: 0.1, armL: { f: 0.35, o: 1.05 + w, e: 0.9 }, armR: { f: 0.35, o: 1.05 - w, e: 0.9 }, head: [0.15, 0.0], look: [0.2, 0.1], wide: 1, brow: 1.8, round: 0.8, gape: 0.4 });
  fill.position.set(-0.4, 1.9, 0.5); fill.intensity = 1.6; fill2.position.set(1.0, 2.0, 0.2); fill2.intensity = 1.2; fov(46); orbit(bro, 2.5, 0.15, -0.75, { k: K(t, 'L13b'), off: V(0, -0.75, 0) }); paint(BR.scene, cam);
}
function L13c(t) {          // over the headboard: the key scratching at the wallpaper behind the bed
  br(t, { moon: 60, hemi: 1.1, open: 1, hall: 90 }); into(BR, ky, kyGold, fill2); const j = 0.5 * Math.sin(t * 23) + 0.35 * Math.sin(t * 37 + 1);
  ky.root.position.set(0.3 + 0.01 * Math.sin(t * 13), 0.98 + 0.006 * Math.sin(t * 29), -1.8 + ky.L / 2 - 0.004); ky.root.rotation.set(0, PI, 0.05 * Math.sin(t * 17)); ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(-PI / 2 + 0.2 * j).rim(1).glint(0.5);
  kyGold.position.set(0.3, 1.1, -1.4); kyGold.intensity = 0.3; fill2.position.set(0.8, 1.6, -0.6); fill2.intensity = 1.2;
  fov(34); shot(K(t, 'L13c'), V(0.62, 1.22, -1.12), V(0.6, 1.2, -1.18), V(0.3, 0.92, -1.75)); paint(BR.scene, cam);
}
function L13d(t) {          // the family, staring at the wall behind his bed
  br(t, { moon: 60, hemi: 1.3, open: 1, hall: 90 }); into(BR, fill2, mabel); family({ to: [0.3, -1.75], at: { dad: [-0.75, 0.55], mom: [-1.15, 0.85], kid: [-0.45, 0.95], sis: [-0.85, 1.15] } });
  mabel.at(-0.2, 0, 0.45, 0).pose({ sit: 1, head: [-0.4, 0.2], earUp: 0.6, brow: 1 }); mabel.root.rotation.y = Math.atan2(0.5, -2.2);
  fill2.position.set(0.2, 1.9, -0.6); fill2.intensity = 1.6; fov(40); shot(K(t, 'L13d'), V(0.25, 1.45, -1.3), V(0.2, 1.43, -1.18), V(-0.75, 1.1, 0.8)); paint(BR.scene, cam);
}
// ===================================================================================== line 14: Dad pulls the bed out; a keyhole no bigger than a button
function L14a(t) {          // Dad heaves the bed out from the wall
  const b = ease(seg(t, EV.bedDrag[0], EV.bedDrag[1])); br(t, { moon: 60, hemi: 1.3, open: 1, hall: 90, bedOut: 1.4 * b }); into(BR, dadN, fill2);
  dadN.at(0.3, 0, 0.62 + 1.4 * b, PI).pose({ lean: -0.25 - 0.1 * b, drop: -0.08, legL: { f: 0.5, k: 0.6 }, legR: { f: -0.2, k: 0.2 }, head: [0, 0.05], squint: 0.6, lid: 0.4, browIn: -0.5, gape: 0.35, smile: -0.2 });
  dadN.root.updateMatrixWorld(true); const fz = 0.25 + 1.4 * b; dadN.reach('R', V(0.12, 0.42, fz)); dadN.reach('L', V(0.48, 0.42, fz));
  fill2.position.set(1.2, 1.8, 0.8); fill2.intensity = 1.5; fov(42); shot(K(t, 'L14a'), V(0.95, 1.55, -1.45), V(0.9, 1.52, -1.4), V(0.3, 1.0, 1.0)); paint(BR.scene, cam);
}
const SDK = V(0.368, 0.495, -1.783);         // the keyhole of the little door (world)
function hoverKey(t, d, s = 1, turn = 0) { into(BR, ky, kyGold); ky.root.scale.setScalar(s); ky.root.position.set(SDK.x, SDK.y + 0.004 * Math.sin(t * 7), SDK.z + (ky.L * s) / 2 + d); ky.root.rotation.set(0, PI, 0); ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(-PI / 2 + turn).rim(1).glint(0.5); kyGold.position.set(SDK.x + 0.1, SDK.y + 0.15, SDK.z + 0.35); kyGold.intensity = 0.3; }
function L14b(t) {          // behind the bed: the old wallpaper, and the key hanging in the air in front of something small
  br(t, { moon: 60, hemi: 1.4, open: 1, hall: 90, bedOut: 1.4 }); hoverKey(t, 0.12, 1); into(BR, fill2); fill2.position.set(0.9, 1.3, -0.6); fill2.intensity = 1.3;
  fov(38); shot(K(t, 'L14b'), V(0.62, 0.9, -0.95), V(0.6, 0.86, -1.02), V(0.33, 0.52, -1.78)); paint(BR.scene, cam);
}
function L14c(t) {          // a keyhole no bigger than a button, and the big key shrinking toward it
  br(t, { moon: 60, hemi: 1.4, open: 1, hall: 90, bedOut: 1.4 }); const k = ease(lin(t, 'L14c')); hoverKey(t, lerp(0.08, 0.025, k), lerp(1, 0.32, k)); into(BR, fill2); fill2.position.set(0.7, 0.9, -1.0); fill2.intensity = 1.0;
  fov(30); shot(K(t, 'L14c'), V(0.47, 0.56, -1.52), V(0.45, 0.54, -1.56), V(0.368, 0.495, -1.785)); paint(BR.scene, cam);
}
// ===================================================================================== line 15: it fit; the little door opens; their faces
function L15a(t) {          // in it goes, and it turns: click
  br(t, { moon: 60, hemi: 1.4, open: 1, hall: 90, bedOut: 1.4 }); const k = ease(seg(t, C.L15a, EV.keyTurn - 0.1)); hoverKey(t, lerp(0.025, -0.012, k), 0.32, (PI / 2) * ease(seg(t, EV.keyTurn - 0.12, EV.keyTurn)));
  into(BR, fill2); fill2.position.set(0.7, 0.9, -1.0); fill2.intensity = 1.0; fov(28); shot(K(t, 'L15a'), V(0.5, 0.56, -1.55), V(0.49, 0.555, -1.57), V(0.368, 0.495, -1.785)); paint(BR.scene, cam);
}
function L15b(t) {          // the little door, the size of a book, swings open inside the wall
  const o = ease(seg(t, EV.wallDoor[0], EV.wallDoor[1])); br(t, { moon: 60, hemi: 1.4, open: 1, hall: 90, bedOut: 1.4, small: o, niche: 0.2 * o }); into(BR.smallDoor, ky); ky.root.scale.setScalar(0.32);
  ky.root.position.set(0.168, 0.135, 0.0128 + (ky.L * 0.32) / 2 - 0.012); ky.root.rotation.set(0, PI, 0); ky.flat(); ky.body.position.set(0, 0, 0); ky.turn(0).rim(1).glint(0.4);
  into(BR, fill2, nightLight, foldedNote); nightLight.g.position.set(0.27, 0.405, -1.985); nightLight.g.rotation.set(0, 0, 0); nightLight.on(0); foldedNote.position.set(0.35, 0.364, -1.94); foldedNote.rotation.set(0, 0.3, 0); fill2.position.set(0.8, 1.0, -0.9); fill2.intensity = 1.1; fov(36); shot(K(t, 'L15b'), V(0.62, 0.72, -1.2), V(0.58, 0.7, -1.26), V(0.3, 0.5, -1.82)); paint(BR.scene, cam);
}
function L15c(t) {          // seen from inside the wall: their faces
  br(t, { moon: 60, hemi: 1.4, open: 1, hall: 90, bedOut: 1.4, small: 1, niche: 0.2 }); into(BR, fill, bro, mabel); wearHelmet(true);
  kneel(dadN, 0.3, -1.08, PI - 0.75, { lean: 0.3, head: [-0.45, -0.15], wide: 1, brow: 1.7, gape: 0.4, round: 0.7 }); into(BR, dadN);
  kneel(kidN, -0.12, -1.05, PI - 0.55, { lean: 0.25, head: [-0.4, -0.1], wide: 1, brow: 1.6, gape: 0.35, round: 0.8 }); into(BR, kidN);
  momN.at(-0.5, 0, -0.78, PI - 0.45).pose({ lean: 0.2, head: [-0.3, -0.3], wide: 0.8, brow: 1.4, round: 0.6, gape: 0.25 }); into(BR, momN);
  sis.at(0.85, 0, -1.15, PI - 0.4).pose({ head: [0, -0.15], brow: 0.8, smile: 0.25, look: [0, -0.2] }); into(BR, sis);
  bro.at(0.6, 0.4, -0.3, PI - 0.2).pose({ lean: 0.3, head: [0, -0.4], wide: 1, brow: 1.9, gape: 0.35, round: 0.8, armL: { f: 0.3, o: 0.2 }, armR: { f: 0.3, o: 0.2 } });
  mabel.at(0.05, 0, -0.85, PI).pose({ sit: 1, head: [0, -0.3], earUp: 0.6, brow: 1 });
  fill.position.set(1.0, 1.8, -1.3); fill.intensity = 1.3; fov(50); shot(K(t, 'L15c'), V(1.7, 1.5, -1.7), V(1.66, 1.48, -1.66), V(0.12, 1.2, -0.75)); paint(BR.scene, cam);
}
export const S2 = { L08a, L08b, L08c, L09a, L09b, L09c, L10a, L10b, L10c, L11a, L11b, L12a, L12b, L13a, L13b, L13c, L13d, L14a, L14b, L14c, L15a, L15b, L15c };
