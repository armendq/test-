// Where It Goes 16 (3D): the sealed yogurt poured with bleach, and where unsold food goes in France now (scenario WIG-B1).
// Dramatized composite: the manager, the store and the yogurt are unnamed; the councillor is unnamed with no likeness. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, project, label, setCaptions, finish, paint, camera, aim, canvasTex } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 2.9) < 0.12 ? 1 : 0);
const INK = '#1b1b2f', RED = '#D7262E', YEL = '#FFD23F', GRN = '#1E8A4C';
const wp = (o, d = V(0, 0, 0)) => o.localToWorld(d.clone());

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
  const w = ctx.measureText(text).width + size * 0.9 + (o.tick ? size : 0), h = size * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = o.bg ?? '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = o.rule ?? RED; ctx.fillRect(-w / 2, -h / 2, 14, h);
  ctx.fillStyle = o.color ?? '#111'; ctx.fillText(text, 7 - (o.tick ? size * 0.5 : 0), size * 0.04);
  if (o.tick) { const tx = w / 2 - size * 0.85; ctx.strokeStyle = GRN; ctx.lineWidth = size * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(tx - size * 0.28, 0); ctx.lineTo(tx - size * 0.06, size * 0.24); ctx.lineTo(tx + size * 0.32, -size * 0.26); ctx.stroke(); }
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
function chip(text, x, y, a = 1) { ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; const w = ctx.measureText(text).width + 36; ctx.fillStyle = 'rgba(17,17,17,0.55)'; ctx.beginPath(); ctx.roundRect(x, y - 33, w, 46, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(text, x + 18, y); ctx.restore(); }
const dramatized = (a = 1) => chip('DRAMATIZED', 56, 1573, a);
function routeDots(pts, k, o = {}) {           // the dotted route line in screen space (signature)
  if (k <= 0 || pts.length < 2) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  const stop = L * k, gap = o.gap ?? 34; ctx.save(); ctx.fillStyle = o.color ?? RED; ctx.globalAlpha = o.a ?? 1;
  let acc = 0, next = 0;
  for (let i = 1; i < pts.length && acc < stop; i++) { const d = seglen[i - 1]; while (next <= acc + d && next <= stop) { const u = (next - acc) / d; ctx.beginPath(); ctx.arc(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), o.r ?? 9, 0, 7); ctx.fill(); next += gap; } acc += d; }
  ctx.restore();
}
function paper(x, y, w, h, o = {}) {           // a white sheet with a title and grey lines
  const s = o.scale ?? 1; if (s <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.03); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, 16);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  (o.title ?? []).forEach((ln, i) => { ctx.font = `900 ${o.ts ?? 46}px Inter`; ctx.fillText(ln, 0, -h / 2 + 70 + i * (o.ts ?? 46) * 1.15); });
  ctx.fillStyle = '#C9CED6'; const y0 = -h / 2 + 90 + (o.title ?? []).length * (o.ts ?? 46) * 1.15;
  for (let i = 0; i < (o.lines ?? 5); i++) ctx.fillRect(-w / 2 + 40, y0 + i * 38, w - 80 - (i % 3) * 60, 14);
  if (o.sign !== undefined && o.sign > 0) { ctx.strokeStyle = '#2B3A67'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); const sx = -w / 2 + 60, sy = h / 2 - 60, n = Math.floor(40 * o.sign); for (let i = 0; i <= n; i++) { const u = i / 40; const px = sx + u * (w - 160), py = sy - 18 * Math.sin(u * 19) * Math.exp(-u * 1.2); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(sx, sy + 20, w - 140, 4); }
  ctx.restore();
}
function bigX(x, y, k, r = 70) { if (k <= 0) return; const s = eback(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore(); }

// ---------------------------------------------------------------- the hero: a sealed yogurt pot with a face (no brand, no text)
function drawPot(g, s) {
  g.clearRect(0, 0, 420, 500); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const cx = 210 + (s.sway ?? 0), top = 112, bot = 470, wt = 168, wb = 132, half = (y) => wt + (wb - wt) * (y - top) / (bot - top);
  g.beginPath(); g.moveTo(cx - wt, top); g.lineTo(cx + wt, top); g.lineTo(cx + wb, bot - 16); g.quadraticCurveTo(cx, bot + 8, cx - wb, bot - 16); g.closePath();
  g.fillStyle = '#FBFBF8'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(140,152,170,0.18)'; g.fillRect(cx + 70, 0, 200, 500);
  g.fillStyle = RED; g.fillRect(0, 372, 420, 44); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 372, 420, 8);
  if (s.bleach > 0) { g.fillStyle = `rgba(196,226,255,${0.85 * s.bleach})`; for (const [x, w0, L] of [[-90, 20, 150], [-20, 26, 230], [60, 18, 120], [110, 22, 190]]) { g.beginPath(); g.roundRect(cx + x, top, w0, L * s.bleach, w0 / 2); g.fill(); } }
  g.restore(); g.lineWidth = 10; g.stroke();
  // foil lid, sealed
  g.beginPath(); g.roundRect(cx - wt - 16, top - 40, 2 * wt + 32, 50, 16); g.fillStyle = '#D3D8E0'; g.fill(); g.lineWidth = 9; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.65)'; g.fillRect(cx - wt + 10, top - 30, 2 * wt - 60, 9);
  g.beginPath(); g.moveTo(cx + wt + 10, top - 30); g.quadraticCurveTo(cx + wt + 52, top - 44, cx + wt + 40, top - 8); g.closePath(); g.fillStyle = '#D3D8E0'; g.fill(); g.lineWidth = 7; g.stroke();
  if (s.bleach > 0) { g.fillStyle = `rgba(196,226,255,${0.9 * s.bleach})`; g.beginPath(); g.ellipse(cx - 30, top - 16, 90 * s.bleach, 16, 0, 0, 7); g.fill(); }
  // face
  const ey = 222, lk = s.look ?? [0, 0], m = s.mood ?? 'smile', wide = m === 'alarm' ? 1.25 : 1;
  [-1, 1].forEach(sx => { const ex = cx + sx * 56;
    if ((s.blink ?? 0) > 0.5 && m !== 'alarm') { g.beginPath(); g.moveTo(ex - 22, ey + 2); g.quadraticCurveTo(ex, ey + 14, ex + 22, ey + 2); g.lineWidth = 9; g.stroke(); }
    else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 27 * wide, 31 * wide, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 11, ey + lk[1] * 10, m === 'alarm' ? 11 : 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 11 + 5, ey + lk[1] * 10 - 6, 5, 0, 7); g.fill(); }
    const br = m === 'alarm' ? -1 : (m === 'worry' ? 0.8 : (m === 'grin' ? -0.4 : 0)); g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 22, ey - 50 - br * 10 * sx - (m === 'alarm' ? 10 : 0)); g.lineTo(ex + 22, ey - 50 + br * 10 * sx - (m === 'alarm' ? 10 : 0)); g.stroke();
    g.fillStyle = 'rgba(255,120,110,0.45)'; g.beginPath(); g.ellipse(cx + sx * 96, ey + 46, 22, 13, 0, 0, 7); g.fill(); });
  const my = 300; g.lineWidth = 9; g.beginPath();
  if (m === 'alarm') { g.ellipse(cx, my + 4, 22, 28, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
  else if (m === 'grin') { g.moveTo(cx - 44, my - 8); g.quadraticCurveTo(cx, my + 46, cx + 44, my - 8); g.closePath(); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
  else if (m === 'worry') { g.arc(cx, my + 34, 30, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else { g.arc(cx, my - 12, 34, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
  g.restore();
}
class Pot {
  constructor(h = 0.8) {
    this.c = document.createElement('canvas'); this.c.width = 420; this.c.height = 500; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.84, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 6; this.key = ''; this.h = h;
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); }
  draw(t, s = {}) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawPot(this.g, s); this.tex.needsUpdate = true; }
}

// ---------------------------------------------------------------- small round people (Where It Goes cast)
class Round {
  constructor(o = {}) {
    this.o = Object.assign({ coat: '#FF7A1A', coatD: '#D95E06', face: '#FFE2C6', hair: '#3A2A20', h: 1.8, bun: false, glasses: false, cap: false }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 640; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const h = this.o.h; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.8, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 5;
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); }
  draw(t, s = {}) {
    const o = this.o, g = this.g; g.clearRect(0, 0, 512, 640); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    const jr = rnd(Math.floor(t * 8) * 7919 + 13), j = () => (jr() - 0.5) * 2;
    const sh = (fill, fn, lw = 10) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.stroke(); };
    const cx = 256, by = 440 - (s.hop ?? 0) * 60;
    [-1, 1].forEach(sx => sh('#2B3A67', () => g.ellipse(cx + sx * 56 + j(), 600 - Math.max(0, (s.hop ?? 0)) * 60, 44, 24, 0, 0, 7), 8));
    const arm = (sx, a) => { const x0 = cx + sx * 118, y0 = by - 40, L = (sx > 0 ? o.armR : o.armL) ?? 96, x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.lineWidth = 28; g.strokeStyle = o.coat; g.stroke(); g.strokeStyle = INK; sh(o.face, () => g.arc(x1, y1, 21, 0, 7), 8); };
    arm(-1, s.armL ?? 0.35); arm(1, s.armR ?? 0.35);
    sh(o.coat, () => g.ellipse(cx + j() * 0.5, by, 140, 150, 0, 0, 7));
    if (o.apron) { sh('#FFFFFF', () => g.roundRect(cx - 70, by - 40, 140, 160, 30), 7); }
    if (o.scarf) { sh(o.scarf, () => g.roundRect(cx - 90, by - 150, 180, 40, 18), 7); }
    g.fillStyle = o.coatD; g.beginPath(); g.ellipse(cx, by + 120, 110, 22, 0, 0, 7); g.fill();
    const hy = by - 220;
    if (o.bun) sh(o.hair, () => g.arc(cx, hy - 100, 38, 0, 7), 8);
    sh(o.face, () => g.arc(cx + j() * 0.4, hy, 104, 0, 7), 9);
    sh(o.hair, () => { g.arc(cx, hy - 8, 106, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(cx + 30, hy - 60, cx - 104, hy - 20); g.closePath(); }, 8);
    if (o.cap) { sh(o.coat, () => { g.arc(cx, hy - 30, 100, Math.PI, 0); g.closePath(); }, 8); sh(o.coatD, () => g.roundRect(cx - 120, hy - 38, 240, 24, 10), 7); }
    const lk = s.look ?? [0, 0], ey = hy + 6;
    [-1, 1].forEach(sx => { const ex = cx + sx * 38;
      if ((s.blink ?? 0) > 0.5) { g.beginPath(); g.moveTo(ex - 16, ey + 2); g.quadraticCurveTo(ex, ey + 12, ex + 16, ey + 2); g.lineWidth = 8; g.stroke(); }
      else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 20, 23, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 9, ey + lk[1] * 8, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 9 + 4, ey + lk[1] * 8 - 5, 4, 0, 7); g.fill(); }
      const br = s.brow ?? 0; g.lineWidth = 8; g.beginPath(); g.moveTo(ex - 18, ey - 36 - br * 8 * sx); g.lineTo(ex + 18, ey - 36 + br * 8 * sx); g.stroke();
      if (o.glasses) { g.lineWidth = 6; g.beginPath(); g.arc(ex, ey, 32, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(255,120,110,0.45)'; g.beginPath(); g.ellipse(cx + sx * 66, hy + 40, 16, 10, 0, 0, 7); g.fill(); });
    if (o.glasses) { g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 6, ey); g.lineTo(cx + 6, ey); g.stroke(); }
    const my = hy + 56, m = s.mouth ?? 'smile'; g.lineWidth = 8; g.beginPath();
    if (m === 'talk') { const op = 0.3 + 0.7 * Math.abs(Math.sin(t * 17)); g.ellipse(cx, my + 4, 20, 6 + 14 * op, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (m === 'grin') { g.moveTo(cx - 30, my - 4); g.quadraticCurveTo(cx, my + 34, cx + 30, my - 4); g.closePath(); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (m === 'o') { g.ellipse(cx, my + 6, 13, 17, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (m === 'worry') { g.arc(cx, my + 26, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (m === 'flat') { g.moveTo(cx - 18, my + 6); g.lineTo(cx + 18, my + 6); g.stroke(); }
    else { g.arc(cx, my - 10, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    g.restore(); this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- props
function bright(scene, o = {}) { scene.fog = new THREE.Fog(o.fog ?? 0xeef3f8, o.near ?? 30, o.far ?? 140); skyDome(scene, [[0, '#7fb4e8'], [0.42, '#d8eaf8'], [0.5, '#f4f7fa'], [1, '#f4f7fa']], 300); lights(scene, Object.assign({ pos: [6, 12, 9], span: 14, sunI: 2.2, hemi: 1.25 }, o)); }
function ground(scene, c = 0xDDE1E7, s = 80) { return mesh(new THREE.PlaneGeometry(s, s), toon(c), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false }); }
function smallPot(parent, x, y, z, r0 = 0) { const g = new THREE.Group(); cyl(0.11, 0.085, 0.2, toon(0xFBFBF8), { p: [0, 0.1, 0], to: g }, 14); cyl(0.115, 0.115, 0.02, toon(0xC9CFD8), { p: [0, 0.205, 0], to: g }, 14); cyl(0.105, 0.09, 0.04, toon(0xD7262E), { p: [0, 0.07, 0], to: g }, 14); g.position.set(x, y, z); g.rotation.set(r0, r0 * 2, r0 * 0.5); parent.add(g); return g; }
function wheelieBin(o = {}) {
  const g = new THREE.Group(), c = toon(o.color ?? 0x7E8796), d = toon(0x5F6875), s = o.s ?? 1;
  box(1.15 * s, 1.42 * s, 0.95 * s, c, { p: [0, 0.12 * s + 0.71 * s, 0], to: g }); box(1.25 * s, 0.08 * s, 1.05 * s, d, { p: [0, 1.56 * s, 0], to: g });
  box(1.05 * s, 0.02, 0.85 * s, toon(0x2B2F38), { p: [0, 1.52 * s, 0], to: g });
  const lid = new THREE.Group(); box(1.25 * s, 0.07 * s, 1.05 * s, d, { p: [0, 0, 0.52 * s], to: lid }); lid.position.set(0, 1.6 * s, -0.52 * s); lid.rotation.x = o.closed ? 0 : -1.95; g.add(lid); g.userData.lid = lid;
  for (const x of [-0.48, 0.48]) cyl(0.14 * s, 0.14 * s, 0.1 * s, toon(0x23262F), { r: [0, 0, Math.PI / 2], p: [x * s, 0.14 * s, -0.42 * s], to: g }, 14);
  if (o.pile) { const r = rnd(o.seed ?? 3); for (let i = 0; i < (o.pile ?? 8); i++) smallPot(g, (r() - 0.5) * 0.8 * s, 1.5 * s, (r() - 0.5) * 0.6 * s, (r() - 0.5) * 1.2); }
  return g;
}
function bleachBottle() {
  const g = new THREE.Group(); box(0.36, 0.5, 0.24, toon(0xF6F7F9), { to: g }); cyl(0.065, 0.085, 0.14, toon(0xF6F7F9), { p: [0.08, 0.31, 0], to: g }, 14);
  const cap = cyl(0.08, 0.08, 0.08, toon(0xD7262E), { p: [0.08, 0.42, 0], to: g }, 14); g.userData.cap = cap;
  box(0.06, 0.2, 0.08, toon(0xE6E8EC), { p: [-0.12, 0.25, 0], to: g });
  const lt = canvasTex(300, 240, (q, w, h) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, w, h); q.fillStyle = RED; q.fillRect(0, 0, w, 44); q.fillRect(0, h - 44, w, 44); q.fillStyle = INK; q.font = '900 74px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BLEACH', w / 2, h / 2 + 4); });
  mesh(new THREE.PlaneGeometry(0.32, 0.26), new THREE.MeshBasicMaterial({ map: lt }), { p: [0, -0.02, 0.122], to: g, cast: false });
  return g;
}
const heartTex = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#E7C9A0'; q.fillRect(0, 0, w, h); q.fillStyle = RED; q.beginPath(); q.moveTo(128, 200); q.bezierCurveTo(30, 130, 40, 50, 100, 60); q.bezierCurveTo(118, 64, 128, 80, 128, 92); q.bezierCurveTo(128, 80, 138, 64, 156, 60); q.bezierCurveTo(216, 50, 226, 130, 128, 200); q.fill(); });
function crate(o = {}) {
  const g = new THREE.Group(), c = toon(0xD2AE84), w = o.w ?? 0.9, d = o.d ?? 0.65, h = o.h ?? 0.42, th = 0.04;
  box(w, th, d, c, { p: [0, th / 2, 0], to: g }); box(w, h, th, c, { p: [0, h / 2, d / 2], to: g }); box(w, h, th, c, { p: [0, h / 2, -d / 2], to: g });
  box(th, h, d, c, { p: [w / 2, h / 2, 0], to: g }); box(th, h, d, c, { p: [-w / 2, h / 2, 0], to: g });
  mesh(new THREE.PlaneGeometry(h * 0.8, h * 0.8), new THREE.MeshBasicMaterial({ map: heartTex }), { p: [0, h / 2, d / 2 + 0.022], to: g, cast: false });
  if (o.fill !== false) { const r = rnd(o.seed ?? 5); for (let i = 0; i < 6; i++) smallPot(g, -w / 2 + 0.17 + (i % 3) * (w - 0.34) / 2, h - 0.2, (i < 3 ? -0.14 : 0.14), (r() - 0.5) * 0.2); }
  return g;
}
function van() {
  const g = new THREE.Group(); box(2.6, 1.5, 1.4, toon(0xF4F4F2), { p: [0, 1.15, 0], to: g }); box(0.9, 1.0, 1.36, toon(0xF4F4F2), { p: [1.7, 0.9, 0], to: g });
  box(0.5, 0.5, 1.38, toon(0xBFE6FF), { p: [1.92, 1.15, 0], to: g }); box(2.62, 0.16, 1.42, toon(0xD7262E), { p: [0, 0.95, 0], to: g });
  for (const x of [-0.8, 1.6]) for (const s of [-1, 1]) cyl(0.3, 0.3, 0.22, toon(0x23262F), { r: [Math.PI / 2, 0, 0], p: [x, 0.32, s * 0.66], to: g }, 16);
  mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: heartTex }), { p: [0.2, 1.45, 0.705], to: g, cast: false });
  return g;
}
function store(w, h, d, seed) {
  const g = new THREE.Group(); box(w, h, d, toon(0xF4F5F7), { p: [0, h / 2, 0], to: g }); box(w + 0.1, 0.16, d + 0.1, toon(0x9AA3AD), { p: [0, h + 0.08, 0], to: g });
  const aw = canvasTex(256, 64, (q) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#8E98A6'; q.fillRect(i * 32, 0, 32, 64); } });
  mesh(new THREE.PlaneGeometry(w * 0.92, 0.36), new THREE.MeshToonMaterial({ map: aw, side: THREE.DoubleSide }), { p: [0, h * 0.72, d / 2 + 0.16], r: [-0.6, 0, 0], to: g });
  box(Math.min(0.7, w * 0.3), h * 0.5, 0.04, toon(0x3F4A5A), { p: [0, h * 0.25, d / 2 + 0.02], to: g });
  for (const sx of [-1, 1]) if (w > 1.4) box(w * 0.26, h * 0.32, 0.04, toon(0xBFE6FF), { p: [sx * w * 0.3, h * 0.36, d / 2 + 0.02], to: g });
  return g;
}

// ---------------------------------------------------------------- scene A: the loading dock (lines 1, 2, 8, 10, 12, 13)
const A = new THREE.Scene(); bright(A); ground(A, 0xDCE0E6);
const wallTexA = canvasTex(1024, 512, (q, w, h) => { q.fillStyle = '#F4F5F7'; q.fillRect(0, 0, w, h); q.fillStyle = '#E6E9EE'; for (let i = 0; i < 16; i++) q.fillRect(0, i * 32, w, 2); });
mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshToonMaterial({ map: wallTexA }), { p: [0, 3, -2.2], to: A });
const shutTex = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#B9C0C9'; q.fillRect(0, 0, w, h); q.fillStyle = '#A3ABB6'; for (let i = 0; i < 20; i++) q.fillRect(0, i * 13, w, 4); });
mesh(new THREE.PlaneGeometry(2.4, 2.2), new THREE.MeshToonMaterial({ map: shutTex }), { p: [-1.5, 1.7, -2.18], to: A });
box(4.2, 0.6, 1.9, toon(0xC9CED6), { p: [-1.7, 0.3, -1.25], to: A }); box(4.2, 0.08, 0.1, toon(0xFFD23F), { p: [-1.7, 0.6, -0.3], to: A });
const manA = new Round({ h: 2.3, cap: true, armR: 260 }); manA.mesh.position.set(-0.3, 0.6, -0.8); A.add(manA.mesh);
const binA = wheelieBin({ pile: 9, seed: 4, s: 0.85 }); binA.position.set(0.5, 0, 0); A.add(binA);
const bottleA = bleachBottle(); A.add(bottleA);
const stream = cyl(0.022, 0.03, 1, new THREE.MeshBasicMaterial({ color: 0xDDF0FF, transparent: true, opacity: 0.7 }), { to: A, cast: false }, 10);
const drops = []; for (let i = 0; i < 5; i++) drops.push(sph(0.035, new THREE.MeshBasicMaterial({ color: 0xDDF0FF, transparent: true, opacity: 0.85 }), { to: A, cast: false }, 10));
const hero = new Pot(1.05); const HP = [0.5, 1.26, 0.14]; A.add(hero.mesh);
const vanA = van(); vanA.position.set(3.4, 0, -0.6); A.add(vanA);
const cratesA = []; for (let i = 0; i < 3; i++) { const c = crate({ seed: 10 + i }); A.add(c); cratesA.push(c); }
const refusedA = crate({ seed: 20 }); A.add(refusedA);
const heroCrate = crate({ fill: false }); A.add(heroCrate);
const vol = new Round({ coat: '#FF7A1A', coatD: '#D95E06', hair: '#2E2420', bun: true, h: 2.1 }); A.add(vol.mesh);
function setA(m) { binA.visible = m !== 'load'; vanA.visible = m === 'load'; cratesA.forEach(c => (c.visible = m === 'load')); refusedA.visible = m === 'load'; heroCrate.visible = m === 'load'; vol.mesh.visible = m === 'load'; manA.mesh.visible = m !== 'load'; bottleA.visible = m !== 'load'; stream.visible = false; drops.forEach(d => (d.visible = false)); }
function pourAt(t, on) {                     // bottle tipped over the hero, stream and drops
  const lidY = hero.mesh.position.y + hero.h * 0.93; bottleA.scale.setScalar(0.85); bottleA.position.set(0.29, lidY + 0.375, 0.1); bottleA.rotation.set(0, 0, -2.25); bottleA.userData.cap.visible = false;
  bottleA.updateMatrixWorld(true); const sp = bottleA.localToWorld(V(0.08, 0.38, 0));
  bottleA.updateMatrixWorld(true); stream.visible = on; stream.position.set(sp.x, (sp.y + lidY) / 2, sp.z); stream.scale.set(1, Math.max(0.01, sp.y - lidY), 1);
  drops.forEach((d, i) => { const u = ((t * 1.4 + i / 5) % 1); d.visible = on; d.position.set(sp.x + (i - 2) * 0.07 + 0.1 * u, lerp(lidY, 0.2, ein(u)), 0.25); d.material.opacity = 0.85 * (1 - u * 0.5); });
}

// ---------------------------------------------------------------- scene B: a back street of store bins (line 3)
const B = new THREE.Scene(); bright(B); ground(B, 0xDADFE5);
for (let i = 0; i < 6; i++) { const wl = box(3.2, 2.6 + (i % 2) * 0.6, 1.2, toon(i % 2 ? 0xEEF0F3 : 0xF6F7F9), { p: [-6 + i * 3.3, 1.3 + (i % 2) * 0.3, -2.4], to: B }); }
const binsB = [], bottlesB = []; for (let i = 0; i < 6; i++) { const b = wheelieBin({ pile: 5, seed: 30 + i, closed: false }); b.position.set(-6 + i * 3.3, 0, -1.2); b.rotation.y = 0.5; B.add(b); binsB.push(b); const bt = bleachBottle(); bt.position.set(-6 + i * 3.3 + 0.15, 1.85, -1.1); bt.rotation.set(0, 0.3, -0.5 - (i % 3) * 0.2); B.add(bt); bottlesB.push(bt); }
const vanB = van(); B.add(vanB);

// ---------------------------------------------------------------- scene C: town hall steps (lines 4, 5, 6)
const C = new THREE.Scene(); bright(C, { pos: [5, 11, 9] }); ground(C, 0xE2E5EA);
box(7, 3.6, 1.6, toon(0xF2F3F5), { p: [0, 0.75 + 1.8, -3.0], to: C }); box(7.4, 0.3, 2.0, toon(0xDADDE2), { p: [0, 0.75 + 3.75, -2.8], to: C });
{ const sh = new THREE.Shape(); sh.moveTo(-3.6, 0); sh.lineTo(3.6, 0); sh.lineTo(0, 1.0); sh.closePath(); mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), toon(0xE6E8EC), { p: [0, 0.75 + 3.9, -2.4], to: C }); }
for (const x of [-2.6, -1.3, 1.3, 2.6]) cyl(0.2, 0.22, 3.0, toon(0xFAFAFB), { p: [x, 0.75 + 1.5, -2.0], to: C }, 18);
box(1.2, 2.0, 0.06, toon(0x3F4A5A), { p: [0, 0.75 + 1.0, -2.18], to: C });
[[0.25, -1.0, 2.6], [0.5, -1.4, 1.8], [0.75, -1.75, 1.1]].forEach(([y, z, d]) => box(7.6, 0.25, d, toon(0xD5D9DF), { p: [0, y - 0.125, z - d / 2 + 1.1], to: C }));
const coun = new Round({ coat: '#7E8796', coatD: '#646D7B', hair: '#4A3B30', h: 2.1, scarf: '#D7262E' }); coun.mesh.position.set(0, 0.75, -1.55); C.add(coun.mesh);
const petTex = canvasTex(320, 400, (q, w, h) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, w, h); q.strokeStyle = INK; q.lineWidth = 10; q.strokeRect(5, 5, w - 10, h - 10); q.fillStyle = INK; q.font = '900 50px Inter'; q.textAlign = 'center'; q.fillText('PETITION', w / 2, 70); q.fillStyle = '#C9CED6'; for (let i = 0; i < 7; i++) q.fillRect(30, 110 + i * 38, 260 - (i % 2) * 50, 14); });
const board = mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshBasicMaterial({ map: petTex }), { p: [0.0, 0.75 + 0.92, -1.3], to: C, cast: false }); board.renderOrder = 7;

// ---------------------------------------------------------------- scene D: the National Assembly hemicycle (line 7)
const D = new THREE.Scene(); D.background = new THREE.Color(0xEDEFF2); lights(D, { pos: [3, 12, 8], span: 9, sunI: 1.7, hemi: 1.35, sky: 0xffffff, ground: 0xa8b0bb });
mesh(new THREE.CircleGeometry(9, 48), toon(0xE4E7EC), { r: [-Math.PI / 2, 0, 0], to: D, cast: false });
const seatPos = []; for (let r = 0; r < 6; r++) { const rad = 2.0 + r * 0.55, n = Math.round(rad * 2.6 * 2.2); for (let i = 0; i < n; i++) { const a = -1.35 + 2.7 * i / (n - 1); seatPos.push([Math.sin(a) * rad, r * 0.26, -Math.cos(a) * rad, a]); } }
const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.22, 0.24), toon(0x5B6B86), seatPos.length);
const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), seatPos.length);
{ const d = new THREE.Object3D(); seatPos.forEach(([x, y, z, a], i) => { d.position.set(x, y + 0.11, z); d.rotation.set(0, -a, 0); d.updateMatrix(); seats.setMatrixAt(i, d.matrix); d.position.set(x, y + 0.3, z); d.updateMatrix(); lamps.setMatrixAt(i, d.matrix); lamps.setColorAt(i, new THREE.Color(0x9AA3AD)); }); }
seats.castShadow = seats.receiveShadow = true; D.add(seats); D.add(lamps);
for (let r = 0; r < 6; r++) { const g = new THREE.RingGeometry(1.75 + r * 0.55, 2.3 + r * 0.55, 48, 1, Math.PI + 0.2, Math.PI - 0.4); mesh(g, toon(0xCDD2D9), { r: [-Math.PI / 2, 0, 0], p: [0, r * 0.26 + 0.005, 0], to: D, cast: false }); }
box(1.6, 0.9, 0.7, toon(0xBFC6CF), { p: [0, 0.45, 0.6], to: D }); box(2.6, 0.5, 0.6, toon(0xD5D9DF), { p: [0, 0.25, 1.3], to: D });
const GREEN = new THREE.Color(0x2FBF5B), GREY = new THREE.Color(0x9AA3AD);

