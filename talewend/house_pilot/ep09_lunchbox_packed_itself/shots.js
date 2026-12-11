// THE HOUSE THAT KEEPS THINGS, story 9: The Lunchbox That Packed Itself. Every shot of the film, keyed to the word times (cuts.json).
// Staged for blocks: faces within about 50 degrees of the camera, no story beat seen only from behind.
import { THREE, clamp, lerp, seg, ease, eout, V, vlerp, grp, paint, P, PI, C, EV, T, E, DUR, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, bro, sis, mom, dad, crumb, pal, dadKid, granny, mabel, BOX, BOX2, BOXES, SAND, CRUST, SLICES, APPLE, MOMNOTE, KIDNOTE, KIDNOTE2, FORK, BAG, SHOES, CRAYON, HELMET, PACK,
  fx, walkLegs, face, inHand, SC, sc, KT, ktDay, ktNight, FR, CUP, TABLE_Y } from './stage.js';
const S = SC.scene, KS = KT.scene;
const putIn = (Sc, f, x, z, ry, p = {}, y = 0) => { into(Sc, f); f.legs(true); return f.at(x, y, z, ry).pose(p); };
const put = (f, x, z, ry, p = {}, y = 0) => putIn(S, f, x, z, ry, p, y);
const putK = (f, x, z, ry, p = {}, y = 0) => putIn(KS, f, x, z, ry, p, y);
const upd = (...fs) => fs.forEach((f) => f.root.updateMatrixWorld(true));
// the lunchbox held in both hands in front of a figure: p is the middle of its base; the hands take its two ends
function holdBox(f, B, p, ry = 0, s = 1.6, o = {}) { upd(f); B.s(s).at(p, ry, o.tilt ?? 0); (f.root.parent).add(B.g); const ax = V(Math.cos(ry), 0, -Math.sin(ry)).multiplyScalar(0.13 * s + 0.02), mid = p.clone().add(V(0, 0.06 * s, 0));
  if (o.L !== false) f.reach('L', mid.clone().add(ax)); if (o.R !== false) f.reach('R', mid.clone().sub(ax)); return B; }
// a note held up, open, its writing to the camera
function noteAt(Sc, N, p, ry = 0, s = 1, tilt = 0) { into(Sc, N); N.g.position.copy(p); N.g.rotation.set(tilt, ry, 0); N.s(s); return N; }
const TABLE_Y_GATE = 0.79, DADP = V(-1.1, 0, 0.25), TB = V(-0.05, 0.79, -1.5);

// ===================================================================================== FRAME 0 (and the last picture): the kitchen by day
// the narrator and her brother (bike helmet) behind the table, faces to the camera, eyes wide; the old tin lunchbox with the gold rim between them,
// its lid open, packing itself: a bread slice hops in, the folded note flutters in.
export const BOXP = V(0.03, TABLE_Y, -0.22);
export const CAM0 = V(0.03, 1.32, 2.75), LOOK0 = V(0.03, 1.16, -0.66);
export function frame0(t, o = {}) { ktDay({ fill: [0.2, 1.6, 1.6], fi: 10, fill2: [-1.0, 1.8, 0.6], fi2: 7 });
  const tl = t - (o.t0 ?? 0), ph = ((tl * 1.25) % 1 + 1) % 1;                                                         // the packing loop (a slice hops in, then the note)
  putK(kid, -0.27, -0.64, 0.12, Object.assign({ lean: 0.04, head: [0.06, -0.12, 0], look: [0.35, -0.45], armL: { f: 0.5, o: 0.55, e: 1.1 }, armR: { f: 0.35, o: 0.25, e: 0.5 } }, o.kface ?? fx('gasp')));
  putK(bro, 0.34, -0.72, -0.15, Object.assign({ lean: 0.06, head: [-0.1, -0.1, 0.04], look: [-0.4, -0.45], armR: { f: 0.3, o: 0.2, e: 0.4 } }, o.bface ?? fx('wide', { smile: 0.25 }))); HELMET.visible = true;
  if (o.grab) { upd(bro); bro.reach('L', BOXP.clone().add(V(0.22 - 0.06 * o.grab, 0.16, 0.02))); }
  into(KS, BOX); BOX.s(1.7).at(BOXP, 0.06).open(o.open ?? 0.85).rim(o.rim ?? 0.8).fill(o.fill ?? 'lunch').stached(o.stache ?? 0);
  if (o.pack !== false) { const s0 = SLICES[0]; into(KS, s0); const k = ease(seg(ph, 0.0, 0.55)); s0.position.copy(BOXP).add(V(0.03 - 0.08 * k, 0.5 - 0.22 * k + 0.12 * Math.sin(PI * k), 0.06)); s0.rotation.set(0.4 * (1 - k), 2.5 * k, 0.3 * (1 - k)); s0.scale.setScalar(1.8);
    const n = ease(seg(ph, 0.45, 1.0)); noteAt(KS, MOMNOTE, BOXP.clone().add(V(0.22 - 0.18 * n, 0.46 - 0.18 * n + 0.05 * Math.sin(tl * 9), 0.06)), 0.4 * Math.sin(tl * 6), 0.9, 1.1 + 0.4 * Math.sin(tl * 7)); MOMNOTE.open(0); }
}
const f0cam = (t, n, k0 = 0) => { fov(40); shot(k0 + (1 - k0) * K(t, n), CAM0.clone().add(V(0, 0, 0.1)), CAM0, LOOK0); };
function L01a(t) { frame0(t); f0cam(t, 'L01a'); paint(KS, cam); }
// line 1, second picture: the school gate: Mr. Crumb bites a classmate's sandwich off his giant fork; the narrator and her brother watch in front, wide-eyed
function crumbAt(t, p = {}, x = 0.05, z = -2.05, ry = -0.05) { put(crumb, x, z, ry, Object.assign({ head: [0.12 * Math.sin(t * 1.3), 0.03, 0] }, p)); upd(crumb); return crumb; }
function forkIn(f, which, grip, dir = V(0.1, 1, 0.15)) { upd(f); f.reach(which, grip); upd(f); const hp = f.handPos(which); into(f.root.parent, FORK); FORK.position.copy(hp).add(V(0, -0.06, 0)); FORK.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); FORK.scale.setScalar(1.25); return hp; }
function L01b(t) { const u = U(t, 'L01b'), bite = pulse(u, 0.35, 0.5); sc([0.0, 0.9, -0.8]);
  crumbAt(t, fx('grin', { gape: 0.3 + 0.6 * bite, round: 0.2, joy: 0.4 * bite, look: [-0.5, -0.1], head: [-0.15, 0.05 - 0.08 * bite, 0] }));
  const mouth = crumb.mouthPos(); forkIn(crumb, 'R', mouth.clone().add(V(-0.2, -0.16 + 0.06 * (1 - bite), 0.2)), V(0.35, 0.75, 0.55)); into(S, SAND); SAND.position.copy(mouth).add(V(0.0, -0.03 + 0.05 * (1 - bite), 0.1 + 0.06 * (1 - bite))); SAND.rotation.set(0.6, 0.3, 0); SAND.scale.setScalar(1.6);
  put(pal, -0.42, -1.3, 0.45, fx('sad', { look: [0.6, 0.1], head: [0.25, 0.05, 0] }));
  put(kid, -0.5, 0.45, 0.18, fx('gasp', { look: [0.55, 0.1], head: [0.22, 0.06, 0], armL: { f: 0.2, o: 0.2 }, armR: { f: 0.2, o: 0.2 } }));
  put(bro, 0.48, 0.3, -0.18, fx('wide', { look: [-0.6, 0.05], head: [-0.22, 0.05, 0], armL: { f: 0.1, o: 0.15 } })); HELMET.visible = true;
  fov(44); shot(K(t, 'L01b'), V(0.0, 1.45, 3.2), V(0.0, 1.43, 3.05), V(0.0, 1.32, -1.0)); paint(S, cam); }
