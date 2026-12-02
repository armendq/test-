// FAULT FRAME, episode 3: the Gimli fuel calculation, 1983. window.frame(t) paints one frame onto #out.
// Sets are reusable builders (makeBench, makeJet, makeSheet, makeSlip, makePanel, makeColumn, makeSticks, makeComputer,
// makeBalance, makeShelf, makeMap, makeRunway) plus 2D overlays (ruler, warnTile, dripTable, ruleCard, ottawaCard, fuelBars, endCard).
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

// ===================================================================================== BENCH (shared by every scene)
const benchTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping; benchTex.repeat.set(6, 4);
const blueprintTex = canvasTex(2048, 1500, (g, w, h) => {
  g.fillStyle = '#13263A'; g.fillRect(0, 0, w, h);
  for (let x = 0; x <= w; x += 32) { g.strokeStyle = x % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = x % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 32) { g.strokeStyle = y % 160 === 0 ? 'rgba(220,235,255,0.22)' : 'rgba(220,235,255,0.08)'; g.lineWidth = y % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(238,241,244,0.6)'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
  // a faint plan view of a twin jet (schematic) instead of ep02's circles
  g.save(); g.translate(w * 0.3, h * 0.48); g.strokeStyle = 'rgba(238,241,244,0.32)'; g.lineWidth = 4; g.beginPath();
  g.moveTo(420, 0); g.lineTo(330, -40); g.lineTo(-380, -40); g.lineTo(-470, 0); g.lineTo(-380, 40); g.lineTo(330, 40); g.closePath(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(120, s * 40); g.lineTo(-140, s * 420); g.lineTo(-230, s * 420); g.lineTo(-170, s * 40); g.stroke(); g.strokeRect(10, s * 150 - 22, 120, 44); g.beginPath(); g.moveTo(-330, s * 40); g.lineTo(-430, s * 170); g.lineTo(-470, s * 170); g.lineTo(-440, s * 40); g.stroke(); }
  g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-520, 0); g.lineTo(480, 0); g.stroke(); g.restore();
  g.strokeStyle = ORANGE; g.lineWidth = 4; g.strokeRect(w - 600, h - 250, 560, 210); g.fillStyle = ORANGE; g.font = `900 52px Inter`; g.fillText('FAULT FRAME', w - 570, h - 180); g.font = `700 34px ${MONO}`; g.fillStyle = '#EEF1F4'; g.fillText('CASE 003  AC 143  1983', w - 570, h - 125); g.fillText('SCHEMATIC, NOT TO SCALE', w - 570, h - 80);
});
function makeBench(scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? 0x0F1217);
  lights(scene, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: o.hemi ?? 1.05, sun: 0xFFF1E2, sunI: o.sunI ?? 2.2, pos: o.pos ?? [-7, 15, 9], span: o.span ?? 16 });
  box(60, 0.6, 44, toon('#FFFFFF', { map: benchTex }), { p: [0, -0.3, 0], to: scene });
  if (o.sheet !== false) mesh(new THREE.PlaneGeometry(36, 26), toon('#FFFFFF', { map: blueprintTex }), { cast: false, r: [-PI / 2, 0, 0], p: [0, 0.012, 0], to: scene });
}

