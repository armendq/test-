// YOU RUN THIS TOWN, Day 1: LAW 1, "Everyone must carry a stick.", by Mabel (the dog). Fiction: an invented town. window.frame(t) paints one frame onto #out.
// Every shot is keyed to the word times of the voice through cuts.json (written by cuts.py from words.json). The town, the law pole, the citizens and
// the sticks come from ../kit/town.js; the pole reads ../laws.json. This file holds the stage of Day 1 and its 27 shots. The last frame equals frame 0.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, grp, canvasTex, camera, aim, project, PI, SANS, T as PAL,
  citizens, walk, give, drop, blink, stick, baguette, lollipop, stickHeap, signBoard, signTex, buildTown, paintTown, setCaps, finishTown } from '../kit/town.js';
await Promise.all([document.fonts.load('800 100px "Inter"'), document.fonts.load('italic 700 56px "Inter"'), document.fonts.load('700 40px "Inter"')]); await document.fonts.ready;
const LAWS = (await (await fetch('../laws.json')).json()).laws, CU = await (await fetch('./cuts.json')).json(), WD = await (await fetch('./words.json')).json();
setCaps(await (await fetch('./captions.json')).json());
const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
const K = (t, n) => seg(t, C[n], NEXT[n]), U = (t, n) => t - C[n];
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const decay = (t, at, f = 30, r = 9) => (t > at ? Math.sin((t - at) * f) * Math.exp(-(t - at) * r) : 0);
const TW = buildTown(LAWS), S = TW.scene, Z = citizens();
function burst(p3, t, at, size = 90, d = 0.2) { const a = (t - at) / d; if (a <= 0 || a >= 1) return; const p = project(p3, cam); ctx.save(); ctx.translate(p[0], p[1]); ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; ctx.lineWidth = 14 * (1 - a) + 3; ctx.shadowColor = 'rgba(36,30,58,0.6)'; ctx.shadowBlur = 6;
  for (let i = 0; i < 7; i++) { const an = i * PI * 2 / 7 + 0.3, r0 = size * (0.35 + 0.5 * a), r1 = size * (0.75 + 0.7 * a); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.stroke(); } ctx.restore(); }
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw; aim(cam, V(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const rel = (f, x, y, z) => { f.root.updateMatrixWorld(true); return f.root.localToWorld(V(x, y, z)); };
const put = (k, x, z, ry = 0, pose = {}) => { const f = Z[k]; S.add(f.root); f.at(x, 0, z, ry).pose(pose); return f; };
const lay = (obj, pos, dir) => { S.add(obj); obj.position.copy(pos); obj.rotation.set(0, 0, 0); obj.lookAt(pos.clone().add(dir)); obj.visible = true; return obj; };
const stand = (obj, pos, ry = 0, tilt = 0) => { S.add(obj); obj.position.copy(pos); obj.rotation.order = 'YXZ'; obj.rotation.set(-PI / 2, ry, tilt); obj.visible = true; return obj; };

// ===================================================================================== props of Day 1
const ST = { dad: stick(2.7, { crown: true, twigs: 3, th: 0.075, leaf: true, grip: 0.3 }), mom: stick(1.25, { twigs: 2, leaf: true, seed: 3, th: 0.05 }), brother: stick(0.24, { twigs: 1, th: 0.022, leaf: true, seed: 2 }), kid: stick(1.0, { seed: 5, th: 0.05, leaf: true }), sister: stick(0.7, { twigs: 2, seed: 6, th: 0.04, leaf: true }),
  gus: stick(1.45, { twigs: 3, th: 0.055, seed: 8, leaf: true }), pell: baguette(0.7), dill: stick(0.9, { twigs: 0, th: 0.045 }), n1: stick(1.2, { seed: 11, th: 0.05, leaf: true }), n2: stick(1.0, { leaf: true, twigs: 2, seed: 12, th: 0.045 }), n3: stick(1.5, { twigs: 2, leaf: true, seed: 13, th: 0.055 }) };
const mst = stick(0.62, { twigs: 0, grip: 0.5, th: 0.034 });                          // the mayor's own stick, carried crosswise in her mouth
const LC = [0xFF5FA2, 0x59A8F0, 0xF7C948, 0x7ADFA7, 0xB78CF0, 0xFF9F5A, 0xE8483A, 0x2FB8AC], LP = {}; ['dad', 'mom', 'brother', 'kid', 'sister', 'gus', 'pell', 'dill'].forEach((k, i) => (LP[k] = lollipop(LC[i], k === 'sister' ? 1.25 : 1)));
const beardPop = lollipop(0x59A8F0, 0.8), dillPop = lollipop(0xFF5FA2, 1.25);
const paper = (w, h, draw, pw = 512) => { const tx = canvasTex(pw, Math.round(pw * h / w), draw); return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide }), { cast: false }); };
const TICKETS = [0, 1, 2, 3, 4, 5, 6].map(() => paper(0.3, 0.18, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E04A3A'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#E04A3A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 96px "${SANS}"`; g.fillText('FINE', w / 2, h * 0.36); g.fillStyle = PAL.ink; g.font = `800 70px "${SANS}"`; g.fillText('1 STICK', w / 2, h * 0.72); }));
const coin = (() => { const g = grp(); cyl(0.07, 0.07, 0.014, soft(0xF7C948, { roughness: 0.3, metalness: 0.5, emissive: 0x6A4A00, emissiveIntensity: 0.5 }), { r: [PI / 2, 0, 0], to: g }, 24); cyl(0.05, 0.05, 0.018, soft(0xFFE27A, { roughness: 0.3, metalness: 0.5, emissive: 0x6A4A00, emissiveIntensity: 0.5 }), { r: [PI / 2, 0, 0], to: g }, 24); return g; })();
// the clerk's form, before and after the stamp
function formTex(item, q, yes, stampText, stampCol) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5A6FA8'; g.fillRect(0, 0, w, 96); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 58px "${SANS}"`; g.fillText('TOWN FORM', w / 2, 52);
  g.fillStyle = PAL.ink; g.textAlign = 'left'; g.font = `700 40px "${SANS}"`; g.fillText('ITEM:', 40, 150); g.font = `800 62px "${SANS}"`; g.fillText(item, 40, 212); g.fillRect(40, 252, w - 80, 5); g.font = `700 44px "${SANS}"`; g.fillText(q, 40, 310);
  [['YES', yes], ['NO', !yes]].forEach(([l, on], i) => { const y = 392, x = 46 + i * 232; g.lineWidth = 7; g.strokeStyle = PAL.ink; g.strokeRect(x, y - 30, 60, 60); g.font = `800 54px "${SANS}"`; g.fillText(l, x + 78, y + 2); if (on) { g.strokeStyle = '#E04A3A'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + 6, y - 2); g.lineTo(x + 26, y + 22); g.lineTo(x + 66, y - 34); g.stroke(); } });
  if (stampText) { g.save(); g.translate(w / 2, 628); g.rotate(-0.1); g.strokeStyle = stampCol; g.fillStyle = stampCol; g.lineWidth = 10; g.font = `800 ${stampText.length > 6 ? 68 : 88}px "${SANS}"`; g.textAlign = 'center'; const tw = g.measureText(stampText).width; g.strokeRect(-tw / 2 - 24, -56, tw + 48, 112); g.fillText(stampText, 0, 4); g.restore(); } }); }
