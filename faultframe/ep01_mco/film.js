// FAULT FRAME, episode 1: Mars Climate Orbiter, 1999. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, BLUE, GREEN } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const MONO = 'DejaVu Sans Mono';
const cam = camera(42);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const tag3 = (t, v, txt, t0, o = {}) => { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); };
const DARK = { bg: GRAPH, color: '#FFFFFF' };

// ===================================================================================== the orbiter model (gold box, ONE solar wing, dish, engine, 4 small thrusters)
const foil = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#C9962F'; c.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,232,160' : '110,70,20'},${0.15 + r() * 0.25})`; c.beginPath(); const x = r() * w, y = r() * h; c.moveTo(x, y); c.lineTo(x + r() * 50 - 25, y + r() * 50 - 25); c.lineTo(x + r() * 50 - 25, y + r() * 50 - 25); c.fill(); } });
const cells = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#1B2E5A'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,190,255,0.55)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#C9D0D8'; c.lineWidth = 8; c.strokeRect(3, 3, w - 6, h - 6); });
const panelMat = toon('#FFFFFF', { map: cells, emissive: new THREE.Color(ORANGE), emissiveIntensity: 0 });
function makeOrbiter(scene) {
  const g = new THREE.Group(); scene.add(g); const parts = [];
  const P = (home, dir) => { const p = new THREE.Group(); g.add(p); p.position.set(...home); p.userData = { home: V(...home), dir: V(...dir) }; parts.push(p); return p; };
  const bus = P([0, 0, 0], [0, 0, 0]);
  box(1.1, 1.3, 1.0, toon('#FFFFFF', { map: foil }), { to: bus }); box(1.16, 0.06, 1.06, toon('#3A3F47'), { p: [0, 0.68, 0], to: bus }); box(1.16, 0.06, 1.06, toon('#3A3F47'), { p: [0, -0.68, 0], to: bus });
  const wing = P([0.55, 0.1, 0], [1.3, 0, 0]);
  cyl(0.045, 0.045, 0.7, '#9AA3AD', { r: [0, 0, Math.PI / 2], p: [0.32, 0, 0], to: wing });
  for (let i = 0; i < 3; i++) box(1.0, 0.05, 1.3, panelMat, { p: [1.2 + i * 1.04, 0, 0], to: wing });
  const dish = P([-0.15, 0.7, 0], [0, 1.1, -0.2]);
  cyl(0.05, 0.05, 0.4, '#9AA3AD', { p: [0, 0.2, 0], to: dish });
  mesh(new THREE.SphereGeometry(0.72, 28, 10, 0, Math.PI * 2, 0, 0.95), toon('#EEF1F4', { side: THREE.DoubleSide }), { p: [0, 1.05, 0], to: dish });
  cyl(0.03, 0.06, 0.5, '#C9D0D8', { p: [0, 0.75, 0], to: dish });
  const eng = P([0, -0.7, 0], [0, -1.1, 0]);
  cone(0.32, 0.55, '#4A4F57', { p: [0, -0.28, 0], to: eng }); cyl(0.12, 0.12, 0.1, '#2B3038', { p: [0, 0.02, 0], to: eng });
  const flame = new THREE.Group(); eng.add(flame); flame.position.set(0, -0.6, 0);
  mesh(new THREE.ConeGeometry(0.28, 1.6, 16), new THREE.MeshBasicMaterial({ color: 0xFF8A3D, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), { cast: false, recv: false, r: [Math.PI, 0, 0], p: [0, -0.8, 0], to: flame });
  glow(0xFF6A13, 3.4, { p: [0, -0.5, 0], to: flame, a: 1 }); flame.visible = false; flame.scale.setScalar(1.5);
  const thr = [], puffs = [];
  [[0.5, -0.62, 0.45], [-0.5, -0.62, 0.45], [0.5, -0.62, -0.45], [-0.5, -0.62, -0.45]].forEach(([x, y, z]) => {
    const p = P([x, y, z], [x * 1.4, -0.4, z * 1.6]); const c = cone(0.1, 0.22, '#9AA3AD', { r: [Math.PI, 0, 0], p: [0, -0.06, 0], to: p }); thr.push(p);
    const s = glow(0xFF7A2A, 0.9, { p: [x * 0.25, -0.32, z * 0.25], to: p, a: 0 }); puffs.push(s);
  });
  g.userData = { parts, wing, flame, puffs };
  return g;
}
function explode(o, k) { o.userData.parts.forEach(p => p.position.copy(p.userData.home).addScaledVector(p.userData.dir, k)); }
function puff(o, a) { o.userData.puffs.forEach((s, i) => { const v = Array.isArray(a) ? a[i] : a; s.material.opacity = v; s.scale.setScalar(0.5 + 0.9 * v); }); }
const pulse = (t, period, len = 0.22) => { const x = (t % period) / period; return x < len / period ? Math.sin(Math.PI * x * period / len) : 0; };

// ===================================================================================== SPACE (Mars, the paths, the danger band)
const SPACE = new THREE.Scene(); SPACE.background = new THREE.Color(0x0B0E13);
lights(SPACE, { sky: 0xC8D4FF, ground: 0x0C0F14, hemi: 0.55, sun: 0xFFF2E2, sunI: 2.7, pos: [-16, 9, 12], span: 20 });
const marsTex = canvasTex(1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#B8522A'); gr.addColorStop(0.5, '#D2642F'); gr.addColorStop(1, '#A9471F'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rnd(21); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.6 ? `rgba(120,44,18,${0.18 + r() * 0.25})` : `rgba(240,150,90,${0.12 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, h * 0.15 + r() * h * 0.7, 20 + r() * 90, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 10; g.strokeStyle = 'rgba(90,30,12,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); }
  g.fillStyle = 'rgba(245,240,235,0.85)'; g.fillRect(0, 0, w, 22); g.fillStyle = 'rgba(245,240,235,0.5)'; g.fillRect(0, h - 14, w, 14);
});
const MR = 6;
const mars = mesh(new THREE.SphereGeometry(MR, 64, 40), new THREE.MeshLambertMaterial({ map: marsTex }), { cast: false, recv: false, to: SPACE });
mars.rotation.set(0.25, 1.2, 0.1);
const halo = glow(0xFF7A3A, 17, { p: [0, 0, -2], to: SPACE, a: 0.35 });
const starG = new THREE.BufferGeometry(); const sr = rnd(3); const sp = []; for (let i = 0; i < 900; i++) { const a = sr() * Math.PI * 2, b = (sr() - 0.5) * Math.PI, d = 120 + sr() * 40; sp.push(Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d); }
starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); SPACE.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xDDE4EE, size: 0.5, sizeAttenuation: true })));
const earth = new THREE.Group(); SPACE.add(earth); sph(0.9, '#3E7BD6', { to: earth, cast: false }); glow(0x6FA8FF, 4.5, { p: [0, 0, -0.5], to: earth, a: 0.6 }); earth.position.set(-60, 30, -80);
function pinEarth(nx, ny, d = 70) { cam.updateMatrixWorld(); const p = V(nx, ny, 0.5).unproject(cam); earth.position.copy(cam.position).addScaledVector(p.sub(cam.position).normalize(), d); }
// altitude map (schematic): km -> radius
const HR = { 226: MR + 2.5, 110: MR + 1.45, 80: MR + 1.0, 57: MR + 0.62 };
const band = mesh(new THREE.RingGeometry(MR, HR[80], 160), new THREE.MeshBasicMaterial({ color: 0xE0262B, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SPACE });
const limitLine = mesh(new THREE.TorusGeometry(HR[80], 0.035, 6, 200), new THREE.MeshBasicMaterial({ color: 0xFF3B3B }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SPACE });
const E = 1.5;
const conic0 = (rp, th) => { const p = rp * (1 + E); const r = p / (1 + E * Math.cos(th)); return V(r * Math.sin(th), 0, -r * Math.cos(th)); };
const conic = (rp, th) => { const a = conic0(MR + 0.62, th); const w = 1 - ease(seg(Math.abs(th), 0.95, 1.75)); return a.add(conic0(rp, th).sub(a).multiplyScalar(w)); };
const THA = -2.02, THB = 1.75;
function pathTube(rp, color, o = {}) {
  const pts = []; for (let i = 0; i <= 240; i++) pts.push(conic(rp, lerp(THA, THB, i / 240)));
  const curve = new THREE.CatmullRomCurve3(pts); const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o.a ?? 1 });
  if (!o.dash) { const m = mesh(new THREE.TubeGeometry(curve, 480, o.r ?? 0.07, 6), mat, { cast: false, recv: false, to: SPACE }); m.userData.segs = 480; return m; }
  const g = new THREE.Group(); SPACE.add(g); const n = 70;
  for (let i = 0; i < n; i++) { const a = i / n, b = a + 0.55 / n; const sub = []; for (let j = 0; j <= 6; j++) sub.push(curve.getPointAt(lerp(a, b, j / 6))); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 6, o.r ?? 0.06, 5), mat, { cast: false, recv: false, to: g }); }
  g.userData.mat = mat; return g;
}
const planned = pathTube(HR[226], 0xEEF1F4, { dash: true });
const computed = pathTube(HR[110], 0x5FA8FF, { dash: true });
const real = pathTube(HR[57], 0xFF6A13, { r: 0.085 });
const draw = (m, k) => m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * clamp(k) / 6) * 6);
const orb = makeOrbiter(SPACE);
function orbAt(th, s = 1) {           // put the orbiter on the real path, nose along the motion
  const p = conic(HR[57], th), q = conic(HR[57], th + 0.01); orb.position.copy(p); orb.scale.setScalar(s);
  const v = q.clone().sub(p).normalize(); orb.quaternion.setFromUnitVectors(V(0, -1, 0), v); orb.rotateY(0.6);
}
function space(t, o = {}) {
  planned.visible = o.planned ?? true; computed.visible = !!o.computed; real.visible = o.real ?? true; draw(real, o.realK ?? 1);
  band.material.opacity = 0.26 * (o.band ?? 1); limitLine.visible = (o.band ?? 1) > 0.3; orb.visible = o.orb ?? true; orb.userData.flame.visible = false; puff(orb, 0); explode(orb, 0); panelMat.emissiveIntensity = 0;
  mars.rotation.y = 1.2 + t * 0.004; halo.material.opacity = 0.35;
}
// faint blueprint grid over the whole frame
function grid2d(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.1 * a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.18 * a; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}

