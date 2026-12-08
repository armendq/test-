// Where It Goes 22 (3D): why highways have grooves that make your car roar (scenario WIG-C5, shoulder rumble strips), the first film under LEAD PLAN 26d.
// Dramatized: the driver, her car, her drift and the place are invented; the cutaway and the see-through car are schematic. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, cone, lights, skyDome, project, setCaptions, finish, paint, camera, aim, canvasTex, GM, glow, R } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const fov = (f) => { cam.fov = f; cam.updateProjectionMatrix(); };
const look = (p, l, f = 38, roll = 0) => { const c = window.CAM; if (c) { aim(cam, V(c[0], c[1], c[2]), V(c[3], c[4], c[5])); fov(c[6] ?? f); } else { aim(cam, p, l, roll); fov(f); } };
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', RED = '#D7262E', YEL = '#FFD23F', GRN = '#1E8A4C';
const LAST = TM.last;
// ---------------------------------------------------------------- 2D overlays in the Where It Goes look
function tape(text, x, y, o = {}) {           // black words on yellow tape (signature)
  const s = o.scale ?? 1; if (s <= 0.001) return; const size = o.size ?? 62;
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.8, h = size * 1.34;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 7, -h / 2 + 9, w, h);
  ctx.fillStyle = o.bg ?? YEL; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (i % 2 ? 6 : 0), -h / 2 + h * i / 6); ctx.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(w / 2 - (i % 2 ? 6 : 0), -h / 2 + h * i / 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.color ?? '#111'; ctx.fillText(text, 0, size * 0.04); ctx.restore();
}
function tag(text, x, y, o = {}) {            // white card, black type, red rule
  const s = o.scale ?? 1; if (s <= 0.001) return; const size = o.size ?? 48;
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
  ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const extra = o.tick || o.cross ? size : 0, w = ctx.measureText(text).width + size * 0.9 + extra, h = size * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = o.bg ?? '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = o.rule ?? RED; ctx.fillRect(-w / 2, -h / 2, 14, h);
  ctx.fillStyle = o.color ?? '#111'; ctx.fillText(text, 7 - extra * 0.5, size * 0.04);
  const tx = w / 2 - size * 0.85; ctx.lineWidth = size * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.tick) { ctx.strokeStyle = GRN; ctx.beginPath(); ctx.moveTo(tx - size * 0.28, 0); ctx.lineTo(tx - size * 0.06, size * 0.24); ctx.lineTo(tx + size * 0.32, -size * 0.26); ctx.stroke(); }
  if (o.cross) { ctx.strokeStyle = RED; const r = size * 0.26; ctx.beginPath(); ctx.moveTo(tx - r, -r); ctx.lineTo(tx + r, r); ctx.moveTo(tx + r, -r); ctx.lineTo(tx - r, r); ctx.stroke(); }
  ctx.restore();
}
function stamp(text, x, y, k, o = {}) {       // red rubber stamp slamming in
  if (k <= 0) return; const s = lerp(1.9, 1, eout(clamp(k * 1.6))), a = clamp(k * 3), size = o.size ?? 92;
  ctx.save(); ctx.globalAlpha = a * (o.a ?? 1); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.7, h = size * 1.45; if (o.fill) { ctx.fillStyle = o.fill; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); } ctx.strokeStyle = o.color ?? RED; ctx.lineWidth = Math.max(6, size * 0.13);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.stroke(); ctx.lineWidth = Math.max(3, size * 0.045); ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED; ctx.fillText(text, 0, size * 0.05); ctx.restore();
}
function chip(text, x, y, a = 1, o = {}) { ctx.save(); ctx.globalAlpha = 0.88 * a; ctx.font = `700 ${o.size ?? 30}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const w = ctx.measureText(text).width + 36; ctx.fillStyle = o.bg ?? 'rgba(17,17,17,0.58)'; ctx.beginPath(); ctx.roundRect(x, y - 33, w, 46, 10); ctx.fill(); ctx.fillStyle = o.color ?? '#fff'; ctx.fillText(text, x + 18, y); ctx.restore(); }
const dramatized = (a = 1) => chip('DRAMATIZED', 60, 1452, a);
const illustrative = (a = 1, y = 1452) => chip('ILLUSTRATIVE', 60, y, a, { bg: 'rgba(17,17,17,0.66)' });
function routeDots(pts, k, o = {}) {           // the dotted route line in screen space (signature)
  if (k <= 0 || pts.length < 2) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  const stop = L * k, gap = o.gap ?? 34; ctx.save(); ctx.fillStyle = o.color ?? RED; ctx.globalAlpha = o.a ?? 1;
  let acc = 0, next = 0;
  for (let i = 1; i < pts.length && acc < stop; i++) { const d = seglen[i - 1]; while (next <= acc + d && next <= stop) { const u = (next - acc) / d; ctx.beginPath(); ctx.arc(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), o.r ?? 9, 0, 7); ctx.fill(); next += gap; } acc += d; }
  ctx.restore();
}

// ---------------------------------------------------------------- the world: a new divided highway in daylight. The car drives toward -z; the world scrolls toward +z.
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xEEF2F6, 60, 260);
skyDome(S, [[0, '#7DB6E8'], [0.42, '#D6EAF8'], [0.5, '#EEF2F6'], [1, '#EEF2F6']], 320);
const LS = lights(S, { pos: [8, 14, -6], span: 12, sunI: 2.3, hemi: 1.2 });
const ASPH = 0x3D424B, SHLD = 0x4A4F59;
mesh(new THREE.PlaneGeometry(1200, 1200), toon(0xC9D3BE), { r: [-Math.PI / 2, 0, 0], p: [0, -0.02, 0], to: S, cast: false });            // pale grass
const RL = 420;                                                                                                                          // road length
box(7.2, 0.02, RL, toon(ASPH), { p: [0, -0.01, 0], to: S, cast: false });                                                               // two lanes x -3.6..3.6
box(1.4, 0.02, RL, toon(SHLD), { p: [-4.3, -0.01, 0], to: S, cast: false }); box(2.4, 0.02, RL, toon(SHLD), { p: [4.8, -0.01, 0], to: S, cast: false });
box(7.2, 0.02, RL, toon(ASPH), { p: [-12.3, -0.01, 0], to: S, cast: false });                                                           // the other carriageway x -15.9..-8.7
box(1.4, 0.02, RL, toon(SHLD), { p: [-8.0, -0.01, 0], to: S, cast: false }); box(2.4, 0.02, RL, toon(SHLD), { p: [-17.1, -0.01, 0], to: S, cast: false });
const lineM = toon(0xF7F8FA), yelM = toon(0xF2C230);
box(0.15, 0.024, RL, yelM, { p: [-3.6, 0, 0], to: S, cast: false }); box(0.15, 0.024, RL, lineM, { p: [3.6, 0, 0], to: S, cast: false });
box(0.15, 0.024, RL, yelM, { p: [-8.7, 0, 0], to: S, cast: false }); box(0.15, 0.024, RL, lineM, { p: [-15.9, 0, 0], to: S, cast: false });
// moving parts: each in a group shifted by (v t) mod its period
const MOV = [];
function mover(period) { const g = new THREE.Group(); S.add(g); MOV.push({ g, period }); return g; }
const gDash = mover(12), gGroove = mover(0.3), gPost = mover(24);
for (let z = -RL / 2; z < RL / 2; z += 12) { box(0.15, 0.024, 3, lineM, { p: [0, 0, z], to: gDash, cast: false }); box(0.15, 0.024, 3, lineM, { p: [-12.3, 0, z], to: gDash, cast: false }); }
const GROOVE = 0x17191E, BANDS = [-4.05, 4.05, -8.25, -16.35];
const NG = Math.floor(300 / 0.3);
const grooves = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.02, 0.18), toon(GROOVE), NG * BANDS.length); grooves.receiveShadow = true;
{ const m = new THREE.Matrix4(); let i = 0; for (const x of BANDS) for (let k = 0; k < NG; k++) { m.makeTranslation(x, 0.003, -150 + k * 0.3); grooves.setMatrixAt(i++, m); } }
gGroove.add(grooves);
const r0 = rnd(7);
for (let z = -RL / 2; z < RL / 2; z += 24) {
  for (const x of [7.4, -19.2]) { cyl(0.05, 0.05, 0.8, toon(0xF4F5F7), { p: [x, 0.4, z], to: gPost }, 8); cyl(0.06, 0.06, 0.12, toon(RED === '#D7262E' ? 0xD7262E : 0xffffff), { p: [x, 0.86, z], to: gPost, cast: false }, 8); }
  for (let j = 0; j < 2; j++) { const x = (r0() < 0.5 ? 1 : -1) * (24 + r0() * 30) + (r0() < 0.5 ? 0 : -6), h = 2 + r0() * 3; cone(0.9 + r0() * 0.6, h, toon([0x9DB38C, 0x8FA77F, 0xAFC39C][j % 3]), { p: [x, h / 2, z + r0() * 20], to: gPost }, 10); cyl(0.12, 0.14, 0.8, toon(0x8A7560), { p: [x, 0.0, z], to: gPost }, 6); }
}
for (let i = 0; i < 9; i++) { const x = (i % 2 ? 1 : -1) * (90 + i * 22), z = -200 + i * 30; sph(28 + i * 3, toon(0xB9C7AE), { p: [x, -14, z], to: S, cast: false }, 16); }   // low hills
function world(t, v = 27) { LS.sun.position.set(8, 14, -6); LS.sun.target.position.set(0, 0, 0); LS.sun.target.updateMatrixWorld(); for (const m of MOV) m.g.position.z = ((v * t) % m.period + m.period) % m.period; }

// ---------------------------------------------------------------- the car (white, no badge, no face: the person is the hero)
function makeCar(col = 0xF6F7F9) {
  const g = new THREE.Group(), body = toon(col), dark = toon(0x2B3340), glass = toon(0x5E7A96);
  box(1.8, 0.55, 4.4, body, { p: [0, 0.725, 0], to: g }); box(1.62, 0.48, 2.3, toon(0xE3E7EC), { p: [0, 1.24, 0.25], to: g });
  box(1.64, 0.32, 2.0, glass, { p: [0, 1.25, 0.25], to: g, cast: false }); box(1.5, 0.05, 0.62, glass, { p: [0, 1.16, -1.0], r: [0.55, 0, 0], to: g, cast: false }); box(1.5, 0.05, 0.5, glass, { p: [0, 1.18, 1.5], r: [-0.6, 0, 0], to: g, cast: false });
  box(1.66, 0.1, 4.42, dark, { p: [0, 0.47, 0], to: g, cast: false });
  for (const sx of [-1, 1]) { box(0.3, 0.12, 0.05, toon(0xFFFDF0), { p: [sx * 0.6, 0.82, -2.21], to: g, cast: false }); box(0.34, 0.12, 0.05, toon(0xD7262E), { p: [sx * 0.6, 0.86, 2.21], to: g, cast: false }); }
  const wheels = [];
  for (const [sx, z] of [[-1, -1.35], [1, -1.35], [-1, 1.35], [1, 1.35]]) {
    const w = new THREE.Group(); w.position.set(sx * 0.78, 0.33, z); g.add(w);
    const tire = cyl(0.33, 0.33, 0.22, toon(0x24262C), { r: [0, 0, Math.PI / 2], to: w }, 24); cyl(0.2, 0.2, 0.23, toon(0xB8BEC8), { r: [0, 0, Math.PI / 2], to: w }, 18);
    for (let k = 0; k < 5; k++) box(0.235, 0.05, 0.05, toon(0x8D949F), { p: [0, Math.cos(k * 1.2566) * 0.12, Math.sin(k * 1.2566) * 0.12], to: w, cast: false });
    wheels.push(w);
  }
  S.add(g); return { g, wheels };
}
const CAR = makeCar();
const OTH = [makeCar(0xC9CED6), makeCar(0xE7E1D6), makeCar(0xD9DEE5)];
function carAt(c, x, z, t, o = {}) {
  c.g.visible = true; const hop = o.hop ?? 0; c.g.position.set(x, hop * 0.012 * Math.abs(Math.sin(t * 90)), z); c.g.rotation.set(hop * 0.004 * Math.sin(t * 77), o.yaw ?? 0, hop * 0.006 * Math.sin(t * 63));
  c.wheels.forEach(w => (w.rotation.x = -(o.spin ?? t * 27 / 0.33)));
}
const hideCars = () => [CAR, ...OTH].forEach(c => (c.g.visible = false));

// ---------------------------------------------------------------- the milling machine (plain, no maker), and the grooves it leaves behind
const MILL = new THREE.Group(); S.add(MILL);
{ const b = toon(0xE9ECF0), d = toon(0x5C6470);
  box(1.5, 0.9, 3.2, b, { p: [0, 0.75, 0], to: MILL }); box(1.1, 0.7, 1.0, b, { p: [0.1, 1.55, 0.6], to: MILL }); box(1.2, 0.06, 1.3, d, { p: [0.1, 2.05, 0.6], to: MILL });
  for (const z of [-1.1, 1.1]) for (const sx of [-1, 1]) cyl(0.3, 0.3, 0.3, toon(0x24262C), { p: [sx * 0.62, 0.3, z], r: [0, 0, Math.PI / 2], to: MILL }, 18);
  box(1.0, 0.36, 0.5, d, { p: [-0.1, 0.42, 2.0], to: MILL }); box(0.2, 0.6, 0.2, d, { p: [0.45, 1.6, -1.4], to: MILL });
  for (let i = 0; i < 4; i++) box(1.52, 0.12, 0.06, toon(i % 2 ? 0x111111 : 0xFFD23F), { p: [0, 0.5, -1.62 + 0.001 * i], to: MILL, cast: false }); }
const DRUM = new THREE.Group(); MILL.add(DRUM); DRUM.position.set(-0.55, 0.3, -0.2);
box(0.6, 0.36, 0.62, toon(0xD7262E), { p: [0, 0, 0], to: DRUM }); cyl(0.2, 0.2, 0.42, toon(0x2B2F38), { p: [0, -0.16, 0], r: [0, 0, Math.PI / 2], to: DRUM }, 16);
const CUT = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.02, 0.18), toon(GROOVE), 800); S.add(CUT);
const CHIPS = []; for (let i = 0; i < 40; i++) { const m = box(0.05, 0.05, 0.05, toon(0x2E3138), { to: S, cast: false }); m.visible = false; CHIPS.push(m); }
function mill(t, z0, show = true) {                // the machine at z0 cutting toward -z; grooves exist from z0 back to z0 + 60
  MILL.visible = show; CUT.visible = show; CHIPS.forEach(c => (c.visible = false)); if (!show) return;
  MILL.position.set(-3.5, 0, z0 - 0.2); const ph = (z0 % 0.3 + 0.3) % 0.3; DRUM.position.y = 0.3 - 0.04 * Math.abs(Math.sin(ph / 0.3 * Math.PI));
  const m = new THREE.Matrix4(); let n = 0; for (let z = z0 - ph + 0.3; z < z0 + 60 && n < 800; z += 0.3) { m.makeTranslation(-4.05, 0.003, z); CUT.setMatrixAt(n++, m); } CUT.count = n; CUT.instanceMatrix.needsUpdate = true;
  CHIPS.forEach((c, i) => { const u = ((t * 2.2 + i / CHIPS.length) % 1); c.visible = true; const a = i * 2.4; c.position.set(-4.05 + Math.cos(a) * 0.5 * u, 0.05 + 1.4 * u - 2.6 * u * u, z0 + 0.15 + Math.sin(a) * 0.35 * u + 0.4 * u); c.rotation.set(i + t * 9, i, t * 7); });
}

// ---------------------------------------------------------------- the driver (invented adult, drawn in ink), seen from the hood through the windshield
const SKIN = '#F1C6A0', HAIR = '#4A2E22', JACKET = '#4C78A8', JACKD = '#3A5F88';
function ink(fill, fn, lw = 9) { ctx.beginPath(); fn(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
function zig(x, y, len, ang, a = 1, n = 4) {       // a vibration mark
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= n; i++) ctx.lineTo(len * i / n, (i % 2 ? -1 : 1) * len * 0.16); ctx.stroke(); ctx.restore();
}
// st: lid 0 open..1 shut, look [x,y], brow (raise), mouth 'flat'|'o'|'smile'|'grin'|'puff', steer (rad), roar 0..1, bob (head offset y)
function driver(t, st) {
  const r = st.roar ?? 0, jx = r * 6 * Math.sin(t * 97), jy = r * 5 * Math.sin(t * 131 + 1), wj = r * 9 * Math.sin(t * 113 + 2), hb = (st.bob ?? 0);
  const cx = 540, hy = 500 + hb + jy * 0.8, HR = 168;
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  // torso and jacket
  ink(JACKET, () => { ctx.moveTo(300 + jx, 1300); ctx.lineTo(318 + jx, 860); ctx.quadraticCurveTo(330 + jx, 770, 430 + jx, 748); ctx.lineTo(650 + jx, 748); ctx.quadraticCurveTo(750 + jx, 770, 762 + jx, 860); ctx.lineTo(780 + jx, 1300); ctx.closePath(); });
  ink(SKIN, () => { ctx.moveTo(492 + jx, hy + 120); ctx.lineTo(492 + jx, 760); ctx.quadraticCurveTo(540 + jx, 800, 588 + jx, 760); ctx.lineTo(588 + jx, hy + 120); ctx.closePath(); }, 8);
  ink('#F7F2E8', () => { ctx.moveTo(470 + jx, 752); ctx.lineTo(540 + jx, 830); ctx.lineTo(610 + jx, 752); }, 7);                              // shirt collar
  ink(JACKD, () => { ctx.moveTo(430 + jx, 748); ctx.lineTo(500 + jx, 900); ctx.lineTo(470 + jx, 760); ctx.closePath(); }, 6); ink(JACKD, () => { ctx.moveTo(650 + jx, 748); ctx.lineTo(580 + jx, 900); ctx.lineTo(610 + jx, 760); ctx.closePath(); }, 6);
  ctx.save(); ctx.lineWidth = 46; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(700 + jx, 770); ctx.lineTo(420 + jx, 1290); ctx.stroke(); ctx.lineWidth = 32; ctx.strokeStyle = '#7C828C'; ctx.stroke(); ctx.restore();   // seat belt over her left shoulder
  // hair behind the head
  ink(HAIR, () => { ctx.moveTo(cx - HR - 14 + jx, hy - 10); ctx.quadraticCurveTo(cx - HR - 30 + jx, hy + 150, cx - HR + 6 + jx, hy + 178 + r * 6 * Math.sin(t * 50)); ctx.lineTo(cx + HR - 6 + jx, hy + 178 + r * 6 * Math.sin(t * 50 + 1)); ctx.quadraticCurveTo(cx + HR + 30 + jx, hy + 150, cx + HR + 14 + jx, hy - 10); ctx.arc(cx + jx, hy - 10, HR + 14, 0, Math.PI, true); ctx.closePath(); });
  // face
  ink(SKIN, () => ctx.ellipse(cx + jx, hy + 18, HR - 10, HR + 4, 0, 0, 7));
  ink(SKIN, () => ctx.ellipse(cx - HR + 4 + jx, hy + 40, 22, 34, 0, 0, 7), 7); ink(SKIN, () => ctx.ellipse(cx + HR - 4 + jx, hy + 40, 22, 34, 0, 0, 7), 7);   // ears
  const lid = clamp(st.lid ?? 0), lx = (st.look ?? [0, 0])[0] * 12, ly = (st.look ?? [0, 0])[1] * 10, ey = hy + 14, br = st.brow ?? 0;
  for (const sx of [-1, 1]) {
    const ex = cx + jx + sx * 62;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(ex, ey, 34, 38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4B3A2A'; ctx.beginPath(); ctx.arc(ex + lx, ey + ly + 4, st.wide ? 13 : 17, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + lx, ey + ly + 4, st.wide ? 7 : 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + lx + 6, ey + ly - 3, 5, 0, 7); ctx.fill();
    if (lid > 0.02) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 35, 39, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#E8B48C'; ctx.fillRect(ex - 40, ey - 42, 80, 80 * lid + 2); ctx.restore();
      ctx.beginPath(); ctx.moveTo(ex - 34, ey - 38 + 78 * lid); ctx.quadraticCurveTo(ex, ey - 44 + 82 * lid, ex + 34, ey - 38 + 78 * lid); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(ex, ey, 34, 38, 0, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - 30, ey - 60 - br * 16 + (st.knit ? sx * 8 : 0)); ctx.quadraticCurveTo(ex, ey - 72 - br * 18, ex + 30, ey - 60 - br * 16 - (st.knit ? sx * 8 : 0)); ctx.lineWidth = 9; ctx.stroke();
    ctx.fillStyle = 'rgba(232,110,100,0.35)'; ctx.beginPath(); ctx.ellipse(cx + jx + sx * 96, hy + 70, 26, 15, 0, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(cx + jx - 4, hy + 40); ctx.quadraticCurveTo(cx + jx + 14, hy + 78, cx + jx - 8, hy + 82); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();   // nose
  const my = hy + 112 + jx * 0.2, m = st.mouth ?? 'flat'; ctx.lineWidth = 8;
  if (m === 'o') ink('#7A2E2E', () => ctx.ellipse(cx + jx, my + 4, 16 + r * 4, 20 + r * 6 * Math.abs(Math.sin(t * 40)), 0, 0, 7), 7);
  else if (m === 'smile') { ctx.beginPath(); ctx.arc(cx + jx, my - 22, 34, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  else if (m === 'grin') ink('#7A2E2E', () => { ctx.moveTo(cx + jx - 40, my - 4); ctx.quadraticCurveTo(cx + jx, my + 40, cx + jx + 40, my - 4); ctx.closePath(); }, 7);
  else if (m === 'puff') { ink('#7A2E2E', () => ctx.ellipse(cx + jx, my + 2, 10, 8, 0, 0, 7), 6); }
  else { ctx.beginPath(); ctx.moveTo(cx + jx - 24, my + 4); ctx.lineTo(cx + jx + 24, my + 4); ctx.stroke(); }
  // fringe over the forehead
  ink(HAIR, () => { ctx.moveTo(cx - HR - 6 + jx, hy - 4); ctx.quadraticCurveTo(cx - 60 + jx, hy - 120, cx + 30 + jx, hy - 92); ctx.quadraticCurveTo(cx + 110 + jx, hy - 120, cx + HR + 6 + jx, hy - 4); ctx.arc(cx + jx, hy - 10, HR + 14, 0, Math.PI, true); ctx.closePath(); });
  // arms toward the wheel, then the wheel (we see its back), then her fingers wrapped over the rim
  const st0 = st.steer ?? 0, wcx = 540 + jx + wj, wcy = 1060 + jy, rx = 270, ry = 165;
  const rim = (a) => [wcx + Math.cos(a + st0) * rx, wcy + Math.sin(a + st0) * ry];
  const hl = rim(Math.PI + 0.55), hr = rim(-0.55);
  for (const [sx, h] of [[-1, hl], [1, hr]]) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 92; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(cx + sx * 205 + jx, 840); ctx.quadraticCurveTo(cx + sx * 250 + jx, 960, h[0], h[1] + 10); ctx.stroke(); ctx.lineWidth = 74; ctx.strokeStyle = JACKET; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(wcx, wcy); ctx.rotate(st0 * 0.25); ctx.lineWidth = 62; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, st0, 0, 7); ctx.stroke(); ctx.lineWidth = 44; ctx.strokeStyle = '#2F333B'; ctx.stroke();
  ctx.lineWidth = 30; ctx.strokeStyle = '#3B414B'; for (const a of [Math.PI, 0, Math.PI / 2]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a + st0) * rx * 0.92, Math.sin(a + st0) * ry * 0.92); ctx.stroke(); }
  ink('#5A616C', () => ctx.ellipse(0, 0, 70, 52, 0, 0, 7), 8); ctx.restore();
  for (const h of [hl, hr]) { ink(SKIN, () => ctx.ellipse(h[0], h[1] + 4, 40, 34, 0, 0, 7), 8); ctx.lineWidth = 5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(h[0] - 24, h[1] + 4 + i * 12); ctx.lineTo(h[0] + 22, h[1] + 4 + i * 12); ctx.stroke(); } }
  if (r > 0.05) { const a = r * (0.55 + 0.45 * Math.sin(t * 31)); zig(wcx - rx - 120, wcy - 30, 90, 0.2, a); zig(wcx + rx + 30, wcy - 30, 90, -0.2, a); zig(cx - 250 + jx, 700, 70, -0.7, a * 0.8, 3); zig(cx + 190 + jx, 660, 70, 0.7, a * 0.8, 3); }
  if (st.puff > 0) { ctx.save(); ctx.globalAlpha = st.puff * 0.8; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + jx + 70 + i * 34 * st.puff, my + 10 - i * 26 * st.puff, 18 + i * 8, 0, 7); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
// the cabin around her and the windshield frame. holes: the rear window behind her (the 3D road shows through)
function cabin(t, r) {
  const jx = r * 3 * Math.sin(t * 71), jy = r * 3 * Math.sin(t * 89);
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath(); ctx.rect(0, 0, W, 1320); ctx.moveTo(150 + jx, 250 + jy); ctx.lineTo(930 + jx, 250 + jy); ctx.lineTo(985 + jx, 610 + jy); ctx.lineTo(95 + jx, 610 + jy); ctx.closePath();
  ctx.fillStyle = '#C9CDD4'; ctx.fill('evenodd');                                                                                               // headliner and back wall
  ctx.beginPath(); ctx.moveTo(150 + jx, 250 + jy); ctx.lineTo(930 + jx, 250 + jy); ctx.lineTo(985 + jx, 610 + jy); ctx.lineTo(95 + jx, 610 + jy); ctx.closePath(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(160,200,230,0.12)'; ctx.fill();
  ink('#8E949E', () => { ctx.moveTo(60 + jx, 610 + jy); ctx.lineTo(1020 + jx, 610 + jy); ctx.lineTo(1040 + jx, 900); ctx.lineTo(40 + jx, 900); ctx.closePath(); }, 8);                 // rear seat backs
  ink('#6E747E', () => ctx.roundRect(-40 + jx * 0.5, 470, 230, 860, 60), 8); ink('#6E747E', () => ctx.roundRect(-10, 330, 150, 150, 40), 8);           // the passenger seat (her right, screen left)
  ink('#5E646E', () => ctx.roundRect(395 + jx, 300 + jy, 290, 190, 60), 8);                                                                         // her headrest
  ink('#5E646E', () => ctx.roundRect(290 + jx, 560 + jy, 500, 760, 90), 8);                                                                         // her seat back
  ctx.restore();
}
function frameCar(t, r) {
  const jx = r * 2 * Math.sin(t * 59);
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  ink('#2E333C', () => { ctx.moveTo(0, 1250); ctx.quadraticCurveTo(540, 1205 + jx, W, 1250); ctx.lineTo(W, 1350); ctx.lineTo(0, 1350); ctx.closePath(); }, 8);                // dashboard
  ink('#F6F7F9', () => { ctx.moveTo(0, 1330); ctx.quadraticCurveTo(540, 1290, W, 1330); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); }, 10);                       // hood
  ctx.strokeStyle = 'rgba(27,27,47,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300, 1360); ctx.quadraticCurveTo(250, 1650, 180, H); ctx.moveTo(780, 1360); ctx.quadraticCurveTo(830, 1650, 900, H); ctx.stroke();
  ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(140, 1318); ctx.lineTo(520, 1286); ctx.moveTo(600, 1300); ctx.lineTo(980, 1318); ctx.stroke();              // wipers
  ink('#F6F7F9', () => { ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 120); ctx.quadraticCurveTo(540, 160, 0, 120); ctx.closePath(); }, 10);                        // roof edge
  ink('#F6F7F9', () => { ctx.moveTo(0, 120); ctx.lineTo(70, 135); ctx.lineTo(26, 1330); ctx.lineTo(0, 1330); ctx.closePath(); }, 9); ink('#F6F7F9', () => { ctx.moveTo(W, 120); ctx.lineTo(W - 70, 135); ctx.lineTo(W - 26, 1330); ctx.lineTo(W, 1330); ctx.closePath(); }, 9);
  ink('#2E333C', () => ctx.roundRect(470, 150, 140, 54, 14), 7);                                                                                   // rear-view mirror back
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(110, 160); ctx.lineTo(260, 160); ctx.lineTo(120, 1200); ctx.lineTo(60, 1200); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(840, 160); ctx.lineTo(900, 160); ctx.lineTo(820, 900); ctx.lineTo(790, 900); ctx.closePath(); ctx.fill();
  ctx.restore();
}
let carX = -3.27;
function hoodShot(t, o = {}) {                        // o: zoom, fx, fy, driver state, roar
  const r = o.roar ?? 0, z = o.zoom ?? 1, fx = o.fx ?? 540, fy = o.fy ?? 760, sx = r * 7 * Math.sin(t * 83), sy = r * 6 * Math.sin(t * 101 + 0.5);
  world(t); hideCars(); mill(t, 0, false); grooves.visible = true; carX = o.cx ?? carX;
  const DX = carX - 0.37, P = V(DX + sx * 0.002, 1.32, -1.3), pitch = 0.3;
  const f = 2 * Math.atan(Math.tan(31 * Math.PI / 180) / z) * 180 / Math.PI;
  look(P, V(DX, 1.32 - Math.sin(pitch) * 10, -1.3 + Math.cos(pitch) * 10), f);
  paint(S, cam);
  ctx.save(); ctx.translate(fx + sx, fy + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  cabin(t, r); driver(t, Object.assign({ roar: r }, o.st)); frameCar(t, r);
  ctx.restore();
}

// ---------------------------------------------------------------- timeline and the car's drift
const C = { s02: T(2, 'she') - 0.06, s03: T(2, 'left') - 0.08, s04: T(3, 'her') - 0.08, s04b: T(3, 'she') - 0.06, s05: T(4, 'the') - 0.08, s06: T(5, 'theyre') - 0.1, s07: T(6, 'why') - 0.08,
  s08: T(7, 'watch') - 0.08, s09: T(8, 'the') - 0.08, s10: T(9, 'thats') - 0.08, s11: T(10, 'on') - 0.08, s12: T(11, 'the') - 0.08 };
const ON = -3.27, LANE = -1.8;
const driftX = (t) => (t < 9.3 ? ON + 0.31 * seg(t, 7.5, 9.3) : lerp(ON + 0.31, LANE, ease(seg(t, 9.3, 10.9))));
const roarAt = (t) => (t < 9.25 ? 1 : 1 - seg(t, 9.25, 9.55));
const PX = (x, y, z) => project(V(x, y, z), cam);
const blinkAt = (t, ph = 0) => (((t * 0.7 + ph) % 3.1) < 0.12 ? 1 : 0);

// frame 0: the roar, her hands on the shaking wheel, heavy eyelids jolting
function s01(t) {
  const lid = lerp(0.62, 0.36, eout(seg(t, 0.12, 0.42))) + 0.08 * Math.sin(t * 7);
  hoodShot(t, { roar: 1, cx: ON, zoom: 1.18, fx: 540, fy: 760, st: { lid, brow: 0.5 * seg(t, 0.1, 0.4), mouth: 'o', look: [0, 0.15] } }); dramatized();
}
function s02(t) {        // the same driver, closer: her eyes half open, the wheel juddering in her hands
  const k = t - C.s02; hoodShot(t, { roar: 1, cx: ON, zoom: lerp(1.3, 1.38, k / 1.3), fx: 540, fy: 700, st: { lid: 0.34 + 0.06 * Math.sin(t * 6), brow: 0.6, mouth: 'o', look: [0.25 * Math.sin(k * 3), 0.2] } }); dramatized();
}
// the left front tire on the groove band, low outside view
function s03(t) {
  const k = t - C.s03; world(t); hideCars(); mill(t, 0, false); grooves.visible = true; carX = ON;
  carAt(CAR, ON, 0, t, { hop: 1 }); const wx = ON - 0.78;
  LS.sun.position.set(-12, 12, -10); LS.sun.target.position.set(ON, 0, 0); LS.sun.target.updateMatrixWorld();
  look(V(wx - 0.62 + 0.04 * k, 0.3 + 0.006 * Math.sin(t * 80), -4.6 + 0.2 * k), V(wx + 0.12, 0.27, -1.35), 34);
  paint(S, cam);
  const p = PX(wx - 0.12, 0.01, -1.35); for (let i = 0; i < 7; i++) { const u = ((t * 3.1 + i / 7) % 1); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p[0] - 40 + i * 14 + u * 40, p[1] - 50 * u * (1 - u) * 4 + 4, 5, 0, 7); ctx.fill(); }
  zig(p[0] - 150, p[1] - 220, 90, -0.4, 0.8 + 0.2 * Math.sin(t * 30)); zig(p[0] + 70, p[1] - 240, 90, 0.4, 0.8 + 0.2 * Math.sin(t * 27));
}
function s04(t) {        // her eyes snap open
  const ts = T(3, 'snap'), open = eout(seg(t, ts - 0.05, ts + 0.12));
  hoodShot(t, { roar: 1, cx: ON, zoom: 1.62, fx: 540, fy: 560, st: { lid: lerp(0.4, 0, open), wide: open > 0.5, brow: lerp(0.4, 1.1, open), mouth: open > 0.5 ? 'o' : 'flat', look: [0, 0.1] } });
}
// she eases back into her lane: chase view from behind, the red route line from the groove band to the lane
function s04b(t) {
  const k = t - C.s04b; world(t); hideCars(); mill(t, 0, false); grooves.visible = true; carX = driftX(t);
  carAt(CAR, carX, 0, t, { hop: roarAt(t), yaw: 0.03 * Math.sin(seg(t, 7.5, 10.2) * Math.PI) });
  look(V(carX - 2.3 + 0.2 * k, 2.6, 7.4 - 0.25 * k), V(carX + 0.2, 0.5, -8), 46); paint(S, cam);
  const pts = []; for (let i = 0; i <= 30; i++) { const s = i * 1.1, x = lerp(carX, LANE, ease(clamp(s / 30))); const p = PX(x - 0.78 + 0.39, 0.02, -2.4 - s); pts.push([p[0], p[1]]); }
  routeDots(pts, seg(t, C.s04b + 0.15, C.s04b + 1.2), { r: 10, gap: 30 });
  if (roarAt(t) > 0.1) { const p = PX(carX - 0.78, 0.4, 1.35); zig(p[0] - 120, p[1] - 60, 80, -0.3, 0.8); }
}
function s05(t) {        // the roar stops: the shake dies, she breathes out
  const k = t - C.s05, r = roarAt(t), tb = T(4, 'stops') + 0.25;
  hoodShot(t, { roar: r, cx: driftX(t), zoom: 1.22, fx: 540, fy: 740, st: { lid: blinkAt(t) ? 1 : 0.05, brow: 0.3, mouth: t > tb ? 'puff' : 'flat', puff: seg(t, tb, tb + 0.6) * (1 - seg(t, tb + 0.9, tb + 1.3)), bob: 10 * ease(seg(t, tb, tb + 0.5)), steer: 0.06 * (1 - seg(t, 9.3, 10.6)) } });
  dramatized();
}
// time jump: the crew's machine cuts the grooves into fresh pavement
function s06(t) {
  const k = t - C.s06, z0 = -0.6 * k; world(0); hideCars(); grooves.visible = false; mill(t, z0, true);
  look(V(-8.8 + 0.15 * k, 2.6, z0 - 4.2 + 0.25 * k), V(-3.6, 0.5, z0 + 0.8), 44); paint(S, cam);
  const kr = pop(t, T(5, 'rumble') - 0.05); tag('RUMBLE STRIPS', W / 2, 250, { size: 64, scale: kr });
  if (kr > 0.5) { const a = PX(-4.05, 0.02, z0 + 2.4), b = PX(-4.05, 0.02, z0 + 9); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([4, 18]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2, 300); ctx.quadraticCurveTo(lerp(W / 2, a[0], 0.5), 380, a[0], a[1] - 30); ctx.stroke(); ctx.restore(); }
}
function s07(t) {        // the question: a perfect new highway, carved along its edge
  const k = t - C.s07, u = ease(seg(k, 0, 2.3)); world(0); hideCars(); grooves.visible = false; mill(t, -70 - 0.6 * k, true); CUT.count = 0;
  { const m = new THREE.Matrix4(); let n = 0; for (let z = -70; z < 170 && n < 800; z += 0.3) { m.makeTranslation(-4.05, 0.003, z); CUT.setMatrixAt(n++, m); } CUT.count = n; CUT.instanceMatrix.needsUpdate = true; }
  look(V(lerp(-11, -9, u), lerp(8.5, 7.4, u), lerp(32, 25, u)), V(-2.2, 0, -40), 40); paint(S, cam);
  const q = pop(t, T(6, 'perfect') - 0.05); if (q > 0) { const p = PX(-4.05, 0.05, -6); tag('BRAND NEW', clamp(p[0] + 60, 300, 780), p[1] - 140, { size: 46, scale: q, rot: -0.04 }); }
}

// ---------------------------------------------------------------- 2D schematics on the white page (the series' schematic space)
const PAGE = '#F2F4F7';
function page() { ctx.fillStyle = PAGE; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(27,27,47,0.06)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
// line 7: the tire drops into groove after groove (cutaway, schematic)
function s08(t) {
  const k = t - C.s08, tg = T(7, 'it') - 0.1; page();
  const sp = 150, gw = 88, gd = 30, top = 1130, R0 = 300;
  const speed = (x) => 120 * x + 0.5 * 420 * Math.max(0, x - (tg - C.s08)) ** 2;          // px scrolled since the shot began: slow, then faster and faster
  const off = speed(k), cxT = 520;
  const inG = (x) => { const u = (((x + off) % sp) + sp) % sp; return u < gw; };
  ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = '#6B717C'; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 2) ctx.lineTo(x, inG(x) ? top + gd : top); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#545A64'; ctx.fillRect(0, top + 90, W, H); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 2) ctx.lineTo(x, inG(x) ? top + gd : top); ctx.stroke();
  // the tire: its bottom dips into each groove it meets; the axle bobs with it
  const under = inG(cxT) ? 1 : 0, dip = 12 * (0.5 + 0.5 * Math.cos(((((cxT + off) % sp) + sp) % sp) / gw * Math.PI * 2)) * under, cy = top - R0 + 8 + dip * 0.6;
  const ang = off / R0;
  ctx.fillStyle = '#24262C'; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, x = cxT + Math.cos(a) * R0; let y = cy + Math.sin(a) * R0; if (y > top - 4) y = inG(x) ? Math.min(y, top + dip) : top - 4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#3A3E46'; ctx.lineWidth = 14; for (let i = 0; i < 24; i++) { const a = ang + i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(cxT + Math.cos(a) * (R0 - 10), cy + Math.sin(a) * (R0 - 10)); ctx.lineTo(cxT + Math.cos(a) * (R0 - 44), cy + Math.sin(a) * (R0 - 44)); ctx.stroke(); }
  ink('#B8BEC8', () => ctx.arc(cxT, cy, 150, 0, 7), 8); ink('#8D949F', () => ctx.arc(cxT, cy, 46, 0, 7), 7);
  ctx.strokeStyle = '#6E7581'; ctx.lineWidth = 16; for (let i = 0; i < 5; i++) { const a = ang + i * 1.2566; ctx.beginPath(); ctx.moveTo(cxT + Math.cos(a) * 50, cy + Math.sin(a) * 50); ctx.lineTo(cxT + Math.cos(a) * 140, cy + Math.sin(a) * 140); ctx.stroke(); }
  ctx.restore();
  const vib = seg(k, 0.4, 1.2) * (0.6 + 0.4 * Math.sin(t * 40)) * (1 + seg(t, tg, tg + 1.5));
  zig(cxT - 380, cy - 220, 110, -0.5, clamp(vib)); zig(cxT + 300, cy - 260, 110, 0.5, clamp(vib)); zig(cxT - 60, cy - R0 - 130, 110, -Math.PI / 2 + 0.1, clamp(vib));
  const g1 = pop(t, T(7, 'groove') - 0.05); if (g1 > 0) { const gx = 900; tag('GROOVE', gx, top - 330, { size: 42, scale: g1 }); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx, top - 290); ctx.lineTo(gx + 20, top + 10); ctx.stroke(); ctx.restore(); }
  chip('SCHEMATIC', 60, 1452);
}
// line 8, the never-seen shot (ChatGPT at gate 2): the car turns see-through; the shake runs from the tire up the spring and the steering column to her hands, and through the floor into her seat
function s09(t) {
  const k = t - C.s09, see = ease(seg(k, 0.15, 0.7)), tD = T(8, 'drum'), tS = T(8, 'seat'), tW = T(8, 'wheel'); page();
  ctx.save(); ctx.translate(0, -250); const gx = 0, top = 1290; ctx.fillStyle = '#6B717C'; ctx.fillRect(0, top, W, H - top); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(W, top); ctx.stroke();
  const off = (t * 300) % 60; ctx.fillStyle = '#17191E'; for (let x = -60 + off; x < W; x += 60) ctx.fillRect(x, top, 34, 12);
  const sh = (a, f, p = 0) => a * Math.sin(t * f + p);
  const body = [[60, 1150], [90, 1040], [250, 1010], [380, 860], [700, 850], [880, 1000], [1020, 1030], [1030, 1160], [990, 1220], [60, 1220]];
  const bump = 3 * Math.sin(t * 70);
  ctx.save(); ctx.translate(0, bump); ctx.lineJoin = ctx.lineCap = 'round';
  // inside, drawn first so the body fill can hide it
  const seatC = [600, 1080], wheelC = [430, 975], hub = [250, 1215];
  const shS = seg(t, tS - 0.1, tS + 0.2), shW = seg(t, tW - 0.1, tW + 0.2);
  ink('#6E747E', () => { ctx.moveTo(540 + sh(6 * shS, 90), 1170); ctx.lineTo(700 + sh(6 * shS, 90), 1170); ctx.lineTo(712 + sh(6 * shS, 90), 1120); ctx.lineTo(680 + sh(6 * shS, 97), 930); ctx.lineTo(640 + sh(6 * shS, 97), 925); ctx.lineTo(650 + sh(6 * shS, 90), 1110); ctx.lineTo(545, 1120); ctx.closePath(); }, 8);   // seat
  ink(SKIN, () => ctx.arc(600 + sh(4 * shS, 77), 890 + sh(3 * shS, 81), 46, 0, 7), 8); ink(HAIR, () => { ctx.arc(612 + sh(4 * shS, 77), 880 + sh(3 * shS, 81), 48, Math.PI * 1.05, Math.PI * 2.25); ctx.closePath(); }, 7);
  ink(JACKET, () => { ctx.moveTo(575, 935); ctx.lineTo(645, 935); ctx.lineTo(650, 1100); ctx.lineTo(560, 1100); ctx.closePath(); }, 8);
  ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(590, 960); ctx.lineTo(wheelC[0] + 18 + sh(7 * shW, 110), wheelC[1] + 8 + sh(5 * shW, 123)); ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = JACKET; ctx.stroke();
  ctx.lineWidth = 16; ctx.strokeStyle = '#2F333B'; ctx.beginPath(); ctx.moveTo(300, 1080); ctx.lineTo(wheelC[0], wheelC[1]); ctx.stroke();                                    // steering column
  ctx.save(); ctx.translate(wheelC[0] + sh(7 * shW, 110), wheelC[1] + sh(5 * shW, 123)); ctx.rotate(-0.35); ink(null, () => ctx.ellipse(0, 0, 18, 70, 0, 0, 7), 14); ctx.restore();
  ink(SKIN, () => ctx.arc(wheelC[0] + 22 + sh(7 * shW, 110), wheelC[1] + 4 + sh(5 * shW, 123), 18, 0, 7), 6);
  ctx.strokeStyle = '#8D949F'; ctx.lineWidth = 10; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const y = lerp(hub[1] - 40, 1060, i / 10); ctx.lineTo(hub[0] + (i % 2 ? 24 : -24), y); } ctx.stroke();   // the spring
  ctx.lineWidth = 8; ctx.strokeStyle = '#5A616C'; ctx.beginPath(); ctx.moveTo(150, 1180); ctx.lineTo(960, 1180); ctx.stroke();                                                    // floor
  // the body: solid white, then see-through
  ctx.beginPath(); body.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = `rgba(246,247,249,${lerp(1, 0.1, see)})`; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = `rgba(94,122,150,${lerp(1, 0, see)})`; ctx.beginPath(); ctx.moveTo(280, 1015); ctx.lineTo(395, 880); ctx.lineTo(690, 875); ctx.lineTo(840, 1005); ctx.closePath(); ctx.fill();
  for (const x of [250, 840]) { ink('#24262C', () => ctx.arc(x, 1215, 74, 0, 7), 9); ink('#B8BEC8', () => ctx.arc(x, 1215, 36, 0, 7), 6); }
  // the drum: rings inside the cabin
  const dk = seg(t, tD - 0.05, tD + 1.4); if (dk > 0 && dk < 1) { ctx.save(); ctx.beginPath(); body.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.clip(); ctx.strokeStyle = RED; for (let i = 0; i < 4; i++) { const u = (dk * 2 + i * 0.25) % 1; ctx.globalAlpha = 0.7 * (1 - u); ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(560, 1040, 80 + u * 520, 40 + u * 260, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
  // the shake as red pulses: A tire, spring, column, wheel, hands; B tire, floor, seat
  const A = [[250, 1215], [250, 1060], [300, 1080], [wheelC[0], wheelC[1]]], B = [[250, 1215], [250, 1180], [600, 1180], [620, 1110], [650, 1000]];
  const pulse = (path, from, hot) => { if (t < from) return; let L = 0; const sl = []; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); sl.push(d); L += d; }
    for (let j = 0; j < 5; j++) { const u = ((t - from) * 1.4 + j / 5) % 1, s = u * L * seg(t, from, from + 0.6); let acc = 0; for (let i = 1; i < path.length; i++) { if (s <= acc + sl[i - 1]) { const v = (s - acc) / sl[i - 1]; ctx.fillStyle = RED; ctx.globalAlpha = 0.5 + 0.5 * hot; ctx.beginPath(); ctx.arc(lerp(path[i - 1][0], path[i][0], v), lerp(path[i - 1][1], path[i][1], v), 13 + 5 * hot, 0, 7); ctx.fill(); ctx.globalAlpha = 1; break; } acc += sl[i - 1]; } } };
  pulse(B, C.s09 + 0.7, shS); pulse(A, C.s09 + 0.9, shW);
  ctx.restore();
  zig(700, 1000, 80, 0.3, shS * (0.6 + 0.4 * Math.sin(t * 33))); zig(360, 880, 80, -0.6, shW * (0.6 + 0.4 * Math.sin(t * 29))); zig(140, 1110, 70, -0.9, seg(k, 0.6, 1.0));
  const ks = pop(t, tS - 0.05), kw = pop(t, tW - 0.05); tag('SEAT', 760, 760, { size: 46, scale: ks }); tag('WHEEL', 330, 740, { size: 46, scale: kw });
  ctx.restore();
  chip('SCHEMATIC', 60, 1452);
}

// ---------------------------------------------------------------- line 9: top-down, the drift drawn as the red route line: it meets the groove band, the warning, the way back
const xs10 = (t) => { const a = C.s10; return t < a + 1.3 ? lerp(LANE, ON, ease(seg(t, a + 0.1, a + 1.3))) : t < 28.55 ? ON : lerp(ON, LANE, ease(seg(t, 28.55, 29.9))); };
function s10(t) {
  const k = t - C.s10, v = 6; world(t, v); hideCars(); mill(t, 0, false); grooves.visible = true; carX = xs10(t); const onB = carX < ON + 0.05;
  carAt(CAR, carX, 0, t, { hop: onB ? 1 : 0, spin: t * v / 0.33, yaw: (xs10(t + 0.05) - xs10(t)) * -2 });
  look(V(-2.4, 17.5, 7.5 - 0.3 * k), V(-2.4, 0, -1.2 - 0.3 * k), 40); paint(S, cam);
  const pts = []; for (let tau = C.s10; tau <= t; tau += 0.05) { const p = PX(xs10(tau), 0.02, v * (t - tau) + 1.8); pts.push([p[0], p[1]]); } pts.reverse(); routeDots(pts, 1, { r: 10, gap: 30 });
  if (onB) { const p = PX(carX - 0.78, 0, -1.35), q = PX(carX - 0.78, 0, 1.35); ctx.save(); ctx.strokeStyle = RED; for (const pp of [p, q]) for (let i = 0; i < 3; i++) { const u = ((t * 2 + i / 3) % 1); ctx.globalAlpha = 0.8 * (1 - u); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(pp[0], pp[1], 30 + u * 110, 0, 7); ctx.stroke(); } ctx.restore(); }
  const c = PX(carX, 1.5, 0), kh = pop(t, T(9, 'hear') - 0.05), kf = pop(t, T(9, 'feel') - 0.05);
  tag('YOU HEAR IT', 700, 560, { size: 54, scale: kh, rot: -0.03 }); tag('YOU FEEL IT', 730, 680, { size: 54, scale: kf, rot: 0.02 });
}
// line 10: a rural freeway, strips on both shoulders; the one figure, with its road type and source
function s11(t) {
  const k = t - C.s11, u = seg(k, 0, 5.2); world(t); hideCars(); mill(t, 0, false); grooves.visible = true; carX = LANE;
  carAt(CAR, LANE, 4, t); carAt(OTH[0], 1.8, -26 + 2 * k, t); carAt(OTH[1], -10.5, ((-80 + 54 * k) % 160), t, { yaw: Math.PI }); carAt(OTH[2], -14.1, ((-30 + 54 * k) % 160), t, { yaw: Math.PI });
  look(V(lerp(9, 7, u), lerp(7.5, 6.5, u), lerp(18, 12, u)), V(-6, 0, -34), 46); paint(S, cam);
  const k1 = pop(t, T(10, 'rural') - 0.05); tag('RURAL FREEWAYS', W / 2, 200, { size: 60, scale: k1 });
  const k2 = eout(seg(t, T(10, 'crashes') - 0.1, T(10, 'crashes') + 0.25)), k3 = ease(seg(t, T(10, 'seventeen') - 0.05, T(10, 'seventeen') + 0.5));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(0, (1 - k2) * 40);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(98, 318, 900, 400, 24); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(90, 308, 900, 400, 24); ctx.fill(); ctx.fillStyle = RED; ctx.fillRect(90, 308, 16, 400);
    ctx.fillStyle = '#111'; ctx.font = '800 40px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('RUN-OFF-ROAD CRASHES', 140, 370); ctx.font = '600 30px Inter'; ctx.fillStyle = '#4A4F59'; ctx.fillText('FATAL AND INJURY, ONE VEHICLE', 140, 418);
    const bx = 140, bw = 800, by = 470; ctx.fillStyle = '#C9CDD4'; ctx.fillRect(bx, by, bw, 70); ctx.fillStyle = '#2E333C'; ctx.fillRect(bx, by, bw * (1 - 0.17 * k3), 70); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(bx, by, bw, 70);
    if (k3 > 0) { ctx.fillStyle = RED; ctx.globalAlpha = k2 * k3; ctx.font = '900 80px Inter'; ctx.textAlign = 'left'; ctx.fillText('ABOUT 17% FEWER', 140, 614); }
    ctx.globalAlpha = k2; ctx.font = '600 25px Inter'; ctx.fillStyle = '#4A4F59'; ctx.textAlign = 'left'; ctx.fillText('SHOULDER STRIPS · NCHRP REPORT 641 (2009), FHWA', 140, 680);
    ctx.restore();
  }
}
// line 11, the loop: the frame-0 view again, calm; the replay opens on the roar
function s12(t) {
  const tr = T(11, 'ruins');
  hoodShot(t, { roar: 0, cx: LANE, zoom: 1.18, fx: 540, fy: 760, st: { lid: blinkAt(t, 1.3) ? 1 : 0.08, brow: t > tr ? 0.7 : 0.2, mouth: t > tr ? 'grin' : 'smile', look: [0, 0.1] } });
  dramatized(1 - seg(t, LAST, LAST + 0.1)); endCard(t);
}
function endCard(t) {    // fade to white, the route line closes into a circle, the stamp WHERE IT GOES alone, then the promise of tomorrow
  const e = seg(t, LAST + 0.06, LAST + 0.32); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = [], a0 = 0.12 * (t - LAST); for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + a0 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, seg(t, LAST + 0.06, LAST + 0.45), { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.22, LAST + 0.5), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.8, LAST + 2.1)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('A NEW ONE TOMORROW', W / 2, 1210, { size: 52 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1320, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1351); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [C.s02, s02], [C.s03, s03], [C.s04, s04], [C.s04b, s04b], [C.s05, s05], [C.s06, s06], [C.s07, s07], [C.s08, s08], [C.s09, s09], [C.s10, s10], [C.s11, s11], [C.s12, s12]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.filter = 'none';
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: t > LAST + 0.06 ? 0 : fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUTS = C; window.ready = true;