// ===================================================================================== line 2: the house gives the lunchbox back (a gold pop on the table); it packs itself
function L02a(t) { const u = U(t, 'L02a'), k = eout(seg(u, 0.1, 0.45)); ktDay({ fill: [0.2, 1.6, 1.6], fi: 10, fill2: [-1.0, 1.8, 0.6], fi2: 7 });
  putK(kid, -0.3, -0.64, 0.15, fx(k > 0.5 ? 'gasp' : 'wide', { head: [0.05, -0.1, 0], look: [0.3, -0.5], armL: { f: 1.2 * k, o: 0.35, e: 1.2 * k }, armR: { f: 1.2 * k, o: 0.35, e: 1.2 * k } }));
  putK(sis, 0.32, -0.58, -0.2, fx(k > 0.5 ? 'gasp' : 'wide', { head: [-0.1, -0.05, 0], look: [-0.45, -0.4], armL: { f: 1.5 * k, o: 0.3, e: 0.9 } }), 0.0);
  into(KS, BOX); BOX.s(1.7 * k + 0.001).at(BOXP.clone().add(V(0, 0.25 * pulse(u, 0.1, 0.45), 0)), 0.06 + 3 * (1 - k)).open(0).rim(1).fill('lunch');
  fov(40); shot(K(t, 'L02a'), V(0.03, 1.28, 2.45), V(0.03, 1.27, 2.3), V(0.03, 1.08, -0.6)); paint(KS, cam); }
function L02b(t) { const u = U(t, 'L02b'), dur = C.L03a - C.L02b; ktDay({ fill: [0.3, 1.3, 1.0], fi: 9 });
  into(KS, BOX); const close = ease(seg(u, dur - 0.45, dur - 0.25)); BOX.s(1.7).at(BOXP, 0.06).open(0.9 * (1 - close)).rim(0.8).fill('lunch'); BOX.lunch.visible = u > 0.55; BOX.fold.visible = u > 0.95;
  for (let i = 0; i < 2; i++) { const s0 = SLICES[i], k = ease(seg(u, 0.05 + 0.22 * i, 0.4 + 0.22 * i)); into(KS, s0); s0.visible = k < 1; s0.position.copy(BOXP).add(V(-0.25 + 0.2 * k + 0.1 * i, 0.6 - 0.48 * k + 0.22 * Math.sin(PI * k), 0.02)); s0.rotation.set(0.3, 2 * k, 0.4 * (1 - k)); s0.scale.setScalar(1.7); }
  const a = ease(seg(u, 0.5, 0.85)); into(KS, APPLE); APPLE.visible = a < 1; APPLE.position.copy(BOXP).add(V(0.45 - 0.33 * a, 0.0 + 0.2 * Math.sin(PI * a), 0.05)); APPLE.rotation.set(0, 0, 6 * a); APPLE.scale.setScalar(1.7);
  fov(38); shot(K(t, 'L02b'), V(0.05, 2.0, 0.42), V(0.05, 1.96, 0.34), V(0.03, 0.86, -0.26)); paint(KS, cam); SLICES.forEach((s0) => (s0.visible = true)); APPLE.visible = true; }