const FT = { bread0: formTex('BAGUETTE', 'IS IT A STICK?', false), bread1: formTex('BAGUETTE', 'IS IT A STICK?', false, 'BREAD', '#E04A3A'), ok0: formTex('LOLLIPOP', 'HAS A STICK?', true), ok1: formTex('LOLLIPOP', 'HAS A STICK?', true, 'APPROVED', '#2F9A4A') };
const form = (() => { const g = grp(); rbox(0.4, 0.56, 0.02, soft(0x8A5A32), { to: g, rad: 0.01 }); rbox(0.14, 0.04, 0.03, soft(0x9AA2AE, { metalness: 0.6, roughness: 0.4 }), { p: [0, 0.27, 0.012], to: g, rad: 0.008, cast: false });
  const m = new THREE.MeshStandardMaterial({ map: FT.bread0, roughness: 0.9 }); mesh(new THREE.PlaneGeometry(0.36, 0.506), m, { p: [0, -0.01, 0.012], to: g, cast: false }); return { g, set: (tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } } }; })();
const clip = (() => { const g = grp(); rbox(0.26, 0.36, 0.015, soft(0x8A5A32), { to: g, rad: 0.008 }); rbox(0.23, 0.32, 0.004, soft(0xFFFDF4), { p: [0, -0.005, 0.01], to: g, rad: 0.002, cast: false }); for (let i = 0; i < 5; i++) box(0.17, 0.008, 0.002, soft(0x8A93B8), { p: [0, 0.09 - i * 0.045, 0.014], to: g, cast: false }); return g; })();
const stamp = (() => { const g = grp(); cyl(0.022, 0.03, 0.09, soft(0x6B4A33), { p: [0, 0, 0.1], r: [PI / 2, 0, 0], to: g }, 12); rbox(0.13, 0.07, 0.04, soft(0x3A2A20), { p: [0, 0, 0.035], to: g, rad: 0.008 });
  rbox(0.1, 0.1, 0.1, soft(0xE6BC9C), { p: [0, 0, 0.15], to: g, rad: 0.025 }); rbox(0.115, 0.115, 0.5, soft(0x5A6FA8), { p: [0, 0, 0.45], to: g, rad: 0.02 }); rbox(0.125, 0.125, 0.04, soft(0x48598A), { p: [0, 0, 0.215], to: g, rad: 0.015 }); return g; })();
const heap = stickHeap(90, 1.6, 1.7); heap.position.set(3.0, 0.05, -8.2);
const desk = (() => { const g = grp({ p: [3.0, 0.05, -8.4] }); rbox(1.5, 0.62, 0.7, soft(PAL.wood), { p: [0, 0.31, 0], to: g, rad: 0.04 }); rbox(1.6, 0.06, 0.8, soft(PAL.woodD), { p: [0, 0.65, 0], to: g, rad: 0.02 });
  const tx = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#F7C948'; q.fillRect(0, 0, w, h); q.fillStyle = PAL.ink; q.font = `800 88px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('MAYOR', w / 2, h / 2 + 4); }); const b = signBoard(tx, { w: 0.8, h: 0.2 }); b.position.set(0, 0.34, 0.37); g.add(b);
  rbox(0.5, 0.012, 0.36, soft(0xFFFDF4), { p: [0, 0.69, 0.16], to: g, rad: 0.004, cast: false }); return g; })();
// the inside of Dad's front door, seen from his hall (only in the door shots)
const doorWall = (() => { const g = grp({ p: [0, 0.05, 7.6] }), m = soft(0x6A4A72), tr = soft(PAL.white), o = { to: g, cast: false };
  rbox(9.0, 2.4, 0.25, m, { p: [0, 3.4, 0], ...o }); for (const s of [-1, 1]) { rbox(0.2, 2.25, 0.25, m, { p: [s * 0.56, 1.1, 0], ...o }); rbox(3.6, 0.62, 0.25, m, { p: [s * 2.44, 0.31, 0], ...o }); rbox(0.2, 2.25, 0.25, m, { p: [s * 1.5, 1.1, 0], ...o }); rbox(0.84, 0.07, 0.3, tr, { p: [s * 1.03, 0.66, 0.02], ...o }); rbox(2.6, 2.25, 0.25, m, { p: [s * 2.9, 1.1, 0], ...o }); }
  for (const s of [-1, 1]) rbox(0.08, 2.2, 0.31, tr, { p: [s * 0.47, 1.1, 0.02], ...o }); rbox(3.2, 0.1, 0.31, tr, { p: [0, 2.22, 0.02], ...o }); rbox(7, 0.06, 5, soft(0xC79460), { p: [0, 0.0, 2.6], ...o }); rbox(0.8, 0.03, 0.45, soft(0x3F7F6A), { p: [0, 0.05, 0.5], ...o });
  return g; })();
