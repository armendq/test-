// Where It Goes 21 (3D): why trucks drive with wheels in the air (scenario WIG-C10, liftable axles).
// Dramatized: the Where It Goes test crew (the inventor and the skeptic), the two-lane contest, the counter board, the overnight loading and the trucks with faces are invented; the mechanism shots are schematic. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, cone, lights, skyDome, project, setCaptions, finish, paint, camera, aim, canvasTex, GM, glow, glowTex, Toon, R, gl } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const fov = (f) => { cam.fov = f; cam.updateProjectionMatrix(); };
const look = (p, l, f = 38, roll = 0) => { const c = window.CAM; if (c) { aim(cam, V(c[0], c[1], c[2]), V(c[3], c[4], c[5])); fov(c[6] ?? f); } else { aim(cam, p, l, roll); fov(f); } };   // window.CAM: a trial camera from render.py cams
const mv = (t, t0, t1, p0, p1, l0, l1, f = 38) => { const u = ease(seg(t, t0, t1)); look(vlerp(p0, p1, u), vlerp(l0, l1, u), f); };
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 2.9) < 0.12 ? 1 : 0);
const INK = '#1b1b2f', RED = '#D7262E', YEL = '#FFD23F', GRN = '#1E8A4C';
const LAST = TM.last;                                          // end of the last spoken word (measured on voice.wav)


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
function paper(x, y, w, h, o = {}) {           // a white sheet with a red header band
  const s = o.scale ?? 1; if (s <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.03); ctx.scale(s, s * (o.flip ?? 1));
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, 46); ctx.fillStyle = '#FFFFFF'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * w * 0.3, -h / 2 + 23, 10, 0, 7); ctx.fill(); }
  ctx.restore();
}
function hazard(g, x, y, w, h, sw = 16) {      // yellow and black hazard tape on a canvas
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = YEL; g.fillRect(x, y, w, h); g.fillStyle = '#111';
  for (let i = -h; i < w + h; i += sw * 2) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + sw, y + h); g.lineTo(x + i + sw + h, y); g.lineTo(x + i + h, y); g.closePath(); g.fill(); }
  g.restore();
}
function sweatDrop(g, x, y, r = 1) { g.beginPath(); g.moveTo(x, y - 30 * r); g.quadraticCurveTo(x + 22 * r, y + 4 * r, x, y + 18 * r); g.quadraticCurveTo(x - 22 * r, y + 4 * r, x, y - 30 * r); g.fillStyle = '#9ED8FF'; g.fill(); g.lineWidth = 5 * r; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x - 6 * r, y - 2 * r, 4 * r, 7 * r, -0.3, 0, 7); g.fill(); }