// ===================================================================================== line 3: the lunch inside and the folded note; the note: For my boy
function L03a(t) { const u = U(t, 'L03a'); ktDay({ fill: [0.3, 1.4, 0.9], fi: 9 }); into(KS, BOX); BOX.s(1.7).at(BOXP, 0.06).open(0.35 + 0.65 * ease(seg(u, 0, 0.3))).rim(0.6).fill('lunch'); BOX.fold.visible = true;
  fov(34); shot(K(t, 'L03a'), V(0.04, 2.02, 0.3), V(0.04, 1.98, 0.24), V(0.03, 0.86, -0.27)); paint(KS, cam); }
function L03b(t) { const u = U(t, 'L03b'), k = ease(seg(u, 0.0, 0.35)); ktDay({ fill: [0.3, 1.4, 0.9], fi: 9 });
  putK(kid, 0.0, -0.4, 0.0, fx('listen', { head: [0, -0.15, 0], look: [0, -0.5], armL: { f: 1.0, o: 0.15, e: 1.0 }, armR: { f: 1.0, o: 0.15, e: 1.0 } }));
  const np = V(0.0, 1.06, 0.08); upd(kid); kid.reach('L', np.clone().add(V(0.13, -0.03, 0))); kid.reach('R', np.clone().add(V(-0.13, -0.03, 0))); noteAt(KS, MOMNOTE, np, 0, 1.7, -0.15); MOMNOTE.open(k);
  fov(38); shot(K(t, 'L03b'), V(0.0, 1.32, 1.05), V(0.0, 1.31, 0.95), V(0.0, 1.27, -0.1)); paint(KS, cam); }

// ===================================================================================== line 4: the brother hugs it: dibs. Mr. Crumb at the gate: so did he
function L04a(t) { const u = U(t, 'L04a'); ktDay({ fill: [0.2, 1.6, 1.6], fi: 10 }); HELMET.visible = true;
  putK(bro, 0.12, -0.55, -0.05, fx('grin', { joy: 0.6, smile: 1, head: [0.1 * Math.sin(u * 7), 0.08, 0.08], look: [0, 0.05] })); holdBox(bro, BOX, V(0.12, 1.02, -0.22), 0.0, 1.6); BOX.open(0).rim(0.5).fill('lunch');
  putK(kid, -0.5, -0.5, 0.3, fx('smug', { lid: 0.55, look: [0.6, 0.1], head: [0.2, 0, -0.08], armL: { f: 0.2, o: 0.1 } }));
  fov(40); shot(K(t, 'L04a'), V(-0.1, 1.42, 1.6), V(-0.1, 1.4, 1.45), V(-0.08, 1.2, -0.5)); paint(KS, cam); }
function L04b(t) { const u = U(t, 'L04b'); sc([0.0, 1.0, -1.8]); crumbAt(t, fx('grin', { tongue: 0.9, tongueSide: 0.5, look: [-0.45, -0.25], brow: 1.3, head: [-0.12, -0.08, 0.05] }));
  forkIn(crumb, 'R', face(crumb, -0.3).add(V(-0.2, 0.0, 0.3)), V(-0.1, 1, 0.2));
  fov(40); shot(K(t, 'L04b'), V(0.02, 1.7, 0.05), V(0.03, 1.69, -0.08), V(0.05, 1.68, -2.05)); paint(S, cam); }
// ===================================================================================== line 5: Mom shuts it in the freezer; it comes out with hot soup
function L05a(t) { const u = U(t, 'L05a'); ktDay({ fridge: 1 - ease(seg(u, 0.35, 0.75)), cold: 0.6 }); putK(mom, -1.25, -0.45, 0.55, fx('smug', { lean: 0.05, head: [-0.2, 0.05, 0], look: [-0.5, 0.1] }));
  const p = vlerp(V(-1.5, 1.32, -0.45), V(-1.95, 1.3, -0.85), ease(seg(u, 0.0, 0.4))); mom.reach('R', p.clone().add(V(0.1, 0.05, 0.05))); into(KS, BOX); BOX.s(1.4).at(p, 0.9).open(0).rim(0.5).fill('lunch');
  fov(40); shot(K(t, 'L05a'), V(-0.4, 1.55, 1.75), V(-0.45, 1.55, 1.6), V(-1.55, 1.3, -0.65)); paint(KS, cam); }
