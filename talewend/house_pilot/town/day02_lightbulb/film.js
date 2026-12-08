// YOU RUN THIS TOWN, Day 2: LAW 2, "Everyone keeps a lightbulb in their pocket.", by @Dragonithic (a real YouTube comment). Fiction: an invented town.
// window.frame(t) paints one frame onto #out. Every shot is keyed to the word times of the voice through cuts.json (written by cuts.py from words.json).
// The town, the law pole, the citizens and the sticks come from ../kit/town.js; the pole reads ../laws.json. LAW 1 stays in force: a stick in every hand.
// New today: a lightbulb in a chest pocket on every citizen (a lit bulb = an idea), the bush, the dead bulb, the clerk's two-law form. Last frame = frame 0.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, PI, SANS, T as PAL,
  TOWNCAST, citizens, walk, give, drop, blink, stick, signBoard, buildTown, paintTown, setCaps, finishTown } from '../kit/town.js';
import { glow } from '../../kit/core.js';
await Promise.all([document.fonts.load('800 100px "Inter"'), document.fonts.load('italic 700 56px "Inter"'), document.fonts.load('700 40px "Inter"')]); await document.fonts.ready;
const LAWS = (await (await fetch('../laws.json')).json()).laws, CU = await (await fetch('./cuts.json')).json();
setCaps(await (await fetch('./captions.json')).json());
const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
const K = (t, n) => seg(t, C[n], NEXT[n]), U = (t, n) => t - C[n];
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const decay = (t, at, f = 30, r = 9) => (t > at ? Math.sin((t - at) * f) * Math.exp(-(t - at) * r) : 0);
const TW = buildTown(LAWS), S = TW.scene, Z = citizens();
function burst(p3, t, at, size = 90, d = 0.22, col = '#FFFFFF') { const a = (t - at) / d; if (a <= 0 || a >= 1) return; const p = project(p3, cam); ctx.save(); ctx.translate(p[0], p[1]); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 14 * (1 - a) + 3; ctx.shadowColor = 'rgba(36,30,58,0.6)'; ctx.shadowBlur = 6;
  for (let i = 0; i < 7; i++) { const an = i * PI * 2 / 7 + 0.3, r0 = size * (0.35 + 0.5 * a), r1 = size * (0.75 + 0.7 * a); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.stroke(); } ctx.restore(); }
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw; aim(cam, V(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const rel = (f, x, y, z) => { f.root.updateMatrixWorld(true); return f.root.localToWorld(V(x, y, z)); };
const put = (k, x, z, ry = 0, pose = {}) => { const f = Z[k]; S.add(f.root); f.at(x, 0, z, ry).pose(pose); return f; };
const stand = (obj, pos, ry = 0, tilt = 0) => { S.add(obj); obj.position.copy(pos); obj.rotation.order = 'YXZ'; obj.rotation.set(-PI / 2, ry, tilt); obj.visible = true; return obj; };
const wpos = (o) => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)); };

// ===================================================================================== props of Day 2
// LAW 1 in force: every citizen carries a stick (the sizes of Day 1). Mrs. Pell's baguette was filed under bread on Day 1, so she carries a real stick now.
const ST = { dad: stick(2.7, { crown: true, twigs: 3, th: 0.075, leaf: true, grip: 0.3 }), mom: stick(1.25, { twigs: 2, leaf: true, seed: 3, th: 0.05 }), brother: stick(0.24, { twigs: 1, th: 0.022, leaf: true, seed: 2 }), kid: stick(1.0, { seed: 5, th: 0.05, leaf: true }), sister: stick(0.7, { twigs: 2, seed: 6, th: 0.04, leaf: true }),
  gus: stick(1.45, { twigs: 3, th: 0.055, seed: 8, leaf: true }), pell: stick(1.05, { twigs: 1, th: 0.045, seed: 21, leaf: true }), dill: stick(0.9, { twigs: 0, th: 0.045 }), n1: stick(1.2, { seed: 11, th: 0.05, leaf: true }), n2: stick(1.0, { leaf: true, twigs: 2, seed: 12, th: 0.045 }), n3: stick(1.5, { twigs: 2, leaf: true, seed: 13, th: 0.055 }) };
const mst = stick(0.62, { twigs: 0, grip: 0.5, th: 0.034 });                          // the mayor's own stick, crosswise in her mouth
// the lightbulb: a screw base, a neck and a glass ball. 'off' clear glass, 'on' lit (a bright ball and a soft halo), 'dead' grey glass that never lights.
const BASE_M = soft(0xB9BEC8, { metalness: 0.55, roughness: 0.35 }), RING_M = soft(0x8F949E, { metalness: 0.5, roughness: 0.4 });
const GLASS = { off: new THREE.MeshStandardMaterial({ color: 0xF7F4EC, roughness: 0.1, metalness: 0.0, emissive: 0x2A2A26, emissiveIntensity: 0.25 }), on: basic(0xFFF3A6), dead: soft(0x6E6A64, { roughness: 0.55 }) };
function bulb(s = 1) { const g = grp(); cyl(0.022 * s, 0.019 * s, 0.04 * s, BASE_M, { p: [0, 0.02 * s, 0], to: g }, 12); for (let i = 0; i < 2; i++) cyl(0.0236 * s, 0.0236 * s, 0.006 * s, RING_M, { p: [0, (0.012 + i * 0.014) * s, 0], to: g, cast: false }, 12);
  const neck = cyl(0.023 * s, 0.031 * s, 0.03 * s, GLASS.off, { p: [0, 0.054 * s, 0], to: g }, 14), ball = sph(0.046 * s, GLASS.off, { p: [0, 0.099 * s, 0], to: g }, 18);
  const fil = grp({ p: [0, 0.095 * s, 0], to: g }); box(0.026 * s, 0.004 * s, 0.004 * s, soft(0x3A3028), { to: fil, cast: false }); fil.visible = false;     // the broken filament of a dead bulb, drawn on the glass
  const halo = glow(0xFFD24A, 0.36 * s, { p: [0, 0.099 * s, 0.02 * s], to: g, a: 1 }); halo.visible = false;
  g.set = (st, k = 1, big = 1) => { const m = GLASS[st] ?? GLASS.off; neck.material = m; ball.material = m; halo.visible = st === 'on' && k > 0.02; halo.material.opacity = 0.95 * k; halo.scale.setScalar(0.36 * s * big * (0.7 + 0.3 * k)); fil.visible = st === 'dead'; g.userData.st = st; return g; };
  return g; }