// ---------------------------------------------------------------- the face on the cab front: eyes and brows in the windshield, the mouth in the grille
function drawTruckFront(g, s, o) {
  const WC = 512, HC = 512; g.clearRect(0, 0, WC, HC); g.save(); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = o.base; g.fillRect(0, 0, WC, HC); g.fillStyle = o.baseD; g.fillRect(0, 0, WC, 18); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(0, 306, WC, 12);
  g.fillStyle = '#2B2F38'; g.fillRect(0, HC - 60, WC, 60); g.fillStyle = '#59626F'; g.fillRect(0, HC - 60, WC, 10);
  [-1, 1].forEach(sx => { g.fillStyle = '#FFF3C4'; g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.arc(256 + sx * 196, 392, 36, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(256 + sx * 196 - 10, 380, 11, 0, 7); g.fill(); });
  g.fillStyle = '#23272F'; g.beginPath(); g.roundRect(30, 86, 452, 208, 38); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 8; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(56, 94); g.lineTo(140, 94); g.lineTo(86, 286); g.lineTo(40, 286); g.closePath(); g.fill();
  const m = s.mood ?? 'smile', lk = s.look ?? [0, 0], ey = 190;
  const B = { alarm: [1, 1], worry: [1.1, -0.2], wince: [0.9, -0.5], gulp: [1, 0.1], grin: [-0.2, 0.3], proud: [-0.5, 0.5], smug: [-0.4, 0.2], puff: [-0.5, 0.2], smile: [0, 0], flat: [-0.4, -0.4], sad: [1, -0.3], relief: [0.6, 0.2], dazed: [0.5, 0.5], o: [0.6, 0.6], grit: [-0.9, 0.5] }[m] ?? [0, 0];
  [-1, 1].forEach(sx => {
    const ex = 256 + sx * 112;
    if (m === 'relief') { g.strokeStyle = '#FFFFFF'; g.lineWidth = 16; g.beginPath(); g.moveTo(ex - 60, ey + 26); g.quadraticCurveTo(ex, ey - 44, ex + 60, ey + 26); g.stroke(); }
    else if ((s.blink ?? 0) > 0.5) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 14; g.beginPath(); g.moveTo(ex - 60, ey + 6); g.quadraticCurveTo(ex, ey + 40, ex + 60, ey + 6); g.stroke(); }
    else {
      const wy = m === 'wince' || m === 'grit' ? 0.42 : (m === 'flat' ? 0.62 : 1);
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(ex, ey + (1 - wy) * 26, 80, 90 * wy, 0, 0, 7); g.fill();
      if (m === 'dazed') { g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); for (let a = 0; a < 15; a += 0.3) { const r = 5 + a * 4.2, px = ex + Math.cos(a * sx + (s.spin ?? 0)) * r, py = ey + Math.sin(a * sx + (s.spin ?? 0)) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
      else { const pr = (s.pupil ?? (m === 'alarm' ? 0.5 : 1)) * 32, py = ey + (1 - wy) * 26 + lk[1] * 40 * wy;
        g.fillStyle = '#111'; g.beginPath(); g.arc(ex + lk[0] * 36, py, pr * Math.min(1, wy * 1.7), 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 36 + pr * 0.35, py - pr * 0.4, Math.max(3, pr * 0.3), 0, 7); g.fill(); }
      if (m === 'flat') { g.fillStyle = '#23272F'; g.fillRect(ex - 84, ey - 96, 168, 70); }   // half-shut lids
    }
    const by = 50 - (m === 'alarm' ? 6 : 0), inner = ex - sx * 70, outer = ex + sx * 70, ofs = sx < 0 ? (s.bL ?? 0) : (s.bR ?? 0);
    g.strokeStyle = '#111'; g.lineWidth = 24; g.beginPath(); g.moveTo(outer, by - (B[1] + ofs) * 22 + 6); g.lineTo(inner, by - (B[0] + ofs) * 22 + 6); g.stroke();
  });
  g.fillStyle = o.baseD; g.beginPath(); g.roundRect(118, 318, 276, 128, 22); g.fill(); g.fillStyle = 'rgba(255,255,255,0.22)'; for (let yy = 336; yy < 440; yy += 22) g.fillRect(132, yy, 248, 6);     // the grille
  const my = 386; g.lineWidth = 13; g.strokeStyle = '#111'; g.fillStyle = '#6E2328'; g.beginPath();
  if (m === 'grin' || m === 'proud' || m === 'relief') { const wd = m === 'proud' ? 106 : 90; g.moveTo(256 - wd, my - 34); g.quadraticCurveTo(256, my + 104, 256 + wd, my - 34); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(150, my - 40, 212, 28); g.restore(); g.beginPath(); g.moveTo(256 - wd, my - 34); g.quadraticCurveTo(256, my + 104, 256 + wd, my - 34); g.closePath(); g.stroke(); }
  else if (m === 'o') { g.ellipse(256, my, 32, 40, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'alarm') { g.ellipse(256, my + 4, 50, 58, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#D9686E'; g.beginPath(); g.ellipse(256, my + 36, 26, 16, 0, 0, 7); g.fill(); }
  else if (m === 'puff') { g.ellipse(256, my + 4, 16, 18, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'worry' || m === 'sad') { g.arc(256, my + 66, 66, 1.22 * Math.PI, 1.78 * Math.PI); g.stroke(); }
  else if (m === 'wince' || m === 'grit') { g.fillStyle = '#FFFFFF'; g.roundRect(256 - 88, my - 32, 176, 62, 20); g.fill(); g.stroke(); g.beginPath(); for (const x of [-44, 0, 44]) { g.moveTo(256 + x, my - 32); g.lineTo(256 + x, my + 30); } g.moveTo(256 - 88, my - 1); g.lineTo(256 + 88, my - 1); g.lineWidth = 6; g.stroke(); }
  else if (m === 'gulp') { g.moveTo(256 - 72, my); for (let i = 1; i <= 8; i++) g.lineTo(256 - 72 + i * 18, my + (i % 2 ? -12 : 12)); g.stroke(); }
  else if (m === 'dazed') { g.moveTo(256 - 84, my + 4); g.bezierCurveTo(256 - 40, my + 50, 256 - 10, my - 26, 256 + 30, my + 20); g.quadraticCurveTo(256 + 60, my + 46, 256 + 88, my - 10); g.stroke(); }
  else if (m === 'smug') { g.moveTo(256 - 80, my + 8); g.quadraticCurveTo(256 + 10, my + 44, 256 + 86, my - 24); g.stroke(); }
  else if (m === 'flat') { g.moveTo(256 - 64, my + 8); g.lineTo(256 + 64, my + 8); g.stroke(); }
  else { g.arc(256, my - 40, 74, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (s.dust) { g.fillStyle = 'rgba(226,229,234,0.93)'; for (const [x, y, r] of [[70, 452, 46], [430, 444, 52], [250, 482, 64], [152, 322, 26]]) { g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.55, 0.15, 0, 7); g.fill(); } }
  const drops = [[474, 100, 1.1], [40, 150, 0.9], [480, 300, 0.8]];
  for (let i = 0; i < (s.sweat ?? 0) && i < 3; i++) sweatDrop(g, drops[i][0], drops[i][1] + (s.drip ?? 0) * 60, drops[i][2] * 1.3);
  g.restore();
}

// ---------------------------------------------------------------- the Where It Goes test crew (drawn cards, expressive faces; the series cast of episode 17)
class Crew {
  constructor(o = {}) {
    this.o = Object.assign({ skin: '#F2C8A2', hair: '#5A3A26', woman: false, h: 1.0, jacket: '#59626F' }, o);
    this.c = document.createElement('canvas'); this.c.width = 1536; this.c.height = 1280; this.g = this.c.getContext('2d');      // 768 x 640 logical: the figure of episode 17 (512 wide) with 128 of margin each side for tools
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const h = this.o.h; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 1.2, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 5; this.key = '';
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); }
  draw(t, s = {}) {
    const key = JSON.stringify(s) + '|' + Math.floor(t * 8); if (key === this.key) return; this.key = key;
    const o = this.o, g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1536, 1280); g.setTransform(2, 0, 0, 2, 256, 0);
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    const jr = rnd(Math.floor(t * 8) * 7919 + 13), j = () => (jr() - 0.5) * 1.6;
    const sh = (fill, fn, lw = 9) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
    g.translate(256, 620); g.rotate(s.lean ?? 0); g.translate(-256, -620);
    const cx = 256, hop = s.hop ?? 0, by = 436 - hop * 50, hy = by - 214, ey = hy + 14;
    [-1, 1].forEach(sx => sh('#2B2F38', () => g.ellipse(cx + sx * 52 + j(), 600 - hop * 50, 46, 24, 0, 0, 7), 8));
    const hands = {}, dirs = {};
    const arm = (sx, a) => { const x0 = cx + sx * 110, y0 = by - 56, L = 104, x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 46; g.strokeStyle = INK; g.stroke(); g.lineWidth = 30; g.strokeStyle = o.jacket; g.stroke(); hands[sx] = [x1, y1]; dirs[sx] = [sx * Math.sin(a), Math.cos(a)]; };
    arm(-1, s.armL ?? 0.3); arm(1, s.armR ?? 0.3);
    g.beginPath(); g.ellipse(cx, by, 132, 146, 0, 0, 7); g.fillStyle = o.jacket; g.fill();
    g.save(); g.clip(); g.fillStyle = YEL; g.fillRect(cx - 140, by - 150, 116, 300); g.fillRect(cx + 24, by - 150, 116, 300);
    for (const yy of [by - 4, by + 64]) { hazard(g, cx - 140, yy, 116, 30, 13); hazard(g, cx + 24, yy, 116, 30, 13); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(cx - 140, by + 100, 280, 60);
    if (s.dust) { g.fillStyle = 'rgba(206,210,216,0.85)'; for (const [x, y, r] of [[-70, -60, 46], [60, 30, 54], [-30, 90, 50], [84, -84, 34]]) { g.beginPath(); g.ellipse(cx + x, by + y, r, r * 0.7, 0.3, 0, 7); g.fill(); } }
    g.restore();
    g.beginPath(); g.moveTo(cx - 24, by - 140); g.lineTo(cx - 24, by + 144); g.moveTo(cx + 24, by - 140); g.lineTo(cx + 24, by + 144); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(cx, by, 132, 146, 0, 0, 7); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    // hands and props
    const prop = (sx, p) => { const [x, y] = hands[sx], [dx, dy] = dirs[sx];
      if (p === 'clip') { sh('#B07A48', () => g.roundRect(x - 42, y - 96, 84, 110, 10), 7); sh('#FFFFFF', () => g.roundRect(x - 32, y - 84, 64, 90, 6), 4); g.fillStyle = '#C9CED6'; for (let i = 0; i < 4; i++) g.fillRect(x - 24, y - 70 + i * 18, 48 - (i % 2) * 14, 7); sh('#9AA3AD', () => g.roundRect(x - 16, y - 104, 32, 18, 5), 5); }
      if (p === 'chalk') { sh('#FFFFFF', () => g.roundRect(x - 7, y - 50, 14, 40, 5), 5); }
      if (p === 'chalk2') { sh('#FFFFFF', () => g.roundRect(x - 7, y - 30, 14, 20, 5), 5); g.save(); g.translate(x + 22 * sx, y - 78); g.rotate(0.9 * sx); sh('#FFFFFF', () => g.roundRect(-7, -10, 14, 20, 5), 5); g.restore(); g.lineWidth = 5; g.beginPath(); for (const a of [-0.5, 0.1, 0.7]) { g.moveTo(x + Math.sin(a) * 16, y - 44 - Math.cos(a) * 10); g.lineTo(x + Math.sin(a) * 34, y - 44 - Math.cos(a) * 24); } g.stroke(); }
      if (p === 'shovel' || p === 'rake' || p === 'broom') { const a = s.toolA ?? 0.3, tx = sx * Math.sin(a), ty = Math.cos(a), x0 = x - tx * 96, y0 = y - ty * 96, x1 = x + tx * 168, y1 = y + ty * 168;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 24; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#C9A26B'; g.stroke(); g.strokeStyle = INK;
        g.save(); g.translate(x1, y1); g.rotate(-Math.atan2(tx, ty)); g.scale(1.35, 1.35);
        if (p === 'shovel') { sh('#AEB5BF', () => { g.moveTo(-30, -6); g.lineTo(30, -6); g.lineTo(26, 46); g.quadraticCurveTo(0, 66, -26, 46); g.closePath(); }, 7); if (s.load) for (const [px, py, r] of [[-12, 4, 13], [10, 0, 12], [0, 22, 11]]) sh('#E9ECF0', () => g.arc(px, py, r, 0, 7), 5); }
        if (p === 'rake') { sh('#59626F', () => g.roundRect(-58, -6, 116, 16, 5), 6); g.lineWidth = 7; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * 25, 10); g.lineTo(i * 25, 36); } g.stroke(); }
        if (p === 'broom') { sh('#59626F', () => g.roundRect(-50, -8, 100, 18, 5), 6); sh('#E8D9A8', () => { g.moveTo(-48, 10); g.lineTo(48, 10); g.lineTo(58, 52); g.lineTo(-58, 52); g.closePath(); }, 6); g.lineWidth = 4; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * 19, 14); g.lineTo(i * 22, 50); } g.stroke(); }
        g.restore(); }
      if (p === 'cloth') { sh('#FFFFFF', () => { g.moveTo(x - 34, y - 6); g.quadraticCurveTo(x - 10, y - 30, x + 30, y - 10); g.quadraticCurveTo(x + 44, y + 22, x + 10, y + 34); g.quadraticCurveTo(x - 30, y + 36, x - 34, y - 6); }, 6); }
      if (p === 'tube') { g.save(); g.translate(x, y); g.rotate(sx * (s.tubeA ?? 0)); sh(YEL, () => g.roundRect(-12, -170, 24, 176, 11), 7); g.fillStyle = '#FFFFFF'; g.fillRect(-9, -150, 18, 14); g.fillRect(-9, -122, 18, 10); sh('#59626F', () => g.roundRect(-17, 2, 34, 16, 5), 6); g.restore(); }
      if (p === 'tubes') { g.save(); g.translate(x - sx * 30, y - 40); g.rotate(-0.75 * sx); for (let i = -2; i <= 2; i++) { sh(YEL, () => g.roundRect(i * 21 - 10, -120 + Math.abs(i) * 8, 21, 220 - Math.abs(i) * 16, 9), 6); g.fillStyle = '#FFFFFF'; g.fillRect(i * 21 - 7, -100 + Math.abs(i) * 8, 15, 10); } g.restore(); }
      if (p === 'sack') { g.save(); g.translate(x, y); g.rotate((s.sackA ?? 0) * sx); sh('#D9D2C1', () => { g.moveTo(-22, -4); g.quadraticCurveTo(-70, 40, -52, 110); g.quadraticCurveTo(0, 136, 52, 110); g.quadraticCurveTo(70, 40, 22, -4); g.closePath(); }, 8); sh('#BDB49A', () => g.roundRect(-26, -22, 52, 22, 8), 6); g.lineWidth = 5; g.beginPath(); g.moveTo(-30, 60); g.quadraticCurveTo(0, 74, 30, 60); g.stroke(); g.restore(); }
      if (p === 'roller') { const a = s.toolA ?? 0.3, tx = sx * Math.sin(a), ty = Math.cos(a), x1 = x + tx * 150, y1 = y + ty * 150;   // a paint roller: handle out of the hand, the roller across its end
        g.beginPath(); g.moveTo(x - tx * 20, y - ty * 20); g.lineTo(x1, y1); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#9AA3AD'; g.stroke();
        g.save(); g.translate(x1, y1); g.rotate(-Math.atan2(tx, ty)); sh(s.rollC ?? '#F4F4F0', () => g.roundRect(-62, -4, 124, 46, 18), 7); g.restore(); }
      if (p === 'brush') { const a = s.toolA ?? 0.3, tx = sx * Math.sin(a), ty = Math.cos(a), x1 = x + tx * 120, y1 = y + ty * 120;     // a paint brush, blue at the tip
        g.beginPath(); g.moveTo(x - tx * 20, y - ty * 20); g.lineTo(x1, y1); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#C9A26B'; g.stroke();
        g.save(); g.translate(x1, y1); g.rotate(-Math.atan2(tx, ty)); sh('#AEB5BF', () => g.roundRect(-18, -6, 36, 22, 4), 5); sh('#3A3430', () => g.roundRect(-20, 14, 40, 30, 6), 5); sh('#1E5BC6', () => g.roundRect(-20, 38, 40, 18, 7), 4); g.restore(); }
      if (p === 'wrench') { const a = s.toolA ?? 0.3, tx = sx * Math.sin(a), ty = Math.cos(a), x1 = x + tx * 124, y1 = y + ty * 124;     // an open-ended wrench
        g.beginPath(); g.moveTo(x - tx * 26, y - ty * 26); g.lineTo(x1, y1); g.lineWidth = 28; g.strokeStyle = INK; g.stroke(); g.lineWidth = 15; g.strokeStyle = '#AEB5BF'; g.stroke(); g.strokeStyle = INK;
        g.save(); g.translate(x1, y1); g.rotate(-Math.atan2(tx, ty)); sh('#AEB5BF', () => { g.moveTo(-32, -8); g.lineTo(-32, 44); g.lineTo(-13, 44); g.lineTo(-13, 18); g.lineTo(13, 18); g.lineTo(13, 44); g.lineTo(32, 44); g.lineTo(32, -8); g.closePath(); }, 7); g.restore(); }
      sh(o.skin, () => g.arc(x, y, 21, 0, 7), 7);
      if (p === 'thumb') sh(o.skin, () => g.roundRect(x - 9, y - 44, 18, 34, 8), 6);
      if (p === 'finger') { g.beginPath(); g.moveTo(x + dx * 12, y + dy * 12); g.lineTo(x + dx * 50, y + dy * 50); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = o.skin; g.stroke(); g.strokeStyle = INK; }
      const f = sx < 0 ? (s.fL ?? -1) : (s.fR ?? -1);
      if (f >= 0) { for (let i = 0; i < 5; i++) { if (i >= f) continue; const ang = -0.9 + i * 0.45; sh(o.skin, () => { g.save(); g.translate(x + Math.sin(ang) * 16, y - Math.cos(ang) * 16); g.rotate(ang); g.roundRect(-6, -26, 12, 26, 6); g.restore(); }, 5); } }
    };
    prop(-1, s.pL); prop(1, s.pR);
    // head
    if (o.woman) sh(o.hair, () => g.ellipse(cx + 116, hy + 40, 34, 74, -0.35, 0, 7), 8);
    sh(o.skin, () => g.arc(cx + j() * 0.4, hy, 100, 0, 7), 9);
    if (s.flush) { g.fillStyle = `rgba(226,80,74,${0.35 * s.flush})`; g.beginPath(); g.arc(cx, hy, 96, 0, 7); g.fill(); }
    if (o.woman) sh(o.hair, () => { g.moveTo(cx - 100, hy + 6); g.quadraticCurveTo(cx - 94, hy - 74, cx - 10, hy - 70); g.quadraticCurveTo(cx - 56, hy - 46, cx - 70, hy + 14); g.closePath(); }, 7);
    else [-1, 1].forEach(sx => sh(o.hair, () => g.roundRect(cx + sx * 93 - 11, hy - 46, 22, 62, 8), 6));
    sh(o.hat ?? '#F7F7F5', () => { g.arc(cx, hy - 50, 104, Math.PI, 0); g.closePath(); }, 9);
    g.save(); g.beginPath(); g.arc(cx, hy - 50, 100, Math.PI, 0); g.closePath(); g.clip(); hazard(g, cx - 110, hy - 92, 220, 26, 12); g.restore();
    g.beginPath(); g.moveTo(cx, hy - 154); g.lineTo(cx, hy - 52); g.lineWidth = 6; g.stroke();
    sh(o.hat ?? '#F7F7F5', () => g.roundRect(cx - 128, hy - 62, 256, 22, 10), 8);
    // eyes, brows
    const lk = s.look ?? [0, 0], pr = 11 * (s.pupil ?? 1);
    [-1, 1].forEach(sx => { const ex = cx + sx * 38;
      if ((s.blink ?? 0) > 0.5) { g.beginPath(); g.moveTo(ex - 17, ey + 2); g.quadraticCurveTo(ex, ey + 13, ex + 17, ey + 2); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
      else { const sq = s.squint ?? 0; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey + sq * 8, 21, 25 * (1 - sq * 0.5), 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 9, ey + lk[1] * 9 + sq * 8, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 9 + 4, ey + lk[1] * 9 - 4 + sq * 8, Math.max(2, pr * 0.34), 0, 7); g.fill();
        if (o.woman) { g.lineWidth = 5; g.beginPath(); g.moveTo(ex + sx * 16, ey - 20); g.lineTo(ex + sx * 27, ey - 29); g.moveTo(ex + sx * 21, ey - 13); g.lineTo(ex + sx * 33, ey - 18); g.stroke(); } }
    });
    [-1, 1].forEach(sx => { const ex = cx + sx * 38, base = ey - 38, raise = (sx < 0 ? s.bL : s.bR) ?? 0, bt = s.bt ?? 0;
      g.lineWidth = o.woman ? 8 : 11; g.strokeStyle = INK; g.beginPath(); g.moveTo(ex + sx * 20, base - raise * 15); g.lineTo(ex - sx * 20, base - raise * 15 + bt * 9); g.stroke(); });
    g.fillStyle = 'rgba(255,120,110,0.45)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 64, hy + 48, 16, 10, 0, 0, 7); g.fill(); });
    g.beginPath(); g.arc(cx, hy + 36, 9, 0.1 * Math.PI, 0.9 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (o.stache) sh(o.hair, () => { g.moveTo(cx - 34, hy + 58); g.quadraticCurveTo(cx - 18, hy + 40, cx, hy + 50); g.quadraticCurveTo(cx + 18, hy + 40, cx + 34, hy + 58); g.quadraticCurveTo(cx, hy + 62, cx - 34, hy + 58); }, 5);
    const my = hy + (o.stache ? 74 : 66), m = s.mouth ?? 'smile'; g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#7A2E2E'; g.beginPath();
    if (m === 'talk') { const op = 0.3 + 0.7 * Math.abs(Math.sin(t * 17)); g.ellipse(cx, my + 4, 20, 6 + 14 * op, 0, 0, 7); g.fill(); g.stroke(); }
    else if (m === 'grin') { g.moveTo(cx - 32, my - 6); g.quadraticCurveTo(cx, my + 38, cx + 32, my - 6); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - 34, my - 8, 68, 9); g.restore(); }
    else if (m === 'o') { g.ellipse(cx, my + 6, 13, 17, 0, 0, 7); g.fill(); g.stroke(); }
    else if (m === 'jaw') { g.roundRect(cx - 24, my - 6, 48, 96, 22); g.fill(); g.stroke(); g.fillStyle = '#D9686E'; g.beginPath(); g.ellipse(cx, my + 72, 16, 10, 0, 0, 7); g.fill(); }
    else if (m === 'grit') { g.fillStyle = '#fff'; g.roundRect(cx - 30, my - 8, 60, 26, 9); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); for (const x of [-15, 0, 15]) { g.moveTo(cx + x, my - 8); g.lineTo(cx + x, my + 18); } g.stroke(); }
    else if (m === 'worry') { g.arc(cx, my + 26, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (m === 'flat') { g.moveTo(cx - 20, my + 6); g.lineTo(cx + 20, my + 6); g.stroke(); }
    else if (m === 'smug') { g.moveTo(cx - 24, my + 8); g.quadraticCurveTo(cx + 4, my + 20, cx + 28, my - 6); g.stroke(); }
    else { g.arc(cx, my - 10, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    if (s.dust) { g.fillStyle = 'rgba(206,210,216,0.85)'; for (const [x, y, r] of [[-56, 30, 26], [60, -10, 22], [10, -96, 30]]) { g.beginPath(); g.ellipse(cx + x, hy + y, r * 1.2, r * 0.7, 0.3, 0, 7); g.fill(); } }
    const drops = [[cx + 104, hy - 30, 0.9], [cx - 108, hy - 4, 0.75], [cx + 114, hy + 36, 0.7]];
    for (let i = 0; i < (s.sweat ?? 0) && i < 3; i++) sweatDrop(g, drops[i][0], drops[i][1], drops[i][2]);
    g.restore(); this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the crew (the series cast of episodes 17 and 18)
const inv = new Crew({ woman: true, hair: '#6B3F22', skin: '#F0C29C', h: 1.0 });
const skp = new Crew({ hair: '#2E2420', skin: '#E7B48D', stache: true, h: 1.0 });
const use = (scene, ...o) => o.forEach(x => { if (x.parent !== scene) scene.add(x); x.visible = true; });
const hide = (...o) => o.forEach(x => (x.visible = false));
const put = (c, parent, x, y, z, s = 1, lean = 0) => { if (c.mesh.parent !== parent) parent.add(c.mesh); c.mesh.visible = true; c.mesh.position.set(x, y, z); c.mesh.scale.setScalar(s); };
function sweat2d(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); sweatDrop(ctx, 0, 0, 1.3); ctx.restore(); }
function handW(c, sx, s) {                           // world position of a crew hand (card space -> world)
  const hop = s.hop ?? 0, by = 436 - hop * 50, a = sx < 0 ? (s.armL ?? 0.3) : (s.armR ?? 0.3), x0 = 256 + sx * 110, y0 = by - 56;
  let x1 = x0 + sx * Math.sin(a) * 104, y1 = y0 + Math.cos(a) * 104; const ln = s.lean ?? 0, dx = x1 - 256, dy = y1 - 620; x1 = 256 + dx * Math.cos(ln) - dy * Math.sin(ln); y1 = 620 + dx * Math.sin(ln) + dy * Math.cos(ln);
  const h = c.o.h, lx = ((128 + x1) / 768 - 0.5) * 1.2 * h, ly = (1 - y1 / 640) * h; c.mesh.updateMatrixWorld(true); return c.mesh.localToWorld(V(lx, ly, 0.01));
}
const cards = () => [inv, skp].forEach(c => c.mesh.visible && c.face(cam));
const PX = (x, y, z) => project(V(x, y, z), cam);
const PV = (v) => project(v, cam);
const stage = (p, l, d, lat) => { const f = V(l.x - p.x, 0, l.z - p.z).normalize(); return V(p.x + f.x * d - f.z * lat, 0, p.z + f.z * d + f.x * lat); };   // a ground point at depth d along the view and lat to screen right

// ================================================================ the counter board (TIRES ON THE ROAD); the readouts count the drawn trucks, and the word ILLUSTRATIVE is printed on the board itself
const BC = document.createElement('canvas'); BC.width = 1100; BC.height = 500; const bgc = BC.getContext('2d'); let boardKey = '';
function drawBoard(st) {
  const k = JSON.stringify(st); if (k === boardKey) return; boardKey = k; const g = bgc, w = 1100, h = 500;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 20; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = INK; g.font = '900 70px Inter'; g.fillText('TIRES ON THE ROAD', w / 2, 76); g.fillStyle = RED; g.fillRect(40, 122, w - 80, 8);
  g.fillStyle = '#C9CED6'; g.fillRect(w / 2 - 4, 150, 8, 240);
  [[-1, 'HIS', st.vL, st.fL ?? 1], [1, 'HERS', st.vR, st.fR ?? 1]].forEach(([sx, hd, v, f]) => { const x = w / 2 + sx * w / 4; g.fillStyle = '#4A5260'; g.font = '900 54px Inter'; g.fillText(hd, x, 182);
    const cy = 300; if (v === undefined || v === '--') { g.fillStyle = '#C9CED6'; g.fillRect(x - 90, cy - 9, 70, 18); g.fillRect(x + 20, cy - 9, 70, 18); }
    else { g.save(); g.translate(x, cy + 6); g.scale(1, Math.max(0.05, f)); g.fillStyle = sx > 0 ? RED : '#111'; g.font = '900 170px Inter'; g.fillText(v, 0, 0); g.restore(); } });
  g.fillStyle = '#23272F'; g.beginPath(); g.roundRect(w / 2 - 190, 402, 380, 70, 12); g.fill(); g.fillStyle = '#FFFFFF'; g.font = '800 46px Inter'; g.fillText('ILLUSTRATIVE', w / 2, 439);
}
function board2d(t, t0, st, o = {}) {
  drawBoard(st); const k = pop(t, t0, 0.25); if (k <= 0) return; const bw = o.w ?? 720, bh = bw * 500 / 1100, x = W / 2, y = o.y ?? 222;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.015); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-bw / 2 + 8, -bh / 2 + 10, bw, bh); ctx.drawImage(BC, -bw / 2, -bh / 2, bw, bh); ctx.restore();
}
const flipQ = (t, t0) => Math.round(eback(seg(t, t0, t0 + 0.2)) * 10) / 10;
const TB1 = T(4, 'his') - 0.04, TB2 = T(4, 'hers') - 0.04;
const boardSt = (t) => ({ vL: t >= TB1 ? '12' : '--', vR: t >= TB2 ? '10' : '--', fL: flipQ(t, TB1), fR: flipQ(t, TB2) });

// ================================================================ the hero: a four-axle dump truck with a face (steer axle, the LIFT axle with red hubs, two rear axles with twin tires: 12 tires down, 10 with the lift axle up)
const WR = 0.24, LIFT = 0.22, HUB = 0xD7262E;
const blobTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(20,24,34,0.95)'); gr.addColorStop(0.6, 'rgba(20,24,34,0.6)'); gr.addColorStop(1, 'rgba(20,24,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
function makeWheel(r = WR, w = 0.18, hubC = 0) {
  const g = new THREE.Group(); cyl(r, r, w, toon(0x23272F), { r: [0, 0, Math.PI / 2], to: g }, 22);
  const tr = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; tr.push(box(w * 1.04, 0.035, 0.07, toon(0x3A404B), { p: [0, Math.cos(a) * r, Math.sin(a) * r], r: [a, 0, 0], to: g, cast: false })); } g.userData.tread = tr;
  cyl(r * 0.66, r * 0.66, w + 0.015, toon(hubC ? 0xF4F5F7 : 0xC9CED6), { r: [0, 0, Math.PI / 2], to: g, cast: false }, 16);
  cyl(r * 0.46, r * 0.46, w + 0.04, toon(hubC || 0x8A929E), { r: [0, 0, Math.PI / 2], to: g, cast: false }, 14);
  box(w + 0.05, r * 0.2, r * 0.84, toon(hubC ? 0xFFFFFF : 0x59626F), { to: g, cast: false });       // a bar across the hub, so the spin reads
  return g;
}
class Dump {
  constructor(o = {}) {
    o = this.o = Object.assign({ base: '#63B7B4', baseD: '#3E8E8C', col: 0x63B7B4, bed: 0xF6F7F9, rib: 0xD5DAE1 }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 512; this.cg = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const R = this.root = new THREE.Group(), B = this.body = new THREE.Group(); R.add(B);
    const side = toon(o.col), roof = toon(0xF2F3F5), dark = toon(0x2B2F38), grey = toon(0x8A929E), face = new THREE.MeshBasicMaterial({ map: this.tex });
    box(0.46, 0.12, 3.15, dark, { p: [0, 0.54, 0.12], to: B }); box(0.5, 0.1, 2.3, grey, { p: [0, 0.65, -0.2], to: B });                 // chassis and subframe
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.72), [side, side, roof, dark, face, side]); cab.position.set(0, 0.95, 1.42); cab.castShadow = cab.receiveShadow = true; B.add(cab);
    box(1.04, 0.13, 0.1, dark, { p: [0, 0.44, 1.76], to: B });
    for (const sx of [-1, 1]) { box(0.012, 0.3, 0.38, toon(0x2C3646), { p: [sx * 0.503, 1.12, 1.46], to: B, cast: false }); box(0.05, 0.22, 0.1, dark, { p: [sx * 0.6, 1.12, 1.72], to: B }); box(0.12, 0.025, 0.025, dark, { p: [sx * 0.55, 1.2, 1.72], to: B, cast: false }); }
    cyl(0.04, 0.04, 0.5, toon(0xC9CED6), { p: [0.4, 1.32, 1.03], to: B }, 10);
    const bed = this.bed = new THREE.Group(); bed.position.set(0, 0.7, -1.38); B.add(bed); const bm = toon(o.bed), rb = toon(o.rib);     // the dump body tips about its rear hinge
    box(1.04, 0.06, 2.36, bm, { p: [0, 0.03, 1.18], to: bed });
    for (const sx of [-1, 1]) { box(0.05, 0.56, 2.36, bm, { p: [sx * 0.495, 0.3, 1.18], to: bed }); box(0.07, 0.07, 2.4, toon(o.col), { p: [sx * 0.5, 0.6, 1.18], to: bed, cast: false });
      for (const z of [0.3, 0.75, 1.2, 1.65, 2.1]) box(0.03, 0.5, 0.06, rb, { p: [sx * 0.53, 0.3, z], to: bed, cast: false }); }
    box(1.04, 0.74, 0.05, bm, { p: [0, 0.37, 2.34], to: bed }); box(1.04, 0.05, 0.56, bm, { p: [0, 0.74, 2.6], to: bed }); box(1.0, 0.52, 0.05, rb, { p: [0, 0.3, 0.02], r: [-0.12, 0, 0], to: bed });
    this.heap = new THREE.Group(); this.heap.position.set(0, 0.06, 1.2); bed.add(this.heap);                                          // gravel
    mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x8D96A1), { s: [0.44, 0.84, 1.08], to: this.heap });
    [[-0.18, 0.56, 0.35, 0.2], [0.2, 0.52, -0.3, 0.22], [0.05, 0.66, 0.05, 0.2], [-0.15, 0.48, -0.6, 0.18], [0.16, 0.44, 0.65, 0.17]].forEach(([x, y, z, r]) => sph(r, toon(0x9AA3AD), { p: [x, y, z], to: this.heap }, 10));
    const LA = this.LA = new THREE.Group(); LA.position.set(0, WR, 0.55); R.add(LA);                                                   // the lift axle: one beam, two wheels, red hubs
    cyl(0.045, 0.045, 0.9, toon(0x6B7280), { r: [0, 0, Math.PI / 2], to: LA }, 10);
    this.liftW = [-1, 1].map(sx => { const w = makeWheel(WR, 0.18, HUB); w.position.x = sx * 0.47; LA.add(w); return w; });
    this.blobs = [-1, 1].map(sx => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.66), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.5 })); b.rotation.x = -Math.PI / 2; b.position.set(sx * 0.47, 0.009, 0.55); b.renderOrder = 2; R.add(b); return b; });   // the lift wheels' shadow stays on the road
    this.bags = [-1, 1].map(sx => cyl(0.07, 0.07, 1, toon(0x3A404B), { p: [sx * 0.2, 0.4, 0.55], to: R, cast: false }, 12));
    this.wheels = []; const addW = (x, z, w = 0.18) => { const m = makeWheel(WR, w); m.position.set(x, WR, z); R.add(m); this.wheels.push(m); return m; };
    for (const sx of [-1, 1]) { addW(sx * 0.47, 1.35); for (const z of [-0.42, -0.97]) { addW(sx * 0.375, z, 0.165); addW(sx * 0.555, z, 0.165); } }
    for (const z of [1.35, -0.42, -0.97]) cyl(0.04, 0.04, 0.9, toon(0x6B7280), { p: [0, WR, z], r: [0, 0, Math.PI / 2], to: R, cast: false }, 8);
    this.key = ''; this.bald = 0; this.draw({}); this.at(0, 0, {});
  }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawTruckFront(this.cg, s, this.o); this.tex.needsUpdate = true; }
  at(x, z, s = {}, yaw = 0) {
    this.root.position.set(x, 0, z); this.root.rotation.set(0, yaw, 0); this.root.visible = true; const sp = s.spin ?? z / WR; this.wheels.forEach(w => (w.rotation.x = sp));
    const lift = s.lift ?? 0, load = s.load ?? 0; this.LA.position.y = WR + lift * LIFT; this.liftW.forEach(w => (w.rotation.x = s.lspin ?? (lift < 0.02 ? sp : 0)));
    const bh = Math.max(0.02, 0.48 - this.LA.position.y - 0.04); this.bags.forEach(b => { b.scale.y = bh; b.position.y = this.LA.position.y + 0.04 + bh / 2; });
    this.heap.visible = load > 0.02; this.heap.scale.set(1, Math.max(0.02, load), 1); this.bed.rotation.x = -(s.tilt ?? 0); this.body.rotation.x = s.pitch ?? 0; this.body.position.y = s.dy ?? 0;
    this.blobs.forEach(b => { b.visible = !s.noblob; b.scale.setScalar(1 - 0.28 * lift); b.material.opacity = 0.55 - 0.15 * lift; });
    const bald = s.bald ?? 0; if (bald !== this.bald) { this.bald = bald; this.liftW.forEach(w => w.userData.tread.forEach(b => b.scale.set(1, 1 - 0.95 * bald, 1 - 0.6 * bald))); }
  }
  P(x, y, z) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(x, y, z)); }
}