const emptyLaw1 = signTex(null, 1), emptyNext = TW.pole.empty.userData.face.material.map;
const PROPS = [...Object.values(ST), mst, ...Object.values(LP), beardPop, dillPop, ...TICKETS, coin, form.g, clip, stamp, heap, desk, doorWall];

// ===================================================================================== faces and carrying
const CARRY = { armR: { f: 0.28, o: 0.06, e: 1.42 } }, TORCH = { f: 1.15, o: 0.12, e: 1.95 }, UP = { r: [PI / 2, 0, 0] };
const SIT = { sit: 1, neck: 0.38 };
const MOOD = { dad: { brow: 0.5, browIn: 0.5, smile: -0.1 }, mom: { smile: 0.45, brow: 0.3 }, brother: { lid: 0.4, smile: -0.15, brow: -0.2 }, kid: { smile: 0.3, brow: 0.5 }, sister: { smile: 0.75, brow: 0.6 }, gus: { smile: 0.35, lid: 0.3 }, pell: { smile: 0.6, brow: 0.4 },
  dill: { browIn: 0.7, brow: -0.3, smile: -0.2 }, n1: { smile: 0.1 }, n2: { smile: 0.4, brow: 0.3 }, n3: { brow: 0.4, smile: -0.05 } };
const carry = (k, o = {}) => give(Z[k], ST[k], 'R', o);
function mabel(x, z, ry, p = {}, y = 0) { S.add(Z.mabel.root); Z.mabel.at(x, y, z, ry).pose(p); return Z.mabel; }
const mouthStick = (on = true) => { if (on) { Z.mabel.head.add(mst); mst.position.set(0, -0.075, 0.2); mst.rotation.set(0, PI / 2, 0); mst.visible = true; } };
const CH = WD.filter((w) => w.line === 3);
const sing = (t) => Math.max(0, ...CH.map((w, i) => pulse(t, w.t0 - 0.02, i === 3 ? 0.62 : 0.24)));

// ===================================================================================== the wide square: frame 0 and the last frame (tau = t, or t - DUR)
const MARCH = [['brother', 0.3, 4.9], ['dad', -1.25, 3.3], ['mom', 1.3, 3.5], ['sister', -0.72, 5.35], ['kid', 0.62, 2.3], ['gus', -2.0, 1.4], ['pell', 1.9, 1.3], ['dill', -0.7, 1.5], ['n1', -2.5, -1.4], ['n2', 2.6, -1.5], ['n3', 1.0, -2.2]];
function crowd(tau, t, skip = []) { const ph = tau * 2 * PI * 1.8;
  for (const [k, x, z] of MARCH) { if (skip.includes(k)) continue; put(k, x, z + 0.85 * tau, 0, walk(ph, 0.5, Object.assign({ armR: { f: TORCH.f + 0.05 * Math.sin(ph * 2), o: TORCH.o, e: TORCH.e }, look: [0, 0], lid: blink(tau, -0.9 + x * 0.1, 0.8 + x * 0.1) }, MOOD[k]))); carry(k, k === 'dad' ? { r: [PI / 2, 0, 0], p: [0, 0.5, 0] } : UP); }
  mabel(1.05, 4.2 + 0.85 * tau, 0, { walk: ph * 2, tail: 0.7, wag: Math.sin(tau * 15) * 0.5, earUp: 0.5, head: [0, 0.12], lid: 0.2 }); mouthStick(); }
function wide(tau, t) { crowd(tau, t); TW.pole.swing(tau, 1); fov(50); aim(cam, V(0, 2.3, 10.6 - 0.22 * tau), V(0, 2.8, 0)); paintTown(S, cam); }

const FN = {};
FN.S01 = (t) => wide(t, t);
FN.S22 = (t) => wide(t - DUR, t);
// the brother, close: he looks at us and holds up the smallest stick in town
FN.S02 = (t) => { const u = U(t, 'S02'); crowd(t - 0.6, t, ['brother', 'sister', 'kid', 'dad', 'dill', 'mom']); const up = after(t, C.S02 + 0.5, 0.3);
  const f = put('brother', 0.3, 6.5, 0.5, { armL: { f: 0.02, o: 0.08, e: 0.15 }, look: [0, 0], lid: blink(t, C.S02 + 0.62) === 1 ? 1 : 0.4, brow: -0.2 + 1.0 * after(t, C.S02 + 0.85, 0.2), smile: -0.18, head: [0, 0.02, 0.05 * up] });
  const hp = rel(f, -0.2, f.headPos().y - lerp(0.36, 0.2, up), 0.34); stand(ST.brother, hp.clone().add(V(0, 0.03, 0)), 0.5, 0.12 * (1 - up)); f.reach('R', hp);
  fov(38); orbit(f, 1.6 - 0.06 * K(t, 'S02'), 0.04, 0.0, { off: V(-0.075, -0.1, 0) }); paintTown(S, cam); };
// the empty sign: this town lets the comments write its laws
FN.S03 = (t) => { TW.pole.signs[0].visible = false; TW.pole.empty.userData.face.material.map = emptyLaw1; TW.pole.swing(t, 1.5); put('n1', -2.6, -3, 0.4, { look: [0, 0.3] }); put('n3', 2.4, -4, -0.4, {});
  fov(40); shot(ease(K(t, 'S03')), V(0.5, 3.0, 6.5), V(0.3, 3.05, 6.0), V(0, 3.0, 0)); paintTown(S, cam); };