// ===================================================================================== THE MINIATURE AIRLINER (no livery, no logo)
const DS = THREE.DoubleSide;
function slab(pts, depth, c, o = {}) {      // a flat shape in the x-y plane, extruded along z and centred
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2);
  return mesh(g, typeof c === 'object' ? c : toon(c, { side: DS }), o);
}
function wingGeo(root, tip, span, sweep, depth) {   // planform: x forward, span along -z, thickness along y
  const s = new THREE.Shape(); s.moveTo(root / 2, 0); s.lineTo(root / 2 - sweep, span); s.lineTo(root / 2 - sweep - tip, span); s.lineTo(-root / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.rotateX(-PI / 2); return g;
}
function engine(parent, x, y, z, r, len, fans) {
  const e = new THREE.Group(); parent.add(e); e.position.set(x, y, z);
  cyl(r, r * 0.86, len, '#5B636E', { r: [0, 0, PI / 2], to: e }, 20);
  mesh(new THREE.CircleGeometry(r * 0.92, 24), flat('#15181D'), { r: [0, PI / 2, 0], p: [len / 2 + 0.005, 0, 0], to: e, cast: false });
  const fan = new THREE.Group(); e.add(fan); fan.position.set(len / 2 - 0.02, 0, 0);
  for (let i = 0; i < 8; i++) box(0.02, r * 0.85, r * 0.16, '#9AA3AD', { p: [0, Math.cos(i / 8 * PI * 2) * r * 0.42, Math.sin(i / 8 * PI * 2) * r * 0.42], r: [i / 8 * PI * 2, 0, 0], to: fan, cast: false });
  const sp = cone(r * 0.25, r * 0.5, ORANGE, { r: [0, 0, -PI / 2], p: [0.1, 0, 0], to: fan }, 12); fan.userData.spinner = sp;
  fans.push(fan); return e;
}
function makeJet(o = {}) {
  const type = o.type ?? '767', g = new THREE.Group(), body = toon(o.body ?? '#F2F4F7'), wingM = toon(o.wing ?? '#B8C0CA', { side: DS });
  const len = o.len ?? 4.4, R0 = o.r ?? 0.36, fans = [];
  cyl(R0, R0, len, body, { r: [0, 0, PI / 2], to: g }, 28);
  sph(R0, body, { s: [1.7, 1, 1], p: [len / 2, 0, 0], to: g }, 28);
  cyl(R0 * 0.22, R0, 1.6, body, { r: [0, 0, PI / 2], p: [-len / 2 - 0.8, 0.1, 0], to: g }, 24);
  box(0.2, 0.07, R0 * 1.15, '#20262E', { p: [len / 2 + 0.32, R0 * 0.72, 0], r: [0, 0, -0.55], to: g, cast: false });
  for (const s of [-1, 1]) box(len * 0.86, 0.05, 0.02, '#2A3038', { p: [0.05, R0 * 0.32, s * R0 * 0.95], to: g, cast: false });
  if (type === '747') { cyl(R0 * 0.62, R0 * 0.62, 1.3, body, { r: [0, 0, PI / 2], p: [len / 2 - 0.9, R0 * 0.62, 0], to: g }, 20); sph(R0 * 0.62, body, { s: [1.8, 1, 1], p: [len / 2 - 0.25, R0 * 0.62, 0], to: g }); }
  const tail = type === '727' || type === 'dc9';
  const wx = tail ? 0.15 : 0.25, span = o.span ?? 3.1;
  const tanks = [];
  for (const s of [-1, 1]) {
    const w = mesh(wingGeo(1.6, 0.42, span, 1.45, 0.09), wingM, { p: [wx, -R0 * 0.55, 0], s: [1, 1, -s], to: g });
    const tk = mesh(new THREE.PlaneGeometry(0.75, span * 0.42), toon('#3A414B', { side: DS }), { r: [-PI / 2, 0, 0], p: [wx - 0.05 - span * 0.17, -R0 * 0.55 + 0.1, s * (0.32 + span * 0.21)], to: g, cast: false });
    tk.rotation.z = s * 0.0; tanks.push(tk); w.userData.s = s;
  }
  // tail: fin, stabilisers (T-tail on the 727 and DC-9)
  const fx = -len / 2 - 0.2;
  slab([[fx, R0 * 0.6], [fx - 1.05, R0 + 1.25], [fx - 1.5, R0 + 1.25], [fx - 1.35, R0 * 0.6]], 0.06, wingM, { to: g });
  const sy = tail ? R0 + 1.22 : 0.12, sx = tail ? fx - 1.15 : fx - 0.55;
  for (const s of [-1, 1]) mesh(wingGeo(0.75, 0.3, tail ? 1.0 : 1.25, 0.5, 0.05), wingM, { p: [sx, sy, 0], s: [1, 1, -s], to: g });
  // engines
  const ey = -R0 * 0.55 - 0.22;
  if (type === '767' || type === 'l1011') { for (const s of [-1, 1]) { engine(g, wx + 0.55, ey, s * 1.05, 0.21, 0.95, fans); box(0.6, 0.22, 0.05, '#8E99A6', { p: [wx + 0.3, ey + 0.2, s * 1.05], to: g }); } }
  if (type === '747' || type === 'dc8') { for (const s of [-1, 1]) for (const k of [0.95, 1.9]) { engine(g, wx + 0.55 - k * 0.42, ey + 0.04, s * k, type === 'dc8' ? 0.15 : 0.19, 0.85, fans); box(0.5, 0.2, 0.05, '#8E99A6', { p: [wx + 0.3 - k * 0.42, ey + 0.22, s * k], to: g }); } }
  if (type === 'l1011') engine(g, fx - 0.55, R0 + 0.15, 0, 0.2, 0.9, fans);
  if (tail) { for (const s of [-1, 1]) engine(g, fx + 0.35, R0 * 0.35, s * (R0 + 0.22), 0.16, 0.75, fans); if (type === '727') engine(g, fx - 0.4, R0 + 0.12, 0, 0.15, 0.7, fans); }
  // landing gear: two mains and a nose leg on a pivot that can fold back
  const gearM = toon('#3A414B'), wheelM = toon('#16191E'); const mains = new THREE.Group(); g.add(mains);
  for (const s of [-1, 1]) { cyl(0.04, 0.04, 0.5, gearM, { p: [wx - 0.35, -R0 - 0.2, s * 0.62], to: mains }, 8); for (const d of [-0.08, 0.08]) cyl(0.13, 0.13, 0.1, wheelM, { r: [PI / 2, 0, 0], p: [wx - 0.35 + d * 2, -R0 - 0.47, s * 0.62], to: mains }, 16); }
  const nose = new THREE.Group(); g.add(nose); nose.position.set(len / 2 - 0.35, -R0 * 0.75, 0);
  cyl(0.035, 0.035, 0.6, gearM, { p: [0, -0.3, 0], to: nose }, 8); cyl(0.1, 0.1, 0.12, wheelM, { r: [PI / 2, 0, 0], p: [0, -0.6, 0], to: nose }, 16);
  g.userData = {
    fans, tanks, mains, nose, len, R0,
    gear(k) { mains.visible = nose.visible = k > 0.02; mains.scale.y = nose.scale.y = Math.max(0.02, k); },
    fold(k) { nose.rotation.z = k * 1.45; },                       // nose leg folds back toward the tail
    fuel(k) { tanks.forEach(tk => tk.material.color.set(new THREE.Color('#3A414B').lerp(new THREE.Color(ORANGE), k))); },
    spin(t, k = 1) { fans.forEach((f, i) => f.rotation.x = t * 14 * k + i); },
    dark(on) { fans.forEach(f => f.userData.spinner.material.color.set(on ? '#2B3038' : ORANGE)); },
  };
  g.userData.gear(o.gear ?? 0); g.userData.fuel(o.fuel ?? 0);
  if (o.s) g.scale.setScalar(o.s); if (o.to) o.to.add(g); return g;
}
function makeStand(scene, x, z, h) { const s = new THREE.Group(); scene.add(s); s.position.set(x, 0, z); cyl(0.55, 0.65, 0.16, GRAPH2, { p: [0, 0.08, 0], to: s }, 24); cyl(0.05, 0.05, h, '#8E99A6', { p: [0, h / 2, 0], to: s }, 8); return s; }

// ===================================================================================== DESK: the calculation sheet, the model, the gauges, the fuel column, the sticks, the flight computer
const DESK = new THREE.Scene(); makeBench(DESK, { span: 18 });
// --- the hand-calculation sheet (reconstruction): redrawn from a state object
const sheetTex = canvasTex(1024, 1300, () => {}); const SHK = { k: '' };
function drawSheet(s) {
  const key = JSON.stringify(s); if (key === SHK.k) return; SHK.k = key;
  const c = sheetTex.userData.canvas, g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,110,170,0.22)'; g.lineWidth = 2; for (let y = 190; y < h; y += 92) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
  g.strokeStyle = 'rgba(224,38,43,0.3)'; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, h); g.stroke();
  g.fillStyle = INK; g.font = '900 46px Inter'; g.fillText('FUEL ON BOARD, MONTREAL', 120, 78); g.fillStyle = '#6A7280'; g.font = '700 30px Inter'; g.fillText('23 JULY 1983  reconstruction from the report', 120, 128);
  const write = (txt, x, y, size, k, col = PENCIL) => { if (k <= 0) return 0; g.save(); g.font = `700 ${size}px ${MONO}`; const tw = g.measureText(txt).width; g.beginPath(); g.rect(x - 4, y - size, tw * clamp(k) + 8, size * 1.4); g.clip(); g.fillStyle = col; g.fillText(txt, x, y); g.restore(); return tw; };
  write('64 cm  ->  3,924 L', 130, 262, 56, s.top ?? 0); write('62 cm  ->  3,758 L', 130, 354, 56, (s.top ?? 0) * 1.4 - 0.4); write('TOTAL      7,682 L', 130, 446, 56, (s.top ?? 0) * 2 - 1);
  // the main line, large
  g.font = `700 92px ${MONO}`; const pre = '7,682 L x ', a = g.measureText(pre).width, b = g.measureText('1.77').width;
  write(pre + '1.77', 130, 610, 92, s.main ?? 0);
  if ((s.ring ?? 0) > 0) { g.save(); g.strokeStyle = ORANGE; g.lineWidth = 9; g.beginPath(); g.ellipse(130 + a + b / 2, 580, b / 2 + 26, 62, -0.06, 0, PI * 2 * clamp(s.ring)); g.stroke(); g.restore(); }
  const ew = write('= 13,597', 130, 740, 108, s.eq ?? 0);
  if ((s.kg ?? 0) > 0) write(' kg', 130 + ew, 740, 108, s.kg, (s.lb ?? 0) > 0.5 ? 'rgba(43,47,54,0.35)' : PENCIL);
  if ((s.lb ?? 0) > 0) { g.save(); g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(130 + ew + 50, 712); g.lineTo(130 + ew + 50 + 140 * clamp(s.lb * 2), 712); g.stroke(); g.restore(); write('lb', 130 + ew + 80, 650, 70, s.lb * 2 - 1, RED); }
  if ((s.check ?? 0) > 0) { const k = clamp(s.check); g.save(); g.strokeStyle = '#1E9E57'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); const [cx, cy] = (s.cxy ?? [[880, 700]])[0]; g.moveTo(cx - 44, cy); g.lineTo(cx - 12, cy + 34); if (k > 0.4) g.lineTo(cx - 12 + 70 * (k - 0.4) / 0.6, cy + 34 - 100 * (k - 0.4) / 0.6); g.stroke(); g.restore(); }
  if ((s.check2 ?? 0) > 0) { const k = clamp(s.check2); g.save(); g.strokeStyle = '#1E9E57'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); const [cx, cy] = (s.cxy ?? [[880, 700], [940, 560]])[1]; g.moveTo(cx - 44, cy); g.lineTo(cx - 12, cy + 34); if (k > 0.4) g.lineTo(cx - 12 + 70 * (k - 0.4) / 0.6, cy + 34 - 100 * (k - 0.4) / 0.6); g.stroke(); g.restore(); }
  write('22,300 - 13,597 = 8,703', 130, 862, 56, s.low ?? 0); write('8,703 / 1.77 = 4,916', 130, 942, 56, (s.low ?? 0) * 1.6 - 0.6);
  if ((s.add ?? 0) > 0) { g.save(); g.globalAlpha = clamp(s.add * 3); g.strokeStyle = PENCIL; g.lineWidth = 5; g.strokeRect(120, 985, 560, 112); g.restore(); write('ADD  5,000 L', 150, 1068, 80, s.add); }
  sheetTex.needsUpdate = true;
}
const sheet = new THREE.Group(); DESK.add(sheet);
box(4.9, 0.08, 6.3, toon('#7A5A3A'), { p: [0, 0.04, 0], to: sheet });                       // clipboard
mesh(new THREE.PlaneGeometry(4.6, 5.84), toon('#FFFFFF', { map: sheetTex }), { r: [-PI / 2, 0, 0], p: [0, 0.085, 0.1], to: sheet, cast: false });
box(1.6, 0.12, 0.5, toon('#AEB5BE'), { p: [0, 0.12, -2.95], to: sheet });                    // clip
const TILT = 0.6; sheet.position.set(0, 0.02 + 3.15 * Math.sin(TILT), 0); sheet.rotation.x = TILT;   // propped toward the camera, near edge on the bench
const sheetBlock = box(4.9, 3.4, 0.3, GRAPH2, { p: [0, 1.7, -3.15 * Math.cos(TILT) - 0.22], to: DESK });  // the block under the clipboard's top edge
const SC = (zl, d = 0) => V(0, sheet.position.y + 0.09 * Math.cos(TILT) - Math.sin(TILT) * zl, 0.09 * Math.sin(TILT) + Math.cos(TILT) * zl).add(V(0, Math.cos(TILT), Math.sin(TILT)).multiplyScalar(d));  // a point on the sheet (sheet-local z), d along its normal
// --- the fueller's slip: the bare figure, no unit
const slipTex = canvasTex(640, 300, (g, w, h) => { g.fillStyle = '#F7E9B5'; g.fillRect(0, 0, w, h); g.fillStyle = '#6A5A2A'; g.font = '800 34px Inter'; g.fillText('FUEL SLIP', 30, 56); g.font = '700 30px Inter'; g.fillText('SPECIFIC GRAVITY', 30, 118); g.fillStyle = INK; g.font = `700 120px ${MONO}`; g.fillText('1.77', 60, 250); g.strokeStyle = 'rgba(106,90,42,0.5)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(8, 8, w - 16, h - 16); });
function makeSlip(parent) { const s = new THREE.Group(); parent.add(s); mesh(new THREE.PlaneGeometry(2.0, 0.94), toon('#FFFFFF', { map: slipTex, side: DS }), { r: [-PI / 2, 0, 0], to: s, cast: true }); return s; }
const slip = makeSlip(sheet);
// --- the model on its stand, behind the sheet
const JP = V(0.2, 4.07, -3.3); const deskStand = makeStand(DESK, JP.x, JP.z, JP.y - 0.35);
const jet = makeJet({ to: DESK }); jet.position.copy(JP);
// --- the overhead fuel panel, shown upright on the bench: three blank gauges and the tape
const panelTex = canvasTex(1200, 640, (g, w, h) => {
  g.fillStyle = '#2A2F36'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4A525E'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#C9D0D8'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('FUEL QTY', w / 2, 86); g.font = '700 30px Inter'; g.fillText('KG x 1000', w / 2, 128);
  ['LEFT', 'CENTRE', 'RIGHT'].forEach((n, i) => { const x = 220 + i * 380; g.fillStyle = '#0A0C0F'; g.fillRect(x - 150, 250, 300, 170); g.strokeStyle = '#59616C'; g.lineWidth = 6; g.strokeRect(x - 150, 250, 300, 170); g.fillStyle = 'rgba(255,255,255,0.05)'; g.font = `700 120px ${MONO}`; g.fillText('88.8', x, 380); g.fillStyle = '#C9D0D8'; g.font = '900 38px Inter'; g.fillText(n, x, 490); });
});
const tapeTex = canvasTex(900, 150, (g, w, h) => { g.fillStyle = YELLOW; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = 0; x < w; x += 7) g.fillRect(x, 0, 2, h); g.fillStyle = '#1A1A1A'; g.font = '900 84px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEE LOG BOOK', w / 2, h / 2 + 6); });
function makePanel(parent) {
  const p = new THREE.Group(); parent.add(p);
  box(5.0, 2.9, 0.35, '#3A414B', { p: [0, 1.75, 0], to: p }); box(1.4, 0.3, 1.0, GRAPH2, { p: [0, 0.15, 0], to: p });
  mesh(new THREE.PlaneGeometry(4.7, 2.5), new THREE.MeshBasicMaterial({ map: panelTex }), { p: [0, 1.75, 0.18], to: p, cast: false, recv: false });
  const tape = mesh(new THREE.PlaneGeometry(2.9, 0.48), toon('#FFFFFF', { map: tapeTex }), { p: [0, 2.68, 0.2], r: [0, 0, 0.035], to: p, cast: false }); p.userData.tape = tape;
  box(4.6, 0.12, 0.5, GRAPH2, { p: [0, 0.35, 0.4], to: p });           // a ledge in front (for the slip in the last shot)
  return p;
}
const panel = makePanel(DESK); panel.position.set(-11, 0, -2); panel.rotation.y = 0.25;
const slip2 = makeSlip(panel); slip2.position.set(1.25, 0.76, 0.52); slip2.rotation.set(PI / 2 - 0.35, 0, 0.04); slip2.scale.setScalar(0.7);
const slipGlow = glow(0xFF7A2A, 2.4, { to: panel, a: 0 }); slipGlow.position.set(1.25, 0.8, 0.3);
// --- the fuel column: needed 22,300 kg line, liquid and a dashed "believed" ghost
const colBack = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#1C1F24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#59616C'; g.lineWidth = 4; for (let i = 0; i <= 30; i++) { const y = h - 40 - i * (h - 80) / 30; g.beginPath(); g.moveTo(i % 10 === 0 ? 20 : 120, y); g.lineTo(w - 20, y); g.stroke(); } g.fillStyle = '#C9D0D8'; g.font = '900 34px Inter'; g.textAlign = 'left'; ['0 kg', '10,000', '20,000', '30,000'].forEach((s, i) => g.fillText(s, 24, h - 52 - i * (h - 80) / 3 + (i === 3 ? 40 : 0))); });
function makeColumn(parent, H6 = 4.5, MAX = 30000) {
  const c = new THREE.Group(); parent.add(c); const y0 = 0.3, k2y = (kg) => y0 + kg / MAX * H6;
  box(1.8, 0.3, 1.8, GRAPH2, { p: [0, 0.15, 0], to: c });
  mesh(new THREE.PlaneGeometry(1.4, H6 + 0.5), new THREE.MeshBasicMaterial({ map: colBack }), { p: [-1.05, y0 + H6 / 2, -0.55], to: c, cast: false, recv: false });
  const liq = cyl(0.42, 0.42, 1, toon(ORANGE, { emissive: 0x6A2A00 }), { p: [0, y0, 0], to: c }, 28);
  const ghost = mesh(new THREE.CylinderGeometry(0.44, 0.44, 1, 24, 6, true), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, wireframe: true, transparent: true, opacity: 0.5 }), { p: [0, y0, 0], to: c, cast: false });
  mesh(new THREE.CylinderGeometry(0.5, 0.5, H6, 32, 1, true), new THREE.MeshPhongMaterial({ color: 0xBFD9FF, transparent: true, opacity: 0.16, shininess: 120, depthWrite: false, side: DS }), { p: [0, y0 + H6 / 2, 0], to: c, cast: false, recv: false });
  const ring = mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 40), flat(RED2), { r: [PI / 2, 0, 0], p: [0, k2y(22300), 0], to: c, cast: false });
  const fog = mesh(new THREE.CylinderGeometry(0.46, 0.46, H6, 24), new THREE.MeshBasicMaterial({ color: 0x9AA3AD, transparent: true, opacity: 0.35, depthWrite: false }), { p: [0, y0 + H6 / 2, 0], to: c, cast: false, recv: false });
  c.userData = { k2y, set(kg, believed = 0, fogA = 0) { liq.visible = kg > 1; liq.scale.y = Math.max(0.001, kg / MAX * H6); liq.position.y = y0 + liq.scale.y / 2; ghost.visible = believed > 1; ghost.scale.y = Math.max(0.001, believed / MAX * H6); ghost.position.y = y0 + ghost.scale.y / 2; fog.visible = fogA > 0.01; fog.material.opacity = 0.35 * fogA; }, ring };
  return c;
}
const column = makeColumn(DESK); column.position.set(9.5, 0, -3);
// --- the wing (exploded) with two drip sticks marked in centimetres
const stickTex = canvasTex(96, 1024, (g, w, h) => { g.fillStyle = '#E9ECEF'; g.fillRect(0, 0, w, h); g.fillStyle = INK; for (let cm = 0; cm <= 100; cm += 2) { const y = cm / 100 * (h - 20) + 10; g.fillRect(cm % 10 === 0 ? 0 : 52, y - 2, w, cm % 10 === 0 ? 5 : 3); } g.fillStyle = RED; g.font = '900 30px Inter'; for (let cm = 10; cm < 100; cm += 10) g.fillText(String(cm), 4, cm / 100 * (h - 20) + 36); });
function makeSticks(parent) {
  const s = new THREE.Group(); parent.add(s);
  const wing = mesh(new THREE.BoxGeometry(5.6, 0.9, 2.4), new THREE.MeshPhongMaterial({ color: 0xB8C0CA, transparent: true, opacity: 0.45, depthWrite: false }), { p: [0, 4.6, 0], to: s, cast: false });
  mesh(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 0.9, 2.4)), new THREE.LineBasicMaterial({ color: 0xFF6A13 }), { p: [0, 4.6, 0], to: s, cast: false, recv: false });
  const fuel = mesh(new THREE.BoxGeometry(5.4, 0.32, 2.2), new THREE.MeshPhongMaterial({ color: 0xFF8A3A, transparent: true, opacity: 0.55, depthWrite: false }), { p: [0, 4.33, 0], to: s, cast: false });
  const sticks = [-1.3, 1.3].map(x => { const st = new THREE.Group(); s.add(st); st.position.set(x, 0, 0.3); mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 16), toon('#FFFFFF', { map: stickTex }), { to: st }); cyl(0.13, 0.13, 0.08, ORANGE, { p: [0, -1.42, 0], to: st }); return st; });
  [-1.3, 1.3].forEach(x => mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), flat(ORANGE), { r: [PI / 2, 0, 0], p: [x, 4.15, 0.3], to: s, cast: false }));
  s.userData = { sticks, wing, pull(k1, k2) { sticks[0].position.y = lerp(5.4, 3.4, k1); sticks[1].position.y = lerp(5.4, 3.45, k2); } };
  return s;
}
const sticks = makeSticks(DESK); sticks.position.set(-6, 0, 8);
// --- the flight computer (circular slide rule, schematic)
const scaleTex = (r0, lab) => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = lab ? '#E9ECEF' : '#C9D0D8'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = INK; g.fillStyle = INK; g.font = '800 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 90; i++) { const v = 1 + i * 0.1; const a = Math.log10(v) * PI * 2 - PI / 2; const big = i % 10 === 0; g.lineWidth = big ? 5 : 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * (w / 2 - 8), h / 2 + Math.sin(a) * (w / 2 - 8)); g.lineTo(w / 2 + Math.cos(a) * (w / 2 - (big ? 60 : 34)), h / 2 + Math.sin(a) * (w / 2 - (big ? 60 : 34))); g.stroke(); if (big) g.fillText(String(Math.round(v)), w / 2 + Math.cos(a) * (w / 2 - 96), h / 2 + Math.sin(a) * (w / 2 - 96)); } if (lab) { g.font = '900 44px Inter'; g.fillText('FLIGHT', w / 2, h / 2 - 30); g.fillText('COMPUTER', w / 2, h / 2 + 30); } });
function makeComputer(parent) {
  const c = new THREE.Group(); parent.add(c);
  cyl(1.75, 1.75, 0.08, toon('#FFFFFF', { map: scaleTex(1, false) }), { p: [0, 0.04, 0], to: c }, 64);
  const inner = new THREE.Group(); c.add(inner); cyl(1.25, 1.25, 0.08, toon('#FFFFFF', { map: scaleTex(0.7, true) }), { p: [0, 0.12, 0], to: inner }, 64);
  const cur = box(0.16, 0.02, 3.6, new THREE.MeshBasicMaterial({ color: 0xFF3B3B, transparent: true, opacity: 0.85 }), { p: [0, 0.2, 0], to: c, cast: false });
  c.userData = { inner, cur }; return c;
}
const computer = makeComputer(DESK); computer.position.set(10, 0.02, 6);
const SETS = { sheet: [sheet, sheetBlock], jet: [jet, deskStand], panel: [panel], column: [column], sticks: [sticks], computer: [computer] };
function only(...names) { for (const [k, arr] of Object.entries(SETS)) arr.forEach(o => o.visible = names.includes(k)); slip2.visible = false; }

