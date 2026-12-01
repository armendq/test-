// FAULT FRAME, episode 2: the Hubble mirror, 1990. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, BLUE, GREEN } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const L0 = (l) => TM.lines[l - 1].t0;
const DUR = TM.dur, END = TM.end;
const MONO = 'DejaVu Sans Mono';
const cam = camera(42);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const tag3 = (t, v, txt, t0, o = {}) => { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); };
const DARK = { bg: GRAPH, color: '#FFFFFF' };
const SILVER = '#C9D0D8';

function grid2d(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.1 * a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.18 * a; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}

// ===================================================================================== DESK: graphite bench, blueprint sheet, the mirror on its test rig, the template
const DESK = new THREE.Scene(); DESK.background = new THREE.Color(0x0F1217);
lights(DESK, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: 1.05, sun: 0xFFF1E2, sunI: 2.2, pos: [-7, 15, 9], span: 18 });
const bench = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(6); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); bench.wrapS = bench.wrapT = THREE.RepeatWrapping; bench.repeat.set(6, 4);
box(48, 0.6, 34, toon('#FFFFFF', { map: bench }), { p: [0, -0.3, 0], to: DESK });
const blue = canvasTex(2048, 1500, (g, w, h) => {
  g.fillStyle = '#13263A'; g.fillRect(0, 0, w, h);
  for (let x = 0; x <= w; x += 32) { g.strokeStyle = x % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = x % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 32) { g.strokeStyle = y % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = y % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(238,241,244,0.6)'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
  g.strokeStyle = 'rgba(238,241,244,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.3, h * 0.5, 420, 0, 7); g.stroke(); g.beginPath(); g.arc(w * 0.3, h * 0.5, 80, 0, 7); g.stroke();
  g.strokeStyle = ORANGE; g.lineWidth = 4; g.strokeRect(w - 560, h - 230, 520, 190); g.fillStyle = ORANGE; g.font = `900 52px Inter`; g.fillText('FAULT FRAME', w - 530, h - 160); g.font = `700 34px ${MONO}`; g.fillStyle = '#EEF1F4'; g.fillText('CASE 002  HST 1990', w - 530, h - 105); g.fillText('SCHEMATIC', w - 530, h - 62);
});
mesh(new THREE.PlaneGeometry(36, 26), toon('#FFFFFF', { map: blue }), { cast: false, r: [-Math.PI / 2, 0, 0], p: [0, 0.012, 0], to: DESK });
// the primary mirror (2.4 m, schematic): a thick disc with a center hole and a silvered face
const faceTex = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w * 0.42, h * 0.38, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, '#D8E2EE'); gr.addColorStop(1, '#8FA3BA'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 6; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, i * 42, 0, 7); g.stroke(); } g.fillStyle = '#20252C'; g.beginPath(); g.arc(w / 2, h / 2, 54, 0, 7); g.fill(); });
const mirror = new THREE.Group(); DESK.add(mirror);
cyl(2.0, 2.0, 0.42, toon('#8E99A6'), { p: [0, 0.21, 0], to: mirror }, 64);
mesh(new THREE.CircleGeometry(1.96, 64), new THREE.MeshPhongMaterial({ map: faceTex, shininess: 120, specular: 0xffffff }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.425, 0], to: mirror, cast: false });
const rig = new THREE.Group(); DESK.add(rig); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cyl(0.12, 0.16, 1.6, toon(GRAPH2), { p: [Math.cos(a) * 1.5, 0.8, Math.sin(a) * 1.5], to: rig }, 12); } cyl(2.2, 2.2, 0.12, toon('#3A414B'), { p: [0, 1.62, 0], to: rig }, 48);
mirror.position.set(0, 1.68, 0);
// the two warning tests: small rigs with screens
function screenTex() { return canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#071810'; g.fillRect(0, 0, w, h); }); }
function labelTex(text) { return canvasTex(768, 96, (g, w, h) => { g.fillStyle = '#EEF1F4'; g.fillRect(0, 0, w, h); g.fillStyle = '#16191E'; g.font = `900 46px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); }); }
function makeTest(x, z, label) {
  const g = new THREE.Group(); DESK.add(g); g.position.set(x, 0, z);
  box(2.4, 1.6, 1.6, toon('#B9B3A6'), { p: [0, 0.8, 0], to: g }); cyl(0.3, 0.3, 1.2, toon(SILVER), { p: [0, 1.9, 0], to: g }, 20);
  const tex = screenTex(); mesh(new THREE.PlaneGeometry(1.9, 1.0), new THREE.MeshBasicMaterial({ map: tex }), { cast: false, recv: false, p: [0, 0.9, 0.81], to: g });
  mesh(new THREE.PlaneGeometry(2.6, 0.32), new THREE.MeshBasicMaterial({ map: labelTex(label) }), { cast: false, recv: false, p: [0, 1.85 + 0.9, 0.0], to: g });
  g.userData.tex = tex; return g;
}
const testA = makeTest(-0.95, 6.2, 'INVERSE NULL CORRECTOR'), testB = makeTest(0.95, 6.2, 'LENS-ONLY NULL CORRECTOR'); [testA, testB].forEach(g => g.scale.setScalar(0.42));
function screen(test, mode, t) { const c = test.userData.tex.image, g = c.getContext('2d'); g.fillStyle = mode === 'err' ? (Math.floor(t * 4) % 2 ? '#3A0B0B' : '#5A1010') : '#071810'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = mode === 'err' ? RED2 : '#3DDC84'; g.font = `900 92px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mode === 'err' ? 'ERROR' : 'TEST', c.width / 2, c.height / 2); g.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < c.height; y += 4) g.fillRect(0, y, c.width, 2); test.userData.tex.needsUpdate = true; }
// the template: reflective null corrector (schematic), two small mirrors and a lens on a frame, a metering rod, a cap, an interferometer
const rnc = new THREE.Group(); DESK.add(rnc); rnc.position.set(0, 0, -6.0);
box(0.3, 7.0, 0.3, toon(GRAPH2), { p: [-1.6, 3.5, 0], to: rnc }); box(0.3, 7.0, 0.3, toon(GRAPH2), { p: [1.6, 3.5, 0], to: rnc });
const mUp = cyl(0.9, 0.9, 0.18, toon(SILVER), { p: [0, 6.2, 0], to: rnc }, 40), mLo = cyl(0.9, 0.9, 0.18, toon(SILVER), { p: [0, 1.0, 0], to: rnc }, 40);
const lensMat = new THREE.MeshPhongMaterial({ color: 0x9ED8FF, transparent: true, opacity: 0.75, shininess: 140, specular: 0xffffff });
const lens = new THREE.Group(); rnc.add(lens); mesh(new THREE.SphereGeometry(0.55, 32, 16), lensMat, { s: [1, 0.22, 1], to: lens }); cyl(0.6, 0.6, 0.06, toon(ORANGE), { to: lens }, 32);
const lensHome = 3.6; lens.position.set(0, lensHome, 0);
const ghost = new THREE.Group(); rnc.add(ghost); mesh(new THREE.SphereGeometry(0.55, 32, 16), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, wireframe: true, transparent: true, opacity: 0.45 }), { s: [1, 0.22, 1], to: ghost, cast: false }); ghost.position.set(0, lensHome, 0); ghost.visible = false;
const rod = new THREE.Group(); rnc.add(rod); cyl(0.09, 0.09, 2.2, toon('#D6D9DD'), { p: [0, 1.1, 0], to: rod }, 16);
const capTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#121417'; g.fillRect(0, 0, w, h); g.fillStyle = '#C9D0D8'; g.beginPath(); g.ellipse(w * 0.62, h * 0.4, 34, 22, 0.5, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w / 2, h / 2, 16, 0, 7); g.fill(); g.strokeStyle = '#2A2F36'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.stroke(); });
const cap = new THREE.Group(); rod.add(cap); cap.position.set(0, 2.18, 0); cyl(0.26, 0.26, 0.12, toon('#1A1D22'), { to: cap }, 32); mesh(new THREE.CircleGeometry(0.255, 32), new THREE.MeshBasicMaterial({ map: capTex }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.062, 0], to: cap, cast: false });
rod.position.set(0, 1.12, 0);
const spacers = []; for (let i = 0; i < 3; i++) { const s = cyl(0.62, 0.62, 0.06, toon(ORANGE), { to: rnc }, 32); s.visible = false; spacers.push(s); }
const interf = new THREE.Group(); rnc.add(interf); box(1.2, 0.9, 1.2, toon('#B9B3A6'), { to: interf }); cyl(0.18, 0.18, 0.5, toon(GRAPH2), { r: [0, 0, Math.PI / 2], p: [-0.75, 0, 0], to: interf }, 16); interf.position.set(3.4, 5.2, 0);
const beamMat = new THREE.MeshBasicMaterial({ color: 0xFF6A13, transparent: true, opacity: 0.95 });
const beam = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), beamMat, { cast: false, recv: false, to: rnc }); beam.visible = false;
const beamGlow = glow(0xFF8A3A, 0.9, { to: rnc, a: 0.0 });
function setBeam(a, b, k = 1) { const e = a.clone().lerp(b, k); const d = e.clone().sub(a); beam.visible = k > 0.01; beam.position.copy(a).addScaledVector(d, 0.5); beam.scale.set(1, Math.max(0.001, d.length()), 1); beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); beamGlow.position.copy(e); beamGlow.material.opacity = k > 0.98 ? 0.9 : 0; }