// the mayor: no comments yet, so the dog went first. She drops her stick on the desk: that is the law.
FN.S04 = (t) => { const u = U(t, 'S04'), d = seg(t, EV.drop, EV.drop + 0.22), landed = t > EV.drop + 0.22; S.add(desk);
  const m = mabel(3.0, -8.52, 0, { ...SIT, head: [0.12 * Math.sin(u * 2.2), -0.28 - 0.3 * pulse(t, EV.drop - 0.1, 0.4)], tail: 0.6, wag: Math.sin(u * 16) * 0.7, earUp: 0.5 + 0.5 * after(t, EV.drop), lid: blink(t, C.S04 + 0.5, EV.drop + 0.5) === 1 ? 1 : 0.15, tongue: landed ? 0.9 : 0, jaw: landed ? 0.6 : 0.2, roll: 0.25 * after(t, EV.drop + 0.3) }, 0.73);
  if (t < EV.drop) mouthStick(); else lay(mst, V(3.0, lerp(1.2, 0.79, d * d) + (landed ? 0.05 * Math.abs(decay(t, EV.drop + 0.22, 22, 8)) : 0), -8.2), V(1, 0, 0.22));
  fov(34); shot(ease(K(t, 'S04')), V(3.3, 1.5, -5.25), V(3.12, 1.45, -5.5), V(3.0, 0.9, -8.4)); paintTown(S, cam); };
// LAW 1 goes up: two knocks
FN.S05 = (t) => { const k1 = EV.knock1, k2 = EV.knock2; let dy = 0, tilt = 0; if (t < k1) dy = 2.0 * (1 - seg(t, C.S05, k1) ** 2); else if (t < k2) dy = 0.26 * Math.sin(PI * seg(t, k1, k2)); else tilt = 0.035 * decay(t, k2, 38, 9);
  TW.pole.place(0, dy, tilt + (t < k2 ? 0.03 * decay(t, k1, 38, 9) : 0)).swing(t, 1 + 2.2 * Math.exp(-Math.max(0, t - k1) * 2));
  fov(36); const sh = 0.03 * decay(t, k1, 50, 12) + 0.03 * decay(t, k2, 50, 12); aim(cam, V(0, 4.3 + sh, 6.9), V(0, 4.05 + sh, 0)); paintTown(S, cam); };
// the chorus under the sign: "The dog has spoken."
const ROWS = [['dad', -1.05, 2.9], ['gus', -0.35, 2.9], ['mom', 0.35, 2.9], ['pell', 1.05, 2.9], ['kid', -0.72, 3.8], ['sister', 0, 3.85], ['brother', 0.72, 3.8]];
FN.S06 = (t) => { const s = sing(t), up = after(t, EV.spoken, 0.22); TW.pole.swing(t, 1.6);
  ROWS.forEach(([k, x, z], i) => { put(k, x, z, 0, { armR: { f: TORCH.f + 0.25 * up, o: TORCH.o, e: TORCH.e - 0.2 * up }, look: [0, 0], lid: 0.32, brow: -0.1, smile: -0.05, gape: 0.6 * s, round: 0.3, head: [0, 0.05 * up], drop: 0.0 }); Z[k].root.position.y = 0.07 * pulse(t, EV.spoken, 0.3); carry(k, k === 'dad' ? { r: [PI / 2, 0, 0], p: [0, 0.5, 0] } : UP); });
  fov(46); shot(ease(K(t, 'S06')), V(0, 1.9, 9.7), V(0, 1.95, 9.3), V(0, 2.9, 3.3)); paintTown(S, cam); };
// Dad and his own front door, seen from inside the hall
function dadDoor(t, close) { S.add(doorWall); const b = [EV.bonk1, EV.bonk2, EV.bonk3]; let z = 7.02, hit = 0;
  if (t < b[0]) z = lerp(4.5, 7.02, seg(t, C.S07, b[0])); else for (let i = 0; i < 3; i++) { const a = b[i], n = b[i + 1] ?? a + 0.6; if (t >= a && t < n) { const k = seg(t, a, n); z = 7.02 - 0.42 * Math.sin(PI * Math.min(1, k * (i < 2 ? 1 : 1.6))); hit = Math.max(0, 1 - (t - a) * 5); } }
  const moving = t < b[2] + 0.3, ph = t * 2 * PI * 2.6, sad = close ? 1 : 0;
  const f = put('dad', 0.12, z, 0, Object.assign(moving ? walk(ph, 0.55) : {}, { armR: { f: 0.62, o: 0.1, e: 0.95 }, armL: { f: 0.62, o: 0.1, e: 0.95 }, lean: 0.06 + 0.1 * hit, look: [0, 0], wide: 0.7 * hit, brow: 0.6 + 0.9 * hit + 0.5 * sad, browIn: 0.5 + 0.5 * sad, gape: 0.4 * hit, round: 0.7, smile: -0.25 * sad, lid: close ? blink(t, C.S08 + 0.45) : 0.12, head: [0, close ? -0.05 : 0, 0.06 * decay(t, b[1], 30, 8)] }));
  give(f, ST.dad, 'R', { r: [0, PI / 2, 0] }); doorWall.position.x = 0.012 * decay(t, b[0], 60, 10) + 0.012 * decay(t, b[1], 60, 10) + 0.012 * decay(t, b[2], 60, 10); }
FN.S07 = (t) => { dadDoor(t, false); put('kid', -1.05, 3.2, 0.25, { look: [0.4, 0], brow: 0.8, wide: 0.3, armR: { f: TORCH.f, o: TORCH.o, e: TORCH.e } }); carry('kid', UP); fov(40); const sh = 0.02 * decay(t, EV.bonk1, 50, 10) + 0.02 * decay(t, EV.bonk2, 50, 10); aim(cam, V(0.1 + sh, 1.5, 12.9 - 0.3 * K(t, 'S07')), V(0, 1.3, 7.6)); paintTown(S, cam);
  return () => { for (const b of [EV.bonk1, EV.bonk2]) for (const sx of [-1, 1]) burst(V(sx * 0.56, 1.08, 7.5), t, b, 80); }; };
