// The Tin Can That Whispered: shots of lines 28 to 35 (the house kept the can; Crayon's goodnights every night, unanswered; THE HOLD; Mr. Pocket's net;
// "It's mine. She made it for me."; the answer; the net comes down; Mabel knew first; the share moment; the string one arm long; the last picture = frame 0).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, grp, glow, paint, aim, P, PI, C, EV, T, E, lin, K, U, cam, fov, shot, pulse, after, into, hide, look, SEPIA, memoryFrame,
  kid, kidN, bro, sis, mom, momN, dad, dadN, pocket, mabel, CAN1, CAN2, STR, STR2, NET, FLASH, HELMET, glasses, canIn, fill, fill2,
  sitOn, inBed, walkLegs, face, orbit, fx, FX, inHand, KB, kb, NIGHTL, KS, HL, hl } from './stage.js';
import { pocketAt, frame0, CAM0, LOOK0 } from './shots1.js';
import { crayonRoom } from './shots2.js';
// ===================================================================================== line 28: the house kept it; every night since, she said goodnight into her end; nobody answered; THE HOLD
function L28a(t) { look.vig = 1; KS.stir(t, 0.3); KS.dust.userData.drift(t); KS.scene.add(CAN1.g); CAN1.at(V(-0.15, 1.225, 0.0), V(0, 1, 0), 0.4).s(1.3).dusty(0.4).rim(0.9);
  fov(36); shot(K(t, 'L28a'), V(-0.05, 1.45, 1.4), V(-0.08, 1.43, 1.2), V(-0.15, 1.32, 0)); paint(KS.scene, cam); }
function L28b(t) { const u = U(t, 'L28b'); crayonRoom(t, { face: fx('whisper', { gape: 0.15 + 0.12 * Math.abs(Math.sin(u * 10)), lid: 0.3, look: [0, -0.2] }), canOff: V(0.0, -0.1, 0.2), door: 0.0, hall: 0 }); fov(40); orbit(sis, 1.35, -0.35, 0.05, { ly: -0.12 }); paint(KB.scene, cam); }
function L28c(t) { const u = U(t, 'L28c'); crayonRoom(t, { face: fx('listen', { lid: 0.35, look: [0.3, 0.1], head: [0.25, 0.0, 0.2] }), canOff: V(0.16, -0.02, 0.06), door: 0.0, hall: 0 }); CAN2.at(face(sis).add(V(0.2, -0.04, 0.02)), V(1, 0.3, 0.3), 0);
  fov(40); orbit(sis, 1.2, 0.4, 0.1, { ly: -0.08 }); paint(KB.scene, cam); }
function L28d(t) { crayonRoom(t, { face: fx('sad', { lid: 0.3, look: [0, 0.15] }), canOff: V(0.1, -0.34, 0.12), door: 0.0, hall: 0 }); fov(34); orbit(sis, 0.95, 0.05, 0.0, { ly: -0.04 }); paint(KB.scene, cam); }
// the two sisters at Crayon's bed: the narrator kneels beside it with her can, Crayon sits up with hers
export function sisters(t, o = {}) { const G = crayonRoom(t, { face: o.sface ?? fx('wide', { look: [-0.5, 0.0], head: [-0.35, 0.05, 0] }), canOff: o.canOff ?? V(0.02, -0.2, 0.16), door: o.door ?? 0.9, hall: o.hall ?? 170, rim: o.rim2 ?? 0.3 });
  into(KB, kidN); kidN.legs(true); kidN.at(0.05, -0.32, -1.2, 0.55).pose(Object.assign({ legL: { f: 1.5, k: 2.2 }, legR: { f: 1.5, k: 2.2 }, armL: { f: 0.3, o: 0.2, e: 0.4 } }, o.kface ?? fx('sob', { tear: 1, look: [0.6, 0.05], head: [0.4, 0.05, 0] })));
  const g2 = o.kcan ?? face(kidN).add(V(0.16, -0.22, 0.12)); kidN.reach('R', g2.clone().add(V(0.02, -0.06, 0))); KB.scene.add(CAN1.g); CAN1.at(g2.clone().add(V(0, -0.08, 0)), o.kdir ?? V(0.2, 1, 0.6), 0.5).s(1.2).dusty(0.5).rim(o.rim1 ?? 0.6);
  const a = CAN1.knot(), b = CAN2.knot(); into(KB, STR); STR.sag(a, b, 0.25, 0.47, 0.0065, 0.7); return G; }
