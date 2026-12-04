// FAULT FRAME, episode 5: the London Millennium Bridge, 2000. window.frame(t) paints one frame onto #out.
// One 3D set (bench river, a slim miniature footbridge on two Y piers, white peg walkers, barriers, sensors, dampers), a second small set for the 1975 film
// (a box-girder road bridge packed with pegs), plus 2D blueprint overlays (headline, dial, check cards, film strip, manuals, chart, footprints, panels, end card).
import { THREE, W, H, ctx, gl, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, lights, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, GREEN } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const NL = TM.lines.length, L0 = (l) => TM.lines[Math.min(l, NL) - 1].t0, L1 = (l) => TM.lines[Math.min(l, NL) - 1].t1;
const MISSING = new Set();
const T = (l, w, f = 0.5) => { const v = TM.w[`${l}:${w}`]; if (v !== undefined) return v; const k = `${l}:${w}`; if (!MISSING.has(k)) { MISSING.add(k); console.warn('no word ' + k); } return lerp(L0(l), L1(l), f); };
const DUR = TM.dur, END = TM.end, PI = Math.PI, UP = V(0, 1, 0);
const CUT = (l) => (l <= 1 ? 0 : L0(l) - 0.12);
const cam = camera(40);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const view = (f, yoff = 0) => { cam.fov = f; if (yoff) cam.setViewOffset(W, H, 0, yoff, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
const DARK = { bg: GRAPH, color: '#FFFFFF' }, HOT = { bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' }, ALARM = { bg: RED, color: '#FFFFFF', rule: '#FFFFFF' };
const WH = '#F4F6F8', GREY = '#9AA3AE';

function grid2d(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.1 * a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.18 * a; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function label(text, o = {}) {
  const w = o.w ?? 768, h = o.h ?? 128;
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? PAPER; g.fillRect(0, 0, w, h); if (o.rule !== false) { g.strokeStyle = o.rule ?? ORANGE; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); } g.fillStyle = o.color ?? INK; g.font = `${o.weight ?? 900} ${o.size ?? Math.round(h * 0.5)}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
const plane = (wd, ht, tex, o = {}) => mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial(tex ? { map: tex } : { color: o.color ?? '#B8242A' }), Object.assign({ cast: false, recv: false }, o));
const benchTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping; benchTex.repeat.set(6, 4);
const riverTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#14395C'; g.fillRect(0, 0, w, h); const r = rnd(4);
  for (let x = 0; x <= w; x += 64) { g.strokeStyle = 'rgba(200,225,255,0.10)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, l = 30 + r() * 50; g.strokeStyle = `rgba(190,220,255,${0.16 + r() * 0.2})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 9, x + l, y); g.stroke(); } });
riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping; riverTex.repeat.set(7, 3);
const bankTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1B2A3D'; g.fillRect(0, 0, w, h); for (let x = 0; x <= w; x += 64) { g.strokeStyle = x % 256 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.09)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
bankTex.wrapS = bankTex.wrapT = THREE.RepeatWrapping; bankTex.repeat.set(16, 4);
const deckTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#566170'; g.fillRect(0, 0, w, h); g.fillStyle = '#6E7A89'; g.fillRect(0, 0, w, 7); g.fillRect(0, 64, w, 7); });
const roadTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#4A525E'; g.fillRect(0, 0, w, h); g.fillStyle = '#C9D0D8'; g.fillRect(60, 0, 8, 70); });
const stripeTex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#F4F6F8' : ORANGE; g.fillRect(i * 32, 0, 32, h); } });
function makeBench(scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? 0x0F1217);
  lights(scene, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: o.hemi ?? 1.1, sun: 0xFFF1E2, sunI: o.sunI ?? 2.2, pos: o.pos ?? [-7, 15, 9], span: o.span ?? 16 });
  box(80, 0.6, 60, toon('#FFFFFF', { map: benchTex }), { p: [0, -0.3, 0], to: scene });
}
// ===================================================================================== THE MINIATURE FOOTBRIDGE (schematic: a slim deck, low orange side cables and rails, two Y piers)
const YD = 1.5, DL = 16, NSEG = 32, DW = 1.3, PH = 1.45, PIERZ = [-3.4, 3.4], BANK = 1.0;
const shape = (z) => Math.cos(PI * clamp(z, -DL / 2, DL / 2) / DL);          // sideways mode: fixed at the banks, widest at midspan
const groundY = (z) => { const a = Math.abs(z); return a <= 8 ? YD : a < 10.5 ? lerp(YD, BANK, (a - 8) / 2.5) : BANK; };
function makeDeck(scene, o) {
  const segs = [], L = o.L, N = o.N, dz = L / N, OR = toon(ORANGE), GR = toon('#3A4049'), top = toon('#FFFFFF', { map: o.tex });
  for (let i = 0; i < N; i++) { const s = new THREE.Group(), z = -L / 2 + (i + 0.5) * dz; s.position.set(0, o.y, z); s.userData.z = z; scene.add(s);
    box(o.w, 0.12, dz + 0.012, top, { p: [0, -0.06, 0], to: s });
    if (o.road) { box(o.w * 0.62, 0.42, dz + 0.012, '#AEB6C0', { p: [0, -0.33, 0], to: s }); for (const sd of [-1, 1]) box(0.08, 0.16, dz + 0.012, '#DDE2E8', { p: [sd * (o.w / 2 - 0.04), 0.08, 0], to: s }); }
    else { for (const sd of [-1, 1]) { box(0.075, 0.075, dz + 0.02, OR, { p: [sd * 0.86, -0.03, 0], to: s }); box(0.04, 0.04, dz + 0.02, OR, { p: [sd * 0.63, 0.27, 0], to: s }); box(0.03, 0.27, 0.03, GR, { p: [sd * 0.63, 0.135, 0], to: s }); }
      if (i % 2 === 0) box(1.78, 0.05, 0.08, GR, { p: [0, -0.1, 0], to: s }); }
    segs.push(s); }
  const sh = (z) => Math.cos(PI * clamp(z, -L / 2, L / 2) / L);
  return { segs, sh, pose(off, dipf) { for (const s of segs) { const z = s.userData.z; s.position.x = off * sh(z); s.position.y = o.y + (dipf ? dipf(z) : 0); s.rotation.y = Math.atan(-off * PI / L * Math.sin(PI * z / L)); } } };
}
const LON = new THREE.Scene(); makeBench(LON, { span: 15, pos: [-6, 14, 8] });
mesh(new THREE.PlaneGeometry(80, 12.8), toon('#FFFFFF', { map: riverTex }), { cast: false, r: [-PI / 2, 0, 0], p: [0, 0.03, 0], to: LON });
for (const s of [-1, 1]) {
  box(80, BANK, 20, toon('#FFFFFF', { map: bankTex }), { p: [0, BANK / 2, s * 16.4], to: LON });
  box(2.1, YD - 0.1 - BANK, 1.7, '#6B7480', { p: [0, BANK + (YD - 0.1 - BANK) / 2, s * 7.25], to: LON });
  const rl = Math.hypot(2.5, YD - BANK), ra = s * Math.atan2(YD - BANK, 2.5);
  box(1.5, 0.12, rl, toon('#FFFFFF', { map: deckTex }), { p: [0, (YD + BANK) / 2 - 0.06, s * 9.25], r: [ra, 0, 0], to: LON });
  for (const sd of [-1, 1]) box(0.04, 0.04, rl, ORANGE, { p: [sd * 0.72, (YD + BANK) / 2 + 0.27, s * 9.25], r: [ra, 0, 0], to: LON });
}
const B = makeDeck(LON, { L: DL, N: NSEG, w: DW, y: YD, tex: deckTex });
const piers = PIERZ.map((z) => { const p = new THREE.Group(); p.position.set(0, 0, z); LON.add(p); const PC = '#C9D0D8';
  cyl(0.5, 0.58, 0.12, '#8E96A3', { p: [0, 0.06, 0], to: p }, 20); box(0.28, 0.82, 0.38, PC, { p: [0, 0.41, 0], to: p });
  for (const sd of [-1, 1]) { box(0.17, Math.hypot(0.98, 0.68) + 0.1, 0.32, PC, { p: [sd * 0.49, 1.08, 0], r: [0, 0, -sd * Math.atan2(0.98, 0.68)], to: p }); box(0.24, 0.1, 0.36, '#3A4049', { p: [sd * 0.97, 1.44, 0], to: p }); }
  return p; });