// ---------------------------------------------------------------- scene F: three stores, kiosk to hypermarket (lines 9, 14)
const F = new THREE.Scene(); bright(F); ground(F, 0xDCE0E6);
const kiosk = store(1.1, 1.2, 1.0, 1), mid = store(2.4, 1.7, 1.6, 2), hyper = store(5.0, 3.2, 2.6, 3);
kiosk.position.set(-1.0, 0, 2.6); mid.position.set(0.5, 0, 0); hyper.position.set(1.5, 0, -4.2); F.add(kiosk, mid, hyper);
const crateF = crate({ fill: false }); F.add(crateF); const potF = new Pot(0.7); F.add(potF.mesh);
const coins = []; for (let i = 0; i < 12; i++) coins.push(cyl(0.12, 0.12, 0.03, toon(0xE8B53A), { to: F, r: [Math.PI / 2, 0, 0] }, 18));

// ---------------------------------------------------------------- scene G: a tabletop, the floor plan and the bars (lines 11, 15)
const G = new THREE.Scene(); G.background = new THREE.Color(0xE9ECF0); lights(G, { pos: [3, 11, 6], span: 8, sunI: 1.8, hemi: 1.35, sky: 0xffffff, ground: 0xb0b8c4 });
box(9, 0.2, 7, toon(0xF5F6F8), { p: [0, -0.1, 0], to: G });
const planTex = canvasTex(1024, 1024, (q, w, h) => { q.fillStyle = '#F7F9FB'; q.fillRect(0, 0, w, h); q.strokeStyle = '#E1E6EC'; q.lineWidth = 2; for (let i = 0; i <= 32; i++) { q.beginPath(); q.moveTo(i * 32, 0); q.lineTo(i * 32, h); q.stroke(); q.beginPath(); q.moveTo(0, i * 32); q.lineTo(w, i * 32); q.stroke(); }
  q.strokeStyle = INK; q.lineWidth = 10; q.strokeRect(80, 80, 864, 864); q.fillStyle = '#C9CED6'; for (let r = 0; r < 6; r++) q.fillRect(170, 180 + r * 120, 520, 40); q.fillRect(760, 160, 110, 640);
  q.fillStyle = '#FFFFFF'; q.fillRect(430, 934, 160, 20); q.setLineDash([28, 18]); q.strokeStyle = RED; q.lineWidth = 9; q.strokeRect(110, 380, 560, 540); });
