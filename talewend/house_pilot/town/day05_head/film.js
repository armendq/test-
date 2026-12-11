// YOU RUN THIS TOWN, Day 5: LAW 5, "Everything must be carried on heads.", by Mabel (the dog): the comments under Day 4 could not be read at build time, so the mayor picked (Y11). Fiction: an invented town.
// window.frame(t) paints one frame onto #out. Every shot is keyed to the voice through cuts.json (written by cuts.py from lines.json and words.json).
// Y17: ONE law per film. The pole carries only today's sign and the empty sign for Law 6; nobody carries an earlier law's prop. Calm camera, 13 shots.
// TODAY line of 2026-12-11 (Day 4's opening repeats): the first words are the law; Mr. Dill is already caught by it in frame 0 (a swaying tower of paperwork on his head).
// New today: loads on heads (a paper tower, apples, books, a flower pot, a cake box, a teapot), the office doorway, Dill's little desk, Gus's cup and the long straw, the fruit stand and the watermelon.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, PI, SANS, T as PAL,
  TOWNCAST, citizens, walk, give, drop, blink, signBoard, bench, buildTown, paintTown, setCaps, finishTown } from '../kit/town.js';
await Promise.all([document.fonts.load('800 100px "Inter"'), document.fonts.load('italic 700 56px "Inter"'), document.fonts.load('700 40px "Inter"')]); await document.fonts.ready;
const ALL = (await (await fetch('../laws.json')).json()).laws, LAW = ALL.find((l) => l.day === 5), CU = await (await fetch('./cuts.json')).json();
setCaps(await (await fetch('./captions.json')).json());
const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
const K = (t, n) => seg(t, C[n], NEXT[n]);
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const decay = (t, at, f = 30, r = 9) => (t > at ? Math.sin((t - at) * f) * Math.exp(-(t - at) * r) : 0);
// ONE law on the pole (Y17): the town is built from today's law alone, so the pole shows LAW 5 and the empty LAW 6 sign, nothing older.
const TW = buildTown([LAW]), S = TW.scene, Z = citizens();
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw; aim(cam, V(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const rel = (f, x, y, z) => { f.root.updateMatrixWorld(true); return f.root.localToWorld(V(x, y, z)); };
const put = (k, x, z, ry = 0, pose = {}, y = 0) => { const f = Z[k]; S.add(f.root); f.at(x, y, z, ry).pose(pose); return f; };
const place = (o, x, y, z, ry = 0) => { S.add(o); o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.visible = true; return o; };
const mabel = (x, z, ry, p = {}, y = 0) => { S.add(Z.mabel.root); Z.mabel.at(x, y, z, ry).pose(p); return Z.mabel; };
const SIT = { sit: 1, neck: 0.38 };
const seated = (o = {}) => Object.assign({ legL: { f: PI / 2, k: PI / 2 }, legR: { f: PI / 2, k: PI / 2 } }, o);

// the top of each head (hair included), in the head's own frame: a load sits there and tilts with the head (kit_block README point 3)
const TOP = {};
for (const k of Object.keys(TOWNCAST)) { const f = Z[k]; S.add(f.root); f.at(0, 0, 0, 0).pose({}); f.root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(f.head), hw = f.head.getWorldPosition(V(0, 0, 0)); TOP[k] = b.max.y - hw.y - 0.004; S.remove(f.root); }
const KEY = new Map(Object.keys(TOWNCAST).map((k) => [Z[k], k]));
// onHead(f, obj, o): puts a load on a head. o.x, o.z shift it on the head, o.tilt sways it (radians about the head's z axis).
function onHead(f, obj, o = {}) { f.head.add(obj); obj.position.set(o.x ?? 0, TOP[KEY.get(f)] + (o.y ?? 0), o.z ?? 0); obj.rotation.set(o.rx ?? 0, o.ry ?? 0, o.tilt ?? 0); obj.visible = true; return obj; }

// ===================================================================================== the sign: the dog's credit with a paw print
const signTex5 = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#E04A3A'; g.fillRect(0, 0, w, 120); g.fillStyle = '#FFFFFF'; g.font = `800 92px "${SANS}"`; g.fillText('LAW ' + LAW.n, w / 2, 64);
  g.fillStyle = PAL.ink; LAW.sign.forEach((l, i) => { let s = 92; g.font = `800 ${s}px "${SANS}"`; while (g.measureText(l).width > w - 60 && s > 40) { s -= 4; g.font = `800 ${s}px "${SANS}"`; } g.fillText(l, w / 2, 262 + (i - 1) * 92); });
  let fs = 50; g.font = `italic 700 ${fs}px "${SANS}"`; const cw = g.measureText(LAW.credit).width, bx = w / 2 - cw / 2 - 40; g.fillStyle = '#7A4A2A'; g.fillText(LAW.credit, w / 2 + 22, 462);
  g.fillStyle = '#7A4A2A'; g.beginPath(); g.ellipse(bx - 2, 470, 15, 12, 0, 0, PI * 2); g.fill(); for (const [dx, dy] of [[-17, -16], [-6, -24], [6, -24], [17, -16]]) { g.beginPath(); g.ellipse(bx - 2 + dx, 470 + dy, 5.5, 6.5, 0, 0, PI * 2); g.fill(); } });
{ const f = TW.pole.signs[0].userData.face; f.material.map = signTex5; f.material.needsUpdate = true; }

// ===================================================================================== the loads of Day 5 (each built with its base at y = 0)
const paperC = [0xF2D27A, 0x59A8F0, 0xFFF9EC, 0xE04A3A, 0xF2D27A, 0x7ADFA7, 0xFFF9EC, 0xB78CF0, 0xF2D27A, 0x59A8F0, 0xFFF9EC];
// the paper tower: folders and bundles, each layer offset by the sway (tower.sway(k))
const TOWER = (() => { const g = grp(), L = []; let y = 0; paperC.forEach((c, i) => { const hh = 0.07 + (i % 3) * 0.018, l = grp({ to: g }); rbox(0.34 - (i % 2) * 0.03, hh, 0.25, soft(c, { roughness: 0.85 }), { p: [0, hh / 2, 0], to: l, rad: 0.008 });
    if (c === 0xFFF9EC) for (let k = 0; k < 3; k++) box(0.3, 0.004, 0.22, soft(0xE6E0D2), { p: [0.01, 0.015 + k * 0.022, 0.005], to: l, cast: false }); else rbox(0.08, 0.02, 0.02, soft(0xFFFFFF), { p: [0, hh * 0.5, 0.128], to: l, rad: 0.005, cast: false });
    l.userData.y = y; l.userData.r = (i * 0.37) % 0.2 - 0.1; l.position.y = y; l.rotation.y = l.userData.r; y += hh + 0.004; L.push(l); });
  g.userData.top = y; g.sway = (k, bump = 0) => { L.forEach((l, i) => { const q = i / L.length; l.position.x = k * 0.16 * q * q + bump * 0.03 * Math.sin(i * 1.7); l.rotation.z = -k * 0.25 * q; l.position.y = l.userData.y + bump * 0.012 * i; }); return g; }; return g; })();