// ================================================================ a plain tractor and a grey flatbed semi-trailer with three axles; the front trailer axle lifts (red hubs). No face, no markings.
const TR = 0.22, TLIFT = 0.17, AIRC = new THREE.Color(0x9FDCFB), OFFC = new THREE.Color(0x3F4652);
class Rig {
  constructor() {
    const R = this.root = new THREE.Group(), dark = toon(0x2B2F38), mid = toon(0x8A929E), tr = new THREE.Group(), tl = this.trailer = new THREE.Group(); R.add(tr); R.add(tl);
    box(1.0, 0.95, 0.75, toon(0xDDE2E8), { p: [0, 0.98, 2.95], to: tr }); box(0.9, 0.3, 0.02, toon(0x2C3646), { p: [0, 1.14, 3.33], to: tr, cast: false }); box(1.04, 0.13, 0.1, dark, { p: [0, 0.44, 3.32], to: tr }); box(0.46, 0.12, 2.1, dark, { p: [0, 0.52, 2.3], to: tr });
    for (const sx of [-1, 1]) { box(0.012, 0.3, 0.38, toon(0x2C3646), { p: [sx * 0.503, 1.14, 3.0], to: tr, cast: false }); cyl(0.05, 0.05, 0.08, toon(0xFFF3C4), { p: [sx * 0.36, 0.62, 3.33], r: [Math.PI / 2, 0, 0], to: tr, cast: false }, 10); }
    box(0.6, 0.06, 0.5, mid, { p: [0, 0.62, 1.75], to: tr });
    this.wheels = []; const addW = (x, z, w = 0.17) => { const m = makeWheel(TR, w); m.position.set(x, TR, z); tr.add(m); this.wheels.push(m); };
    for (const sx of [-1, 1]) { addW(sx * 0.47, 2.9); addW(sx * 0.38, 1.75, 0.16); addW(sx * 0.555, 1.75, 0.16); }
    this.deckM = toon(0xC3C9D1, { transparent: true }); this.railM = toon(0x6B7280, { transparent: true });
    box(1.06, 0.09, 4.3, this.deckM, { p: [0, 0.83, -0.05], to: tl }); for (const sx of [-1, 1]) box(0.08, 0.14, 4.0, this.railM, { p: [sx * 0.3, 0.72, -0.15], to: tl }); box(1.06, 0.5, 0.06, this.deckM, { p: [0, 1.1, 2.07], to: tl });
    for (const sx of [-1, 1]) box(0.06, 0.52, 0.06, mid, { p: [sx * 0.36, 0.4, 0.75], to: tl });
    this.ax = [-0.75, -1.3, -1.85].map((z, i) => { const g = new THREE.Group(); g.position.set(0, TR, z); tl.add(g); cyl(0.045, 0.045, 0.9, toon(0x59626F), { r: [0, 0, Math.PI / 2], to: g }, 10);
      g.userData.w = [-1, 1].map(sx => { const m = makeWheel(TR, 0.2, i === 0 ? HUB : 0); m.position.x = sx * 0.47; g.add(m); return m; }); return g; });
    this.mech = this.ax.map((g, i) => { const z = g.position.z, m = { ride: [], lift: [], arm: [] };                       // per side: a hanger, a trailing arm, the ride air spring over the axle; on the lift axle a small lift air spring under the arm
      for (const sx of [-1, 1]) { const x = sx * 0.3; box(0.07, 0.3, 0.1, toon(0x6B7280), { p: [x, 0.5, z + 0.36], to: tl, cast: false });
        const ag = new THREE.BoxGeometry(0.05, 0.05, 1); ag.translate(0, 0, -0.5); m.arm.push(mesh(ag, toon(0x4A5260), { p: [x, 0.4, z + 0.36], to: tl, cast: false }));
        const rg = new THREE.CylinderGeometry(1, 1, 1, 14); rg.translate(0, 0.5, 0); m.ride.push(mesh(rg, toon(0x4A5260), { p: [x, 0.3, z], to: tl, cast: false }));
        if (i === 0) { box(0.1, 0.03, 0.18, toon(0x6B7280), { p: [x, 0.13, z + 0.19], to: tl, cast: false }); box(0.03, 0.26, 0.03, toon(0x6B7280), { p: [x, 0.26, z + 0.3], to: tl, cast: false });
          const lg = new THREE.CylinderGeometry(1, 1, 1, 14); lg.translate(0, 0.5, 0); m.lift.push(mesh(lg, toon(0x4A5260), { p: [x, 0.145, z + 0.19], to: tl, cast: false })); } }
      return m; });
    this.crates = [1.25, 0.3, -0.75].map((z) => { const g = new THREE.Group(); box(0.82, 0.42, 0.78, toon(0xECE6D6), { to: g }); for (const y of [-0.12, 0.12]) box(0.84, 0.05, 0.8, toon(0xCFC6AE), { p: [0, y, 0], to: g, cast: false }); g.position.set(0, 1.085, z); tl.add(g); return g; });
    this.at(0, 0, 0, {});
  }
  axle(i, lift, air = {}) {
    const g = this.ax[i], y = TR + lift * TLIFT, m = this.mech[i]; g.position.y = y; const ra = air.ride ?? (1 - lift), la = air.lift ?? lift;
    m.arm.forEach(a => { const dy = y - 0.4; a.scale.z = Math.hypot(0.36, dy); a.rotation.x = Math.atan2(dy, 0.36); });
    m.ride.forEach(b => { const r = lerp(0.07, 0.125, ra); b.position.y = y + 0.05; b.scale.set(r, Math.max(0.03, 0.65 - y - 0.05), r); b.material.color.copy(OFFC).lerp(AIRC, ra); });
    m.lift.forEach(b => { const top = y + (0.4 - y) * (0.19 / 0.36) - 0.03, r = lerp(0.045, 0.1, la); b.scale.set(r, Math.max(0.03, top - 0.145), r); b.material.color.copy(OFFC).lerp(AIRC, la); });
  }
  at(x, z, yaw = 0, s = {}) {
    this.root.position.set(x, 0, z); this.root.rotation.set(0, yaw, 0); this.root.visible = true; this.wheels.forEach(w => (w.rotation.x = z / TR)); const lift = s.lift ?? 0;
    [0, 1, 2].forEach(i => { this.axle(i, i === 0 ? lift : 0, i === 0 ? (s.air ?? {}) : { ride: s.ride ?? 0.6 }); this.ax[i].userData.w.forEach(w => (w.rotation.x = i === 0 && lift > 0.05 ? (s.lspin ?? 0) : z / TR)); });
    this.crates.forEach((c, i) => { const k = (s.crates ?? [0, 0, 0])[i]; c.visible = k > 0; c.position.x = -(1 - eout(clamp(k))) * 1.9; });
    const see = s.see ?? 0; this.deckM.opacity = lerp(1, 0.2, see); this.railM.opacity = lerp(1, 0.28, see); const gk = s.ghost ?? 1;
    if (gk !== this.gk) { this.gk = gk; this.ax.forEach(g => g.userData.w[1].traverse(o => { if (o.material) { o.material.transparent = gk < 1; o.material.opacity = gk; o.material.depthWrite = gk >= 1; o.castShadow = gk >= 1 && o.geometry.type === 'CylinderGeometry'; } })); }
  }
  P(x, y, z) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(x, y, z)); }
}

