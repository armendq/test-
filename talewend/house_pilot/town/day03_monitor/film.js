// YOU RUN THIS TOWN, Day 3: LAW 3, "Everyone must own a small monitor.", by @redheadhar29 (a real YouTube comment under Day 2). Fiction: an invented town.
// window.frame(t) paints one frame onto #out. Every shot is keyed to the word times of the voice through cuts.json (written by cuts.py from words.json).
// Y17: ONE law per film. The pole carries only today's sign and the empty sign for Law 4; no citizen carries an earlier law's prop. Calm camera, 13 shots.
// New today: small monitors (a screen with a stand), Old Gus's huge one, Mr. Dill's ruler with a SMALL zone, Dad's stamp-sized monitor, the enormous
// magnifying glass, the small monitor lizard, the town form for MONITOR and SMALL. Last frame = frame 0.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, PI, SANS, T as PAL,
  TOWNCAST, citizens, walk, give, drop, blink, signBoard, buildTown, paintTown, setCaps, finishTown } from '../kit/town.js';
await Promise.all([document.fonts.load('800 100px "Inter"'), document.fonts.load('italic 700 56px "Inter"'), document.fonts.load('700 40px "Inter"')]); await document.fonts.ready;
const ALL = (await (await fetch('../laws.json')).json()).laws, LAW = ALL.find((l) => l.day === 3), CU = await (await fetch('./cuts.json')).json();
setCaps(await (await fetch('./captions.json')).json());
const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
const K = (t, n) => seg(t, C[n], NEXT[n]), U = (t, n) => t - C[n];
const cam = camera(40), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k));
const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
const decay = (t, at, f = 30, r = 9) => (t > at ? Math.sin((t - at) * f) * Math.exp(-(t - at) * r) : 0);
// ONE law on the pole (Y17): the town is built from today's law alone, so the pole shows LAW 3 and the empty LAW 4 sign, nothing older.
const TW = buildTown([LAW]), S = TW.scene, Z = citizens();
const orbit = (f, dist, yaw = 0, dy = 0, o = {}) => { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw; aim(cam, V(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist), h.clone().add(o.off ?? V(0, -0.04, 0))); };
const rel = (f, x, y, z) => { f.root.updateMatrixWorld(true); return f.root.localToWorld(V(x, y, z)); };
const put = (k, x, z, ry = 0, pose = {}) => { const f = Z[k]; S.add(f.root); f.at(x, 0, z, ry).pose(pose); return f; };
const wpos = (o) => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)); };

// ===================================================================================== the sign: the credit with a comment bubble (both reviewers: show the winning comment from frame 0)
const signTex3 = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#E04A3A'; g.fillRect(0, 0, w, 120); g.fillStyle = '#FFFFFF'; g.font = `800 92px "${SANS}"`; g.fillText('LAW ' + LAW.n, w / 2, 64);
  g.fillStyle = PAL.ink; LAW.sign.forEach((l, i) => { let s = 86; g.font = `800 ${s}px "${SANS}"`; while (g.measureText(l).width > w - 60 && s > 40) { s -= 4; g.font = `800 ${s}px "${SANS}"`; } g.fillText(l, w / 2, 205 + (i - 1) * 86 * 1.08 + 40); });
  g.font = `italic 700 54px "${SANS}"`; const cw = g.measureText(LAW.credit).width, bx = w / 2 - cw / 2 - 44; g.fillStyle = '#7A4A2A'; g.fillText(LAW.credit, w / 2 + 22, 458);
  g.fillStyle = '#E04A3A'; g.beginPath(); g.roundRect(bx - 30, 430, 64, 46, 12); g.fill(); g.beginPath(); g.moveTo(bx - 18, 470); g.lineTo(bx - 26, 490); g.lineTo(bx - 4, 474); g.fill();
  g.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(bx - 14 + i * 16, 453, 4.5, 0, PI * 2); g.fill(); } });
{ const f = TW.pole.signs[0].userData.face; f.material.map = signTex3; f.material.needsUpdate = true; }