const APPLES = (() => { const g = grp(); cyl(0.17, 0.13, 0.13, soft(0xB0783A, { roughness: 0.95 }), { p: [0, 0.065, 0], to: g }, 20); cyl(0.172, 0.172, 0.018, soft(0x8A5A2A), { p: [0, 0.13, 0], to: g }, 20);
  const r = rnd(5); for (let i = 0; i < 9; i++) { const a = r() * PI * 2, d = 0.05 + r() * 0.07; sph(0.045, soft(i % 4 ? 0xE0392F : 0x8CCB3A, { roughness: 0.45 }), { p: [Math.cos(a) * d, 0.15 + r() * 0.03, Math.sin(a) * d], to: g }, 14); } return g; })();
const BOOKS = (() => { const g = grp(); let y = 0; [0x2F6FD0, 0xE04A3A, 0xF7C948, 0x2FA8A0, 0xB78CF0].forEach((c, i) => { const hh = 0.045; rbox(0.27, hh, 0.2, soft(c, { roughness: 0.8 }), { p: [0.01 * (i % 2 ? 1 : -1), y + hh / 2, 0], r: [0, (i - 2) * 0.12, 0], to: g, rad: 0.006 }); box(0.26, hh * 0.7, 0.008, soft(0xFFF9EC), { p: [0.01 * (i % 2 ? 1 : -1), y + hh / 2, 0.098], r: [0, (i - 2) * 0.12, 0], to: g, cast: false }); y += hh; }); return g; })();
const POT = (() => { const g = grp(); cyl(0.11, 0.08, 0.15, soft(0xD0703A, { roughness: 0.9 }), { p: [0, 0.075, 0], to: g }, 18); cyl(0.12, 0.12, 0.03, soft(0xC0602E), { p: [0, 0.15, 0], to: g }, 18);
  for (let i = 0; i < 5; i++) rbox(0.1, 0.16, 0.03, soft(i % 2 ? 0x4FB05A : 0x7FD06A), { p: [Math.cos(i * 1.26) * 0.04, 0.24, Math.sin(i * 1.26) * 0.04], r: [Math.sin(i * 1.26) * 0.4, i * 1.26, Math.cos(i * 1.26) * 0.4], to: g, rad: 0.01 });
  sph(0.05, soft(0xFF7FB0, { roughness: 0.6 }), { p: [0, 0.34, 0], to: g }, 14); sph(0.022, soft(0xF7C948), { p: [0, 0.35, 0.04], to: g }, 10); return g; })();
const CAKEBOX = (() => { const g = grp(); rbox(0.3, 0.2, 0.3, soft(0xFFF7EA, { roughness: 0.85 }), { p: [0, 0.1, 0], to: g, rad: 0.012 }); box(0.305, 0.205, 0.04, soft(0xFF7FB0), { p: [0, 0.1, 0], to: g, cast: false }); box(0.04, 0.205, 0.305, soft(0xFF7FB0), { p: [0, 0.1, 0], to: g, cast: false });
  rbox(0.1, 0.05, 0.06, soft(0xFF7FB0), { p: [-0.04, 0.215, 0], r: [0, 0, 0.5], to: g, rad: 0.015 }); rbox(0.1, 0.05, 0.06, soft(0xFF7FB0), { p: [0.04, 0.215, 0], r: [0, 0, -0.5], to: g, rad: 0.015 }); return g; })();
const TEAPOT = (() => { const g = grp(), m = soft(0x2FA8A0, { roughness: 0.4 }); sph(0.11, m, { p: [0, 0.1, 0], s: [1, 0.85, 1], to: g }, 20); cyl(0.05, 0.06, 0.03, m, { p: [0, 0.19, 0], to: g }); sph(0.02, soft(0xF7C948), { p: [0, 0.215, 0], to: g }, 10);
  cyl(0.016, 0.026, 0.13, m, { p: [0.13, 0.13, 0], r: [0, 0, -0.9], to: g }, 10); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16, PI * 1.3), m); hd.position.set(-0.11, 0.11, 0); hd.rotation.set(0, 0, PI * 0.35); g.add(hd); return g; })();
const PILLOW = (() => { const g = grp(); rbox(0.36, 0.1, 0.26, soft(0xB78CF0, { roughness: 0.95 }), { p: [0, 0.05, 0], to: g, rad: 0.045 }); return g; })();
const LUNCH = (() => { const g = grp(); rbox(0.22, 0.13, 0.14, soft(0xE04A3A, { roughness: 0.5 }), { p: [0, 0.065, 0], to: g, rad: 0.02 }); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 14, PI), soft(0xF7C948)); hd.position.set(0, 0.13, 0); g.add(hd); return g; })();
const SHEETS = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xFFF9EC : 0xF2D27A, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; return m; });
const BISCUIT = (() => { const g = grp(); g.scale.setScalar(1.7); rbox(0.13, 0.03, 0.07, soft(0xD9A45A, { roughness: 0.9 }), { p: [0, 0.015, 0], to: g, rad: 0.012 }); for (let i = 0; i < 3; i++) sph(0.006, soft(0x8A5A2A), { p: [-0.04 + i * 0.04, 0.031, 0], to: g }, 6); return g; })();
// Gus's cup and saucer, the tea and the steam
const STEAM = [];
const CUP = (() => { const g = grp(), m = soft(0xFFFFFF, { roughness: 0.35 }); cyl(0.1, 0.1, 0.012, m, { p: [0, 0.006, 0], to: g }, 24); cyl(0.055, 0.042, 0.075, m, { p: [0, 0.05, 0], to: g }, 20);
  cyl(0.05, 0.05, 0.004, soft(0xA0622E, { roughness: 0.3 }), { p: [0, 0.08, 0], to: g, cast: false }, 18); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 14), m); hd.position.set(0.06, 0.05, 0); g.add(hd);
  box(0.11, 0.004, 0.003, soft(0x59A8F0), { p: [0, 0.07, 0.0525], to: g, cast: false });
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.35, depthWrite: false })); g.add(s); STEAM.push(s); }
  g.steam = (t) => STEAM.forEach((s, i) => { const k = ((t * 0.45 + i / 5) % 1); s.position.set(0.012 * Math.sin(t * 3 + i * 2), 0.09 + k * 0.3, 0.01 * Math.cos(t * 2 + i)); s.scale.setScalar(0.5 + k * 1.3); s.material.opacity = 0.42 * Math.sin(PI * k); }); return g; })();