const plan = mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshToonMaterial({ map: planTex }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.01, -0.2], to: G, cast: false });
const rulerTex = canvasTex(1024, 64, (q, w, h) => { q.fillStyle = '#FFD23F'; q.fillRect(0, 0, w, h); q.fillStyle = INK; for (let i = 0; i <= 64; i++) q.fillRect(i * 16, 0, 3, i % 4 ? 18 : 34); });
const ruler = mesh(new THREE.BoxGeometry(4.2, 0.05, 0.22), [toon(0xE0B830), toon(0xE0B830), new THREE.MeshToonMaterial({ map: rulerTex }), toon(0xE0B830), toon(0xE0B830), toon(0xE0B830)], { p: [0, 0.03, 2.05], to: G });
const potG = new Pot(1.0); G.add(potG.mesh); const crateG = crate({ fill: false }); G.add(crateG);
const bar15 = box(0.9, 1, 0.9, toon(0xB9C0C9), { to: G }), bar18 = box(0.9, 1, 0.9, toon(0xD7262E), { to: G });
function setG(m) { plan.visible = ruler.visible = m === 'plan'; crateG.visible = m === 'plan'; bar15.visible = bar18.visible = m === 'bars'; }

// ---------------------------------------------------------------- scene K: the balance (line 16)
const K = new THREE.Scene(); bright(K, { pos: [4, 12, 9] }); ground(K, 0xE2E5EA);
cyl(0.5, 0.7, 0.3, toon(0x9AA3AD), { p: [0, 0.15, 0], to: K }, 24); cyl(0.09, 0.09, 2.2, toon(0x6B7280), { p: [0, 1.25, 0], to: K }, 14);
const beam = new THREE.Group(); beam.position.set(0, 2.35, 0); K.add(beam); box(2.2, 0.12, 0.16, toon(0x6B7280), { to: beam }); sph(0.14, toon(0xD7262E), { to: beam }, 16);
const pans = [-1, 1].map(sx => { const p = new THREE.Group(); beam.add(p); p.position.set(sx * 0.92, 0, 0); const hang = new THREE.Group(); p.add(hang);
  for (const [dx, dz] of [[-0.35, 0], [0.35, 0], [0, 0.3]]) { const L = 0.9; const r = cyl(0.012, 0.012, L, toon(0x6B7280), { p: [dx / 2, -L / 2, dz / 2], to: hang }, 6); r.rotation.set(dz ? -0.3 : 0, 0, -dx * 0.7); }
  cyl(0.44, 0.36, 0.08, toon(0xC9CED6), { p: [0, -0.92, 0], to: hang }, 28); return hang; });