FN.S08 = (t) => { dadDoor(t, true); TW.light(1); fov(40); aim(cam, V(0.1, 1.62, 10.6 - 0.15 * K(t, 'S08')), V(0.1, 1.42, 7.0)); paintTown(S, cam); };
// Mom waves at Old Gus, the sticks lock, and they shake hands very politely
function tangle(t) { const L = EV.lock, lk = after(t, L - 0.12, 0.12), osc = t > L ? 0.085 * Math.sin((t - L) * 2 * PI * 2.4) : 0, wv = Math.sin((t - C.S09) * 11);
  const X0 = 3.0, polite = after(t, L + 0.2), m = put('mom', X0 - 0.6, 3.2, 0.32, { look: [0.5 * polite, 0], smile: 0.6 - 0.1 * polite, brow: 0.5 + 0.5 * polite, browIn: 0.35 * polite, wide: 0.6 * pulse(t, L, 0.5), gape: 0.35 * pulse(t, L, 0.4), round: 0.6, lid: blink(t, L + 1.1, L + 2.6), head: [0.25, 0, -0.04] });
  const g = put('gus', X0 + 0.6, 3.2, -0.32, { look: [-0.5 * polite, 0], smile: 0.55, brow: 0.4 + 0.6 * polite, wide: 0.6 * pulse(t, L, 0.5), gape: 0.3 * pulse(t, L, 0.4), round: 0.6, lid: blink(t, L + 0.7, L + 2.2), head: [-0.25, 0, 0.04] });
  const hm = vlerp(V(X0 - 0.42 + 0.1 * wv, 2.04, 3.3), V(X0 - 0.33, 1.28 + osc, 3.48), lk), hg = vlerp(V(X0 + 0.42 - 0.1 * Math.sin((t - C.S09) * 11 - 1.2) * after(t, C.S09 + 0.5), lerp(1.2, 2.04, after(t, C.S09 + 0.35, 0.3)), 3.3), V(X0 + 0.33, 1.28 + osc, 3.48), lk);
  m.reach('L', hm); g.reach('R', hg); lay(ST.mom, hm, V(lerp(0.15 + 0.3 * wv, 0.56, lk), 1, 0.04)); lay(ST.gus, hg, V(lerp(-0.2, -0.56, lk), 1, -0.04)); return { m, g }; }
FN.S09 = (t) => { tangle(t); fov(40); shot(ease(K(t, 'S09')), V(3.0, 1.5, 8.2), V(3.0, 1.5, 7.9), V(3.0, 1.6, 3.3)); paintTown(S, cam); return () => burst(V(3.0, 1.86, 3.5), t, EV.lock, 110, 0.25); };
FN.S10a = (t) => { const { m } = tangle(t); fov(36); orbit(m, 1.75 - 0.06 * K(t, 'S10a'), -0.3, 0.03, { off: V(0.12, -0.12, 0) }); paintTown(S, cam); };
FN.S10b = (t) => { const { g } = tangle(t); fov(36); orbit(g, 1.75 - 0.08 * K(t, 'S10b'), 0.3, 0.03, { off: V(-0.12, -0.12, 0) }); paintTown(S, cam); };
// Mrs. Pell, the baker: a baguette is a stick
const PX = -5.87, PZ = -2.03, PR = 0.5;
function bakery(t) { const claim = after(t, C.S11 + 1.45, 0.25), u = t - C.S11;
  const p = put('pell', PX, PZ, PR, { armR: { f: 0.28 + 0.75 * claim, o: 0.06 + 0.25 * claim, e: 1.42 - 0.35 * claim }, armL: { f: 0.1, o: 0.55 * claim, e: 1.3 * claim }, look: [0, 0], smile: 0.65, brow: 0.5 + 0.4 * claim, lid: t > C.S11 + 0.5 && t < C.S11 + 1.3 ? 0.62 : blink(t, C.S11 + 2.3), gape: 0.35 * pulse(t, C.S11 + 1.5, 0.5), head: [0, 0.1 + 0.08 * claim, 0.04 * Math.sin(u * 3)], lean: -0.04 * claim }); carry('pell'); return p; }
FN.S11 = (t) => { const p = bakery(t), k = eout(seg(t, C.S11, C.S11 + 1.3)); fov(42); orbit(p, lerp(5.6, 2.3, k) - 0.1 * K(t, 'S11'), 0.0, lerp(0.2, 0.02, k), { off: V(0, lerp(0.0, -0.1, k), 0) }); paintTown(S, cam); };
// Mr. Dill, the town clerk, and his form
function clerk(t, x, z, ry, o = {}) { const u = t - (o.t0 ?? 0), wr = o.write ?? 1, d = put('dill', x, z, ry, Object.assign({ look: [0.35, -0.5], head: [0.2, -0.22], browIn: 0.7, brow: -0.3, smile: -0.2, lid: 0.3 }, o.pose ?? {}));
  const cp = rel(d, 0.2, 1.22, 0.3); S.add(clip); clip.position.copy(cp); clip.rotation.order = 'YXZ'; clip.rotation.set(-0.75, ry + 0.25, 0); clip.visible = true; d.reach('L', rel(d, 0.32, 1.12, 0.26)); d.reach('R', rel(d, 0.12 + 0.03 * Math.sin(u * 23) * wr, 1.26 + 0.015 * Math.sin(u * 31) * wr, 0.36)); return d; }
FN.S12a = (t) => { bakery(t); const lookUp = after(t, C.S12a + 0.7, 0.2); const d = clerk(t, PX + 0.86, PZ - 0.42, PR - 0.3, { t0: C.S12a, write: 1 - lookUp, pose: { look: [0.35 * (1 - lookUp), -0.5 * (1 - lookUp)], head: [0.2 * (1 - lookUp), -0.22 * (1 - lookUp)], browIn: 0.7, brow: -0.3 + 1.3 * lookUp, lid: blink(t, C.S12a + 0.45) === 1 ? 1 : 0.3, smile: -0.25 } });
  fov(40); orbit(d, 2.0 - 0.08 * K(t, 'S12a'), 0.3, 0.0, { off: V(0, -0.2, 0) }); paintTown(S, cam); };