// ===================================================================================== SKY: the model above a schematic map (Ontario to Manitoba)
const SKY = new THREE.Scene(); makeBench(SKY, { sheet: false, span: 14 });
const mapTex = canvasTex(1400, 1000, (g, w, h) => {
  g.fillStyle = '#2B3038'; g.fillRect(0, 0, w, h);
  for (let x = 0; x <= w; x += 50) { g.strokeStyle = 'rgba(220,235,255,0.07)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const X = (x) => (x + 7) / 14 * w, Z = (z) => (z + 5) / 10 * h;
  g.fillStyle = '#1E3A55'; g.beginPath(); g.moveTo(X(-2.9), Z(0.9)); g.bezierCurveTo(X(-3.3), Z(-0.5), X(-3.0), Z(-2.5), X(-3.6), Z(-5.2)); g.lineTo(X(-0.6), Z(-5.2)); g.bezierCurveTo(X(-1.0), Z(-3.2), X(-1.9), Z(-1.6), X(-1.9), Z(-0.2)); g.bezierCurveTo(X(-2.0), Z(0.6), X(-2.4), Z(1.2), X(-2.9), Z(0.9)); g.fill();
  const r = rnd(4); g.fillStyle = '#1E3A55'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(X(1.5 + r() * 5.4), Z(-4.8 + r() * 9.4), 6 + r() * 22, 4 + r() * 12, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(238,241,244,0.45)'; g.lineWidth = 4; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(X(1.5), 0); g.lineTo(X(1.5), h); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(238,241,244,0.4)'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.fillText('MANITOBA', X(-5), Z(4.4)); g.fillText('ONTARIO', X(4.6), Z(4.4));
  g.fillStyle = 'rgba(238,241,244,0.35)'; g.font = '700 24px Inter'; g.fillText('SCHEMATIC, NOT TO SCALE', X(4.6), Z(-4.5));
});
const PLACES = { winnipeg: V(-2.5, 0, 2.5), gimli: V(-3.05, 0, 0.35), redlake: V(4.1, 0, -0.9) };
mesh(new THREE.BoxGeometry(14, 0.16, 10), [toon('#2B3038'), toon('#2B3038'), toon('#FFFFFF', { map: mapTex }), toon('#2B3038'), toon('#2B3038'), toon('#2B3038')], { p: [0, 0.08, 0], to: SKY });
for (const k of Object.keys(PLACES)) cyl(0.12, 0.12, 0.06, k === 'gimli' ? ORANGE : '#EEF1F4', { p: [PLACES[k].x, 0.19, PLACES[k].z], to: SKY }, 16);
const skyStand = makeStand(SKY, 0, 0, 3); const skyJet = makeJet({ to: SKY, s: 0.45 });
const pathLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xFF6A13, dashSize: 0.25, gapSize: 0.18 })); SKY.add(pathLine);
function setPath(pts) { pathLine.geometry.dispose(); pathLine.geometry = new THREE.BufferGeometry().setFromPoints(pts); pathLine.computeLineDistances(); }