const binK = wheelieBin({ s: 0.34, pile: 4, seed: 41 }); binK.position.set(0, -0.88, 0); pans[0].add(binK);
const crateK = crate({ w: 0.62, d: 0.48, h: 0.3, fill: false }); crateK.position.set(0, -0.88, 0); pans[1].add(crateK);
const potK = new Pot(0.58); K.add(potK.mesh);
const coinsK = []; for (let i = 0; i < 7; i++) coinsK.push(cyl(0.08, 0.08, 0.03, toon(0xE8B53A), { p: [-0.2 + (i % 4) * 0.13, -0.82 + Math.floor(i / 4) * 0.035, 0.2], to: pans[1] }, 16));

// ================================================================ shots
function sDock(t, a) {                  // line 1: frame 0, the bleach over the sealed yogurt
  setA('dock'); hero.mesh.position.set(...HP); pourAt(t, true);
  aim(cam, vlerp(V(0.25, 2.0, 4.4), V(0.3, 2.0, 4.15), ease(seg(t, 0, 3.97))), V(0.22, 2.0, 0)); cam.fov = 38; cam.updateProjectionMatrix();
  manA.draw(t, { armL: 0.3, armR: 2.9, look: [0.8, 0.3], mouth: 'flat', brow: -0.6, blink: blinkAt(t, 0.4) }); manA.face(cam);
  hero.draw(t, { mood: 'alarm', look: [-0.2, -0.9], bleach: clamp(0.25 + t * 0.12) }); hero.face(cam);
  paint(A, cam, a);
  tape('SEALED YOGURT,', W / 2, 240, { size: 58 }); tape('POURED WITH BLEACH', W / 2, 336, { size: 58, rot: 0.015 });
  dramatized();
}
function sStillGood(t, a) {             // line 2: close on the hero, still good, legal
  setA('dock'); hero.mesh.position.set(...HP); pourAt(t, t < T(2, 'ruining'));
  aim(cam, vlerp(V(0.62, 1.85, 2.6), V(0.56, 1.82, 2.3), ease(seg(t, 3.97, 9.0))), V(0.5, 1.75, 0.14)); cam.fov = 38; cam.updateProjectionMatrix();
  manA.draw(t, { armL: 0.3, armR: 2.9, look: [0.8, 0.3], mouth: 'flat', blink: blinkAt(t, 0.4) }); manA.face(cam);
  hero.draw(t, { mood: t < T(2, 'good') ? 'worry' : (t < T(2, 'ruining') ? 'smile' : 'worry'), look: [0.4, -0.3], blink: blinkAt(t, 1.1), bleach: 0.7 }); hero.face(cam);
  paint(A, cam, a);
  tag('FRANCE, 2015', W / 2, 300, { scale: pop(t, T(2, 'france') - 0.1), size: 56 });
  tag('STILL GOOD', W / 2 - 170, 1470, { scale: pop(t, T(2, 'good') - 0.1), size: 50, tick: true, rule: GRN });
  stamp('LEGAL', W / 2 + 240, 1460, seg(t, T(2, 'legal') - 0.1, T(2, 'legal') + 0.2), { size: 70, color: '#2B3A67', rot: -0.1, fill: 'rgba(255,255,255,0.9)' });
  dramatized();
}
function sStreet(t, a) {                // line 3: frequent, charities get none
  const u = ease(seg(t, 9.0, 13.4));
  aim(cam, vlerp(V(-8.6, 2.5, 3.0), V(-7.4, 2.7, 2.4), u), V(1.0, 1.0, -1.4)); cam.fov = 40; cam.updateProjectionMatrix();
  const vu = seg(t, T(3, 'food') - 0.5, 13.4); vanB.position.set(lerp(-7.5, 7, vu), 0, 0.3); vanB.visible = vu > 0 && vu < 1;
  paint(B, cam, a);
  paper(W / 2 + 140, 430, 430, 300, { scale: pop(t, T(3, 'report') - 0.1, 0.3), title: ['REPORT TO', 'PARLIAMENT, 2015'], ts: 40, lines: 2, rot: 0.04 });
  stamp('FREQUENT', W / 2 + 140, 480, seg(t, T(3, 'frequent') - 0.05, T(3, 'frequent') + 0.25), { size: 64 });
  if (vanB.visible) { const [vx, vy] = project(vanB.position.clone().add(V(0.2, 2.2, 0)), cam); tag('FOOD CHARITIES: NONE', clamp(vx, 330, 750), clamp(vy, 720, 1100), { scale: pop(t, T(3, 'none') - 0.15), size: 44 }); }
}
function sHall(t, a) {                  // lines 4 to 6: the councillor, the petition, the signatures
  const talk = t >= T(5, 'give') - 0.05 && t < 19.4;
  let cp, lk;
  if (t < 15.98) { const u = ease(seg(t, 13.4, 15.98)); cp = vlerp(V(1.2, 1.7, 4.4), V(0.6, 1.8, 3.4), u); lk = V(0, 1.55, -1.5); }
  else if (t < 19.38) { const u = ease(seg(t, 15.98, 19.38)); cp = vlerp(V(0.45, 1.95, 1.6), V(0.35, 1.95, 1.35), u); lk = V(0, 1.72, -1.5); }
  else { const u = ease(seg(t, 19.38, 22.02)); cp = vlerp(V(-0.4, 2.2, 3.8), V(-1.2, 2.6, 5.4), u); lk = V(0, 1.4, -1.4); }
  aim(cam, cp, lk); cam.fov = 38; cam.updateProjectionMatrix();
  coun.draw(t, { mouth: talk ? 'talk' : 'smile', armL: 0.9, armR: 0.9, look: talk ? [0, 0.1] : [0.3, 0], blink: blinkAt(t, 0.7) }); coun.face(cam);
  board.position.set(0, 0.75 + 0.6, -1.3); board.lookAt(cam.position);
  paint(C, cam, a);
  const sk = ease(seg(t, T(5, 'every') - 0.3, 21.8)); if (sk > 0) { const [bx, by] = project(V(0, 1.0, -1.25), cam); const y1 = lerp(by, 1880, sk);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(bx - 120 + 10, by, 240, y1 - by); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx - 120, by, 240, y1 - by); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(bx - 120, by, 240, y1 - by);
    ctx.strokeStyle = '#2B3A67'; ctx.lineWidth = 3; for (let yy = by + 30; yy < y1 - 10; yy += 26) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const px = bx - 95 + i * 14 + ((yy * 7) % 23), py = yy + 5 * Math.sin(i * 1.7 + yy); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } ctx.restore(); }
  if (t < 15.98) tag('A LOCAL COUNCILLOR', W / 2, 300, { scale: pop(t, T(4, 'councillor') - 0.1), size: 50 });
  if (talk) chip('PARAPHRASED FROM HIS PETITION', 56, 1500);
  if (t >= 19.38) { const k = seg(t, T(6, 'over') - 0.05, T(6, 'sign')); const n = Math.round(lerp(0, 200000, eout(k)));
    tape(`${n.toLocaleString('en-US')}+`, W / 2, 330, { size: 100 }); tag('SIGNATURES', W / 2, 470, { scale: pop(t, T(6, 'people') - 0.1), size: 50 }); }
  dramatized(0.8);
}
function sVote(t, a) {                  // line 7: the vote, unanimous
  const u = ease(seg(t, 22.02, 25.8)); aim(cam, vlerp(V(0, 8.2, 7.2), V(0, 7.0, 6.0), u), V(0, 0.3, -2.0)); cam.fov = 40; cam.updateProjectionMatrix();
  const k = seg(t, T(7, 'votes') - 0.1, T(7, 'unanimous') + 0.2);
  seatPos.forEach((s, i) => { const on = ((i * 0.6180339) % 1) < k; lamps.setColorAt(i, on ? GREEN : GREY); }); lamps.instanceColor.needsUpdate = true;
  paint(D, cam, a);
  tag('NATIONAL ASSEMBLY', W / 2, 300, { scale: pop(t, T(7, 'national') - 0.1), size: 52 });
  tag('DECEMBER 2015', W / 2, 420, { scale: pop(t, T(7, 'december') - 0.1), size: 46 });
  stamp('UNANIMOUS', W / 2, 1460, seg(t, T(7, 'unanimous') - 0.05, T(7, 'unanimous') + 0.25), { size: 84, color: GRN, rot: -0.06, fill: 'rgba(255,255,255,0.9)' });
}
function sBan(t, a) {                   // line 8: February 2016, the ban
  setA('dock'); hero.mesh.position.set(...HP); pourAt(t, false);
  const bk = ease(seg(t, T(8, 'bans') - 0.2, T(8, 'bans') + 0.6)); bottleA.rotation.set(0, 0, lerp(-2.25, -0.3, bk)); bottleA.position.y += bk * 0.2; bottleA.updateMatrixWorld(true);
  const u = ease(seg(t, 25.8, 31.34)); aim(cam, vlerp(V(-0.9, 1.7, 4.0), V(-0.5, 1.9, 3.5), u), V(0.25, 2.0, 0)); cam.fov = 40; cam.updateProjectionMatrix();
  manA.draw(t, { armL: 0.3, armR: 2.9, look: [0.6, -0.2], mouth: t > T(8, 'bans') ? 'o' : 'flat', brow: 0.6, blink: blinkAt(t, 0.4) }); manA.face(cam);
  hero.draw(t, { mood: t > T(8, 'still') - 0.1 ? 'grin' : 'smile', look: [-0.6, -0.4], blink: blinkAt(t, 0.9), bleach: 0.45 }); hero.face(cam);
  paint(A, cam, a);
  const fk = seg(t, 25.8, T(8, 'february')); const month = fk < 0.5 ? 'DEC 2015' : (fk < 0.95 ? 'JAN 2016' : 'FEB 2016');
  paper(W / 2 - 160, 330, 440, 230, { title: [month], ts: 96, lines: 0, rot: lerp(0.08, -0.03, fk), scale: t > T(8, 'france') + 0.3 ? 1 - ease(seg(t, T(8, 'france') + 0.3, T(8, 'france') + 0.6)) : 1 });
  const [bx, by] = project(bottleA.localToWorld(V(0, 0, 0)), cam);
  stamp('BANNED', clamp(bx - 40, 260, 820), clamp(by + 40, 380, 1060), seg(t, T(8, 'bans') - 0.05, T(8, 'bans') + 0.25), { size: 96, fill: 'rgba(255,255,255,0.88)' });
  tag('STILL FIT TO EAT', W / 2, 1470, { scale: pop(t, T(8, 'still') - 0.1), size: 50, tick: true, rule: GRN });
}
function sSizes(t, a) {                 // line 9: any food store, any size
  kiosk.visible = mid.visible = true; crateF.visible = false; potF.mesh.visible = false; coins.forEach(c => (c.visible = false));
  const u = ease(seg(t, 31.34, 33.41)); aim(cam, vlerp(V(-0.9, 3.0, 11.4), V(-0.5, 3.3, 10.8), u), V(1.0, 1.4, -1.6)); cam.fov = 44; cam.updateProjectionMatrix();
  paint(F, cam, a);
  [[kiosk, 1.55, T(9, 'any')], [mid, 2.15, T(9, 'store')], [hyper, 3.7, T(9, 'size') - 0.3]].forEach(([s, h, tt0]) => { const [x, y] = project(s.position.clone().add(V(0, h, 0)), cam); stamp('BANNED', clamp(x, 160, 920), clamp(y, 560, 1100), seg(t, tt0 - 0.05, tt0 + 0.2), { size: 44, fill: 'rgba(255,255,255,0.9)' }); });
  tape('ANY SIZE', W / 2, 330, { size: 92, scale: pop(t, T(9, 'size') - 0.1) });
}
function sHop(t, a) {                   // line 10: the hero hops out, the route starts
  setA('dock'); pourAt(t, false); bottleA.rotation.set(0, 0, -0.3); bottleA.position.y += 0.2;
  const k = seg(t, 33.5, 34.6), j = Math.sin(clamp(k) * Math.PI);
  hero.mesh.position.set(lerp(HP[0], 1.5, ease(k)), lerp(HP[1], 0.0, ease(k)) + j * 0.9, lerp(HP[2], 0.6, k));
  const cu = ease(seg(t, 33.41, 35.32)); aim(cam, vlerp(V(0.8, 1.9, 4.4), V(1.5, 1.1, 4.0), cu), vlerp(V(0.7, 1.35, 0), V(1.45, 0.3, 0.5), cu)); cam.fov = 40; cam.updateProjectionMatrix();
  manA.draw(t, { armL: 0.3, armR: 2.9, look: [0.9, 0.2], mouth: 'o', brow: 0.6, blink: 0 }); manA.face(cam);
  hero.draw(t, { mood: 'grin', look: [0.8, 0], blink: blinkAt(t, 0.3), bleach: 0.3 }); hero.face(cam);
  paint(A, cam, a);
  const [hx, hy] = project(hero.mesh.position.clone().add(V(0, 0.15, 0)), cam); routeDots([[hx, hy], [hx + 160, hy + 10], [W + 40, hy - 40]], seg(t, 34.4, 35.3));
  tape('WHERE IT GOES NOW', W / 2, 320, { size: 70, scale: pop(t, T(10, 'goes') - 0.1) });
}
function sPlan(t, a) {                  // line 11: over 400 m2, a donation agreement with a charity
  setG('plan'); const u = ease(seg(t, 35.32, 40.14));
  aim(cam, vlerp(V(0.3, 2.6, 3.7), V(0.6, 2.3, 3.4), u), V(0.6, 0.4, 0.4)); cam.fov = 42; cam.updateProjectionMatrix();
  const ck = ease(seg(t, T(11, 'charity') - 0.5, T(11, 'charity') + 0.1)); crateG.position.set(lerp(3.5, 1.4, ck), 0, 0.8); crateG.rotation.y = -0.2;
  const hk = seg(t, T(11, 'charity') + 0.05, T(11, 'charity') + 0.55); potG.mesh.position.set(lerp(0.3, 1.4, ease(hk)), lerp(0, 0.1, hk) + Math.sin(hk * Math.PI) * 0.35, 0.8);
  potG.draw(t, { mood: hk > 0 ? 'grin' : 'smile', look: [0.7, 0.2], blink: blinkAt(t, 0.6), bleach: 0.2 }); potG.face(cam);
  paint(G, cam, a);
  tape('400 m²', 250, 1450, { size: 64, scale: pop(t, T(11, 'four') - 0.1), bg: '#FFFFFF', color: RED });
  tag('OVER 400 m²: MUST OFFER', W / 2, 300, { scale: pop(t, T(11, 'must') - 0.1), size: 46 });
  paper(W / 2 - 110, 480, 500, 240, { scale: pop(t, T(11, 'donation') - 0.15, 0.3), title: ['DONATION AGREEMENT'], ts: 40, lines: 2, sign: seg(t, T(11, 'agreement'), T(11, 'charity') + 0.4), rot: -0.03 });
  const [cx2, cy2] = project(V(1.4, 0.45, 0.8), cam); if (t > T(11, 'charity') - 0.1) tag('FOOD CHARITY', clamp(cx2, 300, 780), 1440, { scale: pop(t, T(11, 'charity') - 0.1), size: 42 });
  const [px, py] = project(V(0.3, 0.5, 0.8), cam); routeDots([[px, py], [cx2, cy2]], seg(t, T(11, 'charity') - 0.4, T(11, 'charity') + 0.3));
}
function sLoad(t, a) {                  // line 12: pickup, refusal, the slip
  setA('load'); vanA.position.set(3.3, 0, -0.6);
  cratesA.forEach((c, i) => { const k = ease(seg(t, 40.3 + i * 0.5, 41.0 + i * 0.5)); c.position.set(lerp(0.1, 2.05, k), lerp(0.6, 0.62 + (i % 2) * 0.43, k) + Math.sin(k * Math.PI) * 0.25, lerp(-0.85, -0.6 + (i - 1) * 0.3, k)); });
  refusedA.position.set(0.45, 0, 0.55); refusedA.rotation.y = 0.2;
  heroCrate.position.set(1.15, 0, 0.6); hero.mesh.position.set(1.15, 0.26, 0.62);
  vol.mesh.position.set(0.0, 0.6, -0.95);
  aim(cam, vlerp(V(1.3, 1.7, 5.6), V(1.35, 1.6, 5.0), ease(seg(t, 40.14, 44.44))), V(1.35, 0.5, -0.2)); cam.fov = 46; cam.updateProjectionMatrix();
  vol.draw(t, { mouth: t > T(12, 'slip') ? 'smile' : 'flat', armL: 0.8, armR: t > T(12, 'slip') - 0.3 ? 1.9 : 0.7, look: [0.6, 0.3], blink: blinkAt(t, 0.2) }); vol.face(cam);
  hero.draw(t, { mood: 'smile', look: [0.5, -0.3], blink: blinkAt(t, 0.8), bleach: 0.2 }); hero.face(cam);
  paint(A, cam, a);
  const [qx, qy] = project(refusedA.position.clone().add(V(0, 0.3, 0)), cam); bigX(qx, qy, seg(t, T(12, 'refuse') - 0.1, T(12, 'refuse') + 0.25), 62);
  if (t > T(12, 'refuse') - 0.1) tag('CAN REFUSE', clamp(qx, 220, 860), clamp(qy - 170, 560, 1100), { scale: pop(t, T(12, 'refuse') - 0.1), size: 42 });
  paper(W / 2 + 120, 400, 360, 220, { scale: pop(t, T(12, 'slip') - 0.15, 0.3), title: ['PICKUP SLIP'], ts: 44, lines: 2, sign: seg(t, T(12, 'proves'), T(12, 'gift') + 0.3), rot: 0.05 });
  const [hx, hy] = project(hero.mesh.position.clone().add(V(0, 0.9, 0)), cam), [vx, vy] = project(vanA.position.clone().add(V(-1.3, 1.2, 0.5)), cam);
  routeDots([[hx, hy], [lerp(hx, vx, 0.5), Math.min(hy, vy) - 60], [vx, vy]], seg(t, 40.4, 41.6));
}
function sDate(t, a) {                  // line 13: use-by, two days left
  setA('load'); vanA.position.set(3.3, 0, -0.6); heroCrate.position.set(1.15, 0, 0.6); hero.mesh.position.set(1.15, 0.26, 0.62); refusedA.position.set(0.45, 0, 0.55);
  cratesA.forEach((c, i) => c.position.set(2.05, 0.62 + (i % 2) * 0.43, -0.6 + (i - 1) * 0.3)); vol.mesh.position.set(0.0, 0.6, -0.95);
  aim(cam, vlerp(V(1.25, 1.0, 3.4), V(1.2, 0.95, 3.1), ease(seg(t, 44.44, 47.76))), V(1.15, 0.74, 0.62)); cam.fov = 38; cam.updateProjectionMatrix();
  vol.draw(t, { mouth: 'smile', armL: 0.5, armR: 0.5, look: [0.4, 0.3], blink: blinkAt(t, 0.2) }); vol.face(cam);
  hero.draw(t, { mood: t > T(13, 'left') ? 'grin' : 'smile', look: [-0.4, -0.6], blink: blinkAt(t, 0.8), bleach: 0.2 }); hero.face(cam);
  paint(A, cam, a);
  tag('USE-BY: 2+ DAYS LEFT', W / 2, 330, { scale: pop(t, T(13, 'two') - 0.1), size: 50, tick: t > T(13, 'left') });
  tag('GENERALLY, AT PICKUP', W / 2, 450, { scale: pop(t, T(13, 'generally') - 0.1), size: 38, rule: '#9AA3AD' });
}
function sTax(t, a) {                   // line 14: eligible gifts, a 60 percent tax cut
  F.updateMatrixWorld(true); kiosk.visible = mid.visible = false;
  crateF.visible = true; potF.mesh.visible = true; crateF.position.set(0.2, 0, 0.6); crateF.rotation.y = 0.3; potF.mesh.position.set(0.2, 0.14, 0.62);
  const u = ease(seg(t, 47.76, 51.87)); aim(cam, vlerp(V(-0.6, 1.0, 4.0), V(-0.4, 1.15, 4.5), u), V(0.7, 0.5, -1.2)); cam.fov = 42; cam.updateProjectionMatrix();
  const door = hyper.localToWorld(V(0, 0.8, 1.25)); coins.forEach((c, i) => { const k = seg(t, T(14, 'sixty') - 0.4 + i * 0.12, T(14, 'sixty') + 0.4 + i * 0.12); c.visible = k > 0 && k < 1; const p0 = V(0.2 + (i % 3) * 0.1, 0.5, 0.6), p = vlerp(p0, door, ease(k)); p.y += Math.sin(k * Math.PI) * 1.4; c.position.copy(p); c.rotation.set(Math.PI / 2 + t * 6 + i, 0, 0); });
  potF.draw(t, { mood: 'grin', look: [0.8, -0.3], blink: blinkAt(t, 0.5), bleach: 0.2 }); potF.face(cam);
  paint(F, cam, a);
  tag('ELIGIBLE GIFTS', W / 2, 300, { scale: pop(t, T(14, 'eligible') - 0.1), size: 50 });
  tape('60% TAX CUT', W / 2, 430, { size: 96, scale: pop(t, T(14, 'sixty') - 0.1) });
  tag("OF THE FOOD'S VALUE", W / 2, 1470, { scale: pop(t, T(14, 'value') - 0.15), size: 42 });
}
function sBars(t, a) {                  // line 15: food bank pickups 2015 to 2018
  setG('bars'); const S = 0.032, h15 = 39.057 * S, h18 = 48.021 * S;
  const g1 = ease(seg(t, 51.87, 52.5)), g2 = ease(seg(t, T(15, 'warehouses') - 0.3, T(15, 'quarter') + 0.2)), hop = seg(t, T(15, 'rose') - 0.2, T(15, 'rose') + 0.4);
  bar15.scale.set(1, Math.max(0.001, h15 * g1), 1); bar15.position.set(-0.6, h15 * g1 / 2, 0); bar18.scale.set(1, Math.max(0.001, h18 * g2), 1); bar18.position.set(0.6, h18 * g2 / 2, 0); bar18.visible = g2 > 0.01;
  potG.mesh.position.set(lerp(-0.6, 0.6, ease(hop)), lerp(h15 * g1, h18 * g2, ease(hop)) + Math.sin(hop * Math.PI) * 0.5, 0.1);
  aim(cam, vlerp(V(0.1, 1.5, 5.3), V(0.0, 1.45, 5.0), ease(seg(t, 51.87, 57.1))), V(0.05, 1.1, 0)); cam.fov = 40; cam.updateProjectionMatrix();
  potG.draw(t, { mood: g2 > 0.9 ? 'grin' : 'smile', look: [-0.6, -0.2], blink: blinkAt(t, 0.6), bleach: 0.2 }); potG.face(cam);
  paint(G, cam, a);
  tag('FOOD BANK PICKUPS', 330, 300, { size: 44 }); tag('STORES + WAREHOUSES', 330, 395, { size: 34, rule: '#9AA3AD', scale: pop(t, T(15, 'warehouses') - 0.15) });
  const [ax, ay] = project(V(-0.6, h15 * g1 * 0.8, 0.46), cam), [bx, by] = project(V(0.6, h18 * g2 * 0.8, 0.46), cam);
  if (g1 > 0.05) tag('2015: 39,057 t', ax, Math.min(ay, 1110), { size: 36, scale: clamp(g1 * 1.5) });
  if (g2 > 0.05) tag('2018: 48,021 t', bx, Math.min(by, 1110), { size: 36, scale: clamp(g2 * 1.5) });
  stamp('+23%', W / 2, 1460, seg(t, T(15, 'quarter') - 0.05, T(15, 'quarter') + 0.25), { size: 80, color: GRN, rot: -0.08, fill: 'rgba(255,255,255,0.9)' });
}
function sBalance(t, a) {               // line 16 and the end stamp
  const k = ease(seg(t, T(16, 'giving') - 0.1, T(16, 'pays') + 0.4)); beam.rotation.z = lerp(0, -0.32, k);
  pans.forEach(p => { p.rotation.z = -beam.rotation.z; }); K.updateMatrixWorld(true);
  potK.mesh.position.copy(crateK.localToWorld(V(0, 0.1, 0.02)));
  aim(cam, vlerp(V(0, 1.9, 6.9), V(0, 1.85, 6.5), ease(seg(t, 57.1, 61.0))), V(0, 1.55, 0)); cam.fov = 44; cam.updateProjectionMatrix();
  potK.draw(t, { mood: k > 0.5 ? 'grin' : 'smile', look: [-0.5, 0], blink: blinkAt(t, 0.4), bleach: 0.2 }); potK.face(cam);
  paint(K, cam, a);
  const [lx, ly] = project(binK.localToWorld(V(0, 3.4, 0)), cam), [rx, ry] = project(crateK.localToWorld(V(0, 3.3, 0)), cam);
  tag('THROWN OUT', clamp(lx, 250, 830), clamp(ly, 300, 1080), { scale: pop(t, T(16, 'throwing') - 0.15), size: 44 });
  tag('GIVEN AWAY', clamp(rx, 250, 830), clamp(ry, 300, 1080), { scale: pop(t, T(16, 'giving') - 0.1), size: 44, rule: GRN });
  const e = seg(t, 61.0, 61.9); if (e > 0) {
    ctx.save(); ctx.globalAlpha = 0.86 * clamp(e * 2); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
    routeDots(pts, e, { r: 11, gap: 40 });
    stamp('WHERE IT GOES', W / 2, 760, seg(t, 61.55, 61.9), { size: 92, rot: -0.08 });
    const nk = pop(t, 62.0, 0.3); if (nk > 0) { tag('NEXT: A SUBWAY CAR,', W / 2, 1180, { scale: nk, size: 46 }); tag('DROPPED INTO THE SEA', W / 2, 1290, { scale: nk, size: 46 }); }
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, sDock], [3.97, sStillGood], [9.0, sStreet], [13.4, sHall], [22.02, sVote], [25.8, sBan], [31.34, sSizes], [33.41, sHop], [35.32, sPlan], [40.14, sLoad], [44.44, sDate], [47.76, sTax], [51.87, sBars], [57.1, sBalance]];
const CUTS = [3.97, 9.0, 13.4, 15.98, 19.38, 22.02, 25.8, 31.34, 33.41, 35.32, 40.14, 44.44, 47.76, 51.87, 57.1];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t, 1);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.22);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
