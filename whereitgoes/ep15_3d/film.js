// Where It Goes 15 (3D): the burned life savings mailed to Room 344A (scenario WIG-B3). Dramatized composite, facts from the BEP.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, project, label, setCaptions, finish, paint, camera, aim, canvasTex } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 2.9) < 0.12 ? 1 : 0);
const INK = '#1b1b2f', RED = '#D7262E', YEL = '#FFD23F';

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
  const w = ctx.measureText(text).width + size * 0.9, h = size * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = o.bg ?? '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = o.rule ?? RED; ctx.fillRect(-w / 2, -h / 2, 14, h);
  ctx.fillStyle = o.color ?? '#111'; ctx.fillText(text, 7, size * 0.04); ctx.restore();
}
function stamp(text, x, y, k, o = {}) {       // red rubber stamp slamming in
  if (k <= 0) return; const s = lerp(1.9, 1, eout(clamp(k * 1.6))), a = clamp(k * 3), size = o.size ?? 92;
  ctx.save(); ctx.globalAlpha = a * (o.a ?? 1); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.7, h = size * 1.45; ctx.strokeStyle = o.color ?? RED; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED; ctx.fillText(text, 0, size * 0.05); ctx.restore();
}
function dramatized(a = 1) { ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(17,17,17,0.55)'; ctx.beginPath(); ctx.roundRect(56, 1540, 206, 46, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText('DRAMATIZED', 74, 1573); ctx.restore(); }
function routeDots(pts, k, o = {}) {           // the dotted route line in screen space (signature)
  if (k <= 0 || pts.length < 2) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  const stop = L * k, gap = o.gap ?? 34; ctx.save(); ctx.fillStyle = o.color ?? RED; ctx.globalAlpha = o.a ?? 1;
  let acc = 0, next = 0;
  for (let i = 1; i < pts.length && acc < stop; i++) { const d = seglen[i - 1]; while (next <= acc + d && next <= stop) { const u = (next - acc) / d; ctx.beginPath(); ctx.arc(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), o.r ?? 9, 0, 7); ctx.fill(); next += gap; } acc += d; }
  ctx.restore();
}