function L05b(t) { const u = U(t, 'L05b'), k = ease(seg(u, 0, 0.25)); ktDay({ fridge: k, cold: 0.7 }); putK(mom, -1.55, -0.32, 1.45, fx(u > 0.3 ? 'gasp' : 'wide', { lean: -0.05, head: [0.15, 0.05, 0], look: [0.4, 0], armR: { f: 1.3 * k, o: 0.3, e: 1.1 } }));
  into(KS, BOX); const bp = V(-2.0, 1.27, -0.9); BOX.s(1.6).at(bp, 0.9).open(ease(seg(u, 0.15, 0.4))).rim(0.4).fill('soup').steam(t, ease(seg(u, 0.2, 0.5)));
  fov(52); shot(K(t, 'L05b'), V(-0.3, 1.9, -0.3), V(-0.38, 1.88, -0.33), V(-1.8, 1.22, -0.62)); paint(KS, cam); }
// ===================================================================================== line 6: the sister draws it a crayon mustache; Mabel carries it by the handle to Dad's shoes
function L06a(t) { const u = U(t, 'L06a'), k = seg(u, 0.15, 1.2); ktDay({ fill: [0.2, 1.4, 1.2], fi: 10 }); putK(sis, 0.2, -0.5, -0.1, fx(k > 0.9 ? 'beam' : 'grin', { lean: 0.15, head: [-0.1, -0.2, 0], look: [-0.3, -0.5], tongue: k < 0.85 ? 0.7 : 0, tongueSide: 0.6 }), 0.3);
  into(KS, BOX); const bp = V(-0.16, TABLE_Y, 0.02); BOX.s(1.6).at(bp, 0.15).open(0).rim(0.4).fill('lunch').stached(ease(k));
  const cp = bp.clone().add(V(0.02 + 0.07 * Math.sin(u * 12), 0.1 + 0.02 * Math.cos(u * 9), 0.15)); upd(sis); sis.reach('R', cp.clone().add(V(0.02, 0.05, -0.02))); into(KS, CRAYON); CRAYON.position.copy(cp); CRAYON.rotation.set(-1.0, 0, 0.3); CRAYON.scale.setScalar(1.5);
  fov(38); shot(K(t, 'L06a'), V(0.02, 1.5, 1.2), V(0.02, 1.48, 1.08), V(0.02, 1.05, -0.3)); paint(KS, cam); }
function L06b(t) { const u = U(t, 'L06b'), k = lin(t, 'L06b'); ktDay({ fill: [1.6, 0.8, 1.6], fi: 10 }); into(KS, SHOES); SHOES.position.set(1.95, 0, 1.0); SHOES.rotation.y = -0.4;
  const x = 0.7 + 0.6 * k, z = 0.25 + 0.3 * k; into(KS, mabel); mabel.at(x, 0, z, PI / 2 - 0.55).pose({ walk: u * 12, head: [0, 0.15], earUp: 0.5, lid: 0.15, tail: 0.7, wag: Math.sin(u * 13) * 0.6, brow: 1, jaw: 0.45 });
  upd(mabel); const m = mabel.head.localToWorld(V(0, -0.06, 0.2)); into(KS, BOX); BOX.s(1.0).at(m.clone().add(V(0, -0.27, 0)), -0.2, 0, 0.12 * Math.sin(u * 12)).open(0).rim(0.4).fill('lunch').stached(1);
  fov(40); shot(K(t, 'L06b'), V(2.0, 0.75, 2.3), V(1.95, 0.73, 2.15), V(1.35, 0.35, 0.6)); paint(KS, cam); }

// ===================================================================================== line 7: it hops into Dad's bag on the chair; Dad slips it into the narrator's backpack
const BAGP = V(1.28, 0.475, 0.0);
function L07a(t) { const u = U(t, 'L07a'), k = ease(seg(u, 0.1, 0.65)); ktDay({ fill: [0.3, 1.5, 1.4], fi: 10 }); const BP = V(0.3, TABLE_Y, -0.15); into(KS, BAG.g); BAG.g.position.copy(BP); BAG.g.rotation.set(0, -0.25, 0); BAG.g.scale.setScalar(1.5); BAG.flap.rotation.x = -1.9 * (1 - ease(seg(u, 0.78, 1.0)));
  into(KS, BOX); const p = vlerp(V(-0.4, TABLE_Y, 0.05), BP.clone().add(V(0, 0.2, 0)), k); p.y += 0.4 * Math.sin(PI * k); BOX.s(1.2).at(p, 0.3 + 1.2 * k, 0.3 * Math.sin(PI * k)).open(0).rim(0.5).fill('lunch').stached(1); BOX.g.visible = u < 0.74;
  fov(40); shot(K(t, 'L07a'), V(0.0, 1.3, 1.45), V(0.0, 1.28, 1.35), V(0.0, 0.98, -0.15)); paint(KS, cam); BOX.g.visible = true; }
function L07b(t) { const u = U(t, 'L07b'), k = ease(seg(u, 0.05, 0.8)); ktDay({ fill: [0.2, 1.6, 1.8], fi: 10 });
  putK(kid, -0.05, -0.2, -0.65, fx('calm', { look: [0.3, 0.05], smile: 0.3 })); putK(dad, 0.42, -0.62, -0.2, fx('soft', { smile: 0.6, look: [-0.55, -0.45], head: [-0.2, -0.15, 0] }));
  upd(kid); const packTop = PACK.localToWorld(V(0, kid.torsoLen * 0.82, -(kid.def.sw ?? 0.24) * 0.62)); const p = vlerp(V(0.55, 1.2, -0.5), packTop.clone().add(V(0, 0.02, 0)), k);
  into(KS, BOX); BOX.s(0.9).at(p, -0.6, 0.3).open(0).rim(0.5).fill('lunch').stached(1); upd(dad); dad.reach('R', p.clone().add(V(0.12, 0.08, 0))); dad.reach('L', packTop.clone().add(V(0.1, 0.05, -0.05)));
  fov(40); shot(K(t, 'L07b'), V(-0.25, 1.45, 1.95), V(-0.24, 1.43, 1.82), V(0.15, 1.2, -0.45)); paint(KS, cam); }