// ===================================================================================== DESK (a graphite bench, a blueprint, two 1990s terminals, a tape, paperwork)
const DESK = new THREE.Scene(); DESK.background = new THREE.Color(0x0F1217);
lights(DESK, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: 1.05, sun: 0xFFF1E2, sunI: 2.2, pos: [-7, 15, 9], span: 18 });
const bench = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(6); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); bench.wrapS = bench.wrapT = THREE.RepeatWrapping; bench.repeat.set(6, 4);
box(48, 0.6, 34, toon('#FFFFFF', { map: bench }), { p: [0, -0.3, 0], to: DESK });
const blue = canvasTex(2048, 1500, (g, w, h) => {
  g.fillStyle = '#13263A'; g.fillRect(0, 0, w, h);
  for (let x = 0; x <= w; x += 32) { g.strokeStyle = x % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = x % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 32) { g.strokeStyle = y % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = y % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(238,241,244,0.6)'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
  g.strokeStyle = ORANGE; g.lineWidth = 4; g.strokeRect(w - 560, h - 230, 520, 190); g.fillStyle = ORANGE; g.font = `900 52px Inter`; g.fillText('FAULT FRAME', w - 530, h - 160); g.font = `700 34px ${MONO}`; g.fillStyle = '#EEF1F4'; g.fillText('CASE 001  MCO 1999', w - 530, h - 105); g.fillText('SCHEMATIC', w - 530, h - 62);
});
const SHEET = mesh(new THREE.PlaneGeometry(36, 26), toon('#FFFFFF', { map: blue }), { cast: false, r: [-Math.PI / 2, 0, 0], p: [0, 0.012, 0], to: DESK });
function screenTex() { return canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#071810'; g.fillRect(0, 0, w, h); }); }
function labelTex(text, color) { return canvasTex(512, 96, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = color === ORANGE ? '#16191E' : '#16191E'; g.font = `900 58px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); }); }
function makeTerminal(x, z, label, color) {
  const g = new THREE.Group(); DESK.add(g); g.position.set(x, 0, z);
  const beige = toon('#B9B3A6');
  box(2.3, 1.9, 2.0, beige, { p: [0, 1.25, -0.2], to: g }); box(1.2, 0.3, 1.0, beige, { p: [0, 0.15, -0.2], to: g });
  box(2.0, 1.5, 0.08, toon('#2A2C2F'), { p: [0, 1.3, 0.82], to: g });
  const tex = screenTex(); const scr = mesh(new THREE.PlaneGeometry(1.76, 1.32), new THREE.MeshBasicMaterial({ map: tex }), { cast: false, recv: false, p: [0, 1.3, 0.87], to: g });
  box(2.1, 0.12, 0.8, toon('#CFC9BC'), { p: [0, 0.06, 1.55], to: g });
  for (let i = 0; i < 4; i++) box(1.9, 0.04, 0.12, toon('#8E887C'), { p: [0, 0.14, 1.28 + i * 0.17], to: g });
  mesh(new THREE.PlaneGeometry(1.9, 0.36), new THREE.MeshBasicMaterial({ map: labelTex(label, color) }), { cast: false, recv: false, p: [0, 2.43, 0.82], r: [-0.25, 0, 0], to: g });
  box(1.95, 0.42, 0.06, toon('#2A2C2F'), { p: [0, 2.43, 0.78], r: [-0.25, 0, 0], to: g });
  g.userData = { tex, scr }; return g;
}
const SF = makeTerminal(-7.2, -3.0, 'SMALL FORCES', ORANGE), NAV = makeTerminal(-1.4, -3.0, 'NAVIGATION', '#EEF1F4');
const printer = box(1.3, 0.5, 1.0, toon('#B9B3A6'), { p: [-5.2, 0.25, -1.3], to: DESK }); box(0.9, 0.04, 0.1, toon('#16191E'), { p: [-5.2, 0.5, -0.85], to: DESK });
const tapeTex = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#EEF1F4'; g.fillRect(0, 0, w, h); g.fillStyle = '#16191E'; g.font = `700 34px ${MONO}`; g.textBaseline = 'middle'; for (let i = 0; i < 8; i++) g.fillText('1.00', 12 + i * 128, h / 2 + 2); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 64; i++) g.fillRect(i * 16 + 4, 4, 4, 4); });
tapeTex.wrapS = THREE.RepeatWrapping;
const tapeCurve = new THREE.CatmullRomCurve3([V(-5.2, 0.5, -0.8), V(-4.8, 0.2, -0.3), V(-4.0, 0.03, -0.1), V(-2.8, 0.03, -0.2), V(-2.0, 0.2, -0.6), V(-1.4, 0.35, -1.0)]);
const tapeGeo = (() => { const n = 60, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const p = tapeCurve.getPointAt(i / n); pos.push(p.x, p.y + 0.01, p.z - 0.22, p.x, p.y + 0.01, p.z + 0.22); uv.push(i / n * 3, 0, i / n * 3, 1); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
mesh(tapeGeo, toon('#FFFFFF', { map: tapeTex, side: THREE.DoubleSide }), { cast: true, to: DESK });
// the checklist card and the output sheet
const paperTex = (w, h, d) => canvasTex(w, h, (g) => { g.fillStyle = '#EEF1F4'; g.fillRect(0, 0, w, h); const r = rnd(w); for (let i = 0; i < w * h / 900; i++) { g.fillStyle = `rgba(40,50,60,${0.02 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } d(g, w, h); });
const checkTex = paperTex(768, 512, (g, w, h) => {
  g.fillStyle = '#16191E'; g.font = `900 46px Inter`; g.fillText('COURSE CORRECTION 5', 44, 92); g.font = `700 30px ${MONO}`; g.fillText('TCM-5  before orbit insertion', 44, 150);
  g.strokeStyle = '#16191E'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 178); g.lineTo(w - 44, 178); g.stroke();
  g.lineWidth = 6; g.strokeRect(60, 230, 90, 90); g.font = `800 44px Inter`; g.fillText('PERFORMED', 180, 292);
  g.fillStyle = 'rgba(22,25,30,0.55)'; g.font = `italic 600 34px Inter`; g.fillText('discussed verbally', 60, 410);
});
const check = mesh(new THREE.PlaneGeometry(3.6, 2.4), toon('#FFFFFF', { map: checkTex }), { cast: true, r: [-Math.PI / 2, 0, 0.06], p: [6.0, 0.03, -3.2], to: DESK });
const outTex = paperTex(640, 900, (g, w, h) => {
  g.fillStyle = '#16191E'; g.font = `900 40px Inter`; g.fillText('SMALL FORCES', 40, 70); g.font = `700 26px ${MONO}`; g.fillText('thruster event output', 40, 112);
  g.lineWidth = 3; g.beginPath(); g.moveTo(40, 132); g.lineTo(w - 40, 132); g.stroke();
  g.font = `700 34px ${MONO}`; g.fillText('EVENT   IMPULSE', 40, 190);
  for (let i = 0; i < 12; i++) g.fillText(`${String(i + 1).padStart(3, '0')}      1.00`, 40, 250 + i * 52);
});
const outSheet = mesh(new THREE.PlaneGeometry(2.8, 3.94), toon('#FFFFFF', { map: outTex }), { cast: true, r: [-Math.PI / 2, 0, -0.05], p: [6.2, 0.03, 2.6], to: DESK });
// the model orbiter on the bench (exploded diagram)
const mod = makeOrbiter(DESK); mod.position.set(-3.5, 2.0, 7.5); mod.rotation.set(0.05, -0.5, 0.0); mod.scale.setScalar(1.15);
const shadowDisc = mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], p: [-3.5, 0.03, 7.5], to: DESK });
function desk(t) { mod.visible = shadowDisc.visible = true; explode(mod, 0); puff(mod, 0); mod.userData.flame.visible = false; panelMat.emissiveIntensity = 0; }