// ---------------------------------------------------------------- the hero: a banknote with a face (no portrait, no real design)
function notePath(g, w, h, o, inset) {          // ragged burnt outline, or a clean cut
  const r = rnd(o.seed ?? 5), N = 140, pts = [];
  const per = 2 * (w + h);
  const noise = []; for (let i = 0; i < N; i++) noise.push(r()); const sm = noise.map((_, i) => (noise[i] + noise[(i + 1) % N] + noise[(i + N - 1) % N]) / 3);
  for (let i = 0; i < N; i++) {
    let d = i / N * per, x, y, nx, ny;
    if (d < w) { x = d; y = 0; nx = 0; ny = 1; } else if (d < w + h) { x = w; y = d - w; nx = -1; ny = 0; } else if (d < 2 * w + h) { x = w - (d - w - h); y = h; nx = 0; ny = -1; } else { x = 0; y = h - (d - 2 * w - h); nx = 1; ny = 0; }
    const dep = inset + (o.burn ?? 0) * (10 + sm[i] * 46);
    x += nx * dep; y += ny * dep;
    const mx = w * (1 - (o.missing ?? 0));
    if ((o.missing ?? 0) > 0 && x > mx) x = mx - sm[i] * 34 - inset;
    if ((o.cut ?? 0) > 0) x = Math.min(x, w * (1 - o.cut) - inset);
    pts.push([x, y]);
  }
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
}
function drawNote(g, w, h, o = {}, t = 0) {
  g.clearRect(0, 0, w, h); const pad = 14; g.save(); g.translate(pad, pad); const nw = w - 2 * pad, nh = h - 2 * pad;
  const charred = (o.burn ?? 0) > 0 || (o.missing ?? 0) > 0;
  if (charred) { notePath(g, nw, nh, o, 0); g.fillStyle = '#16110e'; g.fill(); }
  g.save(); notePath(g, nw, nh, o, charred ? 9 : 0); g.clip();
  const gray = o.gray ?? 0; const base = gray ? '#B9BDB6' : '#B9D8AE', dark = gray ? '#6E7470' : '#3E7A4B';
  g.fillStyle = base; g.fillRect(0, 0, nw, nh);
  g.strokeStyle = dark; g.lineWidth = 8; g.strokeRect(14, 14, nw - 28, nh - 28); g.lineWidth = 3; g.strokeRect(26, 26, nw - 52, nh - 52);
  g.fillStyle = dark; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('$', 62, 66); g.fillText('$', nw - 62, nh - 62); g.font = '900 40px Inter'; g.fillText('$', nw - 62, 62); g.fillText('$', 62, nh - 62);
  for (let k = 0; k < 7; k++) { g.globalAlpha = 0.18; g.beginPath(); g.arc(nw / 2, nh / 2, 60 + k * 18, 0, 7); g.stroke(); } g.globalAlpha = 1;
  const th = o.thread ?? 0; g.fillStyle = th > 0 ? `rgba(255,70,60,${0.35 + 0.65 * th})` : 'rgba(62,122,75,0.35)'; g.fillRect(nw * 0.32, 0, 10, nh);
  if (th > 0) { g.shadowColor = '#FF5A3C'; g.shadowBlur = 30 * th; g.fillRect(nw * 0.32, 0, 10, nh); g.shadowBlur = 0; }
  // the oval: a face instead of a portrait
  const cx = nw / 2, cy = nh / 2; g.fillStyle = gray ? '#DADDD6' : '#F2EBD3'; g.beginPath(); g.ellipse(cx, cy, 78, 92, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = dark; g.stroke();
  if (o.face !== false) {
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; const m = o.mood ?? 'smile', bl = o.blink ?? 0, lk = o.look ?? [0, 0];
    [-1, 1].forEach(sx => { const ex = cx + sx * 30, ey = cy - 14;
      if (bl) { g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 14, ey); g.quadraticCurveTo(ex, ey + 10, ex + 14, ey); g.stroke(); }
      else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 17, 20, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 7, ey + lk[1] * 6, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 7 + 3, ey + lk[1] * 6 - 4, 3, 0, 7); g.fill(); }
      g.lineWidth = 6; g.beginPath(); const br = m === 'worry' || m === 'o' ? 1 : (m === 'grin' ? -0.4 : 0); g.moveTo(ex - 16, ey - 30 - br * 7 * -sx); g.lineTo(ex + 16, ey - 30 + br * 7 * -sx); g.stroke(); });
    g.lineWidth = 6; g.beginPath(); const my = cy + 36;
    if (m === 'grin') { g.moveTo(cx - 26, my - 8); g.quadraticCurveTo(cx, my + 26, cx + 26, my - 8); g.closePath(); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (m === 'o') { g.ellipse(cx, my, 11, 15, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (m === 'worry') { g.arc(cx, my + 18, 20, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else { g.arc(cx, my - 14, 22, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
    g.fillStyle = 'rgba(255,120,110,0.4)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 50, cy + 22, 13, 8, 0, 0, 7); g.fill(); });
  }
  if ((o.soot ?? 0) > 0) { const r = rnd(o.seed ?? 5); g.fillStyle = `rgba(20,14,10,${0.35 * o.soot})`; for (let k = 0; k < 18; k++) { g.beginPath(); g.arc(r() * nw, r() * nh, 10 + r() * 40, 0, 7); g.fill(); } }
  g.restore();
  if (charred && (o.ember ?? 0) > 0) { notePath(g, nw, nh, o, 9); g.strokeStyle = `rgba(255,120,40,${o.ember * (0.6 + 0.4 * Math.sin(t * 9))})`; g.lineWidth = 4; g.stroke(); }
  g.restore();
}
class Note {                                    // a note card in 3D, redrawn when its look changes
  constructor(wd = 1.6, o = {}) {
    this.c = document.createElement('canvas'); this.c.width = 620; this.c.height = 286; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * 286 / 620), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide }));
    this.mesh.renderOrder = 6; this.o = o; this.key = '';
  }
  draw(t, o = {}) { const p = Object.assign({}, this.o, o); const k = JSON.stringify(p) + (p.ember ? Math.floor(t * 12) : ''); if (k === this.key) return; this.key = k; drawNote(this.g, 620, 286, p, t); this.tex.needsUpdate = true; }
}

// ---------------------------------------------------------------- small round people (Where It Goes cast: round workers in orange)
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
    // feet, arms, round body
    [-1, 1].forEach(sx => sh('#2B3A67', () => g.ellipse(cx + sx * 56 + j(), 600 - Math.max(0, (s.hop ?? 0)) * 60, 44, 24, 0, 0, 7), 8));
    const arm = (sx, a) => { const x0 = cx + sx * 118, y0 = by - 40, L = 96, x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.lineWidth = 28; g.strokeStyle = o.coat; g.stroke(); g.strokeStyle = INK; sh(o.face, () => g.arc(x1, y1, 21, 0, 7), 8); };
    arm(-1, s.armL ?? 0.35); arm(1, s.armR ?? 0.35);
    sh(o.coat, () => g.ellipse(cx + j() * 0.5, by, 140, 150, 0, 0, 7));
    if (o.apron) { sh('#FFFFFF', () => g.roundRect(cx - 70, by - 40, 140, 160, 30), 7); }
    g.fillStyle = o.coatD; g.beginPath(); g.ellipse(cx, by + 120, 110, 22, 0, 0, 7); g.fill();
    // head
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
function flakes(n, rad, seed, o = {}) {        // black paper flakes in a heap (instanced)
  const geo = new THREE.CircleGeometry(0.07, 5); const m = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ gradientMap: undefined, color: 0xffffff, side: THREE.DoubleSide }), n);
  const r = rnd(seed), d = new THREE.Object3D(), col = new THREE.Color(); m.userData.base = [];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, rr = Math.sqrt(r()) * rad, y = (o.heap ?? 0.12) * (1 - rr / rad) * r();
    d.position.set(Math.cos(a) * rr * (o.sx ?? 1), 0.01 + y, Math.sin(a) * rr * (o.sz ?? 1)); d.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.9, (r() - 0.5) * 0.9, r() * 6.28); const s = 0.6 + r() * 1.3; d.scale.set(s, s * (0.5 + r() * 0.6), s);
    d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.userData.base.push(d.position.clone());
    const k = r(); col.set(k < 0.18 ? 0x4b5a48 : (k < 0.3 ? 0x3a3330 : 0x161312)); m.setColorAt(i, col);
  }
  m.castShadow = true; m.receiveShadow = true; return m;
}
function shoebox(o = {}) {
  const g = new THREE.Group(), c = toon(o.color ?? 0xD2AE84), w = o.w ?? 1.5, d = o.d ?? 0.95, h = o.h ?? 0.45, th = 0.04;
  box(w, th, d, c, { p: [0, th / 2, 0], to: g }); box(w, h, th, c, { p: [0, h / 2, d / 2], to: g }); box(w, h, th, c, { p: [0, h / 2, -d / 2], to: g });
  box(th, h, d, c, { p: [w / 2, h / 2, 0], to: g }); box(th, h, d, c, { p: [-w / 2, h / 2, 0], to: g });
  const cot = new THREE.Group(); const r = rnd(o.seed ?? 3); for (let i = 0; i < 26; i++) sph(0.13 + r() * 0.07, toon(0xFFFFFF), { p: [(r() - 0.5) * (w - 0.3), h * 0.45 + r() * 0.06, (r() - 0.5) * (d - 0.3)], s: [1, 0.55, 1], to: cot }, 10);
  g.add(cot); g.userData.cotton = cot;
  const lid = new THREE.Group(); box(w + 0.06, 0.05, d + 0.06, toon(o.lid ?? 0xC49A6C), { p: [0, 0, d / 2 + 0.03], to: lid }); box(w + 0.06, 0.16, 0.04, toon(o.lid ?? 0xC49A6C), { p: [0, -0.08, d + 0.05], to: lid });
  lid.position.set(0, h, -d / 2); g.add(lid); g.userData.lid = lid; g.userData.h = h;
  if (o.label !== false) {
    const lt = canvasTex(512, 220, (q, W2, H2) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, W2, H2); q.strokeStyle = INK; q.lineWidth = 8; q.strokeRect(6, 6, W2 - 12, H2 - 12); q.fillStyle = RED; q.fillRect(6, 6, 22, H2 - 12);
      q.fillStyle = INK; q.textAlign = 'left'; q.font = '900 64px Inter'; q.fillText('ROOM 344A', 50, 92); q.font = '800 44px Inter'; q.fillText('WASHINGTON, DC', 50, 165); });
    mesh(new THREE.PlaneGeometry(0.86, 0.37), new THREE.MeshBasicMaterial({ map: lt }), { p: [0.18, h * 0.5, d / 2 + 0.025], to: g, cast: false });
  }
  return g;
}
function tin() {
  const g = new THREE.Group(), c = toon(0xA7B0BA), w = 1.3, d = 0.85, h = 0.36, th = 0.035;
  box(w, th, d, c, { p: [0, th / 2, 0], to: g }); box(w, h, th, c, { p: [0, h / 2, d / 2], to: g }); box(w, h, th, c, { p: [0, h / 2, -d / 2], to: g });
  box(th, h, d, c, { p: [w / 2, h / 2, 0], to: g }); box(th, h, d, c, { p: [-w / 2, h / 2, 0], to: g });
  const lid = new THREE.Group(); box(w + 0.05, 0.04, d + 0.05, toon(0x8E98A3), { p: [0, 0, d / 2], to: lid }); lid.position.set(0, h, -d / 2); lid.rotation.x = -2.5; g.add(lid);
  return g;
}
function van() {
  const g = new THREE.Group(); box(2.6, 1.5, 1.4, toon(0xF4F4F2), { p: [0, 1.15, 0], to: g }); box(0.9, 1.0, 1.36, toon(0xF4F4F2), { p: [1.7, 0.9, 0], to: g });
  box(0.5, 0.5, 1.38, toon(0xBFE6FF), { p: [1.92, 1.15, 0], to: g }); box(2.62, 0.16, 1.42, toon(0xD7262E), { p: [0, 0.95, 0], to: g });
  for (const x of [-0.8, 1.6]) for (const s of [-1, 1]) cyl(0.3, 0.3, 0.22, toon(0x23262F), { r: [Math.PI / 2, 0, 0], p: [x, 0.32, s * 0.66], to: g }, 16);
  return g;
}
function bench(scene) {
  const g = new THREE.Group(); box(7, 0.18, 3.0, toon(0xF3F4F6), { p: [0, 1.0, 0], to: g }); box(7, 0.9, 0.1, toon(0xDADDE2), { p: [0, 0.5, 1.3], to: g });
  const lamp = new THREE.Group(); cyl(0.05, 0.05, 1.6, toon(0x6B7280), { p: [0, 0.8, 0], to: lamp }); cyl(0.3, 0.3, 0.06, toon(0x6B7280), { p: [0, 0.02, 0], to: lamp });
  const ring = mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 36), toon(0x9CA3AF), { p: [0.4, 1.55, 0.3], r: [-1.1, 0, 0], to: lamp }); mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: 0xE8F6FF, transparent: true, opacity: 0.35 }), { to: ring, cast: false });
  lamp.position.set(-2.4, 1.09, -0.6); g.add(lamp); g.userData.lamp = lamp;
  scene.add(g); return g;
}
function bright(scene, o = {}) { scene.fog = new THREE.Fog(o.fog ?? 0xeef3f8, o.near ?? 30, o.far ?? 140); skyDome(scene, [[0, '#7fb4e8'], [0.42, '#d8eaf8'], [0.5, '#f4f7fa'], [1, '#f4f7fa']], 300); lights(scene, Object.assign({ pos: [6, 12, 9], span: 14, sunI: 2.2, hemi: 1.25 }, o)); }

