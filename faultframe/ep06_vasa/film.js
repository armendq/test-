// FAULT FRAME, episode 6: the Vasa, 1628. window.frame(t) paints one frame onto #out.
// Sets: HARBOUR (a miniature warship with tall upper works at a stone quay, white peg sailors, the harbour water), INQ (the inquest table and its witnesses),
// TANK (a floating hull cross-section in a glass tank: the testimony around it, then the fault drawn on it). 2D blueprint overlays on top.
import { THREE, W, H, ctx, gl, R, GM, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, canvasTex, glow, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, GREEN } from './core.js';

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
const view = (f) => { cam.fov = f; cam.clearViewOffset(); cam.updateProjectionMatrix(); };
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
const tx = (s, x, y, size, col = '#FFFFFF', al = 'center', wt = 900, font = 'Inter') => { ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const scrim = (a) => { ctx.fillStyle = `rgba(8,10,13,${a})`; ctx.fillRect(0, 0, W, H); };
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
function dial(x, y, k, a, flashK = 0, lab = 'ROLL') {       // ROLL needle
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-170 + 10, -150 + 12, 340, 280); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-170, -150, 340, 280); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-170, -150, 340, 280);
  ctx.fillStyle = ORANGE; ctx.fillRect(-170, -150, 340, 60); tx(lab, 0, -118, 38, '#0B0E13');
  const cy = 90, r = 118; ctx.lineWidth = 26; ctx.lineCap = 'butt';
  for (const [a0, a1, col] of [[0, 0.42, '#5B6470'], [0.42, 0.72, ORANGE], [0.72, 1, RED2]]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, cy, r, PI + a0 * PI, PI + a1 * PI); ctx.stroke(); }
  const an = PI + clamp(k) * PI; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10 + 6 * flashK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(Math.cos(an) * (r + 4), cy + Math.sin(an) * (r + 4)); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, cy, 15, 0, 7); ctx.fill(); ctx.restore();
}
const plane = (wd, ht, tex, o = {}) => mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial(tex ? { map: tex, side: THREE.DoubleSide, transparent: !!o.tr } : { color: o.color ?? '#B8242A', side: THREE.DoubleSide }), Object.assign({ cast: false, recv: false }, o));
const benchTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping; benchTex.repeat.set(6, 4);
const harbourTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#123A52'; g.fillRect(0, 0, w, h); const r = rnd(6);
  for (let x = 0; x <= w; x += 64) { g.strokeStyle = x % 256 === 0 ? 'rgba(200,225,255,0.16)' : 'rgba(200,225,255,0.07)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h, l = 24 + r() * 46; g.strokeStyle = `rgba(190,220,255,${0.12 + r() * 0.18})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); } });
harbourTex.wrapS = harbourTex.wrapT = THREE.RepeatWrapping; harbourTex.repeat.set(14, 14);
const stoneTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4B5059'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2E3238'; g.lineWidth = 6; const r = rnd(3);
  for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const off = (y / 64) % 2 ? 64 : 0; for (let x = off; x < w; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); } });
stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping; stoneTex.repeat.set(2, 6);
function makeBench(scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? 0x0F1217);
  lights(scene, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: o.hemi ?? 1.15, sun: 0xFFF1E2, sunI: o.sunI ?? 2.2, pos: o.pos ?? [-7, 15, 9], span: o.span ?? 14 });
  if (o.bench !== false) box(80, 0.6, 60, toon('#FFFFFF', { map: benchTex }), { p: [0, (o.by ?? 0) - 0.3, 0], to: scene });
}
// ===================================================================================== THE SHIP (schematic miniature: tall upper works, a small belly under the waterline)
const PROF = [[0, -0.55], [0.24, -0.5], [0.46, -0.37], [0.61, -0.18], [0.69, 0.04], [0.71, 0.25], [0.68, 0.55], [0.62, 0.82], [0.56, 1.05]];
const sst = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const wz = (z) => (z < 0 ? 1 - 0.78 * Math.pow(-z / 3, 2.0) : 1 - 0.36 * Math.pow(z / 3, 2.4));
const dz = (z) => (z < -1.6 ? 1 - 0.5 * Math.pow((-z - 1.6) / 1.4, 1.6) : z > 2.2 ? 1 - 0.25 * (z - 2.2) / 0.8 : 1);
const topz = (z) => 1.05 + 0.24 * Math.pow(Math.max(0, (-z - 1.4) / 1.6), 2) + 0.62 * sst(1.3, 2.6, z);
const deckY = (z) => topz(z) - 0.07;
const prof = (j, z) => { const [x, y] = PROF[j]; return [x * wz(z), y < 0 ? y * dz(z) : y * topz(z) / 1.05]; };
function halfW(y, z) { const yn = y < 0 ? y / dz(z) : y * 1.05 / topz(z); for (let j = 0; j < PROF.length - 1; j++) { const a = PROF[j], b = PROF[j + 1]; if (yn >= a[1] && yn <= b[1]) return lerp(a[0], b[0], (yn - a[1]) / (b[1] - a[1])) * wz(z); } return PROF[PROF.length - 1][0] * wz(z); }
const HULLCOL = { tar: '#2E2622', wood: '#6E4C34', red: '#8C3427' };
function hullGeo() {
  const NZ = 44, NP = PROF.length, ring = 2 * NP - 1, pos = [], col = [], idx = [];
  const cA = new THREE.Color(HULLCOL.tar), cB = new THREE.Color(HULLCOL.wood), cC = new THREE.Color(HULLCOL.red);
  for (let i = 0; i <= NZ; i++) { const z = lerp(-3, 3, i / NZ);
    for (let k = 0; k < ring; k++) { const j = k < NP ? NP - 1 - k : k - NP + 1, s = k < NP - 1 ? -1 : k === NP - 1 ? 0 : 1, [x, y] = prof(j, z); pos.push(s * x, y, z);
      const c = y < 0.03 ? cA : y < 0.8 * topz(z) / 1.05 ? cB : cC; col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < NZ; i++) for (let k = 0; k < ring - 1; k++) { const a = i * ring + k, b = a + 1, c = a + ring, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function capShape(z) { const s = new THREE.Shape(); const NP = PROF.length; const pts = []; for (let j = NP - 1; j >= 0; j--) { const [x, y] = prof(j, z); pts.push([-x, y]); } for (let j = 1; j < NP; j++) { const [x, y] = prof(j, z); pts.push([x, y]); } s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath(); return s; }
function deckGeo() { const pos = [], idx = []; const NZ = 44; for (let i = 0; i <= NZ; i++) { const z = lerp(-2.98, 2.98, i / NZ), y = deckY(z), x = halfW(y, z) - 0.02; pos.push(-x, y, z, x, y, z); }
  for (let i = 0; i < NZ; i++) { const a = 2 * i, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function sailGeo(wd, ht, bil, tri = false) { const g = new THREE.PlaneGeometry(wd, ht, 10, 8); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i); const u = x / wd + 0.5, v = y / ht + 0.5; if (tri) x = lerp(-wd / 2, x, 0.25 + 0.75 * v); p.setX(i, x); p.setY(i, y - ht / 2); p.setZ(i, -bil * (1 - Math.pow(2 * u - 1, 2)) * (0.4 + 0.6 * Math.sin(PI * (1 - v) * 0.9 + 0.1))); }
  g.computeVertexNormals(); return g; }
const crownTex = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#1E4E9A'; g.fillRect(0, 0, w, h); g.fillStyle = '#F2C230'; g.beginPath(); g.moveTo(78, 112); g.lineTo(70, 52); g.lineTo(100, 80); g.lineTo(128, 42); g.lineTo(156, 80); g.lineTo(186, 52); g.lineTo(178, 112); g.closePath(); g.fill(); g.fillRect(76, 112, 104, 14); });
function makeShip(scene) {
  const ship = new THREE.Group(); scene.add(ship); const body = new THREE.Group(); ship.add(body);
  mesh(hullGeo(), new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GM, side: THREE.DoubleSide }), { to: body });
  const cap = (z, rot) => mesh(new THREE.ShapeGeometry(capShape(z)), toon(z > 0 ? HULLCOL.red : HULLCOL.wood, { side: THREE.DoubleSide }), { p: [0, 0, z], r: [0, rot, 0], to: body });
  cap(-3, PI); cap(3, 0);
  mesh(deckGeo(), toon('#A88660'), { to: body });
  // stern castle cabin and a gilded stern band
  box(0.62, 0.32, 0.7, HULLCOL.red, { p: [0, deckY(2.5) + 0.12, 2.48], to: body }); box(0.66, 0.05, 0.74, '#D9A441', { p: [0, deckY(2.5) + 0.29, 2.48], to: body });
  box(0.7, 0.06, 0.04, '#D9A441', { p: [0, topz(2.98) - 0.12, 3.0], to: body });
  // gunports: two rows on each side, open, a lid hinged above and a gun barrel in each
  const ports = [];
  for (const [row, y] of [[0, 0.3], [1, 0.64]]) for (let z = -2.05; z <= 1.75; z += 0.38) for (const s of [-1, 1]) {
    const x = halfW(y, z), sl = (halfW(y + 0.05, z) - halfW(y - 0.05, z)) / 0.1, a = Math.atan(sl);
    const g = new THREE.Group(); g.position.set(s * x, y, z); g.rotation.z = -s * a; body.add(g);
    box(0.03, 0.11, 0.11, '#0C0D10', { p: [s * 0.004, 0, 0], to: g, cast: false });
    const lid = new THREE.Group(); lid.position.set(s * 0.012, 0.058, 0); g.add(lid); box(0.018, 0.11, 0.115, '#B8342A', { p: [0, -0.055, 0], to: lid }); lid.rotation.z = s * 1.15;
    const gun = cyl(0.016, 0.02, 0.12, '#1E2024', { p: [s * 0.03, -0.005, 0], r: [0, 0, PI / 2], to: g }, 8);
    ports.push({ g, lid, row, side: s, y, z, x });
  }
  // masts, yards, sails (four set when she sails: fore course, fore topsail, main topsail, mizzen), furled rolls
  const MASTS = [{ z: -1.75, h: 3.1 }, { z: -0.15, h: 3.7 }, { z: 1.85, h: 2.5 }], sails = [], furls = [], masts = [];
  MASTS.forEach((m, i) => { const d = deckY(m.z); cyl(0.042, 0.06, m.h, '#4A3526', { p: [0, d + m.h / 2, m.z], to: body }, 10); cyl(0.13, 0.13, 0.03, '#4A3526', { p: [0, d + m.h * 0.62, m.z], to: body }, 12); masts.push({ z: m.z, top: d + m.h });
    const yards = i === 2 ? [[1.15, 1.0]] : i === 0 ? [[1.25, 1.45], [2.3, 1.05]] : [[1.45, 1.65], [2.75, 1.2]];
    yards.forEach(([yy, len], k) => { cyl(0.022, 0.022, len, '#4A3526', { p: [0, d + yy, m.z], r: [0, 0, PI / 2], to: body }, 8);
      const set = (i === 0) || (i === 1 && k === 1) || i === 2; const ht = i === 2 ? 1.0 : k === 0 ? 1.0 : 0.85;
      const sg = new THREE.Group(); sg.position.set(0, d + yy, m.z - 0.04); body.add(sg); mesh(sailGeo(len * 0.94, ht, 0.16, i === 2), toon('#ECE4D2', { side: THREE.DoubleSide }), { to: sg });
      const fr = cyl(0.04, 0.04, len * 0.9, '#D8CDB6', { p: [0, d + yy - 0.05, m.z - 0.02], r: [0, 0, PI / 2], to: body }, 8);
      sails.push({ g: sg, set }); furls.push({ m: fr, set }); }); });
  cyl(0.03, 0.045, 1.5, '#4A3526', { p: [0, topz(-3) + 0.28, -3.55], r: [-1.12, 0, 0], to: body }, 8);
  cyl(0.012, 0.012, 0.75, '#4A3526', { p: [0, topz(2.9) + 0.33, 2.9], to: body }, 6);
  const flag = plane(0.42, 0.27, crownTex, { p: [0, topz(2.9) + 0.56, 3.12], r: [0, PI / 2, 0], to: body });
  // rigging: shrouds from each mast to the rails
  const rp = []; masts.forEach((m) => { for (const s of [-1, 1]) for (const dzz of [-0.25, 0, 0.25]) { const y = deckY(m.z + dzz) + 0.06; rp.push(0, m.top * 0.93, m.z, s * (halfW(y, m.z + dzz) + 0.02), y, m.z + dzz); } });
  rp.push(0, masts[0].top, masts[0].z, 0, topz(-3) + 0.7, -4.15, 0, masts[1].top, masts[1].z, 0, masts[0].top * 0.9, masts[0].z, 0, masts[2].top, masts[2].z, 0, masts[1].top * 0.85, masts[1].z);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); body.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#CDBB98', transparent: true, opacity: 0.75 })));
  return { ship, body, ports, sails, furls, masts, flag, setSails(k) { sails.forEach((s) => { s.g.visible = s.set && k > 0.02; s.g.scale.set(1, Math.max(0.02, k), 1); }); furls.forEach((f) => f.m.visible = !(f.set && k > 0.6)); } };
}
// ===================================================================================== PEG FIGURES (white pegs: a body, a round head, two short legs; no faces)
function makePeg(parent, o = {}) {
  const g = new THREE.Group(), lean = new THREE.Group(); g.add(lean); parent.add(g); const m = toon(o.col ?? WH);
  cyl(0.074, 0.098, 0.26, m, { p: [0, 0.275, 0], to: lean }, 12); sph(0.088, m, { p: [0, 0.495, 0], to: lean }, 14);
  const legs = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.048, 0.15, 0); lean.add(h); cyl(0.036, 0.032, 0.15, m, { p: [0, -0.075, 0], to: h }, 8); return h; });
  let hat = null; if (o.plume) { hat = new THREE.Group(); hat.position.set(0, 0.57, 0); lean.add(hat); cyl(0.1, 0.1, 0.03, '#20242A', { to: hat }, 14); cyl(0.06, 0.07, 0.07, '#20242A', { p: [0, 0.045, 0], to: hat }, 12); cone(0.03, 0.2, ORANGE, { p: [0.03, 0.14, 0.02], r: [0.2, 0, -0.5], to: hat }, 8); }
  g.visible = false; return { g, lean, legs, hat };
}
// face: heading angle (0 faces -z); run: 0 stands, 1 runs; th: gait phase
function setPeg(p, o) {
  p.g.visible = true; p.g.position.set(o.x, o.y, o.z); p.g.scale.setScalar(o.s ?? 1); p.g.rotation.set(0, o.face ?? 0, 0);
  const r = o.run ?? 0, th = o.th ?? 0;
  p.lean.rotation.set(-(0.3 * r) + (o.lx ?? 0), 0, o.lz ?? 0);
  p.legs[0].rotation.set(0.75 * r * Math.sin(th), 0, -(o.splay ?? 0.07)); p.legs[1].rotation.set(-0.75 * r * Math.sin(th), 0, o.splay ?? 0.07);
  p.legs[0].position.y = 0.15 + 0.06 * r * Math.max(0, Math.cos(th)); p.legs[1].position.y = 0.15 + 0.06 * r * Math.max(0, -Math.cos(th));
}
const FACE_PX = -PI / 2, FACE_NX = PI / 2;          // heading toward +x / -x
const PS = 0.42;                                     // peg scale in the harbour