// ================================================================ scene S: the daylight test track (white ground, two pale grey lanes, low white walls and sheds)
const LX = 1.35;
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xEEF2F6, 40, 170);
const SKYD = [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#EEF2F6'], [1, '#EEF2F6']];
const SKYN = [[0, '#0E1434'], [0.38, '#232B5C'], [0.5, '#313A6A'], [1, '#313A6A']];
skyDome(S, SKYD, 300); const domeN = skyDome(S, SKYN, 290); domeN.material.transparent = true; domeN.material.opacity = 0;
const LS = lights(S, { pos: [6, 12, 8], span: 9, sunI: 2.2, hemi: 1.2 });
mesh(new THREE.PlaneGeometry(900, 900), toon(0xECEFF3), { r: [-Math.PI / 2, 0, 0], p: [0, -0.003, 0], to: S, cast: false });
{ const rt = canvasTex(256, 512, (q, w, h) => { q.fillStyle = '#B7BEC8'; q.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 700; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,46,58'},${0.05 + r() * 0.07})`; q.fillRect(r() * w, r() * h, 3, 3); }
    q.fillStyle = '#F6F7F9'; q.fillRect(6, 0, 8, h); q.fillRect(w - 14, 0, 8, h); q.fillStyle = 'rgba(70,78,92,0.4)'; q.fillRect(14, 0, w - 28, 5); q.fillRect(14, h / 2, w - 28, 5); });
  rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(1, 60); const rm = new THREE.MeshToonMaterial({ map: rt, gradientMap: GM }), rs = toon(0xB7BEC8);
  for (const x of [-LX, LX]) { const road = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 360), [rs, rs, rm, rs, rs, rs]); road.position.set(x, -0.018, 0); road.receiveShadow = true; S.add(road); }
  for (const sx of [-1, 1]) { box(0.3, 0.45, 360, toon(0xF4F5F7), { p: [sx * 5.6, 0.225, 0], to: S }); box(0.32, 0.08, 360, toon(0xAEB5BF), { p: [sx * 5.6, 0.49, 0], to: S, cast: false }); }
  const r = rnd(11); for (const sx of [-1, 1]) for (let z = -100; z < 100; z += 0) { const d = 5 + r() * 6, h = 1.6 + r() * 2.2; if (r() < 0.7) { box(4, h, d - 1, toon([0xF4F5F7, 0xE6E9EE, 0xDDE2E8][Math.floor(r() * 3)]), { p: [sx * 9.5, h / 2, z + d / 2], to: S }); box(4.2, 0.14, d - 0.8, toon(0xAEB5BF), { p: [sx * 9.5, h + 0.07, z + d / 2], to: S, cast: false }); } z += d; }
  for (let z = -120; z <= 120; z += 4) for (const x of [-5.6, 5.6]) { cyl(0.045, 0.045, 0.5, toon(0xF8F9FA), { p: [x, 0.78, z], to: S }, 8); cyl(0.05, 0.05, 0.12, toon(0x59626F), { p: [x, 0.92, z], to: S, cast: false }, 8); } }
// cumulative wear on her lane: the wheel paths darken and rut a little more with every pass (never a crack)
const wearM = new THREE.MeshBasicMaterial({ color: 0x2B2F38, transparent: true, opacity: 0, depthWrite: false }), wearE = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false });
const wearG = new THREE.Group(); S.add(wearG); for (const sx of [-1, 1]) { mesh(new THREE.PlaneGeometry(0.36, 22), wearM, { r: [-Math.PI / 2, 0, 0], p: [sx * 0.465, 0.006, 0], to: wearG, cast: false, recv: false }); for (const e of [-1, 1]) mesh(new THREE.PlaneGeometry(0.03, 22), wearE, { r: [-Math.PI / 2, 0, 0], p: [sx * 0.465 + e * 0.2, 0.007, 0], to: wearG, cast: false, recv: false }); }
const wear = (k, x = LX, z = 0) => { wearG.visible = k > 0.005; wearG.position.set(x, 0, z); wearM.opacity = 0.6 * k; wearE.opacity = 0.55 * k; };
// the control posts (waist high, a lever, the word LIFT)
const liftTex = canvasTex(256, 160, (q, w, h) => { hazard(q, 0, 0, w, h, 18); q.fillStyle = '#FFFFFF'; q.fillRect(14, 14, w - 28, h - 28); q.fillStyle = '#111'; q.font = '900 96px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('LIFT', w / 2, h / 2 + 6); });
function makePost() { const g = new THREE.Group(), m = toon(0xAEB5BF); cyl(0.11, 0.13, 0.03, toon(0x8A929E), { p: [0, 0.015, 0], to: g }, 12); cyl(0.03, 0.03, 0.27, m, { p: [0, 0.15, 0], to: g }, 10);
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.07), [m, m, m, m, new THREE.MeshBasicMaterial({ map: liftTex }), m]); bx.position.set(0, 0.33, 0); bx.castShadow = true; g.add(bx);
  const rg = new THREE.CylinderGeometry(0.016, 0.016, 1, 8); rg.translate(0, 0.5, 0); const rod = new THREE.Mesh(rg, toon(0x59626F)), knob = sph(0.045, toon(0xFFD23F), { cast: false }, 12); S.add(g); S.add(rod); S.add(knob); return { g, rod, knob }; }
