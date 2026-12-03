// FAULT FRAME, episode 4: Ariane 5 flight 501, 1996. window.frame(t) paints one frame onto #out.
// One 3D set (bench, miniature rocket with swinging nozzles, break-up pieces) plus 2D blueprint overlays (unit boxes, rule card, code slots, timeline, test card, chart, conversion, end card).
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, BLUE, GREEN } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const NL = TM.lines.length, L0 = (l) => TM.lines[Math.min(l, NL) - 1].t0, L1 = (l) => TM.lines[Math.min(l, NL) - 1].t1;
const MISSING = new Set();      // a word changed at gate 2: fall back to a point inside its line and report it
const T = (l, w, f = 0.5) => { const v = TM.w[`${l}:${w}`]; if (v !== undefined) return v; const k = `${l}:${w}`; if (!MISSING.has(k)) { MISSING.add(k); console.warn('no word ' + k); } return lerp(L0(l), L1(l), f); };
const TA = (l, ws, f = 0.5) => { for (const w of ws) if (TM.w[`${l}:${w}`] !== undefined) return TM.w[`${l}:${w}`]; return T(l, ws[0], f); };   // first of several possible words
const DUR = TM.dur, END = TM.end, PI = Math.PI;
const MONO = 'DejaVu Sans Mono';
const cam = camera(42);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const tag3 = (t, v, txt, t0, o = {}) => { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); };
const DARK = { bg: GRAPH, color: '#FFFFFF' }, HOT = { bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' }, ALARM = { bg: RED, color: '#FFFFFF', rule: '#FFFFFF' };
const AMBER = '#FFB020', YELLOW = '#F2C94C', CREAM = '#F3EFE4', PENCIL = '#2B2F36';

function grid2d(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.1 * a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.18 * a; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function label(text, o = {}) {          // a flat texture label (for 3D props)
  const w = o.w ?? 768, h = o.h ?? 128;
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? PAPER; g.fillRect(0, 0, w, h); if (o.rule !== false) { g.strokeStyle = o.rule ?? ORANGE; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); } g.fillStyle = o.color ?? INK; g.font = `${o.weight ?? 900} ${o.size ?? Math.round(h * 0.5)}px ${o.font ?? 'Inter'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
const plane = (wd, ht, tex, o = {}) => mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.alpha, side: o.side ?? THREE.FrontSide }), Object.assign({ cast: false, recv: false }, o));
const benchTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping; benchTex.repeat.set(6, 4);
const blueprintTex = canvasTex(2048, 1500, (g, w, h) => {
  g.fillStyle = '#13263A'; g.fillRect(0, 0, w, h);
  for (let x = 0; x <= w; x += 32) { g.strokeStyle = x % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = x % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 32) { g.strokeStyle = y % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = y % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(238,241,244,0.6)'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
  // a faint side view of a launcher with two boosters (schematic)
  g.save(); g.translate(w * 0.28, h * 0.5); g.strokeStyle = 'rgba(238,241,244,0.32)'; g.lineWidth = 4;
  g.strokeRect(-420, -46, 620, 92); g.beginPath(); g.moveTo(200, -46); g.lineTo(330, 0); g.lineTo(200, 46); g.stroke();
  for (const s of [-1, 1]) { g.strokeRect(-400, s * 84 - 30, 430, 60); g.beginPath(); g.moveTo(30, s * 84 - 30); g.lineTo(90, s * 84); g.lineTo(30, s * 84 + 30); g.stroke(); }
  g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-520, 0); g.lineTo(420, 0); g.stroke(); g.restore();
  g.strokeStyle = ORANGE; g.lineWidth = 4; g.strokeRect(w - 600, h - 250, 560, 210); g.fillStyle = ORANGE; g.font = `900 52px Inter`; g.fillText('FAULT FRAME', w - 570, h - 180); g.font = `700 34px ${MONO}`; g.fillStyle = '#EEF1F4'; g.fillText('CASE 004  FLIGHT 501  1996', w - 570, h - 125); g.fillText('SCHEMATIC, NOT TO SCALE', w - 570, h - 80);
});
function makeBench(scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? 0x0F1217);
  lights(scene, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: o.hemi ?? 1.05, sun: 0xFFF1E2, sunI: o.sunI ?? 2.2, pos: o.pos ?? [-7, 15, 9], span: o.span ?? 16 });
  if (o.floor !== false) box(60, 0.6, 44, toon('#FFFFFF', { map: benchTex }), { p: [0, -0.3, 0], to: scene });
  if (o.sheet !== false) mesh(new THREE.PlaneGeometry(36, 26), toon('#FFFFFF', { map: blueprintTex }), { cast: false, r: [-PI / 2, 0, 0], p: [0, 0.012, 0], to: scene });
}
// ===================================================================================== THE MINIATURE LAUNCHER (plain white, no livery, no logo)
function makeRocket() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const WH = '#F2F4F6', GR = '#C9D0D8';
  cyl(0.45, 0.45, 5.0, WH, { p: [0, 3.1, 0], to: body }, 28); cyl(0.38, 0.45, 0.5, '#8E96A3', { p: [0, 0.35, 0], to: body }, 28);
  const bay = cyl(0.47, 0.47, 0.3, ORANGE, { p: [0, 5.75, 0], to: body }, 28);
  cyl(0.45, 0.45, 1.3, WH, { p: [0, 6.55, 0], to: body }, 28); cone(0.45, 1.1, WH, { p: [0, 7.75, 0], to: body }, 28);
  cyl(0.46, 0.46, 0.08, GRAPH2, { p: [0, 4.2, 0], to: body }, 28); cyl(0.46, 0.46, 0.08, GRAPH2, { p: [0, 2.0, 0], to: body }, 28);
  const piv = [];
  const noz = (x, y, r) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); mesh(new THREE.CylinderGeometry(r * 0.45, r, 0.6, 20, 1, true), toon('#3A4049', { side: THREE.DoubleSide }), { p: [0, -0.3, 0], to: p });
    const fl = new THREE.Group(); p.add(fl); fl.position.y = -0.6; cone(r * 0.9, 1.5, flat('#FFB020', { transparent: true, opacity: 0.9 }), { p: [0, -0.75, 0], r: [PI, 0, 0], to: fl, cast: false, recv: false }); cone(r * 0.5, 1.0, flat('#FFF3C4'), { p: [0, -0.5, 0], r: [PI, 0, 0], to: fl, cast: false, recv: false }); glow(0xFF6A13, 2.2, { p: [0, -0.6, 0.1], to: fl }); p.userData.fl = fl; piv.push(p); return p; };
  for (const s of [-1, 1]) { cyl(0.3, 0.3, 4.2, GR, { p: [s * 0.78, 2.6, 0], to: body }, 22); cone(0.3, 0.75, GR, { p: [s * 0.78, 5.07, 0], to: body }, 22); box(0.2, 0.1, 0.2, GRAPH2, { p: [s * 0.52, 1.2, 0], to: body }); box(0.2, 0.1, 0.2, GRAPH2, { p: [s * 0.52, 4.0, 0], to: body }); noz(s * 0.78, 0.5, 0.3); }
  noz(0, 0.1, 0.34);
  g.userData = { body, bay, nozzle: (a) => piv.forEach(p => p.rotation.z = a), flame: (k, wob = 0) => piv.forEach((p, i) => { p.userData.fl.visible = k > 0.01; p.userData.fl.scale.set(1, k * (1 + 0.12 * Math.sin(wob * 31 + i * 2)), 1); }) };
  return g;
}
function makeStand(scene) { const s = new THREE.Group(); scene.add(s); cyl(1.5, 1.7, 0.3, GRAPH2, { p: [0, 0.15, 0], to: s }, 32); for (const x of [-1.25, 1.25]) { box(0.16, 5.2, 0.16, '#59616C', { p: [x, 2.9, -0.5], to: s }); box(Math.abs(x) - 0.5, 0.08, 0.1, '#59616C', { p: [x * 0.7, 4.6, -0.5], to: s }); } return s; }
const DESK = new THREE.Scene(); makeBench(DESK); const stand = makeStand(DESK); const rk = makeRocket(); rk.position.y = 0.3; DESK.add(rk);
const SKY = new THREE.Scene(); makeBench(SKY, { floor: false, sheet: false, bg: 0x0E1420 }); const fr = makeRocket(); SKY.add(fr);
const bits = []; { const r = rnd(41); for (let i = 0; i < 26; i++) { const m = box(0.25 + r() * 0.5, 0.3 + r() * 0.9, 0.06, i % 3 ? '#F2F4F6' : (i % 2 ? '#C9D0D8' : ORANGE), { to: SKY }); m.userData = { v: V((r() - 0.5) * 9, (r() - 0.2) * 8, (r() - 0.5) * 3), w: V(r() * 6, r() * 6, r() * 6), o: V((r() - 0.5) * 0.6, r() * 7.5, 0) }; m.visible = false; bits.push(m); } }
const boom = glow(0xFF8A2A, 14, { to: SKY }); boom.visible = false;
function flyPose(x, y, rot, nz, flame, t) { fr.visible = true; fr.position.set(x, y, 0); fr.rotation.set(0, 0.35, rot); fr.userData.nozzle(nz); fr.userData.flame(flame, t); bits.forEach(b => b.visible = false); boom.visible = false; }

// ===================================================================================== 2D OVERLAYS
const tx = (s, x, y, size, col = '#FFFFFF', al = 'center', wt = 900, font = 'Inter') => { ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const scrim = (a) => { ctx.fillStyle = `rgba(8,10,13,${a})`; ctx.fillRect(0, 0, W, H); };
function headline(t) {                       // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 225 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-490 + 10, -135 + 12, 980, 270); ctx.fillStyle = GRAPH; ctx.fillRect(-490, -135, 980, 270);
  ctx.fillStyle = ORANGE; ctx.fillRect(-490, -135, 980, 8); ctx.fillRect(-490, 127, 980, 8);
  tx('ARIANE 5, 1996', 0, -84, 36, ORANGE); tx('IT CORRECTED A TILT', 0, -10, 78); tx('THAT NEVER HAPPENED.', 0, 72, 74, ORANGE); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(40, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 4', 320, 34); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(16,18,22,0.7)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  if (o.sub) { ctx.font = `800 ${(o.size ?? 96) * (o.subK ?? 0.4)}px Inter`; const sw = ctx.measureText(o.sub).width + 60, sh = (o.size ?? 96) * (o.subK ?? 0.4) * 1.7; ctx.fillStyle = 'rgba(16,18,22,0.85)'; ctx.fillRect(-sw / 2, h / 2 + 24, sw, sh); ctx.fillStyle = '#FFFFFF'; ctx.fillText(o.sub, 0, h / 2 + 24 + sh / 2 + 4); }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
function card(x, y, w, h, a, head, headCol = ORANGE) {        // dark card with an orange rule and a header strip; returns after translate (caller restores)
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = headCol; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = headCol; ctx.fillRect(-w / 2, -h / 2, w, 64); ctx.fillStyle = '#0B0E13'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -h / 2 + 34);
}
function tick(x, y, s, ok = true) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = ok ? GREEN : RED2; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); if (ok) { ctx.moveTo(-30, 0); ctx.lineTo(-8, 22); ctx.lineTo(32, -26); } else { ctx.moveTo(-26, -26); ctx.lineTo(26, 26); ctx.moveTo(26, -26); ctx.lineTo(-26, 26); } ctx.stroke(); ctx.restore(); }

// a 2D launcher outline (the computer's picture of the rocket), centred on its middle
function ghost(x, y, s, rot, col = ORANGE, a = 1, lw = 6) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = lw / s; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-22, 190); ctx.lineTo(-22, -130); ctx.lineTo(0, -200); ctx.lineTo(22, -130); ctx.lineTo(22, 190); ctx.closePath(); ctx.stroke();
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 26, 190); ctx.lineTo(d * 26, -20); ctx.lineTo(d * 40, -52); ctx.lineTo(d * 54, -20); ctx.lineTo(d * 54, 190); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
function arrow(x0, y0, x1, y1, col = ORANGE, lw = 8, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-10, -15); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fill(); ctx.restore(); }
// a unit of the launcher's brain as a blueprint box. st: 'run' | 'stop'
function unit(x, y, w, h, name, role, st, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = o.a ?? 1;
  const col = st === 'stop' ? RED2 : (o.hot ? ORANGE : '#C9D0D8');
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); ctx.fillStyle = st === 'stop' ? '#1A1114' : '#232831'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, 10);
  tx(name, 0, -h * 0.16, h * 0.26, st === 'stop' ? '#8A8F98' : '#FFFFFF'); tx(role, 0, h * 0.14, h * 0.15, st === 'stop' ? '#8A8F98' : ORANGE);
  ctx.beginPath(); ctx.arc(-w / 2 + 34, h / 2 - 32, 13, 0, 7); ctx.fillStyle = st === 'stop' ? '#3A1518' : GREEN; ctx.fill();
  tx(st === 'stop' ? 'STOPPED' : (o.status ?? 'RUNNING'), -w / 2 + 58, h / 2 - 31, h * 0.13, st === 'stop' ? RED2 : GREEN, 'left');
  ctx.restore();
}
// the three boxes: SRI 1 (backup), SRI 2 (active), the main computer; flow = bits running from SRI 2 to the computer
function hud(t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; const y = o.y ?? 1490, s = o.s ?? 1; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(s, s);
  ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(200, -30); ctx.moveTo(-370, 60); ctx.lineTo(-370, 150); ctx.lineTo(350, 150); ctx.lineTo(350, 95); ctx.stroke(); ctx.setLineDash([]);
  if (o.flow) { ctx.font = `800 26px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const r = rnd(7); for (let i = 0; i < 7; i++) { const u = (o.flow * 1.4 + i / 7) % 1; ctx.fillStyle = o.flowCol ?? RED2; ctx.globalAlpha = a * Math.sin(u * PI); ctx.fillText(r() < 0.5 ? '1' : '0', lerp(-40, 200, u), -52); } ctx.globalAlpha = a; }
  unit(-370, -30, 300, 190, 'SRI 1', 'BACKUP', o.s1 ?? 'run', { k: o.k1 ?? 1, status: 'STANDBY' }); unit(-50 - 20, -30, 300, 190, 'SRI 2', 'ACTIVE', o.s2 ?? 'run', { k: o.k2 ?? 1, hot: o.hot2 });
  unit(350, -30, 320, 190, 'MAIN', 'COMPUTER', 'run', { k: o.k3 ?? 1, status: o.obc ?? 'RUNNING' });
  ctx.restore();
}
function ruleCard(x, y, a, k2 = 1, s = 1) {      // the specification's rule
  if (a <= 0) return; ctx.save(); ctx.scale(1, 1); card(x, y, 860 * s, 330 * s, a, 'SYSTEM SPECIFICATION');
  tx('ANY SOFTWARE EXCEPTION', 0, -40 * s, 54 * s); if (k2 > 0) { ctx.globalAlpha = a * clamp(k2); arrow(-40 * s, 20 * s, -40 * s, 56 * s, ORANGE, 8, 1); tx('STOP THE PROCESSOR', 0, 108 * s, 62 * s, ORANGE); } ctx.restore(); ctx.restore();
}
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 560, { size: 124, rot: -0.07, sub: '64-BIT VALUE, 16-BIT INTEGER', subK: 0.4 });
  const b = eback(seg(t, t0 + 1.4, t0 + 1.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 220 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 1.6, t0 + 1.85)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 1.6 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('4', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 1.4, t0 + 1.75)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(W / 2, 1460 + (1 - n) * 120);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-480 + 12, -190 + 14, 960, 380); ctx.fillStyle = PAPER; ctx.fillRect(-480, -190, 960, 380); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -190, 960, 76); ctx.fillStyle = ORANGE; ctx.fillRect(-480, -114, 960, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT TOMORROW', 0, -151);
    ctx.fillStyle = INK; ctx.font = '900 60px Inter'; ctx.fillText('A BRIDGE THAT SWAYED', 0, -46); ctx.fillText('UNDER ITS WALKERS', 0, 26); ctx.font = '800 42px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('2000', 0, 100);
    ctx.fillStyle = RED; ctx.fillRect(-150, 128, 300, 50); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.fillText('SUBSCRIBE', 0, 154); ctx.restore();
  }
}
// the bench behind a 2D card: the model on its stand, a slow drift, a scrim and the blueprint grid
function backdrop(t, a = 0.55, z = 0) { rk.userData.nozzle(0); rk.userData.flame(0); const k = (t % 20) / 20; shot(k, V(-3 + z, 7.5, 21), V(3 + z, 7.2, 20), V(0, 4.4, 0), V(0, 4.3, 0)); fov(40); paint(DESK, cam); scrim(a); grid2d(0.8); }