// ===================================================================================== HARBOUR SET
const HAR = new THREE.Scene(); makeBench(HAR, { bench: false, span: 9, pos: [-5, 12, -7], hemi: 1.2 });
mesh(new THREE.PlaneGeometry(160, 160), toon('#FFFFFF', { map: harbourTex }), { cast: false, r: [-PI / 2, 0, 0], p: [0, 0, 0], to: HAR });
const QX = -1.12;                                     // quay edge (port side of the moored ship)
box(4.0, 1.0, 16, toon('#FFFFFF', { map: stoneTex }), { p: [QX - 2.0, -0.18, 0], to: HAR }); box(0.08, 0.08, 16, ORANGE, { p: [QX + 0.02, 0.33, 0], to: HAR, cast: false });
for (const z of [-5, -2.4, 0, 2.2, 5]) cyl(0.07, 0.09, 0.2, '#1E2228', { p: [QX - 0.3, 0.42, z], to: HAR }, 12);
for (const z of [-6.5, -3.6, 3.4, 6.4]) { box(0.6, 0.5, 0.5, '#5A4634', { p: [QX - 1.6, 0.57, z], to: HAR }); }
const S = makeShip(HAR);
const runners = [], R_ = rnd(61); for (let i = 0; i < 30; i++) { const row = Math.floor(i / 2), side = i % 2 ? 1 : -1; runners.push({ p: makePeg(S.body), z: -1.95 + row * 0.25 + (R_() - 0.5) * 0.06, off: side * 0.075 + (R_() - 0.5) * 0.03, ph: R_() * 6, lag: R_() * 0.08 }); }
const fams = []; { const r = rnd(77); for (let i = 0; i < 10; i++) fams.push({ p: makePeg(S.body), x: (r() - 0.5) * 0.5, z: -1.6 + i * 0.32 + (r() - 0.5) * 0.08, s: i % 3 === 0 ? 0.7 : 1, face: r() * 6 }); }
const admiral = makePeg(HAR, { plume: true }), master = makePeg(HAR), quayCrew = [0, 1, 2, 3].map(() => makePeg(HAR));
const moor = [-2.3, 2.3].map((z) => { const m = cyl(0.012, 0.012, 1, '#D8CDB6', { to: HAR, cast: false }, 6); return { m, z }; });
const puff = glow('#FFFFFF', 0.6, { to: HAR }); puff.visible = false;
function hidePegs() { runners.forEach((r) => r.p.g.visible = false); fams.forEach((f) => f.p.g.visible = false); [admiral, master, ...quayCrew].forEach((p) => p.g.visible = false); }
// the test: arrivals at a rail every 1.25 s (a run takes 0.95 s), the fifth arrival (starboard) at "stop"
const TSTOP = () => T(2, 'stop');
function crowdX(t, t0) { const A0 = t0 - 5.75; if (t >= t0) return { X: 1, dir: 1, run: 0 }; const k = Math.floor((t - (A0 - 0.85)) / 1.15), Ak = A0 + 1.15 * k, s = ((k % 2) + 2) % 2 === 1 ? 1 : -1;
  if (t < Ak) { const q = (t - (Ak - 0.85)) / 0.85; return { X: lerp(-s, s, ease(clamp(q))), dir: s, run: 1 }; } const tq = (t - Ak) / 0.3; return { X: s, dir: tq > 0.5 ? -s : s, run: 0.25 }; }
function testRoll(t, t0, aMax = 0.2) { const c = crowdX(t - 0.32, t0), A = lerp(0.075, aMax, seg(t, t0 - 6.2, t0)); let ph = -A * c.X; if (t > t0) ph += -0.035 * Math.sin((t - t0) * 5.2) * Math.exp(-(t - t0) * 1.4); return ph; }
function poseRunners(t, t0, o = {}) {
  const c = crowdX(t, t0);
  runners.forEach((r, i) => { const z = r.z, y = deckY(z), lim = halfW(y, z) - 0.11; let X = c.X; if (o.toCentre !== undefined) X = lerp(c.X, r.off * 2.2, o.toCentre);
    const x = clamp(X * lim * 0.92 + r.off, -lim, lim), run = o.toCentre !== undefined ? 0.35 * (1 - o.toCentre) : c.run;
    setPeg(r.p, { x, y, z, s: PS, face: c.dir > 0 ? FACE_PX : FACE_NX, run, th: 15 * t + r.ph, lz: o.brace ? (c.dir > 0 ? -0.25 : 0.25) * o.brace : 0 }); });
}
function poseShip(o) { S.ship.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); S.ship.rotation.set(o.pitch ?? 0, o.yaw ?? 0, o.roll ?? 0); S.setSails(o.sails ?? 0); S.ship.updateMatrixWorld(true); }
function mooring(on, drop = 0) { moor.forEach((m) => { if (!on) { m.m.visible = false; return; } const a = S.body.localToWorld(V(-halfW(deckY(m.z), m.z) - 0.02, deckY(m.z) + 0.02, m.z)), b = V(QX - 0.3, 0.5 - drop * 0.6, m.z * 1.05);
  if (drop > 0) a.y -= drop * 0.9; const d = b.clone().sub(a); m.m.visible = true; m.m.position.copy(a).addScaledVector(d, 0.5); m.m.scale.set(1, d.length(), 1); m.m.quaternion.setFromUnitVectors(UP, d.normalize()); }); }