const KEYS = ['dad', 'mom', 'brother', 'kid', 'sister', 'gus', 'pell', 'dill', 'n1', 'n2', 'n3'], BULB = {}, POCKET = {};
for (const k of KEYS) { const f = Z[k], s = f.h / 1.7 * 1.4, zf = f.h * 0.0775, px = 0.09 * s, py = f.torsoLen * 0.6;
  POCKET[k] = rbox(0.125 * s, 0.1 * s, 0.03, soft(new THREE.Color(TOWNCAST[k].top).multiplyScalar(0.78)), { p: [px, py, zf + 0.008], to: f.body, rad: 0.012 });
  const b = bulb(s); b.position.set(px, py + 0.012 * s, zf + 0.004); f.body.add(b); BULB[k] = b; }
// the brother's dead bulb sits in the same pocket after the swap; a second dead bulb for his hand; his working bulb for the swap shot
const bs = Z.brother.h / 1.7 * 1.4, DEADP = bulb(bs).set('dead'); DEADP.position.copy(BULB.brother.position); Z.brother.body.add(DEADP); DEADP.visible = false;
const DEADH = bulb(bs * 1.25).set('dead'), GOODH = bulb(bs).set('off');
// Mabel, the mayor: a pocket on her sash, and her bulb in it
const MBY = +(new URLSearchParams(location.search).get('mby') ?? -0.2), MBZ = +(new URLSearchParams(location.search).get('mbz') ?? 0.36);
{ const g = Z.mabel.body; rbox(0.13, 0.09, 0.025, soft(0x24589E), { p: [0.0, MBY - 0.005, MBZ + 0.006], to: g, rad: 0.01 }); const b = bulb(1.15); b.position.set(0.0, MBY, MBZ); g.add(b); BULB.mabel = b; }
// leaves in the brother's hair (after the bush)
const LEAVES = grp(); { const hs = Z.brother.headSize, m1 = soft(PAL.leaf, { roughness: 0.9 }), m2 = soft(PAL.leafL, { roughness: 0.9 }); [[0.09, 0.62, 0.3, 0.5], [-0.12, 0.6, 0.1, -0.4], [0.02, 0.7, -0.05, 0.9]].forEach(([x, y, z, r], i) => rbox(0.07, 0.022, 0.05, i % 2 ? m1 : m2, { p: [x, hs.y + hs.h * y, z * hs.d], r: [0.3, r, 0.4], to: LEAVES, rad: 0.008 })); Z.brother.head.add(LEAVES); LEAVES.visible = false; }
// two bushes: the one the brother hides in for the first game (it lights up), and the one where nobody finds him
function bush(seed, w, h, mats) { const g = grp(), r = rnd(seed); for (let i = 0; i < 11; i++) { const s = 0.55 + r() * 0.4; rbox(s * w * 0.62, s * h * 0.75, s * w * 0.58, mats[i % 2], { p: [(r() - 0.5) * w * 0.66, h * 0.3 + r() * h * 0.42, (r() - 0.5) * w * 0.42], r: [0, r() * 1.4, 0], to: g, rad: 0.12 }); } return g; }
const BM1 = [soft(PAL.leaf, { roughness: 0.9 }), soft(PAL.leafL, { roughness: 0.9 })], BM2 = [soft(PAL.leaf, { roughness: 0.9 }), soft(PAL.leafL, { roughness: 0.9 })];
const BX1 = -3.6, BZ1 = 4.3, BX2 = 3.9, BZ2 = 5.4;
const BUSH1 = bush(5, 1.6, 1.25, BM1); BUSH1.position.set(BX1, 0.05, BZ1); S.add(BUSH1);
const BUSH2 = bush(9, 1.7, 1.3, BM2); BUSH2.position.set(BX2, 0.05, BZ2); S.add(BUSH2);
const BGLOW = glow(0xFFD24A, 1.7, { p: [0, 0.7, 0.8], to: BUSH1, a: 0 }); BGLOW.visible = false; const BLIGHT = new THREE.PointLight(0xFFD86A, 0, 4, 1.6); BLIGHT.position.set(0, 0.8, 0.9); BUSH1.add(BLIGHT);
const bushGlow = (k) => { for (const m of BM1) { m.emissive.set(0xFFC83A); m.emissiveIntensity = 0.55 * k; } BGLOW.visible = k > 0.02; BGLOW.material.opacity = 0.4 * k; BLIGHT.intensity = 3 * k; };
// paper, the clerk's clipboard, the stamp, the form for two laws
const clip = (() => { const g = grp(); rbox(0.26, 0.36, 0.015, soft(0x8A5A32), { to: g, rad: 0.008 }); rbox(0.23, 0.32, 0.004, soft(0xFFFDF4), { p: [0, -0.005, 0.01], to: g, rad: 0.002, cast: false }); for (let i = 0; i < 5; i++) box(0.17, 0.008, 0.002, soft(0x8A93B8), { p: [0, 0.09 - i * 0.045, 0.014], to: g, cast: false }); return g; })();
const stamp = (() => { const g = grp(); cyl(0.022, 0.03, 0.09, soft(0x6B4A33), { p: [0, 0, 0.1], r: [PI / 2, 0, 0], to: g }, 12); rbox(0.13, 0.07, 0.04, soft(0x3A2A20), { p: [0, 0, 0.035], to: g, rad: 0.008 });
  rbox(0.1, 0.1, 0.1, soft(0xE6BC9C), { p: [0, 0, 0.15], to: g, rad: 0.025 }); rbox(0.115, 0.115, 0.5, soft(0x5A6FA8), { p: [0, 0, 0.45], to: g, rad: 0.02 }); rbox(0.125, 0.125, 0.04, soft(0x48598A), { p: [0, 0, 0.215], to: g, rad: 0.015 }); return g; })();