function poseBridge(off, dipf) { B.pose(off, dipf); piers.forEach((p) => { p.rotation.z = -Math.asin(clamp(off * shape(p.position.z) / PH, -0.8, 0.8)); }); }
// barriers at both ends (a striped boom with the sign BRIDGE CLOSED)
const signTex = label('BRIDGE CLOSED', { w: 768, h: 236, bg: '#B8242A', color: '#FFFFFF', rule: '#FFFFFF', size: 88 });
const barriers = [1, -1].map((s) => { const g = new THREE.Group(); g.position.set(0, YD, s * 7.9); LON.add(g); for (const x of [-0.98, 0.98]) box(0.1, 0.66, 0.1, '#3A4049', { p: [x, 0.33, 0], to: g });
  const boom = new THREE.Group(); boom.position.set(0.98, 0.56, 0); g.add(boom); box(2.0, 0.1, 0.08, toon('#FFFFFF', { map: stripeTex }), { p: [-0.98, 0, 0], to: boom });
  plane(1.24, 0.38, signTex, { p: [-0.98, -0.27, s * 0.05], r: [0, s > 0 ? 0 : PI, 0], to: boom }); plane(1.24, 0.38, null, { p: [-0.98, -0.27, s * 0.04], r: [0, s > 0 ? PI : 0, 0], to: boom });
  return { g, boom }; });
// sensor boxes with orange leads (crowd tests)
const sensors = []; const leds = [];
{ const zs = [6.75, 5.25, 3.75, 2.25, 0.75]; B.segs.forEach((s) => { const z = s.userData.z; if (z < 0.4 || z > 7.6) return; const g = new THREE.Group(); s.add(g); sensors.push(g);
    for (const sd of [-1, 1]) box(0.026, 0.026, DL / NSEG + 0.02, ORANGE, { p: [sd * 0.56, 0.014, 0], to: g, cast: false });
    const k = zs.findIndex((q) => Math.abs(q - z) < 0.01); if (k >= 0) { const sd = k % 2 ? -1 : 1; box(0.2, 0.12, 0.26, '#20242A', { p: [sd * 0.42, 0.06, 0], to: g }); box(0.21, 0.03, 0.27, ORANGE, { p: [sd * 0.42, 0.06, 0], to: g, cast: false }); const l = sph(0.035, flat('#3DDC84'), { p: [sd * 0.42, 0.14, 0], to: g, cast: false }, 8); l.userData = { z, sd }; leds.push(l); box(0.12, 0.026, 0.026, ORANGE, { p: [sd * 0.5, 0.014, 0], to: g, cast: false }); } }); }
// dampers (the fix): diagonal orange pistons at the piers, small boxes on springs under the deck
const damps = [];
function piston(parent, a, b) { const g = new THREE.Group(); parent.add(g); const d = b.clone().sub(a), len = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(UP, d.clone().normalize());
  cyl(0.075, 0.075, len * 0.55, ORANGE, { p: [0, len * 0.3, 0], to: g }, 12); cyl(0.032, 0.032, len, '#DDE2E8', { p: [0, len * 0.5, 0], to: g }, 8); sph(0.065, '#3A4049', { p: [0, 0, 0], to: g }, 8); sph(0.065, '#3A4049', { p: [0, len, 0], to: g }, 8); damps.push(g); }
piers.forEach((p) => { for (const dz of [-1, 1]) for (const sx of [-1, 1]) piston(p, V(sx * 0.2, 0.78, dz * 0.22), V(sx * 0.42, YD - 0.16, dz * 1.2)); });
B.segs.forEach((s, i) => { if (![9, 12, 15, 16, 19, 27].includes(i)) return; const g = new THREE.Group(); g.position.set(0, -0.13, 0); s.add(g); const SP = toon('#DDE2E8');
  for (const sx of [-0.15, 0.15]) { cyl(0.012, 0.012, 0.24, SP, { p: [sx, -0.12, 0], to: g }, 6); for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(0.036, 0.011, 6, 12), SP, { p: [sx, -0.04 - k * 0.055, 0], r: [PI / 2, 0, 0], to: g }); }
  box(0.46, 0.2, 0.32, '#2B3038', { p: [0, -0.34, 0], to: g }); box(0.47, 0.06, 0.33, ORANGE, { p: [0, -0.34, 0], to: g }); damps.push(g); });
function props(o = {}) { barriers.forEach((b, i) => { b.g.visible = !!o.bar; if (o.bar) b.boom.rotation.y = (i ? -1 : 1) * PI / 2 * (1 - o.bar[i]); }); sensors.forEach((s) => s.visible = !!o.sens); damps.forEach((d) => { d.visible = (o.damp ?? 0) > 0.01; d.scale.setScalar(Math.max(0.01, o.damp ?? 0)); }); }
// ===================================================================================== PEG WALKERS (white pegs: a body, a round head, two short legs, optionally a thin arm; no faces)
function makePeg(scene) {
  const g = new THREE.Group(), lean = new THREE.Group(); g.add(lean); scene.add(g); const m = toon(WH);
  cyl(0.074, 0.098, 0.26, m, { p: [0, 0.275, 0], to: lean }, 12); sph(0.088, m, { p: [0, 0.495, 0], to: lean }, 14);
  const legs = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.048, 0.15, 0); lean.add(h); cyl(0.036, 0.032, 0.15, m, { p: [0, -0.075, 0], to: h }, 8); return h; });
  const arm = cyl(0.024, 0.024, 1, m, { to: g }, 6); arm.visible = false; g.visible = false;
  return { g, lean, legs, arm };
}
function setPeg(p, o) {
  p.g.visible = true; p.g.position.set(o.x, o.y, o.z); p.g.rotation.y = o.face ?? 0; p.g.scale.setScalar(o.s ?? 1);
  const cf = Math.cos(o.face ?? 0), a = -(o.lean ?? 0) * cf; p.lean.rotation.set(0, 0, a);          // o.lean: toward world +x
  const sp = o.splay ?? 0.07, sw = o.swing ?? 0;
  p.legs[0].rotation.set(sw, 0, -(o.splayL ?? sp)); p.legs[1].rotation.set(-sw, 0, o.splayR ?? sp); p.legs[0].position.y = 0.15 + (o.liftL ?? 0); p.legs[1].position.y = 0.15 + (o.liftR ?? 0);
  if (o.hold && o.hold.k > 0.02) { const s = Math.sign(o.hold.x) || 1, sx = s * 0.078, sy = 0.375; const S = V(sx * Math.cos(a) - sy * Math.sin(a), sx * Math.sin(a) + sy * Math.cos(a), 0);
    const Tg = V(lerp(S.x + s * 0.03, o.hold.x, o.hold.k), lerp(S.y - 0.17, o.hold.y, o.hold.k), 0), d = Tg.sub(S), len = d.length(); p.arm.visible = true; p.arm.position.copy(S).addScaledVector(d, 0.5); p.arm.scale.set(1, len, 1); p.arm.quaternion.setFromUnitVectors(UP, d.normalize()); }
  else p.arm.visible = false;
}
const P = []; for (let i = 0; i < 44; i++) P.push(makePeg(LON));
const hideAll = () => P.forEach((p) => p.g.visible = false);
const sway = (t, per, ph0, A) => { const ph = 2 * PI * t / per + ph0; return { A, ph, s: Math.sin(ph), c: Math.cos(ph), off: A * Math.sin(ph) }; };
function mkCrowd(seed, n, z0, z1, o = {}) { const r = rnd(seed), out = (o.fixed ?? []).map((q) => Object.assign({ face: 0, ph: 0.3, T: 1.1, lag: 0.2, k: 1, hold: 0, v: 0 }, q)); let guard = 0;
  while (out.length < n && guard++ < 6000) { let x = (r() * 2 - 1) * 0.5; const z = lerp(z0, z1, r()); let hold = 0; if (Math.abs(x) > 0.3 && r() < (o.holds ?? 0.6)) { hold = Math.sign(x); x = hold * (0.43 + r() * 0.04); }
    if (out.some((q) => Math.hypot(q.x - x, q.z - z) < (o.gap ?? 0.37))) continue;
    out.push({ x, z, face: r() < (o.away ?? 0.5) ? 0 : PI, ph: r(), T: 0.9 + r() * 0.6, lag: r() * 0.45, k: 0.75 + r() * 0.5, hold, v: (o.v ?? 0.1) * (0.4 + r()) }); }
  return out; }
