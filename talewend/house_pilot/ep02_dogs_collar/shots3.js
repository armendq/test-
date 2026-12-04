// The Dog's Collar: shots of lines 13 to 20 (the back porch, the broken pane, the poster on one nail, the name said out loud,
// the hold, the mist dog that was Mabel all along, the memory, Dad who chose it, the last collar, sunrise).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, project, SEPIA, memoryFrame, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, blink, pulse, after, into, hide,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, pup, ghost, ring, fill, fill2, sitOn, kneel, walkLegs, flash, stick, pan, shoebox, bed, chestLoop, wristLoop, setBelt, chestPoint,
  KT, kt, HL, hl, EX, PO, PEN, gateDay, gateOff, wearCollar, photo } from './stage.js';
import { doorState } from './shots1.js';

const SOFT = 'sepia(0.5) saturate(0.95) contrast(1.04) brightness(1.06)';
// the porch at night (dawn 0) or at sunrise (dawn 1)
function porch(t, o = {}) { PO.dawn(o.dawn ?? 0); PO.open(o.open ?? 1); PO.flap(t, o.flap ?? 1); PO.poster.visible = o.poster !== false; PO.folded.visible = !!o.folded; PO.inside.intensity = o.inside ?? 0; PO.pm.emissiveIntensity = o.glow ?? 0.0; PO.hook.visible = !!o.hook; }
const light = (x, y, z, i, c = 0xFFD9A0) => { into(PO, fill); fill.color.set(c); fill.position.set(x, y, z); fill.intensity = i; };
// ===================================================================================== line 13
function L13a(t) {          // Dad opened it: his hand on the knob, his face
  porch(t, { open: 0, inside: 2.4 }); fov(46); const u = U(t, 'L13a'), turn = after(t, EV.knob, 0.2); into(PO, dadN, pan, flash); light(0.45, 1.55, -0.3, 3.4);
  dadN.at(0.02, 0, -0.95, 0.1).pose({ lean: 0.08, shrug: 0.9, head: [0.25, 0.02], look: [0.3, -0.2], wide: 1, brow: 1.8, browIn: 0.7, smile: -0.5, gape: 0.18 + 0.12 * Math.sin(t * 20) });
  dadN.reach('L', V(0.36, 1.0, -0.2)); dadN.reach('R', V(-0.42, 1.72, -0.85)); pan.position.copy(dadN.handPos('R')); pan.rotation.set(0, 0, 0.25 + 0.05 * Math.sin(t * 26)); flash.g.position.set(0.6, 0.8, -2.2); flash.g.lookAt(V(0.2, 1.4, -0.3)); flash.on(1, 30);
  shot(K(t, 'L13a'), V(0.74, 1.42, -0.3), V(0.7, 1.42, -0.28), V(0.1, 1.5, -0.86)); paint(PO.scene, cam);
}
function L13b(t) {          // a back porch: the door swings in on moonlit boards, a rail, the night yard
  const op = ease(seg(t, C.L13b, C.L13b + 0.6)); porch(t, { open: op, inside: 0.9 }); fov(46); into(PO, dadN, mabel, kidN); light(0, 1.6, -1.8, 1.2);
  dadN.at(-0.62, 0, -1.25, 0.25).pose({ lean: -0.08, head: [0, 0.1], shrug: 0.8 }); dadN.reach('R', V(-0.3 - 0.2 * op, 1.02, -0.6 - 0.3 * op)); mabel.at(0.12, 0, -0.75, 0).pose({ sit: 1, head: [0, 0.2], earUp: 0.5, tail: 0.3, wag: Math.sin(t * 8) * 0.3 }); wearCollar(t, 0);
  kidN.at(0.55, 0, -1.55, -0.1).pose({ head: [0, 0.05], armL: { o: 0.15 } }); kidN.reach('R', V(0.4, 0.6, -1.15)); chestLoop.visible = true; setBelt(PO, chestPoint(), kidN.handPos('R'), 0.1);
  shot(K(t, 'L13b'), V(0.08, 1.3, -3.2), V(0.06, 1.25, -2.6), V(0.0, 0.95, 2.4)); paint(PO.scene, cam);
}
function L13c(t) {          // a broken window: a jagged hole, cracks, shards on the sill
  porch(t, { open: 1, inside: 1.5 }); fov(34); const k = lin(t, 'L13c'); into(PO, flash, fill2); flash.g.position.set(0.5, 1.1, 1.4); flash.g.lookAt(V(lerp(1.75, 1.25, ease(k)), 1.62, 0)); flash.on(1, 50); fill2.position.set(1.3, 1.6, 0.9); fill2.intensity = 2.2;
  shot(ease(k), V(0.72, 1.45, 1.75), V(0.86, 1.52, 1.35), V(1.36, 1.5, 0.0), V(1.26, 1.62, 0.0)); paint(PO.scene, cam);
}
// the family in the doorway, heads stacked: the sister lowest, Dad on top
function stackFaces(t, o = {}) { into(PO, sis, kidN, bro, momN, dadN, flash); const w = (i) => 0.04 * Math.sin(t * 2.3 + i * 1.7), g = o.g ?? 1;
  sis.at(-0.2, 0, -0.22, 0.25).pose({ lean: 0.2, head: [0.2, 0.1, -0.25], look: [-0.7, 0.1], wide: 0.6 * g, brow: 1.4, smile: 0.5 }); sis.reach('R', V(-0.4, 0.86, 0.12)); flash.g.position.copy(sis.handPos('R')).add(V(0, 0.03, 0.06)); flash.g.lookAt(V(-1.45, 1.2, 0.3)); flash.on(1, 60);
  kidN.at(0.24, 0, -0.34, -0.2).pose({ lean: 0.25, head: [-0.25, 0.08, 0.25], look: [-0.8, 0.1], wide: g, brow: 1.8, browIn: 0.6, gape: 0.4 * g, round: 1 });
  bro.at(-0.3, 0, -0.62, 0.3).pose({ lean: 0.3, head: [0.25, 0.1, -0.3 + w(1)], look: [-0.8, 0.0], wide: g, brow: 1.7, gape: 0.5 * g });
  momN.at(0.3, 0, -0.78, -0.25).pose({ lean: 0.25, head: [-0.3, 0.05, 0.3 + w(2)], look: [-0.8, 0.0], wide: 0.8 * g, brow: 1.5, gape: 0.3 * g, round: 1 });
  dadN.at(0.0, 0, -1.05, 0).pose({ lean: 0.3, head: [0.3, 0.2, w(3)], look: [-0.9, -0.1], wide: g, brow: 2, gape: 0.6 * g }); }