function formTex(name, ideas, stampText, stampCol) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5A6FA8'; g.fillRect(0, 0, w, 96); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 58px "${SANS}"`; g.fillText('TOWN FORM', w / 2, 52);
  g.fillStyle = PAL.ink; g.textAlign = 'left'; g.font = `700 38px "${SANS}"`; g.fillText('NAME:', 40, 140); g.font = `800 58px "${SANS}"`; g.fillText(name, 166, 142); g.fillRect(40, 182, w - 80, 5);
  [['STICK', true], ['BULB', true], ['IDEAS', ideas]].forEach(([l, v], i) => { const y = 248 + i * 92, x = 300; g.fillStyle = PAL.ink; g.font = `800 54px "${SANS}"`; g.fillText(l, 46, y + 2); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.strokeRect(x, y - 34, 68, 68);
    if (v === true) { g.strokeStyle = '#E04A3A'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + 8, y - 2); g.lineTo(x + 28, y + 22); g.lineTo(x + 74, y - 40); g.stroke(); } else if (v) { g.fillStyle = '#E04A3A'; g.font = `800 64px "${SANS}"`; g.textAlign = 'center'; g.fillText(v, x + 34, y + 4); g.textAlign = 'left'; } });
  if (stampText) { g.save(); g.translate(w / 2, 628); g.rotate(-0.1); g.strokeStyle = stampCol; g.fillStyle = stampCol; g.lineWidth = 10; g.font = `800 88px "${SANS}"`; g.textAlign = 'center'; const tw = g.measureText(stampText).width; g.strokeRect(-tw / 2 - 24, -56, tw + 48, 112); g.fillText(stampText, 0, 4); g.restore(); } }); }
const FT = { dad0: formTex('DAD', '', null), dad1: formTex('DAD', '', 'NONE', '#E04A3A'), bro0: formTex('BROTHER', '?', null), bro1: formTex('BROTHER', '?', 'LEGAL', '#2F9A4A') };
const form = (() => { const g = grp(); rbox(0.4, 0.56, 0.02, soft(0x8A5A32), { to: g, rad: 0.01 }); rbox(0.14, 0.04, 0.03, soft(0x9AA2AE, { metalness: 0.6, roughness: 0.4 }), { p: [0, 0.27, 0.012], to: g, rad: 0.008, cast: false });
  const m = new THREE.MeshStandardMaterial({ map: FT.dad0, roughness: 0.9 }); mesh(new THREE.PlaneGeometry(0.36, 0.506), m, { p: [0, -0.01, 0.012], to: g, cast: false }); return { g, set: (tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } } }; })();