// ===================================================================================== line 8: Dad packs four lunches in a row; Dad eats a crust, alone
function L08a(t) { const u = U(t, 'L08a'); ktDay({ fill: [0.2, 1.6, 1.6], fi: 10 }); putK(dad, 0.0, -0.75, 0.0, fx('grin', { look: [0.6 * Math.sin(u * 9), -0.55], head: [0.2 * Math.sin(u * 9), -0.2, 0] }));
  BOXES.forEach((b, i) => { into(KS, b); b.position.set(-0.6 + i * 0.4, TABLE_Y, -0.1); b.rotation.set(0, 0, 0); b.scale.setScalar(1.3); });
  const i = Math.floor(u * 4.5) % 4, f = (u * 4.5) % 1, tgt = V(-0.6 + i * 0.4, TABLE_Y + 0.12, -0.1); into(KS, SAND); SAND.position.copy(vlerp(V(0, 1.15, -0.45), tgt, ease(f))); SAND.position.y += 0.15 * Math.sin(PI * f); SAND.rotation.set(0, 3 * f, 0); SAND.scale.setScalar(1.3);
  upd(dad); dad.reach('R', SAND.position.clone().add(V(0.06, 0.04, 0))); dad.reach('L', V(-0.25 + 0.2 * Math.sin(u * 9), 1.0, -0.35));
  fov(40); shot(K(t, 'L08a'), V(0.0, 1.55, 1.8), V(0.0, 1.53, 1.65), V(0.0, 1.15, -0.4)); paint(KS, cam); }
function L08b(t) { const u = U(t, 'L08b'), bite = pulse(u, 0.4, 0.4); ktDay({ fill: [0.4, 1.7, 1.2], fi: 9 }); putK(dad, -0.6, -1.7, 0.15, fx('soft', { smile: 0.35, gape: 0.25 * bite, lid: 0.3, look: [0.1, -0.1], head: [0.05, -0.05, 0] }));
  upd(dad); const m = dad.mouthPos(); const cp = m.clone().add(V(0.06, -0.03 - 0.06 * (1 - bite), 0.13 + 0.04 * (1 - bite))); dad.reach('R', cp.clone().add(V(0.05, -0.03, 0))); into(KS, CRUST); CRUST.position.copy(cp); CRUST.rotation.set(0.2, 0.6, 1.2); CRUST.scale.setScalar(1.4);
  fov(36); shot(K(t, 'L08b'), V(-0.5, 1.68, -0.4), V(-0.5, 1.67, -0.5), V(-0.58, 1.6, -1.7)); paint(KS, cam); }

// ===================================================================================== line 9: Monday at the gate: she holds out the lunchbox at the tasting table; Mr. Crumb raises his giant fork
function gateTable(t, raise = 0, face0 = null) { sc([0.0, 0.9, -1.6]); crumbAt(t, face0 ?? fx('grin', { look: [-0.25, -0.55], head: [-0.08, -0.15, 0], brow: 1.0, gape: 0.3 * raise, round: 0.4 }));
  forkIn(crumb, 'R', face(crumb, -0.32 + 0.3 * raise).add(V(-0.2, 0.0, 0.28)), V(-0.05 + 0.15 * raise, 1, 0.2 + 0.15 * raise)); }
function L09a(t) { const u = U(t, 'L09a'); gateTable(t, 0.3 * ease(seg(u, 0.4, 1.0))); put(kid, -0.4, -1.15, 0.45, fx('worry', { look: [0.55, -0.2], head: [0.25, -0.05, 0] })); holdBox(kid, BOX, TB, 0.2, 1.4); BOX.open(0.6).rim(0.5).fill('lunch').stached(1);
  put(bro, -0.95, -0.6, 0.35, fx('worry', { look: [0.55, 0], head: [0.2, 0, 0] })); HELMET.visible = true;
  fov(40); shot(K(t, 'L09a'), V(0.1, 1.45, 1.05), V(0.09, 1.44, 0.92), V(-0.15, 1.18, -1.6)); paint(S, cam); }
function L09b(t) { const u = U(t, 'L09b'), r = ease(seg(u, 0.0, 0.6)); gateTable(t, 0.3 + 0.7 * r, fx('grin', { look: [-0.2, -0.6], head: [-0.05, -0.2 + 0.1 * r, 0], brow: 1.4, gape: 0.4 + 0.3 * r, round: 0.3, joy: 0.2 })); into(S, BOX); BOX.s(1.4).at(TB, 0.2).open(0.6).rim(0.5).fill('lunch').stached(1);
  fov(40); shot(K(t, 'L09b'), V(-0.05, 1.55, 0.15), V(-0.04, 1.56, 0.02), V(0.05, 1.8, -2.05)); paint(S, cam); }