// ===================================================================================== STRIP: the runway at Gimli (7,200 ft), drag strip at the far end, tents and caravans beyond
const STRIP = new THREE.Scene(); makeBench(STRIP, { sheet: false, span: 16, pos: [-4, 15, 10] });
const RW = 20, RX0 = -10;     // runway length along x, threshold at x = -10
const runTex = canvasTex(2400, 200, (g, w, h) => {
  g.fillStyle = '#3B4048'; g.fillRect(0, 0, w, h); const r = rnd(12); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * w, r() * h, 3, 3); }
  g.fillStyle = '#EEF1F4'; for (let i = 0; i < 8; i++) g.fillRect(20, 18 + i * 22, 110, 12);
  for (let x = 220; x < w * 0.74; x += 120) g.fillRect(x, h / 2 - 4, 64, 8);
  const d0 = w * 0.76; g.fillStyle = '#2F343B'; g.fillRect(d0, 0, w - d0, h);
  g.fillStyle = '#EEF1F4'; g.fillRect(d0, h / 2 - 3, w - d0, 6); g.fillRect(d0, 14, w - d0, 6); g.fillRect(d0, h - 20, w - d0, 6);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#EEF1F4' : '#16191E'; g.fillRect(d0 + 20 + j * 22, 14 + i * 17.2, 22, 17.2); }
  g.save(); g.translate(w * 0.86, h / 2); g.fillStyle = 'rgba(255,106,19,0.85)'; g.font = '900 56px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DRAG STRIP', 0, -48); g.fillText('DRAG STRIP', 0, 52); g.restore();
});
mesh(new THREE.BoxGeometry(RW, 0.08, 1.7), [toon('#3B4048'), toon('#3B4048'), toon('#FFFFFF', { map: runTex }), toon('#3B4048'), toon('#3B4048'), toon('#3B4048')], { p: [RX0 + RW / 2, 0.04, 0], to: STRIP });
box(RW + 6, 0.02, 7, toon('#2E3A2C'), { p: [RX0 + RW / 2 + 1, 0.01, 0], to: STRIP });
const TENTS = [];
{ const r = rnd(21); const cols = ['#C96A2B', '#3E6FA8', '#5E8C4A', '#B8A07A', '#8A4A6A'];
  for (let i = 0; i < 9; i++) { const x = 11.0 + r() * 3.0, z = -2.6 + r() * 5.2; if (r() < 0.6) { const tnt = cone(0.34, 0.42, cols[i % 5], { p: [x, 0.21, z], r: [0, r() * 3, 0], to: STRIP }, 4); TENTS.push(tnt); } else { const cv = box(0.75, 0.38, 0.36, '#D8DCE0', { p: [x, 0.25, z], r: [0, r() * 3, 0], to: STRIP }); box(0.5, 0.1, 0.01, '#2A3038', { p: [0, 0.06, 0.185], to: cv, cast: false }); TENTS.push(cv); } } }
const stripJet = makeJet({ to: STRIP, gear: 1 });
const sparks = Array.from({ length: 6 }, (_, i) => glow(0xFFA040, 0.5, { to: STRIP, a: 0 }));

