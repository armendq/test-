// The Key That Fits No Lock: shots of lines 16 to 22 (the night-light and the note, the brother goes quiet, the hold, Mabel knew,
// the sister plugs in the light and holds his hand, the window latch again, the light years later, and back to frame 0: the loop).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, V, vlerp, paint, aim, cap, soft, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, SEPIA, memoryFrame, keyAtDoor,
  bro, sis, dadN, momN, kidN, mabel, ky, kyGold, fill, fill2, sitOn, kneel, wearHelmet, helmet, nightLight, foldedNote, notePlane, NICHE, BR, br, HL, hl, GR, everyone, DUR } from './stage.js';
import { orbit, door0, windowCheck } from './shots1.js';

const headOf = (f) => { f.root.updateMatrixWorld(true); return f.headPos(); };
const faceTo = (f, x, z) => { f.root.rotation.y = Math.atan2(x - f.root.position.x, z - f.root.position.z); return f; };
const dogHead = () => { mabel.root.updateMatrixWorld(true); return mabel.head.getWorldPosition(V(0, 0, 0)); };
const finger = cap(0.011, 0.045, soft(0xDDA883), { p: [0, 0.035, 0.006] }); everyone.push(finger);
const WARM = { moon: 55, hemi: 1.3, open: 1, hall: 35, bedOut: 1.4 };
// ===================================================================================== line 16: inside the wall; the note
function nicheThings(o = {}) { into(BR, nightLight, foldedNote); nightLight.g.position.set(0.27, 0.405, -1.985); nightLight.g.rotation.set(0, 0, 0); nightLight.on(o.on ?? 0); foldedNote.position.set(0.35, 0.364, -1.94); foldedNote.rotation.set(0, 0.3, 0); }
function L16a(t) {          // an old night-light and a folded note in the little cupboard
  br(t, Object.assign({}, WARM, { small: 1, niche: 0.25 })); nicheThings(); into(BR, fill2); fill2.position.set(0.5, 0.8, -1.3); fill2.intensity = 0.6;
  fov(34); shot(K(t, 'L16a'), V(0.42, 0.66, -1.3), V(0.4, 0.63, -1.38), V(0.3, 0.44, -1.96)); paint(BR.scene, cam);
}
function L16b(t) {          // Dad unfolds the note; the others lean in over his shoulders
  br(t, Object.assign({}, WARM, { small: 1, niche: 0.3 })); into(BR, dadN, kidN, momN, sis, notePlane, fill); const u = ease(seg(t, EV.unfold - 0.15, EV.unfold + 0.35));
  kneel(dadN, 0.3, -1.3, 0, { lean: 0.05, head: [0, -0.25], look: [0, -0.5], brow: 1.0, browIn: 0.3, lid: 0.12 }); dadN.root.updateMatrixWorld(true);
  const hp = dadN.headPos(), np = V(hp.x, hp.y - 0.36, hp.z + 0.32); notePlane.position.copy(np); notePlane.rotation.set(-0.35, PI, 0); notePlane.scale.set(0.55, 0.55 * lerp(0.34, 1, u), 1);
  dadN.reach('R', np.clone().add(V(-0.1, 0, 0))); dadN.reach('L', np.clone().add(V(0.1, 0, 0)));
  kneel(kidN, -0.15, -1.55, 0.5, { lean: 0.35, head: [0.35, -0.4], look: [0.5, -0.5], wide: 0.6, brow: 1.3 }); into(BR, kidN);
  momN.at(0.0, 0, -1.65, 0.6).pose({ lean: 0.4, head: [0.3, -0.5], look: [0.4, -0.5], brow: 1.1, browIn: 0.4 }); into(BR, momN);
  sis.at(0.72, 0, -1.55, -0.6).pose({ lean: 0.2, head: [-0.3, -0.4], look: [-0.4, -0.5], brow: 0.8 }); into(BR, sis);
  fill.position.set(0.3, 1.8, -0.2); fill.intensity = 1.3; fov(40); shot(K(t, 'L16b'), V(0.3, 1.3, -0.1), V(0.3, 1.28, -0.2), V(0.3, 1.12, -1.4)); paint(BR.scene, cam);
}
// the note full frame, in its own small scene: warm light from the open wall
const NS = new THREE.Scene(); NS.background = new THREE.Color(0x15100C); NS.add(new THREE.HemisphereLight(0xFFE6C0, 0x2A1C10, 1.2));
const nk = new THREE.SpotLight(0xFFD9A8, 30, 6, 0.6, 0.7, 1.2); nk.position.set(0.3, 0.5, 1.4); nk.target.position.set(0, 0, 0); NS.add(nk); NS.add(nk.target);
function note(t, n, p0, p1, l0, l1, f = 40) { NS.add(notePlane); notePlane.position.set(0, 0, 0); notePlane.rotation.set(0, 0, 0.02 * Math.sin(t * 0.7)); notePlane.scale.set(1, 1, 1); fov(f); shot(K(t, n), p0, p1, l0, l1); paint(NS, cam); }
function L16c(t) { note(t, 'L16c', V(0.0, -0.05, 0.98), V(0.0, -0.05, 0.92), V(0, -0.06, 0), V(0, -0.055, 0)); }                 // the whole note, its first lines high in the frame
function L16d(t) { note(t, 'L16d', V(0.02, -0.12, 0.86), V(0.02, -0.12, 0.8), V(0.0, -0.13, 0), V(0.0, -0.125, 0)); }           // closer: SCARED OF THE DARK, underlined
function L16e(t) { note(t, 'L16e', V(0.0, -0.19, 0.62), V(0.0, -0.19, 0.58), V(0.0, -0.19, 0), V(0.0, -0.185, 0)); }            // IT HELPED ME. DON'T TELL.
// ===================================================================================== line 17: the helmet comes off
function L17a(t) {
  br(t, Object.assign({}, WARM, { small: 1, niche: 0.3 })); into(BR, bro, fill); const h = ease(seg(t, EV.helmetOff - 0.1, EV.helmetOff + 0.35));
  bro.at(0.95, 0, -1.35, -0.4).pose({ head: [0.0, -0.18], look: [0.1, -0.35], lid: 0.15, brow: 0.3, browIn: 0.65, smile: -0.1 });
  if (h < 0.98) { wearHelmet(true); helmet.position.y = 0.0168 + 0.32 * h; bro.root.updateMatrixWorld(true); const hp = bro.headPos(); bro.reach('R', hp.clone().add(V(-0.17, 0.12 + 0.3 * h, 0.02))); bro.reach('L', hp.clone().add(V(0.17, 0.12 + 0.3 * h, 0.02))); }
  fill.position.set(0.2, 1.7, -0.3); fill.intensity = 1.3; fov(34); orbit(bro, 1.15, 0.2, 0.08, { k: K(t, 'L17a'), off: V(0, 0.02, 0) }); paint(BR.scene, cam);
}
// ===================================================================================== line 18: the reprise of the window, his face, THE HOLD
function L18a(t) { windowCheck(t, C.L18a, { k: K(t, 'L18a'), filter: 'sepia(0.82) saturate(0.85) contrast(1.05) brightness(1.75)' }); memoryFrame(t); }
function broQuiet(t, p = {}) { br(t, Object.assign({}, WARM, { small: 1, niche: 0.3 })); into(BR, bro, fill); bro.at(0.95, 0, -1.35, -0.4).pose(Object.assign({ head: [0.05, -0.12], look: [0.15, -0.25], lid: 0.12, brow: 0.6, browIn: 0.8, smile: -0.15 }, p)); fill.position.set(0.2, 1.7, -0.3); fill.intensity = 1.3; }
function L18b(t) { broQuiet(t, { tear: 0.15 * lin(t, 'L18b') }); fov(32); orbit(bro, 0.85, 0.15, 0.03, { k: K(t, 'L18b') }); paint(BR.scene, cam); }
function L18c(t) { broQuiet(t, { tear: 0.15 + 0.85 * ease(seg(t, EV.warmStart, EV.warmStart + 1.2)), look: [0.2, -0.15], browIn: 0.9 }); fov(30); orbit(bro, 0.62, 0.12, 0.02, { k: K(t, 'L18c') }); paint(BR.scene, cam); }
// ===================================================================================== line 19: Mabel knew first
function L19a(t) {          // in his doorway, tail thumping, looking up at him
  br(t, WARM); into(BR, mabel, fill2); const th = EV.tailThumps.reduce((a, x) => a + pulse(t, x - 0.06, 0.2), 0);
  mabel.at(-1.55, 0, 1.0, PI / 2 + 0.3).pose({ sit: 1, head: [0.1, 0.55], neck: -0.1, earUp: 0.4, lid: 0.08, wide: 0.15, brow: 1.2, tongue: 0.3, tail: -0.6, wag: 0.5 * Math.sin(th * PI) });
  const hp = dogHead(); fill2.position.set(hp.x + 0.6, hp.y + 1.0, hp.z - 0.2); fill2.intensity = 1.2; fov(36); shot(K(t, 'L19a'), hp.clone().add(V(0.75, 0.9, -0.2)), hp.clone().add(V(0.68, 0.85, -0.18)), hp.clone().add(V(0, -0.05, 0))); paint(BR.scene, cam);
}
function L19b(t) {          // he kneels and puts his arms round her; she leans into him
  br(t, WARM); into(BR, mabel, bro, fill2); mabel.at(-1.02, 0, 0.25, 0.25).pose({ sit: 1, head: [0.7, 0.25], neck: 0.05, lid: 0.3, earUp: 0.1, brow: 0.7, tail: -0.5, roll: -0.2 });
  kneel(bro, -0.58, 0.2, -0.35, { lean: 0.1, head: [-0.35, -0.12, 0.1], look: [-0.4, -0.3], lid: 0.12, smile: 0.35, browIn: 0.4, armL: { f: 0.6, e: 0.8 } }); into(BR, bro); mabel.root.updateMatrixWorld(true);
  const bp = mabel.body.localToWorld(V(0, 0.1, 0.05)); bro.reach('R', bp.clone().add(V(-0.05, 0.08, -0.02)));
  fill2.position.set(-0.6, 1.6, 0.2); fill2.intensity = 1.2; fov(44); shot(K(t, 'L19b'), V(-0.74, 1.15, 1.62), V(-0.76, 1.13, 1.54), V(-0.8, 0.78, 0.2)); paint(BR.scene, cam);
}
// ===================================================================================== line 20: the night-light, plugged in; her hand; don't tell
const SOCK = V(1.05, 0.3, -1.78);
function L20a(t) {          // Dad turns the old night-light over and checks it, then hands it down to the sister
  br(t, WARM); into(BR, dadN, sis, nightLight, fill); const u = lin(t, 'L20a'), turn = ease(seg(u, 0.05, 0.6)), down = ease(seg(u, 0.65, 1));
  dadN.at(1.35, 0, -0.95, -0.5).pose({ head: [0.1, 0.15 - 0.4 * down], look: [0, 0.3 - 0.6 * down], squint: 0.4 * (1 - down), lid: 0.25, brow: 0.7, smile: 0.1 + 0.3 * down });
  sis.at(0.92, 0, -1.45, 0.65).pose({ head: [0, 0.35], look: [0, 0.5], brow: 0.7, smile: 0.3, armR: { f: 0.9 * down, e: 0.3 }, armL: { f: 0.9 * down, e: 0.3 } });
  dadN.root.updateMatrixWorld(true); const hp = dadN.headPos(), np = vlerp(V(hp.x - 0.24, hp.y - 0.3, hp.z + 0.12), V(1.05, 0.82, -1.3), down);
  nightLight.g.position.copy(np); nightLight.g.rotation.set(PI * 2 * turn, 0.6, 0); nightLight.on(0); dadN.reach('R', np.clone().add(V(0.03, -0.04, 0.03)));
  fill.position.set(0.4, 1.9, 0.3); fill.intensity = 1.3; fov(42); shot(K(t, 'L20a'), V(0.35, 1.5, 0.95), V(0.4, 1.48, 0.85), V(1.2, 1.12, -1.15)); paint(BR.scene, cam);
}
function L20b(t) {          // she plugs it in: a warm glow fills the room
  const on = ease(seg(t, EV.nlSwitch, EV.nlSwitch + 0.35)); br(t, Object.assign({}, WARM, { warm: 2.2 * on })); into(BR, sis, nightLight, fill2);
  kneel(sis, 1.32, -1.38, PI + 0.35, { lean: 0.15, head: [-0.2, -0.1], look: [-0.2, -0.3], brow: 0.6, smile: 0.2 + 0.3 * on }); into(BR, sis);
  const pin = ease(seg(t, C.L20b + 0.1, EV.nlSwitch)); nightLight.g.position.set(SOCK.x, SOCK.y, SOCK.z + 0.06 * (1 - pin)); nightLight.g.rotation.set(0, 0, 0); nightLight.on(on); sis.reach('R', nightLight.g.position.clone().add(V(0.03, 0.0, 0.04)));
  BR.hemi.intensity = 1.6; fill2.position.set(0.4, 1.4, -0.6); fill2.intensity = 0.8 * (1 - on) + 0.35; fov(40); shot(K(t, 'L20b'), V(0.15, 1.15, -0.55), V(0.2, 1.1, -0.62), V(1.2, 0.52, -1.5)); paint(BR.scene, cam);
}
function nlOn() { into(BR, nightLight); nightLight.g.position.copy(SOCK); nightLight.g.rotation.set(0, 0, 0); nightLight.on(1); }
const GLOW = Object.assign({}, WARM, { warm: 2.2, hall: 40 });
function L20c(t) {          // she takes his hand
  br(t, GLOW); nlOn(); into(BR, bro, sis, fill2); const h = ease(seg(t, C.L20c + 0.05, C.L20c + 0.45));
  sitOn(bro, 0.95, -0.55, PI / 2 + 0.25, { head: [0.2, -0.25], look: [0.3, -0.4], lid: 0.15, browIn: 0.5, smile: 0.05 + 0.2 * h, armR: { f: 0.3, o: 0.15 } }, 0.42);
  sis.at(1.4, 0, -0.85, -PI / 2 + 0.35).pose({ head: [-0.1, 0.25], look: [-0.2, 0.4], brow: 0.5, smile: 0.4, armL: { f: 0.1 } }); bro.root.updateMatrixWorld(true); sis.root.updateMatrixWorld(true);
  const m = vlerp(bro.handPos('L'), sis.handPos('R'), 0.5); m.y = 0.62; bro.reach('L', vlerp(bro.handPos('L'), m, h)); sis.reach('R', vlerp(sis.handPos('R'), m.clone().add(V(0.02, 0.01, 0)), h));
  fill2.position.set(1.4, 1.6, 0.2); fill2.intensity = 0.9; fov(44); shot(K(t, 'L20c'), V(1.25, 1.2, 1.05), V(1.25, 1.18, 0.98), V(1.18, 0.98, -0.72)); paint(BR.scene, cam);
}
function L20d(t) {          // in profile: a finger to her lips. Don't tell.
  br(t, GLOW); nlOn(); into(BR, sis, bro, fill2); sis.at(1.4, 0, -0.85, -PI / 2 + 0.35).pose({ head: [0, 0.2], look: [-0.1, 0.35], brow: 0.6, smile: 0.35, lid: 0.12 });
  sitOn(bro, 0.95, -0.55, PI / 2 + 0.25, { head: [0.25, -0.05], look: [0.4, -0.1], lid: 0.12, browIn: 0.3, smile: 0.35 }, 0.42);
  const f = ease(seg(t, C.L20d + 0.05, C.L20d + 0.35)); sis.root.updateMatrixWorld(true); const mp = sis.mouthPos(), hp = sis.headPos(), fw = mp.clone().sub(hp).setY(0).normalize();
  sis.reach('R', vlerp(sis.handPos('R'), mp.clone().addScaledVector(fw, 0.06).add(V(0, -0.045, 0)), f)); if (f > 0.5) { sis.aR.hand.add(finger); finger.rotation.set(0.2, 0, 0); }
  fill2.position.set(1.0, 1.6, 0.4); fill2.intensity = 0.9; fov(32); orbit(sis, 1.0, -PI / 2 + 0.05, 0.0, { k: K(t, 'L20d'), off: V(Math.sin(sis.root.rotation.y) * 0.1, -0.08, Math.cos(sis.root.rotation.y) * 0.1) }); paint(BR.scene, cam);
}
// ===================================================================================== line 21: the window latch again, the sister beside him
const LATCH = V(1.775, 1.5, -0.15);
function pairAtWindow(t, o = {}) { br(t, Object.assign({}, GLOW, { latch: -1.2 * after(t, EV.latch[2], 0.25) })); nlOn(); into(BR, bro, sis, fill2);
  bro.at(1.38, 0, -0.05, 1.0).pose(Object.assign({ head: [0.2, -0.05], look: [0.3, 0], lid: 0.12, smile: 0.2, browIn: 0.2, armR: { f: 0.1 } }, o.bro ?? {})); if (!o.noReach) bro.reach('L', LATCH.clone().add(V(-0.03, -0.01, 0.05)));
  sis.at(1.32, 0, 0.3, 1.4).pose(Object.assign({ head: [-0.2, 0.25], look: [-0.2, 0.4], smile: 0.35, brow: 0.6, armL: { f: 0.1 } }, o.sis ?? {})); if (!o.noReach) sis.reach('L', V(1.62, 1.12, 0.2));
  fill2.position.set(0.6, 1.8, 1.2); fill2.intensity = 1.0; }