// ===================================================================================== props of Day 3
// screens: simple pictures of our own (no logo, no known wallpaper, no interface)
const SCR = {};
const scr = (kind, draw) => (SCR[kind] = canvasTex(320, 200, draw));
scr('pulse', (g, w, h) => { g.fillStyle = '#123A4A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5CF2A0'; g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); [[0.04, 0.56], [0.3, 0.56], [0.38, 0.32], [0.47, 0.84], [0.56, 0.18], [0.64, 0.62], [0.72, 0.56], [0.96, 0.56]].forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.stroke(); });
scr('bars', (g, w, h) => { ['#F4F4F4', '#F2D04A', '#4FD3D9', '#5BC85A', '#D45ACF', '#E2483D', '#3C5BD6'].forEach((c, i) => { g.fillStyle = c; g.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.74); }); g.fillStyle = '#26262E'; g.fillRect(0, h * 0.74, w, h * 0.26); });
scr('sun', (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E8EF0'); gr.addColorStop(1, '#BFE4FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFD84A'; g.beginPath(); g.arc(w * 0.7, h * 0.36, h * 0.2, 0, PI * 2); g.fill(); g.fillStyle = '#FFFFFF'; [[0.28, 0.62, 0.13], [0.4, 0.58, 0.16], [0.52, 0.64, 0.12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x * w, y * h, r * h, 0, PI * 2); g.fill(); }); });
scr('fish', (g, w, h) => { g.fillStyle = '#2F7FD8'; g.fillRect(0, 0, w, h); g.fillStyle = '#FF9F3A'; g.beginPath(); g.ellipse(w * 0.46, h * 0.5, w * 0.2, h * 0.22, 0, 0, PI * 2); g.fill(); g.beginPath(); g.moveTo(w * 0.64, h * 0.5); g.lineTo(w * 0.82, h * 0.3); g.lineTo(w * 0.82, h * 0.7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w * 0.36, h * 0.45, h * 0.06, 0, PI * 2); g.fill(); g.fillStyle = '#1E1E28'; g.beginPath(); g.arc(w * 0.35, h * 0.45, h * 0.03, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; [[0.18, 0.3], [0.14, 0.2]].forEach(([x, y]) => { g.beginPath(); g.arc(x * w, y * h, h * 0.035, 0, PI * 2); g.fill(); }); });
scr('heart', (g, w, h) => { g.fillStyle = '#FFE1EC'; g.fillRect(0, 0, w, h); g.fillStyle = '#F2486A'; g.beginPath(); const x = w / 2, y = h * 0.4, s = h * 0.3; g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.6, y - s * 0.2, x, y + s); g.fill(); });
scr('star', (g, w, h) => { g.fillStyle = '#6A4AC8'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFD84A'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? h * 0.15 : h * 0.36; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); });
scr('bubble', (g, w, h) => { g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, w, h); g.fillStyle = '#E04A3A'; g.beginPath(); g.roundRect(w * 0.2, h * 0.14, w * 0.6, h * 0.56, 26); g.fill(); g.beginPath(); g.moveTo(w * 0.32, h * 0.66); g.lineTo(w * 0.27, h * 0.9); g.lineTo(w * 0.47, h * 0.69); g.fill(); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * (0.38 + i * 0.12), h * 0.42, h * 0.06, 0, PI * 2); g.fill(); } });
const KINDS = ['pulse', 'bars', 'sun', 'fish', 'heart', 'star'];
// a monitor: bezel, a glowing screen (unlit material), neck and foot. Origin at the screen centre, screen facing +z, upright.
function monitor(w, kind, o = {}) { const h = w * 0.62, d = Math.max(0.016, w * 0.05), g = grp(), fm = soft(o.col ?? 0x2B2E3A, { roughness: 0.45 });
  rbox(w, h, d, fm, { to: g, rad: Math.min(0.025, w * 0.05) });
  const sm = new THREE.MeshBasicMaterial({ map: SCR[kind] }); mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.84), sm, { p: [0, 0.004 * w, d / 2 + 0.0015], to: g, cast: false });
  if (o.stand !== false) { rbox(w * 0.11, h * 0.34, d * 0.8, fm, { p: [0, -h * 0.62, -d * 0.25], to: g, rad: Math.min(0.01, w * 0.02) }); rbox(w * 0.44, Math.max(0.012, d * 0.7), w * 0.24, fm, { p: [0, -h * 0.79, -d * 0.1], to: g, rad: Math.min(0.01, w * 0.02) }); }
  g.userData = { w, h, d, sm, foot: h * 0.79 + Math.max(0.012, d * 0.7) / 2 }; g.show = (k) => { sm.map = SCR[k]; return g; }; return g; }
// every citizen owns one small monitor (Y17: today's law only)
const MK = ['dad', 'mom', 'brother', 'kid', 'sister', 'gus', 'pell', 'dill', 'n1', 'n2', 'n3'], MON = {};
MK.forEach((k, i) => (MON[k] = monitor(k === 'mom' ? 0.3 : 0.34, KINDS[i % KINDS.length])));
const HUGE = monitor(1.6, 'sun', { col: 0x34384A });                    // Old Gus's biggest one
const TINY = monitor(0.07, 'fish', { stand: false });                    // Dad's: the smallest in town
// hold a monitor in front of the chest with both hands, screen to the front (or turned by yaw)
function hold(f, m, o = {}) { const y = o.y ?? f.h * 0.63, z = o.z ?? 0.3, x = o.x ?? 0; S.add(m); m.position.copy(rel(f, x, y, z)); m.rotation.set(o.tilt ?? -0.08, f.root.rotation.y + (o.yaw ?? 0), 0); m.visible = true; m.updateMatrixWorld(true);
  const { w, h } = m.userData; if (o.hands !== false) { f.reach('L', m.localToWorld(V(-w * 0.5, -h * 0.2, 0.0))); f.reach('R', m.localToWorld(V(w * 0.5, -h * 0.2, 0.0))); } return m; }
// Gus holds his huge monitor over his head
function overhead(f, m, lift = 1) { S.add(m); const { h } = m.userData; m.position.copy(rel(f, 0, f.h + 0.12 + h * 0.5 * lift + 0.02, 0.08)); m.rotation.set(-0.06, f.root.rotation.y, 0); m.visible = true; m.updateMatrixWorld(true);
  f.reach('L', m.localToWorld(V(-0.5, -h * 0.5, 0))); f.reach('R', m.localToWorld(V(0.5, -h * 0.5, 0))); return m; }
// stand a monitor on the ground (its foot on the paving)
const standAt = (m, x, z, ry = 0) => { S.add(m); m.position.set(x, 0.05 + m.userData.foot, z); m.rotation.set(0, ry, 0); m.visible = true; return m; };