function formShot(t, n, tx0, tx1, at, pos, ry) { const hitK = seg(t, at - 0.09, at), up = seg(t, at + 0.05, at + 0.17); form.set(t >= at ? tx1 : tx0); S.add(form.g); form.g.position.copy(pos); form.g.rotation.set(-0.12, ry, 0.03 * decay(t, at, 40, 10)); form.g.visible = true;
  const dir = V(Math.sin(ry), 0.12, Math.cos(ry)).normalize(), on = pos.clone().add(V(0.03, -0.2, 0)).add(dir.clone().multiplyScalar(0.012)); S.add(stamp); stamp.visible = t < at + 0.45; const off = t < at ? lerp(0.5, 0, hitK * hitK) : lerp(0, 0.6, up * up);
  stamp.position.copy(on).add(dir.clone().multiplyScalar(off)).add(V(0.18 * off, 0.25 * off, 0)); stamp.rotation.set(0, 0, 0); stamp.lookAt(stamp.position.clone().add(dir));
  fov(40); const cp = pos.clone().add(dir.clone().multiplyScalar(0.98 - 0.03 * K(t, n))).add(V(0, 0.0, 0)), sh = 0.006 * decay(t, at, 50, 12); aim(cam, cp.add(V(sh, sh, 0)), pos.clone().add(V(0, -0.02, 0))); }
FN.S12b = (t) => { put('dill', PX + 0.3, PZ - 1.1, PR, { look: [0, -0.3] }); formShot(t, 'S12b', FT.bread0, FT.bread1, EV.stampBread, V(PX + 0.5, 1.5, PZ + 0.2), PR); paintTown(S, cam); };
// then the mayor did what dogs do
FN.S13 = (t) => { const k = K(t, 'S13'), u = U(t, 'S13'); const looks = (key, x, z, ry, s) => { const f = put(key, x, z, ry, { armR: { f: 0.9, o: 0.15, e: 1.3 }, look: [s * 0.4, -0.7], head: [s * 0.3, -0.3], wide: 0.7, brow: 1.4, gape: 0.35, round: 0.8, lid: 0.1 }); return f; };
  const mz = lerp(1.6, 5.2, k); looks('kid', -0.5, 0.2, 0.12, -1); looks('n2', 0.5, -0.2, -0.12, 1);
  mabel(0.06 * Math.sin(u * 5), mz, 0, { walk: u * 26, tail: 0.8, wag: Math.sin(u * 22) * 0.7, earUp: 0.9, head: [0, 0.15], lid: 0.1, wide: 0.3 }, 0.03 * Math.abs(Math.sin(u * 13))); mouthStick();
  fov(40); aim(cam, V(0.2, 0.62, mz + 2.5), V(0, 0.52, mz)); paintTown(S, cam); };
// by noon she had fetched every stick in town: the mountain
FN.S14 = (t) => { const u = U(t, 'S14'), k = 0.06 * seg(t, C.S14, C.S14 + 0.7) + 0.94 * ease(seg(t, C.S14 + 0.65, C.S14 + 1.75)); S.add(heap);
  mabel(3.0, -8.1, 0, { ...SIT, head: [0.1 * Math.sin(u * 5), -0.12 + 0.04 * Math.sin(u * 7)], roll: 0.06 * Math.sin(u * 5), tail: 0.9, wag: Math.sin(u * 15) * 0.8, earUp: 0.7, lid: 0.72 }, 1.7); mouthStick();
  clerk(t, 2.5, -5.7, 0.1, { t0: C.S14, pose: { look: [-0.4, 0.3], head: [-0.3, 0.12], browIn: 0.8, brow: -0.2, lid: 0.25 } });
  fov(lerp(34, 42, k)); shot(k, V(3.0, 2.45, -5.6), V(3.05, 1.8, -1.9), V(3.0, 2.15, -8.2), V(3.0, 1.25, -8.2)); paintTown(S, cam); };
// so Mr. Dill fined everyone
FN.S15a = (t) => { const u = U(t, 'S15a'), X1 = -3.4;
  [['gus', 0.0, 3.0], ['mom', 0.76, 3.0], ['sister', 0.4, 3.95]].forEach(([k, x, z], i) => { const on = after(t, C.S15a + 0.35 + i * 0.3, 0.15), f = put(k, X1 + x, z, 0, { look: [0, -0.5 * on], head: [0, -0.22 * on], brow: 0.6 + 0.9 * on, browIn: 0.3, wide: 0.5 * on, gape: 0.25 * on, round: 0.8, lid: 0.12 });
    if (on > 0.02) { const tk = TICKETS[i], tp = rel(f, 0, f.h * 0.66 + 0.06 * (1 - on), 0.34); S.add(tk); tk.position.copy(tp); tk.rotation.set(-0.12, 0, 0.06 * (i % 2 ? 1 : -1)); tk.scale.setScalar((k === 'sister' ? 0.95 : 1.2) * on); tk.visible = true; f.reach('R', tp.clone().add(V(-0.15, -0.03, -0.03))); f.reach('L', tp.clone().add(V(0.15, -0.03, -0.03))); } });
  clerk(t, X1 - 0.5, 4.7, 0.3, { t0: C.S15a, pose: { look: [0.2, -0.35], head: [0.15, -0.15], browIn: 0.9, brow: -0.4, smile: 0.1, lid: 0.3 } });
  fov(42); shot(ease(K(t, "S15a")), V(X1 - 0.04, 1.7, 8.3), V(X1 - 0.04, 1.7, 7.9), V(X1 - 0.04, 1.0, 3.3)); paintTown(S, cam); };
// the fine is one stick
FN.S15b = (t) => { const u = U(t, 'S15b'), f = put('dad', 0, 3.2, 0, { look: [0, -0.55 * (1 - after(t, C.S15b + 0.8, 0.2))], head: [0, -0.16 * (1 - after(t, C.S15b + 0.8, 0.2))], brow: 1.3, browIn: 0.6, wide: 0.5, gape: 0.2 + 0.3 * after(t, C.S15b + 0.8, 0.2), round: 0.9, lid: blink(t, C.S15b + 0.55) });
  const tk = TICKETS[0], tp = rel(f, 0.0, 1.0, 0.42); S.add(tk); tk.position.copy(tp); tk.rotation.set(-0.1, 0, 0.04 * Math.sin(u * 9)); tk.scale.setScalar(1.35); tk.visible = true; f.reach('R', rel(f, -0.2, 0.95, 0.4)); f.reach('L', rel(f, 0.2, 0.95, 0.4));
  fov(40); orbit(f, 1.85 - 0.05 * K(t, 'S15b'), 0, -0.25, { off: V(0, -0.33, 0) }); paintTown(S, cam); };