// the mayor's desk and her bowl
const desk = (() => { const g = grp({ p: [3.0, 0.05, -8.4] }); rbox(1.5, 0.62, 0.7, soft(PAL.wood), { p: [0, 0.31, 0], to: g, rad: 0.04 }); rbox(1.6, 0.06, 0.8, soft(PAL.woodD), { p: [0, 0.65, 0], to: g, rad: 0.02 });
  const tx = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#F7C948'; q.fillRect(0, 0, w, h); q.fillStyle = PAL.ink; q.font = `800 88px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('MAYOR', w / 2, h / 2 + 4); }); const b = signBoard(tx, { w: 0.8, h: 0.2 }); b.position.set(0, 0.34, 0.37); g.add(b); return g; })();
const bowl = (() => { const g = grp(); cyl(0.13, 0.1, 0.08, soft(0xE04A3A, { roughness: 0.5 }), { p: [0, 0.04, 0], to: g }, 24); cyl(0.11, 0.11, 0.02, soft(0x8A5A32, { roughness: 1 }), { p: [0, 0.075, 0], to: g, cast: false }, 20); const r = rnd(3); for (let i = 0; i < 14; i++) rbox(0.03, 0.02, 0.03, soft(0x9A6436), { p: [(r() - 0.5) * 0.16, 0.088, (r() - 0.5) * 0.16], r: [r(), r(), r()], to: g, rad: 0.006, cast: false }); return g; })();
const PROPS = [...Object.values(ST), mst, DEADH, GOODH, clip, stamp, form.g, desk, bowl];

// ===================================================================================== faces, carrying, bulbs
const TORCH = { f: 1.15, o: 0.12, e: 1.95 }, UP = { r: [PI / 2, 0, 0] }, SIT = { sit: 1, neck: 0.38 };
const MOOD = { dad: { brow: 0.5, browIn: 0.5, smile: -0.1 }, mom: { smile: 0.45, brow: 0.3 }, brother: { lid: 0.4, smile: -0.15, brow: -0.2 }, kid: { smile: 0.3, brow: 0.5 }, sister: { smile: 0.75, brow: 0.6 }, gus: { smile: 0.35, lid: 0.3 }, pell: { smile: 0.6, brow: 0.4 },
  dill: { browIn: 0.7, brow: -0.3, smile: -0.2 }, n1: { smile: 0.1 }, n2: { smile: 0.4, brow: 0.3 }, n3: { brow: 0.4, smile: -0.05 } };
const carry = (k, o) => give(Z[k], ST[k], 'R', o ?? (k === 'dad' ? { r: [PI / 2, 0, 0], p: [0, 0.5, 0] } : UP));
const torch = (extra = {}) => Object.assign({ armR: { f: TORCH.f, o: TORCH.o, e: TORCH.e } }, extra);
function mabel(x, z, ry, p = {}, y = 0) { S.add(Z.mabel.root); Z.mabel.at(x, y, z, ry).pose(p); return Z.mabel; }
const mouthStick = () => { Z.mabel.head.add(mst); mst.position.set(0, -0.075, 0.2); mst.rotation.set(0, PI / 2, 0); mst.visible = true; };
let HALO = 1; const lit = (k, on, k2 = 1) => BULB[k].set(on ? 'on' : 'off', k2, HALO);
const popK = (t, at) => (t < at ? 0 : Math.min(1, 0.4 + (t - at) * 8));         // a bulb comes on with a snap
const bulbAt = (k) => wpos(k === 'brother' && DEADP.visible ? DEADP : BULB[k]).add(V(0, 0.1 * (k === 'mabel' ? 1.15 : Z[k].h / 1.7 * 1.4), 0));
const SPOKEN = (t) => pulse(t, EV.spoken, 0.3);
// a lit bulb seen from afar gets short painted rays, so the idea reads at phone size
const RC = new THREE.Raycaster(), shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
function seen(c) { const d = c.clone().sub(cam.position), L = d.length(); RC.set(cam.position, d.normalize()); RC.camera = cam; RC.near = 0.05; RC.far = Math.max(0.1, L - 0.1); return !RC.intersectObjects(S.children, true).some((h) => h.object.isMesh && shown(h.object)); }
function shine(t) { for (const k of [...KEYS, 'mabel']) { const b = BULB[k]; if (b.userData.st !== 'on' || !b.visible || Z[k].root.parent !== S) continue; const c = bulbAt(k), p = project(c, cam); if (p[2] > 1 || !seen(c)) continue; const q = project(c.clone().add(V(0.06, 0, 0)), cam), R0 = Math.max(9, Math.abs(q[0] - p[0]));
  ctx.save(); ctx.translate(p[0], p[1]); ctx.lineCap = 'round'; for (const [col, wd] of [['rgba(36,30,58,0.55)', R0 * 0.42 + 3], ['#FFD84A', R0 * 0.26]]) { ctx.strokeStyle = col; ctx.lineWidth = wd; for (let i = 0; i < 8; i++) { const an = i * PI / 4 + 0.2 + t * 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(an) * R0 * 1.35, Math.sin(an) * R0 * 1.35); ctx.lineTo(Math.cos(an) * R0 * 2.1, Math.sin(an) * R0 * 2.1); ctx.stroke(); } } ctx.restore(); } }

// ===================================================================================== the wide square: frame 0 and the last frame (tau = t, or t - DUR)
const MARCH = [['brother', 0.3, 4.9], ['dad', -1.25, 3.3], ['mom', 1.3, 3.5], ['sister', -0.72, 5.35], ['kid', 0.62, 2.3], ['gus', -2.0, 1.4], ['pell', 1.9, 1.3], ['dill', -0.7, 1.5], ['n1', -2.5, -1.4], ['n2', 2.6, -1.5], ['n3', 1.0, -2.2]];
// ideas come and go across the crowd: each bulb on its own clock. Dad's never lights (Day 2's running gag), nor the brother's (it is dead by the end).
const idea = (k, tau, i) => (k === 'dad' || k === 'brother' ? 0 : (Math.sin(tau * (2.2 + 0.37 * i) + i * 1.9) > 0.35 ? 1 : 0));
function crowd(tau, skip = []) { const ph = tau * 2 * PI * 1.8;
  MARCH.forEach(([k, x, z], i) => { if (skip.includes(k)) return; put(k, x, z + 0.85 * tau, 0, walk(ph, 0.5, Object.assign({ armR: { f: TORCH.f + 0.05 * Math.sin(ph * 2), o: TORCH.o, e: TORCH.e }, look: [0, 0], lid: blink(tau, -0.9 + x * 0.1, 0.8 + x * 0.1) }, MOOD[k]))); carry(k); lit(k, idea(k, tau, i)); });
  mabel(1.05, 4.2 + 0.85 * tau, 0, { walk: ph * 2, tail: 0.7, wag: Math.sin(tau * 15) * 0.5, earUp: 0.5, head: [0, 0.12], lid: 0.2 }); mouthStick(); lit('mabel', Math.sin(tau * 3.1) > 0.2 ? 1 : 0); }
function wide(tau) { HALO = 2.0; crowd(tau); TW.pole.swing(tau, 1); fov(50); aim(cam, V(0, 2.3, 10.6 - 0.22 * tau), V(0, 2.8, 0)); paintTown(S, cam); return () => shine(tau); }

const FN = {};
FN.S01 = (t) => wide(t);
FN.S22 = (t) => wide(t - DUR);
// Mom, close: her bulb pops on under her chin, eyebrows up, looking at us (a face of a third of the frame or more by 2.0 s)
FN.S02 = (t) => { crowd(t - 0.6, ['mom', 'sister', 'kid', 'dad', 'dill', 'brother']); const on = popK(t, EV.momPop), up = after(t, EV.momPop, 0.18);
  const f = put('mom', 1.3, 6.6, -0.15, torch({ look: [0, 0], smile: 0.45 + 0.35 * up, brow: 0.3 + 1.1 * up, wide: 0.5 * pulse(t, EV.momPop, 0.5), gape: 0.3 * pulse(t, EV.momPop, 0.45), round: 0.7, lid: blink(t, C.S02 + 0.95) === 1 ? 1 : 0.12, head: [0, 0.03 + 0.06 * up, 0.04 * up] })); carry('mom'); lit('mom', on > 0, on);
  fov(38); orbit(f, 1.75 - 0.05 * K(t, 'S02'), 0.02, -0.02, { off: V(0.02, -0.07, 0) }); paintTown(S, cam); return () => burst(bulbAt('mom'), t, EV.momPop, 70); };
// the empty sign: the top comment under each film writes the next law
FN.S03 = (t) => { TW.pole.swing(t, 1.6); put('n1', -2.0, 2.4, 0.4, torch({ look: [0, 0.3] })); carry('n1'); lit('n1', 1); put('n3', 1.8, 1.6, -0.4, torch({ look: [0, 0.4] })); carry('n3');
  fov(34); shot(ease(K(t, 'S03')), V(0.45, 1.9, 4.9), V(0.3, 1.9, 4.6), V(0, 2.0, 0)); paintTown(S, cam); };
// LAW 2 goes up: two knocks
FN.S04 = (t) => { const k1 = EV.knock1, k2 = EV.knock2; let dy = 0, tilt = 0; if (t < k1) dy = 2.2 * (1 - seg(t, C.S04, k1) ** 2); else if (t < k2) dy = 0.26 * Math.sin(PI * seg(t, k1, k2)); else tilt = 0.035 * decay(t, k2, 38, 9);
  TW.pole.signs[1].position.z = 0.16 + (dy > 0.3 ? 0.3 : dy); TW.pole.place(1, dy, tilt + (t < k2 ? 0.03 * decay(t, k1, 38, 9) : 0)).swing(t, 1 + 2.2 * Math.exp(-Math.max(0, t - k1) * 2));
  fov(36); const sh = 0.03 * decay(t, k1, 50, 12) + 0.03 * decay(t, k2, 50, 12); aim(cam, V(0, 3.55 + sh, 6.5), V(0, 3.4 + sh, 0)); paintTown(S, cam); };
// the chorus under the signs: "The comments have spoken." Every bulb snaps on at "spoken", except Dad's.
const ROWS = [['dad', -1.05, 2.9], ['gus', -0.35, 2.9], ['mom', 0.35, 2.9], ['pell', 1.05, 2.9], ['kid', -0.72, 3.8], ['sister', 0, 3.85], ['brother', 0.72, 3.8]];
const sing = (t) => pulse(t, EV.spoken - 0.62, 0.95);
FN.S05 = (t) => { HALO = 1.8; const s = sing(t), up = after(t, EV.spoken, 0.15); TW.pole.swing(t, 1.6);
  ROWS.forEach(([k, x, z], i) => { put(k, x, z, 0, { armR: { f: TORCH.f + 0.25 * up, o: TORCH.o, e: TORCH.e - 0.2 * up }, look: [0, 0], lid: 0.32, brow: -0.1 + (k === 'dad' ? 0.9 * up : 0), smile: -0.05, gape: 0.6 * s * (0.6 + 0.4 * Math.abs(Math.sin(t * 17 + i))), round: 0.3, head: [k === 'dad' ? -0.25 * up : 0, (k === 'dad' ? -0.2 : 0.05) * up], drop: 0.0 });
    Z[k].root.position.y = 0.07 * pulse(t, EV.spoken, 0.3); carry(k); lit(k, k !== 'dad' && t > EV.spokenEnd, popK(t, EV.spokenEnd)); });
  fov(46); shot(ease(K(t, 'S05')), V(0, 1.9, 9.7), V(0, 1.95, 9.3), V(0, 2.9, 3.3)); paintTown(S, cam); return () => shine(t); };
// Mrs. Pell and Old Gus by the bakery: a bulb lights up whenever its owner gets an idea
const PX = -5.87, PZ = -2.03, PR = 0.5;
FN.S06 = (t) => { const u = U(t, 'S06'), pi = after(t, EV.pellOn, 0.18), gi = after(t, EV.gusOn, 0.18), X = -4.3, Zp = 0.6;
  const p = put('pell', X - 0.42, Zp, 0.18, torch({ armL: { f: 0.2 + 1.9 * pi, o: 0.2, e: 0.5 * pi }, look: [0, 0], smile: 0.6 + 0.3 * pi, brow: 0.4 + 0.9 * pi, wide: 0.5 * pulse(t, EV.pellOn, 0.5), gape: 0.3 * pulse(t, EV.pellOn, 0.4), round: 0.6, lid: blink(t, C.S06 + 0.4), head: [0, 0.04 + 0.08 * pi] })); carry('pell'); lit('pell', t > EV.pellOn, popK(t, EV.pellOn));
  const g = put('gus', X + 0.42, Zp - 0.1, -0.12, torch({ look: [-0.45 * pi * (1 - gi), 0], smile: 0.35 + 0.4 * gi, brow: 0.3 + 1.0 * gi, wide: 0.5 * pulse(t, EV.gusOn, 0.5), round: 0.6, lid: blink(t, C.S06 + 1.6), head: [-0.3 * pi * (1 - gi), 0.06 * gi] })); carry('gus'); lit('gus', t > EV.gusOn, popK(t, EV.gusOn));
  fov(42); shot(ease(K(t, 'S06')), V(X + 0.05, 1.45, Zp + 3.5), V(X + 0.05, 1.42, Zp + 3.25), V(X, 1.22, Zp)); paintTown(S, cam);
  return () => { shine(t); burst(bulbAt('pell'), t, EV.pellOn, 60); burst(bulbAt('gus'), t, EV.gusOn, 60); }; };
// GAG 1: the brother hid in a bush. Then he had an idea: the bush lights up, the sister points, his head comes up out of the leaves
FN.S07 = (t) => { const u = U(t, 'S07'), g = after(t, EV.bushOn, 0.12), pt = after(t, EV.point, 0.2), rise = after(t, EV.point + 0.18, 0.25); bushGlow(g);
  const b = put('brother', BX1 + 0.05, BZ1 + 0.05, 0.15, { look: [0.4, 0], lid: 0.4, smile: -0.15, brow: -0.2 + 0.3 * rise, head: [0.2, 0] }); b.root.position.y = lerp(-1.25, -0.05, rise); LEAVES.visible = true; lit('brother', t > EV.bushOn, popK(t, EV.bushOn)); give(b, ST.brother, 'R', UP);
  const s = put('sister', BX1 + 1.25, BZ1 + 1.35, lerp(0.3, -0.95, pt), { armR: { f: 1.45 * pt, o: 0.15 + 0.2 * pt, e: 0.1 }, look: [lerp(0.3, -0.2, pt), 0], smile: 0.4 + 0.45 * pt, brow: 0.5 + 0.9 * pt, wide: 0.6 * pulse(t, EV.point, 0.5), gape: 0.45 * pt, round: 0.8, lid: blink(t, C.S07 + 0.6), head: [lerp(0.25, -0.15, pt), 0.04] });
  if (pt < 0.5) give(s, ST.sister, 'R', UP); else give(s, ST.sister, 'L', UP); lit('sister', t > C.S07 + 0.4 ? (Math.sin(u * 3) > -0.6 ? 1 : 0) : 0);
  fov(50); shot(ease(K(t, 'S07')), V(BX1 + 0.75, 1.3, BZ1 + 5.3), V(BX1 + 0.7, 1.25, BZ1 + 4.95), V(BX1 + 0.62, 0.85, BZ1 + 0.4)); paintTown(S, cam); };
// GAG 2: Mr. Dill checks Dad for both laws. His branch is a stick, his bulb is a bulb, and it does not light.
const DX0 = -1.2, DZ0 = 3.4;
function dadDill(t) { const tap = pulse(t, EV.tap, 0.35), down = after(t, EV.tap - 0.25, 0.2) * (1 - after(t, EV.stampNone + 0.1, 0.2));
  const dad = put('dad', DX0, DZ0, 0.45, torch({ look: [0, -0.6 * down], head: [0, -0.25 * down], brow: 0.6 + 0.7 * down, browIn: 0.6, smile: -0.1, lid: blink(t, C.S08 + 0.7), wide: 0.4 * tap })); carry('dad'); lit('dad', false);
  const d = put('dill', DX0 + 0.95, DZ0 + 0.45, -0.75, { look: [-0.3, -0.4], head: [-0.25, -0.2], browIn: 0.8, brow: -0.3, smile: -0.2, lid: 0.3, squint: 0.5 });
  const cp = rel(d, 0.2, 1.22, 0.3); S.add(clip); clip.position.copy(cp); clip.rotation.order = 'YXZ'; clip.rotation.set(-0.75, -0.75 + 0.25, 0); clip.visible = true; d.reach('L', rel(d, 0.32, 1.12, 0.26));
  d.reach('R', vlerp(rel(d, 0.12, 1.26, 0.36), bulbAt('dad').add(V(0.02, -0.02, 0.06)), Math.max(after(t, EV.tap - 0.3, 0.2) * (1 - after(t, EV.tap + 0.3, 0.2)), 0))); return { dad, d }; }
FN.S08 = (t) => { const { dad, d } = dadDill(t); fov(44); const mid = dad.headPos().lerp(d.headPos(), 0.5).add(V(0, -0.3, 0)); aim(cam, mid.clone().add(V(0.15, 0.08, 3.5 - 0.1 * K(t, 'S08'))), mid); paintTown(S, cam); };
function formShot(t, n, tx0, tx1, at, pos, ry) { const hitK = seg(t, at - 0.09, at), up = seg(t, at + 0.05, at + 0.17); form.set(t >= at ? tx1 : tx0); S.add(form.g); form.g.position.copy(pos); form.g.rotation.set(-0.12, ry, 0.03 * decay(t, at, 40, 10)); form.g.visible = true;
  const dir = V(Math.sin(ry), 0.12, Math.cos(ry)).normalize(), on = pos.clone().add(V(0.03, -0.2, 0)).add(dir.clone().multiplyScalar(0.012)); S.add(stamp); stamp.visible = t < at + 0.45; const off = t < at ? lerp(0.5, 0, hitK * hitK) : lerp(0, 0.6, up * up);
  stamp.position.copy(on).add(dir.clone().multiplyScalar(off)).add(V(0.18 * off, 0.25 * off, 0)); stamp.rotation.set(0, 0, 0); stamp.lookAt(stamp.position.clone().add(dir));
  fov(40); const cp = pos.clone().add(dir.clone().multiplyScalar(0.98 - 0.03 * K(t, n))), sh = 0.006 * decay(t, at, 50, 12); aim(cam, cp.add(V(sh, sh, 0)), pos.clone().add(V(0, -0.02, 0))); }
FN.S09 = (t) => { put('dad', DX0 - 0.2, DZ0 - 1.4, 0.2, torch({ look: [0, 0] })); carry('dad'); formShot(t, 'S09', FT.dad0, FT.dad1, EV.stampNone, V(DX0 + 0.3, 1.5, DZ0 + 0.6), 0.1); paintTown(S, cam); };
// GAG 3: the mayor's bulb lit up twelve times. Every time: dinner.
FN.S10 = (t) => { HALO = 1.5; const u = U(t, 'S10'), fk = seg(t, EV.flash0, EV.flash1), fl = t >= EV.flash0 && t < EV.flash1 ? (Math.floor(fk * 24) % 2 === 0 ? 1 : 0) : (t >= EV.dinner ? 1 : 0), bw = eout(seg(t, EV.dinner - 0.05, EV.dinner + 0.25)), dn = after(t, EV.dinner + 0.1, 0.2); S.add(desk);
  mabel(3.0, -8.52, 0, { ...SIT, head: [0.08 * Math.sin(u * 2.2) * (1 - dn) - 0.2 * dn, 0.05 - 0.45 * dn], tail: 0.6 + 0.3 * dn, wag: Math.sin(u * (16 + 10 * dn)) * 0.7, earUp: 0.5 + 0.5 * fl, lid: blink(t, C.S10 + 0.5) === 1 ? 1 : 0.15, tongue: dn > 0.5 ? 0.9 : 0, jaw: dn > 0.5 ? 0.6 : 0.1, wide: 0.4 * fl }, 0.73); lit('mabel', fl > 0);
  if (dn < 0.5) mouthStick(); else { S.add(mst); mst.position.set(3.45, 0.79, -8.2); mst.rotation.set(0, 0.3, 0); mst.visible = true; }
  S.add(bowl); bowl.position.set(lerp(4.6, 2.72, bw), 0.73, -8.05); bowl.rotation.set(0, 0, 0); bowl.visible = t > EV.dinner - 0.05;
  fov(38); shot(ease(K(t, 'S10')), V(3.2, 1.38, -5.75), V(3.1, 1.36, -5.95), V(3.0, 1.12, -8.45)); paintTown(S, cam); return () => { if (fl) burst(bulbAt('mabel'), t, Math.floor(t * 12) / 12, 46, 0.08); }; };
// the brother, close: he has never won hide and seek. Leaves still in his hair.
const BRX = 0.9, BRZ = 4.2;
FN.S11 = (t) => { const u = U(t, 'S11'); crowd(t - 0.4, ['brother', 'dad', 'mom', 'sister', 'kid', 'dill', 'gus']); LEAVES.visible = true;
  const f = put('brother', BRX, BRZ + 1.6, 0.1, { armR: { f: 0.9, o: 0.12, e: 1.5 }, look: [0, 0], lid: blink(t, C.S11 + 1.1) === 1 ? 1 : 0.42, brow: -0.2, smile: -0.18, head: [0, 0, 0.04 * Math.sin(u * 1.5)] }); give(f, ST.brother, 'R', UP);
  fov(38); orbit(f, 1.75 - 0.06 * K(t, 'S11'), 0.03, -0.02, { off: V(-0.03, -0.06, 0) }); paintTown(S, cam); };
// so he read Law 2 again: under the pole, looking up at the sign
FN.S12 = (t) => { const k = after(t, C.S12 + 0.15, 0.35); LEAVES.visible = true; TW.pole.swing(t, 1.1);
  const f = put('brother', 0.05, 1.05, 0, { armR: { f: 0.9, o: 0.12, e: 1.5 }, look: [0, 0.5 + 0.4 * k], head: [0, 0.12 + 0.38 * k], lid: 0.3, brow: 0.1 + 0.4 * k, smile: -0.1 }); give(f, ST.brother, 'R', UP);
  fov(60); shot(ease(K(t, 'S12')), V(0.45, 0.82, 2.7), V(0.38, 0.84, 2.55), V(0.0, 3.05, 0.5)); paintTown(S, cam); };
// the line of the day: a dead bulb still counts
function broClose(t, o = {}) { const f = put('brother', BRX, BRZ + 1.6, 0.1, Object.assign({ look: [0, 0], lid: 0.4, brow: -0.2, smile: -0.15 }, o)); LEAVES.visible = true; return f; }
FN.S13 = (t) => { const up = eout(seg(t, C.S13, C.S13 + 0.3)), f = broClose(t, { lid: blink(t, EV.lineEnd - 0.7) === 1 ? 1 : 0.4, brow: -0.2 + 0.25 * pulse(t, EV.line + 0.8, 0.8), head: [0.04 * Math.sin(t * 1.7), 0.02, 0.03 * Math.sin(t * 2.1)] });
  const hp = rel(f, 0.34, lerp(0.9, 1.36, up), 0.3); S.add(DEADH); DEADH.position.copy(hp.clone().add(V(0, 0.03, 0))); DEADH.rotation.set(0, 0, 0.08 * Math.sin(t * 3)); DEADH.visible = true; f.reach('L', hp); give(f, ST.brother, 'R', UP);
  fov(38); orbit(f, 1.98 - 0.2 * ease(K(t, 'S13')), 0.03 + 0.05 * K(t, 'S13'), 0.02, { off: V(0.1, -0.12, 0) }); paintTown(S, cam);
  return () => { const a = eout(seg(t, EV.line - 0.02, EV.line + 0.16)) * (1 - seg(t, EV.lineEnd - 0.08, EV.lineEnd + 0.02)); if (a <= 0) return; const sc = 0.82 + 0.18 * eout(seg(t, EV.line - 0.02, EV.line + 0.2));
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.2); ctx.translate(W / 2, 330); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 132px "${SANS}"`;
    [['A DEAD BULB', -76], ['STILL COUNTS.', 76]].forEach(([l, y]) => { ctx.strokeStyle = '#241E3A'; ctx.lineWidth = 30; ctx.strokeText(l, 0, y); ctx.fillStyle = '#FFD84A'; ctx.fillText(l, 0, y); }); ctx.restore(); }; };
// he swapped his bulb: the working one comes out of the pocket, the dead one goes in
FN.S14 = (t) => { const out = eout(seg(t, EV.swapOut - 0.1, EV.swapOut + 0.3)), inn = eout(seg(t, EV.swapIn - 0.25, EV.swapIn + 0.05)), f = broClose(t, { look: [0, -0.5], head: [0, -0.3] });
  const pocket = wpos(BULB.brother); BULB.brother.visible = false;
  if (t < EV.swapIn - 0.25) { const p = pocket.clone().add(V(0.34 * out, 0.1 * out, 0.12 * out)); S.add(GOODH); GOODH.position.copy(p); GOODH.rotation.set(0, 0, -0.6 * out); GOODH.visible = true; f.reach('L', p.clone().add(V(0, 0.04, 0.02))); }
  else if (t < EV.swapIn + 0.05) { const p = pocket.clone().add(V(0.3 * (1 - inn), 0.06 * (1 - inn), 0.12 * (1 - inn))); S.add(DEADH); DEADH.scale.setScalar(0.8); DEADH.position.copy(p); DEADH.rotation.set(0, 0, 0.3 * (1 - inn)); DEADH.visible = true; f.reach('L', p.clone().add(V(0, 0.04, 0.02))); }
  else { DEADP.visible = true; }
  give(f, ST.brother, 'R', UP); fov(38); f.root.updateMatrixWorld(true); aim(cam, pocket.clone().add(V(0.12, 0.16, 1.35 - 0.05 * K(t, 'S14'))), pocket.clone().add(V(0, 0.1, 0))); paintTown(S, cam); };
// Mr. Dill checked: stick, yes. Bulb, yes. Ideas, unknown.
const BX3 = 1.6, BZ3 = 3.2;
FN.S15 = (t) => { const sq = after(t, EV.squint, 0.2); DEADP.visible = true; BULB.brother.visible = false; LEAVES.visible = true;
  const b = put('brother', BX3, BZ3, -0.4, { look: [0, 0], lid: 0.42, brow: -0.2, smile: -0.15, armR: { f: 0.9, o: 0.12, e: 1.5 } }); give(b, ST.brother, 'R', UP);
  const d = put('dill', BX3 - 0.85, BZ3 + 0.35, 0.75, { look: [0.3, -0.45], head: [0.3, -0.25 * sq], browIn: 0.9, brow: -0.4, smile: -0.25, lid: 0.3, squint: 0.9 * sq, lean: 0.12 * sq });
  const cp = rel(d, 0.2, 1.22, 0.3); S.add(clip); clip.position.copy(cp); clip.rotation.order = 'YXZ'; clip.rotation.set(-0.75, 0.75 + 0.25, 0); clip.visible = true; d.reach('L', rel(d, 0.32, 1.12, 0.26)); d.reach('R', rel(d, 0.14, 1.24, 0.36));
  fov(44); const mid = b.headPos().lerp(d.headPos(), 0.5).add(V(0, -0.3, 0)); aim(cam, mid.clone().add(V(-0.1, 0.08, 3.5 - 0.1 * K(t, 'S15'))), mid); paintTown(S, cam); };
FN.S16 = (t) => { put('dill', BX3 - 0.4, BZ3 - 1.2, 0.2, { look: [0, 0] }); formShot(t, 'S16', FT.bro0, FT.bro1, EV.stampLegal, V(BX3 - 0.3, 1.5, BZ3 + 0.7), -0.1); paintTown(S, cam); };
// with the smallest stick in town, nobody has found him since lunch: the seekers, their bulbs lit, walk past the hedge
FN.S17 = (t) => { HALO = 1.7; const u = U(t, 'S17'), ph = u * 2 * PI * 1.6;
  const s = put('sister', BX2 - 1.2, BZ2 - 2.6 + 0.7 * u, 0.15, walk(ph, 0.45, torch({ look: [0.6 * Math.sin(u * 2.5), 0], head: [0.45 * Math.sin(u * 2.5), 0], brow: 0.8, smile: 0.3, lid: 0.12 }))); carry('sister'); lit('sister', true);
  const k = put('kid', BX2 - 2.3, BZ2 - 3.4 + 0.7 * u, 0.25, walk(ph + 1.5, 0.45, torch({ look: [-0.6 * Math.sin(u * 2.2 + 1), 0], head: [-0.45 * Math.sin(u * 2.2 + 1), 0], brow: 0.9, smile: 0.2, lid: 0.12 }))); carry('kid'); lit('kid', true);
  put('n2', BX2 - 3.6, BZ2 - 5.0, 0.3, torch({ look: [0.3, 0] })); carry('n2'); lit('n2', Math.sin(u * 4) > 0);
  fov(44); shot(ease(K(t, 'S17')), V(BX2 - 1.0, 1.55, BZ2 + 3.0), V(BX2 - 1.1, 1.5, BZ2 + 2.6), V(BX2 - 1.6, 1.1, BZ2 - 2.2)); paintTown(S, cam); return () => shine(t); };
FN.S18 = (t) => { const u = U(t, 'S18'); DEADP.visible = true; BULB.brother.visible = false; LEAVES.visible = true;
  const b = put('brother', BX2 + 0.05, BZ2 - 0.25, 0.05, { look: [0, 0], lid: blink(t, C.S18 + 1.0) === 1 ? 1 : 0.42, brow: -0.2, smile: -0.12, armR: { f: 1.0, o: 0.1, e: 2.1 } }); b.root.position.y = -0.2; give(b, ST.brother, 'R', UP);
  const k = put('kid', BX2 - 2.4 + 0.9 * u, BZ2 - 1.6, 1.2, walk(u * 2 * PI * 1.6, 0.45, torch({ look: [0.4, 0], brow: 0.9, lid: 0.12 }))); carry('kid'); lit('kid', true);
  fov(38); orbit(b, 1.55 - 0.05 * K(t, 'S18'), 0.08, 0.02, { off: V(-0.06, -0.08, 0) }); paintTown(S, cam); };
// Dad says it was his idea first. His bulb disagrees: it stays dark, Mom raises an eyebrow, and hers lights up.
const MX = -0.6, MZ = 4.4;
function dadMom(t) { const pt = after(t, EV.dadPoint - 0.15, 0.2), mr = after(t, EV.momRaise, 0.2);
  const dad = put('dad', MX, MZ, 0.2, { armR: { f: 1.15, o: 0.12, e: 1.95 }, look: [0, 0], smile: 0.5 + 0.3 * pt, brow: 0.6 + 0.5 * pt, head: [0, 0.1 * pt, 0.05 * pt], lid: blink(t, C.S19 + 0.4) === 1 ? 1 : 0.12 }); carry('dad'); lit('dad', false);
  if (pt > 0.01) dad.reach('L', vlerp(rel(dad, 0.15, 0.95, 0.2), bulbAt('dad').add(V(-0.08, -0.06, 0.08)), pt));
  const mom = put('mom', MX + 0.85, MZ + 0.15, -0.3, ({ armL: { f: TORCH.f, o: TORCH.o, e: TORCH.e }, look: [-0.55 * mr, 0], head: [-0.3 * mr, 0, -0.06 * mr], brow: 0.3 + 0.9 * mr, browIn: -0.2 * mr, smile: 0.45 - 0.25 * mr + 0.4 * after(t, EV.momOn, 0.2), lid: 0.2 + 0.2 * mr, squint: 0.4 * mr * (1 - after(t, EV.momOn, 0.2)) })); give(mom, ST.mom, 'L', UP); lit('mom', t > EV.momOn, popK(t, EV.momOn));
  return { dad, mom }; }
FN.S19 = (t) => { const { dad } = dadMom(t); fov(38); orbit(dad, 1.85 - 0.05 * K(t, 'S19'), 0.0, -0.02, { off: V(0.04, -0.08, 0) }); paintTown(S, cam); };
FN.S20 = (t) => { const { dad, mom } = dadMom(t); fov(44); const mid = dad.headPos().lerp(mom.headPos(), 0.5).add(V(0, -0.3, 0)); aim(cam, mid.clone().add(V(0.05, 0.1, 3.6 - 0.1 * K(t, 'S20'))), mid); paintTown(S, cam);
  return () => burst(bulbAt('mom'), t, EV.momOn, 64); };
// the handoff: laws in force: two. Law 3 is yours.
FN.S21 = (t) => { TW.pole.swing(t, 2.0); fov(44); shot(ease(K(t, 'S21')), V(0.55, 2.45, 8.6), V(0.3, 2.4, 7.9), V(0, 2.3, 0)); paintTown(S, cam); };
function handoff(t) { const a = eout(seg(t, EV.hand + 0.1, EV.hand + 0.35)) * (1 - seg(t, C.S22 - 0.16, C.S22 - 0.02)); if (a <= 0) return; const y = 1500 + (1 - a) * 30, parts = [['Top comment writes ', '#FFFFFF'], ['Law ' + TW.pole.next, '#FFD84A']];
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 66px "${SANS}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const ws = parts.map((p) => ctx.measureText(p[0]).width), tw = ws[0] + ws[1], x0 = W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(36,30,58,0.9)'; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.fill(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.stroke();
  let x = x0; parts.forEach((p, i) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, y + 3); x += ws[i]; }); ctx.restore(); }

for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const f of [...Z.all]) if (f.root.parent) f.root.parent.remove(f.root); for (const f of Z.people) { f.legs(true); f.root.position.y = 0; } for (const o of PROPS) drop(o);
  HALO = 1; for (const k of [...KEYS, 'mabel']) BULB[k].set('off'); BULB.brother.visible = true; DEADP.visible = false; DEADH.scale.setScalar(1); LEAVES.visible = false; bushGlow(0);
  TW.light(0); TW.pole.place(0, 0, 0).place(1, 0, 0).swing(t, 1);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);
  finishTown(t, { overlay: () => { if (post) post(); handoff(t); } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