function swayCrowd(list, t, sw, o = {}) {
  const n0 = o.off ?? 0, t0 = o.t0 ?? 0;
  list.forEach((q, i) => { const p = P[n0 + i]; if (o.n !== undefined && i >= o.n) return; const z = clamp(q.z + (q.face ? 1 : -1) * q.v * (t - t0), -7.7, 7.7);
    const sh = shape(z), d = sw.off * sh, rel = clamp(sw.A / 0.32, 0, 1.7) * sh, sl = Math.sin(sw.ph - q.lag), act = clamp(rel * 1.4);
    const hk = q.hold ? (q.grab !== undefined ? ease(seg(t, q.grab - 0.34, q.grab)) : 1) : 0, xl = q.grab !== undefined ? lerp(q.x, q.hold * 0.45, hk) : q.x;
    const x = d + xl + (hk > 0.5 ? 0.015 : 0.055) * rel * sl * q.k, th = 2 * PI * (t / q.T + q.ph), lean = (o.lean ?? 0.17) * rel * sl * q.k;
    q.w = V(x, YD, z); q.rl = V(d + q.hold * 0.63, YD + 0.27, z);
    setPeg(p, { x, y: YD, z, face: q.face, lean, s: o.s ? o.s(i) : 1, splay: (q.wide ? q.wide(t) : 0.07) + 0.27 * act * q.k * (q.hold ? 0.8 : 1), swing: 0.14 * Math.sin(th) * (1 - 0.6 * act) * (q.v > 0 ? 1 : 0.3), liftL: 0.028 * act * Math.max(0, Math.sin(th)), liftR: 0.028 * act * Math.max(0, -Math.sin(th)),
      hold: hk > 0.02 ? { x: (q.rl.x - x) * Math.cos(q.face), y: 0.27, k: hk } : null }); }); }
// a walker with a real gait: n(t) counts footfalls, even ones land the left foot (-x when facing -z)
const footfallT = (w, k) => w.t0 + w.T * (k + 0.5 - w.ph);
function walk(p, w, t, o = {}) {
  const n = (t - w.t0) / w.T + w.ph, th = PI * n, dir = w.dir ?? -1, z = w.z0 + dir * w.v * (t - w.t0), amp = Math.min(0.55, Math.asin(Math.min(0.9, w.v * w.T / 0.3)));
  const x = (o.dx ? o.dx(z) : 0) + w.x + (o.bx ?? 0);
  setPeg(p, { x, y: (o.y ? o.y(z) : groundY(z)) + 0.012 * Math.abs(Math.sin(th)), z, face: dir < 0 ? 0 : PI, lean: o.lean ?? 0, swing: amp * Math.sin(th), liftL: 0.045 * Math.max(0, Math.cos(th)), liftR: 0.045 * Math.max(0, -Math.cos(th)), splay: o.splay ?? 0.07, splayL: o.splayL, splayR: o.splayR, s: o.s ?? 1 });
  return { x, z, n };
}
// ===================================================================================== THE 1975 FILM (schematic: a long box-girder road bridge packed with pegs)
const AKL = new THREE.Scene(); makeBench(AKL, { span: 16, pos: [-6, 14, 8], bg: 0x1A1E24 });
mesh(new THREE.PlaneGeometry(80, 60), toon('#FFFFFF', { map: riverTex }), { cast: false, r: [-PI / 2, 0, 0], p: [0, 0.03, 0], to: AKL });
const RB = makeDeck(AKL, { L: 22, N: 22, w: 2.3, y: 2.6, tex: roadTex, road: true });
for (const z of [-8.5, -3, 2.5, 8]) box(1.3, 2.2, 0.5, '#AEB6C0', { p: [0, 1.1, z], to: AKL });
const AP = []; for (let i = 0; i < 58; i++) AP.push(makePeg(AKL));
const ACR = (() => { const r = rnd(75), out = []; let g = 0; while (out.length < AP.length && g++ < 9000) { const x = (r() * 2 - 1) * 0.92, z = lerp(-9.5, 7.2, r()); if (out.some((q) => Math.hypot(q.x - x, q.z - z) < 0.36)) continue; out.push({ x, z, ph: r(), T: 0.8 + r() * 0.5, lag: r() * 0.5, k: 0.7 + r() * 0.6 }); } return out; })();
function aklRender(t) {
  const sw = sway(t, 1.43, 0.6, 0.46); RB.pose(sw.off);
  ACR.forEach((q, i) => { const z = q.z + 0.16 * ((t - 18) % 12), sh = RB.sh(z), sl = Math.sin(sw.ph - q.lag), th = 2 * PI * (t / q.T + q.ph);
    const p = AP[i], x = sw.off * sh + q.x + 0.05 * sh * sl; p.g.visible = true; p.g.position.set(x, 2.6, z); p.g.rotation.y = PI; p.lean.rotation.set(0, 0, 0.2 * sh * sl * q.k); p.legs[0].rotation.set(0.25 * Math.sin(th), 0, -0.07 - 0.22 * sh); p.legs[1].rotation.set(-0.25 * Math.sin(th), 0, 0.07 + 0.22 * sh); p.legs[0].position.y = 0.15 + 0.03 * Math.max(0, Math.sin(th)); p.legs[1].position.y = 0.15 + 0.03 * Math.max(0, -Math.sin(th)); });
  aim(cam, V(4.9, 5.3, 14.6), V(0.2, 2.35, 1.0)); view(40); R.render(AKL, cam); return sw;
}