// ===================================================================================== LAB: the balance and the fleet shelf
const LAB = new THREE.Scene(); makeBench(LAB, { span: 22 });
const lblTex = (txt, bg = GRAPH, col = '#FFFFFF') => label(txt, { w: 512, h: 256, size: 120, bg, color: col, rule: ORANGE });
function makeBalance(parent) {
  const b = new THREE.Group(); parent.add(b);
  box(4.6, 0.3, 1.6, GRAPH2, { p: [0, 0.15, 0], to: b }); cyl(0.12, 0.16, 3.4, '#8E99A6', { p: [0, 1.85, 0], to: b }, 12); cone(0.3, 0.4, ORANGE, { p: [0, 3.65, 0], to: b }, 3);
  const beam = new THREE.Group(); b.add(beam); beam.position.set(0, 3.75, 0); box(4.6, 0.14, 0.24, '#C9D0D8', { to: beam }); cone(0.1, 0.9, ORANGE, { p: [0, 0.5, 0], to: beam }, 8);
  const pans = [-1, 1].map(s => { const p = new THREE.Group(); b.add(p); cyl(0.025, 0.025, 1.5, '#8E99A6', { p: [0, 0.75, 0], to: p }, 6); cyl(0.85, 0.75, 0.1, '#8E99A6', { p: [0, 0, 0], to: p }, 32); return p; });
  const cube = new THREE.Group(); pans[0].add(cube); cube.position.set(0, 0.5, 0);
  mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshPhongMaterial({ color: 0xFF8A3A, transparent: true, opacity: 0.8, shininess: 80 }), { to: cube });
  plane(0.8, 0.4, lblTex('1 L FUEL', PAPER, INK), { p: [0, 0, 0.46], to: cube });
  const lb = new THREE.Group(), kg = new THREE.Group(); [lb, kg].forEach((w, i) => { pans[1].add(w); w.position.set(0, 0.36, 0); box(1.0, 0.62, 0.7, '#3A414B', { to: w }); plane(0.94, 0.47, lblTex(i ? '0.8 kg' : '1.77 lb', i ? '#1E9E57' : RED, '#FFFFFF'), { p: [0, 0, 0.36], to: w }); });
  b.userData = { beam, pans, lb, kg, cube, set(tilt, which, drop = 0) {
    beam.rotation.z = tilt; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(Math.cos(tilt) * 2.15 * s, 3.75 + Math.sin(tilt) * 2.15 * s - 1.55, 0); });
    lb.visible = which === 'lb'; kg.visible = which === 'kg'; [lb, kg].forEach(w => w.position.y = 0.36 + drop * 2.4);
  } };
  return b;
}
const balance = makeBalance(LAB); balance.position.set(0, 0, 0);
const FLEET = [['747', '747'], ['dc8', 'DC-8'], ['l1011', 'L-1011'], ['727', '727'], ['dc9', 'DC-9'], ['767', '767']];
function makeShelf(parent) {
  const s = new THREE.Group(); parent.add(s);
  box(7.6, 4.6, 0.25, GRAPH2, { p: [0, 2.6, -1.0], to: s });
  for (const y of [0.9, 3.0]) box(7.6, 0.18, 1.8, '#7A5A3A', { p: [0, y, 0], to: s });
  for (const x of [-3.7, 3.7]) box(0.2, 4.6, 1.8, '#5A4632', { p: [x, 2.6, 0], to: s });
  const jets = FLEET.map(([type], i) => { const x = -2.35 + (i % 3) * 2.35, y = i < 3 ? 3.09 : 0.99; cyl(0.25, 0.3, 0.06, GRAPH, { p: [x, y + 0.03, 0.1], to: s }, 16); cyl(0.02, 0.02, 0.45, '#8E99A6', { p: [x, y + 0.25, 0.1], to: s }, 6);
    const j = makeJet({ type, s: 0.3, len: type === 'dc8' || type === '747' ? 4.9 : type === 'dc9' ? 3.6 : 4.4, to: s }); j.position.set(x, y + 0.62, 0.1); j.rotation.y = 0.45; return j; });
  s.userData = { jets }; return s;
}
const shelf = makeShelf(LAB); shelf.position.set(16, 0, -2);

// ===================================================================================== 2D overlays
function headline(t) {                       // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 225 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-480 + 10, -135 + 12, 960, 270); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -135, 960, 270);
  ctx.fillStyle = ORANGE; ctx.fillRect(-480, -135, 960, 8); ctx.fillRect(-480, 127, 960, 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 36px Inter'; ctx.fillText('AIR CANADA 143, 1983', 0, -84);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 80px Inter'; ctx.fillText('BOTH ENGINES OUT.', 0, -10); ctx.fillStyle = ORANGE; ctx.font = '900 74px Inter'; ctx.fillText('THE MATH CHECKED OUT.', 0, 72); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(40, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 3', 320, 34); ctx.restore();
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
// height ruler (feet), drawn at the left edge
function ruler(t, val, a = 1, num = true, x = 110, top = 300, bot = 1080, max = 45000) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const yv = (v) => bot - v / max * (bot - top);
  ctx.fillStyle = 'rgba(16,18,22,0.88)'; ctx.fillRect(x - 70, top - 50, 140, bot - top + 90); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.strokeRect(x - 70, top - 50, 140, bot - top + 90);
  ctx.strokeStyle = '#C9D0D8'; ctx.fillStyle = '#C9D0D8'; ctx.font = '800 24px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let v = 0; v <= max; v += 5000) { const y = yv(v), big = v % 10000 === 0; ctx.lineWidth = big ? 4 : 2; ctx.beginPath(); ctx.moveTo(x + 64, y); ctx.lineTo(x + (big ? 24 : 42), y); ctx.stroke(); if (big) ctx.fillText(String(v / 1000) + 'k', x - 58, y); }
  ctx.fillStyle = ORANGE; ctx.font = '900 26px Inter'; ctx.fillText('FEET', x - 52, top - 22);
  const y = yv(val); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(x + 66, y); ctx.lineTo(x + 100, y - 22); ctx.lineTo(x + 100, y + 22); ctx.closePath(); ctx.fill();
  ctx.restore(); if (num) tag(Math.round(val / 1000) + ',000 FT', x + 230, y, { size: 44, ...HOT, fit: false });
}
function warnTile(x, y, text, a, blink = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const on = blink ? (Math.floor(blink * 4) % 2 === 0) : true; ctx.fillStyle = on ? AMBER : '#5A4A10'; ctx.font = '900 34px Inter'; const w = ctx.measureText(text).width + 60; ctx.fillRect(-w / 2, -40, w, 80); ctx.fillStyle = '#0B0E13'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore(); }
function dripTable(t, x, y, k) {
  if (k <= 0) return; card(x, y, 760, 420, clamp(k * 3), 'DRIP TABLE  (THE BLUE BOOK)', BLUE);
  ctx.font = `700 54px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF';
  const rows = [['64 cm', '3,924 L'], ['62 cm', '3,758 L']]; rows.forEach(([a, b], i) => { if (k > 0.12 + i * 0.2) { ctx.fillText(a, -320, -80 + i * 84); ctx.fillStyle = BLUE; ctx.fillText('->', -90, -80 + i * 84); ctx.fillStyle = '#FFFFFF'; ctx.fillText(b, 40, -80 + i * 84); } });
  if (k > 0.55) { ctx.fillStyle = BLUE; ctx.fillRect(-330, 50, 660, 4); ctx.fillStyle = ORANGE; ctx.font = `700 66px ${MONO}`; ctx.fillText('TOTAL  7,682 L', -300, 130); }
  ctx.restore();
}
function ruleCard(t, x, y, a, gk) {
  if (a <= 0) return; card(x, y, 900, 460, a, 'MINIMUM EQUIPMENT LIST');
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.fillText('MEL: 2 OF 3 FUEL GAUGES', 0, -92); ctx.fillText('MUST WORK', 0, -34);
  for (let i = 0; i < 3; i++) { const cx = -180 + i * 180; ctx.fillStyle = '#0A0C0F'; ctx.fillRect(cx - 70, 20, 140, 90); ctx.strokeStyle = '#59616C'; ctx.lineWidth = 4; ctx.strokeRect(cx - 70, 20, 140, 90); if (gk > 0.2 + i * 0.15) tick(cx, 65, 0.9, false); }
  ctx.fillStyle = RED2; ctx.font = '900 58px Inter'; if (gk > 0.6) ctx.fillText('WORKING: 0', 0, 178); ctx.restore();
}
function ottawaCard(t, x, y, a, ck) {
  if (a <= 0) return; card(x, y, 860, 330, a, 'OTTAWA: THE SAME MATH', GREEN);
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 64px ${MONO}`; ctx.textAlign = 'center'; ctx.fillText('11,430 L x 1.78', -40, -6); ctx.font = '800 40px Inter'; ctx.fillStyle = '#C9D0D8'; ctx.fillText('THE FIGURES THEY EXPECTED', -40, 84);
  if (ck > 0) tick(350, -10, eback(clamp(ck)), true); ctx.restore();
}
function fuelBars(t, x, y, k, a = 1) {      // believed vs on board, schematic
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const hgt = 520, bw = 220;
  ctx.fillStyle = 'rgba(16,18,22,0.9)'; ctx.fillRect(-380, -hgt / 2 - 110, 760, hgt + 230); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.strokeRect(-380, -hgt / 2 - 110, 760, hgt + 230);
  const base = hgt / 2; ctx.strokeStyle = RED2; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(-340, base - hgt * 0.9); ctx.lineTo(340, base - hgt * 0.9); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = RED2; ctx.font = '900 28px Inter'; ctx.textAlign = 'left'; ctx.fillText('NEEDED 22,300 kg', -340, base - hgt * 0.9 - 22);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.strokeRect(-260, base - hgt * 0.9 * clamp(k * 2), bw, hgt * 0.9 * clamp(k * 2)); ctx.setLineDash([]);
  const on = hgt * 0.9 * 0.46 * clamp(k * 2 - 0.6); ctx.fillStyle = ORANGE; ctx.fillRect(40, base - on, bw, on);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('BELIEVED', -150, base + 50); ctx.fillText('ON BOARD', 150, base + 50);
  ctx.restore();
}
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 560, { size: 124, rot: -0.07, sub: '1.77 lb/L IS NOT 0.8 kg/L', subK: 0.42 });
  const b = eback(seg(t, t0 + 1.4, t0 + 1.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 220 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 1.6, t0 + 1.85)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 1.6 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('3', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 1.4, t0 + 1.75)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(W / 2, 1460 + (1 - n) * 120);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-480 + 12, -190 + 14, 960, 380); ctx.fillStyle = PAPER; ctx.fillRect(-480, -190, 960, 380); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -190, 960, 76); ctx.fillStyle = ORANGE; ctx.fillRect(-480, -114, 960, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT TOMORROW', 0, -151);
    ctx.fillStyle = INK; ctx.font = '900 62px Inter'; ctx.fillText('A ROCKET LOST', 0, -46); ctx.fillText('TO ONE NUMBER', 0, 26); ctx.font = '800 42px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('1996', 0, 100);
    ctx.fillStyle = RED; ctx.fillRect(-150, 128, 300, 50); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.fillText('SUBSCRIBE', 0, 154); ctx.restore();
  }
}