function L28e(t) { sisters(t, { sface: fx('soft', { look: [-0.6, 0.05], head: [-0.4, 0.05, 0], lid: 0.25 }) }); fov(46); shot(K(t, 'L28e'), V(0.42, 1.08, 0.45), V(0.42, 1.07, 0.38), V(0.4, 0.9, -1.4)); paint(KB.scene, cam); }
// ===================================================================================== line 29: Mr. Pocket fills the doorway behind her and raises his net over her can
function pocketDoor(t, p = {}, o = {}) { pocketAt(t, KB, -2.55, 1.8, PI / 2 + 0.35, Object.assign({ armR: { f: 1.2 + (o.raise ?? 0) * 1.2, o: 0.3, e: 0.6 }, armL: { f: 1.0, o: 0.1, e: 0.6 } }, p), { dir: o.dir ?? V(0.6, 1, -0.2) });
  inHand(pocket, 'L', FLASH, V(1, -0.25, -0.4)); FLASH.on(o.flash ?? 0.7, 40); }
function L29a(t) { const u = U(t, 'L29a'); sisters(t, { sface: fx('scared', { look: [-0.8, 0.2], head: [-0.4, 0.1, 0] }), kface: fx('scared', { look: [-0.6, 0.0], head: [-0.6, 0.05, 0] }) }); pocketDoor(t, fx('smug'));
  fov(46); shot(K(t, 'L29a'), V(1.25, 1.2, -1.15), V(1.2, 1.2, -1.05), V(-1.4, 1.1, 0.9)); paint(KB.scene, cam); }
function L29b(t) { const u = U(t, 'L29b'), k = ease(seg(u, 0.05, 0.7)); sisters(t); pocketDoor(t, fx('smug', { smile: 0.8, look: [0.4, -0.4], head: [0.1, -0.2, 0] }), { raise: k, dir: vlerp(V(0.6, 1, -0.2), V(1, 0.6, -0.5), k) });
  fov(40); orbit(pocket, 1.55, 0.0, -0.25, { ly: -0.1 }); paint(KB.scene, cam); }
function L29c(t) { const u = U(t, 'L29c'), k = ease(seg(u, 0.0, 0.9)); sisters(t, { kface: fx('scared', { look: [-0.3, 0.6], head: [-0.2, 0.2, 0] }) }); const c = CAN1.g.position.clone();
  const d = V(1.0, -0.35, -0.45).normalize(), hc = c.clone().add(V(0, 0.1 + 0.45 * (1 - k), 0)); KB.scene.add(NET.g); NET.g.position.copy(hc.clone().sub(d.clone().multiplyScalar(1.45))); NET.g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  fov(40); shot(K(t, 'L29c'), V(c.x + 0.55, c.y + 0.35, c.z + 0.85), V(c.x + 0.5, c.y + 0.32, c.z + 0.78), V(c.x - 0.1, c.y + 0.12, c.z)); paint(KB.scene, cam); }
// ===================================================================================== line 30: she puts the can to her ear: "It's mine. She made it for me."
function L30a(t) { const u = U(t, 'L30a'), k = ease(seg(u, 0, 0.5)); const ear = V(0, 0, 0); sisters(t, { kface: fx('listen', { look: [0.3, 0], head: [0.3, 0.05, 0.15] }), kcan: null }); const e = face(kidN).add(V(0.2, 0.0, 0.0));
  const g2 = vlerp(face(kidN).add(V(0.16, -0.22, 0.12)), e, k); kidN.reach('R', g2.clone().add(V(0.02, -0.06, 0))); CAN1.at(g2.clone().add(V(0, -0.08, 0)), vlerp(V(0.2, 1, 0.6), V(-1, 0.2, 0), k).normalize(), 0.5);
  STR.sag(CAN1.knot(), CAN2.knot(), 0.2, 0.47, 0.0065, 0.7); fov(36); orbit(kidN, 1.0, -0.25, 0.0, { ly: -0.06 }); paint(KB.scene, cam); }
function L30b(t) { sisters(t, { kface: fx('firm', { look: [-0.5, 0.05], head: [-0.5, 0.05, 0.1] }), kcan: null }); const e = face(kidN).add(V(0.2, 0.0, 0.0)); kidN.reach('R', e.clone().add(V(0.02, -0.06, 0))); CAN1.at(e.clone().add(V(0, -0.02, 0)), V(-1, 0.2, 0), 0.5).rim(0.9);
  STR.sag(CAN1.knot(), CAN2.knot(), 0.2, 0.47, 0.0065, 0.7); fov(38); shot(K(t, 'L30b'), V(-0.75, 1.05, -0.25), V(-0.7, 1.04, -0.32), V(0.05, 0.85, -1.2)); paint(KB.scene, cam); }