// ===================================================================================== line 10: it snaps shut, leaps the fence and lands in Dad's arms; THE HOLD: Dad reads the note
function L10a(t) { const u = U(t, 'L10a'), sn = ease(seg(t, T(10, 'snapped') - 0.02, T(10, 'snapped') + 0.12)); gateTable(t, 1 - 0.6 * sn, fx(sn > 0.5 ? 'gasp' : 'grin', { look: [-0.2, -0.6], head: [-0.05, -0.15 + 0.1 * sn, 0], brow: 1.8 }));
  into(S, BOX); BOX.s(1.4).at(TB.clone().add(V(0, 0.04 * pulse(u, 0.42, 0.25), 0)), 0.2, 0.15 * pulse(u, 0.42, 0.3)).open(0.6 * (1 - sn)).rim(0.5 + 0.5 * sn).fill('lunch').stached(1);
  fov(40); shot(K(t, 'L10a'), V(-0.12, 1.12, -0.45), V(-0.11, 1.12, -0.55), V(0.0, 1.12, -1.8)); paint(S, cam); }
function dadOut(t, p = {}) { put(dad, DADP.x, DADP.z, 0.25, p); upd(dad); return dad; }
function L10b(t) { const u = U(t, 'L10b'), k = ease(seg(u, 0.05, 1.45)); gateTable(t, 0.4, fx('gasp', { look: [-0.6, 0.3], head: [-0.25, 0.1, 0], brow: 2.0 }));
  put(kid, -0.4, -1.15, 0.45, fx('gasp', { look: [-0.4, 0.5], head: [-0.15, 0.2, 0] }));
  dadOut(t, fx(k > 0.85 ? 'gasp' : 'wide', { look: [0.5, 0.6 - 0.8 * k], head: [0.2, 0.25 - 0.3 * k, 0], armL: { f: 1.4 * k, o: 0.3, e: 0.8 }, armR: { f: 1.4 * k, o: 0.3, e: 0.8 } }));
  const b = V(-1.02, 1.02, 0.55), p = vlerp(TB, b, k); p.y += 1.2 * Math.sin(PI * k); into(S, BOX); BOX.s(1.4).at(p, 0.2 + 6.3 * k, 0.5 * Math.sin(PI * k)).open(0).rim(1).fill('lunch').stached(1);
  if (k > 0.8) { dad.reach('L', b.clone().add(V(0.22, 0.1, 0))); dad.reach('R', b.clone().add(V(-0.22, 0.1, 0))); }
  fov(46); shot(K(t, 'L10b'), V(-0.65, 1.5, 3.5), V(-0.65, 1.48, 3.35), V(-0.6, 1.35, -0.9)); paint(S, cam); }
function dadReads(t, o = {}) { dadOut(t, o.face ?? fx('teary', { look: [0.25, -0.5], head: [0.08, -0.22, 0], tilt: 0.05 })); const bp = V(-1.18, 0.98, 0.58); holdBox(dad, BOX, bp, 0.25, 1.3, { R: false }); BOX.open(1).rim(0.6).fill(o.fill ?? 'lunch').stached(1); BOX.fold.visible = false;
  const N = o.note ?? MOMNOTE, np = face(dad, -0.36).add(V(0.26, 0.02, 0.3)); noteAt(S, N, np, 0.25, o.ns ?? 1.55, -0.25); N.open(1); dad.reach('L', np.clone().add(V(0.14, -0.05, 0))); return bp; }
function L10c(t) { dadReads(t); put(kid, -0.45, 0.05, -0.4, fx('soft', { look: [-0.6, 0.35], head: [-0.25, 0.15, 0] }));
  fov(38); shot(K(t, 'L10c'), V(-0.85, 1.6, 2.05), V(-0.85, 1.58, 1.9), V(-0.98, 1.42, 0.25)); paint(S, cam); }
// ===================================================================================== line 11 (sepia): Dad at ten at the school gate, his mom hands him the lunchbox; she shows the note
function L11a(t) { const u = U(t, 'L11a'), k = ease(seg(u, 0.1, 0.9)); sc([-0.3, 0.8, -0.4]); SC.table.visible = false;
  put(granny, -0.55, -0.35, 0.35, fx('soft', { look: [0.45, -0.35], head: [0.2, -0.15, 0] })); put(dadKid, 0.05, -0.2, -0.3, fx('beam', { look: [-0.4, 0.2], head: [-0.15, 0.1, 0] }));
  const p = vlerp(V(-0.38, 0.9, -0.05), V(-0.15, 0.82, 0.0), k); holdBox(granny, BOX, p, 0.1, 1.2, { L: false }); BOX.open(0).rim(0).fill('lunch').stached(0); upd(dadKid); dadKid.reach('R', p.clone().add(V(0.18, 0.1, 0.02)));
  fov(40); shot(K(t, 'L11a'), V(-0.2, 1.3, 2.0), V(-0.2, 1.28, 1.85), V(-0.25, 1.0, -0.4)); paint(S, cam, 1, SEPIA); memoryFrame(t); SC.table.visible = true; }