function L13d(t) {          // and the scratching thing: all of us round the door frame
  porch(t, { open: 1, inside: 2.2 }); fov(40); stackFaces(t, { g: after(t, C.L13d, 0.25) }); light(-0.6, 1.2, 0.7, 2.6); into(PO, mabel); mabel.at(-0.72, 0, 0.42, PI + 1.0).pose({ sit: 1, head: [0.3, 0.15], earUp: 0.6, tail: 0.4, wag: Math.sin(t * 9) * 0.4, lid: 0.2 }); wearCollar(t, 0);
  shot(K(t, 'L13d'), V(-0.55, 1.2, 2.5), V(-0.45, 1.2, 2.2), V(0.0, 1.14, -0.4)); paint(PO.scene, cam);
}
function L13e(t) {          // an old poster, flapping
  porch(t, { open: 1, flap: 1.5, inside: 1.2, glow: 0.05 }); fov(38); into(PO, flash); flash.g.position.set(-0.4, 0.86, 0.3); flash.g.lookAt(V(-1.45, 1.2, 0.05)); flash.on(1, 16); light(-1.0, 1.4, 0.9, 1.0);
  shot(K(t, 'L13e'), V(-0.55, 1.2, 1.5), V(-0.62, 1.2, 1.3), V(-1.42, 1.22, 0.05)); paint(PO.scene, cam);
}
function L13f(t) {          // on one nail: its loose corner scrapes the boards of the wall
  porch(t, { open: 1, flap: 1.7, inside: 1.2, glow: 0.05 }); fov(30); into(PO, flash); flash.g.position.set(-0.6, 1.0, 0.8); flash.g.lookAt(V(-1.3, 1.4, 0.05)); flash.on(1, 12); light(-1.0, 1.6, 0.6, 0.8);
  shot(K(t, 'L13f'), V(-0.82, 1.6, 0.52), V(-0.9, 1.58, 0.44), V(-1.3, 1.42, 0.03)); paint(PO.scene, cam);
}
// ===================================================================================== line 14: the poster, read by flashlight
function posterLit(t, o = {}) { porch(t, { open: 1, flap: 0.1, inside: 1.0, glow: 0.1 }); into(PO, flash); const sw = Math.sin(t * 2.6) * 0.05; flash.g.position.set(-1.3, 0.9, 1.3); flash.g.lookAt(V(-1.45 + sw, o.y ?? 1.2, 0.03)); flash.on(1, 14); light(-1.4, 1.2, 0.8, 0.5); }
function L14a(t) {          // LOST PUPPY. ANSWERS TO "PEPPER".
  posterLit(t, { y: 1.3 }); fov(34); shot(K(t, 'L14a'), V(-1.4, 1.06, 2.1), V(-1.4, 1.04, 1.92), V(-1.4, 1.03, 0.03)); paint(PO.scene, cam);
}
function L14c(t) {          // RAN OUT THIS DOOR IN THE STORM
  posterLit(t, { y: 1.0 }); fov(32); shot(K(t, 'L14c'), V(-1.42, 1.0, 1.25), V(-1.44, 0.98, 1.08), V(-1.45, 0.975, 0.03)); paint(PO.scene, cam);
}
// ===================================================================================== line 15: the name
// the family on the porch round the poster. Mabel sits facing the yard, the child kneels by her, the sister holds the light.
const MB = { x: -0.72, z: 1.2 };
function porchGroup(t, o = {}) { into(PO, mabel, kidN, sis, momN, dadN, bro, flash, pan, stick);
  mabel.at(MB.x, 0, MB.z, PI - 0.3).pose(Object.assign({ sit: 1, head: [0, -0.1], neck: 0.35, lid: 0.4, tail: 0, earUp: 0 }, o.mabel)); wearCollar(t, o.swing ?? 0);
  kneel(kidN, -0.18, 1.02, PI + 0.5, Object.assign({ lean: 0.15, head: [0.3, 0.05], look: [0.5, -0.2], brow: 1.0, lid: 0.1 }, o.kid)); kidN.reach('L', V(-0.36, 0.42, 1.12)); chestLoop.visible = true; setBelt(PO, chestPoint(), kidN.handPos('L'), 0.06);
  sis.at(-1.4, 0, 0.95, PI + 0.1).pose(Object.assign({ head: [0, 0.3], look: [0, 0.4] }, o.sis)); sis.reach('R', V(-1.56, 0.8, 0.7)); flash.g.position.copy(sis.handPos('R')).add(V(0, 0.04, -0.05)); flash.g.lookAt(V(-1.45, 1.15, 0.03)); flash.on(1, 60);
  kneel(momN, 0.12, 1.45, PI + 0.75, Object.assign({ lean: 0.1, head: [0.2, 0.0], look: [0.5, -0.1], brow: 1 }, o.mom)); dadN.at(-0.6, 0, 2.05, PI + 0.1).pose(Object.assign({ head: [0.1, 0.0], armR: { o: 0.2 } }, o.dad)); dadN.reach('L', V(-0.3, 0.75, 1.9)); pan.position.copy(dadN.handPos('L')); pan.rotation.set(PI, 0, 0.1);
  bro.at(-1.85, 0, 1.55, PI - 0.6).pose(Object.assign({ head: [0.1, 0.0] }, o.bro)); stick.position.set(-1.62, 0, 1.4); stick.rotation.set(0.05, 0, 0.12); bro.reach('L', V(-1.62, 1.0, 1.42)); }