function L21a(t) { pairAtWindow(t); fov(42); shot(K(t, 'L21a'), V(0.1, 1.35, 1.45), V(0.2, 1.33, 1.35), V(1.5, 1.15, -0.05)); paint(BR.scene, cam); }
function L21b(t) { pairAtWindow(t); fov(40); shot(K(t, 'L21b'), V(0.82, 0.42, -1.5), V(0.84, 0.44, -1.44), V(1.45, 1.05, 0.1)); paint(BR.scene, cam); }        // low, from across the room: him at the latch, the sister beside him
function L21c(t) { pairAtWindow(t, { noReach: true, bro: { head: [0.0, -0.35], look: [0.2, -0.5], smile: 0.45, browIn: 0.1 }, sis: { head: [0.0, 0.35], look: [-0.2, 0.5], smile: 0.55 } }); bro.root.rotation.y = 0.15; sis.root.rotation.y = PI + 0.15; sis.root.position.z = 0.24; fov(40);
  const a = headOf(bro), b = headOf(sis), m = vlerp(a, b, 0.5); shot(K(t, 'L21c'), m.clone().add(V(-1.35, 0.0, 0.0)), m.clone().add(V(-1.22, 0.0, 0.0)), m.clone().add(V(0, -0.05, 0))); paint(BR.scene, cam); }
