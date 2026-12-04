// The Dog's Collar: shots of lines 1 to 6 (the collar comes closer, the house and its rule, Mabel and her chewed collars,
// the brother's ghost dog, the door at the end of the hall, the bed that moved).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, box, basic, glow, paint, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, blink, pulse, after, into,
  kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, ghost, col, fill, fill2, colGold, sitOn, kneel, walkLegs, flash, shoebox, mouthCollar, bed, KT, kt, HL, hl, EX, KS, DN, wander, dragLine, photo,
  setCol, crawlCol, collarCrawl, STAIR, stepY, stepZ } from './stage.js';

const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
// ===================================================================================== line 1
function L01a(t) {          // frame 0: the red collar mid-crawl on the moonlit tiles toward the dog bed; Mabel's wide eyes; the child's arms round her
  kt('night', { camp: false, t, hemi: 2.3, moon: 70 }); fov(24); into(KT, bed, mabel, kidN, fill, fill2); bed.position.set(-0.02, 0, 1.12); const sh = Math.sin(t * 33) * 0.004, fl = pulse(t, 0.55, 0.4);
  mabel.at(0.05 + sh, 0.07, 1.2, 0.2).pose({ sit: 1, wide: 1, ear: 1, tail: -0.8, head: [0.12, -0.5], neck: 0.5, brow: 1 });
  sitOn(kidN, -0.2, 0.95, 0.3, { lean: 0.55 - 0.06 * fl, shrug: 0.6 + 0.4 * fl, head: [-0.1, -0.12, 0.1], look: [0.5, -0.7], wide: 1, brow: 1.7 + 0.3 * fl, browIn: 0.7, gape: 0.32 + 0.15 * fl, round: 1 });
  kidN.reach('R', V(0.2 + sh, 0.34, 1.34)); kidN.reach('L', V(-0.1 + sh, 0.3, 1.42));
  fill.position.set(0.55, 1.25, 1.95); fill.intensity = 3.4; fill2.position.set(-0.8, 0.5, 2.2); fill2.intensity = 0.5;
  crawlCol(KT, t, EV.crawl[0][0] + EV.crawl[0][2], 0.6, 2.5, PI + 0.9, { gold: 0.35 });
  shot(K(t, 'L01a'), V(0.5, 0.6, 5.2), V(0.46, 0.6, 5.0), V(0.02, 0.43, 1.2)); paint(KT.scene, cam);
}
function hallCol(t, o = {}) { hl(t, 'night', Object.assign({ sconce: 3, moon: 170, hemi: 1.3 }, o)); into(HL, fill2); fill2.position.set(0.3, 0.6, 0.2); fill2.intensity = 1.6; }
function L01b(t) {          // the collar itself, in a blade of moonlight on the hall floor: worn red leather, a brass buckle, a round brass tag. It twitches.
  hallCol(t); fov(34); const tw = pulse(t, C.L01b + 0.22, 0.26) + 0.6 * pulse(t, C.L01b + 0.72, 0.22); fill2.position.set(0.3, 0.6, -0.4);
  setCol(HL, 0.6, 0, -0.85, 0.1, 0.11 * tw, { swing: tw * 0.8, gold: 1.4, look: 0 });
  shot(K(t, 'L01b'), V(0.02, 0.56, 0.1), V(0.08, 0.5, 0.0), V(0.6, 0.0, -0.52)); paint(HL.scene, cam);
}
function L01c(t) {          // it lifts its buckle end like a head, and starts toward us
  hallCol(t); fov(36); const u = U(t, 'L01c'), up = ease(seg(u, 0, 0.3)) * (1 - ease(seg(u, 0.36, 0.5))); fill2.position.set(0.3, 0.5, 0.2);
  if (u < 0.45) setCol(HL, 0.6, 0, -0.85, 0.1, 0, { rear: 0.11 * up, gold: 1.5, look: 0 });
  else crawlCol(HL, t, EV.crawl[1][0], 0.6, -0.85, 0.1, { gold: 1.5 });
  shot(K(t, 'L01c'), V(0.4, 0.15, 0.75), V(0.42, 0.14, 0.82), V(0.6, -0.03, -0.3)); paint(HL.scene, cam);
}
// the stairs: the collar climbs along the edges of the steps
const tiltG = grp({ to: DN.scene }), pitchG = grp({ to: tiltG });
function stairs(t, o = {}) { DN.paneLight.intensity = o.pane ?? 110; DN.scene.userData.hemi.intensity = o.hemi ?? 1.3; DN.up.l.intensity = o.up ?? 9; DN.dust.userData.drift(t); }
function stairCol(t, t0, i0, x = 0) { const th = Math.atan2(STAIR.rise, STAIR.run), w = collarCrawl(t, t0, EV.per, 0.2); tiltG.position.set(x, stepY(i0), stepZ(i0) + STAIR.run / 2); tiltG.rotation.y = PI; pitchG.rotation.x = -th;
  pitchG.add(col.root); pitchG.add(colGold); col.root.position.set(0, 0.012, w.base); col.root.rotation.set(0, 0, 0); col.crawl(w.ph, { reach: 0.2, swing: Math.sin(t * 17) * 0.5 }).rim(1); colGold.position.set(0, 0.22, w.base + 0.3); colGold.intensity = 1.1; return w; }