// ===================================================================================== SHOTS
function deskReset(...sets) { only(...(sets.length ? sets : ['sheet', 'jet'])); drawSheet({}); slipOnSheet(1.75, -1.3, 0.55); jet.userData.gear(0); jet.userData.fuel(0); jet.userData.dark(false); jet.scale.setScalar(1); jet.position.copy(JP); jet.rotation.set(0, 0, 0); deskStand.visible = SETS.jet[1].visible; column.userData.set(0, 0, 0); sticks.userData.pull(0, 0); slipGlow.material.opacity = 0; }
function slipOnSheet(x, z, s = 0.6, lift = 0) { slip.position.set(x, 0.13 + lift, z); slip.rotation.set(0, -0.08, 0); slip.scale.setScalar(s); }   // sheet-local, lying on the paper
function sheetShot(k, c0, c1, d0, d1, f = 46) { const a = SC(c0), b = SC(c1); shot(k, SC(c0, d0), SC(c1, d1), a, b); fov(f); }
function s01(t) {        // L1: frame 0, the jet falling with both engines dark; the hand sheet smaller in front (1.77 ringed, green check)
  deskReset(); const k = ease(seg(t, 0, L0(2)));
  drawSheet({ main: 1, eq: 1, check: 1, ring: 1 });
  deskStand.visible = false; jet.userData.dark(true); jet.scale.setScalar(1.3);
  jet.position.set(0.4, 4.5 - k * 0.5, -4.4); jet.rotation.set(0.0, 0.35, -0.3 - k * 0.04);
  shot(k, V(0, 3.0, 18.0), V(0, 3.0, 17.0), V(0, 2.5, -1.5), V(0, 2.45, -1.5)); fov(44);
  paint(DESK, cam); grid2d(0.6);
  jet.updateMatrixWorld(); const L = jet.userData.len; const a = project(jet.localToWorld(V(L / 2 + 0.8, -0.1, 0)), cam), b = project(jet.localToWorld(V(L / 2 + 2.4, -0.6, 0)), cam), c = project(jet.localToWorld(V(L / 2 + 3.6, -1.6, 0)), cam);
  ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ORANGE; ctx.beginPath(); const an = Math.atan2(c[1] - b[1], c[0] - b[0]); ctx.translate(c[0], c[1]); ctx.rotate(an); ctx.moveTo(20, 0); ctx.lineTo(-18, -18); ctx.lineTo(-18, 18); ctx.closePath(); ctx.fill(); ctx.restore();
}
function s02(t) {        // L2: July 1983, AC 143, a Boeing 767, blank fuel gauges
  const t0 = L0(2), t1 = L0(3), tb = T(2, 'blank') - 0.1;
  if (t < tb) { deskReset('sheet', 'jet'); jet.rotation.set(0, -0.3, 0); const k = ease(seg(t, t0, tb)); shot(k, V(8.6, 7.0, 7.6), V(7.9, 6.6, 6.8), V(0.6, 3.7, -3.3), V(0.6, 3.7, -3.3)); fov(46); paint(DESK, cam); grid2d(0.7);
    tag('JULY 23, 1983', W / 2, 300, { size: 52, scale: pop(t, t0 + 0.05), ...DARK });
    tag('MONTREAL > OTTAWA > EDMONTON', W / 2, 1450, { size: 40, scale: pop(t, T(2, 'air') - 0.05), ...HOT });
    tag3(t, V(0.2, 5.0, -3.3), 'AC 143  /  C-GAUN', T(2, '143') - 0.05, { size: 40 }); tag3(t, V(0.2, 3.1, -3.3), 'BOEING 767', t0 + 0.35, { size: 40, ...DARK, dy: 40 });
  } else { deskReset('panel'); const k = ease(seg(t, tb, t1 + 0.3)); const P = panel.position, n = V(Math.sin(0.25), 0, Math.cos(0.25));
    shot(k, P.clone().add(n.clone().multiplyScalar(12.5)).add(V(0, 0.6, 0)), P.clone().add(n.clone().multiplyScalar(11.5)).add(V(0, 0.5, 0)), V(P.x, 1.45, P.z), V(P.x, 1.45, P.z)); fov(40); paint(DESK, cam); grid2d(0.6);
    tag('BLANK', W / 2, 1450, { size: 64, scale: pop(t, T(2, 'blank') - 0.05), ...ALARM }); tag('FAULTY FUEL GAUGE PROCESSOR', W / 2, 1550, { size: 32, scale: pop(t, T(2, 'gauges') + 0.05), ...DARK });
  }
}
function s03(t) {        // L3: it needs 22,300 kg to reach Edmonton; the column shows nothing
  deskReset('column'); const t0 = L0(3), t1 = L0(4), k = ease(seg(t, t0, t1)); const C = column.position;
  column.userData.set(0, 0, 1); shot(k, V(C.x + 2.0, 2.8, C.z + 14.0), V(C.x + 1.6, 2.6, C.z + 12.8), V(C.x - 0.3, 1.2, C.z), V(C.x - 0.3, 1.2, C.z)); fov(42);
  paint(DESK, cam); grid2d(0.7);
  tag3(t, V(C.x + 0.6, column.userData.k2y(22300), C.z), 'NEEDED: 22,300 kg', T(3, '22300') - 0.05, { size: 42, ...ALARM, dx: 190 });
  tag3(t, V(C.x, 2.2, C.z + 0.5), '?', T(3, 'it') - 0.05, { size: 90, ...DARK });
  tag('TO EDMONTON  (FLIGHT PLAN MINIMUM)', W / 2, 1450, { size: 36, scale: pop(t, T(3, 'edmonton') - 0.1), ...DARK });
}
function s04(t) {        // L4: measuring sticks read centimetres; a table gives litres
  deskReset('sticks'); const t0 = L0(4), t1 = L0(5), k = ease(seg(t, t0, t1)); const S = sticks.position;
  const p1 = ease(seg(t, T(4, 'sticks') - 0.1, T(4, 'read') - 0.1)), p2 = ease(seg(t, T(4, 'sticks') + 0.2, T(4, 'read') + 0.2)); sticks.userData.pull(p1, p2);
  shot(k, V(S.x + 0.9, 7.6, S.z + 13.5), V(S.x + 0.6, 7.2, S.z + 12.6), V(S.x, 3.3, S.z), V(S.x, 3.3, S.z)); fov(42);
  paint(DESK, cam, 1, t > T(4, 'table') - 0.2 ? 'brightness(0.45)' : 'none'); grid2d(0.7);
  tag3(t, V(S.x, 5.2, S.z), 'WING TANK (EXPLODED)', T(4, 'measuring') - 0.05, { size: 34, ...DARK, dy: -50 });
  tag3(t, V(S.x - 1.3, 4.15, S.z + 0.3), '64 cm', T(4, 'centimetres') - 0.25, { size: 46, ...HOT, dx: -150 });
  tag3(t, V(S.x + 1.3, 4.15, S.z + 0.3), '62 cm', T(4, 'centimetres') - 0.05, { size: 46, ...HOT, dx: 150 });
  dripTable(t, W / 2, 700, seg(t, T(4, 'table') - 0.35, T(4, 'litres') + 0.05));
}
function s05(t) {        // L5: pilots and technicians multiply by the fueller's number, 1.77
  deskReset('sheet'); const t0 = L0(5), t1 = L0(6), k = ease(seg(t, t0, t1));
  const sl = eout(seg(t, T(5, 'fuellers') - 0.3, T(5, 'number') + 0.1)); slipOnSheet(lerp(4.6, 1.75, sl), lerp(-2.0, -1.3, sl), 0.55, (1 - sl) * 0.6);
  drawSheet({ top: 1, main: seg(t, T(5, 'multiply') - 0.2, T(5, '177') + 0.2), ring: seg(t, T(5, '177'), T(5, '177') + 0.4), eq: seg(t, T(5, '177') + 0.25, T(5, '177') + 0.6) });
  sheetShot(k, 0.35, 0.25, 9.8, 9.2);
  paint(DESK, cam); grid2d(0.5);
  tag('PILOTS + TECHNICIANS, TOGETHER', W / 2, 1450, { size: 40, scale: pop(t, T(5, 'pilots') - 0.05), ...DARK });
}
function s06(t) {        // L6: everyone reads it as kilograms; they add 5,000 litres
  deskReset('sheet'); const t0 = L0(6), t1 = L0(7), k = ease(seg(t, t0, t1));
  drawSheet({ top: 1, main: 1, ring: 0, eq: 1, kg: seg(t, T(6, 'kilograms') - 0.2, T(6, 'kilograms') + 0.3), low: seg(t, T(6, 'they') - 0.4, T(6, 'add') + 0.4), add: seg(t, T(6, '5000') - 0.2, T(6, '5000') + 0.4) });
  sheetShot(ease(seg(t, T(6, 'kilograms'), T(6, 'they'))), 0.2, 1.45, 9.4, 9.2);
  paint(DESK, cam); grid2d(0.5);
  tag('EVERYONE: KILOGRAMS', W / 2, 1450, { size: 44, scale: pop(t, T(6, 'everyone') - 0.05), ...DARK });
}
function s07(t) {        // L7: the captain checks it: mathematically accurate
  deskReset('computer'); const t0 = L0(7), t1 = L0(8), k = ease(seg(t, t0, t1)); const C = computer.position;
  computer.userData.inner.rotation.y = -ease(seg(t, t0, T(7, 'mathematically'))) * 2.4; computer.userData.cur.rotation.y = ease(seg(t, t0 + 0.2, TA(7, ['it', 'rechecks']))) * 0.9;
  shot(k, V(C.x - 0.4, 7.4, C.z + 3.6), V(C.x - 0.2, 6.8, C.z + 3.2), V(C.x, 0, C.z - 0.6), V(C.x, 0, C.z - 0.6)); fov(42);
  paint(DESK, cam); grid2d(0.6);
  const s = pop(t, T(7, 'accurate') - 0.1); if (s > 0) { tick(W / 2, 560, s * 2.2, true); tag('"MATHEMATICALLY ACCURATE"', W / 2, 1450, { size: 44, scale: s, bg: GREEN, color: '#0B0E13', rule: '#0B0E13' }); }
}
function s08(t) {        // L8: should have been grounded; Ottawa's recheck raises no alarm
  deskReset('panel'); const t0 = L0(8), t1 = L0(9), k = ease(seg(t, t0, t1)); const P = panel.position; const to = T(8, 'ottawa') - 0.2;
  shot(k, V(P.x - 0.6, 3.0, P.z + 7.5), V(P.x - 0.3, 2.6, P.z + 6.6), V(P.x, 1.8, P.z), V(P.x, 1.8, P.z)); fov(44);
  paint(DESK, cam, 1, 'brightness(0.42)'); grid2d(0.6);
  const ra = eout(seg(t, t0 - 0.05, t0 + 0.25)) * (1 - seg(t, to, to + 0.2)); ruleCard(t, W / 2, 640, ra, seg(t, T(8, 'blank'), T(8, 'gauges') + 0.4));
  if (t < to + 0.1) stamp(t, T(8, 'grounded') - 0.1, 'SHOULD HAVE BEEN GROUNDED', W / 2, 1460, { size: 54, rot: -0.06 });
  ottawaCard(t, W / 2, 620, eout(seg(t, to, to + 0.3)), seg(t, T(8, 'repeats'), T(8, 'math') + 0.2));
  if (t > to) stamp(t, T(8, 'no') - 0.05, 'NO ALARM', W / 2, 1460, { size: 80, color: GREEN, rot: 0.05 });
}
function skyPose(t, pos, yaw, bank = 0, pitch = 0) { skyJet.position.copy(pos); skyJet.rotation.set(bank, yaw, pitch); skyStand.position.set(pos.x, 0, pos.z); const h = pos.y - 0.4; skyStand.children[1].scale.y = h / 3; skyStand.children[1].position.y = h / 2 + 0.16; }
function s09(t) {        // L9: at 41,000 ft the fuel warnings light up, then both engines stop
  const t0 = L0(9), t1 = L0(10), k = ease(seg(t, t0, t1)); const st = TA(9, ['stopped', 'engines']) - 0.2, e1 = T(9, 'both') - 0.1, d0 = T(9, 'by') - 0.1, d1 = T(9, '35000') + 0.1;
  const R = PLACES.redlake; const p = V(lerp(R.x + 1.0, R.x - 0.5, k), 2.4, lerp(R.z - 0.2, R.z + 0.1, k)); skyPose(t, p, PI + 0.15, 0.04, 0);
  skyJet.userData.fans.forEach((f, i) => { const on = i % 2 === 0 ? t < e1 : t < st; if (on) f.rotation.x = t * 18 + i; });
  setPath([V(7, 2.4, R.z - 0.4), p]);
  shot(k, V(R.x + 1.0, 7.4, R.z + 10.6), V(R.x + 0.4, 7.0, R.z + 9.8), V(R.x - 0.3, 1.3, R.z), V(R.x - 0.8, 1.3, R.z)); fov(42);
  paint(SKY, cam); grid2d(0.5);
  const dk = ease(seg(t, d0, d1)), alt = lerp(41000, 35000, dk); ruler(t, alt, eout(seg(t, t0 - 0.05, t0 + 0.25)), dk <= 0 || dk >= 1);   // only 41,000 and 35,000 (report) get a number
  tag('OVER RED LAKE, ONTARIO', W / 2 + 80, 1450, { size: 38, scale: pop(t, t0 + 0.1), ...DARK });
  const w2 = TA(9, ['appear', 'at', '41000']); warnTile(W / 2 + 230, 480, 'LOW FUEL PRESSURE  L', clamp((t - T(9, 'warnings') + 0.15) * 6), t - T(9, 'warnings')); warnTile(W / 2 + 230, 575, 'LOW FUEL PRESSURE  R', clamp((t - w2 + 0.05) * 6), t - w2);
  if (t > e1) tag('LEFT ENGINE OUT', W / 2 + 80, 1545, { size: 40, scale: pop(t, e1), ...ALARM }); const st2 = TA(9, ['engines', 'stopped']) - 0.1; if (t > st2) tag('RIGHT ENGINE OUT', W / 2 + 80, 1640, { size: 40, scale: pop(t, st2), ...ALARM });
}
function s10(t) {        // L10: the captain, a glider pilot, glides to Gimli's disused air base
  const t0 = L0(10), t1 = L0(11), k = ease(seg(t, t0, t1)); const G = PLACES.gimli, Wn = PLACES.winnipeg;
  const a = V(0.9, 2.2, 0.4), b = V(G.x + 0.7, 0.7, G.z + 0.05); const q = ease(seg(t, t0 - 0.12, t1 + 0.4)), p = vlerp(a, b, q);
  skyPose(t, p, PI - 0.25 + 0.1 * q, -0.25 * ease(seg(t, TA(10, ['gimlis', 'gimli']) - 0.3, t1)), 0.04);
  setPath([a, p, V(G.x, 0.25, G.z)]);
  shot(k, V(-0.2, 9.6, 12.2), V(-1.2, 8.0, 10.2), V(-0.6, 0.9, 0.6), V(G.x + 0.6, 0.7, G.z + 0.4)); fov(42);
  paint(SKY, cam); grid2d(0.5); ruler(t, lerp(35000, 3000, q), 1, false);   // descent shown without invented altitudes
  const [wx, wy] = project(Wn.clone().setY(0.2), cam); const sw = pop(t, t0 + 0.2); if (sw > 0) { tag('WINNIPEG: TOO FAR', clamp(wx + 60, 330, 860), wy + 70, { size: 34, scale: sw, ...DARK }); ctx.save(); ctx.strokeStyle = RED2; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx - 34, wy - 34); ctx.lineTo(wx + 34, wy + 34); ctx.moveTo(wx + 34, wy - 34); ctx.lineTo(wx - 34, wy + 34); ctx.stroke(); ctx.restore(); }
  tag3(t, G.clone().setY(0.2), 'GIMLI', TA(10, ['gimlis', 'gimli']) - 0.1, { size: 46, ...HOT, dx: -40, dy: 70 });
  tag('GIMLI: DISUSED MILITARY AIR BASE', W / 2 + 40, 1580, { size: 36, scale: pop(t, TA(10, ['glides', 'disused']) - 0.05), ...HOT });
  tag('NO ENGINES. ONE CHANCE.', W / 2 + 80, 330, { size: 42, scale: pop(t, T(10, 'glider') - 0.05), ...ALARM });
}
const RWY = 0.08, LEVEL_Y = RWY + 0.96, FOLD_P = -0.22, FOLD_Y = RWY + 0.915;
function s11(t) {        // L11: the nose gear collapses; it stops short of the campers; no one dies
  const t0 = L0(11), t1 = L0(12); const td = t0 + 0.2, tc = TA(11, ['folds', 'gear']) - 0.25, ts = TA(11, ['stops', 'short']) + 0.25;
  const xTouch = RX0 + 2.0, xStop = 7.4; let x, y, pitch;
  if (t < td) { const q = seg(t, t0 - 0.12, td); x = lerp(RX0 - 3.5, xTouch, q); y = lerp(LEVEL_Y + 1.2, LEVEL_Y, ease(q)); pitch = 0.07 * (1 - q * 0.4); stripJet.userData.fold(0); }
  else { const q = seg(t, td, ts); x = lerp(xTouch, xStop, 1 - Math.pow(1 - q, 2)); const f = ease(seg(t, tc, tc + 0.35)); stripJet.userData.fold(f); y = lerp(LEVEL_Y, FOLD_Y, f); pitch = lerp(0.04 * (1 - seg(t, td, td + 0.4)), FOLD_P, f); }
  stripJet.userData.gear(1); stripJet.position.set(x, y, 0); stripJet.rotation.set(0, 0, pitch);
  const fold = ease(seg(t, tc, tc + 0.35)), moving = t < ts;
  sparks.forEach((s, i) => { s.material.opacity = fold > 0.6 && moving ? 0.5 + 0.5 * Math.sin(t * 50 + i * 2) : 0; s.position.set(x + 1.9 - i * 0.28, RWY + 0.08 + (i % 3) * 0.05, i % 2 ? 0.15 : -0.15); });
  const k = ease(seg(t, t0, t1)); shot(k, V(x - 1.0, 9.5, 14.5), V(xStop + 0.2, 10.0, 15.0), V(x - 0.6, -2.4, 0), V(xStop + 1.2, -2.4, 0)); fov(40);
  paint(STRIP, cam); grid2d(0.5);
  tag3(t, V(RX0 + 3, 0.1, 0.9), '7,200 FT RUNWAY', t0 - 0.1, { size: 34, ...DARK, dy: 50 });
  tag3(t, V(12.4, 0.5, -1.5), 'TENTS AND CARAVANS', T(11, 'campers') - 0.15, { size: 34, ...DARK, dy: -70 });
  if (t > tc) tag3(t, V(x + 1.9, 0.6, 0.4), 'NOSE GEAR FOLDS', tc, { size: 36, ...ALARM, dy: -110 });
  tag('THE SCRAPING NOSE HELPS SLOW IT', W / 2, 1450, { size: 36, scale: pop(t, TA(11, ['scraping', 'nose', 'stops']) - 0.05) * (1 - seg(t, T(11, 'no') - 0.25, T(11, 'no') - 0.05)), ...HOT });
  const d = pop(t, T(11, 'no') - 0.05); if (d > 0) { tag('NO DEATHS', W / 2, 1450, { size: 52, scale: d, bg: GREEN, color: '#0B0E13', rule: '#0B0E13' }); tag('NO SIGNIFICANT INJURIES  (BOARD OF INQUIRY)', W / 2, 1540, { size: 30, scale: d, ...DARK }); }
}
function labShot(k, p0, p1, l0, l1, f = 42) { shot(k, p0, p1, l0, l1); fov(f); }
const BAL0 = V(0.5, 3.8, 14.2), BAL1 = V(0.3, 3.6, 13.4), BALL = V(0, 0.75, 0);
function s12(t) {        // L12: the fault: 1.77 turns litres into pounds
  const t0 = L0(12), t1 = L0(13), k = ease(seg(t, t0, t1)); const tp = T(12, '177') - 0.1;
  const drop = 1 - eout(seg(t, tp, tp + 0.45)); const tilt = t < tp + 0.35 ? 0.22 : lerp(0.22, 0, eback(seg(t, tp + 0.35, tp + 0.75)));
  balance.userData.set(tilt, 'lb', drop);
  labShot(k, BAL0, BAL1, BALL, BALL, 42);
  paint(LAB, cam); grid2d(0.6);
  tag('VOLUME (L) x 1.77 = WEIGHT (lb)', W / 2, 215, { size: 50, scale: pop(t, tp + 0.3), ...HOT });
  stamp(t, T(12, 'pounds') - 0.05, 'ERROR FOUND', W / 2, 1460, { size: 84 });
}
function s13(t) {        // L13: right for the rest of the fleet; this new jet counted kilograms
  const t0 = L0(13), t1 = L0(14), k = ease(seg(t, t0, t1)); const tk = T(13, 'kilograms') - 0.15; const S = shelf.position;
  shelf.userData.jets.forEach((j, i) => j.rotation.y = 0.45 + (i === 5 ? ease(seg(t, TA(13, ['new', 'jet']) - 0.2, tk)) * 0.5 : 0));
  labShot(k, V(S.x - 0.1, 3.2, S.z + 16.0), V(S.x + 0.7, 2.8, S.z + 15.0), V(S.x + 0.65, 1.3, S.z), V(S.x + 0.75, 1.2, S.z), 40);
  paint(LAB, cam); grid2d(0.6);
  shelf.userData.jets.forEach((j, i) => { const v = j.position.clone().add(S); if (i < 5) { tag3(t, v.clone().add(V(0, 0.75, 0)), FLEET[i][1], T(13, 'rest') - 0.1 + i * 0.08, { size: 30, ...DARK }); tag3(t, v.clone().add(V(0, -0.6, 0.6)), 'lb', T(13, 'fleet') - 0.15 + i * 0.06, { size: 34, bg: GREEN, color: '#0B0E13', rule: '#0B0E13' }); } else { tag3(t, v.clone().add(V(0, 0.75, 0)), '767', TA(13, ['new', 'jet']) - 0.1, { size: 34, ...DARK }); tag3(t, v.clone().add(V(0, -0.6, 0.6)), 'kg', tk, { size: 44, ...ALARM }); } });
  if (t > T(13, 'fleet')) tag('1.77: RIGHT FOR POUNDS', W / 2, 1450, { size: 40, scale: pop(t, T(13, 'fleet')), bg: GREEN, color: '#0B0E13', rule: '#0B0E13' });
  if (t > tk) { const [x, y] = project(shelf.userData.jets[5].position.clone().add(S), cam); const s = pop(t, tk); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = RED2; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.stroke(); ctx.restore(); tag('1.77: WRONG FOR THIS ONE', W / 2, 1550, { size: 40, scale: s, ...ALARM }); }
}
function s14(t) {        // L14: kilograms needed about 0.8; they flew with half the fuel they believed
  const t0 = L0(14), t1 = L0(15), k = ease(seg(t, t0, t1)); const tk = T(14, '08') - 0.25, tf = T(14, 'they') - 0.15;
  if (t < tf) { const drop = 1 - eout(seg(t, tk, tk + 0.4)); balance.userData.set(t < tk + 0.3 ? 0.22 : lerp(0.22, 0, eback(seg(t, tk + 0.3, tk + 0.7))), 'kg', drop);
    labShot(seg(t, t0, tf), BAL1, BAL0, BALL, BALL, 42); paint(LAB, cam); grid2d(0.6);
    tag('VOLUME (L) x 0.8 = WEIGHT (kg)', W / 2, 215, { size: 50, scale: pop(t, tk + 0.25), bg: GREEN, color: '#0B0E13', rule: '#0B0E13' });
    tag('13,597 lb = 6,180 kg', W / 2, 1450, { size: 44, scale: pop(t, tk + 0.3), ...DARK }); tag('ON BOARD BEFORE FUELLING', W / 2, 1545, { size: 32, scale: pop(t, tk + 0.35), ...DARK });
  } else { balance.userData.set(0, 'kg', 0); labShot(1, BAL0, BAL0, BALL, BALL, 42); paint(LAB, cam, 1, 'brightness(0.4)'); grid2d(0.6);
    fuelBars(t, W / 2, 690, seg(t, tf, T(14, 'believed') + 0.2), eout(seg(t, tf, tf + 0.25)));
    tag('BEFORE FUELLING: 13,597 lb = 6,180 kg', W / 2, 215, { size: 34, ...DARK });
    tag('HALF WHAT THEY BELIEVED', W / 2, 1450, { size: 44, scale: pop(t, T(14, 'half') - 0.05), ...ALARM });
    tag('ADDED 5,000 L.  NEEDED ABOUT 20,000 L.', W / 2, 1545, { size: 30, scale: pop(t, T(14, 'believed') - 0.05), ...DARK });
  }
}
function s15(t) {        // L15: everyone checked the math (two ticks); nobody checked the number (1.77 ringed, no tick)
  deskReset('sheet'); const t0 = L0(15), k = ease(seg(t, t0, END + 0.4));
  const c1 = T(15, 'checked') - 0.1, c2 = T(15, 'math') - 0.05, rn = TA(15, ['number', 'nobody']) - 0.25;
  drawSheet({ top: 1, main: 1, eq: 1, kg: 1, check: seg(t, c1, c1 + 0.3), check2: seg(t, c2, c2 + 0.3), ring: seg(t, rn, rn + 0.4), cxy: [[250, 830], [370, 830]] });
  sheetShot(k, 0.62, 0.55, 8.6, 8.0);
  paint(DESK, cam); grid2d(0.5);
}
function s16(t) { s15(t); ctx.fillStyle = 'rgba(8,10,13,0.55)'; ctx.fillRect(0, 0, W, H); }

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [L0(2), s02], [L0(3), s03], [L0(4), s04], [L0(5), s05], [L0(6), s06], [L0(7), s07], [L0(8), s08], [L0(9), s09], [L0(10), s10], [L0(11), s11], [L0(12) + 0.32, s12], [L0(13), s13], [L0(14), s14], [L0(15), s15], [END, s16]].map(([a, f], i) => [i ? a - 0.12 : 0, f]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < L0(2)) headline(t); masthead(t); endCard(t); } });
  window.missing = [...MISSING];
}
window.frame = frame; window.DUR = DUR; window.ready = true;