// ===================================================================================== SPACE: the telescope in orbit
const SPACE = new THREE.Scene(); SPACE.background = new THREE.Color(0x0B0E13);
lights(SPACE, { sky: 0xC8D4FF, ground: 0x0C0F14, hemi: 0.6, sun: 0xFFF2E2, sunI: 2.6, pos: [-16, 9, 12], span: 16 });
const earthTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2E6FC7'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(120,170,90,0.85)'; g.beginPath(); g.ellipse(r() * w, h * 0.2 + r() * h * 0.6, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 90, 6 + r() * 14, r(), 0, 7); g.fill(); } });
const earthM = mesh(new THREE.SphereGeometry(30, 64, 40), new THREE.MeshLambertMaterial({ map: earthTex }), { cast: false, recv: false, p: [0, -36, -10], to: SPACE });
glow(0x6FA8FF, 75, { p: [0, -36, -12], to: SPACE, a: 0.35 });
{ const g = new THREE.BufferGeometry(); const r = rnd(3); const p = []; for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, b = (r() - 0.2) * Math.PI * 0.6, d = 140 + r() * 40; p.push(Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); SPACE.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xDDE4EE, size: 0.6 }))); }
const cells = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#1B2E5A'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,190,255,0.55)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
function makeScope(parent) {
  const g = new THREE.Group(); parent.add(g);
  cyl(1.0, 1.0, 4.2, toon(SILVER), { p: [0, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 32); cyl(1.08, 1.08, 1.4, toon('#8E99A6'), { p: [-2.6, 0, 0], r: [0, 0, Math.PI / 2], to: g }, 32);
  const door = mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 32), toon('#9AA3AD'), { p: [2.15, 0.6, 0], r: [0, 0, 0.9], to: g });
  for (const s of [-1, 1]) { const w = new THREE.Group(); g.add(w); box(2.6, 0.04, 1.1, toon('#FFFFFF', { map: cells }), { p: [0, 0, s * 2.0], to: w }); box(0.06, 0.06, 1.0, toon(SILVER), { p: [0, 0, s * 1.05], to: w }); w.position.set(-0.6, 0, 0); }
  return g;
}
const scope = makeScope(SPACE);
const deskScope = makeScope(DESK); deskScope.visible = false;