function portsOpen(k) { S.ports.forEach((p) => p.lid.rotation.z = p.side * 1.15 * k); }
const portW = (p) => S.body.localToWorld(V(p.side * (p.x + 0.02), p.y, p.z));

// ===================================================================================== INQUEST SET
const INQ = new THREE.Scene(); makeBench(INQ, { span: 6, pos: [-4, 10, 7] });
box(3.4, 0.08, 0.9, '#5A4634', { p: [0, 0.52, 0.55], to: INQ }); for (const x of [-1.55, 1.55]) for (const z of [0.2, 0.9]) box(0.07, 0.5, 0.07, '#3E2D22', { p: [x, 0.25, z], to: INQ });
const planTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#1B3A5E'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,235,255,0.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#EEF1F4'; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 250); g.quadraticCurveTo(300, 420, 640, 420); g.lineTo(880, 410); g.lineTo(930, 150); g.lineTo(820, 190); g.lineTo(180, 210); g.closePath(); g.stroke(); g.setLineDash([14, 10]); g.strokeStyle = '#7FC4FF'; g.beginPath(); g.moveTo(120, 300); g.lineTo(915, 300); g.stroke(); });
plane(1.6, 0.8, planTex, { p: [0.55, 0.565, 0.5], r: [-PI / 2, 0, 0.06], to: INQ });
const quill = cyl(0.01, 0.006, 0.3, '#EEF1F4', { p: [-0.6, 0.6, 0.6], r: [0.3, 0, 1.0], to: INQ }, 6);
const wit = [0, 1, 2, 3, 4, 5].map(() => makePeg(INQ)); const witAdm = makePeg(INQ, { plume: true });

// ===================================================================================== TANK SET (a floating midship section in a glass tank)
const TANK = new THREE.Scene(); makeBench(TANK, { span: 6, pos: [-5, 10, -8], by: -1.25 });
const SEC = new THREE.Group(); TANK.add(SEC); const SECB = new THREE.Group(); SEC.add(SECB);
{ const sh = capShape(0); mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), toon('#6E4C34'), { p: [0, 0, -0.25], to: SECB });
  box(1.08, 0.04, 0.52, '#A88660', { p: [0, 0.99, 0], to: SECB });
  for (const [y, n] of [[0.3, 0], [0.64, 1]]) for (const s of [-1, 1]) { const x = halfW(y, 0); cyl(0.022, 0.028, 0.2, '#1E2024', { p: [s * (x + 0.06), y, -0.12], r: [0, 0, PI / 2], to: SECB }, 10); box(0.03, 0.11, 0.11, '#0C0D10', { p: [s * (x - 0.004), y, -0.12], r: [0, 0, -s * 0.1], to: SECB }); }
  cyl(0.042, 0.055, 2.1, '#4A3526', { p: [0, 2.0, 0], to: SECB }, 10); cyl(0.022, 0.022, 1.3, '#4A3526', { p: [0, 2.35, -0.05], r: [0, 0, PI / 2], to: SECB }, 8); cyl(0.04, 0.04, 1.2, '#D8CDB6', { p: [0, 2.3, -0.08], r: [0, 0, PI / 2], to: SECB }, 8);
  const r = rnd(5); for (let i = 0; i < 16; i++) sph(0.045 + r() * 0.02, '#9AA3AE', { p: [(r() - 0.5) * 0.36, -0.46 + r() * 0.08, -0.27], to: SECB }, 8); }
const TW = 3.4, TB = -1.25, TT = 0.45, TD = 1.3;
mesh(new THREE.BoxGeometry(TW, -TB, TD), new THREE.MeshBasicMaterial({ color: '#2F7FC0', transparent: true, opacity: 0.32, depthWrite: false }), { p: [0, TB / 2, 0], to: TANK, cast: false, recv: false });
{ const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(TW, TT - TB, TD)); const l = new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: '#CFE6FF', transparent: true, opacity: 0.8 })); l.position.set(0, (TT + TB) / 2, 0); TANK.add(l); }
const waterTop = mesh(new THREE.PlaneGeometry(TW, TD), new THREE.MeshBasicMaterial({ color: '#7FC4FF', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }), { r: [-PI / 2, 0, 0], p: [0, 0.001, 0], to: TANK, cast: false, recv: false });


// ===================================================================================== 2D OVERLAYS
function headline(t) {                       // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 225 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-480 + 10, -135 + 12, 960, 270); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -135, 960, 270);
  ctx.fillStyle = ORANGE; ctx.fillRect(-480, -135, 960, 8); ctx.fillRect(-480, 127, 960, 8);
  tx('VASA, STOCKHOLM, 1628', 0, -84, 36, ORANGE); tx('THE SAFETY TEST:', 0, -10, 80); tx('30 MEN RUNNING', 0, 72, 80, ORANGE); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(60, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 6', 320, 34); ctx.restore();
}
function ring2(x, y, r, a, col = ORANGE, lw = 6) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function testimony(x, y, lines, k, o = {}) {        // a testimony sheet: paper, two lines, a green TESTIMONY stamp
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); ctx.scale(k, k); const w = o.w ?? 440, h = o.h ?? 190;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 9, -h / 2 + 11, w, h); ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#9AA3AE'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 24, -h / 2 + 30 + i * 32); ctx.lineTo(w / 2 - 24, -h / 2 + 30 + i * 32); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => { ctx.font = `900 ${o.size ?? 40}px Inter`; ctx.fillText(l, 0, -h / 2 + 46 + i * 50); });
  const sk = o.stamp ?? 1; if (sk > 0) { ctx.save(); ctx.translate(w / 2 - 120, h / 2 - 32); ctx.rotate(-0.12); ctx.scale(lerp(1.8, 1, eout(clamp(sk))), lerp(1.8, 1, eout(clamp(sk)))); ctx.globalAlpha = clamp(sk * 3); ctx.strokeStyle = GREEN; ctx.lineWidth = 6; ctx.strokeRect(-110, -26, 220, 52); ctx.fillStyle = GREEN; ctx.font = '900 34px Inter'; ctx.fillText('TESTIMONY', 0, 3); ctx.restore(); }
  ctx.restore();
}
function cgMark(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = '#0B0E13';
  for (const q of [0, 2]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, q * PI / 2, (q + 1) * PI / 2); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore(); }