// the long straw: red and white, rebuilt each frame from the cup to Gus's mouth
const strawTex = canvasTex(256, 16, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E04A3A'; g.fillRect(i * 16, 0, 16, h); } }, { repeat: [10, 1] });
const strawM = new THREE.MeshStandardMaterial({ map: strawTex, roughness: 0.4 }); const STRAW = new THREE.Mesh(new THREE.BufferGeometry(), strawM); STRAW.castShadow = true;
function straw(pts) { STRAW.geometry.dispose(); STRAW.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0075, 8, false); S.add(STRAW); STRAW.visible = true; }
// the watermelon: dark stripes on green
const melonTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3E9A3A'; g.fillRect(0, 0, w, h); g.fillStyle = '#1F5E22'; for (let i = 0; i < 12; i++) { g.beginPath(); const x0 = i * w / 12; g.moveTo(x0, 0); for (let y = 0; y <= h; y += 16) g.lineTo(x0 + 10 * Math.sin(y * 0.09 + i) + 6, y); for (let y = h; y >= 0; y -= 16) g.lineTo(x0 + 10 * Math.sin(y * 0.09 + i) + 22, y); g.fill(); } });
const melon = (s = 1) => { const g = grp(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 22), new THREE.MeshStandardMaterial({ map: melonTex, roughness: 0.45 })); m.rotation.z = PI / 2; m.scale.set(1, 1.3, 1); m.castShadow = true; g.add(m); g.scale.setScalar(s); return g; };
const MELON = melon(1), MELONS = Array.from({ length: 6 }, () => melon(0.62));
// the fruit stand: a low table of watermelons under a striped cloth sign FRUIT
const STAND = (() => { const g = grp(), top = soft(0xA9703D, { roughness: 0.85 }); rbox(1.6, 0.07, 0.7, top, { p: [0, 0.72, 0], to: g, rad: 0.02 }); for (const x of [-0.72, 0.72]) for (const z of [-0.3, 0.3]) rbox(0.07, 0.72, 0.07, soft(0x7E5129), { p: [x, 0.36, z], to: g, rad: 0.01 });
  const tx = canvasTex(512, 128, (q, w, h) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#3E9A3A'; q.fillRect(i * 64, 0, 64, h); } q.fillStyle = '#FFF3D6'; q.beginPath(); q.roundRect(130, 20, 252, 88, 18); q.fill(); q.fillStyle = '#2A2440'; q.font = `800 70px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('FRUIT', w / 2, 68); });
  mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }), { p: [0, 0.52, 0.355], to: g, cast: false });
  MELONS.forEach((m, i) => { m.position.set(-0.55 + (i % 3) * 0.5 + (i > 2 ? 0.2 : 0), 0.88 + (i > 2 ? 0.0 : 0), i > 2 ? -0.18 : 0.12); m.rotation.y = i * 0.7; g.add(m); }); return g; })();
// the office front: a wall with a doorway (the paperwork meets its lintel) and the sign OFFICE; Dill's little desk outside it
const OX = -2.6, OZ = -7.6, DOOR_H = 1.95;
const OFFICE = (() => { const g = grp(), m = soft(0x59A8F0), trim = soft(0xFFF9EC); const ww = 4.4, hh = 3.2, th = 0.28, dw = 1.0;
  rbox((ww - dw) / 2, hh, th, m, { p: [-(ww + dw) / 4, hh / 2, 0], to: g, rad: 0.04 }); rbox((ww - dw) / 2, hh, th, m, { p: [(ww + dw) / 4, hh / 2, 0], to: g, rad: 0.04 }); rbox(dw + 0.02, hh - DOOR_H, th, m, { p: [0, DOOR_H + (hh - DOOR_H) / 2, 0], to: g, rad: 0.03 });
  rbox(dw + 0.2, 0.1, th + 0.06, trim, { p: [0, DOOR_H + 0.05, 0], to: g, rad: 0.02 }); for (const s of [-1, 1]) rbox(0.1, DOOR_H, th + 0.06, trim, { p: [s * (dw / 2 + 0.05), DOOR_H / 2, 0], to: g, rad: 0.02 });
  const tx = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#FFF3D6'; q.fillRect(0, 0, w, h); q.fillStyle = PAL.ink; q.font = `800 84px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('OFFICE', w / 2, h / 2 + 4); });
  const b = signBoard(tx, { w: 1.6, h: 0.4 }); b.position.set(0, DOOR_H + 0.55, th / 2 + 0.06); g.add(b); const b2 = signBoard(tx, { w: 1.6, h: 0.4 }); b2.position.set(0, DOOR_H + 0.55, -th / 2 - 0.06); b2.rotation.y = PI; g.add(b2);
  rbox(ww + 0.1, 0.12, th + 0.1, trim, { p: [0, hh, 0], to: g, rad: 0.03 }); for (const s of [-1, 1]) { rbox(0.7, 0.8, 0.06, soft(0x8FD0F2, { roughness: 0.3 }), { p: [s * 1.45, 1.5, th / 2 + 0.01], to: g, rad: 0.015 }); rbox(0.84, 0.94, 0.05, trim, { p: [s * 1.45, 1.5, th / 2 + 0.002], to: g, rad: 0.015, cast: false }); }
  // inside: a plain cream back wall so the camera behind the doorway sees a room edge, not sky
  return g; })();