// ===================================================================================== overlays
function headline(t) {                     // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 250 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-470 + 10, -140 + 12, 940, 280); ctx.fillStyle = GRAPH; ctx.fillRect(-470, -140, 940, 280);
  ctx.fillStyle = ORANGE; ctx.fillRect(-470, -140, 940, 8); ctx.fillRect(-470, 132, 940, 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 34px Inter'; ctx.fillText('HUBBLE, 1990', 0, -86);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 88px Inter'; ctx.fillText('POLISHED PERFECTLY.', 0, -10); ctx.fillStyle = ORANGE; ctx.fillText('WRONG SHAPE.', 0, 80); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(40, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 2', 320, 34); ctx.restore();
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
// the star card: a sharp point that spreads into a blur (k 0 sharp, 1 blurred)
function starCard(x, y, s, k, a = 1, label) {
  if (a <= 0) return; const w = 360 * s, h = 360 * s; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = '#05070A'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  const core = lerp(10, 26, k) * s, halo = lerp(14, 150, k) * s;
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, halo); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(lerp(0.6, 0.12, k), `rgba(255,250,235,${lerp(0.9, 0.55, k)})`); gr.addColorStop(1, 'rgba(255,240,220,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, halo, 0, 7); ctx.fill();
  if (k > 0.2) { ctx.strokeStyle = `rgba(255,240,220,${0.35 * k})`; ctx.lineWidth = 3; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(0, 0, halo * (0.35 + i * 0.18), 0, 7); ctx.stroke(); } }
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, core * 0.4, 0, 7); ctx.fill();
  if (label) { ctx.fillStyle = ORANGE; ctx.font = `900 ${30 * s}px Inter`; ctx.textAlign = 'center'; ctx.fillText(label, 0, h / 2 - 22 * s); }
  ctx.restore();
}
// mirror profile chart (schematic): the right curve and the polished one, flatter toward the edge
function profile(t, x, y, k, a = 1) {
  if (a <= 0) return; const w = 900, h = 520; ctx.save(); ctx.globalAlpha = a; ctx.translate(x - w / 2, y - h / 2);
  ctx.fillStyle = 'rgba(12,14,18,0.86)'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.strokeRect(0, 0, w, h);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('MIRROR SURFACE, SCHEMATIC', 30, 52); ctx.fillStyle = '#8A94A3'; ctx.font = '700 26px Inter'; ctx.fillText('error exaggerated', 30, 88);
  const cx = w / 2, base = 400, R = 380;
  const curve = (flat, col, dash, prog) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash(dash); ctx.beginPath(); const n = 60; for (let i = 0; i <= n * prog; i++) { const u = i / n * 2 - 1; const yy = base - 230 * u * u * (1 - flat * u * u); const xx = cx + u * R; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); };
  curve(0, '#EEF1F4', [18, 14], 1); curve(0.55 * k, ORANGE, [], clamp(k * 1.2));
  ctx.fillStyle = '#EEF1F4'; ctx.font = '800 28px Inter'; ctx.fillText('DESIGN', 40, 160); ctx.fillStyle = ORANGE; ctx.fillText('AS POLISHED', 40, 200);
  if (k > 0.6) { ctx.strokeStyle = RED2; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + R * 0.92, base - 230 * 0.85 * (1 - 0.28), 64, 0, 7); ctx.stroke(); ctx.fillStyle = RED2; ctx.font = '900 30px Inter'; ctx.textAlign = 'right'; ctx.fillText('TOO FLAT AT THE EDGE', w - 30, h - 30); }
  ctx.restore();
}
function checks(t, x, y, n, ok, t0, label) {      // a row of results: green checks or red crosses
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(12,14,18,0.82)'; ctx.fillRect(-250, -120, 500, 240); ctx.strokeStyle = ok ? GREEN : RED2; ctx.lineWidth = 4; ctx.strokeRect(-250, -120, 500, 240);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, 0, -78);
  for (let i = 0; i < n; i++) { const s = pop(t, t0 + i * 0.18); if (s <= 0) continue; const cx = (i - (n - 1) / 2) * 140; ctx.save(); ctx.translate(cx, 30); ctx.scale(s, s); ctx.strokeStyle = ok ? GREEN : RED2; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); if (ok) { ctx.moveTo(-36, 0); ctx.lineTo(-10, 26); ctx.lineTo(38, -30); } else { ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.moveTo(30, -30); ctx.lineTo(-30, 30); } ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// ===================================================================================== state helpers
function deskReset() { lens.visible = true; mirror.visible = rig.visible = true; mirror.position.set(0, 1.68, 0); mirror.rotation.set(0, 0, 0); deskScope.visible = false; testA.visible = testB.visible = true; rnc.visible = true; lens.position.y = lensHome; ghost.visible = false; spacers.forEach(s => s.visible = false); beam.visible = false; beamGlow.material.opacity = 0; screen(testA, 'ok', 0); screen(testB, 'ok', 0); }
const ROD_TIP = () => V(0, 1.12 + 2.2 + 0.06, 0);     // rod tip in rnc space (top of the cap)

// ===================================================================================== SHOTS
function s01(t) {        // L1: the mirror on its rig, polished almost perfectly, to the wrong shape
  deskReset(); rnc.visible = false; testA.visible = testB.visible = false; const k = ease(seg(t, 0, L0(2)));
  shot(k, V(0.5, 6.2, 7.2), V(0.3, 5.4, 6.2), V(0, 1.6, 0), V(0, 1.7, 0)); fov(44);
  mirror.rotation.y = t * 0.15; paint(DESK, cam); grid2d(0.7);
  starCard(W / 2 - 210, 780, 0.72, 0, 1, 'DESIGNED'); starCard(W / 2 + 210, 780, 0.72, 1, 1, 'DELIVERED');
}
function s02(t) {        // L2: 2.4 m wide, bound for orbit, no one can polish it again
  deskReset(); rnc.visible = false; testA.visible = testB.visible = false; const t0 = L0(2), t1 = L0(3), k = ease(seg(t, t0, t1));
  const up = ease(seg(t, T(2, 'orbit') - 0.4, t1)); mirror.position.y = 1.68 + up * 6; mirror.rotation.x = up * 0.6;
  shot(k, V(0.2, 5.2, 7.0), V(0, 8.5, 9.5), V(0, 1.7, 0), V(0, 4.5, 0)); fov(44);
  paint(DESK, cam); grid2d(0.8);
  const [x1, y1] = project(V(-2.0, 2.15 + up * 6, 0), cam), [x2, y2] = project(V(2.0, 2.15 + up * 6, 0), cam);
  const s = pop(t, T(2, '24') - 0.05); if (s > 0) { ctx.save(); ctx.globalAlpha = clamp(s); ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1, y1 - 40); ctx.lineTo(x2, y2 - 40); ctx.stroke(); [x1, x2].forEach((x, i) => { ctx.beginPath(); ctx.moveTo(x, (i ? y2 : y1) - 60); ctx.lineTo(x, (i ? y2 : y1) - 20); ctx.stroke(); }); ctx.restore(); tag('2.4 m', (x1 + x2) / 2, (y1 + y2) / 2 - 100, { size: 56, scale: s }); }
  if (t > T(2, 'polish') - 0.1) tag('NO ONE CAN POLISH IT AGAIN', W / 2, 420, { size: 46, scale: pop(t, T(2, 'polish') - 0.1), ...DARK });
}
function s03(t) {        // L3 and L4: two other tests showed the error; both dismissed
  deskReset(); const t0 = L0(3), t1 = L0(5), k = ease(seg(t, t0, t1)); mirror.visible = rig.visible = true;
  const er = t > T(3, 'error') - 0.15; screen(testA, er ? 'err' : 'ok', t); screen(testB, t > T(3, 'error') + 0.1 ? 'err' : 'ok', t);
  rnc.visible = false; shot(k, V(0, 4.4, 13.2), V(0, 4.1, 12.6), V(0, 1.1, 5.0), V(0, 1.0, 5.0)); fov(44);
  paint(DESK, cam); grid2d(0.8);
  tag3(t, V(0, 2.4, 6.2), 'TWO OTHER TESTS', T(3, 'two') - 0.05, { size: 44, ...DARK });
  const [ax, ay] = project(V(-0.95, 0.5, 6.6), cam), [bx, by] = project(V(0.95, 0.5, 6.6), cam);
  if (er) { tag('TEMPLATE IS OFF', clamp(ax, 230, 850), ay - 330, { size: 34, scale: pop(t, T(3, 'error') - 0.15), bg: RED, color: '#FFFFFF', rule: '#FFFFFF' }); tag('MIRROR IS OFF', clamp(bx, 230, 850), by - 250, { size: 34, scale: pop(t, T(3, 'error') + 0.1), bg: RED, color: '#FFFFFF', rule: '#FFFFFF' }); }
  stamp(t, T(4, 'dismissed') - 0.05, 'DISMISSED', clamp(ax, 250, 850), ay + 250, { size: 56, rot: -0.12 });
  stamp(t, T(4, 'dismissed') + 0.12, 'DISMISSED', clamp(bx, 250, 850), by + 400, { size: 56, rot: 0.08 });
}
function s05(t) {        // L5: April 24, 1990, Hubble launches (in orbit)
  const t0 = L0(5), t1 = L0(6), k = ease(seg(t, t0, t1 + 0.6));
  scope.position.set(0, 0, 0); scope.rotation.set(0.15, t * 0.05 - 0.6, 0.08);
  shot(k, V(-3, 2.5, 17), V(-2, 2.0, 15), V(0, -1.2, 0), V(0, -1.0, 0)); fov(46);
  paint(SPACE, cam); grid2d(0.5);
  tag('APRIL 24, 1990', W / 2, 420, { size: 54, scale: pop(t, T(5, 'april') - 0.05), ...DARK });
}
function s06(t) {        // L6: every star comes back as a blur
  const t0 = L0(6), t1 = L0(7); s05(t); ctx.fillStyle = 'rgba(5,7,10,0.35)'; ctx.fillRect(0, 0, W, H);
  const bl = ease(seg(t, T(6, 'blur') - 0.6, T(6, 'blur') + 0.3)); starCard(W / 2, 760, 1.35, bl, eout(seg(t, t0 - 0.05, t0 + 0.25)), bl > 0.5 ? 'BLUR' : 'STAR');
}
function s07(t) {        // L7: in June, NASA announces the flaw
  s05(t); ctx.fillStyle = 'rgba(5,7,10,0.5)'; ctx.fillRect(0, 0, W, H); starCard(W / 2, 760, 1.0, 1, 0.6);
  tag('JUNE 21, 1990', W / 2, 420, { size: 54, scale: pop(t, T(7, 'june') - 0.05), ...DARK });
  stamp(t, T(7, 'flaw') - 0.05, 'FLAW ANNOUNCED', W / 2, 1480, { size: 80 });
}
function rncShot(k, p0, p1, l0, l1, f = 42) { const o = rnc.position; shot(k, p0.clone().add(o), p1.clone().add(o), l0.clone().add(o), l1.clone().add(o)); fov(f); }
function s08(t) {        // L8: one template, the reflective null corrector
  deskReset(); const t0 = L0(8), t1 = L0(9), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false;
  const ex = eout(seg(t, t0, t0 + 0.8)); mUp.position.x = ex * 0.0; lens.position.x = -ex * 0.0;
  rncShot(k, V(4.5, 4.6, 11.0), V(3.6, 4.2, 9.5), V(0, 3.6, 0), V(0, 3.4, 0), 46);
  paint(DESK, cam); grid2d(0.8);
  tag3(t, V(0, 7.3, 0).add(rnc.position), 'THE OPTICAL TEMPLATE', T(8, 'template') - 0.05, { size: 46, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
  tag3(t, V(-1.1, 6.2, 0.9).add(rnc.position), 'MIRROR', T(8, 'optical') - 0.05, { size: 34, ...DARK, dx: -120 });
  tag3(t, V(-1.1, 1.0, 0.9).add(rnc.position), 'MIRROR', T(8, 'optical') + 0.15, { size: 34, ...DARK, dx: -120 });
  tag3(t, V(0.8, lensHome, 0.9).add(rnc.position), 'LENS', T(8, 'template') - 0.05, { size: 34, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13', dx: 130 });
  if (t > T(8, 'trusted') - 0.1) tag('reflective null corrector', W / 2, 1480, { size: 40, weight: 700, scale: pop(t, T(8, 'trusted') - 0.1), ...DARK });
}
function s09(t) {        // L9: the lens set with a measuring rod and a beam of light
  deskReset(); const t0 = L0(9), t1 = L0(10), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false;
  const bk = ease(seg(t, T(9, 'beam') - 0.1, T(9, 'light') + 0.3));
  setBeam(interf.position.clone().add(V(-1.0, 0, 0)), ROD_TIP().add(V(0, 0.02, 0)), bk);
  rncShot(k, V(3.2, 4.0, 6.0), V(2.6, 3.8, 5.0), V(0, 2.8, 0), V(0.4, 3.0, 0), 44);
  paint(DESK, cam); grid2d(0.8);
  tag3(t, V(-0.4, 2.0, 0.4).add(rnc.position), 'MEASURING ROD', T(9, 'measuring') - 0.05, { size: 38, ...DARK, dx: -150 });
  tag3(t, interf.position.clone().add(V(0, 0.9, 0)).add(rnc.position), 'BEAM OF LIGHT', T(9, 'beam') - 0.05, { size: 38, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
}
function s10(t) {        // L10: the beam should have bounced off the rod's polished tip
  deskReset(); const t0 = L0(10), t1 = L0(11), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false;
  setBeam(interf.position.clone().add(V(-1.0, 0, 0)), ROD_TIP().add(V(0, 0.02, 0)), 1);
  lens.visible = false; rncShot(k, V(1.0, 4.6, 2.6), V(0.7, 4.3, 2.0), V(0, 3.36, 0), V(0, 3.36, 0), 40);
  paint(DESK, cam); grid2d(0.6);
  const [x, y] = project(ROD_TIP().add(rnc.position), cam); const s = pop(t, T(10, 'polished') - 0.2);
  if (s > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = GREEN; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-76, 0); ctx.moveTo(76, 0); ctx.lineTo(100, 0); ctx.moveTo(0, -100); ctx.lineTo(0, -76); ctx.moveTo(0, 76); ctx.lineTo(0, 100); ctx.stroke(); ctx.restore(); tag('TARGET: THE ROD TIP', W / 2, 420, { size: 44, scale: s, bg: GREEN, color: '#0B0E13', rule: '#0B0E13' }); }
}
function s11(t) {        // L11: a fleck of coating gone from the cap, the light bounced off the cap
  deskReset(); const t0 = L0(11), t1 = L0(12), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false;
  const hit = t > T(11, 'bounced') - 0.1; const capSpot = ROD_TIP().add(V(0.09, 0.0, -0.05));
  setBeam(interf.position.clone().add(V(-1.0, 0, 0)), hit ? capSpot : ROD_TIP(), 1);
  lens.visible = false; rncShot(k, V(0.7, 4.0, 1.4), V(0.5, 3.9, 1.0), V(0, 3.34, 0), V(0.05, 3.34, 0), 36);
  paint(DESK, cam); grid2d(0.5);
  const [x, y] = project(ROD_TIP().add(V(0.09, 0, -0.05)).add(rnc.position), cam);
  tag('CHIPPED COATING', W / 2, 420, { size: 46, scale: pop(t, T(11, 'fleck') - 0.1), bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' });
  if (hit) { const s = pop(t, T(11, 'bounced') - 0.1); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = RED2; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.stroke(); ctx.restore(); tag('LIKELY: THE BEAM HIT THE CAP', W / 2, 1480, { size: 44, scale: pop(t, T(11, 'bounced') - 0.1), bg: RED, color: '#FFFFFF', rule: '#FFFFFF' }); }
}
function s12(t) {        // L12: spacers added, the lens 1.3 mm too far
  deskReset(); const t0 = L0(12), t1 = L0(13), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false;
  const sp = ease(seg(t, T(12, 'spacers') - 0.1, T(12, 'added') + 0.3)), mv = ease(seg(t, T(12, 'lens') - 0.1, T(12, 'sat') + 0.2));
  spacers.forEach((s, i) => { s.visible = sp > 0; s.position.set(lerp(3.5, 0, ease(clamp(sp * 1.6 - i * 0.3))), lensHome - 0.12 + i * 0.07, 0); });
  ghost.visible = mv > 0.2; lens.position.y = lensHome + mv * 0.45;
  rncShot(k, V(3.0, 4.2, 4.6), V(2.4, 4.0, 3.8), V(0, 3.8, 0), V(0, 3.9, 0), 40);
  paint(DESK, cam); grid2d(0.7);
  const [ax, ay] = project(V(0.9, lensHome, 0).add(rnc.position), cam), [bx, by] = project(V(0.9, lensHome + 0.45, 0).add(rnc.position), cam);
  const s = pop(t, T(12, '13') - 0.1); if (s > 0) { ctx.save(); ctx.globalAlpha = clamp(s); ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ax + 30, ay); ctx.lineTo(ax + 90, ay); ctx.moveTo(bx + 30, by); ctx.lineTo(bx + 90, by); ctx.moveTo(ax + 70, ay); ctx.lineTo(bx + 70, by); ctx.stroke(); ctx.restore(); tag('1.3 mm TOO FAR', clamp(ax + 250, 300, 800), (ay + by) / 2, { size: 50, scale: s, bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' }); }
  if (t > T(12, 'spacers')) tag('SPACERS', W / 2, 420, { size: 44, scale: pop(t, T(12, 'spacers')), ...DARK });
}
function s13(t) {        // L13: polished to match the template: too flat toward the edge, ten times past the limit
  deskReset(); const t0 = L0(13), t1 = L0(14), k = ease(seg(t, t0, t1)); testA.visible = testB.visible = false; rnc.visible = false;
  mirror.rotation.y = t * 0.6; shot(k, V(0, 9.5, 5.5), V(0, 9.0, 4.8), V(0, 1.6, 0), V(0, 1.6, 0)); fov(44);
  paint(DESK, cam, 1, 'brightness(0.6)'); grid2d(0.8);
  profile(t, W / 2, 640, ease(seg(t, T(13, 'polished') - 0.2, T(13, 'edge') + 0.3)), eout(seg(t, t0 - 0.05, t0 + 0.3)));
  if (t > T(13, 'ten') - 0.1) stamp(t, T(13, 'ten') - 0.1, '10x THE LIMIT', W / 2, 1480, { size: 84, color: ORANGE });
}
function s14(t) {        // L14: the mirror passed every test it trusted
  deskReset(); rnc.visible = false; const t0 = L0(14), k = ease(seg(t, t0, END)); screen(testA, 'err', t); screen(testB, 'err', t);
  shot(k, V(0, 7.5, 13.5), V(0, 7.2, 12.8), V(0, 1.5, 3.4), V(0, 1.5, 3.4)); fov(46);
  paint(DESK, cam, 1, 'brightness(0.55)'); grid2d(0.8);
  checks(t, W / 2, 470, 3, true, t0 + 0.05, 'THE TEMPLATE');
  checks(t, W / 2, 1450, 2, false, T(14, 'trusted') - 0.2, 'THE TWO IT DISMISSED');
}
function s15(t) {        // end: ERROR FOUND, the tally, the next fault
  deskReset(); testA.visible = testB.visible = false; const k = ease(seg(t, END, DUR));
  rncShot(k, V(1.5, 4.4, 3.2), V(1.4, 4.3, 3.0), V(0, 3.36, 0), V(0, 3.36, 0), 40); setBeam(interf.position.clone().add(V(-1.0, 0, 0)), ROD_TIP().add(V(0.09, 0, -0.05)), 1);
  paint(DESK, cam, 1, 'brightness(0.5)'); grid2d(0.6);
}
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 600, { size: 120, rot: -0.08, sub: 'LIKELY CAUSE: THE BEAM HIT THE CAP', subK: 0.36 });
  const b = eback(seg(t, t0 + 0.4, t0 + 0.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 250 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 0.8, t0 + 1.05)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 0.8 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('2', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 0.9, t0 + 1.3)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1460 + (1 - n) * 700);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-470 + 12, -170 + 14, 940, 340); ctx.fillStyle = PAPER; ctx.fillRect(-470, -170, 940, 340); ctx.fillStyle = GRAPH; ctx.fillRect(-470, -170, 940, 70); ctx.fillStyle = ORANGE; ctx.fillRect(-470, -100, 940, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT', 0, -134);
    ctx.fillStyle = INK; ctx.font = '900 54px Inter'; ctx.fillText('AN AIRLINER THAT RAN', 0, -36); ctx.fillText('OUT OF FUEL IN MID-AIR', 0, 32); ctx.font = '700 40px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('1983', 0, 110); ctx.restore();
  }
}

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [L0(2), s02], [L0(3), s03], [L0(5), s05], [L0(6), s06], [L0(7), s07], [L0(8), s08], [L0(9), s09], [L0(10), s10], [L0(11), s11], [L0(12), s12], [L0(13), s13], [L0(14), s14], [END, s15]].map(([a, f], i) => [i ? a - 0.12 : 0, f]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < L0(2)) headline(t); masthead(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