function gustLines(t, t0, x0, y0, dir = 1, n = 6, a = 1) { if (t < t0) return; const u = t - t0; ctx.save(); ctx.strokeStyle = '#EEF6FF'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const p = ((u * 1.6 + i / n) % 1), x = x0 + dir * p * 760, y = y0 + (i - n / 2) * 52 + 14 * Math.sin(i * 2.1 + u * 3); ctx.globalAlpha = a * Math.sin(PI * p) * 0.9; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x - dir * 140, y); ctx.quadraticCurveTo(x - dir * 60, y - 16, x, y); ctx.stroke(); } ctx.restore(); }
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 520, { size: 124, rot: -0.05, subSize: 44, subs: [['UPPER WORKS:', 'TOO TALL, TOO HEAVY', RED2], ['HULL BELOW THE WATER:', 'TOO SMALL TO CARRY THEM', RED2]] });
  const b = eback(seg(t, t0 + 1.4, t0 + 1.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 220 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 1.6, t0 + 1.85)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 1.6 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('6', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 1.4, t0 + 1.75)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(W / 2, 1440 + (1 - n) * 120);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-480 + 12, -190 + 14, 960, 380); ctx.fillStyle = PAPER; ctx.fillRect(-480, -190, 960, 380); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -190, 960, 76); ctx.fillStyle = ORANGE; ctx.fillRect(-480, -114, 960, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT TOMORROW', 0, -151);
    ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.fillText('A SPACE CAPSULE WHOSE', 0, -52); ctx.fillText('PARACHUTE NEVER OPENED', 0, 16); ctx.font = '800 42px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('2004', 0, 86);
    ctx.fillStyle = RED; ctx.fillRect(-150, 122, 300, 50); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.fillText('SUBSCRIBE', 0, 148); ctx.restore();
  }
}