// ===================================================================================== line 22: the light years later; the dark hall; frame 0 again (the loop)
function L22a(t) { into(GR, nightLight); nightLight.g.position.set(0.05, 1.125, -0.48); nightLight.g.rotation.set(0, 0, 0); nightLight.on(0.4); fov(36); shot(K(t, 'L22a'), V(0.6, 1.38, 1.05), V(0.45, 1.32, 0.75), V(0.05, 1.14, -0.45)); paint(GR.scene, cam); }
function L22b(t) {          // the dark hall at night, toward his door; a faint gold point at the keyhole
  hl(t, { scratch: 2, sconce: 0.2, moon: 140, hemi: 1.6 }); door0Key(t); fov(38); shot(K(t, 'L22b'), V(-0.15, 1.25, 1.2), V(0.0, 1.12, 0.3), V(0.6, 0.92, -1.6), V(0.7, 0.9, -1.5)); paint(HL.scene, cam);
}
function door0Key(t) { keyAtDoor(t - DUR, 0.15, { gold: 0.18 }); }
function L22c(t) {          // frame 0's camera, door and light: the key at the keyhole, one soft click, and it starts again
  const u = t - DUR, amount = 0.15 + 0.85 * ease(seg(t, DUR - 0.4, DUR)), turn = 0.3 * pulse(t, EV.click - 0.05, 0.3);
  door0(t, u, amount, { turn, glint: 0.4 + 0.6 * pulse(t, EV.click, 0.4) });
}
export const S3 = { L16a, L16b, L16c, L16d, L16e, L17a, L18a, L18b, L18c, L19a, L19b, L20a, L20b, L20c, L20d, L21a, L21b, L21c, L22a, L22b, L22c };