function L11b(t) { sc([-0.3, 0.8, -0.4]); SC.table.visible = false; put(granny, -0.3, -0.3, 0.1, fx('soft', { smile: 0.7, look: [0.2, -0.3], head: [0.1, -0.1, 0] }));
  const np = face(granny, -0.4).add(V(0.12, 0.0, 0.3)); noteAt(S, MOMNOTE, np, 0.1, 1.5, -0.15); MOMNOTE.open(1); granny.reach('L', np.clone().add(V(0.15, -0.05, 0))); granny.reach('R', np.clone().add(V(-0.15, -0.05, 0)));
  fov(38); shot(K(t, 'L11b'), V(-0.2, 1.42, 1.3), V(-0.2, 1.41, 1.2), V(-0.25, 1.3, -0.3)); paint(S, cam, 1, SEPIA); memoryFrame(t); SC.table.visible = true; }

// ===================================================================================== line 12: Dad with the open lunchbox, the narrator and her brother look up at him; Dad close, a tear and a smile
function L12a(t) { dadReads(t, { face: fx('teary', { look: [0.3, -0.4], head: [0.1, -0.2, 0] }) }); put(kid, -0.45, 0.1, -0.4, fx('sad', { look: [-0.6, 0.45], head: [-0.25, 0.2, 0] })); put(bro, -1.75, 0.15, 0.45, fx('sad', { look: [0.6, 0.35], head: [0.25, 0.15, 0] })); HELMET.visible = true;
  fov(40); shot(K(t, 'L12a'), V(-1.1, 1.45, 3.05), V(-1.1, 1.43, 2.9), V(-1.1, 1.25, 0.15)); paint(S, cam); }
function L12b(t) { dadReads(t, { face: fx('teary', { smile: 0.55, look: [0.05, 0.0], head: [0.05, 0.0, 0] }) });
  fov(36); shot(K(t, 'L12b'), V(-0.92, 1.68, 1.6), V(-0.93, 1.68, 1.5), V(-1.08, 1.6, 0.25)); paint(S, cam); }
// ===================================================================================== line 13: Mr. Crumb lowers his fork; alone on his bench with an empty napkin
function L13a(t) { const u = U(t, 'L13a'), k = ease(seg(u, 0.0, 0.9)); gateTable(t, 0, fx('sad', { look: [-0.3, -0.2], head: [-0.1, -0.08 - 0.1 * k, 0], lid: 0.3 * k }));
  forkIn(crumb, 'R', face(crumb, -0.32 - 0.35 * k).add(V(-0.2, 0.0, 0.28 + 0.05 * k)), vlerp(V(-0.05, 1, 0.2), V(0.25, -0.7, 0.55), k));
  fov(40); shot(K(t, 'L13a'), V(0.02, 1.66, 0.05), V(0.03, 1.65, -0.08), V(0.05, 1.62, -2.05)); paint(S, cam); }
function L13b(t) { sc([2.7, 0.8, -3.9]); SC.table.visible = false; put(crumb, 2.7, -3.95, -0.35, Object.assign(fx('glum', { look: [-0.2, -0.4], head: [0, -0.2, 0], armL: { f: 0.6, o: 0.15, e: 0.9 }, armR: { f: 0.6, o: 0.15, e: 0.9 } }), { legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }), 0.45 - crumb.legLen + crumb.h * 0.045);
  fov(46); shot(K(t, 'L13b'), V(2.15, 1.35, -1.45), V(2.16, 1.34, -1.55), V(2.62, 1.18, -3.9)); paint(S, cam); SC.table.visible = true; }

// ===================================================================================== line 14: the kitchen at night under the lamp: we pack two lunches; the sister writes the note in crayon
function L14a(t) { const u = U(t, 'L14a'); ktNight({ lamp: 16, fi: 8, shade: false }); HELMET.visible = true;
  putK(bro, 0.55, -0.62, -0.25, fx('grin', { look: [-0.4, -0.55], head: [-0.15, -0.2, 0] })); putK(kid, -0.05, -0.68, 0.0, fx('beam', { look: [0, -0.5], head: [0, -0.2, 0] })); putK(mom, -0.75, -0.62, 0.3, fx('soft', { smile: 0.8, look: [0.4, -0.4], head: [0.15, -0.15, 0] }));
  into(KS, BOX); BOX.s(1.5).at(V(-0.3, TABLE_Y, -0.15), 0.1).open(1).rim(0.5).fill('kids').stached(1); into(KS, BOX2); BOX2.s(1.5).at(V(0.35, TABLE_Y, -0.15), -0.1).open(1).rim(0).fill('kids');
  const sq = pulse(u, 0.3, 0.5); upd(bro); bro.reach('R', V(0.38, TABLE_Y + 0.25 - 0.1 * sq, -0.12)); bro.reach('L', V(0.3, TABLE_Y + 0.25 - 0.1 * sq, -0.1)); upd(kid); kid.reach('R', V(-0.22, TABLE_Y + 0.25, -0.12));
  fov(46); shot(K(t, 'L14a'), V(0.0, 1.45, 2.55), V(0.0, 1.44, 2.4), V(-0.05, 1.12, -0.55)); paint(KS, cam); }