// ===================================================================================== line 31: she answers at last, Crayon hears it in her can
function L31a(t) { const u = U(t, 'L31a'), k = after(t, C.L31a + 0.6, 0.4); sisters(t, { kface: fx('whisper', { gape: 0.15 + 0.12 * Math.abs(Math.sin(u * 10)), look: [0.4, 0], head: [0.4, 0.05, 0], tear: 1 }), kcan: face(kidN).add(V(0.06, -0.12, 0.2)), kdir: V(-0.1, 0.4, -1),
  sface: fx(k > 0.5 ? 'beam' : 'listen', { look: [-0.5, 0.0], head: [-0.3, 0.05, 0.15] }), canOff: V(-0.18, -0.02, 0.06), rim2: 0.6 }); CAN2.at(face(sis).add(V(-0.2, -0.04, 0.02)), V(-1, 0.3, 0.3), 0).shake(t, 0.5);
  fov(40); shot(K(t, 'L31a'), V(0.5, 1.02, -0.2), V(0.48, 1.01, -0.28), V(0.42, 0.92, -1.4)); paint(KB.scene, cam); }
// ===================================================================================== line 32: Mr. Pocket lowers his net; nothing here was lost anymore (the gold rims fade, the family in the doorway)
function L32a(t) { const u = U(t, 'L32a'), k = ease(seg(u, 0.1, 0.9)); sisters(t, { sface: fx('beam', { look: [-0.6, 0.1] }) }); pocketDoor(t, fx('soft', { look: [0.3, -0.3], head: [0.1, -0.2, 0] }), { raise: 1 - k, dir: vlerp(V(1, 0.6, -0.5), V(0.1, -1, 0.1), k), flash: 0.3 });
  fov(40); orbit(pocket, 1.55, 0.0, -0.25, { ly: -0.15 }); paint(KB.scene, cam); }
function L32b(t) { const u = U(t, 'L32b'), k = ease(seg(u, 0, 1.2)); sisters(t, { sface: fx('beam', { look: [-0.5, 0.0] }), kface: fx('beam', { look: [0.5, 0.0], head: [0.4, 0, 0], tear: 1 }), rim1: 0.9 * (1 - k), rim2: 0.6 * (1 - k) });
  pocketDoor(t, fx('soft', { look: [0.3, -0.2] }), { raise: 0, dir: V(0.1, -1, 0.1), flash: 0 }); for (const [f, z, x] of [[momN, 1.35, -2.45], [dadN, 2.05, -2.6]]) { into(KB, f); f.at(x, 0, z, PI / 2 + 0.45).pose(fx('soft', { look: [0.4, -0.2], armL: { f: 0.2, o: 0.1, e: 0.3 }, armR: { f: 0.2, o: 0.1, e: 0.3 } })); }
  fov(48); shot(K(t, 'L32b'), V(1.35, 1.45, -1.35), V(1.3, 1.45, -1.25), V(-1.1, 1.0, 0.8)); paint(KB.scene, cam); }
// ===================================================================================== line 33: Crayon never slept through anything (her sleepy smile, a yawn); Mabel knew first, at the door
function L33a(t) { sisters(t, { canOff: V(0.1, -0.34, 0.12), sface: fx('soft', { lid: 0.45, look: [-0.4, 0.1], head: [-0.3, 0.05, 0.2] }), kface: fx('soft', { look: [0.5, 0.0], head: [0.4, 0, 0] }) }); fov(34); orbit(sis, 1.0, -0.15, 0.0, { ly: -0.05 }); paint(KB.scene, cam); }
function L33b(t) { const u = U(t, 'L33b'); sisters(t, { sface: fx('sleep', { lid: 0.8, gape: 0.6 * Math.sin(clamp(u / 0.9) * PI), round: 1, head: [-0.2, 0.25, 0.25] }), kface: fx('beam', { look: [0.5, 0.0], head: [0.4, 0, 0] }) }); fov(38); orbit(sis, 1.2, -0.25, 0.05, { ly: -0.1 }); paint(KB.scene, cam); }
function L33c(t) { const u = U(t, 'L33c'); kb(t, { warm: 0.08, room: 'sis', lamp: 0, door: 0.9, hall: 170, moon: 70 }); into(KB, mabel); mabel.at(-1.85, 0, 1.55, PI / 2 + 0.6).pose({ sit: 1, head: [0.25, 0.3], earUp: 0.8, wide: 0.4, tail: 0.6, wag: 0.8 * Math.sin(u * 11), tongue: 0.6 });
  fov(42); shot(K(t, 'L33c'), V(-0.85, 0.85, 0.35), V(-0.9, 0.84, 0.45), V(-1.85, 0.5, 1.55)); paint(KB.scene, cam); }