// ===================================================================================== SHOTS
const P01 = [V(5.0, 3.9, -8.2), V(4.7, 3.75, -7.8)], A01 = [V(-0.2, 1.05, 0.0), V(-0.2, 1.05, 0.05)];
function harbourTest(t, t0) { hidePegs(); poseShip({ roll: testRoll(t, t0) }); portsOpen(1); mooring(true); poseRunners(t, t0); }
function testOverlay(t, u, o = {}) {                 // ROLL dial, RAIL TO RAIL arrow
  const ph = testRoll(t, o.t0), k = clamp(Math.abs(ph) / 0.24); dial(845, 1505, 0.5 + Math.sign(-ph) * 0.5 * k, pop(t, o.dialAt ?? 1.2, 0.3), k > 0.75 ? 1 : 0);
}
// ---- 1: frame 0, thirty men run rail to rail and the ship rolls at the quay
function s01(t) {
  harbourTest(t, TSTOP()); const k = ease(seg(t, 0, CUT(2))); shot(k, P01[0], P01[1], A01[0], A01[1]); view(40); paint(HAR, cam); grid2d(0.5);
  testOverlay(t, t, { t0: TSTOP(), dialAt: 1.2 });
  const a = project(S.body.localToWorld(V(-0.35, deckY(-0.4) + 0.2, -0.4)), cam), b = project(S.body.localToWorld(V(0.35, deckY(-0.4) + 0.2, -0.4)), cam);
  const g = pop(t, 2.4, 0.3); if (g > 0) { arrow(a[0], a[1] - 70, b[0], b[1] - 70, ORANGE, 10, clamp(g), 1.3); arrow(b[0], b[1] - 70, a[0], a[1] - 70, ORANGE, 10, clamp(g), 1.3); tag('RAIL TO RAIL', (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 150, { size: 42, ...HOT, scale: g }); }
}
// ---- 2: lower and closer at the waterline: the last run, the heel, the stop
function s02(t) {
  harbourTest(t, TSTOP()); const u = t - CUT(2), k = ease(seg(u, 0, CUT(3) - CUT(2)));
  shot(k, V(4.0, 1.05, -4.6), V(3.7, 0.95, -4.2), V(0.0, 0.75, 0.2), V(0.0, 0.72, 0.25)); view(40); paint(HAR, cam); grid2d(0.5);
  testOverlay(t, t, { t0: TSTOP(), dialAt: -1 });
  stamp(t, TSTOP() - 0.05, 'TEST STOPPED', W / 2, 360, { size: 92, rot: -0.06 });
  tag2(['FEAR: SHE COULD CAPSIZE', 'AT THE QUAY (VASA MUSEUM)'], 400, 1420, { size: 36, ...DARK, scale: pop(t, T(2, 'capsize') - 0.15) });
  const lp = S.ports.filter((p) => p.side > 0 && p.row === 0 && Math.abs(p.z + 0.15) < 0.6); lp.forEach((p, i) => { const q = project(portW(p), cam); ring2(q[0], q[1], 30, pop(t, CUT(2) + 0.9 + i * 0.12), '#FFFFFF', 4); });
  if (lp.length) { const q = project(portW(lp[0]), cam); tag('GUNPORTS', q[0], q[1] + 80, { size: 32, ...DARK, scale: pop(t, CUT(2) + 1.1) * (1 - seg(t, TSTOP() - 0.3, TSTOP())) }); }
}
// ---- 3: wide at the quay, the crew walks to the centre and she comes upright; the king's newest warship
function s03(t) {
  const u = t - CUT(3); hidePegs(); const back = ease(seg(u, 0.2, 2.0)); poseShip({ roll: lerp(testRoll(t, TSTOP()), 0, back) }); portsOpen(1); mooring(true); poseRunners(t, TSTOP(), { toCentre: back });
  const k = ease(seg(u, 0, CUT(4) - CUT(3))); shot(k, V(5.6, 2.3, 7.6), V(5.0, 2.2, 6.8), V(-0.2, 1.6, 0.0), V(-0.2, 1.6, -0.1)); view(40); paint(HAR, cam); grid2d(0.5);
  const fl = project(S.flag.getWorldPosition(V(0, 0, 0)), cam); tag("THE KING'S NEWEST WARSHIP", W / 2, 1380, { size: 42, ...HOT, scale: pop(t, T(3, 'kings') - 0.12) }); ring2(fl[0], fl[1], 46, pop(t, T(3, 'kings')), '#FFFFFF', 5);
  const c = eback(seg(t, T(3, 'wants') - 0.1, T(3, 'wants') + 0.2)); if (c > 0) { card(W / 2, 520, 720, 230, clamp(c), "THE KING'S PRESSURE", ORANGE, 36); tx('GET HER TO SEA', 0, 40, 74, '#FFFFFF'); ctx.restore(); }
}
// ---- 4 and 5: on the quay, the master beside the vice admiral; the remark
function s04(t) {
  const u = t - CUT(4); hidePegs(); poseShip({ roll: 0.012 * Math.sin(t * 1.3) }); portsOpen(1); mooring(true); poseRunners(t, TSTOP(), { toCentre: 1 });
  setPeg(admiral, { x: QX - 0.55, y: 0.32, z: -0.55, s: PS * 1.0, face: FACE_PX }); setPeg(master, { x: QX - 0.62, y: 0.32, z: -0.98, s: PS, face: FACE_PX + 0.5 });
  quayCrew.forEach((p, i) => setPeg(p, { x: QX - 1.0 - i * 0.18, y: 0.32, z: 0.2 + i * 0.32, s: PS, face: FACE_PX - 0.2 }));
  const k = ease(seg(u, 0, CUT(6) - CUT(4))); shot(k, V(QX - 1.85, 0.95, -2.35), V(QX - 1.75, 0.9, -2.15), V(-0.9, 0.85, 0.1), V(-0.95, 0.82, 0.05)); view(40); paint(HAR, cam); grid2d(0.5);
  const ad = project(V(QX - 0.55, 0.32 + 0.3, -0.55), cam), ms = project(V(QX - 0.62, 0.32, -0.98), cam);
  tag('THE MASTER', ms[0], Math.min(1780, ms[1] + 70), { size: 34, ...DARK, scale: pop(t, T(4, 'master') - 0.1) }); tag('THE VICE ADMIRAL', ad[0] + 40, ad[1] - 190, { size: 36, ...HOT, scale: pop(t, T(4, 'admiral') - 0.15) });
  const c = eback(seg(t, T(5, 'if') - 0.12, T(5, 'if') + 0.16)); if (c > 0) { card(W / 2, 1420, 920, 300, clamp(c), 'THE VICE ADMIRAL, 1628', ORANGE, 32); tx('"IF ONLY HIS MAJESTY', 0, 6, 62, '#FFFFFF'); tx('WERE AT HOME!"', 0, 78, 62, ORANGE); ctx.restore();
    tag('AS THE MASTER RECALLED AT THE INQUEST (VASA MUSEUM)', W / 2, 1610, { size: 26, ...DARK, scale: pop(t, T(5, 'majesty')) }); }
}
// ---- 6: the order: sail anyway; the mooring lines drop
function s06(t) {
  const u = t - CUT(6), dk = ease(seg(t, T(6, 'anyway'), T(6, 'anyway') + 0.5)); hidePegs(); poseShip({ roll: 0.012 * Math.sin(t * 1.3), x: 0.05 * dk }); portsOpen(1); mooring(dk < 0.98, dk); poseRunners(t, TSTOP(), { toCentre: 1 });
  setPeg(admiral, { x: QX - 0.55, y: 0.32, z: -0.55, s: PS, face: FACE_PX });
  const k = ease(seg(u, 0, CUT(7) - CUT(6))); shot(k, V(0.6, 6.4, -3.6), V(0.5, 6.1, -3.2), V(-0.4, 0.5, 0.2), V(-0.4, 0.5, 0.3)); view(40); paint(HAR, cam); grid2d(0.5);
  const c = eback(seg(t, CUT(6) + 0.1, CUT(6) + 0.4)); if (c > 0) { card(W / 2, 1460, 640, 210, clamp(c), 'ORDER FROM THE VICE ADMIRAL', ORANGE, 30); ctx.restore(); }
  stamp(t, T(6, 'sail') - 0.1, 'SAIL ANYWAY', W / 2, 1490, { size: 84, rot: -0.07, color: ORANGE });
}
// ---- 7: a Sunday in August: four sails, a salute, families aboard
const shipPath = (t) => { const k = clamp((t - CUT(7)) / (T(10, 'sinks') - CUT(7))); return { x: 0.15 + 3.6 * k, z: -5.0 * k }; };
function s07(t) {
  const u = t - CUT(7), sk = ease(seg(t, T(7, 'sails') - 0.3, T(7, 'sails') + 0.5)), pth = shipPath(t); hidePegs(); poseShip({ roll: 0.02 * Math.sin(t * 1.1), x: pth.x, z: pth.z, sails: sk }); portsOpen(1); mooring(false);
  fams.forEach((f, i) => setPeg(f.p, { x: f.x, y: deckY(f.z), z: f.z, s: PS * f.s, face: f.face }));
  const sp = S.ports.find((p) => p.side > 0 && p.row === 1 && Math.abs(p.z + 1.29) < 0.1), ts = T(7, 'salute'); if (sp && t > ts) { const w = portW(sp); puff.visible = true; puff.position.copy(w).add(V(0.15 + 0.5 * (t - ts), 0.1 + 0.25 * (t - ts), 0)); const s = 0.3 + 1.4 * seg(t, ts, ts + 0.6); puff.scale.set(s, s, 1); puff.material.opacity = 0.9 * (1 - seg(t, ts + 0.3, ts + 1.6)); } else puff.visible = false;
  const k = ease(seg(u, 0, CUT(8) - CUT(7))); shot(k, V(6.2, 2.6, -6.0), V(6.6, 2.4, -7.2), V(pth.x - 0.2, 1.9, pth.z), V(pth.x - 0.2, 1.9, pth.z - 0.2)); view(40); paint(HAR, cam); grid2d(0.5); puff.visible = false;
  tag('10 AUGUST 1628, A SUNDAY', W / 2, 1390, { size: 38, ...DARK, scale: pop(t, T(7, 'sunday') - 0.1) });
  tag('4 OF HER 10 SAILS SET', W / 2, 1500, { size: 34, ...HOT, scale: pop(t, T(7, 'sails') + 0.1) });
  if (sp && t > ts) { const q = project(portW(sp), cam); tag('SALUTE', q[0] + 120, q[1] - 170, { size: 32, ...DARK, scale: pop(t, ts + 0.1) }); }
}
// ---- 8: a gust; she heels and slowly comes back (seen from ahead, port on the right)
function rollGust(t) { const g1 = T(8, 'heels') - 0.25, b1 = T(8, 'back'); let r = 0.02 * Math.sin(t * 1.1);
  r += 0.3 * ease(seg(t, g1, g1 + 0.6)) * (1 - ease(seg(t, g1 + 0.7, b1 + 0.7)));
  const g2 = T(9, 'gust') - 0.1; r += 0.56 * ease(seg(t, g2, T(9, 'water') + 0.2)); return r; }
function s08(t) {
  const u = t - CUT(8), pth = shipPath(t); hidePegs(); poseShip({ roll: rollGust(t), x: pth.x, z: pth.z, sails: 1 }); portsOpen(1); fams.forEach((f) => setPeg(f.p, { x: f.x, y: deckY(f.z), z: f.z, s: PS * f.s, face: f.face, lz: -0.3 * rollGust(t) }));
  const k = ease(seg(u, 0, CUT(9) - CUT(8))); shot(k, V(pth.x + 0.25, 1.7, pth.z - 8.6), V(pth.x + 0.2, 1.6, pth.z - 8.2), V(pth.x, 1.75, pth.z), V(pth.x, 1.75, pth.z)); view(40); paint(HAR, cam); grid2d(0.5);
  gustLines(t, T(8, 'gust') - 0.2, 40, 640, 1, 7, 1 - seg(t, T(8, 'back') - 0.3, T(8, 'back') + 0.3));
  const ph = rollGust(t); dial(845, 1505, 0.5 + 0.5 * clamp(ph / 0.6), 1, ph > 0.25 ? 1 : 0); tag('HEELS TO PORT', W / 2, 1400, { size: 36, ...DARK, scale: pop(t, T(8, 'heels')) * (1 - seg(t, T(8, 'back'), T(8, 'back') + 0.3)) });
  tag('AND SLOWLY BACK', W / 2, 1400, { size: 36, ...DARK, scale: pop(t, T(8, 'back')) });
}
// ---- 9: a stronger gust; water pours in through the open gunports (close, port side)
function s09(t) {
  const u = t - CUT(9), pth = shipPath(t), ph = rollGust(t); hidePegs(); poseShip({ roll: ph, x: pth.x, z: pth.z, sails: 1 }); portsOpen(1);
  const k = ease(seg(u, 0, CUT(10) - CUT(9))); const c = V(pth.x, 0, pth.z); shot(k, c.clone().add(V(-3.5, 0.75, -3.1)), c.clone().add(V(-3.25, 0.62, -2.8)), c.clone().add(V(-0.3, 0.5, 0.2)), c.clone().add(V(-0.3, 0.4, 0.3))); view(40); paint(HAR, cam); grid2d(0.5);
  gustLines(t, T(9, 'gust') - 0.15, 1040, 520, -1, 7, 1 - seg(t, T(9, 'water'), T(9, 'water') + 0.5));
  const tw = T(9, 'water') - 0.1; if (t > tw) { S.ports.filter((p) => p.side < 0 && p.row === 0).forEach((p, i) => { const w = portW(p); if (w.y > 0.06) return; const q = project(w, cam); if (q[0] < 0 || q[0] > W) return;
      const a = clamp((t - tw - i * 0.04) / 0.3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#CFE9FF'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { const ph2 = ((t * 3 + j / 3) % 1); ctx.beginPath(); ctx.moveTo(q[0] - 70 + ph2 * 50, q[1] - 40 + j * 16); ctx.quadraticCurveTo(q[0] - 20, q[1] - 30 + j * 10, q[0] + 4, q[1] + 4); ctx.stroke(); }
      ctx.restore(); arrow(q[0] - 90, q[1] + 60, q[0] - 6, q[1] + 6, ORANGE, 8, a, 1.0); }); }
  tag('OPEN GUNPORTS', W / 2, 1400, { size: 44, ...ALARM, scale: pop(t, T(9, 'open') - 0.1) });
}
// ---- 10: she goes down in the harbour; the mast tops stay above the water (no figure shown)
function s10(t) {
  const u = t - CUT(10), ts = T(10, 'sinks') - 0.1, sk = ease(seg(t, ts, ts + 2.4)), pth = shipPath(t); hidePegs();
  poseShip({ roll: lerp(0.62, 0.3, sk), x: pth.x, z: pth.z, y: -3.45 * sk, pitch: -0.04 * sk, sails: 1 }); portsOpen(1);
  const k = ease(seg(u, 0, CUT(11) - CUT(10))); const c = V(pth.x, 0, pth.z); shot(k, c.clone().add(V(4.4, 2.2, -6.6)), c.clone().add(V(4.6, 2.0, -6.9)), c.clone().add(V(-0.4, 1.4, 0)), c.clone().add(V(-0.8, 0.6, 0))); view(40); paint(HAR, cam); grid2d(0.5);
  if (t > ts + 0.6) { const q = project(c, cam); for (let i = 0; i < 3; i++) { const p = ((t - ts) * 0.55 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - p); ctx.strokeStyle = '#DDEEFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q[0], q[1], 80 + 300 * p, 18 + 60 * p, 0, 0, 7); ctx.stroke(); ctx.restore(); } }
  tag('SANK 1,300 M FROM THE QUAY', W / 2, 1390, { size: 40, ...HOT, scale: pop(t, T(10, 'harbour') - 0.1) });
  tag('ABOUT 30 DIED (VASA MUSEUM)', W / 2, 1495, { size: 32, ...DARK, scale: pop(t, T(10, 'thirty') - 0.05) });
  tag('THE MAST TOPS STAYED ABOVE THE WATER', W / 2, 360, { size: 30, ...DARK, scale: pop(t, ts + 2.2) });
}
// ---- 11: the inquest: was it your fault?
function s11(t) {
  const u = t - CUT(11); [...wit, witAdm].forEach((p, i) => setPeg(p, { x: -1.25 + i * 0.42, y: 0, z: 1.45, s: 1.15, face: PI, lz: 0.04 * Math.sin(t * 2 + i) }));
  const k = ease(seg(u, 0, CUT(12) - CUT(11))); shot(k, V(0.3, 2.5, 7.4), V(0.2, 2.35, 6.9), V(0, 0.5, 0.9), V(0, 0.5, 0.85)); view(40); paint(INQ, cam); grid2d(0.5);
  tag('INQUEST, 5 SEPTEMBER 1628', W / 2, 1400, { size: 36, ...DARK, scale: pop(t, T(11, 'inquest') - 0.1) });
  const c = eback(seg(t, T(11, 'was') - 0.15, T(11, 'was') + 0.15)); if (c > 0) { ctx.save(); ctx.translate(W / 2, 470); ctx.scale(c, c); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-430 + 10, -90 + 12, 860, 180); ctx.fillStyle = PAPER; ctx.fillRect(-430, -90, 860, 180); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.strokeRect(-414, -74, 828, 148); tx('WAS IT YOUR FAULT?', 0, 6, 78, INK); ctx.restore(); }
  [...wit, witAdm].forEach((p, i) => { const q = project(V(-1.25 + i * 0.42, 1.0, 1.45), cam); const a = pop(t, T(11, 'everyone') + i * 0.13, 0.2); if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a); tx('?', q[0], q[1] - 10, 64, ORANGE); ctx.restore(); } });
}
// ---- 12 to 15: the tank. The floating section keeps rocking while the testimony piles up; then the fault is drawn on it
const SECP = (t) => { const ts = T(15, 'so') - 0.1; let r = (0.11 + 0.05 * seg(t, CUT(12), CUT(14))) * Math.sin(2 * PI * (t - CUT(12)) / 2.3); if (t > CUT(14)) r *= 1 - seg(t, CUT(14), CUT(14) + 1.0);
  r += 0.47 * ease(seg(t, ts, ts + 0.8)); return r; };
function tankRender(t, camP, look, fov = 32) { SEC.rotation.z = SECP(t); SEC.position.y = 0.02 * Math.sin(t * 2.1); aim(cam, camP, look); view(fov); paint(TANK, cam); grid2d(0.5); }
const secW = (x, y) => SECB.localToWorld(V(x, y, -0.26));
function s12(t) {
  const u = t - CUT(12), k = ease(seg(u, 0, CUT(14) - CUT(12))); tankRender(t, vlerp(V(0, 0.6, -8.6), V(0, 0.5, -8.0), k), V(0, -0.27, 0), 34);
  testimony(270, 330, ['CREW SOBER'], eback(seg(t, T(12, 'crew') - 0.1, T(12, 'crew') + 0.15)), { w: 420, h: 150, rot: -0.04, stamp: seg(t, T(12, 'sober'), T(12, 'sober') + 0.18) });
  testimony(810, 330, ['GUNS LASHED'], eback(seg(t, T(12, 'guns') - 0.1, T(12, 'guns') + 0.15)), { w: 420, h: 150, rot: 0.03, stamp: seg(t, T(12, 'lashed'), T(12, 'lashed') + 0.18) });
  testimony(300, 1460, ['BALLAST AS DEEP', 'AS IT SHOULD GO'], eback(seg(t, T(12, 'ballast') - 0.1, T(12, 'ballast') + 0.15)), { w: 470, h: 200, size: 36, rot: 0.03, stamp: seg(t, T(12, 'go') - 0.1, T(12, 'go') + 0.08) });
  const bs = pop(t, T(12, 'deep')); if (bs > 0) { const q = project(secW(0, -0.42), cam); tag('120 T OF STONE, LOW IN THE HULL', W / 2, Math.min(1080, q[1] + 90), { size: 30, ...DARK, scale: bs }); ring2(q[0], q[1], 70, bs, '#FFFFFF', 4); }
  if (t > CUT(13)) testimony(790, 1460, ['BUILT TO THE DESIGN', 'THE KING APPROVED'], eback(seg(t, T(13, 'design') - 0.15, T(13, 'design') + 0.12)), { w: 480, h: 200, size: 36, rot: -0.03, stamp: seg(t, T(13, 'approved'), T(13, 'approved') + 0.18) });
  const r = SECP(t); tag('STILL ROCKING', W / 2, 200, { size: 32, ...HOT, scale: pop(t, T(13, 'ship') - 0.1) * (Math.abs(r) > 0.06 ? 1 : 0.97) });
}
function s14(t) {               // the fault: upper works too tall, too heavy; then the small hull below the water; the weight high; the gust tips her to the ports
  const u = t - CUT(14), k = ease(seg(u, 0, CUT(16) - CUT(14))); tankRender(t, vlerp(V(0, 0.15, -7.6), V(0, 0.1, -7.1), k), V(0, -0.32, 0), 32);
  const NP = PROF.length, ptsUp = [], ptsDn = []; for (let j = 0; j < NP; j++) { const [x, y] = PROF[j]; if (y >= 0) ptsUp.push([x, y]); if (y <= 0.04) ptsDn.push([x, y]); }
  const poly = (pts, fill, a, line) => { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); pts.forEach(([x, y], i) => { const q = project(secW(x, y), cam); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); } ctx.restore(); };
  // the hull edge at the water: where the section crosses y = 0 in the world, drawn by sampling the outline
  const outline = []; for (let j = NP - 1; j >= 0; j--) outline.push([-PROF[j][0], PROF[j][1]]); for (let j = 1; j < NP; j++) outline.push([PROF[j][0], PROF[j][1]]);
  const upA = ease(seg(t, T(14, 'upper') - 0.1, T(14, 'upper') + 0.3)), dnA = ease(seg(t, T(15, 'below') - 0.1, T(15, 'below') + 0.3));
  poly(outline.filter(([x, y]) => y >= 0), 'rgba(255,106,19,0.42)', upA, ORANGE);
  poly(outline.filter(([x, y]) => y <= 0.04), 'rgba(140,170,200,0.45)', dnA, '#FFFFFF');
  // the waterline (world y = 0) across the tank
  const wl0 = project(V(-1.6, 0, -0.66), cam), wl1 = project(V(1.6, 0, -0.66), cam); ctx.save(); ctx.strokeStyle = '#7FC4FF'; ctx.lineWidth = 5; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(wl0[0], wl0[1]); ctx.lineTo(wl1[0], wl1[1]); ctx.stroke(); ctx.restore(); tag('WATERLINE', 140, wl0[1] + 46, { size: 26, ...DARK, scale: pop(t, CUT(14) + 0.3) });
  tag2(['TOO TALL,', 'TOO HEAVY'], 830, 330, { size: 44, ...HOT, scale: pop(t, T(14, 'tall') - 0.1) });
  const gk = ease(seg(t, T(14, 'heavy') - 0.1, T(14, 'heavy') + 0.4)), cgY = lerp(0.42, 0.52, ease(seg(t, T(15, 'weight') - 0.1, T(15, 'high')))); const cq = project(secW(0, cgY), cam); cgMark(cq[0], cq[1], 30 * gk, gk);
  if (gk > 0) tag('HER WEIGHT', cq[0] + 190, cq[1] - 6, { size: 30, ...DARK, scale: pop(t, T(15, 'weight') - 0.1) });
  tag2(['TOO LITTLE HULL', 'BELOW THE WATER'], W / 2, 1420, { size: 40, ...ALARM, scale: pop(t, T(15, 'little') - 0.1) });
  // the gust on "high": the section tips until the lower gunports reach the water
  const th = T(15, 'so') - 0.2; gustLines(t, th, 60, 470, 1, 6, 1 - seg(t, th + 1.4, th + 1.9));
  if (t > th + 0.7) { const p = secW(-halfW(0.3, 0), 0.3), q = project(p, cam); ring2(q[0], q[1], 44, pop(t, th + 0.75), RED2, 7); tag('GUNPORTS AT THE WATER', Math.min(860, q[0] + 60), q[1] + 110, { size: 30, ...ALARM, scale: pop(t, th + 0.85) }); }
  tag('SCHEMATIC, NOT TO SCALE', 220, 1560, { size: 24, ...DARK, scale: pop(t, CUT(14) + 0.6) });
  tag('INQUEST: NO ONE PUNISHED', W / 2, 1660, { size: 36, ...HOT, scale: pop(t, T(16, 'blamed') - 0.1) });
}
const S16 = () => T(16, 'thirty') - 0.15;
// ---- 16: back to frame 0: thirty men running rail to rail at the quay (the loop)
function s16(t, bare = false) {
  const tt = t - S16(); harbourTest(tt, TSTOP()); shot(ease(seg(tt, 0, CUT(2))) , P01[0], P01[1], A01[0], A01[1]); view(40); paint(HAR, cam); grid2d(0.5);
  if (bare) return; testOverlay(tt, tt, { t0: TSTOP(), dialAt: 1.2 });
}
function sEnd(t) { s16(t, true); scrim(0.62); }

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [CUT(2), s02], [CUT(3), s03], [CUT(4), s04], [CUT(6), s06], [CUT(7), s07], [CUT(8), s08], [CUT(9), s09], [CUT(10), s10], [CUT(11), s11], [CUT(12), s12], [CUT(14), s14], [S16(), s16], [END, sEnd]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.setLineDash([]); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); cam.up.set(0, 1, 0);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < L0(2)) headline(t); masthead(t); endCard(t); } });
  window.missing = [...MISSING];
}
window.frame = frame; window.DUR = DUR; window.ready = true;