function L14b(t) { const u = U(t, 'L14b'), k = seg(u, 0.1, 1.0); ktNight({ lamp: 16, fi: 7 }); putK(sis, 0.05, -0.5, 0.0, fx('grin', { lean: 0.15, head: [0, -0.25, 0], look: [0, -0.6], tongue: 0.8, tongueSide: 0.6 }), 0.3);
  const np = V(0.05, TABLE_Y + 0.004, -0.02); noteAt(KS, KIDNOTE, np, 0, 1.6, -PI / 2); KIDNOTE.open(1); const cp = np.clone().add(V(-0.08 + 0.16 * k, 0.07, 0.02 * Math.sin(u * 14))); upd(sis); sis.reach('R', cp.clone().add(V(0, 0.06, -0.02)));
  into(KS, CRAYON); CRAYON.position.copy(cp); CRAYON.rotation.set(-0.5, 0, 0.3);
  fov(38); shot(K(t, 'L14b'), V(0.05, 1.5, 0.95), V(0.05, 1.48, 0.85), V(0.05, 0.98, -0.35)); paint(KS, cam); }

// ===================================================================================== line 15 (THE SHARE MOMENT): the next morning at the gate, Dad opens the lunch we packed: the crayon note; Dad beams, the sister hugs his leg
function L15a(t) { dadReads(t, { face: fx('wide', { smile: 0.6, look: [0.3, -0.45], head: [0.08, -0.2, 0] }), fill: 'kids', note: KIDNOTE });
  put(sis, -0.55, 0.45, -0.3, fx('beam', { look: [-0.5, 0.6], head: [-0.2, 0.3, 0] }));
  fov(38); shot(K(t, 'L15a'), V(-0.85, 1.55, 2.0), V(-0.85, 1.53, 1.88), V(-0.98, 1.38, 0.25)); paint(S, cam); }
function L15b(t) { dadOut(t, fx('laugh', { look: [0, 0.05], head: [0, 0.05, 0] })); const np = face(dad, -0.05).add(V(0.36, 0.08, 0.3)); noteAt(S, KIDNOTE, np, 0.25, 2.0, -0.1); KIDNOTE.open(1); dad.reach('L', np.clone().add(V(0.19, -0.07, 0)));
  put(sis, -0.7, 0.62, 0.2, fx('laugh', { look: [-0.3, 0.6], head: [-0.15, 0.3, 0], armL: { f: 1.0, o: 0.1, e: 0.8 }, armR: { f: 1.0, o: 0.1, e: 0.8 } })); upd(sis, dad); sis.reach('R', V(-0.95, 0.72, 0.4)); sis.reach('L', V(-1.1, 0.7, 0.45));
  put(kid, -1.75, 0.35, 0.35, fx('beam', { look: [0.5, 0.2] })); put(bro, -0.35, -0.25, -0.3, fx('grin', { look: [-0.5, 0.1] })); HELMET.visible = true; dad.reach('R', V(-0.85, 1.05, 0.6));
  fov(42); shot(K(t, 'L15b'), V(-1.0, 1.42, 3.0), V(-1.0, 1.4, 2.85), V(-1.0, 1.2, 0.2)); paint(S, cam); }
// ===================================================================================== line 16: Mr. Crumb and Dad side by side, each holding up a crayon note; THE LAST PICTURE = frame 0 (the brother calls dibs)
function L16a(t) { sc([-0.8, 0.9, 0.1]); put(dad, -1.3, 0.2, 0.25, fx('laugh', { look: [0.5, 0.05] })); put(crumb, -0.35, 0.05, -0.25, fx('beam', { joy: 0.6, look: [-0.5, 0.05], head: [-0.15, 0.05, 0] }));
  for (const [f, N, dx] of [[dad, KIDNOTE, 0.32], [crumb, KIDNOTE2, -0.34]]) { const np = face(f, -0.05).add(V(dx, 0.04, 0.32)); noteAt(S, N, np, 0, 1.9, -0.1); N.open(1); f.reach(dx < 0 ? 'R' : 'L', np.clone().add(V(dx < 0 ? -0.15 : 0.15, -0.06, 0))); }
  holdBox(crumb, BOX2, V(-0.2, 0.95, 0.35), 0, 1.2, { R: false }); BOX2.open(0).rim(0).fill('kids');
  fov(46); shot(K(t, 'L16a'), V(-0.85, 1.6, 3.75), V(-0.85, 1.58, 3.6), V(-0.85, 1.48, 0.1)); paint(S, cam); }
function L16b(t) { const u = U(t, 'L16b'), dur = DUR - C.L16b, g = ease(seg(u, 0.2, 0.8)) * (1 - ease(seg(u, dur - 0.5, dur - 0.05)));
  frame0(t, { t0: DUR, bface: u < dur - 0.4 ? fx('grin', { joy: 0.4, look: [-0.45, -0.4], head: [-0.1, -0.1, 0.04] }) : undefined, grab: g, stache: 0 }); fov(40); shot(0.15 * (1 - K(t, 'L16b')), CAM0.clone().add(V(0, 0, 0.1)), CAM0, LOOK0); paint(KS, cam); }

export const SHOTS = { L01a, L01b, L02a, L02b, L03a, L03b, L04a, L04b, L05a, L05b, L06a, L06b, L07a, L07b, L08a, L08b, L09a, L09b, L10a, L10b, L10c, L11a, L11b, L12a, L12b, L13a, L13b, L14a, L14b, L15a, L15b, L16a, L16b };