// ===================================================================================== line 34 (the share moment): the two sisters with their cans, the little one lights up; the narrator says it back
function L34a(t) { const u = U(t, 'L34a'), k = after(t, C.L34a + 0.3, 0.5); sisters(t, { sface: fx('beam', { joy: k, look: [-0.5, 0.05], head: [-0.3, 0.05, 0.1] }), kface: fx('soft', { look: [0.5, 0.0], head: [0.4, 0, 0], smile: 0.7 }), kcan: face(kidN).add(V(0.12, -0.2, 0.16)), canOff: V(-0.02, -0.2, 0.18), rim1: 0.2, rim2: 0.2 });
  fov(46); shot(K(t, 'L34a'), V(0.42, 1.08, 0.4), V(0.42, 1.07, 0.3), V(0.4, 0.9, -1.4)); paint(KB.scene, cam); }
function L34b(t) { const u = U(t, 'L34b'); sisters(t, { kface: fx('whisper', { gape: 0.15 + 0.12 * Math.abs(Math.sin(u * 10)), smile: 0.4, look: [0.4, 0], head: [0.35, 0.05, 0] }), kcan: face(kidN).add(V(0.06, -0.12, 0.2)), kdir: V(-0.1, 0.4, -1), sface: fx('beam', { look: [-0.5, 0] }), rim1: 0.2, rim2: 0.2 });
  fov(38); orbit(kidN, 1.1, 0.55, -0.05, { ly: -0.1 }); paint(KB.scene, cam); }
// ===================================================================================== line 35: the narrator's bed in the warm lamp light: the string one arm long; Crayon asleep; THE LAST PICTURE: frame 0's framing (the loop)
function lastBed(t, o = {}) { frame0(t, { sis: true, sface: fx('sleep', { head: [-0.25, -0.3, -0.35], gape: 0.2 }), shake: o.shake ?? 0, rim: o.rim ?? 0.3, bro: o.bro ?? false, kface: o.kface ?? fx('soft', { look: [0.2, 0.0], smile: 0.6 }), bface: fx('soft', { look: [-0.4, 0.0] }) });
  sis.root.position.x = 0.22; sis.root.position.z = -1.45; const hp = sis.handPos('L'); KB.scene.add(CAN2.g); CAN2.at(hp.clone().add(V(0, -0.04, 0.02)), V(0.2, 1, 0.3), 0.2).s(1.2).dusty(0).rim(0.2);
  STR.sag(CAN1.knot(), CAN2.knot(), 0.15, 0.47, 0.0055, 0.5); }
function L35a(t) { lastBed(t); fov(40); shot(K(t, 'L35a'), V(0.7, 1.75, -0.2), V(0.7, 1.72, -0.3), V(0.6, 0.85, -1.4)); paint(KB.scene, cam); }
function L35b(t) { lastBed(t, { kface: fx('soft', { look: [-0.6, -0.3], head: [-0.35, -0.2, 0], smile: 0.8 }) }); fov(38); orbit(sis, 1.05, 0.25, 0.05, { ly: -0.12 }); paint(KB.scene, cam); }
function L35c(t) { const u = U(t, 'L35c'), k = ease(seg(u, 0, 1.2)); lastBed(t, { bro: true, shake: after(t, END_SHAKE, 0.3), rim: 0.8, kface: fx('listen') }); fov(48); shot(k, CAM0.clone().add(V(0, 0.03, -0.1)), CAM0.clone().add(V(0, 0, 0.12)), LOOK0); paint(KB.scene, cam); }
const END_SHAKE = C.L35c + 1.25;
export const S3 = { L28a, L28b, L28c, L28d, L28e, L29a, L29b, L29c, L30a, L30b, L31a, L32a, L32b, L33a, L33b, L33c, L34a, L34b, L35a, L35b, L35c };