// ===================================================================================== 2D OVERLAYS
const tx = (s, x, y, size, col = '#FFFFFF', al = 'center', wt = 900, font = 'Inter') => { ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const scrim = (a) => { ctx.fillStyle = `rgba(8,10,13,${a})`; ctx.fillRect(0, 0, W, H); };
function headline(t) {                       // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 225 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-480 + 10, -135 + 12, 960, 270); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -135, 960, 270);
  ctx.fillStyle = ORANGE; ctx.fillRect(-480, -135, 960, 8); ctx.fillRect(-480, 127, 960, 8);
  tx('MILLENNIUM BRIDGE, 2000', 0, -84, 36, ORANGE); tx('IT SWAYS UNDER', 0, -10, 80); tx('ITS OWN WALKERS', 0, 72, 80, ORANGE); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(60, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 5', 320, 34); ctx.restore();
}
function tag2(lines, x, y, o = {}) {          // a paper tag with two lines (same look as core.js tag)
  const size = o.size ?? 36, sc = o.scale ?? 1; if (sc <= 0) return; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.008); ctx.scale(sc, sc);
  ctx.font = `${o.weight ?? 800} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)), px = size * 0.5, lh = size * 1.22, h = lh * lines.length + size * 0.6;
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(-w / 2 - px + 8, -h / 2 + 10, w + 2 * px, h); ctx.fillStyle = o.bg ?? PAPER; ctx.fillRect(-w / 2 - px, -h / 2, w + 2 * px, h);
  ctx.strokeStyle = o.rule ?? ORANGE; ctx.lineWidth = 4; ctx.strokeRect(-w / 2 - px + 9, -h / 2 + 9, w + 2 * px - 18, h - 18);
  ctx.fillStyle = o.color ?? INK; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 3)); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(16,18,22,0.7)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  let yy = h / 2 + 24; for (const [a, b, col] of (o.subs ?? [])) { const fs = o.subSize ?? 44; ctx.font = `800 ${fs}px Inter`; const sw = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) + 64, sh = fs * 2.75; ctx.fillStyle = 'rgba(16,18,22,0.9)'; ctx.fillRect(-sw / 2, yy, sw, sh); ctx.fillStyle = col; ctx.fillRect(-sw / 2, yy, 10, sh); ctx.fillStyle = '#FFFFFF'; ctx.fillText(a, 0, yy + sh * 0.3 + 3); ctx.font = `900 ${fs}px Inter`; ctx.fillStyle = col; ctx.fillText(b, 0, yy + sh * 0.71 + 3); yy += sh + 16; }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
function card(x, y, w, h, a, head, headCol = ORANGE, hs = 34) {        // dark card with an orange rule and a header strip; the caller restores
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = headCol; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  if (head) { ctx.fillStyle = headCol; ctx.fillRect(-w / 2, -h / 2, w, 64); ctx.fillStyle = '#0B0E13'; ctx.font = `900 ${hs}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -h / 2 + 34); }
}
function tick(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = GREEN; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 22); ctx.lineTo(32, -26); ctx.stroke(); ctx.restore(); }
function arrow(x0, y0, x1, y1, col = ORANGE, lw = 8, a = 1, hd = 1) { if (Math.hypot(x1 - x0, y1 - y0) < 2) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.scale(hd, hd); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-12, -17); ctx.lineTo(-12, 17); ctx.closePath(); ctx.fill(); ctx.restore(); }
function dblArrow(x, y, half, lw = 16, a = 1, col = ORANGE) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,13,0.55)'; ctx.fillRect(x - half - 40, y - 34, 2 * half + 80, 68); ctx.restore(); arrow(x, y, x + half, y, col, lw, a, 1.7); arrow(x, y, x - half, y, col, lw, a, 1.7); }
// the check card of shots 3 and 4: a header and one box (a green tick, or a dashed red box that stays empty)
function checkCard(y, a, head, mode, lab, kl) {
  card(W / 2, y, 920, 250, a, head, ORANGE, 36);
  ctx.save(); ctx.translate(-300, 32); ctx.lineWidth = 7; if (mode === 'empty') { ctx.strokeStyle = RED2; ctx.setLineDash([16, 12]); } else ctx.strokeStyle = kl > 0 ? GREEN : '#8A8F98'; ctx.fillStyle = '#232831'; ctx.fillRect(-80, -62, 160, 124); ctx.strokeRect(-80, -62, 160, 124); ctx.setLineDash([]); if (mode === 'tick' && kl > 0) tick(0, 4, 1.25 * clamp(kl)); ctx.restore();
  if (kl > 0) { ctx.save(); ctx.translate(130, 34); ctx.scale(kl, kl); tx(lab, 0, 0, 58, mode === 'empty' ? RED2 : GREEN); ctx.restore(); }
  ctx.restore();
}
function dial(x, y, k, a, flashK = 0) {       // SWAY needle
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-170 + 10, -150 + 12, 340, 280); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-170, -150, 340, 280); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-170, -150, 340, 280);
  ctx.fillStyle = ORANGE; ctx.fillRect(-170, -150, 340, 60); tx('SWAY', 0, -118, 38, '#0B0E13');
  const cy = 90, r = 118; ctx.lineWidth = 26; ctx.lineCap = 'butt';
  for (const [a0, a1, col] of [[0, 0.42, '#5B6470'], [0.42, 0.72, ORANGE], [0.72, 1, RED2]]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, cy, r, PI + a0 * PI, PI + a1 * PI); ctx.stroke(); }
  const an = PI + clamp(k) * PI; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10 + 6 * flashK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(Math.cos(an) * (r + 4), cy + Math.sin(an) * (r + 4)); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, cy, 15, 0, 7); ctx.fill(); ctx.restore();
}
// projected helpers
function line3(pts, col, lw, dash, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); let pen = false; for (const v of pts) { if (v.clone().applyMatrix4(cam.matrixWorldInverse).z > -0.3) { pen = false; continue; } const [x, y] = project(v, cam); if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; } ctx.stroke(); ctx.restore(); }
function restLines(z0, z1, a = 0.8, lw = 4) { for (const sx of [-0.65, 0.65]) { const pts = []; for (let z = z0; z <= z1 + 1e-6; z += 0.5) pts.push(V(sx, YD + 0.01, z)); line3(pts, '#FFFFFF', lw, [16, 13], a); } }
function onDeck(cx, cz, fn, y = YD + 0.006) {          // draw on the deck plane: local x = across (world +x), local y = along world -z, units = world units
  const o = project(V(cx, y, cz), cam), a = project(V(cx + 0.1, y, cz), cam), b = project(V(cx, y, cz - 0.1), cam);
  ctx.save(); ctx.transform((a[0] - o[0]) * 10, (a[1] - o[1]) * 10, (b[0] - o[0]) * 10, (b[1] - o[1]) * 10, o[0], o[1]); fn(); ctx.restore();
}
function footprint(side, a = 1, col = '#FFFFFF') { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(side * 0.004, 0.034, 0.04, 0.052, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-side * 0.004, -0.04, 0.03, 0.04, 0, 0, 7); ctx.fill(); ctx.fillRect(-0.027, -0.04, 0.054, 0.07); }
function deckArrow(x0, x1, col, lw = 0.03, a = 1) { const d = Math.sign(x1 - x0); if (Math.abs(x1 - x0) < 0.02) return; ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1 - d * lw * 1.6, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1 + d * lw * 0.6, 0); ctx.lineTo(x1 - d * lw * 2.2, -lw * 1.7); ctx.lineTo(x1 - d * lw * 2.2, lw * 1.7); ctx.closePath(); ctx.fill(); }
// film strip: a 4:3 frame with sprocket holes; draws the current AKL render (grey, grainy) into the frame
function filmStrip(t, cx, cy, fw, rot, a = 1, roll = 0, hl = 1.6) {
  const fh = fw * 0.75, m = fw * 0.115, gap = fw * 0.03, sw = fw + 2 * m, pitch = fh + gap;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-sw / 2 + 12, -pitch * hl + 14, sw, pitch * 2 * hl); ctx.fillStyle = '#0B0D10'; ctx.fillRect(-sw / 2, -pitch * hl, sw, pitch * 2 * hl);
  ctx.save(); ctx.beginPath(); ctx.rect(-sw / 2, -pitch * hl, sw, pitch * 2 * hl); ctx.clip();
  for (let j = -2; j <= 2; j++) { const y = j * pitch + roll * pitch; ctx.save(); ctx.filter = 'grayscale(0.9) sepia(0.28) contrast(1.12) brightness(1.08)'; ctx.globalAlpha = a * (Math.abs(y) < pitch * 0.5 ? 1 : 0.5); ctx.drawImage(gl, 0, 555, 1080, 810, -fw / 2, y - fh / 2, fw, fh); ctx.restore(); ctx.strokeStyle = 'rgba(238,241,244,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(-fw / 2, y - fh / 2, fw, fh); }
  const hh = pitch / 4; for (let j = -8; j <= 8; j++) for (const s of [-1, 1]) { const y = j * hh + ((roll * pitch) % hh); ctx.fillStyle = '#C9D0D8'; ctx.beginPath(); ctx.roundRect(s * (fw / 2 + m * 0.5) - m * 0.24, y - hh * 0.26, m * 0.48, hh * 0.52, m * 0.08); ctx.fill(); }
  const r = rnd(Math.floor(t * 30) * 13 + 5); for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(${r() < 0.6 ? '255,255,255' : '0,0,0'},${0.1 + r() * 0.25})`; ctx.fillRect(-fw / 2 + r() * fw, -fh / 2 + r() * fh, 2 + r() * 3, 2 + r() * 3); }
  if (r() < 0.5) { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(-fw / 2 + r() * fw, -fh / 2, 2, fh); }
  ctx.restore(); ctx.restore();
}
function manuals(x, y, s, a) {          // a stack of three BRIDGE DESIGN manuals
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-190, 150, 420, 26);
  const bk = (yy, w, h, col, col2, dx) => { ctx.fillStyle = PAPER2; ctx.beginPath(); ctx.moveTo(dx + w / 2, yy - h / 2); ctx.lineTo(dx + w / 2 + 44, yy - h / 2 - 28); ctx.lineTo(dx + w / 2 + 44, yy + h / 2 - 28); ctx.lineTo(dx + w / 2, yy + h / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8A93A0'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(dx + w / 2 + 2, yy - h / 2 + i * h / 5); ctx.lineTo(dx + w / 2 + 44, yy - h / 2 + i * h / 5 - 28); ctx.stroke(); }
    ctx.fillStyle = col2; ctx.beginPath(); ctx.moveTo(dx - w / 2, yy - h / 2); ctx.lineTo(dx - w / 2 + 44, yy - h / 2 - 28); ctx.lineTo(dx + w / 2 + 44, yy - h / 2 - 28); ctx.lineTo(dx + w / 2, yy - h / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(dx - w / 2, yy - h / 2, w, h); ctx.fillStyle = ORANGE; ctx.fillRect(dx - w / 2 + 16, yy - h / 2, 9, h); ctx.fillRect(dx + w / 2 - 25, yy - h / 2, 9, h); tx('BRIDGE DESIGN', dx, yy + 3, 36, '#FFFFFF'); };
  bk(100, 380, 92, '#2B3644', '#3A4758', 0); bk(8, 364, 92, '#35414F', '#465364', 14); bk(-84, 374, 92, '#27313D', '#364252', -6); ctx.restore();
}
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 520, { size: 124, rot: -0.05, subSize: 44, subs: [['UP-AND-DOWN STEPS:', 'PREDICTED', GREEN], ['SIDEWAYS CROWD FEEDBACK:', 'NOT ACCOUNTED FOR', RED2]] });
  const b = eback(seg(t, t0 + 1.4, t0 + 1.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 220 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 1.6, t0 + 1.85)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 1.6 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('5', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 1.4, t0 + 1.75)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(W / 2, 1440 + (1 - n) * 120);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-480 + 12, -190 + 14, 960, 380); ctx.fillStyle = PAPER; ctx.fillRect(-480, -190, 960, 380); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -190, 960, 76); ctx.fillStyle = ORANGE; ctx.fillRect(-480, -114, 960, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT TOMORROW', 0, -151);
    ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.fillText('A WARSHIP THAT SAILED', 0, -52); ctx.fillText('AFTER FAILING ITS TEST', 0, 16); ctx.font = '800 42px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('1628', 0, 86);
    ctx.fillStyle = RED; ctx.fillRect(-150, 122, 300, 50); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.fillText('SUBSCRIBE', 0, 148); ctx.restore();
  }
}

// ===================================================================================== SHOTS
// ---- 1: frame 0, the deck pushed sideways under a crowd, seen along the deck from a raised end
const CR1 = mkCrowd(21, 30, -7.3, 1.9, { holds: 0.75, away: 0.6, v: 0.07, fixed: [
  { x: 0.2, z: -0.95, hold: 1, grab: 1.2, k: 1.1, lag: 0.1, face: 0 },                                   // the walker who grabs the rail at 1.2 s
  { x: -0.18, z: -1.3, k: 1.25, lag: 0.25, face: 0, wide: (t) => 0.2 + 0.2 * ease(seg(t, 2.25, 2.55)) },   // FEET WIDE
  { x: -0.45, z: -2.05, hold: -1, k: 1, face: 0 }, { x: 0.45, z: -2.3, hold: 1, k: 1, face: PI }, { x: -0.45, z: -0.45, hold: -1, k: 1, face: 0 }, { x: 0.45, z: 0.75, hold: 1, k: 0.9, face: 0 }, { x: -0.45, z: 0.5, hold: -1, k: 1, face: 0 } ] });
function s01(t) {
  const sw = sway(t, 1.7, 1.2, 0.38 + 0.12 * ease(seg(t, 3.5, 4.3))); poseBridge(sw.off); props(); hideAll(); swayCrowd(CR1, t, sw, { lean: 0.25 });
  const k = ease(seg(t, 0, L0(2))); shot(k, V(0.5, 5.05, 6.35), V(0.4, 4.65, 5.65), V(0.0, 1.5, -1.3), V(0.0, 1.5, -1.2)); view(40); paint(LON, cam); grid2d(0.6);
  restLines(-8, 3.5, 0.85, 5);
  const c = project(V(0, YD, 1.25), cam), g = pop(t, 3.6, 0.3), half = 300 + 110 * g; dblArrow(540, clamp(c[1], 1320, 1380), half, 18 + 6 * clamp(g)); tag('SIDEWAYS', 540, clamp(c[1], 1320, 1380), { size: 50, ...HOT, rot: 0, scale: 1 + 0.12 * Math.sin(clamp(g) * PI) });
  const h = CR1[0], f = CR1[1]; if (h.rl) { const a = project(h.rl, cam); tag('HOLDING THE RAIL', Math.min(790, a[0] + 10), a[1] - 150, { size: 40, ...HOT, scale: pop(t, 1.2) }); if (t >= 1.2) { ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.globalAlpha = clamp(pop(t, 1.2)); ctx.beginPath(); ctx.arc(a[0], a[1], 34, 0, 7); ctx.stroke(); ctx.restore(); } }
  if (f.w) { const a = project(f.w, cam); tag('FEET WIDE', Math.max(215, a[0] - 185), Math.min(1045, a[1] + 26), { size: 40, ...DARK, scale: pop(t, 2.4) }); if (t >= 2.4) { ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.globalAlpha = clamp(pop(t, 2.4)); ctx.beginPath(); ctx.ellipse(a[0], a[1] - 10, 62, 30, 0, 0, 7); ctx.stroke(); ctx.restore(); } }
}
// ---- 2: opening day, lower and closer at the ramp: every group that steps on lifts the SWAY needle
const CR2 = mkCrowd(33, 28, -7.2, 5.5, { holds: 0.8, away: 0.55, v: 0.05, fixed: [{ x: 0.45, z: 5.3, hold: 1, face: PI }, { x: -0.45, z: 4.8, hold: -1 }, { x: 0.05, z: 5.05, k: 1.1 }, { x: -0.12, z: 4.1 }, { x: 0.45, z: 3.9, hold: 1 }, { x: -0.45, z: 3.3, hold: -1, face: PI }] });
const G2 = [[-0.34, 0, 0], [0.3, 0.1, 0.05], [0.0, 0.5, 0.3], [0.36, 0.75, 0.42]], G2T = [5.85, 7.45, 8.85], G2Z = [5.9, 6.65, 7.4];
function s02(t) {
  const lvl = G2T.reduce((a, ts) => a + ease(seg(t, ts, ts + 0.4)), 0), sw = sway(t, 1.7, 1.2, 0.3 + 0.085 * lvl); poseBridge(sw.off); props(); hideAll(); swayCrowd(CR2, t, sw, { lean: 0.24 });
  G2T.forEach((ts, gi) => G2.forEach(([x, zo, zf], i) => { const D = 8 - (G2Z[gi] + zf), tau = 2 * D / 1.3, u = t - ts - zo / 1.3, adv = u <= 0 ? 1.3 * u : (u < tau ? D * (1 - Math.pow(1 - u / tau, 2)) : D), z = 8 - adv, on = clamp((8 - z) / 0.6), mv = u < tau ? 1 - 0.8 * seg(u, tau * 0.6, tau) : 0.2, th = PI * (t / 0.36 + i * 0.37 + gi * 0.21);
    setPeg(P[28 + gi * 4 + i], { x: x * (gi % 2 ? -1 : 1) + sw.off * shape(z) * on, y: groundY(z), z, face: 0, lean: 0.14 * sw.s * on * shape(z) * (sw.A / 0.32), swing: 0.5 * Math.sin(th) * mv, liftL: 0.045 * mv * Math.max(0, Math.cos(th)), liftR: 0.045 * mv * Math.max(0, -Math.cos(th)), splay: 0.07 + 0.2 * on * (1 - mv) }); }));
  const k = seg(t, CUT(2), CUT(3)); shot(k, V(-1.9, 2.95, 12.9), V(-1.7, 2.8, 12.2), V(0.3, 0.95, 5.6), V(0.25, 0.95, 5.2)); view(40); paint(LON, cam); grid2d(0.6);
  restLines(-8, 3.5, 0.6, 3);
  const fl = G2T.reduce((a, ts) => Math.max(a, t >= ts ? 1 - seg(t, ts, ts + 0.5) : 0), 0); dial(820, 500, 0.2 + 0.2 * lvl + 0.02 * sw.s, pop(t, CUT(2) + 0.08, 0.28), fl);
  tag('UP TO 2,000 ON THE DECK AT ONCE', W / 2, 1335, { size: 42, ...HOT, rot: -0.008, scale: pop(t, T(2, 'more') - 0.05) });
  tag('OPENING DAY, 10 JUNE 2000', 330, 330, { size: 30, ...DARK, scale: pop(t, 8.3) });
}
// ---- 3: the predicted part: footsteps push straight down, the deck dips a hair and recovers
const W3 = [[0.36, 1.35, 0.5, 0.1], [-0.12, 0.8, 0.56, 0.6], [0.2, 0.25, 0.47, 0.35], [-0.34, -0.3, 0.53, 0.85], [0.1, -0.85, 0.5, 0.2]].map(([x, z0, T, ph]) => ({ x, z0, T, ph, v: 0.4, t0: CUT(3), dir: -1 }));
function steps(ws, t, life, fn) { for (const w of ws) { const k1 = Math.floor((t - w.t0) / w.T - 0.5 + w.ph); for (let k = k1; k >= 0 && k > k1 - 12; k--) { const tk = footfallT(w, k); if (tk > t) continue; if (t - tk > life) break; fn(w, k, tk, t - tk); } } }
function s03(t) {
  const marks = []; steps(W3, t, 0.9, (w, k, tk, age) => marks.push({ w, k, age, z: w.z0 - w.v * (tk - w.t0) - 0.07 }));
  const dipf = (z) => marks.reduce((a, m) => a - 0.024 * (m.age / 0.16) * Math.exp(1 - m.age / 0.16) * Math.exp(-Math.pow((z - m.z) / 0.9, 2)), 0);
  poseBridge(0, dipf); props(); hideAll(); W3.forEach((w, i) => walk(P[i], w, t, { y: (z) => YD + dipf(z) }));
  const u = t - CUT(3), zc = 0.3 - 0.37 * u; aim(cam, V(5.4, 2.0, zc), V(0, 1.3, zc)); view(40); paint(LON, cam); grid2d(0.6);
  line3([V(0.66, YD, zc + 3), V(0.66, YD, zc - 3)], '#FFFFFF', 3, [14, 12], 0.7);
  for (const m of marks) { const a = project(V(m.w.x + (m.k % 2 ? 0.05 : -0.05), YD, m.z), cam), g = eout(seg(m.age, 0, 0.18)), al = 1 - seg(m.age, 0.5, 0.9); arrow(a[0], a[1] + 30, a[0], a[1] + 30 + 105 * g, ORANGE, 10, al); }
  const kb = pop(t, T(3, 'behaves') - 0.1); checkCard(400, clamp(pop(t, CUT(3) + 0.1, 0.3)), 'DESIGN PREDICTION: UP AND DOWN', 'tick', 'AS PREDICTED', kb);
}
// ---- 4: the same deck from above: every footstep also carries a small sideways arrow; the sideways check stays empty
const W4 = [[-0.36, 0.5, 0.52, 0.15], [0.3, 0.1, 0.6, 0.55], [-0.02, -0.45, 0.48, 0.8], [0.4, -1.0, 0.56, 0.3], [-0.38, -1.15, 0.63, 0.05]].map(([x, z0, T, ph]) => ({ x, z0, T, ph, v: 0.38, t0: CUT(4), dir: -1 }));
function prints(ws, t, life, o = {}) { steps(ws, t, life, (w, k, tk, age) => { const side = k % 2 ? 1 : -1, z = w.z0 - w.v * (tk - w.t0) - 0.07, st = o.st ? o.st(w, k, tk) : { x: 0.055, arrow: side * 0.2, col: ORANGE }, dx = o.dx ? o.dx(z, t) : 0;
    const al = 1 - seg(age, life * 0.65, life), aa = (o.al ? 1 - seg(age, o.al * 0.6, o.al) : al) * (o.until ? 1 - seg(t, o.until(tk) - 0.04, o.until(tk) + 0.14) : 1), g = eout(seg(age, 0, 0.16)); onDeck(dx + w.x + side * st.x, z, () => { footprint(side, al * (o.pa ?? 0.92)); if (st.arrow && (o.arrowFrom === undefined || tk >= o.arrowFrom)) { ctx.translate(side * 0.05, 0.0); deckArrow(Math.sign(st.arrow) * 0.02, st.arrow * g, st.col, st.lw ?? 0.032, aa); } }); }); }
function s04(t) {
  poseBridge(0); props(); hideAll(); W4.forEach((w, i) => walk(P[i], w, t));
  const u = t - CUT(4), zc = -0.25 - 0.38 * u; aim(cam, V(0, YD + 5.0, zc + 2.3), V(0, YD, zc - 0.25)); view(40); paint(LON, cam); grid2d(0.6);
  prints(W4, t, 2.0);
  checkCard(400, clamp(pop(t, CUT(4) + 0.1, 0.3)), 'SIDEWAYS PUSH OF A CROWD', 'empty', 'NO CALCULATION', pop(t, T(4, 'no') - 0.08));
}
// ---- 5: the warning: a 1975 film of a road bridge swaying under a crowd
function s05(t) {
  aklRender(t); ctx.fillStyle = '#14171C'; ctx.fillRect(0, 0, W, H); grid2d(1);
  const u = t - CUT(5), roll = (1 - eout(seg(u, 0, 0.55))) * 2.2; filmStrip(t, W / 2, 705, 780, -0.02, 1, roll);
  dblArrow(W / 2, 935, 250, 12, clamp(pop(t, CUT(5) + 0.9)));
  tag('AUCKLAND HARBOUR BRIDGE, 1975', W / 2, 330, { size: 44, ...HOT, rot: -0.008, scale: pop(t, T(5, 'in') - 0.1) });
  tag('FILMED: SWAYING SIDEWAYS UNDER A CROWD', W / 2, 1335, { size: 38, ...DARK, rot: -0.008, scale: pop(t, T(5, 'filmed') - 0.1) });
}
// ---- 6: the film on the left, the design manuals on the right; the dashed link between them breaks off
function s06(t) {
  aklRender(t); ctx.fillStyle = '#14171C'; ctx.fillRect(0, 0, W, H); grid2d(1);
  const u = t - CUT(6); filmStrip(t, 300, 620, 392, -0.03, 1, 0, 0.94); manuals(770, 900, 1.02, clamp(pop(t, CUT(6) + 0.15, 0.3)));
  // the link: it starts from the film toward the manuals and breaks off half way
  const tb = T(6, 'never') - 0.05, g = ease(seg(u, 0.25, 0.95)) * 0.66, n = 9, bz = (q) => [(1 - q) * (1 - q) * 552 + 2 * q * (1 - q) * 800 + q * q * 790, (1 - q) * (1 - q) * 585 + 2 * q * (1 - q) * 540 + q * q * 735];
  ctx.save(); ctx.fillStyle = '#8A93A0'; ctx.globalAlpha = 0.5 * seg(u, 0.25, 0.6); for (let q = 0.04; q < 1; q += 0.06) { const c = bz(q); ctx.beginPath(); ctx.arc(c[0], c[1], 4, 0, 7); ctx.fill(); }
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n, b = Math.min((i + 0.6) / n, g); if (a >= g) break; let al = 1, dy = 0, rot = 0; const fall = t - tb - (5 - i) * 0.08; if (i >= 3 && fall > 0) { al = 1 - seg(fall, 0.1, 0.65); dy = 200 * fall * fall; rot = (i % 2 ? 1 : -1) * fall * 1.5; }
    const p0 = bz(a), p1 = bz(b), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; ctx.globalAlpha = al; ctx.save(); ctx.translate(mx, my + dy); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(p0[0] - mx, p0[1] - my); ctx.lineTo(p1[0] - mx, p1[1] - my); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  tag('NOT WIDELY PUBLISHED', 775, 440, { size: 34, ...HOT, scale: pop(t, tb + 0.05) });
  tag2(['NOT KNOWN TO PRACTISING', 'BRIDGE ENGINEERS (ARUP, 2001)'], W / 2, 1345, { size: 40, ...DARK, scale: pop(t, T(6, 'known') - 0.1) });
}
// ---- 7: two days later: barriers close both ends, the last walkers leave, the deck comes to rest
const W7 = [[-0.3, 7.2, 0.34, 0.1], [0.3, 7.8, 0.36, 0.6], [0.0, 8.5, 0.33, 0.3], [-0.35, 9.2, 0.37, 0.8], [0.32, 9.6, 0.35, 0.45]].map(([x, z0, T, ph]) => ({ x, z0, T, ph, v: 1.75, t0: CUT(7), dir: 1 }));
function s07(t) {
  const u = t - CUT(7), sw = sway(t, 1.7, 0.4, 0.3 * (1 - ease(seg(u, 0.1, 2.2)))); poseBridge(sw.off); hideAll();
  const kn = ease(seg(t, 29.75, 30.2)), kf = ease(seg(t, 29.0, 29.45)); props({ bar: [kn + 0.03 * Math.sin(seg(t, 30.2, 30.5) * PI) * (t > 30.2 ? 1 : 0), kf] });
  W7.forEach((w, i) => { const r = walk(P[i], w, t, { dx: (z) => sw.off * shape(z) * (z < 8 ? 1 : 0) }); if (r.z > 12.6) P[i].g.visible = false; });
  const k = ease(seg(u, 0, 3.5)); shot(k, V(1.75, 2.75, 13.3), V(1.5, 2.65, 12.6), V(0, 1.4, 7.6), V(0, 1.4, 7.6)); view(40); paint(LON, cam); grid2d(0.6);
  tag('OPENED 10 JUNE, CLOSED 12 JUNE 2000', W / 2, 330, { size: 42, ...HOT, rot: -0.008, scale: pop(t, T(7, 'after') - 0.1) });
}
// ---- 8: crowd tests: a counted group walks onto the closed deck between sensor boxes
const W8 = []; { const r = rnd(8); for (let row = 0; row < 4; row++) for (let c = 0; c < 3; c++) W8.push({ x: (c - 1) * 0.36 + (r() - 0.5) * 0.08, z0: 8.9 + row * 0.5 + (r() - 0.5) * 0.12, T: 0.36 + r() * 0.07, ph: r(), v: 1.25, t0: CUT(8), dir: -1 }); }
function ledPulse(front) { for (const l of leds) { const d = l.userData.z - front; if (d > 0 && d < 1.3) { const a = project(l.getWorldPosition(V(0, 0, 0)), cam), k = d / 1.3; ctx.save(); ctx.strokeStyle = GREEN; ctx.globalAlpha = 1 - k; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(a[0], a[1], 14 + 46 * k, 0, 7); ctx.stroke(); ctx.restore(); } } }
function s08(t) {
  const u = t - CUT(8); poseBridge(0); hideAll(); props({ sens: true });
  let zf = 99, zb = -99; W8.forEach((w, i) => { const r = walk(P[i], w, t); zf = Math.min(zf, r.z); zb = Math.max(zb, r.z); });
  const k = ease(seg(u, 0, 3.6)); shot(k, V(2.7, 4.7, 11.6), V(2.5, 4.5, 10.5), V(0.15, 1.2, 7.3), V(-0.15, 1.3, 5.3)); view(40); paint(LON, cam); grid2d(0.6);
  ledPulse(zf);
  // the bracket around the counted group
  const c = [V(-0.6, YD + 0.02, zf - 0.25), V(0.6, YD + 0.02, zf - 0.25), V(0.6, groundY(zb + 0.25) + 0.02, zb + 0.25), V(-0.6, groundY(zb + 0.25) + 0.02, zb + 0.25)]; line3([...c, c[0]], '#FFFFFF', 6, [16, 11], 0.95);
  tag('CROWD TESTS ON THE DECK, FROM JULY 2000', W / 2, 330, { size: 38, ...HOT, rot: -0.008, scale: pop(t, T(8, 'test') - 0.1) });
}
// ---- 9: few walkers, almost nothing; enough, and the sway takes off (chart under the model, schematic)
const CR9 = mkCrowd(91, 38, -6.9, 1.4, { holds: 0, away: 0.5, v: 0.0, gap: 0.36 }).sort((a, b) => (Math.abs(a.z + 2.6) - Math.abs(b.z + 2.6)));
function s09(t) {
  const u = t - CUT(9), te = T(9, 'enough'), gE = 0.6, g = t < te ? gE * ease(seg(t, CUT(9) + 0.2, te)) * 0.985 : gE + (1 - gE) * seg(t, te, te + 1.7);
  const A = 0.5 * ein(seg(t, te, te + 1.9)), sw = sway(t - te, 1.5, 0, A); poseBridge(sw.off); props({ sens: true }); hideAll();
  const n = Math.round(8 + 30 * Math.min(1, g / 0.9)); swayCrowd(CR9, t, sw, { n: 38, s: (i) => (i < 8 ? 1 : eback(seg(g, (i - 8) / 30 * 0.9, (i - 8) / 30 * 0.9 + 0.035))) }); CR9.forEach((q, i) => { if (i >= 8 && g < (i - 8) / 30 * 0.9) P[i].g.visible = false; });
  aim(cam, V(0.7, 6.4, 13.2), V(0, 1.5, 0.2)); view(40, 400); paint(LON, cam); ctx.fillStyle = 'rgba(8,10,13,0.5)'; ctx.fillRect(0, 650, W, H - 650); grid2d(0.6);
  if (A > 0.02) restLines(-8, 8, 0.6, 3);
  // the chart
  card(W / 2, 880, 940, 440, clamp(pop(t, CUT(9) + 0.05, 0.3))); const x0 = -360, y0 = 138, w = 740, h = 262, xe = x0 + w * gE;
  ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0 - h - 20); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w + 10, y0); ctx.stroke();
  tx('SWAY', x0 - 14, y0 - h - 44, 34, ORANGE, 'left'); tx('WALKERS ON THE DECK', x0 + w / 2, y0 + 44, 34, '#FFFFFF');
  ctx.setLineDash([14, 11]); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xe, y0 - h - 10); ctx.lineTo(xe, y0); ctx.stroke(); ctx.setLineDash([]);
  const ke = pop(t, te - 0.15); if (ke > 0) { ctx.save(); ctx.globalAlpha = clamp(ke); tx('ENOUGH WALKERS', xe - 18, y0 - h + 6, 36, '#FFFFFF', 'right'); tx('A CRITICAL NUMBER, ARUP', xe - 18, y0 - h + 48, 24, GREY, 'right', 800); ctx.restore(); }
  const f = (x) => (x <= gE ? 0.035 * x / gE : 0.035 + 0.93 * Math.pow((x - gE) / (1 - gE), 1.7)); ctx.strokeStyle = ORANGE; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 - 2);
  for (let x = 0; x <= g + 1e-6; x += 0.01) ctx.lineTo(x0 + w * x, y0 - 2 - h * f(x)); ctx.lineTo(x0 + w * g, y0 - 2 - h * f(g)); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x0 + w * g, y0 - 2 - h * f(g), 13, 0, 7); ctx.fill();
  ctx.restore(); tag('SCHEMATIC', 170, 1320, { size: 30, ...DARK });
}
// ---- 10: why: one walker from above and behind; every footfall prints a footprint with a small sideways arrow
const W10 = { x: 0, z0: 1.2, T: 0.6, ph: 0.25, v: 0.36, t0: CUT(10), dir: -1 };
function s10(t) {
  poseBridge(0); props(); hideAll(); const r = walk(P[0], W10, t, { splay: 0.12 });
  aim(cam, V(0.0, YD + 2.7, r.z + 1.9), V(0, YD, r.z + 0.42)); view(40); paint(LON, cam); grid2d(0.6);
  prints([W10], t, 3.2, { arrowFrom: T(10, 'every') - 0.25, st: (w, k) => ({ x: 0.075, arrow: (k % 2 ? 1 : -1) * 0.34, col: ORANGE, lw: 0.04 }), pa: 1 });
}
// ---- 11: THE PICTURE, straight down: the deck slides sideways, balance steps land wide on the side it moves to and push with it
const W11 = [[-0.36, 0.52, 0.5, 0.77], [0.34, 0.24, 0.64, 0.77], [-0.04, -0.12, 0.57, 0.94], [0.38, -0.6, 0.71, 0.62], [-0.38, -0.5, 0.6, 0.98]].map(([x, z0, T, ph]) => ({ x, z0, T, ph, v: 0.34, t0: CUT(11), dir: -1 }));
const SW11 = (t) => sway(t - CUT(11), 1.9, -0.5, 0.13 + 0.2 * ease(seg(t, CUT(11) + 0.4, CUT(12) - 0.3)));
const rev11 = (tk) => { const ph = 2 * PI * (tk - CUT(11)) / 1.9 - 0.5, n = Math.ceil((ph - PI / 2) / PI + 1e-9); return CUT(11) + (PI / 2 + n * PI + 0.5) * 1.9 / (2 * PI); };
const st11 = (w, k, tk) => { const s = SW11(tk), side = k % 2 ? 1 : -1, vs = Math.sign(s.c) || 1, m = Math.abs(s.c) * clamp(s.A / 0.3, 0.35, 1.1); if (side === vs && m > 0.2) return { x: 0.06 + 0.085 * m, arrow: vs * (0.14 + 0.24 * m), col: ORANGE, lw: 0.036, wide: true };
  return { x: 0.045, arrow: ((k + Math.round(w.T * 100)) % 3 === 0) ? side * 0.15 : 0, col: GREY, lw: 0.028 }; };
function topView(zc, hgt, back = 0) { cam.position.set(0, YD + hgt, zc + back); cam.up.set(0, 0, -1); cam.lookAt(0, YD, zc); }
function s11(t) {
  const sw = SW11(t), u = t - CUT(11); poseBridge(sw.off); props(); hideAll();
  W11.forEach((w, i) => { const kL = Math.floor((t - w.t0) / w.T + w.ph); const sp = (side) => { let k = kL; if ((k % 2 ? 1 : -1) !== side) k += 1; const st = st11(w, Math.max(0, k), footfallT(w, Math.max(0, k))); return Math.asin(clamp((st.x - 0.048) / 0.15, 0, 0.9)) + 0.04; };
    walk(P[i], w, t, { dx: (z) => sw.off * shape(z), lean: 0.03 * sw.s, splayL: sp(-1), splayR: sp(1) }); });
  const zc = -0.05 - 0.34 * u; topView(zc + 0.5, 8.4, 2.2); view(24); paint(LON, cam); grid2d(0.6);
  for (const sx of [-0.65, 0.65]) line3([V(sx, YD + 0.01, zc - 4), V(sx, YD + 0.01, zc + 4)], '#FFFFFF', 4, [16, 13], 0.8);
  prints(W11, t, 1.7, { st: st11, dx: (z) => sw.off * shape(z), al: 0.95, until: rev11 });
  // the sum of the pushes, under the deck
  const gk = seg(u, 0.3, 5.3), len = (70 + 330 * gk) * Math.pow(Math.abs(sw.c), 0.55) * Math.sign(sw.c), y = 1335; ctx.fillStyle = 'rgba(16,18,22,0.9)'; ctx.fillRect(80, y - 52, 920, 104); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.strokeRect(80, y - 52, 920, 104);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540, y - 34); ctx.lineTo(540, y + 34); ctx.stroke(); arrow(540, y, 540 + len, y, ORANGE, 26, 1, 2.0);
  tag('BALANCE STEPS PUSH WITH THE SWAY', W / 2, 330, { size: 42, ...HOT, rot: -0.008, scale: pop(t, T(11, 'balance') - 0.1) });
  tag('ARUP, 2001: WALKERS FALL INTO STEP WITH THE DECK', W / 2, 1455, { size: 30, ...DARK, rot: -0.008, scale: pop(t, 47.5) });
}
// ---- 12: the reviewer's shot: two identical bridges, IN STEP above, OUT OF STEP below, both swing wider
const CR12 = []; { const r = rnd(12); for (let row = 0; row < 4; row++) for (let c = 0; c < 3; c++) CR12.push({ x: (c - 1) * 0.38 + (r() - 0.5) * 0.06, z: 1.65 - row * 0.9 + (c === 1 ? 0.3 : 0) + (r() - 0.5) * 0.1, T: 0.52 + r() * 0.42, ph: r() }); }
const P12 = 1.6, SW12 = (t, j) => sway(t - CUT(12), P12, j ? 0.9 : 0, 0.07 + 0.47 * Math.pow(seg(t, CUT(12) + 0.2, CUT(13) - 0.1), 1.25));
const n12 = (q, t, j) => (j ? (t - CUT(12)) / q.T + q.ph : (t - CUT(12)) / (P12 / 2) + 0.25);
function panel12(t, j, py) {
  const sw = SW12(t, j), u = t - CUT(12); poseBridge(sw.off); props(); hideAll();
  CR12.forEach((q, i) => { const n = n12(q, t, j), th = PI * n, z = q.z + 0.1 * u, d = sw.off * shape(z);
    setPeg(P[i], { x: d + q.x + 0.045 * Math.sin(th), y: YD + 0.014 * Math.abs(Math.sin(th)), z, face: PI, lean: 0.13 * Math.sin(th) + 0.06 * sw.s, swing: 0.22 * Math.sin(th), liftL: 0.06 * Math.max(0, Math.cos(th)), liftR: 0.06 * Math.max(0, -Math.cos(th)), splay: 0.1 + 0.16 * clamp(sw.A / 0.4) }); });
  aim(cam, V(0, YD + 3.5, 10.2), V(0, YD + 0.2, 1.15)); view(34); R.render(LON, cam);
  const sy = 960 - 228, sc = 960 / 1080, px = 60; ctx.save(); ctx.beginPath(); ctx.rect(px, py, 960, 405); ctx.clip(); ctx.drawImage(gl, 0, sy, 1080, 456, px, py, 960, 405);
  ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc); ctx.translate(0, -sy); restLines(-6, 6.5, 0.8, 4); ctx.restore();
  // sum arrow at the foot of the panel, growing with the swing
  const gk = seg(u, 0.2, 4.4), len = (40 + 250 * gk) * Math.pow(Math.abs(sw.c), 0.55) * Math.sign(sw.c), ay = py + 366; ctx.fillStyle = 'rgba(16,18,22,0.82)'; ctx.fillRect(px + 170, ay - 28, 620, 56); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(540, ay - 22); ctx.lineTo(540, ay + 22); ctx.stroke(); arrow(540, ay, 540 + len, ay, ORANGE, 18, 1, 1.5);
  // step lights: one per front walker, lit at each footfall
  for (let i = 0; i < 6; i++) { const q = CR12[i], n = n12(q, t, j), fr = (n + 0.5) % 1, lit = 1 - seg(fr, 0, 0.3), x = px + 960 - 50 - (5 - i) * 58, y = py + 50; ctx.fillStyle = 'rgba(16,18,22,0.88)'; ctx.beginPath(); ctx.arc(x, y, 25, 0, 7); ctx.fill(); ctx.fillStyle = lit > 0.02 ? ORANGE : '#5B6470'; ctx.globalAlpha = 0.4 + 0.6 * lit; ctx.beginPath(); ctx.ellipse(x, y + 3, 9, 14, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 15, 6.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore(); ctx.strokeStyle = j ? '#C9D0D8' : ORANGE; ctx.lineWidth = 5; ctx.strokeRect(px, py, 960, 405);
}
function s12(t) {
  ctx.fillStyle = '#14171C'; ctx.fillRect(0, 0, W, H); panel12(t, 0, 278); panel12(t, 1, 700); grid2d(0.6);
  tag('IN STEP', 190, 322, { size: 40, ...HOT, rot: 0, scale: pop(t, CUT(12) + 0.1) }); tag('OUT OF STEP', 236, 744, { size: 40, ...DARK, rot: 0, scale: pop(t, CUT(12) + 0.45) });
  tag2(['2021 STUDY (MODEL):', 'IN STEP OR NOT, THE SWAY GROWS'], W / 2, 1345, { size: 40, ...HOT, scale: pop(t, T(12, 'harder') - 0.1) }); tag('SCHEMATIC', 190, 1470, { size: 30, ...DARK, scale: pop(t, CUT(12) + 0.8) });
}
// ---- 13: nobody tried to shake it; everybody tried to stay upright. Then the deck is still and the dampers show under it
const CR13 = mkCrowd(131, 16, 0.6, 6.4, { holds: 0, away: 0.5, v: 0.0, gap: 0.5 });
function s13(t, bare = false) {
  const tu = T(13, 'upright'), td = T(13, 'stay') - 0.25, sw = sway(t, 1.8, 0.3, 0.2 * (1 - ease(seg(t, CUT(13) + 0.6, td)))); poseBridge(sw.off); hideAll(); props({ damp: eback(seg(t, td, td + 0.4)) });
  swayCrowd(CR13, t, sw, { lean: 0.3 });
  const k = ease(seg(t, CUT(13), END)); shot(k, V(4.9, 1.75, 7.9), V(4.5, 1.6, 7.4), V(0, 0.72, 3.3), V(0, 0.68, 3.3)); view(40); paint(LON, cam); grid2d(0.6);
  if (bare) return;
  const still = seg(t, td - 0.2, td + 0.2); CR13.forEach((q, i) => { if (!q.w) return; const ln = 0.3 * clamp(sw.A / 0.32, 0, 1.7) * shape(q.w.z) * Math.sin(sw.ph - q.lag) * q.k, a = project(q.w, cam), b = project(V(q.w.x + 0.86 * Math.sin(ln), YD + 0.86 * Math.cos(ln), q.w.z), cam); if (a[0] < 70 || a[0] > 1010) return;
    ctx.save(); ctx.strokeStyle = still > 0.5 ? GREEN : '#FFFFFF'; ctx.globalAlpha = 0.9; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(b[0] - 14, b[1]); ctx.lineTo(b[0] + 14, b[1]); ctx.stroke(); ctx.restore(); });
  tag2(['FIXED BY 2002: 37 VISCOUS DAMPERS', 'PLUS TUNED MASS DAMPERS'], W / 2, 1345, { size: 40, ...HOT, scale: pop(t, td + 0.1) });
}
function s14(t) { s13(t, true); scrim(0.62); }

// ===================================================================================== TIMELINE
const SHOTS = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13].map((f, i) => [CUT(i + 1), f]).concat([[END, s14]]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.setLineDash([]); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); cam.up.set(0, 1, 0);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < L0(2)) headline(t); masthead(t); endCard(t); } });
  window.missing = [...MISSING];
}
window.frame = frame; window.DUR = DUR; window.ready = true;