// Mr. Dill's ruler: yellow, centimetre ticks, the first ten centimetres a green zone marked SMALL
const RULER = (() => { const L = 1.0, g = grp(), tx = canvasTex(1024, 96, (q, w, h) => { q.fillStyle = '#F7C948'; q.fillRect(0, 0, w, h); const zw = (0.1 / L) * w; q.fillStyle = '#3FBF5A'; q.fillRect(0, 0, zw, h);
    q.fillStyle = '#FFFFFF'; q.font = `800 30px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('SMALL', zw / 2, h * 0.62); q.fillStyle = PAL.ink;
    for (let c = 0; c <= 100; c++) { const x = (c / (L * 100)) * w; q.fillRect(x - 1.5, 0, 3, c % 10 === 0 ? 40 : c % 5 === 0 ? 28 : 16); } q.font = `700 22px "${SANS}"`; for (let c = 20; c <= 90; c += 10) q.fillText(String(c), (c / (L * 100)) * w, 62); });
  rbox(L, 0.075, 0.008, soft(0xD9A92E), { to: g, rad: 0.003 }); mesh(new THREE.PlaneGeometry(L * 0.995, 0.072), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), { p: [0, 0, 0.0052], to: g, cast: false });
  g.userData.L = L; return g; })();
// clipboard and stamp (paperwork), and the town form for today's law
const clip = (() => { const g = grp(); rbox(0.26, 0.36, 0.015, soft(0x8A5A32), { to: g, rad: 0.008 }); rbox(0.23, 0.32, 0.004, soft(0xFFFDF4), { p: [0, -0.005, 0.01], to: g, rad: 0.002, cast: false }); for (let i = 0; i < 5; i++) box(0.17, 0.008, 0.002, soft(0x8A93B8), { p: [0, 0.09 - i * 0.045, 0.014], to: g, cast: false }); return g; })();
const stamp = (() => { const g = grp(); cyl(0.022, 0.03, 0.09, soft(0x6B4A33), { p: [0, 0, 0.1], r: [PI / 2, 0, 0], to: g }, 12); rbox(0.13, 0.07, 0.04, soft(0x3A2A20), { p: [0, 0, 0.035], to: g, rad: 0.008 });
  rbox(0.1, 0.1, 0.1, soft(0xE6BC9C), { p: [0, 0, 0.15], to: g, rad: 0.025 }); rbox(0.115, 0.115, 0.5, soft(0x5A6FA8), { p: [0, 0, 0.45], to: g, rad: 0.02 }); rbox(0.125, 0.125, 0.04, soft(0x48598A), { p: [0, 0, 0.215], to: g, rad: 0.015 }); return g; })();
function formTex(stampText) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5A6FA8'; g.fillRect(0, 0, w, 96); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 58px "${SANS}"`; g.fillText('TOWN FORM', w / 2, 52);
  g.fillStyle = PAL.ink; g.textAlign = 'left'; g.font = `700 38px "${SANS}"`; g.fillText('NAME:', 40, 140); g.font = `800 58px "${SANS}"`; g.fillText('BROTHER', 166, 142); g.fillRect(40, 182, w - 80, 5);
  [['MONITOR', 262], ['SMALL', 362]].forEach(([l, y]) => { const x = 380; g.fillStyle = PAL.ink; g.font = `800 54px "${SANS}"`; g.fillText(l, 46, y + 2); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.strokeRect(x, y - 34, 68, 68);
    g.strokeStyle = '#E04A3A'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + 8, y - 2); g.lineTo(x + 28, y + 22); g.lineTo(x + 74, y - 40); g.stroke(); });
  if (stampText) { g.save(); g.translate(w / 2, 560); g.rotate(-0.1); g.strokeStyle = '#2F9A4A'; g.fillStyle = '#2F9A4A'; g.lineWidth = 10; g.font = `800 96px "${SANS}"`; g.textAlign = 'center'; const tw = g.measureText(stampText).width; g.strokeRect(-tw / 2 - 24, -60, tw + 48, 120); g.fillText(stampText, 0, 4); g.restore(); } }); }
const FT = { f0: formTex(null), f1: formTex('LEGAL') };
const form = (() => { const g = grp(); rbox(0.4, 0.56, 0.02, soft(0x8A5A32), { to: g, rad: 0.01 }); rbox(0.14, 0.04, 0.03, soft(0x9AA2AE, { metalness: 0.6, roughness: 0.4 }), { p: [0, 0.27, 0.012], to: g, rad: 0.008, cast: false });
  const m = new THREE.MeshStandardMaterial({ map: FT.f0, roughness: 0.9 }); mesh(new THREE.PlaneGeometry(0.36, 0.506), m, { p: [0, -0.01, 0.012], to: g, cast: false }); return { g, set: (tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } } }; })();