const DESK = (() => { const g = grp(), w = soft(0xA9703D, { roughness: 0.85 }); rbox(0.9, 0.05, 0.5, w, { p: [0, 0.74, 0], to: g, rad: 0.015 }); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) rbox(0.05, 0.74, 0.05, soft(0x7E5129), { p: [x, 0.37, z], to: g, rad: 0.01 });
  box(0.24, 0.004, 0.32, soft(0xFFF9EC), { p: [-0.08, 0.768, 0.02], r: [0, 0.15, 0], to: g, cast: false }); rbox(0.13, 0.02, 0.09, soft(0x2A2440), { p: [0.27, 0.775, 0.05], to: g, rad: 0.006 }); return g; })();
const STOOL = (() => { const g = grp(); cyl(0.2, 0.2, 0.05, soft(0x3F7F6A), { p: [0, 0.47, 0], to: g }, 18); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; rbox(0.04, 0.46, 0.04, soft(0x2E2F38), { p: [Math.cos(a) * 0.13, 0.23, Math.sin(a) * 0.13], to: g, rad: 0.01 }); } return g; })();
const STAMP = (() => { const g = grp(); cyl(0.028, 0.034, 0.03, soft(0xE04A3A), { p: [0, 0.015, 0], to: g }, 14); cyl(0.012, 0.012, 0.06, soft(0x7E5129), { p: [0, 0.06, 0], to: g }, 10); sph(0.024, soft(0x7E5129), { p: [0, 0.1, 0], to: g }, 12); return g; })();
const INK = (() => { const g = grp(); const tx = canvasTex(64, 64, (q) => { q.fillStyle = '#E04A3A'; q.beginPath(); q.arc(32, 32, 24, 0, PI * 2); q.lineWidth = 6; q.strokeStyle = '#E04A3A'; q.stroke(); q.font = '800 16px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('OK', 32, 33); });
  mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshBasicMaterial({ map: tx, transparent: true }), { r: [-PI / 2, 0, 0], to: g, cast: false }); return g; })();
const PROPS = [PILLOW, LUNCH, ...SHEETS, TOWER, APPLES, BOOKS, POT, CAKEBOX, TEAPOT, BISCUIT, CUP, STRAW, MELON, STAND, OFFICE, DESK, STOOL, STAMP, INK];

// ===================================================================================== faces
const MOOD = { dad: { brow: 0.4, smile: 0.0 }, mom: { smile: 0.2, brow: 0.3 }, brother: { lid: 0.35, smile: -0.05, brow: 0.0 }, kid: { smile: 0.2, brow: 0.5 }, sister: { smile: 0.4, brow: 0.5 }, gus: { smile: 0.45, lid: 0.3 }, pell: { smile: 0.4, brow: 0.4 },
  dill: { browIn: 0.6, brow: -0.2, smile: -0.15 }, n1: { smile: 0.05, brow: 0.2 }, n2: { smile: 0.15, brow: 0.4 }, n3: { brow: 0.4, smile: 0.05 } };
// a careful walker: small steps, arms out a little for balance, the head held level
const carry = (ph, o = {}) => walk(ph, 0.32, Object.assign({ armL: { f: 0.25 + 0.06 * Math.sin(ph), o: 0.5, e: 0.4 }, armR: { f: 0.25 - 0.06 * Math.sin(ph), o: 0.5, e: 0.4 } }, o));

// ===================================================================================== the wide square: frame 0 and the last frame (tau = t, or t - DUR)
// The town crosses the square with its loads on its heads; Mr. Dill in front under the swaying paper tower stops and steadies it with one finger; Mabel by the pole with a biscuit on her head.
const WALKERS = [['mom', -1.25, 2.3, 0.9, 0.25, APPLES], ['n1', 1.75, 1.5, -0.8, 0.24, BOOKS], ['n2', -0.75, 0.9, 0.6, 0.22, POT], ['pell', 2.0, 2.6, -0.7, 0.24, CAKEBOX], ['gus', -2.0, 0.4, 0.7, 0.18, TEAPOT], ['n3', 0.95, 0.2, -0.6, 0.22, PILLOW], ['kid', -0.95, 3.6, 0.45, 0.24, LUNCH]];
function dillWide(tau) { const sw = Math.sin(tau * 1.9), sway = 0.55 * sw + 0.25 * Math.sin(tau * 3.3), fix = 0.5 + 0.5 * Math.sin(tau * 1.9 - 0.9);
  const f = put('dill', 0.78, 3.25, -0.12, Object.assign({}, MOOD.dill, { look: [0.05, 0.35], head: [-0.02, 0.06, -0.03 * sway], brow: 0.5, browIn: 0.6, lid: blink(tau, 1.3) === 1 ? 1 : 0.18, armR: { f: 2.5, o: 0.25, e: 0.6 }, armL: { f: 0.3, o: 0.45, e: 0.3 },
    legL: { f: 0.05 * sw }, legR: { f: -0.05 * sw } }));
  onHead(f, TOWER.sway(sway * (1 - 0.4 * fix)), { tilt: 0.03 * sway }); f.reach('R', rel(f, -0.12, TOP.dill + f.h * 0.86 + 0.35, 0.02)); return f; }
function crowd(tau, skip = []) {
  WALKERS.forEach(([k, x0, z, ry, v, load], i) => { if (skip.includes(k)) return; const x = x0 + Math.sin(ry) * v * tau, zz = z + Math.cos(ry) * v * tau * 0.4, ph = tau * 5.2 + i * 1.3, f = put(k, x, zz, ry, Object.assign({}, MOOD[k], carry(ph), { look: [0, 0.1], lid: blink(tau, 0.5 + i * 0.37, 1.6 + i * 0.21) === 1 ? 1 : 0.2 }));
    onHead(f, load, { tilt: 0.03 * Math.sin(ph * 0.5) }); });
  const m = mabel(-0.75, 0.9, 0.35, { ...SIT, head: [0.06 * Math.sin(tau * 1.7), -0.05], tail: 0.6, wag: Math.sin(tau * 14) * 0.6, earUp: 0.5, lid: blink(tau, 0.8) === 1 ? 1 : 0.15 }); m.head.add(BISCUIT); BISCUIT.position.set(0, 0.105, 0.0); BISCUIT.rotation.set(0, 0.3, 0); BISCUIT.visible = true; }
function wide(tau) { crowd(tau); dillWide(tau); TW.pole.swing(tau, 1); fov(50); aim(cam, V(0.2, 1.45, 8.0 - 0.1 * tau), V(0.15, 2.35, 0)); paintTown(S, cam); }

const FN = {};
FN.S01 = (t) => wide(t);
FN.S13 = (t) => wide(t - DUR);
// Mr. Dill, close, under the tower: he looks up at it, then at us, mouth flat
FN.S02 = (t) => { const lk = after(t, EV.dillLook, 0.4), sway = 0.4 * Math.sin(t * 1.9) + 0.2 * Math.sin(t * 3.3);
  const f = put('dill', 0.78, 3.25, -0.12, Object.assign({}, MOOD.dill, { look: [lerp(0, 0, lk), lerp(0.85, 0, lk)], head: [0, lerp(0.12, 0.02, lk), -0.02 * sway], brow: lerp(0.9, 0.4, lk), browIn: 0.6, smile: -0.2, lid: blink(t, C.S02 + 1.1, EV.dillLook + 0.9) === 1 ? 1 : 0.16, armR: { f: 0.3, o: 0.4, e: 0.4 }, armL: { f: 0.3, o: 0.45, e: 0.3 } }));
  onHead(f, TOWER.sway(sway * 0.7), { tilt: 0.02 * sway });
  crowd(t + 2.0, ['pell', 'mom', 'kid', 'n1']);
  fov(40); const h = f.headPos(), k = ease(K(t, 'S02')); aim(cam, V(h.x + 0.06, h.y + 0.02, h.z + 1.75 - 0.12 * k), V(h.x, h.y - 0.12, h.z)); paintTown(S, cam); };
// the pole: in this town the comments write the laws; LAW 5 drops onto the pole with two knocks; Mabel the mayor sits at its foot with a biscuit on her head; "today, the mayor picked it"
FN.S03 = (t) => { const k1 = EV.knock1, k2 = EV.knock2; let dy = 0, tilt = 0; if (t < k1) dy = 3.2 * (1 - seg(t, C.S03 + 1.6, k1) ** 2); else if (t < k2) dy = 0.26 * Math.sin(PI * seg(t, k1, k2)); else tilt = 0.035 * decay(t, k2, 38, 9);
  TW.pole.signs[0].position.z = 0.16 + (dy > 0.3 ? 0.3 : dy); TW.pole.place(0, dy, tilt + (t < k2 ? 0.03 * decay(t, k1, 38, 9) : 0)).swing(t, 1 + 1.6 * Math.exp(-Math.max(0, t - k1) * 2));
  const proud = after(t, EV.mayor - 0.1, 0.4);
  const m = mabel(0.4, 1.55, -0.1, { ...SIT, head: [0.05 * Math.sin(t * 1.3), lerp(-0.45, 0.05, proud)], tail: 0.6 + 0.3 * proud, wag: Math.sin(t * 15) * (0.4 + 0.5 * proud), earUp: 0.4 + 0.6 * proud, lid: blink(t, C.S03 + 0.9, EV.picked + 0.5) === 1 ? 1 : 0.15 });
  m.head.add(BISCUIT); BISCUIT.position.set(0, 0.105, 0.0); BISCUIT.rotation.set(0, 0.3, 0); BISCUIT.visible = true;
  const a = put('n1', -1.6, 2.6, 0.35, { look: [0, 0.35], head: [0, 0.25], smile: 0.1 }); onHead(a, BOOKS);
  const b = put('n2', 1.5, 2.2, -0.35, { look: [0, 0.4], head: [0, 0.28], smile: 0.1 }); onHead(b, POT);
  fov(40); const sh = 0.02 * decay(t, k1, 50, 12) + 0.02 * decay(t, k2, 50, 12), k = ease(K(t, 'S03')), dn = ease(seg(t, EV.knock2 + 0.3, EV.mayor + 0.6));
  aim(cam, vlerp(V(0, 3.2 + sh, 8.4), V(0, 3.4 + sh, 7.5), k).add(V(0.35 * dn, -2.35 * dn, -2.4 * dn)), V(0.35 * dn, lerp(3.7, 0.75, dn) + sh, lerp(0, 1.4, dn))); paintTown(S, cam); };
// the chorus under the sign: "The dog has spoken." Each with a load on the head; at "spoken" they nod once together and the loads wobble.
const ROWS = [['dad', -1.05, 2.9, APPLES], ['gus', -0.35, 2.9, TEAPOT], ['mom', 0.35, 2.9, CAKEBOX], ['pell', 1.05, 2.9, BOOKS], ['kid', -0.72, 3.8, LUNCH], ['sister', 0, 3.85, POT], ['brother', 0.72, 3.8, PILLOW]];
const sing = (t) => pulse(t, EV.spoken - 0.62, 0.95);
FN.S04 = (t) => { const s = sing(t), nod = pulse(t, EV.spokenEnd - 0.05, 0.45); TW.pole.swing(t, 1.2);
  ROWS.forEach(([k, x, z, load], i) => { const f = put(k, x, z, 0, { look: [0, 0], lid: 0.32, brow: -0.1, smile: -0.05, gape: 0.6 * s * (0.6 + 0.4 * Math.abs(Math.sin(t * 17 + i))), round: 0.3, head: [0, -0.22 * nod, 0] });
    const wob = 0.12 * decay(t, EV.spokenEnd + 0.15, 22, 4) * (i % 2 ? 1 : -1); onHead(f, load, { tilt: wob }); });
  const m = mabel(-1.75, 3.4, 0.2, { ...SIT, head: [0, -0.1 * nod], tail: 0.6, wag: Math.sin(t * 14) * 0.6, earUp: 0.6, lid: 0.15 }); m.head.add(BISCUIT); BISCUIT.position.set(0, 0.105, 0); BISCUIT.visible = true;
  fov(46); shot(ease(K(t, 'S04')), V(0, 2.1, 9.7), V(0, 2.12, 9.35), V(0, 2.95, 3.3)); paintTown(S, cam); };
// GAG 1: Mr. Dill reached the office door; the paperwork did not fit through. The camera stands inside, behind the doorway, looking out: Dill walks up, the tower meets the lintel, sways, he steps back.
function office() { place(OFFICE, OX, 0.05, OZ, 0); }
FN.S05 = (t) => { office(); const t0 = C.S05, arrive = EV.bump - 0.05, u = seg(t, t0, arrive), back = after(t, EV.back + 0.1, 0.6);
  const z = lerp(OZ + 3.2, OZ + 0.52, ease(u)) + 0.3 * back, walking = t < arrive, ph = t * 5.4, bump = t > EV.bump ? decay(t, EV.bump, 20, 3.5) : 0;
  const f = put('dill', OX + 0.02, z, PI, Object.assign({}, MOOD.dill, walking ? carry(ph) : { armL: { f: 0.3, o: 0.45, e: 0.3 }, armR: { f: 0.3, o: 0.45, e: 0.3 } },
    { look: [0, t > EV.bump + 0.3 ? 0.0 : 0.5], head: [0, 0.05 + 0.06 * bump, 0], brow: 0.4 + 0.6 * pulse(t, EV.bump, 0.8), wide: 0.5 * pulse(t, EV.bump, 0.7), browIn: 0.6, smile: -0.2, lid: blink(t, t0 + 1.2, EV.back + 1.0) === 1 ? 1 : 0.15 }));
  // the tower stands taller than the doorway: its upper part is pushed back at the lintel and sways
  onHead(f, TOWER.sway(walking ? 0.15 * Math.sin(t * 2.2) : -0.7 * bump, walking ? 0 : Math.abs(bump)), { tilt: walking ? 0.02 * Math.sin(t * 2.2) : -0.06 * bump, rx: t > EV.bump ? -0.05 - 0.12 * Math.abs(bump) : 0 });
  if (t > EV.bump) SHEETS.forEach((m, i) => { const u = t - EV.bump - i * 0.12; if (u < 0) return; S.add(m); m.visible = true; const y = Math.max(0.07, 2.05 - 0.55 * u - 0.1 * u * u);
    m.position.set(OX + [-0.42, -0.3, 0.3, 0.42, -0.36][i] + 0.04 * Math.sin(u * 4 + i), y, OZ + 0.36 + 0.05 * i + 0.1 * Math.sin(u * 3 + i)); m.rotation.set(y > 0.08 ? 0.6 * Math.sin(u * 5 + i) : -PI / 2, i, y > 0.08 ? 0.5 * Math.cos(u * 4 + i) : 0); });
  fov(48); const k = ease(K(t, 'S05')); aim(cam, V(OX - 0.1 + 0.08 * k, 1.25, OZ - 2.2 + 0.1 * k), V(OX, 1.75, OZ + 2.5)); paintTown(S, cam); };
// GAG 1, payoff: he works outside now: Dill on a stool at a little desk in front of the doorway, the tower still on his head, stamping one sheet, content
const DESKZ = OZ + 1.15;
const DX = OX + 1.15;
FN.S06 = (t) => { office(); place(DESK, DX, 0.05, DESKZ + 0.1, 0); place(STOOL, DX, 0.05, DESKZ - 0.38, 0);
  const st = (((t - C.S06 - 0.35) % 0.9) + 0.9) % 0.9, down = st < 0.18 ? Math.sin(PI * st / 0.18) : 0, nInk = Math.floor((t - C.S06 - 0.35) / 0.9) + 1;
  const f = put('dill', DX, DESKZ - 0.38, 0, seated(Object.assign({}, MOOD.dill, { look: [0.0, lerp(-0.6, 0.0, after(t, EV.outside + 0.4, 0.35))], head: [0, lerp(-0.25, 0, after(t, EV.outside + 0.4, 0.35))], smile: 0.25, browIn: 0.1, brow: 0.3, lid: blink(t, C.S06 + 1.5) === 1 ? 1 : 0.2 })), 0.5 - Z.dill.legLen + 0.02);
  onHead(f, TOWER.sway(0.08 * Math.sin(t * 1.6)), {});
  const sp = V(DX + 0.12, 0.84 + 0.06 * (1 - down) + 0.02, DESKZ + 0.12); place(STAMP, sp.x, sp.y - 0.05, sp.z); f.reach('R', sp.clone().add(V(0, 0.08, -0.02)));
  if (nInk > 0) { place(INK, DX - 0.03, 0.05 + 0.772, DESKZ + 0.13); INK.rotation.set(0, 0.15, 0); INK.visible = true; }
  fov(46); const k = ease(K(t, 'S06')); aim(cam, V(OX + 0.9, 1.2, DESKZ + 4.2 - 0.2 * k), V(OX + 0.8, 1.12, DESKZ)); paintTown(S, cam); };
// GAG 2: Old Gus on the bench, a steaming cup and saucer on his head: he looks up at it; he cannot get it to his mouth
const GB = V(-5.2, 0.05, 1.6), GRY = 0.5;
const gusSeat = () => { const f = put('gus', GB.x + Math.sin(GRY) * 0.05, GB.z + Math.cos(GRY) * 0.05, GRY, seated(Object.assign({}, MOOD.gus)), 0.5 - Z.gus.legLen + 0.01); return f; };
FN.S07 = (t) => { const up = after(t, EV.reach - 0.2, 0.4);
  const f = gusSeat(); f.pose(seated(Object.assign({}, MOOD.gus, { look: [0, lerp(0.2, 0.95, up)], head: [0, 0.04 * up, 0], smile: lerp(0.4, 0.0, up), brow: lerp(0.3, 0.9, up), lid: blink(t, C.S07 + 0.5) === 1 ? 1 : 0.2,
    armL: { f: 0.35, o: 0.3, e: 1.1 }, armR: { f: 0.35 + 0.9 * up, o: 0.3 + 0.3 * up, e: 1.1 + 0.6 * up }, shrug: up * 0.5 })));
  onHead(f, CUP, {}); CUP.steam(t);
  fov(38); const k = ease(K(t, 'S07')); f.root.updateMatrixWorld(true); const h = f.headPos(); aim(cam, V(h.x + Math.sin(GRY) * 2.9 + 0.1, h.y + 0.05, h.z + Math.cos(GRY) * 2.9 - 0.12 * k), V(h.x, h.y - 0.22, h.z)); paintTown(S, cam); };
// GAG 2, payoff: so he found a very long straw: red and white, from the cup up, over and down to his mouth; he sips, eyes shut, happy
FN.S08 = (t) => { const sip = after(t, EV.sip, 0.3);
  const f = gusSeat(); f.pose(seated(Object.assign({}, MOOD.gus, { look: [0, 0], head: [0.04 * Math.sin(t * 1.2), 0.02, 0.03], smile: 0.35 + 0.35 * sip, joy: sip > 0.5 ? 1 : 0, lid: sip > 0.5 ? 1 : 0.25, round: 0.35 * (1 - sip) + 0.2, brow: 0.5,
    armL: { f: 0.35, o: 0.3, e: 1.1 }, armR: { f: 0.35, o: 0.3, e: 1.1 } })));
  onHead(f, CUP, {}); CUP.steam(t); f.root.updateMatrixWorld(true); CUP.updateMatrixWorld(true);
  const a = CUP.localToWorld(V(0.01, 0.07, 0.0)), mo = f.mouthPos(), fw = V(Math.sin(GRY), 0, Math.cos(GRY)), sd = V(Math.cos(GRY), 0, -Math.sin(GRY));
  const sx = (v) => sd.clone().multiplyScalar(v), fx = (v) => fw.clone().multiplyScalar(v);
  straw([a, a.clone().add(V(0, 0.2, 0)), a.clone().add(V(0, 0.3, 0)).add(sx(0.14)), a.clone().add(V(0, 0.2, 0)).add(sx(0.3)), V(0, mo.y + 0.12, 0).add(V(a.x, 0, a.z)).add(sx(0.33)).add(fx(0.08)),
    mo.clone().add(sx(0.2)).add(fx(0.14)), mo.clone().add(sx(0.06)).add(fx(0.08)), mo.clone().add(fx(0.005))]);
  if (t > EV.sip) { const k = (t - EV.sip) * 0.8 % 1; } // the tea goes down a little
  fov(40); const k = ease(K(t, 'S08')); const h = f.headPos(); aim(cam, V(h.x + Math.sin(GRY) * 2.9 + 0.35, h.y + 0.1, h.z + Math.cos(GRY) * 2.9 - 0.1 * k), V(h.x + 0.06, h.y - 0.12, h.z)); paintTown(S, cam); };
// THE LOOPHOLE: the kid bought the biggest watermelon in town; it would not go on her head (she lifts it to her chin, it wobbles, she sets it down)
const FX = 3.4, FZ = 3.0;                      // the fruit stand, in the square's south-east, facing the camera
const KID0 = V(FX - 0.35, 0, FZ + 0.75), BRO0 = V(FX + 0.55, 0, FZ + 0.85);
FN.S09 = (t) => { place(STAND, FX, 0.05, FZ, -0.15);
  const lift = after(t, EV.lift - 0.1, 0.55) * (1 - after(t, EV.setDown - 0.15, 0.5)), wob = lift * 0.1 * Math.sin(t * 9), hug = after(t, EV.melon - 0.4, 0.4);
  const f = put('kid', KID0.x, KID0.z, -0.15, Object.assign({}, MOOD.kid, { look: [0.1 * Math.sin(t * 1.7), lerp(-0.1, 0.25, lift)], head: [0.06 * Math.sin(t * 1.3), lerp(-0.08, 0.2, lift), 0.03 * Math.sin(t * 2.1)], smile: lerp(0.6, -0.1, lift), brow: lerp(0.6, 1.0, lift), browIn: 0.6 * lift, squint: 0.5 * lift, lid: blink(t, C.S09 + 0.8) === 1 ? 1 : 0.15,
    lean: -0.05 * lift, drop: -0.03 * lift, legL: { f: 0.1 * lift, k: 0.15 * lift }, legR: { f: 0.1 * lift, k: 0.15 * lift } }));
  f.root.updateMatrixWorld(true); const chest = rel(f, 0, f.h * 0.5, 0.3), chin = rel(f, wob, f.h * 0.78, 0.26), p = vlerp(chest, chin, lift);
  if (t < EV.melon - 0.4) { STAND.updateMatrixWorld(true); }
  place(MELON, p.x, p.y, p.z); MELON.rotation.set(0, 0, wob * 2); MELON.scale.setScalar(1); f.reach('L', p.clone().add(rel(f, 0.17, 0, 0).sub(rel(f, 0, 0, 0)))); f.reach('R', p.clone().add(rel(f, -0.17, 0, 0).sub(rel(f, 0, 0, 0))));
  const b = put('brother', BRO0.x, BRO0.z, -0.35, Object.assign({}, MOOD.brother, { look: [-0.4, 0.0], head: [-0.25, 0.0, 0], lid: blink(t, C.S09 + 2.2) === 1 ? 1 : 0.35, armL: { f: 0.05, o: 0.12 }, armR: { f: 0.05, o: 0.12 } }));
  fov(40); const u9 = K(t, 'S09'), k = 0.35 * u9 + 0.65 * ease(u9); aim(cam, V(FX - 0.12 + 0.06 * u9, 1.3, FZ + 4.5 - 0.4 * k), V(FX - 0.12, 1.05, FZ + 0.6)); paintTown(S, cam); };
// so she asked her brother to bend down: he crouches, she rolls it up onto his head, he straightens, stiff
FN.S10 = (t) => { place(STAND, FX, 0.05, FZ, -0.15);
  const cr = after(t, EV.asked - 0.15, 0.55) * (1 - after(t, EV.down + 0.05, 0.6)), on = after(t, EV.asked + 0.5, 0.9);
  MELONS.forEach((m) => (m.visible = false));
  const b = put('brother', FX + 0.36, BRO0.z - 0.1, -0.55, Object.assign({}, MOOD.brother, { lean: 0.22 * cr, drop: -0.72 * cr, legL: { f: 1.4 * cr, k: 2.1 * cr }, legR: { f: 1.4 * cr, k: 2.1 * cr }, look: [-0.3 * cr, 0.3 * cr], head: [-0.2 * cr, 0.18 * cr, 0],
    smile: -0.15, brow: lerp(0.0, 0.5, on), lid: 0.35, armL: { f: 0.3 + 0.3 * cr, o: 0.25, e: 0.5 }, armR: { f: 0.3 + 0.3 * cr, o: 0.25, e: 0.5 } }));
  b.root.updateMatrixWorld(true); b.head.updateMatrixWorld(true);
  const f = put('kid', FX - 0.32, KID0.z, 0.45, Object.assign({}, MOOD.kid, { look: [0.5, 0.1], head: [0.35, 0.05, 0], smile: 0.5 + 0.3 * on, brow: 0.7, lid: 0.15, lean: -0.04 * on }));
  f.root.updateMatrixWorld(true); const hold = rel(f, 0, f.h * 0.55, 0.3);
  if (on < 1) { const top = b.head.localToWorld(V(0, TOP.brother + 0.19, 0)), p = vlerp(hold, top, on); p.y += 0.08 * Math.sin(PI * on); place(MELON, p.x, p.y, p.z); MELON.rotation.set(0, 0, 0); MELON.scale.setScalar(1);
    f.reach('L', p.clone().add(V(0.15, -0.04, 0))); f.reach('R', p.clone().add(V(-0.15, -0.04, 0))); }
  else { onHead(b, MELON, { y: 0.19 }); MELON.scale.setScalar(1); f.pose(Object.assign({}, MOOD.kid, { look: [0.4, 0.1], head: [0.3, 0.05, 0], smile: 0.8, joy: 0, brow: 0.8, lid: 0.15, armL: { f: 0.1, o: 0.15 }, armR: { f: 0.1, o: 0.15 } })); }
  fov(40); const k = ease(K(t, 'S10')); aim(cam, V(FX + 0.02, 0.98, FZ + 4.5 - 0.25 * k), V(FX + 0.02, 0.8, FZ + 0.7)); paintTown(S, cam); };
// THE LINE OF THE DAY: "NOBODY SAID WHOSE HEAD." large; the voice silent 1.5 s; the brother stiff under the watermelon, the kid beside him, hands free, grins at us (share moment)
FN.S11 = (t) => { place(STAND, FX, 0.05, FZ, -0.15); MELONS.forEach((m) => (m.visible = false)); const g = after(t, EV.grin, 0.35);
  const b = put('brother', BRO0.x - 0.35, BRO0.z - 0.05, -0.1, Object.assign({}, MOOD.brother, { look: [0, 0.05], head: [0, 0.0, 0.01 * Math.sin(t * 2)], smile: -0.2, brow: 0.6, browIn: 0.3, lid: blink(t, EV.line + 2.2) === 1 ? 1 : 0.35, armL: { f: 0.05, o: 0.08 }, armR: { f: 0.05, o: 0.08 } }));
  onHead(b, MELON, { y: 0.19, tilt: 0.02 * Math.sin(t * 2) }); MELON.scale.setScalar(1);
  const f = put('kid', KID0.x + 0.05, KID0.z - 0.05, 0.08, Object.assign({}, MOOD.kid, { look: [0, 0.05], head: [0.03 * Math.sin(t * 3), 0.05, 0.05 * g], smile: 0.5 + 0.45 * g, brow: 0.6 + 0.4 * g, lid: 0.15, joy: 0,
    armL: { f: 0.7 * g, o: 0.9 * g, e: 0.6 * g }, armR: { f: 0.7 * g, o: 0.9 * g, e: 0.6 * g } }));
  fov(40); const k = ease(K(t, 'S11')); aim(cam, V(FX - 0.15, 1.45, FZ + 4.6 - 0.2 * k), V(FX - 0.15, 1.5, FZ + 0.7)); paintTown(S, cam);
  return () => { const a = eout(seg(t, EV.line - 0.02, EV.line + 0.25)) * (1 - seg(t, EV.lineEnd - 0.15, EV.lineEnd + 0.05)); if (a <= 0) return; const fs = 118; ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${fs}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.translate(W / 2, 250); ctx.scale(0.92 + 0.08 * a, 0.92 + 0.08 * a);
    [['NOBODY SAID', -fs * 0.6], ['WHOSE HEAD.', fs * 0.6]].forEach(([l, y]) => { ctx.strokeStyle = '#241E3A'; ctx.lineWidth = fs * 0.23; ctx.strokeText(l, 0, y); ctx.fillStyle = '#FFD84A'; ctx.fillText(l, 0, y); }); ctx.restore(); }; };
// She walked home with empty hands: the kid skips toward us swinging her empty arms; the brother follows, balancing the watermelon
FN.S12 = (t) => { const u = t - C.S12, ph = u * 6.2;
  const f = put('kid', 1.6 - 0.1 * u, 2.4 + 0.55 * u, 0.15, Object.assign({}, MOOD.kid, walk(ph, 0.55, { armL: { f: 0.9 * Math.sin(ph), o: 0.3, e: 0.2 }, armR: { f: -0.9 * Math.sin(ph), o: 0.3, e: 0.2 } }), { look: [0, 0], smile: 0.9, brow: 0.7, lid: blink(t, C.S12 + 1.3) === 1 ? 1 : 0.15 }));
  f.root.position.y = 0.05 * Math.abs(Math.sin(ph));
  const b = put('brother', 2.5 - 0.1 * u, 1.0 + 0.42 * u, 0.12, Object.assign({}, MOOD.brother, carry(u * 4.4), { look: [0, 0.15], head: [0, 0.02, 0.02 * Math.sin(u * 2.2)], smile: -0.2, brow: 0.5, lid: 0.35 }));
  onHead(b, MELON, { y: 0.19, tilt: 0.03 * Math.sin(u * 2.2) }); MELON.scale.setScalar(1);
  fov(42); const k = ease(K(t, 'S12')); aim(cam, V(1.9, 1.45, 7.6 + 0.4 * k), V(1.9, 1.25, 2.4 + 0.6 * k)); paintTown(S, cam); };
// the handoff over the wide: Top comment writes Law 6 (gone before the last frame, so the film loops)
function handoff(t) { const a = eout(seg(t, EV.hand + 0.05, EV.hand + 0.3)) * (1 - seg(t, DUR - 0.5, DUR - 0.25)); if (a <= 0) return; const y = 1500 + (1 - a) * 30, parts = [['Top comment writes ', '#FFFFFF'], ['Law ' + TW.pole.next, '#FFD84A']];
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 66px "${SANS}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const ws = parts.map((p) => ctx.measureText(p[0]).width), tw = ws[0] + ws[1], x0 = W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(36,30,58,0.9)'; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.fill(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.stroke();
  let x = x0; parts.forEach((p, i) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, y + 3); x += ws[i]; }); ctx.restore(); }

for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const f of [...Z.all]) if (f.root.parent) f.root.parent.remove(f.root); for (const f of Z.people) { f.legs(true); f.root.position.y = 0; f.root.visible = true; } for (const o of [...PROPS, ...MELONS]) drop(o);
  STAND.add(...MELONS.slice(3)); MELONS.slice(3).forEach((m, i) => { m.scale.setScalar(0.62); m.position.set(-0.5 + i * 0.5, 0.92, -0.12); m.rotation.y = i * 0.7; m.visible = true; });
  TW.light(0); TW.pole.place(0, 0, 0).swing(t, 1); TW.pole.signs[0].position.z = 0.16;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);
  finishTown(t, { overlay: () => { if (post) post(); handoff(t); } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