// ----- terminal screens (redrawn per frame)
function screen(term, draw) { const c = term.userData.tex.userData.canvas, g = c.getContext('2d'); g.fillStyle = '#071810'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); g.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < c.height; y += 4) g.fillRect(0, y, c.width, 2); term.userData.tex.needsUpdate = true; }
function navScreen(t, n) {
  screen(NAV, (g, w, h) => {
    g.fillStyle = '#7CFFB0'; g.font = `700 22px ${MONO}`; g.fillText('TRACKING SOLUTIONS', 18, 32);
    g.fillStyle = '#D2642F'; g.beginPath(); g.arc(w / 2, h + 60, 170, 0, 7); g.fill();
    g.strokeStyle = 'rgba(124,255,176,0.7)'; g.setLineDash([10, 8]); g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h + 60, 170 + 110, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(124,255,176,0.8)'; g.font = `700 18px ${MONO}`; g.fillText('PLANNED', w / 2 - 40, h + 60 - 290);
    for (let i = 0; i < n; i++) { const r = 170 + 104 - i * 9, a = Math.PI * (1.28 + i * 0.045); g.fillStyle = i === n - 1 ? '#FFFFFF' : '#7CFFB0'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h + 60 + Math.sin(a) * r, 6, 0, 7); g.fill(); }
  });
}
function sfScreen(t, rows) {
  screen(SF, (g, w, h) => {
    g.fillStyle = '#FFB37A'; g.font = `700 26px ${MONO}`; g.fillText('SMALL FORCES', 18, 36); g.fillStyle = '#7CFFB0'; g.font = `700 20px ${MONO}`; g.fillText('THRUSTER EVENT LOG', 18, 66);
    g.font = `700 24px ${MONO}`; for (let i = 0; i < rows; i++) g.fillText(`EVENT ${String(i + 1).padStart(3, '0')}   IMPULSE  1.00`, 18, 110 + i * 34);
    if (Math.floor(t * 2.5) % 2 === 0) g.fillRect(18, 96 + rows * 34, 14, 20);
  });
}