function postAt(p, x, z, hand) { p.g.visible = p.rod.visible = p.knob.visible = true; p.g.position.set(x, 0, z); p.g.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
  const a = V(x, 0.38, z), h = hand ?? V(x + 0.03, 0.6, z + 0.03), d = h.clone().sub(a), L = d.length(); p.rod.position.copy(a); p.rod.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); p.rod.scale.set(1, L, 1); p.knob.position.copy(h); }
const postH = makePost(), postS = makePost();
const dock = box(1.5, 0.87, 4.6, toon(0xE4E8ED), { p: [0, 0.435, 0], to: S }); dock.visible = false;
const pile = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x8D96A1), { s: [0.5, 0.26, 0.5], to: S }); pile.visible = false;
const HER = new Dump({}), HIS = new Dump({ base: '#D8CDB4', baseD: '#B4A888', col: 0xD8CDB4, bed: 0xE9ECF0, rib: 0xC9CED6 }), rig = new Rig();
// small loose bits (rubber crumbs, gravel)
const bits = []; { const g = new THREE.BoxGeometry(1, 1, 1); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(g, toon(0x23272F)); m.visible = false; S.add(m); bits.push(m); } }
function spray(t, n, fn, col, size) { bits.forEach((m, i) => { const p = i < n ? fn(i) : null; if (!p) { m.visible = false; return; } m.visible = true; m.position.copy(p); m.scale.setScalar(size * (0.7 + 0.06 * ((i * 37) % 10))); m.rotation.set(i + t * 9, i * 2 + t * 7, 0); m.material.color.set(col); }); }

const night = (k) => { domeN.material.opacity = k; LS.hemi.intensity = lerp(1.2, 0.45, k); LS.sun.intensity = lerp(2.2, 0.35, k); LS.hemi.color.set(0xcfe3ff).lerp(new THREE.Color(0x6070B0), k); LS.sun.color.set(0xfff1d0).lerp(new THREE.Color(0x8FA0D8), k); S.fog.color.set(0xEEF2F6).lerp(new THREE.Color(0x2A3160), k); };
function sunAt(L, p, off = [5, 11, 7]) { L.sun.position.set(p.x + off[0], p.y + off[1], p.z + off[2]); L.sun.target.position.copy(p); L.sun.target.updateMatrixWorld(); }
function track(t, o = {}) {                          // reset scene S for a shot
  [inv, skp].forEach(c => { c.mesh.visible = false; c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); });
  [HER.root, HIS.root, rig.root].forEach(x => { if (x.parent !== S) S.add(x); x.visible = false; });
  [postH, postS].forEach(p => (p.g.visible = p.rod.visible = p.knob.visible = false)); bits.forEach(m => (m.visible = false)); dock.visible = pile.visible = false;
  wear(o.wear ?? 0, LX, o.wearZ ?? 0); night(o.night ?? 0);
}
// ---------------------------------------------------------------- 2D helpers
function puff(p, k, s = 1) {                         // a dust puff on the road
  if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 0.85 * (1 - k); ctx.fillStyle = '#FAFBFC'; ctx.strokeStyle = 'rgba(110,118,132,0.55)'; ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, d = (30 + 120 * eout(k)) * s * (0.6 + 0.1 * ((i * 7) % 5)), r = (22 + 34 * k) * s * (0.7 + 0.15 * (i % 3)); ctx.beginPath(); ctx.arc(p[0] + Math.cos(a) * d * 1.4, p[1] - Math.abs(Math.sin(a)) * d * 0.4, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function speed(x, y, n, len, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 8; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 34); ctx.lineTo(x + len * (1 - 0.25 * (i % 2)), y + i * 34); ctx.stroke(); } ctx.restore(); }