// ---------------------------------------------------------------- scene A: the street (line 1)
const A = new THREE.Scene(); bright(A);
mesh(new THREE.PlaneGeometry(200, 200), toon(0xD9DDE2), { r: [-Math.PI / 2, 0, 0], to: A });
for (let i = 0; i < 9; i++) { const h = 5 + (i * 37 % 7); box(4.6, h, 4, toon([0xFFFFFF, 0xE7EAEE, 0xCDD2D9][i % 3]), { p: [-18 + i * 4.8, h / 2, -9], to: A }); for (let k = 0; k < Math.floor(h / 1.6); k++) for (let q = 0; q < 3; q++) box(0.7, 0.8, 0.05, toon(0xA9C7E4), { p: [-19.4 + i * 4.8 + q * 1.4, 1.4 + k * 1.6, -6.97], to: A, cast: false }); }
const dropbox = new THREE.Group(); box(1.3, 1.8, 1.0, toon(0x7E8796), { p: [0, 0.9, 0], to: dropbox }); cyl(0.65, 0.65, 1.0, toon(0x7E8796), { r: [Math.PI / 2, 0, 0], p: [0, 1.8, 0], s: [1, 1, 1], to: dropbox }, 24); box(0.9, 0.1, 0.06, toon(0x2B2F38), { p: [0, 1.6, 0.52], to: dropbox });
{ const mt = canvasTex(256, 96, (q, W2, H2) => { q.fillStyle = '#7E8796'; q.fillRect(0, 0, W2, H2); q.fillStyle = '#fff'; q.font = '900 64px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('MAIL', W2 / 2, H2 / 2 + 4); }); mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ map: mt }), { p: [0, 1.1, 0.51], to: dropbox, cast: false }); }
dropbox.position.set(-1.35, 0, -0.9); A.add(dropbox);
const manA = new Round({ coat: '#5B7BA6', coatD: '#46638B', hair: '#5A4636', h: 2.3 }); manA.mesh.position.set(0.15, 0, -0.45); A.add(manA.mesh);
const boxA = shoebox({ seed: 4 }); A.add(boxA); boxA.userData.lid.visible = false; boxA.scale.setScalar(0.92);
const flA = flakes(170, 0.55, 11, { sx: 1.25, sz: 0.75, heap: 0.18 }); flA.position.set(0, 0.25, 0); boxA.add(flA);
const heroA = new Note(1.5, { burn: 0.75, ember: 1, seed: 7, soot: 0.6 }); heroA.mesh.position.set(-0.05, 0.62, 0.05); heroA.mesh.rotation.set(-0.35, 0, 0.08); boxA.add(heroA.mesh);
const smokeA = []; for (let i = 0; i < 6; i++) smokeA.push(glow(0x8C8C8C, 0.6, { to: boxA, a: 0.0 }));
function sStreet(t, a) {
  const lift = ease(seg(t, 1.3, 3.2));
  boxA.position.set(lerp(0.05, -0.35, lift), lerp(0.42, 0.62, lift), lerp(0.55, 0.35, lift)); boxA.rotation.set(0.22, lerp(0.05, -0.2, lift), 0);
  aim(cam, vlerp(V(0.1, 2.05, 6.0), V(-0.05, 2.0, 5.4), ease(seg(t, 0, 3.25))), V(-0.1, 1.02, 0)); cam.fov = 40; cam.updateProjectionMatrix();
  manA.draw(t, { armL: lerp(0.5, 0.9, lift), armR: 0.5, look: [-0.5, 0.6], mouth: 'flat', brow: -0.5, blink: blinkAt(t, 0.4) }); manA.face(cam);
  heroA.draw(t, { mood: 'worry', look: [0.3, -0.6], blink: blinkAt(t, 1.2) }); heroA.mesh.lookAt(cam.position);
  smokeA.forEach((s, i) => { const u = ((t * 0.5 + i / 6) % 1); s.position.set(-0.3 + i * 0.12, 0.6 + u * 1.4, 0); s.material.opacity = 0.45 * Math.sin(u * Math.PI); s.scale.setScalar(0.3 + u * 0.7); });
  paint(A, cam, a);
  tape('HE MAILED HIS BURNED SAVINGS', W / 2, 300, { size: 60 });
  const [bx, by] = project(boxA.getWorldPosition(new THREE.Vector3()).add(V(0, 0.3, 0)), cam), [mx, my] = project(dropbox.getWorldPosition(new THREE.Vector3()).add(V(0, 1.75, 0.5)), cam);
  routeDots([[bx, by], [lerp(bx, mx, 0.5), by - 60], [mx, my]], seg(t, 2.2, 3.2));
  dramatized();
}

// ---------------------------------------------------------------- scene B: the burned room (lines 2, 7, 8)
const B = new THREE.Scene(); B.background = new THREE.Color(0xEDEFF2); lights(B, { pos: [4, 9, 8], span: 10, sunI: 1.9, hemi: 1.3, sky: 0xffffff, ground: 0x9aa3b0 });
mesh(new THREE.PlaneGeometry(40, 40), toon(0xC9CED6), { r: [-Math.PI / 2, 0, 0], to: B });
const wallTex = canvasTex(1024, 512, () => {});
const wall = mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshToonMaterial({ map: wallTex }), { p: [0, 3, -3], to: B });
function drawWall(mode, t, k = 0) {      // mode 'soot': a burned wall; 'window': the window through the seasons
  const c = wallTex.image, g = c.getContext('2d'); g.fillStyle = '#F7F7F5'; g.fillRect(0, 0, 1024, 512);
  if (mode === 'soot') { const gr = g.createRadialGradient(330, 210, 20, 330, 230, 300); gr.addColorStop(0, 'rgba(24,18,14,0.95)'); gr.addColorStop(0.5, 'rgba(40,32,28,0.6)'); gr.addColorStop(1, 'rgba(40,32,28,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#2B2F38'; g.fillRect(240, 120, 180, 150); g.fillStyle = '#5a5550'; g.fillRect(252, 132, 156, 126); }
  else {
    const wx = 380, wy = 70, ww = 360, wh = 300; const season = k;            // 0 autumn, 1 winter
    const sky = season < 0.5 ? '#BFDDF5' : '#DDE5EC'; g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
    g.fillStyle = season < 0.5 ? '#9CC48A' : '#F4F7FA'; g.fillRect(wx, wy + wh - 60, ww, 60);
    g.strokeStyle = '#6B4A32'; g.lineWidth = 14; g.beginPath(); g.moveTo(wx + 180, wy + wh - 50); g.lineTo(wx + 180, wy + 110); g.moveTo(wx + 180, wy + 170); g.lineTo(wx + 110, wy + 110); g.moveTo(wx + 180, wy + 150); g.lineTo(wx + 260, wy + 95); g.stroke();
    const r = rnd(3); const leaves = Math.max(0, 1 - k * 1.6);
    for (let i = 0; i < 46; i++) { const x = wx + 90 + r() * 180, y = wy + 50 + r() * 110, fall = seg(k, r() * 0.5, r() * 0.5 + 0.35); if (fall >= 1) continue; g.fillStyle = ['#E8883A', '#D7262E', '#F2B541'][i % 3]; g.globalAlpha = leaves > 0 || fall < 1 ? 1 : 0; g.beginPath(); g.ellipse(x + fall * 30, y + fall * (wy + wh - y - 40), 12, 8, i, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (k > 0.55) { g.fillStyle = '#FFFFFF'; for (let i = 0; i < 60; i++) { const x = wx + r() * ww, y = wy + ((r() * wh + t * 60) % wh); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 22; g.strokeRect(wx, wy, ww, wh); g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.lineWidth = 12; g.stroke();
    // calendar
    g.fillStyle = '#FFFFFF'; g.fillRect(800, 120, 150, 180); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(800, 120, 150, 180); g.fillStyle = RED; g.fillRect(800, 120, 150, 46);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']; const m = Math.floor(k * 30);
    g.fillStyle = '#fff'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.fillText(months[m % 12], 875, 156); g.fillStyle = INK; g.font = '900 70px Inter'; g.fillText(String(1 + (m * 7) % 28), 875, 260);
  }
  wallTex.needsUpdate = true;
}
const table = new THREE.Group(); box(3.4, 0.14, 1.9, toon(0xE9E3D8), { p: [0, 1.0, 0], to: table }); for (const x of [-1.5, 1.5]) for (const z of [-0.8, 0.8]) box(0.1, 1.0, 0.1, toon(0xBFB6A6), { p: [x, 0.5, z], to: table });
B.add(table);
const tinB = tin(); tinB.position.set(0.2, 1.07, 0.1); B.add(tinB);
const flB = flakes(150, 0.5, 21, { sx: 1.1, sz: 0.65, heap: 0.15 }); flB.position.set(0, 0.04, 0); tinB.add(flB);
const heroB = new Note(1.0, { burn: 0.75, ember: 0.6, seed: 7, soot: 0.6 }); heroB.mesh.position.set(0, 0.38, 0.05); heroB.mesh.rotation.set(-0.5, 0, -0.06); tinB.add(heroB.mesh);
const manB = new Round({ coat: '#5B7BA6', coatD: '#46638B', hair: '#5A4636', h: 2.2 }); B.add(manB.mesh);
const chair = box(0.9, 0.7, 0.9, toon(0xBFB6A6), { p: [-2.0, 0.35, -0.6], to: B });
const phone = new THREE.Group(); box(0.62, 1.18, 0.06, toon(0x22252D), { to: phone }); const phoneTex = canvasTex(360, 680, () => {}); const phoneScr = mesh(new THREE.PlaneGeometry(0.56, 1.06), new THREE.MeshBasicMaterial({ map: phoneTex }), { p: [0, 0, 0.032], to: phone, cast: false }); B.add(phone);
function drawPhone(k, t) {
  const g = phoneTex.image.getContext('2d'); g.fillStyle = '#F7F8FA'; g.fillRect(0, 0, 360, 680); g.fillStyle = '#2B3A67'; g.fillRect(0, 0, 360, 110); g.fillStyle = '#fff'; g.font = '800 34px Inter'; g.textAlign = 'center'; g.fillText('MY BANK', 180, 70);
  g.fillStyle = INK; g.font = '700 30px Inter'; g.fillText('New deposit', 180, 190);
  const s = eback(clamp(k * 1.4)); g.save(); g.translate(180, 330); g.scale(s, s); g.fillStyle = '#2E9E5B'; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 2); g.lineTo(-8, 28); g.lineTo(38, -26); g.stroke(); g.restore();
  g.fillStyle = INK; g.font = '900 54px Inter'; g.globalAlpha = clamp(k * 2 - 0.4); g.fillText('FULL', 180, 500); g.fillText('AMOUNT', 180, 560); g.globalAlpha = 1; phoneTex.needsUpdate = true;
}
function sRoom(t, a) {                  // line 2: the burned savings
  drawWall('soot', t); manB.mesh.visible = false; phone.visible = false; table.position.set(0, 0, 0); tinB.position.set(0.2, 1.07, 0.1);
  const k = ease(seg(t, 3.25, 8.7));
  aim(cam, vlerp(V(0.9, 3.0, 6.6), V(0.35, 2.45, 3.0), k), vlerp(V(-0.1, 1.55, -1.0), V(0.2, 0.95, 0.1), k)); cam.fov = 40; cam.updateProjectionMatrix();
  const worthless = t > T(2, 'worthless'); heroB.draw(t, { mood: worthless ? 'o' : 'worry', look: [0, -0.4], blink: blinkAt(t, 0.8), gray: worthless ? 1 : 0, ember: 0.6 }); heroB.mesh.rotation.set(-0.5, 0, -0.06);
  const sw = seg(t, T(2, 'sweep') - 0.1, T(2, 'sweep') + 0.6); flB.position.set(sw * 0.08 * Math.sin(t * 30), 0.04, 0);
  paint(B, cam, a);
  tape('EVERY DOLLAR HE SAVED', W / 2, 330, { scale: pop(t, T(2, 'savings') - 0.1), size: 58 });
  if (worthless) { const s = pop(t, T(2, 'worthless')); tag('$0 ?', W / 2, 470, { scale: s, size: 80, color: RED }); }
  dramatized();
}
function sWait(t, a) {                  // line 7: six months to three years
  const k = seg(t, T(7, 'waits') - 0.2, 31.0); drawWall('window', t, k); manB.mesh.visible = true; phone.visible = false;
  tinB.position.set(9, -5, 0); table.position.set(9, -5, 0);
  manB.mesh.position.set(-0.8, 0, -0.9); manB.draw(t, { look: [0.6, -0.5], mouth: 'flat', brow: -0.3, blink: blinkAt(t, 0.2), armL: 0.3, armR: 0.3 });
  aim(cam, vlerp(V(0.3, 2.2, 6.4), V(0.4, 2.3, 5.6), ease(seg(t, 26.95, 31.1))), V(0.35, 1.95, -3)); cam.fov = 42; cam.updateProjectionMatrix(); manB.face(cam);
  paint(B, cam, a);
  const s = pop(t, T(7, 'six') - 0.05); tape('6 TO 36 MONTHS', W / 2, 330, { scale: s, size: 70 });
  dramatized();
}
function sDeposit(t, a) {               // line 8: the reversal
  drawWall('window', t, 1); tinB.position.set(9, -5, 0); table.position.set(9, -5, 0);
  manB.mesh.visible = true; phone.visible = true; const hop = Math.max(0, Math.sin(seg(t, T(8, 'full'), T(8, 'full') + 0.7) * Math.PI));
  manB.mesh.position.set(-0.35, 0, -0.9); manB.draw(t, { look: [0.4, 0.4], mouth: t > T(8, 'full') ? 'grin' : 'o', brow: 0.6, blink: 0, hop, armL: 2.4, armR: t > T(8, 'full') ? 2.8 : 0.4 });
  aim(cam, V(0.3, 2.0, 5.0), V(0.15, 1.6, -0.6)); cam.fov = 40; cam.updateProjectionMatrix(); manB.face(cam);
  phone.position.set(0.5, 2.3 + hop * 0.12, 0.9); phone.scale.setScalar(0.8); phone.rotation.set(-0.05, -0.12, 0.06); drawPhone(seg(t, T(8, 'full') - 0.15, T(8, 'full') + 0.5), t);
  paint(B, cam, a);
  dramatized();
}

// ---------------------------------------------------------------- scene C: packing, top-down (line 3)
const C = new THREE.Scene(); C.background = new THREE.Color(0xE9E3D8); lights(C, { pos: [3, 12, 4], span: 8, sunI: 1.8, hemi: 1.35, sky: 0xffffff, ground: 0xb0a898 });
mesh(new THREE.PlaneGeometry(30, 30), toon(0xEDE7DC), { r: [-Math.PI / 2, 0, 0], to: C });
const heapC = new THREE.Group(); C.add(heapC); const flC = flakes(190, 0.62, 31, { sx: 1.2, sz: 0.8, heap: 0.12 }); heapC.add(flC);
const heroC = new Note(1.05, { burn: 0.75, ember: 0.4, seed: 7, soot: 0.6 }); heroC.mesh.rotation.set(-Math.PI / 2, 0, 0.12); heroC.mesh.position.set(0.05, 0.1, 0.05); heapC.add(heroC.mesh);
const broom = new THREE.Group(); cyl(0.05, 0.05, 3.2, toon(0xC8873A), { r: [0, 0, Math.PI / 2], p: [1.6, 0.35, 0], to: broom }); box(0.5, 0.25, 1.1, toon(0xE2C26A), { p: [0, 0.2, 0], to: broom }); C.add(broom);
const boxC = shoebox({ seed: 9 }); boxC.position.set(-0.3, 0, -2.6); C.add(boxC); boxC.userData.lid.rotation.x = -1.9;
const formTex = canvasTex(400, 520, (q) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, 400, 520); q.fillStyle = INK; q.font = '900 50px Inter'; q.textAlign = 'center'; q.fillText('FORM 5283', 200, 80); q.fillStyle = '#C9CED6'; for (let i = 0; i < 9; i++) q.fillRect(40, 140 + i * 38, 320 - (i % 3) * 50, 14); q.strokeStyle = RED; q.lineWidth = 6; q.strokeRect(40, 470, 140, 30); });
const form = mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshToonMaterial({ map: formTex }), { r: [-Math.PI / 2, 0, -0.1], to: C });
function sPack(t, a) {
  const p = (w) => T(3, w);
  aim(cam, V(0.0, 6.6, 2.2), V(0, 0, 0.35)); cam.fov = 42; cam.updateProjectionMatrix();
  // broom comes in, a red X, it backs off
  const bin = ease(seg(t, 8.75, 9.4)), bout = ein(seg(t, p('fell') + 0.2, p('fell') + 0.8)); broom.position.set(lerp(3.4, 0.95, bin) + bout * 3, 0, 0.3); broom.visible = bout < 1;
  // the heap lifts into the cotton box as it lies, then the form and the lid
  const into = ease(seg(t, p('box') - 0.1, p('found') + 0.15));
  heapC.position.set(lerp(0, -0.1, into), lerp(0.02, 0.34, into) + Math.sin(into * Math.PI) * 0.6, lerp(0.25, -1.2, into));
  const cot = pop(t, p('pack') - 0.1, 0.35); boxC.userData.cotton.scale.setScalar(Math.max(0.01, cot)); boxC.position.set(-0.1, 0, lerp(-3.2, -1.2, ease(seg(t, p('rules') - 0.2, p('rules') + 0.4))));
  const fk = ease(seg(t, p('found') + 0.25, p('found') + 0.6)); form.visible = fk > 0; form.position.set(-0.25, lerp(1.6, 0.5, fk), -1.15);
  boxC.userData.lid.rotation.x = lerp(-1.9, 0, ease(seg(t, 15.2, 15.7)));
  heroC.draw(t, { mood: t > p('found') ? 'smile' : (t > p('fell') ? 'o' : 'worry'), look: [-0.3, -0.5], blink: blinkAt(t, 0.3), ember: 0.4 });
  paint(C, cam, a);
  const [hx, hy] = project(V(0.95 + bout * 3, 0.4, 0.3), cam);
  if (bin > 0.9 && bout < 0.6) { const s = pop(t, p('fell') - 0.15, 0.18); ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s); ctx.strokeStyle = RED; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-110, -110); ctx.lineTo(110, 110); ctx.moveTo(110, -110); ctx.lineTo(-110, 110); ctx.stroke(); ctx.restore(); }
  const step = t >= p('box') - 0.05 ? ['BOX AS FOUND', p('box')] : (t >= p('pack') - 0.05 ? ['PACK IN COTTON', p('pack')] : (t >= p('dont') - 0.05 ? ["DON'T DISTURB", p('dont')] : null));
  if (step) tape(step[0], W / 2, 1460, { scale: pop(t, step[1] - 0.05), size: 70 });
  dramatized();
}

// ---------------------------------------------------------------- scene D: the route map (lines 4 and 9)
const D = new THREE.Scene(); bright(D, { fog: 0xf4f7fa, near: 40, far: 160 });
const mapTex = canvasTex(2048, 2048, (q, W2, H2) => { q.fillStyle = '#F7F9FB'; q.fillRect(0, 0, W2, H2); q.strokeStyle = '#E3E8EE'; q.lineWidth = 3; for (let i = 0; i <= 32; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, H2); q.stroke(); q.beginPath(); q.moveTo(0, i * 64); q.lineTo(W2, i * 64); q.stroke(); }
  q.fillStyle = '#DCE2E9'; q.beginPath(); const r = rnd(4); q.moveTo(200, 700); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; q.lineTo(1024 + Math.cos(a) * (780 + r() * 90), 1024 + Math.sin(a) * (560 + r() * 80)); } q.closePath(); q.fill();
  q.strokeStyle = '#C4CCD6'; q.lineWidth = 6; for (let i = 0; i < 7; i++) { q.beginPath(); q.moveTo(300 + i * 230, 520 + (i % 2) * 60); q.lineTo(360 + i * 220, 1520 - (i % 3) * 80); q.stroke(); } });
mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ map: mapTex }), { r: [-Math.PI / 2, 0, 0], to: D });
const routeP = []; for (let i = 0; i <= 60; i++) { const u = i / 60; routeP.push(V(lerp(-12, 10, u), 0.03, lerp(6, -6, u) + Math.sin(u * Math.PI) * 3.2)); }
const routeDotsM = []; routeP.forEach((p, i) => { if (i % 1 === 0) routeDotsM.push(mesh(new THREE.CircleGeometry(0.16, 14), flat(0xD7262E), { r: [-Math.PI / 2, 0, 0], p: [p.x, 0.04, p.z], to: D, cast: false, recv: false })); });
const townD = new THREE.Group(); box(1.0, 0.8, 1.0, toon(0xFFFFFF), { p: [0, 0.4, 0], to: townD }); cone(0.8, 0.6, toon(0x9AA3AD), { p: [0, 1.1, 0], r: [0, Math.PI / 4, 0], to: townD }, 4); townD.position.set(-12.6, 0, 6.6); D.add(townD);
const bep = new THREE.Group(); box(6, 3.2, 3, toon(0xB9C0C9), { p: [0, 1.6, 0], to: bep }); box(6.4, 0.3, 3.3, toon(0x9AA3AD), { p: [0, 3.3, 0], to: bep });
for (let i = 0; i < 8; i++) cyl(0.16, 0.16, 2.4, toon(0xE4E8EC), { p: [-2.6 + i * 0.75, 1.3, 1.62], to: bep }, 12);
box(0.9, 1.5, 0.08, toon(0x4B5563), { p: [0, 0.75, 1.55], to: bep }); bep.position.set(11.2, 0, -7.0); bep.rotation.y = -0.5; D.add(bep);
const vanD = van(); vanD.scale.setScalar(0.85); D.add(vanD); const boxOnVan = shoebox({ label: false, seed: 5 }); boxOnVan.scale.setScalar(0.62); boxOnVan.position.set(-0.2, 1.92, 0); vanD.add(boxOnVan); boxOnVan.userData.lid.rotation.x = 0;
function routeAt(u) { const f = clamp(u) * 60, i = Math.min(59, Math.floor(f)); return routeP[i].clone().lerp(routeP[i + 1], f - i); }
function sMap(t, a) {                   // line 4: the box rides to Washington
  const u = ease(seg(t, 15.75, 18.45)); const p = routeAt(u), q = routeAt(Math.min(1, u + 0.02));
  vanD.position.copy(p); vanD.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); vanD.visible = true;
  routeDotsM.forEach((m, i) => { m.visible = i / 60 <= u + 0.005; });
  aim(cam, p.clone().add(V(-1.6, 4.4, 5.2)), p.clone().add(V(0.8, 0.6, -1.0))); cam.fov = 44; cam.updateProjectionMatrix();
  paint(D, cam, a);
  const [wx, wy] = project(bep.position.clone().add(V(0, 4.2, 0)), cam); tag('WASHINGTON, DC', clamp(wx, 260, 820), clamp(wy, 300, 1100), { scale: pop(t, T(4, 'washington') - 0.1), size: 50 });
}
function sRouteBack(t, a) {             // line 9: follow the route into the building, Room 344A
  const k = seg(t, 33.9, 37.6), u = ease(k); routeDotsM.forEach(m => { m.visible = true; }); vanD.visible = false;
  const p = routeAt(lerp(0.25, 1, u)); const into = ease(seg(t, 36.6, 39.4));
  const door = bep.localToWorld(V(0, 0.8, 1.6)), front = bep.localToWorld(V(0, 1.6, 7.5));
  const camA = p.clone().add(V(-2.5, 5.0, 5.0)), lookA = p.clone().add(V(2, 0, -2));
  aim(cam, vlerp(camA, vlerp(front, door.clone().add(V(0, 0.4, 0)).lerp(front, 0.25), into), seg(t, 36.0, 39.4)), vlerp(lookA, door, ease(seg(t, 35.8, 37.0)))); cam.fov = 44; cam.updateProjectionMatrix();
  paint(D, cam, a);
  const [dx, dy] = project(door.clone().add(V(0, 1.3, 0)), cam);
  tape('ROOM 344A', clamp(dx, 280, 800), clamp(dy, 340, 1000), { scale: pop(t, T(9, 'room') - 0.05), size: 84, rot: -0.04 });
  tag('BUREAU OF ENGRAVING AND PRINTING', W / 2, 1480, { scale: pop(t, T(9, 'bureau') - 0.1), size: 40 });
}