// ===================================================================================== SHOTS
function s01(t) {        // L1: frame 0, the nozzles already swung hard while the launcher flies straight; the computer's picture shows a tilt
  const k = ease(seg(t, 0, L0(2))), tv = T(1, 'never'); const rot = -0.34 * ease(seg(t, tv - 0.2, L0(2) + 0.6));
  flyPose(0.9, 0, rot, 0.42 - 0.04 * Math.sin(t * 3), 1, t);
  shot(k, V(1.5, 0.6, 17.6), V(1.2, 0.9, 19.5), V(0.4, -0.4, 0), V(0.3, 0.3, 0)); fov(40); paint(SKY, cam); grid2d(0.7);
  // planned path: straight up through the launcher
  const a = project(V(0.9, -3, 0), cam), b = project(V(0.9, 12, 0), cam); ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.setLineDash([22, 16]); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
  tag('PLANNED PATH', b[0] + 0, 420, { size: 34, ...DARK, a: seg(t, 0.0, 0.01) + 1 });
  // the computer's picture: a launcher that leans
  card(250, 760, 400, 520, 1, "COMPUTER'S PICTURE"); ghost(0, 30, 0.95, -0.42, ORANGE, 1, 7); ctx.setLineDash([12, 10]); ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, 230); ctx.stroke(); ctx.setLineDash([]); tx('TILT', -110, -150, 44, ORANGE); ctx.restore();
  const n = project(fr.localToWorld(V(0, 0.1, 0)), cam); tag('NOZZLES: HARD OVER', clamp(n[0] + 40, 600, 800), n[1] + 18 - 150, { size: 38, ...HOT, scale: pop(t, T(1, 'nozzles') - 0.1) });
  const ka = pop(t, T(1, 'to') + 0.14); if (ka > 0) { ctx.save(); ctx.globalAlpha = clamp(ka); ctx.strokeStyle = ORANGE; ctx.fillStyle = ORANGE; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(n[0], n[1] - 40, 250, PI * 0.5, PI * 0.5 - 0.62 * clamp(ka), true); ctx.stroke(); const ae = PI * 0.5 - 0.62 * clamp(ka); ctx.translate(n[0] + 250 * Math.cos(ae), n[1] - 40 + 250 * Math.sin(ae)); ctx.rotate(ae - PI / 2); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -20); ctx.lineTo(-12, 20); ctx.closePath(); ctx.fill(); ctx.restore(); }
  tag('REAL TILT: NONE', 800, 560, { size: 40, bg: GRAPH, color: GREEN, rule: GREEN, a: 1 - seg(t, tv - 0.3, tv) });
  if (t > tv - 0.1) tag('NOW IT VEERS', 800, 560, { size: 40, ...ALARM, scale: pop(t, tv - 0.1) });
}
function s02(t) {        // L2: Ariane 5, maiden flight; twin units sense its tilt; one is the backup
  const k = ease(seg(t, L0(2), L0(3))); rk.userData.nozzle(0); rk.userData.flame(0);
  shot(k, V(-2.5, 6.4, 27), V(1.5, 6.0, 25), V(0, 4.9, 0), V(0, 4.9, 0)); fov(40); paint(DESK, cam); grid2d(0.6);
  tag3(t, V(-0.5, 8.2, 0), 'ARIANE 5 · FLIGHT 501', L0(2) + 0.1, { dx: -230, size: 40, ...DARK }); tag3(t, V(0.5, 7.0, 0), '4 JUNE 1996', T(2, 'maiden') - 0.1, { dx: 240, size: 44, ...HOT }); tag3(t, V(0.5, 6.0, 0), 'MAIDEN FLIGHT · KOUROU', T(2, 'flight'), { dx: 280, dy: 30, size: 34, ...DARK });
  const tu = T(2, 'twin') - 0.15, ku = pop(t, tu), kb = pop(t, T(2, 'one') - 0.1);
  if (ku > 0) { const bay = project(rk.localToWorld(V(0, 5.75, 0)), cam); ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.globalAlpha = clamp(ku); for (const x of [170, 470]) { ctx.beginPath(); ctx.moveTo(bay[0], bay[1]); ctx.lineTo(x, 1400); ctx.stroke(); } ctx.restore(); tag('INERTIAL REFERENCE SYSTEMS (SRI)', W / 2, 1320, { size: 34, ...DARK, scale: ku }); }
  hud(t, { k1: ku, k2: pop(t, tu + 0.12), k3: pop(t, tu + 0.5), y: 1500 });
  if (kb > 0) { ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 8; ctx.globalAlpha = clamp(kb); ctx.strokeRect(W / 2 - 370 - 160, 1470 - 105, 320, 210); ctx.restore(); }
}
function s03(t) {        // L3: their rule: on any software exception, stop the processor
  backdrop(t, 0.5); const a = pop(t, L0(3) + 0.05, 0.3);
  ruleCard(W / 2, 640 - (1 - clamp(a)) * 500, clamp(a), seg(t, T(3, 'stop') - 0.15, T(3, 'stop') + 0.1));
  tag('WRITTEN FOR RANDOM HARDWARE FAILURES', W / 2, 930, { size: 36, ...DARK, scale: pop(t, T(3, 'processor') + 0.15) });
  tag('THE BACKUP TAKES OVER', W / 2, 1020, { size: 36, ...HOT, scale: pop(t, T(3, 'processor') + 0.45) });
  hud(t, { y: 1500 });
}
const SLOT = [[-300, -70], [-100, -70], [100, -70], [300, -70], [-200, 110], [0, 110], [200, 110]];
function slots(t, t0, tg, tr, tb) {      // seven number conversions; four get a guard, three stay open; one is BH
  card(W / 2, 660, 940, 600, clamp(pop(t, t0, 0.3)), 'SRI SOFTWARE · NUMBER CONVERSIONS');
  tx('7 AT RISK', 0, -190, 46, '#FFFFFF');
  SLOT.forEach(([x, y], i) => { const g4 = i < 4, kg = g4 ? pop(t, tg + i * 0.12) : 0, open = !g4 && t > tr; ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#232831'; ctx.fillRect(-78, -58, 156, 116); ctx.strokeStyle = open ? RED2 : '#8A8F98'; ctx.lineWidth = open ? 6 : 4; if (open) ctx.setLineDash([12, 8]); ctx.strokeRect(-78, -58, 156, 116); ctx.setLineDash([]);
    tx(i === 5 && t > tb ? 'BH' : 'x' + (i + 1), 0, 2, 50, i === 5 && t > tb ? ORANGE : '#C9D0D8', 'center', 800, MONO);
    if (kg > 0) { ctx.strokeStyle = ORANGE; ctx.lineWidth = 9; ctx.globalAlpha = clamp(kg); ctx.beginPath(); ctx.moveTo(-70, -74); ctx.lineTo(-92, -74); ctx.lineTo(-92, 74); ctx.lineTo(-70, 74); ctx.moveTo(70, -74); ctx.lineTo(92, -74); ctx.lineTo(92, 74); ctx.lineTo(70, 74); ctx.stroke(); }
    ctx.restore(); });
  ctx.restore();
}
function s04(t) {        // L4: engineers guarded some risky numbers; the rest, they reasoned, would never get that big
  backdrop(t, 0.6, 2); const tg = T(4, 'guarded') - 0.1, tr = T(4, 'rest') - 0.1, tb = T(4, 'big') - 0.35;
  slots(t, L0(4), tg, tr, tb);
  tag('PROTECTED: 4', 330, 1010, { size: 44, ...HOT, scale: pop(t, tg + 0.5) }); tag('LEFT OPEN: 3', 770, 1010, { size: 44, ...ALARM, scale: pop(t, tr + 0.1) });
  tag('REASONING: PHYSICALLY LIMITED, OR A LARGE MARGIN', W / 2, 1330, { size: 32, ...DARK, scale: pop(t, T(4, 'reasoned') - 0.1) });
  tag('BH = HORIZONTAL BIAS', W / 2, 1440, { size: 40, ...HOT, scale: pop(t, tb + 0.1) });
}
function s05(t) {        // L5: one sat in code from Ariane 4, with no job after lift-off
  backdrop(t, 0.6, -2); const a = clamp(pop(t, L0(5), 0.3)); card(W / 2, 640, 940, 560, a, 'THE ALIGNMENT FUNCTION (HOLDS BH)');
  const x0 = -420, x1 = 420, xl = -80, y = 40; const run = seg(t, L0(5) + 0.3, L1(5) + 0.2);
  ctx.fillStyle = '#2E5E46'; ctx.fillRect(x0, y - 60, xl - x0, 120); ctx.fillStyle = '#4A2A1C'; ctx.fillRect(xl, y - 60, x1 - xl, 120); ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 4; ctx.strokeRect(x0, y - 60, x1 - x0, 120);
  tx('BEFORE LIFT-OFF', (x0 + xl) / 2, y - 96, 32, GREEN); tx('ALIGNS THE', (x0 + xl) / 2, y - 18, 30, '#FFFFFF', 'center', 800); tx('PLATFORM', (x0 + xl) / 2, y + 20, 30, '#FFFFFF', 'center', 800);
  const kn = pop(t, T(5, 'no') - 0.15); ctx.globalAlpha = a * clamp(kn); tx('AFTER LIFT-OFF', (xl + x1) / 2, y - 96, 32, ORANGE); tx('NO PURPOSE', (xl + x1) / 2, y, 54, ORANGE); ctx.globalAlpha = a;
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xl, y - 84); ctx.lineTo(xl, y + 84); ctx.stroke(); tx('LIFT-OFF', xl, y + 110, 30, '#FFFFFF');
  const xm = lerp(x0 + 40, x1 - 60, run); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(xm, y - 62); ctx.lineTo(xm - 20, y - 94); ctx.lineTo(xm + 20, y - 94); ctx.closePath(); ctx.fill(); tx(xm > xl ? 'STILL RUNNING' : 'RUNNING', clamp(xm, x0 + 130, x1 - 130), y - 170, 32, xm > xl ? ORANGE : '#C9D0D8');
  tx('IT RUNS ON FOR ABOUT 40 S OF FLIGHT', 0, 210, 38, '#FFFFFF', 'center', 800); ctx.restore();
  tag('AN ARIANE 4 REQUIREMENT, KEPT', W / 2, 1010, { size: 38, ...HOT, scale: pop(t, T(5, 'ariane') - 0.1) });
  hud(t, { y: 1500, a: 0.9 });
}
function s06(t) {        // L6: it was never tested on Ariane 5's flight path
  backdrop(t, 0.6, 1); const a = clamp(pop(t, L0(6), 0.3)); card(W / 2, 640, 940, 560, a, 'THE SAME UNITS, TWO ROCKETS');
  for (const [i, nm] of [[0, 'ARIANE 4 FLIGHTS'], [1, 'ARIANE 5 FLIGHT PATH']]) { const x = i ? 225 : -225; ctx.save(); ctx.translate(x, 30); ctx.fillStyle = '#232831'; ctx.fillRect(-195, -150, 390, 300); ctx.strokeStyle = i ? RED2 : '#C9D0D8'; ctx.lineWidth = 5; if (i) ctx.setLineDash([14, 10]); ctx.strokeRect(-195, -150, 390, 300); ctx.setLineDash([]);
    tx(nm, 0, -116, 30, i ? ORANGE : '#FFFFFF'); if (!i) { ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-140, 110); ctx.quadraticCurveTo(-120, -40, 150, -70); ctx.stroke(); tx('NO SUCH FAILURE', 0, 120, 28, GREEN); } else { tx('NOT IN THE', 0, -10, 34, '#C9D0D8'); tx('SPECIFICATION', 0, 34, 34, '#C9D0D8'); }
    ctx.restore(); }
  ctx.restore(); stamp(t, T(6, 'tested') + 0.15, 'NOT TESTED', 765, 700, { size: 70, rot: -0.12 });
  tag('SCHEMATIC', 200, 1010, { size: 28, ...DARK }); hud(t, { y: 1500, a: 0.9 });
}
function rulerKm(val, a = 1) {      // height ruler in km, left edge (schematic)
  if (a <= 0) return; const x = 96, top = 330, bot = 1060, max = 4.5, yv = (v) => bot - v / max * (bot - top); ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(16,18,22,0.88)'; ctx.fillRect(x - 60, top - 50, 120, bot - top + 90); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.strokeRect(x - 60, top - 50, 120, bot - top + 90);
  ctx.strokeStyle = '#C9D0D8'; for (let v = 0; v <= 4; v += 1) { const y = yv(v); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 54, y); ctx.lineTo(x + 18, y); ctx.stroke(); tx(String(v), x - 30, y, 26, '#C9D0D8', 'center', 800); }
  tx('KM', x, top - 24, 26, ORANGE); const y = yv(val); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(x + 56, y); ctx.lineTo(x + 90, y - 20); ctx.lineTo(x + 90, y + 20); ctx.closePath(); ctx.fill(); ctx.restore();
}
function s07(t) {        // L7: thirty seconds after lift-off, the backup stops; then the active unit
  const k = seg(t, L0(7), L0(8)); flyPose(0.6, 0, 0, 0.03 * Math.sin(t * 5), 1, t);
  shot(k, V(2.0 + 0.05 * Math.sin(t * 37), 3.2, 26), V(-1.0 + 0.05 * Math.sin(t * 41), 3.6, 24), V(0.2, 3.4, 0), V(0.2, 3.6, 0)); fov(40); paint(SKY, cam);
  ctx.save(); ctx.strokeStyle = 'rgba(201,208,216,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = ((i * 240 + t * 900) % 1300) + 100; ctx.beginPath(); ctx.moveTo(250 + (i * 97) % 700, y); ctx.lineTo(250 + (i * 97) % 700, y + 90); ctx.stroke(); } ctx.restore(); grid2d(0.6);
  rulerKm(lerp(2.2, 3.3, k)); const t1 = T(7, 'stops') - 0.15, t2 = T(7, 'active') + 0.1;
  tag('H0 + 36.7 S', 800, 380, { size: 48, ...HOT, scale: pop(t, L0(7) + 0.15) }); tag('ABOUT 30 S AFTER LIFT-OFF', 760, 470, { size: 30, ...DARK, scale: pop(t, T(7, 'after')) });
  hud(t, { y: 1500, s1: t > t1 ? 'stop' : 'run', s2: t > t2 ? 'stop' : 'run' });
  tag('ABOUT 0.05 S LATER', 520, 1330, { size: 34, ...ALARM, scale: pop(t, t2 + 0.1) });
}
function s08(t) {        // L8: it sends diagnostic data; the main computer reads it as flight data
  const k = seg(t, L0(8), L0(9)); flyPose(0.6, 0, 0, 0.02 * Math.sin(t * 5), 1, t);
  shot(k, V(-1.0, 3.6, 24), V(-1.8, 3.8, 25), V(0.2, 3.6, 0), V(0.2, 3.7, 0)); fov(40); paint(SKY, cam); scrim(0.5); grid2d(0.7);
  const td = T(8, 'diagnostic') - 0.1, tr = T(8, 'reads') - 0.1; const a = clamp(pop(t, L0(8), 0.3));
  // SRI 2 (stopped) on the left, the main computer's screen on the right, a bit pattern in between
  unit(210, 520, 330, 220, 'SRI 2', 'ACTIVE', 'stop', { a }); ctx.save(); ctx.globalAlpha = a; card(790, 620, 480, 620, a, "COMPUTER'S PICTURE");
  const tilt = -0.42 * ease(seg(t, tr, tr + 0.5)); ghost(0, 40, 1.05, tilt, tilt < -0.05 ? ORANGE : '#C9D0D8', 1, 7); ctx.setLineDash([12, 10]); ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -210); ctx.lineTo(0, 270); ctx.stroke(); ctx.setLineDash([]);
  if (t > tr + 0.3) tx('TILT!', -130, -200, 46, RED2); ctx.restore(); ctx.restore();
  ctx.font = `800 40px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const r = rnd(5); ctx.font = `800 34px ${MONO}`; for (let i = 0; i < 3; i++) { const u = ((t - td) * 0.6 + i / 3) % 1; if (t < td) break; ctx.fillStyle = RED2; ctx.globalAlpha = Math.sin(u * PI); ctx.fillText(['1011', '0110', '1101'][i], lerp(400, 540, u), 470 + i * 50); } ctx.globalAlpha = 1;
  tag('DIAGNOSTIC DATA', 300, 760, { size: 40, ...ALARM, scale: pop(t, td) }); tag('NOT FLIGHT DATA', 300, 850, { size: 32, ...DARK, scale: pop(t, td + 0.4) });
  tag('READ AS FLIGHT DATA', 760, 1020, { size: 40, ...HOT, scale: pop(t, tr + 0.15) });
  hud(t, { y: 1500, s1: 'stop', s2: 'stop', flow: Math.max(0.01, (t - td) * 0.6), a: 0.95 });
}
function s09(t) {        // L9: nozzles swing to full; the rocket veers and breaks apart
  const tf = T(9, 'swing') - 0.1, tvv = T(9, 'veers') - 0.2, tbk = T(9, 'breaks') - 0.05; const nz = 0.42 * ease(seg(t, tf, tf + 0.5)); const rot = -0.75 * ein(seg(t, tvv - 0.4, tbk + 0.2));
  const k = seg(t, L0(9), L0(10)); flyPose(0.4 + 2.2 * ein(seg(t, tvv, tbk + 0.3)), 0, rot, nz, 1, t);
  shot(k, V(-1.8, 3.8, 25), V(0.5, 4.2, 28), V(0.6, 3.7, 0), V(1.0, 3.9, 0)); fov(40);
  if (t > tbk) { const u = t - tbk; fr.visible = false; boom.visible = u < 0.7; boom.position.set(fr.position.x, 4, 0.5); boom.scale.setScalar(6 + u * 40); boom.material.opacity = clamp(1 - u / 0.7); bits.forEach(b => { b.visible = true; const d = b.userData; b.position.set(fr.position.x + d.o.x + d.v.x * u, d.o.y + d.v.y * u - 2.2 * u * u, d.v.z * u); b.rotation.set(d.w.x * u, d.w.y * u, d.w.z * u); }); }
  paint(SKY, cam); grid2d(0.6); rulerKm(lerp(3.3, 3.9, k));
  card(820, 520, 400, 440, 1, "COMPUTER'S PICTURE"); const gt = 0.42 * (1 - ease(seg(t, tf + 0.3, tvv + 0.3))); ghost(0, 6, 0.66, -gt, ORANGE, 1, 7); tx(gt < 0.06 ? 'CORRECTED' : 'TILT!', 0, 184, 36, gt < 0.06 ? GREEN : RED2); ctx.restore();
  tag('FULL DEFLECTION', 420, 1040, { size: 40, ...HOT, scale: pop(t, tf + 0.2) * (t > tbk ? 0 : 1) });
  tag('ANGLE OF ATTACK OVER 20°', 470, 400, { size: 36, ...ALARM, scale: pop(t, tvv + 0.1) * (t > tbk + 0.5 ? 0 : 1) });
  tag('BREAK-UP: H0 + 39 S', 430, 1330, { size: 44, ...ALARM, scale: pop(t, tbk + 0.1) }); tag('SELF-DESTRUCT AT ABOUT 4 KM', 500, 1430, { size: 34, ...DARK, scale: pop(t, tbk + 0.45) });
}
function s10(t) {        // L10: the fault: a number tied to horizontal speed
  backdrop(t, 0.62, 0); const a = clamp(pop(t, L0(10), 0.3)); card(W / 2, 640, 940, 560, a, 'THE FAULT');
  const g = ease(seg(t, T(10, 'number') - 0.1, L1(10) + 0.3));
  ghost(-320 + 220 * g, -50, 0.62, 0.25 * g, '#C9D0D8', 1, 6); arrow(-380, 120, -380 + 60 + 300 * g, 120, ORANGE, 10, 1); tx('HORIZONTAL SPEED', -210, 180, 36, ORANGE);
  ctx.fillStyle = '#232831'; ctx.fillRect(60, -150, 340, 300); ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.strokeRect(60, -150, 340, 300); tx('BH', 230, -100, 60, ORANGE, 'center', 900, MONO);
  ctx.fillStyle = ORANGE; ctx.fillRect(100, 110 - 200 * g, 260, 200 * g); tx('GROWS WITH IT', 230, 196, 36, '#FFFFFF', 'center', 800); ctx.restore();
  tag('BH: HORIZONTAL BIAS, AN ALIGNMENT RESULT', W / 2, 1010, { size: 32, ...DARK, scale: pop(t, T(10, 'tied')) }); tag('SCHEMATIC', 200, 1330, { size: 28, ...DARK });
}
function s11(t) {        // L11: Ariane 5 builds that speed five times faster than Ariane 4
  backdrop(t, 0.62, 2); const a = clamp(pop(t, L0(11), 0.3)); card(W / 2, 640, 940, 600, a, 'HORIZONTAL SPEED, FIRST 40 S OF FLIGHT');
  const x0 = -380, y0 = 210, w = 760, h = 400; ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke(); tx('TIME', x0 + w - 40, y0 + 34, 26, '#C9D0D8'); 
  const yl = y0 - h * 0.62; ctx.setLineDash([16, 12]); ctx.strokeStyle = RED2; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yl); ctx.lineTo(x0 + w, yl); ctx.stroke(); ctx.setLineDash([]); tx('LIMIT IN THE SOFTWARE', x0 + w - 190, yl - 26, 26, RED2);
  const g = seg(t, T(11, 'builds') - 0.2, T(11, '4') + 0.3); const line = (sl, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w * g, y0 - Math.min(h, h * sl * g)); ctx.stroke(); };
  line(0.17, '#C9D0D8', 8); line(0.85, ORANGE, 12); if (g > 0.35) tx('ARIANE 4', x0 + w * g - 10, y0 - h * 0.17 * g - 34, 32, '#C9D0D8', 'right'); if (g > 0.35) tx('ARIANE 5', x0 + w * g * 0.62, y0 - h * 0.85 * g * 0.62 - 40, 34, ORANGE, 'right');
  ctx.restore(); tag('5 TIMES FASTER BUILD-UP', W / 2, 1020, { size: 46, ...HOT, scale: pop(t, T(11, 'five') - 0.1) }); tag('SCHEMATIC, NOT TO SCALE', 260, 1330, { size: 28, ...DARK });
}
function s12(t) {        // L12: as a sixteen-bit integer, it is too big; the conversion fails
  backdrop(t, 0.62, -2); const a = clamp(pop(t, L0(12), 0.3)); card(W / 2, 640, 940, 600, a, 'ONE CONVERSION, NOT PROTECTED');
  const tb = T(12, 'too') - 0.1, tfl = T(12, 'fails') - 0.1; const v = Math.round(lerp(21000, 32767, ease(seg(t, L0(12) + 0.2, tb))) + 9000 * ease(seg(t, tb, tb + 0.5))); const over = v > 32767;
  ctx.fillStyle = '#232831'; ctx.fillRect(-430, -170, 380, 250); ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 5; ctx.strokeRect(-430, -170, 380, 250); tx('BH AS A 64-BIT', -240, -130, 30, '#C9D0D8'); tx('FLOATING-POINT VALUE', -240, -94, 30, '#C9D0D8'); tx(v.toLocaleString('en-US'), -240, -4, 76, ORANGE, 'center', 900, MONO); tx('ILLUSTRATIVE VALUE', -240, 56, 22, '#8A8F98', 'center', 800);
  arrow(-30, -45, 40, -45, over ? RED2 : ORANGE, 10, 1);
  ctx.fillStyle = over ? '#2A1114' : '#232831'; ctx.fillRect(60, -170, 380, 250); ctx.strokeStyle = over ? RED2 : ORANGE; ctx.lineWidth = 7; ctx.strokeRect(60, -170, 380, 250); tx('16-BIT SIGNED INTEGER', 250, -126, 30, over ? RED2 : ORANGE); tx('MAX 32,767', 250, -30, 60, '#FFFFFF', 'center', 900, MONO); tx(over ? 'TOO BIG' : 'FITS', 250, 44, 36, over ? RED2 : GREEN);
  const bw = 800 * clamp(v / 42000); ctx.fillStyle = '#232831'; ctx.fillRect(-400, 150, 800, 44); ctx.fillStyle = over ? RED2 : ORANGE; ctx.fillRect(-400, 150, bw, 44); const xm = -400 + 800 * 32767 / 42000; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xm, 136); ctx.lineTo(xm, 208); ctx.stroke(); tx('32,767', xm, 232, 26, '#FFFFFF');
  ctx.restore(); stamp(t, tfl, 'OPERAND ERROR', W / 2, 1010, { size: 70, rot: -0.05 });
}
function s13(t) {        // L13: same code, a split second apart; both obey the rule
  backdrop(t, 0.62, 1); const t1 = T(13, 'split') - 0.1, t2 = T(13, 'apart') - 0.05, tr = T(13, 'obey') - 0.1; const a = clamp(pop(t, L0(13), 0.3));
  unit(290, 520, 400, 280, 'SRI 1', 'BACKUP', t > t1 ? 'stop' : 'run', { a, status: 'STANDBY' }); unit(790, 520, 400, 280, 'SRI 2', 'ACTIVE', t > t2 ? 'stop' : 'run', { a });
  for (const x of [290, 790]) { ctx.save(); ctx.translate(x, 760); ctx.fillStyle = '#0B0E13'; ctx.fillRect(-150, -44, 300, 88); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-150, -44, 300, 88); tx('SAME SOFTWARE', 0, 2, 32, ORANGE); ctx.restore(); }
  tag('ABOUT 0.05 S APART', W / 2, 330, { size: 40, ...ALARM, scale: pop(t, t2 + 0.05) });
  ruleCard(W / 2, 980, clamp(pop(t, tr, 0.25)), 1, 0.72);
}
function s14(t) {        // L14: both units were healthy; the rule switched them off
  backdrop(t, 0.62, 1); const th = T(14, 'healthy') - 0.15, tr2 = T(14, 'switched') - 0.2;
  unit(290, 520, 400, 280, 'SRI 1', 'BACKUP', 'stop', {}); unit(790, 520, 400, 280, 'SRI 2', 'ACTIVE', 'stop', {});
  for (const x of [290, 790]) { tag('HARDWARE: HEALTHY', x, 760, { size: 34, bg: GRAPH, color: GREEN, rule: GREEN, scale: pop(t, th + (x > 500 ? 0.12 : 0)) }); tick(x + 150, 400, 0.9 * clamp(pop(t, th + 0.1)), true); }
  ruleCard(W / 2, 980, 1, 1, 0.72); tag('STOPPED BY THE RULE', W / 2, 330, { size: 44, ...HOT, scale: pop(t, tr2) });
}
function s15(t) { s14(t); ctx.fillStyle = 'rgba(8,10,13,0.6)'; ctx.fillRect(0, 0, W, H); }

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [L0(2), s02], [L0(3), s03], [L0(4), s04], [L0(5), s05], [L0(6), s06], [L0(7), s07], [L0(8), s08], [L0(9), s09], [L0(10), s10], [L0(11), s11], [L0(12), s12], [L0(13), s13], [L0(14), s14], [END, s15]].map(([a, f], i) => [i ? a - 0.12 : 0, f]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  const tbk = T(9, 'breaks') - 0.05; if (t >= tbk && t < tbk + 0.25) fl = Math.max(fl, 0.7 * (1 - (t - tbk) / 0.25));
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < L0(2)) headline(t); masthead(t); endCard(t); } });
  window.missing = [...MISSING];
}
window.frame = frame; window.DUR = DUR; window.ready = true;