// ===================================================================================== overlays
function headline(t) {                     // frame 0 hook card
  const k = seg(t, 4.55, 4.85); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 250 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-470 + 10, -140 + 12, 940, 280); ctx.fillStyle = GRAPH; ctx.fillRect(-470, -140, 940, 280);
  ctx.fillStyle = ORANGE; ctx.fillRect(-470, -140, 940, 8); ctx.fillRect(-470, 132, 940, 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 34px Inter'; ctx.fillText('MARS, 1999', 0, -86);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 96px Inter'; ctx.fillText('LOST TO ONE', 0, -10); ctx.fillText('WRONG UNIT', 0, 82); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, 60.6, 60.85)) * seg(t, 4.7, 5.0); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(40, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 1', 320, 34); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(16,18,22,0.55)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  if (o.sub) { ctx.font = `800 ${(o.size ?? 96) * (o.subK ?? 0.4)}px Inter`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(o.sub, 0, h / 2 + 40); }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
// height ruler (right edge): km above Mars
const RY = (km) => 1110 - km / 250 * 600;
function ruler(t, o) {
  const a = o.a ?? 1; if (a <= 0) return; const x = 1000;
  ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - a) * 160, 0);
  ctx.fillStyle = 'rgba(12,14,18,0.72)'; ctx.fillRect(x - 150, RY(250) - 70, 210, RY(0) - RY(250) + 110);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '800 24px Inter'; ctx.textAlign = 'center'; ctx.fillText('HEIGHT, km', x - 45, RY(250) - 38);
  ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, RY(250)); ctx.lineTo(x, RY(0)); ctx.stroke();
  for (let k = 0; k <= 250; k += 25) { ctx.lineWidth = k % 50 ? 2 : 3; ctx.beginPath(); ctx.moveTo(x, RY(k)); ctx.lineTo(x + (k % 50 ? 14 : 24), RY(k)); ctx.stroke(); }
  ctx.fillStyle = 'rgba(224,38,43,0.35)'; ctx.fillRect(x - 6, RY(80), 12, RY(0) - RY(80));
  const mark = (km, txt, col, show) => { if (show <= 0) return; ctx.save(); ctx.globalAlpha = a * clamp(show); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 22, RY(km)); ctx.lineTo(x + 30, RY(km)); ctx.stroke(); ctx.fillStyle = col; ctx.font = '900 34px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x - 30, RY(km)); ctx.restore(); };
  mark(226, '226', '#EEF1F4', o.m226 ?? 0); mark(80, 'LIMIT 80', RED2, o.m80 ?? 0); mark(110, '110', BLUE, o.m110 ?? 0); mark(57, '57', ORANGE, o.m57 ?? 0);
  if (o.ptr != null) { const y = RY(o.ptr); ctx.fillStyle = o.ptrCol ?? ORANGE; ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 46, y - 20); ctx.lineTo(x + 46, y + 20); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function signal(t, t0, t1, a) {
  if (a <= 0) return; const lvl = 5 - Math.floor(5 * seg(t, t0, t1));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(780, 200); ctx.fillStyle = 'rgba(12,14,18,0.75)'; ctx.fillRect(-20, -70, 270, 170);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '800 28px Inter'; ctx.fillText('SIGNAL', 0, -30);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < lvl ? GREEN : 'rgba(255,255,255,0.15)'; ctx.fillRect(i * 46, 80 - (i + 1) * 22, 34, (i + 1) * 22); }
  ctx.restore();
}