// only the little sister stayed calm: one coin
const SX = 4.64, SZ = 3.77, SR = -0.45;
FN.S16 = (t) => { const c = after(t, EV.coin - 0.45, 0.25), u16 = U(t, 'S16'), gl = pulse(t, C.S16 + 0.25, 0.9), f = put('sister', SX, SZ, SR, { look: [0.45 * c * (1 - after(t, EV.coin + 0.25)) - 0.3 * gl, 0.5 * gl], smile: 0.55 + 0.25 * c, brow: 0.3 + 0.5 * c + 0.4 * gl, lid: blink(t, C.S16 + 1.25, C.S16 + 2.1), head: [-0.12 * gl, 0.03 + 0.14 * gl, 0.06 * Math.sin(u16 * 3)], lean: 0.03 * Math.sin(u16 * 3), armL: { f: -0.25, o: 0.1, e: 0.2 } }); f.root.position.y = 0.012 * Math.abs(Math.sin(u16 * 3));
  if (c > 0.02) { const cp = rel(f, -0.17, lerp(0.5, 0.98, c), 0.42); S.add(coin); coin.position.copy(cp); coin.rotation.set(0, SR + (1 - c) * 4 + 0.3 * Math.sin(t * 5), 0); coin.visible = true; f.reach('R', cp.clone().add(V(0, -0.07, -0.02))); }
  fov(40); orbit(f, 1.5 - 0.05 * K(t, 'S16'), 0.06, 0.02, { off: V(-0.07, -0.1, 0) }); paintTown(S, cam); };
// she had actually read the law: the sign, the word STICK ringed
const STICKBOX = (() => { const c = document.createElement('canvas').getContext('2d'); c.font = `800 112px "${SANS}"`; const line = LAWS[0].sign[1], full = c.measureText(line).width, w = c.measureText('STICK').width, x1 = 512 + full / 2, x0 = x1 - w, y = 205 + 0.5 * 112 * 1.08 + 62, s = 2.1 * 0.985 / 1024;
  return { c: V((((x0 + x1) / 2) - 512) * s, TW.pole.signs[0].userData.y + 0.05 + (256 - y) * s, 0.21), rx: (w / 2 + 34) * s, ry: 0.105 }; })();