function loadArrow(x, y0, y1, w, a = 1, col = INK) { // a load arrow pointing down, its width the share of the load
  if (a <= 0.01 || w < 2) return; ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; const hw = w * 0.5 + 26, hl = Math.min(64, (y1 - y0) * 0.45);
  ctx.beginPath(); ctx.moveTo(x - w / 2, y0); ctx.lineTo(x + w / 2, y0); ctx.lineTo(x + w / 2, y1 - hl); ctx.lineTo(x + hw, y1 - hl); ctx.lineTo(x, y1); ctx.lineTo(x - hw, y1 - hl); ctx.lineTo(x - w / 2, y1 - hl); ctx.closePath();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
const mix = (c0, c1, k) => { const a = new THREE.Color(c0).lerp(new THREE.Color(c1), clamp(k)); return `rgb(${Math.round(a.r * 255)},${Math.round(a.g * 255)},${Math.round(a.b * 255)})`; };
function chev(x, y, dir, a = 1, s = 1) {             // a white chevron with an ink edge: which way the axle moves
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s * dir); ctx.lineJoin = ctx.lineCap = 'round';
  for (const dy of [0, 38]) { ctx.beginPath(); ctx.moveTo(-34, dy + 16); ctx.lineTo(0, dy - 16); ctx.lineTo(34, dy + 16); ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 11; ctx.stroke(); } ctx.restore();
}
function glowUnder(x, y, a, r = 150) {               // pressure on the road under a wheel: redder with the load, pale when shared
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(215,38,46,${0.9 * a})`); g.addColorStop(0.5, `rgba(215,38,46,${0.4 * a})`); g.addColorStop(1, 'rgba(215,38,46,0)');
  ctx.save(); ctx.beginPath(); ctx.rect(x - r, y, 2 * r, r); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x - r, y, 2 * r, r); ctx.restore();
}
function trailerIcon(x, y, s = 1, col = INK) {       // a small empty flatbed trailer, the front axle of three lifted
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.fillRect(-64, -14, 128, 9); ctx.fillRect(48, -34, 9, 22); ctx.fillRect(50, -5, 6, 22);
  [[-52, 8], [-28, 8], [-4, -1]].forEach(([wx, wy], i) => { ctx.beginPath(); ctx.arc(wx, wy + 6, 11, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.beginPath(); ctx.arc(wx, wy + 6, 4.5, 0, 7); ctx.fillStyle = i === 2 ? RED : '#FFFFFF'; ctx.fill(); });
  ctx.fillStyle = col; ctx.fillRect(-70, 25, 140, 3); ctx.restore();
}
function gauge(x, y, r, lvl, name, k) {              // a fuel gauge (no letters): the needle sinks toward the red end
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(5, 8, r + 16, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r + 16, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 18; ctx.strokeStyle = '#C9CED6'; ctx.beginPath(); ctx.arc(0, 14, r - 18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.strokeStyle = RED; ctx.beginPath(); ctx.arc(0, 14, r - 18, Math.PI * 1.08, Math.PI * 1.24); ctx.stroke();
  const a = Math.PI * (1.1 + 0.8 * lvl); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(Math.cos(a) * (r - 30), 14 + Math.sin(a) * (r - 30)); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 14, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 36); ctx.quadraticCurveTo(20, 62, 0, 74); ctx.quadraticCurveTo(-20, 62, 0, 36); ctx.fill(); ctx.restore();
  tag(name, x, y + r + 66, { size: 40, scale: k });
}
function moon(x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#F4F1E0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(180,176,150,0.6)'; for (const [dx, dy, r] of [[-18, -14, 13], [16, 12, 10], [8, -26, 7]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } ctx.restore(); }
function sunDisc(x, y, a, t) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 0.8); ctx.strokeStyle = '#FFB020'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 84, Math.sin(an) * 84); ctx.lineTo(Math.cos(an) * 116, Math.sin(an) * 116); ctx.stroke(); } ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
// ================================================================ scene U: the white schematic space (s10 the see-through pavement, s13 the see-through trailer)
const U = new THREE.Scene(); U.background = new THREE.Color(0xF2F4F7); const LU = lights(U, { pos: [5, 11, 7], span: 6, sunI: 2.0, hemi: 1.35, sky: 0xffffff, ground: 0xc4cad3 });
const uGround = box(40, 0.05, 5, toon(0xD9DEE4), { p: [0, -0.026, 0], to: U, cast: false });

// ================================================================ shots (every cut keyed to a word of the take)
const C = { s02: T(2, 'that') - 0.14, s03: T(2, 'lifted') - 0.18, s04: T(3, 'wheels') - 0.03, s04b: T(3, 'put') - 0.07, s05: T(4, 'the') - 0.02, s05b: T(4, 'his') - 0.3, s05c: T(4, 'hers') - 0.1, s06: T(5, 'so') - 0.02,
  s07: T(6, 'his') - 0.02, s07b: T(6, 'it') - 0.05, s08: T(7, 'hers') - 0.02, s08b: T(7, 'in') - 0.06, s08c: T(7, 'lifted') - 0.07, s09: T(8, 'overnight') + 0.01, s09b: T(8, 'and') - 0.05, s10: T(9, 'now'),
  s11: T(11, 'so'), s12: T(12, 'load') + 0.03, s13: T(13, 'air') - 0.02, s14: T(14, 'a') + 0.05, s15: T(15, 'those') + 0.01 };

// ---------------------------------------------------------------- frame 0 and the last line: the same low view of the lifted red-hub wheel, the inventor at the lever (the replay loops)
const HZ = 0, liftK = (k) => lerp(0.58, 1, eout(clamp(k / 1.2)));           // already off the road at frame 0 (0.13 of 0.22 units) and still rising to 1.2 s
const HP = V(LX + 1.135, 0.3, HZ - 0.4455), HL = V(LX + 0.635, 0.177, HZ + 0.4205);         // 60 degrees off the side, from behind the wheel, pitched down a little so the road under the tire sits above the caption tape
function heroCam(t, tA) { const k = t - tA; look(V(HP.x + 0.012 * k, HP.y, HP.z - 0.02 * k), HL, 62); }
function heroShot(t, tA, o = {}) {
  const k = t - tA, lf = liftK(k), up = k > 1.3; track(t);
  HER.draw({ mood: up ? 'proud' : 'grin', look: [0.5, 0.5], blink: blinkAt(t, 0.5) }); HER.at(LX, HZ, { lift: lf, lspin: 1.3 * k, tilt: o.tilt ?? 0 });
  heroCam(t, tA);
  const st = { armR: -2.0, armL: up ? 2.7 : 0.35, pL: up ? 'thumb' : undefined, mouth: 'grin', look: up ? [0, 0] : [0.7, 0.2], bL: up ? 1.3 : 0.8, bR: up ? 1.3 : 0.8, blink: blinkAt(t, 0.2), lean: 0.05, hop: 0.3 * Math.max(0, Math.sin(seg(k, 1.22, 1.62) * Math.PI)) };
  const ip = stage(HP, HL, 1.62, -0.36), pp = stage(HP, HL, 1.46, -0.215); put(inv, S, ip.x, 0, ip.z, 0.85); inv.draw(t, st);
  if (o.sk) { const sp = stage(HP, HL, o.skP[0], o.skP[1]); put(skp, S, sp.x, o.skY ?? 0, sp.z, 0.85); skp.draw(t, o.sk); }
  cards(); postAt(postH, pp.x, pp.z, handW(inv, 1, st)); sunAt(LS, V(LX, 0, HZ + 0.8), [7, 11, -5]); paint(S, cam);
  puff(PV(HER.P(0.56, 0, 0.55)), seg(k, -0.3, 0.8), 1.2);
  const ck = seg(k, 1.2, 1.6); if (ck > 0 && ck < 1) { const c = PV(HER.P(0.57, WR + LIFT, 0.55)); ctx.save(); ctx.globalAlpha = 1 - ck; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 12; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.42, r0 = 330 + 50 * ck, r1 = r0 + 70; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(a) * r0 * 0.62, c[1] + Math.sin(a) * r0); ctx.lineTo(c[0] + Math.cos(a) * r1 * 0.62, c[1] + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }
}
function s01(t) { heroShot(t, 0); dramatized(); }
function s02(t) {        // the same wheel closer, from lower and a little behind: it hangs and spins down; one beam joins it to its twin on the far side; daylight under both; the road starts to roll by
  const t0 = C.s02, k = t - t0, z = HZ + 1.6 * Math.pow(Math.max(0, k - 0.7), 2); track(t);
  HER.draw({ mood: 'grin' }); HER.at(LX, z, { lift: 1, lspin: 1.6 + 3.0 * (1 - Math.exp(-k * 1.1)) });
  look(V(LX + 1.0, 0.13 + 0.015 * k, z - 0.34 - 0.04 * k), V(LX + 0.36, 0.2, z + 0.55), 54);
  sunAt(LS, V(LX, 0, z + 0.5)); paint(S, cam); dramatized();
}
function s03(t) {        // the stake: heaped with gravel and the axle up, three quick passes over one strip; the wheel paths darken and rut a little more each time; the truck winces
  const t0 = C.s03, D = (C.s04 - t0) / 3, i = Math.min(2, Math.floor((t - t0) / D)), u = (t - t0 - i * D) / D, z = lerp(-8, 4.6, u);
  track(t, { wear: (i + ease(seg(z, -4, 2.5))) / 3 });
  HER.draw({ mood: i === 2 ? 'wince' : (i === 1 ? 'worry' : 'gulp'), look: [0.3, 0.6], sweat: i }); HER.at(LX, z, { lift: 1, load: 1, lspin: 0, dy: -0.025 });
  look(V(LX + 1.7, 0.8, 5.0), V(LX + 0.25, 0.3, 0.4), 46); sunAt(LS, V(LX, 0, 0.5)); paint(S, cam); dramatized();
}
function s04(t) {        // line 3: the skeptic runs in beside the rolling truck with a wrench and points at the hanging wheel; the truck's eyes swivel to him
  const t0 = C.s04, k = t - t0, z = 0.3 * k, run = 1 - ease(seg(k, 0, 0.5)), pt = t > T(3, 'belong') - 0.1; track(t);
  HER.draw({ mood: pt ? 'worry' : 'smile', look: pt ? [0.9, 0.3] : [0, 0], blink: blinkAt(t, 0.5) }); HER.at(LX, z, { lift: 1, lspin: 0.5 * k });
  const P = V(LX + 2.7, 1.0, z + 5.4), L = V(LX + 0.3, 0.42, z + 1.0); look(P, L, 40);
  const sp = stage(P, L, 3.5, -0.12 - run * 1.2); put(skp, S, sp.x, 0, sp.z, 1.0);
  skp.draw(t, { armR: pt ? 1.75 : 0.6, pR: pt ? 'finger' : undefined, armL: 2.5 + 0.2 * Math.sin(t * 14), pL: 'wrench', toolA: 2.9, mouth: t > T(3, 'wheels') ? 'jaw' : 'o', bL: -0.5, bR: -0.5, bt: -0.6, look: [0.7, 0.1], hop: run > 0.02 ? Math.abs(Math.sin(t * 16)) * 0.5 : 0, lean: -run * 0.2 });
  cards(); sunAt(LS, V(LX, 0, z + 0.8)); paint(S, cam); dramatized();
}
function s04b(t) {       // "Put them down!": he shakes the wrench; the inventor at the lever shrugs; the wheel stays up
  const t0 = C.s04b, k = t - t0, z = 0.3 * (C.s04b - C.s04) + 0.1 * k; track(t);
  HER.draw({ mood: 'smug', look: [0.9, 0.2], blink: blinkAt(t, 0.5) }); HER.at(LX, z, { lift: 1, lspin: 0.2 * k });
  const P = V(LX + 4.1, 0.85, z + 2.9), L = V(LX + 0.6, 0.14, z + 0.72); look(P, L, 40);
  const sp = stage(P, L, 3.05, -0.38), ip = stage(P, L, 3.2, 0.36); put(skp, S, sp.x, 0, sp.z, 0.95); put(inv, S, ip.x, 0, ip.z, 0.95);
  const sh = t > T(3, 'them') - 0.05, ist = sh ? { armL: 2.15, armR: 2.15, fL: 5, fR: 5, mouth: 'smug', look: [-0.7, 0], bL: 1.2, bR: 1.2, lean: 0.07, blink: blinkAt(t, 0.2) } : { armL: 0.4, armR: 1.2, mouth: 'smile', look: [-0.7, 0], bL: 0.5, bR: 0.5 };
  skp.draw(t, { armR: 0.5, armL: 2.6 + 0.3 * Math.sin(t * 22), pL: 'wrench', toolA: 2.9, mouth: 'jaw', bL: -0.6, bR: -0.6, bt: -0.7, look: [0.8, 0], hop: Math.abs(Math.sin(t * 13)) * 0.35, flush: 1 });
  inv.draw(t, ist); cards(); const pp = stage(P, L, 3.25, 0.66); postAt(postH, pp.x, pp.z, sh ? undefined : handW(inv, 1, ist)); sunAt(LS, V(LX, 0, z + 0.8)); paint(S, cam); dramatized();
}
// ---------------------------------------------------------------- line 4: the two-lane test, both trucks empty
function s05(t) {        // wide: his truck left (every wheel down), hers right (axle up), the crew between; the board; lane tags
  const t0 = C.s05, k = t - t0, z = -1.2 + 1.2 * ease(seg(k, 0, 1.6)); track(t);
  HIS.draw({ mood: 'smile', look: [0.4, 0.1], blink: blinkAt(t, 1.3) }); HER.draw({ mood: 'grin', look: [-0.4, 0.1], blink: blinkAt(t, 0.5) }); HIS.at(-LX, z, {}); HER.at(LX, z, { lift: 1, lspin: 0 });
  put(skp, S, -0.36, 0, 5.3, 1.15); put(inv, S, 0.38, 0, 5.2, 1.15);
  skp.draw(t, { armL: 2.0, armR: 0.3, pL: 'wrench', toolA: 2.9, mouth: 'smug', look: [-0.7, 0.1], bL: 0.5, bR: 0.9, blink: blinkAt(t, 0.6) });
  inv.draw(t, { armL: 0.3, armR: 2.2, pR: 'thumb', mouth: 'grin', look: [0.7, 0.1], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) });
  mv(t, t0, C.s05b, V(0, 2.0, 10.6), V(0, 1.9, 10.1), V(0, 0.3, 1.0), V(0, 0.3, 1.0), 42); cards(); sunAt(LS, V(0, 0, 0)); paint(S, cam);
  const a = PV(HIS.P(0, 1.5, 1.4)), b = PV(HER.P(0, 1.5, 1.4));
  tag('HIS', a[0], a[1] - 60, { scale: pop(t, t0 + 0.2), size: 50 }); tag('HERS', b[0], b[1] - 60, { scale: pop(t, t0 + 0.4), size: 50 });
  board2d(t, t0 + 0.05, boardSt(t)); dramatized();
}
function rowShot(t, tr, x, tA, o) {                  // the wheel row of one truck from the front corner, low: steer wheel, the red-hub wheel, the twin tires
  const k = t - tA, z = 0.25 * k; tr.at(x, z, o); look(V(x + 2.15, 0.5, z + 2.9 + 0.03 * k), V(x + 0.5, 0.26, z + 0.55), 40); sunAt(LS, V(x, 0, z + 0.5)); paint(S, cam);
}
function s05b(t) {       // "his wheels down": his row, every tire on the road. Board HIS 12
  track(t); HIS.draw({ mood: 'smile', look: [0.8, 0.5] }); rowShot(t, HIS, -LX, C.s05b, {});
  const p = PV(HIS.P(0.56, 0.52, 0.55)); tag('HIS', 190, 1100, { size: 54, scale: pop(t, C.s05b + 0.05) }); board2d(t, 0, boardSt(t)); dramatized();
}
function s05c(t) {       // "hers lifted": the same view of her row, the red-hub wheel hangs in the air. Board HERS 10
  track(t); HER.draw({ mood: 'grin', look: [0.8, 0.5] }); rowShot(t, HER, LX, C.s05c, { lift: 1, lspin: 0.8 * (t - C.s05c) });
  tag('HERS', 205, 1100, { size: 54, scale: pop(t, C.s05c + 0.05) }); board2d(t, 0, boardSt(t)); dramatized();
}
function s06(t) {        // line 5, the question: the skeptic and the inventor either side of the hanging red-hub wheel; she flicks it and it spins free; he scratches his helmet
  const t0 = C.s06, tf = T(5, 'why') + 0.05, fl = t > tf, sc = t > T(5, 'drive') - 0.1; track(t);
  HER.draw({ mood: 'smile' }); HER.at(LX, 0, { lift: 1, lspin: fl ? 14 * (1 - Math.exp(-(t - tf) * 0.9)) : 0 });
  put(skp, S, LX + 0.85, 0, 1.07, 1.0); put(inv, S, LX + 0.85, 0, 0.03, 1.0);
  skp.draw(t, { armL: 0.4, armR: sc ? 2.75 + 0.12 * Math.sin(t * 15) : 0.5, pL: 'wrench', toolA: 0.4, mouth: sc ? 'flat' : 'o', bL: sc ? 1.3 : 0.4, bR: sc ? -0.3 : 0.4, bt: 0.3, look: [0.8, 0.2], lean: sc ? 0.06 : 0, blink: blinkAt(t, 0.9) });
  inv.draw(t, { armL: fl && t < tf + 0.3 ? 1.9 : 1.45, pL: 'finger', armR: 0.4, mouth: 'grin', look: [-0.8, 0.1], bL: 0.9, bR: 0.5, blink: blinkAt(t, 0.2) });
  mv(t, t0, C.s07, V(LX + 4.5, 0.6, 0.55), V(LX + 4.3, 0.6, 0.55), V(LX + 0.85, 0.27, 0.55), V(LX + 0.85, 0.27, 0.55), 40); cards(); sunAt(LS, V(LX, 0, 0.5)); paint(S, cam);
  if (fl) { const p = PV(HER.P(0.57, 0.44, 0.55)), a = clamp(1.6 - (t - tf)); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a0 = t * 9 + i * 2.1; ctx.beginPath(); ctx.arc(p[0], p[1], 150 + i * 16, a0, a0 + 0.9); ctx.stroke(); } ctx.restore(); }
  dramatized();
}
// ---------------------------------------------------------------- line 6: his empty truck wears out tires it does not need
function s07(t) {        // close on the red-hub tire of his rolling truck: rubber crumbs fly off, the tread thins
  const t0 = C.s07, k = t - t0, z = 3.2 * k, bald = Math.round(seg(k, 0.2, 1.5) * 12) / 12; track(t);
  HIS.draw({ mood: 'flat' }); HIS.at(-LX, z, { bald });
  look(V(-LX + 2.25, 0.36, z + 1.3), V(-LX + 0.5, 0.1, z + 0.5), 36); sunAt(LS, V(-LX, 0, z + 0.5));
  spray(t, 22, (i) => { const ph = (k * 2.2 + i / 22) % 1; return V(-LX + 0.47 + 0.16 * Math.sin(i * 5.3), 0.03 + 0.55 * Math.sin(ph * Math.PI) * (0.5 + 0.05 * (i % 7)), z + 0.4 - ph * (0.8 + 0.07 * (i % 5))); }, 0x23272F, 0.045);
  paint(S, cam); tag('HIS', 200, 300, { size: 54, scale: pop(t, t0 + 0.08) }); dramatized();
}
function s07b(t) {       // "it doesn't need": his truck from the front, tired, every wheel grinding along
  const t0 = C.s07b, k = t - t0, z = 3.2 * (C.s07b - C.s07) + 2.4 * k; track(t);
  HIS.draw({ mood: 'flat', look: [0, 0.4], sweat: 2, drip: (t * 1.2) % 1 }); HIS.at(-LX, z, { bald: 1, pitch: 0.012 * Math.sin(t * 9) });
  look(V(-LX + 1.25, 0.7, z + 5.2), V(-LX + 0.1, 0.62, z + 1.2), 40); sunAt(LS, V(-LX, 0, z + 1)); paint(S, cam); tag('HIS', 200, 300, { size: 54 }); dramatized();
}
// ---------------------------------------------------------------- line 7: hers saves fuel; the track-test figure belongs to empty trailers
function s08(t) {        // her truck glides, axle up; two fuel gauges, hers sinks slower
  const t0 = C.s08, k = t - t0, z = 4.0 * k; track(t);
  HER.draw({ mood: 'proud', look: [0.3, 0] }); HER.at(LX, z, { lift: 1, lspin: 0 });
  look(V(LX + 2.0, 0.9, z + 5.5), V(LX - 0.05, 0.62, z + 0.9), 40); sunAt(LS, V(LX, 0, z + 1)); paint(S, cam);
  gauge(300, 190, 104, 1 - 0.62 * seg(k, 0.1, 1.3), 'HIS', pop(t, t0 + 0.08)); gauge(780, 190, 104, 1 - 0.3 * seg(k, 0.1, 1.3), 'HERS', pop(t, t0 + 0.2)); dramatized();
}
function trackTag(t) { const k = pop(t, C.s08b + 0.1); if (k <= 0) return; tag('TRACK TESTS · EMPTY TRAILERS', W / 2 + 46, 150, { size: 44, scale: k }); if (k > 0.6) { ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.restore(); trailerIcon(118, 150, 0.95 * k); } }
function s08b(t) {       // "In track tests on empty trailers": an empty flatbed behind a plain tractor rolls on the track, its front trailer axle up
  const t0 = C.s08b, k = t - t0, z = 3.4 * k; track(t); rig.at(LX, z, 0, { lift: 1, lspin: 0 });
  look(V(LX + 3.6, 1.25, z + 6.2), V(LX + 0.1, 0.5, z + 0.9), 44); sunAt(LS, V(LX, 0, z + 0.5)); paint(S, cam); trackTag(t);
}
function s08c(t) {       // "lifted axles saved one to five percent": closer on the lifted trailer axle; the figure and its source
  const t0 = C.s08c, k = t - t0, z = 3.4 * (C.s08c - C.s08b) + 3.4 * k; track(t); rig.at(LX, z, 0, { lift: 1, lspin: 0 });
  look(V(LX + 3.0, 0.7, z - 2.6 + 0.1 * k), V(LX + 0.3, 0.26, z - 0.82), 40); sunAt(LS, V(LX, 0, z - 1)); paint(S, cam); trackTag(t);
  tag('1.3 TO 4.8% LESS FUEL', W / 2, 290, { size: 64, scale: pop(t, T(7, 'one') - 0.08) }); tag('SAE PAPER 2015', W / 2, 410, { size: 42, scale: pop(t, T(7, 'percent') - 0.05) });
}
// ---------------------------------------------------------------- line 8: overnight, the skeptic loads his truck and lifts his wheels too
function s09(t) {        // night to day: he shovels gravel into his truck until it is heaped
  const t0 = C.s09, k = t - t0, n = 1 - ease(seg(k, 0.4, 0.9)), load = ease(seg(k, 0.15, 1.85)); track(t, { night: n });
  HIS.draw({ mood: load > 0.8 ? 'gulp' : 'smile', look: [0.7, -0.4], blink: blinkAt(t, 0.9) }); HIS.at(-LX, 0, { load, dy: -0.025 * load });
  const P = V(-LX + 3.2, 1.3, 5.3), L = V(-LX + 0.3, 0.72, 0.9); mv(t, t0, C.s09b, P, V(-LX + 3.05, 1.26, 5.1), L, L, 42);
  const sp = stage(P, L, 3.4, 0.4); put(skp, S, sp.x, 0.2, sp.z, 0.95); pile.visible = true; pile.position.set(sp.x, 0, sp.z); const sw = Math.sin(k * 11);
  const st = { armL: 2.0 + 0.5 * sw, armR: 0.6, pL: 'shovel', toolA: 2.4 + 0.4 * sw, load: sw < 0, mouth: 'grit', look: [-0.7, -0.3], bL: -0.5, bR: -0.5, sweat: 1, lean: -0.08 }; skp.draw(t, st); cards();
  const h0 = sp.clone().setY(1.2).add(V(-0.3, 0, -0.15)), h1 = HIS.P(0.1, 1.45, 0.1);
  if (load < 0.99) spray(t, 26, (i) => { const ph = (k * 2.4 + i / 26) % 1; return V(lerp(h0.x, h1.x, ph) + 0.1 * Math.sin(i * 3.1), lerp(h0.y, h1.y, ph) + 0.5 * Math.sin(ph * Math.PI) + 0.06 * Math.sin(i * 7), lerp(h0.z, h1.z, ph) + 0.1 * Math.cos(i * 4.7)); }, 0x8D96A1, 0.06);
  sunAt(LS, V(-LX, 0, 0)); paint(S, cam);
  moon(850, 220 + 260 * ease(seg(k, 0.05, 0.6)), 1 - seg(k, 0.45, 0.65)); sunDisc(210, lerp(480, 200, eback(seg(k, 0.45, 0.85))), seg(k, 0.45, 0.6), t); dramatized();
}
function s09b(t) {       // "and lifts his wheels too": he yanks his own LIFT lever, smug; his loaded truck's eyes bulge as the red-hub wheels come up
  const t0 = C.s09b, k = t - t0, tl = T(8, 'lifts') - 0.05, lf = eback(seg(t, tl, tl + 0.45)), yk = t > tl - 0.05; track(t);
  HIS.draw({ mood: lf > 0.2 ? 'alarm' : 'gulp', look: [0.6, 0.6] }); HIS.at(-LX, 0, { load: 1, lift: lf, lspin: 2 * lf, dy: -0.025 - 0.02 * lf, pitch: 0.014 * lf });
  const P = V(-LX + 2.7, 1.0, 5.4), L = V(-LX + 0.3, 0.42, 1.0); mv(t, t0, C.s10, P, V(-LX + 2.6, 0.97, 5.2), L, L, 40);
  const sp = stage(P, L, 3.5, -0.1); put(skp, S, sp.x, 0, sp.z, 0.95);
  const st = { armL: yk ? 0.75 : 1.5, armR: 0.5, mouth: yk ? 'smug' : 'grit', look: [0.6, 0.1], bL: yk ? 0.9 : -0.3, bR: yk ? 0.3 : -0.3, lean: yk ? 0.1 : -0.05, blink: blinkAt(t, 0.6) }; skp.draw(t, st); cards();
  const pp = stage(P, L, 3.55, -0.5); postAt(postS, pp.x, pp.z, handW(skp, -1, st)); sunAt(LS, V(-LX, 0, 0.5)); paint(S, cam);
  puff(PV(HIS.P(0.56, 0, 0.55)), seg(t, tl + 0.02, tl + 0.8), 0.8); dramatized();
}
// ---------------------------------------------------------------- lines 9 and 10, the never-seen shot: the loaded truck frozen over see-through pavement; the axle rises, the cargo stays, the weight goes to the rear axles
function slab(xs, lv, y0, o = {}) {                  // the pavement in screen space: three layers, a red pressure bulb under each wheel, the layers flex under the load
  const x0 = -20, x1 = W + 20, sg = o.sig ?? 95, L = [[0, 70, 'rgba(72,80,96,0.86)'], [70, 155, 'rgba(150,159,173,0.74)'], [155, 250, 'rgba(208,214,222,0.74)']];
  const dip = (x, d) => { let s = 0; xs.forEach((wx, i) => { const u = (x - wx) / sg; s += lv[i] * Math.exp(-u * u); }); return s * d; };
  ctx.save(); ctx.lineJoin = 'round';
  L.forEach(([a, b, c], li) => { ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const y = y0 + a + dip(x, li === 0 ? (o.rut ?? 0) : (o.flex ?? 0) * (1.15 - li * 0.3)); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    for (let x = x1; x >= x0; x -= 12) ctx.lineTo(x, y0 + b + (li === 2 ? 0 : dip(x, (o.flex ?? 0) * (0.85 - li * 0.3)))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(27,27,47,0.6)'; ctx.lineWidth = 4; ctx.stroke(); });
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x0, y0 + 9 + (o.rut ?? 0) * 0.2, x1 - x0, 6);
  xs.forEach((wx, i) => { if (lv[i] > 0.01) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, 250); ctx.clip(); glowUnder(wx, y0 + dip(wx, o.rut ?? 0), lv[i], 130 + 70 * lv[i]); ctx.restore(); } });
  ctx.restore();
}
function barsCard(t) {
  const ta = T(10, 'lifting') - 0.12, k = pop(t, ta, 0.25); if (k <= 0) return; const x0 = 50, y = 1408, w = W - 100, h = 296, bx = 404, unit = 165;
  const d = ease(seg(t, ta + 0.15, ta + 0.55)), u = Math.floor(seg(t, T(10, 'about') - 0.05, T(10, 'tripled') + 0.22) * 9) / 9;
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-W / 2, -(y + h / 2));
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(x0 + 6, y + 8, w, h, 18); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(x0, y, w, h, 18); ctx.fill(); ctx.fillStyle = RED; ctx.fillRect(x0, y, 14, h);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = '900 46px Inter'; ctx.fillText('AXLE DOWN', x0 + 44, y + 94); ctx.fillText('AXLE UP', x0 + 44, y + 207);
  ctx.fillStyle = '#EEF0F3'; ctx.fillRect(bx, y + 58, unit * 3, 70); ctx.fillRect(bx, y + 171, unit * 3, 70);
  ctx.fillStyle = '#8A929E'; ctx.fillRect(bx, y + 58, unit * d, 70); if (d > 0.95) { ctx.fillStyle = '#111'; ctx.font = '900 56px Inter'; ctx.fillText('1x', bx + unit + 22, y + 96); }
  ctx.fillStyle = RED; ctx.fillRect(bx, y + 171, unit * 3 * u, 70); ctx.fillStyle = 'rgba(255,255,255,0.65)'; for (let i = 1; i < 3; i++) if (u * 3 > i) ctx.fillRect(bx + unit * i - 2, y + 171, 4, 70);
  if (u >= 1) { ctx.fillStyle = '#FFFFFF'; ctx.font = '900 52px Inter'; ctx.textAlign = 'right'; ctx.fillText('ABOUT 3x', bx + unit * 3 - 24, y + 209); }
  ctx.restore();
}
function s10(t) {
  const t0 = C.s10, tl = T(9, 'presses') - 0.05, lf = ease(seg(t, tl, tl + 0.8)), zoom = ease(seg(t, t0 + 0.05, t0 + 0.9)), slow = seg(t, t0 + 0.9, C.s11);
  if (HIS.root.parent !== U) U.add(HIS.root); uGround.visible = false; rig.root.visible = false; [inv, skp].forEach(c => (c.mesh.visible = false));
  HIS.draw({ mood: 'alarm' }); HIS.at(0, 0, { noblob: true, lift: lf, load: 1, lspin: 0, spin: 0, dy: -0.02 - 0.015 * lf, pitch: 0.01 * lf });
  const d = lerp(11.6, 8.9, zoom) - 0.5 * slow, zc = lerp(0.18, -0.12, zoom), ppu = H / (2 * d * Math.tan(15 * Math.PI / 180)), ty = -(930 - 960) / ppu * -1;
  look(V(d, 0.12, zc), V(0, -(30 / ppu) - 0.0, zc), 30); sunAt(LU, V(0, 0, 0)); paint(U, cam);
  const ax = [1.35, 0.55, -0.42, -0.97].map(z => PX(0.6, 0, z)), y0 = ax[1][1], hub = PX(0.6, WR + 0.2, 0)[1], top = PX(0.6, 1.22, 0)[1];
  const rut = 20 * Math.round(seg(t, T(10, 'about') - 0.05, C.s11 - 0.15) * 8) / 8, pulse = 1 + 0.18 * Math.sin(t * 8) * lf;
  slab(ax.map(a => a[0]), [0.28, 0.3 * (1 - lf), lerp(0.3, 1, lf), lerp(0.3, 1, lf)], y0, { flex: (5 + 24 * lf) * pulse, rut: rut * lf });
  const ak = pop(t, T(9, 'load') - 0.2, 0.25), wd = [44, 50 * (1 - lf), lerp(50, 80, lf), lerp(50, 80, lf)], col = mix(0x1b1b2f, 0xD7262E, lf);
  if (ak > 0) ax.forEach((a, i) => loadArrow(a[0], top, hub - 30 + (i === 1 ? -lf * LIFT * ppu : 0), wd[i] * ak, i === 1 ? 1 - lf : 0.94, i >= 2 ? col : INK));
  const rk = seg(t, tl + 0.15, tl + 0.95); if (rk > 0) for (const j of [2, 3]) { const pts = []; for (let q = 0; q <= 20; q++) { const u = q / 20; pts.push([lerp(ax[1][0], ax[j][0], u), top - 26 - Math.sin(u * Math.PI) * (44 + 34 * (j - 2))]); } routeDots(pts, rk, { r: 9, gap: 30 }); }
  tag('CALCULATED · MARYLAND STUDY 2011', W / 2, 96, { size: 44, scale: pop(t, T(10, 'in') - 0.03) }); tag('FOUR-AXLE DUMP TRUCK, SAME LOAD', W / 2, 186, { size: 40, scale: pop(t, T(10, 'truck') - 0.05) });
  barsCard(t);
}
// ---------------------------------------------------------------- line 11: Alberta's trailer rule
function ruleSheet(t, t0) {
  const k = seg(t, t0, t0 + 0.28); if (k <= 0) return; const s = lerp(1.7, 1, eout(k)), hl = seg(t, T(11, 'wheels') - 0.08, T(11, 'wheels') + 0.1);
  ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(W / 2, 330); ctx.rotate(lerp(-0.12, -0.02, eout(k))); ctx.scale(s, s); paper(0, 0, 940, 470, { rot: 0 });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111'; ctx.font = '900 64px Inter'; ctx.fillText('ALBERTA POLICY 2019', 0, -108); ctx.fillStyle = '#C9CED6'; ctx.fillRect(-400, -56, 800, 6);
  ctx.fillStyle = '#111'; ctx.font = '900 52px Inter'; ctx.fillText('TRAILERS:', -196, 8); trailerIcon(190, 8, 1.5);
  if (hl > 0) { ctx.fillStyle = `rgba(255,210,63,${0.9 * hl})`; ctx.fillRect(-405, 64, 810 * hl, 78); } ctx.fillStyle = hl > 0.5 ? RED : '#111'; ctx.font = '900 56px Inter'; ctx.fillText('LIFTED ONLY WHEN EMPTY', 0, 106);
  ctx.restore();
}
const RZ = 0;
function s11(t) {        // the empty flatbed rolls in, its front trailer axle up; the rule sheet slams on; the skeptic reads it and sags
  const t0 = C.s11, k = t - t0, z = RZ - 7 * (1 - eout(seg(k, 0, 0.85))), sag = ease(seg(t, T(11, 'only') - 0.1, T(11, 'only') + 0.4)); track(t);
  rig.at(LX, z, 0, { lift: 1, lspin: 0 });
  const P = V(LX + 3.5, 1.15, RZ - 5.0), L = V(LX + 0.15, 0.25, RZ - 1.0); mv(t, t0, C.s12, P, V(LX + 3.3, 1.1, RZ - 4.8), L, L, 40);
  const sp = stage(P, L, 3.1, 0.36); put(skp, S, sp.x, 0, sp.z, 1.0);
  skp.draw(t, { armL: lerp(0.5, 0.15, sag), armR: lerp(0.5, 0.15, sag), pR: 'wrench', toolA: 0.1, mouth: sag > 0.5 ? 'worry' : 'o', look: [-0.3, -0.9], bL: lerp(0.6, 1.2, sag), bR: lerp(0.6, 1.2, sag), bt: sag * 0.9, lean: 0.1 * sag, hop: -0.25 * sag, blink: blinkAt(t, 0.6) });
  cards(); sunAt(LS, V(LX, 0, RZ - 1)); paint(S, cam); ruleSheet(t, T(11, 'trailer') - 0.12); dramatized();
}
function dial(x, y, r, v, k) {                        // the load gauge: a needle and one red line (no numbers)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(5, 8, r + 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#C9CED6'; ctx.beginPath(); ctx.arc(0, 12, r - 16, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  const al = Math.PI * 1.55; ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(Math.cos(al) * (r - 40), 12 + Math.sin(al) * (r - 40)); ctx.lineTo(Math.cos(al) * (r + 2), 12 + Math.sin(al) * (r + 2)); ctx.stroke();
  const a = Math.PI * (1.12 + 0.76 * v); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(Math.cos(a) * (r - 30), 12 + Math.sin(a) * (r - 30)); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 12, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#B9C0C9'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-22, 40, 44, 34, 5); ctx.fill(); ctx.stroke(); ctx.restore();
}
function s12(t) {        // crates slide onto the deck; the load gauge crosses its line; the lifted axle drops by itself, a thump and dust; the skeptic's hands are in the air
  const t0 = C.s12, k = t - t0, td = T(12, 'drop') - 0.06, drop = 1 - Math.min(1, ein(seg(t, td, td + 0.16)) + 0.0), bounce = t > td + 0.16 ? 0.06 * Math.exp(-(t - td - 0.16) * 9) * Math.abs(Math.cos((t - td - 0.16) * 20)) : 0; track(t);
  const cr = [seg(k, 0.05, 0.4), seg(k, 0.4, 0.75), seg(k, 0.75, 1.1)]; rig.at(LX, RZ, 0, { lift: clamp(drop + bounce), lspin: 0, crates: cr });
  dock.visible = true; dock.position.set(LX - 1.32, 0.435, RZ + 0.2);
  const P = V(LX + 3.3, 1.1, RZ - 4.8), L = V(LX + 0.15, 0.25, RZ - 1.0); mv(t, t0, C.s13, P, V(LX + 3.0, 1.0, RZ - 4.4), L, V(LX + 0.2, 0.25, RZ - 0.9), 40);
  const sp = stage(P, L, 3.1, 0.36), hu = t > td - 0.05; put(skp, S, sp.x, 0, sp.z, 1.0);
  skp.draw(t, { armL: hu ? 2.75 : 0.4, armR: hu ? 2.75 : 0.4, fL: hu ? 5 : -1, fR: hu ? 5 : -1, mouth: hu ? 'o' : 'worry', look: [-0.7, 0.3], bL: hu ? 1.4 : 0.6, bR: hu ? 1.4 : 0.6, hop: hu ? 0.25 * Math.exp(-(t - td) * 4) : 0, blink: blinkAt(t, 0.6) });
  cards(); sunAt(LS, V(LX, 0, RZ - 1)); paint(S, cam);
  dial(W / 2, 250, 150, lerp(0.08, 0.86, ease(seg(k, 0.1, 1.25))) + 0.01 * Math.sin(t * 30), pop(t, t0 + 0.08));
  const g = PV(rig.P(0.6, 0, -0.75)); puff(g, seg(t, td + 0.14, td + 0.9), 1.3); dramatized();
}
// ---------------------------------------------------------------- line 13, the mechanism: the trailer frame see-through; lift air springs raise the axle, ride air springs press it down; the load spreads over all three axles
function s13(t) {
  const t0 = C.s13, tA = T(13, 'springs') - 0.08, tB = T(13, 'pushes') - 0.16, tC = T(13, 'to') - 0.06;
  const la = ease(seg(t, tA, tA + 0.45)) * (1 - ease(seg(t, tB, tB + 0.35))), up = ease(seg(t, tA + 0.12, tA + 0.7)) * (1 - ease(seg(t, tB + 0.12, tB + 0.6)));
  const ra = t < tB ? lerp(0.55, 0.08, ease(seg(t, tA, tA + 0.5))) : lerp(0.08, 1, ease(seg(t, tB + 0.05, tB + 0.6))), wide = ease(seg(t, tC - 0.35, tC + 0.25));
  if (rig.root.parent !== U) U.add(rig.root); HIS.root.visible = false; uGround.visible = true; [inv, skp].forEach(c => (c.mesh.visible = false));
  const br = 1 + 0.05 * Math.sin(t * 9); rig.at(0, 0, 0, { lift: up, air: { ride: Math.min(1, ra * br), lift: Math.min(1, la * br) }, ride: Math.min(1, lerp(0.6, 0.95, up) * br), crates: [1, 1, 1], see: 1, ghost: 0.16 });
  const d = lerp(3.9, 7.2, wide), zc = lerp(-0.95, -1.28, wide), ppu = H / (2 * d * Math.tan(15 * Math.PI / 180));
  look(V(d, 0.42, zc + 0.28), V(0, 110 / ppu, zc), 30); sunAt(LU, V(0, 0, -1)); paint(U, cam);
  const ax = [-0.75, -1.3, -1.85].map(z => PX(0.47, 0, z)), y0 = ax[0][1], deck = PX(0.47, 0.83, -1)[1];
  const share = ease(seg(t, tC, tC + 0.5)), hot = Math.max(up, 0) * (1 - share);
  const pu = 0.85 + 0.15 * Math.sin(t * 8); [0, 1, 2].forEach(i => glowUnder(ax[i][0], y0 + 6, (i === 0 ? 0.3 * (1 - up) * (0.4 + 0.6 * share) : lerp(0.3, 1, hot)) * pu, 150 + 14 * Math.sin(t * 8)));
  const a0 = PX(0.3, TR + up * TLIFT, -0.75);
  chev(a0[0] + 205, a0[1] - 40, 1, clamp(1 - Math.abs(t - (tA + 0.45)) / 0.5), 1.1); chev(a0[0] + 205, a0[1] - 60, -1, clamp(1 - Math.abs(t - (tB + 0.4)) / 0.45), 1.1);
  if (share > 0 || hot > 0.3) { const hubY = (i) => PX(0.47, TR + (i === 0 ? up * TLIFT : 0) + 0.26, 0)[1]; [0, 1, 2].forEach(i => { const w = i === 0 ? 56 * share : lerp(56, 84, hot); loadArrow(ax[i][0], deck - 120 + 7 * Math.sin(t * 8 + i), hubY(i) + 7 * Math.sin(t * 8 + i), w, i === 0 ? share : clamp(hot * 2 + share), i === 0 ? INK : mix(0x1b1b2f, 0xD7262E, hot)); }); }
  const rk = seg(t, tC - 0.1, tC + 0.5); if (rk > 0) { const pts = []; for (let q = 0; q <= 24; q++) { const u = q / 24; pts.push([lerp(ax[2][0], ax[0][0], u), deck - 150 - Math.sin(u * Math.PI) * 60]); } routeDots(pts, rk, { r: 9, gap: 30 }); }
}
// ---------------------------------------------------------------- line 14, the share shot: from the passenger seat of your own car, a truck passes with its wheels up and an empty bed
function carFrame() {
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.fillStyle = '#3A404B'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 150); ctx.quadraticCurveTo(W * 0.55, 96, 0, 120); ctx.closePath(); ctx.fill(); ctx.stroke();            // roof lining
  ctx.fillStyle = '#4A5260'; ctx.beginPath(); ctx.moveTo(250, 100); ctx.lineTo(350, 96); ctx.lineTo(196, 1420); ctx.lineTo(60, 1420); ctx.closePath(); ctx.fill(); ctx.stroke();                              // the pillar between the windshield and the side window
  ctx.fillStyle = '#2B2F38'; ctx.beginPath(); ctx.moveTo(0, 1396); ctx.quadraticCurveTo(120, 1370, 240, 1392); ctx.lineTo(W, 1372); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();   // dash edge and the door sill
  ctx.fillStyle = '#3A404B'; ctx.beginPath(); ctx.moveTo(0, 1440); ctx.quadraticCurveTo(130, 1414, 250, 1436); ctx.lineTo(250, 1500); ctx.quadraticCurveTo(120, 1476, 0, 1500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4A5260'; ctx.beginPath(); ctx.roundRect(330, 1470, 700, 90, 30); ctx.fill(); ctx.fillStyle = '#C9CED6'; ctx.beginPath(); ctx.roundRect(820, 1492, 150, 44, 20); ctx.fill();                  // door top and handle
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(560, 150); ctx.lineTo(700, 150); ctx.lineTo(560, 1370); ctx.lineTo(420, 1370); ctx.closePath(); ctx.fill(); ctx.restore();
}
function s14(t) {
  const t0 = C.s14, k = t - t0, zc = -60 + 16 * k, rel = lerp(-0.4, 3.3, 0.4 * ease(seg(k, 0, 3.8)) + 0.6 * seg(k, 0, 3.8)); track(t);
  HER.draw({ mood: 'proud' }); HER.at(-LX, zc + rel, { lift: 1, lspin: 0 });
  look(V(LX - 0.35, 0.62, zc), V(-LX + 0.2, 0.58, zc + 2.6), 58); sunAt(LS, V(-LX, 0, zc + rel + 0.5)); paint(S, cam); carFrame(); dramatized();
}
// ---------------------------------------------------------------- line 15, the loop: the frame-0 view again; behind, the bed comes down after tipping; the skeptic beside the inventor gives a grudging nod
function s15(t) {
  const t0 = C.s15, k = t - t0, tn = T(15, 'theyre') - 0.1, nod = t > tn ? Math.max(0, Math.sin((t - tn) * 11)) * (t < tn + 0.6 ? 1 : 0) : 0;
  const sk = { armL: 0.35, armR: 0.35, pR: 'wrench', toolA: 0.2, mouth: t > tn ? 'smug' : 'flat', look: [0.8, 0.2], bL: 0.5, bR: -0.2, bt: 0.4, lean: 0.05 + 0.07 * nod, blink: blinkAt(t, 0.6) };
  heroShot(t, t0, { sk, skP: [2.0, -0.57], skY: 0.42, tilt: 0.62 * (1 - ease(seg(k, 0.05, 1.9))) }); dramatized(1 - seg(t, LAST, LAST + 0.1)); endCard(t);
}
function endCard(t) {    // fade to white, the route line closes into a circle, the stamp WHERE IT GOES alone, then NEXT
  const e = seg(t, LAST + 0.06, LAST + 0.32); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = [], a0 = 0.12 * (t - LAST); for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + a0 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, seg(t, LAST + 0.06, LAST + 0.45), { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.22, LAST + 0.5), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.8, LAST + 2.1)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('NEXT: GROOVES CUT INTO', W / 2, 1200, { size: 50 }); tag('A NEW HIGHWAY', W / 2, 1306, { size: 50 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1400, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1431); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [C.s02, s02], [C.s03, s03], [C.s04, s04], [C.s04b, s04b], [C.s05, s05], [C.s05b, s05b], [C.s05c, s05c], [C.s06, s06], [C.s07, s07], [C.s07b, s07b], [C.s08, s08], [C.s08b, s08b], [C.s08c, s08c],
  [C.s09, s09], [C.s09b, s09b], [C.s10, s10], [C.s11, s11], [C.s12, s12], [C.s13, s13], [C.s14, s14], [C.s15, s15]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.filter = 'none';
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: t > LAST + 0.06 ? 0 : fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUTS = C; window.ready = true;