// ---------------------------------------------------------------- scene E: the examiners' bench (lines 5, 6, 10, 11, 12, 13)
const E = new THREE.Scene(); E.background = new THREE.Color(0xEEF1F4); lights(E, { pos: [3, 10, 8], span: 9, sunI: 1.8, hemi: 1.35, sky: 0xffffff, ground: 0xa8b0bb });
mesh(new THREE.PlaneGeometry(40, 40), toon(0xD5DAE0), { r: [-Math.PI / 2, 0, 0], to: E }); mesh(new THREE.PlaneGeometry(40, 14), toon(0xF6F7F8), { p: [0, 7, -4], to: E });
for (let i = 0; i < 6; i++) box(0.12, 4.0, 0.12, toon(0xD0D5DC), { p: [-7.5 + i * 3, 2.0, -3.9], to: E });
const benchE = bench(E);
const exam = new Round({ coat: '#FF7A1A', coatD: '#D95E06', hair: '#2E2420', bun: true, glasses: true, h: 2.2 }); exam.mesh.position.set(-0.45, 0, -1.0); E.add(exam.mesh);
const boxE = shoebox({ seed: 6 }); boxE.position.set(0.7, 1.1, 0.2); boxE.userData.lid.rotation.x = -2.0; E.add(boxE);
const flE = flakes(150, 0.5, 41, { sx: 1.2, sz: 0.75, heap: 0.15 }); flE.position.set(0, 0.25, 0); boxE.add(flE);
const heroE = new Note(1.05, { burn: 0.75, ember: 0, seed: 7, soot: 0.6 }); heroE.mesh.position.set(0, 0.6, 0.08); heroE.mesh.rotation.set(-0.3, 0, 0.05); boxE.add(heroE.mesh);
const box2 = shoebox({ label: false, seed: 2, color: 0xBFC6CF, lid: 0xAEB6C0 }); box2.userData.lid.rotation.x = -2.0; box2.userData.cotton.visible = false; E.add(box2);
const strips = []; for (let i = 0; i < 5; i++) { const n = new Note(0.9, { face: false, cut: 0, seed: 20 + i }); n.mesh.scale.set(0.22, 1, 1); n.mesh.position.set(-0.45 + i * 0.22, 0.55, 0.0); n.mesh.rotation.set(-0.5, 0, (i - 2) * 0.05); box2.add(n.mesh); strips.push(n); }
// top-down grid mat for the rebuild (line 10) and the two rule notes (line 11) and the final pair (line 13)
const matTex = canvasTex(1024, 1024, (q, W2, H2) => { q.fillStyle = '#2B3442'; q.fillRect(0, 0, W2, H2); q.strokeStyle = 'rgba(255,255,255,0.13)'; q.lineWidth = 2; for (let i = 0; i <= 32; i++) { q.beginPath(); q.moveTo(i * 32, 0); q.lineTo(i * 32, H2); q.stroke(); q.beginPath(); q.moveTo(0, i * 32); q.lineTo(W2, i * 32); q.stroke(); } });
const mat = mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshToonMaterial({ map: matTex }), { r: [-Math.PI / 2, 0, 0], p: [0, 1.1, 0], to: E }); mat.visible = false;
const rebuild = new Note(2.6, { burn: 0.75, seed: 7, soot: 0.5 }); rebuild.mesh.rotation.set(-Math.PI / 2, 0, 0); rebuild.mesh.position.set(0, 1.13, -0.1); E.add(rebuild.mesh);
const flR = flakes(120, 1.6, 51, { sx: 1.2, sz: 0.55, heap: 0.02 }); flR.position.set(0, 1.12, -0.1); E.add(flR);
const ruleL = new Note(1.75, { burn: 0.5, missing: 0.22, seed: 12, face: false }), ruleR = new Note(1.75, { burn: 0.5, missing: 0.62, seed: 13, face: false });
[ruleL, ruleR].forEach(n => { n.mesh.rotation.set(-Math.PI / 2, 0, 0); E.add(n.mesh); });
const ashE = flakes(110, 0.45, 61, { heap: 0.2 }); E.add(ashE);
const shelves = new THREE.Group(); { const r = rnd(8); for (let s = 0; s < 5; s++) { box(9, 0.1, 1.1, toon(0xB9C0C9), { p: [0, 0.6 + s * 1.05, 0], to: shelves }); for (let i = 0; i < 12; i++) { const w = 0.5 + r() * 0.2; box(w, 0.42 + r() * 0.3, 0.75, toon([0xD2AE84, 0xC49A6C, 0xA7B0BA, 0xE0C9A6][Math.floor(r() * 4)]), { p: [-4.2 + i * 0.75, 0.86 + s * 1.05, 0], to: shelves }); } } for (const x of [-4.55, 4.55]) box(0.12, 5.4, 1.1, toon(0x9AA3AD), { p: [x, 2.7, 0], to: shelves }); }
shelves.position.set(0, 0, -3.0); E.add(shelves); shelves.visible = false;
const cleanHalf = new Note(1.6, { cut: 0.5, face: false, seed: 31 }); cleanHalf.mesh.rotation.set(-0.35, 0, 0.04); E.add(cleanHalf.mesh);
function benchSetup(o) { mat.visible = !!o.mat; rebuild.mesh.visible = !!o.rebuild; flR.visible = !!o.rebuild; ruleL.mesh.visible = ruleR.mesh.visible = ashE.visible = !!o.rules; shelves.visible = !!o.shelves; cleanHalf.mesh.visible = !!o.final; box2.visible = !!o.box2; exam.mesh.visible = o.exam !== false; benchE.visible = o.bench !== false; }
function sExam(t, a) {                  // line 5: the examiner
  benchSetup({ box2: false }); exam.mesh.position.set(-0.45, 0, -1.0); boxE.position.set(0.55, 1.1, 0.35); boxE.rotation.set(0, -0.25, 0); boxE.scale.setScalar(0.72); boxE.userData.lid.rotation.x = -2.6;
  aim(cam, vlerp(V(0.25, 2.5, 6.0), V(0.2, 2.35, 5.2), ease(seg(t, 18.5, 22.2))), V(0.05, 1.3, -0.3)); cam.fov = 42; cam.updateProjectionMatrix();
  const talk = t > T(5, 'first') - 0.05 && t < 22.1; exam.draw(t, { mouth: talk ? 'talk' : 'smile', look: [0.7, 0.5], blink: blinkAt(t, 0.6), armL: 0.4, armR: talk ? 1.2 + 0.2 * Math.sin(t * 5) : 0.6, brow: 0.2 }); exam.face(cam);
  heroE.draw(t, { mood: 'worry', look: [-0.6, -0.2], blink: blinkAt(t, 1.4) });
  paint(E, cam, a);
  tag('HOW MUCH SURVIVED?', W / 2, 330, { scale: pop(t, T(5, 'survived') - 0.15), size: 56 });
}
function sDeliberate(t, a) {            // line 6: deliberate damage, the evidence stamp
  benchSetup({ box2: true }); const sl = ease(seg(t, 22.2, 22.9)); box2.position.set(lerp(-3.5, -0.55, sl), 1.1, 0.45); box2.rotation.set(0, 0.15, 0); box2.scale.setScalar(0.62); exam.mesh.position.set(-0.2, 0, -1.2);
  boxE.position.set(lerp(0.55, 0.85, ease(seg(t, 22.4, 23.2))), 1.1, 0.2); boxE.scale.setScalar(0.62);
  strips.forEach((n, i) => n.draw(t, { face: false, seed: 20 + i }));
  aim(cam, V(0.15, 3.3, 6.2), V(0.15, 1.6, 0)); cam.fov = 42; cam.updateProjectionMatrix();
  exam.draw(t, { mouth: 'flat', look: [-0.8, 0.5], blink: blinkAt(t, 0.9), brow: -0.6, armL: 0.5, armR: 0.5 }); exam.face(cam);
  heroE.draw(t, { mood: t > T(6, 'evidence') ? 'o' : 'worry', look: [-1, 0], blink: 0 });
  paint(E, cam, a);
  const [bx, by] = project(box2.position.clone().add(V(0, 0.6, 0)), cam);
  tag('DELIBERATE?', W / 2, 330, { scale: pop(t, T(6, 'deliberate') - 0.05), size: 56 });
  stamp('EVIDENCE', bx + 30, by, seg(t, T(6, 'evidence') - 0.1, T(6, 'evidence') + 0.25), { size: 84 });
  const [cx2, cy2] = project(box2.position.clone().add(V(0, 0.5, 0)), cam); if (t > T(6, 'destroyed') && t < T(6, 'evidence')) tag('DESTROYED', W / 2, 460, { scale: pop(t, T(6, 'destroyed')), size: 46, color: RED });
}
function sRebuild(t, a) {               // line 10: what makes a scrap money
  benchSetup({ mat: true, rebuild: true, exam: false }); boxE.position.set(9, -5, 0);
  aim(cam, V(0, 6.2, 0.9), V(0, 1.1, -0.15)); cam.fov = 40; cam.updateProjectionMatrix();
  const k = ease(seg(t, 39.6, 41.6)); flR.scale.set(lerp(1, 0.15, k), 1, lerp(1, 0.15, k)); flR.visible = k < 0.98;
  rebuild.mesh.scale.setScalar(lerp(0.6, 1, k)); rebuild.mesh.material.opacity = 1;
  const us = t > T(10, 'us') - 0.1, th = seg(t, T(10, 'security') - 0.1, T(10, 'security') + 0.4);
  rebuild.draw(t, { burn: 0.75, seed: 7, soot: 0.5, mood: k > 0.9 ? 'smile' : 'o', look: [0, 0], blink: blinkAt(t), thread: th, missing: lerp(0.5, 0.18, k) });
  paint(E, cam, a);
  tag('U.S. MONEY?', 300, 360, { scale: pop(t, T(10, 'is') - 0.1), size: 54 }); if (us) stamp('YES', 790, 360, seg(t, T(10, 'money'), T(10, 'money') + 0.25), { size: 70, color: '#1E8A4C' });
  tag('SECURITY FEATURES?', W / 2, 1520, { scale: pop(t, T(10, 'security') - 0.1), size: 50 });
  // meter: how much of the note is present
  const pct = lerp(0.5, 0.82, k); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(140, 470, 800, 60, 30); ctx.fill(); ctx.fillStyle = '#2E9E5B'; ctx.beginPath(); ctx.roundRect(150, 480, 780 * pct, 40, 20); ctx.fill(); ctx.fillStyle = RED; ctx.fillRect(150 + 390 - 3, 462, 6, 76); ctx.fillStyle = INK; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('50%', 540, 456); ctx.restore();
}
function sRules(t, a) {                 // line 11: the two rules
  benchSetup({ mat: true, rules: true, exam: false }); boxE.position.set(9, -5, 0);
  aim(cam, V(0, 6.2, 0.4), V(0, 1.1, -0.42)); cam.fov = 42; cam.updateProjectionMatrix();
  ruleL.mesh.position.set(0.14, 1.13, -1.2); ruleR.mesh.position.set(0.3, 1.13, -0.3); ashE.position.set(0.45, 1.12, -0.3); [ruleL, ruleR].forEach(n => n.mesh.scale.setScalar(0.75)); ashE.scale.setScalar(0.7);
  const half2 = T(11, 'or') - 0.35; ruleL.draw(t, { burn: 0.5, missing: 0.22, seed: 12, face: false });
  const proof = t > T(11, 'rest'); ruleR.draw(t, { burn: 0.5, missing: 0.62, seed: 13, face: false, gray: t > T(11, 'nothing') && !proof ? 1 : 0 });
  ashE.visible = t > T(11, 'fire') - 0.1; ashE.scale.setScalar(Math.max(0.01, 0.7 * pop(t, T(11, 'fire') - 0.1)));
  paint(E, cam, a);
  tape('MORE THAN HALF', W / 2, 300, { scale: pop(t, T(11, 'half') - 0.1), size: 56 });
  const [ax, ay] = project(V(0.05, 1.13, -1.2), cam), [bx2, by2] = project(V(-0.15, 1.13, -0.3), cam), [fx, fy] = project(V(0.55, 1.3, -0.3), cam);
  stamp('FULL VALUE', ax, ay, seg(t, T(11, 'full') - 0.05, T(11, 'full') + 0.25), { size: 66, color: '#1E8A4C' });
  const r2 = pop(t, half2); if (r2 > 0) tape('HALF OR LESS', W / 2, 1470, { scale: r2, size: 56 });
  if (t > T(11, 'nothing') - 0.05 && !proof) stamp('$0', bx2, by2, seg(t, T(11, 'nothing') - 0.05, T(11, 'nothing') + 0.2), { size: 90 });
  if (t > T(11, 'fire') - 0.1) tag('PROOF: FIRE', clamp(fx, 260, 820), fy - 150, { scale: pop(t, T(11, 'fire') - 0.1), size: 44 });
  if (proof) stamp('FULL VALUE', bx2, by2, seg(t, T(11, 'rest'), T(11, 'rest') + 0.25), { size: 66, color: '#1E8A4C' });
}
function sShelves(t, a) {               // line 12: the yearly numbers
  benchSetup({ shelves: true, exam: true, box2: false }); boxE.scale.setScalar(0.62); boxE.position.set(lerp(0.5, 2.2, ease(seg(t, 51.3, 52.8))), lerp(1.1, 2.75, ease(seg(t, 51.3, 52.8))), lerp(0.4, -2.85, ease(seg(t, 51.3, 52.8)))); boxE.rotation.set(0, 0, 0); boxE.userData.lid.rotation.x = lerp(-2.0, 0, seg(t, 51.3, 52.0));
  exam.mesh.position.set(-2.4, 0, -1.2);
  aim(cam, vlerp(V(0.3, 3.2, 7.6), V(0.6, 3.8, 9.6), ease(seg(t, 51.25, 56.85))), V(0.4, 2.4, -2.6)); cam.fov = 44; cam.updateProjectionMatrix();
  exam.draw(t, { mouth: 'smile', look: [0.6, -0.4], blink: blinkAt(t, 0.3), armL: 0.4, armR: 1.4 }); exam.face(cam); heroE.draw(t, { mood: 'smile', look: [0, 0], blink: blinkAt(t, 1.1) });
  paint(E, cam, a);
  const k1 = seg(t, T(12, '22000') - 0.1, T(12, 'claims') + 0.5); if (k1 > 0) { const n = Math.round(lerp(0, 22000, eout(k1))); tape(`${n.toLocaleString('en-US')}+`, W / 2, 330, { size: 96 }); tag('CLAIMS A YEAR', W / 2, 460, { size: 48, scale: pop(t, T(12, 'claims')) }); }
  const k2 = seg(t, T(12, '35') - 0.1, T(12, 'million') + 0.3); if (k2 > 0) { tape(`$${Math.round(lerp(0, 35, eout(k2)))} MILLION+`, W / 2, 1520, { size: 84 }); }
}
function sFinal(t, a) {                 // line 13 and the end stamp
  benchSetup({ final: true, exam: false }); boxE.scale.setScalar(0.62); boxE.position.set(0.1, 1.1, 0.45); boxE.rotation.set(0, -0.15, 0); boxE.userData.lid.rotation.x = -2.6;
  cleanHalf.mesh.position.set(0.32, 2.42, 0.2); cleanHalf.mesh.scale.setScalar(0.78); cleanHalf.draw(t, { cut: 0.5, face: false, seed: 31 });
  aim(cam, vlerp(V(0.05, 2.45, 4.7), V(0.05, 2.55, 5.2), ease(seg(t, 56.85, 63.8))), V(0.05, 1.75, 0)); cam.fov = 42; cam.updateProjectionMatrix();
  const full = t > T(13, 'full') - 0.1; heroE.draw(t, { mood: full ? 'grin' : 'smile', look: [-0.7, 0], blink: blinkAt(t, 0.5) });
  paint(E, cam, a);
  const [lx, ly] = project(V(0.0, 2.42, 0.2), cam), [rx, ry] = project(V(0.1, 1.62, 0.5), cam);
  if (t > T(13, 'clean') - 0.1) tag('CLEAN HALF', W / 2, 330, { scale: pop(t, T(13, 'clean') - 0.1), size: 44 });
  stamp('$0', lx, ly, seg(t, T(13, 'nothing') - 0.05, T(13, 'nothing') + 0.2), { size: 96 });
  if (t > T(13, 'box') - 0.1) tag('BURNED SCRAPS', W / 2, 1470, { scale: pop(t, T(13, 'box') - 0.1), size: 44 });
  stamp('FULL VALUE', rx, ry, seg(t, T(13, 'full') - 0.05, T(13, 'full') + 0.25), { size: 60, color: '#1E8A4C' });
  // end: the route line closes into the stamp, then the next story
  const e = seg(t, 61.45, 62.4); if (e > 0) {
    ctx.save(); ctx.globalAlpha = 0.86 * clamp(e * 2); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
    routeDots(pts, e, { r: 11, gap: 40 });
    stamp('WHERE IT GOES', W / 2, 760, seg(t, 62.0, 62.35), { size: 92, rot: -0.08 });
    const nk = pop(t, 62.4, 0.3); if (nk > 0) { tag('NEXT: SEALED YOGURT, POURED WITH BLEACH', W / 2, 1180, { scale: nk, size: 44 }); }
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, sStreet], [3.25, sRoom], [8.7, sPack], [15.75, sMap], [18.5, sExam], [22.2, sDeliberate], [26.95, sWait], [31.1, sDeposit], [33.9, sRouteBack], [39.55, sRebuild], [44.2, sRules], [51.25, sShelves], [56.85, sFinal]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t, 1);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.22);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