FN.S17 = (t) => { TW.pole.swing(t, 1.2); fov(32); shot(ease(K(t, 'S17')), V(0, 4.5, 7.3), V(0, 4.5, 6.9), V(0, 4.5, 0)); paintTown(S, cam);
  return () => { const a = seg(t, EV.circle - 0.12, EV.circle + 0.28); if (a <= 0) return; const p = project(STICKBOX.c, cam), px = project(STICKBOX.c.clone().add(V(STICKBOX.rx, 0, 0)), cam), py = project(STICKBOX.c.clone().add(V(0, STICKBOX.ry, 0)), cam);
    ctx.save(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(36,30,58,0.55)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(p[0], p[1], Math.abs(px[0] - p[0]), Math.abs(py[1] - p[1]) * 1.25, -0.04, -2.2, -2.2 + a * PI * 2.12); ctx.stroke(); ctx.restore(); }; };
// the line of the day: a lollipop has a stick
function sweets(t, o = {}) { const up = o.up ?? 1, f = put('sister', SX, SZ, SR, Object.assign({ look: [0, 0], smile: 0.85, brow: 0.8, lid: 0.12, head: [0, 0.08] }, o.pose ?? {})); const lp = rel(f, o.lx ?? -0.3, lerp(0.6, o.ly ?? 0.9, up), 0.24); stand(LP.sister, lp, SR, 0.08 * Math.sin(t * 4)); f.reach('R', lp.clone().add(V(0, 0.02, 0))); return f; }
FN.S18 = (t) => { const u = U(t, 'S18'), f = sweets(t, { lx: -0.24, ly: 0.93, up: eout(seg(t, C.S18, C.S18 + 0.25)), pose: { joy: t > EV.line + 0.5 && t < EV.line + 0.95 ? 1 : 0, lid: blink(t, EV.lineEnd - 0.5) } });
  const d = put('dill', 0, 0, 0, { lean: 0.42, drop: -0.5, legL: { f: 1.0, k: 1.45 }, legR: { f: 1.0, k: 1.45 }, look: [-0.6, 0.1], head: [-0.2, 0.3, 0.08], squint: 0.7, browIn: 0.9, brow: 0.2, lid: 0.3, armL: { f: 0.5, e: 1.2 }, armR: { f: 0.2, e: 0.3 } }); const dp = rel(f, 0.46, 0, -0.12); d.at(dp.x, 0, dp.z, SR - 0.2);
  fov(40); orbit(f, 2.5 - 0.12 * ease(K(t, 'S18')), 0.03, 0.2, { off: V(0.09, 0.14, 0) }); paintTown(S, cam);
  return () => { const a = eout(seg(t, EV.line - 0.02, EV.line + 0.16)) * (1 - seg(t, EV.lineEnd - 0.08, EV.lineEnd + 0.02)); if (a <= 0) return; const sc = 0.82 + 0.18 * eout(seg(t, EV.line - 0.02, EV.line + 0.2));
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.2); ctx.translate(W / 2, 392); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 132px "${SANS}"`;
    [['A LOLLIPOP', -76], ['HAS A STICK.', 76]].forEach(([l, y]) => { ctx.strokeStyle = '#241E3A'; ctx.lineWidth = 30; ctx.strokeText(l, 0, y); ctx.fillStyle = '#FFD84A'; ctx.fillText(l, 0, y); }); ctx.restore(); }; };
// Mr. Dill checks the form, then the lollipop, then the form again
const DX = 3.75, DZ = 4.5;
FN.S19 = (t) => { const toL = after(t, EV.lolly - 0.22, 0.18) * (1 - after(t, EV.again - 0.26, 0.18)), back = after(t, EV.again - 0.26, 0.18);
  const d = put('dill', DX, DZ, SR, { look: [lerp(0.6, -0.6, toL), lerp(-0.45, 0.1, toL)], head: [lerp(0.42, -0.42, toL), lerp(-0.2, 0.06, toL), 0.05 * toL], squint: 0.75 * toL, browIn: 0.8, brow: -0.2 + 1.2 * back * pulse(t, EV.again + 0.1, 0.5), lid: blink(t, C.S19 + 0.6) === 1 ? 1 : 0.28, smile: -0.2 });
  const cp = rel(d, 0.29, 1.24, 0.3); S.add(clip); clip.position.copy(cp); clip.rotation.order = 'YXZ'; clip.rotation.set(-0.35, SR + 0.5, 0); clip.visible = true; d.reach('L', rel(d, 0.34, 1.08, 0.27));
  const lp = rel(d, -0.26, 1.2 + 0.05 * toL, 0.34); stand(LP.sister, lp, SR + 0.25, 0.05); d.reach('R', lp.clone().add(V(0, 0.01, 0)));
  put('sister', DX - 0.75, DZ - 0.15, SR + 0.5, { look: [-0.5, 0.6], head: [-0.35, 0.3], smile: 0.6, brow: 0.9, lid: 0.12 }); const w = (k, x, z) => put(k, DX + x, DZ + z, SR, { look: [0, 0.1], brow: 1.0, wide: 0.4, lid: 0.1, lean: 0.12, head: [x > 0 ? 0.2 : -0.2, 0] }); w('mom', -0.62, -1.25); w('dad', 0.5, -1.4);
  fov(40); orbit(d, 2.05 - 0.08 * K(t, 'S19'), 0.0, -0.05, { off: V(0, -0.22, 0) }); paintTown(S, cam); };
FN.S19d = (t) => { put('dill', DX + 0.2, DZ - 1.2, SR, {}); put('mom', DX - 0.7, DZ - 1.5, SR, { brow: 1, wide: 0.5 }); formShot(t, 'S19d', FT.ok0, FT.ok1, EV.stampOk, V(DX + 0.1, 1.45, DZ), SR); paintTown(S, cam); };
// by sunset the whole town was legal
FN.S20a = (t) => { TW.light(1); TW.pole.swing(t, 1.2); const u = U(t, 'S20a');
  ROWS.forEach(([k, x, z], i) => { const hop = Math.abs(Math.sin(u * 7 + i * 0.9)) * 0.05, f = put(k, x, z, 0, { armR: { f: TORCH.f + 0.2 * Math.sin(u * 7 + i), o: TORCH.o + 0.1, e: TORCH.e - 0.2 }, look: [0, 0], smile: 0.8, brow: 0.7, joy: (i + Math.floor(u * 2)) % 3 === 0 ? 1 : 0, gape: 0.3, lid: 0.12 }); f.root.position.y = hop; give(f, LP[k], 'R', UP); });
  fov(46); shot(ease(K(t, 'S20a')), V(0, 1.9, 9.7), V(0, 1.9, 9.3), V(0, 2.9, 3.3)); paintTown(S, cam); };
// and very sticky
FN.S20b = (t) => { TW.light(1); const u = U(t, 'S20b'), sh = Math.sin(u * 26) * (u > 0.35 && u < 1.1 ? 1 : 0), f = put('dad', 0, 3.4, 0, { armR: { f: 0.75 + 0.1 * sh, o: 0.16 + 0.1 * sh, e: 1.55 }, look: [-0.4 * (1 - after(t, C.S20b + 0.95, 0.15)), 0.05], lid: blink(t, C.S20b + 1.15) === 1 ? 1 : 0.36, brow: -0.25, browIn: 0.35, smile: -0.2, head: [-0.12 * (1 - after(t, C.S20b + 0.95, 0.15)), 0] });
  give(f, LP.dad, 'R', { r: [-0.55, 0, 0.4], p: [0, -0.02, 0.03] }); f.head.add(beardPop); beardPop.position.set(0.08, f.headSize.y - f.headSize.h * 0.62, f.headSize.d / 2 + 0.05); beardPop.rotation.set(PI / 2 - 0.15, 0, 0.5); beardPop.visible = true;
  fov(40); orbit(f, 2.05 - 0.06 * K(t, 'S20b'), 0.0, -0.05, { off: V(-0.14, -0.26, 0) }); paintTown(S, cam); };
// the handoff: laws in force: one. Law 2 is yours.
FN.S21 = (t) => { TW.pole.swing(t, 2.0); fov(40); shot(ease(K(t, 'S21')), V(0.55, 2.9, 7.7), V(0.3, 3.0, 7.0), V(0, 3.2, 0)); paintTown(S, cam); };
function handoff(t) { const a = eout(seg(t, EV.hand + 0.1, EV.hand + 0.35)) * (1 - seg(t, C.S22 - 0.16, C.S22 - 0.02)); if (a <= 0) return; const y = 1500 + (1 - a) * 30, parts = [['Top comment writes ', '#FFFFFF'], ['Law ' + TW.pole.next, '#FFD84A']];
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 66px "${SANS}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const ws = parts.map((p) => ctx.measureText(p[0]).width), tw = ws[0] + ws[1], x0 = W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(36,30,58,0.9)'; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.fill(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.stroke();
  let x = x0; parts.forEach((p, i) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, y + 3); x += ws[i]; }); ctx.restore(); }

for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const f of Z.all) if (f.root.parent) f.root.parent.remove(f.root); for (const f of Z.people) { f.legs(true); f.root.position.y = 0; } for (const o of PROPS) drop(o);
  TW.light(0); TW.pole.signs[0].visible = true; TW.pole.empty.userData.face.material.map = emptyNext; TW.pole.place(0, 0, 0).swing(t, 1); doorWall.position.x = 0;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);
  finishTown(t, { overlay: () => { if (post) post(); handoff(t); } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