function L15a(t) {          // my sister said it out loud: she reads it by her flashlight, lips moving
  porch(t, { open: 1, flap: 0.3, inside: 0.6, glow: 0.3 }); fov(34); const sp = Math.max(0, Math.sin(t * 17)) * 0.35; porchGroup(t, { sis: { head: [0, 0.22], look: [0.2 * Math.sin(t * 3), 0.5], brow: 1.2, gape: sp, smile: 0.2 } }); light(-1.3, 1.1, 0.3, 3.0);
  fov(46); shot(K(t, 'L15a'), V(-1.08, 0.98, 0.1), V(-1.12, 0.97, 0.12), V(-1.4, 0.9, 0.95)); paint(PO.scene, cam);
}
function L15b(t) {          // Pepper.
  porch(t, { open: 1, flap: 0.3, inside: 0.6, glow: 0.3 }); fov(26); const a = T(15, 'pepper'), say = Math.max(pulse(t, a, 0.22), 0.85 * pulse(t, a + 0.24, 0.24)); porchGroup(t, { sis: { head: [-0.7, 0.05], look: [-0.6, -0.2], brow: 1.5, gape: 0.15 + 0.6 * say, round: 0.5, smile: 0.3 } }); light(-1.1, 1.0, 0.3, 4.2);
  const hp = sis.headPos(); shot(K(t, 'L15b'), V(hp.x + 0.5, hp.y + 0.02, hp.z - 0.62), V(hp.x + 0.45, hp.y + 0.02, hp.z - 0.56), V(hp.x, hp.y - 0.02, hp.z)); paint(PO.scene, cam);
}
const lit15 = (i = 3.6) => { light(-0.9, 0.7, 0.35, i); };
function L15c(t) {          // and Mabel lifted her head: ears up, eyes bright
  porch(t, { open: 1, flap: 0.3, inside: 0.6 }); fov(30); const up = ease(seg(t, C.L15c + 0.08, C.L15c + 0.5)); porchGroup(t, { mabel: { sit: 1, head: [0.5 * up, -0.2 + 0.5 * up], neck: 0.45 - 0.55 * up, lid: 0.45 - 0.45 * up, earUp: up, wide: 0.35 * up, brow: up, tail: 0.2 * up }, swing: Math.sin(t * 10) * 0.3 * up }); lit15(4.0);
  fov(44); shot(K(t, 'L15c'), V(-1.3, 0.62, 0.12), V(-1.26, 0.64, 0.14), V(MB.x - 0.02, 0.52, MB.z - 0.2)); paint(PO.scene, cam);
}
function L15d(t) {          // her tail thumps the floor
  porch(t, { open: 1, flap: 0.3, inside: 0.6 }); fov(34); let puff = 9; EV.tailThumps.forEach((tt) => { const d = t - tt; if (d >= 0) puff = Math.min(puff, d); });
  const side = Math.sin((t - EV.tailThumps[0]) / 0.26 * PI + PI / 2); porchGroup(t, { mabel: { sit: 1, head: [0.5, 0.3], neck: -0.1, lid: 0, earUp: 1, wide: 0.35, tail: -0.25, wag: side * 0.75 } }); light(-0.6, 0.6, 2.2, 3.4);
  mabel.root.updateMatrixWorld(true); const tp = mabel.tailP.localToWorld(V(0, 0, -0.2));
  shot(K(t, 'L15d'), V(-1.5, 0.3, 2.3), V(-1.42, 0.28, 2.2), V(tp.x * 0.5 + MB.x * 0.5, 0.2, tp.z * 0.5 + MB.z * 0.5)); paint(PO.scene, cam);
  return () => { if (puff < 0.22) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - puff / 0.22); ctx.fillStyle = '#E8DCC8'; const [x, y] = project(V(tp.x, 0.02, tp.z), cam); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.3) * (30 + puff * 400), y - 10 - (i % 2) * 20 - puff * 120, 16 + puff * 120, 0, 7); ctx.fill(); } ctx.restore(); } };
}
function L15e(t) {          // like someone was calling from very far away: her face, looking past us
  porch(t, { open: 1, flap: 0.25, inside: 0.6 }); fov(24); const k = lin(t, 'L15e'), tl = ease(seg(k, 0.2, 0.7)); porchGroup(t, { mabel: { sit: 1, head: [0.3 + 0.15 * tl, 0.1], neck: -0.05, roll: 0.26 * tl, lid: 0, earUp: 1, wide: 0.4, brow: 1, tail: 0.2, wag: Math.sin(t * 12) * 0.5 }, swing: Math.sin(t * 7) * 0.12 }); lit15(4.4);
  mabel.root.updateMatrixWorld(true); const hp = mabel.head.getWorldPosition(new THREE.Vector3()); fov(30); shot(ease(k), V(hp.x - 0.62, hp.y + 0.16, hp.z - 0.95), V(hp.x - 0.55, hp.y + 0.14, hp.z - 0.84), V(hp.x, hp.y - 0.04, hp.z)); paint(PO.scene, cam);
}
function L15f(t) {          // the hold: the name lands. Mom's hand goes to her mouth; a tear on the child's cheek.
  porch(t, { open: 1, flap: 0.2, inside: 0.8 }); fov(26); const u = U(t, 'L15f'), h = ease(seg(u, 0.1, 0.5)), tr = seg(t, EV.tear, EV.tear + 1.0), sm = ease(seg(u, 0.5, 1.3));
  porchGroup(t, { kid: { lean: 0.15, head: [0.75, 0.0, 0.1 * sm], look: [0.3, -0.25], brow: 1.3, browIn: 0.9, wide: 0.35 * (1 - sm), lid: 0.1 + 0.2 * sm, smile: 0.9 * sm, gape: 0.25 * (1 - sm), round: 1, tear: tr, tearSide: 1 }, mom: { lean: 0.1, head: [0.5, -0.05], look: [0.4, -0.3], wide: 0.6, brow: 1.6, browIn: 0.8, lid: 0.05 } });
  const mp = momN.mouthPos(); momN.reach('R', vlerp(V(0.3, 0.6, 1.2), mp.clone().add(V(0.0, -0.06, -0.02)), h)); light(-0.9, 0.9, 0.5, 3.4 + 1.6 * sm, 0xFFD0A0);
  const hp = kidN.headPos(); fov(36); shot(K(t, 'L15f'), V(hp.x - 0.85, hp.y + 0.1, hp.z - 0.95), V(hp.x - 0.76, hp.y + 0.1, hp.z - 0.85), V(hp.x + 0.08, hp.y + 0.04, hp.z + 0.05)); paint(PO.scene, cam);
}
// ===================================================================================== line 16: the owner
function L16a(t) {          // the collar had found its owner: the tag catches the light on Mabel's neck
  porch(t, { open: 1, flap: 0.2, inside: 0.8 }); fov(24); const u = U(t, 'L16a'), gl = 0.5 + 0.5 * Math.sin(u * 6), tch = ease(seg(u, 0.15, 0.6));
  porchGroup(t, { mabel: { sit: 1, head: [0.3, 0.35], neck: -0.2, lid: 0.15, earUp: 0.8, tail: 0.3, wag: Math.sin(t * 10) * 0.5 }, swing: Math.sin(t * 6) * 0.1, kid: { lean: 0.3, head: [0.6, -0.15], look: [0.3, -0.6], smile: 0.8, brow: 0.8, tear: 1, tearSide: 1 } }); ring.glint(0.4 + 0.9 * gl);
  mabel.root.updateMatrixWorld(true); const tp = ring.disc.getWorldPosition(new THREE.Vector3()); kidN.reach('L', vlerp(V(-0.36, 0.42, 1.12), tp.clone().add(V(0.07, -0.02, 0.0)), tch)); light(-0.95, 0.5, 0.75, 3.2, 0xFFD9A0);
  shot(K(t, 'L16a'), V(tp.x - 0.3, tp.y + 0.08, tp.z - 0.62), V(tp.x - 0.24, tp.y + 0.06, tp.z - 0.5), V(tp.x + 0.02, tp.y + 0.05, tp.z)); paint(PO.scene, cam); ring.glint(0);
}
function L16b(t) {          // there never was another dog: the pale dog walks down the hall and is Mabel
  hl(t, 'night', { sconce: 6, hemi: 1.4, key: 0.2 }); doorState(t); fov(40); const k = lin(t, 'L16b'), z = lerp(-3.9, -1.2, k), mix = ease(seg(k, 0.3, 0.72)), ph = t * 8;
  shot(ease(k), V(0.3, 0.55, 0.9), V(0.26, 0.52, 0.75), V(0.0, 0.48, z)); into(HL, ghost, fill2); fill2.position.set(0, 1.2, z + 0.8); fill2.intensity = 4 * (1 - mix);
  ghost.at(0, 0.03, z, 0).pose({ walk: ph, head: [0, 0.1], tail: 0.4, earUp: 0.4, lid: 0 }).mist(t, 1); ghost.root.scale.setScalar(lerp(1.35, 1.0, ease(seg(k, 0, 0.45)))); paint(HL.scene, cam);
  hide(ghost, fill2); into(HL, mabel, fill); fill.position.set(0.3, 0.8, z + 1.0); fill.intensity = 3.0; mabel.at(0, 0, z, 0).pose({ walk: ph, head: [0, 0.12], tail: 0.6, wag: Math.sin(t * 16) * 0.5, earUp: 0.4, lid: 0.1 }); wearCollar(t, Math.sin(t * 9) * 0.3); paint(HL.scene, cam, mix);
}
// ===================================================================================== line 17: the memory
const rain = (t, a = 1) => () => { ctx.save(); ctx.strokeStyle = `rgba(236,228,206,${0.5 * a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = (i * 137.5) % W, sp = 1500 + (i % 7) * 260, y = ((t * sp + i * 311) % (H + 200)) - 100, l = 60 + (i % 5) * 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.22, y + l); ctx.stroke(); } ctx.restore(); memoryFrame(t); };
const hookG = grp({ to: PO.hook }); hookG.position.set(-0.07, -0.085, 0); hookG.rotation.z = PI / 2;
function L17a(t) {          // nine years: a puppy bolts out of this door into the storm; her red collar stays on its hook
  porch(t, { dawn: 0.5, open: 1, poster: false, hook: true, inside: 2.4 }); fov(56); const k = lin(t, 'L17a'), run = lerp(-1.0, 1.5, k); into(PO, pup, fill2); pup.at(0.0 + 0.1 * Math.sin(k * 5), Math.abs(Math.sin(t * 26)) * 0.05, run, 0.06).pose({ walk: t * 26, tail: -0.6, ear: 0.9, head: [0, 0.1], wide: 0.6, lid: 0 });
  PO.hook.position.set(0.84, 0.95, -0.45); hookG.add(ring.root); ring.root.position.set(0, 0, 0); ring.root.rotation.set(0, -PI / 2, 0); ring.ring(0.08, { hang: -PI / 2, swing: 0, side: Math.sin(t * 7) * 0.35 * Math.exp(-k) }).rim(1); hookG.rotation.x = Math.sin(t * 7) * 0.22 * Math.exp(-k * 1.2);
  light(0.45, 1.0, -0.9, 3.2); fill2.color.set(0xFFE2C0); fill2.position.set(-0.3, 0.7, run - 0.6); fill2.intensity = 3.0;
  shot(K(t, 'L17a'), V(-0.55, 0.92, -2.5), V(-0.52, 0.9, -2.35), V(0.42, 0.68, 0.0), V(0.4, 0.66, 0.1)); paint(PO.scene, cam, 1, SEPIA); fill2.color.set(0x9FB6F2); return rain(t, 1);
}
function L17b(t) {          // a shelter pen
  fov(40); const k = lin(t, 'L17b'); into(PEN, mabel); mabel.at(0.1, 0.04, -0.42, 0.25).pose({ lie: 1, neck: 0.9, head: [0.15, 0.25 * ease(seg(k, 0.3, 0.8))], lid: 0.35, brow: 1, ear: 0.3, tail: -0.5 });
  shot(ease(k), V(0.3, 0.42, 1.9), V(0.26, 0.4, 1.55), V(0.1, 0.3, -0.3)); paint(PEN.scene, cam, 1, SEPIA); return () => memoryFrame(t);
}
function L17c(t) {          // the day we came to see this house: the framed photo in the hall
  hl(t, 'night', { sconce: 9, hemi: 1.7 }); doorState(t); fov(30); const k = lin(t, 'L17c'); into(HL, fill); fill.position.set(0.4, 1.6, -4.7); fill.intensity = 2.6;
  shot(ease(k) * ease(k), V(0.3, 1.5, -3.6), V(0.62, 1.5, -4.62), V(0.655, 1.5, -5.22)); paint(HL.scene, cam);
}
function L17d(t) {          // she sat at the gate: the photo, alive. We call her; she will not move.
  gateDay(t, { wave: t, look: 0 }); fov(34); const k = lin(t, 'L17d'); shot(ease(k), V(0.2, 1.55, 14.6), V(0.24, 1.42, 13.9), V(0, 1.5, 6), V(0, 1.2, 6)); paint(EX.scene, cam, 1, SOFT); gateOff(); return () => memoryFrame(t);
}
function L17e(t) {          // and refused to leave: she looks back at the house, then at us, and stays
  const k = lin(t, 'L17e'), lb = Math.sin(clamp(k / 0.75) * PI); gateDay(t, { wave: t, look: lb * 0.9 }); fov(30); mabel.pose({ sit: 1, head: [lb * 2.4, 0.15], earUp: 0.4 + 0.4 * lb, lid: 0.1, tail: 0.5 * (1 - lb), wag: Math.sin(t * 9) * 0.3, brow: 0.8, roll: 0.15 * (1 - lb) });
  fov(34); shot(ease(k), V(1.7, 0.75, 10.9), V(1.55, 0.72, 10.65), V(0.0, 0.5, 9.3)); paint(EX.scene, cam, 1, SOFT); gateOff(); return () => memoryFrame(t);
}
// ===================================================================================== lines 18 and 19
function L18a(t) {          // Dad still says he chose it: one proud arm for the house, and Mabel's side-eye
  EX.day(1); EX.H.all(0.2, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.gate.rotation.y = -1.4; fov(38); const u = U(t, 'L18a'), sw = ease(seg(u, 0.1, 0.55)), eye = ease(seg(t, EV.sideEye, EV.sideEye + 0.25)); into(EX, dad, mabel);
  dad.at(0.28, 0, 8.7, 0.12).pose({ lean: -0.1, head: [0.1, 0.18], lid: 0.75, brow: 1.2, smile: 1, joy: 1, armL: { f: 0.2, o: 0.5, e: 1.8 }, armR: { f: 0.25, o: lerp(0.2, 1.75, sw), e: 0.1 }, shrug: 0.3 });
  mabel.at(-0.42, 0, 8.95, 0.1).pose({ sit: 1, head: [0.05 + 0.75 * eye, 0.12 - 0.05 * eye], roll: -0.1 * eye, lid: 0.15 + 0.4 * eye, brow: -0.6 * eye, earUp: 0.3, tail: 0.3 }); wearCollar(t, 0);
  shot(K(t, 'L18a'), V(0.15, 0.95, 11.9), V(0.1, 0.95, 11.5), V(0.0, 1.05, 8.8)); paint(EX.scene, cam); gateOff();
}
function L19a(t) {          // she never chewed that one: the shoebox of chewed collars, pushed away
  kt('day', { t }); fov(36); const sl = ease(seg(t, EV.boxSlide[0], EV.boxSlide[1])); into(KT, shoebox, mabel, fill); fill.position.set(0.5, 1.1, 2.3); fill.intensity = 3.0; shoebox.position.set(-0.3 - 0.75 * sl, 0, 1.2); shoebox.rotation.y = 0.2 + 0.5 * sl;
  mabel.at(0.42 - 0.5 * sl, 0, 1.15, -PI / 2 + 0.1).pose({ walk: sl * 9, head: [0, -0.3], neck: 0.5, lid: 0.3, tail: 0.5, wag: Math.sin(t * 16) * 0.5, earUp: 0.2 }); wearCollar(t, Math.sin(t * 12) * 0.25);
  fov(44); shot(K(t, 'L19a'), V(-0.1, 0.7, 3.2), V(-0.2, 0.66, 3.05), V(-0.4, 0.22, 1.2)); paint(KT.scene, cam);
}
function L19b(t) {          // Mabel asleep, the red collar on
  kt('day', { t }); fov(30); const br = Math.sin(t * 2.4) * 0.5 + 0.5; into(KT, bed, mabel, fill); bed.position.set(0, 0, 0.9); fill.position.set(0.6, 0.8, 2.0); fill.intensity = 3.2;
  mabel.at(0.0, 0.09 + 0.006 * br, 0.92, 0.75).pose({ lie: 1, neck: 0.95, head: [0.35, -0.12], lid: 1, tail: -0.2, ear: 0.1 }); mabel.root.scale.set(1, 1 + 0.02 * br, 1); wearCollar(t, 0);
  shot(K(t, 'L19b'), V(1.5, 0.8, 2.9), V(1.38, 0.76, 2.72), V(0.1, 0.22, 0.98)); paint(KT.scene, cam);
}
// ===================================================================================== line 20: sunrise
function sunrise(t, o = {}) { porch(t, Object.assign({ dawn: 1, open: 1, poster: false, folded: true, inside: 1.0 }, o)); }
const crossed = (f) => { f.root.updateMatrixWorld(true); const c = f.body.localToWorld(V(0, f.torsoLen * 0.62, (f.def.sw ?? f.h * 0.125) * 1.1)); const r = f.root.rotation.y, rx = Math.cos(r), rz = -Math.sin(r); f.reach('R', V(c.x + rx * 0.1, c.y, c.z + rz * 0.1), 0.5); f.reach('L', V(c.x - rx * 0.1, c.y + 0.04, c.z - rz * 0.1 + 0.02), 0.5); };
function L20a(t) {          // my brother was right: arms crossed, smug
  sunrise(t); fov(30); const u = U(t, 'L20a'), nod = pulse(t, C.L20a + 0.75, 0.4), tn = ease(seg(u, 0.05, 0.5)), hop = pulse(t, C.L20a + 0.45, 0.3); into(PO, bro); bro.at(-0.05, 0.02 * hop, 0.5, 0.15).pose({ lean: -0.08 - 0.05 * tn, head: [-0.5 + 0.8 * tn, 0.12 - 0.14 * nod, 0.1 * tn], look: [-0.4 * tn, 0.1], lid: 0.3 + 0.25 * tn, brow: 0.6 + 1.2 * tn, browIn: -0.3, smile: 0.4 + 0.6 * tn, shrug: 0.3 + 0.5 * hop }); crossed(bro);
  light(-0.6, 1.5, 2.0, 2.6, 0xFFD0A0); shot(K(t, 'L20a'), V(0.55, 1.5, 2.8), V(0.4, 1.5, 2.3), V(-0.05, 1.42, 0.5)); paint(PO.scene, cam);
}
function family(t, o = {}) { const lg = 0.5 + 0.5 * Math.sin(t * 9), sh = Math.sin(t * 18) * 0.012 * (o.laugh ?? 0); into(PO, mabel, kidN, sis, bro, momN, dadN);
  dadN.at(0.2, sh, -0.3, -0.05).pose({ head: [-0.1, -0.05], smile: 1, joy: o.laugh ? 1 : 0, gape: 0.5 * (o.laugh ?? 0) * lg, brow: 0.8, lid: 0.3 }); momN.at(-0.22, 0, -0.12, 0.12).pose({ head: [0.15, -0.1, 0.12], look: [0, -0.3], smile: 0.9, lid: 0.3, brow: 0.6 }); momN.reach('L', V(-0.3, 1.15, 0.28));
  bro.at(-0.72, 0, 0.42, 0.4).pose({ lean: -0.05, head: [0.1, -0.05], smile: 0.8, lid: 0.45, brow: 1 }); crossed(bro);
  kneel(kidN, 0.3, 0.72, -0.25, { lean: 0.35, head: [-0.2, -0.05, 0.25], joy: 1, smile: 1, gape: 0.35 * (o.laugh ?? 0.4) }); sis.at(-0.42, sh * 2, 0.62, 0.2).pose({ armL: { f: 0.3, o: 2.3 }, armR: { f: 0.3, o: 2.3 }, head: [0, 0.2], smile: 1, joy: 1, gape: 0.5 });
  mabel.at(0.0, 0, 1.0, 0.12).pose({ sit: 1, head: [0.1, 0.25], earUp: 0.7, tail: 0.6, wag: Math.sin(t * 16) * 0.7, tongue: 1, jaw: 0.6, lid: 0.3, brow: 1 }); wearCollar(t, Math.sin(t * 8) * 0.15); mabel.root.updateMatrixWorld(true); const cp = mabel.body.localToWorld(V(0, 0.12, 0.1)); kidN.reach('R', cp.clone().add(V(0.12, 0.02, 0.1))); kidN.reach('L', cp.clone().add(V(0.14, 0.1, -0.12))); }
function L20b(t) {          // Pepper wanted her house back: all six in the porch doorway as the sun comes up
  sunrise(t); fov(40); family(t, { laugh: 0.4 }); light(0.5, 1.4, 3.2, 1.6, 0xFFD0A0); shot(K(t, 'L20b'), V(0.9, 1.25, 6.4), V(0.75, 1.22, 5.6), V(0.0, 1.1, 0.2)); paint(PO.scene, cam);
}
function L20c(t) {          // she just brought a family with her
  sunrise(t); fov(32); family(t, { laugh: 1 }); light(0.5, 1.2, 2.6, 2.2, 0xFFD0A0); shot(K(t, 'L20c'), V(0.55, 0.95, 3.7), V(0.48, 0.92, 3.3), V(0.0, 0.92, 0.5)); paint(PO.scene, cam);
}
function L20d(t) {          // the last picture: Mabel asleep in the sun on the back porch, the door open, the poster folded on the sill
  sunrise(t); fov(36); const br = Math.sin(t * 2.2) * 0.5 + 0.5, k = seg(t, C.L20d, C.L20d + 3.4); into(PO, mabel); mabel.at(0.82, 0.006 * br, 1.05, 0.95).pose({ lie: 1, neck: 0.95, head: [0.3, -0.12], lid: 1, tail: -0.15, wag: pulse(t, C.L20d + 0.7, 0.5) * 0.4, ear: 0.1 }); mabel.root.scale.set(1, 1 + 0.02 * br, 1); wearCollar(t, 0); light(1.4, 0.9, 2.2, 0.8, 0xFFD0A0);
  fov(46); shot(ease(k), V(2.05, 0.72, 2.2), V(1.95, 0.68, 2.1), V(0.72, 0.36, 0.8)); paint(PO.scene, cam);
}
export const S3 = { L13a, L13b, L13c, L13d, L13e, L13f, L14a, L14c, L15a, L15b, L15c, L15d, L15e, L15f, L16a, L16b, L17a, L17b, L17c, L17d, L17e, L18a, L19a, L19b, L20a, L20b, L20c, L20d };