// ===================================================================================== SHOTS
function s01(t) {        // L1: the orbiter diving too low, Earth's math says it's safe
  space(t); const k = ease(seg(t, 0, 4.85)); const th = lerp(-1.9, -1.8, k); orbAt(th, 0.85);
  const o = conic(HR[57], th); shot(k, o.clone().add(V(-7.0, 5.0, 6.2)), o.clone().add(V(-6.2, 4.4, 5.5)), o.clone().lerp(V(0, 0, 0), 0.38).add(V(0, 0.6, 0)), o.clone().lerp(V(0, 0, 0), 0.4).add(V(0, 0.4, 0))); fov(56); pinEarth(-0.55, 0.42);
  paint(SPACE, cam); grid2d(0.8);
  tag3(t, earth.position, "EARTH'S MATH: SAFE", T(1, 'earths') - 0.05, { size: 38, bg: GREEN, color: '#0B0E13', rule: '#0B0E13', dy: 60 });
  tag3(t, conic(HR[226], -0.75).add(V(0, 0.8, 0)), 'PLANNED', 0.4, { size: 36, ...DARK, rule: '#EEF1F4' });
  tag3(t, conic(HR[57], -0.6).add(V(0, -0.6, 0)), 'ACTUAL', 0.9, { size: 36, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
}
function s02(t) {        // L2: September 1999, should pass 226 km up
  space(t); const k = ease(seg(t, 4.85, 11.15)); orbAt(lerp(-1.48, -1.32, k), 1.0);
  shot(k, V(-16, 15, 38), V(-10, 18, 42), V(-3, -1, 0), V(-1, -1.5, 0)); fov(50);
  paint(SPACE, cam); grid2d();
  tag3(t, V(-9, 9, 0), 'SEPTEMBER 1999', T(2, 'september') - 0.05, { size: 40, ...DARK });
  tag3(t, conic(HR[226], -0.95).add(V(0, 0.8, 0)), 'PLANNED: 226 km', T(2, '226') - 0.05, { size: 38, ...DARK, rule: '#EEF1F4' });
  ruler(t, { a: eout(seg(t, T(2, '226') - 0.3, T(2, '226'))), m226: seg(t, T(2, '226'), T(2, '226') + 0.3), ptr: 226, ptrCol: '#EEF1F4' });
}
function s03(t) {        // L3: below 80 it won't survive
  space(t, { band: 1 + 1.6 * Math.max(0, Math.sin((t - T(3, '80')) * 9)) * seg(t, T(3, '80'), T(3, '80') + 0.2) * (1 - seg(t, 12.6, 13.4)) }); const k = ease(seg(t, 11.15, 13.5)); orbAt(-1.3, 1.0);
  shot(k, V(5, 10, 26), V(6, 8, 22), V(0, -1, -1), V(0, -1.4, -1)); fov(50);
  paint(SPACE, cam); grid2d();
  tag3(t, V(-HR[80] * 0.5, -0.4, HR[80] * 0.86), 'SURVIVAL LIMIT: 80 km', T(3, '80') - 0.05, { dy: -150, size: 38, bg: RED, color: '#FFFFFF', rule: '#FFFFFF' });
  ruler(t, { a: 1, m226: 1, m80: seg(t, T(3, '80'), T(3, '80') + 0.3), ptr: 226, ptrCol: '#EEF1F4' });
}
function s04(t) {        // L4: navigators saw it drifting closer. Nobody resolved it.
  desk(t); const k = ease(seg(t, 13.5, 17.5)); navScreen(t, 1 + Math.floor(9 * seg(t, 13.6, 16.2)));
  shot(k, V(-0.6, 2.2, 3.4), V(-1.0, 1.75, 2.5), V(-1.4, 1.3, -2.2), V(-1.4, 1.3, -2.2)); fov(42);
  paint(DESK, cam);
  tag3(t, V(-1.4, 0.55, -2.1), 'DRIFTING CLOSER', T(4, 'closer') - 0.1, { size: 40 });
  stamp(t, T(4, 'resolved') - 0.05, 'UNRESOLVED', W / 2, 1480, { size: 92 });
}
function s05(t) {        // L5: a fifth course correction was discussed. It never happened.
  desk(t); const k = ease(seg(t, 17.5, 20.85));
  shot(k, V(6.1, 10.2, 1.6), V(6.05, 9.6, 1.1), V(6.0, 0, -3.0), V(6.0, 0, -3.0)); fov(42);
  paint(DESK, cam);
  const [sx, sy] = project(V(6.1, 0.05, -3.0), cam); stamp(t, T(5, 'never') - 0.02, 'NOT DONE', sx, sy + 20, { size: 100, rot: -0.12 });
}
function s06(t) {        // L6: last estimate 110 km, above the limit
  space(t, { computed: true, real: false }); const k = ease(seg(t, 20.85, 24.85)); orbAt(lerp(-1.24, -1.12, k), 1.0);
  shot(k, V(-8, 20, 34), V(-6, 18, 31), V(-2, -1, -1), V(-1, -1, -1.5)); fov(50);
  paint(SPACE, cam); grid2d();
  tag3(t, conic(HR[110], -0.9).add(V(0, 0.8, 0)), 'LAST ESTIMATE: 110 km', T(6, '110') - 0.1, { size: 38, bg: BLUE, color: '#0B0E13', rule: '#0B0E13' });
  const p = lerp(226, 110, eout(seg(t, T(6, '110') - 0.2, T(6, '110') + 0.4)));
  ruler(t, { a: 1, m226: 1, m80: 1, m110: seg(t, T(6, '110'), T(6, '110') + 0.3), ptr: p, ptrCol: BLUE });
  if (t >= T(6, 'above') - 0.05) tag('ABOVE THE LIMIT', 860, RY(110) - 90, { size: 36, scale: pop(t, T(6, 'above') - 0.05), bg: GREEN, color: '#0B0E13', rule: '#0B0E13' });
}
function s07(t) {        // L7: engine fires, slips behind Mars, never calls back
  space(t); const k = ease(seg(t, 24.85, 29.55));
  const th = lerp(-0.95, -0.05, ease(seg(t, T(7, 'engine'), T(7, 'mars') + 0.4))); orbAt(th, 1.35);
  orb.userData.flame.visible = t > T(7, 'fires') - 0.1; orb.userData.flame.scale.setScalar(0.9 + 0.15 * Math.sin(t * 40));
  shot(k, V(-10, 6, 15), V(-8, 4.5, 13), V(-4, -0.5, -3), V(-2, -0.5, -4)); fov(40);
  paint(SPACE, cam); grid2d();
  signal(t, T(7, 'never') - 0.1, T(7, 'back') + 0.2, seg(t, 25.0, 25.3));
  tag3(t, V(-5, 4.0, -2), 'ORBIT INSERTION BURN', T(7, 'fires') - 0.1, { size: 36, ...DARK });
  if (t > T(7, 'back')) tag('LOSS OF SIGNAL  09:04:52 UTC', W / 2, 430, { size: 40, scale: pop(t, T(7, 'back')), bg: RED, color: '#FFFFFF', rule: '#FFFFFF' });
}
function s08(t) {        // L8: the error lived in ground software called Small Forces
  desk(t); const k = ease(seg(t, 29.55, 32.75)); sfScreen(t, 2 + Math.floor(6 * seg(t, 29.6, 32.6)));
  shot(k, V(-6.0, 3.2, 5.0), V(-6.8, 2.0, 3.0), V(-7.2, 1.3, -2.2), V(-7.2, 1.35, -2.2)); fov(42);
  paint(DESK, cam);
  tag3(t, V(-7.2, 0.5, -1.9), 'GROUND SOFTWARE', T(8, 'ground') - 0.05, { size: 40 });
}
function s09(t) {        // L9: each time small thrusters fired, it logged the push
  desk(t); const k = ease(seg(t, 32.75, 35.95)); const ex = eout(seg(t, 32.8, 33.6)) * 1.3;
  explode(mod, ex); mod.rotation.set(0.05, 1.15 + k * 0.25, 0);
  const f0 = T(9, 'fired') - 0.1; puff(mod, [0, 1, 2, 3].map(i => t > f0 ? pulse(t - f0 + i * 0.13, 0.55, 0.25) : 0));
  shot(k, V(2.6, 4.6, 21.5), V(2.2, 4.3, 20.5), V(-3.0, 2.7, 7.5), V(-3.0, 2.7, 7.5)); fov(42);
  paint(DESK, cam);
  tag3(t, V(-3.0, 0.2, 8.5), 'SMALL THRUSTERS', T(9, 'small') - 0.05, { size: 38, ...DARK });
  tag3(t, V(-0.6, 3.6, 7.5), 'EVERY PUSH LOGGED', T(9, 'logged') - 0.05, { size: 38 });
}
function s10(t) {        // L10: navigation expected newton-seconds, the file gave pound-force seconds
  desk(t); mod.visible = shadowDisc.visible = false; const k = ease(seg(t, 35.95, 40.95)); sfScreen(t, 8); navScreen(t, 10); tapeTex.offset.x = -t * 0.35;
  shot(k, V(2.0, 5.2, 9.0), V(1.6, 4.6, 8.0), V(-3.4, 0.9, -1.7), V(-3.4, 0.9, -1.7)); fov(46);
  paint(DESK, cam);
  tag3(t, V(-1.4, 3.35, -2.2), 'EXPECTS  N·s', T(10, 'newton-seconds') - 0.05, { size: 44, ...DARK, rule: '#EEF1F4' });
  tag3(t, V(-5.2, 1.5, -1.2), 'SENDS  lbf·s', T(10, 'pound-force') - 0.05, { size: 44, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
  stamp(t, T(10, 'seconds') + 0.1, 'ERROR FOUND', W / 2, 1480, { size: 100 });
}
function s11(t) {        // L11: the same number, two sizes
  desk(t); const k = ease(seg(t, 40.95, 46.75));
  shot(k, V(-9.5, 9.5, 9.6), V(-9.5, 9.0, 9.4), V(-9.5, 0, 8.6), V(-9.5, 0, 8.6)); fov(44);
  paint(DESK, cam, 1, 'brightness(0.75)');
  const x0 = 110, U = 840 / 4.45;
  const a1 = eout(seg(t, T(11, 'one') - 0.1, T(11, '445') + 0.6)) * 4.45;
  const arrow = (y, len, col, label, sub, a) => {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a * 4);
    ctx.fillStyle = 'rgba(12,14,18,0.6)'; ctx.fillRect(x0 - 20, y - 120, 900, 210);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textBaseline = 'middle'; ctx.fillText(label, x0, y - 74); ctx.font = '700 32px Inter'; ctx.fillStyle = PAPER2; ctx.fillText(sub, x0, y + 62);
    const L = Math.max(30, len * U); ctx.fillStyle = col; ctx.fillRect(x0, y - 16, L - 40, 32); ctx.beginPath(); ctx.moveTo(x0 + L, y); ctx.lineTo(x0 + L - 56, y - 38); ctx.lineTo(x0 + L - 56, y + 38); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  arrow(560, a1, ORANGE, 'REAL PUSH:  1.00 lbf·s', `= ${a1.toFixed(2)} N·s`, seg(t, 41.0, 41.3));
  for (let i = 1; i <= 4; i++) if (a1 >= i) { ctx.fillStyle = '#0B0E13'; ctx.fillRect(x0 + i * U - 3, 560 - 16, 6, 32); }
  const b = seg(t, T(11, 'counted') - 0.1, T(11, 'counted') + 0.3);
  arrow(900, 1.0, '#EEF1F4', 'NAVIGATION COUNTED:  1.00 N·s', 'same number, wrong unit', b);
  if (t > T(11, 'quarter') - 0.1) { const s = pop(t, T(11, 'quarter') - 0.1); ctx.save(); ctx.translate(x0 + U + 230, 900); ctx.scale(s, s); ctx.fillStyle = RED; ctx.fillRect(-150, -48, 300, 96); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNDER ¼', 0, 4); ctx.restore(); }
}
function s12(t) {        // L12: a one-sided solar panel, 10 to 14 times more often
  desk(t); const k = ease(seg(t, 46.75, 52.35)); mod.rotation.set(0.05, 1.0 + k * 0.35, 0);
  panelMat.emissiveIntensity = 1.1 * seg(t, T(12, 'one-sided') - 0.1, T(12, 'one-sided') + 0.3) * (0.75 + 0.25 * Math.sin(t * 6));
  const f = 1.1 - 0.75 * seg(t, T(12, 'pushes'), T(12, '14') + 0.4); puff(mod, [0, 1, 2, 3].map(i => pulse(t + i * 0.09, f, 0.2)));
  shot(k, V(1.6, 4.0, 15.0), V(1.0, 3.5, 14.0), V(-2.6, 1.6, 6.6), V(-2.8, 1.6, 6.4)); fov(44);
  paint(DESK, cam);
  tag3(t, V(-1.6, 2.9, 5.3), 'ONE-SIDED PANEL', T(12, 'one-sided') - 0.05, { size: 40 });
  if (t > T(12, '10') - 0.05) { const s = pop(t, T(12, '10') - 0.05); ctx.save(); ctx.translate(W / 2, 450); ctx.scale(s, s); ctx.fillStyle = 'rgba(12,14,18,0.8)'; ctx.fillRect(-330, -110, 660, 220); ctx.fillStyle = ORANGE; ctx.fillRect(-330, 104, 660, 6); ctx.fillStyle = ORANGE; ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t > T(12, '14') - 0.05 ? '×10 – 14' : '×10', 0, -14); ctx.fillStyle = '#FFFFFF'; ctx.font = '800 34px Inter'; ctx.fillText('MORE PUSHES THAN EXPECTED', 0, 76); ctx.restore(); }
}
function s13(t) {        // L13: the real path sank lower than the computed one
  space(t, { computed: true, realK: ease(seg(t, T(13, 'real') - 0.1, T(13, 'lower') + 0.5)), orb: false }); const k = ease(seg(t, 52.35, 55.05));
  shot(k, V(1, 40, 16), V(0.5, 41, 13), V(0, -1, -2), V(0, -1, -2.5)); fov(50);
  paint(SPACE, cam); grid2d();
  tag3(t, conic(HR[110], 1.1).add(V(0.6, 0.8, 0)), 'COMPUTED', T(13, 'computed') - 0.1, { size: 38, bg: BLUE, color: '#0B0E13', rule: '#0B0E13' });
  tag3(t, conic(HR[57], -0.75).add(V(0.4, 0.5, 0)), 'REAL', T(13, 'real') - 0.05, { size: 40, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
  ruler(t, { a: 1, m226: 1, m80: 1, m110: 1, ptr: 110, ptrCol: BLUE });
}
function s14(t) {        // L14: later reconstruction, about 57 km
  const fl = seg(t, T(14, '57'), T(14, '57') + 0.25) * (1 - seg(t, 57.8, 58.3));
  space(t, { computed: true, band: 1 + 1.8 * fl * (0.6 + 0.4 * Math.sin(t * 20)), orb: false }); const k = ease(seg(t, 55.05, 58.35));
  shot(k, V(9, 6, -4), V(10, 5, -7), V(0, -0.3, -6), V(0, -0.3, -6.4)); fov(42);
  paint(SPACE, cam); grid2d();
  const p = lerp(110, 57, eout(seg(t, T(14, 'about') - 0.1, T(14, '57') + 0.3)));
  ruler(t, { a: 1, m226: 1, m80: 1, m110: 1, m57: seg(t, T(14, '57'), T(14, '57') + 0.3), ptr: p });
  if (t > T(14, 'later') - 0.05) tag('LATER RECONSTRUCTION', 400, 500, { size: 40, scale: pop(t, T(14, 'later') - 0.05), ...DARK });
  if (t > T(14, '57')) tag('ABOUT 57 km', 400, 610, { size: 54, scale: pop(t, T(14, '57')), bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
}
function s15(t) {        // L15: a number without its unit is a guess
  desk(t); const k = ease(seg(t, 58.35, 60.85));
  shot(k, V(6.1, 5.4, 4.9), V(6.05, 4.9, 4.5), V(6.0, 0, 2.5), V(6.0, 0, 2.5)); fov(42);
  paint(DESK, cam);
  const [x, y] = project(V(5.965, 0.04, 2.37), cam); const r = seg(t, 58.5, 59.1);
  ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(x, y, 105, 50, -0.05, -Math.PI / 2, -Math.PI / 2 + r * Math.PI * 2); ctx.stroke(); ctx.restore();
  const sp = seg(t, T(15, 'unit') - 0.2, 60.85) * 4.5;
  [['N·s ?', 0], ['lbf·s ?', Math.PI]].forEach(([s, ph]) => { if (t < T(15, 'unit') - 0.2) return; const a = ph + sp; tag(s, x + Math.cos(a) * 230, y + Math.sin(a) * 120, { size: 40, scale: pop(t, T(15, 'unit') - 0.2), ...(ph ? { bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' } : DARK) }); });
}
function s16(t) {        // end: ERROR FOUND, the tally, the next fault
  desk(t); const k = ease(seg(t, 60.85, DUR));
  shot(k, V(-10, 9.5, 9.8), V(-10, 9.0, 9.6), V(-10, 0, 9.0), V(-10, 0, 9.0)); fov(44);
  paint(DESK, cam, 1, 'brightness(0.55)'); grid2d(0.6);
}
function endCard(t) {
  const t0 = 60.85; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 600, { size: 120, rot: -0.08, sub: 'lbf·s  ≠  N·s', subK: 0.6 });
  const b = eback(seg(t, t0 + 0.4, t0 + 0.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 250 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 0.8, t0 + 1.05)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 0.8 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('1', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 0.9, t0 + 1.3)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1460 + (1 - n) * 700);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-470 + 12, -170 + 14, 940, 340); ctx.fillStyle = PAPER; ctx.fillRect(-470, -170, 940, 340); ctx.fillStyle = GRAPH; ctx.fillRect(-470, -170, 940, 70); ctx.fillStyle = ORANGE; ctx.fillRect(-470, -100, 940, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT', 0, -134);
    ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.fillText('A SPACE TELESCOPE', 0, -36); ctx.fillText('POLISHED TO THE WRONG SHAPE', 0, 32); ctx.font = '700 40px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('1990', 0, 110); ctx.restore();
  }
}

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [4.85, s02], [11.15, s03], [13.5, s04], [17.5, s05], [20.85, s06], [24.85, s07], [29.55, s08], [32.75, s09], [35.95, s10], [40.95, s11], [46.75, s12], [52.35, s13], [55.05, s14], [58.35, s15], [60.85, s16]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < 60.85, overlay: () => { if (t < 4.85) headline(t); masthead(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