function L01d(t) {          // first place: the cellar steps, far below, cold
  stairs(t, { pane: 60, hemi: 2.6, up: 3 }); fov(44); stairCol(t, EV.crawl[2][0] + EV.crawl[2][2], 1, 0.05); colGold.intensity = 3.0; into(DN, fill2); fill2.position.set(0.3, stepY(4) + 0.8, stepZ(3)); fill2.intensity = 5;
  shot(K(t, 'L01d'), V(0.12, stepY(11) + 1.3, stepZ(11) - 0.5), V(0.1, stepY(11) + 1.15, stepZ(11) - 0.35), V(0.0, stepY(3), stepZ(3))); paint(DN.scene, cam, 1, 'saturate(0.6) contrast(1.08)');
}
function L01e(t) {          // second place: the staircase, closer
  stairs(t, { up: 16 }); fov(40); stairCol(t, EV.crawl[3][0] + EV.crawl[3][2], 6, -0.1);
  const w = collarCrawl(t, EV.crawl[3][0] + EV.crawl[3][2], EV.per, 0.2), d = 0.3 + w.base, cz = stepZ(6) + STAIR.run / 2 - d * 0.818, cy = stepY(6) + d * 0.575;
  shot(K(t, 'L01e'), V(1.25, cy + 0.42, cz + 0.75), V(1.15, cy + 0.38, cz + 0.62), V(-0.1, cy + 0.02, cz)); paint(DN.scene, cam);
}
function L01f(t) {          // third place: the kitchen doorway, and past it the bed where Mabel sleeps
  kt('night', { front: true, t, hemi: 1.9, moon: 80 }); fov(40); into(KT, bed, mabel, fill); bed.position.set(0, 0, 0.0); mabel.at(0, 0.09, 0.02, 0.9).pose({ lie: 1, lid: 1, neck: 0.95, head: [0.3, -0.1], tail: -0.3 });
  fill.position.set(0.5, 0.9, 0.9); fill.intensity = 2.6; crawlCol(KT, t, EV.crawl[4][0] + EV.crawl[4][2], 0.2, 3.5, PI + 0.3, { gold: 1.6 });
  shot(K(t, 'L01f'), V(0.36, 0.26, 4.25), V(0.32, 0.25, 4.1), V(0.0, 0.02, 1.0)); paint(KT.scene, cam);
}
// ===================================================================================== line 2
function exNight(o = {}) { EX.day(0); EX.H.all(0); EX.H.lit(5, o.attic ?? 0, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 0.85; }
function L02a(t) {          // the house from outside at midnight: one small round window glows gold
  exNight({ attic: 0.5 + 0.5 * after(t, C.L02a + 0.3, 0.6) }); fov(40);
  shot(K(t, 'L02a'), V(1.6, 0.9, 14.8), V(1.2, 1.1, 12.6), V(0, 4.0, -5.4), V(0, 4.6, -5.4)); paint(EX.scene, cam);
}
function L02b(t) {          // the shelves where it keeps one thing from everyone
  KS.stir(t, 0); KS.dust.userData.drift(t); fov(40); const k = lin(t, 'L02b'), x = lerp(-0.45, 0.4, ease(k));
  shot(0, V(x + 0.15, 1.42, 2.5), V(0, 0, 0), V(x, 1.26, 0)); paint(KS.scene, cam);
}
function L02c(t) {          // after midnight: the things wake
  KS.stir(t, seg(t, C.L02c + 0.05, C.L02c + 0.7)); KS.dust.userData.drift(t); fov(36);
  shot(K(t, 'L02c'), V(0.25, 1.36, 1.9), V(0.05, 1.3, 1.55), V(-0.05, 1.22, 0)); paint(KS.scene, cam);
}
function L02d(t) {          // and go looking along the hall floor: a marble, a key, a spinning top, and the collar
  hl(t, 'night', { sconce: 5, wander: true }); fov(42); const u = U(t, 'L02d');
  wander.marble.position.set(-0.28, 0, -1.5 + u * 1.0); wander.marble.rotation.x = u * 30; wander.key.position.set(0.3, Math.abs(Math.sin(u * 9)) * 0.035, -1.25 + u * 0.6); wander.key.rotation.z = Math.sin(u * 9) * 0.25;
  wander.top.position.set(0.5 + Math.sin(u * 3) * 0.05, 0, -2.3 + u * 0.8); wander.top.rotation.y = u * 40; wander.top.rotation.z = 0.12;
  crawlCol(HL, t, EV.crawl[5][0] + EV.crawl[5][2], 0.02, -0.75, 0.0, { gold: 1.2 });
  shot(K(t, 'L02d'), V(0.46, 0.16, 1.55), V(0.4, 0.17, 1.4), V(0.0, 0.1, -0.5)); paint(HL.scene, cam);
}
// ===================================================================================== line 3
function L03a(t) {          // the tag, close: PEPPER
  hallCol(t, { sconce: 6 }); fov(30); const u = U(t, 'L03a'), sw = Math.exp(-u * 1.6) * Math.sin(u * 13) * 0.55;
  setCol(HL, 0.0, 0, -0.6, 0, 0.36, { swing: sw, turn: PI / 2, gold: 1.6 }); col.glint(0.35 + 0.5 * Math.max(0, Math.sin(u * 5)));
  into(HL, fill); fill.position.set(0.5, 0.25, -0.2); fill.intensity = 1.3;
  shot(K(t, 'L03a'), V(0.5, 0.12, -0.2), V(0.36, 0.11, -0.22), V(0.03, 0.105, -0.23)); paint(HL.scene, cam); col.glint(0);
}
function dayKitchen(t) { kt('day', { t }); into(KT, fill); fill.position.set(0.6, 1.2, 2.0); fill.intensity = 3.0; }
function L03b(t) {          // our dog was Mabel: grey muzzle, bare neck, a tail that never stops
  dayKitchen(t); fov(34); const u = U(t, 'L03b'); into(KT, mabel); mabel.at(0, 0, 0.7, 0.35).pose({ head: [-0.2, 0.22], earUp: 0.5, tail: 0.9, wag: Math.sin(t * 22) * 0.6, tongue: 1, jaw: 0.8, lid: 0.1, brow: 0.8, roll: 0.14 * Math.sin(t * 2.2) });
  mabel.root.rotation.z = Math.sin(t * 22) * 0.025; shot(K(t, 'L03b'), V(0.75, 0.5, 2.1), V(0.62, 0.5, 1.9), V(0.03, 0.4, 0.78)); paint(KT.scene, cam);
}
function L03c(t) {          // a shelter dog: the child's arms round her neck
  dayKitchen(t); fov(32); const sq = after(t, C.L03c, 0.35); into(KT, mabel, kid); mabel.at(0.1, 0, 0.8, 0.25).pose({ sit: 1, head: [0.1, 0.12], earUp: 0.2, tail: 0.9, wag: Math.sin(t * 24) * 0.7, tongue: 1, jaw: 0.6, lid: 0.45, brow: 1, roll: 0.16 * sq });
  kneel(kid, -0.22, 0.55, 0.3, { lean: 0.5, head: [0.15, -0.1, -0.32 * sq], joy: 1, smile: 1, gape: 0.3, brow: 0.6 }); kid.reach('R', V(0.3, 0.4, 0.98)); kid.reach('L', V(-0.02, 0.36, 1.04));
  shot(K(t, 'L03c'), V(0.5, 0.66, 2.3), V(0.42, 0.64, 2.12), V(0.0, 0.58, 0.8)); paint(KT.scene, cam);
}
function L03d(t) {          // who had chewed through every collar we bought: the shoebox
  dayKitchen(t); fov(36); into(KT, shoebox); shoebox.position.set(0.1, 0, 1.2); shoebox.rotation.y = 0.3;
  shot(K(t, 'L03d'), V(0.4, 0.95, 1.95), V(0.3, 0.78, 1.75), V(0.1, 0.1, 1.2)); paint(KT.scene, cam);
}
function L03e(t) {          // one still in her mouth; she looks proud
  dayKitchen(t); fov(32); into(KT, mabel, shoebox); shoebox.position.set(-0.55, 0, 0.95); shoebox.rotation.y = 0.9; const u = U(t, 'L03e');
  mabel.at(0.08, 0, 0.75, 0.3).pose({ sit: 1, head: [-0.1, 0.02 + 0.03 * Math.sin(t * 9)], neck: 0.25, earUp: 0.6, tail: 0.6, wag: Math.sin(t * 20) * 0.6, jaw: 0.6, lid: 0.3, brow: 1 });
  mabel.head.add(mouthCollar); mouthCollar.position.set(0.0, -0.13, 0.15); mouthCollar.rotation.set(PI / 2 - 0.2, 0, PI / 2 + Math.sin(t * 9) * 0.2); mouthCollar.scale.setScalar(0.95);
  shot(K(t, 'L03e'), V(0.7, 0.8, 2.0), V(0.58, 0.78, 1.82), V(0.06, 0.56, 0.86)); paint(KT.scene, cam); mabel.head.remove(mouthCollar);
}
// ===================================================================================== line 4
function L04a(t) {          // my brother, with a flashlight under his chin
  hl(t, 'night', { sconce: 0.6, moon: 40, hemi: 0.7 }); fov(34); into(HL, bro, flash, fill); const u = U(t, 'L04a'), wig = Math.sin(t * 13) * 0.12;
  bro.at(0.05, 0, 0.6, 0.1).pose({ lean: 0.12, head: [0.05 * Math.sin(t * 2.5), -0.1, 0.06 * Math.sin(t * 3)], look: [0, 0.2], wide: 0.8, brow: 1.8 + 0.3 * Math.sin(t * 6), smile: 0.6, gape: 0.35 + 0.2 * Math.sin(t * 8), armR: { f: 1.1, o: 0.9, e: 1.6 + wig }, shrug: 0.6 });
  const chin = bro.mouthPos(); bro.reach('L', V(chin.x - 0.02, chin.y - 0.3, chin.z + 0.02)); const hp = bro.handPos('L'); flash.g.position.set(hp.x, hp.y + 0.05, hp.z + 0.02); flash.g.rotation.set(-PI / 2 + 0.25, 0, 0); flash.on(0.35, 0);
  fill.color.set(0xFFD9A0); fill.position.set(chin.x, chin.y - 0.22, chin.z + 0.26); fill.intensity = 0.9;
  shot(K(t, 'L04a'), V(0.3, 1.5, 2.0), V(0.24, 1.52, 1.82), V(0.05, 1.5, 0.6)); paint(HL.scene, cam); fill.color.set(0xFFC890);
}
function ghostAt(t, x, z, s, a) { into(HL, ghost); ghost.at(x, 0.05 + 0.03 * Math.sin(t * 1.7), z, 0).pose({ head: [0.12 * Math.sin(t * 0.8), 0.1], tail: 0.2, ear: 0.2, lid: 0 }).mist(t, a); ghost.root.scale.setScalar(s); }
function L04b(t) {          // his theory: a pale dog of mist at the end of the hall, wanting her house back
  hl(t, 'night', { sconce: 1.5, moon: 80, hemi: 1.0, key: 0.4 }); fov(40); const k = lin(t, 'L04b'); ghostAt(t, 0, -4.1 + 0.5 * k, 1.5 + 0.5 * ease(k), ease(seg(k, 0, 0.35)));
  into(HL, bro, fill2); bro.at(-0.52, 0, -0.3, PI + 0.25).pose({ armR: { f: 1.3, o: 0.3, e: 0.3 }, head: [0.1, 0.1] }); fill2.position.set(0, 1.2, -3.2); fill2.intensity = 5 * ease(seg(k, 0, 0.4));
  shot(ease(k), V(0.28, 1.3, 1.0), V(0.2, 1.2, 0.3), V(0, 0.9, -4.2)); paint(HL.scene, cam);
}
function L04c(t) {          // and Mabel was in the way: small in front of it
  hl(t, 'night', { sconce: 2, moon: 110, hemi: 1.1, key: 0.3 }); fov(42); const k = lin(t, 'L04c'), turn = ease(seg(k, 0.3, 0.6)); ghostAt(t, 0, -3.3 + 0.5 * k, 2.1, 1); into(HL, mabel, fill, fill2);
  mabel.at(0.1, 0, -0.9, lerp(PI, PI - 0.5, turn)).pose({ head: [lerp(0, -1.5, turn), 0.05], wide: 0.6 + 0.4 * turn, ear: 0.7 + 0.3 * turn, tail: -0.6 - 0.4 * turn, crouch: 0.3 * turn, brow: 1 });
  fill.position.set(0.5, 0.6, 0.2); fill.intensity = 1.8; fill2.position.set(0, 1.4, -2.6); fill2.intensity = 5;
  crawlCol(HL, t, EV.crawl[6][0] + EV.crawl[6][2], -0.3, -2.7, 0.12, { gold: 1.0 });
  shot(ease(k), V(0.5, 0.42, 0.75), V(0.44, 0.4, 0.55), V(0.02, 0.62, -2.2)); paint(HL.scene, cam);
}
// ===================================================================================== line 5
const underDoor = box(0.82, 0.012, 0.02, basic(0x7F9BE6), { p: [0, 0.006, -5.22], to: HL.scene, cast: false, recv: false });
const spillTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.g = c.getContext('2d'); return t; })();
const spill = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.7), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); spill.rotation.x = -PI / 2; spill.position.set(0, 0.012, -4.86); HL.scene.add(spill); spill.visible = false;
// the moonlight that falls in under the door, and the shadow of the thing that moves behind it
function drawSpill(t, k) { const g = spillTex.userData.g; g.clearRect(0, 0, 128, 64); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(150,180,255,0.95)'); gr.addColorStop(1, 'rgba(150,180,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
  g.fillStyle = 'rgba(0,0,0,0.95)'; const x = 64 + Math.sin(t * 3.1) * 40 + Math.sin(t * 8.7) * 14, w = 26 + 12 * Math.sin(t * 5.3); g.beginPath(); g.moveTo(x - w, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.2, 64); g.lineTo(x - w * 2.2, 64); g.fill(); spillTex.needsUpdate = true; spill.visible = k > 0; spill.material.opacity = k; }
export function doorState(t, o = {}) { const sc = o.scratch ?? 0, g = Math.max(0, Math.sin(t * 7.3)) ** 2 * (0.5 + 0.5 * Math.max(0, Math.sin(t * 4.1 + 1.3)));       // the same gusts that move the poster
  HL.endDoor.g.position.x = -0.44 + sc * 0.004 * Math.sin(t * 70) * g; HL.endDoor.g.rotation.z = sc * 0.0025 * Math.sin(t * 55) * g; underDoor.material.color.set(0x7F9BE6).multiplyScalar(0.5 + 0.5 * (1 - sc * g)); drawSpill(t, o.spill ?? 0); }
function L05a(t) {          // at the end of our hall was a door nobody opened (and beside it, a framed photo nobody mentions)
  hl(t, 'night', { sconce: 6, key: 0.15, hemi: 1.35 }); doorState(t); fov(42); into(HL, fill); fill.position.set(0.2, 1.7, -4.2); fill.intensity = 2.6;
  shot(K(t, 'L05a'), V(0.18, 1.25, 1.6), V(0.14, 1.2, 0.3), V(0.05, 1.05, -5.2)); paint(HL.scene, cam);
}
function L05b(t) {          // the door, close: dark wood, a keyhole
  hl(t, 'night', { sconce: 7, key: 0.3, hemi: 1.4 }); doorState(t); fov(38); into(HL, fill); fill.position.set(0.3, 1.5, -4.3); fill.intensity = 3.0;
  shot(K(t, 'L05b'), V(-0.12, 1.22, -2.4), V(-0.04, 1.22, -3.2), V(0.2, 1.18, -5.25)); paint(HL.scene, cam);
}
function L05c(t) {          // at night, something scratched behind it: the door shivers, dust falls, the light under it stirs
  hl(t, 'night', { sconce: 3, key: 0.35, hemi: 1.1, moon: 60 }); doorState(t, { scratch: 1, spill: 1 }); fov(36); into(HL, fill); fill.position.set(0.3, 0.5, -4.5); fill.intensity = 1.8; const u = U(t, 'L05c');
  shot(K(t, 'L05c'), V(0.3, 0.34, -3.5), V(0.26, 0.3, -3.8), V(0.0, 0.3, -5.25), V(0.0, 0.24, -5.25), Math.sin(t * 40) * 0.004); paint(HL.scene, cam);
  return () => { ctx.save(); ctx.fillStyle = 'rgba(230,220,200,0.5)'; for (let i = 0; i < 26; i++) { const x = 260 + ((i * 197) % 620), y = ((u * (300 + (i % 5) * 90) + i * 173) % 1500); ctx.beginPath(); ctx.arc(x + Math.sin(u * 5 + i) * 8, 380 + y, 2 + (i % 3), 0, 7); ctx.fill(); } ctx.restore(); };
}
function L05d(t) {          // the two of us listening: one frightened, one who never is
  hl(t, 'night', { sconce: 4, hemi: 1.2 }); doorState(t, { scratch: 1 }); fov(34); into(HL, kid, sis, fill); const u = U(t, 'L05d'), fl = pulse(t, C.L05d + 0.2, 0.3);
  kid.at(-0.2, 0, -2.2, PI - 0.1).pose({ lean: 0.2 - 0.12 * fl, shrug: 0.5 + 0.5 * fl, head: [0.08, 0.0], look: [0, 0.1], wide: 1, brow: 1.6 + 0.4 * fl, browIn: 0.7, gape: 0.35 + 0.2 * fl, round: 1, armL: { f: 0.9, e: 1.9, o: -0.2 }, armR: { f: 0.9, e: 1.9, o: -0.2 } });
  sis.at(0.2, 0, -2.5, PI + 0.1).pose({ head: [-0.2, 0.1, 0.2], look: [0, 0.2], lid: 0.0, brow: 0.9, smile: 0.5, armR: { f: 1.6, e: 0.2, o: 0.1 } });
  fill.position.set(0.1, 1.2, -3.4); fill.intensity = 2.6;
  shot(K(t, 'L05d'), V(0.1, 1.02, -3.75), V(0.08, 1.02, -3.6), V(0.0, 1.0, -2.3)); paint(HL.scene, cam);
}
function L05e(t) {          // Mabel would not go near it: she backs away, ears flat
  hl(t, 'night', { sconce: 6, key: 0.3, hemi: 1.3 }); doorState(t, { scratch: 0.6, spill: 0.8 }); fov(38); const u = U(t, 'L05e'); into(HL, mabel, fill);
  mabel.at(0.04, 0, -2.6 + u * 0.55, PI).pose({ walk: -t * 9, crouch: 0.7, head: [0.1 * Math.sin(t * 5), 0.12], neck: 0.25, ear: 1, tail: -1, wide: 0.9, brow: 1, lid: 0 });
  fill.position.set(0.4, 0.5, -3.6); fill.intensity = 1.7;
  shot(K(t, 'L05e'), V(0.3, 0.3, -4.5), V(0.26, 0.32, -4.3), V(0.04, 0.34, -2.4), V(0.04, 0.34, -1.9)); paint(HL.scene, cam);
}
// ===================================================================================== line 6
function L06a(t) {          // one grey morning: a drag line in the rug, and at its end Mabel's bed, still sliding
  hl(t, 'morning', { drag: true }); doorState(t); fov(44); const u = U(t, 'L06a'), sl = ease(seg(t, EV.bedDrag[0], EV.bedDrag[1])); into(HL, bed); bed.position.set(0.02, 0, -1.34 - 0.2 * sl); bed.rotation.y = 0.3 - 0.1 * sl;
  shot(K(t, 'L06a'), V(0.3, 0.42, 2.6), V(0.24, 0.9, 0.9), V(0.02, 0.0, 0.6), V(0.02, 0.3, -2.4)); paint(HL.scene, cam);
}
function L06c(t) {          // halfway to that door: the family in pyjamas, staring; the sister points
  hl(t, 'morning', { drag: true }); doorState(t); fov(46); const u = U(t, 'L06c'), g = after(t, C.L06c + 0.1, 0.25); into(HL, bed, kidN, bro, sis, momN, dadN, mabel, fill); bed.position.set(0.02, 0, -1.54); bed.rotation.y = 0.2;
  sis.at(-0.14, 0, 0.1, PI + 0.05).pose({ armR: { f: 1.35, e: 0.05, o: -0.05 }, head: [0, 0.05], wide: 0.5, gape: 0.5, round: 0.6, brow: 1.5 });
  kidN.at(0.34, 0, 0.5, PI - 0.1).pose({ lean: -0.08 * g, shrug: g, wide: g, gape: 0.55 * g, round: 1, brow: 1.8 * g, browIn: 0.6, armL: { f: 0.9 * g, e: 2.2 * g, o: -0.3 }, armR: { f: 0.9 * g, e: 2.2 * g, o: -0.3 } });
  bro.at(-0.5, 0, 0.75, PI + 0.15).pose({ wide: 0.9 * g, gape: 0.4 * g, brow: 1.6 * g, shrug: g, head: [0, 0.1] });
  momN.at(0.02, 0, 1.15, PI).pose({ wide: 0.8 * g, gape: 0.4 * g, round: 0.8, brow: 1.5 * g, head: [0, 0.2] }); momN.reach('R', momN.mouthPos().add(V(0, -0.1 + 0.1 * g, -0.02)));
  dadN.at(0.5, 0, 1.4, PI - 0.1).pose({ wide: g, gape: 0.9 * g, brow: 2 * g, head: [0.05, 0.22], armL: { o: 0.3 }, armR: { o: 0.3 } });
  mabel.at(-0.52, 0, -0.25, PI - 0.3).pose({ crouch: 0.6, ear: 1, tail: -1, wide: 0.8, head: [0.2, 0.1], neck: 0.2 });
  fill.position.set(0.1, 1.5, -1.6); fill.intensity = 4.5;
  shot(K(t, 'L06c'), V(0.16, 0.95, -2.5), V(0.14, 1.02, -2.25), V(0.03, 1.0, 0.6)); paint(HL.scene, cam);
}
export const S1 = { L01a, L01b, L01c, L01d, L01e, L01f, L02a, L02b, L02c, L02d, L03a, L03b, L03c, L03d, L03e, L04a, L04b, L04c, L05a, L05b, L05c, L05d, L05e, L06a, L06c };