// the law sheet Mom reads
const SHEET = (() => { const g = grp(), tx = canvasTex(400, 520, (q, w, h) => { q.fillStyle = '#FFFDF4'; q.fillRect(0, 0, w, h); q.fillStyle = '#E04A3A'; q.fillRect(0, 0, w, 90); q.fillStyle = '#FFFFFF'; q.font = `800 64px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('LAW 3', w / 2, 48);
    q.fillStyle = PAL.ink; q.font = `800 50px "${SANS}"`; ['EVERYONE', 'MUST OWN', 'A SMALL', 'MONITOR'].forEach((l, i) => q.fillText(l, w / 2, 170 + i * 72)); q.fillStyle = '#8A93B8'; for (let i = 0; i < 3; i++) q.fillRect(50, 450 + i * 18, w - 100 - i * 60, 7); });
  mesh(new THREE.PlaneGeometry(0.24, 0.31), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide }), { to: g, cast: false }); return g; })();
// the enormous magnifying glass: a ring, a handle, and a lens that shows the tiny screen big
const GLASS = (() => { const g = grp(), R0 = 0.3, ring = soft(0x2E3140, { roughness: 0.35, metalness: 0.4 });
  mesh(new THREE.TorusGeometry(R0, 0.03, 12, 48), ring, { to: g }); rbox(0.06, 0.42, 0.05, soft(0x8A5A32, { roughness: 0.7 }), { p: [0, -R0 - 0.24, 0], to: g, rad: 0.02 }); rbox(0.08, 0.06, 0.06, ring, { p: [0, -R0 - 0.02, 0], to: g, rad: 0.015 });
  const tx = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#DDEFFC'; q.fillRect(0, 0, w, h); const bw = w * 0.82, bh = bw * 0.62, x0 = (w - bw) / 2, y0 = (h - bh) / 2; q.fillStyle = '#2B2E3A'; q.beginPath(); q.roundRect(x0, y0, bw, bh, 18); q.fill();
    q.drawImage(SCR.fish.image, x0 + bw * 0.05, y0 + bh * 0.08, bw * 0.9, bh * 0.84); const gr = q.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.35, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
  mesh(new THREE.CircleGeometry(R0 * 0.99, 48), new THREE.MeshBasicMaterial({ map: tx }), { p: [0, 0, 0.005], to: g, cast: false }); g.userData.R = R0; return g; })();
// the small monitor lizard: our own block lizard, olive with yellow spots, big friendly eyes, a forked tongue that flicks. Built along +z (head at +z).
const LIZ = (() => { const g = grp(), body = soft(0x7A9A3A, { roughness: 0.7 }), belly = soft(0xC9C77A, { roughness: 0.8 }), spot = soft(0xE9D46A, { roughness: 0.7 }), root = grp({ to: g });
  rbox(0.1, 0.06, 0.2, body, { p: [0, 0.04, 0], to: root, rad: 0.025 }); rbox(0.08, 0.02, 0.17, belly, { p: [0, 0.012, 0], to: root, rad: 0.008, cast: false });
  const head = grp({ p: [0, 0.05, 0.12], to: root }); rbox(0.075, 0.05, 0.09, body, { p: [0, 0, 0.035], to: head, rad: 0.02 }); rbox(0.055, 0.032, 0.05, body, { p: [0, -0.006, 0.09], to: head, rad: 0.014 });
  for (const s of [-1, 1]) { sph(0.017, soft(0xFFFFFF, { roughness: 0.3 }), { p: [s * 0.03, 0.022, 0.05], to: head }, 12); sph(0.009, soft(0x1E1E26, { roughness: 0.2 }), { p: [s * 0.033, 0.026, 0.062], to: head }, 10); }
  const tongue = grp({ p: [0, -0.01, 0.115], to: head }); for (const s of [-1, 1]) rbox(0.006, 0.004, 0.05, soft(0xE0507A), { p: [s * 0.006, 0, 0.025], r: [0, s * 0.25, 0], to: tongue, rad: 0.002, cast: false });
  const tail = []; let par = grp({ p: [0, 0.04, -0.1], to: root }); for (let i = 0; i < 4; i++) { const sz = 0.05 - i * 0.01; rbox(sz, sz * 0.75, 0.07, body, { p: [0, 0, -0.035], to: par, rad: sz * 0.25 }); const nx = grp({ p: [0, 0, -0.065], to: par }); tail.push(par); par = nx; }
  const legs = []; for (const [x, z] of [[-1, 0.07], [1, 0.07], [-1, -0.06], [1, -0.06]]) { const l = grp({ p: [x * 0.055, 0.03, z], to: root }); rbox(0.025, 0.02, 0.05, body, { p: [x * 0.02, -0.012, 0], r: [0, 0, x * 0.5], to: l, rad: 0.008 }); legs.push(l); }
  [[0.02, 0.07, 0.04], [-0.025, 0.071, -0.02], [0.015, 0.071, -0.06], [-0.01, 0.071, 0.06]].forEach(([x, y, z]) => rbox(0.018, 0.006, 0.018, spot, { p: [x, y, z], to: root, rad: 0.004, cast: false }));
  g.set = (t, o = {}) => { tail.forEach((p, i) => (p.rotation.y = 0.25 * Math.sin(t * 3 + i * 0.8) * (o.wag ?? 1))); head.rotation.set(o.nod ?? 0, o.turn ?? 0, 0); tongue.visible = (o.tongue ?? 0) > 0.05; tongue.scale.z = Math.max(0.05, o.tongue ?? 0);
    legs.forEach((l, i) => (l.rotation.x = (o.walk ?? 0) * 0.5 * Math.sin(t * 12 + (i % 2 ? PI : 0) + (i > 1 ? PI : 0)))); return g; };
  g.scale.setScalar(1.2); return g; })();
const PROPS = [...Object.values(MON), HUGE, TINY, RULER, clip, stamp, form.g, SHEET, GLASS, LIZ];

// ===================================================================================== faces
const MOOD = { dad: { brow: 0.5, browIn: 0.3, smile: 0.2 }, mom: { smile: 0.45, brow: 0.3 }, brother: { lid: 0.4, smile: -0.1, brow: -0.1 }, kid: { smile: 0.4, brow: 0.5 }, sister: { smile: 0.7, brow: 0.5 }, gus: { smile: 0.45, lid: 0.3 }, pell: { smile: 0.6, brow: 0.4 },
  dill: { browIn: 0.7, brow: -0.3, smile: -0.2 }, n1: { smile: 0.2 }, n2: { smile: 0.4, brow: 0.3 }, n3: { brow: 0.4, smile: 0.1 } };

// ===================================================================================== the wide square: frame 0 and the last frame (tau = t, or t - DUR)
// the crowd walks at us, each showing off a small monitor; Old Gus behind them with his huge one over his head
const MARCH = [['brother', 0.3, 4.9], ['dad', -1.25, 3.3], ['mom', 1.3, 3.5], ['sister', -0.72, 5.35], ['kid', 0.62, 2.3], ['pell', 1.9, 1.3], ['dill', -0.7, 1.5], ['n1', -2.9, -0.6], ['n2', 2.6, -1.5], ['n3', 1.0, -2.2]];
function crowd(tau, skip = []) { const ph = tau * 2 * PI * 1.5;
  MARCH.forEach(([k, x, z], i) => { if (skip.includes(k)) return; const f = put(k, x, z + 0.7 * tau, 0, walk(ph + i * 0.9, 0.45, Object.assign({ look: [0, 0], lid: blink(tau, -0.9 + x * 0.1, 0.8 + x * 0.1) }, MOOD[k]))); hold(f, MON[k], { y: f.h * 0.6 }); });
  if (!skip.includes('gus')) { const g = put('gus', -1.75, 0.6 + 0.7 * tau, 0.1, walk(ph + 2, 0.4, Object.assign({ look: [0, 0.1], head: [0, 0.08] }, MOOD.gus))); overhead(g, HUGE); } }
function wide(tau) { crowd(tau); TW.pole.swing(tau, 1); fov(50); aim(cam, V(0, 2.3, 10.6 - 0.18 * tau), V(0, 2.8, 0)); paintTown(S, cam); }

const FN = {};
FN.S01 = (t) => wide(t);
FN.S13 = (t) => wide(t - DUR);
// Mom, close, looking at us over her small monitor, one eyebrow up (a face of a third of the frame or more by 2.0 s)
FN.S02 = (t) => { crowd(t - 0.4, ['mom', 'sister', 'kid', 'dad', 'dill', 'brother']); const up = after(t, EV.momBrow, 0.3);
  const f = put('mom', 1.3, 6.6, -0.15, { look: [0, 0], smile: 0.45 - 0.15 * up, brow: 0.3 + 0.6 * up, browIn: -0.3 * up, lid: blink(t, C.S02 + 1.4) === 1 ? 1 : 0.14, head: [0, 0.02, -0.05 * up] }); hold(f, MON.mom, { y: f.h * 0.71, z: 0.26, tilt: 0.1 });
  fov(38); orbit(f, 1.8 - 0.06 * K(t, 'S02'), 0.02, -0.02, { off: V(0.0, -0.1, 0) }); paintTown(S, cam); };
// the pole: the top comment writes the next law. LAW 3 drops onto the pole with two knocks; the empty LAW 4 sign swings under it.
FN.S03 = (t) => { const k1 = EV.knock1, k2 = EV.knock2; let dy = 0, tilt = 0; if (t < k1) dy = 3.2 * (1 - seg(t, C.S03 + 2.0, k1) ** 2); else if (t < k2) dy = 0.26 * Math.sin(PI * seg(t, k1, k2)); else tilt = 0.035 * decay(t, k2, 38, 9);
  TW.pole.signs[0].position.z = 0.16 + (dy > 0.3 ? 0.3 : dy); TW.pole.place(0, dy, tilt + (t < k2 ? 0.03 * decay(t, k1, 38, 9) : 0)).swing(t, 1 + 1.6 * Math.exp(-Math.max(0, t - k1) * 2));
  put('n1', -1.6, 2.6, 0.35, { look: [0, 0.35], head: [0, 0.3], smile: 0.3 }); hold(Z.n1, MON.n1); put('n2', 1.5, 2.2, -0.35, { look: [0, 0.4], head: [0, 0.32], smile: 0.4 }); hold(Z.n2, MON.n2);
  fov(40); const sh = 0.02 * decay(t, k1, 50, 12) + 0.02 * decay(t, k2, 50, 12); shot(ease(K(t, 'S03')), V(0, 3.2 + sh, 8.4), V(0, 3.45 + sh, 7.4), V(0, 3.7 + sh, 0)); paintTown(S, cam); };
// the chorus under the sign: "The comments have spoken." Every screen turns to a comment bubble at "spoken".
const ROWS = [['dad', -1.05, 2.9], ['gus', -0.35, 2.9], ['mom', 0.35, 2.9], ['pell', 1.05, 2.9], ['kid', -0.72, 3.8], ['sister', 0, 3.85], ['brother', 0.72, 3.8]];
const sing = (t) => pulse(t, EV.spoken - 0.62, 0.95);
FN.S04 = (t) => { const s = sing(t); TW.pole.swing(t, 1.4);
  ROWS.forEach(([k, x, z], i) => { const f = put(k, x, z, 0, { look: [0, 0], lid: 0.32, brow: -0.1, smile: -0.05, gape: 0.6 * s * (0.6 + 0.4 * Math.abs(Math.sin(t * 17 + i))), round: 0.3 }); f.root.position.y = 0.06 * pulse(t, EV.spoken, 0.3);
    hold(f, MON[k], { y: f.h * 0.6 }); MON[k].show(t > EV.spokenEnd ? 'bubble' : KINDS[MK.indexOf(k) % KINDS.length]); });
  fov(46); shot(ease(K(t, 'S04')), V(0, 1.95, 9.7), V(0, 1.98, 9.35), V(0, 2.85, 3.3)); paintTown(S, cam); };
// GAG 1, setup: Mr. Dill measures every monitor. Old Gus brought his biggest one: the ruler is far too short. "Too big."
const GX = -3.2, GZ = 2.6;
function gusDill(t, turnK = 0, gusAt = [GX - 1.0, GZ + 0.2]) { const shake = t > EV.tooBig ? Math.sin((t - EV.tooBig) * 9) * Math.exp(-(t - EV.tooBig) * 1.6) : 0, ap = after(t, EV.approved, 0.25);
  standAt(HUGE, GX, GZ, -turnK * PI / 2); HUGE.show('sun');
  const g = put('gus', gusAt[0], gusAt[1], 0.3, { look: [0.3, 0], head: [0.12, 0.04], smile: 0.6 - 0.4 * after(t, EV.tooBig, 0.3) + 0.6 * ap, brow: 0.4 + 0.5 * ap, lid: blink(t, C.S05 + 1.2, C.S06 + 1.6) === 1 ? 1 : 0.2 });
  const d = put('dill', GX + 1.0, GZ + 0.45, -0.4, { look: [-0.35, -0.05], head: [-0.2 + 0.25 * shake, -0.05, 0], browIn: 0.8 - 0.5 * ap, brow: -0.35 + 0.6 * ap, smile: -0.25 + 0.4 * ap, lid: 0.3, squint: 0.4 * (1 - ap) });
  return { g, d }; }
FN.S05 = (t) => { const { g, d } = gusDill(t, 0), m = after(t, EV.measure, 0.6), pat = pulse(t, EV.gusPat, 0.5);
  g.reach('L', HUGE.localToWorld(V(-0.7, 0.5 + 0.04 * pat, 0.0)));                 // Gus pats the top corner of his screen
  S.add(RULER); RULER.rotation.set(0, 0, 0); RULER.visible = true; const rc = HUGE.localToWorld(V(lerp(0.6, 0.3, m), lerp(-0.15, 0.0, m), 0.07)); RULER.position.copy(rc);
  d.reach('R', rc.clone().add(V(0.32, -0.02, 0.02))); d.reach('L', rc.clone().add(V(0.46, -0.02, 0.02)));
  fov(46); shot(ease(K(t, 'S05')), V(GX + 0.05, 1.55, GZ + 5.6), V(GX + 0.15, 1.35, GZ + 4.3), V(GX + 0.02, 1.1, GZ), V(GX + 0.12, 0.95, GZ)); paintTown(S, cam); };
// GAG 1, payoff: Gus turns it sideways; the edge sits inside the green SMALL zone. Approved.
FN.S06 = (t) => { const tk = ease(seg(t, EV.turn - 0.1, EV.turn + 0.6)), { g, d } = gusDill(t, tk, [GX - 0.62, GZ - 0.05]), on = after(t, EV.edge - 0.1, 0.4);
  if (t < EV.turn + 0.7) g.reach('L', HUGE.localToWorld(V(0.0, 0.48, 0.0)));
  HUGE.updateMatrixWorld(true); const edge = HUGE.localToWorld(V(0.8, 0.0, 0)), L = RULER.userData.L;
  S.add(RULER); RULER.visible = on > 0.01; RULER.rotation.set(0, 0, 0); const rc = edge.clone().add(V(L / 2 - 0.05 + 0.3 * (1 - on), -0.02, 0.05)); RULER.position.copy(rc);
  d.reach('R', rc.clone().add(V(0.3, -0.02, 0.02))); d.reach('L', rc.clone().add(V(0.42, -0.02, 0.02)));
  const pk = ease(seg(t, EV.turn + 0.5, EV.approved + 0.5)), ec = edge.clone().add(V(0.12, -0.02, 0));
  const dr = 0.12 * K(t, 'S06'); fov(46); aim(cam, vlerp(V(GX + 0.25 - dr, 1.4, GZ + 4.4 - dr), ec.clone().add(V(0.1 - dr * 0.4, 0.2, 2.4 - dr)), pk), vlerp(V(GX + 0.2, 1.05, GZ), ec, pk)); paintTown(S, cam); };
// GAG 2, setup: Dad bought the smallest monitor in town; reading it was another matter (he squints, brings it to his nose)
const DX = 1.0, DZ = 4.2;
FN.S07 = (t) => { const up = after(t, EV.dadUp, 0.5), sq = after(t, EV.squint, 0.4);
  const f = put('dad', DX, DZ, -0.1, { look: [0.35 * up, 0.05], head: [0.12 * up, 0.04, 0.05 * sq], smile: 0.55 - 0.6 * sq, brow: 0.6 - 0.2 * sq, browIn: 0.6 * sq, squint: 0.9 * sq, lid: blink(t, C.S07 + 0.9) === 1 ? 1 : 0.15 + 0.25 * sq });
  const hp = rel(f, lerp(0.36, 0.3, sq), lerp(f.h * 0.62, f.h * 0.84, up), lerp(0.4, 0.46, sq)); S.add(TINY); TINY.position.copy(hp); TINY.rotation.set(0, f.root.rotation.y - 0.2, 0); TINY.visible = true; f.reach('L', hp.clone().add(V(0.0, -0.085, -0.03)));
  fov(36); orbit(f, 2.05 - 0.1 * ease(K(t, 'S07')), 0.04, -0.04, { off: V(0.12, -0.1, 0) }); paintTown(S, cam); };
// GAG 2, payoff: his magnifying glass was enormous. The lens shows the tiny screen big; Dad, pleased.
FN.S08 = (t) => { const gu = eout(seg(t, EV.glassUp, EV.glassIn + 0.1)), pl = after(t, EV.enormous, 0.4);
  const f = put('dad', DX, DZ, 0.15, { look: [-0.25, 0.0], head: [-0.12, 0.0], smile: 0.1 + 0.6 * pl, brow: 0.5 + 0.4 * pl, browIn: 0.2 * (1 - pl), lid: blink(t, C.S08 + 2.1) === 1 ? 1 : 0.15, squint: 0.3 * (1 - pl) });
  const tp = rel(f, -0.6, f.h * 0.84, 0.22); S.add(TINY); TINY.position.copy(tp); TINY.rotation.set(0, f.root.rotation.y, 0); TINY.visible = true; f.reach('L', tp.clone().add(V(0.0, -0.035, -0.01)));
  const gp = rel(f, -0.62, lerp(f.h * 0.2, f.h * 0.84, gu), 0.4); S.add(GLASS); GLASS.position.copy(gp); GLASS.rotation.set(0, f.root.rotation.y, 0.04 * Math.sin(t * 2)); GLASS.visible = true; f.reach('R', gp.clone().add(V(0.03, -0.42, 0.0)));
  fov(40); const hc = f.headPos(); aim(cam, V(hc.x - 0.3, hc.y - 0.02, hc.z + 3.2 - 0.12 * K(t, 'S08')), V(hc.x - 0.33, hc.y - 0.16, hc.z)); paintTown(S, cam); };
// the loophole: the brother wanted a pet, Mom refused, so he read the law again (under the pole, looking up at LAW 3, then at us)
FN.S09 = (t) => { const k = after(t, EV.lookUp - 0.6, 0.5), b = after(t, EV.lookBack, 0.5); TW.pole.swing(t, 1.0);
  const f = put('brother', 0.05, 1.15, 0, { look: [0, 0.55 * k * (1 - b)], head: [0, (0.12 + 0.4 * k) * (1 - b) + 0.02], lid: 0.3, brow: 0.1 + 0.4 * k * (1 - b) + 0.2 * b, smile: -0.1 + 0.3 * b }); hold(f, MON.brother, { y: f.h * 0.58 });
  fov(58); shot(ease(K(t, 'S09')), V(0.4, 0.95, 3.0), V(0.32, 1.0, 2.75), V(0.02, 2.9, 0.4)); paintTown(S, cam); };
// the line of the day, large; the voice silent; then the small monitor lizard climbs to his shoulder and licks his cheek
const BRX = 0.9, BRZ = 4.6;
function broClose(t, o = {}) { const f = put('brother', BRX, BRZ, 0.1, Object.assign({ look: [0, 0], lid: 0.4, brow: -0.1, smile: -0.1 }, o)); return f; }
function lizOn(f, t, k, o = {}) { // k: 0 below the frame at his chest, 1 on his right shoulder facing his cheek
  const p0 = rel(f, 0.22, f.h * 0.5, 0.2), p1 = rel(f, 0.2, f.h * 0.78, 0.02), p = vlerp(p0, p1, ease(k)); S.add(LIZ); LIZ.position.copy(p); LIZ.rotation.set(-1.1 * (1 - k), f.root.rotation.y - 0.5 - 0.5 * (o.toward ?? 0), 0); LIZ.visible = true; LIZ.set(t, Object.assign({ walk: k > 0 && k < 1 ? 1 : 0 }, o)); return p; }
FN.S10 = (t) => { const lk = pulse(t, EV.lick, 0.55), sm = after(t, EV.lick + 0.1, 0.3), lu = seg(t, EV.lizUp, EV.lizUp + 0.9);
  const f = broClose(t, { lid: blink(t, EV.line + 2.4) === 1 ? 1 : 0.38, brow: -0.1 + 0.3 * pulse(t, EV.line + 0.9, 0.9), smile: -0.05 + 0.55 * sm + 0.2 * pulse(t, EV.line + 1.4, 1.2), look: [0.35 * pulse(t, EV.lick - 0.2, 0.9), 0], head: [0.04 * Math.sin(t * 1.3), 0.02, -0.05 * lk] });
  hold(f, MON.brother, { y: f.h * 0.56 }); if (t > EV.lizUp) lizOn(f, t, lu, { tongue: lk, turn: -0.5 * after(t, EV.lick - 0.3, 0.3), toward: after(t, EV.lick - 0.3, 0.3), nod: -0.1 * lk });
  fov(38); orbit(f, 2.2 - 0.18 * ease(K(t, 'S10')), 0.04, 0.02, { off: V(0.06, -0.16, 0) }); paintTown(S, cam);
  return () => { const a = eout(seg(t, EV.line - 0.02, EV.line + 0.16)) * (1 - seg(t, EV.lineEnd - 0.08, EV.lineEnd + 0.02)); if (a <= 0) return; const sc = 0.82 + 0.18 * eout(seg(t, EV.line - 0.02, EV.line + 0.2));
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.2); ctx.translate(W / 2, 300); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let fs = 112; ctx.font = `800 ${fs}px "${SANS}"`; while (ctx.measureText('THE LAW NEVER SAID').width > W - 120) { fs -= 4; ctx.font = `800 ${fs}px "${SANS}"`; }
    [['THE LAW NEVER SAID', -fs * 0.6], ['WHICH MONITOR.', fs * 0.6]].forEach(([l, y]) => { ctx.strokeStyle = '#241E3A'; ctx.lineWidth = fs * 0.23; ctx.strokeText(l, 0, y); ctx.fillStyle = '#FFD84A'; ctx.fillText(l, 0, y); }); ctx.restore(); }; };
// Mr. Dill checked: the town form for the brother, MONITOR ticked, SMALL ticked, stamp LEGAL. The lizard's head peeks in at the side.
FN.S11 = (t) => { const at = EV.stampLegal, pos = V(BRX - 0.3, 1.5, BRZ + 0.7), ry = -0.1, hitK = seg(t, at - 0.09, at), up = seg(t, at + 0.05, at + 0.17); form.set(t >= at ? FT.f1 : FT.f0); S.add(form.g); form.g.position.copy(pos); form.g.rotation.set(-0.12, ry, 0.03 * decay(t, at, 40, 10)); form.g.visible = true;
  const dir = V(Math.sin(ry), 0.12, Math.cos(ry)).normalize(), on = pos.clone().add(V(0.03, -0.17, 0)).add(dir.clone().multiplyScalar(0.012)); S.add(stamp); stamp.visible = t < at + 0.45; const off = t < at ? lerp(0.5, 0, hitK * hitK) : lerp(0, 0.6, up * up);
  stamp.position.copy(on).add(dir.clone().multiplyScalar(off)).add(V(0.18 * off, 0.25 * off, 0)); stamp.rotation.set(0, 0, 0); stamp.lookAt(stamp.position.clone().add(dir));
  const pk = ease(seg(t, C.S11 + 0.4, C.S11 + 1.1)) * (1 - ease(seg(t, at + 0.6, at + 1.0))); S.add(LIZ); LIZ.visible = pk > 0.01; LIZ.position.copy(pos.clone().add(V(0.33 - 0.07 * pk, -0.12, 0.08))); LIZ.rotation.set(0, -PI / 2 - 0.4, 0); LIZ.set(t, { tongue: pulse(t, C.S11 + 1.3, 0.5), turn: 0.2 });
  fov(40); const cp = pos.clone().add(dir.clone().multiplyScalar(0.98 - 0.03 * K(t, 'S11'))), sh = 0.006 * decay(t, at, 50, 12); aim(cam, cp.add(V(sh, sh, 0)), pos.clone().add(V(0.02, -0.02, 0))); paintTown(S, cam); };
// Mom read the law twice, and the lizard stays: it crosses to her shoulder; she pretends to object while her hand already strokes it (share moment)
const MX = -0.4, MZ = 4.3;
FN.S12 = (t) => { const cr = ease(seg(t, EV.cross, EV.cross1 + 0.3)), st = after(t, EV.stroke, 0.35), sm = after(t, EV.stroke + 0.2, 0.5);
  const b = put('brother', MX + 0.72, MZ + 0.05, -0.3, { look: [-0.5, 0], head: [-0.2, 0], smile: 0.4 + 0.3 * st, brow: 0.3, lid: 0.3 }); hold(b, MON.brother, { y: b.h * 0.56, hands: false }); b.reach('L', MON.brother.localToWorld(V(-0.17, -0.06, 0))); b.reach('R', MON.brother.localToWorld(V(0.17, -0.06, 0)));
  const m = put('mom', MX, MZ, 0.3, { look: [0.1 + 0.25 * cr, -0.35 * (1 - cr)], head: [0.1 + 0.2 * cr, -0.18 * (1 - cr) - 0.05, 0.06 * st], brow: 0.5 - 0.9 * (cr * (1 - st)) + 0.5 * st, browIn: 0.6 * cr * (1 - sm), smile: -0.25 + 0.75 * sm, lid: blink(t, C.S12 + 0.7) === 1 ? 1 : 0.25 });
  const sp = rel(m, -0.2, m.h * 0.62, 0.34); S.add(SHEET); SHEET.position.copy(sp); SHEET.rotation.set(-0.55, m.root.rotation.y + 0.2, 0); SHEET.visible = true; m.reach('R', sp.clone().add(V(-0.08, -0.1, 0)));
  const bs = rel(b, -0.2, b.h * 0.76, 0.02), ms = rel(m, 0.24, m.h * 0.74, 0.08), mid = bs.clone().lerp(ms, 0.5).add(V(0, -0.1, 0.16)), p = cr < 0.5 ? vlerp(bs, mid, cr * 2) : vlerp(mid, ms, cr * 2 - 1);
  S.add(LIZ); LIZ.position.copy(p); LIZ.rotation.set(0, PI / 2 + 0.25 + 0.6 * after(t, EV.cross1 + 0.3, 0.4), 0); LIZ.visible = true; LIZ.set(t, { walk: cr > 0.02 && cr < 0.98 ? 1 : 0, tongue: pulse(t, EV.stroke + 0.5, 0.5), turn: -0.3 * st });
  if (st > 0.01) m.reach('L', ms.clone().add(V(0.02 + 0.04 * Math.sin((t - EV.stroke) * 7), 0.03, 0.16)));
  fov(44); const mid2 = b.headPos().lerp(m.headPos(), 0.5).add(V(0, -0.3, 0)); aim(cam, mid2.clone().add(V(0.0, 0.08, 3.3 - 0.12 * K(t, 'S12'))), mid2); paintTown(S, cam); };
// the handoff over the wide: Top comment writes Law 4 (gone before the last frame, so the film loops)
function handoff(t) { const a = eout(seg(t, EV.hand + 0.05, EV.hand + 0.3)) * (1 - seg(t, DUR - 0.5, DUR - 0.25)); if (a <= 0) return; const y = 1500 + (1 - a) * 30, parts = [['Top comment writes ', '#FFFFFF'], ['Law ' + TW.pole.next, '#FFD84A']];
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 66px "${SANS}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const ws = parts.map((p) => ctx.measureText(p[0]).width), tw = ws[0] + ws[1], x0 = W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(36,30,58,0.9)'; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.fill(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x0 - 44, y - 68, tw + 88, 136, 68); ctx.stroke();
  let x = x0; parts.forEach((p, i) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, y + 3); x += ws[i]; }); ctx.restore(); }

for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const f of [...Z.all]) if (f.root.parent) f.root.parent.remove(f.root); for (const f of Z.people) { f.legs(true); f.root.position.y = 0; } for (const o of PROPS) drop(o);
  MK.forEach((k, i) => MON[k].show(KINDS[i % KINDS.length])); HUGE.show('sun');
  TW.light(0); TW.pole.place(0, 0, 0).swing(t, 1); TW.pole.signs[0].position.z = 0.16;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);
  finishTown(t, { overlay: () => { if (post) post(); handoff(t); } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
